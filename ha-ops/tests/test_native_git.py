"""Disposable host foundation proofs; no deployed App/auth qualification."""
import importlib
import os
from pathlib import Path
import subprocess
import sys
import time
from unittest import mock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
import native_git
from native_git import GitFailure, NativeGit
from native_paths import InvalidPath, NativePaths


def git(*args, cwd=None, env=None):
    return subprocess.check_output(['git', *map(str, args)], cwd=cwd, env=env, stderr=subprocess.DEVNULL)


@pytest.fixture
def fixture(tmp_path):
    root = tmp_path / 'live'
    (root / 'homeassistant').mkdir(parents=True)
    (root / 'addon_configs' / 'actual_mount').mkdir(parents=True)
    config = root / 'homeassistant' / 'configuration.yaml'
    config.write_bytes(b'original\n')
    config.chmod(0o640)
    return root, NativeGit(root, tmp_path / 'data' / 'native' / 'repository.git')


def fingerprint(path):
    info = path.stat()
    return path.read_bytes(), info.st_mode, info.st_uid, info.st_gid, info.st_mtime_ns


def test_allowed_difference_exit_is_opt_in_and_errors_still_fail(fixture):
    root, repo = fixture
    repo.initialize()
    command = ('-C', str(root), 'diff', '--no-index', '--no-ext-diff', '--no-textconv',
               '--', '/dev/null', 'homeassistant/configuration.yaml')
    with pytest.raises(GitFailure):
        repo._raw(command)
    assert b'+original' in repo._raw(command, allowed_returncodes=(0, 1))
    with pytest.raises(GitFailure):
        repo._raw(('diff', '--invalid-preview-option'), framed=False, allowed_returncodes=(0, 1))


@pytest.mark.parametrize('alive', [False, True])
def test_group_cleanup_denial_preserves_primary_failure_and_reaps(fixture, monkeypatch, alive):
    _, repo = fixture
    original = subprocess.Popen
    children = []
    def fake_popen(*args, **kwargs):
        code = 'import os,time\nos.write(1,b"x"*8192)\n' + ('time.sleep(30)' if alive else '')
        child = original([sys.executable, '-c', code], **kwargs)
        children.append(child)
        if not alive:
            child.wait(timeout=2)
        return child
    repo.output_limit = 1024
    monkeypatch.setattr(native_git.subprocess, 'Popen', fake_popen)
    monkeypatch.setattr(native_git.os, 'killpg', mock.Mock(side_effect=PermissionError('denied')))
    with pytest.raises(GitFailure, match='output limit') as caught:
        repo._raw(('version',), framed=False)
    assert caught.value.cleanup_unverified
    assert b'cleanup unverified' in caught.value.stderr
    assert children[0].poll() is not None
    assert children[0].stdout.closed and children[0].stderr.closed


def test_group_cleanup_denial_cannot_be_reported_as_success(fixture, monkeypatch):
    _, repo = fixture
    monkeypatch.setattr(native_git.os, 'killpg', mock.Mock(side_effect=PermissionError('denied')))
    with pytest.raises(GitFailure, match='cleanup unverified'):
        repo._raw(('version',), framed=False)
    # A caller's handled exception is not this command's primary failure.
    try:
        raise GitFailure('caller failure')
    except GitFailure as outer:
        with pytest.raises(GitFailure, match='cleanup unverified'):
            repo._raw(('version',), framed=False)
        assert outer.stderr == b'' and not hasattr(outer, 'cleanup_unverified')


def test_import_and_constructor_are_inert(tmp_path):
    with mock.patch('subprocess.Popen', side_effect=AssertionError('unexpected process')):
        spec = importlib.util.spec_from_file_location('native_git_inert_probe', native_git.__file__)
        spec.loader.exec_module(importlib.util.module_from_spec(spec))
        native_git.NativeGit(tmp_path / 'missing-live', tmp_path / 'missing-meta')
    assert list(tmp_path.iterdir()) == []


def test_init_fetch_exact_branch_preserves_live_index_and_refs(fixture, tmp_path):
    root, repo = fixture
    before = fingerprint(root / 'homeassistant' / 'configuration.yaml')
    repo.initialize()
    assert not (root / '.git').exists()
    assert not (repo.git_dir / 'index').exists()
    # Bare metadata is usable with an explicitly framed ordinary worktree.
    assert b'homeassistant/' in repo._raw(('status', '--porcelain=v2', '-z', '--untracked-files=all', '--', 'homeassistant'))
    assert not (repo.git_dir / 'index').exists()
    source = tmp_path / 'remote-source'
    source.mkdir()
    git('init', '-b', 'main', source)
    (source / 'docs').mkdir()
    (source / 'docs' / 'remote-only.md').write_text('repository-only\n')
    git('-C', source, 'add', 'docs')
    git('-C', source, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'Fixture')
    expected = git('-C', source, 'rev-parse', 'HEAD').decode().strip()
    remote = tmp_path / 'remote.git'
    git('-C', source, 'branch', 'unrequested')
    git('-C', source, 'tag', 'unrequested-tag')
    git('clone', '--bare', source, remote)
    assert repo.fetch_branch(str(remote), 'main', transport='local-test') == expected
    assert repo._raw(('for-each-ref', '--format=%(refname)')) == b'refs/remotes/origin/main\n'
    repo._raw(('update-ref', 'refs/heads/retained', expected))
    repo._raw(('read-tree', expected))
    index_before = fingerprint(repo.git_dir / 'index')
    refs_before = repo._raw(('show-ref',))
    repo.initialize()
    repo.fetch_branch(str(remote), 'main', transport='local-test')
    assert repo._raw(('show-ref',)) == refs_before
    assert fingerprint(repo.git_dir / 'index') == index_before
    assert fingerprint(root / 'homeassistant' / 'configuration.yaml') == before
    assert not (root / 'docs').exists()
    assert not (repo.git_dir / 'FETCH_HEAD').exists()
    assert not (root / 'addon_configs' / 'actual_mount' / '.git').exists()
    assert b'docs/remote-only.md' in repo._raw(('ls-tree', '-r', '--name-only', expected))
    assert repo._raw(('diff', '--no-ext-diff', '--no-textconv', '--binary', '--', 'homeassistant')) == b''


def test_ambient_git_state_and_global_programs_are_ignored(fixture, tmp_path, monkeypatch):
    root, repo = fixture
    marker = tmp_path / 'executed'
    global_config = tmp_path / 'global'
    global_config.write_text('[core]\n fsmonitor = touch ' + str(marker) + '\n[credential]\n helper = !touch ' + str(marker) + '\n')
    monkeypatch.setenv('GIT_DIR', str(tmp_path / 'wrong.git'))
    monkeypatch.setenv('GIT_INDEX_FILE', str(tmp_path / 'wrong-index'))
    monkeypatch.setenv('GIT_CONFIG_GLOBAL', str(global_config))
    monkeypatch.setenv('GIT_CONFIG_COUNT', '1')
    monkeypatch.setenv('GIT_CONFIG_KEY_0', 'core.hooksPath')
    monkeypatch.setenv('GIT_CONFIG_VALUE_0', str(tmp_path))
    repo.initialize()
    repo._raw(('status', '--porcelain=v2', '--', 'homeassistant'))
    assert not marker.exists()
    assert not (tmp_path / 'wrong-index').exists()
    assert not (tmp_path / 'wrong.git').exists()


@pytest.mark.parametrize('relative', ['config', 'objects', 'refs', 'HEAD', 'index'])
def test_linked_metadata_is_refused_without_external_effect(fixture, tmp_path, relative):
    _, repo = fixture
    repo.initialize()
    target = tmp_path / 'external'
    item = repo.git_dir / relative
    if item.is_dir():
        item.rename(target)
    elif item.exists():
        item.rename(target)
    else:
        target.write_bytes(b'unchanged')
    item.symlink_to(target, target_is_directory=target.is_dir())
    before = None if target.is_dir() else fingerprint(target)
    with pytest.raises(GitFailure):
        repo.initialize()
    if before:
        assert fingerprint(target) == before


@pytest.mark.parametrize('setting', [
    '[include]\n path = /does-not-exist\n', '[includeIf "gitdir:*"]\n path = /does-not-exist\n',
    '[url "ext::bad"]\n insteadOf = https://example.invalid/\n',
    '[core]\n sshCommand = touch marker\n', '[filter "x"]\n clean = touch marker\n',
    '[extensions]\n worktreeConfig = true\n',
])
def test_unsupported_config_refused_before_fetch(fixture, setting):
    _, repo = fixture
    repo.initialize()
    with (repo.git_dir / 'config').open('a') as output:
        output.write(setting)
    before = fingerprint(repo.git_dir / 'config')
    with pytest.raises(GitFailure):
        repo.fetch_branch('https://example.invalid/repo', 'main')
    assert fingerprint(repo.git_dir / 'config') == before


@pytest.mark.parametrize('relative', ['commondir', 'gitdir', 'objects/info/alternates', 'objects/info/http-alternates', 'shallow'])
def test_alternate_metadata_routes_refused(fixture, relative):
    _, repo = fixture
    repo.initialize()
    (repo.git_dir / relative).write_text('untrusted')
    with pytest.raises(GitFailure):
        repo.initialize()


@pytest.mark.parametrize('branch', ['', '-main', 'main:refs/heads/other', '../main', 'main\n', 'a..b', 'a@{1}', 'a*'])
def test_bad_branch_refused(fixture, branch):
    _, repo = fixture
    with pytest.raises(GitFailure):
        repo.fetch_branch('https://example.invalid/repo', branch)
    assert not repo.git_dir.exists()


@pytest.mark.parametrize('remote,transport', [('', 'https'), ('-u', 'https'), ('ext::bad', 'https'),
    ('file:///tmp/repo', 'https'), ('https://user:secret@example.invalid/repo', 'https'),
    ('git@example.invalid:repo', 'ssh'), ('relative', 'local-test'), ('https://[invalid', 'https')])
def test_unsupported_remote_refused_without_allocating(fixture, remote, transport):
    _, repo = fixture
    with pytest.raises(GitFailure):
        repo.fetch_branch(remote, 'main', transport=transport)
    assert not repo.git_dir.exists()


@pytest.mark.parametrize('path', ['', '/homeassistant', 'homeassistant//x', 'homeassistant/./x',
    'homeassistant/../x', 'homeassistant/x\0', 'homeassistant/x\r', 'homeassistant/x\n',
    '.ha-ops/selection.json', '.gitignore', 'addons/example/options.json', 'data/native'])
def test_noncanonical_unmanaged_and_legacy_paths_refused(fixture, path):
    root, _ = fixture
    with pytest.raises(InvalidPath):
        NativePaths(root).validate_live_path(path, allow_missing_leaf=True)


@pytest.mark.parametrize('path', ['homeassistant/secrets.yaml', 'homeassistant/.storage/auth',
    'homeassistant/.storage/core.config_entries', 'homeassistant/.storage/auth_provider.homeassistant',
    'homeassistant/.git/config', 'homeassistant/.ssh/id', 'homeassistant/.gnupg/key',
    'addon_configs/actual_mount/.git-credentials', 'homeassistant/.cloud/token',
    'homeassistant/.google.token', 'addon_configs/zigbee2mqtt/coordinator_backup.json',
    'homeassistant/.ha-ops-recovery/a'])
def test_private_paths_refused_including_missing_files(fixture, path):
    root, _ = fixture
    with pytest.raises(InvalidPath):
        NativePaths(root).validate_live_path(path, allow_missing_leaf=True)


def test_all_ancestors_and_special_files_are_refused(fixture, tmp_path):
    root, _ = fixture
    outside = tmp_path / 'outside'
    outside.mkdir()
    (outside / 'secret').write_text('private')
    (root / 'homeassistant' / 'linked').symlink_to(outside, target_is_directory=True)
    os.mkfifo(root / 'homeassistant' / 'pipe')
    paths = NativePaths(root)
    for path in ('homeassistant/linked/secret', 'homeassistant/linked/missing', 'homeassistant/missing/leaf', 'homeassistant/pipe'):
        with pytest.raises(InvalidPath):
            paths.validate_live_path(path, allow_missing_leaf=True)
    assert paths.validate_live_path('homeassistant/absent', allow_missing_leaf=True).kind == 'missing'
    (tmp_path / 'alias').symlink_to(root, target_is_directory=True)
    with pytest.raises(InvalidPath):
        NativePaths(tmp_path / 'alias').validate_live_path('homeassistant/configuration.yaml')


def test_listing_is_one_level_metadata_only_and_uses_real_mount_names(fixture, tmp_path):
    root, _ = fixture
    ha = root / 'homeassistant'
    (ha / 'subdirectory').mkdir()
    (ha / 'subdirectory' / 'nested').mkdir()
    (ha / 'secrets.yaml').mkdir()
    (ha / 'linked').symlink_to(tmp_path, target_is_directory=True)
    os.mkfifo(ha / 'pipe')
    paths = NativePaths(root)
    with mock.patch.object(Path, 'read_bytes', side_effect=AssertionError('content read')):
        assert [e.path for e in paths.list_directories()] == ['addon_configs/actual_mount', 'homeassistant']
        entries = {e.name: e for e in paths.list_directories('homeassistant')}
    assert set(entries) == {'subdirectory', 'secrets.yaml', 'linked', 'pipe'}
    assert entries['subdirectory'].selectable
    assert not entries['secrets.yaml'].selectable
    assert not entries['linked'].selectable
    assert not entries['pipe'].selectable


def test_literal_pathspec_names_do_not_expand(fixture):
    root, repo = fixture
    ha = root / 'homeassistant'
    for name in ('space name', 'česky', ':literal', '[ab]*'):
        (ha / name).write_text(name)
        assert NativePaths(root).validate_live_path('homeassistant/' + name).selectable
    repo.initialize()
    out = repo._raw(('status', '--porcelain=v2', '-z', '--untracked-files=all', '--', 'homeassistant/[ab]*'))
    assert out == b'? homeassistant/[ab]*\0'
    assert not (repo.git_dir / 'index').exists()


@pytest.mark.parametrize('timeout', [0, -1, float('inf'), float('nan'), True])
def test_invalid_timeout_refused(timeout):
    with pytest.raises(ValueError):
        NativeGit(timeout=timeout)


@pytest.mark.parametrize('stream', ['stdout', 'stderr'])
def test_runner_bounds_both_streams_and_reaps_owned_child(fixture, stream, monkeypatch):
    _, repo = fixture
    repo.output_limit = 8192
    original = subprocess.Popen
    children = []
    def fake_popen(*args, **kwargs):
        child = original([sys.executable, '-c', 'import os\nwhile True: os.write(' + ('1' if stream == 'stdout' else '2') + ', b"x"*4096)'], **kwargs)
        children.append(child)
        return child
    monkeypatch.setattr(native_git.subprocess, 'Popen', fake_popen)
    with pytest.raises(GitFailure, match='output limit'):
        repo._raw(('version',), framed=False)
    assert children[0].poll() is not None


def test_runner_timeout_reaps_child_and_its_pipe_holding_descendant(fixture, tmp_path, monkeypatch):
    _, repo = fixture
    repo.timeout = .25
    pidfile = tmp_path / 'child-pid'
    original = subprocess.Popen
    children = []
    code = ('import os,time\npid=os.fork()\nif pid == 0:\n time.sleep(30)\nelse:\n'
            ' open(' + repr(str(pidfile)) + ',"w").write(str(pid))\n time.sleep(30)\n')
    def fake_popen(*args, **kwargs):
        child = original([sys.executable, '-c', code], **kwargs)
        children.append(child)
        return child
    monkeypatch.setattr(native_git.subprocess, 'Popen', fake_popen)
    started = time.monotonic()
    with pytest.raises(GitFailure, match='timed out'):
        repo._raw(('version',), framed=False)
    assert time.monotonic() - started < 3
    assert children[0].poll() is not None
    # The owned helper is killed too, even if it would otherwise retain pipes.
    descendant = int(pidfile.read_text())
    for _ in range(50):
        try:
            os.kill(descendant, 0)
        except ProcessLookupError:
            break
        time.sleep(.01)
    else:
        # A reparented zombie is no longer executable; init owns its reaping.
        state = subprocess.check_output(['ps', '-o', 'stat=', '-p', str(descendant)]).decode().strip()
        assert state.startswith('Z')


def test_nonbare_legacy_checkout_is_not_adopted(fixture):
    _, repo = fixture
    repo.initialize()
    git('--git-dir=' + str(repo.git_dir), 'config', 'core.bare', 'false')
    before = fingerprint(repo.git_dir / 'config')
    with pytest.raises(GitFailure, match='legacy checkout'):
        repo.initialize()
    assert fingerprint(repo.git_dir / 'config') == before


def test_metadata_ancestor_link_refused_before_any_creation(fixture, tmp_path):
    root, _ = fixture
    outside = tmp_path / 'outside-metadata'
    outside.mkdir()
    link = tmp_path / 'metadata-link'
    link.symlink_to(outside, target_is_directory=True)
    with pytest.raises(GitFailure):
        NativeGit(root, link / 'repository.git').initialize()
    assert list(outside.iterdir()) == []


def test_missing_branch_failure_preserves_index_live_and_refs(fixture, tmp_path):
    root, repo = fixture
    remote = tmp_path / 'empty-remote.git'
    git('init', '--bare', remote)
    repo.initialize()
    before = fingerprint(root / 'homeassistant' / 'configuration.yaml')
    with pytest.raises(GitFailure):
        repo.fetch_branch(str(remote), 'missing', transport='local-test')
    assert not (repo.git_dir / 'index').exists()
    assert repo._raw(('for-each-ref',)) == b''
    assert fingerprint(root / 'homeassistant' / 'configuration.yaml') == before


def test_repository_is_not_a_metadata_home_for_managed_files(fixture):
    root, _ = fixture
    with pytest.raises(GitFailure, match='outside managed'):
        NativeGit(root, root / 'homeassistant' / 'repository.git').initialize()
    assert not (root / 'homeassistant' / 'repository.git').exists()


@pytest.mark.parametrize('destination', ['refs/heads/retained', 'refs/heads/missing', 'refs/remotes/other/main'])
def test_symbolic_tracking_ref_refused_for_fetch_and_lookup(fixture, tmp_path, destination):
    root, repo = fixture
    source = tmp_path / 'symref-source'
    source.mkdir()
    git('init', '-b', 'main', source)
    (source / 'file').write_text('first')
    git('-C', source, 'add', 'file')
    git('-C', source, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'first')
    repo.initialize()
    old = repo.fetch_branch(str(source), 'main', transport='local-test')
    repo._raw(('update-ref', 'refs/heads/retained', old))
    if destination == 'refs/remotes/other/main':
        # A second hop is still redirected metadata, not a tracking object ID.
        repo._raw(('symbolic-ref', destination, 'refs/heads/retained'))
    repo._raw(('symbolic-ref', 'refs/remotes/origin/main', destination))
    (source / 'file').write_text('second')
    git('-C', source, 'add', 'file')
    git('-C', source, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-m', 'second')
    live_before = fingerprint(root / 'homeassistant' / 'configuration.yaml')
    ref_before = fingerprint(repo.git_dir / 'refs/remotes/origin/main')
    for operation in (repo.initialize, lambda: repo.remote_commit('main'),
                      lambda: repo.fetch_branch(str(source), 'main', transport='local-test')):
        with pytest.raises(GitFailure, match='Symbolic refs'):
            operation()
    assert repo._raw(('rev-parse', 'refs/heads/retained')).decode().strip() == old
    assert fingerprint(repo.git_dir / 'refs/remotes/origin/main') == ref_before
    assert fingerprint(root / 'homeassistant' / 'configuration.yaml') == live_before
    assert not (repo.git_dir / 'index').exists()
    assert not (repo.git_dir / 'FETCH_HEAD').exists()


@pytest.mark.parametrize('kind', ['file', 'directory', 'missing'])
@pytest.mark.parametrize('mount', ['zigbee2mqtt', '45df7312_zigbee2mqtt', 'actual_mount'])
def test_coordinator_backup_refusal_uses_filename_under_actual_mount(fixture, kind, mount):
    root, _ = fixture
    directory = root / 'addon_configs' / mount
    directory.mkdir(exist_ok=True)
    target = directory / 'coordinator_backup.json'
    if kind == 'file':
        target.write_bytes(b'fixture, no credentials')
    elif kind == 'directory':
        target.mkdir()
    paths = NativePaths(root)
    key = 'addon_configs/' + mount + '/coordinator_backup.json'
    with pytest.raises(InvalidPath, match='coordinator'):
        paths.validate_live_path(key, allow_missing_leaf=True)
    # The mount remains its actual canonical key, with no synthetic alias.
    assert paths.validate_live_path('addon_configs/' + mount).path == 'addon_configs/' + mount
    if kind == 'directory':
        entry, = paths.list_directories('addon_configs/' + mount)
        assert entry.path == key
        assert not entry.selectable
        with pytest.raises(InvalidPath, match='coordinator'):
            paths.list_directories(key)


@pytest.mark.parametrize('key', ['homeassistant/copied/coordinator_backup.old.json',
                              'addon_configs/actual_mount/coordinator_backup_v2.json/child'])
def test_coordinator_backup_known_component_refused_without_slug(fixture, key):
    root, _ = fixture
    with pytest.raises(InvalidPath, match='coordinator'):
        NativePaths(root).validate_live_path(key, allow_missing_leaf=True)


def test_native_ssh_environment_is_per_call_and_ambient_agents_are_removed(fixture,monkeypatch):
    from native_auth import NativeSSHCommand
    root,repo=fixture
    for name in ('SSH_AUTH_SOCK','SSH_AGENT_PID','SSH_ASKPASS','SSH_ASKPASS_REQUIRE','GIT_SSH','GIT_SSH_COMMAND'):
        monkeypatch.setenv(name,'poison')
    original=native_git.subprocess.Popen
    seen=[]
    def capture(*args,**kwargs):
        seen.append(dict(kwargs['env']))
        return original(*args,**kwargs)
    with mock.patch.object(native_git.subprocess,'Popen',capture):
        repo._raw(('--version',),framed=False,ssh_auth=NativeSSHCommand(('/usr/bin/ssh','-F','/dev/null')))
        repo._raw(('--version',),framed=False)
    assert seen[0]['GIT_SSH_COMMAND']=='/usr/bin/ssh -F /dev/null'
    assert seen[0]['GIT_SSH_VARIANT']=='ssh'
    assert 'GIT_SSH_COMMAND' not in seen[1] and 'GIT_SSH_VARIANT' not in seen[1]
    assert all(not key.startswith('SSH_') for env in seen for key in env)
    assert seen[0].get('HOME')==os.environ.get('HOME')


@pytest.mark.parametrize('remote_form', ['ssh://git@fixture.invalid:2222/owned/repo.git', 'git@fixture.invalid:/owned/repo.git'])
@pytest.mark.parametrize('variant', [
    'original', 'redacted', 'remote_rejected', 'banner', 'extra_ref',
    'wrong_candidate', 'wrong_ref', 'wrong_destination', 'truncated',
    'bad_exit', 'cleanup_original', 'cleanup_redacted', 'https_redacted',
])
def test_ssh_lease_porcelain_redaction_keeps_exact_local_failure_proof(variant, remote_form):
    g = NativeGit()
    source, commit = 'a' * 40, 'b' * 40
    remote = remote_form
    destination = remote if variant in {'original', 'cleanup_original'} else remote.replace('git@', '')
    transport = 'ssh'
    if variant == 'https_redacted':
        remote = 'https://git@fixture.invalid/owned/repo.git'
        destination = 'https://fixture.invalid/owned/repo.git'
        transport = 'https'
    output = ('To ' + destination + '\n!\t' + commit + ':refs/heads/main\t[rejected] (stale info)\nDone\n').encode()
    if variant == 'remote_rejected': output = output.replace(b'[rejected]', b'[remote rejected]')
    if variant == 'banner': output = b'untrusted banner\n' + output
    if variant == 'extra_ref': output += b'!\tother:refs/heads/other\t[rejected] (stale info)\n'
    if variant == 'wrong_candidate': output = output.replace(commit.encode(), source.encode())
    if variant == 'wrong_ref': output = output.replace(b'refs/heads/main', b'refs/heads/other')
    if variant == 'wrong_destination': output = output.replace(b'fixture.invalid', b'foreign.invalid')
    if variant == 'truncated': output = output[:-1]
    failure = GitFailure('Git command failed', b'local stderr', output, 2 if variant == 'bad_exit' else 1)
    if variant.startswith('cleanup_'): failure.cleanup_unverified = True
    def raw(args, **kwargs):
        if 'rev-list' in args: return (commit + ' ' + source + '\n').encode()
        if 'merge-base' in args: return b''
        raise failure
    with mock.patch.object(g, '_publication_protocol', return_value=()), mock.patch.object(g, '_raw', raw):
        with pytest.raises(GitFailure) as caught:
            g.publish_child(remote, 'main', source, commit, transport)
    assert isinstance(caught.value, native_git.PublicationLeaseRejected) == (variant in {'original', 'redacted'})
    if variant not in {'original', 'redacted'}:
        assert caught.value is failure  # retain original process uncertainty


@pytest.mark.parametrize('command,framed,extra', [
    (('version',),True,{}),
    (('apply','--unsafe-paths','--binary','-'),True,{}),
    (('diff','--binary','--','homeassistant/a'),True,{}),
    (('apply','--binary','-'),False,{}),
])
def test_patch_allowance_rejects_unqualified_commands(fixture,command,framed,extra):
    _,repo=fixture
    with mock.patch.object(subprocess,'Popen',side_effect=AssertionError('must reject before spawn')):
        with pytest.raises(GitFailure,match='Trusted bounded patch'):
            repo._raw(command,framed=framed,patch_io_limit=native_git.PATCH_LIMIT,**extra)


@pytest.mark.parametrize('limit',[True,0,-1,native_git.PATCH_STREAM_LIMIT+1])
def test_patch_allowance_rejects_invalid_limit(fixture,limit):
    _,repo=fixture
    with pytest.raises(GitFailure,match='Trusted bounded patch'):
        repo._raw(('apply','--check','--binary','-'),input_bytes=b'',patch_io_limit=limit)


def test_patch_allowance_inclusive_input_and_separate_stream_limits(fixture,monkeypatch):
    _,repo=fixture
    original=subprocess.Popen;children=[]
    def spawn(*args,**kwargs):
        child=original([sys.executable,'-c','import sys;sys.stdout.buffer.write(sys.stdin.buffer.read())'],**kwargs)
        children.append(child);return child
    monkeypatch.setattr(subprocess,'Popen',spawn)
    patch=b'x'*native_git.PATCH_LIMIT
    with pytest.raises(GitFailure,match='output limit'):
        repo._raw(('apply','--check','--binary','-'),input_bytes=patch,patch_io_limit=native_git.PATCH_LIMIT)
    assert children[-1].poll() is not None
    with pytest.raises(GitFailure,match=str(native_git.PATCH_LIMIT)):
        repo._raw(('apply','--check','--binary','-'),input_bytes=patch+b'x',patch_io_limit=native_git.PATCH_LIMIT)
    with pytest.raises(GitFailure,match=str(repo.output_limit)):
        repo._raw(('version',),input_bytes=patch)


@pytest.mark.parametrize('overrun,stream',[(False,1),(True,1),(True,2)])
def test_patch_stdout_inclusive_bound_and_stderr_stays_small(fixture,monkeypatch,overrun,stream):
    _,repo=fixture;original=subprocess.Popen;children=[]
    count=(native_git.PATCH_LIMIT if stream==1 else repo.output_limit)+(1 if overrun else 0)
    def spawn(*args,**kwargs):
        child=original([sys.executable,'-c',f'import os;os.write({stream},b"x"*{count})'],**kwargs)
        children.append(child);return child
    monkeypatch.setattr(subprocess,'Popen',spawn)
    command=('diff',)+native_git.PATCH_DIFF_OPTIONS+('a'*40,'--','homeassistant/a')
    if overrun:
        with pytest.raises(native_git.GitOutputLimit,match=str(native_git.PATCH_LIMIT if stream==1 else repo.output_limit)):
            repo._raw(command,patch_io_limit=native_git.PATCH_LIMIT)
    else:assert len(repo._raw(command,patch_io_limit=native_git.PATCH_LIMIT))==native_git.PATCH_LIMIT
    assert children[0].poll() is not None and children[0].stdout.closed and children[0].stderr.closed
