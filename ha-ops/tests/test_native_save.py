"""Reviewed native Save against disposable bare remotes; no live service calls."""
import io
import json
from email.message import Message
from pathlib import Path
import subprocess
import uuid
from unittest import mock
import pytest
from test_native_workflow import workflow, git, fingerprint
from app_context import AppContext
from native_git import GitFailure, NativeGit, PublicationLeaseRejected
from native_metadata import Manifest
import web


@pytest.fixture
def save_fixture(workflow,tmp_path):
    w,root,source=workflow
    remote=tmp_path/'remote.git'
    subprocess.run(['git','clone','--bare',str(source),str(remote)],check=True,capture_output=True)
    w.local_remote=str(remote)
    ctx=AppContext(data_dir=w.data.parent,config_dir=root/'homeassistant',addon_configs_dir=root/'addon_configs',native_workflow=w)
    ctx.load_options=lambda:{'repo_branch':'main','repo_url':str(remote),'time_zone':'UTC'}
    ctx.addon_version=lambda:'fixture'
    ctx.get_installed_addons=lambda:[]
    ctx.list_releases=lambda:[]
    ctx.repair_startup_state()
    w.prepare(ctx.load_options(),readiness_generation=ctx.read_state()['operation_generation'])
    w.confirm({'include':['homeassistant'],'exclude':[]})
    return ctx,w,root,remote


def command(ctx,name,payload=None,command_id=None):
    return web.dispatch_command(ctx,name,dict(command=name,command_id=command_id or str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload=payload or {}))


def review(ctx,paths):
    result=command(ctx,'native_review_save',dict(selected=paths,subject='Save selected fixture changes'))
    assert result['ok'],result
    return result['native_result']


def test_directional_save_review_uses_frozen_selected_diff(save_fixture):
    ctx, _, root, _ = save_fixture
    path = 'homeassistant/configuration.yaml'
    preview = command(ctx, 'native_preview', {'direction': 'save'})
    assert preview['ok'], preview
    ticket = preview['native_result']['ticket']
    payload = {'selected': [path], 'subject': 'Save selected fixture changes', 'preview_ticket': ticket}
    accepted = command(ctx, 'native_review_save', payload)
    assert accepted['ok'], accepted
    assert [file['path'] for file in accepted['native_result']['files']] == [path]
    (root / path).write_text('changed after Preview\n')
    refused = command(ctx, 'native_review_save', payload)
    assert not refused['ok'] and 'stale' in refused['message']


def save(ctx,review,parents=True,scope=True):
    return command(ctx,'native_save',dict(review_id=review['review_id'],parents_ack=parents,scope_ack=scope))


def tip(remote):
    return git(remote,'rev-parse','refs/heads/main').strip().decode()


def test_selected_save_publishes_exact_tree_controls_and_preserves_live(save_fixture):
    ctx,w,root,remote=save_fixture
    source=tip(remote)
    before=fingerprint(root)
    before_data=fingerprint(w.data)
    result=review(ctx,['homeassistant/configuration.yaml','homeassistant/new.yaml','homeassistant/nested/deleted.yaml'])
    assert fingerprint(w.data)==before_data
    assert result['scope_changed'] and result['parent_required']
    outcome=save(ctx,result)
    assert outcome['ok'],outcome
    commit=tip(remote)
    assert commit!=source
    assert git(remote,'rev-list','--parents','-n','1',commit).split()==[commit.encode(),source.encode()]
    assert git(remote,'show',commit+':homeassistant/configuration.yaml')==b'new <script>\n'
    assert git(remote,'show',commit+':homeassistant/new.yaml')==b'added\n'
    assert b'homeassistant/nested/deleted.yaml' not in git(remote,'ls-tree','-r','--name-only',commit)
    assert git(remote,'show',commit+':README.md')==b'repository only\n'
    assert git(remote,'show',commit+':.gitignore')==b'*.tmp\n'
    assert json.loads(git(remote,'show',commit+':.ha-ops/selection.json'))['include']==['homeassistant']
    manifest=Manifest.parse(git(remote,'show',commit+':.ha-ops/permissions.json'))
    assert {r.path for r in manifest.entries if r.kind=='file'}=={b'homeassistant/configuration.yaml',b'homeassistant/new.yaml'}
    assert fingerprint(root)==before
    assert ctx.read_state()['active_operation'] is None
    assert w.snapshot(ctx.load_options())['source']==commit
    assert any(p['path']=='homeassistant/nested/keep.tmp' and p['patch'] for p in w.preview(ctx.load_options())['patches'])


def test_partial_save_omitted_edit_does_not_invalidate_and_parent_group_required(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml'])
    assert not save(ctx,result,parents=False)['ok']
    assert ctx.read_state()['active_operation'] is None
    result=review(ctx,['homeassistant/new.yaml'])
    (root/'homeassistant/configuration.yaml').write_text('unselected changed after review\n')
    outcome=save(ctx,result)
    assert outcome['ok'],outcome
    assert git(remote,'show','main:homeassistant/configuration.yaml')==b'old\n'
    assert (root/'homeassistant/configuration.yaml').read_text()=='unselected changed after review\n'


def test_selected_stale_scope_and_replay_refuse_without_index_writes(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/configuration.yaml'])
    before=fingerprint(w.data)
    (root/'homeassistant/configuration.yaml').write_text('selected stale\n')
    assert not save(ctx,result)['ok']
    assert fingerprint(w.data)==before
    assert ctx.read_state()['active_operation'] is None
    assert not save(ctx,result)['ok']


def test_lost_publication_response_fences_restart_and_explicit_inspect_never_pushes(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml'])
    def checkpoint(phase):
        if phase=='published':raise GitFailure('Injected lost response')
    w.save.checkpoint=checkpoint
    failed=save(ctx,result)
    assert not failed['ok']
    operation=ctx.read_state()['active_operation']
    assert operation['command']=='native_save' and operation['phase']=='recovery_required'
    commit=tip(remote)
    assert commit==operation['evidence']['commit']
    assert not command(ctx,'native_prepare')['ok']
    assert not command(ctx,'native_review_save',dict(selected=[],subject='blocked'))['ok']
    view=web.dispatch_command(ctx,'state_get')['view']['native']
    assert view['save_operation']['commit']==commit and 'Inspect' in view['error']
    with mock.patch.object(ctx,'inspect_interrupted_save',side_effect=AssertionError('legacy inspector'),create=True):
        with mock.patch.object(w,'publication_transport',side_effect=AssertionError('startup or replay network')):
            ctx.repair_startup_state()
            replay=web.dispatch_command(ctx,'replay')
    assert replay['state']['active_operation']['command_id']==operation['command_id']
    assert replay['view']['native']['save_operation']['commit']==commit
    with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('Inspect push')):
        inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
    assert inspected['ok'],inspected
    assert inspected['native_result']['published']
    assert ctx.read_state()['active_operation'] is None
    assert w.snapshot(ctx.load_options())['source']==commit


def test_prepublication_owned_failure_restores_index_without_live_write(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml'])
    source=tip(remote);before=fingerprint(root)
    def checkpoint(phase):
        if phase=='staged':raise GitFailure('Injected before commit')
    w.save.checkpoint=checkpoint
    assert not save(ctx,result)['ok']
    assert tip(remote)==source
    assert fingerprint(root)==before
    assert w.snapshot(ctx.load_options())['prepared']
    assert ctx.read_state()['active_operation'] is None


def test_unchecked_mutation_during_validation_is_not_observed_or_bound(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml'])
    original=w.preview
    def changed(options=None,exact_paths=None):
        assert exact_paths==['homeassistant/new.yaml']
        (root/'homeassistant/configuration.yaml').write_text('unchecked changed inside validation\n')
        return original(options,exact_paths=exact_paths)
    with mock.patch.object(w,'preview',changed):
        outcome=save(ctx,result)
    assert outcome['ok'],outcome
    assert git(remote,'show','main:homeassistant/configuration.yaml')==b'old\n'


def test_no_patch_hybrid_input_is_refused_before_index_write(save_fixture):
    ctx,w,root,remote=save_fixture
    (root/'homeassistant/configuration.yaml').write_text('old\n')
    original=w.preview
    def changed(options=None,exact_paths=None):
        output=original(options,exact_paths=exact_paths)
        (root/'homeassistant/configuration.yaml').write_text('changed after no-patch evidence\n')
        return output
    before=fingerprint(w.data)
    with mock.patch.object(w,'preview',changed):
        rejected=command(ctx,'native_review_save',dict(selected=['homeassistant/configuration.yaml'],subject='stale hybrid'))
    assert not rejected['ok']
    assert fingerprint(w.data)==before


def test_large_selected_file_has_streamed_freshness_and_readonly_review(save_fixture):
    ctx,w,root,remote=save_fixture
    seed=remote.parent/'large-seed'
    subprocess.run(['git','clone',str(remote),str(seed)],check=True,capture_output=True)
    git(seed,'config','user.name','Fixture');git(seed,'config','user.email','fixture@example.invalid')
    original=b'unchanged configuration line\n'*50000
    (seed/'homeassistant/large.yaml').write_bytes(original)
    git(seed,'add','.');git(seed,'commit','-m','Large HA file');git(seed,'push','origin','main')
    (root/'homeassistant/large.yaml').write_bytes(original.replace(b'configuration',b'config change',1))
    w.prepare(ctx.load_options())
    before=fingerprint(w.data)
    result=review(ctx,['homeassistant/large.yaml'])
    assert fingerprint(w.data)==before
    assert save(ctx,result)['ok']
    assert git(remote,'show','main:homeassistant/large.yaml')==(root/'homeassistant/large.yaml').read_bytes()


def test_stale_worker_cannot_overwrite_or_clear_different_native_save_owner(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    replacement=None
    def checkpoint(phase):
        nonlocal replacement
        if phase=='staged':
            operation=ctx.read_state()['active_operation']
            replacement={**operation,'command_id':str(uuid.uuid4()),'evidence':{'kind':'other-native-owner'}}
            ctx.write_state({'active_operation':replacement})
    w.save.checkpoint=checkpoint
    assert not save(ctx,result)['ok']
    assert ctx.read_state()['active_operation']==replacement
    assert tip(remote)==source


def test_restart_prepublication_explicit_inspect_restores_without_network(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    def crash(phase):
        if phase=='committed':raise SystemExit('simulated crash')
    w.save.checkpoint=crash
    # Bypass the caught-error rollback to model process death after durable intent.
    with mock.patch.object(w.save,'_restore_if_owned',side_effect=SystemExit('process gone')):
        with pytest.raises(SystemExit):save(ctx,result)
    operation=ctx.read_state()['active_operation']
    assert operation['evidence']['phase']=='committed'
    ctx.repair_startup_state()
    with mock.patch.object(w,'publication_transport',side_effect=AssertionError('Inspect prepush network')):
        inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
    assert inspected['ok'],inspected
    assert tip(remote)==source and w.snapshot(ctx.load_options())['prepared']
    assert ctx.read_state()['active_operation'] is None
    assert not git(w.git.git_dir,'for-each-ref','--format=%(refname)','refs/ha-ops/native-save/').strip()


def test_new_control_only_and_proven_exclusion_only_save(save_fixture):
    ctx,w,root,remote=save_fixture
    first=review(ctx,[])
    assert first['scope_changed'] and not first['files']
    assert save(ctx,first,parents=False)['ok']
    first_tip=tip(remote)
    w.confirm({'include':['homeassistant'],'exclude':['homeassistant/nested']})
    second=review(ctx,[])
    assert second['scope_changed'] and 'homeassistant/nested/deleted.yaml' in second['exclusions']
    assert not save(ctx,second,parents=False,scope=False)['ok']
    second=review(ctx,[])
    assert save(ctx,second,parents=False)['ok']
    assert tip(remote)!=first_tip
    assert b'homeassistant/nested/deleted.yaml' not in git(remote,'ls-tree','-r','--name-only','main')
    assert b'homeassistant/nested/.gitignore' in git(remote,'ls-tree','-r','--name-only','main')
    assert (root/'homeassistant/nested/keep.tmp').exists()


def test_git_publication_lease_is_combined_with_sole_parent_proof(save_fixture):
    ctx,w,root,remote=save_fixture
    g=w.git;source=tip(remote);tree=git(remote,'rev-parse',source+'^{tree}').strip().decode()
    def commit(subject):
        return g._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m',subject)).strip().decode()
    left,right=commit('left sibling'),commit('right sibling')
    g.publish_child(str(remote),'main',source,left,'local-test')
    assert tip(remote)==left
    with pytest.raises(GitFailure,match='sole parent'):
        g.publish_child(str(remote),'main',left,right,'local-test')
    assert tip(remote)==left
    # The exact same immutable sibling would pass a lease-only push: native
    # publication adds its independent sole-parent/ancestry obligation.
    g._raw(('-c','protocol.file.allow=always','push','--porcelain','--force-with-lease=refs/heads/main:'+left,'--',str(remote),right+':refs/heads/main'))
    assert tip(remote)==right


def test_push_not_observed_at_source_never_releases_uncertainty(save_fixture):
    ctx,w,root,remote=save_fixture
    source=tip(remote);result=review(ctx,['homeassistant/new.yaml'])
    with mock.patch.object(w.git,'publish_child',side_effect=GitFailure('not observed')):
        assert not save(ctx,result)['ok']
    operation=ctx.read_state()['active_operation']
    assert operation['evidence']['phase']=='pushing' and tip(remote)==source
    with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('Inspect retry')):
        inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
    assert inspected['ok'] and not inspected['native_result']['published']
    assert ctx.read_state()['active_operation']['command_id']==operation['command_id']


def test_control_only_review_does_not_read_unchecked_live_content(save_fixture):
    ctx,w,root,remote=save_fixture
    original=w._read_file
    def read(binding,path,*args,**kwargs):
        assert Path(binding)!=w.git.root,'unchecked live content read'
        return original(binding,path,*args,**kwargs)
    with mock.patch.object(w,'_read_file',read):
        result=review(ctx,[])
    assert result['files']==[]


def test_save_nonce_one_use_duplicate_id_and_injected_commit_payload_refused(save_fixture):
    ctx,w,root,remote=save_fixture
    result=review(ctx,['homeassistant/new.yaml'])
    bad=command(ctx,'native_save',dict(review_id=result['review_id'],parents_ack=True,scope_ack=True,commit='a'*40))
    assert not bad['ok'] and ctx.read_state()['active_operation'] is None
    result=review(ctx,['homeassistant/new.yaml']);command_id=str(uuid.uuid4())
    payload=dict(review_id=result['review_id'],parents_ack=True,scope_ack=True)
    first=command(ctx,'native_save',payload,command_id=command_id)
    assert first['ok'],first
    with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('duplicate publication')):
        duplicate=command(ctx,'native_save',payload,command_id=command_id)
    assert duplicate['duplicate'] and duplicate['ok']
    assert not save(ctx,result)['ok']


@pytest.mark.parametrize('filemode',[True,False])
def test_new_executable_mode_policy_is_qualified_at_review(save_fixture,filemode):
    ctx,w,root,remote=save_fixture
    w.git._raw(('config','core.filemode','true' if filemode else 'false'))
    (root/'homeassistant/new.yaml').chmod(0o755)
    before=fingerprint(w.data)
    result=command(ctx,'native_review_save',dict(selected=['homeassistant/new.yaml'],subject='new executable'))
    if filemode:
        assert result['ok'],result
        assert save(ctx,result['native_result'])['ok']
        assert git(remote,'ls-tree','main','homeassistant/new.yaml').startswith(b'100755 ')
    else:
        assert not result['ok'] and 'core.filemode=false' in result['message']
        assert fingerprint(w.data)==before


def test_declined_existing_parent_changes_preserve_history_and_unselected_file_attrs(save_fixture):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml','homeassistant/new.yaml']))['ok']
    before_manifest=Manifest.parse(git(remote,'show','main:.ha-ops/permissions.json'))
    before={r.path:r for r in before_manifest.entries}
    (root/'homeassistant').chmod(0o750)
    (root/'homeassistant/new.yaml').chmod(0o600)
    (root/'homeassistant/configuration.yaml').write_text('selected second version\n')
    reviewed=review(ctx,['homeassistant/configuration.yaml'])
    assert not reviewed['parent_changes'] and not reviewed['parent_required']
    assert save(ctx,reviewed,parents=False)['ok']
    after={r.path:r for r in Manifest.parse(git(remote,'show','main:.ha-ops/permissions.json')).entries}
    assert after[b'homeassistant']==before[b'homeassistant']
    assert after[b'homeassistant/new.yaml']==before[b'homeassistant/new.yaml']
    assert (root/'homeassistant').stat().st_mode & 0o777==0o750


def test_remote_advance_before_save_refuses_without_staging(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);before=fingerprint(w.data)
    source=tip(remote);tree=git(remote,'rev-parse',source+'^{tree}').strip().decode()
    advanced=w.git._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m','remote advance')).strip().decode()
    w.git.publish_child(str(remote),'main',source,advanced,'local-test')
    # New immutable local object is fixture-owned; Save must not alter index/ref.
    before=fingerprint(w.data)
    refused=save(ctx,reviewed)
    assert not refused['ok'] and 'Code: source_changed' in refused['message']
    assert ctx.read_state()['action_events'][-1]['feedback']['phase']=='operation_pre_effect'
    assert fingerprint(w.data)==before and tip(remote)==advanced


def test_save_review_nonce_expires_on_replay_and_scope_reconfirmation(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml'])
    web.dispatch_command(ctx,'replay')
    assert not save(ctx,reviewed)['ok']
    reviewed=review(ctx,['homeassistant/new.yaml'])
    w.confirm({'include':['homeassistant'],'exclude':[]})
    assert not save(ctx,reviewed)['ok']


@pytest.mark.parametrize('dispatched',[False,True])
def test_earliest_no_write_intent_restart_inspect_locally_abandons(save_fixture,dispatched):
    ctx,w,root,remote=save_fixture
    operation_id=str(uuid.uuid4());generation=ctx.read_state()['operation_generation']
    ctx.claim_command(operation_id,'native_save',generation,{'review_id':'interrupted'})
    if dispatched:ctx.update_command(operation_id,'running')
    before=fingerprint(w.data)
    ctx.repair_startup_state()
    assert ctx.read_state()['active_operation']['command']=='native_save'
    with mock.patch.object(w,'publication_transport',side_effect=AssertionError('early Inspect network')):
        outcome=command(ctx,'native_inspect_save',dict(operation_id=operation_id))
    assert outcome['ok'],outcome
    assert 'no publication was launched' in outcome['native_result']['message']
    assert ctx.read_state()['active_operation'] is None
    assert fingerprint(w.data)==before


def test_binary_selected_content_publishes_exact_bytes_without_live_writes(save_fixture):
    ctx,w,root,remote=save_fixture
    seed=remote.parent/'binary-seed'
    subprocess.run(['git','clone',str(remote),str(seed)],capture_output=True,check=True)
    git(seed,'config','user.name','Fixture');git(seed,'config','user.email','fixture@example.invalid')
    (seed/'homeassistant/tracked.bin').write_bytes(b'\0old binary\xff')
    git(seed,'add','.');git(seed,'commit','-m','Binary source');git(seed,'push','origin','main')
    (root/'homeassistant/tracked.bin').write_bytes(b'\0changed binary\xfe')
    (root/'homeassistant/new.bin').write_bytes(b'\0new binary\xfd')
    w.prepare(ctx.load_options());before=fingerprint(root)
    outcome=save(ctx,review(ctx,['homeassistant/tracked.bin','homeassistant/new.bin']))
    assert outcome['ok'],outcome
    assert git(remote,'show','main:homeassistant/tracked.bin')==b'\0changed binary\xfe'
    assert git(remote,'show','main:homeassistant/new.bin')==b'\0new binary\xfd'
    assert fingerprint(root)==before and not (root/'.ha-ops').exists()


def test_unknown_external_staging_is_never_reset_by_failure_or_inspect(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    def changed(phase):
        if phase=='staged':
            oid=w.git._raw(('rev-parse',source+':README.md')).strip().decode()
            w.git._raw(('update-index','--add','--cacheinfo','100644,'+oid+',external-owned.txt'))
            raise GitFailure('injected external staging')
    w.save.checkpoint=changed
    assert not save(ctx,reviewed)['ok']
    before=w._index();operation=ctx.read_state()['active_operation']
    assert operation['phase']=='recovery_required'
    assert not command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))['ok']
    assert w._index()==before and tip(remote)==source


def test_remote_race_at_actual_push_rejects_exact_lease_without_overwrite(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    tree=git(remote,'rev-parse',source+'^{tree}').strip().decode()
    advanced=w.git._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m','concurrent remote commit')).strip().decode()
    original=w.git.publish_child
    attempted=[];before=w._index();command_id=str(uuid.uuid4())
    def race(remote_url,branch,expected,commit,transport='https',ssh_auth=None):
        attempted.append(commit)
        original(remote_url,branch,source,advanced,transport,ssh_auth)
        return original(remote_url,branch,expected,commit,transport,ssh_auth)
    body=json.dumps(dict(command='native_save',command_id=command_id,
        generation=ctx.read_state()['operation_generation'],payload=dict(review_id=reviewed['review_id'],parents_ack=True,scope_ack=True))).encode()
    handler=web.create_handler(ctx);request=handler.__new__(handler)
    request.path='/native-save';request.rfile=io.BytesIO(body);request.wfile=io.BytesIO()
    request.headers=Message()
    for key,value in {'Content-Type':'application/json','Content-Length':str(len(body)), 'Accept':'application/json','X-Requested-With':'fetch'}.items():request.headers[key]=value
    statuses=[];request.send_response=statuses.append
    request.send_header=lambda *args:None;request.end_headers=lambda:None
    with mock.patch.object(w.git,'publish_child',race):request.do_POST()
    outcome=json.loads(request.wfile.getvalue())
    assert statuses==[409] and not outcome['ok'],outcome
    assert 'Code: lease_rejected' in outcome['message']
    assert ctx.read_state()['action_events'][-1]['feedback']['phase']=='not_published'
    assert len(attempted)==1 and tip(remote)==advanced and attempted[0]!=advanced
    assert w._index()==before and ctx.read_state()['active_operation'] is None
    record=ctx.read_state()['command_records'][command_id]
    assert record['status']=='terminal' and record['result']['lease_rejected'] and record['result']['published'] is False
    assert record['result']['message']==outcome['message']==ctx.read_state()['action_events'][-1]['feedback']['message']
    assert record['result']['action_feedback']['phase']=='not_published'
    assert not w.git._raw(('for-each-ref','--format=%(refname)','refs/ha-ops/native-save/')).strip()
    with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('automatic publication retry')):
        assert command(ctx,'native_prepare')['ok']
        assert review(ctx,['homeassistant/new.yaml'])['source']==advanced
        assert not command(ctx,'native_save',dict(review_id=reviewed['review_id'],parents_ack=True,scope_ack=True),command_id)['ok']
    assert tip(remote)==advanced


def test_exact_confirmed_scope_document_bytes_are_bound(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    path=w.data/'selection.json'
    path.write_bytes(path.read_bytes()+b'\n')
    before=w._index()
    outcome=save(ctx,reviewed)
    assert not outcome['ok'] and tip(remote)==source
    assert w._index()==before


def test_begin_repair_gap_immediately_revokes_save_worker_ownership(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    def repair(phase):
        if phase=='staging':ctx.operation_store.begin_repair()
    w.save.checkpoint=repair
    before=w._index()
    assert not save(ctx,reviewed)['ok']
    assert w._index()==before and tip(remote)==source
    assert ctx.read_state()['active_operation']['command']=='native_save'


def test_terminal_success_records_commit_atomically_with_cleared_fence(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml'])
    completed=ctx.operation_store.complete_native_save_operation
    observed=[]
    def inspect(*args,**kwargs):
        result=completed(*args,**kwargs)
        state=ctx.read_state();record=state['command_records'][args[0]]
        observed.append((state['active_operation'],record['status'],record['result'].get('commit')))
        return result
    with mock.patch.object(ctx.operation_store,'complete_native_save_operation',inspect):
        assert save(ctx,reviewed)['ok']
    assert observed==[(None,'terminal',tip(remote))]


@pytest.mark.parametrize('variant', ['exact','remote','extra','wrong_commit','wrong_ref','wrong_destination','bad_exit','truncated'])
def test_only_exact_local_porcelain_lease_rejection_is_proven_not_sent(variant):
    g=NativeGit();source='a'*40;commit='b'*40;remote='/fixture/remote.git'
    output=('To '+remote+'\n!\t'+commit+':refs/heads/main\t[rejected] (stale info)\nDone\n').encode()
    if variant=='remote':output=output.replace(b'[rejected]',b'[remote rejected]')
    if variant=='extra':output+=b'!\tother:refs/heads/other\t[rejected] (stale info)\n'
    if variant=='wrong_commit':output=output.replace(commit.encode(),source.encode())
    if variant=='wrong_ref':output=output.replace(b'refs/heads/main',b'refs/heads/other')
    if variant=='wrong_destination':output=output.replace(remote.encode(),b'/other')
    if variant=='truncated':output=output[:-1]
    failure=GitFailure('Git command failed',b'arbitrary stderr',output,2 if variant=='bad_exit' else 1)
    def raw(args,**kwargs):
        if 'rev-list' in args:return (commit+' '+source+'\n').encode()
        if 'merge-base' in args:return b''
        raise failure
    with mock.patch.object(g,'_publication_protocol',return_value=()), mock.patch.object(g,'_raw',raw):
        with pytest.raises(GitFailure) as caught:g.publish_child(remote,'main',source,commit,'local-test')
    assert isinstance(caught.value,PublicationLeaseRejected)==(variant=='exact')


def test_durable_local_rejection_can_finish_owned_rollback_without_network(save_fixture):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote);before=w._index()
    with mock.patch.object(w.git,'publish_child',side_effect=PublicationLeaseRejected('proven local stale lease')), mock.patch.object(w.save,'_restore_if_owned',side_effect=GitFailure('interrupted owned rollback')):
        assert not save(ctx,reviewed)['ok']
    operation=ctx.read_state()['active_operation']
    assert operation['evidence']['phase']=='rejected_local'
    with mock.patch.object(w.git,'remote_tip',side_effect=AssertionError('local rollback network')), mock.patch.object(w.git,'publish_child',side_effect=AssertionError('rollback push')):
        assert command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))['ok']
    assert ctx.read_state()['active_operation'] is None and w._index()==before and tip(remote)==source


@pytest.mark.parametrize('representation', ['string_generation', 'uppercase_command_id'])
def test_native_save_claim_normalization_never_strands_safe_refusal(save_fixture, representation):
    ctx, w, root, remote = save_fixture
    reviewed = review(ctx, ['homeassistant/new.yaml'])
    source, index = tip(remote), w._index()
    (root / 'homeassistant/new.yaml').write_text('selected became stale\n')
    request = dict(command='native_save', command_id=str(uuid.uuid4()),
                   generation=ctx.read_state()['operation_generation'],
                   payload=dict(review_id=reviewed['review_id'], parents_ack=True, scope_ack=True))
    if representation == 'string_generation':
        request['generation'] = str(request['generation'])
    else:
        request['command_id'] = request['command_id'].upper()
    refused = web.dispatch_command(ctx, 'native_save', request)
    assert not refused['ok']
    assert tip(remote) == source and w._index() == index
    assert ctx.read_state()['active_operation'] is None
    assert command(ctx, 'native_prepare')['ok']


@pytest.mark.parametrize('phase,target', [('committed', 'tracking'), ('committed', 'prepared'),
                                         ('published', 'tracking'), ('published', 'prepared')])
def test_native_save_preserves_changed_source_state_at_publication_boundaries(save_fixture, phase, target):
    ctx, w, root, remote = save_fixture
    reviewed = review(ctx, ['homeassistant/new.yaml'])
    source = tip(remote)
    tree = w.git._raw(('rev-parse', source + '^{tree}')).strip().decode()
    alternate = w.git._raw(('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
                            'commit-tree', tree, '-p', source, '-m', 'Concurrent source state')).strip().decode()
    def changed(checkpoint):
        if checkpoint == phase:
            if target == 'tracking':
                w.git._raw(('update-ref', 'refs/remotes/origin/main', alternate, source))
            else:
                value = w._prepared()
                value['source'] = alternate
                w.prepared_path.write_text(json.dumps(value))
    w.save.checkpoint = changed
    outcome = save(ctx, reviewed)
    assert not outcome['ok']
    if phase == 'committed':
        assert tip(remote) == source
    if target == 'tracking':
        assert w.git.remote_commit('main') == alternate
    else:
        assert w._prepared()['source'] == alternate
    if phase == 'published':
        assert ctx.read_state()['active_operation'] is not None


@pytest.mark.parametrize('changed_input', ['source_ref', 'prepared', 'options'])
def test_changed_source_or_route_after_staging_never_publishes(save_fixture, changed_input):
    ctx, w, root, remote = save_fixture
    reviewed = review(ctx, ['homeassistant/new.yaml'])
    source = tip(remote)
    options = ctx.load_options()
    ctx.load_options = lambda: dict(options)
    tree = w.git._raw(('rev-parse', source + '^{tree}')).strip().decode()
    other = w.git._raw(('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
        'commit-tree', tree, '-p', source, '-m', 'independent source change')).strip().decode()
    def change(phase):
        if phase != 'staged':
            return
        if changed_input == 'source_ref':
            w.git._raw(('update-ref', 'refs/remotes/origin/main', other, source))
        elif changed_input == 'prepared':
            value = json.loads(w.prepared_path.read_text())
            value['branch'] = 'different-prepared-branch'
            w.prepared_path.write_text(json.dumps(value))
        else:
            options['repo_branch'] = 'different-configured-branch'
    w.save.checkpoint = change
    outcome = save(ctx, reviewed)
    assert tip(remote) == source, 'Publication crossed a changed reviewed source/route'
    assert not outcome['ok']


def test_existing_unowned_operation_ref_is_never_overwritten_or_deleted(save_fixture):
    ctx, w, root, remote = save_fixture
    reviewed = review(ctx, ['homeassistant/new.yaml'])
    source = tip(remote)
    reference = []
    def change(phase):
        if phase == 'staged':
            operation_id = ctx.read_state()['active_operation']['command_id']
            reference.append('refs/ha-ops/native-save/' + operation_id)
            w.git._raw(('update-ref', reference[0], source))
    w.save.checkpoint = change
    outcome = save(ctx, reviewed)
    actual = w.git._raw(('rev-parse', '--verify', '--quiet', reference[0]), allowed_returncodes=(0, 1)).strip()
    assert actual == source.encode(), 'Unowned operation-ref evidence was overwritten and deleted'
    assert tip(remote) == source
    assert not outcome['ok']


def test_exclusion_does_not_publish_removal_of_refused_nonutf8_paths(save_fixture):
    ctx, w, root, remote = save_fixture
    source = remote.parent / 'source'
    blob = subprocess.run(['git', '-C', str(source), 'hash-object', '-w', '--stdin'],
        input=b'opaque fixture\n', capture_output=True, check=True).stdout.strip()
    names = [b'homeassistant/nested/nonutf8-\xff', b'homeassistant/nested/nonutf8-\xfe']
    for name in names:
        subprocess.run(['git', '-C', str(source), 'update-index', '-z', '--index-info'],
            input=b'100644 ' + blob + b'\t' + name + b'\0', capture_output=True, check=True)
    git(source, 'commit', '-m', 'Opaque managed names')
    git(source, 'push', str(remote), 'main')
    w.prepare(ctx.load_options())
    assert len([r for r in w.preview(ctx.load_options())['blocked'] if 'nonutf8' in r['path']]) == 2
    assert save(ctx, review(ctx, []), parents=False)['ok']
    w.confirm({'include': ['homeassistant'], 'exclude': ['homeassistant/nested']})
    before = tip(remote)
    reviewed = command(ctx, 'native_review_save', dict(selected=[], subject='Exclude folder'))
    if reviewed['ok']:
        save(ctx, reviewed['native_result'], parents=False)
    names_after = git(remote, 'ls-tree', '-r', '-z', '--name-only', 'main')
    assert all(name in names_after.split(b'\0') for name in names), 'Refused non-UTF8 paths were published as removals'


@pytest.mark.parametrize('wait_number', [1, 2])
@pytest.mark.parametrize('changed_input', ['tracking', 'prepared', 'options'])
def test_source_and_route_are_rechecked_after_each_prepublication_network_wait(save_fixture,wait_number,changed_input):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    options=ctx.load_options();ctx.load_options=lambda:dict(options)
    tree=w.git._raw(('rev-parse',source+'^{tree}')).strip().decode()
    alternate=w.git._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m','external source state')).strip().decode()
    original=w.git.remote_tip;calls=[]
    def waited(*args,**kwargs):
        result=original(*args,**kwargs);calls.append(result)
        if len(calls)==wait_number:
            if changed_input=='tracking':w.git._raw(('update-ref','refs/remotes/origin/main',alternate,source))
            elif changed_input=='prepared':
                changed=w._prepared();changed['source']=alternate;w.prepared_path.write_text(json.dumps(changed))
            else:options['repo_branch']='different-after-network'
        return result
    with mock.patch.object(w.git,'remote_tip',waited),mock.patch.object(w.git,'publish_child',side_effect=AssertionError('stale source publication')):
        assert not save(ctx,reviewed)['ok']
    assert tip(remote)==source and len(calls)==wait_number
    if changed_input=='prepared':assert w._prepared()['source']==alternate
    if changed_input=='tracking':assert w.git.remote_commit('main')==alternate


@pytest.mark.parametrize('partial', ['tracking', 'prepared'])
def test_inspect_resumes_only_known_own_partial_finalization(save_fixture,partial):
    ctx,w,root,remote=save_fixture
    reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    raw=w.git._raw;verify=w._verify_index
    def interrupted_raw(args,**kwargs):
        result=raw(args,**kwargs)
        if partial=='tracking' and args[:2]==('update-ref','refs/remotes/origin/main'):
            raise GitFailure('interrupted after own tracking transition')
        return result
    def interrupted_verify(prepared):
        result=verify(prepared)
        if partial=='prepared' and prepared['source']!=source:
            raise GitFailure('interrupted after own preparation transition')
        return result
    with mock.patch.object(w.git,'_raw',interrupted_raw),mock.patch.object(w,'_verify_index',interrupted_verify):
        assert not save(ctx,reviewed)['ok']
    commit=tip(remote);operation=ctx.read_state()['active_operation']
    assert commit!=source and operation['evidence']['phase']=='pushing'
    assert w.git.remote_commit('main')==commit
    assert w._prepared()['source']==(commit if partial=='prepared' else source)
    with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('Inspect repeated publication')):
        result=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
    assert result['ok'] and result['native_result']['published']
    assert ctx.read_state()['active_operation'] is None and w._prepared()['source']==commit


def test_save_never_publishes_to_unreviewed_transient_transport_branch(save_fixture):
    ctx, w, root, remote = save_fixture
    reviewed = review(ctx, ['homeassistant/new.yaml'])
    source = tip(remote)
    git(remote, 'update-ref', 'refs/heads/unreviewed-target', source)
    original_options = ctx.load_options()
    armed, reads = [False], [0]
    def options():
        if armed[0]:
            reads[0] += 1
            if reads[0] == 2:
                return {**original_options, 'repo_branch': 'unreviewed-target'}
        return dict(original_options)
    ctx.load_options = options
    def checkpoint(phase):
        if phase == 'committed':
            armed[0] = True
    w.save.checkpoint = checkpoint
    outcome = save(ctx, reviewed)
    assert git(remote, 'rev-parse', 'refs/heads/unreviewed-target').strip().decode() == source
    if outcome['ok']:
        assert w._prepared()['source'] == tip(remote)


def test_failed_operation_ref_create_never_deletes_matching_marker_unknown_ref(save_fixture):
    ctx, w, root, remote = save_fixture
    reviewed = review(ctx, ['homeassistant/new.yaml'])
    source = tip(remote)
    reference, unknown = [], []
    def collision(phase):
        if phase == 'staged':
            operation_id = ctx.read_state()['active_operation']['command_id']
            reference.append('refs/ha-ops/native-save/' + operation_id)
            tree = w.git._raw(('rev-parse', source + '^{tree}')).strip().decode()
            other = w.git._raw(('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
                'commit-tree', tree, '-p', source, '-m', 'Other local evidence',
                '-m', 'HA-Ops-Native-Save: ' + operation_id)).strip().decode()
            unknown.append(other)
            w.git._raw(('update-ref', reference[0], other))
    w.save.checkpoint = collision
    outcome = save(ctx, reviewed)
    actual = w.git._raw(('rev-parse', '--verify', '--quiet', reference[0]), allowed_returncodes=(0, 1)).strip()
    assert actual == unknown[0].encode()
    assert not outcome['ok'] and tip(remote) == source
    operation=ctx.read_state()['active_operation']
    assert operation and operation['evidence']['commit'] is None
    with mock.patch.object(w.git,'remote_tip',side_effect=AssertionError('collision recovery network')):
        assert not command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))['ok']
    assert w.git._raw(('rev-parse',reference[0])).strip()==unknown[0].encode()


@pytest.mark.parametrize('transport_number',[1,2])
def test_save_binds_first_and_final_actual_transport_before_network(save_fixture,transport_number):
    from contextlib import contextmanager
    ctx,w,root,remote=save_fixture;reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    original=w.publication_transport;query=w.git.remote_tip;entered=[];queries=[]
    @contextmanager
    def transport(options):
        with original(options) as (url,branch,mode,identity):
            entered.append(branch)
            yield url,('unreviewed-target' if len(entered)==transport_number else branch),mode,identity
    def queried(url,branch,*args):
        queries.append(branch)
        assert branch=='main'
        return query(url,branch,*args)
    with mock.patch.object(w,'publication_transport',transport),mock.patch.object(w.git,'remote_tip',queried),mock.patch.object(w.git,'publish_child',side_effect=AssertionError('mismatched route publication')):
        assert not save(ctx,reviewed)['ok']
    assert len(queries)==transport_number-1 and tip(remote)==source


def test_inspect_binds_actual_transport_before_remote_query(save_fixture):
    from contextlib import contextmanager
    ctx,w,root,remote=save_fixture;reviewed=review(ctx,['homeassistant/new.yaml'])
    def lost(phase):
        if phase=='published':raise GitFailure('lost publication response')
    w.save.checkpoint=lost;assert not save(ctx,reviewed)['ok']
    operation=ctx.read_state()['active_operation'];commit=tip(remote)
    @contextmanager
    def transport(options):yield str(remote),'unreviewed-target','local-test',None
    with mock.patch.object(w,'publication_transport',transport),mock.patch.object(w.git,'remote_tip',side_effect=AssertionError('mismatched Inspect query')):
        result=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
    assert not result['ok'] and tip(remote)==commit
    assert ctx.read_state()['active_operation']['command_id']==operation['command_id']


def test_unproven_ref_creation_crash_gap_remains_preserved_and_fenced(save_fixture):
    ctx,w,root,remote=save_fixture;reviewed=review(ctx,['homeassistant/new.yaml']);source=tip(remote)
    original=w.git._raw;created=[]
    def crash(args,**kwargs):
        result=original(args,**kwargs)
        if args[0]=='update-ref' and args[1].startswith('refs/ha-ops/native-save/') and len(args)==4:
            created.append((args[1],args[2]));raise GitFailure('interrupted before durable ref ownership')
        return result
    with mock.patch.object(w.git,'_raw',crash):assert not save(ctx,reviewed)['ok']
    operation=ctx.read_state()['active_operation'];ref,commit=created[0]
    assert operation['evidence']['commit'] is None and original(('rev-parse',ref)).strip()==commit.encode()
    with mock.patch.object(w.git,'remote_tip',side_effect=AssertionError('unproven ref recovery network')):
        assert not command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))['ok']
    assert original(('rev-parse',ref)).strip()==commit.encode() and tip(remote)==source


def test_selected_directory_only_save_preserves_child_blobs_and_unselected_parents(save_fixture):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml','homeassistant/new.yaml']))['ok']
    before=tip(remote);folder=root/'homeassistant';folder.chmod(0o750)
    index_before=w._index()
    preview=command(ctx,'native_preview',{'direction':'save'})
    assert preview['ok'],preview
    row=next(row for row in preview['native_result']['patches'] if row['path']=='homeassistant')
    assert row['entry_kind']=='directory' and row['metadata']['before']['mode']!=row['metadata']['after']['mode']
    assert 'homeassistant/configuration.yaml' not in {r['path'] for r in preview['native_result']['patches']}
    result=command(ctx,'native_review_save',dict(selected=[],selected_directories=['homeassistant'],subject='Record exact directory metadata',preview_ticket=preview['native_result']['ticket']))
    assert result['ok'],result
    assert not result['native_result']['files'] and not result['native_result']['parent_required']
    assert save(ctx,result['native_result'],parents=False)['ok']
    assert git(remote,'rev-parse',before+':homeassistant')==git(remote,'rev-parse','main:homeassistant')
    entries={r.path:r for r in Manifest.parse(git(remote,'show','main:.ha-ops/permissions.json')).entries}
    assert entries[b'homeassistant'].mode==0o750 and folder.stat().st_mode&0o7777==0o750


def test_file_save_parent_ack_does_not_grant_existing_directory(save_fixture):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml']))['ok']
    old=git(remote,'show','main:.ha-ops/permissions.json')
    (root/'homeassistant').chmod(0o750)
    (root/'homeassistant/configuration.yaml').write_text('another version\n')
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml']),parents=True)['ok']
    assert git(remote,'show','main:.ha-ops/permissions.json')==old


@pytest.mark.parametrize('directories',[['homeassistant/new.yaml'],['homeassistant'],['homeassistant','homeassistant'],['homeassistant/.storage/auth'],['../escape'],False,None])
def test_directory_review_forgery_refuses_without_writes(save_fixture,directories):
    ctx,w,root,remote=save_fixture
    before=fingerprint(root),w._index(),tip(remote)
    result=command(ctx,'native_review_save',dict(selected=[],selected_directories=directories,subject='Refuse forged directory'))
    assert not result['ok'],result
    assert (fingerprint(root),w._index(),tip(remote))==before


def test_selected_directory_save_staging_drift_preserves_remote(save_fixture):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml']))['ok']
    folder=root/'homeassistant';folder.chmod(0o750);before=tip(remote)
    reviewed=command(ctx,'native_review_save',dict(selected=[],selected_directories=['homeassistant'],subject='Record folder'))
    assert reviewed['ok'],reviewed
    def drift(phase):
        if phase=='staged':folder.chmod(0o700)
    w.save.checkpoint=drift
    result=save(ctx,reviewed['native_result'])
    assert not result['ok'] and tip(remote)==before,result


def test_mixed_selected_directory_save_keeps_unselected_parent_and_child(save_fixture):
    ctx,w,root,remote=save_fixture
    stable='homeassistant/nested/stable.yaml';(root/stable).write_bytes(b'stable child\n')
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml',stable]))['ok']
    baseline=tip(remote);before={r.path:r for r in Manifest.parse(git(remote,'show','main:.ha-ops/permissions.json')).entries}
    (root/'homeassistant').chmod(0o700);(root/'homeassistant/nested').chmod(0o750)
    (root/'homeassistant/configuration.yaml').write_bytes(b'mixed selected change\n')
    reviewed=command(ctx,'native_review_save',dict(selected=['homeassistant/configuration.yaml'],selected_directories=['homeassistant/nested'],subject='Record exact mixed selection'))
    assert reviewed['ok'],reviewed
    result=save(ctx,reviewed['native_result'],parents=True);assert result['ok'],result
    after={r.path:r for r in Manifest.parse(git(remote,'show','main:.ha-ops/permissions.json')).entries}
    assert after[b'homeassistant']==before[b'homeassistant']
    assert after[b'homeassistant/nested'].mode==0o750 and after[stable.encode()]==before[stable.encode()]
    assert git(remote,'rev-parse',baseline+':'+stable)==git(remote,'rev-parse','main:'+stable)
    assert (root/stable).read_bytes()==b'stable child\n'


@pytest.mark.parametrize('mode',[0o700,0o755])
def test_directory_display_ticket_rejects_changed_or_disappeared_delta(save_fixture,mode):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml']))['ok']
    (root/'homeassistant').chmod(0o750)
    displayed=command(ctx,'native_preview',{'direction':'save'})
    assert displayed['ok'],displayed
    ticket=displayed['native_result']['ticket']
    with pytest.raises(GitFailure,match='no content diff'):
        w.preview_file(ctx.load_options(),ctx.read_state()['operation_generation'],ctx.addon_version(),ticket,'save','homeassistant')
    (root/'homeassistant').chmod(mode)
    result=command(ctx,'native_review_save',dict(selected=[],selected_directories=['homeassistant'],subject='Reject stale folder review',preview_ticket=ticket))
    assert not result['ok'] and any(reason in result['message'] for reason in ('stale','no confirmed attribute change')),result


@pytest.mark.parametrize('boundary',['checkpoint','source','owner','route','scope'])
def test_directory_save_final_publication_gate_refuses_before_dispatch(save_fixture,boundary):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml']))['ok']
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_save',dict(selected=[],selected_directories=['homeassistant'],subject='Exact final folder witness'))
    assert reviewed['ok'],reviewed
    before=tip(remote);index=w._index();changed=[];at_push=[]
    source=w.save._source_fresh;owner=w.save._owner;route=w.save._bound_route
    def drift():
        if changed:return
        changed.append(True)
        if boundary=='scope':
            raw=json.loads(w._read_file(w.data,b'selection.json'));raw['exclude']=['homeassistant/nested']
            (w.data/'selection.json').write_text(json.dumps(raw))
        else:folder.chmod(0o700)
    def checkpoint(phase):
        if phase=='pushing':
            at_push.append(True)
            if boundary in {'checkpoint','scope'}:drift()
    def fresh(*args,**kwargs):
        result=source(*args,**kwargs)
        if at_push and boundary=='source':drift()
        return result
    def owned(*args,**kwargs):
        result=owner(*args,**kwargs)
        if at_push and boundary=='owner':drift()
        return result
    def routed(*args,**kwargs):
        result=route(*args,**kwargs)
        if at_push and boundary=='route':drift()
        return result
    w.save.checkpoint=checkpoint
    with mock.patch.object(w.save,'_source_fresh',side_effect=fresh),mock.patch.object(w.save,'_owner',side_effect=owned),mock.patch.object(w.save,'_bound_route',side_effect=routed),mock.patch.object(w.git,'publish_child',side_effect=AssertionError('stale directory was published')) as publish:
        result=save(ctx,reviewed['native_result'])
    assert changed and not result['ok'] and not publish.called,result
    assert tip(remote)==before and w._index()==index and ctx.read_state()['active_operation'] is None
    assert not w.git._raw(('for-each-ref','--format=%(refname)','refs/ha-ops/native-save/')).strip()
    if boundary!='scope':assert folder.stat().st_mode&0o7777==0o700


@pytest.mark.parametrize('revocation',['readiness','generation'])
def test_final_directory_witness_cannot_outlive_save_operation_authority(save_fixture,revocation):
    ctx,w,root,remote=save_fixture
    assert save(ctx,review(ctx,['homeassistant/configuration.yaml']))['ok']
    folder=root/'homeassistant';folder.chmod(0o750)
    reviewed=command(ctx,'native_review_save',dict(selected=[],selected_directories=['homeassistant'],subject='Final operation authority'))
    assert reviewed['ok'],reviewed
    before=tip(remote);witness=w.save._expect_directory_witnesses;captured={}
    def revoke(record):
        result=witness(record)
        captured['index']=w._index()
        captured['refs']=w.git._raw(('for-each-ref','--format=%(refname) %(objectname)','refs/ha-ops/native-save/'))
        if revocation=='readiness':ctx.operation_store.begin_repair()
        else:ctx.operation_store.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
        return result
    with mock.patch.object(w.save,'_expect_directory_witnesses',side_effect=revoke),mock.patch.object(w.git,'publish_child',side_effect=AssertionError('revoked publication dispatched')) as publish,mock.patch.object(w.save,'_restore_if_owned',side_effect=AssertionError('revoked worker reset index')) as restore,mock.patch.object(w.save,'_release_ref',side_effect=AssertionError('revoked worker deleted ref')) as release:
        result=save(ctx,reviewed['native_result'])
    assert captured and not result['ok'] and 'ownership' in result['message'].lower(),result
    assert not publish.called and not restore.called and not release.called
    assert tip(remote)==before and w._index()==captured['index']
    assert w.git._raw(('for-each-ref','--format=%(refname) %(objectname)','refs/ha-ops/native-save/'))==captured['refs']
    assert ctx.read_state()['active_operation'] and folder.stat().st_mode&0o7777==0o750


def candidate_review(ctx, path, result, direction='save', revision=1):
    """Use the same native immutable reader and command boundary as the UI."""
    preview = command(ctx, 'native_preview', {'direction': direction})
    assert preview['ok'], preview
    ticket = preview['native_result']['ticket']
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=ticket, direction=direction, path=path))
    assert read['ok'] and read.get('snapshot'), read
    candidate = dict(path=path, identity=read['snapshot']['identity'], revision=revision, result=result, result_exists=True)
    payload = dict(selected=[path], preview_ticket=ticket, candidates=[candidate])
    if direction == 'save':
        payload['subject'] = 'Commit exact selected Result'
    reviewed = command(ctx, 'native_review_' + direction, payload)
    return reviewed, read['snapshot'], payload


@pytest.mark.parametrize('result', ['accepted: yes\nmanual: keep\n', '\ufeffaccepted: yes\r\nmanual: keep', 'old\n'])
def test_candidate_save_exact_result_no_source_fallback(save_fixture, result):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    (root / path).write_bytes(b'accepted: yes\nomitted: source only\n')
    before = fingerprint(root)
    reviewed, snapshot, payload = candidate_review(ctx, path, result)
    assert reviewed['ok'], reviewed
    # Caller payload changes cannot change the immutable reviewed candidate.
    payload['candidates'][0]['result'] = 'forged: later\n'
    outcome = save(ctx, reviewed['native_result'])
    assert outcome['ok'], outcome
    assert git(remote, 'show', tip(remote) + ':' + path) == result.encode()
    assert fingerprint(root) == before
    assert git(remote, 'show', tip(remote) + ':README.md') == b'repository only\n'
    assert snapshot['H'] != result
    assert not save(ctx, reviewed['native_result'])['ok']


def test_candidate_save_stale_and_invalid_refuse_before_effect(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    baseline = tip(remote)
    reviewed, snapshot, payload = candidate_review(ctx, path, 'valid: [\n')
    assert not reviewed['ok'] and w.save.reviewed is None
    assert path in reviewed['message'] and 'line' in reviewed['message'] and 'valid: [' not in reviewed['message']
    payload['candidates'][0]['result'] = 'valid: true\n'
    (root / path).write_text('newer: live\n')
    stale = command(ctx, 'native_review_save', payload)
    assert not stale['ok'] and tip(remote) == baseline
    reviewed, _, _ = candidate_review(ctx, path, 'valid: true\n')
    assert reviewed['ok'], reviewed
    (root / path).write_text('changed: after review\n')
    refused = save(ctx, reviewed['native_result'])
    assert not refused['ok'] and tip(remote) == baseline
    assert (root / path).read_text() == 'changed: after review\n'


@pytest.mark.parametrize('mutate', [
    lambda c: dict(c, extra=True),
    lambda c: dict(c, revision=True),
    lambda c: dict(c, identity='fixture-forgery'),
    lambda c: dict(c, result='a\r\nb\n'),
    lambda c: dict(c, result='a' * 65537),
    lambda c: dict(c, path='homeassistant/../outside.yaml'),
])
def test_candidate_exact_schema_and_bytes_refuse(save_fixture, mutate):
    ctx, w, root, remote = save_fixture
    reviewed, snapshot, payload = candidate_review(ctx, 'homeassistant/configuration.yaml', 'valid: true\n')
    assert reviewed['ok'], reviewed
    before, remote_before = fingerprint(root), tip(remote)
    payload['candidates'] = [mutate(payload['candidates'][0])]
    result = command(ctx, 'native_review_save', payload)
    assert not result['ok'] and w.save.reviewed is None
    assert fingerprint(root) == before and tip(remote) == remote_before


def test_candidate_reader_is_immutable_bounded_and_no_effect(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    preview = command(ctx, 'native_preview', {'direction': 'save'})['native_result']
    state = ctx.read_state(); before = fingerprint(root); index = w._index()
    request = dict(ticket=preview['ticket'], direction='save', path=path)
    read = web.dispatch_command(ctx, 'native_preview_file', request)
    assert read['ok'] and read['snapshot']['H'] == (root / path).read_text()
    assert read['snapshot']['G'] == git(remote, 'show', tip(remote) + ':' + path).decode()
    after=ctx.read_state();diagnostic={'action_events','action_event_sequence','action_events_evicted','action_stdout_dropped','state_revision'}
    assert {k:v for k,v in after.items() if k not in diagnostic}=={k:v for k,v in state.items() if k not in diagnostic}
    assert after['state_revision']-state['state_revision']==after.get('action_event_sequence',0)-state.get('action_event_sequence',0)+after.get('action_stdout_dropped',0)-state.get('action_stdout_dropped',0)
    assert fingerprint(root) == before and w._index() == index
    (root / path).write_text('newer: source\n')
    assert not web.dispatch_command(ctx, 'native_preview_file', request)['ok']
    # The candidate request parser rejects duplicates before any command claim.
    with pytest.raises(ValueError):
        json.loads('{"selected":[],"selected":[]}', object_pairs_hook=web.unique_json_fields)


def test_candidate_uncertain_publication_inspects_exact_result_without_replay(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'; result = 'manual: exact reviewed Result\n'
    reviewed, _, _ = candidate_review(ctx, path, result)
    assert reviewed['ok'], reviewed
    publish = w.git.publish_child; sent = []
    def uncertain(*args, **kwargs):
        sent.append(args)
        publish(*args, **kwargs)
        raise OSError('Owned lost publication response')
    with mock.patch.object(w.git, 'publish_child', side_effect=uncertain):
        outcome = save(ctx, reviewed['native_result'])
    assert not outcome['ok'] and len(sent) == 1
    assert git(remote, 'show', tip(remote) + ':' + path) == result.encode()
    operation = ctx.read_state()['active_operation']
    assert operation['evidence']['expected'] and operation['evidence']['review_digest']
    inspected = command(ctx, 'native_inspect_save', dict(operation_id=operation['command_id']))
    assert inspected['ok'], inspected
    assert len(sent) == 1 and ctx.read_state()['active_operation'] is None


def test_candidate_materialization_preserves_foreign_index(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'; result = 'manual: exact Result\n'
    reviewed, _, _ = candidate_review(ctx, path, result)
    assert reviewed['ok'], reviewed
    before = tip(remote); raw = w.git._raw
    foreign = raw(('hash-object', '-w', '--stdin', '--no-filters'), input_bytes=b'foreign: index owner\n').strip().decode()
    armed = [True]
    def mutate(command_args, **kwargs):
        value = raw(command_args, **kwargs)
        if armed[0] and command_args == ('hash-object', '-w', '--stdin', '--no-filters') and kwargs.get('input_bytes') == result.encode():
            armed[0] = False
            raw(('update-index', '--cacheinfo', '100644,' + foreign + ',' + path))
        return value
    with mock.patch.object(w.git, '_raw', side_effect=mutate):
        outcome = save(ctx, reviewed['native_result'])
    assert not outcome['ok'] and tip(remote) == before
    assert foreign.encode() in raw(('ls-files', '--stage', '--', path))


@pytest.mark.parametrize('wait', ['first_entries', 'final_entries', 'initial_index', 'final_index'])
def test_candidate_staging_rechecks_owner_after_index_observations(save_fixture, wait):
    ctx, w, root, remote = save_fixture
    reviewed, _, _ = candidate_review(ctx, 'homeassistant/configuration.yaml', 'manual: selected\n')
    assert reviewed['ok'], reviewed
    before_index, before_remote = w._index(), tip(remote)
    original_entries, original_index, raw = w.save._index_entries, w._index, w.git._raw
    counts = dict(entries=0, index=0); revoked = [False]; mutations = []
    def observe(kind, value):
        if ctx.read_state().get('active_operation') and not revoked[0]:
            counts[kind] += 1
            chosen = ('entries', 1 if wait == 'first_entries' else 2) if wait.endswith('entries') else ('index', 1 if wait == 'initial_index' else 2)
            if (kind, counts[kind]) == chosen:
                ctx.operation_store.begin_repair()
                revoked[0] = True
        return value
    def entries(*args):
        return observe('entries', original_entries(*args))
    def index():
        return observe('index', original_index())
    def spy(command_args, **kwargs):
        if revoked[0] and (command_args[0] == 'update-index' or command_args[:2] == ('hash-object', '-w')):
            mutations.append(command_args)
        return raw(command_args, **kwargs)
    with mock.patch.object(w.save, '_index_entries', side_effect=entries), mock.patch.object(w, '_index', side_effect=index), mock.patch.object(w.git, '_raw', side_effect=spy):
        outcome = save(ctx, reviewed['native_result'])
    assert revoked[0] and not outcome['ok']
    assert mutations == []
    assert w._index() == before_index and tip(remote) == before_remote


def test_per_file_reload_refreshes_only_candidate_proof_and_rejects_later_change(save_fixture):
    import copy
    ctx, w, root, remote = save_fixture
    path, other = 'homeassistant/configuration.yaml', 'homeassistant/new.yaml'
    reviewed, old, payload = candidate_review(ctx, path, 'manual: preserved\n')
    assert reviewed['ok'], reviewed
    ticket = payload['preview_ticket']; original = w.display_previews[ticket]
    frozen_details, frozen_evidence = copy.deepcopy(original['details']), copy.deepcopy(original['evidence'])
    other_before = (root / other).read_bytes()
    (root / path).write_text(old['H'] + 'external_disjoint: fresh\n')
    assert not command(ctx, 'native_review_save', payload)['ok']
    fresh = web.dispatch_command(ctx, 'native_reload_file', dict(ticket=ticket, direction='save', path=path))
    assert fresh['ok'], fresh
    fresh = fresh['snapshot']; assert fresh['H'].endswith('external_disjoint: fresh\n') and fresh['G'] == old['G']
    assert original['details'] == frozen_details and original['evidence'] == frozen_evidence
    assert set(original['candidate_files']) == {path} and (root / other).read_bytes() == other_before
    payload['candidates'][0]['identity'] = fresh['identity']
    accepted = command(ctx, 'native_review_save', payload); assert accepted['ok'], accepted
    assert save(ctx, accepted['native_result'])['ok']
    assert git(remote, 'show', tip(remote) + ':' + path) == b'manual: preserved\n'


def test_per_file_reload_proof_does_not_authorize_later_live_change(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    reviewed, old, payload = candidate_review(ctx, path, 'manual: selected\n')
    (root / path).write_text('external: first\n')
    read = web.dispatch_command(ctx, 'native_reload_file', dict(ticket=payload['preview_ticket'], direction='save', path=path))
    assert read['ok'], read
    payload['candidates'][0]['identity'] = read['snapshot']['identity']
    (root / path).write_text('external: newer after Reload\n')
    refused = command(ctx, 'native_review_save', payload)
    assert not refused['ok'] and (root / path).read_text() == 'external: newer after Reload\n'


@pytest.mark.parametrize('control', ['scope', 'permissions'])
def test_candidate_save_control_hash_wait_rechecks_owner_before_cacheinfo(save_fixture, control):
    ctx, w, root, remote = save_fixture
    reviewed, _, _ = candidate_review(ctx, 'homeassistant/configuration.yaml', 'manual: selected\n')
    assert reviewed['ok'], reviewed
    record = w.save.reviewed
    chosen = record['scope'] if control == 'scope' else record['permissions'][1]
    raw = w.git._raw; before_remote = tip(remote); revoked = [False]; at_revoke = []; writes = []
    def spy(command_args, **kwargs):
        if revoked[0] and command_args[0] == 'update-index':
            writes.append(command_args)
        result = raw(command_args, **kwargs)
        if not revoked[0] and command_args == ('hash-object', '-w', '--stdin', '--no-filters') and kwargs.get('input_bytes') == chosen:
            at_revoke.append(w._index())
            ctx.operation_store.begin_repair(); revoked[0] = True
        return result
    with mock.patch.object(w.git, '_raw', side_effect=spy):
        outcome = save(ctx, reviewed['native_result'])
    assert revoked[0] and not outcome['ok'] and writes == []
    assert w._index() == at_revoke[0] and tip(remote) == before_remote


@pytest.mark.parametrize('content_change', [False, True])
def test_git_executable_delta_uses_whole_file_save_not_cm6(save_fixture, content_change):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    (root / path).write_text('changed: true\n' if content_change else 'old\n')
    (root / path).chmod(0o755)
    w.git._raw(('config', 'core.filemode', 'true'))
    preview = command(ctx, 'native_preview', {'direction':'save'})['native_result']
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=preview['ticket'],direction='save',path=path))
    assert read['ok'] and 'snapshot' not in read
    assert 'executable-mode change' in read['cm6_reason']
    reviewed = review(ctx, [path])
    assert save(ctx, reviewed)['ok']
    assert git(remote, 'ls-tree', tip(remote), '--', path).startswith(b'100755 blob ')
    assert git(remote, 'show', tip(remote) + ':' + path) == (root / path).read_bytes()
    remaining = command(ctx, 'native_preview', {'direction':'save'})['native_result']['patches']
    assert all(row['path'] != path for row in remaining)


def test_ignored_exec_bit_does_not_invent_git_mode_delta(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    (root / path).write_text('changed: true\n'); (root / path).chmod(0o755)
    w.git._raw(('config', 'core.filemode', 'false'))
    preview = command(ctx, 'native_preview', {'direction':'save'})['native_result']
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=preview['ticket'],direction='save',path=path))
    assert read['ok'] and read.get('snapshot'), read
    assert 'old mode' not in read['file']['patch']


def test_cached_candidate_refuses_later_exec_mode_change_without_dropping_result(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    reviewed, snapshot, payload = candidate_review(ctx, path, 'manual: retained\n')
    assert reviewed['ok'], reviewed
    (root / path).chmod(0o755)
    request = dict(ticket=payload['preview_ticket'],direction='save',path=path)
    refreshed = web.dispatch_command(ctx, 'native_reload_file', request)
    assert not refreshed['ok'] and 'executable-mode change' in refreshed['message']
    assert not command(ctx, 'native_review_save', payload)['ok']
    assert payload['candidates'][0]['result'] == 'manual: retained\n'
    fresh_ticket = command(ctx, 'native_preview', {'direction':'save'})['native_result']['ticket']
    read = web.dispatch_command(ctx, 'native_preview_file', dict(request,ticket=fresh_ticket))
    assert read['ok'] and 'snapshot' not in read and 'executable-mode' in read['cm6_reason']


def test_new_candidate_json_real_save_checkpoint(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/.vscode/settings.json'
    (root / path).parent.mkdir()
    source = b'{"accepted": true, "omitted": "source only"}\n'
    (root / path).write_bytes(source)
    result = '{"accepted": true, "manual": "kept"}\n'
    reviewed, snapshot, _ = candidate_review(ctx, path, result)
    assert snapshot['H_exists'] is True and snapshot['G_exists'] is False
    assert reviewed['ok'], reviewed
    assert 'new file mode' in reviewed['native_result']['files'][0]['patch']
    outcome = save(ctx, reviewed['native_result'])
    assert outcome['ok'], outcome
    assert git(remote, 'cat-file', 'blob', tip(remote) + ':' + path) == result.encode()
    assert (root / path).read_bytes() == source
    assert git(remote, 'show', tip(remote) + ':README.md') == b'repository only\n'


@pytest.mark.parametrize('exists', [False, True])
def test_new_candidate_empty_intent_never_falls_back(save_fixture, exists):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/new.yaml'
    reviewed, snapshot, payload = candidate_review(ctx, path, '')
    payload['candidates'][0]['result_exists'] = exists
    reviewed = command(ctx, 'native_review_save', payload)
    assert reviewed['ok'], reviewed
    assert bool(reviewed['native_result']['files']) == exists
    outcome = save(ctx, reviewed['native_result'])
    assert outcome['ok'], outcome
    names = git(remote, 'ls-tree', '-r', '--name-only', tip(remote)).splitlines()
    assert (path.encode() in names) == exists
    manifest = Manifest.parse(git(remote, 'show', tip(remote) + ':.ha-ops/permissions.json'))
    assert any(r.path == path.encode() for r in manifest.entries) == exists
    if exists:
        assert git(remote, 'cat-file', 'blob', tip(remote) + ':' + path) == b''
    else:
        before = tip(remote)
        _, _, payload = candidate_review(ctx, path, '')
        payload['candidates'][0]['result_exists'] = False
        reviewed = command(ctx, 'native_review_save', payload)
        assert reviewed['ok'], reviewed
        outcome = save(ctx, reviewed['native_result'])
        assert outcome['ok'] and not outcome['native_result']['published'], outcome
        assert tip(remote) == before


@pytest.mark.parametrize('existence', [None, 0, 1, 'true', [], {}])
def test_candidate_existence_schema_is_strict(save_fixture, existence):
    ctx, w, root, remote = save_fixture
    reviewed, _, payload = candidate_review(ctx, 'homeassistant/configuration.yaml', 'manual: kept\n')
    before = tip(remote)
    payload['candidates'][0]['result_exists'] = existence
    refused = command(ctx, 'native_review_save', payload)
    assert not refused['ok'] and tip(remote) == before


@pytest.mark.parametrize('path,result,existence', [
    ('homeassistant/configuration.yaml', '', False),
    ('homeassistant/new.yaml', 'source: no fallback\n', False),
    ('homeassistant/.vscode/settings.json', '', True),
])
def test_candidate_invalid_absence_and_empty_json_refuse(save_fixture, path, result, existence):
    ctx, w, root, remote = save_fixture
    if path.endswith('.json'):
        (root / path).parent.mkdir()
        (root / path).write_text('{}\n')
    reviewed, snapshot, payload = candidate_review(ctx, path, result)
    payload['candidates'][0]['result_exists'] = existence
    before = tip(remote)
    refused = command(ctx, 'native_review_save', payload)
    assert not refused['ok'] and tip(remote) == before


def test_new_candidate_snapshot_rejects_target_appearance_during_read(save_fixture):
    from native_candidate import snapshot
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/nested/deleted.yaml'
    # This Git-to-HA destination is absent, with a pinned regular source.
    preview = command(ctx, 'native_preview', {'direction': 'apply'})['native_result']
    raw = w.git._raw
    def appeared(args, **kwargs):
        value = raw(args, **kwargs)
        if args[:2] == ('cat-file', 'blob'):
            (root / path).write_bytes(b'')
        return value
    with mock.patch.object(w.git, '_raw', side_effect=appeared):
        with pytest.raises(GitFailure, match='stale|changed'):
            snapshot(w, ctx.load_options(), ctx.read_state()['operation_generation'], ctx.addon_version(), preview['ticket'], 'apply', path)
    assert (root / path).read_bytes() == b''


def test_existing_candidate_empty_result_is_not_deletion(save_fixture):
    ctx, w, root, remote = save_fixture
    path = 'homeassistant/configuration.yaml'
    reviewed, snapshot, _ = candidate_review(ctx, path, '')
    assert snapshot['G_exists'] is True and reviewed['ok'], reviewed
    assert save(ctx, reviewed['native_result'])['ok']
    assert path.encode() in git(remote, 'ls-tree', '-r', '--name-only', tip(remote)).splitlines()
    assert git(remote, 'cat-file', 'blob', tip(remote) + ':' + path) == b''


def test_mixed_no_create_save_omits_file_parent_and_manifest(save_fixture):
    ctx, w, root, remote = save_fixture
    skipped = 'homeassistant/.vscode/settings.json'
    (root / skipped).parent.mkdir()
    (root / skipped).write_text('{"do_not_copy": true}\n')
    reviewed, _, payload = candidate_review(ctx, skipped, '{}\n')
    no_create = dict(payload['candidates'][0], result='', result_exists=False)
    selected = 'homeassistant/configuration.yaml'
    reviewed, _, payload = candidate_review(ctx, selected, 'manual: only selected\n')
    # Both files share the newly displayed complete Preview.
    ticket = payload['preview_ticket']
    read = web.dispatch_command(ctx, 'native_preview_file', dict(ticket=ticket, direction='save', path=skipped))
    no_create['identity'] = read['snapshot']['identity']
    payload['selected'].append(skipped); payload['candidates'].append(no_create)
    reviewed = command(ctx, 'native_review_save', payload)
    assert reviewed['ok'], reviewed
    assert [row['path'] for row in reviewed['native_result']['files']] == [selected]
    assert save(ctx, reviewed['native_result'])['ok']
    names = git(remote, 'ls-tree', '-r', '--name-only', tip(remote)).splitlines()
    assert skipped.encode() not in names
    manifest = Manifest.parse(git(remote, 'show', tip(remote) + ':.ha-ops/permissions.json'))
    assert all(not row.path.startswith(b'homeassistant/.vscode') for row in manifest.entries)
    assert (root / skipped).read_text() == '{"do_not_copy": true}\n'


def test_exact_file_track_plaintext_checkpoint_and_folder_exception(save_fixture):
    from native_scope import NativeScope, Selection
    ctx,w,root,remote=save_fixture
    path='homeassistant/new.yaml';before=fingerprint(root);index=w._index();old=tip(remote)
    w.confirm(dict(include=[],exclude=[],file_include=[path],file_exclude=[]))
    assert w._index()==index and tip(remote)==old and fingerprint(root)==before
    preview=w.preview(ctx.load_options())
    assert [row['path'] for row in preview['patches']]==[path]
    result=review(ctx,[path]);assert save(ctx,result)['ok']
    commit=tip(remote)
    assert git(remote,'show',commit+':'+path)==b'added\n'
    assert NativeScope(w.data,root).load().file_include==(path,)
    assert Selection.parse(git(remote,'show',commit+':.ha-ops/selection.json')).file_include==(path,)
    assert fingerprint(root)==before
    w.confirm(dict(include=['homeassistant'],exclude=['homeassistant/nested'],file_include=['homeassistant/nested/keep.tmp'],file_exclude=[path]))
    scope=w.scope.load()
    assert not scope.selected(path) and scope.selected('homeassistant/configuration.yaml')
    assert scope.selected('homeassistant/nested/keep.tmp') and not scope.selected('homeassistant/nested/other.yaml')
    result=review(ctx,['homeassistant/configuration.yaml','homeassistant/nested/keep.tmp']);assert path in result['exclusions'];assert save(ctx,result)['ok']
    commit=tip(remote)
    assert path.encode() not in git(remote,'ls-tree','-r','--name-only',commit).splitlines()
    assert git(remote,'show',commit+':homeassistant/nested/keep.tmp')==(root/'homeassistant/nested/keep.tmp').read_bytes()
    assert fingerprint(root)==before


def test_exact_exclusion_owns_existing_source_file_without_legacy_scope(save_fixture):
    ctx,w,root,remote=save_fixture
    path='homeassistant/configuration.yaml';before=fingerprint(root)
    w.confirm(dict(include=[],exclude=[],file_include=[],file_exclude=[path]))
    result=review(ctx,[]);assert path in result['exclusions'];assert save(ctx,result)['ok']
    assert path.encode() not in git(remote,'ls-tree','-r','--name-only',tip(remote)).splitlines()
    assert fingerprint(root)==before


def test_selection_rule_diagnostic_witnesses_are_bounded_and_review_owned():
    import action_logging
    path='homeassistant/absent'
    selection=dict(version=1,include=['homeassistant'],exclude=[path])
    proposal=dict(selection=selection,encryption=[])
    assert action_logging.runtime_input_paths(action_logging.diagnostic_inputs({'proposal':proposal}))=={path}
    review=dict(nonce='current-review',public=dict(files=[]),proposal=proposal)
    assert action_logging.runtime_input_paths(action_logging.diagnostic_inputs({'review_id':'current-review'},review))=={path}
    assert not action_logging.runtime_input_paths(action_logging.diagnostic_inputs({'review_id':'stale-review'},review))
    for malformed in [dict(selection,version=True),dict(selection,exclude=[path]*2001),dict(selection,exclude=['homeassistant/'+'x'*513]),dict(selection,exclude=['homeassistant/\ud800']),dict(selection,extra='DO-NOT-PERSIST')]:
        observed=action_logging.diagnostic_inputs({'proposal':dict(selection=malformed,encryption=[])})
        assert not action_logging.runtime_input_paths(observed)
        assert 'DO-NOT-PERSIST' not in json.dumps(observed)
    assert not action_logging.runtime_input_paths({'selection':[path]*2001})


@pytest.mark.parametrize('fault,code',[('schema','proposal_invalid'),('duplicate','proposal_invalid'),('subset','subset_invalid'),('plain-key','proposal_invalid'),('key-choice','key_invalid'),('ack','proposal_invalid'),('budget','budget_exceeded')])
def test_selection_diagnostic_expected_producers_keep_distinct_safe_contract(save_fixture,fault,code):
    from test_native_encryption import selection_proposal
    from native_encryption import request_scope
    ctx,w,root,remote=save_fixture;source=tip(remote);logs=[];ctx.log=logs.append;path='homeassistant/new.yaml'
    with request_scope('expected-diagnostic',lambda:None):
        proposal=selection_proposal(w,source,w.scope.load())
        if fault=='schema':proposal['extra']='DO-NOT-LOG-REQUEST-CONTENT'
        elif fault=='duplicate':proposal['encryption']=[dict(path=path,encrypted=False,key_id=None)]*2
        elif fault=='subset':proposal['encryption']=[dict(path='addon_configs/fixture/file.yaml',encrypted=False,key_id=None)]
        elif fault=='plain-key':proposal['encryption']=[dict(path=path,encrypted=False,key_id='DO-NOT-LOG-KEY-IDENTITY')]
        elif fault=='key-choice':proposal['encryption']=[dict(path=path,encrypted=True,key_id='DO-NOT-LOG-KEY-IDENTITY')]
        elif fault=='ack':proposal['plaintext']=[path]
        before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.pending),dict(w.encryption.plaintext_ack))
        from contextlib import nullcontext
        patch=mock.patch('native_save.MAX_REVIEW',64) if fault=='budget' else nullcontext()
        with patch:result=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Expected diagnostic producer',proposal=proposal))
        assert not result['ok'];feedback=result['encryption_feedback'];assert feedback['code']==code,result
        assert feedback['phase']=='pre_effect' and feedback['stage'] and feedback['action']
        state=ctx.read_state();record=state['command_records'][feedback['command_id']]['result'];assert result['message']==feedback['message']==record['message']
        import action_logging
        assert action_logging.wait_for_stdout()
        assert feedback['message'] in logs[-1]
        assert ctx.read_state()['action_events'][-1]['feedback']['message']==feedback['message']
        assert 'DO-NOT-LOG' not in json.dumps([result,state,logs])
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.pending,w.encryption.plaintext_ack)==before
        if fault=='budget':assert feedback['context']['resource']=='proposal_bytes' and feedback['context']['limit']==64


def test_selection_diagnostic_snapshot_reprojects_only_current_strict_metadata(save_fixture):
    import copy
    import state as state_store
    from native_encryption import request_scope
    from test_native_encryption import selection_proposal
    ctx,w,root,remote=save_fixture;path='homeassistant/configuration.yaml'
    with request_scope('snapshot-projection',lambda:None):
        failure=GitFailure('DO-NOT-RESTORE-RAW-MESSAGE',diagnostic_code='file_missing',diagnostic_context={'path':path})
        with mock.patch.object(w.save,'_selection_inputs',side_effect=failure):outcome=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Snapshot diagnostic boundary',proposal=selection_proposal(w,tip(remote),w.scope.load(),[dict(path=path,encrypted=False,key_id=None)])))
    feedback=outcome['encryption_feedback'];owner=feedback['command_id'];original=ctx.read_state()
    def snapshot(raw):
        with mock.patch.object(ctx,'read_state',return_value=raw),mock.patch.object(ctx,'debug_snapshot',return_value={'state':state_store.redacted_state_snapshot(copy.deepcopy(raw))}):return web._snapshot_payload(ctx)['state']
    clean=snapshot(copy.deepcopy(original));assert clean['last_message']==feedback['message'];assert clean['command_records'][owner]['result']['encryption_feedback']==feedback;assert path in clean['last_message'] and '[REDACTED_HOST]' not in clean['last_message']
    with mock.patch.object(ctx,'operation_store',state_store.OperationStore(ctx.state_path)):
        restarted=snapshot(copy.deepcopy(original))
    assert restarted['command_records'][owner]['result']['encryption_feedback']['path']==''
    assert restarted['command_records'][owner]['result']['encryption_feedback']['context']['locations']
    raw=copy.deepcopy(original);record=raw['command_records'][owner]['result'];record['message']='password: DO-NOT-RESTORE-RAW-MESSAGE';record['encryption_feedback'].update(message=record['message'],summary='DO-NOT-RESTORE-RAW-SUMMARY',action='DO-NOT-RESTORE-RAW-ACTION');raw.update(last_message=record['message'],last_details=[record['message']]);restored=snapshot(raw);assert restored['last_message']==feedback['message'];assert 'DO-NOT-RESTORE' not in json.dumps(restored)
    for tamper in ['code','path','context','frame','correlation']:
        raw=copy.deepcopy(original);saved=raw['command_records'][owner]['result']['encryption_feedback']
        if tamper=='code':saved['code']='DO-NOT-TRUST-CODE'
        elif tamper=='path':saved['path']='/private/DO-NOT-EXPOSE-SECRET-PATH'
        elif tamper=='context':saved['context']['provider_stderr']='DO-NOT-EXPOSE-PROVIDER'
        elif tamper=='frame':saved['context']['locations']=[{'module':'native_save','function':'DO-NOT-TRUST-FRAME','line':1}]
        else:saved['command_id']='foreign'
        invalid=snapshot(raw);projected=invalid['command_records'][owner]['result']['encryption_feedback'];assert projected['code']=='diagnostic_invalid';assert projected['path']=='';assert 'DO-NOT-' not in json.dumps(invalid)
    for stale in ['generation','newer','foreign-operation']:
        raw=copy.deepcopy(original)
        if stale=='generation':raw['operation_generation']+=1
        elif stale=='newer':raw['command_records']['newer']={**raw['command_records'][owner],'command_id':'newer','accepted_at':'9999-12-31T23:59:59Z'}
        else:raw['active_operation']={'command':'native_save','command_id':'foreign','evidence':{'phase':'pushing'}}
        stale_snapshot=snapshot(raw);assert path not in stale_snapshot['command_records'][owner]['result']['message'];assert '[REDACTED_HOST]' in stale_snapshot['command_records'][owner]['result']['message']


def test_redacted_snapshot_does_not_mutate_original_nested_command_records():
    import copy
    import state
    original={'command_records':{'owned':{'result':{'message':'homeassistant/configuration.yaml','encryption_feedback':{'path':'homeassistant/configuration.yaml'}}}}}
    before=copy.deepcopy(original);projected=state.redacted_state_snapshot(original)
    assert original==before and projected['command_records'] is not original['command_records']
    assert projected['command_records']['owned']['result'] is not original['command_records']['owned']['result']
    assert '[REDACTED_HOST]' in projected['command_records']['owned']['result']['message']


def test_fixed_native_refusal_codes_match_their_natural_literal_producers():
    import ast
    from selection_diagnostics import REASONS
    root=Path(__file__).resolve().parents[1]/'app';seen={};count=0
    for name in ('native_apply.py','native_history.py','native_candidate.py','native_workflow.py'):
        for call in ast.walk(ast.parse((root/name).read_text())):
            if not isinstance(call,ast.Call) or not isinstance(call.func,ast.Name) or call.func.id!='GitFailure' or not call.args:continue
            code=next((kw.value.value for kw in call.keywords if kw.arg=='diagnostic_code' and isinstance(kw.value,ast.Constant)),None)
            if not isinstance(code,str) or not (code.startswith(('apply_','history_','candidate_','workflow_')) or code in {'no_result_selected','file_size'}):continue
            assert isinstance(call.args[0],ast.Constant) and isinstance(call.args[0].value,str)
            literal=call.args[0].value;assert REASONS[code][0]==literal and REASONS[code][1]
            assert code not in seen or seen[code]==literal
            seen[code]=literal;count+=1
    assert count>0


@pytest.mark.parametrize('shape,expected',[('lease','not_published'),('restored','rolled_back'),('early','operation_pre_effect'),('foreign','operation_unknown'),('generation','operation_unknown'),('active','operation_unknown'),('published','operation_unknown'),('missing','operation_unknown'),('sink','operation_unknown'),('contradictory','operation_unknown'),('staging_objects','operation_unknown'),('issue_push','operation_unknown'),('finalize_controls','operation_unknown'),('missing_hash','operation_unknown'),('wrong_hash','operation_unknown'),('lease_missing_publication','operation_unknown')])
def test_ordinary_save_diagnostic_settlement_requires_owned_terminal_proof(shape,expected):
    import action_logging
    from types import SimpleNamespace
    identity=str(uuid.uuid4());generation=3
    result=dict(ok=False,safe_terminal=True,published=False,lease_rejected=shape=='lease')
    if shape in {'early','staging_objects','issue_push','finalize_controls','missing_hash','wrong_hash','lease_missing_publication'}:result=dict(ok=False,safe_terminal=True)
    if shape=='lease_missing_publication':result['lease_rejected']=True
    if shape=='published':result['published']=True
    if shape=='contradictory':result['ok']=True
    if shape=='missing':result={}
    record=dict(payload_sha256='a'*64,command='other' if shape=='foreign' else 'native_save',generation=4 if shape=='generation' else generation,status='terminal',accepted_at='2027-01-01T22:00:00Z',result=result)
    state=dict(operation_generation=generation,command_records={identity:record},active_operation={'command_id':'other'} if shape=='active' else None)
    def read():
        if shape=='sink':raise OSError('private diagnostic read failure')
        return state
    action=action_logging.Action(SimpleNamespace(read_state=read),'native_save',identity,generation)
    action.primary=dict(schema=1,code='lease_rejected',stage='request_validation',path='',phase='operation_unknown',context={},command_id=identity,generation=generation)
    action.payload_sha256=None if shape=='missing_hash' else 'b'*64 if shape=='wrong_hash' else 'a'*64
    action.stage=shape if shape in {'staging_objects','issue_push','finalize_controls'} else 'request_validation'
    action.reconcile_save_settlement()
    assert action.primary['phase']==expected
    assert record['result']==result and state['active_operation']==({'command_id':'other'} if shape=='active' else None)
