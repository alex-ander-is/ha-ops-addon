#!/usr/bin/env python3
"""Mandatory CI-only release recovery selection; never used by nested hooks."""
import argparse
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
MODULE = 'ha-ops/tests/test_release_orchestrator.py'
SMOKE = MODULE + '::test_input_schema_aggregates_errors'
RELEASE_TESTS = (MODULE, 'ha-ops/tests/test_release_script.py',
                 'ha-ops/tests/test_github_release.py', 'ha-ops/tests/test_pre_push_hook.py',
                 'ha-ops/tests/test_release_readiness.py', 'ha-ops/tests/test_release_auth.py',
                 'ha-ops/tests/test_release_fixture_checks.py')


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True, stderr=subprocess.PIPE, timeout=20).strip()


def affected(path):
    return (path.startswith(('release', 'publish-release', '.githooks/', '.github/workflows/', 'dev/'))
            or path in ('requirements-dev.txt', 'pytest.ini', '.pytest.ini', 'tox.ini', 'pyproject.toml', 'setup.cfg', 'TESTING.md', 'conftest.py')
            or path.startswith('ha-ops/tests/test_release') or path == 'ha-ops/tests/test_github_release.py'
            or path == 'ha-ops/tests/test_pre_push_hook.py' or path.endswith('/conftest.py'))


def selection(base):
    head = git('rev-parse', 'HEAD')
    if (os.environ.get('GITHUB_EVENT_NAME') == 'push'
            and os.environ.get('GITHUB_REF', '').startswith('refs/heads/')
            and subprocess.run([sys.executable, 'release-policy.py', 'check', 'HEAD^', head,
                                '--metadata-only', '--without-tag'], cwd=ROOT,
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0):
        return SMOKE  # Required topology job runs the entire product suite here.
    if not re.fullmatch('[0-9a-f]{40}', base or '') or base == '0' * 40:
        return MODULE
    try:
        if git('rev-parse', base + '^{commit}') != base: return MODULE
        paths = git('diff', '--name-only', '--no-renames', '-z', base, head).split('\0')
    except subprocess.CalledProcessError:
        return MODULE
    return MODULE if any(affected(path) for path in paths if path) else SMOKE


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base', default='')
    parser.add_argument('--full-product', action='store_true', help='run the fixed complete product suite')
    args = parser.parse_args()
    if any(os.environ.get(key) for key in ('PYTEST_ADDOPTS', 'PYTEST_PLUGINS')):
        parser.error('external pytest selection/plugin overrides are forbidden')
    target = None if args.full_product else selection(args.base)
    targets = ('ha-ops/tests',) if args.full_product else RELEASE_TESTS if target == MODULE else (SMOKE,)
    print('Required test selection: ' + ', '.join(targets), flush=True)
    with tempfile.TemporaryDirectory(prefix='ha-ops-required-fixtures-') as directory:
        os.chown(directory, -1, os.getgid())
        env = dict(os.environ, TMPDIR=directory)
        config = Path(directory) / 'pytest.ini'
        config.write_text('[pytest]\n')
        for group in ('node', 'native-files'):
            subprocess.run([sys.executable, 'dev/check_env.py', '--group', group], cwd=ROOT, env=env, check=True)
        return subprocess.run([sys.executable, 'dev/test_runner.py', '--deadline', '780' if args.full_product else '480', '--artifacts',
                               str(Path(os.environ.get('RUNNER_TEMP', directory)) / 'ha-ops-required-fixtures'),
                               '--', '-c', str(config), '--basetemp=' + str(Path(directory) / 'pytest'), '-n', 'auto', '-q', *targets],
                              cwd=ROOT, env=env).returncode


if __name__ == '__main__':
    sys.exit(main())
