"""Own-key/isolated OpenSSH configuration and real Git bridge qualification.

The bridge executes local git-upload-pack; it is not encrypted SSH authentication.
"""
import json
import os
from pathlib import Path
import shlex
import tempfile
import stat
import subprocess
import sys
from unittest import mock

import pytest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'app'))
from native_auth import NativeAuth, NativeAuthFailure, validate_ssh_remote
from native_git import NativeGit, GitFailure
from native_workflow import NativeWorkflow


@pytest.fixture
def own_key(tmp_path):
    with tempfile.TemporaryDirectory(prefix='own-key-', dir=tmp_path) as directory:
        path=Path(directory)/'generated'
        subprocess.run(['/usr/bin/ssh-keygen','-q','-t','ed25519','-N','','-f',str(path)],capture_output=True,check=True,timeout=10)
        yield path


def adapter(tmp_path,key,executable='/usr/bin/ssh'):
    data=tmp_path/"native space ' quote"
    data.mkdir(exist_ok=True)
    return NativeAuth(data,key,Path(str(key)+'.pub'),executable)


@pytest.mark.parametrize('remote',[
 'git@example.invalid:namespace/repo.git','ssh://git@example.invalid:2222/path/repo.git',
 'ssh://example.invalid/path/repo','git@127.0.0.1:/absolute/repo',
])
def test_literal_remote_supported(remote):
    assert validate_ssh_remote(remote)==remote


@pytest.mark.parametrize('remote',[
 'ext::sh -c bad','/local/repo','file:///repo','file://tmp/repo','git://host/repo','git@-bad:repo','-bad:repo',
 'ssh://user:password@host/repo','ssh://host:0/repo','ssh://host:65536/repo',
 'ssh://host/repo?arg=x','ssh://host/repo#frag','ssh://host/%2fsecret',
 'host:repo;touch','host:repo$(bad)','host:repo`bad`','host:repo\nnext',
 'host:repo\x00bad','ssh://host/-option','host:../repo','ssh://[::1]/repo',
 'ssh://host/','ssh://host:bad/repo','host:repo path','host::repo',
])
def test_hostile_remote_rejected(remote):
    with pytest.raises(NativeAuthFailure):validate_ssh_remote(remote)


def test_manual_priority_one_terminal_lf_and_owned_modes(tmp_path,own_key):
    auth=adapter(tmp_path,own_key)
    raw=own_key.read_bytes()
    before=raw,own_key.stat().st_mode
    with auth.identity({'git_ssh_key':' \n'+raw.decode().strip()+' \n'}) as command:
        args=command.argv;copied=Path(args[args.index('-i')+1])
        assert copied.read_bytes()==raw.strip()+b'\n'
        assert stat.S_IMODE(copied.stat().st_mode)==0o600
        assert stat.S_IMODE(copied.parent.stat().st_mode)==0o700
        result=subprocess.run(['/usr/bin/ssh-keygen','-y','-P','','-f',str(copied)],capture_output=True,timeout=5)
        assert result.returncode==0
        assert raw.decode().strip() not in command.environment()['GIT_SSH_COMMAND']
        assert shlex.split(command.environment()['GIT_SSH_COMMAND'])==list(args)
        assert '-F' in args and args[args.index('-F')+1]==os.devnull
        assert 'StrictHostKeyChecking=accept-new' in args
        assert not any('KnownHostsFile=' in item for item in args)
    assert not copied.exists() and not copied.parent.exists()
    assert (own_key.read_bytes(),own_key.stat().st_mode)==before
    assert not list(auth.data_root.glob('.ssh-fetch-*'))


@pytest.mark.parametrize('damage',['symlink','hardlink','broad-mode','empty','directory'])
def test_generated_unsafe_key_refused_without_repair(tmp_path,own_key,damage):
    auth=adapter(tmp_path,own_key)
    if damage=='symlink':
        moved=own_key.with_name('real');own_key.rename(moved);own_key.symlink_to(moved)
    elif damage=='hardlink':os.link(own_key,own_key.with_name('linked'))
    elif damage=='broad-mode':own_key.chmod(0o644)
    elif damage=='empty':own_key.write_bytes(b'')
    else:own_key.unlink();own_key.mkdir()
    with pytest.raises(NativeAuthFailure):
        with auth.identity({}):pytest.fail('unsafe identity yielded')
    assert not list(auth.data_root.glob('.ssh-fetch-*'))


def test_generated_descriptor_copy_does_not_reopen_swapped_path(tmp_path,own_key):
    auth=adapter(tmp_path,own_key);raw=own_key.read_bytes();original=os.open
    def replaced(path,*args,**kwargs):
        fd=original(path,*args,**kwargs)
        if path==own_key.name:
            own_key.rename(own_key.with_name('original'))
            own_key.write_bytes(b'wrong replacement')
            own_key.chmod(0o600)
        return fd
    with mock.patch('native_auth.os.open',replaced):
        with auth.identity({}) as command:
            copied=Path(command.argv[command.argv.index('-i')+1])
            assert copied.read_bytes()==raw
    assert own_key.read_bytes()==b'wrong replacement'


def test_real_openssh_g_uses_selected_identity_and_isolated_configuration(tmp_path,own_key):
    auth=adapter(tmp_path,own_key)
    user_hosts=tmp_path/'known_hosts';global_hosts=tmp_path/'global_hosts'
    user_hosts.write_text('');global_hosts.write_text('')
    with auth.identity({}) as command:
        # -G is configuration inspection only. Explicit fixture stores prevent
        # inspecting any real account trust file; no SSH connection is made.
        args=[command.argv[0],'-G',*command.argv[1:],'-o','UserKnownHostsFile='+str(user_hosts),'-o','GlobalKnownHostsFile='+str(global_hosts),'fixture.invalid']
        result=subprocess.run(args,capture_output=True,text=True,check=True,timeout=5)
        config=dict(line.split(' ',1) for line in result.stdout.splitlines() if ' ' in line)
        for name,value in {'batchmode':'yes','identitiesonly':'yes','identityagent':'none','passwordauthentication':'no','kbdinteractiveauthentication':'no','stricthostkeychecking':'accept-new','controlmaster':'false','controlpersist':'no','certificatefile':'none'}.items():
            assert config[name]==value,(name,config.get(name))
        assert config['identityfile']==command.argv[command.argv.index('-i')+1]
        assert config['userknownhostsfile']==str(user_hosts)
        assert config['globalknownhostsfile']==str(global_hosts)
    assert user_hosts.read_bytes()==global_hosts.read_bytes()==b''


def make_bridge(tmp_path):
    path=tmp_path/'ssh bridge'
    path.write_text('#!'+sys.executable+'\n'+'''import json,os,pathlib,shlex,stat,subprocess,sys
args=sys.argv[1:]
key=pathlib.Path(args[args.index('-i')+1])
assert stat.S_IMODE(key.stat().st_mode)==0o600
assert 'SSH_AUTH_SOCK' not in os.environ and 'SSH_ASKPASS' not in os.environ
assert os.environ['GIT_SSH_VARIANT']=='ssh'
parsed=subprocess.run(['/usr/bin/ssh-keygen','-y','-P','','-f',str(key)],capture_output=True)
if parsed.returncode:sys.exit(41)
assert parsed.stdout.split()[:2]==pathlib.Path(os.environ['NATIVE_TEST_PUBLIC']).read_bytes().split()[:2]
command=shlex.split(args[-1]);assert command==['git-upload-pack',os.environ['NATIVE_TEST_REMOTE']]
pathlib.Path(os.environ['NATIVE_TEST_LOG']).write_text(json.dumps({'args':args,'key':str(key)}))
os.execv('/usr/bin/git',['git','upload-pack',command[1]])
''')
    path.chmod(0o700)
    return path


@pytest.mark.parametrize('manual',[False,True])
def test_real_git_pack_transfer_through_trusted_local_bridge(tmp_path,own_key,monkeypatch,manual):
    source=tmp_path/'source';source.mkdir()
    for args in (['init','-b','main'],['config','user.name','Fixture'],['config','user.email','fixture@example.invalid']):
        subprocess.run(['git','-C',str(source),*args],capture_output=True,check=True)
    (source/'homeassistant').mkdir();(source/'homeassistant/configuration.yaml').write_text('source\n')
    subprocess.run(['git','-C',str(source),'add','.'],capture_output=True,check=True)
    subprocess.run(['git','-C',str(source),'commit','-m','fixture'],capture_output=True,check=True)
    expected=subprocess.check_output(['git','-C',str(source),'rev-parse','HEAD']).decode().strip()
    root=tmp_path/'live';(root/'homeassistant').mkdir(parents=True);(root/'homeassistant/configuration.yaml').write_text('live\n')
    bridge=make_bridge(tmp_path);auth=adapter(tmp_path,own_key,bridge)
    log=tmp_path/'bridge.json'
    monkeypatch.setenv('NATIVE_TEST_REMOTE',str(source));monkeypatch.setenv('NATIVE_TEST_PUBLIC',str(own_key)+'.pub');monkeypatch.setenv('NATIVE_TEST_LOG',str(log))
    monkeypatch.setenv('GIT_SSH_COMMAND','poison executable');monkeypatch.setenv('SSH_AUTH_SOCK','poison socket');monkeypatch.setenv('SSH_ASKPASS','poison askpass')
    workflow=NativeWorkflow(auth.data_root,root,native_auth=auth)
    options={'repo_url':'ssh://git@fixture.invalid'+str(source),'git_ssh_key':own_key.read_text().strip() if manual else ''}
    original=own_key.read_bytes(),own_key.stat().st_mode
    result=workflow.prepare(options)
    assert result['source']==expected and result['prepared']
    evidence=json.loads(log.read_text());assert not Path(evidence['key']).exists()
    assert not list(auth.data_root.glob('.ssh-fetch-*'))
    assert (own_key.read_bytes(),own_key.stat().st_mode)==original
    workflow.confirm({'include':['homeassistant'],'exclude':[]})
    with mock.patch.object(auth,'identity',side_effect=AssertionError('readonly auth')):
        assert workflow.snapshot(options)['prepared']
        assert workflow.preview(options)['source']==expected
    persisted=b''.join(p.read_bytes() for p in auth.data_root.glob('*.json'))
    assert b'PRIVATE KEY' not in persisted
    assert (root/'homeassistant/configuration.yaml').read_text()=='live\n'


def test_manual_failure_does_not_fallback_and_context_cleans(tmp_path,own_key):
    auth=adapter(tmp_path,own_key)
    with pytest.raises(GitFailure):
        with auth.identity({'git_ssh_key':'invalid manual chosen'}) as command:
            copied=Path(command.argv[command.argv.index('-i')+1])
            assert copied.read_bytes()==b'invalid manual chosen\n'
            raise GitFailure('Git command failed',b'secret stderr never returned')
    assert not copied.exists()
    assert own_key.exists()


def test_empty_context_failure_cleans_owned_directory(tmp_path,own_key):
    auth=adapter(tmp_path,own_key);original=os.open
    def denied(path,*args,**kwargs):
        if path=='identity':raise PermissionError('injected denied create')
        return original(path,*args,**kwargs)
    with mock.patch('native_auth.os.open',denied):
        with pytest.raises(NativeAuthFailure,match='unavailable or unsafe'):
            with auth.identity({}):pytest.fail('creation should fail')
    assert not list(auth.data_root.glob('.ssh-fetch-*'))


def test_invalid_transport_and_index_rejected_before_identity(tmp_path,own_key):
    auth=adapter(tmp_path,own_key);live=tmp_path/'live';live.mkdir()
    workflow=NativeWorkflow(auth.data_root,live,native_auth=auth)
    with mock.patch.object(auth,'identity',side_effect=AssertionError('key context entered')):
        for remote in ('file://tmp/repo','git://host/repo','ext::bad','ssh://host:0/repo'):
            with pytest.raises(NativeAuthFailure):workflow.prepare({'repo_url':remote})
        with pytest.raises(GitFailure):workflow.prepare({'repo_url':'git@fixture.invalid:repo','repo_branch':'-bad'})
        workflow.git.initialize();workflow.git._raw(('read-tree','--empty'))
        with pytest.raises(GitFailure,match='Unrecognized'):
            workflow.prepare({'repo_url':'git@fixture.invalid:repo'})


@pytest.mark.parametrize('failure',['spawn','timeout'])
def test_git_spawn_timeout_cleanup_after_owned_process_reap(tmp_path,own_key,failure):
    auth=adapter(tmp_path,own_key);live=tmp_path/'live';live.mkdir()
    repo=NativeGit(live,auth.data_root/'repository.git',timeout=1)
    repo.initialize()
    if failure=='timeout':
        sleeper=tmp_path/'sleep-ssh'
        sleeper.write_text('#!'+sys.executable+'\nimport time\ntime.sleep(60)\n');sleeper.chmod(0o700)
        auth.ssh_executable=str(sleeper)
    with auth.identity({}) as command:
        copied=Path(command.argv[command.argv.index('-i')+1])
        if failure=='spawn':
            with mock.patch('native_git.subprocess.Popen',side_effect=OSError('injected spawn fail')):
                with pytest.raises(OSError):repo._raw(('fetch',),ssh_auth=command)
        else:
            with pytest.raises(GitFailure,match='timed out'):
                repo.fetch_branch('git@fixture.invalid:repo','main',transport='ssh',ssh_auth=command)
    assert not copied.exists() and not list(auth.data_root.glob('.ssh-fetch-*'))


def test_app_claim_readonly_replay_and_secret_redaction(tmp_path,own_key,monkeypatch):
    import dev_harness,web
    ctx=dev_harness.create_context(root=tmp_path/'app-fixture')
    auth=NativeAuth(ctx.data_dir/'native',own_key,Path(str(own_key)+'.pub'),make_bridge(tmp_path))
    ctx.native_workflow=NativeWorkflow(auth.data_root,ctx.dev_harness_root,native_auth=auth)
    options={**ctx.load_options(),'repo_url':'git@fixture.invalid:'+str(ctx.dev_harness_root/'remote.git'),
             'git_ssh_key':own_key.read_text().strip()}
    ctx.load_options=lambda:options
    ctx.repair_startup_state()
    monkeypatch.setenv('NATIVE_TEST_REMOTE',str(ctx.dev_harness_root/'remote.git'))
    monkeypatch.setenv('NATIVE_TEST_PUBLIC',str(own_key)+'.pub')
    monkeypatch.setenv('NATIVE_TEST_LOG',str(tmp_path/'app-bridge.json'))
    import uuid
    def request(command,generation=None):
        return dict(command=command,command_id=str(uuid.uuid4()),generation=ctx.read_state()['operation_generation'] if generation is None else generation,payload={})
    with mock.patch.object(auth,'identity',side_effect=AssertionError('readonly identity access')):
        assert web.dispatch_command(ctx,'state_get')['ok']
        assert web.dispatch_command(ctx,'replay')['ok']
        assert web.dispatch_command(ctx,'native_folders')['ok']
        assert not web.dispatch_command(ctx,'native_prepare',request('native_prepare',-1))['ok']
    envelope=request('native_prepare')
    with mock.patch.object(auth,'identity',wraps=auth.identity) as identity:
        result=web.dispatch_command(ctx,'native_prepare',envelope)
        assert result['ok'],result.get('message')
        assert identity.call_count==1
        assert web.dispatch_command(ctx,'native_prepare',envelope)['duplicate']
        assert identity.call_count==1
    with mock.patch.object(auth,'identity',side_effect=AssertionError('readonly identity access')):
        assert web.dispatch_command(ctx,'native_confirm_selection',
            {**request('native_confirm_selection'),'payload':{'include':['homeassistant'],'exclude':[]}})['ok']
        assert web.dispatch_command(ctx,'native_preview',request('native_preview'))['ok']
        assert web.dispatch_command(ctx,'replay')['ok']
    options['git_ssh_key']='invalid manual PRIVATE KEY secret sentinel'
    with mock.patch.object(auth,'_generated_bytes',side_effect=AssertionError('manual fallback')):
        failed=web.dispatch_command(ctx,'native_prepare',request('native_prepare'))
        assert not failed['ok'] and 'Code: source_unavailable' in failed['message']
    assert ctx.run_lock.acquire(blocking=False);ctx.run_lock.release()
    serialized=json.dumps([result,failed,web.dispatch_command(ctx,'replay'),ctx.read_state()]).encode()
    assert b'PRIVATE KEY' not in serialized and own_key.read_bytes().strip() not in serialized
    assert not list(auth.data_root.glob('.ssh-fetch-*'))


def test_https_never_enters_ssh_context(tmp_path,own_key):
    auth=adapter(tmp_path,own_key)
    live=tmp_path/'live';live.mkdir()
    workflow=NativeWorkflow(auth.data_root,live,native_auth=auth)
    with mock.patch.object(auth,'identity',side_effect=AssertionError('HTTPS identity')):
        with mock.patch.object(workflow.git,'fetch_branch',side_effect=GitFailure('fixture stop before network')) as fetch:
            with pytest.raises(GitFailure,match='fixture stop'):
                workflow.prepare({'repo_url':'https://fixture.invalid/repo','git_ssh_key':'irrelevant secret'})
            assert fetch.call_args.kwargs['transport']=='https'


def test_cleanup_failure_preserves_primary_as_cause_without_secret_message(tmp_path,own_key):
    auth=adapter(tmp_path,own_key);original=os.unlink
    saved=[]
    def denied(path,*args,**kwargs):
        if path=='identity':raise PermissionError('cleanup denied')
        return original(path,*args,**kwargs)
    failure=GitFailure('Primary Git failure')
    with mock.patch('native_auth.os.unlink',denied):
        with pytest.raises(NativeAuthFailure,match='cleanup unverified') as caught:
            with auth.identity({}) as command:
                saved.append(Path(command.argv[command.argv.index('-i')+1]))
                raise failure
    assert caught.value.__cause__ is failure
    for path in saved:path.unlink();path.parent.rmdir()


def test_generated_owner_mismatch_is_rejected(tmp_path,own_key):
    auth=adapter(tmp_path,own_key)
    with mock.patch('native_auth.os.geteuid',return_value=own_key.stat().st_uid+1):
        with pytest.raises(NativeAuthFailure,match='unsafe'):
            with auth.identity({}):pytest.fail('foreign owned key accepted')


def test_missing_and_oversized_manual_identity_never_create_context(tmp_path):
    auth=adapter(tmp_path,tmp_path/'missing')
    for options in ({},{'git_ssh_key':'x'*(128*1024+1)}):
        with pytest.raises(NativeAuthFailure):
            with auth.identity(options):pytest.fail('unusable identity yielded')
        assert not list(auth.data_root.glob('.ssh-fetch-*'))


def test_encrypted_manual_is_noninteractive_without_generated_fallback(tmp_path,own_key):
    encrypted=own_key.parent/'encrypted'
    subprocess.run(['/usr/bin/ssh-keygen','-q','-t','ed25519','-N','fixture-passphrase','-f',str(encrypted)],capture_output=True,check=True,timeout=5)
    auth=adapter(tmp_path,own_key)
    with mock.patch.object(auth,'_generated_bytes',side_effect=AssertionError('fallback')):
        with auth.identity({'git_ssh_key':encrypted.read_text().strip()}) as command:
            copied=Path(command.argv[command.argv.index('-i')+1])
            parsed=subprocess.run(['/usr/bin/ssh-keygen','-y','-P','','-f',str(copied)],capture_output=True,timeout=5)
            assert parsed.returncode!=0
    assert not copied.exists()
