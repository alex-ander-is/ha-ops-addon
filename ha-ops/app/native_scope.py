"""Dormant confirmed folder configuration and metadata-only live candidates.

Candidates are NOT Git-qualified: ignores, index state and tracked deletions
are deliberately outside this adapter. Configuration grants no operation approval.
"""
from contextlib import contextmanager
from dataclasses import dataclass
import json
import os
import secrets
import stat

from native_paths import InvalidPath, directory_at, path_bytes, refusal

SELECTION_KEY = '.ha-ops/selection.json'
MAX_DOCUMENT_BYTES = 1024 * 1024


class InvalidSelection(ValueError):
    pass


def _folders(values, exact=False):
    if not isinstance(values, (list, tuple)):
        raise InvalidSelection('Folder list required')
    result = set()
    for value in values:
        if not isinstance(value, str):
            raise InvalidSelection('Folder strings required')
        try:
            path = path_bytes(value)
        except (InvalidPath, UnicodeError) as error:
            raise InvalidSelection('Canonical folder path required') from error
        reason = refusal(path)
        if reason and not (exact and path==b'homeassistant/.storage/core.config_entries'):
            raise InvalidSelection(reason)
        result.add(path)
    return tuple(os.fsdecode(path) for path in sorted(result))


def _beneath(path, ancestor):
    return path == ancestor or path.startswith(ancestor + b'/')


@dataclass(frozen=True)
class Selection:
    include: tuple = ()
    exclude: tuple = ()
    file_include: tuple = ()
    file_exclude: tuple = ()

    def __post_init__(self):
        object.__setattr__(self, 'include', _folders(self.include))
        object.__setattr__(self, 'exclude', _folders(self.exclude))
        for name in ('file_include','file_exclude'):
            values=getattr(self,name)
            normalized=_folders(values,exact=True)
            if len(values)!=len(normalized): raise InvalidSelection('Distinct exact file rules required')
            object.__setattr__(self,name,normalized)
        if set(self.file_include) & set(self.file_exclude): raise InvalidSelection('Same file cannot be included and excluded')
        if (self.file_include or self.file_exclude) and sum(map(len,(self.include,self.exclude,self.file_include,self.file_exclude)))>2000: raise InvalidSelection('Selection rule limit exceeded')
        if set(self.include) & set(self.exclude):
            raise InvalidSelection('Same folder cannot be included and excluded')

    def selected(self, path):
        path = path_bytes(path)
        if os.fsdecode(path) in self.file_include: return True
        if os.fsdecode(path) in self.file_exclude: return False
        matches = [(len(os.fsencode(rule)), included)
                   for included, rules in ((True, self.include), (False, self.exclude))
                   for rule in rules if _beneath(path, os.fsencode(rule))]
        return max(matches, default=(0, False))[1]

    def encode(self):
        # ASCII escaping preserves surrogateescaped Unix filename bytes too.
        document={'version':1,'include':self.include,'exclude':self.exclude}
        if self.file_include or self.file_exclude: document.update(version=2,file_include=self.file_include,file_exclude=self.file_exclude)
        result = (json.dumps(document,
                             ensure_ascii=True, indent=2) + '\n').encode('ascii')
        if len(result) > MAX_DOCUMENT_BYTES:
            raise InvalidSelection('Selection document too large')
        return result

    @classmethod
    def parse(cls, raw):
        if not isinstance(raw, bytes) or len(raw) > MAX_DOCUMENT_BYTES:
            raise InvalidSelection('Bounded JSON bytes required')

        def unique(pairs):
            result = {}
            for key, value in pairs:
                if key in result:
                    raise InvalidSelection('Duplicate JSON key')
                result[key] = value
            return result

        try:
            data = json.loads(raw.decode('utf-8'), object_pairs_hook=unique)
            if not isinstance(data,dict) or type(data.get('version')) is not int: raise InvalidSelection('Unknown selection format')
            fields={'version','include','exclude'}
            if data['version']==2: fields.update(('file_include','file_exclude'))
            elif data['version']!=1: raise InvalidSelection('Unknown selection format')
            if set(data)!=fields or any(not isinstance(data[key],list) for key in fields-{'version'}): raise InvalidSelection('Unknown selection format')
            return cls(data['include'],data['exclude'],data.get('file_include',()),data.get('file_exclude',()))
        except (ValueError, UnicodeError, RecursionError) as error:
            raise InvalidSelection('Invalid selection document') from error


@dataclass(frozen=True)
class CandidateIssue:
    path: str
    reason: str


@dataclass(frozen=True)
class LiveCandidates:
    paths: tuple
    issues: tuple = ()
    git_qualified: bool = False

    @property
    def complete(self):
        return not self.issues


@contextmanager
def _data_directory(root, create=False):
    if not create:
        with directory_at(root) as fd:
            yield fd
        return
    # Creation is exclusive to explicit confirmation, with no-follow at each hop.
    absolute = os.fsencode(os.path.abspath(root))
    fd = os.open(b'/', os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    try:
        for component in (p for p in absolute.split(b'/') if p):
            try:
                os.mkdir(component, 0o700, dir_fd=fd)
            except FileExistsError:
                pass
            child = os.open(component, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
            os.close(fd)
            fd = child
        yield fd
    finally:
        os.close(fd)


def _read(fd):
    try:
        leaf = os.open('selection.json', os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=fd)
    except FileNotFoundError:
        return Selection()
    try:
        info = os.fstat(leaf)
        if not stat.S_ISREG(info.st_mode) or info.st_size > MAX_DOCUMENT_BYTES:
            raise InvalidSelection('Bounded regular selection file required')
        chunks, length = [], 0
        while length <= MAX_DOCUMENT_BYTES:
            chunk = os.read(leaf, min(65536, MAX_DOCUMENT_BYTES + 1 - length))
            if not chunk:
                break
            chunks.append(chunk)
            length += len(chunk)
        return Selection.parse(b''.join(chunks))
    finally:
        os.close(leaf)


class NativeScope:
    def __init__(self, data_root='/data/native', worktree_root='/'):
        self.data_root = os.path.abspath(data_root)
        self.worktree_root = os.path.abspath(worktree_root)

    def load(self):
        try:
            with _data_directory(self.data_root) as fd:
                return _read(fd)
        except FileNotFoundError:
            return Selection()
        except OSError as error:
            raise InvalidSelection('Unreadable or unsafe selection state') from error

    def confirm(self, selection):
        """Persist caller-reviewed configuration only; never import or approve work."""
        if not isinstance(selection, Selection):
            raise InvalidSelection('Reviewed Selection required')
        raw = selection.encode()
        temporary = '.selection-' + secrets.token_hex(16)
        owned = False
        try:
            with _data_directory(self.data_root, create=True) as fd:
                _read(fd)  # Existing corrupt/unsafe state must not silently reset.
                try:
                    leaf = os.open(temporary, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW,
                                   0o600, dir_fd=fd)
                    owned = True
                    with os.fdopen(leaf, 'wb') as output:
                        output.write(raw)
                        output.flush()
                        os.fsync(output.fileno())
                    _read(fd)
                    os.replace(temporary, 'selection.json', src_dir_fd=fd, dst_dir_fd=fd)
                    owned = False
                finally:
                    if owned:
                        os.unlink(temporary, dir_fd=fd)
        except OSError as error:
            raise InvalidSelection('Unable to confirm selection safely') from error

    def inventory(self, selection, max_entries=10000, *, known_files=(), known_directories=()):
        """Enumerate live metadata only; never open file contents or invoke Git."""
        if not isinstance(selection, Selection):
            raise InvalidSelection('Selection required')
        if not selection.include and not selection.file_include:
            return LiveCandidates(())
        includes = tuple(os.fsencode(p) for p in selection.include + selection.file_include)
        recursive_includes = {os.fsencode(p) for p in selection.include}
        # The caller may supply immutable Git regular-file identities for
        # deleted exact rules. Inventory itself still performs no Git/content I/O.
        known_files = {path_bytes(path) for path in known_files}
        # Qualified recursive rules may name Git-backed deleted directories.
        # These witnesses suppress only the synthetic missing-rule issue;
        # traversal still reports every observed unsafe or inaccessible entry.
        known_directories = {path_bytes(path) for path in known_directories}
        pending = sorted(set(p.split(b'/')[0] for p in includes), reverse=True)
        paths, issues, seen_paths = [], [], set()
        observed_entries = 0

        def relevant(path):
            return selection.selected(path) or any(_beneath(p, path) for p in includes)

        def issue(path, reason):
            issues.append(CandidateIssue(os.fsdecode(path), reason))

        while pending:
            path = pending.pop()
            try:
                with directory_at(self.worktree_root, path) as fd:
                    seen_paths.add(path)
                    names = os.listdir(fd)
                    observed_entries += len(names)
                    if observed_entries > max_entries:
                        raise InvalidSelection('Live inventory entry limit exceeded')
                    for name in sorted(os.fsencode(n) for n in names):
                        child = path + b'/' + name
                        try:
                            path_bytes(child)
                        except InvalidPath as error:
                            # A malformed basename cannot equal a canonical rule.
                            # Its canonical parent therefore determines selection.
                            if selection.selected(path):
                                issue(child, 'Unavailable or unsafe entry: ' + str(error))
                            continue
                        if not relevant(child):
                            continue
                        try:
                            reason = refusal(child)
                            if reason:
                                issue(child, reason)
                                continue
                            info = os.stat(name, dir_fd=fd, follow_symlinks=False)
                            if stat.S_ISDIR(info.st_mode):
                                if os.fsdecode(child) in selection.file_include:
                                    issue(child,'Exact file rule requires a regular file')
                                else: pending.append(child)
                            elif stat.S_ISREG(info.st_mode):
                                seen_paths.add(child)
                                if selection.selected(child):
                                    paths.append(child)
                            else:
                                issue(child, 'Unsupported symlink or special entry')
                        except (OSError, InvalidPath) as error:
                            issue(child, 'Unavailable or unsafe entry: ' + str(error))
            except OSError as error:
                issue(path, 'Unavailable or unsafe directory: ' + str(error))
        for path in includes:
            if (path not in seen_paths and path not in known_files
                    and not (path in recursive_includes and path in known_directories)
                    and not any(os.fsencode(i.path) == path for i in issues)):
                issue(path, 'Configured path unavailable')
        return LiveCandidates(tuple(os.fsdecode(p) for p in sorted(paths)),
                              tuple(sorted(issues, key=lambda i: (os.fsencode(i.path), i.reason))))
