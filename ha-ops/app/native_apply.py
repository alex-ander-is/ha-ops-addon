"""Native exact-patch Apply with explicit owned recovery; no startup effects."""
import base64
import hashlib
import json
import os
import secrets
import stat
from pathlib import Path

import backups
import policies
import manifest as manifest_logic
from native_git import GitFailure
from native_paths import directory_at, path_bytes, refusal
from native_preview import _observe


BLOB_LIMIT = 8 * 1024 * 1024
TOTAL_CAPTURE_LIMIT = 16 * 1024 * 1024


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
        if self._binding(ctx) != record['binding']:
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
        if self._binding(ctx) != record['binding']: raise GitFailure('Apply mounts changed after source check')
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
            if (self.w._prepared()!=record['prepared'] or self.w._read_file(self.w.data,b'selection.json').decode()!=record['scope'] or hashlib.sha256(self.w._index()).hexdigest()!=record['index'] or self._binding(ctx)!=record['binding']):raise GitFailure('Apply binding changed during recovery-ref wait')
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
        record['phase'] = phase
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
        if service_policy['restart'] or service_policy['rollback_restart']:raise GitFailure('Core-restart Apply/recovery remains unqualified and disabled')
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
                    backup_status=status,backup_warning=status in {'missing','stale'},backup_unavailable=status=='unavailable',message='Exact live-to-Git patch. Existing unapproved attributes and compatible edits are preserved.')

    def _mkdir_owned(self,ctx,record,path,recovery=False,expected_parents=None):
        parent,_,leaf=path_bytes(path).rpartition(b'/')
        self._guard(ctx,record,recovery)
        with directory_at(self.w.git.root,parent) as fd:
            self._guard(ctx,record,recovery)
            if expected_parents is not None:self._expect_parents(expected_parents)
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
                self._guard(ctx,record,recovery);self._expect_parents({path:expected})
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

    def _reload_after_validation(self,ctx,record,recovery=False):
        paths=record['paths']
        if any(path.startswith('homeassistant/themes/') for path in paths):
            ctx.core_reload_themes();self._guard(ctx,record,recovery)
        if record['service_policy']['rollback_reload_yaml' if recovery else 'reload_yaml'] and any(not path.startswith('homeassistant/themes/') and (path.endswith(('.yaml','.yml')) or path.split('/')[1] in policies.HOMEASSISTANT_EXPORT_DIRS) for path in paths):
            ctx.core_reload_yaml();self._guard(ctx,record,recovery)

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
        record.update(operation_id=command_id,phase='admission',patch=base64.b64encode(review['patch']).decode(),metadata_ack=payload['metadata_ack'],parents_ack=payload['parents_ack'],created_parents={},restored_files={})
        if restore:self.strict.update(record=record,ctx=ctx)
        self._guard(ctx,record)
        ctx.enforce_apply_limits(ctx.load_options(),{'deletions':sum(row['deletion'] for row in record['attributes'])})
        self._guard(ctx,record)
        status,slug,policy=backups.read_only_admission(ctx,ctx.load_options());self._guard(ctx,record)
        if policy!=review['backup_policy'] or status=='unavailable' or status in {'missing','stale'} and not (review['backup_status'] in {'missing','stale'} and payload['backup_ack']):
            raise GitFailure('Fresh backup unavailable; explicit new review/backup acknowledgement required')
        record['backup_policy']=policy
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
        self._reload_after_validation(ctx,record)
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
            self._guard(ctx,record,recovery)
            self._expect_parents(parents)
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

    def inspect(self,ctx,operation_id):
        self.clear_review()
        if self._unstarted(ctx,operation_id):return dict(message='Apply interrupted before live write intent; unchanged prepared index verified',rollback_available=True,unstarted=True)
        record=self._recovery(ctx,operation_id)
        try:
            current,before,parents,captured=self._recovery_inputs(ctx,record);available=True;reason=''
        except GitFailure as error:
            current=self._public_state(self._capture(record['paths']));available=False;reason=str(error)
        return dict(message=('Restore' if record.get('write_policy')=='restore' else 'Apply')+' recovery inspected; no writes performed',operation_id=operation_id,current=current,rollback_available=available,reason=reason)

    def resolve(self,ctx,operation_id,rollback):
        self.clear_review()
        unstarted=self._unstarted(ctx,operation_id)
        if unstarted:
            generation,worker=unstarted
            ctx.operation_store.complete_native_apply_operation(operation_id,generation,dict(ok=True,message='Apply abandoned before live write intent; no effects repeated'),worker)
            return dict(message='Unstarted Apply safely abandoned',rolled_back=False)
        record=self._recovery(ctx,operation_id)
        current,before,parents,captured=self._recovery_inputs(ctx,record)
        if rollback:
            self._phase(ctx,record,'rolling_back',True)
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
                        os.rmdir(leaf,dir_fd=directory)  # never remove unknown/nonempty children
                    parents[path]=None
                    record.setdefault('removed_parents',[]).append(path)
                    self._phase(ctx,record,'rolling_back',True)
                elif original is not None and self._attrs_only(current_parent)!=self._attrs_only(original):
                    parents[path]=self._parent_attrs(ctx,record,path,original,True,expected=current_parent)
            ctx.do_core_check();self._guard(ctx,record,True)
            self._reload_after_validation(ctx,record,True)
            if self._public_state(self._capture(record['paths']))!=before:raise GitFailure('Rollback output changed during validation/reload; retain evidence')
            after_parents=self._parent_states(record['parent_manifest'])
            if any(self._attrs_only(after_parents[path])!=self._attrs_only(value) for path,value in record['parent_manifest'].items()):raise GitFailure('Rollback parent readback mismatch')
        self._guard(ctx,record,True)
        self._finish(ctx,record,'Rolled back' if rollback else 'Unexpected Apply result explicitly left as is',True)
        return dict(message='Rolled back' if rollback else 'Left as is',rolled_back=rollback)

    def _finish(self,ctx,record,message,recovery=False):
        self._guard(ctx,record,recovery)
        worker=record.get('recovery_generation',record['generation']) if recovery else record['generation']
        proof=dict(ok=True,message=message,snapshot=record['snapshot'],recovery_ref=record['ref'])
        ctx.operation_store.complete_native_apply_operation(record['operation_id'],record['generation'],proof,worker)
        # Terminal proof is durable before retiring its sole reachable resource.
        # Failure here retains an owned ref; startup never cleans it by prefix.
        try:
            state=ctx.read_state();terminal=(state.get('command_records') or {}).get(record['operation_id']) or {}
            if (state.get('operation_generation')==worker and not state.get('active_operation')
                    and ctx.operation_store.readiness_snapshot()['status']=='repaired'
                    and terminal.get('status')=='terminal' and terminal.get('result')==proof
                    and self._binding(ctx)==record['binding']):
                self.w.git._raw(('update-ref','-d',record['ref'],record['snapshot']))
        except Exception:
            pass  # Completed resolution remains durable; retained ref is safe.
