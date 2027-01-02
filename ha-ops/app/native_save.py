"""One reviewed native Save, using Git and the existing operation-store fence."""
import base64
import hashlib
import json
import os
import re
import secrets
import stat
import time

from native_git import GitFailure, PublicationLeaseRejected, PATCH_RESULT_LIMIT, FILE_CONTENT_LIMIT, PATCH_STREAM_LIMIT
from native_metadata import Manifest, Record, _parents, capture
from native_paths import refusal, path_bytes, directory_at
from native_preview import _observe, _identity
from native_scope import Selection, SELECTION_KEY
from native_encryption import POLICY_KEY, CIPHERTEXT_LIMIT, logical_patch, EncryptionFailure

PERMISSIONS = '.ha-ops/permissions.json'
MAX_REVIEW = PATCH_RESULT_LIMIT


def digest(value):
    return hashlib.sha256(value).hexdigest()



class NativeSave:
    def __init__(self, workflow):
        self.workflow = workflow
        self.reviewed = None
        self.epoch = 0
        self.checkpoint = lambda phase: None  # trusted fixture fault/scheduling seam

    def _progress(self, stage, path=None, semantic=True):
        import action_logging
        from selection_diagnostics import ALIASES
        if semantic and path is None:action_logging.progress(ALIASES.get(stage,stage))
        elif semantic and action_logging.CURRENT.get() is not None:action_logging.CURRENT.get().stage=ALIASES.get(stage,stage) if ALIASES.get(stage,stage) in action_logging.STAGES else action_logging.CURRENT.get().stage
        try:
            diagnostic=getattr(self,'diagnostics',None)
            if diagnostic and semantic:diagnostic.set_stage(stage,path);diagnostic.emit(stage)
        except Exception:pass

    def clear_review(self):
        self.epoch += 1
        self.reviewed = None
        self._active_encryption_record = None

    def _blob(self, source, key, tree):
        return self.workflow.git._raw(('show', source + ':' + key)) if key.encode() in tree else None

    def _live(self, paths, scope=None):
        w = self.workflow
        result, total = {}, 0
        scope = w.scope.load() if scope is None else scope
        deadline = time.monotonic() + w.git.timeout
        for path in paths:
            raw_path = path_bytes(path)
            if refusal(raw_path) or not scope.selected(path):
                raise GitFailure('Selected Save input is outside confirmed safe scope', diagnostic_code='subset_invalid')
            observed = _observe(w.git.root, raw_path)
            if observed[1] and observed[0][-1][5] > FILE_CONTENT_LIMIT:
                raise GitFailure('File is too large', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
            content_hash = None
            if observed[1]:
                parent, _, name = raw_path.rpartition(b'/')
                with directory_at(w.git.root, parent) as directory:
                    fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory)
                    try:
                        info = os.fstat(fd)
                        if not stat.S_ISREG(info.st_mode):
                            raise GitFailure('Selected input is not a regular file', diagnostic_code='file_kind')
                        if info.st_size > FILE_CONTENT_LIMIT:
                            raise GitFailure('File is too large', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
                        if _identity(info, leaf=True) != observed[0][-1]:
                            raise GitFailure('Selected input changed before hashing', diagnostic_code='input_changed')
                        file_bytes = 0
                        content = hashlib.sha256()
                        while True:
                            if time.monotonic() > deadline:
                                raise GitFailure('Selected input hashing timed out', diagnostic_code='git_timeout', diagnostic_context={'resource':'operation_seconds','limit':self.workflow.git.timeout})
                            chunk = os.read(fd, 65536)
                            if not chunk: break
                            total += len(chunk)
                            file_bytes += len(chunk)
                            if file_bytes > FILE_CONTENT_LIMIT:
                                raise GitFailure('File is too large', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
                            if total > 256 * 1024 * 1024:
                                raise GitFailure('Selected input hashing byte limit exceeded', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'batch_bytes','limit':256 * 1024 * 1024})
                            content.update(chunk)
                        content_hash = content.hexdigest()
                    finally:
                        os.close(fd)
            if _observe(w.git.root, raw_path) != observed:
                raise GitFailure('Selected input changed; Review Save again', diagnostic_code='input_changed')
            result[path] = [observed, content_hash]
        return result

    def _record_live(self, record):
        if record.get('purpose') in ('encryption','selection'):
            return self._live(record['new_paths'], Selection.parse(record['local_scope']))
        return self._live(record['selected'])

    def _record_directories(self, record):
        if record.get('purpose') in ('encryption','selection'):
            return {}
        return self.workflow.selected_directories(record['selected'], record['selected_directories'])

    def _encryption_fresh(self, record):
        if record.get('purpose') not in ('encryption','selection'):
            return
        w = self.workflow
        self._progress('key_validation',semantic=False)
        if record['protected']: w.encryption.require()
        binding=(w.encryption.session,w.encryption.generation,w.encryption.session_epochs.get(w.encryption.session,0)) if record.get('purpose')=='selection' else (w.encryption.session,w.encryption.generation)
        if binding != record['encryption_binding']:
            raise GitFailure('Encryption authority changed; review again', diagnostic_code='authority_changed')
        self._progress('scope_validation',semantic=False)
        if w._read_file(w.data,b'selection.json',missing=True)!=record['original_scope']:
            raise GitFailure('Reviewed tracking changed; review again',diagnostic_code='scope_changed')
        if self._record_live(record)!=record['live']:
            raise GitFailure('Reviewed encryption input changed; review again',diagnostic_code='input_changed')
        selection=Selection.parse(record['local_scope']) if record.get('purpose')=='selection' else None
        if record.get('purpose')=='selection':
            prepared=record['prepared']
            if (w._prepared()!=prepared or record['public']['source']!=prepared['source']
                    or w.git.remote_commit(prepared['branch'])!=prepared['source']):
                raise GitFailure('Reviewed selection source changed', diagnostic_code='source_changed')
            w.validate_selection(selection, source_tree=record['source_tree'])
            if w._prepared()!=prepared:
                raise GitFailure('Reviewed selection source changed', diagnostic_code='source_changed')
            self._progress('key_validation',semantic=False)
            catalog=w.encryption.store.public()
            if catalog['active']!=record['proposal']['active_key']:raise GitFailure('Selected Encryption Key changed; review again', diagnostic_code='key_changed')
        else:
            for path, desired in record['desired'].items():
                if w.encryption.intended(record['public']['source'], path, record['source_tree']) != desired:
                    raise GitFailure('Encryption intention changed; review again', diagnostic_code='input_changed')
        self._progress('admission',semantic=False)
        w.require_encryption_eligible(record['public']['source'],record.get('admission_paths',record['new_paths']),record['source_tree'],selection=selection)
        if self._policy_witnesses(record.get('admission_paths',record['new_paths'])) != record['policy_witnesses']:
            raise GitFailure('New encrypted file policy changed; review again', diagnostic_code='policy_changed')
        for path, identity in record['parent_identities'].items():
            if w._parent_observation(path.encode())[0] != identity:
                raise GitFailure('New encrypted file parent changed; review again', diagnostic_code='permissions_changed')

    def _finalize_encryption(self, evidence):
        self._progress('finalize_controls')
        w = self.workflow
        value = evidence.get('control_finalization')
        if not isinstance(value,dict) or value.get('schema') not in (1,2) or set(value)!=({'schema','original','proposed','session','pending'} if value.get('schema')==1 else {'schema','original','proposed','session','pending','plaintext','generation','view_epoch'}):
            raise GitFailure('Encryption finalization evidence unavailable; retain recovery fence', diagnostic_code='finalization_conflict')
        original = base64.b64decode(value['original'], validate=True) if value['original'] is not None else None
        proposed = base64.b64decode(value['proposed'], validate=True)
        if original is not None: Selection.parse(original)
        selection = Selection.parse(proposed)
        current = w._read_file(w.data, b'selection.json', missing=True)
        if current not in (original, proposed):
            raise GitFailure('Local tracking changed; preserve it and retain recovery fence', diagnostic_code='finalization_conflict')
        if current != proposed:
            w.scope.confirm(selection)
        pending = w.encryption.pending.get(value['session'], {})
        for path, desired in value['pending'].items():
            if path in pending and pending[path] == desired:
                pending.pop(path)

        if value['schema']==2 and w.encryption.session==value['session'] and w.encryption.generation==value['generation'] and w.encryption.session_epochs.get(value['session'],0)==value['view_epoch']:
            for path in value['plaintext']:
                if path=='homeassistant/.storage/core.config_entries':
                    try:w.encryption.require()
                    except EncryptionFailure:continue  # Published control finalization must remain recoverable after authorization expiry.
                    w.encryption.plaintext_ack[value['session']]=(evidence['commit'],path,w.encryption.generation,value['view_epoch'],proposed)

    def _selection_inputs(self, proposal, source, tree, original_scope):
        w=self.workflow
        self._progress('proposal_validation')
        fields={'source','baseline_scope','selection','encryption','plaintext','active_key','key_generation'}
        if not isinstance(proposal,dict) or set(proposal)!=fields:
            raise GitFailure('Complete selection proposal required',diagnostic_code='proposal_invalid')
        self._progress('source_validation')
        if proposal['source']!=source:
            raise GitFailure('Exact current-source selection proposal required', diagnostic_code='source_changed')
        if len(json.dumps(proposal).encode())>MAX_REVIEW:raise GitFailure('Selection proposal exceeds review budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'proposal_bytes','limit':MAX_REVIEW})
        self._progress('scope_validation')
        local=Selection.parse(original_scope) if original_scope is not None else Selection()
        baseline=Selection.parse(json.dumps(proposal['baseline_scope']).encode())
        if baseline.encode()!=local.encode():raise GitFailure('Confirmed tracking baseline changed; reload before applying', diagnostic_code='scope_changed')
        selection=Selection.parse(json.dumps(proposal['selection']).encode())
        w.validate_selection(selection)
        rows,acks=proposal['encryption'],proposal['plaintext']
        if not isinstance(rows,list) or len(rows)>2000 or not isinstance(acks,list) or len(acks)>2000 or any(not isinstance(path,str) for path in acks) or len(set(acks))!=len(acks):
            raise GitFailure('Bounded complete encryption choices and plaintext acknowledgements required', diagnostic_code='proposal_invalid')
        self._progress('key_validation')
        catalog=w.encryption.store.public()
        if type(proposal['key_generation']) is not int or proposal['key_generation']!=w.encryption.generation or proposal['active_key']!=catalog['active']:
            raise GitFailure('Encryption Key baseline changed; reload before applying', diagnostic_code='key_changed')
        policy=w.encryption.policy(source,tree).files
        desired={}
        from native_encryption import encryptable_path,RECIPIENT
        for row in rows:
            if not isinstance(row,dict) or set(row)!={'path','encrypted','key_id'} or type(row['encrypted']) is not bool or not isinstance(row['path'],str):raise GitFailure('Exact file encryption choice required', diagnostic_code='proposal_invalid')
            self._progress('path_validation')
            path=encryptable_path(row['path']).decode('utf8','strict')
            if path in desired:raise GitFailure('Duplicate file encryption choice', diagnostic_code='proposal_invalid')
            if path not in policy and not selection.selected(path):raise GitFailure('Encryption choice is outside proposed Track selection', diagnostic_code='subset_invalid')
            if not row['encrypted']:
                if row['key_id'] is not None:raise GitFailure('Unencrypted choice cannot name a key', diagnostic_code='proposal_invalid')
                desired[path]=None
            else:
                if not selection.selected(path):raise GitFailure('Encrypt must remain inside proposed Track', diagnostic_code='subset_invalid')
                current=policy.get(path)
                if current is not None and row['key_id']==current['key_id']:desired[path]=dict(current)
                elif row['key_id']==catalog['active'] and row['key_id'] in catalog['keys'] and RECIPIENT.fullmatch(catalog['keys'][row['key_id']]):
                    desired[path]=dict(format='age-v1',key_id=row['key_id'],recipient=catalog['keys'][row['key_id']])
                else:raise GitFailure('Choose the current eligible Encryption Key', diagnostic_code='key_invalid')
        if not set(policy)<=set(desired):raise GitFailure('Complete published encryption baseline is required', diagnostic_code='batch_incomplete')
        for path in acks:
            encryptable_path(path)
            if not selection.selected(path) or desired.get(path) is not None:raise GitFailure('Plaintext acknowledgement must name a selected unencrypted file', diagnostic_code='warning_required')
            if path not in policy and path!='homeassistant/.storage/core.config_entries':raise GitFailure('Plaintext acknowledgement is not required for this file', diagnostic_code='proposal_invalid')
        transforms=[path for path,value in desired.items() if selection.selected(path) and value!=policy.get(path)]
        for path in transforms:
            if desired[path] is None and path not in acks:raise GitFailure('Explicit WARNING acknowledgement required for plaintext storage', diagnostic_code='warning_required')
        self._progress('admission')
        w.require_encryption_eligible(source,transforms,tree,selection=selection)
        return selection,desired,sorted(transforms),acks

    def _build_encryption(self, options, selected, subject, generation, version, proposal=None):
        w, g = self.workflow, self.workflow.git
        self._progress('validate')
        purpose='selection' if proposal is not None else 'encryption'
        if purpose=='encryption': w.encryption.fresh()
        if (not isinstance(selected, list) or purpose=='encryption' and not selected or len(selected) > 2000
                or any(not isinstance(path, str) for path in selected) or len(set(selected)) != len(selected)):
            raise GitFailure('Exact pending encryption paths required', diagnostic_code='request_invalid')
        if not isinstance(subject, str) or not subject.strip() or len(subject.encode()) > 240 or any(ord(c) < 32 or ord(c) == 127 for c in subject):
            raise GitFailure('A single bounded commit subject is required', diagnostic_code='subject_invalid')
        prepared = w._prepared()
        if not prepared:
            raise GitFailure('Refresh Git Source first', diagnostic_code='prepared_missing')
        self._source_fresh_options(prepared, options)
        w.require_source_ready(options,generation)
        w._verify_index(prepared)
        self._review_remote_source(prepared,options,generation)
        source, tree = prepared['source'], w._tree(prepared['source'])
        original_scope = w._read_file(w.data, b'selection.json', missing=True)
        if purpose=='selection':
            local,proposed_desired,selected,plaintext_acks=self._selection_inputs(proposal,source,tree,original_scope)
        else:
            projection = w.encryption.management(source, tree)
            pending = sorted(row['path'] for row in projection if row['encryption_pending'])
            if sorted(selected) != pending:raise GitFailure('Review the exact complete pending encryption changes', diagnostic_code='batch_incomplete')
            selected=sorted(selected)
            w.require_encryption_eligible(source,selected,tree)
            local=Selection.parse(original_scope) if original_scope is not None else Selection()
            proposed_desired,plaintext_acks=None,[]
        previous_scope = self._blob(source, SELECTION_KEY, tree)
        committed = Selection.parse(previous_scope) if previous_scope else Selection()
        ownership=(Selection.parse(original_scope) if original_scope is not None else Selection()) if purpose=='selection' else committed
        new_paths = [path for path in selected if path.encode() not in tree]
        admission_paths=sorted(set(new_paths) | ({path for path in local.file_include if not ownership.selected(path)} if purpose=='selection' else set()))
        if any(not local.selected(path) for path in selected): raise GitFailure('Encryption requires proposed Track selection', diagnostic_code='subset_invalid')
        local_scope, scope_raw = local.encode(), local.encode()
        self._progress('snapshot')
        self._progress('policy_inspection')
        policy_witnesses = self._policy_witnesses(admission_paths)
        self._progress('snapshot')
        live = self._live(new_paths, Selection.parse(local_scope))
        missing=next((path for path,value in live.items() if not value[0][1]),None)
        if missing is not None:
            raise GitFailure('New encrypted file is missing',diagnostic_code='file_missing',diagnostic_context={'path':missing})
        prior_raw = self._blob(source, PERMISSIONS, tree)
        prior = Manifest.parse(prior_raw) if prior_raw else Manifest()
        entries = {entry.path: entry for entry in prior.entries}
        exclusions=[]
        for path in tree:
            try:
                path_bytes(path);path.decode('utf8','strict')
                if not refusal(path) and path.rsplit(b'/',1)[-1]!=b'.gitignore' and (ownership.selected(path) or path.decode() in local.file_exclude and (purpose!='selection' or path.decode() not in ownership.file_exclude)) and not local.selected(path): exclusions.append(path)
            except (ValueError,UnicodeError): continue
        for path in exclusions: entries.pop(path,None)
        required=set().union(*(_parents(path) for path,entry in entries.items() if entry.kind=='file')) if entries else set()
        entries={path:entry for path,entry in entries.items() if entry.kind!='directory' or path in required}
        self._progress('permissions')
        observed = capture(w.paths, new_paths)
        parent_changes, identities = [], {}
        for entry in observed.entries:
            if entry.kind == 'directory':
                identities[entry.path.decode()] = w._parent_observation(entry.path)[0]
            if entry.path not in entries:
                entries[entry.path] = entry
                if entry.kind == 'directory':
                    parent_changes.append(dict(path=entry.path.decode(), before=None, after=dict(uid=entry.uid, gid=entry.gid, mode=format(entry.mode, '04o'), kind='directory')))
        permissions = Manifest(tuple(entries.values())).encode()
        expected, stored, files, desired = dict(tree), {}, [], {}
        for path in exclusions: expected.pop(path,None)
        policy = w.encryption.policy(source, tree).files
        deadline, stored_bytes = time.monotonic() + g.timeout, 0
        for path in selected:
            self._progress('transform',path)
            if time.monotonic() > deadline:
                raise GitFailure('Encryption review exceeded its time budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'operation_seconds','limit':self.workflow.git.timeout})
            key = path_bytes(path)
            if refusal(key):
                raise GitFailure('Encryption file is outside safe scope', diagnostic_code='path_unsafe')
            existing = key in tree
            if existing and tree[key][0] not in (b'100644', b'100755'):
                raise GitFailure('Encryption requires a regular Git file', diagnostic_code='file_kind')
            raw = w.encryption.read(source, path, tree) if existing else w._read_bounded_file(g.root, key, False, FILE_CONTENT_LIMIT)
            if len(raw) > FILE_CONTENT_LIMIT:
                raise GitFailure('Encrypted file exceeds native budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
            from native_candidate import syntax
            try:
                text = raw.decode('utf8', 'strict')
                if '\0' in text: raise GitFailure('Encryption requires native text bytes', diagnostic_code='text_invalid')
                if path.endswith(('.yaml', '.yml', '.json')) or path.startswith('homeassistant/.storage/'):
                    self._progress('syntax',path)
                    syntax(path, text)
            except UnicodeError:
                raise GitFailure('Encryption requires lossless UTF-8', diagnostic_code='text_invalid') from None
            desired[path] = proposed_desired[path] if purpose=='selection' else w.encryption.intended(source, path, tree)
            if not existing and desired[path] is None:
                raise GitFailure('A new file requires an encryption intention', diagnostic_code='batch_incomplete')
            self._progress('transform',path)
            stored[path] = w.encryption.materialize(source,path,raw,tree,desired=desired[path],plaintext_confirmed=path in plaintext_acks) if purpose=='selection' else w.encryption.materialize(source,path,raw,tree,management=True)
            stored_bytes += len(stored[path])
            if stored_bytes > MAX_REVIEW:
                raise GitFailure('Encryption batch exceeds native byte budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'review_bytes','limit':MAX_REVIEW})
            oid = g._raw(('hash-object', '--stdin', '--no-filters'), input_bytes=stored[path], ciphertext_io_limit=CIPHERTEXT_LIMIT).strip()
            meta = entries.get(key)
            mode = tree[key][0] if existing else (b'100755' if meta.mode & stat.S_IXUSR else b'100644')
            expected[key] = mode, oid
            shown = dict(uid=meta.uid, gid=meta.gid, mode=format(meta.mode, '04o'), kind='file') if meta else None
            files.append(dict(path=path, patch='', encryption_source='Git' if existing else 'Reviewed Home Assistant Snapshot', action=('Change Encryption Key' if path in policy else 'Encrypt') if desired[path] else 'Store Unencrypted', key_id=desired[path]['key_id'] if desired[path] else None, previous_key_id=policy[path]['key_id'] if path in policy else None, tracking_added=not existing and not committed.selected(path), metadata=dict(before=shown if existing else None, after=shown, deleted=False), parents=[]))
        control = w.encryption.control(source,selected,exclusions,tree,management=True,desired_entries=desired if purpose=='selection' else None)
        finalization = dict(schema=1, original=base64.b64encode(original_scope).decode() if original_scope is not None else None, proposed=base64.b64encode(local_scope).decode(), session=w.encryption.session, pending=desired)
        protected=bool(selected or plaintext_acks or any(path.decode() in policy for path in exclusions) or purpose=='selection' and 'homeassistant/.storage/core.config_entries' in local.file_include)
        if protected:w.encryption.fresh()
        if purpose=='selection': finalization.update(schema=2,pending={},plaintext=plaintext_acks,generation=w.encryption.generation,view_epoch=w.encryption.session_epochs.get(w.encryption.session,0))
        public = dict(purpose=purpose, source=source, branch=prepared['branch'], subject=subject.strip(), files=files, selected_directories=[], parent_changes=parent_changes, parent_required=bool(parent_changes), scope_changed=scope_raw != previous_scope, previous_scope_document=previous_scope.decode() if previous_scope else None, scope_document=scope_raw.decode(), previous_permissions=prior_raw.decode() if prior_raw else None, permissions_preserved=permissions.decode(), permissions_with_parents=permissions.decode(), exclusions=[os.fsdecode(path) for path in exclusions], ambiguous_preserved=[], generation=generation)
        record = dict(proposal=proposal,purpose=purpose, public=public, selected=selected, selected_directories=[], directories={}, subject=subject.strip(), scope=scope_raw, original_scope=original_scope, local_scope=local_scope, new_paths=new_paths, admission_paths=admission_paths, policy_witnesses=policy_witnesses, parent_identities=identities, desired=desired, control_finalization=finalization, encryption_control=control, stored_content=stored, protected=protected, encryption_binding=(w.encryption.session,w.encryption.generation,w.encryption.session_epochs.get(w.encryption.session,0)) if purpose=='selection' else (w.encryption.session,w.encryption.generation), permissions=(permissions, permissions), expected=expected, source_tree=tree, prepared=prepared, live=live, generation=generation, version=version)
        bound = dict(proposal=proposal,public=public, prepared=prepared, original_scope=original_scope.decode() if original_scope is not None else None, local_scope=local_scope.decode(), live=live, policy_witnesses=policy_witnesses, parent_identities=identities, desired=desired, binding=record['encryption_binding'], index=digest(w._index()), version=version, content={path:digest(raw) for path,raw in stored.items()}, encryption_control=control.decode() if control else None)
        record['signature'] = digest(json.dumps(bound, sort_keys=True).encode())
        if len(json.dumps(public).encode()) > MAX_REVIEW:
            raise GitFailure('Encryption review exceeds native budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'review_bytes','limit':MAX_REVIEW})
        self._encryption_fresh(record)
        self._review_remote_source(prepared,options,generation)
        try:self._encryption_fresh(record)
        except BaseException:
            w.prepared_authority=None
            raise
        self._source_fresh_options(prepared, options)
        w._verify_index(prepared)
        return record

    def _review_remote_source(self, prepared, options, generation):
        w=self.workflow
        self._progress('source_validation')
        binding=(w.encryption.session,w.encryption.generation,w.encryption.session_epochs.get(w.encryption.session,0))
        try:
            w.require_source_ready(options,generation)
            with w.publication_transport(options) as (remote,branch,transport,identity):
                self._bound_route(prepared,remote,branch)
                actual=w.git.remote_tip(remote,branch,transport,identity)
            w.require_source_ready(options,generation)
            if w.encryption.authority is not None:w.encryption.require()
            if binding!=(w.encryption.session,w.encryption.generation,w.encryption.session_epochs.get(w.encryption.session,0)):
                raise GitFailure('Encryption authority changed during source validation',diagnostic_code='authority_changed')
            self._source_fresh_options(prepared,options)
            w._verify_index(prepared)
            if actual!=prepared['source']:
                raise GitFailure('Configured remote source changed',diagnostic_code='source_changed')
        except BaseException:
            w.prepared_authority=None
            raise

    def _source_fresh_options(self, prepared, options):
        self._progress('source_validation',semantic=False)
        w = self.workflow
        w._check_configuration(prepared, options)
        if w._prepared() != prepared or w.git.remote_commit(prepared['branch']) != prepared['source']:
            raise GitFailure('Encryption source changed; review again', diagnostic_code='source_changed')

    def _policy_witnesses(self, paths):
        self._progress('policy_inspection',semantic=False)
        w = self.workflow
        result = {}
        policies = set()
        for path in paths:
            parts = path_bytes(path).split(b'/')[:-1]
            policies.update(b'/'.join(parts[:length] + [b'.gitignore']) for length in range(len(parts) + 1))
        if len(policies) > 20000:
            raise GitFailure('Encryption policy witness limit exceeded', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'policy_paths','limit':20000})
        deadline = time.monotonic() + w.git.timeout
        for path in sorted(policies):
            if time.monotonic() > deadline:
                raise GitFailure('Encryption policy inspection timed out', diagnostic_code='git_timeout', diagnostic_context={'resource':'operation_seconds','limit':self.workflow.git.timeout})
            observed = _observe(w.git.root, path)
            raw = w._read_file(w.git.root, path, missing=True)
            if _observe(w.git.root, path) != observed:
                raise GitFailure('New encryption policy changed during inspection', diagnostic_code='policy_changed')
            result[path.decode()] = (observed, digest(raw) if raw is not None else None)
        result['native-exclude'] = digest(w._read_file(w.git.git_dir, b'info/exclude', missing=True) or b'')
        return result

    def _new_encryption_policy(self, source, path, tree):
        self.workflow.require_encryption_eligible(source, [path.decode()], tree)

    def _build(self, options, selected, subject, generation, version, display=None, selected_directories=None, candidates=None, purpose="save", proposal=None):
        if purpose=='selection' and not isinstance(proposal,dict):raise GitFailure('Complete selection proposal required', diagnostic_code='batch_incomplete')
        if purpose!='selection' and proposal is not None:raise GitFailure('Selection proposal has wrong purpose', diagnostic_code='proposal_invalid')
        if purpose in ("encryption","selection"):
            if display is not None or selected_directories or candidates:
                raise GitFailure("Encryption review accepts no content candidates or directory selections", diagnostic_code='proposal_invalid')
            return self._build_encryption(options,selected,subject,generation,version,proposal=proposal if purpose=='selection' else None)
        if purpose != "save":
            raise GitFailure("Unknown Save purpose", diagnostic_code='proposal_invalid')
        w, g = self.workflow, self.workflow.git
        if (not isinstance(selected, list) or len(selected) > 2000 or any(not isinstance(p, str) for p in selected)
                or len(set(selected)) != len(selected)):
            raise GitFailure('Exact selected file paths required', diagnostic_code='path_unsafe')
        if (not isinstance(subject, str) or not subject.strip() or len(subject.encode()) > 240
                or any(ord(c) < 32 or ord(c) == 127 for c in subject)):
            raise GitFailure('A single bounded commit subject is required', diagnostic_code='subject_invalid')
        directories = w.selected_directories(selected, [] if selected_directories is None else selected_directories)
        prepared = w._prepared()
        from native_candidate import capture, patch, file_proof
        candidate_values = capture(w, options, generation, version, display, selected, candidates)
        if display is not None:
            w.admit_display_paths(display, [path for path in selected if path not in candidate_values] + list(directories))
        source_tree = w._tree(prepared['source'])
        if any(path.encode() not in source_tree and w.encryption.intended(prepared['source'], path, source_tree) is not None for path in selected):
            raise GitFailure('Complete [Apply Encryption] before committing a new encrypted file', diagnostic_code='batch_incomplete')
        w.admit_files(selected)
        live_before = self._live(selected)
        evidence = {}
        preview = (w.preview(options, exact_paths=selected, direction='save', evidence=evidence)
                   if display is not None else w.preview(options, exact_paths=selected))
        source = preview['source']
        tree = w._tree(source)
        rows = {row['path']: row for row in preview['patches']}
        if any(path not in rows for path in selected):
            raise GitFailure('Selected file is no longer eligible; Preview again', diagnostic_code='proposal_invalid')
        selected = sorted(selected)
        files = [rows[path] for path in selected if path not in candidate_values or candidate_values[path]['result_exists']]
        live = self._live(selected)
        if live != live_before:
            raise GitFailure("Selected input changed across displayed Save evidence", diagnostic_code='review_changed')
        expected = dict(tree)
        stored_content = {}
        encrypted_policy = w.encryption.policy(source, tree)
        for row in files:
            path = row['path']; key = path.encode()
            if key in tree:
                w.encryption.read(source, path, tree)
            if row['metadata']['deleted']:
                expected.pop(key, None)
                continue
            transformed = (path in encrypted_policy.files
                           or path == 'homeassistant/.storage/core.config_entries')
            if transformed:
                from native_candidate import syntax
                raw = candidate_values[path]['raw'] if path in candidate_values else w._read_bounded_file(g.root, key, False, FILE_CONTENT_LIMIT)
                try:
                    text = raw.decode('utf8', 'strict')
                    if '\0' in text:
                        raise GitFailure('Encrypted Commit requires native text bytes', diagnostic_code='text_invalid')
                    if path.endswith(('.yaml', '.yml', '.json')) or path.startswith('homeassistant/.storage/'):
                        syntax(path, text)
                except UnicodeError:
                    raise GitFailure('Encrypted Commit requires lossless native UTF-8', diagnostic_code='text_invalid') from None
                stored_content[path] = w.encryption.materialize(source, path, raw, tree)
                oid = g._raw(('hash-object', '--stdin', '--no-filters'), input_bytes=stored_content[path], ciphertext_io_limit=CIPHERTEXT_LIMIT).strip()
                before = w.encryption.read(source, path, tree)
                row['patch'] = logical_patch(w, path, before, raw).decode('utf8')
                row['encryption'] = dict(encrypted=path in encrypted_policy.files)
                row.pop('intraline', None)
            elif path in candidate_values:
                candidate = candidate_values[path]
                oid = g._raw(('hash-object', '--stdin', '--no-filters'), input_bytes=candidate['raw']).strip()
                row['patch'] = patch(w, path, candidate['snapshot']['G'].encode(), candidate['raw'], int(tree[key][0], 8) if key in tree else int(row['metadata']['after']['mode'], 8), before_exists=candidate['snapshot']['G_exists']).decode('utf8')
                row.pop('intraline', None)
                row['candidate'] = dict(revision=candidate['revision'], sha256=candidate['sha256'], result_exists=candidate['result_exists'], noop=candidate['snapshot']['G_exists'] and candidate['raw'] == candidate['snapshot']['G'].encode())
            else:
                oid = g._raw(('hash-object', '--path=' + path, '--', str(g.root / path))).strip()
            if not re.fullmatch(b'[0-9a-f]{40}', oid):
                raise GitFailure('Expected selected Git blob identity', diagnostic_code='index_changed')
            mode = tree[key][0] if key in tree else b'100644'
            matches = re.findall(r'^(?:new file mode|new mode) (100[0-7]{3})$', row['patch'], re.M)
            if matches:
                mode = matches[-1].encode()
            if transformed:
                observes_mode = g._raw(('config', '--get', 'core.filemode'), allowed_returncodes=(0, 1)).strip() != b'false'
                if observes_mode or key not in tree:
                    mode = b'100755' if int(row['metadata']['after']['mode'], 8) & stat.S_IXUSR else b'100644'
            if (key not in tree and mode == b'100755'
                    and g._raw(('config', '--get', 'core.filemode'), allowed_returncodes=(0, 1)).strip() == b'false'):
                raise GitFailure('New executable mode cannot be staged under core.filemode=false; Save withheld during review', diagnostic_code='filemode_unsupported')
            # A new-file no-index patch may not share add's normalization. Do not
            # publish a normalized blob that the displayed raw patch did not show.
            hashes = re.findall(r'^index [0-9a-f]{40}\.\.([0-9a-f]{40})(?: |$)', row['patch'], re.M)
            if not transformed and path not in candidate_values and (hashes and hashes[-1].encode() != oid
                    or not hashes and (key not in tree or oid != tree[key][1])):
                raise GitFailure('Git normalization/input differs from displayed patch; Save withheld', diagnostic_code='review_changed')
            expected[key] = mode, oid
        previous_scope_raw = self._blob(source, SELECTION_KEY, tree)
        previous_scope = Selection.parse(previous_scope_raw) if previous_scope_raw is not None else None
        scope = w.scope.load()
        manifest_raw = self._blob(source, PERMISSIONS, tree)
        previous = Manifest.parse(manifest_raw) if manifest_raw is not None else Manifest()
        historical = {entry.path: entry for entry in previous.entries}
        old_files = {entry.path: entry for entry in previous.entries if entry.kind == 'file'}
        scope_paths = set(tree) | set(old_files)
        exclusions, ambiguous = [], []
        for path in sorted(scope_paths):
            if refusal(path) is not None or path.rsplit(b'/', 1)[-1] == b'.gitignore':
                continue
            try:
                # Exclusions grant deletion authority too: retain opaque names
                # that ordinary native Preview cannot identify exactly.
                path_bytes(path)
                path.decode('utf-8', 'strict')
                if not scope.selected(path):
                    if path.decode() in scope.file_exclude or previous_scope is not None and previous_scope.selected(path):
                        exclusions.append(path)
                    elif previous_scope is None:
                        ambiguous.append(os.fsdecode(path))
            except ValueError:
                continue  # unrelated opaque repository names confer no ownership
        for path in exclusions:
            expected.pop(path, None); old_files.pop(path, None)
        for row in files:
            path = row['path'].encode(); current = row['metadata']['after']
            if current is None:
                old_files.pop(path, None)
            else:
                old_files[path] = Record(path, 'file', current['uid'], current['gid'], int(current['mode'], 8))
        required = set().union(*(_parents(path) for path in old_files)) if old_files else set()
        current_parents = {r['path'].encode(): r for row in files for r in row['parents']}
        current_parents.update({path.encode():row for path,row in directories.items()})
        if any(path.encode() not in required for path in directories):raise GitFailure('Selected directory is outside retained manifest closure', diagnostic_code='proposal_invalid')
        changes = []
        for path in sorted(required & set(current_parents)):
            row = current_parents[path]
            if path.decode() in directories or path not in historical:
                changes.append(row)
        missing = [p for p in required if p not in historical]
        def compose(acknowledged):
            entries = dict(old_files)
            for path in required:
                prior = historical.get(path)
                observation = current_parents.get(path, {}).get('after')
                if (path.decode() in directories or acknowledged and prior is None) and observation:
                    entries[path] = Record(path, 'directory', observation['uid'], observation['gid'], int(observation['mode'], 8))
                elif prior is not None:
                    entries[path] = prior
                else:
                    return None
            return Manifest(tuple(entries.values())).encode()
        preserved, included = compose(False), compose(True)
        if included is None:
            raise GitFailure('Required parent metadata unavailable; Save withheld', diagnostic_code='permissions_changed')
        protected = bool(stored_content) or any(path in encrypted_policy.files for path in selected)
        for path in exclusions:
            if path.decode() in encrypted_policy.files:
                w.encryption.read(source, path, tree)
                protected = True
        if protected:
            w.encryption.require()
        encryption_control = w.encryption.control(source, selected, exclusions + [row['path'].encode() for row in files if row['metadata']['deleted']], tree)
        scope_raw = w._read_file(w.data, b'selection.json', missing=True)
        public = dict(source=source, branch=prepared['branch'], subject=subject.strip(), files=files,
                      selected_directories=list(directories.values()), parent_changes=[row for row in changes if row['path'] not in directories], parent_required=bool(missing), scope_changed=scope_raw != previous_scope_raw,
                      previous_scope_document=previous_scope_raw.decode() if previous_scope_raw else None,
                      previous_permissions=manifest_raw.decode() if manifest_raw else None,
                      scope_document=scope_raw.decode(), exclusions=[os.fsdecode(p) for p in exclusions],
                      ambiguous_preserved=ambiguous, permissions_preserved=preserved.decode() if preserved else None,
                      permissions_with_parents=included.decode(), generation=generation)
        if len(json.dumps(public).encode()) > MAX_REVIEW:
            raise GitFailure('Save review limit exceeded; select fewer files or a smaller change', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
        bound = dict(public=public, prepared=prepared, scope=scope_raw, live=live, directories=directories,
                     index=digest(w._index()), version=version, encryption_control=encryption_control.decode() if encryption_control else None,
                     encryption_binding=(w.encryption.session, w.encryption.generation), expected_content={path: digest(raw) for path, raw in stored_content.items()})
        signature = digest(json.dumps(bound, sort_keys=True, default=lambda v: v.decode() if isinstance(v, bytes) else v).encode())
        if w.selected_directories(selected, list(directories)) != directories:raise GitFailure('Directory changed during Save review', diagnostic_code='permissions_changed')
        if self._live(selected) != live:
            raise GitFailure('Selected input changed during Save review', diagnostic_code='input_changed')
        if display is not None:
            for path in selected:
                proof = file_proof(display, path) if path in candidate_values else display
                w.check_display_review(proof, [path], rows, evidence['digests'])
            if w.display_binding(options, generation, version) != display['binding']:
                raise GitFailure('Preview is stale; run a fresh Preview.', diagnostic_code='proposal_invalid')
        return dict(public=public, signature=signature, selected=selected, selected_directories=list(directories), directories=directories, subject=subject.strip(),
                    scope=scope_raw, encryption_control=encryption_control, stored_content=stored_content, plaintext_paths=[path for path in stored_content if path=='homeassistant/.storage/core.config_entries' and path not in encrypted_policy.files], protected=protected, encryption_binding=(w.encryption.session, w.encryption.generation), permissions=(preserved, included), expected=expected, source_tree=tree,
                    prepared=prepared, live=live, generation=generation, version=version, candidates=candidates, candidate_values=candidate_values, display=display)

    def review(self, options, selected, subject, generation, version, display=None, selected_directories=None, candidates=None, purpose="save", proposal=None):
        self.clear_review()
        epoch = self.epoch
        if candidates is not None:
            candidates = json.loads(json.dumps(candidates))
        proposal=json.loads(json.dumps(proposal)) if proposal is not None else None
        args = (options, selected, subject, generation, version)
        record = self._build(*args,proposal=proposal, display=display, selected_directories=selected_directories, candidates=candidates, purpose=purpose)
        if self.epoch != epoch:
            raise GitFailure("Save review expired during inspection", diagnostic_code='review_expired')
        record['nonce'] = secrets.token_urlsafe(32)
        self.reviewed = record
        return dict(record['public'], review_id=record['nonce'])

    def _owner(self, ctx, evidence, recovery=False):
        if evidence.get('encrypted') and not recovery and not evidence.get('publication_issued'):
            self.workflow.encryption.fresh()
        record = getattr(self, '_active_encryption_record', None)
        if not recovery and not evidence.get('publication_issued'):
            for path in evidence.get('plaintext_paths',[]):
                if not self.workflow.encryption.plaintext_allowed(evidence['source'],path): raise GitFailure('Credential plaintext acknowledgement expired; review again', diagnostic_code='warning_required')
        if evidence.get('purpose') in ('encryption','selection') and not recovery and not evidence.get('publication_issued'):
            if record is None:
                raise GitFailure('Encryption publication evidence unavailable', diagnostic_code='operation_changed')
            # Authorization may block on a remote probe. Recheck snapshots after it.
            self._encryption_fresh(record)
        ownership=ctx.operation_store.native_save_ownership(evidence['operation_id'],evidence['generation'],None if recovery else evidence['generation'])
        if not recovery and record is not None and record.get('purpose')=='selection' and record['protected']:
            self.workflow.encryption.require()
        return ownership

    def _operation(self, ctx, evidence):
        ctx.operation_store.update_native_save_operation(evidence['operation_id'], evidence['generation'],
                                                         evidence=evidence, worker_generation=evidence['generation'])
        if evidence.get('purpose') in ('encryption','selection'):self._progress(evidence['phase'])
        self.checkpoint(evidence['phase'])

    def _release_ref(self, evidence):
        g = self.workflow.git
        ref = 'refs/ha-ops/native-save/' + evidence['operation_id']
        found = g._raw(('rev-parse', '--verify', '--quiet', ref), allowed_returncodes=(0, 1)).strip()
        if not found:
            return
        commit = found.decode()
        if (evidence.get('commit') is None or commit != evidence['commit']
                or g._raw(('rev-list', '--parents', '-n', '1', commit)).split() != [found, evidence['source'].encode()]
                or ('HA-Ops-Native-Save: ' + evidence['operation_id']).encode() not in g._raw(('cat-file', 'commit', commit))):
            raise GitFailure('Unknown native Save operation ref; retain recovery fence', diagnostic_code='operation_changed')
        g._raw(('update-ref', '-d', ref, commit))

    def _index_tree(self):
        return self.workflow.git._raw(('write-tree',)).strip().decode()

    def _index_entries(self, skips):
        entries = {}
        for row in self.workflow.git._raw(('ls-files', '-v', '--stage', '-z')).split(b'\0'):
            if not row: continue
            header, separator, path = row.partition(b'\t'); fields = header.split()
            if (not separator or len(fields) != 4 or fields[0] != (b'S' if os.fsdecode(path) in skips else b'H')
                    or fields[3] != b'0'):
                raise GitFailure('Unknown/conflicted index flags; native Save remains fenced', diagnostic_code='index_changed')
            entries[path] = fields[1], fields[2]
        return entries

    def _restore_if_owned(self, source, before, expected, skips, owner=lambda: None):
        w, g = self.workflow, self.workflow.git
        current = self._index_entries(skips)
        for path in set(current) | set(before) | set(expected):
            if current.get(path) not in (before.get(path), expected.get(path)):
                raise GitFailure('Unknown staging detected; native Save remains fenced', diagnostic_code='index_changed')
        owner()
        g._raw(('read-tree', source))
        if skips: g._raw(('update-index', '--skip-worktree', '--') + tuple(skips))

    def _bound_route(self, prepared, remote, branch):
        if (remote, branch) != (prepared['remote'], prepared['branch']):
            raise GitFailure('Publication transport differs from reviewed remote/branch; Save withheld', diagnostic_code='route_changed')

    def _expect_directory_witnesses(self, record):
        # Final local evidence only: source and route have already passed their
        # last blocking checks. Do not introduce another Git wait here.
        w = self.workflow
        for path, value in record['directories'].items():
            if (w._parent_observation(path_bytes(path))[0] != value['identity']
                    or any(w._parent_observation(path_bytes(parent))[0] != identity
                           for parent, identity in value['ancestors'].items())):
                raise GitFailure('Selected directory changed before publication; Review Save again', diagnostic_code='permissions_changed')
        if w._read_file(w.data, b'selection.json', missing=True) != record.get('original_scope', record['scope']):
            raise GitFailure('Reviewed scope changed before publication; Review Save again', diagnostic_code='scope_changed')

    def _source_fresh(self, ctx, prepared, finalized=None):
        self._progress('source_validation',semantic=False)
        """Check fresh configuration and only the operation's known source states."""
        w = self.workflow
        w._check_configuration(prepared, ctx.load_options())
        current = w._prepared()
        if current != prepared and (finalized is None or current != finalized):
            raise GitFailure('Native preparation changed; preserve source state and review again', diagnostic_code='source_changed')
        allowed = (prepared['source'],) if finalized is None else (prepared['source'], finalized['source'])
        if w.git.remote_commit(prepared['branch']) not in allowed:
            raise GitFailure('Local source changed; publication remains fenced', diagnostic_code='source_changed')

    def _finalize(self, ctx, evidence, recovery=False):
        self._progress('finalize_controls')
        w, g = self.workflow, self.workflow.git
        self._owner(ctx, evidence, recovery)
        commit, source = evidence['commit'], evidence['source']
        if g._raw(('rev-list', '--parents', '-n', '1', commit)).split() != [commit.encode(), source.encode()]:
            raise GitFailure('Recorded Save commit ancestry changed', diagnostic_code='operation_changed')
        if (self._index_entries(evidence['skip']) != w._tree(commit)
                or g._raw(('rev-parse', commit + '^{tree}')).strip().decode() != evidence['tree']):
            raise GitFailure('Owned Save index changed; publication remains fenced', diagnostic_code='index_changed')
        prepared = evidence.get('prepared')
        if not isinstance(prepared, dict):
            raise GitFailure('Original prepared identity unavailable; retain recovery fence', diagnostic_code='operation_changed')
        value = dict(source=commit, branch=evidence['branch'], remote=evidence['remote'], skip=evidence['skip'])
        self._source_fresh(ctx, prepared, value)
        current = g.remote_commit(evidence['branch'])
        if current not in (source, commit):
            raise GitFailure('Local source changed; publication remains fenced', diagnostic_code='source_changed')
        if current != commit:
            self._owner(ctx, evidence, recovery)
            g._raw(('update-ref', 'refs/remotes/origin/' + evidence['branch'], commit, source))
        temporary = w.data / ('.prepared-save-' + secrets.token_hex(12))
        fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
        try:
            with os.fdopen(fd, 'w') as output:
                json.dump(value, output); output.flush(); os.fsync(output.fileno())
            self._owner(ctx, evidence, recovery)
            self._source_fresh(ctx, prepared, value)
            os.replace(temporary, w.prepared_path)
        finally:
            if temporary.exists(): temporary.unlink()
        w._verify_index(value)
        self._owner(ctx, evidence, recovery)
        if evidence.get('purpose') in ('encryption','selection'):
            self._progress('finalize_controls')
            self._finalize_encryption(evidence)
        self._release_ref(evidence)
        return dict(published=True, commit=commit, message='Selection changes applied to Git' if evidence.get('purpose')=='selection' else 'Encryption changes published to Git' if evidence.get('purpose')=='encryption' else 'Selected changes saved to Git')

    def execute(self, ctx, options, payload, command_id):
        try:
            return self._execute(ctx, options, payload, command_id)
        finally:
            self._active_encryption_record = None

    def _execute(self, ctx, options, payload, command_id):
        self._progress('review_validation')
        record = self.reviewed
        self.clear_review()
        if (not record or set(payload) != {'review_id', 'parents_ack', 'scope_ack'}
                or payload['review_id'] != record['nonce'] or type(payload['parents_ack']) is not bool
                or type(payload['scope_ack']) is not bool):
            raise GitFailure('Save review expired; Review Save again', diagnostic_code='review_expired')
        review = record['public']
        if review['parent_required'] and not payload['parents_ack'] or review['scope_changed'] and not payload['scope_ack']:
            raise GitFailure('Required parent/folder control group must be explicitly reviewed', diagnostic_code='parent_ack_required')
        generation = ctx.read_state().get('operation_generation')
        current = self._build(options, record['selected'], record['subject'], generation, ctx.addon_version(), selected_directories=record['selected_directories'], candidates=record.get('candidates'), display=record.get('display'), purpose=record.get('purpose', 'save'),proposal=record.get('proposal'))
        if current['signature'] != record['signature']:
            raise GitFailure('Reviewed input changed; Review Save again', diagnostic_code='review_changed')
        self._source_fresh(ctx, record['prepared'])
        with self.workflow.publication_transport(ctx.load_options()) as (remote, branch, transport, identity):
            self._bound_route(record['prepared'], remote, branch)
            if self.workflow.git.remote_tip(remote, branch, transport, identity) != review['source']:
                raise GitFailure('Remote changed; Refresh and review again', diagnostic_code='source_changed')
        self._source_fresh(ctx, record['prepared'])
        # Network latency must not create an unchecked selected-input gap.
        if self._record_directories(record) != record['directories']:raise GitFailure('Directory changed before Save', diagnostic_code='permissions_changed')
        if self._record_live(record) != record['live']:
            raise GitFailure('Selected input changed before Save', diagnostic_code='input_changed')
        w, g = self.workflow, self.workflow.git
        controls = {SELECTION_KEY: record['scope'], PERMISSIONS: record['permissions'][int(payload['parents_ack'])]}
        if record.get('encryption_control') is not None:
            controls[POLICY_KEY] = record['encryption_control']
        expected = dict(record['expected'])
        for path, raw in controls.items():
            expected[path.encode()] = b'100644', g._raw(('hash-object', '--stdin', '--no-filters'), input_bytes=raw).strip()
        self._active_encryption_record = record if record.get('protected') or record.get('purpose')=='selection' else None
        evidence = dict(plaintext_paths=record.get('plaintext_paths',[]),purpose=record.get('purpose', 'save'), control_finalization=record.get('control_finalization'), encrypted=record['protected'], kind='native_save', phase='staging', prepared=record['prepared'], operation_id=command_id, source=review['source'],
                        remote=record['prepared']['remote'], branch=record['prepared']['branch'], skip=record['prepared']['skip'],
                        generation=generation, expected=[[base64.b64encode(path).decode(),
                            list(expected[path][i].decode() for i in (0, 1)) if path in expected else None]
                            for path in sorted(set(expected) | set(record['source_tree']))
                            if expected.get(path) != record['source_tree'].get(path)], commit=None,
                        review_digest=record['signature'])
        self._operation(ctx, evidence)
        pushing = False
        guarded_push = bool(evidence.get('encrypted') or record.get('purpose')=='selection')
        try:
            staged_expected = dict(record['source_tree'])
            for row in review['files']:
                self._owner(ctx, evidence)
                if row['metadata']['deleted']:
                    g._raw(('update-index', '--force-remove', '--', row['path']))
                elif row['path'] in record.get('stored_content', {}):
                    w.encryption.require()
                    if (w.encryption.session, w.encryption.generation) != record['encryption_binding'][:2]:
                        raise GitFailure('Encrypted Commit authority changed', diagnostic_code='authority_changed')
                    raw = record['stored_content'][row['path']]
                    self._owner(ctx, evidence)
                    self._progress('staging_objects')
                    oid = g._raw(('hash-object', '-w', '--stdin', '--no-filters'), input_bytes=raw, ciphertext_io_limit=CIPHERTEXT_LIMIT).strip()
                    self._owner(ctx, evidence)
                    w.encryption.require()
                    if oid != expected[row['path'].encode()][1] or self._index_entries(record['prepared']['skip']) != staged_expected:
                        raise GitFailure('Encrypted Commit input/index changed', diagnostic_code='index_changed')
                    mode = expected[row['path'].encode()][0].decode()
                    g._raw(('update-index', '--add', '--cacheinfo', mode + ',' + oid.decode() + ',' + row['path']))
                elif row['path'] in record.get('candidate_values', {}):
                    candidate = record['candidate_values'][row['path']]
                    if self._index_entries(record['prepared']['skip']) != staged_expected:
                        raise GitFailure('Index changed before candidate staging; preserve foreign index', diagnostic_code='index_changed')
                    index_before = w._index()
                    self._owner(ctx, evidence)
                    oid = g._raw(('hash-object', '-w', '--stdin', '--no-filters'), input_bytes=candidate['raw']).strip()
                    self._owner(ctx, evidence)
                    if (self._record_live(record) != record['live'] or oid != expected[row['path'].encode()][1]):
                        raise GitFailure('Candidate input changed before staging', diagnostic_code='index_changed')
                    self._owner(ctx, evidence)
                    if w._index() != index_before or self._index_entries(record['prepared']['skip']) != staged_expected:
                        raise GitFailure('Index changed during candidate materialization; preserve foreign index', diagnostic_code='index_changed')
                    mode = expected[row['path'].encode()][0].decode()
                    self._owner(ctx, evidence)
                    g._raw(('update-index', '--add', '--cacheinfo', mode + ',' + oid.decode() + ',' + row['path']))
                else:
                    g._raw(('add', '--', row['path']))
                key = row['path'].encode()
                if key in expected:
                    staged_expected[key] = expected[key]
                else:
                    staged_expected.pop(key, None)
            for path in review['exclusions']:
                self._owner(ctx, evidence)
                g._raw(('update-index', '--force-remove', '--', path))
            for path, raw in controls.items():
                self._owner(ctx, evidence)
                oid = g._raw(('hash-object', '-w', '--stdin', '--no-filters'), input_bytes=raw).strip().decode()
                self._owner(ctx, evidence)
                g._raw(('update-index', '--add', '--cacheinfo', '100644,' + oid + ',' + path))
            self.checkpoint('staged')
            self._source_fresh(ctx, record['prepared'])
            self._owner(ctx, evidence)
            tree = self._index_tree()
            if w._tree(tree) != expected or self._index_entries(record['prepared']['skip']) != expected:
                raise GitFailure('Staged tree differs from exact reviewed paths/controls', diagnostic_code='index_changed')
            options_diff = ('--no-ext-diff', '--no-textconv', '--no-renames', '--no-color', '--binary', '--full-index', '--no-relative', '--src-prefix=a/', '--dst-prefix=b/')
            for row in review['files']:
                if row['metadata']['deleted'] and row['path'] in w.encryption.policy(review['source'], record['source_tree']).files:
                    w.encryption.require()
                    if row['path'].encode() in expected:
                        raise GitFailure('Selected encrypted deletion remains in the staged tree', diagnostic_code='index_changed')
                    continue
                if row['path'] in record.get('stored_content', {}):
                    w.encryption.require()
                    if g._raw(('cat-file', 'blob', expected[row['path'].encode()][1].decode()), ciphertext_io_limit=CIPHERTEXT_LIMIT) != record['stored_content'][row['path']]:
                        raise GitFailure('Encrypted staged object differs from reviewed content', diagnostic_code='index_changed')
                    continue
                patch = g._raw(('diff', '--cached') + options_diff + (review['source'], '--', row['path']), patch_io_limit=PATCH_STREAM_LIMIT).decode('utf-8', 'replace')
                if patch != row['patch']:
                    raise GitFailure('Staged patch differs from displayed review; Save withheld', diagnostic_code='review_changed')
            if self._record_directories(record) != record['directories']:raise GitFailure('Selected directory changed during staging', diagnostic_code='index_changed')
            if self._record_live(record) != record['live'] or w._read_file(w.data, b'selection.json', missing=True) != record.get('original_scope', record['scope']):
                raise GitFailure('Reviewed live/scope input changed during staging', diagnostic_code='scope_changed')
            if tree == g._raw(('rev-parse', review['source'] + '^{tree}')).strip().decode():
                result=dict(published=False, commit=review['source'], message='No reviewed changes to save')
                if record.get('purpose')=='selection':
                    self._source_fresh(ctx,record['prepared'])
                    self._owner(ctx,evidence)
                    self._finalize_encryption(dict(evidence,commit=review['source']))
                    result.update(selection_applied=True,message='Selection changes accepted; Git content is unchanged')
                ctx.operation_store.complete_native_save_operation(command_id,generation,dict(ok=True,**result),worker_generation=generation)
                return result
            self._owner(ctx, evidence)
            self._progress('child_commit')
            commit = g._raw(('-c', 'user.name=HA Ops', '-c', 'user.email=ha-ops@localhost',
                             'commit-tree', tree, '-p', review['source'], '-m', record['subject'],
                             '-m', 'HA-Ops-Native-Save: ' + command_id)).strip().decode()
            self._owner(ctx, evidence)
            g._raw(('update-ref', 'refs/ha-ops/native-save/' + command_id, commit, '0' * 40))
            evidence.update(phase='committed', commit=commit, tree=tree)
            self._operation(ctx, dict(evidence))
            self._source_fresh(ctx, record['prepared'])
            self._progress('remote_lease')
            with w.publication_transport(ctx.load_options()) as (remote, branch, transport, identity):
                self._bound_route(record['prepared'], remote, branch)
                if g.remote_tip(remote, branch, transport, identity) != review['source']:
                    raise GitFailure('Remote changed before publication; Save withheld', diagnostic_code='source_changed')
                self._source_fresh(ctx, record['prepared'])
                if (self._index_entries(record['prepared']['skip']) != expected
                        or self._record_directories(record) != record['directories']
                        or self._record_live(record) != record['live'] or w._read_file(w.data, b'selection.json', missing=True) != record.get('original_scope', record['scope'])):
                    raise GitFailure('Reviewed input/index changed before publication', diagnostic_code='index_changed')
                evidence['phase'] = 'pushing'
                self._operation(ctx, dict(evidence))
                self._source_fresh(ctx, record['prepared'])
                pushing = not guarded_push and not bool(record['selected_directories'])
                self._owner(ctx, evidence)
                self._bound_route(record['prepared'], remote, branch)
                if record['selected_directories']:
                    self._expect_directory_witnesses(record)
                    self._owner(ctx, evidence)
                    pushing = not guarded_push
                if guarded_push:
                    pushing = False
                    def before_push():
                        nonlocal pushing
                        self._owner(ctx, evidence)
                        self._source_fresh(ctx, record['prepared'])
                        if self._index_entries(record['prepared']['skip']) != expected:
                            raise GitFailure('Index changed at publication boundary', diagnostic_code='index_changed')
                        self._encryption_fresh(record)
                        evidence['publication_issued'] = True
                        pushing = True
                        if record.get('purpose') in ('encryption','selection'):self._progress('issued')
                    g.publish_child(remote, branch, review['source'], commit, transport, identity, before_push=before_push)
                else:
                    g.publish_child(remote, branch, review['source'], commit, transport, identity)
                self._progress('reconcile_publication')
                self.checkpoint('published')
                self._bound_route(record['prepared'], remote, branch)
                if g.remote_tip(remote, branch, transport, identity) != commit:
                    raise GitFailure('Publication response not reconciled; Inspect Save publication', diagnostic_code='publication_unconfirmed')
            self._progress('publication_confirmed')
            evidence['publication_observed']=True
            self._operation(ctx,dict(evidence))
            result = self._finalize(ctx, evidence)
            ctx.operation_store.complete_native_save_operation(command_id, generation, dict(ok=True, **result), worker_generation=generation)
            return result
        except BaseException as error:
            diagnostic=getattr(self,'diagnostics',None)
            try:
                if diagnostic:diagnostic.capture(error)
            except Exception:pass
            if isinstance(error, PublicationLeaseRejected):
                # Persist the proven no-update result before attempting recovery.
                # A crash before this write retains the conservative pushing fence.
                evidence['phase'] = 'rejected_local'
                self._operation(ctx, dict(evidence))
                pushing = False
            if (not pushing and guarded_push
                    and evidence.get('phase')=='pushing' and evidence.get('publication_issued') is not True):
                # This worker observed refusal before its sole push launch.
                # Persist that fact before cleanup, which can still be refused.
                # A crash before this generation-checked write stays uncertain.
                evidence['phase']='rejected_local'
                self._operation(ctx, dict(evidence))
            if not pushing:
                self._owner(ctx, evidence)
                self._restore_if_owned(review['source'], record['source_tree'], expected, record['prepared']['skip'],
                                       owner=lambda: self._owner(ctx, evidence))
                self._owner(ctx, evidence)
                self._release_ref(evidence)
                ctx.operation_store.complete_native_save_operation(command_id, generation,
                    dict(ok=False, safe_terminal=True, published=False, lease_rejected=isinstance(error, PublicationLeaseRejected), message='Save not published; owned index restored. Refresh and review again.'), worker_generation=generation)
            raise

    def inspect(self, ctx, options, operation_id):
        self._progress('inspect_recovery')
        self.clear_review()
        operation = ctx.read_state().get('active_operation') or {}
        evidence = operation.get('evidence') or {}
        if operation.get('command') != 'native_save' or operation.get('command_id') != operation_id:
            raise GitFailure('Native Save operation changed; retain recovery fence', diagnostic_code='operation_changed')
        if not evidence:
            generation = operation.get('accepted_generation')
            ctx.operation_store.native_save_ownership(operation_id, generation)
            prepared = self.workflow._prepared()
            if not prepared:
                raise GitFailure('No prepared source evidence; retain recovery fence', diagnostic_code='prepared_missing')
            self.workflow._verify_index(prepared)
            ref = 'refs/ha-ops/native-save/' + operation_id
            if self.workflow.git._raw(('rev-parse', '--verify', '--quiet', ref), allowed_returncodes=(0, 1)).strip():
                raise GitFailure('Unexplained operation commit; retain recovery fence', diagnostic_code='operation_changed')
            message = 'Save interrupted before write intent; unchanged prepared index verified, no publication was launched.'
            ctx.operation_store.complete_native_save_operation(operation_id, generation, dict(ok=True, published=False, message=message))
            return dict(published=False, message=message)
        if evidence.get('kind') != 'native_save':
            raise GitFailure('Unknown native intent; retain recovery fence', diagnostic_code='operation_changed')
        self._owner(ctx, evidence, recovery=True)
        if evidence.get('phase') in {'staging', 'committed', 'rejected_local'}:
            before = self.workflow._tree(evidence['source'])
            expected = dict(before)
            for encoded, target in evidence['expected']:
                path = base64.b64decode(encoded)
                if target is None: expected.pop(path, None)
                else: expected[path] = tuple(item.encode() for item in target)
            self._restore_if_owned(evidence['source'], before, expected, evidence['skip'],
                                   owner=lambda: self._owner(ctx, evidence, recovery=True))
            self._owner(ctx, evidence, recovery=True)
            self._release_ref(evidence)
            ctx.operation_store.complete_native_save_operation(operation_id, evidence['generation'], dict(ok=True, published=False, message='Abandoned prepublication Save safely restored; review again'))
            return dict(published=False, message='Abandoned prepublication Save safely restored; review again')
        if not evidence.get('commit'):
            raise GitFailure('Publication commit unavailable; keep uncertainty fenced', diagnostic_code='publication_unconfirmed')
        current_remote = self.workflow.local_remote or options.get('repo_url', '')
        if current_remote != evidence['remote'] or str(options.get('repo_branch') or 'main') != evidence['branch']:
            raise GitFailure('Configured route changed; publication remains fenced', diagnostic_code='route_changed')
        self.workflow._check_configuration(evidence['prepared'], ctx.load_options())
        with self.workflow.publication_transport(ctx.load_options()) as (remote, branch, transport, identity):
            self._bound_route(evidence, remote, branch)
            tip = self.workflow.git.remote_tip(remote, branch, transport, identity)
        if tip == evidence['commit']:
            self._progress('publication_confirmed')
            result = self._finalize(ctx, evidence, recovery=True)
            ctx.operation_store.complete_native_save_operation(operation_id, evidence['generation'], dict(ok=True, **result))
            return result
        return dict(published=False, commit=evidence['commit'], observed=tip,
                    message='Publication not observed at the recorded commit; uncertainty remains fenced. Inspect never retries push.')
