"""Reachable history and exact raw Restore on disposable mounted trees."""
import os
import stat
from unittest import mock

import pytest
from test_native_workflow import workflow, git
from test_native_save import save_fixture, command
from native_metadata import Manifest, Record


@pytest.fixture
def history_fixture(workflow,tmp_path):
    w,root,source=workflow
    path=source/'homeassistant/configuration.yaml'
    path.write_bytes(b'historical\r\nraw\x00bytes\n')
    (source/'.ha-ops').mkdir()
    uid,gid=os.getuid(),os.getgid()
    (source/'.ha-ops/permissions.json').write_bytes(Manifest((Record(b'homeassistant','directory',uid,gid,0o755),Record(b'homeassistant/configuration.yaml','file',uid,gid,0o640))).encode())
    git(source,'add','.');git(source,'commit','-m','Historical exact state')
    historical=git(source,'rev-parse','HEAD').strip().decode()
    path.write_bytes(b'new source\n')
    git(source,'add','.');git(source,'commit','-m','Current prepared source')
    (root/'addon_configs').mkdir()
    ctx,w,root,remote=save_fixture.__wrapped__((w,root,source),tmp_path)
    ctx.load_options=lambda:{'repo_branch':'main','repo_url':str(remote),'require_fresh_backup':False,'reload_yaml_after_rollback':True}
    ctx.do_core_check=lambda:None;ctx.core_reload_yaml=lambda:None;ctx.core_disposition=lambda:"running"
    return ctx,w,root,source,historical


def restore_review(ctx,commit,paths=None):
    result=command(ctx,'native_review_restore',{'commit':commit,'selected':paths or ['homeassistant/configuration.yaml']})
    assert result['ok'],result
    return result['native_result']


def confirm(ctx,review):
    return command(ctx,'native_apply',dict(review_id=review['review_id'],metadata_ack=True,backup_ack=True,parents_ack=True))


def test_exact_raw_restore_validation_failure_and_explicit_rollback(history_fixture):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';path.chmod(0o600)
    before=path.read_bytes();omitted=(root/'homeassistant/new.yaml').read_bytes();index=w._index()
    listed=command(ctx,'native_history');assert listed['ok'],listed
    assert commit in [r['commit'] for r in listed['native_result']['commits']]
    diff=command(ctx,'native_history_diff',{'commit':commit});assert diff['ok'],diff
    assert 'homeassistant/configuration.yaml' in diff['native_result']['paths']
    review=restore_review(ctx,commit)
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('forced validation failure'))
    result=confirm(ctx,review);assert not result['ok'],result
    assert path.read_bytes()==b'historical\r\nraw\x00bytes\n'
    assert stat.S_IMODE(path.stat().st_mode)==0o640
    operation=ctx.read_state()['active_operation'];assert operation['evidence']['write_policy']=='restore'
    inspected=command(ctx,'native_inspect_apply',{'operation_id':operation['command_id']})
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    ctx.do_core_check=lambda:None
    rollback=command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']});assert rollback['ok'],rollback
    assert path.read_bytes()==before and stat.S_IMODE(path.stat().st_mode)==0o600
    assert w._index()==index and (root/'homeassistant/new.yaml').read_bytes()==omitted


def test_exact_restore_success_and_one_use_review(history_fixture):
    from web import native_live_write_warnings
    ctx,w,root,source,commit=history_fixture
    review=restore_review(ctx,commit)
    assert native_live_write_warnings(ctx.read_state()) == []
    result=confirm(ctx,review);assert result['ok'],result
    assert (root/'homeassistant/configuration.yaml').read_bytes()==b'historical\r\nraw\x00bytes\n'
    warning, = native_live_write_warnings(ctx.read_state())
    assert warning['policy'] == 'restore' and not warning['active']
    assert not confirm(ctx,review)['ok']


@pytest.mark.parametrize('change',['bytes','mode','inode','parent'])
def test_restore_requires_exact_reviewed_inputs(history_fixture,change):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    review=restore_review(ctx,commit)
    if change=='bytes':path.write_bytes(b'newer selected bytes\n')
    elif change=='mode':path.chmod(0o600)
    elif change=='inode':
        original = path.stat()
        replacement = path.with_suffix('.replacement')
        replacement.write_bytes(before)
        replacement.chmod(stat.S_IMODE(original.st_mode))
        replacement.replace(path)
        assert path.stat().st_ino != original.st_ino
    else:(root/'homeassistant').chmod(0o700)
    mutated=path.read_bytes()
    assert not confirm(ctx,review)['ok']
    assert path.read_bytes()==mutated


def publish(ctx,w,source):
    git(source,'add','-A');git(source,'commit','-m','Historical test target')
    commit=git(source,'rev-parse','HEAD').strip().decode()
    git(source,'push',w.local_remote,'main')
    w.prepare(ctx.load_options())
    return commit


def test_history_only_reachable_full_commits_and_filtered_raw_diff(history_fixture):
    ctx,w,root,source,commit=history_fixture
    (source/'homeassistant/secrets.yaml').write_text('DO-NOT-DISPLAY-PRIVATE\n')
    (source/'private.txt').write_text('DO-NOT-DISPLAY-OUTSIDE\n')
    (source/'homeassistant/configuration.yaml').write_text('safe visible\n')
    tip=publish(ctx,w,source)
    before=w._index(),{p.relative_to(root):p.read_bytes() for p in root.rglob('*') if p.is_file()}
    result=command(ctx,'native_history_diff',{'commit':tip});assert result['ok'],result
    patch=result['native_result']['patch']
    assert 'safe visible' in patch and 'DO-NOT-DISPLAY' not in patch
    assert 'homeassistant/secrets.yaml' not in result['native_result']['paths']
    assert before==(w._index(),{p.relative_to(root):p.read_bytes() for p in root.rglob('*') if p.is_file()})
    tree=w.git._raw(('rev-parse',tip+'^{tree}')).strip().decode()
    unreachable=w.git._raw(('-c','user.name=Fixture','-c','user.email=f@invalid','commit-tree',tree,'-m','Unreachable')).strip().decode()
    w.git._raw(('update-ref','refs/ha-ops/native-apply/unreachable',unreachable))
    for candidate in (unreachable,tree,commit[:8],commit.upper(),commit+'^','HEAD','--all'):
        assert not command(ctx,'native_history_diff',{'commit':candidate})['ok'],candidate
    listed=command(ctx,'native_history')['native_result']
    assert unreachable not in [row['commit'] for row in listed['commits']]


def test_root_and_merge_history_diff_have_explicit_semantics(history_fixture):
    ctx,w,root,source,commit=history_fixture
    initial=git(source,'rev-list','--max-parents=0','HEAD').strip().decode()
    result=command(ctx,'native_history_diff',{'commit':initial});assert result['ok'],result
    assert result['native_result']['semantics']=='Root commit'
    git(source,'checkout','-b','branch')
    (source/'homeassistant/branch.yaml').write_text('branch change\n')
    git(source,'add','.');git(source,'commit','-m','Branch change')
    git(source,'checkout','main')
    (source/'homeassistant/main.yaml').write_text('main change\n')
    git(source,'add','.');git(source,'commit','-m','Main change')
    git(source,'merge','--no-ff','branch','-m','Merge fixture')
    git(source,'push',w.local_remote,'main');w.prepare(ctx.load_options())
    merged=git(source,'rev-parse','HEAD').strip().decode()
    result=command(ctx,'native_history_diff',{'commit':merged});assert result['ok'],result
    assert result['native_result']['semantics']=='First-parent → selected commit'
    assert 'branch change' in result['native_result']['patch'] and 'main change' not in result['native_result']['patch']


def test_history_pagination_binds_source_scope_and_index(history_fixture):
    ctx,w,root,source,commit=history_fixture
    for n in range(51):git(source,'commit','--allow-empty','-m','Page '+str(n))
    git(source,'push',w.local_remote,'main');w.prepare(ctx.load_options())
    first=command(ctx,'native_history')['native_result']
    assert len(first['commits'])==50 and first['next_offset']==50
    payload=dict(offset=first['next_offset'],source=first['source'],scope=first['scope'])
    second=command(ctx,'native_history',payload);assert second['ok'],second
    assert second['native_result']['next_offset'] is None
    w.confirm({'include':['homeassistant'],'exclude':['homeassistant/nested']})
    assert not command(ctx,'native_history',payload)['ok']


@pytest.mark.parametrize('metadata',['missing','malformed','wrong_kind','missing_parent'])
def test_restore_requires_same_commit_metadata(history_fixture,metadata):
    import json
    ctx,w,root,source,commit=history_fixture
    manifest=source/'.ha-ops/permissions.json'
    if metadata=='missing':manifest.unlink()
    elif metadata=='malformed':manifest.write_text('{bad')
    else:
        value=json.loads(manifest.read_text())
        if metadata=='wrong_kind':value['entries'][-1]['kind']='directory'
        else:value['entries']=value['entries'][1:]
        manifest.write_text(json.dumps(value))
    git(source,'add','-A');git(source,'commit','-m','Unavailable metadata')
    target=git(source,'rev-parse','HEAD').strip().decode()
    # Preparation validates current controls, so prepare a later valid R.
    uid,gid=os.getuid(),os.getgid()
    manifest.write_bytes(Manifest((Record(b'homeassistant','directory',uid,gid,0o755),Record(b'homeassistant/configuration.yaml','file',uid,gid,0o777))).encode())
    publish(ctx,w,source)
    before=(root/'homeassistant/configuration.yaml').read_bytes(),w._index()
    assert not command(ctx,'native_review_restore',{'commit':target,'selected':['homeassistant/configuration.yaml']})['ok']
    assert before==((root/'homeassistant/configuration.yaml').read_bytes(),w._index())


def test_restore_creation_shared_parent_full_modes_and_partial_failure_recovery(history_fixture):
    ctx,w,root,source,commit=history_fixture
    folder=source/'homeassistant/restored';folder.mkdir()
    (folder/'a.yaml').write_bytes(b'first\x00raw\n');(folder/'b.yaml').write_bytes(b'')
    uid,gid=os.getuid(),os.getgid()
    records=[Record(b'homeassistant','directory',uid,gid,0o755),Record(b'homeassistant/restored','directory',uid,gid,0o750)]
    records += [Record(b'homeassistant/restored/'+name,'file',uid,gid,mode) for name,mode in ((b'a.yaml',0o640),(b'b.yaml',0o600))]
    (source/'.ha-ops/permissions.json').write_bytes(Manifest(tuple(records)).encode())
    target=publish(ctx,w,source)
    git(source,'rm','-r','homeassistant/restored');git(source,'commit','-m','Later removal')
    git(source,'push',w.local_remote,'main');w.prepare(ctx.load_options())
    paths=['homeassistant/restored/a.yaml','homeassistant/restored/b.yaml']
    review=restore_review(ctx,target,paths)
    assert review['parent_required'] and review['file_metadata_required']
    def partial(phase):
        if (root/paths[0]).exists() and not (root/paths[1]).exists():raise RuntimeError('fail after proven first output')
    w.apply.checkpoint=partial
    result=confirm(ctx,review);assert not result['ok'],result
    operation=ctx.read_state()['active_operation'];w.apply.checkpoint=lambda phase:None
    inspected=command(ctx,'native_inspect_apply',{'operation_id':operation['command_id']});assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    assert command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']})['ok']
    assert not (root/'homeassistant/restored').exists()
    review=restore_review(ctx,target,paths);assert confirm(ctx,review)['ok']
    assert (root/paths[0]).read_bytes()==b'first\x00raw\n' and (root/paths[1]).read_bytes()==b''
    assert stat.S_IMODE((root/paths[0]).stat().st_mode)==0o640
    assert stat.S_IMODE((root/'homeassistant/restored').stat().st_mode)==0o750


def test_restore_reviewed_deletion_preserves_parent_omitted_and_index(history_fixture):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/new.yaml';parent=root/'homeassistant'
    before=path.read_bytes();mode=stat.S_IMODE(parent.stat().st_mode);index=w._index()
    review=restore_review(ctx,commit,['homeassistant/new.yaml'])
    assert review['attributes'][0]['deletion'] and review['attributes'][0]['target'] is None
    assert confirm(ctx,review)['ok']
    assert not path.exists() and parent.is_dir() and stat.S_IMODE(parent.stat().st_mode)==mode and w._index()==index


@pytest.mark.parametrize('when',['review_backup','execute_backup','capacity','phase'])
def test_restore_rechecks_selected_and_parents_after_waits(history_fixture,when):
    import backups
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();changed=[]
    def mutate():
        if not changed:changed.append(True);path.write_bytes(b'new concurrent bytes\n')
    if when=='review_backup':
        admission=backups.read_only_admission
        def waited(*args,**kwargs):
            result=admission(*args,**kwargs);mutate();return result
        with mock.patch.object(backups,'read_only_admission',waited):result=command(ctx,'native_review_restore',{'commit':commit,'selected':['homeassistant/configuration.yaml']})
    else:
        review=restore_review(ctx,commit)
        if when=='execute_backup':
            admission=backups.read_only_admission
            def waited(*args,**kwargs):
                result=admission(*args,**kwargs);mutate();return result
            with mock.patch.object(backups,'read_only_admission',waited):result=confirm(ctx,review)
        elif when=='capacity':
            capacity=w.apply._capacity
            def waited(*args,**kwargs):
                result=capacity(*args,**kwargs);mutate();return result
            with mock.patch.object(w.apply,'_capacity',waited):result=confirm(ctx,review)
        else:
            w.apply.checkpoint=lambda phase:mutate() if phase=='before_live_write' else None
            result=confirm(ctx,review)
    assert changed and not result['ok'],result
    assert path.read_bytes()==b'new concurrent bytes\n'


@pytest.mark.parametrize('kind',['version','policy','limit','owner'])
def test_restore_after_capacity_refreshes_authority(history_fixture,kind):
    ctx,w,root,source,commit=history_fixture
    options=ctx.load_options();ctx.load_options=lambda:dict(options)
    versions=['fixture'];ctx.addon_version=lambda:versions[0]
    selected=['homeassistant/new.yaml'] if kind=='limit' else ['homeassistant/configuration.yaml']
    before=(root/selected[0]).read_bytes();review=restore_review(ctx,commit,selected)
    capacity=w.apply._capacity;changed=[]
    def waited(*args,**kwargs):
        result=capacity(*args,**kwargs)
        if args[1]['phase']=='before_live_write' and not changed:
            changed.append(True)
            if kind=='version':versions[0]='new-version'
            elif kind=='policy':options['reload_yaml_after_apply']=False
            elif kind=='limit':options['max_apply_deletions']=0
            else:ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
        return result
    with mock.patch.object(w.apply,'_capacity',waited):result=confirm(ctx,review)
    assert changed and not result['ok'],result
    assert (root/selected[0]).read_bytes()==before


def test_exact_special_mode_is_installed_or_refused_with_known_recovery(history_fixture):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();oldmode=stat.S_IMODE(path.stat().st_mode)
    uid,gid=os.getuid(),os.getgid()
    (source/'.ha-ops/permissions.json').write_bytes(Manifest((Record(b'homeassistant','directory',uid,gid,0o755),Record(b'homeassistant/configuration.yaml','file',uid,gid,0o2640))).encode())
    target=publish(ctx,w,source);review=restore_review(ctx,target)
    result=confirm(ctx,review)
    if result['ok']:
        assert stat.S_IMODE(path.stat().st_mode)==0o2640
    else:
        operation=ctx.read_state()['active_operation']
        inspected=command(ctx,'native_inspect_apply',{'operation_id':operation['command_id']})
        assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
        rollback=command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']});assert rollback['ok'],rollback
        assert path.read_bytes()==before and stat.S_IMODE(path.stat().st_mode)==oldmode


def test_restore_restart_has_no_approval_or_replay_and_explicit_rollback(history_fixture):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    review=restore_review(ctx,commit)
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('retain failed Restore'))
    assert not confirm(ctx,review)['ok']
    operation=ctx.read_state()['active_operation'];after=path.read_bytes()
    fresh=NativeWorkflow(w.data,root,w.local_remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.get_installed_addons=lambda:[];ctx2.list_releases=lambda:[]
    ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None;ctx2.core_disposition=lambda:"running"
    ctx2.repair_startup_state()
    assert fresh.apply.reviewed is None and path.read_bytes()==after
    assert not confirm(ctx2,review)['ok'] and path.read_bytes()==after
    inspected=command(ctx2,'native_inspect_apply',{'operation_id':operation['command_id']});assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    result=command(ctx2,'native_rollback_apply',{'operation_id':operation['command_id']});assert result['ok'],result
    assert path.read_bytes()==before


@pytest.mark.parametrize('replacement',['history','apply','save','prepare'])
def test_restore_review_is_invalidated_by_opposite_review_or_source_action(history_fixture,replacement):
    import json
    ctx,w,root,source,commit=history_fixture
    review=restore_review(ctx,commit)
    assert review['review_id'] not in json.dumps(ctx.read_state())
    if replacement=='history':result=command(ctx,'native_history_diff',{'commit':commit})
    elif replacement=='apply':result=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    elif replacement=='save':result=command(ctx,'native_review_save',{'selected':['homeassistant/configuration.yaml'],'subject':'Reviewed Save'})
    else:result=command(ctx,'native_prepare')
    assert result['ok'],result
    before=(root/'homeassistant/configuration.yaml').read_bytes()
    assert not confirm(ctx,review)['ok']
    assert (root/'homeassistant/configuration.yaml').read_bytes()==before


def test_restore_client_cannot_select_policy_target_or_paths_at_confirmation(history_fixture):
    ctx,w,root,source,commit=history_fixture
    review=restore_review(ctx,commit);before=(root/'homeassistant/configuration.yaml').read_bytes()
    payload=dict(review_id=review['review_id'],metadata_ack=True,backup_ack=True,parents_ack=True,target_commit=w._prepared()['source'])
    result=command(ctx,'native_apply',payload);assert not result['ok']
    assert (root/'homeassistant/configuration.yaml').read_bytes()==before
    assert not confirm(ctx,review)['ok']


def test_restore_raw_output_remains_recoverable_if_metadata_step_refuses(history_fixture):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();review=restore_review(ctx,commit)
    with mock.patch.object(w.apply,'_attrs',side_effect=PermissionError('injected metadata refusal')):
        result=confirm(ctx,review)
    assert not result['ok'] and path.read_bytes()==b'historical\r\nraw\x00bytes\n'
    operation=ctx.read_state()['active_operation']
    inspected=command(ctx,'native_inspect_apply',{'operation_id':operation['command_id']})
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    result=command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']});assert result['ok'],result
    assert path.read_bytes()==before


def test_history_browsing_never_writes_objects_index_refs_or_live_files(history_fixture):
    from test_native_workflow import fingerprint
    ctx,w,root,source,commit=history_fixture
    before=fingerprint(root),fingerprint(w.data)
    assert w.history.list(ctx,{})['commits']
    assert w.history.diff(ctx,{'commit':commit})['commit']==commit
    assert before==(fingerprint(root),fingerprint(w.data))


def test_restore_uses_raw_blob_bytes_despite_git_eol_attributes(history_fixture):
    ctx,w,root,source,commit=history_fixture
    (source/'.gitattributes').write_text('*.yaml text eol=crlf\n')
    (source/'homeassistant/configuration.yaml').write_bytes(b'exact LF blob\n')
    target=publish(ctx,w,source)
    expected=git(source,'show',target+':homeassistant/configuration.yaml')
    assert expected==b'exact LF blob\n'
    (root/'homeassistant/configuration.yaml').write_bytes(b'newer CRLF live\r\n')
    review=restore_review(ctx,target)
    assert 'a/homeassistant/configuration.yaml' in review['patch']
    assert 'b/homeassistant/configuration.yaml' in review['patch']
    assert confirm(ctx,review)['ok']
    assert (root/'homeassistant/configuration.yaml').read_bytes()==expected


def test_metadata_only_restore_still_requires_all_exact_file_attributes(history_fixture):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';path.write_bytes(b'historical\r\nraw\x00bytes\n');path.chmod(0o600)
    review=restore_review(ctx,commit)
    assert not review['patch'] and review['file_metadata_required']
    result=command(ctx,'native_apply',dict(review_id=review['review_id'],metadata_ack=False,backup_ack=True,parents_ack=True))
    assert not result['ok'] and stat.S_IMODE(path.stat().st_mode)==0o600
    review=restore_review(ctx,commit);assert confirm(ctx,review)['ok']
    assert stat.S_IMODE(path.stat().st_mode)==0o640


def test_reviewed_absence_with_missing_parent_needs_no_directory_creation(history_fixture):
    ctx,w,root,source,commit=history_fixture
    folder=source/'homeassistant/current-only';folder.mkdir();(folder/'gone.yaml').write_text('only R\n')
    publish(ctx,w,source)
    review=restore_review(ctx,commit,['homeassistant/current-only/gone.yaml'])
    assert confirm(ctx,review)['ok']
    assert not (root/'homeassistant/current-only').exists()


def test_history_filters_unsupported_controls_and_symlink_union_before_raw_patch(history_fixture):
    ctx,w,root,source,commit=history_fixture
    (source/'homeassistant/tab\tname.yaml').write_text('DO-NOT-DISPLAY-CONTROL\n')
    (source/'homeassistant/linked.yaml').symlink_to('configuration.yaml')
    target=publish(ctx,w,source)
    result=command(ctx,'native_history_diff',{'commit':target});assert result['ok'],result
    assert 'DO-NOT-DISPLAY-CONTROL' not in result['native_result']['patch']
    assert 'homeassistant/tab\tname.yaml' not in result['native_result']['paths']
    assert 'homeassistant/linked.yaml' not in result['native_result']['paths']


@pytest.mark.parametrize('hook',['validation','reload'])
def test_restore_postcondition_refuses_changed_output_after_ha_wait(history_fixture,hook):
    ctx,w,root,source,commit=history_fixture
    path=root/'homeassistant/configuration.yaml';review=restore_review(ctx,commit)
    def mutate():path.write_bytes(b'unknown later output\n')
    if hook=='validation':ctx.do_core_check=mutate
    else:ctx.core_reload_yaml=mutate
    result=confirm(ctx,review);assert not result['ok']
    assert path.read_bytes()==b'unknown later output\n'
    operation=ctx.read_state()['active_operation']
    inspected=command(ctx,'native_inspect_apply',{'operation_id':operation['command_id']})
    assert inspected['ok'] and not inspected['native_result']['rollback_available']
    assert path.read_bytes()==b'unknown later output\n'


def test_restore_checks_whole_selected_set_after_first_proven_write(history_fixture):
    ctx,w,root,source,commit=history_fixture
    first=root/'homeassistant/configuration.yaml';second=root/'homeassistant/new.yaml';changed=[]
    review=restore_review(ctx,commit,['homeassistant/configuration.yaml','homeassistant/new.yaml'])
    def partial(phase):
        if first.read_bytes()==b'historical\r\nraw\x00bytes\n' and not changed:
            changed.append(True);second.write_bytes(b'newer unreviewed selected edit\n')
    w.apply.checkpoint=partial
    result=confirm(ctx,review);assert changed and not result['ok'],result
    assert second.read_bytes()==b'newer unreviewed selected edit\n'
    assert ctx.read_state()['active_operation']['evidence']['snapshot']


def test_history_refuses_aggregate_serialized_response_expansion(history_fixture):
    ctx,w,root,source,commit=history_fixture
    message=source/'.git/large-message';message.write_bytes(b'\x01'*750000+b'\n')
    git(source,'commit','--allow-empty','-F',str(message))
    git(source,'push',w.local_remote,'main');w.prepare(ctx.load_options())
    result=command(ctx,'native_history');assert not result['ok']
    assert 'budget' in result['message']


@pytest.mark.parametrize('budget',['file','aggregate_target','aggregate_current'])
def test_restore_raw_capture_budgets_fail_before_writes(history_fixture,budget):
    import native_history
    import native_apply
    ctx,w,root,source,commit=history_fixture
    before=(root/'homeassistant/configuration.yaml').read_bytes(),w._index()
    if budget=='file':
        with mock.patch.object(native_history,'BLOB_LIMIT',3):
            result=command(ctx,'native_review_restore',{'commit':commit,'selected':['homeassistant/configuration.yaml']})
    elif budget=='aggregate_target':
        with mock.patch.object(native_history,'TOTAL_CAPTURE_LIMIT',3):
            result=command(ctx,'native_review_restore',{'commit':commit,'selected':['homeassistant/configuration.yaml']})
    else:
        with mock.patch.object(native_apply,'TOTAL_CAPTURE_LIMIT',3):
            result=command(ctx,'native_review_restore',{'commit':commit,'selected':['homeassistant/configuration.yaml']})
    assert not result['ok']
    assert before==((root/'homeassistant/configuration.yaml').read_bytes(),w._index())
    assert ctx.read_state()['active_operation'] is None


@pytest.fixture
def http_native(history_fixture):
    """Exercise the production request handler over a real owned local socket."""
    import http.client
    from http.server import ThreadingHTTPServer
    import json
    import threading
    import uuid
    import web
    ctx,w,root,source,commit=history_fixture
    server=ThreadingHTTPServer(('127.0.0.1',0),web.create_handler(ctx))
    server.daemon_threads=True
    worker=threading.Thread(target=server.serve_forever,kwargs={'poll_interval':0.05},daemon=True)
    worker.start()
    def post(name,payload,prefix=''):
        body=json.dumps(dict(command=name,command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload=payload)).encode()
        connection=http.client.HTTPConnection('127.0.0.1',server.server_port,timeout=15)
        try:
            connection.request('POST',prefix+'/'+name.replace('_','-'),body,{'Content-Type':'application/json'})
            response=connection.getresponse();return response.status,json.loads(response.read())
        finally:connection.close()
    try:yield history_fixture,post
    finally:
        server.shutdown();server.server_close();worker.join(timeout=5)
        assert not worker.is_alive()


def test_every_native_command_reaches_same_http_envelope_boundary(http_native):
    import web
    fixture,post=http_native
    ctx,w,root,source,commit=fixture
    before=(root/'homeassistant/configuration.yaml').read_bytes(),w._index()
    for name in sorted(command for command in web.WS_MUTATING_COMMANDS if command.startswith('native_')):
        # Bounded draft reviews reject invalid arguments at their pre-claim
        # intake; other native envelopes reach the shared dispatcher refusal.
        status,result=post(name,{'unexpected':'reject these arguments'})
        expected=400 if name in {'native_review_apply','native_review_save'} else 409
        assert status==expected and not result['ok'],(name,status,result)
    assert before==((root/'homeassistant/configuration.yaml').read_bytes(),w._index())
    assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('prefix',['','/api/hassio_ingress/disposable'])
def test_actual_http_history_restore_failure_inspection_and_rollback(http_native,prefix):
    fixture,post=http_native
    ctx,w,root,source,commit=fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();mode=stat.S_IMODE(path.stat().st_mode)
    omitted=(root/'homeassistant/new.yaml').read_bytes();index=w._index()
    status,listed=post('native_history',{},prefix)
    assert status==200 and listed['ok'],listed
    assert commit in [row['commit'] for row in listed['native_result']['commits']]
    status,diff=post('native_history_diff',{'commit':commit},prefix)
    assert status==200 and diff['ok'] and diff['native_result']['commit']==commit,diff
    status,review=post('native_review_restore',{'commit':commit,'selected':['homeassistant/configuration.yaml']},prefix)
    assert status==200 and review['ok'],review
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('HTTP forced validation failure'))
    status,result=post('native_apply',dict(review_id=review['native_result']['review_id'],metadata_ack=True,parents_ack=True,backup_ack=True),prefix)
    assert status==409 and not result['ok'],result
    assert path.read_bytes()==b'historical\r\nraw\x00bytes\n' and stat.S_IMODE(path.stat().st_mode)==0o640
    operation=ctx.read_state()['active_operation']
    status,inspected=post('native_inspect_apply',{'operation_id':operation['command_id']},prefix)
    assert status==200 and inspected['native_result']['rollback_available'],inspected
    ctx.do_core_check=lambda:None
    status,rollback=post('native_rollback_apply',{'operation_id':operation['command_id']},prefix)
    assert status==200 and rollback['ok'],rollback
    assert path.read_bytes()==before and stat.S_IMODE(path.stat().st_mode)==mode
    assert (root/'homeassistant/new.yaml').read_bytes()==omitted and w._index()==index
    assert ctx.read_state()['active_operation'] is None


from test_native_apply import apply_fixture,lovelace_fixture


@pytest.fixture
def storage_history_fixture(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    source=remote.parent/'source';commit=w._prepared()['source']
    path=source/'homeassistant/.storage/lovelace';path.write_bytes(after.replace(b'Git',b'Newest'))
    git(source,'add','.');git(source,'commit','-m','Newer storage source');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    return ctx,w,root,source,calls,state,before,after,commit


def test_storage_history_exact_raw_uses_shared_snapshot_and_manual_acceptance(storage_history_fixture):
    from test_native_apply import _confirm_storage
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    path=root/'homeassistant/.storage/lovelace';neighbor=(root/'homeassistant/configuration.yaml').read_bytes();index=w._index_snapshot();outer=(path.parent.parent.stat().st_ino,path.parent.parent.stat().st_mode)
    diff=command(ctx,'native_history_diff',dict(commit=commit));assert diff['ok'],diff
    assert 'homeassistant/.storage/lovelace' in diff['native_result']['paths']
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace']);assert review['storage']
    observed=[]
    def start():
        calls.append('start');observed.append((path.read_bytes(),stat.S_IMODE(path.stat().st_mode)))
        path.unlink();path.write_bytes(after.replace(b'"version":1',b'"version":2'));state['core']='running'
    ctx.native_storage_start=start
    with mock.patch.object(w.apply,'_snapshot',side_effect=AssertionError('Storage must not use a Git recovery snapshot')):
        result=confirm(ctx,review)
    assert result['ok'],result
    assert observed==[(after,0o640)] and calls==['stop','check','start']
    assert ctx.read_state()['active_operation']['evidence']['phase']=='storage_awaiting_confirmation'
    assert w._index_snapshot()==index and (root/'homeassistant/configuration.yaml').read_bytes()==neighbor
    assert (path.parent.parent.stat().st_ino,path.parent.parent.stat().st_mode)==outer
    _confirm_storage(ctx);assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('metadata',['different_outer','missing_outer'])
def test_storage_history_outer_ancestors_refuse_before_stop(storage_history_fixture,metadata):
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    import json
    control=(source/'.ha-ops/permissions.json');original=control.read_bytes();value=json.loads(original)
    if metadata=='missing_outer':value['entries']=[row for row in value['entries'] if row['path']!='homeassistant']
    else:
        for row in value['entries']:
            if row['path']=='homeassistant':row['mode']='0700'
    control.write_text(json.dumps(value));git(source,'add','.');git(source,'commit','-m','Outer historical mismatch')
    target=git(source,'rev-parse','HEAD').strip().decode()
    control.write_bytes(original);git(source,'add','.');git(source,'commit','-m','Valid current metadata');git(source,'push',ctx.load_options()['repo_url'],'main');w.prepare(ctx.load_options())
    commit=target;index=w._index_snapshot();outer=(root/'homeassistant').stat()
    result=command(ctx,'native_review_restore',dict(commit=commit,selected=['homeassistant/.storage/lovelace']))
    assert not result['ok'] and not calls and w._index_snapshot()==index,result
    actual=(root/'homeassistant').stat();assert (actual.st_ino,actual.st_uid,actual.st_gid,actual.st_mode)==(outer.st_ino,outer.st_uid,outer.st_gid,outer.st_mode)


@pytest.mark.parametrize('name,raw',[('auth',b'{"private":"never-disclose"}'),('person.db',b'never-disclose'),('prefs',b'SQLite format 3\0never-disclose')])
def test_storage_history_protected_and_database_content_never_disclosed(storage_history_fixture,name,raw):
    import json
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    path='homeassistant/.storage/'+name;(source/path).write_bytes(raw)
    git(source,'add','.');git(source,'commit','-m','Protected historical fixture');git(source,'push',ctx.load_options()['repo_url'],'main');w.prepare(ctx.load_options());commit=w._prepared()['source']
    blob=w._tree(commit)[path.encode()][1].decode();original=w.git._raw
    def read(args,**kwargs):
        if name=='auth':assert tuple(args)!=('cat-file','blob',blob),'Protected blob was read'
        return original(args,**kwargs)
    with mock.patch.object(w.git,'_raw',side_effect=read):
        diff=command(ctx,'native_history_diff',dict(commit=commit));assert diff['ok'],diff
        assert path not in diff['native_result']['paths'] and 'never-disclose' not in json.dumps(diff)
        assert not command(ctx,'native_review_restore',dict(commit=commit,selected=[path]))['ok']
    assert not calls


def test_storage_history_shutdown_outer_drift_refuses_without_adoption(storage_history_fixture):
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace'])
    def stop():calls.append('stop');state['core']='stopped';(root/'homeassistant').chmod(0o700)
    ctx.native_storage_stop=stop
    result=confirm(ctx,review);assert not result['ok'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    assert not (ctx.read_state()['active_operation']['evidence'].get('storage_tree') or {}).get('ready')


@pytest.mark.parametrize('boundary',['before_open','before_publication'])
def test_storage_history_raw_temp_effects_require_fresh_stopped_authority(storage_history_fixture,monkeypatch,boundary):
    import inspect
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace']);original=os.fsync;triggered=[]
    if boundary=='before_open':
        def disposition():
            if any(frame.function=='_install_raw' for frame in inspect.stack()):state['core']='running';triggered.append(True)
            return state['core']
        ctx.core_disposition=disposition
    else:
        def sync(fd):
            result=original(fd);evidence=(ctx.read_state().get('active_operation') or {}).get('evidence') or {}
            for row in evidence.get('storage_forward_temps',{}).values():
                info=os.fstat(fd)
                if [info.st_dev,info.st_ino]==row['identity']:state['core']='running';triggered.append(True)
            return result
        monkeypatch.setattr(os,'fsync',sync)
    result=confirm(ctx,review);assert triggered and not result['ok'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    temps=list((root/'homeassistant/.storage').glob('.ha-ops-apply-*'))
    assert (not temps) if boundary=='before_open' else (len(temps)==1 and temps[0].read_bytes()==after)
    assert ctx.read_state()['active_operation']['evidence']['storage_tree']['ready']


def test_storage_history_validation_failure_restarts_into_whole_tree_recovery(storage_history_fixture):
    from test_native_apply import command as storage_command,_confirm_storage
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace'])
    def bad():calls.append('check');raise RuntimeError('Invalid restored configuration')
    ctx.do_core_check=bad
    assert not confirm(ctx,review)['ok'];oid=ctx.read_state()['active_operation']['command_id'];observed=list(calls)
    ctx.repair_startup_state();assert command(ctx,'native_inspect_apply',dict(operation_id=oid))['ok'] and calls==observed
    assert storage_command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and state['core']=='stopped'
    ctx.do_core_check=lambda:calls.append('check')
    assert storage_command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    _confirm_storage(ctx);assert ctx.read_state()['active_operation'] is None


def test_storage_history_multi_file_creation_deletion_and_exact_metadata(lovelace_fixture):
    from test_native_apply import _general_storage_fixture,_confirm_storage
    live={'person':b'{"data":"live"}\n','old':b'{"data":"delete"}\n'}
    targets={'person':b'{"data":"historical"}\r\n','new/preferences':b'{"data":"created"}\n'}
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,live,targets)
    neighbor=root/'homeassistant/.storage/unselected';neighbor.write_bytes(b'preserve');neighbor.chmod(0o600)
    before=neighbor.read_bytes(),neighbor.stat().st_mode;index=w._index_snapshot()
    review=restore_review(ctx,w._prepared()['source'],selected)
    def start():
        calls.append('start');state['core']='running'
        for name,raw in targets.items():
            target=root/'homeassistant/.storage'/name
            assert target.read_bytes()==raw and stat.S_IMODE(target.stat().st_mode)==0o640
        assert not (root/'homeassistant/.storage/old').exists()
    ctx.native_storage_start=start
    result=confirm(ctx,review);assert result['ok'],result
    assert (neighbor.read_bytes(),neighbor.stat().st_mode)==before and w._index_snapshot()==index
    _confirm_storage(ctx)


def test_storage_history_changed_temporary_payload_is_not_published_or_cleaned(storage_history_fixture,monkeypatch):
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace']);original=os.fsync;changed=[]
    def sync(fd):
        result=original(fd);evidence=(ctx.read_state().get('active_operation') or {}).get('evidence') or {}
        for row in evidence.get('storage_forward_temps',{}).values():
            info=os.fstat(fd)
            if [info.st_dev,info.st_ino]==row['identity'] and not changed:
                os.write(fd,b'foreign');changed.append(True)
        return result
    monkeypatch.setattr(os,'fsync',sync)
    result=confirm(ctx,review);assert changed and not result['ok'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    temps=list((root/'homeassistant/.storage').glob('.ha-ops-apply-*'));assert len(temps)==1 and temps[0].read_bytes()==after+b'foreign'
    assert ctx.read_state()['active_operation']['evidence']['storage_tree']['ready']


@pytest.mark.parametrize('change',['none','replacement','absent','hardlink','mode','payload'])
def test_storage_history_failed_temp_cleanup_rechecks_owned_entry_after_wait(storage_history_fixture,monkeypatch,change):
    import inspect
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace']);original=os.fsync
    failed=[];observed=[];temps=[]
    def sync(fd):
        evidence=(ctx.read_state().get('active_operation') or {}).get('evidence') or {};info=os.fstat(fd)
        if not failed and any([info.st_dev,info.st_ino]==row['identity'] for row in evidence.get('storage_forward_temps',{}).values()):
            failed.append(True);raise OSError('controlled temporary fsync failure')
        return original(fd)
    def disposition():
        # The cleanup guard is reached only after the injected preparation failure.
        if failed and not observed and any(frame.function=='_install_raw' for frame in inspect.stack()):
            row=next(iter(ctx.read_state()['active_operation']['evidence']['storage_forward_temps'].values()))
            temp=root/'homeassistant/.storage'/row['name'];temps.append(temp);observed.append(True)
            if change=='replacement':
                replacement=temp.with_name('fixture-replacement');replacement.write_bytes(b'unknown replacement')
                os.replace(replacement,temp);assert [temp.stat().st_dev,temp.stat().st_ino]!=row['identity']
            elif change=='absent':temp.unlink()
            elif change=='hardlink':os.link(temp,temp.with_name('fixture-hardlink'))
            elif change=='mode':temp.chmod(0o644)
            elif change=='payload':temp.write_bytes(b'changed during cleanup authority wait')
        return state['core']
    monkeypatch.setattr(os,'fsync',sync);ctx.core_disposition=disposition
    result=confirm(ctx,review)
    assert failed and observed and not result['ok'] and 'Code: io_failed' in result['message'] and 'controlled temporary fsync failure' not in result['message'],result
    failure_event=ctx.read_state()['action_events'][-1]
    assert failure_event['stage']=='before_live_write' and failure_event['feedback']['phase']=='operation_unknown'
    assert any(cause['type']=='OSError' for branch in failure_event['hierarchy'] for cause in branch['causes'])
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    assert calls==['stop'] and ctx.read_state()['active_operation']['evidence']['storage_tree']['ready']
    assert len(temps)==1
    if change in {'none','absent'}:assert not temps[0].exists()
    else:
        assert temps[0].exists()
        if change=='replacement':assert temps[0].read_bytes()==b'unknown replacement'
        elif change=='hardlink':assert temps[0].stat().st_nlink==2
        elif change=='mode':assert stat.S_IMODE(temps[0].stat().st_mode)==0o644
        elif change=='payload':assert temps[0].read_bytes()==b'changed during cleanup authority wait'


@pytest.mark.parametrize('change',['append','same_length'])
def test_storage_history_failed_fsync_cannot_adopt_changed_temporary_payload(storage_history_fixture,monkeypatch,change):
    ctx,w,root,source,calls,state,before,after,commit=storage_history_fixture
    review=restore_review(ctx,commit,['homeassistant/.storage/lovelace']);original=os.fsync
    changed=[];temps=[]
    def sync(fd):
        evidence=(ctx.read_state().get('active_operation') or {}).get('evidence') or {};info=os.fstat(fd)
        if not changed and any([info.st_dev,info.st_ino]==row['identity'] for row in evidence.get('storage_forward_temps',{}).values()):
            row=next(row for row in evidence['storage_forward_temps'].values() if [info.st_dev,info.st_ino]==row['identity'])
            temp=root/'homeassistant/.storage'/row['name'];temps.append(temp)
            if change=='append':os.write(fd,b'foreign-before-cleanup')
            else:os.lseek(fd,0,os.SEEK_SET);os.write(fd,b'X')
            changed.append(temp.read_bytes());assert changed[0]!=after
            assert [temp.stat().st_dev,temp.stat().st_ino]==row['identity']
            if change=='same_length':assert len(changed[0])==len(after)
            raise OSError('controlled fsync failure after unknown payload change')
        return original(fd)
    monkeypatch.setattr(os,'fsync',sync)
    result=confirm(ctx,review)
    assert changed and not result['ok'] and 'Code: io_failed' in result['message'] and 'controlled fsync failure after unknown payload change' not in result['message'],result
    assert len(temps)==1 and temps[0].read_bytes()==changed[0]
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    assert calls==['stop'] and ctx.read_state()['active_operation']['evidence']['storage_tree']['ready']
