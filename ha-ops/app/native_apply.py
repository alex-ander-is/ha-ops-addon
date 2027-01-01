"""Native exact-patch Apply with explicit owned recovery; no startup effects."""
import action_logging
from copy import deepcopy
import hashlib
import json
import math
import os
import secrets
import stat
import time
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import backups
import policies
import supervisor
import manifest as manifest_logic
import native_app_service as app_service
from native_encryption import CIPHERTEXT_LIMIT, logical_patch
from native_git import GitFailure, PATCH_STREAM_LIMIT, PATCH_RESULT_LIMIT, PATCH_DIFF_OPTIONS
from native_paths import directory_at, path_bytes, refusal
from native_preview import _observe
from native_storage_tree import StorageTree, storage_file_policy


BLOB_LIMIT = 8 * 1024 * 1024
TOTAL_CAPTURE_LIMIT = 16 * 1024 * 1024


def valid_boot_id(value):
    import uuid
    try:return isinstance(value,str) and str(uuid.UUID(value))==value
    except (ValueError,TypeError,AttributeError):return False


def root_overlay_mount(raw,device):
    """Recognize one kernel-reported whole overlay mounted at actual /."""
    try:
        roots=[]
        for line in raw.splitlines():
            fields=line.split();separator=fields.index('-')
            if separator<6 or len(fields)!=separator+4:return False
            major,minor=fields[2].split(':')
            if not major.isdigit() or not minor.isdigit():return False
            if fields[4]=='/':roots.append((fields[3],fields[separator+1],os.makedev(int(major),int(minor))))
        return roots==[('/','overlay',device)]
    except (ValueError,TypeError,OverflowError):return False


class NativeApply:
    def __init__(self, workflow):
        self.w = workflow
        self.reviewed = None
        self.epoch = 0
        self.strict = None
        self.checkpoint = lambda phase: None

    def clear_review(self):
        self.reviewed = None
        self.epoch += 1

    def _binding(self, ctx):
        w = self.w
        paths = [w.git.root, w.git.git_dir, Path(ctx.config_dir), Path(ctx.addon_configs_dir)]
        if (Path(ctx.config_dir).absolute() != w.git.root / 'homeassistant'
                or Path(ctx.addon_configs_dir).absolute() != w.git.root / 'addon_configs'):
            raise GitFailure('Native mounts differ from actual App targets; Apply unavailable', diagnostic_code='apply_native_mounts_differ_from_actual_app_targets_apply_unavailable')
        identities = []
        for path in paths:
            with directory_at(path) as fd:
                info = os.fstat(fd)
                identities.append([str(path), info.st_dev, info.st_ino])
        return identities

    def _root_is_overlay(self,root):
        try:
            with open('/proc/self/mountinfo','rb') as source:raw=source.read(1024*1024+1)
            if len(raw)>1024*1024 or not root_overlay_mount(raw.decode('utf8'),root[1]):return False
            with directory_at('/') as fd:
                info=os.fstat(fd)
                return [info.st_dev,info.st_ino]==root[1:]
        except (OSError,UnicodeError,ValueError,TypeError):return False

    def _binding_matches(self,ctx,record,recovery=False):
        actual=self._binding(ctx);saved=record.get('binding')
        if actual==saved:return True
        if not recovery or self.w.git.root!=Path('/') or Path(ctx.config_dir)!=Path('/homeassistant') or Path(ctx.addon_configs_dir)!=Path('/addon_configs'):return False
        if not isinstance(saved,list) or len(saved)!=4 or len(actual)!=4 or actual[1:]!=saved[1:]:return False
        old,new=saved[0],actual[0]
        if (not isinstance(old,list) or len(old)!=3 or len(new)!=3 or old[0]!='/' or new[0]!='/'
                or any(type(value) is not int or value<=0 for value in old[1:]+new[1:])):return False
        lifecycle=record.get('lifecycle') or {}
        token=record.get('worker_token') or lifecycle.get('worker_token')
        other_process=isinstance(token,str) and len(token)==32 and all(c in '0123456789abcdef' for c in token) and token!=ctx.lifecycle_worker_token
        original_boot=record.get('worker_boot_id') or lifecycle.get('boot_id');boot=ctx.host_boot_id()
        if not valid_boot_id(original_boot) or not valid_boot_id(boot) or not self._root_is_overlay(new):return False
        new_boot=original_boot!=boot
        return bool(new_boot or other_process and old[2]==new[2])

    def _capture(self, paths):
        result = {}
        total = 0
        for path in paths:
            raw = path_bytes(path)
            if refusal(raw): raise GitFailure('Unsafe Apply target', diagnostic_code='apply_unsafe_apply_target')
            observed = _observe(self.w.git.root, raw)
            if not observed[1]:
                result[path] = None
                continue
            parent, _, leaf = raw.rpartition(b'/')
            with directory_at(self.w.git.root, parent) as directory:
                fd = os.open(leaf, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory)
                try:
                    info = os.fstat(fd)
                    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_size > BLOB_LIMIT:
                        raise GitFailure('Apply currently requires bounded nonlinked regular files', diagnostic_code='apply_apply_currently_requires_bounded_nonlinked_regular_files')
                    content = bytearray()
                    while True:
                        part = os.read(fd, 65536)
                        if not part: break
                        content.extend(part)
                        if len(content) > BLOB_LIMIT: raise GitFailure('Apply raw file limit exceeded', diagnostic_code='apply_apply_raw_file_limit_exceeded')
                    final=os.fstat(fd)
                    if (final.st_dev,final.st_ino,final.st_size,final.st_mtime_ns,final.st_ctime_ns)!=(info.st_dev,info.st_ino,info.st_size,info.st_mtime_ns,info.st_ctime_ns):raise GitFailure('Selected descriptor changed during raw capture', diagnostic_code='apply_selected_descriptor_changed_during_raw_capture')
                    total += len(content)
                    if total > TOTAL_CAPTURE_LIMIT:raise GitFailure('Apply aggregate raw snapshot limit exceeded', diagnostic_code='apply_apply_aggregate_raw_snapshot_limit_exceeded')
                    result[path] = dict(raw=bytes(content), uid=info.st_uid, gid=info.st_gid, mode=stat.S_IMODE(info.st_mode), identity=[info.st_dev,info.st_ino])
                finally: os.close(fd)
            if _observe(self.w.git.root, raw) != observed:
                raise GitFailure('Apply input changed while observed', diagnostic_code='apply_apply_input_changed_while_observed')
        return result

    def _parent_states(self, paths):
        result={}
        for path in paths:
            try:
                with directory_at(self.w.git.root,path_bytes(path)) as fd:info=os.fstat(fd)
                result[path]=dict(uid=info.st_uid,gid=info.st_gid,mode=stat.S_IMODE(info.st_mode),identity=[info.st_dev,info.st_ino])
            except FileNotFoundError:result[path]=None
        return result

    def _attrs_only(self,value):
        return None if value is None else {key:value[key] for key in ('uid','gid','mode')}

    def _public_state(self, state):
        return {path: None if value is None else dict(uid=value['uid'], gid=value['gid'], mode=value['mode'], sha256=hashlib.sha256(value['raw']).hexdigest()) for path,value in state.items()}

    def _expect_file(self,path,expected):
        if self._capture([path])[path]!=expected:raise GitFailure('Live target changed after wait; preserve unknown bytes/identity', diagnostic_code='apply_live_target_changed_after_wait_preserve_unknown_bytes_identity')

    def _expect_parents(self,expected):
        if self._parent_states(expected)!=expected:raise GitFailure('Parent state changed after wait; preserve unknown attributes/identity', diagnostic_code='apply_parent_state_changed_after_wait_preserve_unknown_attributes_identity')

    def _guard(self, ctx, record, recovery=False):
        if record.get('phase') in {'before_live_write','rolling_back'} and 'reserve_bytes' in record:
            result = self._admit_capacity(ctx,record,record['reserve_bytes'],recovery)
        else: result = self._fresh_guard(ctx,record,recovery)
        self._strict_check(record)
        if record.get('storage_outer_parents'):self._expect_parents(record['storage_outer_parents'])
        if (record.get('storage_tree') or {}).get('ready'):StorageTree(ctx,record).baseline()
        if record.get('app_service'):self._app_guard(ctx,record,recovery)
        return result

    def _admit_capacity(self,ctx,record,sizes,recovery=False):
        self._fresh_guard(ctx,record,recovery)
        self._capacity(ctx,record,sizes)
        # Capacity is a blocking observation, never an authority boundary.
        # Its returned facts must be followed by fresh source/options/owner.
        result=self._fresh_guard(ctx,record,recovery)
        self._strict_check(record)
        return result

    def _strict_check(self,record):
        if self.strict and self.strict['operation_id']==record['operation_id']:
            self._expect_parents(self.strict['parents'])
            if self._capture(record['paths'])!=self.strict['current']:raise GitFailure('Restore selected inputs changed after wait; new review required', diagnostic_code='apply_restore_selected_inputs_changed_after_wait_new_review_required')
            anchor=record.get('storage_anchor')
            if anchor and not anchor.get('removed'):self._storage_anchor_readback(anchor)

    def _remember_expected(self):
        if not self.strict:return
        record=self.strict['record'];ctx=self.strict['ctx']
        record['output']=self._public_state(self.strict['current'])
        record['output_ids']={path:None if value is None else value['identity'] for path,value in self.strict['current'].items()}
        record['parent_output']=dict(self.strict['parents'])
        self._persist(ctx, record['operation_id'],record['generation'],record,record.get('recovery_generation',record['generation']))

    def _advance_file(self,path,value):
        if self.strict:
            self.strict['current'][path]=value
            self._remember_expected()

    def _advance_parent(self,path,value):
        if self.strict:
            self.strict['parents'][path]=value
            self._remember_expected()

    def _fresh_guard(self, ctx, record, recovery=False):
        if (record.get('encryption_policy') or 'homeassistant/.storage/core.config_entries' in record.get('paths', [])) and not recovery and not record.get('encryption_effect_started'):
            self.w.encryption.fresh()
            if record.get('encryption_binding') != [self.w.encryption.session, self.w.encryption.generation]:
                raise GitFailure('Encrypted Apply authority changed; review again', diagnostic_code='apply_encrypted_apply_authority_changed_review_again')
        operation = ctx.operation_store.native_apply_ownership(record['operation_id'], record['generation'], record.get('recovery_generation', record['generation']) if recovery else record['generation'])
        if operation.get('phase') != ('recovery_required' if recovery else 'dispatching'):raise GitFailure('Apply dispatch phase changed', diagnostic_code='apply_apply_dispatch_phase_changed')
        if not self._binding_matches(ctx,record,recovery):
            raise GitFailure('Apply mount binding changed; retain recovery evidence', diagnostic_code='apply_apply_mount_binding_changed_retain_recovery_evidence')
        for key in ('created_parents','rollback_parents'):
            if ((recovery or (record.get('storage_lifecycle') or {}).get('start',{}).get('outcome')=='returned_success')
                    and (record.get('storage_tree') or {}).get('ready')):continue
            owned=record.get(key,{})
            for path,value in self._parent_states(owned).items():
                if path in record.get('removed_parents',[]):continue
                if value is None or value['identity']!=owned[path]:raise GitFailure('Owned Apply parent identity changed', diagnostic_code='apply_owned_apply_parent_identity_changed')
        self.w.save._source_fresh(ctx, record['prepared'])
        if (self.w._read_file(self.w.data, b'selection.json') != record['scope'].encode()
                or hashlib.sha256(self.w._index()).hexdigest() != record['index']):
            raise GitFailure('Apply source/scope/index changed; retain recovery evidence', diagnostic_code='apply_apply_source_scope_index_changed_retain_recovery_evidence')
        if not self._binding_matches(ctx,record,recovery): raise GitFailure('Apply mounts changed after source check', diagnostic_code='apply_apply_mounts_changed_after_source_check')
        operation = ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record.get('recovery_generation',record['generation']) if recovery else record['generation'])
        evidence=operation.get('evidence') or {}
        if evidence and (evidence.get('phase') != record['phase'] or any(evidence.get(key)!=record.get(key) for key in ('binding','paths','selected_directories','directory_inputs','snapshot','ref') if key in evidence)):
            raise GitFailure('Apply phase/evidence changed; obsolete worker refused', diagnostic_code='apply_apply_phase_evidence_changed_obsolete_worker_refused')
        if record.get('ref_owned'):
            expected_ref='refs/ha-ops/native-apply/'+record['operation_id']
            if record.get('ref')!=expected_ref:raise GitFailure('Recovery ref binding changed', diagnostic_code='apply_recovery_ref_binding_changed')
            tracking='refs/remotes/origin/'+record['prepared']['branch']
            refs=self.w.git._raw(('show-ref','--verify',tracking,expected_ref))
            actual={row.split(b' ',1)[1].decode():row.split(b' ',1)[0].decode() for row in refs.splitlines() if b' ' in row}
            if actual!={tracking:record['prepared']['source'],expected_ref:record['snapshot']}:raise GitFailure('Owned recovery/source ref changed', diagnostic_code='apply_owned_recovery_source_ref_changed')
            if (self.w._prepared()!=record['prepared'] or self.w._read_file(self.w.data,b'selection.json').decode()!=record['scope'] or hashlib.sha256(self.w._index()).hexdigest()!=record['index'] or not self._binding_matches(ctx,record,recovery)):raise GitFailure('Apply binding changed during recovery-ref wait', diagnostic_code='apply_apply_binding_changed_during_recovery_ref_wait')
        options=ctx.load_options()
        self.w._check_configuration(record['prepared'],options)
        if record.get('service_policy') != self._service_policy(options,record.get('policy_target')) or options.get('manifest_path','ha-ops.json')!=record.get('manifest_path'): raise GitFailure('Apply service policy changed', diagnostic_code='apply_apply_service_policy_changed')
        if record.get('backup_policy') != backups.policy_identity(options,ctx.option_bool):raise GitFailure('Apply backup policy changed; new review required', diagnostic_code='apply_apply_backup_policy_changed_new_review_required')
        if ctx.addon_version()!=record.get('recovery_version' if recovery else 'version'):raise GitFailure('Apply worker version changed; old authority expired', diagnostic_code='apply_apply_worker_version_changed_old_authority_expired')
        if not recovery:ctx.enforce_apply_limits(options,{'deletions':sum(row['deletion'] for row in record['attributes'])})
        return ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record.get('recovery_generation',record['generation']) if recovery else record['generation'])

    def _policy_target(self,prepared,options):
        path=path_bytes(options.get('manifest_path','ha-ops.json'))
        if refusal(b'homeassistant/'+path):raise GitFailure('Unsafe source policy path', diagnostic_code='apply_unsafe_source_policy_path')
        row=self.w.git._raw(('ls-tree','-z',prepared['source'],'--',path.decode())).rstrip(b'\0')
        if not row:
            target=manifest_logic.default_homeassistant_manifest(options)['targets'][0]
            if target.get('source')!='homeassistant':raise GitFailure('Default HA policy mapping differs from actual native root', diagnostic_code='apply_default_ha_policy_mapping_differs_from_actual_native_root')
            return None
        header,sep,actual=row.partition(b'\t');fields=header.split()
        if not sep or actual!=path or len(fields)!=3 or fields[0] not in (b'100644',b'100755') or fields[1]!=b'blob':raise GitFailure('Unqualified source policy object', diagnostic_code='apply_unqualified_source_policy_object')
        value=json.loads(self.w.git._raw(('cat-file','blob',fields[2].decode())))
        targets=value.get('targets') if isinstance(value,dict) else None
        if not isinstance(targets,list):raise GitFailure('Source policy target list unavailable', diagnostic_code='apply_source_policy_target_list_unavailable')
        candidates=[target for target in targets if isinstance(target,dict) and target.get('type')=='homeassistant']
        if len(candidates)!=1 or candidates[0].get('source')!='homeassistant':raise GitFailure('Ambiguous/unqualified HA policy mapping; Apply disabled', diagnostic_code='apply_ambiguous_unqualified_ha_policy_mapping_apply_disabled')
        return candidates[0]

    def _service_policy(self, options, target=None):
        target=manifest_logic.default_homeassistant_manifest(options)['targets'][0] if target is None else target
        if target.get('source')!='homeassistant':raise GitFailure('HA policy mapping changed', diagnostic_code='apply_ha_policy_mapping_changed')
        effective=policies.homeassistant_lifecycle_policy(target,options)
        return dict(effective,restart=effective['restart_core_after_apply'],reload_yaml=effective['reload_yaml_after_apply'],rollback_restart=effective['restart_core_after_rollback'],rollback_reload_yaml=effective['reload_yaml_after_rollback'])

    def _begin_encrypted_effect(self, ctx, record, recovery=False):
        protected = record.get('encryption_policy') or 'homeassistant/.storage/core.config_entries' in record.get('paths', [])
        if protected and not recovery and not record.get('encryption_effect_started'):
            self.w.encryption.fresh()
            if record.get('encryption_binding') != [self.w.encryption.session, self.w.encryption.generation]:
                raise GitFailure('Encrypted effect authority changed; review again', diagnostic_code='apply_encrypted_effect_authority_changed_review_again')
            record['encryption_effect_started'] = True

    def _persist(self, ctx, command_id, generation, record, worker):
        durable = dict(record)
        if record.get('encryption_policy'):
            durable['candidate_inputs'] = {
                path: {**value, 'snapshot': {key: item for key, item in value.get('snapshot', {}).items() if key not in {'H', 'G'}}}
                for path, value in record.get('candidate_inputs', {}).items()}
        return ctx.operation_store.update_native_apply_operation(command_id, generation, durable, worker)

    def _preimage(self, ctx, record, path, entry, recovery=True):
        encrypted = entry.get('encryption')
        bounds = {'ciphertext_io_limit': CIPHERTEXT_LIMIT} if encrypted else {'blob_io_limit': BLOB_LIMIT}
        raw = self.w.git._raw(('cat-file', 'blob', entry['blob']), **bounds)
        self._guard(ctx, record, recovery)
        if encrypted:
            with self.w.encryption.store.identity(encrypted['key_id']) as identity:
                raw = self.w.encryption.store.age.decrypt(raw, identity, lambda: self._guard(ctx, record, recovery))
        return raw

    def _phase(self, ctx, record, phase, recovery=False):
        from action_logging import progress
        progress(phase)
        self._guard(ctx, record, recovery)
        self._status_cache=None
        record['phase'] = phase
        journal=record.setdefault('journal',[])
        if not journal or journal[-1]['phase']!=phase:journal.append(dict(at=datetime.now(timezone.utc).isoformat(),phase=phase))
        record['journal']=journal[-80:]
        self._persist(ctx, record['operation_id'], record['generation'], record, record.get('recovery_generation', record['generation']) if recovery else record['generation'])
        self.checkpoint(phase)
        self._guard(ctx, record, recovery)

    def _check(self, patch, reverse=False):
        if patch:
            self.w.git._raw(('-C', str(self.w.git.root), 'apply', '--check', '--binary') + (('--reverse',) if reverse else ()) + ('-',), input_bytes=patch,patch_io_limit=PATCH_STREAM_LIMIT)

    def _warn_live_write(self, ctx, record):
        self._guard(ctx, record)
        record['live_write_warning'] = dict(
            operation_id=record['operation_id'], policy=record.get('write_policy', 'apply'),
            at=datetime.now(timezone.utc).isoformat(),
        )
        self._persist(ctx,
            record['operation_id'], record['generation'], record, record['generation'],
        )
        self._guard(ctx, record)

    def _capacity(self, ctx, record, sizes):
        # Both object/journal and every selected target filesystem need reserves.
        for path in [self.w.data,self.w.git.git_dir] + [self.w.git.root / p.rsplit('/',1)[0] for p in record['paths']] + [self.w.git.root / p for p in record.get('selected_directories',[])]:
            while not path.exists():path=path.parent
            with directory_at(path) as fd:
                info = os.fstatvfs(fd)
            if info.f_bavail * info.f_frsize < 8*1024*1024 + sizes*3 + len(record['parent_rows'])*max(info.f_frsize,4096)*3 or info.f_favail < (len(record['paths'])+len(record['parent_rows']))*3+32:
                raise GitFailure('Insufficient blocks/inodes for Apply and recovery', diagnostic_code='apply_insufficient_blocks_inodes_for_apply_and_recovery')

    def directory_refusal(self, path, target, restart=False):
        if path.startswith('addon_configs/'):return 'Folder permissions cannot be applied to App folders'
        if path == 'homeassistant/.storage' or path.startswith('homeassistant/.storage/'):return 'Folder permissions cannot be applied to Home Assistant storage'
        if restart:return 'Folder permissions cannot be applied while Core restart is configured'
        # Recovery reopens descriptors after a process replacement. Do not grant
        # a mode that removes this worker's ability to read/search its target.
        uid = os.geteuid()
        if uid != 0:
            groups = set(os.getgroups()) | {os.getegid()}
            shift = 6 if target['uid'] == uid else 3 if target['gid'] in groups else 0
            if (int(target['mode'], 8) >> shift) & 5 != 5:
                return 'Folder permissions would prevent this worker from recovering the change'
        return ''

    def review(self, ctx, selected, display=None, selected_directories=None, candidates=None):
        self.clear_review()
        epoch=self.epoch;version=ctx.addon_version()
        directories=self.w.selected_directories(selected, [] if selected_directories is None else selected_directories)
        if not selected and not directories:raise GitFailure('Choose a bounded nonempty file or directory set', diagnostic_code='apply_choose_a_bounded_nonempty_file_or_directory_set')
        if any(path.startswith('addon_configs/') or path=='homeassistant/.storage' or path.startswith('homeassistant/.storage/') for path in directories):raise GitFailure('Storage/App directory Apply is unqualified and disabled', diagnostic_code='apply_storage_app_directory_apply_is_unqualified_and_disabled')
        binding = self._binding(ctx)
        prepared=self.w._prepared()
        if not prepared:raise GitFailure('Prepare a native source before Apply', diagnostic_code='apply_prepare_a_native_source_before_apply')
        configuration=ctx.load_options();policy_target=self._policy_target(prepared,configuration)
        service_policy=self._service_policy(configuration,policy_target)
        for path,row in directories.items():
            reason=self.directory_refusal(path,row['before'],service_policy['restart'])
            if reason:raise GitFailure(reason)
        self.w.save._source_fresh(ctx,prepared)
        scope_raw=self.w._read_file(self.w.data,b'selection.json').decode()
        index_digest=hashlib.sha256(self.w._index()).hexdigest()
        generation=ctx.read_state()['operation_generation']
        from native_candidate import capture, patch as candidate_patch, file_proof
        candidate_values = capture(self.w, configuration, generation, version, display, selected, candidates)
        if display is not None:self.w.admit_display_paths(display, [path for path in selected if path not in candidate_values] + list(directories))
        selected = [path for path in selected if path not in candidate_values or candidate_values[path]['result_exists']]
        if not selected and not directories:
            raise GitFailure('No Result creation or changes selected', diagnostic_code='no_result_selected')
        storage=bool(selected) and all(path_bytes(path).startswith(b'homeassistant/.storage/') for path in selected)
        app=bool(len(selected)==1 and path_bytes(selected[0]).startswith(b'addon_configs/'))
        if directories and (storage or app or any(path.startswith('addon_configs/') or path.startswith('homeassistant/.storage/') for path in selected)):raise GitFailure('Directory Apply cannot mix lifecycle policies', diagnostic_code='apply_directory_apply_cannot_mix_lifecycle_policies')
        if not storage and not app and service_policy['rollback_restart']:raise GitFailure('Core-restart rollback remains unqualified and disabled', diagnostic_code='apply_core_restart_rollback_remains_unqualified_and_disabled')
        preview = self.w.preview(ctx.load_options(), exact_paths=selected)
        if preview['source']!=prepared['source']:raise GitFailure('Apply source changed during review', diagnostic_code='apply_apply_source_changed_during_review')
        rows = {row['path']:row for row in preview['patches']}
        if any(path not in rows for path in selected): raise GitFailure('Apply selection no longer eligible', diagnostic_code='apply_apply_selection_no_longer_eligible')
        # Stop-dependent/App-service paths require the outstanding real M27 lab.
        for path in selected:
            raw=path_bytes(path)
            if not app and (not raw.startswith(b'homeassistant/') or b'.storage' in raw.split(b'/') and not storage):
                raise GitFailure('Core-stop/App-service Apply is unqualified and disabled', diagnostic_code='apply_core_stop_app_service_apply_is_unqualified_and_disabled')
            if not storage and not app and service_policy['restart'] and not path.endswith(('.yaml','.yml')):raise GitFailure('Core restart is qualified only for ordinary reviewed YAML Apply', diagnostic_code='apply_core_restart_is_qualified_only_for_ordinary_reviewed_yaml_apply')
        tree=self.w._tree(prepared['source']);patches=[];patch_paths=[];attributes=[];parent_targets={};target_bytes=0
        file_metadata_required=False
        if storage:
            for path in selected:storage_file_policy(path)
        current=self._capture(selected)
        for path in sorted(selected):
            row=rows[path];target=row['metadata']['before']
            if storage and path_bytes(path) in tree and tree[path_bytes(path)][0] not in (b'100644',b'100755'):raise GitFailure('Storage source must be a regular-file blob', diagnostic_code='apply_storage_source_must_be_a_regular_file_blob')
            creation=current[path] is None and path.encode() in tree
            if creation and target is None:raise GitFailure('Same-source creation metadata unavailable; Apply withheld', diagnostic_code='apply_same_source_creation_metadata_unavailable_apply_withheld')
            file_metadata_required=file_metadata_required or creation
            for parent in row['parents']:
                parent_targets[parent['path']]=parent['before']
            options=PATCH_DIFF_OPTIONS
            patch=(self.w.git._raw(('diff','-R')+options+(prepared['source'],'--',path),patch_io_limit=PATCH_STREAM_LIMIT) if path.encode() in tree else self.w.git._raw(('-C',str(self.w.git.root),'diff','--no-index','-R')+options+('--','/dev/null',path),allowed_returncodes=(0,1),patch_io_limit=PATCH_STREAM_LIMIT))
            encrypted_target = path in self.w.encryption.policy(prepared['source'], tree).files
            target_raw = self.w.encryption.read(prepared['source'], path, tree) if path.encode() in tree else None
            if encrypted_target:
                self.w.encryption.require()
                if target_raw is not None and (path.endswith(('.yaml', '.yml', '.json')) or path.startswith('homeassistant/.storage/')):
                    from native_candidate import syntax
                    syntax(path, target_raw.decode('utf8', 'strict'))
                patch = logical_patch(self.w, path, current[path]['raw'] if current[path] else None, target_raw)
            if path in candidate_values:
                candidate = candidate_values[path]
                patch = candidate_patch(self.w, path, candidate['snapshot']['H'].encode(), candidate['raw'], int(target['mode'], 8) if target else 0o644, before_exists=candidate['snapshot']['H_exists'])
            if path.encode() in tree:
                size=len(target_raw) if encrypted_target else int(self.w.git._raw(('cat-file','-s',tree[path.encode()][1].decode())).strip())
                if path in candidate_values:
                    size = len(candidate_values[path]['raw'])
                target_bytes+=size
                if size>BLOB_LIMIT or target_bytes>TOTAL_CAPTURE_LIMIT:raise GitFailure('Apply target byte budget exceeded', diagnostic_code='apply_apply_target_byte_budget_exceeded')
            patches.append(patch)
            if patch:patch_paths.append(path)
            if sum(map(len,patches))>PATCH_STREAM_LIMIT:raise GitFailure('Aggregate raw Apply patch exceeds response budget',diagnostic_code='response_budget',diagnostic_context={'resource':'batch_bytes','limit':PATCH_STREAM_LIMIT})
            desired={key:(int(target[key],8) if key=='mode' else target[key]) for key in ('uid','gid','mode')} if target else {}
            changes={key:dict(before=current[path][key],after=value) for key,value in desired.items() if current[path] is not None and current[path][key]!=value}
            attributes.append(dict(path=path,current=self._attrs_only(current[path]),target=target,changes=changes,creation=creation,deletion=path.encode() not in tree))
        for path,row in directories.items():
            parent_targets[path]=row['before']
            for ancestor in row['ancestors']:parent_targets.setdefault(ancestor,None)
        parents=self._parent_states(parent_targets)
        parent_rows=[]
        for path,target in sorted(parent_targets.items()):
            creation=parents[path] is None
            if creation and target is None:raise GitFailure('Same-source required parent metadata unavailable; Apply withheld', diagnostic_code='apply_same_source_required_parent_metadata_unavailable_apply_withheld')
            desired={key:(int(target[key],8) if key=='mode' else target[key]) for key in ('uid','gid','mode')} if target else {}
            changes={key:dict(before=parents[path][key],after=value) for key,value in desired.items() if parents[path] is not None and parents[path][key]!=value}
            if not creation and path not in directories:changes={};target=None
            # Ancestors outside the private tree bind the operation but are never mutation targets.
            if storage and path!='homeassistant/.storage' and not path.startswith('homeassistant/.storage/'):
                if creation:raise GitFailure('Storage mount ancestor must already exist', diagnostic_code='apply_storage_mount_ancestor_must_already_exist')
                target=None;changes={}
            parent_rows.append(dict(path=path,current=self._attrs_only(parents[path]),target=target,changes=changes,creation=creation,selected_metadata=path in directories))
        patch=b''.join(patches)
        if len(patch)>PATCH_STREAM_LIMIT: raise GitFailure('Raw Apply patch exceeds response budget',diagnostic_code='response_budget',diagnostic_context={'resource':'file_bytes','limit':PATCH_STREAM_LIMIT})
        if patch:
            numstat=self.w.git._raw(('-C',str(self.w.git.root),'apply','--numstat','-z','--binary','-'),input_bytes=patch,patch_io_limit=PATCH_STREAM_LIMIT)
            if not numstat.endswith(b'\0'):raise GitFailure('Malformed Git patch path evidence', diagnostic_code='apply_malformed_git_patch_path_evidence')
            actual=[]
            for row in numstat[:-1].split(b'\0'):
                fields=row.split(b'\t',2)
                if len(fields)!=3 or any(value!=b'-' and not value.isdigit() for value in fields[:2]):raise GitFailure('Malformed Git patch path evidence', diagnostic_code='apply_malformed_git_patch_path_evidence')
                actual.append(path_bytes(fields[2]).decode('utf8','strict'))
            if sorted(actual)!=sorted(patch_paths):raise GitFailure('Git patch paths differ from exact selected paths', diagnostic_code='apply_git_patch_paths_differ_from_exact_selected_paths')
        self._check(patch)
        status,slug,backup_policy=backups.read_only_admission(ctx,ctx.load_options())
        self.w.save._source_fresh(ctx,prepared)
        if (self._binding(ctx)!=binding or self.w._prepared()!=prepared or self.w._read_file(self.w.data,b'selection.json').decode()!=scope_raw or hashlib.sha256(self.w._index()).hexdigest()!=index_digest or ctx.read_state()['operation_generation']!=generation):raise GitFailure('Apply binding/source/scope/index/generation changed during review', diagnostic_code='apply_apply_binding_source_scope_index_generation_changed_during_review')
        app_witness=app_service.witness(ctx,selected[0]) if app else None
        app_target_sha256=None
        if app:
            if any(row['creation'] or row['deletion'] for row in attributes) or any(row['creation'] for row in parent_rows):raise GitFailure('App Apply requires one existing file and existing parents', diagnostic_code='apply_app_apply_requires_one_existing_file_and_existing_parents')
            raw=current[selected[0]]['raw']
            try:raw.decode('utf8')
            except UnicodeError:raise GitFailure('App Apply currently requires a bounded UTF-8 text file', diagnostic_code='apply_app_apply_currently_requires_a_bounded_utf_8_text_file')
            if b'\0' in raw:raise GitFailure('App Apply currently requires a text file', diagnostic_code='apply_app_apply_currently_requires_a_text_file')
            target_raw=self.w.encryption.read(prepared['source'], selected[0], tree)
            try:target_raw.decode('utf8')
            except UnicodeError:raise GitFailure('App source must be UTF-8 text', diagnostic_code='apply_app_source_must_be_utf_8_text')
            if b'\0' in target_raw:raise GitFailure('App source must be text', diagnostic_code='apply_app_source_must_be_text')
            app_target_sha256=hashlib.sha256(target_raw).hexdigest()
            if self._capture(selected)!=current or self._parent_states(parents)!=parents:raise GitFailure('App Review input changed', diagnostic_code='apply_app_review_input_changed')
            for row in parent_rows:row.update(target=None,changes={})
        if display is not None:
            digests = {path: hashlib.sha256(raw).hexdigest() for path, raw in zip(sorted(selected), patches)}
            for path in selected:
                proof = file_proof(display, path) if path in candidate_values else display
                native_digest = proof['evidence']['digests'][path] if path in candidate_values else digests[path]
                self.w.check_display_review(proof, [path], rows, {path: native_digest})
            if self.w.display_binding(ctx.load_options(), generation, version) != display['binding']:
                raise GitFailure('Preview is stale; run a fresh Preview.', diagnostic_code='apply_preview_is_stale_run_a_fresh_preview')
        if self.w.selected_directories(selected, list(directories))!=directories:raise GitFailure('Directory changed during Apply Review', diagnostic_code='apply_directory_changed_during_apply_review')
        record=dict(encryption_policy=self.w.encryption.recovery_policy(prepared['source'], selected, tree), encryption_binding=[self.w.encryption.session, self.w.encryption.generation], candidate_inputs={p:dict(identity=c['identity'],revision=c['revision'],sha256=c['sha256'],result_exists=c['result_exists'],snapshot=c['snapshot']) for p,c in candidate_values.items() if c['result_exists']},selected_directories=list(directories),directory_inputs={path:parents[path] for path in directories},app_service=app_witness,app_target_sha256=app_target_sha256,app_input=self._public_state(current) if app else None,app_ids={p:v['identity'] for p,v in current.items()} if app else None,app_parents=parents if app else None,storage=storage,storage_input=self._public_state(current) if storage else None,storage_ids={p:None if v is None else v['identity'] for p,v in current.items()} if storage else None,storage_parents=parents if storage else None,prepared=prepared,binding=binding,service_policy=service_policy,policy_target=policy_target,manifest_path=configuration.get('manifest_path','ha-ops.json'),paths=sorted(selected),patch=patch,
                    scope=scope_raw,index=index_digest,
                    attributes=attributes,target_bytes=target_bytes,parent_rows=parent_rows,file_metadata_required=file_metadata_required,parent_required=any(row['creation'] for row in parent_rows),backup_policy=backup_policy,backup_status=status,version=version,generation=generation,nonce=secrets.token_urlsafe(32))
        if storage:self._storage_projection(record,current,patch)
        payload = dict(candidate_noops=[p for p,c in candidate_values.items() if not c['result_exists'] or c['snapshot']['H_exists'] and c['raw']==c['snapshot']['H'].encode()],candidate_paths=list(candidate_values),review_id=record['nonce'],source=prepared['source'],selected_directories=list(directories),paths=record['paths'],patch=patch.decode('utf8','replace'),attributes=attributes,parent_changes=parent_rows,file_metadata_required=file_metadata_required,parent_required=record['parent_required'],
                    app_service=app_witness['identity']['slug'] if app else None,storage=storage,service_policy=None if app else service_policy,backup_status=status,backup_warning=status in {'missing','stale'},backup_unavailable=status=='unavailable',message=('Stop App '+app_witness['identity']['slug']+', capture its exact selected-file recovery point, apply the reviewed patch, then Start once. Explicit Roll Back leaves the App stopped.' if app else 'Exact reviewed .storage patch. Selected bytes and identity must remain unchanged before and after Core Stop; any change requires new Review.' if storage else 'Exact live-to-Git patch. Existing unapproved attributes and compatible edits are preserved.'))
        if len(json.dumps(payload).encode()) > PATCH_RESULT_LIMIT:
            raise GitFailure('Encoded Apply Review exceeds response budget',diagnostic_code='response_budget',diagnostic_context={'resource':'review_bytes','limit':PATCH_RESULT_LIMIT})
        # Encoding and the version callback may yield to invalidation. Retain
        # authority only after their work and the final local epoch witness.
        current_version=ctx.addon_version()
        if epoch!=self.epoch or version!=current_version:raise GitFailure('Apply review expired', diagnostic_code='apply_apply_review_expired')
        self.reviewed=record
        return payload

    def _mkdir_owned(self,ctx,record,path,recovery=False,expected_parents=None):
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        self._guard(ctx,record,recovery)
        with directory_at(self.w.git.root,parent) as fd:
            self._guard(ctx,record,recovery)
            if expected_parents is not None:self._expect_parents(expected_parents)
            if record.get('storage') and not recovery:
                self._core_boundary(ctx,record,'stopped',check=lambda:self._strict_check(record))
            if recovery and record.get('rollback_disposition'):
                self._core_boundary(ctx,record,record['rollback_disposition'],True,lambda:self._expect_parents(expected_parents or {}))
            self._begin_encrypted_effect(ctx, record, recovery)
            os.mkdir(leaf,0o700,dir_fd=fd)  # expected absence, no adoption
            # Establish the actual successful creation identity BEFORE any wait.
            value=self._parent_states([path])[path]
        key='rollback_parents' if recovery else 'created_parents'
        record.setdefault(key,{})[path]=value['identity']
        if not recovery:record.setdefault('created_parent_states',{})[path]=self._attrs_only(value)
        self._advance_parent(path,value)
        self._guard(ctx,record,recovery)
        self._expect_parents({path:value})
        self._phase(ctx,record,record['phase'],recovery)
        return value

    def _create_apply_parents(self,ctx,record):
        expected=dict(record['parent_manifest'])
        for row in sorted(record['parent_rows'],key=lambda row:row['path'].count('/')):
            if row['creation']:expected[row['path']]=self._mkdir_owned(ctx,record,row['path'],expected_parents=expected)

    def _known_parents(self, record):
        known=dict(record['parent_manifest'])
        known.update({p:dict(v,identity=record['created_parents'][p]) for p,v in record.get('created_parent_states',{}).items()})
        known.update(record.get('parent_output',{}))
        for path in record.get('removed_parents',[]):known[path]=None
        return known

    def _parent_attrs(self,ctx,record,path,attrs,recovery=False,expected=None):
        self._guard(ctx,record,recovery)
        if expected is None:expected=self._parent_states([path])[path]
        with directory_at(self.w.git.root,path_bytes(path)) as fd:
            def check():
                if record.get('storage') and not recovery:
                    self._core_boundary(ctx,record,'stopped',False,lambda:self._strict_check(record))
                elif recovery and record.get('rollback_disposition'):
                    self._core_boundary(ctx,record,record['rollback_disposition'],True,lambda:self._expect_parents({path:expected}))
                else:self._guard(ctx,record,recovery);self._expect_parents({path:expected})
                if record.get('selected_directories'):
                    self._expect_parents(self._known_parents(record))
                info=os.fstat(fd)
                if [info.st_dev,info.st_ino]!=expected['identity']:raise GitFailure('Parent descriptor identity changed', diagnostic_code='apply_parent_descriptor_identity_changed')
                if record.get('selected_directories'):
                    ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record.get('recovery_generation',record['generation']) if recovery else record['generation'])
            def publish(outputs=None, value=None):
                if not record.get('selected_directories'):return
                if outputs is not None:
                    record['parent_pending']=dict(path=path, identity=expected['identity'], outputs=outputs)
                if value is not None:
                    record.setdefault('parent_output', {})[path]=dict(value)
                    record.pop('parent_pending',None)
                self._persist(ctx, record['operation_id'],record['generation'],record,record.get('recovery_generation',record['generation']))
            def readback(allowed):
                info=os.fstat(fd)
                value=dict(uid=info.st_uid,gid=info.st_gid,mode=stat.S_IMODE(info.st_mode),identity=[info.st_dev,info.st_ino])
                if value['identity']!=expected['identity'] or self._attrs_only(value) not in allowed:
                    raise GitFailure('Unrecognized directory attribute output; recovery remains fenced', diagnostic_code='apply_unrecognized_directory_attribute_output_recovery_remains_fenced')
                return value
            check()
            allowed=[dict(uid=attrs['uid'],gid=attrs['gid'],mode=mode) for mode in {expected['mode'],expected['mode'] & ~0o6000}]
            publish(allowed)
            check();os.fchown(fd,attrs['uid'],attrs['gid'])
            expected=readback(allowed)
            self._advance_parent(path,expected);publish(value=expected)
            allowed=[dict(uid=expected['uid'],gid=expected['gid'],mode=mode) for mode in {attrs['mode'],attrs['mode'] & ~0o6000}]
            publish(allowed)
            check();os.fchmod(fd,attrs['mode'])
            expected=readback(allowed);self._advance_parent(path,expected);publish(value=expected);check()
            if expected['mode']!=attrs['mode']:raise GitFailure('Exact parent mode is unsupported by this filesystem/runtime', diagnostic_code='apply_exact_parent_mode_is_unsupported_by_this_filesystem_runtime')
            return expected

    def _install_apply_parents(self,ctx,record,parents):
        for row in sorted(record['parent_rows'],key=lambda row:-row['path'].count('/')):
            if record.get('storage') and self.strict and self.strict['parents'][row['path']] is None:continue
            if not row['creation'] and not (row.get('selected_metadata') and row['changes'] or record.get('write_policy')=='restore' and record['parents_ack'] and row['changes']):continue
            if row['creation']:
                if self._parent_states([row['path']])[row['path']]['identity']!=record['created_parents'].get(row['path']):raise GitFailure('Unknown created parent identity', diagnostic_code='apply_unknown_created_parent_identity')
                attrs={key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')}
            else:
                attrs=self._attrs_only(parents[row['path']]);attrs.update({key:change['after'] for key,change in row['changes'].items()})
            expected=(dict(record['created_parent_states'][row['path']],identity=record['created_parents'][row['path']]) if row['creation'] else parents[row['path']])
            self._parent_attrs(ctx,record,row['path'],attrs,expected=expected)

    def _reload_after_validation(self,ctx,record,recovery=False,check=None):
        paths=record['paths']
        if any(path.startswith('homeassistant/themes/') for path in paths):
            if recovery:self._core_boundary(ctx,record,'running',True,check)
            ctx.core_reload_themes();self._guard(ctx,record,recovery)
        if record['service_policy']['rollback_reload_yaml' if recovery else 'reload_yaml'] and any(not path.startswith('homeassistant/themes/') and (path.endswith(('.yaml','.yml')) or path.split('/')[1] in policies.HOMEASSISTANT_EXPORT_DIRS) for path in paths):
            if recovery:self._core_boundary(ctx,record,'running',True,check)
            ctx.core_reload_yaml();self._guard(ctx,record,recovery)

    def _expect_output(self,record):
        captured=self._capture(record['paths'])
        if (self._public_state(captured)!=record.get('output')
                or {path:None if value is None else value['identity'] for path,value in captured.items()}!=record.get('output_ids')
                or self._parent_states(record.get('parent_output',{}))!=record.get('parent_output')):
            raise GitFailure('Selected output or parent changed after validation; recovery retained', diagnostic_code='apply_selected_output_or_parent_changed_after_validation_recovery_retained')

    def _boundary_inputs(self,ctx,record,recovery=False):
        """Local bytes bridge a completed Git guard across a Core observation.

        Git qualifies ref/index semantics; these bounded descriptor reads only
        detect authority drift during that observation, without another Git wait.
        """
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        owner=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)
        if owner.get('phase')!=('recovery_required' if recovery else 'dispatching'):raise GitFailure('Apply phase changed at lifecycle boundary', diagnostic_code='apply_apply_phase_changed_at_lifecycle_boundary')
        names=['config','packed-refs','refs/remotes/origin/'+record['prepared']['branch']]
        if record.get('ref_owned'):names.append(record['ref'])
        refs=tuple((name,self.w._read_file(self.w.git.git_dir,path_bytes(name),missing=True)) for name in names)
        return (owner,self._binding(ctx),self.w._read_file(self.w.data,b'prepared.json',missing=True),
                self.w._read_file(self.w.data,b'selection.json'),self.w._index_snapshot(),refs,
                json.dumps(ctx.load_options(),sort_keys=True),ctx.addon_version(),ctx.host_boot_id())

    def _core_boundary(self,ctx,record,expected,recovery=False,check=None,same_boot=False,storage_stop=False):
        before=self._boundary_inputs(ctx,record,recovery)
        self._guard(ctx,record,recovery)
        if self._boundary_inputs(ctx,record,recovery)!=before:raise GitFailure('Apply authority changed during final lifecycle guard', diagnostic_code='apply_apply_authority_changed_during_final_lifecycle_guard')
        if check:check()
        # Retain the Core/jobs observation and refresh Core after the blocking
        # jobs read. Neither a stale stopped result nor already-observed job debt
        # can authorize the effect. All following checks are local.
        observe=ctx.storage_core_stop_disposition if storage_stop else ctx.core_disposition
        if record.get('storage'):
            first=observe()
            if (expected=='unavailable' and first=='running') or (expected!='unavailable' and first!=expected):
                raise GitFailure('Core disposition changed at lifecycle boundary; recovery retained', diagnostic_code='apply_core_disposition_changed_at_lifecycle_boundary_recovery_retained')
            if getattr(ctx,'storage_lifecycle_remote_inflight',ctx.lifecycle_remote_inflight)():raise GitFailure('A Core lifecycle job is in flight or unknown; storage effects are fenced', diagnostic_code='apply_a_core_lifecycle_job_is_in_flight_or_unknown_storage_effects_are_fenced')
        disposition=observe()
        if self._boundary_inputs(ctx,record,recovery)!=before:raise GitFailure('Apply authority changed during final Core observation', diagnostic_code='apply_apply_authority_changed_during_final_core_observation')
        if check:check()
        if (record.get('storage_tree') or {}).get('ready'):StorageTree(ctx,record).baseline()
        if record.get('storage'):
            channel=getattr(ctx,'direct_channel',None)
            worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
            if (channel is None or getattr(self,'storage_channel',())[:2]!=(record['operation_id'],worker) or self.storage_channel[2] is not channel
                    or ctx.host_boot_id()!=record.get('storage_command_boot_id')):raise GitFailure('Storage command boot or recovery channel changed', diagnostic_code='apply_storage_command_boot_or_recovery_channel_changed')
            channel.storage_ready()
            if getattr(ctx,'direct_channel',None) is not channel:raise GitFailure('Protected recovery channel changed', diagnostic_code='apply_protected_recovery_channel_changed')
        if self._boundary_inputs(ctx,record,recovery)!=before:raise GitFailure('Apply authority changed during final local readback', diagnostic_code='apply_apply_authority_changed_during_final_local_readback')
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        if ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)!=before[0]:raise GitFailure('Apply owner changed after final selected readback', diagnostic_code='apply_apply_owner_changed_after_final_selected_readback')
        if same_boot and before[-1]!=(record.get('lifecycle') or {}).get('boot_id'):raise GitFailure('Host boot changed at lifecycle boundary', diagnostic_code='apply_host_boot_changed_at_lifecycle_boundary')
        if (expected=='unavailable' and disposition=='running') or (expected!='unavailable' and disposition!=expected):
            raise GitFailure('Core disposition changed at final lifecycle boundary; recovery retained', diagnostic_code='apply_core_disposition_changed_at_final_lifecycle_boundary_recovery_retained')
        # No subprocess or Supervisor wait follows this observation before the
        # requested effect/publication. The atomic store still checks ownership.
        return disposition

    def _restart(self,ctx,record):
        self._guard(ctx,record);self._expect_output(record)
        if ctx.core_disposition()!='running':raise GitFailure('Core readiness changed after validation; restart not sent', diagnostic_code='apply_core_readiness_changed_after_validation_restart_not_sent')
        self._guard(ctx,record);self._expect_output(record)
        boot=ctx.host_boot_id()
        if not valid_boot_id(boot):raise GitFailure('Host boot identity unavailable; restart not sent', diagnostic_code='apply_host_boot_identity_unavailable_restart_not_sent')
        now=datetime.now(timezone.utc)
        record['lifecycle']=dict(outcome='unknown',dispatch_at=now.isoformat(),deadline=now.timestamp()+300,boot_id=boot,
                                 monotonic=time.monotonic(),worker_token=ctx.lifecycle_worker_token,configuration_verified=False,restart_count_verified=False)
        # An intent is durable before the only request. Unknown never authorizes replay.
        try:
            self._phase(ctx,record,'restart_intent')
            self._expect_output(record)
            ctx.log('Reviewed configuration validated. Sending one Core restart; recovery is retained until readiness is verified.')
            if ctx.host_boot_id()!=boot:raise GitFailure('Host boot changed before restart dispatch', diagnostic_code='apply_host_boot_changed_before_restart_dispatch')
            self._core_boundary(ctx,record,'running',check=lambda:self._expect_output(record),same_boot=True)
        except Exception:
            # This live worker knows it has not entered the request adapter.
            # Failure to preserve that fact remains conservatively unknown.
            try:self._record_lifecycle_outcome(ctx,record,'never_sent',None)
            except Exception:pass
            raise
        try:ctx.core_restart()
        except supervisor.CoreRestartReturnedError as error:
            self._record_lifecycle_outcome(ctx,record,'returned_error',error.status)
            raise
        self._record_lifecycle_outcome(ctx,record,'returned_success',200)
        self._guard(ctx,record);self._expect_output(record)
        self._phase(ctx,record,'observing_core')
        self._core_boundary(ctx,record,'running',check=lambda:self._expect_output(record))

    def _record_lifecycle_outcome(self,ctx,record,outcome,status):
        operation=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record['generation'])
        evidence=operation.get('evidence') or {}
        if evidence.get('phase')!=record['phase'] or evidence.get('lifecycle')!=record.get('lifecycle'):raise GitFailure('Lifecycle owner changed before recording returned response', diagnostic_code='apply_lifecycle_owner_changed_before_recording_returned_response')
        record['lifecycle'].update(outcome=outcome,http_status=status)
        self._persist(ctx, record['operation_id'],record['generation'],record,record['generation'])

    def _unsettled_restart(self,record):
        return bool(record.get('lifecycle') and record['lifecycle'].get('outcome') not in {'returned_success','returned_error','never_sent'})

    def _snapshot(self, ctx, record, current, parents):
        g=self.w.git;entries=[];manifest={}
        for number,(path,value) in enumerate(sorted(current.items())):
            self._guard(ctx,record)
            if value is None:
                manifest[path]=None
                continue
            encryption = record.get('encryption_policy', {}).get(path)
            stored = value['raw']
            if encryption:
                stored = self.w.encryption.store.age.encrypt(stored, encryption['recipient'], lambda: self._guard(ctx, record))
            self._guard(ctx, record)
            bounds = {'ciphertext_io_limit': CIPHERTEXT_LIMIT} if encryption else {'blob_io_limit': BLOB_LIMIT}
            oid=g._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=stored,**bounds).strip().decode()
            self._guard(ctx,record)
            key='file-'+str(number)
            entries.append('100644 blob '+oid+'\t'+key+'\n')
            manifest[path]=dict(blob=oid,uid=value['uid'],gid=value['gid'],mode=value['mode'],identity=value['identity'])
            if encryption:
                manifest[path]['encryption'] = encryption
        raw=json.dumps(manifest,sort_keys=True).encode()
        oid=g._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=raw).strip().decode();self._guard(ctx,record)
        entries.append('100644 blob '+oid+'\tmanifest.json\n')
        parent_raw=json.dumps(parents,sort_keys=True).encode()
        parent_oid=g._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=parent_raw).strip().decode();self._guard(ctx,record)
        entries.append('100644 blob '+parent_oid+'\tparents.json\n')
        tree=g._raw(('mktree',),input_bytes=''.join(entries).encode()).strip().decode();self._guard(ctx,record)
        commit=g._raw(('-c','user.name=HA Ops','-c','user.email=ha-ops@localhost','commit-tree',tree,'-m','Native Apply recovery '+record['operation_id'])).strip().decode();self._guard(ctx,record)
        ref='refs/ha-ops/native-apply/'+record['operation_id']
        g._raw(('update-ref',ref,commit,'0'*40));self._guard(ctx,record)
        if g._raw(('rev-parse',ref)).strip().decode()!=commit: raise GitFailure('Recovery ref ownership unverified', diagnostic_code='apply_recovery_ref_ownership_unverified')
        self._guard(ctx,record)
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents: raise GitFailure('Snapshot input changed', diagnostic_code='apply_snapshot_input_changed')
        if g._raw(('show',commit+':manifest.json')) != raw: raise GitFailure('Snapshot manifest readback mismatch', diagnostic_code='apply_snapshot_manifest_readback_mismatch')
        self._guard(ctx,record)
        if g._raw(('show',commit+':parents.json'))!=parent_raw:raise GitFailure('Parent snapshot readback mismatch', diagnostic_code='apply_parent_snapshot_readback_mismatch')
        self._guard(ctx,record)
        for path,value in current.items():
            if value is None:continue
            if self._preimage(ctx, record, path, manifest[path], recovery=False)!=value['raw']:raise GitFailure('Snapshot raw blob readback mismatch', diagnostic_code='apply_snapshot_raw_blob_readback_mismatch')
            self._guard(ctx,record)
        record.update(snapshot=commit,ref=ref,manifest=manifest,parent_manifest=parents,ref_owned=True)
        self._phase(ctx,record,'ready')

    def execute(self, ctx, payload, command_id):
        try:
            paths = (self.reviewed or {}).get('paths', [])
            if 'homeassistant/.storage/core.config_entries' in paths:
                from native_encryption import operation_scope
                generation = ctx.read_state()['operation_generation']
                def owner():
                    ctx.operation_store.native_apply_ownership(command_id, generation, generation)
                with operation_scope(paths, owner):
                    return self._execute(ctx, payload, command_id)
            return self._execute(ctx, payload, command_id)
        finally:
            self.strict = None

    def _app_guard(self,ctx,record,recovery=False):
        saved=record['app_service'];parents=record['app_parents']
        self._expect_parents(parents)
        lifecycle=record.get('app_lifecycle') or {}
        if not lifecycle:return
        stop=lifecycle.get('stop') or {};start=lifecycle.get('start') or {}
        if stop.get('outcome')!='returned_success':
            if recovery:raise GitFailure('App Stop outcome is not settled; preserve recovery', diagnostic_code='apply_app_stop_outcome_is_not_settled_preserve_recovery')
            return
        if recovery and start.get('outcome') not in (None,'never_sent','returned_error','returned_success'):raise GitFailure('App Start outcome remains unknown; no rollback', diagnostic_code='apply_app_start_outcome_remains_unknown_no_rollback')
        before=self._boundary_inputs(ctx,record,recovery)
        observed=app_service.observe(ctx,saved,stopped=recovery or start.get('outcome')!='returned_success')
        if not recovery and start.get('outcome')=='returned_success':
            if start.get('container_id') not in (None,observed):raise GitFailure('Started App container changed during verification', diagnostic_code='apply_started_app_container_changed_during_verification')
            start['container_id']=observed
        if self._boundary_inputs(ctx,record,recovery)!=before:raise GitFailure('App authority changed during observation', diagnostic_code='apply_app_authority_changed_during_observation')
        self._expect_parents(parents);self._strict_check(record)

    def _app_readback(self,record):
        current=self._capture(record['paths'])
        if self._public_state(current)!=record['app_input'] or {p:v['identity'] if v else None for p,v in current.items()}!=record['app_ids']:raise GitFailure('App selected file changed; new Review required', diagnostic_code='apply_app_selected_file_changed_new_review_required')
        self._expect_parents(record['app_parents'])
        return current

    def _app_action(self,ctx,record,action):
        lifecycle=record.setdefault('app_lifecycle',{})
        if action in lifecycle:raise GitFailure('App lifecycle request already consumed', diagnostic_code='apply_app_lifecycle_request_already_consumed')
        lifecycle[action]={'outcome':'unknown'}
        self._phase(ctx,record,'app_service_'+action+'_intent')
        try:
            self._guard(ctx,record)
            if action=='stop':
                before=self._boundary_inputs(ctx,record)
                if app_service.witness(ctx,record['paths'][0])!=record['app_service']:raise GitFailure('App binding changed before Stop', diagnostic_code='apply_app_binding_changed_before_stop')
                if self._boundary_inputs(ctx,record)!=before:raise GitFailure('App authority changed before Stop', diagnostic_code='apply_app_authority_changed_before_stop')
                self._app_readback(record)
                self._warn_live_write(ctx, record)
                self._app_readback(record)
        except Exception:
            lifecycle[action]['outcome']='never_sent'
            self._persist(ctx, record['operation_id'],record['generation'],record,record['generation'])
            raise
        self._begin_encrypted_effect(ctx, record)
        status,value=supervisor.observe_supervisor('POST','/addons/'+record['app_service']['identity']['slug']+'/'+action,run_command=lambda command:ctx.run_command(command,timeout=185),max_time=180)
        if status==200 and isinstance(value,dict) and value.get('result')=='ok':outcome='returned_success'
        elif 400<=status<=599 and isinstance(value,dict) and value.get('result')=='error' and isinstance(value.get('error_key'),str) and value['error_key']:outcome='returned_error'
        else:raise GitFailure('App lifecycle outcome unknown; no automatic retry', diagnostic_code='apply_app_lifecycle_outcome_unknown_no_automatic_retry')
        lifecycle[action].update(outcome=outcome,http_status=status)
        self._persist(ctx, record['operation_id'],record['generation'],record,record['generation'])
        if outcome!='returned_success':raise GitFailure('App lifecycle returned an error; retain recovery', diagnostic_code='apply_app_lifecycle_returned_an_error_retain_recovery')

    def _execute_app(self,ctx,record,review,payload):
        current=self._app_readback(record);parents=dict(record['app_parents'])
        self.strict=dict(operation_id=record['operation_id'],current=current,parents=parents,record=record,ctx=ctx)
        record['reserve_bytes']=sum(len(v['raw']) for v in current.values())+record['target_bytes']
        self._admit_capacity(ctx,record,record['reserve_bytes']);self._app_readback(record)
        self._app_action(ctx,record,'stop');self._phase(ctx,record,'app_service_stopped')
        self._snapshot(ctx,record,current,parents)
        self._phase(ctx,record,'before_live_write');self._check(review['patch']);self._guard(ctx,record)
        if review['patch']:self.w.git._raw(('-C',str(self.w.git.root),'apply','--binary','-'),input_bytes=review['patch'],patch_io_limit=PATCH_STREAM_LIMIT)
        applied=self._capture(record['paths'])
        if any(v is None or hashlib.sha256(v['raw']).hexdigest()!=record['app_target_sha256'] for v in applied.values()):raise GitFailure('App output differs from the exact reviewed source; preserve recovery', diagnostic_code='apply_app_output_differs_from_the_exact_reviewed_source_preserve_recovery')
        self.strict['current']=applied;self._remember_expected()
        for row in record['attributes']:
            attrs=self._attrs_only(current[row['path']])
            if payload['metadata_ack']:attrs.update({key:change['after'] for key,change in row['changes'].items()})
            self._attrs(row['path'],attrs,lambda:self._guard(ctx,record),expected=self.strict['current'][row['path']])
        self._check(review['patch'],True);self._guard(ctx,record);self._remember_expected()
        self._phase(ctx,record,'app_service_before_start')
        self._app_action(ctx,record,'start');self._guard(ctx,record);self._expect_output(record)
        self._app_complete(ctx,record,'Reviewed App file applied; App started with verified bind',False)
        return dict(message='Reviewed App file applied; App started with verified bind',applied=True)

    def _app_complete(self,ctx,record,message,recovery):
        self._guard(ctx,record,recovery)
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        proof=dict(ok=True,message=message,app_lifecycle=record['app_lifecycle'],snapshot=record['snapshot'],recovery_ref=record['ref'])
        if record.get('live_write_warning'):proof['live_write_warning']=record['live_write_warning']
        ctx.operation_store.complete_native_apply_operation(record['operation_id'],record['generation'],proof,worker)
        # Keep the exact recovery ref reachable; no extra index or automatic cleanup.

    def _resolve_app(self,ctx,record):
        self._app_guard(ctx,record,True)
        current,before,parents,captured=self._recovery_inputs(ctx,record)
        self.strict=dict(operation_id=record['operation_id'],current=captured,parents=parents,record=record,ctx=ctx)
        try:
            self._phase(ctx,record,'rolling_back',True)
            for path,entry in record['manifest'].items():
                if current[path]==before[path]:continue
                raw=self._preimage(ctx, record, path, entry)
                self._guard(ctx,record,True)
                observed=self._install_raw(ctx,record,path,raw,entry,parents,captured[path],True)
                record.setdefault('restored_files',{})[path]=observed['identity']
                self._phase(ctx,record,'rolling_back',True)
            self._guard(ctx,record,True)
            if self._public_state(self._capture(record['paths']))!=before:raise GitFailure('App rollback readback changed', diagnostic_code='apply_app_rollback_readback_changed')
            self._app_complete(ctx,record,'App file restored exactly; App remains stopped',True)
            return dict(message='App file restored exactly; App remains stopped',rolled_back=True)
        finally:self.strict=None

    def _storage_readback(self,record):
        current=self._capture(record['paths'])
        if (self._public_state(current)!=record['storage_input'] or {p:None if v is None else v['identity'] for p,v in current.items()}!=record['storage_ids']
                or self._parent_states(record['storage_parents'])!=record['storage_parents']):
            raise GitFailure('Selected .storage input changed; requires new Review', diagnostic_code='review_input_changed')
        return current

    def _storage_projection(self,record,current,patch):
        with tempfile.TemporaryDirectory(prefix='storage-candidate-',dir=self.w.data) as directory:
            scratch=Path(directory)
            for path,value in current.items():
                storage_file_policy(path, b'' if value is None else value['raw'][:16])
                if value is None:continue
                target=scratch/path;target.parent.mkdir(parents=True,exist_ok=True,mode=0o700);target.write_bytes(value['raw'])
            if patch:self.w.git._raw(('-C',directory,'apply','--binary','-'),framed=False,input_bytes=patch,discovery_ceiling=str(scratch.parent),patch_io_limit=PATCH_STREAM_LIMIT)
            candidate={};total=0
            for path in record['paths']:
                target=scratch/path
                try:info=target.lstat()
                except FileNotFoundError:candidate[path]=None;continue
                if not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or info.st_size>BLOB_LIMIT:raise GitFailure('Invalid bounded Git candidate output', diagnostic_code='apply_invalid_bounded_git_candidate_output')
                raw=target.read_bytes();total+=len(raw)
                if len(raw)>BLOB_LIMIT or total>TOTAL_CAPTURE_LIMIT:raise GitFailure('Git candidate byte budget exceeded', diagnostic_code='apply_git_candidate_byte_budget_exceeded')
                storage_file_policy(path,raw[:16])
                candidate[path]=hashlib.sha256(raw).hexdigest()
            if (scratch/'.git').exists() or (scratch/'index').exists():raise GitFailure('Invalid Git candidate scratch', diagnostic_code='apply_invalid_git_candidate_scratch')
            return candidate

    def _storage_projected_output(self,record,candidate):
        current=self._capture(record['paths'])
        actual={path:None if value is None else hashlib.sha256(value['raw']).hexdigest() for path,value in current.items()}
        if actual!=candidate:raise GitFailure('Actual .storage outputs differ from reviewed Git candidate', diagnostic_code='apply_actual_storage_outputs_differ_from_reviewed_git_candidate')
        return current

    def _storage_anchor_readback(self,expected):
        with directory_at(self.w.git.root,b'homeassistant/.storage') as directory:
            info=os.stat(expected['name'],dir_fd=directory,follow_symlinks=False)
            if (not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or info.st_size!=0
                    or [info.st_dev,info.st_ino]!=expected['identity'] or stat.S_IMODE(info.st_mode)!=0o600
                    or [info.st_uid,info.st_gid]!=expected['owner']):raise GitFailure('Storage anchor changed; preserve recovery', diagnostic_code='apply_storage_anchor_changed_preserve_recovery')

    def _storage_anchor(self,ctx,record,remove=False):
        # Git prunes empty directories on deletion. Keep the exchange root present
        # through every interruption, including an all-selected deletion patch.
        if not any(row['deletion'] for row in record['attributes']):return
        name='.ha-ops-recovery-apply-'+record['operation_id']
        if len(name)>128 or any(c not in 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_' for c in record['operation_id']):raise GitFailure('Invalid storage anchor owner', diagnostic_code='apply_invalid_storage_anchor_owner')
        self._core_boundary(ctx,record,'stopped',check=lambda:self._strict_check(record))
        with directory_at(self.w.git.root,b'homeassistant/.storage') as directory:
            if remove:
                expected=record.get('storage_anchor')
                info=os.stat(name,dir_fd=directory,follow_symlinks=False)
                if (not expected or not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or info.st_size!=0
                        or [info.st_dev,info.st_ino]!=expected['identity'] or stat.S_IMODE(info.st_mode)!=0o600
                        or [info.st_uid,info.st_gid]!=expected['owner']):raise GitFailure('Storage anchor changed; preserve recovery', diagnostic_code='apply_storage_anchor_changed_preserve_recovery')
                os.unlink(name,dir_fd=directory)
                record['storage_anchor']['removed']=True
            else:
                fd=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=directory)
                try:
                    info=os.fstat(fd)
                    record['storage_anchor']=dict(name=name,identity=[info.st_dev,info.st_ino],owner=[info.st_uid,info.st_gid])
                finally:os.close(fd)
        self._phase(ctx,record,record['phase'])

    def _storage_bind(self,ctx,record,recovery=False):
        boot=ctx.host_boot_id();channel=getattr(ctx,'direct_channel',None)
        if not valid_boot_id(boot) or channel is None:raise GitFailure('Protected recovery channel and host boot required', diagnostic_code='apply_protected_recovery_channel_and_host_boot_required')
        channel.storage_ready()
        if ctx.host_boot_id()!=boot or getattr(ctx,'direct_channel',None) is not channel:raise GitFailure('Storage command authority changed', diagnostic_code='apply_storage_command_authority_changed')
        record['storage_command_boot_id']=boot
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        self.storage_channel=(record['operation_id'],worker,channel)

    def _await_user_confirmation(self,ctx,record,recovery=False):
        self._core_boundary(ctx,record,'running',recovery)
        if self._storage_uncertain(ctx,record):raise GitFailure('Unknown lifecycle cannot enter manual confirmation', diagnostic_code='apply_unknown_lifecycle_cannot_enter_manual_confirmation')
        start=max(((record.get('storage_lifecycle') or {}).get('start') or {},self._storage_latest(record,'recovery_start')),key=lambda row:row.get('sequence',0))
        if start.get('outcome')!='returned_success':raise GitFailure('Successful Start and Core readiness required', diagnostic_code='apply_successful_start_and_core_readiness_required')
        owner=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record.get('recovery_generation',record['generation']) if recovery else record['generation'])
        if (owner.get('evidence') or {}).get('storage_lifecycle')!=record['storage_lifecycle']:raise GitFailure('Storage lifecycle changed before user-check publication', diagnostic_code='apply_storage_lifecycle_changed_before_user_check_publication')
        record['storage_lifecycle']['configuration_verified']=True
        record['storage_user_check']=dict(confirmation_id=secrets.token_urlsafe(24),start_sequence=start['sequence'],ready_at=datetime.now(timezone.utc).isoformat(),
            boot_id=ctx.host_boot_id(),rolled_back=bool(record.get('storage_restored')))
        self._phase(ctx,record,'storage_awaiting_confirmation',recovery)
        # The existing command journal settles transport, while its operation
        # retains the Snapshot and requires a fresh explicit user decision.
        ctx.update_command(record['operation_id'],'terminal',dict(ok=True,awaiting_user_confirmation=True,
            message='Core is ready. Check your changes, then Confirm Changes to discard the Snapshot.'))

    def _complete_user_confirmation(self,ctx,record,command_id,message,final_guard,proof=None):
        final_guard()
        confirmation=dict(command_id=command_id,generation=record['recovery_generation'],
            operation_id=record['operation_id'],at=datetime.now(timezone.utc).isoformat())
        if proof is not None:
            proof=dict(proof,user_confirmation=confirmation)
            return self._storage_terminal(ctx,record,proof,record['recovery_generation'])
        record['user_confirmation']=confirmation
        self._finish(ctx,record,message,True)
        return dict(message=message)

    def _storage_accept(self,ctx,record,confirmed,command_id,confirmation_id):
        if confirmed is not True:raise GitFailure('Explicit confirmation that changes were checked is required', diagnostic_code='apply_explicit_confirmation_that_changes_were_checked_is_required')
        self._storage_bind(ctx,record,True)
        check=record.get('storage_user_check') or {};lifecycle=record.get('storage_lifecycle') or {}
        start=max((lifecycle.get('start') or {},self._storage_latest(record,'recovery_start')),key=lambda row:row.get('sequence',0))
        if (not isinstance(confirmation_id,str) or confirmation_id!=check.get('confirmation_id')
                or record.get('phase')!='storage_awaiting_confirmation' or not lifecycle.get('configuration_verified')
                or start.get('outcome')!='returned_success' or check.get('start_sequence')!=start.get('sequence')
                or self._storage_uncertain(ctx,record)):raise GitFailure('Changes are not eligible for manual confirmation', diagnostic_code='apply_changes_are_not_eligible_for_manual_confirmation')
        proof=dict(ok=True,message='Changes confirmed by the user',storage_lifecycle=lifecycle,
            confirmed_start_sequence=start['sequence'],confirmed_ready_id=confirmation_id,rolled_back=check.get('rolled_back',False))
        if record.get('storage_rollback_receipt'):proof['storage_tree_receipt']=record['storage_rollback_receipt']
        def final_guard():
            def current():
                owner=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record['recovery_generation'])
                evidence=owner.get('evidence') or {}
                if any(evidence.get(key)!=record.get(key) for key in ('phase','storage_lifecycle','storage_user_check')):
                    raise GitFailure('Manual confirmation evidence changed; Snapshot retained', diagnostic_code='apply_manual_confirmation_evidence_changed_snapshot_retained')
            current();self._core_boundary(ctx,record,'running',True);current()
        proof=self._complete_user_confirmation(ctx,record,command_id,proof['message'],final_guard,proof)
        return dict(message=proof['message'],confirmed=True)

    def _storage_latest(self,record,action):
        attempts=[value for key,value in (record.get('storage_lifecycle') or {}).items()
                  if (key==action or key.startswith(action+'_')) and isinstance(value,dict) and 'outcome' in value]
        return max(attempts,key=lambda value:value.get('sequence',0),default={})

    def _storage_sequence(self,record):
        return max((value.get('sequence',0) for value in (record.get('storage_lifecycle') or {}).values()
                    if isinstance(value,dict) and 'outcome' in value),default=0)

    def _storage_outcome(self,ctx,record,action,outcome,status=None,recovery=False):
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        operation=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)
        if (operation.get('evidence') or {}).get('storage_lifecycle')!=record.get('storage_lifecycle'):raise GitFailure('Storage lifecycle owner changed', diagnostic_code='apply_storage_lifecycle_owner_changed')
        record['storage_lifecycle'][action].update(outcome=outcome,http_status=status,response_at=datetime.now(timezone.utc).isoformat())
        self._persist(ctx, record['operation_id'],record['generation'],record,worker)

    def _storage_observation(self,ctx,record,action,core,recovery=False):
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        owner=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)
        if (owner.get('evidence') or {}).get('storage_lifecycle')!=record['storage_lifecycle']:raise GitFailure('Storage observation owner changed', diagnostic_code='apply_storage_observation_owner_changed')
        attempt=self._storage_latest(record,('recovery_' if recovery else '')+action)
        attempt['post_observation']=dict(core=core,jobs='settled',at=datetime.now(timezone.utc).isoformat())
        self._persist(ctx, record['operation_id'],record['generation'],record,worker)

    def _storage_action(self,ctx,record,action,check,recovery=False,command_id=None):
        slot=('recovery_' if recovery else '')+action
        if recovery:
            number=1+sum(key==slot or key.startswith(slot+'_') for key in record['storage_lifecycle'])
            if number>1:slot+='_'+str(number)
        elif record['storage_lifecycle'].get(slot):raise GitFailure('Storage lifecycle request is already consumed', diagnostic_code='apply_storage_lifecycle_request_is_already_consumed')
        boot=ctx.host_boot_id();channel=getattr(ctx,'direct_channel',None)
        if not valid_boot_id(boot) or channel is None:raise GitFailure('Protected recovery channel and host boot required', diagnostic_code='apply_protected_recovery_channel_and_host_boot_required')
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        def authority():
            check()
            if ctx.host_boot_id()!=boot or getattr(ctx,'direct_channel',None) is not channel:raise GitFailure('Storage lifecycle authority changed', diagnostic_code='apply_storage_lifecycle_authority_changed')
            channel.storage_ready()
            if ctx.host_boot_id()!=boot or getattr(ctx,'direct_channel',None) is not channel:raise GitFailure('Storage lifecycle authority changed', diagnostic_code='apply_storage_lifecycle_authority_changed')
        record['storage_lifecycle'][slot]=dict(outcome='unknown',dispatch_at=datetime.now(timezone.utc).isoformat(),
            command_id=command_id or record['operation_id'],generation=worker,boot_id=boot,worker_token=ctx.lifecycle_worker_token,sequence=self._storage_sequence(record)+1)
        try:
            self._phase(ctx,record,'storage_'+slot+'_intent',recovery)
            expected=ctx.storage_core_stop_disposition() if recovery and action=='stop' else 'running' if action=='stop' else 'stopped'
            if expected not in ({'running','stopped','starting'} if recovery and action=='stop' else {'running','stopped'}):raise GitFailure('Core disposition is unknown', diagnostic_code='apply_core_disposition_is_unknown')
            self._core_boundary(ctx,record,expected,recovery,authority,storage_stop=recovery and action=='stop')
            if action=='stop' and not recovery:
                self._warn_live_write(ctx,record)
                self._core_boundary(ctx,record,expected,recovery,authority)
        except Exception:
            try:self._storage_outcome(ctx,record,slot,'never_sent',recovery=recovery)
            except Exception:pass
            raise
        self._begin_encrypted_effect(ctx, record, recovery)
        try:(ctx.native_storage_stop if action=='stop' else ctx.native_storage_start)()
        except supervisor.CoreLifecycleReturnedError as error:
            self._storage_outcome(ctx,record,slot,'returned_error',error.status,recovery);raise
        self._storage_outcome(ctx,record,slot,'returned_success',200,recovery)

    def _execute_storage(self,ctx,record,review,payload):
        current=self._storage_readback(record);self._guard(ctx,record)
        candidate=({path:None if target is None else hashlib.sha256(target['raw']).hexdigest() for path,target in review['targets'].items()} if record.get('write_policy')=='restore' else self._storage_projection(record,current,review['patch']));self._guard(ctx,record)
        self._storage_readback(record)
        record['reserve_bytes']=sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes']
        self._admit_capacity(ctx,record,record['reserve_bytes']);self._storage_readback(record)
        boot=ctx.host_boot_id()
        if not valid_boot_id(boot):raise GitFailure('Host boot identity required for storage lifecycle', diagnostic_code='apply_host_boot_identity_required_for_storage_lifecycle')
        channel=getattr(ctx,'direct_channel',None)
        if channel is None:raise GitFailure('Open the protected recovery browser before storage Apply', diagnostic_code='apply_open_the_protected_recovery_browser_before_storage_apply')
        channel.storage_ready()
        self._storage_bind(ctx,record)
        record['storage_lifecycle']={'boot_id':boot,'worker_token':ctx.lifecycle_worker_token,'configuration_verified':False}
        def prestop():
            self._storage_readback(record)
            if getattr(ctx,'direct_channel',None) is not channel:raise GitFailure('Protected recovery channel changed', diagnostic_code='apply_protected_recovery_channel_changed')
            channel.storage_ready()
            if ctx.host_boot_id()!=boot:raise GitFailure('Host boot changed before Stop', diagnostic_code='apply_host_boot_changed_before_stop')
        self._storage_action(ctx,record,'stop',prestop)
        self._phase(ctx,record,'storage_stopped')
        self._core_boundary(ctx,record,'stopped',check=lambda:self._storage_readback(record))
        self._storage_observation(ctx,record,'stop','stopped')
        current=self._storage_readback(record);parents=self._parent_states(record['storage_parents'])
        self._phase(ctx,record,'snapshotting')
        StorageTree(ctx,record).capture(lambda phase:self._phase(ctx,record,phase),lambda:self._core_boundary(ctx,record,'stopped',check=lambda:self._storage_readback(record)))
        self._core_boundary(ctx,record,'stopped',check=lambda:self._storage_readback(record))
        self.strict=dict(operation_id=record['operation_id'],current=dict(current),parents=dict(parents),record=record,ctx=ctx)
        record['parent_manifest']=dict(parents)
        self._phase(ctx,record,'before_live_write');self._admit_capacity(ctx,record,record['reserve_bytes'])
        if record.get('write_policy')=='restore':
            self._restore_writes(ctx,record,review)
        else:
            self._create_apply_parents(ctx,record)
            self._storage_anchor(ctx,record)
            self._check(review['patch']);self._core_boundary(ctx,record,'stopped',check=lambda:self._strict_check(record))
            self.w.git._raw(('-C',str(self.w.git.root),'apply','--binary','-'),input_bytes=review['patch'],patch_io_limit=PATCH_STREAM_LIMIT) if review['patch'] else None
            self.strict['current']=self._storage_projected_output(record,candidate)
            resulting_parents=self._parent_states(parents)
            for path,value in resulting_parents.items():
                expected=self.strict['parents'][path]
                if value is None and expected is not None:
                    if path in {'homeassistant','homeassistant/.storage'} or not any(row['deletion'] and row['path'].startswith(path+'/') for row in record['attributes']):raise GitFailure('Unexpected missing storage parent after Git patch', diagnostic_code='apply_unexpected_missing_storage_parent_after_git_patch')
                    record.setdefault('removed_parents',[]).append(path)
                elif value!=expected:raise GitFailure('Storage parent changed during Git patch', diagnostic_code='apply_storage_parent_changed_during_git_patch')
            self.strict['parents']=resulting_parents;self._remember_expected()
            for row in record['attributes']:
                if row['deletion']:continue
                attrs=({key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')} if row['creation'] else self._attrs_only(current[row['path']]))
                if payload['metadata_ack']:attrs.update({key:change['after'] for key,change in row['changes'].items()})
                self._attrs(row['path'],attrs,lambda:self._core_boundary(ctx,record,'stopped',check=lambda:self._strict_check(record)),expected=self.strict['current'][row['path']])
            self._install_apply_parents(ctx,record,parents)
            self._storage_anchor(ctx,record,True)
        self._remember_expected();self._phase(ctx,record,'storage_validating')
        self._core_boundary(ctx,record,'stopped',check=lambda:self._expect_output(record))
        ctx.do_core_check();self._core_boundary(ctx,record,'stopped',check=lambda:self._expect_output(record))
        self._phase(ctx,record,'storage_before_start')
        self._storage_action(ctx,record,'start',lambda:self._expect_output(record))
        self.strict=None
        self._core_boundary(ctx,record,'running')
        self._storage_observation(ctx,record,'start','running')
        self._finish(ctx,record,'Reviewed .storage patch applied; Core started and ready')
        return dict(message='Core is ready. Check your changes, then Confirm Changes to discard the Snapshot.',applied=True,awaiting_user_confirmation=True)

    def _storage_uncertain(self,ctx,record):
        lifecycle=record.get('storage_lifecycle') or {};boot=ctx.host_boot_id()
        for name,attempt in lifecycle.items():
            if not isinstance(attempt,dict) or 'outcome' not in attempt:continue
            if not attempt or attempt.get('outcome') in {'never_sent','returned_success','returned_error'}:continue
            original=attempt.get('boot_id',lifecycle.get('boot_id'))
            if not (valid_boot_id(original) and valid_boot_id(boot) and original!=boot):return True
        return False

    def _storage_rollback_allowed(self,ctx,record):
        lifecycle=record.get('storage_lifecycle') or {}
        start=max((lifecycle.get('start') or {},self._storage_latest(record,'recovery_start')),key=lambda row:row.get('sequence',0))
        stop=self._storage_latest(record,'recovery_stop')
        if self._storage_uncertain(ctx,record):raise GitFailure('Storage lifecycle may still execute on this boot; recovery remains fenced', diagnostic_code='apply_storage_lifecycle_may_still_execute_on_this_boot_recovery_remains_fenced')
        if (lifecycle.get('stop') or {}).get('outcome')!='returned_success':raise GitFailure('Storage rollback requires a durably known completed Stop', diagnostic_code='apply_storage_rollback_requires_a_durably_known_completed_stop')
        if start and start.get('outcome')!='never_sent' and not (stop.get('outcome')=='returned_success' and stop.get('sequence',0)>start.get('sequence',0)):
            original=lifecycle.get('boot_id');boot=ctx.host_boot_id()
            if not (valid_boot_id(original) and valid_boot_id(boot) and original!=boot):raise GitFailure('Confirm Stop Core before Roll Back after a Start attempt', diagnostic_code='apply_confirm_stop_core_before_roll_back_after_a_start_attempt')
        if getattr(ctx,'storage_lifecycle_remote_inflight',ctx.lifecycle_remote_inflight)():raise GitFailure('A Core lifecycle job is in flight or unknown; storage recovery remains fenced', diagnostic_code='apply_a_core_lifecycle_job_is_in_flight_or_unknown_storage_recovery_remains_fenced')

    def _storage_no_write(self,record):
        return (record.get('storage') is True and not record.get('snapshot') and not record.get('ref_owned')
                and not record.get('output') and not record.get('storage_exchange')
                and record.get('phase') in {'storage_stop_intent','storage_stopped','snapshotting','storage_tree_create_intent','storage_tree_capturing'}
                and not (record.get('storage_lifecycle') or {}).get('start'))

    def _storage_lifecycle_identity(self,ctx,record,action):
        value=[record['operation_id'],ctx.read_state()['operation_generation'],action,record.get('phase'),
               record.get('storage_lifecycle'),record.get('storage_rollback_receipt'),
               record.get('storage_rollback_command_id'),record.get('storage_rollback_generation'),
               (record.get('storage_tree') or {}).get('identity'),(record.get('storage_tree') or {}).get('seal')]
        return hashlib.sha256(json.dumps(value,sort_keys=True,separators=(',',':')).encode()).hexdigest()

    def storage_status(self,ctx,record):
        lifecycle=record.get('storage_lifecycle') or {};stop=lifecycle.get('stop') or {};start=lifecycle.get('start') or {}
        key=(record.get('operation_id'),ctx.read_state()['operation_generation'],record.get('phase'),json.dumps(lifecycle,sort_keys=True))
        cache=getattr(self,'_storage_status_cache',None)
        if not cache or cache[0]!=key or time.monotonic()-cache[1]>3:
            cache=(key,time.monotonic(),ctx.core_disposition(),getattr(ctx,'storage_lifecycle_remote_inflight',ctx.lifecycle_remote_inflight)(),ctx.host_boot_id(),ctx.storage_core_stop_disposition());self._storage_status_cache=cache
        _,_,core,inflight,boot,stop_core=cache
        uncertain=self._storage_uncertain(ctx,record)
        new_boot=valid_boot_id(lifecycle.get('boot_id')) and valid_boot_id(boot) and lifecycle['boot_id']!=boot
        latest_start=max((start,self._storage_latest(record,'recovery_start')),key=lambda row:row.get('sequence',0))
        latest_stop=self._storage_latest(record,'recovery_stop')
        stopped=(stop.get('outcome')=='returned_success' and (not start or start.get('outcome')=='never_sent' or new_boot)
                 or latest_stop.get('outcome')=='returned_success' and latest_stop.get('sequence',0)>latest_start.get('sequence',0))
        restored=bool(record.get('storage_restored'))
        if record.get('snapshot') or (record.get('storage_tree') or {}).get('ready'):safe=stopped and core=='stopped' and not uncertain and not inflight and not restored
        else:safe=self._storage_no_write(record) and ((stop.get('outcome')=='returned_success' and core=='stopped') or stop.get('outcome')=='never_sent' and core in {'running','stopped'}) and not inflight and not uncertain
        stop_available=bool((record.get('storage_tree') or {}).get('ready') and latest_start and latest_start.get('outcome')!='never_sent' and not (latest_stop.get('outcome')=='returned_success' and latest_stop.get('sequence',0)>latest_start.get('sequence',0)) and not uncertain and not inflight and stop_core in {'running','stopped','starting'})
        confirmation_available=bool(record.get('phase')=='storage_awaiting_confirmation' and (record.get('storage_user_check') or {}).get('start_sequence')==latest_start.get('sequence') and lifecycle.get('configuration_verified') and latest_start.get('outcome')=='returned_success' and core=='running' and not uncertain and not inflight)
        start_available=restored and core=='stopped' and not uncertain and not inflight and (latest_start.get('sequence',0)<=record.get('storage_rollback_sequence',0) or latest_start.get('outcome')=='never_sent')
        reason=('Check that your changes work, then Confirm Changes to discard the Snapshot.' if confirmation_available else 'Storage lifecycle outcome is unknown on this host boot; no lifecycle or rollback request is permitted.' if uncertain else
                'Whole storage is restored; confirm Start Core separately.' if restored else
                'Confirm Stop Core before Roll Back.' if stop_available else
                'Recovery requires positively stopped Core and settled lifecycle jobs.' if not safe else '')
        return dict(core=core,stop_identity=self._storage_lifecycle_identity(ctx,record,'stop'),start_identity=self._storage_lifecycle_identity(ctx,record,'start'),confirmation_available=confirmation_available,rollback_blocked=not safe,reason=reason,stop_available=stop_available,start_available=start_available,verify_available=False,reboot_available=False)

    def storage_core(self,ctx,operation_id,action,confirmed,command_id,lifecycle_identity):
        if confirmed is not True or action not in {'stop','start'}:raise GitFailure('Explicit storage lifecycle confirmation required', diagnostic_code='apply_explicit_storage_lifecycle_confirmation_required')
        record=self._recovery(ctx,operation_id)
        if not record.get('storage_tree'):raise GitFailure('Operation-scoped whole-storage recovery required', diagnostic_code='apply_operation_scoped_whole_storage_recovery_required')
        if lifecycle_identity!=self._storage_lifecycle_identity(ctx,record,action):raise GitFailure('Lifecycle confirmation changed; reopen the current action', diagnostic_code='apply_lifecycle_confirmation_changed_reopen_the_current_action')
        self._storage_bind(ctx,record,True)
        if self._storage_uncertain(ctx,record):raise GitFailure('Unknown lifecycle attempt remains fenced', diagnostic_code='apply_unknown_lifecycle_attempt_remains_fenced')
        lifecycle=record.get('storage_lifecycle') or {}
        if action=='stop':
            start=max((lifecycle.get('start') or {},self._storage_latest(record,'recovery_start')),key=lambda row:row.get('sequence',0))
            stop=self._storage_latest(record,'recovery_stop')
            if not start or start.get('outcome')=='never_sent' or stop.get('outcome')=='returned_success' and stop.get('sequence',0)>start.get('sequence',0):raise GitFailure('No fresh Stop Core recovery attempt is available', diagnostic_code='apply_no_fresh_stop_core_recovery_attempt_is_available')
            record.pop('storage_restored',None);record.pop('storage_rollback_receipt',None);record.pop('storage_user_check',None)
            self._storage_action(ctx,record,'stop',lambda:None,True,command_id)
            self._core_boundary(ctx,record,'stopped',True)
            self._storage_observation(ctx,record,'stop','stopped',True)
            StorageTree(ctx,record).retire_completed_exchange()
            self._phase(ctx,record,'storage_recovery_stopped',True)
            return dict(message='Core stopped; inspect and confirm whole-storage Roll Back separately')
        if not record.get('storage_restored') or (self._storage_latest(record,'recovery_start').get('sequence',0)>record.get('storage_rollback_sequence',0) and self._storage_latest(record,'recovery_start').get('outcome')!='never_sent'):raise GitFailure('Exact stopped Roll Back receipt required for Start Core', diagnostic_code='apply_exact_stopped_roll_back_receipt_required_for_start_core')
        tree=StorageTree(ctx,record)
        def restored():
            if tree.observation()[0]!='after' or tree.inventory(tree.config/'.storage')!=record['storage_restored']:raise GitFailure('Restored storage receipt changed; Start refused', diagnostic_code='apply_restored_storage_receipt_changed_start_refused')
        self._core_boundary(ctx,record,'stopped',True,restored)
        ctx.do_core_check();self._core_boundary(ctx,record,'stopped',True,restored)
        self._storage_action(ctx,record,'start',restored,True,command_id)
        self._core_boundary(ctx,record,'running',True)
        self._storage_observation(ctx,record,'start','running',True)
        self._await_user_confirmation(ctx,record,True)
        return dict(message='Core is ready after Roll Back. Check your changes, then Confirm Changes to discard the Snapshot.',
                    rolled_back=True,started=True,awaiting_user_confirmation=True)

    def _storage_pending(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};evidence=operation.get('evidence') or {}
        if operation.get('command_id')!=operation_id or not self._storage_no_write(evidence):return None
        if evidence.get('ref_owned'):raise GitFailure('Ambiguous storage snapshot publication; preserve recovery', diagnostic_code='apply_ambiguous_storage_snapshot_publication_preserve_recovery')
        record=dict(evidence,recovery_generation=ctx.read_state()['operation_generation'],recovery_version=ctx.addon_version())
        self._guard(ctx,record,True)
        ref='refs/ha-ops/native-apply/'+operation_id
        if self.w.git._raw(('rev-parse','--verify','--quiet',ref),allowed_returncodes=(0,1)).strip():raise GitFailure('Unproven storage snapshot ref retained; no automatic adoption', diagnostic_code='apply_unproven_storage_snapshot_ref_retained_no_automatic_adoption')
        self._guard(ctx,record,True)
        return record

    def _execute(self, ctx, payload, command_id):
        review=self.reviewed;self.clear_review()
        if not review or set(payload)!={'review_id','metadata_ack','backup_ack','parents_ack'} or payload['review_id']!=review['nonce'] or type(payload['metadata_ack']) is not bool or type(payload['backup_ack']) is not bool or type(payload['parents_ack']) is not bool:
            raise GitFailure('Apply review expired; review again', diagnostic_code='review_expired')
        if review['version']!=ctx.addon_version() or review['generation']!=ctx.read_state()['operation_generation']:
            raise GitFailure('Apply review generation changed', diagnostic_code='apply_apply_review_generation_changed')
        if review['file_metadata_required'] and not payload['metadata_ack'] or review['parent_required'] and not payload['parents_ack']:raise GitFailure('Required creation file/parent metadata must be explicitly approved', diagnostic_code='apply_required_creation_file_parent_metadata_must_be_explicitly_approved')
        restore=review.get('write_policy')=='restore'
        record={key:value for key,value in review.items() if key not in ('patch','nonce','targets','review_current','review_parents')}
        if restore:self.strict=dict(operation_id=command_id,current=dict(review['review_current']),parents=dict(review['review_parents']))
        record.update(worker_token=ctx.lifecycle_worker_token,worker_boot_id=ctx.host_boot_id(),started_at=datetime.now(timezone.utc).isoformat(),operation_id=command_id,phase='admission',metadata_ack=payload['metadata_ack'],parents_ack=payload['parents_ack'],created_parents={},restored_files={})
        if restore:self.strict.update(record=record,ctx=ctx)
        self._guard(ctx,record)
        ctx.enforce_apply_limits(ctx.load_options(),{'deletions':sum(row['deletion'] for row in record['attributes'])})
        self._guard(ctx,record)
        status,slug,policy=backups.read_only_admission(ctx,ctx.load_options());self._guard(ctx,record)
        if policy!=review['backup_policy'] or status=='unavailable' or status in {'missing','stale'} and not (review['backup_status'] in {'missing','stale'} and payload['backup_ack']):
            raise GitFailure('Fresh backup unavailable; explicit new review/backup acknowledgement required', diagnostic_code='apply_fresh_backup_unavailable_explicit_new_review_backup_acknowledgement_required')
        record['backup_policy']=policy
        if record.get('app_service'):return self._execute_app(ctx,record,review,payload)
        if record.get('storage'):return self._execute_storage(ctx,record,review,payload)
        if record['service_policy']['restart']:
            if ctx.core_disposition()!='running':raise GitFailure('Core must be positively ready before reviewed restart Apply', diagnostic_code='apply_core_must_be_positively_ready_before_reviewed_restart_apply')
            self._guard(ctx,record)
        if not restore:self._check(review['patch'])
        self._guard(ctx,record)
        current=self._capture(record['paths']);self._guard(ctx,record)
        for path, candidate in record.get('candidate_inputs', {}).items():
            if ((current[path] is not None) != candidate['snapshot']['H_exists']
                    or current[path] is not None and current[path]['raw'] != candidate['snapshot']['H'].encode()):
                raise GitFailure('Candidate live target changed; Reload File and review again', diagnostic_code='apply_candidate_live_target_changed_reload_file_and_review_again')
        parents=self._parent_states(row['path'] for row in record['parent_rows']);self._guard(ctx,record)
        for row in record['attributes']:
            if (current[row['path']] is None)!=row['creation']:raise GitFailure('Apply existence precondition changed', diagnostic_code='apply_apply_existence_precondition_changed')
        for path,value in record.get('directory_inputs',{}).items():
            if parents[path]!=value:raise GitFailure('Selected directory oldvalues/identity changed', diagnostic_code='apply_selected_directory_oldvalues_identity_changed')
        if payload['parents_ack']:
            for row in record['parent_rows']:
                if (parents[row['path']] is None)!=row['creation'] or any(parents[row['path']][key]!=change['before'] for key,change in row['changes'].items()):raise GitFailure('Approved parent oldvalues changed', diagnostic_code='apply_approved_parent_oldvalues_changed')
        if payload['metadata_ack']:
            for row in record['attributes']:
                if any(current[row['path']][key]!=change['before'] for key,change in row['changes'].items()):
                    raise GitFailure('Approved attribute oldvalues changed', diagnostic_code='apply_approved_attribute_oldvalues_changed')
        record['reserve_bytes']=sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes']
        self._admit_capacity(ctx,record,record['reserve_bytes'])
        self._phase(ctx,record,'snapshotting')
        self._snapshot(ctx,record,current,parents)
        if not restore:self._check(review['patch'])
        self._guard(ctx,record)
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents: raise GitFailure('Prewrite snapshot input changed; recovery retained', diagnostic_code='apply_prewrite_snapshot_input_changed_recovery_retained')
        self._phase(ctx,record,'before_live_write')
        self._admit_capacity(ctx,record,sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes'])
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents:raise GitFailure('Prewrite snapshot became stale after wait', diagnostic_code='apply_prewrite_snapshot_became_stale_after_wait')
        self._warn_live_write(ctx, record)
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents:
            raise GitFailure('Prewrite snapshot became stale before applying', diagnostic_code='apply_prewrite_snapshot_became_stale_before_applying')
        if restore:return self._execute_restore(ctx,record,review)
        self._create_apply_parents(ctx,record)
        if not restore:self._check(review['patch'])
        self._guard(ctx,record)
        self._admit_capacity(ctx,record,sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes'])
        if self._capture(record['paths'])!=current:raise GitFailure('Selected prewrite bytes changed after applicability wait', diagnostic_code='apply_selected_prewrite_bytes_changed_after_applicability_wait')
        self._expect_parents({path:value for path,value in parents.items() if value is not None})
        if record['service_policy']['restart']:
            def prewrite_readback():
                if self._capture(record['paths'])!=current:raise GitFailure('Selected input changed after readiness observation', diagnostic_code='apply_selected_input_changed_after_readiness_observation')
                self._expect_parents({path:value for path,value in parents.items() if value is not None})
            self._core_boundary(ctx,record,'running',check=prewrite_readback)
        if review['patch']:
            self._begin_encrypted_effect(ctx, record)
            self.w.git._raw(('-C',str(self.w.git.root),'apply','--binary','-'),input_bytes=review['patch'],patch_io_limit=PATCH_STREAM_LIMIT)
        applied_inputs=self._capture(record['paths'])
        for path, candidate in record.get('candidate_inputs', {}).items():
            if applied_inputs[path] is None or hashlib.sha256(applied_inputs[path]['raw']).hexdigest() != candidate['sha256']:
                raise GitFailure('Candidate readback differs from exact reviewed Result; recovery retained', diagnostic_code='apply_candidate_readback_differs_from_exact_reviewed_result_recovery_retained')
        known_files=dict(applied_inputs)
        self._guard(ctx,record)
        for row in record['attributes']:
            self._guard(ctx,record)
            original=current[row['path']]
            if row['deletion']:continue
            attrs=({key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')} if row['creation'] else {key:original[key] for key in ('uid','gid','mode')})
            if payload['metadata_ack']:attrs.update({key:change['after'] for key,change in row['changes'].items()})
            known_files[row['path']]=self._attrs(row['path'],attrs,lambda:self._guard(ctx,record),expected=applied_inputs[row['path']], before_effect=lambda:self._begin_encrypted_effect(ctx,record))
            self._guard(ctx,record)
        if record.get('selected_directories'):
            known=self._capture(record['paths'])
            if known!=known_files:raise GitFailure('Known selected-file output changed before directory write', diagnostic_code='apply_known_selected_file_output_changed_before_directory_write')
            record['output']=self._public_state(known)
            record['output_ids']={p:None if v is None else v['identity'] for p,v in known.items()}
            self._phase(ctx,record,record['phase'])
        self._install_apply_parents(ctx,record,parents)
        self._check(review['patch'],True);self._guard(ctx,record)
        output=self._capture(record['paths'])
        if record.get('selected_directories'):
            if output!=known_files:raise GitFailure('Known selected-file output changed after directory write', diagnostic_code='apply_known_selected_file_output_changed_after_directory_write')
            known_parents=deepcopy(self._known_parents(record))
            self._expect_parents(known_parents)
        record['output']=self._public_state(output)
        record['output_ids']={path:None if value is None else value['identity'] for path,value in output.items()}
        record['parent_output']=known_parents if record.get('selected_directories') else self._parent_states(parents)
        self._phase(ctx,record,'validating')
        ctx.do_core_check();self._guard(ctx,record)
        if record['service_policy']['restart']:
            self._expect_output(record)
        if record['service_policy']['restart']:
            self._restart(ctx,record)
        else:self._reload_after_validation(ctx,record)
        if record['service_policy']['restart']:self._expect_output(record)
        self._check(review['patch'],True);self._guard(ctx,record)
        after=self._capture(record['paths']);self._guard(ctx,record)
        if payload['metadata_ack']:
            for row in record['attributes']:
                expected=({key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')} if row['creation'] else {key:change['after'] for key,change in row['changes'].items()})
                if any(after[row['path']] is None or after[row['path']][key]!=value for key,value in expected.items()):raise GitFailure('Approved metadata changed during validation', diagnostic_code='apply_approved_metadata_changed_during_validation')
        parent_after=self._parent_states(row['path'] for row in record['parent_rows']);self._guard(ctx,record)
        if record['parents_ack'] or record.get('selected_directories'):
            for row in record['parent_rows']:
                expected=({key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')} if row['creation'] else {key:change['after'] for key,change in row['changes'].items()})
                if any(parent_after[row['path']] is None or parent_after[row['path']][key]!=value for key,value in expected.items()):raise GitFailure('Approved parent metadata changed during validation', diagnostic_code='apply_approved_parent_metadata_changed_during_validation')
        self._finish(ctx,record,'Apply validated')
        return dict(message='Apply validated',applied=True)

    def _raw_install_intent(self,ctx,record,path,value,identity,recovery):
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        record.setdefault('pending_installs',{})[path]=dict(operation_id=record['operation_id'],phase=record['phase'],state=value,identity=identity)
        self._persist(ctx, record['operation_id'],record['generation'],record,worker)

    def _install_raw(self,ctx,record,path,raw,attrs,parents,expected,recovery=False):
        """One owned raw installer for Restore and explicit rollback."""
        if recovery and record.get('storage'):return self._install_storage_raw(ctx,record,path,raw,attrs,parents,expected)
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        def guard():
            if recovery and record.get('rollback_disposition'):
                self._core_boundary(ctx,record,record['rollback_disposition'],True,lambda:self._expect_parents(parents))
            elif record.get('storage'):
                self._core_boundary(ctx,record,'stopped',recovery,lambda:self._strict_check(record))
                self._expect_parents(parents)
            else:self._guard(ctx,record,recovery);self._expect_parents(parents)
        if raw is None and expected is None:
            guard();self._expect_file(path,None)
            return None
        with directory_at(self.w.git.root,parent) as directory:
            if raw is None:
                guard();self._expect_file(path,expected)
                if expected is not None:
                    self._begin_encrypted_effect(ctx, record, recovery)
                    os.unlink(leaf,dir_fd=directory)
                self._advance_file(path,None)
                return None
            name=('.ha-ops-apply-'+secrets.token_hex(12)).encode();temporary_identity=None
            if record.get('storage'):guard();self._expect_file(path,expected)
            self._begin_encrypted_effect(ctx, record, recovery)
            fd=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=directory)
            try:
                with os.fdopen(fd,'wb',buffering=0 if record.get('storage') else -1) as output:
                    info=os.fstat(output.fileno());temporary_identity=[info.st_dev,info.st_ino]
                    temporary_attrs=dict(uid=info.st_uid,gid=info.st_gid,mode=stat.S_IMODE(info.st_mode))
                    def temporary_guard(size):
                        nonlocal temporary_identity
                        guard()
                        descriptor=os.fstat(output.fileno());entry=os.stat(name,dir_fd=directory,follow_symlinks=False)
                        if (not stat.S_ISREG(entry.st_mode) or entry.st_nlink!=1 or descriptor.st_nlink!=1
                                or [entry.st_dev,entry.st_ino]!=temporary_identity or [descriptor.st_dev,descriptor.st_ino]!=temporary_identity
                                or descriptor.st_size!=size or dict(uid=descriptor.st_uid,gid=descriptor.st_gid,mode=stat.S_IMODE(descriptor.st_mode))!=temporary_attrs):
                            temporary_identity=None
                            raise GitFailure('Owned storage temporary changed; Snapshot and unknown entry retained', diagnostic_code='apply_owned_storage_temporary_changed_snapshot_and_unknown_entry_retained')
                    if record.get('storage'):
                        record.setdefault('storage_forward_temps',{})[path]=dict(name=name.decode(),identity=temporary_identity,attrs=temporary_attrs,sha256=hashlib.sha256(raw).hexdigest())
                        self._persist(ctx, record['operation_id'],record['generation'],record,record.get('recovery_generation',record['generation']) if recovery else record['generation'])
                        temporary_guard(0)
                    output.write(raw);output.flush()
                    if recovery and record.get('app_service'):
                        os.fchown(output.fileno(),attrs['uid'],attrs['gid']);os.fchmod(output.fileno(),attrs['mode'])
                        info=os.fstat(output.fileno())
                        if (info.st_uid,info.st_gid,stat.S_IMODE(info.st_mode))!=(attrs['uid'],attrs['gid'],attrs['mode']):raise GitFailure('Exact private App rollback metadata unsupported', diagnostic_code='apply_exact_private_app_rollback_metadata_unsupported')
                    if record.get('storage'):temporary_guard(len(raw))
                    os.fsync(output.fileno())
                if recovery and record.get('app_service'):
                    state=dict(uid=attrs['uid'],gid=attrs['gid'],mode=attrs['mode'],sha256=hashlib.sha256(raw).hexdigest())
                    self._raw_install_intent(ctx,record,path,state,temporary_identity,True)
                guard();self._expect_file(path,expected)
                info=os.stat(name,dir_fd=directory,follow_symlinks=False)
                if not stat.S_ISREG(info.st_mode) or [info.st_dev,info.st_ino]!=temporary_identity:raise GitFailure('Owned temporary file replaced; preserve unknown entry', diagnostic_code='apply_owned_temporary_file_replaced_preserve_unknown_entry')
                if record.get('storage'):
                    private_path=(parent+b'/'+name).decode('utf8');private=self._capture([private_path])[private_path]
                    if private is None or private['identity']!=temporary_identity or private['raw']!=raw or self._attrs_only(private)!=temporary_attrs:
                        temporary_identity=None
                        raise GitFailure('Prepared historical storage output changed; Snapshot and unknown entry retained', diagnostic_code='apply_prepared_historical_storage_output_changed_snapshot_and_unknown_entry_retained')
                if recovery and record.get('app_service'):
                    private_path=(parent+b'/'+name).decode('utf8');private=self._capture([private_path])[private_path]
                    if private is None or private['identity']!=temporary_identity or private['raw']!=raw or self._attrs_only(private)!=self._attrs_only(attrs):raise GitFailure('Prepared App rollback file changed; preserve recovery', diagnostic_code='apply_prepared_app_rollback_file_changed_preserve_recovery')
                os.rename(name,leaf,src_dir_fd=directory,dst_dir_fd=directory)
                installed=self._capture([path])[path]
                if installed is None or installed['identity']!=temporary_identity or installed['raw']!=raw:raise GitFailure('Installed raw file changed before attributes', diagnostic_code='apply_installed_raw_file_changed_before_attributes')
                self._advance_file(path,installed)
            except BaseException as error:
                action_logging.capture(error)
                raise
            finally:
                try:
                    info=os.stat(name,dir_fd=directory,follow_symlinks=False)
                    if temporary_identity==[info.st_dev,info.st_ino]:
                        if record.get('storage'):
                            guard()
                            current=os.stat(name,dir_fd=directory,follow_symlinks=False)
                            def cleanup_state(value):return (value.st_dev,value.st_ino,value.st_mode,value.st_uid,value.st_gid,value.st_nlink,value.st_size,value.st_mtime_ns,value.st_ctime_ns)
                            if (stat.S_ISREG(current.st_mode) and current.st_nlink==1
                                    and [current.st_dev,current.st_ino]==temporary_identity
                                    and dict(uid=current.st_uid,gid=current.st_gid,mode=stat.S_IMODE(current.st_mode))==temporary_attrs
                                    and cleanup_state(current)==cleanup_state(info)):
                                # Error-path observations never establish payload ownership.
                                # Only the intended raw output can authorize its cleanup.
                                private_path=(parent+b'/'+name).decode('utf8')
                                try:owned=self._capture([private_path])[private_path]
                                except (GitFailure,OSError):owned=None
                                if (owned is not None and owned['identity']==temporary_identity
                                        and owned['raw']==raw and self._attrs_only(owned)==temporary_attrs
                                        and cleanup_state(os.stat(name,dir_fd=directory,follow_symlinks=False))==cleanup_state(current)):
                                    os.unlink(name,dir_fd=directory)
                        else:os.unlink(name,dir_fd=directory)
                except FileNotFoundError:pass
        self._attrs(path,attrs,guard,expected=installed)
        guard()
        observed=self._capture([path])[path]
        if observed is None or observed['raw']!=raw or self._attrs_only(observed)!=self._attrs_only(attrs):raise GitFailure('Raw installed file readback mismatch', diagnostic_code='apply_raw_installed_file_readback_mismatch')
        return observed

    def _install_storage_raw(self,ctx,record,path,raw,attrs,parents,expected):
        if record['paths']!=['homeassistant/.storage/lovelace'] or path!=record['paths'][0] or raw is None or expected is None:
            raise GitFailure('Exact existing storage rollback target required', diagnostic_code='apply_exact_existing_storage_rollback_target_required')
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        def original():self._expect_parents(parents);self._expect_file(path,expected)
        self._core_boundary(ctx,record,'stopped',True,original)
        with directory_at(self.w.git.root,parent) as directory:
            name=('.ha-ops-apply-'+secrets.token_hex(12)).encode();identity=None
            fd=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=directory)
            try:
                with os.fdopen(fd,'wb') as output:
                    info=os.fstat(output.fileno());identity=[info.st_dev,info.st_ino]
                    output.write(raw);output.flush()
                    os.fchown(output.fileno(),attrs['uid'],attrs['gid']);os.fchmod(output.fileno(),attrs['mode'])
                    info=os.fstat(output.fileno())
                    if (info.st_uid,info.st_gid,stat.S_IMODE(info.st_mode))!=(attrs['uid'],attrs['gid'],attrs['mode']):raise GitFailure('Exact private raw metadata is unsupported', diagnostic_code='apply_exact_private_raw_metadata_is_unsupported')
                    os.fsync(output.fileno())
                state=dict(uid=attrs['uid'],gid=attrs['gid'],mode=attrs['mode'],sha256=hashlib.sha256(raw).hexdigest())
                self._raw_install_intent(ctx,record,path,state,identity,True)
                private_path=(parent+b'/'+name).decode('utf8')
                def prepared():
                    nonlocal identity
                    original()
                    try:private=self._capture([private_path])[private_path]
                    except Exception:identity=None;raise
                    if private is None or private['identity']!=identity or private['raw']!=raw or self._attrs_only(private)!=self._attrs_only(attrs):
                        identity=None;raise GitFailure('Private raw replacement changed; preserve unknown entry', diagnostic_code='apply_private_raw_replacement_changed_preserve_unknown_entry')
                # Every Git/Supervisor wait precedes the last stopped observation;
                # exact private/input/parent checks bracket it before rename.
                self._core_boundary(ctx,record,'stopped',True,prepared)
                os.rename(name,leaf,src_dir_fd=directory,dst_dir_fd=directory)
                installed=self._capture([path])[path]
                if installed is None or installed['identity']!=identity or installed['raw']!=raw or self._attrs_only(installed)!=self._attrs_only(attrs):raise GitFailure('Installed prepared storage output changed', diagnostic_code='apply_installed_prepared_storage_output_changed')
            finally:
                try:
                    info=os.stat(name,dir_fd=directory,follow_symlinks=False)
                    if identity==[info.st_dev,info.st_ino]:os.unlink(name,dir_fd=directory)
                except FileNotFoundError:pass
        def final():self._expect_parents(parents);self._expect_file(path,installed)
        self._core_boundary(ctx,record,'stopped',True,final)
        return installed

    def _record_restore_output(self,ctx,record):
        self._remember_expected()
        self._phase(ctx,record,record['phase'])

    def _restore_writes(self,ctx,record,review):
        self._record_restore_output(ctx,record)
        for row in sorted(record['parent_rows'],key=lambda row:row['path'].count('/')):
            if not row.get('immutable') and row['creation'] and row['target']:
                self._mkdir_owned(ctx,record,row['path'],expected_parents=self.strict['parents'])
                self._record_restore_output(ctx,record)
        for path,target in review['targets'].items():
            self._guard(ctx,record)
            self._install_raw(ctx,record,path,None if target is None else target['raw'],target,self.strict['parents'],self.strict['current'][path])
            self._record_restore_output(ctx,record)
        for row in sorted(record['parent_rows'],key=lambda row:-row['path'].count('/')):
            if not row.get('immutable') and row['target'] and (row['creation'] or row['changes']):
                attrs={key:int(row['target'][key],8) if key=='mode' else row['target'][key] for key in ('uid','gid','mode')}
                self._parent_attrs(ctx,record,row['path'],attrs,expected=self.strict['parents'][row['path']])
                self._record_restore_output(ctx,record)
        self._restore_postcondition(record,review)

    def _restore_postcondition(self,record,review):
        for path,target in review['targets'].items():
            actual=self.strict['current'][path]
            if (target is None)!=(actual is None) or target is not None and (actual['raw']!=target['raw'] or self._attrs_only(actual)!=self._attrs_only(target)):raise GitFailure('Exact Restore postcondition failed', diagnostic_code='apply_exact_restore_postcondition_failed')
        for row in record['parent_rows']:
            if row['target']:
                target={key:int(row['target'][key],8) if key=='mode' else row['target'][key] for key in ('uid','gid','mode')}
                if self._attrs_only(self.strict['parents'][row['path']])!=target:raise GitFailure('Exact Restore parent postcondition failed', diagnostic_code='apply_exact_restore_parent_postcondition_failed')

    def _execute_restore(self,ctx,record,review):
        self._restore_writes(ctx,record,review)
        self._phase(ctx,record,'validating')
        ctx.do_core_check();self._guard(ctx,record)
        self._reload_after_validation(ctx,record)
        self._guard(ctx,record)
        self._restore_postcondition(record,review)
        self._finish(ctx,record,'Exact Restore validated')
        return dict(message='Exact Restore validated',applied=True,write_policy='restore',target_commit=review['target_commit'])

    def _attrs(self,path,value,guard=lambda:None,expected=None,before_effect=lambda:None):
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        if expected is None:expected=self._capture([path])[path]
        with directory_at(self.w.git.root,parent) as directory:
            fd=os.open(leaf,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=directory)
            try:
                def check():
                    guard();self._expect_file(path,expected)
                    info=os.fstat(fd)
                    if not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or [info.st_dev,info.st_ino]!=expected['identity']:raise GitFailure('Unsafe/changed attribute descriptor', diagnostic_code='apply_unsafe_changed_attribute_descriptor')
                check();before_effect();os.fchown(fd,value['uid'],value['gid'])
                info=os.fstat(fd);expected=dict(expected,uid=info.st_uid,gid=info.st_gid,mode=stat.S_IMODE(info.st_mode))
                self._advance_file(path,expected)
                check();os.fchmod(fd,value['mode'])
                expected['mode']=stat.S_IMODE(os.fstat(fd).st_mode);self._advance_file(path,expected);check()
                if expected['mode']!=value['mode']:raise GitFailure('Exact file mode is unsupported by this filesystem/runtime', diagnostic_code='apply_exact_file_mode_is_unsupported_by_this_filesystem_runtime')
                return expected
            finally:os.close(fd)

    def _recovery(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};record=operation.get('evidence') or {}
        if operation.get('command_id')==operation_id and record.get('operation_id')==operation_id and record.get('storage_tree'):
            record=dict(record,recovery_generation=ctx.read_state()['operation_generation'],recovery_version=ctx.addon_version())
            self._guard(ctx,record,True)
            if not record['storage_tree'].get('ready'):raise GitFailure('Private storage capture interrupted before ready; no live write authorized. Preserve partial Snapshot for inspection', diagnostic_code='apply_private_storage_capture_interrupted_before_ready_no_live_write_authorized_preserve_pa')
            StorageTree(ctx,record).baseline()
            self._guard(ctx,record,True)
            return record
        if operation.get('command_id')!=operation_id or record.get('operation_id')!=operation_id or not record.get('snapshot') or record.get('ref_owned') is not True or record.get('ref')!='refs/ha-ops/native-apply/'+operation_id:
            raise GitFailure('No proven Apply recovery resource; keep fence', diagnostic_code='apply_no_proven_apply_recovery_resource_keep_fence')
        if record.get('storage') and record.get('paths')!=['homeassistant/.storage/lovelace']:raise GitFailure('Historical storage recovery requires the exact legacy target', diagnostic_code='apply_historical_storage_recovery_requires_the_exact_legacy_target')
        record=dict(record,recovery_generation=ctx.read_state()['operation_generation'],recovery_version=ctx.addon_version())
        self._guard(ctx,record,True)
        if self.w.git._raw(('rev-parse',record['ref'])).strip().decode()!=record['snapshot']:
            raise GitFailure('Recovery ref changed; keep fence', diagnostic_code='apply_recovery_ref_changed_keep_fence')
        self._guard(ctx,record,True)
        manifest=json.loads(self.w.git._raw(('show',record['snapshot']+':manifest.json')))
        if manifest!=record['manifest'] or set(manifest)!=set(record['paths']):raise GitFailure('Recovery manifest changed', diagnostic_code='apply_recovery_manifest_changed')
        parent_manifest=json.loads(self.w.git._raw(('show',record['snapshot']+':parents.json')))
        if parent_manifest!=record.get('parent_manifest') or set(parent_manifest)!={row['path'] for row in record['parent_rows']}:raise GitFailure('Recovery parent manifest changed', diagnostic_code='apply_recovery_parent_manifest_changed')
        self._guard(ctx,record,True)
        return record

    def _rollback_before(self,ctx,record):
        before={}
        for path,entry in record['manifest'].items():
            if entry is None:
                before[path]=None
                continue
            raw=self._preimage(ctx, record, path, entry);self._guard(ctx,record,True)
            before[path]=dict(uid=entry['uid'],gid=entry['gid'],mode=entry['mode'],sha256=hashlib.sha256(raw).hexdigest())
        return before

    def _recovery_inputs(self,ctx,record):
        captured=self._capture(record['paths']);current=self._public_state(captured);before=self._rollback_before(ctx,record)
        for path,value in current.items():
            identity=None if captured[path] is None else captured[path]['identity']
            entry=record['manifest'][path]
            before_id=None if entry is None else entry['identity']
            restored=record.get('restored_files',{}).get(path,before_id)
            known_before=value==before[path] and identity==restored
            known_after=value==record.get('output',{}).get(path) and identity==record.get('output_ids',{}).get(path)
            pending=record.get('pending_installs',{}).get(path) or {}
            known_pending=((record.get('storage') is True or bool(record.get('app_service'))) and record.get('phase')=='rolling_back' and pending.get('operation_id')==record['operation_id'] and pending.get('phase')==record.get('phase')
                           and isinstance(before[path],dict) and pending.get('state')==before[path] and value==pending['state'] and identity==pending.get('identity'))
            if not known_after and not known_pending and not (known_before and (record.get('phase')=='rolling_back' or not record.get('output'))):
                raise GitFailure('Unknown changed output/identity; recovery remains fenced', diagnostic_code='apply_unknown_changed_output_identity_recovery_remains_fenced')
        parents=self._parent_states(record['parent_manifest'])
        for path,original in record['parent_manifest'].items():
            value=parents[path]
            if original is None:
                if value is not None:
                    if value['identity']!=record.get('created_parents',{}).get(path):raise GitFailure('Unowned new parent; preserve recovery fence', diagnostic_code='apply_unowned_new_parent_preserve_recovery_fence')
                    expected=record.get('parent_output',{}).get(path)
                    allowed=[record.get('created_parent_states',{}).get(path)]
                    if expected:allowed.append(self._attrs_only(expected))
                    if self._attrs_only(value) not in allowed:raise GitFailure('Unknown changed created parent attributes', diagnostic_code='apply_unknown_changed_created_parent_attributes')
                    allowed_names={candidate[len(path)+1:].split('/',1)[0] for candidate in record['paths']+list(record['parent_manifest']) if candidate.startswith(path+'/')}
                    with directory_at(self.w.git.root,path_bytes(path)) as fd:
                        with os.scandir(fd) as children:
                            for child in children:
                                if child.name not in allowed_names:raise GitFailure('Unknown child in operation-created parent; preserve it', diagnostic_code='apply_unknown_child_in_operation_created_parent_preserve_it')
                    self._guard(ctx,record,True)
            elif value is None:
                if record.get('parent_output',{}).get(path,'unknown') is not None:raise GitFailure('Unknown missing parent', diagnostic_code='apply_unknown_missing_parent')
            else:
                allowed_ids=[original['identity'],record.get('rollback_parents',{}).get(path)]
                if value['identity'] not in allowed_ids:raise GitFailure('Unknown replaced parent', diagnostic_code='apply_unknown_replaced_parent')
                output=record.get('parent_output',{}).get(path)
                allowed_attrs=[self._attrs_only(original)]
                if output:allowed_attrs.append(self._attrs_only(output))
                pending=record.get('parent_pending',{})
                if pending.get('path')==path and pending.get('identity')==value['identity']:allowed_attrs.extend(pending.get('outputs',[]))
                if self._attrs_only(value) not in allowed_attrs:raise GitFailure('Unknown changed parent attributes', diagnostic_code='apply_unknown_changed_parent_attributes')
        self._guard(ctx,record,True)
        return current,before,parents,captured

    def _unstarted(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};evidence=operation.get('evidence') or {}
        if evidence.get('storage_lifecycle') or evidence.get('app_lifecycle'):return None
        if (operation.get('command')!='native_apply' or operation.get('command_id')!=operation_id
                or evidence and (evidence.get('phase') not in {'admission','snapshotting'} or evidence.get('snapshot') or evidence.get('ref_owned'))):return None
        generation=operation.get('accepted_generation');worker=ctx.read_state()['operation_generation']
        ctx.operation_store.native_apply_ownership(operation_id,generation,worker)
        if operation.get('phase')!='recovery_required':raise GitFailure('Apply recovery phase changed', diagnostic_code='apply_apply_recovery_phase_changed')
        binding=self._binding(ctx);prepared=self.w._prepared()
        if evidence and (evidence.get('binding')!=binding or evidence.get('prepared')!=prepared):raise GitFailure('Unstarted Apply binding changed', diagnostic_code='apply_unstarted_apply_binding_changed')
        self.w._verify_index(prepared);self.w.save._source_fresh(ctx,prepared)
        ref='refs/ha-ops/native-apply/'+operation_id
        if self.w.git._raw(('rev-parse','--verify','--quiet',ref),allowed_returncodes=(0,1)).strip():raise GitFailure('Unproven recovery ref retained; no adoption or cleanup', diagnostic_code='apply_unproven_recovery_ref_retained_no_adoption_or_cleanup')
        ctx.operation_store.native_apply_ownership(operation_id,generation,worker)
        if self._binding(ctx)!=binding or self.w._prepared()!=prepared:raise GitFailure('Unstarted Apply binding changed during inspection', diagnostic_code='apply_unstarted_apply_binding_changed_during_inspection')
        return generation,worker

    def relevant_logs(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};record=operation.get('evidence') or {}
        if operation.get('command')!='native_apply' or operation.get('command_id')!=operation_id or record.get('operation_id')!=operation_id:
            raise GitFailure('Current Apply operation required for relevant logs', diagnostic_code='apply_current_apply_operation_required_for_relevant_logs')
        generation=ctx.read_state()['operation_generation'];started=record.get('started_at')
        if not isinstance(started,str):raise GitFailure('Operation interval unavailable; historical logs withheld', diagnostic_code='apply_operation_interval_unavailable_historical_logs_withheld')
        start=datetime.fromisoformat(started)
        if start.tzinfo is None:raise GitFailure('Operation interval timezone unavailable', diagnostic_code='apply_operation_interval_timezone_unavailable')
        status,raw=ctx.observe_supervisor('GET','/supervisor/logs?lines=500&format=timestamp&no_colors=1')
        after=ctx.read_state();active=after.get('active_operation') or {}
        if after['operation_generation']!=generation or active.get('command_id')!=operation_id or active.get('evidence',{}).get('started_at')!=started:
            raise GitFailure('Operation changed while reading logs; stale reply discarded', diagnostic_code='apply_operation_changed_while_reading_logs_stale_reply_discarded')
        if status!=200 or not isinstance(raw,str):raise GitFailure('Timestamped relevant Supervisor logs unavailable', diagnostic_code='apply_timestamped_relevant_supervisor_logs_unavailable')
        return filter_operation_logs(raw,start,datetime.now(timezone.utc))

    def _reboot_remaining(self,record):
        import math
        lifecycle=record.get('lifecycle') or {}
        try:
            dispatch=datetime.fromisoformat(lifecycle['dispatch_at'])
            deadline=lifecycle['deadline'];origin=lifecycle['monotonic']
            if (dispatch.tzinfo is None or type(deadline) not in (int,float) or type(origin) not in (int,float)
                    or not math.isfinite(deadline) or not math.isfinite(origin) or abs(deadline-dispatch.timestamp()-300)>.001):return 300
            # Monotonic time is host-wide on Linux and survives an App restart.
            elapsed=min(time.time()-dispatch.timestamp(),time.monotonic()-origin)
            if not math.isfinite(elapsed) or elapsed<0:return 300
            return max(0,300-int(elapsed))
        except (KeyError,ValueError,TypeError,OverflowError):return 300

    def recovery_status(self,ctx,record):
        lifecycle=record.get('lifecycle')
        if not lifecycle:return {}
        remaining=self._reboot_remaining(record)
        # Cached observations affect display only. Admission always observes afresh.
        cache=getattr(self,'_status_cache',None)
        key=(record['operation_id'],ctx.read_state()['operation_generation'])
        if not cache or cache[0]!=key or time.monotonic()-cache[1]>3:
            disposition=ctx.core_disposition();boot=ctx.host_boot_id();capability=ctx.host_reboot_available()
            cache=(key,time.monotonic(),disposition,boot,capability);self._status_cache=cache
        _,_,disposition,boot,capability=cache
        new_boot=bool(valid_boot_id(boot) and valid_boot_id(lifecycle.get('boot_id')) and boot!=lifecycle['boot_id'])
        return dict(remaining=remaining,core=disposition,new_boot=new_boot,
                    reboot_available=self._unsettled_restart(record) and valid_boot_id(boot) and valid_boot_id(lifecycle.get('boot_id')) and not new_boot and remaining==0 and disposition!='running' and capability and not record.get('reboot'),
                    verify_available=self._unsettled_restart(record) and disposition=='running' and (not record.get('reboot') or record['reboot'].get('outcome') in {'returned_error','never_sent'} or new_boot),rollback_blocked=self._unsettled_restart(record) and not new_boot,
                    reboot=record.get('reboot'),unknown_restart=lifecycle.get('outcome')=='unknown')

    def _lifecycle_recovery_guard(self,ctx,record):
        if record.get('app_service'):raise GitFailure('App lifecycle requires explicit stopped App recovery', diagnostic_code='apply_app_lifecycle_requires_explicit_stopped_app_recovery')
        if record.get('storage'):raise GitFailure('Storage lifecycle cannot use YAML Verify or reboot recovery', diagnostic_code='apply_storage_lifecycle_cannot_use_yaml_verify_or_reboot_recovery')
        self._guard(ctx,record,True)
        if not self._unsettled_restart(record):raise GitFailure('This recovery has no uncertain Core restart intent', diagnostic_code='apply_this_recovery_has_no_uncertain_core_restart_intent')

    def reboot(self,ctx,operation_id,confirmed):
        if confirmed is not True:raise GitFailure('Explicit host reboot confirmation required', diagnostic_code='apply_explicit_host_reboot_confirmation_required')
        record=self._recovery(ctx,operation_id);self._lifecycle_recovery_guard(ctx,record)
        if record.get('reboot'):raise GitFailure('Host reboot attempt is already consumed; never replay', diagnostic_code='apply_host_reboot_attempt_is_already_consumed_never_replay')
        status=self.recovery_status(ctx,record)
        if status['remaining'] or status['new_boot']:raise GitFailure('Original five-minute deadline not elapsed or host already rebooted', diagnostic_code='apply_original_five_minute_deadline_not_elapsed_or_host_already_rebooted')
        if not ctx.host_reboot_available():raise GitFailure('Host reboot capability unavailable', diagnostic_code='apply_host_reboot_capability_unavailable')
        self._lifecycle_recovery_guard(ctx,record)
        if ctx.core_disposition()=='running':raise GitFailure('Core is ready; host reboot is unavailable', diagnostic_code='apply_core_is_ready_host_reboot_is_unavailable')
        self._lifecycle_recovery_guard(ctx,record)
        # Recheck the durable record immediately before consuming this one attempt.
        current=(ctx.read_state().get('active_operation') or {}).get('evidence') or {}
        if current.get('reboot'):raise GitFailure('Host reboot attempt is already consumed', diagnostic_code='apply_host_reboot_attempt_is_already_consumed')
        boot=ctx.host_boot_id()
        if not valid_boot_id(boot) or boot!=record['lifecycle'].get('boot_id'):raise GitFailure('Host boot unavailable or changed; do not dispatch another reboot', diagnostic_code='apply_host_boot_unavailable_or_changed_do_not_dispatch_another_reboot')
        self._lifecycle_recovery_guard(ctx,record)
        record['reboot']=dict(outcome='unknown',dispatch_at=datetime.now(timezone.utc).isoformat(),force=False)
        try:
            self._phase(ctx,record,'host_reboot_intent',True)
            self._core_boundary(ctx,record,'unavailable',True,same_boot=True)
        except Exception:
            try:self._record_reboot_outcome(ctx,record,'never_sent')
            except Exception:pass
            raise
        try:ctx.host_reboot()
        except supervisor.HostRebootReturnedError as error:
            self._record_reboot_outcome(ctx,record,'returned_error',error.status)
            raise
        self._record_reboot_outcome(ctx,record,'returned_success',200)
        self._lifecycle_recovery_guard(ctx,record)
        self._phase(ctx,record,'host_reboot_requested',True)
        return dict(message='One non-forced host reboot requested. Reconnect only reads this recovery; no request repeats.')

    def _record_reboot_outcome(self,ctx,record,outcome,status=None):
        worker=record.get('recovery_generation',record['generation'])
        operation=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)
        evidence=operation.get('evidence') or {}
        if evidence.get('phase')!=record['phase'] or evidence.get('reboot')!=record.get('reboot'):raise GitFailure('Reboot owner changed before recording response', diagnostic_code='apply_reboot_owner_changed_before_recording_response')
        record['reboot'].update(outcome=outcome,http_status=status)
        self._persist(ctx, record['operation_id'],record['generation'],record,worker)

    def verify(self,ctx,operation_id,command_id=None):
        record=self._recovery(ctx,operation_id);self._lifecycle_recovery_guard(ctx,record)
        reboot=record.get('reboot') or {}
        if reboot and reboot.get('outcome') not in {'returned_error','never_sent'}:
            boot=ctx.host_boot_id();original=record['lifecycle'].get('boot_id')
            if not valid_boot_id(boot) or not valid_boot_id(original) or boot==original:raise GitFailure('A consumed host reboot may still execute; Verify requires a positively new host boot', diagnostic_code='apply_a_consumed_host_reboot_may_still_execute_verify_requires_a_positively_new_host_boot')
            self._lifecycle_recovery_guard(ctx,record)
        if ctx.lifecycle_remote_inflight():raise GitFailure('A Core lifecycle job is positively in flight; retain recovery', diagnostic_code='apply_a_core_lifecycle_job_is_positively_in_flight_retain_recovery')
        self._lifecycle_recovery_guard(ctx,record)
        if ctx.core_disposition()!='running':raise GitFailure('Core must be RUNNING to verify current configuration', diagnostic_code='apply_core_must_be_running_to_verify_current_configuration')
        self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        ctx.do_core_check()
        self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        if ctx.lifecycle_remote_inflight():raise GitFailure('A Core lifecycle job is in flight; retain recovery', diagnostic_code='apply_a_core_lifecycle_job_is_in_flight_retain_recovery')
        self._lifecycle_recovery_guard(ctx,record)
        if ctx.core_disposition()!='running':raise GitFailure('Core readiness changed during Verify Apply', diagnostic_code='apply_core_readiness_changed_during_verify_apply')
        self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        boot=ctx.host_boot_id()
        late_possible=not bool(valid_boot_id(boot) and valid_boot_id(record['lifecycle'].get('boot_id')) and boot!=record['lifecycle']['boot_id'])
        record['lifecycle'].update(configuration_verified=True,restart_count_verified=False,late_effect_possible=late_possible)
        message='Current configuration verified. Restart outcome/count remains unknown.'
        message+=(' A late same-boot restart cannot be ruled out.' if late_possible else ' A verified new host boot ended the original host request.')
        def final_guard():
            self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        self._complete_user_confirmation(ctx,record,command_id,message,final_guard)
        return dict(message=message,configuration_verified=True,restart_count_verified=False)

    def inspect(self,ctx,operation_id):
        action_logging.progress('inspect_recovery')
        self.clear_review()
        pending=self._storage_pending(ctx,operation_id)
        if pending is not None:
            status=self.storage_status(ctx,pending)
            return dict(message='Storage lifecycle inspected; no live-write intent recorded. Explicit Roll Back closes this no-write operation without starting Core. Any partial private Snapshot is retained for inspection.',operation_id=operation_id,rollback_available=not status['rollback_blocked'],reason=status['reason'])
        if self._unstarted(ctx,operation_id):return dict(message='Apply interrupted before live write intent; unchanged prepared index verified',rollback_available=True,unstarted=True)
        record=self._recovery(ctx,operation_id)
        if record.get('app_service'):
            self._app_guard(ctx,record,True)
            self._recovery_inputs(ctx,record)
            return dict(message='Verified App recovery inspected without effects; Roll Back leaves the App stopped',operation_id=operation_id,rollback_available=True)
        if record.get('storage_tree'):
            status=self.storage_status(ctx,record);available=not status['rollback_blocked'];reason=status['reason']
            try:outcome,live,stage=StorageTree(ctx,record).observation()
            except (GitFailure,OSError,ValueError) as error:
                action_logging.capture(error,fatal=False);available=False;reason=action_logging.safe_error(error,fatal=False);outcome='unknown'
            return dict(message='Roll Back rewinds ALL .storage changes since the stopped Snapshot, including credentials and integration settings. Core remains stopped. Private copies can be included in whole-config backups.',operation_id=operation_id,rollback_available=available,reason=reason,recovery_status=status,storage_tree_outcome=outcome,storage_entries=record['storage_tree']['entries'],storage_bytes=record['storage_tree']['bytes'])
        try:
            current,before,parents,captured=self._recovery_inputs(ctx,record);available=True;reason=''
        except GitFailure as error:
            action_logging.capture(error,fatal=False)
            current=self._public_state(self._capture(record['paths']));available=False;reason=action_logging.safe_error(error,fatal=False)
        status=self.recovery_status(ctx,record)
        if record.get('storage'):
            try:
                self._storage_rollback_allowed(ctx,record)
                if ctx.core_disposition()!='stopped':raise GitFailure('Storage rollback requires positively stopped Core', diagnostic_code='apply_storage_rollback_requires_positively_stopped_core')
            except (GitFailure,RuntimeError) as error:
                action_logging.capture(error,fatal=False);available=False;reason=action_logging.safe_error(error,fatal=False)
        if status.get('rollback_blocked'):available=False;reason='Original restart may still execute on this host boot. Verify current configuration when Core is ready, or wait and explicitly reboot HA.'
        return dict(recovery_status=status,message=('Restore' if record.get('write_policy')=='restore' else 'Apply')+' recovery inspected; no writes performed',operation_id=operation_id,current=current,rollback_available=available,reason=reason)

    def resolve(self,ctx,operation_id,rollback,command_id=None,confirmed=None,confirmation_id=None):
        self.clear_review()
        pending=self._storage_pending(ctx,operation_id)
        if pending is not None:
            self._storage_bind(ctx,pending,True)
            outcome=(pending.get('storage_lifecycle',{}).get('stop') or {}).get('outcome')
            if not rollback or outcome not in {'returned_success','never_sent'} or not self._storage_no_write(pending):raise GitFailure('Uncertain storage lifecycle cannot be abandoned', diagnostic_code='apply_uncertain_storage_lifecycle_cannot_be_abandoned')
            disposition='stopped' if outcome=='returned_success' else ctx.core_disposition()
            if disposition not in {'running','stopped'}:raise GitFailure('Core disposition is unknown; no-write closure withheld', diagnostic_code='apply_core_disposition_is_unknown_no_write_closure_withheld')
            packed=self.w._read_file(self.w.git.git_dir,b'packed-refs',missing=True)
            def no_ref():
                if (self.w._read_file(self.w.git.git_dir,('refs/ha-ops/native-apply/'+operation_id).encode(),missing=True) is not None
                        or self.w._read_file(self.w.git.git_dir,b'packed-refs',missing=True)!=packed):raise GitFailure('Storage snapshot authority changed', diagnostic_code='apply_storage_snapshot_authority_changed')
            self._core_boundary(ctx,pending,disposition,True,no_ref)
            message=('No files written; Core remains stopped. Start Core and review again.' if outcome=='returned_success' else 'No Stop command sent; no files written. Core is observed '+disposition+'. Review again.')
            proof=dict(ok=True,message=message,rolled_back=False,storage_lifecycle=pending.get('storage_lifecycle'))
            if pending.get('storage_tree'):
                message+=' Partial private checkpoint resources are retained for explicit inspection; no cleanup was attempted.'
                proof.update(message=message,private_checkpoint=dict(name=pending['storage_tree'].get('name'),identity=pending['storage_tree'].get('identity'),cleanup='retained'))
            ctx.operation_store.complete_native_apply_operation(operation_id,pending['generation'],proof,pending['recovery_generation'])
            return dict(message=message,rolled_back=False)
        unstarted=self._unstarted(ctx,operation_id)
        if unstarted:
            generation,worker=unstarted
            ctx.operation_store.complete_native_apply_operation(operation_id,generation,dict(ok=True,message='Apply abandoned before live write intent; no effects repeated'),worker)
            return dict(message='Unstarted Apply safely abandoned',rolled_back=False)
        record=self._recovery(ctx,operation_id)
        if record.get('app_service'):
            if not rollback:raise GitFailure('App lifecycle cannot be left as is', diagnostic_code='apply_app_lifecycle_cannot_be_left_as_is')
            return self._resolve_app(ctx,record)
        if record.get('storage_tree'):
            if not rollback:return self._storage_accept(ctx,record,confirmed,command_id,confirmation_id)
            record['storage_rollback_command_id']=command_id
            return self._resolve_storage_tree(ctx,record)
        if record.get('storage'):
            self._storage_bind(ctx,record,True)
            if not rollback:raise GitFailure('Storage lifecycle cannot be left as is', diagnostic_code='apply_storage_lifecycle_cannot_be_left_as_is')
            self._storage_rollback_allowed(ctx,record)
        if self._unsettled_restart(record):
            if not rollback:raise GitFailure('Uncertain restart cannot be left as is; use Verify Apply or guarded Roll Back', diagnostic_code='apply_uncertain_restart_cannot_be_left_as_is_use_verify_apply_or_guarded_roll_back')
            boot=ctx.host_boot_id();original=record['lifecycle'].get('boot_id')
            if not valid_boot_id(boot) or not valid_boot_id(original) or boot==original:raise GitFailure('Restart may still execute on this host boot; retain recovery until a verified new boot', diagnostic_code='apply_restart_may_still_execute_on_this_host_boot_retain_recovery_until_a_verified_new_boot')
        current,before,parents,captured=self._recovery_inputs(ctx,record)
        if rollback and record.get('selected_directories'):
            # Only promote the exact states independently recognized by the
            # original snapshot, per-syscall outputs or durable pending intent.
            self._expect_parents(parents)
            record['parent_output']=dict(parents)
            record.pop('parent_pending',None)
        if rollback:
            disposition=ctx.core_disposition();self._guard(ctx,record,True)
            if record.get('storage') and disposition!='stopped':raise GitFailure('Storage rollback requires positively stopped Core', diagnostic_code='apply_storage_rollback_requires_positively_stopped_core')
            if disposition not in {'running','stopped'}:raise GitFailure('Core disposition unknown; rollback withheld before file effects', diagnostic_code='apply_core_disposition_unknown_rollback_withheld_before_file_effects')
            record['rollback_disposition']=disposition
            self._phase(ctx,record,'rolling_back',True)
            if ctx.core_disposition()!=disposition:raise GitFailure('Core disposition changed before rollback', diagnostic_code='apply_core_disposition_changed_before_rollback')
            self._guard(ctx,record,True)
            # Recreate only recorded preexisting parents; every mkdir requires
            # absence and is durably associated with this recovery worker.
            for path,original in sorted(record['parent_manifest'].items(),key=lambda item:item[0].count('/')):
                if original is not None and parents[path] is None:parents[path]=self._mkdir_owned(ctx,record,path,True,expected_parents=parents)
            for path,entry in record['manifest'].items():
                if current[path]==before[path]:continue
                self._guard(ctx,record,True)
                raw=None if entry is None else self._preimage(ctx, record, path, entry)
                observed=self._install_raw(ctx,record,path,raw,entry,parents,captured[path],True)
                captured[path]=observed
                record.setdefault('restored_files',{})[path]=None if observed is None else observed['identity']
                self._phase(ctx,record,'rolling_back',True)
            for path,original in sorted(record['parent_manifest'].items(),key=lambda item:-item[0].count('/')):
                self._guard(ctx,record,True)
                self._expect_parents(parents)
                current_parent=self._parent_states([path])[path]
                if original is None and current_parent is not None:
                    if current_parent['identity']!=record.get('created_parents',{}).get(path):raise GitFailure('Unowned created directory', diagnostic_code='apply_unowned_created_directory')
                    parent,_,leaf=path_bytes(path).rpartition(b'/')
                    with directory_at(self.w.git.root,parent) as directory:
                        self._guard(ctx,record,True)
                        self._expect_parents(parents)
                        self._core_boundary(ctx,record,disposition,True,lambda:self._expect_parents(parents))
                        os.rmdir(leaf,dir_fd=directory)  # never remove unknown/nonempty children
                    parents[path]=None
                    record.setdefault('removed_parents',[]).append(path)
                    self._phase(ctx,record,'rolling_back',True)
                elif original is not None and self._attrs_only(current_parent)!=self._attrs_only(original):
                    parents[path]=self._parent_attrs(ctx,record,path,original,True,expected=current_parent)
            ctx.do_core_check();self._guard(ctx,record,True)
            if ctx.core_disposition()!=disposition:raise GitFailure('Core disposition changed during rollback; no lifecycle compensation is attempted', diagnostic_code='apply_core_disposition_changed_during_rollback_no_lifecycle_compensation_is_attempted')
            self._guard(ctx,record,True)
            if disposition=='running':
                def restored_readback():
                    if self._public_state(self._capture(record['paths']))!=before:raise GitFailure('Rollback output changed before reload', diagnostic_code='apply_rollback_output_changed_before_reload')
                    self._expect_parents(parents)
                self._reload_after_validation(ctx,record,True,restored_readback)
            if ctx.core_disposition()!=disposition:raise GitFailure('Core disposition changed after rollback; retain recovery', diagnostic_code='apply_core_disposition_changed_after_rollback_retain_recovery')
            self._guard(ctx,record,True)
            if self._public_state(self._capture(record['paths']))!=before:raise GitFailure('Rollback output changed during validation/reload; retain evidence', diagnostic_code='apply_rollback_output_changed_during_validation_reload_retain_evidence')
            after_parents=self._parent_states(record['parent_manifest'])
            if any(self._attrs_only(after_parents[path])!=self._attrs_only(value) for path,value in record['parent_manifest'].items()):raise GitFailure('Rollback parent readback mismatch', diagnostic_code='apply_rollback_parent_readback_mismatch')
        self._guard(ctx,record,True)
        self._finish(ctx,record,'Rolled back' if rollback else 'Unexpected Apply result explicitly left as is',True)
        return dict(message='Rolled back' if rollback else 'Left as is',rolled_back=rollback)

    def _storage_terminal(self,ctx,record,proof,worker):
        original=proof['message']
        proof=dict(proof,message=original+'. Private Snapshot cleanup pending; protected copies may remain.',private_checkpoint=dict(name=record['storage_tree']['name'],identity=record['storage_tree']['identity'],cleanup='pending'))
        if record.get('live_write_warning'):proof['live_write_warning']=record['live_write_warning']
        ctx.operation_store.complete_native_apply_operation(record['operation_id'],record['generation'],proof,worker)
        try:
            StorageTree(ctx,record).cleanup(started=(record.get('storage_lifecycle') or {}).get('configuration_verified') is True)
            settled=dict(proof,message=original+'; Snapshot discarded',private_checkpoint=dict(proof['private_checkpoint'],cleanup='removed'))
        except Exception as error:
            action_logging.capture(error,fatal=False)
            settled=dict(proof,message=original+'. Private Snapshot cleanup incomplete; protected copies retained for explicit inspection.',private_checkpoint=dict(proof['private_checkpoint'],cleanup='retained'))
        ctx.operation_store.update_command(record['operation_id'],'terminal',settled)
        return settled

    def _resolve_storage_tree(self,ctx,record):
        self.strict=None
        self._storage_bind(ctx,record,True)
        tree=StorageTree(ctx,record);authority={}
        def stopped():
            self._storage_rollback_allowed(ctx,record)
            self._core_boundary(ctx,record,'stopped',True)
            authority['value']=self._boundary_inputs(ctx,record,True)
        def local_guard():
            if self._boundary_inputs(ctx,record,True)!=authority.get('value'):raise GitFailure('Storage recovery authority changed during final local tree readback', diagnostic_code='apply_storage_recovery_authority_changed_during_final_local_tree_readback')
        stopped()
        restored=tree.restore(lambda phase:self._phase(ctx,record,phase,True),stopped,self.checkpoint,local_guard)
        def readback():
            if tree.observation()[0]!='after' or tree.inventory(tree.config/'.storage')!=restored:raise GitFailure('Whole storage rollback changed before completion', diagnostic_code='apply_whole_storage_rollback_changed_before_completion')
        self._core_boundary(ctx,record,'stopped',True,readback)
        self.checkpoint('storage_tree_before_terminal')
        self._core_boundary(ctx,record,'stopped',True,readback)
        proof=dict(ok=True,message='Whole .storage restored exactly; Core remains stopped',rolled_back=True,storage_tree_receipt=dict(seal=restored['seal'],entries=restored['entries'],bytes=restored['bytes'],live_identity=restored['ids']['.'],core='stopped'),storage_tree_seal=record['storage_tree']['seal'],storage_lifecycle=record['storage_lifecycle'],journal=record.get('journal',[]))
        record['storage_restored']=restored
        record['storage_rollback_sequence']=self._storage_sequence(record)
        record['storage_rollback_generation']=record['recovery_generation']
        record.setdefault('storage_rollback_receipts',[]).append(dict(proof['storage_tree_receipt'],sequence=record['storage_rollback_sequence']))
        record['storage_rollback_receipt']=proof['storage_tree_receipt']
        self._phase(ctx,record,'storage_rolled_back',True)
        return dict(message=proof['message']+'; private Snapshot retained; confirm Start Core separately',rolled_back=True,storage_tree_receipt=proof['storage_tree_receipt'])

    def _finish(self,ctx,record,message,recovery=False):
        if record.get('storage_tree'):
            StorageTree(ctx,record).baseline()
            self._await_user_confirmation(ctx,record,recovery)
            return
        self._guard(ctx,record,recovery)
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        if (not recovery and record['service_policy']['restart'] or recovery and record.get('lifecycle',{}).get('configuration_verified') and record.get('phase')!='rolling_back'):self._expect_output(record)
        if recovery and record.get('phase')=='rolling_back':
            current,before,parents,captured=self._recovery_inputs(ctx,record)
            self._guard(ctx,record,True)
            if current!=before or self._capture(record['paths'])!=captured:raise GitFailure('Rollback changed before terminal publication', diagnostic_code='apply_rollback_changed_before_terminal_publication')
            if any(self._attrs_only(parents[path])!=self._attrs_only(value) for path,value in record['parent_manifest'].items()):raise GitFailure('Rollback parent changed before completion', diagnostic_code='apply_rollback_parent_changed_before_completion')
            if ctx.core_disposition()!=record.get('rollback_disposition'):raise GitFailure('Core disposition changed before rollback completion', diagnostic_code='apply_core_disposition_changed_before_rollback_completion')
            self._guard(ctx,record,True)
            if self._capture(record['paths'])!=captured or self._parent_states(parents)!=parents:raise GitFailure('Rollback outputs changed after final observation', diagnostic_code='apply_rollback_outputs_changed_after_final_observation')
        if recovery and record.get('phase')=='rolling_back':
            def rollback_readback():
                if self._capture(record['paths'])!=captured or self._parent_states(parents)!=parents:raise GitFailure('Rollback changed at final disposition boundary', diagnostic_code='apply_rollback_changed_at_final_disposition_boundary')
            self._core_boundary(ctx,record,record['rollback_disposition'],True,rollback_readback)
        elif not recovery and record.get('storage'):
            self._core_boundary(ctx,record,'running')
            record['storage_lifecycle']['configuration_verified']=True
        elif not recovery and record['service_policy']['restart'] or recovery and record.get('lifecycle',{}).get('configuration_verified'):
            self._core_boundary(ctx,record,'running',recovery,lambda:self._expect_output(record))
            record['lifecycle']['configuration_verified']=True
            if not recovery:
                record['journal'].append(dict(at=datetime.now(timezone.utc).isoformat(),phase='core_ready'))
        proof=dict(ok=True,message=message,snapshot=record['snapshot'],recovery_ref=record['ref'],journal=record.get('journal',[]))
        if record.get('live_write_warning'):proof['live_write_warning']=record['live_write_warning']
        if record.get('storage_lifecycle'):proof['storage_lifecycle']=dict(record['storage_lifecycle'])
        if record.get('lifecycle'):proof['lifecycle']=dict(record['lifecycle'])
        if record.get('user_confirmation'):proof['user_confirmation']=dict(record['user_confirmation'])
        if record.get('reboot'):proof['reboot']=dict(record['reboot'])
        if record.get('selected_directories') and not recovery and not record.get('storage'):
            # _finish's final ownership/source guard may block after all caller
            # readbacks. Verify exact known outputs again before completion.
            self._expect_output(record)
        ctx.operation_store.complete_native_apply_operation(record['operation_id'],record['generation'],proof,worker)
        # Terminal proof is durable before retiring its sole reachable resource.
        # Failure here retains an owned ref; startup never cleans it by prefix.
        try:
            state=ctx.read_state();terminal=(state.get('command_records') or {}).get(record['operation_id']) or {}
            if (state.get('operation_generation')==worker and not state.get('active_operation')
                    and ctx.operation_store.readiness_snapshot()['status']=='repaired'
                    and terminal.get('status')=='terminal' and terminal.get('result')==proof
                    and self._binding_matches(ctx,record,recovery)):
                self.w.git._raw(('update-ref','-d',record['ref'],record['snapshot']))
        except Exception as error:
            action_logging.capture(error,fatal=False)
            pass  # Completed resolution remains durable; retained ref is safe.


def filter_operation_logs(raw,start,end):
    """Only aware interval timestamps and their bounded continuations are shown."""
    import re,unicodedata
    raw=re.sub(r'(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)','',raw)
    raw=''.join(c for c in raw if c in '\n\t' or unicodedata.category(c) not in {'Cc','Cf'})
    def bounded(value,limit):return value.encode('utf8')[:limit].decode('utf8','ignore')
    pattern=re.compile(r'^\[?(\d{4}-\d\d-\d\d[T ]\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:?\d\d))\]?\s*(.*)$')
    physical_lines=raw.splitlines()
    rows=[];accepted=None;reliable=False;truncated=len(raw.encode())>65536 or len(physical_lines)>500
    for line in physical_lines[-500:]:
        match=pattern.match(line)
        if match:
            reliable=True;accepted=None
            try:stamp=datetime.fromisoformat(match[1].replace('Z','+00:00'))
            except ValueError:continue
            if stamp.tzinfo is not None and start<=stamp<=end:
                accepted=[stamp.isoformat(),bounded(match[2],2048)];rows.append(accepted)
                truncated=truncated or len(match[2].encode())>2048
        elif accepted is not None and line[:1].isspace():
            joined=accepted[1]+'\n'+line
            accepted[1]=bounded(joined,4096);truncated=truncated or len(joined.encode())>4096
        else:accepted=None
    if not reliable:raise GitFailure('Reliable timestamps unavailable; unrelated historical logs withheld', diagnostic_code='apply_reliable_timestamps_unavailable_unrelated_historical_logs_withheld')
    counts={};result=[];size=0
    for timestamp,message in rows[-200:]:
        key=timestamp+' '+message;counts[key]=counts.get(key,0)+1
        text=timestamp+' '+message;size+=len(text.encode())
        if size>65536:truncated=True;break
        result.append(dict(id=hashlib.sha256((key+'#'+str(counts[key])).encode()).hexdigest(),text=text))
    return dict(lines=result,warning='Bounded log window may contain gaps or truncation.' if truncated or len(rows)>200 else '',
                interval='Interval-relevant Supervisor entries; these do not establish request attribution.')
