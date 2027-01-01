"""Opt-in TLS transport for the current native status/explicit recovery only."""

import action_logging
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import hmac
import json
import os
import re
import socket
import ssl
import stat
import threading
import time

from direct_auth import Authority, Refused, origin
from native_paths import directory_at

RECOVERY = frozenset({'native_inspect_save','native_inspect_apply','native_rollback_apply','native_leave_apply','native_verify_apply','native_reboot_host','native_stop_storage_core','native_start_storage_core'})
STATIC = Path(__file__).parent / 'static'
CONFIG = ('direct_enabled','direct_origin','direct_certfile','direct_keyfile')
BOOTSTRAP = '''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HA Ops recovery</title><link rel="stylesheet" href="/direct/assets/ha-ops.css"></head><body><ha-ops-app></ha-ops-app><script>
window.haOpsDirect=true;const grant=new URLSearchParams(location.hash.slice(1)).get('grant');history.replaceState(null,'','/direct/');window.haOpsBootstrap=grant?fetch('/direct/bootstrap',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({grant})}).then(r=>{if(!r.ok)throw Error('Allow this browser from Home Assistant again.');}):Promise.resolve();
</script><script type="module" src="/direct/assets/ha-ops.js"></script></body></html>'''


def body(handler):
    lengths=handler.headers.get_all('Content-Length',[])
    if (len(lengths)!=1 or not re.fullmatch(r'[0-9]{1,5}',lengths[0]) or int(lengths[0])>8192
            or handler.headers.get('Transfer-Encoding') or handler.headers.get('Content-Type','').split(';')[0]!='application/json'):
        raise Refused('Invalid request')
    def unique(pairs):
        result={}
        for k,v in pairs:
            if k in result:raise Refused('Duplicate field')
            result[k]=v
        return result
    value=json.loads(handler.rfile.read(int(lengths[0])),object_pairs_hook=unique)
    if not isinstance(value,dict):raise Refused('Invalid request')
    return value


def ingress_context(handler):
    if handler.client_address[0]!='172.30.32.2':raise Refused('Ingress required')
    path=handler.headers.get('X-Ingress-Path','');user=handler.headers.get('X-Remote-User-Id','')
    if not re.fullmatch(r'/api/hassio_ingress/[A-Za-z0-9_-]+/?',path) or not user or user=='unknown':raise Refused('Ingress context required')
    source=origin(handler.headers.get('X-Forwarded-Proto','')+'://'+handler.headers.get('X-Forwarded-Host',''),https_only=False)
    return source,path,user


def ingress_request(handler,ctx):
    if '/api/direct-access/' not in handler.path:return False
    name='direct_setup' if handler.path.endswith('/setup') else 'direct_allow' if handler.path.endswith('/allow') else 'direct_authorization'
    with action_logging.scope(ctx,name):return _ingress_request(handler,ctx)


def _ingress_request(handler,ctx):
    # Exact raw paths; encoded aliases/queries never fall through to setup.
    if '/api/direct-access/' not in handler.path:return False
    try:
        action_logging.progress('authority_validation')
        match=re.fullmatch(r'(?:/api/hassio_ingress/[A-Za-z0-9_-]+)?/api/direct-access/(setup|allow)',handler.path)
        if not match:raise Refused('Exact route required')
        context=ingress_context(handler);channel=getattr(ctx,'direct_channel',None)
        if channel is None:raise Refused('Direct access unavailable')
        channel.fresh()
        if match[1]=='setup' and handler.command=='GET':
            result=dict(nonce=channel.authority.nonce(context),origin=channel.address)
        elif match[1]=='allow' and handler.command=='POST':
            if handler.headers.get('Origin')!=context[0] or handler.headers.get('Sec-Fetch-Site')=='cross-site':raise Refused('Origin refused')
            value=body(handler)
            if set(value)!={'nonce','address'} or not all(isinstance(v,str) for v in value.values()) or value['address']!=channel.address:raise Refused('Invalid enrollment')
            channel.fresh()
            result=dict(url=channel.authority.issue(value['nonce'],context,channel.address))
        else:raise Refused('Method refused')
        handler.send_json(dict(ok=True,**result))
    except (BrokenPipeError,ConnectionResetError):raise
    except (Refused,OSError,ValueError,TypeError) as error:handler.send_json(dict(ok=False,message=action_logging.safe_error(error)),status=403)
    return True


def certificates(root,options,load=None):
    """Hold no-follow bounded files across TLS loading, then recheck identity."""
    witnesses=[];fds=[]
    try:
        with directory_at(root) as parent:
            info=os.fstat(parent)
            if info.st_uid!=os.geteuid() or info.st_mode&0o022:raise Refused('Unsafe certificate directory')
            for field,default,private in [('direct_certfile','fullchain.pem',False),('direct_keyfile','privkey.pem',True)]:
                name=options.get(field,default)
                if not isinstance(name,str) or not re.fullmatch(r'[A-Za-z0-9_.-]+',name) or name in {'.','..'}:raise Refused('Invalid certificate filename')
                fd=os.open(name,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK,dir_fd=parent);fds.append(fd);s=os.fstat(fd)
                if not stat.S_ISREG(s.st_mode) or s.st_nlink!=1 or s.st_uid!=os.geteuid() or not 0<s.st_size<=1024*1024 or s.st_mode&(0o077 if private else 0o022):raise Refused('Unsafe certificate')
                witness=lambda v:(v.st_dev,v.st_ino,v.st_size,v.st_mtime_ns,v.st_ctime_ns,v.st_mode,v.st_uid,v.st_gid,v.st_nlink)
                witnesses.append((name,witness(s)))
            if load:load('/dev/fd/'+str(fds[0]),'/dev/fd/'+str(fds[1]))
            for fd,(name,expected) in zip(fds,witnesses):
                if witness(os.fstat(fd))!=expected or witness(os.stat(name,dir_fd=parent,follow_symlinks=False))!=expected:raise Refused('Certificate changed')
        return witnesses
    finally:
        for fd in fds:os.close(fd)


class DirectServer(ThreadingHTTPServer):
    daemon_threads=True
    request_queue_size=16
    def __init__(self,address,handler,tls):
        self.tls=tls;self.slots=threading.BoundedSemaphore(24)
        super().__init__(address,handler)
    def process_request(self,request,address):
        if not self.slots.acquire(False):return self.shutdown_request(request)
        try:super().process_request(request,address)
        except BaseException:self.slots.release();raise
    def process_request_thread(self,request,address):
        secured=None
        try:
            request.settimeout(3)
            secured=self.tls.wrap_socket(request,server_side=True)
            super().process_request_thread(secured,address)
        except (OSError,ssl.SSLError):pass
        finally:
            if secured is not None:secured.close()
            request.close();self.slots.release()
    def handle_error(self,*_):
        import sys
        ctx=getattr(self,'action_ctx',None)
        error=sys.exc_info()[1]
        if ctx is not None and error is not None and not action_logging.consume_rethrown(error):action_logging.quiet_failure(ctx,error)


class Channel:
    def __init__(self,ctx,options,root,tls,witnesses):
        self.ctx=ctx;self.options={k:options.get(k) for k in CONFIG};self.address=origin(options['direct_origin']);self.root=root;self.witnesses=witnesses;self.tls=tls
        self.version=ctx.addon_version();self.authority=Authority(ctx.data_dir);self.reached=None
    def fresh(self):
        if self.ctx.addon_version()!=self.version or {k:self.ctx.load_options().get(k) for k in CONFIG}!=self.options or certificates(self.root,self.ctx.load_options())!=self.witnesses:raise Refused('Direct configuration changed')

    def mark_reached(self,auth):
        self.reached=(time.monotonic(),auth[0])

    def storage_ready(self):
        self.fresh()
        if getattr(self.ctx,'direct_channel',None) is not self or not self.reached:raise Refused('Open the protected recovery browser before storage Apply')
        proof=self.reached;age=time.monotonic()-proof[0]
        if not 0<=age<=30:raise Refused('Protected recovery browser reachability expired')
        with self.authority._disk() as fd:
            if not any(row['id']==proof[1] and row['origin']==self.address for row in self.authority._load(fd)['tokens']):raise Refused('Protected recovery authorization was revoked')
        self.fresh()
        if getattr(self.ctx,'direct_channel',None) is not self or not 0<=time.monotonic()-proof[0]<=30:raise Refused('Protected recovery reachability changed during authorization check')
        return self


def create_handler(channel):
    class Handler(BaseHTTPRequestHandler):
        server_version='HAOps';sys_version=''
        def setup(self):
            super().setup();self.connection.settimeout(5);self.close_connection=True
            self.intake_lock=threading.Lock();self.intake_phase='intake';self.intake_deadline=time.monotonic()+8
            self.intake=threading.Timer(8,self.expire);self.intake.daemon=True;self.intake.start()
        def expire(self):
            with self.intake_lock:
                if self.intake_phase!='intake':return
                self.intake_phase='expired'
            try:self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:pass
        def validated(self):
            with self.intake_lock:
                if self.intake_phase!='intake' or time.monotonic()>=self.intake_deadline:
                    self.intake_phase='expired';raise Refused('Request intake expired')
                self.intake_phase='domain';self.intake.cancel()
        def finish(self):
            with self.intake_lock:self.intake_phase='finished';self.intake.cancel()
            super().finish()
        def log_message(self,*_):pass
        def send(self,status,payload,kind='application/json',cookie=None):
            raw=json.dumps(payload).encode() if isinstance(payload,dict) else payload.encode() if isinstance(payload,str) else payload
            self.send_response(status)
            for name,value in [('Content-Type',kind),('Content-Length',str(len(raw))),('Cache-Control','no-store'),('Referrer-Policy','no-referrer'),('X-Content-Type-Options','nosniff'),('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")]:self.send_header(name,value)
            if cookie:self.send_header('Set-Cookie',cookie)
            self.end_headers();self.wfile.write(raw)
        def dispatch(self):
            path=self.path
            if path in ('/direct/','/direct/api/v1/state') or path.startswith('/direct/assets/') or path=='/direct/native-apply-logs' and self.headers.get('X-HA-Ops-User-Action')!='manual':
                try:return self._dispatch()
                except Exception as error:action_logging.quiet_failure(channel.ctx,error);action_logging.RETHROWN.set(error);raise
            name='direct_bootstrap' if path=='/direct/bootstrap' else 'direct_session' if path=='/direct/api/session' else path.removeprefix('/direct/').replace('-','_')
            if name not in action_logging.ACTIONS:name='direct_authorization'
            with action_logging.scope(channel.ctx,name) as action:
                try:return self._dispatch()
                except Exception as error:
                    action_logging.capture(error);action.result=False
                    raise

        def _dispatch(self):
            try:
                action_logging.progress('authority_validation')
                channel.fresh()
                rawpath=self.raw_requestline.split()[1].decode('ascii')
                if rawpath!=self.path or '%' in rawpath or '//' in rawpath or self.headers.get('Upgrade') or len(self.headers.get_all('Host',[]))!=1 or sum(len(k)+len(v) for k,v in self.headers.items())>16384:raise Refused('Invalid route')
                if origin('https://'+self.headers['Host'])!=channel.address:raise Refused('Host refused')
                path=self.path
                if self.command=='GET' and path=='/direct/':return self.send(200,BOOTSTRAP,'text/html; charset=utf-8')
                if self.command=='GET' and path in {'/direct/assets/ha-ops.js','/direct/assets/ha-ops.css'}:
                    name=path.rsplit('/',1)[1];return self.send(200,(STATIC/name).read_bytes(),'text/javascript' if name.endswith('.js') else 'text/css')
                if self.command=='POST' and path=='/direct/bootstrap':
                    if not channel.authority.permit(self.client_address[0]) or self.headers.get('Origin')!=channel.address or self.headers.get('Sec-Fetch-Site')=='cross-site':raise Refused('Origin refused')
                    value=body(self)
                    if set(value)!={'grant'} or not isinstance(value['grant'],str):raise Refused('Invalid grant')
                    channel.fresh();self.validated()
                    bearer=channel.authority.exchange(value['grant'],channel.address)
                    return self.send(200,dict(ok=True),cookie=channel.authority.cookie(bearer,True))
                auth=channel.authority.authenticate(self.headers.get('Cookie'),channel.address)
                if not auth:raise Refused('Allow this browser from ingress')
                if self.command=='GET' and path=='/direct/api/session':
                    self.validated();self.send(200,dict(csrf=channel.authority.session(auth[0])));channel.mark_reached(auth);return
                if self.command=='GET' and path=='/direct/api/v1/state':
                    self.validated();import web
                    value=web._snapshot_payload(channel.ctx);value['direct_mode']=True
                    self.send(200,value);channel.mark_reached(auth);return
                if self.command=='POST' and path=='/direct/native-apply-logs':
                    if (self.headers.get('Origin')!=channel.address or self.headers.get('Sec-Fetch-Site')=='cross-site' or not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),channel.authority.session(auth[0]))):raise Refused('CSRF refused')
                    value=body(self)
                    if set(value)!={'operation_id'} or not isinstance(value['operation_id'],str):raise Refused('Exact log operation required')
                    channel.fresh();self.validated();import web
                    result=web.read_apply_logs(channel.ctx,value);return self.send(200 if result['ok'] else 409,result)
                allowed={'/direct/'+name.replace('_','-'):name for name in RECOVERY}
                if self.command!='POST' or path not in allowed:raise Refused('Recovery-only route')
                if (self.headers.get('Origin')!=channel.address or self.headers.get('Sec-Fetch-Site')=='cross-site' or not hmac.compare_digest(self.headers.get('X-CSRF-Token',''),channel.authority.session(auth[0]))):raise Refused('CSRF refused')
                value=body(self)
                if set(value)!={'command','command_id','generation','payload'} or value['command']!=allowed[path] or not isinstance(value['payload'],dict) or set(value['payload']) not in ([{'operation_id'},{'operation_id','confirmed','confirmation_id'}] if allowed[path]=='native_leave_apply' else [{'operation_id','confirmed','lifecycle_identity'}] if allowed[path] in {'native_stop_storage_core','native_start_storage_core'} else [{'operation_id','confirmed'}] if allowed[path]=='native_reboot_host' else [{'operation_id'}]):raise Refused('Exact recovery envelope required')
                if 'lifecycle_identity' in value['payload'] and (not isinstance(value['payload']['lifecycle_identity'],str) or not re.fullmatch(r'[0-9a-f]{64}',value['payload']['lifecycle_identity'])):raise Refused('Exact lifecycle identity required')
                if 'confirmation_id' in value['payload'] and (not isinstance(value['payload']['confirmation_id'],str) or not 1<=len(value['payload']['confirmation_id'])<=256):raise Refused('Exact ready identity required')
                if 'confirmed' in value['payload'] and value['payload']['confirmed'] is not True:raise Refused('Explicit confirmation required')
                channel.fresh();self.validated();import web
                from native_encryption import operation_scope
                state_reader = getattr(channel.ctx, 'read_state', None)
                operation = (state_reader().get('active_operation') if state_reader else None) or {}
                operation_id = value['payload'].get('operation_id')
                evidence = operation.get('evidence') or {}
                def recovery_owner():
                    if operation.get('command') != 'native_apply' or operation.get('command_id') != operation_id:
                        raise Refused('Exact existing recovery operation required')
                    channel.ctx.operation_store.native_apply_ownership(operation_id, operation['accepted_generation'], channel.ctx.read_state()['operation_generation'])
                if 'homeassistant/.storage/core.config_entries' in evidence.get('paths', []):
                    with operation_scope(evidence['paths'], recovery_owner):
                        result=web.dispatch_command(channel.ctx,allowed[path],value)
                else:
                    result=web.dispatch_command(channel.ctx,allowed[path],value)
                self.send(int(result.get('status',200 if result.get('ok') else 409)),result)
            except (BrokenPipeError,ConnectionResetError) as error:
                action_logging.capture(error)
                raise
            except (Refused,OSError,ValueError,TypeError,KeyError) as error:
                message=action_logging.safe_error(error)
                self.send(403,dict(ok=False,message=message))
        do_GET=dispatch;do_POST=dispatch;do_HEAD=dispatch;do_OPTIONS=dispatch;do_PUT=dispatch;do_DELETE=dispatch;do_PATCH=dispatch
    return Handler


def start(ctx):
    ctx.direct_channel=None;ctx.direct_error='Direct HTTPS recovery is disabled.';server=None
    try:
        options=ctx.load_options()
        if options.get('direct_enabled') is not True:return
        origin(options.get('direct_origin'))
        root=Path(getattr(ctx,'direct_certificate_root','/ssl'))
        tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.minimum_version=ssl.TLSVersion.TLSv1_2
        witnesses=certificates(root,options,tls.load_cert_chain)
        info=ctx.call_supervisor('GET','/addons/self/info').get('data',{})
        mapping=info.get('network',{}).get('8100/tcp')
        if type(mapping) is not int or not 1<=mapping<=65535 or ctx.operation_store.readiness_snapshot().get('status')!='repaired':raise Refused('Explicit host mapping/readiness required')
        channel=Channel(ctx,options,root,tls,witnesses)
        server=DirectServer(('0.0.0.0',8100),create_handler(channel),tls)
        server.action_ctx=ctx;ctx.direct_channel=channel;ctx.direct_server=server;ctx.direct_error=''
        threading.Thread(target=server.serve_forever,daemon=True).start()
    except (OSError,ValueError,KeyError,TypeError,RuntimeError):
        if server:server.server_close()
        ctx.direct_error='Direct HTTPS unavailable; check explicit HTTPS origin, mapped port, private authorization data and safe certificate files.'
