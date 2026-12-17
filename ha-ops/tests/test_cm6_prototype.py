"""Read-only synthetic candidate reviews and exact fixture transport boundaries."""
import hashlib
import io
import json
import os
from email.message import Message
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

import pytest
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
import cm6_fixture as cm6
import dev_harness
import web


def payload(case='representative', direction='ha-to-git', result=None):
    s = cm6.snapshot(case)
    return dict(identity=s['identity'], case=case, direction=direction, revision=0,
                result=(s['G'] if direction == 'ha-to-git' else s['H']) if result is None else result)


def request(ctx, method, path, body=b'', headers=None, stream=None):
    handler = web.create_handler(ctx)
    req = handler.__new__(handler)
    req.path = path
    req.headers = Message()
    if headers is None:
        headers = [('Content-Type', 'application/json'), ('Content-Length', str(len(body)))]
    for key, value in headers:
        req.headers[key] = value
    req.rfile = stream or io.BytesIO(body)
    req.wfile = io.BytesIO()
    req.send_response = lambda status: setattr(req, 'status', status)
    req.send_header = lambda *args: None
    req.end_headers = lambda: None
    getattr(req, 'do_' + method)()
    return req.status, req.wfile.getvalue(), req


def post(ctx, body, prefix=''):
    return request(ctx, 'POST', prefix + '/__dev_harness__/cm6-review', json.dumps(body).encode())


def fixture_context():
    ctx = SimpleNamespace(claim_command=mock.Mock(side_effect=AssertionError('No command claim allowed')))
    ctx.dev_harness_handle_post = lambda route, body: dev_harness.DevHarnessContext.dev_harness_handle_post(ctx, route, body)
    ctx.dev_harness_handle_get = lambda route, parsed: dev_harness.DevHarnessContext.dev_harness_handle_get(ctx, route, parsed)
    return ctx


@pytest.mark.parametrize('case', ['representative', 'large', 'wrapped', 'crlf', 'bom', 'empty', 'json'])
@pytest.mark.parametrize('direction', ['ha-to-git', 'git-to-ha'])
def test_exact_noop_real_git(case, direction):
    body = payload(case, direction)
    result = cm6.review(body)
    assert result['noop'] and result['diff'] == ''
    assert result['digest'] == hashlib.sha256(body['result'].encode()).hexdigest()
    binding = [body['identity'], direction, result['path'], cm6.POLICY, body['revision'], result['digest']]
    expected = hashlib.sha256(json.dumps(binding, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()
    assert result['review_id'] == 'draft-review:' + expected
    assert result['metadata_policy'] == cm6.POLICY
    assert set(result) == {'ok', 'identity', 'case', 'direction', 'revision', 'path', 'digest', 'review_id', 'noop', 'diff', 'policy', 'metadata_policy', 'syntax', 'semantic_validation'}
    assert result['semantic_validation'].startswith('unavailable')


def test_exact_changed_diff_and_syntax_only_ha_tags(tmp_path, monkeypatch):
    monkeypatch.setenv('GIT_EXTERNAL_DIFF', str(tmp_path / 'must-not-execute'))
    monkeypatch.setenv('GIT_DIR', str(tmp_path / 'must-not-open'))
    monkeypatch.setenv('GIT_INDEX_FILE', str(tmp_path / 'must-not-write'))
    before = set(tmp_path.iterdir())
    body = payload(result='value: !include /must/not/read\nsecret: !secret nonexistent\n')
    result = cm6.review(body)
    assert not result['noop'] and '+value: !include /must/not/read' in result['diff']
    assert set(tmp_path.iterdir()) == before
    assert cm6.review(dict(body, revision=1))['review_id'] != result['review_id']


@pytest.mark.parametrize('change', [dict(extra='x'), dict(identity='forged'), dict(case='../configuration.yaml'),
    dict(case='/homeassistant/.storage/core.config'), dict(direction='save'), dict(revision=True),
    dict(revision=-1), dict(result='a\r\nb\n'), dict(result='\ud800'), dict(result='\0'),
    dict(result='x' * (cm6.MAX_BYTES + 1)), dict(result='\n' * cm6.MAX_LINES),
    dict(command_id='real-command', command='native_apply')])
def test_invalid_schema_identity_bytes_and_routes_refuse(change):
    body = dict(payload(), **change)
    status, raw, _ = post(fixture_context(), body)
    assert status == 400 and not json.loads(raw)['ok']


@pytest.mark.parametrize('case,result', [('json', '{broken'), ('json', '{"x":NaN}'),
    ('json', '{} trailing'), ('representative', 'x: [unterminated'),
    ('representative', 'x: ' + '[' * 101 + '0' + ']' * 101)])
def test_invalid_syntax_cannot_receive_review(case, result):
    status, raw, _ = post(fixture_context(), payload(case, result=result))
    assert status == 400 and not json.loads(raw)['ok'] and b'review_id' not in raw


@pytest.mark.parametrize('prefix', ['', '/api/hassio_ingress/fixture'])
def test_production_no_fixture_capability_or_body_read(prefix):
    ctx = SimpleNamespace()
    class Unreadable:
        def read(self, *args):
            raise AssertionError('Production must refuse before reading a prototype body')
    assert request(ctx, 'GET', prefix + '/__dev_harness__/cm6-snapshot')[0] == 404
    assert request(ctx, 'GET', prefix + '/assets/cm6-prototype.js')[0] == 200  # Shared production editor code grants no fixture authority.
    assert request(ctx, 'POST', prefix + '/__dev_harness__/cm6-review', stream=Unreadable())[0] == 404
    assert web.dispatch_command(ctx, 'cm6_review', payload())['status'] == 404


@pytest.mark.parametrize('headers', [[], [('Content-Length', '-1')], [('Content-Length', 'x')],
    [('Content-Length', '400001')], [('Content-Length', '1'), ('Content-Length', '1')],
    [('Content-Length', '2'), ('Transfer-Encoding', 'chunked')]])
def test_early_bounded_body_guard_never_reads(headers):
    class Unreadable:
        def read(self, *args):
            raise AssertionError('Refused length must never reach body reader')
    headers = headers + [('Content-Type', 'application/json')]
    status, raw, _ = request(fixture_context(), 'POST', '/__dev_harness__/cm6-review', headers=headers, stream=Unreadable())
    assert status == 400 and b'Invalid bounded' in raw


def test_partial_body_timeout_is_explicit_and_neutral():
    class Stream:
        def read(self, size):
            raise TimeoutError('secret stream detail')
    status, raw, req = request(fixture_context(), 'POST', '/__dev_harness__/cm6-review',
        headers=[('Content-Type', 'application/json'), ('Content-Length', '10')], stream=Stream())
    assert status == 400 and b'secret' not in raw and req.close_connection


def test_duplicate_fields_and_deep_json_refuse():
    for raw in [b'{"identity":"one","identity":"two"}', b'[' * 2000 + b'0' + b']' * 2000]:
        assert request(fixture_context(), 'POST', '/__dev_harness__/cm6-review', body=raw)[0] == 400


def test_actual_harness_reviews_leave_all_existing_resources_unchanged(tmp_path):
    ctx = dev_harness.create_context(root=tmp_path / 'harness', keep_root=True)
    def fingerprint():
        return {str(p.relative_to(ctx.dev_harness_root)):(p.read_bytes(), p.stat().st_mode)
                for p in ctx.dev_harness_root.rglob('*') if p.is_file() and not p.is_symlink()}
    before, state = fingerprint(), ctx.read_state()
    for body in [payload(), payload(result='new: value\n'), payload(result='broken: [')]:
        post(ctx, body, '/api/hassio_ingress/fixture')
    assert fingerprint() == before and ctx.read_state() == state
    assert not ctx.fake_supervisor.calls


def test_native_git_timeout_output_failure_and_cleanup(tmp_path, monkeypatch):
    monkeypatch.setattr(cm6.tempfile, 'tempdir', str(tmp_path))
    with pytest.raises(ValueError, match='output limit'):
        cm6.native_diff(b'a\n', b'b\n', output_limit=1)
    with pytest.raises(ValueError, match='timed out'):
        cm6.native_diff(b'a', b'b', timeout=0)
    with mock.patch.object(cm6.shutil, 'which', return_value='/usr/bin/grep'):
        with pytest.raises(ValueError, match='failed'):
            cm6.native_diff(b'a', b'b')
    assert list(tmp_path.iterdir()) == []


def test_node_session_contract():
    import subprocess
    script = Path(__file__).resolve().parents[1] / 'frontend/test/cm6-prototype.test.mjs'
    subprocess.run(['node', str(script), '--universal-fixture'], input=json.dumps(cm6.snapshot('universal')), text=True, check=True, timeout=30)


def test_prototype_tokens_never_authorize_native_http_or_ws_commands(save_fixture):
    from test_native_save import command
    from test_native_workflow import fingerprint, git
    import uuid
    ctx, workflow, root, remote = save_fixture
    candidate = cm6.review(payload(result='new: value\n'))
    before = fingerprint(root), workflow._index(), git(remote, 'show-ref')
    for name in ('native_save', 'native_apply', 'native_review_save', 'native_review_apply'):
        draft = dict(review_id=candidate['review_id'], result='forged: value\n', identity=candidate['identity'])
        # WebSocket and HTTP share this production command dispatcher.
        ws = command(ctx, name, draft)
        assert not ws['ok']
        envelope = dict(command=name, command_id=str(uuid.uuid4()),
                        generation=ctx.read_state()['operation_generation'], payload=draft)
        status, raw, _ = request(ctx, 'POST', '/api/hassio_ingress/fixture/' + name.replace('_', '-'), json.dumps(envelope).encode())
        assert status >= 400 and not json.loads(raw)['ok']
    assert (fingerprint(root), workflow._index(), git(remote, 'show-ref')) == before
    assert workflow.save.reviewed is None and workflow.apply.reviewed is None


# Reuse existing disposable real-Git fixtures; these tests never touch live HA.
from test_native_save import save_fixture
from test_native_workflow import workflow


def test_body_total_deadline_refuses_even_a_trickling_stream():
    class Trickle:
        def read(self, size):
            return b'{'
    with mock.patch.object(web.time, 'monotonic', side_effect=[0.0, 1.0, 4.0]):
        status, raw, req = request(fixture_context(), 'POST', '/__dev_harness__/cm6-review',
            headers=[('Content-Type', 'application/json'), ('Content-Length', '10')], stream=Trickle())
    assert status == 400 and req.close_connection and b'Invalid bounded' in raw


def test_universal_store_is_atomic_stable_and_per_instance():
    first, second = cm6.UniversalStore(), cm6.UniversalStore()
    initial = first.read()
    assert first.read() == initial == second.read()
    first.mutate({'scenario': 'source-overlap'})
    assert first.read()['identity'] != initial['identity']
    assert first.read()['G'] == initial['G'] and first.read()['H'] != initial['H']
    assert second.read() == initial
    with pytest.raises(ValueError):
        first.mutate({'scenario': 'overlap', 'path': '/homeassistant/configuration.yaml'})


def test_universal_review_requires_current_pair_before_and_after_git(monkeypatch):
    store = cm6.UniversalStore()
    initial = store.read()
    body = dict(identity=initial['identity'], case='universal', direction='ha-to-git', revision=0, result=initial['G'])
    assert cm6.review(body, store)['noop']
    native = cm6.native_diff
    def racing(before, after):
        result = native(before, after)
        store.mutate({'scenario': 'independent'})
        return result
    monkeypatch.setattr(cm6, 'native_diff', racing)
    with pytest.raises(ValueError, match='changed during'):
        cm6.review(body, store)
    with pytest.raises(ValueError, match='Stale'):
        cm6.review(body, store)


def test_bounded_universal_scenario_route_never_claims_or_reaches_production():
    ctx = fixture_context()
    ctx.cm6_fixture_store = cm6.UniversalStore()
    for prefix in ('', '/api/hassio_ingress/fixture'):
        path = prefix + '/__dev_harness__/cm6-scenario'
        raw = json.dumps({'scenario': 'overlap'}).encode()
        assert request(ctx, 'POST', path, raw)[0] == 200
        assert request(SimpleNamespace(), 'POST', path, raw)[0] == 404
        assert request(ctx, 'POST', path, b'{"scenario":"overlap","command_id":"native_apply"}')[0] == 400
        assert request(ctx, 'POST', path, b'{"scenario":"overlap","scenario":"baseline"}')[0] == 400
        assert request(ctx, 'POST', path, headers=[('Content-Type','application/json'),('Content-Length','2049')])[0] == 400
    ctx.claim_command.assert_not_called()


@pytest.mark.parametrize('route', ['/native-review-save', '/native-review-apply'])
def test_native_candidate_http_bound_and_envelope_refuse_before_claim(route):
    ctx = SimpleNamespace(claim_command=mock.Mock(side_effect=AssertionError('No command claim allowed')))
    class Unreadable:
        def read(self, *args):
            raise AssertionError('Oversize candidate must refuse before reading')
    assert request(ctx, 'POST', route, stream=Unreadable(), headers=[('Content-Type','application/json'),('Content-Length',str(64*1024*1024+1))])[0] == 400
    # A fixture/body command never crosses into another operation's claim flow.
    raw = json.dumps(dict(command='native_apply',command_id='not-a-review',generation=0,payload=dict(selected=[]))).encode()
    assert request(ctx, 'POST', route, body=raw)[0] == 400
    command = route[1:].replace('-', '_')
    payload = dict(selected=[],unexpected=True)
    if command.endswith('save'):
        payload['subject'] = 'Rejected extra field'
    raw = json.dumps(dict(command=command,command_id='not-a-review',generation=0,payload=payload)).encode()
    assert request(ctx, 'POST', route, body=raw)[0] == 400
    ctx.claim_command.assert_not_called()
