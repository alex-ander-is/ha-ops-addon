"""Native Apply uses own mounted trees and real Git, never live HA."""
import os
from unittest import mock
import pytest
from test_native_save import save_fixture,command
from test_native_workflow import workflow,git


@pytest.fixture
def apply_fixture(workflow,tmp_path):
    w,root,source=workflow
    common=''.join('# common line %s\n'%n for n in range(30))
    (source/'homeassistant/configuration.yaml').write_text('name: git\n'+common)
    git(source,'add','.');git(source,'commit','-m','Ordinary Apply fixture')
    (root/'homeassistant/configuration.yaml').write_text('name: live\n'+common)
    (root/'addon_configs').mkdir()
    ctx,w,root,remote=save_fixture.__wrapped__((w,root,source),tmp_path)
    ctx.load_options=lambda:{'repo_branch':'main','repo_url':str(remote),'require_fresh_backup':False,'reload_yaml_after_rollback':True}
    calls=[]
    ctx.do_core_check=lambda:calls.append('check')
    ctx.core_reload_yaml=lambda:calls.append('reload')
    return ctx,w,root,remote,calls


def test_ordinary_apply_failed_validation_explicit_rollback_preserves_current_compatible_edit_and_mode(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    path=root/'homeassistant/configuration.yaml';omitted=root/'homeassistant/new.yaml';untouched=omitted.read_bytes();index=w._index()
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert review['ok'],review
    path.write_text(path.read_text()+'# independent compatible edit\n');path.chmod(0o640)
    before=path.read_bytes()
    def check():
        calls.append('check')
        if len(calls)==1:raise RuntimeError('fixture forced validation failure')
    ctx.do_core_check=check
    result=command(ctx,'native_apply',dict(review_id=review['native_result']['review_id'],metadata_ack=False,backup_ack=False,parents_ack=False))
    assert not result['ok'],result
    assert path.read_text().startswith('name: git\n') and path.read_text().endswith('# independent compatible edit\n')
    assert path.stat().st_mode&0o7777==0o640
    operation=ctx.read_state()['active_operation'];assert operation['evidence']['snapshot']
    assert operation['evidence']['phase']=='validating' and w._index()==index and omitted.read_bytes()==untouched
    inspected=command(ctx,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert inspected['ok'] and inspected['native_result']['rollback_available']
    rollback=command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert rollback['ok'],rollback
    assert path.read_bytes()==before and path.stat().st_mode&0o7777==0o640
    assert w._index()==index and omitted.read_bytes()==untouched and ctx.read_state()['active_operation'] is None
    assert calls==['check','check','reload']


def test_mismatched_actual_mount_refuses_before_admission_or_writes(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    ctx.config_dir=root/'other'
    with mock.patch.object(ctx,'latest_system_backup_status',side_effect=AssertionError('backup should not run')):
        result=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert not result['ok'] and not calls


def test_completion_store_failure_keeps_only_snapshot_ref_and_recovery_fence(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    with mock.patch.object(ctx.operation_store,'complete_native_apply_operation',side_effect=RuntimeError('injected store completion failure')):
        assert not command(ctx,'native_apply',dict(review_id=reviewed['review_id'],metadata_ack=False,backup_ack=False,parents_ack=False))['ok']
    operation=ctx.read_state()['active_operation'];evidence=operation['evidence']
    assert w.git._raw(('rev-parse',evidence['ref'])).strip().decode()==evidence['snapshot']
    assert command(ctx,'native_inspect_apply',dict(operation_id=operation['command_id']))['ok']


def test_foreign_snapshot_ref_collision_never_writes_or_adopts(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();reference=[]
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    def collision(phase):
        if phase=='snapshotting':
            operation=ctx.read_state()['active_operation'];ref='refs/ha-ops/native-apply/'+operation['command_id'];reference.append(ref)
            w.git._raw(('update-ref',ref,w._prepared()['source']))
    w.apply.checkpoint=collision
    assert not command(ctx,'native_apply',dict(review_id=reviewed['review_id'],metadata_ack=False,backup_ack=False,parents_ack=False))['ok']
    assert path.read_bytes()==before and not calls
    assert w.git._raw(('rev-parse',reference[0])).strip().decode()==w._prepared()['source']
    assert not ctx.read_state()['active_operation']['evidence'].get('snapshot')


def test_rollback_reload_failure_can_resume_known_restored_bytes_without_file_rewrite(apply_fixture):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('initial validation failure'))
    assert not command(ctx,'native_apply',dict(review_id=reviewed['review_id'],metadata_ack=False,backup_ack=False,parents_ack=False))['ok']
    operation_id=ctx.read_state()['active_operation']['command_id']
    ctx.do_core_check=lambda:None
    ctx.core_reload_yaml=lambda:(_ for _ in ()).throw(RuntimeError('reload after rollback failed'))
    assert not command(ctx,'native_rollback_apply',dict(operation_id=operation_id))['ok']
    assert path.read_bytes()==before
    fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.get_installed_addons=lambda:[];ctx2.list_releases=lambda:[]
    ctx2.do_core_check=lambda:calls.append('recheck');ctx2.core_reload_yaml=lambda:calls.append('reload')
    ctx2.repair_startup_state()
    assert command(ctx2,'native_inspect_apply',dict(operation_id=operation_id))['native_result']['rollback_available']
    with mock.patch.object(fresh.apply,'_attrs',side_effect=AssertionError('already restored metadata rewrite')),mock.patch('native_apply.os.rename',side_effect=AssertionError('already restored bytes rewrite')):
        assert command(ctx2,'native_rollback_apply',dict(operation_id=operation_id))['ok']
    assert ctx2.read_state()['active_operation'] is None and path.read_bytes()==before


def test_harness_yaml_reload_uses_actual_main_supervisor_adapter(tmp_path):
    import dev_harness,tempfile
    with tempfile.TemporaryDirectory(prefix='ha-ops-apply-adapter-test-') as root:
        ctx=dev_harness.create_context(root)
        ctx.core_reload_yaml()
        assert ctx.fake_supervisor.calls[-1]['path']=='/core/api/services/homeassistant/reload_all'


def _apply(ctx,reviewed,metadata=False,backup=False):
    return command(ctx,'native_apply',dict(review_id=reviewed['review_id'],metadata_ack=metadata,backup_ack=backup,parents_ack=False))


def _source_metadata(ctx,w,root,remote,mode=0o600):
    from native_metadata import Manifest,Record
    source=remote.parent/'source';folder=source/'.ha-ops';folder.mkdir(exist_ok=True)
    info=(root/'homeassistant/configuration.yaml').stat()
    manifest=Manifest((Record(b'homeassistant','directory',info.st_uid,info.st_gid,0o755),Record(b'homeassistant/configuration.yaml','file',info.st_uid,info.st_gid,mode)))
    (folder/'permissions.json').write_bytes(manifest.encode())
    git(source,'add','.');git(source,'commit','-m','Own selected source metadata');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())


def test_approved_metadata_changes_only_displayed_delta_fields(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    assert set(reviewed['attributes'][0]['changes'])=={'mode'}
    capture=w.apply._capture;observed=[]
    def changed_unapproved_uid(paths):
        result=capture(paths)
        for value in result.values():
            if value:value['uid']+=1
        return result
    def install(path,attrs,guard=lambda:None,expected=None):
        guard();observed.append(dict(attrs));os.chmod(root/path,attrs['mode']);guard()
    with mock.patch.object(w.apply,'_capture',changed_unapproved_uid),mock.patch.object(w.apply,'_attrs',install):
        assert _apply(ctx,reviewed,metadata=True)['ok']
    assert observed[0]['uid']==(root/'homeassistant/configuration.yaml').stat().st_uid+1
    assert observed[0]['mode']==0o600


def test_approved_attribute_oldvalue_change_refuses_before_write(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();path.chmod(0o640)
    assert not _apply(ctx,reviewed,metadata=True)['ok']
    assert path.read_bytes()==before and not calls


def test_validator_cannot_erase_reviewed_hunk_then_report_success(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    path=root/'homeassistant/configuration.yaml'
    ctx.do_core_check=lambda:path.write_text(path.read_text().replace('name: git','name: validator overwrote'))
    assert not _apply(ctx,reviewed)['ok']
    operation=ctx.read_state()['active_operation'];assert operation
    assert not command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert path.read_text().startswith('name: validator overwrote')


def test_post_validation_compatible_edit_is_preserved(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    path=root/'homeassistant/configuration.yaml'
    ctx.do_core_check=lambda:path.write_text(path.read_text()+'# validator independent compatible append\n')
    assert _apply(ctx,reviewed)['ok']
    assert path.read_text().startswith('name: git') and path.read_text().endswith('# validator independent compatible append\n')


@pytest.mark.parametrize('status',['missing','stale','unavailable'])
def test_backup_admission_warning_requires_review_bound_explicit_ack(apply_fixture,status):
    ctx,w,root,remote,calls=apply_fixture
    options=ctx.load_options();options['require_fresh_backup']=True;ctx.load_options=lambda:dict(options)
    ctx.latest_system_backup_status=lambda opts:dict(available=status!='unavailable',refusal_reason=status,stale=True)
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    assert reviewed['backup_status']==status
    assert not _apply(ctx,reviewed,backup=status=='unavailable')['ok']
    assert path.read_bytes()==before and not calls
    if status!='unavailable':
        reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
        assert _apply(ctx,reviewed,backup=True)['ok']


def test_large_mostly_unchanged_raw_file_snapshot_and_rollback(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    source=remote.parent/'source';tail='# raw recovery bytes '+('x'*110)+'\n';common=tail*18000
    (source/'homeassistant/configuration.yaml').write_text('name: git\n'+common)
    git(source,'add','.');git(source,'commit','-m','Own large raw snapshot');git(source,'push',str(remote),'main')
    path=root/'homeassistant/configuration.yaml';path.write_text('name: live\n'+common);before=path.read_bytes();assert len(before)>1024*1024
    w.prepare(ctx.load_options());reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('force large recovery'))
    assert not _apply(ctx,reviewed)['ok']
    operation=ctx.read_state()['active_operation'];ctx.do_core_check=lambda:None
    assert command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert path.read_bytes()==before


def test_late_validation_worker_cannot_reload_or_settle_after_repair_starts(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:ctx.operation_store.begin_repair()
    assert not _apply(ctx,reviewed)['ok']
    assert not calls and ctx.read_state()['active_operation']['evidence']['phase']=='validating'
    record=ctx.read_state()['command_records'][ctx.read_state()['active_operation']['command_id']]
    assert record['status']=='running'


def test_unapproved_git_executable_delta_preserves_current_full_unix_mode(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;source=remote.parent/'source'
    (source/'homeassistant/configuration.yaml').chmod(0o755)
    git(source,'add','.');git(source,'commit','-m','Own executable source');git(source,'push',str(remote),'main')
    path=root/'homeassistant/configuration.yaml';path.chmod(0o640);w.prepare(ctx.load_options())
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    assert 'new mode 100755' in reviewed['patch']
    assert _apply(ctx,reviewed)['ok']
    assert path.stat().st_mode&0o7777==0o640


def test_backup_policy_change_during_snapshot_never_reaches_live_write(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;options=ctx.load_options();ctx.load_options=lambda:dict(options)
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    def change(phase):
        if phase=='snapshotting':options['require_fresh_backup']=True
    w.apply.checkpoint=change
    assert not _apply(ctx,reviewed)['ok'] and path.read_bytes()==before and not calls


def test_rollback_validator_cannot_change_restored_bytes_then_report_success(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('force recovery'))
    assert not _apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];path=root/'homeassistant/configuration.yaml'
    ctx.do_core_check=lambda:None;ctx.core_reload_yaml=lambda:path.write_text('unexpected background write during rollback reload\n')
    assert not command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert ctx.read_state()['active_operation'] and path.read_text()=='unexpected background write during rollback reload\n'


@pytest.fixture
def creation_fixture(apply_fixture):
    from native_metadata import Manifest,Record
    ctx,w,root,remote,calls=apply_fixture;source=remote.parent/'source'
    # The host runner is unprivileged; own fixtures use a group it may restore.
    for candidate in [root/'homeassistant',*(root/'homeassistant').rglob('*')]:os.chown(candidate,-1,os.getgid())
    (source/'homeassistant/new-parent/deep').mkdir(parents=True)
    (source/'homeassistant/git-add.yaml').write_bytes(b'name: created in existing parent\n')
    (source/'homeassistant/new-parent/deep/new.yaml').write_bytes(b'name: created in new parents\n')
    (root/'homeassistant/extra.yaml').write_bytes(b'prewrite extra raw\r\n');(root/'homeassistant/extra.yaml').chmod(0o640)
    uid,gid=os.getuid(),os.getgid()
    entries=[Record(b'homeassistant','directory',uid,gid,0o755),Record(b'homeassistant/new-parent','directory',uid,gid,0o750),Record(b'homeassistant/new-parent/deep','directory',uid,gid,0o700),Record(b'homeassistant/git-add.yaml','file',uid,gid,0o640),Record(b'homeassistant/new-parent/deep/new.yaml','file',uid,gid,0o600)]
    (source/'.ha-ops').mkdir(exist_ok=True);(source/'.ha-ops/permissions.json').write_bytes(Manifest(tuple(entries)).encode())
    git(source,'add','.');git(source,'commit','-m','Own source creation metadata');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    selected=['homeassistant/extra.yaml','homeassistant/git-add.yaml','homeassistant/new-parent/deep/new.yaml']
    return ctx,w,root,remote,calls,selected


def _creation_review(ctx,selected):
    result=command(ctx,'native_review_apply',{'selected':selected});assert result['ok'],result
    return result['native_result']


def _creation_apply(ctx,reviewed,metadata=True,parents=True):
    return command(ctx,'native_apply',dict(review_id=reviewed['review_id'],metadata_ack=metadata,parents_ack=parents,backup_ack=False))


def test_add_delete_required_parents_and_exact_absence_rollback(creation_fixture):
    ctx,w,root,remote,calls,selected=creation_fixture;index=w._index();extra=(root/'homeassistant/extra.yaml').read_bytes();omitted=(root/'homeassistant/configuration.yaml').read_bytes()
    reviewed=_creation_review(ctx,selected)
    assert reviewed['file_metadata_required'] and reviewed['parent_required']
    assert not _creation_apply(ctx,reviewed,metadata=False)['ok']
    reviewed=_creation_review(ctx,selected);assert not _creation_apply(ctx,reviewed,parents=False)['ok']
    reviewed=_creation_review(ctx,selected)
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('forced creation recovery'))
    outcome=_creation_apply(ctx,reviewed);assert not outcome['ok'],outcome
    assert not (root/'homeassistant/extra.yaml').exists()
    assert (root/'homeassistant/git-add.yaml').stat().st_mode&0o7777==0o640
    assert (root/'homeassistant/new-parent/deep/new.yaml').stat().st_mode&0o7777==0o600
    assert (root/'homeassistant/new-parent').stat().st_mode&0o7777==0o750
    assert w._index()==index and (root/'homeassistant/configuration.yaml').read_bytes()==omitted
    operation=ctx.read_state()['active_operation'];assert operation['evidence']['ref_owned']
    ctx.do_core_check=lambda:None
    result=command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']));assert result['ok'],result
    assert (root/'homeassistant/extra.yaml').read_bytes()==extra and (root/'homeassistant/extra.yaml').stat().st_mode&0o7777==0o640
    assert not (root/'homeassistant/git-add.yaml').exists() and not (root/'homeassistant/new-parent').exists()
    assert w._index()==index and ctx.read_state()['active_operation'] is None


def test_created_parent_unknown_child_is_never_removed(creation_fixture):
    ctx,w,root,remote,calls,selected=creation_fixture
    reviewed=_creation_review(ctx,selected);ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('force recovery'))
    assert not _creation_apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation']
    foreign=root/'homeassistant/new-parent/deep/independent.yaml';foreign.write_text('keep independent\n')
    before=(root/'homeassistant/new-parent/deep/new.yaml').read_bytes()
    result=command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert not result['ok'] and foreign.read_text()=='keep independent\n'
    assert (root/'homeassistant/new-parent/deep/new.yaml').read_bytes()==before


def test_created_file_replacement_with_identical_bytes_is_unknown(creation_fixture):
    ctx,w,root,remote,calls,selected=creation_fixture
    reviewed=_creation_review(ctx,selected);ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('force recovery'))
    assert not _creation_apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];path=root/'homeassistant/git-add.yaml'
    raw=path.read_bytes();path.rename(root/'homeassistant/independent-original.yaml');path.write_bytes(raw);path.chmod(0o640)
    assert not command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert path.read_bytes()==raw


@pytest.mark.parametrize('phase',['snapshotting','ready','before_live_write','validating'])
def test_generation_revocation_after_phase_wait_has_no_downstream_effect(apply_fixture,phase):
    ctx,w,root,remote,calls=apply_fixture;path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    def revoke(checkpoint):
        if checkpoint==phase:ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
    w.apply.checkpoint=revoke
    assert not _apply(ctx,reviewed)['ok']
    if phase!='validating':assert path.read_bytes()==before
    assert not calls and ctx.read_state()['active_operation']['evidence']['phase']==phase
    original=ctx.read_state()['active_operation']['command_id']
    assert ctx.read_state()['command_records'][original]['status']=='running'


def test_prewrite_wait_cannot_lose_new_compatible_edit_from_snapshot(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;path=root/'homeassistant/configuration.yaml'
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    def change(phase):
        if phase=='before_live_write':path.write_text(path.read_text()+'# new compatible edit during final wait\n')
    w.apply.checkpoint=change
    assert not _apply(ctx,reviewed)['ok']
    assert path.read_text().startswith('name: live') and path.read_text().endswith('# new compatible edit during final wait\n')


def test_stale_recovery_new_command_id_cannot_create_an_orphan_fence(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    result=command(ctx,'native_rollback_apply',dict(operation_id='00000000-0000-0000-0000-000000000000'))
    assert not result['ok'] and ctx.read_state()['active_operation'] is None


def test_replaced_owned_snapshot_ref_withholds_live_effects(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    reference=[]
    def replace(phase):
        if phase=='ready':
            evidence=ctx.read_state()['active_operation']['evidence'];reference.append(evidence['ref']);w.git._raw(('update-ref',evidence['ref'],w._prepared()['source']))
    w.apply.checkpoint=replace
    assert not _apply(ctx,reviewed)['ok'] and path.read_bytes()==before and not calls
    assert w.git._raw(('rev-parse',reference[0])).strip().decode()==w._prepared()['source']


def test_review_disconnected_during_diff_never_restores_server_authority(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;raw=w.git._raw;cleared=[]
    def disconnect(args,**kwargs):
        result=raw(args,**kwargs)
        if 'diff' in args and not cleared:cleared.append(True);w.apply.clear_review()
        return result
    with mock.patch.object(w.git,'_raw',disconnect):result=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert not result['ok'] and w.apply.reviewed is None


def test_rollback_attribute_denial_retains_snapshot_and_fence(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('force recovery'))
    assert not _apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];evidence=operation['evidence'];ctx.do_core_check=lambda:None
    with mock.patch('native_apply.os.fchown',side_effect=PermissionError('injected privilege limit')):
        assert not command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert ctx.read_state()['active_operation'] and w.git._raw(('rev-parse',evidence['ref'])).strip().decode()==evidence['snapshot']


def test_pinned_manifest_restart_override_cannot_be_bypassed_by_options(apply_fixture):
    import json
    ctx,w,root,remote,calls=apply_fixture;source=remote.parent/'source'
    (source/'ha-ops.json').write_text(json.dumps({'targets':[{'type':'homeassistant','id':'ha','source':'homeassistant','restart_core_after_apply':True}]}))
    git(source,'add','.');git(source,'commit','-m','Own lifecycle override');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    assert not command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['ok']
    assert path.read_bytes()==before and not calls


def test_capacity_admission_reserves_required_parent_directory_inodes(creation_fixture):
    from types import SimpleNamespace
    ctx,w,root,remote,calls,selected=creation_fixture;reviewed=_creation_review(ctx,selected);index=w._index()
    capacity=SimpleNamespace(f_bavail=2**30,f_frsize=4096,f_favail=45)
    with mock.patch('native_apply.os.fstatvfs',return_value=capacity):result=_creation_apply(ctx,reviewed)
    assert not result['ok'] and 'inodes' in result['message']
    assert not (root/'homeassistant/new-parent').exists() and (root/'homeassistant/extra.yaml').exists() and w._index()==index


def test_source_creation_blob_size_is_bounded_before_effect(creation_fixture):
    from native_apply import BLOB_LIMIT
    ctx,w,root,remote,calls,selected=creation_fixture;raw=w.git._raw
    def huge(args,**kwargs):
        if args[:2]==('cat-file','-s'):return (str(BLOB_LIMIT+1)+'\n').encode()
        return raw(args,**kwargs)
    with mock.patch.object(w.git,'_raw',huge):result=command(ctx,'native_review_apply',{'selected':selected})
    assert not result['ok'] and 'budget' in result['message']
    assert not (root/'homeassistant/new-parent').exists() and not calls


def test_native_ws_result_baseline_is_the_next_unlocked_patch_base(apply_fixture):
    import io,json,uuid,web
    from email.message import Message
    ctx,w,root,remote,calls=apply_fixture
    handler=web.create_handler(ctx);request=handler.__new__(handler);request.path='/ws';request.rfile=io.BytesIO();request.wfile=io.BytesIO();request.headers=Message();request.headers['Sec-WebSocket-Key']='fixture-key'
    request.send_response=lambda *args:None;request.send_header=lambda *args:None;request.end_headers=lambda:None
    envelope=dict(id='1',command='native_review_apply',command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={'selected':['homeassistant/configuration.yaml']})
    frames=[]
    with mock.patch.object(web,'read_ws_frame',side_effect=[json.dumps(envelope),web.socket.timeout(),None]),mock.patch.object(web,'write_ws_frame',side_effect=lambda stream,frame:frames.append(frame)):
        request.do_GET()
    result=next(frame for frame in frames if frame.get('type')=='result');assert result['ok'],result
    patch=next(frame for frame in frames if frame.get('type')=='state_patch')
    revision=result.get('revision') or result.get('state_revision') or result['state']['state_revision']
    assert patch['base_revision']==revision and patch['revision']>revision


@pytest.mark.parametrize('phase',['accepted','snapshotting'])
def test_fresh_startup_unstarted_apply_inspection_never_replays_effects(apply_fixture,phase):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    if phase=='accepted':
        with mock.patch.object(w.apply,'execute',side_effect=SystemExit('accepted process death')):
            with pytest.raises(SystemExit):_apply(ctx,reviewed)
    else:
        def die(checkpoint):
            if checkpoint=='snapshotting':raise SystemExit('snapshot process death')
        w.apply.checkpoint=die
        with pytest.raises(SystemExit):_apply(ctx,reviewed)
    operation_id=ctx.read_state()['active_operation']['command_id'];fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.get_installed_addons=lambda:[];ctx2.list_releases=lambda:[]
    with mock.patch.object(ctx2,'inspect_interrupted_apply',side_effect=AssertionError('legacy inspector')),mock.patch.object(ctx2,'do_core_check',side_effect=AssertionError('replayed validation')):
        ctx2.repair_startup_state()
        assert command(ctx2,'native_inspect_apply',dict(operation_id=operation_id))['native_result']['unstarted']
        assert command(ctx2,'native_leave_apply',dict(operation_id=operation_id))['ok']
    assert ctx2.read_state()['active_operation'] is None and fresh.apply.reviewed is None


@pytest.mark.parametrize('kind',['edit','identical_replacement','blob_wait'])
def test_c1_rollback_checks_full_target_after_every_wait(apply_fixture,kind):
    ctx,w,root,remote,calls=apply_fixture;path=root/'homeassistant/configuration.yaml'
    reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result'];ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('fail'))
    assert not _apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];ctx.do_core_check=lambda:None
    old=path.read_bytes();changed=[];raw=w.git._raw
    def mutate():
        if changed:return
        changed.append(True)
        if kind=='identical_replacement':path.rename(path.with_suffix('.independent-original'));path.write_bytes(old)
        else:path.write_bytes(b'independent edit must survive\n')
    def phase(value):
        if value=='rolling_back' and kind!='blob_wait':mutate()
    def waiting(args,**kwargs):
        value=raw(args,**kwargs)
        if args[:2]==('cat-file','blob') and kind=='blob_wait':mutate()
        return value
    w.apply.checkpoint=phase
    with mock.patch.object(w.git,'_raw',waiting):result=command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert not result['ok'] and ctx.read_state()['active_operation']
    assert path.read_bytes()==(old if kind=='identical_replacement' else b'independent edit must survive\n')


def test_c1_created_same_inode_append_is_not_unlinked(creation_fixture):
    ctx,w,root,remote,calls,selected=creation_fixture;reviewed=_creation_review(ctx,selected);ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('fail'))
    assert not _creation_apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];ctx.do_core_check=lambda:None;path=root/'homeassistant/git-add.yaml';changed=[]
    def phase(value):
        if value=='rolling_back' and not changed:
            with path.open('ab') as output:output.write(b'independent append\n')
            changed.append(True)
    w.apply.checkpoint=phase
    assert not command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert path.read_bytes().endswith(b'independent append\n') and ctx.read_state()['active_operation']


def test_c1_mkdir_identity_is_captured_before_guard_wait(creation_fixture):
    ctx,w,root,remote,calls,selected=creation_fixture;target='homeassistant/new-parent/deep/new.yaml';reviewed=_creation_review(ctx,[target]);path=root/'homeassistant/new-parent';mkdir=os.mkdir;raw=w.git._raw;pending=[];swapped=[]
    def made(name,*args,**kwargs):
        result=mkdir(name,*args,**kwargs)
        if name==b'new-parent':pending.append(True)
        return result
    def wait(args,**kwargs):
        if pending and not swapped:path.rename(root/'homeassistant/independent-kept-parent');mkdir(path,0o700);swapped.append(path.stat().st_ino)
        return raw(args,**kwargs)
    with mock.patch('native_apply.os.mkdir',made),mock.patch.object(w.git,'_raw',wait):result=_creation_apply(ctx,reviewed)
    assert not result['ok'] and not (root/target).exists() and path.stat().st_ino==swapped[0]


def test_c1_parent_oldvalue_is_rechecked_after_last_git_check(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote);source=remote.parent/'source'
    from native_metadata import Manifest,Record
    info=(root/'homeassistant').stat();manifest=Manifest((Record(b'homeassistant','directory',info.st_uid,info.st_gid,0o700),Record(b'homeassistant/configuration.yaml','file',info.st_uid,info.st_gid,0o600)))
    (source/'.ha-ops/permissions.json').write_bytes(manifest.encode());git(source,'add','.');git(source,'commit','-m','own parent delta');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    reviewed=_creation_review(ctx,['homeassistant/configuration.yaml']);check=w.apply._check;count=[];path=root/'homeassistant/configuration.yaml';before=path.read_bytes()
    def wait(patch,reverse=False):
        result=check(patch,reverse)
        if not reverse:
            count.append(True)
            if len(count)==3:(root/'homeassistant').chmod(0o750)
        return result
    with mock.patch.object(w.apply,'_check',wait):result=_creation_apply(ctx,reviewed,metadata=False,parents=True)
    assert not result['ok'] and path.read_bytes()==before and (root/'homeassistant').stat().st_mode&0o7777==0o750


@pytest.mark.parametrize('kind',['version','capacity','deletion_limit'])
def test_c1_late_admission_revocation_prevents_live_write(apply_fixture,kind):
    from types import SimpleNamespace
    import native_apply
    ctx,w,root,remote,calls=apply_fixture;options=ctx.load_options();options['max_apply_deletions']=5;ctx.load_options=lambda:dict(options);version=['fixture'];ctx.addon_version=lambda:version[0]
    path=root/('homeassistant/new.yaml' if kind=='deletion_limit' else 'homeassistant/configuration.yaml');before=path.read_bytes();reviewed=_creation_review(ctx,[str(path.relative_to(root))]);changed=[];admission=native_apply.backups.read_only_admission;statvfs=os.fstatvfs
    def phase(value):
        if value=='before_live_write':
            changed.append(True)
            if kind=='deletion_limit':options['max_apply_deletions']=0
    def backup(*args,**kwargs):
        result=admission(*args,**kwargs)
        if kind=='version':version[0]='updated-backend'
        return result
    def capacity(fd):return SimpleNamespace(f_bavail=0,f_frsize=4096,f_favail=0) if changed and kind=='capacity' else statvfs(fd)
    w.apply.checkpoint=phase
    with mock.patch.object(native_apply.backups,'read_only_admission',backup),mock.patch('native_apply.os.fstatvfs',capacity):result=_apply(ctx,reviewed)
    assert not result['ok'] and path.read_bytes()==before and not calls


def test_c1_pinned_false_policy_overrides_global_restart_and_new_recovery_version(apply_fixture):
    import json
    ctx,w,root,remote,calls=apply_fixture;source=remote.parent/'source'
    (source/'ha-ops.json').write_text(json.dumps({'targets':[{'id':'ha','type':'homeassistant','source':'homeassistant','restart_core_after_apply':False,'restart_core_after_rollback':False,'reload_yaml_after_rollback':True}]}))
    git(source,'add','.');git(source,'commit','-m','own no-restart override');git(source,'push',str(remote),'main');options=ctx.load_options();options['restart_core_after_apply']=True;ctx.load_options=lambda:dict(options);w.prepare(options)
    reviewed=_creation_review(ctx,['homeassistant/configuration.yaml']);assert _apply(ctx,reviewed)['ok']
    (root/'homeassistant/configuration.yaml').write_text('next reviewed change\n');reviewed=_creation_review(ctx,['homeassistant/configuration.yaml']);ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('fail'))
    assert not _apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];ctx.addon_version=lambda:'new-recovery-version';ctx.do_core_check=lambda:None
    assert command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']


@pytest.mark.parametrize('changed_input',['prepared_source','deletion_limit','effective_policy','version'])
def test_c2_final_capacity_return_requires_current_authority_before_any_live_effect(apply_fixture,changed_input):
    import json
    ctx,w,root,remote,calls=apply_fixture
    options=ctx.load_options();options['max_apply_deletions']=5;ctx.load_options=lambda:dict(options)
    version=['fixture'];ctx.addon_version=lambda:version[0]
    path=root/('homeassistant/new.yaml' if changed_input=='deletion_limit' else 'homeassistant/configuration.yaml')
    before=path.read_bytes();reviewed=_creation_review(ctx,[str(path.relative_to(root))])
    source=w._prepared()['source'];tree=w.git._raw(('rev-parse',source+'^{tree}')).strip().decode()
    alternate=w.git._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m','Own concurrent prepared source')).strip().decode()
    check=w.apply._check;capacity=w.apply._capacity;checks=[];changed=[]
    def checked(patch,reverse=False):
        result=check(patch,reverse)
        if not reverse:checks.append(True)
        return result
    def waited(*args,**kwargs):
        result=capacity(*args,**kwargs)
        # On the old nested implementation, skip inner guard=False samples:
        # the outer final capacity return was precisely the unfenced boundary.
        if len(checks)>=3 and kwargs.get('guard',True) and not changed:
            changed.append(True)
            if changed_input=='prepared_source':
                value=w._prepared();value['source']=alternate;w.prepared_path.write_text(json.dumps(value))
            elif changed_input=='deletion_limit':options['max_apply_deletions']=0
            elif changed_input=='effective_policy':options['reload_yaml_after_apply']=False
            else:version[0]='new-backend-after-capacity'
        return result
    with mock.patch.object(w.apply,'_check',checked),mock.patch.object(w.apply,'_capacity',waited):result=_apply(ctx,reviewed)
    assert changed and not result['ok'],result
    assert path.exists() and path.read_bytes()==before and not calls
    assert ctx.read_state()['active_operation'] is not None
    if changed_input=='prepared_source':assert w._prepared()['source']==alternate


def test_c2_explicit_rollback_refreshes_binding_after_capacity_return(apply_fixture):
    import json
    ctx,w,root,remote,calls=apply_fixture
    reviewed=_creation_review(ctx,['homeassistant/configuration.yaml']);ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('force recovery'))
    assert not _apply(ctx,reviewed)['ok'];operation=ctx.read_state()['active_operation'];ctx.do_core_check=lambda:None
    path=root/'homeassistant/configuration.yaml';applied=path.read_bytes();source=w._prepared()['source'];tree=w.git._raw(('rev-parse',source+'^{tree}')).strip().decode()
    alternate=w.git._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m','Own recovery source change')).strip().decode()
    capacity=w.apply._capacity;changed=[]
    def waited(*args,**kwargs):
        result=capacity(*args,**kwargs)
        if not changed:
            changed.append(True);value=w._prepared();value['source']=alternate;w.prepared_path.write_text(json.dumps(value))
        return result
    with mock.patch.object(w.apply,'_capacity',waited):result=command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert changed and not result['ok'] and path.read_bytes()==applied
    assert ctx.read_state()['active_operation']['command_id']==operation['command_id'] and w._prepared()['source']==alternate
