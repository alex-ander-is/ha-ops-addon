"""Bounded diagnostic vocabulary and projection for existing native Save commands.

This describes errors; it grants no operation, publication, or retry authority.
"""
import errno
import json
import dis
import functools
import traceback
import re
import sys
import subprocess
import types

# Producer-selected identifiers. Exception text is never a lookup key.
REASONS = {
 'source_changed': ('The reviewed Git source changed.', 'Reload the App to read the current Git baseline, then reselect and review your pending choices.'),
 'source_unavailable': ('The Git source is unavailable.', 'Check Git connectivity, then Refresh Git Source.'),
 'prepared_missing': ('A prepared Git source is required.', 'Refresh Git Source before reviewing selection changes.'),
 'subject_invalid': ('The Git Commit Title is not a valid single bounded line.', 'Use one line of at most 240 UTF-8 bytes for the Git Commit Title.'),
 'parent_ack_required': ('Required parent or tracking properties have not been acknowledged.', 'Review and acknowledge the required properties in the final confirmation.'),
 'git_request_invalid': ('Native Git command framing was refused.', 'Reload the App and report the diagnostic reference if a fresh review is refused.'),
 'proposal_invalid': ('The complete selection proposal is invalid.', 'Reload the App and review the preserved selection again.'),
 'scope_invalid': ('The tracking selection is invalid.', 'Correct the selected file or folder paths and review again.'),
 'scope_changed': ('The confirmed tracking baseline changed.', 'Reload the App to read the current tracking baseline, then reselect and review your pending choices.'),
 'key_changed': ('The selected Encryption Key changed.', 'Reload the App to read the current key baseline, then reselect and review your pending choices.'),
 'key_required': ('A required encryption or recovery key is unavailable.', 'Import the required recovery key or select an eligible Encryption Key.'),
 'key_invalid': ('The encryption identity or recipient is unsupported.', 'Import a supported native key and select it again.'),
 'authority_changed': ('Administrator encryption authorization expired or changed.', 'Reopen the App through administrator ingress and review again.'),
 'subset_invalid': ('An encryption choice is outside the proposed Track selection.', 'Select Track for that eligible file, or clear its Encrypt choice.'),
 'warning_required': ('Explicit plaintext WARNING acknowledgement is required.', 'Acknowledge the plaintext WARNING for the selected file, then review again.'),
 'batch_incomplete': ('The complete encryption batch no longer matches the baseline.', 'Reload current status and review the complete preserved selection.'),
 'budget_exceeded': ('The selection or file exceeds a configured processing budget.', 'Use fewer files or a smaller file and review again.'),
 'path_unsafe': ('The file path is outside the qualified safe scope.', 'Choose an eligible regular file inside the managed paths.'),
 'file_missing': ('A selected new file is missing.', 'Restore the selected live file or remove that choice and review again.'),
 'file_kind': ('A selected input is not a qualified regular file.', 'Choose a regular file and refresh the tree.'),
 'input_changed': ('A reviewed file or parent changed.', 'Refresh the tree and review the preserved selection again.'),
 'text_invalid': ('A selected file is outside the lossless native text capability.', 'Correct the file encoding or use the supported whole-file workflow.'),
 'syntax_invalid': ('A selected file has invalid JSON or YAML syntax.', 'Correct the indicated syntax position and review again.'),
 'policy_invalid': ('Encryption or ignore policy is malformed or unsafe.', 'Repair the policy and Refresh Git Source before reviewing again.'),
 'policy_changed': ('The reviewed ignore or encryption policy changed.', 'Refresh Git Source and review the preserved selection again.'),
 'policy_unreadable': ('The current ignore policy could not be read.', 'Restore policy access and Refresh Git Source.'),
 'key_store_invalid': ('The private key catalog or storage is unsafe or changed.', 'Restore private key storage permissions and reload key status.'),
 'provider_failed': ('The encryption provider could not complete the operation.', 'Check that the required recovery key and complete file are available.'),
 'provider_timeout': ('The encryption provider exceeded its time budget.', 'Use a smaller selection and check provider availability.'),
 'provider_unavailable': ('The pinned encryption provider is unavailable.', 'Restore the configured provider and reload key status.'),
 'git_failed': ('A native Git command failed.', 'Check Git connectivity and access; inspect publication before retrying any issued operation.'),
 'git_timeout': ('A native Git operation timed out.', 'Check Git connectivity and inspect any issued publication.'),
 'io_permission': ('A required file operation was denied.', 'Restore the required access permissions and review again.'),
 'io_failed': ('A required file operation failed.', 'Check storage availability and access, then review again.'),
 'review_expired': ('The publication review expired.', 'Review the complete preserved selection again.'),
 'review_changed': ('The reviewed input no longer matches the frozen review.', 'Review the complete preserved selection again.'),
 'index_changed': ('The owned Git index differs from the reviewed state.', 'Inspect Save publication; preserve unrelated staging.'),
 'permissions_changed': ('Required parent or permission metadata changed.', 'Review the file and required parent properties again.'),
 'route_changed': ('The configured publication route changed.', 'Restore or refresh the Git configuration and review again.'),
 'lease_rejected': ('Git rejected the stale remote lease before updating the branch.', 'Refresh Git Source and review again after recovery completes.'),
 'finalization_conflict': ('Published controls could not be finalized against the current local state.', 'Use [Inspect Save publication]; preserve the current local selection.'),
 'operation_changed': ('The owned Save operation or its recovery evidence changed.', 'Use the current operation recovery controls; do not replay publication.'),
 'publication_unconfirmed': ('The publication response could not be reconciled.', 'Use [Inspect Save publication]; do not retry publication.'),
 'request_invalid': ('The command envelope or review arguments are invalid.', 'Reload the App and submit a fresh review.'),
 'action_refused': ('The action did not meet its required conditions.', 'Check the current action status and its required acknowledgements before trying again.'),
 'diagnostic_invalid': ('Stored diagnostic metadata could not be validated.', 'Reload the App and report the diagnostic reference; inspect publication before retrying.'),
 'unexpected_error': ('An unexpected application failure interrupted this operation.', 'Keep the local draft and report the diagnostic reference and trusted context.'),
}
ELIGIBILITY = {
 'ignored': ('Ignored by Git exclude policy', 'Change the applicable ignore rule or remove this new file choice.'),
 'policy_changed': REASONS['policy_changed'], 'policy_missing': ('Ignore policy is missing.', 'Restore policy and Refresh Git Source.'),
 'unsafe': REASONS['path_unsafe'], 'kind': REASONS['file_kind'], 'unavailable': REASONS['source_unavailable'],
 'source_changed': REASONS['source_changed'], 'budget': REASONS['budget_exceeded'],
 'malformed': REASONS['policy_invalid'], 'policy_race': REASONS['policy_changed'],
 'policy_unreadable': REASONS['policy_unreadable'], 'git_failed': REASONS['git_failed'],
}
STAGES = frozenset(('request_validation','source_validation','proposal_validation','scope_validation','key_validation','path_validation','admission','policy_inspection','snapshot','transform','syntax','permissions','review_ready','review_validation','staging_objects','child_commit','remote_lease','issue_push','reconcile_publication','finalize_controls','inspect_recovery','snapshot_validation'))
ALIASES = {'start':'request_validation','validate':'source_validation','ready':'review_ready','staging':'staging_objects','committed':'child_commit','pushing':'remote_lease','issued':'issue_push','published':'reconcile_publication'}
MODULES = ('native_save','native_encryption','native_git','native_workflow','native_candidate','native_metadata','native_paths','native_scope','web','encryption_web','action_logging','app_context','jobs','state','direct_access','direct_auth','server','disk_usage','docker_api','docker_capability','registry_cleanup','registry_diff','retained_cleanup','native_apply','native_preview','native_history','native_source','native_auth')


import i18n as _catalog
CATALOG_CODES={('catalog_'+key.replace('.','_')):key for key in _catalog.EN_TEXT if key.startswith('error.')}
for _code,_key in CATALOG_CODES.items():REASONS[_code]=('A documented action precondition was refused.','Check the required action conditions and review again.')
CATALOG_CODES=types.MappingProxyType(CATALOG_CODES)
CATALOG_FIELDS={
 'registry':frozenset(('core.device_registry','core.entity_registry','core.area_registry')),
 'path':frozenset(('data.devices','data.entities','data.areas','data.deleted_devices','data.deleted_entities','data')),
 'entries':frozenset(('deleted devices','deleted entities','deleted devices and entities','devices','entities','deleted devices/entities')),
}
REASONS['backup_required']=('No fresh system backup is available.','Create a fresh system backup or use the existing explicit reviewed acknowledgement when available.')
REASONS['docker_unavailable']=('The Docker service or its response is unavailable.','Check Docker capability and use the existing resolution controls for any issued prune.')
REASONS['operation_timeout']=('The operation exceeded its configured time budget.','Check runtime availability and review the current action outcome before retrying.')


def catalog_fields(value):
    if type(value) is not dict:return {}
    result={}
    for key,allowed in CATALOG_FIELDS.items():
        item=value.get(key)
        if type(item) is str and item in allowed:result[key]=item
    for key in ('count','hours','seconds'):
        item=value.get(key)
        if type(item) in (int,float) and 0<=item<=1000000000:result[key]=item
    return result


REASONS['external_command_failed']=('A required external diagnostic command returned failure.','Check the component availability and the bounded return code; no child output was recorded.')
REASONS=types.MappingProxyType(REASONS)
ELIGIBILITY=types.MappingProxyType(ELIGIBILITY)
ALIASES=types.MappingProxyType(ALIASES)

def safe_path(value):
    if type(value) is not str or len(value.encode('utf8', 'replace')) > 512 or not re.fullmatch(r'(?:homeassistant|addon_configs/[A-Za-z0-9_-]+)/[A-Za-z0-9_ .,/+-]+', value):return ''
    parts=value.split('/')
    if any(part in ('','..','.','.git','.ssh') for part in parts):return ''
    if '.storage' in parts and value!='homeassistant/.storage/core.config_entries':return ''
    return value


@functools.lru_cache(maxsize=4)
def _code_registry(module_keys):
    codes={};locations={}
    def collect(code,module,qualname,depth=0):
        if depth>20:return
        codes[code]=(module,qualname)
        locations[(module,qualname)]=code
        for constant in code.co_consts:
            if isinstance(constant,types.CodeType):collect(constant,module,qualname+' / '+constant.co_name,depth+1)
    for name,_identity in module_keys:
        module=sys.modules.get(name)
        if module is None:continue
        values=list(vars(module).values())
        for value in list(values):
            if isinstance(value,type) and value.__module__==name:values.extend(vars(value).values())
        for value in values:
            if isinstance(value,(staticmethod,classmethod)):value=value.__func__
            if isinstance(value,types.FunctionType) and value.__module__==name:collect(value.__code__,name,value.__qualname__.replace('.',' / '))
    return codes,locations


def trusted_registry():
    return _code_registry(tuple((name,id(sys.modules.get(name))) for name in MODULES))


def valid_location(row):
    if type(row) is not dict or set(row)!={'module','function','line'} or row.get('module') not in MODULES or type(row.get('function')) is not str or len(row['function'])>240 or not re.fullmatch(r'[A-Za-z0-9_<>]+(?: / [A-Za-z0-9_<>]+)*',row['function']) or type(row.get('line')) is not int:return False
    code=trusted_registry()[1].get((row['module'],row['function']))
    if code is None:return False
    lines=[line for _,line in dis.findlinestarts(code)]
    return bool(lines) and min(lines)<=row['line']<=max(lines)


def _frames(error):
    codes=trusted_registry()[0];frames=[]
    tb=BaseException.__dict__['__traceback__'].__get__(error,type(error))
    for frame,line in traceback.walk_tb(tb):
        known=codes.get(frame.f_code)
        if known:frames.append(dict(module=known[0],function=known[1],line=max(1,min(line,100000))))
    return frames[-4:]


def project(error, stage, path=''):
    from native_git import GitFailure,GitOutputLimit,PublicationLeaseRejected,SourceUnavailable
    from native_encryption import EncryptionFailure,EncryptionEligibilityFailure,ProviderUnavailable,InvalidIdentity
    from native_scope import InvalidSelection
    from native_paths import InvalidPath
    from native_metadata import InvalidMetadata
    from encryption_web import EncryptionBusy
    from direct_auth import Refused
    from backups import FreshBackupRequired
    from docker_api import DockerAPIError,DockerNotFound
    trusted=(GitFailure,GitOutputLimit,PublicationLeaseRejected,SourceUnavailable,EncryptionFailure,EncryptionEligibilityFailure,ProviderUnavailable,InvalidIdentity,EncryptionBusy)
    code='unexpected_error';context={};eligible=False;reason='';logical=safe_path(path)
    if type(error) in trusted:
        supplied=error.__dict__.get('diagnostic_code')
        if type(supplied) is str and supplied in REASONS:code=supplied
        elif type(error) is EncryptionBusy:code='operation_changed'
        elif type(error) is PublicationLeaseRejected:code='lease_rejected'
        elif type(error) is SourceUnavailable:code='source_unavailable'
        elif type(error) is GitOutputLimit:code='budget_exceeded'
        elif type(error) is InvalidIdentity:code='key_invalid'
        elif type(error) is ProviderUnavailable:code='provider_failed'
        elif type(error) is GitFailure and type(error.__dict__.get('returncode')) is int:code='git_failed'
        supplied_context=error.__dict__.get('diagnostic_context')
        if type(supplied_context) is dict:
            logical=safe_path(supplied_context.get('path')) or logical
            resource=supplied_context.get('resource')
            if type(resource) is str and resource in ('file_bytes','review_bytes','proposal_bytes','batch_bytes','policy_paths','operation_seconds','policy_bytes','key_catalog_bytes','private_key_bytes','provider_diagnostic_bytes','provider_output_bytes','provider_seconds','path_count','git_input_bytes','git_output_bytes','git_diagnostic_bytes'):context['resource']=resource
            limit=supplied_context.get('limit')
            if type(limit) in (int,float) and 0<limit<=1073741824:context['limit']=limit
            for key in ('line','column'):
                number=supplied_context.get(key)
                if type(number) is int and 1<=number<=100000:context[key]=number
        if type(error) is EncryptionEligibilityFailure and supplied=='file_missing':logical=safe_path(error.__dict__.get('encryption_path'))
        if type(error) is EncryptionEligibilityFailure and supplied!='file_missing':
            candidate=error.__dict__.get('encryption_code')
            if type(candidate) is str and candidate in ELIGIBILITY:
                code=candidate;eligible=True;logical=safe_path(error.__dict__.get('encryption_path'))
                reason=ELIGIBILITY[code][0]
                if code=='ignored':
                    origins={'Ignored by .gitignore','Ignored by Git info/exclude','Ignored by Git exclude policy'}
                    candidate_reason=error.__dict__.get('encryption_reason')
                    if type(candidate_reason) is str and candidate_reason in origins:reason=candidate_reason
        number=error.__dict__.get('returncode')
        if type(number) is int and -255<=number<=255:context['returncode']=number
    elif type(error) is _catalog.CatalogError:
        key=error.__dict__.get('key')
        if type(key) is str and key.startswith('error.') and key in _catalog.EN_TEXT:
            code='catalog_'+key.replace('.','_');context['message_key']=key;context['catalog_fields']=catalog_fields(error.__dict__.get('values'))
    elif type(error) is FreshBackupRequired:code='backup_required'
    elif type(error) in (DockerAPIError,DockerNotFound):code='docker_unavailable'
    elif type(error) is Refused:code='authority_changed'
    elif type(error) is InvalidSelection:code='scope_invalid'
    elif type(error) is InvalidPath:code='path_unsafe'
    elif type(error) is InvalidMetadata:code='permissions_changed'
    elif type(error) in (PermissionError,FileNotFoundError,IsADirectoryError,NotADirectoryError,OSError):
        code='io_permission' if type(error) is PermissionError else 'file_missing' if type(error) is FileNotFoundError else 'file_kind' if type(error) in (IsADirectoryError,NotADirectoryError) else 'io_failed'
    elif type(error) is TimeoutError:code='operation_timeout'
    elif type(error) is subprocess.TimeoutExpired:code='provider_timeout' if stage in ('transform','key_validation') else 'git_timeout'
    elif type(error) in (ValueError,TypeError) and stage=='request_validation':code='request_invalid'
    if type(error) in (PermissionError,FileNotFoundError,IsADirectoryError,NotADirectoryError,OSError,TimeoutError):
        number=error.errno
        if type(number) is int and number in errno.errorcode:context.update(errno=number,errno_name=errno.errorcode[number])
    builtin={json.JSONDecodeError:'JSONDecodeError',RuntimeError:'RuntimeError',ValueError:'ValueError',TypeError:'TypeError',AssertionError:'AssertionError',KeyError:'KeyError',OSError:'OSError',PermissionError:'PermissionError',FileNotFoundError:'FileNotFoundError',TimeoutError:'TimeoutError',UnicodeDecodeError:'UnicodeDecodeError',SyntaxError:'SyntaxError',AttributeError:'AttributeError',IndexError:'IndexError',NameError:'NameError',ZeroDivisionError:'ZeroDivisionError',RecursionError:'RecursionError',MemoryError:'MemoryError'}
    context['error_type']=builtin.get(type(error),'RegisteredFailure' if type(error) in trusted else 'ApplicationError')
    frames=_frames(error)
    if frames:context['locations']=frames
    summary,action=ELIGIBILITY[code] if eligible else REASONS[code]
    return dict(code=code,reason=reason or summary,summary=reason or summary,action=action,stage=stage if stage in STAGES else 'request_validation',path=logical,context=context,eligibility=eligible)


PHASE_TRUTH={
 'operation_pre_effect':'The action was refused before its first approved business effect.',
 'read_failed':'The read-only action failed; it made no approved business changes.',
 'operation_unknown':'The action failed; its business effect status must be checked before retrying.',
 'pre_effect':'No changes were published.',
 'rolled_back':'No changes were published; the owned local preparation was restored.',
 'not_published':'Git proved the remote update was not sent; preserve any remaining local recovery fence.',
 'unknown':'Publication may have been issued; its outcome is not confirmed.',
 'local_effect':'Local Git preparation may have changed; no remote publication was issued by this attempt.',
 'published_recovery_required':'Publication is confirmed; local finalization or recovery is required.',
}
INSPECT_ACTION='Use [Inspect Save publication]; do not retry publication or clear the recovery fence.'


def format_feedback(feedback):
    """One text projection, also used to regenerate validated snapshot fields."""
    phase=feedback['phase'];context=feedback['context']
    if (feedback.get('code')=='action_refused' or feedback.get('code') in CATALOG_CODES) and type(context.get('message_key')) is str:
        i18n=_catalog
        key=context['message_key']
        if key.startswith('error.') and key in i18n.EN_TEXT:
            fields=catalog_fields(context.get('catalog_fields'))
            feedback['summary']=re.sub(r'\{([A-Za-z0-9_]+)\}',lambda match:str(fields.get(match.group(1),'<value omitted>')),i18n.EN_TEXT[key]);feedback['reason']=feedback['summary']
    if phase in ('published_recovery_required','unknown','local_effect'):feedback['action']=INSPECT_ACTION
    if phase=='operation_unknown':feedback['action']='Check the current action status and use its existing recovery controls before retrying.'
    technical='; '.join(key+'='+str(context[key]) for key in ('error_type','resource','limit','errno_name','errno','returncode','line','column') if key in context)
    locations=', '.join(item['module']+' / '+item['function']+' @ line '+str(item['line']) for item in context.get('locations',[]))
    feedback['message']=feedback['summary']+(' Path: '+feedback['path']+'.' if feedback['path'] else '')+' '+PHASE_TRUTH[phase]+' '+feedback['action']+' Code: '+feedback['code']+'. Stage: '+feedback['stage']+'. Reference: '+feedback['command_id']+'.'+(' Context: '+technical+'.' if technical else '')+(' Location: '+locations+'.' if locations else '')
    return feedback


def reproject_saved_feedback(value,command_id,generation):
    """Regenerate only typed, bounded fields; never restore persisted free text."""
    import math
    required={'schema','code','reason','summary','action','stage','path','context','eligibility','phase','command_id','generation','message'}
    if type(value) is not dict or set(value) not in (required,required|{'operation_id'}) or type(value.get('schema')) is not int or value.get('schema')!=1:return None
    if type(command_id) is not str or not re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',command_id) or value.get('command_id')!=command_id or type(generation) is not int or value.get('generation')!=generation:return None
    code=value.get('code');stage=value.get('stage');phase=value.get('phase');eligible=value.get('eligibility')
    if type(code) is not str or code not in (ELIGIBILITY if eligible is True else REASONS) or type(eligible) is not bool or type(stage) is not str or stage not in STAGES or type(phase) is not str or phase not in PHASE_TRUTH:return None
    path=value.get('path')
    if type(path) is not str or path and safe_path(path)!=path:return None
    context=value.get('context')
    if type(context) is not dict or not set(context)<={'error_type','resource','limit','errno','errno_name','returncode','line','column','locations','message_key','catalog_fields'}:return None
    types_allowed={'RuntimeError','ValueError','TypeError','AssertionError','KeyError','OSError','PermissionError','FileNotFoundError','TimeoutError','UnicodeDecodeError','RegisteredFailure','ApplicationError','SyntaxError','AttributeError','IndexError','NameError','ZeroDivisionError','RecursionError','MemoryError','DetectedRefusal','JSONDecodeError'}
    if type(context.get('error_type')) is not str or context['error_type'] not in types_allowed:return None
    clean={'error_type':context['error_type']}
    if 'message_key' in context:
        i18n=_catalog
        key=context['message_key']
        if type(key) is not str or not key.startswith('error.') or key not in i18n.EN_TEXT:return None
        clean['message_key']=key
    if 'catalog_fields' in context:
        fields=catalog_fields(context['catalog_fields'])
        if fields!=context['catalog_fields']:return None
        clean['catalog_fields']=fields
    for key in ('line','column'):
        if key in context:
            if type(context[key]) is not int or not 1<=context[key]<=100000:return None
            clean[key]=context[key]
    if 'returncode' in context:
        if type(context['returncode']) is not int or not -255<=context['returncode']<=255:return None
        clean['returncode']=context['returncode']
    if 'errno' in context or 'errno_name' in context:
        if type(context.get('errno')) is not int or errno.errorcode.get(context['errno'])!=context.get('errno_name'):return None
        clean.update(errno=context['errno'],errno_name=context['errno_name'])
    if 'resource' in context or 'limit' in context:
        resources={'file_bytes','review_bytes','proposal_bytes','batch_bytes','policy_paths','operation_seconds','policy_bytes','key_catalog_bytes','private_key_bytes','provider_diagnostic_bytes','provider_output_bytes','provider_seconds','path_count','git_input_bytes','git_output_bytes','git_diagnostic_bytes'}
        if type(context.get('resource')) is not str or context['resource'] not in resources or type(context.get('limit')) not in (int,float) or not math.isfinite(context['limit']) or not 0<context['limit']<=1073741824:return None
        clean.update(resource=context['resource'],limit=context['limit'])
    if 'locations' in context:
        rows=context['locations']
        if type(rows) is not list or len(rows)>4:return None
        clean['locations']=[]
        # Saved locations use identifiers from the same registered application
        # modules, never a filename or a source-code excerpt.
        for row in rows:
            if type(row) is not dict or set(row)!={'module','function','line'} or row.get('module') not in MODULES or type(row.get('function')) is not str or not re.fullmatch(r'[A-Za-z0-9_<>]+(?: / [A-Za-z0-9_<>]+)*',row['function']) or len(row['function'])>120 or type(row.get('line')) is not int or not 1<=row['line']<=100000:return None
            if not valid_location(row):return None
            clean['locations'].append(dict(row))
    summary,action=ELIGIBILITY[code] if eligible else REASONS[code]
    if eligible and code=='ignored' and value.get('reason') in ('Ignored by .gitignore','Ignored by Git info/exclude','Ignored by Git exclude policy'):summary=value['reason']
    result=dict(schema=1,code=code,reason=summary,summary=summary,action=action,stage=stage,path=path,context=clean,eligibility=eligible,phase=phase,command_id=command_id,generation=generation)
    if 'operation_id' in value:
        operation_id=value['operation_id']
        if type(operation_id) is not str or not re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',operation_id):return None
        result['operation_id']=operation_id
    return format_feedback(result)


def restore_owned_snapshot_diagnostic(raw,snapshot,store=None):
    """Narrow typed re-projection after the ordinary secret/host scrub."""
    if type(raw) is not dict or type(snapshot) is not dict:return
    records=raw.get('command_records') or {}
    if type(records) is not dict:return
    ordered=[(key,row) for key,row in records.items() if type(row) is dict and type(row.get('accepted_at')) is str]
    if not ordered:return
    command_id,record=max(ordered,key=lambda pair:pair[1]['accepted_at'])
    generation=raw.get('operation_generation');command=record.get('command');result=record.get('result')
    if record.get('generation')!=generation or command not in ('native_review_save','native_save','native_inspect_save') or record.get('status')!='terminal' or type(result) is not dict or type(result.get('diagnostic_schema')) is not int or result.get('diagnostic_schema')!=1:return
    operation=raw.get('active_operation') or {}
    saved=result.get('encryption_feedback')
    expected_operation=saved.get('operation_id') if command=='native_inspect_save' and type(saved) is dict else command_id
    if operation and (command=='native_review_save' or operation.get('command')!='native_save' or operation.get('command_id')!=expected_operation):return
    feedback=reproject_saved_feedback(result.get('encryption_feedback'),command_id,generation)
    if feedback is None:
        if type(command_id) is not str or not re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',command_id):return
        summary,action=REASONS['diagnostic_invalid']
        feedback=format_feedback(dict(schema=1,code='diagnostic_invalid',reason=summary,summary=summary,action=action,stage='snapshot_validation',path='',context={'error_type':'ApplicationError'},eligibility=False,phase='unknown',command_id=command_id,generation=generation))
        target=(snapshot.get('command_records') or {}).get(command_id)
        if type(target) is not dict or type(target.get('result')) is not dict:return
        target['result'].update(message=feedback['message'],encryption_feedback=feedback)
        if raw.get('last_action')==command and raw.get('last_message')==result.get('message'):
            snapshot['last_message']=feedback['message']
            lines=snapshot.get('last_details');originals=raw.get('last_details')
            if isinstance(lines,list) and isinstance(originals,list) and len(lines)==len(originals):snapshot['last_details']=[feedback['message'] if original==result.get('message') else line for original,line in zip(originals,lines)]
        return
    operation=raw.get('active_operation') or {};operation_id=feedback.get('operation_id')
    if operation and (operation.get('command')!='native_save' or operation.get('command_id')!=operation_id):return
    if operation_id and command!='native_inspect_save' and operation_id!=command_id:return
    if feedback.get('path') and (store is None or not store.diagnostic_path_matches(command_id,record,feedback['path'])):feedback['path']='';format_feedback(feedback)
    phase=feedback['phase'];evidence=operation.get('evidence') or {}
    if phase=='not_published' and not (result.get('lease_rejected') is True or evidence.get('phase')=='rejected_local'):return
    if phase=='rolled_back' and not (result.get('published') is False and result.get('safe_terminal') is True):return
    if phase=='published_recovery_required' and not (evidence.get('publication_observed') is True or result.get('published') is True):return
    if phase in ('unknown','local_effect') and not evidence:return
    if phase=='pre_effect' and evidence:return
    target=(snapshot.get('command_records') or {}).get(command_id)
    if type(target) is not dict or type(target.get('result')) is not dict:return
    target['result'].update(message=feedback['message'],encryption_feedback=feedback)
    if raw.get('last_action')==command and raw.get('last_message')==result.get('message'):
        snapshot['last_message']=feedback['message']
        raw_lines=raw.get('last_details') or [];lines=snapshot.get('last_details')
        if isinstance(lines,list) and isinstance(raw_lines,list) and len(lines)==len(raw_lines):
            snapshot['last_details']=[feedback['message'] if original==result.get('message') else redacted for original,redacted in zip(raw_lines,lines)]
