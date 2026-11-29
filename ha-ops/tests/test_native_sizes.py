"""Logical-size observations against owned, synthetic descriptor fixtures."""
import os
from pathlib import Path
import stat
import sys

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from native_paths import InvalidPath
from native_sizes import NativeSizes, SizeBudget


@pytest.fixture
def root(tmp_path):
    (tmp_path / 'homeassistant').mkdir()
    return tmp_path


def test_regular_ignored_protected_hardlinked_sparse_and_empty(root, monkeypatch):
    target = root / 'homeassistant'
    for name, raw in {'plain':b'123', '.gitignore':b'*.tmp\n', 'ignored.tmp':b'12345', '.storage/auth':b'1234567', '.cloud/token':b'12', 'secrets.yaml':b'1'}.items():
        path = target / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(raw)
    os.link(target / 'plain', target / 'hardlink')
    with (target / 'sparse').open('wb') as stream:
        stream.truncate(8 * 1024 * 1024)
    (target / 'empty').mkdir()
    (target / 'zero').touch()
    original_open = os.open
    opened = []
    def safe_open(path, flags, *args, **kwargs):
        opened.append((path, flags))
        assert flags & os.O_DIRECTORY, 'Size observer opened regular-file contents'
        return original_open(path, flags, *args, **kwargs)
    monkeypatch.setattr(os, 'open', safe_open)
    info = NativeSizes(root).observe('homeassistant')
    assert info == dict(bytes=8 * 1024 * 1024 + 27, status='complete', reason='')
    assert NativeSizes(root).observe('homeassistant/empty') == dict(bytes=0, status='complete', reason='')
    assert NativeSizes(root).observe('homeassistant/zero') == dict(bytes=0, status='complete', reason='')
    assert NativeSizes(root).observe('homeassistant/.storage/auth')['bytes'] == 7
    assert opened and all(flags & os.O_NOFOLLOW for _, flags in opened)


def test_links_specials_and_outside_roots_never_followed(root, tmp_path):
    outside = tmp_path / 'outside'
    outside.mkdir()
    (outside / 'large').write_bytes(b'x' * 100)
    target = root / 'homeassistant'
    (target / 'file').write_bytes(b'123')
    (target / 'outside-link').symlink_to(outside, target_is_directory=True)
    (target / 'cycle').symlink_to(target, target_is_directory=True)
    (target / 'file-link').symlink_to(outside / 'large')
    os.mkfifo(target / 'fifo')
    assert NativeSizes(root).observe('homeassistant')['bytes'] == 3
    for name in ('outside-link', 'cycle', 'file-link', 'fifo'):
        info = NativeSizes(root).observe('homeassistant/' + name)
        assert info['status'] == 'not_applicable' and info['bytes'] is None
    for path in ('../outside', '/homeassistant', 'etc/passwd', 'addon_configs', 'homeassistant//file'):
        with pytest.raises(InvalidPath):
            NativeSizes(root).observe(path)
    assert NativeSizes(root).observe('homeassistant/outside-link/large')['status'] == 'unavailable'


def test_shared_entry_deadline_and_depth_budgets(root):
    target = root / 'homeassistant'
    for index in range(20):
        (target / str(index)).write_bytes(b'x')
    shared = NativeSizes(root, SizeBudget(entries=6))
    first = shared.observe('homeassistant')
    assert first['status'] == 'partial' and 0 <= first['bytes'] < 20
    second = shared.observe('homeassistant/0')
    assert second['status'] == 'unavailable' and second['bytes'] is None
    timed = NativeSizes(root, SizeBudget(clock=lambda:1, deadline=0))
    assert timed.observe('homeassistant')['status'] == 'unavailable'
    (target / 'nested' / 'deeper').mkdir(parents=True)
    (target / 'nested' / 'deeper' / 'file').write_bytes(b'123')
    info = NativeSizes(root, SizeBudget(depth=0)).observe('homeassistant')
    assert info['status'] == 'partial'


def test_unreadable_disappeared_and_cross_device_are_not_exact_zero(root, monkeypatch):
    target = root / 'homeassistant'
    (target / 'denied').mkdir()
    (target / 'denied' / 'file').write_bytes(b'x')
    inode = (target / 'denied').stat().st_ino
    original_scandir = os.scandir
    def denied(descriptor):
        if os.fstat(descriptor).st_ino == inode:
            raise PermissionError('Synthetic unreadable directory')
        return original_scandir(descriptor)
    with monkeypatch.context() as patch:
        patch.setattr(os, 'scandir', denied)
        info = NativeSizes(root).observe('homeassistant/denied')
        assert info['status'] == 'unavailable' and info['bytes'] is None
        info = NativeSizes(root).observe('homeassistant')
        assert info['status'] == 'partial' and info['bytes'] == 0
    original_stat = os.stat
    def disappeared(path, *args, **kwargs):
        if os.fsdecode(path) == 'file' and kwargs.get('dir_fd') is not None:
            raise FileNotFoundError('Synthetic disappearance')
        return original_stat(path, *args, **kwargs)
    with monkeypatch.context() as patch:
        patch.setattr(os, 'stat', disappeared)
        assert NativeSizes(root).observe('homeassistant')['status'] == 'partial'
    from types import SimpleNamespace
    def foreign(path, *args, **kwargs):
        result = original_stat(path, *args, **kwargs)
        if os.fsdecode(path) == 'denied' and kwargs.get('dir_fd') is not None:
            fields = {name:getattr(result, name) for name in ('st_dev','st_ino','st_mode','st_size','st_mtime_ns','st_ctime_ns')}
            fields['st_dev'] += 1
            return SimpleNamespace(**fields)
        return result
    with monkeypatch.context() as patch:
        patch.setattr(os, 'stat', foreign)
        info = NativeSizes(root).observe('homeassistant')
        assert info['status'] == 'partial' and info['bytes'] == 0
        assert NativeSizes(root).observe('homeassistant/denied')['status'] == 'unavailable'


@pytest.mark.parametrize('replacement', ['symlink', 'directory'])
def test_directory_swap_refused_and_descriptors_closed(root, monkeypatch, replacement):
    target = root / 'homeassistant' / 'child'
    target.mkdir()
    (target / 'file').write_bytes(b'old')
    outside = root / 'outside'
    outside.mkdir()
    (outside / 'secret').write_bytes(b'never observed')
    original_open, original_close = os.open, os.close
    opened, closed, swapped = [], [], []
    def changing_open(path, flags, *args, **kwargs):
        assert flags & os.O_DIRECTORY and flags & os.O_NOFOLLOW
        if os.fsdecode(path) == 'child' and not swapped:
            swapped.append(True)
            target.rename(target.with_name('old-child'))
            if replacement == 'symlink': target.symlink_to(outside, target_is_directory=True)
            else: target.mkdir()
        descriptor = original_open(path, flags, *args, **kwargs)
        opened.append(descriptor)
        return descriptor
    def closing(descriptor):
        closed.append(descriptor)
        return original_close(descriptor)
    with monkeypatch.context() as patch:
        patch.setattr(os, 'open', changing_open)
        patch.setattr(os, 'close', closing)
        info = NativeSizes(root).observe('homeassistant')
    assert swapped and info['status'] == 'partial'
    assert info['bytes'] == 0
    # Descriptor integers can be reused, so compare close multiplicities.
    from collections import Counter
    assert Counter(opened) == Counter(closed)


def test_file_and_directory_mutations_are_detected(root, monkeypatch):
    target = root / 'homeassistant'
    (target / 'file').write_bytes(b'old')
    original_stat = os.stat
    calls = []
    def changed_file(path, *args, **kwargs):
        if os.fsdecode(path) == 'file' and kwargs.get('dir_fd') is not None:
            calls.append(True)
            if len(calls) == 2: (target / 'file').write_bytes(b'changed bytes')
        return original_stat(path, *args, **kwargs)
    with monkeypatch.context() as patch:
        patch.setattr(os, 'stat', changed_file)
        assert NativeSizes(root).observe('homeassistant')['status'] == 'partial'
    # Replacing the managed ancestor after its child was opened must not yield
    # a complete observation of a descriptor now detached from that path.
    (target / 'nested').mkdir()
    original_scandir = os.scandir
    moved = []
    def moved_parent(descriptor):
        if os.fstat(descriptor).st_ino == (target / 'nested').stat().st_ino and not moved:
            target.rename(root / 'old-homeassistant')
            target.mkdir()
            moved.append(True)
        return original_scandir(descriptor)
    with monkeypatch.context() as patch:
        patch.setattr(os, 'scandir', moved_parent)
        info = NativeSizes(root).observe('homeassistant/nested')
    assert moved and info['status'] != 'complete'


def test_budget_cleanup_and_streaming_scan(root, monkeypatch):
    target = root / 'homeassistant'
    for index in range(50): (target / str(index)).touch()
    original_scandir, original_open, original_close = os.scandir, os.open, os.close
    yielded, opened, closed, iterators_closed = [], [], [], []
    def opening(path, flags, *args, **kwargs):
        descriptor = original_open(path, flags, *args, **kwargs)
        opened.append(descriptor)
        return descriptor
    def closing(descriptor):
        closed.append(descriptor)
        return original_close(descriptor)
    class Streaming:
        def __init__(self, descriptor): self.iterator = original_scandir(descriptor)
        def __enter__(self): return self
        def __exit__(self, *args):
            iterators_closed.append(True)
            self.iterator.close()
        def __iter__(self): raise AssertionError('Observer materialized the directory')
        def __next__(self):
            yielded.append(True)
            return next(self.iterator)
    with monkeypatch.context() as patch:
        patch.setattr(os, 'scandir', Streaming)
        patch.setattr(os, 'open', opening)
        patch.setattr(os, 'close', closing)
        info = NativeSizes(root, SizeBudget(entries=5)).observe('homeassistant')
        assert info['status'] == 'partial' and len(yielded) <= 5
        assert NativeSizes(root).observe('homeassistant')['status'] == 'complete'
    from collections import Counter
    assert Counter(opened) == Counter(closed) and len(iterators_closed) == 2


def test_actual_tree_additive_sizes_keep_count_selection_and_index_unchanged(tmp_path):
    from native_workflow import NativeWorkflow
    root = tmp_path / 'live'
    target = root / 'homeassistant'
    (target / 'nested' / '.storage').mkdir(parents=True)
    (target / 'nested' / 'normal').write_bytes(b'123')
    (target / 'nested' / 'ignored.tmp').write_bytes(b'12345')
    (target / 'nested' / '.storage' / 'auth').write_bytes(b'1234567')
    (target / 'empty').mkdir()
    adapter = NativeWorkflow(tmp_path / 'data', root)
    adapter.git.initialize()
    adapter.git._raw(('read-tree','--empty'))
    index = adapter.git.git_dir / 'index'
    before = index.read_bytes(), index.stat()
    live_before = {str(path.relative_to(root)):(path.read_bytes(),path.stat().st_mode,path.stat().st_mtime_ns) for path in root.rglob('*') if path.is_file()}
    result = adapter.tree('homeassistant', 0, 50)
    assert result['size'] == 2
    rows = {row['name']:row for row in result['items']}
    assert rows['nested']['size_info'] == dict(bytes=15,status='complete',reason='')
    assert rows['empty']['size_info'] == dict(bytes=0,status='complete',reason='')
    assert rows['nested']['selectable'] and rows['nested']['index'] == 'Not in Git index'
    protected = adapter.tree('homeassistant/nested/.storage', 0, 50)['items'][0]
    assert protected['size_info']['bytes'] == 7 and not protected['eligible']
    assert {str(path.relative_to(root)):(path.read_bytes(),path.stat().st_mode,path.stat().st_mtime_ns) for path in root.rglob('*') if path.is_file()} == live_before
    after = index.stat()
    assert (index.read_bytes(), after.st_ino, after.st_mode, after.st_mtime_ns) == (before[0], before[1].st_ino, before[1].st_mode, before[1].st_mtime_ns)


def test_cooperative_clock_expires_mid_scan_and_socket_is_not_counted(root):
    import socket
    target = root / 'homeassistant'
    for index in range(30): (target / str(index)).write_bytes(b'x')
    values = iter(index / 100 for index in range(1000))
    info = NativeSizes(root, SizeBudget(clock=lambda:next(values))).observe('homeassistant')
    assert info['status'] == 'partial' and 0 <= info['bytes'] < 30
    import tempfile
    # macOS AF_UNIX addresses have a short pathname ceiling; the long pytest
    # root is unrelated to the observer, so bind an owned short temp fixture.
    with tempfile.TemporaryDirectory(prefix='ha-size-', dir='/tmp') as short:
        socket_root = Path(short).resolve()
        (socket_root / 'homeassistant').mkdir()
        endpoint = socket.socket(socket.AF_UNIX)
        try:
            endpoint.bind(str(socket_root / 'homeassistant/socket'))
            assert NativeSizes(socket_root).observe('homeassistant/socket')['status'] == 'not_applicable'
            assert NativeSizes(socket_root).observe('homeassistant')['bytes'] == 0
        finally:
            endpoint.close()


def test_actual_page_shares_one_size_budget_between_sibling_rows(tmp_path, monkeypatch):
    import native_workflow
    root = tmp_path / 'live'
    for index in range(10):
        directory = root / 'homeassistant' / f'folder-{index}'
        directory.mkdir(parents=True)
        (directory / 'one').write_bytes(b'x')
        (directory / 'two').write_bytes(b'xx')
    budgets = []
    def shared_budget(**kwargs):
        budget = SizeBudget(entries=8, **kwargs)
        budgets.append(budget)
        return budget
    monkeypatch.setattr(native_workflow, 'SizeBudget', shared_budget)
    result = native_workflow.NativeWorkflow(tmp_path / 'data', root).tree('homeassistant', 0, 50)
    assert result['size'] == 10 and len(budgets) == 1
    rows = result['items']
    assert rows[0]['size_info'] == dict(bytes=3,status='complete',reason='')
    assert rows[-1]['size_info']['status'] == 'unavailable'
    assert rows[-1]['size_info']['bytes'] is None

    expired = native_workflow.NativeWorkflow(tmp_path / 'data', root).tree('homeassistant', 0, 50, deadline=0)
    assert all(row['size_info']['status'] == 'unavailable' for row in expired['items'])
