"""Dormant metadata-only managed paths; validation grants no write authority."""
from contextlib import contextmanager
from dataclasses import dataclass
import os
import stat
from typing import Optional


class InvalidPath(ValueError):
    pass


def path_bytes(value):
    value = os.fsencode(value)
    if (not value or value.startswith(b'/') or any(c in value for c in (b'\0', b'\r', b'\n'))
            or any(p in (b'', b'.', b'..') for p in value.split(b'/'))):
        raise InvalidPath('Canonical relative Unix path required')
    return value


def refusal(path):
    parts = path.split(b'/')
    if parts[0] == b'addons':
        return 'Legacy addons layout: review the actual addon_configs mount mapping explicitly'
    if parts[0] not in (b'homeassistant', b'addon_configs'):
        return 'Outside managed live roots'
    if b'.git' in parts:
        return 'Git metadata'
    if any(p == b'.ha-ops-recovery' or p.startswith(b'.ha-ops-recovery-') for p in parts):
        return 'Private recovery pool'
    if b'secrets.yaml' in parts:
        return 'Known secrets file'
    if any(p in (b'.ssh', b'.gnupg', b'.git-credentials') for p in parts):
        return 'Known credentials'
    if any(p in (b'.cloud', b'.google.token') for p in parts):
        return 'Known cloud credentials'
    # Backup privacy follows the known filename, including copies and actual
    # mounted App directory names; no abstract slug-to-path inference.
    if any(p.startswith(b'coordinator_backup') and p.endswith(b'.json') for p in parts):
        return 'Known coordinator backup'
    for parent, child in zip(parts, parts[1:]):
        if parent == b'.storage' and child in (b'auth', b'auth_provider.homeassistant', b'core.config_entries'):
            return 'Known storage credentials'
    return None


@contextmanager
def directory_at(root, relative=b''):
    """Walk every component using descriptors, never following a symlink."""
    absolute = os.fsencode(os.path.abspath(root))
    fd = os.open(b'/', os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        components = [p for p in absolute.split(b'/') if p]
        if relative:
            components.extend(path_bytes(relative).split(b'/'))
        for component in components:
            child = os.open(component, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
            os.close(fd)
            fd = child
        yield fd
    finally:
        os.close(fd)


@dataclass(frozen=True)
class PathEntry:
    path: str
    name: str
    kind: str
    selectable: bool
    reason: Optional[str] = None


def _entry(path, info):
    kind = ('directory' if stat.S_ISDIR(info.st_mode) else 'file' if stat.S_ISREG(info.st_mode)
            else 'symlink' if stat.S_ISLNK(info.st_mode) else 'special')
    reason = refusal(path)
    if kind not in ('directory', 'file'):
        reason = reason or 'Unsupported ' + kind
    return PathEntry(os.fsdecode(path), os.fsdecode(path.rsplit(b'/', 1)[-1]), kind,
                     reason is None, reason)


class NativePaths:
    def __init__(self, worktree_root='/'):
        self.root = os.path.abspath(worktree_root)

    def validate_live_path(self, path, allow_missing_leaf=False):
        path = path_bytes(path)
        reason = refusal(path)
        if reason:
            raise InvalidPath(reason)
        parent, _, name = path.rpartition(b'/')
        try:
            with directory_at(self.root, parent) as fd:
                try:
                    info = os.stat(name, dir_fd=fd, follow_symlinks=False)
                except FileNotFoundError:
                    if allow_missing_leaf:
                        return PathEntry(os.fsdecode(path), os.fsdecode(name), 'missing', True)
                    raise
                result = _entry(path, info)
                if not result.selectable:
                    raise InvalidPath(result.reason)
                return result
        except OSError as error:
            raise InvalidPath('Missing or unsafe path component') from error

    def list_directories(self, path=None):
        """List one directory level using names/stat only, without opening files."""
        if path is None:
            result = []
            try:
                with directory_at(self.root) as fd:
                    try:
                        info = os.stat(b'homeassistant', dir_fd=fd, follow_symlinks=False)
                        entry = _entry(b'homeassistant', info)
                        if entry.kind != 'directory':
                            raise InvalidPath('Unsafe homeassistant root')
                        result.append(entry)
                    except FileNotFoundError:
                        pass
                # Expose actual mount names, not an inferred App slug map.
                with directory_at(self.root) as fd:
                    try:
                        os.stat(b'addon_configs', dir_fd=fd, follow_symlinks=False)
                    except FileNotFoundError:
                        pass
                    else:
                        result.extend(self.list_directories('addon_configs'))
            except InvalidPath:
                raise
            except OSError as error:
                raise InvalidPath('Unsafe managed root') from error
            return tuple(sorted(result, key=lambda entry: os.fsencode(entry.path)))
        path = path_bytes(path)
        entry = self.validate_live_path(path)
        if entry.kind != 'directory':
            raise InvalidPath('Directory required')
        try:
            with directory_at(self.root, path) as fd:
                result = []
                for name in sorted(os.fsencode(name) for name in os.listdir(fd)):
                    child = path + b'/' + name
                    # Unsupported filenames are displayed as refused entries.
                    info = os.stat(name, dir_fd=fd, follow_symlinks=False)
                    item = _entry(child, info)
                    try:
                        path_bytes(child)
                    except InvalidPath as error:
                        item = PathEntry(item.path, item.name, item.kind, False, str(error))
                    if item.kind != 'file':
                        result.append(item)
                return tuple(result)
        except OSError as error:
            raise InvalidPath('Missing or unsafe directory') from error
