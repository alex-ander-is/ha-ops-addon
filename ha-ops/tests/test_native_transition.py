"""Disposable actual startup, persistent-auth and one-time transition proofs."""
import json
import os
from pathlib import Path
import subprocess
from unittest import mock

import pytest
from test_native_workflow import workflow,git,fingerprint
from app_context import AppContext
from native_transition import TransitionFailure,startup,preserve_auth
import server


@pytest.fixture
def transition_fixture(workflow,tmp_path):
    w,root,source=workflow
    data=w.data.parent;data.mkdir()
    (root/'addon_configs').mkdir()
    remote=tmp_path/'remote.git';git(source,'clone','--bare',str(source),str(remote))
    w.local_remote=str(remote)
    old=data/'ha-config';git(source,'clone',str(source),str(old))
    git(old,'config','user.name','Old');git(old,'config','user.email','old@invalid')
    (old/'local-only.txt').write_text('discard local work\n');git(old,'add','.');git(old,'commit','-m','Old unpublished')
    for name in ('work','releases','diff-artifacts'):(data/name).mkdir()
    key=data/'work/generated_deploy_key'
    subprocess.run(['ssh-keygen','-q','-t','ed25519','-N','','-f',str(key)],check=True,capture_output=True)
    (data/'state.json').write_text(json.dumps({'operation_generation':7,'command_records':{'old':{'generation':41,'status':'terminal'}},'last_diff':'obsolete'}))
    (data/'direct-auth').mkdir();(data/'direct-auth/keep').write_bytes(b'keep direct auth')
    options={'repo_url':str(remote),'repo_branch':'main','repo_path':'ha-config','git_ssh_key':'MANUAL_FIXTURE','max_apply_deletions':4}
    (data/'options.json').write_text(json.dumps(options))
    home=tmp_path/'home';home.mkdir();ssh=home/'.ssh';ssh.mkdir(mode=0o700);(ssh/'known_hosts').write_bytes(b'available old fixture trust\n')
    ctx=AppContext(data_dir=data,config_dir=root/'homeassistant',addon_configs_dir=root/'addon_configs',native_workflow=w,startup_ssh_path=ssh,startup_mount_inventory=lambda:[])
    ctx.get_installed_addons=lambda:[];ctx.list_releases=lambda:[]
    version=['3.0.0'];ctx.addon_version=lambda:version[0];ctx.log=lambda message:None;ctx.log_state_summary=lambda message:None
    return ctx,w,root,source,remote,version


def main_without_listener(ctx):
    listener=mock.Mock()
    with mock.patch.object(server,'ThreadingHTTPServer',return_value=listener):server.main(ctx)
    listener.serve_forever.assert_called_once()


def test_early_actual_2_6_main_never_cleans_legacy_private_state(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;version[0]='2.6.4'
    before=fingerprint(ctx.data_dir/'ha-config');old=ctx.state_path.read_bytes()
    with mock.patch.object(ctx,'repair_startup_state') as repair:main_without_listener(ctx)
    repair.assert_called_once()
    assert fingerprint(ctx.data_dir/'ha-config')==before and ctx.state_path.read_bytes()==old
    assert not (ctx.data_dir/'native-transition.json').exists()
    assert (ctx.data_dir/'work').is_dir() and (ctx.data_dir/'releases').is_dir()


def test_early_actual_3_main_preserves_auth_fresh_fetch_and_live_then_restart(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    pair=[(ctx.data_dir/'work'/name).read_bytes() for name in ('generated_deploy_key','generated_deploy_key.pub')]
    before=fingerprint(root);options=ctx.options_path.read_bytes();direct=fingerprint(ctx.data_dir/'direct-auth');refs=git(remote,'show-ref')
    main_without_listener(ctx)
    assert fingerprint(root)==before and git(remote,'show-ref')==refs
    assert ctx.options_path.read_bytes()==options and fingerprint(ctx.data_dir/'direct-auth')==direct
    assert [p.read_bytes() for p in (ctx.generated_deploy_key_path,ctx.generated_deploy_key_pub_path)]==pair
    assert ctx.startup_ssh_path.is_symlink() and os.readlink(ctx.startup_ssh_path)==str(ctx.ssh_dir)
    assert (ctx.ssh_dir/'known_hosts').read_bytes()==b'available old fixture trust\n'
    assert all(not (ctx.data_dir/name).exists() for name in ('work','releases','ha-config','diff-artifacts'))
    assert w._prepared()['source']==git(remote,'rev-parse','main').strip().decode()
    assert not (w.data/'selection.json').exists() and not w.scope.load().include
    assert ctx.read_state()['operation_generation']>41 and not ctx.read_state()['command_records']
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='complete'
    w.confirm({'include':['homeassistant'],'exclude':[]});selection=(w.data/'selection.json').read_bytes()
    w.git._raw(('update-ref','refs/ha-ops/native-apply/owned-fixture',w._prepared()['source']))
    link_inode=ctx.startup_ssh_path.lstat().st_ino
    with mock.patch.object(w,'prepare',side_effect=AssertionError('complete restart must not fetch')):main_without_listener(ctx)
    assert (w.data/'selection.json').read_bytes()==selection and ctx.startup_ssh_path.lstat().st_ino==link_inode
    assert w.git._raw(('show-ref','--verify','refs/ha-ops/native-apply/owned-fixture'))
    assert fingerprint(root)==before


@pytest.mark.parametrize('phase',['auth_preserved','legacy_cleaned'])
def test_early_actual_main_failure_and_restart_preserves_auth_and_resumes(transition_fixture,phase):
    ctx,w,root,source,remote,version=transition_fixture
    before=fingerprint(root)
    def fail(value):
        if value==phase:raise RuntimeError('injected startup boundary')
    ctx.startup_checkpoint=fail
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert ctx.generated_deploy_key_path.is_file() and ctx.startup_ssh_path.is_symlink()
    if phase=='legacy_cleaned':
        (ctx.data_dir/'work').mkdir();(ctx.data_dir/'work/new-user-sentinel').write_bytes(b'preserve after cleanup')
    ctx.startup_checkpoint=lambda value:None;main_without_listener(ctx)
    if phase=='legacy_cleaned':assert (ctx.data_dir/'work/new-user-sentinel').read_bytes()==b'preserve after cleanup'
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='complete' and fingerprint(root)==before


def test_ssh_directory_link_missing_correct_and_collision_no_loss(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    preserve_auth(ctx);identity=ctx.startup_ssh_path.lstat().st_ino
    preserve_auth(ctx);assert ctx.startup_ssh_path.lstat().st_ino==identity
    ctx.startup_ssh_path.unlink();preserve_auth(ctx);assert ctx.startup_ssh_path.is_symlink()
    assert (ctx.ssh_dir/'known_hosts').stat().st_mode&0o777==0o600
    assert ctx.ssh_dir.stat().st_mode&0o777==0o700


@pytest.mark.parametrize('damage',['different_link','hardlink','nested','conflict','partial_key','unsafe_file','auth_link'])
def test_ssh_unsupported_or_conflicting_input_refuses_before_cleanup(transition_fixture,damage):
    ctx,w,root,source,remote,version=transition_fixture
    trust=ctx.startup_ssh_path/'known_hosts';outside=ctx.startup_ssh_path.parent/'outside';outside.mkdir()
    if damage=='different_link':
        trust.unlink();ctx.startup_ssh_path.rmdir();ctx.startup_ssh_path.symlink_to(outside)
    elif damage=='hardlink':os.link(trust,outside/'linked')
    elif damage=='nested':(ctx.startup_ssh_path/'nested').mkdir()
    elif damage=='conflict':
        ctx.ssh_dir.mkdir(parents=True,mode=0o700);(ctx.ssh_dir/'known_hosts').write_bytes(b'conflicting trust')
    elif damage=='partial_key':(ctx.data_dir/'work/generated_deploy_key.pub').unlink()
    elif damage=='unsafe_file':trust.chmod(0o666)
    else:
        ctx.auth_dir.symlink_to(outside)
    before=fingerprint(ctx.data_dir/'ha-config')
    with pytest.raises(TransitionFailure):startup(ctx)
    assert fingerprint(ctx.data_dir/'ha-config')==before and (ctx.data_dir/'work').exists()
    assert not (ctx.data_dir/'native-transition.json').exists()


def test_ssh_quarantine_removed_before_marker_unlink_is_resumable(transition_fixture):
    import native_transition
    ctx,w,root,source,remote,version=transition_fixture
    unlink=Path.unlink;failed=[]
    def crash(path,*args,**kwargs):
        if path==ctx.auth_dir/'ssh-import.json' and not failed:failed.append(True);raise OSError('interrupt marker retirement')
        return unlink(path,*args,**kwargs)
    with mock.patch.object(Path,'unlink',crash):
        with pytest.raises(OSError):preserve_auth(ctx)
    assert failed and ctx.startup_ssh_path.is_symlink() and not ctx.startup_ssh_path.with_name('.ssh.ha-ops-import').exists()
    preserve_auth(ctx)
    assert not (ctx.auth_dir/'ssh-import.json').exists() and (ctx.ssh_dir/'known_hosts').read_bytes()==b'available old fixture trust\n'


@pytest.mark.parametrize('repo',['.','../outside','auth','auth/nested','options.json','direct-auth','native','work','/outside'])
def test_transition_rejects_reserved_or_outside_repository_roots(transition_fixture,repo):
    ctx,w,root,source,remote,version=transition_fixture
    options=ctx.load_options();options['repo_path']=repo;ctx.options_path.write_text(json.dumps(options))
    before=fingerprint(ctx.data_dir/'ha-config')
    with pytest.raises(TransitionFailure):startup(ctx)
    assert fingerprint(ctx.data_dir/'ha-config')==before


@pytest.mark.parametrize('mount',['work','work/nested','ha-config/.git'])
def test_transition_refuses_mounted_root_or_descendant_even_same_device(transition_fixture,mount):
    ctx,w,root,source,remote,version=transition_fixture
    ctx.startup_mount_inventory=lambda:[ctx.data_dir/mount]
    before=fingerprint(ctx.data_dir/'ha-config')
    with pytest.raises(TransitionFailure):startup(ctx)
    assert fingerprint(ctx.data_dir/'ha-config')==before and (ctx.data_dir/'work').is_dir()


def test_cleanup_internal_symlink_is_unlinked_without_following_unknown_sibling(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    sibling=ctx.data_dir/'unknown';sibling.mkdir();(sibling/'keep').write_bytes(b'keep unknown')
    (ctx.data_dir/'work/internal-link').symlink_to(sibling)
    startup(ctx)
    assert (sibling/'keep').read_bytes()==b'keep unknown'


@pytest.mark.parametrize('generation',[True,-1,'7',2**53-2])
def test_generation_corruption_or_overflow_refuses_before_cleanup(transition_fixture,generation):
    ctx,w,root,source,remote,version=transition_fixture
    ctx.state_path.write_text(json.dumps({'operation_generation':generation}))
    with pytest.raises(TransitionFailure):startup(ctx)
    assert (ctx.data_dir/'ha-config/.git').is_dir()


@pytest.mark.parametrize('phase',['planned','legacy_cleaned','source_prepared','complete'])
def test_every_durable_phase_can_resume_without_repeating_cleaned_roots(transition_fixture,phase):
    ctx,w,root,source,remote,version=transition_fixture;failed=[]
    def interrupt(value):
        if value==phase and not failed:failed.append(True);raise RuntimeError('durable phase interruption')
    ctx.startup_checkpoint=interrupt
    with pytest.raises(TransitionFailure):startup(ctx)
    ctx.startup_checkpoint=lambda value:None;startup(ctx)
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='complete'
    assert not (w.data/'selection.json').exists()


def test_prepare_after_fetch_configuration_change_is_fenced_and_resumes(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    fetch=w.git.fetch_branch;changed=[]
    def waited(*args,**kwargs):
        result=fetch(*args,**kwargs)
        if not changed:
            changed.append(True);options=ctx.load_options();options['max_apply_deletions']=6;ctx.options_path.write_text(json.dumps(options))
        return result
    before=fingerprint(root)
    with mock.patch.object(w.git,'fetch_branch',waited):
        with pytest.raises(TransitionFailure):startup(ctx)
    assert not (w.git.git_dir/'index').exists() and not w.prepared_path.exists()
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='legacy_cleaned'
    startup(ctx);assert fingerprint(root)==before


def test_interrupted_index_publication_resumes_only_transition_owned_repository(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    replace=os.replace;failed=[]
    def interrupt(src,dst,*args,**kwargs):
        if dst==w.prepared_path and not failed:failed.append(True);raise OSError('prepared publication failure')
        return replace(src,dst,*args,**kwargs)
    with mock.patch('native_workflow.os.replace',interrupt):
        with pytest.raises(TransitionFailure):startup(ctx)
    assert (w.git.git_dir/'index').exists() and not w.prepared_path.exists()
    startup(ctx);assert w._prepared()['source']==git(remote,'rev-parse','main').strip().decode()


def test_generation_barrier_rejects_old_native_and_adjacent_claims(transition_fixture):
    import uuid
    import web
    ctx,w,root,source,remote,version=transition_fixture;startup(ctx)
    for command in ('native_confirm_selection','native_prepare','native_save','native_apply','apply','generate_key'):
        result=web.dispatch_command(ctx,command,{'command':command,'command_id':str(uuid.uuid4()),'generation':41,'payload':{'include':['homeassistant'],'exclude':[]} if command=='native_confirm_selection' else {}})
        assert not result['ok'],command
    assert not (w.data/'selection.json').exists()
    result=web.dispatch_command(ctx,'native_confirm_selection',{'command':'native_confirm_selection','command_id':str(uuid.uuid4()),'generation':ctx.read_state()['operation_generation'],'payload':{'include':['homeassistant'],'exclude':[]}})
    assert result['ok'],result


def test_source_prepared_route_change_reprepares_without_private_cleanup(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;failed=[]
    def stop(phase):
        if phase=='source_prepared' and not failed:failed.append(True);raise RuntimeError('stop before complete')
    ctx.startup_checkpoint=stop
    with pytest.raises(TransitionFailure):startup(ctx)
    (ctx.data_dir/'work').mkdir();(ctx.data_dir/'work/new').write_text('keep new')
    git(source,'branch','second')
    git(source,'push',str(remote),'second')
    options=ctx.load_options();options['repo_branch']='second';ctx.options_path.write_text(json.dumps(options))
    ctx.startup_checkpoint=lambda phase:None;startup(ctx)
    assert w._prepared()['branch']=='second' and (ctx.data_dir/'work/new').read_text()=='keep new'


def test_unknown_native_storage_after_cleanup_is_not_adopted(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;failed=[]
    def stop(phase):
        if phase=='legacy_cleaned' and not failed:failed.append(True);raise RuntimeError('stop before native init')
    ctx.startup_checkpoint=stop
    with pytest.raises(TransitionFailure):startup(ctx)
    w.data.mkdir();(w.data/'selection.json').write_text('unknown')
    ctx.startup_checkpoint=lambda phase:None
    with pytest.raises(TransitionFailure):startup(ctx)
    assert (w.data/'selection.json').read_text()=='unknown'


def test_partial_private_rmtree_resumes_same_recorded_identity(transition_fixture):
    import native_transition
    ctx,w,root,source,remote,version=transition_fixture;remove=native_transition.shutil.rmtree;failed=[]
    def partial(path,*args,**kwargs):
        if Path(path)==ctx.data_dir/'releases' and not failed:
            failed.append(True);(Path(path)/'temporary').write_bytes(b'partial');(Path(path)/'temporary').unlink();raise OSError('partial cleanup')
        return remove(path,*args,**kwargs)
    with mock.patch.object(native_transition.shutil,'rmtree',partial):
        with pytest.raises(TransitionFailure):startup(ctx)
    startup(ctx);assert not ctx.releases_dir.exists()


def test_replaced_planned_cleanup_root_is_preserved(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;failed=[]
    def stop(phase):
        if phase=='planned' and not failed:failed.append(True);raise RuntimeError('hold durable plan')
    ctx.startup_checkpoint=stop
    with pytest.raises(TransitionFailure):startup(ctx)
    # The first planned checkpoint follows work removal; releases remains planned.
    old=ctx.releases_dir.with_name('preserved-original-releases');ctx.releases_dir.rename(old);ctx.releases_dir.mkdir();(ctx.releases_dir/'keep').write_bytes(b'unknown replacement')
    ctx.startup_checkpoint=lambda phase:None
    with pytest.raises(TransitionFailure):startup(ctx)
    assert (ctx.releases_dir/'keep').read_bytes()==b'unknown replacement'


def test_tampered_or_unknown_journal_roots_are_never_deleted(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;failed=[]
    def stop(phase):
        if phase=='planned' and not failed:failed.append(True);raise RuntimeError('hold plan')
    ctx.startup_checkpoint=stop
    with pytest.raises(TransitionFailure):startup(ctx)
    unknown=ctx.data_dir/'unknown';unknown.mkdir();(unknown/'keep').write_bytes(b'preserve')
    path=ctx.data_dir/'native-transition.json';record=json.loads(path.read_text());s=unknown.stat();record['roots'].append({'path':'unknown','identity':[s.st_dev,s.st_ino,'directory']});path.write_text(json.dumps(record))
    ctx.startup_checkpoint=lambda phase:None
    with pytest.raises(TransitionFailure):startup(ctx)
    assert (unknown/'keep').read_bytes()==b'preserve'


def test_missing_old_container_trust_is_reported_as_unavailable(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    (ctx.startup_ssh_path/'known_hosts').unlink();ctx.startup_ssh_path.rmdir()
    result=preserve_auth(ctx)
    assert result['trust']=='pre-upgrade trust source unavailable' and not (ctx.ssh_dir/'known_hosts').exists()


def test_run_script_executes_server_without_legacy_directory_creation():
    script=(Path(__file__).parents[1]/'run.sh').read_text()
    assert 'exec python3 /app/server.py' in script
    assert '/data/work' not in script and '/data/releases' not in script


def post_handler(ctx,name,payload,generation=None):
    import io
    import uuid
    from email.message import Message
    import web
    handler=web.create_handler(ctx);request=handler.__new__(handler)
    body=json.dumps({'command':name,'command_id':str(uuid.uuid4()),'generation':ctx.read_state()['operation_generation'] if generation is None else generation,'payload':payload}).encode()
    request.path='/'+name.replace('_','-');request.rfile=io.BytesIO(body);request.wfile=io.BytesIO();request.headers=Message()
    request.headers['Content-Type']='application/json';request.headers['Content-Length']=str(len(body));codes=[]
    request.send_response=lambda code:codes.append(code);request.send_header=lambda *args:None;request.end_headers=lambda:None
    request.do_POST();return codes[-1],json.loads(request.wfile.getvalue())


@pytest.mark.parametrize('missing',['route','key','fetch_refusal'])
def test_actual_main_local_complete_source_unready_serves_key_and_explicit_refresh(transition_fixture,missing):
    from native_auth import NativeAuth
    ctx,w,root,source,remote,version=transition_fixture
    options=ctx.load_options();options['git_ssh_key']=''
    if missing=='route':w.local_remote=None;options['repo_url']=''
    elif missing=='key':
        for name in ('generated_deploy_key','generated_deploy_key.pub'):(ctx.data_dir/'work'/name).unlink()
        w.local_remote=None;options['repo_url']='git@example.invalid:owner/repository.git'
        w.auth=NativeAuth(ctx.auth_dir,ctx.generated_deploy_key_path,ctx.generated_deploy_key_pub_path)
    else:options['repo_branch']='missing-branch'
    ctx.options_path.write_text(json.dumps(options));before=fingerprint(root)
    main_without_listener(ctx)
    marker=json.loads((ctx.data_dir/'native-transition.json').read_text())
    assert marker['phase']=='complete' and marker['source_status']=='setup_needed'
    assert not w._prepared() and not w.snapshot(ctx.load_options())['prepared']
    status,result=post_handler(ctx,'native_confirm_selection',{'include':['homeassistant'],'exclude':[]},41)
    assert status==409 and not result['ok']
    for name,payload in (('native_preview',{}),('native_review_apply',{'selected':['homeassistant/configuration.yaml']}),('native_history',{})):
        status,result=post_handler(ctx,name,payload);assert status==409 and not result['ok']
    if missing=='key':
        status,result=post_handler(ctx,'generate_key',{});assert status==200 and result['ok'],result
        assert ctx.generated_deploy_key_path.is_file() and not ctx.work_dir.exists()
    with mock.patch.object(w,'prepare',side_effect=AssertionError('setup restart must not fetch')):main_without_listener(ctx)
    w.local_remote=str(remote);options=ctx.load_options();options.update(repo_url=str(remote),repo_branch='main');ctx.options_path.write_text(json.dumps(options))
    status,result=post_handler(ctx,'native_prepare',{});assert status==200 and result['ok'],result
    assert w.snapshot(ctx.load_options())['prepared']
    assert not (w.data/'selection.json').exists() and fingerprint(root)==before
    with mock.patch.object(w,'prepare',side_effect=AssertionError('post-Refresh restart must not fetch')):main_without_listener(ctx)
    assert w._prepared() is not None


@pytest.mark.parametrize('damage',['unknown_index','unknown_lock','unsafe_metadata','unreaped_worker'])
def test_source_failure_setup_downgrade_refuses_unknown_or_unsettled_effects(transition_fixture,damage):
    from native_git import GitFailure,SourceUnavailable
    ctx,w,root,source,remote,version=transition_fixture
    def failed(*args,**kwargs):
        if damage=='unknown_index':(w.git.git_dir/'index').write_bytes(b'unknown index')
        elif damage=='unknown_lock':(w.git.git_dir/'index.lock').write_bytes(b'unknown lock')
        elif damage=='unsafe_metadata':(w.git.git_dir/'objects/info/alternates').write_text('/unknown')
        else:
            error=GitFailure('owned worker cleanup uncertain',returncode=128);error.cleanup_unverified=True;raise error
        raise SourceUnavailable('known source refused')
    with mock.patch.object(w.git,'fetch_branch',failed):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='legacy_cleaned'


def test_completed_native_startup_preserves_new_recovery_and_skips_legacy_repair(transition_fixture):
    import uuid
    ctx,w,root,source,remote,version=transition_fixture;main_without_listener(ctx)
    owner=str(uuid.uuid4());generation=ctx.read_state()['operation_generation']
    ctx.claim_command(owner,'native_apply',generation,{})
    ctx.operation_store.update_native_apply_operation(owner,generation,{'operation_id':owner,'phase':'before_live_write'},generation)
    before=fingerprint(w.data)
    with mock.patch.object(ctx,'repair_startup_state',side_effect=AssertionError('legacy repair')):
        with mock.patch.object(w,'prepare',side_effect=AssertionError('startup fetch')):main_without_listener(ctx)
    assert ctx.read_state()['active_operation']['command_id']==owner
    assert ctx.read_state()['active_operation']['phase']=='recovery_required' and fingerprint(w.data)==before


def test_generated_key_management_uses_canonical_private_storage_and_manual_precedence(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;startup(ctx)
    assert ctx.generated_deploy_key_path.parent==ctx.data_dir/'auth/ssh'
    assert ctx.git_auth_mode(ctx.load_options())=='manual'
    public=ctx.generate_deploy_key()
    assert public.startswith('ssh-ed25519 ') and ctx.load_generated_public_key()==public
    assert ctx.generated_deploy_key_path.stat().st_mode&0o777==0o600
    assert not ctx.work_dir.exists() and not list(ctx.ssh_dir.glob('*.new*'))
    assert 'MANUAL_FIXTURE' not in (ctx.data_dir/'native-transition.json').read_text()


def test_after_cleanup_new_work_pair_cannot_replace_persistent_identity(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;startup(ctx)
    before=ctx.generated_deploy_key_path.read_bytes()
    ctx.work_dir.mkdir()
    for name in ('generated_deploy_key','generated_deploy_key.pub'):(ctx.work_dir/name).write_bytes(b'new unknown post-transition pair')
    startup(ctx)
    assert ctx.generated_deploy_key_path.read_bytes()==before
    assert (ctx.work_dir/'generated_deploy_key').read_bytes()==b'new unknown post-transition pair'


def test_auth_change_at_last_mount_wait_prevents_any_private_deletion(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;changed=[]
    def mounts():
        if (ctx.data_dir/'native-transition.json').exists() and not changed:
            changed.append(True);ctx.generated_deploy_key_path.write_bytes(b'unknown changed identity')
        return []
    ctx.startup_mount_inventory=mounts
    with pytest.raises(TransitionFailure):startup(ctx)
    assert changed and ctx.work_dir.is_dir() and (ctx.data_dir/'ha-config').is_dir()


def test_journal_publication_guard_runs_after_fsync_before_destructive_phase(transition_fixture):
    import native_transition
    ctx,w,root,source,remote,version=transition_fixture;sync=native_transition.os.fsync;changed=[]
    def waited(fd):
        result=sync(fd)
        # A durable plan exists before the first per-root completion journal.
        if (ctx.data_dir/'native-transition.json').exists() and not ctx.work_dir.exists() and not changed:
            changed.append(True);options=ctx.load_options();options['max_apply_deletions']=9;ctx.options_path.write_text(json.dumps(options))
        return result
    with mock.patch.object(native_transition.os,'fsync',waited):
        with pytest.raises(TransitionFailure):startup(ctx)
    assert changed and ctx.releases_dir.exists() and (ctx.data_dir/'ha-config').exists()


@pytest.mark.parametrize('version_text',['4.0.0','3.0','unknown','3.0.0-dev'])
def test_unknown_or_future_version_never_activates_cleanup(transition_fixture,version_text):
    ctx,w,root,source,remote,version=transition_fixture;version[0]=version_text
    with pytest.raises(TransitionFailure):startup(ctx)
    assert (ctx.data_dir/'ha-config/.git').is_dir() and ctx.work_dir.is_dir()


def test_barrier_includes_identified_old_state_sidecar_generations(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    (ctx.data_dir/'.state.json.tmp').write_text(json.dumps({'operation_generation':141,'command_records':{'accepted':{'generation':159}}}))
    startup(ctx)
    assert ctx.read_state()['operation_generation']>159 and not (ctx.data_dir/'.state.json.tmp').exists()


def test_stale_direct_claim_cannot_restore_selection_after_local_transition(transition_fixture):
    import uuid
    ctx,w,root,source,remote,version=transition_fixture;startup(ctx)
    for command in ('native_confirm_selection','native_prepare','native_apply','native_save'):
        with pytest.raises(RuntimeError):ctx.claim_command(str(uuid.uuid4()),command,41,{})
    assert not (w.data/'selection.json').exists()


def test_linux_mount_inventory_decodes_escaped_paths_without_device_heuristic(monkeypatch):
    from native_transition import linux_mounts
    row='20 1 0:1 / / rw - overlay overlay rw\n25 20 0:99 / /data/work/a\\040b rw - tmpfs tmpfs rw\n'
    monkeypatch.setattr(Path,'read_text',lambda path,*args,**kwargs:row)
    assert linux_mounts()==[Path('/'),Path('/data/work/a b')]


@pytest.mark.parametrize('protected',['options.json','direct-auth'])
def test_protected_root_symlink_cannot_be_indirectly_erased_by_cleanup(transition_fixture,protected):
    import shutil
    ctx,w,root,source,remote,version=transition_fixture
    path=ctx.data_dir/protected
    if path.is_dir():shutil.rmtree(path)
    else:path.unlink()
    if protected=='options.json':
        target=ctx.data_dir/'ha-config/protected-options';target.write_text(json.dumps({'repo_url':str(remote)}));path.symlink_to(target)
    else:path.symlink_to(ctx.data_dir/'work')
    with pytest.raises(TransitionFailure):startup(ctx)
    assert (ctx.data_dir/'ha-config/.git').is_dir() and ctx.work_dir.is_dir() and path.is_symlink()


@pytest.mark.parametrize('raw',['','\n','garbage','25 20 0:99 / /data/work rw - tmpfs tmpfs rw\n'])
def test_linux_mount_inventory_refuses_empty_missing_root_or_malformed_read(monkeypatch,raw):
    from native_transition import linux_mounts
    monkeypatch.setattr(Path,'read_text',lambda path,*args,**kwargs:raw)
    with pytest.raises(TransitionFailure):linux_mounts()


def test_remote_control_selection_and_old_native_history_never_become_startup_authority(transition_fixture):
    from native_git import GitFailure
    from native_scope import Selection
    ctx,w,root,source,remote,version=transition_fixture
    (source/'.ha-ops').mkdir();(source/'.ha-ops/selection.json').write_text(json.dumps({'version':1,'include':['homeassistant'],'exclude':[]}))
    git(source,'add','.');git(source,'commit','-m','Remote folder configuration remains history')
    git(source,'push',str(remote),'main')
    old_commit=git(ctx.data_dir/'ha-config','rev-parse','HEAD').strip().decode()
    w.git.initialize();w.git.fetch_branch(str(ctx.data_dir/'ha-config'),'main',transport='local-test')
    w.git._raw(('read-tree',old_commit));w.scope.confirm(Selection(['homeassistant'],[]))
    assert w.git._raw(('cat-file','-t',old_commit)).strip()==b'commit'
    before=fingerprint(root);refs=git(remote,'show-ref')
    main_without_listener(ctx)
    assert w._prepared()['source']==git(remote,'rev-parse','main').strip().decode()
    assert not (w.data/'selection.json').exists() and not w.scope.load().include
    with pytest.raises(GitFailure):w.git._raw(('cat-file','-e',old_commit))
    assert b'.ha-ops/selection.json' in w._tree(w._prepared()['source'])
    assert fingerprint(root)==before and git(remote,'show-ref')==refs


# Independent correction probes retained with their positive controls.
@pytest.mark.parametrize('raw',['[]','false','0','""','null'])
def test_corrupt_falsy_nonobject_old_state_is_rejected_before_cleanup(transition_fixture,raw):
 ctx,w,root,source,remote,version=transition_fixture
 ctx.state_path.write_text(raw);before=fingerprint(ctx.data_dir/'ha-config')
 with pytest.raises(TransitionFailure):startup(ctx)
 assert fingerprint(ctx.data_dir/'ha-config')==before and ctx.work_dir.exists()

@pytest.mark.parametrize('relative',['objects/pack/tmp_pack_UNKNOWN','objects/tmp_obj_UNKNOWN','objects/pack/tmp_idx_UNKNOWN','objects/pack/.tmp-unknown.pack','objects/info/commit-graphs/tmp_graph_UNKNOWN','objects/tmp_objdir-incoming-UNKNOWN/partial','objects/incoming-UNKNOWN/partial','tmp_transport_UNKNOWN','objects/pack/pack-unknown.pack.tmp'])
def test_known_fetch_refusal_with_unknown_git_temp_keeps_startup_fenced(transition_fixture,relative):
 ctx,w,root,source,remote,version=transition_fixture
 def failed(*args,**kwargs):
  p=w.git.git_dir/relative;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b'uncertain temporary object')
  from native_git import SourceUnavailable
  raise SourceUnavailable('known reaped fetch refusal')
 with mock.patch.object(w.git,'fetch_branch',failed):
  with pytest.raises(TransitionFailure):main_without_listener(ctx)
 assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='legacy_cleaned'


@pytest.mark.parametrize('raw',['[]','false','0','""','null'])
def test_null_ssh_handoff_marker_is_corrupt_not_absent(transition_fixture,raw):
 ctx,w,root,source,remote,version=transition_fixture
 ctx.auth_dir.mkdir(mode=0o700);marker=ctx.auth_dir/'ssh-import.json';marker.write_text(raw);marker.chmod(0o600)
 with pytest.raises(TransitionFailure):preserve_auth(ctx)
 assert marker.read_text()==raw and not ctx.startup_ssh_path.is_symlink()

@pytest.mark.parametrize('relative,mount_relative',[('shared/ha-config','shared'),('shared/nested/ha-config','shared/nested')])
def test_cleanup_refuses_repository_beneath_mounted_private_ancestor(transition_fixture,relative,mount_relative):
 ctx,w,root,source,remote,version=transition_fixture
 old=ctx.data_dir/'ha-config';target=ctx.data_dir/relative;target.parent.mkdir(parents=True);old.rename(target)
 options=ctx.load_options();options['repo_path']=relative;ctx.options_path.write_text(json.dumps(options))
 ctx.startup_mount_inventory=lambda:[ctx.data_dir,ctx.data_dir/mount_relative]
 before=fingerprint(target)
 with pytest.raises(TransitionFailure):startup(ctx)
 assert fingerprint(target)==before


def test_null_transition_journal_refuses_without_replacing_it(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture
 marker=ctx.data_dir/'native-transition.json';marker.write_text('null');marker.chmod(0o600)
 before=fingerprint(ctx.data_dir/'ha-config')
 with pytest.raises(TransitionFailure):startup(ctx)
 assert marker.read_text()=='null' and fingerprint(ctx.data_dir/'ha-config')==before


def test_null_prepared_authority_refuses_at_completed_restart(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture;startup(ctx)
 w.prepared_path.write_text('null');before=fingerprint(w.data)
 with pytest.raises(TransitionFailure):startup(ctx)
 assert fingerprint(w.data)==before


@pytest.mark.parametrize('raw',['[]','false','0','""','null'])
def test_null_generation_sidecar_is_corrupt_not_absent(transition_fixture,raw):
 ctx,w,root,source,remote,version=transition_fixture
 (ctx.data_dir/'.state.json.tmp').write_text(raw)
 before=fingerprint(ctx.data_dir/'ha-config')
 with pytest.raises(TransitionFailure):startup(ctx)
 assert fingerprint(ctx.data_dir/'ha-config')==before


def test_corrupt_old_state_cannot_reuse_generation_or_serve_selection(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture
 ctx.state_path.write_text('[]')
 with mock.patch.object(server,'ThreadingHTTPServer') as listener:
  with pytest.raises(TransitionFailure):server.main(ctx)
 listener.assert_not_called()
 assert ctx.state_path.read_text()=='[]' and not (w.data/'selection.json').exists()
 assert ctx.work_dir.is_dir() and (ctx.data_dir/'ha-config/.git').is_dir()

@pytest.mark.parametrize('shape',['unknown_ssh_link','trust_conflict'])
def test_supported_auth_refusals_preserve_both_sources_and_legacy_state(transition_fixture,shape):
 ctx,w,root,source,remote,version=transition_fixture
 outside=ctx.startup_ssh_path.parent/'unknown';outside.mkdir();(outside/'keep').write_bytes(b'outside untouched')
 if shape=='unknown_ssh_link':
  (ctx.startup_ssh_path/'known_hosts').unlink();ctx.startup_ssh_path.rmdir();ctx.startup_ssh_path.symlink_to(outside)
 else:
  ctx.ssh_dir.mkdir(parents=True,mode=0o700);(ctx.ssh_dir/'known_hosts').write_bytes(b'conflicting canonical trust')
 before=fingerprint(ctx.data_dir/'ha-config');outside_before=fingerprint(outside)
 with pytest.raises(TransitionFailure):startup(ctx)
 assert fingerprint(ctx.data_dir/'ha-config')==before and fingerprint(outside)==outside_before
 assert ctx.work_dir.exists() and not (ctx.data_dir/'native-transition.json').exists()
 if shape=='trust_conflict':
  assert (ctx.startup_ssh_path/'known_hosts').read_bytes()==b'available old fixture trust\n'
  assert (ctx.ssh_dir/'known_hosts').read_bytes()==b'conflicting canonical trust'


def test_mounted_descendant_discovered_after_journal_wait_blocks_delete(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture
 def inventory():
  return [ctx.data_dir/'work/nested'] if (ctx.data_dir/'native-transition.json').exists() else []
 ctx.startup_mount_inventory=inventory;before=fingerprint(ctx.data_dir/'ha-config')
 with pytest.raises(TransitionFailure):startup(ctx)
 assert ctx.work_dir.exists() and fingerprint(ctx.data_dir/'ha-config')==before


def test_setup_unprepared_keeps_stale_native_commands_fenced(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture
 options=ctx.load_options();options['repo_url']='';ctx.options_path.write_text(json.dumps(options));w.local_remote=None
 before=fingerprint(root);startup(ctx)
 assert w._prepared() is None and json.loads((ctx.data_dir/'native-transition.json').read_text())['source_status']=='setup_needed'
 for name,payload in [('native_confirm_selection',{'include':['homeassistant'],'exclude':[]}),('native_prepare',{}),('native_review_restore',{'commit':'0'*40,'selected':['homeassistant/configuration.yaml']})]:
  status,result=post_handler(ctx,name,payload,generation=41);assert status==409 and not result['ok'],result
 assert not (w.data/'selection.json').exists() and fingerprint(root)==before


def test_legitimate_data_backing_mount_allows_private_nested_cleanup(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    old=ctx.data_dir/'ha-config';target=ctx.data_dir/'private/nested/ha-config';target.parent.mkdir(parents=True);old.rename(target)
    options=ctx.load_options();options['repo_path']='private/nested/ha-config';ctx.options_path.write_text(json.dumps(options))
    ctx.startup_mount_inventory=lambda:[Path('/'),ctx.data_dir]
    before=fingerprint(root);startup(ctx)
    assert not target.exists() and fingerprint(root)==before


def test_reaped_refusal_allows_settled_objects_and_tmp_named_remote_branch(transition_fixture):
    from native_git import SourceUnavailable
    ctx,w,root,source,remote,version=transition_fixture
    git(source,'branch','tmp_branch');git(source,'push',str(remote),'tmp_branch')
    options=ctx.load_options();options['repo_branch']='tmp_branch';ctx.options_path.write_text(json.dumps(options))
    fetch=w.git.fetch_branch
    def refused_after_settled_objects(*args,**kwargs):
        fetch(*args,**kwargs)
        raise SourceUnavailable('known reaped source refusal after settled transfer')
    with mock.patch.object(w.git,'fetch_branch',refused_after_settled_objects):main_without_listener(ctx)
    record=json.loads((ctx.data_dir/'native-transition.json').read_text())
    assert record['phase']=='complete' and record['source_status']=='setup_needed'
    assert w.git.remote_commit('tmp_branch') and not w._prepared()


# Whole-class correction: settlement is independent of fetch outcome.
def test_source_temp_refusal_stays_fatal_on_next_startup(transition_fixture):
 from native_git import SourceUnavailable
 ctx,w,root,source,remote,version=transition_fixture
 temporary=w.git.git_dir/'objects/pack/tmp_pack_UNKNOWN_RESTART'
 def failed(*args,**kwargs):
  temporary.parent.mkdir(parents=True,exist_ok=True);temporary.write_bytes(b'unknown unsettled pack')
  raise SourceUnavailable('known reaped source refusal')
 with mock.patch.object(w.git,'fetch_branch',failed):
  with pytest.raises(TransitionFailure):startup(ctx)
 assert temporary.read_bytes()==b'unknown unsettled pack'
 with pytest.raises(TransitionFailure):main_without_listener(ctx)
 assert temporary.exists() and json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']!='complete'


def test_successful_fetch_does_not_settle_an_unknown_temporary_pack(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture;fetch=w.git.fetch_branch
 temporary=w.git.git_dir/'objects/pack/tmp_pack_UNKNOWN_SUCCESS'
 def waited(*args,**kwargs):
  result=fetch(*args,**kwargs);temporary.write_bytes(b'unknown unsettled pack');return result
 with mock.patch.object(w.git,'fetch_branch',waited):
  with pytest.raises(TransitionFailure):main_without_listener(ctx)
 assert temporary.exists() and json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']!='complete'




def test_unsettled_git_resource_blocks_source_prepared_resume(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;stopped=[]
    def stop(phase):
        if phase=='source_prepared' and not stopped:stopped.append(True);raise RuntimeError('stop after source prepared')
    ctx.startup_checkpoint=stop
    with pytest.raises(TransitionFailure):startup(ctx)
    temporary=w.git.git_dir/'objects/tmp_obj_UNKNOWN_PREPARED';temporary.write_bytes(b'unknown retained object')
    ctx.startup_checkpoint=lambda phase:None
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert temporary.read_bytes()==b'unknown retained object'
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='source_prepared'


def test_git_temporary_after_source_prepared_checkpoint_stays_fenced_on_resume(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    temporary=w.git.git_dir/'objects/pack/tmp_pack_UNKNOWN_PHASE'
    def leave_unknown(phase):
        if phase=='source_prepared':temporary.write_bytes(b'unknown phase output')
    ctx.startup_checkpoint=leave_unknown
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    ctx.startup_checkpoint=lambda phase:None
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert temporary.exists() and json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='source_prepared'


def test_git_temporary_during_complete_publication_wait_blocks_commit(transition_fixture):
    import native_transition
    ctx,w,root,source,remote,version=transition_fixture
    sync=native_transition.os.fsync;publish=native_transition._publish;armed=[];created=[]
    temporary=w.git.git_dir/'objects/pack/tmp_pack_UNKNOWN_PUBLICATION'
    def publishing(path,raw,*args,**kwargs):
        complete=Path(path)==ctx.data_dir/'native-transition.json' and json.loads(raw)['phase']=='complete'
        if complete:armed.append(True)
        try:return publish(path,raw,*args,**kwargs)
        finally:
            if complete:armed.pop()
    def after_wait(fd):
        result=sync(fd)
        if armed and not created:
            created.append(True);temporary.write_bytes(b'unknown before complete publication')
        return result
    with mock.patch.object(native_transition,'_publish',publishing),mock.patch.object(native_transition.os,'fsync',after_wait):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert created and temporary.exists()
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='source_prepared'
    with pytest.raises(TransitionFailure):main_without_listener(ctx)


def test_explicitly_inspected_temp_removal_allows_transition_to_resume(transition_fixture):
    from native_git import SourceUnavailable
    ctx,w,root,source,remote,version=transition_fixture
    temporary=w.git.git_dir/'objects/tmp_obj_OWNED_TEST'
    def refused(*args,**kwargs):
        temporary.write_bytes(b'unknown retained output');raise SourceUnavailable('known reaped refusal')
    with mock.patch.object(w.git,'fetch_branch',refused):
        with pytest.raises(TransitionFailure):startup(ctx)
    assert temporary.read_bytes()==b'unknown retained output'
    # Test operator removes only its exact injected fixture resource. Production
    # transition never adopts or automatically removes unknown Git temporaries.
    temporary.unlink();main_without_listener(ctx)
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='complete' and w._prepared()


def test_completed_ordinary_restart_preserves_user_private_git_resources(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;startup(ctx)
    temporary=w.git.git_dir/'objects/pack/tmp_pack_POST_TRANSITION';temporary.write_bytes(b'preserve completed product state')
    with mock.patch.object(w,'prepare',side_effect=AssertionError('ordinary restart fetch')):main_without_listener(ctx)
    assert temporary.read_bytes()==b'preserve completed product state'


def test_git_temporary_during_prepared_publication_wait_blocks_prepared_file(transition_fixture):
    import native_transition
    ctx,w,root,source,remote,version=transition_fixture
    sync=native_transition.os.fsync;created=[];temporary=w.git.git_dir/'objects/tmp_obj_UNKNOWN_PREPARED_WRITE'
    def after_wait(fd):
        result=sync(fd)
        if (w.data/'prepared.tmp').exists() and not created:
            created.append(True);temporary.write_bytes(b'unknown before prepared publication')
        return result
    with mock.patch.object(native_transition.os,'fsync',after_wait):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert created and temporary.exists() and not w.prepared_path.exists() and not (w.data/'prepared.tmp').exists()
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='legacy_cleaned'
    with pytest.raises(TransitionFailure):main_without_listener(ctx)


# Semantic resource provenance: exact source index, not directory ownership.
def test_contract_unknown_new_valid_index_is_not_overwritten_on_retry(transition_fixture):
    from native_git import SourceUnavailable
    ctx,w,root,source,remote,version=transition_fixture
    fetch=w.git.fetch_branch
    def failed_after_unknown_staging(*args,**kwargs):
        source_oid=fetch(*args,**kwargs)
        w.git._raw(('read-tree',source_oid))
        blob=w.git._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=b'unknown new staged bytes\n').strip().decode()
        w.git._raw(('update-index','--add','--cacheinfo','100644',blob,'homeassistant/unreviewed-new.yaml'))
        raise SourceUnavailable('reaped refusal with unknown index state')
    with mock.patch.object(w.git,'fetch_branch',failed_after_unknown_staging):
        with pytest.raises(TransitionFailure):startup(ctx)
    before=w._index();live=fingerprint(root)
    assert b'homeassistant/unreviewed-new.yaml' in before
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert w._index()==before and fingerprint(root)==live


def test_contract_metadata_wait_authority_change_cannot_publish_source(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture
    validate=w.git._validate_metadata;changed=[]
    def waited(*args,**kwargs):
        result=validate(*args,**kwargs)
        journal=ctx.data_dir/'native-transition.json'
        if journal.exists() and json.loads(journal.read_text()).get('repository_identity') and not changed:
            changed.append(True);options=ctx.load_options();options['max_apply_deletions']=17
            ctx.options_path.write_text(json.dumps(options))
        return result
    with mock.patch.object(w.git,'_validate_metadata',waited):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert changed and not w.prepared_path.exists()
    startup(ctx)
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='complete'


def test_successful_fetch_cannot_overwrite_new_unknown_index(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;fetch=w.git.fetch_branch;captured=[]
    def staged(*args,**kwargs):
        oid=fetch(*args,**kwargs);w.git._raw(('read-tree',oid))
        blob=w.git._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=b'new unknown staging').strip().decode()
        w.git._raw(('update-index','--add','--cacheinfo','100644',blob,'homeassistant/unknown.yaml'));captured.append(w._index());return oid
    with mock.patch.object(w.git,'fetch_branch',staged):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert w._index()==captured[0] and not w.prepared_path.exists()


@pytest.mark.parametrize('damage',['skip_flag','assume_unchanged','changed_ref'])
def test_unprepared_index_semantic_mismatch_refuses_without_replacement(transition_fixture,damage):
    ctx,w,root,source,remote,version=transition_fixture;replace=os.replace;stopped=[]
    def stop(src,dst,*args,**kwargs):
        if dst==w.prepared_path and not stopped:stopped.append(True);raise OSError('known interrupted own preparation')
        return replace(src,dst,*args,**kwargs)
    with mock.patch('native_workflow.os.replace',stop):
        with pytest.raises(TransitionFailure):startup(ctx)
    if damage=='skip_flag':w.git._raw(('update-index','--skip-worktree','--','homeassistant/configuration.yaml'))
    elif damage=='assume_unchanged':w.git._raw(('update-index','--assume-unchanged','--','homeassistant/configuration.yaml'))
    else:
        (source/'homeassistant/configuration.yaml').write_text('new source identity\n');git(source,'add','.');git(source,'commit','-m','Changed source')
        git(source,'push',str(remote),'main');w.git.fetch_branch(str(remote),'main',transport='local-test')
    before=w._index();raw=(w.git.git_dir/'index').read_bytes()
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert w._index()==before and (w.git.git_dir/'index').read_bytes()==raw


def test_unknown_prepared_source_with_staging_does_not_become_a_trusted_baseline(transition_fixture):
    from native_git import SourceUnavailable
    ctx,w,root,source,remote,version=transition_fixture;fetch=w.git.fetch_branch
    def unknown(*args,**kwargs):
        oid=fetch(*args,**kwargs);w.git._raw(('read-tree',oid))
        blob=w.git._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=b'unknown staged').strip().decode()
        w.git._raw(('update-index','--add','--cacheinfo','100644',blob,'homeassistant/unknown-prepared.yaml'))
        tree=w.git._raw(('write-tree',)).strip().decode()
        commit=w.git._raw(('-c','user.name=Fixture','-c','user.email=f@invalid','commit-tree',tree,'-p',oid,'-m','Unknown staging')).strip().decode()
        w.prepared_path.write_text(json.dumps(dict(source=commit,branch='main',remote=str(remote),skip=[])))
        raise SourceUnavailable('known refusal with unknown prepared source')
    with mock.patch.object(w.git,'fetch_branch',unknown):
        with pytest.raises(TransitionFailure):startup(ctx)
    before=(w.git.git_dir/'index').read_bytes(),w.prepared_path.read_bytes()
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert before==((w.git.git_dir/'index').read_bytes(),w.prepared_path.read_bytes())


def test_prepared_without_index_is_not_reconstructed_as_owned_transition_work(transition_fixture):
    ctx,w,root,source,remote,version=transition_fixture;stopped=[]
    def stop(phase):
        if phase=='source_prepared' and not stopped:stopped.append(True);raise RuntimeError('hold prepared baseline')
    ctx.startup_checkpoint=stop
    with pytest.raises(TransitionFailure):startup(ctx)
    # Move back to the existing reprepare path through a supported route change.
    git(source,'branch','second');git(source,'push',str(remote),'second')
    options=ctx.load_options();options['repo_branch']='second';ctx.options_path.write_text(json.dumps(options))
    (w.git.git_dir/'index').unlink();before=w.prepared_path.read_bytes();ctx.startup_checkpoint=lambda phase:None
    with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert not (w.git.git_dir/'index').exists() and w.prepared_path.read_bytes()==before


def stage_unknown(w,name):
 blob=w.git._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=b'unknown index association').strip().decode()
 w.git._raw(('update-index','--add','--cacheinfo','100644',blob,name))
 return (w.git.git_dir/'index').read_bytes()

def test_late_metadata_wait_cannot_publish_complete_with_unknown_staging(transition_fixture):
 ctx,w,root,source,remote,version=transition_fixture;verify=w._verify_index;validate=w.git._validate_metadata;armed=[];changed=[]
 def verified(prepared):
  result=verify(prepared)
  journal=ctx.data_dir/'native-transition.json'
  if journal.exists() and json.loads(journal.read_text())['phase']=='source_prepared' and 'remote' in prepared:armed.append(True)
  return result
 def waited():
  result=validate()
  if armed and not changed:changed.append(stage_unknown(w,'homeassistant/late-unapproved-c3.yaml'))
  return result
 with mock.patch.object(w,'_verify_index',verified),mock.patch.object(w.git,'_validate_metadata',waited):
  with pytest.raises(TransitionFailure):main_without_listener(ctx)
 assert changed and (w.git.git_dir/'index').read_bytes()==changed[0]
 assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']!='complete'


def test_exact_interrupted_own_index_without_prepared_remains_resumable(transition_fixture):
 import native_workflow as nw
 ctx,w,root,source,remote,version=transition_fixture;replace=nw.os.replace;stopped=[];before=fingerprint(root)
 def interrupted(src,dst,*args,**kwargs):
  if Path(dst)==w.prepared_path and not stopped:stopped.append(True);raise OSError('owned interrupted prepared publication')
  return replace(src,dst,*args,**kwargs)
 with mock.patch.object(nw.os,'replace',interrupted):
  with pytest.raises(TransitionFailure):startup(ctx)
 assert stopped and not w.prepared_path.exists() and (w.git.git_dir/'index').exists()
 main_without_listener(ctx)
 assert w._prepared() and fingerprint(root)==before and json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='complete'


@pytest.mark.parametrize('change',['index','prepared','missing_index'])
def test_final_journal_publication_preserves_qualified_index_binding(transition_fixture,change):
    import native_transition as nt
    ctx,w,root,source,remote,version=transition_fixture;publish=nt._publish;sync=nt.os.fsync;armed=[];changed=[]
    def publishing(path,raw,*args,**kwargs):
        final=Path(path)==ctx.data_dir/'native-transition.json' and json.loads(raw)['phase']=='complete'
        if final:armed.append(True)
        try:return publish(path,raw,*args,**kwargs)
        finally:
            if final:armed.pop()
    def waited(fd):
        result=sync(fd)
        if armed and not changed:
            if change=='index':changed.append(stage_unknown(w,'homeassistant/final-unapproved-c4.yaml'))
            elif change=='prepared':w.prepared_path.write_text('null');changed.append(b'null')
            else:(w.git.git_dir/'index').unlink();changed.append(None)
        return result
    with mock.patch.object(nt,'_publish',publishing),mock.patch.object(nt.os,'fsync',waited):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert changed and json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='source_prepared'
    if change=='index':assert (w.git.git_dir/'index').read_bytes()==changed[0]
    elif change=='prepared':assert w.prepared_path.read_bytes()==b'null'
    else:assert not (w.git.git_dir/'index').exists()


def test_setup_absence_qualification_survives_last_metadata_wait(transition_fixture):
    import native_transition as nt
    ctx,w,root,source,remote,version=transition_fixture
    options=ctx.load_options();options['repo_url']='';ctx.options_path.write_text(json.dumps(options));w.local_remote=None
    settled=nt.NativeTransition._git_settled;inside=[];changed=[]
    def qualifying(self):
        inside.append(self)
        try:return settled(self)
        finally:inside.pop()
    def waited():
        result=validate()
        if inside and inside[-1].qualified_binding==(None,None) and not changed:
            w.git._raw(('read-tree','--empty'));changed.append((w.git.git_dir/'index').read_bytes())
        return result
    validate=w.git._validate_metadata
    with mock.patch.object(nt.NativeTransition,'_git_settled',qualifying),mock.patch.object(w.git,'_validate_metadata',waited):
        with pytest.raises(TransitionFailure):main_without_listener(ctx)
    assert changed and (w.git.git_dir/'index').read_bytes()==changed[0]
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['phase']=='legacy_cleaned'


@pytest.fixture
def standalone_handoff(tmp_path):
    import importlib.util
    spec = importlib.util.spec_from_file_location('standalone_ssh_handoff', Path(__file__).resolve().parents[2] / 'dev/virtualization/preserve_legacy_ssh.py')
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    data, ssh = tmp_path / 'data', tmp_path / 'old-ssh'
    (data / 'work').mkdir(parents=True)
    ssh.mkdir(mode=0o700)
    for path in [data / 'work/generated_deploy_key', data / 'work/generated_deploy_key.pub', ssh / 'known_hosts']:
        path.write_bytes(b'own bounded source ' + path.name.encode())
        path.chmod(0o400)
    def originals():
        return {str(p): (p.read_bytes(), p.stat().st_ino, p.stat().st_uid, p.stat().st_gid, p.stat().st_mode, p.stat().st_nlink)
                for folder in (data / 'work', ssh) for p in folder.iterdir() if p.is_file()}
    return helper, data, ssh, originals


@pytest.mark.parametrize('shape', ['restrictive_umask', 'owner_read_only', 'directory_sticky'])
def test_standalone_handoff_success_has_exact_private_target_modes(standalone_handoff, shape):
    import stat
    helper, data, ssh, originals = standalone_handoff
    target = data / 'auth/ssh'
    target.mkdir(parents=True, mode=0o700)
    (data / 'auth').chmod(0o700)
    if shape != 'restrictive_umask':
        assert helper.preserve(data, ssh)['ok']
        if shape == 'owner_read_only':
            for path in target.iterdir(): path.chmod(0o400)
            target.chmod(0o500)
            (data / 'auth').chmod(0o500)
        else:
            target.chmod(0o1700)
            assert stat.S_IMODE(target.stat().st_mode) == 0o1700
    before = originals()
    source_directory = ssh.stat()
    prior = os.umask(0o200)
    try:
        assert helper.preserve(data, ssh)['ok']
        assert helper.preserve(data, ssh)['ok']
    finally:
        os.umask(prior)
    assert originals() == before  # 0400 source bytes/inodes/ownership/modes stay exact
    assert (ssh.stat().st_ino, ssh.stat().st_mode) == (source_directory.st_ino, source_directory.st_mode)
    assert stat.S_IMODE((data / 'auth').stat().st_mode) == 0o700
    assert stat.S_IMODE(target.stat().st_mode) == 0o700
    assert all(stat.S_IMODE(path.stat().st_mode) == 0o600 for path in target.iterdir())


@pytest.mark.parametrize('damage', ['foreign', 'hardlink', 'symlink', 'unknown'])
def test_standalone_handoff_never_normalizes_unqualified_destination(standalone_handoff, damage):
    from types import SimpleNamespace
    helper, data, ssh, originals = standalone_handoff
    assert helper.preserve(data, ssh)['ok']
    target = data / 'auth/ssh/known_hosts'
    if damage == 'hardlink': os.link(target, data / 'other-link')
    if damage == 'symlink':
        target.rename(data / 'original-target')
        target.symlink_to(data / 'original-target')
    if damage == 'unknown':
        (target.parent / 'unknown').write_bytes(b'preserve unknown')
    before = originals()
    real = os.fstat
    inode = target.stat().st_ino
    def observed(fd):
        value = real(fd)
        if damage != 'foreign' or value.st_ino != inode: return value
        return SimpleNamespace(**{n: getattr(value, n) for n in dir(value) if n.startswith('st_') and n != 'st_uid'}, st_uid=os.geteuid() + 1)
    with mock.patch.object(helper.os, 'fstat', observed), mock.patch.object(helper.os, 'fchmod', side_effect=AssertionError('Unqualified destination chmod')):
        with pytest.raises((helper.Refusal, OSError)):
            helper.preserve(data, ssh)
    assert originals() == before


def test_standalone_handoff_refuses_unsupported_exact_mode_readback(standalone_handoff):
    helper, data, ssh, originals = standalone_handoff
    assert helper.preserve(data, ssh)['ok']
    target = data / 'auth/ssh/generated_deploy_key'
    target.chmod(0o400)
    before = originals()
    with mock.patch.object(helper.os, 'fchmod', return_value=None):
        with pytest.raises(helper.Refusal, match='Exact persistent SSH mode'):
            helper.preserve(data, ssh)
    assert originals() == before


def test_standalone_handoff_refuses_source_destination_alias_before_chmod(standalone_handoff):
    helper, data, _, _ = standalone_handoff
    for path in (data / 'work').iterdir(): path.unlink()
    target = data / 'auth/ssh'
    target.mkdir(parents=True, mode=0o700)
    (data / 'auth').chmod(0o700)
    for name in ['id_owned', 'id_owned.pub']:
        path = target / name
        path.write_bytes(b'own source alias')
        path.chmod(0o400)
    target.chmod(0o500)
    before = {path.name: (path.read_bytes(), path.stat().st_ino, path.stat().st_mode) for path in target.iterdir()}
    with mock.patch.object(helper.os, 'fchmod', side_effect=AssertionError('Original source chmod')):
        with pytest.raises(helper.Refusal, match='overlaps original source'):
            helper.preserve(data, target)
    assert {path.name: (path.read_bytes(), path.stat().st_ino, path.stat().st_mode) for path in target.iterdir()} == before
    target.chmod(0o700)  # test-owned cleanup only, after preservation assertion


@pytest.mark.parametrize('target_name', ['generated_deploy_key', 'known_hosts'])
def test_standalone_handoff_refuses_same_or_cross_name_source_file_alias(standalone_handoff, target_name):
    helper, data, ssh, originals = standalone_handoff
    target = data / 'auth/ssh'
    target.mkdir(parents=True, mode=0o700)
    (data / 'auth').chmod(0o700)
    # Equal bytes deliberately cannot distinguish a cross-name alias. Real
    # single-link descriptors/stat/chmod must qualify identity independently.
    source = data / 'work/generated_deploy_key'
    for folder in (data / 'work', ssh):
        for path in folder.iterdir():
            path.chmod(0o600)
            path.write_bytes(b'own identical file bytes')
            path.chmod(0o400)
            (target / path.name).write_bytes(path.read_bytes())
            (target / path.name).chmod(0o400)
    before = originals()
    target_id = (target.stat().st_dev, target.stat().st_ino)
    actual_open, actual_stat, actual_fstat = os.open, os.stat, os.fstat
    def alias(name, fd):
        if name != target_name or fd is None: return False
        value = actual_fstat(fd)
        return (value.st_dev, value.st_ino) == target_id
    def open_entry(name, flags, *args, dir_fd=None, **kwargs):
        if alias(name, dir_fd): return actual_open(source, flags, *args, **kwargs)
        return actual_open(name, flags, *args, dir_fd=dir_fd, **kwargs)
    def stat_entry(name, *args, dir_fd=None, **kwargs):
        if alias(name, dir_fd): return actual_stat(source, *args, **kwargs)
        return actual_stat(name, *args, dir_fd=dir_fd, **kwargs)
    with mock.patch.object(helper.os, 'open', open_entry), mock.patch.object(helper.os, 'stat', stat_entry), mock.patch.object(helper.os, 'fchmod', side_effect=AssertionError('Aliased source chmod')):
        with pytest.raises(helper.Refusal, match='overlaps original source'):
            helper.preserve(data, ssh)
    assert originals() == before


@pytest.mark.parametrize('uncertain',[False,True])
def test_actual_main_completed_transition_settles_only_prewrite_refusal(transition_fixture,uncertain):
    import uuid
    import state as state_store
    ctx,w,root,source,remote,version=transition_fixture
    main_without_listener(ctx)  # Actual NativeTransition.run creates the completed journal.
    journal=ctx.data_dir/'native-transition.json';journal_bytes=journal.read_bytes()
    storage=ctx.config_dir/'.storage';storage.mkdir(exist_ok=True)
    device=storage/'core.device_registry';entity=storage/'core.entity_registry'
    device.write_text(json.dumps({'data':{'devices':[],'deleted_devices':[{'id':'old','name':'Old'}]}}))
    entity.write_text(json.dumps({'data':{'entities':[],'deleted_entities':[]}}))
    assert ctx.run_deleted_devices_preview_job()
    old=ctx.read_state();cid=str(uuid.uuid4());generation=old['operation_generation']
    options=ctx.load_options();options.update(require_fresh_backup=True,create_ha_backup=False)
    ctx.options_path.write_text(json.dumps(options))
    message='No fresh system backup found within 24 hour(s): No system Home Assistant backups found.'
    ctx.write_state(dict(last_action='deleted_devices_delete',last_status='error',last_message=message,
        last_details=['Deleting deleted devices and entities.',message],
        command_records={cid:dict(command_id=cid,command='deleted_devices_delete',generation=generation,status='terminal',
            result=dict(ok=False,status='error',message=message))},
        active_operation=dict(command_id=cid,command='deleted_devices_delete',accepted_generation=generation,phase='recovery_required')))
    device.write_text(json.dumps({'data':{'devices':[{'id':'active','name':'Changed active'}],
        'deleted_devices':[{'id':'new-a','name':'Current A'},{'id':'new-b','name':'Current B'}]}},indent=2))
    entity.write_text(json.dumps({'data':{'entities':[],'deleted_entities':[{'id':'new-entity','entity_id':'sensor.current'}]}},indent=2))
    registry_bytes=[path.read_bytes() for path in (device,entity)]
    assert ctx.device_registry_fingerprint()!=old['last_deleted_devices_fingerprint']
    observed=[]
    def core():
        observed.append(ctx.read_state()['active_operation']['accepted_generation'])
        return 'unknown' if uncertain else 'running'
    ctx.core_disposition=core
    effects=('repair_startup_state','_repair_startup_state_locked','core_stop','core_start','create_ha_backup',
        'clear_deleted_devices','restore_deleted_devices_rollback','create_deleted_devices_rollback')
    with mock.patch.multiple(ctx,**{name:mock.DEFAULT for name in effects}) as spies:
        for name,spy in spies.items():spy.side_effect=AssertionError('forbidden '+name)
        with mock.patch.object(w,'prepare',side_effect=AssertionError('completed restart fetch')):
            main_without_listener(ctx)
        for spy in spies.values():spy.assert_not_called()
    current=ctx.read_state()
    assert observed==[generation] and journal.read_bytes()==journal_bytes
    assert [path.read_bytes() for path in (device,entity)]==registry_bytes
    assert ctx.operation_store.readiness_snapshot()['status']=='repaired'
    assert (current['active_operation'] is not None)==uncertain
    if uncertain:
        with pytest.raises(RuntimeError):ctx.claim_command(str(uuid.uuid4()),'deleted_devices_preview',current['operation_generation'],{})
        return
    assert current['last_message']==message and current['last_status']=='error'
    assert current['command_records'][cid]['result']['recovered_prewrite'] is True
    assert all(current.get(key)==value for key,value in state_store.DELETED_DEVICES_PREVIEW_CLEAR_UPDATES.items())
    # Genuine second startup is idempotent and Check reads changed current files.
    with mock.patch.object(w,'prepare',side_effect=AssertionError('restart fetch')):main_without_listener(ctx)
    assert ctx.read_state()['active_operation'] is None
    assert ctx.run_deleted_devices_preview_job()
    assert ctx.read_state()['last_deleted_devices_count']==3
    assert ctx.read_state()['last_deleted_devices_fingerprint']==ctx.device_registry_fingerprint()
    assert 'new-a' in json.dumps(ctx.read_state()['last_deleted_devices_tree'])
    assert journal.read_bytes()==journal_bytes and [path.read_bytes() for path in (device,entity)]==registry_bytes


@pytest.mark.parametrize('scenario',['safe','uncertain'])
def test_native_entrypoint_stand_prepares_unrepaired_state_then_actual_main(tmp_path,scenario):
    import dev_harness
    import hashlib
    ctx=dev_harness.create_native_entrypoint_context(tmp_path/'stand',port=8150,scenario=scenario)
    before=ctx.native_entrypoint_fixture
    assert before['pre_start_active_operation']['phase']=='recovery_required'
    assert hashlib.sha256(ctx.state_path.read_bytes()).hexdigest()==before['pre_start_state_sha256']
    assert ctx.read_state()['last_deleted_devices_count']==2
    journal=ctx.data_dir/'native-transition.json';journal_bytes=journal.read_bytes()
    assert json.loads(journal_bytes)['phase']=='complete'
    assert ctx.read_state()['last_deleted_devices_fingerprint']!=ctx.device_registry_fingerprint()
    effects=('repair_startup_state','_repair_startup_state_locked','core_stop','core_start','create_ha_backup',
        'clear_deleted_devices','restore_deleted_devices_rollback','create_deleted_devices_rollback')
    with mock.patch.multiple(ctx,**{name:mock.DEFAULT for name in effects}) as spies:
        for name,spy in spies.items():spy.side_effect=AssertionError('forbidden '+name)
        main_without_listener(ctx)
        for spy in spies.values():spy.assert_not_called()
    assert (ctx.read_state()['active_operation'] is None)==(scenario=='safe')
    assert journal.read_bytes()==journal_bytes
    if scenario=='safe':
        assert ctx.run_deleted_devices_preview_job()
        assert ctx.read_state()['last_deleted_devices_count']==4
    assert not any(call.get('forbidden') or call['method']!='GET' for call in ctx.fake_supervisor.calls)
    # Resume reuses files and enters startup again without seeding or journal forgery.
    resumed=dev_harness.create_native_entrypoint_context(tmp_path/'stand',port=8150,scenario=scenario,resume=True)
    assert journal.read_bytes()==journal_bytes
    main_without_listener(resumed)
    assert (resumed.read_state()['active_operation'] is None)==(scenario=='safe')


@pytest.mark.parametrize('broken',['generation','journal'])
def test_completed_transition_qualification_failure_never_reconciles_or_listens(transition_fixture,broken):
    ctx,w,root,source,remote,version=transition_fixture
    main_without_listener(ctx)
    if broken=='generation':
        current=ctx.read_state();current['operation_generation']=2**53-2
        ctx.state_path.write_text(json.dumps(current))
    else:
        (ctx.data_dir/'native-transition.json').write_text('{}')
    before=ctx.state_path.read_bytes()
    with mock.patch.object(ctx,'_reconcile_legacy_prewrite_failure',side_effect=AssertionError('premature helper')) as helper:
        with mock.patch.object(server,'ThreadingHTTPServer') as listener:
            with pytest.raises(TransitionFailure):server.main(ctx)
            listener.assert_not_called()
        helper.assert_not_called()
    assert ctx.state_path.read_bytes()==before


@pytest.mark.parametrize('point',['read-tree','update-index'])
@pytest.mark.parametrize('crash',[False,True])
def test_first_partial_prepare_new_process_startup_qualifies_only_explicit_http_retry(transition_fixture,point,crash):
    import sys,textwrap
    import web
    from test_native_workflow import envelope
    ctx,w,root,source,remote,version=transition_fixture
    options=ctx.load_options();options['repo_branch']='unavailable';ctx.options_path.write_text(json.dumps(options));startup(ctx)
    assert json.loads((ctx.data_dir/'native-transition.json').read_text())['source_status']=='setup_needed'
    options['repo_branch']='main';ctx.options_path.write_text(json.dumps(options))
    original=w.git._raw;fired=[False]
    def interrupted(args,*positional,**kwargs):
        value=original(args,*positional,**kwargs)
        if args[0]==point and not fired[0]:
            fired[0]=True
            if crash:raise KeyboardInterrupt('Fixture abrupt process boundary')
            raise RuntimeError('Fixture first preparation interrupted after canonical index effect')
        return value
    with mock.patch.object(w.git,'_raw',side_effect=interrupted):
        if crash:
            with pytest.raises(KeyboardInterrupt):web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))
        else:assert not web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    assert fired[0] and not w.prepared_path.exists()
    before=fingerprint(root),fingerprint(ctx.auth_dir)
    old=git(remote,'rev-parse','main').strip().decode();tree=git(remote,'rev-parse',old+'^{tree}').strip().decode()
    new=git(remote,'-c','user.name=Fixture','-c','user.email=fixture@invalid','commit-tree',tree,'-p',old,'-m','Remote advances before explicit retry').strip().decode();git(remote,'update-ref','refs/heads/main',new,old)
    script=r'''
import sys,json,http.client,threading,uuid
from pathlib import Path
from http.server import ThreadingHTTPServer
from unittest import mock
sys.path.insert(0,sys.argv[1])
from native_workflow import NativeWorkflow
from app_context import AppContext
from native_transition import startup
import web
base,live,remote,ssh=map(Path,sys.argv[2:])
w=NativeWorkflow(base/'native',live,remote)
ctx=AppContext(data_dir=base,config_dir=live/'homeassistant',addon_configs_dir=live/'addon_configs',native_workflow=w,startup_ssh_path=ssh,startup_mount_inventory=lambda:[])
ctx.addon_version=lambda:'3.0.0';ctx.log=lambda message:None;ctx.get_installed_addons=lambda:[];ctx.list_releases=lambda:[]
with mock.patch.object(w,'prepare',side_effect=AssertionError('No startup prepare')),mock.patch.object(w.git,'fetch_branch',side_effect=AssertionError('No startup fetch')):
 startup(ctx)
assert not w.snapshot()['source_ready'] and not w.prepared_path.exists()
assert w.preparation_source[4]=='trusted-startup'
assert w.preparation_source[3]==ctx.read_state()['operation_generation']
server=ThreadingHTTPServer(('127.0.0.1',0),web.create_handler(ctx));worker=threading.Thread(target=server.serve_forever,daemon=True);worker.start()
try:
 connection=http.client.HTTPConnection(*server.server_address,timeout=10)
 payload=dict(command='native_prepare',command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={})
 connection.request('POST','/native-prepare',json.dumps(payload),{'Content-Type':'application/json'})
 result=json.loads(connection.getresponse().read());connection.close()
 assert result['ok'],result
 assert w.snapshot()['source_ready'] and w.preparation_source is None
 print(json.dumps(dict(source=w._prepared()['source'],ready=True)))
finally:server.shutdown();server.server_close();worker.join(timeout=3)
'''
    result=subprocess.run([sys.executable,'-c',textwrap.dedent(script),str(Path(__file__).resolve().parents[1]/'app'),str(ctx.data_dir),str(root),str(remote),str(ctx.startup_ssh_path)],capture_output=True,text=True,timeout=30)
    assert result.returncode==0,result.stderr[-2000:]+result.stdout[-2000:]
    assert json.loads(result.stdout.splitlines()[-1])==dict(source=new,ready=True)
    assert (fingerprint(root),fingerprint(ctx.auth_dir))==before
    assert git(remote,'rev-parse','main').strip().decode()==new


@pytest.mark.parametrize('damage',['foreign','assume','packed-head','packed-recovery','lock','temp','native-temp','unknown-native','effectful','unrelated-running','malformed-prepare','prior-use','null-prepared'])
def test_completed_setup_partial_candidate_preserves_foreign_or_unsettled_state(transition_fixture,damage):
    import web
    from native_workflow import NativeWorkflow
    from test_native_workflow import envelope
    ctx,w,root,source,remote,version=transition_fixture
    options=ctx.load_options();options['repo_branch']='unavailable';ctx.options_path.write_text(json.dumps(options));startup(ctx)
    options['repo_branch']='main';ctx.options_path.write_text(json.dumps(options))
    original=w.git._raw
    def interrupted(args,*positional,**kwargs):
        value=original(args,*positional,**kwargs)
        if args[0]=='read-tree':raise RuntimeError('Fixture interrupted first index')
        return value
    with mock.patch.object(w.git,'_raw',side_effect=interrupted):assert not web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    source=w.git.remote_commit('main')
    if damage=='foreign':
        oid=w._tree(source)[b'homeassistant/configuration.yaml'][1].decode();original(('update-index','--add','--cacheinfo','100644,'+oid+',homeassistant/foreign.yaml'))
    elif damage=='assume':original(('update-index','--assume-unchanged','--','homeassistant/configuration.yaml'))
    elif damage.startswith('packed-'):
        name='refs/heads/keep' if damage=='packed-head' else 'refs/ha-ops/native-save/keep'
        original(('update-ref',name,source));original(('pack-refs','--all','--prune'))
    elif damage=='lock':(w.git.git_dir/'index.lock').write_bytes(b'preserve')
    elif damage=='temp':(w.git.git_dir/'objects/tmp_unknown').write_bytes(b'preserve')
    elif damage=='native-temp':(w.data/'prepared.tmp').write_bytes(b'preserve')
    elif damage=='unknown-native':(w.data/'unknown').write_bytes(b'preserve')
    elif damage=='null-prepared':w.prepared_path.write_text('null')
    elif damage=='prior-use':
        current=ctx.read_state();current['command_records']['used-source']={'command':'native_prepare','status':'terminal','result':{'ok':True}};ctx.write_state({'command_records':current['command_records']})
    else:
        current=ctx.read_state();command='native_save' if damage=='effectful' else 'disk_usage' if damage=='unrelated-running' else 'native_prepare'
        current['command_records']['unqualified']={'command':command,'command_id':'unqualified','generation':current['operation_generation'],'status':'failed_unknown'};ctx.write_state({'command_records':current['command_records']})
    before=fingerprint(root),fingerprint(w.data),git(remote,'show-ref')
    fresh=NativeWorkflow(w.data,root,remote)
    context=AppContext(data_dir=ctx.data_dir,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh,startup_ssh_path=ctx.startup_ssh_path,startup_mount_inventory=lambda:[])
    context.addon_version=lambda:'3.0.0';context.log=lambda message:None
    with mock.patch.object(fresh,'prepare',side_effect=AssertionError('No startup prepare')),mock.patch.object(fresh.git,'fetch_branch',side_effect=AssertionError('No startup fetch')):
        if damage=='null-prepared':
            with pytest.raises(TransitionFailure):startup(context)
        else:assert startup(context)
    assert getattr(fresh,'preparation_source',None) is None
    if damage=='effectful':assert context.read_state()['active_operation']['phase']=='recovery_required'
    assert (fingerprint(root),fingerprint(w.data),git(remote,'show-ref'))==before


@pytest.mark.parametrize('boundary',['probe-route','probe-index','probe-ref','probe-native-temp','probe-state','repair-generation','repair-state','repair-auth','repair-journal'])
def test_partial_startup_qualification_rechecks_authority_and_expected_repair_only(transition_fixture,boundary):
    import web,native_transition,state as state_store
    from native_workflow import NativeWorkflow
    from test_native_workflow import envelope
    ctx,w,root,source,remote,version=transition_fixture
    options=ctx.load_options();options['repo_branch']='unavailable';ctx.options_path.write_text(json.dumps(options));startup(ctx)
    options['repo_branch']='main';ctx.options_path.write_text(json.dumps(options))
    original=w.git._raw
    def interrupted(args,*positional,**kwargs):
        value=original(args,*positional,**kwargs)
        if args[0]=='read-tree':raise RuntimeError('Fixture interrupted first index')
        return value
    with mock.patch.object(w.git,'_raw',side_effect=interrupted):assert not web.dispatch_command(ctx,'native_prepare',envelope(ctx,'native_prepare'))['ok']
    fresh=NativeWorkflow(w.data,root,remote)
    context=AppContext(data_dir=ctx.data_dir,config_dir=ctx.config_dir,addon_configs_dir=ctx.addon_configs_dir,native_workflow=fresh,startup_ssh_path=ctx.startup_ssh_path,startup_mount_inventory=lambda:[])
    context.addon_version=lambda:'3.0.0';context.log=lambda message:None
    before=fingerprint(root),git(remote,'show-ref')
    verify=fresh._verify_index;repair=state_store.OperationStore.mark_repaired;fired=[False]
    def change():
        if boundary.endswith('route'):context.options_path.write_text(json.dumps({**context.load_options(),'repo_branch':'different'}))
        elif boundary.endswith('index'):fresh.git._raw(('update-index','--assume-unchanged','--','homeassistant/configuration.yaml'))
        elif boundary.endswith('ref'):fresh.git._raw(('update-ref','refs/heads/changed',fresh.git.remote_commit('main')))
        elif boundary.endswith('native-temp'):(fresh.data/'prepared.tmp').write_bytes(b'preserve changed preparation')
        elif boundary.endswith('state'):context.write_state({'qualification_probe_marker':'changed'})
        elif boundary.endswith('generation'):context.write_state({'operation_generation':context.read_state()['operation_generation']+1})
        elif boundary.endswith('auth'):context.generated_deploy_key_path.write_bytes(context.generated_deploy_key_path.read_bytes()+b'changed')
        else:
            path=context.data_dir/'native-transition.json';record=json.loads(path.read_text());record['source_status']='prepared';path.write_text(json.dumps(record))
    def probe(*args,**kwargs):
        result=verify(*args,**kwargs)
        if boundary.startswith('probe') and not fired[0]:fired[0]=True;change()
        return result
    def repaired(store):
        result=repair(store)
        if boundary.startswith('repair') and not fired[0]:fired[0]=True;change()
        return result
    with mock.patch.object(fresh,'_verify_index',side_effect=probe),mock.patch.object(state_store.OperationStore,'mark_repaired',repaired),mock.patch.object(fresh,'prepare',side_effect=AssertionError('No startup prepare')):
        if boundary in {'probe-route','repair-auth','repair-journal'}:
            with pytest.raises(TransitionFailure):startup(context)
        else:assert startup(context)
    assert fired[0] and getattr(fresh,'preparation_source',None) is None
    assert not fresh.snapshot()['source_ready'] and not fresh.prepared_path.exists()
    assert (fingerprint(root),git(remote,'show-ref'))==before
