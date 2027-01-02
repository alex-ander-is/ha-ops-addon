"""Pre-serve, one-time 2.6→3 private-state transition; never touches live files."""
import copy
import fcntl
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import stat

from native_paths import directory_at, path_bytes
from native_git import SourceUnavailable, GitFailure
import state as state_store

MAX_SAFE = 2**53-1
MAX_FILE = 4*1024*1024
PHASES = ('planned','legacy_cleaned','source_prepared','complete')
FIXED = ('work','releases','diff-artifacts','native','state.json','.state.json.tmp')
PROTECTED = ('auth','options.json','direct-auth','native-transition.json','.native-transition.lock')


class TransitionFailure(RuntimeError):
    pass


def _info(path):
    try:
        parent=Path(path).parent
        with directory_at(parent) as fd:return os.stat(Path(path).name,dir_fd=fd,follow_symlinks=False)
    except FileNotFoundError:return None


def _identity(path):
    info=_info(path)
    if info is None:return None
    if info.st_uid!=os.geteuid() or not (stat.S_ISREG(info.st_mode) or stat.S_ISDIR(info.st_mode)):
        raise TransitionFailure('Private startup path has an unsupported owner or type')
    return [info.st_dev,info.st_ino,'directory' if stat.S_ISDIR(info.st_mode) else 'file']


def _read(path,missing=False,limit=MAX_FILE):
    path=Path(path)
    try:
        with directory_at(path.parent) as parent:
            fd=os.open(path.name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=parent)
            try:
                info=os.fstat(fd)
                if not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or info.st_uid!=os.geteuid() or info.st_size>limit or info.st_mode&0o022:
                    raise TransitionFailure('Unsafe or oversized private startup file')
                raw=bytearray()
                while len(raw)<=limit:
                    part=os.read(fd,min(65536,limit+1-len(raw)))
                    if not part:break
                    raw.extend(part)
                after=os.fstat(fd)
                fields=lambda s:(s.st_dev,s.st_ino,s.st_size,s.st_mtime_ns,s.st_ctime_ns,s.st_mode,s.st_uid,s.st_gid,s.st_nlink)
                if len(raw)>limit or fields(info)!=fields(after):raise TransitionFailure('Startup input changed during read')
                if _identity(path)!=[info.st_dev,info.st_ino,'file']:raise TransitionFailure('Startup file path changed')
                return bytes(raw)
            finally:os.close(fd)
    except FileNotFoundError:
        if missing:return None
        raise


def _json(path,missing=False):
    """Only absent optional files return None; existing authorities are objects."""
    raw=_read(path,missing)
    if raw is None:return None
    def unique(pairs):
        value={}
        for key,item in pairs:
            if key in value:raise TransitionFailure('Duplicate private startup field')
            value[key]=item
        return value
    try:value=json.loads(raw,object_pairs_hook=unique)
    except (ValueError,TypeError,UnicodeError):raise TransitionFailure('Invalid private startup record') from None
    if not isinstance(value,dict):raise TransitionFailure('Existing private startup authority must be an object')
    return value


def _private_dir(path):
    path=Path(path)
    with directory_at(path.parent) as fd:
        try:os.mkdir(path.name,0o700,dir_fd=fd)
        except FileExistsError:pass
        info=os.stat(path.name,dir_fd=fd,follow_symlinks=False)
        if not stat.S_ISDIR(info.st_mode) or info.st_uid!=os.geteuid() or info.st_mode&0o022:raise TransitionFailure('Unsafe persistent authentication directory')
        os.fsync(fd)
    with directory_at(path) as fd:os.fchmod(fd,0o700);os.fsync(fd)


def _publish(path,raw,replace=False,guard=lambda:None):
    path=Path(path);name='.ha-ops-startup-'+secrets.token_hex(16);identity=None
    with directory_at(path.parent) as parent:
        fd=os.open(name,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600,dir_fd=parent)
        try:
            with os.fdopen(fd,'wb') as stream:
                info=os.fstat(stream.fileno());identity=(info.st_dev,info.st_ino)
                os.fchmod(stream.fileno(),0o600);stream.write(raw);stream.flush();os.fsync(stream.fileno())
            guard()
            if replace:os.replace(name,path.name,src_dir_fd=parent,dst_dir_fd=parent)
            else:
                os.link(name,path.name,src_dir_fd=parent,dst_dir_fd=parent,follow_symlinks=False)
                os.unlink(name,dir_fd=parent)
            os.fsync(parent)
        finally:
            try:
                info=os.stat(name,dir_fd=parent,follow_symlinks=False)
                if identity==(info.st_dev,info.st_ino):os.unlink(name,dir_fd=parent)
            except FileNotFoundError:pass
    if _read(path)!=raw:raise TransitionFailure('Persistent startup write readback failed')


def _write_json(path,value,guard=lambda:None,replace=True):
    _publish(path,(json.dumps(value,sort_keys=True)+'\n').encode(),replace=replace,guard=guard)


def _copy(source,target):
    info=_info(source)
    if info is not None and (source.name=='generated_deploy_key' or source.name.startswith('id_') and not source.name.endswith('.pub')) and info.st_mode&0o077:raise TransitionFailure('Unsafe legacy private-key permissions')
    raw=_read(source,limit=128*1024)
    existing=_read(target,missing=True,limit=128*1024)
    if existing is None:
        try:_publish(target,raw)
        except FileExistsError:
            if _read(target)!=raw:raise TransitionFailure('Persistent SSH destination conflict') from None
    elif existing!=raw:raise TransitionFailure('Persistent SSH destination conflict; preserve both copies')
    with directory_at(target.parent) as fd:
        leaf=os.open(target.name,os.O_RDONLY|os.O_NOFOLLOW,dir_fd=fd)
        try:os.fchmod(leaf,0o600);os.fsync(leaf)
        finally:os.close(leaf)
    if _read(source,limit=128*1024)!=raw or _read(target,limit=128*1024)!=raw:raise TransitionFailure('SSH source changed; preserve originals')


def preserve_auth(ctx):
    """Also usable as an explicit pre-upgrade handoff while old trust exists."""
    data=ctx.data_dir;auth=data/'auth';target=auth/'ssh';source=ctx.startup_ssh_path
    if not data.is_absolute() or not source.is_absolute():raise TransitionFailure('Absolute private startup bindings are required')
    _private_dir(auth);_private_dir(target)
    # Preserve a complete generated pair before any possible work cleanup.
    pair=['generated_deploy_key','generated_deploy_key.pub']
    progress=_json(data/'native-transition.json',missing=True)
    import_legacy=progress is None or isinstance(progress,dict) and progress.get('phase')=='planned'
    old=[_info(data/'work'/name) is not None for name in pair] if import_legacy else [False,False]
    present=[_info(target/name) is not None for name in pair]
    if any(old) and not all(old) or any(present) and not all(present):raise TransitionFailure('Incomplete generated SSH pair; preserve and resolve before startup')
    if all(old):
        for name in pair:_copy(data/'work'/name,target/name)
    marker=auth/'ssh-import.json';quarantine=source.with_name('.ssh.ha-ops-import')
    pending=_json(marker,missing=True)
    if pending is not None:
        if not isinstance(pending,dict) or set(pending)!={'source','identity'} or pending['source']!=str(source):raise TransitionFailure('Invalid SSH handoff marker')
        value=pending['identity']
        if not isinstance(value,list) or len(value)!=3 or any(type(i) is not int for i in value[:2]) or value[2]!='directory' or _info(marker).st_mode&0o077:raise TransitionFailure('Invalid SSH handoff identity')
    info=_info(source)
    if info is not None and stat.S_ISLNK(info.st_mode):
        if os.readlink(source)!=str(target):raise TransitionFailure('Different SSH symlink; perform an explicit authentication handoff')
    elif info is not None:
        identity=_identity(source)
        if identity[2]!='directory' or info.st_mode&0o022:raise TransitionFailure('Unsafe legacy SSH directory')
        with directory_at(source) as fd:
            names=os.listdir(fd)
        if len(names)>64:raise TransitionFailure('Bounded flat SSH handoff required')
        for name in names:
            if name=='config' or _identity(source/name) is None or _identity(source/name)[2]!='file':raise TransitionFailure('Unsupported SSH directory shape; explicit handoff required')
            _copy(source/name,target/name)
        if pending is None:
            if _info(quarantine) is not None:raise TransitionFailure('Unknown SSH handoff quarantine; preserve it')
            pending={'source':str(source),'identity':identity}
            _write_json(marker,pending)
        if pending!={'source':str(source),'identity':identity}:raise TransitionFailure('SSH handoff source changed')
        with directory_at(source.parent) as fd:
            if _identity(source)!=identity:raise TransitionFailure('SSH source replaced before link installation')
            os.rename(source.name,quarantine.name,src_dir_fd=fd,dst_dir_fd=fd);os.fsync(fd)
        info=None
    if info is None:
        with directory_at(source.parent) as fd:
            os.symlink(str(target),source.name,dir_fd=fd);os.fsync(fd)
    with directory_at(target) as fd:names=os.listdir(fd)
    if len(names)>64:raise TransitionFailure('Bounded flat persistent SSH directory required')
    for name in names:
        path=target/name;info=_info(path)
        if name=='config' or info is None or not stat.S_ISREG(info.st_mode):raise TransitionFailure('Unsupported persistent SSH entry; preserve it')
        _read(path,limit=128*1024)
        if (name=='generated_deploy_key' or name.startswith('id_') and not name.endswith('.pub')) and info.st_mode&0o077:raise TransitionFailure('Unsafe private SSH file permissions')
    if os.readlink(source)!=str(target):raise TransitionFailure('SSH link verification failed')
    if pending is not None:
        if set(pending)!={'source','identity'} or pending['source']!=str(source):raise TransitionFailure('SSH handoff ownership is unproven')
        owned=_identity(quarantine)
        if owned is not None:
            if owned!=pending['identity']:raise TransitionFailure('SSH handoff quarantine changed')
            with directory_at(quarantine) as fd:names=os.listdir(fd)
            for name in names:
                if _read(quarantine/name,limit=128*1024)!=_read(target/name,limit=128*1024):raise TransitionFailure('SSH handoff readback changed')
            if not shutil.rmtree.avoids_symlink_attacks:raise TransitionFailure('Descriptor-safe cleanup unavailable')
            shutil.rmtree(quarantine)
        # The marker was durable only after all persistent copies read back.
        # An absent owned quarantine after link verification needs no replay.
        marker.unlink()
    return {'trust':'available' if _info(target/'known_hosts') is not None else 'pre-upgrade trust source unavailable'}


def _auth_state(ctx,include_trust=True):
    target=ctx.ssh_dir;result={}
    directory=_info(target)
    link=_info(ctx.startup_ssh_path)
    if directory is None or not stat.S_ISDIR(directory.st_mode) or directory.st_mode&0o077 or link is None or not stat.S_ISLNK(link.st_mode) or os.readlink(ctx.startup_ssh_path)!=str(target):raise TransitionFailure('Persistent authentication binding changed')
    with directory_at(target) as fd:names=os.listdir(fd)
    for name in names:
        if not include_trust and name in {'known_hosts','known_hosts.old'}:continue
        path=target/name;raw=_read(path,limit=128*1024);info=_info(path)
        result[name]=(raw,info.st_dev,info.st_ino,info.st_uid,info.st_gid,stat.S_IMODE(info.st_mode))
    return (_identity(target),link.st_dev,link.st_ino,result)


def linux_mounts():
    try:raw=Path('/proc/self/mountinfo').read_text()
    except OSError:raise TransitionFailure('Linux mount inventory is required for private cleanup') from None
    result=[]
    for row in raw.splitlines():
        fields=row.split(' ')
        if len(fields)<10 or '-' not in fields:raise TransitionFailure('Invalid Linux mount inventory')
        value=re.sub(r'\\([0-7]{3})',lambda m:chr(int(m[1],8)),fields[4])
        if not value.startswith('/'):raise TransitionFailure('Invalid Linux mount path')
        result.append(Path(value))
    if not result or Path('/') not in result:raise TransitionFailure('Unavailable or incomplete Linux mount inventory')
    return result


class NativeTransition:
    def __init__(self,ctx):
        self.ctx=ctx;self.data=ctx.data_dir;self.path=self.data/'native-transition.json'
        self.checkpoint=getattr(ctx,'startup_checkpoint',lambda phase:None)
        self.mounts=ctx.startup_mount_inventory or linux_mounts

    def _safe_path(self,name):
        raw=path_bytes(name);parts=raw.decode().split('/')
        if any(parts[0]==p or parts[0].startswith(p+'.') for p in PROTECTED):raise TransitionFailure('Protected private transition root')
        path=self.data/raw.decode()
        for live in (self.ctx.config_dir,self.ctx.addon_configs_dir):
            if path==live or path in live.parents or live in path.parents:raise TransitionFailure('Cleanup root overlaps a live mount')
        return path

    def _unmounted(self,path):
        for mount in self.mounts():
            if mount==path or path in mount.parents or (self.data in mount.parents and mount in path.parents):
                raise TransitionFailure('Mounted private cleanup root, ancestor or descendant; preserve it')

    def _barrier(self):
        current=_json(self.ctx.state_path,missing=True);values=[0]
        if current is None:current={}
        if not isinstance(current,dict):raise TransitionFailure('Invalid old operation state')
        def walk(value):
            if isinstance(value,dict):
                for key,item in value.items():
                    if key in {'operation_generation','generation','accepted_generation','recovery_generation'}:
                        if type(item) is not int or not 0<=item<MAX_SAFE-2:raise TransitionFailure('Invalid or exhausted operation generation')
                        values.append(item)
                    else:walk(item)
            elif isinstance(value,list):
                for item in value:walk(item)
        walk(current)
        sidecar=_json(self.data/'.state.json.tmp',missing=True)
        if sidecar is not None:
            if not isinstance(sidecar,dict):raise TransitionFailure('Invalid old state sidecar')
            walk(sidecar)
        return max(values)+1

    def _authority(self):
        paths=[self.ctx.data_dir,self.ctx.native_workflow.git.root,self.ctx.config_dir,self.ctx.addon_configs_dir]
        if [(str(p),_identity(p)) for p in paths]!=self.bindings or self.ctx.native_workflow.local_remote!=self.local_remote:raise TransitionFailure('Startup mount or transport binding changed')
        if self.record and self.record['native_identity'] is not None and _identity(self.ctx.native_workflow.data)!=self.record['native_identity']:raise TransitionFailure('Transition-owned native storage changed')
        full=self.record is None or self.record['phase']=='planned'
        if _auth_state(self.ctx,full)!=(self.auth_full if full else self.auth_keys):raise TransitionFailure('Preserved authentication changed before private effect')
        if self.record and self.record['repository_identity'] is not None and _identity(self.ctx.native_workflow.git.git_dir)!=self.record['repository_identity']:raise TransitionFailure('Transition-owned Git storage changed')
        if self.ctx.addon_version()!=self.version or self.ctx.load_options()!=self.options or _identity(self.data)!=self.binding:raise TransitionFailure('Startup configuration or storage changed; restart transition')
        if self.record is not None and _json(self.path)!=self.authority:raise TransitionFailure('Transition journal authority changed')

    def _git_settled(self):
        """Unknown transition resources stay fatal across source paths/restarts."""
        w=self.ctx.native_workflow
        w.git._validate_metadata()
        for parent,dirs,files in os.walk(w.git.git_dir,followlinks=False):
            relative=Path(parent).relative_to(w.git.git_dir)
            objects=bool(relative.parts) and relative.parts[0]=='objects'
            for name in dirs+files:
                # Loose objects, packs, commit graphs and quarantine directories
                # have distinct temporary families. Ref names may legitimately
                # begin tmp_, so object/root rules do not classify remote names.
                temporary=(objects or not relative.parts) and (name.startswith(('tmp_','tmp-','.tmp','incoming-')) or name.endswith(('.tmp','.temp')))
                if name.endswith('.lock') or temporary:raise TransitionFailure('Unsettled Git temporary resource; preserve startup fence')

    def _guard(self):
        self._authority()
        # Use durable authority, not the next mutable phase: a complete journal
        # publication must still pass this predicate immediately before replace.
        if self.record and self.record['repository_identity'] is not None and self.authority['phase']!='complete':
            self._git_settled()
            self._authority()  # Metadata validation contains a bounded Git wait.
        if self.qualified_binding is not None:
            self.ctx.native_workflow._expect_prepared_authority(self.qualified_binding)

    def _partial_retry_state(self):
        value=self.ctx.read_state()
        records=value.get('command_records')
        if not isinstance(records,dict):raise ValueError('Unknown startup command evidence')
        if (value.get('deleted_devices_pending_confirmation') or value.get('deleted_devices_recovery_phase') not in (None,'none')
                or value.get('docker_build_cache_prune_fence') or value.get('save_push_retry_pending')
                or value.get('save_intent') or value.get('apply_intent')):raise ValueError('Unresolved operation evidence')
        def preparation_record(key,record):
            return (isinstance(key,str) and re.fullmatch(r'[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}',key)
                    and record.get('command')=='native_prepare' and record.get('command_id')==key and record.get('job_id')==key
                    and record.get('payload_sha256')=='44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a'
                    and type(record.get('generation')) is int and record['generation']==value.get('operation_generation'))
        operation=value.get('active_operation')
        if operation is not None:
            record=records.get(operation.get('command_id')) if isinstance(operation,dict) else None
            if (not state_store.owns_command(operation,record,operation.get('command_id') if isinstance(operation,dict) else None)
                    or not preparation_record(operation.get('command_id'),record)):raise ValueError('Unrelated startup owner')
        for key,record in records.items():
            if not isinstance(record,dict):raise ValueError('Unknown startup command')
            if (record.get('status')=='terminal' and str(record.get('command','')).startswith('native_')
                    and isinstance(record.get('result'),dict) and record['result'].get('ok') is True):
                raise ValueError('Previously used native source is not an initial partial preparation')
            if record.get('status')!='terminal':
                if (not preparation_record(key,record) or record.get('status') not in {'accepted','running','failed_unknown'}):raise ValueError('Unsettled startup command')
        return value

    def _partial_retry_candidate(self):
        # Optional read-only qualification never downgrades strict transition authority.
        self._authority()
        candidate=None
        try:
            w=self.ctx.native_workflow
            if self.record['source_status']!='setup_needed':raise ValueError('No initial source setup')
            if w._read_file(w.data,b'prepared.json',missing=True) is not None:raise ValueError('Existing prepared metadata')
            if set(os.listdir(w.data))!={'repository.git'}:raise ValueError('Unknown native resource')
            state=self._partial_retry_state()
            self._git_settled()
            if w.git._raw(('for-each-ref','--format=%(refname)','refs/heads','refs/ha-ops')).strip():raise ValueError('Private Git work')
            remote=w.local_remote or self.options.get('repo_url','');branch=str(self.options.get('repo_branch') or 'main')
            w.git._branch(branch)
            if not remote:raise ValueError('Missing configured source')
            source=w.git.remote_commit(branch);index=w._index_snapshot()
            if index is None:raise ValueError('Missing source index')
            try:w._verify_index(dict(source=source,skip=[]))
            except GitFailure as error:
                if error.diagnostic_code!='index_changed':raise
                w._verify_index(dict(source=source,skip=w._preparation_skips(w._tree(source))))
            self._git_settled()
            if w.git.remote_commit(branch)!=source or self._partial_retry_state()!=state:raise ValueError('Partial retry source or state changed')
            if w.git._raw(('for-each-ref','--format=%(refname)','refs/heads','refs/ha-ops')).strip():raise ValueError('Private Git work changed')
            w._expect_prepared_authority((index,None))
            if set(os.listdir(w.data))!={'repository.git'}:raise ValueError('Native resources changed')
            candidate=dict(remote=remote,branch=branch,source=source,index=index,state=state)
        except (TransitionFailure,GitFailure,OSError,ValueError,TypeError):pass
        self._authority()
        return candidate

    def transfer_partial_retry(self):
        prior=getattr(self,'partial_retry_candidate',None)
        if prior is None:return
        self._authority()
        current=self._partial_retry_candidate()
        self._authority()
        if current is None:return
        if any(current[key]!=prior[key] for key in ('remote','branch','source','index')):return
        old,new=prior['state'],current['state'];generation=new.get('operation_generation')
        readiness=self.ctx.operation_store.readiness_snapshot()
        if readiness['status']!=state_store.READINESS_REPAIRED or generation!=old.get('operation_generation',0)+1 or readiness['generation']!=generation or new.get('active_operation'):return
        mutable={'operation_generation','state_revision','active_operation','command_records','last_status','last_message',
                 'apply_backup_refusal','preview_backup_refusal','preview_backup_check','deleted_devices_backup_refusal'}
        if {k:v for k,v in old.items() if k not in mutable}!={k:v for k,v in new.items() if k not in mutable}:return
        if new.get('state_revision')!=old.get('state_revision',0)+2+int(old.get('active_operation') is not None):return
        for field in ('apply_backup_refusal','preview_backup_refusal','preview_backup_check','deleted_devices_backup_refusal'):
            if new.get(field) is not None:return
        interrupted=old.get('active_operation') is not None and old.get('last_status')=='running' and old.get('last_action')=='native_prepare'
        if new.get('last_status')!=('interrupted' if interrupted else old.get('last_status')):return
        if new.get('last_message')!=('Interrupted state-only command; refresh and retry.' if interrupted else old.get('last_message')):return
        before,after=old['command_records'],new['command_records']
        if set(before)!=set(after):return
        for key,record in before.items():
            result=after[key]
            if record.get('status')=='terminal':
                if result!=record:return
            elif (result.get('status')!='terminal' or {k:v for k,v in record.items() if k not in {'status','result','updated_at'}}!={k:v for k,v in result.items() if k not in {'status','result','updated_at'}}):return
        w=self.ctx.native_workflow
        qualified=True
        try:w._expect_prepared_authority((current['index'],None))
        except (GitFailure,OSError,ValueError):qualified=False
        self._authority()
        if not qualified:return
        w.preparation_source=(current['remote'],current['branch'],current['source'],generation,'trusted-startup')

    def _save(self,phase=None):
        self._guard()
        if phase:self.record['phase']=phase
        _write_json(self.path,self.record,guard=self._guard)
        self.authority=copy.deepcopy(self.record)
        self.checkpoint(self.record['phase']);self._guard()

    def run(self):
        if self.ctx.state_path!=self.data/'state.json' or self.ctx.options_path!=self.data/'options.json' or self.ctx.native_workflow.data!=self.data/'native' or self.ctx.native_workflow.git.git_dir!=self.data/'native/repository.git':raise TransitionFailure('Unsupported private storage mapping')
        _read(self.ctx.options_path,missing=True)
        if _info(self.data/'direct-auth') is not None:_identity(self.data/'direct-auth')
        self.version=self.ctx.addon_version();self.options=self.ctx.load_options();self.binding=_identity(self.data);self.record=None;self.qualified_binding=None;self.partial_retry_candidate=None
        self.auth_full=_auth_state(self.ctx);self.auth_keys=_auth_state(self.ctx,False)
        self.local_remote=self.ctx.native_workflow.local_remote
        self.bindings=[(str(p),_identity(p)) for p in (self.ctx.data_dir,self.ctx.native_workflow.git.root,self.ctx.config_dir,self.ctx.addon_configs_dir)]
        if self.ctx.config_dir!=self.ctx.native_workflow.git.root/'homeassistant' or self.ctx.addon_configs_dir!=self.ctx.native_workflow.git.root/'addon_configs':raise TransitionFailure('Unsupported live mount mapping')
        record=_json(self.path,missing=True)
        if record is None:
            repo=str(self.options.get('repo_path','ha-config')).strip();path_bytes(repo)
            if repo.split('/')[0] in set(FIXED)|set(PROTECTED):raise TransitionFailure('Legacy repository overlaps reserved private storage')
            repo_path=self._safe_path(repo);names=list(FIXED)
            if _info(repo_path) is not None:
                # Recognize an actual local legacy Git directory, not repo_path alone.
                if _identity(repo_path)[2]!='directory' or _identity(repo_path/'.git')[2]!='directory' or not _read(repo_path/'.git/HEAD') or not _read(repo_path/'.git/config') or _identity(repo_path/'.git/objects')[2]!='directory':raise TransitionFailure('Unproven legacy Git storage; preserve it')
                names.append(repo)
            roots=[]
            for name in names:
                path=self._safe_path(name);identity=_identity(path)
                if identity is not None:self._unmounted(path);roots.append({'path':name,'identity':identity})
            record={'schema':1,'phase':'planned','binding':self.binding,'generation':self._barrier(),'roots':roots,'done':[],'native_identity':None,'repository_identity':None,'legacy_repo':repo,'source_status':'pending'}
            _write_json(self.path,record,guard=self._guard,replace=False)
        self.record=record;self.authority=copy.deepcopy(record)
        self._validate()
        if record['phase']=='complete':
            self._guard()
            if self.ctx.native_workflow._prepared() is None:
                self.ctx.native_workflow.setup_error='Git source is not prepared; configure source/key and explicitly Refresh'
                self.partial_retry_candidate=self._partial_retry_candidate()
            return
        if record['phase']=='planned':
            for root in record['roots']:
                name=root['path']
                if name in record['done']:continue
                self._guard();path=self._safe_path(name);self._unmounted(path);self._guard();current=_identity(path)
                if current is not None and current!=root['identity']:raise TransitionFailure('Private cleanup root replaced; preserve it')
                if current:
                    if current[2]=='directory':
                        if not shutil.rmtree.avoids_symlink_attacks:raise TransitionFailure('Descriptor-safe cleanup unavailable')
                        shutil.rmtree(path)
                    else:
                        with directory_at(path.parent) as fd:os.unlink(path.name,dir_fd=fd);os.fsync(fd)
                record['done'].append(name);self._save()
            self._save('legacy_cleaned')
        if record['phase']=='legacy_cleaned':
            native=self.ctx.native_workflow.data
            if native!=self.data/'native' or self.ctx.state_path!=self.data/'state.json':raise TransitionFailure('Unsupported native storage binding')
            existing=_identity(native)
            if record['native_identity'] is None:
                if existing is not None:raise TransitionFailure('Unproven new native storage; preserve it')
                with directory_at(self.data) as fd:os.mkdir('native',0o700,dir_fd=fd);os.fsync(fd)
                record['native_identity']=_identity(native);self._save()
            elif existing!=record['native_identity']:raise TransitionFailure('New native storage identity changed')
            self._guard()
            if self.ctx.native_workflow.git.git_dir!=native/'repository.git':raise TransitionFailure('Unsupported native Git storage binding')
            if set(os.listdir(native))-{'repository.git','prepared.json','prepared.tmp'}:raise TransitionFailure('Unknown new native resources; preserve them')
            repository=self.ctx.native_workflow.git.git_dir
            if record['repository_identity'] is None:
                if _info(repository) is not None:raise TransitionFailure('Unproven new Git resource; preserve it')
                self.ctx.native_workflow.git.initialize();self._guard()
                record['repository_identity']=_identity(repository);self._save()
            elif _identity(repository)!=record['repository_identity']:raise TransitionFailure('New Git resource was replaced')
            if (repository/'refs/ha-ops').exists() or (repository/'refs/heads').exists() and any((repository/'refs/heads').rglob('*')):raise TransitionFailure('Unknown new native recovery or local work; preserve it')
            clean=state_store.default_state();clean.update(operation_generation=record['generation'],last_seen_addon_version=self.version)
            prior=_json(self.ctx.state_path,missing=True)
            if prior is not None and (prior.get('operation_generation')!=record['generation'] or prior.get('active_operation') or prior.get('command_records')):raise TransitionFailure('Unknown state during private transition; preserve it')
            _write_json(self.ctx.state_path,clean,guard=self._guard)
            self.ctx.operation_store=state_store.OperationStore(self.ctx.state_path)
            self._guard()
            remote=self.ctx.native_workflow.local_remote or self.options.get('repo_url','')
            auth=self.ctx.native_workflow.auth
            missing=not remote or (not self.ctx.native_workflow.local_remote and not str(remote).startswith('https://') and (auth is None or auth.mode(self.options)=='none'))
            if missing:return self._setup_needed()
            try:self.ctx.native_workflow.prepare(self.options,freshness=self._guard,allow_unprepared_index=True,readiness_generation=record['generation'])
            except SourceUnavailable:return self._setup_needed()
            self.qualified_binding=self.ctx.native_workflow.prepared_authority
            self._guard();record['source_status']='prepared';self._save('source_prepared')
        if record['phase']=='source_prepared':
            self._guard()
            prepared_bytes=self.ctx.native_workflow._read_file(self.ctx.native_workflow.data,b'prepared.json')
            prepared=self.ctx.native_workflow._prepared()
            if self.ctx.native_workflow._read_file(self.ctx.native_workflow.data,b'prepared.json')!=prepared_bytes:raise TransitionFailure('Prepared source changed during qualification')
            if prepared is None:raise TransitionFailure('Prepared native source is unavailable')
            if prepared['remote']!=(self.ctx.native_workflow.local_remote or self.options.get('repo_url','')) or prepared['branch']!=str(self.options.get('repo_branch') or 'main'):
                self._save('legacy_cleaned')
                return self.run()
            binding=(self.ctx.native_workflow._index_snapshot(),prepared_bytes)
            if binding[0] is None:raise TransitionFailure('Prepared source lacks an index')
            self.ctx.native_workflow.save._source_fresh(self.ctx,prepared)
            self.ctx.native_workflow._verify_index(prepared)
            self.ctx.native_workflow._expect_prepared_authority(binding)
            self.qualified_binding=binding
            current=_json(self.ctx.state_path)
            if current.get('operation_generation')!=record['generation'] or current.get('active_operation') or current.get('command_records'):raise TransitionFailure('Transition state authority changed')
            if _info(self.ctx.native_workflow.data/'selection.json') is not None:raise TransitionFailure('Transition must start with an unconfirmed empty selection')
            self._guard();self._save('complete')

    def _setup_needed(self):
        # Only explicit missing-source/key preflight or a reaped fetch refusal
        # can reach this downgrade. Unknown/partial effects remain fatal.
        self._guard();w=self.ctx.native_workflow
        for path in (w.git.git_dir/'index',w.git.git_dir/'index.lock',w.prepared_path,w.data/'prepared.tmp',w.data/'selection.json'):
            if _info(path) is not None:raise TransitionFailure('Partial native preparation needs inspection; setup cannot be served')
        current=_json(self.ctx.state_path)
        if current.get('operation_generation')!=self.record['generation'] or current.get('active_operation') or current.get('command_records'):raise TransitionFailure('Setup state authority changed')
        self.ctx.native_workflow._expect_prepared_authority((None,None))
        self.qualified_binding=(None,None)
        self._guard();self.record['source_status']='setup_needed';self._save('complete')
        w.setup_error='Git source is not prepared; configure source/key and explicitly Refresh'

    def _validate(self):
        r=self.record
        if (not isinstance(r,dict) or set(r)!={'schema','phase','binding','generation','roots','done','native_identity','repository_identity','legacy_repo','source_status'} or type(r['schema']) is not int or r['schema']!=1 or r['phase'] not in PHASES or r['binding']!=self.binding or type(r['generation']) is not int or not 0<r['generation']<MAX_SAFE or not isinstance(r['roots'],list) or len(r['roots'])>16 or not isinstance(r['done'],list)):raise TransitionFailure('Invalid native transition journal; preserve private storage')
        if r['source_status'] not in {'pending','prepared','setup_needed'}:raise TransitionFailure('Invalid source-readiness journal')
        if r['phase']=='source_prepared' and r['source_status']!='prepared' or r['phase']=='complete' and r['source_status']=='pending':raise TransitionFailure('Unsettled local transition')
        if _info(self.path).st_mode&0o077:raise TransitionFailure('Transition journal must be private')
        for key in ('native_identity','repository_identity'):
            value=r[key]
            if value is not None and (not isinstance(value,list) or len(value)!=3 or any(type(i) is not int for i in value[:2]) or value[2]!='directory'):raise TransitionFailure('Invalid transition-owned storage identity')
        if r['phase'] in {'source_prepared','complete'} and (r['native_identity'] is None or r['repository_identity'] is None):raise TransitionFailure('Missing prepared storage ownership')
        legacy=r['legacy_repo'];self._safe_path(legacy)
        if legacy.split('/')[0] in set(FIXED)|set(PROTECTED):raise TransitionFailure('Invalid legacy repository plan')
        if r['phase']=='planned' and legacy!=str(self.options.get('repo_path','ha-config')).strip():raise TransitionFailure('Legacy repository configuration changed; preserve cleanup plan')
        paths=[]
        for root in r['roots']:
            if not isinstance(root,dict) or set(root)!={'path','identity'}:raise TransitionFailure('Invalid transition cleanup plan')
            if root['path'] not in set(FIXED)|{legacy}:raise TransitionFailure('Unapproved cleanup plan root')
            self._safe_path(root['path']);identity=root['identity']
            if not isinstance(identity,list) or len(identity)!=3 or any(type(i) is not int for i in identity[:2]) or identity[2] not in {'file','directory'}:raise TransitionFailure('Invalid transition cleanup identity')
            paths.append(root['path'])
        if len(set(paths))!=len(paths) or len(set(r['done']))!=len(r['done']) or not set(r['done'])<=set(paths):raise TransitionFailure('Invalid transition cleanup progress')
        if r['phase']!='planned' and set(r['done'])!=set(paths):raise TransitionFailure('Incomplete private cleanup journal')


def startup(ctx):
    """Called only before HTTP workers exist. No request/option activation flag."""
    try:
        with directory_at(ctx.data_dir) as data:
            fd=os.open('.native-transition.lock',os.O_RDWR|os.O_CREAT|os.O_NOFOLLOW,0o600,dir_fd=data)
            try:
                info=os.fstat(fd)
                if not stat.S_ISREG(info.st_mode) or info.st_nlink!=1 or info.st_uid!=os.geteuid() or info.st_mode&0o077:raise TransitionFailure('Unsafe startup lock')
                fcntl.flock(fd,fcntl.LOCK_EX)
                version=ctx.addon_version()
                auth=preserve_auth(ctx)
                if ctx.addon_version()!=version:raise TransitionFailure('Startup version changed during authentication handoff')
                ctx.log('Persistent SSH bootstrap: '+auth['trust'])
                getattr(ctx,'startup_checkpoint',lambda phase:None)('auth_preserved')
                if isinstance(version,str) and re.fullmatch(r'3\.[0-9]+\.[0-9]+',version):
                    transition=NativeTransition(ctx);transition.run()
                    ctx.operation_store=state_store.OperationStore(ctx.state_path)
                    generation=_json(ctx.state_path).get('operation_generation')
                    if type(generation) is not int or not 0<=generation<MAX_SAFE-1:raise TransitionFailure('Native operation generation is exhausted or invalid')
                    # Settle only proven prewrite refusal before expiring its evidence.
                    # Generic AppContext repair may restore registries/services and is not safe here.
                    ctx._reconcile_legacy_prewrite_failure()
                    ctx.operation_store.begin_repair();ctx.operation_store.reconcile_startup_fence();ctx.operation_store.mark_repaired()
                    transition.transfer_partial_retry()
                    ctx.native_workflow.save.clear_review();ctx.native_workflow.apply.clear_review()
                    return True
                if not isinstance(version,str) or not re.fullmatch(r'2\.[0-9]+\.[0-9]+',version):raise TransitionFailure('Unsupported startup version')
                return False
            finally:os.close(fd)
    except TransitionFailure as error:
        raise TransitionFailure(str(error)) from None
    except Exception:
        # Do not include options, Git errors, auth contents or chained paths.
        raise TransitionFailure('Native startup is incomplete; preserve private storage and inspect the transition/handoff prerequisites') from None
