"""Configured native SSH identity, materialized only for an explicit fetch."""
from contextlib import contextmanager
from dataclasses import dataclass
import ipaddress
import os
from pathlib import Path
import re
import secrets
import shlex
import stat

from native_paths import directory_at

MAX_KEY_BYTES = 128 * 1024


class NativeAuthFailure(ValueError):
    pass


def validate_ssh_remote(remote):
    """Conservative literal endpoints; no shell syntax, config aliases or helpers."""
    if not isinstance(remote, str) or len(remote) > 4096:
        raise NativeAuthFailure('Unsupported literal SSH repository URL')
    user = r'(?:[A-Za-z0-9_][A-Za-z0-9_.-]*@)?'
    host = r'[A-Za-z0-9][A-Za-z0-9.-]*'
    if remote.startswith('ssh://'):
        match = re.fullmatch(r'ssh://(' + user + r')(' + host + r')(?::([0-9]+))?/([A-Za-z0-9_./-]+)', remote)
        if not match or (match[3] is not None and not 1 <= int(match[3]) <= 65535):
            raise NativeAuthFailure('Unsupported literal SSH repository URL')
        hostname, path = match[2], match[4]
    else:
        if '://' in remote:
            raise NativeAuthFailure('Unsupported literal SSH repository URL')
        match = re.fullmatch(r'(' + user + r')(' + host + r'):([A-Za-z0-9_./-]+)', remote)
        if not match:
            raise NativeAuthFailure('Unsupported literal SSH repository URL')
        hostname, path = match[2], match[3]
    if (path.startswith('-') or not path.strip('/')
            or any(part in ('', '.', '..') or part.startswith('-') for part in path.strip('/').split('/'))
            or any(not label or label.startswith('-') or label.endswith('-') for label in hostname.split('.'))):
        raise NativeAuthFailure('Unsupported literal SSH repository URL')
    if re.fullmatch('[0-9.]+', hostname):
        try:
            ipaddress.IPv4Address(hostname)
        except ValueError:
            raise NativeAuthFailure('Unsupported literal SSH host') from None
    return remote


@dataclass(frozen=True)
class NativeSSHCommand:
    argv: tuple

    def environment(self):
        return {'GIT_SSH_COMMAND': shlex.join(self.argv), 'GIT_SSH_VARIANT': 'ssh'}


class NativeAuth:
    def __init__(self, data_root, generated_key, generated_public_key, ssh_executable='/usr/bin/ssh'):
        self.data_root = Path(data_root)
        self.generated_key = Path(generated_key)
        self.generated_public_key = Path(generated_public_key)
        # Trusted application/test constructor only, never request data.
        self.ssh_executable = str(ssh_executable)
        if not os.path.isabs(self.ssh_executable):
            raise NativeAuthFailure('Absolute trusted SSH executable required')

    def mode(self, options):
        manual = options.get('git_ssh_key', '')
        if not isinstance(manual, str):
            raise NativeAuthFailure('Configured SSH key must be text')
        if manual.strip():
            return 'manual'
        try:
            return 'generated' if self.generated_key.exists() and self.generated_public_key.exists() else 'none'
        except OSError:
            return 'none'

    def _generated_bytes(self):
        with directory_at(self.generated_key.parent) as parent:
            fd = os.open(self.generated_key.name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=parent)
            try:
                before = os.fstat(fd)
                if (not stat.S_ISREG(before.st_mode) or before.st_nlink != 1 or before.st_uid != os.geteuid() or before.st_mode & 0o077
                        or not 0 < before.st_size <= MAX_KEY_BYTES):
                    raise NativeAuthFailure('Generated SSH key is missing, unsafe or too large')
                data = bytearray()
                while len(data) <= MAX_KEY_BYTES:
                    chunk = os.read(fd, min(65536, MAX_KEY_BYTES + 1 - len(data)))
                    if not chunk:
                        break
                    data.extend(chunk)
                after = os.fstat(fd)
                fields = lambda info: (info.st_dev, info.st_ino, info.st_mode, info.st_nlink, info.st_size, info.st_mtime_ns, info.st_ctime_ns)
                if len(data) > MAX_KEY_BYTES or fields(before) != fields(after):
                    raise NativeAuthFailure('Generated SSH key changed during read')
                return bytes(data)
            finally:
                os.close(fd)

    def _command(self, key_path):
        options = ('BatchMode=yes', 'IdentitiesOnly=yes', 'IdentityAgent=none',
                   'PreferredAuthentications=publickey', 'PasswordAuthentication=no',
                   'KbdInteractiveAuthentication=no', 'CertificateFile=none', 'AddKeysToAgent=no',
                   'ForwardAgent=no', 'ControlMaster=no', 'ControlPath=none', 'ControlPersist=no',
                   'ProxyCommand=none', 'ProxyJump=none', 'PermitLocalCommand=no',
                   'StrictHostKeyChecking=accept-new', 'ConnectTimeout=10', 'NumberOfPasswordPrompts=0')
        args = [self.ssh_executable, '-F', os.devnull, '-i', str(key_path)]
        for option in options:
            args.extend(('-o', option))
        return NativeSSHCommand(tuple(args))

    @contextmanager
    def identity(self, options):
        """Copy a bounded descriptor-read key into one owned private directory."""
        name = '.ssh-fetch-' + secrets.token_hex(16)
        created = False
        primary = None
        try:
            mode = self.mode(options)
            if mode == 'manual':
                text = options['git_ssh_key']
                if len(text) > MAX_KEY_BYTES:
                    raise NativeAuthFailure('Configured SSH key is too large')
                data = (text.strip() + '\n').encode('utf-8')
                if len(data) > MAX_KEY_BYTES:
                    raise NativeAuthFailure('Configured SSH key is too large')
            elif mode == 'generated':
                data = self._generated_bytes()
            else:
                raise NativeAuthFailure('Configure a manual or generated SSH deploy key before Refresh')
            with directory_at(self.data_root) as parent:
                os.mkdir(name, 0o700, dir_fd=parent)
                created = True
                with directory_at(self.data_root, os.fsencode(name)) as directory:
                    os.fchmod(directory, 0o700)
                    fd = os.open('identity', os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600, dir_fd=directory)
                    with os.fdopen(fd, 'wb') as output:
                        os.fchmod(output.fileno(), 0o600)
                        output.write(data)
                    yield self._command(self.data_root / name / 'identity')
        except (OSError, UnicodeError):
            primary = NativeAuthFailure('Configured SSH identity is unavailable or unsafe')
            raise primary from None
        except BaseException as error:
            primary = error
            raise
        finally:
            if created:
                try:
                    with directory_at(self.data_root, os.fsencode(name)) as directory:
                        try:
                            os.unlink('identity', dir_fd=directory)
                        except FileNotFoundError:
                            pass  # Creation failed before this exact owned leaf existed.
                    with directory_at(self.data_root) as parent:
                        os.rmdir(name, dir_fd=parent)
                except OSError:
                    raise NativeAuthFailure('Native SSH identity cleanup unverified') from primary
