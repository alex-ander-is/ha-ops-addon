import importlib.util
import os
from pathlib import Path
import subprocess
import sys
from types import SimpleNamespace

import pytest

ROOT = Path(__file__).resolve().parents[2]


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    return module


@pytest.mark.parametrize('path', ['release-auth.py','dev/release_fixture_checks.py','dev/test_runner.py','.github/workflows/native-topology.yml','ha-ops/tests/test_release_orchestrator.py','ha-ops/tests/test_github_release.py','requirements-dev.txt','conftest.py','ha-ops/tests/conftest.py','pytest.ini','.pytest.ini','tox.ini','pyproject.toml','setup.cfg','dev/check_env.py'])
def test_affected_inputs(path):
    assert load('selector','dev/release_fixture_checks.py').affected(path)


def test_real_git_multicommit_missing_base_and_deletion(tmp_path, monkeypatch):
    gate=load('selector','dev/release_fixture_checks.py'); monkeypatch.setattr(gate,'ROOT',tmp_path)
    monkeypatch.setenv('GITHUB_EVENT_NAME','pull_request')
    def git(*args):return subprocess.check_output(['git',*args],cwd=tmp_path,text=True).strip()
    git('init','-b','main');git('config','user.email','fixture@example.invalid');git('config','user.name','Fixture')
    (tmp_path/'ordinary.txt').write_text('one');git('add','.');git('commit','-m','base');base=git('rev-parse','HEAD')
    (tmp_path/'conftest.py').write_text('# shared fixture');git('add','.');git('commit','-m','affected earlier commit')
    (tmp_path/'ordinary.txt').write_text('two');git('add','.');git('commit','-m','ordinary final commit')
    assert gate.selection(base)==gate.MODULE
    assert gate.selection('')==gate.MODULE and gate.selection('0'*40)==gate.MODULE
    assert gate.selection('a'*40)==gate.MODULE
    before=git('rev-parse','HEAD');(tmp_path/'conftest.py').unlink();git('add','-u');git('commit','-m','delete affected')
    assert gate.selection(before)==gate.MODULE
    before=git('rev-parse','HEAD');(tmp_path/'ordinary.txt').write_text('three');git('add','.');git('commit','-m','ordinary')
    assert gate.selection(before)==gate.SMOKE


def test_fixed_full_argv_no_override_and_nonzero_propagation(monkeypatch, tmp_path):
    gate=load('selector','dev/release_fixture_checks.py');calls=[]
    monkeypatch.setattr(gate,'selection',lambda base:gate.MODULE)
    monkeypatch.setattr(sys,'argv',['selector','--base','a'*40])
    monkeypatch.delenv('PYTEST_ADDOPTS',raising=False);monkeypatch.delenv('PYTEST_PLUGINS',raising=False)
    def run(args,**kwargs):calls.append(args);return SimpleNamespace(returncode=7 if 'dev/test_runner.py' in args else 0)
    monkeypatch.setattr(gate.subprocess,'run',run)
    assert gate.main()==7
    assert calls[-1][calls[-1].index('-c')+1].endswith('/pytest.ini')
    assert all(target in calls[-1] for target in gate.RELEASE_TESTS)
    assert all('::' not in arg for arg in calls[-1])
    monkeypatch.setenv('PYTEST_ADDOPTS','-k happy')
    with pytest.raises(SystemExit) as error:gate.main()
    assert error.value.code==2 and len(calls)==3


def test_metadata_exclusion_requires_actual_policy(monkeypatch):
    gate=load('selector','dev/release_fixture_checks.py');monkeypatch.setenv('GITHUB_EVENT_NAME','push');monkeypatch.setenv('GITHUB_REF','refs/heads/main')
    monkeypatch.setattr(gate,'git',lambda *args:'a'*40)
    monkeypatch.setattr(gate.subprocess,'run',lambda *args,**kwargs:SimpleNamespace(returncode=1))
    assert gate.selection('')==gate.MODULE
    monkeypatch.setattr(gate.subprocess,'run',lambda *args,**kwargs:SimpleNamespace(returncode=0))
    assert gate.selection('')==gate.SMOKE
    monkeypatch.setenv('GITHUB_REF','refs/tags/1.2.3')
    assert gate.selection('')==gate.MODULE


@pytest.mark.parametrize('reverse',[False,True])
@pytest.mark.parametrize('condition',['green','missing','pending'])
def test_run_and_job_identity_independent_of_order(monkeypatch,reverse,condition):
    ci=load('matrix_ci','release-ci.py');sha='a'*40;ref='refs/heads/main'
    run=dict(id=12,run_number=4,run_attempt=1,path=ci.NATIVE,event='push',head_sha=sha,head_branch='main',display_title='HA Ops CI | '+ref,status='completed',conclusion='success',html_url='https://github.com/'+ci.REPO+'/actions/runs/12',repository={'full_name':ci.REPO},head_repository={'full_name':ci.REPO})
    runs=[dict(run),dict(run,id=13,head_sha='b'*40)]
    jobs=[dict(id=n,run_id=12,run_attempt=1,head_sha=sha,head_branch='main',name=name,status='completed',conclusion='success') for n,name in enumerate(('topology','wrapper-contract','unrelated'),1)]
    if condition=='missing':jobs=[job for job in jobs if job['name']!='wrapper-contract']
    if condition=='pending':next(job for job in jobs if job['name']=='wrapper-contract').update(status='queued',conclusion=None)
    if reverse:runs.reverse();jobs.reverse()
    monkeypatch.setattr(ci,'source_profile',lambda *args:{'name':'combined-v1','digest':'d'*64,'workflows':[ci.NATIVE]})
    def api(path,*args):return {'total_count':len(jobs),'jobs':jobs} if '/jobs?' in path else dict(run)
    monkeypatch.setattr(ci,'api',api)
    assert ci.strict_status(ref,sha,runs)['status']==('green' if condition=='green' else 'pending')


def test_exact_git_blob_refuses_helper_only_smoke_replacement(tmp_path):
    ci=load('blob_ci','release-ci.py')
    def git(*args):return subprocess.check_output(['git',*args],cwd=tmp_path,text=True,stderr=subprocess.PIPE).strip()
    git('init','-b','main');git('config','user.email','fixture@example.invalid');git('config','user.name','Fixture')
    for path,text in ((ci.NATIVE,ci.COMBINED_NATIVE),(ci.MANUAL,ci.MANUAL_RELEASE),('dev/release_fixture_checks.py',(ROOT/'dev/release_fixture_checks.py').read_text())):
        target=tmp_path/path;target.parent.mkdir(parents=True,exist_ok=True);target.write_text(text)
    git('add','.');git('commit','-m','qualified')
    assert ci.source_profile(git('rev-parse','HEAD'),git)['name']=='combined-v1'
    (tmp_path/'dev/release_fixture_checks.py').write_text('print("smoke only")\n')
    git('add','.');git('commit','-m','helper only downgrade')
    with pytest.raises(ValueError,match='selector'):ci.source_profile(git('rev-parse','HEAD'),git)


def test_pr_triggers_cover_every_supported_shared_input():
    import fnmatch
    import yaml
    workflow=yaml.safe_load((ROOT/'.github/workflows/native-topology.yml').read_text())
    patterns=workflow[True]['pull_request']['paths']
    gate=load('coverage_selector','dev/release_fixture_checks.py')
    for path in ('conftest.py','ha-ops/tests/conftest.py','pytest.ini','.pytest.ini','tox.ini','pyproject.toml','setup.cfg','dev/check_env.py','dev/release_fixture_checks.py','requirements-dev.txt'):
        assert gate.affected(path)
        assert any(fnmatch.fnmatch(path,pattern) for pattern in patterns),path


def test_real_metadata_full_product_neutralizes_repository_addopts(tmp_path, monkeypatch):
    import shutil
    gate=load('metadata_selector','dev/release_fixture_checks.py');monkeypatch.setattr(gate,'ROOT',tmp_path)
    def git(*args):return subprocess.check_output(['git',*args],cwd=tmp_path,text=True,stderr=subprocess.PIPE).strip()
    git('init','-b','main');git('config','user.email','fixture@example.invalid');git('config','user.name','Fixture')
    shutil.copy2(ROOT/'release-policy.py',tmp_path/'release-policy.py')
    tests=tmp_path/'ha-ops/tests';tests.mkdir(parents=True)
    config=tmp_path/'ha-ops/config.yaml';changelog=tmp_path/'ha-ops/CHANGELOG.md'
    config.write_text('version: "1.0.0"\n');old='# Changelog\n\n## 1.0.0\n\n- Prior notes.\n';changelog.write_text(old)
    (tests/'test_release_orchestrator.py').write_text('def test_input_schema_aggregates_errors(): pass\ndef test_recovery_must_run(): assert False\n')
    git('add','.');git('commit','-m','Initial');base=git('rev-parse','HEAD')
    (tmp_path/'pytest.ini').write_text('[pytest]\naddopts = -k test_input_schema_aggregates_errors\n')
    git('add','.');git('commit','-m','Earlier config trimming change')
    config.write_text('version: "1.0.1"\n');changelog.write_text('# Changelog\n\n## 1.0.1\n\n- Compatible fixture change.\n\n'+old.split('\n\n',1)[1])
    git('add','.');git('commit','-m','Compatible fixture change','-m','Release-Type: patch\nRelease-Impact: Compatible fixture review')
    monkeypatch.setenv('GITHUB_EVENT_NAME','push');monkeypatch.setenv('GITHUB_REF','refs/heads/main')
    assert gate.selection(base)==gate.SMOKE  # The exact real metadata policy passed.
    monkeypatch.setattr(sys,'argv',['selector','--full-product'])
    monkeypatch.delenv('PYTEST_ADDOPTS',raising=False);monkeypatch.delenv('PYTEST_PLUGINS',raising=False)
    original=subprocess.run;collected=[]
    def run(args,**kwargs):
        if 'dev/check_env.py' in args:return SimpleNamespace(returncode=0)
        assert args[-1]=='ha-ops/tests' and args.count('ha-ops/tests')==1
        safe_config=args[args.index('-c')+1]
        assert Path(safe_config).read_text()=='[pytest]\n'
        result=original([sys.executable,'-m','pytest','--collect-only','-q','-c',safe_config,'ha-ops/tests'],**{**kwargs,'text':True,'capture_output':True})
        collected.append(result.stdout)
        assert result.returncode==0 and '2 tests collected' in result.stdout,result.stdout+result.stderr
        return result
    monkeypatch.setattr(gate.subprocess,'run',run)
    assert gate.main()==0 and len(collected)==1
