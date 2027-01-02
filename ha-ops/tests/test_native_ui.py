"""Page-local native display lifecycle through the shipped component's methods."""
import json
from pathlib import Path
import subprocess
import pytest

SOURCE = Path(__file__).resolve().parents[1] / 'frontend' / 'src' / 'ha-ops.js'


def test_native_page_lifecycle_and_literal_template():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert = require('node:assert/strict');
class LitElement { }
const css = () => '', html = () => '', nothing = null;
""" + component + """
(async () => {
 const n = new HaOpsNativePreview();
 n.folders = {root:[]};
 n.config = {selection:{include:['homeassistant'],exclude:[]},confirmed:true,source:'a'};
 n.updated(new Map([['config',null]]));
 n.result = {patches:['old']};
 n.toggleFolder('homeassistant/.storage',false);
 assert.equal(n.result,null); assert.equal(n.dirty,true);
 n.result = {patches:['old']}; n.connection='reconnecting';
 n.updated(new Map([['connection','connected']])); assert.equal(n.result,null);
 const fresh = new HaOpsNativePreview(); assert.equal(fresh.result,null);
 const tree = new HaOpsNativePreview(); tree.toggleFolder('homeassistant',true);
 assert.deepEqual(tree.folderState('homeassistant/child'),{checked:true,indeterminate:false});
 tree.toggleFolder('homeassistant/child',false);
 assert.deepEqual(tree.draft,{include:['homeassistant'],exclude:['homeassistant/child']});
 assert.deepEqual(tree.folderState('homeassistant'),{checked:true,indeterminate:true});
 assert.deepEqual(tree.folderState('homeassistant/child'),{checked:false,indeterminate:false});
 tree.toggleFolder('homeassistant/child/deep',true);
 assert.equal(tree.folderState('homeassistant/child').indeterminate,true);
 assert.equal(tree.folderState('homeassistant/child/deep').checked,true);
 assert.equal(tree.folderState('homeassistant/children').checked,true);
 tree.toggleFolder('homeassistant',true); assert.deepEqual(tree.draft,{include:['homeassistant'],exclude:[]});
 tree.toggleFolder('homeassistant',false); assert.deepEqual(tree.draft,{include:[],exclude:[]});
 n.result = {patches:['old']}; n.config={...n.config,source:'b'};
 n.updated(new Map([['config',null]])); assert.equal(n.result,null);
 n.blocked=false; n.connection='connected';
 let calls=0; n.runCommand=async()=>{calls++;return {native_result:{patches:['new']}};};
 await n.act('native_preview'); assert.equal(calls,1); assert.deepEqual(n.result,{patches:['new']});
 n.blocked=true; await n.act('native_preview'); assert.equal(calls,1);
 n.blocked=false;
 let finish; n.runCommand=()=>new Promise(resolve=>{finish=resolve;});
 const late=n.act('native_preview'); n.connection='reconnecting'; n.updated(new Map([['connection','connected']]));
 n.connection='connected'; finish({native_result:{patches:['stale']}}); await late;
 assert.equal(n.result,null);
 const local=new HaOpsNativePreview(); local.connection='connected'; local.blocked=false; local.pending=false;
 local.config={selection:{include:['homeassistant'],exclude:[]},source:'fixed'};
 local.folders={root:[]};local.updated(new Map([['config',null]]));
 const payload={patches:[{path:'homeassistant/a',patch:''},{path:'homeassistant/b',patch:'raw'}]};
 local.result=payload;assert.equal(local.selectedFiles.size,0);
 let transports=0;local.runCommand=()=>{transports++;throw Error('must not send');};
 const folders=JSON.stringify(local.draft);local.toggleFile('homeassistant/a',true);local.toggleFile('homeassistant/b',true);
 assert.equal(local.selectedFiles.size,2);assert.equal(transports,0);assert.equal(JSON.stringify(local.draft),folders);
 local.config={...local.config};local.updated(new Map([['config',{}]]));assert.equal(local.selectedFiles.size,2);
 local.config={...local.config,confirmed:true,prepared:false,error:'Configured Git source changed'};
 local.updated(new Map([['config',{}]]));assert.equal(local.result,null);assert.equal(local.selectedFiles.size,0);
 local.result=payload;local.toggleFile('homeassistant/a',true);local.toggleFile('homeassistant/b',true);
 local.blocked=true;const synthetic={checked:false};local.toggleFile('homeassistant/a',false,synthetic);
 assert.equal(synthetic.checked,true);assert.equal(local.selectedFiles.size,2);local.blocked=false;
 local.toggleFile('homeassistant/a',false);assert.deepEqual([...local.selectedFiles],['homeassistant/b']);
 local.result={...payload};assert.equal(local.selectedFiles.size,0);
 local.toggleFile('homeassistant/a',true);local.backendVersion='new';local.updated(new Map([['backendVersion','old']]));
 assert.equal(local.result,null);assert.equal(local.selectedFiles.size,0);
 local.result=payload;local.toggleFile('homeassistant/a',true);local.disconnectedCallback();assert.equal(local.selectedFiles.size,0);
 local.result=payload;local.toggleFile('homeassistant/a',true);local.connection='unknown';local.updated(new Map([['connection','connected']]));assert.equal(local.selectedFiles.size,0);
 local.connection='connected';local.result=payload;local.toggleFile('homeassistant/a',true);
 await local.act('native_preview');assert.equal(local.result,null);assert.equal(local.selectedFiles.size,0);
 const saving=new HaOpsNativePreview();saving.connection='connected';saving.blocked=false;saving.result=payload;saving.dirty=false;
 saving.toggleFile('homeassistant/a',true);let requests=[];
 saving.runCommand=async(command,body)=>{requests.push({command,body});return {native_result:{review_id:'nonce',parent_required:true,scope_changed:true,message:'published'}};};
 await saving.reviewSave();assert.equal(requests[0].command,'native_review_save');assert.deepEqual(requests[0].body.selected,['homeassistant/a']);
 assert.equal(saving.parentsAck,false);assert.equal(saving.scopeAck,undefined);
 await saving.confirmSave();assert.equal(requests.length,1);
 saving.blocked=true;const ack={checked:true};saving.setSaveAcknowledgement('parents',true,ack);assert.equal(ack.checked,false);assert.equal(saving.parentsAck,false);
 saving.saveConfirmOpen=true;saving.updated(new Map([['blocked',false]]));assert.equal(saving.saveConfirmOpen,false);
 saving.blocked=false;saving.setSaveAcknowledgement('parents',true);saving.openSaveConfirmation();
 await saving.confirmSave(saving.saveConfirmation,{type:'confirm'});assert.equal(requests[1].command,'native_save');assert.deepEqual(requests[1].body,{review_id:'nonce',parents_ack:true,scope_ack:true});assert.equal(saving.saveReview,null);assert.equal(saving.result,null);
 const inspect=new HaOpsNativePreview();inspect.connection='connected';inspect.blocked=true;inspect.config={save_operation:{operation_id:'operation',phase:'recovery_required',inspect_available:false}};let inspected=0;
 inspect.runCommand=async()=>{inspected++;return {native_result:{message:'observed'}};};await inspect.inspectSave();assert.equal(inspected,0);
 inspect.config.save_operation.inspect_available=true;await inspect.inspectSave();assert.equal(inspected,1);
 inspect.runCommand=async()=>({duplicate:true,command_record:{status:'terminal',result:{message:'Recorded publication',commit:'abc'}}});await inspect.inspectSave();assert.ok(inspect.saveMessage.includes('abc'));assert.ok(inspect.saveMessage.includes('No publication was repeated'));
 inspect.runCommand=async()=>({duplicate:true,command_record:{status:'running'}});await inspect.inspectSave();assert.ok(inspect.saveMessage.includes('already accepted'));
 const lateReview=new HaOpsNativePreview();lateReview.connection='connected';lateReview.result=payload;lateReview.blocked=false;lateReview.dirty=false;let finishReview;
 lateReview.runCommand=()=>new Promise(resolve=>{finishReview=resolve;});const pendingReview=lateReview.reviewSave();lateReview.disconnectedCallback();finishReview({native_result:{review_id:'stale'}});await pendingReview;assert.equal(lateReview.saveReview,null);
})().catch(e=>{console.error(e);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    assert '<span>Git patch</span>' not in component
    assert '<div class="patch-heading"><vaadin-button' in component
    assert "${unwrap ? 'Wrap Lines' : 'Unwrap Lines'}" in component
    assert 'Associated parent metadata' not in component
    assert 'class="raw-file-patch" tabindex="0"' in component
    assert 'unsafeHTML' not in component
    assert 'last_preview_paths' not in component
    assert 'last_save_preview_paths' not in component
    assert ".act('native_preview', {direction})" in source
    assert 'background:#e9ecef' in component
    for token in ('--ha-card-bg', '--ha-text', '--ha-border', '--ha-code-bg', '--ha-muted'):
        assert token in component
    assert 'overflow-wrap:anywhere' in component
    _assert_tree_checkbox_bindings()
    assert 'native_apply' in source
    assert 'data-testid="native-review-apply"' in component
    assert 'data-testid="native-rollback-apply"' in component
    assert 'native_save' in component and 'Publish reviewed Save?' in component
    assert 'parents_ack:context.parentsAck' in component and 'scope_ack:Boolean(context.review.scope_changed)' in component


def test_lazy_file_response_is_ignored_after_preview_direction_changes():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert = require('node:assert/strict');
class LitElement {}
const css = () => '', html = () => '', nothing = null;
const baseUrl = () => 'http://127.0.0.1/';
let settle;
globalThis.fetch = () => new Promise(resolve => { settle = resolve; });
""" + component + """
(async () => {
  const component = new HaOpsNativePreview();
  const path = 'homeassistant/configuration.yaml';
  component.result = {ticket:'old', intent:'apply', patches:[{path}]};
  component.expandFile(path, true);
  const inFlight = component.detailQueue;
  await Promise.resolve();
  component.result = {ticket:'new', intent:'save', patches:[{path}]};
  settle({ok:true, json:async () => ({ok:true, ticket:'old', intent:'apply', file:{path, patch:'old'}})});
  await inFlight;
  assert.equal(component.fileDetails.size, 0);
  assert.equal(component.selectedFiles.size, 0);
  assert.equal(component.openFiles.size, 0);
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True)
    assert result.returncode == 0, result.stderr


def test_obsolete_reads_release_tree_and_diff_queues_without_stale_updates():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert = require('node:assert/strict');
class LitElement {}
const css = () => '', html = () => '', nothing = null;
const baseUrl = () => 'http://127.0.0.1/';
const flush = () => new Promise(resolve => setImmediate(resolve));
const reply = data => ({ok:true, json:async () => ({ok:true, ...data})});
""" + component + """
(async () => {
  const tree = new HaOpsNativePreview();
  const row = name => ({path:name, name, kind:'directory', eligible:true, selectable:true, hasChildren:true});
  let initial, rootSignal;
  fetch = (_url, {signal}) => {
    rootSignal = signal;
    return new Promise(resolve => { initial = resolve; });
  };
  tree.loadBranch('');
  await flush();
  tree.renderRoot = {querySelector: () => ({requestContentUpdate: () => {}})};
  fetch = async () => reply({items:[row('homeassistant')], size:1, path:'',page:0,page_size:50,inventory:{complete:true,addons:{fresh:{}}}});
  await tree.refreshTree();
  assert(rootSignal.aborted);
  assert.deepEqual(tree.treeBranches.get('').items.map(row => row.path), ['homeassistant']);
  initial(reply({items:[row('obsolete')], size:1,path:'',page:0,page_size:50,inventory:{complete:false}}));
  await flush();
  assert.deepEqual(tree.treeBranches.get('').items.map(row => row.path), ['homeassistant']);
  assert.equal(tree.treeInventory.complete,true);

  const diff = new HaOpsNativePreview();
  const paths = ['homeassistant/a.yaml', 'homeassistant/b.yaml'];
  diff.result = {ticket:'preview', intent:'apply', patches:paths.map(path => ({path}))};
  let oldFile, fileSignal;
  fetch = async (url, {signal}) => {
    const path = url.searchParams.get('path');
    if (path === paths[0]) {
      fileSignal = signal;
      return new Promise(resolve => { oldFile = resolve; });
    }
    return reply({ticket:'preview', intent:'apply', file:{path, patch:'fresh', metadata:{before:null,after:null}, parents:[]}});
  };
  diff.expandFile(paths[0], true);
  await flush();
  diff.expandFile(paths[0], false);
  diff.expandFile(paths[1], true);
  await diff.detailQueue;
  assert(fileSignal.aborted);
  assert.equal(diff.fileDetails.get(paths[1]).file.patch, 'fresh');
  oldFile(reply({ticket:'preview', intent:'apply', file:{path:paths[0], patch:'obsolete'}}));
  await flush();
  assert.equal(diff.fileDetails.has(paths[0]), false);

  const setTimer = setTimeout;
  try {
    globalThis.setTimeout = callback => setTimer(callback, 5);
    fetch = () => new Promise(() => {});
    const failure = await diff.readNativeJson(new URL(baseUrl()), new AbortController(), 'timed out').catch(error => error.message);
    assert.equal(failure, 'timed out');
  } finally {
    globalThis.setTimeout = setTimer;
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr


def test_write_marker_remains_between_preparation_and_validation():
    source = SOURCE.read_text()
    log = source[source.index('class HaOpsLog extends'):source.index('customElements.define("ha-ops-log"')]
    script = """
const assert = require('node:assert/strict');
class LitElement {}
const css = () => '', html = () => '', nothing = null;
""" + log + """
const page = new HaOpsLog();
page.writeWarnings = [{operation_id:'old', at:'2026-11-27T19:00:00.000Z', active:false}];
page.lineContext = 'previous command';
page.lines = ['previous completed'];
const snapshot = () => page.willUpdate();
const visible = () => page.logEntries.map(entry => entry.warning?.operation_id || entry.text);
snapshot();
page.applyOutcome = {command_id:'new', message:'Apply validated'};
page.journal = [
  {at:'2026-11-28T19:00:00.001Z', phase:'backup_ready'},
  {at:'2026-11-28T19:00:00.003Z', phase:'file_validation'}
];
page.writeWarnings = [...page.writeWarnings, {operation_id:'new', at:'2026-11-28T19:00:00.002Z', active:false}];
page.lineContext = 'native Apply';
page.lines = [];
snapshot();
snapshot();
assert.deepEqual(visible(), ['previous completed', '2026-11-28T19:00:00.001Z Apply: backup ready',
  'new', '2026-11-28T19:00:00.003Z Apply: file validation', 'Apply validated']);
page.applyOutcome = null; page.journal = []; page.writeWarnings = [];
snapshot();
assert.equal(visible().filter(row => row === 'new').length, 1);
assert.equal(visible().length, 5);
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True)
    assert result.returncode == 0, result.stderr


def test_native_history_restore_lifecycle_uses_server_review_and_drops_stale_responses():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert = require('node:assert/strict');
class LitElement { }
const css = () => '', html = () => '', nothing = null;
""" + component + """
(async()=>{
 const n=new HaOpsNativePreview();n.connection='connected';n.config={prepared:true};n.blocked=false;n.dirty=false;
 let calls=[];
 n.runCommand=async(command,payload)=>{calls.push({command,payload});return {native_result:{source:'source',scope:'scope',commits:[{commit:'old'}],next_offset:null}};};
 await n.loadHistory();assert.equal(calls[0].command,'native_history');assert.equal(n.history.commits[0].commit,'old');
 n.runCommand=async(command,payload)=>{calls.push({command,payload});return {native_result:{commit:'old',paths:['homeassistant/a']}};};
 await n.chooseHistory('old');assert.equal(calls[1].command,'native_history_diff');
 n.toggleHistory('homeassistant/a',true);assert.deepEqual([...n.historySelected],['homeassistant/a']);
 n.blocked=true;const checkbox={checked:false};n.toggleHistory('homeassistant/a',false,checkbox);assert.equal(checkbox.checked,true);n.blocked=false;
 n.runCommand=async(command,payload)=>{calls.push({command,payload});return {native_result:{review_id:'restore-nonce',write_policy:'restore',file_metadata_required:true}};};
 await n.reviewRestore();assert.equal(calls[2].command,'native_review_restore');assert.deepEqual(calls[2].payload,{commit:'old',selected:['homeassistant/a']});
 await n.confirmApply();assert.equal(calls.length,3);
 n.setApplyAcknowledgement('applyAck',true);await n.confirmApply();assert.equal(calls[3].command,'native_apply');assert.deepEqual(calls[3].payload,{review_id:'restore-nonce',metadata_ack:true,backup_ack:false,parents_ack:false});
 assert.equal(n.history,null);assert.equal(n.applyReview,null);
 n.history={commits:[{commit:'old'}]};n.historyDiff={commit:'old',paths:['homeassistant/a']};n.toggleHistory('homeassistant/a',true);
 let finish;n.runCommand=()=>new Promise(resolve=>{finish=resolve;});const pending=n.reviewRestore();n.disconnectedCallback();finish({native_result:{review_id:'stale'}});await pending;assert.equal(n.applyReview,null);assert.equal(n.historyDiff,null);
 n.history={commits:[{commit:'old'}]};n.connection='unknown';let sent=0;n.runCommand=async()=>{sent++;};await n.chooseHistory('old');assert.equal(sent,0);
})().catch(e=>{console.error(e);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    assert 'Confirm exact Restore' in component and 'Restore Preview' in component
    assert 'unsafeHTML' not in component


def test_large_display_uses_http_before_send_without_transport_replay():
    source=SOURCE.read_text()
    method=source[source.index('  async dispatchCommand('):source.index('  async pollHttpCommand(')]
    script="""
const assert=require('node:assert/strict');
const WS_COMMANDS=new Set(['native_prepare','native_preview','native_review_apply','native_review_save','native_apply']);
const DIRECT_RECOVERY=new Set(),TERMINAL_STATE_SYNC_COMMANDS=new Set();
const window={WebSocket:{OPEN:1,CLOSED:3}},uuid=()=> 'owned-id';
class App {
 constructor(){this.state={};this.pending=new Map();this.nextRequestId=1;this.sent=[];this.socket={readyState:1,send:value=>{this.sent.push(value);const {id}=JSON.parse(value);this.pending.get(id).resolve({ok:true});}};}
 requestUpdate(){} reconcileAcceptedCommand(){} async pollHttpCommand(){}
"""+method+"""
}
(async()=>{
 for(const command of ['native_prepare','native_preview','native_review_apply','native_review_save'])for(const readyState of [0,1,2,3]){
   const app=new App();app.socket.readyState=readyState;let posts=[];
   global.fetch=async(url,options)=>{posts.push({url,options});return {ok:true,json:async()=>({ok:true})};};
   let issued=0;await app.dispatchCommand(command,'/'+command.replaceAll('_','-'),{selected:['homeassistant/a']},intent=>{issued++;assert.equal(intent.id,'owned-id');assert.equal(intent.sent,false);});assert.equal(issued,1);
   assert.equal(app.sent.length,0);assert.equal(posts.length,1);
   assert.equal(JSON.parse(posts[0].options.body).command_id,'owned-id');
 }
 const unsent=new App();global.fetch=async()=>{throw Error('must not send after callback failure');};await assert.rejects(unsent.dispatchCommand('native_prepare','/native-prepare',{},()=>{throw Error('issuance bookkeeping failed');}),/issuance bookkeeping failed/);assert.equal(unsent.commandIntent,null);assert(!unsent.uncertainCommandId);assert.equal(unsent.sent.length,0);
 const effect=new App();global.fetch=async()=>{throw Error('must retain Apply WS');};
 await effect.dispatchCommand('native_apply','/native-apply');assert.equal(effect.sent.length,1);
 for(const command of ['native_prepare','native_preview','native_review_apply','native_review_save'])for(const failure of ['lost','malformed']){
 const failed=new App();let requests=0;global.fetch=async()=>{requests++;if(failure==='lost')throw Error('lost response');return {ok:true,json:async()=>{throw Error('malformed acknowledgement');}};};
 await assert.rejects(failed.dispatchCommand(command,'/'+command.replaceAll('_','-')),/lost response|malformed acknowledgement/);
 assert.equal(requests,1);assert.equal(failed.sent.length,0);assert.equal(failed.uncertainCommandId,'owned-id');
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result=subprocess.run(['node', '--input-type=commonjs', '-'], input=script,capture_output=True,text=True)
    assert result.returncode==0,result.stderr


def _rollback_js(body):
    source=SOURCE.read_text()
    selector=source[source.index('function nativeRollbackReceipt('):source.index('const CLEANUP_RECOVERY_ACTIVE')]
    component=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    app=source[source.index('class HaOpsApp extends'):source.index('// Defer normal App startup')]
    setup="""
const assert=require('node:assert/strict');
class LitElement {requestUpdate(){} connectedCallback(){} disconnectedCallback(){}}
const css=()=>'',html=()=>'',nothing=null;
let TEXT={},TEXT_KEYS={};const knownVersion=v=>typeof v==='string' && !!v;
const normalizePendingDeletedDevicesState=x=>x;
const deletedEntriesLabel=()=>'';
const baseUrl=()=>new URL('https://ha.test/direct/');
const DIRECT_RECOVERY=new Set(['native_rollback_apply']),WS_COMMANDS=new Set(['native_rollback_apply']);
const TERMINAL_STATE_SYNC_COMMANDS=new Set();
const window={WebSocket:{OPEN:1,CLOSED:3},__HA_OPS_BOOT_VERSION__:'fixture'};
const owner='11111111-1111-4111-8111-111111111111',request='22222222-2222-4222-8222-222222222222';
const other='33333333-3333-4333-8333-333333333333',uuid=()=>request;
const timers=new Map();let nextTimer=1;
global.setTimeout=(fn,delay)=>{const id=nextTimer++;timers.set(id,{fn,delay});return id;};
global.clearTimeout=id=>timers.delete(id);
const flush=async()=>{for(let n=0;n<30;n++)await Promise.resolve();};
const runTimer=async delay=>{const pair=[...timers].find(([,v])=>v.delay===delay);assert.ok(pair,'expected timer '+delay);timers.delete(pair[0]);pair[1].fn();await flush();};
function snapshot(status='running',revision=1){
 const terminal=status==='terminal';
 return {schema_version:1,backend_version:'fixture',revision,state:{operation_generation:1,state_revision:revision,
 active_operation:terminal?null:{command:'native_apply',command_id:owner,phase:'recovery_required'},
 command_records:{[owner]:{command_id:owner,command:'native_apply',status:terminal?'terminal':'running',result:terminal?{ok:true,message:'Rolled back. Core remains stopped.'}:null},
 [request]:{command_id:request,command:'native_rollback_apply',recovery_owner:owner,status,accepted_at:'2026-11-26T11:00:00Z',result:terminal?{ok:true,message:'Native operation complete'}:null}}},
 view:{native:terminal?{apply_status:{command_id:owner,ok:true,message:'Rolled back. Core remains stopped.'}}:{apply_operation:{operation_id:owner,available:true}}}};
}
function application(){const app=new HaOpsApp();app.directMode=true;app.directCsrf='existing-csrf';app.shouldReconnect=true;app.connection='http';app.applyBaseline(snapshot());return app;}
"""
    script=setup+selector+component+app+"\n(async()=>{\n"+body+"\n})().catch(error=>{console.error(error);process.exitCode=1;});"
    result=subprocess.run(['node', '--input-type=commonjs', '-'], input=script,capture_output=True,text=True)
    assert result.returncode==0,result.stderr


def test_rollback_pending_post_observes_journal_and_reload_without_resend():
    _rollback_js("""
 const app=application(),panel=new HaOpsNativePreview();let rejectPost;let posts=0,gets=0;
 panel.connection='http';panel.config=app.view.native;panel.folders={root:[]};
 app.requestUpdate=()=>{panel.rollbackReceipt=app.rollbackReceipt;panel.config=app.view.native;panel.showRollbackReceipt();};
 panel.runCommand=(command,payload)=>app.dispatchCommand(command,'https://ha.test/direct/native-rollback-apply',payload);
 global.fetch=(url,options={})=>{
   if(options.method==='POST'){posts++;assert.equal(JSON.parse(options.body).payload.operation_id,owner);return new Promise((resolve,reject)=>{rejectPost=reject;});}
   gets++;assert.equal(String(url),'https://ha.test/direct/api/v1/state');assert.equal(options.cache,'no-store');
   if(gets===1)return Promise.reject(Error('temporary observation loss'));
   return Promise.resolve({ok:true,status:200,json:async()=>snapshot(gets===2?'running':'terminal',gets+1)});
 };
 const pending=panel.resolveApply('native_rollback_apply');await flush();
 assert.equal(panel.pending,true);assert.equal(posts,1);assert.equal(app.rollbackReceipt.kind,'running');
 await runTimer(0);assert.equal(app.connection,'unknown');assert.equal(app.rollbackReceipt.kind,'unknown');
 await runTimer(2000);assert.equal(app.rollbackReceipt.kind,'running');assert.equal(panel.pending,true);
 await runTimer(2000);await pending;
 assert.equal(app.rollbackReceipt.kind,'completed');assert.equal(panel.rollbackReceipt.message,'Rolled back. Core remains stopped.');
 assert.equal(panel.pending,false);assert.equal(panel.error,'');assert.equal(app.commandIntent,null);assert.equal(app.acceptedCommandId,null);
 assert.equal(posts,1);assert.equal(gets,3);
 rejectPost(Error('late lost browser response'));await flush();assert.equal(panel.error,'');assert.equal(app.rollbackReceipt.kind,'completed');
 const reload=application();global.fetch=async(url,options={})=>{assert.notEqual(options.method,'POST');gets++;return {ok:true,status:200,json:async()=>snapshot('terminal',5)};};
 await reload.loadHttpBaseline();assert.equal(reload.rollbackReceipt.kind,'completed');assert.equal(reload.rollbackReceipt.message,'Rolled back. Core remains stopped.');assert.equal(posts,1);
 reload.disconnectedCallback();app.disconnectedCallback();
 """)


def test_rollback_receipt_matches_exact_owner_command_and_terminal_proof():
    _rollback_js("""
 const expected={id:request,ownerId:owner};
 const final=snapshot('terminal');
 assert.equal(nativeRollbackReceipt(final.state,final.view.native,expected).kind,'completed');
 for(const tamper of [
   s=>delete s.state.command_records[request],s=>delete s.state.command_records[owner],
   s=>s.state.command_records[request].command='native_leave_apply',
   s=>s.state.command_records[request].recovery_owner=other,
   s=>s.state.command_records[request].command_id=other,
   s=>s.state.command_records[owner].command='native_save',
   s=>s.state.command_records[owner].result.ok=false,
   s=>s.state.command_records[request].status='failed_unknown',
   s=>s.state.command_records[owner].status='running']){
    const frame=structuredClone(final);tamper(frame);
    const app=application();app.rollbackRequest={...expected,command:'native_rollback_apply'};app.commandIntent=app.rollbackRequest;app.acceptedCommandId=request;app.uncertainCommandId=request;
    app.state=frame.state;app.view=frame.view;app.reconcileAcceptedCommand();
    assert.equal(app.rollbackReceipt.kind,'unknown');assert.equal(app.commandIntent.id,request);assert.equal(app.acceptedCommandId,request);assert.equal(app.uncertainCommandId,request);
 }
 const wrongOwner=structuredClone(final);wrongOwner.state.active_operation={command:'native_apply',command_id:other};
 assert.equal(nativeRollbackReceipt(wrongOwner.state,wrongOwner.view.native,expected),null);
 wrongOwner.state.active_operation=null;wrongOwner.view.native.apply_status.command_id=other;
 assert.equal(nativeRollbackReceipt(wrongOwner.state,wrongOwner.view.native,expected),null);
 const refused=structuredClone(final);refused.state.command_records[request].result={ok:false,message:'Actual rollback refusal'};
 assert.equal(nativeRollbackReceipt(refused.state,refused.view.native).message,'Actual rollback refusal');
 refused.state.command_records[request].result.original_resolution_durable=true;
 const interrupted=nativeRollbackReceipt(refused.state,refused.view.native);
 assert.equal(interrupted.kind,'interrupted');assert.match(interrupted.message,/Actual rollback refusal.*Stored Apply outcome: Rolled back/);
 const tied=structuredClone(final);tied.state.command_records[other]={...tied.state.command_records[request],command_id:other,result:{ok:false,message:'Deterministic later ID'}};
 assert.equal(nativeRollbackReceipt(tied.state,tied.view.native).commandId,other);
 """)


def test_rollback_read_observation_bounds_hung_get_auth_and_detach():
    _rollback_js("""
 const app=application();let reads=0;
 global.fetch=(url,options)=>{reads++;return new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(Error('aborted bounded read'))));};
 const first=app.loadHttpBaseline();await flush();assert.equal(reads,1);app.loadHttpBaseline();await flush();assert.equal(reads,1);
 await runTimer(5000);await first;assert.equal(app.connection,'unknown');
 global.fetch=async()=>{reads++;return {ok:true,status:200,json:async()=>snapshot('terminal',3)};};
 await runTimer(2000);assert.equal(app.rollbackReceipt.kind,'completed');
 global.fetch=async()=>({ok:false,status:403,json:async()=>{throw Error('must not consume denied state');}});
 await app.loadHttpBaseline();assert.equal(app.httpAuthorizationFailed,true);assert.equal(app.connection,'unknown');assert.equal(app.httpPollTimer,null);
 const detached=application();let signal;
 global.fetch=(url,options)=>{signal=options.signal;return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(Error('detached'))));};
 const read=detached.loadHttpBaseline();await flush();detached.disconnectedCallback();await read;
 assert.equal(signal.aborted,true);assert.equal(detached.httpPollTimer,null);
 """)


def test_rollback_session_retry_precedes_observation_and_ingress_ws_stays_healthy():
    _rollback_js("""
 const direct=application();direct.directCsrf=null;direct.connection='connecting';let sessionReads=0,stateReads=0;
 global.fetch=async url=>{
   if(String(url).endsWith('/api/session')){sessionReads++;if(sessionReads===1)throw Error('temporary session failure');return {ok:true,status:200,json:async()=>({csrf:'protected-csrf'})};}
   stateReads++;assert.equal(direct.directCsrf,'protected-csrf');return {ok:true,status:200,json:async()=>snapshot('terminal',4)};
 };
 await direct.loadHttpBaseline();assert.equal(direct.connection,'unknown');assert.equal(direct.directCsrf,null);assert.equal(stateReads,0);
 await runTimer(2000);assert.equal(sessionReads,2);assert.equal(stateReads,1);assert.equal(direct.connection,'http');
 const ingress=application();ingress.directMode=false;ingress.socket={readyState:1};ingress.connection='connected';ingress.replayPending=false;
 ingress.rollbackRequest={id:request,ownerId:owner,command:'native_rollback_apply'};ingress.commandIntent=ingress.rollbackRequest;
 global.fetch=async()=>({ok:false,status:404});
 await ingress.loadHttpBaseline();assert.equal(ingress.connection,'connected');assert.equal(ingress.rollbackReceipt.kind,'unknown');
 ingress.applyBaseline(snapshot('terminal',5));assert.equal(ingress.rollbackReceipt.kind,'completed');
 ingress.scheduleHttpPoll();assert.equal(ingress.httpPollTimer,null);
 const newer=snapshot('terminal',6);newer.view.native.apply_status.command_id=other;
 ingress.applyBaseline(newer);assert.equal(ingress.rollbackReceipt,null);ingress.scheduleHttpPoll();assert.equal(ingress.httpPollTimer,null);
 direct.disconnectedCallback();ingress.socket=null;ingress.disconnectedCallback();
 """)


def test_rollback_definitive_unclaimed_refusal_settles_only_exact_request():
    _rollback_js("""
 const app=application();delete app.state.command_records[request];
 let posts=0;
 const refusal={schema_version:1,status:409,ok:false,message:'Exact owned recovery is unavailable',state:structuredClone(app.state),unclaimed_rollback:{command:'native_rollback_apply',command_id:request,operation_id:owner,generation:1,state_revision:app.state.state_revision}};
 global.fetch=async(url,options)=>{assert.equal(options.method,'POST');posts++;return {ok:false,status:409,json:async()=>refusal};};
 const result=await app.dispatchCommand('native_rollback_apply','https://ha.test/direct/native-rollback-apply',{operation_id:owner});
 assert.equal(result.ok,false);assert.equal(result.journal_receipt.kind,'failed');assert.equal(app.rollbackReceipt.message,'Exact owned recovery is unavailable');
 assert.equal(app.rollbackRequest.observationSettled,true);assert.equal(app.commandIntent,null);assert.equal(posts,1);
 // A later real durable receipt outranks the transport refusal, including generic outer success.
 app.applyBaseline(snapshot('terminal',7));assert.equal(app.rollbackReceipt.kind,'completed');
 app.disconnectedCallback();
 """)


def test_rollback_newer_journal_late_response_detach_and_unrelated_error():
    _rollback_js("""
 const app=application();app.rollbackRequest={id:request,ownerId:owner,command:'native_rollback_apply'};
 app.applyBaseline(snapshot('terminal',8));app.clientError='Unrelated useful diagnostic';
 app.applyBaseline(snapshot('running',7));assert.equal(app.rollbackReceipt.kind,'completed');assert.equal(app.clientError,'Unrelated useful diagnostic');
 // State and native view from one newer patch are reconciled together.
 const newOwner=snapshot('running',9);newOwner.state.active_operation.command_id=other;newOwner.view.native.apply_operation.operation_id=other;
 app.applyPatch({schema_version:1,base_revision:8,revision:9,patch:newOwner.state,view:newOwner.view});assert.equal(app.rollbackReceipt,null);
 const panel=new HaOpsNativePreview();panel.connection='http';panel.config={apply_operation:{operation_id:owner,available:true}};
 panel.applyMessage='Inspect complete; no writes performed';let finish;
 panel.runCommand=()=>new Promise(resolve=>{finish=resolve;});
 const pending=panel.resolveApply('native_rollback_apply');assert.equal(panel.applyMessage,'');
 const action=panel.recoveryAction;panel.error='unrelated panel error';panel.recoveryError={action,message:'old transport failure'};
 panel.rollbackReceipt={ownerId:owner,commandId:request,kind:'completed',settled:true,message:'Rolled back'};panel.showRollbackReceipt();
 assert.equal(panel.pending,false);assert.equal(panel.error,'unrelated panel error');
 panel.disconnectedCallback();panel.pending=true;panel.applyMessage='new element state';
 finish({native_result:{message:'late old response'}});await pending;
 assert.equal(panel.pending,true);assert.equal(panel.applyMessage,'new element state');
 """)


def test_rollback_unconfirmed_receipt_keeps_repeat_control_disabled():
    _rollback_js("""
 const panel=new HaOpsNativePreview();panel.config={apply_operation:{operation_id:owner,available:true}};panel.connection='http';let calls=0;
 panel.runCommand=async()=>{calls++;return {ok:false};};
 for(const kind of ['running','unknown']){
   panel.pending=false;panel.rollbackReceipt={ownerId:owner,commandId:request,kind,settled:false};
   assert.equal(panel.rollbackUnconfirmed(panel.config.apply_operation),true);await panel.resolveApply('native_rollback_apply');assert.equal(calls,0);
 }
 panel.rollbackReceipt={ownerId:owner,commandId:request,kind:'failed',settled:true};
 assert.equal(panel.rollbackUnconfirmed(panel.config.apply_operation),false);await panel.resolveApply('native_rollback_apply');assert.equal(calls,1);
 """)
    source=SOURCE.read_text()
    assert 'data-testid="native-rollback-apply" ?disabled=${this.pending || this.rollbackUnconfirmed(operation)' in source


def test_rollback_unproved_errors_and_contradictory_child_keep_sent_fences():
    _rollback_js("""
 for(const status of [409,500,503,504])for(const child of ['missing','running','failed_unknown','wrong_command']){
   const app=application();let posts=0;
   if(child==='missing')delete app.state.command_records[request];
   else if(child==='wrong_command')app.state.command_records[request].command='native_leave_apply';
   else app.state.command_records[request].status=child;
   const body={schema_version:1,status,ok:false,message:'Unproved response',state:structuredClone(app.state),unclaimed_rollback:{command:'native_rollback_apply',command_id:request,operation_id:owner,generation:1,state_revision:app.state.state_revision}};
   delete body.state.command_records[request];
   if(status===409 && child==='missing')body.unclaimed_rollback.operation_id=other;
   global.fetch=async()=>{posts++;return {ok:false,status,json:async()=>body};};
   await assert.rejects(app.dispatchCommand('native_rollback_apply','https://ha.test/direct/native-rollback-apply',{operation_id:owner}),/Unproved response/);
   assert.equal(app.rollbackReceipt.settled,false);assert.equal(app.commandIntent.id,request);assert.equal(app.uncertainCommandId,request);assert.notEqual(app.rollbackRequest.observationSettled,true);assert.equal(posts,1);
   app.disconnectedCallback();
 }
 """)


def test_rollback_detach_stops_observer_without_a_server_outcome():
    _rollback_js("""
 const app=application();delete app.state.command_records[request];
 global.fetch=()=>new Promise(()=>{});
 const pending=app.dispatchCommand('native_rollback_apply','https://ha.test/direct/native-rollback-apply',{operation_id:owner});
 await flush();app.disconnectedCallback();const result=await pending;
 assert.equal(result.observerDetached,true);assert.equal(result.ok,undefined);assert.equal(result.journal_receipt,undefined);
 assert.equal(app.rollbackReceipt.kind,'unknown');assert.equal(app.rollbackReceipt.settled,false);assert.notEqual(app.rollbackRequest.observationSettled,true);assert.equal(app.acceptedCommandId,request);
 """)


def test_rollback_late_real_journal_promise_cannot_restore_an_old_owner():
    _rollback_js("""
 const app=application(),panel=new HaOpsNativePreview();let posts=0;
 panel.connection='http';panel.config=app.view.native;panel.folders={root:[]};
 app.requestUpdate=()=>{panel.rollbackReceipt=app.rollbackReceipt;panel.config=app.view.native;panel.showRollbackReceipt();};
 panel.runCommand=(command,payload)=>app.dispatchCommand(command,'https://ha.test/direct/native-rollback-apply',payload);
 global.fetch=(url,options={})=>{if(options.method==='POST'){posts++;return new Promise(()=>{});}throw Error('not part of synchronous interleaving');};
 const pending=panel.resolveApply('native_rollback_apply');await flush();
 app.applyBaseline(snapshot('terminal',8));
 const newer=snapshot('running',9);newer.state.active_operation.command_id=other;newer.view.native.apply_operation.operation_id=other;
 app.applyBaseline(newer);app.requestUpdate();await pending;
 assert.equal(posts,1);assert.equal(app.rollbackReceipt,null);assert.equal(panel.rollbackReceipt,null);assert.equal(panel.config.apply_operation.operation_id,other);
 app.disconnectedCallback();
 """)


def test_rollback_never_sent_cleans_only_its_local_observation():
    _rollback_js("""
 for(const boundary of ['closing','replay','send_throw']){
   const app=application();delete app.state.command_records[request];app.directMode=false;app.connection='connected';app.replayPending=boundary==='replay';
   app.socket={readyState:boundary==='closing'?2:1,send:()=>{throw Error('not sent');}};
   global.fetch=async()=>{throw Error('must not issue HTTP');};
   await assert.rejects(app.dispatchCommand('native_rollback_apply','https://ha.test/native-rollback-apply',{operation_id:owner}));
   assert.equal(app.rollbackRequest,null);assert.equal(app.rollbackReceipt,null);assert.equal(app.commandIntent,null);assert.equal(app.uncertainCommandId,null);assert.equal(app.acceptedCommandId,null);
   app.socket=null;app.disconnectedCallback();
 }
 """)


def test_rollback_refusal_requires_correlated_app_shape_and_supports_existing_ws():
    _rollback_js("""
 for(const invalid of ['missing','generation','revision','extra','null_child']){
   const app=application();delete app.state.command_records[request];
   const value={schema_version:1,status:409,ok:false,message:'Application refusal',state:structuredClone(app.state),unclaimed_rollback:{command:'native_rollback_apply',command_id:request,operation_id:owner,generation:1,state_revision:app.state.state_revision}};
   if(invalid==='missing')delete value.unclaimed_rollback;
   if(invalid==='generation')value.unclaimed_rollback.generation=2;
   if(invalid==='revision')value.unclaimed_rollback.state_revision=100;
   if(invalid==='extra')value.unclaimed_rollback.extra=true;
   if(invalid==='null_child')value.state.command_records[request]=null;
   global.fetch=async()=>({ok:false,status:409,json:async()=>value});
   await assert.rejects(app.dispatchCommand('native_rollback_apply','https://ha.test/direct/native-rollback-apply',{operation_id:owner}),/Application refusal/);
   assert.equal(app.rollbackReceipt.settled,false);assert.equal(app.commandIntent.id,request);app.disconnectedCallback();
 }
 const app=application();delete app.state.command_records[request];app.directMode=false;app.connection='connected';app.replayPending=false;
 const refusal={schema_version:1,status:409,ok:false,message:'Exact App refusal over existing WS',state:structuredClone(app.state),unclaimed_rollback:{command:'native_rollback_apply',command_id:request,operation_id:owner,generation:1,state_revision:app.state.state_revision}};
 app.socket={readyState:1,send:wire=>{const value=JSON.parse(wire);app.pending.get(value.id).resolve(refusal);}};
 global.fetch=async()=>{throw Error('must retain WS');};
 const result=await app.dispatchCommand('native_rollback_apply','https://ha.test/native-rollback-apply',{operation_id:owner});
 assert.equal(result.journal_receipt.kind,'failed');assert.equal(app.commandIntent,null);
 // Any later contradictory authoritative child is unknown and fenced again.
 app.applyBaseline(snapshot('running',4));assert.equal(app.rollbackReceipt.settled,false);assert.equal(app.acceptedCommandId,request);assert.equal(app.rollbackRequest.observationSettled,false);
 app.socket=null;app.disconnectedCallback();
 """)


def test_flat_tree_explicit_pages_inheritance_refresh_and_inventory():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert = require('node:assert/strict');
class LitElement {}
const css = () => '', html = (strings,...values) => ({strings,values}), nothing = null, live = x => x;
const baseUrl = () => 'http://127.0.0.1/';
const flush = () => new Promise(resolve => setImmediate(resolve));
const reply = data => ({ok:true,json:async()=>({ok:true,...data})});
""" + component + """
(async()=>{
 const n = new HaOpsNativePreview();
 const folder = path => ({path,name:path.split('/').pop(),kind:'directory',eligible:true,selectable:true,hasChildren:true});
 const file = path => ({path,name:path.split('/').pop(),kind:'file',eligible:true,selectable:false,hasChildren:false,index:'In Git index',tracked:true});
 const data = new Map([
   ['', [folder('homeassistant')]],
   ['homeassistant', [folder('homeassistant/wide'),folder('homeassistant/other')]],
   ['homeassistant/wide',Array.from({length:101},(_,i)=>file(`homeassistant/wide/file-${i}`))],
   ['homeassistant/other',[file('homeassistant/other/file')]],
 ]);
 const requests=[];
 fetch=async url=>{const path=url.searchParams.get('path')||'';const page=Number(url.searchParams.get('page'));requests.push([path,page]);return reply({path,page,page_size:50,items:data.get(path).slice(page*50,page*50+50),size:data.get(path).length,inventory:{complete:true,addons:{}}});};
 await n.loadBranch('');
 assert.deepEqual(requests,[['',0]]);assert.equal(n.visibleTreeRows().length,1);
 n.toggleTree('homeassistant',true);await n.treeQueue;
 n.toggleTree('homeassistant/wide',true);await n.treeQueue;
 assert.equal(n.treeBranches.get('homeassistant/wide').items.length,50);
 assert.equal(n.visibleTreeRows().filter(row=>row.kind==='continuation').length,1);
 assert(!requests.some(([path])=>path==='homeassistant/other'));
 const first=n.loadBranch('homeassistant/wide',true);const second=n.loadBranch('homeassistant/wide',true);
 await Promise.all([first,second]);assert.equal(requests.filter(([path,page])=>path==='homeassistant/wide'&&page===1).length,1);
 assert.equal(n.treeBranches.get('homeassistant/wide').items.length,100);
 n.toggleFolder('homeassistant',true);
 assert.equal(n.treeCheckbox(file('homeassistant/wide/file-0'),false).values[3],true);
 assert.equal(n.treeCheckbox(file('homeassistant/wide/file-0'),false).values[5],true);
 n.toggleFolder('homeassistant/wide',false);n.toggleFolder('homeassistant/wide/reinclude',true);
 assert.equal(n.treeCheckbox(file('homeassistant/wide/file-0'),false).values[3],true);
 assert.equal(n.treeCheckbox(file('homeassistant/wide/reinclude/file'),false).values[3],true);
 const protectedRow={...file('homeassistant/.storage/auth'),eligible:false,reason:'Excluded by policy · Known storage credentials'};
 assert.equal(n.treeCheckbox(protectedRow,false).values[3],true);
 assert.equal(n.treeCheckbox(protectedRow,false).values[5],true);
 await n.loadBranch('homeassistant/wide',true);
 assert.equal(n.treeBranches.get('homeassistant/wide').items.length,101);
 assert.equal(n.treeCheckbox(n.treeBranches.get('homeassistant/wide').items[100],false).values[3],true);
 n.toggleTree('homeassistant/wide',false);assert.equal(n.visibleTreeRows().length,3);
 n.toggleTree('homeassistant/wide',true);n.toggleTree('homeassistant/other',true);await n.treeQueue;
 const draft=JSON.stringify(n.draft);n.config={selection:{include:[],exclude:[]}};n.updated(new Map([['config',{}]]));assert.equal(JSON.stringify(n.draft),draft);
 // Shadow input focus must be restored through the Vaadin host, after all
 // previously explicit pages and open branches have been read parent-first.
 let restored=0,watch,focusedPath;
 const host={dataset:{treeFocus:'checkbox',treeFocusPath:'homeassistant/other'}};
 const input={getRootNode:()=>({host})};
 globalThis.document={activeElement:{shadowRoot:{activeElement:input}},addEventListener:(_event,fn)=>{watch=fn;},removeEventListener:()=>{}};
 n.renderRoot={querySelector:()=>({requestContentUpdate:()=>{}}),querySelectorAll:()=>n.visibleTreeRows().map(row=>({dataset:{treeFocus:'checkbox',treeFocusPath:row.path},focus:()=>{restored++;focusedPath=row.path;}}))};
 requests.length=0;await n.refreshTree();
 assert.equal(restored,1);assert.equal(JSON.stringify(n.draft),draft);assert(n.dirty);
 assert.deepEqual(requests,[['',0],['homeassistant',0],['homeassistant/wide',0],['homeassistant/wide',1],['homeassistant/wide',2],['homeassistant/other',0]]);
 assert(n.treeExpanded.has('homeassistant/other'));assert.equal(n.treeBranches.get('homeassistant/wide').items.length,101);
 const originalFetch=fetch;let release;
 fetch=url=>url.searchParams.has('path') ? originalFetch(url) : new Promise(resolve=>{release=()=>originalFetch(url).then(resolve);});
 const refreshing=n.refreshTree();await flush();watch({composedPath:()=>[{}]});release();await refreshing;assert.equal(restored,1);
 fetch=originalFetch;
 data.set('homeassistant',[folder('homeassistant/wide')]);
 await n.refreshTree();assert.equal(focusedPath,'homeassistant');assert(!n.treeExpanded.has('homeassistant/other'));
 delete globalThis.document;
 n.toggleTree('homeassistant',false);requests.length=0;
 await n.refreshTree();assert.deepEqual(requests,[['',0]]);assert(n.treeExpanded.has('homeassistant/wide'));
 n.treeExpanded=new Set(n.treeExpanded).add('homeassistant');await n.restoreTreeBranch('homeassistant');
 assert.equal(n.treeBranches.get('homeassistant/wide').items.length,101);

 n.treeInventory={complete:true,addons:{'9336c2b0_zigbee2mqtt':{name:'Zigbee2MQTT',state:'started',repository:'repo'},'61804cda_zigbee2mqtt':{name:'Zigbee2MQTT',state:'stopped'},'other':{}},repositories:{repo:'Repository name'}};
 const app=slug=>folder('addon_configs/'+slug);
 assert.match(n.treeDetails(app('9336c2b0_zigbee2mqtt')),/Zigbee2MQTT · Running · Repository name/);
 assert.match(n.treeDetails(app('61804cda_zigbee2mqtt')),/Zigbee2MQTT · Stopped/);
 assert.match(n.treeDetails(app('zigbee2mqtt')),/No matching installed App, possible leftover/);
 assert.match(n.treeDetails(app('other')),/Status unavailable/);
 assert(!n.treeDetails(folder('addon_configs/other/child')).includes('App config folder'));
 n.treeInventory={complete:false};assert.match(n.treeDetails(app('other')),/Installed App status unavailable/);
 n.treeInventory={complete:true,addons:{}};assert.match(n.treeDetails(app('other')),/No matching installed App/);
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr


def test_flat_tree_page_failure_retry_shape_and_disconnect_recovery():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert = require('node:assert/strict');class LitElement {}
const css=()=>'',html=()=>'',nothing=null;const baseUrl=()=> 'http://127.0.0.1/';
const reply=data=>({ok:true,json:async()=>({ok:true,...data})});
""" + component + """
(async()=>{
 const n=new HaOpsNativePreview();const path='homeassistant';
 const row=i=>({path:`${path}/file-${i}`,name:`file-${i}`,kind:'file',eligible:true});
 fetch=async()=>reply({path,page:0,page_size:50,size:75,items:Array.from({length:50},(_,i)=>row(i))});
 await n.loadBranch(path);const first=n.treeBranches.get(path).items;
 fetch=async()=>{throw Error('temporary');};await n.loadBranch(path,true);
 assert.equal(n.treeBranches.get(path).error,'temporary');assert.deepEqual(n.treeBranches.get(path).items,first.map(item=>n.staleSizeRow(item)));
 fetch=async()=>reply({path:'wrong',page:1,page_size:50,size:75,items:[row(50)]});await n.loadBranch(path,true);
 assert.match(n.treeBranches.get(path).error,/Invalid folder page/);assert.deepEqual(n.treeBranches.get(path).items,first.map(item=>n.staleSizeRow(item)));
 // Directory churn can repeat a path; keep unique stable rows, while the page
 // offset (rather than deduplicated count) still ends explicit pagination.
 fetch=async()=>reply({path,page:1,page_size:50,size:75,items:Array.from({length:25},(_,i)=>row(i+49))});await n.loadBranch(path,true);
 assert.equal(n.treeBranches.get(path).items.length,74);assert.equal(n.treeBranches.get(path).pages,2);
 let unexpected=0;fetch=async()=>{unexpected++;};await n.loadBranch(path,true);assert.equal(unexpected,0);
 let rejectOld;fetch=()=>new Promise((_resolve,reject)=>{rejectOld=reject;});
 n.treeBranches=new Map();const pending=n.loadBranch(path);await new Promise(resolve=>setImmediate(resolve));
 n.resetTreeReads();await pending;assert.equal(n.treeBranches.get(path).loading,false);
 fetch=async()=>reply({path,page:0,page_size:50,size:1,items:[row(99)]});await n.loadBranch(path);
 rejectOld(Error('late obsolete rejection'));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(n.treeBranches.get(path).error,null);assert.equal(n.treeBranches.get(path).items[0].path,`${path}/file-99`);
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr


def test_tree_refresh_keeps_last_good_rows_deferred_extents_and_own_key_identity():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert=require('node:assert/strict');class LitElement{}
const css=()=>'',html=()=>'',nothing=null,baseUrl=()=> 'http://127.0.0.1/';
const reply=data=>({ok:true,json:async()=>({ok:true,...data})});
""" + component + """
(async()=>{
 const n=new HaOpsNativePreview();
 const folder=path=>({path,name:path.split('/').pop(),kind:'directory',hasChildren:true,eligible:true,index:'Not in Git index'});
 const file=i=>({path:`homeassistant/wide/file-${i}`,name:`file-${i}`,kind:'file',eligible:true,index:'In Git index'});
 const data=new Map([['',[folder('homeassistant'),folder('addon_configs/demo')]],['homeassistant',[folder('homeassistant/wide')]],['homeassistant/wide',Array.from({length:101},(_,i)=>file(i))]]);
 let failPath=null,failPage=null;const reads=[];
 fetch=async url=>{const path=url.searchParams.get('path')||'',page=Number(url.searchParams.get('page'));reads.push([path,page]);if(path===failPath&&(failPage===null||page===failPage))throw Error('temporary failure');return reply({path,page,page_size:50,size:data.get(path).length,items:data.get(path).slice(page*50,page*50+50),inventory:{complete:true,addons:{demo:{name:'Demo',state:'started'}}}});};
 await n.loadBranch('');n.treeExpanded=new Set(['homeassistant','homeassistant/wide']);
 await n.restoreTreeBranch('homeassistant');await n.loadBranch('homeassistant/wide',true);await n.loadBranch('homeassistant/wide',true);
 assert.equal(n.treeBranches.get('homeassistant/wide').pages,3);
 n.toggleTree('homeassistant',false);reads.length=0;
 await n.refreshTree();await n.refreshTree();await n.refreshTree();
 assert.equal(n.treeExtents.get('homeassistant/wide'),3);assert.deepEqual(reads,[['',0],['',0],['',0]]);
 n.treeExpanded=new Set(n.treeExpanded).add('homeassistant');await n.restoreTreeBranch('homeassistant');
 assert.equal(n.treeBranches.get('homeassistant/wide').items.length,101);
 n.toggleFolder('homeassistant',true);const draft=JSON.stringify(n.draft),paths=n.visibleTreeRows().map(row=>row.path);
 failPath='';await n.refreshTree();
 assert.deepEqual(n.visibleTreeRows().filter(row=>row.kind!=='continuation').map(row=>row.path),paths);
 assert.equal(n.treeBranches.get('').error,'temporary failure');assert(n.treeBranches.get('').refreshFailed);
 assert.equal(n.treeInventory.complete,false);assert.match(n.treeDetails(folder('addon_configs/demo')),/Installed App status unavailable/);
 assert.equal(JSON.stringify(n.draft),draft);assert(n.dirty);
 assert([...n.treeBranches.values()].every(branch=>branch.items.every(row=>row.index==='Git index unavailable')));
 // Root retry starts at0 and refreshes visible child branches; no old offset
 // can masquerade as a successful empty refresh.
 failPath=null;reads.length=0;await n.refreshTree();assert.deepEqual(reads[0],['',0]);
 assert.equal(n.treeInventory.complete,true);assert.equal(n.treeBranches.get('homeassistant/wide').items.length,101);
 // A later page failing during branch refresh also retains the complete last
 // successful extent, and branch retry restarts0 before restoring all pages.
 failPath='homeassistant/wide';failPage=1;await n.refreshTree();
 let branch=n.treeBranches.get(failPath);assert.equal(branch.items.length,101);assert.equal(branch.error,'temporary failure');assert(branch.refreshFailed);
 failPath=null;reads.length=0;await n.restoreTreeBranch('homeassistant/wide');
 assert.deepEqual(reads,[['homeassistant/wide',0],['homeassistant/wide',1],['homeassistant/wide',2]]);
 assert.equal(n.treeBranches.get('homeassistant/wide').error,null);
 // A complete successful parent listing authoritatively removes a disappeared
 // branch and its deferred extent; transient failures above never prune it.
 data.set('homeassistant',[]);await n.refreshTree();assert(!n.treeExpanded.has('homeassistant/wide'));assert(!n.treeExtents.has('homeassistant/wide'));
 n.treeExpanded=new Set(['homeassistant/wide']);n.treeExtents.set('homeassistant/wide',3);
 data.set('',[folder('addon_configs/demo')]);await n.refreshTree();assert(!n.treeExpanded.has('homeassistant/wide'));assert(!n.treeExtents.has('homeassistant/wide'));
 const app=slug=>folder('addon_configs/'+slug);
 n.treeInventory=JSON.parse('{"complete":true,"addons":{},"repositories":{}}');
 for(const slug of ['constructor','__proto__','toString','hasOwnProperty'])assert.match(n.treeDetails(app(slug)),/No matching installed App, possible leftover/);
 n.treeInventory=JSON.parse('{"complete":true,"addons":{"constructor":{"name":"Real constructor App","state":"started","repository":"constructor"},"__proto__":{"name":"Real proto App","state":"stopped","repository":"__proto__"}},"repositories":{}}');
 assert.match(n.treeDetails(app('constructor')),/Real constructor App · Running · Repository slug: constructor/);
 assert.match(n.treeDetails(app('__proto__')),/Real proto App · Stopped · Repository slug: __proto__/);
 n.treeInventory.repositories=JSON.parse('{"constructor":"Named repository","__proto__":"Proto repository"}');
 assert.match(n.treeDetails(app('constructor')),/Named repository/);assert.match(n.treeDetails(app('__proto__')),/Proto repository/);
 // Empty-string root continuation focus is a real descriptor, not a missing
 // path. Preserve it across a refresh with more than one root page.
 const root=new HaOpsNativePreview();let focused=0;
 const roots=Array.from({length:101},(_,i)=>folder('addon_configs/app_'+i));
 fetch=async url=>{const page=Number(url.searchParams.get('page'));return reply({path:'',page,page_size:50,size:roots.length,items:roots.slice(page*50,page*50+50),inventory:{complete:true,addons:{}}});};
 await root.loadBranch('');
 const host={dataset:{treeFocus:'more',treeFocusPath:''}};
 globalThis.document={activeElement:{getRootNode:()=>({host})},addEventListener:()=>{},removeEventListener:()=>{}};
 root.renderRoot={querySelector:()=>({requestContentUpdate:()=>{}}),querySelectorAll:()=>[{dataset:host.dataset,focus:()=>{focused++;}}]};
 await root.refreshTree();assert.equal(focused,1);delete globalThis.document;
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr


def test_tree_renderer_rebinds_sibling_buttons_without_notifying_expansion():
    _diff_row_js("""
 const cell={};const calls=[],copies=[];
 const n=new HaOpsNativePreview();n.toggleTree=(path,value)=>{calls.push([path,value]);if(value)n.treeExpanded.add(path);else n.treeExpanded.delete(path);};n.copyPath=path=>copies.push(path);
 globalThis.renderLit=(template,root)=>root.template=template;
 const wide={path:'homeassistant/wide',name:'wide',kind:'directory',hasChildren:true,level:1};
 const other={path:'homeassistant/other',name:'other',kind:'directory',hasChildren:true,level:1};
 const leaf={path:'homeassistant/leaf',name:'leaf',kind:'file',hasChildren:false,level:1};
 const control=kind=>allTemplates(cell.template).find(t=>t.strings.join('').includes('class="'+kind+'"'));
 n.treeExpanded.add(wide.path);n.treeName(cell,null,{item:wide});assert.equal(calls.length,0);
 n.treeName(cell,null,{item:leaf});assert.equal(calls.length,0);assert(!control('tree-disclosure'));
 eventHandler(control('path-copy'),'click')();assert.deepEqual(copies,[leaf.path]);
 n.treeName(cell,null,{item:other});assert.equal(calls.length,0);eventHandler(control('tree-disclosure'),'click')();
 assert.deepEqual(calls,[[other.path,true]]);assert(n.treeExpanded.has(wide.path));
 n.treeName(cell,null,{item:other});eventHandler(control('tree-disclosure'),'click')();assert.deepEqual(calls,[[other.path,true],[other.path,false]]);
 eventHandler(control('path-copy'),'click')();assert.deepEqual(copies,[leaf.path,other.path]);
 n.treeName(cell,null,{item:{kind:'continuation',branch:other.path,name:'Load more'}});assert(!control('path-copy'));assert(!control('tree-disclosure'));
 n.treeName(cell,null,{item:wide});assert.equal(calls.length,2);assert.equal(valueAfter(control('tree-disclosure'),'aria-expanded'),'true');
 for(const [role,path] of [['copy',wide.path],['more','']]){
   const focus=new HaOpsNativePreview();let hidden=0,visible=0;
   const host={dataset:{treeFocus:role,treeFocusPath:path}};
   globalThis.document={activeElement:{getRootNode:()=>({host})},addEventListener:()=>{},removeEventListener:()=>{}};
   focus.loadBranch=async()=>{focus.treeBranches=new Map([['',{items:[],pages:1,size:0}]]);};
   focus.renderRoot={querySelector:()=>({requestContentUpdate:()=>{}}),querySelectorAll:()=>[
   {dataset:host.dataset,getClientRects:()=>[],focus:()=>{hidden++;}},
   {dataset:host.dataset,getClientRects:()=>[{}],focus:()=>{visible++;}}
   ]};
   await focus.refreshTree();assert.equal(hidden,0);assert.equal(visible,1);delete globalThis.document;
 }
 """)


def test_tree_size_units_invalid_metadata_and_stale_refresh_lifecycle():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert=require('node:assert/strict');class LitElement{}
const css=()=>'',html=()=>'',nothing=null,baseUrl=()=> 'http://127.0.0.1/';
const reply=data=>({ok:true,json:async()=>({ok:true,...data})});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
""" + component + """
(async()=>{
 const n=new HaOpsNativePreview();
 const row=(bytes,status='complete')=>({path:'homeassistant',name:'homeassistant',kind:'directory',hasChildren:true,eligible:true,size_info:{bytes,status,reason:''}});
 for(const [bytes,expected] of [[0,'0 B'],[1023,'1023 B'],[1024,'1.0 KB'],[1024**2,'1.0 MB'],[1024**3,'1.0 GB'],[1024**4,'1024.0 GB']])assert.equal(n.treeSize(row(bytes)),expected);
 assert.equal(n.treeSize(row(0,'partial')),'Partial: 0 B');assert.equal(n.treeSize(row(1536,'partial')),'Partial: 1.5 KB');
 for(const value of [-1,NaN,Infinity,'1024',null,1.5,Number.MAX_SAFE_INTEGER+1])assert.equal(n.treeSize(row(value)),'Size unavailable');
 assert.equal(n.treeSize(row(0,'unavailable')),'Size unavailable');assert.equal(n.treeSize(row(null,'not_applicable')),'Not counted');
 assert.equal(n.treeSize({kind:'continuation'}),'');assert.equal(n.treeSize({kind:'file'}),'Size unavailable');
 assert.equal(n.treeSizeReason({...row(1),size_info:{reason:'x'.repeat(200)}}).length,160);
 const fresh=bytes=>({path:'',page:0,page_size:50,size:1,items:[row(bytes)],inventory:{complete:true,addons:{}}});
 fetch=async()=>reply(fresh(1024));await n.loadBranch('');assert.equal(n.treeSize(n.treeBranches.get('').items[0]),'1.0 KB');
 let release;
 fetch=()=>new Promise(resolve=>{release=resolve;});const refreshing=n.refreshTree();await flush();
 assert.equal(n.treeSize(n.treeBranches.get('').items[0]),'Size unavailable');
 release(reply(fresh(2048)));await refreshing;assert.equal(n.treeSize(n.treeBranches.get('').items[0]),'2.0 KB');
 fetch=async()=>{throw Error('temporary');};await n.refreshTree();
 assert.equal(n.treeSize(n.treeBranches.get('').items[0]),'Size unavailable');assert.match(n.treeBranches.get('').items[0].size_info.reason,/stale/);
 fetch=async()=>reply(fresh(4096));await n.refreshTree();assert.equal(n.treeSize(n.treeBranches.get('').items[0]),'4.0 KB');
 let old;
 fetch=()=>new Promise(resolve=>{old=resolve;});const obsolete=n.refreshTree();await flush();n.resetTreeReads();
 fetch=async()=>reply(fresh(8192));await n.refreshTree();old(reply(fresh(999999)));await obsolete;await flush();
 assert.equal(n.treeSize(n.treeBranches.get('').items[0]),'8.0 KB');
 const stale=n.staleTreeRow(row(123));assert.equal(stale.path,'homeassistant');assert.equal(stale.size_info.bytes,null);assert.equal(stale.size_info.status,'unavailable');
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr
    assert 'header="Size"' in component
    assert 'data-size-path=${row.path}' in component
    assert 'title=${this.treeSizeReason(row)}' in component


def test_folder_lists_preserve_literal_paths_and_native_confirmation_contract():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert=require('node:assert/strict');class LitElement{}
const css=()=>'',html=(strings,...values)=>({strings,values}),nothing=null,columnBodyRenderer=()=>null;
const templates=value=>Array.isArray(value)?value.flatMap(templates):value?.strings?[value,...value.values.flatMap(templates)]:[];
const codes=value=>templates(value).filter(t=>t.strings.join('').includes('<code class="folder-path">')).map(t=>t.values[0]);
const headings=value=>templates(value).filter(t=>t.strings.join('').includes('<h3>')).map(t=>t.values[0]);
const handler=(template,name)=>template.values[template.strings.findIndex(part=>part.includes('@'+name+'='))];
""" + component + """
(async()=>{
 const n=new HaOpsNativePreview();n.mode='structure';n.sourcePreparation='ready';n.sourcePreparedSource='s';n.config={source:'s',source_ready:true};n.blocked=false;n.pending=false;n.connection='connected';
 const include=['homeassistant/space and, comma','homeassistant/<tag>&"quoted"',`homeassistant/${'long'.repeat(200)}`];
 const exclude=['homeassistant/second','homeassistant/first'];
 n.draft={include,exclude};n.dirty=true;
 n.encryptionAction=async()=>{};
 let calls=[];n.runCommand=async(command,payload)=>{calls.push({command,payload});return {};};
 assert.deepEqual(headings(n.folderSelectionLists()),['Include','Exclude']);
 assert.deepEqual(codes(n.folderSelectionLists()),[...include,...exclude]);
 const page=n.structureTemplate(false);
 assert.deepEqual(headings(page),['Include','Exclude','Include','Exclude']);
 assert.deepEqual(codes(page),[...include,...exclude,...include,...exclude]);
 assert.equal(calls.length,0);
 const literal=page.strings.join('');
 assert(literal.includes('aria-describedby="native-source-policy-help"'));
 assert(literal.includes('id="native-source-policy-help"'));
 for(const text of ['without writing live Home Assistant files','new untracked additions','already tracked stay tracked','Preview reports the policy discrepancy','Run Preview again'])assert(literal.includes(text));
 const dialog=templates(page).find(t=>t.strings.some(part=>part.includes('class="folder-selection-dialog"')));assert(dialog);
 const dialogLiteral=dialog.strings.join('');
 assert(dialogLiteral.includes('.accessibleDescriptionRef='));assert(dialog.values.includes('folder-selection-description'));
 assert(dialogLiteral.includes('id="folder-selection-description"'));
 n.confirmOpen=true;handler(dialog,'cancel')();assert.equal(n.confirmOpen,false);assert.equal(calls.length,0);assert.deepEqual(n.draft,{include,exclude});
 n.confirmOpen=true;let complete;n.runCommand=(command,payload)=>{calls.push({command,payload});return new Promise(resolve=>{complete=resolve;});};
 const confirming=handler(dialog,'confirm')();handler(dialog,'confirm')();
 assert.deepEqual(calls,[{command:'native_confirm_selection',payload:{include,exclude}}]);
 complete({});await confirming;assert.equal(n.dirty,false);assert.equal(n.confirmOpen,false);
 n.blocked=true;await handler(dialog,'confirm')();assert.equal(calls.length,1);n.blocked=false;
 n.runCommand=async(command,payload)=>{calls.push({command,payload});return {};};
 await handler(page,'click')();assert.equal(calls.at(-1).command,'native_prepare');assert.deepEqual(calls.at(-1).payload,{});
 assert.deepEqual(n.draft,{include,exclude});
 n.draft={include:[],exclude:[]};const empty=n.structureTemplate(false);
 assert.deepEqual(headings(empty),['Include','Exclude','Include','Exclude']);assert.deepEqual(codes(empty),[]);
 assert.equal(templates(empty).filter(t=>t.strings.join('')==='<p>(none)</p>').length,4);
 // The current local contour has one literal path summary and no legacy
 // confirmation dialog or confirm handler; rendering it causes no request.
 n.config={selection_proposal:true};n.draft={include,exclude};const before=calls.length,local=n.structureTemplate(false),nested=templates(local);
 assert.deepEqual(headings(local),['Include','Exclude']);assert.deepEqual(codes(local),[...include,...exclude]);
 assert(!nested.some(t=>t.strings.some(part=>part.includes('class="folder-selection-dialog"'))));
 assert(!nested.some(t=>t.strings.some(part=>part.includes('data-testid="native-confirm"'))));
 for(const id of ['apply-selection','revert-selection'])assert(nested.some(t=>t.strings.some(part=>part.includes('data-testid="'+id+'"'))));
 assert.equal(calls.length,before);assert.deepEqual(n.draft,{include,exclude});
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr
    assert 'unsafeHTML' not in component and 'innerHTML' not in component
    assert '.folder-path { display:block; white-space:pre-wrap; overflow-wrap:anywhere;' in component
    for part in ('overlay', 'content', 'header', 'footer'):
        assert f'vaadin-confirm-dialog.folder-selection-dialog::part({part})' in component
    assert 'max-height:calc(100dvh - 32px)' in component
    assert 'min-height:0; flex:1 1 auto; overflow-y:auto;' in component


def test_ineligible_files_bulk_detail_cache_and_save_http_admission():
    source = SOURCE.read_text()
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script = """
const assert=require('node:assert/strict');class LitElement{}
const css=()=>'',html=()=>'',nothing=null,live=value=>value;
""" + component + """
(async()=>{
 const n=new HaOpsNativePreview();n.connection='connected';n.blocked=false;n.pending=false;n.dirty=false;
 n.result={ticket:'ticket',intent:'save',patches:[{path:'homeassistant/small',eligible:true},{path:'homeassistant/big',eligible:false,reason:'File is too large'}]};
 n.selectAllFiles(true);assert.deepEqual([...n.selectedFiles],['homeassistant/small']);
 const synthetic={checked:true};n.toggleFile('homeassistant/big',true,synthetic);assert.equal(synthetic.checked,false);assert(!n.selectedFiles.has('homeassistant/big'));
 n.selectedFiles=new Set(['homeassistant/big','homeassistant/small']);n.updated(new Map([['selectedFiles',null]]));assert.deepEqual([...n.selectedFiles],['homeassistant/small']);
 const loaded=[];n.loadFile=path=>loaded.push(path);n.expandAllFiles(true);assert.deepEqual(loaded,['homeassistant/small']);n.expandFile('homeassistant/big',true);assert(!n.openFiles.has('homeassistant/big'));
 n.fileDetails=new Map();n.cacheFileDetail('a',{file:{patch:'1234567890'}},50);n.cacheFileDetail('b',{file:{patch:'abcdefghij'}},50);n.cacheFileDetail('c',{file:{patch:'zyxwvutsrq'}},50);
 assert([...n.fileDetails.values()].reduce((total,state)=>total+(state.bytes||0),0)<=50);
 assert.match(n.fileDetails.get('a').error,/evicted/);assert(!n.fileDetails.get('a').file);
 n.cancelFile('c');assert(!n.fileDetails.has('c'));
 n.cacheFileDetail('too-large',{file:{patch:'x'.repeat(100)}},50);assert.match(n.fileDetails.get('too-large').error,/display budget/);
 n.selectedFiles=new Set(['homeassistant/big','homeassistant/small']);let body;
 n.runCommand=async(command,payload)=>{body={command,payload};return {native_result:{review_id:'nonce'}};};await n.reviewSave();
 assert.deepEqual(body.payload.selected,['homeassistant/small']);
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr
    assert '|| command === "native_review_save"' in source
    assert 'file-ineligible-reason' in component and 'background:#e9ecef' in component


def _diff_row_js(body, *, source=None):
    source = SOURCE.read_text() if source is None else source
    component = source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    setup = """
const assert=require('node:assert/strict');class LitElement{}
const css=()=>'',html=(strings,...values)=>({strings,values}),nothing=null,live=value=>value;
const mdiChevronDown='down',mdiChevronRight='right',mdiFolder='folder',mdiFileOutline='file',mdiFileStarFourPointsOutline='new-file',mdiFileEditOutline='edit-file',mdiStarFourPoints='star';
const baseUrl=()=> 'http://127.0.0.1/';
const allTemplates=value=>Array.isArray(value)?value.flatMap(allTemplates):value?.strings?[value,...value.values.flatMap(allTemplates)]:[];
const eventHandler=(template,event)=>{const owner=allTemplates(template).find(t=>t.strings.some(part=>part.includes('@'+event+'=')));return owner?.values[owner.strings.findIndex(part=>part.includes('@'+event+'='))];};
const fileRow=(n,path)=>n.fileRows().find(t=>valueAfter(t,'data-file-path')===path);
const valueAfter=(template,attribute)=>template.values[template.strings.findIndex(part=>part.endsWith(attribute+'='))];
const jsonResponse=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
const validFile=path=>({path,patch:'raw patch',metadata:{before:null,after:{uid:0,gid:0,mode:'0644'}},parents:[]});
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=setup + component + '\n(async()=>{\n' + body + '\n})().catch(error=>{console.error(error);process.exitCode=1;});', capture_output=True, text=True, timeout=8)
    assert result.returncode == 0, result.stderr


def _assert_tree_checkbox_bindings(source=None):
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.connection='http';n.blocked=false;n.pending=false;
 const folder={kind:'directory',path:'homeassistant',name:'homeassistant',eligible:true,selectable:true};
 const check=(row,checked,indeterminate,disabled)=>{const rendered=n.treeCheckbox(row,false);
  assert.equal(valueAfter(rendered,'.checked'),checked,'checked binding');
  assert.equal(valueAfter(rendered,'.indeterminate'),indeterminate,'indeterminate binding');
  assert.equal(valueAfter(rendered,'?disabled'),disabled,'read-only binding');return rendered;};
 n.draft={include:['homeassistant'],exclude:['homeassistant/child']};check(folder,true,true,false);
 n.draft={include:['homeassistant'],exclude:[]};const uniform=check(folder,true,false,false);
 n.draft={include:[],exclude:[]};check(folder,false,false,false);
 n.draft={include:['homeassistant'],exclude:['homeassistant/child']};
 const file={kind:'file',path:'homeassistant/file.yaml',name:'file.yaml',eligible:true,selectable:false,tracked:true};check(file,true,false,true);
 n.draft={include:[],exclude:[]};check(file,true,false,true);
 check({...file,tracked:false},false,false,true);check({...file,tracked:null},false,true,true);
 check({...file,eligible:false},true,false,true);
 check(n.staleTreeRow(file),false,true,true);
 const state={checked:true,indeterminate:false};eventHandler(check({...file,tracked:false},false,false,true),'change')({target:state,currentTarget:state});assert.equal(state.checked,false);
 n.treeBranches=new Map([['homeassistant',{items:[{...file,tracked:false,index:'Not in Git index'}]}]]);
 n.syncEncryptionRows([{path:file.path,encrypted:true}],undefined);assert.equal(n.treeBranches.get('homeassistant').items[0].tracked,false);assert.equal(n.treeBranches.get('homeassistant').items[0].index,'Not in Git index');
 const ignored={...file,tracked:false,ignored:true,ignore_source:'gitignore',encryption_eligible:false,encryption_code:'ignored',encryption_reason:'Ignored by .gitignore'};
 assert(n.treeDetails(ignored).includes('Encryption and tracking are disabled by .gitignore'));
 assert(n.treeDetails({...ignored,tracked:true}).includes('Encryption is disabled by .gitignore'));
 assert(!n.treeDetails({...ignored,tracked:true}).includes('tracking are disabled'));
 assert(n.treeDetails({...ignored,encryption_eligible:true}).includes('Tracking is disabled by .gitignore'));
 assert(n.treeDetails({...ignored,ignore_source:'info_exclude'}).includes('disabled by Git info/exclude'));
 // The handler must use current mixed state, rather than uniform render-time state.
 n.draft={include:['homeassistant'],exclude:['homeassistant/child']};const before=n.draft;
 const host={checked:false,indeterminate:false},input={checked:false,indeterminate:false};let requested;
 n.guardDiscard=(descriptor)=>{requested=descriptor.checked;return false;};
 eventHandler(uniform,'change')({target:input,currentTarget:host});
 assert.equal(requested,true);assert.equal(n.draft,before);assert.equal(host.checked,true);assert.equal(input.checked,true);assert.equal(host.indeterminate,true);assert.equal(input.indeterminate,true);
 n.guardDiscard=(_descriptor,perform)=>perform();host.checked=false;input.checked=false;
 eventHandler(uniform,'change')({target:input,currentTarget:host});assert.deepEqual(n.draft,{include:['homeassistant'],exclude:[]});check(folder,true,false,false);
 """, source=source)


def test_tree_checkbox_binding_contract_rejects_missing_or_constant_mixed_state():
    source=SOURCE.read_text()
    binding='.indeterminate=${live(state.indeterminate)}'
    assert source.count(binding)==1
    for replacement in ('.indeterminate=${false}', ''):
        try:
            _assert_tree_checkbox_bindings(source.replace(binding,replacement,1))
        except AssertionError as error:
            assert 'indeterminate binding' in str(error)
        else:
            raise AssertionError('A broken indeterminate binding passed the rendered contract')


def test_native_diff_row_independent_disclosure_and_safe_region_identity():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='connected';n.blocked=false;n.pending=false;
 const path='homeassistant/space <tag>&"quotes"/žluťoučký.yaml';
 const other='homeassistant/space-tag/other.yaml';
 n.result={ticket:'bound',intent:'save',patches:[{path,eligible:true},{path:other,eligible:true},{path:'homeassistant/big',eligible:false,reason:'File is too large'}]};
 const requests=[];n.loadFile=path=>requests.push(path);
 const row=fileRow(n,path);eventHandler(row,'change')({target:{checked:true}});
 assert(n.selectedFiles.has(path));assert(!n.openFiles.has(path));assert.equal(requests.length,0);
 const arrow=allTemplates(row).find(template=>template.strings.join('').includes('class="candidate-disclosure"'));
 assert(arrow);assert.equal(valueAfter(arrow,'aria-expanded'),'false');
 const id=valueAfter(arrow,'aria-controls');assert.equal(id,n.fileRegionId(path));assert.match(id,/^[a-z0-9-]+$/);
 assert.notEqual(id,n.fileRegionId(other));assert.notEqual(id,new HaOpsNativePreview().fileRegionId(path));assert.equal(id,n.fileRegionId(path));
 eventHandler(arrow,'click')();assert(n.openFiles.has(path));assert(n.selectedFiles.has(path));assert.deepEqual(requests,[path]);
 const opened=allTemplates(fileRow(n,path)).find(template=>template.strings.join('').includes('class="candidate-disclosure"'));
 assert.equal(valueAfter(opened,'aria-expanded'),'true');assert.equal(valueAfter(opened,'aria-controls'),id);
 const region=allTemplates(fileRow(n,path)).find(template=>template.strings.join('').includes('class="file-content"'));
 assert.equal(valueAfter(region,'id'),id);
 eventHandler(opened,'click')();assert(!n.openFiles.has(path));assert.deepEqual(requests,[path]);
 const closedRegion=allTemplates(fileRow(n,path)).find(template=>template.strings.join('').includes('class="file-content"'));
 assert.equal(closedRegion,undefined);
 assert.equal(valueAfter(allTemplates(fileRow(n,'homeassistant/big')).find(template=>template.strings.join('').includes('class="candidate-disclosure"')),'?disabled'),true);
 const templates=allTemplates(fileRow(n,path));
 assert(templates.some(template=>template.values.includes(path)&&template.strings.join('').includes('class="candidate-name"')));
 assert(!templates.some(template=>/<(?:section|code|div)[^>]*@(?:click|keydown)=/.test(template.strings.join(''))));
 assert(!templates.some(template=>template.strings.join('').includes('@opened-changed=')));
 """)


def test_diff_http_failures_are_bounded_transport_errors_not_registry_parse_errors():
    _diff_row_js("""
 const n=new HaOpsNativePreview();
 const read=()=>n.readNativeJson(new URL(baseUrl()),new AbortController(),'timed out','diff');
 const reject=async(response,expected)=>{fetch=async()=>response;await assert.rejects(read(),error=>error.message===expected);};
 await reject(new Response('<html>private upstream login</html>',{status:502,headers:{'Content-Type':'text/html'}}),'HTTP 502: The server returned a non-JSON response. Retry this file.');
 await reject(new Response('upstream unavailable',{status:503,headers:{'Content-Type':'text/plain'}}),'HTTP 503: The server returned a non-JSON response. Retry this file.');
 await reject(new Response('{',{status:200,headers:{'Content-Type':'application/json'}}),'Invalid diff response (HTTP 200). Retry this file.');
 await reject(new Response('{',{status:502,headers:{'Content-Type':'application/json'}}),'HTTP 502: The server returned invalid JSON. Retry this file.');
 for(const value of [null,[],true,42,'text',{ok:'true'},{}])await reject(jsonResponse(value),'Invalid diff response (HTTP 200). Retry this file.');
 await reject(jsonResponse({ok:false,message:'Preview is stale; run a fresh Preview.'},409),'HTTP 409: Preview is stale; run a fresh Preview.');
 await reject(jsonResponse({ok:false,message:'Explicit refusal'},200),'HTTP 200: Explicit refusal');
 for(const message of [{secret:'body'},'<html>private body</html>','https://example.invalid/?token=private','/relative/login?token=private','<!doctype html>','{"registry":"body"}'])await reject(jsonResponse({ok:false,message},500),'HTTP 500: The server refused the request. Retry this file.');
 fetch=async()=>jsonResponse({ok:false,message:'x'.repeat(2000)},400);await assert.rejects(read(),error=>error.message==='HTTP 400: '+'x'.repeat(512));
 fetch=async()=>{throw Error('network https://example.invalid/?token=private');};await assert.rejects(read(),error=>error.message==='No response from the server. Retry this file.');
 fetch=async()=>jsonResponse({ok:true,value:'safe'});assert.equal((await read()).value,'safe');
 fetch=async()=>new Response(JSON.stringify({ok:true}),{status:200,headers:{'Content-Type':'application/problem+json'}});assert.equal((await read()).ok,true);
 const controller=new AbortController();fetch=()=>new Promise(()=>{});const aborted=n.readNativeJson(new URL(baseUrl()),controller,'request aborted','diff');controller.abort();await assert.rejects(aborted,/request aborted/);
 // The adjacent tree reader retains its existing error contract.
 fetch=async()=>{throw Error('existing folder error');};await assert.rejects(n.readNativeJson(new URL(baseUrl()),new AbortController(),'folder timeout'),/existing folder error/);
 """)


def test_malformed_diff_details_retry_and_optional_intraline_raw_fallback():
    _diff_row_js("""
 const n=new HaOpsNativePreview(),path='homeassistant/small.yaml';
 n.result={ticket:'bound',intent:'save',patches:[{path,eligible:true}]};n.openFiles=new Set([path]);n.selectedFiles=new Set([path]);
 const envelope=file=>({ok:true,ticket:'bound',intent:'save',file});
 const malformed=[null,[],{...validFile(path),patch:7},{...validFile(path),metadata:null},{...validFile(path),metadata:{before:'bad',after:null}},{...validFile(path),parents:null},{...validFile(path),parents:[null]},{...validFile(path),parents:[{path:'parent',after:{uid:0,gid:0,mode:{}}}]}];
 for(const file of malformed){n.fileDetails=new Map();fetch=async()=>jsonResponse(envelope(file));n.loadFile(path);await n.detailQueue;assert.equal(n.fileDetails.get(path).error,'Invalid diff response (HTTP 200). Retry this file.');assert(n.selectedFiles.has(path));}
 for(const bad of [{ticket:'other'},{intent:'apply'},{file:{...validFile(path),path:'other'}}]){n.fileDetails=new Map();fetch=async()=>jsonResponse({...envelope(validFile(path)),...bad});n.loadFile(path);await n.detailQueue;assert.match(n.fileDetails.get(path).error,/no longer matches this Preview/);}
 for(const intraline of [null,42,{status:'available',hunks:null},{status:'available',hunks:[{label:'hunk',runs:null}]},{status:'available',hunks:[{label:'hunk',runs:[{kind:'added',text:42}]}]}]){n.fileDetails=new Map();fetch=async()=>jsonResponse(envelope({...validFile(path),intraline}));n.loadFile(path);await n.detailQueue;assert.equal(n.fileDetails.get(path).file.patch,'raw patch');assert.equal(n.fileDetails.get(path).file.intraline.status,'unavailable');n.fileDetailTemplate(n.fileDetails.get(path).file);}
 n.fileDetails=new Map();let calls=0;fetch=async()=>{calls++;return calls===1?new Response('<html>gateway</html>',{status:502,headers:{'Content-Type':'text/html'}}):jsonResponse(envelope(validFile(path)));};
 n.loadFile(path);await n.detailQueue;assert.equal(calls,1);assert.match(n.fileDetails.get(path).error,/HTTP 502/);
 n.loadFile(path,true);await n.detailQueue;assert.equal(calls,2);assert.equal(n.fileDetails.get(path).file.patch,'raw patch');assert(n.selectedFiles.has(path));
 """)


def test_single_patch_exact_fragment_mapping_eof_and_bounded_lines():
    source=SOURCE.read_text()
    component=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script="const assert=require('node:assert/strict');class LitElement{};const css=()=>'',html=()=>'',nothing=null;"+component+r'''
const n=new HaOpsNativePreview();
const patch='diff --git a/a b/a\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n-old <script>\n\\ No newline at end of file\n+new <script>\n\\ No newline at end of file\n';
const file={patch,intraline:{status:'available',hunks:[{label:'@@ -1 +1 @@',runs:[{kind:'removed',text:'old'},{kind:'added',text:'new'},{kind:'context',text:' <script>'},{kind:'newline',text:'\n'}]}]}};
const shown=n.patchPresentation(file);assert.equal(shown.highlighted,true);assert.deepEqual(shown.eof,['Before','After']);
assert.equal(shown.lines.filter(l=>l.runs).map(l=>l.text).join('\n'),'-old <script>\n+new <script>');assert.equal(file.patch,patch);
file.intraline.hunks[0].runs[0].text='WRONG';const fallback=n.patchPresentation(file);assert.equal(fallback.highlighted,false);assert.ok(fallback.lines.some(l=>l.text==='-old <script>'));
const huge='x\n'.repeat(5000);const bounded=n.patchPresentation({patch:huge});assert.equal(bounded.raw,huge);assert.equal(bounded.lines.length,0);
assert.deepEqual(n.patchPresentation({patch:'\\ No newline at end of file\n'}).eof,[]);
const rows={patches:[{path:'directory',entry_kind:'directory',eligible:true},{path:'file',entry_kind:'file',eligible:true}]};n.result=rows;n.connection='connected';n.blocked=false;n.pending=false;n.dirty=false;
let loaded=[];n.loadFile=p=>loaded.push(p);n.expandAllFiles(true);assert.deepEqual(loaded,['file']);n.selectAllFiles(true);assert.deepEqual([...n.selectedFiles],['directory','file']);
let payload;n.runCommand=async(c,p)=>{payload=p;return {native_result:{review_id:'ok'}}};
(async()=>{await n.reviewApply();assert.deepEqual(payload.selected,['file']);assert.deepEqual(payload.selected_directories,['directory']);})().catch(e=>{console.error(e);process.exitCode=1;});
'''
    result=subprocess.run(['node', '--input-type=commonjs', '-'], input=script,capture_output=True,text=True)
    assert result.returncode==0,result.stderr
    assert 'Associated parent metadata' not in component


def test_metadata_rows_and_ble_labels_preserve_identity_without_content_loads():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='connected';n.blocked=false;
 const path='homeassistant/.storage/ble_esl.01M6JZRPN2PBVHD7347NEGCJ2Z.images';
 assert.equal(n.fileLabel(path),'BLE ESL images');
 for (const bad of [path.toLowerCase(),path+'x',path.replace('.images','.image'),path.replace('.storage/','.storage/nested/'),path.replace('ble_esl','other_ble_esl'),path.replace('01M6','1M6')])assert.equal(n.fileLabel(bad),'');
 n.result={ticket:'one',intent:'save',patches:[{path,kind:'metadata',metadata:{before:{kind:'file',uid:1,gid:2,mode:'0644'},after:{kind:'file',uid:3,gid:4,mode:'0640'}}},{path:'content',kind:'modified'}]};
 n.openFiles=new Set([path]);n.fileDetails.set(path,{file:validFile(path)});
 const templates=allTemplates(fileRow(n,path));
 assert(!templates.some(t=>t.strings.join('').includes('class="file-disclosure"')||t.strings.join('').includes('class="file-content"')));
 assert(templates.some(t=>t.values.includes(path)));assert.match(n.rowMetadataText(n.result.patches[0].metadata),/UID 1 → 3.*GID 2 → 4.*Mode 0644 → 0640/);
 let reads=0;fetch=async()=>{reads++;throw Error('must not fetch metadata');};n.loadFile(path,true);n.expandFile(path,true);await n.detailQueue;assert.equal(reads,0);
 n.toggleFile(path,true);assert(n.selectedFiles.has(path));const loaded=[];n.loadFile=p=>loaded.push(p);n.expandAllFiles(true);assert.deepEqual(loaded,['content']);
 """)


def test_stale_details_require_current_directional_preview_and_transport_keeps_retry():
    _diff_row_js("""
 for(const direction of ['save','apply']){
 const n=new HaOpsNativePreview();n.connection='connected';n.blocked=false;n.isConnected=true;
 const path='homeassistant/configuration.yaml';const display={ticket:'old',intent:direction,patches:[{path,kind:'modified'}]};n.result=display;n.openFiles.add(path);n.selectedFiles.add(path);
 let reads=0;fetch=async()=>{reads++;return jsonResponse({ok:false,message:'Preview is stale; run a fresh Preview.'},409);};
 n.loadFile(path);await n.detailQueue;assert.equal(n.fileDetails.get(path).stale,true);
 let commands=[];let finish;n.runCommand=(command,payload)=>{commands.push({command,payload});return new Promise(r=>finish=r);};
 const epoch=n.displayEpoch;const pending=n.freshFilePreview(display,epoch);n.freshFilePreview(display,epoch);assert.equal(commands.length,1);assert.deepEqual(commands[0],{command:'native_preview',payload:{direction}});assert.equal(n.selectedFiles.size,0);assert.equal(n.result,null);
 finish({native_result:{ticket:'new',intent:direction,patches:[{path}]}});await pending;assert.equal(reads,1);n.freshFilePreview(display,epoch);assert.equal(commands.length,1);
 for(const reason of ['blocked','pending','disconnected']){const d=n.result;if(reason==='disconnected')n.isConnected=false;else n[reason]=true;n.freshFilePreview(d,n.displayEpoch);assert.equal(commands.length,1);n.blocked=false;n.pending=false;n.isConnected=true;}
 for(const [status,message,stale] of [[409,'Other refusal',false],[500,'Preview is stale; run a fresh Preview.',false],[409,'Preview is stale; run a fresh Preview. extra',false]]){fetch=async()=>jsonResponse({ok:false,message},status);try{await n.readNativeJson(new URL(baseUrl()),new AbortController(),'timeout','diff');assert.fail();}catch(e){assert.equal(e.stale,stale);}}
 }
 """)


def test_cleanup_check_exact_owner_outcome_and_single_cancelable_scroll():
    _rollback_js("""
 const app=new HaOpsApp();app.connection='connected';app.isConnected=true;app.updateComplete=Promise.resolve();let scrolls=[];app.querySelector=()=>({scrollIntoView:o=>scrolls.push(o)});window.matchMedia=()=>({matches:false});
 const state=(id,count=1)=>({command_records:{[id]:{command_id:id,command:'deleted_devices_preview',status:'terminal',result:{ok:true}}},last_deleted_devices_command_id:id,last_deleted_devices_fingerprint:'same',last_deleted_devices_generated_at:'same-time',last_deleted_devices_count:count});
 TEXT.confirmDeletedDevicesDelete='{entries}';
 const reloaded=new HaOpsApp();reloaded.state=state(request,0);assert.equal(reloaded.renderDeletedPreview(false),nothing);
 app.cleanupCheck={id:request};app.state=state(other);app.state.command_records[request]={command_id:request,command:'deleted_devices_preview',status:'terminal',result:{ok:true}};app.reconcileCleanupCheck();await flush();assert.equal(app.cleanupOutcome,'');assert.equal(timers.size,0);assert.equal(app.cleanupCheck,null);
 app.cleanupCheck={id:request};app.state=state(request);app.reconcileCleanupCheck();await flush();assert.equal(app.cleanupOutcome,'See findings below…');assert.equal(scrolls.length,0);assert.equal([...timers.values()].filter(t=>t.delay===500).length,1);
 app.reconcileCleanupCheck();await flush();assert.equal([...timers.values()].filter(t=>t.delay===500).length,1);let elapsed=0;const advance=async ms=>{elapsed+=ms;if(elapsed>=500)await runTimer(500);};await advance(499);assert.equal(scrolls.length,0);await advance(1);assert.equal(scrolls.length,1);assert.equal(scrolls[0].behavior,'smooth');app.reconcileCleanupCheck();await flush();assert.equal(timers.size,0);
 app.cleanupCheck={id:request};app.reconcileCleanupCheck();await flush();app.state=state(other);app.reconcileCleanupCheck();assert.equal(timers.size,0);assert.equal(app.cleanupOutcome,'');
 app.cleanupCheck={id:request};app.state=state(request,0);app.reconcileCleanupCheck();await flush();assert.equal(app.cleanupOutcome,'No deleted devices or entities found');assert.notEqual(app.renderDeletedPreview(false),nothing);assert.equal(timers.size,0);
 app.cleanupCheck={id:request};app.state=state(request);app.state.command_records[request].result.ok=false;app.reconcileCleanupCheck();assert.match(app.cleanupOutcome,/failed/);assert.equal(timers.size,0);
 app.cleanupCheck={id:request};app.state=state(request);window.matchMedia=()=>({matches:true});app.reconcileCleanupCheck();await flush();await runTimer(500);assert.equal(scrolls.at(-1).behavior,'instant');
 for(const invalidation of ['deleted_devices_pending_confirmation','disconnect']){app.cleanupCheck={id:request};app.state=state(request);app.reconcileCleanupCheck();await flush();if(invalidation==='disconnect')app.isConnected=false;else app.state[invalidation]=true;app.reconcileCleanupCheck();assert.equal(timers.size,0);app.isConnected=true;}
 """)


def test_metadata_files_still_enter_save_and_apply_review():
    _diff_row_js("""
 for(const direction of ['save','apply']){
 const n=new HaOpsNativePreview();n.connection='connected';n.blocked=false;n.dirty=false;
 n.result={ticket:'one',intent:direction,patches:[{path:'homeassistant/meta',kind:'metadata',eligible:true,entry_kind:'file'},{path:'homeassistant/folder',kind:'metadata',entry_kind:'directory',eligible:true}]};
 n.selectedFiles=new Set(['homeassistant/meta','homeassistant/folder']);let payload;
 n.runCommand=async(command,body)=>{payload=body;return {native_result:{review_id:'new'}};};
 await (direction==='save'?n.reviewSave():n.reviewApply());assert.deepEqual(payload.selected,['homeassistant/meta']);assert.deepEqual(payload.selected_directories,['homeassistant/folder']);
 }
 """)


def test_proposed_raw_diff_lazy_cache_replacement_failure_and_detach():
    source=SOURCE.read_text()
    classes=source[source.index('class HaOpsPendingRawDiff extends'):source.index('function renderRetainedDevicesTable')]
    script="""
const assert=require('node:assert/strict');class LitElement{disconnectedCallback(){}}
const css=()=>'',html=(strings,...values)=>({strings,values}),nothing=null,TEXT={},customElements={define(){}};
const highlightedDiffLines=value=>value;
"""+classes+"""
(async()=>{
 const n=new HaOpsProposedRawDiff();n.isConnected=true;
 const id=owner=>JSON.stringify(['fingerprint','time',owner]);n.identity=id('A');n.willUpdate(new Map([['identity','']]));
 let reads=0,resolve;fetch=(url,options)=>{reads++;assert.equal(options.cache,'no-store');return new Promise(r=>resolve=r);};
 assert.equal(reads,0);const first=n.onOpenedChanged({detail:{value:true}});assert.equal(reads,1);
 n.identity=id('B');n.willUpdate(new Map([['identity',id('A')]]));resolve(new Response(JSON.stringify({ok:true,diff:'OLD',fingerprint:'fingerprint',generated_at:'time',owner:'A'})));await first;assert.equal(n.diff,'');assert.equal(n.diffState,'idle');
 fetch=async()=>{reads++;return new Response(JSON.stringify({ok:true,diff:'-<script>exact</script>\\n+[]',fingerprint:'fingerprint',generated_at:'time',owner:'B'}));};
 await n.onOpenedChanged({detail:{value:true}});assert.equal(n.diffState,'loaded');assert(n.diff.includes('<script>exact</script>'));n.onOpenedChanged({detail:{value:false}});await n.onOpenedChanged({detail:{value:true}});assert.equal(reads,2);
 n.identity=id('C');n.willUpdate(new Map([['identity',id('B')]]));fetch=async()=>new Response(JSON.stringify({ok:false,message:'stale'}),{status:409});await n.onOpenedChanged({detail:{value:true}});assert.equal(n.diffState,'error');assert.equal(n.diff,'stale');
 n.onOpenedChanged({detail:{value:false}});fetch=()=>new Promise(r=>resolve=r);const late=n.onOpenedChanged({detail:{value:true}});n.isConnected=false;n.disconnectedCallback();resolve(new Response(JSON.stringify({ok:true,diff:'detached',fingerprint:'fingerprint',generated_at:'time',owner:'C'})));await late;assert.equal(n.diff,'');assert.equal(n.diffState,'idle');
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=8)
    assert result.returncode==0,result.stderr
    assert 'unsafeHTML' not in classes


def test_deleted_tree_distinguishes_record_counts_and_preserves_pending_context():
    source = SOURCE.read_text()
    import re

    mdi_import = re.search(r'import\s*\{([^}]+)\}\s*from\s*[\"\']@mdi/js[\"\']\s*;', source)
    assert mdi_import and 'mdiToyBrickRemoveOutline' in {name.strip() for name in mdi_import[1].split(',')}
    assert 'mdiDeleteOutline' not in source
    renderer = source[source.index('function entityLabel('):source.index('class HaOpsPendingRawDiff extends')]
    script = """
const assert=require('node:assert/strict');const TEXT={},nothing=null,mdiDevices='devices-path',mdiToyBrickRemoveOutline='toy-brick-remove-path',html=(strings,...values)=>({strings,values});
const text=value=>Array.isArray(value)?value.map(text).join(' '):value?.strings?value.strings.map((part,index)=>part+text(value.values[index])).join(''):String(value??'');
""" + renderer + """
const device={id:'kitchen-bluetooth-a',label:'Kitchen Bluetooth',bluetooth_address:'AA:BB:CC:DD:11:22',identifiers:[],source_commit:'1234567890abcdef',source_path:'homeassistant/.storage/core.device_registry'};
const group={device,counts:{deleted_devices:1,deleted_entities:0,active_entities:1},deleted_entities:[],active_entities:[{entity_id:'sensor.keep'}]};
const tree={warnings:['Native registry history source: 1234567890abcdef'],device_groups:[group,{device:{label:'P1S'},counts:{deleted_devices:0,deleted_entities:2},deleted_entities:[{entity_id:'sensor.p1s_01_temperature'}]}],orphan_entity_groups:[{label:'Orphan',deleted_entities:[{entity_id:'sensor.orphan'}],counts:{deleted_entities:1}}]};
const before=JSON.stringify(tree),preview=text(renderDeletedDevicesTree(tree));
assert.match(preview,/1 device entry to remove/);assert(!preview.includes('0 entity entries'));assert(!preview.includes('0 device entries'));
assert.match(preview,/2 entity entries to remove/);
assert.match(preview,/1 entity entry to remove/);assert.match(preview,/Bluetooth AA:BB:CC:DD:11:22/);
for(const expected of ['Device ID in raw diff:','kitchen-bluetooth-a','Name from Git history; not an additional removal','sensor.keep','1 active entities'])assert(preview.includes(expected));
assert(!preview.includes('1234567890ab')&&!preview.includes('homeassistant/.storage/core.device_registry'));
const pending=text(renderDeletedDevicesTree(tree,true));assert.match(pending,/1 device entry removed/);assert(!pending.includes('to remove'));
assert(pending.includes('sensor.keep'));assert.equal(JSON.stringify(tree),before);
const legacy={device_groups:[{device:{label:'Legacy'},counts:{deleted_entities:2},deleted_entities:[]}]};
assert.match(text(renderDeletedDevicesTree(legacy)),/2 entity entries to remove/);assert(!text(renderDeletedDevicesTree(legacy)).includes('Device entries'));
assert.match(text(renderDeletedDevicesTree(legacy,true)),/2 entity entries removed/);
const templates=value=>Array.isArray(value)?value.flatMap(templates):value?.strings?[value,...value.values.flatMap(templates)]:[];
const icons=value=>templates(value).filter(t=>t.strings.join('').includes('<svg'));
assert.equal(icons(renderDeletedDevicesTree(tree)).filter(t=>t.values.includes('device')).length,1);
assert.equal(icons(renderDeletedDevicesTree(tree)).filter(t=>t.values.includes('entity')).length,2);
assert.equal(icons(renderDeletedDevicesTree(legacy)).filter(t=>t.values.includes('device')).length,0);
const removalIcons=icons(renderDeletedDevicesTree(tree)).filter(t=>t.values.includes('device')||t.values.includes('entity'));
assert(removalIcons.every(t=>t.values[1]===mdiToyBrickRemoveOutline),'All deleted device/entity SVG paths use the agreed toy brick removal marker');
assert(icons(renderDeletedDevicesTree(tree,true)).filter(t=>t.values.includes('device')||t.values.includes('entity')).every(t=>t.values[1]===mdiToyBrickRemoveOutline));
const inferred={kind:'current_device',device:{label:'<script>literal</script>'},counts:{deleted_devices:0,deleted_entities:2},deleted_entities:[{entity_id:'sensor.direct',association:{kind:'registry_id'}},{entity_id:'sensor.inferred',association:{kind:'inferred_name'}}],active_entities:[{entity_id:'sensor.active'}]};
const mixed={device_groups:[inferred,{kind:'synthetic_group',device:{label:'Probable'},counts:{deleted_devices:0},deleted_entities:[]}],orphan_entity_groups:[]};
const immutable=JSON.stringify(mixed),rendered=renderDeletedDevicesTree(mixed),strings=templates(rendered).map(t=>t.strings.join('')).join('');
assert(text(rendered).includes('Current device (kept)'));assert(text(rendered).includes('Probable group'));
assert.equal(text(rendered).split('Matched by device name').length-1,1);
const configLinked={device_groups:[{kind:'deleted_device',device:{id:'hacs',label:'HACS'},counts:{deleted_devices:1,deleted_entities:1},deleted_entities:[{entity_id:'switch.hacs_pre_release',association:{kind:'inferred_config_entry_identifier'}}]}],orphan_entity_groups:[]};
assert(text(renderDeletedDevicesTree(configLinked)).includes('Matched by config entry and identifier'));
assert.equal(icons(rendered).filter(t=>t.values.includes('device')).length,0);
assert.equal(icons(rendered).filter(t=>t.values.includes('entity')).length,2);
assert(strings.includes('<ul class="deleted-tree-children deleted-device-branches">'));
assert(strings.includes('<li class="deleted-tree-node deleted-device-node">'));
assert(strings.includes('<li class="deleted-tree-node deleted-entity-group"><div class="deleted-tree-group-label">'));
assert(strings.includes('<ul class="deleted-tree-children deleted-entity-list">'));
assert(strings.includes('<li class="deleted-tree-node deleted-entity-leaf">'));
assert(strings.includes('<vaadin-details class="deleted-device-group"'));
assert(!strings.includes('role="tree'));assert(!strings.includes('<script>literal'));
assert(icons(rendered).every(t=>t.strings.join('').includes('aria-hidden="true" focusable="false"')));
assert.equal(JSON.stringify(mixed),immutable);
const leafTree={device_groups:[{kind:'deleted_device',device:{label:'Kitchen Bluetooth',bluetooth_address:'AA:BB:CC:DD:11:22',source_path:'historical/source'},counts:{deleted_devices:1,deleted_entities:0,active_entities:0},deleted_entities:[],active_entities:[]}],orphan_entity_groups:[]};
const leafRender=renderDeletedDevicesTree(leafTree),leafStrings=templates(leafRender).map(t=>t.strings.join('')).join('');
assert(leafStrings.includes('<div class="deleted-device-leaf">'));
assert(!leafStrings.includes('<vaadin-details class="deleted-device-group"'));
assert(text(leafRender).includes('Bluetooth AA:BB:CC:DD:11:22'));
assert(text(leafRender).includes('Name from Git history; not an additional removal'));
assert(!text(leafRender).includes('historical/source'));
assert.equal(icons(leafRender).filter(t=>t.values.includes('device')).length,1);
assert(!templates(renderDeletedDevicesTree(leafTree,true)).map(t=>t.strings.join('')).join('').includes('<vaadin-details class="deleted-device-group"'));
const emptyOrphan={device_groups:[],orphan_entity_groups:[{label:'Unassigned',deleted_entities:[],counts:{deleted_entities:0}}]};
const emptyOrphanStrings=templates(renderDeletedDevicesTree(emptyOrphan)).map(t=>t.strings.join('')).join('');
assert(emptyOrphanStrings.includes('<div class="deleted-orphan-leaf">'));
assert(!emptyOrphanStrings.includes('<vaadin-details class="deleted-device-group orphan-entities"'));
device.bluetooth_address='invalid';assert(!text(renderDeletedDevicesTree(tree)).includes('Bluetooth invalid'));
device.bluetooth_suffix='11:22';assert(text(renderDeletedDevicesTree(tree,true)).includes('Bluetooth …11:22'));
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=8)
    assert result.returncode == 0, result.stderr


def test_deleted_tree_styles_are_in_linked_light_dom_stylesheet():
    import re

    static = SOURCE.parents[2] / 'app' / 'static'
    index = (static / 'index.html').read_text()
    href = re.search(r'<link rel="stylesheet" href="([^"]+)"', index).group(1)
    # The document links assets/ to app/static; HaOpsApp renders in light DOM.
    style = (static / Path(href).name).read_text()
    rules = {selector.strip(): declarations for selector, declarations in re.findall(r'([^{}]+)\{([^{}]*)\}', style)}
    branch = rules['.deleted-devices-tree vaadin-details']
    for declaration in ('border: 0;', 'border-radius: 0;', 'background: transparent;'):
        assert declaration in branch
    assert '.deleted-device-group' not in rules
    elbow = rules['.deleted-devices-tree .deleted-tree-node::before']
    assert 'border-inline-start: 1px solid' in elbow
    assert 'border-block-end: 1px solid' in elbow
    continuation = rules['.deleted-devices-tree .deleted-tree-node:not(:last-child)::after']
    assert 'bottom: 0;' in continuation
    assert 'border-inline-start: 1px solid' in continuation
    assert '.deleted-devices-tree .deleted-tree-group-label::after' in rules
    assert '.deleted-devices-tree .deleted-devices-root[opened] > vaadin-details-summary::after' in style
    assert '.deleted-devices-tree .deleted-device-group[opened] > vaadin-details-summary::after' in style
    assert '.deleted-devices-tree .deleted-device-group > vaadin-details-summary::after' not in style
    root_icon = rules['.deleted-devices-tree .deleted-tree-root-icon']
    assert 'background: #000;' in root_icon
    assert 'color: #fff;' in root_icon
    assert 'fill: currentColor;' in rules['.deleted-devices-tree .deleted-tree-icon']
    assert 'fill: #c62828;' in rules['.deleted-devices-tree .deleted-tree-icon[data-removal-icon]']
    assert 'min-width: 0;' in rules['.deleted-devices-tree vaadin-details-summary::part(content)']
    assert 'align-items: flex-start;' in rules['.deleted-devices-tree vaadin-details-summary']
    assert 'margin-inline-start:' in rules['.deleted-devices-tree .deleted-entity-list']
    assert 'display: flex;' in rules['.deleted-devices-tree .deleted-device-leaf']


def test_proposed_raw_render_preserves_exact_unified_text():
    source=SOURCE.read_text()
    classes=source[source.index('class HaOpsPendingRawDiff extends'):source.index('function renderRetainedDevicesTable')]
    script="""
const assert=require('node:assert/strict');class LitElement{};const TEXT={},customElements={define(){}},css=()=>'',html=(strings,...values)=>({strings,values});
const highlightedDiffLines=()=>{throw Error('Proposed raw text must not use semantic diff rewriting');};
const coloredRawDiffLines=(diff)=>[{raw:diff,className:'diff-del'}];
"""+classes+r'''
const n=new HaOpsProposedRawDiff();n.diffState='loaded';
n.diff='--- registry\n+++ registry\n@@ -1,3 +1 @@\n-[\n-"literal \\u0061 <script>"\n-]\n+[]\n';
const templates=value=>Array.isArray(value)?value.flatMap(templates):value?.strings?[value,...value.values.flatMap(templates)]:[];
const pre=templates(n.render()).find(t=>t.strings[0].includes('<pre aria-label='));assert(pre);assert.equal(pre.values[1][0].raw,n.diff);
assert.equal(pre.values[0],'Proposed removal raw diff');
const summary=templates(n.render()).find(t=>t.strings.join('').includes('<vaadin-details-summary'));assert(summary.values.includes('Proposed removal raw diff'));
assert(new HaOpsPendingRawDiff().render().values.includes('Advanced raw diff'));
'''
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=8)
    assert result.returncode==0,result.stderr


def test_change_tree_merges_real_directories_and_preserves_canonical_records():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';
 const directory={path:'homeassistant/a',entry_kind:'directory',kind:'metadata',metadata:{before:{kind:'directory',uid:1,gid:2,mode:'0755'},after:{kind:'directory',uid:2,gid:2,mode:'0750'}}};
 const children=[{path:'homeassistant/a/same.yaml',kind:'modified'},{path:'homeassistant/ab/same.yaml',kind:'added'},{path:'homeassistant/a/žluťoučký & space.yaml',kind:'metadata'}];
 for(const patches of [[directory,...children],[...children,directory]]){
   const unchanged=JSON.stringify(patches);n.result={ticket:'one',intent:'apply',patches};
   const rows=n.changeTreeRows();assert.equal(rows.length,6);assert.equal(rows.filter(row=>row.path===directory.path).length,1);
   assert.equal(rows.find(row=>row.path===directory.path).patch,directory);
   assert.equal(rows.find(row=>row.path==='homeassistant/ab/same.yaml').depth,2);
   assert.deepEqual(rows.filter(row=>row.patch).map(row=>row.patch).sort((a,b)=>a.path.localeCompare(b.path)),patches.slice().sort((a,b)=>a.path.localeCompare(b.path)));
   assert(rows.every(row=>!row.hidden));assert.equal(JSON.stringify(patches),unchanged);
   assert.equal(n.fileRows().length,patches.length);assert.deepEqual(n.fileRows().map(t=>valueAfter(t,'data-file-path')),patches.map(row=>row.path));
   for(const row of patches)n.fileDetails.set(row.path,{file:validFile(row.path),cm6Reason:'Whole-file fixture'});
   n.selectAllFiles(true);assert.deepEqual([...n.selectedFiles].sort(),patches.map(p=>p.path).sort());
   n.toggleChangeDirectory(directory.path);assert.equal(n.changeTreeRows().filter(row=>row.hidden).length,2);
   assert(!n.changeTreeRows().find(row=>row.path==='homeassistant/ab/same.yaml').hidden);
   const before=[...n.selectedFiles];let payload;n.runCommand=async(command,value)=>{payload=value;return {native_result:{review_id:'owned'}};};
   await n.reviewApply();assert.deepEqual(payload.selected.slice().sort(),children.map(row=>row.path).sort());assert.deepEqual(payload.selected_directories,[directory.path]);assert.deepEqual([...n.selectedFiles],before);
   n.toggleChangeDirectory(directory.path);assert(n.changeTreeRows().every(row=>!row.hidden));
   n.toggleChangeDirectory('homeassistant');n.result={...n.result};assert.equal(n.collapsedDirectories.size,0);
 }
 """)


def test_change_hierarchy_collapse_preserves_pending_diff_and_fresh_result_fence():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';const path='homeassistant/a/file.yaml';
 n.result={ticket:'one',intent:'save',patches:[{path,kind:'modified'}]};
 let finish,reads=0;fetch=async()=>{reads++;return new Promise(resolve=>finish=resolve);};
 n.toggleFile(path,true);n.expandFile(path,true);await Promise.resolve();
 const pending=n.fileDetails.get(path).request;n.toggleChangeDirectory('homeassistant/a');
 assert(!pending.controller.signal.aborted);assert(n.openFiles.has(path));assert(n.selectedFiles.has(path));
 finish(jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(path)}));await n.detailQueue;
 n.toggleChangeDirectory('homeassistant/a');assert.equal(reads,1);assert.equal(n.fileDetails.get(path).file.path,path);
 n.expandFile(path,false);n.expandFile(path,true);await Promise.resolve();
 const old=n.fileDetails.get(path).request;n.toggleChangeDirectory('homeassistant');n.result={ticket:'two',intent:'save',patches:[{path,kind:'modified'}]};
 assert(old.controller.signal.aborted);finish(jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(path)}));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(n.fileDetails.size,0);assert.equal(n.openFiles.size,0);assert.equal(n.collapsedDirectories.size,0);
 """)


def test_changes_single_disclosure_preserves_selection():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';
 const paths=['homeassistant/a/file.yaml','homeassistant/b/file.yaml'];
 n.result={ticket:'one',intent:'save',patches:paths.map(path=>({path,kind:'modified'}))};
 n.loadFile=()=>{};n.selectAllFiles(true);const selected=[...n.selectedFiles];
 n.expandFile(paths[0],true);assert.deepEqual([...n.openFiles],[paths[0]]);
 n.expandFile(paths[1],true);assert.deepEqual([...n.openFiles],[paths[1]]);
 assert.deepEqual([...n.selectedFiles],selected);
 n.expandFile(paths[1],false);assert.equal(n.openFiles.size,0);assert.deepEqual([...n.selectedFiles],selected);
 """)


def test_changes_has_no_bulk_disclosure_or_legacy_grid_controls():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';n.saveTemplate=n.applyTemplate=()=>nothing;
 for(const patches of [[],[{path:'homeassistant/a.yaml',kind:'modified'}],[{path:'folder',entry_kind:'directory',kind:'metadata'}]]){
   n.result={ticket:'one',intent:'save',patches,source:'head',policies:[],blocked:[],issues:[]};
   const text=allTemplates(n.render()).map(t=>t.strings.join('')).join('');
   assert(!/Expand All|Collapse All|Select All|Select None|Unwrap All Lines|change-columns/.test(text));
   assert.equal(n.openFiles.size,0);assert.equal(n.selectedFiles.size,0);
 }
 """)


def test_change_tree_bulk_collapse_cancels_active_and_queued_diffs_before_reopen():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';
 const paths=['homeassistant/a/first.yaml','homeassistant/a/nested/second.yaml'];
 n.result={ticket:'one',intent:'save',patches:paths.map(path=>({path,kind:'modified'}))};
 n.selectAllFiles(true);const selected=n.selectedFiles;const reads=[];let finish;
 fetch=async(url,{signal})=>{const path=url.searchParams.get('path');reads.push({path,signal});return new Promise(resolve=>finish=resolve);};
 n.expandAllFiles(true);await Promise.resolve();assert.equal(reads.length,1);
 const queued=n.fileDetails.get(paths[1]).request;assert.equal(queued.controller,undefined);
 n.expandAllFiles(false);assert.equal(reads[0].signal.aborted,true);assert.equal(n.fileDetails.size,0);assert.equal(n.openFiles.size,0);
 // A late successful response must not restore canceled details or start queued work.
 finish(jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(paths[0])}));
 await n.detailQueue;assert.equal(reads.length,1);assert.equal(n.fileDetails.size,0);assert.equal(n.selectedFiles,selected);
 fetch=async(url,{signal})=>{const path=url.searchParams.get('path');reads.push({path,signal});return jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(path)});};
 n.expandAllFiles(true);await n.detailQueue;
 assert.deepEqual(reads.map(read=>read.path),[paths[0],...paths]);assert.equal(n.collapsedDirectories.size,0);
 assert.deepEqual([...n.openFiles],paths);assert.equal(n.selectedFiles,selected);
 for(const path of paths)assert.equal(n.fileDetails.get(path).file.path,path);
 n.expandAllFiles(true);await n.detailQueue;assert.equal(reads.length,3);
 """)


def test_full_path_copy_is_exact_async_latest_only_and_has_manual_recovery():
    _diff_row_js("""
 const n=new HaOpsNativePreview();const a='homeassistant/a/žluťoučký & same.yaml',b='homeassistant/ab/same.yaml';
 let resolveA,rejectB;const writes=[];Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:path=>{writes.push(path);return new Promise((resolve,reject)=>{if(path===a)resolveA=resolve;else rejectB=reject;});}}}});
 n.result={ticket:'one',patches:[{path:a},{path:b}]};n.selectedFiles.add(a);n.openFiles.add(a);n.saveReview={review_id:'keep'};const draft=n.draft;
 const first=n.copyPath(a);assert.deepEqual(n.copyStatus,{path:a,state:'pending'});
 const second=n.copyPath(b);rejectB(Error('denied'));await second;assert.deepEqual(n.copyStatus,{path:b,state:'failure'});
 resolveA();await first;assert.deepEqual(n.copyStatus,{path:b,state:'failure'});assert.deepEqual(writes,[a,b]);
 assert(allTemplates(n.copyStatusTemplate()).some(t=>t.values.includes(b)));assert(n.selectedFiles.has(a));assert(n.openFiles.has(a));assert.equal(n.saveReview.review_id,'keep');assert.equal(n.draft,draft);
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{}});await n.copyPath(a);assert.deepEqual(n.copyStatus,{path:a,state:'failure'});
 navigator.clipboard={writeText:async path=>writes.push(path)};await n.copyPath(a);assert.equal(n.copyStatus.state,'success');assert(!allTemplates(n.copyStatusTemplate()).some(t=>t.values.includes(a)));
 navigator.clipboard.writeText=()=>new Promise(resolve=>resolveA=resolve);const obsolete=n.copyPath(a);n.result={ticket:'new',patches:[]};resolveA();await obsolete;assert.equal(n.copyStatus,null);
 """)


def test_change_details_retains_refusal_and_exact_metadata():
    _diff_row_js("""
 const n=new HaOpsNativePreview();const path='homeassistant/.storage/ble_esl.images';
 n.result={patches:[{path,kind:'metadata',eligible:false,reason:'File is too large',metadata:{before:{kind:'file',uid:1,gid:2,mode:'0644'},after:{kind:'file',uid:3,gid:4,mode:'0640'}}}]};
 const values=allTemplates(fileRow(n,path)).flatMap(t=>t.values);
 assert(values.includes('File is too large'));assert(values.includes('UID 1 → 3 • GID 2 → 4 • Mode 0644 → 0640'));assert(values.includes(path));
 """)


def test_save_final_dialog_owns_exact_consumable_consent_and_same_turn_fences():
    _diff_row_js("""
 const event={type:'confirm'};
 const fixture=(scope=true,parent=false)=>{
   const n=new HaOpsNativePreview();n.connection='connected';n.blocked=false;
   n.result={intent:'save',ticket:'preview',patches:[{path:'homeassistant/a',kind:'modified'}]};
   n.selectedFiles.add('homeassistant/a');
   n.saveReview={review_id:'nonce',source:'source',branch:'fixture',subject:n.saveSubject,scope_changed:scope,parent_required:parent,
     files:[{path:'homeassistant/a',patch:'-old\\n+new',metadata:{before:{kind:'file',uid:1,gid:2,mode:'0644'},after:{kind:'file',uid:1,gid:2,mode:'0640'}}}],
     selected_directories:[],parent_changes:[],exclusions:['homeassistant/odd <&> file'],ambiguous_preserved:[]};
   n.sends=[];n.runCommand=async(command,body)=>{n.sends.push({command,body});return {duplicate:true,command_record:{status:'running'}};};return n;
 };
 for(const scope of [false,true]){
   const n=fixture(scope);await n.confirmSave();assert.equal(n.sends.length,0);
   n.openSaveConfirmation();assert(n.saveConfirmation);assert.equal(n.scopeAck,undefined);assert.equal(n.sends.length,0);
   const canceled=n.saveConfirmation;n.cancelSaveConfirmation(canceled);await n.confirmSave(canceled,event);assert.equal(n.sends.length,0);
   n.openSaveConfirmation();const context=n.saveConfirmation;assert(Object.isFrozen(context.review));assert(Object.isFrozen(context.review.exclusions));
   // A previous callback must not consume or close the newer dialog.
   await n.confirmSave(canceled,event);n.cancelSaveConfirmation(canceled);assert.equal(n.saveConfirmation,context);
   await n.confirmSave(context);assert.equal(n.sends.length,0); // Missing final event never approves.
   n.openSaveConfirmation();const final=n.saveConfirmation;
   const first=n.confirmSave(final,event);await n.confirmSave(final,event);await first;
   assert.deepEqual(n.sends,[{command:'native_save',body:{review_id:'nonce',parents_ack:false,scope_ack:scope}}]);
   assert.equal(n.saveConfirmation,null);assert.equal(n.result,null);assert.match(n.saveMessage,/already accepted/);
   await n.confirmSave(final,event);assert.equal(n.sends.length,1);
 }
 const mutations=[
   n=>{n.saveReview={...n.saveReview};}, n=>{n.saveReview={...n.saveReview,review_id:'other'};},
   n=>{n.saveReview.exclusions.push('another');}, n=>{n.saveReview.files[0].patch='different';},
   n=>{n.saveReview.files[0].metadata.after.mode='0600';}, n=>{n.saveReview.branch='other';},
   n=>{n.saveReview.subject='other';},n=>{n.saveReview.scope_changed=false;},n=>{n.saveReview.source='other';},
   n=>{n.saveReview.ambiguous_preserved.push('new ambiguity');},
   n=>{n.saveSubject='edited';},n=>{n.setSaveSubject('edited');},n=>{n.parentsAck=true;},
   n=>{n.selectedFiles.clear();},n=>{n.toggleFile('homeassistant/a',false);},n=>{n.selectAllFiles(false);},
   n=>{n.scopeDirty=true;},n=>{n.dirty=true;},n=>{n.blocked=true;},n=>{n.pending=true;},
   n=>{n.connection='reconnecting';},n=>{n.isConnected=false;},n=>{n.disconnectedCallback();},
   n=>{n.displayEpoch++;},n=>{n.result={...n.result};},n=>{n.config={source:'other'};},
   n=>{n.config.prepared=false;},n=>{n.backendVersion='new';},n=>{n.toggleFolder('homeassistant',true);}
 ];
 for(const mutate of mutations){const n=fixture();n.openSaveConfirmation();const context=n.saveConfirmation;mutate(n);await n.confirmSave(context,event);assert.equal(n.sends.length,0,mutate.toString());}
 for(const property of ['blocked','pending','scopeDirty','dirty']){const n=fixture();n[property]=true;n.openSaveConfirmation();assert.equal(n.saveConfirmation,null,property);}
 const parents=fixture(true,true);parents.openSaveConfirmation();assert.equal(parents.saveConfirmation,null);
 parents.setSaveAcknowledgement('parents',true);parents.openSaveConfirmation();const approved=parents.saveConfirmation;
 parents.setSaveAcknowledgement('parents',false);await parents.confirmSave(approved,event);assert.equal(parents.sends.length,0);
 parents.setSaveAcknowledgement('parents',true);parents.openSaveConfirmation();await parents.confirmSave(parents.saveConfirmation,event);
 assert.equal(parents.sends[0].body.parents_ack,true);
 // No selected-file gate: the actual changed tracking list can be saved alone.
 const only=fixture();only.result={intent:'save',patches:[]};only.runCommand=async(command,body)=>{only.sends.push({command,body});return {native_result:{...only.saveReview,review_id:'scope-only',scope_changed:true,files:[]}};};
 await only.reviewSave();assert.deepEqual(only.sends[0].body.selected,[]);assert.deepEqual(only.sends[0].body.selected_directories,[]);
 assert.equal(only.saveConfirmation,null);only.openSaveConfirmation();await only.confirmSave(only.saveConfirmation,event);
 assert.deepEqual(only.sends[1].body,{review_id:'scope-only',parents_ack:false,scope_ack:true});
 const uncertain=fixture();uncertain.runCommand=async(command,body)=>{uncertain.sends.push({command,body});throw Error('response lost');};
 uncertain.openSaveConfirmation();const old=uncertain.saveConfirmation;await uncertain.confirmSave(old,event);await uncertain.confirmSave(old,event);
 assert.equal(uncertain.sends.length,1);assert.equal(uncertain.saveReview,null);assert.equal(uncertain.result,null);
 """)


def test_save_honest_deltas_scope_effects_and_independent_directory_properties():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';
 const before={kind:'directory',uid:1,gid:2,mode:'0755'};
 for(const [key,value,label] of [['uid',3,'UID 1 → 3'],['gid',4,'GID 2 → 4'],['mode','0750','Mode 0755 → 0750']])assert.equal(n.rowMetadataText({before,after:{...before,[key]:value}}),label);
 for(const row of [{before:{uid:1,gid:2,mode:'0644'},after:{uid:2,gid:3,mode:'0600'}},{before,after:before},{before:null,after:before},{before,after:null},{before,after:{...before,kind:'file'}},{before:{kind:'file'},after:{kind:'file',uid:0,gid:0,mode:'0644'}},{before:{kind:'file',uid:null,gid:'1',mode:'invalid'},after:{kind:'file',uid:0,gid:2,mode:'0644'}}])assert.equal(n.rowMetadataText(row),'');
 const dir={path:'homeassistant/folder',kind:'metadata',entry_kind:'directory',metadata:{before,after:{...before,mode:'0750'}}};
 const child={path:dir.path+'/child',kind:'modified'};
 n.result={intent:'save',patches:[dir,child]};
 const row=fileRow(n,dir.path),templates=allTemplates(row);
 assert(templates.some(t=>t.values.includes('Mode 0755 → 0750')));
 const checks=templates.filter(t=>t.strings.join('').includes('<vaadin-checkbox'));assert.equal(checks.length,1);
 assert.equal(valueAfter(checks[0],'label'),'Select '+dir.path);
 eventHandler(checks[0],'change')({target:{checked:true}});assert.deepEqual([...n.selectedFiles],[dir.path]);
 n.toggleFile(child.path,true);n.toggleFile(dir.path,false);assert.deepEqual([...n.selectedFiles],[child.path]);
 n.toggleChangeDirectory(dir.path);assert(n.changeTreeRows().find(r=>r.path===child.path).hidden);assert(!n.changeTreeRows().find(r=>r.path===dir.path).hidden);
 n.result={intent:'save',patches:[dir]};assert.equal(valueAfter(fileRow(n,dir.path),'data-file-path'),dir.path);
 n.toggleFile(dir.path,true);let payload;n.runCommand=async(command,body)=>{payload=body;return {native_result:{review_id:'review'}};};await n.reviewSave();assert.deepEqual(payload.selected,[]);assert.deepEqual(payload.selected_directories,[dir.path]);
 n.result={intent:'save',patches:[{path:'deleted',kind:'deleted'}]};
 const review={review_id:'scope',scope_changed:true,exclusions:[],files:[{path:'deleted',patch:'-deleted'}],selected_directories:[],parent_changes:[],ambiguous_preserved:['keep <&>'],subject:n.saveSubject};
 n.saveReview=review;assert.equal(n.saveScopeTemplate({...review,scope_changed:false}),null);assert.equal(n.saveScopeTemplate(review),null);
 assert(n.saveScopeTemplate(review,true).strings.join('').includes('Save the list of tracked folders to Git.'));
 const odd=['a <tag>','b & space','line\\nbreak'];const scope=n.saveScopeTemplate({...review,exclusions:odd});
 assert.equal(scope.values[0],3);assert(odd.every(path=>allTemplates(scope).some(t=>t.values.includes(path))));
 const displayed=allTemplates(n.saveTemplate(false));assert(displayed.some(t=>t.values.includes('keep <&>')));
 assert(!displayed.some(t=>t.strings.join('').includes('Exact permissions control')||t.strings.join('').includes('Approve this complete')));
 assert(!displayed.some(t=>t.strings.join('').includes('<h4>Selected folder properties')));
 // Save initial metadata is hidden while Apply creation and historical rendering stays exact.
 assert.match(n.applyAttributesText([{creation:true,current:{uid:1,gid:2,mode:420},changes:{mode:{before:420,after:416}}}]),/0644/);
 """)


def test_save_transport_boundary_clears_dialog_before_parent_render_without_apply_effects():
    _rollback_js("""
 const app=new HaOpsApp(),n=new HaOpsNativePreview();n.connection='connected';n.result={intent:'save',patches:[]};
 n.saveReview={review_id:'nonce',subject:n.saveSubject,scope_changed:true};
 const apply={review_id:'apply'};n.applyReview=apply;n.applyConfirmOpen=true;
 let sends=0;n.runCommand=async()=>{sends++;};app.querySelectorAll=()=>[n];
 n.openSaveConfirmation();const context=n.saveConfirmation;assert(context);
 app.setConnection('reconnecting');app.setConnection('connected');
 assert.equal(n.connection,'connected');assert.equal(n.saveConfirmation,null);
 assert.equal(n.applyReview,apply);assert.equal(n.applyConfirmOpen,true);assert(n.result);
 await n.confirmSave(context,{type:'confirm'});assert.equal(sends,0);
 """)


def test_exact_result_capture_fences_delayed_review_and_cached_selection():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';
 const path='homeassistant/a.yaml';n.result={ticket:'one',intent:'save',patches:[{path,kind:'modified'}]};
 n.selectedFiles.add(path);n.fileDetails.set(path,{snapshot:{path,identity:'native'}});
 let revision=1,text='accepted: yes\\nmanual: keep\\n',nodes=[];
 const editor={snapshot:{path},session:{direction:'ha-to-git'},captureCandidate:()=>Object.freeze({path,identity:'native',revision,result:text,result_exists:true}),suspend:()=>({session:{nativeHistory:'retained',direction:'ha-to-git'}}),remove:()=>{nodes=[];}};
 nodes=[editor];n.renderRoot={querySelectorAll:()=>nodes};
 let finish,body;n.runCommand=async(command,payload)=>{body=payload;return new Promise(resolve=>finish=resolve);};
 const waiting=n.reviewSave();assert.equal(body.candidates[0].result,text);
 revision++;text+='newer: edit\\n';n.nativeCandidateChanged();finish({native_result:{review_id:'old'}});await waiting;
 assert.equal(n.saveReview,null);assert.equal(n.applyBackupAck,false);
 n.openFiles.add(path);n.expandFile(path,false);assert.equal(nodes.length,0);assert.equal(n.nativeDrafts.get(n.nativeDraftKey(path)).session.nativeHistory,'retained');
 assert.equal(n.captureCandidates()[0].result,text);
 n.toggleFile(path,false);assert.deepEqual(n.captureCandidates(),[]);assert(n.nativeDrafts.has(n.nativeDraftKey(path)));
 n.toggleFile(path,true);assert.equal(n.openFiles.size,0);assert.equal(n.captureCandidates()[0].revision,revision);assert.equal(n.captureCandidates()[0].result_exists,true);
 // Changes that escape the event handler still cannot pass a frozen confirmation.
 n.saveReview={review_id:'new',source:'s',branch:'b',subject:n.saveSubject,files:[],selected_directories:[],parent_changes:[]};
 n.openSaveConfirmation();const context=n.saveConfirmation;n.nativeDrafts.get(n.nativeDraftKey(path)).candidate={...n.nativeDrafts.get(n.nativeDraftKey(path)).candidate,revision:99};
 let sent=false;n.runCommand=async()=>{sent=true;};await n.confirmSave(context,{type:'confirm'});assert.equal(sent,false);
 """)


def test_native_drafts_are_isolated_by_direction_and_capture_refuses_mismatch():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';const path='homeassistant/a.yaml';
 const show=intent=>{n.result={ticket:intent,intent,patches:[{path,kind:'modified'}]};n.selectedFiles.add(path);n.fileDetails.set(path,{snapshot:{path,identity:intent}});};
 show('save');const saveKey=n.nativeDraftKey(path);n.nativeDrafts.set(saveKey,{session:{direction:'ha-to-git'},candidate:{path,identity:'save',revision:1,result:'save: cached'}});
 show('apply');const applyKey=n.nativeDraftKey(path);assert.notEqual(saveKey,applyKey);
 n.nativeDrafts.set(applyKey,{session:{direction:'git-to-ha'},candidate:{path,identity:'apply',revision:2,result:'apply: cached'}});
 assert.equal(n.captureCandidates()[0].result,'apply: cached');
 show('save');assert.equal(n.captureCandidates()[0].result,'save: cached');
 show('apply');assert.equal(n.captureCandidates()[0].result,'apply: cached');
 n.nativeDrafts.set(applyKey,n.nativeDrafts.get(saveKey));assert.throws(()=>n.captureCandidates(),/direction/);
 """)


def test_native_cached_dirty_result_retains_navigation_warning():
    _diff_row_js("""
 const n=new HaOpsNativePreview();let prevented=0;
 const event=()=>({preventDefault(){prevented++;}});
 n.warnNativeUnload(event());assert.equal(prevented,0);
 n.nativeDrafts.set('closed',{session:{dirty:true}});n.warnNativeUnload(event());assert.equal(prevented,1);
 n.nativeDrafts.clear();n.renderRoot={querySelectorAll:()=>[{session:{dirty:true}}]};n.warnNativeUnload(event());assert.equal(prevented,2);
 n.renderRoot={querySelectorAll:()=>[]};n.nativeDrafts.set('processed',{session:{dirty:false}});n.warnNativeUnload(event());assert.equal(prevented,2);
 """)


def test_cached_result_never_silently_downgrades_to_whole_file():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';const path='homeassistant/a.yaml';
 for(const kind of ['modified','deleted','metadata']){
   n.result={ticket:'one',intent:'save',patches:[{path,kind}]};n.selectedFiles.add(path);
   n.fileDetails.set(path,{file:validFile(path),cm6Reason:'Full text is now unavailable'});
   n.nativeDrafts.set(n.nativeDraftKey(path),{session:{dirty:true,direction:'ha-to-git'},candidate:{path,identity:'old',revision:3,result:'manual: keep'}});
   assert.throws(()=>n.captureCandidates(),/cannot use whole-file fallback/);
   n.nativeDrafts.clear();assert.deepEqual(n.captureCandidates(),[]);
 }
 """)


def test_per_file_reload_updates_only_current_parent_detail_authority():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';const path='homeassistant/a.yaml',other='homeassistant/b.yaml';
 n.result={ticket:'one',intent:'save',patches:[{path},{path:other}]};n.selectedFiles.add(path);n.selectedFiles.add(other);
 const a={snapshot:{path,identity:'old'}},b={snapshot:{path:other,identity:'untouched'}};n.fileDetails.set(path,a);n.fileDetails.set(other,b);
 const fresh={path,ticket:'one',direction:'save',identity:'fresh'};
 n.nativeSnapshotLoaded(path,fresh);assert.equal(n.fileDetails.get(path).snapshot,fresh);assert.equal(n.fileDetails.get(other),b);assert.equal(n.selectedFiles.size,2);
 n.nativeSnapshotLoaded(path,{...fresh,ticket:'old'});assert.equal(n.fileDetails.get(path).snapshot,fresh);
 n.nativeSnapshotLoaded(path,{...fresh,direction:'apply'});assert.equal(n.fileDetails.get(path).snapshot,fresh);
 """)


def test_unchecked_inspection_and_owned_include_selection_do_not_recreate_views():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';const path='homeassistant/a.yaml';
 n.result={ticket:'one',intent:'save',patches:[{path,kind:'modified'}]};
 const session={snapshot:{path,identity:'native',ticket:'one'},direction:'ha-to-git',revision:1,dirty:true};
 const actor={snapshot:session.snapshot,session,isConnected:true};n.renderRoot={querySelectorAll:()=>[actor]};
 n.openFiles.add(path);n.fileDetails.set(path,{snapshot:session.snapshot});
 const signal=intent=>({target:actor,detail:{actor,session,revision:session.revision,path,identity:'native',direction:'ha-to-git',intent}});
 n.nativeCandidateChanged();assert.equal(n.selectedFiles.size,0);
 n.nativeResultMutated(path,signal('include'));assert(n.selectedFiles.has(path));
 n.toggleFile(path,false);assert(n.openFiles.has(path));assert.equal(n.nativeEditor(path),actor);
 session.revision++;n.nativeResultMutated(path,signal('change'));assert.equal(n.selectedFiles.size,0);
 session.revision++;n.nativeCandidateChanged();n.nativeResultMutated(path,signal('include-all'));assert(n.selectedFiles.has(path));
 session.revision++;n.nativeResultMutated(path,signal('change'));assert(n.selectedFiles.has(path)); // manual residue
 session.revision++;session.dirty=false;n.nativeResultMutated(path,signal('change'));assert.equal(n.selectedFiles.size,0);
 const stale=signal('include');stale.detail.revision--;n.nativeResultMutated(path,stale);assert.equal(n.selectedFiles.size,0);
 session.revision++;session.dirty=true;const foreign=signal('include');foreign.target={};n.nativeResultMutated(path,foreign);assert.equal(n.selectedFiles.size,0);
 n.nativeResultMutated(path,signal('include'));assert(n.selectedFiles.has(path));
 """)


def test_unchecked_open_read_survives_uncheck_but_closed_read_cannot_replace_new_file():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';const a='homeassistant/a.yaml',b='homeassistant/b.yaml';
 n.result={ticket:'one',intent:'save',patches:[{path:a,kind:'modified'},{path:b,kind:'modified'}]};
 let finish;fetch=async()=>new Promise(resolve=>finish=resolve);
 n.expandFile(a,true);await Promise.resolve();n.toggleFile(a,false);assert(n.openFiles.has(a));
 finish(jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(a)}));await n.detailQueue;assert.equal(n.fileDetails.get(a).file.path,a);assert.equal(n.selectedFiles.size,0);
 n.expandFile(a,false);n.expandFile(a,true);await Promise.resolve();const late=finish;
 n.expandFile(b,true);late(jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(a)}));
 await new Promise(resolve=>setImmediate(resolve));assert(n.openFiles.has(b));assert(!n.openFiles.has(a));assert(!n.fileDetails.has(a));
 finish(jsonResponse({ok:true,ticket:'one',intent:'save',file:validFile(b)}));await n.detailQueue;
 assert.equal(n.fileDetails.get(b).file.path,b);assert.equal(n.selectedFiles.size,0);
 """)


def test_storage_rollback_receipt_retains_separately_confirmed_start_continuation():
    _rollback_js("""
 const frame=snapshot('terminal');
 frame.state.command_records[owner].status='failed_unknown';
 frame.state.command_records[owner].result={ok:false,message:'Original Start failed'};
 frame.state.command_records[request].generation=1;
 frame.state.command_records[request].result={ok:true,message:'Whole storage restored; Core remains stopped',rolled_back:true};
 frame.state.active_operation={command:'native_apply',command_id:owner,phase:'recovery_required',evidence:{kind:'redacted'}};
 frame.view.native.apply_operation={operation_id:owner,phase:'recovery_required',write_phase:'storage_rolled_back',storage_rollback_receipt:{core:'stopped',seal:'a'.repeat(64),entries:2,bytes:64},storage_rollback_command_id:request,storage_rollback_generation:1};
 const receipt=nativeRollbackReceipt(frame.state,frame.view.native,{id:request,ownerId:owner});
 assert.equal(receipt.kind,'completed');assert(receipt.settled);
 frame.state.command_records[request].status='running';frame.state.command_records[request].result=null;
 assert.equal(nativeRollbackReceipt(frame.state,frame.view.native,{id:request,ownerId:owner}).kind,'completed');
 frame.state.command_records[request].status='terminal';frame.state.command_records[request].result={ok:false,message:'Interrupted owned recovery request'};
 assert.equal(nativeRollbackReceipt(frame.state,frame.view.native,{id:request,ownerId:owner}).kind,'completed');
 frame.state.command_records[request].result={ok:true,message:'Native operation complete',rolled_back:true};
 for(const tamper of [s=>s.view.native.apply_operation.storage_rollback_command_id=other,s=>delete s.view.native.apply_operation.storage_rollback_receipt,s=>s.view.native.apply_operation.write_phase='storage_recovery_start_intent',s=>s.view.native.apply_operation.storage_rollback_generation=2]){
  const changed=structuredClone(frame);tamper(changed);assert.equal(nativeRollbackReceipt(changed.state,changed.view.native,{id:request,ownerId:owner}).kind,'unknown');
 }
 """)


def test_storage_recovery_summary_owns_generic_warning_and_preserves_unknown():
    _rollback_js("""
 const app=application(),panel=new HaOpsNativePreview();
 app.state.active_operation={command:'native_apply',command_id:owner,phase:'recovery_required'};
 app.view.native.apply_operation={operation_id:owner,storage:true,phase:'recovery_required',write_phase:'storage_rolled_back',storage_rollback_receipt:{core:'stopped'}};
 assert.equal(app.nativeStorageRecoveryOwnsPanel(),true);
 assert.match(panel.storageRecoveryMessage(app.view.native.apply_operation),/completed.*separate Start Core/);
 assert(!panel.storageRecoveryMessage(app.view.native.apply_operation).includes('recovery_required'));
 app.view.native.apply_operation={operation_id:owner,storage:true,phase:'recovery_required',storage_lifecycle:{start:{outcome:'unknown'}}};
 assert.equal(app.nativeStorageRecoveryOwnsPanel(),true);
 assert.match(panel.storageRecoveryMessage(app.view.native.apply_operation),/unconfirmed.*fenced/);
 app.view.native.apply_operation.operation_id=other;assert.equal(app.nativeStorageRecoveryOwnsPanel(),false);
 assert.equal(panel.storageAttemptText({outcome:'returned_error'}),'request returned an error');
 """)


def test_storage_manual_confirmation_uses_existing_leave_adapter_and_fresh_consent():
    _rollback_js("""
 const panel=new HaOpsNativePreview();panel.connection='http';panel.config={apply_operation:{operation_id:owner,available:true,storage:true,write_phase:'storage_awaiting_confirmation',generation:1,storage_user_check:{start_sequence:2,confirmation_id:'ready1'},recovery_status:{confirmation_available:true}}};
 let sent=[];panel.runCommand=async(command,payload)=>{sent.push({command,payload});return {ok:true,native_result:{message:'Changes confirmed'}};};
 assert.match(panel.storageRecoveryMessage(panel.config.apply_operation),/Check your changes.*Confirm Changes/);
 panel.openStorageConfirmation();
 await panel.resolveApply('native_leave_apply',false);assert.equal(sent.length,0);
 await panel.resolveApply('native_leave_apply',true);assert.deepEqual(sent,[{command:'native_leave_apply',payload:{operation_id:owner,confirmation_id:'ready1',confirmed:true}}]);
 panel.config.apply_operation.recovery_status.confirmation_available=false;
 await panel.resolveApply('native_leave_apply',true);assert.equal(sent.length,1);
 """)
    source=SOURCE.read_text()
    assert 'data-testid="storage-user-check"' in source and 'background:#ffedd5' in source
    assert '<vaadin-button theme="warning" class="storage-confirm" data-testid="native-confirm-storage-changes"' in source


def test_storage_manual_dialog_context_expires_for_new_ready_identity_generation_and_reload():
    _rollback_js("""
 const panel=new HaOpsNativePreview();panel.connection='http';panel.config={apply_operation:{operation_id:owner,generation:1,available:true,storage:true,write_phase:'storage_awaiting_confirmation',storage_user_check:{confirmation_id:'ready1'},recovery_status:{confirmation_available:true}}};
 let sent=[];panel.runCommand=async(...args)=>{sent.push(args);return {ok:true};};
 panel.openStorageConfirmation();assert.equal(panel.recoveryConfirm,'native_leave_apply');
 const old=structuredClone(panel.config);panel.config.apply_operation.storage_user_check.confirmation_id='ready2';
 panel.updated(new Map([['config',old]]));assert.equal(panel.recoveryConfirm,null);assert.equal(panel.storageConfirmation,null);
 await panel.resolveApply('native_leave_apply',true);assert.equal(sent.length,0);
 panel.openStorageConfirmation();const previous=structuredClone(panel.config);panel.config.apply_operation.generation=2;
 panel.updated(new Map([['config',previous]]));assert.equal(panel.recoveryConfirm,null);assert.equal(panel.storageConfirmation,null);
 const reload=new HaOpsNativePreview();reload.connection='http';reload.config=panel.config;reload.runCommand=panel.runCommand;
 await reload.resolveApply('native_leave_apply',true);assert.equal(sent.length,0);
 """)


def test_storage_lifecycle_dialog_binds_generation_attempt_receipt_and_requires_fresh_open():
    _rollback_js("""
 for(const command of ['native_stop_storage_core','native_start_storage_core']){
  const action=command==='native_stop_storage_core'?'stop':'start',flag=action+'_available',key=action+'_identity';
  const panel=new HaOpsNativePreview();panel.connection='http';panel.config={apply_operation:{operation_id:owner,generation:1,available:true,storage:true,recovery_status:{[flag]:true,[key]:'a'.repeat(64)}}};
  let sent=[];panel.runCommand=async(command,payload)=>{sent.push({command,payload});return {ok:true};};
  panel.openStorageLifecycleConfirmation(command);assert.equal(panel.recoveryConfirm,command);
  const old=structuredClone(panel.config);panel.config.apply_operation.generation=2;
  panel.updated(new Map([['config',old]]));assert.equal(panel.recoveryConfirm,null);assert.equal(panel.storageLifecycleConfirmation,null);
  await panel.resolveApply(command,true);assert.equal(sent.length,0);
  panel.openStorageLifecycleConfirmation(command);const prior=structuredClone(panel.config);panel.config.apply_operation.recovery_status[key]='b'.repeat(64);
  panel.updated(new Map([['config',prior]]));assert.equal(panel.recoveryConfirm,null);
  await panel.resolveApply(command,true);assert.equal(sent.length,0);
  panel.openStorageLifecycleConfirmation(command);await panel.resolveApply(command,true);
  assert.deepEqual(sent,[{command,payload:{operation_id:owner,lifecycle_identity:'b'.repeat(64),confirmed:true}}]);
 }
 """)


def test_storage_history_exact_review_names_raw_restore_and_historical_parent_metadata():
    source=SOURCE.read_text();component=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script="""const assert=require('node:assert/strict');class LitElement{};const css=()=>'',nothing='';
const html=(parts,...values)=>parts.reduce((out,part,i)=>out+part+(i<values.length?String(values[i]??''):''),'');
"""+component+"""\nconst n=new HaOpsNativePreview();n.config={};n.applyReview={write_policy:'restore',storage:true,service_policy:{restart:true},target_commit:'a'.repeat(40),source:'b'.repeat(40),message:'Exact historical state',attributes:[],parent_changes:[],backup_status:'fresh'};
const view=n.applyTemplate(false,false);assert(view.includes('restore exact historical bytes and attributes'));assert(view.includes('Approve required historical parent attributes'));assert(view.includes('Confirm exact Restore'));assert(view.includes('a'.repeat(40)));assert(!view.includes('apply the exact reviewed .storage patch'));
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True);assert result.returncode==0,result.stderr


def test_new_file_icons_remain_pinned_and_existence_only_review_is_fenced():
    _diff_row_js("""
 const n=new HaOpsNativePreview();n.connection='http';
 const path='homeassistant/.vscode/settings.json';n.result={ticket:'one',intent:'save',patches:[{path,kind:'added'}]};
 let exists=false;const session={direction:'ha-to-git',dirty:false};
 const editor={snapshot:{path},session,captureCandidate:()=>({path,identity:'native',revision:1,result:'',result_exists:exists})};
 n.fileDetails.set(path,{snapshot:{path,identity:'native'}});n.renderRoot={querySelectorAll:()=>[editor]};n.selectedFiles.add(path);
 const before=n.candidateSelectionIdentity();exists=true;assert.notEqual(n.candidateSelectionIdentity(),before);
 const shown=allTemplates(fileRow(n,path));assert(shown.some(t=>t.values.includes('new-file')));assert(shown.some(t=>t.values.includes('star')));assert(shown.some(t=>t.strings.join('').includes('New file')));
 n.toggleFile(path,false);session.dirty=true;
 const event=intent=>({target:editor,detail:{actor:editor,session,revision:session.revision,intent,path,identity:session.snapshot?.identity,direction:session.direction}});
 session.revision=2;session.snapshot={path,identity:'native',ticket:'one'};
 n.nativeResultMutated(path,event('change'));assert(!n.selectedFiles.has(path));
 session.revision++;n.nativeResultMutated(path,event('include-all'));assert(n.selectedFiles.has(path));
 assert(allTemplates(fileRow(n,path)).some(t=>t.values.includes('new-file')));
 n.result.patches=[{path,kind:'modified'}];assert(allTemplates(fileRow(n,path)).some(t=>t.values.includes('edit-file')));
 """)


def test_preview_logging_replaces_plain_entries_without_growing_or_losing_apply_warnings():
    source = SOURCE.read_text()
    log = source[source.index('class HaOpsLog extends'):source.index('customElements.define("ha-ops-log"')]
    script = """
const assert = require('node:assert/strict');class LitElement {}
const css = () => '', html = () => '', nothing = null;
""" + log + """
const page = new HaOpsLog();page.writeWarnings=[];
page.lines=['Previous operation'];page.willUpdate();
page.writeWarnings=[{operation_id:'owned-apply',at:'2026-12-29T10:00:00Z',active:true}];
page.journal=[{at:'2026-12-29T10:00:01Z',phase:'backup_ready'}];
page.operation={operation_id:'owned-apply'};
page.previewLog=true;
for(let run=0;run<100;run++){
  const lines=[`Preview id=${run} started.`,'Validating source and scope.','Comparing files.','Preview complete.'];
  for(let stage=1;stage<=4;stage++){
    page.lineContext=JSON.stringify(['native_preview',`${run}-${stage}`]);
    page.lines=lines.slice(0,stage);page.willUpdate();page.willUpdate();
    assert.deepEqual(page.logEntries.filter(row=>row.plain).map(row=>row.text),page.lines);
    assert.equal(page.logEntries.length,stage+2);
    assert.equal(page.seenEntries.size,stage+2);
  }
}
assert.equal(page.logEntries.filter(row=>row.warning).length,1);
page.previewLog=false;page.lines=['Next operation'];page.willUpdate();
assert.deepEqual(page.logEntries.filter(row=>row.plain).map(row=>row.text),['Next operation']);
assert.equal(page.seenEntries.size,3);
"""
    result = subprocess.run(['node', '--input-type=commonjs', '-'], input=script, capture_output=True, text=True, timeout=5)
    assert result.returncode == 0, result.stderr
    assert ".previewLog=${this.state.last_action === 'native_preview'}" in source


def test_history_ui_quarantine_keeps_changes_and_pending_recovery_without_effects():
    source=SOURCE.read_text()
    preview=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    app=source[source.index('class HaOpsApp extends'):source.index('// Defer normal App startup')]
    script="""
const assert=require('node:assert/strict');class LitElement {requestUpdate(){}};
const css=()=>'',nothing=null,TEXT={},TEXT_KEYS={};let fixtureFilePreview=false;
const text=value=>Array.isArray(value)?value.map(text).join(''):value==null||typeof value==='function'?'':String(value);
const html=(parts,...values)=>parts.reduce((out,part,i)=>out+part+text(values[i]),'');
const t=key=>key,window={haOpsDirect:false};
"""+preview+app+"""
const hidden=new HaOpsNativePreview();hidden.mode='history';hidden.connection='http';
hidden.history={commits:[{commit:'a'.repeat(40)}]};hidden.historyDiff={patch:'private historical text',paths:['homeassistant/a.yaml']};
hidden.historySelected=new Set(['homeassistant/a.yaml']);hidden.applyReview={write_policy:'restore',patch:'private review'};hidden.error='old error';
hidden.historyTemplate=()=>{throw Error('History must not render');};hidden.applyTemplate=()=>{throw Error('History must not expose Restore');};
assert.equal(hidden.render(),nothing);
for(const direct of [false,true]){
 window.haOpsDirect=direct;
 const frame=Object.create(HaOpsApp.prototype);Object.assign(frame,{directMode:direct,view:{native:{prepared:true,confirmed:true}},state:{},connection:'http',mutationBlocked:()=>false,isRunning:()=>false,actionButton:()=>nothing,previewTemplate:()=>nothing,renderGitAccess:()=>nothing,nativeStorageRecoveryOwnsPanel:()=>false});
 const rendered=frame.render();assert(rendered.includes('mode="changes"'));assert(rendered.includes('data-testid="change-list"'));
 assert(!rendered.includes('mode="history"'));assert(!rendered.includes('data-testid="git-history"'));assert(!rendered.includes('Git History'));assert(!rendered.includes('Restore Preview'));
 if(!direct)assert(rendered.includes('mode="structure"'));
 for(const kind of ['restore','apply','save']){
  const panel=new HaOpsNativePreview();panel.mode='changes';panel.connection='http';panel.result=null;panel.runCommand=()=>{throw Error('Rendering must not issue recovery');};
  const operation={operation_id:'owned',phase:'recovery_required',available:true,write_policy:kind,inspect_available:true};
  panel.config=kind==='save'?{save_operation:operation}:{apply_operation:operation};let shown;
  panel.toggleAttribute=(name,value)=>{if(name==='shown')shown=value;};panel.updated(new Map([['config',null]]));assert.equal(shown,true);
  const view=panel.render();assert(view.includes('Changes'));
  if(kind==='save')assert(view.includes('Inspect Save'));
  else {assert(view.includes('data-testid="native-recovery-summary"'));assert(view.includes('data-testid="native-rollback-apply"'));assert(view.includes(kind==='restore'?'Native exact Restore':'Native Apply'));}
 }
}
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=8)
    assert result.returncode==0,result.stderr


def test_encryption_ux_async_fences_cleanup_help_and_noop():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();n.connection='http';n.blocked=false;n.dispatchEvent=()=>{};
 n.renderRoot={querySelectorAll:()=>[]};n.encryptionForm=true;
 let timers=[];const realSet=setTimeout,realClear=clearTimeout;
 global.setTimeout=(fn,ms)=>{const entry={fn,ms};timers.push(entry);return entry;};global.clearTimeout=entry=>{if(entry)entry.cancelled=true;};
 n.editEncryptionInput('first');assert.equal(timers.at(-1).ms,400);
 n.editEncryptionInput('second');assert(timers.at(-2).cancelled);
 let finish;global.fetch=()=>new Promise(resolve=>finish=resolve);
 const running=n.queueKeyValidation();assert.equal(n.encryptionValidation.state,'loading');assert(n.encryptionOwner);
 n.editEncryptionInput('third');finish(jsonResponse({ok:true,valid:true,can_select:true,key_id:'old'}));await running;
 assert.notEqual(n.encryptionValidation?.key_id,'old');
 // The newest input is queued only after the previous bounded request releases ownership.
 assert.equal(n.encryptionOwner,null);const queued=timers.at(-1);assert(queued.ms<=400 && queued.ms>=0);queued.fn();const newerOwner=n.encryptionOwner;assert(newerOwner);
 n.clearEncryptionInput();finish(jsonResponse({ok:true,valid:true,can_select:true,key_id:'late'}));await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(n.encryptionImport,'');assert.equal(n.encryptionValidation,null);assert.equal(n.encryptionOwner,null);
 n.encryptionForm=true;n.editEncryptionInput('typed');const epoch=n.encryptionInputEpoch;
 let read;const file={size:12,text:()=>new Promise(resolve=>read=resolve)},target={files:[file],value:'chosen'};
 const reading=n.readEncryptionFile({target});n.editEncryptionInput('newer paste');read('obsolete file');await reading;assert.equal(n.encryptionImport,'newer paste');assert.equal(target.value,'');
 n.encryptionForm=true;let fetches=[];global.fetch=async url=>{fetches.push(String(url));return new Response('Lazy Section Documentation');};
 assert.equal(n.encryptionHelpText,'');assert.equal(fetches.length,0);await n.toggleEncryptionHelp();assert.equal(fetches.length,1);assert.equal(n.encryptionHelpText,'Lazy Section Documentation');await n.toggleEncryptionHelp();assert.equal(n.encryptionHelpText,'');
 n.clearEncryptionInput();n.encryptionStatus={keys:{}};n.encryptionLoad='empty';n.pending=false;
 n.nativeDrafts.set('ordinary',{session:{document:'retain'}});n.refreshTree=()=>{throw Error('noop must not refresh tree');};
 global.fetch=async url=>jsonResponse(String(url).endsWith('/active')?{ok:true,selection_changed:false}:{ok:true,active:'a',keys:{a:'age1pq1synthetic'}});
 await n.encryptionAction('active',{key_id:'a'});assert(n.nativeDrafts.has('ordinary'));assert.equal(n.encryptionStatus.active,'a');
 // Timeout covers response-body reads as well as a fetch that never resolves.
 global.fetch=async()=>({json:()=>new Promise(()=>{})});const timeout=n.encryptionAction('status');const timeoutTimer=timers.at(-1);assert.equal(timeoutTimer.ms,40000);timeoutTimer.fn();await timeout;
 assert.equal(n.encryptionOwner,null);assert.equal(n.encryptionLoad,'error');
 // Closing a decrypted editor removes the plaintext rather than suspending it into a draft.
 const path='homeassistant/private.yaml';n.encryptedPaths.add(path);let removed=false;
 n.nativeEditor=()=>({remove:()=>removed=true,suspend:()=>{throw Error('plaintext must never suspend');}});n.fileDetails.set(path,{snapshot:{private:'plaintext'}});n.nativeDrafts.set(JSON.stringify(['save',path]),{private:'plaintext'});
 n.cancelFile(path);assert(removed);assert(!n.fileDetails.has(path));assert(!n.nativeDrafts.has(JSON.stringify(['save',path])));assert(n.nativeDrafts.has('ordinary'));
 global.setTimeout=realSet;global.clearTimeout=realClear;
 """)


def test_encryption_auto_status_auth_error_is_stable_and_retry_is_explicit():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.blocked=false;
 n.renderRoot={querySelectorAll:()=>[]};n.dispatchEvent=()=>{};n.loadBranch=()=>{};
 let calls=0;const listeners=new Map();global.addEventListener=(name,handler)=>listeners.set(name,handler);global.dispatchEvent=event=>listeners.get(event.type)?.(event);n.connectedCallback();clearInterval(n.recoveryTimer);n.sourcePreparation='ready';n.sourcePreparedSource='fixed';n.config={source:'fixed',source_ready:true};
 global.fetch=async()=>{calls++;return jsonResponse({ok:false,message:'admin unavailable'},403);};
 n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
 assert.equal(calls,1);assert.equal(n.encryptionLoad,'error');assert.equal(n.encryptionOwner,null);
 n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,1);
 global.fetch=async()=>{calls++;return jsonResponse({ok:true,active:null,keys:{}});};
 await n.encryptionAction('status');assert.equal(calls,2);assert.equal(n.encryptionLoad,'empty');
 const values=[];n.renderRoot={querySelectorAll:()=>[{set value(v){values.push(v);}}]};n.encryptionForm=true;n.editEncryptionInput('private');n.clearEncryptionInput();assert.deepEqual(values,['']);assert.equal(n.encryptionImport,'');assert.equal(n.encryptionPaste,'');
 n.encryptionForm=true;await n.readEncryptionFile({target:{files:[{size:20,name:'key.txt',text:async()=> 'file-private'}],value:'selected'}});assert.equal(n.encryptionImport,'file-private');assert.equal(n.encryptionPaste,'');assert.equal(n.encryptionFileName,'key.txt');n.clearEncryptionInput();
 """)


def test_encryption_templates_full_ids_conditional_column_and_lazy_help():
    _diff_row_js(r"""
 global.columnBodyRenderer=()=>null;
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.sourcePreparation='ready';n.sourcePreparedSource='s';n.config={source:'s',source_ready:true};n.visibleTreeRows=()=>[];n.copyStatusTemplate=()=>null;
 const id='a'.repeat(64);n.encryptionStatus={active:id,keys:{[id]:'age1pq1'+'q'.repeat(100)}};n.encryptionLoad='loaded';
 const text=value=>allTemplates(value).map(t=>t.strings.join(' ')+t.values.filter(v=>typeof v==='string').join(' ')).join(' ');
 let template=n.encryptionTemplate(false),rendered=text(template);
 assert(rendered.includes(id));assert(rendered.includes('Selected Encryption Key'));assert(!rendered.includes('Historical decryption key'));assert(!rendered.includes('Load encryption keys'));assert(!rendered.includes('>Lock<'));
 assert(!rendered.includes('Lazy Documentation Canary'));assert.equal(n.encryptionHelpState,'idle');
 n.encryptionHelpOpen=true;n.encryptionHelpState='loading';assert(text(n.encryptionTemplate(false)).includes('Loading Help'));
 n.encryptionHelpState='error';assert(text(n.encryptionTemplate(false)).includes('Retry Help'));
 n.encryptionHelpState='loaded';n.encryptionHelpText='Lazy Documentation Canary';assert(text(n.encryptionTemplate(false)).includes('Lazy Documentation Canary'));
 n.encryptionHelpOpen=false;assert(!text(n.encryptionTemplate(false)).includes('Lazy Documentation Canary'));
 assert(text(n.structureTemplate(false)).includes('header="Encrypt"'));n.directMode=true;assert(!text(n.structureTemplate(false)).includes('header="Encrypt"'));
 n.directMode=false;n.connection='disconnected';assert(!text(n.structureTemplate(false)).includes('header="Encrypt"'));
 """)


def test_encryption_late_status_help_export_and_binary_file_fences():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();n.connection='http';n.blocked=false;n.dispatchEvent=()=>{};n.renderRoot={querySelectorAll:()=>[]};
 let finish;global.fetch=()=>new Promise(resolve=>finish=resolve);
 const status=n.encryptionAction('status');n.resetEncryptionContext();finish(jsonResponse({ok:true,active:'stale',keys:{stale:'age1pq1synthetic'}}));await status;assert.equal(n.encryptionStatus,null);assert.equal(n.encryptionOwner,null);
 const help=n.toggleEncryptionHelp();await n.toggleEncryptionHelp();finish(new Response('obsolete help'));await help;assert.equal(n.encryptionHelpOpen,false);assert.equal(n.encryptionHelpText,'');
 let downloads=0;global.document={createElement:()=>{downloads++;return{click(){}};}};
 const exporting=n.encryptionAction('export',{key_id:'a'},true);n.resetEncryptionContext();finish(new Response('synthetic-private-export'));await exporting;assert.equal(downloads,0);
 n.encryptionForm=true;const bad=new Uint8Array([255]);await n.readEncryptionFile({target:{files:[{size:1,arrayBuffer:async()=>bad.buffer}],value:'selected'}});assert.equal(n.encryptionValidation.message,'Invalid key format');
 let requests=0;global.fetch=async()=>{requests++;throw Error('oversize must not fetch');};n.editEncryptionInput('é'.repeat(32769));await n.queueKeyValidation();assert.equal(n.encryptionValidation.message,'Invalid key format');assert.equal(requests,0);await n.readEncryptionFile({target:{files:[{size:65537}],value:'selected'}});assert.equal(n.encryptionValidation.message,'Invalid key format');assert.equal(requests,0);
 const bom=new Uint8Array([239,187,191,65]);await n.readEncryptionFile({target:{files:[{size:4,name:'bom.txt',arrayBuffer:async()=>bom.buffer}],value:'selected'}});assert.equal(n.encryptionImport,'\ufeffA');assert.equal(n.encryptionPaste,'');n.clearEncryptionInput();
 """)


def test_encryption_auth_refusal_precedes_input_freshness_and_body_parsing():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 function make(){const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,mode:'structure',dispatchEvent:()=>{},renderRoot:{querySelectorAll:()=>[]}});const listeners=new Map();let locks=0;global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=e=>{if(e.type==='ha-ops-encryption-lock')locks++;listeners.get(e.type)?.(e);};n.connectedCallback();clearInterval(n.recoveryTimer);n.encryptionLoad='loaded';n.encryptionStatus={active:'old',keys:{old:'age1pq1synthetic'}};n.encryptionForm=true;n.encryptionImport='synthetic-private';n.encryptionPaste=n.encryptionImport;n.result={patches:[{path:'homeassistant/private.yaml',encrypted:true}]};n.locks=()=>locks;return n;}
 for(const boundary of ['edited-validation','non-json-status','followup','export']){
  const n=make();let finish,calls=0;
  if(boundary==='edited-validation'){
   global.fetch=()=>new Promise(resolve=>finish=resolve);const running=n.queueKeyValidation();n.editEncryptionInput('newer-private');finish(jsonResponse({ok:false},403));await running;
  }else if(boundary==='followup'){
   global.fetch=async()=>++calls===1?jsonResponse({ok:true,selection_changed:false}):new Response('Forbidden',{status:403});await n.encryptionAction('active',{key_id:'a'});
  }else{global.fetch=async()=>new Response('Forbidden',{status:403});await n.encryptionAction(boundary==='export'?'export':'status',boundary==='export'?{key_id:'a'}:undefined,boundary==='export');}
  assert.equal(n.locks(),1,boundary);assert.equal(n.encryptionImport,'',boundary);assert.equal(n.encryptionPaste,'',boundary);assert.equal(n.encryptionForm,false,boundary);assert.equal(n.result,null,boundary);assert.equal(n.encryptionLoad,'error',boundary);assert.equal(n.encryptionOwner,null,boundary);assert.equal(n.encryptionValidation,null,boundary);
 }
 const n=make();let finish;global.fetch=()=>new Promise(resolve=>finish=resolve);const old=n.encryptionAction('status');n.resetEncryptionContext();n.encryptionForm=true;n.editEncryptionInput('new-context-private');finish(new Response('Forbidden',{status:403}));await old;await new Promise(resolve=>setImmediate(resolve));assert.equal(n.locks(),0);assert.equal(n.encryptionImport,'new-context-private');n.clearEncryptionInput();
 """)


def test_completed_import_reconciles_selection_after_close_or_edit():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 for(const boundary of ['close','edit']){
  const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,mode:'structure',config:{source:'fixed'},dispatchEvent:()=>{},renderRoot:{querySelectorAll:()=>[]}});const listeners=new Map();global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=e=>listeners.get(e.type)?.(e);n.connectedCallback();clearInterval(n.recoveryTimer);
  n.encryptionLoad='loaded';n.encryptionStatus={active:'old',keys:{old:'age1pq1synthetic'}};n.encryptionForm=true;n.editEncryptionInput('key-to-import');n.encryptionValidation={state:'valid',can_select:true};n.result={patches:[{path:'homeassistant/private.yaml',encrypted:true}]};n.nativeDrafts.set('ordinary',{session:{document:'keep'}});let finish,calls=0,refreshes=0;n.refreshTree=async()=>refreshes++;
  const directory={path:'homeassistant',kind:'directory'},file={path:'homeassistant/private.yaml',kind:'file',encrypted:true,intended_encrypt:true,encryption_pending:false};
  n.treeBranches=new Map([['',{items:[directory],pages:1,size:1}],['homeassistant',{items:[file],pages:1,size:1}]]);n.treeExpanded=new Set(['homeassistant']);n.treeExtents.set('homeassistant',1);n.treeInventory={complete:true};
  const topology=n.treeBranches,expanded=n.treeExpanded,extents=n.treeExtents,inventory=n.treeInventory,paths=n.visibleTreeRows().map(row=>row.path);
  const files=[{path:file.path,encrypted:true,intended_encrypt:true,encryption_pending:true,decrypted:false},{path:'homeassistant/collapsed.yaml',encrypted:true,intended_encrypt:true,encryption_pending:false}];
  global.fetch=()=>++calls===1?new Promise(resolve=>finish=resolve):Promise.resolve(jsonResponse({ok:true,source:'fixed',policy_complete:true,files,active:'new',keys:{old:'age1pq1synthetic',new:'age1pq1synthetic'}}));
  const importing=n.encryptionAction('import',{identity:n.encryptionImport,active:true});assert.equal(n.treeBranches,topology);assert.deepEqual(n.visibleTreeRows().map(row=>row.path),paths);if(boundary==='close')n.clearEncryptionInput();else n.editEncryptionInput('newer-private');finish(jsonResponse({ok:true,selection_changed:true,key_id:'new',stored:true}));await importing;
  assert.equal(n.encryptionStatus.active,'new');assert.equal(n.result,null);assert.equal(refreshes,0);assert.equal(calls,2);assert.equal(n.encryptionOwner,null);assert(n.nativeDrafts.has('ordinary'));
  assert.deepEqual(n.visibleTreeRows().map(row=>row.path),paths);assert.equal(n.treeExpanded,expanded);assert.equal(n.treeExtents,extents);assert.equal(n.treeInventory,inventory);assert.equal(n.treeBranches.get('').items[0],directory);assert.equal(n.treeBranches.get('homeassistant').items[0].encryption_pending,true);assert.equal(n.treeBranches.get('homeassistant').items[0].decrypted,false);assert.deepEqual(n.encryptionStatus.files,files);
  assert.equal(n.encryptionForm,boundary==='edit');assert.equal(n.encryptionImport,boundary==='edit'?'newer-private':'');n.clearEncryptionInput();
 }
 """)


def test_initial_tree_and_key_status_serialize_actual_queued_methods():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.blocked=false;n.dispatchEvent=()=>{};n.renderRoot={querySelectorAll:()=>[]};let order=[],finish;
 n.readNativeJson=async()=>{order.push('tree');return{path:'',page:0,page_size:50,size:0,items:[]};};global.fetch=()=>{order.push('status-start');return new Promise(resolve=>finish=resolve);};
 const loading=n.encryptionAction('status'),tree=n.loadBranch('');await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(order,['status-start']);finish(jsonResponse({ok:true,active:null,keys:{}}));await loading;await tree;assert.deepEqual(order,['status-start','tree']);assert.equal(n.treeBranches.get('').error,null);
 n.resetTreeReads();n.treeBranches=new Map();order=[];const firstTree=n.loadBranch('');await n.encryptionAction('status');await firstTree;assert.deepEqual(order,['tree']);assert.equal(n.treeBranches.get('').error,null);
 global.fetch=async()=>{order.push('status');return jsonResponse({ok:true,keys:{},active:null});};await n.encryptionAction('status');assert.deepEqual(order,['tree','status']);
 const event={target:{files:[{size:5,text:()=>new Promise(resolve=>finish=resolve)}],value:'chosen'}};const input=event.target;n.encryptionForm=true;const file=n.readEncryptionFile(event);event.target=null;finish('synthetic-file');await file;assert.equal(input.value,'');assert.equal(n.encryptionImport,'synthetic-file');assert.equal(n.encryptionPaste,'');n.clearEncryptionInput();
 """)
    source=SOURCE.read_text()
    assert 'fill:currentColor' in source.split('.encryption-help-icon {',1)[1].split('}',1)[0]


def test_uncertain_key_effect_clears_stale_authority_without_replay():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,mode:'structure',dispatchEvent:()=>{},renderRoot:{querySelectorAll:()=>[]}});const listeners=new Map();global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=e=>listeners.get(e.type)?.(e);n.connectedCallback();clearInterval(n.recoveryTimer);n.result={patches:[{path:'homeassistant/private.yaml',encrypted:true}]};n.encryptionLoad='loaded';n.encryptionStatus={active:'old',keys:{old:'age1pq1synthetic'}};n.encryptionForm=true;n.editEncryptionInput('private');let calls=0;global.fetch=async()=>{calls++;throw Error('response lost');};await n.encryptionAction('import',{identity:n.encryptionImport,active:true});assert.equal(calls,1);assert.equal(n.encryptionLoad,'uncertain');assert.equal(n.encryptionStatus,null);assert.equal(n.result,null);await n.encryptionAction('create',{});assert.equal(calls,1);
 global.fetch=async()=>{calls++;return jsonResponse({ok:true,active:'new',keys:{new:'age1pq1synthetic'}});};await n.encryptionAction('status');assert.equal(calls,2);assert.equal(n.encryptionLoad,'loaded');assert.equal(n.encryptionStatus.active,'new');n.clearEncryptionInput();
 """)


def test_unknown_key_effect_requires_successful_status_after_failed_retries():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,mode:'structure',dispatchEvent:()=>{},renderRoot:{querySelectorAll:()=>[]}});const listeners=new Map();global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=e=>listeners.get(e.type)?.(e);n.connectedCallback();clearInterval(n.recoveryTimer);n.encryptionLoad='loaded';n.encryptionStatus={active:'old',keys:{old:'age1pq1synthetic'}};n.encryptionForm=true;n.editEncryptionInput('private');let posts=0;
 global.fetch=async(url,options={})=>{if(options.method==='POST')posts++;throw Error('response lost');};await n.encryptionAction('import',{identity:n.encryptionImport,active:true});assert.equal(posts,1);
 for(const failure of ['503','network','non-json']){
  global.fetch=async(url,options={})=>{if(options.method==='POST'){posts++;throw Error('must remain fenced');}if(failure==='network')throw Error('status unavailable');return failure==='503'?jsonResponse({ok:false,message:'unavailable'},503):new Response('invalid json');};
  await n.encryptionAction('status');assert.equal(n.encryptionLoad,'error');for(const action of ['create','import','active'])await n.encryptionAction(action,{});assert.equal(posts,1,failure);
  const rendered=n.encryptionTemplate(false);const templates=allTemplates(rendered);const create=templates.find(t=>t.strings.some(part=>part.includes('Create Key')));assert(create.values.includes(true));
 }
 n.resetEncryptionContext();await n.encryptionAction('create',{});assert.equal(posts,1);
 global.fetch=async(url,options={})=>{if(options.method==='POST'){posts++;return jsonResponse({ok:false,message:'Another operation is active or requires recovery'},409);}return jsonResponse({ok:true,active:'new',keys:{new:'age1pq1synthetic'}});};await n.encryptionAction('status');assert.equal(n.encryptionLoad,'loaded');await n.encryptionAction('create',{});assert.equal(posts,2);assert.equal(n.encryptionLoad,'loaded');assert.equal(n.encryptionStatus.active,'new');assert(!n.encryptionNotice.includes('unknown'));n.clearEncryptionInput();
 n.result={patches:[{path:'homeassistant/plain.yaml'}]};const result=n.result,status=n.encryptionStatus;await n.encryptionAction('active',{key_id:'new'});assert.equal(n.result,result);assert.equal(n.encryptionStatus,status);assert.equal(n.encryptionLoad,'loaded');assert(n.encryptionError.includes('Another operation'));
 """)


def test_dirty_encrypted_voluntary_discard_preserves_real_cm6_history_and_selection():
    body=r"""
 const {ProposedSession}=await import(__PROPOSED__);
 const {serialize,undo,redo,undoDepth,redoDepth}=await import(__SESSION__);
 const A='homeassistant/encrypted-A.yaml',B='homeassistant/ordinary-B.yaml';
 const s=new ProposedSession({ok:true,capability:'cm6-fixture-v1',identity:'A1',path:A,case:'universal',H:'value: live\n',G:'value: git\n'},'ha-to-git');
 s.update(s.state.update({changes:{from:s.state.doc.length,insert:'manual: KEEP\n'},userEvent:'input.type'}));
 const n=new HaOpsNativePreview();n.connection='http';n.result={ticket:'one',intent:'save',source:'source',patches:[{path:A,encrypted:true,kind:'modified'},{path:B,kind:'modified'}]};n.config={source:'source',selection:{include:['homeassistant'],exclude:[]},prepared:true,confirmed:true};n.selectedFiles=new Set([A,B]);n.openFiles=new Set([A]);
 let nodes=[],reads=0,removed=0;const actor={snapshot:{path:A,identity:'A1'},session:s,remove(){removed++;nodes=[];},suspend(){throw Error('encrypted plaintext must not be cached');}};nodes=[actor];n.renderRoot={querySelectorAll:()=>nodes};n.fileDetails.set(A,{snapshot:actor.snapshot});n.loadFile=()=>reads++;
 const state=s.state,exact=serialize(state),depth=undoDepth(state),selection=n.selectedFiles,open=n.openFiles,draft=n.draft;
 let waiting=n.expandFile(B,true),context=n.discardConfirmation;assert(context);assert.equal(reads,0);assert.equal(removed,0);assert.equal(n.selectedFiles,selection);assert.equal(n.openFiles,open);assert.equal(n.draft,draft);
 n.cancelDiscardConfirmation(context);assert.equal(await waiting,false);assert.equal(s.state,state);assert.equal(serialize(s.state),exact);assert.equal(undoDepth(s.state),depth);assert.equal(n.selectedFiles,selection);assert.equal(n.openFiles,open);
 const target={get state(){return s.state;},dispatch(tr){s.update(tr);}};assert(undo(target));assert(!serialize(s.state).includes('KEEP'));assert.equal(redoDepth(s.state),1);assert(redo(target));assert.equal(serialize(s.state),exact);
 waiting=n.expandAllFiles(false);context=n.discardConfirmation;assert(context);n.cancelDiscardConfirmation(context);await waiting;assert.equal(n.openFiles,open);assert.equal(n.selectedFiles,selection);assert.equal(removed,0);
 waiting=n.expandFile(B,true);context=n.discardConfirmation;n.confirmDiscardTransition(context);await waiting;assert.equal(reads,1);assert.equal(removed,1);assert(!n.selectedFiles.has(A));assert(n.selectedFiles.has(B));assert(!n.fileDetails.has(A));assert(!n.nativeDrafts.has(n.nativeDraftKey(A)));assert(n.openFiles.has(B));assert(!n.openFiles.has(A));n.confirmDiscardTransition(context);assert.equal(reads,1);
 """
    _diff_row_js(body.replace('__PROPOSED__',json.dumps((SOURCE.parent/'cm6-proposed.js').as_uri())).replace('__SESSION__',json.dumps((SOURCE.parent/'cm6-session.js').as_uri())))


def test_discard_context_stale_edits_security_and_cross_panel_origins():
    body=r"""
 const {ProposedSession}=await import(__PROPOSED__);
 const A='homeassistant/encrypted-A.yaml';
 function fixture(){const n=new HaOpsNativePreview();n.connection='http';n.result={ticket:'one',intent:'save',patches:[{path:A,encrypted:true,kind:'modified'}]};n.config={source:'one',prepared:true,confirmed:true};n.openFiles=new Set([A]);n.selectedFiles=new Set([A]);const s=new ProposedSession({ok:true,capability:'cm6-fixture-v1',identity:'A1',path:A,H:'value: live\n',G:'value: git\n'},'ha-to-git');s.update(s.state.update({changes:{from:0,insert:'# edit\n'},userEvent:'input.type'}));let nodes=[];const actor={snapshot:{path:A,identity:'A1'},session:s,remove:()=>nodes=[],suspend(){throw Error('no cache');}};nodes=[actor];n.renderRoot={querySelectorAll:()=>nodes};n.fileDetails.set(A,{snapshot:actor.snapshot});return{n,s,actor};}
 for(const boundary of ['revision','latest','selection','source','auth']){const{n,s}=fixture();let effects=0;const waiting=n.requestVoluntaryDiscard({kind:'probe'},null,()=>effects++);const old=n.discardConfirmation;if(boundary==='revision')s.update(s.state.update({changes:{from:0,insert:'# newer\n'},userEvent:'input.type'}));if(boundary==='latest')s.latestSnapshot={...s.latestSnapshot,identity:'new'};if(boundary==='selection')n.selectedFiles=new Set();if(boundary==='source')n.config={...n.config,source:'new'};if(boundary==='auth')n.invalidateEncryptedViews();n.confirmDiscardTransition(old);await waiting;assert.equal(effects,0,boundary);if(boundary==='auth'){assert.equal(n.result,null);assert.equal(n.fileDetails.size,0);}else assert(n.result);}
 const{n}=fixture();n.config={source:'same',prepared:true,confirmed:true};let issued=0;let waiting=n.requestVoluntaryDiscard({kind:'same-meaning'},null,()=>issued++);const old=n.discardConfirmation;n.config={source:'same',prepared:true,confirmed:true};assert(n.discardConfirmationCurrent(old));n.cancelDiscardConfirmation(old);await waiting;
 const structure=new HaOpsNativePreview();structure.connection='http';structure.config={source:'same',source_ready:true};structure.sourcePreparation='ready';structure.sourcePreparedSource='same';structure.guardDiscard=(descriptor,perform,valid)=>n.requestVoluntaryDiscard(descriptor,null,perform,valid);let commands=0;structure.runCommand=async()=>{commands++;return{};};const draft=structure.draft;waiting=structure.toggleFolder('homeassistant',true);assert(n.discardConfirmation);assert.equal(structure.draft,draft);assert.equal(structure.pending,false);n.cancelDiscardConfirmation();await waiting;assert.equal(structure.draft,draft);assert.equal(commands,0);
 waiting=structure.act('native_prepare');assert(n.discardConfirmation);assert.equal(commands,0);assert.equal(structure.pending,false);n.cancelDiscardConfirmation();await waiting;assert.equal(commands,0);
 const oldContext=n.discardConfirmation;waiting=n.requestVoluntaryDiscard({kind:'next'},null,()=>issued++);const next=n.discardConfirmation;n.cancelDiscardConfirmation(old);assert.equal(n.discardConfirmation,next);n.cancelDiscardConfirmation(next);await waiting;assert.equal(issued,0);
 """
    _diff_row_js(body.replace('__PROPOSED__',json.dumps((SOURCE.parent/'cm6-proposed.js').as_uri())))


def test_encrypt_capability_requires_verified_usable_active_key():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.connection='http';const recipient='age1pq1'+'q'.repeat(100),id='a'.repeat(64);const ready={active:id,keys:{[id]:recipient}};
 for(const status of [null,{active:null,keys:{}},{active:null,keys:{classic:'age1classic'}},{active:'missing',keys:{}},{active:id,keys:{[id]:'age1classic'}},{active:id,keys:{[id]:'age1pq1bad'}}]){n.encryptionLoad='loaded';n.encryptionStatus=status;assert(!n.usableEncryptionKey());}
 n.encryptionStatus=ready;for(const state of ['loaded','loading']){n.encryptionLoad=state;assert(n.usableEncryptionKey());n.blocked=true;n.pending=true;n.encryptionKeyBusy=true;assert(n.usableEncryptionKey());}
 for(const state of ['idle','empty','error','uncertain']){n.encryptionLoad=state;assert(!n.usableEncryptionKey());}
 n.encryptionLoad='loaded';n.directMode=true;assert(!n.usableEncryptionKey());n.directMode=false;n.connection='disconnected';assert(!n.usableEncryptionKey());n.connection='http';assert(n.usableEncryptionKey());
 """)


def test_delayed_file_read_and_module_cannot_close_new_real_dirty_editor():
    body=r"""
 const {ProposedSession}=await import(__PROPOSED__);
 const A='homeassistant/encrypted-A.yaml',B='homeassistant/encrypted-B.yaml';
 for(const boundary of ['response','module','fallback']){
  const n=new HaOpsNativePreview();n.connection='http';n.result={ticket:'one',intent:'save',patches:[{path:A,encrypted:true,kind:'modified'},{path:B,encrypted:true,kind:'modified'}]};n.openFiles=new Set([A,B]);let nodes=[],removed=0,finish;
  n.renderRoot={querySelectorAll:()=>nodes};const value={ticket:'one',intent:'save',file:validFile(B),snapshot:{capability:'cm6-native-v1',path:B,identity:'B1',H:'b: live\n',G:'b: git\n'}};if(boundary==='fallback')delete value.snapshot;
  n.readNativeJson=()=>boundary==='module'?Promise.resolve(value):new Promise(resolve=>finish=resolve);
  n.nativeFileModule=()=>boundary==='module'?new Promise(resolve=>finish=()=>resolve({validateNativeSnapshot(){}})):Promise.resolve({validateNativeSnapshot(){}});
  n.validateFileResponse=v=>v.file;n.loadFile(B);await new Promise(resolve=>setImmediate(resolve));
  const session=new ProposedSession({ok:true,capability:'cm6-fixture-v1',identity:'A1',path:A,H:'a: live\n',G:'a: git\n'},'ha-to-git');session.update(session.state.update({changes:{from:0,insert:'# new dirty\n'},userEvent:'input.type'}));const actor={snapshot:{path:A,identity:'A1'},session,remove(){removed++;nodes=[];}};nodes=[actor];n.fileDetails.set(A,{snapshot:actor.snapshot,file:validFile(A)});
  finish(value);await n.detailQueue;assert.equal(removed,0,boundary);assert.equal(n.nativeEditor(A),actor);assert(session.dirty);assert(n.fileDetails.get(B).error.includes('edited encrypted Result'));assert(n.fileDetails.get(A).snapshot);
 }
 """
    _diff_row_js(body.replace('__PROPOSED__',json.dumps((SOURCE.parent/'cm6-proposed.js').as_uri())))


def test_key_origin_discard_guard_before_busy_with_noop_and_input_fences():
    body=r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const {ProposedSession}=await import(__PROPOSED__);const A='homeassistant/encrypted-A.yaml';
 const changes=new HaOpsNativePreview();changes.connection='http';changes.result={ticket:'one',intent:'save',patches:[{path:A,encrypted:true}]};changes.openFiles=new Set([A]);changes.selectedFiles=new Set([A]);const session=new ProposedSession({ok:true,capability:'cm6-fixture-v1',identity:'A1',path:A,H:'a: live\n',G:'a: git\n'},'ha-to-git');session.update(session.state.update({changes:{from:0,insert:'# dirty\n'},userEvent:'input.type'}));let nodes=[{snapshot:{path:A,identity:'A1'},session,remove(){nodes=[];}}];changes.renderRoot={querySelectorAll:()=>nodes};
 const structure=new HaOpsNativePreview();structure.connection='http';structure.blocked=false;structure.dispatchEvent=()=>{};structure.renderRoot={querySelectorAll:()=>[]};structure.guardDiscard=(descriptor,perform,valid)=>changes.requestVoluntaryDiscard(descriptor,null,perform,valid);structure.encryptionLoad='loaded';structure.encryptionStatus={active:'A',keys:{A:'age1pq1'+'q'.repeat(100)}};let requests=0;global.fetch=async()=>{requests++;return jsonResponse({ok:true,selection_changed:false,active:'A',keys:{A:'age1pq1'+'q'.repeat(100)}});};
 await structure.encryptionAction('active',{key_id:'A'});assert.equal(requests,2);assert.equal(changes.discardConfirmation,null);assert(changes.nativeEditor(A));
 structure.encryptionForm=true;structure.encryptionImport='same';structure.encryptionValidation={state:'valid',key_id:'A',can_select:true};await structure.encryptionAction('import',{identity:'same',active:true});assert.equal(requests,4);assert.equal(changes.discardConfirmation,null);
 structure.encryptionForm=true;structure.encryptionImport='classic';await structure.encryptionAction('import',{identity:'classic',active:false});assert.equal(requests,6);assert(changes.nativeEditor(A));
 for(const action of ['create','active','intention']){const before=requests;const waiting=structure.encryptionAction(action,action==='active'?{key_id:'B'}:action==='intention'?{path:A,enabled:true,confirmed:false}:{});assert(changes.discardConfirmation);assert.equal(requests,before);assert.equal(structure.encryptionOwner,null);assert.equal(structure.encryptionKeyBusy,false);changes.cancelDiscardConfirmation();await waiting;assert.equal(requests,before);}
 structure.encryptionForm=true;structure.encryptionImport='new-private';structure.encryptionValidation={state:'valid',key_id:'B',can_select:true};const waiting=structure.encryptionAction('import',{identity:'new-private',active:true}),context=changes.discardConfirmation;assert(context);structure.editEncryptionInput('newer-private');changes.confirmDiscardTransition(context);await waiting;assert.equal(requests,6);assert(changes.nativeEditor(A));assert(changes.selectedFiles.has(A));structure.clearEncryptionInput();
 """
    _diff_row_js(body.replace('__PROPOSED__',json.dumps((SOURCE.parent/'cm6-proposed.js').as_uri())))


def test_tracking_and_unencrypt_checkbox_rollback_precedes_discard_decision():
    body=r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const {ProposedSession}=await import(__PROPOSED__);const A='homeassistant/encrypted-A.yaml',recipient='age1pq1'+'q'.repeat(100);
 const changes=new HaOpsNativePreview();changes.connection='http';changes.result={ticket:'one',intent:'save',patches:[{path:A,encrypted:true}]};changes.openFiles=new Set([A]);changes.selectedFiles=new Set([A]);const session=new ProposedSession({ok:true,capability:'cm6-fixture-v1',identity:'A1',path:A,H:'a: live\n',G:'a: git\n'},'ha-to-git');session.update(session.state.update({changes:{from:0,insert:'# dirty\n'},userEvent:'input.type'}));let nodes=[{snapshot:{path:A,identity:'A1'},session,remove(){nodes=[];}}];changes.renderRoot={querySelectorAll:()=>nodes};
 const structure=new HaOpsNativePreview();structure.connection='http';structure.blocked=false;structure.dispatchEvent=()=>{};structure.renderRoot={querySelectorAll:()=>[]};structure.guardDiscard=(descriptor,perform,valid)=>changes.requestVoluntaryDiscard(descriptor,null,perform,valid);structure.encryptionLoad='loaded';structure.encryptionStatus={active:'A',keys:{A:recipient}};let sends=0;global.fetch=async()=>{sends++;return jsonResponse({ok:true,active:'A',keys:{A:recipient}});};structure.refreshTree=async()=>{};
 const draft=structure.draft,folder={kind:'directory',path:'homeassistant',name:'homeassistant',eligible:true,selectable:true};const tracking=eventHandler(structure.treeCheckbox(folder,false),'change'),trackInput={checked:true,indeterminate:false};tracking({target:trackInput});assert.equal(trackInput.checked,false);assert.equal(structure.draft,draft);assert(changes.discardConfirmation);changes.cancelDiscardConfirmation();await new Promise(resolve=>setImmediate(resolve));assert.equal(structure.draft,draft);assert.equal(sends,0);
 structure.config={confirmed:true,selection:{include:['homeassistant'],exclude:[]}};structure.draft={include:['homeassistant'],exclude:[]};
 const row={kind:'file',path:A,name:'A',eligible:true,intended_encrypt:true},toggle=eventHandler(structure.encryptionCheckbox(row,false),'change'),input={checked:false};toggle({target:input});assert.equal(input.checked,true);const first=structure.encryptionConfirm;assert(first);const cancelled=structure.confirmUnencrypt(first);assert.equal(structure.encryptionConfirm,null);assert(changes.discardConfirmation);assert.equal(sends,0);changes.cancelDiscardConfirmation();await cancelled;assert(changes.nativeEditor(A));assert(changes.selectedFiles.has(A));
 input.checked=false;toggle({target:input});const second=structure.encryptionConfirm;structure.cancelUnencrypt(first);assert.equal(structure.encryptionConfirm,second);const confirmed=structure.confirmUnencrypt(second);changes.confirmDiscardTransition(changes.discardConfirmation);await confirmed;assert.equal(sends,2);assert(!changes.selectedFiles.has(A));assert(!changes.nativeEditor(A));structure.confirmUnencrypt(second);assert.equal(sends,2);
 """
    _diff_row_js(body.replace('__PROPOSED__',json.dumps((SOURCE.parent/'cm6-proposed.js').as_uri())))


def test_failed_status_retry_does_not_restore_stale_encrypt_capability():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();n.connection='http';n.blocked=false;n.dispatchEvent=()=>{};n.renderRoot={querySelectorAll:()=>[]};const active='a'.repeat(64),keys={[active]:'age1pq1'+'q'.repeat(100)};n.encryptionLoad='loaded';n.encryptionStatus={active,keys};assert(n.usableEncryptionKey());
 let finish;global.fetch=()=>new Promise(resolve=>finish=resolve);const first=n.encryptionAction('status');assert(n.usableEncryptionKey());assert(n.encryptionKeyBusy);finish(jsonResponse({ok:false,message:'unavailable'},503));await first;assert.equal(n.encryptionStatus,null);assert(!n.usableEncryptionKey());
 const retry=n.encryptionAction('status');assert.equal(n.encryptionLoad,'loading');assert(!n.usableEncryptionKey());finish(jsonResponse({ok:true,active,keys}));await retry;assert(n.usableEncryptionKey());
 """)


def test_tracking_rollback_restores_distinct_vaadin_host_and_native_input():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.connection='http';n.draft={include:['homeassistant'],exclude:[]};let intent,effects=0;n.guardDiscard=(descriptor,perform)=>{intent=descriptor.checked;return false;};n.draftChanged=()=>effects++;
 const row={kind:'directory',path:'homeassistant',name:'homeassistant',eligible:true,selectable:true};const attrs=new Set(),host={indeterminate:false,set checked(value){this.value=value;if(value)attrs.add('checked');else attrs.delete('checked');},get checked(){return this.value;}};host.checked=false;const input={checked:false,indeterminate:false},draft=n.draft;
 eventHandler(n.treeCheckbox(row,false),'change')({target:input,currentTarget:host});assert.equal(intent,false);assert.equal(host.checked,true);assert(attrs.has('checked'));assert.equal(input.checked,true);assert.equal(host.indeterminate,false);assert.equal(input.indeterminate,false);assert.equal(n.draft,draft);assert.equal(effects,0);
 n.draft={include:['homeassistant'],exclude:['homeassistant/sub']};host.checked=false;host.indeterminate=false;input.checked=false;input.indeterminate=false;
 eventHandler(n.treeCheckbox(row,false),'change')({target:input,currentTarget:host});assert.equal(intent,true);assert.equal(host.checked,true);assert.equal(input.checked,true);assert.equal(host.indeterminate,true);assert.equal(input.indeterminate,true);assert.equal(effects,0);
 """)


def test_encrypt_rollback_restores_distinct_host_for_enable_and_unencrypt():
    body=r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const {ProposedSession}=await import(__PROPOSED__);const A='homeassistant/encrypted-A.yaml',P='homeassistant/configuration.yaml',recipient='age1pq1'+'q'.repeat(100);
 for(const initial of [false,true]){
  const changes=new HaOpsNativePreview();changes.connection='http';changes.result={ticket:'one',intent:'save',patches:[{path:A,encrypted:true}]};changes.openFiles=new Set([A]);changes.selectedFiles=new Set([A]);const session=new ProposedSession({ok:true,capability:'cm6-fixture-v1',identity:'A1',path:A,H:'a: live\n',G:'a: git\n'},'ha-to-git');session.update(session.state.update({changes:{from:0,insert:'# dirty\n'},userEvent:'input.type'}));let nodes=[{snapshot:{path:A,identity:'A1'},session,remove(){nodes=[];}}];changes.renderRoot={querySelectorAll:()=>nodes};
  const n=new HaOpsNativePreview();n.connection='http';n.blocked=false;n.dispatchEvent=()=>{};n.renderRoot={querySelectorAll:()=>[]};n.guardDiscard=(descriptor,perform,valid)=>changes.requestVoluntaryDiscard(descriptor,null,perform,valid);n.encryptionLoad='loaded';n.encryptionStatus={active:'A',keys:{A:recipient}};n.refreshTree=async()=>{};let effects=[];global.fetch=async(url,options={})=>{if(options.method==='POST')effects.push(JSON.parse(options.body));return jsonResponse({ok:true,active:'A',keys:{A:recipient}});};
  const attrs=new Set(),host={indeterminate:false,set checked(value){this.value=value;if(value)attrs.add('checked');else attrs.delete('checked');},get checked(){return this.value;}},input={checked:!initial,indeterminate:false};host.checked=!initial;
  n.config={confirmed:true,selection:{include:['homeassistant'],exclude:[]}};n.draft={include:['homeassistant'],exclude:[]};
  const row={kind:'file',path:P,name:'configuration.yaml',eligible:true,intended_encrypt:initial},handler=eventHandler(n.encryptionCheckbox(row,false),'change');
  handler({target:input,currentTarget:host});assert.equal(host.checked,initial);assert.equal(attrs.has('checked'),initial);assert.equal(input.checked,initial);assert.equal(row.intended_encrypt,initial);assert.equal(effects.length,0);
  if(initial){n.cancelUnencrypt(n.encryptionConfirm);assert.equal(changes.discardConfirmation,null);input.checked=false;host.checked=false;handler({target:input,currentTarget:host});n.confirmUnencrypt(n.encryptionConfirm);}
  assert(changes.discardConfirmation);changes.cancelDiscardConfirmation();await new Promise(resolve=>setImmediate(resolve));assert.equal(host.checked,initial);assert.equal(input.checked,initial);assert.equal(effects.length,0);assert(changes.nativeEditor(A));
  input.checked=!initial;host.checked=!initial;handler({target:input,currentTarget:host});const unencrypt=n.encryptionConfirm;if(initial)n.confirmUnencrypt(unencrypt);const context=changes.discardConfirmation;assert(context);changes.confirmDiscardTransition(context);await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));assert.equal(effects.length,1);assert.deepEqual(effects[0],{path:P,enabled:!initial,confirmed:initial});changes.confirmDiscardTransition(context);if(initial)n.confirmUnencrypt(unencrypt);assert.equal(effects.length,1);
 }
 """
    _diff_row_js(body.replace('__PROPOSED__',json.dumps((SOURCE.parent/'cm6-proposed.js').as_uri())))


def test_encryption_help_popover_close_retry_freshness_focus_and_safe_content():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.isConnected=true;
 let focused=0;const target={isConnected:true,focus(){focused++;}},other={isConnected:true,focus(){throw Error('wrong instance focus');}};
 const overlay={opened:true,target};n.renderRoot={querySelector:()=>overlay,querySelectorAll:()=>[]};
 let requests=[];n.encryptionRequest=()=>new Promise((resolve,reject)=>requests.push({resolve,reject}));
 assert.equal(requests.length,0);const opening=n.toggleEncryptionHelp({currentTarget:target});
 assert.equal(n.encryptionHelpOpen,true);assert.equal(n.encryptionHelpState,'loading');assert.equal(n.encryptionHelpTarget,target);
 let template=n.encryptionHelpTemplate();assert.equal(valueAfter(template,'.target'),target);assert.deepEqual(valueAfter(template,'.trigger'),[]);
 const dismiss=eventHandler(template,'opened-changed');dismiss({target:other,currentTarget:overlay,detail:{value:false}});assert(n.encryptionHelpOpen);
 dismiss({target:overlay,currentTarget:overlay,detail:{value:false}});await Promise.resolve();assert.equal(focused,1);assert.equal(overlay.opened,false);assert.equal(n.encryptionHelpOpen,false);
 requests[0].resolve({response:{ok:true},value:'stale success'});await opening;assert.equal(n.encryptionHelpText,'');
 const reopen=n.toggleEncryptionHelp({currentTarget:target});const retry=n.loadEncryptionHelp();
 requests[1].reject(Error('stale failure'));await reopen;assert.equal(n.encryptionHelpState,'loading');
 requests[2].resolve({response:{ok:true},value:'Encryption Keys\n\n<script>text only</script>\n\nNew Commits\n\nFuture versions.'});await retry;
 const content=allTemplates(n.encryptionHelpContent());assert.equal(content.filter(t=>t.strings[0]==='<h3>').length,2);
 assert(content.some(t=>t.strings[0]==='<p>' && t.values[0]==='<script>text only</script>'));
 assert(!content.some(t=>t.strings.join('').includes('<script>')));
 n.closeEncryptionHelp();n.resetEncryptionContext();await Promise.resolve();assert.equal(focused,1);assert.equal(overlay.target,null);assert.equal(n.encryptionHelpTarget,null);assert.equal(n.encryptionHelpText,'');
 const final=n.toggleEncryptionHelp({currentTarget:target});n.resetEncryptionContext();requests[3].resolve({response:{ok:true},value:'removed context'});await final;assert.equal(n.encryptionHelpState,'idle');assert.equal(n.encryptionHelpText,'');
 """)


def test_encryption_cards_keep_equal_headings_and_operational_ownership():
    _diff_row_js(r"""
 global.columnBodyRenderer=()=>null;
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.sourcePreparation='ready';n.sourcePreparedSource='s';n.config={source:'s',source_ready:true};n.visibleTreeRows=()=>[];n.copyStatusTemplate=()=>null;
 const sections=n.structureTemplate(false),nested=allTemplates(sections);
 const encryption=nested.find(t=>t.strings[0].includes('configuration-card encryption-section'));
 assert(encryption);assert(sections.strings[1].includes('configuration-card tracked-structure-section'));
 assert(sections.strings[1].includes('<h2 id="tracked-structure-heading">Tracked Structure</h2>'));
 assert(encryption.strings[0].includes('<h2 id="encryption-heading">Encryption Keys</h2>'));
 assert(encryption.strings.join('').includes('Encrypt and decrypt selected files.'));
 assert(!encryption.strings.join('').includes('Refresh Git Source'));
 assert(sections.strings.join('').includes('Refresh Git Source'));
 const draft=n.draft,selected=n.selectedFiles;n.encryptionHelpOpen=true;n.encryptionHelpState='loaded';n.encryptionHelpText='New Commits\n\nGuidance';n.structureTemplate(false);
 assert.equal(n.draft,draft);assert.equal(n.selectedFiles,selected);
 """)


def test_management_checkbox_keeps_rows_projects_immediately_and_recovers_locally():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const listeners=new Map();global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=event=>listeners.get(event.type)?.(event);
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},renderRoot:{querySelectorAll:()=>[]},dispatchEvent:()=>{}});
 n.connectedCallback();clearInterval(n.recoveryTimer);n.encryptionLoad='loaded';
 const row={path:'homeassistant/a.yaml',name:'a.yaml',kind:'file',eligible:true,encrypted:false,intended_encrypt:false};
 n.treeBranches=new Map([['',{items:[{path:'homeassistant',kind:'directory'}],pages:1,size:1}],['homeassistant',{items:[row],pages:1,size:1}]]);n.treeExpanded=new Set(['homeassistant']);
 n.encryptionStatus={active:'key',keys:{key:'age1pq1synthetic'},source:'fixed',policy_complete:true,files:[]};n.refreshTree=()=>{throw Error('Management must never refresh topology');};
 const paths=()=>n.visibleTreeRows().map(row=>row.path);const originalPaths=paths(),expanded=n.treeExpanded;
 let finish;const requests=[];n.encryptionRequest=(path)=>{requests.push(path);return path.endsWith('intention')?new Promise(resolve=>finish=resolve):Promise.resolve({response:{ok:true},value:{ok:true,active:'key',keys:{key:'age1pq1synthetic'},source:'fixed',policy_complete:true,files:[{path:row.path,encrypted:false,intended_encrypt:true,encryption_pending:true}]}});};
 const action=n.encryptionAction('intention',{path:row.path,enabled:true,confirmed:false});assert.equal(n.treeBranches.get('homeassistant').items[0].intended_encrypt,true);assert.deepEqual(paths(),originalPaths);assert.equal(n.treeExpanded,expanded);
 finish({response:{ok:true},value:{ok:true,path:row.path,pending:true}});await action;
 assert.deepEqual(paths(),originalPaths);assert.equal(n.treeExpanded,expanded);assert.equal(n.encryptionStatus.files.length,1);assert.equal(n.encryptionOwner,null);
 n.encryptionRequest=async()=>{throw Error('lost response');};await n.encryptionAction('intention',{path:row.path,enabled:false,confirmed:true});
 assert.deepEqual(paths(),originalPaths);assert.equal(n.encryptionLoad,'loaded');assert(n.encryptionStatus.keys.key);assert.equal(n.encryptionIntentUncertain,true);assert(n.encryptionManagementError);assert.equal(n.encryptionError,'');
 const prior=requests.length;n.encryptionRequest=async()=>{throw Error('must not replay effects');};await n.encryptionAction('intention',{path:row.path,enabled:false,confirmed:true});assert.equal(requests.length,prior);
 n.encryptionRequest=async()=>({response:{ok:true},value:{ok:true,active:'key',keys:{key:'age1pq1synthetic'},source:'fixed',policy_complete:true,files:[]}});await n.encryptionAction('status');assert.equal(n.encryptionIntentUncertain,false);assert.equal(n.encryptionManagementError,'');assert.equal(n.treeBranches.get('homeassistant').items[0].intended_encrypt,false);
 """)


def test_management_review_uses_explicit_purpose_and_complete_status_projection():
    _diff_row_js(r"""
 global.mdiFileLockOutline='closed';global.mdiFileLockOpenOutline='open';
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},encryptionLoad:'loaded'});
 n.encryptionStatus={source:'fixed',policy_complete:true,files:[{path:'homeassistant/collapsed.yaml',encrypted:true,intended_encrypt:true,encryption_pending:false},{path:'homeassistant/new.yaml',encrypted:false,intended_encrypt:true,encryption_pending:true}]};
 let call;n.runCommand=async(command,payload)=>{call={command,payload};return {native_result:{purpose:'encryption',review_id:'owned',source:'fixed',policy_complete:true,files:[],subject:'Apply reviewed encryption'}};};
 n.guardDiscard=(_descriptor,perform)=>perform();await n.reviewEncryption();assert.equal(call.command,'native_review_save');assert.equal(call.payload.purpose,'encryption');assert.deepEqual(call.payload.selected,['homeassistant/new.yaml']);assert.equal(n.saveReview.review_id,'owned');assert(n.saveReady());
 const text=value=>allTemplates(value).map(t=>t.strings.join(' ')+t.values.filter(v=>typeof v==='string').join(' ')).join(' ');
 n.visibleTreeRows=()=>[];n.copyStatusTemplate=()=>null;global.columnBodyRenderer=()=>null;assert(text(n.structureTemplate(false)).includes('homeassistant/collapsed.yaml'));
 for(const direction of ['apply','save']){
  const patch={path:'homeassistant/a.yaml',encrypted:true,encryption_pending:true,intended_encrypt:false,kind:'modified',eligible:true,patch:'',metadata:{before:null,after:null}};
  n.result={intent:direction,patches:[patch]};const rendered=text(n.fileRows());assert(!rendered.includes('Encryption change pending'));assert(!n.treeDetails(patch).includes('Encryption change pending'));
 }
 """)


def test_management_single_dialog_parent_ack_and_context_guard():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},encryptionLoad:'loaded'});
 n.encryptionStatus={source:'fixed',policy_complete:true,files:[{path:'homeassistant/new.yaml',encryption_pending:true,intended_encrypt:true}]};n.guardDiscard=(_descriptor,perform)=>perform();
 const review={purpose:'encryption',review_id:'owned',source:'fixed',branch:'main',subject:'Apply reviewed encryption',scope_changed:true,parent_required:true,parent_changes:[{path:'homeassistant',before:null,after:{uid:1,gid:1,mode:'0755'}}],files:[{path:'homeassistant/new.yaml',action:'Encrypt',key_id:'key',encryption_source:'Reviewed Home Assistant Snapshot',tracking_added:true}]};
 let posts=0;n.runCommand=async(command)=>{if(command==='native_save')posts++;return {native_result:review};};
 await n.reviewEncryption();assert(n.saveConfirmOpen);let context=n.saveConfirmation;assert(n.currentSaveConfirmation(context));
 let templates=allTemplates(n.saveTemplate(false));let final=templates.find(t=>t.strings.some(part=>part.includes('slot="confirm-button"')));assert(final);assert.equal(valueAfter(final,'?disabled'),true);assert(!templates.some(t=>t.strings.join('').includes('Confirm Encryption Publication')));
 await n.confirmSave(context,{type:'confirm'});assert.equal(posts,0);
 n.openSaveConfirmation();n.setSaveAcknowledgement('parents',true);context=n.saveConfirmation;assert(n.currentSaveConfirmation(context));
 templates=allTemplates(n.saveTemplate(false));final=templates.find(t=>t.strings.some(part=>part.includes('slot="confirm-button"')));assert.equal(valueAfter(final,'?disabled'),false);
 review.files[0].key_id='other';assert.equal(n.currentSaveConfirmation(context),false);await n.confirmSave(context,{type:'confirm'});assert.equal(posts,0);
 """)


def test_ordinary_apply_dispatch_preserves_ack_guards_and_cleans_only_selected_drafts():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'changes',connection:'http',blocked:false,pending:false,renderRoot:{querySelectorAll:()=>[]}});
 const path='homeassistant/ordinary.yaml';n.result={intent:'apply',patches:[{path,eligible:true}]};n.selectedFiles.add(path);
 const selectedKey=n.nativeDraftKey(path),otherKey=n.nativeDraftKey('homeassistant/unselected.yaml');
 n.nativeDrafts.set(selectedKey,{session:{document:'selected result'}});n.nativeDrafts.set(otherKey,{session:{document:'keep'}});
 const review={review_id:'ordinary-apply',file_metadata_required:true,parent_required:true,backup_warning:true};n.applyReview=review;
 const display=n.result;let calls=[];n.runCommand=async(command,payload)=>{calls.push({command,payload});return {ok:true,native_result:{message:'Apply recorded'}};};
 await n.confirmApply();assert.equal(calls.length,0);assert.equal(n.result,display);assert(n.nativeDrafts.has(selectedKey));
 n.setApplyAcknowledgement('applyAck',true);await n.confirmApply();assert.equal(calls.length,0);
 n.setApplyAcknowledgement('applyParentsAck',true);await n.confirmApply();assert.equal(calls.length,0);
 n.setApplyAcknowledgement('applyBackupAck',true);n.blocked=true;await n.confirmApply();assert.equal(calls.length,0);n.blocked=false;
 n.pending=true;await n.confirmApply();assert.equal(calls.length,0);n.pending=false;
 n.connection='unknown';await n.confirmApply();assert.equal(calls.length,0);n.connection='http';
 await n.confirmApply();assert.deepEqual(calls,[{command:'native_apply',payload:{review_id:'ordinary-apply',metadata_ack:true,backup_ack:true,parents_ack:true}}]);
 assert.equal(n.pending,false);assert.equal(n.result,null);assert.equal(n.applyReview,null);assert.equal(n.error,'');assert.equal(n.applyMessage,'Apply recorded');assert(!n.nativeDrafts.has(selectedKey));assert(n.nativeDrafts.has(otherKey));
 """)


def test_policy_encrypt_disabled_reason_is_separate_and_warning_is_owned():
    _diff_row_js(r"""
 global.columnBodyRenderer=()=>null;
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},encryptionLoad:'loaded'});
 n.encryptionStatus={active:'key',keys:{key:'age1pq1'+'q'.repeat(100)},files:[{path:'homeassistant/a.yaml',encryption_pending:true,intended_encrypt:true,encryption_eligible:false,encryption_reason:'Ignored by .gitignore'}]};
 const row={path:'homeassistant/a.yaml',name:'a.yaml',kind:'file',eligible:true,selectable:false,encryption_eligible:false,encryption_reason:'Ignored by .gitignore'};
 n.config={...n.config,confirmed:true,selection:{include:['homeassistant'],exclude:[]}};
 const rendered=n.encryptionCheckbox(row,false);assert.equal(valueAfter(rendered,'?disabled'),true);assert.equal(valueAfter(rendered,'tabindex'),'0');assert(rendered.values.includes('Ignored by .gitignore'));assert(n.treeDetails(row).includes('Ignored by .gitignore'));
 assert.equal(row.eligible,true);assert.equal(row.selectable,false);
 n.guardDiscard=(_d,perform)=>perform();let reject;n.runCommand=()=>new Promise((_r,fail)=>reject=fail);const pending=n.reviewEncryption();
 const error=Error('RAW-PRIVATE-ERROR');error.encryptionFeedback={phase:'pre_effect',message:'homeassistant/a.yaml: Ignored by .gitignore. No changes were published.'};reject(error);await pending;
 assert.equal(n.encryptionFeedback.phase,'pre_effect');const all=allTemplates(n.structureTemplate(false));assert(all.some(t=>t.strings.join('').includes('severity="warning"')));assert(!JSON.stringify(n.encryptionFeedback).includes('RAW-PRIVATE'));
 const next=n.reviewEncryption();n.config={source:'new-source'};reject(error);await next;assert.equal(n.encryptionFeedback,null);
 """)


def test_policy_review_refusal_updates_only_eligibility_preserves_pending_and_status_recovers():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};global.dispatchEvent=()=>{};
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},encryptionLoad:'loaded'});
 const row={path:'homeassistant/a.yaml',name:'a.yaml',kind:'file',eligible:true,encrypted:false,intended_encrypt:true,encryption_pending:true,encryption_eligible:true};
 n.treeBranches=new Map([['homeassistant',{items:[row],pages:1,size:1}]]);n.encryptionStatus={active:'key',keys:{key:'age1pq1'+'q'.repeat(100)},source:'fixed',policy_complete:true,files:[{...row}]};
 n.guardDiscard=(_d,perform)=>perform();let reads=0;n.runCommand=async()=>{reads++;const error=Error('fixed refusal');error.encryptionFeedback={phase:'pre_effect',path:row.path,reason:'Ignored by .gitignore',code:'ignored',message:'No changes were published.'};throw error;};
 await n.reviewEncryption();const current=n.treeBranches.get('homeassistant').items[0];assert.equal(reads,1);assert.equal(current.encryption_eligible,false);assert.equal(current.eligible,true);assert.equal(current.intended_encrypt,true);assert.equal(current.encryption_pending,true);assert.equal(n.encryptionStatus.files[0].encryption_eligible,false);assert.equal(n.encryptionStatus.files[0].encryption_pending,true);
 const restored={...row,encryption_eligible:true,encryption_reason:'',encryption_code:''};n.publishEncryptionStatus({policy_complete:true,source:'fixed',policy_complete:true,files:[restored]});assert.equal(n.treeBranches.get('homeassistant').items[0].encryption_eligible,true);assert.equal(n.treeBranches.get('homeassistant').items[0].intended_encrypt,true);assert.equal(n.encryptionFeedback,null);
 n.encryptionFeedback={phase:'unknown',path:row.path,message:'Inspect publication'};n.publishEncryptionStatus({policy_complete:true,source:'fixed',policy_complete:true,files:[restored]});assert.equal(n.encryptionFeedback.phase,'unknown');
 """)


@pytest.mark.parametrize('operation', ['enable', 'cancel', 'unencrypt'])
def test_acknowledged_intention_survives_failed_status_and_readonly_reload(operation):
    _diff_row_js(r"""
 global.columnBodyRenderer=()=>null;
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const listeners=new Map();global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=event=>listeners.get(event.type)?.(event);
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},renderRoot:{querySelectorAll:()=>[]},dispatchEvent:()=>{}});n.connectedCallback();clearInterval(n.recoveryTimer);
 const operation=OPERATION,enabled=operation==='enable',encrypted=operation==='unencrypt';
 const row={path:'homeassistant/a.yaml',name:'a.yaml',kind:'file',eligible:true,encrypted,intended_encrypt:!enabled,encryption_pending:operation==='cancel',encryption_eligible:true};
 n.treeBranches=new Map([['homeassistant',{items:[row],pages:1,size:1}]]);n.encryptionLoad='loaded';n.encryptionStatus={active:'key',keys:{key:'age1pq1'+'q'.repeat(100)},source:'fixed',policy_complete:true,files:operation==='enable'?[]:[row]};n.guardDiscard=(_d,perform)=>perform();
 let posts=0,reads=0,fail=true;n.encryptionRequest=async(path)=>{if(path.endsWith('/intention')){posts++;return {response:{ok:true},value:{ok:true,path:row.path,encrypt:enabled,pending:operation!=='cancel'}};}reads++;if(fail)throw Error('aborted status');return {response:{ok:true},value:{ok:true,active:'key',keys:{key:'age1pq1'+'q'.repeat(100)},source:'fixed',policy_complete:true,files:operation==='cancel'?[]:[{...row,intended_encrypt:enabled,encryption_pending:true}]}};};
 await n.encryptionAction('intention',{path:row.path,enabled,confirmed:operation==='unencrypt'});
 assert.equal(posts,1);assert.equal(reads,1);assert.equal(n.treeBranches.get('homeassistant').items[0].intended_encrypt,enabled);assert.equal(n.encryptionStatus.files[0].intended_encrypt,enabled);assert(n.encryptionStatus.files[0].intention_acknowledged);assert(n.encryptionStatus.status_unavailable);assert(n.usableEncryptionKey());assert(n.encryptionIntentUncertain);assert(n.encryptionManagementError.includes('was accepted'));
 if(operation==='enable'){
  const templates=allTemplates(n.structureTemplate(false));assert(!templates.some(t=>t.strings.some(part=>part.includes('Cancel Pending Encryption'))));
  const disabled=id=>{const binding=templates.flatMap(t=>t.strings.map((part,index)=>({part,value:t.values[index]}))).find(({part})=>part.includes('data-testid="'+id+'"') && part.endsWith('?disabled='));assert(binding,'Actual '+id+' disabled binding');return binding.value;};
  assert.equal(disabled('apply-encryption'),true);assert.equal(disabled('revert-selection'),false);
 }
 assert.equal(valueAfter(n.encryptionCheckbox(n.treeBranches.get('homeassistant').items[0],false),'?disabled'),true);
 n.runCommand=()=>{throw Error('publication must remain fenced');};await n.reviewEncryption();await n.encryptionAction('intention',{path:row.path,enabled:!enabled,confirmed:true});assert.equal(posts,1);
 await n.encryptionAction('status');assert.equal(posts,1);assert.equal(reads,2);assert(n.encryptionIntentUncertain);assert(n.usableEncryptionKey());assert.equal(n.encryptionStatus.files[0].intended_encrypt,enabled);
 fail=false;await n.encryptionAction('status');assert.equal(posts,1);assert.equal(reads,3);assert.equal(n.encryptionIntentUncertain,false);assert.equal(n.encryptionAcknowledgedIntent,null);assert.equal(n.encryptionManagementError,'');assert(!n.encryptionStatus.status_unavailable);assert.equal(n.encryptionStatus.files.length,operation==='cancel'?0:1);
 """.replace('OPERATION', json.dumps(operation)))


def test_acknowledged_intention_late_status_cannot_cross_source_auth_or_owner():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 for(const boundary of ['source','auth','owner']){
  const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},renderRoot:{querySelectorAll:()=>[]},dispatchEvent:()=>{}});n.encryptionLoad='loaded';n.encryptionStatus={active:'key',keys:{key:'age1pq1synthetic'},files:[]};n.guardDiscard=(_d,p)=>p();
  let reject;n.encryptionRequest=async(path)=>path.endsWith('/intention')?{response:{ok:true},value:{ok:true}}:new Promise((_r,fail)=>reject=fail);
  const action=n.encryptionAction('intention',{path:'homeassistant/a.yaml',enabled:true,confirmed:false});await new Promise(resolve=>setImmediate(resolve));
  let newer;if(boundary==='source')n.config={source:'new'};else if(boundary==='auth')n.resetEncryptionContext();else {newer={};n.encryptionOwner=newer;}
  reject(Error('late read'));await action;assert.equal(n.encryptionManagementError,'');assert.equal(n.encryptionIntentUncertain,false);assert(!n.encryptionStatus?.status_unavailable);if(newer)assert.equal(n.encryptionOwner,newer);
 }
 """)


def test_refused_or_unknown_intention_does_not_claim_acknowledgment():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 for(const boundary of ['refused','unknown']){
  const listeners=new Map();global.addEventListener=(name,fn)=>listeners.set(name,fn);global.dispatchEvent=event=>listeners.get(event.type)?.(event);
  const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'fixed',connection:'http',blocked:false,pending:false,config:{source:'fixed',source_ready:true},renderRoot:{querySelectorAll:()=>[]},dispatchEvent:()=>{}});n.connectedCallback();clearInterval(n.recoveryTimer);n.encryptionLoad='loaded';n.encryptionStatus={active:'key',keys:{key:'age1pq1synthetic'},source:'fixed',policy_complete:true,files:[]};n.guardDiscard=(_d,p)=>p();
  const row={path:'homeassistant/a.yaml',kind:'file',eligible:true,encrypted:false,intended_encrypt:false,encryption_pending:false};n.treeBranches=new Map([['homeassistant',{items:[row]}]]);let posts=0;
  n.encryptionRequest=async()=>{posts++;if(boundary==='unknown')throw Error('lost POST response');return {response:{ok:false,status:409},value:{ok:false,message:'Definite refusal'}};};
  await n.encryptionAction('intention',{path:row.path,enabled:true,confirmed:false});assert.equal(posts,1);assert.equal(n.encryptionAcknowledgedIntent,null);assert.equal(n.treeBranches.get('homeassistant').items[0].intended_encrypt,false);assert.equal(n.encryptionStatus.files.length,0);assert.equal(n.encryptionIntentUncertain,boundary==='unknown');assert(!n.encryptionManagementError.includes('was accepted'));
 }
 """)


def test_fresh_eligibility_replaces_ignore_evidence_but_state_only_updates_preserve_it():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.config={source:'fixed'};
 const old={path:'homeassistant/a.tmp',kind:'file',tracked:false,index:'Not in Git index',encrypted:false,
   encryption_eligible:false,encryption_code:'ignored',encryption_reason:'Ignored by .gitignore',ignored:true,ignore_source:'gitignore'};
 const reset=()=>n.treeBranches=new Map([['homeassistant',{items:[{...old}]}]]);
 for(const code of ['policy_changed','git_failed','policy_unreadable','source_changed','budget','malformed','policy_race','']){
   reset();n.syncEncryptionRows([{path:old.path,encryption_eligible:!code,encryption_code:code,encryption_reason:code?'Current classified reason':''}],'fixed');
   const row=n.treeBranches.get('homeassistant').items[0];assert.equal(row.ignored,false);assert.equal(row.ignore_source,null);
   assert(!n.treeDetails(row).includes('disabled by .gitignore'));assert.equal(row.tracked,false);
 }
 reset();n.syncEncryptionRows([{path:old.path,encrypted:true,decrypted:true}],'fixed');
 let row=n.treeBranches.get('homeassistant').items[0];assert.equal(row.ignored,true);assert.equal(row.ignore_source,'gitignore');
 reset();n.syncEncryptionRows([{path:old.path,encryption_eligible:false,encryption_code:'ignored',encryption_reason:'Ignored by Git info/exclude',ignored:true,ignore_source:'info_exclude'}],'fixed');
 row=n.treeBranches.get('homeassistant').items[0];assert(n.treeDetails(row).includes('disabled by Git info/exclude'));assert(!n.treeDetails(row).includes('disabled by .gitignore'));
 """)


def test_all_classified_encryption_refusals_reconcile_pending_rows_and_clear_old_ignore():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.config={source:'fixed'};
 const old={path:'homeassistant/a.tmp',kind:'file',tracked:false,index:'Not in Git index',eligible:true,encrypted:false,
   intended_encrypt:true,encryption_pending:true,encryption_eligible:true,ignored:true,ignore_source:'gitignore'};
 for(const code of ['ignored','policy_changed','policy_missing','unsafe','kind','unavailable','source_changed','budget','malformed','policy_race','policy_unreadable','git_failed']){
   n.treeBranches=new Map([['homeassistant',{items:[{...old}]}]]);n.encryptionStatus={files:[{...old}]};
   n.applyEncryptionRefusal({phase:'pre_effect',code,path:old.path,reason:'Current safe reason'});
   for(const row of [n.treeBranches.get('homeassistant').items[0],n.encryptionStatus.files[0]]){
     assert.equal(row.encryption_eligible,false,code);assert.equal(row.encryption_code,code);assert.equal(row.encryption_reason,'Current safe reason');
     assert.equal(row.ignored,false);assert.equal(row.ignore_source,null);assert.equal(row.tracked,false);assert.equal(row.eligible,true);
     assert.equal(row.intended_encrypt,true);assert.equal(row.encryption_pending,true);
   }
 }
 n.treeBranches=new Map([['homeassistant',{items:[{...old}]}]]);
 n.applyEncryptionRefusal({phase:'pre_effect',code:'untrusted',path:old.path,reason:'unsafe arbitrary reason'});
 assert.equal(n.treeBranches.get('homeassistant').items[0].encryption_eligible,true);
 """)


def test_typed_ignored_refusal_retains_exact_verified_origin_and_combined_copy():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.config={source:'fixed'};
 const old={path:'homeassistant/a.tmp',kind:'file',eligible:true,tracked:false,index:'Not in Git index',encrypted:false,
   intended_encrypt:true,encryption_pending:true,encryption_eligible:true,ignored:true,ignore_source:'gitignore'};
 for(const [reason,origin,label] of [['Ignored by .gitignore','gitignore','.gitignore'],['Ignored by Git info/exclude','info_exclude','Git info/exclude'],['Ignored by Git exclude policy','other','Git exclude policy']]){
   n.treeBranches=new Map([['homeassistant',{items:[{...old}]}]]);n.encryptionStatus={files:[{...old}]};
   n.applyEncryptionRefusal({phase:'pre_effect',code:'ignored',path:old.path,reason});
   for(const row of [n.treeBranches.get('homeassistant').items[0],n.encryptionStatus.files[0]]){
     assert.equal(row.ignored,true);assert.equal(row.ignore_source,origin);assert.equal(row.encryption_eligible,false);
     assert(n.treeDetails(row).includes(`Encryption and tracking are disabled by ${label}`));
     assert(n.treeDetails({...row,tracked:true}).includes(`Encryption is disabled by ${label}`));
   }
 }
 n.treeBranches=new Map([['homeassistant',{items:[{...old}]}]]);
 n.applyEncryptionRefusal({phase:'pre_effect',code:'ignored',path:old.path,reason:'PRIVATE arbitrary .gitignore suffix',ignore_source:'gitignore'});
 const row=n.treeBranches.get('homeassistant').items[0];assert.equal(row.ignored,false);assert.equal(row.ignore_source,null);
 assert(!n.treeDetails(row).includes('disabled by .gitignore'));
 """)


def test_actionable_exact_tracking_folder_bulk_exceptions_capability_and_encrypt_subset():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,config:{exact_file_selection:true,confirmed:true,selection:{include:[],exclude:[]}},draft:{include:[],exclude:[]}});
 n.guardDiscard=(_d,perform)=>perform();
 const file={path:'homeassistant/a.yaml',name:'a.yaml',kind:'file',eligible:true,tracking_eligible:true,tracked:false};
 let box=n.treeCheckbox(file,false);assert.equal(valueAfter(box,'.checked'),false);assert.equal(valueAfter(box,'?disabled'),false);
 const input={checked:true,indeterminate:false};eventHandler(box,'change')({target:input,currentTarget:input});assert.equal(input.checked,false);
 assert.deepEqual(n.draft.file_include,[file.path]);assert.equal(n.fileSelected(file.path),true);assert.equal(n.confirmedTrack(file.path),false);
 n.toggleFolder('homeassistant',true);assert.deepEqual(n.draft.file_include,[]);assert.deepEqual(n.draft.file_exclude,[]);
 n.toggleTrackingFile(file.path,false);assert.deepEqual(n.draft.file_exclude,[file.path]);assert(n.folderState('homeassistant').indeterminate);
 n.toggleTrackingFile('homeassistant/unloaded/only.yaml',true);assert(n.fileSelected('homeassistant/unloaded/only.yaml'));
 n.toggleFolder('homeassistant',false);assert.deepEqual(n.draft.file_exclude,[]);assert(!n.fileSelected('homeassistant/unloaded/only.yaml'));
 const ignored={...file,tracking_eligible:false,encryption_eligible:false,encryption_code:'ignored'};assert.equal(valueAfter(n.treeCheckbox(ignored,false),'?disabled'),true);
 n.draft={include:['homeassistant'],exclude:[]};assert.equal(valueAfter(n.treeCheckbox(ignored,false),'.checked'),false);
 assert.equal(valueAfter(n.treeCheckbox({...file,eligible:false,tracked:true},false),'?disabled'),true);
 n.config={confirmed:true,selection:{include:[],exclude:[]}};assert.equal(valueAfter(n.treeCheckbox(file,false),'?disabled'),true);
 n.config={exact_file_selection:true,confirmed:true,selection:{include:[],exclude:[],file_include:[file.path],file_exclude:[]}};n.draft=structuredClone(n.config.selection);n.dirty=false;
 n.encryptionLoad='loaded';n.encryptionStatus={active:'key',keys:{key:'age1pq1'+'q'.repeat(100)}};
 assert.equal(valueAfter(n.encryptionCheckbox(file,false),'?disabled'),false);
 n.draft={include:[],exclude:[],file_include:[],file_exclude:[]};n.dirty=true;
 assert.equal(valueAfter(n.encryptionCheckbox(file,false),'?disabled'),true);
 """)


def test_ignored_tracking_stays_blocked_after_bulk_and_fresh_encryption_status():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,config:{source:'fixed',exact_file_selection:true,confirmed:true,selection:{include:[],exclude:[]}},draft:{include:[],exclude:[]}});
 n.guardDiscard=(_d,perform)=>perform();
 const ignored={path:'homeassistant/a.tmp',name:'a.tmp',kind:'file',eligible:true,tracking_eligible:true,tracked:false};
 n.treeBranches=new Map([['homeassistant',{items:[ignored]}]]);
 n.syncEncryptionRows([{path:ignored.path,encryption_eligible:false,encryption_code:'ignored',encryption_reason:'Ignored by .gitignore',ignored:true,ignore_source:'gitignore'}],'fixed');
 n.toggleFolder('homeassistant',true);n.toggleTrackingFile('homeassistant/another.yaml',false);
 const row=n.treeBranches.get('homeassistant').items[0],box=n.treeCheckbox(row,false);
 assert.equal(row.tracking_eligible,false);assert.equal(valueAfter(box,'.checked'),false);assert.equal(valueAfter(box,'?disabled'),true);
 assert(!n.treeDetails(row).includes('Pending addition'));
 assert.equal(valueAfter(n.treeCheckbox({...row,tracked:true,tracking_eligible:true},false),'?disabled'),false);
 """)


def test_failed_tree_refresh_revokes_enable_but_preserves_desired_track_off():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,config:{source:'fixed',exact_file_selection:true,confirmed:true},draft:{include:[],exclude:[]}});
 n.guardDiscard=(_d,perform)=>perform();
 const fresh={path:'homeassistant/a.yaml',name:'a.yaml',kind:'file',eligible:true,tracking_eligible:true,tracked:false,encryption_eligible:true,encryption_code:''};
 const check=(row,checked,disabled)=>{const box=n.treeCheckbox(row,false);assert.equal(valueAfter(box,'.checked'),checked);assert.equal(valueAfter(box,'?disabled'),disabled);return box;};
 const stale=n.staleTreeRow(fresh);assert.equal(stale.tracking_eligible,false);assert.equal(stale.tracked,null);check(stale,false,true);
 let event={checked:true,indeterminate:false};eventHandler(check(stale,false,true),'change')({target:event,currentTarget:event});assert.equal(event.checked,false);assert(!n.fileSelected(fresh.path));
 n.draft={include:['homeassistant'],exclude:[]};n.config.selection=structuredClone(n.draft);n.dirty=false;
 check(stale,true,false);
 event={checked:false,indeterminate:false};eventHandler(check(stale,true,false),'change')({target:event,currentTarget:event});assert.equal(event.checked,true);assert.equal(n.fileSelected(fresh.path),false);assert.deepEqual(n.draft.file_exclude,[fresh.path]);
 for(const code of ['unavailable','source_changed','policy_changed','policy_missing','budget','malformed','policy_race','policy_unreadable','git_failed']){
   n.draft={include:['homeassistant'],exclude:[]};check({...fresh,tracked:null,tracking_eligible:false,encryption_eligible:false,encryption_code:code},true,false);
 }
 n.draft={include:['homeassistant'],exclude:[]};
 const ignored={...fresh,tracked:false,tracking_eligible:false,encryption_eligible:false,encryption_code:'ignored'};
 check(ignored,false,true);check(n.staleTreeRow(ignored),false,true);
 check({...ignored,tracked:true},false,true); // Ordinary staging is never ignore admission.
 check({...fresh,eligible:false,tracking_eligible:false,tracked:true,encryption_code:'unsafe'},false,true);
 n.treeBranches=new Map([['homeassistant',{items:[n.staleTreeRow(fresh)]}]]);
 n.syncEncryptionRows([{path:fresh.path,encryption_eligible:false,encryption_code:'ignored',encryption_reason:'Ignored by .gitignore'}],'fixed');
 check(n.treeBranches.get('homeassistant').items[0],false,true);
 n.syncEncryptionRows([{path:fresh.path,encryption_eligible:true,encryption_code:'',encryption_reason:''}],'fixed');
 check(n.treeBranches.get('homeassistant').items[0],true,false);
 """)


def test_selection_footer_reset_success_failure_unknown_and_late_projection():
    _diff_row_js(r"""
 global.columnBodyRenderer=()=>null;
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const source='a'.repeat(40),path='homeassistant/a.yaml';
 const make=()=>{const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:source,connection:'http',blocked:false,pending:false,config:{source,source_ready:true,confirmed:true,exact_file_selection:true,selection:{include:['homeassistant'],exclude:[],file_include:[],file_exclude:[]}},draft:{include:[],exclude:[],file_include:[],file_exclude:[path]},dirty:true,scopeDirty:true,renderRoot:{querySelectorAll:()=>[]},dispatchEvent:()=>{}});n.guardDiscard=(_d,perform)=>perform();n.encryptionLoad='loaded';n.encryptionStatus={ok:true,source,policy_complete:true,active:'key',keys:{key:'recipient'},files:[{path,encrypted:true,intended_encrypt:false,encryption_pending:true}]};n.treeBranches=new Map([['homeassistant',{items:[{path,kind:'file',eligible:true,encrypted:true,intended_encrypt:false,encryption_pending:true}]}]]);return n;};
 const status={ok:true,source,policy_complete:true,active:'key',keys:{key:'recipient'},selection_reset:true,plaintext_acknowledged:false,files:[{path,encrypted:true,intended_encrypt:true,encryption_pending:false}]};
 let n=make(),posts=0;assert(n.canRevertSelection());n.encryptionRequest=async(route,options)=>{if(route.endsWith('/reset')){posts++;assert.deepEqual(JSON.parse(options.body),{expected_source:source});return {response:{ok:true,status:200},value:{ok:true,reset:true,source}};}return {response:{ok:true},value:status};};
 await n.revertSelectionChanges();assert.equal(posts,1);assert.deepEqual(n.draft,n.config.selection);assert(!n.dirty && !n.scopeDirty);assert.equal(n.selectionResetState,'done');assert(n.selectionStatus().includes('Git and Home Assistant files are unchanged'));assert.equal(n.treeBranches.get('homeassistant').items[0].intended_encrypt,true);assert.equal(n.encryptionStatus.active,'key');
 n=make();n.encryptionRequest=async()=>({response:{ok:false,status:409},value:{ok:false,message:'Another operation requires recovery'}});const draft=n.draft;await n.revertSelectionChanges();assert.equal(n.draft,draft);assert(n.dirty);assert.equal(n.selectionResetState,'error');assert(n.selectionStatus().includes('requires recovery'));assert(n.encryptionStatus.files[0].encryption_pending);
 n.toggleTrackingFile('homeassistant/newer.yaml',true);const newer=JSON.stringify(n.draft);n.encryptionRequest=async()=>({response:{ok:true},value:status});await n.encryptionAction('status');assert.equal(JSON.stringify(n.draft),newer);assert(n.dirty);assert.notEqual(n.selectionResetState,'done');
 n=make();n.encryptionRequest=async()=>{throw Error('network failure');};await n.revertSelectionChanges();assert.equal(n.selectionResetState,'uncertain');assert(n.dirty && n.encryptionIntentUncertain);assert(!n.selectionStatus().includes('changes reverted.'));assert(n.canRevertSelection());
 const reload=allTemplates(n.structureTemplate(false)).find(t=>t.strings.some(part=>part.includes('data-testid="reload-selection-status"')));assert(reload);assert.equal(valueAfter(reload,'?disabled'),false);
 const held=JSON.stringify(n.draft);n.toggleTrackingFile('homeassistant/another.yaml',true);n.toggleFolder('homeassistant',true);assert.equal(JSON.stringify(n.draft),held);assert.equal(n.selectionResetState,'uncertain');assert(n.selectionResetError);
 const lockedFile={path,kind:'file',eligible:true,tracking_eligible:true,tracked:true};assert.equal(valueAfter(n.treeCheckbox(lockedFile,false),'?disabled'),true);assert.equal(valueAfter(n.treeCheckbox({path:'homeassistant',kind:'directory',eligible:true,selectable:true},false),'?disabled'),true);
 let confirms=0;n.runCommand=()=>{confirms++;};await n.act('native_confirm_selection');assert.equal(confirms,0);
 assert(!n.finishSelectionReset({...status,source:'b'.repeat(40)}));assert(n.dirty);assert(!n.finishSelectionReset({...status,files:[]}));assert(n.dirty);assert(!n.finishSelectionReset({...status,files:[...status.files,...status.files]}));
 n.encryptionRequest=async()=>({response:{ok:true},value:status});await n.encryptionAction('status');assert.equal(n.selectionResetState,'done');assert(!n.dirty && !n.scopeDirty && !n.encryptionIntentUncertain);
 n=make();let reply;n.encryptionRequest=()=>new Promise(resolve=>reply=resolve);const pending=n.revertSelectionChanges();n.config={...n.config,source:'b'.repeat(40)};reply({response:{ok:true},value:{ok:true,reset:true,source}});await pending;assert(n.dirty);assert.notEqual(n.selectionResetState,'done');
 n=make();n.blocked=true;n.encryptionRequest=()=>{throw Error('must not dispatch');};await n.revertSelectionChanges();assert(n.dirty);assert.equal(n.encryptionOwner,null);
 """)


def test_intention_notice_uses_actual_preview_evidence_and_footer_has_single_action_row():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};global.columnBodyRenderer=()=>null;
 for(const preview of [false,true]){
  const n=new HaOpsNativePreview();Object.assign(n,{connection:'http',blocked:false,pending:false,config:{source:'fixed',confirmed:true,selection:{include:['homeassistant'],exclude:[]}},encryptionLoad:'loaded',encryptionStatus:{source:'fixed',active:'key',keys:{key:'recipient'},files:[]},renderRoot:{querySelectorAll:()=>[]},dispatchEvent:()=>{},previewEvidence:()=>preview});
  n.guardDiscard=(_d,perform)=>perform();n.encryptionRequest=async route=>({response:{ok:true},value:route.endsWith('/intention')?{ok:true}:{ok:true,source:'fixed',keys:{key:'recipient'},files:[{path:'homeassistant/a.yaml',encryption_pending:true,intended_encrypt:true,encrypted:false}]}});
  await n.encryptionAction('intention',{path:'homeassistant/a.yaml',enabled:true,confirmed:false});
  assert.equal(n.encryptionNotice,preview?'Previous Preview was cleared. Run a new Preview.':'');assert(n.selectionStatus().includes('Encryption changes are pending'));
  const footer=allTemplates(n.structureTemplate(false));const actions=footer.filter(t=>t.strings.some(part=>part.includes('class="selection-actions"')));assert.equal(actions.length,1);
  const literal=footer.map(t=>t.strings.join('')).join('');assert(literal.includes('<div class="tree-selection-footer"'));assert(footer.some(t=>t.strings.some(part=>part.includes('data-testid="source-readiness"'))));
  for(const label of ['Apply Selected Encryption','Revert Selection Changes','Confirm Selection Changes'])assert(literal.includes(label));
  assert(!literal.includes('Cancel Pending Encryption'));
 }
 """)


def test_reset_projection_requires_confirmed_selection_consistent_encrypt_state():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview(),source='a'.repeat(40),path='homeassistant/a.yaml';n.config={source,confirmed:true,selection:{include:['homeassistant'],exclude:[]}};n.selectionResetSource=source;n.draft={include:[],exclude:[]};n.dirty=true;n.selectionResetState='uncertain';n.dispatchEvent=()=>{};global.CustomEvent=class{};
 const status={ok:true,source,policy_complete:true,selection_reset:true,plaintext_acknowledged:false,keys:{},files:[{path,encrypted:true,intended_encrypt:false,encryption_pending:false}]};
 assert(!n.resetStatusConfirmed(status));assert(!n.finishSelectionReset(status));assert(n.dirty);assert.equal(n.selectionResetState,'uncertain');
 assert(!n.finishSelectionReset({...status,files:[{path,encrypted:false,intended_encrypt:true,encryption_pending:false}]}));assert(n.dirty);
 n.config.selection={include:['homeassistant'],exclude:[],file_include:[],file_exclude:[path]};
 assert(n.resetStatusConfirmed(status));assert(n.finishSelectionReset(status));assert(!n.dirty);assert.deepEqual(n.draft.file_exclude,[path]);
 """)


def test_source_readiness_preparation_epoch_blocks_interaction_and_ignores_late_success():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',isConnected:true,config:{source:'old',source_ready:false,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});
 let finish,calls=0,refreshes=0;n.runCommand=()=>{calls++;return new Promise(resolve=>finish=resolve);};
 n.encryptionAction=async()=>{n.encryptionLoad='loaded';n.observeLocalSelection({source:n.config.source,active:null,key_generation:0,policy_complete:true,files:[],keys:{}});};
 n.refreshTree=async()=>{refreshes++;n.treeBranches=new Map([['',{items:[],pages:1,size:0}]]);};
 const first=n.prepareSelectionSource();assert.equal(n.sourcePreparation,'preparing');assert(n.selectionHardBlocked());
 n.toggleFolder('homeassistant',false,true);assert.deepEqual(n.draft,{include:[],exclude:[]});
 await n.prepareSelectionSource();assert.equal(calls,1);
 n.invalidateSelectionSource('failed','Newer failure');finish({native_result:{source:'stale',source_ready:true}});await first;
 assert.equal(n.sourcePreparation,'failed');assert.equal(n.sourcePreparationError,'Newer failure');assert(!n.selectionSourceReady());assert.equal(refreshes,0);
 n.runCommand=async()=>{calls++;n.config={...n.config,source:'fresh',source_ready:true};return{native_result:{source:'fresh',source_ready:true,confirmed:true,prepared:true,selection:n.config.selection}};};
 await n.prepareSelectionSource();assert(n.selectionSourceReady());assert.equal(n.localSelectionBaseline.source,'fresh');assert.equal(calls,2);assert.equal(refreshes,1);
 n.updated(new Map());n.updated(new Map());assert.equal(calls,2);
 n.config={...n.config,save_operation:{phase:'recovery_required'}};await n.prepareSelectionSource();assert.equal(calls,2);
 """)


def test_source_readiness_cancelled_discard_stays_gated_without_auto_retry():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',blocked:false,pending:false,config:{source:'s',source_ready:true},sourcePreparation:'idle'});let decisions=0,commands=0;
 n.guardVoluntaryAction=()=>{decisions++;return false;};n.runCommand=()=>commands++;
 await n.prepareSelectionSource();assert.equal(decisions,1);assert.equal(commands,0);assert.equal(n.sourcePreparation,'waiting');assert(!n.selectionSourceReady());
 for(let i=0;i<3;i++)n.updated(new Map());assert.equal(decisions,1);assert.equal(commands,0);
 """)


def test_source_readiness_same_source_warning_and_unrelated_edit_keep_pending_intents():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const path='homeassistant/a.yaml',other='homeassistant/other.yaml';
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',config:{source:'s',source_ready:true,selection_proposal:true,exact_file_selection:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,action)=>action();
 const status={ok:true,source:'s',active:'key',key_generation:0,policy_complete:true,keys:{key:'recipient'},files:[{path,encrypted:true,key_id:'key',encryption_eligible:true}]};n.observeLocalSelection(status);n.setLocalEncryption(path,false,true);assert(!n.localSelectionError);assert(n.localPlaintext.has(path));
 n.runCommand=async()=>({native_result:{...n.config,source_ready:true}});n.encryptionAction=async()=>{n.observeLocalSelection(status);n.encryptionLoad='loaded';};n.refreshTree=async()=>{};
 await n.prepareSelectionSource();assert(n.selectionSourceReady());assert(!n.localPlaintext.size);assert.match(n.localSelectionError,/WARNING/);assert(n.dirty);assert(!n.saveReady());
 n.setLocalEncryption(path,true);n.localEncryption.set(path,{path,encrypted:true,key_id:'missing'});n.config={...n.config,selection:{version:1,include:[],exclude:[]}};n.observeLocalSelection({...status,active:'fresh',key_generation:1,policy_complete:true,keys:{fresh:'recipient'},files:[]});assert(n.localEncryption.has(path));assert.match(n.localSelectionError,/Track/);
 assert.equal(n.localEncryptionLabel({path}),'Encrypt selected; Track not selected');n.toggleTrackingFile(other,true);assert(n.localEncryption.has(path));assert.match(n.localSelectionError,/Track/);assert(n.dirty);
 // Explicitly choosing Track off for that path is the user's correction.
 n.toggleTrackingFile(path,false);assert(!n.localEncryption.has(path));
 """)


def test_source_readiness_rebases_only_explicit_offpage_deltas_and_clears_approvals():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'old',connection:'http',config:{source:'old',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});
 n.guardVoluntaryAction=(_d,action)=>action();
 const a='homeassistant/a.yaml',b='homeassistant/b.yaml',c='homeassistant/c.yaml',off='addon_configs/demo/offpage.yaml';
 n.observeLocalSelection({source:'old',active:'k1',key_generation:0,policy_complete:true,keys:{k1:'recipient'},files:[{path:a,encrypted:true,key_id:'k1'},{path:b,encrypted:true,key_id:'k1'}]});
 n.toggleTrackingFile(off,true);n.setLocalEncryption(a,false,true);assert(n.localPlaintext.has(a));
 n.saveReview={review_id:'old-review'};n.parentsAck=true;
 n.config={...n.config,source:'fresh',selection:{version:1,include:['homeassistant'],exclude:['homeassistant/server-new']}};
 n.observeLocalSelection({source:'fresh',active:'k2',key_generation:1,policy_complete:true,keys:{k1:'old',k2:'new'},files:[{path:a,encrypted:true,key_id:'k1'},{path:b,encrypted:true,key_id:'k2'},{path:c,encrypted:true,key_id:'k2'}]});
 assert.equal(n.localEncryption.get(a).encrypted,false);assert.equal(n.localEncryption.get(b).key_id,'k2');assert.equal(n.localEncryption.get(c).key_id,'k2');
 assert(n.fileSelected(off));assert(n.draft.exclude.includes('homeassistant/server-new'));assert.equal(n.localPlaintext.size,0);assert.equal(n.saveReview,null);assert.equal(n.parentsAck,false);assert.match(n.localSelectionError,/fresh plaintext WARNING/);
 const proposal=n.localSelectionProposal();assert.deepEqual(proposal.encryption.map(row=>row.path),[a,b,c]);assert.deepEqual(proposal.plaintext,[]);
 // A server-side already satisfied choice becomes clean rather than recreating the old policy.
 n.config={...n.config,source:'satisfied'};n.observeLocalSelection({source:'satisfied',active:'k2',key_generation:1,policy_complete:true,keys:{k2:'new'},files:[{path:b,encrypted:true,key_id:'k2'},{path:c,encrypted:true,key_id:'k2'}]});
 assert(!n.localSelectionError);assert.equal(n.localEncryption.get(b).key_id,'k2');assert.equal(n.localEncryption.get(a).encrypted,false);
 """)


def test_local_selection_draft_has_no_per_click_requests_and_freezes_complete_proposal():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.sourcePreparation='ready';n.sourcePreparedSource='source-a';n.config={source:'source-a',source_ready:true,prepared:true,confirmed:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]}};
 n.requestUpdate=()=>{};n.dispatchEvent=()=>{};n.invalidateResult=()=>{n.saveReview=null;n.cancelSaveConfirmation();};n.guardVoluntaryAction=(_d,action)=>action();
 const calls=[];n.runCommand=async(command,payload)=>{calls.push({command,payload});return {native_result:{purpose:'selection',source:'source-a',review_id:'r1',files:[],exclusions:[],parent_changes:[]}};};n.encryptionRequest=()=>{throw Error('Per-click network request');};n.openSaveConfirmation=()=>{};
 const outside='homeassistant/outside.yaml',path='homeassistant/new.yaml',other='homeassistant/other.yaml';
 const status={source:'source-a',active:'key',key_generation:7,policy_complete:true,files:[{path:outside,encrypted:true,key_id:'old-key',intended_encrypt:false,encryption_pending:true}],keys:{key:'recipient','old-key':'old-recipient'}};
 n.observeLocalSelection(status);assert.equal(n.dirty,false);assert.equal(n.localEncrypted(outside),false);
 n.treeBranches=new Map([['',{items:[{path,kind:'file'},{path:other,kind:'file'}],size:2,pages:1}]]);const items=n.visibleTreeRows(),row=items[1];
 n.toggleTrackingFile(path,true);assert.equal(n.dirty,true);assert.equal(n.confirmedTrack(path),true);assert.equal(n.pending,false);
 n.setLocalEncryption(path,true);assert.equal(n.localEncrypted(path),true);assert.equal(n.visibleTreeRows(),items);assert.equal(n.visibleTreeRows()[1],row);assert.deepEqual(calls,[]);
 const proposal=n.localSelectionProposal();assert.deepEqual(proposal.encryption,[{path,encrypted:true,key_id:'key'},{path:outside,encrypted:false,key_id:null}].sort((a,b)=>a.path.localeCompare(b.path)));
 // Status observations never overwrite desired encryption or inherit server intentions.
 n.observeLocalSelection({...status,files:[{...status.files[0],intended_encrypt:true,encryption_pending:false}]});assert.equal(n.localEncrypted(path),true);
 await n.reviewLocalSelection();assert.equal(calls.length,1);assert.equal(calls[0].command,'native_review_save');assert.deepEqual(calls[0].payload.proposal,proposal);
 n.toggleTrackingFile(path,false);assert.equal(n.localEncrypted(path),false);assert.equal(n.saveReview,null);assert.equal(n.dirty,false);
 n.toggleTrackingFile(other,true);await n.revertLocalSelection();assert.equal(calls.length,1);assert.equal(n.dirty,false);assert.equal(n.fileSelected(other),false);
 // Source drift preserves explicit tracking while the source gate blocks Apply.
 n.toggleTrackingFile(path,true);n.config={...n.config,source:'source-b'};n.observeLocalSelection({...status,source:'source-b',active:'next',key_generation:8});assert.equal(n.fileSelected(path),true);assert(!n.selectionSourceReady());
 await n.reviewLocalSelection();assert.equal(calls.length,1);n.sourcePreparedSource='source-b';await n.revertLocalSelection();assert.equal(n.localSelectionError,'');assert.equal(n.localSelectionBaseline.source,'source-b');assert.equal(n.fileSelected(path),false);
 """)


def test_local_selection_warning_subset_and_definite_policy_refusals():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview();n.connection='http';n.mode='structure';n.sourcePreparation='ready';n.sourcePreparedSource='s';n.config={source:'s',source_ready:true,prepared:true,confirmed:true,exact_file_selection:true,selection_proposal:true,selection:{include:['homeassistant'],exclude:[]}};n.requestUpdate=()=>{};n.dispatchEvent=()=>{};n.invalidateResult=()=>{};n.guardVoluntaryAction=(_d,action)=>action();
 const path='homeassistant/published.yaml';n.observeLocalSelection({source:'s',active:'key',key_generation:1,policy_complete:true,files:[{path,encrypted:true,key_id:'old',encryption_pending:true,intended_encrypt:false}]});
 assert.equal(n.localEncrypted(path),true);assert.equal(n.dirty,false);assert.equal(n.localSelectionProposal().encryption[0].key_id,'old');
 const ignored={path:'homeassistant/ignored.yaml',eligible:true,tracking_refused:true,encryption_code:'ignored'};
 const protectedRow={path:'homeassistant/.storage/auth',eligible:false,tracking_refused:true,encryption_code:'unsafe'};
 assert.equal(n.fileTrackSelected(ignored),false);assert.equal(n.fileTrackSelected(protectedRow),false);
 n.setLocalEncryption(path,false,true);assert.equal(n.localEncrypted(path),false);assert.deepEqual(n.localSelectionProposal().plaintext,[path]);
 n.toggleTrackingFile(path,false);assert.equal(n.localEncrypted(path),false);assert.deepEqual(n.localSelectionProposal().plaintext,[]);
 n.toggleTrackingFile(path,true);assert.equal(n.localEncrypted(path),true);assert.equal(n.localSelectionProposal().encryption.find(r=>r.path===path).key_id,'old');assert.equal(n.dirty,false);
 """)


def test_local_selection_review_cancel_error_and_known_final_acceptance_keep_baselines_separate():
    _diff_row_js(r"""
 const make=()=>{const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'s',connection:'http',blocked:false,pending:false,config:{source:'s',source_ready:true,prepared:true,confirmed:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.prepareSelectionSource=async()=>{await n.encryptionAction('status');n.sourcePreparedSource=n.config.source;n.sourcePreparation='ready';await n.refreshTree();};n.guardVoluntaryAction=(_d,action)=>action();n.observeLocalSelection({source:'s',active:null,key_generation:0,policy_complete:true,files:[]});return n;};
 const path='homeassistant/new.yaml';let n=make(),requests=[];n.toggleTrackingFile(path,true);
 global.columnBodyRenderer=()=>null;const rendered=allTemplates(n.structureTemplate(false)).map(t=>t.strings.join(' ')).join(' ');assert(rendered.includes('Apply Selection Changes'));assert(rendered.includes('Revert Selection Changes'));assert(!rendered.includes('Apply Selected Encryption'));assert(!rendered.includes('Confirm Selection Changes'));assert(!rendered.includes('Confirm Tracking Selection'));
 n.runCommand=async(command,payload)=>{requests.push(command);return {native_result:{purpose:'selection',source:'s',review_id:'r1',branch:'main',subject:n.saveSubject,files:[],exclusions:[],parent_changes:[],scope_changed:true}};};
 await n.reviewLocalSelection();assert(n.saveConfirmation);assert(n.currentSaveConfirmation(n.saveConfirmation));assert.equal(n.dirty,true);assert.equal(n.localSelectionBaseline.selection.file_include,undefined);
 n.cancelSaveConfirmation();assert.equal(n.fileSelected(path),true);assert.equal(n.dirty,true);assert.deepEqual(requests,['native_review_save']);
 n.runCommand=async()=>{throw Error('Rejected complete proposal');};await n.reviewLocalSelection();assert.equal(n.fileSelected(path),true);assert.equal(n.dirty,true);assert.equal(n.error,'Rejected complete proposal');
 n.runCommand=async(command,payload)=>command==='native_review_save'?{native_result:{purpose:'selection',source:'s',review_id:'r2',branch:'main',subject:n.saveSubject,files:[],exclusions:[],parent_changes:[],scope_changed:true}}:{native_result:{published:true,commit:'next',message:'Selection changes applied to Git'}};
 await n.reviewLocalSelection();const context=n.saveConfirmation;let refreshed=0;
 n.encryptionAction=async()=>{n.config={...n.config,source:'next',selection:n.canonicalSelection()};n.publishEncryptionStatus({policy_complete:true,source:'next',active:null,key_generation:0,policy_complete:true,files:[]});};n.refreshTree=async()=>refreshed++;
 await n.confirmSave(context,{type:'confirm'});n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));assert.equal(n.dirty,false);assert.equal(n.localSelectionBaseline.source,'next');assert.equal(n.fileSelected(path),true);assert.equal(refreshed,1);assert.equal(n.encryptionFeedback.phase,'published');
 // Unknown outcomes never adopt the working draft or turn an absent result into success.
 n.toggleTrackingFile(path,false);n.runCommand=async()=>({native_result:{purpose:'selection',source:'next',review_id:'r3',branch:'main',subject:n.saveSubject,files:[],exclusions:[path],parent_changes:[],scope_changed:true}});
 await n.reviewLocalSelection();const unknown=n.saveConfirmation;n.runCommand=async()=>{throw Error('Response lost');};n.encryptionAction=async()=>{};await n.confirmSave(unknown,{type:'confirm'});assert(n.dirty);assert.equal(n.localSelectionBaseline.source,'next');assert.equal(n.localSelectionBaseline.selection.file_include[0],path);assert.equal(n.encryptionFeedback.phase,'unknown');
 // A known success refreshes index facts even when status adoption finishes later.
 n=make();n.toggleTrackingFile(path,true);n.runCommand=async()=>({native_result:{purpose:'selection',source:'s',review_id:'late',branch:'main',subject:n.saveSubject,files:[],exclusions:[],parent_changes:[],scope_changed:true}});await n.reviewLocalSelection();const late=n.saveConfirmation;n.runCommand=async()=>({native_result:{published:true,commit:'late-source'}});n.encryptionAction=async()=>{};refreshed=0;n.refreshTree=async()=>refreshed++;await n.confirmSave(late,{type:'confirm'});n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));assert.equal(refreshed,1);assert(!n.dirty);assert.equal(n.localSelectionBaseline.source,'late-source');assert.equal(n.localAcceptedCommit,'late-source');
 n.config={...n.config,source:'late-source',selection:n.canonicalSelection()};n.observeLocalSelection({source:'late-source',active:null,key_generation:0,policy_complete:true,files:[]});assert.equal(n.dirty,false);
 // Accepted warning-only finalization is known success even without a new Git commit.
 const core='homeassistant/.storage/core.config_entries';n.toggleTrackingFile(core,true);n.setLocalEncryption(core,false,true);n.runCommand=async()=>({native_result:{purpose:'selection',source:'late-source',review_id:'ack',branch:'main',subject:n.saveSubject,files:[],exclusions:[],parent_changes:[],scope_changed:true}});await n.reviewLocalSelection();const ack=n.saveConfirmation;n.runCommand=async()=>({native_result:{published:false,selection_applied:true,commit:'late-source',message:'Selection accepted; Git unchanged'}});n.encryptionAction=async()=>{n.config={...n.config,selection:n.canonicalSelection()};n.observeLocalSelection({source:'late-source',active:null,key_generation:0,policy_complete:true,files:[]});};await n.confirmSave(ack,{type:'confirm'});n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));assert.equal(n.dirty,false);assert.equal(n.encryptionFeedback.phase,'published');
 """)


def test_local_selection_inspect_releases_owned_pending_before_real_status_and_tree_refresh():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};global.dispatchEvent=()=>{};
 const path='homeassistant/new.yaml';
 const make=()=>{const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'before',connection:'http',blocked:false,pending:false,config:{source:'before',source_ready:true,prepared:true,confirmed:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]},save_operation:{operation_id:'owned',inspect_available:true}},dispatchEvent:()=>{},requestUpdate:()=>{},encryptionLoad:'empty'});n.guardVoluntaryAction=(_d,action)=>action();n.observeLocalSelection({source:'before',active:null,key_generation:0,policy_complete:true,files:[]});n.toggleTrackingFile(path,true);return n;};
 for(const noCommit of [false,true]){
  const n=make();let finish,inspections=0,statuses=0,trees=0;
  n.runCommand=async(command,payload)=>{if(command==='native_prepare')return {native_result:{...n.config,source_ready:true}};assert.equal(command,'native_inspect_save');assert.deepEqual(payload,{operation_id:'owned'});inspections++;assert(n.pending);return new Promise(resolve=>finish=resolve);};
  // Use the production encryptionAction method, including its pending guard,
  // owner, request fence, complete status projection and baseline adoption.
  n.encryptionRequest=async(route)=>{statuses++;assert.equal(route,'encryption/status');assert.equal(n.pending,false);assert(n.encryptionOwner);return {response:{ok:true},value:{ok:true,source:noCommit?'before':'after',active:null,key_generation:0,policy_complete:true,keys:{},files:[]}};};
  n.refreshTree=async()=>{trees++;assert.equal(statuses,1);assert.equal(n.dirty,false);assert.equal(n.localSelectionBaseline.source,noCommit?'before':'after');};
  const inspection=n.inspectSave();assert(n.pending);assert.equal(n.canRevertSelection(),false);await n.inspectSave();assert.equal(inspections,1);assert.equal(statuses,0);assert(n.dirty);
  n.config={...n.config,source:noCommit?'before':'after',selection:n.canonicalSelection(),save_operation:null};finish({ok:true,native_result:noCommit?{published:false,selection_applied:true,commit:'before'}:{published:true,commit:'after'}});await inspection;n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));
  assert.equal(n.pending,false);assert.equal(statuses,1);assert.equal(trees,1);assert.equal(n.localAcceptedCommit,null);assert.equal(n.dirty,false);assert.equal(n.fileSelected(path),true);assert.equal(n.encryptionOwner,null);
 }
 for(const outcome of ['failed','unknown','rejected','disconnected','detached','new-operation','new-source']){
  const n=make();let finish,statuses=0,trees=0;
  n.runCommand=()=>new Promise((resolve,reject)=>finish=value=>outcome==='rejected'?reject(Error('Inspection unavailable')):resolve(value));
  n.encryptionRequest=async()=>{statuses++;throw Error('No status for failed, unknown, or obsolete inspection');};n.refreshTree=async()=>trees++;
  const inspection=n.inspectSave();const baseline=JSON.stringify(n.localSelectionBaseline);
  if(outcome==='disconnected')n.connection='disconnected';
  if(outcome==='detached')n.isConnected=false;
  if(outcome==='new-operation')n.config={...n.config,save_operation:{operation_id:'another',inspect_available:true}};
  if(outcome==='new-source')n.config={...n.config,source:'foreign'};
  if(outcome==='new-draft'){n.draft={...n.draft,file_include:[path,'homeassistant/later.yaml']};n.localSelectionRevision++;}
  finish(outcome==='failed'?{ok:false,native_result:{published:true,commit:'after'}}:outcome==='unknown'?{ok:true,native_result:{published:false,message:'Inspection is still uncertain'}}:{ok:true,native_result:{published:true,commit:'after'}});await inspection;n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));
  assert.equal(n.pending,false);assert.equal(statuses,0,outcome);assert.equal(trees,0,outcome);assert.equal(JSON.stringify(n.localSelectionBaseline),baseline,outcome);assert(n.dirty,outcome);assert.equal(n.localAcceptedCommit,null,outcome);
 }
 for(const outcome of ['status-failure','late-status-draft','late-status-source']){
  const n=make();let finish,finishStatus,statuses=0,trees=0;n.runCommand=(command)=>command==='native_prepare'?Promise.resolve({native_result:{...n.config,source_ready:true}}):new Promise(resolve=>finish=resolve);
  n.encryptionRequest=()=>{statuses++;return new Promise((resolve,reject)=>finishStatus=()=>outcome==='status-failure'?reject(Error('Status unavailable')):resolve({response:{ok:true},value:{ok:true,source:'after',active:null,key_generation:0,policy_complete:true,keys:{},files:[]}}));};n.refreshTree=async()=>trees++;
  const inspection=n.inspectSave(),baseline=JSON.stringify(n.localSelectionBaseline);
  n.config={...n.config,source:'after',selection:n.canonicalSelection(),save_operation:null};finish({ok:true,native_result:{published:true,commit:'after'}});await inspection;n.updated(new Map());await new Promise(resolve=>setImmediate(resolve));assert.equal(statuses,1);assert.equal(n.pending,false);assert(n.encryptionOwner);
  if(outcome==='late-status-draft'){n.draft={...n.draft,file_include:[path,'homeassistant/later.yaml']};n.localSelectionChanged();}
  if(outcome==='late-status-source')n.config={...n.config,source:'foreign'};
  finishStatus();await new Promise(resolve=>setImmediate(resolve));assert(n.dirty,outcome);if(outcome==='late-status-draft'){assert.equal(n.localSelectionBaseline.source,'after');assert.deepEqual(n.localSelectionBaseline.selection.file_include,[path]);}else assert.equal(JSON.stringify(n.localSelectionBaseline),baseline,outcome);assert.equal(n.encryptionOwner,null);assert.equal(trees,outcome==='late-status-draft'?1:0);
  if(outcome==='late-status-draft'){assert(n.fileSelected('homeassistant/later.yaml'));assert(!n.localSelectionError);assert.equal(n.localAcceptedCommit,null);}
 }
 """)


def test_selection_diagnostic_review_keeps_safe_feedback_draft_and_admission_distinct():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};global.columnBodyRenderer=()=>null;
 for(const phase of ['pre_effect','local_effect','unknown','published_recovery_required']){
  const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'s',connection:'http',blocked:false,pending:false,config:{source:'s',source_ready:true,prepared:true,confirmed:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,action)=>action();n.observeLocalSelection({source:'s',active:null,key_generation:0,policy_complete:true,files:[]});const path='homeassistant/new.yaml';n.toggleTrackingFile(path,true);
  const row={path,kind:'file',eligible:true,tracking_eligible:true,encryption_eligible:true};n.treeBranches=new Map([['homeassistant',{items:[row]}]]);
  const feedback={schema:1,phase,code:'policy_changed',eligibility:false,path,reason:'Policy changed',action:'Reload the App, then reselect pending choices.',stage:'proposal_validation',command_id:'ref',context:{error_type:'RuntimeError'},message:'The confirmed baseline changed. Reload the App, then reselect pending choices. Code: policy_changed. Stage: proposal_validation. Reference: ref.'};
  n.runCommand=async()=>{const error=Error(feedback.message);error.encryptionFeedback=feedback;throw error;};const draft=JSON.stringify(n.draft);await n.reviewLocalSelection();
  assert.equal(n.encryptionFeedback,feedback);assert.equal(n.error,'');assert.equal(JSON.stringify(n.draft),draft);assert(n.dirty);assert.equal(n.treeBranches.get('homeassistant').items[0],row);assert.equal(row.encryption_eligible,true);
  const rendered=allTemplates(n.structureTemplate(false));const warning=rendered.find(t=>t.strings.some(part=>part.includes('data-testid="encryption-publication-feedback"')));assert(warning);assert(warning.values.includes(feedback.message));assert(rendered.some(t=>t.strings.some(part=>part.includes('severity="warning"'))));
 }
 """)


def test_action_log_orders_legacy_component_details_before_owned_terminal():
    source=SOURCE.read_text();log=source[source.index('class HaOpsLog extends'):source.index('customElements.define("ha-ops-log"')]
    script="const assert=require('node:assert/strict');class LitElement{};const css=()=>'',html=()=>'',nothing=null;\n"+log+"""
const page=new HaOpsLog();page.writeWarnings=[];page.lineAction='disk_usage';page.status='running';page.lineContext='owned';page.lines=['Checking disk usage.'];
page.actionEvents=[{event_id:'intent',action_id:'action',action:'disk_usage',outcome:'intent',message:'Intent'}];page.willUpdate();
const failure={event_id:'failed',action_id:'action',action:'disk_usage',outcome:'failed',message:'Failed\\nFailure hierarchy',feedback:{message:'Safe failure'}};
page.actionEvents.push(failure);page.status='error';page.lines=['Checking disk usage.','Optional component result','Safe failure'];page.willUpdate();page.willUpdate();
const texts=page.logEntries.map(row=>row.text);assert(texts.indexOf('Checking disk usage.')<texts.indexOf(failure.message));assert(texts.indexOf('Optional component result')<texts.indexOf(failure.message));assert(!texts.includes('Safe failure'));assert.equal(texts.filter(row=>row===failure.message).length,1);
page.previewLog=true;page.lines=['New Preview'];page.lineAction='native_preview';page.willUpdate();assert(page.logEntries.some(row=>row.actionEvent==='failed'));
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=5)
    assert result.returncode==0,result.stderr


def test_repeated_clear_retains_bounded_provenance_and_shows_new_same_owner_rows():
    source=SOURCE.read_text();log=source[source.index('class HaOpsLog extends'):source.index('customElements.define("ha-ops-log"')]
    script="const assert=require('node:assert/strict');class LitElement{};const css=()=>'',html=()=>'',nothing=null;\n"+log+"""
const page=new HaOpsLog();page.lines=[];page.displayEpoch=0;page.writeWarnings=[{operation_id:'old',at:'2027-01-01T10:00:00Z',active:true}];page.operation={operation_id:'old'};page.journal=[{at:'2027-01-01T10:00:01Z',phase:'done'}];page.applyOutcome={command_id:'old',message:'Earlier Apply completed'};page.actionEvents=[{event_id:'old-event',sequence:1,action:'native_apply',outcome:'succeeded',message:'Old canonical result'}];page.willUpdate();assert.equal(page.logEntries.length,4);
page.displayEpoch=1;page.willUpdate();assert.equal(page.logEntries.length,0);page.displayEpoch=2;page.willUpdate();assert.equal(page.logEntries.length,0);
page.journal.push({at:'2027-01-01T10:00:01Z',phase:'configuration_verified'});page.applyOutcome={command_id:'old',message:'New actual inspection result'};page.actionEvents.push({event_id:'new-event',sequence:2,action:'native_inspect_apply',outcome:'succeeded',message:'New canonical result'});page.willUpdate();assert.equal(page.logEntries.length,3);assert(page.logEntries.some(row=>row.text==='New canonical result'));
for(let index=3;index<100;index++){page.displayEpoch=index;page.willUpdate();assert.equal(page.logEntries.length,0);assert(page.clearedActionIds.size<=256);assert(page.clearedJournalBoundary.size<=256);assert(page.clearedWarningIds.size<=256);}
page.journal.push({at:'2027-01-01T10:00:02Z',phase:'ready'});page.willUpdate();assert.equal(page.logEntries.length,1);
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=5)
    assert result.returncode==0,result.stderr


def test_plain_clear_repeated_absent_reappeared_and_reload_provenance():
    source=SOURCE.read_text();log=source[source.index('class HaOpsLog extends'):source.index('customElements.define("ha-ops-log"')]
    script="const assert=require('node:assert/strict');class LitElement{};const css=()=>'',html=()=>'',nothing=null;\n"+log+"""
const page=new HaOpsLog();page.writeWarnings=[];page.lines=['Previous component failure detail'];page.lineContext='same owner';page.lineAction='disk_usage';page.status='error';page.displayEpoch=0;page.willUpdate();assert.equal(page.logEntries.length,1);
page.displayEpoch=1;page.willUpdate();assert.equal(page.logEntries.length,0);page.displayEpoch=2;page.willUpdate();assert.equal(page.logEntries.length,0);
page.lines=[];page.displayEpoch=3;page.willUpdate();page.lines=['Previous component failure detail'];page.willUpdate();assert.equal(page.logEntries.length,0);
page.lines.push('Genuinely new same-owner detail');page.willUpdate();assert.deepEqual(page.logEntries.map(row=>row.text),['Genuinely new same-owner detail']);
const reload=new HaOpsLog();reload.lines=['Previous component failure detail'];reload.writeWarnings=[];reload.plainReport='a'.repeat(64);reload.clearedPlainReports=['a'.repeat(64)];reload.displayEpoch=3;reload.willUpdate();assert.equal(reload.logEntries.length,0);reload.plainReport='b'.repeat(64);reload.lines=['Fresh same-owner business report'];reload.willUpdate();assert.equal(reload.logEntries[0].text,'Fresh same-owner business report');
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=5)
    assert result.returncode==0,result.stderr


def test_satisfied_tracking_choice_does_not_resurrect_on_next_source():
 _diff_row_js(r"""
 const n=new HaOpsNativePreview(),path='homeassistant/a.yaml';Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s1',config:{source:'s1',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();
 const status=source=>({source,active:null,key_generation:0,policy_complete:true,keys:{},files:[]});n.observeLocalSelection(status('s1'));n.toggleTrackingFile(path,true);assert(n.dirty);
 n.config={...n.config,source:'s2',selection:{version:2,include:[],exclude:[],file_include:[path],file_exclude:[]}};n.observeLocalSelection(status('s2'));assert.equal(n.dirty,false,'the first refreshed baseline satisfies intention');
 n.config={...n.config,source:'s3',selection:{version:1,include:[],exclude:[]}};n.observeLocalSelection(status('s3'));
 assert.equal(n.localSelectionError,'','clean satisfied intention must not revive on a later source');assert.equal(n.dirty,false);
 """)

def test_old_preparation_response_cannot_override_new_source_snapshot():
 _diff_row_js(r"""
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',source:'old',config:{source:'old',source_ready:false,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});
 let finish,treeReads=0;n.runCommand=()=>new Promise(resolve=>finish=resolve);n.encryptionAction=async()=>{n.encryptionLoad='empty';n.encryptionStatus={source:'new',active:null,key_generation:0,policy_complete:true,keys:{},files:[]};};n.refreshTree=async()=>{treeReads++;};
 const pending=n.prepareSelectionSource(true);assert.equal(n.sourcePreparation,'preparing');const old=n.config;n.config={...n.config,source:'new',source_ready:false};n.updated(new Map([['config',old]]));
 finish({native_result:{source:'old',source_ready:true,selection:{version:1,include:[],exclude:[]}}});await pending;
 assert(!n.selectionSourceReady(),JSON.stringify({source:n.config.source,source_ready:n.config.source_ready,preparation:n.sourcePreparation,treeReads}));assert.equal(n.config.source,'new','old preparation must not overwrite newer current source');assert.equal(treeReads,0);
 """)


def test_unready_key_catalog_does_not_replace_complete_encryption_baseline():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview(),a='homeassistant/a.yaml';Object.assign(n,{mode:'structure',sourcePreparation:'ready',sourcePreparedSource:'old',connection:'http',config:{source:'old',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,action)=>action();
 const status={source:'old',active:'k',key_generation:0,policy_complete:true,keys:{k:'recipient'},files:[{path:a,encrypted:true,key_id:'k',encryption_eligible:true}]};
 n.observeLocalSelection(status);n.setLocalEncryption(a,false,true);assert.equal(n.localEncryption.get(a).encrypted,false);
 n.config={...n.config,source_ready:false};n.invalidateSelectionSource('failed','Source changed');
 // This is the actual encryption/status shape while source_ready is false.
 n.observeLocalSelection({...status,policy_complete:false,files:[]});assert.equal(n.localEncryption.get(a).encrypted,false);assert.equal(n.localSelectionBaseline.encryption.length,1);
 n.config={...n.config,source:'fresh',source_ready:true};
 n.observeLocalSelection({...status,source:'fresh'});
 assert.equal(n.localEncryption.get(a).encrypted,false);
 assert.match(n.localSelectionError,/WARNING/);assert.equal(n.dirty,true);
""")


def test_settled_prepare_failure_loads_independent_catalog_without_complete_policy():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',config:{source:'old',source_ready:false},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();n.runCommand=async()=>{throw Error('Fixture Git fetch unavailable');};
 let reads=0,creates=0;n.encryptionRequest=async(route)=>{if(route==='encryption/create')creates++;else reads++;return {response:{ok:true},value:{ok:true,policy_complete:false,source:'old',key_generation:0,keys:{},active:null,files:[]}};};
 await n.prepareSelectionSource();assert.equal(n.sourcePreparation,'failed');assert(!n.selectionSourceReady());assert.equal(n.sourcePreparationOwner,null);assert.equal(n.encryptionLoad,'empty');assert.equal(reads,1);
 await n.encryptionAction('create',{});assert.equal(creates,1);assert.equal(reads,2);assert(!n.selectionSourceReady());assert(!n.localSelectionBaseline);
 """)


def test_known_selection_acceptance_defers_one_prepare_until_parent_block_releases():
    _diff_row_js(r"""
 global.CustomEvent=class{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
 for(const outcome of ['published','newer-published','noop','inspect','newer-inspect','unknown']){
 const n=new HaOpsNativePreview(),path='homeassistant/a.yaml';Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',config:{source:'s',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:[],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();n.observeLocalSelection({source:'s',policy_complete:true,key_generation:0,files:[],active:null,keys:{}});n.toggleTrackingFile(path,true);
 const issuedRevision=n.localSelectionRevision;let preparations=0;n.prepareSelectionSource=async()=>{preparations++;n.sourcePreparation='preparing';};n.encryptionAction=async()=>{};
 if(outcome.includes('inspect')){
 n.config={...n.config,save_operation:{operation_id:'owned',inspect_available:true}};n.runCommand=async()=>{n.blocked=true;if(outcome.startsWith('newer')){n.draft={...n.draft,file_include:[path,'homeassistant/later.yaml']};n.localSelectionRevision++;}n.config={...n.config,source:'next',source_ready:false,save_operation:null};return {ok:true,native_result:{published:true,commit:'next'}};};await n.inspectSave();
 }else{
 n.runCommand=async()=>({native_result:{purpose:'selection',source:'s',review_id:'r',files:[],exclusions:[],parent_changes:[],scope_changed:true}});await n.reviewLocalSelection();const context=n.saveConfirmation;
 n.runCommand=async()=>{n.blocked=true;if(outcome.startsWith('newer')){n.draft={...n.draft,file_include:[path,'homeassistant/later.yaml']};n.localSelectionRevision++;}if(outcome==='unknown')throw Error('Response lost');n.config={...n.config,source:outcome==='noop'?'s':'next',source_ready:false};return {native_result:{published:outcome.endsWith('published'),selection_applied:true,commit:n.config.source}};};await n.confirmSave(context,{type:'confirm'});
 }
 assert.equal(preparations,0);n.updated(new Map());assert.equal(preparations,0);
 n.blocked=false;n.updated(new Map([['blocked',true]]));assert.equal(preparations,outcome==='unknown'?0:1);n.updated(new Map());assert.equal(preparations,outcome==='unknown'?0:1);
 if(outcome!=='unknown'){assert.equal(n.localAcceptedCommit,outcome==='noop'?'s':'next');assert.equal(n.localAcceptedRevision,issuedRevision);if(outcome.startsWith('newer'))assert(n.fileSelected('homeassistant/later.yaml'));}
 }
 """)


def test_known_own_publication_retires_consumed_intent_before_later_source():
 _diff_row_js(r"""
 const n=new HaOpsNativePreview(),path='homeassistant/a.yaml';Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',config:{source:'s',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{},encryptionLoad:'loaded'});n.guardVoluntaryAction=(_d,a)=>a();
 const status=source=>({source,policy_complete:true,active:'key',key_generation:0,keys:{key:'recipient'},files:[]});n.observeLocalSelection(status('s'));n.encryptionLoad='loaded';n.setLocalEncryption(path,true);assert(n.dirty);
 n.runCommand=async()=>({native_result:{purpose:'selection',source:'s',review_id:'r',files:[],exclusions:[],parent_changes:[],scope_changed:false}});await n.reviewLocalSelection();const confirmation=n.saveConfirmation;assert(confirmation);
 n.runCommand=async()=>{n.config={...n.config,source:'own',source_ready:false};return{native_result:{published:true,commit:'own'}};};n.encryptionAction=async()=>{};await n.confirmSave(confirmation,{type:'confirm'});assert.equal(n.localAcceptedCommit,'own');
 // The later remote commit has independently removed encryption from A.
 // No local edit occurs after the confirmed own publication.
 n.config={...n.config,source:'later',source_ready:true};n.observeLocalSelection(status('later'));
 assert.equal(n.dirty,false,JSON.stringify({error:n.localSelectionError,proposal:n.localSelectionProposal(),accepted:n.localAcceptedCommit}));assert.equal(n.localEncrypted(path),false);
 """)


def test_issued_selection_consumption_uses_reviewed_effects_and_only_newer_choices():
    _diff_row_js(r"""
 const A='homeassistant/a.yaml',B='homeassistant/outside.yaml',C='homeassistant/c.yaml';
 for(const newer of ['none','revision-only','B','A','untrack','satisfied']){
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',selectionRoute:'route',config:{source:'s',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:2,include:[],exclude:[],file_include:[A],file_exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();
 const status=(source,files)=>({source,policy_complete:true,active:'k',key_generation:0,keys:{k:'recipient'},files});n.observeLocalSelection(status('s',[{path:B,encrypted:true,key_id:'k'}]));n.encryptionLoad='loaded';n.setLocalEncryption(A,true);
 const review={purpose:'selection',source:'s',scope_document:JSON.stringify(n.canonicalSelection()),files:[{path:A}],exclusions:[]};const issue=n.captureSelectionIssue({original:review});n.localSelectionIssue=issue;issue.operationId='actual-operation';
 if(newer==='B'){n.toggleTrackingFile(C,true);n.setLocalEncryption(C,true);}
 if(newer==='A' || newer==='satisfied')n.setLocalEncryption(A,false,true);
 if(newer==='untrack')n.toggleTrackingFile(A,false);
 if(newer==='revision-only')n.localSelectionRevision++;
 assert(n.consumeSelectionIssue(issue,{published:true,commit:'own'}));assert(issue.consumed);assert(n.localSelectionBaseline.encryption.some(row=>row.path===B),'Unselected published B is preserved despite proposal B=false');assert(!n.localPlaintext.size);
 if(newer==='A' || newer==='satisfied')assert.match(n.localSelectionError,/WARNING/);
 if(newer==='untrack'){assert(!n.fileSelected(A));assert(!n.localSelectionError);}
 const selection=n.localSelectionBaseline.selection;n.config={...n.config,source:'later',selection};n.observeLocalSelection(status('later',[{path:B,encrypted:true,key_id:'k'},...(newer==='A'?[{path:A,encrypted:true,key_id:'k'}]:[])]));
 assert.equal(n.localEncrypted(A),false);assert.equal(n.dirty,['B','A','untrack'].includes(newer),newer);
 if(newer==='B'){assert(n.localEncrypted(C));assert(!n.localEncrypted(A));}
 if(newer==='A')assert.match(n.localSelectionError,/WARNING/);
 n.toggleTrackingFile('homeassistant/post-success.yaml',true);const before=JSON.stringify(n.localSelectionProposal());assert(!n.consumeSelectionIssue(issue,{published:true,commit:'own'}));assert.equal(JSON.stringify(n.localSelectionProposal()),before);
 }
 """)


def test_issue_unknown_stale_owner_route_and_matching_inspect_are_not_inferred():
    _diff_row_js(r"""
 const path='homeassistant/a.yaml';
 const make=()=>{const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',selectionRoute:'route',config:{source:'s',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();n.observeLocalSelection({source:'s',policy_complete:true,active:'k',key_generation:0,keys:{k:'recipient'},files:[]});n.setLocalEncryption(path,true);return n;};
 for(const refusal of ['unknown','not-published','stale-route','stale-owner','disconnected']){const n=make(),issue=n.captureSelectionIssue({original:{purpose:'selection',source:'s',files:[{path}],exclusions:[]}});n.localSelectionIssue=issue;const before=JSON.stringify(n.localSelectionProposal());if(refusal==='stale-route')n.selectionRoute='other';if(refusal==='stale-owner')n.localSelectionIssue={};if(refusal==='disconnected')n.selectionClientEpoch=1;assert(!n.consumeSelectionIssue(issue,refusal==='unknown'?{}:refusal==='not-published'?{published:false,commit:'s'}:{published:true,commit:'own'}));assert.equal(JSON.stringify(n.localSelectionProposal()),before);assert(!issue.consumed);}
 for(const bound of [false,true]){const n=make(),issue=n.captureSelectionIssue({original:{purpose:'selection',source:'s',files:[{path}],exclusions:[]}});n.localSelectionIssue=issue;issue.operationId=bound?'op':'other';n.config={...n.config,save_operation:{operation_id:'op',inspect_available:true}};n.runCommand=async()=>({ok:true,native_result:{published:true,commit:'own'}});await n.inspectSave();assert.equal(issue.consumed,bound);assert.equal(n.dirty,!bound);}
 const n=make(),issue=n.captureSelectionIssue({original:{purpose:'selection',source:'s',files:[{path}],exclusions:[]}});n.localSelectionIssue=issue;assert(n.consumeSelectionIssue(issue,{selection_applied:true,published:false,commit:'s'}));assert(!n.dirty);
 const excluded=make();excluded.localSelectionBaseline.encryption=[{path:'homeassistant/outside.yaml',encrypted:true,key_id:'k'}];excluded.localEncryption.set('homeassistant/outside.yaml',{path:'homeassistant/outside.yaml',encrypted:true,key_id:'k'});const removal=excluded.captureSelectionIssue({original:{purpose:'selection',source:'s',files:[{path}],exclusions:['homeassistant/outside.yaml']}});excluded.localSelectionIssue=removal;assert(excluded.consumeSelectionIssue(removal,{published:true,commit:'own'}));assert(!excluded.localSelectionBaseline.encryption.some(row=>row.path==='homeassistant/outside.yaml'));
 """)


def test_supported_folder_rule_count_does_not_disable_known_issue_consumption():
 _diff_row_js(r"""
 const n=new HaOpsNativePreview(),path='homeassistant/chosen/a.yaml';Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',config:{source:'s',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant/chosen',...Array.from({length:2000},(_,i)=>'homeassistant/folder-'+i)],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{},encryptionLoad:'loaded'});n.guardVoluntaryAction=(_d,a)=>a();
 const status=source=>({source,policy_complete:true,active:'key',key_generation:0,keys:{key:'recipient'},files:[]});n.observeLocalSelection(status('s'));n.encryptionLoad='loaded';n.setLocalEncryption(path,true);assert(n.dirty);
 n.runCommand=async()=>({native_result:{purpose:'selection',source:'s',review_id:'r',scope_document:JSON.stringify(n.canonicalSelection()),files:[{path}],exclusions:[],parent_changes:[],scope_changed:false}});await n.reviewLocalSelection();const confirmation=n.saveConfirmation;assert(confirmation);
 n.runCommand=async()=>{n.config={...n.config,source:'own',source_ready:false};return{native_result:{published:true,commit:'own'}};};n.encryptionAction=async()=>{};await n.confirmSave(confirmation,{type:'confirm'});
 // The later remote commit has independently removed encryption from A.
 // No local edit occurs after the confirmed own publication.
 n.config={...n.config,source:'later',source_ready:true};n.observeLocalSelection(status('later'));
 assert.equal(n.dirty,false,JSON.stringify({error:n.localSelectionError,dirty:n.dirty,encrypted:n.localEncrypted(path),hasIssue:Boolean(n.localSelectionIssue),rules:n.draft.include.length}));assert.equal(n.localEncrypted(path),false);
 """)


def test_issue_capture_reuses_admitted_scope_exclusion_and_effective_cache_domains():
    _diff_row_js(r"""
 const n=new HaOpsNativePreview(),A='homeassistant/a.yaml';Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:'s',config:{source:'s',source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();n.observeLocalSelection({source:'s',policy_complete:true,active:'k',key_generation:0,keys:{k:'recipient'},files:[]});n.setLocalEncryption(A,true);
 const folder={version:1,include:['homeassistant'],exclude:Array.from({length:2001},(_,i)=>'homeassistant/gone'+i)};
 for(const scope of [folder,{...folder,version:2,file_include:[],file_exclude:[]}]){const issue=n.captureSelectionIssue({original:{purpose:'selection',source:'s',files:[{path:A}],exclusions:[],scope_document:JSON.stringify(scope)}});assert(issue);assert.equal(issue.captured.selection.version,1);}
 assert(!n.captureSelectionIssue({original:{purpose:'selection',files:[],exclusions:[],scope_document:JSON.stringify({...folder,version:2,file_include:[A],file_exclude:[]})}}));
 assert(!n.captureSelectionIssue({original:{purpose:'selection',files:[],exclusions:[],scope_document:' '.repeat(1024*1024+1)}}));
 const exact=count=>({version:2,include:['homeassistant'],exclude:[],file_include:Array.from({length:count},(_,i)=>'homeassistant/exact'+i),file_exclude:[]});assert(n.captureSelectionIssue({original:{purpose:'selection',files:[],exclusions:[],scope_document:JSON.stringify(exact(1999))}}));assert(!n.captureSelectionIssue({original:{purpose:'selection',files:[],exclusions:[],scope_document:JSON.stringify(exact(2000))}}));
 n.observeLocalSelection({source:'s',policy_complete:true,active:'k',key_generation:0,keys:{k:'recipient'},files:[{path:'homeassistant/old0',encrypted:true,key_id:'k'}]});
 for(let i=0;i<5000;i++)n.localEncryption.set('addon_configs/inert/'+i,{encrypted:false,key_id:null});
 const exclusions=Array.from({length:3001},(_,i)=>'homeassistant/old'+i);const issue=n.captureSelectionIssue({original:{purpose:'selection',source:'s',files:[{path:A}],exclusions,scope_document:JSON.stringify({version:1,include:['homeassistant'],exclude:[]})}});assert(issue);assert.equal(issue.captured.exclusions.length,3001);assert.equal(issue.captured.choices.encryption.length,2);
 n.localSelectionIssue=issue;assert(n.consumeSelectionIssue(issue,{published:true,commit:'own'}));assert(!n.dirty);assert(!n.localSelectionBaseline.encryption.some(row=>row.path==='homeassistant/old0'));
 let sends=0;n.runCommand=async()=>sends++;const context={original:{purpose:'selection',scope_document:' '.repeat(1024*1024+1)},review:{parent_required:false}};n.currentSaveConfirmation=()=>true;const before=JSON.stringify(n.localSelectionProposal());await n.confirmSave(context,{type:'confirm'});assert.equal(sends,0);assert.equal(JSON.stringify(n.localSelectionProposal()),before);assert.match(n.error,/metadata/);
 """)
