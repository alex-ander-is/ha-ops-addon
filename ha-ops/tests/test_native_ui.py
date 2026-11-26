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
    assert "<pre>${file.patch || 'No content patch.'}</pre>" in component
    assert 'unsafeHTML' not in component
    assert 'last_preview_paths' not in component
    assert 'last_save_preview_paths' not in component
    assert "this.act('native_preview')" in component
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
