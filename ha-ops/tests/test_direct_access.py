"""Selected opt-in TLS and shared native recovery transport boundaries."""
import json
import os
from pathlib import Path
import socket
import ssl
import subprocess
import sys
import threading
from types import SimpleNamespace
from unittest import mock
import urllib.request
import urllib.error

import pytest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
import direct_access as direct
from direct_auth import Authority, Refused, origin


def test_disabled_has_no_socket_store_or_supervisor(tmp_path):
    ctx=SimpleNamespace(load_options=lambda:{},data_dir=tmp_path,call_supervisor=mock.Mock(side_effect=AssertionError('disabled network')))
    with mock.patch.object(direct,'DirectServer',side_effect=AssertionError('disabled socket')):direct.start(ctx)
    assert ctx.direct_channel is None and not (tmp_path/'direct-auth').exists()


@pytest.mark.parametrize('address',['http://localhost:8100','https://u@localhost','https://localhost/path','https://localhost?grant=x'])
def test_only_exact_https_origins(address):
    with pytest.raises(Refused):origin(address)


def test_grant_origin_replay_cookie_and_process_csrf(tmp_path):
    a=Authority(tmp_path);context=('http://ha.invalid','/api/hassio_ingress/own','user');address='https://localhost:8100'
    nonce=a.nonce(context);url=a.issue(nonce,context,address);grant=url.split('#grant=')[1]
    with pytest.raises(Refused):a.exchange(grant,'https://other.invalid')
    bearer=a.exchange(grant,address)
    with pytest.raises(Refused):a.exchange(grant,address)
    cookie=a.cookie(bearer);assert all(v in cookie for v in ['HttpOnly','Secure','SameSite=Strict','Path=/direct/'])
    identity=a.authenticate(cookie,address);assert identity and not a.authenticate(cookie,'https://other.invalid')
    csrf=a.session(identity[0]);b=Authority(tmp_path);assert b.authenticate(cookie,address) and b.session(identity[0])!=csrf
    assert bearer not in (tmp_path/'direct-auth/tokens.json').read_text()


@pytest.mark.parametrize('damage',['missing','unsafe_key','symlink','invalid_origin'])
def test_bad_tls_config_never_bootstraps_authority(tmp_path,damage):
    cert=tmp_path/'certs';cert.mkdir();(cert/'cert.pem').write_text('invalid');(cert/'key.pem').write_text('invalid');(cert/'key.pem').chmod(0o600)
    if damage=='missing':(cert/'key.pem').unlink()
    if damage=='unsafe_key':(cert/'key.pem').chmod(0o644)
    if damage=='symlink':(cert/'key.pem').unlink();(cert/'key.pem').symlink_to(cert/'cert.pem')
    opts=dict(direct_enabled=True,direct_origin='http://localhost' if damage=='invalid_origin' else 'https://localhost',direct_certfile='cert.pem',direct_keyfile='key.pem')
    ctx=SimpleNamespace(load_options=lambda:opts,data_dir=tmp_path,direct_certificate_root=cert)
    direct.start(ctx);assert ctx.direct_channel is None and not (tmp_path/'direct-auth').exists()


def test_enrollment_requires_actual_ingress_and_context():
    handler=SimpleNamespace(client_address=('127.0.0.1',1),headers={'X-Forwarded-Host':'ha.invalid','X-Forwarded-Proto':'http','X-Ingress-Path':'/api/hassio_ingress/own','X-Remote-User-Id':'user'})
    with pytest.raises(Refused):direct.ingress_context(handler)
    handler.client_address=('172.30.32.2',1);assert direct.ingress_context(handler)[0]=='http://ha.invalid'
    handler.headers.pop('X-Remote-User-Id')
    with pytest.raises(Refused):direct.ingress_context(handler)


@pytest.fixture
def tls_channel(tmp_path):
    cert=tmp_path/'certs';cert.mkdir()
    subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout',str(cert/'key.pem'),'-out',str(cert/'cert.pem'),'-subj','/CN=localhost','-days','1'],check=True,capture_output=True)
    (cert/'key.pem').chmod(0o600)
    options=dict(direct_enabled=True,direct_origin='https://localhost',direct_certfile='cert.pem',direct_keyfile='key.pem')
    tls=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);tls.minimum_version=ssl.TLSVersion.TLSv1_2
    witnesses=direct.certificates(cert,options,tls.load_cert_chain)
    ctx=SimpleNamespace(load_options=lambda:options,data_dir=tmp_path,addon_version=lambda:'2.6.5')
    channel=direct.Channel(ctx,options,cert,tls,witnesses);server=direct.DirectServer(('127.0.0.1',0),direct.create_handler(channel),tls)
    port=server.server_address[1];channel.address='https://localhost:'+str(port)
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    client=ssl.create_default_context(cafile=str(cert/'cert.pem'))
    try:yield channel,server,client
    finally:server.shutdown();server.server_close();thread.join(timeout=3)


def request(channel,client,path,body=None,headers=None):
    headers=headers or {};raw=json.dumps(body).encode() if body is not None else None
    if raw is not None:headers={'Content-Type':'application/json',**headers}
    req=urllib.request.Request(channel.address+path,data=raw,headers=headers)
    try:r=urllib.request.urlopen(req,context=client,timeout=3)
    except urllib.error.HTTPError as e:r=e
    return r.status,r.headers,json.load(r)


def test_real_tls_stalled_client_auth_exact_routes_csrf_and_shared_dispatch(tls_channel):
    channel,server,client=tls_channel
    stalled=socket.create_connection(server.server_address)
    try:
        assert request(channel,client,'/direct/api/v1/state')[0]==403
        grant=channel.authority.issue(channel.authority.nonce(('ingress',)) ,('ingress',),channel.address).split('#grant=')[1]
        status,headers,_=request(channel,client,'/direct/bootstrap',{'grant':grant},{'Origin':channel.address});assert status==200
        cookie=headers['Set-Cookie'];status,_,session=request(channel,client,'/direct/api/session',headers={'Cookie':cookie});assert status==200
        auth={'Cookie':cookie,'Origin':channel.address,'X-CSRF-Token':session['csrf']}
        value=dict(command='native_inspect_apply',command_id='own',generation=1,payload={'operation_id':'original'})
        with mock.patch('web.dispatch_command',return_value={'ok':True}) as dispatch:
            assert request(channel,client,'/direct/native-prepare',value,auth)[0]==403
            assert request(channel,client,'/direct/native-inspect-apply',value,{**auth,'X-CSRF-Token':'wrong'})[0]==403
            assert request(channel,client,'/direct/%6eative-inspect-apply',value,auth)[0]==403
            dispatch.assert_not_called()
            assert request(channel,client,'/direct/native-inspect-apply',value,auth)[0]==200
            dispatch.assert_called_once_with(channel.ctx,'native_inspect_apply',value)
        channel.ctx.load_options()['direct_enabled']=False
        assert request(channel,client,'/direct/api/session',headers={'Cookie':cookie})[0]==403
    finally:stalled.close()


def test_expired_intake_cannot_enter_native_or_authorization_domain():
    channel=SimpleNamespace()
    handler=object.__new__(direct.create_handler(channel))
    handler.intake_lock=threading.Lock();handler.intake_phase='intake';handler.intake_deadline=0;handler.intake=mock.Mock()
    with pytest.raises(Refused):handler.validated()
    assert handler.intake_phase=='expired'
    handler.connection=mock.Mock();handler.expire();handler.connection.shutdown.assert_not_called()


def test_unknown_existing_auth_store_is_preserved(tmp_path):
    target=tmp_path/'direct-auth';target.mkdir(mode=0o700);path=target/'tokens.json';path.write_text('null');path.chmod(0o600)
    before=path.read_bytes()
    with pytest.raises(Refused):Authority(tmp_path)
    assert path.read_bytes()==before


def test_ingress_allow_wrong_origin_refuses_before_grant(tmp_path):
    channel=SimpleNamespace(fresh=lambda:None,authority=Authority(tmp_path),address='https://localhost')
    handler=SimpleNamespace(path='/api/direct-access/allow',command='POST',client_address=('172.30.32.2',1),headers={'Origin':'https://foreign.invalid','X-Forwarded-Host':'ha.invalid','X-Forwarded-Proto':'http','X-Ingress-Path':'/api/hassio_ingress/own','X-Remote-User-Id':'user'},send_json=mock.Mock())
    assert direct.ingress_request(handler,SimpleNamespace(direct_channel=channel))
    assert handler.send_json.call_args.kwargs['status']==403 and not channel.authority.grants


def test_direct_secondary_controls_and_top_level_enrollment():
    source=(Path(__file__).resolve().parents[1]/'frontend/src/ha-ops.js').read_text()
    component=source[source.index('class HaOpsApp extends'):source.index("customElements.define(\"ha-ops-app\"")]
    script="""
const assert=require('node:assert/strict');class LitElement{};const css=()=>'',html=(s,...v)=>v,nothing=null;
const TEXT=new Proxy({},{get:()=> 'text'}),DIRECT_RECOVERY=new Set(['native_inspect_save','native_inspect_apply','native_rollback_apply','native_leave_apply']);
const deletedEntriesLabel=()=> 'entries',renderDeletedDevicesTree=()=>null,renderDeletedDevicesTable=()=>null;
let retainedDisabled;const renderRetainedDevicesTable=(rows,disabled)=>{retainedDisabled=disabled;return null;};
"""+component+"""
(async()=>{
 const n=Object.create(HaOpsApp.prototype);n.directMode=true;n.view={display_times:{}};n.isRunning=()=>false;n.mutationBlocked=()=>false;
 const observed=[];n.actionButton=(command,label,options)=>{observed.push(options.disabled);return null;};
 n.state={last_deleted_devices_generated_at:'now',last_deleted_devices_count:1,last_deleted_devices_fingerprint:'own'};n.renderDeletedPreview(false);assert(observed.every(Boolean));
 n.state={deleted_devices_pending_confirmation:true};n.renderDeletedPreview(false);assert(observed.every(Boolean));
 n.state={last_retained_devices_generated_at:'now',last_retained_devices_rows:[{identity:'own',selected:true}],last_retained_devices_fingerprint:'own'};n.renderRetainedPreview(false);assert(retainedDisabled);assert(observed.every(Boolean));
 assert.equal(HaOpsApp.prototype.actionButton.call(n,'docker_build_cache_prune_resolve','Resolve')[1],true);
 n.requestUpdate=()=>{};let calls=0,opened=0,navigated=false;const target={opener:{},closed:false,document:{createElement:()=>({}),head:{append:()=>{}}},location:{replace:()=>{navigated=true;}},close:()=>{}};
 global.window={open:()=>{opened++;return target;},location:{href:'http://ha.invalid/api/hassio_ingress/own/',assign:()=>{throw Error('iframe navigation');}}};global.baseUrl=()=>new URL(window.location.href);
 global.fetch=async()=>{assert.equal(opened,1);calls++;return {ok:true,json:async()=>calls===1?{ok:true,nonce:'own',origin:'https://direct.invalid'}:{ok:true,url:'https://direct.invalid/direct/#grant=opaque'}};};
 await n.allowDirectBrowser();assert(navigated);assert.equal(target.opener,null);assert.equal(calls,2);
 window.open=()=>null;calls=0;await n.allowDirectBrowser();assert.equal(calls,0);assert(n.clientError.includes('Allow popups'));
 window.open=()=>{throw Error('blocked');};await n.allowDirectBrowser();assert.equal(calls,0);assert.equal(n.directBusy,false);
})().catch(e=>{console.error(e);process.exitCode=1;});
"""
    subprocess.run(['node','-e',script],check=True,capture_output=True,text=True)
