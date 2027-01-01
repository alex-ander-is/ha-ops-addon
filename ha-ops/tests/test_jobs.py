"""Operational background logging through real isolated command handlers."""
import http.client
import json
from pathlib import Path
import sys
import threading
import time
import uuid
from unittest import mock

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
from test_native_save import save_fixture,tip,fingerprint
from test_native_encryption import selection_proposal,request_scope
from test_native_workflow import workflow,git
import web


def test_all_action_early_http_and_caught_disk_worker_share_safe_history(save_fixture):
    from http.server import ThreadingHTTPServer
    import errno
    ctx,w,root,remote=save_fixture;stdout=[];ctx._log_stdout=stdout.append
    Base=web.create_handler(ctx)
    class Handler(Base):
        def log_message(self,*args):pass
        def do_POST(self):
            with request_scope('action-pipeline',lambda:None):return super().do_POST()
        def do_GET(self):
            with request_scope('action-pipeline',lambda:None):return super().do_GET()
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.pending))
    def post(command,payload):
        owner=str(uuid.uuid4());envelope={'command':command,'command_id':owner,'generation':ctx.read_state()['operation_generation'],'payload':payload}
        connection=http.client.HTTPConnection(*server.server_address,timeout=10);connection.request('POST','/api/hassio_ingress/local-ha-ops/'+command.replace('_','-'),json.dumps(envelope),{'Accept':'application/json','Content-Type':'application/json'});response=connection.getresponse();value=json.loads(response.read());connection.close();return owner,response.status,value
    try:
        for route in ('/api/hassio_ingress/local-ha-ops/','/api/hassio_ingress/local-ha-ops/encryption/status','/api/hassio_ingress/local-ha-ops/encryption-probe?challenge=unknown'):
            count=len(ctx.read_state().get('action_events',[]));connection=http.client.HTTPConnection(*server.server_address,timeout=10);connection.request('GET',route);response=connection.getresponse();response.read();connection.close();assert len(ctx.read_state().get('action_events',[]))==count
        connection=http.client.HTTPConnection(*server.server_address,timeout=10);connection.request('GET','/api/hassio_ingress/local-ha-ops/encryption/status',headers={'X-HA-Ops-User-Action':'manual'});response=connection.getresponse();assert response.status==200;response.read();connection.close()
        assert ctx.read_state()['action_events'][-1]['action']=='encryption_status' and ctx.read_state()['action_events'][-1]['outcome']=='succeeded'
        for fault,code in [('source','source_changed'),('scope','scope_changed'),('key','key_changed')]:
            proposal=selection_proposal(w,tip(remote),w.scope.load())
            if fault=='source':proposal['source']='0'*40
            elif fault=='scope':proposal['baseline_scope']={'version':1,'include':[],'exclude':[]}
            else:proposal['key_generation']+=1
            owner,status,value=post('native_review_save',{'purpose':'selection','selected':[],'subject':'Action logging checkpoint','proposal':proposal});assert status==409 and value['encryption_feedback']['code']==code
            events=[row for row in ctx.read_state().get('action_events',[]) if row.get('command_id')==owner or row.get('feedback',{} ) and row['feedback'].get('command_id')==owner]
            # Intent precedes envelope parsing, but all subsequent records join
            # its request identity and carry the real command correlation.
            assert len({row['action_id'] for row in events})==1;identity=events[0]['action_id'];journey=[row for row in ctx.read_state()['action_events'] if row['action_id']==identity]
            assert sum(row['outcome']=='intent' for row in journey)==1;assert journey[-1]['outcome']=='failed';assert journey[-1]['feedback']['code']==code and journey[-1]['hierarchy'];assert any(row['outcome']=='progress' for row in journey)
            snap=web._snapshot_payload(ctx)['state'];assert next(row for row in snap['action_events'] if row['event_id']==journey[-1]['event_id'])['message']==journey[-1]['message'];assert web.action_logging.wait_for_stdout();assert journey[-1]['message'] in stdout
        secret='OWNED-DO-NOT-LOG-DISK-PRIVATE-SENTINEL'
        with mock.patch.object(ctx,'build_disk_usage_summary',side_effect=PermissionError(errno.EACCES,secret,'/private/'+secret)):
            owner,status,value=post('disk_usage',{});assert status==200 and value['ok']
            deadline=time.monotonic()+5
            while time.monotonic()<deadline:
                rows=[row for row in ctx.read_state().get('action_events',[]) if row.get('command_id')==owner]
                if any(row['outcome']=='failed' for row in rows):break
                time.sleep(.01)
        rows=[row for row in ctx.read_state()['action_events'] if row.get('command_id')==owner];assert any(row['outcome']=='queued' for row in rows);assert not any(row['outcome']=='succeeded' for row in rows);assert next(row['sequence'] for row in rows if row['outcome']=='queued') < next(row['sequence'] for row in rows if row['stage']=='worker_started');failed=[row for row in rows if row['outcome']=='failed'];assert len(failed)==1;assert failed[0]['feedback']['code']=='io_permission';assert failed[0]['stage']=='filesystem_usage';assert failed[0]['hierarchy'];assert len({row['action_id'] for row in rows})==1
        serialized=json.dumps([ctx.read_state(),web._snapshot_payload(ctx),stdout]);assert secret not in serialized and '/private/'+secret not in serialized
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.pending)==before
    finally:server.shutdown();server.server_close();thread.join(timeout=3)


def test_sparse_batch_progress_preserves_actual_error_location(save_fixture):
    import action_logging as actions
    import web
    ctx,w,root,remote=save_fixture
    owner=str(uuid.uuid4());generation=ctx.read_state()['operation_generation']
    diagnostic=web._EncryptionDiagnostics(ctx,owner,generation,'native_review_save')
    w.save.diagnostics=diagnostic
    with actions.scope(ctx,'native_review_save',owner,generation):
        w.save._progress('snapshot')
        for index in range(100):
            w.save._progress('transform','homeassistant/private-'+str(index)+'.yaml')
            w.save._progress('syntax','homeassistant/private-'+str(index)+'.yaml')
        assert actions.CURRENT.get().stage=='syntax' and diagnostic.path=='homeassistant/private-99.yaml'
        w.save._progress('review_ready')
    rows=[row for row in ctx.read_state()['action_events'] if row.get('command_id')==owner]
    assert [row['stage'] for row in rows if row['outcome']=='progress']==['snapshot','review_ready']
    assert 'private-' not in json.dumps(rows)
    with actions.scope(ctx,'deleted_devices_revert') as action:
        for stage in ['core_stop','core_stop','core_start','recovery','core_stop']:actions.progress(stage)
    rows=[row for row in ctx.read_state()['action_events'] if row['action_id']==action.action_id and row['outcome']=='progress']
    assert [row['stage'] for row in rows]==['core_stop','core_start','recovery','core_stop']


def test_worker_copies_logging_context_without_request_authority(save_fixture):
    import action_logging as actions
    import native_encryption
    ctx,w,root,remote=save_fixture;observed=[]
    with request_scope('parent-authority',lambda:None),actions.scope(ctx,'disk_usage') as parent:
        parent.queued=True;parent.emit('queued');parent.queue_emitted=True
        def callback():
            observed.append((actions.CURRENT.get().action_id,native_encryption._AUTHORITY.get(),native_encryption._RECOVERY.get()))
            return True
        thread=threading.Thread(target=actions.copied_worker(callback));thread.start();thread.join(3)
    assert observed==[(parent.action_id,None,None)]


def test_operation_inventory_matches_production_routes():
    import action_logging as actions
    from pathlib import Path
    # The approved family inventory is independently retained as audit evidence;
    # this test binds all production operational route families to safe names.
    operational=set(web.WS_MUTATING_COMMANDS)
    assert operational<=actions.ACTIONS
    direct={'generate_key','clear_display_state','clear_preview','docker_build_cache_prune','docker_build_cache_prune_resolve'}
    assert direct<=actions.ACTIONS
    for name in ('status','validate','create','import','active','export','lock','intention','reset'):assert 'encryption_'+name in actions.ACTIONS
    for route in web.POST_ENDPOINTS:
        if route.startswith('/__dev_harness__/'):continue
        assert route[1:].replace('-','_') in actions.ACTIONS
    quiet={'/health','/api/v1/state','/debug-snapshot','/ws'}
    reads={'/native-folders','/native-tree','/native-preview-file','/native-reload-file','/pending-deleted-devices-diff-get','/deleted-devices-preview-diff-get'}
    assert {route for route in web.GET_ENDPOINTS if not route.startswith('/__dev_harness__/')}==quiet|reads
    import direct_access
    from app_context import AppContext
    assert set(direct_access.RECOVERY)<=actions.ACTIONS
    assert {name[4:-4] for name in vars(AppContext) if name.startswith('run_') and name.endswith('_job')}=={'disk_usage','docker_build_cache_prune','deleted_devices_preview','retained_devices_preview','retained_devices_delete','deleted_devices_delete','deleted_devices_confirm','deleted_devices_revert'}


import pytest
@pytest.mark.parametrize('name',('disk_usage','deleted_devices_preview','retained_devices_preview','retained_devices_delete','deleted_devices_delete','deleted_devices_confirm','deleted_devices_revert','docker_build_cache_prune'))
def test_every_background_job_owns_caught_or_refused_terminal(save_fixture,name):
    import action_logging as actions
    import errno
    ctx,w,root,remote=save_fixture;secret='OWNED-ALL-FAMILIES-PRIVATE-SENTINEL';before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.pending))
    effect=mock.Mock(side_effect=PermissionError(errno.EACCES,secret))
    # The first three enter their production owning catches. Cleanup commands
    # with no reviewed input exercise their real pre-effect refusal branches.
    for callback in ('build_disk_usage_summary','build_deleted_devices_preview','build_retained_devices_preview'):setattr(ctx,callback,effect)
    if name=='docker_build_cache_prune':
        owner=str(uuid.uuid4());ctx.classify_docker_prune_fence=lambda:{'kind':'valid','operation_id':owner,'phase':'accepted'};ctx.transition_docker_prune_fence=lambda *args:True;ctx.prune_docker_build_cache=effect;args=[owner]
    else:args=[{}] if name in ('retained_devices_delete','deleted_devices_delete') else []
    target=getattr(ctx,'run_'+name+'_job')
    with actions.scope(ctx,name) as action:
        action.queued=True;action.emit('queued');action.queue_emitted=True
        worker=threading.Thread(target=actions.copied_worker(lambda:target(*args)));worker.start();worker.join(5);assert not worker.is_alive()
    rows=[row for row in ctx.read_state()['action_events'] if row['action_id']==action.action_id]
    terminals=[row for row in rows if row['outcome'] in ('succeeded','failed','unknown','degraded')]
    assert len(terminals)==1 and terminals[0]['outcome'] in ('failed','unknown') and terminals[0]['hierarchy']
    assert sum(row['outcome']=='intent' for row in rows)==1 and sum(row['outcome']=='queued' for row in rows)==1
    assert secret not in json.dumps([ctx.read_state(),web._snapshot_payload(ctx)])
    assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.pending)==before


def test_direct_authorization_refusal_uses_safe_action_boundary(save_fixture):
    from types import SimpleNamespace
    import action_logging as actions
    import direct_access
    ctx,w,root,remote=save_fixture;sentinel='PRIVATE-COOKIE-OR-IDENTITY';responses=[]
    handler=SimpleNamespace(path='/api/hassio_ingress/local-ha-ops/api/direct-access/setup',command='GET',client_address=('127.0.0.1',1),headers={'Cookie':sentinel,'X-Remote-User-Id':sentinel},send_json=lambda value,status=200:responses.append((status,value)))
    before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.pending))
    assert direct_access.ingress_request(handler,ctx)
    row=ctx.read_state()['action_events'][-1];assert row['action']=='direct_setup' and row['outcome']=='unknown' and row['feedback']['code']=='authority_changed' and row['hierarchy']
    assert responses[0][0]==403 and row['feedback']['message']==responses[0][1]['message']
    assert sentinel not in json.dumps([ctx.read_state(),responses])
    assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.pending)==before


def test_real_snapshot_never_reprojects_malformed_display_counters(save_fixture):
    ctx,w,root,remote=save_fixture;sentinel='PRIVATE-COUNTER-CONTENT'
    ctx.write_state({'action_events_evicted':sentinel,'action_display_epoch':{'value':sentinel}})
    payload=web._snapshot_payload(ctx)
    assert payload['state']['action_events_evicted']==0 and payload['state']['action_display_epoch']==0
    assert sentinel not in json.dumps(payload)


def test_direct_unexpected_failure_is_owned_once_without_default_server_escape(save_fixture):
    from types import SimpleNamespace
    import direct_access
    ctx,w,root,remote=save_fixture;sentinel='PRIVATE-DIRECT-FAILURE';responses=[]
    failure=RuntimeError(sentinel);channel=SimpleNamespace(ctx=ctx,fresh=mock.Mock(side_effect=failure))
    Handler=direct_access.create_handler(channel);handler=Handler.__new__(Handler);handler.path='/direct/native-inspect-save';handler.command='POST';handler.headers={};handler.send=lambda status,value:responses.append((status,value))
    with pytest.raises(RuntimeError) as caught:handler.dispatch()
    assert caught.value is failure and responses==[]
    rows=ctx.read_state()['action_events'];assert sum(row['outcome']=='intent' for row in rows)==1
    assert len([row for row in rows if row['outcome'] in ('failed','unknown')])==1
    assert rows[-1]['action']=='native_inspect_save' and rows[-1]['hierarchy']
    server=direct_access.DirectServer.__new__(direct_access.DirectServer);server.action_ctx=ctx
    with mock.patch('sys.exc_info',return_value=(type(failure),failure,None)),mock.patch.object(__import__('action_logging'),'quiet_failure') as extra:
        server.handle_error(None,None);extra.assert_not_called()
    assert sentinel not in json.dumps([rows,responses])


def test_nonzero_filesystem_result_is_safe_degraded_production_job(save_fixture,tmp_path):
    import subprocess
    import action_logging as actions
    import disk_usage,jobs
    ctx,w,root,remote=save_fixture;sentinel='PRIVATE-RETURNED-DF-STREAM'
    def command(*args,**kwargs):return subprocess.CompletedProcess(args,7,stdout=sentinel,stderr=sentinel)
    ctx.build_disk_usage_summary=lambda:disk_usage.build_disk_usage_summary(root,tmp_path,tmp_path,tmp_path,run_command=command,call_supervisor=lambda *a,**k:{'data':{}},docker_capability_status={'available':False,'reason':'Unavailable','remedy':''})
    with actions.scope(ctx,'disk_usage') as action:action.result=jobs.run_disk_usage_job(ctx)
    assert action.result is True and ctx.read_state()['last_status']=='success'
    row=ctx.read_state()['action_events'][-1];assert row['outcome']=='degraded' and row['feedback']['code']=='external_command_failed'
    assert row['feedback']['context']['returncode']==7 and row['hierarchy'][0]['role']=='detection'
    assert sentinel not in json.dumps([ctx.read_state(),web._snapshot_payload(ctx)])


def test_blocked_external_sink_never_blocks_business_or_immediate_history(save_fixture):
    import action_logging as actions
    from test_state import Context
    ctx,w,root,remote=save_fixture;entered=threading.Event();release=threading.Event();bodies=[];worker_authority=[]
    healthy=Context(w.data.parent/'healthy-action-state.json')
    def blocked(message):
        import native_encryption
        worker_authority.append((actions.CURRENT.get(),native_encryption._AUTHORITY.get(),native_encryption._RECOVERY.get()));entered.set();release.wait(3)
    ctx._log_stdout=blocked
    def run(context,label):
        with request_scope('producer-request-authority',lambda:None),actions.scope(context,'native_tree'):bodies.append(label)
    first=threading.Thread(target=run,args=(ctx,'first'));second=threading.Thread(target=run,args=(healthy,'second'))
    try:
        first.start();assert entered.wait(1);second.start();first.join(1);second.join(1)
        assert not first.is_alive() and not second.is_alive() and set(bodies)=={'first','second'}
        assert worker_authority and all(item==(None,None,None) for item in worker_authority)
        assert healthy.read_state()['action_events'][-1]['outcome']=='succeeded'
        assert ctx.read_state()['action_events'][-1]['outcome']=='succeeded'
        # Saturation remains nonblocking, with bounded observable loss of only
        # the external sink; canonical durable action history still advances.
        with actions.scope(healthy,'native_tree') as action:
            for i in range(270):actions.progress('read_data' if i%2 else 'response')
        assert healthy.read_state()['action_stdout_dropped']>0 and actions.STDOUT_QUEUE.qsize()<=256
    finally:
        release.set();first.join(2);second.join(2);assert actions.wait_for_stdout(2)


@pytest.mark.parametrize('generation',[-1,2147483648,True,'invalid'])
@pytest.mark.parametrize('command_id',[None,'invalid','00000000-0000-4000-8000-000000000001'])
def test_outer_and_nested_invalid_metadata_keep_refusal_history(save_fixture,generation,command_id):
    import action_logging as actions
    ctx,*_=save_fixture
    for nested in (False,True):
        from contextlib import nullcontext
        with actions.scope(ctx,'native_preview') if nested else nullcontext():
            with actions.scope(ctx,'native_preview',command_id,generation) as action:
                actions.progress('request_validation');actions.refuse(pre_effect=True);action.result={'ok':False}
        rows=[row for row in ctx.read_state()['action_events'] if row['action_id']==action.action_id]
        assert rows[-1]['outcome']=='failed' and rows[-1]['feedback']['phase']=='operation_pre_effect' and rows[-1]['hierarchy']


def test_plain_report_clear_watermark_survives_reload_without_changing_domain_status(save_fixture):
    import state
    ctx,w,root,remote=save_fixture
    original={'last_action':'disk_usage','last_status':'error','last_run_at':'2027-01-01T10:00:00Z','last_message':'Previous component failure detail','last_details':['Previous component failure detail']}
    ctx.write_state(original)
    with mock.patch.object(ctx,'debug_snapshot',return_value={'state':{**ctx.read_state(),'last_message':'Stale earlier snapshot'}}):
        coherent=web._snapshot_payload(ctx)['state']
    assert coherent['last_message']==original['last_message'] and coherent['action_plain_report']==state.plain_report_identity(ctx.read_state())
    before=state.plain_report_identity(ctx.read_state());ctx.clear_display_state();ctx.clear_display_state()
    snapshot=web._snapshot_payload(ctx)['state'];assert before in snapshot['action_plain_cleared'] and snapshot['action_plain_report'] in snapshot['action_plain_cleared']
    assert all(ctx.read_state()[key]==original[key] for key in ('last_action','last_status','last_run_at','last_message'))
    ctx.operation_store=state.OperationStore(ctx.state_path);snapshot=web._snapshot_payload(ctx)['state'];assert snapshot['action_plain_report'] in snapshot['action_plain_cleared']
    ctx.write_state({'last_message':'','last_details':[]});ctx.clear_display_state();ctx.write_state(original)
    snapshot=web._snapshot_payload(ctx)['state'];assert snapshot['action_plain_report'] in snapshot['action_plain_cleared']
    ctx.write_state({'last_details':['Genuinely new same-owner detail']});snapshot=web._snapshot_payload(ctx)['state'];assert snapshot['action_plain_report'] not in snapshot['action_plain_cleared']
    ctx.write_state({'action_plain_cleared':[format(index,'064x') for index in range(300)]});ctx.clear_display_state();assert len(ctx.read_state()['action_plain_cleared'])<=256
    recovery={'deleted_devices_pending_confirmation':True,'deleted_devices_recovery_phase':'manual_recovery','deleted_devices_rollback_path':'/synthetic-owned-recovery/snapshot'}
    ctx.write_state(recovery);ctx.clear_display_state();ctx.clear_display_state()
    assert all(ctx.read_state()[key]==value for key,value in recovery.items())
    assert ctx.read_state()['last_message']==original['last_message']


def test_startup_observational_logging_never_observes_state_even_nested_or_full_queue(capsys):
    import action_logging
    import queue
    from types import SimpleNamespace
    calls=[]
    class Poison:
        def __getattr__(self,name):
            calls.append(name)
            raise AssertionError('startup diagnostics accessed state')
    ctx=Poison();error=PermissionError('OWNED-STARTUP-SECRET')
    outer=action_logging.Action(ctx,'native_save')
    token=action_logging.CURRENT.set(outer)
    try:
        with action_logging.scope(ctx,'server_startup',observational=True) as action:
            assert action is not outer and action.observational
            action.capture(error);action.result=False
        assert action_logging.CURRENT.get() is outer
    finally:action_logging.CURRENT.reset(token)
    assert action_logging.wait_for_stdout(1)
    text=capsys.readouterr().out
    assert 'PermissionError' in text and 'Failure hierarchy' in text and 'OWNED-STARTUP-SECRET' not in text
    full=queue.Queue(maxsize=1);full.put(object());handler=action_logging.SafeQueueHandler(full)
    record=SimpleNamespace(safe_ctx=ctx,safe_observational=True)
    handler.enqueue(record)
    with mock.patch('builtins.print',side_effect=OSError('sink unavailable')):
        action_logging.SafeStdoutHandler().emit(SimpleNamespace(safe_event={'message':'safe'},safe_ctx=ctx,safe_observational=True))
    assert calls==[]


def test_safe_server_instances_keep_their_own_context_and_consume_once():
    import server,action_logging
    first=server.ThreadingHTTPServer.__new__(server.ThreadingHTTPServer);second=server.ThreadingHTTPServer.__new__(server.ThreadingHTTPServer)
    first.diagnostic_ctx=object();second.diagnostic_ctx=object();error=RuntimeError('private worker failure')
    with mock.patch.object(server.sys,'exc_info',return_value=(RuntimeError,error,None)),mock.patch.object(action_logging,'quiet_failure') as report:
        first.handle_error(None,None);second.handle_error(None,None)
        assert [call.args[0] for call in report.call_args_list]==[first.diagnostic_ctx,second.diagnostic_ctx]
        action_logging.RETHROWN.set(error);second.handle_error(None,None)
        assert report.call_count==2


def test_actual_startup_reporting_preserves_original_exception_without_state_access(capsys):
    import server,action_logging
    from types import SimpleNamespace
    error=PermissionError('OWNED-STARTUP-PRIVATE')
    ctx=SimpleNamespace(log=lambda message:None,addon_version=lambda:'fixture',host='127.0.0.1',port=0)
    with mock.patch.object(server.native_transition,'startup',side_effect=error):
        try:server.main(ctx)
        except PermissionError as caught:assert caught is error
        else:raise AssertionError('original startup failure was swallowed')
    assert action_logging.wait_for_stdout(1)
    output=capsys.readouterr().out
    assert 'PermissionError' in output and 'OWNED-STARTUP-PRIVATE' not in output


def test_quiet_worker_first_failure_at_zero_clock_is_reported_then_cooled_down():
    import action_logging
    from types import SimpleNamespace
    events=[];output=[]
    ctx=SimpleNamespace(operation_store=SimpleNamespace(append_action_event=events.append),read_state=lambda:{},_log_stdout=output.append)
    before=dict(action_logging._IDLE_FAILURES);action_logging._IDLE_FAILURES.clear()
    error=PermissionError('OWNED-WORKER-PRIVATE')
    try:
        with mock.patch.object(action_logging.time,'monotonic',return_value=0):action_logging.quiet_failure(ctx,error)
        first=len(events);assert first==2
        with mock.patch.object(action_logging.time,'monotonic',return_value=59):action_logging.quiet_failure(ctx,error)
        assert len(events)==first
        with mock.patch.object(action_logging.time,'monotonic',return_value=60):action_logging.quiet_failure(ctx,error)
        assert len(events)==2*first
    finally:action_logging._IDLE_FAILURES.clear();action_logging._IDLE_FAILURES.update(before)
    assert action_logging.wait_for_stdout(1)
    assert len([event for event in events if event['hierarchy']])==2
    assert 'PermissionError' in json.dumps(events) and 'OWNED-WORKER-PRIVATE' not in json.dumps(events)+''.join(output)
