"""Native age adapter with quarantined subprocess output and private key storage.

This module grants neither HTTP authorization nor Git/live-write authority.
Callers must supply their current operation/session guard around every use.
"""
from contextlib import contextmanager
from dataclasses import dataclass
from contextvars import ContextVar
import fcntl
import hashlib
import json
import math
import os
from pathlib import Path
import re
import secrets
import selectors
import signal
import stat
import subprocess
import threading
import time

from native_git import GitFailure, FILE_CONTENT_LIMIT
from native_paths import directory_at, path_bytes, refusal

_DESIRED_UNSET = object()
POLICY_KEY = '.ha-ops/encryption.json'
CIPHERTEXT_LIMIT = FILE_CONTENT_LIMIT + 128 * 1024
KEY_LIMIT = 65536
POLICY_LIMIT = 1024 * 1024
CATALOG_LIMIT = 4 * 1024 * 1024
RECIPIENT = re.compile(r'age1pq1[023456789acdefghjklmnpqrstuvwxyz]{100,8192}')
CLASSIC_RECIPIENT = re.compile(r'age1[023456789acdefghjklmnpqrstuvwxyz]{58}')
KEY_ID = re.compile(r'[0-9a-f]{64}')
_AUTHORITY = ContextVar('ha_ops_encryption_authority', default=None)
_RECOVERY = ContextVar('ha_ops_encryption_recovery', default=None)


@contextmanager
def request_scope(session, guard):
    token = _AUTHORITY.set((session, guard))
    try:
        guard()
        yield
    finally:
        _AUTHORITY.reset(token)


@contextmanager
def detached_request_authority():
    """New worker threads retain their original no-request-authority boundary."""
    authority=_AUTHORITY.set(None);recovery=_RECOVERY.set(None)
    try:yield
    finally:_RECOVERY.reset(recovery);_AUTHORITY.reset(authority)


@contextmanager
def operation_scope(paths, guard):
    token = _RECOVERY.set((frozenset(paths), guard))
    try:
        guard()
        yield
    finally:
        _RECOVERY.reset(token)


def admitted():
    recovery = _RECOVERY.get()
    if recovery and 'homeassistant/.storage/core.config_entries' in recovery[0]:
        recovery[1]()
        return True
    current = _AUTHORITY.get()
    if current is None:
        return False
    current[1]()
    return True


class EncryptionFailure(GitFailure):
    """A sanitized failure that never carries child output or secret inputs."""


class EncryptionEligibilityFailure(EncryptionFailure):
    """Fixed policy reason plus bounded canonical relative path, never child output."""
    def __init__(self, path, result):
        try:
            safe=encryptable_path(path).decode('utf8','strict')
            if len(safe.encode())>1024:raise ValueError('Bounded feedback path required')
        except (ValueError,UnicodeError):safe='(unavailable path)'
        self.encryption_path, self.encryption_code = safe, result['encryption_code']
        self.encryption_reason = result['encryption_reason']
        super().__init__(self.encryption_path + ': ' + self.encryption_reason,diagnostic_code='file_missing' if result.get('diagnostic_code')=='file_missing' else None)


class ProviderUnavailable(EncryptionFailure):
    """The provider could not complete its bounded operation."""


class InvalidIdentity(EncryptionFailure):
    """The native parser rejected the supplied identity, without diagnostics."""


def normalized_identity(raw):
    if not isinstance(raw, bytes) or len(raw) > KEY_LIMIT:
        raise InvalidIdentity('Invalid key format', diagnostic_code='key_invalid')
    try:
        lines = [line.strip() for line in raw.decode('ascii').splitlines()
                 if line.strip() and not line.lstrip().startswith('#')]
    except UnicodeError:
        raise InvalidIdentity('Invalid key format', diagnostic_code='key_invalid') from None
    if len(lines) != 1 or not re.fullmatch(r'AGE-SECRET-KEY-(?:PQ-1|1)[A-Z0-9]+', lines[0]):
        raise InvalidIdentity('Invalid key format', diagnostic_code='key_invalid')
    return (lines[0] + '\n').encode()


def unique(pairs):
    value = {}
    for key, item in pairs:
        if key in value:
            raise EncryptionFailure('Duplicate encryption document field', diagnostic_code='proposal_invalid')
        value[key] = item
    return value


def public_key_id(recipient):
    return hashlib.sha256(recipient.encode('utf8')).hexdigest()


def encryptable_path(value):
    path = path_bytes(value)
    if path == b'homeassistant/.storage/core.config_entries':
        return path
    reason = refusal(path)
    if reason:
        raise EncryptionFailure('File is outside the qualified encryption scope', diagnostic_code='path_unsafe')
    return path


@dataclass(frozen=True)
class EncryptionPolicy:
    files: dict

    @classmethod
    def parse(cls, raw, validate_recipient=None):
        if raw is None:
            return cls({})
        if isinstance(raw,bytes) and len(raw)>POLICY_LIMIT:
            raise EncryptionFailure('Encryption policy exceeds budget',diagnostic_code='budget_exceeded',diagnostic_context={'resource':'policy_bytes','limit':POLICY_LIMIT})
        if not isinstance(raw, bytes):
            raise EncryptionFailure('Bounded encryption policy required', diagnostic_code='policy_invalid')
        try:
            value = json.loads(raw.decode('utf8', 'strict'), object_pairs_hook=unique)
            if (not isinstance(value, dict) or set(value) != {'schema', 'files'}
                    or type(value['schema']) is not int or value['schema'] != 1
                    or not isinstance(value['files'], dict)):
                raise ValueError()
            files = {}
            for path, entry in value['files'].items():
                encryptable_path(path)
                if (not isinstance(entry, dict) or set(entry) != {'format', 'recipient', 'key_id'}
                        or entry['format'] != 'age-v1' or not isinstance(entry['recipient'], str)
                        or not (RECIPIENT.fullmatch(entry['recipient']) or CLASSIC_RECIPIENT.fullmatch(entry['recipient']))
                        or entry['key_id'] != public_key_id(entry['recipient'])):
                    raise ValueError()
                if validate_recipient:
                    validate_recipient(entry['recipient'])
                files[path] = dict(entry)
            return cls(files)
        except (ValueError, TypeError, UnicodeError, RecursionError):
            raise EncryptionFailure('Invalid schema 1 encryption policy', diagnostic_code='policy_invalid') from None

    def encode(self):
        raw = (json.dumps({'schema': 1, 'files': self.files}, sort_keys=True, indent=2) + '\n').encode()
        self.parse(raw)
        return raw


class Age:
    def __init__(self, executable='/usr/local/bin/age', keygen='/usr/local/bin/age-keygen', timeout=30):
        if not math.isfinite(timeout) or timeout <= 0:
            raise ValueError('Finite positive encryption deadline required')
        for path in (executable, keygen):
            if not os.path.isabs(path):
                raise ValueError('Absolute pinned encryption executable required')
        self.executable, self.keygen, self.timeout = executable, keygen, timeout

    def _run(self, argv, raw=b'', limit=CIPHERTEXT_LIMIT, guard=lambda: None, pass_fds=(), rejection=EncryptionFailure):
        """Drain bounded stdout/stderr without ever admitting partial output."""
        if not isinstance(raw, bytes) or len(raw) > CIPHERTEXT_LIMIT:
            raise EncryptionFailure('Encryption input exceeds the file budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
        guard()
        deadline = time.monotonic() + self.timeout
        process = None
        output, errors = bytearray(), 0
        environment = {'PATH': os.defpath, 'LC_ALL': 'C', 'HOME': '/nonexistent'}
        try:
            process = subprocess.Popen(argv, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                       stderr=subprocess.PIPE, env=environment, shell=False,
                                       start_new_session=True, close_fds=True, pass_fds=pass_fds)
            position = 0
            with selectors.DefaultSelector() as selector:
                for stream in (process.stdin, process.stdout, process.stderr):
                    os.set_blocking(stream.fileno(), False)
                selector.register(process.stdout, selectors.EVENT_READ, 'stdout')
                selector.register(process.stderr, selectors.EVENT_READ, 'stderr')
                if raw:
                    selector.register(process.stdin, selectors.EVENT_WRITE, 'stdin')
                else:
                    process.stdin.close()
                while selector.get_map():
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        raise ProviderUnavailable('Encryption operation timed out', diagnostic_code='provider_timeout', diagnostic_context={'resource':'provider_seconds','limit':self.timeout})
                    guard()
                    for key, _ in selector.select(min(remaining, 0.1)):
                        if key.data == 'stdin':
                            try:
                                position += os.write(key.fd, raw[position:position + 65536])
                            except BrokenPipeError:
                                position = len(raw)
                            if position == len(raw):
                                selector.unregister(key.fileobj)
                                key.fileobj.close()
                        else:
                            chunk = os.read(key.fd, 65536)
                            if not chunk:
                                selector.unregister(key.fileobj)
                                continue
                            if key.data == 'stdout':
                                output.extend(chunk)
                                if len(output) > limit:
                                    raise ProviderUnavailable('Encryption output exceeds the file budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'provider_output_bytes','limit':limit})
                            else:
                                errors += len(chunk)
                                if errors > 65536:
                                    raise ProviderUnavailable('Encryption diagnostic budget exceeded', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'provider_diagnostic_bytes','limit':65536})
            process.wait(timeout=max(0.001, deadline - time.monotonic()))
            guard()
            if process.returncode < 0:
                raise ProviderUnavailable('Encryption executable interrupted', diagnostic_code='provider_failed')
            if process.returncode != 0:
                raise rejection('Invalid key format' if rejection is InvalidIdentity else 'Encryption operation failed; check the required key and complete file',diagnostic_code='key_invalid' if rejection is InvalidIdentity else 'provider_failed')
            guard()
            return bytes(output)
        except (OSError, subprocess.SubprocessError):
            raise ProviderUnavailable('Encryption executable unavailable or operation interrupted', diagnostic_code='provider_unavailable') from None
        finally:
            if process is not None:
                if process.returncode is None:
                    try:
                        os.killpg(process.pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
                    process.wait()
                for stream in (process.stdin, process.stdout, process.stderr):
                    if stream and not stream.closed:
                        stream.close()

    def validate_recipient(self, recipient, historical=False):
        if not isinstance(recipient, str) or not (RECIPIENT.fullmatch(recipient) or historical and CLASSIC_RECIPIENT.fullmatch(recipient)):
            raise EncryptionFailure('A native hybrid age recipient is required', diagnostic_code='key_required')
        self._run([self.executable, '--encrypt', '--recipient', recipient], limit=128 * 1024)
        return recipient

    def encrypt(self, raw, recipient, guard=lambda: None):
        if not isinstance(raw, bytes) or len(raw) > FILE_CONTENT_LIMIT:
            raise EncryptionFailure('Native file exceeds the encryption budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'file_bytes','limit':FILE_CONTENT_LIMIT})
        if not isinstance(recipient, str) or not RECIPIENT.fullmatch(recipient):
            raise EncryptionFailure('A native hybrid age recipient is required', diagnostic_code='key_required')
        return self._run([self.executable, '--encrypt', '--recipient', recipient], raw, guard=guard)

    def decrypt(self, raw, identity, guard=lambda: None):
        if not raw.startswith(b'age-encryption.org/v1\n'):
            raise EncryptionFailure('Encrypted policy requires a native age ciphertext', diagnostic_code='policy_invalid')
        if type(identity) is not int:
            raise EncryptionFailure('A verified private identity descriptor is required', diagnostic_code='key_required')
        return self._run([self.executable, '--decrypt', '--identity', '/dev/fd/' + str(identity)], raw,
                         limit=FILE_CONTENT_LIMIT, guard=guard, pass_fds=(identity,))

    def validate_identity(self, raw, guard=lambda: None, expected_key_id=None):
        guard()
        identity = normalized_identity(raw)
        if expected_key_id is not None and (not isinstance(expected_key_id, str) or not KEY_ID.fullmatch(expected_key_id)):
            raise EncryptionFailure('Exact public key ID required', diagnostic_code='key_required')
        output = self._run([self.keygen, '-y'], identity, limit=KEY_LIMIT,
                           guard=guard, rejection=InvalidIdentity)
        try:
            recipient = output.decode('ascii').removesuffix('\n')
        except UnicodeError:
            raise InvalidIdentity('Invalid key format', diagnostic_code='key_invalid') from None
        if not (RECIPIENT.fullmatch(recipient) or CLASSIC_RECIPIENT.fullmatch(recipient)):
            raise InvalidIdentity('Invalid key format', diagnostic_code='key_invalid')
        guard()
        key_id = public_key_id(recipient)
        result = dict(valid=True, key_id=key_id, can_select=bool(RECIPIENT.fullmatch(recipient)))
        if expected_key_id is not None:
            result['matches_expected'] = key_id == expected_key_id
        return result

    def recipient(self, identity, guard=lambda: None):
        if type(identity) is not int:
            raise EncryptionFailure('A verified private identity descriptor is required', diagnostic_code='key_required')
        raw = self._run([self.keygen, '-y', '/dev/fd/' + str(identity)], limit=KEY_LIMIT, guard=guard, pass_fds=(identity,))
        try:
            value = raw.decode('ascii').removesuffix('\n')
        except UnicodeError:
            raise EncryptionFailure('Invalid native encryption identity', diagnostic_code='key_invalid') from None
        if not (RECIPIENT.fullmatch(value) or CLASSIC_RECIPIENT.fullmatch(value)):
            raise EncryptionFailure('Unsupported native encryption identity', diagnostic_code='key_invalid')
        return value


def _identity(info):
    return (info.st_dev, info.st_ino, info.st_mode, info.st_uid, info.st_gid,
            info.st_nlink, info.st_size, info.st_mtime_ns, info.st_ctime_ns)


class KeyStore:
    def __init__(self, data_root='/data', age=None):
        self.root = Path(data_root)
        self.directory = self.root / 'encryption' / 'keys'
        self.age = age or Age()
        self.lock = threading.RLock()

    @contextmanager
    def disk(self, create=False):
        with self.lock, directory_at(self.root) as root_fd:
            current = os.dup(root_fd)
            try:
                for name in ('encryption', 'keys'):
                    if create:
                        try:
                            os.mkdir(name, 0o700, dir_fd=current)
                        except FileExistsError:
                            pass
                    child = os.open(name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=current)
                    info = os.fstat(child)
                    if info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o700:
                        os.close(child)
                        raise EncryptionFailure('Unsafe private encryption directory', diagnostic_code='key_store_invalid')
                    observed = os.stat(name, dir_fd=current, follow_symlinks=False)
                    if (info.st_dev, info.st_ino) != (observed.st_dev, observed.st_ino):
                        os.close(child)
                        raise EncryptionFailure('Private encryption directory changed', diagnostic_code='key_store_invalid')
                    os.close(current)
                    current = child
                fcntl.flock(current, fcntl.LOCK_EX)
                with directory_at(self.directory) as check:
                    if _identity(os.fstat(check))[:2] != _identity(os.fstat(current))[:2]:
                        raise EncryptionFailure('Private encryption directory changed', diagnostic_code='key_store_invalid')
                yield current
            finally:
                os.close(current)

    @contextmanager
    def _descriptor(self, directory, name, limit=KEY_LIMIT):
        fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory)
        try:
            info = os.fstat(fd)
            if (not stat.S_ISREG(info.st_mode) or info.st_nlink != 1
                    or info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o600):
                raise EncryptionFailure('Unsafe private encryption file', diagnostic_code='key_store_invalid')
            if info.st_size>limit:raise EncryptionFailure('Private encryption file exceeds budget',diagnostic_code='budget_exceeded',diagnostic_context={'resource':'private_key_bytes','limit':limit})
            value = os.read(fd, limit + 1)
            if len(value) > limit:
                raise EncryptionFailure('Private encryption file exceeds budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'private_key_bytes','limit':limit})
            os.lseek(fd, 0, os.SEEK_SET)
            yield fd, value
            if (_identity(os.fstat(fd)) != _identity(info)
                    or _identity(os.stat(name, dir_fd=directory, follow_symlinks=False)) != _identity(info)):
                raise EncryptionFailure('Private encryption file changed', diagnostic_code='key_store_invalid')
        finally:
            os.close(fd)

    def _read(self, directory, name, limit=KEY_LIMIT):
        with self._descriptor(directory, name, limit) as (_, raw):
            return raw

    def _atomic(self, directory, name, raw):
        with directory_at(self.directory) as current:
            if _identity(os.fstat(current))[:2] != _identity(os.fstat(directory))[:2]:
                raise EncryptionFailure('Private encryption directory changed before write', diagnostic_code='key_store_invalid')
        limit = CATALOG_LIMIT if name == 'catalog.json' else KEY_LIMIT
        if len(raw) > limit:
            raise EncryptionFailure('Private encryption store byte budget exceeded; retained keys are preserved', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'key_catalog_bytes','limit':CATALOG_LIMIT})
        temporary = '.pending-' + secrets.token_hex(16)
        fd = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=directory)
        try:
            os.fchmod(fd, 0o600)
            with os.fdopen(fd, 'wb', closefd=False) as stream:
                stream.write(raw)
                stream.flush()
                os.fsync(fd)
            os.replace(temporary, name, src_dir_fd=directory, dst_dir_fd=directory)
            os.fsync(directory)
        finally:
            os.close(fd)
            try:
                os.unlink(temporary, dir_fd=directory)
            except FileNotFoundError:
                pass

    def _catalog(self, directory):
        try:
            raw = self._read(directory, 'catalog.json', CATALOG_LIMIT)
        except FileNotFoundError:
            # Orphaned valid identities from interruption may be imported again.
            return {'schema': 1, 'active': None, 'keys': {}}
        try:
            value = json.loads(raw, object_pairs_hook=unique)
            if (not isinstance(value, dict) or set(value) != {'schema', 'active', 'keys'}
                    or type(value['schema']) is not int or value['schema'] != 1
                    or not isinstance(value['keys'], dict)
                    or value['active'] is not None and value['active'] not in value['keys']):
                raise ValueError()
            for key_id, recipient in value['keys'].items():
                if (not KEY_ID.fullmatch(key_id) or not isinstance(recipient, str)
                        or not (RECIPIENT.fullmatch(recipient) or CLASSIC_RECIPIENT.fullmatch(recipient))
                        or public_key_id(recipient) != key_id):
                    raise ValueError()
            if value['active'] is not None and not RECIPIENT.fullmatch(value['keys'][value['active']]):
                raise ValueError()
            return value
        except (ValueError, TypeError, RecursionError):
            raise EncryptionFailure('Invalid private encryption catalog', diagnostic_code='key_store_invalid') from None

    def public(self):
        try:
            with self.disk() as directory:
                return self._catalog(directory)
        except FileNotFoundError:
            return {'schema': 1, 'active': None, 'keys': {}}

    def import_key(self, raw, active=False, guard=lambda: None):
        identity = normalized_identity(raw)
        guard()
        with self.disk(create=True) as directory:
            catalog = self._catalog(directory)
            before_active = catalog['active']
            before_keys = dict(catalog['keys'])
            name = '.import-' + secrets.token_hex(16)
            self._atomic(directory, name, identity)
            try:
                with self._descriptor(directory, name) as (fd, imported):
                    if imported != identity:
                        raise EncryptionFailure('Private encryption import changed', diagnostic_code='key_store_invalid')
                    recipient = self.age.recipient(fd, guard)
                if active and not RECIPIENT.fullmatch(recipient):
                    raise EncryptionFailure('Historical classic keys support decryption only', diagnostic_code='key_invalid')
                key_id = public_key_id(recipient)
                catalog['keys'][key_id] = recipient
                if active:
                    catalog['active'] = key_id
                encoded_catalog = json.dumps(catalog, sort_keys=True).encode()
                if len(encoded_catalog) > CATALOG_LIMIT:
                    raise EncryptionFailure('Private encryption catalog byte budget exceeded; retained keys are preserved', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'key_catalog_bytes','limit':CATALOG_LIMIT})
                guard()
                try:
                    previous = self._read(directory, key_id + '.txt')
                except FileNotFoundError:
                    self._atomic(directory, key_id + '.txt', identity)
                else:
                    if previous != identity:
                        raise EncryptionFailure('Encryption identity differs from retained key', diagnostic_code='key_invalid')
                guard()
                changed = before_active != catalog['active']
                stored = key_id not in before_keys
                if stored or changed:
                    self._atomic(directory, 'catalog.json', encoded_catalog)
                return dict(key_id=key_id, recipient=recipient, active=catalog['active'] == key_id,
                            selection_changed=changed, stored=stored)
            finally:
                os.unlink(name, dir_fd=directory)

    def create(self, guard=lambda: None):
        guard()
        with self.disk(create=True) as directory:
            name = '.generated-' + secrets.token_hex(16)
            try:
                self.age._run([self.age.keygen, '-pq=true', '-o', '/dev/fd/' + str(directory) + '/' + name], guard=guard, pass_fds=(directory,))
                raw = self._read(directory, name)
            finally:
                try:
                    os.unlink(name, dir_fd=directory)
                except FileNotFoundError:
                    pass
        return self.import_key(raw, active=True, guard=guard)

    def select(self, key_id, guard=lambda: None):
        guard()
        with self.disk() as directory:
            catalog = self._catalog(directory)
            recipient = catalog['keys'].get(key_id)
            if not isinstance(recipient, str) or not RECIPIENT.fullmatch(recipient):
                raise EncryptionFailure('Select an imported native hybrid key', diagnostic_code='key_required')
            with self._descriptor(directory, key_id + '.txt') as (fd, _):
                if self.age.recipient(fd, guard) != recipient:
                    raise EncryptionFailure('Encryption identity differs from retained key', diagnostic_code='key_invalid')
            guard()
            changed = catalog['active'] != key_id
            if changed:
                catalog['active'] = key_id
                self._atomic(directory, 'catalog.json', json.dumps(catalog, sort_keys=True).encode())
            return dict(selection_changed=changed, key_id=key_id)

    @contextmanager
    def identity(self, key_id):
        if not isinstance(key_id, str) or not KEY_ID.fullmatch(key_id):
            raise EncryptionFailure('Required encryption key is unavailable', diagnostic_code='key_required')
        with self.disk() as directory:
            catalog = self._catalog(directory)
            if key_id not in catalog['keys']:
                raise EncryptionFailure('Import the recovery key required by this version', diagnostic_code='key_required')
            with self._descriptor(directory, key_id + '.txt') as (fd, _):
                yield fd

    def export(self, key_id, guard=lambda: None):
        guard()
        with self.disk() as directory:
            catalog = self._catalog(directory)
            if key_id not in catalog['keys']:
                raise EncryptionFailure('Required encryption key is unavailable', diagnostic_code='key_required')
            raw = self._read(directory, key_id + '.txt')
            guard()
            return raw


class Encryption:
    """Representation adapter shared by native read and staging boundaries."""
    def __init__(self, workflow, store=None):
        self.workflow = workflow
        self.store = store or KeyStore(workflow.data.parent)
        self.generation = 0
        self.pending = {}
        self.plaintext_ack = {}
        self.selection_resets = {}
        self.session_epochs = {}
        self.probes = {}
        self.validated_recipients = set()
        self.encoded = {}
        self.decrypted = set()

    @property
    def session(self):
        current = _AUTHORITY.get()
        return current[0] if current else None

    @property
    def authority(self):
        current = _AUTHORITY.get()
        return current[1] if current else None

    def require(self):
        if self.authority is None or self.session is None:
            raise EncryptionFailure('Reopen encrypted files through administrator ingress', diagnostic_code='authority_changed')
        self.authority()

    def fresh(self):
        self.require()
        refresh = getattr(self.authority, 'fresh', None)
        if refresh:
            refresh()
        self.require()

    def binding(self):
        self.require()
        return self.session, self.generation

    def policy(self, commit, tree=None):
        tree = self.workflow._tree(commit) if tree is None else tree
        entry = tree.get(POLICY_KEY.encode())
        if entry is None:
            return EncryptionPolicy({})
        if entry[0] != b'100644':
            raise EncryptionFailure('Encryption policy must be a regular index-only file', diagnostic_code='policy_invalid')
        raw = self.workflow.git._raw(('cat-file', 'blob', entry[1].decode()))
        policy = EncryptionPolicy.parse(raw)
        for path, metadata in policy.files.items():
            target = tree.get(path_bytes(path))
            if target is None or target[0] not in (b'100644', b'100755'):
                raise EncryptionFailure('Encryption policy refers to a missing or nonregular Git file', diagnostic_code='policy_invalid')
            recipient = metadata['recipient']
            if recipient not in self.validated_recipients:
                self.store.age.validate_recipient(recipient, historical=True)
                self.validated_recipients.add(recipient)
        return policy

    def read(self, commit, path, tree=None):
        tree = self.workflow._tree(commit) if tree is None else tree
        key = path_bytes(path)
        entry = tree.get(key)
        if entry is None:
            return None
        policy = self.policy(commit, tree)
        metadata = policy.files.get(os.fsdecode(path))
        raw = self.workflow.git._raw(('cat-file', 'blob', entry[1].decode()), ciphertext_io_limit=CIPHERTEXT_LIMIT)
        if metadata is None:
            if raw.startswith(b'age-encryption.org/v1\n'):
                raise EncryptionFailure('Native age ciphertext has no matching encryption policy', diagnostic_code='policy_invalid')
            return raw
        self.require()
        self.fresh()
        before = self.binding()
        marker = (self.session, commit, os.fsdecode(path), entry[1], self.generation)
        self.decrypted.discard(marker)
        try:
            with self.store.identity(metadata['key_id']) as identity:
                decoded = self.store.age.decrypt(raw, identity, self.require)
        except OSError:
            self.decrypted.discard(marker)
            raise EncryptionFailure('Import the recovery key required by this encrypted version', diagnostic_code='key_required') from None
        except EncryptionFailure:
            self.decrypted.discard(marker)
            raise
        self.fresh()
        if self.binding() != before:
            raise EncryptionFailure('Encrypted view changed during decryption', diagnostic_code='input_changed')
        try:
            decoded.decode('utf8', 'strict')
        except UnicodeError:
            raise EncryptionFailure('Decrypted file requires lossless UTF-8', diagnostic_code='text_invalid') from None
        if b'\0' in decoded:
            raise EncryptionFailure('Decrypted file is outside the native text capability', diagnostic_code='text_invalid')
        self.decrypted.add((self.session, commit, os.fsdecode(path), entry[1], self.generation))
        if len(self.decrypted) > 8000:
            self.decrypted = {(self.session, commit, os.fsdecode(path), entry[1], self.generation)}
        return decoded

    def status(self, commit, path, tree=None):
        tree = self.workflow._tree(commit) if tree is None else tree
        key = path_bytes(path)
        entry = self.policy(commit, tree).files.get(os.fsdecode(path))
        pending = self.intended(commit, path, tree)
        oid = tree.get(key, (None, None))[1]
        return dict(encrypted=entry is not None, intended_encrypt=pending is not None,
                    encryption_pending=entry != pending, decrypted=(self.session, commit, os.fsdecode(path), oid, self.generation) in self.decrypted)

    def lock_view(self):
        self.require()
        self.expire_view(self.session)

    def expire_view(self, session):
        self.session_epochs[session] = self.session_epochs.get(session, 0) + 1
        self.pending.pop(session, None)
        self.plaintext_ack.pop(session,None)
        self.selection_resets.pop(session,None)
        self.decrypted = {marker for marker in self.decrypted if marker[0] != session}
        self.workflow.display_previews.clear()
        self.workflow.save.clear_review()
        self.workflow.apply.clear_review()

    def intended(self, commit, path, tree=None, *, _policy=None, _catalog=None):
        path = os.fsdecode(path)
        current = (_policy if _policy is not None else self.policy(commit, tree)).files.get(path)
        if self.session is None:
            return current
        pending = self.pending.get(self.session, {})
        if path in pending:
            return pending[path]
        if self.selection_reset_matches(commit): return current
        if current is not None:
            catalog = _catalog if _catalog is not None else self.store.public()
            active = catalog['active']
            if active is not None and active != current['key_id']:
                return dict(format='age-v1', recipient=catalog['keys'][active], key_id=active)
        return current

    def selection_reset_matches(self, commit):
        return self.session is not None and self.selection_resets.get(self.session)==(commit,self.generation,self.session_epochs.get(self.session,0))

    def reset_selection(self, expected_source):
        # Discard current-session file intentions without touching durable state.
        if not isinstance(expected_source,str) or not re.fullmatch('[0-9a-f]{40}',expected_source):
            raise EncryptionFailure('Exact prepared source required for selection reset', diagnostic_code='prepared_missing')
        self.fresh()
        session=self.session
        marker=(expected_source,self.generation,self.session_epochs.get(session,0))
        try:
            prepared=self.workflow._prepared()
            unchanged=(prepared is not None and prepared['source']==expected_source
                       and self.workflow._prepared()==prepared
                       and self.workflow.git.remote_commit(prepared['branch'])==expected_source
                       and self.session==session and marker==(expected_source,self.generation,self.session_epochs.get(session,0)))
        except (OSError,ValueError,GitFailure):
            raise EncryptionFailure('Git source inspection unavailable; reload before reverting selection', diagnostic_code='source_changed') from None
        if not unchanged: raise EncryptionFailure('Git source changed; reload before reverting selection', diagnostic_code='source_changed')
        self.fresh()
        if self.session!=session or marker!=(expected_source,self.generation,self.session_epochs.get(session,0)):
            raise EncryptionFailure('Selection reset authority changed; reload and retry', diagnostic_code='authority_changed')
        # All blocking inspection is complete. These session-local mutations
        # publish no file bytes, selection document, key change or Git operation.
        self.pending.pop(session,None)
        self.plaintext_ack.pop(session,None)
        self.selection_resets[session]=marker
        self.workflow.save.clear_review()
        self.workflow.apply.clear_review()
        self.workflow.display_previews.clear()
        return dict(reset=True,source=expected_source)

    def plaintext_allowed(self, commit, path):
        if path!='homeassistant/.storage/core.config_entries': return False
        self.fresh()
        marker=(commit,path,self.generation,self.session_epochs.get(self.session,0),self.workflow.scope.load().encode())
        return self.plaintext_ack.get(self.session)==marker and self.workflow.scope.load().selected(path)

    def intention(self, commit, path, enabled, confirmed=False):
        self.require()
        path = encryptable_path(path).decode('utf8', 'strict')
        if type(enabled) is not bool or type(confirmed) is not bool:
            raise EncryptionFailure('Exact file encryption intention required', diagnostic_code='batch_incomplete')
        current = self.policy(commit).files.get(path)
        if enabled or path=='homeassistant/.storage/core.config_entries':
            self.workflow.require_encryption_eligible(commit, [path])
        if not enabled and current is None and path=='homeassistant/.storage/core.config_entries':
            if not confirmed: raise EncryptionFailure('Confirm plaintext storage for this credential file before Commit', diagnostic_code='warning_required')
            self.fresh()
            self.plaintext_ack[self.session]=(commit,path,self.generation,self.session_epochs.get(self.session,0),self.workflow.scope.load().encode())
        elif enabled:
            self.plaintext_ack.pop(self.session,None)
        if not enabled and current is not None and not confirmed:
            raise EncryptionFailure('Confirm storing this file without encryption', diagnostic_code='warning_required')
        entry = None
        if enabled:
            catalog = self.store.public()
            active = catalog['active']
            if active is None:
                raise EncryptionFailure('Create or import an active encryption key first', diagnostic_code='key_required')
            entry = dict(format='age-v1', recipient=catalog['keys'][active], key_id=active)
        self.require()
        pending = self.pending.setdefault(self.session, {})
        if not enabled and current is None:
            pending.pop(path, None)  # Explicit cancellation has no plaintext publication.
        else:
            pending[path] = entry
        self.workflow.save.clear_review()
        self.workflow.apply.clear_review()
        self.workflow.display_previews.clear()
        return dict(path=path, encrypt=enabled, pending=path in pending,plaintext_acknowledged=not enabled and current is None and path=='homeassistant/.storage/core.config_entries')

    def management(self, commit, tree=None):
        """Complete bounded authenticated policy projection, independent of tree pages."""
        self.require()
        tree = self.workflow._tree(commit) if tree is None else tree
        current = self.policy(commit, tree)
        paths = sorted(set(current.files) | set(self.pending.get(self.session, {})))
        if len(paths) > 2000:
            raise EncryptionFailure('Encryption management path limit exceeded', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'path_count','limit':2000})
        catalog=self.store.public()
        selection=self.workflow.scope.load()
        rows = []
        for path in paths:
            entry = current.files.get(path)
            desired = self.intended(commit,path,tree,_policy=current,_catalog=catalog)
            oid = tree.get(path_bytes(path), (None, None))[1]
            selected=selection.selected(path)
            rows.append(dict(path=path, key_id=entry['key_id'] if entry else None, encrypted=entry is not None, intended_encrypt=selected and desired is not None,
                             encryption_pending=selected and entry != desired,
                             decrypted=(self.session, commit, path, oid, self.generation) in self.decrypted))
        eligibility = self.workflow.encryption_eligibility(commit, paths, tree)
        for row in rows:
            row.update(eligibility[row['path']])
        self.require()
        return rows

    def recovery_policy(self, commit, paths, tree=None):
        """Retain the last existing version's protection across a deletion."""
        tree = self.workflow._tree(commit) if tree is None else tree
        current = self.policy(commit, tree)
        deadline = time.monotonic() + self.workflow.git.timeout
        result = {path: dict(current.files[path]) for path in paths if path in current.files}
        for path in paths:
            if path_bytes(path) in tree:
                continue
            if time.monotonic() > deadline:
                raise EncryptionFailure('Protected deletion history exceeded its review budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'operation_seconds','limit':self.workflow.git.timeout})
            revisions = self.workflow.git._raw(('log', '--format=%H', commit, '--', path)).splitlines()
            for revision in revisions:
                if time.monotonic() > deadline:
                    raise EncryptionFailure('Protected deletion history exceeded its review budget', diagnostic_code='budget_exceeded', diagnostic_context={'resource':'operation_seconds','limit':self.workflow.git.timeout})
                if not re.fullmatch(b'[0-9a-f]{40}', revision):
                    raise EncryptionFailure('Invalid protected deletion history', diagnostic_code='proposal_invalid')
                source = revision.decode()
                historical_tree = self.workflow._tree(source)
                if path_bytes(path) not in historical_tree:
                    continue
                entry = self.policy(source, historical_tree).files.get(path)
                if entry is not None:
                    self.read(source, path, historical_tree)
                    result[path] = dict(entry)
                    break
        for path, entry in result.items():
            if not RECIPIENT.fullmatch(entry['recipient']):
                self.require()
                catalog = self.store.public()
                active = catalog['active']
                if active is None:
                    raise EncryptionFailure('Select a native hybrid key for new protected recovery snapshots', diagnostic_code='key_required')
                result[path] = dict(format='age-v1', recipient=catalog['keys'][active], key_id=active)
        if result:
            self.require()
        return result

    def materialize(self, commit, path, raw, tree, *, management=False, desired=_DESIRED_UNSET, plaintext_confirmed=False):
        """Return final Git bytes before the first object or index write."""
        explicit=desired is not _DESIRED_UNSET
        if not explicit: desired = self.intended(commit, path, tree) if management else self.policy(commit, tree).files.get(path)
        previous = self.policy(commit, tree).files.get(path)
        if desired is None:
            if previous is None and path=='homeassistant/.storage/core.config_entries' and not management and self.plaintext_allowed(commit,path): return raw
            if previous is not None or path == 'homeassistant/.storage/core.config_entries':
                self.require()
                if (explicit and not plaintext_confirmed) or (not explicit and (not management or path not in self.pending.get(self.session, {}))):
                    raise EncryptionFailure('Confirm plaintext storage for this credential file before Commit', diagnostic_code='warning_required')
            return raw
        self.require()
        if previous == desired and path_bytes(path) in tree and self.read(commit, path, tree) == raw:
            return self.workflow.git._raw(('cat-file', 'blob', tree[path_bytes(path)][1].decode()), ciphertext_io_limit=CIPHERTEXT_LIMIT)
        cache_key = (commit, path, hashlib.sha256(raw).digest(), desired['key_id'], self.session, self.generation)
        if cache_key not in self.encoded:
            encoded = self.store.age.encrypt(raw, desired['recipient'], self.require)
            self.fresh()
            if sum(map(len, self.encoded.values())) + len(encoded) > 64 * 1024 * 1024:
                self.encoded.clear()
            self.encoded[cache_key] = encoded
        self.require()
        return self.encoded[cache_key]

    def changed(self, commit, path, tree=None):
        return self.intended(commit, path, tree) != self.policy(commit, tree).files.get(os.fsdecode(path))

    def control(self, commit, selected, exclusions, tree, *, management=False, desired_entries=None):
        current = self.policy(commit, tree)
        files = dict(current.files)
        for path in selected:
            desired = desired_entries.get(path) if desired_entries is not None else self.intended(commit, path, tree) if management else current.files.get(path)
            if desired is None:
                files.pop(path, None)
            else:
                files[path] = desired
        for path in exclusions:
            files.pop(os.fsdecode(path), None)
        if files == current.files and POLICY_KEY.encode() in tree:
            return self.workflow.git._raw(('cat-file', 'blob', tree[POLICY_KEY.encode()][1].decode()))
        return EncryptionPolicy(files).encode() if files or POLICY_KEY.encode() in tree else None


@contextmanager
def private_scratch(data_root):
    """Owned, nonrepository scratch whose root identity bounds cleanup."""
    import shutil
    import tempfile
    parent = Path(data_root) / 'encryption-tmp'
    with directory_at(data_root) as descriptor:
        try:
            os.mkdir('encryption-tmp', 0o700, dir_fd=descriptor)
        except FileExistsError:
            pass
        child = os.open('encryption-tmp', os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=descriptor)
        try:
            info = os.fstat(child)
            if info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o700:
                raise EncryptionFailure('Unsafe private encryption scratch directory', diagnostic_code='key_store_invalid')
            root = Path(tempfile.mkdtemp(prefix='operation-', dir=parent))
            identity = _identity(root.lstat())[:2]
            marker = root / 'owner.json'
            marker_fd = os.open(marker, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
            with os.fdopen(marker_fd, 'w') as stream:
                json.dump({'schema': 1, 'kind': 'encryption-scratch', 'identity': list(identity)}, stream)
            try:
                yield root
            finally:
                current = root.lstat()
                if (not stat.S_ISDIR(current.st_mode) or _identity(current)[:2] != identity
                        or current.st_uid != os.geteuid() or stat.S_IMODE(current.st_mode) != 0o700):
                    raise EncryptionFailure('Private scratch changed; cleanup refused', diagnostic_code='key_store_invalid')
                shutil.rmtree(root)
        finally:
            os.close(child)


def logical_patch(workflow, path, before, after):
    """Ask Git to diff exact logical bytes without admitting Git objects."""
    from native_git import PATCH_DIFF_OPTIONS, PATCH_STREAM_LIMIT
    if before == after:
        return b''
    key = path_bytes(path).decode('utf8', 'strict')
    with private_scratch(workflow.data) as root:
        operands = []
        for side, raw in (('a', before), ('b', after)):
            if raw is None:
                operands.append('/dev/null')
                continue
            target = root / side / key
            target.parent.mkdir(parents=True, mode=0o700, exist_ok=True)
            fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
            try:
                with os.fdopen(fd, 'wb', closefd=False) as stream:
                    stream.write(raw)
            finally:
                os.close(fd)
            operands.append(str(target.relative_to(root)))
        return workflow.git._raw(('-C', str(root), 'diff', '--no-index')
            + PATCH_DIFF_OPTIONS[:-2] + ('--src-prefix=', '--dst-prefix=', '--', *operands),
            framed=False, allowed_returncodes=(0, 1), discovery_ceiling=workflow.data,
            patch_io_limit=PATCH_STREAM_LIMIT)


def cleanup_scratch(data_root):
    """Retire only identity-marked App scratch before accepting requests."""
    import shutil
    parent = Path(data_root) / 'encryption-tmp'
    try:
        with directory_at(parent) as fd:
            info = os.fstat(fd)
            if info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o700:
                raise EncryptionFailure('Unsafe private encryption scratch directory', diagnostic_code='key_store_invalid')
            for name in os.listdir(fd):
                if not re.fullmatch(r'operation-[A-Za-z0-9_-]+', name):
                    continue
                try:
                    child = os.open(name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
                except OSError:
                    continue
                try:
                    current = os.fstat(child)
                    if current.st_uid != os.geteuid() or stat.S_IMODE(current.st_mode) != 0o700:
                        continue
                    marker = os.open('owner.json', os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=child)
                    try:
                        identity = os.fstat(marker)
                        if (not stat.S_ISREG(identity.st_mode) or identity.st_uid != os.geteuid()
                                or identity.st_nlink != 1 or stat.S_IMODE(identity.st_mode) != 0o600):
                            continue
                        raw = os.read(marker, 1025)
                    finally:
                        os.close(marker)
                    if len(raw) > 1024:
                        continue
                    value = json.loads(raw, object_pairs_hook=unique)
                    if value != {'schema': 1, 'kind': 'encryption-scratch', 'identity': [current.st_dev, current.st_ino]}:
                        continue
                    observed = os.stat(name, dir_fd=fd, follow_symlinks=False)
                    if (observed.st_dev, observed.st_ino) != (current.st_dev, current.st_ino):
                        raise EncryptionFailure('Private scratch changed before startup cleanup', diagnostic_code='key_store_invalid')
                    shutil.rmtree(parent / name)
                except (OSError, ValueError, UnicodeError, EncryptionFailure):
                    continue
                finally:
                    os.close(child)
    except FileNotFoundError:
        return
