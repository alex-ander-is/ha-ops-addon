"""Page-local native display lifecycle through the shipped component's methods."""
import json
from pathlib import Path
import subprocess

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
 assert.equal(saving.parentsAck,false);assert.equal(saving.scopeAck,false);
 await saving.confirmSave();assert.equal(requests.length,1);
 saving.blocked=true;const ack={checked:true};saving.setSaveAcknowledgement('parents',true,ack);assert.equal(ack.checked,false);assert.equal(saving.parentsAck,false);
 saving.saveConfirmOpen=true;saving.updated(new Map([['blocked',false]]));assert.equal(saving.saveConfirmOpen,false);
 saving.blocked=false;saving.setSaveAcknowledgement('parents',true);saving.setSaveAcknowledgement('scope',true);
 await saving.confirmSave();assert.equal(requests[1].command,'native_save');assert.deepEqual(requests[1].body,{review_id:'nonce',parents_ack:true,scope_ack:true});assert.equal(saving.saveReview,null);assert.equal(saving.result,null);
 const inspect=new HaOpsNativePreview();inspect.connection='connected';inspect.blocked=true;inspect.config={save_operation:{operation_id:'operation',phase:'recovery_required',inspect_available:false}};let inspected=0;
 inspect.runCommand=async()=>{inspected++;return {native_result:{message:'observed'}};};await inspect.inspectSave();assert.equal(inspected,0);
 inspect.config.save_operation.inspect_available=true;await inspect.inspectSave();assert.equal(inspected,1);
 inspect.runCommand=async()=>({duplicate:true,command_record:{status:'terminal',result:{message:'Recorded publication',commit:'abc'}}});await inspect.inspectSave();assert.ok(inspect.saveMessage.includes('abc'));assert.ok(inspect.saveMessage.includes('No publication was repeated'));
 inspect.runCommand=async()=>({duplicate:true,command_record:{status:'running'}});await inspect.inspectSave();assert.ok(inspect.saveMessage.includes('already accepted'));
 const lateReview=new HaOpsNativePreview();lateReview.connection='connected';lateReview.result=payload;lateReview.blocked=false;lateReview.dirty=false;let finishReview;
 lateReview.runCommand=()=>new Promise(resolve=>{finishReview=resolve;});const pendingReview=lateReview.reviewSave();lateReview.disconnectedCallback();finishReview({native_result:{review_id:'stale'}});await pendingReview;assert.equal(lateReview.saveReview,null);
})().catch(e=>{console.error(e);process.exitCode=1;});
"""
    result = subprocess.run(['node', '-e', script], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    assert 'Raw Git patch: ${file.path}' in component
    assert ">${file.patch || 'No content patch.'}</pre>" in component
    assert 'unsafeHTML' not in component
    assert 'last_preview_paths' not in component
    assert 'last_save_preview_paths' not in component
    assert ".act('native_preview', {direction})" in source
    assert 'background:#e9ecef' in component
    for token in ('--ha-card-bg', '--ha-text', '--ha-border', '--ha-code-bg', '--ha-muted'):
        assert token in component
    assert 'overflow-wrap:anywhere' in component
    assert 'folderState(row.path).indeterminate' in component
    assert 'native_apply' in source
    assert 'data-testid="native-review-apply"' in component
    assert 'data-testid="native-rollback-apply"' in component
    assert 'native_save' in component and 'Publish reviewed Save?' in component
    assert 'parents_ack:this.parentsAck' in component and 'scope_ack:this.scopeAck' in component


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
    result = subprocess.run(['node', '-e', script], capture_output=True, text=True)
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
  const params = {page:0, pageSize:50};
  const shown = [];
  let initial, rootSignal;
  fetch = (_url, {signal}) => {
    rootSignal = signal;
    return new Promise(resolve => { initial = resolve; });
  };
  tree.provideTree(params, items => shown.push(items));
  await flush();
  tree.renderRoot = {querySelector: () => ({clearCache: () => tree.provideTree(params, items => shown.push(items))})};
  fetch = async () => reply({items:[{path:'fresh'}], size:1});
  tree.refreshTree();
  await tree.treeQueue;
  assert(rootSignal.aborted);
  assert.deepEqual(shown, [[{path:'fresh'}]]);
  initial(reply({items:[{path:'obsolete'}], size:1}));
  await flush();
  assert.deepEqual(shown, [[{path:'fresh'}]]);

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
    return reply({ticket:'preview', intent:'apply', file:{path, patch:'fresh'}});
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
    result = subprocess.run(['node', '-e', script], capture_output=True, text=True, timeout=5)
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
    result = subprocess.run(['node', '-e', script], capture_output=True, text=True)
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
    result = subprocess.run(['node', '-e', script], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    assert 'Confirm exact Restore' in component and 'Restore Preview' in component
    assert 'unsafeHTML' not in component


def test_large_display_uses_http_before_send_without_transport_replay():
    source=SOURCE.read_text()
    method=source[source.index('  async dispatchCommand('):source.index('  async pollHttpCommand(')]
    script="""
const assert=require('node:assert/strict');
const WS_COMMANDS=new Set(['native_preview','native_review_apply','native_apply']);
const DIRECT_RECOVERY=new Set(),TERMINAL_STATE_SYNC_COMMANDS=new Set();
const window={WebSocket:{OPEN:1,CLOSED:3}},uuid=()=> 'owned-id';
class App {
 constructor(){this.state={};this.pending=new Map();this.nextRequestId=1;this.sent=[];this.socket={readyState:1,send:value=>{this.sent.push(value);const {id}=JSON.parse(value);this.pending.get(id).resolve({ok:true});}};}
 requestUpdate(){} reconcileAcceptedCommand(){} async pollHttpCommand(){}
"""+method+"""
}
(async()=>{
 for(const command of ['native_preview','native_review_apply'])for(const readyState of [0,1,2,3]){
   const app=new App();app.socket.readyState=readyState;let posts=[];
   global.fetch=async(url,options)=>{posts.push({url,options});return {ok:true,json:async()=>({ok:true})};};
   await app.dispatchCommand(command,'/'+command.replaceAll('_','-'),{selected:['homeassistant/a']});
   assert.equal(app.sent.length,0);assert.equal(posts.length,1);
   assert.equal(JSON.parse(posts[0].options.body).command_id,'owned-id');
 }
 const effect=new App();global.fetch=async()=>{throw Error('must retain Apply WS');};
 await effect.dispatchCommand('native_apply','/native-apply');assert.equal(effect.sent.length,1);
 const failed=new App();let requests=0;global.fetch=async()=>{requests++;throw Error('lost response');};
 await assert.rejects(failed.dispatchCommand('native_preview','/native-preview'),/lost response/);
 assert.equal(requests,1);assert.equal(failed.sent.length,0);assert.equal(failed.uncertainCommandId,'owned-id');
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result=subprocess.run(['node','-e',script],capture_output=True,text=True)
    assert result.returncode==0,result.stderr


def _rollback_js(body):
    source=SOURCE.read_text()
    selector=source[source.index('function nativeRollbackReceipt('):source.index('const CLEANUP_RECOVERY_ACTIVE')]
    component=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    app=source[source.index('class HaOpsApp extends'):source.index('customElements.define("ha-ops-app"')]
    setup="""
const assert=require('node:assert/strict');
class LitElement {requestUpdate(){} connectedCallback(){} disconnectedCallback(){}}
const css=()=>'',html=()=>'',nothing=null;
let TEXT={},TEXT_KEYS={};const knownVersion=v=>typeof v==='string' && !!v;
const normalizePendingDeletedDevicesState=x=>x;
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
    result=subprocess.run(['node','-e',script],capture_output=True,text=True)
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
