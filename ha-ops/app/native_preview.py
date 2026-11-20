"""Dormant display-only Git patches; no approval, preparation or write effects.

Git's existing attribute/normalization policy applies, so patches do not promise
literal unfiltered live bytes. Pre/post identity checks detect observed changes;
they do not provide an atomic snapshot or exclude transient replacement.
"""
from dataclasses import dataclass
import os
import re
import stat
from typing import Tuple

from native_git import GitFailure
from native_paths import InvalidPath, path_bytes, refusal


class PreviewFailure(GitFailure):
    pass


@dataclass(frozen=True)
class PreviewPatch:
    path: bytes
    patch: bytes


@dataclass(frozen=True)
class PreviewResult:
    source: str
    paths: Tuple[bytes, ...]
    patches: Tuple[PreviewPatch, ...]


def _identity(info, leaf=False):
    # Directory time/size changes include unrelated sibling additions.
    result = (info.st_dev, info.st_ino, info.st_mode, info.st_uid, info.st_gid)
    return result + (info.st_size, info.st_mtime_ns, info.st_ctime_ns) if leaf else result


def _observe(root, path):
    """No-follow every absolute root/path component, including missing parents."""
    root_components = [p for p in os.fsencode(root).split(b'/') if p]
    components = root_components + path.split(b'/')
    fd = os.open(b'/', os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    observed = [_identity(os.fstat(fd))]
    try:
        for number, component in enumerate(components):
            leaf = number == len(components) - 1
            try:
                info = os.stat(component, dir_fd=fd, follow_symlinks=False)
            except FileNotFoundError:
                if number < len(root_components):
                    raise PreviewFailure('Missing binding root component')
                return tuple(observed) + (None,), False
            if leaf:
                if not stat.S_ISREG(info.st_mode):
                    raise PreviewFailure('Selected live path must be a regular file')
                observed.append(_identity(info, leaf=True))
            else:
                if not stat.S_ISDIR(info.st_mode):
                    raise PreviewFailure('Unsafe live path component')
                child = os.open(component, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
                if _identity(os.fstat(child)) != _identity(info):
                    os.close(child)
                    raise PreviewFailure('Changed live path component')
                os.close(fd)
                fd = child
                observed.append(_identity(info))
        return tuple(observed), True
    finally:
        os.close(fd)


def _records(output):
    if output and not output.endswith(b'\0'):
        raise PreviewFailure('Malformed Git path framing')
    return output[:-1].split(b'\0') if output else []


class NativePreview:
    def __init__(self, git):
        self.git = git

    def _source_entry(self, source, path):
        records = _records(self.git._raw(('ls-tree', '-z', '--full-tree', source, '--', os.fsdecode(path))))
        if not records:
            return None
        if len(records) != 1:
            raise PreviewFailure('Expected one exact source entry')
        header, sep, actual = records[0].partition(b'\t')
        fields = header.split(b' ')
        if (not sep or actual != path or len(fields) != 3 or fields[0] not in (b'100644', b'100755')
                or fields[1] != b'blob' or not re.fullmatch(b'[0-9a-f]{40}', fields[2])):
            raise PreviewFailure('Selected source must be an exact regular blob')
        return fields[0], fields[2]

    def _check_index(self, path, source_entry):
        records = _records(self.git._raw(('ls-files', '-v', '--stage', '-z', '--', os.fsdecode(path))))
        if not records and source_entry is None:
            return
        reason = 'Index preparation required for selected path; Preview never prepares the index'
        if len(records) != 1:
            raise PreviewFailure(reason)
        header, sep, actual = records[0].partition(b'\t')
        fields = header.split(b' ')
        if (not sep or actual != path or len(fields) != 4 or fields[0] != b'H'
                or fields[3] != b'0' or source_entry != (fields[1], fields[2])):
            raise PreviewFailure(reason)

    def read(self, full_commit, exact_paths):
        paths = tuple(sorted(set(path_bytes(path) for path in exact_paths)))
        if not paths:
            return PreviewResult(full_commit, (), ())
        if not isinstance(full_commit, str) or not re.fullmatch('[0-9a-f]{40}', full_commit):
            raise PreviewFailure('Full lowercase SHA-1 commit required')
        for path in paths:
            reason = refusal(path)
            if reason:
                raise InvalidPath(reason)
        try:
            before = {path: _observe(self.git.root, path) for path in paths}
            self.git._validate_metadata()
            if self.git._raw(('cat-file', '-t', full_commit)) != b'commit\n':
                raise PreviewFailure('Source object must be a commit')
            entries = {}
            for path in paths:
                entries[path] = self._source_entry(full_commit, path)
                self._check_index(path, entries[path])
            options = ('--no-ext-diff', '--no-textconv', '--no-renames', '--no-color',
                       '--binary', '--full-index', '--no-relative', '--src-prefix=a/', '--dst-prefix=b/')
            patches = []
            total_bytes = 0
            for path in paths:
                if entries[path] is not None:
                    patch = self.git._raw(('diff',) + options + (full_commit, '--', os.fsdecode(path)))
                elif before[path][1]:
                    patch = self.git._raw(('-C', str(self.git.root), 'diff', '--no-index') + options
                                          + ('--', '/dev/null', os.fsdecode(path)), allowed_returncodes=(0, 1))
                else:
                    patch = b''
                total_bytes += len(patch)
                if total_bytes > 4 * 1024 * 1024:
                    raise PreviewFailure("Aggregate Preview output limit exceeded")
                patches.append(PreviewPatch(path, patch))
            for path in paths:
                self._check_index(path, entries[path])
            if any(_observe(self.git.root, path) != before[path] for path in paths):
                raise PreviewFailure('Live path changed during Preview; result withheld')
            return PreviewResult(full_commit, paths, tuple(patches))
        except OSError as error:
            raise PreviewFailure('Missing or unsafe live path component; result withheld') from error
