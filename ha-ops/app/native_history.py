"""Reachable scoped Git history and process-local exact Restore reviews."""
import hashlib
import json
import re
import secrets
import time
from pathlib import Path

import backups
from native_git import GitFailure
from native_apply import BLOB_LIMIT, TOTAL_CAPTURE_LIMIT
from native_metadata import Manifest, _parents
from native_paths import path_bytes, refusal
from native_storage_tree import storage_file_policy
from native_candidate import syntax
from native_encryption import CIPHERTEXT_LIMIT, logical_patch, private_scratch

DIFF_OPTIONS = ('--no-ext-diff','--no-textconv','--no-renames','--no-color','--binary','--full-index','--no-relative','--src-prefix=a/','--dst-prefix=b/')


class NativeHistory:
    def __init__(self, workflow):
        self.w = workflow

    def _bounded(self,payload):
        if len(json.dumps(payload).encode())>4*1024*1024:raise GitFailure('Historical response budget exceeded', diagnostic_code='history_response_budget')
        return payload

    def _start(self, ctx):
        w=self.w; prepared=w._prepared()
        if not prepared:raise GitFailure('Refresh Git Source first', diagnostic_code='history_refresh_git_source_first')
        w.save._source_fresh(ctx,prepared)
        w._verify_index(prepared)
        if not (w.data/'selection.json').is_file():raise GitFailure('Confirm folder selection first', diagnostic_code='history_confirm_folder_selection_first')
        return dict(prepared=prepared,scope=w._read_file(w.data,b'selection.json'),index=w._index(),binding=w.apply._binding(ctx),version=ctx.addon_version(),generation=ctx.read_state()['operation_generation'])

    def _fresh(self,ctx,fence):
        w=self.w;w.save._source_fresh(ctx,fence['prepared'])
        if (w._prepared()!=fence['prepared'] or w._read_file(w.data,b'selection.json')!=fence['scope'] or w._index()!=fence['index'] or w.apply._binding(ctx)!=fence['binding'] or ctx.addon_version()!=fence['version'] or ctx.read_state()['operation_generation']!=fence['generation']):raise GitFailure('History inputs changed; result withheld', diagnostic_code='history_history_inputs_changed_result_withheld')

    def _commit(self,commit,source):
        if not isinstance(commit,str) or not re.fullmatch('[0-9a-f]{40}',commit):raise GitFailure('Exact lowercase commit ID required', diagnostic_code='history_exact_lowercase_commit_id_required')
        if self.w.git._raw(('cat-file','-t',commit)).strip()!=b'commit':raise GitFailure('Historical commit required', diagnostic_code='history_historical_commit_required')
        try:self.w.git._raw(('merge-base','--is-ancestor',commit,source))
        except GitFailure:raise GitFailure('Commit is outside prepared source history', diagnostic_code='history_commit_is_outside_prepared_source_history')
        return commit

    def _safe(self,trees):
        selection=self.w.scope.load();result=set();skip=set(self.w._prepared()['skip']);deadline=time.monotonic()+self.w.git.timeout
        for path in set().union(*(set(tree) for tree in trees)):
            if time.monotonic()>deadline:raise GitFailure('Historical path policy timed out', diagnostic_code='history_historical_path_policy_timed_out')
            try:
                path_bytes(path);text=path.decode('utf8','strict')
                if refusal(path) or not selection.selected(path) or text in skip or any(c<32 or c==127 for c in path):continue
                if any(path in tree and tree[path][0] not in (b'100644',b'100755') for tree in trees):continue
                if path.startswith(b'homeassistant/.storage/'):
                    storage_file_policy(text)
                    for tree in trees:
                        if path not in tree:continue
                        blob=tree[path][1]
                        if blob:
                            size=int(self.w.git._raw(('cat-file','-s',blob.decode())).strip())
                            if size>CIPHERTEXT_LIMIT:raise GitFailure('Storage history blob exceeds limit', diagnostic_code='history_storage_history_blob_exceeds_limit')
                            raw=self.w.git._raw(('cat-file','blob',blob.decode()),ciphertext_io_limit=CIPHERTEXT_LIMIT)
                        else:raw=self.w._read_bounded_file(self.w.git.root,path,False,BLOB_LIMIT)
                        storage_file_policy(text,raw[:16])
                result.add(text)
            except (ValueError,UnicodeError,GitFailure,OSError):continue
        if len(result)>2000:raise GitFailure('Historical path limit exceeded', diagnostic_code='history_historical_path_limit_exceeded')
        return sorted(result)

    def list(self,ctx,payload):
        if payload and set(payload)!={'offset','source','scope'}:raise GitFailure('History accepts only its continuation', diagnostic_code='history_history_accepts_only_its_continuation')
        offset=payload.get('offset',0)
        if type(offset) is not int or not 0<=offset<=1000000:raise GitFailure('Bounded history offset required', diagnostic_code='history_bounded_history_offset_required')
        fence=self._start(ctx);source=fence['prepared']['source']
        scope=hashlib.sha256(fence['scope']+fence['index']).hexdigest()
        if offset and (payload.get('source')!=source or payload.get('scope')!=scope):raise GitFailure('History continuation expired', diagnostic_code='history_history_continuation_expired')
        raw=self.w.git._raw(('log','--format=%H%x00%cI%x00%s%x00','--max-count=51','--skip='+str(offset),source,'--'))
        rows=[]
        for line in raw.splitlines():
            fields=line.split(b'\0')
            if len(fields)!=4 or fields[-1] or not re.fullmatch(b'[0-9a-f]{40}',fields[0]):raise GitFailure('Malformed history output', diagnostic_code='history_malformed_history_output')
            rows.append(dict(commit=fields[0].decode(),date=fields[1].decode('utf8','replace'),subject=fields[2].decode('utf8','replace')))
        self._fresh(ctx,fence)
        return self._bounded(dict(source=source,scope=scope,commits=rows[:50],next_offset=offset+50 if len(rows)>50 else None))

    def diff(self,ctx,payload):
        if set(payload)!={'commit'}:raise GitFailure('Exact historical commit required', diagnostic_code='history_exact_historical_commit_required')
        fence=self._start(ctx);commit=self._commit(payload['commit'],fence['prepared']['source'])
        parents=self.w.git._raw(('rev-list','--parents','-n','1',commit)).split()[1:]
        tree=self.w._tree(commit);old=self.w._tree(parents[0].decode()) if parents else {}
        paths=self._safe([old,tree]);patch=b''
        if paths:
            encrypted = self.w.encryption.policy(commit, tree).files
            previous_policy = self.w.encryption.policy(parents[0].decode(), old).files if parents else {}
            if encrypted or previous_policy:
                patches = []
                for path in paths:
                    before = self.w.encryption.read(parents[0].decode(), path, old) if parents else None
                    after = self.w.encryption.read(commit, path, tree)
                    patches.append(logical_patch(self.w, path, before, after))
                    if sum(map(len, patches)) > 4 * 1024 * 1024:
                        raise GitFailure('Decrypted historical diff exceeds its response budget', diagnostic_code='history_decrypted_historical_diff_exceeds_its_response_budget')
                patch = b''.join(patches)
            else:
                args=('diff',)+DIFF_OPTIONS+(parents[0].decode(),commit,'--') if parents else ('diff-tree','--root','--no-commit-id','-p')+DIFF_OPTIONS+(commit,'--')
                patch=self.w.git._raw(args+tuple(paths))
        # Restore candidates include current safe live paths and source entries.
        live={path.encode():(b'100644',b'') for path in self.w.scope.inventory(self.w.scope.load(),max_entries=10000).paths}
        candidates=[path for path in self._safe([tree,self.w._tree(fence['prepared']['source']),live]) if path.startswith('homeassistant/')]
        self._fresh(ctx,fence)
        return self._bounded(dict(commit=commit,source=fence['prepared']['source'],semantics='First-parent → selected commit' if parents else 'Root commit',patch=patch.decode('utf8','replace'),paths=candidates))

    def review(self,ctx,commit,selected):
        a=self.w.apply;a.clear_review();epoch=a.epoch
        if not isinstance(selected,list) or not selected or len(selected)>2000 or any(not isinstance(p,str) for p in selected) or len(set(selected))!=len(selected):raise GitFailure('Choose a bounded nonempty file set', diagnostic_code='history_choose_a_bounded_nonempty_file_set')
        fence=self._start(ctx);commit=self._commit(commit,fence['prepared']['source']);tree=self.w._tree(commit)
        candidates=self.diff(ctx,{'commit':commit})['paths']
        if any(p not in candidates or not p.startswith('homeassistant/') for p in selected):raise GitFailure('Restore selection outside qualified safe scope', diagnostic_code='history_restore_selection_outside_qualified_safe_scope')
        storage=all(p.startswith('homeassistant/.storage/') for p in selected)
        if any(p.startswith('homeassistant/.storage/') for p in selected) and not storage:raise GitFailure('Storage Restore cannot mix lifecycle groups', diagnostic_code='history_storage_restore_cannot_mix_lifecycle_groups')
        manifest=Manifest.parse(self.w.git._raw(('show',commit+':.ha-ops/permissions.json'))) if b'.ha-ops/permissions.json' in tree else Manifest()
        metadata={r.path:r for r in manifest.entries};parent_names=set().union(*(_parents(path_bytes(p)) for p in selected))
        current=a._capture(selected);parents=a._parent_states(p.decode() for p in parent_names)
        targets={};attributes=[];parent_targets={};total=0;patches=[]
        def public(r):return dict(uid=r.uid,gid=r.gid,mode=format(r.mode,'04o'),kind=r.kind) if r else None
        with private_scratch(self.w.data) as scratch:
            scratch = str(scratch)
            for path in sorted(selected):
                raw=path_bytes(path);target=None;entry=metadata.get(raw)
                if raw in tree:
                    if tree[raw][0] not in (b'100644',b'100755') or entry is None or entry.kind!='file':raise GitFailure('Exact historical file metadata unavailable', diagnostic_code='history_exact_historical_file_metadata_unavailable')
                    decoded = self.w.encryption.read(commit, path, tree)
                    size=len(decoded);total+=size
                    if size>BLOB_LIMIT or total>TOTAL_CAPTURE_LIMIT:raise GitFailure('Restore target byte budget exceeded', diagnostic_code='history_restore_target_byte_budget_exceeded')
                    if bool(entry.mode & 0o100)!=(tree[raw][0]==b'100755'):raise GitFailure('Historical Git mode and file metadata differ', diagnostic_code='history_historical_git_mode_and_file_metadata_differ')
                    target=dict(raw=decoded,uid=entry.uid,gid=entry.gid,mode=entry.mode)
                    if path in self.w.encryption.policy(commit, tree).files and path.endswith(('.yaml', '.yml', '.json')):
                        syntax(path, decoded.decode('utf8', 'strict'))
                    if storage:
                        storage_file_policy(path,target['raw'][:16])
                        try:syntax(path,target['raw'].decode('utf8','strict'))
                        except UnicodeError:raise GitFailure('Historical storage target requires UTF-8 JSON', diagnostic_code='history_historical_storage_target_requires_utf_8_json')
                    for parent in _parents(raw):
                        row=metadata.get(parent)
                        if row is None or row.kind!='directory':raise GitFailure('Exact historical required parent metadata unavailable', diagnostic_code='history_exact_historical_required_parent_metadata_unavailable')
                        parent_targets[parent.decode()]=public(row)
                targets[path]=target
                old=current[path];desired=a._attrs_only(target) or {}
                attributes.append(dict(path=path,current=a._attrs_only(old),target=public(entry) if target else None,changes={k:dict(before=old[k],after=v) for k,v in desired.items() if old is not None and old[k]!=v},creation=old is None,deletion=target is None))
                # Git compares captured raw bytes, bypassing repository attributes.
                before=Path(scratch)/'a'/path;after=Path(scratch)/'b'/path
                before.parent.mkdir(parents=True,exist_ok=True);after.parent.mkdir(parents=True,exist_ok=True)
                if old is not None:
                    before.write_bytes(old['raw']); before.chmod(0o600)
                if target is not None:
                    after.write_bytes(target['raw']); after.chmod(0o600)
                patch=self.w.git._raw(('-C',scratch,'diff','--no-index')+DIFF_OPTIONS[:-2]+('--src-prefix=','--dst-prefix=','--',str(before.relative_to(scratch)) if old is not None else '/dev/null',str(after.relative_to(scratch)) if target is not None else '/dev/null'),framed=False,allowed_returncodes=(0,1)) if old is not None or target is not None else b''
                patches.append(patch)
                if sum(map(len,patches))>1024*1024:raise GitFailure('Restore raw patch budget exceeded', diagnostic_code='history_restore_raw_patch_budget_exceeded')
        parent_rows=[]
        for path,old in sorted(parents.items()):
            target=parent_targets.get(path);desired={k:int(target[k],8) if k=='mode' else target[k] for k in ('uid','gid','mode')} if target else {}
            immutable=storage and not (path=='homeassistant/.storage' or path.startswith('homeassistant/.storage/'))
            if immutable and (old is None or desired and a._attrs_only(old)!=desired):raise GitFailure('Historical outer ancestor metadata differs or is unavailable; storage Restore refused', diagnostic_code='history_historical_outer_ancestor_metadata_differs_or_is_unavailable_storage_restore_refused')
            parent_rows.append(dict(immutable=immutable,path=path,current=a._attrs_only(old),target=target,creation=old is None,changes={k:dict(before=old[k],after=v) for k,v in desired.items() if old is not None and old[k]!=v}))
        options=ctx.load_options();policy_target=a._policy_target(fence['prepared'],options);service_policy=a._service_policy(options,policy_target)
        if not storage and (service_policy['restart'] or service_policy['rollback_restart']):raise GitFailure('Core-restart Restore remains unqualified and disabled', diagnostic_code='history_core_restart_restore_remains_unqualified_and_disabled')
        status,slug,policy=backups.read_only_admission(ctx,options)
        self._fresh(ctx,fence)
        if a._capture(selected)!=current or a._parent_states(parents)!=parents or epoch!=a.epoch:raise GitFailure('Restore inputs changed during review', diagnostic_code='history_restore_inputs_changed_during_review')
        protected = self.w.encryption.recovery_policy(fence['prepared']['source'], selected)
        protected.update(self.w.encryption.recovery_policy(commit, selected, tree))
        protected = {path: entry for path, entry in protected.items() if path in selected}
        record=dict(encryption_policy=protected, encryption_binding=[self.w.encryption.session, self.w.encryption.generation], storage=storage,storage_input=a._public_state(current) if storage else None,storage_ids={p:None if v is None else v['identity'] for p,v in current.items()} if storage else None,storage_parents=parents if storage else None,storage_outer_parents={p:v for p,v in parents.items() if not (p=='homeassistant/.storage' or p.startswith('homeassistant/.storage/'))} if storage else None,prepared=fence['prepared'],binding=fence['binding'],scope=fence['scope'].decode(),index=hashlib.sha256(fence['index']).hexdigest(),version=fence['version'],generation=fence['generation'],write_policy='restore',target_commit=commit,paths=sorted(selected),patch=b''.join(patches),targets=targets,review_current=current,review_parents=parents,attributes=attributes,parent_rows=parent_rows,target_bytes=total,file_metadata_required=any(v is not None for v in targets.values()),parent_required=any(r['target'] and (r['creation'] or r['changes']) for r in parent_rows),backup_policy=policy,backup_status=status,service_policy=service_policy,policy_target=policy_target,manifest_path=options.get('manifest_path','ha-ops.json'),nonce=secrets.token_urlsafe(32))
        result=self._bounded(dict(storage=storage,service_policy=service_policy,review_id=record['nonce'],write_policy='restore',source=fence['prepared']['source'],target_commit=commit,paths=record['paths'],patch=record['patch'].decode('utf8','replace'),attributes=attributes,parent_changes=parent_rows,file_metadata_required=record['file_metadata_required'],parent_required=record['parent_required'],backup_status=status,backup_warning=status in {'missing','stale'},backup_unavailable=status=='unavailable',message='Exact historical Restore replaces newer selected edits. Raw Git diff compares captured bytes without normalization. All target file attributes and displayed required parent changes must be approved.'))
        a.reviewed=record
        return result
