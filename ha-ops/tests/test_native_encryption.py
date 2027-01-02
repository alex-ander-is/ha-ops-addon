"""Synthetic native-encryption admission, key and real Git containment proofs."""
import io
import json
import os
from pathlib import Path
import subprocess
import sys
from unittest import mock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'app'))
from native_encryption import (Age, EncryptionFailure, EncryptionPolicy, KeyStore,
                               public_key_id, request_scope)
from native_git import GitFailure
from native_paths import refusal
from test_native_workflow import workflow, git
from test_native_save import save_fixture, command, review as ordinary_review, save, tip


@pytest.fixture
def age():
    root = Path(os.environ.get('HAOPS_TEST_AGE_DIR', '/usr/local/bin'))
    if not (root / 'age').is_file() or not (root / 'age-keygen').is_file():
        pytest.skip('Pinned age 1.4.0 binaries are required for real native encryption proof')
    for name in ('age', 'age-keygen'):
        result = subprocess.run([str(root / name), '--version'], capture_output=True, check=True, timeout=5)
        assert result.stdout.strip() == b'v1.4.0'
    return Age(str(root / 'age'), str(root / 'age-keygen'))


def review(ctx, paths):
    """Existing fixtures explicitly route management changes through their new purpose."""
    w = ctx.native_workflow
    source = w._prepared()['source']
    if any(w.encryption.changed(source, path) for path in paths):
        return encryption_review(ctx, paths)
    return ordinary_review(ctx, paths)


def new_key(store, age, directory):
    import uuid
    path = directory / ('disposable-identity-' + uuid.uuid4().hex)
    subprocess.run([age.keygen, '-pq=true', '-o', str(path)], capture_output=True, check=True, timeout=5)
    try:
        return store.import_key(path.read_bytes(), active=True)
    finally:
        path.unlink()


@pytest.mark.skipif(sys.platform != 'linux', reason='Linux descriptor-directory generation requires the installed runtime/Lab')
def test_native_key_generation_uses_descriptor_owned_linux_directory(tmp_path, age):
    store = KeyStore(tmp_path, age)
    key = store.create()
    assert store.public()['active'] == key['key_id']


def executable(tmp_path, source):
    path = tmp_path / 'controlled-age'
    path.write_text('#!' + sys.executable + '\n' + source)
    path.chmod(0o700)
    return str(path)


def test_failed_child_never_returns_or_reports_partial_plaintext(tmp_path):
    path = executable(tmp_path, "import sys\nsys.stdout.buffer.write(b'SYNTHETIC-PRIVATE-CANARY')\nsys.stderr.write('SYNTHETIC-PRIVATE-CANARY')\nsys.exit(1)\n")
    runner = Age(path, path)
    with pytest.raises(EncryptionFailure) as failure:
        runner._run([path])
    assert 'SYNTHETIC' not in str(failure.value)
    assert failure.value.stdout == failure.value.stderr == b''


def test_child_output_and_deadline_are_bounded(tmp_path):
    path = executable(tmp_path, "import os\nwhile True: os.write(1, b'X'*65536)\n")
    with pytest.raises(EncryptionFailure, match='budget'):
        Age(path, path)._run([path], limit=64)
    path = executable(tmp_path, "import time\ntime.sleep(10)\n")
    with pytest.raises(EncryptionFailure, match='timed out'):
        Age(path, path, timeout=0.1)._run([path])


def test_revoked_authority_discards_complete_child_output(tmp_path):
    path = executable(tmp_path, "print('synthetic')\n")
    calls = []
    def guard():
        calls.append(True)
        if len(calls) >= 3:
            raise EncryptionFailure('authority revoked')
    with pytest.raises(EncryptionFailure, match='revoked'):
        Age(path, path)._run([path], guard=guard)


@pytest.mark.parametrize('raw', [b'{"schema":1,"schema":1,"files":{}}',
    b'{"schema":true,"files":{}}', b'{"schema":1,"files":{},"extra":0}',
    b'{"schema":1,"files":{"homeassistant/.storage/auth":{}}}'])
def test_policy_refuses_ambiguous_or_private_mapping(raw):
    with pytest.raises(EncryptionFailure):
        EncryptionPolicy.parse(raw)


def test_credential_exception_is_request_scoped():
    path = b'homeassistant/.storage/core.config_entries'
    assert refusal(path)
    with request_scope('synthetic-admin-session', lambda: None):
        assert refusal(path) is None
        assert refusal(b'homeassistant/.storage/auth')
        assert refusal(b'homeassistant/secrets.yaml')
    assert refusal(path)


def test_persistent_key_exact_offline_roundtrip_and_private_file_refusals(tmp_path, age):
    store = KeyStore(tmp_path, age)
    key = new_key(store, age, tmp_path)
    assert store.public()['active'] == key['key_id']
    raw = b'\xef\xbb\xbf{"synthetic":"complete"}\r\n'
    encrypted = age.encrypt(raw, key['recipient'])
    with store.identity(key['key_id']) as identity:
        assert age.decrypt(encrypted, identity) == raw
    exported = store.export(key['key_id'])
    retained = KeyStore(tmp_path, age)
    assert retained.public()['keys'][key['key_id']] == key['recipient']
    assert retained.export(key['key_id']) == exported
    path = retained.directory / (key['key_id'] + '.txt')
    assert path.stat().st_mode & 0o777 == 0o600
    path.chmod(0o644)
    with pytest.raises(EncryptionFailure, match='Unsafe'):
        retained.export(key['key_id'])


def test_real_wrong_key_truncated_ciphertext_and_malformed_native_bytes(tmp_path, age):
    store = KeyStore(tmp_path, age)
    first = new_key(store, age, tmp_path)
    second = new_key(store, age, tmp_path)
    malformed = b'{"synthetic": invalid native JSON}'
    ciphertext = age.encrypt(malformed, first['recipient'])
    with store.identity(first['key_id']) as identity:
        assert age.decrypt(ciphertext, identity) == malformed
        with pytest.raises(EncryptionFailure):
            age.decrypt(ciphertext[:-8], identity)
    with store.identity(second['key_id']) as identity:
        with pytest.raises(EncryptionFailure):
            age.decrypt(ciphertext, identity)


def all_objects(directory):
    return git(directory, 'cat-file', '--batch-all-objects', '--batch')


def protected_fixture(save_fixture, age):
    ctx, workflow, root, remote = save_fixture
    workflow.encryption.store = KeyStore(workflow.data.parent, age)
    key = new_key(workflow.encryption.store, age, workflow.data.parent)
    path = 'homeassistant/.storage/core.config_entries'
    (root / path).parent.mkdir(exist_ok=True)
    raw = json.dumps({'version': 1, 'data': {'entries': [
        {'entry_id': 'synthetic-one', 'domain': 'fixture', 'data': {
            'credential': 'SYNTHETIC-TASK17-CANARY-9d137', 'unknown': {'nested': [1, 2, 3]}}},
        {'entry_id': 'synthetic-two', 'data': {'setting': True}}]}}).encode() + b'\r\n'
    (root / path).write_bytes(raw)
    workflow.encryption.intention(tip(remote), path, True)
    return ctx, workflow, root, remote, key, path, raw


def test_selected_encrypted_commit_offline_recovery_and_all_object_containment(save_fixture, age):
    with request_scope('synthetic-admin-one', lambda: None):
        ctx, workflow, root, remote, key, path, raw = protected_fixture(save_fixture, age)
        reviewed = review(ctx, [path])
        outcome = save(ctx, reviewed)
        assert outcome['ok'], outcome
        commit = tip(remote)
        ciphertext = git(remote, 'show', commit + ':' + path)
        assert ciphertext.startswith(b'age-encryption.org/v1\n')
        assert (root / path).read_bytes() == raw
        policy = json.loads(git(remote, 'show', commit + ':.ha-ops/encryption.json'))
        assert policy['files'][path]['key_id'] == key['key_id']
        with workflow.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(ciphertext, identity) == raw
        assert b'SYNTHETIC-TASK17-CANARY' not in all_objects(workflow.git.git_dir)
        assert b'SYNTHETIC-TASK17-CANARY' not in all_objects(remote)


def test_failed_encrypted_commit_has_no_plaintext_unreachable_objects(save_fixture, age):
    with request_scope('synthetic-admin-one', lambda: None):
        ctx, workflow, root, remote, key, path, raw = protected_fixture(save_fixture, age)
        original = tip(remote)
        reviewed = review(ctx, [path])
        def fail(phase):
            if phase == 'staged':
                raise RuntimeError('Synthetic interrupted staging')
        workflow.save.checkpoint = fail
        outcome = save(ctx, reviewed)
        assert not outcome['ok']
        assert tip(remote) == original
        assert (root / path).read_bytes() == raw
        assert b'SYNTHETIC-TASK17-CANARY' not in all_objects(workflow.git.git_dir)
        assert b'SYNTHETIC-TASK17-CANARY' not in all_objects(remote)


from test_native_apply import apply_fixture


def test_encrypted_native_apply_and_explicit_recovery_keep_git_preimages_encrypted(apply_fixture, age):
    with request_scope('synthetic-admin-apply', lambda: None):
        ctx, workflow, root, remote, calls = apply_fixture
        workflow.encryption.store = KeyStore(workflow.data.parent, age)
        new_key(workflow.encryption.store, age, workflow.data.parent)
        path = 'homeassistant/configuration.yaml'
        desired = git(remote, 'show', tip(remote) + ':' + path)
        (root / path).write_bytes(desired)
        workflow.encryption.intention(tip(remote), path, True)
        committed = save(ctx, review(ctx, [path]))
        assert committed['ok'], committed
        before = b'name: live-SYNTHETIC-PREIMAGE-17\n'
        (root / path).write_bytes(before)
        result = command(ctx, 'native_review_apply', {'selected': [path]})
        assert result['ok'], result
        ctx.do_core_check = lambda: (_ for _ in ()).throw(RuntimeError('Synthetic validation refusal'))
        outcome = command(ctx, 'native_apply', dict(review_id=result['native_result']['review_id'], metadata_ack=False, backup_ack=False, parents_ack=False))
        assert not outcome['ok'], outcome
        assert (root / path).read_bytes() == desired
        objects = all_objects(workflow.git.git_dir)
        assert b'SYNTHETIC-PREIMAGE-17' not in objects
        assert b'SYNTHETIC-TARGET-17' not in objects
        operation = ctx.read_state()['active_operation']
        ctx.do_core_check = lambda: None
        rolled_back = command(ctx, 'native_rollback_apply', {'operation_id': operation['command_id']})
        assert rolled_back['ok'], rolled_back
        assert (root / path).read_bytes() == before


from email.message import Message
from types import SimpleNamespace
import encryption_web


def ingress_handler(session='synthetic-browser-session-one'):
    headers = Message()
    for name, value in [('X-Ingress-Path', '/api/hassio_ingress/synthetic_app_token'),
                        ('X-Remote-User-Id', 'synthetic_admin'), ('X-Remote-User-Groups', 'system-admin, system-users'),
                        ('Cookie', 'ingress_session=' + session), ('X-Forwarded-Proto', 'http'),
                        ('X-Forwarded-Host', 'example.invalid')]:
        headers.add_header(name, value)
    return SimpleNamespace(headers=headers, client_address=('172.30.32.2', 1234), command='GET')


@pytest.mark.parametrize('damage', ['peer', 'duplicate-id', 'duplicate-groups', 'missing-groups', 'nonadmin', 'unknown-user', 'duplicate-cookie', 'missing-cookie', 'wrong-path'])
def test_ingress_admin_gate_rejects_untrusted_ambiguous_context(damage):
    handler = ingress_handler()
    if damage == 'peer':
        handler.client_address = ('127.0.0.1', 1234)
    elif damage == 'duplicate-id':
        handler.headers.add_header('x-remote-user-id', 'synthetic_admin')
    elif damage == 'duplicate-groups':
        handler.headers.add_header('x-remote-user-groups', 'system-admin')
    elif damage == 'missing-groups':
        del handler.headers['X-Remote-User-Groups']
    elif damage == 'nonadmin':
        handler.headers.replace_header('X-Remote-User-Groups', 'system-admins, system-users')
    elif damage == 'unknown-user':
        handler.headers.replace_header('X-Remote-User-Id', 'unknown')
    elif damage == 'duplicate-cookie':
        handler.headers.replace_header('Cookie', 'ingress_session=synthetic-browser-one; ingress_session=synthetic-browser-two')
    elif damage == 'missing-cookie':
        del handler.headers['Cookie']
    else:
        handler.headers.replace_header('X-Ingress-Path', '/api/hassio_ingress/other_app_token')
    with pytest.raises(EncryptionFailure):
        encryption_web.identity(handler, '/api/hassio_ingress/synthetic_app_token')


def test_same_user_browser_sessions_have_distinct_view_authority(save_fixture):
    ctx, workflow, root, remote = save_fixture
    ctx.call_supervisor = lambda method, path, timeout: {'data': {'version': '2026.12.0'} if path == '/supervisor/info' else {'ingress_url': '/api/hassio_ingress/synthetic_app_token/'}}
    one = encryption_web.Capability(ingress_handler(), ctx)
    two = encryption_web.Capability(ingress_handler('synthetic-browser-session-two'), ctx)
    assert one.session != two.session
    with request_scope(one.session, one):
        displayed = workflow.preview_summary(ctx.load_options(), ctx.read_state()['operation_generation'], ctx.addon_version(), 'save')
    with request_scope(two.session, two):
        with pytest.raises(RuntimeError, match='stale'):
            workflow.display_preview(ctx.load_options(), ctx.read_state()['operation_generation'], ctx.addon_version(), displayed['ticket'], 'save')


def test_supervisor_session_probe_requires_exact_live_admin_context(save_fixture):
    ctx, workflow, root, remote = save_fixture
    ctx.call_supervisor = lambda method, path, timeout: {'data': {'version': '2026.12.4'} if path == '/supervisor/info' else {'ingress_url': '/api/hassio_ingress/synthetic_app_token/'}}
    capability = encryption_web.Capability(ingress_handler(), ctx)
    observed = []
    class Response:
        status = 200
        def __enter__(self): return self
        def __exit__(self, *args): pass
        def read(self, limit): return self.raw
    def opening(request, timeout):
        from urllib.parse import urlparse, parse_qs
        parsed = urlparse(request.full_url)
        assert parsed.scheme == 'http' and parsed.netloc == 'supervisor'
        assert parsed.path == '/ingress/synthetic_app_token/encryption-probe'
        assert request.get_header('Cookie') == 'ingress_session=synthetic-browser-session-one'
        assert request.get_header('X-ingress-path') == '/api/hassio_ingress/synthetic_app_token'
        challenge = parse_qs(parsed.query)['challenge'][0]
        assert workflow.encryption.probes[challenge] == capability.context
        observed.append(challenge)
        response = Response()
        response.raw = json.dumps({'challenge': challenge, 'administrator': True}).encode()
        return response
    with mock.patch.object(encryption_web.urllib.request, 'build_opener', return_value=SimpleNamespace(open=opening)):
        capability.fresh()
    assert len(observed) == 1 and workflow.encryption.probes == {}
    workflow.encryption.session_epochs[capability.session] = 1
    with pytest.raises(EncryptionFailure, match='expired'):
        capability.fresh()


def test_storage_format_only_pending_warning_cancel_and_unchanged_object_reuse(save_fixture, age):
    with request_scope('synthetic-admin-modes', lambda: None):
        ctx, workflow, root, remote = save_fixture
        workflow.encryption.store = KeyStore(workflow.data.parent, age)
        new_key(workflow.encryption.store, age, workflow.data.parent)
        path = 'homeassistant/configuration.yaml'
        workflow.encryption.intention(tip(remote), path, True)
        first = save(ctx, review(ctx, [path]))
        assert first['ok'], first
        commit = tip(remote)
        ciphertext = git(remote, 'show', commit + ':' + path)
        (root / path).write_bytes(workflow.encryption.read(commit, path))
        repeated = save(ctx, review(ctx, [path]))
        assert repeated['ok'], repeated
        # Ordinary Save may publish its independent scope/metadata controls,
        # but unchanged logical encrypted bytes reuse the existing ciphertext.
        commit = tip(remote)
        assert git(remote, 'show', commit + ':' + path) == ciphertext
        unchanged = save(ctx, ordinary_review(ctx, [path]))
        assert unchanged['ok'] and unchanged['native_result']['published'] is False
        assert tip(remote) == commit
        with pytest.raises(EncryptionFailure, match='Confirm'):
            workflow.encryption.intention(commit, path, False)
        assert workflow.encryption.intended(commit, path) is not None
        workflow.encryption.intention(commit, path, False, confirmed=True)
        assert git(remote, 'show', commit + ':' + path) == ciphertext
        disabled = save(ctx, review(ctx, [path]))
        assert disabled['ok'], disabled
        assert git(remote, 'show', tip(remote) + ':' + path) == (root / path).read_bytes()
        assert path not in json.loads(git(remote, 'show', tip(remote) + ':.ha-ops/encryption.json'))['files']


def test_history_reads_retained_key_and_refuses_missing_historical_identity(save_fixture, age):
    with request_scope('synthetic-admin-history', lambda: None):
        ctx, workflow, root, remote, key, path, raw = protected_fixture(save_fixture, age)
        first = save(ctx, review(ctx, [path]))
        assert first['ok'], first
        historical = tip(remote)
        new_key(workflow.encryption.store, age, workflow.data.parent)
        workflow.encryption.pending.clear()
        workflow.encryption.generation += 1
        (root / path).write_bytes(raw.replace(b'synthetic-one', b'synthetic-new'))
        second = save(ctx, review(ctx, [path]))
        assert second['ok'], second
        assert workflow.encryption.read(historical, path) == raw
        old_path = workflow.encryption.store.directory / (key['key_id'] + '.txt')
        old_path.unlink()
        with pytest.raises((EncryptionFailure, FileNotFoundError)):
            workflow.encryption.read(historical, path)
        assert git(remote, 'show', historical + ':' + path).startswith(b'age-encryption.org/v1\n')


def test_malformed_but_complete_decryption_opens_view_and_blocks_effect(save_fixture, age):
    with request_scope('synthetic-admin-invalid', lambda: None):
        ctx, workflow, root, remote = save_fixture
        (root / 'addon_configs').mkdir()
        workflow.encryption.store = KeyStore(workflow.data.parent, age)
        key = new_key(workflow.encryption.store, age, workflow.data.parent)
        path = 'homeassistant/configuration.yaml'
        workflow.encryption.intention(tip(remote), path, True)
        outcome = save(ctx, review(ctx, [path]))
        assert outcome['ok'], outcome
        # Insert a complete valid age blob with invalid native syntax through
        # disposable Git plumbing, never through an effect-admission bypass.
        malformed = b'invalid: [unterminated\n'
        cipher = age.encrypt(malformed, key['recipient'])
        source = tip(remote)
        blob = workflow.git._raw(('hash-object', '-w', '--stdin', '--no-filters'), input_bytes=cipher).strip().decode()
        workflow.git._raw(('update-index', '--cacheinfo', '100644,' + blob + ',' + path))
        tree = workflow.git._raw(('write-tree',)).strip().decode()
        commit = workflow.git._raw(('-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid',
                                    'commit-tree', tree, '-p', source, '-m', 'Malformed complete encrypted fixture')).strip().decode()
        subprocess.run(['git', '-C', str(remote), 'fetch', str(workflow.git.git_dir), commit], check=True, capture_output=True)
        git(remote, 'update-ref', 'refs/heads/main', commit, source)
        workflow.git._raw(('read-tree', source))
        for ignored in workflow._prepared()['skip']:
            workflow.git._raw(('update-index', '--skip-worktree', '--', ignored))
        workflow.prepare(ctx.load_options())
        assert workflow.encryption.read(commit, path) == malformed
        assert workflow.encryption.status(commit, path)['decrypted']
        from test_native_save import fingerprint
        before=fingerprint(root),workflow._index(),tip(remote)
        refused = command(ctx, 'native_review_apply', {'selected': [path]})
        assert not refused['ok'] and 'Code: syntax_invalid.' in refused['message']
        assert (fingerprint(root),workflow._index(),tip(remote))==before


@pytest.mark.parametrize('damage', ['digest', 'duplicate', 'symlink', 'traversal', 'extra', 'binary-digest'])
def test_runtime_installer_refuses_tampered_archives_before_install(tmp_path, damage):
    import hashlib
    import importlib.util
    import tarfile
    installer_path = Path(__file__).resolve().parents[1] / 'runtime-age-install.py'
    spec = importlib.util.spec_from_file_location('age_runtime_installer_proof', installer_path)
    installer = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(installer)
    payload = io.BytesIO()
    with tarfile.open(fileobj=payload, mode='w:gz') as archive:
        for name, kind in installer.MEMBERS.items():
            member = tarfile.TarInfo(name)
            if kind == 'directory':
                member.type = tarfile.DIRTYPE
                archive.addfile(member)
            else:
                value = b'synthetic-' + name.encode()
                member.size = len(value)
                archive.addfile(member, io.BytesIO(value))
        if damage in {'duplicate', 'symlink', 'traversal', 'extra'}:
            name = {'duplicate': 'age/age', 'symlink': 'age/linked', 'traversal': '../outside', 'extra': 'age/unexpected'}[damage]
            member = tarfile.TarInfo(name)
            if damage == 'symlink':
                member.type = tarfile.SYMTYPE
                member.linkname = '/outside'
            archive.addfile(member)
    raw = payload.getvalue()
    lock = {'architectures': {'fixture': {'url': 'https://example.invalid/pinned',
        'sha256': '0' * 64 if damage == 'digest' else hashlib.sha256(raw).hexdigest(),
        'binaries': {name: hashlib.sha256(b'synthetic-age/' + name.encode()).hexdigest()
                     for name in ('age', 'age-keygen')}}}}
    if damage == 'binary-digest':
        lock['architectures']['fixture']['binaries']['age'] = '0' * 64
    path = tmp_path / 'lock.json'
    path.write_text(json.dumps(lock))
    output = tmp_path / 'installed'
    with mock.patch.object(installer.urllib.request, 'urlopen', return_value=io.BytesIO(raw)):
        with pytest.raises(ValueError):
            installer.install('fixture', path, output)
    assert not output.exists()


def test_issued_apply_retains_only_operation_authority_after_session_loss(apply_fixture, age):
    permitted = [True]
    def guard():
        if not permitted[0]:
            raise EncryptionFailure('Synthetic session expired')
    with request_scope('synthetic-admin-issued', guard):
        ctx, workflow, root, remote, calls = apply_fixture
        workflow.encryption.store = KeyStore(workflow.data.parent, age)
        new_key(workflow.encryption.store, age, workflow.data.parent)
        path = 'homeassistant/configuration.yaml'
        desired = git(remote, 'show', tip(remote) + ':' + path)
        (root / path).write_bytes(desired)
        workflow.encryption.intention(tip(remote), path, True)
        assert save(ctx, review(ctx, [path]))['ok']
        (root / path).write_bytes(b'name: synthetic-live-before\n')
        prepared = command(ctx, 'native_review_apply', {'selected': [path]})
        assert prepared['ok'], prepared
        def checked_after_write():
            assert (root / path).read_bytes() == desired
            permitted[0] = False
        ctx.do_core_check = checked_after_write
        applied = command(ctx, 'native_apply', dict(review_id=prepared['native_result']['review_id'], metadata_ack=False, backup_ack=False, parents_ack=False))
        assert applied['ok'], applied
        assert ctx.read_state()['active_operation'] is None
        assert (root / path).read_bytes() == desired
        assert not workflow.snapshot(ctx.load_options())['credential_plaintext_available']
        with pytest.raises(EncryptionFailure,match='expired'):workflow.encryption.require()
        with pytest.raises(EncryptionFailure,match='expired'):workflow.encryption.read(tip(remote),path)


def test_whole_file_encryption_preserves_eight_mib_with_ciphertext_overhead(save_fixture, age):
    with request_scope('synthetic-admin-large', lambda: None):
        ctx, workflow, root, remote = save_fixture
        workflow.encryption.store = KeyStore(workflow.data.parent, age)
        key = new_key(workflow.encryption.store, age, workflow.data.parent)
        path = 'homeassistant/large-encrypted.yaml'
        size = 8 * 1024 * 1024
        raw = b'# synthetic private large file\n'
        raw += b'#' + b'x' * (size - len(raw) - 2) + b'\n'
        assert len(raw) == size
        (root / path).write_bytes(raw)
        workflow.encryption.intention(tip(remote), path, True)
        outcome = save(ctx, review(ctx, [path]))
        assert outcome['ok'], outcome
        ciphertext = git(remote, 'show', tip(remote) + ':' + path)
        assert len(ciphertext) > size
        with workflow.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(ciphertext, identity) == raw


def test_deleted_encrypted_preimage_regression(apply_fixture, age):
    ctx,w,root,remote,calls=apply_fixture
    path='homeassistant/configuration.yaml'
    with request_scope('adverse-admin',lambda:None):
        w.encryption.store=KeyStore(w.data.parent,age)
        new_key(w.encryption.store,age,w.data.parent)
        (root/path).write_bytes(b'name: initial-encrypted\n')
        w.encryption.intention(tip(remote),path,True)
        assert save(ctx,review(ctx,[path]))['ok']
        (root/path).unlink()
        outcome=save(ctx,review(ctx,[path]))
        assert outcome['ok'],outcome
        (root/path).write_bytes(b'name: SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821\n')
        result=command(ctx,'native_review_apply',{'selected':[path]})
        assert result['ok'],result
        ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('controlled validation failure'))
        command(ctx,'native_apply',dict(review_id=result['native_result']['review_id'],metadata_ack=False,backup_ack=False,parents_ack=False))
        assert b'SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821' not in all_objects(w.git.git_dir)
        operation=ctx.read_state()['active_operation']
        assert operation and operation['evidence']['manifest'][path]['encryption']['format']=='age-v1'
        ctx.do_core_check=lambda:None
        rolled_back=command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']})
        assert rolled_back['ok'],rolled_back
        assert b'SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821' in (root/path).read_bytes()
        assert b'SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821' not in all_objects(w.git.git_dir)



def test_remote_deletion_preimage_containment_regression(apply_fixture, age, tmp_path):
    ctx,w,root,remote,calls=apply_fixture
    path='homeassistant/configuration.yaml'
    with request_scope('adverse-admin',lambda:None):
        w.encryption.store=KeyStore(w.data.parent,age)
        new_key(w.encryption.store,age,w.data.parent)
        (root/path).write_bytes(b'name: initial-encrypted\n')
        w.encryption.intention(tip(remote),path,True)
        assert save(ctx,review(ctx,[path]))['ok']
        other=tmp_path/'remote-editor'
        subprocess.run(['git','clone',str(remote),str(other)],capture_output=True,check=True)
        git(other,'config','user.name','Fixture');git(other,'config','user.email','fixture@example.invalid')
        git(other,'rm',path)
        control=other/'.ha-ops/encryption.json'
        value=json.loads(control.read_bytes());value['files'].pop(path);control.write_text(json.dumps(value))
        git(other,'add','.');git(other,'commit','-m','Delete encrypted file');git(other,'push','origin','main')
        w.prepare(ctx.load_options())
        (root/path).write_bytes(b'name: SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821\n')
        result=command(ctx,'native_review_apply',{'selected':[path]})
        assert result['ok'],result
        ctx.do_core_check=lambda:(_ for _ in ()).throw(RuntimeError('controlled validation failure'))
        command(ctx,'native_apply',dict(review_id=result['native_result']['review_id'],metadata_ack=False,backup_ack=False,parents_ack=False))
        assert b'SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821' not in all_objects(w.git.git_dir)
        operation=ctx.read_state()['active_operation']
        assert operation and operation['evidence']['manifest'][path]['encryption']['format']=='age-v1'
        ctx.do_core_check=lambda:None
        rolled_back=command(ctx,'native_rollback_apply',{'operation_id':operation['command_id']})
        assert rolled_back['ok'],rolled_back
        assert b'SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821' in (root/path).read_bytes()
        assert b'SYNTHETIC-DELETED-PROTECTED-PREIMAGE-17821' not in all_objects(w.git.git_dir)



def test_classic_historical_policy_reads_through_shared_adapter_but_stays_inactive(save_fixture, age, tmp_path):
    with request_scope('historical-classic-admin', lambda: None):
        ctx, workflow, root, remote = save_fixture
        identity = tmp_path / 'classic-identity.txt'
        subprocess.run([age.keygen, '-pq=false', '-o', str(identity)], capture_output=True, check=True)
        store = KeyStore(workflow.data.parent, age)
        workflow.encryption.store = store
        key = store.import_key(identity.read_bytes(), active=False)
        path = 'homeassistant/configuration.yaml'
        raw = b'name: synthetic historical classic\n'
        encoded = subprocess.run([age.executable, '--encrypt', '--recipient', key['recipient']], input=raw, capture_output=True, check=True).stdout
        policy = EncryptionPolicy({path:dict(format='age-v1',recipient=key['recipient'],key_id=key['key_id'])}).encode()
        for name, value in ((path,encoded),('.ha-ops/encryption.json',policy)):
            oid = workflow.git._raw(('hash-object','-w','--stdin','--no-filters'),input_bytes=value).strip().decode()
            workflow.git._raw(('update-index','--add','--cacheinfo','100644,'+oid+','+name))
        tree = workflow.git._raw(('write-tree',)).strip().decode()
        commit = workflow.git._raw(('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-m','Historical classic fixture')).strip().decode()
        assert workflow.encryption.read(commit,path)==raw
        assert store.public()['active'] is None
        with pytest.raises(EncryptionFailure):
            store.select(key['key_id'])
        with pytest.raises(EncryptionFailure):
            age.encrypt(raw,key['recipient'])


def test_lock_purges_teardown_drafts_and_synchronizes_tree_without_late_resurrection():
    source=(Path(__file__).resolve().parents[1]/'frontend/src/ha-ops.js').read_text()
    component=source[source.index('class HaOpsNativePreview extends'):source.index("customElements.define('ha-ops-native-preview'")]
    script="""
const assert=require('node:assert/strict');
class LitElement{connectedCallback(){} requestUpdate(){}}
const css=()=>'',html=()=>'',nothing=null;
const baseUrl=()=>new URL('http://synthetic.invalid/');
"""+component+"""
(async()=>{
 const panel=new HaOpsNativePreview();panel.connectedCallback();clearInterval(panel.recoveryTimer);
 panel.connection='connected';panel.blocked=false;panel.config={source:'fixed'};
 const path='homeassistant/test.yaml';
 panel.result={patches:[{path,encrypted:true,decrypted:true}],source:'fixed',intent:'save'};
 let removed=false;
 const editor={snapshot:{path},session:{dirty:true},captureCandidate:()=>({result:'SYNTHETIC-DECRYPTED-DRAFT'}),suspend:()=>({session:{dirty:true,document:'SYNTHETIC-DECRYPTED-DRAFT'}}),remove:()=>{removed=true;}};
 panel.renderRoot={querySelectorAll:()=>removed?[]:[editor]};panel.nativeEditor=()=>removed?null:editor;
 panel.fileDetails.set(path,{snapshot:{path}});
 panel.nativeDrafts.set(JSON.stringify(['save','homeassistant/ordinary.yaml']),{session:{document:'ordinary draft'}});
 panel.treeBranches=new Map([['homeassistant',{items:[{path,name:'test.yaml',kind:'file',encrypted:true,decrypted:true}],pages:1,size:1}]]);
 let finish;
 panel.readNativeJson=()=>new Promise(resolve=>{finish=resolve;});
 const loading=panel.loadBranch('homeassistant',false,true);await new Promise(resolve=>setImmediate(resolve));
 const oldEpoch=panel.treeEpoch;
 panel.encryptionLocked();
 assert(panel.treeEpoch>oldEpoch);
 assert.equal(panel.nativeDrafts.size,1);
 assert(panel.nativeDrafts.has(JSON.stringify(['save','homeassistant/ordinary.yaml'])));
 assert.equal(panel.treeBranches.get('homeassistant').items[0].decrypted,false);
 finish({items:[{path,name:'test.yaml',kind:'file',encrypted:true,decrypted:true}],size:1,page:0,page_size:50,path:'homeassistant'});
 await loading;
 assert.equal(panel.treeBranches.get('homeassistant').items[0].decrypted,false);
 panel.runCommand=async()=>({native_result:{source:'fixed',intent:'save',patches:[{path,encrypted:true,decrypted:true}]}});
 await panel.act('native_preview');
 assert.equal(panel.treeBranches.get('homeassistant').items[0].decrypted,true);
 panel.syncEncryptionRows([{path,encrypted:true,decrypted:false}],'obsolete');
 assert.equal(panel.treeBranches.get('homeassistant').items[0].decrypted,true);
})().catch(error=>{console.error(error);process.exitCode=1;});
"""
    result=subprocess.run(['node','--input-type=commonjs','-'],input=script,capture_output=True,text=True,timeout=10)
    assert result.returncode==0,result.stderr


def test_pure_identity_validation_and_typed_failures(tmp_path, age):
    from native_encryption import InvalidIdentity, ProviderUnavailable
    store = KeyStore(tmp_path, age)
    raw = subprocess.run([age.keygen, '-pq=true'], capture_output=True, check=True).stdout
    before = list(tmp_path.iterdir())
    valid = age.validate_identity(raw, expected_key_id='0' * 64)
    assert valid['valid'] and valid['can_select'] and valid['matches_expected'] is False
    assert list(tmp_path.iterdir()) == before and not store.directory.exists()
    for value in (b'', b'not a private key', b'\xff', raw + raw, b'X' * 65537):
        with pytest.raises(InvalidIdentity, match='Invalid key format'):
            age.validate_identity(value)
    assert not store.directory.exists()
    first = store.import_key(raw, active=True)
    catalog = store.directory / 'catalog.json'
    witness = (catalog.read_bytes(), catalog.stat().st_mtime_ns, catalog.stat().st_ino)
    assert not store.import_key(raw, active=True)['selection_changed']
    assert not store.select(first['key_id'])['selection_changed']
    assert (catalog.read_bytes(), catalog.stat().st_mtime_ns, catalog.stat().st_ino) == witness
    assert age.validate_identity(raw)['key_id'] == first['key_id']
    assert (catalog.read_bytes(), catalog.stat().st_mtime_ns, catalog.stat().st_ino) == witness
    framing = b'AGE-SECRET-KEY-1SYNTHETIC\n'
    path = executable(tmp_path, 'import sys\nsys.exit(1)\n')
    with pytest.raises(InvalidIdentity):
        Age(path, path).validate_identity(framing)
    path = executable(tmp_path, 'import os,signal\nos.kill(os.getpid(),signal.SIGTERM)\n')
    with pytest.raises(ProviderUnavailable):
        Age(path, path).validate_identity(framing)
    with pytest.raises(ProviderUnavailable):
        Age('/nonexistent/age', '/nonexistent/age-keygen').validate_identity(framing)
    path = executable(tmp_path, 'import time\ntime.sleep(10)\n')
    with pytest.raises(ProviderUnavailable):
        Age(path, path, timeout=.1).validate_identity(framing)
    path = executable(tmp_path, 'import sys\nsys.exit(1)\n')
    calls=[]
    def revoked():
        calls.append(True)
        if len(calls)>2: raise EncryptionFailure('authority revoked')
    with pytest.raises(EncryptionFailure, match='authority revoked'):
        Age(path,path).validate_identity(framing,revoked)


def test_key_reselection_is_arbitrary_and_noop_preserves_catalog(tmp_path, age):
    store=KeyStore(tmp_path,age)
    keys=[new_key(store,age,tmp_path) for _ in range(3)]
    for index in (0,1,0,2):
        result=store.select(keys[index]['key_id'])
        assert result['selection_changed']
        assert store.public()['active']==keys[index]['key_id']
        catalog=store.directory/'catalog.json'
        before=(catalog.read_bytes(),catalog.stat().st_mtime_ns,catalog.stat().st_ino)
        assert not store.select(keys[index]['key_id'])['selection_changed']
        assert not store.import_key(store.export(keys[index]['key_id']),True)['selection_changed']
        assert (catalog.read_bytes(),catalog.stat().st_mtime_ns,catalog.stat().st_ino)==before
    assert len(store.public()['keys'])==3
    retained=store.directory/(keys[0]['key_id']+'.txt')
    retained.write_bytes(store.export(keys[1]['key_id']))
    with pytest.raises(EncryptionFailure, match='differs'):
        store.select(keys[0]['key_id'])


def test_validation_http_no_effects_noop_invalidation_and_exact_fields(save_fixture, age):
    from native_encryption import ProviderUnavailable
    ctx, workflow, root, remote = save_fixture
    workflow.encryption.store=KeyStore(workflow.data.parent,age)
    store=workflow.encryption.store
    raw=subprocess.run([age.keygen,'-pq=true'],capture_output=True,check=True).stdout.decode()
    def call(action, body):
        data=json.dumps(body).encode();headers=Message()
        headers['Content-Length']=str(len(data));headers['Content-Type']='application/json'
        output=[]
        handler=SimpleNamespace(path='/encryption/'+action,command='POST',headers=headers,rfile=io.BytesIO(data),send_json=lambda value,status=200:output.append((status,value)))
        with request_scope('synthetic-http-admin',lambda:None), mock.patch('web.reserve_action_slot',return_value=(True,{},True)), mock.patch('web.release_action_slot') as release:
            assert encryption_web.request(handler,ctx)
            release.assert_called_once_with(ctx,True)
        return output[0]
    workflow.encryption.pending['retained']='intention'
    workflow.display_previews['retained']='preview'
    generation=workflow.encryption.generation
    with mock.patch.object(workflow.save,'clear_review') as save_clear, mock.patch.object(workflow.apply,'clear_review') as apply_clear:
        status,value=call('validate',{'identity':raw,'expected_key_id':'0'*64})
        assert status==200 and value['valid'] and not value['matches_expected']
        assert not store.directory.exists()
        assert workflow.encryption.generation==generation
        assert workflow.encryption.pending=={'retained':'intention'} and workflow.display_previews=={'retained':'preview'}
        save_clear.assert_not_called();apply_clear.assert_not_called()
        assert call('validate',{'identity':'malformed'})==(200,dict(ok=True,valid=False,message='Invalid key format'))
        assert call('validate',{'identity':raw,'expected_key_id':None})[0]==403
        with mock.patch.object(age,'validate_identity',side_effect=ProviderUnavailable('provider interrupted')):
            status,value=call('validate',{'identity':raw})
            assert status==503 and not value['ok'] and 'Code: provider_failed.' in value['message']
        status,created=call('import',{'identity':raw,'active':True})
        assert status==200 and created['selection_changed']
        assert workflow.encryption.generation==generation+1
        save_clear.assert_called_once();apply_clear.assert_called_once()
        workflow.encryption.pending['retained']='intention';workflow.display_previews['retained']='preview'
        save_clear.reset_mock();apply_clear.reset_mock()
        assert call('import',{'identity':raw,'active':True})[1]['selection_changed'] is False
        assert call('active',{'key_id':created['key_id']})[1]['selection_changed'] is False
        assert workflow.encryption.generation==generation+1
        assert workflow.encryption.pending=={'retained':'intention'} and workflow.display_previews=={'retained':'preview'}
        save_clear.assert_not_called();apply_clear.assert_not_called()


def test_validation_retains_request_authorization_and_origin_boundary(save_fixture):
    ctx, workflow, root, remote=save_fixture
    ctx.call_supervisor=lambda method,path,timeout:{'data':{'version':'2026.12.4'} if path=='/supervisor/info' else {'ingress_url':'/api/hassio_ingress/synthetic_app_token/'}}
    handler=ingress_handler();handler.command='POST';handler.headers['Origin']='http://other.invalid'
    with pytest.raises(EncryptionFailure,match='Origin'):
        encryption_web.Capability(handler,ctx)
    handler.headers.replace_header('Origin','http://example.invalid')
    capability=encryption_web.Capability(handler,ctx)
    assert capability.session
    data=json.dumps({'identity':'malformed'}).encode();headers=Message();headers['Content-Length']=str(len(data));headers['Content-Type']='application/json';output=[]
    request=SimpleNamespace(path='/encryption/validate',command='POST',headers=headers,rfile=io.BytesIO(data),send_json=lambda value,status=200:output.append((status,value)))
    with mock.patch('web.reserve_action_slot',return_value=(True,{},True)),mock.patch('web.release_action_slot') as release:
        assert encryption_web.request(request,ctx)
        release.assert_called_once_with(ctx,True)
    assert output[0][0]==403 and output[0][1]['ok'] is False
    assert not workflow.encryption.store.directory.exists()


def encryption_review(ctx, paths):
    result = command(ctx, 'native_review_save', dict(selected=paths, subject='Apply reviewed encryption', purpose='encryption'))
    assert result['ok'], result
    return result['native_result']


def test_management_mixed_git_bytes_and_new_snapshot_dispatcher(save_fixture, age):
    with request_scope('management-mixed', lambda: None):
        ctx, w, root, remote = save_fixture
        w.encryption.store = KeyStore(w.data.parent, age)
        key = new_key(w.encryption.store, age, w.data.parent)
        existing, new = 'homeassistant/configuration.yaml', 'homeassistant/new.yaml'
        original = tip(remote)
        git_bytes = git(remote, 'show', original + ':' + existing)
        live_bytes = (root / existing).read_bytes()
        new_bytes = b'name: MANAGEMENT-NEW-SENTINEL\n'
        (root / new).write_bytes(new_bytes)
        w.encryption.intention(original, existing, True)
        w.encryption.intention(original, new, True)
        result = encryption_review(ctx, [existing, new])
        assert [row['encryption_source'] for row in result['files']] == ['Git', 'Reviewed Home Assistant Snapshot']
        outcome = save(ctx, result)
        assert outcome['ok'], outcome
        commit = tip(remote)
        with w.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(git(remote, 'show', commit + ':' + existing), identity) == git_bytes
        with w.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(git(remote, 'show', commit + ':' + new), identity) == new_bytes
        assert (root / existing).read_bytes() == live_bytes
        assert (root / new).read_bytes() == new_bytes
        assert git(remote, 'show', commit + ':README.md') == b'repository only\n'
        assert b'MANAGEMENT-NEW-SENTINEL' not in all_objects(w.git.git_dir)
        assert b'MANAGEMENT-NEW-SENTINEL' not in all_objects(remote)
        assert ctx.read_state()['active_operation'] is None
        assert not w.encryption.pending['management-mixed']
        assert w.save._active_encryption_record is None


@pytest.mark.parametrize('point', ['review', 'remote-wait', 'staged'])
def test_management_new_snapshot_staleness_refuses(save_fixture, age, point):
    with request_scope('management-stale', lambda: None):
        ctx, w, root, remote = save_fixture
        w.encryption.store = KeyStore(w.data.parent, age)
        new_key(w.encryption.store, age, w.data.parent)
        path = 'homeassistant/new.yaml'; original = tip(remote)
        w.encryption.intention(original, path, True)
        result = encryption_review(ctx, [path])
        if point == 'review':
            (root / path).write_text('name: changed after review\n')
            outcome = save(ctx, result)
        elif point == 'staged':
            w.save.checkpoint = lambda phase: (root / path).write_text('name: changed while staging\n') if phase == 'staged' else None
            outcome = save(ctx, result)
        else:
            actual = w.git.remote_tip
            def delayed(*args, **kwargs):
                value = actual(*args, **kwargs)
                (root / path).write_text('name: changed during remote wait\n')
                return value
            with mock.patch.object(w.git, 'remote_tip', side_effect=delayed):
                outcome = save(ctx, result)
        assert not outcome['ok'], outcome
        assert tip(remote) == original


def test_management_bootstraps_absent_selection_with_exact_tracking(save_fixture, age):
    with request_scope('management-bootstrap', lambda: None):
        ctx, w, root, remote = save_fixture
        (w.data / 'selection.json').unlink()
        w.encryption.store = KeyStore(w.data.parent, age)
        new_key(w.encryption.store, age, w.data.parent)
        existing, new = 'homeassistant/configuration.yaml', 'homeassistant/new.yaml'
        original = tip(remote)
        with pytest.raises(GitFailure,match='Track'):w.encryption.intention(original,new,True)
        w.confirm(dict(include=[],exclude=[],file_include=[existing,new],file_exclude=[]))
        w.encryption.intention(original, existing, True)
        w.encryption.intention(original, new, True)
        result = encryption_review(ctx, [existing, new])
        assert (w.data / 'selection.json').exists()
        outcome = save(ctx, result)
        assert outcome['ok'], outcome
        assert w.scope.load().file_include == tuple(sorted((existing,new)))
        assert w.scope.load().exclude == ()
        assert json.loads(git(remote, 'show', tip(remote) + ':.ha-ops/selection.json'))['file_include'] == sorted((existing,new))


def test_management_ordinary_save_preserves_persisted_key_and_new_pending_refuses(save_fixture, age):
    with request_scope('management-ordinary', lambda: None):
        ctx, w, root, remote = save_fixture
        w.encryption.store = KeyStore(w.data.parent, age)
        first = new_key(w.encryption.store, age, w.data.parent)
        path = 'homeassistant/configuration.yaml'
        w.encryption.intention(tip(remote), path, True)
        assert save(ctx, encryption_review(ctx, [path]))['ok']
        second = new_key(w.encryption.store, age, w.data.parent)
        w.encryption.generation += 1
        w.encryption.intention(tip(remote), path, False, confirmed=True)
        raw = b'name: ordinary-content-with-persisted-key\n'
        (root / path).write_bytes(raw)
        result = ordinary_review(ctx, [path])
        assert save(ctx, result)['ok']
        commit = tip(remote)
        policy = json.loads(git(remote, 'show', commit + ':.ha-ops/encryption.json'))
        assert policy['files'][path]['key_id'] == first['key_id']
        with w.encryption.store.identity(first['key_id']) as identity:
            assert age.decrypt(git(remote, 'show', commit + ':' + path), identity) == raw
        assert w.encryption.pending['management-ordinary'][path] is None
        new = 'homeassistant/new.yaml'
        private = b'name: NO-PLAINTEXT-NEW-PENDING-41928\n'
        (root / new).write_bytes(private)
        w.encryption.intention(commit, new, True)
        refusal = command(ctx, 'native_review_save', dict(selected=[new], subject='Ordinary cannot bypass encryption review'))
        assert not refusal['ok'] and 'Code: batch_incomplete.' in refusal['message']
        assert tip(remote) == commit
        assert private not in all_objects(w.git.git_dir)
        assert private not in all_objects(remote)
        assert w.encryption.pending['management-ordinary'][new]['key_id'] == second['key_id']
        assert w.encryption.status(commit, path)['encryption_pending']


def test_management_absent_live_existing_git_and_exact_excluded_file_tracking(save_fixture, age):
    from native_scope import Selection
    with request_scope('management-minimal', lambda: None):
        ctx, w, root, remote = save_fixture
        existing, new = 'homeassistant/configuration.yaml', 'homeassistant/new.yaml'
        (root / existing).unlink()
        w.scope.confirm(Selection(('homeassistant',), ('homeassistant/new.yaml', 'homeassistant/nested')))
        w.confirm(dict(include=['homeassistant'],exclude=['homeassistant/new.yaml','homeassistant/nested'],file_include=[new],file_exclude=[]))
        original_local = w.scope.load()
        w.encryption.store = KeyStore(w.data.parent, age)
        key = new_key(w.encryption.store, age, w.data.parent)
        original = tip(remote)
        w.encryption.intention(original, existing, True)
        w.encryption.intention(original, new, True)
        result = encryption_review(ctx, [existing, new])
        assert result['exclusions'] == []
        assert save(ctx, result)['ok']
        assert not (root / existing).exists()
        assert w.scope.load()==original_local
        assert w.scope.load().exclude == ('homeassistant/nested','homeassistant/new.yaml')
        assert git(remote, 'show', tip(remote) + ':homeassistant/nested/deleted.yaml')
        with w.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(git(remote, 'show', tip(remote) + ':' + existing), identity) == git(remote, 'show', original + ':' + existing)


@pytest.mark.parametrize('point', ['published', 'before-local-scope'])
def test_management_recovery_finalizes_tracking_without_republication(save_fixture, age, point):
    with request_scope('management-recovery', lambda: None):
        ctx, w, root, remote = save_fixture
        (w.data / 'selection.json').unlink()
        w.encryption.store = KeyStore(w.data.parent, age)
        new_key(w.encryption.store, age, w.data.parent)
        path = 'homeassistant/new.yaml'
        w.confirm(dict(include=[],exclude=[],file_include=[path],file_exclude=[]))
        w.encryption.intention(tip(remote), path, True)
        result = encryption_review(ctx, [path])
        if point == 'published':
            w.save.checkpoint = lambda phase: (_ for _ in ()).throw(RuntimeError('Lost publication response')) if phase == 'published' else None
            outcome = save(ctx, result)
        else:
            with mock.patch.object(w.save, '_finalize_encryption', side_effect=RuntimeError('Interrupted local control finalization')):
                outcome = save(ctx, result)
        assert not outcome['ok'], outcome
        operation = ctx.read_state()['active_operation']; assert operation
        committed = tip(remote)
        ctx.repair_startup_state()
        with mock.patch.object(w.git, 'publish_child', side_effect=AssertionError('Inspection cannot push')):
            inspected = command(ctx, 'native_inspect_save', dict(operation_id=operation['command_id']))
        assert inspected['ok'], inspected
        assert tip(remote) == committed
        assert w.scope.load().file_include == (path,)
        assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('point', ['staging', 'policy', 'parent', 'authority', 'scope', 'index'])
def test_management_adverse_prepublication_changes_preserve_remote(save_fixture, age, point):
    from native_scope import Selection
    permitted = [True]
    def guard():
        if not permitted[0]: raise EncryptionFailure('Fixture authority revoked')
    with request_scope('management-adverse', guard):
        ctx, w, root, remote = save_fixture
        w.encryption.store = KeyStore(w.data.parent, age)
        new_key(w.encryption.store, age, w.data.parent)
        path = 'homeassistant/new.yaml'; source = tip(remote)
        w.encryption.intention(source, path, True)
        result = encryption_review(ctx, [path])
        def change(phase):
            if phase != ('staging' if point == 'staging' else 'staged'): return
            if point == 'staging': (root / path).write_text('name: changed before object write\n')
            elif point == 'policy': (root / '.gitignore').write_text('*.yaml\n')
            elif point == 'parent': (root / 'homeassistant').chmod(0o700)
            elif point == 'authority': permitted[0] = False
            elif point == 'scope': w.scope.confirm(Selection(('homeassistant',), ('homeassistant/nested',)))
            else:
                oid = w.git._raw(('hash-object', '-w', '--stdin'), input_bytes=b'foreign synthetic index').strip().decode()
                w.git._raw(('update-index', '--add', '--cacheinfo', '100644,' + oid + ',foreign.txt'))
        w.save.checkpoint = change
        outcome = save(ctx, result)
        assert not outcome['ok'], outcome
        assert tip(remote) == source
        if point == 'index': assert b'foreign.txt' in w.git._raw(('ls-files', '-z'))


def test_management_projection_and_ordinary_preview_ignore_pending_rotation(save_fixture, age):
    with request_scope('management-projection', lambda: None):
        ctx, w, root, remote = save_fixture
        w.encryption.store = KeyStore(w.data.parent, age)
        first = new_key(w.encryption.store, age, w.data.parent)
        path = 'homeassistant/configuration.yaml'
        w.encryption.intention(tip(remote), path, True)
        assert save(ctx, encryption_review(ctx, [path]))['ok']
        current = tip(remote)
        (root / path).write_bytes(w.encryption.read(current, path))
        second = new_key(w.encryption.store, age, w.data.parent)
        rows = w.encryption.management(current)
        assert len(rows) == 1 and rows[0]['encrypted'] and rows[0]['encryption_pending']
        preview = w.preview(ctx.load_options())
        assert not next(row for row in preview['patches'] if row['path'] == path)['patch']
        assert json.loads(w.encryption.control(current, [path], [], w._tree(current)))['files'][path]['key_id'] == first['key_id']
        assert w.encryption.intended(current, path)['key_id'] == second['key_id']


@pytest.mark.parametrize('payload', [
    dict(purpose='encryption', selected=[], subject='No pending changes'),
    dict(purpose=True, selected=[], subject='Invalid purpose'),
    dict(purpose='encryption', selected=['homeassistant/new.yaml'], subject='Not intended'),
])
def test_management_review_rejects_empty_unintended_and_unknown_purpose(save_fixture, age, payload):
    with request_scope('management-schema', lambda: None):
        ctx, w, root, remote = save_fixture
        w.encryption.store = KeyStore(w.data.parent, age)
        new_key(w.encryption.store, age, w.data.parent)
        original = tip(remote)
        outcome = command(ctx, 'native_review_save', payload)
        assert not outcome['ok'], outcome
        assert tip(remote) == original
        assert ctx.read_state()['active_operation'] is None


@pytest.mark.parametrize('initial', ['absent', 'excluded-parent'])
def test_management_exact_file_scope_survives_inventory_preview_and_reconfirmation(save_fixture, age, initial):
    from native_scope import Selection
    with request_scope('management-scope-consumers', lambda: None):
        ctx, w, root, remote = save_fixture
        new = 'homeassistant/encryption-only/new.yaml'
        (root / new).parent.mkdir()
        (root / new).write_text('name: exact file tracking\n')
        sibling = 'homeassistant/not-selected.yaml'
        (root / sibling).write_text('name: excluded sibling\n')
        if initial == 'absent':
            (w.data / 'selection.json').unlink()
        else:
            w.scope.confirm(Selection((), ('homeassistant',)))
        w.encryption.store = KeyStore(w.data.parent, age)
        new_key(w.encryption.store, age, w.data.parent)
        with pytest.raises(GitFailure,match='Track'):w.encryption.intention(tip(remote),new,True)
        w.confirm(dict(include=[],exclude=['homeassistant'] if initial=='excluded-parent' else [],file_include=[new],file_exclude=[]))
        w.encryption.intention(tip(remote), new, True)
        assert save(ctx, encryption_review(ctx, [new]))['ok']
        selection = w.scope.load()
        assert selection.file_include == (new,)
        assert not selection.selected(sibling)
        inventory = w.scope.inventory(selection)
        assert inventory.complete and inventory.paths == (new,)
        preview = w.preview(ctx.load_options())
        assert not preview['issues']
        assert new in [row['path'] for row in preview['patches']]
        (root / 'homeassistant' / 'another').mkdir()
        (root / 'homeassistant' / 'another' / 'included.yaml').write_text('name: included\n')
        payload = dict(include=list(selection.include)+['homeassistant/another'],exclude=list(selection.exclude),file_include=list(selection.file_include),file_exclude=list(selection.file_exclude))
        confirmed = command(ctx, 'native_confirm_selection', payload)
        assert confirmed['ok'], confirmed
        assert w.scope.load().selected(new) and not w.scope.load().selected(sibling)
        assert w.scope.inventory(w.scope.load()).complete
        # A tracked leaf can disappear without making its retained rule invalid.
        (root / new).unlink()
        (root / new).parent.rmdir()
        assert command(ctx, 'native_confirm_selection', payload)['ok']
        deletion = w.preview(ctx.load_options())
        assert not deletion['issues']
        assert next(row for row in deletion['patches'] if row['path'] == new)['metadata']['deleted']
        # Arbitrary missing folders/files and no-follow violations remain refused.
        assert not command(ctx, 'native_confirm_selection', dict(include=[new, 'homeassistant/missing'], exclude=[]))['ok']
        (root / new).parent.mkdir()
        (root / new).symlink_to(root / sibling)
        assert not command(ctx, 'native_confirm_selection', payload)['ok']


def test_policy_eligibility_new_ignored_tracked_and_stale_batch(save_fixture, age):
    with request_scope('policy-admission', lambda: None):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);new_key(w.encryption.store,age,w.data.parent)
        source=tip(remote);tracked='homeassistant/configuration.yaml';ignored='homeassistant/blocked.tmp';allowed='homeassistant/nested/keep.tmp'
        (root/ignored).write_text('name: ignored\n')
        states=w.encryption_eligibility(source,[tracked,ignored,allowed])
        assert states[tracked]['encryption_eligible'] and states[allowed]['encryption_eligible']
        assert states[ignored]['encryption_reason']=='Ignored by .gitignore'
        assert states[ignored]['ignored'] is True and states[ignored]['ignore_source']=='gitignore'
        before=w._index();old_pending=dict(w.encryption.pending)
        with pytest.raises(EncryptionFailure,match='blocked.tmp: Ignored by .gitignore'):
            w.encryption.intention(source,ignored,True)
        assert w._index()==before and w.encryption.pending==old_pending and tip(remote)==source
        rows=w.tree('homeassistant',0,100)['items']
        assert next(row for row in rows if row['path']==ignored)['encryption_eligible'] is False
        assert next(row for row in rows if row['path']==ignored)['eligible'] is True
        # Already tracked source entries remain valid despite a new live ignore rule.
        (root/'.gitignore').write_text('*.tmp\n*.yaml\n')
        assert w.encryption_eligibility(source,[tracked])[tracked]['encryption_eligible']
        w.encryption.intention(source,tracked,True)
        assert encryption_review(ctx,[tracked])['files'][0]['encryption_source']=='Git'
        (root/'.gitignore').write_text('*.tmp\n')
        w.encryption.intention(source,'homeassistant/new.yaml',True)
        (root/'.gitignore').write_text('*.tmp\n*.yaml\n')
        status=w.encryption.management(source)
        blocked=next(row for row in status if row['path']=='homeassistant/new.yaml')
        assert blocked['encryption_pending'] and not blocked['encryption_eligible']
        failed=command(ctx,'native_review_save',dict(purpose='encryption',selected=[tracked,'homeassistant/new.yaml'],subject='Blocked complete batch'))
        assert not failed['ok'] and 'homeassistant/new.yaml' in failed['message']
        assert w._index()==before and tip(remote)==source and len(w.encryption.pending['policy-admission'])==2
        w.encryption.intention(source,'homeassistant/new.yaml',False)
        assert not w.encryption.changed(source,'homeassistant/new.yaml')


def test_policy_eligibility_snapshot_info_exclude_malformed_and_no_index_authority(save_fixture):
    ctx,w,root,remote=save_fixture
    source=tip(remote);path='homeassistant/new.yaml';ignored='homeassistant/blocked.tmp'
    (root/ignored).write_text('fixture\n')
    before=w._index();tip_before=tip(remote)
    exclude=w.git.git_dir/'info/exclude';original=exclude.read_bytes() if exclude.exists() else None
    exclude.parent.mkdir(exist_ok=True);exclude.write_text('homeassistant/new.yaml\n')
    assert w.encryption_eligibility(source,[path])[path]['encryption_reason']=='Ignored by Git info/exclude'
    observed=w.encryption_eligibility(source,[path])[path]
    assert observed['ignored'] is True and observed['ignore_source']=='info_exclude'
    tracked='homeassistant/configuration.yaml'
    exclude.write_text('homeassistant/new.yaml\nhomeassistant/configuration.yaml\n')
    w.git._raw(('update-index','--force-remove','--',tracked))
    row=next(row for row in w.tree('homeassistant',0,100)['items'] if row['path']==tracked)
    assert row['tracked'] is False and row['encryption_eligible'] is True
    assert row['ignored'] is True and row['ignore_source']=='info_exclude'
    w.git._raw(('read-tree',source))
    for skipped in w._prepared()['skip']:w.git._raw(('update-index','--skip-worktree','--',skipped))
    if original is None:exclude.unlink()
    else:exclude.write_bytes(original)
    actual=type(w.git)._raw
    def malformed(g,command,*args,**kwargs):
        if 'check-ignore' in command:return b'malformed-output'
        return actual(g,command,*args,**kwargs)
    with mock.patch.object(type(w.git),'_raw',new=malformed):
        value=w.encryption_eligibility(source,[path])[path]
        assert not value['encryption_eligible'] and value['encryption_code']=='malformed' and not value.get('ignored')
    def changed(g,command,*args,**kwargs):
        value=actual(g,command,*args,**kwargs)
        if 'check-ignore' in command:exclude.write_text('homeassistant/new.yaml\n')
        return value
    with mock.patch.object(type(w.git),'_raw',new=changed):
        value=w.encryption_eligibility(source,[path])[path]
        assert not value['encryption_eligible'] and value['encryption_code']=='policy_race' and not value.get('ignored')
    if original is None:exclude.unlink()
    else:exclude.write_bytes(original)
    oid=w.git._raw(('hash-object','-w','--stdin'),input_bytes=b'fixture staged accident').strip().decode()
    w.git._raw(('update-index','--add','--cacheinfo','100644,'+oid+','+ignored))
    assert not w.encryption_eligibility(source,[ignored])[ignored]['encryption_eligible']
    w.git._raw(('read-tree',source))
    for skipped in w._prepared()['skip']:w.git._raw(('update-index','--skip-worktree','--',skipped))
    assert w._index()==before and tip(remote)==tip_before
    assert not list((w.data/'encryption-tmp').glob('operation-*'))


def test_policy_eligibility_follows_actual_source_untracking(save_fixture, tmp_path):
    ctx,w,root,remote=save_fixture
    path='homeassistant/configuration.yaml';old=tip(remote)
    (root/'.gitignore').write_text('*.yaml\n')
    assert w.encryption_eligibility(old,[path])[path]['encryption_eligible']
    editor=tmp_path/'policy-editor'
    subprocess.run(['git','clone',str(remote),str(editor)],check=True,capture_output=True)
    git(editor,'config','user.name','Fixture');git(editor,'config','user.email','fixture@example.invalid')
    git(editor,'rm',path);(editor/'.gitignore').write_text('*.yaml\n');git(editor,'add','.gitignore');git(editor,'commit','-m','Actually untrack fixture');git(editor,'push','origin','main')
    live=(root/path).read_bytes();w.prepare(ctx.load_options());source=w._prepared()['source'];index=w._index()
    assert source!=old
    result=w.encryption_eligibility(source,[path])[path]
    assert not result['encryption_eligible'] and result['encryption_reason']=='Ignored by .gitignore'
    assert not w.encryption_eligibility(old,[path])[path]['encryption_eligible']
    assert w._index()==index and (root/path).read_bytes()==live


@pytest.mark.parametrize('executable', [False, True])
def test_policy_eligibility_regular_policy_modes_match_git_with_source_fallback(save_fixture, tmp_path, executable):
    ctx,w,root,remote=save_fixture
    editor=tmp_path/'policy-mode-editor';subprocess.run(['git','clone',str(remote),str(editor)],check=True,capture_output=True)
    if executable:
        git(editor,'config','user.name','Fixture');git(editor,'config','user.email','fixture@example.invalid')
        git(editor,'update-index','--chmod=+x','.gitignore','homeassistant/nested/.gitignore')
        git(editor,'commit','-m','Executable regular ignore policies');git(editor,'push','origin','main')
        w.prepare(ctx.load_options())
    source=w._prepared()['source'];tree=w._tree(source);mode=b'100755' if executable else b'100644'
    assert tree[b'.gitignore'][0]==mode and tree[b'homeassistant/nested/.gitignore'][0]==mode
    assert not (root/'.gitignore').exists() and not (root/'homeassistant/nested/.gitignore').exists()
    ignored='homeassistant/blocked.tmp';allowed='homeassistant/new.yaml';negated='homeassistant/nested/keep.tmp'
    (root/ignored).write_text('fixture only\n');index=w._index();tip_before=tip(remote)
    values=w.encryption_eligibility(source,[ignored,allowed,negated])
    assert values[allowed]['encryption_eligible'] and values[negated]['encryption_eligible']
    assert not values[ignored]['encryption_eligible'] and values[ignored]['encryption_reason']=='Ignored by .gitignore'
    for path in [ignored,allowed,negated]:
        result=subprocess.run(['git','-C',str(editor),'check-ignore','--no-index','-q','--',path],capture_output=True,timeout=5)
        assert result.returncode in (0,1)
        assert values[path]['encryption_eligible']==(result.returncode==1)
    assert w._index()==index and tip(remote)==tip_before and not list((w.data/'encryption-tmp').glob('operation-*'))


@pytest.mark.parametrize('failure,code', [('git','git_failed'),('timeout','budget'),('io','policy_unreadable'),('source','source_changed')])
def test_policy_eligibility_failure_classification_never_leaks_or_claims_ignore(save_fixture, monkeypatch, failure, code):
    _,w,_,remote=save_fixture
    source=tip(remote);path='homeassistant/new.yaml'
    actual=type(w.git)._raw
    def broken(reader, command, **kwargs):
        if 'check-ignore' in command:
            if failure=='timeout': raise TimeoutError('PRIVATE-CANARY')
            raise GitFailure('PRIVATE-CANARY')
        return actual(reader, command, **kwargs)
    if failure in ('git','timeout'): monkeypatch.setattr(type(w.git),'_raw',broken)
    elif failure=='io':
        def unreadable(*args,**kwargs): raise OSError('PRIVATE-CANARY')
        monkeypatch.setattr(w,'_read_file',unreadable)
    else: monkeypatch.setattr(w,'_prepared',lambda:None)
    result=w.encryption_eligibility(source,[path])[path]
    assert result['encryption_eligible'] is False and result['encryption_code']==code
    assert not result.get('ignored') and 'PRIVATE' not in str(result)


def test_policy_eligibility_protected_path_does_not_obscure_safe_neighbors(save_fixture):
    _,w,root,remote=save_fixture
    folder=root/'homeassistant/.storage';folder.mkdir(exist_ok=True)
    protected='homeassistant/.storage/auth';ignored='homeassistant/.storage/new.tmp';safe='homeassistant/.storage/core.config'
    for path in (protected,ignored,safe):(root/path).write_text('Synthetic metadata fixture')
    w.git._raw(('add','-f','--',protected,safe))
    before=w._index();source=tip(remote)
    rows={row['path']:row for row in w.tree('homeassistant/.storage',0,50)['items']}
    assert rows[protected]['tracked'] is True and rows[protected]['encryption_code']=='unsafe'
    assert rows[safe]['tracked'] is True and rows[safe]['encryption_eligible'] is True
    assert rows[ignored]['tracked'] is False and rows[ignored]['encryption_code']=='ignored'
    assert rows[ignored]['ignored'] is True and rows[ignored]['ignore_source']=='gitignore'
    assert w._index()==before and tip(remote)==source


@pytest.mark.parametrize('failure,code', [('io','policy_unreadable'),('git','git_failed'),('timeout','budget'),('malformed','malformed'),('changed','policy_changed')])
def test_optional_ignore_failure_preserves_source_admission_and_shared_budget(save_fixture, monkeypatch, failure, code):
    _,w,_,remote=save_fixture
    source=tip(remote);path='homeassistant/configuration.yaml';before=w._index()
    reader=w._read_file;raw=type(w.git)._raw;calls=[]
    def unreadable(root, name, *args, **kwargs):
        if failure=='io' and os.fsencode(name).endswith(b'.gitignore'): raise OSError('PRIVATE-CANARY')
        if failure=='changed' and os.fsencode(name).endswith(b'.gitignore'): return b'*.yaml\n'
        return reader(root,name,*args,**kwargs)
    def broken(g, command, **kwargs):
        if 'check-ignore' in command:
            calls.append(command)
            if failure=='git':raise GitFailure('PRIVATE-CANARY')
            if failure=='timeout':raise TimeoutError('PRIVATE-CANARY')
            if failure=='malformed':return b'malformed-output'
        return raw(g,command,**kwargs)
    monkeypatch.setattr(w,'_read_file',unreadable);monkeypatch.setattr(type(w.git),'_raw',broken)
    assert w.encryption_eligibility(source,[path])[path]['encryption_eligible'] is True
    result=w.encryption_eligibility(source,[path],observe_ignore=True)[path]
    assert result['encryption_eligible'] is True and result['encryption_code']==''
    assert result['ignore_code']==code and result['ignore_reason'] and not result.get('ignored')
    assert 'PRIVATE' not in str(result) and len(calls)<=1
    assert w._index()==before and tip(remote)==source


def test_optional_ignore_preserves_required_failure_and_source_freshness(save_fixture, monkeypatch):
    _,w,_,remote=save_fixture
    source=tip(remote);tracked='homeassistant/configuration.yaml';new='homeassistant/new.yaml'
    actual=type(w.git)._raw
    def fail(g,command,**kwargs):
        if 'check-ignore' in command:raise GitFailure('Synthetic required failure')
        return actual(g,command,**kwargs)
    monkeypatch.setattr(type(w.git),'_raw',fail)
    base=w.encryption_eligibility(source,[tracked,new])
    assert w.encryption_eligibility(source,[tracked,new],observe_ignore=True)==base
    assert all(not value['encryption_eligible'] for value in base.values())
    changed=[]
    def race(g,command,**kwargs):
        result=actual(g,command,**kwargs)
        if 'check-ignore' in command:changed.append(True)
        return result
    remote_commit=w.git.remote_commit
    monkeypatch.setattr(type(w.git),'_raw',race)
    monkeypatch.setattr(w.git,'remote_commit',lambda branch:'1'*40 if changed else remote_commit(branch))
    value=w.encryption_eligibility(source,[tracked],observe_ignore=True)[tracked]
    assert value['encryption_eligible'] is False and value['encryption_code']=='source_changed'
    assert not value.get('ignored')


@pytest.mark.parametrize('change', ['policy','exclude','prepared'])
def test_required_policy_witnesses_survive_optional_batch(save_fixture, monkeypatch, change):
    _,w,root,remote=save_fixture
    source=tip(remote);tracked='homeassistant/configuration.yaml';new='homeassistant/new.yaml';ignored='homeassistant/blocked.tmp'
    (root/ignored).write_text('Synthetic ignored fixture')
    actual=w._encryption_eligibility;calls=[]
    def between(*args,**kwargs):
        value=actual(*args,**kwargs);calls.append(kwargs.get('observe_ignore',False))
        if len(calls)==1:
            if change=='policy':(root/'.gitignore').write_text('*.yaml\n')
            elif change=='exclude':
                file=w.git.git_dir/'info/exclude';file.parent.mkdir(exist_ok=True);file.write_text('*.yaml\n')
            else:
                value_prepared=w._prepared();value_prepared['skip']=[];w.prepared_path.write_text(json.dumps(value_prepared))
        return value
    monkeypatch.setattr(w,'_encryption_eligibility',between)
    result=w.encryption_eligibility(source,[tracked,new,ignored],observe_ignore=True)
    assert calls==[False,True]
    assert result[new]['encryption_eligible'] is False
    assert result[new]['encryption_code']==('source_changed' if change=='prepared' else 'policy_race')
    assert not result[ignored].get('ignored')
    if change!='prepared':assert result[tracked]['encryption_eligible'] is True
    else:assert result[tracked]['encryption_eligible'] is False


def test_exact_encrypted_untrack_checkpoint_removes_policy_without_plaintext_or_live_change(save_fixture,age):
    with request_scope('exact-untrack-checkpoint',lambda:None):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);new_key(w.encryption.store,age,w.data.parent)
        path='homeassistant/new.yaml';raw=(root/path).read_bytes();mode=(root/path).stat().st_mode
        w.encryption.intention(tip(remote),path,True)
        result=encryption_review(ctx,[path]);assert save(ctx,result)['ok']
        encrypted_tip=tip(remote);assert git(remote,'show',encrypted_tip+':'+path).startswith(b'age-encryption.org/v1')
        w.confirm(dict(include=['homeassistant'],exclude=[],file_include=[],file_exclude=[path]))
        result=ordinary_review(ctx,[]);assert path in result['exclusions'];assert save(ctx,result)['ok']
        commit=tip(remote)
        assert path.encode() not in git(remote,'ls-tree','-r','--name-only',commit).splitlines()
        assert path not in json.loads(git(remote,'show',commit+':.ha-ops/encryption.json'))['files']
        assert (root/path).read_bytes()==raw and (root/path).stat().st_mode==mode
        assert raw not in all_objects(remote) and raw not in all_objects(w.git.git_dir)


def test_track_is_required_for_encryption_at_intention_review_and_scope_change(save_fixture,age):
    from native_scope import Selection
    with request_scope('track-subset',lambda:None):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);new_key(w.encryption.store,age,w.data.parent)
        path='homeassistant/new.yaml';source=tip(remote)
        w.confirm(dict(include=[],exclude=[],file_include=[],file_exclude=[]))
        with pytest.raises(GitFailure,match='Track'):w.encryption.intention(source,path,True)
        w.encryption.pending['track-subset']={path:dict(format='age-v1',recipient=w.encryption.store.public()['keys'][w.encryption.store.public()['active']],key_id=w.encryption.store.public()['active'])}
        assert not command(ctx,'native_review_save',dict(selected=[path],subject='Cannot expand',purpose='encryption'))['ok']
        w.confirm(dict(include=[],exclude=[],file_include=[path],file_exclude=[]))
        w.encryption.intention(source,path,True);assert path in w.encryption.pending['track-subset']
        reviewed=encryption_review(ctx,[path]);before=w._index()
        w.confirm(dict(include=[],exclude=[],file_include=[],file_exclude=[path]))
        assert path not in w.encryption.pending['track-subset']
        assert not save(ctx,reviewed)['ok'] and tip(remote)==source and w._index()==before


def test_qualified_plaintext_track_requires_scoped_warning_and_never_grants_siblings(save_fixture):
    from native_scope import Selection
    ctx,w,root,remote=save_fixture
    path='homeassistant/.storage/core.config_entries';(root/path).parent.mkdir(exist_ok=True);raw=b'{"version":1,"data":{"entries":[]}}\n';(root/path).write_bytes(raw)
    source=tip(remote)
    with request_scope('plaintext-choice',lambda:None):
        w.confirm(dict(include=[],exclude=[],file_include=[path],file_exclude=[]))
        assert not command(ctx,'native_review_save',dict(selected=[path],subject='No warning bypass'))['ok']
        with pytest.raises(EncryptionFailure,match='Confirm plaintext'):w.encryption.intention(source,path,False)
        ack=w.encryption.intention(source,path,False,confirmed=True);assert ack['plaintext_acknowledged'] and not ack['pending']
        reviewed=ordinary_review(ctx,[path]);assert save(ctx,reviewed)['ok']
        assert git(remote,'show',tip(remote)+':'+path)==raw
        w.encryption.expire_view('plaintext-choice')
        assert not w.encryption.plaintext_allowed(tip(remote),path)
        with pytest.raises(Exception):w.confirm(dict(include=[],exclude=[],file_include=['homeassistant/.storage/auth'],file_exclude=[]))
    assert Selection.parse(w.scope.load().encode()).file_include==(path,)


def test_encrypting_new_selection_publishes_confirmed_encrypted_exclusion_atomically(save_fixture,age):
    with request_scope('scope-encryption-atomic',lambda:None):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);new_key(w.encryption.store,age,w.data.parent)
        old='homeassistant/new.yaml';new='homeassistant/another.yaml';(root/new).write_text('name: another\n')
        w.encryption.intention(tip(remote),old,True);assert save(ctx,encryption_review(ctx,[old]))['ok']
        w.confirm(dict(include=['homeassistant'],exclude=[],file_include=[],file_exclude=[old]))
        w.encryption.intention(tip(remote),new,True)
        result=encryption_review(ctx,[new]);assert old in result['exclusions'];assert save(ctx,result)['ok']
        commit=tip(remote);names=git(remote,'ls-tree','-r','--name-only',commit).splitlines()
        assert old.encode() not in names and new.encode() in names
        policy=json.loads(git(remote,'show',commit+':.ha-ops/encryption.json'))['files']
        assert old not in policy and new in policy
        assert (root/old).read_bytes()==b'added\n'


def test_qualified_plaintext_warning_expires_before_first_object_write(save_fixture):
    ctx,w,root,remote=save_fixture;path='homeassistant/.storage/core.config_entries';source=tip(remote)
    (root/path).parent.mkdir(exist_ok=True);raw=b'{"version":1,"data":{"entries":[]}}\n';(root/path).write_bytes(raw)
    with request_scope('plaintext-expiry',lambda:None):
        w.confirm(dict(include=[],exclude=[],file_include=[path],file_exclude=[]))
        w.encryption.intention(source,path,False,confirmed=True);reviewed=ordinary_review(ctx,[path])
        def expire(phase):
            if phase=='staging':w.encryption.expire_view('plaintext-expiry')
        w.save.checkpoint=expire;assert not save(ctx,reviewed)['ok']
        assert tip(remote)==source and raw not in all_objects(w.git.git_dir)


def test_reset_selection_actual_http_real_git_checkpoint(save_fixture,age):
    import http.client
    import threading
    from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
    import encryption_web
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture
    session='reset-http-admin';old='homeassistant/configuration.yaml';new='homeassistant/new.yaml'
    with request_scope(session,lambda:None):
        w.encryption.store=KeyStore(w.data.parent,age);first=new_key(w.encryption.store,age,w.data.parent)
        w.encryption.intention(tip(remote),old,True);assert save(ctx,encryption_review(ctx,[old]))['ok']
        source=tip(remote);second=new_key(w.encryption.store,age,w.data.parent)
        w.encryption.generation+=1
        w.encryption.intention(source,old,False,confirmed=True);w.encryption.intention(source,new,True)
        w.encryption.pending['other-session']={new:None};w.encryption.plaintext_ack[session]=('synthetic-ack',)
        w.encryption.plaintext_ack['other-session']=('other-ack',)
        before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),fingerprint(w.encryption.store.directory))
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def send_json(self,value,status=200):
            raw=json.dumps(value).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
        def do_POST(self):
            with request_scope(session,lambda:None):assert encryption_web.request(self,ctx)
        def do_GET(self):
            with request_scope(session,lambda:None):assert encryption_web.request(self,ctx)
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    try:
        connection=http.client.HTTPConnection(*server.server_address,timeout=5)
        raw=json.dumps({'expected_source':source});connection.request('POST','/encryption/reset',raw,{'Content-Type':'application/json'})
        response=connection.getresponse();receipt=json.loads(response.read());assert response.status==200 and receipt['reset'] and receipt['source']==source
        connection.request('GET','/encryption/status');response=connection.getresponse();state=json.loads(response.read());assert response.status==200
        assert state['selection_reset'] and not state['plaintext_acknowledged']
        assert len(state['files'])==1 and state['files'][0]['path']==old and state['files'][0]['encrypted'] and not state['files'][0]['encryption_pending']
        connection.close()
    finally:server.shutdown();server.server_close();thread.join(timeout=3)
    with request_scope(session,lambda:None):
        assert w.encryption.intended(source,old)['key_id']==first['key_id']
        assert w.encryption.store.public()['active']==second['key_id']
        assert session not in w.encryption.pending and session not in w.encryption.plaintext_ack
        assert w.encryption.pending['other-session']=={new:None} and w.encryption.plaintext_ack['other-session']==('other-ack',)
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),fingerprint(w.encryption.store.directory))==before
        assert command(ctx,'native_preview',{'direction':'save'})['ok']
        assert w.encryption.intended('1'*40,old,w._tree(source))['key_id']==second['key_id']
        w.encryption.intention(source,old,True);assert w.encryption.intended(source,old)['key_id']==second['key_id']
        w.encryption.reset_selection(source);w.encryption.generation+=1;assert w.encryption.intended(source,old)['key_id']==second['key_id']
        w.encryption.reset_selection(source);w.encryption.expire_view(session);assert w.encryption.intended(source,old)['key_id']==second['key_id']


def test_reset_selection_rechecks_authority_after_blocking_source_probe(save_fixture):
    ctx,w,root,remote=save_fixture;session='reset-source-probe';source=tip(remote);allowed=[True]
    def guard():
        if not allowed[0]:raise EncryptionFailure('Fixture authority revoked')
    with request_scope(session,guard):
        w.encryption.pending[session]={'homeassistant/new.yaml':None};w.encryption.plaintext_ack[session]=('ack',)
        w.display_previews['retained']='preview';w.save.reviewed={'retained':True}
        before=(dict(w.encryption.pending),dict(w.encryption.plaintext_ack),dict(w.encryption.selection_resets),dict(w.display_previews),dict(w.save.reviewed))
        actual=w.git.remote_commit
        def revoke(branch):
            value=actual(branch);allowed[0]=False;return value
        with mock.patch.object(w.git,'remote_commit',side_effect=revoke):
            with pytest.raises(EncryptionFailure,match='revoked'):w.encryption.reset_selection(source)
        assert (w.encryption.pending,w.encryption.plaintext_ack,w.encryption.selection_resets,w.display_previews,w.save.reviewed)==before


def test_reset_route_refuses_unknown_operation_stale_source_extra_fields_and_missing_authority(save_fixture):
    from email.message import Message
    from types import SimpleNamespace
    import encryption_web
    ctx,w,root,remote=save_fixture;session='reset-refusal';source=tip(remote)
    w.encryption.pending[session]={'homeassistant/new.yaml':None};w.encryption.plaintext_ack[session]=('ack',)
    w.display_previews['retained']='preview'
    before=(dict(w.encryption.pending),dict(w.encryption.plaintext_ack),dict(w.encryption.selection_resets),dict(w.display_previews),w._index(),git(remote,'show-ref'))
    def call(body,allowed=True,authority=True):
        data=json.dumps(body).encode();headers=Message();headers['Content-Length']=str(len(data));headers['Content-Type']='application/json';output=[]
        handler=SimpleNamespace(path='/encryption/reset',command='POST',headers=headers,rfile=io.BytesIO(data),send_json=lambda value,status=200:output.append((status,value)))
        with mock.patch('web.reserve_action_slot',return_value=(allowed,{},allowed)),mock.patch('web.release_action_slot'):
            if authority:
                with request_scope(session,lambda:None):assert encryption_web.request(handler,ctx)
            else:assert encryption_web.request(handler,ctx)
        return output[0]
    assert call({'expected_source':source},allowed=False)[0]==409
    assert call({'expected_source':'0'*40})[0]==403
    assert call({'expected_source':source,'extra':True})[0]==403
    assert call({'expected_source':source},authority=False)[0]==403
    with mock.patch.object(w.git,'remote_commit',side_effect=GitFailure('PRIVATE-CANARY')):
        status,value=call({'expected_source':source});assert status==403 and 'Code: source_changed' in value['message'] and 'PRIVATE' not in str(value)
    assert (w.encryption.pending,w.encryption.plaintext_ack,w.encryption.selection_resets,w.display_previews,w._index(),git(remote,'show-ref'))==before


def test_management_shared_resolver_reuses_one_policy_catalog_and_selection_snapshot(save_fixture):
    from native_scope import Selection
    _,w,_,remote=save_fixture;source=tip(remote);session='projection-cost'
    current=dict(format='age-v1',key_id='old',recipient='old-recipient');next_entry=dict(format='age-v1',key_id='new',recipient='new-recipient')
    paths=['homeassistant/file-%03d.yaml'%i for i in range(100)];policy=EncryptionPolicy({path:dict(current) for path in paths})
    catalog=dict(active='new',keys={'old':'old-recipient','new':'new-recipient'})
    with request_scope(session,lambda:None),mock.patch.object(w.encryption,'policy',return_value=policy) as policies,mock.patch.object(w.encryption.store,'public',return_value=catalog) as catalogs,mock.patch.object(w.scope,'load',return_value=Selection(('homeassistant',),())) as selections,mock.patch.object(w,'encryption_eligibility',side_effect=lambda source,items,tree:{path:dict(encryption_eligible=True,encryption_code='',encryption_reason='') for path in items}):
        rows=w.encryption.management(source,{})
        assert len(rows)==100 and all(row['encryption_pending'] for row in rows)
        assert policies.call_count==catalogs.call_count==selections.call_count==1
        w.encryption.selection_resets[session]=(source,w.encryption.generation,w.encryption.session_epochs.get(session,0))
        w.encryption.pending[session]={paths[0]:None}
        rows=w.encryption.management(source,{})
        assert rows[0]['encryption_pending'] and not any(row['encryption_pending'] for row in rows[1:])
        assert policies.call_count==catalogs.call_count==selections.call_count==2


def selection_proposal(w,source,selection,encryption=(),plaintext=()):
    catalog=w.encryption.store.public()
    return dict(source=source,baseline_scope=json.loads(w.scope.load().encode()),selection=json.loads(selection.encode()),
                encryption=list(encryption),plaintext=list(plaintext),active_key=catalog['active'],key_generation=w.encryption.generation)


@pytest.mark.parametrize('drift',['route','generation','index','prepared','auth','network','key','epoch'])
@pytest.mark.parametrize('wait_number',[1,2])
def test_source_readiness_rechecks_wait_authority_before_policy(save_fixture,drift,wait_number):
    from native_scope import Selection
    from native_encryption import EncryptionFailure
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture
    permitted=[True]
    def guard():
        if not permitted[0]:raise EncryptionFailure('Fixture authority expired',diagnostic_code='authority_changed')
    with request_scope('source-ready-wait',guard):
        proposal=selection_proposal(w,tip(remote),Selection(include=('homeassistant',)))
        original=w.git.remote_tip;calls=[0];before=(tip(remote),fingerprint(root),w.scope.load().encode())
        def waited(*args,**kwargs):
            value=original(*args,**kwargs);calls[0]+=1
            if calls[0]!=wait_number:return value
            if drift=='route':
                options=ctx.load_options();ctx.load_options=lambda:{**options,'repo_branch':'other'}
            elif drift=='generation':ctx.write_state({'operation_generation':ctx.read_state()['operation_generation']+1})
            elif drift=='index':w.git._raw(('update-index','--force-remove','--','homeassistant/configuration.yaml'))
            elif drift=='prepared':w.prepared_path.write_text('{}')
            elif drift=='auth':permitted[0]=False
            elif drift=='network':raise GitFailure('Fixture remote unavailable',diagnostic_code='source_unavailable')
            elif drift=='key':w.encryption.generation+=1
            elif drift=='epoch':w.encryption.session_epochs[w.encryption.session]=w.encryption.session_epochs.get(w.encryption.session,0)+1
            return value
        with mock.patch.object(w.git,'remote_tip',side_effect=waited),mock.patch.object(w.encryption,'policy',side_effect=AssertionError('No policy before wait guards') if wait_number==1 else w.encryption.policy):
            result=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Reject changed wait',proposal=proposal))
        assert not result['ok'] and 'unexpected_error' not in result['message'],result
        assert calls[0]==wait_number
        assert (tip(remote),fingerprint(root),w.scope.load().encode())==before
        assert w.save.reviewed is None
        assert not w.snapshot(ctx.load_options())['source_ready']


def test_source_readiness_status_explicitly_distinguishes_empty_policy_from_key_only(save_fixture):
    import encryption_web
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture
    class Handler:
        command='GET';path='/encryption/status'
        def send_json(self,value,status=200):self.value=value;self.status=status
    before=(w._index_snapshot(),fingerprint(root),w.scope.load().encode())
    with request_scope('projection-completeness',lambda:None):
        handler=Handler();assert encryption_web.request(handler,ctx)
        assert handler.value['ok'] and handler.value['policy_complete'] is True and handler.value['files']==[]
        source=handler.value['source'];catalog=handler.value['keys']
        w.prepared_authority=None
        with mock.patch.object(w.encryption,'management',side_effect=AssertionError('No unqualified file policy projection')):
            handler=Handler();assert encryption_web.request(handler,ctx)
        assert handler.value['ok'] and handler.value['policy_complete'] is False and handler.value['files']==[]
        assert handler.value['source']==source and handler.value['keys']==catalog
    assert (w._index_snapshot(),fingerprint(root),w.scope.load().encode())==before


def test_source_readiness_actual_remote_review_refuses_before_transform_and_retry(save_fixture):
    from native_scope import Selection
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture
    import http.client,threading,uuid,web
    from http.server import ThreadingHTTPServer
    Base=web.create_handler(ctx)
    class Handler(Base):
        def log_message(self,*args):pass
        def do_POST(self):
            with request_scope('source-ready-remote',lambda:None):return super().do_POST()
    def call(name,payload=None):
        server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
        worker=threading.Thread(target=server.serve_forever,daemon=True);worker.start()
        try:
            connection=http.client.HTTPConnection(*server.server_address,timeout=10)
            envelope=dict(command=name,command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload=payload or {})
            connection.request('POST','/'+name.replace('_','-'),json.dumps(envelope),{'Content-Type':'application/json','Accept':'application/json'})
            response=json.loads(connection.getresponse().read());connection.close();return response
        finally:server.shutdown();server.server_close();worker.join(timeout=3)
    with request_scope('source-ready-remote',lambda:None):
        old=tip(remote);chosen=Selection(include=('homeassistant',),exclude=('homeassistant/gone',))
        proposal=selection_proposal(w,old,chosen)
        tree=git(remote,'rev-parse',old+'^{tree}').strip().decode()
        new=git(remote,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',old,'-m','Remote advanced before review').strip().decode()
        git(remote,'update-ref','refs/heads/main',new,old)
        assert w.git.remote_commit('main')==old
        before=w._index(),fingerprint(root),w.scope.load().encode()
        with mock.patch.object(w.encryption,'policy',side_effect=AssertionError('No transform/policy before remote qualification')):
            refused=call('native_review_save',dict(purpose='selection',selected=[],subject='Reject stale remote',proposal=proposal))
        assert not refused['ok'] and 'Code: source_changed.' in refused['message']
        assert w.save.reviewed is None and not w.snapshot(ctx.load_options())['source_ready']
        assert (w._index(),fingerprint(root),w.scope.load().encode())==before
        ready=call('native_prepare');assert ready['ok'],ready
        assert w._prepared()['source']==new
        proposal=selection_proposal(w,new,chosen)
        reviewed=call('native_review_save',dict(purpose='selection',selected=[],subject='Fresh reviewed intent',proposal=proposal));assert reviewed['ok'],reviewed
        assert call('native_save',dict(review_id=reviewed['native_result']['review_id'],parents_ack=True,scope_ack=True))['ok']
        assert w.scope.load()==chosen and fingerprint(root)==before[1]


@pytest.mark.parametrize('excluded',[None,'homeassistant/zigbee_diagnostics','homeassistant/gone/nested'])
def test_local_selection_proposal_keyless_actual_http_checkpoint(save_fixture,excluded):
    import http.client,threading
    from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
    from native_scope import Selection
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture;session='local-proposal-http';source=tip(remote)
    exclusions=(excluded,) if excluded else ()
    w.scope.confirm(Selection(exclude=exclusions));chosen=Selection(exclude=exclusions,file_include=('homeassistant/new.yaml',));proposal=selection_proposal(w,source,chosen)
    before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.pending),dict(w.encryption.plaintext_ack))
    import web,uuid
    Base=web.create_handler(ctx)
    class Handler(Base):
        def log_message(self,*args):pass
        def do_POST(self):
            with request_scope(session,lambda:None):return super().do_POST()
    def envelope(name,payload):return dict(command=name,command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'],payload=payload)
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    try:
        connection=http.client.HTTPConnection(*server.server_address,timeout=10)
        connection.request('POST','/native-review-save',json.dumps(envelope('native_review_save',dict(purpose='selection',selected=[],subject='Apply reviewed file selection',proposal=proposal))),{'Content-Type':'application/json','Accept':'application/json'})
        result=json.loads(connection.getresponse().read());assert result['ok'],result;reviewed=result['native_result']
        assert reviewed['purpose']=='selection' and reviewed['files']==[]
        assert result['encryption_feedback']['phase']=='reviewed' and 'Selection review' in result['encryption_feedback']['message']
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.pending,w.encryption.plaintext_ack)==before
        connection.request('POST','/native-save',json.dumps(envelope('native_save',dict(review_id=reviewed['review_id'],parents_ack=True,scope_ack=True))),{'Content-Type':'application/json','Accept':'application/json'})
        result=json.loads(connection.getresponse().read());assert result['ok'],result;connection.close()
    finally:server.shutdown();server.server_close();thread.join(timeout=3)
    commit=tip(remote);names=git(remote,'ls-tree','-r','--name-only',commit).splitlines()
    assert b'homeassistant/new.yaml' not in names
    assert w.scope.load()==chosen and fingerprint(root)==before[2]
    assert Selection.parse(git(remote,'show',commit+':.ha-ops/selection.json'))==chosen
    assert not excluded or not (root/excluded).exists()
    assert not w.encryption.store.directory.exists()
    assert git(remote,'show',commit+':homeassistant/configuration.yaml')==b'old\n'


def test_local_selection_mixed_proposal_is_pure_and_uses_git_bytes(save_fixture,age):
    from native_scope import Selection
    from test_native_save import fingerprint
    with request_scope('local-proposal-mixed',lambda:None):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent)
        old='homeassistant/nested/deleted.yaml';existing='homeassistant/configuration.yaml';new='homeassistant/new.yaml'
        w.encryption.intention(tip(remote),old,True);assert save(ctx,encryption_review(ctx,[old]))['ok']
        assert command(ctx,'native_prepare')['ok']
        source=tip(remote);chosen=Selection(('homeassistant',),(),(),(old,))
        rows=[dict(path=old,encrypted=False,key_id=None),dict(path=existing,encrypted=True,key_id=key['key_id']),dict(path=new,encrypted=True,key_id=key['key_id'])]
        proposal=selection_proposal(w,source,chosen,rows)
        w.encryption.pending['local-proposal-mixed']={existing:None}
        before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),dict(w.encryption.plaintext_ack))
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Apply mixed file selection',proposal=proposal));assert response['ok'],response
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),w.encryption.plaintext_ack)==before
        assert old in response['native_result']['exclusions'];assert save(ctx,response['native_result'])['ok']
        commit=tip(remote);names=git(remote,'ls-tree','-r','--name-only',commit).splitlines();assert old.encode() not in names
        with w.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(git(remote,'show',commit+':'+existing),identity)==b'old\n'
        with w.encryption.store.identity(key['key_id']) as identity:
            assert age.decrypt(git(remote,'show',commit+':'+new),identity)==b'added\n'
        assert w.scope.load()==chosen and fingerprint(root)==before[2]
        assert old not in json.loads(git(remote,'show',commit+':.ha-ops/encryption.json'))['files']


@pytest.mark.parametrize('change',['source','key','ignore','authority','missing-policy'])
def test_local_selection_proposal_refuses_complete_batch_without_mutation(save_fixture,age,change):
    from native_scope import Selection
    from test_native_save import fingerprint
    allowed=[True]
    def guard():
        if not allowed[0]:raise EncryptionFailure('Fixture authority revoked')
    with request_scope('local-proposal-refusal',guard):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent)
        old='homeassistant/nested/deleted.yaml';new='homeassistant/new.yaml'
        w.encryption.intention(tip(remote),old,True);assert save(ctx,encryption_review(ctx,[old]))['ok']
        source=tip(remote);chosen=Selection(('homeassistant',),())
        rows=[dict(path=old,encrypted=True,key_id=key['key_id']),dict(path=new,encrypted=True,key_id=key['key_id'])]
        proposal=selection_proposal(w,source,chosen,rows)
        if change=='source':proposal['source']='0'*40
        elif change=='key':proposal['key_generation']+=1
        elif change=='ignore':(root/'.gitignore').write_text('*.yaml\n')
        elif change=='authority':allowed[0]=False
        else:proposal['encryption']=rows[1:]
        before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),dict(w.encryption.plaintext_ack))
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Reject entire selection proposal',proposal=proposal))
        assert not response['ok'],response
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),w.encryption.plaintext_ack)==before


def test_local_selection_preserves_unrelated_published_encryption_keyless(save_fixture,age):
    from native_scope import Selection
    with request_scope('local-proposal-outside',lambda:None):
        ctx,w,root,remote=save_fixture
        w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent)
        outside='homeassistant/configuration.yaml';new='homeassistant/new.yaml'
        w.encryption.intention(tip(remote),outside,True);assert save(ctx,encryption_review(ctx,[outside]))['ok']
        assert command(ctx,'native_prepare')['ok']
        source=tip(remote);stored=git(remote,'show',source+':'+outside);policy=git(remote,'show',source+':.ha-ops/encryption.json')
        w.scope.confirm(Selection());chosen=Selection(file_include=(new,))
        with mock.patch.object(w.encryption.store,'public',return_value=dict(active=None,keys={})),mock.patch.object(age,'encrypt',side_effect=AssertionError('Keyless tracking must not call provider')):
            proposal=selection_proposal(w,source,chosen,[dict(path=outside,encrypted=False,key_id=None)])
            response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Metadata only preserves unrelated encrypted source',proposal=proposal));assert response['ok'],response
            assert not response['native_result']['files'] and outside not in response['native_result']['exclusions']
            assert save(ctx,response['native_result'])['ok']
        commit=tip(remote);assert git(remote,'show',commit+':'+outside)==stored and git(remote,'show',commit+':.ha-ops/encryption.json')==policy
        assert new.encode() not in git(remote,'ls-tree','-r','--name-only',commit).splitlines()


@pytest.mark.parametrize('point',['published','before-local-scope'])
def test_local_selection_recovery_finalizes_exact_proposal_without_republication(save_fixture,age,point):
    from native_scope import Selection
    with request_scope('local-proposal-recovery',lambda:None):
        ctx,w,root,remote=save_fixture;w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent)
        w.scope.confirm(Selection());source=tip(remote);path='homeassistant/new.yaml';chosen=Selection(file_include=(path,))
        proposal=selection_proposal(w,source,chosen,[dict(path=path,encrypted=True,key_id=key['key_id'])])
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Recover exact selection proposal',proposal=proposal));assert response['ok'],response
        if point=='published':
            w.save.checkpoint=lambda phase:(_ for _ in ()).throw(RuntimeError('Lost publication response')) if phase=='published' else None
            outcome=save(ctx,response['native_result'])
        else:
            with mock.patch.object(w.save,'_finalize_encryption',side_effect=RuntimeError('Interrupted local control finalization')):outcome=save(ctx,response['native_result'])
        assert not outcome['ok'];operation=ctx.read_state()['active_operation'];assert operation,outcome
        committed=tip(remote);ctx.repair_startup_state()
        with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('Inspection cannot push')):
            inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
        assert inspected['ok'],inspected;assert inspected['native_result']['published']
        assert tip(remote)==committed and w.scope.load()==chosen and ctx.read_state()['active_operation'] is None
        assert (root/path).read_bytes()==b'added\n' and git(remote,'show',committed+':'+path).startswith(b'age-encryption.org/v1\n')


def test_local_selection_core_plaintext_warning_is_local_until_known_publication(save_fixture):
    from native_scope import Selection
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture;path='homeassistant/.storage/core.config_entries';(root/path).parent.mkdir(exist_ok=True);raw=b'{"version":1,"data":{"entries":[]}}\n';(root/path).write_bytes(raw)
    with request_scope('local-core-warning',lambda:None):
        w.scope.confirm(Selection());source=tip(remote);chosen=Selection(file_include=(path,))
        proposal=selection_proposal(w,source,chosen)
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Track-only grants no credential warning',proposal=proposal));assert response['ok'],response
        assert not w.encryption.plaintext_allowed(source,path);assert save(ctx,response['native_result'])['ok']
        assert command(ctx,'native_prepare')['ok']
        source=tip(remote);assert not w.encryption.plaintext_allowed(source,path)
        assert path.encode() not in git(remote,'ls-tree','-r','--name-only',source).splitlines()
        refused=command(ctx,'native_review_save',dict(selected=[path],subject='Plaintext still needs warning'));assert not refused['ok']
        proposal=selection_proposal(w,source,chosen,plaintext=[path]);before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.plaintext_ack))
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Explicit local plaintext warning',proposal=proposal));assert response['ok'],response
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.plaintext_ack)==before
        # An acknowledgement-only proposal may have no Git delta; it must still finalize the accepted warning.
        outcome=save(ctx,response['native_result']);assert outcome['ok'],outcome
        assert outcome['native_result']['selection_applied'] and outcome['native_result']['published'] is False
        assert outcome['encryption_feedback']['phase']=='published' and 'Git content is unchanged' in outcome['encryption_feedback']['message']
        assert w.encryption.plaintext_allowed(tip(remote),path)
        reviewed=ordinary_review(ctx,[path]);assert save(ctx,reviewed)['ok'];assert git(remote,'show',tip(remote)+':'+path)==raw


@pytest.mark.parametrize('change',['source','key','ignore','authority','view','live'])
def test_local_selection_final_confirmation_rechecks_entire_review(save_fixture,age,change):
    from native_scope import Selection
    from test_native_save import fingerprint
    allowed=[True]
    def guard():
        if not allowed[0]:raise EncryptionFailure('Fixture authority revoked')
    with request_scope('local-final-fresh',guard):
        ctx,w,root,remote=save_fixture;w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent)
        source=tip(remote);path='homeassistant/new.yaml';proposal=selection_proposal(w,source,w.scope.load(),[dict(path=path,encrypted=True,key_id=key['key_id'])])
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Review freshness exact batch',proposal=proposal));assert response['ok'],response
        if change=='source':
            tree=git(remote,'rev-parse',source+'^{tree}').decode().strip();new=git(remote,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit-tree',tree,'-p',source,'-m','External source advance').decode().strip();git(remote,'update-ref','refs/heads/main',new,source)
        elif change=='key':new_key(w.encryption.store,age,w.data.parent)
        elif change=='ignore':(root/'.gitignore').write_text('*.yaml\n')
        elif change=='authority':allowed[0]=False
        elif change=='view':w.encryption.expire_view('local-final-fresh')
        else:(root/path).write_text('name: changed after review\n')
        before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),dict(w.encryption.plaintext_ack))
        outcome=save(ctx,response['native_result']);assert not outcome['ok'],outcome
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),w.encryption.plaintext_ack)==before


def test_local_selection_track_only_rechecks_ignore_before_first_object_write(save_fixture):
    from native_scope import Selection
    ctx,w,root,remote=save_fixture;w.scope.confirm(Selection());source=tip(remote);chosen=Selection(file_include=('homeassistant/new.yaml',));proposal=selection_proposal(w,source,chosen)
    response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Track-only policy freshness',proposal=proposal));assert response['ok'],response
    before=(w._index(),git(remote,'show-ref'),w.scope.load().encode(),dict(w.encryption.pending),dict(w.encryption.plaintext_ack));writes=[];original=w.git._raw
    def observe(args,*positional,**kwargs):
        if 'hash-object' in args and '-w' in args:writes.append(args)
        return original(args,*positional,**kwargs)
    w.save.checkpoint=lambda phase:(root/'.gitignore').write_text('*.yaml\n') if phase=='staging' else None
    with mock.patch.object(w.git,'_raw',side_effect=observe):outcome=save(ctx,response['native_result'])
    assert not outcome['ok'],outcome;assert not writes
    assert (w._index(),git(remote,'show-ref'),w.scope.load().encode(),w.encryption.pending,w.encryption.plaintext_ack)==before


@pytest.mark.parametrize('fault,expected',[('source','source_changed'),('scope','scope_changed'),('key','key_changed'),('unknown','unexpected_error'),('permission','io_permission'),('path','file_missing'),('missing-rule','scope_path_missing'),('directory-rule','scope_path_kind')])
def test_selection_diagnostic_real_http_preserves_cause_and_quarantines_unknown(save_fixture,fault,expected):
    import http.client,threading,uuid,errno
    from http.server import ThreadingHTTPServer
    from contextlib import nullcontext
    from native_scope import Selection
    from test_native_save import fingerprint
    import web
    ctx,w,root,remote=save_fixture;source=tip(remote);logs=[];ctx.log=logs.append
    proposal=selection_proposal(w,source,w.scope.load())
    if fault=='source':proposal['source']='0'*40
    elif fault=='scope':proposal['baseline_scope']=json.loads(Selection().encode())
    elif fault=='key':proposal['key_generation']+=1
    elif fault=='missing-rule':proposal['selection']=json.loads(Selection(include=('homeassistant/missing-rule',)).encode())
    elif fault=='directory-rule':proposal['selection']=json.loads(Selection(file_include=('homeassistant/nested',)).encode())
    secret='DO-NOT-PERSIST-PLAINTEXT-KEY-OR-PROVIDER-STREAM'
    error=PermissionError(errno.EACCES,secret,'/private/'+secret) if fault=='permission' else GitFailure(secret,diagnostic_code='file_missing',diagnostic_context={'path':'homeassistant/configuration.yaml'}) if fault=='path' else RuntimeError(secret)
    if fault=='path':proposal['encryption']=[dict(path='homeassistant/configuration.yaml',encrypted=False,key_id=None)]
    patch=mock.patch.object(w.save,'_selection_inputs',side_effect=error) if fault in ('unknown','permission','path') else nullcontext()
    Base=web.create_handler(ctx)
    class Handler(Base):
        def log_message(self,*args):pass
        def do_POST(self):
            with request_scope('diagnostic-http',lambda:None):return super().do_POST()
    before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),dict(w.encryption.plaintext_ack))
    command_id=str(uuid.uuid4());envelope=dict(command='native_review_save',command_id=command_id,generation=ctx.read_state()['operation_generation'],payload=dict(purpose='selection',selected=[],subject='Safe diagnostic HTTP checkpoint',proposal=proposal))
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    try:
        with patch:
            connection=http.client.HTTPConnection(*server.server_address,timeout=10);connection.request('POST','/native-review-save',json.dumps(envelope),{'Content-Type':'application/json','Accept':'application/json'});response=connection.getresponse();value=json.loads(response.read());connection.close()
        assert response.status==409 and not value['ok'];feedback=value['encryption_feedback'];assert feedback['code']==expected,value
        assert feedback['phase']=='pre_effect' and feedback['command_id']==command_id and feedback['action'] and feedback['stage']
        state=ctx.read_state();record=state['command_records'][command_id]['result']
        assert record['message']==value['message']==feedback['message']==state['last_message']
        import action_logging
        assert action_logging.wait_for_stdout()
        assert feedback['message'] in logs[-1]
        assert state['action_events'][-1]['feedback']['message']==feedback['message']
        assert record['encryption_feedback']==feedback
        snapshot=web._snapshot_payload(ctx)['state'];assert snapshot['last_message']==feedback['message'];assert snapshot['command_records'][command_id]['result']['encryption_feedback']==feedback
        serialized=json.dumps([value,state,logs]);assert secret not in serialized and '/private/' not in serialized
        assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),json.dumps(w.encryption.pending),w.encryption.plaintext_ack)==before
        if fault=='unknown':assert feedback['context']['error_type']=='RuntimeError' and feedback['context']['locations']
        if fault=='permission':assert feedback['context']['errno']==errno.EACCES and feedback['context']['errno_name']=='EACCES'
        if fault in ('missing-rule','directory-rule'):
            assert feedback['stage']=='scope_validation'
            assert feedback['path']==('homeassistant/missing-rule' if fault=='missing-rule' else 'homeassistant/nested')
            assert state['active_operation'] is None
            corrected=selection_proposal(w,source,w.scope.load())
            fresh=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Retry corrected rule',proposal=corrected))
            assert fresh['ok'],fresh
    finally:server.shutdown();server.server_close();thread.join(timeout=3)


@pytest.mark.parametrize('interruption',['none','finalization','published'])
def test_missing_selection_rules_publish_and_recover_with_bound_source_tree(save_fixture,interruption):
    from native_scope import Selection
    from test_native_save import fingerprint
    ctx,w,root,remote=save_fixture
    (root/'homeassistant/nested/keep.tmp').unlink();(root/'homeassistant/nested').rmdir()
    absent='homeassistant/zigbee_diagnostics';w.scope.confirm(Selection(include=('homeassistant',),exclude=(absent,)))
    chosen=Selection(include=('homeassistant/nested',),exclude=(absent,))
    before=fingerprint(root)
    with request_scope('missing-selection-recovery',lambda:None):
        proposal=selection_proposal(w,tip(remote),chosen)
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Preserve absent rules',proposal=proposal));assert response['ok'],response
        if interruption!='none':
            if interruption=='published':
                w.save.checkpoint=lambda phase:(_ for _ in ()).throw(RuntimeError('Lost publication response')) if phase=='published' else None
                outcome=save(ctx,response['native_result'])
            else:
                with mock.patch.object(w.save,'_finalize_encryption',side_effect=RuntimeError('Interrupted local control finalization')):outcome=save(ctx,response['native_result'])
            assert not outcome['ok'];operation=ctx.read_state()['active_operation'];assert operation,outcome
            if interruption=='finalization':assert operation['evidence'].get('publication_issued') is True
            else:assert operation['evidence']['phase']=='pushing'  # Crash precedes the next durable observation.
            assert operation['evidence']['phase']!='rejected_local'
            committed=tip(remote);assert operation['evidence']['commit']==committed;ctx.repair_startup_state()
            with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('Inspection cannot push')):
                inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
            assert inspected['ok'],inspected
            assert tip(remote)==committed
        else:
            outcome=save(ctx,response['native_result']);assert outcome['ok'],outcome
        assert w.scope.load()==chosen
        assert Selection.parse(git(remote,'show',tip(remote)+':.ha-ops/selection.json'))==chosen
        assert ctx.read_state()['active_operation'] is None and fingerprint(root)==before


@pytest.mark.parametrize('point',['final-review','staging','pushing','before-push','before-mark'])
def test_absent_selection_rule_rechecks_unsafe_ancestor_before_effects(save_fixture,point):
    from native_scope import Selection
    ctx,w,root,remote=save_fixture
    absent='homeassistant/gone/nested';chosen=Selection(include=('homeassistant',),exclude=(absent,))
    with request_scope('missing-selection-freshness',lambda:None):
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Refuse unsafe recreated ancestor',proposal=selection_proposal(w,tip(remote),chosen)));assert response['ok'],response
        before=w._index(),tip(remote),w.scope.load().encode()
        def mutate():
            if not (root/'homeassistant/gone').is_symlink():(root/'homeassistant/gone').symlink_to(root/'homeassistant',target_is_directory=True)
        if point=='final-review':mutate()
        elif point in ('staging','pushing'):w.save.checkpoint=lambda phase:mutate() if phase==point else None
        original=w.git.publish_child
        def publish(*args,**kwargs):
            before_push=kwargs['before_push']
            def recheck():mutate();return before_push()
            return original(*args,**dict(kwargs,before_push=recheck))
        from contextlib import ExitStack
        push_calls=[];raw=w.git._raw;operation_write=w.save._operation
        def observed(args,*positional,**kwargs):
            if 'push' in args:push_calls.append(args)
            return raw(args,*positional,**kwargs)
        def crash_before_mark(ctx,evidence):
            if evidence.get('phase')=='rejected_local':raise RuntimeError('Interrupted before durable no-launch classification')
            return operation_write(ctx,evidence)
        with ExitStack() as stack:
            stack.enter_context(mock.patch.object(w.git,'_raw',side_effect=observed))
            if point in ('before-push','before-mark'):stack.enter_context(mock.patch.object(w.git,'publish_child',side_effect=publish))
            if point=='before-mark':stack.enter_context(mock.patch.object(w.save,'_operation',side_effect=crash_before_mark))
            outcome=save(ctx,response['native_result'])
        assert not outcome['ok'],outcome
        assert not push_calls
        assert (tip(remote),w.scope.load().encode())==before[1:]
        if point!='before-mark':assert outcome['encryption_feedback']['code']=='path_unsafe'
        if point=='final-review':
            assert w._index()==before[0] and ctx.read_state()['active_operation'] is None
        else:
            # Staging has created private operation state; before-push also
            # staged controls and a local child. Keep that recovery boundary.
            operation=ctx.read_state()['active_operation'];assert operation
            if point in ('pushing','before-push'):assert operation['evidence']['phase']=='rejected_local'
            if point=='before-mark':assert operation['evidence']['phase']=='pushing'
            with mock.patch.object(w.git,'publish_child',side_effect=AssertionError('Inspection cannot push')):
                inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
            assert inspected['ok'],inspected
            if point=='before-mark':
                assert not inspected['native_result']['published'] and ctx.read_state()['active_operation']
                assert (tip(remote),w.scope.load().encode())==before[1:]
                return  # A persisted pushing phase is never cleared from remote==source alone.
            assert (w._index(),tip(remote),w.scope.load().encode())==before
            assert ctx.read_state()['active_operation'] is None
            assert (root/'homeassistant/gone').is_symlink()


def test_missing_selection_rule_bound_tree_cannot_follow_new_prepared_source(save_fixture):
    from native_scope import Selection
    ctx,w,root,remote=save_fixture
    with request_scope('missing-selection-source-binding',lambda:None):
        proposal=selection_proposal(w,tip(remote),Selection(include=('homeassistant',),exclude=('homeassistant/absent',)))
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Bind source with no admitted files',proposal=proposal));assert response['ok'],response
        record=w.save.reviewed
        assert record['admission_paths']==[]
        changed=dict(record['prepared'],source='b'*40)
        with mock.patch.object(w,'_prepared',return_value=changed),mock.patch.object(w.git,'remote_commit',return_value='b'*40):
            with pytest.raises(GitFailure) as refused:w.save._encryption_fresh(record)
        assert refused.value.diagnostic_code=='source_changed'
        assert record['source_tree']==w._tree(record['prepared']['source'])


@pytest.mark.parametrize('point,phase',[('issued','unknown'),('finalization','published_recovery_required')])
def test_selection_diagnostic_issued_and_finalization_truth(save_fixture,age,point,phase):
    with request_scope('diagnostic-effect',lambda:None):
        ctx,w,root,remote=save_fixture;w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent);path='homeassistant/new.yaml';logs=[];ctx.log=logs.append
        proposal=selection_proposal(w,tip(remote),w.scope.load(),[dict(path=path,encrypted=True,key_id=key['key_id'])])
        response=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Diagnostic effect truth',proposal=proposal));assert response['ok'],response
        secret='NEVER-SHOW-POST-ISSUE-PRIVATE-DATA'
        if point=='issued':
            w.save.checkpoint=lambda stage:(_ for _ in ()).throw(RuntimeError(secret)) if stage=='published' else None
            outcome=save(ctx,response['native_result'])
        else:
            with mock.patch.object(w.save,'_finalize_encryption',side_effect=RuntimeError(secret)):outcome=save(ctx,response['native_result'])
        assert not outcome['ok'];feedback=outcome['encryption_feedback'];assert feedback['phase']==phase,outcome
        assert 'No changes were published' not in feedback['message'] and '[Inspect Save publication]' in feedback['message']
        state=ctx.read_state();assert state['active_operation'];record=state['command_records'][feedback['command_id']]['result'];assert record['encryption_feedback']==feedback and record['message']==feedback['message']==outcome['message']
        import action_logging
        assert action_logging.wait_for_stdout()
        assert feedback['message'] in logs[-1]
        assert state['action_events'][-1]['feedback']['message']==feedback['message']
        assert secret not in json.dumps([outcome,state,logs])
        if point=='finalization':assert feedback['stage']=='finalize_controls'


@pytest.mark.parametrize('fault,code',[('missing','file_missing'),('syntax','syntax_invalid'),('provider','provider_failed'),('lease','lease_rejected')])
def test_selection_diagnostic_path_provider_syntax_and_settled_failure(save_fixture,age,fault,code):
    from contextlib import nullcontext
    from native_encryption import ProviderUnavailable
    from native_git import PublicationLeaseRejected
    with request_scope('diagnostic-boundaries',lambda:None):
        ctx,w,root,remote=save_fixture;w.encryption.store=KeyStore(w.data.parent,age);key=new_key(w.encryption.store,age,w.data.parent);path='homeassistant/new.yaml';source=tip(remote)
        secret='DO-NOT-EXPOSE-CONTENT-PROVIDER-OR-PARSER'
        if fault=='missing':(root/path).unlink()
        if fault=='syntax':path='homeassistant/invalid.json';(root/path).write_text('{"private":"'+secret+'",broken:}')
        proposal=selection_proposal(w,source,w.scope.load(),[dict(path=path,encrypted=True,key_id=key['key_id'])])
        patch=mock.patch.object(age,'encrypt',side_effect=ProviderUnavailable(secret)) if fault=='provider' else nullcontext()
        before=(w._index(),git(remote,'show-ref'),w.scope.load().encode(),dict(w.encryption.pending))
        with patch:outcome=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Precise typed producer boundary',proposal=proposal))
        if fault=='lease':
            assert outcome['ok'],outcome
            with mock.patch.object(w.git,'publish_child',side_effect=PublicationLeaseRejected(secret)):outcome=save(ctx,outcome['native_result'])
        assert not outcome['ok'];feedback=outcome['encryption_feedback'];assert feedback['code']==code,outcome
        assert secret not in json.dumps([outcome,ctx.read_state()]);assert (w._index(),git(remote,'show-ref'),w.scope.load().encode(),w.encryption.pending)==before
        if fault=='missing':
            assert feedback['path']==path and feedback['stage']=='admission';assert w.encryption_eligibility(source,[path])[path]['encryption_code']=='kind'
            assert __import__('web')._snapshot_payload(ctx)['state']['last_message']==feedback['message']
        if fault=='syntax':assert feedback['context']['line']==1 and feedback['context']['column']>1 and feedback['path']==path
        if fault=='lease':
            result=ctx.read_state()['command_records'][feedback['command_id']]['result'];assert result['published'] is False and result['safe_terminal'] is True and result['lease_rejected'] is True;assert feedback['phase']=='rolled_back';assert 'No changes were published' in feedback['message']


def test_admitted_2002_folder_rules_real_save_and_frontend_receipt_consumption(save_fixture):
    from native_scope import Selection
    from test_native_save import fingerprint
    from test_native_ui import _diff_row_js
    ctx,w,root,remote=save_fixture
    chosen=Selection(include=('homeassistant',),exclude=tuple('homeassistant/gone-%04d'%i for i in range(2001)))
    before=fingerprint(root)
    with request_scope('admitted-large-scope',lambda:None):
        proposal=selection_proposal(w,tip(remote),chosen)
        reviewed=command(ctx,'native_review_save',dict(purpose='selection',selected=[],subject='Admitted folder scope',proposal=proposal));assert reviewed['ok'],reviewed
        outcome=save(ctx,reviewed['native_result']);assert outcome['ok'],outcome
    assert fingerprint(root)==before and Selection.parse(git(remote,'show',tip(remote)+':.ha-ops/selection.json'))==chosen
    assert len(chosen.include)+len(chosen.exclude)==2002
    body=r'''
 const n=new HaOpsNativePreview();Object.assign(n,{mode:'structure',connection:'http',sourcePreparation:'ready',sourcePreparedSource:SOURCE,config:{source:SOURCE,source_ready:true,exact_file_selection:true,selection_proposal:true,selection:{version:1,include:['homeassistant'],exclude:[]}},dispatchEvent:()=>{},requestUpdate:()=>{}});n.guardVoluntaryAction=(_d,a)=>a();
 const status=source=>({source,policy_complete:true,active:null,key_generation:0,keys:{},files:[]});n.observeLocalSelection(status(SOURCE));n.draft=SELECTION;n.localSelectionChanged();n.runCommand=async()=>({native_result:REVIEW});await n.reviewLocalSelection();const confirmation=n.saveConfirmation;assert(confirmation);n.runCommand=async()=>({native_result:OUTCOME});n.encryptionAction=async()=>{};await n.confirmSave(confirmation,{type:'confirm'});assert(n.localSelectionIssue?.consumed);
 n.config={...n.config,source:'later',selection:{version:1,include:['homeassistant'],exclude:[]}};n.observeLocalSelection(status('later'));assert(!n.dirty);assert.equal(n.draft.exclude.length,0);
'''
    for key,value in [('SOURCE',proposal['source']),('SELECTION',json.loads(chosen.encode())),('REVIEW',reviewed['native_result']),('OUTCOME',outcome['native_result'])]:body=body.replace(key,json.dumps(value))
    _diff_row_js(body)
