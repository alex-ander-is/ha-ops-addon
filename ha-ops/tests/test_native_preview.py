"""Disposable Git display-reader proofs; no current App qualification."""
import os
from pathlib import Path
import sys
from unittest import mock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from native_git import GitFailure, NativeGit
from native_paths import InvalidPath
import native_preview
from native_preview import NativePreview, PreviewFailure


@pytest.fixture
def fixture(tmp_path):
    root = tmp_path / 'live'
    (root / 'homeassistant' / 'nested').mkdir(parents=True)
    (root / 'homeassistant' / 'configuration.yaml').write_bytes(b'original\n')
    (root / 'homeassistant' / 'nested' / 'deleted.yaml').write_bytes(b'delete me\n')
    (root / 'homeassistant' / 'tracked-binary').write_bytes(b'\0old binary')
    repo = NativeGit(root, tmp_path / 'data' / 'repository.git')
    repo.initialize()
    repo._raw(('add', '--', 'homeassistant'))
    tree = repo._raw(('write-tree',)).strip().decode()
    source = repo._raw(('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
                        'commit-tree', tree, '-m', 'Source')).strip().decode()
    repo._raw(('update-ref', 'refs/heads/main', source))
    return root, repo, source, NativePreview(repo)


def snapshot(root):
    return {os.fsencode(path.relative_to(root)): (path.read_bytes(), path.stat().st_mode,
            path.stat().st_mtime_ns, path.stat().st_ino)
            for path in root.rglob('*') if path.is_file()}


def test_empty_is_fully_inert():
    git = mock.Mock()
    assert NativePreview(git).read('unused', []).patches == ()
    assert git.mock_calls == []


def test_modified_deleted_new_binary_and_no_writes(fixture):
    root, repo, source, reader = fixture
    (root / 'homeassistant' / 'configuration.yaml').write_bytes(b'changed\n')
    (root / 'homeassistant' / 'nested' / 'deleted.yaml').unlink()
    (root / 'homeassistant' / 'nested').rmdir()
    (root / 'homeassistant' / 'new.yaml').write_bytes(b'new\n')
    (root / 'homeassistant' / 'binary').write_bytes(b'\0binary\xff')
    (root / 'homeassistant' / 'tracked-binary').write_bytes(b'\0changed binary\xff')
    paths = ['homeassistant/configuration.yaml', 'homeassistant/nested/deleted.yaml',
             'homeassistant/new.yaml', 'homeassistant/binary', 'homeassistant/tracked-binary']
    before = snapshot(root), snapshot(repo.git_dir)
    result = reader.read(source, paths + paths)
    assert result.source == source
    assert result.paths == tuple(sorted(os.fsencode(p) for p in paths))
    patches = {item.path: item.patch for item in result.patches}
    assert b'-original\n+changed\n' in patches[b'homeassistant/configuration.yaml']
    assert b'deleted file mode' in patches[b'homeassistant/nested/deleted.yaml']
    assert b'diff --git a/homeassistant/new.yaml b/homeassistant/new.yaml\n' in patches[b'homeassistant/new.yaml']
    assert b'diff --git a/homeassistant/binary b/homeassistant/binary\n' in patches[b'homeassistant/binary']
    assert b'GIT binary patch' in patches[b'homeassistant/binary']
    assert b'GIT binary patch' in patches[b'homeassistant/tracked-binary']
    assert (snapshot(root), snapshot(repo.git_dir)) == before
    # The raw Git result is usable against the pinned source in isolation.
    repo._raw(('read-tree', source))
    check = root.parent / 'apply-check'
    check.mkdir()
    repo._raw(('--work-tree=' + str(check), 'checkout-index', '--all', '--prefix=' + str(check) + '/'))
    import subprocess
    patch = b''.join(item.patch for item in result.patches)
    subprocess.run(['git', '-C', str(check), 'apply', '--check', '--binary', '-'],
                   input=patch, check=True, capture_output=True)


@pytest.mark.parametrize('source', ['HEAD', 'a' * 39, 'A' * 40, '--all', 'a' * 41])
def test_only_full_pinned_commit(fixture, source):
    _, _, _, reader = fixture
    with pytest.raises(PreviewFailure, match='SHA-1'):
        reader.read(source, ['homeassistant/configuration.yaml'])


def test_blob_is_not_a_source_commit(fixture):
    _, repo, source, reader = fixture
    blob = repo._raw(('rev-parse', source + ':homeassistant/configuration.yaml')).strip().decode()
    with pytest.raises(PreviewFailure, match='commit'):
        reader.read(blob, ['homeassistant/configuration.yaml'])


@pytest.mark.parametrize('action', ['remove-index', 'empty-index', 'remove-entry', 'divergent', 'mode',
                                    'assume', 'skip', 'both', 'unmerged'])
def test_index_preparation_refuses_unsafe_selected_state(fixture, action):
    root, repo, source, reader = fixture
    path = 'homeassistant/configuration.yaml'
    if action == 'remove-index':
        (repo.git_dir / 'index').unlink()
    elif action == 'empty-index':
        repo._raw(('read-tree', '--empty'))
    elif action == 'remove-entry':
        repo._raw(('update-index', '--force-remove', '--', path))
    elif action == 'divergent':
        (root / path).write_bytes(b'staged difference\n')
        repo._raw(('add', '--', path))
    elif action == 'mode':
        repo._raw(('update-index', '--chmod=+x', '--', path))
    elif action in ('assume', 'skip', 'both'):
        if action in ('assume', 'both'):
            repo._raw(('update-index', '--assume-unchanged', '--', path))
        if action in ('skip', 'both'):
            repo._raw(('update-index', '--skip-worktree', '--', path))
    else:
        # A real unmerged index, built through Git's own merge machinery.
        base = repo._raw(('rev-parse', source + ':homeassistant/configuration.yaml')).strip().decode()
        repo._raw(('update-index', '--force-remove', '--', path))
        import subprocess
        subprocess.run(repo._argv(('update-index', '--index-info')), input=(
            '100644 ' + base + ' 1\t' + path + '\n100644 ' + base + ' 2\t' + path + '\n').encode(),
            env=repo._environment(), check=True, capture_output=True)
    (root / path).write_bytes(b'live difference\n')
    before = snapshot(root), snapshot(repo.git_dir)
    with pytest.raises(PreviewFailure, match='preparation required'):
        reader.read(source, [path])
    assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('state', ['skip', 'divergent', 'unmerged'])
def test_unrelated_index_state_and_branch_movement_do_not_change_scope(fixture, state):
    root, repo, source, reader = fixture
    unrelated = 'homeassistant/nested/deleted.yaml'
    if state == 'skip':
        repo._raw(('update-index', '--skip-worktree', '--', unrelated))
    elif state == 'divergent':
        (root / unrelated).write_bytes(b'unrelated staged\n')
        repo._raw(('add', '--', unrelated))
    else:
        import subprocess
        oid = repo._raw(('rev-parse', source + ':' + unrelated)).strip().decode()
        repo._raw(('update-index', '--force-remove', '--', unrelated))
        subprocess.run(repo._argv(('update-index', '--index-info')), input=(
            '100644 ' + oid + ' 1\t' + unrelated + '\n100644 ' + oid + ' 2\t' + unrelated + '\n').encode(),
            env=repo._environment(), check=True, capture_output=True)
    repo._raw(('update-ref', '-d', 'refs/heads/main'))
    (root / 'homeassistant' / 'configuration.yaml').write_bytes(b'exact\n')
    patch = reader.read(source, ['homeassistant/configuration.yaml']).patches[0].patch
    assert b'+exact' in patch and b'deleted.yaml' not in patch


def test_source_absent_index_present_refused_and_absent_both_is_empty(fixture):
    root, repo, source, reader = fixture
    assert reader.read(source, ['homeassistant/missing']).patches[0].patch == b''
    (root / 'homeassistant' / 'new').write_bytes(b'new\n')
    repo._raw(('add', '--', 'homeassistant/new'))
    with pytest.raises(PreviewFailure, match='preparation'):
        reader.read(source, ['homeassistant/new'])


@pytest.mark.parametrize('path', ['homeassistant/secrets.yaml', 'docs/a', 'addons/old/a',
                                 'homeassistant/.ha-ops-recovery/a', 'homeassistant/.ssh/key',
                                 'homeassistant/../a', 'homeassistant/a\nb', 'homeassistant/a\x00b'])
def test_refused_before_git(fixture, path):
    _, repo, source, reader = fixture
    with mock.patch.object(repo, '_raw', side_effect=AssertionError('Git called')):
        with pytest.raises(InvalidPath):
            reader.read(source, [path])


@pytest.mark.parametrize('kind', ['leaf-link', 'parent-link', 'root-link', 'fifo', 'directory'])
def test_no_follow_or_special_paths(fixture, kind):
    root, repo, source, reader = fixture
    path = root / 'homeassistant' / 'configuration.yaml'
    if kind == 'leaf-link':
        path.unlink()
        path.symlink_to('nested/deleted.yaml')
    elif kind == 'parent-link':
        (root / 'homeassistant').rename(root / 'real')
        (root / 'homeassistant').symlink_to('real', target_is_directory=True)
    elif kind == 'root-link':
        root.rename(root.parent / 'real')
        root.symlink_to('real', target_is_directory=True)
    elif kind == 'fifo':
        path.unlink()
        os.mkfifo(path)
    else:
        path.unlink()
        path.mkdir()
    with pytest.raises(PreviewFailure):
        reader.read(source, ['homeassistant/configuration.yaml'])


@pytest.mark.parametrize('name', ['a b\tcafé', ':(glob)*', '--option', 'literal[?]*'])
def test_new_unusual_names_are_literal(fixture, name):
    root, _, source, reader = fixture
    path = 'homeassistant/' + name
    (root / path).write_bytes(b'literal-only\n')
    (root / 'homeassistant' / 'adjacent').write_bytes(b'NEVER EMIT\n')
    patch = reader.read(source, [path]).patches[0].patch
    assert b'+literal-only' in patch and b'NEVER EMIT' not in patch


def test_observed_replacement_withholds_all_results(fixture):
    root, repo, source, reader = fixture
    real = repo._raw
    def replacing(command, **kwargs):
        result = real(command, **kwargs)
        if command[0] == 'diff':
            path = root / 'homeassistant' / 'configuration.yaml'
            path.unlink()
            path.symlink_to('nested/deleted.yaml')
        return result
    with mock.patch.object(repo, '_raw', side_effect=replacing):
        with pytest.raises(PreviewFailure):
            reader.read(source, ['homeassistant/configuration.yaml', 'homeassistant/nested/deleted.yaml'])


def test_unrelated_sibling_creation_does_not_invalidate_parent(fixture):
    root, repo, source, reader = fixture
    real = repo._raw
    def adding(command, **kwargs):
        result = real(command, **kwargs)
        if command[0] == 'diff':
            (root / 'homeassistant' / 'unrelated').write_bytes(b'not selected\n')
        return result
    with mock.patch.object(repo, '_raw', side_effect=adding):
        assert reader.read(source, ['homeassistant/configuration.yaml']).patches[0].patch == b''


def test_later_command_failure_never_returns_partial_result(fixture):
    _, repo, source, reader = fixture
    real = repo._raw
    def failing(command, **kwargs):
        if command[0] == 'diff' and command[-1].endswith('deleted.yaml'):
            raise GitFailure('injected second path failure')
        return real(command, **kwargs)
    with mock.patch.object(repo, '_raw', side_effect=failing):
        with pytest.raises(GitFailure):
            reader.read(source, ['homeassistant/configuration.yaml', 'homeassistant/nested/deleted.yaml'])


def test_output_limit_withholds_result(fixture):
    root, _, source, reader = fixture
    path = 'homeassistant/configuration.yaml'
    line = b'x' * 79 + b'\n'
    (root / path).write_bytes(line * (native_preview.PATCH_LIMIT // len(line) + 1))
    with pytest.raises(native_preview.PreviewFailure, match='File is too large'):
        reader.read(source, [path])


def test_source_directory_refused_even_when_live_missing(fixture):
    root, _, source, reader = fixture
    (root / 'homeassistant' / 'nested' / 'deleted.yaml').unlink()
    (root / 'homeassistant' / 'nested').rmdir()
    with pytest.raises(PreviewFailure, match='regular blob'):
        reader.read(source, ['homeassistant/nested'])


def test_surrogate_path_is_reversible_in_nul_git_framing(fixture):
    _, repo, source, reader = fixture
    path = b'homeassistant/non-utf8-\xff'
    oid = b'a' * 40
    calls = []
    def raw(command, **kwargs):
        calls.append(command)
        if command[0] == 'cat-file':
            return b'4\n' if command[1] == '-s' else b'commit\n'
        if command[0] == 'ls-tree':
            return b'100644 blob ' + oid + b'\t' + path + b'\0'
        if command[0] == 'ls-files':
            return b'H 100644 ' + oid + b' 0\t' + path + b'\0'
        return b'raw binary patch\x00\xff'
    # The host filesystem cannot create this POSIX name; exercise exact framing
    # with observed metadata injected, matching the existing native path proofs.
    with mock.patch.object(repo, '_raw', side_effect=raw), mock.patch.object(repo, '_validate_metadata'), \
            mock.patch.object(native_preview, '_observe', return_value=(((1,2,0o100644,1,1,4,1,1),), True)):
        result = reader.read(source, [path])
    assert result.paths == (path,) and result.patches[0].patch == b'raw binary patch\x00\xff'
    assert all(os.fsencode(command[-1]) == path for command in calls if command[0] in ('ls-tree', 'ls-files', 'diff'))


def test_external_and_presentation_environment_cannot_change_raw_patch(fixture, monkeypatch, tmp_path):
    root, repo, source, reader = fixture
    marker = tmp_path / 'executed'
    config = tmp_path / 'hostile-config'
    config.write_text('[diff]\n external = touch ' + str(marker) + '\n noprefix = true\n mnemonicPrefix = true\n colorMoved = default\n')
    monkeypatch.setenv('GIT_CONFIG_GLOBAL', str(config))
    monkeypatch.setenv('GIT_EXTERNAL_DIFF', 'touch ' + str(marker))
    monkeypatch.setenv('GIT_DIFF_OPTS', '--stat')
    (root / 'homeassistant' / 'configuration.yaml').write_bytes(b'new value\n')
    patch = reader.read(source, ['homeassistant/configuration.yaml']).patches[0].patch
    assert patch.startswith(b'diff --git a/homeassistant/configuration.yaml b/homeassistant/configuration.yaml\n')
    assert b'+new value' in patch and not marker.exists()


@pytest.mark.parametrize('filemode', ['true', 'false'])
def test_git_filemode_policy_is_respected(fixture, filemode):
    root, repo, source, reader = fixture
    repo._raw(('config', '--file', str(repo.git_dir / 'config'), 'core.filemode', filemode), framed=False)
    (root / 'homeassistant' / 'configuration.yaml').chmod(0o755)
    patch = reader.read(source, ['homeassistant/configuration.yaml']).patches[0].patch
    assert (b'new mode 100755' in patch) == (filemode == 'true')


@pytest.mark.parametrize('mode', ['120000', '160000'])
def test_source_symlink_and_gitlink_refused(fixture, mode):
    _, repo, source, reader = fixture
    path = 'homeassistant/configuration.yaml'
    oid = source if mode == '160000' else repo._raw(('rev-parse', source + ':' + path)).strip().decode()
    repo._raw(('update-index', '--cacheinfo', mode + ',' + oid + ',' + path))
    tree = repo._raw(('write-tree',)).strip().decode()
    unsupported = repo._raw(('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
                             'commit-tree', tree, '-m', 'Unsupported source')).strip().decode()
    with pytest.raises(PreviewFailure, match='regular blob'):
        reader.read(unsupported, [path])


def test_new_empty_file_has_native_git_addition(fixture):
    root, _, source, reader = fixture
    (root / 'homeassistant' / 'empty').touch()
    patch = reader.read(source, ['homeassistant/empty']).patches[0].patch
    assert b'new file mode' in patch and b'a/homeassistant/empty b/homeassistant/empty' in patch


def test_aggregate_patch_limit_withholds_result(fixture):
    root, repo, source, reader = fixture
    original = repo._raw
    def output(command, *args, **kwargs):
        if 'diff' in command:
            return b'x' * (5 * 1024 * 1024)
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',output), mock.patch.object(native_preview,'PATCH_STREAM_LIMIT',8*1024*1024):
        with pytest.raises(PreviewFailure,match='Aggregate'):
            reader.read(source,['homeassistant/configuration.yaml','homeassistant/tracked-binary'])


def source_bytes(repo, path, content):
    (repo.root / path).write_bytes(content)
    repo._raw(('add','--',path))
    tree=repo._raw(('write-tree',)).strip().decode()
    return repo._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-m','Intraline source')).strip().decode()


def test_summary_ignores_repeated_stat_only_text_and_binary_rewrites_without_writes(fixture):
    root, repo, source, reader = fixture
    paths = ['homeassistant/configuration.yaml', 'homeassistant/tracked-binary']
    contents = {path: (root / path).read_bytes() for path in paths}
    index_time = (repo.git_dir / 'index').stat().st_mtime_ns
    for cycle in range(3):
        for path in paths:
            target = root / path
            target.write_bytes(contents[path])
            # Keep mtime distinctly older than the index, avoiding Git's racy
            # timestamp shortcut that can otherwise hide the false candidate.
            stamp = index_time - (cycle + 10) * 1_000_000_000
            os.utime(target, ns=(stamp, stamp))
            assert repo._raw(('diff', '--name-only', '-z', source, '--', path)) == os.fsencode(path) + b'\0'
        before = snapshot(root), snapshot(repo.git_dir)
        for reverse in (False, True):
            rows = reader.read(source, paths, summary=True, reverse=reverse).patches
            assert all(not row.changed and row.patch == b'' for row in rows)
        assert all(not row.patch for row in reader.read(source, paths).patches)
        assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('old,new', [
    (b'old\n', b'new\n'), (b'\0old', b'\0new'),
    (b'old\n', None), (b'', None), (None, b'new\n'), (None, b''),
    (None, b'\0new'), (b'\0old', None),
])
def test_summary_keeps_real_content_binary_and_empty_file_changes(fixture, old, new):
    root, repo, source, reader = fixture
    path = 'homeassistant/:(glob)* [literal]\tcafé.yaml'
    if old is not None:
        source = source_bytes(repo, path, old)
    if new is None:
        (root / path).unlink()
    else:
        (root / path).write_bytes(new)
    before = snapshot(root), snapshot(repo.git_dir)
    original, calls = repo._raw, []
    def observe(command, **kwargs):
        calls.append(command)
        return original(command, **kwargs)
    with mock.patch.object(repo, '_raw', side_effect=observe):
        for reverse in (False, True):
            row, = reader.read(source, [path], summary=True, reverse=reverse).patches
            assert row.changed and row.eligible and row.patch == b''
    diffs = [command for command in calls if command[0] == 'diff']
    assert all('--numstat' in command and '--binary' not in command and '--no-relative' in command for command in diffs)
    assert bool(diffs) == (old is not None)
    assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('filemode', ['true', 'false'])
@pytest.mark.parametrize('path', ['homeassistant/configuration.yaml', 'homeassistant/tracked-binary'])
def test_summary_respects_git_mode_policy_including_zero_line_statistics(fixture, filemode, path):
    root, repo, source, reader = fixture
    repo._raw(('config', '--file', str(repo.git_dir / 'config'), 'core.filemode', filemode), framed=False)
    (root / path).chmod(0o755)
    before = snapshot(root), snapshot(repo.git_dir)
    row, = reader.read(source, [path], summary=True).patches
    assert row.changed == (filemode == 'true')
    assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('content', [b'normalized\n', b'\0normalized\n'])
def test_summary_uses_git_crlf_normalization_without_refreshing_index(fixture, content):
    root, repo, _, reader = fixture
    (root / '.gitattributes').write_text('homeassistant/*.yaml -diff text eol=lf\n')
    repo._raw(('add', '--', '.gitattributes'))
    path = 'homeassistant/configuration.yaml'
    source = source_bytes(repo, path, content)
    live = content.replace(b'\n', b'\r\n')
    (root / path).write_bytes(live)
    stamp = (repo.git_dir / 'index').stat().st_mtime_ns - 10_000_000_000
    os.utime(root / path, ns=(stamp, stamp))
    before = snapshot(root), snapshot(repo.git_dir)
    row, = reader.read(source, [path], summary=True).patches
    assert not row.changed
    assert reader.read(source, [path]).patches[0].patch == b''
    assert (root / path).read_bytes() == live
    assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('raw', [
    b'1\t1\thomeassistant/configuration.yaml',
    b'1\t1\thomeassistant/other.yaml\0',
    b'1\t1\thomeassistant/configuration.yaml\0\0',
    b'1\t1\thomeassistant/configuration.yaml\0' * 2,
    b'-\t1\thomeassistant/configuration.yaml\0',
    b'1\t-\thomeassistant/configuration.yaml\0',
    b'\t1\thomeassistant/configuration.yaml\0',
    b'+1\t1\thomeassistant/configuration.yaml\0',
    b'1\t1\t\0old\0homeassistant/configuration.yaml\0',
    b'homeassistant/configuration.yaml\0',
])
def test_summary_refuses_malformed_statistics_or_foreign_identity(fixture, raw):
    root, repo, source, reader = fixture
    before = snapshot(root), snapshot(repo.git_dir)
    original = repo._raw
    def malformed(command, **kwargs):
        return raw if command[:2] == ('diff', '--numstat') else original(command, **kwargs)
    with mock.patch.object(repo, '_raw', side_effect=malformed), pytest.raises(PreviewFailure):
        reader.read(source, ['homeassistant/configuration.yaml'], summary=True)
    assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('bad', ['oid', 'oid-newline', 'foreign', 'duplicate', 'mode',
                                 'source-mode', 'source-oid', 'status', 'truncated'])
def test_summary_binary_identity_and_mode_framing_fail_closed(fixture, bad):
    root, repo, source, reader = fixture
    path = 'homeassistant/tracked-binary'
    entry = reader._source_entry(source, os.fsencode(path))
    valid = b':100644 100644 ' + entry[1] + b' ' + b'0' * 40 + b' M\0' + os.fsencode(path) + b'\0'
    malformed = {
        'foreign': valid.replace(os.fsencode(path), b'homeassistant/foreign'),
        'duplicate': valid + valid, 'mode': valid.replace(b' 100644 ', b' 120000 ', 1),
        'source-mode': valid.replace(b':100644', b':100755'),
        'source-oid': valid.replace(entry[1], b'f' * 40),
        'status': valid.replace(b' M\0', b' D\0'), 'truncated': valid[:-1],
    }
    original = repo._raw
    def broken(command, **kwargs):
        if 'hash-object' in command:
            assert command == ('-C', str(root), 'hash-object', '--path=' + path, '--', str(root / path))
            return b'not-an-oid\n' if bad == 'oid' else entry[1] if bad == 'oid-newline' else entry[1] + b'\n'
        if command[:2] == ('diff', '--raw'):
            return malformed[bad]
        return original(command, **kwargs)
    # Force the non-racy binary stat-only candidate to enter both fallback reads.
    stamp = (repo.git_dir / 'index').stat().st_mtime_ns - 10_000_000_000
    os.utime(root / path, ns=(stamp, stamp))
    before = snapshot(root), snapshot(repo.git_dir)
    with mock.patch.object(repo, '_raw', side_effect=broken), pytest.raises(PreviewFailure):
        reader.read(source, [path], summary=True)
    assert (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('phase', ['hash-object', 'raw'])
def test_summary_binary_query_failure_cannot_suppress_changed_status(fixture, phase):
    root, repo, source, reader = fixture
    path = 'homeassistant/tracked-binary'
    stamp = (repo.git_dir / 'index').stat().st_mtime_ns - 10_000_000_000
    os.utime(root / path, ns=(stamp, stamp))
    before = snapshot(root), snapshot(repo.git_dir)
    original = repo._raw
    def failed(command, **kwargs):
        if phase == 'hash-object' and 'hash-object' in command or phase == 'raw' and command[:2] == ('diff', '--raw'):
            raise GitFailure('Synthetic bounded binary observation failure')
        return original(command, **kwargs)
    with mock.patch.object(repo, '_raw', side_effect=failed), pytest.raises(GitFailure, match='bounded binary'):
        reader.read(source, [path], summary=True)
    assert (snapshot(root), snapshot(repo.git_dir)) == before


def test_summary_binary_hashing_keeps_external_filters_disabled(fixture, monkeypatch, tmp_path):
    root, repo, source, reader = fixture
    path = 'homeassistant/tracked-binary'
    marker = tmp_path / 'external-filter-ran'
    hostile = tmp_path / 'global-config'
    hostile.write_text('[filter "unsafe"]\n clean = touch ' + str(marker) + '\n[diff]\n external = touch ' + str(marker) + '\n')
    monkeypatch.setenv('GIT_CONFIG_GLOBAL', str(hostile))
    monkeypatch.setenv('GIT_EXTERNAL_DIFF', 'touch ' + str(marker))
    (root / '.gitattributes').write_text('homeassistant/tracked-binary filter=unsafe -diff\n')
    stamp = (repo.git_dir / 'index').stat().st_mtime_ns - 10_000_000_000
    os.utime(root / path, ns=(stamp, stamp))
    before = snapshot(root), snapshot(repo.git_dir)
    assert not reader.read(source, [path], summary=True).patches[0].changed
    assert not marker.exists() and (snapshot(root), snapshot(repo.git_dir)) == before
    repo._raw(('config', '--file', str(repo.git_dir / 'config'), 'filter.unsafe.clean',
               'touch ' + str(marker)), framed=False)
    before = snapshot(root), snapshot(repo.git_dir)
    with pytest.raises(GitFailure):
        reader.read(source, [path], summary=True)
    assert not marker.exists() and (snapshot(root), snapshot(repo.git_dir)) == before


@pytest.mark.parametrize('change', ['live', 'index'])
@pytest.mark.parametrize('phase', ['numstat', 'hash-object', 'raw'])
def test_summary_withholds_results_when_eligible_inputs_change_during_statistics(fixture, change, phase):
    root, repo, source, reader = fixture
    original = repo._raw
    path = 'homeassistant/configuration.yaml' if phase == 'numstat' else 'homeassistant/tracked-binary'
    stamp = (repo.git_dir / 'index').stat().st_mtime_ns - 10_000_000_000
    os.utime(root / path, ns=(stamp, stamp))
    mutated = []
    def racing(command, **kwargs):
        result = original(command, **kwargs)
        if (phase == 'hash-object' and 'hash-object' in command
                or phase != 'hash-object' and command[:2] == ('diff', '--' + phase)):
            mutated.append(True)
            if change == 'live':
                (root / path).write_bytes(b'changed during observation\n')
            else:
                original(('update-index', '--skip-worktree', '--', path))
        return result
    with mock.patch.object(repo, '_raw', side_effect=racing), pytest.raises(PreviewFailure):
        reader.read(source, [path], summary=True)
    assert mutated


@pytest.mark.parametrize('old,new', [
    (b'alpha 10 middle omega 30\n',b'beta 20 middle delta 40\n'),
    (b'  indent\ttext\r\n',b'    indent text\r\n'),
    ('café 😀 漢字 é\n'.encode(),'cafè 😎 汉字 é\n'.encode()),
    (b'--- old ~ +++ Binary files fake\nGIT binary patch\n',b'--- new ~ +++ Binary files text\nGIT binary patch\n'),
    (b'line with newline\n',b'line with newline'),
    (b'line no newline',b'line no newline\n'),
    (b'old \xff bytes\n',b'new \xfe bytes\n'),
    (b'\0binary old',b'\0binary new'),
])
def test_git_intraline_raw_fidelity_and_honest_fallback(fixture,old,new):
    root,repo,_source,reader=fixture
    path='homeassistant/configuration.yaml'
    source=source_bytes(repo,path,old)
    (root/path).write_bytes(new)
    before=snapshot(root),snapshot(repo.git_dir)
    result=reader.read(source,[path]).patches[0]
    expected=repo._raw(('diff','--no-ext-diff','--no-textconv','--no-renames','--no-color','--binary','--full-index','--no-relative','--src-prefix=a/','--dst-prefix=b/',source,'--',path))
    assert result.patch==expected
    assert (snapshot(root),snapshot(repo.git_dir))==before
    presentation=result.intraline
    if b'\0' in old or b'\xff' in old or old.rstrip(b'\n')==new.rstrip(b'\n'):
        assert presentation['status']=='unavailable'
    else:
        assert presentation['status']=='available',presentation
        runs=[run for hunk in presentation['hunks'] for run in hunk['runs']]
        assert any(r['kind']=='added' for r in runs)
        assert any(r['kind']=='removed' for r in runs)
        assert '\ufffd' not in ''.join(r['text'] for r in runs)
        if b'middle' in old:
            assert len([r for r in runs if r['kind']=='added'])>=3
            assert any('middle' in r['text'] and r['kind']=='context' for r in runs)


def test_intraline_new_deleted_unchanged_and_mode_only(fixture):
    root,repo,source,reader=fixture
    (root/'homeassistant/new.yaml').write_text('new <script> literal\n')
    (root/'homeassistant/nested/deleted.yaml').unlink()
    (root/'homeassistant/configuration.yaml').chmod(0o755)
    result={p.path:p for p in reader.read(source,['homeassistant/new.yaml','homeassistant/nested/deleted.yaml','homeassistant/configuration.yaml','homeassistant/tracked-binary']).patches}
    assert result[b'homeassistant/new.yaml'].intraline['status']=='available'
    assert result[b'homeassistant/nested/deleted.yaml'].intraline['status']=='available'
    assert result[b'homeassistant/configuration.yaml'].intraline['status']=='unavailable'
    assert result[b'homeassistant/tracked-binary'].intraline['status']=='unchanged'


@pytest.mark.parametrize('content',[b'',b'@@ -1 +1 @@\n+missing headers\n~\n',b'diff --git a/a b/a\n@@ -1 +1 @@\n+truncated',b'diff --git a/a b/a\n@@ -1 +1 @@\n?invalid\n',b'diff --git a/a b/a\n@@ -1 +1 @@\n+\xff\n~\n'])
def test_porcelain_parser_refuses_malformed_without_guessed_fragments(content):
    assert native_preview.parse_porcelain(content)['status']=='unavailable'


def test_porcelain_markers_cr_and_run_bound():
    raw=b'diff --git a/a b/a\n@@ -1 +1 @@\n--- literal\n+++ literal\n ~\n+\t\r\n~\n'
    result=native_preview.parse_porcelain(raw)
    assert result['status']=='available'
    runs=result['hunks'][0]['runs']
    assert [r['text'] for r in runs]==['-- literal','++ literal','~','\t\r','\n']
    with mock.patch.object(native_preview,'MAX_PRESENTATION_RUNS',1):
        with pytest.raises(PreviewFailure,match='run limit'):
            native_preview.parse_porcelain(raw)


def test_second_read_failure_and_race_withhold_entire_preview(fixture):
    root,repo,source,reader=fixture
    path='homeassistant/configuration.yaml'
    (root/path).write_text('changed\n')
    original=repo._raw
    def fail(command,*args,**kwargs):
        if '--word-diff=porcelain' in command:
            raise GitFailure('Presentation timed out')
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',fail):
        with pytest.raises(GitFailure,match='timed out'):
            reader.read(source,[path])
    def mutate(command,*args,**kwargs):
        result=original(command,*args,**kwargs)
        if '--word-diff=porcelain' in command:
            (root/path).write_text('swapped after both reads\n')
        return result
    with mock.patch.object(repo,'_raw',mutate):
        with pytest.raises(PreviewFailure,match='changed during'):
            reader.read(source,[path])


def test_large_aggregate_never_requests_optional_word_diff(fixture):
    root,repo,source,reader=fixture
    original=repo._raw
    def large(command,*args,**kwargs):
        assert '--word-diff=porcelain' not in command
        if 'diff' in command:
            return b'x'*(768*1024)
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',large):
        result=reader.read(source,['homeassistant/configuration.yaml','homeassistant/nested/deleted.yaml','homeassistant/tracked-binary'])
    assert all(p.intraline['status']=='unavailable' for p in result.patches)


def test_index_change_during_word_read_is_refused(fixture):
    root,repo,source,reader=fixture
    path='homeassistant/configuration.yaml'
    (root/path).write_text('modified text\n')
    original=repo._raw
    def mutate(command,*args,**kwargs):
        output=original(command,*args,**kwargs)
        if '--word-diff=porcelain' in command:
            original(('update-index','--assume-unchanged','--',path))
        return output
    with mock.patch.object(repo,'_raw',mutate):
        with pytest.raises(PreviewFailure,match='preparation required'):
            reader.read(source,[path])


def test_unchanged_text_diff_never_auto_refreshes_ordinary_index(fixture):
    root,repo,source,reader=fixture
    path='homeassistant/configuration.yaml'
    # Same bytes with fresh stat data triggered Git diff.autoRefreshIndex's
    # default update-index side effect despite optional-lock suppression.
    (root/path).write_bytes(b'original\n')
    before=snapshot(root),snapshot(repo.git_dir)
    result=reader.read(source,[path]).patches[0]
    assert result.patch==b''
    assert (snapshot(root),snapshot(repo.git_dir))==before


@pytest.mark.parametrize('kind',['bytes','runs','stream'])
def test_optional_presentation_exhaustion_preserves_complete_raw(fixture,kind):
    root,repo,source,reader=fixture
    (root/'homeassistant/configuration.yaml').write_text('changed word\n')
    original=repo._raw;calls=[]
    def bounded(command,*args,**kwargs):
        if '--word-diff=porcelain' in command:
            calls.append(command)
            if kind=='stream':raise native_preview.GitOutputLimit('Git output limit exceeded')
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',bounded),mock.patch.object(native_preview,'MAX_PRESENTATION_BYTES',1 if kind=='bytes' else 1024*1024),mock.patch.object(native_preview,'MAX_PRESENTATION_RUNS',1 if kind=='runs' else 50000):
        result=reader.read(source,['homeassistant/configuration.yaml','homeassistant/nested/deleted.yaml'])
    assert calls and result.patches[0].patch and result.patches[0].intraline['status']=='unavailable'
    assert len(calls)==1


def test_optional_overrun_cannot_hide_unverified_cleanup(fixture):
    root,repo,source,reader=fixture
    (root/'homeassistant/configuration.yaml').write_text('changed\n')
    original=repo._raw
    def failed(command,*args,**kwargs):
        if '--word-diff=porcelain' in command:
            error=native_preview.GitOutputLimit('Git output limit exceeded');error.cleanup_unverified=True
            raise error
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',failed),pytest.raises(native_preview.GitOutputLimit):
        reader.read(source,['homeassistant/configuration.yaml'])


@pytest.mark.parametrize('kind',['stderr','timeout'])
def test_optional_display_never_hides_nonpresentation_failure(fixture,kind):
    root,repo,source,reader=fixture
    (root/'homeassistant/configuration.yaml').write_text('changed\n')
    original=repo._raw
    def failed(command,*args,**kwargs):
        if '--word-diff=porcelain' in command:
            if kind=='stderr':raise native_preview.GitOutputLimit('stderr overrun',stream='stderr')
            raise GitFailure('Git command timed out')
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',failed),pytest.raises(GitFailure):
        reader.read(source,['homeassistant/configuration.yaml'])


@pytest.mark.parametrize('budget',['bytes','runs'])
def test_many_small_files_share_optional_display_budgets(fixture,budget):
    root,repo,source,reader=fixture
    paths=['homeassistant/configuration.yaml','homeassistant/nested/deleted.yaml','homeassistant/new.yaml']
    for path in paths:(root/path).write_text('changed\n')
    original=repo._raw;calls=[]
    porcelain=b'diff --git a/a b/a\n@@ -1 +1 @@\n-old\n~\n+new\n~\n'
    def small(command,*args,**kwargs):
        if '--word-diff=porcelain' in command:
            calls.append(command);return porcelain
        return original(command,*args,**kwargs)
    with mock.patch.object(repo,'_raw',small),mock.patch.object(native_preview,'MAX_PRESENTATION_BYTES',len(porcelain)*2-1 if budget=='bytes' else 1024*1024),mock.patch.object(native_preview,'MAX_PRESENTATION_RUNS',7 if budget=='runs' else 50000):
        result=reader.read(source,paths)
    assert len(calls)==2
    assert [p.intraline['status'] for p in result.patches]==['available','unavailable','unavailable']
    assert all(p.patch for p in result.patches)
