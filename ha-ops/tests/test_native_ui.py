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
    assert 'native_save' not in source and 'native_apply' not in source
