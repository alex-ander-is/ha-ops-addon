#!/usr/bin/env python3
"""Compute and verify HA Ops release versions against an explicit impact type."""

import argparse
import re
import subprocess
import sys


VERSION_PATH = "ha-ops/config.yaml"
CHANGELOG_PATH = "ha-ops/CHANGELOG.md"
METADATA_PATHS = {VERSION_PATH, CHANGELOG_PATH}
KINDS = ("major", "minor", "patch")
VERSION_RE = re.compile(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\Z")
CONFIG_VERSION_RE = re.compile(r'^version: "([^"]+)"$', re.MULTILINE)


class ReleaseError(ValueError):
    pass


def run_git(*args):
    result = subprocess.run(["git", *args], text=True, capture_output=True)
    if result.returncode:
        raise ReleaseError(result.stderr.strip() or f"git {' '.join(args)} failed")
    return result.stdout.strip()


def parse_version(value):
    match = VERSION_RE.fullmatch(value)
    if not match:
        raise ReleaseError(f"invalid version {value!r}; expected X.Y.Z")
    return tuple(int(part) for part in match.groups())


def next_version(current, kind):
    major, minor, patch = parse_version(current)
    if kind == "major":
        return f"{major + 1}.0.0"
    if kind == "minor":
        return f"{major}.{minor + 1}.0"
    if kind == "patch":
        return f"{major}.{minor}.{patch + 1}"
    raise ReleaseError(f"unknown release type {kind!r}")


def version_at(revision):
    content = run_git("show", f"{revision}:{VERSION_PATH}")
    matches = CONFIG_VERSION_RE.findall(content)
    if len(matches) != 1:
        raise ReleaseError(f"expected one quoted version in {VERSION_PATH} at {revision}")
    parse_version(matches[0])
    return matches[0]


def available_version(current, kind, target=None):
    version = next_version(current, kind)
    if kind == "patch":
        tags = set(run_git("tag", "--list").splitlines())
        while version != target and version in tags:
            version = next_version(version, "patch")
    return version


def trailer(message, name):
    matches = re.findall(rf"^{re.escape(name)}: ([^\n]+)$", message, re.MULTILINE)
    if len(matches) != 1 or not matches[0].strip():
        raise ReleaseError(f"release commit must have exactly one nonempty {name} trailer")
    return matches[0].strip()


def changelog_section(text, version):
    headings = list(re.finditer(r"^## ([0-9]+\.[0-9]+\.[0-9]+)$", text, re.MULTILINE))
    matches = [(index, match) for index, match in enumerate(headings) if match.group(1) == version]
    if len(matches) != 1:
        raise ReleaseError(f"expected exactly one changelog section for {version}")
    index, match = matches[0]
    end = headings[index + 1].start() if index + 1 < len(headings) else len(text)
    return index, text[match.end():end]


def _standard_release(base, head, metadata_only=False, require_tag=True, check_existing_tag=True):
    old = version_at(base)
    new = version_at(head)
    message = run_git("log", "-1", "--format=%B", head)
    kind = trailer(message, "Release-Type")
    if kind not in KINDS:
        raise ReleaseError(f"Release-Type must be one of {', '.join(KINDS)}")
    trailer(message, "Release-Impact")
    expected = available_version(old, kind, target=new) if metadata_only else next_version(old, kind)
    if new != expected:
        raise ReleaseError(f"{kind} release from {old} must be {expected}, not {new}")

    old_changelog = run_git("show", f"{base}:{CHANGELOG_PATH}")
    new_changelog = run_git("show", f"{head}:{CHANGELOG_PATH}")
    new_index, section = changelog_section(new_changelog, new)
    old_index, old_section = changelog_section(new_changelog, old)
    if new_index >= old_index or not re.search(r"^[-*] \S", section, re.MULTILINE):
        raise ReleaseError(f"{CHANGELOG_PATH} needs a nonempty {new} section before {old}")
    _, prior_section = changelog_section(old_changelog, old)
    if old_section != prior_section:
        raise ReleaseError("the previous released changelog section changed")

    if metadata_only:
        parents = run_git("rev-list", "--parents", "-n", "1", head).split()[1:]
        if parents != [run_git("rev-parse", base)]:
            raise ReleaseError("the release metadata commit must directly follow the verified branch tip")
        paths = set(run_git("diff", "--name-only", base, head).splitlines())
        if paths != METADATA_PATHS:
            raise ReleaseError("the release metadata commit must change only config.yaml and CHANGELOG.md")
        old_config = run_git("show", f"{base}:{VERSION_PATH}")
        new_config = run_git("show", f"{head}:{VERSION_PATH}")
        if CONFIG_VERSION_RE.sub(f'version: "{new}"', old_config) != new_config:
            raise ReleaseError("the metadata commit may change only the version line in config.yaml")
        if new_index != 0 or new_changelog.replace(f"## {new}{section}", "", 1) != old_changelog:
            raise ReleaseError("the metadata commit must prepend one section and preserve the changelog")
    if require_tag or (check_existing_tag and metadata_only and run_git("tag", "--list", new)):
        if run_git("cat-file", "-t", f"refs/tags/{new}") != "tag":
            raise ReleaseError(f"tag {new} must be annotated")
        if run_git("rev-parse", f"refs/tags/{new}^{{}}") != run_git("rev-parse", head):
            raise ReleaseError(f"tag {new} must point to the release commit")
    return old, new, kind


MAX_RECOVERY_DEPTH = 32


def _unchanged_recovery_metadata(original, implementation):
    if original == run_git('rev-parse', implementation):raise ReleaseError('recovery requires a strict descendant')
    run_git('merge-base','--is-ancestor',original,implementation)
    if run_git('log','--full-history','--format=%H',original+'..'+implementation,'--',*sorted(METADATA_PATHS)):
        raise ReleaseError('release metadata changed after failed predecessor')
    for path in METADATA_PATHS:
        if run_git('ls-tree',original,'--',path)!=run_git('ls-tree',implementation,'--',path):raise ReleaseError('recovery metadata identity differs')


def recovery_chain(head):
    """Validate one bounded public chain, returning its ordinary business root."""
    current=run_git('rev-parse',head);seen=set();seals=[]
    for _ in range(MAX_RECOVERY_DEPTH+1):
        if current in seen:raise ReleaseError('duplicate recovery predecessor')
        seen.add(current)
        message=run_git('log','-1','--format=%B',current)
        rows=re.findall(r'^release-recovery-for:.*$',message,re.M|re.I)
        parents=run_git('rev-list','--parents','-n','1',current).split()[1:]
        if len(parents)!=1:raise ReleaseError('recovery metadata must have one parent')
        if not rows:
            result=_standard_release(parents[0],current,True,False,False);root=current;root_message=message;break
        if len(seals)>=MAX_RECOVERY_DEPTH:raise ReleaseError('recovery chain depth exceeded')
        if len(rows)!=1 or not re.fullmatch(r'Release-Recovery-For: [0-9a-f]{40}',rows[0]):raise ReleaseError('recovery requires one canonical provenance trailer')
        original=rows[0].split(': ',1)[1];implementation=parents[0]
        if run_git('rev-parse',current+'^{tree}')!=run_git('rev-parse',implementation+'^{tree}'):raise ReleaseError('recovery seal must preserve the reviewed tree')
        _unchanged_recovery_metadata(original,implementation)
        seals.append((current,original,implementation,message));current=original
    else:raise ReleaseError('recovery chain depth exceeded')
    for commit,original,implementation,message in seals:
        if message!=root_message+'\n\nRelease-Recovery-For: '+original:raise ReleaseError('recovery business message differs from original metadata')
    return dict(root=root,message=root_message,result=result,seals=seals)


def recovery_source(original, implementation):
    if not re.fullmatch('[0-9a-f]{40}',original):raise ReleaseError('invalid recovery predecessor')
    chain=recovery_chain(original);_unchanged_recovery_metadata(original,implementation)
    return chain['result']


def recovery_message(original):
    return recovery_chain(original)['message']+'\n\nRelease-Recovery-For: '+original


def recovery_seal(head):
    message=run_git('log','-1','--format=%B',head)
    if not re.search(r'^release-recovery-for:',message,re.M|re.I):return None
    chain=recovery_chain(head);commit,original,implementation,_=chain['seals'][0];result=chain['result']
    return dict(original=original,implementation=implementation,version=result[1],kind=result[2],old=result[0])


def check_release(base, head, metadata_only=False, require_tag=True):
    seal = recovery_seal(head) if metadata_only else None
    if seal is None: return _standard_release(base, head, metadata_only, require_tag)
    if run_git('rev-parse',base) != seal['implementation']: raise ReleaseError('recovery base must be its reviewed parent')
    version=seal['version']
    if require_tag or run_git('tag','--list',version):
        if run_git('cat-file','-t','refs/tags/'+version) != 'tag' or run_git('rev-parse','refs/tags/'+version+'^{}') != run_git('rev-parse',head):
            raise ReleaseError('recovery tag must be annotated and target the exact seal')
    return seal['old'], version, seal['kind']


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)
    next_parser = subparsers.add_parser("next", help="calculate the next version")
    next_parser.add_argument("current")
    next_parser.add_argument("kind", choices=KINDS)
    next_parser.add_argument("--available", action="store_true")
    version_parser = subparsers.add_parser("version", help="read the version at a Git revision")
    version_parser.add_argument("revision")
    check_parser = subparsers.add_parser("check", help="verify a committed release against its base")
    check_parser.add_argument("base")
    check_parser.add_argument("head")
    check_parser.add_argument("--metadata-only", action="store_true")
    check_parser.add_argument("--without-tag", action="store_true")
    args = parser.parse_args()
    if args.command == "next":
        calculate = available_version if args.available else next_version
        print(calculate(args.current, args.kind))
    elif args.command == "version":
        print(version_at(args.revision))
    else:
        old, new, kind = check_release(args.base, args.head, args.metadata_only, not args.without_tag)
        print(f"Verified {kind} release: {old} -> {new}")


if __name__ == "__main__":
    try:
        main()
    except ReleaseError as error:
        raise SystemExit(f"Release policy: {error}")
