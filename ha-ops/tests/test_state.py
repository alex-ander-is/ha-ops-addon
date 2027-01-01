"""Bounded action display never substitutes for operation authority."""
import copy
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import sys
import threading
import uuid

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import action_logging as actions
import state

class Context:
    def __init__(self,path):self.operation_store=state.OperationStore(path);self.lines=[]
    def read_state(self):return state.read_state(self.operation_store.path,hydrate_diffs=False)
    def write_state(self,updates):return state.write_state(self.operation_store.path,updates)
    def _log_stdout(self,message):self.lines.append(message)


def test_action_history_atomic_retention_clear_and_sink_failure(tmp_path):
    ctx=Context(tmp_path/'state.json');ctx.write_state({'last_message':'business result','operation_generation':7,'command_records':{'owned':{'status':'accepted'}},'active_operation':{'command_id':'owned','phase':'accepted'}})
    events=[]
    # Concurrent producers retain independent IDs and a linear monotonic order.
    def emit(_):
        with actions.scope(ctx,'disk_usage'):actions.progress('filesystem_usage')
    with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(emit,range(90)))
    current=ctx.read_state();history=current['action_events'];assert len(history)<=256 and current['action_events_evicted']>0
    assert len({row['event_id'] for row in history})==len(history)
    assert [row['sequence'] for row in history]==sorted(row['sequence'] for row in history)
    assert len(json.dumps(history).encode())<=262144
    assert current['last_message']=='business result' and current['active_operation']['phase']=='accepted' and current['operation_generation']==7
    before=len(history);ctx.operation_store.append_action_event(history[-1]);assert len(ctx.read_state()['action_events'])==before
    ctx.operation_store.clear_action_display();assert ctx.read_state()['action_events']==[] and ctx.read_state()['active_operation']==current['active_operation']
    with actions.scope(ctx,'clear_display_state'):pass
    assert [row['outcome'] for row in ctx.read_state()['action_events']]==['intent','succeeded']
    def broken(*args):raise OSError('PRIVATE SINK CONTENT')
    ctx._log_stdout=broken
    with actions.scope(ctx,'native_tree'):pass
    assert ctx.read_state()['action_events'][-1]['outcome']=='succeeded'


def test_exception_hierarchy_optional_then_fatal_and_standard_worker(tmp_path):
    ctx=Context(tmp_path/'state.json');secret='PRIVATE-EXCEPTION-SECRET'
    with actions.scope(ctx,'disk_usage') as action:
        actions.progress('docker_usage')
        try:raise PermissionError(13,secret,'/private/'+secret)
        except PermissionError as error:actions.capture(error,fatal=False)
        actions.progress('filesystem_usage')
        try:
            try:raise ValueError(secret)
            except ValueError as cause:raise RuntimeError(secret) from cause
        except RuntimeError as error:actions.capture(error)
        action.result=False
    terminal=ctx.read_state()['action_events'][-1];assert terminal['outcome']=='failed';assert terminal['feedback']['context']['error_type']=='RuntimeError'
    assert terminal['hierarchy'][0]['role']=='failure' and len(terminal['hierarchy'][0]['causes'])==2
    assert any(branch['role']=='component' for branch in terminal['hierarchy']);assert secret not in json.dumps([ctx.read_state(),ctx.lines])
    # Uncaught worker exceptions are captured by the same real guard, with no
    # threading.excepthook/default raw traceback escape.
    with actions.scope(ctx,'disk_usage') as parent:
        parent.queued=True;parent.emit('queued');parent.queue_emitted=True
        worker=threading.Thread(target=actions.copied_worker(lambda:(_ for _ in ()).throw(RuntimeError(secret))))
        worker.start();worker.join(3)
    rows=[row for row in ctx.read_state()['action_events'] if row['action_id']==parent.action_id]
    assert [row['outcome'] for row in rows].count('intent')==1
    assert rows[-1]['outcome']=='failed' and rows[-1]['hierarchy'] and secret not in json.dumps(rows)


def test_snapshot_reprojects_only_typed_owned_metadata(tmp_path):
    ctx=Context(tmp_path/'state.json')
    with actions.scope(ctx,'native_tree') as action:
        try:raise PermissionError(13,'SECRET-HTTP-PATH')
        except PermissionError as error:actions.capture(error)
        action.result=False
    raw=ctx.read_state();original=raw['action_events'][-1];assert actions.snapshot_history(raw)[-1]['message']==original['message']
    tampered=copy.deepcopy(raw);tampered['action_events'][-1]['message']='SECRET-RAW-SAVED-MESSAGE';assert 'SECRET' not in json.dumps(actions.snapshot_history(tampered))
    tampered=copy.deepcopy(raw);tampered['action_events'][-1]['hierarchy'][0]['causes'][0]['frames']=[{'module':'jobs','function':'secret_function','line':1}];assert original['event_id'] not in {row['event_id'] for row in actions.snapshot_history(tampered)}
    tampered=copy.deepcopy(raw);tampered['action_events'][-1]['feedback']['path']='homeassistant/SECRET.yaml';assert 'SECRET.yaml' not in json.dumps(actions.snapshot_history(tampered))


def test_exception_chain_cycles_suppression_and_bounds_are_explicit(tmp_path):
    ctx=Context(tmp_path/'state.json');outer=RuntimeError('PRIVATE-CAUSE');inner=ValueError('PRIVATE-CONTEXT');outer.__cause__=inner;inner.__cause__=outer
    with actions.scope(ctx,'native_tree') as action:action.capture(outer);action.result=False
    terminal=ctx.read_state()['action_events'][-1];assert terminal['hierarchy'][0]['omitted_causes']==1
    assert len(terminal['hierarchy'][0]['causes'])==2 and 'PRIVATE' not in json.dumps(terminal)
    with actions.scope(ctx,'native_tree') as action:
        try:
            try:raise ValueError('PRIVATE-SUPPRESSED')
            except ValueError:raise RuntimeError('PRIVATE-OUTER') from None
        except RuntimeError as error:action.capture(error)
        action.result=False
    assert len(ctx.read_state()['action_events'][-1]['hierarchy'][0]['causes'])==1
    chain=None
    for _ in range(40):
        error=RuntimeError('PRIVATE-BOUNDED');error.__cause__=chain;chain=error
    with actions.scope(ctx,'native_tree') as action:action.capture(chain);action.result=False
    branch=ctx.read_state()['action_events'][-1]['hierarchy'][0]
    assert len(branch['causes'])==actions.MAX_CAUSES and branch['omitted_causes']>0


def test_malformed_display_containers_counters_and_foreign_records_fail_closed(tmp_path):
    ctx=Context(tmp_path/'state.json')
    with actions.scope(ctx,'native_tree') as action:
        try:raise RuntimeError('PRIVATE-ERROR')
        except RuntimeError as error:action.capture(error)
        action.result=False
    raw=ctx.read_state();event=raw['action_events'][-1]
    assert actions.snapshot_history({'action_events':{'PRIVATE':'not a list'}})==[]
    assert actions.snapshot_history({'action_events':[event],'command_records':['PRIVATE']})
    foreign=copy.deepcopy(event);foreign['command_id']=str(uuid.uuid4());foreign['feedback']['command_id']=foreign['command_id']
    assert actions.snapshot_history({'action_events':[foreign],'command_records':{foreign['command_id']:'PRIVATE-invalid-record'}})==[]
    ctx.write_state({'action_events_evicted':'PRIVATE-COUNTER','action_event_sequence':{'PRIVATE':1},'action_display_epoch':'PRIVATE-EPOCH'})
    with actions.scope(ctx,'native_tree'):pass
    assert type(ctx.read_state()['action_events_evicted']) is int and type(ctx.read_state()['action_event_sequence']) is int
    ctx.operation_store.clear_action_display();assert ctx.read_state()['action_display_epoch']==1
    assert all(actions.safe_counter(value)==0 for value in (True,-1,2**53,'PRIVATE',{},None))


def test_saved_feedback_path_requires_runtime_witness_for_real_hash_only_record(tmp_path):
    from native_git import GitFailure
    ctx=Context(tmp_path/'state.json');owner=str(uuid.uuid4());chosen='homeassistant/configuration.yaml';foreign='homeassistant/unreviewed-private-name.yaml';generation=ctx.read_state()['operation_generation']
    accepted,record=ctx.operation_store.claim_command(owner,'native_review_save',generation,{'selected':[chosen]})
    assert accepted and 'payload' not in record and record['payload_sha256']
    action=actions.Action(ctx,'native_review_save',owner,generation);action.inputs={'selected':[chosen]};action.payload_sha256=record['payload_sha256'];action.capture(GitFailure('PRIVATE',diagnostic_code='file_missing',diagnostic_context={'path':chosen}));event=action.emit('failed',action.primary,action.branches)
    raw=ctx.read_state();assert actions.snapshot_history(raw,ctx.operation_store)[-1]['feedback']['path']==chosen
    tampered=copy.deepcopy(raw);saved=tampered['action_events'][-1];saved['feedback']['path']=foreign;target=tampered['command_records'][owner];target['diagnostic_inputs']={'selected':[foreign]};target['result']={'action_feedback':copy.deepcopy(saved['feedback'])}
    restored=actions.snapshot_history(tampered,ctx.operation_store)[-1];assert restored['feedback']['path']=='' and foreign not in restored['message'] and restored['hierarchy']
    assert target['payload_sha256']==record['payload_sha256'] and 'payload' not in target
    restarted=state.OperationStore(ctx.operation_store.path);restored=actions.snapshot_history(raw,restarted)[-1]
    assert restored['feedback']['path']=='' and restored['hierarchy']
    tampered=copy.deepcopy(raw);tampered['command_records'][owner]['payload_sha256']='0'*64
    assert actions.snapshot_history(tampered,ctx.operation_store)[-1]['feedback']['path']==''
    tampered=copy.deepcopy(raw);tampered['command_records'][owner]['generation']=False
    assert actions.snapshot_history(tampered,ctx.operation_store)[-1]['feedback']['path']==''
    assert len(ctx.operation_store._diagnostic_paths)<=128


def test_stdlib_output_listener_stop_is_bounded_and_owned_worker_joins(tmp_path):
    import logging,queue,time
    ctx=Context(tmp_path/'state.json');entered=threading.Event();release=threading.Event()
    ctx._log_stdout=lambda message:(entered.set(),release.wait(2))
    output=queue.Queue(maxsize=2);handler=actions.SafeQueueHandler(output);listener=actions.BoundedQueueListener(output,actions.SafeStdoutHandler());listener.start();worker=listener._thread
    event={'message':'Fixed safe output'};record=logging.makeLogRecord({'safe_event':event,'safe_ctx':ctx})
    try:
        handler.handle(record);assert entered.wait(1)
        start=time.monotonic();assert listener.stop(0.01) is False;assert time.monotonic()-start<0.2
    finally:
        release.set();worker.join(2);assert not worker.is_alive();assert listener.stop(0.01) is True
    assert output.unfinished_tasks==0


def test_output_worker_contains_sink_baseexception_and_keeps_business_result(tmp_path):
    ctx=Context(tmp_path/'state.json');sentinel='PRIVATE-OUTPUT-EXCEPTION'
    def fail(message):raise BaseException(sentinel)
    ctx._log_stdout=fail
    with actions.scope(ctx,'native_tree') as action:action.result={'ok':True}
    assert actions.wait_for_stdout(1) and actions.STDOUT_LISTENER._thread.is_alive()
    assert ctx.read_state()['action_events'][-1]['outcome']=='succeeded' and sentinel not in json.dumps(ctx.read_state())
