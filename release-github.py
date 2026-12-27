#!/usr/bin/env python3
"""Publish or verify changelog-backed GitHub Releases for existing verified tags."""
import argparse
import importlib.util
import json
import math
import os
from pathlib import Path
import re
import subprocess
import time
from urllib.error import HTTPError
from urllib.parse import urljoin
from urllib.request import Request, urlopen


def release_token():
    spec = importlib.util.spec_from_file_location('release_auth', Path(__file__).with_name('release-auth.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.token()

REPO = 'alex-ander-is/ha-ops-addon'
API = 'https://api.github.com/repos/' + REPO
VERSION = re.compile(r'[0-9]+\.[0-9]+\.[0-9]+')


def git(*args):
    return subprocess.check_output(['git', *args], text=True, timeout=20).strip()


def notes_for(tag, sha, git_read=None):
    read = git_read or git
    if not VERSION.fullmatch(tag) or not re.fullmatch(r'[0-9a-f]{40}', sha):
        raise ValueError('Expected an existing semantic version tag and full commit SHA')
    observed = dict(line.split()[::-1] for line in read('ls-remote', 'origin', 'refs/tags/' + tag,
                                                     'refs/tags/' + tag + '^{}').splitlines())
    if observed.get('refs/tags/' + tag + '^{}') != sha or read('rev-parse', tag + '^{}') != sha:
        raise ValueError('Remote annotated tag does not match the verified commit')
    config = read('show', sha + ':ha-ops/config.yaml')
    if not re.search(r'^version: "' + re.escape(tag) + r'"$', config, re.M):
        raise ValueError('Tagged App version does not match the tag')
    changelog = read('show', sha + ':ha-ops/CHANGELOG.md')
    found = re.search(r'^## ' + re.escape(tag) + r'\s*\n(.*?)(?=^## |\Z)', changelog, re.M | re.S)
    if not found or not found[1].strip():
        raise ValueError('Tagged changelog has no release notes for this version')
    base = f'https://github.com/{REPO}/blob/{tag}/ha-ops/CHANGELOG.md'
    # Changelog-relative Markdown links need absolute URLs on the Releases page.
    return re.sub(r'\]\((\.{1,2}/[^\s)]+)\)', lambda m: '](' + urljoin(base, m[1]) + ')', found[1].strip())


def request(path, payload=None, *, authenticated=False, public=False, remaining=lambda: 15):
    headers = {'Accept': 'application/vnd.github+json', 'Cache-Control': 'no-cache',
               'Content-Type': 'application/json'}
    if public and (payload is not None or authenticated):
        raise ValueError('public observations cannot authenticate or mutate')
    token = None if public else release_token()
    if not public and (payload is not None or authenticated or token):
        if not token:
            raise ValueError('Publishing requires GITHUB_TOKEN with Contents write permission')
        headers['Authorization'] = 'Bearer ' + token
    data = None if payload is None else json.dumps(payload).encode()
    try:
        with urlopen(Request(API + path, data=data, headers=headers), timeout=max(.001, min(15, remaining()))) as response:
            raw = response.read(2 * 1024 * 1024 + 1)
            if len(raw) > 2 * 1024 * 1024:
                raise ValueError('Oversized GitHub Release response')
            return json.loads(raw)
    except HTTPError as exc:
        if exc.code == 404 and payload is None and not authenticated:
            return None
        raise ValueError(f'GitHub Release request failed: HTTP {exc.code}') from None


def release_absence(tag, remaining=lambda: 15):
    """Prove absence through authenticated draft-visible listing, never tag 404."""
    if not release_token():
        raise ValueError('credential-required: GITHUB_TOKEN with verified repository push access')
    repository = request('', authenticated=True, remaining=remaining)
    if not isinstance(repository, dict) or repository.get('full_name') != REPO or repository.get('permissions', {}).get('push') is not True:
        raise ValueError('draft visibility is unverified: repository push access required')
    return scan_release_absence(tag, remaining)


def scan_release_absence(tag, remaining=lambda: 15):
    """Authenticated listing; caller must independently establish draft authority."""
    for page in range(1, 11):
        releases = request('/releases?per_page=100&page=' + str(page), authenticated=True, remaining=remaining)
        if not isinstance(releases, list) or len(releases) > 100 or any(not isinstance(item, dict) or not isinstance(item.get('tag_name'), str) for item in releases):
            raise ValueError('invalid authenticated Release listing')
        if any(item['tag_name'] == tag for item in releases):
            raise ValueError('predecessor has a Release record, possibly draft; preserve checkpoint')
        if len(releases) < 100:
            return {'tag': tag, 'absent': True, 'draft_visibility': 'authenticated repository push access', 'pages': page}
    raise ValueError('Release listing pagination exhausted; absence unverified')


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


def wait_for_release(tag, notes, timeout, authorize=lambda: None, observations=None):
    deadline = time.monotonic() + timeout
    while True:
        authorize()
        if check_release(request('/releases/tags/' + tag), tag, notes): return
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            raise TimeoutError('GitHub Release missing; inspect the Publish GitHub Release workflow and resume')
        if observations is not None: observations.invalidate()
        time.sleep(min(5, remaining))


def publish(tag, sha, notes, readback_timeout=120, authorize=lambda: None, observations=None):
    if observations is not None: observations.invalidate()
    try:
        return _publish(tag, sha, notes, readback_timeout, authorize, observations)
    finally:
        if observations is not None: observations.invalidate()


def _publish(tag, sha, notes, readback_timeout, authorize, observations):
    authorize()
    existing = request('/releases/tags/' + tag)
    if check_release(existing, tag, notes):
        print('GitHub Release already verified: ' + tag)
        return
    # The tag must already exist. Never let the API silently create a new tag.
    payload = dict(tag_name=tag, target_commitish=sha, name='HA Ops ' + tag,
                   body=notes, draft=False, prerelease=False, make_latest='legacy')
    # Never blindly retry a POST with an uncertain result. A rerun first reads
    # the exact tag Release above and verifies it before considering a write.
    authorize()
    if observations is not None: observations.invalidate()
    request('/releases', payload)
    wait_for_release(tag, notes, readback_timeout, authorize, observations)
    print('GitHub Release published and verified: ' + tag)


def load_ci():
    spec=importlib.util.spec_from_file_location('release_ci',Path(__file__).with_name('release-ci.py'))
    ci=importlib.util.module_from_spec(spec);spec.loader.exec_module(ci)
    return ci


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
        ci = load_ci()
        ref = 'refs/tags/' + args.tag
        observations = ci.Observations('github-release-publish')
        annotation = None
        def authorize():
            nonlocal annotation
            if (os.environ.get('GITHUB_EVENT_NAME') == 'push' and os.environ.get('GITHUB_JOB') == 'publish'
                    and os.environ.get('GITHUB_WORKFLOW_REF') == REPO + '/' + ci.NATIVE + '@' + ref):
                ci.publisher_gate(ref, args.sha, observations=observations)
            elif ci.strict_status(ref, args.sha, ci.push_runs(args.sha), observations=observations)['status'] != 'green':
                raise ValueError('Exact-tag complete CI profile is not green; no Release published')
            if notes_for(args.tag, args.sha) != notes:
                raise ValueError('tag/notes changed after CI observations')
            proof = ci.recovery_public_guard(args.sha, expected_annotation=annotation)
            if proof is not None: annotation = proof['annotation']
        publish(args.tag, args.sha, notes, args.timeout, authorize, observations)
    else:
        wait_for_release(args.tag, notes, args.timeout)
        print('GitHub Release verified: ' + args.tag)


if __name__ == '__main__':
    main()
