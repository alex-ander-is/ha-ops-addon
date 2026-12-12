#!/usr/bin/env python3
"""Require the GitHub Actions push checks for an exact HA Ops branch commit."""

import argparse
import copy
import hashlib
import subprocess
import json
import re
import time
import math
import os
import tempfile
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


RUNS_URL = "https://api.github.com/repos/alex-ander-is/ha-ops-addon/actions/runs"
EXPECTED_WORKFLOWS = {
    ".github/workflows/native-topology.yml",
    ".github/workflows/local-virtualization.yml",
}

NATIVE = ".github/workflows/native-topology.yml"
MANUAL = ".github/workflows/github-release.yml"
REPO = "alex-ander-is/ha-ops-addon"
LEGACY_NATIVE = """name: Native workflow verification
run-name: HA Ops CI | ${{ github.ref }}

on:
  push:
    branches:
      - '**'
    tags:
      - '*'
  pull_request:
    paths:
      - 'ha-ops/**'
      - 'repository.yaml'
      - 'requirements-dev.txt'
      - 'TESTING.md'
      - '.github/workflows/native-topology.yml'
  workflow_dispatch:

permissions:
  contents: read

jobs:
  topology:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python3 -m pip install -r requirements-dev.txt
      - name: Native workflow and release safeguards
        run: |
          if [[ "$GITHUB_REF" == refs/tags/* ]]; then
            # Restore the annotation that checkout v4 can replace with the event commit.
            git fetch --force --no-tags origin "$GITHUB_REF:$GITHUB_REF"
            python3 release-policy.py check HEAD^ HEAD --metadata-only
            python3 -m pytest -q ha-ops/tests/test_release_readiness.py
          elif python3 release-policy.py check HEAD^ HEAD --metadata-only --without-tag >/dev/null 2>&1; then
            python3 -m pytest -n auto ha-ops/tests
          else
            python3 -m pytest -q ha-ops/tests/test_release_readiness.py
          fi
"""
LEGACY_WRAPPER = """name: Local virtualization wrapper checks
run-name: HA Ops CI | ${{ github.ref }}

on:
  push:
    branches:
      - '**'
    tags:
      - '*'
  pull_request:
    paths:
      - 'dev/virtualization/**'
      - 'dev/test_runner.py'
      - 'requirements-dev.txt'
      - '.github/workflows/local-virtualization.yml'

jobs:
  wrapper-contract:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python3 -m pip install -r requirements-dev.txt
      - name: Inspect the local runner entry points
        run: |
          python3 dev/test_runner.py --deadline 60 --artifacts "$RUNNER_TEMP/ha-ops-runner" -- -q ha-ops/tests/test_release_readiness.py
          python3 dev/virtualization/ha_ops_dev.py --help
"""
COMBINED_NATIVE = """name: Native workflow verification
run-name: HA Ops CI | ${{ github.ref }}

on:
  push:
    branches:
      - '**'
    tags:
      - '*'
  pull_request:
    paths:
      - 'ha-ops/**'
      - 'repository.yaml'
      - 'requirements-dev.txt'
      - 'TESTING.md'
      - '.github/workflows/**'
      - 'dev/virtualization/**'
      - 'dev/test_runner.py'
      - 'release*'
      - 'publish-release'
      - '.githooks/**'
  workflow_dispatch:

permissions:
  contents: read

jobs:
  topology:
    name: topology
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python3 -m pip install -r requirements-dev.txt
      - name: Native workflow and release safeguards
        run: |
          if [[ "$GITHUB_REF" == refs/tags/* ]]; then
            # Restore the annotation that checkout v4 can replace with the event commit.
            git fetch --force --no-tags origin "$GITHUB_REF:$GITHUB_REF"
            python3 release-policy.py check HEAD^ HEAD --metadata-only
            python3 -m pytest -q ha-ops/tests/test_release_readiness.py
          elif python3 release-policy.py check HEAD^ HEAD --metadata-only --without-tag >/dev/null 2>&1; then
            python3 -m pytest -n auto ha-ops/tests
          else
            python3 -m pytest -q ha-ops/tests/test_release_readiness.py
          fi
  wrapper-contract:
    name: wrapper-contract
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python3 -m pip install -r requirements-dev.txt
      - name: Inspect the local runner entry points
        run: |
          python3 dev/test_runner.py --deadline 60 --artifacts "$RUNNER_TEMP/ha-ops-runner" -- -q ha-ops/tests/test_release_orchestrator.py::test_input_schema_aggregates_errors
          python3 dev/virtualization/ha_ops_dev.py --help
  publish:
    name: publish
    needs: [topology, wrapper-contract]
    if: github.repository == 'alex-ander-is/ha-ops-addon' && github.event_name == 'push' && startsWith(github.ref, 'refs/tags/') && needs.topology.result == 'success' && needs.wrapper-contract.result == 'success'
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    permissions:
      contents: write
      actions: read
    concurrency:
      group: github-release-${{ github.ref_name }}
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Publish the existing verified tag
        env:
          RELEASE_TAG: ${{ github.ref_name }}
          RELEASE_SHA: ${{ github.sha }}
          GITHUB_TOKEN: ${{ github.token }}
        run: python3 release-github.py publish "$RELEASE_TAG" "$RELEASE_SHA"
"""
MANUAL_RELEASE = """name: Reconcile historical GitHub Release
on:
  workflow_dispatch:
    inputs:
      tag:
        description: Existing release tag to reconcile without moving it
        required: true
        type: string
permissions:
  contents: read
jobs:
  publish:
    if: github.repository == 'alex-ander-is/ha-ops-addon' && github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-24.04
    permissions:
      contents: write
      actions: read
    concurrency:
      group: github-release-${{ inputs.tag }}
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.repository.default_branch }}
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Reconcile an existing tag after its complete CI profile
        env:
          RELEASE_TAG: ${{ inputs.tag }}
          GITHUB_TOKEN: ${{ github.token }}
        run: python3 release-github.py publish "$RELEASE_TAG" ""
"""
LEGACY_NATIVE_HASHES = {'96f058d3f567506c10e5216ec54d3c0a65b2d449f146eb417aaf5bfda3ffb04b', '274ab2ca133da0aa29058e633a37347987cf85430bba8410af8a02d6f383137c'}


def git(*args):
    try:
        return subprocess.check_output(['git', *args], text=True, stderr=subprocess.PIPE, timeout=20).strip()
    except subprocess.CalledProcessError:
        raise ValueError('CI workflow source unavailable at exact target commit') from None


def source_profile(sha, read=None, *, admission=False):
    read = read or git
    native = read('show', sha + ':' + NATIVE).strip()
    if native == COMBINED_NATIVE.strip():
        if read('ls-tree', '--name-only', sha, '--', '.github/workflows/local-virtualization.yml'):
            raise ValueError('combined CI still has duplicate legacy workflow')
        manual = read('show', sha + ':' + MANUAL).strip()
        if manual != MANUAL_RELEASE.strip(): raise ValueError('unqualified manual Release workflow')
        identity = hashlib.sha256(json.dumps([native, manual], separators=(',', ':')).encode()).hexdigest()
        return {'name': 'combined-v1', 'workflows': [NATIVE], 'digest': identity}
    identity = hashlib.sha256(native.encode()).hexdigest()
    if identity not in LEGACY_NATIVE_HASHES or (admission and native != LEGACY_NATIVE.strip()):
        raise ValueError('unqualified workflow checkout/full-suite contract')
    if read('show', sha + ':.github/workflows/local-virtualization.yml').strip() != LEGACY_WRAPPER.strip():
        raise ValueError('unqualified legacy wrapper workflow')
    return {'name': 'legacy-v1', 'workflows': sorted(EXPECTED_WORKFLOWS), 'digest': identity}


def api(path, remaining=lambda: 15):
    headers = {'Cache-Control': 'no-cache'}
    if os.environ.get('GITHUB_TOKEN'): headers['Authorization'] = 'Bearer ' + os.environ['GITHUB_TOKEN']
    request = Request('https://api.github.com/repos/' + REPO + path, headers=headers)
    with urlopen(request, timeout=max(.001, min(15, remaining()))) as response:
        raw = response.read(2 * 1024 * 1024 + 1)
        if len(raw) > 2 * 1024 * 1024: raise ValueError('oversized Actions response')
        return json.loads(raw)


def attempt_jobs(run, sha, ref, remaining=lambda: 15):
    rows, total = [], None
    for page in range(1, 11):
        value = api('/actions/runs/' + str(run['id']) + '/attempts/' + str(run['run_attempt']) + '/jobs?per_page=100&page=' + str(page), remaining)
        if (not isinstance(value, dict) or type(value.get('total_count')) is not int
                or not isinstance(value.get('jobs'), list) or len(value['jobs']) > 100):
            raise ValueError('invalid current-attempt jobs response')
        if total is None: total = value['total_count']
        if total != value['total_count'] or not 0 <= total <= 1000: raise ValueError('unstable jobs pagination')
        rows += value['jobs']
        if len(value['jobs']) < 100:
            if len(rows) != total: raise ValueError('truncated jobs pagination')
            break
    else: raise ValueError('jobs pagination exhausted')
    ids = set()
    for row in rows:
        if (not isinstance(row, dict) or type(row.get('id')) is not int or row['id'] <= 0 or row['id'] in ids
                or row.get('run_id') != run['id'] or row.get('run_attempt') != run['run_attempt']
                or row.get('head_sha') != sha or row.get('head_branch') != ref.split('/', 2)[2]):
            raise ValueError('foreign or duplicate current-attempt job')
        ids.add(row['id'])
    return rows


class Observations:
    """One operation-local, single-entry terminal Jobs snapshot; never a bearer proof."""
    def __init__(self, operation):
        if not isinstance(operation, str) or not operation or len(operation) > 128:
            raise ValueError('bounded observation operation required')
        self.operation = operation
        self.invalidate()

    def invalidate(self):
        self.key = None
        self._jobs = None

    def bind(self, ref, sha, profile, run, mode):
        if not re.fullmatch('[0-9a-f]{64}', str(profile.get('digest'))):
            self.invalidate()
            return
        key = (self.operation, REPO, ref, sha, profile['name'], profile.get('digest'), run['path'],
               run['id'], run['run_number'], run['run_attempt'], mode, run.get('status'), run.get('conclusion'),
               run.get('repository', {}).get('full_name'), run.get('head_repository', {}).get('full_name'))
        if key != self.key:
            self.invalidate()
            self.key = key

    def jobs(self):
        return copy.deepcopy(self._jobs)

    def remember(self, rows):
        # Executing publisher Jobs are deliberately never reused: its own job
        # is nonterminal. Only complete external positive payloads qualify.
        if self.key is not None and 0 < len(rows) <= 3 and all(row.get('status') == 'completed' and row.get('conclusion') == 'success' for row in rows):
            self._jobs = copy.deepcopy(rows)


def job_status(run, sha, ref, remaining, *, publisher=False, observations=None):
    cached = observations.jobs() if observations is not None and not publisher else None
    if cached is not None: return 'green', cached
    rows = attempt_jobs(run, sha, ref, remaining)
    required = ['topology', 'wrapper-contract'] + (['publish'] if ref.startswith('refs/tags/') else [])
    selected, status = [], 'green'
    for name in required:
        matches = [row for row in rows if row.get('name') == name]
        if len(matches) > 1: raise ValueError('duplicate required job name')
        if not matches:
            selected.append({'name': name, 'status': 'missing', 'conclusion': None}); status = 'pending'; continue
        row = matches[0]
        selected.append({key: row.get(key) for key in ('id', 'name', 'status', 'conclusion')})
        if publisher and name == 'publish':
            if row.get('status') != 'in_progress' or row.get('conclusion') is not None:
                raise ValueError('publisher job is not the executing current-attempt job')
            continue
        if row.get('status') != 'completed': status = 'pending'
        elif row.get('conclusion') != 'success' and status != 'pending': status = 'failed'
    if observations is not None and not publisher and status == 'green': observations.remember(selected)
    return status, selected


def run_identity_matches(expected, current):
    """One exact current-run identity predicate for external and publisher proof."""
    keys = ('id', 'run_number', 'run_attempt', 'path', 'event', 'head_sha', 'head_branch', 'display_title', 'status', 'conclusion')
    return (isinstance(current, dict) and all(current.get(key) == expected.get(key) for key in keys)
            and current.get('repository', {}).get('full_name') == REPO
            and current.get('head_repository', {}).get('full_name') == REPO)


def publisher_gate(ref, sha, remaining=lambda: 15, observations=None):
    try:
        if remaining() <= 0: raise TimeoutError('CI observation deadline reached')
        result = _publisher_gate(ref, sha, remaining, observations)
        if remaining() <= 0: raise TimeoutError('CI observation deadline reached')
        return result
    except BaseException:
        if observations is not None: observations.invalidate()
        raise


def _publisher_gate(ref, sha, remaining, observations):
    """Only this workflow's executing publisher can consume upstream-only proof."""
    profile = source_profile(sha)
    if (os.environ.get('GITHUB_ACTIONS') != 'true' or os.environ.get('GITHUB_REPOSITORY') != REPO
            or os.environ.get('GITHUB_EVENT_NAME') != 'push' or os.environ.get('GITHUB_REF') != ref
            or not ref.startswith('refs/tags/') or os.environ.get('GITHUB_SHA') != sha
            or os.environ.get('GITHUB_JOB') != 'publish'
            or os.environ.get('GITHUB_WORKFLOW_REF') != REPO + '/' + NATIVE + '@' + ref
            or profile['name'] != 'combined-v1'):
        raise ValueError('unverified in-workflow publisher context')
    run_id, attempt = int(os.environ.get('GITHUB_RUN_ID', '0')), int(os.environ.get('GITHUB_RUN_ATTEMPT', '0'))
    latest = selected_runs(ref, sha, push_runs(sha, remaining), {NATIVE}).get(NATIVE)
    if latest is None: raise ValueError('missing current publisher run')
    if latest['id'] != run_id or latest['run_attempt'] != attempt: raise ValueError('publisher attempt is stale')
    observed = latest
    if (not run_identity_matches(latest, observed) or observed.get('status') != 'in_progress' or observed.get('conclusion') is not None):
        raise ValueError('publisher API provenance mismatch')
    if observations is not None: observations.bind(ref, sha, profile, latest, 'publisher')
    status, jobs = job_status(latest, sha, ref, remaining, publisher=True, observations=observations)
    if status != 'green': raise ValueError('current-attempt upstream test jobs are not green; rerun all jobs')
    final = selected_runs(ref, sha, push_runs(sha, remaining), {NATIVE}).get(NATIVE)
    current = api('/actions/runs/' + str(run_id), remaining)
    if final is None or not run_identity_matches(latest, final) or not run_identity_matches(observed, current):
        raise ValueError('publisher attempt changed during observation')
    return {'profile': 'combined-v1', 'run_id': run_id, 'attempt': attempt, 'jobs': jobs}


def push_runs(sha, remaining=lambda: 15):
    for page in range(1, 11):
        params = urlencode({"head_sha": sha, "event": "push", "per_page": 100, "page": page})
        request = Request(f"{RUNS_URL}?{params}", headers={"Cache-Control": "no-cache", **({"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"]} if os.environ.get("GITHUB_TOKEN") else {})})
        with urlopen(request, timeout=max(0.001, min(15, remaining()))) as response:
            raw = response.read(2 * 1024 * 1024 + 1)
            if len(raw) > 2 * 1024 * 1024:
                raise ValueError("GitHub Actions response exceeded bound")
            runs = json.loads(raw)["workflow_runs"]
            if not isinstance(runs, list) or not all(isinstance(run, dict) for run in runs):
                raise ValueError("invalid workflow_runs schema")
        yield from runs
        if len(runs) < 100:
            return
    raise ValueError("GitHub Actions results exceeded the API query limit")


def require_green(branch, sha, runs):
    ref = branch if branch.startswith('refs/') else 'refs/heads/' + branch
    state = strict_status(ref, sha, runs)
    if state['status'] != 'green':
        details = '; '.join(row['status'] for row in state['runs'])
        raise ValueError('missing run or unverified exact-ref CI: ' + details)


def selected_runs(ref, sha, runs, required_workflows):
    selected = {}
    identities = set()
    runs_by_id = {}
    ids_by_number = {}
    for run in runs:
        if (run.get('event'), run.get('head_branch'), run.get('head_sha'), run.get('display_title')) != ('push', ref.split('/', 2)[2], sha, 'HA Ops CI | ' + ref):
            continue
        path = run.get('path', '').split('@', 1)[0]
        if path not in required_workflows:
            continue
        run_id, attempt, number = run.get('id'), run.get('run_attempt'), run.get('run_number')
        if any(type(value) is not int or value < 1 for value in (run_id, attempt, number)):
            raise ValueError('invalid run identity/attempt')
        if run_id in runs_by_id and runs_by_id[run_id] != (path, number):
            raise ValueError('ambiguous workflow run ID/number')
        if (path, number) in ids_by_number and ids_by_number[(path, number)] != run_id:
            raise ValueError('ambiguous workflow run number/ID')
        runs_by_id[run_id] = (path, number)
        ids_by_number[(path, number)] = run_id
        identity = (path, number, run_id, attempt)
        if identity in identities:
            raise ValueError('duplicate ambiguous workflow attempt')
        identities.add(identity)
        if path in selected and selected[path]['run_number'] == number and selected[path]['id'] != run_id:
            raise ValueError('ambiguous workflow run number')
        previous = selected.get(path)
        if previous is None or (number, attempt) > (previous['run_number'], previous['run_attempt']):
            selected[path] = run
    return selected


def strict_status(ref, sha, runs, remaining=lambda: 15, observations=None):
    try:
        if remaining() <= 0: raise TimeoutError('CI observation deadline reached')
        result = _strict_status(ref, sha, runs, remaining, observations)
        if remaining() <= 0: raise TimeoutError('CI observation deadline reached')
        if observations is not None and result['status'] != 'green': observations.invalidate()
        return result
    except BaseException:
        if observations is not None: observations.invalidate()
        raise


def _strict_status(ref, sha, runs, remaining, observations):
    profile = source_profile(sha)
    if observations is not None and profile['name'] != 'combined-v1': observations.invalidate()
    required_workflows = set(profile['workflows'])
    if not re.fullmatch(r'refs/(?:heads|tags)/[^\s]+', ref):
        raise ValueError('expected complete branch/tag ref')
    selected = selected_runs(ref, sha, runs, required_workflows)
    observed = []
    status = 'green'
    for path in sorted(required_workflows):
        run = selected.get(path)
        if run is None:
            status = 'pending' if status != 'failed' else status
            observed.append({'workflow': path, 'status': 'missing', 'url': ''})
            continue
        current, conclusion = run.get('status'), run.get('conclusion')
        if current == 'completed' and conclusion not in ('success', 'failure', 'neutral', 'cancelled', 'skipped', 'timed_out', 'action_required', 'stale', 'startup_failure'):
            raise ValueError('completed workflow has no definitive known conclusion')
        url = run.get('html_url')
        if not isinstance(url, str) or not url.startswith('https://github.com/'):
            raise ValueError('invalid workflow run URL')
        if current == 'completed' and conclusion != 'success':
            status = 'failed'
        elif current != 'completed' and status != 'failed':
            status = 'pending'
        observed.append({'workflow': path, 'status': str(current) + '/' + str(conclusion), 'url': url,
                         'id': run['id'], 'attempt': run['run_attempt'], 'number': run['run_number'],
                         'sha': sha, 'ref': ref, 'conclusion': conclusion, 'lifecycle': current})
        if profile['name'] == 'combined-v1':
            if observations is not None: observations.bind(ref, sha, profile, run, 'external')
            jobs_state, jobs = job_status(run, sha, ref, remaining, observations=observations)
            observed[-1]['jobs'] = jobs
            if jobs_state == 'pending': status = 'pending'
            elif jobs_state == 'failed' and status != 'pending': status = 'failed'
            current_run = api('/actions/runs/' + str(run['id']), remaining)
            if not run_identity_matches(run, current_run):
                status = 'pending'
                observed[-1]['status'] = 'changed-after-jobs'
    # A failed peer never authorizes recovery while another latest attempt is pending.
    if any(row.get('lifecycle') != 'completed' for row in observed):
        status = 'pending'
    return {'status': status, 'runs': observed, 'profile': profile['name'], 'source_profile': profile['name']}


def definitively_failed(state):
    if state['status'] != 'failed': return False
    failure = False
    for run in state['runs']:
        if run.get('lifecycle') != 'completed' or run.get('conclusion') not in ('success', 'failure'): return False
        if 'jobs' not in run:
            failure |= run['conclusion'] == 'failure'
        for job in run.get('jobs', []):
            if job['name'] == 'publish': continue
            if job['status'] != 'completed' or job['conclusion'] not in ('success', 'failure'): return False
            failure |= job['conclusion'] == 'failure'
    return failure


def wait_for_ci(ref, sha, timeout, poll=10, report=lambda state: None):
    deadline = time.monotonic() + timeout
    previous = None
    while True:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError('CI deadline reached; resume the same publication')
        budget = lambda: max(0.001, deadline - time.monotonic())
        state = strict_status(ref, sha, push_runs(sha, budget), budget)
        if state != previous:
            report(state)
            previous = state
        if state['status'] == 'green':
            return state
        if state['status'] == 'failed':
            raise ValueError('exact-ref CI is red; inspect linked runs before resume')
        time.sleep(min(poll, max(0, deadline - time.monotonic())))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('branch')
    parser.add_argument('sha')
    parser.add_argument('--wait', action='store_true')
    parser.add_argument('--timeout', type=float, default=600)
    parser.add_argument('--poll', type=float, default=10)
    parser.add_argument('--status-file', type=Path)
    args = parser.parse_args()
    if not re.fullmatch('[0-9a-f]{40}', args.sha):
        parser.error('expected a full Git commit SHA')
    if any(not math.isfinite(value) or value <= 0 for value in (args.timeout, args.poll)):
        parser.error('timeout and poll must be positive finite seconds')
    def report(state):
        if args.status_file:
            descriptor, temporary = tempfile.mkstemp(dir=str(args.status_file.parent), prefix='ci-status-')
            try:
                with os.fdopen(descriptor, 'w') as stream:
                    json.dump(state, stream)
                os.replace(temporary, args.status_file)
            finally:
                Path(temporary).unlink(missing_ok=True)
        print('CI ' + state['status'] + ': ' + args.branch, flush=True)
        for run in state['runs']:
            print('  ' + run['workflow'] + ': ' + run['status'] + ' ' + run['url'], flush=True)
    try:
        if args.wait:
            wait_for_ci(args.branch, args.sha, args.timeout, args.poll, report)
        else:
            # Retained short-branch assurance for historical release/pre-push callers.
            require_green(args.branch, args.sha, push_runs(args.sha))
            print(f'GitHub Actions passed for {args.branch} at {args.sha}')
    except (OSError, URLError, ValueError, KeyError, TypeError, TimeoutError) as error:
        raise SystemExit(f'CI for {args.branch} at {args.sha} is unverified: {error}')


if __name__ == '__main__':
    main()
