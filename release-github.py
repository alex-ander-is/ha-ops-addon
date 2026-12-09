#!/usr/bin/env python3
"""Publish or verify changelog-backed GitHub Releases for existing verified tags."""
import argparse
import importlib.util
import json
import math
import os
import re
import subprocess
import time
from urllib.error import HTTPError
from urllib.parse import urljoin
from urllib.request import Request, urlopen

REPO = 'alex-ander-is/ha-ops-addon'
API = 'https://api.github.com/repos/' + REPO
VERSION = re.compile(r'[0-9]+\.[0-9]+\.[0-9]+')


def git(*args):
    return subprocess.check_output(['git', *args], text=True, timeout=20).strip()


def notes_for(tag, sha):
    if not VERSION.fullmatch(tag) or not re.fullmatch(r'[0-9a-f]{40}', sha):
        raise ValueError('Expected an existing semantic version tag and full commit SHA')
    observed = dict(line.split()[::-1] for line in git('ls-remote', 'origin', 'refs/tags/' + tag,
                                                     'refs/tags/' + tag + '^{}').splitlines())
    if observed.get('refs/tags/' + tag + '^{}') != sha or git('rev-parse', tag + '^{}') != sha:
        raise ValueError('Remote annotated tag does not match the verified commit')
    config = git('show', sha + ':ha-ops/config.yaml')
    if not re.search(r'^version: "' + re.escape(tag) + r'"$', config, re.M):
        raise ValueError('Tagged App version does not match the tag')
    changelog = git('show', sha + ':ha-ops/CHANGELOG.md')
    found = re.search(r'^## ' + re.escape(tag) + r'\s*\n(.*?)(?=^## |\Z)', changelog, re.M | re.S)
    if not found or not found[1].strip():
        raise ValueError('Tagged changelog has no release notes for this version')
    base = f'https://github.com/{REPO}/blob/{tag}/ha-ops/CHANGELOG.md'
    # Changelog-relative Markdown links need absolute URLs on the Releases page.
    return re.sub(r'\]\((\.{1,2}/[^\s)]+)\)', lambda m: '](' + urljoin(base, m[1]) + ')', found[1].strip())


def request(path, payload=None):
    headers = {'Accept': 'application/vnd.github+json', 'Cache-Control': 'no-cache',
               'Content-Type': 'application/json'}
    if payload is not None:
        token = os.environ.get('GITHUB_TOKEN')
        if not token:
            raise ValueError('Publishing requires GITHUB_TOKEN with Contents write permission')
        headers['Authorization'] = 'Bearer ' + token
    data = None if payload is None else json.dumps(payload).encode()
    try:
        with urlopen(Request(API + path, data=data, headers=headers), timeout=15) as response:
            raw = response.read(2 * 1024 * 1024 + 1)
            if len(raw) > 2 * 1024 * 1024:
                raise ValueError('Oversized GitHub Release response')
            return json.loads(raw)
    except HTTPError as exc:
        if exc.code == 404 and payload is None:
            return None
        raise ValueError(f'GitHub Release request failed: HTTP {exc.code}') from None


def check_release(release, tag, notes):
    if release is None:
        return False
    body = (release.get('body') or '').replace('\r\n', '\n')
    # Retrospective records retain an explicit historical provenance footer.
    if (release.get('tag_name') != tag or release.get('draft') is not False
            or release.get('prerelease') is not False
            or not release.get('published_at')
            or release.get('html_url') != f'https://github.com/{REPO}/releases/tag/{tag}'
            or not (body.strip() == notes or body.startswith(notes + '\n\n---\nOriginal tagged commit: '))):
        raise ValueError('Existing GitHub Release differs from the tagged changelog; inspect without overwriting it')
    return True


def publish(tag, sha, notes):
    existing = request('/releases/tags/' + tag)
    if check_release(existing, tag, notes):
        print('GitHub Release already verified: ' + tag)
        return
    # The tag must already exist. Never let the API silently create a new tag.
    payload = dict(tag_name=tag, target_commitish=sha, name='HA Ops ' + tag,
                   body=notes, draft=False, prerelease=False, make_latest='legacy')
    # Never blindly retry a POST with an uncertain result. A rerun first reads
    # the exact tag Release above and verifies it before considering a write.
    request('/releases', payload)
    if not check_release(request('/releases/tags/' + tag), tag, notes):
        raise ValueError('Published Release was not readable; inspect before retrying')
    print('GitHub Release published and verified: ' + tag)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('publish', 'verify'))
    parser.add_argument('tag')
    parser.add_argument('sha')
    parser.add_argument('--timeout', type=float, default=120)
    args = parser.parse_args()
    if not math.isfinite(args.timeout) or args.timeout <= 0 or args.timeout > 1800:
        parser.error('timeout must be positive and at most 1800 seconds')
    if args.action == 'publish' and not VERSION.fullmatch(args.tag):
        print('Not a release tag; nothing to publish')
        return
    if git('remote', 'get-url', 'origin') not in (
            f'git@github.com:{REPO}.git', f'https://github.com/{REPO}', f'https://github.com/{REPO}.git'):
        raise ValueError('Unexpected release repository')
    if args.action == 'publish' and not args.sha:
        args.sha = git('rev-parse', args.tag + '^{}')
    notes = notes_for(args.tag, args.sha)
    if args.action == 'publish':
        spec = importlib.util.spec_from_file_location('release_ci', 'release-ci.py')
        ci = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(ci)
        status = ci.strict_status('refs/tags/' + args.tag, args.sha, ci.push_runs(args.sha))
        if status['status'] == 'pending':
            print('Waiting for the other exact-tag CI workflow; its completion will trigger publication')
            return
        if status['status'] != 'green':
            raise ValueError('Exact-tag CI is not green; no Release published')
        publish(args.tag, args.sha, notes)
    else:
        deadline = time.monotonic() + args.timeout
        while not check_release(request('/releases/tags/' + args.tag), args.tag, notes):
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise TimeoutError('GitHub Release missing; inspect the Publish GitHub Release workflow and resume')
            time.sleep(min(5, remaining))
        print('GitHub Release verified: ' + args.tag)


if __name__ == '__main__':
    main()
