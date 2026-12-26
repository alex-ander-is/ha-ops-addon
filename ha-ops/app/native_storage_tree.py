"""Private stopped-Core Snapshots; never use Git for protected storage bytes."""
import base64
import ctypes
import hashlib
import json
import os
import secrets
import stat
from pathlib import Path

from native_git import GitFailure
from native_paths import directory_at, path_bytes
from native_transition import linux_mounts

ENTRY_LIMIT = 2000
BYTE_LIMIT = 128 * 1024 * 1024
FILE_LIMIT = 32 * 1024 * 1024
XATTR_LIMIT = 1024 * 1024


def storage_file_policy(name, head=b''):
    """Shared precise database exclusion for Snapshots and patch candidates."""
    lower = os.fsdecode(name).rsplit('/', 1)[-1].lower()
    if any(lower.endswith(s) for s in ('.db', '.sqlite', '.sqlite3', '-wal', '-shm', '-journal', '.wal', '.shm', '.journal')):
        raise GitFailure('Database-like storage content is excluded')
    if head.startswith(b'SQLite format 3\0'):
        raise GitFailure('SQLite storage content is excluded')


def seal(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def identity(info):
    return [info.st_dev, info.st_ino]


def _stable(info):
    return [info.st_dev, info.st_ino, info.st_mode, info.st_uid, info.st_gid,
            info.st_size, info.st_nlink, info.st_mtime_ns, info.st_ctime_ns]


def exchange(config_fd, private_fd, stage_name="stage"):
    """Exactly one atomic Linux directory exchange, without a copy-over fallback."""
    libc = ctypes.CDLL(None, use_errno=True)
    rename = getattr(libc, 'renameat2', None)
    if rename is None:
        raise GitFailure('Atomic storage exchange is unsupported')
    rename.argtypes = (ctypes.c_int, ctypes.c_char_p, ctypes.c_int, ctypes.c_char_p, ctypes.c_uint)
    rename.restype = ctypes.c_int
    if rename(config_fd, b'.storage', private_fd, os.fsencode(stage_name), 2):
        raise GitFailure('Atomic storage exchange failed; Snapshot retained')


class StorageTree:
    def __init__(self, ctx, record):
        self.ctx, self.record = ctx, record
        self.config = Path(ctx.config_dir)
        self.resource = record.get('storage_tree') or {}
        self.name = '.ha-ops-recovery-' + record['operation_id']
        path_bytes(self.name)
        if '/' in self.name or len(os.fsencode(self.name))>240:raise GitFailure('Invalid storage operation identity')
        self.private = self.config / self.name
        self.mounts = getattr(ctx, 'startup_mount_inventory', None) or linux_mounts

    def stage_names(self, stage=None):
        stage=self.record.get('storage_stage') if stage is None else stage
        stage=stage or {}
        name=stage.get('name','stage');owner=stage.get('owner','stage-owned.json')
        if (not isinstance(name,str) or not (name=='stage' or name.startswith('stage-')) or '/' in name
                or not isinstance(owner,str) or owner!=('stage-owned.json' if name=='stage' else name+'-owned.json')):
            raise GitFailure('Invalid private stage binding')
        path_bytes(name);path_bytes(owner)
        return name,owner

    def exchange_name(self,stage=None):
        name,_=self.stage_names(stage)
        return 'exchange.json' if name=='stage' else name+'-exchange.json'

    def unmounted(self, root):
        root = Path(root)
        for mount in self.mounts():
            mount = Path(mount)
            if mount == root or root in mount.parents:
                raise GitFailure('Nested storage mount is unsupported')

    def inventory(self, root):
        self.unmounted(root)
        rows, ids = {}, {}
        total = 0
        xsize = 0
        with directory_at(root) as fd:
            device = os.fstat(fd).st_dev
            def visit(parent, name, relative, depth):
                nonlocal total, xsize
                if depth > 32 or len(os.fsencode(relative)) > 4096 or len(rows) >= ENTRY_LIMIT:
                    raise GitFailure('Storage tree inventory limit exceeded')
                before = os.fstat(parent) if name is None else os.stat(name, dir_fd=parent, follow_symlinks=False)
                directory = stat.S_ISDIR(before.st_mode)
                if before.st_dev != device or not (directory or stat.S_ISREG(before.st_mode) and before.st_nlink == 1):
                    raise GitFailure('Unsupported storage node or alias')
                flags = os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK | (os.O_DIRECTORY if directory else 0)
                child = os.dup(parent) if name is None else os.open(name, flags, dir_fd=parent)
                try:
                    if _stable(os.fstat(child)) != _stable(before):
                        raise GitFailure('Storage node changed while opening')
                    attrs = {}
                    for key in sorted(os.listxattr(child)):
                        value = os.getxattr(child, key)
                        xsize += len(os.fsencode(key)) + len(value)
                        if xsize > XATTR_LIMIT:
                            raise GitFailure('Storage extended attribute limit exceeded')
                        attrs[key] = base64.b64encode(value).decode()
                    row = dict(kind='directory' if directory else 'file', uid=before.st_uid,
                               gid=before.st_gid, mode=stat.S_IMODE(before.st_mode), xattrs=attrs)
                    if not directory:
                        storage_file_policy(name)
                        if before.st_size > FILE_LIMIT or total + before.st_size > BYTE_LIMIT:
                            raise GitFailure('Storage tree byte limit exceeded')
                        digest = hashlib.sha256(); size = 0
                        while True:
                            chunk = os.read(child, 1024 * 1024)
                            if not chunk: break
                            if size == 0: storage_file_policy(name, chunk)
                            size += len(chunk)
                            if size > FILE_LIMIT or total + size > BYTE_LIMIT:
                                raise GitFailure('Storage tree grew beyond byte limit')
                            digest.update(chunk)
                        if size != before.st_size: raise GitFailure('Storage file changed while reading')
                        total += size
                        row.update(size=size, sha256=digest.hexdigest())
                    rows[relative] = row; ids[relative] = identity(before)
                    if directory:
                        names = sorted(os.listdir(child))
                        for leaf in names:
                            path_bytes(leaf)
                            visit(child, leaf, leaf if relative == '.' else relative + '/' + leaf, depth + 1)
                        if names != sorted(os.listdir(child)):
                            raise GitFailure('Storage directory changed while reading')
                    if _stable(os.fstat(child)) != _stable(before):
                        raise GitFailure('Storage node changed during inventory')
                    if name is not None and _stable(os.stat(name, dir_fd=parent, follow_symlinks=False)) != _stable(before):
                        raise GitFailure('Storage name changed during inventory')
                finally: os.close(child)
            visit(fd, None, '.', 0)
        return dict(rows=rows, ids=ids, seal=seal(rows), entries=len(rows), bytes=total)

    def _json(self, name, value, replace=False):
        with directory_at(self.private) as fd:
            output = name+'.tmp' if replace else name
            out = os.open(output, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=fd)
            try:
                raw = json.dumps(value, sort_keys=True).encode()
                with os.fdopen(out, 'wb', closefd=False) as target:
                    target.write(raw); target.flush(); os.fsync(out)
            finally: os.close(out)
            if replace:os.rename(output,name,src_dir_fd=fd,dst_dir_fd=fd)
            os.fsync(fd)

    def _read(self, name):
        with directory_at(self.private) as fd:
            file = os.open(name, os.O_RDONLY | os.O_NOFOLLOW, dir_fd=fd)
            try:
                info = os.fstat(file)
                if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o600 or info.st_size > 8 * 1024 * 1024:
                    raise GitFailure('Unsafe private storage authority')
                with os.fdopen(file, 'rb', closefd=False) as source: return json.load(source)
            finally: os.close(file)

    def owned(self):
        if self.resource.get('name') != self.name:
            raise GitFailure('Storage resource binding changed')
        self.unmounted(self.private)
        with directory_at(self.private) as fd:
            info = os.fstat(fd)
            if identity(info) != self.resource.get('identity') or info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o700:
                raise GitFailure('Private storage ownership changed')
        if self._read('ownership.json') != dict(operation_id=self.record['operation_id'], generation=self.record['generation'], identity=self.resource['identity']):
            raise GitFailure('Private storage operation owner changed')
        expected = {'ownership.json', 'baseline.json', 'baseline'}
        optional=set()
        attempts=list(self.record.get('storage_abandoned') or [])
        attempts.extend(row['stage'] for row in self.record.get('storage_completed_exchanges',[]))
        if self.record.get('storage_stage'):attempts.append(self.record['storage_stage'])
        for attempt in attempts:
            name,owner=self.stage_names(attempt);optional.update({name,owner,owner+'.tmp',self.exchange_name(attempt)})
        if self.record.get('storage_exchange'):expected.add(self.exchange_name())
        if not expected<=set(os.listdir(self.private)) or set(os.listdir(self.private))-(expected|optional):
            raise GitFailure('Unexpected private storage resource; preserve recovery')

    def baseline(self):
        self.owned()
        manifest = self._read('baseline.json')
        actual = self.inventory(self.private / 'baseline')
        if actual != manifest or actual['seal'] != self.resource.get('seal'):
            raise GitFailure('Private storage Snapshot changed')
        return actual

    def capacity(self, size):
        with directory_at(self.config) as fd:
            value = os.fstatvfs(fd)
        required = 2 * size + 16 * 1024 * 1024
        if value.f_bavail * value.f_frsize < required or value.f_favail < 2 * ENTRY_LIMIT + 32:
            raise GitFailure('Insufficient config mount capacity for private storage recovery')

    def clone(self, source, target, expected, existing=False, created=None):
        self.capacity(expected['bytes'])
        with directory_at(source) as original, directory_at(target.parent) as parent:
            if not existing:os.mkdir(target.name, 0o700, dir_fd=parent)
            def copy(src, dst, relative):
                row = expected['rows'][relative]
                info=os.fstat(src)
                if identity(info)!=expected['ids'][relative] or (stat.S_ISDIR(info.st_mode) if row['kind']=='directory' else stat.S_ISREG(info.st_mode) and info.st_nlink==1) is not True:raise GitFailure('Storage clone source descriptor changed')
                if row['kind'] == 'directory':
                    for leaf in sorted(os.listdir(src)):
                        child_rel = leaf if relative == '.' else relative + '/' + leaf
                        data = expected['rows'].get(child_rel)
                        if data is None: raise GitFailure('Storage source gained unknown child')
                        if data['kind'] == 'directory':
                            os.mkdir(leaf, 0o700, dir_fd=dst)
                            a = os.open(leaf, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=src)
                            b = os.open(leaf, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=dst)
                        else:
                            a = os.open(leaf, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=src)
                            b = os.open(leaf, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=dst)
                        try:
                            if created:created(child_rel,os.fstat(b))
                            copy(a, b, child_rel)
                        finally: os.close(a); os.close(b)
                else:
                    size = 0
                    while True:
                        raw = os.read(src, 1024 * 1024)
                        if not raw: break
                        size += len(raw)
                        if size > row['size']: raise GitFailure('Storage source changed during copy')
                        view = memoryview(raw)
                        while view:
                            count = os.write(dst, view)
                            if count <= 0: raise GitFailure('Short storage snapshot write')
                            view = view[count:]
                    if size != row['size']: raise GitFailure('Storage source shrank during copy')
                os.fchown(dst, row['uid'], row['gid'])
                for key, value in row['xattrs'].items(): os.setxattr(dst, key, base64.b64decode(value))
                os.fchmod(dst, row['mode']); os.fsync(dst)
            with directory_at(target) as dest: copy(original, dest, '.')
            os.fsync(parent)
        copied = self.inventory(target)
        if copied['rows'] != expected['rows'] or self.inventory(source) != expected:
            raise GitFailure('Storage clone readback mismatch')
        return copied

    def capture(self, publish, stopped):
        before = self.inventory(self.config / '.storage'); self.capacity(before['bytes'])
        stopped()
        self.record['storage_tree'] = self.resource = dict(name=self.name, ready=False)
        publish('storage_tree_create_intent')
        with directory_at(self.config) as fd:
            os.mkdir(self.name, 0o700, dir_fd=fd)
            with directory_at(self.private) as private:
                os.fchmod(private, 0o700); self.resource['identity'] = identity(os.fstat(private)); os.fsync(private)
            os.fsync(fd)
        self._json('ownership.json', dict(operation_id=self.record['operation_id'], generation=self.record['generation'], identity=self.resource['identity']))
        publish('storage_tree_capturing')
        baseline = self.clone(self.config / '.storage', self.private / 'baseline', before)
        self._json('baseline.json', baseline)
        stopped()
        if self.inventory(self.config / '.storage') != before: raise GitFailure('Stopped storage changed while capturing')
        self.resource.update(ready=True, seal=baseline['seal'], entries=baseline['entries'], bytes=baseline['bytes'])
        publish('ready')
        self.baseline()

    def discard_partial_stage(self):
        name,owner=self.stage_names()
        if os.path.lexists(self.private/self.exchange_name()) or os.path.lexists(self.private/(owner+'.tmp')):raise GitFailure('Unpublished stage authority retained for inspection')
        owners=self._read(owner)
        with directory_at(self.private/name) as root:
            def check(fd,relative):
                if identity(os.fstat(fd))!=owners.get(relative):raise GitFailure('Unknown partial stage node')
                for name in os.listdir(fd):
                    path=name if relative=='.' else relative+'/'+name
                    info=os.stat(name,dir_fd=fd,follow_symlinks=False)
                    if identity(info)!=owners.get(path):raise GitFailure('Unknown partial stage child')
                    if stat.S_ISDIR(info.st_mode):
                        child=os.open(name,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=fd)
                        try:check(child,path)
                        finally:os.close(child)
                    elif not stat.S_ISREG(info.st_mode) or info.st_nlink!=1:raise GitFailure('Unknown partial stage type')
            check(root,'.')
        self._remove_tree(name,owners)
        with directory_at(self.private) as fd:os.unlink(owner,dir_fd=fd);os.fsync(fd)

    def _remove_tree(self,name,owners):
        self.unmounted(self.private/name)
        with directory_at(self.private) as parent:
            def remove(fd,relative):
                self.unmounted(self.private/name/(relative if relative!='.' else ''))
                if identity(os.fstat(fd))!=owners.get(relative):raise GitFailure('Private cleanup directory replaced')
                for leaf in os.listdir(fd):
                    path=leaf if relative=='.' else relative+'/'+leaf
                    value=os.stat(leaf,dir_fd=fd,follow_symlinks=False)
                    if identity(value)!=owners.get(path):raise GitFailure('Unknown private cleanup child')
                    if stat.S_ISDIR(value.st_mode):
                        child=os.open(leaf,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=fd)
                        try:remove(child,path)
                        finally:os.close(child)
                        if identity(os.stat(leaf,dir_fd=fd,follow_symlinks=False))!=owners[path]:raise GitFailure('Cleanup child changed')
                        os.rmdir(leaf,dir_fd=fd)
                    elif stat.S_ISREG(value.st_mode) and value.st_nlink==1:
                        if identity(os.stat(leaf,dir_fd=fd,follow_symlinks=False))!=owners[path]:raise GitFailure('Cleanup file changed')
                        os.unlink(leaf,dir_fd=fd)
                    else:raise GitFailure('Unknown private cleanup node')
            child=os.open(name,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW,dir_fd=parent)
            try:remove(child,'.')
            finally:os.close(child)
            if identity(os.stat(name,dir_fd=parent,follow_symlinks=False))!=owners['.']:raise GitFailure('Cleanup root changed')
            os.rmdir(name,dir_fd=parent);os.fsync(parent)

    def observation(self):
        baseline = self.baseline()
        live = self.inventory(self.config / '.storage')
        intent = self.record.get('storage_exchange')
        if not intent: return 'ready', live, baseline
        stage = self.inventory(self.private / self.stage_names()[0])
        exact=self._read(self.exchange_name())
        if seal(exact)!=intent.get('authority'):raise GitFailure('Storage exchange authority changed')
        if live==exact.get('live') and stage==exact.get('stage'):return 'before',live,stage
        if live==exact.get('stage') and stage==exact.get('live'):return 'after',live,stage
        raise GitFailure('Storage exchange outcome is unknown; preserve all trees')

    def restore(self, publish, stopped, checkpoint, local_guard=lambda:None):
        state, live, stage = self.observation()
        if state == 'ready':
            if self.record.get('storage_stage'):
                try:self.discard_partial_stage()
                except GitFailure:
                    # Publication gaps never grant ownership. Preserve the entire old attempt untouched.
                    self.record.setdefault('storage_abandoned',[]).append(dict(self.record['storage_stage']))
                self.record.pop('storage_stage')
                publish('storage_tree_stage_retired')
            baseline = self.baseline()
            self.capacity(baseline['bytes']); stopped()
            if self.record.get('storage_abandoned') or self.record.get('storage_completed_exchanges'):
                name='stage-'+secrets.token_hex(12);owner=name+'-owned.json'
            else:name,owner='stage','stage-owned.json'
            self.record['storage_stage']={'name':name,'owner':owner,'creating':True}
            publish('storage_tree_stage_create_intent')
            with directory_at(self.private) as fd:
                os.mkdir(name,0o700,dir_fd=fd)
                with directory_at(self.private/name) as child:stage_id=identity(os.fstat(child))
                os.fsync(fd)
            owners={'.':stage_id}
            self._json(owner,owners)
            self.record['storage_stage']={'name':name,'owner':owner,'identity':stage_id}
            publish('storage_tree_stage_created')
            def created(relative,info):
                owners[relative]=identity(info)
                self._json(owner,owners,True)
            stage = self.clone(self.private / 'baseline', self.private / name, baseline,True,created)
            if self.inventory(self.config / '.storage') != live: raise GitFailure('Storage changed during recovery preparation')
            exact=dict(live=live,stage=stage)
            self._json(self.exchange_name(),exact)
            self.record['storage_exchange'] = dict(live=live['ids']['.'], stage=stage['ids']['.'], live_seal=live['seal'], baseline_seal=baseline['seal'],authority=seal(exact))
            publish('storage_tree_exchange_intent')
            state = 'before'
        stopped()
        expected = self.observation()
        if expected[0] != state or expected[1] != live or expected[2] != stage:
            raise GitFailure('Storage exchange inputs changed after wait')
        with directory_at(self.config) as config, directory_at(self.private) as private:
            # Last remote/authority wait precedes complete local readback; the syscall follows without another wait.
            stopped()
            if self.observation() != expected: raise GitFailure('Storage exchange inputs changed at final boundary')
            if identity(os.fstat(config)) != self.record['binding'][2][1:] or identity(os.fstat(private)) != self.resource['identity']:
                raise GitFailure('Storage exchange parent descriptor changed')
            if state == 'before':
                checkpoint('storage_tree_before_exchange')
                # Checkpoint is a fault-injection seam; it cannot bypass the final local guard.
                if self.observation() != expected: raise GitFailure('Storage exchange changed at checkpoint')
                local_guard()
                name=self.stage_names()[0]
                exchange(config,private) if name=='stage' else exchange(config,private,name)
                checkpoint('storage_tree_after_exchange')
            local_guard()
            os.fsync(config); os.fsync(private)
        stopped()
        state, restored, displaced = self.observation()
        if state != 'after': raise GitFailure('Storage restore outcome not established')
        publish('storage_tree_restored')
        return restored

    def retire_completed_exchange(self):
        """Keep the old displaced tree sealed while a new confirmed cycle begins."""
        if not self.record.get('storage_exchange'):return
        self.baseline()
        exact=self._read(self.exchange_name())
        if seal(exact)!=self.record['storage_exchange'].get('authority'):
            raise GitFailure('Prior storage exchange authority changed')
        displaced=self.inventory(self.private/self.stage_names()[0])
        if displaced!=exact.get('live'):
            raise GitFailure('Prior displaced storage tree changed; Snapshot retained')
        self.record.setdefault('storage_completed_exchanges',[]).append(dict(
            stage=self.record['storage_stage'],exchange=self.record['storage_exchange'],displaced=displaced))
        self.record.pop('storage_stage');self.record.pop('storage_exchange')

    def cleanup(self,started=False):
        self.owned()
        if self.record.get('storage_abandoned'):raise GitFailure('Ambiguous old stage attempts retained for explicit inspection')
        baseline=self.baseline()
        displaced=None
        if self.record.get('storage_exchange'):
            if started:
                # Core may migrate the live tree after the exact stopped receipt.
                # Cleanup owns only the sealed private displaced tree.
                exact=self._read(self.exchange_name())
                displaced=self.inventory(self.private/self.stage_names()[0])
                if (seal(exact)!=self.record['storage_exchange'].get('authority')
                        or exact.get('live')!=displaced or exact.get('stage')!=self.record.get('storage_restored')):
                    raise GitFailure('Storage cleanup requires the exact durable rollback receipt')
            else:
                state,live,displaced=self.observation()
                if state!='after':raise GitFailure('Storage cleanup requires restored terminal tree')
        if displaced:self._remove_tree(self.stage_names()[0],displaced['ids'])
        retired=set()
        for row in self.record.get('storage_completed_exchanges',[]):
            name,owner=self.stage_names(row['stage']);exchange_name=self.exchange_name(row['stage'])
            exact=self._read(exchange_name)
            if seal(exact)!=row['exchange']['authority'] or self.inventory(self.private/name)!=row['displaced'] or exact.get('live')!=row['displaced']:
                raise GitFailure('Retired storage exchange changed; private copies retained')
            self._remove_tree(name,row['displaced']['ids']);retired.update({owner,exchange_name})
        self._remove_tree('baseline',baseline['ids'])
        with directory_at(self.config) as config, directory_at(self.private) as private:
            if identity(os.fstat(private))!=self.resource['identity']:raise GitFailure('Cleanup identity changed')
            expected={'ownership.json','baseline.json'} | retired | ({self.stage_names()[1]} if self.record.get('storage_stage') else set()) | ({self.exchange_name()} if self.record.get('storage_exchange') else set())
            if set(os.listdir(private))!=expected:raise GitFailure('Unknown retained private child')
            for name in expected:
                self._read(name)
                os.unlink(name,dir_fd=private)
            os.fsync(private);os.rmdir(self.name,dir_fd=config);os.fsync(config)


def _private_errors(method):
    def guarded(*args, **kwargs):
        try:return method(*args, **kwargs)
        except GitFailure:raise
        except (OSError,ValueError,KeyError,TypeError,AttributeError):
            raise GitFailure('Private storage operation refused; Snapshot retained for inspection') from None
    return guarded


for _name in ('inventory','clone','capture','baseline','owned','observation','restore','cleanup','discard_partial_stage'):
    setattr(StorageTree,_name,_private_errors(getattr(StorageTree,_name)))
