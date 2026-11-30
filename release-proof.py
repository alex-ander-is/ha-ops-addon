#!/usr/bin/env python3
"""Local, same-user full-suite evidence; unsupported inputs always run the suite."""
import fcntl
import hashlib
import importlib.metadata
import json
import os
from pathlib import Path
import shutil
import stat
import subprocess
import sys
import sysconfig
import tempfile


class Ineligible(Exception):
    pass


def git(*args):
    return subprocess.check_output(['git', *args], stderr=subprocess.DEVNULL).decode().strip()


def witness(info):
    return [info.st_dev, info.st_ino, info.st_mode, info.st_size,
            info.st_mtime_ns, info.st_ctime_ns]


def digest_file(path):
    before = path.lstat()
    if not stat.S_ISREG(before.st_mode) or not before.st_mode & 0o444:
        raise Ineligible('nonregular or unreadable input')
    descriptor = os.open(str(path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(descriptor, 'rb') as stream:
        if witness(os.fstat(stream.fileno())) != witness(before):
            raise Ineligible('replaced input')
        digest = hashlib.sha256()
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
        if witness(os.fstat(stream.fileno())) != witness(before):
            raise Ineligible('changed input')
    if witness(path.lstat()) != witness(before):
        raise Ineligible('replaced input')
    return [stat.S_IMODE(before.st_mode), digest.hexdigest()], witness(before)


def resolve_link(path, root):
    pending = list(path.relative_to(root).parts)
    current, observed, hops = root, {}, 0
    while pending:
        part = pending.pop(0)
        if part in ('', '.'):
            continue
        if part == '..':
            if current == root:
                raise Ineligible('outside link')
            current = current.parent
            continue
        current = current / part
        info = current.lstat()
        observed[str(current.relative_to(root))] = witness(info)
        if stat.S_ISLNK(info.st_mode):
            hops += 1
            if hops > 40:
                raise Ineligible('link cycle')
            lexical = os.readlink(current)
            if os.path.isabs(lexical):
                raise Ineligible('absolute link')
            pending = list(Path(lexical).parts) + pending
            current = current.parent
        elif pending and not stat.S_ISDIR(info.st_mode):
            raise Ineligible('non-directory link parent')
    return current, observed


def manifest(root, excluded=()):
    """Never prune nested .git or pytest caches; links may name in-root files only."""
    root = root.resolve()
    records, mutations = {}, {}
    excluded = set(excluded)

    def visit(path):
        if path in excluded or path.name in ('__pycache__', '.codex-audit'):
            return
        rel = str(path.relative_to(root))
        before = path.lstat()
        if stat.S_ISLNK(before.st_mode):
            lexical = os.readlink(path)
            # Path.resolve bounds symlink cycles; inspect every lexical/resolved parent.
            target, traversed = resolve_link(path, root)
            if root not in target.parents or not target.is_file():
                raise Ineligible('unsupported link')
            parents = traversed
            for leaf in (path, target):
                parent = leaf.parent
                while parent != root:
                    info = parent.lstat()
                    if not stat.S_ISDIR(info.st_mode):
                        raise Ineligible('linked parent')
                    parents[str(parent.relative_to(root))] = witness(info)[:3]
                    parent = parent.parent
            content, mutation = digest_file(target)
            if witness(path.lstat()) != witness(before) or os.readlink(path) != lexical:
                raise Ineligible('changed link')
            records[rel] = ['link', lexical, str(target.relative_to(root)), content, witness(before), mutation, parents]
            mutations[rel] = [witness(before), mutation, parents]
        elif stat.S_ISDIR(before.st_mode):
            names = sorted(os.listdir(path))
            # Directory identity catches replacement without treating Git's root writes as input.
            mutations[rel] = witness(before)[:3]
            for name in names:
                visit(path / name)
            if sorted(os.listdir(path)) != names or witness(path.lstat())[:3] != witness(before)[:3]:
                raise Ineligible('changed census')
        elif stat.S_ISREG(before.st_mode):
            records[rel], mutations[rel] = digest_file(path)
        else:
            raise Ineligible('special input')
    visit(root)
    return records, mutations


def private_directory(path):
    try:
        path.mkdir(mode=0o700)
    except FileExistsError:
        pass
    info = path.lstat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or stat.S_IMODE(info.st_mode) != 0o700:
        raise Ineligible('unsafe private directory')
    return path


def environment():
    overrides = ('PYTEST_ADDOPTS', 'PYTEST_PLUGINS', 'PYTHONPATH', 'PYTHONHOME',
                 'PYTHONSTARTUP', 'NODE_OPTIONS', 'HA_OPS_BACKUP_RUNNER_SOURCE',
                 'HA_OPS_FRONTEND_SOURCE')
    if any(os.environ.get(key) for key in overrides):
        raise Ineligible('test or code-loading override')
    # Git itself exports these two controls to hooks; every other inherited
    # Git control is unsupported. Inspect names only, never credential values.
    if any(key.startswith('GIT_') and key not in ('GIT_EXEC_PATH', 'GIT_PREFIX')
           for key in os.environ):
        raise Ineligible('Git override')
    values = {key: os.environ.get(key) for key in
              ('PATH', 'LANG', 'LC_ALL', 'LC_CTYPE', 'LC_COLLATE', 'LC_MESSAGES', 'LC_NUMERIC', 'LC_TIME', 'TZ', 'PYTHONNOUSERSITE', 'PYTEST_DISABLE_PLUGIN_AUTOLOAD', 'PYTHONHASHSEED', 'PYTHONWARNINGS', 'PYTHONUTF8', 'PYTHONIOENCODING', 'PYTHONOPTIMIZE', 'PYTHONSAFEPATH')}
    temporary = Path(tempfile.gettempdir()).resolve()
    temporary_info = temporary.stat()
    values['tmp'] = [str(temporary), witness(temporary_info)[:3], temporary_info.st_uid, temporary_info.st_gid]
    values['platform'] = [sys.version, sys.prefix, sys.base_prefix, sys.platform, os.getuid(), os.getgid()]
    binaries = {}
    for name in ('python3', 'git', 'node'):
        path = shutil.which(name)
        if not path:
            raise Ineligible('missing runtime')
        resolved = Path(path).resolve(strict=True)
        binaries[name] = [str(resolved), digest_file(resolved)]
    values['binaries'] = binaries
    values['git_prefix'] = os.environ.get('GIT_PREFIX')
    execution_path = os.environ.get('GIT_EXEC_PATH')
    if execution_path is not None:
        directory = Path(execution_path).resolve(strict=True)
        helpers = {}
        for path in directory.rglob('*'):
            if path.is_file():
                helpers[str(path.relative_to(directory))] = [str(path.resolve()), digest_file(path.resolve())]
            elif not path.is_dir():
                raise Ineligible('unsupported Git execution helper')
        values['git_exec_path'] = [str(directory), helpers]
    # Hash installed code, not versions/RECORD assertions. External editable imports decline reuse.
    packages = {}
    for distribution in importlib.metadata.distributions():
        files = distribution.files
        if files is None:
            raise Ineligible('unproven installed distribution')
        for entry in files:
            path = Path(distribution.locate_file(entry))
            if '__pycache__' in path.parts:
                continue
            if path.name == 'direct_url.json' and '"editable": true' in path.read_text():
                raise Ineligible('editable distribution')
            if path.is_file():
                resolved = path.resolve(strict=True)
                packages[str(resolved)] = digest_file(resolved)
    # The standard library can load code independently of installed distributions.
    stdlib = Path(sysconfig.get_path('stdlib')).resolve()
    for path in stdlib.rglob('*'):
        if path.is_file() and path.suffix in ('.py', '.pyc', '.so', '.dylib', '.zip') and 'site-packages' not in path.relative_to(stdlib).parts and '__pycache__' not in path.parts:
            packages[str(path)] = [str(path.resolve()), digest_file(path.resolve())]
    for directory in sys.path:
        if directory and Path(directory).is_file():
            path = Path(directory).resolve()
            packages[str(path)] = digest_file(path)
        if directory and Path(directory).is_dir():
            # Legacy module.pyc is independently importable without source.
            # Generated __pycache__ files remain derived outputs.
            for path in Path(directory).rglob('*.pyc'):
                if '__pycache__' not in path.parts:
                    packages[str(path.resolve())] = digest_file(path.resolve())
            for path in Path(directory).glob('*.pth'):
                packages[str(path.resolve())] = digest_file(path.resolve())
                for line in path.read_text().splitlines():
                    line = line.strip()
                    if line and not line.startswith('#'):
                        raise Ineligible('unproven startup path')
            if any((Path(directory) / (name + '.py')).exists() for name in ('sitecustomize', 'usercustomize')):
                raise Ineligible('startup customization')
    values['packages'] = packages
    return values


def git_configuration():
    values = {}
    for key in ('core.hooksPath', 'core.autocrlf', 'core.eol', 'core.filemode',
                'core.ignorecase', 'core.symlinks', 'core.ignorestat', 'core.trustctime',
                'core.fsmonitor', 'core.untrackedcache', 'core.quotepath'):
        result = subprocess.run(['git', 'config', '--get-all', key], capture_output=True)
        if result.returncode not in (0, 1):
            raise Ineligible('unavailable Git configuration')
        if key == 'core.fsmonitor' and result.stdout.strip() not in (b'', b'false'):
            raise Ineligible('external filesystem monitor')
        values[key] = hashlib.sha256(result.stdout).hexdigest()
    return values


def verify_tracked(root):
    algorithm = git('rev-parse', '--show-object-format')
    entries = subprocess.check_output(['git', 'ls-files', '--stage', '-z']).split(b'\0')
    for entry in entries:
        if not entry:
            continue
        header, name = entry.split(b'\t', 1)
        mode, expected, stage = header.split()
        if stage != b'0' or mode not in (b'100644', b'100755', b'120000'):
            raise Ineligible('unsupported tracked entry')
        path = root / os.fsdecode(name)
        before = path.lstat()
        if mode == b'120000':
            if not stat.S_ISLNK(before.st_mode):
                raise Ineligible('changed tracked link')
            content = os.fsencode(os.readlink(path))
        else:
            if not stat.S_ISREG(before.st_mode) or bool(before.st_mode & 0o111) != (mode == b'100755'):
                raise Ineligible('changed tracked mode')
            digest = hashlib.new(algorithm, b'blob ' + str(before.st_size).encode() + b'\0')
            fd = os.open(str(path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
            with os.fdopen(fd, 'rb') as stream:
                if witness(os.fstat(stream.fileno())) != witness(before):
                    raise Ineligible('replaced tracked input')
                for chunk in iter(lambda: stream.read(1024 * 1024), b''):
                    digest.update(chunk)
                if witness(os.fstat(stream.fileno())) != witness(before):
                    raise Ineligible('changed tracked input')
            actual = digest.hexdigest()
        if mode == b'120000':
            actual = hashlib.new(algorithm, b'blob ' + str(len(content)).encode() + b'\0' + content).hexdigest()
        if actual.encode() != expected or witness(path.lstat()) != witness(before):
            raise Ineligible('worktree differs from index')
    if git('write-tree') != git('rev-parse', 'HEAD^{tree}'):
        raise Ineligible('index differs from commit')


def snapshot(root, gitdir, command, target):
    head = git('rev-parse', 'HEAD')
    if head != target or git('symbolic-ref', 'HEAD') != 'refs/heads/main':
        raise Ineligible('not current main')
    if git('diff', '--name-only', 'HEAD') or git('diff', '--cached', '--name-only', 'HEAD'):
        raise Ineligible('dirty index/worktree')
    if any(line[:1] != 'H' for line in git('ls-files', '-v').splitlines()):
        raise Ineligible('unsupported index flags')
    verify_tracked(root)
    files, mutations = manifest(root, (root / '.git', gitdir))
    attributes = git('check-attr', '-a', '--', 'ha-ops/frontend/src/ha-ops.js', 'ha-ops/app/static/ha-ops.js')
    identity = [1, str(root), str(gitdir), witness(root.lstat())[:3],
                witness((root / '.git').lstat())[:3], head, git('rev-parse', 'HEAD^{tree}'),
                git('write-tree'), command, files, attributes, git_configuration(), environment()]
    encoded = json.dumps(identity, sort_keys=True, separators=(',', ':')).encode()
    return hashlib.sha256(encoded).hexdigest(), mutations


def receipt_matches(path, digest):
    info = path.lstat()
    if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077 or info.st_size > 1024:
        return False
    fd = os.open(str(path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, 'rb') as stream:
        if witness(os.fstat(stream.fileno())) != witness(info):
            return False
        raw = stream.read(1025)
        if len(raw) > 1024 or witness(os.fstat(stream.fileno())) != witness(info):
            return False
        data = json.loads(raw)
    return (type(data) is dict and set(data) == {'schema', 'digest'}
            and type(data['schema']) is int and data['schema'] == 1
            and data['digest'] == digest)


def main():
    root = Path.cwd().resolve()
    gitdir = Path(git('rev-parse', '--absolute-git-dir')).resolve()
    try:
        private = private_directory(gitdir / 'ha-ops-release-proof')
        cache = private_directory(private / 'ha-ops-pytest-cache')
    except (OSError, Ineligible):
        print('Push rejected: local test evidence storage is unavailable or unsafe.', file=sys.stderr)
        return 1
    command = ['python3', '-m', 'pytest', '-n', 'auto', '-o', 'cache_dir=' + str(cache), 'ha-ops/tests']
    receipt = private / 'success.json'
    lock_path = private / 'lock'
    try:
        descriptor = os.open(str(lock_path), os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW | os.O_NONBLOCK, 0o600)
        if not stat.S_ISREG(os.fstat(descriptor).st_mode) or os.fstat(descriptor).st_uid != os.getuid():
            os.close(descriptor)
            raise Ineligible('unsafe lock')
    except (OSError, Ineligible):
        print('Push rejected: local test evidence lock is unavailable or unsafe.', file=sys.stderr)
        return 1
    with os.fdopen(descriptor, 'r+') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        before = None
        try:
            if os.environ.get('HA_OPS_PUBLISH_CONTEXT') == str(root) and len(sys.argv) == 2 and sys.argv[1]:
                before = snapshot(root, gitdir, command, sys.argv[1])
                if receipt_matches(receipt, before[0]):
                    print('Reusing successful complete HA Ops suite for unchanged local inputs.', flush=True)
                    return 0
        except (OSError, ValueError, RuntimeError, Ineligible, subprocess.SubprocessError):
            pass
        try:
            receipt.unlink(missing_ok=True)
        except OSError:
            # Never execute while stale evidence remains available.
            return 1
        result = subprocess.call(command)
        if result == 0 and before is not None:
            try:
                after = snapshot(root, gitdir, command, sys.argv[1])
                if before == after:
                    fd, temporary = tempfile.mkstemp(dir=str(private), prefix='receipt-')
                    try:
                        with os.fdopen(fd, 'w') as stream:
                            json.dump({'schema': 1, 'digest': before[0]}, stream)
                        os.replace(temporary, receipt)
                    finally:
                        Path(temporary).unlink(missing_ok=True)
            except (OSError, ValueError, RuntimeError, Ineligible, subprocess.SubprocessError):
                pass
        return result


if __name__ == '__main__':
    sys.exit(main())
