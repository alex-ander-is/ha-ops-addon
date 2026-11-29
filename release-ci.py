#!/usr/bin/env python3
"""Require the GitHub Actions push checks for an exact HA Ops branch commit."""

import argparse
import json
import re
from urllib.error import URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


RUNS_URL = "https://api.github.com/repos/alex-ander-is/ha-ops-addon/actions/runs"
EXPECTED_WORKFLOWS = {
    ".github/workflows/native-topology.yml",
    ".github/workflows/local-virtualization.yml",
}


def push_runs(sha):
    for page in range(1, 11):
        params = urlencode({"head_sha": sha, "event": "push", "per_page": 100, "page": page})
        request = Request(f"{RUNS_URL}?{params}", headers={"Cache-Control": "no-cache"})
        with urlopen(request, timeout=15) as response:
            runs = json.load(response)["workflow_runs"]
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


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("branch")
    parser.add_argument("sha")
    args = parser.parse_args()
    if not re.fullmatch("[0-9a-f]{40}", args.sha):
        parser.error("expected a full Git commit SHA")
    try:
        require_green(args.branch, args.sha, push_runs(args.sha))
    except (OSError, URLError, ValueError, KeyError) as error:
        raise SystemExit(f"CI for {args.branch} at {args.sha} is unverified: {error}")
    print(f"GitHub Actions passed for {args.branch} at {args.sha}")


if __name__ == "__main__":
    main()
