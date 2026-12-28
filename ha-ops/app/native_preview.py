"""Dormant display-only Git patches; no approval, preparation or write effects.

Git's existing attribute/normalization policy applies, so patches do not promise
literal unfiltered live bytes. Pre/post identity checks detect observed changes;
they do not provide an atomic snapshot or exclude transient replacement.
"""
from dataclasses import dataclass
import os
import re
import stat
import time
from typing import Tuple

from native_git import GitFailure, GitOutputLimit, NativeGit, PATCH_LIMIT, FILE_CONTENT_LIMIT, PATCH_STREAM_LIMIT, PATCH_DIFF_OPTIONS
from native_paths import InvalidPath, path_bytes, refusal


class PreviewFailure(GitFailure):
    pass


class PresentationLimit(PreviewFailure):
    """Optional display exhausted its own parsed-run budget."""


@dataclass(frozen=True)
class PreviewPatch:
    path: bytes
    patch: bytes
    intraline: object = None
    changed: bool = False
    eligible: bool = True
    reason: str = ''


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


def _numstat_changed(output, path):
    records = _records(output)
    if not records:
        return False
    fields = records[0].split(b'\t', 2)
    if (len(records) != 1 or len(fields) != 3 or fields[2] != path
            or not (fields[:2] == [b'-', b'-']
                    or all(re.fullmatch(b'[0-9]+', count) for count in fields[:2]))):
        raise PreviewFailure('Unexpected Git change statistics or identity')
    # A 0/0 record still represents a mode change or an empty-file deletion.
    # Binary statistics can also describe an unchanged stat-only candidate.
    return None if fields[:2] == [b'-', b'-'] else True


WORD_REGEX = '[[:alnum:]_]+|[^[:alnum:]_[:space:]]+|[[:space:]]'
MAX_PRESENTATION_RUNS = 50000
MAX_PRESENTATION_RAW = 256 * 1024
MAX_PRESENTATION_BYTES = 1024 * 1024
_HUNK = re.compile(br'@@ -[0-9]+(?:,[0-9]+)? \+[0-9]+(?:,[0-9]+)? @@(?: .*)?')


def parse_porcelain(output):
    """Decode Git's LF-framed serialization; matching remains entirely Git's."""
    unavailable = lambda reason: dict(status='unavailable', reason=reason, hunks=[])
    if not output or not output.startswith(b'diff --git ') or not output.endswith(b'\n'):
        return unavailable('Missing or truncated Git word-diff framing; inspect raw patch.')
    hunks, current, count, changed = [], None, 0, False
    headers = (b'diff --git ', b'index ', b'--- ', b'+++ ', b'new file mode ',
               b'deleted file mode ', b'old mode ', b'new mode ')
    try:
        for line in output[:-1].split(b'\n'):
            if _HUNK.fullmatch(line):
                if current is not None and (not current['runs'] or current['runs'][-1]['kind'] != 'newline'):
                    return unavailable('Incomplete Git word-diff hunk; inspect raw patch.')
                current = dict(label=line.decode('utf-8', 'strict'), runs=[])
                hunks.append(current)
            elif current is None:
                if not line.startswith(headers):
                    return unavailable('Unsupported Git word-diff structure; inspect raw patch.')
            else:
                count += 1
                if count > MAX_PRESENTATION_RUNS:
                    raise PresentationLimit('Git intraline run limit exceeded')
                if line == b'~':
                    current['runs'].append(dict(kind='newline', text='\n'))
                elif line[:1] in (b' ', b'+', b'-'):
                    kind = {b' ': 'context', b'+': 'added', b'-': 'removed'}[line[:1]]
                    changed = changed or kind != 'context'
                    current['runs'].append(dict(kind=kind, text=line[1:].decode('utf-8', 'strict')))
                else:
                    return unavailable('Unsupported Git word-diff record; inspect raw patch.')
        if not current or not current['runs'] or current['runs'][-1]['kind'] != 'newline' or not changed:
            return unavailable('No changed word fragments; inspect raw patch for mode and end-of-file details.')
        return dict(status='available', reason='Git word fragments are advisory; raw patch records exact line and end-of-file details.', hunks=hunks)
    except UnicodeError:
        return unavailable('Git word fragments are not valid UTF-8; inspect raw patch.')


class NativePreview:
    def __init__(self, git, workflow=None):
        self.git = git
        self.workflow = workflow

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

    def _binary_changed(self, source, path, source_entry, exists):
        if not exists:
            return True
        # Without -w, Git only computes the normalized blob identity.
        # -C resolves attributes at the worktree despite the runner's cwd='/'.
        oid = self.git._raw(('-C', str(self.git.root), 'hash-object', '--path=' + os.fsdecode(path), '--',
                             str(self.git.root / os.fsdecode(path))))
        if not re.fullmatch(b'[0-9a-f]{40}\n', oid):
            raise PreviewFailure('Malformed Git content identity')
        if oid[:-1] != source_entry[1]:
            return True
        # Matching bytes can still have a real Git executable-mode change.
        records = _records(self.git._raw(('diff', '--raw', '-z', '--no-abbrev',
            '--no-ext-diff', '--no-textconv', '--no-renames', '--no-relative',
            source, '--', os.fsdecode(path))))
        if not records:
            return False
        fields = records[0].split(b' ')
        if (len(records) != 2 or records[1] != path or len(fields) != 5
                or fields[0] != b':' + source_entry[0] or fields[2] != source_entry[1]
                or fields[1] not in (b'100644', b'100755')
                or not re.fullmatch(b'[0-9a-f]{40}', fields[3]) or fields[4] != b'M'):
            raise PreviewFailure('Unexpected Git mode change identity')
        return fields[0][1:] != fields[1]

    def admission(self, source_entry, observed):
        live_size = observed[0][-1][5] if observed[1] else 0
        source_size = 0
        if source_entry is not None:
            raw = self.git._raw(('cat-file', '-s', source_entry[1].decode()))
            if not re.fullmatch(b'[0-9]+\n', raw):
                raise PreviewFailure('Source blob size unavailable')
            source_size = int(raw)
        return max(live_size, source_size) <= FILE_CONTENT_LIMIT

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

    def read(self, full_commit, exact_paths, *, reverse=False, summary=False):
        paths = tuple(sorted(set(path_bytes(path) for path in exact_paths)))
        if self.workflow is not None:
            encryption = self.workflow.encryption
            policy = encryption.policy(full_commit)
            protected = [path for path in paths if path.decode() in policy.files or encryption.changed(full_commit, path)]
            if protected:
                from native_encryption import logical_patch, EncryptionFailure
                ordinary = [path for path in paths if path not in protected]
                result = NativePreview(self.git).read(full_commit, ordinary, reverse=reverse, summary=summary)
                patches = list(result.patches)
                for path in protected:
                    observed = _observe(self.git.root, path)
                    entry = self._source_entry(full_commit, path)
                    self._check_index(path, entry)
                    try:
                        logical = encryption.read(full_commit, path)
                        live = self.workflow._read_bounded_file(self.git.root, path, True, FILE_CONTENT_LIMIT)
                        changed = logical != live or encryption.changed(full_commit, path)
                        patch = b'' if summary else logical_patch(self.workflow, path, live if reverse else logical, logical if reverse else live)
                        patches.append(PreviewPatch(path, patch, None, changed, True, ''))
                    except EncryptionFailure as error:
                        if not summary:
                            raise
                        patches.append(PreviewPatch(path, b'', None, True, False, str(error)))
                    self._check_index(path, entry)
                    if _observe(self.git.root, path) != observed:
                        raise PreviewFailure('Live path changed during decrypted Preview')
                return PreviewResult(full_commit, paths, tuple(sorted(patches, key=lambda item: item.path)))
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
            eligible = {path: self.admission(entries[path], before[path]) for path in paths}
            if not summary and not all(eligible.values()):
                raise PreviewFailure('File is too large')
            options = (('-R',) if reverse else ()) + PATCH_DIFF_OPTIONS
            if summary:
                summaries = []
                oversized_deadline = time.monotonic() + 1
                for path in paths:
                    if entries[path] is not None:
                        try:
                            observer = self.git
                            if not eligible[path]:
                                remaining = oversized_deadline - time.monotonic()
                                if remaining <= 0:
                                    raise PreviewFailure('Oversized status observation budget reached')
                                observer = NativeGit(self.git.root, self.git.git_dir, timeout=min(self.git.timeout, remaining), output_limit=self.git.output_limit)
                            # Name-only can report stale index stat candidates even
                            # when Git's normalized contents are identical. Numstat
                            # verifies eligible content without producing a patch.
                            status = '--numstat' if eligible[path] else '--name-only'
                            raw = observer._raw(('diff', status, '-z', '--no-ext-diff', '--no-textconv', '--no-renames', '--no-relative', full_commit, '--', os.fsdecode(path)))
                            if eligible[path]:
                                changed = _numstat_changed(raw, path)
                                if changed is None:
                                    changed = self._binary_changed(full_commit, path, entries[path], before[path][1])
                            else:
                                names = _records(raw)
                                if names not in ([], [path]):
                                    raise PreviewFailure('Unexpected Git change identity')
                                changed = bool(names)
                        except (OSError, GitFailure) as error:
                            if eligible[path] or getattr(error, 'cleanup_unverified', False):
                                raise
                            # An already refused row has no content authority.
                            # Keep it visible if its changing/large content cannot
                            # be compared within the shared observation budget.
                            changed = True
                    else:
                        changed = before[path][1]
                    summaries.append(PreviewPatch(path, b'', None, changed, eligible[path], '' if eligible[path] else 'File is too large'))
                for path in paths:
                    self._check_index(path, entries[path])
                if any(_observe(self.git.root, path) != before[path] for path in paths if eligible[path]):
                    raise PreviewFailure('Live path changed during Preview; result withheld')
                return PreviewResult(full_commit, paths, tuple(summaries))
            raw_rows = []
            total_bytes = 0
            for path in paths:
                if entries[path] is not None:
                    command = ('diff',) + options
                    operands = (full_commit, '--', os.fsdecode(path))
                    codes = (0,)
                elif before[path][1]:
                    command = ('-C', str(self.git.root), 'diff', '--no-index') + options
                    operands = ('--', '/dev/null', os.fsdecode(path))
                    codes = (0, 1)
                else:
                    command, operands, codes = None, (), ()
                patch = self.git._raw(command + operands, allowed_returncodes=codes, patch_io_limit=PATCH_STREAM_LIMIT) if command else b''
                total_bytes += len(patch)
                if total_bytes > PATCH_STREAM_LIMIT:
                    raise PreviewFailure(f'Aggregate raw Preview patch exceeds {PATCH_STREAM_LIMIT} bytes; select fewer files or a smaller change')
                raw_rows.append((path, patch, command, operands, codes))
            patches = []
            presentation_bytes = presentation_runs = 0
            for path, patch, command, operands, codes in raw_rows:
                unavailable = dict(status='unavailable', reason='Optional word display budget reached; complete raw Git patch is available.', hunks=[])
                if not patch:
                    presentation = dict(status='unchanged', reason='No content patch; metadata observations remain available.', hunks=[])
                elif total_bytes > MAX_PRESENTATION_RAW or presentation_bytes >= MAX_PRESENTATION_BYTES or presentation_runs >= MAX_PRESENTATION_RUNS:
                    presentation = unavailable
                elif b'\nGIT binary patch\n' in patch or any(line.startswith(b'Binary files ') for line in patch.split(b'\n')):
                    presentation = dict(status='unavailable', reason='Binary patch; inspect raw Git patch.', hunks=[])
                else:
                    try:
                        porcelain = self.git._raw(command + ('--word-diff=porcelain', '--word-diff-regex=' + WORD_REGEX) + operands,
                                                  allowed_returncodes=codes)
                    except GitOutputLimit as error:
                        if error.stream != 'stdout' or getattr(error, 'cleanup_unverified', False):
                            raise
                        presentation_bytes = MAX_PRESENTATION_BYTES
                        presentation = unavailable
                    else:
                        presentation_bytes += len(porcelain)
                        if presentation_bytes > MAX_PRESENTATION_BYTES:
                            presentation = unavailable
                        else:
                            try:
                                presentation = parse_porcelain(porcelain)
                            except PresentationLimit:
                                presentation = unavailable
                                presentation_runs = MAX_PRESENTATION_RUNS
                            runs = sum(len(hunk['runs']) for hunk in presentation['hunks'])
                            presentation_runs += runs
                            if presentation_runs > MAX_PRESENTATION_RUNS:
                                presentation = unavailable
                patches.append(PreviewPatch(path, patch, presentation))
            for path in paths:
                self._check_index(path, entries[path])
            if any(_observe(self.git.root, path) != before[path] for path in paths):
                raise PreviewFailure('Live path changed during Preview; result withheld')
            return PreviewResult(full_commit, paths, tuple(patches))
        except OSError as error:
            raise PreviewFailure('Missing or unsafe live path component; result withheld') from error
