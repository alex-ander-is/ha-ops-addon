"""Focused regressions for the static client command and preview boundary."""

import copy
import hashlib
import json
import re
import subprocess
import threading
from types import SimpleNamespace
import sys
import tempfile
import unittest
import uuid
from pathlib import Path


APP = Path(__file__).resolve().parents[1] / "app"
sys.path.insert(0, str(APP))
import state  # noqa: E402
import web  # noqa: E402
import app_context  # noqa: E402


HIDDEN_KEY_PICKER = '<input data-key-input type="file" hidden @change=${event=>this.readEncryptionFile(event)}>'
VAADIN_KEY_PICKER_TRIGGER = """<vaadin-button theme="secondary" @click=${()=>this.renderRoot.querySelector('input[type=file]').click()}>Choose Key File</vaadin-button>"""
LEGACY_CONTROL_START = re.compile(r'<(?:input|button|select|form|textarea)\b', re.IGNORECASE)
LEGACY_DIAGNOSTIC_LIMIT = 5
LEGACY_EXCERPT_LIMIT = 96


def assert_vaadin_only_controls(source):
    """Exempt one exact hidden adapter, never a containing tag/section range."""
    picker_count = source.count(HIDDEN_KEY_PICKER)
    trigger_count = source.count(VAADIN_KEY_PICKER_TRIGGER)
    adjacent = re.findall(re.escape(HIDDEN_KEY_PICKER) + r'\s*'
                          + re.escape('<div class="actions">' + VAADIN_KEY_PICKER_TRIGGER), source)
    problems = []
    if picker_count != 1:
        problems.append(f'expected one exact hidden key picker; found {picker_count}')
    if trigger_count != 1 or len(adjacent) != 1:
        problems.append('expected one adjacent native Vaadin key picker trigger')
    remainder = source
    if not problems:
        # Preserve offsets for bounded line diagnostics; JS => is not a tag boundary.
        remainder = source.replace(HIDDEN_KEY_PICKER, ' ' * len(HIDDEN_KEY_PICKER), 1)
    forbidden = list(LEGACY_CONTROL_START.finditer(remainder))
    if forbidden:
        problems.append(f'forbidden native controls: {len(forbidden)}')
        for match in forbidden[:LEGACY_DIAGNOSTIC_LIMIT]:
            line = source.count('\n', 0, match.start()) + 1
            excerpt = ' '.join(source[match.start():match.start() + LEGACY_EXCERPT_LIMIT].split())
            problems.append(f'line {line}: {excerpt!r}')
        if len(forbidden) > LEGACY_DIAGNOSTIC_LIMIT:
            problems.append(f'diagnostics truncated after {LEGACY_DIAGNOSTIC_LIMIT} controls; all input checked')
    if problems:
        raise AssertionError('Vaadin-only control contract failed: ' + '; '.join(problems))


class ClientContractTests(unittest.TestCase):


    def test_runtime_has_only_native_git_controls(self):
        self.assertFalse((APP / "ui.py").exists())
        source=(APP.parent/'frontend/src/ha-ops.js').read_text()
        self.assertIn("ha-ops-native-preview",source)
        for retired in ('ha-ops-preview-file','class HaOpsPreview extends','loadConflictDiff','managed-targets-section'):
            self.assertNotIn(retired,source)

    def test_static_shell_has_ingress_relative_assets_and_no_request_data(self):
        shell = web.render_page(object())
        self.assertIn('href="assets/ha-ops.css"', shell)
        self.assertIn('src="assets/ha-ops.js"', shell)
        self.assertIn("<ha-ops-app", shell)
        self.assertNotIn("<form", shell)
        self.assertNotIn("automations.yaml", shell)
        source = (APP.parent / "frontend" / "src" / "ha-ops.js").read_text(encoding="utf-8")
        self.assertIn("fetch(new URL('api/v1/state',baseUrl()),{cache:'no-store',signal:controller.signal})", source)
        self.assertIn("this.scheduleHttpPoll()", source)
        self.assertIn("<vaadin-text-field", source)
        self.assertIn('if (!largeDisplay && WS_COMMANDS.has(command) && socket && socket.readyState !== window.WebSocket?.CLOSED)', source)
        assert_vaadin_only_controls(source)

    def test_native_control_exception_is_exact_hidden_adapter_with_adjacent_vaadin_trigger(self):
        approved = HIDDEN_KEY_PICKER + '\n<div class="actions">' + VAADIN_KEY_PICKER_TRIGGER + '</div>'
        assert_vaadin_only_controls(approved)
        variants = [
            approved.replace(' hidden ', ' '),
            approved.replace(' hidden ', ' hidden="false" '),
            approved.replace(' hidden ', ' ?hidden=${false} '),
            approved.replace('type="file"', 'type="text"'),
            approved.replace('data-key-input', 'data-other-input'),
            approved.replace('readEncryptionFile(event)', 'otherFileRead(event)'),
            approved.replace("input[type=file]", "input[type=text]"),
            approved.replace('.click()', '.focus()'),
            approved.replace(VAADIN_KEY_PICKER_TRIGGER, ''),
            approved.replace('vaadin-button', 'button'),
            HIDDEN_KEY_PICKER + '<p>Unrelated area</p><div class="actions">' + VAADIN_KEY_PICKER_TRIGGER + '</div>',
            approved + HIDDEN_KEY_PICKER,
            approved + '<input data-key-input type="file" @change=${event=>this.readEncryptionFile(event)}>',
            approved + '<input type="file" hidden>',
        ]
        variants.extend(approved + tag for tag in (
            '<input type="text">', '<button>Legacy</button>', '<select></select>',
            '<form></form>', '<textarea></textarea>', '<INPUT type="text">'))
        for index, variant in enumerate(variants):
            with self.subTest(case=index), self.assertRaisesRegex(AssertionError, 'Vaadin-only control contract failed'):
                assert_vaadin_only_controls(variant)

    def test_native_control_failure_diagnostics_are_bounded_but_scan_all_source(self):
        approved = HIDDEN_KEY_PICKER + '\n<div class="actions">' + VAADIN_KEY_PICKER_TRIGGER + '</div>'
        many = approved + '\n' + ('<input type="text" data-large="' + 'x' * 200 + '">\n') * 1000
        with self.assertRaises(AssertionError) as failure:
            assert_vaadin_only_controls(many)
        message = str(failure.exception)
        self.assertIn('forbidden native controls: 1000', message)
        self.assertIn('diagnostics truncated after 5 controls; all input checked', message)
        self.assertLess(len(message), 1200)
        self.assertEqual(message.count('line '), LEGACY_DIAGNOSTIC_LIMIT)
        with self.assertRaisesRegex(AssertionError, 'forbidden native controls: 1'):
            assert_vaadin_only_controls(approved + ('<vaadin-button>Allowed</vaadin-button>\n' * 10000)
                                        + '<textarea>Forbidden at the end</textarea>')

    def test_claim_is_durable_and_deduplicated_before_effect(self):
        with tempfile.TemporaryDirectory() as directory:
            store = state.OperationStore(Path(directory) / "state.json")
            command_id = str(uuid.uuid4())
            claimed, record = store.claim_command(command_id, "native_save", 0, {"value": 1})
            self.assertTrue(claimed)
            self.assertEqual(record["status"], "accepted")
            self.assertEqual(store.read_state()["active_operation"]["phase"], "accepted")
            self.assertFalse(store.claim_command(command_id, "native_save", 0, {"value": 1})[0])
            with self.assertRaisesRegex(ValueError, "different command"):
                store.claim_command(command_id, "native_save", 0, {"value": 2})
            with self.assertRaisesRegex(RuntimeError, "active"):
                store.claim_command(str(uuid.uuid4()), "native_save", 0, {})

    def test_concurrent_command_claims_admit_exactly_one_effectful_job(self):
        with tempfile.TemporaryDirectory() as directory:
            store = state.OperationStore(Path(directory) / "state.json")
            gate = threading.Barrier(3)
            results = []
            results_lock = threading.Lock()

            def submit(command_id):
                gate.wait()
                try:
                    store.claim_command(command_id, "native_save", 0, {})
                    outcome = "accepted"
                except RuntimeError:
                    outcome = "blocked"
                with results_lock:
                    results.append(outcome)

            workers = [threading.Thread(target=submit, args=(str(uuid.uuid4()),)) for _ in range(2)]
            for worker in workers:
                worker.start()
            gate.wait()
            for worker in workers:
                worker.join(timeout=5)
                self.assertFalse(worker.is_alive())
            self.assertEqual(sorted(results), ["accepted", "blocked"])
            current = store.read_state()
            self.assertEqual(len(current["command_records"]), 1)
            self.assertEqual(current["active_operation"]["phase"], "accepted")


    def test_startup_repair_blocks_claim_before_any_command_record(self):
        with tempfile.TemporaryDirectory() as directory:
            store = state.OperationStore(Path(directory) / "state.json")
            prior_id = str(uuid.uuid4())
            store.claim_command(prior_id, "select_retained_device", 0, {})
            store.update_command(prior_id, "terminal", {"ok": True})
            store.begin_repair()
            with self.assertRaisesRegex(RuntimeError, "startup repair not complete"):
                store.claim_command(str(uuid.uuid4()), "native_preview", 0, {})
            self.assertEqual(len(store.read_state()["command_records"]), 1)
            self.assertFalse(store.claim_command(prior_id, "select_retained_device", 0, {})[0])

    def test_orphaned_dispatch_remains_fenced_and_accepted_predispatch_clears(self):
        for dispatching in (False, True):
            with self.subTest(dispatching=dispatching), tempfile.TemporaryDirectory() as directory:
                path = Path(directory) / "state.json"
                store = state.OperationStore(path)
                command_id = str(uuid.uuid4())
                store.claim_command(command_id, "deleted_devices_delete", 0, {})
                if dispatching:
                    store.update_command(command_id, "running")
                new_store = state.OperationStore(path)
                fence = new_store.reconcile_startup_fence()
                if dispatching:
                    self.assertEqual(fence["phase"], "recovery_required")
                    self.assertEqual(new_store.read_state()["active_operation"]["phase"], "recovery_required")
                else:
                    self.assertIsNone(fence)
                    self.assertEqual(new_store.read_state()["command_records"][command_id]["status"], "terminal")

    def test_every_effectful_command_class_stays_fenced_after_dispatch_crash(self):
        for command in sorted(state.EFFECTFUL_COMMANDS):
            with self.subTest(command=command), tempfile.TemporaryDirectory() as directory:
                path = Path(directory) / "state.json"
                store = state.OperationStore(path)
                command_id = str(uuid.uuid4())
                payload = {"direction":"retained"} if command=="clear_preview" else {}
                if command in {"native_leave_apply", "native_rollback_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core"}:
                    owner = str(uuid.uuid4())
                    store.claim_command(owner, "native_apply", 0, {})
                    store.update_command(owner, "running")
                    store.update_command(owner, "terminal", {"ok": False})
                    payload = {"operation_id": owner}
                    if command in {"native_reboot_host", "native_stop_storage_core", "native_start_storage_core"}:payload["confirmed"] = True
                store.claim_command(command_id, command, 0, payload)
                store.update_command(command_id, "running")
                restarted = state.OperationStore(path)
                restarted.reconcile_startup_fence()
                restarted.mark_repaired()
                current = restarted.read_state()
                self.assertEqual(current["active_operation"]["phase"], "recovery_required")
                self.assertIsNone(current["last_diff_cursor"])
                with self.assertRaisesRegex(RuntimeError, "active|uncertain"):
                    restarted.claim_command(str(uuid.uuid4()), "disk_usage", current["operation_generation"], {})


    def test_retained_selection_is_server_authoritative_and_delete_matches_it(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            ctx = app_context.AppContext(data_dir=root / "data", config_dir=root / "ha",
                                         addon_configs_dir=root / "addons", addon_config_path=root / "config.yaml")
            ctx.write_state({"last_retained_devices_fingerprint": "fingerprint",
                             "last_retained_devices_generated_at": "2026-09-29T00:00:00Z",
                             "last_retained_devices_rows": [{"identity": "device-one", "retained_topics": ["topic"],
                                                            "selected": True}]})

            def submit(command, payload, starter=None):
                return web.dispatch_command(ctx, command, {
                    "command_id": str(uuid.uuid4()), "generation": ctx.read_state()["operation_generation"],
                    "payload": payload,
                }, starter)

            identity = {"retained_preview_fingerprint": "fingerprint",
                        "retained_preview_generated_at": "2026-09-29T00:00:00Z"}
            stale = submit("select_retained_device", {**identity, "identity": "device-one",
                                                       "selected": False, "retained_preview_fingerprint": "old"})
            self.assertFalse(stale["ok"])
            self.assertTrue(ctx.read_state()["last_retained_devices_rows"][0]["selected"])
            selected = submit("select_retained_device", {**identity, "identity": "device-one", "selected": False})
            self.assertTrue(selected["ok"])
            self.assertFalse(ctx.read_state()["last_retained_devices_rows"][0]["selected"])
            calls = []
            rejected = submit("retained_devices_delete", {**identity, "candidate": ["device-one"]},
                              lambda *args, **kwargs: calls.append((args, kwargs)))
            self.assertFalse(rejected["ok"])
            self.assertEqual(calls, [])


if __name__ == "__main__":
    unittest.main()


def test_lovelace_review_and_recovery_use_existing_vaadin_without_yaml_resolution_bypass():
    source=(APP.parent/'frontend/src/ha-ops.js').read_text()
    component=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script="""
const assert=require('node:assert/strict');class LitElement{};const css=()=>'',nothing='';
const html=(parts,...values)=>parts.reduce((out,part,i)=>out+part+(i<values.length?String(values[i]??''):''),'');
"""+component+"""
(async()=>{
 const n=new HaOpsNativePreview();n.connection='http';n.pending=false;n.config={apply_operation:{storage:true,operation_id:'owned',available:true,recovery_status:{rollback_blocked:true}}};let sent=[];
 n.runCommand=async(command,payload)=>{sent.push({command,payload});return {native_result:{message:'resolved'}};};
 for(const command of ['native_leave_apply','native_verify_apply','native_reboot_host','native_rollback_apply'])await n.resolveApply(command,true);
 assert.equal(sent.length,0);
 n.config.apply_operation.recovery_status.rollback_blocked=false;await n.resolveApply('native_rollback_apply');assert.deepEqual(sent,[{command:'native_rollback_apply',payload:{operation_id:'owned'}}]);
 n.applyReview={storage:true,service_policy:{restart:true},source:'source',message:'Exact storage patch',attributes:[],parent_changes:[],backup_status:'fresh'};
 const rendered=n.applyTemplate(false);assert(rendered.includes('Stop Core, apply the exact reviewed .storage patch'));assert(rendered.includes('Core is stopped before the Snapshot is captured'));
 assert(!rendered.includes('restart Core once'));assert(!rendered.includes('Leave as Is'));assert(!rendered.includes('>Verify Apply<'));assert(!rendered.includes('>Reboot HA<'));
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result=subprocess.run(['node', '--input-type=commonjs', '-'], input=script,capture_output=True,text=True)
    assert result.returncode==0,result.stderr


def test_native_apply_status_projects_exact_durable_owner_identity():
    first='11111111-1111-4111-8111-111111111111'
    second='22222222-2222-4222-8222-222222222222'
    records={key:dict(command_id=key,command='native_apply',status='terminal',updated_at='2026-11-26T11:00:00Z',result=dict(ok=True,message='Rolled back '+key)) for key in (first,second)}
    records['unrelated']=dict(command_id='unrelated',command='native_save',status='terminal',updated_at='2026-11-26T12:00:00Z',result=dict(ok=True,message='Saved'))
    ctx=SimpleNamespace(read_state=lambda:dict(command_records=records),native_workflow=SimpleNamespace(snapshot=lambda options:{}))
    result=web.native_snapshot(ctx,{})
    assert result['apply_status']['command_id']==second
    assert result['apply_status']['message']=='Rolled back '+second
    assert result['save_status']['command_id']=='unrelated'


def test_unclaimed_rollback_refusal_proof_uses_only_authoritative_app_snapshot():
    from unittest import mock
    command_id='22222222-2222-4222-8222-222222222222'
    owner='11111111-1111-4111-8111-111111111111'
    envelope=dict(command_id=command_id,generation=1,payload=dict(operation_id=owner))
    ctx=SimpleNamespace(claim_command=mock.Mock(side_effect=RuntimeError('Exact App refusal')))
    snapshot=dict(schema_version=1,state=dict(state_revision=9,command_records={}))
    with mock.patch.object(web,'_snapshot_payload',return_value=snapshot):
        refused=web.dispatch_command(ctx,'native_rollback_apply',envelope)
    assert refused['status']==409 and refused['unclaimed_rollback']==dict(command='native_rollback_apply',command_id=command_id,operation_id=owner,generation=1,state_revision=9)
    for change in ('present','invalid_id','extra_payload','boolean_generation','other_command'):
        current=copy.deepcopy(snapshot);body=copy.deepcopy(envelope);command='native_rollback_apply'
        if change=='present':current['state']['command_records'][command_id]=dict(status='running')
        if change=='invalid_id':body['command_id']='not-a-uuid'
        if change=='extra_payload':body['payload']['extra']=True
        if change=='boolean_generation':body['generation']=True
        if change=='other_command':command='native_inspect_apply'
        with mock.patch.object(web,'_snapshot_payload',return_value=current):
            refused=web.dispatch_command(ctx,command,body)
        assert refused['status']==409 and 'unclaimed_rollback' not in refused


def test_actual_normal_http_preserves_only_exact_rollback_app_refusal_body():
    import io
    from email.message import Message
    from unittest import mock
    from test_native_ui import _rollback_js
    owner='11111111-1111-4111-8111-111111111111'
    command_id='22222222-2222-4222-8222-222222222222'
    snapshot=dict(schema_version=1,state=dict(state_revision=9,command_records={}))
    ctx=SimpleNamespace(claim_command=mock.Mock(side_effect=RuntimeError('Exact App preclaim refusal')))
    def post(path,command='native_rollback_apply',witness=snapshot):
        handler=web.create_handler(ctx);request=handler.__new__(handler)
        request.path=path;request.headers=Message()
        body=json.dumps(dict(command=command,command_id=command_id,generation=1,payload=dict(operation_id=owner))).encode()
        request.headers['Content-Type']='application/json';request.headers['Content-Length']=str(len(body))
        request.rfile=io.BytesIO(body);request.wfile=io.BytesIO()
        request.send_response=lambda status:setattr(request,'status',status)
        request.send_header=lambda *args:None;request.end_headers=lambda:None
        with mock.patch.object(web,'_snapshot_payload',return_value=witness):request.do_POST()
        return request.status,json.loads(request.wfile.getvalue())
    for prefix in ('','/api/hassio_ingress/fixture'):
        status,value=post(prefix+'/native-rollback-apply')
        assert status==409 and value['status']==409 and value['unclaimed_rollback']['command_id']==command_id
        _rollback_js("""
 const app=application();delete app.state.command_records[request];app.directMode=false;app.socket=null;let posts=0;
 const actualBody="""+json.dumps(value)+""";
 global.fetch=async()=>{posts++;return {ok:false,status:409,json:async()=>actualBody};};
 const result=await app.dispatchCommand('native_rollback_apply','https://ha.test/native-rollback-apply',{operation_id:owner});
 assert.equal(result.journal_receipt.kind,'failed');assert.equal(app.commandIntent,null);assert.equal(app.uncertainCommandId,null);assert.equal(posts,1);
 app.disconnectedCallback();
 """)
    status,value=post('/native-inspect-apply','native_inspect_apply')
    assert status==409 and 'unclaimed_rollback' not in value and 'status' not in value
    present=copy.deepcopy(snapshot);present['state']['command_records'][command_id]=dict(status='running')
    status,value=post('/native-rollback-apply',witness=present)
    assert status==409 and 'unclaimed_rollback' not in value and 'status' not in value
