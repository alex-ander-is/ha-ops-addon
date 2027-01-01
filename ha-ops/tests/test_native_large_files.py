"""Separate file admission, lazy display and trusted patch-stream capacities."""
import hashlib
import json
import resource
import time
from pathlib import Path
from unittest import mock
import pytest
from test_native_workflow import workflow, git
from test_native_save import save_fixture, command, save, tip
from test_native_apply import apply_fixture, _apply
from native_git import FILE_CONTENT_LIMIT, PATCH_STREAM_LIMIT, GitFailure


def test_two_six_mib_public_save_apply_restart_rollback(apply_fixture):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,_=apply_fixture
    source=remote.parent/'source'
    paths=['homeassistant/configuration.yaml','homeassistant/nested/bulk.yaml']
    old=(b'# source '+b'g'*117+b'\n')*49000
    new=(b'# live   '+b'l'*117+b'\n')*49000
    assert 6_000_000<len(old)<=FILE_CONTENT_LIMIT
    expected={}
    for path in paths:
        (source/path).write_bytes(old);(root/path).write_bytes(new);(root/path).chmod(0o640)
        expected[path]=(new,(root/path).stat())
    git(source,'add','.');git(source,'commit','-m','Two eligible large files')
    git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    oversized=root/'homeassistant/oversized.yaml';oversized.write_bytes(b'x'*(FILE_CONTENT_LIMIT+1))
    index=w._index();neighbor=(root/'homeassistant/new.yaml').read_bytes()
    started=time.monotonic()
    preview=command(ctx,'native_preview',{'direction':'apply'});assert preview['ok'],preview
    rows={row['path']:row for row in preview['native_result']['patches']}
    assert rows['homeassistant/oversized.yaml']['eligible'] is False
    assert rows['homeassistant/oversized.yaml']['reason']=='File is too large'
    assert all(rows[path]['eligible'] for path in paths)
    record=w.display_previews[preview['native_result']['ticket']]
    assert all('patch' not in row for row in record['details'].values())
    detail=w.preview_file(ctx.load_options(),ctx.read_state()['operation_generation'],ctx.addon_version(),preview['native_result']['ticket'],'apply',paths[0])
    assert len(detail['file']['patch'].encode())>FILE_CONTENT_LIMIT
    reviewed=command(ctx,'native_review_apply',{'selected':paths,'preview_ticket':preview['native_result']['ticket']})
    assert reviewed['ok'],reviewed
    raw=len(reviewed['native_result']['patch'].encode())
    assert FILE_CONTENT_LIMIT<raw<PATCH_STREAM_LIMIT
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('large fixture validation failure'))
    applied=_apply(ctx,reviewed['native_result']);assert not applied['ok'] and 'error_type=RuntimeError' in applied['message'] and 'validation failure' not in applied['message'],applied
    assert all((root/path).read_bytes()==old for path in paths)
    operation=ctx.read_state()['active_operation'];assert 'patch' not in operation['evidence']
    fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version
    ctx2.get_installed_addons=lambda:[];ctx2.list_releases=lambda:[]
    ctx2.core_disposition=lambda:'running';ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None
    ctx2.repair_startup_state()
    inspected=command(ctx2,'native_inspect_apply',{'operation_id':operation['command_id']})
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    rolled=command(ctx2,'native_rollback_apply',{'operation_id':operation['command_id']});assert rolled['ok'],rolled
    for path,(content,info) in expected.items():
        actual=(root/path).stat()
        assert (root/path).read_bytes()==content
        assert (actual.st_uid,actual.st_gid,actual.st_mode)==(info.st_uid,info.st_gid,info.st_mode)
    assert fresh._index()==index and (root/'homeassistant/new.yaml').read_bytes()==neighbor
    assert oversized.stat().st_size==FILE_CONTENT_LIMIT+1
    reviewed_save=command(ctx2,'native_review_save',{'selected':paths,'subject':'Publish two eligible files'})
    assert reviewed_save['ok'],reviewed_save
    assert len(json.dumps(reviewed_save).encode())>16*1024*1024
    saved=save(ctx2,reviewed_save['native_result']);assert saved['ok'],saved
    commit=tip(remote)
    for path in paths:
        oid=hashlib.sha1(b'blob '+str(len(new)).encode()+b'\0'+new).hexdigest()
        assert git(remote,'rev-parse',commit+':'+path).strip().decode()==oid
    assert git(remote,'ls-tree','--name-only',commit,'--','homeassistant/oversized.yaml')==b''
    assert (root/'homeassistant/new.yaml').read_bytes()==neighbor
    print(json.dumps(dict(raw_patch_bytes=raw,summary_json_bytes=len(json.dumps(preview).encode()),save_review_json_bytes=len(json.dumps(reviewed_save).encode()),apply_review_json_bytes=len(json.dumps(reviewed).encode()),seconds=time.monotonic()-started,peak_rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))


@pytest.mark.parametrize('side', ['live','source','deleted','added'])
@pytest.mark.parametrize('extra', [0,1])
def test_both_side_file_boundary_summary_and_forced_admission(workflow,side,extra):
    w,root,source=workflow
    path='homeassistant/boundary.yaml'
    raw=b'x'*(FILE_CONTENT_LIMIT+extra)
    if side!='added':
        (source/path).write_bytes(raw if side in {'source','deleted'} else b'old\n')
        git(source,'add','.');git(source,'commit','-m','Boundary source')
    if side!='deleted':(root/path).write_bytes(raw if side in {'live','added'} else b'changed\n')
    w.prepare({});w.confirm({'include':['homeassistant'],'exclude':[]})
    index=w._index_snapshot()
    original=w.git._raw;patch_calls=[]
    def inspect(command_args,**kwargs):
        if '--binary' in command_args:patch_calls.append(command_args)
        return original(command_args,**kwargs)
    with mock.patch.object(w.git,'_raw',side_effect=inspect):
        for direction in ('save','apply'):
            summary=w.preview_summary({},1,'fixture',direction)
            row=next(row for row in summary['patches'] if row['path']==path)
            assert row['eligible'] is (extra==0)
            assert row['reason']==('' if extra==0 else 'File is too large')
            expected = {'live': 'unavailable' if extra else 'modified',
                        'source': 'unavailable' if extra else 'modified',
                        'deleted': 'deleted' if direction == 'save' else 'added',
                        'added': 'added' if direction == 'save' else 'deleted'}
            assert row['kind'] == expected[side]
            if extra:
                with pytest.raises(GitFailure,match='File is too large'):
                    w.preview_file({},1,'fixture',summary['ticket'],direction,path)
        assert not patch_calls
        if extra:
            with mock.patch.object(w.save,'_live',side_effect=AssertionError('Hashed before admission')):
                with pytest.raises(GitFailure,match='File is too large'):
                    w.save.review({},[path],'Boundary',1,'fixture')
            with pytest.raises(GitFailure,match='File is too large'):
                w.preview({},exact_paths=[path])
    assert w._index_snapshot()==index


def test_identical_oversized_stat_candidate_is_refused_without_claiming_modified(workflow):
    import os
    from native_git import NativeGit
    from test_native_preview import snapshot
    w, root, source = workflow
    path = 'homeassistant/identical-oversized.yaml'
    content = b'x' * (FILE_CONTENT_LIMIT + 1)
    (source / path).write_bytes(content)
    (root / path).write_bytes(content)
    git(source, 'add', '.')
    git(source, 'commit', '-m', 'Identical refused content')
    w.prepare({})
    w.confirm({'include': ['homeassistant'], 'exclude': []})
    stamp = (w.git.git_dir / 'index').stat().st_mtime_ns - 10_000_000_000
    os.utime(root / path, ns=(stamp, stamp))
    before = snapshot(root), snapshot(w.git.git_dir)
    original, status_calls = NativeGit._raw, []
    def bounded(git_instance, args, **kwargs):
        if args[-1:] == (path,):
            assert '--numstat' not in args and 'hash-object' not in args
            if args[:2] == ('diff', '--name-only'):
                status_calls.append(git_instance.timeout)
        return original(git_instance, args, **kwargs)
    with mock.patch.object(NativeGit, '_raw', bounded):
        for direction in ('save', 'apply'):
            result = w.preview_summary({}, 1, 'fixture', direction)
            rows = {row['path']: row for row in result['patches']}
            assert rows[path]['kind'] == 'unavailable'
            assert rows[path]['eligible'] is False
            assert rows[path]['reason'] == 'File is too large'
            assert rows['homeassistant/configuration.yaml']['kind'] == 'modified'
            with pytest.raises(GitFailure, match='File is too large'):
                w.preview_file({}, 1, 'fixture', result['ticket'], direction, path)
    assert len(status_calls) == 2 and all(0 < timeout <= 1 for timeout in status_calls)
    assert (snapshot(root), snapshot(w.git.git_dir)) == before


def test_trusted_patch_stream_only_and_blob_limit_unchanged(workflow):
    w,root,source=workflow
    w.prepare({})
    for command_args in [('status',),('show','HEAD'),('cat-file','blob','0'*40)]:
        with pytest.raises(GitFailure,match='Trusted bounded patch'):
            w.git._raw(command_args,patch_io_limit=PATCH_STREAM_LIMIT)
    with pytest.raises(GitFailure,match='Trusted bounded raw snapshot'):
        w.git._raw(('cat-file','blob','0'*40),blob_io_limit=FILE_CONTENT_LIMIT+1)
    with pytest.raises(GitFailure,match='Trusted bounded patch'):
        w.git._raw(('apply','--binary','-'),input_bytes=b'',patch_io_limit=PATCH_STREAM_LIMIT+1)


def test_forged_display_paths_refuse_before_patch_and_oversized_before_capture(apply_fixture):
    ctx,w,root,_,_=apply_fixture
    summary=w.preview_summary(ctx.load_options(),ctx.read_state()['operation_generation'],ctx.addon_version(),'save')
    record=w.display_previews[summary['ticket']]
    foreign='homeassistant/after-summary.yaml';(root/foreign).write_text('new: path\n')
    with mock.patch.object(w,'preview',side_effect=AssertionError('Generated raw patch before ticket admission')):
        with pytest.raises(GitFailure,match='stale'):
            w.save.review(ctx.load_options(),[foreign],'Forged',1,ctx.addon_version(),display=record)
        with pytest.raises(GitFailure,match='stale'):
            w.apply.review(ctx,[foreign],display=record)
    large='homeassistant/oversized.yaml';(root/large).write_bytes(b'x'*(FILE_CONTENT_LIMIT+1))
    with mock.patch.object(w.apply,'_capture',side_effect=AssertionError('Captured oversized input')):
        with pytest.raises(GitFailure,match='File is too large'):
            w.apply.review(ctx,[large])


def test_growing_file_is_refused_after_open_before_hash(save_fixture,monkeypatch):
    import os
    ctx,w,root,_=save_fixture
    path='homeassistant/configuration.yaml'
    original_open,original_read=os.open,os.read;reads=[];content_fds=set()
    def growing(name,flags,*args,**kwargs):
        if os.fsdecode(name)=='configuration.yaml' and not flags & os.O_DIRECTORY:
            (root/path).write_bytes(b'x'*(FILE_CONTENT_LIMIT+1))
        descriptor=original_open(name,flags,*args,**kwargs)
        if os.fsdecode(name)=='configuration.yaml' and not flags & os.O_DIRECTORY:content_fds.add(descriptor)
        return descriptor
    def forbidden_read(*args):
        if args[0] in content_fds:
            reads.append(args)
            raise AssertionError('Oversized fd was hashed')
        return original_read(*args)
    monkeypatch.setattr(os,'open',growing);monkeypatch.setattr(os,'read',forbidden_read)
    with pytest.raises(GitFailure,match='File is too large'):
        w.save._live([path])
    assert not reads


def test_full_encoded_public_review_cap_clears_nonce_and_reports_failure(apply_fixture,monkeypatch):
    import native_git
    ctx,w,_,_,_=apply_fixture
    index=w._index_snapshot()
    monkeypatch.setattr(native_git,'PATCH_RESULT_LIMIT',1024)
    for name,payload in [('native_review_save',{'selected':['homeassistant/configuration.yaml'],'subject':'Bounded'}),('native_review_apply',{'selected':['homeassistant/configuration.yaml']})]:
        result=command(ctx,name,payload)
        assert not result['ok'] and 'Code: response_budget' in result['message'] and 'limit=1024' in result['message'],result
        assert w.save.reviewed is None and w.apply.reviewed is None
        assert w._index_snapshot()==index and ctx.read_state()['active_operation'] is None
        records=list(ctx.read_state()['command_records'].values())
        assert records[-1]['result']['ok'] is False


def test_churning_ineligible_file_cannot_poison_summary_or_small_review(apply_fixture,monkeypatch):
    from native_git import NativeGit
    ctx,w,root,remote,_=apply_fixture
    source=remote.parent/'source';big='homeassistant/churning.yaml';small='homeassistant/configuration.yaml'
    (source/big).write_bytes(b'g'*(FILE_CONTENT_LIMIT+1))
    (root/big).write_bytes(b'l'*(FILE_CONTENT_LIMIT+1))
    git(source,'add','.');git(source,'commit','-m','Oversized mutable input');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    original=NativeGit._raw;seen=[]
    def changing(git_instance,args,**kwargs):
        if args[:2]==('diff','--name-only') and args[-1]==big:
            with (root/big).open('ab') as output:output.write(b'x')
            seen.append(git_instance.timeout)
            raise GitFailure('Synthetic oversized status timeout')
        return original(git_instance,args,**kwargs)
    monkeypatch.setattr(NativeGit,'_raw',changing)
    for direction in ('save','apply'):
        summary=w.preview_summary(ctx.load_options(),ctx.read_state()['operation_generation'],ctx.addon_version(),direction)
        rows={row['path']:row for row in summary['patches']}
        assert rows[big]['eligible'] is False and rows[big]['reason']=='File is too large'
        assert rows[small]['eligible'] is True
        with (root/big).open('ab') as output:output.write(b'more churn')
        record=w.display_previews[summary['ticket']]
        if direction=='save':result=w.save.review(ctx.load_options(),[small],'Small work',ctx.read_state()['operation_generation'],ctx.addon_version(),display=record)
        else:result=w.apply.review(ctx,[small],display=record)
        assert result['review_id']
    assert seen and all(0 < timeout <= 1 for timeout in seen)


@pytest.mark.parametrize('phase', ['success','primary','timeout','reap'])
@pytest.mark.parametrize('denial', ['permission','oserror'])
def test_oversized_status_cleanup_uncertainty_always_withholds(workflow,phase,denial):
    import os
    import subprocess
    from native_git import NativeGit
    w,root,source=workflow;name='homeassistant/cleanup-large.yaml'
    (source/name).write_bytes(b'g'*(FILE_CONTENT_LIMIT+1));(root/name).write_bytes(b'l'*(FILE_CONTENT_LIMIT+1))
    git(source,'add','.');git(source,'commit','-m','Oversized cleanup boundary')
    w.prepare({});w.confirm({'include':['homeassistant'],'exclude':[]});index=w._index_snapshot()
    original=NativeGit._raw;original_popen=subprocess.Popen;children=[];failures=[]
    def popen(*args,**kwargs):
        child=original_popen(*args,**kwargs);children.append(child)
        if phase=='reap':
            wait=child.wait;count=[]
            def delayed_reap(*args,**kwargs):
                count.append(True)
                if len(count)>1:raise subprocess.TimeoutExpired(child.args,1)
                return wait(*args,**kwargs)
            child.wait=delayed_reap
        return child
    def observed(git_instance,args,**kwargs):
        if args[:2]!=('diff','--name-only') or args[-1]!=name:return original(git_instance,args,**kwargs)
        if phase=='primary':kwargs['allowed_returncodes']=(99,)
        if phase=='timeout':git_instance.timeout=.000001
        error=PermissionError('Synthetic group cleanup denial') if denial=='permission' else OSError('Synthetic group cleanup I/O error')
        with mock.patch('native_git.subprocess.Popen',side_effect=popen):
            try:
                if phase=='reap':return original(git_instance,args,**kwargs)
                with mock.patch('native_git.os.killpg',side_effect=error):return original(git_instance,args,**kwargs)
            except GitFailure as failure:
                failures.append(failure);raise
    with mock.patch.object(NativeGit,'_raw',observed):
        with pytest.raises(GitFailure) as caught:w.preview_summary({},1,'fixture','save')
    assert caught.value.cleanup_unverified and failures
    assert b'cleanup unverified' in caught.value.stderr
    if phase=='primary':assert str(caught.value)=='Git command failed'
    if phase=='timeout':assert str(caught.value)=='Git command timed out'
    assert children and all(child.poll() is not None and child.stdout.closed and child.stderr.closed for child in children)
    assert w._index_snapshot()==index and not w.display_previews


def test_verified_oversized_status_timeout_still_allows_eligible_work(workflow):
    from native_git import NativeGit
    w,root,source=workflow;name='homeassistant/verified-large.yaml'
    (source/name).write_bytes(b'g'*(FILE_CONTENT_LIMIT+1));(root/name).write_bytes(b'l'*(FILE_CONTENT_LIMIT+1))
    git(source,'add','.');git(source,'commit','-m','Verified status timeout')
    w.prepare({});w.confirm({'include':['homeassistant'],'exclude':[]})
    original=NativeGit._raw;failures=[]
    def timed(git_instance,args,**kwargs):
        if args[:2]==('diff','--name-only') and args[-1]==name:
            git_instance.timeout=.000001
            try:return original(git_instance,args,**kwargs)
            except GitFailure as failure:failures.append(failure);raise
        return original(git_instance,args,**kwargs)
    with mock.patch.object(NativeGit,'_raw',timed):summary=w.preview_summary({},1,'fixture','save')
    rows={row['path']:row for row in summary['patches']}
    assert failures and all(not getattr(failure,'cleanup_unverified',False) for failure in failures)
    assert rows[name]['eligible'] is False and rows['homeassistant/configuration.yaml']['eligible'] is True
