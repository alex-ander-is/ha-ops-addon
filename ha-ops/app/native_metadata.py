"""Dormant, read-only numeric metadata observations; no write authority."""
from dataclasses import dataclass
import json
import os
import stat

from native_paths import InvalidPath, NativePaths, directory_at, path_bytes, refusal


class InvalidMetadata(ValueError):
    pass


def _path(value, kind):
    try:
        path = path_bytes(value)
    except (InvalidPath, TypeError, UnicodeError) as error:
        raise InvalidMetadata('Canonical filesystem path required') from error
    # Parsing numeric metadata grants no content or live-path authority.
    reason = None if kind == 'file' and path == b'homeassistant/.storage/core.config_entries' else refusal(path)
    if reason:
        raise InvalidMetadata(reason)
    minimum = 1 if path.startswith(b'homeassistant') else 2
    if len(path.split(b'/')) < minimum + (kind == 'file'):
        raise InvalidMetadata('Managed file or directory required')
    return path


def _parents(path):
    parts = path.split(b'/')
    start = 1 if parts[0] == b'homeassistant' else 2
    return {b'/'.join(parts[:length]) for length in range(start, len(parts))}


@dataclass(frozen=True)
class Record:
    path: bytes
    kind: str
    uid: int
    gid: int
    mode: int

    def __post_init__(self):
        if self.kind not in ('file', 'directory'):
            raise InvalidMetadata('Regular file or directory required')
        object.__setattr__(self, 'path', _path(self.path, self.kind))
        # POSIX uid_t/gid_t are unsigned 32-bit; all-ones is the no-change sentinel.
        for value in (self.uid, self.gid):
            if type(value) is not int or not 0 <= value < 0xffffffff:
                raise InvalidMetadata('Numeric ownership ID outside supported range')
        if type(self.mode) is not int or not 0 <= self.mode <= 0o7777:
            raise InvalidMetadata('Permission mode outside 0000..7777')


@dataclass(frozen=True)
class Manifest:
    entries: tuple = ()

    def __post_init__(self):
        entries = tuple(self.entries)
        if any(not isinstance(entry, Record) for entry in entries):
            raise InvalidMetadata('Metadata records required')
        by_path = {entry.path: entry for entry in entries}
        if len(by_path) != len(entries):
            raise InvalidMetadata('Duplicate metadata path')
        files = {entry.path for entry in entries if entry.kind == 'file'}
        parents = set().union(*(_parents(path) for path in files)) if files else set()
        directories = {entry.path for entry in entries if entry.kind == 'directory'}
        if directories != parents or files & parents:
            raise InvalidMetadata('Exact managed parent closure required')
        object.__setattr__(self, 'entries', tuple(sorted(entries, key=lambda entry: entry.path)))

    def encode(self):
        value = {'entries': [dict(path=os.fsdecode(entry.path), kind=entry.kind,
                                  uid=entry.uid, gid=entry.gid, mode=format(entry.mode, '04o'))
                             for entry in self.entries]}
        return (json.dumps(value, ensure_ascii=True, indent=2) + '\n').encode('ascii')

    @classmethod
    def parse(cls, raw):
        def fields(pairs):
            result = {}
            for key, value in pairs:
                if key in result:
                    raise InvalidMetadata('Duplicate JSON field')
                result[key] = value
            return result

        try:
            if not isinstance(raw, (str, bytes, bytearray)):
                raise InvalidMetadata('JSON text required')
            # Decode explicitly: JSON bytes must not auto-detect UTF-16/32.
            value = json.loads(raw.decode('utf-8') if not isinstance(raw, str) else raw,
                               object_pairs_hook=fields)
            if type(value) is not dict or set(value) != {'entries'} or type(value['entries']) is not list:
                raise InvalidMetadata('One entries array required')
            entries = []
            for item in value['entries']:
                if type(item) is not dict or set(item) != {'path', 'kind', 'uid', 'gid', 'mode'}:
                    raise InvalidMetadata('Exact metadata fields required')
                mode = item['mode']
                if type(item['path']) is not str or type(mode) is not str or len(mode) != 4 or any(
                        char not in '01234567' for char in mode):
                    raise InvalidMetadata('String path and four-digit octal mode required')
                entries.append(Record(item['path'], item['kind'], item['uid'], item['gid'], int(mode, 8)))
            return cls(entries)
        except (ValueError, TypeError, UnicodeError, RecursionError) as error:
            if isinstance(error, InvalidMetadata):
                raise
            raise InvalidMetadata('Malformed metadata document') from error


def capture(binding, selected):
    """Observe exact regular files and managed parents, without reading contents.

    A later call observes current attributes again. This bounded traversal is
    not an atomic snapshot, Git eligibility, persistence, or mutation approval.
    """
    paths = tuple(_path(path, 'file') for path in selected)
    if len(set(paths)) != len(paths):
        raise InvalidMetadata('Duplicate selected path')
    parents = set().union(*(_parents(path) for path in paths)) if paths else set()
    if set(paths) & parents:
        raise InvalidMetadata('Selected file is also a parent')
    if not paths:
        return Manifest()
    root = binding.root if isinstance(binding, NativePaths) else binding
    entries = []
    try:
        for path in sorted(parents):
            with directory_at(root, path) as fd:
                info = os.fstat(fd)
                if not stat.S_ISDIR(info.st_mode):
                    raise InvalidMetadata('Managed parent is not a directory')
                entries.append(Record(path, 'directory', info.st_uid, info.st_gid, stat.S_IMODE(info.st_mode)))
        for path in sorted(paths):
            parent, _, name = path.rpartition(b'/')
            with directory_at(root, parent) as fd:
                info = os.stat(name, dir_fd=fd, follow_symlinks=False)
                if not stat.S_ISREG(info.st_mode):
                    raise InvalidMetadata('Selected path is not a regular file')
                entries.append(Record(path, 'file', info.st_uid, info.st_gid, stat.S_IMODE(info.st_mode)))
    except (OSError, InvalidPath) as error:
        raise InvalidMetadata('Missing or unsafe metadata path') from error
    return Manifest(entries)
