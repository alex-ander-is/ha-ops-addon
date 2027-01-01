"""Dormant native Git foundation. No production caller or live-write workflow."""
import math
import os
from pathlib import Path
import re
import selectors
import signal
import stat
import subprocess
import tempfile
import time
from urllib.parse import urlsplit

from native_paths import InvalidPath, directory_at, path_bytes, refusal
from native_auth import NativeSSHCommand, validate_ssh_remote


class GitFailure(RuntimeError):
    def __init__(self, reason, stderr=b'', stdout=b'', returncode=None, *, diagnostic_code=None, diagnostic_context=None):
        super().__init__(reason)
        self.diagnostic_code,self.diagnostic_context=diagnostic_code,diagnostic_context
        self.stderr = stderr
        self.stdout, self.returncode = stdout, returncode


# Raw patches and their JSON representation are separate contracts.
PATCH_LIMIT = 8 * 1024 * 1024
PATCH_RESULT_LIMIT = 64 * 1024 * 1024
FILE_CONTENT_LIMIT = PATCH_LIMIT
PATCH_STREAM_LIMIT = PATCH_RESULT_LIMIT
PATCH_DIFF_OPTIONS = ('--no-ext-diff', '--no-textconv', '--no-renames', '--no-color',
                      '--binary', '--full-index', '--no-relative', '--src-prefix=a/', '--dst-prefix=b/')


class GitOutputLimit(GitFailure):
    """A bounded output overrun; cleanup uncertainty must still be propagated."""
    def __init__(self, reason, stream='stdout', *, limit=None):
        super().__init__(reason,diagnostic_code='budget_exceeded',diagnostic_context={'resource':'git_output_bytes' if stream=='stdout' else 'git_diagnostic_bytes','limit':limit})
        self.stream = stream


class SourceUnavailable(GitFailure):
    """A completed, reaped fetch command refused its source; no index effect."""


class PublicationLeaseRejected(GitFailure):
    """Git locally rejected the only ref before sending an update."""


_OPTIONS = (
    'core.bare=false', 'core.hooksPath=' + os.devnull, 'core.fsmonitor=false',
    'core.excludesFile=' + os.devnull, 'core.attributesFile=' + os.devnull,
    'core.untrackedCache=false', 'core.splitIndex=false', 'core.sparseCheckout=false',
    'gc.auto=0', 'maintenance.auto=false', 'submodule.recurse=false',
    'diff.autoRefreshIndex=false', 'diff.external=', 'credential.helper=', 'protocol.allow=never',
    'http.followRedirects=false', 'fetch.writeCommitGraph=false',
)
_CONFIG_KEYS = frozenset(('core.repositoryformatversion', 'core.bare', 'core.filemode',
                          'core.logallrefupdates', 'core.ignorecase', 'core.precomposeunicode'))


class NativeGit:
    def __init__(self, worktree_root='/', git_dir='/data/native/repository.git', timeout=30,
                 output_limit=1024 * 1024):
        if isinstance(timeout, bool) or not isinstance(timeout, (int, float)) or not math.isfinite(timeout) or timeout <= 0:
            raise ValueError('Finite positive timeout required')
        if type(output_limit) is not int or output_limit <= 0:
            raise ValueError('Positive output limit required')
        # Store lexical absolute paths; do not allocate, inspect or run Git here.
        self.root = Path(os.path.abspath(worktree_root))
        self.git_dir = Path(os.path.abspath(git_dir))
        self.timeout, self.output_limit = timeout, output_limit

    def _environment(self):
        env = {k: v for k, v in os.environ.items() if not k.startswith(('GIT_', 'SSH_'))}
        env.update(PATH=os.defpath, LC_ALL='C', GIT_CONFIG_NOSYSTEM='1',
                   GIT_CONFIG_GLOBAL=os.devnull, GIT_ATTR_NOSYSTEM='1', GIT_OPTIONAL_LOCKS='0',
                   GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0',
                   GIT_LITERAL_PATHSPECS='1', GIT_CEILING_DIRECTORIES='/')
        return env

    def _argv(self, command, framed=True):
        argv = ['git', '--no-pager', '--literal-pathspecs']
        if framed:
            argv.extend(('--git-dir=' + str(self.git_dir), '--work-tree=' + str(self.root)))
        for option in _OPTIONS:
            argv.extend(('-c', option))
        return argv + list(command)

    def _raw(self, command, framed=True, allowed_returncodes=(0,), input_bytes=None, ssh_auth=None, blob_io_limit=None, discovery_ceiling=None, patch_io_limit=None, ciphertext_io_limit=None):
        """Drain both bounded streams and reap only this command's process group."""
        maximum_blob_limit = FILE_CONTENT_LIMIT
        if ciphertext_io_limit is not None:
            if blob_io_limit is not None:
                raise GitFailure('Exclusive bounded ciphertext blob command required', diagnostic_code='git_request_invalid')
            maximum_blob_limit += 128 * 1024
            blob_io_limit = ciphertext_io_limit
        blob_input = (tuple(command) == ('hash-object', '-w', '--stdin', '--no-filters')
                      or ciphertext_io_limit is not None and tuple(command) == ('hash-object', '--stdin', '--no-filters'))
        blob_output = len(command) == 3 and tuple(command[:2]) == ('cat-file', 'blob') and isinstance(command[2], str) and re.fullmatch('[0-9a-f]{40}', command[2])
        if blob_io_limit is not None and (type(blob_io_limit) is not int or not 0 < blob_io_limit <= maximum_blob_limit or not (blob_input or blob_output)):
            raise GitFailure('Trusted bounded raw snapshot blob command required', diagnostic_code='git_request_invalid')
        patch_input = False
        patch_output = False
        if patch_io_limit is not None:
            if type(patch_io_limit) is not int or not 0 < patch_io_limit <= PATCH_STREAM_LIMIT or blob_io_limit is not None:
                raise GitFailure('Trusted bounded patch command required', diagnostic_code='git_request_invalid')
            parts = tuple(command)
            if framed and parts[:2] == ('-C', str(self.root)):
                parts = parts[2:]
            elif not framed:
                logical_options = PATCH_DIFF_OPTIONS[:-2] + ('--src-prefix=', '--dst-prefix=')
                logical_prefix = ('diff', '--no-index') + logical_options + ('--',)
                logical = (len(parts) == len(logical_prefix) + 4 and parts[0] == '-C'
                           and Path(parts[1]).parent == self.git_dir.parent / 'encryption-tmp'
                           and Path(parts[1]).name.startswith('operation-')
                           and parts[2:2 + len(logical_prefix)] == logical_prefix)
                if logical:
                    with directory_at(parts[1]) as scratch:
                        info = os.fstat(scratch)
                        if info.st_uid != os.geteuid() or stat.S_IMODE(info.st_mode) != 0o700:
                            raise GitFailure('Private logical diff scratch required', diagnostic_code='git_request_invalid')
                    for side, operand in zip(('a', 'b'), parts[-2:]):
                        if operand == '/dev/null':
                            continue
                        if not operand.startswith(side + '/') or refusal(path_bytes(operand[2:])):
                            raise GitFailure('Exact logical diff operands required', diagnostic_code='git_request_invalid')
                    patch_output = True
                    parts = ()
                else:
                    # Only the existing owned storage projection may be unframed.
                    if not (len(parts) == 5 and parts[0] == '-C' and Path(parts[1]).is_absolute()
                            and parts[2:] == ('apply', '--binary', '-') and discovery_ceiling is not None
                            and Path(parts[1]).parent == Path(discovery_ceiling) == self.git_dir.parent
                            and Path(parts[1]).name.startswith('storage-candidate-')):
                        raise GitFailure('Trusted bounded patch command required', diagnostic_code='git_request_invalid')
                    parts = parts[2:]
            patch_input = parts in (('apply', '--binary', '-'), ('apply', '--check', '--binary', '-'),
                                    ('apply', '--check', '--binary', '--reverse', '-'),
                                    ('apply', '--numstat', '-z', '--binary', '-'))
            for prefix in (('diff',), ('diff', '--cached'), ('diff', '-R'), ('diff', '--no-index'), ('diff', '--no-index', '-R')):
                if parts[:len(prefix)+len(PATCH_DIFF_OPTIONS)] != prefix + PATCH_DIFF_OPTIONS:
                    continue
                tail = parts[len(prefix)+len(PATCH_DIFF_OPTIONS):]
                no_index = '--no-index' in prefix
                if (len(tail) == 3 and tail[1 if not no_index else 0] == '--'
                        and ((no_index and tail[1] == '/dev/null') or
                             (not no_index and isinstance(tail[0], str) and re.fullmatch('[0-9a-f]{40}', tail[0])))
                        and isinstance(tail[2], str) and tail[2] and not tail[2].startswith('-')):
                    try:
                        patch_output = refusal(path_bytes(tail[2])) is None
                    except InvalidPath:
                        patch_output = False
            if not (patch_input or patch_output) or (not framed and not (patch_input or patch_output)):
                raise GitFailure('Trusted bounded patch command required', diagnostic_code='git_request_invalid')
        input_limit = patch_io_limit if patch_input else blob_io_limit if blob_io_limit is not None and blob_input else self.output_limit
        stdout_limit = patch_io_limit if patch_output else blob_io_limit if blob_io_limit is not None and blob_output else self.output_limit
        argv = self._argv(command, framed)
        environment = self._environment()
        if discovery_ceiling is not None:
            if framed or not Path(discovery_ceiling).is_absolute():raise GitFailure('Owned unframed discovery ceiling required', diagnostic_code='git_request_invalid')
            environment['GIT_CEILING_DIRECTORIES']=str(discovery_ceiling)
        if ssh_auth is not None:
            if not isinstance(ssh_auth, NativeSSHCommand):
                raise GitFailure("Trusted native SSH context required", diagnostic_code='git_failed')
            environment.update(ssh_auth.environment())
        input_stream = None
        if input_bytes is not None:
            if not isinstance(input_bytes, bytes) or len(input_bytes) > input_limit:
                raise GitFailure(f'Bounded Git input required (maximum {input_limit} bytes); select fewer files or a smaller change',diagnostic_code='budget_exceeded',diagnostic_context={'resource':'git_input_bytes','limit':input_limit})
            input_stream = tempfile.TemporaryFile()
            input_stream.write(input_bytes)
            input_stream.seek(0)
        try:
            process = subprocess.Popen(argv, cwd='/', env=environment, stdin=input_stream if input_stream is not None else subprocess.DEVNULL,
                                   stdout=subprocess.PIPE, stderr=subprocess.PIPE, start_new_session=True)
        finally:
            if input_stream is not None:
                input_stream.close()
        output, error = bytearray(), bytearray()
        deadline = time.monotonic() + self.timeout
        primary_failure = None
        try:
            with selectors.DefaultSelector() as selector:
                for stream in (process.stdout, process.stderr):
                    os.set_blocking(stream.fileno(), False)
                    selector.register(stream, selectors.EVENT_READ)
                while selector.get_map():
                    left = deadline - time.monotonic()
                    if left <= 0:
                        raise GitFailure('Git command timed out', diagnostic_code='git_timeout',diagnostic_context={'resource':'operation_seconds','limit':self.timeout})
                    for key, _ in selector.select(min(left, .1)):
                        chunk = os.read(key.fd, 65536)
                        if not chunk:
                            selector.unregister(key.fileobj)
                            continue
                        target = output if key.fileobj is process.stdout else error
                        if len(target) + len(chunk) > (stdout_limit if key.fileobj is process.stdout else self.output_limit):
                            raise GitOutputLimit(f'Git output limit exceeded (maximum {stdout_limit if key.fileobj is process.stdout else self.output_limit} bytes); select fewer files or a smaller change', 'stdout' if key.fileobj is process.stdout else 'stderr',limit=stdout_limit if key.fileobj is process.stdout else self.output_limit)
                        target.extend(chunk)
                try:
                    process.wait(timeout=max(.001, deadline - time.monotonic()))
                except subprocess.TimeoutExpired as exc:
                    raise GitFailure('Git command timed out', diagnostic_code='git_timeout',diagnostic_context={'resource':'operation_seconds','limit':self.timeout}) from exc
            if process.returncode not in allowed_returncodes:
                raise GitFailure('Git command failed', bytes(error), bytes(output), process.returncode, diagnostic_code='git_failed')
            return bytes(output)
        except BaseException as error:
            primary_failure = error
            raise
        finally:
            cleanup_failure = None
            # Descendants may still hold pipes after the direct child exits.
            try:
                os.killpg(process.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            except OSError as error:
                cleanup_failure = error
                # A denied group signal does not establish helper cleanup.
                # Still attempt to terminate/reap this verified direct child.
                try:
                    if process.poll() is None:
                        process.kill()
                except OSError:
                    pass
            try:
                process.wait(timeout=1)
            except (subprocess.TimeoutExpired, OSError) as error:
                cleanup_failure = error
            finally:
                for stream in (process.stdout, process.stderr):
                    try:
                        stream.close()
                    except OSError as error:
                        cleanup_failure = error
            if cleanup_failure is not None:
                diagnostic = b'Owned process-group cleanup unverified'
                if isinstance(primary_failure, GitFailure):
                    primary_failure.stderr += b'\n' + diagnostic
                    primary_failure.cleanup_unverified = True
                else:
                    failure = GitFailure('Git process-group cleanup unverified', diagnostic)
                    failure.cleanup_unverified = True
                    raise failure from cleanup_failure

    def _validate_metadata(self, deadline=None):
        try:
            with directory_at(self.git_dir):
                pass
            # Ref/object routing through symlinks or hardlinks is unsupported.
            def fail_scan(error):
                raise error
            for parent, directories, files in os.walk(self.git_dir, followlinks=False, onerror=fail_scan):
                for name in directories + files:
                    if deadline is not None and time.monotonic() >= deadline:
                        raise GitFailure('Metadata observation timed out')
                    item = Path(parent) / name
                    info = item.lstat()
                    if stat.S_ISLNK(info.st_mode) or not (stat.S_ISDIR(info.st_mode) or stat.S_ISREG(info.st_mode)):
                        raise GitFailure('Unsupported metadata entry')
                    if stat.S_ISREG(info.st_mode) and info.st_nlink != 1:
                        raise GitFailure('Linked metadata file')
                    if stat.S_ISREG(info.st_mode) and self.git_dir / 'refs' in item.parents:
                        # Git symbolic refs are ordinary files, independent of
                        # filesystem symlinks. Reject routing, even if dangling.
                        fd = os.open(item, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
                        try:
                            opened = os.fstat(fd)
                            if (opened.st_dev, opened.st_ino, opened.st_mode) != (info.st_dev, info.st_ino, info.st_mode):
                                raise GitFailure('Changed metadata ref')
                            if os.read(fd, 4) == b'ref:':
                                raise GitFailure('Symbolic refs are unsupported native metadata')
                        finally:
                            os.close(fd)
            for relative in ('commondir', 'gitdir', 'objects/info/alternates', 'objects/info/http-alternates', 'shallow'):
                if (self.git_dir / relative).exists():
                    raise GitFailure('Redirected or unsupported repository metadata')
            for name in ('config', 'HEAD'):
                if not (self.git_dir / name).is_file():
                    raise GitFailure('Incomplete native repository')
            if (self.git_dir / 'config').stat().st_size > 65536:
                raise GitFailure('Oversized repository configuration')
            if deadline is not None:
                self.timeout = deadline - time.monotonic()
                if self.timeout <= 0:
                    raise GitFailure('Metadata observation timed out')
            config = self._raw(('config', '--file', str(self.git_dir / 'config'), '--no-includes', '--null', '--list'), framed=False)
            values = {}
            for record in config.split(b'\0'):
                if not record:
                    continue
                key, _, value = record.partition(b'\n')
                key = key.decode('ascii', 'strict').lower()
                if key not in _CONFIG_KEYS:
                    raise GitFailure('Unsupported repository configuration')
                values[key] = value
            if values.get('core.bare') != b'true' or values.get('core.repositoryformatversion') != b'0':
                raise GitFailure('Only native bare metadata format is supported; legacy checkout is not adopted')
            for name in ('objects', 'refs'):
                with directory_at(self.git_dir, os.fsencode(name)):
                    pass
        except (OSError, UnicodeError, InvalidPath) as error:
            raise GitFailure('Missing or unsafe native metadata') from error

    def initialize(self):
        """Initialize owned external metadata only; never checkout or clone."""
        try:
            with directory_at(self.root):
                pass
            if self.git_dir == self.root or any(self.git_dir == self.root / p or self.root / p in self.git_dir.parents
                                                for p in ('homeassistant', 'addon_configs')):
                raise GitFailure('Metadata must be outside managed live roots')
            if os.path.lexists(self.git_dir):
                self._validate_metadata()
                return
            # Create only the explicitly supplied metadata ancestry, no links.
            parts = self.git_dir.parts
            with directory_at('/') as root_fd:
                fd = os.dup(root_fd)
                try:
                    for part in parts[1:-1]:
                        try:
                            os.mkdir(part, mode=0o700, dir_fd=fd)
                        except FileExistsError:
                            pass
                        child = os.open(part, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
                        os.close(fd)
                        fd = child
                    os.mkdir(parts[-1], mode=0o700, dir_fd=fd)
                finally:
                    os.close(fd)
            with tempfile.TemporaryDirectory(prefix='native-empty-template-', dir=str(self.git_dir.parent)) as template:
                self._raw(('init', '--bare', '--template=' + template, str(self.git_dir)), framed=False)
            self._validate_metadata()
        except OSError as error:
            raise GitFailure('Unsafe metadata location') from error

    def _branch(self, branch):
        if not isinstance(branch, str) or not branch or branch.startswith('-') or any(c in branch for c in '\0\r\n:'):
            raise GitFailure('Valid branch name required')
        self._raw(('check-ref-format', 'refs/heads/' + branch), framed=False)
        return branch

    def fetch_branch(self, remote_url, branch, transport='https', ssh_auth=None):
        if transport == 'ssh':
            validate_ssh_remote(remote_url)
        branch = self._branch(branch)
        if not isinstance(remote_url, str) or not remote_url or remote_url.startswith('-') or any(c in remote_url for c in '\0\r\n'):
            raise GitFailure('Explicit remote URL required')
        if transport == 'local-test':
            remote = Path(remote_url)
            if not remote.is_absolute() or not remote.is_dir():
                raise GitFailure('Absolute disposable local remote required')
            protocol = 'file'
        elif transport == 'https':
            try:
                parsed = urlsplit(remote_url)
                hostname = parsed.hostname
            except ValueError as error:
                raise GitFailure('Malformed HTTPS remote') from error
            if parsed.scheme != 'https' or not hostname or parsed.username or parsed.password:
                raise GitFailure('HTTPS remote without embedded credentials required')
            protocol = 'https'
        elif transport == 'ssh':
            validate_ssh_remote(remote_url)
            if not isinstance(ssh_auth, NativeSSHCommand):
                raise GitFailure('Configured native SSH identity required')
            protocol = 'ssh'
        else:
            raise GitFailure('Unsupported native transport')
        self._validate_metadata()
        try:
            self._raw(('-c', 'protocol.' + protocol + '.allow=always', 'fetch', '--no-tags',
                       '--no-recurse-submodules', '--no-write-fetch-head', '--no-auto-maintenance',
                       '--', remote_url, 'refs/heads/' + branch + ':refs/remotes/origin/' + branch), ssh_auth=ssh_auth if protocol == 'ssh' else None)
        except GitFailure as error:
            if error.returncode is not None and error.returncode > 0 and not getattr(error,'cleanup_unverified',False):
                raise SourceUnavailable('Git command failed') from None
            raise
        return self.remote_commit(branch)

    def remote_commit(self, branch):
        branch = self._branch(branch)
        self._validate_metadata()
        result = self._raw(('rev-parse', '--verify', 'refs/remotes/origin/' + branch + '^{commit}')).strip()
        if not re.fullmatch(b'[0-9a-f]{40}', result):
            raise GitFailure('Expected a full commit object ID')
        return result.decode('ascii')

    def _publication_protocol(self, remote, branch, transport, ssh_auth):
        self._branch(branch)
        if transport == 'local-test':
            if not isinstance(remote, str) or not Path(remote).is_absolute() or not Path(remote).is_dir():
                raise GitFailure('Disposable local remote required')
            protocol = 'file'
        elif transport == 'ssh':
            validate_ssh_remote(remote)
            if not isinstance(ssh_auth, NativeSSHCommand):
                raise GitFailure('Configured native SSH identity required')
            protocol = 'ssh'
        elif transport == 'https':
            try:
                parsed = urlsplit(remote)
                if (parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password
                        or any(c in remote for c in '\0\r\n')):
                    raise ValueError()
            except (ValueError, TypeError):
                raise GitFailure('HTTPS remote without embedded credentials required') from None
            protocol = 'https'
        else:
            raise GitFailure('Unsupported publication transport')
        self._validate_metadata()
        return ('-c', 'protocol.' + protocol + '.allow=always')

    def remote_tip(self, remote, branch, transport='https', ssh_auth=None):
        prefix = self._publication_protocol(remote, branch, transport, ssh_auth)
        ref = 'refs/heads/' + branch
        output = self._raw(prefix + ('ls-remote', '--refs', '--exit-code', '--', remote, ref),
                           allowed_returncodes=(0, 2), ssh_auth=ssh_auth)
        if not output:
            return None
        fields = output.strip().split(b'\t')
        if len(fields) != 2 or fields[1] != ref.encode() or not re.fullmatch(b'[0-9a-f]{40}', fields[0]):
            raise GitFailure('Expected one exact remote branch value')
        return fields[0].decode()

    def publish_child(self, remote, branch, source, commit, transport='https', ssh_auth=None, before_push=None):
        if any(not isinstance(oid, str) or not re.fullmatch('[0-9a-f]{40}', oid) for oid in (source, commit)):
            raise GitFailure('Full source and commit object IDs required', diagnostic_code='git_request_invalid')
        prefix = self._publication_protocol(remote, branch, transport, ssh_auth)
        parents = self._raw(('rev-list', '--parents', '-n', '1', commit)).split()
        if parents != [commit.encode(), source.encode()]:
            raise GitFailure('Publication commit must have exactly the reviewed source as sole parent', diagnostic_code='git_failed')
        self._raw(('merge-base', '--is-ancestor', source, commit))
        ref = 'refs/heads/' + branch
        if before_push is not None:
            before_push()
        try:
            return self._raw(prefix + ('push', '--porcelain', '--no-tags', '--recurse-submodules=no',
                             '--force-with-lease=' + ref + ':' + source, '--', remote, commit + ':' + ref),
                             ssh_auth=ssh_auth)
        except GitFailure as error:
            # One explicit ref only. Git's LOCAL stale lease status is distinct
            # from [remote rejected], transport failure, or an unknown response.
            # Any unqualified framing (including quoted destinations) stays fenced.
            destinations = {os.fsencode(remote)}
            if transport == 'ssh':
                # Git 2.54 redacts the SSH username in its local porcelain To
                # line for both URL and SCP forms. Strip only that validated
                # username; every other route byte remains exact.
                validate_ssh_remote(remote)
                if '@' in remote:
                    prefix = 'ssh://' if remote.startswith('ssh://') else ''
                    destinations.add(os.fsencode(prefix + remote.split('@', 1)[1]))
            rejected = {b'To ' + destination + b'\n!\t' + commit.encode() + b':'
                        + ref.encode() + b'\t[rejected] (stale info)\nDone\n'
                        for destination in destinations}
            if (error.returncode == 1 and error.stdout in rejected
                    and not getattr(error, 'cleanup_unverified', False)):
                raise PublicationLeaseRejected('Remote changed; Save was not sent. Refresh and review again') from error
            raise
