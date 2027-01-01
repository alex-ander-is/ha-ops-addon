"""Native Apply uses own mounted trees and real Git, never live HA."""
import os
from unittest import mock
import pytest
from test_native_save import save_fixture,command as native_command
from test_native_workflow import workflow,git


def command(ctx,name,payload=None,command_id=None):
    if name in {'native_stop_storage_core','native_start_storage_core'} and isinstance(payload,dict) and 'lifecycle_identity' not in payload:
        record=(ctx.read_state().get('active_operation') or {}).get('evidence') or {}
        if record.get('operation_id'):
            payload=dict(payload,lifecycle_identity=ctx.native_workflow.apply._storage_lifecycle_identity(ctx,record,'stop' if name=='native_stop_storage_core' else 'start'))
    return native_command(ctx,name,payload,command_id)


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
    ctx.core_disposition=lambda:'running'
    calls=[]
    ctx.do_core_check=lambda:calls.append('check')
    ctx.core_reload_yaml=lambda:calls.append('reload')
    return ctx,w,root,remote,calls


def test_directional_review_rejects_replaced_reverse_patch(apply_fixture):
    ctx, workflow, root, _, _ = apply_fixture
    path = 'homeassistant/configuration.yaml'
    preview = command(ctx, 'native_preview', {'direction': 'apply'})['native_result']
    workflow.preview_file(ctx.load_options(),ctx.read_state()['operation_generation'],ctx.addon_version(),preview['ticket'],'apply',path)
    raw = workflow.git._raw

    def changed(command_args, **kwargs):
        result = raw(command_args, **kwargs)
        if command_args[:2] == ('diff', '-R') and command_args[-1] == path:
            return result.replace(b'+name: git\n', b'+name: another intended effect\n')
        return result

    with mock.patch.object(workflow.git, '_raw', side_effect=changed):
        refused = command(ctx, 'native_review_apply', {'selected': [path], 'preview_ticket': preview['ticket']})
    assert not refused['ok'] and 'stale' in refused['message']
    assert workflow.apply.reviewed is None
    assert (root / path).read_text().startswith('name: live\n')
    assert command(ctx, 'native_review_apply', {'selected': [path], 'preview_ticket': preview['ticket']})['ok']


def test_live_write_warning_precedes_effect_and_survives_terminal_apply(apply_fixture):
    from web import native_live_write_warnings
    ctx, workflow, root, _, _ = apply_fixture
    path = 'homeassistant/configuration.yaml'
    preview = command(ctx, 'native_preview', {'direction': 'apply'})['native_result']
    result = command(ctx, 'native_review_apply', {'selected': [path], 'preview_ticket': preview['ticket']})
    assert result['ok'], result
    assert native_live_write_warnings(ctx.read_state()) == []
    raw = workflow.git._raw
    observed = []

    def observe(command_args, **kwargs):
        if command_args[2:] == ('apply', '--binary', '-'):
            marker, = native_live_write_warnings(ctx.read_state())
            assert marker['active'] and marker['policy'] == 'apply'
            assert (root / path).read_text().startswith('name: live\n')
            observed.append(marker)
        return raw(command_args, **kwargs)

    with mock.patch.object(workflow.git, '_raw', side_effect=observe):
        applied = command(ctx, 'native_apply', dict(review_id=result['native_result']['review_id'],
                          metadata_ack=False, backup_ack=False, parents_ack=False))
    assert applied['ok'], applied
    assert len(observed) == 1
    assert native_live_write_warnings(ctx.read_state()) == [dict(observed[0], active=False)]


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
    ctx2.core_disposition=lambda:'running'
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
    def install(path,attrs,guard=lambda:None,expected=None,before_effect=lambda:None):
        guard();before_effect();observed.append(dict(attrs));os.chmod(root/path,attrs['mode']);guard()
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
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert review['ok'] and review['native_result']['service_policy']['restart']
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
    assert not result['ok'] and 'Code: file_size' in result['message']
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
    with mock.patch.object(ctx2,'inspect_interrupted_apply',side_effect=AssertionError('legacy inspector'),create=True),mock.patch.object(ctx2,'do_core_check',side_effect=AssertionError('replayed validation')):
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


def _restart_review(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    options=ctx.load_options();options.update(restart_core_after_apply=True,restart_core_after_rollback=False)
    ctx.load_options=lambda:dict(options)
    ctx.core_disposition=lambda:'running'
    ctx.host_boot_id=lambda:'11111111-1111-4111-8111-111111111111'
    ctx.host_reboot_available=lambda:True
    ctx.lifecycle_remote_inflight=lambda:False
    ctx.core_restart=lambda:calls.append('restart')
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert review['ok'],review
    return ctx,w,root,calls,review['native_result']


def test_reviewed_restart_validates_then_single_restart_without_reload(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    index=w._index()
    result=_apply(ctx,review)
    assert result['ok'],result
    assert calls==['check','restart'] and w._index()==index
    terminal=[r for r in ctx.read_state()['command_records'].values() if r['command']=='native_apply'][0]
    assert terminal['result']['lifecycle']['outcome']=='returned_success'
    assert ctx.read_state()['active_operation'] is None


def test_lost_restart_response_retains_durable_intent_and_never_leaves(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def restart():
        calls.append('restart')
        operation=ctx.read_state()['active_operation']
        assert operation['evidence']['phase']=='restart_intent'
        assert operation['evidence']['lifecycle']['outcome']=='unknown'
        raise TimeoutError('lost response')
    ctx.core_restart=restart
    assert not _apply(ctx,review)['ok']
    op=ctx.read_state()['active_operation'];snapshot=op['evidence']['snapshot']
    assert not command(ctx,'native_leave_apply',{'operation_id':op['command_id']})['ok']
    assert not command(ctx,'native_rollback_apply',{'operation_id':op['command_id']})['ok']
    assert w.git._raw(('rev-parse',op['evidence']['ref'])).strip().decode()==snapshot
    assert calls==['check','restart']


def test_validation_changed_output_prevents_restart(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def check():
        calls.append('check')
        path=root/'homeassistant/configuration.yaml';path.write_bytes(path.read_bytes()+b'# concurrent after check\n')
    ctx.do_core_check=check
    assert not _apply(ctx,review)['ok']
    assert calls==['check'] and ctx.read_state()['active_operation']


def test_restart_intent_persistence_failure_sends_no_request(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    update=ctx.operation_store.update_native_apply_operation
    def fail(oid,generation,record,worker):
        if record.get('phase')=='restart_intent':raise OSError('durability unavailable')
        return update(oid,generation,record,worker)
    with mock.patch.object(ctx.operation_store,'update_native_apply_operation',side_effect=fail):
        assert not _apply(ctx,review)['ok']
    assert calls==['check'] and ctx.read_state()['active_operation']


def _uncertain_restart(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def restart():
        calls.append('restart');raise TimeoutError('response lost after send')
    ctx.core_restart=restart
    assert not _apply(ctx,review)['ok']
    return ctx,w,root,calls,ctx.read_state()['active_operation']['command_id']


def _expire_restart(ctx):
    from datetime import datetime,timezone,timedelta
    import time
    op=ctx.read_state()['active_operation'];record=op['evidence'];when=datetime.now(timezone.utc)-timedelta(seconds=301)
    record['lifecycle'].update(dispatch_at=when.isoformat(),deadline=when.timestamp()+300,monotonic=time.monotonic()-301)
    ctx.operation_store.update_native_apply_operation(op['command_id'],op['accepted_generation'],record,ctx.read_state()['operation_generation'])
    return record


def test_verify_current_configuration_keeps_unknown_restart_provenance_and_zero_effects(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);index=w._index();before=(root/'homeassistant/configuration.yaml').read_bytes()
    result=command(ctx,'native_verify_apply',{'operation_id':oid})
    assert result['ok'],result
    terminal=ctx.read_state()['command_records'][oid]['result']['lifecycle']
    assert terminal['configuration_verified'] and terminal['restart_count_verified'] is False
    assert terminal['outcome']=='unknown' and terminal['late_effect_possible'] is True
    assert calls==['check','restart','check'] and w._index()==index and (root/'homeassistant/configuration.yaml').read_bytes()==before
    assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('conflict',['bytes','mode','index','not_ready','remote_job','check_failure'])
def test_verify_conflicts_keep_original_recovery_and_never_repeat_restart(apply_fixture,conflict):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);op=ctx.read_state()['active_operation'];snapshot=op['evidence']['snapshot']
    path=root/'homeassistant/configuration.yaml'
    if conflict=='bytes':path.write_bytes(path.read_bytes()+b'# changed\n')
    elif conflict=='mode':path.chmod(0o600 if path.stat().st_mode&0o7777!=0o600 else 0o640)
    elif conflict=='index':w.git._raw(('update-index','--skip-worktree','homeassistant/configuration.yaml'))
    elif conflict=='not_ready':ctx.core_disposition=lambda:'unknown'
    elif conflict=='remote_job':ctx.lifecycle_remote_inflight=lambda:True
    else:ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('check failed'))
    assert not command(ctx,'native_verify_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['active_operation'] and calls.count('restart')==1
    assert w.git._raw(('rev-parse',op['evidence']['ref'])).strip().decode()==snapshot


def test_verify_late_readiness_drift_retains_evidence(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    observations=iter(['running','stopped'])
    ctx.core_disposition=lambda:next(observations,'stopped')
    assert not command(ctx,'native_verify_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['active_operation'] and calls.count('restart')==1


def test_same_boot_app_restart_does_not_replay_restart_or_enable_rollback(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    ctx.repair_startup_state()
    inspected=command(ctx,'native_inspect_apply',{'operation_id':oid})
    assert inspected['ok'] and not inspected['native_result']['rollback_available']
    assert calls.count('restart')==1


def test_restart_worker_generation_change_never_publishes_success(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def restart():
        calls.append('restart');ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
    ctx.core_restart=restart
    assert not _apply(ctx,review)['ok']
    assert ctx.read_state()['active_operation']['evidence']['lifecycle']['outcome']=='unknown'
    assert calls==['check','restart']


def test_reboot_original_deadline_confirmation_and_consumed_unknown_are_server_enforced(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);ctx.core_disposition=lambda:'stopped'
    ctx.host_reboot=lambda:calls.append('host_reboot')
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    _expire_restart(ctx)
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':'true'})['ok']
    def reboot():calls.append('host_reboot');raise TimeoutError('host reply lost')
    ctx.host_reboot=reboot
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    op=ctx.read_state()['active_operation']
    assert op['evidence']['reboot']=={'dispatch_at':op['evidence']['reboot']['dispatch_at'],'outcome':'unknown','force':False}
    assert calls.count('host_reboot')==1


@pytest.mark.parametrize('bad',['backward','forward_only','invalid','missing'])
def test_reboot_clock_anomalies_cannot_enable_early(apply_fixture,bad):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);record=ctx.read_state()['active_operation']['evidence']
    import time
    from datetime import datetime,timezone
    if bad=='invalid':record['lifecycle']['deadline']=float('nan')
    elif bad=='missing':record['lifecycle'].pop('dispatch_at')
    else:
        with mock.patch('native_apply.time.time',return_value=time.time()+(-600 if bad=='backward' else 600)):
            assert w.apply._reboot_remaining(record)>0
        return
    assert w.apply._reboot_remaining(record)==300


def test_ready_core_suppresses_reboot_even_after_expiry(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);_expire_restart(ctx)
    ctx.host_reboot=lambda:calls.append('host_reboot')
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    assert 'host_reboot' not in calls


def test_reboot_readiness_after_persisted_intent_suppresses_effect(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);_expire_restart(ctx);ctx.core_disposition=lambda:'stopped'
    def changed(phase):
        if phase=='host_reboot_intent':ctx.core_disposition=lambda:'running'
    w.apply.checkpoint=changed;ctx.host_reboot=lambda:calls.append('host_reboot')
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    assert 'host_reboot' not in calls and ctx.read_state()['active_operation']['evidence']['reboot']['outcome']=='never_sent'


def test_stopped_rollback_restores_without_any_core_lifecycle_effect(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;path=root/'homeassistant/configuration.yaml';before=path.read_bytes();mode=path.stat().st_mode&0o7777;index=w._index()
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('invalid fixture'))
    assert not _apply(ctx,review)['ok'];oid=ctx.read_state()['active_operation']['command_id']
    ctx.do_core_check=lambda:calls.append('check');ctx.core_disposition=lambda:'stopped'
    assert command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert calls==['check'] and path.read_bytes()==before and path.stat().st_mode&0o7777==mode and w._index()==index


@pytest.mark.parametrize('change',['unknown','running_after_check'])
def test_rollback_unknown_or_stopped_drift_keeps_fence_without_compensation(apply_fixture,change):
    ctx,w,root,remote,calls=apply_fixture;path=root/'homeassistant/configuration.yaml'
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('invalid fixture'))
    assert not _apply(ctx,review)['ok'];oid=ctx.read_state()['active_operation']['command_id'];applied=path.read_bytes()
    ctx.core_disposition=lambda:'unknown' if change=='unknown' else 'stopped'
    def check():calls.append('check');ctx.core_disposition=lambda:'running'
    ctx.do_core_check=check
    assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['active_operation'] and 'reload' not in calls
    if change=='unknown':assert path.read_bytes()==applied and not calls


def test_new_boot_does_not_bypass_changed_mount_binding(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    ctx.host_boot_id=lambda:'22222222-2222-4222-8222-222222222222';ctx.core_disposition=lambda:'stopped'
    binding=w.apply._binding
    with mock.patch.object(w.apply,'_binding',side_effect=lambda ctx:[['changed',0,0]]+binding(ctx)[1:]):
        assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['active_operation'] and calls==['check','restart']


def test_exact_restore_restart_remains_refused(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    _source_metadata(ctx,w,root,apply_fixture[3])
    result=command(ctx,'native_review_restore',{'commit':w._prepared()['source'],'selected':['homeassistant/configuration.yaml']})
    assert not result['ok'] and 'restart Restore' in result['message'] and not calls


def test_typed_disposition_requires_exact_stopped_status_and_key():
    import supervisor
    unavailable=lambda *a:(_ for _ in ()).throw(RuntimeError('unavailable'))
    assert supervisor.core_disposition(lambda *a:{'state':'RUNNING'},lambda *a:None)=='running'
    assert supervisor.core_disposition(unavailable,lambda *a:(400,{'result':'error','error_key':'homeassistant_not_running_error'}))=='stopped'
    for status,body in [(200,{'result':'error','error_key':'homeassistant_not_running_error'}),(400,{'result':'error','message':'not running'}),(503,{'error_key':'homeassistant_not_running_error'})]:
        assert supervisor.core_disposition(unavailable,lambda *a:(status,body))=='unknown'


def test_interval_log_parser_aware_bounds_continuations_controls_and_repeats():
    from native_apply import filter_operation_logs
    from native_git import GitFailure
    from datetime import datetime,timezone
    start=datetime(2026,11,24,20,tzinfo=timezone.utc);end=datetime(2026,11,24,21,tzinfo=timezone.utc)
    raw='2026-11-24 19:59:59+00:00 old\n  secret old continuation\n2026-11-24 20:01:00+00:00 same\n  accepted continuation\n2026-11-24 20:01:00+00:00 same\n2026-11-24 22:00:00+00:00 future\n'
    value=filter_operation_logs(raw,start,end)
    assert len(value['lines'])==2 and all('old' not in row['text'] and 'future' not in row['text'] for row in value['lines'])
    assert value['lines'][0]['id']!=value['lines'][1]['id']
    with pytest.raises(GitFailure):filter_operation_logs('unreliable historical data',start,end)
    value=filter_operation_logs('2026-11-24T20:01:00Z \x1b[31m'+('x'*10000)+'\x00',start,end)
    assert value['warning'] and len(value['lines'][0]['text'])<2200 and '\x1b' not in value['lines'][0]['text'] and '\x00' not in value['lines'][0]['text']


def test_verified_new_boot_allows_guarded_exact_original_rollback(apply_fixture):
    original=(apply_fixture[2]/'homeassistant/configuration.yaml').read_bytes()
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    snapshot=ctx.read_state()['active_operation']['evidence']['snapshot'];index=w._index()
    ctx.host_boot_id=lambda:'22222222-2222-4222-8222-222222222222';ctx.core_disposition=lambda:'stopped'
    inspected=command(ctx,'native_inspect_apply',{'operation_id':oid})
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    assert ctx.read_state()['active_operation']['evidence']['snapshot']==snapshot
    result=command(ctx,'native_rollback_apply',{'operation_id':oid})
    assert result['ok'],result
    assert (root/'homeassistant/configuration.yaml').read_bytes()==original and w._index()==index
    assert calls==['check','restart','check'] and ctx.read_state()['active_operation'] is None


def test_relevant_log_read_never_changes_claim_or_generation(apply_fixture):
    import json
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    before=json.dumps(ctx.read_state(),sort_keys=True)
    from datetime import datetime,timezone
    stamp=datetime.now(timezone.utc).isoformat()
    observed=[]
    ctx.observe_supervisor=lambda method,path:(observed.append((method,path)) or (200,stamp+' interval log'))
    value=w.apply.relevant_logs(ctx,oid)
    assert value['lines'] and json.dumps(ctx.read_state(),sort_keys=True)==before
    assert observed==[('GET','/supervisor/logs?lines=500&format=timestamp&no_colors=1')]


def test_relevant_log_late_operation_change_discards_reply(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    from datetime import datetime,timezone
    def observe(*args):
        ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
        return 200,datetime.now(timezone.utc).isoformat()+' stale'
    ctx.observe_supervisor=observe
    from native_git import GitFailure
    with pytest.raises(GitFailure,match='stale reply'):w.apply.relevant_logs(ctx,oid)


def test_known_returned_restart_error_is_not_remote_unknown_and_allows_guarded_rollback(apply_fixture):
    import supervisor
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def restart():calls.append('restart');raise supervisor.CoreRestartReturnedError(400)
    ctx.core_restart=restart
    assert not _apply(ctx,review)['ok'];op=ctx.read_state()['active_operation'];oid=op['command_id']
    assert op['evidence']['lifecycle']['outcome']=='returned_error'
    ctx.core_disposition=lambda:'stopped'
    assert command(ctx,'native_inspect_apply',{'operation_id':oid})['native_result']['rollback_available']
    assert command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert calls==['check','restart','check']


def test_known_returned_success_readiness_failure_allows_same_boot_guarded_rollback(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def restart():calls.append('restart');ctx.core_disposition=lambda:'stopped'
    ctx.core_restart=restart
    assert not _apply(ctx,review)['ok'];op=ctx.read_state()['active_operation'];oid=op['command_id']
    assert op['evidence']['lifecycle']['outcome']=='returned_success'
    assert command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert calls==['check','restart','check']


def test_interrupted_before_request_preserves_positive_never_sent_fact(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture)
    def stop(phase):
        if phase=='restart_intent':raise RuntimeError('live worker stopped before entering request')
    w.apply.checkpoint=stop
    assert not _apply(ctx,review)['ok']
    assert ctx.read_state()['active_operation']['evidence']['lifecycle']['outcome']=='never_sent'
    assert calls==['check']


def test_verify_missing_boot_identity_retains_late_effect_uncertainty(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);ctx.host_boot_id=lambda:None
    assert command(ctx,'native_verify_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['command_records'][oid]['result']['lifecycle']['late_effect_possible'] is True


def test_typed_restart_adapter_separates_returned_api_error_from_transport_and_malformed():
    import supervisor
    from types import SimpleNamespace
    with mock.patch.dict(os.environ,{'SUPERVISOR_TOKEN':'fixture-only'}):
        calls=[]
        def response(command):calls.append(command);return SimpleNamespace(returncode=0,stdout='{"result":"ok"}\n200',stderr='')
        supervisor.restart_core_observed(response)
        assert calls[0][calls[0].index('--max-time')+1]=='180' and calls[0][-1]=='http://supervisor/core/restart'
        with pytest.raises(supervisor.CoreRestartReturnedError):supervisor.restart_core_observed(lambda command:SimpleNamespace(returncode=0,stdout='{"result":"error","error_key":"job_group_rejected"}\n400',stderr=''))
        for result in [SimpleNamespace(returncode=28,stdout='',stderr='fixture timeout'),SimpleNamespace(returncode=0,stdout='gateway unavailable\n504',stderr='')]:
            with pytest.raises(RuntimeError) as error:supervisor.restart_core_observed(lambda command:result)
            assert not isinstance(error.value,supervisor.CoreRestartReturnedError)


def test_compatible_before_check_edit_is_preserved_by_restart_apply(apply_fixture):
    ctx,w,root,calls,review=_restart_review(apply_fixture);path=root/'homeassistant/configuration.yaml'
    path.write_bytes(path.read_bytes()+b'# compatible pre-check append\n')
    assert _apply(ctx,review)['ok']
    assert path.read_bytes().endswith(b'# compatible pre-check append\n') and calls==['check','restart']


def test_returned_reboot_refusal_is_truthful_and_consumed(apply_fixture):
    import supervisor
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);_expire_restart(ctx);ctx.core_disposition=lambda:'stopped'
    def reboot():calls.append('host_reboot');raise supervisor.HostRebootReturnedError(400)
    ctx.host_reboot=reboot
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    assert ctx.read_state()['active_operation']['evidence']['reboot']['outcome']=='returned_error'
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    assert calls.count('host_reboot')==1


def test_production_core_check_has_finite_budget_and_nonforced_reboot_adapter(apply_fixture):
    import supervisor
    ctx,w,root,remote,calls=apply_fixture
    from app_context import AppContext
    with mock.patch.object(ctx,'call_supervisor',return_value={'result':'ok','data':{'result':'valid'}}) as call:
        AppContext.do_core_check(ctx)
        call.assert_called_once_with('POST','/core/check',None,timeout=120)
    with mock.patch('supervisor.observe_supervisor',return_value=(200,{'result':'ok'})) as observe:
        AppContext.host_reboot(ctx)
        assert observe.call_args.args[:3]==('POST','/host/reboot',{'force':False})
        assert observe.call_args.kwargs['max_time']==15


@pytest.mark.parametrize('original,current',[(None,'22222222-2222-4222-8222-222222222222'),('malformed','22222222-2222-4222-8222-222222222222'),('11111111-1111-4111-8111-111111111111','malformed')])
def test_invalid_original_or_current_boot_never_proves_new_boot(apply_fixture,original,current):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);op=ctx.read_state()['active_operation'];record=op['evidence']
    record['lifecycle']['boot_id']=original
    ctx.operation_store.update_native_apply_operation(oid,op['accepted_generation'],record,ctx.read_state()['operation_generation'])
    ctx.host_boot_id=lambda:current;ctx.core_disposition=lambda:'stopped'
    status=w.apply.recovery_status(ctx,record)
    assert not status['new_boot'] and status['rollback_blocked'] and not status['reboot_available']
    assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']


def test_reboot_exact_299_and_300_seconds_survive_same_boot_process_change(apply_fixture):
    from datetime import datetime,timezone
    ctx,w,root,remote,calls=apply_fixture
    record={'lifecycle':{'dispatch_at':datetime.fromtimestamp(1000,timezone.utc).isoformat(),'deadline':1300,'monotonic':100,'worker_token':'old-process'}}
    with mock.patch('native_apply.time.time',return_value=1299),mock.patch('native_apply.time.monotonic',return_value=399):
        assert w.apply._reboot_remaining(record)==1
    with mock.patch('native_apply.time.time',return_value=1300),mock.patch('native_apply.time.monotonic',return_value=400):
        assert w.apply._reboot_remaining(record)==0
    with mock.patch('native_apply.time.time',return_value=1600),mock.patch('native_apply.time.monotonic',return_value=399):
        assert w.apply._reboot_remaining(record)==1


def test_relevant_log_identical_occurrences_timezone_and_unicode_byte_bound():
    from native_apply import filter_operation_logs
    from datetime import datetime,timezone
    start=datetime(2026,11,24,20,tzinfo=timezone.utc);end=datetime(2026,11,24,21,tzinfo=timezone.utc)
    value=filter_operation_logs('2026-11-24T21:01:00+01:00 repeated\n'*2,start,end)
    assert len(value['lines'])==2 and value['lines'][0]['text']==value['lines'][1]['text'] and value['lines'][0]['id']!=value['lines'][1]['id']
    value=filter_operation_logs('2026-11-24T20:01:00Z \x9b31m'+('😀'*3000)+'\u202e',start,end)
    assert len(value['lines'][0]['text'].encode())<2100 and '\x9b' not in value['lines'][0]['text'] and '\u202e' not in value['lines'][0]['text'] and value['warning']



@pytest.mark.parametrize('outcome',['unknown','returned_success'])
def test_consumed_host_reboot_cannot_be_closed_by_same_boot_verify(apply_fixture,outcome):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);op=ctx.read_state()['active_operation'];record=op['evidence']
    record['reboot']={'outcome':outcome,'force':False,'dispatch_at':record['lifecycle']['dispatch_at']}
    ctx.operation_store.update_native_apply_operation(oid,op['accepted_generation'],record,ctx.read_state()['operation_generation'])
    assert not command(ctx,'native_verify_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['active_operation'] and calls==['check','restart']
    ctx.host_boot_id=lambda:'22222222-2222-4222-8222-222222222222'
    assert command(ctx,'native_verify_apply',{'operation_id':oid})['ok']
    terminal=ctx.read_state()['command_records'][oid]['result']
    assert terminal['reboot']==record['reboot'] and terminal['lifecycle']['late_effect_possible'] is False



def test_app_restart_during_reboot_preserves_original_owner_without_auxiliary_deadlock(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);_expire_restart(ctx);ctx.core_disposition=lambda:'stopped'
    def die():calls.append('host_reboot');raise SystemExit('process died after request')
    ctx.host_reboot=die
    with pytest.raises(SystemExit):command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})
    original=ctx.read_state()['active_operation']['evidence']
    auxiliary=[row for row in ctx.read_state()['command_records'].values() if row['command']=='native_reboot_host'][0]
    assert auxiliary['recovery_owner']==oid and auxiliary['status']=='running'
    ctx.repair_startup_state()
    assert ctx.read_state()['command_records'][auxiliary['command_id']]['status']=='terminal'
    assert ctx.read_state()['active_operation']['evidence']==original
    assert command(ctx,'native_inspect_apply',{'operation_id':oid})['ok']
    assert not command(ctx,'native_reboot_host',{'operation_id':oid,'confirmed':True})['ok']
    assert calls.count('host_reboot')==1 and calls.count('restart')==1


def test_app_restart_after_verify_resolution_uses_durable_original_result_without_new_fence(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture)
    update=ctx.update_command
    def die(command_id,status,result=None):
        if status=='terminal' and command_id!=oid:raise SystemExit('response publication crash after resolution')
        return update(command_id,status,result)
    with mock.patch.object(ctx,'update_command',side_effect=die):
        with pytest.raises(SystemExit):command(ctx,'native_verify_apply',{'operation_id':oid})
    original=ctx.read_state()['command_records'][oid]['result'];assert original['lifecycle']['configuration_verified']
    assert ctx.read_state()['active_operation'] is None
    ctx.repair_startup_state()
    assert ctx.read_state()['active_operation'] is None and ctx.read_state()['command_records'][oid]['result']==original
    assert all(row['status']=='terminal' for row in ctx.read_state()['command_records'].values())
    assert calls==['check','restart','check']


def test_concurrent_verify_keeps_recovery_commands_fenced_and_logs_read_only(apply_fixture):
    import threading,json
    from datetime import datetime,timezone
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);entered=threading.Event();release=threading.Event();results=[]
    def check():calls.append('check');entered.set();assert release.wait(10)
    ctx.do_core_check=check
    thread=threading.Thread(target=lambda:results.append(command(ctx,'native_verify_apply',{'operation_id':oid})))
    thread.start()
    try:
        assert entered.wait(10)
        for name,payload in [('native_rollback_apply',{'operation_id':oid}),('native_reboot_host',{'operation_id':oid,'confirmed':True}),('native_verify_apply',{'operation_id':oid})]:
            assert not command(ctx,name,payload)['ok']
        before=json.dumps(ctx.read_state(),sort_keys=True)
        ctx.observe_supervisor=lambda *a:(200,datetime.now(timezone.utc).isoformat()+' relevant')
        assert w.apply.relevant_logs(ctx,oid)['lines']
        assert json.dumps(ctx.read_state(),sort_keys=True)==before
    finally:release.set();thread.join(10)
    assert not thread.is_alive() and results[0]['ok'],results
    assert calls==['check','restart','check'] and ctx.read_state()['active_operation'] is None


def test_verify_generation_change_after_check_never_settles_old_authority(apply_fixture):
    ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);original=ctx.read_state()['active_operation']['evidence'];ref=original['ref']
    def check():
        calls.append('check');ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
    ctx.do_core_check=check
    assert not command(ctx,'native_verify_apply',{'operation_id':oid})['ok']
    assert ctx.read_state()['active_operation']['evidence']==original
    assert w.git._raw(('rev-parse',ref)).strip().decode()==original['snapshot']
    assert calls==['check','restart','check']


@pytest.mark.parametrize('path',['restart','reboot','verify','completion'])
def test_c1_core_drift_during_real_git_guard_cannot_dispatch_or_settle(path,apply_fixture):
    if path in {'restart','completion'}:
        ctx,w,root,calls,review=_restart_review(apply_fixture);oid=None
    else:
        ctx,w,root,calls,oid=_uncertain_restart(apply_fixture);review=None
    state={'core':'stopped' if path=='reboot' else 'running','armed':False,'changed':False,'observations':0}
    if path=='reboot':_expire_restart(ctx)
    original=w.git.remote_commit;effects=[]
    def core():
        phase=(ctx.read_state()['active_operation'].get('evidence') or {}).get('phase')
        state['observations']+=1
        if path=='verify' and state['observations']==2:state['armed']=True
        if path=='completion' and phase=='observing_core' and not state['changed']:state['armed']=True
        return state['core']
    def source(*args,**kwargs):
        value=original(*args,**kwargs);phase=(ctx.read_state()['active_operation'].get('evidence') or {}).get('phase')
        trigger=state['armed'] or path=='restart' and phase=='restart_intent' or path=='reboot' and phase=='host_reboot_intent'
        if trigger and not state['changed']:
            state.update(core='running' if path=='reboot' else 'stopped',changed=True,armed=False)
        return value
    ctx.core_disposition=core;w.git.remote_commit=source
    ctx.core_restart=lambda:effects.append(('restart',state['core']))
    ctx.host_reboot=lambda:effects.append(('reboot',state['core']))
    result=(_apply(ctx,review) if review else command(ctx,'native_reboot_host' if path=='reboot' else 'native_verify_apply',{'operation_id':oid,**({'confirmed':True} if path=='reboot' else {})}))
    assert state['changed'] and not result['ok'],result
    assert not effects if path in {'restart','reboot','verify'} else effects==[('restart','running')]
    op=ctx.read_state()['active_operation'];assert op
    assert w.git._raw(('rev-parse',op['evidence']['ref'])).strip().decode()==op['evidence']['snapshot']
    assert op['evidence'].get('lifecycle',{}).get('configuration_verified') is not True


@pytest.mark.parametrize('drift',['index','source','prepared','scope','options','generation','selected'])
def test_c1_final_core_observation_still_fences_local_authority_and_selected_outputs(apply_fixture,drift):
    ctx,w,root,calls,review=_restart_review(apply_fixture);changed=[]
    def core():
        op=ctx.read_state()['active_operation'] or {};record=op.get('evidence') or {}
        if record.get('phase')=='restart_intent' and not changed:
            changed.append(drift)
            if drift=='index':w.git._raw(('update-index','--skip-worktree','homeassistant/configuration.yaml'))
            elif drift=='source':w.git._raw(('update-ref','-d','refs/remotes/origin/'+record['prepared']['branch']))
            elif drift=='prepared':(w.data/'prepared.json').write_text('{}')
            elif drift=='scope':(w.data/'selection.json').write_text('{}')
            elif drift=='options':
                options=ctx.load_options();options['restart_core_after_apply']=False;ctx.load_options=lambda:dict(options)
            elif drift=='generation':ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
            else:
                target=root/'homeassistant/configuration.yaml';target.write_bytes(target.read_bytes()+b'# during final Core read\n')
        return 'running'
    ctx.core_disposition=core
    assert not _apply(ctx,review)['ok']
    assert changed and calls==['check'] and ctx.read_state()['active_operation']


@pytest.mark.parametrize('where',['effect','terminal'])
def test_c1_stopped_rollback_core_drift_in_guard_retains_evidence_without_compensation(apply_fixture,where):
    ctx,w,root,remote,calls=apply_fixture;target=root/'homeassistant/configuration.yaml';before=target.read_bytes()
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('fixture invalid'))
    assert not _apply(ctx,review)['ok'];oid=ctx.read_state()['active_operation']['command_id'];applied=target.read_bytes()
    state={'core':'stopped','armed':False,'changed':False,'finishing':False};original=w.git.remote_commit;finish=w.apply._finish
    def finishing(*args,**kwargs):state['finishing']=True;return finish(*args,**kwargs)
    w.apply._finish=finishing
    def core():
        phase=(ctx.read_state()['active_operation'].get('evidence') or {}).get('phase')
        if not state['changed'] and (where=='effect' and phase=='rolling_back' or where=='terminal' and state['finishing']):state['armed']=True
        return state['core']
    def source(*args,**kwargs):
        value=original(*args,**kwargs)
        if state['armed']:state.update(core='running',changed=True,armed=False)
        return value
    ctx.core_disposition=core;w.git.remote_commit=source;ctx.do_core_check=lambda:calls.append('check')
    result=command(ctx,'native_rollback_apply',{'operation_id':oid})
    assert state['changed'] and not result['ok'] and ctx.read_state()['active_operation'],result
    assert 'reload' not in calls and target.read_bytes()==(applied if where=='effect' else before)


def test_c1_short_byte_multiline_log_cap_warns_for_dropped_interval_record():
    from native_apply import filter_operation_logs
    from datetime import datetime,timezone
    raw='2026-11-24 20:01:00+00:00 traceback head\n'+'  continuation\n'*501+'2026-11-24 20:01:01+00:00 last record\n'
    assert len(raw.encode())<65536
    value=filter_operation_logs(raw,datetime(2026,11,24,20,tzinfo=timezone.utc),datetime(2026,11,24,21,tzinfo=timezone.utc))
    assert len(value['lines'])==1 and 'last record' in value['lines'][0]['text'] and value['warning']
    assert 'continuation' not in value['lines'][0]['text']


@pytest.mark.parametrize('change',['root_device','root_inode','git_device','target_device','same_worker','missing_worker'])
def test_c1_only_proven_recovery_process_can_tolerate_production_root_overlay_device(apply_fixture,change):
    from pathlib import Path
    ctx,w,root,remote,calls=apply_fixture
    saved=[['/',50,262192],['/data/native/repository.git',65032,138699],['/homeassistant',65032,146467],['/addon_configs',65032,146677]]
    actual=[list(row) for row in saved];actual[0][1]=49
    record={'binding':saved,'worker_token':'0'*32,'worker_boot_id':'11111111-1111-4111-8111-111111111111'}
    if change=='root_inode':actual[0][2]+=1
    elif change=='git_device':actual[1][1]+=1
    elif change=='target_device':actual[2][1]+=1
    elif change=='same_worker':record['worker_token']=ctx.lifecycle_worker_token
    elif change=='missing_worker':record.pop('worker_token')
    ctx.host_boot_id=lambda:'11111111-1111-4111-8111-111111111111'
    with mock.patch.object(w.git,'root',Path('/')),mock.patch.object(w.apply,'_binding',return_value=actual),mock.patch.object(w.apply,'_root_is_overlay',return_value=True),mock.patch.object(ctx,'config_dir',Path('/homeassistant')),mock.patch.object(ctx,'addon_configs_dir',Path('/addon_configs')):
        assert w.apply._binding_matches(ctx,record,True) is (change=='root_device')
        assert not w.apply._binding_matches(ctx,record,False)


def test_c1_worker_nonce_is_process_wide_and_admission_keeps_nonlifecycle_provenance(apply_fixture):
    from app_context import AppContext
    a=object.__new__(AppContext);b=object.__new__(AppContext)
    assert a.lifecycle_worker_token==b.lifecycle_worker_token
    ctx,w,root,remote,calls=apply_fixture;ctx.host_boot_id=lambda:'11111111-1111-4111-8111-111111111111'
    review=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})['native_result']
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('fixture invalid'))
    assert not _apply(ctx,review)['ok']
    evidence=ctx.read_state()['active_operation']['evidence']
    assert evidence['worker_token']==ctx.lifecycle_worker_token and evidence['worker_boot_id']==ctx.host_boot_id() and not evidence.get('lifecycle')



@pytest.mark.parametrize('case',['new_boot','same_boot','malformed_original','missing_current','nonoverlay','git_inode','target_inode','root_path','apply'])
def test_c2_new_host_boot_only_tolerates_actual_production_overlay_root_identity(case,apply_fixture):
    from pathlib import Path
    ctx,w,root,remote,calls=apply_fixture
    original='11111111-1111-4111-8111-111111111111';current='22222222-2222-4222-8222-222222222222'
    saved=[['/',49,262192],['/data/native/repository.git',65032,138699],['/homeassistant',65032,146467],['/addon_configs',65032,146677]]
    actual=[list(row) for row in saved];actual[0]=['/',50,262191]
    record={'binding':saved,'lifecycle':{'boot_id':original,'worker_token':'0'*32}}
    if case=='same_boot':current=original
    elif case=='malformed_original':record['lifecycle']['boot_id']='not-a-boot-id'
    elif case=='missing_current':current=None
    elif case=='git_inode':actual[1][2]+=1
    elif case=='target_inode':actual[2][2]+=1
    elif case=='root_path':actual[0][0]='/unrelated'
    ctx.host_boot_id=lambda:current
    with mock.patch.object(w.git,'root',Path('/')),mock.patch.object(w.apply,'_binding',return_value=actual),mock.patch.object(w.apply,'_root_is_overlay',return_value=case!='nonoverlay'),mock.patch.object(ctx,'config_dir',Path('/homeassistant')),mock.patch.object(ctx,'addon_configs_dir',Path('/addon_configs')):
        assert w.apply._binding_matches(ctx,record,case!='apply') is (case=='new_boot')
    assert record['binding']==saved and saved[0]==['/',49,262192]


@pytest.mark.parametrize('raw,device,expected',[
    ('1 2 0:50 / / rw - overlay overlay rw\n',50,True),
    ('1 2 0:50 / / rw shared:7 - overlay overlay rw\n',50,True),
    ('1 2 0:50 / / rw - ext4 /dev/vda rw\n',50,False),
    ('1 2 0:51 / / rw - overlay overlay rw\n',50,False),
    ('1 2 0:50 /subdir / rw - overlay overlay rw\n',50,False),
    ('1 2 0:50 / / rw - overlay overlay rw\n1 2 0:50 / / rw - overlay overlay rw\n',50,False),
    ('malformed mount metadata\n',50,False),
    ('',50,False),
])
def test_c2_kernel_root_overlay_recognition_is_exact_and_fails_unknown(raw,device,expected):
    from native_apply import root_overlay_mount
    assert root_overlay_mount(raw,device) is expected


def test_c2_unknown_or_replaced_kernel_root_metadata_refuses_overlay_proof(apply_fixture):
    import io
    from types import SimpleNamespace
    ctx,w,root,remote,calls=apply_fixture
    with mock.patch('native_apply.open',return_value=io.BytesIO(b'1 2 0:50 / / rw - overlay overlay rw\n')),mock.patch('native_apply.os.fstat',return_value=SimpleNamespace(st_dev=50,st_ino=262191)):
        assert w.apply._root_is_overlay(['/',50,262191])
    with mock.patch('native_apply.open',side_effect=OSError('no kernel mount data')):
        assert not w.apply._root_is_overlay(['/',50,262191])
    with mock.patch('native_apply.open',return_value=io.BytesIO(b'1 2 0:50 / / rw - overlay overlay rw\n')),mock.patch('native_apply.os.fstat',return_value=SimpleNamespace(st_dev=50,st_ino=262190)):
        assert not w.apply._root_is_overlay(['/',50,262191])


@pytest.fixture
def lovelace_fixture(apply_fixture,monkeypatch):
    import json
    from types import SimpleNamespace
    from native_metadata import Manifest,Record
    ctx,w,root,remote,calls=apply_fixture;source=remote.parent/'source'
    ctx.storage_lifecycle_remote_inflight=lambda:ctx.lifecycle_remote_inflight()
    ctx.storage_core_stop_disposition=lambda:ctx.core_disposition()
    ctx.startup_mount_inventory=lambda:[]
    # Host-only simulation checks the protocol; installed Linux tests own actual renameat2 evidence.
    def exchange(config,private,name='stage'):
        os.rename('.storage','.exchange-fixture',src_dir_fd=config,dst_dir_fd=config)
        os.rename(name,'.storage',src_dir_fd=private,dst_dir_fd=config)
        os.rename('.exchange-fixture',name,src_dir_fd=config,dst_dir_fd=private)
    monkeypatch.setattr('native_storage_tree.exchange',exchange)
    # macOS host Python has no Linux xattr API; real metadata/exchange is independently qualified in Linux Lab.
    if not hasattr(os,'listxattr'):
        monkeypatch.setattr(os,'listxattr',lambda fd:[],raising=False)
        monkeypatch.setattr(os,'getxattr',lambda fd,key:b'',raising=False)
        monkeypatch.setattr(os,'setxattr',lambda fd,key,value:None,raising=False)
    relative='homeassistant/.storage/lovelace';target=root/relative
    target.parent.mkdir(mode=0o700);(source/relative).parent.mkdir()
    before=b'{"version":1,"minor_version":1,"key":"lovelace","data":{"config":{"title":"Live","views":[]}}}\n'
    after=before.replace(b'Live',b'Git')
    target.write_bytes(before);target.chmod(0o640);(source/relative).write_bytes(after)
    info=target.stat();folder=source/'.ha-ops';folder.mkdir(exist_ok=True)
    metadata=Manifest((Record(b'homeassistant','directory',info.st_uid,info.st_gid,0o755),Record(b'homeassistant/.storage','directory',info.st_uid,info.st_gid,0o700),Record(relative.encode(),'file',info.st_uid,info.st_gid,0o640)))
    (folder/'permissions.json').write_bytes(metadata.encode());git(source,'add','.');git(source,'commit','-m','Lovelace fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    state={'core':'running'};ctx.core_disposition=lambda:state['core'];ctx.host_boot_id=lambda:'11111111-1111-4111-8111-111111111111';ctx.lifecycle_remote_inflight=lambda:False
    channel=SimpleNamespace();channel.storage_ready=lambda:channel;ctx.direct_channel=channel
    def stop():calls.append('stop');state['core']='stopped'
    def start():calls.append('start');state['core']='running'
    ctx.native_storage_stop=stop;ctx.native_storage_start=start
    return ctx,w,root,remote,calls,state,before,after


def _confirm_storage(ctx):
    owner=ctx.read_state()['active_operation']['command_id']
    result=command(ctx,'native_leave_apply',dict(operation_id=owner,confirmed=True,confirmation_id=ctx.read_state()['active_operation']['evidence']['storage_user_check']['confirmation_id']))
    assert result['ok'],result
    return result


def _lovelace_review(ctx):
    result=command(ctx,'native_review_apply',{'selected':['homeassistant/.storage/lovelace']})
    assert result['ok'],result
    assert result['native_result']['storage']
    return result['native_result']


def test_lovelace_positive_existing_git_stop_patch_check_start_exact_index(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;index=w._index_snapshot();neighbor=(root/'homeassistant/configuration.yaml').read_bytes()
    review=_lovelace_review(ctx);result=_apply(ctx,review)
    assert result['ok'],result
    assert calls==['stop','check','start'] and state['core']=='running'
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==after and (root/'homeassistant/.storage/lovelace').stat().st_mode&0o7777==0o640
    assert w._index_snapshot()==index and (root/'homeassistant/configuration.yaml').read_bytes()==neighbor
    assert ctx.read_state()['active_operation']['evidence']['phase']=='storage_awaiting_confirmation'
    _confirm_storage(ctx)
    assert ctx.read_state()['active_operation'] is None


def test_lovelace_review_input_change_refuses_before_stop(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx)
    target=root/'homeassistant/.storage/lovelace';target.write_bytes(before+b' ')
    assert not _apply(ctx,review)['ok'] and not calls and target.read_bytes()==before+b' '


def test_lovelace_shutdown_flush_requires_new_review_and_explicit_no_write_closure(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx);target=root/'homeassistant/.storage/lovelace'
    def stop():calls.append('stop');state['core']='stopped';target.write_bytes(before+b' ')
    ctx.native_storage_stop=stop
    result=_apply(ctx,review);assert not result['ok'] and 'new Review' in result['message'],result
    op=ctx.read_state()['active_operation'];assert not op['evidence'].get('snapshot')
    assert command(ctx,'native_inspect_apply',{'operation_id':op['command_id']})['ok']
    closed=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert closed['ok'],closed
    assert not closed['native_result']['rolled_back'] and target.read_bytes()==before+b' ' and state['core']=='stopped' and calls==['stop']


def test_lovelace_recorded_prestart_interruption_exact_rollback_leaves_stopped(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx);index=w._index_snapshot()
    def interrupt(phase):
        if phase=='storage_before_start':raise RuntimeError('controlled prestart interruption')
    w.apply.checkpoint=interrupt
    assert not _apply(ctx,review)['ok']
    op=ctx.read_state()['active_operation'];assert op['evidence']['storage_tree']['ready'] and state['core']=='stopped'
    ctx.repair_startup_state();w.apply.checkpoint=lambda phase:None
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and w._index_snapshot()==index and state['core']=='stopped'
    assert calls==['stop','check']


@pytest.mark.parametrize('action',['stop','start'])
@pytest.mark.parametrize('returned_error',[False,True])
def test_lovelace_unknown_lifecycle_never_replays_or_writes_through_debt(lovelace_fixture,action,returned_error):
    import supervisor
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx);index=w._index_snapshot()
    def fail():
        calls.append(action);state['core']='stopped'
        if returned_error:raise supervisor.CoreLifecycleReturnedError(action,400)
        raise TimeoutError('lost shielded response')
    setattr(ctx,'native_storage_'+action,fail)
    assert not _apply(ctx,review)['ok'];op=ctx.read_state()['active_operation'];oid=op['command_id']
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==(before if action=='stop' else after)
    ctx.repair_startup_state();inspected=command(ctx,'native_inspect_apply',{'operation_id':oid})
    assert inspected['ok'] and not inspected['native_result']['rollback_available'],inspected
    for name in ['native_rollback_apply','native_leave_apply','native_verify_apply','native_reboot_host']:
        assert not command(ctx,name,{'operation_id':oid,**({'confirmed':True} if name=='native_reboot_host' else {})})['ok']
    assert calls.count(action)==1 and w._index_snapshot()==index and ctx.read_state()['active_operation']
    if action=='stop':assert not op['evidence'].get('snapshot') and calls==['stop']
    else:
        ctx.host_boot_id=lambda:'22222222-2222-4222-8222-222222222222'
        result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert result['ok'],result
        assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and state['core']=='stopped' and calls.count('start')==1


@pytest.mark.parametrize('phase',['storage_stop_intent','storage_stopped','snapshotting','storage_before_start'])
def test_lovelace_hard_interruption_survives_startup_without_lifecycle_replay(lovelace_fixture,phase):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx)
    def die(current):
        if current==phase:raise SystemExit('simulated process exit')
    w.apply.checkpoint=die
    with pytest.raises(SystemExit):_apply(ctx,review)
    op=ctx.read_state()['active_operation'];oid=op['command_id'];old_calls=list(calls)
    ctx.repair_startup_state();w.apply.checkpoint=lambda phase:None
    result=command(ctx,'native_inspect_apply',{'operation_id':oid});assert result['ok'],result
    assert calls==old_calls and ctx.read_state()['active_operation']
    if phase=='storage_before_start':
        assert result['native_result']['rollback_available'] and (root/'homeassistant/.storage/lovelace').read_bytes()==after
        assert command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
        assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and state['core']=='stopped'
    elif phase=='storage_stopped':
        closed=command(ctx,'native_rollback_apply',{'operation_id':oid});assert closed['ok'] and not closed['native_result']['rolled_back']
        assert state['core']=='stopped' and calls==['stop']
    elif phase=='snapshotting':
        closed=command(ctx,'native_rollback_apply',{'operation_id':oid});assert closed['ok'] and not closed['native_result']['rolled_back']
        assert state['core']=='stopped' and calls==['stop']
    else:assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']


@pytest.mark.parametrize('change',['bytes','inode','mode','parent'])
def test_lovelace_exact_review_input_drift_refuses_without_stop(lovelace_fixture,change):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx);target=root/'homeassistant/.storage/lovelace'
    if change=='bytes':target.write_bytes(before+b' ')
    elif change=='inode':
        replacement=target.with_name('replacement');replacement.write_bytes(before);replacement.chmod(0o640);os.replace(replacement,target)
    elif change=='mode':target.chmod(0o600)
    else:target.parent.chmod(0o755)
    result=_apply(ctx,review)
    assert not result['ok'] and 'new Review' in result['message'] and not calls,result


@pytest.mark.parametrize('bad',[
    b'{"version":true,"key":"lovelace","data":{"config":{}}}',
    b'{"version":1,"minor_version":2,"key":"lovelace","data":{"config":{}}}',
    b'{"version":1,"key":"other","data":{"config":{}}}',
    b'{"version":1,"key":"lovelace","data":{"config":[]}}',
    b'{"version":1,"key":"lovelace","data":{"config":{"x":NaN}}}',
    b'{"version":1,"key":"lovelace","data":{"config":{"title":"A","title":"B"}}}',
    b'\xff\xfe malformed',
])
def test_storage_git_candidate_is_opaque_without_lovelace_schema(lovelace_fixture,bad):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;source=remote.parent/'source';(source/'homeassistant/.storage/lovelace').write_bytes(bad)
    git(source,'add','.');git(source,'commit','-m','Invalid candidate fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    review=_lovelace_review(ctx);index=w._index_snapshot();result=_apply(ctx,review)
    assert result['ok'] and calls==['stop','check','start'] and (root/'homeassistant/.storage/lovelace').read_bytes()==bad,result
    assert w._index_snapshot()==index and not list(w.data.glob('storage-candidate-*'))


@pytest.mark.parametrize('selection',[['homeassistant/.storage/lovelace','homeassistant/configuration.yaml'],['homeassistant/.storage/lovelace.other']])
def test_lovelace_mixed_or_other_key_never_reaches_lifecycle(lovelace_fixture,selection):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    result=command(ctx,'native_review_apply',{'selected':selection});assert not result['ok'] and not calls


def test_storage_creation_uses_same_source_metadata_and_history_has_distinct_exact_review(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    result=command(ctx,'native_review_restore',{'commit':w._prepared()['source'],'selected':['homeassistant/.storage/lovelace']})
    assert result['ok'] and result['native_result']['write_policy']=='restore' and result['native_result']['storage'] and not calls
    (root/'homeassistant/.storage/lovelace').unlink()
    review=_lovelace_review(ctx);assert review['file_metadata_required'] and not calls
    assert _apply(ctx,review,metadata=True)['ok']


@pytest.mark.parametrize('core',['running','stopped'])
def test_lovelace_durable_never_sent_stop_explicit_closure_reports_current_disposition(lovelace_fixture,core):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx)
    def fail(phase):
        if phase=='storage_stop_intent':state['core']=core;raise RuntimeError('pre-dispatch refusal')
    w.apply.checkpoint=fail
    assert not _apply(ctx,review)['ok'];op=ctx.read_state()['active_operation']
    assert op['evidence']['storage_lifecycle']['stop']['outcome']=='never_sent'
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    assert not result['native_result']['rolled_back'] and core in result['native_result']['message'] and not calls and (root/'homeassistant/.storage/lovelace').read_bytes()==before


def test_lovelace_missing_direct_witness_refuses_before_stop(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;review=_lovelace_review(ctx)
    ctx.direct_channel=None
    assert not _apply(ctx,review)['ok'] and not calls and (root/'homeassistant/.storage/lovelace').read_bytes()==before


def test_lovelace_global_yaml_restart_policy_never_adds_restart_or_reload(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;options=ctx.load_options();options.update(restart_core_after_apply=True,restart_core_after_rollback=True)
    ctx.load_options=lambda:dict(options);ctx.core_restart=lambda:calls.append('forbidden_restart')
    assert _apply(ctx,_lovelace_review(ctx))['ok']
    assert calls==['stop','check','start']


def test_lovelace_running_drift_before_live_patch_refuses_without_compensation(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def drift(phase):
        if phase=='before_live_write':state['core']='running'
    w.apply.checkpoint=drift
    assert not _apply(ctx,_lovelace_review(ctx))['ok']
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and calls==['stop'] and ctx.read_state()['active_operation']


def test_lovelace_real_typed_stop_start_adapters_are_bounded_nonforced_and_once():
    import supervisor
    from types import SimpleNamespace
    with mock.patch.dict(os.environ,{'SUPERVISOR_TOKEN':'fixture-only'}):
        commands=[]
        def call(command):commands.append(command);return SimpleNamespace(returncode=0,stdout='{"result":"ok"}\n200',stderr='')
        supervisor.storage_core_action('stop',call);supervisor.storage_core_action('start',call)
        assert len(commands)==2 and commands[0][-1].endswith('/core/stop') and commands[1][-1].endswith('/core/start')
        assert commands[0][commands[0].index('-d')+1]=='{"force": false}' and '-d' not in commands[1]
        assert all(command[command.index('--max-time')+1]=='180' for command in commands)
        with pytest.raises(RuntimeError):supervisor.storage_core_action('stop',lambda command:SimpleNamespace(returncode=28,stdout='',stderr='timeout'))


@pytest.mark.parametrize('where',['attribute','config','start_generation'])
def test_lovelace_postwrite_wait_drift_prevents_next_effect_and_retains_snapshot(lovelace_fixture,where):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    if where=='attribute':
        original=w.apply._attrs
        def changed(*args,**kwargs):state['core']='running';return original(*args,**kwargs)
        w.apply._attrs=changed
    elif where=='config':
        def check():calls.append('check');state['core']='unknown'
        ctx.do_core_check=check
    else:
        def generation(phase):
            if phase=='storage_start_intent':ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
        w.apply.checkpoint=generation
    result=_apply(ctx,_lovelace_review(ctx));assert not result['ok'] and 'start' not in calls,result
    op=ctx.read_state()['active_operation'];assert op['evidence']['storage_tree']['ready']
    assert not op['evidence'].get('ref_owned')
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==after


def test_lovelace_file_selection_does_not_grant_existing_parent_metadata(lovelace_fixture):
    from native_metadata import Manifest,Record
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;source=remote.parent/'source';path=root/'homeassistant/.storage/lovelace';info=path.stat()
    metadata=Manifest((Record(b'homeassistant','directory',info.st_uid,info.st_gid,0o755),Record(b'homeassistant/.storage','directory',info.st_uid,info.st_gid,0o750),Record(b'homeassistant/.storage/lovelace','file',info.st_uid,info.st_gid,0o640)))
    (source/'.ha-ops/permissions.json').write_bytes(metadata.encode());git(source,'add','.');git(source,'commit','-m','Parent metadata fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    displayed=command(ctx,'native_preview',{'direction':'apply'})
    assert displayed['ok'],displayed
    directory=next(row for row in displayed['native_result']['patches'] if row['path']=='homeassistant/.storage')
    assert directory['entry_kind']=='directory' and not directory['eligible'] and 'storage' in directory['reason']
    assert not command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant/.storage']))['ok']
    assert command(ctx,'native_review_save',dict(selected=[],selected_directories=['homeassistant/.storage'],subject='Record known storage folder'))['ok']
    review=_lovelace_review(ctx)
    with mock.patch.object(w.apply,'_parent_attrs',side_effect=AssertionError('File checkbox granted folder mutation')):
        result=command(ctx,'native_apply',dict(review_id=review['review_id'],metadata_ack=False,backup_ack=False,parents_ack=True))
    assert result['ok'] and path.parent.stat().st_mode&0o7777==0o700,result
    assert calls==['stop','check','start']


def test_lovelace_rollback_unknown_child_or_running_drift_preserves_bytes(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def pause(phase):
        if phase=='storage_before_start':raise RuntimeError('prestart')
    w.apply.checkpoint=pause;assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id'];w.apply.checkpoint=lambda phase:None
    def drift(phase):
        if phase=='storage_tree_exchange_intent':state['core']='running'
    w.apply.checkpoint=drift
    result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert not result['ok']
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==after and calls==['stop','check'] and ctx.read_state()['active_operation']


def test_lovelace_snapshot_publication_ambiguity_is_never_adopted_or_cleared(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def fail(phase):
        if phase=='storage_stopped':raise RuntimeError('before snapshot')
    w.apply.checkpoint=fail;assert not _apply(ctx,_lovelace_review(ctx))['ok'];op=ctx.read_state()['active_operation'];ref='refs/ha-ops/native-apply/'+op['command_id']
    w.git._raw(('update-ref',ref,w._prepared()['source']))
    for action in ['native_inspect_apply','native_rollback_apply','native_leave_apply']:
        assert not command(ctx,action,{'operation_id':op['command_id']})['ok']
    assert w.git._raw(('rev-parse',ref)).strip().decode()==w._prepared()['source'] and calls==['stop']


def test_lovelace_current_channel_replacement_during_last_read_prevents_stop(lovelace_fixture):
    from types import SimpleNamespace
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;original=ctx.core_disposition
    def changed():
        op=ctx.read_state()['active_operation'] or {}
        if (op.get('evidence') or {}).get('phase')=='storage_stop_intent':ctx.direct_channel=SimpleNamespace(storage_ready=lambda:True)
        return original()
    ctx.core_disposition=changed
    assert not _apply(ctx,_lovelace_review(ctx))['ok'] and not calls and (root/'homeassistant/.storage/lovelace').read_bytes()==before


def test_lovelace_concurrent_recovery_cannot_race_a_running_apply(lovelace_fixture):
    import threading
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;entered=threading.Event();release=threading.Event();results=[]
    def stop():calls.append('stop');entered.set();assert release.wait(10);state['core']='stopped'
    ctx.native_storage_stop=stop;review=_lovelace_review(ctx)
    thread=threading.Thread(target=lambda:results.append(_apply(ctx,review)));thread.start()
    try:
        assert entered.wait(10);oid=ctx.read_state()['active_operation']['command_id']
        for action in ['native_inspect_apply','native_rollback_apply','native_leave_apply']:
            assert not command(ctx,action,{'operation_id':oid})['ok']
    finally:release.set();thread.join(10)
    assert not thread.is_alive() and results[0]['ok'] and calls==['stop','check','start'],results



def test_lovelace_source_symlink_never_reaches_scratch_or_lifecycle(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;source=remote.parent/'source';target=source/'homeassistant/.storage/lovelace'
    target.unlink();target.symlink_to('/unrelated/private/path');git(source,'add','.');git(source,'commit','-m','Unsupported symlink fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    result=command(ctx,'native_review_apply',{'selected':['homeassistant/.storage/lovelace']})
    assert not result['ok'] and not calls and not list(w.data.glob('lovelace-candidate-*'))


def test_lovelace_snapshot_cannot_override_missing_stop_receipt(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def pause(phase):
        if phase=='storage_before_start':raise RuntimeError('prestart')
    w.apply.checkpoint=pause;assert not _apply(ctx,_lovelace_review(ctx))['ok'];op=ctx.read_state()['active_operation'];evidence=op['evidence'];evidence['storage_lifecycle']['stop']['outcome']='unknown'
    ctx.operation_store.update_native_apply_operation(op['command_id'],op['accepted_generation'],evidence,ctx.read_state()['operation_generation'])
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert not result['ok'] and ctx.read_state()['active_operation']
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==after and calls==['stop','check']


def test_lovelace_successful_start_with_unready_core_retains_snapshot(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;target=root/'homeassistant/.storage/lovelace'
    def start():calls.append('start');state['core']='running';target.unlink()
    ctx.native_storage_start=start
    state['core']='running'
    def unready():calls.append('start');state['core']='unknown';target.unlink()
    ctx.native_storage_start=unready
    result=_apply(ctx,_lovelace_review(ctx));assert not result['ok'],result
    op=ctx.read_state()['active_operation'];assert op and op['evidence']['storage_lifecycle']['start']['outcome']=='returned_success'
    assert not op['evidence']['storage_lifecycle']['configuration_verified'] and op['evidence']['storage_tree']['ready'] and not op['evidence'].get('ref_owned')
    state['core']='running'
    assert command(ctx,'native_stop_storage_core',{'operation_id':op['command_id'],'confirmed':True})['ok']
    assert command(ctx,'native_rollback_apply',{'operation_id':op['command_id']})['ok'] and target.read_bytes()==before
    assert calls==['stop','check','start','stop']


@pytest.mark.parametrize('fragment',[b'1e999',b'"\\ud800"',b'{"\\udfff":1}'])
@pytest.mark.parametrize('where',['base','candidate'])
def test_storage_actual_git_opaque_scalars_preserve_exact_candidate(lovelace_fixture,fragment,where):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;raw=b'{"version":1,"key":"lovelace","data":{"config":{"bad":'+fragment+b'}}}'
    target=root/'homeassistant/.storage/lovelace'
    if where=='base':target.write_bytes(raw)
    else:
        source=remote.parent/'source';(source/'homeassistant/.storage/lovelace').write_bytes(raw);git(source,'add','.');git(source,'commit','-m','Invalid scalar fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    index=w._index_snapshot();result=_apply(ctx,_lovelace_review(ctx))
    assert result['ok'] and calls==['stop','check','start'] and target.read_bytes()==(after if where=='base' else raw) and w._index_snapshot()==index


def _lovelace_r1_prestart(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def stop(phase):
        if phase=='storage_before_start':raise RuntimeError('prestart pause')
    w.apply.checkpoint=stop;assert not _apply(ctx,_lovelace_review(ctx))['ok'];w.apply.checkpoint=lambda phase:None
    return ctx,w,root,calls,state,before,after,ctx.read_state()['active_operation']['command_id']


@pytest.mark.parametrize('fault',['intent_process','rename_core','rename_process'])
def test_lovelace_r1_durable_tree_intent_recovers_before_or_after_exchange(lovelace_fixture,fault):
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture)
    target=root/'homeassistant/.storage/lovelace';index=w._index_snapshot();original=target.stat()
    def fail(phase):
        if phase==('storage_tree_exchange_intent' if fault=='intent_process' else 'storage_tree_after_exchange'):
            if fault=='rename_core':state['core']='running'
            else:raise SystemExit('interrupted exchange')
    w.apply.checkpoint=fail
    if fault.endswith('process'):
        with pytest.raises(SystemExit):command(ctx,'native_rollback_apply',{'operation_id':oid})
    else:assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    evidence=ctx.read_state()['active_operation']['evidence'];assert evidence['storage_exchange']
    assert target.read_bytes()==(after if fault=='intent_process' else before)
    state['core']='stopped';ctx.repair_startup_state();w.apply.checkpoint=lambda phase:None
    with mock.patch('native_storage_tree.exchange',wraps=__import__('native_storage_tree').exchange) as swapped:
        result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert result['ok'],result
        assert swapped.call_count==(1 if fault=='intent_process' else 0)
    actual=target.stat()
    assert target.read_bytes()==before and (actual.st_uid,actual.st_gid,actual.st_mode&0o7777)==(original.st_uid,original.st_gid,0o640)
    assert w._index_snapshot()==index and state['core']=='stopped' and 'start' not in calls


def test_lovelace_r1_foreign_inode_after_pending_exchange_remains_unknown(lovelace_fixture):
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture);target=root/'homeassistant/.storage/lovelace'
    def die(phase):
        if phase=='storage_tree_after_exchange':raise SystemExit('after exchange')
    w.apply.checkpoint=die
    with pytest.raises(SystemExit):command(ctx,'native_rollback_apply',{'operation_id':oid})
    other=target.with_name('foreign-replacement');other.write_bytes(before);other.chmod(0o640);os.replace(other,target);stranger=target.stat().st_ino
    ctx.repair_startup_state();w.apply.checkpoint=lambda phase:None
    result=command(ctx,'native_rollback_apply',{'operation_id':oid})
    assert not result['ok'] and target.stat().st_ino==stranger and target.read_bytes()==before and ctx.read_state()['active_operation']


@pytest.mark.parametrize('operation',['fchown','fchmod','intent'])
def test_lovelace_r1_private_tree_preparation_failure_preserves_selected_output(lovelace_fixture,operation):
    from native_storage_tree import StorageTree
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture);target=root/'homeassistant/.storage/lovelace';identity=target.stat().st_ino
    original=StorageTree._json
    def json_failure(tree,name,*args,**kwargs):
        if name=='exchange.json':raise OSError('durability failed')
        return original(tree,name,*args,**kwargs)
    patch=(mock.patch.object(StorageTree,'_json',json_failure) if operation=='intent' else mock.patch('native_storage_tree.os.'+operation,side_effect=PermissionError('private metadata refused')))
    with patch:assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert target.stat().st_ino==identity and target.read_bytes()==after and target.stat().st_mode&0o7777==0o640
    result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert result['ok'],result
    assert target.read_bytes()==before and state['core']=='stopped' and 'start' not in calls


@pytest.mark.parametrize('tamper',['core','temp'])
def test_lovelace_r1_last_stopped_observation_checks_private_tree_before_exchange(lovelace_fixture,tamper):
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture);target=root/'homeassistant/.storage/lovelace';changed=[]
    original=ctx.core_disposition
    def observe():
        pending=ctx.read_state()['active_operation']['evidence'].get('storage_exchange')
        if pending and not changed:
            changed.append(tamper)
            if tamper=='core':state['core']='running'
            else:
                private=list((root/'homeassistant').glob('.ha-ops-recovery-*'));assert len(private)==1
                (private[0]/'stage/lovelace').write_bytes(b'foreign private bytes')
        return original()
    ctx.core_disposition=observe
    result=command(ctx,'native_rollback_apply',{'operation_id':oid})
    assert changed and not result['ok'] and target.read_bytes()==after and target.stat().st_mode&0o7777==0o640
    if tamper=='temp':assert (list((root/'homeassistant').glob('.ha-ops-recovery-*'))[0]/'stage/lovelace').read_bytes()==b'foreign private bytes'
    assert ctx.read_state()['active_operation'] and 'start' not in calls



def test_storage_tree_missing_selected_and_created_deleted_moved_exact_restore(lovelace_fixture):
    from native_storage_tree import StorageTree
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    storage=root/'homeassistant/.storage';fixture=storage/'snapshot-fixture';fixture.mkdir();(fixture/'empty').mkdir()
    for name in ('edit','delete','move-old'):(fixture/name).write_bytes(name.encode())
    recorder=root/'homeassistant/home-assistant_v2.db';recorder.write_bytes(b'recorder excluded');receipt=(recorder.read_bytes(),recorder.stat().st_ino)
    baseline=StorageTree(ctx,{'operation_id':'fixture'}).inventory(storage);index=w._index_snapshot()
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture)
    (storage/'lovelace').unlink();(fixture/'edit').write_bytes(b'changed');(fixture/'delete').unlink();(fixture/'move-old').rename(fixture/'move-new');(fixture/'new').write_bytes(b'new')
    inspected=command(ctx,'native_inspect_apply',{'operation_id':oid});assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert result['ok'],result
    restored=StorageTree(ctx,{'operation_id':'fixture'}).inventory(storage)
    assert restored['rows']==baseline['rows'] and w._index_snapshot()==index and receipt==(recorder.read_bytes(),recorder.stat().st_ino)
    assert state['core']=='stopped' and calls==['stop','check'] and list((root/'homeassistant').glob('.ha-ops-recovery-*'))
    assert ctx.read_state()['active_operation']['evidence']['storage_rollback_receipt']['core']=='stopped'


@pytest.mark.parametrize('phase',['storage_tree_before_exchange','storage_tree_after_exchange','storage_tree_stage_created'])
def test_storage_tree_interrupted_exchange_or_partial_stage_deliberate_resume_never_replays(lovelace_fixture,phase):
    from native_storage_tree import StorageTree
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture)
    def die(current):
        if current==phase:raise SystemExit('controlled interruption')
    w.apply.checkpoint=die
    with pytest.raises(SystemExit):command(ctx,'native_rollback_apply',{'operation_id':oid})
    target=root/'homeassistant/.storage/lovelace'
    assert target.read_bytes()==(before if phase=='storage_tree_after_exchange' else after)
    ctx.repair_startup_state();w.apply.checkpoint=lambda phase:None
    assert target.read_bytes()==(before if phase=='storage_tree_after_exchange' else after)
    inspected=command(ctx,'native_inspect_apply',{'operation_id':oid});assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    with mock.patch('native_storage_tree.exchange',wraps=__import__('native_storage_tree').exchange) as swapped:
        result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert result['ok'],result
        assert swapped.call_count==(0 if phase=='storage_tree_after_exchange' else 1)
    assert target.read_bytes()==before and state['core']=='stopped' and calls==['stop','check']


@pytest.mark.parametrize('bad',['symlink','hardlink','database_name','database_bytes','nested_mount','limit'])
def test_storage_tree_unsupported_shape_refuses_before_live_patch(lovelace_fixture,bad,monkeypatch):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;storage=root/'homeassistant/.storage'
    target=storage/'probe'
    if bad=='symlink':target.symlink_to(storage/'lovelace')
    elif bad=='hardlink':
        other=storage/'nonselected';other.write_bytes(b'neighbor');os.link(other,target)
    elif bad=='database_name':(storage/'opaque.SQLITE3-WAL').write_bytes(b'opaque')
    elif bad=='database_bytes':target.write_bytes(b'SQLite format 3\0rest')
    elif bad=='nested_mount':target.mkdir();ctx.startup_mount_inventory=lambda:[target]
    else:monkeypatch.setattr('native_storage_tree.ENTRY_LIMIT',1)
    index=w._index_snapshot();result=_apply(ctx,_lovelace_review(ctx))
    assert not result['ok'] and (storage/'lovelace').read_bytes()==before and w._index_snapshot()==index and calls==['stop'],result


def test_storage_tree_snapshot_never_writes_protected_bytes_to_git(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    protected=root/'homeassistant/.storage/auth';protected.write_bytes(b'private marker never staged')
    raw=w.git._raw
    def guarded(command,*args,**kwargs):
        assert not (tuple(command[:3])==('hash-object','-w','--stdin')),command
        assert b'private marker never staged' not in (kwargs.get('input_bytes') or b'')
        return raw(command,*args,**kwargs)
    with mock.patch.object(w.git,'_raw',side_effect=guarded):
        result=_apply(ctx,_lovelace_review(ctx));assert result['ok'],result
    assert protected.read_bytes()==b'private marker never staged'


@pytest.mark.parametrize('value,blocked',[
    ({'result':'ok','data':{'jobs':[]}},False),
    ({'result':'ok','data':{'jobs':[{'name':'home_assistant_core_start','done':False}]}},True),
    ({'result':'ok','data':{'jobs':[{'name':'home_assistant_core_start','done':True}]}},False),
    ({'result':'ok','data':{'jobs':[{'name':'other','done':False,'child_jobs':[{'name':'home_assistant_core_stop','done':False}]}]}},True),
    ({'result':'error','data':{'jobs':[]}},True),
    ({'result':'ok','data':{}},True),
    ({'result':'ok','data':{'jobs':[{'name':'home_assistant_core_start'}]}},True),
    ({'result':'ok','data':{'jobs':['unknown']}},True),
    (None,True),
])
def test_storage_tree_jobs_observation_fails_closed_without_changing_yaml(value,blocked):
    from app_context import AppContext
    ctx=object.__new__(AppContext)
    ctx.call_supervisor=lambda *args,**kwargs:value
    assert ctx.storage_lifecycle_remote_inflight() is blocked
    if value is None:assert not ctx.lifecycle_remote_inflight()
    def unavailable(*args,**kwargs):raise TimeoutError('jobs unavailable')
    ctx.call_supervisor=unavailable
    assert ctx.storage_lifecycle_remote_inflight() and not ctx.lifecycle_remote_inflight()


@pytest.mark.parametrize('phase',['snapshotting','storage_tree_create_intent','storage_tree_capturing'])
def test_storage_tree_c1_unready_capture_explicit_no_write_closure(lovelace_fixture,phase):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;index=w._index_snapshot()
    def die(current):
        if current==phase:raise SystemExit('capture interruption')
    w.apply.checkpoint=die
    with pytest.raises(SystemExit):_apply(ctx,_lovelace_review(ctx))
    ctx.repair_startup_state();w.apply.checkpoint=lambda phase:None
    op=ctx.read_state()['active_operation'];oid=op['command_id'];private=list((root/'homeassistant').glob('.ha-ops-recovery-*'))
    inspected=command(ctx,'native_inspect_apply',{'operation_id':oid})
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    closed=command(ctx,'native_rollback_apply',{'operation_id':oid});assert closed['ok'] and not closed['native_result']['rolled_back'],closed
    assert not ctx.read_state()['active_operation'] and calls==['stop'] and state['core']=='stopped'
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and w._index_snapshot()==index
    assert list((root/'homeassistant').glob('.ha-ops-recovery-*'))==private
    if op['evidence'].get('storage_tree'):assert 'retained' in closed['native_result']['message']


@pytest.mark.parametrize('where',['phase','git_wait','start_wait'])
def test_storage_tree_c1_checkpoint_tamper_fences_next_effect(lovelace_fixture,where):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def tamper():
        private=next((root/'homeassistant').glob('.ha-ops-recovery-*'))
        (private/'baseline/lovelace').write_bytes(b'changed private checkpoint')
    if where=='git_wait':
        original=w.apply._check
        def checked(*args,**kwargs):
            result=original(*args,**kwargs)
            operation=ctx.read_state().get('active_operation') or {}
            if (operation.get('evidence') or {}).get('phase')=='before_live_write':tamper()
            return result
        w.apply._check=checked
    else:
        def checkpoint(phase):
            if phase==('before_live_write' if where=='phase' else 'storage_start_intent'):tamper()
        w.apply.checkpoint=checkpoint
    result=_apply(ctx,_lovelace_review(ctx));assert not result['ok'] and ctx.read_state()['active_operation'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==(after if where=='start_wait' else before)
    assert calls==(['stop','check'] if where=='start_wait' else ['stop']) and state['core']=='stopped'


@pytest.mark.parametrize('effect',['patch','exchange'])
def test_storage_tree_c1_jobs_after_final_core_wait_prevent_first_effect(lovelace_fixture,effect):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    if effect=='exchange':ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture)
    jobs={'pending':False}
    ctx.storage_lifecycle_remote_inflight=lambda:jobs['pending']
    def disposition():
        phase=((ctx.read_state().get('active_operation') or {}).get('evidence') or {}).get('phase')
        if phase==('before_live_write' if effect=='patch' else 'storage_tree_exchange_intent'):jobs['pending']=True
        return state['core']
    ctx.core_disposition=disposition
    result=(_apply(ctx,_lovelace_review(ctx)) if effect=='patch' else command(ctx,'native_rollback_apply',{'operation_id':oid}))
    assert jobs['pending'] and not result['ok'] and ctx.read_state()['active_operation'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==(before if effect=='patch' else after)
    assert state['core']=='stopped' and calls==(['stop'] if effect=='patch' else ['stop','check'])


@pytest.mark.parametrize('boundary',['owner','exchange'])
def test_storage_tree_c1_stage_owner_publication_gap_preserves_unknown_and_uses_new_attempt(lovelace_fixture,boundary):
    from native_storage_tree import StorageTree
    ctx,w,root,calls,state,before,after,oid=_lovelace_r1_prestart(lovelace_fixture)
    original=StorageTree._json
    def fail(tree,name,*args,**kwargs):
        if boundary=='owner' and name=='stage-owned.json':raise OSError('owner publication failed')
        if boundary=='exchange' and name=='exchange.json':
            original(tree,name,*args,**kwargs)
            raise OSError('after private exchange publication, before shared authority')
        return original(tree,name,*args,**kwargs)
    with mock.patch.object(StorageTree,'_json',fail):assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    private=next((root/'homeassistant').glob('.ha-ops-recovery-*'));unknown=private/'stage';inode=unknown.stat().st_ino
    (unknown/'foreign').write_bytes(b'preserve unknown stage payload')
    ctx.repair_startup_state()
    inspected=command(ctx,'native_inspect_apply',{'operation_id':oid});assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    result=command(ctx,'native_rollback_apply',{'operation_id':oid});assert result['ok'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before and state['core']=='stopped'
    assert unknown.stat().st_ino==inode and (unknown/'foreign').read_bytes()==b'preserve unknown stage payload'
    assert 'retained' in result['native_result']['message'] and (private/'baseline/lovelace').read_bytes()==before
    receipt=ctx.read_state()['active_operation']['evidence']['storage_rollback_receipt']
    assert receipt['core']=='stopped' and receipt['seal']==ctx.read_state()['active_operation']['evidence']['storage_tree']['seal']


def _general_storage_fixture(lovelace_fixture, live, desired):
    from native_metadata import Manifest, Record
    ctx,w,root,remote,calls,state,_,_=lovelace_fixture
    source=remote.parent/'source';prefix='homeassistant/.storage/'
    (root/(prefix+'lovelace')).unlink();(source/(prefix+'lovelace')).unlink()
    for name,raw in live.items():
        target=root/(prefix+name);target.parent.mkdir(parents=True,exist_ok=True,mode=0o700);target.write_bytes(raw);target.chmod(0o640)
    entries={b'homeassistant':Record(b'homeassistant','directory',os.getuid(),os.getgid(),0o755),b'homeassistant/.storage':Record(b'homeassistant/.storage','directory',os.getuid(),os.getgid(),0o700)}
    for name,raw in desired.items():
        target=source/(prefix+name);target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
        relative=prefix+name;entries[relative.encode()]=Record(relative.encode(),'file',os.getuid(),os.getgid(),0o640)
        parent=relative.rsplit('/',1)[0]
        while parent!='homeassistant':
            entries[parent.encode()]=Record(parent.encode(),'directory',os.getuid(),os.getgid(),0o700);parent=parent.rsplit('/',1)[0]
    (source/'.ha-ops/permissions.json').write_bytes(Manifest(tuple(entries.values()) if desired else ()).encode())
    git(source,'add','.');git(source,'commit','-m','General storage fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    selected=sorted(prefix+name for name in live.keys()|desired.keys())
    return ctx,w,root,remote,calls,state,selected


def test_general_storage_multi_component_modify_create_delete_and_exact_rollback(lovelace_fixture):
    from native_storage_tree import StorageTree
    live={'core.restore_state':b'[{"state":"old"}]\n','person':b'{"data":{"name":"old"}}\n','nested/old':b'delete me\n'}
    desired={'core.restore_state':b'[{"state":"new"}]\n','person':b'{"data":{"name":"new"}}\n','new/levels/prefs':b'\0opaque\xff\r\n'}
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,live,desired)
    baseline=StorageTree(ctx,{'operation_id':'fixture'}).inventory(root/'homeassistant/.storage');index=w._index_snapshot();ancestor=(root/'homeassistant').stat()
    review=_creation_review(ctx,selected)
    def pause(phase):
        if phase=='storage_before_start':raise RuntimeError('stopped checkpoint')
    w.apply.checkpoint=pause;result=_creation_apply(ctx,review);assert not result['ok'],result
    op=ctx.read_state()['active_operation'];assert op['evidence']['phase']=='storage_before_start',result
    for name,raw in desired.items():assert (root/'homeassistant/.storage'/name).read_bytes()==raw
    assert not (root/'homeassistant/.storage/nested/old').exists() and w._index_snapshot()==index
    assert (root/'homeassistant').stat().st_mode==ancestor.st_mode
    assert calls==['stop','check'] and state['core']=='stopped'
    w.apply.checkpoint=lambda phase:None
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    restored=StorageTree(ctx,{'operation_id':'fixture'}).inventory(root/'homeassistant/.storage')
    assert restored['rows']==baseline['rows'] and restored['seal']==baseline['seal'] and w._index_snapshot()==index
    assert calls==['stop','check'] and state['core']=='stopped'


@pytest.mark.parametrize('pause',['before_cleanup','after_cleanup'])
def test_general_storage_all_deleted_keeps_exchange_root_and_exact_rollback(lovelace_fixture,pause):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{'person':b'old\n'}, {})
    root_mode=(root/'homeassistant/.storage').stat().st_mode
    if pause=='before_cleanup':
        original=w.apply._storage_anchor
        def anchor(ctx,record,remove=False):
            if remove:raise RuntimeError('before anchor cleanup')
            return original(ctx,record,remove)
        w.apply._storage_anchor=anchor
    else:
        def stop(phase):
            if phase=='storage_validating':raise RuntimeError('after cleanup')
        w.apply.checkpoint=stop
    result=_creation_apply(ctx,_creation_review(ctx,selected));assert not result['ok'],result
    storage=root/'homeassistant/.storage';assert storage.is_dir() and storage.stat().st_mode==root_mode
    assert not (storage/'person').exists() and calls==['stop'] and state['core']=='stopped'
    op=ctx.read_state()['active_operation'];w.apply.checkpoint=lambda phase:None
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    assert (storage/'person').read_bytes()==b'old\n' and not list(storage.glob('.ha-ops-recovery-*')) and state['core']=='stopped'


@pytest.mark.parametrize('name,raw',[('person',b'SQLite format 3\0payload'),('opaque.SQLITE3-WAL',b'opaque'),('person.db',b'opaque')])
@pytest.mark.parametrize('creation',[False,True])
def test_general_storage_projected_database_rejected_before_stop(lovelace_fixture,name,raw,creation):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{} if creation else {name:b'safe\n'},{name:raw})
    review=command(ctx,'native_review_apply',{'selected':selected});assert not review['ok'] and not calls,review
    assert state['core']=='running' and not list(w.data.glob('storage-candidate-*'))


def test_general_storage_second_selected_projection_mismatch_fences_start(lovelace_fixture):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{'person':b'old\n','core.restore_state':b'old\n'},{'person':b'new\n','core.restore_state':b'new\n'})
    original=w.git._raw
    def raw(args,*a,**kw):
        result=original(args,*a,**kw)
        if args[:3]==('-C',str(root),'apply') and '--check' not in args and '--numstat' not in args:
            (root/'homeassistant/.storage/person').write_bytes(b'unknown second output')
        return result
    w.git._raw=raw
    result=_creation_apply(ctx,_creation_review(ctx,selected));assert not result['ok'] and calls==['stop'],result
    op=ctx.read_state()['active_operation'];assert op['evidence']['storage_tree']['ready']
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    assert (root/'homeassistant/.storage/person').read_bytes()==b'old\n'


@pytest.mark.parametrize('change',['removed','replaced','bytes'])
def test_general_storage_anchor_stale_after_git_check_refuses_patch(lovelace_fixture,change):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{'person':b'old\n'}, {})
    original=w.apply._check;changed=[]
    def check(patch,reverse=False):
        result=original(patch,reverse)
        anchor=list((root/'homeassistant/.storage').glob('.ha-ops-recovery-apply-*'))
        if anchor and not changed:
            changed.append(True);target=anchor[0]
            if change=='removed':target.unlink()
            elif change=='replaced':
                replacement=target.with_name('foreign-anchor');replacement.write_bytes(b'');replacement.chmod(0o600);os.replace(replacement,target)
            else:target.write_bytes(b'foreign')
        return result
    w.apply._check=check
    result=_creation_apply(ctx,_creation_review(ctx,selected));assert not result['ok'] and changed and calls==['stop'],result
    assert (root/'homeassistant/.storage/person').read_bytes()==b'old\n'
    op=ctx.read_state()['active_operation']
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    assert not list((root/'homeassistant/.storage').glob('.ha-ops-recovery-*'))


def test_general_storage_metadata_only_keeps_outside_ancestor_read_only(lovelace_fixture):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{'person':b'same\n'},{'person':b'same\n'})
    target=root/'homeassistant/.storage/person';target.chmod(0o600)
    ancestor=root/'homeassistant';ancestor.chmod(0o700);before=ancestor.stat()
    review=_creation_review(ctx,selected);assert not review['patch']
    parent=next(row for row in review['parent_changes'] if row['path']=='homeassistant')
    assert parent['target'] is None and not parent['changes'] and not parent['creation']
    result=_creation_apply(ctx,review);assert result['ok'],result
    assert target.read_bytes()==b'same\n' and target.stat().st_mode&0o7777==0o640
    assert (ancestor.stat().st_uid,ancestor.stat().st_gid,ancestor.stat().st_mode)==(before.st_uid,before.st_gid,before.st_mode)
    assert calls==['stop','check','start']


def test_general_storage_second_selected_shutdown_flush_requires_review(lovelace_fixture):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{'person':b'old\n','core.restore_state':b'old\n'},{'person':b'new\n','core.restore_state':b'new\n'})
    review=_creation_review(ctx,selected)
    def stop():
        calls.append('stop');state['core']='stopped';(root/'homeassistant/.storage/person').write_bytes(b'Core flush\n')
    ctx.native_storage_stop=stop
    result=_creation_apply(ctx,review);assert not result['ok'] and 'new Review' in result['message'] and calls==['stop'],result
    assert (root/'homeassistant/.storage/core.restore_state').read_bytes()==b'old\n'
    assert not (ctx.read_state()['active_operation']['evidence'].get('storage_tree') or {}).get('ready')


def test_general_storage_partial_git_failure_retains_whole_tree_rollback(lovelace_fixture):
    from native_git import GitFailure
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{'person':b'old\n','core.restore_state':b'old\n'},{'person':b'new\n','core.restore_state':b'new\n'})
    original=w.git._raw
    def raw(args,*a,**kw):
        if args==('-C',str(root),'apply','--binary','-'):
            (root/'homeassistant/.storage/person').write_bytes(b'partial output\n');raise GitFailure('injected partial Git failure')
        return original(args,*a,**kw)
    w.git._raw=raw
    result=_creation_apply(ctx,_creation_review(ctx,selected));assert not result['ok'] and calls==['stop'],result
    op=ctx.read_state()['active_operation'];assert op['evidence']['storage_tree']['ready']
    result=command(ctx,'native_rollback_apply',{'operation_id':op['command_id']});assert result['ok'],result
    for name in ('person','core.restore_state'):assert (root/'homeassistant/.storage'/name).read_bytes()==b'old\n'
    assert state['core']=='stopped' and calls==['stop']


def test_general_storage_new_parent_stopped_job_boundary_refuses_mkdir(lovelace_fixture):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{}, {'new/levels/person':b'created\n'})
    jobs={'pending':False};ctx.storage_lifecycle_remote_inflight=lambda:jobs['pending']
    def disposition():
        op=ctx.read_state().get('active_operation') or {}
        if (op.get('evidence') or {}).get('phase')=='before_live_write':jobs['pending']=True
        return state['core']
    ctx.core_disposition=disposition
    result=_creation_apply(ctx,_creation_review(ctx,selected));assert not result['ok'] and jobs['pending'] and calls==['stop'],result
    assert not (root/'homeassistant/.storage/new').exists()
    assert ctx.read_state()['active_operation']['evidence']['storage_tree']['ready']


@pytest.mark.parametrize('raw_target', [1_650_000, 8_000_000, 8_500_000])
def test_large_public_patch_failed_validation_restart_exact_rollback(apply_fixture, raw_target):
    """Real Git plus public dispatcher; no live service or simulated patch engine."""
    import hashlib
    import json
    import resource
    import time
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    from native_git import PATCH_LIMIT,PATCH_STREAM_LIMIT
    ctx,w,root,remote,calls=apply_fixture
    source=remote.parent/'source'
    paths=['homeassistant/configuration.yaml','homeassistant/nested/bulk.yaml']
    rows=max(1, raw_target//(4*222))
    expected={};before={}
    for path in paths:
        old=''.join('# git %06d '%n+'g'*207+'\n' for n in range(rows))
        new=''.join('# live %06d '%n+'l'*206+'\n' for n in range(rows))
        (source/path).write_text(old);(root/path).write_text(new)
        (root/path).chmod(0o640)
        expected[path]=old.encode();before[path]=(new.encode(),(root/path).stat())
    git(source,'add','.');git(source,'commit','-m','Large realistic YAML source')
    git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    index=w._index();neighbor=root/'homeassistant/new.yaml';neighbor_before=neighbor.read_bytes()
    started=time.monotonic();preview=command(ctx,'native_preview')
    assert preview['ok'],preview.get('message')
    preview_seconds=time.monotonic()-started
    raw=sum(len(p['patch'].encode()) for p in preview['native_result']['patches'])
    assert 1_560_000 < raw < PATCH_STREAM_LIMIT
    if raw_target>2_000_000:assert raw>PATCH_LIMIT*.95
    assert all(p['intraline']['status']=='unavailable' for p in preview['native_result']['patches'] if p['path'] in paths)
    started=time.monotonic();review=command(ctx,'native_review_apply',{'selected':paths})
    assert review['ok'],review.get('message')
    review_seconds=time.monotonic()-started
    assert len(review['native_result']['patch'].encode())>1_560_000
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('selected real workflow validation failure'))
    started=time.monotonic();applied=_apply(ctx,review['native_result'])
    assert not applied['ok'] and 'error_type=RuntimeError' in applied['message'] and 'validation failure' not in applied['message'],applied
    apply_seconds=time.monotonic()-started
    for path in paths:assert (root/path).read_bytes()==expected[path]
    op=ctx.read_state()['active_operation'];assert 'patch' not in op['evidence']
    assert w._index()==index and neighbor.read_bytes()==neighbor_before
    state_bytes=(w.data.parent/'state.json').stat().st_size
    fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version
    ctx2.get_installed_addons=lambda:[];ctx2.list_releases=lambda:[]
    ctx2.core_disposition=lambda:'running';ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None
    ctx2.repair_startup_state()
    assert command(ctx2,'native_inspect_apply',{'operation_id':op['command_id']})['native_result']['rollback_available']
    started=time.monotonic();rollback=command(ctx2,'native_rollback_apply',{'operation_id':op['command_id']})
    assert rollback['ok'],rollback
    for path in paths:
        data,info=before[path];actual=(root/path).stat()
        assert (root/path).read_bytes()==data
        assert (actual.st_uid,actual.st_gid,actual.st_mode)==(info.st_uid,info.st_gid,info.st_mode)
    assert fresh._index()==index and neighbor.read_bytes()==neighbor_before
    assert ctx2.read_state()['active_operation'] is None
    print(json.dumps(dict(raw_patch_bytes=raw,preview_json_bytes=len(json.dumps(preview).encode()),review_json_bytes=len(json.dumps(review).encode()),preview_seconds=preview_seconds,review_seconds=review_seconds,apply_seconds=apply_seconds,rollback_seconds=time.monotonic()-started,state_bytes=state_bytes,observed_process_peak_rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))


def test_encoded_apply_review_refusal_retains_no_approval(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    with mock.patch('native_apply.PATCH_RESULT_LIMIT',1):
        result=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert not result['ok'] and 'Code: response_budget' in result['message'] and 'limit=1' in result['message']
    assert w.apply.reviewed is None and ctx.read_state()['active_operation'] is None


def test_raw_patch_worst_case_json_expansion_has_separate_budget():
    import json
    from native_git import PATCH_LIMIT,PATCH_RESULT_LIMIT
    # Invalid UTF-8 replacement expands one raw byte to six JSON bytes.
    text=(b'\xff'*PATCH_LIMIT).decode('utf8','replace')
    encoded=json.dumps(dict(patch=text,metadata=['quotes"\\\nč']*2000)).encode()
    assert len(encoded)>16*1024*1024
    assert PATCH_LIMIT*6<len(encoded)<PATCH_RESULT_LIMIT


@pytest.mark.parametrize('limit',['file','aggregate'])
def test_larger_patch_does_not_raise_raw_capture_safeguards(apply_fixture,limit):
    from native_apply import BLOB_LIMIT,TOTAL_CAPTURE_LIMIT
    from native_git import GitFailure
    ctx,w,root,remote,calls=apply_fixture
    paths=[]
    for number in range(1 if limit=='file' else 3):
        path='homeassistant/capture-%s.yaml'%number;paths.append(path)
        (root/path).write_bytes(b'#'+b'x'*(BLOB_LIMIT if limit=='file' else TOTAL_CAPTURE_LIMIT//3))
    index=w._index()
    with pytest.raises(GitFailure,match='bounded|aggregate'):
        w.apply._capture(paths)
    assert w._index()==index and ctx.read_state()['active_operation'] is None and not calls


@pytest.mark.parametrize('boundary',['encoding','final_version'])
def test_review_invalidated_during_encoding_never_restores_server_authority(apply_fixture,boundary):
    import native_apply
    ctx,w,root,remote,calls=apply_fixture
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();index=w._index()
    serialize=native_apply.json.dumps;version=ctx.addon_version
    encoded=[];nonces=[];cleared=[]
    def invalidate():
        if not cleared:cleared.append(True);w.apply.clear_review()
    def dumps(value,*args,**kwargs):
        result=serialize(value,*args,**kwargs)
        if isinstance(value,dict) and 'review_id' in value and 'patch' in value:
            nonces.append(value['review_id']);encoded.append(True)
            if boundary=='encoding':invalidate()
        return result
    def current_version():
        value=version()
        if encoded and boundary=='final_version':invalidate()
        return value
    ctx.addon_version=current_version
    with mock.patch.object(native_apply.json,'dumps',dumps):
        reviewed=command(ctx,'native_review_apply',{'selected':['homeassistant/configuration.yaml']})
    assert cleared and nonces and not reviewed['ok'] and 'expired' in reviewed['message']
    assert w.apply.reviewed is None
    assert not _apply(ctx,{'review_id':nonces[0]})['ok']
    assert path.read_bytes()==before and w._index()==index and not calls
    assert ctx.read_state()['active_operation'] is None


@pytest.fixture
def app_service_fixture(apply_fixture,monkeypatch):
    from types import SimpleNamespace
    import supervisor
    ctx,w,root,remote,calls=apply_fixture;source=remote.parent/'source'
    relative='addon_configs/local_probe/selected.txt'
    (root/relative).parent.mkdir();(source/relative).parent.mkdir(parents=True)
    (root/relative).write_bytes(b'before\n');(source/relative).write_bytes(b'after\n')
    (root/relative).chmod(0o640)
    git(source,'add','.');git(source,'commit','-m','App fixture');git(source,'push',str(remote),'main');w.prepare(ctx.load_options());w.confirm({'include':['homeassistant','addon_configs/local_probe'],'exclude':[]})
    state={'state':'started','id':'b'*64,'jobs':[]};ctx.host_boot_id=lambda:'11111111-1111-4111-8111-111111111111'
    ctx.get_installed_addons=lambda:[{'slug':'local_self'},{'slug':'local_probe'}]
    def call(method,path,payload=None,timeout=None):
        assert method=='GET'
        if path=='/addons/self/info':return {'data':{'slug':'local_self'}}
        if path=='/addons/local_probe/info':return {'data':{'slug':'local_probe','version':'1.0','repository':'local','state':state['state']}}
        if path=='/jobs/info':return {'data':{'jobs':state['jobs']}}
        raise AssertionError(path)
    ctx.call_supervisor=call
    def inspect(name):
        if name=='app_local_self':return {'Name':'/'+name,'Id':'a'*64,'Mounts':[{'Type':'bind','Source':'/host/configs','Destination':'/addon_configs','RW':True}]}
        if name=='app_local_probe' and state['state']!='stopped':return {'Name':'/'+name,'Id':state['id'],'Mounts':[{'Type':'bind','Source':'/host/configs/local_probe','Destination':'/custom','RW':False}], 'Config':{'Env':['SECRET=never journal']}}
        return None
    ctx.docker_api=SimpleNamespace(inspect_container=inspect)
    def observe(method,path,**kwargs):
        assert method=='POST'
        action=path.rsplit('/',1)[-1];calls.append(action)
        state['state']='stopped' if action=='stop' else 'started'
        if action=='start':state['id']='c'*64
        return 200,{'result':'ok'}
    monkeypatch.setattr(supervisor,'observe_supervisor',observe)
    return ctx,w,root,remote,calls,state,relative


def test_app_service_changed_container_id_real_git_public_apply(app_service_fixture):
    import json
    ctx,w,root,remote,calls,state,path=app_service_fixture;index=w._index_snapshot()
    review=_creation_review(ctx,[path]);assert review['app_service']=='local_probe' and not review['service_policy']
    result=_apply(ctx,review);assert result['ok'],result
    assert calls==['stop','start'] and (root/path).read_bytes()==b'after\n' and state['id']=='c'*64
    assert (root/path).stat().st_mode&0o7777==0o640 and w._index_snapshot()==index
    assert 'SECRET' not in json.dumps(ctx.read_state())


def test_app_service_before_start_inspect_exact_stopped_rollback(app_service_fixture):
    ctx,w,root,remote,calls,state,path=app_service_fixture;index=w._index_snapshot()
    def pause(phase):
        if phase=='app_service_before_start':raise RuntimeError('controlled App interruption')
    w.apply.checkpoint=pause
    result=_apply(ctx,_creation_review(ctx,[path]));assert not result['ok'],result
    operation=ctx.read_state()['active_operation'];assert operation['evidence']['phase']=='app_service_before_start',result
    w.apply.checkpoint=lambda phase:None
    result=command(ctx,'native_inspect_apply',{'operation_id':operation['command_id']});assert result['ok'] and calls==['stop'],result
    result=command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']});assert result['ok'],result
    assert calls==['stop'] and state['state']=='stopped' and (root/path).read_bytes()==b'before\n' and w._index_snapshot()==index


@pytest.mark.parametrize('damage',['wrong_source','shadow','duplicate','denied','self','replaced'])
def test_app_service_review_binding_refusals_before_lifecycle(app_service_fixture,damage):
    ctx,w,root,remote,calls,state,path=app_service_fixture;original=ctx.docker_api.inspect_container
    def inspect(name):
        row=original(name)
        if damage=='denied':raise RuntimeError('optional access unavailable')
        if name=='app_local_probe' and row:
            if damage=='wrong_source':row['Mounts'][0]['Source']='/wrong'
            elif damage=='shadow':row['Mounts'].append({'Type':'bind','Source':'/other','Destination':'/custom/selected.txt','RW':True})
            elif damage=='replaced':row['Name']='/other'
        if damage=='duplicate' and name=='addon_local_probe':
            row=original('app_local_probe');row['Name']='/'+name
        return row
    ctx.docker_api.inspect_container=inspect
    if damage=='self':ctx.get_installed_addons=lambda:[{'slug':'local_self'}]
    result=command(ctx,'native_review_apply',{'selected':[path]});assert not result['ok'] and not calls,result
    assert (root/path).read_bytes()==b'before\n'


def test_app_service_review_inode_drift_refuses_stop(app_service_fixture):
    ctx,w,root,remote,calls,state,path=app_service_fixture
    review=_creation_review(ctx,[path]);target=root/path;other=target.with_name('replacement');other.write_bytes(target.read_bytes());other.chmod(0o640);os.replace(other,target)
    result=_apply(ctx,review);assert not result['ok'] and not calls,result


@pytest.mark.parametrize('action',['stop','start'])
def test_app_service_unknown_lifecycle_never_replays_or_rolls_back(app_service_fixture,monkeypatch,action):
    import supervisor
    ctx,w,root,remote,calls,state,path=app_service_fixture;original=supervisor.observe_supervisor
    def observe(method,url,**kw):
        if url.endswith('/'+action):calls.append(action);raise RuntimeError('unknown transport')
        return original(method,url,**kw)
    monkeypatch.setattr(supervisor,'observe_supervisor',observe)
    result=_apply(ctx,_creation_review(ctx,[path]));assert not result['ok'],result
    op=ctx.read_state()['active_operation'];before=list(calls)
    command(ctx,'native_inspect_apply',{'operation_id':op['command_id']});command(ctx,'native_rollback_apply',{'operation_id':op['command_id']})
    assert calls==before and calls.count(action)==1


def test_app_service_stopped_jobs_or_foreign_container_fences_patch(app_service_fixture):
    ctx,w,root,remote,calls,state,path=app_service_fixture
    def checkpoint(phase):
        if phase=='app_service_stopped':state['jobs']=[{'name':'addon_start','done':False}]
    w.apply.checkpoint=checkpoint
    result=_apply(ctx,_creation_review(ctx,[path]));assert not result['ok'] and calls==['stop'],result
    assert (root/path).read_bytes()==b'before\n'


@pytest.mark.parametrize('payload',[{'result':'error'}, {'result':'error','error_key':''},{'result':'error','error_key':None}])
def test_app_service_ambiguous_start_error_keeps_unknown_debt(app_service_fixture,monkeypatch,payload):
    import supervisor
    ctx,w,root,remote,calls,state,path=app_service_fixture;original=supervisor.observe_supervisor
    def observe(method,url,**kw):
        if url.endswith('/start'):calls.append('start');return 502,payload
        return original(method,url,**kw)
    monkeypatch.setattr(supervisor,'observe_supervisor',observe)
    assert not _apply(ctx,_creation_review(ctx,[path]))['ok']
    op=ctx.read_state()['active_operation'];assert op['evidence']['app_lifecycle']['start']['outcome']=='unknown'
    assert not command(ctx,'native_rollback_apply',{'operation_id':op['command_id']})['ok'] and calls==['stop','start']


@pytest.mark.parametrize('message,absent',[('No such container: app_local_probe',True),('proxy unavailable',False)])
def test_app_service_docker_absence_requires_exact_named_container(message,absent):
    import json
    from docker_api import DockerAPI, DockerAPIError
    class Response:
        status=404
        def read(self,limit):return json.dumps({'message':message}).encode()
    class Connection:
        def __init__(self,*a,**kw):pass
        def request(self,method,path,**kw):assert method=='GET' and path=='/v1.41/containers/app_local_probe/json'
        def getresponse(self):return Response()
        def close(self):pass
    api=DockerAPI(connection_factory=Connection);api._version=(1,41)
    if absent:assert api.inspect_container('app_local_probe') is None
    else:
        with pytest.raises(DockerAPIError):api.inspect_container('app_local_probe')


def test_app_service_post_start_replacement_cannot_be_reported_success(app_service_fixture,monkeypatch):
    import native_app_service
    ctx,w,root,remote,calls,state,path=app_service_fixture;original=native_app_service.observe;changed=[]
    def observe(ctx,saved,stopped):
        result=original(ctx,saved,stopped)
        if not stopped and state['id']=='c'*64 and not changed:
            changed.append(True);state['id']='d'*64
        return result
    monkeypatch.setattr(native_app_service,'observe',observe)
    result=_apply(ctx,_creation_review(ctx,[path]));assert not result['ok'] and changed and calls==['stop','start'],result
    assert ctx.read_state()['active_operation'] and (root/path).read_bytes()==b'after\n'


def test_app_service_r1_unavailable_boot_cannot_authorize(app_service_fixture):
    ctx,w,root,remote,calls,state,path=app_service_fixture
    ctx.host_boot_id=lambda:None
    review=command(ctx,'native_review_apply',{'selected':[path]})
    if not review['ok']:return
    result=_apply(ctx,review['native_result'])
    print('NO_BOOT',result,'CALLS',calls)
    assert not result['ok'] and not calls,result


def test_app_service_r1_rollback_interruption_after_rename_is_resumable(app_service_fixture,monkeypatch):
    ctx,w,root,remote,calls,state,path=app_service_fixture
    def pause(phase):
        if phase=="app_service_before_start":raise RuntimeError("pause before Start")
    w.apply.checkpoint=pause
    assert not _apply(ctx,_creation_review(ctx,[path]))["ok"]
    oid=ctx.read_state()["active_operation"]["command_id"];w.apply.checkpoint=lambda phase:None
    original=os.rename;crashed=[]
    def rename(src,dst,*a,**kw):
        result=original(src,dst,*a,**kw)
        if isinstance(src,bytes) and src.startswith(b".ha-ops-apply-") and not crashed:
            crashed.append(True);raise SystemExit("crash immediately after raw install effect")
        return result
    with monkeypatch.context() as m:
        m.setattr(os,"rename",rename)
        with pytest.raises(SystemExit):command(ctx,"native_rollback_apply",{"operation_id":oid})
    assert crashed and (root/path).read_bytes()==b"before\n"
    ctx.repair_startup_state()
    result=command(ctx,"native_rollback_apply",{"operation_id":oid})
    assert result["ok"],result
    assert (root/path).read_bytes()==b"before\n" and (root/path).stat().st_mode&0o7777==0o640 and calls==["stop"]


def test_app_service_r1_explicit_rollback_after_new_generation_restores_exact_mode(app_service_fixture):
    ctx,w,root,remote,calls,state,path=app_service_fixture
    def pause(phase):
        if phase=="app_service_before_start":raise RuntimeError("pause before Start")
    w.apply.checkpoint=pause
    assert not _apply(ctx,_creation_review(ctx,[path]))["ok"]
    oid=ctx.read_state()["active_operation"]["command_id"];w.apply.checkpoint=lambda phase:None
    ctx.write_state({"operation_generation":ctx.read_state()["operation_generation"]+1})
    inspected=command(ctx,"native_inspect_apply",{"operation_id":oid})
    assert inspected["ok"],inspected
    result=command(ctx,"native_rollback_apply",{"operation_id":oid})
    assert result["ok"],(result,(root/path).read_bytes(),oct((root/path).stat().st_mode&0o7777))
    assert (root/path).read_bytes()==b"before\n" and (root/path).stat().st_mode&0o7777==0o640


def test_app_service_r1_compatible_unreviewed_output_after_git_is_not_adopted(app_service_fixture):
    from test_native_workflow import git
    ctx,w,root,remote,calls,state,path=app_service_fixture
    common=b"".join(("# common %s\n"%n).encode() for n in range(40))
    (root/path).write_bytes(b"before\n"+common)
    source=remote.parent/"source";(source/path).write_bytes(b"after\n"+common)
    git(source,"add",".");git(source,"commit","-m","larger selected fixture");git(source,"push",str(remote),"main");w.prepare(ctx.load_options())
    target=root/path;original=w.git._raw;changed=[]
    def raw(args,*a,**kw):
        result=original(args,*a,**kw)
        if args==("-C",str(root),"apply","--binary","-"):
            target.write_bytes(target.read_bytes()+b"unreviewed=true\n");changed.append(True)
        return result
    w.git._raw=raw
    result=_apply(ctx,_creation_review(ctx,[path]))
    assert changed
    assert not result["ok"] and calls==["stop"],(result,calls,target.read_bytes())


def test_selected_directory_only_apply_restart_recovery_exact(apply_fixture):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture
    _source_metadata(ctx,w,root,remote)
    folder=root/'homeassistant';folder.chmod(0o750)
    before={p.name:p.read_bytes() for p in folder.iterdir() if p.is_file()};index=w._index()
    preview=command(ctx,'native_preview',{'direction':'apply'})
    assert preview['ok'],preview
    row=next(row for row in preview['native_result']['patches'] if row['path']=='homeassistant')
    assert row['entry_kind']=='directory' and row['eligible']
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant'],preview_ticket=preview['native_result']['ticket']))
    assert reviewed['ok'],reviewed
    assert reviewed['native_result']['paths']==[] and reviewed['native_result']['patch']==''
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('directory validation failure'))
    result=_apply(ctx,reviewed['native_result'])
    assert not result['ok'],result
    assert folder.stat().st_mode&0o7777==0o755
    operation=ctx.read_state()['active_operation'];assert operation['evidence']['selected_directories']==['homeassistant']
    fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.core_disposition=lambda:'running'
    ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None
    ctx2.repair_startup_state()
    inspected=command(ctx2,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    rolled=command(ctx2,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert rolled['ok'],rolled
    assert folder.stat().st_mode&0o7777==0o750 and w._index()==index
    assert {p.name:p.read_bytes() for p in folder.iterdir() if p.is_file()}==before


def test_file_selection_never_grants_existing_directory_metadata(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_apply',dict(selected=['homeassistant/configuration.yaml']))
    assert reviewed['ok'],reviewed
    with mock.patch('native_apply.os.fchown',wraps=os.fchown) as chown:
        result=command(ctx,'native_apply',dict(review_id=reviewed['native_result']['review_id'],metadata_ack=False,backup_ack=False,parents_ack=True))
    assert result['ok'],result
    assert folder.stat().st_mode&0o7777==0o750
    assert chown.call_count==1  # file attributes only; no parent mutation


@pytest.mark.parametrize('fault',['after_chown','after_chmod'])
def test_selected_directory_partial_attribute_journal_recovers(apply_fixture,fault):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant']))
    assert reviewed['ok'],reviewed
    original=os.fchown if fault=='after_chown' else os.fchmod
    once=[False]
    def fail(fd,*args):
        original(fd,*args)
        if not once[0]:once[0]=True;raise OSError('injected after successful attribute syscall')
    with mock.patch('native_apply.os.'+('fchown' if fault=='after_chown' else 'fchmod'),side_effect=fail):
        result=_apply(ctx,reviewed['native_result'])
    assert not result['ok'],result
    operation=ctx.read_state()['active_operation'];assert operation
    inspected=command(ctx,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    assert command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert folder.stat().st_mode&0o7777==0o750


@pytest.mark.parametrize('fault',['chown','chmod','publish'])
def test_directory_pending_syscall_survives_fresh_context(apply_fixture,fault):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant']))
    assert reviewed['ok'],reviewed
    original_chown=os.fchown;original_chmod=os.fchmod;update=ctx.operation_store.update_native_apply_operation
    def chown(fd,*args):
        original_chown(fd,*args)
        if fault=='chown':raise OSError('lost return after successful chown')
    def chmod(fd,*args):
        original_chmod(fd,*args)
        if fault=='chmod':raise OSError('lost return after successful chmod')
    def store(*args,**kwargs):
        evidence=args[2]
        if fault=='publish' and evidence.get('parent_output',{}).get('homeassistant',{}).get('mode')==0o755:
            raise OSError('output publication denied after chmod')
        return update(*args,**kwargs)
    with mock.patch('native_apply.os.fchown',side_effect=chown),mock.patch('native_apply.os.fchmod',side_effect=chmod),mock.patch.object(ctx.operation_store,'update_native_apply_operation',side_effect=store):
        outcome=_apply(ctx,reviewed['native_result'])
    assert not outcome['ok'],outcome
    operation=ctx.read_state()['active_operation'];assert operation['evidence'].get('parent_pending')
    fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.core_disposition=lambda:'running';ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None
    ctx2.repair_startup_state()
    inspected=command(ctx2,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert inspected['ok'] and inspected['native_result']['rollback_available'],inspected
    result=command(ctx2,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert result['ok'],result
    assert folder.stat().st_mode&0o7777==0o750


@pytest.mark.parametrize('change',['metadata','replacement','after_capacity'])
def test_selected_directory_exact_review_and_late_identity_drift_refused(apply_fixture,change):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant']))
    assert reviewed['ok'],reviewed
    if change=='metadata':folder.chmod(0o700)
    elif change=='replacement':
        folder.rename(root/'old-homeassistant');folder.symlink_to(root/'old-homeassistant',target_is_directory=True)
    else:
        capacity=w.apply._capacity;done=[]
        def mutate(*args,**kwargs):
            result=capacity(*args,**kwargs)
            if not done:done.append(True);folder.chmod(0o700)
            return result
        w.apply._capacity=mutate
    with mock.patch('native_apply.os.fchown',side_effect=AssertionError('stale directory mutated')):
        outcome=_apply(ctx,reviewed['native_result'])
    assert not outcome['ok'] and not calls,outcome


def test_directory_target_recovery_access_gate_is_fail_closed(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    target=dict(uid=os.getuid(),gid=os.getgid(),mode='0640')
    with mock.patch('native_apply.os.geteuid',return_value=os.getuid() or 501):
        assert 'recovering' in w.apply.directory_refusal('homeassistant',target)
    assert 'App folders' in w.apply.directory_refusal('addon_configs/example',target)
    assert 'storage' in w.apply.directory_refusal('homeassistant/.storage',target)


def test_parent_pending_special_bit_clear_is_exact_not_arbitrary(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture
    current=w.apply._parent_states(['homeassistant'])['homeassistant']
    original=dict(current,mode=current['mode']|0o6000)
    pending=dict(path='homeassistant',identity=current['identity'],outputs=[dict(uid=current['uid'],gid=current['gid'],mode=current['mode'])])
    record=dict(paths=[],manifest={},parent_manifest={'homeassistant':original},parent_pending=pending)
    with mock.patch.object(w.apply,'_rollback_before',return_value={}),mock.patch.object(w.apply,'_guard'):
        assert w.apply._recovery_inputs(ctx,record)[2]['homeassistant']==current
        (root/'homeassistant').chmod(0o711)
        with pytest.raises(Exception,match='Unknown changed parent attributes'):w.apply._recovery_inputs(ctx,record)


def test_changed_ancestor_outside_selection_does_not_suppress_preview(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    (root/'homeassistant').chmod(0o750)
    w.confirm(dict(include=['homeassistant/nested'],exclude=[]))
    result=command(ctx,'native_preview',{'direction':'apply'})
    assert result['ok'],result
    assert all(row['path']!='homeassistant' for row in result['native_result']['patches'])


def _known_nested_directory(ctx,w,root,remote):
    from native_metadata import Manifest,Record
    source=remote.parent/'source';path='homeassistant/nested/stable.yaml'
    (source/path).write_bytes(b'stable child\n');(root/path).write_bytes(b'stable child\n')
    info=(root/path).stat()
    entries=[Record(name.encode(),kind,info.st_uid,info.st_gid,mode) for name,kind,mode in [
        ('homeassistant','directory',0o755),('homeassistant/nested','directory',0o755),
        ('homeassistant/configuration.yaml','file',0o644),(path,'file',0o644)]]
    (source/'.ha-ops').mkdir(exist_ok=True);(source/'.ha-ops/permissions.json').write_bytes(Manifest(tuple(entries)).encode())
    git(source,'add','.');git(source,'commit','-m','Known nested directory baseline');git(source,'push',str(remote),'main');w.prepare(ctx.load_options())
    (root/'homeassistant').chmod(0o755);(root/'homeassistant/nested').chmod(0o750)


def test_mixed_directory_file_apply_rolls_back_exact_after_reconstruction(apply_fixture):
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture;_known_nested_directory(ctx,w,root,remote)
    path=root/'homeassistant/configuration.yaml';before=path.read_bytes();mode=path.stat().st_mode;index=w._index()
    reviewed=command(ctx,'native_review_apply',dict(selected=['homeassistant/configuration.yaml'],selected_directories=['homeassistant/nested']))
    assert reviewed['ok'],reviewed
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('mixed validation failure'))
    result=_apply(ctx,reviewed['native_result']);assert not result['ok'],result
    assert path.read_bytes()!=before and (root/'homeassistant/nested').stat().st_mode&0o7777==0o755
    operation=ctx.read_state()['active_operation'];fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.core_disposition=lambda:'running';ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None;ctx2.repair_startup_state()
    result=command(ctx2,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert result['ok'],result
    assert path.read_bytes()==before and path.stat().st_mode==mode and w._index()==index
    assert (root/'homeassistant/nested').stat().st_mode&0o7777==0o750
    assert (root/'homeassistant/nested/stable.yaml').read_bytes()==b'stable child\n'


@pytest.mark.parametrize('drift',['ancestor','file'])
def test_directory_apply_never_blesses_unrecognized_final_output(apply_fixture,drift):
    ctx,w,root,remote,calls=apply_fixture;_known_nested_directory(ctx,w,root,remote)
    reviewed=command(ctx,'native_review_apply',dict(selected=['homeassistant/configuration.yaml'],selected_directories=['homeassistant/nested']))
    assert reviewed['ok'],reviewed
    original=w.apply._check;changed=[]
    def check(patch,reverse=False):
        result=original(patch,reverse)
        if reverse and not changed:
            changed.append(True)
            if drift=='ancestor':(root/'homeassistant').chmod(0o700)
            else:(root/'homeassistant/configuration.yaml').write_bytes(b'foreign output\n')
        return result
    w.apply._check=check
    result=_apply(ctx,reviewed['native_result']);assert not result['ok'],result
    operation=ctx.read_state()['active_operation'];assert operation and not calls
    inspected=command(ctx,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert not inspected['ok'] or not inspected['native_result']['rollback_available'],inspected
    assert not command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']


def test_unknown_post_syscall_mode_is_not_published_as_owned(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_source_metadata(ctx,w,root,remote)
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant']))
    assert reviewed['ok'],reviewed
    chmod=os.fchmod
    def foreign(fd,mode):chmod(fd,0o777)
    with mock.patch('native_apply.os.fchmod',side_effect=foreign):result=_apply(ctx,reviewed['native_result'])
    assert not result['ok'] and 'Unrecognized' in result['message'],result
    operation=ctx.read_state()['active_operation'];assert operation
    inspected=command(ctx,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert not inspected['ok'] or not inspected['native_result']['rollback_available'],inspected
    assert folder.stat().st_mode&0o7777==0o777


def test_directory_only_success_samples_target_capacity_and_mutates_child_first(apply_fixture):
    ctx,w,root,remote,calls=apply_fixture;_known_nested_directory(ctx,w,root,remote)
    (root/'homeassistant').chmod(0o750)
    targets=['homeassistant','homeassistant/nested'];inodes={p:(root/p).stat().st_ino for p in targets};index=w._index()
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=targets))
    assert reviewed['ok'],reviewed
    capacity=[];mutated=[];fstatvfs=os.fstatvfs;fchown=os.fchown
    def sample(fd):capacity.append(os.fstat(fd).st_ino);return fstatvfs(fd)
    def chown(fd,*args):mutated.append(os.fstat(fd).st_ino);return fchown(fd,*args)
    with mock.patch('native_apply.os.fstatvfs',side_effect=sample),mock.patch('native_apply.os.fchown',side_effect=chown):
        result=_apply(ctx,reviewed['native_result'])
    assert result['ok'],result
    assert set(inodes.values())<=set(capacity) and mutated==[inodes[p] for p in reversed(targets)]
    assert all((root/p).stat().st_mode&0o7777==0o755 for p in targets)
    assert w._index()==index and (root/'homeassistant/nested/stable.yaml').read_bytes()==b'stable child\n'


def test_mixed_required_creation_and_selected_directory_rollback(creation_fixture):
    ctx,w,root,remote,calls,selected=creation_fixture
    (root/'homeassistant').chmod(0o750)
    reviewed=command(ctx,'native_review_apply',dict(selected=selected,selected_directories=['homeassistant']))
    assert reviewed['ok'] and reviewed['native_result']['parent_required'],reviewed
    ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('creation and directory validation failure'))
    result=_creation_apply(ctx,reviewed['native_result']);assert not result['ok'],result
    operation=ctx.read_state()['active_operation'];ctx.do_core_check=lambda:None
    result=command(ctx,'native_rollback_apply',dict(operation_id=operation['command_id']))
    assert result['ok'],result
    assert not (root/'homeassistant/new-parent').exists() and (root/'homeassistant').stat().st_mode&0o7777==0o750


@pytest.mark.parametrize('boundary',['known_readback','validation','reload','finish_guard'])
def test_selected_directory_drift_after_final_wait_is_never_owned_or_rolled_back(apply_fixture,boundary):
    import inspect
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture;_known_nested_directory(ctx,w,root,remote)
    reviewed=command(ctx,'native_review_apply',dict(selected=[] if boundary=='known_readback' else ['homeassistant/configuration.yaml'],selected_directories=['homeassistant/nested']))
    assert reviewed['ok'],reviewed
    ancestor=root/'homeassistant';changed=[];completed=[];nested=(root/'homeassistant/nested').stat().st_ino
    chmod=os.fchmod;expect=w.apply._expect_parents;guard=w.apply._guard
    def drift():
        if not changed:ancestor.chmod(0o700);changed.append(True)
    def wrote(fd,mode):
        result=chmod(fd,mode)
        if os.fstat(fd).st_ino==nested:completed.append(True)
        return result
    def checked(values):
        result=expect(values)
        if boundary=='known_readback' and completed and next(frame.function for frame in inspect.stack() if frame.filename.endswith('/native_apply.py'))=='_execute':drift()
        return result
    def guarded(*args,**kwargs):
        result=guard(*args,**kwargs)
        if boundary=='finish_guard' and next(frame.function for frame in inspect.stack() if frame.filename.endswith('/native_apply.py'))=='_finish':drift()
        return result
    def validate():
        if boundary=='validation':drift()
        if boundary=='known_readback':raise RuntimeError('validation failure after verified sample')
    ctx.do_core_check=validate
    ctx.core_reload_yaml=lambda:drift() if boundary=='reload' else None
    with mock.patch('native_apply.os.fchmod',side_effect=wrote),mock.patch.object(w.apply,'_expect_parents',side_effect=checked),mock.patch.object(w.apply,'_guard',side_effect=guarded):
        result=_apply(ctx,reviewed['native_result'])
    assert changed and not result['ok'],result
    operation=ctx.read_state()['active_operation'];assert operation
    owned=operation['evidence'].get('parent_output',{}).get('homeassistant')
    assert owned is None or owned['mode']==0o755
    fresh=NativeWorkflow(w.data,root,remote)
    ctx2=AppContext(data_dir=w.data.parent,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh)
    ctx2.load_options=ctx.load_options;ctx2.addon_version=ctx.addon_version;ctx2.core_disposition=lambda:'running';ctx2.do_core_check=lambda:None;ctx2.core_reload_yaml=lambda:None;ctx2.repair_startup_state()
    inspected=command(ctx2,'native_inspect_apply',dict(operation_id=operation['command_id']))
    assert not inspected['ok'] or not inspected['native_result']['rollback_available'],inspected
    assert not command(ctx2,'native_rollback_apply',dict(operation_id=operation['command_id']))['ok']
    assert ancestor.stat().st_mode&0o7777==0o700


@pytest.mark.parametrize('boundary',['chown','chmod'])
@pytest.mark.parametrize('recovery',[False,True])
def test_selected_directory_syscall_rechecks_authority_after_final_observations(apply_fixture,boundary,recovery):
    import inspect
    from app_context import AppContext
    from native_workflow import NativeWorkflow
    ctx,w,root,remote,calls=apply_fixture;_known_nested_directory(ctx,w,root,remote)
    reviewed=command(ctx,'native_review_apply',dict(selected=[],selected_directories=['homeassistant/nested']))
    assert reviewed['ok'],reviewed
    operation_id=None
    if recovery:
        ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('retain directory recovery'))
        assert not _apply(ctx,reviewed['native_result'])['ok']
        operation_id=ctx.read_state()['active_operation']['command_id']
        old=ctx;fresh=NativeWorkflow(w.data,root,remote)
        ctx=AppContext(data_dir=w.data.parent,config_dir=old.config_dir,addon_configs_dir=old.addon_configs_dir,native_workflow=fresh)
        ctx.load_options=old.load_options;ctx.addon_version=old.addon_version;ctx.core_disposition=lambda:'running';ctx.do_core_check=lambda:None;ctx.core_reload_yaml=lambda:None;ctx.repair_startup_state();w=fresh
    original=w.apply._expect_parents;chown=os.fchown;chmod=os.fchmod
    revoked=[];effects=[];captured={};target_mode=0o750 if recovery else 0o755
    def checked(values):
        result=original(values)
        evidence=(ctx.read_state().get('active_operation') or {}).get('evidence') or {}
        pending=evidence.get('parent_pending')
        in_attrs=any(frame.function=='_parent_attrs' and frame.filename.endswith('/native_apply.py') for frame in inspect.stack())
        is_chmod=bool(pending and any(value['mode']==target_mode for value in pending['outputs']))
        if pending and in_attrs and not revoked and (boundary=='chmod')==is_chmod:
            captured['index']=w._index();captured['evidence']=evidence
            captured['attrs']=w.apply._parent_states(['homeassistant/nested'])
            ctx.operation_store.begin_repair();revoked.append(True)
        return result
    def owned_chown(fd,*args):
        assert not revoked,'fchown dispatched after authority revocation'
        effects.append('chown');return chown(fd,*args)
    def owned_chmod(fd,*args):
        assert not revoked,'fchmod dispatched after authority revocation'
        effects.append('chmod');return chmod(fd,*args)
    ownership=ctx.operation_store.native_apply_ownership
    with mock.patch.object(w.apply,'_expect_parents',side_effect=checked),mock.patch('native_apply.os.fchown',side_effect=owned_chown),mock.patch('native_apply.os.fchmod',side_effect=owned_chmod),mock.patch.object(ctx.operation_store,'native_apply_ownership',wraps=ownership) as owner:
        result=command(ctx,'native_rollback_apply',dict(operation_id=operation_id)) if recovery else _apply(ctx,reviewed['native_result'])
    assert revoked and not result['ok'] and 'ownership' in result['message'].lower(),result
    assert effects==(['chown'] if boundary=='chmod' else [])
    assert w._index()==captured['index'] and w.apply._parent_states(['homeassistant/nested'])==captured['attrs']
    evidence=captured['evidence'];expected_worker=ctx.read_state()['operation_generation']
    assert any(call.args==(evidence['operation_id'],evidence['generation'],expected_worker) for call in owner.call_args_list)
    assert ctx.read_state()['active_operation']
    if boundary=='chmod':assert evidence['parent_output']['homeassistant/nested']==captured['attrs']['homeassistant/nested']


def test_candidate_apply_partial_manual_exact_and_once(apply_fixture):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/configuration.yaml'
    original = (root / path).read_text()
    result = original.replace('name: live', 'name: accepted') + 'manual: retained\n'
    reviewed, snapshot, _ = candidate_review(ctx, path, result, 'apply')
    assert reviewed['ok'], reviewed
    review = reviewed['native_result']
    assert '+manual: retained' in review['patch'] and '+name: git' not in review['patch']
    payload = dict(review_id=review['review_id'], metadata_ack=False, backup_ack=False, parents_ack=False)
    applied = command(ctx, 'native_apply', payload)
    assert applied['ok'], applied
    assert (root / path).read_bytes() == result.encode()
    assert calls == ['check', 'reload']
    assert not command(ctx, 'native_apply', payload)['ok']


def test_candidate_apply_changed_target_refuses_and_preserves(apply_fixture):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/configuration.yaml'
    reviewed, _, _ = candidate_review(ctx, path, 'name: selected\n', 'apply')
    assert reviewed['ok'], reviewed
    (root / path).write_text('name: independent newer\n')
    review = reviewed['native_result']
    outcome = command(ctx, 'native_apply', dict(review_id=review['review_id'], metadata_ack=False, backup_ack=False, parents_ack=False))
    assert not outcome['ok']
    assert (root / path).read_text() == 'name: independent newer\n'
    assert not calls


@pytest.mark.parametrize('status', ['missing', 'stale', 'unavailable'])
def test_candidate_backup_ack_is_exact_native_gate(apply_fixture, status):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls = apply_fixture
    options = ctx.load_options(); options['require_fresh_backup'] = True
    ctx.load_options = lambda: dict(options)
    ctx.latest_system_backup_status = lambda opts: dict(available=status != 'unavailable', refusal_reason=status, stale=True)
    path = 'homeassistant/configuration.yaml'; before = (root / path).read_bytes()
    result = before.decode().replace('name: live', 'name: chosen') + 'manual: retained\n'
    reviewed, _, _ = candidate_review(ctx, path, result, 'apply')
    assert reviewed['ok'], reviewed
    assert reviewed['native_result']['backup_status'] == status
    refused = _apply(ctx, reviewed['native_result'], backup=status == 'unavailable')
    assert not refused['ok'] and (root / path).read_bytes() == before and not calls
    if status != 'unavailable':
        reviewed, _, _ = candidate_review(ctx, path, result, 'apply')
        assert _apply(ctx, reviewed['native_result'], backup=True)['ok']
        assert (root / path).read_bytes() == result.encode()


def test_candidate_apply_validation_failure_keeps_exact_patch_recovery(apply_fixture):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/configuration.yaml'; before = (root / path).read_bytes()
    result = before.decode() + 'manual: retained\n'
    reviewed, _, _ = candidate_review(ctx, path, result, 'apply')
    assert reviewed['ok'], reviewed
    ctx.do_core_check = lambda: (_ for _ in ()).throw(RuntimeError('Owned validator failure'))
    assert not _apply(ctx, reviewed['native_result'])['ok']
    operation = ctx.read_state()['active_operation']
    assert operation['evidence']['candidate_inputs'][path]['sha256']
    assert (root / path).read_bytes() == result.encode()
    ctx.do_core_check = lambda: None
    outcome = command(ctx, 'native_rollback_apply', dict(operation_id=operation['command_id']))
    assert outcome['ok'], outcome
    assert (root / path).read_bytes() == before


def test_candidate_apply_uses_reloaded_file_proof_with_original_global_ticket(apply_fixture):
    import copy
    import web
    from test_native_save import candidate_review
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/configuration.yaml'
    reviewed, old, payload = candidate_review(ctx, path, 'name: chosen\n', 'apply')
    assert reviewed['ok'], reviewed
    ticket = payload['preview_ticket']; original = w.display_previews[ticket]
    frozen = copy.deepcopy(original['evidence'])
    (root / path).write_text(old['H'] + 'external_disjoint: fresh\n')
    fresh = web.dispatch_command(ctx, 'native_reload_file', dict(ticket=ticket, direction='apply', path=path))
    assert fresh['ok'], fresh
    fresh = fresh['snapshot']
    result = fresh['H'].replace('name: live', 'name: chosen') + 'manual: retained\n'
    payload['candidates'][0].update(identity=fresh['identity'], result=result, revision=2)
    accepted = command(ctx, 'native_review_apply', payload)
    assert accepted['ok'], accepted
    assert original['evidence'] == frozen
    assert _apply(ctx, accepted['native_result'])['ok']
    assert (root / path).read_bytes() == result.encode()


@pytest.mark.parametrize('content_change', [False, True])
def test_git_exec_delta_refuses_cm6_apply_snapshot(apply_fixture, content_change):
    import web
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/configuration.yaml'
    if not content_change:
        (root / path).write_bytes(w.git._raw(('show', w._prepared()['source'] + ':' + path)))
    (root / path).chmod(0o755)
    w.git._raw(('config', 'core.filemode', 'true'))
    preview = command(ctx, 'native_preview', {'direction':'apply'})['native_result']
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=preview['ticket'],direction='apply',path=path))
    assert read['ok'] and 'snapshot' not in read
    assert 'executable-mode change' in read['cm6_reason'] and not calls


def test_storage_partial_result_accepts_core_migration_after_exact_stopped_readback(lovelace_fixture):
    from test_native_save import candidate_review
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    path='homeassistant/.storage/lovelace';target=root/path
    result=before.replace(b'Live',b'Accepted')
    review,snapshot,_=candidate_review(ctx,path,result.decode(),'apply')
    assert review['ok'],review
    assert snapshot['syntax']=='json'
    index=w._index_snapshot();neighbor=(root/'homeassistant/configuration.yaml').read_bytes()
    observed=[]
    def start():
        calls.append('start');observed.append(target.read_bytes())
        target.unlink();target.write_bytes(result.replace(b'"version":1',b'"version":2'))
        state['core']='running'
    ctx.native_storage_start=start
    applied=_apply(ctx,review['native_result']);assert applied['ok'],applied
    assert observed==[result] and calls==['stop','check','start']
    assert w._index_snapshot()==index and (root/'homeassistant/configuration.yaml').read_bytes()==neighbor
    assert target.read_bytes()!=result and ctx.read_state()['active_operation']['evidence']['phase']=='storage_awaiting_confirmation'
    _confirm_storage(ctx)
    assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('bad',['{"a":1,"a":2}','{"x":NaN}','{"x":Infinity}','not json','['*102+'0'+']'*102])
def test_extensionless_storage_candidate_uses_strict_json_before_stop(lovelace_fixture,bad):
    from test_native_save import candidate_review
    ctx,w,root,remote,calls,*_=lovelace_fixture
    review,_,_=candidate_review(ctx,'homeassistant/.storage/lovelace',bad,'apply')
    assert not review['ok'] and 'Code: syntax_invalid' in review['message'] and ctx.read_state()['action_events'][-1]['feedback']['phase']=='operation_pre_effect'
    assert not calls and w.apply.reviewed is None


def test_storage_returned_error_explicit_stop_rollback_then_separate_start_migrates(lovelace_fixture):
    import supervisor
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    target=root/'homeassistant/.storage/lovelace'
    def fail():
        calls.append('start');state['core']='running'
        raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=fail
    assert not _apply(ctx,_lovelace_review(ctx))['ok']
    op=ctx.read_state()['active_operation'];oid=op['command_id']
    assert not command(ctx,'native_rollback_apply',{'operation_id':oid})['ok']
    assert not command(ctx,'native_stop_storage_core',{'operation_id':oid,'confirmed':False})['ok']
    stopped=command(ctx,'native_stop_storage_core',{'operation_id':oid,'confirmed':True});assert stopped['ok'],stopped
    rolled=command(ctx,'native_rollback_apply',{'operation_id':oid});assert rolled['ok'],rolled
    assert target.read_bytes()==before and state['core']=='stopped' and calls==['stop','check','start','stop']
    receipt=ctx.read_state()['active_operation']['evidence']['storage_rollback_receipt']
    ctx.repair_startup_state()
    assert ctx.read_state()['active_operation']['evidence']['storage_rollback_receipt']==receipt
    assert not command(ctx,'native_start_storage_core',{'operation_id':oid,'confirmed':False})['ok']
    def start():
        calls.append('start');assert target.read_bytes()==before
        target.unlink();target.write_bytes(before.replace(b'"version":1',b'"version":2'));state['core']='running'
    ctx.native_storage_start=start
    started=command(ctx,'native_start_storage_core',{'operation_id':oid,'confirmed':True});assert started['ok'],started
    assert calls==['stop','check','start','stop','check','start']
    _confirm_storage(ctx)
    assert ctx.read_state()['active_operation'] is None
    lifecycle=ctx.read_state()['command_records'][oid]['result']['storage_lifecycle']
    assert [lifecycle[name]['outcome'] for name in ('stop','start','recovery_stop','recovery_start')]==['returned_success','returned_error','returned_success','returned_success']


@pytest.mark.parametrize('path',['homeassistant/.storage/auth','homeassistant/.storage/auth_provider.homeassistant','homeassistant/.storage/core.config_entries','homeassistant/.storage/test.sqlite','homeassistant/.storage/.ha-ops-recovery-test/file'])
def test_storage_candidate_policy_refuses_before_preview_or_content_read(lovelace_fixture,path):
    from native_candidate import snapshot
    from native_git import GitFailure
    ctx,w,*_=lovelace_fixture
    with mock.patch.object(w,'display_preview',side_effect=AssertionError('No Preview/content read permitted')):
        with pytest.raises(GitFailure):snapshot(w,ctx.load_options(),ctx.read_state()['operation_generation'],ctx.addon_version(),'ticket','apply',path)


@pytest.mark.parametrize('unknown',[False,True])
def test_storage_recovery_attempt_history_repeats_only_new_settled_confirmation(lovelace_fixture,unknown):
    import supervisor
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;target=root/'homeassistant/.storage/lovelace'
    def fail():
        calls.append('start');state['core']='running'
        raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=fail
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    def recovery_start():
        calls.append('start');state['core']='running'
        target.write_bytes(before.replace(b'"version":1',b'"version":3'))
        if unknown:raise TimeoutError('lost recovery Start response')
        raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=recovery_start
    assert not command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    lifecycle=ctx.read_state()['active_operation']['evidence']['storage_lifecycle']
    first=dict(lifecycle['recovery_start']);ctx.repair_startup_state()
    second_stop=command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))
    if unknown:
        assert not second_stop['ok']
        assert not command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
        assert calls==['stop','check','start','stop','check','start']
    else:
        assert second_stop['ok'],second_stop
        rolled=command(ctx,'native_rollback_apply',dict(operation_id=oid));assert rolled['ok'],rolled
        assert target.read_bytes()==before and state['core']=='stopped'
        lifecycle=ctx.read_state()['active_operation']['evidence']['storage_lifecycle']
        assert lifecycle['recovery_start']==first
        assert lifecycle['recovery_stop_2']['command_id']!=lifecycle['recovery_stop']['command_id']
        assert calls==['stop','check','start','stop','check','start','stop']
        def ready():calls.append('start');state['core']='running';target.write_bytes(before.replace(b'"version":1',b'"version":4'))
        ctx.native_storage_start=ready
        final=command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True));assert final['ok'],final
        _confirm_storage(ctx)
        assert ctx.read_state()['active_operation'] is None
        result=ctx.read_state()['command_records'][oid]['result']
        assert result['private_checkpoint']['cleanup']=='removed'
        assert result['storage_lifecycle']['recovery_start']==first
        assert result['storage_lifecycle']['recovery_start_2']['outcome']=='returned_success'


@pytest.mark.parametrize('status,value,expected',[(400,{'result':'error','error_key':'typed'},'returned_error'),(400,{'result':'error','error_key':''},'unknown'),(400,{'result':'error','error_key':'  '},'unknown'),(400,{'result':'error'},'unknown'),(200,{'result':'ok'},'success'),(502,'<html>proxy</html>','unknown')])
def test_storage_response_classification_requires_nonempty_typed_error(status,value,expected):
    import supervisor
    with mock.patch.object(supervisor,'observe_supervisor',return_value=(status,value)):
        if expected=='success':supervisor.storage_core_action('start',None)
        elif expected=='returned_error':
            with pytest.raises(supervisor.CoreLifecycleReturnedError):supervisor.storage_core_action('start',None)
        else:
            with pytest.raises(RuntimeError,match='unknown') as error:supervisor.storage_core_action('start',None)
            assert not isinstance(error.value,supervisor.CoreLifecycleReturnedError)


@pytest.mark.parametrize('bad',['{"n":1e999}','{"s":"\\ud800"}','{"\\udfff":0}'])
def test_storage_result_requires_finite_lossless_json_values(bad):
    from native_candidate import syntax
    from native_git import GitFailure
    with pytest.raises(GitFailure,match='syntax validation failed'):syntax('homeassistant/.storage/frontend.system_data',bad)




@pytest.mark.parametrize('unknown',[False,True])
def test_storage_recovery_stop_error_is_settled_but_lost_response_stays_fenced(lovelace_fixture,unknown):
    import supervisor
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def start():calls.append('start');raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=start
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    def stop():
        calls.append('stop')
        if unknown:raise TimeoutError('lost Stop response')
        raise supervisor.CoreLifecycleReturnedError('stop',400)
    ctx.native_storage_stop=stop
    assert not command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    evidence=ctx.read_state()['active_operation']['evidence'];first=dict(evidence['storage_lifecycle']['recovery_stop'])
    ctx.repair_startup_state()
    def settled():calls.append('stop');state['core']='stopped'
    ctx.native_storage_stop=settled
    result=command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))
    if unknown:
        assert not result['ok'] and calls.count('stop')==2
        assert not command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    else:
        assert result['ok'],result
        assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
        evidence=ctx.read_state()['active_operation']['evidence']
        assert evidence['storage_lifecycle']['recovery_stop']==first
        assert evidence['storage_lifecycle']['recovery_stop_2']['outcome']=='returned_success'


def test_storage_core_migration_can_move_created_file_and_parent_after_exact_start(lovelace_fixture):
    ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{}, {'new/preferences':b'{"data":{"value":1}}\n'})
    target=root/'homeassistant/.storage/new/preferences';seen=[]
    def start():
        calls.append('start');seen.append(target.read_bytes())
        target.rename(target.parent.parent/'migrated-preferences');target.parent.rmdir();state['core']='running'
    ctx.native_storage_start=start
    result=_creation_apply(ctx,_creation_review(ctx,selected));assert result['ok'],result
    assert seen==[b'{"data":{"value":1}}\n'] and calls==['stop','check','start']
    _confirm_storage(ctx)
    assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('boundary',['boot','channel','generation'])
def test_storage_recovery_start_rechecks_authority_after_configuration_wait(lovelace_fixture,boundary):
    import supervisor
    from types import SimpleNamespace
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def fail():calls.append('start');raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=fail
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    def check():
        calls.append('check')
        if boundary=='boot':ctx.host_boot_id=lambda:'22222222-2222-4222-8222-222222222222'
        elif boundary=='channel':ctx.direct_channel=SimpleNamespace(storage_ready=lambda:True)
        else:ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
    ctx.do_core_check=check
    result=command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True))
    assert not result['ok'] and calls.count('start')==1
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    assert ctx.read_state()['active_operation']




def test_storage_exact_rollback_public_projection_settles_real_frontend_receipt(lovelace_fixture):
    import json,subprocess,supervisor
    from pathlib import Path
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def fail():calls.append('start');raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=fail
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    result=command(ctx,'native_rollback_apply',dict(operation_id=oid));assert result['ok'],result
    public=result['view']['native']['apply_operation']
    assert public['storage_rollback_receipt']['core']=='stopped'
    assert 'storage_rollback_receipt' not in result['state']['active_operation']['evidence']
    source=(Path(__file__).resolve().parents[1]/'frontend/src/ha-ops.js').read_text()
    helper=source[source.index('function nativeRollbackReceipt('):source.index('const CLEANUP_RECOVERY_ACTIVE')]
    script=helper+"\nconst input=JSON.parse(require('node:fs').readFileSync(0,'utf8'));const receipt=nativeRollbackReceipt(input.state,input.view.native);require('node:assert/strict').equal(receipt.kind,'completed');require('node:assert/strict').equal(receipt.settled,true);"
    checked=subprocess.run(['node','-e',script],input=json.dumps(result),text=True,capture_output=True)
    assert checked.returncode==0,checked.stderr


def test_storage_unknown_recovery_start_remains_recorded_after_qualified_new_boot(lovelace_fixture):
    import supervisor
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;target=root/'homeassistant/.storage/lovelace'
    def fail():calls.append('start');raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=fail
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    def lost():calls.append('start');target.write_bytes(before+b' ');raise TimeoutError('Lost recovery Start')
    ctx.native_storage_start=lost
    assert not command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    original=dict(ctx.read_state()['active_operation']['evidence']['storage_lifecycle']['recovery_start'])
    assert not command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    ctx.host_boot_id=lambda:'22222222-2222-4222-8222-222222222222';ctx.repair_startup_state()
    stopped=command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True));assert stopped['ok'],stopped
    restored=command(ctx,'native_rollback_apply',dict(operation_id=oid));assert restored['ok'],restored
    assert target.read_bytes()==before
    assert ctx.read_state()['active_operation']['evidence']['storage_lifecycle']['recovery_start']==original




@pytest.mark.parametrize('core,recorder,expected',[
    ('STARTING',{'migration_in_progress':False,'migration_is_live':False},'starting'),
    ('STARTING',{'migration_in_progress':True,'migration_is_live':True},'starting'),
    ('STARTING',{'migration_in_progress':True,'migration_is_live':False},'unknown'),
    ('STARTING',None,'unknown'),('STARTING',{'migration_in_progress':0,'migration_is_live':True},'unknown'),
    ('STOPPING',{'migration_in_progress':False,'migration_is_live':True},'unknown'),
    ('FINAL_WRITE',{'migration_in_progress':False,'migration_is_live':True},'unknown'),
])
def test_storage_recovery_partial_core_requires_typed_safe_recorder(core,recorder,expected):
    import supervisor
    assert supervisor.storage_core_stop_disposition(lambda *args:dict(state=core,recorder_state=recorder),lambda *args:(200,{}))==expected
    assert supervisor.core_disposition(lambda *args:dict(state=core,recorder_state=recorder),lambda *args:(200,{}))=='unknown'


def test_storage_explicit_stop_can_recover_typed_partial_start(lovelace_fixture):
    import supervisor
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    def fail():calls.append('start');state['core']='unknown';raise supervisor.CoreLifecycleReturnedError('start',400)
    ctx.native_storage_start=fail
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    ctx.storage_core_stop_disposition=lambda:'starting'
    stopped=command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True));assert stopped['ok'],stopped
    assert state['core']=='stopped'
    assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    assert calls==['stop','check','start','stop']




def test_storage_manual_confirmation_retains_snapshot_across_restart_and_discards_once(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    applied=_apply(ctx,_lovelace_review(ctx));assert applied['ok'],applied
    op=ctx.read_state()['active_operation'];oid=op['command_id'];evidence=op['evidence']
    assert op['phase']=='recovery_required' and evidence['phase']=='storage_awaiting_confirmation'
    private=root/'homeassistant'/evidence['storage_tree']['name'];assert private.exists()
    assert ctx.read_state()['command_records'][oid]['status']=='terminal'
    assert ctx.read_state()['command_records'][oid]['result']['awaiting_user_confirmation'] is True
    original=list(calls);ctx.repair_startup_state();assert calls==original and private.exists()
    assert not command(ctx,'native_leave_apply',dict(operation_id=oid))['ok']
    assert not command(ctx,'native_leave_apply',dict(operation_id=oid,confirmed=False))['ok']
    confirmed=command(ctx,'native_leave_apply',dict(operation_id=oid,confirmed=True,confirmation_id=ctx.read_state()['active_operation']['evidence']['storage_user_check']['confirmation_id']));assert confirmed['ok'],confirmed
    assert not private.exists() and ctx.read_state()['active_operation'] is None and calls==original
    assert not command(ctx,'native_leave_apply',dict(operation_id=oid,confirmed=True))['ok']


@pytest.mark.parametrize('failure',['config','readiness','unknown'])
def test_storage_manual_confirmation_cannot_settle_technical_failure(lovelace_fixture,failure):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    if failure=='config':
        def check():raise RuntimeError('Invalid configuration')
        ctx.do_core_check=check
    elif failure=='readiness':
        def start():calls.append('start');state['core']='unknown'
        ctx.native_storage_start=start
    else:
        def start():calls.append('start');raise TimeoutError('Lost Start response')
        ctx.native_storage_start=start
    assert not _apply(ctx,_lovelace_review(ctx))['ok'];op=ctx.read_state()['active_operation'];oid=op['command_id']
    private=root/'homeassistant'/op['evidence']['storage_tree']['name'];assert private.exists()
    assert not command(ctx,'native_leave_apply',dict(operation_id=oid,confirmed=True))['ok']
    assert private.exists() and ctx.read_state()['active_operation']


def test_storage_manual_confirmation_retains_snapshot_when_lifecycle_changes_during_authorization(lovelace_fixture):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    assert _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    original=ctx.direct_channel.storage_ready;changed=[]
    def revoke():
        if not changed:
            op=ctx.read_state()['active_operation'];op['evidence']['storage_lifecycle']['start']['outcome']='unknown'
            ctx.write_state({'active_operation':op});changed.append(True)
        return original()
    ready_id=ctx.read_state()['active_operation']['evidence']['storage_user_check']['confirmation_id']
    ctx.direct_channel.storage_ready=revoke
    assert not command(ctx,'native_leave_apply',dict(operation_id=oid,confirmed=True,confirmation_id=ready_id))['ok']
    op=ctx.read_state()['active_operation'];assert op['evidence']['storage_lifecycle']['start']['outcome']=='unknown'
    assert (root/'homeassistant'/op['evidence']['storage_tree']['name']).exists()


def test_storage_manual_confirmation_rejects_old_ready_identity_after_new_cycle_and_restart(lovelace_fixture):
    import uuid
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    assert _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    old_id=ctx.read_state()['active_operation']['evidence']['storage_user_check']['confirmation_id']
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    assert command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    op=ctx.read_state()['active_operation'];new_id=op['evidence']['storage_user_check']['confirmation_id'];assert new_id!=old_id
    private=root/'homeassistant'/op['evidence']['storage_tree']['name'];original=list(calls)
    stale=str(uuid.uuid4());payload=dict(operation_id=oid,confirmed=True,confirmation_id=old_id)
    assert not command(ctx,'native_leave_apply',payload,stale)['ok'] and private.exists()
    ctx.repair_startup_state()
    assert not command(ctx,'native_leave_apply',payload)['ok'] and private.exists()
    assert not command(ctx,'native_leave_apply',payload,stale)['ok'] and calls==original
    accepted=str(uuid.uuid4());payload=dict(operation_id=oid,confirmed=True,confirmation_id=new_id)
    result=command(ctx,'native_leave_apply',payload,accepted);assert result['ok'],result
    assert command(ctx,'native_leave_apply',payload,accepted)['duplicate'] and calls==original
    assert ctx.read_state()['active_operation'] is None and not private.exists()


def test_storage_final_jobs_wait_refreshes_core_before_exchange(lovelace_fixture,monkeypatch):
    import inspect
    from pathlib import Path
    from native_storage_tree import StorageTree
    import native_storage_tree
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    assert _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    source=Path(inspect.getsourcefile(StorageTree)).read_text().splitlines()
    line=next(i+2 for i,text in enumerate(source) if '# Last remote/authority wait precedes complete local readback' in text)
    triggered=[];exchanges=[];exchange=native_storage_tree.exchange
    def jobs():
        frame=inspect.currentframe()
        while frame:
            if frame.f_code.co_name=='restore' and frame.f_lineno==line:
                state['core']='running';triggered.append(True);break
            frame=frame.f_back
        return False
    ctx.storage_lifecycle_remote_inflight=jobs
    def observed(*args,**kwargs):exchanges.append(state['core']);return exchange(*args,**kwargs)
    monkeypatch.setattr(native_storage_tree,'exchange',observed)
    result=command(ctx,'native_rollback_apply',dict(operation_id=oid))
    assert triggered and not exchanges and not result['ok'],result
    assert (root/'homeassistant/.storage/lovelace').read_bytes()==after
    assert ctx.read_state()['active_operation']['evidence']['storage_tree']['ready']


@pytest.mark.parametrize('boundary',['patch','mkdir','attributes','start','manual'])
def test_storage_core_change_during_jobs_refuses_adjacent_effect(lovelace_fixture,monkeypatch,boundary):
    import inspect
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture;selected=['homeassistant/.storage/lovelace']
    if boundary=='mkdir':
        ctx,w,root,remote,calls,state,selected=_general_storage_fixture(lovelace_fixture,{}, {'new/preferences':b'{"data":{}}\n'})
    if boundary=='manual':
        assert _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    triggered=[];attributes=[];original=os.fchown
    def ownership(fd,*args):
        if any(frame.function=='_attrs' for frame in inspect.stack()):attributes.append(True)
        return original(fd,*args)
    monkeypatch.setattr(os,'fchown',ownership)
    def jobs():
        op=ctx.read_state().get('active_operation') or {};phase=(op.get('evidence') or {}).get('phase')
        names={frame.function for frame in inspect.stack()}
        eligible=(boundary=='patch' and phase=='before_live_write' and '_execute_storage' in names
                  or boundary=='mkdir' and '_mkdir_owned' in names
                  or boundary=='attributes' and '_attrs' in names
                  or boundary=='start' and phase=='storage_start_intent'
                  or boundary=='manual' and '_storage_accept' in names)
        if eligible and '_core_boundary' in names:
            state['core']='stopped' if boundary=='manual' else 'running';triggered.append(True)
        return False
    ctx.storage_lifecycle_remote_inflight=jobs
    if boundary=='manual':
        evidence=ctx.read_state()['active_operation']['evidence'];private=root/'homeassistant'/evidence['storage_tree']['name']
        result=command(ctx,'native_leave_apply',dict(operation_id=oid,confirmed=True,confirmation_id=evidence['storage_user_check']['confirmation_id']))
        assert private.exists()
    else:result=_creation_apply(ctx,_creation_review(ctx,selected)) if boundary=='mkdir' else _apply(ctx,_lovelace_review(ctx))
    assert triggered and not result['ok'],result
    if boundary!='start':assert not attributes
    if boundary=='patch':assert (root/'homeassistant/.storage/lovelace').read_bytes()==before
    if boundary=='mkdir':assert not (root/'homeassistant/.storage/new').exists()
    if boundary=='start':assert calls==['stop','check']
    assert ctx.read_state()['active_operation']


@pytest.mark.parametrize('action',['stop','start'])
def test_storage_lifecycle_server_rejects_delayed_confirmation_for_previous_cycle(lovelace_fixture,action):
    ctx,w,root,remote,calls,state,before,after=lovelace_fixture
    assert _apply(ctx,_lovelace_review(ctx))['ok'];oid=ctx.read_state()['active_operation']['command_id']
    record=ctx.read_state()['active_operation']['evidence'];old_stop=w.apply._storage_lifecycle_identity(ctx,record,'stop')
    assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    record=ctx.read_state()['active_operation']['evidence'];old_start=w.apply._storage_lifecycle_identity(ctx,record,'start')
    assert command(ctx,'native_start_storage_core',dict(operation_id=oid,confirmed=True))['ok']
    if action=='start':
        assert command(ctx,'native_stop_storage_core',dict(operation_id=oid,confirmed=True))['ok']
        assert command(ctx,'native_rollback_apply',dict(operation_id=oid))['ok']
    original=list(calls);old_id=old_stop if action=='stop' else old_start
    result=command(ctx,'native_'+action+'_storage_core',dict(operation_id=oid,confirmed=True,lifecycle_identity=old_id))
    assert not result['ok'] and calls==original and ctx.read_state()['active_operation'],result


def test_new_candidate_roundtrip_save_metadata_and_exact_apply(apply_fixture):
    from test_native_save import candidate_review, save
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/.vscode/settings.json'
    (root / path).parent.mkdir()
    (root / path).write_bytes(b'{"accepted": true, "omitted": "source"}\n')
    desired = '{"accepted": true, "manual": "saved"}\n'
    reviewed, _, _ = candidate_review(ctx, path, desired)
    assert reviewed['ok'], reviewed
    assert save(ctx, reviewed['native_result'])['ok']
    (root / path).unlink()
    (root / path).parent.rmdir()
    result = '{"manual": "applied"}\n'
    reviewed, snapshot, _ = candidate_review(ctx, path, result, 'apply')
    assert snapshot['G_exists'] is True and snapshot['H_exists'] is False
    assert reviewed['ok'], reviewed
    index = w._index()
    outcome = _creation_apply(ctx, reviewed['native_result'])
    assert outcome['ok'], outcome
    assert (root / path).read_bytes() == result.encode()
    assert (root / path).stat().st_uid == os.getuid()
    assert (root / path).stat().st_gid == os.getgid()
    assert w._index() == index
    assert calls == ['check']


@pytest.mark.parametrize('empty', [False, True])
def test_new_candidate_apply_exact_absence_rollback(creation_fixture, empty):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls, _ = creation_fixture
    path = 'homeassistant/new-parent/deep/new.yaml'
    result = '' if empty else 'manual: only selected\n'
    reviewed, _, _ = candidate_review(ctx, path, result, 'apply')
    assert reviewed['ok'], reviewed
    ctx.do_core_check = lambda: (_ for _ in ()).throw(RuntimeError('new candidate recovery proof'))
    outcome = _creation_apply(ctx, reviewed['native_result'])
    assert not outcome['ok'], outcome
    assert (root / path).read_bytes() == result.encode()
    operation = ctx.read_state()['active_operation']
    ctx.do_core_check = lambda: None
    outcome = command(ctx, 'native_rollback_apply', dict(operation_id=operation['command_id']))
    assert outcome['ok'], outcome
    assert not (root / path).exists() and not (root / 'homeassistant/new-parent').exists()


@pytest.mark.parametrize('racing', [b'', b'independent: target\n'])
def test_new_candidate_apply_racing_target_after_capacity_is_preserved(creation_fixture, racing):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls, _ = creation_fixture
    path = 'homeassistant/git-add.yaml'
    reviewed, _, _ = candidate_review(ctx, path, 'manual: selected\n', 'apply')
    assert reviewed['ok'], reviewed
    admit = w.apply._admit_capacity
    raced = []
    def wait(*args, **kwargs):
        value = admit(*args, **kwargs)
        if not raced:
            (root / path).write_bytes(racing)
            raced.append((root / path).stat().st_ino)
        return value
    with mock.patch.object(w.apply, '_admit_capacity', side_effect=wait):
        outcome = _creation_apply(ctx, reviewed['native_result'])
    assert not outcome['ok'], outcome
    assert (root / path).read_bytes() == racing and (root / path).stat().st_ino == raced[0]
    assert calls == []


def test_new_candidate_no_create_apply_has_no_effects(creation_fixture):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls, _ = creation_fixture
    path = 'homeassistant/new-parent/deep/new.yaml'
    reviewed, _, payload = candidate_review(ctx, path, '', 'apply')
    payload['candidates'][0]['result_exists'] = False
    with mock.patch('native_apply.backups.read_only_admission', side_effect=AssertionError('no-create backup')):
        refused = command(ctx, 'native_review_apply', payload)
    assert not refused['ok'] and 'No Result' in refused['message'], refused
    assert not (root / 'homeassistant/new-parent').exists() and calls == []


def test_existing_candidate_empty_apply_is_not_deletion(apply_fixture):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls = apply_fixture
    path = 'homeassistant/configuration.yaml'
    reviewed, snapshot, _ = candidate_review(ctx, path, '', 'apply')
    assert snapshot['H_exists'] is True and reviewed['ok'], reviewed
    assert _apply(ctx, reviewed['native_result'])['ok']
    assert (root / path).is_file() and (root / path).read_bytes() == b''


def test_mixed_no_create_apply_never_creates_parent_or_file(creation_fixture):
    from test_native_save import candidate_review
    ctx, w, root, remote, calls, _ = creation_fixture
    selected = 'homeassistant/configuration.yaml'
    skipped = 'homeassistant/new-parent/deep/new.yaml'
    reviewed, _, payload = candidate_review(ctx, selected, 'manual: only this\n', 'apply')
    ticket = payload['preview_ticket']
    import web
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=ticket, direction='apply', path=skipped))
    payload['selected'].append(skipped)
    payload['candidates'].append(dict(path=skipped, identity=read['snapshot']['identity'], revision=1, result='', result_exists=False))
    reviewed = command(ctx, 'native_review_apply', payload)
    assert reviewed['ok'], reviewed
    assert reviewed['native_result']['paths'] == [selected]
    assert not reviewed['native_result']['parent_required']
    assert _apply(ctx, reviewed['native_result'])['ok']
    assert not (root / 'homeassistant/new-parent').exists()
    assert (root / selected).read_bytes() == b'manual: only this\n'


def test_skipped_ordinary_creation_preserves_storage_apply_policy(lovelace_fixture):
    from test_native_save import candidate_review
    import web
    ctx, w, root, remote, calls, state, before, after = lovelace_fixture
    path = 'homeassistant/.storage/lovelace'
    skipped = 'homeassistant/nested/deleted.yaml'
    result = before.replace(b'Live', b'Accepted')
    reviewed, _, payload = candidate_review(ctx, path, result.decode(), 'apply')
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=payload['preview_ticket'], direction='apply', path=skipped))
    assert read.get('snapshot') and not read['snapshot']['H_exists'], read
    payload['selected'].append(skipped)
    payload['candidates'].append(dict(path=skipped, identity=read['snapshot']['identity'], revision=1, result='', result_exists=False))
    reviewed = command(ctx, 'native_review_apply', payload)
    assert reviewed['ok'] and reviewed['native_result']['storage'], reviewed
    assert reviewed['native_result']['paths'] == [path]
    assert _apply(ctx, reviewed['native_result'])['ok']
    assert (root / path).read_bytes() == result and not (root / skipped).exists()
    assert calls == ['stop', 'check', 'start']
    _confirm_storage(ctx)


@pytest.mark.parametrize('storage',[False,True])
def test_inspection_caught_readback_failure_has_safe_degraded_hierarchy(apply_fixture,storage):
    import action_logging,json,uuid
    from native_git import GitFailure
    ctx,w,root,remote,calls=apply_fixture;engine=w.apply;owner=str(uuid.uuid4());secret='PRIVATE-INSPECT-ERROR-CANARY'
    record={'paths':[],'storage':storage,'operation_id':owner}
    with mock.patch.object(engine,'_storage_pending',return_value=None),mock.patch.object(engine,'_unstarted',return_value=False),mock.patch.object(engine,'_recovery',return_value=record),mock.patch.object(engine,'_recovery_inputs',side_effect=GitFailure(secret)),mock.patch.object(engine,'_capture',return_value={}),mock.patch.object(engine,'_public_state',return_value={}),mock.patch.object(engine,'recovery_status',return_value={}),mock.patch.object(engine,'_storage_rollback_allowed',side_effect=GitFailure(secret)):
        with action_logging.scope(ctx,'native_inspect_apply') as action:
            result=engine.inspect(ctx,owner);action.result={'ok':True}
    assert result['rollback_available'] is False and secret not in json.dumps(result)
    row=ctx.read_state()['action_events'][-1];assert row['outcome']=='degraded' and row['hierarchy'] and row['hierarchy'][0]['role']=='component'
    assert secret not in json.dumps([ctx.read_state(),result])
