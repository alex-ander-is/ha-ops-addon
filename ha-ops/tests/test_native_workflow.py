"""Real native adapter/API proofs using a disposable local remote."""
import json
import os
from pathlib import Path
import subprocess
import sys
import threading
import uuid
from unittest import mock

import pytest
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from native_workflow import NativeWorkflow
from native_git import GitFailure
from app_context import AppContext
import web


def git(root, *args):
    return subprocess.run(['git', '-C', str(root), *args], capture_output=True, check=True).stdout


@pytest.fixture
def workflow(tmp_path):
    source = tmp_path / 'source'
    source.mkdir()
    git(source, 'init', '-b', 'main')
    git(source, 'config', 'user.name', 'Fixture')
    git(source, 'config', 'user.email', 'fixture@example.invalid')
    (source / 'homeassistant' / 'nested').mkdir(parents=True)
    (source / 'homeassistant' / 'configuration.yaml').write_text('old\n')
    (source / 'homeassistant' / 'nested' / 'deleted.yaml').write_text('gone\n')
    (source / '.gitignore').write_text('*.tmp\n')
    (source / 'homeassistant' / 'nested' / '.gitignore').write_text('!keep.tmp\n')
    (source / 'README.md').write_text('repository only\n')
    git(source, 'add', '.')
    git(source, 'commit', '-m', 'Fixture')
    root = tmp_path / 'live'
    (root / 'homeassistant' / 'nested').mkdir(parents=True)
    (root / 'homeassistant' / 'configuration.yaml').write_text('new <script>\n')
    (root / 'homeassistant' / 'new.yaml').write_text('added\n')
    (root / 'homeassistant' / 'ignored.tmp').write_text('ignored\n')
    (root / 'homeassistant' / 'nested' / 'keep.tmp').write_text('kept\n')
    adapter = NativeWorkflow(tmp_path / 'data' / 'native', root, source)
    return adapter, root, source


def fingerprint(root):
    return {str(p.relative_to(root)): (p.read_bytes(), p.stat().st_mode, p.stat().st_uid, p.stat().st_gid)
            for p in Path(root).rglob('*') if p.is_file()}


@pytest.mark.parametrize('authority',['absent','valid','expired'])
def test_snapshot_optional_credential_availability_is_fail_closed_and_read_only(workflow,authority):
    from contextlib import nullcontext
    from native_encryption import EncryptionFailure,request_scope
    adapter,root,_=workflow;adapter.prepare({})
    adapter.confirm(dict(include=['homeassistant'],exclude=[]))
    permitted=[True]
    def guard():
        if not permitted[0]:raise EncryptionFailure('Synthetic session expired')
    before=fingerprint(root),fingerprint(adapter.data),adapter._index()
    source=adapter._prepared()['source']
    with request_scope('snapshot-availability',guard) if authority!='absent' else nullcontext():
        permitted[0]=authority!='expired'
        result=adapter.snapshot()
        assert result['credential_plaintext_available'] is (authority=='valid')
        assert result['confirmed'] and result['prepared'] and result['source']==source and not result['error']
        if authority=='valid':adapter.encryption.require()
        else:
            with pytest.raises(EncryptionFailure):adapter.encryption.require()
    assert (fingerprint(root),fingerprint(adapter.data),adapter._index())==before


def test_snapshot_optional_capability_probe_does_not_hide_unexpected_errors(workflow):
    adapter,root,_=workflow;adapter.prepare({})
    before=fingerprint(root),fingerprint(adapter.data),adapter._index()
    with mock.patch('native_workflow.refusal',side_effect=RuntimeError('Unexpected fixture failure')):
        with pytest.raises(RuntimeError,match='Unexpected fixture failure'):adapter.snapshot()
    assert (fingerprint(root),fingerprint(adapter.data),adapter._index())==before


def test_source_readiness_restart_failure_and_generation_are_not_persisted(workflow):
    adapter,root,source=workflow;adapter.prepare({})
    assert adapter.snapshot()['source_ready']
    restarted=NativeWorkflow(adapter.data,root,source)
    assert not restarted.snapshot()['source_ready']
    with pytest.raises(GitFailure):restarted.require_source_ready({},1)
    with mock.patch.object(adapter.git,'fetch_branch',side_effect=GitFailure('Fixture fetch unavailable')):
        with pytest.raises(GitFailure):adapter.prepare({})
    assert not adapter.snapshot()['source_ready']
    adapter.prepare({},readiness_generation=3)
    with pytest.raises(GitFailure):adapter.require_source_ready({},4)
    with pytest.raises(GitFailure):adapter.require_source_ready({},3)
    adapter.prepare({},readiness_generation=3)
    assert adapter.require_source_ready({},3)['source']==adapter._prepared()['source']


@pytest.mark.parametrize('point',['read-tree','update-index'])
@pytest.mark.parametrize('foreign',[False,True])
@pytest.mark.parametrize('initial',[False,True])
def test_source_readiness_explicit_retry_only_adopts_exact_owned_source_index(workflow,point,foreign,initial):
    adapter,root,source=workflow;ctx=context(adapter)
    if not initial:assert web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    (source/'homeassistant/configuration.yaml').write_text('fresh source\n');git(source,'add','.');git(source,'commit','-m','Fresh source for interrupted preparation')
    original=adapter.git._raw;fired=[False]
    def interrupt(args,*positional,**kwargs):
        value=original(args,*positional,**kwargs)
        if args[0]==point and not fired[0]:fired[0]=True;raise RuntimeError('Fixture preparation interrupted after owned index effect')
        return value
    with mock.patch.object(adapter.git,'_raw',side_effect=interrupt):
        failed=web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))
    assert not failed['ok'] and fired[0] and not adapter.snapshot()['source_ready']
    if foreign:
        oid=adapter._tree(adapter.git.remote_commit('main'))[b'homeassistant/configuration.yaml'][1].decode()
        original(('update-index','--add','--cacheinfo','100644,'+oid+',homeassistant/foreign.yaml'))
    before=adapter._index_snapshot()
    result=web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))
    assert result['ok'] is (not foreign),result
    if foreign:assert adapter._index_snapshot()==before
    else:assert adapter.require_source_ready(ctx.load_options(),ctx.read_state()['operation_generation'])['source']==git(source,'rev-parse','HEAD').strip().decode()


@pytest.mark.parametrize('drift',['route','generation','owner'])
def test_source_readiness_prepare_rechecks_public_owner_after_fetch(workflow,drift):
    adapter,root,source=workflow;ctx=context(adapter)
    assert web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    before=(adapter._index_snapshot(),adapter.prepared_path.read_bytes(),fingerprint(root))
    original=adapter.git.fetch_branch
    def waited(*args,**kwargs):
        value=original(*args,**kwargs)
        state=ctx.read_state()
        if drift=='route':
            options=ctx.load_options();ctx.load_options=lambda:{**options,'repo_branch':'changed'}
        elif drift=='generation':ctx.write_state({'operation_generation':state['operation_generation']+1})
        else:
            records=state['command_records']
            for record in records.values():
                if record.get('status')=='running':record['command']='disk_usage'
            ctx.write_state({'command_records':records})
        return value
    with mock.patch.object(adapter.git,'fetch_branch',side_effect=waited):
        result=web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))
    assert not result['ok'] and 'Code: source_changed.' in result['message']
    assert not adapter.snapshot()['source_ready']
    assert (adapter._index_snapshot(),adapter.prepared_path.read_bytes(),fingerprint(root))==before


def test_source_readiness_explicit_generation_cannot_override_current_context(workflow):
    adapter,root,source=workflow;ctx=context(adapter)
    assert web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    before=(adapter._index_snapshot(),adapter.prepared_path.read_bytes(),fingerprint(root))
    with pytest.raises(GitFailure):adapter.require_source_ready(ctx.load_options(),ctx.read_state()['operation_generation']+1)
    assert not adapter.snapshot()['source_ready']
    assert (adapter._index_snapshot(),adapter.prepared_path.read_bytes(),fingerprint(root))==before


@pytest.mark.parametrize('drift',['route','generation','no-witness'])
def test_first_preparation_partial_retry_keeps_route_generation_and_process_provenance(workflow,drift):
    adapter,root,source=workflow;ctx=context(adapter);original=adapter.git._raw
    def interrupted(args,*positional,**kwargs):
        value=original(args,*positional,**kwargs)
        if args[0]=='read-tree':raise RuntimeError('Fixture first preparation interrupted after real read-tree')
        return value
    with mock.patch.object(adapter.git,'_raw',side_effect=interrupted):
        assert not web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    assert adapter.preparation_source and not adapter.prepared_path.exists()
    before=(adapter._index_snapshot(),fingerprint(root))
    if drift=='route':
        options=ctx.load_options();ctx.load_options=lambda:{**options,'repo_branch':'different'}
    elif drift=='generation':ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
    else:adapter.preparation_source=None
    result=web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))
    assert not result['ok'] and not adapter.snapshot()['source_ready']
    assert not adapter.prepared_path.exists() and adapter.preparation_source is None
    assert (adapter._index_snapshot(),fingerprint(root))==before


def test_source_readiness_public_tree_and_confirm_reject_persisted_unbound_state(workflow):
    adapter,root,source=workflow;adapter.prepare({})
    restarted=NativeWorkflow(adapter.data,root,source);ctx=context(restarted)
    assert not web.dispatch_command(ctx,'native_tree',dict(page=0,page_size=50))['ok']
    assert not web.dispatch_command(ctx,'native_folders',{})['ok']
    assert not web.dispatch_command(ctx,'native_confirm_selection',envelope(ctx,'native_confirm_selection',dict(include=['homeassistant'],exclude=[])))['ok']


def test_real_preview_union_policy_metadata_and_no_writes(workflow):
    adapter, root, _ = workflow
    before = fingerprint(root)
    adapter.prepare({})
    assert fingerprint(root) == before
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    before = fingerprint(root), fingerprint(adapter.data)
    result = adapter.preview()
    assert (fingerprint(root), fingerprint(adapter.data)) == before
    patches = {row['path']: row['patch'] for row in result['patches']}
    assert '+new <script>' in patches['homeassistant/configuration.yaml']
    assert 'deleted file mode' in patches['homeassistant/nested/deleted.yaml']
    assert 'new file mode' in patches.get('homeassistant/new.yaml', ''), result['blocked']
    assert 'homeassistant/nested/keep.tmp' in patches
    assert 'homeassistant/ignored.tmp' not in patches
    assert 'README.md' not in patches
    assert all(p['status'] == 'indexed fallback' for p in result['policies'])
    assert next(m for m in result['metadata'] if m['path'].endswith('configuration.yaml'))['after']['mode'] == '0644'
    assert all(m['before'] is None for m in result['metadata'])
    assert adapter.snapshot()['confirmed']


def test_tracked_tree_pages_immediate_entries_with_real_disclosure(workflow):
    adapter, root, _ = workflow
    target = root / 'homeassistant'
    (target / 'custom_templates').mkdir()
    (target / 'custom_templates' / 'helpers.jinja').write_text('Fixture')
    (target / 'empty').mkdir()
    (target / 'link').symlink_to(target / 'custom_templates', target_is_directory=True)

    roots = adapter.tree(None, 0, 50)
    assert [(row['path'], row['hasChildren']) for row in roots['items']] == [('homeassistant', True)]
    page = adapter.tree('homeassistant', 0, 3)
    assert len(page['items']) == 3
    assert page['size'] == adapter.tree('homeassistant', 1, 3)['size']
    rows = {row['name']: row for row in adapter.tree('homeassistant', 0, 50)['items']}
    assert rows['custom_templates']['hasChildren'] and rows['custom_templates']['selectable']
    assert not rows['empty']['hasChildren']
    assert not rows['link']['hasChildren'] and not rows['link']['selectable']
    assert 'helpers.jinja' not in rows
    (file,) = adapter.tree('homeassistant/custom_templates', 0, 50)['items']
    assert (file['name'], file['kind'], file['hasChildren'], file['selectable']) == ('helpers.jinja', 'file', False, False)
    assert adapter.tree('homeassistant/empty', 0, 50) == {'items': [], 'size': 0}
    (target / 'empty' / 'new-folder').mkdir()
    assert next(row for row in adapter.tree('homeassistant', 0, 50)['items'] if row['name'] == 'empty')['hasChildren']
    assert adapter.tree('homeassistant/empty', 0, 50)['items'][0]['name'] == 'new-folder'


def test_tracked_tree_browses_wide_directories_beyond_apply_path_cap(workflow):
    adapter, root, _ = workflow
    target = root / 'homeassistant' / 'www'
    target.mkdir()
    for index in range(2001):
        (target / f'item-{index:04}.yaml').touch()
    (target / 'zz-directory').mkdir()
    (target / 'zz-directory' / 'grandchild.yaml').touch()

    first = adapter.tree('homeassistant/www', 0, 50)
    middle = adapter.tree('homeassistant/www', 21, 50)
    last = adapter.tree('homeassistant/www', 40, 50)
    assert first['size'] == middle['size'] == last['size'] == 2002
    assert [row['name'] for row in first['items']] == [f'item-{index:04}.yaml' for index in range(50)]
    assert [row['name'] for row in middle['items']] == [f'item-{index:04}.yaml' for index in range(1050, 1100)]
    assert [row['name'] for row in last['items']] == ['item-2000.yaml', 'zz-directory']
    assert last['items'][-1]['hasChildren']
    assert adapter.tree('homeassistant/www', 10**30, 50) == {'items': [], 'size': 2002}


def test_directional_preview_summary_delivers_only_bound_file_detail(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include': ['homeassistant'], 'exclude': []})
    path = 'homeassistant/configuration.yaml'
    before = fingerprint(root), fingerprint(adapter.data)
    save = adapter.preview_summary({}, 1, '3.0.2', 'save')
    apply = adapter.preview_summary({}, 1, '3.0.2', 'apply')
    assert save['intent'] == 'save' and apply['intent'] == 'apply'
    assert all(set(row) == {'path', 'kind', 'entry_kind', 'metadata', 'eligible', 'reason'} for row in apply['patches'])
    assert 'metadata' not in apply and '<script>' not in json.dumps(apply)
    save_file = adapter.preview_file({}, 1, '3.0.2', save['ticket'], 'save', path)['file']
    apply_file = adapter.preview_file({}, 1, '3.0.2', apply['ticket'], 'apply', path)['file']
    assert '+new <script>' in save_file['patch'] and '-new <script>' in apply_file['patch']
    assert apply_file['metadata']['before'] == save_file['metadata']['after']
    assert apply_file['metadata']['after'] == save_file['metadata']['before']
    assert {row['path']: row['kind'] for row in apply['patches']}['homeassistant/new.yaml'] == 'deleted'
    assert (fingerprint(root), fingerprint(adapter.data)) == before
    with pytest.raises(GitFailure, match='stale'):
        adapter.preview_file({}, 1, '3.0.2', save['ticket'], 'apply', path)
    with pytest.raises(GitFailure, match='stale'):
        adapter.preview_file({}, 1, '3.0.2', apply['ticket'], 'apply', 'homeassistant/ignored.tmp')
    with pytest.raises(GitFailure, match='stale'):
        adapter.preview_file({}, 2, '3.0.2', apply['ticket'], 'apply', path)
    (root / path).write_text('no longer the reviewed live bytes\n')
    with pytest.raises(GitFailure, match='stale'):
        adapter.preview_file({}, 1, '3.0.2', apply['ticket'], 'apply', path)


def test_summary_filters_stat_only_files_but_keeps_real_and_metadata_changes(workflow):
    from native_metadata import Manifest, Record
    from test_native_preview import snapshot
    adapter, root, source = workflow
    unchanged = {'homeassistant/configuration.yaml': b'old\n',
                 'homeassistant/same-binary': b'\0identical binary'}
    for path, content in unchanged.items():
        (source / path).write_bytes(content)
        (root / path).write_bytes(content)
    for name in ('mode.yaml', 'uid.yaml', 'gid.yaml', 'modified.yaml'):
        (source / 'homeassistant' / name).write_bytes(b'source\n')
        (root / 'homeassistant' / name).write_bytes(b'source\n')
    (root / 'homeassistant/modified.yaml').write_bytes(b'actual content change\n')
    (root / 'homeassistant/mode.yaml').chmod(0o600)
    (source / 'homeassistant/deleted-empty.yaml').touch()
    (root / 'homeassistant/added-empty.yaml').touch()
    records = []
    for target in [root / 'homeassistant', root / 'homeassistant/nested', *sorted((source / 'homeassistant').rglob('*'))]:
        path = target.relative_to(root if target.is_relative_to(root) else source).as_posix()
        live = root / path
        info = (live if live.exists() else target).stat()
        uid = info.st_uid + (path == 'homeassistant/uid.yaml')
        gid = info.st_gid + (path == 'homeassistant/gid.yaml')
        mode = 0o644 if path == 'homeassistant/mode.yaml' else info.st_mode & 0o7777
        records.append(Record(path, 'directory' if target.is_dir() else 'file', uid, gid, mode))
    # Source traversal also contains nested; keep one canonical metadata record.
    records = {record.path: record for record in records}
    (source / '.ha-ops').mkdir()
    (source / '.ha-ops/permissions.json').write_bytes(Manifest(tuple(records.values())).encode())
    git(source, 'add', '.')
    git(source, 'commit', '-m', 'Known metadata and summary cases')
    adapter.prepare({})
    adapter.confirm({'include': ['homeassistant'], 'exclude': []})
    index_time = (adapter.git.git_dir / 'index').stat().st_mtime_ns
    expected = {'homeassistant/modified.yaml': 'modified',
                'homeassistant/mode.yaml': 'metadata', 'homeassistant/uid.yaml': 'metadata',
                'homeassistant/gid.yaml': 'metadata', 'homeassistant/new.yaml': 'added',
                'homeassistant/added-empty.yaml': 'added', 'homeassistant/nested/keep.tmp': 'added',
                'homeassistant/nested/deleted.yaml': 'deleted', 'homeassistant/deleted-empty.yaml': 'deleted'}
    for cycle in range(3):
        for path, content in unchanged.items():
            (root / path).write_bytes(content)
            stamp = index_time - (cycle + 10) * 1_000_000_000
            os.utime(root / path, ns=(stamp, stamp))
            assert adapter.git._raw(('diff', '--name-only', '-z', adapter._prepared()['source'], '--', path)) == os.fsencode(path) + b'\0'
        before = snapshot(root), snapshot(adapter.git.git_dir), fingerprint(adapter.data)
        for direction in ('save', 'apply'):
            summary = adapter.preview_summary({}, 1, 'fixture', direction)
            rows = {row['path']: row for row in summary['patches']}
            kinds = expected if direction == 'save' else {path: {'added': 'deleted', 'deleted': 'added'}.get(kind, kind) for path, kind in expected.items()}
            assert {path: row['kind'] for path, row in rows.items()} == kinds
            assert all(row['eligible'] for row in rows.values())
            for name in ('mode', 'uid', 'gid'):
                row = rows['homeassistant/' + name + '.yaml']
                assert row['metadata']['before'] != row['metadata']['after']
        assert (snapshot(root), snapshot(adapter.git.git_dir), fingerprint(adapter.data)) == before


def test_refresh_refuses_staged_or_unknown_index(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.git._raw(('add', '--', 'homeassistant/new.yaml'))
    before = fingerprint(adapter.data)
    with pytest.raises(GitFailure, match='staged|unknown'):
        adapter.prepare({})
    assert fingerprint(adapter.data) == before


def test_confirm_only_selection_and_discrepant_policy_blocks_only_additions(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    before = fingerprint(adapter.data)
    adapter.confirm({'include':['homeassistant'], 'exclude':['homeassistant/nested']})
    after = fingerprint(adapter.data)
    assert {p for p in set(before) | set(after) if before.get(p) != after.get(p)} == {'selection.json'}
    (root / '.gitignore').write_text('different\n')
    result = adapter.preview()
    assert result['policies'][0]['status'] == 'discrepant live rule'
    assert [p['path'] for p in result['patches']] == ['homeassistant/configuration.yaml']
    assert len(result['blocked']) == 2


def test_missing_whole_folder_deletion_and_symlink_refusal(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    (root / 'homeassistant' / 'nested' / 'keep.tmp').unlink()
    (root / 'homeassistant' / 'nested').rmdir()
    result = adapter.preview()
    assert 'deleted file mode' in next(p['patch'] for p in result['patches'] if p['path'].endswith('deleted.yaml'))
    (root / 'homeassistant' / 'new.yaml').unlink()
    (root / 'homeassistant' / 'new.yaml').symlink_to('/etc/passwd')
    result = adapter.preview()
    assert any(i['path'].endswith('new.yaml') for i in result['issues'])
    assert not any(p['path'].endswith('new.yaml') for p in result['patches'])


@pytest.mark.parametrize('path',['homeassistant/absent','homeassistant/gone/nested','addon_configs/gone/nested'])
@pytest.mark.parametrize('exact',[False,True])
def test_absent_selection_deny_rules_persist_without_source_or_live_creation(workflow,path,exact):
    from native_scope import Selection
    adapter,root,_=workflow
    selection=Selection(include=('homeassistant',),file_exclude=(path,)) if exact else Selection(include=('homeassistant',),exclude=(path,))
    before=fingerprint(root)
    adapter.confirm(dict(include=list(selection.include),exclude=list(selection.exclude),file_include=[],file_exclude=list(selection.file_exclude)))
    assert adapter.scope.load()==selection and fingerprint(root)==before
    assert not (root/path).exists()
    (root/path).mkdir(parents=True)
    assert not adapter.scope.load().selected(path)
    if path.startswith('homeassistant/'):
        assert adapter.scope.load().selected(path+'/new.yaml') is exact


def test_missing_recursive_selection_uses_qualified_git_descendants_and_preview(workflow):
    adapter,root,_=workflow
    adapter.prepare({})
    (root/'homeassistant/nested/keep.tmp').unlink();(root/'homeassistant/nested').rmdir()
    before=fingerprint(root),adapter._index()
    adapter.confirm(dict(include=['homeassistant/nested'],exclude=[]))
    result=adapter.preview()
    assert not any(row['reason']=='Configured path unavailable' for row in result['issues'])
    assert any(row['path']=='homeassistant/nested/deleted.yaml' and 'deleted file mode' in row['patch'] for row in result['patches'])
    assert (fingerprint(root),adapter._index())==before
    (root/'homeassistant/nested').symlink_to(root/'homeassistant',target_is_directory=True)
    unsafe=adapter.preview()
    assert any('symlink' in row['reason'].lower() or 'unsafe' in row['reason'].lower() for row in unsafe['issues'])


@pytest.mark.parametrize('exact',[False,True])
def test_missing_selection_includes_keep_exact_regular_file_compatibility(workflow,exact):
    from native_scope import Selection
    adapter,root,source=workflow
    if exact:
        path='homeassistant/nested/deleted.yaml'
    else:
        path='homeassistant/gone/deep'
        (source/path).mkdir(parents=True);(source/path/'file.yaml').write_text('tracked\n')
        git(source,'add','.');git(source,'commit','-m','Nested source-only regular file')
    adapter.prepare({})
    selection=Selection(file_include=(path,)) if exact else Selection(include=(path,))
    adapter.validate_selection(selection)
    assert not (root/path).exists()


def test_missing_selection_many_rules_share_one_bounded_source_index(workflow):
    from native_scope import Selection
    adapter,_,_=workflow;adapter.prepare({})
    class ObservedTree(dict):
        walks=0
        def items(self):
            self.walks+=1
            return super().items()
        def __iter__(self):
            self.walks+=1
            return super().__iter__()
    rules=tuple('homeassistant/branch-%04d'%number for number in range(300))
    tree=ObservedTree({(path+'/file.yaml').encode():(b'100644',b'a'*40) for path in rules})
    with mock.patch.object(adapter,'_tree',return_value=tree) as trees,mock.patch.object(adapter,'_verify_index'):
        adapter.validate_selection(Selection(include=rules))
    assert trees.call_count==1 and tree.walks==1


def test_missing_app_folder_selection_retains_denies_and_source_backed_includes(workflow):
    from native_scope import Selection
    adapter,root,source=workflow;path='addon_configs/demo'
    (source/path).mkdir(parents=True);(source/path/'file.yaml').write_text('tracked\n')
    git(source,'add','.');git(source,'commit','-m','Tracked App folder')
    (root/path).mkdir(parents=True)
    adapter.prepare({});adapter.confirm(dict(include=[],exclude=[path]))
    (root/path).rmdir()
    adapter.confirm(dict(include=[],exclude=[path]));assert adapter.scope.load().exclude==(path,)
    adapter.confirm(dict(include=[path],exclude=[]))
    result=adapter.preview()
    assert not any(row['reason']=='Configured path unavailable' for row in result['issues'])
    assert any(row['path']==path+'/file.yaml' and 'deleted file mode' in row['patch'] for row in result['patches'])
    adapter.confirm(dict(include=[],exclude=[path]));(root/path).mkdir()
    assert not adapter.scope.load().selected(path+'/new.yaml')


@pytest.mark.parametrize('fault',['file','symlink','fifo','exact-absent','bare-root','home-root','source-leaf'])
def test_missing_app_folder_selection_keeps_mount_and_file_boundaries(workflow,fault):
    from native_scope import Selection
    adapter,root,_=workflow;adapter.prepare({});path='addon_configs/demo'
    (root/'addon_configs').mkdir()
    if fault=='file':(root/path).write_text('fixture')
    elif fault=='symlink':(root/path).symlink_to(root/'homeassistant',target_is_directory=True)
    elif fault=='fifo':os.mkfifo(root/path)
    elif fault=='bare-root':path='addon_configs';(root/path).rmdir()
    elif fault=='home-root':
        path='homeassistant';(root/path).rename(root/'retained-homeassistant')
    selection=Selection(file_exclude=(path,)) if fault=='exact-absent' else Selection(include=(path,)) if fault=='source-leaf' else Selection(exclude=(path,))
    if fault=='source-leaf':
        with mock.patch.object(adapter,'_verify_index'),mock.patch.object(adapter,'_tree',return_value={path.encode():(b'100644',b'a'*40)}):
            with pytest.raises(GitFailure) as refused:adapter.validate_selection(selection)
        assert refused.value.diagnostic_code=='scope_path_missing'
    else:
        with pytest.raises((ValueError,GitFailure)):adapter.validate_selection(selection)


@pytest.mark.parametrize('present',[False,True])
@pytest.mark.parametrize('field',['include','exclude','file_include','file_exclude'])
def test_aggregate_app_root_selection_refuses_independent_of_existence(workflow,present,field):
    from native_scope import Selection
    adapter,root,_=workflow
    if present:(root/'addon_configs/demo').mkdir(parents=True)
    # Older callers could persist this aggregate rule. Refusal must retain it,
    # without migrating or silently pruning the user's stored configuration.
    adapter.scope.confirm(Selection(include=('addon_configs',)))
    before=adapter.scope.load().encode()
    payload=dict(include=[],exclude=[],file_include=[],file_exclude=[]);payload[field]=['addon_configs']
    with pytest.raises(GitFailure) as refused:adapter.confirm(payload)
    assert refused.value.diagnostic_code=='scope_root_unsupported'
    assert adapter.scope.load().encode()==before


def test_supported_live_home_and_app_folder_roots_remain_selectable(workflow):
    adapter,root,_=workflow;(root/'addon_configs/demo').mkdir(parents=True)
    adapter.confirm(dict(include=['homeassistant','addon_configs/demo'],exclude=[]))
    assert adapter.scope.load().selected('homeassistant/configuration.yaml')
    assert adapter.scope.load().selected('addon_configs/demo/config.yaml')


@pytest.mark.parametrize('fault',['neighbor','symlink','gitlink','private','malformed','exact-directory'])
def test_missing_selection_include_requires_exact_or_eligible_descendant(workflow,fault):
    from native_scope import Selection
    adapter,_,_=workflow;adapter.prepare({})
    path=b'homeassistant/gone';leaf=path+b'/file.yaml';mode=b'100644'
    if fault=='neighbor':leaf=path+b'-neighbor/file.yaml'
    elif fault=='symlink':mode=b'120000'
    elif fault=='gitlink':mode=b'160000'
    elif fault=='private':leaf=path+b'/secrets.yaml'
    elif fault=='malformed':leaf=path+b'/../file.yaml'
    selection=Selection(file_include=(path.decode(),)) if fault=='exact-directory' else Selection(include=(path.decode(),))
    with mock.patch.object(adapter,'_tree',return_value={leaf:(mode,b'a'*40)}),mock.patch.object(adapter,'_verify_index'):
        with pytest.raises(GitFailure) as refused:adapter.validate_selection(selection)
    assert refused.value.diagnostic_code=='scope_path_missing'
    assert refused.value.diagnostic_context=={'path':path.decode()}


@pytest.mark.parametrize('fault',['leaf-link','parent-link','file-parent','fifo','permission'])
def test_absent_selection_deny_never_hides_unsafe_or_unreadable_live_paths(workflow,fault):
    from native_scope import Selection
    adapter,root,_=workflow;target=root/'homeassistant/unsafe';path='homeassistant/unsafe'
    if fault=='leaf-link':target.symlink_to(root/'homeassistant/configuration.yaml')
    elif fault=='parent-link':target.symlink_to(root/'homeassistant',target_is_directory=True);path+='/missing'
    elif fault=='file-parent':target.write_text('fixture');path+='/missing'
    elif fault=='fifo':os.mkfifo(target)
    before=adapter.scope.load().encode()
    if fault=='permission':
        with mock.patch.object(adapter.paths,'validate_live_path',side_effect=__import__('native_paths').InvalidPath('Unavailable')),mock.patch('native_workflow._observe',side_effect=PermissionError('PRIVATE-CANARY')):
            with pytest.raises(PermissionError):adapter.validate_selection(Selection(exclude=(path,)))
    else:
        with pytest.raises((ValueError,GitFailure)):adapter.validate_selection(Selection(exclude=(path,)))
    assert adapter.scope.load().encode()==before


def context(adapter):
    ctx = AppContext(data_dir=adapter.data.parent, native_workflow=adapter)
    ctx.repair_startup_state()
    if getattr(adapter,'prepared_authority',None) is not None:
        # This trusted in-process fixture prepared before creating its context.
        adapter.prepared_generation=ctx.read_state()['operation_generation']
    return ctx


def envelope(ctx, command, payload=None):
    return dict(command_id=str(uuid.uuid4()), command=command, generation=ctx.read_state()['operation_generation'], payload=payload or {})


def test_claim_replay_busy_stale_failure_release_and_legacy_isolation(workflow):
    adapter, _, _ = workflow
    ctx = context(adapter)
    fields = dict(apply_backup_refusal={'old':'apply'}, preview_backup_refusal={'old':'preview'}, preview_backup_check={'old':'check'})
    ctx.write_state(fields)
    request = envelope(ctx, 'native_prepare')
    result = web.dispatch_command(ctx, 'native_prepare', request)
    assert result['ok'], result
    assert {key:ctx.read_state()[key] for key in fields} == fields
    with mock.patch.object(adapter, 'prepare', side_effect=AssertionError('replayed')):
        assert web.dispatch_command(ctx, 'native_prepare', request)['duplicate']
    invalid = envelope(ctx, 'native_preview')
    assert not web.dispatch_command(ctx, 'native_preview', invalid)['ok']
    assert ctx.run_lock.acquire(blocking=False)
    ctx.run_lock.release()
    request = envelope(ctx, 'native_prepare')
    request['generation'] = -1
    assert not web.dispatch_command(ctx, 'native_prepare', request)['ok']
    entered, release = threading.Event(), threading.Event()
    original = adapter.prepare
    def held(options, **qualification):
        entered.set()
        assert release.wait(5)
        return original(options, **qualification)
    with mock.patch.object(adapter, 'prepare', held):
        thread = threading.Thread(target=web.dispatch_command, args=(ctx, 'native_prepare', envelope(ctx, 'native_prepare')))
        thread.start()
        assert entered.wait(5)
        assert not web.dispatch_command(ctx, 'native_preview', envelope(ctx, 'native_preview'))['ok']
        assert not web.dispatch_command(ctx, 'native_folders')['ok']
        release.set()
        thread.join(5)
    legacy = envelope(ctx, 'select_internal_ids')
    ctx.claim_command(legacy['command_id'], 'disk_usage', legacy['generation'], {})
    assert all(ctx.read_state().get(key) is None for key in fields)


def test_input_change_withholds_result(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    import native_workflow
    original = native_workflow.NativePreview.read
    def changed(reader, *args, **kwargs):
        result = original(reader, *args, **kwargs)
        (root / 'homeassistant' / 'configuration.yaml').write_text('changed again\n')
        return result
    with mock.patch.object(native_workflow.NativePreview, 'read', changed):
        with pytest.raises(GitFailure, match='Inputs changed'):
            adapter.preview()


def test_native_policy_tracked_rules_info_exclude_and_global_suppression(workflow, tmp_path, monkeypatch):
    adapter, root, source = workflow
    (source / 'homeassistant' / 'tracked.tmp').write_text('tracked old\n')
    git(source, 'add', '-f', 'homeassistant/tracked.tmp')
    git(source, 'commit', '-m', 'Track ignored-looking file')
    (root / 'homeassistant' / 'tracked.tmp').write_text('tracked new\n')
    global_ignore = tmp_path / 'global-ignore'
    global_ignore.write_text('*.yaml\n')
    global_config = tmp_path / 'global-config'
    global_config.write_text('[core]\n excludesFile = ' + str(global_ignore) + '\n')
    monkeypatch.setenv('GIT_CONFIG_GLOBAL', str(global_config))
    adapter.prepare({})
    info = adapter.git.git_dir / 'info'
    info.mkdir(exist_ok=True)
    (info / 'exclude').write_text('local-only.yaml\n')
    (root / 'homeassistant' / 'local-only.yaml').write_text('hidden\n')
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    result = adapter.preview()
    patches = {p['path']:p['patch'] for p in result['patches']}
    assert 'tracked new' in patches['homeassistant/tracked.tmp']
    assert 'homeassistant/new.yaml' in patches
    blocked = next(p for p in result['blocked'] if p['path'].endswith('local-only.yaml'))
    assert blocked['policy'].endswith('info/exclude')
    assert any(p['status'] == 'native metadata policy' for p in result['policies'])


def test_metadata_only_history_and_creation_observations(workflow):
    adapter, root, source = workflow
    from native_metadata import Manifest, Record
    (source / '.ha-ops').mkdir()
    (source / '.ha-ops' / 'permissions.json').write_bytes(Manifest((
        Record('homeassistant', 'directory', 123, 456, 0o750),
        Record('homeassistant/configuration.yaml', 'file', 123, 456, 0o640),
    )).encode())
    git(source, 'add', '.ha-ops')
    git(source, 'commit', '-m', 'Historical numeric metadata')
    (root / 'homeassistant' / 'configuration.yaml').write_text('old\n')
    (root / 'homeassistant' / 'configuration.yaml').chmod(0o600)
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    result = adapter.preview()
    row = next(r for r in result['metadata'] if r['path'].endswith('configuration.yaml'))
    assert row['before'] == dict(uid=123,gid=456,mode='0640',kind='file')
    assert row['after']['mode'] == '0600'
    assert not next(p for p in result['patches'] if p['path'].endswith('configuration.yaml'))['patch']
    new = next(r for r in result['metadata'] if r['path'].endswith('new.yaml'))
    assert new['before'] is None and isinstance(new['after']['uid'], int)


def test_unrelated_legacy_layout_preserved_and_affected_selection_refused(workflow):
    adapter, root, source = workflow
    (source / 'addons' / 'old_slug').mkdir(parents=True)
    (source / 'addons' / 'old_slug' / 'options.json').write_text('{}')
    git(source, 'add', 'addons')
    git(source, 'commit', '-m', 'Legacy repository-only entry')
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    assert adapter.preview()['patches']
    assert b'addons/old_slug/options.json' in adapter.git._raw(('ls-files','-z'))
    (root / 'addon_configs' / 'actual_mount').mkdir(parents=True)
    adapter.confirm({'include':['addon_configs/actual_mount'], 'exclude':[]})
    with pytest.raises(GitFailure, match='Legacy addons layout'):
        adapter.preview()


@pytest.mark.parametrize('damage', ['assume', 'conflict', 'empty'])
def test_refresh_index_damage_refusal_keeps_bytes(workflow, damage):
    adapter, _, _ = workflow
    adapter.prepare({})
    if damage == 'assume':
        adapter.git._raw(('update-index','--assume-unchanged','--','homeassistant/configuration.yaml'))
    elif damage == 'empty':
        adapter.git._raw(('read-tree','--empty'))
    else:
        oid = adapter._tree(adapter._prepared()['source'])[b'homeassistant/configuration.yaml'][1]
        adapter.git._raw(('update-index','--index-info'),input_bytes=b'100644 '+oid+b' 1\thomeassistant/configuration.yaml\n')
    before = fingerprint(adapter.data)
    assert not adapter.snapshot()['prepared']
    with pytest.raises(GitFailure):
        adapter.prepare({})
    assert fingerprint(adapter.data) == before


def test_corrupt_controls_and_failed_prepare_are_not_ready(workflow):
    adapter, _, source = workflow
    (source / '.ha-ops').mkdir()
    (source / '.ha-ops' / 'permissions.json').write_text('{broken')
    git(source,'add','.ha-ops')
    git(source,'commit','-m','Invalid manifest fixture')
    with pytest.raises(ValueError):
        adapter.prepare({})
    assert not adapter.snapshot()['prepared']
    (source / '.ha-ops' / 'permissions.json').unlink()
    git(source,'add','-A')
    git(source,'commit','-m','Repair fixture')
    with mock.patch('native_workflow.os.replace',side_effect=OSError('fixture interruption')):
        with pytest.raises(OSError):
            adapter.prepare({})
    assert not adapter.snapshot()['prepared']
    assert not (adapter.data / 'prepared.tmp').exists()
    assert not (adapter.data / 'selection.json').exists()


def test_preview_bounds_configuration_and_policy_change(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'], 'exclude':[]})
    with pytest.raises(GitFailure, match='Configured Git source changed'):
        adapter.preview({'repo_branch':'different'})
    with mock.patch.object(adapter.scope,'inventory',side_effect=ValueError('Live inventory entry limit exceeded')):
        with pytest.raises(ValueError, match='limit'):
            adapter.preview()
    import native_workflow
    original = native_workflow.NativePreview.read
    def changed(reader,*args,**kwargs):
        result = original(reader,*args,**kwargs)
        (root / '.gitignore').write_text('new rule\n')
        return result
    with mock.patch.object(native_workflow.NativePreview,'read',changed):
        with pytest.raises(GitFailure, match='Inputs changed'):
            adapter.preview()


def test_native_http_payload_cannot_select_root_or_transport(workflow):
    adapter, _, _ = workflow
    ctx = context(adapter)
    result = web.dispatch_command(ctx, 'native_prepare', envelope(ctx, 'native_prepare',
                                  {'worktree_root':'/','transport':'local-test','remote':'/tmp/foreign'}))
    assert not result['ok']
    assert not adapter.git.git_dir.exists()
    assert ctx.run_lock.acquire(blocking=False)
    ctx.run_lock.release()
    assert not web.dispatch_command(ctx, 'native_confirm_selection', envelope(ctx, 'native_confirm_selection',
                                   {'include':['homeassistant/secrets.yaml'],'exclude':[]}))['ok']
    assert not (adapter.data / 'selection.json').exists()


def test_folder_reads_observe_startup_fence(workflow):
    adapter, _, _ = workflow
    ctx = AppContext(data_dir=adapter.data.parent,native_workflow=adapter)
    ctx.operation_store.begin_repair()
    assert not web.dispatch_command(ctx,'native_folders')['ok']
    ctx.repair_startup_state()
    assert web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    assert web.dispatch_command(ctx,'native_folders')['ok']


def test_unselected_private_and_repository_only_policies_are_never_read(workflow):
    adapter, root, source = workflow
    for name in ('etc/unrelated/.gitignore','homeassistant/.ssh/.gitignore','homeassistant/unselected/.gitignore'):
        path=source / name
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text('private policy\n')
    git(source,'add','-f','.')
    git(source,'commit','-m','Unrelated policy entries')
    (root / 'etc').symlink_to('/etc')
    (root / 'homeassistant' / '.ssh').symlink_to('/etc')
    (root / 'homeassistant' / 'unselected').mkdir()
    (root / 'homeassistant' / 'unselected' / '.gitignore').write_text('not selected\n')
    reads=[]
    original=adapter._read_file
    def observed(binding,path,*args,**kwargs):
        reads.append((Path(binding),os.fsencode(path)))
        return original(binding,path,*args,**kwargs)
    with mock.patch.object(adapter,'_read_file',observed):
        adapter.prepare({})
        adapter.confirm({'include':['homeassistant'],'exclude':['homeassistant/unselected']})
        result=adapter.preview()
    forbidden={b'etc/unrelated/.gitignore',b'homeassistant/.ssh/.gitignore',b'homeassistant/unselected/.gitignore'}
    assert not any(path in forbidden for binding,path in reads if binding==adapter.git.root)
    assert any(p['path']=='homeassistant/configuration.yaml' for p in result['patches'])
    assert b'etc/unrelated/.gitignore' in adapter.git._raw(('ls-files','-z'))


def test_repository_only_odd_names_are_preserved_opaquely(workflow):
    adapter, _, source = workflow
    # Inject raw Git index framing: macOS may refuse non-UTF8 filesystem names.
    blob=subprocess.run(['git','-C',str(source),'hash-object','-w','--stdin'],
                        input=b'repository only\n',capture_output=True,check=True).stdout.strip()
    for name in (b'docs/odd\nname',b'docs/nonutf8-\xff'):
        subprocess.run(['git','-C',str(source),'update-index','-z','--index-info'],
                       input=b'100644 '+blob+b'\t'+name+b'\0',capture_output=True,check=True)
    git(source,'commit','-m','Opaque repository-only names')
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'],'exclude':[]})
    assert adapter.preview()['patches']
    assert b'docs/odd\nname' in adapter.git._raw(('ls-files','-z'))
    assert b'docs/nonutf8-\xff' in adapter.git._raw(('ls-files','-z'))


def test_bounded_source_listing_has_no_unrelated_entry_count_blocker(workflow):
    adapter, _, _ = workflow
    framing=b''.join(b'100644 blob '+b'a'*40+b'\tdocs/item-'+str(n).encode()+b'\0' for n in range(2100))
    with mock.patch.object(adapter.git,'_raw',return_value=framing):
        assert len(adapter._tree('b'*40))==2100


@pytest.mark.parametrize('missing_parent', [False, True])
def test_deleted_only_selection_observes_existing_parent_metadata(workflow, missing_parent):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant/nested'],'exclude':[]})
    (root / 'homeassistant/nested/keep.tmp').unlink()
    (root / 'homeassistant/nested').chmod(0o750)
    if missing_parent:
        (root / 'homeassistant/nested').rmdir()
    before=fingerprint(root),fingerprint(adapter.data)
    result=adapter.preview()
    assert (fingerprint(root),fingerprint(adapter.data))==before
    rows={row['path']:row for row in result['metadata']}
    assert rows['homeassistant/nested/deleted.yaml']['deleted']
    for name in ('homeassistant','homeassistant/nested'):
        if missing_parent and name.endswith('/nested'):
            assert rows[name]['after'] is None
        else:
            info=(root/name).stat()
            assert rows[name]['after']==dict(uid=info.st_uid,gid=info.st_gid,mode=format(info.st_mode & 0o7777,'04o'),kind='directory')


def test_partly_deleted_branch_parents_are_independently_observed(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'],'exclude':[]})
    (root/'homeassistant/nested/keep.tmp').unlink()
    (root/'homeassistant/nested').chmod(0o710)
    result=adapter.preview()
    rows={row['path']:row for row in result['metadata']}
    assert rows['homeassistant/nested']['after']['mode']=='0710'
    assert rows['homeassistant/configuration.yaml']['after'] is not None


def test_file_rows_keep_all_eligible_metadata_and_exact_parent_associations(workflow):
    adapter,root,_=workflow
    adapter.prepare({})
    adapter.confirm({'include':['homeassistant'],'exclude':[]})
    (root/'homeassistant/configuration.yaml').write_text('old\n')
    (root/'homeassistant/configuration.yaml').chmod(0o600)
    result=adapter.preview()
    rows={row['path']:row for row in result['patches']}
    file=rows['homeassistant/configuration.yaml']
    assert file['patch']==''
    assert file['intraline']['status']=='unchanged'
    assert file['metadata']['after']['mode']=='0600'
    assert [r['path'] for r in file['parents']]==['homeassistant']
    deleted=rows['homeassistant/nested/deleted.yaml']
    assert deleted['metadata']['deleted']
    assert [r['path'] for r in deleted['parents']]==['homeassistant','homeassistant/nested']
    assert rows['homeassistant/new.yaml']['metadata']['before'] is None
    assert not any('selected' in row for row in result['patches'])


def test_contract_bounded_source_does_not_gain_a_smaller_raw_index_limit(workflow):
    w,root,source=workflow
    blob=git(source,'rev-parse','HEAD:homeassistant/configuration.yaml').strip()
    rows=b''.join(b'100644 '+blob+b'\tdoc'+str(n).zfill(5).encode()+b'\n' for n in range(16000))
    subprocess.run(['git','-C',str(source),'update-index','--index-info'],input=rows,capture_output=True,check=True)
    git(source,'commit','-m','Bounded repository-only entries')
    tree=git(source,'ls-tree','-r','-z','HEAD')
    listed=git(source,'ls-files','-v','--stage','-z')
    assert len(tree)<1024*1024 and len(listed)<1024*1024
    assert (source/'.git/index').stat().st_size>1024*1024
    result=w.prepare({})
    assert result['prepared'],result


def test_index_snapshot_budget_is_separate_from_control_files(workflow):
    from native_git import GitFailure
    from native_workflow import MAX_INDEX_BYTES
    w,root,source=workflow;w.data.mkdir(parents=True)
    control=w.data/'control.json'
    with control.open('wb') as stream:stream.truncate(1024*1024+1)
    with pytest.raises(GitFailure):w._read_file(w.data,b'control.json')
    w.git.git_dir.mkdir()
    index=w.git.git_dir/'index'
    with index.open('wb') as stream:stream.truncate(MAX_INDEX_BYTES+1)
    with pytest.raises(GitFailure):w._index_snapshot()


def test_bounded_index_observation_retries_short_reads(workflow):
    w,root,source=workflow;w.prepare({});expected=(w.git.git_dir/'index').read_bytes();read=os.read
    with mock.patch('native_workflow.os.read',side_effect=lambda fd,size:read(fd,min(size,17))):
        assert w._index_snapshot()==expected


def test_tree_index_observes_ordinary_staging_without_live_content_or_writes(workflow, monkeypatch):
    adapter, root, _ = workflow
    adapter.prepare({})
    folder = root / 'homeassistant' / '.storage'
    folder.mkdir()
    for name in ('auth', 'core.config', 'literal[?]*.yaml', 'žluťoučký.yaml'):
        (folder / name).write_text('Synthetic private/eligible fixture')
    (root / 'homeassistant' / '.cloud').mkdir()
    (root / 'homeassistant' / '.cloud' / 'token').write_text('Synthetic cloud fixture')
    adapter.git._raw(('add', '-f', '--', 'homeassistant/.storage/auth', 'homeassistant/.storage/literal[?]*.yaml', 'homeassistant/.storage/žluťoučký.yaml'))
    adapter.git._raw(('update-index', '--force-remove', '--', 'homeassistant/configuration.yaml'))
    index = adapter.git.git_dir / 'index'
    before = index.read_bytes(), index.stat(), fingerprint(root)
    raw_open = os.open
    opened = []
    def observe_open(path, flags, *args, **kwargs):
        # All live opens are directory descriptors, never regular-file contents.
        if not flags & os.O_DIRECTORY:
            opened.append(os.fsdecode(path))
        return raw_open(path, flags, *args, **kwargs)
    monkeypatch.setattr(os, 'open', observe_open)
    rows = {row['name']: row for row in adapter.tree('homeassistant/.storage', 0, 50)['items']}
    assert rows['auth']['index'] == 'In Git index'
    assert rows['auth']['tracked'] is True
    assert rows['core.config']['tracked'] is False
    assert not rows['auth']['eligible'] and not rows['auth']['selectable']
    assert rows['auth']['reason'] == 'Excluded by policy · Known storage credentials'
    assert rows['core.config']['eligible'] and not rows['core.config']['selectable']
    assert rows['core.config']['index'] == 'Not in Git index'
    assert rows['literal[?]*.yaml']['index'] == rows['žluťoučký.yaml']['index'] == 'In Git index'
    home = {row['name']: row for row in adapter.tree('homeassistant', 0, 50)['items']}
    assert home['configuration.yaml']['index'] == 'Not in Git index'
    assert home['configuration.yaml']['tracked'] is False
    assert home['.cloud']['reason'] == 'Excluded by policy · Known cloud credentials'
    assert home['.storage']['index'] == 'Contains files in Git index'
    assert not any(name in {'auth', 'core.config', 'token', 'configuration.yaml'} for name in opened)
    after = index.stat()
    assert (index.read_bytes(), after.st_mode, after.st_mtime_ns, after.st_ino, fingerprint(root)) == (before[0], before[1].st_mode, before[1].st_mtime_ns, before[1].st_ino, before[2])


@pytest.mark.parametrize('damage', ['missing', 'corrupt', 'unreadable', 'oversized', 'symlink'])
def test_tree_index_unavailable_is_never_reported_as_absence(workflow, damage):
    adapter, root, _ = workflow
    adapter.prepare({})
    index = adapter.git.git_dir / 'index'
    if damage == 'missing': index.unlink()
    elif damage == 'corrupt': index.write_bytes(b'not an index')
    elif damage == 'unreadable': index.chmod(0)
    elif damage == 'oversized':
        with index.open('wb') as output: output.truncate(8 * 1024 * 1024 + 1)
    else:
        index.unlink()
        index.symlink_to(root / 'homeassistant/configuration.yaml')
    rows = adapter.tree('homeassistant', 0, 50)['items']
    assert rows and all(row['index'] == 'Git index unavailable' and row['tracked'] is None for row in rows)


def test_tree_valid_empty_index_and_diagnostic_failures(workflow, monkeypatch):
    adapter, _, _ = workflow
    adapter.prepare({})
    adapter.git._raw(('read-tree', '--empty'))
    assert all(row['index'] == 'Not in Git index' for row in adapter.tree('homeassistant', 0, 50)['items'])
    import native_workflow
    raw = native_workflow.NativeGit._raw
    calls = []
    def fail(self, command, **kwargs):
        calls.append(command)
        if command[0] == 'ls-files': raise GitFailure('Synthetic output limit/timeout')
        return raw(self, command, **kwargs)
    monkeypatch.setattr(native_workflow.NativeGit, '_raw', fail)
    assert all(row['index'] == 'Git index unavailable' for row in adapter.tree('homeassistant', 0, 50)['items'])
    assert sum(command[0] == 'ls-files' for command in calls) == 1
    assert all(command[0] not in {'add', 'update-index', 'read-tree', 'status'} for command in calls)


def test_tree_inventory_context_only_on_root_refresh_dispatch(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    ctx = context(adapter)
    calls = []
    ctx.tree_inventory = lambda deadline: calls.append(deadline) or dict(complete=True, addons={}, repositories={})
    initial = web.dispatch_command(ctx, 'native_tree', dict(page=0, page_size=50))
    assert initial['ok'] and initial['inventory']['complete']
    assert (initial['path'], initial['page'], initial['page_size']) == ('', 0, 50)
    assert web.dispatch_command(ctx, 'native_tree', dict(path='homeassistant', page=0, page_size=50))['ok']
    assert web.dispatch_command(ctx, 'native_tree', dict(page=1, page_size=50))['ok']
    assert len(calls) == 1
    ctx.tree_inventory = lambda deadline: (_ for _ in ()).throw(RuntimeError('unavailable'))
    assert web.dispatch_command(ctx, 'native_tree', dict(page=0, page_size=50))['inventory']['complete'] is False


@pytest.mark.parametrize('addons,complete', [([], True), ([{'slug':'one','state':'started'}], True),
    (None, False), ([{'name':'missing'}], False), ([{'slug':'one'},{'slug':'one'}], False),
    ([{'slug':'../bad'}], False), ([None], False)])
def test_tree_supervisor_inventory_complete_validation(addons, complete):
    import supervisor, time
    calls = []
    def observe(path, remaining):
        calls.append((path, remaining))
        return 200, dict(result='ok',data={'addons':addons} if path == '/addons' else {'repositories':[{'slug':'one','name':'Repository'}]})
    value = supervisor.tree_inventory(observe, time.monotonic() + 7)
    assert value['complete'] is complete
    assert calls[0][0] == '/addons' and 0 < calls[0][1] <= 7
    assert len(calls) == (2 if complete else 1)
    if complete: assert value['repositories'] == {'one':'Repository'}


def test_tree_inventory_optional_repository_and_shared_budget():
    import supervisor, time
    calls = []
    def observe(path, remaining):
        calls.append(remaining)
        if path == '/store/repositories': raise RuntimeError('unavailable')
        time.sleep(.01)
        return 200, dict(result='ok', data={'addons':[{'slug':'local_one'}]})
    value = supervisor.tree_inventory(observe, time.monotonic() + 1)
    assert value == dict(complete=True, addons={'local_one':{}}, repositories={})
    assert calls[1] < calls[0]
    assert not supervisor.tree_inventory(observe, time.monotonic() - 1)['complete']
    assert len(calls) == 2


def test_native_tree_http_validation_startup_busy_and_recovery(workflow):
    import io
    from email.message import Message
    adapter, _, _ = workflow
    ctx = context(adapter)
    inventory_calls = []
    ctx.tree_inventory = lambda deadline: inventory_calls.append(deadline) or dict(complete=True, addons={}, repositories={})
    handler_type = web.create_handler(ctx)
    def get(query):
        handler = handler_type.__new__(handler_type)
        handler.path = '/api/hassio_ingress/fixture/native-tree' + query
        handler.command = 'GET'
        handler.request_version = 'HTTP/1.1'
        handler.requestline = 'GET ' + handler.path + ' HTTP/1.1'
        handler.client_address = ('127.0.0.1', 1)
        handler.headers = Message()
        handler.wfile = io.BytesIO()
        handler.log_message = lambda *args: None
        handler.do_GET()
        headers, body = handler.wfile.getvalue().split(b'\r\n\r\n', 1)
        return int(headers.split()[1]), json.loads(body)
    for query in ('', '?page=0', '?page=bad&page_size=50', '?page=0&page=1&page_size=50', '?page=0&page_size=50&extra=1'):
        assert get(query)[0] == 400
    for query in ('?path=../outside&page=0&page_size=50', '?page=-1&page_size=50', '?page=0&page_size=101'):
        assert get(query)[0] == 409
    assert not inventory_calls
    assert web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    status, value = get('?page=0&page_size=50')
    assert status == 200 and value['items'] and value['inventory']['complete']
    assert len(inventory_calls) == 1
    ctx.operation_store.begin_repair()
    assert get('?page=0&page_size=50')[0] == 409
    ctx.repair_startup_state()
    assert ctx.run_lock.acquire(blocking=False)
    try: assert get('?page=0&page_size=50')[0] == 409
    finally: ctx.run_lock.release()
    ctx.claim_command(str(uuid.uuid4()), 'disk_usage', ctx.read_state()['operation_generation'], {})
    assert get('?page=0&page_size=50')[0] == 409
    assert len(inventory_calls) == 1
    assert ctx.run_lock.acquire(blocking=False)
    ctx.run_lock.release()


@pytest.mark.parametrize('compact', [False, True])
def test_proposed_cleanup_diff_is_array_only_bound_and_read_only(workflow, compact):
    import registry_cleanup
    adapter, root, _ = workflow
    ctx = context(adapter)
    ctx.config_dir = root / 'homeassistant'
    storage = ctx.config_dir / '.storage'
    storage.mkdir(exist_ok=True)
    devices = [{'id':'removed-device', 'all_values':['žluťoučký', {'text':'<script>exact</script>'}]}]
    entities = [{'entity_id':'sensor.removed', 'unknown':{'all':'retained exactly'}}]
    for name, active, deleted in [('device', 'devices', devices), ('entity', 'entities', entities)]:
        data = {'version':1, 'secret_canary':'TOP_LEVEL_ACTIVE_CANARY', 'data':{active:[{'id':'ACTIVE_CANARY'}], 'deleted_'+active:deleted}}
        (storage / ('core.'+name+'_registry')).write_text(json.dumps(data, ensure_ascii=False, indent=None if compact else 2))
    preview = registry_cleanup.build_deleted_devices_preview(ctx.config_dir)
    ctx.write_state({'last_deleted_devices_fingerprint':preview['fingerprint'], 'last_deleted_devices_generated_at':'fixture-generation', 'last_deleted_devices_command_id':'check-A', 'last_deleted_devices_count':2})
    body = dict(fingerprint=preview['fingerprint'], generated_at='fixture-generation', owner='check-A')
    before = fingerprint(root), fingerprint(adapter.data)
    forbidden = mock.Mock(side_effect=AssertionError('read must not write'))
    with mock.patch.object(ctx, 'clear_deleted_devices', forbidden), mock.patch.object(ctx, 'create_deleted_devices_rollback', forbidden), mock.patch.object(ctx, 'core_stop', forbidden), mock.patch.object(ctx, 'core_start', forbidden), mock.patch.object(ctx, 'create_ha_backup', forbidden):
        result = web.dispatch_command(ctx, 'deleted_devices_preview_diff_get', body)
    assert result['ok'], result
    assert (fingerprint(root), fingerprint(adapter.data)) == before
    assert result['owner'] == 'check-A'
    patch = result['diff']
    assert 'ACTIVE_CANARY' not in patch and 'TOP_LEVEL_ACTIVE_CANARY' not in patch
    assert 'data.deleted_devices' in patch and 'data.deleted_entities' in patch and '+[]' in patch
    for value in ('removed-device', 'žluťoučký', '<script>exact</script>', 'sensor.removed', 'retained exactly'):
        assert value in patch
    for invalid in ({}, {**body,'owner':'check-B'}, {**body,'fingerprint':''}, {**body,'generated_at':'old'}):
        assert not web.dispatch_command(ctx, 'deleted_devices_preview_diff_get', invalid)['ok']
    original = registry_cleanup.proposed_deleted_devices_diff
    def replaced(*args):
        diff = original(*args)
        ctx.write_state({'last_deleted_devices_command_id':'check-B'})
        return diff
    with mock.patch.object(registry_cleanup, 'proposed_deleted_devices_diff', replaced):
        rejected = web.dispatch_command(ctx, 'deleted_devices_preview_diff_get', body)
    assert not rejected['ok'] and 'diff' not in rejected


def test_deleted_preview_counts_actual_tombstones_and_bluetooth_addresses():
    import registry_cleanup as r
    devices = [
        {'id':'kitchen-a', 'name':'Kitchen Bluetooth', 'identifiers':[], 'connections':[['bluetooth','AA:BB:CC:DD:11:22']]},
        {'id':'kitchen-b', 'name':'Kitchen Bluetooth', 'identifiers':[], 'connections':[['bluetooth','aa:bb:cc:dd:33:44']]},
        {'id':'mixed', 'name':'Mixed device'},
    ]
    entity_data = {'data':{
        'entities':[{'entity_id':'sensor.active', 'device_id':'mixed'}],
        'deleted_entities':[
            {'entity_id':'sensor.removed', 'device_id':'mixed'},
            {'entity_id':'sensor.p1s_01_temperature'},
            {'entity_id':'sensor.p1s_01_humidity'},
            {'entity_id':'sensor.orphan'},
        ],
    }}
    tree = r.build_deleted_devices_tree_from_data({'data':{'devices':[{'id':'active-p1s'}], 'deleted_devices':devices}}, entity_data)
    groups = {group['device']['id']: group for group in tree['device_groups']}
    for device_id, address in [('kitchen-a','AA:BB:CC:DD:11:22'), ('kitchen-b','AA:BB:CC:DD:33:44')]:
        assert groups[device_id]['device']['label'] == 'Kitchen Bluetooth'
        assert groups[device_id]['device']['bluetooth_address'] == address
        assert groups[device_id]['counts'] == {'deleted_devices':1, 'deleted_entities':0, 'active_entities':0}
    assert groups['mixed']['counts'] == {'deleted_devices':1, 'deleted_entities':1, 'active_entities':1}
    assert groups['mixed']['active_entities'][0]['entity_id'] == 'sensor.active'
    assert groups['p1s_01']['counts'] == {'deleted_devices':0, 'deleted_entities':2, 'active_entities':0}
    assert tree['orphan_entity_groups'][0]['counts'] == {'deleted_devices':0, 'deleted_entities':1}
    assert sum(group['counts']['deleted_devices'] for group in tree['device_groups']) == len(devices)
    assert 'AA:BB:CC:DD:11:22' in json.dumps(tree)
    for invalid in [None, [], ['bluetooth'], ['bluetooth','AA:BB:CC:DD:11:22','extra'], ['mac','AA:BB:CC:DD:11:22'], ['bluetooth','prefix AA:BB:CC:DD:11:22'], ['bluetooth',42]]:
        assert r._device_display({'connections':[invalid]}, {})['bluetooth_address'] == ''
    for invalid_connections in [None, 42, 'AA:BB:CC:DD:11:22', {'bluetooth':'AA:BB:CC:DD:11:22'}]:
        assert r._device_display({'connections':invalid_connections}, {})['bluetooth_address'] == ''


def test_deleted_tree_real_links_precede_inference_and_preserve_occurrences():
    import copy
    from collections import Counter
    import registry_cleanup as r

    devices = {'data': {'devices': [
        {'id': 'current', 'name': 'P1S', 'name_by_user': 'Printer'},
        {'id': 'longer', 'name': 'P1S 01'},
        {'id': 'fan', 'name': 'WC Fan'},
        {'id': 'blank', 'model': 'Tempting Model'},
        {'id': 'tie-a', 'name': 'Tied Name'},
        {'id': 'tie-b', 'name': 'tied-name'},
        {'id': 'collision-current', 'name': 'Probable Group'},
    ], 'deleted_devices': [
        {'id': 'deleted', 'name': 'Old Sensor', 'identifiers': [['mqtt', 'zigbee2mqtt_0x00124B000000ABCD']]},
        {'id': 'probable_group', 'name': 'Unrelated'},
        {'id': 'duplicate-device', 'name': 'Duplicate A'},
        {'id': 'duplicate-device', 'name': 'Duplicate B'},
        {'id': '', 'name': 'Blank A'}, {'id': '', 'name': 'Blank B'},
    ]}}
    leaves = [
        {'id': 'direct-current', 'entity_id': 'sensor.p1s_01_direct', 'device_id': 'current'},
        {'id': 'direct-deleted', 'entity_id': 'sensor.p1s_01_other', 'device_id': 'deleted'},
        {'id': 'dangling', 'entity_id': 'sensor.p1s_01_dangling', 'device_id': 'missing', 'unique_id': 'z2m_0x00124B000000ABCD_lqi'},
        {'id': 'longest', 'entity_id': 'sensor.p1s_01_temperature'},
        {'id': 'short', 'entity_id': 'sensor.p1s_temperature'},
        {'id': 'alias', 'entity_id': 'sensor.printer_temperature'},
        {'id': 'fan', 'entity_id': 'fan.wc_fan_speed'},
        {'id': 'near-prefix', 'entity_id': 'sensor.wc_fantastic'},
        {'id': 'model-only', 'entity_id': 'sensor.tempting_model_temperature'},
        {'id': 'tie', 'entity_id': 'sensor.tied_name_temperature'},
        {'id': 'ieee', 'entity_id': 'sensor.opaque', 'unique_id': 'z2m_0x00124B000000ABCD_lqi'},
        {'id': 'ambiguous-id', 'entity_id': 'sensor.unrelated', 'device_id': 'duplicate-device'},
        {'id': 'duplicate-leaf', 'entity_id': 'sensor.probable_group_temperature'},
        {'id': 'duplicate-leaf', 'entity_id': 'sensor.probable_group_temperature'},
    ]
    entities = {'data': {'entities': [{'entity_id': 'sensor.active', 'device_id': 'deleted'}], 'deleted_entities': leaves}}
    before = copy.deepcopy((devices, entities))
    for device_order in (devices['data']['devices'], list(reversed(devices['data']['devices']))):
        fixture = copy.deepcopy(devices)
        fixture['data']['devices'] = device_order
        tree = r.build_deleted_devices_tree_from_data(fixture, entities, rows=[{'id': 'duplicate-device', 'recovered_name': 'Wrong shared history'}])
        duplicates = [group for group in tree['device_groups'] if group['device']['id'] == 'duplicate-device']
        assert [group['device']['label'] for group in duplicates] == ['Duplicate A', 'Duplicate B']
        destinations = {}
        all_leaves = []
        for group in tree['device_groups'] + tree['orphan_entity_groups']:
            all_leaves.extend(group['deleted_entities'])
            for leaf in group['deleted_entities']:
                destinations[leaf['id']] = (group, leaf)
        assert Counter(leaf['id'] for leaf in all_leaves) == Counter(leaf['id'] for leaf in leaves)
        assert sum(group['counts']['deleted_devices'] for group in tree['device_groups']) == 6
        for leaf_id, device_id, association in [('direct-current', 'current', 'registry_id'), ('direct-deleted', 'deleted', 'registry_id'), ('longest', 'longer', 'inferred_name'), ('short', 'current', 'inferred_name'), ('alias', 'current', 'inferred_name'), ('fan', 'fan', 'inferred_name'), ('ieee', 'deleted', 'zigbee_ieee')]:
            group, leaf = destinations[leaf_id]
            assert group['device']['id'] == device_id
            assert leaf['association']['kind'] == association
        for leaf_id in ('dangling', 'near-prefix', 'model-only', 'tie', 'ambiguous-id'):
            assert destinations[leaf_id][0] in tree['orphan_entity_groups']
        assert destinations['dangling'][0]['device_id'] == 'missing'
        assert destinations['duplicate-leaf'][0]['kind'] == 'synthetic_group'
        assert destinations['duplicate-leaf'][0]['device']['id'] == 'probable_group'
        enrichment = r.build_deleted_devices_enrichment_from_tree(tree)
        assert set(item['id'] for item in enrichment['devices']) == {'deleted', 'probable_group', 'duplicate-device'}
        sanitized = r.sanitize_manifest_deleted_devices_enrichment(enrichment)
        assert next(item for item in sanitized['devices'] if item['id'] == 'probable_group')['recovered_name'] == 'Unrelated'
    assert (devices, entities) == before
    device_only = r.build_deleted_devices_tree_from_data(devices)
    assert len(device_only['device_groups']) == 6
    assert device_only['counts']['deleted_entities'] == 0


def test_deleted_tree_links_shared_config_entry_only_with_unique_identifier_owner():
    import registry_cleanup as r

    hacs = {'id': 'hacs-device', 'config_entry_id': 'marketplace-entry',
            'identifiers': [['hacs', 'historical-hacs-id']]}
    sibling = {'id': 'marketplace-sibling', 'name': 'mini-graph-card',
               'config_entry_id': 'marketplace-entry', 'identifiers': [['marketplace', 'card-id']]}
    devices = {'data': {'devices': [sibling], 'deleted_devices': [hacs]}}
    entities = {'data': {'entities': [], 'deleted_entities': [
        {'id': 'linked', 'entity_id': 'switch.hacs_pre_release', 'config_entry_id': 'marketplace-entry'},
        {'id': 'wrong-entry', 'entity_id': 'switch.hacs_other', 'config_entry_id': 'different-entry'},
        {'id': 'dangling-id', 'entity_id': 'switch.hacs_test', 'device_id': 'missing-device',
         'config_entry_id': 'marketplace-entry'},
    ]}}
    tree = r.build_deleted_devices_tree_from_data(devices, entities,
        rows=[{'id': 'hacs-device', 'recovered_name': 'HACS'}])
    group = next(group for group in tree['device_groups'] if group['device']['id'] == 'hacs-device')
    assert [leaf['id'] for leaf in group['deleted_entities']] == ['linked']
    assert group['deleted_entities'][0]['association'] == {
        'kind': 'inferred_config_entry_identifier', 'matched_prefix': 'hacs'}
    assert sorted(leaf['id'] for group in tree['orphan_entity_groups']
                  for leaf in group['deleted_entities']) == ['dangling-id', 'wrong-entry']
    devices['data']['devices'].append({'id': 'duplicate-hacs', 'config_entry_id': 'marketplace-entry',
                                       'identifiers': [['hacs', 'second-id']]})
    ambiguous = r.build_deleted_devices_tree_from_data(devices, entities)
    assert all(leaf['id'] != 'linked' for group in ambiguous['device_groups']
               for leaf in group['deleted_entities'])
    assert any(leaf['id'] == 'linked' for group in ambiguous['orphan_entity_groups']
               for leaf in group['deleted_entities'])


def test_deleted_tree_pending_uses_raw_snapshot_names_without_history_budget_drift(tmp_path):
    import copy
    import registry_cleanup as r

    storage = tmp_path / 'config' / '.storage'
    storage.mkdir(parents=True)
    deleted = [{'id': f'd{index}'} for index in range(201)]
    devices = {'data': {'devices': [{'id': 'current', 'name': 'P1S'}], 'deleted_devices': deleted}}
    long_name = 'Recovered ' + 'x' * 170
    rows = [{'id': 'd200', 'recovered_name': 'Recovered P1S'}, {'id': 'd199', 'recovered_name': long_name}]
    entities = {'data': {'entities': [], 'deleted_entities': [
        {'id': 'history-only', 'entity_id': 'sensor.recovered_p1s_temperature'},
        {'id': 'history-long', 'entity_id': 'sensor.' + r._semantic_slug(long_name) + '_temperature'},
        {'id': 'current-name', 'entity_id': 'sensor.p1s_01_temperature'},
    ]}}
    for name, data in [('device', devices), ('entity', entities)]:
        (storage / f'core.{name}_registry').write_text(json.dumps(data))
    initial = copy.deepcopy((devices, entities))
    preview = r.build_deleted_devices_tree_from_data(devices, entities, rows=rows)
    enrichment = r.build_deleted_devices_enrichment_from_tree(preview)
    registry_bytes = [(storage / f'core.{name}_registry').read_bytes() for name in ('device', 'entity')]
    raw_diff = r.proposed_deleted_devices_diff(storage.parent, r.device_registry_fingerprint(storage.parent))
    assert 'current-name' in raw_diff and 'history-only' in raw_diff
    assert '"current"' not in raw_diff and '"name": "P1S"' not in raw_diff
    assert registry_bytes == [(storage / f'core.{name}_registry').read_bytes() for name in ('device', 'entity')]
    rollback = r.create_deleted_devices_rollback(storage.parent, tmp_path / 'work', r.device_registry_fingerprint(storage.parent), enrichment=enrichment)
    devices['data']['devices'][0]['name'] = 'Renamed after review'
    (storage / 'core.device_registry').write_text(json.dumps(devices))
    pending = r.build_deleted_devices_pending_tree(storage.parent, rollback['path'])
    def relationships(tree):
        return sorted((leaf['id'], group.get('kind'), (group.get('device') or {}).get('id', group.get('device_id')), leaf.get('association', {}).get('kind'))
                      for group in tree['device_groups'] + tree['orphan_entity_groups'] for leaf in group['deleted_entities'])
    assert relationships(preview) == relationships(pending)
    current = next(group for group in pending['device_groups'] if group['kind'] == 'current_device')
    assert current['device']['label'] == 'P1S'
    assert [leaf['id'] for leaf in current['deleted_entities']] == ['current-name']
    assert all(not leaf.get('association') for group in preview['orphan_entity_groups'] for leaf in group['deleted_entities'])
    assert initial[1] == entities
    # The optional history budget may change labels, never grouping or targets.
    assert len(enrichment['devices']) == 200
    assert pending['counts']['deleted_devices'] == 201


def test_proposed_cleanup_diff_missing_malformed_stale_and_bounds(tmp_path, monkeypatch):
    import registry_cleanup as r
    storage = tmp_path / '.storage'
    storage.mkdir()
    device = storage / 'core.device_registry'
    entity = storage / 'core.entity_registry'
    device.write_text(json.dumps({'data':{'devices':[],'deleted_devices':[{'id':'deleted'}]}}))
    expected = r.device_registry_fingerprint(tmp_path)
    # Match the established text fingerprint semantics for CRLF registries.
    device.write_bytes(device.read_bytes().replace(b'}', b'}\r\n'))
    expected = r.device_registry_fingerprint(tmp_path)
    before = fingerprint(tmp_path)
    assert 'deleted' in r.proposed_deleted_devices_diff(tmp_path, expected)
    assert fingerprint(tmp_path) == before and not entity.exists()
    with pytest.raises(RuntimeError, match='changed'):
        r.proposed_deleted_devices_diff(tmp_path, 'stale')
    entity.write_text('{')
    with pytest.raises(RuntimeError):
        r.proposed_deleted_devices_diff(tmp_path, expected)
    entity.unlink()
    monkeypatch.setattr(r, 'PROPOSED_DIFF_MAX_BYTES', 8)
    with pytest.raises(RuntimeError, match='too large'):
        r.proposed_deleted_devices_diff(tmp_path, expected)
    monkeypatch.setattr(r, 'PROPOSED_DIFF_MAX_BYTES', 1024 * 1024)
    actual = r.device_registry_fingerprint
    with mock.patch.object(r, 'device_registry_fingerprint', return_value='changed-during-generation'):
        with pytest.raises(RuntimeError, match='changed'):
            r.proposed_deleted_devices_diff(tmp_path, expected)
    device.write_text(json.dumps({'data':{'devices':[],'deleted_devices':[]}}))
    assert r.proposed_deleted_devices_diff(tmp_path, actual(tmp_path)) == ''


def test_preview_diagnostics_progress_is_finite_and_optional(workflow):
    adapter, root, _ = workflow
    adapter.prepare({})
    adapter.confirm({'include': ['homeassistant'], 'exclude': []})
    for direction in ('save', 'apply'):
        stages = []
        value = adapter.preview_summary({}, 1, 'fixture', direction, progress=stages.append)
        assert stages == ['validate_source_scope', 'compare_files']
        assert value['ticket'] in adapter.display_previews
    stages = []
    assert adapter.preview(progress=stages.append)['patches']
    assert stages == ['validate_source_scope', 'compare_files']
    def unavailable(stage):
        raise RuntimeError('Optional observer failed')
    value = adapter.preview_summary({}, 1, 'fixture', 'save', progress=unavailable)
    assert value['ticket'] in adapter.display_previews
    assert adapter.preview(progress=unavailable)['patches']


def test_tree_index_malformed_members_and_race_are_unknown(workflow, monkeypatch):
    import native_workflow
    adapter, _, _ = workflow
    adapter.prepare({})
    actual = native_workflow.NativeGit._raw
    def malformed(reader, command, **kwargs):
        if command[0]=='ls-files': return b'unrequested/path\0'
        return actual(reader, command, **kwargs)
    monkeypatch.setattr(native_workflow.NativeGit, '_raw', malformed)
    rows=adapter.tree('homeassistant',0,50)['items']
    assert rows and all(row['tracked'] is None for row in rows)
    monkeypatch.setattr(native_workflow.NativeGit, '_raw', actual)
    snapshot=adapter._index_snapshot
    reads=[]
    def race():
        value=snapshot();reads.append(value)
        return value if len(reads)%2 else value+b'changed'
    monkeypatch.setattr(adapter,'_index_snapshot',race)
    assert all(row['tracked'] is None for row in adapter.tree('homeassistant',0,50)['items'])
