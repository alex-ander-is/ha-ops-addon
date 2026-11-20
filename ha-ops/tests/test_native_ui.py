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
})().catch(e=>{console.error(e);process.exitCode=1;});
"""
    result = subprocess.run(['node', '-e', script], capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    assert '<vaadin-details-summary slot="summary">${p.path}</vaadin-details-summary>' in component
    assert '<pre>${p.patch}</pre>' in component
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
