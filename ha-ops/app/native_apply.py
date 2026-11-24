"""Native exact-patch Apply with explicit owned recovery; no startup effects."""
import base64
import hashlib
import json
import os
import secrets
import stat
import time
from datetime import datetime, timezone
from pathlib import Path

import backups
import policies
import supervisor
import manifest as manifest_logic
from native_git import GitFailure
from native_paths import directory_at, path_bytes, refusal
from native_preview import _observe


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
            raise GitFailure('Native mounts differ from actual App targets; Apply unavailable')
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
            if refusal(raw): raise GitFailure('Unsafe Apply target')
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
                        raise GitFailure('Apply currently requires bounded nonlinked regular files')
                    content = bytearray()
                    while True:
                        part = os.read(fd, 65536)
                        if not part: break
                        content.extend(part)
                        if len(content) > BLOB_LIMIT: raise GitFailure('Apply raw file limit exceeded')
                    final=os.fstat(fd)
                    if (final.st_dev,final.st_ino,final.st_size,final.st_mtime_ns,final.st_ctime_ns)!=(info.st_dev,info.st_ino,info.st_size,info.st_mtime_ns,info.st_ctime_ns):raise GitFailure('Selected descriptor changed during raw capture')
                    total += len(content)
                    if total > TOTAL_CAPTURE_LIMIT:raise GitFailure('Apply aggregate raw snapshot limit exceeded')
                    result[path] = dict(raw=bytes(content), uid=info.st_uid, gid=info.st_gid, mode=stat.S_IMODE(info.st_mode), identity=[info.st_dev,info.st_ino])
                finally: os.close(fd)
            if _observe(self.w.git.root, raw) != observed:
                raise GitFailure('Apply input changed while observed')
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
        if self._capture([path])[path]!=expected:raise GitFailure('Live target changed after wait; preserve unknown bytes/identity')

    def _expect_parents(self,expected):
        if self._parent_states(expected)!=expected:raise GitFailure('Parent state changed after wait; preserve unknown attributes/identity')

    def _guard(self, ctx, record, recovery=False):
        if record.get('phase') in {'before_live_write','rolling_back'} and 'reserve_bytes' in record:
            result = self._admit_capacity(ctx,record,record['reserve_bytes'],recovery)
        else: result = self._fresh_guard(ctx,record,recovery)
        self._strict_check(record)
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
            if self._capture(record['paths'])!=self.strict['current']:raise GitFailure('Restore selected inputs changed after wait; new review required')

    def _remember_expected(self):
        if not self.strict:return
        record=self.strict['record'];ctx=self.strict['ctx']
        record['output']=self._public_state(self.strict['current'])
        record['output_ids']={path:None if value is None else value['identity'] for path,value in self.strict['current'].items()}
        record['parent_output']=dict(self.strict['parents'])
        ctx.operation_store.update_native_apply_operation(record['operation_id'],record['generation'],record,record['generation'])

    def _advance_file(self,path,value):
        if self.strict:
            self.strict['current'][path]=value
            self._remember_expected()

    def _advance_parent(self,path,value):
        if self.strict:
            self.strict['parents'][path]=value
            self._remember_expected()

    def _fresh_guard(self, ctx, record, recovery=False):
        operation = ctx.operation_store.native_apply_ownership(record['operation_id'], record['generation'], record.get('recovery_generation', record['generation']) if recovery else record['generation'])
        if operation.get('phase') != ('recovery_required' if recovery else 'dispatching'):raise GitFailure('Apply dispatch phase changed')
        if not self._binding_matches(ctx,record,recovery):
            raise GitFailure('Apply mount binding changed; retain recovery evidence')
        for key in ('created_parents','rollback_parents'):
            owned=record.get(key,{})
            for path,value in self._parent_states(owned).items():
                if path in record.get('removed_parents',[]):continue
                if value is None or value['identity']!=owned[path]:raise GitFailure('Owned Apply parent identity changed')
        self.w.save._source_fresh(ctx, record['prepared'])
        if (self.w._read_file(self.w.data, b'selection.json') != record['scope'].encode()
                or hashlib.sha256(self.w._index()).hexdigest() != record['index']):
            raise GitFailure('Apply source/scope/index changed; retain recovery evidence')
        if not self._binding_matches(ctx,record,recovery): raise GitFailure('Apply mounts changed after source check')
        operation = ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record.get('recovery_generation',record['generation']) if recovery else record['generation'])
        evidence=operation.get('evidence') or {}
        if evidence and (evidence.get('phase') != record['phase'] or any(evidence.get(key)!=record.get(key) for key in ('binding','paths','snapshot','ref') if key in evidence)):
            raise GitFailure('Apply phase/evidence changed; obsolete worker refused')
        if record.get('ref_owned'):
            expected_ref='refs/ha-ops/native-apply/'+record['operation_id']
            if record.get('ref')!=expected_ref:raise GitFailure('Recovery ref binding changed')
            tracking='refs/remotes/origin/'+record['prepared']['branch']
            refs=self.w.git._raw(('show-ref','--verify',tracking,expected_ref))
            actual={row.split(b' ',1)[1].decode():row.split(b' ',1)[0].decode() for row in refs.splitlines() if b' ' in row}
            if actual!={tracking:record['prepared']['source'],expected_ref:record['snapshot']}:raise GitFailure('Owned recovery/source ref changed')
            if (self.w._prepared()!=record['prepared'] or self.w._read_file(self.w.data,b'selection.json').decode()!=record['scope'] or hashlib.sha256(self.w._index()).hexdigest()!=record['index'] or not self._binding_matches(ctx,record,recovery)):raise GitFailure('Apply binding changed during recovery-ref wait')
        options=ctx.load_options()
        self.w._check_configuration(record['prepared'],options)
        if record.get('service_policy') != self._service_policy(options,record.get('policy_target')) or options.get('manifest_path','ha-ops.json')!=record.get('manifest_path'): raise GitFailure('Apply service policy changed')
        if record.get('backup_policy') != backups.policy_identity(options,ctx.option_bool):raise GitFailure('Apply backup policy changed; new review required')
        if ctx.addon_version()!=record.get('recovery_version' if recovery else 'version'):raise GitFailure('Apply worker version changed; old authority expired')
        if not recovery:ctx.enforce_apply_limits(options,{'deletions':sum(row['deletion'] for row in record['attributes'])})
        return ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],record.get('recovery_generation',record['generation']) if recovery else record['generation'])

    def _policy_target(self,prepared,options):
        path=path_bytes(options.get('manifest_path','ha-ops.json'))
        if refusal(b'homeassistant/'+path):raise GitFailure('Unsafe source policy path')
        row=self.w.git._raw(('ls-tree','-z',prepared['source'],'--',path.decode())).rstrip(b'\0')
        if not row:
            target=manifest_logic.default_homeassistant_manifest(options)['targets'][0]
            if target.get('source')!='homeassistant':raise GitFailure('Default HA policy mapping differs from actual native root')
            return None
        header,sep,actual=row.partition(b'\t');fields=header.split()
        if not sep or actual!=path or len(fields)!=3 or fields[0] not in (b'100644',b'100755') or fields[1]!=b'blob':raise GitFailure('Unqualified source policy object')
        value=json.loads(self.w.git._raw(('cat-file','blob',fields[2].decode())))
        targets=value.get('targets') if isinstance(value,dict) else None
        if not isinstance(targets,list):raise GitFailure('Source policy target list unavailable')
        candidates=[target for target in targets if isinstance(target,dict) and target.get('type')=='homeassistant']
        if len(candidates)!=1 or candidates[0].get('source')!='homeassistant':raise GitFailure('Ambiguous/unqualified HA policy mapping; Apply disabled')
        return candidates[0]

    def _service_policy(self, options, target=None):
        target=manifest_logic.default_homeassistant_manifest(options)['targets'][0] if target is None else target
        if target.get('source')!='homeassistant':raise GitFailure('HA policy mapping changed')
        effective=policies.homeassistant_lifecycle_policy(target,options)
        return dict(effective,restart=effective['restart_core_after_apply'],reload_yaml=effective['reload_yaml_after_apply'],rollback_restart=effective['restart_core_after_rollback'],rollback_reload_yaml=effective['reload_yaml_after_rollback'])

    def _phase(self, ctx, record, phase, recovery=False):
        self._guard(ctx, record, recovery)
        self._status_cache=None
        record['phase'] = phase
        journal=record.setdefault('journal',[])
        if not journal or journal[-1]['phase']!=phase:journal.append(dict(at=datetime.now(timezone.utc).isoformat(),phase=phase))
        record['journal']=journal[-80:]
        ctx.operation_store.update_native_apply_operation(record['operation_id'], record['generation'], record, record.get('recovery_generation', record['generation']) if recovery else record['generation'])
        self.checkpoint(phase)
        self._guard(ctx, record, recovery)

    def _check(self, patch, reverse=False):
        if patch:
            self.w.git._raw(('-C', str(self.w.git.root), 'apply', '--check', '--binary') + (('--reverse',) if reverse else ()) + ('-',), input_bytes=patch)

    def _capacity(self, ctx, record, sizes):
        # Both object/journal and every selected target filesystem need reserves.
        for path in [self.w.data,self.w.git.git_dir] + [self.w.git.root / p.rsplit('/',1)[0] for p in record['paths']]:
            while not path.exists():path=path.parent
            with directory_at(path) as fd:
                info = os.fstatvfs(fd)
            if info.f_bavail * info.f_frsize < 8*1024*1024 + sizes*3 + len(record['parent_rows'])*max(info.f_frsize,4096)*3 or info.f_favail < (len(record['paths'])+len(record['parent_rows']))*3+32:
                raise GitFailure('Insufficient blocks/inodes for Apply and recovery')

    def review(self, ctx, selected):
        self.clear_review()
        epoch=self.epoch;version=ctx.addon_version()
        if not isinstance(selected,list) or not selected or len(selected)>2000 or any(not isinstance(path,str) for path in selected) or len(set(selected))!=len(selected):
            raise GitFailure('Choose a bounded nonempty file set')
        binding = self._binding(ctx)
        prepared=self.w._prepared()
        if not prepared:raise GitFailure('Prepare a native source before Apply')
        configuration=ctx.load_options();policy_target=self._policy_target(prepared,configuration)
        service_policy=self._service_policy(configuration,policy_target)
        if service_policy['rollback_restart']:raise GitFailure('Core-restart rollback remains unqualified and disabled')
        self.w.save._source_fresh(ctx,prepared)
        scope_raw=self.w._read_file(self.w.data,b'selection.json').decode()
        index_digest=hashlib.sha256(self.w._index()).hexdigest()
        generation=ctx.read_state()['operation_generation']
        preview = self.w.preview(ctx.load_options(), exact_paths=selected)
        if preview['source']!=prepared['source']:raise GitFailure('Apply source changed during review')
        rows = {row['path']:row for row in preview['patches']}
        if any(path not in rows for path in selected): raise GitFailure('Apply selection no longer eligible')
        # Stop-dependent/App-service paths require the outstanding real M27 lab.
        for path in selected:
            raw=path_bytes(path)
            if not raw.startswith(b'homeassistant/') or b'.storage' in raw.split(b'/'):
                raise GitFailure('Core-stop/App-service Apply is unqualified and disabled')
            if service_policy['restart'] and not path.endswith(('.yaml','.yml')):raise GitFailure('Core restart is qualified only for ordinary reviewed YAML Apply')
        tree=self.w._tree(prepared['source']);patches=[];patch_paths=[];attributes=[];parent_targets={};target_bytes=0
        file_metadata_required=False
        current=self._capture(selected)
        for path in sorted(selected):
            row=rows[path];target=row['metadata']['before']
            creation=current[path] is None and path.encode() in tree
            if creation and target is None:raise GitFailure('Same-source creation metadata unavailable; Apply withheld')
            file_metadata_required=file_metadata_required or creation
            for parent in row['parents']:
                parent_targets[parent['path']]=parent['before']
            options=('--no-ext-diff','--no-textconv','--no-renames','--no-color','--binary','--full-index','--no-relative','--src-prefix=a/','--dst-prefix=b/')
            patch=(self.w.git._raw(('diff','-R')+options+(prepared['source'],'--',path)) if path.encode() in tree else self.w.git._raw(('-C',str(self.w.git.root),'diff','--no-index','-R')+options+('--','/dev/null',path),allowed_returncodes=(0,1)))
            if path.encode() in tree:
                size=int(self.w.git._raw(('cat-file','-s',tree[path.encode()][1].decode())).strip())
                target_bytes+=size
                if size>BLOB_LIMIT or target_bytes>TOTAL_CAPTURE_LIMIT:raise GitFailure('Apply target byte budget exceeded')
            patches.append(patch)
            if patch:patch_paths.append(path)
            if sum(map(len,patches))>1024*1024:raise GitFailure('Bounded Apply patch required')
            desired={key:(int(target[key],8) if key=='mode' else target[key]) for key in ('uid','gid','mode')} if target else {}
            changes={key:dict(before=current[path][key],after=value) for key,value in desired.items() if current[path] is not None and current[path][key]!=value}
            attributes.append(dict(path=path,current=self._attrs_only(current[path]),target=target,changes=changes,creation=creation,deletion=path.encode() not in tree))
        parents=self._parent_states(parent_targets)
        parent_rows=[]
        for path,target in sorted(parent_targets.items()):
            creation=parents[path] is None
            if creation and target is None:raise GitFailure('Same-source required parent metadata unavailable; Apply withheld')
            desired={key:(int(target[key],8) if key=='mode' else target[key]) for key in ('uid','gid','mode')} if target else {}
            changes={key:dict(before=parents[path][key],after=value) for key,value in desired.items() if parents[path] is not None and parents[path][key]!=value}
            parent_rows.append(dict(path=path,current=self._attrs_only(parents[path]),target=target,changes=changes,creation=creation))
        patch=b''.join(patches)
        if len(patch)>1024*1024: raise GitFailure('Bounded Apply patch required')
        if patch:
            numstat=self.w.git._raw(('-C',str(self.w.git.root),'apply','--numstat','-z','--binary','-'),input_bytes=patch)
            if not numstat.endswith(b'\0'):raise GitFailure('Malformed Git patch path evidence')
            actual=[]
            for row in numstat[:-1].split(b'\0'):
                fields=row.split(b'\t',2)
                if len(fields)!=3 or any(value!=b'-' and not value.isdigit() for value in fields[:2]):raise GitFailure('Malformed Git patch path evidence')
                actual.append(path_bytes(fields[2]).decode('utf8','strict'))
            if sorted(actual)!=sorted(patch_paths):raise GitFailure('Git patch paths differ from exact selected paths')
        self._check(patch)
        status,slug,backup_policy=backups.read_only_admission(ctx,ctx.load_options())
        self.w.save._source_fresh(ctx,prepared)
        if (self._binding(ctx)!=binding or self.w._prepared()!=prepared or self.w._read_file(self.w.data,b'selection.json').decode()!=scope_raw or hashlib.sha256(self.w._index()).hexdigest()!=index_digest or ctx.read_state()['operation_generation']!=generation):raise GitFailure('Apply binding/source/scope/index/generation changed during review')
        record=dict(prepared=prepared,binding=binding,service_policy=service_policy,policy_target=policy_target,manifest_path=configuration.get('manifest_path','ha-ops.json'),paths=sorted(selected),patch=patch,
                    scope=scope_raw,index=index_digest,
                    attributes=attributes,target_bytes=target_bytes,parent_rows=parent_rows,file_metadata_required=file_metadata_required,parent_required=any(row['creation'] for row in parent_rows),backup_policy=backup_policy,backup_status=status,version=version,generation=generation,nonce=secrets.token_urlsafe(32))
        if epoch!=self.epoch or version!=ctx.addon_version(): raise GitFailure('Apply review expired')
        self.reviewed=record
        return dict(review_id=record['nonce'],source=prepared['source'],paths=record['paths'],patch=patch.decode('utf8','replace'),attributes=attributes,parent_changes=parent_rows,file_metadata_required=file_metadata_required,parent_required=record['parent_required'],
                    service_policy=service_policy,backup_status=status,backup_warning=status in {'missing','stale'},backup_unavailable=status=='unavailable',message='Exact live-to-Git patch. Existing unapproved attributes and compatible edits are preserved.')

    def _mkdir_owned(self,ctx,record,path,recovery=False,expected_parents=None):
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        self._guard(ctx,record,recovery)
        with directory_at(self.w.git.root,parent) as fd:
            self._guard(ctx,record,recovery)
            if expected_parents is not None:self._expect_parents(expected_parents)
            if recovery and record.get('rollback_disposition'):
                self._core_boundary(ctx,record,record['rollback_disposition'],True,lambda:self._expect_parents(expected_parents or {}))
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

    def _parent_attrs(self,ctx,record,path,attrs,recovery=False,expected=None):
        self._guard(ctx,record,recovery)
        if expected is None:expected=self._parent_states([path])[path]
        with directory_at(self.w.git.root,path_bytes(path)) as fd:
            def check():
                if recovery and record.get('rollback_disposition'):
                    self._core_boundary(ctx,record,record['rollback_disposition'],True,lambda:self._expect_parents({path:expected}))
                else:self._guard(ctx,record,recovery);self._expect_parents({path:expected})
                info=os.fstat(fd)
                if [info.st_dev,info.st_ino]!=expected['identity']:raise GitFailure('Parent descriptor identity changed')
            check();os.fchown(fd,attrs['uid'],attrs['gid'])
            info=os.fstat(fd);expected=dict(uid=info.st_uid,gid=info.st_gid,mode=stat.S_IMODE(info.st_mode),identity=[info.st_dev,info.st_ino])
            self._advance_parent(path,expected)
            check();os.fchmod(fd,attrs['mode'])
            expected['mode']=stat.S_IMODE(os.fstat(fd).st_mode);self._advance_parent(path,expected);check()
            if expected['mode']!=attrs['mode']:raise GitFailure('Exact parent mode is unsupported by this filesystem/runtime')
            return expected

    def _install_apply_parents(self,ctx,record,parents):
        for row in sorted(record['parent_rows'],key=lambda row:-row['path'].count('/')):
            if not row['creation'] and not (record['parents_ack'] and row['changes']):continue
            if row['creation']:
                if self._parent_states([row['path']])[row['path']]['identity']!=record['created_parents'].get(row['path']):raise GitFailure('Unknown created parent identity')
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
            raise GitFailure('Selected output or parent changed after validation; recovery retained')

    def _boundary_inputs(self,ctx,record,recovery=False):
        """Local bytes bridge a completed Git guard across a Core observation.

        Git qualifies ref/index semantics; these bounded descriptor reads only
        detect authority drift during that observation, without another Git wait.
        """
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        owner=ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)
        if owner.get('phase')!=('recovery_required' if recovery else 'dispatching'):raise GitFailure('Apply phase changed at lifecycle boundary')
        names=['config','packed-refs','refs/remotes/origin/'+record['prepared']['branch']]
        if record.get('ref_owned'):names.append(record['ref'])
        refs=tuple((name,self.w._read_file(self.w.git.git_dir,path_bytes(name),missing=True)) for name in names)
        return (owner,self._binding(ctx),self.w._read_file(self.w.data,b'prepared.json',missing=True),
                self.w._read_file(self.w.data,b'selection.json'),self.w._index_snapshot(),refs,
                json.dumps(ctx.load_options(),sort_keys=True),ctx.addon_version(),ctx.host_boot_id())

    def _core_boundary(self,ctx,record,expected,recovery=False,check=None,same_boot=False):
        before=self._boundary_inputs(ctx,record,recovery)
        self._guard(ctx,record,recovery)
        if self._boundary_inputs(ctx,record,recovery)!=before:raise GitFailure('Apply authority changed during final lifecycle guard')
        if check:check()
        disposition=ctx.core_disposition()
        if self._boundary_inputs(ctx,record,recovery)!=before:raise GitFailure('Apply authority changed during final Core observation')
        if check:check()
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        if ctx.operation_store.native_apply_ownership(record['operation_id'],record['generation'],worker)!=before[0]:raise GitFailure('Apply owner changed after final selected readback')
        if same_boot and before[-1]!=(record.get('lifecycle') or {}).get('boot_id'):raise GitFailure('Host boot changed at lifecycle boundary')
        if (expected=='unavailable' and disposition=='running') or (expected!='unavailable' and disposition!=expected):
            raise GitFailure('Core disposition changed at final lifecycle boundary; recovery retained')
        # No subprocess or Supervisor wait follows this observation before the
        # requested effect/publication. The atomic store still checks ownership.
        return disposition

    def _restart(self,ctx,record):
        self._guard(ctx,record);self._expect_output(record)
        if ctx.core_disposition()!='running':raise GitFailure('Core readiness changed after validation; restart not sent')
        self._guard(ctx,record);self._expect_output(record)
        boot=ctx.host_boot_id()
        if not valid_boot_id(boot):raise GitFailure('Host boot identity unavailable; restart not sent')
        now=datetime.now(timezone.utc)
        record['lifecycle']=dict(outcome='unknown',dispatch_at=now.isoformat(),deadline=now.timestamp()+300,boot_id=boot,
                                 monotonic=time.monotonic(),worker_token=ctx.lifecycle_worker_token,configuration_verified=False,restart_count_verified=False)
        # An intent is durable before the only request. Unknown never authorizes replay.
        try:
            self._phase(ctx,record,'restart_intent')
            self._expect_output(record)
            ctx.log('Reviewed configuration validated. Sending one Core restart; recovery is retained until readiness is verified.')
            if ctx.host_boot_id()!=boot:raise GitFailure('Host boot changed before restart dispatch')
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
        if evidence.get('phase')!=record['phase'] or evidence.get('lifecycle')!=record.get('lifecycle'):raise GitFailure('Lifecycle owner changed before recording returned response')
        record['lifecycle'].update(outcome=outcome,http_status=status)
        ctx.operation_store.update_native_apply_operation(record['operation_id'],record['generation'],record,record['generation'])

    def _unsettled_restart(self,record):
        return bool(record.get('lifecycle') and record['lifecycle'].get('outcome') not in {'returned_success','returned_error','never_sent'})

    def _snapshot(self, ctx, record, current, parents):
        g=self.w.git;entries=[];manifest={}
        for number,(path,value) in enumerate(sorted(current.items())):
            self._guard(ctx,record)
            if value is None:
                manifest[path]=None
                continue
            oid=g._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=value['raw'],blob_io_limit=BLOB_LIMIT).strip().decode()
            self._guard(ctx,record)
            key='file-'+str(number)
            entries.append('100644 blob '+oid+'\t'+key+'\n')
            manifest[path]=dict(blob=oid,uid=value['uid'],gid=value['gid'],mode=value['mode'],identity=value['identity'])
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
        if g._raw(('rev-parse',ref)).strip().decode()!=commit: raise GitFailure('Recovery ref ownership unverified')
        self._guard(ctx,record)
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents: raise GitFailure('Snapshot input changed')
        if g._raw(('show',commit+':manifest.json')) != raw: raise GitFailure('Snapshot manifest readback mismatch')
        self._guard(ctx,record)
        if g._raw(('show',commit+':parents.json'))!=parent_raw:raise GitFailure('Parent snapshot readback mismatch')
        self._guard(ctx,record)
        for path,value in current.items():
            if value is None:continue
            if g._raw(('cat-file','blob',manifest[path]['blob']),blob_io_limit=BLOB_LIMIT)!=value['raw']:raise GitFailure('Snapshot raw blob readback mismatch')
            self._guard(ctx,record)
        record.update(snapshot=commit,ref=ref,manifest=manifest,parent_manifest=parents,ref_owned=True)
        self._phase(ctx,record,'ready')

    def execute(self, ctx, payload, command_id):
        try:return self._execute(ctx,payload,command_id)
        finally:self.strict=None

    def _execute(self, ctx, payload, command_id):
        review=self.reviewed;self.clear_review()
        if not review or set(payload)!={'review_id','metadata_ack','backup_ack','parents_ack'} or payload['review_id']!=review['nonce'] or type(payload['metadata_ack']) is not bool or type(payload['backup_ack']) is not bool or type(payload['parents_ack']) is not bool:
            raise GitFailure('Apply review expired; review again')
        if review['version']!=ctx.addon_version() or review['generation']!=ctx.read_state()['operation_generation']:
            raise GitFailure('Apply review generation changed')
        if review['file_metadata_required'] and not payload['metadata_ack'] or review['parent_required'] and not payload['parents_ack']:raise GitFailure('Required creation file/parent metadata must be explicitly approved')
        restore=review.get('write_policy')=='restore'
        record={key:value for key,value in review.items() if key not in ('patch','nonce','targets','review_current','review_parents')}
        if restore:self.strict=dict(operation_id=command_id,current=dict(review['review_current']),parents=dict(review['review_parents']))
        record.update(worker_token=ctx.lifecycle_worker_token,worker_boot_id=ctx.host_boot_id(),started_at=datetime.now(timezone.utc).isoformat(),operation_id=command_id,phase='admission',patch=base64.b64encode(review['patch']).decode(),metadata_ack=payload['metadata_ack'],parents_ack=payload['parents_ack'],created_parents={},restored_files={})
        if restore:self.strict.update(record=record,ctx=ctx)
        self._guard(ctx,record)
        ctx.enforce_apply_limits(ctx.load_options(),{'deletions':sum(row['deletion'] for row in record['attributes'])})
        self._guard(ctx,record)
        status,slug,policy=backups.read_only_admission(ctx,ctx.load_options());self._guard(ctx,record)
        if policy!=review['backup_policy'] or status=='unavailable' or status in {'missing','stale'} and not (review['backup_status'] in {'missing','stale'} and payload['backup_ack']):
            raise GitFailure('Fresh backup unavailable; explicit new review/backup acknowledgement required')
        record['backup_policy']=policy
        if record['service_policy']['restart']:
            if ctx.core_disposition()!='running':raise GitFailure('Core must be positively ready before reviewed restart Apply')
            self._guard(ctx,record)
        if not restore:self._check(review['patch'])
        self._guard(ctx,record)
        current=self._capture(record['paths']);self._guard(ctx,record)
        parents=self._parent_states(row['path'] for row in record['parent_rows']);self._guard(ctx,record)
        for row in record['attributes']:
            if (current[row['path']] is None)!=row['creation']:raise GitFailure('Apply existence precondition changed')
        if payload['parents_ack']:
            for row in record['parent_rows']:
                if (parents[row['path']] is None)!=row['creation'] or any(parents[row['path']][key]!=change['before'] for key,change in row['changes'].items()):raise GitFailure('Approved parent oldvalues changed')
        if payload['metadata_ack']:
            for row in record['attributes']:
                if any(current[row['path']][key]!=change['before'] for key,change in row['changes'].items()):
                    raise GitFailure('Approved attribute oldvalues changed')
        record['reserve_bytes']=sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes']
        self._admit_capacity(ctx,record,record['reserve_bytes'])
        self._phase(ctx,record,'snapshotting')
        self._snapshot(ctx,record,current,parents)
        if not restore:self._check(review['patch'])
        self._guard(ctx,record)
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents: raise GitFailure('Prewrite snapshot input changed; recovery retained')
        self._phase(ctx,record,'before_live_write')
        self._admit_capacity(ctx,record,sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes'])
        if self._capture(record['paths'])!=current or self._parent_states(parents)!=parents:raise GitFailure('Prewrite snapshot became stale after wait')
        if restore:return self._execute_restore(ctx,record,review)
        self._create_apply_parents(ctx,record)
        if not restore:self._check(review['patch'])
        self._guard(ctx,record)
        self._admit_capacity(ctx,record,sum(len(v['raw']) for v in current.values() if v is not None)+record['target_bytes'])
        if self._capture(record['paths'])!=current:raise GitFailure('Selected prewrite bytes changed after applicability wait')
        self._expect_parents({path:value for path,value in parents.items() if value is not None})
        if record['service_policy']['restart']:
            def prewrite_readback():
                if self._capture(record['paths'])!=current:raise GitFailure('Selected input changed after readiness observation')
                self._expect_parents({path:value for path,value in parents.items() if value is not None})
            self._core_boundary(ctx,record,'running',check=prewrite_readback)
        self.w.git._raw(('-C',str(self.w.git.root),'apply','--binary','-'),input_bytes=review['patch']) if review['patch'] else None
        applied_inputs=self._capture(record['paths'])
        self._guard(ctx,record)
        for row in record['attributes']:
            self._guard(ctx,record)
            original=current[row['path']]
            if row['deletion']:continue
            attrs=({key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')} if row['creation'] else {key:original[key] for key in ('uid','gid','mode')})
            if payload['metadata_ack']:attrs.update({key:change['after'] for key,change in row['changes'].items()})
            self._attrs(row['path'],attrs,lambda:self._guard(ctx,record),expected=applied_inputs[row['path']])
            self._guard(ctx,record)
        self._install_apply_parents(ctx,record,parents)
        self._check(review['patch'],True);self._guard(ctx,record)
        output=self._capture(record['paths'])
        record['output']=self._public_state(output)
        record['output_ids']={path:None if value is None else value['identity'] for path,value in output.items()}
        record['parent_output']=self._parent_states(parents)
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
                if any(after[row['path']] is None or after[row['path']][key]!=value for key,value in expected.items()):raise GitFailure('Approved metadata changed during validation')
        parent_after=self._parent_states(row['path'] for row in record['parent_rows']);self._guard(ctx,record)
        if record['parents_ack']:
            for row in record['parent_rows']:
                expected=({key:(int(row['target'][key],8) if key=='mode' else row['target'][key]) for key in ('uid','gid','mode')} if row['creation'] else {key:change['after'] for key,change in row['changes'].items()})
                if any(parent_after[row['path']] is None or parent_after[row['path']][key]!=value for key,value in expected.items()):raise GitFailure('Approved parent metadata changed during validation')
        self._finish(ctx,record,'Apply validated')
        return dict(message='Apply validated',applied=True)

    def _install_raw(self,ctx,record,path,raw,attrs,parents,expected,recovery=False):
        """One owned raw installer for Restore and explicit rollback."""
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        def guard():
            if recovery and record.get('rollback_disposition'):
                self._core_boundary(ctx,record,record['rollback_disposition'],True,lambda:self._expect_parents(parents))
            else:self._guard(ctx,record,recovery);self._expect_parents(parents)
        if raw is None and expected is None:
            guard();self._expect_file(path,None)
            return None
        with directory_at(self.w.git.root,parent) as directory:
            if raw is None:
                guard();self._expect_file(path,expected)
                if expected is not None:os.unlink(leaf,dir_fd=directory)
                self._advance_file(path,None)
                return None
            name=('.ha-ops-apply-'+secrets.token_hex(12)).encode();temporary_identity=None
            fd=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=directory)
            try:
                with os.fdopen(fd,'wb') as output:
                    info=os.fstat(output.fileno());temporary_identity=[info.st_dev,info.st_ino]
                    output.write(raw);output.flush();os.fsync(output.fileno())
                guard();self._expect_file(path,expected)
                info=os.stat(name,dir_fd=directory,follow_symlinks=False)
                if not stat.S_ISREG(info.st_mode) or [info.st_dev,info.st_ino]!=temporary_identity:raise GitFailure('Owned temporary file replaced; preserve unknown entry')
                os.rename(name,leaf,src_dir_fd=directory,dst_dir_fd=directory)
                installed=self._capture([path])[path]
                if installed is None or installed['identity']!=temporary_identity or installed['raw']!=raw:raise GitFailure('Installed raw file changed before attributes')
                self._advance_file(path,installed)
            finally:
                try:
                    info=os.stat(name,dir_fd=directory,follow_symlinks=False)
                    if temporary_identity==[info.st_dev,info.st_ino]:os.unlink(name,dir_fd=directory)
                except FileNotFoundError:pass
        self._attrs(path,attrs,guard,expected=installed)
        guard()
        observed=self._capture([path])[path]
        if observed is None or observed['raw']!=raw or self._attrs_only(observed)!=self._attrs_only(attrs):raise GitFailure('Raw installed file readback mismatch')
        return observed

    def _record_restore_output(self,ctx,record):
        self._remember_expected()
        self._phase(ctx,record,record['phase'])

    def _execute_restore(self,ctx,record,review):
        self._record_restore_output(ctx,record)
        for row in sorted(record['parent_rows'],key=lambda row:row['path'].count('/')):
            if row['creation'] and row['target']:
                self._mkdir_owned(ctx,record,row['path'],expected_parents=self.strict['parents'])
                self._record_restore_output(ctx,record)
        for path,target in review['targets'].items():
            self._guard(ctx,record)
            self._install_raw(ctx,record,path,None if target is None else target['raw'],target,self.strict['parents'],self.strict['current'][path])
            self._record_restore_output(ctx,record)
        for row in sorted(record['parent_rows'],key=lambda row:-row['path'].count('/')):
            if row['target'] and (row['creation'] or row['changes']):
                attrs={key:int(row['target'][key],8) if key=='mode' else row['target'][key] for key in ('uid','gid','mode')}
                self._parent_attrs(ctx,record,row['path'],attrs,expected=self.strict['parents'][row['path']])
                self._record_restore_output(ctx,record)
        self._phase(ctx,record,'validating')
        ctx.do_core_check();self._guard(ctx,record)
        self._reload_after_validation(ctx,record)
        self._guard(ctx,record)
        for path,target in review['targets'].items():
            actual=self.strict['current'][path]
            if (target is None)!=(actual is None) or target is not None and (actual['raw']!=target['raw'] or self._attrs_only(actual)!=self._attrs_only(target)):raise GitFailure('Exact Restore postcondition failed')
        for row in record['parent_rows']:
            if row['target']:
                target={key:int(row['target'][key],8) if key=='mode' else row['target'][key] for key in ('uid','gid','mode')}
                if self._attrs_only(self.strict['parents'][row['path']])!=target:raise GitFailure('Exact Restore parent postcondition failed')
        self._finish(ctx,record,'Exact Restore validated')
        return dict(message='Exact Restore validated',applied=True,write_policy='restore',target_commit=review['target_commit'])

    def _attrs(self,path,value,guard=lambda:None,expected=None):
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        if expected is None:expected=self._capture([path])[path]
        with directory_at(self.w.git.root,parent) as directory:
            fd=os.open(leaf,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=directory)
            try:
                def check():
                    guard();self._expect_file(path,expected)
                    info=os.fstat(fd)
                    if not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or [info.st_dev,info.st_ino]!=expected['identity']:raise GitFailure('Unsafe/changed attribute descriptor')
                check();os.fchown(fd,value['uid'],value['gid'])
                info=os.fstat(fd);expected=dict(expected,uid=info.st_uid,gid=info.st_gid,mode=stat.S_IMODE(info.st_mode))
                self._advance_file(path,expected)
                check();os.fchmod(fd,value['mode'])
                expected['mode']=stat.S_IMODE(os.fstat(fd).st_mode);self._advance_file(path,expected);check()
                if expected['mode']!=value['mode']:raise GitFailure('Exact file mode is unsupported by this filesystem/runtime')
            finally:os.close(fd)

    def _recovery(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};record=operation.get('evidence') or {}
        if operation.get('command_id')!=operation_id or record.get('operation_id')!=operation_id or not record.get('snapshot') or record.get('ref_owned') is not True or record.get('ref')!='refs/ha-ops/native-apply/'+operation_id:
            raise GitFailure('No proven Apply recovery resource; keep fence')
        record=dict(record,recovery_generation=ctx.read_state()['operation_generation'],recovery_version=ctx.addon_version())
        self._guard(ctx,record,True)
        if self.w.git._raw(('rev-parse',record['ref'])).strip().decode()!=record['snapshot']:
            raise GitFailure('Recovery ref changed; keep fence')
        self._guard(ctx,record,True)
        manifest=json.loads(self.w.git._raw(('show',record['snapshot']+':manifest.json')))
        if manifest!=record['manifest'] or set(manifest)!=set(record['paths']):raise GitFailure('Recovery manifest changed')
        parent_manifest=json.loads(self.w.git._raw(('show',record['snapshot']+':parents.json')))
        if parent_manifest!=record.get('parent_manifest') or set(parent_manifest)!={row['path'] for row in record['parent_rows']}:raise GitFailure('Recovery parent manifest changed')
        self._guard(ctx,record,True)
        return record

    def _rollback_before(self,ctx,record):
        before={}
        for path,entry in record['manifest'].items():
            if entry is None:
                before[path]=None
                continue
            raw=self.w.git._raw(('cat-file','blob',entry['blob']),blob_io_limit=BLOB_LIMIT);self._guard(ctx,record,True)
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
            if not known_after and not (known_before and (record.get('phase')=='rolling_back' or not record.get('output'))):
                raise GitFailure('Unknown changed output/identity; recovery remains fenced')
        parents=self._parent_states(record['parent_manifest'])
        for path,original in record['parent_manifest'].items():
            value=parents[path]
            if original is None:
                if value is not None:
                    if value['identity']!=record.get('created_parents',{}).get(path):raise GitFailure('Unowned new parent; preserve recovery fence')
                    expected=record.get('parent_output',{}).get(path)
                    allowed=[record.get('created_parent_states',{}).get(path)]
                    if expected:allowed.append(self._attrs_only(expected))
                    if self._attrs_only(value) not in allowed:raise GitFailure('Unknown changed created parent attributes')
                    allowed_names={candidate[len(path)+1:].split('/',1)[0] for candidate in record['paths']+list(record['parent_manifest']) if candidate.startswith(path+'/')}
                    with directory_at(self.w.git.root,path_bytes(path)) as fd:
                        with os.scandir(fd) as children:
                            for child in children:
                                if child.name not in allowed_names:raise GitFailure('Unknown child in operation-created parent; preserve it')
                    self._guard(ctx,record,True)
            elif value is None:
                if record.get('parent_output',{}).get(path,'unknown') is not None:raise GitFailure('Unknown missing parent')
            else:
                allowed_ids=[original['identity'],record.get('rollback_parents',{}).get(path)]
                if value['identity'] not in allowed_ids:raise GitFailure('Unknown replaced parent')
                output=record.get('parent_output',{}).get(path)
                allowed_attrs=[self._attrs_only(original)]
                if output:allowed_attrs.append(self._attrs_only(output))
                if self._attrs_only(value) not in allowed_attrs:raise GitFailure('Unknown changed parent attributes')
        self._guard(ctx,record,True)
        return current,before,parents,captured

    def _unstarted(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};evidence=operation.get('evidence') or {}
        if (operation.get('command')!='native_apply' or operation.get('command_id')!=operation_id
                or evidence and (evidence.get('phase') not in {'admission','snapshotting'} or evidence.get('snapshot') or evidence.get('ref_owned'))):return None
        generation=operation.get('accepted_generation');worker=ctx.read_state()['operation_generation']
        ctx.operation_store.native_apply_ownership(operation_id,generation,worker)
        if operation.get('phase')!='recovery_required':raise GitFailure('Apply recovery phase changed')
        binding=self._binding(ctx);prepared=self.w._prepared()
        if evidence and (evidence.get('binding')!=binding or evidence.get('prepared')!=prepared):raise GitFailure('Unstarted Apply binding changed')
        self.w._verify_index(prepared);self.w.save._source_fresh(ctx,prepared)
        ref='refs/ha-ops/native-apply/'+operation_id
        if self.w.git._raw(('rev-parse','--verify','--quiet',ref),allowed_returncodes=(0,1)).strip():raise GitFailure('Unproven recovery ref retained; no adoption or cleanup')
        ctx.operation_store.native_apply_ownership(operation_id,generation,worker)
        if self._binding(ctx)!=binding or self.w._prepared()!=prepared:raise GitFailure('Unstarted Apply binding changed during inspection')
        return generation,worker

    def relevant_logs(self,ctx,operation_id):
        operation=ctx.read_state().get('active_operation') or {};record=operation.get('evidence') or {}
        if operation.get('command')!='native_apply' or operation.get('command_id')!=operation_id or record.get('operation_id')!=operation_id:
            raise GitFailure('Current Apply operation required for relevant logs')
        generation=ctx.read_state()['operation_generation'];started=record.get('started_at')
        if not isinstance(started,str):raise GitFailure('Operation interval unavailable; historical logs withheld')
        start=datetime.fromisoformat(started)
        if start.tzinfo is None:raise GitFailure('Operation interval timezone unavailable')
        status,raw=ctx.observe_supervisor('GET','/supervisor/logs?lines=500&format=timestamp&no_colors=1')
        after=ctx.read_state();active=after.get('active_operation') or {}
        if after['operation_generation']!=generation or active.get('command_id')!=operation_id or active.get('evidence',{}).get('started_at')!=started:
            raise GitFailure('Operation changed while reading logs; stale reply discarded')
        if status!=200 or not isinstance(raw,str):raise GitFailure('Timestamped relevant Supervisor logs unavailable')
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
        self._guard(ctx,record,True)
        if not self._unsettled_restart(record):raise GitFailure('This recovery has no uncertain Core restart intent')

    def reboot(self,ctx,operation_id,confirmed):
        if confirmed is not True:raise GitFailure('Explicit host reboot confirmation required')
        record=self._recovery(ctx,operation_id);self._lifecycle_recovery_guard(ctx,record)
        if record.get('reboot'):raise GitFailure('Host reboot attempt is already consumed; never replay')
        status=self.recovery_status(ctx,record)
        if status['remaining'] or status['new_boot']:raise GitFailure('Original five-minute deadline not elapsed or host already rebooted')
        if not ctx.host_reboot_available():raise GitFailure('Host reboot capability unavailable')
        self._lifecycle_recovery_guard(ctx,record)
        if ctx.core_disposition()=='running':raise GitFailure('Core is ready; host reboot is unavailable')
        self._lifecycle_recovery_guard(ctx,record)
        # Recheck the durable record immediately before consuming this one attempt.
        current=(ctx.read_state().get('active_operation') or {}).get('evidence') or {}
        if current.get('reboot'):raise GitFailure('Host reboot attempt is already consumed')
        boot=ctx.host_boot_id()
        if not valid_boot_id(boot) or boot!=record['lifecycle'].get('boot_id'):raise GitFailure('Host boot unavailable or changed; do not dispatch another reboot')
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
        if evidence.get('phase')!=record['phase'] or evidence.get('reboot')!=record.get('reboot'):raise GitFailure('Reboot owner changed before recording response')
        record['reboot'].update(outcome=outcome,http_status=status)
        ctx.operation_store.update_native_apply_operation(record['operation_id'],record['generation'],record,worker)

    def verify(self,ctx,operation_id):
        record=self._recovery(ctx,operation_id);self._lifecycle_recovery_guard(ctx,record)
        reboot=record.get('reboot') or {}
        if reboot and reboot.get('outcome') not in {'returned_error','never_sent'}:
            boot=ctx.host_boot_id();original=record['lifecycle'].get('boot_id')
            if not valid_boot_id(boot) or not valid_boot_id(original) or boot==original:raise GitFailure('A consumed host reboot may still execute; Verify requires a positively new host boot')
            self._lifecycle_recovery_guard(ctx,record)
        if ctx.lifecycle_remote_inflight():raise GitFailure('A Core lifecycle job is positively in flight; retain recovery')
        self._lifecycle_recovery_guard(ctx,record)
        if ctx.core_disposition()!='running':raise GitFailure('Core must be RUNNING to verify current configuration')
        self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        ctx.do_core_check()
        self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        if ctx.lifecycle_remote_inflight():raise GitFailure('A Core lifecycle job is in flight; retain recovery')
        self._lifecycle_recovery_guard(ctx,record)
        if ctx.core_disposition()!='running':raise GitFailure('Core readiness changed during Verify Apply')
        self._lifecycle_recovery_guard(ctx,record);self._expect_output(record)
        boot=ctx.host_boot_id()
        late_possible=not bool(valid_boot_id(boot) and valid_boot_id(record['lifecycle'].get('boot_id')) and boot!=record['lifecycle']['boot_id'])
        record['lifecycle'].update(configuration_verified=True,restart_count_verified=False,late_effect_possible=late_possible)
        message='Current configuration verified. Restart outcome/count remains unknown.'
        message+=(' A late same-boot restart cannot be ruled out.' if late_possible else ' A verified new host boot ended the original host request.')
        self._finish(ctx,record,message,True)
        return dict(message=message,configuration_verified=True,restart_count_verified=False)

    def inspect(self,ctx,operation_id):
        self.clear_review()
        if self._unstarted(ctx,operation_id):return dict(message='Apply interrupted before live write intent; unchanged prepared index verified',rollback_available=True,unstarted=True)
        record=self._recovery(ctx,operation_id)
        try:
            current,before,parents,captured=self._recovery_inputs(ctx,record);available=True;reason=''
        except GitFailure as error:
            current=self._public_state(self._capture(record['paths']));available=False;reason=str(error)
        status=self.recovery_status(ctx,record)
        if status.get('rollback_blocked'):available=False;reason='Original restart may still execute on this host boot. Verify current configuration when Core is ready, or wait and explicitly reboot HA.'
        return dict(recovery_status=status,message=('Restore' if record.get('write_policy')=='restore' else 'Apply')+' recovery inspected; no writes performed',operation_id=operation_id,current=current,rollback_available=available,reason=reason)

    def resolve(self,ctx,operation_id,rollback):
        self.clear_review()
        unstarted=self._unstarted(ctx,operation_id)
        if unstarted:
            generation,worker=unstarted
            ctx.operation_store.complete_native_apply_operation(operation_id,generation,dict(ok=True,message='Apply abandoned before live write intent; no effects repeated'),worker)
            return dict(message='Unstarted Apply safely abandoned',rolled_back=False)
        record=self._recovery(ctx,operation_id)
        if self._unsettled_restart(record):
            if not rollback:raise GitFailure('Uncertain restart cannot be left as is; use Verify Apply or guarded Roll Back')
            boot=ctx.host_boot_id();original=record['lifecycle'].get('boot_id')
            if not valid_boot_id(boot) or not valid_boot_id(original) or boot==original:raise GitFailure('Restart may still execute on this host boot; retain recovery until a verified new boot')
        current,before,parents,captured=self._recovery_inputs(ctx,record)
        if rollback:
            disposition=ctx.core_disposition();self._guard(ctx,record,True)
            if disposition not in {'running','stopped'}:raise GitFailure('Core disposition unknown; rollback withheld before file effects')
            record['rollback_disposition']=disposition
            self._phase(ctx,record,'rolling_back',True)
            if ctx.core_disposition()!=disposition:raise GitFailure('Core disposition changed before rollback')
            self._guard(ctx,record,True)
            # Recreate only recorded preexisting parents; every mkdir requires
            # absence and is durably associated with this recovery worker.
            for path,original in sorted(record['parent_manifest'].items(),key=lambda item:item[0].count('/')):
                if original is not None and parents[path] is None:parents[path]=self._mkdir_owned(ctx,record,path,True,expected_parents=parents)
            for path,entry in record['manifest'].items():
                if current[path]==before[path]:continue
                self._guard(ctx,record,True)
                raw=None if entry is None else self.w.git._raw(('cat-file','blob',entry['blob']),blob_io_limit=BLOB_LIMIT)
                observed=self._install_raw(ctx,record,path,raw,entry,parents,captured[path],True)
                captured[path]=observed
                record.setdefault('restored_files',{})[path]=None if observed is None else observed['identity']
                self._phase(ctx,record,'rolling_back',True)
            for path,original in sorted(record['parent_manifest'].items(),key=lambda item:-item[0].count('/')):
                self._guard(ctx,record,True)
                self._expect_parents(parents)
                current_parent=self._parent_states([path])[path]
                if original is None and current_parent is not None:
                    if current_parent['identity']!=record.get('created_parents',{}).get(path):raise GitFailure('Unowned created directory')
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
            if ctx.core_disposition()!=disposition:raise GitFailure('Core disposition changed during rollback; no lifecycle compensation is attempted')
            self._guard(ctx,record,True)
            if disposition=='running':
                def restored_readback():
                    if self._public_state(self._capture(record['paths']))!=before:raise GitFailure('Rollback output changed before reload')
                    self._expect_parents(parents)
                self._reload_after_validation(ctx,record,True,restored_readback)
            if ctx.core_disposition()!=disposition:raise GitFailure('Core disposition changed after rollback; retain recovery')
            self._guard(ctx,record,True)
            if self._public_state(self._capture(record['paths']))!=before:raise GitFailure('Rollback output changed during validation/reload; retain evidence')
            after_parents=self._parent_states(record['parent_manifest'])
            if any(self._attrs_only(after_parents[path])!=self._attrs_only(value) for path,value in record['parent_manifest'].items()):raise GitFailure('Rollback parent readback mismatch')
        self._guard(ctx,record,True)
        self._finish(ctx,record,'Rolled back' if rollback else 'Unexpected Apply result explicitly left as is',True)
        return dict(message='Rolled back' if rollback else 'Left as is',rolled_back=rollback)

    def _finish(self,ctx,record,message,recovery=False):
        self._guard(ctx,record,recovery)
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        if (not recovery and record['service_policy']['restart'] or recovery and record.get('lifecycle',{}).get('configuration_verified') and record.get('phase')!='rolling_back'):self._expect_output(record)
        if recovery and record.get('phase')=='rolling_back':
            current,before,parents,captured=self._recovery_inputs(ctx,record)
            self._guard(ctx,record,True)
            if current!=before or self._capture(record['paths'])!=captured:raise GitFailure('Rollback changed before terminal publication')
            if any(self._attrs_only(parents[path])!=self._attrs_only(value) for path,value in record['parent_manifest'].items()):raise GitFailure('Rollback parent changed before completion')
            if ctx.core_disposition()!=record.get('rollback_disposition'):raise GitFailure('Core disposition changed before rollback completion')
            self._guard(ctx,record,True)
            if self._capture(record['paths'])!=captured or self._parent_states(parents)!=parents:raise GitFailure('Rollback outputs changed after final observation')
        if recovery and record.get('phase')=='rolling_back':
            def rollback_readback():
                if self._capture(record['paths'])!=captured or self._parent_states(parents)!=parents:raise GitFailure('Rollback changed at final disposition boundary')
            self._core_boundary(ctx,record,record['rollback_disposition'],True,rollback_readback)
        elif not recovery and record['service_policy']['restart'] or recovery and record.get('lifecycle',{}).get('configuration_verified'):
            self._core_boundary(ctx,record,'running',recovery,lambda:self._expect_output(record))
            record['lifecycle']['configuration_verified']=True
            if not recovery:
                record['journal'].append(dict(at=datetime.now(timezone.utc).isoformat(),phase='core_ready'))
        proof=dict(ok=True,message=message,snapshot=record['snapshot'],recovery_ref=record['ref'],journal=record.get('journal',[]))
        if record.get('lifecycle'):proof['lifecycle']=dict(record['lifecycle'])
        if record.get('reboot'):proof['reboot']=dict(record['reboot'])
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
        except Exception:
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
    if not reliable:raise GitFailure('Reliable timestamps unavailable; unrelated historical logs withheld')
    counts={};result=[];size=0
    for timestamp,message in rows[-200:]:
        key=timestamp+' '+message;counts[key]=counts.get(key,0)+1
        text=timestamp+' '+message;size+=len(text.encode())
        if size>65536:truncated=True;break
        result.append(dict(id=hashlib.sha256((key+'#'+str(counts[key])).encode()).hexdigest(),text=text))
    return dict(lines=result,warning='Bounded log window may contain gaps or truncation.' if truncated or len(rows)>200 else '',
                interval='Interval-relevant Supervisor entries; these do not establish request attribution.')
