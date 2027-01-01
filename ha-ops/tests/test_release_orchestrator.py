"""Real Git release orchestration with explicit child-command/API boundaries."""
import importlib.util
import json
import math
import re
import stat
import os
from pathlib import Path
import shutil
import subprocess
import sys

import pytest

ROOT = Path(__file__).resolve().parents[2]

@pytest.fixture(autouse=True)
def isolated_release_credentials(tmp_path, monkeypatch):
    monkeypatch.setenv('HOME', str(tmp_path / 'isolated-home'))
    monkeypatch.setenv('GITHUB_TOKEN', '')



def load_runner():
    spec = importlib.util.spec_from_file_location('release_orchestrator', ROOT / 'release-orchestrator.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def git(root, *args, check=True):
    result = subprocess.run(['git', '-C', str(root), *args], text=True, capture_output=True, timeout=20)
    if check and result.returncode:
        raise AssertionError(result.stderr)
    return result.stdout.strip()


def test_input_schema_aggregates_errors():
    module = load_runner()
    with pytest.raises(module.Blocked) as error:
        module.validate_intent({'tests_passed': True, 'kind': 'invalid'})
    assert 'unknown field: tests_passed' in str(error.value)
    assert 'missing field: impact' in str(error.value)
    assert 'implementation_sha must' in str(error.value)


def test_checkout_restoration(tmp_path):
    root = tmp_path / 'checkout'
    root.mkdir()
    git(root, 'init', '-b', 'main')
    git(root, 'config', 'user.name', 'Fixture')
    git(root, 'config', 'user.email', 'fixture@example.invalid')
    (root / 'ha-ops').mkdir()
    (root / 'ha-ops/config.yaml').write_text('version: "0.1.0"\n')
    (root / 'ha-ops/CHANGELOG.md').write_text('# Changelog\n\n## 0.1.0\n\n- Prior notes.\n')
    git(root, 'add', '.')
    git(root, 'commit', '-m', 'Initial')
    (root / 'ha-ops/config.yaml').write_text('version: "0.1.1"\n')
    (root / 'ha-ops/CHANGELOG.md').write_text('# Changelog\n\n## 0.1.1\n\n- Correct annotation checkout.\n\n## 0.1.0\n\n- Prior notes.\n')
    git(root, 'add', '.')
    git(root, 'commit', '-m', 'Correct annotation checkout', '-m', 'Release-Type: patch\nRelease-Impact: Preserve release annotation')
    sha = git(root, 'rev-parse', 'HEAD')
    git(root, 'tag', '-a', '0.1.1', '-m', 'Release')
    obj = git(root, 'rev-parse', '0.1.1')
    remote = tmp_path / 'remote.git'
    git(root, 'clone', '--bare', str(root), str(remote))
    git(root, 'remote', 'add', 'origin', str(remote))
    git(root, 'fetch', '--force', 'origin', '+' + sha + ':refs/tags/0.1.1')
    command = [sys.executable, str(ROOT / 'release-policy.py'), 'check', 'HEAD^', 'HEAD', '--metadata-only']
    before = subprocess.run(command, cwd=root, text=True, capture_output=True)
    assert before.returncode and 'must be annotated' in before.stderr
    git(root, 'fetch', '--force', '--no-tags', 'origin', 'refs/tags/0.1.1:refs/tags/0.1.1')
    assert subprocess.run(command, cwd=root, capture_output=True).returncode == 0
    assert git(root, 'rev-parse', 'HEAD') == sha
    assert git(root, 'rev-parse', '0.1.1') == obj
    assert git(remote, 'rev-parse', '0.1.1') == obj


def qualification_command(publisher, args, options):
    """Recognize only the current production qualification argv and owned paths."""
    if args[:2] not in (['python3', 'dev/check_env.py'], ['python3', 'dev/test_runner.py']):
        return None
    journal = publisher.private / 'coordinator.json'
    if not journal.is_file(): return None
    identity = json.loads(journal.read_text()).get('intent_digest', '')
    if not re.fullmatch('[0-9a-f]{64}', identity): return None
    directory = publisher.private / ('qualify-' + identity[:16])
    if directory.is_symlink() or not directory.is_dir(): return None
    info = directory.stat()
    if info.st_uid != os.getuid() or info.st_gid != os.getgid() or stat.S_IMODE(info.st_mode) != 0o700:
        return None
    for group in ('node', 'native-files'):
        if args == ['python3', 'dev/check_env.py', '--group', group, '--tmp-root', str(directory)] and options == {}:
            return 'prerequisite-' + group
    if len(args) != 11: return None
    expected = ['python3', 'dev/test_runner.py', '--artifacts', str(publisher.private / ('qualification-evidence-' + identity[:16])),
                '--deadline', args[5], '--', '--basetemp=' + str(directory / 'pytest'),
                'ha-ops/tests/test_release_readiness.py',
                'ha-ops/tests/test_release_orchestrator.py::test_input_schema_aggregates_errors',
                'ha-ops/tests/test_release_orchestrator.py::test_checkout_restoration']
    try: budget = float(args[5])
    except (ValueError, TypeError): return None
    if (args != expected or not math.isfinite(budget) or not 0 < budget <= publisher.remaining() + 1
            or set(options) != {'env', 'transport', 'stream'} or options['transport'] is not True or options['stream'] is not True
            or options['env'] != dict(os.environ, TMPDIR=str(directory))):
        return None
    return 'qualification'


def hook_readiness_calls(control):
    path = Path(control['hook_log'])
    return [json.loads(line) for line in path.read_text().splitlines()] if path.exists() else []


def make_release_fixture(tmp_path, monkeypatch):
    module = load_runner()
    root = tmp_path / 'repository'
    root.mkdir()
    for name in ('release', 'release-interactive', 'release-runner', 'publish-release', 'release-orchestrator.py', 'release-metadata.py',
                 'release-publication.py', 'release-ci.py', 'release-policy.py', 'release-github.py', 'release-recovery.py', 'release-auth.py',
                 'requirements-dev.txt', 'AGENTS.md', 'README.md', 'repository.yaml', '.gitignore'):
        shutil.copy2(ROOT / name, root / name)
    for name in ('.githooks', '.github/workflows'):
        shutil.copytree(ROOT / name, root / name)
    shutil.copytree(ROOT / 'dev', root / 'dev', ignore=shutil.ignore_patterns('.local', '__pycache__'))
    (root / 'ha-ops/tests').mkdir(parents=True)
    for name in ('test_release_readiness.py', 'test_release_orchestrator.py'):
        shutil.copy2(ROOT / 'ha-ops/tests' / name, root / 'ha-ops/tests' / name)
    (root / 'ha-ops/CHANGELOG.md').write_text('# Changelog\n\n## 3.0.19\n\n- Deterministic prior release fixture.\n\n## 0.8.54\n\n- Avoid duplicate running log context lines in the historical readiness fixture.\n\n## 0.8.53\n\n- Prior historical fixture release.\n')
    (root / 'ha-ops/config.yaml').write_text('version: "3.0.19"\n')
    combined_native = (root / module.ci.NATIVE).read_text()
    (root / module.ci.NATIVE).write_text(module.ci.LEGACY_NATIVE)
    (root / '.github/workflows/local-virtualization.yml').write_text(module.ci.LEGACY_WRAPPER)
    git(root, 'init', '-b', 'main')
    git(root, 'config', 'user.name', 'Fixture')
    git(root, 'config', 'user.email', 'fixture@example.invalid')
    git(root, 'add', '.')
    git(root, 'commit', '-m', 'Previous release')
    prior = git(root, 'rev-parse', 'HEAD')
    git(root, 'tag', '-a', '3.0.19', '-m', 'Prior release')
    old_tag = git(root, 'rev-parse', '3.0.19')
    remote = tmp_path / 'remote.git'
    git(root, 'clone', '--bare', str(root), str(remote))
    git(root, 'remote', 'add', 'origin', str(remote))
    (root / module.ci.NATIVE).write_text(combined_native)
    (root / '.github/workflows/local-virtualization.yml').unlink()
    (root / 'implementation.txt').write_text('Reviewed behavior\n')
    git(root, 'add', '.')
    git(root, 'commit', '-m', 'Implement reviewed release behavior')
    sha = git(root, 'rev-parse', 'HEAD')
    tree = git(root, 'rev-parse', 'HEAD^{tree}')
    evidence = root / '.codex-audit/runs/fixture/state.json'
    evidence.parent.mkdir(parents=True)
    audit = {'schema': 3, 'run': 'fixture', 'repo': str(root), 'report_contract': 3, 'audit_profile': 'full',
        'round': 0, 'commit_snapshot': {'head': sha, 'status': []}, 'events': [{'type': 'committed', 'commit': sha}],
        'status': 'committed', 'phase': 'committed', 'commit': sha,
        'reviewed_tree': tree, 'active_roles': {}, 'open_in_scope': [], 'task_paths': ['implementation.txt'],
        'round_reports': {role: {'checks': ['independent reviewed proof'], 'findings': [], 'proposed_tests': []}
                          for role in ('tester-contract', 'tester-failure', 'tester-integration')}}
    audit['test_results'] = [{'role': role, 'round': 0, 'report': report} for role, report in audit['round_reports'].items()]
    evidence.write_text(json.dumps(audit))
    intent = {'schema': 1, 'kind': 'patch', 'impact': 'Compatible release workflow repair',
              'notes': '- Complete reviewed release delivery without duplicate publication.', 'implementation_sha': sha,
              'review': '.codex-audit/runs/fixture/state.json', 'scope': ['implementation.txt'],
              'context': 'Disposable real Git release proof', 'owned_branches': []}
    intent_path = tmp_path / 'intent.json'
    intent_path.write_text(json.dumps(intent))
    monkeypatch.chdir(root)
    monkeypatch.setattr(module.publication, 'ORIGIN', str(remote))
    monkeypatch.setenv('GITHUB_TOKEN', 'fixture-only-not-a-credential')
    monkeypatch.setenv('HA_OPS_PUBLISH_CONTEXT', str(root))
    git(root, 'config', 'core.hooksPath', '.githooks')
    # Hook helper observation boundary; native Git transport and real policy stay real.
    binary = tmp_path / 'bin'
    binary.mkdir()
    wrapper = binary / 'python3'
    hook_config, hook_log = binary / 'readiness.json', binary / 'readiness.jsonl'
    hook_config.write_text(json.dumps({'real': False, 'exit': 0}))
    # The existing hook CI observation remains controlled; only the exact
    # readiness argv below is added to the repeated-child boundary.
    wrapper.write_text('#!' + sys.executable + '\n' + '''import json, os, subprocess, sys
from pathlib import Path
args = sys.argv[1:]
if args and Path(args[0]).name == 'release-ci.py':
    sys.exit(0)
if args == ['-m', 'pytest', '-q', READINESS]:
    settings = json.loads(Path(CONFIG).read_text())
    code = subprocess.call([sys.executable, *args]) if settings['real'] else settings['exit']
    with open(LOG, 'a') as log:
        log.write(json.dumps({'argv': args, 'real': settings['real'], 'returncode': code}) + '\\n')
    sys.exit(code)
os.execv(sys.executable, [sys.executable, *args])
'''.replace('READINESS', repr(str(root / 'ha-ops/tests/test_release_readiness.py')))
        .replace('CONFIG', repr(str(hook_config))).replace('LOG', repr(str(hook_log))))
    wrapper.chmod(0o755)
    monkeypatch.setenv('PATH', str(binary) + os.pathsep + os.environ['PATH'])
    control = {'pending': False, 'failed': False, 'lost_push': False, 'pushes': [], 'requests': [],
               'real_children': False, 'child_results': {}, 'child_commands': [], 'hook_log': str(hook_log), 'ci_runs': {}}
    def runs(candidate, remaining=lambda: 15):
        refs = ['refs/heads/main']
        if candidate == prior: refs += ['refs/tags/3.0.19']
        for line in git(root, 'tag', '--points-at', candidate).splitlines():
            if line: refs.append('refs/tags/' + line)
        result = []
        for ref_number, ref in enumerate(sorted(set(refs))):
            for number, path in enumerate(module.ci.source_profile(candidate)['workflows'], 1):
                pending = control['pending'] and candidate == sha or control.get('pending_predecessor') and ref == 'refs/tags/3.0.19'
                failed = control['failed'] and ref == 'refs/tags/3.0.19'
                result.append(dict(event='push', head_branch=ref.split('/', 2)[2], head_sha=candidate,
                    display_title='HA Ops CI | ' + ref, path=path, id=int(candidate[:6], 16) * 100 + ref_number * 10 + number,
                    repository={'full_name': module.github.REPO}, head_repository={'full_name': module.github.REPO},
                    run_number=number, run_attempt=2 if pending else 1, status='in_progress' if pending else 'completed',
                    conclusion=None if pending else 'failure' if failed else 'success', html_url='https://github.com/example/repo/actions/runs/' + str(number)))
        return result
    monkeypatch.setattr(module.ci, 'push_runs', runs)
    def jobs(run, candidate, ref, remaining=lambda: 15):
        control['ci_runs'][run['id']] = dict(run)
        rows = [dict(id=run['id'] * 10 + number, run_id=run['id'], run_attempt=run['run_attempt'],
                     head_sha=candidate, head_branch=ref.split('/', 2)[2], name=name,
                     status=run['status'], conclusion=run['conclusion'])
                for number, name in enumerate(('topology', 'wrapper-contract', 'publish'), 1)]
        if not ref.startswith('refs/tags/'):
            rows[-1].update(status='completed', conclusion='skipped')
        return rows
    monkeypatch.setattr(module.ci, 'attempt_jobs', jobs)
    def ci_api(path, remaining=lambda: 15):
        assert re.fullmatch(r'/actions/runs/[0-9]+', path)
        return dict(control['ci_runs'][int(path.rsplit('/', 1)[1])])
    monkeypatch.setattr(module.ci, 'api', ci_api)
    def api(path, payload=None, **kwargs):
        control['requests'].append((path, payload))
        assert payload is None, 'Runner must never create a Release'
        if path == '': return {'full_name': module.github.REPO, 'permissions': {'push': True}}
        if path.startswith('/releases?'): return []
        tags = git(remote, 'tag', '--list').splitlines()
        tag = path.rsplit('/', 1)[-1] if path.startswith('/releases/tags/') else sorted(tags, key=lambda x: tuple(map(int, x.split('.'))))[-1]
        if tag == '3.0.19': return None
        target = git(remote, 'rev-parse', tag + '^{}')
        return dict(id=20, tag_name=tag, target_commitish='main', draft=False, prerelease=False, published_at='2026-01-01T00:00:00Z',
                    html_url='https://github.com/' + module.github.REPO + '/releases/tag/' + tag,
                    body=module.github.notes_for(tag, target))
    monkeypatch.setattr(module.github, 'request', api)
    original = module.publication.Publication.command
    def command(self, args, **kwargs):
        kind = qualification_command(self, args, kwargs)
        if kind:
            record = {'kind': kind, 'argv': args[:], 'real': control['real_children']}
            control['child_commands'].append(record)
            if control['real_children']:
                value = original(self, args, **kwargs)
                record['returncode'] = value if kwargs.get('transport') else 0
                return value
            code = control['child_results'].get(kind, 0)
            assert type(code) is int and 0 <= code <= 255
            record['returncode'] = code
            if kwargs.get('transport'): return code
            if code: raise module.Blocked('controlled prerequisite exited ' + str(code))
            return ''
        if args[:2] == ['python3', 'release-ci.py']:

            ref, candidate = args[2:4]
            ref = ref if ref.startswith('refs/') else 'refs/heads/' + ref
            state = module.ci.strict_status(ref, candidate, runs(candidate))
            if '--status-file' in args:
                Path(args[args.index('--status-file') + 1]).write_text(json.dumps(state))
                return 0 if state['status'] == 'green' else 1
            if state['status'] != 'green': raise module.Blocked('unverified fixture CI')
            return ''
        if args[:2] == ['python3', 'release-github.py']:
            return 0
        if args[:2] == ['git', 'push']:
            control['pushes'].append(args[:])
            hook_config.write_text(json.dumps({'real': control['real_children'], 'exit': control.get('readiness_exit', 0)}))
            result = original(self, args, **kwargs)
            if control['lost_push']:
                control['lost_push'] = False
                return 1
            return result
        return original(self, args, **kwargs)
    monkeypatch.setattr(module.publication.Publication, 'command', command)
    fixture = module, root, remote, intent, intent_path, prior, old_tag, control
    hosted_api(fixture, monkeypatch)
    return fixture


@pytest.fixture
def release_fixture(tmp_path, monkeypatch, request):
    fixture = make_release_fixture(tmp_path, monkeypatch)
    try:
        yield fixture
    finally:
        control = fixture[-1]
        (tmp_path / 'command-summary.json').write_text(json.dumps({
            'nodeid': request.node.nodeid, 'qualification': control['child_commands'],
            'hook_readiness': hook_readiness_calls(control)}, indent=2))


def test_real_git_complete_release_and_repeat_no_effect(release_fixture, monkeypatch):
    # Only this actual-child control needs the already-qualified dependency site.
    monkeypatch.setenv('PYTHONPATH', str(Path(pytest.__file__).resolve().parents[1]) + os.pathsep + os.environ.get('PYTHONPATH', ''))
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    control['real_children'] = True
    receipt = module.Runner(90, .01).run(path)
    assert receipt['complete'] and receipt['blockers'] == []
    assert receipt['version'] == '3.0.20' and receipt['release']['latest']
    assert receipt['metadata-publication_ci']['profile'] == 'complete'
    assert git(remote, 'rev-parse', 'refs/heads/main') == receipt['metadata_sha']
    assert git(remote, 'rev-parse', '3.0.20^{}') == receipt['metadata_sha']
    assert git(remote, 'rev-parse', '3.0.19') == old_tag
    assert len(control['pushes']) == 3
    assert module.Runner(30, .01).run(path) == receipt
    assert len(control['pushes']) == 3
    assert all(payload is None for _, payload in control['requests'])
    assert [(row['kind'], row['real'], row['returncode']) for row in control['child_commands']] == [
        ('prerequisite-node', True, 0), ('prerequisite-native-files', True, 0), ('qualification', True, 0)]
    assert len(hook_readiness_calls(control)) == 3
    assert all(row['real'] is True and row['returncode'] == 0 for row in hook_readiness_calls(control))
    assert len(list((root / '.git/ha-ops-publication').glob('qualification-evidence-*/run-*/manifest.json'))) == 1


def test_real_git_failed_predecessor_successor_and_lost_push(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    control.update(failed=True, lost_push=True)
    intent['failed_predecessor'] = '3.0.19'
    path.write_text(json.dumps(intent))
    p = module.publication.Publication(90, .01)
    p.state = dict(schema=1, root=p.root, gitdir=str(p.gitdir), origin=str(remote), phase='tag', ref='refs/tags/3.0.19',
                   sha=prior, old=prior, tag_object=old_tag, ci={'status': 'failed'})
    p.save('waiting')
    original = p.path.read_bytes()
    receipt = module.Runner(90, .01).run(path)
    assert receipt['complete'] and receipt['version'] == '3.0.20'
    archive = json.loads((p.private / receipt['predecessor']['file']).read_text())
    import base64
    assert base64.b64decode(archive['checkpoint']) == original
    assert git(remote, 'rev-parse', '3.0.19') == old_tag
    assert len(control['pushes']) == 3


def test_real_git_pending_rerun_cannot_advance_metadata(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    control['pending'] = True
    with pytest.raises(module.Pending): module.Runner(90, .01).run(path)
    assert git(root, 'rev-parse', 'HEAD') == intent['implementation_sha']
    assert git(root, 'tag', '--list', '3.0.20') == ''
    assert len(control['pushes']) == 1
    control['pending'] = False
    assert module.Runner(90, .01).run(path)['complete']
    assert len(control['pushes']) == 3


@pytest.mark.parametrize('bad', ['review-tree', 'review-commit', 'review-open', 'review-active', 'review-report',
                                 'dirty', 'hidden', 'branch', 'origin', 'push-origin', 'sha'])
def test_admission_refuses_changed_or_unreviewed_candidate_before_publication(release_fixture, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    evidence = root / intent['review']
    review = json.loads(evidence.read_text())
    if bad == 'review-tree': review['reviewed_tree'] = 'a' * 40
    if bad == 'review-commit': review['commit'] = prior
    if bad == 'review-open': review['open_in_scope'] = ['unresolved']
    if bad == 'review-active': review['active_roles'] = {'tester-contract': 'active'}
    if bad == 'review-report': del review['round_reports']['tester-failure']
    evidence.write_text(json.dumps(review))
    if bad == 'dirty': (root / 'implementation.txt').write_text('unreviewed')
    if bad == 'hidden': git(root, 'update-index', '--assume-unchanged', '--', 'implementation.txt')
    if bad == 'branch': git(root, 'checkout', '-b', 'unpublished')
    if bad == 'origin': git(root, 'remote', 'set-url', 'origin', str(root / 'foreign.git'))
    if bad == 'push-origin': git(root, 'remote', 'set-url', '--push', 'origin', str(root / 'foreign.git'))
    if bad == 'sha': intent['implementation_sha'] = prior; path.write_text(json.dumps(intent))
    with pytest.raises(module.Blocked): module.Runner(30, .01).run(path)
    assert control['pushes'] == []
    assert git(remote, 'rev-parse', 'main') == prior


def seed_failed_checkpoint(fixture):
    module, root, remote, intent, path, prior, old_tag, control = fixture
    control['failed'] = True
    intent['failed_predecessor'] = '3.0.19'
    path.write_text(json.dumps(intent))
    p = module.publication.Publication(90, .01)
    p.state = dict(schema=1, root=p.root, gitdir=str(p.gitdir), origin=str(remote), phase='tag', ref='refs/tags/3.0.19',
                   sha=prior, old=prior, tag_object=old_tag, ci={'status': 'failed'})
    p.save('waiting')
    return p, p.path.read_bytes()


@pytest.mark.parametrize('bad', ['pending', 'changed-tag', 'unknown', 'read-only', 'draft-page-two',
                                 'pagination-limit', 'api-unavailable', 'rerun-before-activation'])
def test_failed_predecessor_refuses_unverified_absence_or_attempts(release_fixture, monkeypatch, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    if bad == 'pending': control['pending_predecessor'] = True
    if bad == 'changed-tag': git(remote, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'tag', '-f', '-a', '3.0.19', prior, '-m', 'Moved fixture annotation')
    if bad == 'unknown': p.save('unknown'); before = p.path.read_bytes()
    if bad == 'no-auth': monkeypatch.delenv('GITHUB_TOKEN')
    original = module.github.request
    def api(api_path, payload=None, **kwargs):
        if bad == 'read-only' and api_path == '': return {'full_name': module.github.REPO, 'permissions': {'push': False}}
        if bad == 'rerun-before-activation' and api_path.startswith('/actions/runs?'):
            control['pending_predecessor'] = True
        if api_path.startswith('/releases?'):
            if bad == 'api-unavailable': raise ValueError('API unavailable')
            if bad == 'draft-page-two':
                return [{'tag_name': 'unrelated'}] * 100 if api_path.endswith('=1') else [{'tag_name': '3.0.19', 'draft': True}]
            if bad == 'pagination-limit': return [{'tag_name': 'unrelated'}] * 100
            if bad == 'rerun-before-activation': control['pending_predecessor'] = True
        return original(api_path, payload, **kwargs)
    monkeypatch.setattr(module.github, 'request', api)
    with pytest.raises((module.Blocked, ValueError)):
        if bad in ('read-only', 'draft-page-two', 'pagination-limit', 'api-unavailable'):
            module.github.release_absence('3.0.19', p.remaining)
        else:
            module.Runner(30, .01).run(path)
    assert p.path.read_bytes() == before
    assert not list(p.private.glob('predecessor-*.json'))
    assert len(control['pushes']) == (1 if bad == 'rerun-before-activation' else 0)


@pytest.mark.parametrize('boundary', ['archive', 'activation', 'metadata-files', 'metadata-commit', 'tag-created',
                                      'implementation-push', 'metadata-push', 'tag-push', 'receipt'])
def test_real_git_interruption_reconciles_without_duplicate_effects(release_fixture, monkeypatch, boundary):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    if boundary in ('archive', 'activation'): seed_failed_checkpoint(release_fixture)
    fired = []
    original_command = module.publication.Publication.command
    original_write = module.publication.durable_json
    original_prepare = module.metadata.prepare
    def stop():
        fired.append(True)
        raise OSError('Synthetic interruption after issued effect')
    def command(self, args, **kwargs):
        result = original_command(self, args, **kwargs)
        if fired: return result
        if boundary == 'metadata-commit' and args[:2] == ['git', 'commit']: stop()
        if boundary == 'tag-created' and args[:3] == ['git', 'tag', '-a']: stop()
        if args[:2] == ['git', 'push']:
            count = len(control['pushes'])
            if boundary == {1: 'implementation-push', 2: 'metadata-push', 3: 'tag-push'}.get(count): stop()
        return result
    def write(destination, value):
        original_write(destination, value)
        if fired: return
        if boundary == 'archive' and destination.name.startswith('predecessor-'): stop()
        if boundary == 'activation' and destination.name == 'checkpoint.json' and value.get('phase') == 'branch': stop()
        if boundary == 'receipt' and destination.name.startswith('receipt-'): stop()
    def prepare(*args, **kwargs):
        original_prepare(*args, **kwargs)
        if boundary == 'metadata-files' and not fired: stop()
    monkeypatch.setattr(module.publication.Publication, 'command', command)
    monkeypatch.setattr(module.publication, 'durable_json', write)
    monkeypatch.setattr(module.metadata, 'prepare', prepare)
    with pytest.raises(OSError): module.Runner(90, .01).run(path)
    assert fired
    assert module.Runner(90, .01).run(path)['complete']
    assert len(control['pushes']) == 3
    assert git(remote, 'rev-parse', '3.0.19') == old_tag
    assert git(root, 'rev-list', '--count', intent['implementation_sha'] + '..HEAD') == '1'


def test_status_and_inspect_are_offline_and_do_not_bootstrap_storage(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    private = root / '.git/ha-ops-publication'
    assert not private.exists()
    for action in ('status', 'inspect'):
        result = subprocess.run([str(root / 'release-runner'), action], cwd=root, text=True, capture_output=True, timeout=5)
        assert result.returncode == 0, result.stderr
        assert json.loads(result.stdout)['status'] == 'absent'
    assert not private.exists()
    assert not (root / '__pycache__').exists()
    assert control['requests'] == [] and control['pushes'] == []


def test_shared_lock_and_legacy_entrypoints_cannot_interleave(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    runner = module.Runner(30, .01)
    (runner.p.private / 'lock').touch(mode=0o600)
    script = 'import fcntl,sys; f=open(sys.argv[1],"w"); fcntl.flock(f,fcntl.LOCK_EX); print("locked",flush=True); sys.stdin.read()'
    process = subprocess.Popen([sys.executable, '-c', script, str(runner.p.private / 'lock')], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
    try:
        assert process.stdout.readline().strip() == 'locked'
        with pytest.raises(BlockingIOError): runner.run(path)
        for command in (['./publish-release', 'branch'], ['./release', 'metadata-only', '--kind', 'patch']):
            result = subprocess.run(command, cwd=root, text=True, input='Maintenance\n- Retain shared lock ownership.\n.\nN\n', capture_output=True, timeout=5)
            assert result.returncode != 0
        assert control['pushes'] == []
    finally:
        process.communicate('', timeout=5)


def test_ci_failure_peer_pending_never_qualifies_as_terminal_failure(monkeypatch):
    module = load_runner()
    monkeypatch.setattr(module.ci, 'source_profile', lambda *args: {'name': 'legacy-v1', 'workflows': sorted(module.ci.EXPECTED_WORKFLOWS)})
    runs = [dict(event='push', head_branch='main', head_sha='a'*40, display_title='HA Ops CI | refs/heads/main',
                 path=path, id=n, run_number=n, run_attempt=2, status='completed' if n == 1 else 'in_progress',
                 conclusion='failure' if n == 1 else None, html_url='https://github.com/example/repo/actions/runs/' + str(n))
            for n, path in enumerate(sorted(module.ci.EXPECTED_WORKFLOWS), 1)]
    state = module.ci.strict_status('refs/heads/main', 'a'*40, runs)
    assert state['status'] == 'pending'
    assert all(row['attempt'] == 2 and row['id'] for row in state['runs'])
    malformed = [dict(row, status='completed', conclusion=None) for row in runs]
    with pytest.raises(ValueError, match='definitive'):
        module.ci.strict_status('refs/heads/main', 'a'*40, malformed)


@pytest.mark.parametrize('bad', ['symlink', 'permissions', 'schema'])
def test_unsafe_private_journal_refuses_without_effects(release_fixture, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    runner = module.Runner(30, .01)
    outside = path.parent / 'untouched.json'
    outside.write_text('{"preserve": true}')
    if bad == 'symlink': runner.path.symlink_to(outside)
    else:
        runner.path.write_text('[]')
        runner.path.chmod(0o666 if bad == 'permissions' else 0o600)
    with pytest.raises(module.Blocked): runner.run(path)
    assert outside.read_text() == '{"preserve": true}'
    assert control['pushes'] == []
    assert git(remote, 'rev-parse', 'main') == prior


@pytest.mark.parametrize('change', ['head', 'intent', 'origin', 'rerun', 'remote-main'])
def test_fresh_guards_after_wait_block_changed_authority(release_fixture, monkeypatch, change):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    original = module.publication.Publication.command
    changed = []
    def command(self, args, **kwargs):
        result = original(self, args, **kwargs)
        if not changed and args[:2] == ['python3', 'release-ci.py'] and '--status-file' in args:
            changed.append(True)
            if change == 'head': git(root, 'reset', '--soft', prior)
            if change == 'intent':
                value = json.loads(path.read_text()); value['context'] = 'Changed during wait'; path.write_text(json.dumps(value))
            if change == 'origin': git(root, 'remote', 'set-url', 'origin', str(root / 'foreign.git'))
            if change == 'rerun': control['pending'] = True
            if change == 'remote-main': git(remote, 'update-ref', 'refs/heads/main', prior)
        return result
    monkeypatch.setattr(module.publication.Publication, 'command', command)
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    assert changed and len(control['pushes']) == 1
    assert git(root, 'tag', '--list', '3.0.20') == ''
    assert not list((root / '.git/ha-ops-publication').glob('receipt-*.json'))


@pytest.mark.parametrize('change', ['notes', 'intent', 'branch'])
def test_reviewed_late_metadata_changes_refuse_before_commit(release_fixture, monkeypatch, change):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    original = module.Runner.ci_state
    changed = []
    def observed(self, *args, **kwargs):
        value = original(self, *args, **kwargs)
        if self.state['phase'] == 'metadata-commit' and not changed:
            changed.append(True)
            if change == 'notes':
                target = root / 'ha-ops/CHANGELOG.md'
                target.write_text(target.read_text().replace(intent['notes'], '- Publish unrelated unreviewed content after the CI wait.'))
            if change == 'intent':
                value_intent = dict(intent, context='Changed after final observation'); path.write_text(json.dumps(value_intent))
            if change == 'branch':
                git(root, 'branch', 'late-authority-change', intent['implementation_sha'])
                git(root, 'symbolic-ref', 'HEAD', 'refs/heads/late-authority-change')
        return value
    monkeypatch.setattr(module.Runner, 'ci_state', observed)
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    assert changed and git(root, 'rev-parse', 'HEAD') == intent['implementation_sha']
    assert git(root, 'rev-parse', 'main') == intent['implementation_sha']
    assert len(control['pushes']) == 1


def test_reviewed_late_before_effect_intent_refuses_metadata_push(release_fixture, monkeypatch):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    original = module.Runner.ci_state
    changed = []
    def observed(self, *args, **kwargs):
        value = original(self, *args, **kwargs)
        if self.state['phase'] == 'metadata-publication' and callable(self.p.before_effect) and not changed:
            changed.append(True); path.write_text(json.dumps(dict(intent, context='Changed after last pre-push CI')))
        return value
    monkeypatch.setattr(module.Runner, 'ci_state', observed)
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    assert changed and git(remote, 'rev-parse', 'main') == intent['implementation_sha']
    assert len(control['pushes']) == 1


def test_reviewed_cleanup_origin_drift_preserves_foreign_branch(release_fixture, monkeypatch, tmp_path):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    ref = 'refs/heads/owned-task'
    git(root, 'branch', 'owned-task', prior); git(remote, 'update-ref', ref, prior)
    foreign = tmp_path / 'foreign.git'; git(root, 'clone', '--bare', str(root), str(foreign))
    intent['owned_branches'] = [dict(local_ref=ref, tip=prior, remote_ref=ref, remote_tip=prior, context='Owned by this fixture')]
    path.write_text(json.dumps(intent)); original = module.publication.Publication.remote; changed = []
    def observed(self, current_ref):
        value = original(self, current_ref)
        coordinator = self.private / 'coordinator.json'
        state = json.loads(coordinator.read_text()) if coordinator.exists() else {}
        if current_ref == ref and state.get('phase') == 'close' and not changed:
            changed.append(True); git(root, 'remote', 'set-url', 'origin', str(foreign))
        return value
    monkeypatch.setattr(module.publication.Publication, 'remote', observed)
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    assert changed and git(foreign, 'rev-parse', ref) == prior and git(remote, 'rev-parse', ref) == prior


def test_reviewed_final_remote_main_drift_refuses_receipt(release_fixture, monkeypatch):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    original = module.Runner.ci_state; changed = []
    def observed(self, *args, **kwargs):
        value = original(self, *args, **kwargs)
        if self.state['phase'] == 'close' and kwargs.get('complete') and not changed:
            changed.append(True); git(remote, 'update-ref', 'refs/heads/main', prior)
        return value
    monkeypatch.setattr(module.Runner, 'ci_state', observed)
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    assert changed and not list((root / '.git/ha-ops-publication').glob('receipt-*.json'))


@pytest.mark.parametrize('bad', ['missing', 'draft', 'body', 'latest', 'annotation'])
def test_real_git_conflicting_release_never_gets_complete_receipt(release_fixture, monkeypatch, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    original = module.github.request
    changed = []
    def api(api_path, payload=None, **kwargs):
        value = original(api_path, payload, **kwargs)
        if api_path.startswith('/releases/tags/'):
            if bad == 'missing': return None
            if bad == 'draft': value['draft'] = True
            if bad == 'body': value['body'] = 'Unreviewed release notes'
            if bad == 'annotation' and not changed:
                changed.append(True)
                git(remote, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'tag', '-f', '-a', value['tag_name'], value['target_commitish'], '-m', 'Different annotation')
        if bad == 'latest' and api_path == '/releases/latest': value['id'] += 1
        return value
    monkeypatch.setattr(module.github, 'request', api)
    # Annotation is rechecked at CLOSE as well as before Release readback.
    with pytest.raises((module.Blocked, ValueError)): module.Runner(90, .01).run(path)
    assert not list((root / '.git/ha-ops-publication').glob('receipt-*.json'))
    assert all(payload is None for _, payload in control['requests'])


def test_real_git_remote_reserved_patch_is_derived_by_shared_policy(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    git(remote, '-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'tag', '-a', '3.0.20', prior, '-m', 'Reserved')
    reserved = git(remote, 'rev-parse', '3.0.20')
    receipt = module.Runner(90, .01).run(path)
    assert receipt['version'] == '3.0.21'
    assert git(remote, 'rev-parse', '3.0.20') == reserved


@pytest.mark.parametrize('change', ['if', 'environment'])
def test_even_reviewed_workflow_cannot_skip_complete_profile(release_fixture, change):
    import yaml
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    target = root / '.github/workflows/native-topology.yml'
    value = yaml.safe_load(target.read_text())
    if change == 'if': value['jobs']['topology']['steps'][-1]['if'] = 'false'
    else: value['env'] = {'PYTEST_ADDOPTS': '-k no_tests'}
    target.write_text(yaml.safe_dump(value))
    git(root, 'add', '.')
    git(root, 'commit', '-m', 'Reviewed but unqualified workflow contract')
    intent['implementation_sha'] = git(root, 'rev-parse', 'HEAD')
    evidence = root / intent['review']
    review = json.loads(evidence.read_text())
    review.update(commit=intent['implementation_sha'], reviewed_tree=git(root, 'rev-parse', 'HEAD^{tree}'))
    review['commit_snapshot']['head'] = intent['implementation_sha']
    review['events'].append({'type': 'committed', 'commit': intent['implementation_sha']})
    evidence.write_text(json.dumps(review)); path.write_text(json.dumps(intent))
    with pytest.raises(module.Blocked, match='workflow'): module.Runner(30, .01).run(path)
    assert control['pushes'] == []


def test_confirmed_unpublished_effect_requires_named_explicit_retry(release_fixture, monkeypatch):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    original = module.publication.Publication.command
    refused = []
    def command(self, args, **kwargs):
        if args[:2] == ['git', 'push'] and not refused:
            refused.append(args); return 1
        return original(self, args, **kwargs)
    monkeypatch.setattr(module.publication.Publication, 'command', command)
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    with pytest.raises(module.Blocked): module.Runner(30, .01).run(path)
    assert control['pushes'] == [] and len(refused) == 1
    assert module.Runner(90, .01).run(path, 'implementation')['complete']
    assert len(control['pushes']) == 3


@pytest.mark.parametrize('mode', ['success', 'changed-tip', 'lost-delete', 'in-use'])
def test_real_git_cleanup_only_exact_owned_integrated_refs(release_fixture, monkeypatch, mode):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    ref = 'refs/heads/codex/owned-fixture'
    tip = intent['implementation_sha']
    git(root, 'update-ref', ref, tip)
    git(root, '-c', 'core.hooksPath=/dev/null', 'push', 'origin', tip + ':' + ref)
    intent['owned_branches'] = [dict(local_ref=ref, tip=tip, remote_ref=ref, remote_tip=tip, context='Created by this fixture task')]
    path.write_text(json.dumps(intent))
    original_command = module.publication.Publication.command
    original_git = module.publication.Publication.git
    deleted = []
    def command(self, args, **kwargs):
        if args[:2] == ['git', 'push'] and ':' + ref in args:
            if mode == 'changed-tip': git(remote, 'update-ref', ref, prior)
            result = original_command(self, args, **kwargs)
            if mode == 'lost-delete' and not deleted:
                deleted.append(True); raise OSError('Lost successful branch deletion response')
            return result
        return original_command(self, args, **kwargs)
    def observed(self, *args):
        if mode == 'in-use' and args == ('worktree', 'list', '--porcelain'):
            return 'worktree /fixture\nbranch ' + ref + '\n'
        return original_git(self, *args)
    monkeypatch.setattr(module.publication.Publication, 'command', command)
    monkeypatch.setattr(module.publication.Publication, 'git', observed)
    if mode in ('changed-tip', 'in-use'):
        with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
        assert git(root, 'rev-parse', ref) == tip
        assert git(remote, 'rev-parse', ref) == (prior if mode == 'changed-tip' else tip)
        assert not list((root / '.git/ha-ops-publication').glob('receipt-*.json'))
    else:
        if mode == 'lost-delete':
            with pytest.raises(OSError): module.Runner(90, .01).run(path)
        receipt = module.Runner(90, .01).run(path)
        assert receipt['complete'] and receipt['cleanup'][0]['local_absent'] and receipt['cleanup'][0]['remote_absent']
        assert git(root, 'for-each-ref', '--format=%(objectname)', ref) == ''
        assert git(remote, 'for-each-ref', '--format=%(objectname)', ref) == ''
        assert len(control['pushes']) == 4


def hosted_api(fixture, monkeypatch):
    """Public runs/jobs API with identities from the actual disposable Git state."""
    module, root, remote, intent, path, prior, old_tag, control = fixture
    from datetime import datetime, timezone
    original = module.github.request
    control.update(hosted_attempt=1, hosted_status='completed', hosted_conclusion='success',
                   qualifier_time=datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'))
    def api(api_path, payload=None, **kwargs):
        if api_path.startswith('/actions/runs?'):
            if control.get('missing_hosted'): return {'total_count': 0, 'workflow_runs': []}
            row = dict(id=909, run_number=12, run_attempt=control['hosted_attempt'], path=module.recovery.PATH,
                       repository={'full_name': module.github.REPO}, head_repository={'full_name': module.github.REPO},
                       event='push', head_sha=intent['implementation_sha'], head_branch='main',
                       display_title=module.recovery.TITLE, status=control['hosted_status'], conclusion=control['hosted_conclusion'])
            row.update(control.get('hosted_run_changes', {}))
            return {'total_count': 1, 'workflow_runs': [row]}
        if api_path.startswith('/actions/runs/909/attempts/'):
            previous = control.get('hosted_predecessor') or dict(ref='refs/tags/3.0.19', sha=prior, tag_object=old_tag)
            status = module.ci.strict_status(previous['ref'], previous['sha'], module.ci.push_runs(previous['sha']))
            fingerprint = module.recovery.fingerprint(intent['implementation_sha'], previous, status, 909, control['hosted_attempt'])
            common = dict(run_id=909, run_attempt=control['hosted_attempt'], head_sha=intent['implementation_sha'],
                          head_branch='main', status='completed', conclusion='success', completed_at=control['qualifier_time'])
            jobs = [dict(common, id=1001, name=module.recovery.QUALIFIER), dict(common, id=1002, name=module.recovery.PROOF + fingerprint)]
            if control.get('bad_proof'): jobs[1]['name'] = module.recovery.PROOF + '0' * 64
            if control.get('bad_job'): jobs[0].update(control['bad_job'])
            if control.get('rerun_during_jobs'):
                control['hosted_attempt'] += 1
                control['hosted_status'] = 'queued'
            return {'total_count': 2, 'jobs': jobs}
        return original(api_path, payload, **kwargs)
    monkeypatch.setattr(module.github, 'request', api)
    return api


def reviewed_descendant(fixture):
    module, root, remote, intent, path, prior, old_tag, control = fixture
    runner = module.Runner(90, .01)
    old = dict(intent)
    old['review'] = '.codex-audit/runs/original/state.json'
    old_review = root / old['review']
    old_review.parent.mkdir(parents=True)
    audit = json.loads((root / intent['review']).read_text())
    audit['run'] = 'original'
    old_review.write_text(json.dumps(audit))
    reviewed, tree = runner.review(old)
    workflow = runner.workflow(old['implementation_sha'])
    identity = module.digest(dict(intent=old, review_digest=reviewed, origin=str(remote), workflow=workflow))
    runner.state = dict(schema=1, status='active', phase='admit', root=str(root), gitdir=str(runner.p.gitdir), origin=str(remote),
                        intent=old, intent_digest=identity, review_digest=reviewed, implementation_tree=tree, workflow=workflow,
                        created=module.timestamp(), outcome='needs-attention', blockers=['credential-required'], next_action='inspect')
    runner.save()
    raw = runner.path.read_bytes()
    (root / 'repair.txt').write_text('Reviewed hosted recovery descendant\n')
    git(root, 'add', 'repair.txt'); git(root, 'commit', '-m', 'Qualify hosted recovery')
    sha, tree = git(root, 'rev-parse', 'HEAD'), git(root, 'rev-parse', 'HEAD^{tree}')
    audit.update(run='fixture', commit=sha, reviewed_tree=tree, commit_snapshot={'head': sha, 'status': []}, events=[{'type': 'committed', 'commit': sha}])
    (root / intent['review']).write_text(json.dumps(audit))
    intent['implementation_sha'] = sha
    path.write_text(json.dumps(intent))
    return raw


def test_hosted_rebind_bootstrap_lost_response_and_complete_release_without_local_token(release_fixture, monkeypatch):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    original_coordinator = reviewed_descendant(release_fixture)
    import hashlib
    expected = hashlib.sha256(original_coordinator).hexdigest()
    runner = module.Runner(90, .01)
    assert runner.rebind(path, expected)['rebound']
    assert runner.rebind(path, expected)['rebound']
    assert p.path.read_bytes() == before and not control['pushes']
    hosted_api(release_fixture, monkeypatch)
    monkeypatch.delenv('GITHUB_TOKEN')
    control.update(missing_hosted=True, lost_push=True)
    with pytest.raises(module.Pending, match='hosted recovery'):
        module.Runner(90, .01).run(path)
    assert p.path.read_bytes() == before
    assert len(control['pushes']) == 1
    assert git(remote, 'rev-parse', 'main') == intent['implementation_sha']
    assert git(root, 'tag', '--list', '3.0.20') == ''
    control['missing_hosted'] = False
    receipt = module.Runner(90, .01).run(path)
    assert receipt['complete'] and receipt['version'] == '3.0.20'
    assert len(control['pushes']) == 3
    assert git(remote, 'rev-parse', '3.0.19') == old_tag
    archive = json.loads((p.private / receipt['predecessor']['file']).read_text())
    import base64
    assert base64.b64decode(archive['checkpoint']) == before
    journal = json.loads((p.private / 'coordinator.json').read_text())
    lineage = json.loads((p.private / journal['lineage']['file']).read_text())
    assert base64.b64decode(lineage['original']) == original_coordinator
    bootstrap = list(p.private.glob('implementation-bootstrap-*.json'))
    assert len(bootstrap) == 1 and json.loads(bootstrap[0].read_text())['purpose'] == 'implementation-bootstrap'
    assert all(payload is None for _, payload in control['requests'])


@pytest.mark.parametrize('bad', ['missing', 'queued', 'failed', 'forged', 'job-sha', 'fork', 'path', 'expired', 'future', 'rerun'])
def test_hosted_certificate_refuses_uncertified_successor(release_fixture, monkeypatch, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    hosted_api(release_fixture, monkeypatch)
    if bad == 'missing': control['missing_hosted'] = True
    if bad == 'queued': control['hosted_status'] = 'queued'
    if bad == 'failed': control['hosted_conclusion'] = 'failure'
    if bad == 'forged': control['bad_proof'] = True
    if bad == 'job-sha': control['bad_job'] = {'head_sha': '0' * 40}
    if bad == 'fork': control['hosted_run_changes'] = {'head_repository': {'full_name': 'foreign/fork'}}
    if bad == 'path': control['hosted_run_changes'] = {'path': 'foreign.yml'}
    if bad == 'expired': control['qualifier_time'] = '2020-01-01T00:00:00Z'
    if bad == 'future': control['qualifier_time'] = '2099-01-01T00:00:00Z'
    if bad == 'rerun': control['rerun_during_jobs'] = True
    monkeypatch.delenv('GITHUB_TOKEN')
    with pytest.raises((module.Blocked, ValueError)):
        module.Runner(60, .01).run(path)
    assert p.path.read_bytes() == before and not list(p.private.glob('predecessor-*.json'))
    assert git(root, 'rev-parse', 'HEAD') == intent['implementation_sha']
    assert git(root, 'tag', '--list', '3.0.20') == ''
    assert len(control['pushes']) == 1


@pytest.mark.parametrize('bad', ['effect', 'metadata', 'unknown', 'notes', 'kind', 'cas'])
def test_rebind_refuses_effects_business_drift_and_stale_cas(release_fixture, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    raw = reviewed_descendant(release_fixture)
    import hashlib
    expected = hashlib.sha256(raw).hexdigest()
    coordinator = p.private / 'coordinator.json'
    if bad in ('effect', 'metadata', 'unknown'):
        state = json.loads(raw)
        state[{'effect': 'effect', 'metadata': 'metadata_sha', 'unknown': 'unexpected'}[bad]] = {'name': 'push'} if bad == 'effect' else 'residue'
        module.publication.durable_json(coordinator, state)
        expected = hashlib.sha256(coordinator.read_bytes()).hexdigest()
    if bad in ('notes', 'kind'):
        intent[bad] = '- Different release business behavior.' if bad == 'notes' else 'minor'
        path.write_text(json.dumps(intent))
    if bad == 'cas': expected = '0' * 64
    unchanged = coordinator.read_bytes()
    with pytest.raises(module.Blocked): module.Runner(30, .01).rebind(path, expected)
    assert coordinator.read_bytes() == unchanged and p.path.read_bytes() == before
    assert control['pushes'] == []


@pytest.mark.parametrize('bad', [None, 'draft-page-two', 'forbidden', 'pagination', 'context', 'pending'])
def test_hosted_installation_token_scan_requires_complete_draft_visibility(release_fixture, monkeypatch, tmp_path, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    seed_failed_checkpoint(release_fixture)
    output = tmp_path / 'hosted-output'
    output.write_text('')
    for key, value in dict(GITHUB_ACTIONS='true', GITHUB_REPOSITORY=module.github.REPO,
                           GITHUB_REF='refs/heads/main', GITHUB_EVENT_NAME='push',
                           GITHUB_SHA=intent['implementation_sha'], GITHUB_RUN_ID='909',
                           GITHUB_RUN_ATTEMPT='1', GITHUB_OUTPUT=str(output)).items():
        monkeypatch.setenv(key, value)
    if bad == 'context': monkeypatch.setenv('GITHUB_EVENT_NAME', 'pull_request')
    if bad == 'pending': control['pending_predecessor'] = True
    monkeypatch.setattr(module.recovery, 'load', lambda name: module.github if name == 'release-github' else module.ci)
    requested = []
    def api(api_path, payload=None, **kwargs):
        requested.append(api_path)
        assert payload is None and kwargs['authenticated'] is True
        # No user identity or repository permissions.push lookup: this models
        # an installation token whose authority comes from the fixed job.
        assert api_path.startswith('/releases?')
        if bad == 'forbidden': raise ValueError('HTTP 403')
        if bad == 'draft-page-two':
            return [{'tag_name': 'other'}] * 100 if api_path.endswith('=1') else [{'tag_name': '3.0.19', 'draft': True}]
        if bad == 'pagination': return [{'tag_name': 'other'}] * 100
        return []
    monkeypatch.setattr(module.github, 'request', api)
    if bad:
        with pytest.raises(ValueError): module.recovery.qualify()
        assert output.read_text() == ''
    else:
        module.recovery.qualify()
        assert output.read_text().startswith('fingerprint=')
        assert len(output.read_text().strip().split('=')[1]) == 64
    if bad in ('context', 'pending'): assert requested == []


@pytest.mark.parametrize('boundary', ['archive', 'activation'])
def test_rebind_archive_activation_crash_is_exactly_repeatable(release_fixture, monkeypatch, boundary):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    raw = reviewed_descendant(release_fixture)
    import hashlib
    expected = hashlib.sha256(raw).hexdigest()
    durable = module.publication.durable_json
    crashed = []
    def write(destination, value):
        if not crashed and ((boundary == 'archive' and destination.name.startswith('coordinator-lineage-'))
                            or (boundary == 'activation' and destination.name == 'coordinator.json')):
            durable(destination, value)
            crashed.append(True)
            raise KeyboardInterrupt('fixture after durable write')
        return durable(destination, value)
    monkeypatch.setattr(module.publication, 'durable_json', write)
    with pytest.raises(KeyboardInterrupt): module.Runner(30, .01).rebind(path, expected)
    assert module.Runner(30, .01).rebind(path, expected)['rebound']
    assert len(list(p.private.glob('coordinator-lineage-*.json'))) == 1
    assert p.path.read_bytes() == before and not control['pushes']


@pytest.mark.parametrize('bad', ['runs-duplicate', 'runs-truncated', 'jobs-duplicate', 'jobs-truncated', 'pull-request', 'wrong-sha'])
def test_public_certificate_rejects_malformed_or_foreign_api_identity(release_fixture, monkeypatch, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    original = module.github.request
    def api(api_path, *args, **kwargs):
        value = original(api_path, *args, **kwargs)
        if api_path.startswith('/actions/runs?'):
            if bad == 'runs-duplicate': value['workflow_runs'] *= 2; value['total_count'] = 2
            if bad == 'runs-truncated': value['total_count'] = 2
            if bad == 'pull-request': value['workflow_runs'][0]['event'] = 'pull_request'
            if bad == 'wrong-sha': value['workflow_runs'][0]['head_sha'] = '0' * 40
        elif api_path.startswith('/actions/runs/909/'):
            if bad == 'jobs-duplicate': value['jobs'].append(dict(value['jobs'][0])); value['total_count'] = 3
            if bad == 'jobs-truncated': value['total_count'] = 3
        return value
    monkeypatch.setattr(module.github, 'request', api)
    with pytest.raises(ValueError):
        module.recovery.verify(p, p.load(), intent['implementation_sha'], module.ci, module.github)
    assert p.path.read_bytes() == before and not control['pushes']


def test_hosted_observation_cannot_hide_working_metadata_drift_before_commit(release_fixture, monkeypatch):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    seed_failed_checkpoint(release_fixture)
    original = module.Runner.hosted_guard
    changed = []
    def observed(self):
        original(self)
        if self.state['phase'] == 'metadata-commit' and not changed:
            changed.append(True)
            target = root / 'ha-ops/CHANGELOG.md'
            target.write_text(target.read_text().replace(intent['notes'], '- Unreviewed bytes introduced during hosted observation.'))
    monkeypatch.setattr(module.Runner, 'hosted_guard', observed)
    with pytest.raises(module.Blocked, match='working bytes'):
        module.Runner(90, .01).run(path)
    assert changed and git(root, 'rev-parse', 'HEAD') == intent['implementation_sha']
    assert len(control['pushes']) == 1 and not git(root, 'tag', '--list', '3.0.20')


def test_new_hosted_proof_after_archive_crash_preserves_history_and_resumes(release_fixture, monkeypatch):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    original = module.publication.durable_json
    stopped = []
    def write(destination, value):
        original(destination, value)
        if destination.name.startswith('predecessor-') and not stopped:
            stopped.append(True)
            raise OSError('fixture archive crash')
    monkeypatch.setattr(module.publication, 'durable_json', write)
    with pytest.raises(OSError): module.Runner(90, .01).run(path)
    assert p.path.read_bytes() == before
    control['hosted_attempt'] = 2
    assert module.Runner(90, .01).run(path)['complete']
    assert len(list(p.private.glob('predecessor-*.json'))) == 2
    assert len(control['pushes']) == 3 and git(remote, 'rev-parse', '3.0.19') == old_tag


@pytest.mark.parametrize('boundary', ['final-api', 'final-local-guard'])
def test_hosted_expiry_after_blocking_observations_refuses_first_metadata_commit(release_fixture, monkeypatch, boundary):
    from datetime import datetime, timezone, timedelta
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    clock = {'now': datetime.now(timezone.utc), 'reads': 0, 'expired': False}
    control['qualifier_time'] = (clock['now'] - timedelta(seconds=590)).isoformat().replace('+00:00', 'Z')
    class Clock:
        @staticmethod
        def now(tz): return clock['now']
        fromisoformat = staticmethod(datetime.fromisoformat)
    monkeypatch.setattr(module.recovery, 'datetime', Clock)
    api, context = module.github.request, module.Runner.context
    def expire():
        clock['now'] += timedelta(seconds=20)
        clock['expired'] = True
    def observed_api(api_path, *args, **kwargs):
        value = api(api_path, *args, **kwargs)
        state = json.loads((p.private / 'coordinator.json').read_text())
        if boundary == 'final-api' and state['phase'] == 'metadata-commit' and api_path.startswith('/actions/runs?'):
            clock['reads'] += 1
            if clock['reads'] == 2: expire()
        return value
    def observed_context(self):
        context(self)
        if boundary == 'final-local-guard' and self.state['phase'] == 'metadata-commit' and not clock['expired']:
            # This guard is after the last remote observation and before issue.
            if self.p.git('diff', '--cached', '--name-only'):
                clock['reads'] += 1
                if clock['reads'] == 2: expire()
    monkeypatch.setattr(module.github, 'request', observed_api)
    monkeypatch.setattr(module.Runner, 'context', observed_context)
    with pytest.raises(module.Pending, match='expired'):
        module.Runner(90, .01).run(path)
    assert clock['expired'] and git(root, 'rev-parse', 'HEAD') == intent['implementation_sha']
    assert len(control['pushes']) == 1 and not git(root, 'tag', '--list', '3.0.20')


@pytest.mark.parametrize('kind', ['lineage', 'predecessor'])
@pytest.mark.parametrize('unsafe', ['dangling', 'directory'])
def test_immutable_recovery_archives_refuse_existing_unsafe_objects(release_fixture, monkeypatch, kind, unsafe):
    import hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    if kind == 'lineage':
        raw = reviewed_descendant(release_fixture)
        expected = hashlib.sha256(raw).hexdigest()
        runner = module.Runner(30, .01)
        reviewed, tree = runner.review(intent)
        identity = module.digest(dict(intent=intent, review_digest=reviewed, origin=str(remote), workflow=runner.workflow(intent['implementation_sha'])))
        destination = p.private / ('coordinator-lineage-' + expected + '-' + identity + '.json')
        coordinator = (p.private / 'coordinator.json').read_bytes()
        operation = lambda: runner.rebind(path, expected)
    else:
        original = module.Runner.save
        created = []
        def save(self, *args, **kwargs):
            original(self, *args, **kwargs)
            if kwargs.get('effect', {}).get('name') == 'archive-predecessor':
                destination = p.private / kwargs['effect']['file']
                destination.symlink_to(p.private / 'unknown-target') if unsafe == 'dangling' else destination.mkdir()
                created.append(destination)
        monkeypatch.setattr(module.Runner, 'save', save)
        operation = lambda: module.Runner(90, .01).run(path)
        destination = None
    if destination:
        destination.symlink_to(p.private / 'unknown-target') if unsafe == 'dangling' else destination.mkdir()
    with pytest.raises((module.Blocked, OSError)):
        operation()
    if destination is None: destination = created[0]
    assert destination.is_symlink() if unsafe == 'dangling' else destination.is_dir()
    if kind == 'lineage': assert (p.private / 'coordinator.json').read_bytes() == coordinator
    assert p.path.read_bytes() == before and not git(root, 'tag', '--list', '3.0.20')


@pytest.mark.parametrize('crash', ['before-commit', 'after-commit', 'after-commit-no-witness'])
def test_expired_hosted_proof_reconciles_only_a_witnessed_metadata_issue(release_fixture, monkeypatch, crash):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    original = module.publication.Publication.command
    stopped = []
    def command(self, args, **kwargs):
        is_commit = args[:2] == ['git', 'commit']
        if is_commit and not stopped and crash == 'before-commit':
            stopped.append(True)
            raise OSError('fixture before metadata commit')
        value = original(self, args, **kwargs)
        if is_commit and not stopped:
            stopped.append(True)
            raise OSError('fixture after real metadata commit')
        return value
    monkeypatch.setattr(module.publication.Publication, 'command', command)
    with pytest.raises(OSError): module.Runner(90, .01).run(path)
    assert stopped
    coordinator = p.private / 'coordinator.json'
    state = json.loads(coordinator.read_text())
    assert state['metadata_issuance']['parent'] == intent['implementation_sha'] and not state.get('metadata_sha')
    control['qualifier_time'] = '2020-01-01T00:00:00Z'
    if crash == 'after-commit-no-witness':
        state.pop('metadata_issuance')
        module.publication.durable_json(coordinator, state)
        with pytest.raises(module.Blocked, match='issuance witness'): module.Runner(90, .01).run(path)
        assert len(control['pushes']) == 1
    elif crash == 'before-commit':
        with pytest.raises(module.Pending, match='expired'): module.Runner(90, .01).run(path)
        assert git(root, 'rev-parse', 'HEAD') == intent['implementation_sha'] and len(control['pushes']) == 1
    else:
        assert module.Runner(90, .01).run(path)['complete']
        assert len(control['pushes']) == 3 and git(remote, 'rev-parse', '3.0.19') == old_tag


def test_hosted_expiry_during_activation_guard_preserves_failed_checkpoint(release_fixture, monkeypatch):
    from datetime import datetime, timezone, timedelta
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, before = seed_failed_checkpoint(release_fixture)
    clock = {'now': datetime.now(timezone.utc), 'expired': False}
    control['qualifier_time'] = (clock['now'] - timedelta(seconds=590)).isoformat().replace('+00:00', 'Z')
    class Clock:
        @staticmethod
        def now(tz): return clock['now']
        fromisoformat = staticmethod(datetime.fromisoformat)
    monkeypatch.setattr(module.recovery, 'datetime', Clock)
    original = module.Runner.guard
    def guard(self, *args, **kwargs):
        value = original(self, *args, **kwargs)
        if self.state.get('effect', {}).get('name') == 'activate-successor' and not clock['expired']:
            clock['now'] += timedelta(seconds=20)
            clock['expired'] = True
        return value
    monkeypatch.setattr(module.Runner, 'guard', guard)
    with pytest.raises(module.Pending, match='expired'): module.Runner(90, .01).run(path)
    assert clock['expired'] and p.path.read_bytes() == before
    assert len(control['pushes']) == 1 and not git(root, 'tag', '--list', '3.0.20')


def scoped_review_report():
    fields = ('title', 'evidence', 'reproduction', 'expected', 'actual', 'reachability',
              'external_effect', 'violated_guarantee', 'failure_class', 'scope_reason', 'scope_evidence')
    return {'checks': ['Completed independent exact-scope review.'], 'proposed_tests': [],
            'findings': [dict({key: 'Documented ' + key for key in fields}, scope='out_of_scope')]}


def write_scoped_review(fixture, report, *, ledger=True):
    module, root, remote, intent, path, prior, old_tag, control = fixture
    target = root / intent['review']
    audit = json.loads(target.read_text())
    audit['round_reports']['tester-failure'] = report
    if ledger:
        for item in audit['test_results']:
            if item['role'] == 'tester-failure': item['report'] = report
    target.write_text(json.dumps(audit))
    return audit


def test_review_accepts_fully_attributed_out_of_scope_findings_without_erasing_evidence(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    write_scoped_review(release_fixture, scoped_review_report())
    before = (root / intent['review']).read_bytes()
    reviewed, tree = module.Runner(30, .01).review(intent)
    assert reviewed == module.digest(json.loads(before)) and tree == git(root, 'rev-parse', 'HEAD^{tree}')
    assert (root / intent['review']).read_bytes() == before and not control['pushes']


@pytest.mark.parametrize('bad', ['in-scope', 'unknown-scope', 'missing-scope', 'mixed', 'not-list', 'not-object',
                                 'blocked', 'proposed-missing', 'proposed-pending', 'checks-missing', 'checks-blank',
                                 'checks-nonstring', 'ledger', 'round', 'required-report'])
def test_review_scope_exception_retains_complete_report_and_current_ledger_guards(release_fixture, bad):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    report = scoped_review_report()
    finding = report['findings'][0]
    if bad == 'in-scope': finding['scope'] = 'in_scope'
    if bad == 'unknown-scope': finding['scope'] = 'unknown'
    if bad == 'missing-scope': finding.pop('scope')
    if bad == 'mixed': report['findings'].append(dict(finding, scope='in_scope'))
    if bad == 'not-list': report['findings'] = {}
    if bad == 'not-object': report['findings'] = ['out_of_scope']
    if bad == 'blocked': report['blocked'] = 'Incomplete review'
    if bad == 'proposed-missing': report.pop('proposed_tests')
    if bad == 'proposed-pending': report['proposed_tests'] = ['pending proposal']
    if bad == 'checks-missing': report.pop('checks')
    if bad == 'checks-blank': report['checks'] = [' ']
    if bad == 'checks-nonstring': report['checks'] = [True]
    audit = write_scoped_review(release_fixture, report, ledger=bad != 'ledger')
    if bad == 'round': audit['round'] += 1
    if bad == 'required-report': audit['round_reports'].pop('tester-contract')
    (root / intent['review']).write_text(json.dumps(audit))
    with pytest.raises(module.Blocked): module.Runner(30, .01).review(intent)


@pytest.mark.parametrize('field', ['title', 'evidence', 'reproduction', 'expected', 'actual', 'reachability',
                                   'external_effect', 'violated_guarantee', 'failure_class', 'scope_reason', 'scope_evidence'])
@pytest.mark.parametrize('value', [None, ' ', 7])
def test_review_scope_exception_requires_every_documented_finding_field(release_fixture, field, value):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    report = scoped_review_report()
    if value is None: report['findings'][0].pop(field)
    else: report['findings'][0][field] = value
    write_scoped_review(release_fixture, report)
    with pytest.raises(module.Blocked): module.Runner(30, .01).review(intent)


def failed_metadata_fixture(fixture, monkeypatch):
    """Reach an accepted native branch push whose exact metadata CI is red."""
    module, root, remote, intent, path, prior, old_tag, control = fixture
    strict, publish = module.ci.strict_status, module.Runner.publish
    def status(ref, sha, runs, remaining=lambda: 15, observations=None):
        rows = list(runs)
        if ref == 'refs/heads/main' and sha == control.get('red_metadata_sha'):
            bad = control.get('retirement_bad')
            if bad == 'api': raise ValueError('fixture API unavailable')
            assert module.ci.source_profile(sha)['workflows'] == [module.ci.NATIVE]
            required = [i for i, row in enumerate(rows)
                        if row['event'] == 'push' and row['head_branch'] == 'main'
                        and row['head_sha'] == sha and row['path'] == module.ci.NATIVE]
            assert len(required) == 1, 'Expected one required combined workflow for the metadata main SHA'
            index = required[0]
            if bad == 'missing':
                rows.pop(index)
            else:
                row = dict(rows[index]); rows[index] = row
                row.update(status='completed', conclusion='failure',
                           run_attempt=control.get('retirement_attempt', row['run_attempt']))
                if bad == 'pending': row.update(status='in_progress', conclusion=None, run_attempt=2)
                if bad == 'cancelled': row['conclusion'] = 'cancelled'
        return strict(ref, sha, rows, remaining, observations=observations)
    def observed(self, gate, sha, **kwargs):
        if gate == 'metadata-publication' and not control.get('red_metadata_sha'): control['red_metadata_sha'] = sha
        return publish(self, gate, sha, **kwargs)
    monkeypatch.setattr(module.ci, 'strict_status', status)
    monkeypatch.setattr(module.Runner, 'publish', observed)
    with pytest.raises(module.Failed): module.Runner(90, .01).run(path)
    p = module.publication.Publication(90, .01)
    original = (p.private / 'coordinator.json').read_bytes()
    checkpoint = p.path.read_bytes()
    assert git(remote, 'rev-parse', 'main') == control['red_metadata_sha']
    assert not git(root, 'tag', '--list', '3.0.20')
    old_audit = json.loads((root / intent['review']).read_text())
    (root / 'metadata-fix.txt').write_text('Reviewed metadata release fixture repair\n')
    git(root, 'add', 'metadata-fix.txt'); git(root, 'commit', '-m', 'Repair metadata release fixture')
    candidate = git(root, 'rev-parse', 'HEAD')
    intent.update(implementation_sha=candidate, review='.codex-audit/runs/metadata-fix/state.json', scope=['metadata-fix.txt'])
    old_audit.update(run='metadata-fix', commit=candidate, reviewed_tree=git(root, 'rev-parse', 'HEAD^{tree}'),
                     commit_snapshot={'head': candidate, 'status': []}, events=[{'type': 'committed', 'commit': candidate}], task_paths=intent['scope'])
    audit_path = root / intent['review']; audit_path.parent.mkdir(parents=True); audit_path.write_text(json.dumps(old_audit))
    path.write_text(json.dumps(intent))
    return p, original, checkpoint


def test_failed_untagged_metadata_rebind_completes_next_patch_preserving_both_records(release_fixture, monkeypatch):
    import base64, hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    expected = hashlib.sha256(original).hexdigest()
    assert module.Runner(90, .01).rebind(path, expected)['rebound']
    assert p.path.read_bytes() == checkpoint
    state = json.loads((p.private / 'coordinator.json').read_text())
    archive = json.loads((p.private / state['lineage']['file']).read_text())
    assert base64.b64decode(archive['original']) == original and base64.b64decode(archive['checkpoint']) == checkpoint
    receipt = module.Runner(90, .01).run(path)
    assert receipt['complete'] and receipt['version'] == '3.0.21'
    assert not git(remote, 'tag', '--list', '3.0.20') and git(remote, 'rev-parse', '3.0.19') == old_tag
    assert '## 3.0.20' in (root / 'ha-ops/CHANGELOG.md').read_text()
    assert len(control['pushes']) == 5


@pytest.mark.parametrize('bad', ['pending', 'missing', 'cancelled', 'api', 'main', 'local-tag', 'remote-tag', 'unknown', 'checkpoint-sha', 'checkpoint-owner', 'checkpoint-ref', 'business', 'unreviewed', 'cas'])
def test_failed_metadata_rebind_refuses_unknown_pending_tagged_or_changed_attempt(release_fixture, monkeypatch, bad):
    import hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    if bad in ('pending', 'missing', 'cancelled', 'api'): control['retirement_bad'] = bad
    if bad == 'main': git(remote, 'update-ref', 'refs/heads/main', prior)
    if bad == 'local-tag': git(root, 'tag', '3.0.20', control['red_metadata_sha'])
    if bad == 'remote-tag': git(remote, 'tag', '3.0.20', control['red_metadata_sha'])
    if bad in ('unknown', 'checkpoint-sha'):
        value = p.load(); value['status' if bad == 'unknown' else 'sha'] = 'unknown' if bad == 'unknown' else prior
        module.publication.durable_json(p.path, value); checkpoint = p.path.read_bytes()
    if bad == 'checkpoint-owner':
        value = p.load(); value['owner'] = 'foreign'; module.publication.durable_json(p.path, value); checkpoint = p.path.read_bytes()
    if bad == 'checkpoint-ref':
        value = p.load(); value['ref'] = 'refs/heads/foreign'; module.publication.durable_json(p.path, value); checkpoint = p.path.read_bytes()
    if bad == 'unreviewed':
        audit = json.loads((root / intent['review']).read_text()); audit['active_roles'] = {'tester-contract': 'running'}
        (root / intent['review']).write_text(json.dumps(audit))
    if bad == 'business': intent['notes'] = '- Changed release business notes must refuse.'; path.write_text(json.dumps(intent))
    expected = '0' * 64 if bad == 'cas' else hashlib.sha256(original).hexdigest()
    with pytest.raises((module.Blocked, ValueError)):
        module.Runner(90, .01).rebind(path, expected)
    assert (p.private / 'coordinator.json').read_bytes() == original and p.path.read_bytes() == checkpoint
    assert len(control['pushes']) == 2


@pytest.mark.parametrize('boundary', ['archive', 'activation', 'archive-new-attempt'])
def test_failed_metadata_rebind_crash_reconciles_exact_dual_archive(release_fixture, monkeypatch, boundary):
    import hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    expected = hashlib.sha256(original).hexdigest(); durable = module.publication.durable_json; stopped = []
    def write(destination, value):
        durable(destination, value)
        if not stopped and ((boundary.startswith('archive') and destination.name.startswith('coordinator-lineage-'))
                            or (boundary == 'activation' and destination.name == 'coordinator.json')):
            stopped.append(True); raise OSError('fixture after durable write')
    monkeypatch.setattr(module.publication, 'durable_json', write)
    with pytest.raises(OSError): module.Runner(90, .01).rebind(path, expected)
    if boundary == 'archive-new-attempt': control['retirement_attempt'] = 2
    assert module.Runner(90, .01).rebind(path, expected)['rebound']
    if boundary == 'archive-new-attempt': assert len(list(p.private.glob('coordinator-lineage-*.json'))) == 2
    assert p.path.read_bytes() == checkpoint and len(control['pushes']) == 2


def test_failed_metadata_refresh_after_qualification_refuses_new_transport(release_fixture, monkeypatch):
    import hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    module.Runner(90, .01).rebind(path, hashlib.sha256(original).hexdigest())
    qualify = module.Runner.qualify
    def observed(self):
        qualify(self)
        control['retirement_bad'] = 'pending'
    monkeypatch.setattr(module.Runner, 'qualify', observed)
    with pytest.raises(module.Pending): module.Runner(90, .01).run(path)
    assert len(control['pushes']) == 2 and not git(remote, 'tag', '--list', '3.0.20')


@pytest.mark.parametrize('where', ['remote', 'local'])
def test_failed_metadata_final_advertisement_and_local_barrier_refuse_new_tag(release_fixture, monkeypatch, where):
    import hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    module.Runner(90, .01).rebind(path, hashlib.sha256(original).hexdigest())
    facts, read = module.Runner.failed_metadata_facts, module.publication.Publication.git
    armed, changed = [], []
    def observing(self, record):
        if self.state and self.state['phase'] == 'implementation' and callable(self.p.before_effect): armed.append(True)
        try: return facts(self, record)
        finally:
            if armed: armed.pop()
    def git_read(self, *args):
        barrier = bool(armed and args[:1] == ('ls-remote',) and 'refs/heads/main' in args and 'refs/tags/3.0.20' in args)
        if barrier and where == 'remote' and not changed:
            git(remote, 'tag', '3.0.20', control['red_metadata_sha']); changed.append(True)
        value = read(self, *args)
        if barrier and where == 'local' and not changed:
            git(root, 'tag', '3.0.20', control['red_metadata_sha']); changed.append(True)
        return value
    monkeypatch.setattr(module.Runner, 'failed_metadata_facts', observing)
    monkeypatch.setattr(module.publication.Publication, 'git', git_read)
    with pytest.raises(module.Blocked, match='already tagged'): module.Runner(90, .01).run(path)
    assert changed and len(control['pushes']) == 2
    assert git(remote, 'rev-parse', 'main') == control['red_metadata_sha']


@pytest.mark.parametrize('response', ['duplicate', 'foreign', 'bad-sha'])
def test_failed_metadata_final_advertisement_requires_exact_unique_refs(release_fixture, monkeypatch, response):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    read = module.publication.Publication.git
    def git_read(self, *args):
        if args[:1] == ('ls-remote',) and 'refs/heads/main' in args and 'refs/tags/3.0.20' in args:
            line = control['red_metadata_sha'] + '\trefs/heads/main'
            return line + '\n' + line if response == 'duplicate' else '0' * 40 + '\trefs/heads/foreign' if response == 'foreign' else 'short\trefs/heads/main'
        return read(self, *args)
    monkeypatch.setattr(module.publication.Publication, 'git', git_read)
    runner = module.Runner(90, .01)
    with pytest.raises(module.Blocked, match='unexpected failed metadata remote ref response'):
        runner.failed_metadata_facts({'sha': control['red_metadata_sha'], 'version': '3.0.20'})
    assert p.path.read_bytes() == checkpoint and len(control['pushes']) == 2


@pytest.mark.parametrize('kind', ['prerequisite-node', 'qualification'])
def test_controlled_qualification_nonzero_preserves_failure_before_publication(release_fixture, kind):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    control['child_results'][kind] = 17
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    assert control['child_commands'][-1]['kind'] == kind
    assert control['child_commands'][-1]['returncode'] == 17
    assert control['pushes'] == [] and hook_readiness_calls(control) == []
    assert git(remote, 'rev-parse', 'main') == prior and not git(root, 'tag', '--list', '3.0.20')
    state = json.loads((root / '.git/ha-ops-publication/coordinator.json').read_text())
    assert state['phase'] == 'qualify' and state['blockers'] and 'qualification' not in state


def test_controlled_hook_readiness_nonzero_refuses_native_push(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    control['readiness_exit'] = 19
    with pytest.raises(module.Blocked): module.Runner(90, .01).run(path)
    calls = hook_readiness_calls(control)
    assert len(calls) == 1 and calls[0]['returncode'] == 19 and calls[0]['real'] is False
    assert len(control['pushes']) == 1 and git(remote, 'rev-parse', 'main') == prior
    assert git(root, 'rev-parse', 'HEAD') == intent['implementation_sha'] and not git(root, 'tag', '--list', '3.0.20')


def test_unknown_python_and_qualification_argv_delegate_to_actual_process(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    p = module.publication.Publication(30, .01)
    assert p.command(['python3', '-c', 'print("actual delegate")']) == 'actual delegate'
    assert p.command(['python3', '-c', 'raise SystemExit(23)'], transport=True) == 23
    with pytest.raises(module.Blocked):
        p.command(['python3', 'dev/check_env.py', '--group', 'unrecognized-group', '--tmp-root', str(root)])
    assert control['child_commands'] == [] and hook_readiness_calls(control) == []


def test_independent_release_fixtures_keep_writable_git_and_controls_isolated(tmp_path):
    a, b = tmp_path / 'first', tmp_path / 'second'
    a.mkdir(); b.mkdir()
    with pytest.MonkeyPatch.context() as first:
        left = make_release_fixture(a, first)
        with pytest.MonkeyPatch.context() as second:
            right = make_release_fixture(b, second)
            lm, lr, lremote, li, lp, lprior, lt, lc = left
            rm, rr, rremote, ri, rp, rprior, rt, rc = right
            source = 'implementation.txt'
            original = (rr / source).read_bytes()
            assert (lr / source).stat().st_ino != (rr / source).stat().st_ino
            assert (lr / '.git/index').stat().st_ino != (rr / '.git/index').stat().st_ino
            (lr / source).write_text('Mutated left scenario\n'); git(lr, 'add', source)
            git(lr, 'branch', 'isolated-change'); git(lr, 'config', 'fixture.independent', 'left')
            git(lremote, 'update-ref', 'refs/heads/isolated-change', lprior)
            journal = lr / '.git/ha-ops-publication'; journal.mkdir(mode=0o700)
            (journal / 'coordinator.json').write_text('{"left_only": true}')
            lc['child_results']['qualification'] = 31
            assert (rr / source).read_bytes() == original
            assert not git(rr, 'diff', '--cached', '--name-only') and not git(rr, 'branch', '--list', 'isolated-change')
            assert not git(rr, 'config', '--get', 'fixture.independent', check=False)
            assert not git(rremote, 'for-each-ref', '--format=%(objectname)', 'refs/heads/isolated-change')
            assert not (rr / '.git/ha-ops-publication').exists() and rc['child_results'] == {}
            assert lm is not rm and lc is not rc and lc['hook_log'] != rc['hook_log']
            assert not (lr / '.git/objects/info/alternates').exists() and not (rr / '.git/objects/info/alternates').exists()


def test_qualification_control_refuses_changed_selection_paths_and_options(tmp_path):
    from types import SimpleNamespace
    private = tmp_path / 'private'; private.mkdir()
    identity = 'a' * 64
    (private / 'coordinator.json').write_text(json.dumps({'intent_digest': identity}))
    directory = private / ('qualify-' + identity[:16]); directory.mkdir(mode=0o700)
    os.chown(directory, -1, os.getgid())
    publisher = SimpleNamespace(private=private, remaining=lambda: 30)
    command = ['python3', 'dev/test_runner.py', '--artifacts', str(private / ('qualification-evidence-' + identity[:16])),
               '--deadline', '25', '--', '--basetemp=' + str(directory / 'pytest'),
               'ha-ops/tests/test_release_readiness.py',
               'ha-ops/tests/test_release_orchestrator.py::test_input_schema_aggregates_errors',
               'ha-ops/tests/test_release_orchestrator.py::test_checkout_restoration']
    options = dict(env=dict(os.environ, TMPDIR=str(directory)), transport=True, stream=True)
    assert qualification_command(publisher, command, options) == 'qualification'
    for index, value in ((3, str(tmp_path / 'foreign-artifacts')), (5, 'nan'), (5, '31.1'),
                         (7, '--basetemp=' + str(tmp_path / 'foreign-tests')), (8, 'ha-ops/tests'),
                         (10, 'ha-ops/tests/test_release_orchestrator.py')):
        changed = command[:]; changed[index] = value
        assert qualification_command(publisher, changed, options) is None
    assert qualification_command(publisher, command + ['--maxfail=1'], options) is None
    assert qualification_command(publisher, command, dict(options, stream=False)) is None
    assert qualification_command(publisher, command, dict(options, env=dict(os.environ))) is None
    directory.chmod(0o755)
    assert qualification_command(publisher, command, options) is None


def saved_git_witness(root):
    import hashlib,stat
    files={}
    for path in root.rglob('*'):
        if path.relative_to(root).parts[0]=='.git' or path.is_dir(): continue
        files[str(path.relative_to(root))]=(stat.S_IMODE(path.lstat().st_mode),
            os.readlink(path) if path.is_symlink() else hashlib.sha256(path.read_bytes()).hexdigest())
    return dict(head=(root/'.git/HEAD').read_bytes(),refs=git(root,'for-each-ref','--format=%(refname) %(objectname)'),
                index=(root/'.git/index').read_bytes(),config=(root/'.git/config').read_bytes(),exclude=(root/'.git/info/exclude').read_bytes(),files=files)


@pytest.mark.parametrize('checkout', ['descendant', 'detached', 'local-tag-moved'])
def test_saved_observe_preserves_dirty_checkout_refs_and_index(release_fixture, monkeypatch, checkout):
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    monkeypatch.setattr(module.publication,'load_ci',lambda:module.ci)
    git(root,'checkout','-b','user-work')
    (root/'implementation.txt').write_text('Stashed user content\n');git(root,'stash','push','-m','user-owned')
    if checkout=='detached':git(root,'checkout','--detach',intent['implementation_sha'])
    (root/'implementation.txt').write_text('Staged user content\n');git(root,'add','implementation.txt')
    (root/'implementation.txt').write_text('Unstaged user content\n')
    (root/'untracked-user').write_text('Preserve untracked\n')
    (root/'.git/info/exclude').write_text('/ignored-user\n');(root/'ignored-user').write_text('Preserve ignored\n')
    if checkout=='local-tag-moved':
        state=p.load();state.update(phase='tag',ref='refs/tags/3.0.19',sha=prior,tag_object=old_tag)
        module.publication.durable_json(p.path,state);checkpoint=p.path.read_bytes();control['failed']=True
        git(root,'tag','-f','3.0.19',intent['implementation_sha'])
    before=saved_git_witness(root)
    with module.publication.publication_lock(p.private):result=p.observe_saved()
    assert result['status']=='failed' and result['sha']==json.loads(checkpoint)['sha'] and result['complete'] is False
    assert saved_git_witness(root)==before and len(control['pushes'])==2
    state=json.loads(p.path.read_text());old=json.loads(checkpoint)
    assert state['status']==old['status'] and state['sha']==old['sha'] and state['ci']['status']=='failed'
    assert (p.private/'coordinator.json').read_bytes()==original


@pytest.mark.parametrize('bad', ['pending','api','main','unknown','fetch-origin','push-origin','tag-object','malformed-api','missing-object','lock'])
def test_saved_observe_never_promotes_or_unlocks_uncertain_attempt(release_fixture,monkeypatch,bad):
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    monkeypatch.setattr(module.publication,'load_ci',lambda:module.ci)
    if bad in ('pending','api'):control['retirement_bad']=bad
    if bad=='malformed-api':
        def malformed(*args,**kwargs):raise KeyError('controlled malformed CI payload')
        monkeypatch.setattr(module.ci,'strict_status',malformed)
    if bad=='missing-object':
        state=p.load();state['sha']='a'*40;module.publication.durable_json(p.path,state)
    if bad=='main':git(remote,'update-ref','refs/heads/main',prior)
    if bad=='unknown':
        state=p.load();state['status']='unknown';state.pop('ci',None);module.publication.durable_json(p.path,state)
    if bad=='fetch-origin':git(root,'remote','set-url','origin',str(root/'foreign.git'))
    if bad=='push-origin':git(root,'remote','set-url','--push','origin',str(root/'foreign.git'))
    if bad=='tag-object':
        state=p.load();state.update(phase='tag',ref='refs/tags/3.0.19',sha=prior,tag_object='a'*40)
        module.publication.durable_json(p.path,state)
    before=p.path.read_bytes();state_before=json.loads(before)
    if bad=='lock':
        monkeypatch.setattr(sys,'argv',['release-publication.py','observe'])
        with module.publication.publication_lock(p.private):assert module.publication.main()==1
        assert p.path.read_bytes()==before
    elif bad.endswith('origin'):
        with pytest.raises(module.Blocked):p.observe_saved()
        assert p.path.read_bytes()==before
    else:
        with module.publication.publication_lock(p.private):result=p.observe_saved()
        after=json.loads(p.path.read_text());assert after['status']==state_before['status']
        assert after['status']!='green' and result['complete'] is False
        if bad=='unknown':
            assert 'ci' not in after and result['status']=='unknown'
            with pytest.raises(module.Blocked):p.execute('branch',False,owner=json.loads(original)['intent_digest'])
        if bad in ('main','tag-object'):assert result['status']=='conflict'
        if bad in ('api','malformed-api','missing-object'):assert after['ci']['status']=='unknown' and result['status']=='unknown'
    assert len(control['pushes'])==2 and (p.private/'coordinator.json').read_bytes()==original


@pytest.mark.parametrize('field', ['repository','head_repository'])
def test_saved_observe_malformed_nested_ci_replaces_stale_green(release_fixture,monkeypatch,field):
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    state=p.load();state['last_observation']={'status':'green','complete':False};state['ci']={'status':'green','runs':[]}
    module.publication.durable_json(p.path,state)
    monkeypatch.setattr(module.publication,'load_ci',lambda:module.ci)
    api=module.ci.api
    def malformed(path,*args,**kwargs):
        value=api(path,*args,**kwargs);value[field]=None;return value
    monkeypatch.setattr(module.ci,'api',malformed)
    before=saved_git_witness(root)
    with module.publication.publication_lock(p.private):result=p.observe_saved()
    after=json.loads(p.path.read_text())
    assert result['status']=='unknown' and result['complete'] is False
    assert after['last_observation']['status']=='unknown' and after['ci']['status']=='unknown'
    assert all(after[key]==state[key] for key in ('status','ref','sha','old','origin','tag_object'))
    assert saved_git_witness(root)==before and len(control['pushes'])==2
    assert (p.private/'coordinator.json').read_bytes()==original


def test_same_version_failed_metadata_real_git_seal_preserves_version_and_archives(release_fixture,monkeypatch):
    import base64,hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    intent['kind']='minor';path.write_text(json.dumps(intent))
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    old=json.loads(original);original_sha=old['metadata_sha'];assert old['version']=='3.1.0'
    expected=hashlib.sha256(original).hexdigest()
    assert module.Runner(90,.01).rebind(path,expected,same_version=True)['rebound']
    assert module.Runner(90,.01).rebind(path,expected,same_version=True)['rebound']
    receipt=module.Runner(90,.01).run(path)
    assert receipt['complete'] and receipt['version']=='3.1.0'
    seal=receipt['metadata_sha'];implementation=intent['implementation_sha']
    assert git(root,'rev-parse',seal+'^')==implementation
    assert git(root,'rev-parse',seal+'^{tree}')==git(root,'rev-parse',implementation+'^{tree}')
    assert git(root,'show',seal+':ha-ops/config.yaml')==git(root,'show',original_sha+':ha-ops/config.yaml')
    assert git(root,'show',seal+':ha-ops/CHANGELOG.md')==git(root,'show',original_sha+':ha-ops/CHANGELOG.md')
    state=json.loads((p.private/'coordinator.json').read_text());archive=json.loads((p.private/state['lineage']['file']).read_text())
    assert base64.b64decode(archive['original'])==original and base64.b64decode(archive['checkpoint'])==checkpoint
    assert module.policy.recovery_seal(seal)['original']==original_sha


@pytest.mark.parametrize('bad',['pending','missing','cancelled','api','green','foreign-local-tag','archive','mode'])
def test_same_version_local_authority_refuses_changed_witness(release_fixture,monkeypatch,bad):
    import hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    runner=module.Runner(90,.01);runner.rebind(path,hashlib.sha256(original).hexdigest(),same_version=True)
    candidate=intent['implementation_sha'];runner.p.same_version_guard(candidate)
    if bad in ('pending','missing','cancelled','api'):control['retirement_bad']=bad
    elif bad=='green':control['red_metadata_sha']='0'*40
    elif bad=='foreign-local-tag':git(root,'tag','-a','3.0.20','-m','Foreign annotation')
    elif bad=='archive':
        value=json.loads((p.private/'coordinator.json').read_text());archive=p.private/value['lineage']['file'];archive.write_text('{}');archive.chmod(0o600)
    elif bad=='mode':
        with pytest.raises(module.Blocked):module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest())
        return
    with pytest.raises((ValueError,KeyError)):runner.p.same_version_guard(candidate)
    assert git(remote,'rev-parse','main')==json.loads(original)['metadata_sha']


@pytest.mark.parametrize('bad',['duplicate','case','abbreviated','message','tree','same-parent','metadata-restored','invalid-original','merge'])
def test_same_version_structural_seal_rejects_noncanonical_history(release_fixture,monkeypatch,bad):
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    old=json.loads(original);original_sha=old['metadata_sha']
    if bad=='metadata-restored':
        target=root/'ha-ops/config.yaml';raw=target.read_bytes();target.write_bytes(raw+b'# changed\n');git(root,'add','.');git(root,'commit','-m','Change metadata');target.write_bytes(raw);git(root,'add','.');git(root,'commit','-m','Restore endpoint')
    parent=git(root,'rev-parse','HEAD')
    if bad=='same-parent':git(root,'reset','--hard',original_sha);parent=original_sha
    provenance=original_sha if bad!='invalid-original' else intent['implementation_sha']
    trailer='Release-Recovery-For: '+provenance
    message=git(root,'log','-1','--format=%B',original_sha)+'\n\n'+trailer
    if bad=='duplicate':message+='\n'+trailer
    elif bad=='case':message=message.replace('Release-Recovery-For:','release-recovery-for:')
    elif bad=='abbreviated':message=message.replace(original_sha,original_sha[:12])
    elif bad=='message':message='Unreviewed business notes\n\n'+trailer
    elif bad=='tree':(root/'unreviewed.txt').write_text('not empty');git(root,'add','unreviewed.txt')
    if bad=='merge':
        seal=git(root,'commit-tree',git(root,'rev-parse','HEAD^{tree}'),'-p',parent,'-p',original_sha,'-m',message)
    else:
        git(root,'commit','--allow-empty','-m',message);seal=git(root,'rev-parse','HEAD')
    with pytest.raises(module.policy.ReleaseError):module.policy.check_release(parent,seal,True,False)


def test_same_version_lost_seal_response_reconciles_exact_single_child(release_fixture,monkeypatch):
    import hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest(),same_version=True)
    original_git=module.publication.Publication.git;interrupted=[]
    def command(self,*args):
        value=original_git(self,*args)
        if args[:2]==('commit','--allow-empty') and not interrupted:interrupted.append(True);raise KeyboardInterrupt()
        return value
    monkeypatch.setattr(module.publication.Publication,'git',command)
    with pytest.raises(KeyboardInterrupt):module.Runner(90,.01).run(path)
    seal=git(root,'rev-parse','HEAD');assert interrupted
    receipt=module.Runner(90,.01).run(path)
    assert receipt['metadata_sha']==seal and git(root,'rev-list','--count',intent['implementation_sha']+'..'+seal)=='1'


def test_same_version_hosted_public_authority_needs_no_private_coordinator(release_fixture,monkeypatch):
    import hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest(),same_version=True)
    receipt=module.Runner(90,.01).run(path);seal=receipt['metadata_sha']
    issued=list(control['pushes']);resumer=module.Runner(90,.01).p;resumer.execute('resume',False);assert control['pushes']==issued
    coordinator=p.private/'coordinator.json';retained=coordinator.read_bytes();coordinator.unlink()
    assert module.ci.recovery_public_guard(seal)['original']==json.loads(original)['metadata_sha']
    monkeypatch.setattr(module.github,'load_ci',lambda:module.ci)
    original_github_git=module.github.git
    monkeypatch.setattr(module.github,'git',lambda *args: 'git@github.com:'+module.github.REPO+'.git' if args==('remote','get-url','origin') else original_github_git(*args))
    monkeypatch.setattr(sys,'argv',['release-github.py','publish',receipt['version'],seal])
    monkeypatch.setenv('GITHUB_EVENT_NAME','workflow_dispatch');module.github.main()

    with pytest.raises(module.Blocked):p.same_version_guard(seal,tag=True)
    for phase in ('branch','tag','resume'):
        with pytest.raises(module.Blocked):module.publication.Publication(30,.01).execute(phase,False)
    for bad in ('pending','missing','cancelled','api'):
        control['retirement_bad']=bad
        with pytest.raises(ValueError):module.ci.recovery_public_guard(seal)
    control.pop('retirement_bad');saved=control['red_metadata_sha'];control['red_metadata_sha']='0'*40
    with pytest.raises(ValueError):module.ci.recovery_public_guard(seal)
    with pytest.raises(ValueError):module.github.main()
    control['red_metadata_sha']=saved
    original_git=module.ci.git
    def moved(*args):
        value=original_git(*args)
        if args[:2]==('ls-remote','origin'):return value.replace(seal+'\trefs/heads/main','0'*40+'\trefs/heads/main')
        return value
    monkeypatch.setattr(module.ci,'git',moved)
    with pytest.raises(ValueError):module.ci.recovery_public_guard(seal)
    module.publication.durable_json(coordinator,json.loads(retained))


def test_direct_pre_push_recovery_seal_cannot_use_structural_provenance_as_authority(release_fixture,monkeypatch):
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    old=json.loads(original);message=git(root,'log','-1','--format=%B',old['metadata_sha'])+'\n\nRelease-Recovery-For: '+old['metadata_sha']
    git(root,'commit','--allow-empty','-m',message);seal=git(root,'rev-parse','HEAD')
    wrapper=Path(os.environ['PATH'].split(os.pathsep)[0])/'python3'
    text=wrapper.read_text();assert "if args and Path(args[0]).name == 'release-ci.py':" in text
    wrapper.write_text(text.replace("if args and Path(args[0]).name == 'release-ci.py':","if args and Path(args[0]).name == 'release-ci.py' and '--recovery-local' not in args:"))
    result=subprocess.run([str(root/'.githooks/pre-push'),'origin',str(remote)],input='refs/heads/main '+seal+' refs/heads/main '+old['metadata_sha']+'\n',text=True,capture_output=True)
    assert result.returncode!=0 and 'owned coordinator' in result.stderr,result.stderr
    assert git(remote,'rev-parse','main')==old['metadata_sha']


@pytest.mark.parametrize('boundary',['before','after','foreign-before','foreign-after'])
def test_same_version_annotation_intent_recovers_only_exact_ref_object(release_fixture,monkeypatch,boundary):
    import hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest(),same_version=True)
    original_git=module.publication.Publication.git;events=[]
    def command(self,*args):
        if args[:2]==('update-ref','refs/tags/3.0.20') and len(args)==4 and not events:
            record=json.loads(self.path.read_text());events.append(record['tag_object'])
            assert record['annotation_intent']['object']==record['tag_object']==args[2]
            if boundary=='foreign-before':git(root,'tag','-a','3.0.20','-m','Foreign before effect')
            if boundary=='before':raise KeyboardInterrupt()
            value=original_git(self,*args)
            if boundary=='foreign-after':git(root,'tag','-f','-a','3.0.20','-m','Foreign after effect')
            raise KeyboardInterrupt()
        return original_git(self,*args)
    monkeypatch.setattr(module.publication.Publication,'git',command)
    with pytest.raises((KeyboardInterrupt,module.Blocked)):module.Runner(90,.01).run(path)
    assert len(events)==1;seal=git(root,'rev-parse','HEAD')
    if boundary.startswith('foreign'):
        foreign=git(root,'rev-parse','refs/tags/3.0.20');assert foreign!=events[0]
        with pytest.raises(module.Blocked):module.Runner(90,.01).run(path)
        assert git(root,'rev-parse','refs/tags/3.0.20')==foreign and not git(remote,'tag','--list','3.0.20')
    else:
        receipt=module.Runner(90,.01).run(path)
        assert receipt['metadata_sha']==seal and receipt['complete']
        assert git(root,'rev-parse','refs/tags/3.0.20')==events[0] and len(control['pushes'])==5
        assert git(root,'rev-list','--count',intent['implementation_sha']+'..'+seal)=='1'


def test_completed_same_version_receipt_does_not_capture_later_ordinary_branch(release_fixture,monkeypatch):
    import hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest(),same_version=True)
    receipt=module.Runner(90,.01).run(path);coordinator=p.private/'coordinator.json';retained=coordinator.read_bytes()
    original_runs=module.ci.push_runs;calls=[]
    def runs(sha,*args,**kwargs):calls.append(sha);return original_runs(sha,*args,**kwargs)
    monkeypatch.setattr(module.ci,'push_runs',runs)
    (root/'ordinary-follow-up.txt').write_text('Ordinary independent work\n');git(root,'add','.');git(root,'commit','-m','Ordinary follow-up')
    candidate=git(root,'rev-parse','HEAD');monkeypatch.setattr(sys,'argv',['publish-release','branch','--timeout','90','--poll','.01'])
    assert module.publication.main()==0
    assert git(remote,'rev-parse','main')==candidate and coordinator.read_bytes()==retained
    assert json.loads(original)['metadata_sha'] not in calls
    assert git(remote,'rev-parse','refs/tags/3.0.20^{}')==receipt['metadata_sha']


def test_explicit_published_successor_after_publisher_only_failure(release_fixture,monkeypatch):
    import base64,hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    intent['kind']='minor';path.write_text(json.dumps(intent));p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest(),same_version=True)
    original_runs=module.ci.push_runs;original_jobs=module.ci.attempt_jobs
    def runs(sha,*args,**kwargs):
        for row in original_runs(sha,*args,**kwargs):
            yield dict(row,conclusion='failure') if row['head_branch']=='3.1.0' else row
    def jobs(run,sha,ref,*args,**kwargs):
        rows=original_jobs(run,sha,ref,*args,**kwargs)
        if ref=='refs/tags/3.1.0':
            rows=[dict(row,status='completed',conclusion='failure' if row['name']=='publish' else 'success') for row in rows]
        return rows
    monkeypatch.setattr(module.ci,'push_runs',runs);monkeypatch.setattr(module.ci,'attempt_jobs',jobs)
    with pytest.raises(module.Failed):module.Runner(90,.01).run(path)
    oldraw=(p.private/'coordinator.json').read_bytes();oldstate=json.loads(oldraw);oldcheckpoint=p.path.read_bytes();C=oldstate['metadata_sha'];A=git(root,'rev-parse','refs/tags/3.1.0')
    assert oldstate['phase']=='tag' and oldstate['same_version'] and json.loads(oldcheckpoint)['ci']['status']=='failed'
    oldlineage=(p.private/oldstate['lineage']['file']).read_bytes()
    audit=json.loads((root/intent['review']).read_text());(root/'successor-fix.txt').write_text('Reviewed published successor repair\n');git(root,'add','.');git(root,'commit','-m','Published successor repair');D=git(root,'rev-parse','HEAD')
    intent.update(kind='patch',impact='Compatible publisher correction',notes='- Repair verified publisher failure without changing the prior release.',context='Explicit published successor',failed_predecessor='3.1.0',implementation_sha=D,review='.codex-audit/runs/published-fix/state.json',scope=['successor-fix.txt'])
    audit.update(run='published-fix',commit=D,reviewed_tree=git(root,'rev-parse','HEAD^{tree}'),commit_snapshot={'head':D,'status':[]},events=[{'type':'committed','commit':D}],task_paths=intent['scope']);review=root/intent['review'];review.parent.mkdir(parents=True);review.write_text(json.dumps(audit));path.write_text(json.dumps(intent))
    expected=hashlib.sha256(oldraw).hexdigest()
    for wrong in ('default','digest','kind','predecessor','reserved'):
        changed=dict(intent)
        if wrong=='kind':changed['kind']='minor'
        if wrong=='predecessor':changed['failed_predecessor']='3.0.19'
        path.write_text(json.dumps(changed))
        if wrong=='reserved':git(root,'tag','3.1.1')
        with pytest.raises(ValueError):module.Runner(90,.01).rebind(path,'0'*64 if wrong=='digest' else expected,published_successor=wrong!='default')
        if wrong=='reserved':git(root,'tag','-d','3.1.1')
        assert (p.private/'coordinator.json').read_bytes()==oldraw and p.path.read_bytes()==oldcheckpoint
    path.write_text(json.dumps(intent))
    assert module.main(['rebind','--published-successor','--intent',str(path),'--from-digest',expected,'--timeout','90','--poll','.01'])==0
    assert module.Runner(90,.01).rebind(path,expected,published_successor=True)['rebound']
    assert p.path.read_bytes()==oldcheckpoint
    new=json.loads((p.private/'coordinator.json').read_text());archive=json.loads((p.private/new['lineage']['file']).read_text())
    assert base64.b64decode(archive['original'])==oldraw and base64.b64decode(archive['checkpoint'])==oldcheckpoint and base64.b64decode(archive['original_lineage'])==oldlineage
    control['hosted_predecessor']=dict(ref='refs/tags/3.1.0',sha=C,tag_object=A);hosted_api(release_fixture,monkeypatch)
    prepare=module.Runner.prepare_metadata
    for location in ('local','remote'):
        issued=[]
        def reserved(self):
            if not issued:
                git(root if location=='local' else remote,'update-ref','refs/tags/3.1.1',D);issued.append(True)
            return prepare(self)
        monkeypatch.setattr(module.Runner,'prepare_metadata',reserved)
        with pytest.raises(module.Blocked,match='requested patch version|became reserved'):module.Runner(90,.01).run(path)
        assert issued and 'version: "3.1.0"' in (root/'ha-ops/config.yaml').read_text() and '## 3.1.2' not in (root/'ha-ops/CHANGELOG.md').read_text()
        git(root if location=='local' else remote,'update-ref','-d','refs/tags/3.1.1')
    monkeypatch.setattr(module.Runner,'prepare_metadata',prepare)
    receipt=module.Runner(90,.01).run(path)
    assert receipt['complete'] and receipt['version']=='3.1.1' and git(remote,'rev-parse','refs/tags/3.1.0')==A
    assert (p.private/oldstate['lineage']['file']).read_bytes()==oldlineage


def test_repository_recovery_guard_actual_two_fetch_checkout_uses_raw_remote_annotation(release_fixture,monkeypatch):
    import hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    intent['kind']='minor';path.write_text(json.dumps(intent));p,original,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    module.Runner(90,.01).rebind(path,hashlib.sha256(original).hexdigest(),same_version=True);receipt=module.Runner(90,.01).run(path)
    C=receipt['metadata_sha'];A=git(root,'rev-parse','refs/tags/3.1.0');checkout=root.parent/'downcast-checkout';checkout.mkdir()
    git(checkout,'init');git(checkout,'remote','add','origin',str(remote));git(checkout,'fetch','--prune','--no-recurse-submodules','origin','+refs/heads/*:refs/remotes/origin/*','+refs/tags/*:refs/tags/*')
    assert git(checkout,'rev-parse','refs/tags/3.1.0')==A
    git(checkout,'fetch','--no-tags','--prune','--no-recurse-submodules','origin','+'+C+':refs/tags/3.1.0');git(checkout,'checkout','--detach','refs/tags/3.1.0');monkeypatch.chdir(checkout)
    assert git(checkout,'cat-file','-t','refs/tags/3.1.0')=='commit'
    assert module.ci.recovery_public_guard(C,expected_annotation=A)['annotation']==A
    with pytest.raises(ValueError):module.ci.recovery_public_guard(C,expected_annotation='0'*40)
    assert git(remote,'rev-parse','refs/tags/3.1.0')==A and git(checkout,'rev-parse','refs/tags/3.1.0')==C


def test_publisher_only_failure_is_recovery_specific_and_strict():
    module=load_runner();ci=module.ci
    row=dict(workflow=ci.NATIVE,ref='refs/tags/3.1.0',lifecycle='completed',conclusion='failure',jobs=[dict(name=n,status='completed',conclusion='failure' if n=='publish' else 'success') for n in ('topology','wrapper-contract','publish')])
    state=dict(status='failed',profile='combined-v1',runs=[row]);assert not ci.definitively_failed(state) and ci.recovery_predecessor_failed(state)
    assert ci.publisher_only_failed(state)
    other=json.loads(json.dumps(state));other['runs'][0]['jobs'][0]['conclusion']='failure';assert not ci.publisher_only_failed(other) and ci.definitively_failed(other)
    for field,value in [('status','pending'),('profile','unknown')]:
        changed=dict(state,**{field:value});assert not ci.recovery_predecessor_failed(changed)
    for status,conclusion in [('in_progress',None),('completed','cancelled'),('completed','success')]:
        changed=json.loads(json.dumps(state));changed['runs'][0]['jobs'][2].update(status=status,conclusion=conclusion);assert not ci.recovery_predecessor_failed(changed)



def subject_state_snapshot(root, private):
    return ((root / '.git/index').read_bytes(), git(root, 'rev-parse', 'HEAD'), git(root, 'show-ref'),
            [(str(p.relative_to(private)), p.read_bytes(), stat.S_IMODE(p.stat().st_mode)) for p in sorted(private.rglob('*')) if p.is_file()])


@pytest.mark.parametrize('status', ['active', 'complete'])
def test_oversized_direct_runner_refuses_before_method_effects(release_fixture, monkeypatch, status):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    runner = module.Runner(30, .01)  # Existing constructor creates private storage; snapshot only afterward.
    old = dict(schema=1, status=status, phase='complete' if status == 'complete' else 'admit', root=str(root),
               gitdir=str(root / '.git'), origin=module.publication.ORIGIN, intent=dict(intent),
               review_digest='a' * 64, workflow='b' * 64, version='3.1.2', metadata_sha=prior)
    old['intent_digest'] = module.digest({k: old[k] for k in ('intent', 'review_digest', 'origin', 'workflow')})
    if status == 'complete':
        old['receipt'] = dict(complete=True, blockers=[], **{k: old[k] for k in ('intent_digest', 'review_digest', 'version', 'metadata_sha')})
    module.publication.durable_json(runner.path, old)
    intent['notes'] = '- ' + 'A' * 73; path.write_text(json.dumps(intent))
    before = subject_state_snapshot(root, runner.p.private)
    def forbidden(*args, **kwargs): raise AssertionError('invalid admission reached authentication or lock')
    monkeypatch.setattr(module.publication, 'release_token', forbidden)
    monkeypatch.setattr(module.publication, 'publication_lock', forbidden)
    for action in (lambda: runner.run(path), lambda: runner.rebind(path, 'a' * 64)):
        with pytest.raises(module.Blocked, match='length 73 exceeds limit 72; rephrase'): action()
        assert subject_state_snapshot(root, runner.p.private) == before
    assert control['requests'] == [] and control['pushes'] == []


def test_historical_long_subject_journal_observation_and_publisher_guard_are_read_only(release_fixture):
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    runner = module.Runner(30, .01)
    historical = dict(intent, notes='- ' + 'A' * 87)
    state = dict(schema=1, status='complete', phase='complete', root=str(root), gitdir=str(root / '.git'),
                 origin=module.publication.ORIGIN, intent=historical, review_digest='a' * 64,
                 workflow='b' * 64, version='3.1.2', metadata_sha=prior)
    state['intent_digest'] = module.digest({k: state[k] for k in ('intent', 'review_digest', 'origin', 'workflow')})
    state['receipt'] = dict(complete=True, blockers=[], **{k: state[k] for k in ('intent_digest', 'review_digest', 'version', 'metadata_sha')})
    module.publication.durable_json(runner.path, state)
    before = subject_state_snapshot(root, runner.p.private)
    for action in ('status', 'inspect'):
        result = subprocess.run([str(root / 'release-runner'), action], cwd=root, text=True, capture_output=True, timeout=5)
        assert result.returncode == 0, result.stderr
        assert json.loads(result.stdout)['complete']
        assert subject_state_snapshot(root, runner.p.private) == before
    assert runner.load()['intent']['notes'] == historical['notes']
    module.publication.coordinator_guard(runner.p.private)
    assert subject_state_snapshot(root, runner.p.private) == before
    with pytest.raises(module.Blocked, match='length 87'):
        module.validate_intent(historical)
    assert control['requests'] == [] and control['pushes'] == []


def test_historical_long_failed_metadata_identity_rebind_remains_strict_for_new_input(release_fixture, monkeypatch):
    import hashlib
    module, root, remote, intent, path, prior, old_tag, control = release_fixture
    intent['notes'] = '- ' + 'A' * 87; path.write_text(json.dumps(intent))
    # Reproduce an already-issued legacy journal with the old producer in this fixture only.
    with monkeypatch.context() as legacy:
        legacy.setattr(module, 'validate_intent', module.validate_intent_structure)
        legacy.setattr(module.metadata, 'subject', lambda notes: module.metadata.extract_subject(notes)[:72])
        p, original, checkpoint = failed_metadata_fixture(release_fixture, monkeypatch)
    runner = module.Runner(30, .01); before = subject_state_snapshot(root, p.private)
    with pytest.raises(module.Blocked, match='length 87'):
        runner.rebind(path, hashlib.sha256(original).hexdigest())
    assert subject_state_snapshot(root, p.private) == before
    intent['notes'] = '- Admit a valid replacement without changing historical notes.'; path.write_text(json.dumps(intent))
    calls = []
    reconstruct = module.metadata.historical_commit_message
    def historical_identity(*args):
        calls.append(args); return reconstruct(*args)
    monkeypatch.setattr(module.metadata, 'historical_commit_message', historical_identity)
    # Historical identity remains verifiable, but existing business-intent immutability still refuses changed notes.
    with pytest.raises(module.Blocked, match='rebind business intent changed: notes'):
        runner.rebind(path, hashlib.sha256(original).hexdigest())
    assert calls and calls[0][2] == '- ' + 'A' * 87
    assert subject_state_snapshot(root, p.private) == before
    assert runner.path.read_bytes() == original and p.path.read_bytes() == checkpoint



def test_structured_subject_uses_same_effective_extraction_and_keeps_other_policy():
    module = load_runner()
    intent = dict(schema=1, kind='patch', impact='Compatible maintenance', context='Schema-only subject proof',
                  implementation_sha='a' * 40, review='.codex-audit/runs/fixture/state.json', scope=['release'], owned_branches=[])
    for notes in ('- ' + 'A' * 72, '-* \n- ' + 'A' * 72 + '\n- ' + 'B' * 300, '- Keep  interior   spaces unchanged.'):
        assert module.validate_intent(dict(intent, notes=notes))['notes'] == notes
    with pytest.raises(module.Blocked, match='length 73 exceeds limit 72; rephrase'):
        module.validate_intent(dict(intent, notes='-* \n- ' + 'A' * 73))
    with pytest.raises(module.Blocked, match='must not inject'):
        module.validate_intent(dict(intent, notes='-* \n- Release-Type: invalid injected title'))
    with pytest.raises(module.Blocked, match='substantive English'):
        module.validate_intent(dict(intent, notes='- Кириллица remains forbidden by existing policy.'))


def closeout_fixture(fixture, *, original_edit=None, two=False):
    module, root, remote, intent, path, prior, old_tag, control = fixture
    backlog = '- 83. [TODO] Preserve the exact title\n  - Plan and acceptance: [Assignment](docs/status-plan-4.2.md).\n  - Qualification: [Other](docs/qualification.md).\n'
    assignment = '# Assignment\n\nStatus: TODO; decisions complete, feature not implemented. Checked December 29,\n2026. Preserve all remaining text.\n'
    (root/'docs').mkdir(exist_ok=True)
    files = {'Backlog.md':backlog,'docs/status-plan-4.2.md':assignment,'docs/qualification.md':'# Evidence\n'}
    if original_edit: original_edit(files)
    for name, value in files.items(): (root/name).write_text(value)
    git(root,'add','.');git(root,'commit','-m','Original accepted task context')
    original=git(root,'rev-parse','HEAD');audit_path=root/intent['review'];audit=json.loads(audit_path.read_text())
    audit.update(task='Complete Task 83',intent=dict(goal='Implement task 83 using docs/status-plan-4.2.md and docs/qualification.md',scope=[]),commit=original,reviewed_tree=git(root,'rev-parse','HEAD^{tree}'),commit_snapshot=dict(head=original,status=[]),events=[dict(type='committed',commit=original)])
    audit_path.write_text(json.dumps(audit))
    (root/'Backlog.md').write_text(files['Backlog.md'].replace('[TODO]','[DONE]',1))
    if two:git(root,'add','.');git(root,'commit','-m','Close task marker')
    (root/'docs/status-plan-4.2.md').write_text(files['docs/status-plan-4.2.md'].replace('Status: TODO; decisions complete, feature not implemented. Checked','Status: IMPLEMENTED; locally and in Lab verified. Checked',1))
    git(root,'add','.');git(root,'commit','-m','Close assignment status')
    intent.update(implementation_sha=git(root,'rev-parse','HEAD'),scope=['Backlog.md','docs/status-plan-4.2.md','implementation.txt']);path.write_text(json.dumps(intent))
    return original,audit_path


@pytest.mark.parametrize('two',[False,True])
def test_status_closeout_exact_linear_task_identity_and_proof(release_fixture,two):
    m,root,_,intent,_,_,_,_=release_fixture;original,audit=closeout_fixture(release_fixture,two=two)
    before=audit.read_bytes();runner=m.Runner(90,.01);rd,tree,proof=runner.review_details(intent)
    assert proof['task']=='83' and proof['assignment']=='docs/status-plan-4.2.md' and len(proof['commits'])==(2 if two else 1)
    assert tree==git(root,'rev-parse','HEAD^{tree}') and proof['reviewed_sha']==original
    exact=dict(intent,implementation_sha=original,scope=['implementation.txt'])
    assert runner.review(exact)==(rd,git(root,'rev-parse',original+'^{tree}'))
    assert runner.review_details(intent)[2]==proof and audit.read_bytes()==before


@pytest.mark.parametrize('bad',['scope-extra','scope-missing','replace','other-file','date','prose','title','newline','eof','mode','symlink','delete','rename','add','submodule','empty','merge','revert','version','backwards','task','goal','missing-label','duplicate-label','duplicate-row','fenced-backlog','candidate-label','qualification-label','fenced-status','ledger','report','active','snapshot','event'])
def test_status_closeout_rejects_full_unsafe_class_before_effects(release_fixture,bad):
    m,root,_,intent,path,_,_,control=release_fixture
    def edit(files):
        if bad=='missing-label':files['Backlog.md']=files['Backlog.md'].replace('Plan and acceptance:','Other:')
        if bad=='duplicate-label':files['Backlog.md']+='  - Plan and acceptance: [Again](docs/status-plan-4.2.md).\n'
        if bad=='duplicate-row':files['Backlog.md']+='- 83. [TODO] Duplicate\n'
        if bad=='candidate-label':files['Backlog.md']=files['Backlog.md'].replace('Plan and acceptance:','Other:')
        if bad=='qualification-label':files['Backlog.md']=files['Backlog.md'].replace('Qualification:','Plan and acceptance:')
        if bad=='fenced-backlog':files['Backlog.md']='```\n'+files['Backlog.md']+'```\n'
        if bad=='fenced-status':files['docs/status-plan-4.2.md']='# Assignment\n\n```\n'+files['docs/status-plan-4.2.md'].split('\n\n')[1]+'```\n'
    original,audit_path=closeout_fixture(release_fixture,original_edit=edit)
    good_candidate=intent['implementation_sha']
    audit=json.loads(audit_path.read_text())
    if bad=='scope-extra':intent['scope'].append('docs/qualification.md')
    elif bad=='scope-missing':intent['scope'].remove('Backlog.md')
    elif bad=='task':audit['task']='Task 84'
    elif bad=='goal':audit['intent']['goal']='Task 83 without assignment claim'
    elif bad=='ledger':audit['test_results']=[]
    elif bad=='report':audit['round_reports']['tester-failure']['findings']=[{}]
    elif bad=='active':audit['active_roles']={'developer':{}}
    elif bad=='snapshot':audit['commit_snapshot']['status']=['dirty']
    elif bad=='event':audit['events']=[]
    elif bad not in ('missing-label','duplicate-label','duplicate-row','qualification-label','fenced-status','fenced-backlog'):
        git(root,'reset','--hard',original)
        plan=root/'docs/status-plan-4.2.md';backlog=root/'Backlog.md'
        if bad in ('other-file','replace'):(root/'implementation.txt').write_text('unsafe\n')
        elif bad=='date':plan.write_text(plan.read_text().replace('December 29','December 30'))
        elif bad=='prose':plan.write_text(plan.read_text()+'Added prose\n')
        elif bad=='title':backlog.write_text(backlog.read_text().replace('exact title','other title'))
        elif bad=='newline':plan.write_bytes(plan.read_bytes().replace(b'\n',b'\r\n'))
        elif bad=='eof':plan.write_bytes(plan.read_bytes().rstrip(b'\n'))
        elif bad=='mode':plan.chmod(0o755)
        elif bad=='symlink':plan.unlink();plan.symlink_to('qualification.md')
        elif bad=='delete':plan.unlink()
        elif bad=='rename':plan.rename(root/'docs/renamed.md')
        elif bad=='add':(root/'docs/new.md').write_text('new')
        elif bad=='submodule':git(root,'update-index','--add','--cacheinfo','160000',original,'extra-module')
        elif bad=='version':backlog.write_text(backlog.read_text().replace('[TODO]','[DONE 9.0.0]'))
        elif bad=='candidate-label':backlog.write_text(backlog.read_text().replace('Other:','Plan and acceptance:').replace('[TODO]','[DONE]'))
        elif bad in ('revert','backwards'):
            backlog.write_text(backlog.read_text().replace('[TODO]','[DONE]') if bad=='backwards' else 'unsafe\n');git(root,'add','.');git(root,'commit','-m','Unsafe intermediate');git(root,'checkout',original,'--','Backlog.md')
        git(root,'add','.')
        git(root,'commit','--allow-empty','-m','Unsupported closeout')
        if bad=='replace':git(root,'replace',git(root,'rev-parse','HEAD'),good_candidate)
        if bad=='merge':
            tree=git(root,'rev-parse','HEAD^{tree}');sha=git(root,'commit-tree',tree,'-p',git(root,'rev-parse','HEAD'),'-p',original,'-m','Merge');git(root,'reset','--hard',sha)
        intent['implementation_sha']=git(root,'rev-parse','HEAD')
    audit_path.write_text(json.dumps(audit));path.write_text(json.dumps(intent));before=audit_path.read_bytes();refs=git(root,'show-ref');index=(root/'.git/index').read_bytes()
    runner=m.Runner(90,.01)
    with pytest.raises(m.Blocked):runner.review(intent)
    assert audit_path.read_bytes()==before and git(root,'show-ref')==refs and (root/'.git/index').read_bytes()==index
    assert not runner.path.exists() and control['pushes']==[]


def test_status_closeout_complete_repeat_and_provenance_tampering(release_fixture):
    m,root,_,intent,path,_,_,control=release_fixture;_,audit=closeout_fixture(release_fixture)
    before=audit.read_bytes();receipt=m.Runner(90,.01).run(path)
    assert receipt['complete'] and receipt['status_closeout']['candidate_sha']==intent['implementation_sha']
    assert m.Runner(90,.01).run(path)==receipt and len(control['pushes'])==3 and audit.read_bytes()==before
    git(root,'checkout','-b','later-after-closeout')
    (root/'unrelated.txt').write_text('Later unrelated work\n');git(root,'add','.');git(root,'commit','-m','Later independent task')
    assert m.Runner(90,.01).run(path)==receipt and len(control['pushes'])==3
    journal=root/'.git/ha-ops-publication/coordinator.json';raw=journal.read_bytes();state=json.loads(raw)
    for mutation in ('remove','extra','change','receipt','strip-redigest'):
        changed=json.loads(raw)
        if mutation=='remove':del changed['status_closeout']
        elif mutation=='extra':changed['status_closeout']['extra']=True
        elif mutation=='change':changed['status_closeout']['candidate_sha']='a'*40
        elif mutation=='receipt':del changed['receipt']['status_closeout']
        else:
            del changed['status_closeout'];del changed['receipt']['status_closeout']
            changed['intent_digest']=m.digest({k:changed[k] for k in ('intent','review_digest','origin','workflow')})
            changed['receipt']['intent_digest']=changed['intent_digest']
        journal.write_text(json.dumps(changed))
        with pytest.raises(m.Blocked):m.Runner(90,.01).run(path)
        assert len(control['pushes'])==3
    journal.write_bytes(raw)


@pytest.mark.parametrize('shape',['crlf','no-eof','in-progress'])
def test_status_closeout_preserves_original_byte_style(release_fixture,shape):
    m,root,_,intent,_,_,_,_=release_fixture
    def edit(files):
        if shape=='in-progress':files['Backlog.md']=files['Backlog.md'].replace('[TODO]','[IN_PROGRESS]')
        for path in ('Backlog.md','docs/status-plan-4.2.md'):
            if shape=='crlf':files[path]=files[path].replace('\n','\r\n')
            if shape=='no-eof':files[path]=files[path].rstrip('\n')
    closeout_fixture(release_fixture,original_edit=edit)
    if shape=='in-progress':
        p=root/'Backlog.md';p.write_bytes(p.read_bytes().replace(b'[IN_PROGRESS]',b'[DONE]'));git(root,'add','.');git(root,'commit','-m','Close in progress task');intent['implementation_sha']=git(root,'rev-parse','HEAD')
    proof=m.Runner(90,.01).review_details(intent)[2]
    assert proof['task']=='83'


@pytest.mark.parametrize('change',['remove','mutate','extra'])
def test_status_closeout_interrupted_resume_recomputes_proof(release_fixture,monkeypatch,change):
    m,root,_,intent,path,_,_,control=release_fixture;closeout_fixture(release_fixture)
    original=m.Runner.qualify
    def stop(self):raise OSError('Interrupted before qualification')
    monkeypatch.setattr(m.Runner,'qualify',stop)
    with pytest.raises(OSError):m.Runner(90,.01).run(path)
    runner=m.Runner(90,.01);raw=runner.path.read_bytes();state=json.loads(raw)
    if change=='remove':del state['status_closeout']
    elif change=='extra':state['status_closeout']['unexpected']=True
    else:state['status_closeout']['candidate_tree']='a'*40
    # Even a self-consistent rewritten digest must not replace fresh Git evidence.
    identity={k:state[k] for k in ('intent','review_digest','origin','workflow')}
    if 'status_closeout' in state:identity['status_closeout']=state['status_closeout']
    state['intent_digest']=m.digest(identity);runner.path.write_text(json.dumps(state))
    with pytest.raises(m.Blocked):m.Runner(90,.01).run(path)
    assert not control['pushes']
    runner.path.write_bytes(raw);monkeypatch.setattr(m.Runner,'qualify',original)
    assert m.Runner(90,.01).run(path)['complete']
    assert len(control['pushes'])==3


def test_status_closeout_rebind_preserves_original_and_distinct_review_identity(release_fixture):
    import hashlib, base64
    m,root,remote,intent,path,_,_,_=release_fixture;original,audit=closeout_fixture(release_fixture)
    runner=m.Runner(90,.01);old=dict(intent,implementation_sha=original,scope=['implementation.txt'])
    rd,tree=runner.review(old);workflow=runner.workflow(original)
    identity=m.digest(dict(intent=old,review_digest=rd,origin=str(remote),workflow=workflow))
    runner.state=dict(schema=1,status='active',phase='admit',root=str(root),gitdir=str(runner.p.gitdir),origin=str(remote),intent=old,intent_digest=identity,review_digest=rd,implementation_tree=tree,workflow=workflow,created=m.timestamp())
    runner.save();raw=runner.path.read_bytes();expected=hashlib.sha256(raw).hexdigest();before=audit.read_bytes()
    assert runner.rebind(path,expected)['rebound']
    state=json.loads(runner.path.read_text());assert state['status_closeout']['reviewed_sha']==original
    assert state['implementation_tree']==git(root,'rev-parse','HEAD^{tree}')
    archive=json.loads((runner.p.private/state['lineage']['file']).read_text())
    assert base64.b64decode(archive['original'])==raw and audit.read_bytes()==before
    assert runner.rebind(path,expected)['rebound']


def test_status_closeout_rejects_tag_object_candidate_without_implicit_peeling(release_fixture):
    m,root,_,intent,_,_,_,control=release_fixture;closeout_fixture(release_fixture)
    git(root,'tag','-a','candidate-pointer','-m','Not a direct commit object')
    intent['implementation_sha']=git(root,'rev-parse','candidate-pointer')
    with pytest.raises(m.Blocked):m.Runner(90,.01).review(intent)
    assert control['pushes']==[]


def test_status_closeout_historical_exact_receipt_keeps_original_replay_semantics(release_fixture):
    m,root,_,intent,path,_,_,control=release_fixture
    receipt=m.Runner(90,.01).run(path);assert 'status_closeout' not in receipt
    git(root,'checkout','-b','later-unrelated-work')
    (root/'later.txt').write_text('Unrelated later branch\n');git(root,'add','.');git(root,'commit','-m','Later ordinary work')
    assert m.Runner(90,.01).run(path)==receipt and len(control['pushes'])==3


CLOSEOUT_OLD='Status: TODO; decisions complete, feature not implemented. Checked'
CLOSEOUT_NEW='Status: IMPLEMENTED; locally and in Lab verified. Checked'

def test_heading_prose_must_not_qualify_as_assignment_status(release_fixture):
 m,root,_,intent,_,_,_,control=release_fixture
 def edit(files):files['docs/status-plan-4.2.md']=files['docs/status-plan-4.2.md'].replace('# Assignment','# '+CLOSEOUT_OLD+' assignment title')
 original,audit=closeout_fixture(release_fixture,original_edit=edit)
 raw=(root/'docs/status-plan-4.2.md').read_text()
 assert raw.startswith('# '+CLOSEOUT_NEW) and '\n\n'+CLOSEOUT_OLD in raw
 with pytest.raises(m.Blocked):m.Runner(90,.01).review(intent)

def raw_git(root,*args,raw=None):
 return subprocess.run(['git','-C',str(root),*args],input=raw,capture_output=True,check=True).stdout

def test_duplicate_tree_entry_cannot_hide_product_edit(release_fixture):
 m,root,_,intent,_,_,_,control=release_fixture
 original,audit=closeout_fixture(release_fixture)
 good=intent['implementation_sha'];tree=git(root,'rev-parse',good+'^{tree}')
 raw=raw_git(root,'cat-file','tree',tree)
 malicious=raw_git(root,'hash-object','-w','--stdin',raw=b'UNREVIEWED PRODUCT BYTES\n').strip()
 # Prefix a second implementation.txt entry; recognizer's dict silently overwrites it.
 duplicate=b'100644 implementation.txt\0'+bytes.fromhex(malicious.decode())
 forged=raw_git(root,'hash-object','--literally','-t','tree','-w','--stdin',raw=duplicate+raw).strip().decode()
 commit=git(root,'commit-tree',forged,'-p',original,'-m','Status with hidden duplicate product entry')
 intent['implementation_sha']=commit
 assert raw_git(root,'ls-tree',forged).count(b'implementation.txt')==2
 with pytest.raises(m.Blocked):m.Runner(90,.01).review(intent)

def test_implemented_assignment_body_example_cannot_be_status_transition(release_fixture):
 m,root,_,intent,_,_,_,control=release_fixture
 def edit(files):files['docs/status-plan-4.2.md']=files['docs/status-plan-4.2.md'].replace(CLOSEOUT_OLD,CLOSEOUT_NEW)+'\nExample: '+CLOSEOUT_OLD+' for reference only.\n'
 closeout_fixture(release_fixture,original_edit=edit)
 raw=(root/'docs/status-plan-4.2.md').read_text()
 assert '\n\n'+CLOSEOUT_NEW in raw and 'Example: '+CLOSEOUT_NEW in raw
 with pytest.raises(m.Blocked):m.Runner(90,.01).review(intent)

def test_complete_stripped_proof_and_mutated_audit_cannot_enter_legacy_return(release_fixture):
 m,root,_,intent,path,_,_,control=release_fixture
 original,audit_path=closeout_fixture(release_fixture)
 receipt=m.Runner(90,.01).run(path)
 assert receipt['complete'] and 'status_closeout' in receipt
 journal=root/'.git/ha-ops-publication/coordinator.json';state=json.loads(journal.read_text())
 del state['status_closeout'];del state['receipt']['status_closeout']
 state['intent_digest']=m.digest({k:state[k] for k in ('intent','review_digest','origin','workflow')})
 state['receipt']['intent_digest']=state['intent_digest'];journal.write_text(json.dumps(state))
 # Invalid original ledger must still fail; changing this single identity field is not a new audit.
 audit=json.loads(audit_path.read_text());audit['commit']=intent['implementation_sha'];audit_path.write_text(json.dumps(audit))
 with pytest.raises(m.Blocked):m.Runner(90,.01).run(path)

def test_legacy_exact_completed_receipt_does_not_newly_require_live_audit(release_fixture):
 m,root,_,intent,path,_,_,control=release_fixture
 receipt=m.Runner(90,.01).run(path)
 assert receipt['complete'] and 'status_closeout' not in receipt
 (root/intent['review']).unlink()
 assert m.Runner(90,.01).run(path)==receipt


def test_closeout_valid_tree_directory_slash_order(release_fixture):
    m,root,_,intent,_,_,_,_=release_fixture
    def edit(files):files.update({'docs.txt':'Before docs directory\n','docs0':'After docs directory\n'})
    original,_=closeout_fixture(release_fixture,original_edit=edit)
    names=git(root,'ls-tree','--name-only',original).splitlines()
    assert names.index('docs.txt') < names.index('docs') < names.index('docs0')
    assert m.Runner(90,.01).review_details(intent)[2]['mechanically_qualified']


@pytest.mark.parametrize('bad',['adjacent-duplicate','order','truncated','empty-name','dot-name','slash-name','mode','zero-oid'])
def test_closeout_malformed_raw_tree_records_refuse(release_fixture,bad):
    m,root,_,intent,_,_,_,_=release_fixture;original,_=closeout_fixture(release_fixture)
    raw=raw_git(root,'cat-file','tree',git(root,'rev-parse',intent['implementation_sha']+'^{tree}'))
    records=[];offset=0
    while offset<len(raw):
        end=raw.index(b'\0',offset)+21;records.append(raw[offset:end]);offset=end
    if bad=='adjacent-duplicate':records.insert(0,records[0])
    elif bad=='order':records[0],records[1]=records[1],records[0]
    elif bad=='truncated':records[-1]=records[-1][:-1]
    elif bad=='zero-oid':records[0]=records[0][:-20]+b'\0'*20
    else:
        mode,name=records[0][:-21].split(b' ',1)
        if bad=='mode':mode=b'040000'
        elif bad=='empty-name':name=b''
        elif bad=='dot-name':name=b'.'
        else:name=b'slash/name'
        records[0]=mode+b' '+name+b'\0'+records[0][-20:]
    tree=raw_git(root,'hash-object','--literally','-t','tree','-w','--stdin',raw=b''.join(records)).strip().decode()
    intent['implementation_sha']=git(root,'commit-tree',tree,'-p',original,'-m','Malformed unsupported tree')
    with pytest.raises(m.Blocked):m.Runner(90,.01).review(intent)


@pytest.mark.parametrize('actual_old',[False,True])
def test_closeout_status_span_preserves_historical_heading_and_body(release_fixture,actual_old):
    m,root,_,intent,_,_,_,_=release_fixture
    def edit(files):
        p='docs/status-plan-4.2.md'
        files[p]=files[p].replace('# Assignment','# '+CLOSEOUT_OLD+' title')+'\nHistorical '+CLOSEOUT_OLD+' body\n'
        if not actual_old:
            offset=files[p].index('\n\n'+CLOSEOUT_OLD)+2
            files[p]=files[p][:offset]+CLOSEOUT_NEW+files[p][offset+len(CLOSEOUT_OLD):]
    original,_=closeout_fixture(release_fixture,original_edit=edit)
    git(root,'reset','--hard',original)
    plan=root/'docs/status-plan-4.2.md';before=plan.read_bytes()
    if actual_old:
        offset=before.index(b'\n\n'+CLOSEOUT_OLD.encode())+2
        plan.write_bytes(before[:offset]+CLOSEOUT_NEW.encode()+before[offset+len(CLOSEOUT_OLD):])
    else:intent['scope'].remove('docs/status-plan-4.2.md')
    backlog=root/'Backlog.md';backlog.write_bytes(backlog.read_bytes().replace(b'[TODO]',b'[DONE]',1))
    git(root,'add','.');git(root,'commit','-m','Only actual status spans')
    intent['implementation_sha']=git(root,'rev-parse','HEAD')
    assert m.Runner(90,.01).review_details(intent)[2]['mechanically_qualified']
    assert plan.read_bytes().startswith(b'# '+CLOSEOUT_OLD.encode())
    assert b'Historical '+CLOSEOUT_OLD.encode()+b' body' in plan.read_bytes()


def test_recursive_failed_seal_rebind_reaches_actual_publisher_closure(release_fixture,monkeypatch):
    import base64,hashlib
    module,root,remote,intent,path,prior,old_tag,control=release_fixture
    p,ordinary,checkpoint=failed_metadata_fixture(release_fixture,monkeypatch)
    ordinary_sha=json.loads(ordinary)['metadata_sha'];business=git(root,'log','-1','--format=%B',ordinary_sha)
    red={ordinary_sha};status=module.ci.strict_status;publish=module.Runner.publish
    def statuses(ref,sha,runs,remaining=lambda:15,observations=None):
        saved=control.get('red_metadata_sha');control['red_metadata_sha']=sha if sha in red else None
        try:return status(ref,sha,runs,remaining,observations=observations)
        finally:control['red_metadata_sha']=saved
    def publication(self,gate,sha,**kwargs):
        if gate=='metadata-publication' and len(red)==1:red.add(sha)
        return publish(self,gate,sha,**kwargs)
    monkeypatch.setattr(module.ci,'strict_status',statuses);monkeypatch.setattr(module.Runner,'publish',publication)
    module.Runner(90,.01).rebind(path,hashlib.sha256(ordinary).hexdigest(),same_version=True)
    with pytest.raises(module.Failed):module.Runner(90,.01).run(path)
    raw=(p.private/'coordinator.json').read_bytes();old=json.loads(raw);failed=old['metadata_sha'];prior_lineage=(p.private/old['lineage']['file']).read_bytes()
    audit=json.loads((root/intent['review']).read_text())
    (root/'second-fix.txt').write_text('Second independently reviewed repair\n');git(root,'add','second-fix.txt');git(root,'commit','-m','Second repair')
    candidate=git(root,'rev-parse','HEAD');intent.update(implementation_sha=candidate,review='.codex-audit/runs/second-fix/state.json',scope=['second-fix.txt'])
    audit.update(run='second-fix',commit=candidate,reviewed_tree=git(root,'rev-parse','HEAD^{tree}'),commit_snapshot={'head':candidate,'status':[]},events=[{'type':'committed','commit':candidate}],task_paths=intent['scope'])
    target=root/intent['review'];target.parent.mkdir(parents=True);target.write_text(json.dumps(audit));path.write_text(json.dumps(intent))
    expected=hashlib.sha256(raw).hexdigest();runner=module.Runner(90,.01)
    assert runner.rebind(path,expected,same_version=True)['rebound']
    assert module.Runner(90,.01).rebind(path,expected,same_version=True)['rebound']
    current=json.loads((p.private/'coordinator.json').read_text());archive_path=p.private/current['lineage']['file'];archive=json.loads(archive_path.read_text())
    assert base64.b64decode(archive['original_lineage'])==prior_lineage and base64.b64decode(archive['original'])==raw
    runner.p.same_version_guard(candidate)
    corrupted=dict(archive,original_lineage_sha256='0'*64);module.publication.durable_json(archive_path,corrupted)
    with pytest.raises(module.publication.Blocked):runner.p.same_version_guard(candidate)
    module.publication.durable_json(archive_path,archive)
    for tamper in ('checkpoint','successor'):
        changed=json.loads(json.dumps(archive));nested=json.loads(base64.b64decode(changed['original_lineage']))
        if tamper=='checkpoint':
            previous_checkpoint=json.loads(base64.b64decode(nested['checkpoint']));previous_checkpoint['sha']='a'*40
            encoded=json.dumps(previous_checkpoint).encode();nested['checkpoint']=base64.b64encode(encoded).decode();nested['checkpoint_sha256']=hashlib.sha256(encoded).hexdigest()
        else:nested['successor']='b'*64
        encoded=json.dumps(nested).encode();changed['original_lineage']=base64.b64encode(encoded).decode();changed['original_lineage_sha256']=hashlib.sha256(encoded).hexdigest()
        module.publication.durable_json(archive_path,changed)
        with pytest.raises(module.publication.Blocked):runner.p.same_version_guard(candidate)
        with pytest.raises(module.publication.Blocked):module.Runner(90,.01).rebind(path,expected,same_version=True)
    module.publication.durable_json(archive_path,archive)
    receipt=module.Runner(90,.01).run(path);seal=receipt['metadata_sha']
    assert receipt['complete'] and receipt['version']==old['version']
    assert git(root,'log','-1','--format=%B',seal)==business+'\n\nRelease-Recovery-For: '+failed
    assert module.policy.recovery_seal(seal)['original']==failed
    assert (p.private/old['lineage']['file']).read_bytes()==prior_lineage
    assert git(remote,'rev-parse','main')==seal and git(remote,'rev-parse',old['version']+'^{}')==seal
    git(root,'commit','--allow-empty','-m','Third reviewed implementation');third_parent=git(root,'rev-parse','HEAD')
    git(root,'commit','--allow-empty','-m',business+'\n\nRelease-Recovery-For: '+seal);third=git(root,'rev-parse','HEAD')
    assert module.policy.recovery_seal(third)['implementation']==third_parent
    monkeypatch.setattr(module.policy,'MAX_RECOVERY_DEPTH',1)
    with pytest.raises(module.policy.ReleaseError,match='depth'):module.policy.recovery_seal(third)
