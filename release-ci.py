#!/usr/bin/env python3
"""Require the GitHub Actions push checks for an exact HA Ops branch commit."""

import argparse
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


def push_runs(sha, remaining=lambda: 15):
    for page in range(1, 11):
        params = urlencode({"head_sha": sha, "event": "push", "per_page": 100, "page": page})
        request = Request(f"{RUNS_URL}?{params}", headers={"Cache-Control": "no-cache"})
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
    observed = set()
    incomplete = []
    for run in runs:
        if (run["event"], run["head_branch"], run["head_sha"]) != ("push", branch, sha):
            continue
        observed.add(run["path"].split("@", 1)[0])
        if (run["status"], run["conclusion"]) != ("completed", "success"):
            incomplete.append(f'{run["status"]}/{run["conclusion"]}: {run["html_url"]}')
    for workflow in sorted(EXPECTED_WORKFLOWS - observed):
        incomplete.append(f"missing run for {workflow}")
    if incomplete:
        raise ValueError("; ".join(incomplete))


def strict_status(ref, sha, runs):
    if not re.fullmatch(r'refs/(?:heads|tags)/[^\s]+', ref):
        raise ValueError('expected complete branch/tag ref')
    selected = {}
    identities = set()
    runs_by_id = {}
    ids_by_number = {}
    for run in runs:
        if (run.get('event'), run.get('head_branch'), run.get('head_sha'), run.get('display_title')) != ('push', ref.split('/', 2)[2], sha, 'HA Ops CI | ' + ref):
            continue
        path = run.get('path', '').split('@', 1)[0]
        if path not in EXPECTED_WORKFLOWS:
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
    observed = []
    status = 'green'
    for path in sorted(EXPECTED_WORKFLOWS):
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
    # A failed peer never authorizes recovery while another latest attempt is pending.
    if any(row.get('lifecycle') != 'completed' for row in observed):
        status = 'pending'
    return {'status': status, 'runs': observed}


def wait_for_ci(ref, sha, timeout, poll=10, report=lambda state: None):
    deadline = time.monotonic() + timeout
    previous = None
    while True:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError('CI deadline reached; resume the same publication')
        state = strict_status(ref, sha, push_runs(sha, lambda: max(0.001, deadline - time.monotonic())))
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
