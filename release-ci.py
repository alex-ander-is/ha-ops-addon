#!/usr/bin/env python3
"""Require the GitHub Actions push checks for an exact HA Ops branch commit."""

import argparse
import copy
import importlib.util
from contextvars import ContextVar
import hashlib
import subprocess
import json
import re
import time
import math
import os
import tempfile
from pathlib import Path
from urllib.error import URLError, HTTPError
from urllib.parse import urlencode
from urllib.request import Request, urlopen



def release_token():
    spec = importlib.util.spec_from_file_location('release_auth', Path(__file__).with_name('release-auth.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.token()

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
PRE_FIXTURE_NATIVE = COMBINED_NATIVE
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
      - 'dev/**'
      - 'conftest.py'
      - '**/conftest.py'
      - 'pytest.ini'
      - '.pytest.ini'
      - 'tox.ini'
      - 'pyproject.toml'
      - 'setup.cfg'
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
            python3 dev/release_fixture_checks.py --full-product
          else
            python3 -m pytest -q ha-ops/tests/test_release_readiness.py
          fi
  wrapper-contract:
    name: wrapper-contract
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: python3 -m pip install -r requirements-dev.txt
      - name: Inspect the local runner entry points
        env:
          RELEASE_EVENT_BASE: ${{ github.event.before || github.event.pull_request.base.sha }}
        run: |
          python3 dev/release_fixture_checks.py --base "$RELEASE_EVENT_BASE"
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
FIXTURE_SELECTOR_BLOB = '2a3ee125024db37883f50318f6ec30bffc7802c4'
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
LOCKED_NATIVE = COMBINED_NATIVE.replace("      - run: python3 -m pip install -r requirements-dev.txt\n", "      - run: python3 -m pip install -r requirements-dev.txt\n      - uses: actions/setup-node@v4\n        with:\n          node-version: '22'\n      - run: npm ci --prefix ha-ops/frontend\n")

LEGACY_NATIVE_HASHES = {'96f058d3f567506c10e5216ec54d3c0a65b2d449f146eb417aaf5bfda3ffb04b', '274ab2ca133da0aa29058e633a37347987cf85430bba8410af8a02d6f383137c'}


def git(*args):
    try:
        return subprocess.check_output(['git', *args], text=True, stderr=subprocess.PIPE, timeout=20).strip()
    except subprocess.CalledProcessError:
        raise ValueError('CI workflow source unavailable at exact target commit') from None


def source_profile(sha, read=None, *, admission=False):
    read = read or git
    native = read('show', sha + ':' + NATIVE).strip()
    if native in (LOCKED_NATIVE.strip(), COMBINED_NATIVE.strip(), PRE_FIXTURE_NATIVE.strip()):
        if read('ls-tree', '--name-only', sha, '--', '.github/workflows/local-virtualization.yml'):
            raise ValueError('combined CI still has duplicate legacy workflow')
        manual = read('show', sha + ':' + MANUAL).strip()
        if manual != MANUAL_RELEASE.strip(): raise ValueError('unqualified manual Release workflow')
        sources = [native, manual]
        if native in (LOCKED_NATIVE.strip(), COMBINED_NATIVE.strip()):
            selector = read('rev-parse', sha + ':dev/release_fixture_checks.py')
            if selector != FIXTURE_SELECTOR_BLOB: raise ValueError('unqualified required release fixture selector')
            sources.append(selector)
        identity = hashlib.sha256(json.dumps(sources, separators=(',', ':')).encode()).hexdigest()
        return {'name': 'combined-v1', 'workflows': [NATIVE], 'digest': identity}
    identity = hashlib.sha256(native.encode()).hexdigest()
    if identity not in LEGACY_NATIVE_HASHES or (admission and native != LEGACY_NATIVE.strip()):
        raise ValueError('unqualified workflow checkout/full-suite contract')
    if read('show', sha + ':.github/workflows/local-virtualization.yml').strip() != LEGACY_WRAPPER.strip():
        raise ValueError('unqualified legacy wrapper workflow')
    return {'name': 'legacy-v1', 'workflows': sorted(EXPECTED_WORKFLOWS), 'digest': identity}


class RestartObservation(Exception):
    """A rate pause invalidated all partial run/pages/Jobs observations."""


_GET_POLICY = ContextVar('release_ci_get_policy', default=None)


def finite_header(headers, name, maximum):
    try:
        value = float(headers.get(name, '')) if hasattr(headers, 'get') else float('nan')
        return value if math.isfinite(value) and 0 <= value <= maximum else None
    except (ValueError, TypeError, OverflowError):
        return None


class GetWaitPolicy:
    def __init__(self, deadline, poll):
        self.deadline, self.poll = deadline, poll
        self.quota = self.reset = self.not_before = None
        self.no_reset = False
        self.minimum = 0
        self.cost = 1
        self.requests = self.rate_waits = 0
        self.last_reason = None

    def sleep(self, delay, *, mandatory=False):
        if not math.isfinite(delay) or delay < 0: raise ValueError('invalid CI delay')
        available = self.deadline - time.monotonic()
        if mandatory and delay >= available:
            raise TimeoutError('CI reset/backoff cannot fit the original deadline')
        if available <= 0: raise TimeoutError('CI deadline reached')
        target = time.monotonic() + min(delay, available)
        while time.monotonic() < target:
            remaining = self.deadline - time.monotonic()
            if remaining <= 0: raise TimeoutError('CI deadline reached during rate wait')
            time.sleep(min(60, target - time.monotonic(), remaining))

    def headers(self, headers):
        hint = finite_header(headers, 'x-poll-interval', 86400)
        if hint is not None: self.minimum = max(self.minimum, hint)
        quota = finite_header(headers, 'x-ratelimit-remaining', 10**9)
        epoch = finite_header(headers, 'x-ratelimit-reset', 10**12)
        horizon = None if epoch is None else epoch - time.time()
        if quota is not None:
            self.quota = quota
            self.reset = time.monotonic() + horizon if horizon is not None and 0 < horizon <= 86400 else None
            if quota == 0:
                retry = finite_header(headers, 'retry-after', 86400)
                delay = retry if retry is not None else (max(1, horizon) if horizon is not None and -30 <= horizon <= 86400 else None)
                self.no_reset = delay is None
                self.not_before = None if delay is None else time.monotonic() + max(1, delay)
        retry = finite_header(headers, 'retry-after', 86400)
        if retry is not None:
            self.not_before = max(self.not_before or 0, time.monotonic() + max(1, retry))
            self.no_reset = False

    def pause(self, delay):
        self.rate_waits += 1
        if self.rate_waits > 3: raise ValueError('CI read-only rate retry bound reached')
        reason = 'CI API rate limit; waiting ' + str(math.ceil(delay)) + ' seconds'
        if reason != self.last_reason: print(reason, flush=True); self.last_reason = reason
        self.sleep(max(1, delay), mandatory=True)
        self.quota = self.reset = self.not_before = None
        self.no_reset = False
        raise RestartObservation()

    def before_get(self):
        if self.deadline - time.monotonic() <= 0: raise TimeoutError('CI deadline reached')
        if self.no_reset: raise ValueError('CI quota exhausted without usable reset guidance')
        if self.not_before is not None:
            delay = self.not_before - time.monotonic()
            if delay > 0: self.pause(delay)
            self.not_before = None; self.quota = self.reset = None
        if self.reset is not None and self.reset <= time.monotonic(): self.quota = self.reset = None
        self.requests += 1

    def rate_error(self, error):
        headers = error.headers or {}
        remaining = finite_header(headers, 'x-ratelimit-remaining', 10**9)
        retry = finite_header(headers, 'retry-after', 86400)
        body = error.read(4096).lower()
        secondary = b'secondary rate limit' in body or b'abuse detection' in body
        if error.code not in (403, 429) or (error.code == 403 and remaining != 0 and retry is None and not secondary):
            raise error
        self.headers(headers)
        if remaining == 0:
            if self.no_reset or self.not_before is None: raise ValueError('CI quota exhausted without usable reset guidance')
            self.pause(self.not_before - time.monotonic())
        self.pause(max(1, retry) if retry is not None else 60 * (2 ** self.rate_waits))

    def interval(self):
        delay = max(self.poll, self.minimum)
        if self.reset is not None and self.reset > time.monotonic() and self.quota is not None and self.quota > 0:
            delay = max(delay, math.ceil((self.reset - time.monotonic()) * self.cost / max(1, self.quota - 1)))
        return delay


def get_json(url, remaining):
    policy = _GET_POLICY.get()
    if policy is not None: policy.before_get()
    headers = {'Cache-Control': 'no-cache'}
    token = release_token()
    if token: headers['Authorization'] = 'Bearer ' + token
    try:
        with urlopen(Request(url, headers=headers), timeout=max(.001, min(15, remaining()))) as response:
            if policy is not None: policy.headers(getattr(response, 'headers', {}))
            raw = response.read(2 * 1024 * 1024 + 1)
            if len(raw) > 2 * 1024 * 1024: raise ValueError('oversized Actions response')
            return json.loads(raw)
    except HTTPError as error:
        try:
            if policy is not None: policy.rate_error(error)
            raise
        finally:
            error.close()


def api(path, remaining=lambda: 15):
    return get_json('https://api.github.com/repos/' + REPO + path, remaining)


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
        runs = get_json(f"{RUNS_URL}?{params}", remaining)["workflow_runs"]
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


def recovery_predecessor_failed(state):
    """Preserve established failed-test recovery and add only strict publisher failure."""
    return definitively_failed(state) or publisher_only_failed(state)


def publisher_only_failed(state):
    """All required tests succeeded; only the terminal publisher job failed."""
    if state.get('status')!='failed' or state.get('profile')!='combined-v1' or len(state.get('runs',[]))!=1:return False
    run=state['runs'][0];jobs=run.get('jobs',[])
    if (run.get('workflow')!=NATIVE or not run.get('ref','').startswith('refs/tags/')
            or run.get('lifecycle')!='completed' or run.get('conclusion')!='failure' or len(jobs)!=3):return False
    expected={'topology':'success','wrapper-contract':'success','publish':'failure'}
    return (len({job.get('name') for job in jobs})==3 and
            all(job.get('status')=='completed' and job.get('name') in expected and job.get('conclusion')==expected[job['name']] for job in jobs))


def wait_for_ci(ref, sha, timeout, poll=10, report=lambda state: None):
    if any(not math.isfinite(value) or value <= 0 for value in (timeout, poll)):
        raise ValueError('positive finite CI timeout/poll required')
    deadline = time.monotonic() + timeout
    policy = GetWaitPolicy(deadline, poll)
    token = _GET_POLICY.set(policy)
    previous = None
    observations = Observations('wait-for-ci')
    try:
        while True:
            if deadline - time.monotonic() <= 0: raise TimeoutError('CI deadline reached; resume the same publication')
            budget = lambda: max(.001, deadline - time.monotonic())
            policy.requests = 0
            try:
                state = strict_status(ref, sha, push_runs(sha, budget), budget, observations=observations)
            except RestartObservation:
                observations.invalidate()
                continue  # Discard ALL partial pages, selected runs and Jobs.
            policy.cost = max(1, policy.requests)
            if state != previous: report(state); previous = state
            if state['status'] == 'green': return state
            if state['status'] == 'failed': raise ValueError('exact-ref CI is red; inspect linked runs before resume')
            observations.invalidate()
            if policy.no_reset: raise ValueError('CI quota exhausted without usable reset guidance')
            policy.sleep(policy.interval())
    finally:
        observations.invalidate()
        _GET_POLICY.reset(token)


def recovery_failure(original, remaining=lambda:15):
    value=strict_status('refs/heads/main',original,push_runs(original,remaining),remaining)
    if not definitively_failed(value):raise ValueError('recovery predecessor latest CI must be definitively failed')
    return value


def recovery_public_guard(sha, remaining=lambda:15, expected_annotation=None):
    spec=importlib.util.spec_from_file_location('hosted_recovery_policy',Path(__file__).with_name('release-policy.py'))
    policy=importlib.util.module_from_spec(spec);spec.loader.exec_module(policy)
    seal=policy.recovery_seal(sha)
    if seal is None:return
    ref='refs/tags/'+seal['version']
    def remote_identity():
        raw=git('ls-remote','origin','refs/heads/main',ref,ref+'^{}')
        if len(raw)>4096:raise ValueError('oversized recovery ref observation')
        rows={}
        for line in raw.splitlines():
            parts=line.split()
            if (len(parts)!=2 or not re.fullmatch('[0-9a-f]{40}',parts[0])
                    or parts[1] not in ('refs/heads/main',ref,ref+'^{}') or parts[1] in rows):
                raise ValueError('invalid or duplicate recovery ref observation')
            rows[parts[1]]=parts[0]
        if set(rows)!={'refs/heads/main',ref,ref+'^{}'} or rows['refs/heads/main']!=sha or rows[ref+'^{}']!=sha:
            raise ValueError('recovery published main/tag changed')
        return rows
    rows=remote_identity();annotation=rows[ref]
    if expected_annotation is not None and (not re.fullmatch('[0-9a-f]{40}',expected_annotation) or annotation!=expected_annotation):
        raise ValueError('recovery annotation differs from the publication observation')
    candidate=strict_status('refs/heads/main',sha,push_runs(sha,remaining),remaining)
    if candidate['status']!='green':raise ValueError('recovery candidate full CI must be green')
    recovery_failure(seal['original'],remaining)
    try:
        kind=git('cat-file','-t',annotation)
        size=git('cat-file','-s',annotation) if kind=='tag' else '0'
        if not re.fullmatch(r'0|[1-9][0-9]{0,6}',size) or int(size)>65536:
            raise ValueError('remote annotation exceeds bounded object inspection')
        raw=git('cat-file','tag',annotation) if kind=='tag' else ''
        peeled=git('rev-parse',annotation+'^{}') if kind=='tag' else ''
    except (ValueError,subprocess.CalledProcessError) as error:
        raise ValueError('remote annotation object unavailable; preserve refs and inspect checkout objects') from error
    if (kind!='tag' or peeled!=sha or len(raw)>65536
            or not raw.startswith('object '+sha+'\ntype commit\ntag '+seal['version']+'\n')):
        raise ValueError('remote recovery annotation object/type/target changed')
    if remote_identity()!=rows:raise ValueError('recovery refs changed during annotation inspection')
    return dict(seal,annotation=annotation)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('branch')
    parser.add_argument('sha')
    parser.add_argument('--wait', action='store_true')
    parser.add_argument('--recovery-local', action='store_true')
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
        if args.recovery_local:
            spec=importlib.util.spec_from_file_location('recovery_publication',Path(__file__).with_name('release-publication.py'))
            publication=importlib.util.module_from_spec(spec);spec.loader.exec_module(publication)
            spec=importlib.util.spec_from_file_location('local_recovery_policy',Path(__file__).with_name('release-policy.py'))
            policy=importlib.util.module_from_spec(spec);spec.loader.exec_module(policy)
            private=Path(git('rev-parse','--absolute-git-dir'))/'ha-ops-publication'
            if policy.recovery_seal(args.sha) is not None or (private/'coordinator.json').exists():
                publication.Publication(args.timeout,args.poll,existing=True).same_version_guard(args.sha,tag=args.branch=='tag')
        elif args.wait:
            wait_for_ci(args.branch, args.sha, args.timeout, args.poll, report)
        else:
            # Retained short-branch assurance for historical release/pre-push callers.
            require_green(args.branch, args.sha, push_runs(args.sha))
            print(f'GitHub Actions passed for {args.branch} at {args.sha}')
    except (OSError, URLError, ValueError, KeyError, TypeError, TimeoutError) as error:
        raise SystemExit(f'CI for {args.branch} at {args.sha} is unverified: {error}')


if __name__ == '__main__':
    main()
