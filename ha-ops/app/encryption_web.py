"""Request-owned ingress administrator capability for encrypted native views."""

import action_logging
from contextlib import contextmanager
import hashlib
from datetime import datetime, timezone
import json
import re
import secrets
import time
from urllib.parse import urlparse, parse_qs
import urllib.request

from direct_auth import origin
from native_encryption import EncryptionFailure, EncryptionEligibilityFailure, InvalidIdentity, ProviderUnavailable, request_scope, unique

CAPABILITY_NOTE = 'Encrypted files require Supervisor 2026.12.0 or later and administrator ingress identity headers.'
PATH = re.compile(r'/api/hassio_ingress/([A-Za-z0-9_-]+)/?')
SESSION = re.compile(r'[A-Za-z0-9_-]{16,512}')


def one(headers, name, maximum=8192):
    values = headers.get_all(name, [])
    if len(values) != 1 or not isinstance(values[0], str) or not 0 < len(values[0]) <= maximum:
        raise EncryptionFailure(CAPABILITY_NOTE + ' Expected one bounded ' + name + ' header.', diagnostic_code='authority_changed')
    if any(ord(c) < 32 or ord(c) == 127 for c in values[0]):
        raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
    return values[0]


def identity(handler, expected_path):
    if handler.client_address[0] != '172.30.32.2':
        raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
    path = one(handler.headers, 'X-Ingress-Path')
    user = one(handler.headers, 'X-Remote-User-Id', 128)
    groups = one(handler.headers, 'X-Remote-User-Groups', 2048)
    if (not PATH.fullmatch(path) or path.rstrip('/') != expected_path.rstrip('/')
            or not re.fullmatch(r'[A-Za-z0-9_-]{1,128}', user) or user == 'unknown'):
        raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
    group_values = groups.split(',')
    if (len(group_values) > 32 or len(set(group_values)) != len(group_values)
            or any(not re.fullmatch(r'[A-Za-z0-9_-]{1,128}', group.strip()) for group in group_values)
            or 'system-admin' not in {group.strip() for group in group_values}):
        raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
    cookie = one(handler.headers, 'Cookie', 16384)
    sessions = []
    for item in cookie.split(';'):
        key, separator, value = item.strip().partition('=')
        if key == 'ingress_session':
            if not separator or not SESSION.fullmatch(value):
                raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
            sessions.append(value)
    if len(sessions) != 1:
        raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
    return path.rstrip('/'), user, sessions[0]


class EncryptionBusy(EncryptionFailure):
    pass


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise EncryptionFailure('Ingress authorization refresh redirected; reopen Home Assistant', diagnostic_code='authority_changed')


class Capability:
    def __init__(self, handler, ctx):
        self.ctx = ctx
        self.encryption = ctx.native_workflow.encryption
        version = ctx.call_supervisor('GET', '/supervisor/info', timeout=5).get('data', {}).get('version', '')
        match = re.fullmatch(r'(\d+)\.(\d+)\.(\d+)', version) if isinstance(version, str) else None
        if match is None or tuple(map(int, match.groups())) < (2026, 12, 0):
            raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
        info = ctx.call_supervisor('GET', '/addons/self/info', timeout=5).get('data', {})
        match = re.match(r'^(/api/hassio_ingress/[A-Za-z0-9_-]+)(?:/|$)', info.get('ingress_url', ''))
        if match is None:
            raise EncryptionFailure(CAPABILITY_NOTE, diagnostic_code='authority_changed')
        self.expected_path = match[1]
        self.context = identity(handler, self.expected_path)
        self.session = hashlib.sha256('\0'.join(self.context).encode()).hexdigest()
        self.epoch = self.encryption.session_epochs.get(self.session, 0)
        self.generation = self.encryption.generation
        self.closed = False
        source = origin(one(handler.headers, 'X-Forwarded-Proto', 16) + '://'
                        + one(handler.headers, 'X-Forwarded-Host', 1024), https_only=False)
        supplied = handler.headers.get_all('Origin', [])
        if ((handler.command != 'GET' and supplied != [source]) or len(supplied) > 1
                or supplied and supplied != [source] or handler.headers.get('Sec-Fetch-Site') == 'cross-site'):
            raise EncryptionFailure('Encrypted-file request Origin refused', diagnostic_code='authority_changed')

    def __call__(self):
        if (self.closed or self.encryption.generation != self.generation
                or self.encryption.session_epochs.get(self.session, 0) != self.epoch):
            raise EncryptionFailure('Encrypted view authority expired; reopen and review again', diagnostic_code='authority_changed')

    def fresh(self):
        self()
        challenge = secrets.token_urlsafe(32)
        self.encryption.probes[challenge] = self.context
        token = PATH.fullmatch(self.expected_path)[1]
        request = urllib.request.Request('http://supervisor/ingress/' + token
                                         + '/encryption-probe?challenge=' + challenge,
                                         headers={'Cookie': 'ingress_session=' + self.context[2], 'X-Ingress-Path': self.expected_path})
        try:
            opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
            with opener.open(request, timeout=5) as response:
                value = response.read(1025)
                if response.status != 200 or len(value) > 1024:
                    raise EncryptionFailure('Ingress administrator authorization refresh failed', diagnostic_code='authority_changed')
            if json.loads(value) != {'challenge': challenge, 'administrator': True}:
                raise EncryptionFailure('Ingress administrator authorization refresh failed', diagnostic_code='authority_changed')
        except (OSError, ValueError):
            raise EncryptionFailure('Ingress administrator authorization unavailable; reopen Home Assistant', diagnostic_code='authority_changed') from None
        finally:
            self.encryption.probes.pop(challenge, None)
        self()


@contextmanager
def scope(handler, ctx):
    """Independent ordinary requests retain their existing admission behavior."""
    capability = None
    workflow = getattr(ctx, 'native_workflow', None)
    if (getattr(workflow, 'encryption', None) is not None
            and getattr(handler, 'client_address', ('', 0))[0] == '172.30.32.2'
            and handler.headers.get('Upgrade', '').lower() != 'websocket'):
        try:
            capability = Capability(handler, ctx)
        except EncryptionFailure as error:
            action_logging.capture(error,fatal=False)
            handler.encryption_refusal = action_logging.safe_error(error,fatal=False)
        except (OSError, RuntimeError, ValueError) as error:
            action_logging.capture(error,fatal=False)
            handler.encryption_refusal = action_logging.safe_error(error,fatal=False)
    if capability is None:
        yield None
    else:
        try:
            with request_scope(capability.session, capability):
                yield capability
        finally:
            capability.closed = True


def probe(handler, ctx):
    parsed = urlparse(handler.path)
    if not parsed.path.endswith('/encryption-probe'):
        return False
    try:
        values = parse_qs(parsed.query, keep_blank_values=True)
        if handler.command != 'GET' or set(values) != {'challenge'} or len(values['challenge']) != 1:
            raise EncryptionFailure('Invalid authorization probe', diagnostic_code='authority_changed')
        challenge = values['challenge'][0]
        expected = ctx.native_workflow.encryption.probes.get(challenge)
        if expected is None or identity(handler, expected[0]) != expected:
            raise EncryptionFailure('Invalid authorization probe', diagnostic_code='authority_changed')
        handler.send_json(dict(challenge=challenge, administrator=True))
    except (EncryptionFailure, ValueError):
        handler.send_json(dict(ok=False, message='Authorization unavailable'), status=403)
    return True


def action_route(path):
    return re.fullmatch(r'(?:/api/hassio_ingress/[A-Za-z0-9_-]+)?/encryption/(status|validate|create|import|active|export|lock|intention|reset)', path)


def request(handler, ctx):
    action_logging.progress('authority_validation')
    parsed = urlparse(handler.path)
    match = action_route(parsed.path)
    if not match:
        return False
    encryption = ctx.native_workflow.encryption
    locked = False
    action = match[1]
    try:
        action_logging.progress('authority_validation')
        import web
        if action != 'lock':
            allowed, state, locked = web.reserve_action_slot(ctx, "native_encryption")
            if not allowed or web.command_in_flight(ctx.read_state()):
                raise EncryptionBusy("Another operation is active or requires recovery")
        encryption.require()
        encryption.fresh()
        action = match[1]
        if action == 'status' and handler.command == 'GET':
            action_logging.progress('read_data')
            prepared = ctx.native_workflow._prepared()
            ready=ctx.native_workflow.snapshot(ctx.load_options(),ctx.read_state().get('operation_generation')).get('source_ready',False)
            rows = encryption.management(prepared['source']) if prepared and ready else []
            result = dict(ok=True, **encryption.store.public(), source=prepared['source'] if prepared else None, policy_complete=bool(prepared and ready), files=rows, key_generation=encryption.generation, selection_reset=bool(prepared and encryption.selection_reset_matches(prepared['source'])), plaintext_acknowledged=encryption.session in encryption.plaintext_ack, note='Save a recovery key outside Home Assistant. Without the matching key, encrypted history cannot be recovered. Restoring an older version may require signing in again to some integrations.')
        else:
            lengths = handler.headers.get_all('Content-Length', [])
            if (handler.command != 'POST' or len(lengths) != 1 or not re.fullmatch(r'[0-9]{1,6}', lengths[0])
                    or not 0 < int(lengths[0]) <= 131072 or handler.headers.get('Transfer-Encoding')
                    or len(handler.headers.get_all('Content-Type', [])) != 1
                    or handler.headers.get('Content-Type', '').split(';')[0] != 'application/json' or parsed.query):
                raise EncryptionFailure('Exact bounded encryption action required', diagnostic_code='authority_changed')
            connection = getattr(handler, 'connection', None)
            old_timeout = connection.gettimeout() if connection is not None else None
            raw = bytearray()
            deadline = time.monotonic() + 3
            try:
                read = getattr(handler.rfile, 'read1', handler.rfile.read)
                while len(raw) < int(lengths[0]):
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        raise EncryptionFailure('Encryption action body timed out', diagnostic_code='git_timeout')
                    if connection is not None:
                        connection.settimeout(remaining)
                    chunk = read(min(65536, int(lengths[0]) - len(raw)))
                    if not chunk:
                        break
                    raw.extend(chunk)
            finally:
                if connection is not None:
                    connection.settimeout(old_timeout)
            if len(raw) != int(lengths[0]):
                raise EncryptionFailure('Incomplete encryption action body', diagnostic_code='authority_changed')
            body = json.loads(raw, object_pairs_hook=unique)
            if not isinstance(body, dict):
                raise EncryptionFailure('Exact encryption action object required', diagnostic_code='authority_changed')
            if action == 'validate' and set(body) in ({'identity'}, {'identity', 'expected_key_id'}) and isinstance(body['identity'], str):
                if 'expected_key_id' in body and (not isinstance(body['expected_key_id'], str) or not re.fullmatch(r'[0-9a-f]{64}', body['expected_key_id'])):
                    raise EncryptionFailure('Exact public key ID required', diagnostic_code='authority_changed')
                try:
                    action_logging.progress('provider')
                    result = dict(ok=True, **encryption.store.age.validate_identity(
                        body['identity'].encode(), encryption.fresh, body.get('expected_key_id')))
                except InvalidIdentity as error:
                    action_logging.capture(error)
                    encryption.fresh()
                    result = dict(ok=True, valid=False, message='Invalid key format')
            elif action == 'create' and not body:
                action_logging.progress('key_catalog')
                result = dict(ok=True, **encryption.store.create(encryption.fresh))
            elif action == 'import' and set(body) == {'identity', 'active'} and type(body['active']) is bool and isinstance(body['identity'], str):
                action_logging.progress('key_catalog')
                result = dict(ok=True, **encryption.store.import_key(body['identity'].encode(), body['active'], encryption.fresh))
            elif action == 'active' and set(body) == {'key_id'}:
                action_logging.progress('key_catalog')
                result = dict(ok=True, **encryption.store.select(body['key_id'], encryption.fresh))
            elif action == 'lock' and not body:
                action_logging.progress('selection_update')
                encryption.lock_view()
                handler.send_json(dict(ok=True))
                return True
            elif action == 'reset' and set(body)=={'expected_source'}:
                ctx.native_workflow.require_source_ready(ctx.load_options(),ctx.read_state().get('operation_generation'))
                action_logging.progress('selection_update')
                result=dict(ok=True,**encryption.reset_selection(body['expected_source']))
            elif action == 'intention' and set(body) == {'path', 'enabled', 'confirmed'}:
                ctx.native_workflow.require_source_ready(ctx.load_options(),ctx.read_state().get('operation_generation'))
                prepared = ctx.native_workflow._prepared()
                if prepared is None:
                    raise EncryptionFailure('Refresh Git Source first', diagnostic_code='authority_changed')
                action_logging.progress('selection_update')
                result = dict(ok=True, **encryption.intention(prepared['source'], **body))
            elif action == 'export' and set(body) == {'key_id'}:
                action_logging.progress('attachment')
                raw = encryption.store.export(body['key_id'], encryption.fresh)
                encryption.fresh()
                handler.send_response(200)
                handler.send_header('Content-Type', 'text/plain; charset=utf-8')
                handler.send_header('Content-Disposition', 'attachment; filename="ha-ops-recovery-' + body['key_id'] + '.txt"')
                handler.send_header('Cache-Control', 'no-store, no-cache')
                handler.end_headers()
                handler.wfile.write(('# HA Ops recovery key for the configured repository\n# Public key ID: ' + body['key_id'] + '\n# Exported: ' + datetime.now(timezone.utc).isoformat() + '\n').encode() + raw)
                return True
            else:
                raise EncryptionFailure('Exact encryption action fields required', diagnostic_code='authority_changed')
            if action in {'create', 'import', 'active'} and result.get('selection_changed'):
                encryption.generation += 1
                encryption.pending.clear()
                ctx.native_workflow.display_previews.clear()
                ctx.native_workflow.save.clear_review()
                ctx.native_workflow.apply.clear_review()
        action_logging.progress('response')
        handler.send_json(result)
    except (BrokenPipeError,ConnectionResetError):raise
    except EncryptionBusy as error:
        action_logging.capture(error)
        handler.send_json(dict(ok=False, message=action_logging.safe_error(error)), status=409)
    except EncryptionEligibilityFailure as error:
        action_logging.capture(error)
        feedback=action_logging.capture(error)
        handler.send_json(dict(ok=False,message=action_logging.safe_error(error),path=feedback.get('path','') if feedback else '',reason=feedback.get('reason','') if feedback else ''),status=409)
    except ProviderUnavailable as error:
        handler.send_json(dict(ok=False,message=action_logging.safe_error(error)),status=503)
    except EncryptionFailure as error:
        action_logging.capture(error)
        handler.send_json(dict(ok=False, message=getattr(handler, 'encryption_refusal', action_logging.safe_error(error))), status=403)
    except (OSError,ValueError,TypeError,RecursionError) as error:
        handler.send_json(dict(ok=False,message=action_logging.safe_error(error)),status=403)
    finally:
        import web
        web.release_action_slot(ctx, locked)
    return True
