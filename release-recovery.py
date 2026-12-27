#!/usr/bin/env python3
"""Hosted draft-visible observation and public, short-lived recovery proof."""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from datetime import datetime, timezone

sys.dont_write_bytecode = True
REPO = 'alex-ander-is/ha-ops-addon'
PATH = '.github/workflows/release-recovery.yml'
TITLE = 'HA Ops release recovery | refs/heads/main'
QUALIFIER = 'Qualify failed release recovery'
PROOF = 'HA Ops recovery proof '
MAX_AGE = 600
# This exact source is the authority boundary for the hosted installation token.
WORKFLOW = '''name: Failed release recovery qualification
run-name: HA Ops release recovery | ${{ github.ref }}
on:
  push:
    branches: [main]
    paths-ignore: ['ha-ops/config.yaml', 'ha-ops/CHANGELOG.md']
permissions:
  contents: read
jobs:
  qualify:
    name: Qualify failed release recovery
    if: github.repository == 'alex-ander-is/ha-ops-addon' && github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    permissions:
      contents: write
      actions: read
    outputs:
      fingerprint: ${{ steps.qualify.outputs.fingerprint }}
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.sha }}
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - id: qualify
        env:
          GITHUB_TOKEN: ${{ github.token }}
        run: python3 -B release-recovery.py qualify
  proof:
    name: HA Ops recovery proof ${{ needs.qualify.outputs.fingerprint }}
    needs: qualify
    if: needs.qualify.result == 'success' && needs.qualify.outputs.fingerprint != ''
    permissions: {}
    runs-on: ubuntu-24.04
    steps:
      - env:
          FINGERPRINT: ${{ needs.qualify.outputs.fingerprint }}
        run: '[[ "$FINGERPRINT" =~ ^[0-9a-f]{64}$ ]]'
'''


class Pending(ValueError):
    pass


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), Path(__file__).with_name(name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def fingerprint(implementation, predecessor, status, run_id, attempt):
    value = dict(schema=1, policy='hosted-draft-absence-v2', repository=REPO, workflow=PATH,
                 implementation=implementation, ref='refs/heads/main', predecessor=predecessor,
                 ci_profile=status.get('source_profile', status.get('profile')),
                 ci=sorted([{key: row[key] for key in ('workflow', 'id', 'number', 'attempt', 'conclusion') + (('jobs',) if 'jobs' in row else ())}
                            for row in status['runs']], key=lambda row: row['workflow']),
                 run_id=run_id, attempt=attempt, release_absent=True)
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def workflow(git, sha):
    if git('show', sha + ':' + PATH).rstrip('\n') != WORKFLOW.rstrip('\n'):
        raise ValueError('unqualified hosted recovery workflow')


def predecessor_state(p, previous, ci):
    expected = {previous['ref']: previous['tag_object'], previous['ref'] + '^{}': previous['sha']}
    if p.remote(previous['ref']) != expected:
        raise ValueError('predecessor annotation/target changed')
    state = ci.strict_status(previous['ref'], previous['sha'], ci.push_runs(previous['sha'], p.remaining), p.remaining)
    if not ci.recovery_predecessor_failed(state):
        raise Pending('predecessor latest required attempts are not terminal failed')
    return state


def pages(api, path, key, remaining):
    rows = []
    count = None
    for page in range(1, 11):
        response = api(path + ('&' if '?' in path else '?') + 'per_page=100&page=' + str(page), remaining=remaining)
        if (not isinstance(response, dict) or type(response.get('total_count')) is not int
                or not isinstance(response.get(key), list) or len(response[key]) > 100):
            raise ValueError('invalid recovery API pagination')
        if count is None: count = response['total_count']
        if count != response['total_count'] or count < 0 or count > 1000:
            raise ValueError('unstable or excessive recovery API pagination')
        rows.extend(response[key])
        if len(response[key]) < 100:
            if len(rows) != count: raise ValueError('truncated recovery API pagination')
            return rows
    raise ValueError('recovery API pagination exhausted')


def positive(value):
    return type(value) is int and value > 0


def check_age(completed, now=None):
    """Cheap local consumption check; call after the last blocking observation."""
    if not isinstance(completed, str) or not completed.endswith('Z'):
        raise ValueError('invalid qualifier completion time')
    age = ((now or datetime.now(timezone.utc)) - datetime.fromisoformat(completed[:-1] + '+00:00')).total_seconds()
    if not -30 <= age <= MAX_AGE:
        raise Pending('hosted recovery qualification expired; rerun the complete workflow')


def verify(p, previous, implementation, ci, github, now=None):
    """Use only public exact-run observations; never accepts caller authority flags."""
    workflow(p.git, implementation)
    status = predecessor_state(p, previous, ci)
    public_api = lambda path, **kwargs: github.request(path, public=True, **kwargs)
    runs = pages(public_api, '/actions/runs?event=push&head_sha=' + implementation, 'workflow_runs', p.remaining)
    candidates = []
    seen = set()
    for row in runs:
        if not isinstance(row, dict): raise ValueError('invalid recovery run')
        if row.get('path') != PATH: continue
        if (row.get('repository', {}).get('full_name') != REPO or row.get('head_repository', {}).get('full_name') != REPO
                or row.get('event') != 'push' or row.get('head_sha') != implementation
                or row.get('head_branch') != 'main' or row.get('display_title') != TITLE
                or any(not positive(row.get(k)) for k in ('id', 'run_number', 'run_attempt'))):
            raise ValueError('recovery run context mismatch')
        identity = (row['id'], row['run_attempt'])
        if identity in seen: raise ValueError('duplicate recovery run identity')
        seen.add(identity)
        candidates.append(row)
    if not candidates: raise Pending('fresh hosted recovery qualification is required')
    latest = max(candidates, key=lambda row: (row['run_number'], row['run_attempt']))
    if sum((row['run_number'], row['run_attempt']) == (latest['run_number'], latest['run_attempt']) for row in candidates) != 1:
        raise ValueError('ambiguous latest recovery run')
    if latest.get('status') != 'completed' or latest.get('conclusion') != 'success':
        raise Pending('latest hosted recovery attempt is not successful')
    expected = fingerprint(implementation, {key: previous[key] for key in ('ref', 'sha', 'tag_object')}, status, latest['id'], latest['run_attempt'])
    jobs = pages(public_api, '/actions/runs/' + str(latest['id']) + '/attempts/' + str(latest['run_attempt']) + '/jobs', 'jobs', p.remaining)
    ids = set()
    for job in jobs:
        if (not isinstance(job, dict) or not positive(job.get('id')) or job['id'] in ids
                or job.get('run_id') != latest['id'] or job.get('run_attempt') != latest['run_attempt']
                or job.get('head_sha') != implementation or job.get('head_branch') != 'main'):
            raise ValueError('recovery job identity mismatch')
        ids.add(job['id'])
    qualifiers = [job for job in jobs if job.get('name') == QUALIFIER]
    proofs = [job for job in jobs if job.get('name', '').startswith(PROOF)]
    if (len(qualifiers) != 1 or len(proofs) != 1 or proofs[0]['name'] != PROOF + expected
            or any(job.get('status') != 'completed' or job.get('conclusion') != 'success' for job in qualifiers + proofs)):
        raise ValueError('hosted qualifier/proof is missing or does not bind this predecessor')
    completed = qualifiers[0].get('completed_at')
    if predecessor_state(p, previous, ci) != status:
        raise Pending('predecessor CI changed during hosted verification')
    fresh_runs = pages(public_api, '/actions/runs?event=push&head_sha=' + implementation, 'workflow_runs', p.remaining)
    fresh = [row for row in fresh_runs if isinstance(row, dict) and row.get('path') == PATH]
    if fresh != [row for row in runs if row.get('path') == PATH]:
        raise Pending('hosted recovery attempt changed during verification')
    check_age(completed, now)
    return dict(schema=1, tag=previous['ref'].removeprefix('refs/tags/'), absent=True,
                draft_visibility='reviewed hosted installation token', fingerprint=expected,
                run_id=latest['id'], attempt=latest['run_attempt'], qualifier_id=qualifiers[0]['id'],
                proof_id=proofs[0]['id'], completed_at=completed, predecessor_ci=status)


def qualify():
    github, ci = load('release-github'), load('release-ci')
    def git(*args):
        return subprocess.check_output(['git', *args], text=True, timeout=20).strip()
    sha = os.environ.get('GITHUB_SHA', '')
    if (os.environ.get('GITHUB_ACTIONS') != 'true' or os.environ.get('GITHUB_REPOSITORY') != REPO
            or os.environ.get('GITHUB_REF') != 'refs/heads/main' or os.environ.get('GITHUB_EVENT_NAME') != 'push'
            or not re.fullmatch('[0-9a-f]{40}', sha) or git('rev-parse', 'HEAD') != sha
            or not os.environ.get('GITHUB_TOKEN')):
        raise ValueError('hosted recovery execution context is unverified')
    workflow(git, sha)
    run_id, attempt = int(os.environ['GITHUB_RUN_ID']), int(os.environ['GITHUB_RUN_ATTEMPT'])
    if not positive(run_id) or not positive(attempt): raise ValueError('invalid hosted run identity')
    found = re.search(r'^version: "([0-9]+\.[0-9]+\.[0-9]+)"$', git('show', sha + ':ha-ops/config.yaml'), re.M)
    if not found: raise ValueError('missing predecessor version')
    ref = 'refs/tags/' + found[1]
    def remote():
        rows = git('ls-remote', 'origin', ref, ref + '^{}').splitlines()
        result = dict(line.split()[::-1] for line in rows)
        if len(result) != len(rows): raise ValueError('duplicate remote annotation')
        return result
    observed = remote()
    if not observed:
        print('Recovery qualification not applicable: version has no published tag')
        return
    if set(observed) != {ref, ref + '^{}'}: raise ValueError('predecessor must be annotated')
    previous = dict(ref=ref, sha=observed[ref + '^{}'], tag_object=observed[ref])
    status = ci.strict_status(ref, previous['sha'], ci.push_runs(previous['sha']))
    if status['status'] == 'green':
        print('Recovery qualification not applicable: predecessor CI is green')
        return
    if not ci.recovery_predecessor_failed(status):
        raise ValueError('predecessor CI is not terminal failed')
    # The exact reviewed job grants contents:write to its installation token.
    # Keep user-token permission qualification in release_absence unchanged.
    github.scan_release_absence(found[1])
    fresh = ci.strict_status(ref, previous['sha'], ci.push_runs(previous['sha']))
    if fresh != status or remote() != observed: raise ValueError('predecessor changed during hosted scan')
    result = fingerprint(sha, previous, status, run_id, attempt)
    with open(os.environ['GITHUB_OUTPUT'], 'a', encoding='utf-8') as output:
        output.write('fingerprint=' + result + '\n')
    print('Hosted recovery observation complete: ' + result)


if __name__ == '__main__':
    try:
        if sys.argv[1:] != ['qualify']: raise ValueError('expected qualify')
        qualify()
    except (ValueError, KeyError, OSError, subprocess.SubprocessError) as error:
        print('Recovery qualification blocked: ' + str(error), file=sys.stderr)
        sys.exit(1)
