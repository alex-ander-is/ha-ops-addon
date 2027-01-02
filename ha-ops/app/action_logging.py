"""Standard logging glue for bounded, correlated operational journeys.

This observes actions. It never grants, settles, retries, or releases an operation.
"""
from contextlib import contextmanager
from contextvars import ContextVar, copy_context
import copy
import json
import logging
from logging.handlers import QueueHandler, QueueListener
import queue
import threading
import time
import re
import sys
import traceback
import uuid
from datetime import datetime, timezone

from selection_diagnostics import project, format_feedback, REASONS

CURRENT=ContextVar('ha_ops_action',default=None)
RETHROWN=ContextVar('ha_ops_logged_transport_error',default=None)
EMITTING=ContextVar('ha_ops_action_sink',default=False)
MAX_FRAMES=128
MAX_CAUSES=16
MAX_EVENT_BYTES=24576
OUTCOMES=frozenset(('intent','progress','queued','succeeded','failed','degraded','awaiting_confirmation','unknown','refused','observed'))
ACTIONS=frozenset(('clear_display_state', 'clear_preview', 'deleted_devices_confirm', 'deleted_devices_delete', 'deleted_devices_preview', 'deleted_devices_preview_diff_get', 'deleted_devices_revert', 'direct_allow', 'direct_authorization', 'direct_bootstrap', 'direct_session', 'direct_setup', 'disk_usage', 'docker_build_cache_prune', 'docker_build_cache_prune_resolve', 'encryption_active', 'encryption_create', 'encryption_export', 'encryption_import', 'encryption_intention', 'encryption_lock', 'encryption_reset', 'encryption_status', 'encryption_validate', 'generate_key', 'help_read', 'native_apply', 'native_apply_logs', 'native_confirm_selection', 'native_folders', 'native_history', 'native_history_diff', 'native_inspect_apply', 'native_inspect_save', 'native_leave_apply', 'native_prepare', 'native_preview', 'native_preview_file', 'native_reboot_host', 'native_reload_file', 'native_review_apply', 'native_review_restore', 'native_review_save', 'native_rollback_apply', 'native_save', 'native_start_storage_core', 'native_stop_storage_core', 'native_tree', 'native_verify_apply', 'pending_deleted_devices_diff_get', 'retained_devices_delete', 'retained_devices_preview', 'select_retained_device', 'server_startup', 'unknown_action', 'user_state_reload'))
STAGES=frozenset(('admission', 'app_service_before_start', 'app_service_stopped', 'attachment', 'authority_validation', 'awaiting_confirmation', 'backup', 'before_live_write', 'bind_repository', 'child_commit', 'clear_display', 'core_start', 'core_stop', 'docker_prune', 'docker_usage', 'external_command', 'fetch_source', 'filesystem_usage', 'finalize_controls', 'history_read', 'host_reboot_intent', 'host_reboot_requested', 'inspect_recovery', 'intent', 'issue_push', 'key_catalog', 'key_validation', 'mqtt_classify', 'mqtt_connect', 'mqtt_delete', 'mqtt_read', 'mqtt_verify', 'observing_core', 'operation_validation', 'path_validation', 'permissions', 'policy_inspection', 'prepare_index', 'proposal_validation', 'provider', 'read_data', 'ready', 'reconcile_publication', 'recovery', 'registry_diff', 'registry_read', 'registry_validate', 'remote_lease', 'request_validation', 'response', 'restart_intent', 'review_ready', 'review_validation', 'rolling_back', 'scope_validation', 'selection_update', 'snapshot', 'snapshot_validation', 'snapshotting', 'source_validation', 'staging_objects', 'storage_awaiting_confirmation', 'storage_before_start', 'storage_recovery_stopped', 'storage_rolled_back', 'storage_stopped', 'storage_validating', 'supervisor_request', 'supervisor_usage', 'syntax', 'transform', 'validating', 'validation', 'worker_started', 'write_live'))


def _generation(value):
    return value if type(value) is int and 0<=value<=2147483647 else None


def _id(value):
    value=value.lower() if type(value) is str else value
    return value if type(value) is str and re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',value) else None


def _native_frames(error,include_active=False):
    """Use native traceback traversal; retain only actual registered App code."""
    from selection_diagnostics import trusted_registry
    codes=trusted_registry()[0]
    tb=BaseException.__dict__['__traceback__'].__get__(error,type(error));frames=[];omitted=0
    chain=list(traceback.walk_tb(tb))
    if include_active:
        active=list(reversed(list(traceback.walk_stack(None))))
        first=chain[0][0].f_code if chain else None
        prefix=[]
        for frame,line in active:
            if frame.f_code is first:break
            if frame.f_code in codes and codes[frame.f_code][0]!='action_logging':prefix.append((frame,line))
        chain=prefix+chain
    for frame,line in chain:
        known=codes.get(frame.f_code)
        if known is None:omitted+=1;continue
        if len(frames)>=MAX_FRAMES:omitted+=1;continue
        frames.append(dict(module=known[0],function=known[1],line=max(1,min(line,100000))))
    return frames,omitted


def exception_hierarchy(error):
    nodes=[];seen=set();current=error;omitted=0
    while current is not None and id(current) not in seen:
        seen.add(id(current))
        if len(nodes)>=MAX_CAUSES:omitted+=1;break
        safe=project(current,'request_validation');frames,count=_native_frames(current,include_active=not nodes)
        nodes.append(dict(type=safe['context']['error_type'],frames=frames,omitted_frames=count))
        cause=BaseException.__dict__['__cause__'].__get__(current,type(current))
        suppressed=BaseException.__dict__['__suppress_context__'].__get__(current,type(current))
        context=BaseException.__dict__['__context__'].__get__(current,type(current))
        current=cause if cause is not None else None if suppressed else context
    if current is not None and id(current) in seen:omitted+=1
    return dict(causes=nodes,omitted_causes=omitted)


def event_text(event):
    text='Action '+event['action']+' | '+event['outcome']+' | '+event['stage']+' | Reference: '+event['action_id']
    if event.get('command_id'):text+=' | Command: '+event['command_id']
    feedback=event.get('feedback')
    if feedback:text+='\n'+feedback['message']
    for index,branch in enumerate(event.get('hierarchy',[])):
        text+='\n'+{'failure':'Failure','recovery':'Recovery failure','component':'Component warning','detection':'Detected refusal (not an exception)'}.get(branch.get('role'),'Failure')+' hierarchy ('+branch.get('stage',event['stage'])+'): '
        for cause_index,cause in enumerate(branch['causes']):
            text+='\n  '+('Exception' if cause_index==0 else 'Caused/context')+': '+cause['type']
            for depth,frame in enumerate(cause['frames']):text+='\n    '+('  '*min(depth,12))+frame['module']+' / '+frame['function']+' @ line '+str(frame['line'])
            if cause['omitted_frames']:text+='\n    Omitted external/budget frames: '+str(cause['omitted_frames'])
        if branch['omitted_causes']:text+='\n  Omitted cyclic/budget causes: '+str(branch['omitted_causes'])
    if event.get('omitted_detections'):text+='\nAdditional failure/component detections omitted: '+str(event['omitted_detections'])
    return text


class SafeStdoutHandler(logging.Handler):
    def createLock(self):self.lock=None
    def emit(self,record):
        event=record.safe_event;ctx=record.safe_ctx
        token=EMITTING.set(True)
        try:
            if getattr(record,'safe_observational',False):
                print('[ha-ops] '+event['message'],flush=True)
                return
            sink=getattr(ctx,'_log_stdout',None);candidate=getattr(ctx,'log',None)
            if candidate is not None and getattr(candidate,'__func__',None) is not getattr(type(ctx),'log',None):candidate(event['message'])
            elif sink:sink(event['message'])
            else:print('[ha-ops] '+event['message'],flush=True)
        except BaseException:pass
        finally:EMITTING.reset(token)


class SafeQueueHandler(QueueHandler):
    def createLock(self):self.lock=None
    def prepare(self,record):
        # Never invoke default formatter/exception text preparation.
        clean=copy.copy(record);clean.args=None;clean.exc_info=None;clean.exc_text=None
        return clean
    def enqueue(self,record):
        try:self.queue.put_nowait(record)
        except queue.Full:
            if getattr(record,'safe_observational',False):return
            try:record.safe_ctx.operation_store.note_action_sink_drop()
            except Exception:pass
    def handleError(self,record):pass  # stdlib default can print raw traceback.


class BoundedQueueListener(QueueListener):
    def start(self):
        if self._thread is not None and self._thread.is_alive():return
        self._stop_enqueued=False;super().start()
    def stop(self,timeout=0.25):
        thread=self._thread
        if thread is None:return True
        if not thread.is_alive():self._thread=None;return True
        if not getattr(self,'_stop_enqueued',False):
            try:self.enqueue_sentinel();self._stop_enqueued=True
            except queue.Full:return False
        thread.join(max(0,min(timeout,2)))
        if thread.is_alive():return False
        self._thread=None;return True


if 'STDOUT_LISTENER' not in globals():
    STDOUT_QUEUE=queue.Queue(maxsize=256)
    STDOUT_HANDLER=SafeQueueHandler(STDOUT_QUEUE)
    STDOUT_LISTENER=BoundedQueueListener(STDOUT_QUEUE,SafeStdoutHandler())
    STDOUT_LISTENER.start()  # One stdlib daemon; no request context/authority is copied.


def wait_for_stdout(timeout=1):
    """Bounded observation seam; business operations never wait for stdout."""
    deadline=time.monotonic()+max(0,min(timeout,2))
    while STDOUT_QUEUE.unfinished_tasks and time.monotonic()<deadline:time.sleep(0.001)
    return not STDOUT_QUEUE.unfinished_tasks


class SafeActionHandler(logging.Handler):
    _ha_ops_action_handler=True
    def createLock(self):self.lock=None  # Store owns its per-context atomic lock.
    def emit(self,record):
        event=getattr(record,'safe_event',None);ctx=getattr(record,'safe_ctx',None)
        if event is None or ctx is None or EMITTING.get():return
        token=EMITTING.set(True)
        try:
            if not getattr(record,'safe_observational',False):
                try:ctx.operation_store.append_action_event(event)
                except Exception:pass
            STDOUT_HANDLER.handle(record)  # Bounded nonblocking stdlib handoff.
        finally:EMITTING.reset(token)


LOGGER=logging.getLogger('ha_ops.actions')
LOGGER.setLevel(logging.INFO)
LOGGER.propagate=False
if not any(getattr(handler,'_ha_ops_action_handler',False) for handler in LOGGER.handlers):LOGGER.addHandler(SafeActionHandler())


class Action:
    def __init__(self,ctx,name,command_id=None,generation=None,action_id=None,observational=False):
        self.observational=observational
        self.ctx=ctx;self.action=name if name in ACTIONS else 'unknown_action';self.command_id=_id(command_id)
        self.action_id=action_id or self.command_id or str(uuid.uuid4());self.generation=_generation(generation)
        self.stage='request_validation';self.queued=False;self.queue_emitted=False;self.finished=False;self.primary=None;self.branches=[];self.errors=[];self.stages=set();self.last_emitted_stage=None;self.primary_fatal=False;self.degraded=False;self.operation_id=None;self.result=None;self.optional_seen=set();self.omitted_detections=0;self.refusal_key=None;self.inputs={};self.payload_sha256=None
    def emit(self,outcome,feedback=None,hierarchy=None):
        if outcome not in OUTCOMES:return
        try:
            event=dict(schema=1,event_id=str(uuid.uuid4()),action_id=self.action_id,command_id=self.command_id,generation=self.generation,operation_id=self.operation_id,action=self.action,stage=self.stage,outcome=outcome,at=datetime.now(timezone.utc).isoformat(),feedback=feedback,hierarchy=hierarchy or [],omitted_detections=self.omitted_detections)
            event['message']=event_text(event)
            if len(json.dumps(event).encode())>MAX_EVENT_BYTES:
                event['omitted_detections']+=max(0,len(event['hierarchy'])-1)
                event['hierarchy']=event['hierarchy'][:1]
                for branch in event['hierarchy']:
                    branch['omitted_causes']+=max(0,len(branch['causes'])-2);branch['causes']=branch['causes'][:2]
                    for cause in branch['causes']:cause['omitted_frames']+=max(0,len(cause['frames'])-24);cause['frames']=cause['frames'][:24]
                event['message']=event_text(event)
            event=validate_event(event)
            if event is None:return None
            logging.LoggerAdapter(LOGGER,{'safe_event':event,'safe_ctx':self.ctx,'safe_observational':self.observational}).log(logging.ERROR if outcome in ('failed','refused') else logging.WARNING if outcome in ('unknown','degraded') else logging.INFO,'')
            return event
        except Exception:return None
    def progress(self,stage):
        if stage not in STAGES or self.finished:return
        self.stage=stage
        if stage!=self.last_emitted_stage:self.last_emitted_stage=stage;self.emit('progress')
    def remember_path(self,safe):
        if self.observational or not safe.get('path') or not self.command_id:return
        try:self.ctx.operation_store.remember_diagnostic_path(self.command_id,self.generation,self.payload_sha256,safe['path'])
        except Exception:pass

    def capture(self,error,feedback=None,fatal=True):
        if self.finished:return self.primary
        if type(feedback) is dict and feedback.get('stage') in STAGES:self.stage=feedback['stage']
        if any(previous is error and (was_fatal or not fatal) for previous,was_fatal in self.errors):
            if feedback is not None:
                safe=copy.deepcopy(feedback);safe.setdefault('schema',1);bound_feedback_path(safe,self.inputs);self.remember_path(safe);self.primary=safe;self.primary_fatal=fatal
                for branch in self.branches:
                    if branch.get('role')==('failure' if fatal else 'component'):branch['stage']=self.stage;break
            return self.primary
        if len(self.errors)<32:self.errors.append((error,fatal))
        if not fatal:
            key=(type(error),self.stage)
            if key in self.optional_seen:self.omitted_detections+=1;return self.primary
            self.optional_seen.add(key)
        try:
            safe=copy.deepcopy(feedback) if feedback else project(error,self.stage)
            if feedback is not None:safe.setdefault('schema',1)
            if feedback is None:
                reads={'disk_usage','native_preview','native_history','native_history_diff','native_tree','native_folders','native_preview_file','native_reload_file','deleted_devices_preview','retained_devices_preview','encryption_validate','encryption_status','native_apply_logs','help_read'}
                safe['stage']=self.stage
                safe.update(schema=1,command_id=self.command_id or self.action_id,generation=self.generation or 0,phase='operation_pre_effect' if self.action in {'native_review_save','native_review_apply','native_review_restore'} else 'read_failed' if self.action in reads else 'operation_unknown')
                if self.operation_id:safe['operation_id']=self.operation_id
                format_feedback(safe)
            bound_feedback_path(safe,self.inputs);self.remember_path(safe)
            if self.primary is None or fatal and not self.primary_fatal or feedback is not None:
                self.primary=safe;self.primary_fatal=fatal
            branch=exception_hierarchy(error);branch.update(role='failure' if fatal and not any(row.get('role')=='failure' for row in self.branches) else 'recovery' if fatal else 'component',stage=self.stage)
            same=next((row for row in self.branches if row['causes']==branch['causes'] and row.get('stage')==branch['stage'] and (row.get('role')=='component')==(not fatal)),None)
            if same is None and len(self.branches)<8:
                if branch['role']=='failure':self.branches.insert(0,branch)
                else:self.branches.append(branch)
            elif same is None:self.omitted_detections+=1
            if not fatal:self.degraded=True
            return safe
        except Exception:return self.primary
    def reconcile_save_settlement(self):
        if self.observational or self.action!='native_save' or not self.primary or not self.command_id:return
        try:
            state=self.ctx.read_state();records=state.get('command_records') or {};record=records.get(self.command_id) or {};operation=state.get('active_operation') or {};result=record.get('result') or {}
            if (state.get('operation_generation')!=self.generation or record.get('generation')!=self.generation or record.get('command')!='native_save' or record.get('status')!='terminal' or operation or not record.get('accepted_at') or any(other.get('accepted_at','')>record['accepted_at'] for other in records.values() if isinstance(other,dict))):return
            if result.get('ok') is not False or result.get('safe_terminal') is not True or result.get('published') is True or type(self.payload_sha256) is not str or re.fullmatch(r'[0-9a-f]{64}',self.payload_sha256) is None or record.get('payload_sha256')!=self.payload_sha256 or result.get('publication_observed') is True or self.stage in {'reconcile_publication','finalize_controls'}:return
            if result.get('published') is False:
                phase='not_published' if result.get('lease_rejected') is True else 'rolled_back'
            elif ('published' not in result and result.get('lease_rejected') is not True and result.get('publication_issued') is not True and self.stage in {'request_validation','review_validation'}):phase='operation_pre_effect'
            else:return
            self.primary['phase']=phase;self.primary['action']=REASONS[self.primary['code']][1];format_feedback(self.primary)
        except Exception:pass

    def enrich(self,event):
        if self.observational or not self.command_id:return
        try:
            with self.ctx.operation_store._condition:
                current=self.ctx.read_state();records=dict(current.get('command_records') or {});record=records.get(self.command_id)
                if not isinstance(record,dict) or record.get('status')!='terminal' or record.get('generation')!=self.generation or current.get('operation_generation')!=self.generation:return
                if any(row.get('accepted_at','')>record.get('accepted_at','') for row in records.values() if isinstance(row,dict)):return
                result=dict(record.get('result') or {});result.update(action_event_id=event['event_id'])
                if self.primary:
                    result['action_feedback']=self.primary
                    if self.action=='native_save':result['message']=self.primary['message']
                records[self.command_id]={**record,'result':result};self.ctx.write_state({'command_records':records})
        except Exception:pass
    def refuse(self,key=None,code='action_refused',phase='operation_unknown',fatal=True,context=None):
        if self.primary is not None and (not fatal or self.primary_fatal):return self.primary
        from selection_diagnostics import trusted_registry
        frames=[];codes=trusted_registry()[0];omitted=0
        for frame,line in reversed(list(traceback.walk_stack(None))):
            known=codes.get(frame.f_code)
            if known and known[0]!='action_logging':frames.append(dict(module=known[0],function=known[1],line=line))
            else:omitted+=1
        summary,advice=REASONS[code];context={**(context or {}),'error_type':'DetectedRefusal'}
        if key or self.refusal_key:context['message_key']=key or self.refusal_key
        safe=dict(schema=1,code=code,reason=summary,summary=summary,action=advice,stage=self.stage,path='',context=context,eligibility=False,phase=phase,command_id=self.command_id or self.action_id,generation=self.generation or 0)
        self.primary=format_feedback(safe);self.primary_fatal=fatal
        if not fatal:self.degraded=True
        self.branches.append(dict(role='detection',stage=self.stage,causes=[dict(type='DetectedRefusal',frames=frames[:MAX_FRAMES],omitted_frames=omitted+max(0,len(frames)-MAX_FRAMES))],omitted_causes=0))
        return self.primary
    def finish(self,result=None,error=None):
        if self.finished:return
        if error is not None:self.capture(error)
        if self.primary_fatal and self.primary:self.stage=self.primary['stage']
        self.finished=True
        if self.queued:
            if not self.queue_emitted:self.emit('queued')
            return
        outcome='failed' if error is not None or result is False or type(result) is dict and result.get('ok') is False else 'degraded' if self.degraded else 'succeeded'
        if outcome=='failed' and self.primary is None:self.refuse()
        if self.primary and self.primary_fatal:outcome='failed'
        if type(result) is dict and result.get('duplicate') is True:outcome='observed'
        try:
            state={} if self.observational else self.ctx.read_state();operation=state.get('active_operation') or {};evidence=operation.get('evidence') or {}
            if operation:self.operation_id=_id(operation.get('command_id'))
            if state.get('deleted_devices_pending_confirmation') and self.action=='deleted_devices_delete' and not self.primary:outcome='awaiting_confirmation'
            if result is None and state.get('last_action')==self.action and state.get('last_status') in ('error','interrupted'):outcome='failed'
            if self.primary_fatal and self.primary and self.primary.get('phase') in ('unknown','published_recovery_required','local_effect','operation_unknown'):outcome='unknown'
        except Exception:pass
        event=self.emit(outcome,self.primary,self.branches)
        if event is not None:self.enrich(event)


@contextmanager
def scope(ctx,name,command_id=None,generation=None,*,observational=False):
    existing=CURRENT.get()
    if existing is not None and not observational:
        if command_id and existing.command_id is None:
            existing.command_id=_id(command_id);existing.generation=_generation(generation)
        yield existing
        return
    RETHROWN.set(None)
    action=Action(ctx,name,command_id,generation,observational=observational);token=CURRENT.set(action);action.emit('intent')
    try:yield action
    except BaseException as error:
        action.finish(error=error)
        RETHROWN.set(error)
        raise
    finally:
        if not action.finished:action.finish(action.result)
        CURRENT.reset(token)


def progress(stage):
    action=CURRENT.get()
    if action is not None:action.progress(stage)


def capture(error,feedback=None,fatal=True):
    action=CURRENT.get()
    return action.capture(error,feedback,fatal) if action else None


def safe_error(error,fatal=True):
    feedback=capture(error,fatal=fatal)
    if feedback is not None:return feedback['message']
    safe=project(error,'request_validation');safe.update(command_id='00000000-0000-4000-8000-000000000000',generation=0,phase='operation_unknown');return format_feedback(safe)['message']


def copied_worker(target):
    context=copy_context();parent=CURRENT.get()
    def run(*args,**kwargs):
        def execute():
            if parent is None:
                ctx=getattr(target,'__self__',None)
                if not hasattr(ctx,'operation_store'):ctx=next((item for item in args if hasattr(item,'operation_store')),None)
                if ctx is not None:
                    with scope(ctx,'unknown_action') as action:
                        try:result=target(*args,**kwargs);action.result=result;return result
                        except BaseException as error:action.capture(error);action.result=False;return None
                class StdoutContext:
                    def read_state(self):return {}
                    def _log_stdout(self,message):print('[ha-ops] '+message,flush=True)
                with scope(StdoutContext(),'unknown_action') as action:
                    try:result=target(*args,**kwargs);action.result=result;return result
                    except BaseException as error:action.capture(error);action.result=False;return None
            worker=Action(parent.ctx,parent.action,parent.command_id,parent.generation,parent.action_id,observational=parent.observational);worker.stages=set(parent.stages);token=CURRENT.set(worker)
            try:
                worker.progress('worker_started');result=target(*args,**kwargs);worker.finish(result);return result
            except BaseException as error:worker.finish(error=error);return None
            finally:CURRENT.reset(token)
        def isolated():
            from native_encryption import detached_request_authority
            with detached_request_authority():return execute()
        return context.run(isolated)
    return run


def compatibility_log(ctx,message):
    # Operational source text is deliberately not reinterpreted as a safe event.
    # Semantic hooks and owning catches provide the standard structured path.
    if EMITTING.get():return
    if CURRENT.get() is None:
        try:
            from state import redact_sensitive_text
            ctx._log_stdout(redact_sensitive_text(message))
        except Exception:pass


def validate_event(value):
    """Strict data projection, shared by append and public snapshot replay."""
    from selection_diagnostics import reproject_saved_feedback, safe_path, MODULES
    import types
    if type(value) is not dict or set(value)-{'schema','event_id','action_id','command_id','generation','operation_id','action','stage','outcome','at','feedback','hierarchy','message','sequence','omitted_detections'}:return None
    if type(value.get('schema')) is not int or value['schema']!=1 or not _id(value.get('event_id')) or not _id(value.get('action_id')):return None
    if type(value.get('action')) is not str or value['action'] not in ACTIONS or type(value.get('stage')) is not str or value['stage'] not in STAGES or type(value.get('outcome')) is not str or value['outcome'] not in OUTCOMES:return None
    for key in ('command_id','operation_id'):
        if value.get(key) is not None and not _id(value[key]):return None
    generation=value.get('generation')
    if generation is not None and (type(generation) is not int or generation<0 or generation>2147483647):return None
    at=value.get('at')
    if type(at) is not str or not re.fullmatch(r'\d{4}-\d\d-\d\dT[0-9:.+Z-]{8,32}',at):return None
    clean={key:value.get(key) for key in ('schema','event_id','action_id','command_id','generation','operation_id','action','stage','outcome','at')}
    feedback=value.get('feedback')
    if feedback is not None:
        if type(feedback) is not dict:return None
        stage=feedback.get('stage');candidate=dict(feedback,stage='request_validation')
        safe=reproject_saved_feedback(candidate,clean['command_id'] or clean['action_id'],generation or 0)
        if safe is None or stage not in STAGES:return None
        safe['stage']=stage;format_feedback(safe);clean['feedback']=safe
    else:clean['feedback']=None
    branches=value.get('hierarchy',[])
    if type(branches) is not list or len(branches)>8:return None
    clean['hierarchy']=[]
    for branch in branches:
        if type(branch) is not dict or set(branch)!={'causes','omitted_causes','role','stage'} or branch.get('role') not in ('failure','recovery','component','detection') or branch.get('stage') not in STAGES or type(branch['omitted_causes']) is not int or not 0<=branch['omitted_causes']<=100000:return None
        causes=branch['causes']
        if type(causes) is not list or len(causes)>MAX_CAUSES:return None
        checked=[]
        for cause in causes:
            if type(cause) is not dict or set(cause)!={'type','frames','omitted_frames'} or type(cause['type']) is not str or cause['type'] not in {'RuntimeError','ValueError','TypeError','AssertionError','KeyError','OSError','PermissionError','FileNotFoundError','TimeoutError','UnicodeDecodeError','RegisteredFailure','ApplicationError','SyntaxError','AttributeError','IndexError','NameError','ZeroDivisionError','RecursionError','MemoryError','DetectedRefusal','JSONDecodeError'} or type(cause['omitted_frames']) is not int or not 0<=cause['omitted_frames']<=100000:return None
            frames=cause['frames']
            if type(frames) is not list or len(frames)>MAX_FRAMES:return None
            rows=[]
            for row in frames:
                if type(row) is not dict or set(row)!={'module','function','line'} or row.get('module') not in MODULES or type(row.get('function')) is not str or not re.fullmatch(r'[A-Za-z0-9_<>]+(?: / [A-Za-z0-9_<>]+)*',row['function']) or type(row.get('line')) is not int or not 1<=row['line']<=100000:return None
                from selection_diagnostics import valid_location
                if not valid_location(row):return None
                rows.append(dict(row))
            checked.append(dict(type=cause['type'],frames=rows,omitted_frames=cause['omitted_frames']))
        clean['hierarchy'].append(dict(causes=checked,omitted_causes=branch['omitted_causes'],role=branch['role'],stage=branch['stage']))
    sequence=value.get('sequence')
    if sequence is not None:
        if type(sequence) is not int or sequence<1:return None
        clean['sequence']=sequence
    count=value.get('omitted_detections',0)
    if type(count) is not int or not 0<=count<=10000000:return None
    clean['omitted_detections']=count
    clean['message']=event_text(clean)
    if len(json.dumps(clean).encode())>MAX_EVENT_BYTES:return None
    return clean


def safe_counter(value):
    return value if type(value) is int and 0<=value<2**53-1 else 0


def snapshot_history(raw,store=None):
    if type(raw) is not dict:return []
    result=[];records=raw.get('command_records');records=records if type(records) is dict else {}
    events=raw.get('action_events')
    if type(events) is not list:return []
    for event in events[-256:]:
        try:safe=validate_event(event)
        except Exception:safe=None
        if safe is None:continue
        command_id=safe.get('command_id');record=records.get(command_id)
        if record is not None and type(record) is not dict:continue
        if record and (record.get('command')!=safe['action'] or safe['generation'] is not None and record.get('generation')!=safe['generation']):continue
        feedback=safe.get('feedback') or {}
        if feedback.get('path') and (safe['generation'] is None or store is None or not store.diagnostic_path_matches(command_id,record,feedback['path'])):
            safe['feedback']['path']='';format_feedback(safe['feedback']);safe['message']=event_text(safe)
        result.append(safe)
    return result


_IDLE_FAILURES={}
def quiet_failure(ctx,error):
    import time
    key=type(error);now=time.monotonic()
    previous=_IDLE_FAILURES.get(key)
    if previous is not None and now-previous<60:return
    if len(_IDLE_FAILURES)>32:_IDLE_FAILURES.clear()
    _IDLE_FAILURES[key]=now
    with scope(ctx,'unknown_action') as action:action.capture(error);action.result=False


def translated(key,text):
    import i18n
    action=CURRENT.get()
    if action is not None and type(key) is str and key.startswith('error.') and key in i18n.EN_TEXT:action.refusal_key=key
    return text


def refuse(code='action_refused',key=None,pre_effect=False):
    action=CURRENT.get()
    if action is not None:return action.refuse(key,code,'operation_pre_effect' if pre_effect else 'operation_unknown')


def _selection_diagnostic_paths(selection):
    """Keep bounded, canonical request paths only; this grants no operation authority."""
    from selection_diagnostics import safe_path
    if type(selection) is not dict or type(selection.get('version')) is not int or selection['version'] not in (1,2):return None
    fields={'version','include','exclude'}
    if selection['version']==2:fields.update(('file_include','file_exclude'))
    names=fields-{'version'}
    if (set(selection)!=fields or any(type(selection[name]) is not list for name in names)
            or sum(len(selection[name]) for name in names)>2000):return None
    from native_scope import Selection
    try:
        if any(type(path) is not str or len(path)>512 or len(path.encode('utf8','strict'))>512
                for name in names for path in selection[name]):return None
        rules=Selection.parse(json.dumps(selection).encode())
        paths=rules.include+rules.exclude+rules.file_include+rules.file_exclude
        return [path for path in paths if safe_path(path)==path]
    except (ValueError,TypeError,UnicodeError):return None


def diagnostic_inputs(payload,review=None):
    from selection_diagnostics import safe_path
    result={}
    if type(payload) is dict:
        selected=payload.get('selected')
        if type(selected) is list and len(selected)<=2000 and all(type(path) is str and safe_path(path)==path for path in selected) and len(set(selected))==len(selected):result['selected']=list(selected)
        proposal=payload.get('proposal')
        if type(proposal) is dict and type(proposal.get('encryption')) is list and len(proposal['encryption'])<=2000:
            rows=proposal['encryption']
            if all(type(row) is dict and set(row)=={'path','encrypted','key_id'} and type(row['encrypted']) is bool and type(row['path']) is str and safe_path(row['path'])==row['path'] for row in rows):result['proposal']={'encryption':[{'path':row['path']} for row in rows]}
        paths=_selection_diagnostic_paths(proposal.get('selection')) if type(proposal) is dict else None
        if paths is not None:result['selection']=paths
    if type(review) is dict:
        files=(review.get('public') or {}).get('files')
        if type(files) is list and len(files)<=2000:
            paths=[row.get('path') for row in files if type(row) is dict]
            if len(paths)==len(files) and all(type(path) is str and safe_path(path)==path for path in paths):result['review']={'files':paths}
        if type(payload) is dict and type(payload.get('review_id')) is str and payload['review_id']==review.get('nonce'):
            proposal=review.get('proposal')
            paths=_selection_diagnostic_paths(proposal.get('selection')) if type(proposal) is dict else None
            if paths is not None:result['selection']=paths
    return result


def runtime_input_paths(inputs):
    from selection_diagnostics import safe_path
    if type(inputs) is not dict or set(inputs)-{'selected','proposal','review','selection'}:return set()
    paths=[]
    if 'selected' in inputs:
        if type(inputs['selected']) is not list:return set()
        paths+=inputs['selected']
    if 'proposal' in inputs:
        proposal=inputs['proposal']
        if type(proposal) is not dict or set(proposal)!={'encryption'} or type(proposal['encryption']) is not list:return set()
        for row in proposal['encryption']:
            if type(row) is not dict or set(row)!={'path'}:return set()
            paths.append(row['path'])
    if 'review' in inputs:
        review=inputs['review']
        if type(review) is not dict or set(review)!={'files'} or type(review['files']) is not list:return set()
        paths+=review['files']
    if 'selection' in inputs:
        if type(inputs['selection']) is not list or len(inputs['selection'])>2000:return set()
        paths+=inputs['selection']
    if len(paths)>4000 or any(type(path) is not str or safe_path(path)!=path for path in paths):return set()
    return set(paths)


def capture_pre_effect(error):
    active=CURRENT.get()
    if active is None:return None
    active.progress('request_validation')
    safe=project(error,active.stage)
    if type(error) in (ValueError,TypeError,json.JSONDecodeError,UnicodeDecodeError,RecursionError):
        safe.update(code='request_invalid',summary=REASONS['request_invalid'][0],reason=REASONS['request_invalid'][0],action=REASONS['request_invalid'][1])
    safe.update(schema=1,command_id=active.command_id or active.action_id,generation=active.generation or 0,phase='operation_pre_effect');format_feedback(safe)
    return active.capture(error,safe)


def component_returncode(returncode):
    context={'returncode':returncode} if type(returncode) is int and -255<=returncode<=255 else {}
    active=CURRENT.get()
    if active is not None:return active.refuse(code='external_command_failed',phase='read_failed',fatal=False,context=context)['message']
    safe=dict(schema=1,code='external_command_failed',summary=REASONS['external_command_failed'][0],reason=REASONS['external_command_failed'][0],action=REASONS['external_command_failed'][1],path='',stage='external_command',context={**context,'error_type':'DetectedRefusal'},command_id=str(uuid.uuid4()),generation=0,phase='read_failed',eligibility=False)
    return format_feedback(safe)['message']


def bound_feedback_path(feedback,inputs):
    if feedback.get('path') and feedback['path'] not in runtime_input_paths(inputs):
        feedback['path']='';format_feedback(feedback)
    return feedback


def consume_rethrown(error):
    captured=RETHROWN.get();RETHROWN.set(None)
    return captured is error
