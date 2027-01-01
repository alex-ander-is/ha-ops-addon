"""Native-only public reachability and preserved-tool dependency contracts."""
import io
import json
import uuid
from email.message import Message
from pathlib import Path
from unittest import mock

import pytest
from test_native_workflow import workflow, git, fingerprint
import web
import state as state_store
from app_context import AppContext


class PoisonContext:
    def __getattr__(self, name):
        raise AssertionError('Retired command touched context: '+name)


def http(ctx, command, payload=None, prefix='', form=False):
    handler=web.create_handler(ctx);request=handler.__new__(handler)
    envelope=dict(command=command,command_id=str(uuid.uuid4()),generation=0,payload=payload or {})
    body=b'direction=save' if form else json.dumps(envelope).encode()
    request.path=prefix+'/'+command.replace('_','-');request.rfile=io.BytesIO(body);request.wfile=io.BytesIO();request.headers=Message()
    request.headers['Content-Type']='application/x-www-form-urlencoded' if form else 'application/json'
    request.headers['Content-Length']=str(len(body));codes=[]
    request.send_response=lambda code:codes.append(code);request.send_header=lambda *args:None;request.end_headers=lambda:None
    request.do_POST();return codes[-1],json.loads(request.wfile.getvalue())


@pytest.mark.parametrize('command',sorted(web.RETIRED_GIT_COMMANDS))
def test_retired_commands_refuse_before_context_claim_or_schedule(command):
    for body in ({},{'command_id':str(uuid.uuid4()),'generation':0,'payload':{}}, {'command_id':'old-duplicate','generation':-1,'payload':{'backup_mode':'acknowledge','release':'old'}}):
        assert web.dispatch_command(PoisonContext(),command,body)['status']==410


@pytest.mark.parametrize('form',[False,True])
@pytest.mark.parametrize('prefix',['','/api/hassio_ingress/fixture'])
def test_actual_http_retired_routes_refuse_before_context(form,prefix):
    for name in web.RETIRED_GIT_COMMANDS:
        status,result=http(PoisonContext(),name,prefix=prefix,form=form)
        assert status==410 and result['ok'] is False
    for direction in ['save','apply','']:
        status,result=http(PoisonContext(),'clear_preview',{'direction':direction},prefix=prefix)
        assert status==410 and result['ok'] is False


@pytest.mark.parametrize('method,route', [('GET', '/diff-get'), ('POST', '/preview'), ('POST', '/clear-preview')])
@pytest.mark.parametrize('prefix', ['', '/api/hassio_ingress/fixture'])
@pytest.mark.parametrize('query', ['', '?next=/native-preview', '?unused=/native-anything', '?unused=/encryption/status', '?next=%2Fnative-preview&next=/encryption/status', '?next=/encryption/status&next=%252Fnative-preview'])
def test_retired_query_refuses_before_context(method, route, prefix, query):
    handler=web.create_handler(PoisonContext());request=handler.__new__(handler)
    body=json.dumps(dict(command=route[1:].replace('-','_'),command_id=str(uuid.uuid4()),generation=0,payload=dict(direction='save'))).encode()
    request.path=prefix+route+query;request.rfile=io.BytesIO(body);request.wfile=io.BytesIO();request.headers=Message()
    request.headers['Content-Type']='application/json';request.headers['Content-Length']=str(len(body))
    request.command=method;request.client_address=('172.30.32.2',1234)
    codes=[];request.send_response=lambda code:codes.append(code)
    request.send_header=lambda *args:None;request.end_headers=lambda:None
    getattr(request,'do_'+method)()
    assert codes==[410]


@pytest.mark.parametrize('method,path,kind', [('GET','/native-tree?path=homeassistant/native-test.yaml','native'), ('POST','/native-preview?unused=/encryption/status','native'), ('GET','/api/hassio_ingress/fixture/native-preview-file?path=homeassistant/x.yaml&ticket=x&direction=save','native'), ('GET','/encryption/status?unused=/native-preview','encryption'), ('POST','/api/hassio_ingress/fixture/encryption/lock?unused=/native-preview','encryption')])
def test_accepted_encrypted_routes_with_queries_keep_scope_and_native_freshness(method,path,kind):
    from contextlib import contextmanager
    from types import SimpleNamespace
    import encryption_web
    assert web.encrypted_http_route(path,method)==kind
    fresh=mock.Mock();ctx=SimpleNamespace(native_workflow=SimpleNamespace(encryption=SimpleNamespace(session='synthetic',fresh=fresh)))
    handler=web.create_handler(ctx);request=handler.__new__(handler)
    request.path=path;request.command=method;request.wfile=io.BytesIO();request.headers=Message()
    request.send_response=lambda code:None;request.send_header=lambda *args:None;request.end_headers=lambda:None
    calls=[]
    @contextmanager
    def scope(*args):
        calls.append('scope');yield
    request._get=lambda:request.send_json({'ok':True});request._post=request._get
    with mock.patch.object(encryption_web,'scope',scope),mock.patch.object(encryption_web,'request',return_value=False):
        getattr(request,'do_'+method)()
    assert calls==['scope']
    assert fresh.call_count==(1 if kind=='native' else 0)


@pytest.fixture
def app(workflow,tmp_path):
    w,root,source=workflow;data=w.data.parent;data.mkdir(exist_ok=True)
    ctx=AppContext(data_dir=data,config_dir=root/'homeassistant',addon_configs_dir=root/'addon_configs',native_workflow=w,startup_ssh_path=tmp_path/'home/.ssh',startup_mount_inventory=lambda:[])
    ctx.log=lambda message:None;ctx.addon_version=lambda:'2.6.5';ctx.get_installed_addons=lambda:[]
    ctx.docker_build_cache_capability=lambda:dict(kind='unavailable',available=False,reason='',remedy='')
    return ctx,w,root,source


def test_snapshot_does_not_visit_retired_manifest_checkout_or_releases(app):
    ctx,w,root,source=app;ctx.operation_store.begin_repair();ctx.operation_store.mark_repaired()
    for name in ['repo_checkout_path','load_manifest','resolve_targets','list_releases','selected_addon_slugs','save_push_retry_has_unpushed_commit']:
        setattr(ctx,name,mock.Mock(side_effect=AssertionError(name)))
    for command in ['state_get','replay','debug_snapshot']:
        value=web.dispatch_command(ctx,command)
        assert value['ok'] and 'native' in value['view']
        assert not {'manifest','targets','addons','selected_addons','releases'}&value['view'].keys()
    for name in ['repo_checkout_path','load_manifest','resolve_targets','list_releases','selected_addon_slugs','save_push_retry_has_unpushed_commit']:
        getattr(ctx,name).assert_not_called()


@pytest.mark.parametrize('shape',['accepted','dispatching','recovery_required','claim_only','save_retry'])
def test_startup_expires_only_retired_authority_and_keeps_exact_inert_evidence(app,shape):
    ctx,w,root,source=app;old={'command':'save','command_id':str(uuid.uuid4()),'accepted_generation':17,'phase':shape,'evidence':{'kind':'old-unpublished','commit':'a'*40}}
    record=dict(command='save',command_id=old['command_id'],generation=17,status='accepted' if shape=='accepted' else 'failed_unknown',result={'diagnostic':'keep exact'})
    value=dict(operation_generation=8,active_operation=old if shape not in {'claim_only','save_retry'} else None,command_records={old['command_id']:record},last_action='save',last_status='running',save_push_retry_pending=shape=='save_retry',save_push_retry_commit='f'*40)
    ctx.write_state(value);before=ctx.operation_store.read_state()
    private=ctx.work_dir/'old-private';private.parent.mkdir();private.write_bytes(b'unpublished must stay')
    ctx.repair_startup_state();after=ctx.read_state()
    assert not after['active_operation'] and after['command_records'][old['command_id']]['status']=='terminal'
    assert after['operation_generation']>17 and not after['save_push_retry_pending']
    assert after['retired_git_evidence'][0]==before and private.read_bytes()==b'unpublished must stay'
    with pytest.raises(RuntimeError,match='stale'):ctx.claim_command(str(uuid.uuid4()),'native_confirm_selection',8,{})
    retained=after['retired_git_evidence'];ctx.repair_startup_state();assert ctx.read_state()['retired_git_evidence']==retained


@pytest.mark.parametrize('command',['native_save','native_apply','deleted_devices_delete','docker_build_cache_prune','unknown'])
def test_startup_preserves_native_tool_and_unknown_fences(app,command):
    ctx,w,root,source=app;identity=str(uuid.uuid4());ctx.write_state(dict(operation_generation=5,active_operation=dict(command=command,command_id=identity,phase='dispatching'),command_records={identity:dict(command=command,command_id=identity,generation=5,status='running')}))
    ctx.repair_startup_state();after=ctx.read_state()
    assert after['active_operation']['command']==command and after['active_operation']['phase']=='recovery_required'
    assert after['command_records'][identity]['status']=='failed_unknown' and not after.get('retired_git_evidence')
    assert not web.dispatch_command(ctx,'native_confirm_selection',dict(command_id=str(uuid.uuid4()),generation=after['operation_generation'],payload={}))['ok']


@pytest.mark.parametrize('command',['disk_usage','deleted_devices_preview','retained_devices_preview'])
def test_retained_public_tool_jobs_use_only_their_live_context(app,command):
    ctx,w,root,source=app;called=[]
    ctx.build_disk_usage_summary=lambda:called.append('disk_usage') or ['fixture disk summary']
    ctx.build_deleted_devices_preview=lambda:called.append('deleted_devices_preview') or dict(count=0,summary='fixture registry',rows=[],fingerprint='registry',device_count=0,entity_count=0)
    ctx.build_retained_devices_preview=lambda:called.append('retained_devices_preview') or dict(count=0,summary='fixture MQTT',candidates=[],fingerprint='mqtt')
    identity=str(uuid.uuid4())
    with mock.patch.object(web,'start_background',lambda target,*args,**kwargs:target(*args,**kwargs)):
        result=web.dispatch_command(ctx,command,dict(command_id=identity,generation=ctx.read_state()['operation_generation'],payload={}))
    assert result['ok'],result
    assert called==[command] and ctx.read_state()['command_records'][identity]['status']=='terminal'
    assert not ctx.run_lock.locked() and ctx.read_state()['last_status']=='success'


def test_retained_cancel_is_explicit_and_never_discards_legacy_git(app):
    ctx,w,root,source=app;ctx.write_state({'last_retained_devices_generated_at':'fixture','last_retained_devices_rows':[{'identity':'mqtt'}]})
    code,result=http(ctx,'clear_preview',{'direction':'retained'})
    assert code==200 and result['ok'] and not ctx.read_state()['last_retained_devices_rows']


def test_registry_history_uses_only_fixed_native_source_and_withholds_changed_results(app):
    import registry_cleanup
    ctx,w,root,source=app;path=source/'homeassistant/.storage/core.device_registry';path.parent.mkdir()
    historical={'id':'deleted','name':'Historical device','identifiers':[['mqtt','unique']]}
    path.write_text(json.dumps({'data':{'devices':[historical]}}));git(source,'add','.');git(source,'commit','-m','Registry evidence')
    w.prepare({});before=fingerprint(root),w._index_snapshot();history=ctx.deleted_devices_history_context()
    rows=[{'id':'deleted'}];devices=[{'id':'deleted','identifiers':[['mqtt','unique']]}]
    result=registry_cleanup.enrich_deleted_device_rows_from_history(rows,devices,history)
    assert history['available'] and result[0]['source_path']=='homeassistant/.storage/core.device_registry'
    assert result[0]['source_commit']==history['source'] and (fingerprint(root),w._index_snapshot())==before
    history=ctx.deleted_devices_history_context();reader=history['logical_read'];changed=[]
    def read(commit, path):
        result=reader(commit, path)
        if not changed:
            changed.append(True);w.prepared_path.write_text('null')
        return result
    history['logical_read']=read
    assert registry_cleanup.enrich_deleted_device_rows_from_history(rows,devices,history)==rows
    assert changed and not history['available'] and 'unavailable' in history['reason']


def test_registry_history_unprepared_diagnosis_does_not_require_old_checkout(app):
    ctx,w,root,source=app
    ctx.repo_checkout_path=mock.Mock(side_effect=AssertionError('old checkout'))
    result=ctx.deleted_devices_history_context()
    assert result['available'] is False and 'Refresh' in result['reason']
    ctx.repo_checkout_path.assert_not_called()


def test_store_rejects_retired_names_even_with_known_duplicate_and_stale_generations(app):
    ctx,w,root,source=app;identity=str(uuid.uuid4())
    ctx.write_state({'command_records':{identity:{'command':'save','command_id':identity,'status':'terminal','generation':0}}})
    before=ctx.state_path.read_bytes()
    for name in web.RETIRED_GIT_COMMANDS:
        for generation in (-1,0,ctx.read_state()['operation_generation']):
            with pytest.raises(RuntimeError,match='retired'):ctx.claim_command(identity,name,generation,{})
    for direction in ('save','apply',''):
        with pytest.raises(RuntimeError,match='retired'):ctx.claim_command(str(uuid.uuid4()),'clear_preview',ctx.read_state()['operation_generation'],{'direction':direction})
    assert ctx.state_path.read_bytes()==before


def test_transient_clear_does_not_release_native_recovery_or_retired_evidence(app):
    ctx,w,root,source=app;operation=dict(command='native_apply',command_id=str(uuid.uuid4()),phase='recovery_required',evidence={'snapshot':'owned'})
    ctx.write_state(dict(active_operation=operation,retired_git_evidence=[{'diagnostic':'old unpublished'}]))
    ctx.clear_display_state();after=ctx.read_state()
    assert after['active_operation']==operation and after['retired_git_evidence']==[{'diagnostic':'old unpublished'}]


@pytest.mark.parametrize('command',['internal_ids_preview','internal_ids_migrate','select_internal_ids','internal_ids_diff_get'])
def test_retired_actions_ids_authority_expires_without_touching_private_work(app,command):
    ctx,w,root,source=app;identity=str(uuid.uuid4())
    ctx.work_dir.mkdir();private=ctx.work_dir/'old-checkout-evidence';private.write_bytes(b'keep old unpublished bytes')
    ctx.write_state(dict(operation_generation=9,active_operation=dict(command=command,command_id=identity,phase='dispatching',accepted_generation=41),command_records={identity:dict(command=command,command_id=identity,generation=41,status='running')}))
    before=ctx.read_state();ctx.repair_startup_state();after=ctx.read_state()
    assert not after['active_operation'] and after['command_records'][identity]['status']=='terminal'
    assert after['operation_generation']>41 and after['retired_git_evidence'][0]==before
    assert private.read_bytes()==b'keep old unpublished bytes'


def test_actions_ids_archive_is_exact_inert_and_outside_image_context():
    import ast,hashlib,subprocess
    repository=Path(__file__).resolve().parents[2];archive=repository/'archive/actions-ids'
    provenance=json.loads((archive/'provenance.json').read_text())
    assert provenance['history_commit']=='78553d5346fdf1914b5fb1f30133f80649cd27ec'
    for name,value in provenance['artifacts'].items():
        raw=(archive/name).read_bytes();original=subprocess.check_output(['git','-C',str(repository),'show',value['commit']+':'+value['source']])
        assert name.endswith('.py.txt') and hashlib.sha256(raw).hexdigest()==value['archive_sha256']
        assert hashlib.sha256(original).hexdigest()==value['source_sha256']
        if 'declarations' not in value:assert raw==original
        else:
            lines=original.decode().splitlines(keepends=True);tree=ast.parse(original)
            nodes=sorted((n for n in ast.walk(tree) if isinstance(n,(ast.FunctionDef,ast.ClassDef)) and n.name in value['declarations']),key=lambda n:n.lineno)
            expected=''.join(''.join(lines[min([n.lineno]+[d.lineno for d in n.decorator_list])-1:n.end_lineno])+'\n\n' for n in nodes).encode()
            assert raw==expected.rstrip()+b'\n'
    app=repository/'ha-ops/app'
    assert not (app/'internal_id_migration.py').exists() and not (app/'git_ops.py').exists()
    for path in app.glob('*.py'):
        for node in ast.walk(ast.parse(path.read_text())):
            if isinstance(node,ast.Import):assert all(item.name not in {'internal_id_migration','git_ops'} for item in node.names)
            if isinstance(node,ast.ImportFrom):assert node.module not in {'internal_id_migration','git_ops'}
    docker=(repository/'ha-ops/Dockerfile').read_text()
    assert 'COPY app /app' in docker and archive.parent.parent==repository
    assert not any(path.name.startswith('test_') and path.suffix=='.py' for path in archive.rglob('*'))
    source=(repository/'ha-ops/frontend/src/ha-ops.js').read_text()
    for token in ['heading.actions_ids','internal_ids_preview','internal_ids_migrate','select_internal_ids','internal-ids-diff-get','renderInternalIdsPreview','loadInternalIdDiff']:
        assert token not in source
    for name in ['internal_ids_preview','internal_ids_migrate','select_internal_ids']:
        assert name not in web.WS_MUTATING_COMMANDS and '/'+name.replace('_','-') not in web.POST_ENDPOINTS


@pytest.mark.parametrize('command',['native_prepare','native_review_apply','native_save','native_apply'])
def test_pending_registry_cleanup_blocks_native_before_adapter_effects(app,command):
    ctx,w,root,source=app;calls=[]
    ctx.write_state(dict(deleted_devices_pending_confirmation=True,deleted_devices_rollback_path='owned fixture pending',deleted_devices_pending_tree={'device_groups':[]},deleted_devices_recovery_phase='none'))
    def poison(*args,**kwargs):calls.append(command);raise AssertionError('native adapter crossed registry decision fence')
    with mock.patch.object(w,'prepare',poison),mock.patch.object(w.apply,'review',poison),mock.patch.object(w.apply,'execute',poison),mock.patch.object(w.save,'execute',poison):
        result=web.dispatch_command(ctx,command,dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={}))
    assert result['ok'] is False and 'requires recovery' in result['message'] and not calls
    terminal=ctx.read_state()['action_events'][-1]
    assert terminal['feedback']['phase']=='operation_pre_effect' and terminal['stage']==terminal['feedback']['stage']=='request_validation'
    assert len(terminal['hierarchy'])==1 and result['message']==terminal['feedback']['message']
    assert ctx.read_state()['deleted_devices_pending_confirmation'] and not ctx.run_lock.locked()


@pytest.mark.parametrize('owner,inspection',[('native_apply','native_inspect_apply'),('native_save','native_inspect_save')])
def test_dual_registry_native_fences_admit_only_original_explicit_recovery(app,owner,inspection):
    ctx,w,root,source=app;identity=str(uuid.uuid4())
    ctx.write_state(dict(active_operation=dict(command=owner,command_id=identity,phase='recovery_required',evidence={}),deleted_devices_pending_confirmation=True,deleted_devices_rollback_path='owned fixture pending',deleted_devices_pending_tree={'device_groups':[]},deleted_devices_recovery_phase='none'))
    adapter=w.apply if owner=='native_apply' else w.save
    with mock.patch.object(adapter,'inspect',return_value={'message':'owned Inspect'}) as inspect:
        for name,operation_id in [(inspection,'wrong-operation'),('native_prepare',identity),('native_inspect_save' if owner=='native_apply' else 'native_inspect_apply',identity)]:
            result=web.dispatch_command(ctx,name,dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={'operation_id':operation_id}))
            assert not result['ok']
        inspect.assert_not_called()
        result=web.dispatch_command(ctx,inspection,dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={'operation_id':identity}))
        assert result['ok'],result
        assert inspect.call_args.args[-1]==identity
    actions={'native_inspect_apply','native_rollback_apply','native_leave_apply'} if owner=='native_apply' else {'native_inspect_save'}
    assert all(state_store.cleanup_action_allowed(ctx.read_state(),action) for action in actions)
    assert ctx.read_state()['active_operation']['command_id']==identity and ctx.read_state()['deleted_devices_pending_confirmation']


@pytest.mark.parametrize('shape',['resolution_required','corrupt'])
@pytest.mark.parametrize('command',['native_prepare','native_apply'])
def test_docker_uncertainty_without_active_operation_blocks_new_native_effect(app,shape,command):
 ctx,w,root,source=app;ctx.operation_store.begin_repair();ctx.operation_store.mark_repaired();oid=str(uuid.uuid4())
 fence={'schema':1,'operation_id':oid,'phase':'resolution_required','accepted_at':'2026-11-23T16:00:00+00:00'} if shape=='resolution_required' else {'unknown':'must remain fenced'}
 ctx.write_state({state_store.DOCKER_PRUNE_FENCE_KEY:fence});calls=[]
 def effect(*args,**kwargs):calls.append(command);raise AssertionError('new native adapter crossed unresolved Docker fence')
 adapter=w if command=='native_prepare' else w.apply;method='prepare' if command=='native_prepare' else 'execute'
 with mock.patch.object(adapter,method,effect):result=web.dispatch_command(ctx,command,dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={}))
 assert not result['ok'] and not calls,(result,calls)
 assert ctx.read_state()[state_store.DOCKER_PRUNE_FENCE_KEY]==fence



def test_retired_startup_expires_only_legacy_while_docker_must_still_fence_native(app):
 ctx,w,root,source=app;oid=str(uuid.uuid4());dockerid=str(uuid.uuid4())
 fence={'schema':1,'operation_id':dockerid,'phase':'resolution_required','accepted_at':'2026-11-23T16:00:00+00:00'}
 ctx.write_state(dict(operation_generation=4,active_operation=dict(command='save',command_id=oid,accepted_generation=17,phase='recovery_required'),command_records={oid:dict(command='save',command_id=oid,generation=17,status='failed_unknown')},docker_build_cache_prune_fence=fence))
 ctx.repair_startup_state();assert ctx.read_state()['active_operation'] is None and ctx.read_state()[state_store.DOCKER_PRUNE_FENCE_KEY]==fence
 calls=[]
 def effect(*args,**kwargs):calls.append('prepare');raise AssertionError('startup left unresolved Docker fence but dispatched native effect')
 with mock.patch.object(w,'prepare',effect):result=web.dispatch_command(ctx,'native_prepare',dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={}))
 assert not result['ok'] and not calls,(result,calls)



@pytest.mark.parametrize('shape',['accepted','dispatching','resolution_required','corrupt','falsy_corrupt','malformed_phase'])
def test_standalone_docker_fence_blocks_every_new_native_claim_and_adapter(app,shape):
    from contextlib import ExitStack
    ctx,w,root,source=app
    fence=(dict(schema=1,operation_id=str(uuid.uuid4()),phase=shape,accepted_at='2026-11-23T16:00:00+00:00')
        if shape in {'accepted','dispatching','resolution_required'} else False if shape=='falsy_corrupt' else {'unknown':'preserve'})
    if shape=='malformed_phase':fence=dict(schema=1,operation_id=str(uuid.uuid4()),phase=[],accepted_at='2026-11-23T16:00:00+00:00')
    ctx.write_state({state_store.DOCKER_PRUNE_FENCE_KEY:fence});before=ctx.state_path.read_bytes();calls=[]
    def effect(*args,**kwargs):calls.append(True);raise AssertionError('crossed Docker fence')
    with ExitStack() as stack:
        for adapter,name in [(w,'prepare'),(w,'confirm'),(w,'preview'),(w,'folders'),(w.save,'review'),(w.save,'execute'),(w.save,'inspect'),(w.history,'list'),(w.history,'diff'),(w.history,'review'),(w.apply,'review'),(w.apply,'execute'),(w.apply,'inspect'),(w.apply,'resolve')]:
            stack.enter_context(mock.patch.object(adapter,name,effect))
        for name in sorted(name for name in web.WS_MUTATING_COMMANDS if name.startswith('native_')):
            envelope=dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={})
            result=web.dispatch_command(ctx,name,envelope)
            assert not result['ok'] and 'Docker recovery' in result['message'],(name,result)
            with pytest.raises(RuntimeError,match='Docker recovery'):ctx.claim_command(str(uuid.uuid4()),name,envelope['generation'],{})
        assert not web.dispatch_command(ctx,'native_folders',{'path':'homeassistant'})['ok']
    after=ctx.read_state();prior=json.loads(before)
    # Diagnostic revisions still participate in response/CAS provenance. Account
    # for each permitted increment rather than treating the revision as inert.
    assert after['state_revision']-prior['state_revision']==(after.get('action_event_sequence',0)-prior.get('action_event_sequence',0))+(after.get('action_stdout_dropped',0)-prior.get('action_stdout_dropped',0))
    diagnostic={'action_events','action_event_sequence','action_events_evicted','action_stdout_dropped','state_revision'}
    assert not calls and {key:value for key,value in after.items() if key not in diagnostic}=={key:value for key,value in prior.items() if key not in diagnostic}
    for name in ['state_get','replay','debug_snapshot']:
        value=web.dispatch_command(ctx,name);assert value['ok'] and value['state']['docker_build_cache_prune_fence'] is True


@pytest.mark.parametrize('owner,inspection',[('native_apply','native_inspect_apply'),('native_save','native_inspect_save')])
def test_standalone_docker_fence_keeps_only_original_native_owner_recovery(app,owner,inspection):
    ctx,w,root,source=app;identity=str(uuid.uuid4());fence={'unproven':'preserve Docker uncertainty'}
    ctx.write_state(dict(active_operation=dict(command=owner,command_id=identity,phase='recovery_required'),docker_build_cache_prune_fence=fence))
    adapter=w.apply if owner=='native_apply' else w.save
    with mock.patch.object(adapter,'inspect',return_value={'message':'owned Inspect'}) as inspect:
        for name,payload in [(inspection,{'operation_id':'wrong'}),('native_prepare',{}),('native_inspect_save' if owner=='native_apply' else 'native_inspect_apply',{'operation_id':identity})]:
            result=web.dispatch_command(ctx,name,dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload=payload));assert not result['ok']
        inspect.assert_not_called()
        result=web.dispatch_command(ctx,inspection,dict(command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload={'operation_id':identity}));assert result['ok'],result
        assert inspect.call_args.args[-1]==identity
    allowed={'native_inspect_apply','native_rollback_apply','native_leave_apply'} if owner=='native_apply' else {'native_inspect_save'}
    assert all(state_store.cleanup_action_allowed(ctx.read_state(),name) for name in allowed)
    assert ctx.read_state()[state_store.DOCKER_PRUNE_FENCE_KEY]==fence


def test_idle_docker_fence_still_admits_current_native_prepare(app):
    ctx,w,root,source=app
    identity=str(uuid.uuid4());generation=ctx.read_state()['operation_generation']
    assert ctx.claim_command(identity,'native_prepare',generation,{})[0]
    ctx.update_command(identity,'terminal',{'ok':True})
    with mock.patch.object(w,'prepare',return_value={'source':'fixture'}) as prepare:
        result=web.dispatch_command(ctx,'native_prepare',dict(command_id=str(uuid.uuid4()),generation=generation,payload={}))
    assert result['ok'] and prepare.call_count==1 and ctx.read_state()[state_store.DOCKER_PRUNE_FENCE_KEY] is None


def test_falsy_corrupt_docker_fence_can_only_be_cleared_by_exact_explicit_http_resolution(app):
    ctx,w,root,source=app;ctx.write_state({state_store.DOCKER_PRUNE_FENCE_KEY:False})
    token=state_store.classify_docker_prune_fence(False)['recovery_token']
    code,result=http(ctx,'docker_build_cache_prune_resolve',{'mode':'corrupt','recovery_token':'wrong-token'})
    assert code==409 and not result['ok'] and ctx.read_state()[state_store.DOCKER_PRUNE_FENCE_KEY] is False
    code,result=http(ctx,'docker_build_cache_prune_resolve',{'mode':'corrupt','recovery_token':token})
    assert code==200 and result['ok'] and ctx.read_state()[state_store.DOCKER_PRUNE_FENCE_KEY] is None


def test_diagnostic_revisions_preserve_actual_unclaimed_rollback_proof_and_fences(app):
    ctx,w,root,source=app;identity=str(uuid.uuid4());owner=str(uuid.uuid4());generation=ctx.read_state()['operation_generation']
    before=fingerprint(root)
    result=web.dispatch_command(ctx,'native_rollback_apply',dict(command_id=identity,generation=generation,payload={'operation_id':owner}))
    assert result['ok'] is False and result['status']==409
    assert result['unclaimed_rollback']['state_revision']==result['state']['state_revision']
    current=ctx.read_state();assert current['state_revision']>=result['state']['state_revision']
    assert identity not in current['command_records'] and current['active_operation'] is None
    assert current['operation_generation']==generation and fingerprint(root)==before
    with pytest.raises(RuntimeError):ctx.claim_command(identity,'native_rollback_apply',generation,{'operation_id':owner})
    assert ctx.read_state()['active_operation'] is None and identity not in ctx.read_state()['command_records']
