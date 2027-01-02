"""Bounded native Git orchestration for the local display-only pilot."""
import action_logging
from bisect import bisect_left
from dataclasses import asdict
from contextlib import contextmanager
import hashlib
import json
import os
import re
import secrets
from pathlib import Path
import stat
import time

from native_git import NativeGit, GitFailure, PATCH_RESULT_LIMIT
from native_auth import validate_ssh_remote
from native_encryption import EncryptionFailure, EncryptionPolicy
from native_paths import NativePaths, InvalidPath, directory_at, path_bytes, refusal
from native_sizes import NativeSizes, SizeBudget
from native_scope import NativeScope, Selection, LiveCandidates, CandidateIssue, SELECTION_KEY
from native_preview import NativePreview, PreviewFailure, _observe, _records
from native_metadata import Manifest, Record, capture, _parents

MAX_PATHS = 2000
MAX_RESULT = PATCH_RESULT_LIMIT
# Binary entries/stat padding and standard extensions exceed framed path rows.
# Preserve the 1MiB Git/control budgets with a separate bounded observation.
MAX_INDEX_BYTES = 8 * 1024 * 1024
PREVIEW_DIRECTIONS = {'save': 'Git source → current live bytes', 'apply': 'Current live bytes → Git source'}
STALE_PREVIEW = 'Preview is stale; run a fresh Preview.'


def _preview_progress(progress, stage):
    """Optional diagnostics have no authority over Preview results."""
    if progress is not None:
        try:
            progress(stage)
        except Exception:
            pass


class NativeWorkflow:
    def __init__(self, data_root='/data/native', worktree_root='/', local_remote=None, native_auth=None):
        self.auth = native_auth
        self.data = Path(data_root)
        self.git = NativeGit(worktree_root, self.data / 'repository.git')
        self.paths = NativePaths(worktree_root)
        self.scope = NativeScope(data_root, worktree_root)
        self.local_remote = str(local_remote) if local_remote is not None else None
        self.setup_error = ""
        self.prepared_path = self.data / 'prepared.json'
        self.display_previews = {}
        from native_encryption import Encryption
        self.encryption = Encryption(self)
        from native_save import NativeSave
        self.save = NativeSave(self)
        from native_apply import NativeApply
        self.apply = NativeApply(self)
        from native_history import NativeHistory
        self.history = NativeHistory(self)

    @contextmanager
    def publication_transport(self, options):
        remote = self.local_remote or options.get('repo_url', '')
        branch = str(options.get('repo_branch') or 'main')
        self.git._branch(branch)
        if self.local_remote:
            yield remote, branch, 'local-test', None
        elif str(remote).startswith('https://'):
            yield remote, branch, 'https', None
        else:
            validate_ssh_remote(remote)
            if self.auth is None:
                raise GitFailure('Configured native SSH identity required', diagnostic_code='workflow_configured_native_ssh_identity_required')
            with self.auth.identity(options) as identity:
                yield remote, branch, 'ssh', identity

    def _read_file(self, root, path, missing=False):
        return self._read_bounded_file(root,path,missing,1024*1024)

    def _index_snapshot(self):
        return self._read_bounded_file(self.git.git_dir,b'index',True,MAX_INDEX_BYTES)

    def _read_bounded_file(self, root, path, missing, limit):
        parent, _, name = path_bytes(path).rpartition(b'/')
        try:
            with directory_at(root, parent) as fd:
                leaf = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=fd)
                try:
                    info = os.fstat(leaf)
                    if not stat.S_ISREG(info.st_mode) or info.st_size > limit:
                        raise GitFailure('Bounded regular file required', diagnostic_code='file_kind')
                    raw=bytearray()
                    while len(raw)<=limit:
                        part=os.read(leaf,min(65536,limit+1-len(raw)))
                        if not part:break
                        raw.extend(part)
                    if len(raw) > limit:
                        raise GitFailure('File limit exceeded', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':limit})
                    fields=lambda value:(value.st_dev,value.st_ino,value.st_mode,value.st_size,value.st_mtime_ns,value.st_ctime_ns,value.st_uid,value.st_gid,value.st_nlink)
                    if fields(info)!=fields(os.fstat(leaf)) or fields(info)!=fields(os.stat(name,dir_fd=fd,follow_symlinks=False)):
                        raise GitFailure('Native input changed during bounded read', diagnostic_code='input_changed')
                    return bytes(raw)
                finally:
                    os.close(leaf)
        except FileNotFoundError:
            if missing:
                return None
            raise

    def _prepared(self):
        raw = self._read_file(self.data, b'prepared.json', missing=True)
        if raw is None:
            return None
        try:
            value = json.loads(raw)
            if (not isinstance(value, dict) or set(value) != {'source', 'branch', 'remote', 'skip'}
                    or not isinstance(value['source'], str) or not re.fullmatch('[0-9a-f]{40}', value['source'])
                    or not isinstance(value['branch'], str) or not isinstance(value['remote'], str)
                    or not isinstance(value['skip'], list) or any(not isinstance(p, str) for p in value['skip'])):
                raise ValueError()
            return value
        except (ValueError, TypeError):
            raise GitFailure('Invalid native preparation state; inspect it before retrying', diagnostic_code='prepared_missing')

    def snapshot(self, options=None, generation=None):
        try:
            selection = self.scope.load()
        except Exception as error:
            return dict(confirmed=False, prepared=False, source=None, selection=None, error=action_logging.safe_error(error,fatal=False))
        result = dict(confirmed=(self.data / 'selection.json').is_file(),
                      selection=json.loads(selection.encode()), exact_file_selection=True, selection_proposal=True, credential_plaintext_available=False, source=None, prepared=False, error='')
        result['source_ready']=False
        try:
            self.require_source_ready(options,generation)
            result['source_ready']=True
        except (GitFailure,OSError,ValueError):pass
        try:
            result['credential_plaintext_available']=not bool(refusal(b'homeassistant/.storage/core.config_entries'))
        except EncryptionFailure:
            pass  # An expired optional capability must remain unavailable.
        try:
            prepared = self._prepared()
            if prepared:
                result['source'] = prepared['source']
                self._verify_index(prepared)
                self._check_configuration(prepared, options)
            if options is not None and not self.local_remote and not str(options.get('repo_url', '')).startswith('https://'):
                validate_ssh_remote(str(options.get('repo_url', '')))
                if self.auth is None or self.auth.mode(options) == 'none':
                    raise GitFailure('Configure a manual or generated SSH deploy key before Refresh', diagnostic_code='workflow_configure_a_manual_or_generated_ssh_deploy_key_before_refresh')
            result['prepared'] = bool(prepared)
            try:
                result['encryption_enabled'] = bool(self.encryption.store.public()['keys']) or bool(prepared and b'.ha-ops/encryption.json' in self._tree(prepared['source']))
            except (OSError, RuntimeError, ValueError):
                result['encryption_enabled'] = True
            if not prepared and self.setup_error:result['error']=self.setup_error
        except Exception as error:
            result['error'] = action_logging.safe_error(error,fatal=False)
        return result

    def folders(self, path=None):
        entries = self.paths.list_directories(path)
        if len(entries) > MAX_PATHS:
            raise GitFailure('Folder listing limit exceeded', diagnostic_code='workflow_folder_listing_limit_exceeded')
        result = []
        for entry in entries:
            row = asdict(entry)
            try:
                entry.path.encode('utf-8', 'strict')
            except UnicodeError:
                row.update(selectable=False, reason='Unsupported filename encoding')
            result.append(row)
        return result

    def tree(self, path, page, page_size, deadline=None):
        if type(page) is not int or type(page_size) is not int or page < 0 or not 1 <= page_size <= 100:
            raise ValueError('Invalid tree page')
        deadline = deadline if deadline is not None else time.monotonic() + 6
        entries, total = self.paths.tree_page(path, page * page_size, page_size)
        sizes = NativeSizes(self.paths.root, SizeBudget(deadline=deadline - 1))
        rows = []
        for entry in entries:
            selectable = entry.selectable and entry.kind == 'directory'
            reason = entry.reason
            try:
                entry.path.encode('utf-8', 'strict')
            except UnicodeError:
                selectable, reason = False, 'Unsupported filename encoding'
            has_children = False
            if selectable:
                try:
                    has_children = self.paths.has_visible_children(entry.path)
                except OSError:
                    # Let the user open the branch to receive its explicit read error.
                    has_children = True
            eligible = entry.selectable and reason is None
            policy = refusal(os.fsencode(entry.path))
            if policy:
                reason = 'Excluded by policy · ' + policy
            rows.append(dict(asdict(entry), eligible=eligible, selectable=selectable, reason=reason, hasChildren=has_children))
        prepared = self._prepared()
        source_tree = self._tree(prepared['source']) if prepared else {}
        source_selection=Selection.parse(self.git._raw(('cat-file','blob',source_tree[SELECTION_KEY.encode()][1].decode()))) if SELECTION_KEY.encode() in source_tree else Selection()
        eligibility = self.encryption_eligibility(prepared['source'], [row['path'] for row in rows if row['kind']=='file'], source_tree, deadline, observe_ignore=True) if prepared else {}
        for row in rows:
            if row['kind']=='file':
                row.update(eligibility.get(row['path'], dict(encryption_eligible=False,encryption_reason='Refresh Git Source first',encryption_code='unavailable')))
                row.update(tracking_eligible=row['encryption_eligible'],tracking_reason=row['encryption_reason'],tracking_managed=source_selection.selected(row['path']))
            if row['kind'] == 'file' and row['eligible'] and prepared:
                row.update(self.encryption.status(prepared['source'], row['path'], source_tree))
            try:
                row['size_info'] = sizes.observe(row['path'])
            except (InvalidPath, UnicodeError):
                row['size_info'] = dict(bytes=None, status='unavailable', reason='Unsupported size path')
        self._tree_index(rows, deadline)
        return dict(items=rows, size=total)

    def encryption_eligibility(self, source, paths, tree=None, deadline=None, *, observe_ignore=False):
        """Keep optional source-tracked ignore evidence separate from admission."""
        deadline = deadline if deadline is not None else time.monotonic() + 6
        tree = self._tree(source) if tree is None else tree
        paths = list(dict.fromkeys(paths))
        mandatory = {}
        answer = self._encryption_eligibility(source, paths, tree, deadline, _witnesses=mandatory)
        if not observe_ignore:
            return answer
        # Required new-path admission and optional source-tracked diagnostics
        # inspect disjoint path sets. Neither batch retries the other's work.
        tracked = [path for path in paths if os.fsencode(path) in tree and answer[path]['encryption_eligible']]
        if not tracked:
            return answer
        prepared = mandatory.get('prepared')
        diagnostics = self._encryption_eligibility(source, tracked, tree, deadline, observe_ignore=True)
        for path, state in diagnostics.items():
            if state.get('ignored'):
                answer[path].update(ignored=True, ignore_source=state['ignore_source'])
            elif state.get('ignore_reason'):
                answer[path].update(ignore_code=state['ignore_code'],ignore_reason=state['ignore_reason'])
            elif not state['encryption_eligible']:
                answer[path].update(ignore_code=state['encryption_code'], ignore_reason=state['encryption_reason'])
        # Retain exact required-policy witnesses across the optional batch.
        # Rechecking observations never retries Git admission or policy parsing.
        code, reason = '', ''
        try:
            if any(_observe(self.git.root,path)!=value[0] or self._read_file(self.git.root,path,missing=True)!=value[1]
                   for path,value in mandatory.get('policies',{}).items()):
                code, reason = 'policy_race', 'Ignore policy changed during inspection; refresh and retry'
            if self._read_file(self.git.git_dir,b'info/exclude',missing=True)!=mandatory.get('exclude'):
                code, reason = 'policy_race', 'Ignore policy changed during inspection; refresh and retry'
            if time.monotonic()>deadline:
                code, reason = 'budget', 'Git inspection budget exceeded; retry'
        except (OSError, ValueError, GitFailure):
            code, reason = 'policy_unreadable', 'Ignore policy unreadable; check file access'
        if code:
            for path in mandatory.get('paths',[]):
                answer[path] = dict(encryption_eligible=False,encryption_code=code,encryption_reason=reason)
        # Optional work cannot revoke admission, but a changed authoritative
        # source must still invalidate the observation, even after its failure.
        try:
            if not prepared or self._prepared() != prepared or self.git.remote_commit(prepared['branch']) != source:
                raise GitFailure('Source changed', diagnostic_code='workflow_source_changed')
        except (OSError, ValueError, GitFailure):
            for path in paths:
                answer[path] = dict(encryption_eligible=False, encryption_code='source_changed',
                                    encryption_reason='Git source changed; refresh and retry')
        return answer

    def _encryption_eligibility(self, source, paths, tree=None, deadline=None, *, observe_ignore=False, _witnesses=None):
        """Bounded shared Git admission; ignore rules never untrack source entries."""
        deadline = min(deadline if deadline is not None else time.monotonic() + 6, time.monotonic() + self.git.timeout)
        tree = self._tree(source) if tree is None else tree
        paths = list(dict.fromkeys(paths))
        if len(paths) > MAX_PATHS:
            raise GitFailure('Encryption eligibility path limit exceeded', diagnostic_code='workflow_encryption_eligibility_path_limit_exceeded')
        reasons = {'ignored':'Ignored by .gitignore', 'policy_changed':'Ignore policy differs; refresh before encryption',
                   'policy_missing':'Ignore policy unavailable', 'unsafe':'File is outside the qualified encryption scope',
                   'kind':'Encryption requires a regular file', 'unavailable':'Encryption eligibility unavailable; refresh and retry',
                   'source_changed':'Git source changed; refresh and retry', 'budget':'Git inspection budget exceeded; retry',
                   'malformed':'Malformed Git ignore result; refresh and retry', 'policy_race':'Ignore policy changed during inspection; refresh and retry',
                   'policy_unreadable':'Ignore policy unreadable; check file access', 'git_failed':'Git ignore inspection failed; refresh and retry'}
        def result(code=''):
            return dict(encryption_eligible=not bool(code), encryption_code=code, encryption_reason=reasons.get(code, ''))
        answer, new, policies, policy_bytes, witnesses = {}, [], {}, {}, {}
        policy_total = 0
        ignore_observations, source_entries = {}, set()
        failure_code = 'policy_unreadable'
        def run(command, **kwargs):
            remaining = deadline - time.monotonic()
            if remaining <= 0: raise TimeoutError('Eligibility budget exceeded')
            reader = NativeGit(self.git.root, self.git.git_dir, timeout=min(remaining, self.git.timeout), output_limit=self.git.output_limit)
            return reader._raw(command, **kwargs)
        try:
            exclude_before = self._read_file(self.git.git_dir, b'info/exclude', missing=True)
            failure_code = 'source_changed'
            prepared = self._prepared()
            if not prepared or prepared['source'] != source or self.git.remote_commit(prepared['branch']) != source:
                raise GitFailure('Source unavailable', diagnostic_code='workflow_source_unavailable')
            for path in paths:
                try:
                    from native_encryption import encryptable_path, EncryptionFailure
                    raw = encryptable_path(path)
                    raw.decode('utf8', 'strict')
                    if len(raw) > 1024: raise ValueError('Path too long for bounded feedback')
                    if raw in tree:
                        answer[path] = result('' if tree[raw][0] in (b'100644', b'100755') else 'kind')
                        source_entries.add(path)
                        if not observe_ignore or not answer[path]['encryption_eligible']: continue
                    failure_code = 'policy_unreadable'
                    observed = _observe(self.git.root, raw)
                    if not observed[1]:
                        if path not in source_entries: answer[path] = dict(result('kind'),diagnostic_code='file_missing')
                        continue
                    parts, code = raw.split(b'/')[:-1], ''
                    for length in range(len(parts) + 1):
                        policy = b'/'.join(parts[:length] + [b'.gitignore'])
                        if policy not in policies:
                            before = _observe(self.git.root, policy)
                            live = self._read_file(self.git.root, policy, missing=True)
                            if policy in tree and tree[policy][0] not in (b'100644', b'100755'): raise GitFailure('Unsafe source policy', diagnostic_code='workflow_unsafe_source_policy')
                            failure_code = 'git_failed'
                            historical = run(('cat-file', 'blob', tree[policy][1].decode())) if policy in tree else None
                            failure_code = 'policy_race'
                            if _observe(self.git.root, policy) != before: raise GitFailure('Policy changed', diagnostic_code='workflow_policy_changed')
                            effective = live if live is not None else historical
                            policy_total += len(effective or b'')
                            if len(policies)>20000 or policy_total>4*1024*1024:
                                failure_code = 'budget'; raise GitFailure('Policy budget exceeded', diagnostic_code='workflow_policy_budget_exceeded')
                            if effective is not None:policy_bytes[policy]=effective
                            witnesses[policy]=(before,live)
                            policies[policy] = ('policy_changed' if live is not None and live != historical else
                                                'policy_missing' if live is None and historical is not None and policy.decode() not in prepared['skip'] else '')
                        code = code or policies[policy]
                    if path not in source_entries: answer[path] = result(code)
                    elif code: answer[path].update(ignore_code=code,ignore_reason='Ignore policy differs from Git source; refresh and retry' if code=='policy_changed' else reasons[code])
                    if not code: new.append(raw)
                except (ValueError, UnicodeError, EncryptionFailure):
                    answer[path] = result('unsafe')
            if new:
                failure_code = 'policy_unreadable'
                # Git cannot read an index-only .gitignore from the absent live
                # worktree. Evaluate only qualified policy bytes in owned scratch.
                from native_encryption import private_scratch
                with private_scratch(self.data) as policy_root:
                    for policy,content in policy_bytes.items():
                        target=policy_root/os.fsdecode(policy);target.parent.mkdir(parents=True,mode=0o700,exist_ok=True)
                        fd=os.open(target,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
                        with os.fdopen(fd,'wb') as stream:stream.write(content)
                    for path in new:(policy_root/os.fsdecode(path)).parent.mkdir(parents=True,mode=0o700,exist_ok=True)
                    remaining=deadline-time.monotonic()
                    if remaining<=0:raise TimeoutError('Policy budget exceeded')
                    reader=NativeGit(policy_root,self.git.git_dir,timeout=min(remaining,self.git.timeout),output_limit=self.git.output_limit)
                    failure_code = 'git_failed'
                    raw=reader._raw(('--no-literal-pathspecs','-C',str(policy_root),'check-ignore','--no-index','-z','-v','--stdin'),allowed_returncodes=(0,1),input_bytes=b'\0'.join(new)+b'\0')
                failure_code = 'malformed'
                if raw and not raw.endswith(b'\0'): raise GitFailure('Malformed ignore evidence', diagnostic_code='workflow_malformed_ignore_evidence')
                fields, seen = raw.split(b'\0')[:-1] if raw else [], set()
                if len(fields) % 4: raise GitFailure('Malformed ignore evidence', diagnostic_code='workflow_malformed_ignore_evidence')
                for offset in range(0, len(fields), 4):
                    policy, line, pattern, path = fields[offset:offset+4]
                    if path not in new or path in seen or not policy or not line.isdigit() or not pattern:
                        raise GitFailure('Malformed ignore evidence', diagnostic_code='workflow_malformed_ignore_evidence')
                    seen.add(path)
                    if not pattern.startswith(b'!'):
                        origin = 'gitignore' if policy.split(b'/')[-1] == b'.gitignore' else 'info_exclude' if policy.endswith(b'/info/exclude') else 'other'
                        ignore_observations[path.decode()] = dict(ignored=True, ignore_source=origin)
                        if path.decode() not in source_entries:
                            answer[path.decode()] = result('ignored')
                            if origin != 'gitignore': answer[path.decode()]['encryption_reason'] = 'Ignored by Git info/exclude' if origin == 'info_exclude' else 'Ignored by Git exclude policy'
            failure_code = 'policy_race'
            if any(_observe(self.git.root,path)!=value[0] or self._read_file(self.git.root,path,missing=True)!=value[1] for path,value in witnesses.items()):
                raise GitFailure('Live policy changed during inspection', diagnostic_code='workflow_live_policy_changed_during_inspection')
            if self._read_file(self.git.git_dir,b'info/exclude',missing=True)!=exclude_before:
                raise GitFailure('Native exclude changed during inspection', diagnostic_code='workflow_native_exclude_changed_during_inspection')
            failure_code = 'source_changed'
            if self._prepared() != prepared or self.git.remote_commit(prepared['branch']) != source or time.monotonic() > deadline:
                raise GitFailure('Eligibility source changed', diagnostic_code='workflow_eligibility_source_changed')
            if _witnesses is not None:
                _witnesses.update(prepared=prepared,policies=dict(witnesses),exclude=exclude_before,
                                  paths=[path for path in paths if path not in source_entries and answer[path]['encryption_code'] not in ('unsafe','kind')])
            for path, observation in ignore_observations.items(): answer[path].update(observation)
        except (OSError, ValueError, GitFailure, TimeoutError) as error:
            if isinstance(error, TimeoutError) or time.monotonic() > deadline: failure_code = 'budget'
            # Never grant authority because inspection failed or exceeded its budget.
            for path in paths:
                if path not in answer or answer[path]['encryption_eligible'] or answer[path]['encryption_code']=='ignored':
                    answer[path] = result(failure_code)
        return answer

    def require_encryption_eligible(self, source, paths, tree=None, *, selection=None):
        from native_encryption import EncryptionEligibilityFailure, EncryptionFailure
        selection=self.scope.load() if selection is None else selection
        if any(not selection.selected(path) for path in paths): raise EncryptionFailure('Confirm Track selection before enabling encryption', diagnostic_code='subset_invalid')
        values = self.encryption_eligibility(source, paths, tree)
        for path in paths:
            if not values[path]['encryption_eligible']:
                raise EncryptionEligibilityFailure(path, values[path])
        return values

    def _tree_index(self, rows, deadline):
        # This observes the ordinary index, including refused paths, without
        # granting permission to open their live contents or prepare staging.
        if not rows:
            return
        for row in rows:
            row['index'] = 'Git index unavailable'
            row['tracked'] = None
        try:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                return
            reader = NativeGit(self.git.root, self.git.git_dir, timeout=remaining)
            reader._validate_metadata(deadline=deadline)
            info = (reader.git_dir / 'index').lstat()
            if not info.st_mode & 0o444:
                return
            before = self._index_snapshot()
            if before is None:
                return
            paths = [path_bytes(row['path']) for row in rows]
            reader.timeout = deadline - time.monotonic()
            if reader.timeout <= 0:
                return
            raw = reader._raw(('ls-files', '--cached', '--full-name', '-z', '--', *paths))
            if raw and not raw.endswith(b'\0'):
                return
            members = set(raw.split(b'\0')) - {b''}
            if any(not any(member == path or row['kind']=='directory' and member.startswith(path+b'/') for row,path in zip(rows,paths)) for member in members):
                return
            if self._index_snapshot() != before or time.monotonic() > deadline:
                return
            for row, path in zip(rows, paths):
                present = path in members if row['kind'] != 'directory' else any(p.startswith(path + b'/') for p in members)
                row['tracked'] = present
                row['index'] = ('Contains files in Git index' if row['kind'] == 'directory' else 'In Git index') if present else 'Not in Git index'
        except (OSError, ValueError, UnicodeError, GitFailure):
            pass


    def admit_files(self, paths):
        prepared = self._prepared()
        if not prepared:
            raise GitFailure('Refresh Git Source first', diagnostic_code='workflow_refresh_git_source_first')
        selection = self.scope.load()
        self.git._validate_metadata()
        self._verify_index(prepared)
        reader = NativePreview(self.git, self)
        for value in paths:
            path = path_bytes(value)
            if refusal(path) or not selection.selected(path):
                raise GitFailure('Selected input is outside confirmed safe scope', diagnostic_code='workflow_selected_input_is_outside_confirmed_safe_scope')
            observed = _observe(self.git.root, path)
            entry = reader._source_entry(prepared['source'], path)
            if not reader.admission(entry, observed):
                raise GitFailure('File is too large', diagnostic_code='file_size')

    def selected_directories(self, files, directories):
        if (not isinstance(files, list) or not isinstance(directories, list)
                or len(files) + len(directories) > MAX_PATHS
                or any(not isinstance(path, str) for path in files + directories)
                or len(set(files + directories)) != len(files + directories)):
            raise GitFailure('Distinct bounded file and directory selections required', diagnostic_code='workflow_distinct_bounded_file_and_directory_selections_required')
        if not directories:return {}
        prepared = self._prepared()
        if not prepared:raise GitFailure('Refresh Git Source first', diagnostic_code='workflow_refresh_git_source_first')
        tree = self._tree(prepared['source'])
        manifest = Manifest.parse(self.git._raw(('show', prepared['source'] + ':.ha-ops/permissions.json'))) if b'.ha-ops/permissions.json' in tree else Manifest()
        known = {entry.path: entry for entry in manifest.entries if entry.kind == 'directory'}
        result = {}
        for value in directories:
            path = path_bytes(value)
            if refusal(path) or not self.scope.load().selected(path) or path not in known:
                raise GitFailure('Known selected directory metadata required', diagnostic_code='workflow_known_selected_directory_metadata_required')
            identity, current = self._parent_observation(path)
            old = known[path]
            if current is None or current == old:raise GitFailure('Directory has no confirmed attribute change', diagnostic_code='workflow_directory_has_no_confirmed_attribute_change')
            def attrs(entry):return dict(uid=entry.uid, gid=entry.gid, mode=format(entry.mode, '04o'), kind='directory')
            result[value] = dict(path=value, before=attrs(old), after=attrs(current), identity=identity,
                                 ancestors={p.decode():self._parent_observation(p)[0] for p in _parents(path)})
        return result

    def display_binding(self, options, generation, version):
        prepared = self._prepared()
        if not prepared or self.git.remote_commit(prepared['branch']) != prepared['source']:
            raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
        self._check_configuration(prepared, options)
        def digest(value):
            return hashlib.sha256(value).hexdigest()
        return (
            prepared, digest(self._index_snapshot() or b''),
            digest(self._read_file(self.data, b'selection.json', missing=True) or b''),
            digest(self._read_file(self.git.git_dir, b'info/exclude', missing=True) or b''),
            digest(json.dumps(options, sort_keys=True).encode()), generation, version,
            self.encryption.session, self.encryption.generation,
        )

    def preview_summary(self, options, generation, version, direction, *, progress=None):
        _preview_progress(progress, 'validate_source_scope')
        if not isinstance(direction, str) or direction not in PREVIEW_DIRECTIONS:
            raise ValueError('Choose a Preview direction')
        binding = self.display_binding(options, generation, version)
        evidence = {}
        payload = self.preview(options, direction=direction, evidence=evidence, summary=True, progress=progress)
        if self.display_binding(options, generation, version) != binding:
            raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
        details = {}
        summaries = []
        for row in payload['patches']:
            attrs = row['metadata']
            if not row['changed'] and not (attrs['before'] and attrs['after'] and attrs['before'] != attrs['after']):
                continue
            kind = evidence['kind'][row['path']]
            if not row['eligible'] and kind == 'modified':
                kind = 'unavailable'
            if direction == 'apply':
                kind = {'added': 'deleted', 'deleted': 'added'}.get(kind, kind)
            shown = dict(attrs, before=attrs['after'], after=attrs['before']) if direction == 'apply' else attrs
            summaries.append(dict(path=row['path'], entry_kind='file', metadata=shown, kind=kind if row['changed'] else 'metadata', eligible=row['eligible'], reason=row['reason'], **({key: row.get(key) for key in ('encrypted', 'intended_encrypt', 'encryption_pending', 'decrypted')} if row.get('encrypted') or row.get('intended_encrypt') or row.get('encryption_pending') else {})))
            details[row['path']] = {key: value for key,value in row.items() if key not in {'patch','intraline'}}
        for path, row in self.selected_directories([], [r['path'] for r in payload['metadata']
                if self.scope.load().selected(r['path']) and not refusal(path_bytes(r['path'])) and r['before'] and r['after'] and r['before']['kind'] == r['after']['kind'] == 'directory' and r['before'] != r['after']]).items():
            reason = self.apply.directory_refusal(path, row['before'], self.apply._service_policy(options, self.apply._policy_target(self._prepared(), options))['restart']) if direction == 'apply' else ''
            eligible = not reason
            attrs = dict(path=path, before=row['before'], after=row['after'])
            shown = dict(attrs, before=attrs['after'], after=attrs['before']) if direction == 'apply' else attrs
            summaries.append(dict(path=path, entry_kind='directory', kind='metadata', metadata=shown, eligible=eligible, reason=reason))
            details[path] = dict(path=path, entry_kind='directory', metadata=attrs, parents=[], eligible=eligible, reason=reason)
            evidence.setdefault('directories', {})[path] = row
        if len(summaries) > MAX_PATHS:raise GitFailure('Selected path limit exceeded', diagnostic_code='workflow_selected_path_limit_exceeded')
        size = evidence['display_size'] + len(json.dumps(summaries).encode())
        if size > MAX_RESULT:raise GitFailure('Encoded Preview result limit exceeded', diagnostic_code='workflow_encoded_preview_result_limit_exceeded')
        while self.display_previews and (
            len(self.display_previews) >= 4 or sum(r['size'] for r in self.display_previews.values()) + size > MAX_RESULT
        ):
            del self.display_previews[next(iter(self.display_previews))]
        ticket = secrets.token_urlsafe(24)
        self.display_previews[ticket] = dict(binding=binding, direction=direction, details=details, evidence=evidence, size=size)
        return dict(
            **{key: value for key, value in payload.items() if key not in {'patches', 'metadata'}},
            ticket=ticket, intent=direction, patches=summaries,
        )

    def display_preview(self, options, generation, version, ticket, direction):
        if not isinstance(ticket, str) or not re.fullmatch('[A-Za-z0-9_-]{32}', ticket):
            raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
        record = self.display_previews.get(ticket)
        if not record or record['direction'] != direction or record['binding'] != self.display_binding(options, generation, version):
            raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
        return record

    def _check_display_path(self, record, path):
        if not isinstance(path, str) or path not in record['details']:
            raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
        evidence = record['evidence']
        raw = path_bytes(path)
        if record['details'][path].get('entry_kind') == 'directory':
            try:current=self.selected_directories([], [path])[path]
            except (OSError, ValueError, GitFailure):raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
            if current != evidence.get('directories', {}).get(path):raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
            return
        parents = _parents(raw)
        if (_observe(self.git.root, raw) != evidence['live'][raw]
                or any(self._parent_observation(p)[0] != evidence['parents'][p] for p in parents)
                or any(_observe(self.git.root, p) != observation for p, observation in evidence['policies'].items()
                       if p == b'.gitignore' or raw.startswith(p.rsplit(b'/', 1)[0] + b'/'))):
            raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')

    def admit_display_paths(self, record, selected):
        for path in selected:
            self._check_display_path(record, path)
            if not record['details'][path].get('eligible'):
                raise GitFailure(record['details'][path].get('reason') or 'Selected file is no longer eligible')

    def preview_file(self, options, generation, version, ticket, direction, path):
        record = self.display_preview(options, generation, version, ticket, direction)
        from native_candidate import file_proof
        record = file_proof(record, path)
        self._check_display_path(record, path)
        saved = record['details'][path]
        if saved.get('entry_kind') == 'directory':raise GitFailure('Directories have no content diff', diagnostic_code='workflow_directories_have_no_content_diff')
        if not saved['eligible']:
            raise GitFailure(saved['reason'])
        if 'patch' not in saved:
            detail_evidence = {}
            payload = self.preview(options, exact_paths=[path], direction=direction, evidence=detail_evidence)
            self._check_display_path(record, path)
            if self.display_binding(options, generation, version) != record['binding']:
                raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
            file = next(row for row in payload['patches'] if row['path'] == path)
            if file['metadata'] != saved['metadata'] or file['parents'] != saved['parents']:
                raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')
            required = len(json.dumps(file).encode())
            for other in self.display_previews.values():
                for name, cached in list(other['details'].items()):
                    if 'patch' in cached:
                        other['details'][name] = {key:value for key,value in cached.items() if key not in {'patch','intraline'}}
                other['size'] = other['evidence']['display_size']
            if required + sum(other['size'] for other in self.display_previews.values()) > MAX_RESULT:
                raise GitFailure('Encoded detail limit exceeded; select fewer files or a smaller change', diagnostic_code='workflow_encoded_detail_limit_exceeded_select_fewer_files_or_a_smaller_change')
            record['details'][path] = file
            record['evidence']['digests'][path] = detail_evidence['digests'][path]
            record['size'] += required
        file = record['details'][path]
        if direction == 'apply':
            def reverse_metadata(row, deleted=False):
                return dict(row, before=row['after'], after=row['before'], deleted=deleted)
            file = dict(file,
                        metadata=reverse_metadata(file['metadata'], record['evidence']['kind'][path] == 'added'),
                        parents=[reverse_metadata(parent) for parent in file['parents']])
        return dict(ticket=ticket, intent=direction, file=file)

    def check_display_review(self, record, selected, rows, raw_digests):
        for path in selected:
            self._check_display_path(record, path)
            row, saved = rows[path], record['details'][path]
            if (not saved['eligible'] or path in record['evidence']['digests'] and raw_digests[path] != record['evidence']['digests'][path]
                    or row['metadata'] != saved['metadata'] or row['parents'] != saved['parents']):
                raise GitFailure(STALE_PREVIEW, diagnostic_code='review_stale')

    def confirm(self, payload):
        from action_logging import progress
        progress('scope_validation')
        self.save.clear_review()
        self.apply.clear_review()
        if set(payload) not in ({'include','exclude'},{'include','exclude','file_include','file_exclude'}):
            raise ValueError('Only include and exclude folder lists are accepted')
        selection = Selection(payload['include'],payload['exclude'],payload.get('file_include',()),payload.get('file_exclude',()))
        self.validate_selection(selection)
        progress('selection_update')
        self.scope.confirm(selection)
        self.encryption.plaintext_ack.clear()
        for pending in self.encryption.pending.values():
            for path in list(pending):
                if not selection.selected(path): pending.pop(path)
        return self.snapshot()

    @staticmethod
    def _selection_source_paths(tree):
        """Index qualified regular leaves without copying every ancestor prefix."""
        files = set()
        for path, entry in tree.items():
            if entry[0] not in (b'100644', b'100755') or refusal(path):
                continue
            if len(path.split(b'/')) < (2 if path.startswith(b'homeassistant/') else 3):
                continue  # Managed roots and App mount names are not file leaves.
            try:
                path_bytes(path)
                path.decode('utf-8', 'strict')
            except (InvalidPath, UnicodeError):
                continue
            files.add(path)
        return files, sorted(files)

    @staticmethod
    def _selection_source_directory(path, ordered_files):
        prefix = path + b'/'
        position = bisect_left(ordered_files, prefix)
        return position < len(ordered_files) and ordered_files[position].startswith(prefix)

    def validate_selection(self, selection, *, source_tree=None):
        """Validate scope; Save may reuse its bound tree while owning staged index changes."""
        missing = []
        exact = set(selection.file_include + selection.file_exclude)
        denied = set(selection.exclude + selection.file_exclude)
        for path in selection.include + selection.exclude + selection.file_include + selection.file_exclude:
            raw = path_bytes(path)
            if raw==b'addon_configs':
                raise GitFailure('Select individual App configuration folders', diagnostic_code='scope_root_unsupported')
            reason = refusal(raw)
            if reason:
                raise InvalidPath(reason)
            try:
                entry = self.paths.validate_live_path(path, allow_missing_leaf=True)
            except InvalidPath:
                # A missing parent can be a legitimate tracked deletion; a
                # symlink or special ancestor must still fail closed.
                try:
                    exists = _observe(self.git.root, raw)[1]
                except PreviewFailure as error:
                    raise GitFailure('Tracking rule has an unsafe live path', diagnostic_code='path_unsafe', diagnostic_context={'path':path}) from error
                if exists:
                    raise
                entry = None
            if entry is not None and entry.kind == 'directory':
                if path in exact:
                    raise GitFailure('Exact file rule requires a regular file', diagnostic_code='scope_path_kind', diagnostic_context={'path':path})
                continue
            minimum = 2 if path.startswith('homeassistant/') else 3
            mount_rule = path not in exact and path.startswith('addon_configs/') and len(path.split('/'))==2
            if mount_rule and (entry is None or entry.kind=='missing'):
                minimum = 2  # A missing App folder remains a recursive folder rule.
            if len(path.split('/')) < minimum:
                raise InvalidPath('Select actual managed directories or regular files')
            if entry is not None and entry.kind == 'file':
                continue
            # A missing deny rule still protects the path if it reappears.
            # It grants no access and need not be backed by a Git object.
            if path not in denied:
                missing.append((raw, path in exact, mount_rule))
        if missing:
            prepared = self._prepared()
            if not prepared:
                raise GitFailure('Missing selection rules require a current prepared Git source', diagnostic_code='prepared_missing', diagnostic_context={'path':os.fsdecode(missing[0][0])})
            if self.git.remote_commit(prepared['branch']) != prepared['source']:
                raise GitFailure('Source changed; review selection again', diagnostic_code='source_changed', diagnostic_context={'path':os.fsdecode(missing[0][0])})
            if source_tree is None:
                self._verify_index(prepared)
            tree = self._tree(prepared['source']) if source_tree is None else source_tree
            files, ordered_files = self._selection_source_paths(tree)
            for path, is_exact, is_mount in missing:
                if (is_mount or path not in files) and (is_exact or not self._selection_source_directory(path, ordered_files)):
                    raise GitFailure('Missing selection rule has no eligible Git file', diagnostic_code='scope_path_missing', diagnostic_context={'path':os.fsdecode(path)})
        additions=[path for path in selection.file_include if not self.scope.load().selected(path)]
        if additions:
            prepared=self._prepared()
            if not prepared: raise GitFailure('Refresh Git Source first', diagnostic_code='scope_invalid')
            values=self.encryption_eligibility(prepared['source'],additions,source_tree)
            for path,state in values.items():
                if not state['encryption_eligible']: raise GitFailure(path+': '+state['encryption_reason'], diagnostic_code='scope_invalid')
        return selection

    def _tree(self, source):
        rows = _records(self.git._raw(('ls-tree', '-r', '-z', '--full-tree', source)))
        result = {}
        for row in rows:
            header, sep, path = row.partition(b'\t')
            fields = header.split(b' ')
            if (not sep or len(fields) != 3 or fields[0] not in (b'100644', b'100755', b'120000', b'160000')
                    or not re.fullmatch(b'[0-9a-f]{40}', fields[2])):
                raise GitFailure('Malformed source tree', diagnostic_code='workflow_malformed_source_tree')
            result[path] = (fields[0], fields[2])
        return result

    def _index(self):
        return self.git._raw(('ls-files', '-v', '--stage', '-z'))

    def _verify_index(self, prepared):
        expected = self._tree(prepared['source'])
        skip = {os.fsencode(p) for p in prepared['skip']}
        seen = {}
        for row in _records(self._index()):
            header, sep, path = row.partition(b'\t')
            fields = header.split(b' ')
            if not sep or len(fields) != 4 or fields[0] != (b'S' if path in skip else b'H') or fields[3] != b'0':
                raise GitFailure('Unknown or conflicted native index; Refresh refused', diagnostic_code='index_changed')
            seen[path] = (fields[1], fields[2])
        if seen != expected or not skip <= set(expected) or any(p.rsplit(b'/', 1)[-1] != b'.gitignore' for p in skip):
            raise GitFailure('Native index contains staged or unknown entries; Refresh refused', diagnostic_code='index_changed')

    def _preparation_skips(self, tree):
        skips = []
        for path, entry in tree.items():
            # Preparation observes policy presence only inside the safe managed
            # contour (plus root policy); repository-only/private entries stay
            # in the ordinary index without probing their live counterparts.
            if (path.rsplit(b'/', 1)[-1] == b'.gitignore'
                    and (path == b'.gitignore' or refusal(path) is None)
                    and entry[0] in (b'100644', b'100755')):
                try:
                    path_bytes(path)
                    path.decode('utf-8', 'strict')
                    _observation, exists = _observe(self.git.root, path)
                except (OSError, GitFailure, InvalidPath, UnicodeError):
                    continue  # Unavailable policy will fence affected additions.
                if not exists:
                    skips.append(os.fsdecode(path))
        return skips

    def require_source_ready(self, options=None, generation=None):
        authority=getattr(self,'prepared_authority',None)
        context=getattr(self,'source_context',None)
        if context is not None:
            current_options,current_generation=context()
            if (options is not None and current_options!=options or generation is not None and generation!=current_generation):
                self.prepared_authority=None
                raise GitFailure('Configured source changed',diagnostic_code='source_changed')
            options=current_options
            generation=current_generation
        if authority is None or generation is not None and getattr(self,'prepared_generation',None)!=generation:
            self.prepared_authority=None
            raise GitFailure('Refresh Git Source before editing selection', diagnostic_code='prepared_missing')
        try:
            self._expect_prepared_authority(authority)
            prepared=self._prepared()
            self._check_configuration(prepared,options)
            return prepared
        except (GitFailure,OSError,ValueError):
            self.prepared_authority=None
            raise

    def prepare(self, options, freshness=None, allow_unprepared_index=False, readiness_generation=None):
        generation=readiness_generation if readiness_generation is not None else getattr(self,'prepared_generation',None)
        if generation is None and getattr(self,'source_context',None) is not None:
            generation=self.source_context()[1]
        self.prepared_authority=None
        self.prepared_generation=generation
        try:
            result=self._prepare(options,freshness,allow_unprepared_index)
            result['source_ready']=True
            self.preparation_source=None
            return result
        except BaseException:
            self.prepared_authority=None
            raise

    def _prepare(self, options, freshness=None, allow_unprepared_index=False):
        from action_logging import progress
        progress('source_validation')
        if allow_unprepared_index and freshness is None:raise GitFailure("Trusted startup freshness required", diagnostic_code='workflow_trusted_startup_freshness_required')
        guard=freshness or (lambda:None)
        self.prepared_authority=None
        guard()
        self.save.clear_review()
        self.apply.clear_review()
        remote = self.local_remote or options.get('repo_url', '')
        branch = str(options.get('repo_branch') or 'main')
        is_ssh = not self.local_remote and not str(remote).startswith('https://')
        if is_ssh:
            validate_ssh_remote(remote)
        self.git._branch(branch)
        provenance=getattr(self,'preparation_source',None)
        if provenance is not None and (provenance[0]!=remote or provenance[1]!=branch or provenance[3]!=self.prepared_generation):
            self.preparation_source=None
        progress('bind_repository')
        self.git.initialize()
        index_before=self._index_snapshot()
        prepared_before=self._read_file(self.data,b'prepared.json',missing=True)
        prior = self._prepared()
        if allow_unprepared_index and prior and index_before is None:
            raise GitFailure('Prepared native source lacks its index; preserve partial state', diagnostic_code='workflow_prepared_native_source_lacks_its_index_preserve_partial_state')
        if index_before is not None:
            if prior:
                try:self._verify_index(prior)
                except GitFailure as error:
                    if error.diagnostic_code!='index_changed' or freshness is None or allow_unprepared_index:raise
                    self._check_configuration(prior,options)
                    tracked=self.git.remote_commit(branch)
                    partial_index=self._index_snapshot()
                    guard()
                    try:self._verify_index(dict(source=tracked,skip=[]))
                    except GitFailure as partial:
                        if partial.diagnostic_code!='index_changed':raise
                        self._verify_index(dict(source=tracked,skip=self._preparation_skips(self._tree(tracked))))
                    guard()
                    self._check_configuration(prior,options)
                    if (self.git.remote_commit(branch)!=tracked or self._index_snapshot()!=partial_index
                            or self._read_file(self.data,b'prepared.json',missing=True)!=prepared_before):
                        raise GitFailure('Preparation inputs changed; preserve staging',diagnostic_code='index_changed')
                if allow_unprepared_index and self.git.remote_commit(prior['branch'])!=prior['source']:
                    raise GitFailure('Prepared native source differs from tracking authority; preserve staging', diagnostic_code='workflow_prepared_native_source_differs_from_tracking_authority_preserve_staging')
            elif allow_unprepared_index or freshness is not None and getattr(self,'preparation_source',None) is not None:
                # The owned directory is insufficient provenance. Only exact
                # source-derived read-tree/skip states qualify interrupted work.
                baseline=self.git.remote_commit(branch)
                witness=(remote,branch,baseline,self.prepared_generation)
                if not allow_unprepared_index and (self.preparation_source[:4]!=witness or len(self.preparation_source)!=5 or self.preparation_source[4] not in {'actual-fetch','trusted-startup'}):
                    self.preparation_source=None
                    raise GitFailure('Interrupted preparation source authority changed',diagnostic_code='source_changed')
                guard()
                try:
                    try:self._verify_index(dict(source=baseline,skip=[]))
                    except GitFailure as error:
                        if error.diagnostic_code!='index_changed':raise
                        self._verify_index(dict(source=baseline,skip=self._preparation_skips(self._tree(baseline))))
                    guard()
                    if (self.git.remote_commit(branch)!=baseline or self._index_snapshot()!=index_before
                            or self._read_file(self.data,b'prepared.json',missing=True)!=prepared_before):
                        raise GitFailure('Interrupted preparation inputs changed',diagnostic_code='index_changed')
                except BaseException:
                    self.preparation_source=None
                    raise
            else:
                raise GitFailure('Unrecognized native index; inspect it before Refresh', diagnostic_code='workflow_unrecognized_native_index_inspect_it_before_refresh')
        guard()
        def inputs_unchanged(index):
            if self._index_snapshot()!=index or self._read_file(self.data,b'prepared.json',missing=True)!=prepared_before:
                raise GitFailure('Native preparation inputs changed; preserve unknown staging', diagnostic_code='workflow_native_preparation_inputs_changed_preserve_unknown_staging')
        inputs_unchanged(index_before)
        progress('fetch_source')
        if is_ssh:
            if self.auth is None:
                raise GitFailure('Configured native SSH identity required', diagnostic_code='workflow_configured_native_ssh_identity_required')
            with self.auth.identity(options) as identity:
                guard()
                source = self.git.fetch_branch(remote, branch, transport='ssh', ssh_auth=identity)
        else:
            source = self.git.fetch_branch(remote, branch, transport='local-test' if self.local_remote else 'https')
        guard()
        tree = self._tree(source)
        # Validate controls from this exact revision before changing the index.
        for key, parser in ((b'.ha-ops/selection.json', Selection.parse), (b'.ha-ops/permissions.json', Manifest.parse), (b'.ha-ops/encryption.json', EncryptionPolicy.parse)):
            if key in tree:
                parser(self.git._raw(('show', source + ':' + key.decode())))
        skips = self._preparation_skips(tree)
        guard()
        inputs_unchanged(index_before)
        self.preparation_source=(remote,branch,source,self.prepared_generation,'actual-fetch')
        progress('prepare_index')
        self.git._raw(('read-tree', source))
        guard()
        own_index=self._index_snapshot()
        self._verify_index(dict(source=source,skip=[]))
        guard();inputs_unchanged(own_index)
        if skips:
            self.git._raw(('update-index', '--skip-worktree', '--') + tuple(skips))
        guard()
        own_index=self._index_snapshot()
        self._verify_index(dict(source=source,skip=skips))
        guard();inputs_unchanged(own_index)
        value = dict(source=source, branch=branch, remote=remote, skip=skips)
        temporary = self.data / 'prepared.tmp'
        fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
        try:
            with os.fdopen(fd, 'w') as output:
                json.dump(value, output)
                output.flush()
                os.fsync(output.fileno())
            guard()
            inputs_unchanged(own_index)
            os.replace(temporary, self.prepared_path)
            self.prepared_authority=(own_index,json.dumps(value).encode())
            guard()
            self._expect_prepared_authority(self.prepared_authority)
        finally:
            if temporary.exists():
                temporary.unlink()
        self.setup_error=""
        result=self.snapshot()
        self._expect_prepared_authority(self.prepared_authority)
        return result

    def _expect_prepared_authority(self, authority):
        if (self._index_snapshot(),self._read_file(self.data,b'prepared.json',missing=True))!=authority:
            raise GitFailure('Qualified index/prepared authority changed after wait; preserve staging', diagnostic_code='workflow_qualified_index_prepared_authority_changed_after_wait_preserve_staging')

    def _check_configuration(self, prepared, options):
        if options is not None and (prepared['remote'] != (self.local_remote or options.get('repo_url', ''))
                                    or prepared['branch'] != str(options.get('repo_branch') or 'main')):
            raise GitFailure('Configured Git source changed; Refresh Git Source required', diagnostic_code='route_changed')

    def _parent_observation(self, path):
        try:
            with directory_at(self.git.root, path) as fd:
                info = os.fstat(fd)
                identity = (info.st_dev, info.st_ino, info.st_mode, info.st_uid, info.st_gid)
                return identity, Record(path, 'directory', info.st_uid, info.st_gid, stat.S_IMODE(info.st_mode))
        except FileNotFoundError:
            return None, None

    def preview(self, options=None, exact_paths=None, *, direction=None, evidence=None, summary=False, progress=None):
        if not summary:
            _preview_progress(progress, 'validate_source_scope')
        selection = self.scope.load()
        if not (self.data / 'selection.json').is_file():
            raise GitFailure('Confirm folder selection first', diagnostic_code='workflow_confirm_folder_selection_first')
        prepared = self._prepared()
        if not prepared:
            raise GitFailure('Refresh Git Source first', diagnostic_code='workflow_refresh_git_source_first')
        self.git._validate_metadata()
        self._verify_index(prepared)
        self._check_configuration(prepared, options)
        source = prepared['source']
        if self.git.remote_commit(prepared['branch']) != source:
            raise GitFailure('Source changed; Refresh Git Source first', diagnostic_code='workflow_source_changed_refresh_git_source_first')
        index_before = self._index()
        selection_before = selection.encode()
        prepared_before = self._read_file(self.data, b'prepared.json')
        tree = self._tree(source)
        if any(p.startswith(b'addons/') for p in tree) and any(p.startswith('addon_configs') for p in selection.include):
            raise GitFailure('Legacy addons layout is incompatible for selected addon_configs; resolve actual mount mapping explicitly', diagnostic_code='workflow_legacy_addons_layout_is_incompatible_for_selected_addon_configs_resolve_actual_mount_')
        exact_filter = None if exact_paths is None else {path_bytes(path) for path in exact_paths}
        if exact_filter is None:
            known_files, ordered_files = self._selection_source_paths(tree)
            inventory = self.scope.inventory(selection, max_entries=10000,
                known_files=[path for path in selection.include + selection.file_include if path_bytes(path) in known_files],
                known_directories=[path for path in selection.include if self._selection_source_directory(path_bytes(path), ordered_files)])
        else:
            candidates, issues = [], []
            for path in sorted(exact_filter):
                if refusal(path) or not selection.selected(path):
                    raise GitFailure('Selected Save path is outside confirmed safe scope', diagnostic_code='workflow_selected_save_path_is_outside_confirmed_safe_scope')
                try:
                    if _observe(self.git.root, path)[1]:
                        candidates.append(os.fsdecode(path))
                except (OSError, GitFailure) as error:
                    issues.append(CandidateIssue(os.fsdecode(path), action_logging.safe_error(error,fatal=False)))
            inventory = LiveCandidates(tuple(candidates), tuple(issues))
        issues = [asdict(issue) for issue in inventory.issues]
        tracked, blocked = set(), []
        for path in tree:
            if exact_filter is not None and path not in exact_filter:
                continue
            # Unrelated index entries are opaque NUL-framed Git identities.
            if path.split(b'/', 1)[0] not in (b'homeassistant', b'addon_configs'):
                continue
            try:
                path_bytes(path)
                path.decode('utf-8', 'strict')
            except (InvalidPath, UnicodeError):
                parent = path.rpartition(b'/')[0]
                while parent:
                    try:
                        if selection.selected(parent):
                            blocked.append(dict(path=os.fsdecode(path), reason='Unsupported source filename'))
                        break
                    except InvalidPath:
                        parent = parent.rpartition(b'/')[0]
                continue
            if selection.selected(path):
                reason = refusal(path)
                if reason:
                    blocked.append(dict(path=path.decode(), reason=reason))
                else:
                    tracked.add(path)
        candidates = tracked | {os.fsencode(p) for p in inventory.paths}
        if len(candidates) > MAX_PATHS:
            raise GitFailure('Selected path limit exceeded', diagnostic_code='workflow_selected_path_limit_exceeded')
        policies, exact = [], []
        policy_paths = set()
        for candidate in candidates:
            parts = candidate.split(b'/')[:-1]
            policy_paths.update(b'/'.join(parts[:i] + [b'.gitignore']) for i in range(len(parts) + 1))
        policy_observations = {}
        for path in sorted(policy_paths):
            try:
                if path != b'.gitignore' and refusal(path):
                    raise GitFailure('Policy outside the safe managed contour', diagnostic_code='workflow_policy_outside_the_safe_managed_contour')
                if path in tree and tree[path][0] not in (b'100644', b'100755'):
                    raise GitFailure('Source ignore policy is not a regular blob', diagnostic_code='workflow_source_ignore_policy_is_not_a_regular_blob')
                observed = _observe(self.git.root, path)
                live = self._read_file(self.git.root, path, missing=True)
                if _observe(self.git.root, path) != observed:
                    raise GitFailure('Ignore policy changed during read', diagnostic_code='workflow_ignore_policy_changed_during_read')
                policy_observations[path] = observed
                historical = self.git._raw(('show', source + ':' + path.decode())) if path in tree else None
                status = ('indexed fallback' if live is None and path.decode() in prepared['skip'] else
                          'unavailable' if live is None else 'live only (not in source)' if historical is None else
                          'live' if live == historical else 'discrepant live rule')
                if live is not None or path in tree:
                    policies.append(dict(path=path.decode(), source=source if path in tree else None, status=status))
            except (OSError, GitFailure) as error:
                policies.append(dict(path=path.decode(), source=source if path in tree else None,
                                     status='unavailable', reason=action_logging.safe_error(error,fatal=False)))
        exclude_before = self._read_file(self.git.git_dir, b'info/exclude', missing=True)
        if exclude_before:
            policies.append(dict(path='info/exclude', source=None, status='native metadata policy'))
        before = {}
        for path in sorted(candidates):
            try:
                path.decode('utf-8', 'strict')
                if refusal(path):
                    raise InvalidPath(refusal(path))
                observed = _observe(self.git.root, path)
                if path.decode() in prepared['skip']:
                    if observed[1]:
                        blocked.append(dict(path=path.decode(), reason='Live policy appeared since preparation; Refresh Git Source required'))
                    continue  # Repository-only policy is not a live deletion.
                if path in tree and tree[path][0] not in (b'100644', b'100755'):
                    raise InvalidPath('Unsupported source entry')
                if path not in tree:
                    affected = [p for p in policies if p['path'] == '.gitignore' or path.startswith(os.fsencode(p['path']).rsplit(b'/', 1)[0] + b'/')]
                    if any(p['status'] in {'unavailable', 'discrepant live rule'} for p in affected):
                        blocked.append(dict(path=path.decode(), reason='Source ignore policy unavailable or differs from live policy'))
                        continue
                    raw = self.git._raw(('--no-literal-pathspecs', '-C', str(self.git.root), 'check-ignore', '-z', '-v', '--stdin'), allowed_returncodes=(0, 1), input_bytes=path + b'\0')
                    fields = _records(raw)
                    if fields:
                        if len(fields) != 4 or fields[3] != path:
                            raise GitFailure('Malformed ignore evidence', diagnostic_code='workflow_malformed_ignore_evidence')
                        ignore_evidence = dict(path=path.decode(), policy=fields[0].decode(), line=fields[1].decode(), pattern=fields[2].decode())
                        if not fields[2].startswith(b'!'):
                            blocked.append(dict(ignore_evidence, reason='Ignored by native Git'))
                            continue
                before[path] = observed
                exact.append(path)
            except (OSError, InvalidPath, UnicodeError, GitFailure) as error:
                blocked.append(dict(path=os.fsdecode(path), reason=action_logging.safe_error(error,fatal=False)))
        manifest = Manifest.parse(self.git._raw(('show', source + ':.ha-ops/permissions.json'))) if b'.ha-ops/permissions.json' in tree else None
        historical = {entry.path: entry for entry in manifest.entries} if manifest else {}
        existing = [path for path in exact if before[path][1]]
        current = capture(self.paths, existing)
        current_by_path = {entry.path: entry for entry in current.entries}
        parents = set().union(*(_parents(path) for path in exact)) if exact else set()
        parent_observations = {}
        for path in sorted(parents):
            identity, record = self._parent_observation(path)
            parent_observations[path] = identity
            if record is not None:
                current_by_path[path] = record
        if summary and exact_filter is None:
            for path, entry in historical.items():
                if entry.kind != 'directory' or refusal(path) or not selection.selected(path):continue
                try:
                    identity, record = self._parent_observation(path)
                    if record is not None:
                        parent_observations[path] = identity
                        current_by_path[path] = record
                except (OSError, GitFailure, ValueError):continue
        _preview_progress(progress, 'compare_files')
        reader = NativePreview(self.git, self)
        result = reader.read(source, exact, reverse=direction == 'apply', summary=summary)
        metadata = []
        for path in sorted(set(exact) | set(current_by_path) | parents):
            old, new = historical.get(path), current_by_path.get(path)
            def record(entry):
                return dict(uid=entry.uid, gid=entry.gid, mode=format(entry.mode, '04o'), kind=entry.kind) if entry else None
            metadata.append(dict(path=path.decode(), before=record(old), after=record(new),
                                 historical='available' if old else 'unavailable', deleted=path in before and not before[path][1]))
        metadata_by_path = {os.fsencode(row['path']): row for row in metadata}
        payload = dict(source=source, direction=PREVIEW_DIRECTIONS[direction or 'save'],
                       mapping=dict(git_dir=str(self.git.git_dir), worktree=str(self.git.root)),
                       patches=[dict(path=p.path.decode(), patch=p.patch.decode('utf-8', 'replace'),
                                     intraline=p.intraline, changed=p.changed if summary else bool(p.patch), eligible=p.eligible, reason=p.reason,
                                     metadata=metadata_by_path[p.path],
                                     parents=[metadata_by_path[parent] for parent in sorted(_parents(p.path))])
                                for p in result.patches],
                       metadata=metadata, policies=policies, blocked=blocked, issues=issues,
                       normalization='Git attribute and normalization rules apply; observations are not an atomic filesystem snapshot.')
        for row in payload['patches']:
            row.update(self.encryption.status(source, row['path'], tree))
            if row.get('encrypted') and row['metadata']['after'] is not None and row['path'].encode() in tree:
                source_mode = tree[row['path'].encode()][0]
                live_mode = b'100755' if int(row['metadata']['after']['mode'], 8) & stat.S_IXUSR else b'100644'
                row['git_mode_change'] = source_mode != live_mode and self.git._raw(('config', '--get', 'core.filemode'), allowed_returncodes=(0, 1)).strip() != b'false'
        ineligible = {p.path for p in result.patches if not p.eligible} if summary else set()
        encoded_size = len(json.dumps(payload).encode())
        if encoded_size > MAX_RESULT:
            raise GitFailure(f'Encoded Preview result exceeds {MAX_RESULT} bytes; select fewer files or a smaller change')
        if (self.scope.load().encode() != selection_before or self._index() != index_before
                or self._read_file(self.data, b'prepared.json') != prepared_before
                or self.git.remote_commit(prepared['branch']) != source
                or self._read_file(self.git.git_dir, b'info/exclude', missing=True) != exclude_before
                or any(self._parent_observation(path)[0] != observation for path, observation in parent_observations.items())
                or any(_observe(self.git.root, path) != observation for path, observation in policy_observations.items())
                or any(_observe(self.git.root, path) != observation for path, observation in before.items() if path not in ineligible)):
            raise GitFailure('Inputs changed during Preview; result withheld', diagnostic_code='workflow_inputs_changed_during_preview_result_withheld')
        if evidence is not None:
            evidence.update(
                live=before, parents=parent_observations, policies=policy_observations,
                display_size=encoded_size,
                digests={} if summary else {p.path.decode(): hashlib.sha256(p.patch).hexdigest() for p in result.patches},
                kind={p.path.decode(): ('added' if p.path not in tree else 'deleted' if not before[p.path][1] else 'modified')
                      for p in result.patches},
            )
        return payload
