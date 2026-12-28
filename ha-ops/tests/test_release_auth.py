import importlib.util
import json
import os
from pathlib import Path
import subprocess
from unittest.mock import patch

import pytest

ROOT = Path(__file__).resolve().parents[2]


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), ROOT / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.fixture
def auth(tmp_path, monkeypatch):
    monkeypatch.setenv('HOME', str(tmp_path))
    monkeypatch.setenv('GITHUB_TOKEN', '')
    path = tmp_path / '.codex/tokens/ha-ops-github-token'
    path.parent.mkdir(parents=True)
    return load('release-auth'), path


def test_priority_optional_and_file_fallback(auth, monkeypatch):
    module, path = auth
    assert module.token() is None
    path.write_text('fixture_file-token\r\n'); path.chmod(0o600)
    monkeypatch.setenv('GITHUB_TOKEN', 'github_pat_fixture.123')
    with patch.object(module.os, 'open', side_effect=AssertionError('file must not be read')):
        assert module.token() == 'github_pat_fixture.123'
    monkeypatch.setenv('GITHUB_TOKEN', '')
    assert module.token() == 'fixture_file-token'
    assert os.environ['GITHUB_TOKEN'] == 'fixture_file-token'
    monkeypatch.setenv('GITHUB_TOKEN', 'GITHUB_TOKEN=marker-private')
    with pytest.raises(ValueError) as error: module.token()
    assert 'marker-private' not in str(error.value)


@pytest.mark.parametrize('bad', ['', 'GITHUB_TOKEN=marker-private', 'export marker-private', 'marker-private\nsecond', ' marker-private', 'marker-private\t', 'marker-private\n\n', 'x'*4097, 'é'])
def test_invalid_file_is_safe_error(auth, bad):
    module, path = auth
    path.write_text(bad); path.chmod(0o600)
    with pytest.raises(ValueError) as error: module.token()
    assert 'marker-private' not in str(error.value)


@pytest.mark.parametrize('kind', ['mode', 'symlink', 'fifo', 'directory', 'owner'])
def test_unsafe_file_refused_without_blocking(auth, kind):
    module, path = auth
    if kind == 'symlink':
        target = path.parent / 'target'; target.write_text('marker-private'); target.chmod(0o600); path.symlink_to(target)
    elif kind == 'fifo': os.mkfifo(path, 0o600)
    elif kind == 'directory': path.mkdir()
    else:
        path.write_text('marker-private'); path.chmod(0o644 if kind == 'mode' else 0o600)
    with patch.object(module.os, 'getuid', return_value=-1 if kind == 'owner' else os.getuid()):
        with pytest.raises(ValueError): module.token()


def test_direct_consumers_and_public_no_read(auth, monkeypatch):
    module, path = auth
    path.write_text('fixture-direct-token'); path.chmod(0o600)
    class Response:
        def __enter__(self): return self
        def __exit__(self, *args): pass
        def read(self, *args): return b'{}'
    for name in ('release-ci', 'release-github'):
        consumer = load(name)
        captured = []
        with patch.object(consumer, 'urlopen', side_effect=lambda request, **kw: captured.append(request) or Response()):
            if name == 'release-ci': consumer.api('/fixture')
            else: consumer.request('/fixture')
        assert captured[0].get_header('Authorization') == 'Bearer fixture-direct-token'
    github = load('release-github')
    with patch.object(github, 'release_token', side_effect=AssertionError('no public secret read')), patch.object(github, 'urlopen', return_value=Response()) as http:
        github.request('/fixture', public=True)
        assert http.call_args.args[0].get_header('Authorization') is None
    runner = load('release-orchestrator')
    with patch.object(runner.publication, 'release_token', side_effect=AssertionError('no offline secret read')), patch.object(runner, 'observe', return_value={}):
        assert runner.main(['status']) == 0
        assert runner.main(['inspect']) == 0
        bad = path.parent / 'invalid-intent.json'; bad.write_text('{}')
        assert runner.main(['run', '--intent', str(bad)]) == 3
        assert runner.main(['rebind', '--intent', str(bad), '--from-digest', 'bad']) == 3


def test_entrypoints_invalid_config_before_effects(auth):
    module, path = auth
    env = dict(os.environ, GITHUB_TOKEN='GITHUB_TOKEN=marker-private')
    for args in (['./publish-release', 'branch'], ['./release', 'metadata-only', '--kind', 'patch']):
        result = subprocess.run(args, cwd=ROOT, env=env, text=True, capture_output=True,
                                input='Compatible maintenance\n- Retain the release authentication boundary.\n.\nN\n')
        assert result.returncode != 0
        assert 'marker-private' not in result.stdout + result.stderr
        assert 'invalid release token' in result.stdout + result.stderr
    result = subprocess.run(['./release', 'metadata-only', '--unknown'], cwd=ROOT, env=env, text=True, capture_output=True)
    assert result.returncode != 0 and 'invalid release token' not in result.stderr
    for args in (['./release', '--help'], ['./publish-release', '--help'], ['./release-runner', '--help']):
        assert subprocess.run(args, cwd=ROOT, env=env, capture_output=True).returncode == 0


def test_loader_cli_help_and_unknown_arguments_do_not_load_secret(auth):
    env = dict(os.environ, GITHUB_TOKEN='GITHUB_TOKEN=marker-private')
    for argument, expected in (('--help', 0), ('--unknown', 2)):
        result = subprocess.run(['/usr/bin/python3', '-B', str(ROOT / 'release-auth.py'), argument],
                                cwd=ROOT, env=env, text=True, capture_output=True)
        assert result.returncode == expected
        assert 'marker-private' not in result.stdout + result.stderr
        assert 'invalid release token' not in result.stdout + result.stderr
