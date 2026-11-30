#!/usr/bin/env python3
"""Check only explicitly selected HA Ops development prerequisites; never run tests."""
import argparse
import importlib
import importlib.metadata
import importlib.util
import json
import os
from pathlib import Path
import shlex
import shutil
import stat
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import uuid

ROOT = Path(__file__).resolve().parents[1]
GROUPS = ('python', 'native-files', 'node', 'linux-node', 'browser-fixture', 'lab')
SELECTORS = {'python': 'ha-ops/tests/test_heap_layout.py',
             'native-files': 'ha-ops/tests/test_native_metadata.py',
             'node': 'ha-ops/tests/test_native_ui.py',
             'linux-node': 'ha-ops/tests/test_native_ui.py ha-ops/tests/test_preview_decisions.py'}
LAB_UUID = '298B63B5-0B7E-46FD-BB16-C90A215D85A2'
UTM = '/Applications/UTM.app/Contents/MacOS/utmctl'


class NotReady(ValueError):
    pass


def identity(info):
    return info.st_dev, info.st_ino, info.st_mode, info.st_uid, info.st_gid


def canonical_directory(value):
    lexical = Path(os.path.abspath(value))
    for path in (lexical, *lexical.parents):
        if path.is_symlink() and path not in (Path('/tmp'), Path('/var')):
            raise NotReady('temporary path contains a symlink: ' + str(path))
    path = lexical.resolve(strict=True)
    for parent in (path, *path.parents):
        ancestor = parent.lstat()
        if not stat.S_ISDIR(ancestor.st_mode):
            raise NotReady('temporary path is not an ordinary directory: ' + str(parent))
        if ancestor.st_uid not in (0, os.getuid()):
            raise NotReady('temporary ancestor has unknown ownership: ' + str(parent))
        if ancestor.st_mode & 0o022 and not ancestor.st_mode & stat.S_ISVTX:
            raise NotReady('temporary ancestor is writable without sticky protection: ' + str(parent))
    info = path.lstat()
    if info.st_uid != os.getuid() or info.st_gid != os.getgid():
        raise NotReady('temporary root must belong to current UID and primary GID: ' + str(path))
    if info.st_mode & 0o022 or not info.st_mode & stat.S_IWUSR or not info.st_mode & stat.S_IXUSR:
        raise NotReady('temporary root must be owner-writable/searchable without group/other writes: ' + str(path))
    return path


def temporary_root(value):
    path = canonical_directory(value)
    bindings = {parent: identity(parent.lstat()) for parent in (path, *path.parents)}
    directory = os.open(str(path), os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
    name, created = '.ha-ops-preflight-' + uuid.uuid4().hex, None
    try:
        if identity(os.fstat(directory)) != bindings[path]:
            raise NotReady('temporary root changed before probe')
        descriptor = os.open(name, os.O_CREAT | os.O_EXCL | os.O_RDWR | os.O_NOFOLLOW, 0o600, dir_fd=directory)
        try:
            created = identity(os.fstat(descriptor))
            if created[3:] != (os.getuid(), os.getgid()):
                raise NotReady('created fixture inherited a different UID/primary GID; use a new primary-GID scratch root')
            os.write(descriptor, b'ha-ops-readback')
            os.lseek(descriptor, 0, os.SEEK_SET)
            if os.read(descriptor, 32) != b'ha-ops-readback':
                raise NotReady('temporary fixture readback failed')
        finally:
            os.close(descriptor)
        if any(identity(parent.lstat()) != bound for parent, bound in bindings.items()):
            raise NotReady('temporary root or parent changed during probe')
    finally:
        try:
            if created is not None:
                current = os.stat(name, dir_fd=directory, follow_symlinks=False)
                if identity(current) != created:
                    raise NotReady('probe identity changed; cleanup refused')
                os.unlink(name, dir_fd=directory)
        finally:
            os.close(directory)
    return path


def probe(arguments, allowed=(0,)):
    try:
        result = subprocess.run(arguments, text=True, capture_output=True, timeout=5)
    except (OSError, subprocess.TimeoutExpired) as error:
        raise NotReady('bounded command unavailable: ' + str(arguments[0])) from error
    if result.returncode not in allowed:
        raise NotReady('command failed: ' + str(arguments[0]) + '; check installed tool/host access')
    if len(result.stdout) + len(result.stderr) > 65536:
        raise NotReady('unexpected oversized tool response')
    return (result.stdout + result.stderr).strip()


def require_tool(name, arguments):
    executable = shutil.which(name)
    if executable is None:
        raise NotReady(name + ' is missing; prepare this selected environment first')
    output = probe([executable, *arguments])
    if not output:
        raise NotReady(name + ' returned no capability/version evidence')
    return str(Path(executable).resolve())


def python_ready():
    imports = {'pytest': 'pytest', 'pytest-xdist': 'xdist', 'PyYAML': 'yaml'}
    pins = {}
    for line in (ROOT / 'requirements-dev.txt').read_text().splitlines():
        if '==' in line and not line.startswith('#'):
            name, version = line.strip().split('==', 1)
            pins[name] = version
    for name, module in imports.items():
        try:
            installed = importlib.metadata.version(name)
            importlib.import_module(module)
        except (ImportError, importlib.metadata.PackageNotFoundError) as error:
            raise NotReady(name + ' missing from ' + sys.executable + '; install requirements-dev.txt in the selected runtime') from error
        if installed != pins.get(name):
            raise NotReady(name + ' needs ' + str(pins.get(name)) + ', found ' + installed + ' in ' + sys.executable)
    spec = importlib.util.spec_from_file_location('ha_ops_protected_runner_preflight', ROOT / 'dev/test_runner.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return str(Path(sys.executable).resolve())


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise NotReady('readiness endpoint redirected; refusing another destination')


def http_read(url, limit=65536, listener=False):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    try:
        with opener.open(url, timeout=3) as response:
            data = response.read(limit + 1)
            if len(data) > limit:
                raise NotReady('readiness response exceeded bound')
            return data
    except urllib.error.HTTPError as error:
        if listener and error.code in (401, 403):
            return b'guest listener responded without authentication'
        raise NotReady('owned fixture/guest returned HTTP ' + str(error.code)) from error
    except (urllib.error.URLError, OSError) as error:
        raise NotReady('owned fixture/guest endpoint unavailable; check its recorded runtime') from error


def browser_ready(information):
    if information is None:
        raise NotReady('browser-fixture needs --fixture-info with printed JSON from your owned --root/--port 0/--print-json harness')
    info_path = Path(information)
    if info_path.is_symlink() or not info_path.is_file() or info_path.stat().st_uid != os.getuid() or info_path.stat().st_size > 8192:
        raise NotReady('fixture information must be a small owned ordinary JSON file')
    info = json.loads(info_path.read_text())
    if (type(info) is not dict or type(info.get('root')) is not str
            or not info['root'] or type(info.get('baseUrl')) is not str
            or not info['baseUrl'] or type(info.get('pid')) is not int):
        raise NotReady('fixture JSON needs string root/baseUrl and integer pid fields')
    root = canonical_directory(info['root'])
    pid = info['pid']
    url = urllib.parse.urlsplit(info['baseUrl'])
    if type(pid) is not int or pid <= 1 or url.scheme != 'http' or url.hostname != '127.0.0.1' or not url.port or url.username or url.password or url.query or url.fragment or url.path != '/api/hassio_ingress/local-ha-ops/':
        raise NotReady('fixture identity must name one owned PID and the exact loopback harness ingress URL')
    process = probe(['ps', '-p', str(pid), '-o', 'uid=', '-o', 'command=']).split(None, 1)
    if len(process) != 2 or process[0] != str(os.getuid()):
        raise NotReady('fixture PID is not owned by current user')
    arguments = shlex.split(process[1])
    required = [str(ROOT / 'ha-ops/dev_harness.py'), '--root', str(root), '--port', '0', '--print-json']
    if not all(token in arguments for token in required) or arguments[arguments.index('--root') + 1] != str(root) or arguments[arguments.index('--port') + 1] != '0':
        raise NotReady('fixture PID command does not match the recorded explicit root/ephemeral harness')
    sockets = probe(['lsof', '-nP', '-a', '-p', str(pid), '-iTCP:' + str(url.port), '-sTCP:LISTEN', '-Fpn'])
    if ('p' + str(pid)) not in sockets.splitlines() or ('n127.0.0.1:' + str(url.port)) not in sockets.splitlines():
        raise NotReady('recorded harness PID does not own the exact loopback listener')
    state = json.loads(http_read(info['baseUrl'] + 'api/v1/state'))
    if not isinstance(state, dict) or not http_read(info['baseUrl'] + 'assets/ha-ops.js', limit=4 * 1024 * 1024):
        raise NotReady('fixture state or shipped bundle is unavailable')
    return 'owned harness state and bundle responsive; rendered Shared MCP proof still required'


def lab_ready():
    try:
        inventory = probe([UTM, 'list'])
    except NotReady as error:
        raise NotReady('Lab host-access-limited/unverified; use approved host path for exact UTM UUID, not VM repair') from error
    matches = [line for line in inventory.splitlines() if LAB_UUID in line and line.rstrip().endswith('HA Ops Lab')]
    if len(matches) != 1:
        raise NotReady('exact HA Ops Lab UUID/name unavailable; use approved host path, do not diagnose sandbox denial as VM damage')
    if probe([UTM, 'status', LAB_UUID]).lower() not in ('started', 'running'):
        raise NotReady('HA Ops Lab is not running; preflight will not start it')
    # Fixed documented guest endpoint only. No credentials or App-readiness claim.
    try:
        http_read('http://127.0.0.1:18123/', limit=1024 * 1024, listener=True)
    except NotReady as error:
        raise NotReady('Lab identity verified; Core guest listener unavailable/access-limited; App remains unqualified') from error
    return 'exact Lab running and guest listener responsive; authenticated App/version remains unqualified'


def check(group, temporary, fixture_info=None):
    if group == 'lab':
        return lab_ready()
    python = python_ready()
    root = temporary_root(temporary)
    details = [python, 'UID=' + str(os.getuid()), 'primary-GID=' + str(os.getgid()), 'TMPDIR=' + str(root)]
    if group in ('native-files', 'node', 'linux-node', 'browser-fixture'):
        details.append(require_tool('git', ['--version']))
    if group == 'native-files':
        keygen = shutil.which('ssh-keygen')
        if keygen is None or 'usage:' not in probe([keygen, '-?'], allowed=(1,)):
            raise NotReady('ssh-keygen capability unavailable; prepare the selected native-files runtime')
        details.extend([str(Path(keygen).resolve()), require_tool('ssh', ['-V'])])
    if group in ('node', 'linux-node', 'browser-fixture'):
        details.append(require_tool('node', ['--version']))
        if probe(['node', '-e', 'const vm=require("node:vm");require("node:assert/strict").equal(vm.runInNewContext("1+1"),2);console.log("node-vm-ready")']) != 'node-vm-ready':
            raise NotReady('Node builtin/VM execution failed')
    if group == 'linux-node' and not sys.platform.startswith('linux'):
        raise NotReady('linux-node requires a prepared native Linux runtime with Python pins, Git and Node; cached Python-only image is insufficient')
    if group == 'browser-fixture':
        details.append(browser_ready(fixture_info))
    return '; '.join(details)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--group', action='append', choices=GROUPS, required=True)
    parser.add_argument('--tmp-root')
    parser.add_argument('--fixture-info', type=Path)
    args = parser.parse_args(argv)
    failed = False
    for group in dict.fromkeys(args.group):
        try:
            temporary = None if group == 'lab' else (args.tmp_root or os.environ.get('TMPDIR') or tempfile.gettempdir())
            detail = check(group, temporary, args.fixture_info)
            print(group + ': READY prerequisites only; ' + detail)
            if group == 'browser-fixture':
                print('Next: run the affected async browser flow through Shared Playwright MCP; see ha-ops/tests/browser/README.md')
            elif group != 'lab':
                root = canonical_directory(temporary)
                print('Next: TMPDIR=' + shlex.quote(str(root)) + ' ' + shlex.quote(sys.executable) + ' dev/test_runner.py -- --basetemp=' + shlex.quote(str(root / ('pytest-' + uuid.uuid4().hex))) + ' ' + SELECTORS[group] + '  # narrow to affected nodeids where appropriate')
        except (NotReady, OSError, ValueError, ImportError, KeyError, IndexError) as error:
            failed = True
            print(group + ': NOT READY: ' + str(error), file=sys.stderr)
    return int(failed)


if __name__ == '__main__':
    sys.exit(main())
