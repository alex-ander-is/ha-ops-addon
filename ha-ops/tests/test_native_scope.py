"""Disposable scope configuration and live-candidate safety proofs."""
import json
import os
from pathlib import Path
import stat
import subprocess
import sys
from unittest import mock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
import native_scope
from native_scope import InvalidSelection, LiveCandidates, NativeScope, Selection


@pytest.fixture
def scope(tmp_path):
    live = tmp_path / 'live'
    (live / 'homeassistant' / 'a').mkdir(parents=True)
    (live / 'homeassistant' / 'a' / 'config.yaml').write_bytes(b'live')
    return NativeScope(tmp_path / 'data' / 'native', live)


def fingerprint(root):
    return {str(p.relative_to(root)): (p.lstat().st_mode, p.read_bytes() if p.is_file() else None)
            for p in root.rglob('*') if not p.is_symlink()}


def test_draft_load_inventory_inert_and_confirm_only_data(scope, tmp_path):
    live = Path(scope.worktree_root)
    # Real Git metadata fingerprints establish no index/ref mutations.
    subprocess.run(['git', 'init', '-q', str(live)], check=True)
    subprocess.run(['git', '-C', str(live), 'add', 'homeassistant'], check=True)
    before = fingerprint(live)
    with mock.patch('subprocess.Popen', side_effect=AssertionError('Unexpected Git/process')):
        assert scope.load() == Selection()
        draft = Selection.parse(b'{"version":1,"include":["homeassistant/a"],"exclude":[]}')
        assert scope.inventory(draft).paths == ('homeassistant/a/config.yaml',)
        assert scope.load() == Selection()
        assert not Path(scope.data_root).exists()
        scope.confirm(draft)
        assert NativeScope(scope.data_root, live).load() == draft
        assert fingerprint(live) == before
    state = json.loads((Path(scope.data_root) / 'selection.json').read_bytes())
    assert set(state) == {'version', 'include', 'exclude'}
    assert set(p.name for p in Path(scope.data_root).iterdir()) == {'selection.json'}
    assert stat.S_IMODE((Path(scope.data_root) / 'selection.json').stat().st_mode) == 0o600
    # A new draft cannot alter already confirmed configuration.
    Selection(include=('addon_configs/future',))
    assert scope.load() == draft


def test_no_effect_on_fresh_constructor_parse_or_empty_inventory(tmp_path):
    scope = NativeScope(tmp_path / 'missing', tmp_path / 'nonexistent-live')
    with mock.patch('native_scope.directory_at', side_effect=AssertionError('Filesystem inspection')):
        assert scope.inventory(Selection()) == LiveCandidates(())
        Selection.parse(Selection().encode())
    assert scope.load() == Selection()
    assert list(tmp_path.iterdir()) == []


def test_canonical_deterministic_roundtrip_and_most_specific():
    raw_name = os.fsdecode(b'homeassistant/\xff')
    selection = Selection(include=('homeassistant/a/private/public', 'homeassistant/a',
                                   'homeassistant/a', 'homeassistant/ž', raw_name),
                          exclude=('homeassistant/a/private',))
    assert Selection.parse(selection.encode()) == selection
    assert selection.include == tuple(sorted(set(selection.include), key=os.fsencode))
    assert selection.selected('homeassistant/a/new/file')
    assert not selection.selected('homeassistant/ab/file')
    assert not selection.selected('homeassistant/a/private/file')
    assert selection.selected('homeassistant/a/private/public/file')
    assert raw_name in selection.include
    with pytest.raises(InvalidSelection):
        Selection(include=('homeassistant/a',), exclude=('homeassistant/a',))


@pytest.mark.parametrize('raw', [
    b'', b'{', b'[]', b'null', b'{"version":1,"include":[],"exclude":[],"extra":0}',
    b'{"version":1,"version":1,"include":[],"exclude":[]}',
    b'{"version":true,"include":[],"exclude":[]}',
    b'{"version":1.0,"include":[],"exclude":[]}',
    b'{"version":2,"include":[],"exclude":[]}',
    b'{"version":1,"include":"homeassistant","exclude":[]}',
    b'{"version":1,"include":[2],"exclude":[]}',
    b'{"version":1,"include":[],"exclude":null}',
    b'\xff', pytest.param(b' ' * (native_scope.MAX_DOCUMENT_BYTES + 1), id='oversized-whitespace'),
])
def test_malformed_parse_load_and_confirm_never_reset(scope, raw):
    with pytest.raises(InvalidSelection):
        Selection.parse(raw)
    data = Path(scope.data_root)
    data.mkdir(parents=True)
    file = data / 'selection.json'
    file.write_bytes(raw)
    with pytest.raises(InvalidSelection):
        scope.load()
    with pytest.raises(InvalidSelection):
        scope.confirm(Selection())
    assert file.read_bytes() == raw
    assert list(data.iterdir()) == [file]


@pytest.mark.parametrize('path', [
    '/homeassistant', 'homeassistant/', 'homeassistant//a', 'homeassistant/../a',
    'homeassistant/./a', 'homeassistant/line\nbreak', 'homeassistant/zero\0',
    'addons/app', 'outside/path', 'homeassistant/.git', 'homeassistant/secrets.yaml',
    'addon_configs/name/coordinator_backup-copy.json', 'homeassistant/.storage/auth',
    'homeassistant/.ha-ops-recovery-old', 'homeassistant/.ssh', 'homeassistant/\ud800',
])
def test_invalid_paths_rejected_in_documents(path):
    raw = json.dumps({'version': 1, 'include': [path], 'exclude': []}).encode()
    with pytest.raises(InvalidSelection):
        Selection.parse(raw)
    with pytest.raises(InvalidSelection):
        Selection(exclude=(path,))


@pytest.mark.parametrize('kind', ['symlink', 'directory', 'fifo'])
def test_unsafe_leaf_cannot_read_or_confirm(scope, tmp_path, kind):
    data = Path(scope.data_root)
    data.mkdir(parents=True)
    target = tmp_path / 'target'
    target.write_bytes(Selection().encode())
    leaf = data / 'selection.json'
    if kind == 'symlink':
        leaf.symlink_to(target)
    elif kind == 'directory':
        leaf.mkdir()
    else:
        os.mkfifo(leaf)
    before = target.read_bytes()
    with pytest.raises(InvalidSelection):
        scope.load()
    with pytest.raises(InvalidSelection):
        scope.confirm(Selection())
    assert target.read_bytes() == before
    assert list(data.iterdir()) == [leaf]


def test_symlink_data_ancestor_rejected(scope, tmp_path):
    target = tmp_path / 'elsewhere'
    target.mkdir()
    (tmp_path / 'data').symlink_to(target, target_is_directory=True)
    with pytest.raises(InvalidSelection):
        scope.load()
    with pytest.raises(InvalidSelection):
        scope.confirm(Selection())
    assert list(target.iterdir()) == []


@pytest.mark.parametrize('failure', ['collision', 'replace', 'write'])
def test_failed_atomic_confirmation_preserves_previous_and_owned_cleanup(scope, monkeypatch, failure):
    scope.confirm(Selection(include=('homeassistant/a',)))
    data = Path(scope.data_root)
    before = (data / 'selection.json').read_bytes()
    if failure == 'collision':
        monkeypatch.setattr(native_scope.secrets, 'token_hex', lambda _: 'collision')
        (data / '.selection-collision').write_bytes(b'not ours')
    elif failure == 'replace':
        monkeypatch.setattr(native_scope.os, 'replace', mock.Mock(side_effect=OSError('replace refused')))
    else:
        monkeypatch.setattr(native_scope.os, 'fsync', mock.Mock(side_effect=OSError('flush refused')))
    with pytest.raises(InvalidSelection):
        scope.confirm(Selection())
    assert (data / 'selection.json').read_bytes() == before
    assert sorted(p.name for p in data.iterdir()) == (
        ['.selection-collision', 'selection.json'] if failure == 'collision' else ['selection.json'])
    if failure == 'collision':
        assert (data / '.selection-collision').read_bytes() == b'not ours'


def test_recursive_future_reinclude_prefix_and_unsafe_entries(scope):
    live = Path(scope.worktree_root)
    a = live / 'homeassistant' / 'a'
    (a / 'private' / 'public').mkdir(parents=True)
    (a / 'private' / 'hidden').write_bytes(b'private')
    (a / 'private' / 'public' / 'yes').write_bytes(b'yes')
    (live / 'homeassistant' / 'ab').mkdir()
    (live / 'homeassistant' / 'ab' / 'no').write_bytes(b'no')
    selection = Selection(include=('homeassistant/a', 'homeassistant/a/private/public'),
                          exclude=('homeassistant/a/private',))
    scope.confirm(selection)
    assert scope.inventory(selection).complete
    (a / 'new').mkdir()
    (a / 'new' / 'future').write_bytes(b'new')
    (a / 'secrets.yaml').write_bytes(b'do not read')
    (a / 'link').symlink_to(a / 'config.yaml')
    os.mkfifo(a / 'pipe')
    # Opening regular contents is forbidden; directory descriptors remain allowed.
    real_open = os.open

    def metadata_open(path, flags, *args, **kwargs):
        assert flags & os.O_DIRECTORY
        return real_open(path, flags, *args, **kwargs)

    with mock.patch('native_scope.os.open', side_effect=metadata_open):
        result = scope.inventory(selection)
    assert result.paths == ('homeassistant/a/config.yaml', 'homeassistant/a/new/future',
                            'homeassistant/a/private/public/yes')
    assert not result.complete and not result.git_qualified
    assert {i.path for i in result.issues} == {
        'homeassistant/a/secrets.yaml', 'homeassistant/a/link', 'homeassistant/a/pipe'}


def test_missing_configured_path_is_incomplete_but_exact_regular_file_is_valid(scope):
    result = scope.inventory(Selection(include=('homeassistant/missing', 'homeassistant/a/config.yaml')))
    assert not result.complete and result.paths == ('homeassistant/a/config.yaml',)
    assert {i.path for i in result.issues} == {'homeassistant/missing'}
    exact = scope.inventory(Selection(include=('homeassistant/a/config.yaml',)))
    assert exact.complete and exact.paths == ('homeassistant/a/config.yaml',)


@pytest.mark.parametrize('error', [PermissionError('denied'), FileNotFoundError('vanished')])
def test_traversal_errors_are_explicit_incomplete(scope, monkeypatch, error):
    original = native_scope.os.listdir

    def fail(fd):
        raise error

    monkeypatch.setattr(native_scope.os, 'listdir', fail)
    result = scope.inventory(Selection(include=('homeassistant/a',)))
    assert not result.complete and not result.paths and result.issues
    monkeypatch.setattr(native_scope.os, 'listdir', original)


def test_undecodable_filename_is_preserved(scope, monkeypatch):
    # This macOS filesystem refuses non-UTF-8 names. Inject only metadata for
    # that name to exercise the same os.fsencode/fsdecode boundary portably.
    original_listdir, original_stat = os.listdir, os.stat
    existing = Path(scope.worktree_root) / 'homeassistant' / 'a' / 'config.yaml'
    info = existing.stat()
    monkeypatch.setattr(native_scope.os, 'listdir', lambda fd: original_listdir(fd) + [os.fsdecode(b'\xff')])
    monkeypatch.setattr(native_scope.os, 'stat', lambda path, *a, **kw:
                        info if path == b'\xff' else original_stat(path, *a, **kw))
    result = scope.inventory(Selection(include=('homeassistant/a',)))
    assert os.fsdecode(b'homeassistant/a/\xff') in result.paths
    assert result.paths == tuple(sorted(result.paths, key=os.fsencode))


def assert_diagnostic_scope_exception_only(source):
    import ast
    tree=ast.parse(source)
    imports=[node for node in ast.walk(tree) if isinstance(node,ast.ImportFrom) and node.module=='native_scope']
    assert len(imports)==1 and imports[0].level==0 and [(item.name,item.asname) for item in imports[0].names]==[('InvalidSelection',None)]
    assert not any(isinstance(node,ast.Import) and any(item.name=='native_scope' for item in node.names) for node in ast.walk(tree))
    assert not any(isinstance(node,ast.Name) and node.id in {'Selection','NativeScope','LiveCandidates','native_scope'} for node in ast.walk(tree))


@pytest.mark.parametrize('source',['from native_scope import Selection','from native_scope import InvalidSelection as Alias','from native_scope import *','from native_scope import InvalidSelection, NativeScope','import native_scope','from .native_scope import InvalidSelection'])
def test_diagnostic_scope_import_guard_rejects_authority_or_alias_expansion(source):
    with pytest.raises(AssertionError):assert_diagnostic_scope_exception_only(source)


def assert_action_logging_scope_parser_only(source):
    import ast
    tree=ast.parse(source)
    helpers=[node for node in tree.body if isinstance(node,ast.FunctionDef) and node.name=='_selection_diagnostic_paths']
    assert len(helpers)==1
    helper_nodes=list(ast.walk(helpers[0]))
    imports=[node for node in ast.walk(tree) if isinstance(node,ast.ImportFrom) and node.module=='native_scope']
    assert (len(imports)==1 and imports[0] in helper_nodes and imports[0].level==0
            and [(item.name,item.asname) for item in imports[0].names]==[('Selection',None)])
    assert not any(isinstance(node,ast.Import) and any(item.name=='native_scope' for item in node.names) for node in ast.walk(tree))
    assert not any(isinstance(node,ast.Name) and node.id in {'NativeScope','LiveCandidates','native_scope'} for node in ast.walk(tree))
    references=[node for node in ast.walk(tree) if isinstance(node,ast.Name) and node.id=='Selection']
    calls=[node for node in helper_nodes if isinstance(node,ast.Call) and isinstance(node.func,ast.Attribute)
           and isinstance(node.func.value,ast.Name) and node.func.value.id=='Selection' and node.func.attr=='parse']
    assert len(references)==len(calls)==1 and calls[0].func.value is references[0]


@pytest.mark.parametrize('replacement',[
    'from native_scope import NativeScope', 'from native_scope import Selection as Alias',
    'from native_scope import *','from .native_scope import Selection',
    'import native_scope', 'from native_scope import Selection, NativeScope',
])
def test_action_logging_scope_parser_guard_rejects_authority_and_aliases(replacement):
    source='def _selection_diagnostic_paths(value):\n    from native_scope import Selection\n    return Selection.parse(value)\n'
    with pytest.raises(AssertionError):assert_action_logging_scope_parser_only(source.replace('from native_scope import Selection',replacement))


@pytest.mark.parametrize('source',[
    'from native_scope import Selection\ndef _selection_diagnostic_paths(value):\n    return Selection.parse(value)\n',
    'def _selection_diagnostic_paths(value):\n    from native_scope import Selection\n    return Selection(value)\n',
    'def _selection_diagnostic_paths(value):\n    from native_scope import Selection\n    return Selection.parse(value)\ndef other(value):\n    return Selection.parse(value)\n',
])
def test_action_logging_scope_parser_guard_rejects_new_consumers(source):
    with pytest.raises(AssertionError):assert_action_logging_scope_parser_only(source)


def test_module_has_no_production_caller():
    app = Path(native_scope.__file__).parent
    for file in app.rglob('*.py'):
        if file.name=='selection_diagnostics.py':
            assert_diagnostic_scope_exception_only(file.read_text())
            continue
        if file.name=='action_logging.py':
            assert_action_logging_scope_parser_only(file.read_text())
            continue
        if file.name not in {'native_scope.py', 'native_workflow.py', 'native_save.py'}:
            assert 'import native_scope' not in file.read_text()
            assert 'from native_scope import' not in file.read_text()


@pytest.mark.parametrize('separator', ['\n', '\r'])
@pytest.mark.parametrize('selected', [True, False])
def test_noncanonical_live_name_is_refused_without_scope_failure(scope, separator, selected):
    live = Path(scope.worktree_root)
    parent = live / 'homeassistant' / 'a' if selected else live / 'homeassistant'
    malformed = parent / ('bad' + separator + 'name')
    malformed.write_bytes(b'unread')
    result = scope.inventory(Selection(include=('homeassistant/a',)))
    assert result.paths == ('homeassistant/a/config.yaml',)
    if selected:
        assert not result.complete
        assert malformed.relative_to(live).as_posix() in {i.path for i in result.issues}
    else:
        assert result.complete
        assert not result.issues


def test_exact_file_v2_roundtrip_and_nonrecursive_inventory(scope):
    selected=Selection(file_include=('homeassistant/a/config.yaml',),file_exclude=('homeassistant/a/other.yaml',))
    assert Selection.parse(selected.encode())==selected
    assert json.loads(selected.encode())['version']==2
    assert scope.inventory(selected).paths==('homeassistant/a/config.yaml',)
    assert not selected.selected('homeassistant/a/config.yaml/descendant')
    path=Path(scope.worktree_root)/'homeassistant/a/config.yaml';path.unlink();path.mkdir();(path/'child').write_text('must not capture')
    result=scope.inventory(selected)
    assert not result.paths and result.issues[0].reason=='Exact file rule requires a regular file'
    with pytest.raises(InvalidSelection):Selection(file_include=('homeassistant/a/config.yaml',)*2)
    with pytest.raises(InvalidSelection):Selection(file_include=('homeassistant/a/config.yaml',),file_exclude=('homeassistant/a/config.yaml',))
