"""Dormant metadata-only managed paths; validation grants no write authority."""
from contextlib import contextmanager
from dataclasses import dataclass
from heapq import nsmallest
import os
import stat
from sys import maxsize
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
    if path == b'homeassistant/.storage/core.config_entries':
        from native_encryption import admitted
        if admitted():
            return None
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


def _listed_entry(path, info):
    item = _entry(path, info)
    try:
        path_bytes(path)
    except InvalidPath as error:
        return PathEntry(item.path, item.name, item.kind, False, str(error))
    return item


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
        """List one level using names/stat only, without opening file contents."""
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
                with os.scandir(fd) as children:
                    for entry in children:
                        child = path + b'/' + os.fsencode(entry.name)
                        item = _listed_entry(child, entry.stat(follow_symlinks=False))
                        if item.kind != 'file':
                            result.append(item)
                return tuple(sorted(result, key=lambda item: os.fsencode(item.path)))
        except OSError as error:
            raise InvalidPath('Missing or unsafe directory') from error

    def has_visible_children(self, path):
        """Look for one visible child without listing or walking descendants."""
        with directory_at(self.root, path_bytes(path)) as fd:
            with os.scandir(fd) as children:
                # A refused row is itself visible and explains why it is unavailable.
                return next(children, None) is not None

    def tree_page(self, path, offset, size):
        if path is not None:
            return self._directory_page(path, offset, size)
        # Preserve the root's existing direct App mounts, followed by HA.
        try:
            with directory_at(self.root) as fd:
                roots = {}
                for name in (b'homeassistant', b'addon_configs'):
                    try:
                        roots[name] = os.stat(name, dir_fd=fd, follow_symlinks=False)
                    except FileNotFoundError:
                        continue
            home = _entry(b'homeassistant', roots[b'homeassistant']) if b'homeassistant' in roots else None
            if home is not None and home.kind != 'directory':
                raise InvalidPath('Unsafe homeassistant root')
            rows, total = self._directory_page('addon_configs', offset, size, folders_only=True) if b'addon_configs' in roots else ([], 0)
            if home is not None and offset <= total < offset + size:
                rows.append(home)
            return rows, total + (home is not None)
        except OSError as error:
            raise InvalidPath('Unsafe managed root') from error

    def _directory_page(self, path, offset, size, *, folders_only=False):
        raw = path_bytes(path)
        if self.validate_live_path(raw).kind != 'directory':
            raise InvalidPath('Directory required')
        try:
            with directory_at(self.root, raw) as fd:
                total = 0

                def names(entries):
                    nonlocal total
                    for entry in entries:
                        if not folders_only or not entry.is_file(follow_symlinks=False):
                            total += 1
                            yield os.fsencode(entry.name)

                with os.scandir(fd) as children:
                    prefix = nsmallest(min(offset + size, maxsize), names(children))
                return [
                    _listed_entry(raw + b'/' + name, os.stat(name, dir_fd=fd, follow_symlinks=False))
                    for name in prefix[offset:]
                ], total
        except OSError as error:
            raise InvalidPath('Missing or unsafe directory') from error
