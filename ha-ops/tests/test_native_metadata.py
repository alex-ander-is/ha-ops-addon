"""Bounded metadata observation and strict byte-preserving manifest proofs."""
import json
import os
from pathlib import Path
import stat
import sys
from unittest import mock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
import native_metadata as metadata
from native_metadata import InvalidMetadata, Manifest, Record, capture
from native_paths import NativePaths


@pytest.fixture
def live(tmp_path):
    # Resolve the macOS /var alias: no-follow traversal intentionally rejects it.
    root = tmp_path.resolve() / 'live'
    for path in ('homeassistant/a/one', 'homeassistant/a/two', 'homeassistant/sibling',
                 'addon_configs/actual-name/nested/config'):
        file = root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(b'unchanged')
    return root


def record(path=b'homeassistant/a', kind='file', uid=123, gid=456, mode=0o4755):
    return Record(path, kind, uid, gid, mode)


def manifest():
    return Manifest((record(b'homeassistant', 'directory'), record()))


def test_exact_capture_no_content_enumeration_process_or_writes(live):
    selected = ['homeassistant/a/two', 'addon_configs/actual-name/nested/config', 'homeassistant/a/one']
    before = {p: (p.read_bytes(), p.stat()) for p in live.rglob('*') if p.is_file()}
    real_open = os.open

    def directories_only(path, flags, *args, **kwargs):
        assert flags & os.O_DIRECTORY and flags & os.O_NOFOLLOW
        assert not flags & (os.O_CREAT | os.O_TRUNC | os.O_WRONLY | os.O_RDWR)
        return real_open(path, flags, *args, **kwargs)

    with mock.patch('os.open', side_effect=directories_only), \
            mock.patch('builtins.open', side_effect=AssertionError('Content/persistence')), \
            mock.patch('os.listdir', side_effect=AssertionError('Enumeration')), \
            mock.patch('os.scandir', side_effect=AssertionError('Enumeration')), \
            mock.patch('os.read', side_effect=AssertionError('Content read')), \
            mock.patch('os.chown', side_effect=AssertionError('Ownership write')), \
            mock.patch('os.chmod', side_effect=AssertionError('Permission write')), \
            mock.patch('subprocess.Popen', side_effect=AssertionError('Process/Git')):
        result = capture(NativePaths(live), selected)
        assert capture(live, reversed(selected)).encode() == result.encode()
    assert {r.path for r in result.entries} == {
        b'homeassistant', b'homeassistant/a', b'homeassistant/a/one', b'homeassistant/a/two',
        b'addon_configs/actual-name', b'addon_configs/actual-name/nested',
        b'addon_configs/actual-name/nested/config'}
    for entry in result.entries:
        info = (live / os.fsdecode(entry.path)).stat()
        assert (entry.uid, entry.gid, entry.mode) == (info.st_uid, info.st_gid, stat.S_IMODE(info.st_mode))
    assert Manifest.parse(result.encode()) == result
    for file, (contents, info) in before.items():
        assert file.read_bytes() == contents
        after = file.stat()
        assert (after.st_mode, after.st_uid, after.st_gid, after.st_mtime_ns) == (
            info.st_mode, info.st_uid, info.st_gid, info.st_mtime_ns)


def test_empty_is_inert():
    with mock.patch('native_metadata.directory_at', side_effect=AssertionError('Traversal')):
        assert capture('/missing', ()) == Manifest()
        assert Manifest.parse(b'{"entries":[]}').encode() == b'{\n  "entries": []\n}\n'


@pytest.mark.parametrize('mode', [0, 0o640, 0o1755, 0o2755, 0o4755, 0o7777])
def test_all_mode_bits_and_numeric_ownership_roundtrip(mode):
    value = Manifest((record(b'homeassistant', 'directory'), record(mode=mode)))
    assert Manifest.parse(value.encode()) == value
    raw = json.loads(value.encode())['entries'][1]
    assert raw['mode'] == format(mode, '04o') and raw['uid'] == 123 and raw['gid'] == 456


def test_repeated_capture_remeasures_current_attributes(live):
    file = live / 'homeassistant/a/one'
    file.chmod(0o640)
    first = capture(live, ['homeassistant/a/one'])
    file.chmod(0o755)
    second = capture(live, ['homeassistant/a/one'])
    assert first.entries[-1].mode == 0o640
    assert second.entries[-1].mode == 0o755
    # Inject numeric ownership/special bits without requiring privileged chown.
    original = metadata.os.stat
    info = file.stat()
    values = list(info)
    values[0], values[4], values[5] = stat.S_IFREG | 0o7777, 321, 654
    with mock.patch('native_metadata.os.stat', side_effect=lambda p, *a, **kw:
                    os.stat_result(values) if p == b'one' else original(p, *a, **kw)):
        observed = capture(live, ['homeassistant/a/one']).entries[-1]
    assert (observed.uid, observed.gid, observed.mode) == (321, 654, 0o7777)


@pytest.mark.parametrize('path', [b'homeassistant/\xff', 'homeassistant/žluťoučký'])
def test_path_bytes_roundtrip_and_order(path):
    value = Manifest((record(path), record(b'homeassistant', 'directory'), record(b'homeassistant/z')))
    assert Manifest.parse(value.encode()) == value
    assert value.encode().isascii()
    assert [r.path for r in value.entries] == sorted(r.path for r in value.entries)


def test_non_utf8_capture_stat_boundary(live):
    original = metadata.os.stat
    info = (live / 'homeassistant/a/one').stat()
    with mock.patch('native_metadata.os.stat', side_effect=lambda p, *a, **kw:
                    info if p == b'\xff' else original(p, *a, **kw)):
        value = capture(live, [b'homeassistant/a/\xff'])
    assert Manifest.parse(value.encode()) == value
    assert value.entries[-1].path == b'homeassistant/a/\xff'


@pytest.mark.parametrize('path', [
    b'', b'/homeassistant/a', b'homeassistant//a', b'homeassistant/../a', b'homeassistant/a\n',
    b'homeassistant/a\r', b'homeassistant/a\0', b'outside/a', b'addons/app/config',
    b'homeassistant/.git/config', b'homeassistant/secrets.yaml', b'homeassistant/.storage/auth',
    b'homeassistant/.ssh/key', b'homeassistant/.ha-ops-recovery-old/a',
    b'addon_configs/actual/coordinator_backup-copy.json', b'homeassistant', b'addon_configs',
    b'addon_configs/actual', 'homeassistant/\ud800'])
def test_unsafe_paths_fail_before_observation(path):
    with mock.patch('native_metadata.directory_at', side_effect=AssertionError('Traversal')):
        with pytest.raises(InvalidMetadata):
            capture('/unused', [path])
        with pytest.raises(InvalidMetadata):
            record(path)


@pytest.mark.parametrize('paths', [
    ['homeassistant/a', 'homeassistant/a'], ['homeassistant/a', 'homeassistant/a/file']])
def test_duplicate_and_parent_file_conflicts_fail_before_observation(paths):
    with mock.patch('native_metadata.directory_at', side_effect=AssertionError('Traversal')):
        with pytest.raises(InvalidMetadata):
            capture('/unused', paths)


@pytest.mark.parametrize('kind', ['missing', 'directory', 'symlink', 'fifo', 'socket'])
def test_unsafe_leaf_fails_entire_capture(live, kind, monkeypatch):
    leaf = live / 'homeassistant/a/zbad'
    if kind == 'directory':
        leaf.mkdir()
    elif kind == 'symlink':
        leaf.symlink_to(live / 'homeassistant/a/one')
    elif kind == 'fifo':
        os.mkfifo(leaf)
    elif kind == 'socket':
        # AF_UNIX fixture paths exceed macOS limits; inject observed socket kind.
        original = metadata.os.stat
        values = list((live / 'homeassistant/a/one').stat())
        values[0] = stat.S_IFSOCK | 0o600
        monkeypatch.setattr(metadata.os, 'stat', lambda p, *a, **kw:
                            os.stat_result(values) if p == b'zbad' else original(p, *a, **kw))
    with pytest.raises(InvalidMetadata):
        capture(live, ['homeassistant/a/one', 'homeassistant/a/zbad'])


@pytest.mark.parametrize('level', ['binding', 'managed', 'ancestor', 'container', 'addon'])
def test_symlink_routing_components_fail(live, tmp_path, level):
    if level == 'binding':
        link = tmp_path.resolve() / 'link'
        link.symlink_to(live, target_is_directory=True)
        binding, selected = link, 'homeassistant/a/one'
    else:
        relative = {'managed': 'homeassistant', 'ancestor': 'homeassistant/a',
                    'container': 'addon_configs', 'addon': 'addon_configs/actual-name'}[level]
        target = live / relative
        moved = target.with_name(target.name + '-moved')
        target.rename(moved)
        target.symlink_to(moved, target_is_directory=True)
        binding = live
        selected = 'homeassistant/a/one' if level in ('managed', 'ancestor') else 'addon_configs/actual-name/nested/config'
    with pytest.raises(InvalidMetadata):
        capture(binding, [selected])


@pytest.mark.parametrize('operation', ['open', 'stat', 'fstat'])
def test_os_errors_fail_entire_capture(live, operation):
    original = getattr(metadata.os, operation)
    calls = []

    def fail(*args, **kwargs):
        calls.append(args)
        if len(calls) == (2 if operation != 'open' else 15):
            raise PermissionError('Injected observation failure')
        return original(*args, **kwargs)

    with mock.patch('native_metadata.os.' + operation, side_effect=fail):
        with pytest.raises(InvalidMetadata):
            capture(live, ['homeassistant/a/one', 'homeassistant/a/two'])


@pytest.mark.parametrize('field,value', [
    ('uid', True), ('uid', -1), ('uid', 0xffffffff), ('uid', 2**40), ('uid', 1.0),
    ('gid', False), ('gid', -1), ('gid', 0xffffffff), ('gid', '1'),
    ('mode', True), ('mode', -1), ('mode', 0o10000), ('mode', '0644'), ('kind', 'symlink')])
def test_invalid_record_fields(field, value):
    values = dict(path=b'homeassistant/a', kind='file', uid=1, gid=2, mode=0o644)
    values[field] = value
    with pytest.raises(InvalidMetadata):
        Record(**values)


@pytest.mark.parametrize('entries', [
    [record()], [record(b'homeassistant', 'directory')],
    [record(b'homeassistant', 'directory'), record(), record()],
    [record(b'homeassistant', 'directory'), record(), record(b'homeassistant/extra', 'directory')],
    [record(b'homeassistant', 'directory'), record(), record(b'homeassistant/a/b')], [None]])
def test_invalid_closure(entries):
    with pytest.raises(InvalidMetadata):
        Manifest(entries)


@pytest.mark.parametrize('raw', [
    b'', b'{', b'[]', b'null', b'{"entries":[],"unknown":0}', b'{"entries":[],"entries":[]}',
    b'{"entries":{}}', b'{"entries":[null]}', b'\xff',
    b'{"entries":[{"path":"homeassistant/a","path":"homeassistant/b"}]}',
    '{"entries":[]}'.encode('utf-16'),
])
def test_invalid_json(raw):
    with pytest.raises(InvalidMetadata):
        Manifest.parse(raw)


@pytest.mark.parametrize('field,value', [('mode', '755'), ('mode', '0088'), ('mode', 644),
    ('mode', '10000'), ('uid', True), ('gid', -1), ('path', 'homeassistant/\ud800'),
    ('kind', 'special'), ('extra', 0)])
def test_json_record_validation_equals_direct_model(field, value):
    document = json.loads(manifest().encode())
    document['entries'][1][field] = value
    with pytest.raises(InvalidMetadata):
        Manifest.parse(json.dumps(document))


def test_frozen_records_and_no_production_caller():
    from dataclasses import FrozenInstanceError
    value = manifest()
    with pytest.raises(FrozenInstanceError):
        value.entries = ()
    with pytest.raises(FrozenInstanceError):
        value.entries[0].mode = 0
    for file in Path(metadata.__file__).parent.rglob('*.py'):
        if file.name=='selection_diagnostics.py':
            import ast
            tree=ast.parse(file.read_text())
            imports=[node for node in ast.walk(tree) if isinstance(node,ast.ImportFrom) and node.module=='native_metadata']
            assert len(imports)==1 and [(item.name,item.asname) for item in imports[0].names]==[('InvalidMetadata',None)]
            assert not any(isinstance(node,ast.Import) and any(item.name=='native_metadata' for item in node.names) for node in ast.walk(tree))
            assert not any(isinstance(node,ast.Name) and node.id in {'capture','Manifest','native_metadata'} for node in ast.walk(tree))
            continue
        if file.name not in {'native_metadata.py', 'native_workflow.py', 'native_save.py', 'native_history.py'}:
            assert 'import native_metadata' not in file.read_text()
            assert 'from native_metadata import' not in file.read_text()
