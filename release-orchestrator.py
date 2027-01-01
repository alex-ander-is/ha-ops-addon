#!/usr/bin/env python3
"""One reviewed intent, eight release gates, and a durable completion receipt."""
import argparse
import base64
import hashlib
import importlib.util
import json
import math
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import time
from datetime import datetime, timezone
from contextlib import contextmanager

sys.dont_write_bytecode = True


def load_module(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(filename))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


publication = load_module('release_publication', 'release-publication.py')
ci = load_module('release_ci', 'release-ci.py')
github = load_module('release_github', 'release-github.py')
policy = load_module('release_policy', 'release-policy.py')
metadata = load_module('release_metadata', 'release-metadata.py')
recovery = load_module('release_recovery', 'release-recovery.py')
Blocked = publication.Blocked
PHASES = ('admit', 'qualify', 'implementation', 'metadata', 'metadata-commit',
          'metadata-publication', 'tag', 'release', 'close', 'complete')


class Pending(Blocked):
    pass


class Failed(Blocked):
    pass


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def read_json(path, *, private=False, limit=16 * 1024 * 1024):
    path = Path(os.path.abspath(path))
    for parent in [*reversed(path.parents), path]:
        if parent.is_symlink():
            raise Blocked('symlink release input/evidence refused')
    if private:
        raw = publication.read_private(path, limit)
    else:
        fd = os.open(str(path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        with os.fdopen(fd, 'rb') as stream:
            info = os.fstat(stream.fileno())
            if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_uid != os.getuid() or info.st_size > limit:
                raise Blocked('unsafe or oversized release input')
            raw = stream.read(limit + 1)
            if len(raw) > limit:
                raise Blocked('oversized release input')
    return json.loads(raw)


def validate_intent_structure(value):
    errors = []
    keys = {'schema', 'kind', 'impact', 'notes', 'implementation_sha', 'review', 'scope',
            'context', 'owned_branches', 'failed_predecessor'}
    if type(value) is not dict:
        raise Blocked('intent must be an object')
    for key in sorted(set(value) - keys): errors.append('unknown field: ' + key)
    for key in sorted(keys - {'failed_predecessor'} - set(value)): errors.append('missing field: ' + key)
    if type(value.get('schema')) is not int or value.get('schema') != 1: errors.append('schema must be 1')
    if value.get('kind') not in policy.KINDS: errors.append('kind must be major, minor or patch')
    for key in ('impact', 'context'):
        text = value.get(key)
        if not isinstance(text, str) or not text.strip() or len(text) > 2048 or any(ord(c) < 32 for c in text):
            errors.append(key + ' must be a nonempty single line')
    if isinstance(value.get('impact'), str) and re.match(r'^Release-(?:Type|Impact):', value['impact']):
        errors.append('impact must not inject a release trailer')
    if isinstance(value.get('impact'), str) and value['impact'] != value['impact'].strip():
        errors.append('impact must not contain surrounding whitespace')
    notes = value.get('notes')
    if (not isinstance(notes, str) or len(notes) > 32768 or not re.search(r'^[-*] [A-Za-z].{8,}', notes, re.M)
            or '\x00' in notes or '\r' in notes or '.' in notes.splitlines() or re.search('[\u0400-\u04ff]', notes)):
        errors.append('notes require substantive English bullet text without protocol delimiters')
    if isinstance(notes, str):
        try:
            subject = metadata.extract_subject(notes)
        except ValueError as error:
            errors.append(str(error)); subject = ''
        if re.match(r'^Release-(?:Type|Impact):', subject): errors.append('notes subject must not inject a release trailer')
    if not isinstance(value.get('implementation_sha'), str) or not publication.SHA.fullmatch(value['implementation_sha']):
        errors.append('implementation_sha must be a full lowercase SHA')
    if not isinstance(value.get('review'), str) or not re.fullmatch(r'\.codex-audit/runs/[A-Za-z0-9_-]+/state\.json', value['review']):
        errors.append('review must name an existing audit-run state.json')
    scope = value.get('scope')
    if not isinstance(scope, list) or not scope or any(not isinstance(p, str) or not p or p.startswith('/') or '..' in p.split('/') for p in scope):
        errors.append('scope must list reviewed repository paths')
    branches = value.get('owned_branches')
    if not isinstance(branches, list) or len(branches) > 32:
        errors.append('owned_branches must be an explicit bounded list')
    else:
        seen = set()
        for item in branches:
            if type(item) is not dict or set(item) != {'local_ref', 'tip', 'remote_ref', 'remote_tip', 'context'}:
                errors.append('owned branch needs exact local/remote refs, tips and context'); continue
            ref = item['local_ref']
            if not isinstance(ref, str) or not ref.startswith('refs/heads/') or ref == 'refs/heads/main' or ref in seen:
                errors.append('owned branch local ref must be unique and not main')
            seen.add(str(ref))
            if not isinstance(item['tip'], str) or not publication.SHA.fullmatch(item['tip']): errors.append('owned branch tip must be full SHA')
            if not isinstance(item['context'], str) or not item['context'].strip(): errors.append('owned branch context required')
            if (item['remote_ref'], item['remote_tip']) != (None, None):
                if item['remote_ref'] != ref or item['remote_tip'] != item['tip']: errors.append('owned remote ref/tip must exactly match local ownership')
    if 'failed_predecessor' in value and (not isinstance(value['failed_predecessor'], str) or not policy.VERSION_RE.fullmatch(value['failed_predecessor'])):
        errors.append('failed_predecessor must be an exact semantic tag')
    if errors: raise Blocked('; '.join(errors))
    return value


def validate_intent(value):
    value = validate_intent_structure(value)
    try:
        metadata.subject(value['notes'])
    except ValueError as error:
        raise Blocked(str(error)) from error
    return value


def completed_scoped_report(report):
    """Honor explicit audited scope without accepting incomplete reviewer proof."""
    fields = ('title', 'evidence', 'reproduction', 'expected', 'actual', 'reachability',
              'external_effect', 'violated_guarantee', 'failure_class', 'scope_reason', 'scope_evidence')
    if (not isinstance(report, dict) or 'blocked' in report
            or not isinstance(report.get('checks'), list) or not report['checks']
            or any(not isinstance(check, str) or not check.strip() for check in report['checks'])
            or report.get('proposed_tests') != [] or not isinstance(report.get('findings'), list)):
        return False
    return all(isinstance(finding, dict) and finding.get('scope') == 'out_of_scope'
               and all(isinstance(finding.get(field), str) and finding[field].strip() for field in fields)
               for finding in report['findings'])


def status_closeout(p, review, intent, review_digest):
    """Qualify at most the two finite monotonic document status moves, read-only."""
    def refuse():
        raise Blocked('unsupported status closeout; obtain exact-candidate review')
    if (os.environ.get('GIT_REPLACE_REF_BASE') is not None
            or p.git('for-each-ref', '--count=1', '--format=%(objectname)', 'refs/replace/')
            or p.git('rev-parse', '--is-shallow-repository') != 'false'
            or (p.gitdir / 'info/grafts').exists() or (p.gitdir / 'info/grafts').is_symlink()):
        refuse()
    def obj(oid, kind, limit=1024 * 1024):
        if not publication.SHA.fullmatch(oid): refuse()
        if p.git('--no-replace-objects', 'cat-file', '-t', oid) != kind: refuse()
        size = p.git('--no-replace-objects', 'cat-file', '-s', oid)
        if not size.isdecimal() or int(size) > limit: refuse()
        return p.command(['git', '--no-replace-objects', 'cat-file', kind, oid], raw=True)
    def entries(oid):
        raw = obj(oid, 'tree')
        result = {}; offset = 0; previous = None
        while offset < len(raw):
            end = raw.find(b'\0', offset)
            if end < 0 or end + 21 > len(raw): refuse()
            header = raw[offset:end].split(b' ', 1)
            if len(header) != 2: refuse()
            mode, name = header
            if (mode not in (b'40000', b'100644', b'100755', b'120000', b'160000')
                    or not name or name in (b'.', b'..') or name.lower() == b'.git'
                    or b'/' in name or name in result): refuse()
            # Git compares directory names as though suffixed with '/', files NUL.
            key = name + (b'/' if mode == b'40000' else b'\0')
            if previous is not None and key <= previous: refuse()
            binary_oid = raw[end + 1:end + 21]
            if binary_oid == b'\0' * 20: refuse()
            result[name] = (mode, binary_oid.hex()); offset = end + 21; previous = key
        return result
    def locate(tree, path):
        bits = path.split(b'/')
        for i, bit in enumerate(bits):
            mode, oid = entries(tree).get(bit, (None, None))
            if i == len(bits) - 1:
                if mode not in (b'100644', b'100755'): refuse()
                return mode, oid
            if mode != b'40000': refuse()
            tree = oid
    def changes(a, b, allowed, prefix=b''):
        left, right = entries(a), entries(b); found = []
        for name in sorted(left.keys() | right.keys()):
            if left.get(name) == right.get(name): continue
            path = prefix + name
            if name not in left or name not in right: refuse()
            mode, before = left[name]; newmode, after = right[name]
            if mode != newmode: refuse()
            if mode == b'40000' and any(x.startswith(path + b'/') for x in allowed):
                found.extend(changes(before, after, allowed, path + b'/'))
            elif path in allowed and mode in (b'100644', b'100755'):
                found.append((path, before, after))
            else: refuse()
        return found
    original = review['commit']; candidate = intent['implementation_sha']
    accepted = review.get('intent')
    if not isinstance(accepted, dict) or not isinstance(accepted.get('goal'), str) or not isinstance(review.get('task'), str): refuse()
    numbers = [re.findall(r'\btask\s+(\d+)\b', text, re.I) for text in (review['task'], accepted['goal'])]
    if any(not x or len(set(x)) != 1 for x in numbers) or numbers[0][0] != numbers[1][0]: refuse()
    number = numbers[0][0]; original_tree = review['reviewed_tree']
    original_header = obj(original, 'commit', 16384).split(b'\n\n', 1)[0].splitlines()
    if [x[5:].decode() for x in original_header if x.startswith(b'tree ')] != [original_tree]: refuse()
    backlog = obj(locate(original_tree, b'Backlog.md')[1], 'blob')
    if b'```' in backlog or b'~~~' in backlog: refuse()
    rows = list(re.finditer(rb'(?m)^- (\d+)\. [^\r\n]+', backlog))
    matches = [x for x in rows if x[1] == number.encode()]
    if len(matches) != 1: refuse()
    row = re.fullmatch(rb'- (\d+)\. \[(TODO|IN_PROGRESS|DONE)\] [^\r\n]+', matches[0][0])
    if row is None: refuse()
    row_offset = matches[0].start()
    following = [x.start() for x in rows if x.start() > row_offset]
    section = backlog[row_offset:min(following) if following else len(backlog)]
    lines = section.splitlines(keepends=True); kept = [lines[0]]
    for line in lines[1:]:
        if line.strip() and not line.startswith(b' '): break
        if line.lstrip().startswith((b'```', b'~~~')): refuse()
        kept.append(line)
    section = b''.join(kept)
    labels = re.findall(rb'(?m)^ *- (?:Detailed task and acceptance|Plan and acceptance):[^\r\n]*', section)
    if len(labels) != 1: refuse()
    clauses = re.findall(rb'(?m)^  - (?:Detailed task and acceptance|Plan and acceptance): ([^\r\n]+)', section)
    if len(clauses) != 1: refuse()
    links = re.findall(rb'\[[^\]\r\n]+\]\(([^)\r\n]+)\)', clauses[0])
    if len(links) != 1 or not clauses[0].startswith(b'['): refuse()
    assignment = links[0]
    if (len(assignment) > 1024 or not re.fullmatch(rb'docs/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*\.md', assignment)
            or any(part in (b'.', b'..') for part in assignment.split(b'/'))): refuse()
    if not isinstance(accepted.get('scope', []), list) or any(not isinstance(x, str) for x in accepted.get('scope', [])): refuse()
    named = accepted['goal'] + '\n' + '\n'.join(accepted.get('scope', []) if isinstance(accepted.get('scope', []), list) else [])
    if not re.search(r'(?<![A-Za-z0-9_./-])' + re.escape(assignment.decode()) + r'(?![A-Za-z0-9_./-])', named): refuse()
    assignment_blob = obj(locate(original_tree, assignment)[1], 'blob')
    old = b'Status: TODO; decisions complete, feature not implemented. Checked'
    new = b'Status: IMPLEMENTED; locally and in Lab verified. Checked'
    # The assignment's actual status is immediately after its heading and blank line.
    status = re.match(rb'#[^\r\n]+(\r?\n)\1(?P<status>' + re.escape(old) + b'|' + re.escape(new) + b')', assignment_blob)
    if status is None: refuse()
    allowed = {b'Backlog.md', assignment}; chain = []; current = candidate
    while current != original:
        if len(chain) == 2: refuse()  # Each of the two status moves can occur only once.
        commit = obj(current, 'commit', 16384)
        header = commit.split(b'\n\n', 1)[0].splitlines()
        parents = [x[7:].decode() for x in header if x.startswith(b'parent ')]
        trees = [x[5:].decode() for x in header if x.startswith(b'tree ')]
        if len(parents) != 1 or len(trees) != 1: refuse()
        chain.append((current, parents[0], trees[0])); current = parents[0]
    prior_tree = original_tree; seen = set(); proof = []
    for sha, parent, tree in reversed(chain):
        changed = changes(prior_tree, tree, allowed)
        if not changed: refuse()
        records = []
        for path, before, after in changed:
            if path in seen: refuse()
            a, b = obj(before, 'blob'), obj(after, 'blob')
            if path == b'Backlog.md':
                if row[2] not in (b'TODO', b'IN_PROGRESS'): refuse()
                expected = a[:row_offset + row.start(2)] + b'DONE' + a[row_offset + row.end(2):]
            else:
                if status['status'] != old: refuse()
                expected = a[:status.start('status')] + new + a[status.end('status'):]
            if a == expected or b != expected: refuse()
            seen.add(path); records.append(dict(path=path.decode(), before=before, after=after))
        proof.append(dict(commit=sha, parent=parent, tree=tree, paths=records)); prior_tree = tree
    effective = sorted(set(review['task_paths']) | {x.decode() for x in seen})
    if intent['scope'] != effective: refuse()
    return dict(schema=1, review_reference=intent['review'], review_digest=review_digest,
                reviewed_sha=original, reviewed_tree=original_tree, reviewed_scope=sorted(review['task_paths']),
                candidate_sha=candidate, candidate_tree=prior_tree, effective_scope=effective,
                task=number, assignment=assignment.decode(), commits=proof, mechanically_qualified=True)


def closeout_field(proof):
    return {'status_closeout': proof} if proof is not None else {}


def validate_journal(state, root, gitdir):
    if (type(state) is not dict or type(state.get('schema')) is not int or state['schema'] != 1
            or state.get('root') != root or state.get('gitdir') != str(gitdir)
            or not isinstance(state.get('origin'), str) or state.get('phase') not in PHASES
            or state.get('status') not in ('active', 'complete')
            or not re.fullmatch('[0-9a-f]{64}', str(state.get('intent_digest')))):
        raise Blocked('coordinator identity/schema mismatch')
    validate_intent_structure(state.get('intent'))
    identity = {'intent': state['intent'], 'review_digest': state.get('review_digest'), 'origin': state['origin'], 'workflow': state.get('workflow')}
    if 'status_closeout' in state: identity['status_closeout'] = state['status_closeout']
    if state.get('same_version'): identity['same_version'] = state['same_version']
    if state.get('published_successor'): identity['published_successor'] = state['published_successor']
    if state['intent_digest'] != digest(identity):
        raise Blocked('coordinator immutable intent mismatch')
    if state['status'] == 'complete' and (state['phase'] != 'complete' or not isinstance(state.get('receipt'), dict)
            or state['receipt'].get('complete') is not True or state['receipt'].get('blockers') != []
            or any(state['receipt'].get(key) != state.get(key) for key in ('intent_digest', 'review_digest', 'version', 'metadata_sha'))):
        raise Blocked('complete state has no verified receipt')
    if state['status'] == 'complete' and {k:state[k] for k in ('status_closeout',) if k in state} != {k:state['receipt'][k] for k in ('status_closeout',) if k in state['receipt']}:
        raise Blocked('receipt closeout identity mismatch')
    return state


class Runner:
    def __init__(self, timeout=600, poll=10):
        self.p = publication.Publication(timeout, poll)
        self.path = self.p.private / 'coordinator.json'
        self.state = None
        self.intent_path = None
        self.retry_effect = None
        self.observations = ci.Observations('release-runner')
        self.p.observations = self.observations
        self.p.ci_module = ci

    def save(self, phase=None, **values):
        if phase or 'effect' in values or 'metadata_issuance' in values: self.observations.invalidate()
        if phase:
            self.state.update(phase=phase, outcome='active', blockers=[], next_action=None)
        self.state.update(values, updated=timestamp())
        publication.durable_json(self.path, self.state)

    @contextmanager
    def ownership(self):
        with publication.publication_lock(self.p.private):
            try:
                yield
            except BaseException as error:
                self.observations.invalidate()
                if self.state is not None and self.state.get('status') == 'active':
                    outcome = 'pending' if isinstance(error, Pending) else 'failed' if isinstance(error, Failed) else 'unknown' if isinstance(error, (TimeoutError, subprocess.TimeoutExpired, KeyboardInterrupt)) else 'needs-attention'
                    self.save(outcome=outcome, blockers=[str(error)], next_action='Inspect evidence, then repeat the same immutable intent; retry only a confirmed unpublished named effect.')
                raise

    def load(self):
        if not self.path.exists() and not self.path.is_symlink(): return None
        state = validate_journal(read_json(self.path, private=True), self.p.root, self.p.gitdir)
        if state['origin'] != publication.ORIGIN: raise Blocked('coordinator origin mismatch')
        return state

    def review(self, intent):
        reviewed, tree, proof = self.review_details(intent)
        return reviewed, tree

    def review_details(self, intent):
        review = read_json(Path(self.p.root) / intent['review'])
        original = review.get('commit')
        if not isinstance(original, str) or not publication.SHA.fullmatch(original): raise Blocked('invalid original review commit')
        tree = self.p.git(*(['--no-replace-objects'] if original != intent['implementation_sha'] else []), 'rev-parse', original + '^{tree}')
        if (type(review.get('schema')) is not int or review.get('schema') != 3 or review.get('status') != 'committed' or review.get('phase') != 'committed'
                or review.get('reviewed_tree') != tree
                or review.get('run') != Path(intent['review']).parent.name or review.get('repo') != self.p.root
                or review.get('report_contract') not in (2, 3) or review.get('audit_profile') not in ('full', 'short')
                or review.get('active_roles') != {} or review.get('open_in_scope') != []
                or (original == intent['implementation_sha'] and sorted(review.get('task_paths', [])) != sorted(intent['scope']))):
            raise Blocked('review is not committed/clean for this exact SHA/tree/scope')
        reports = review.get('round_reports', {})
        required = ('tester-contract',) if review.get('audit_profile') == 'short' else ('tester-contract', 'tester-failure', 'tester-integration')
        if any(not completed_scoped_report(reports.get(role)) for role in required):
            raise Blocked('required completed clean tester reports missing')
        if (type(review.get('round')) is not int or review['round'] < 0
                or not isinstance(review.get('commit_snapshot'), dict)
                or review['commit_snapshot'].get('head') != original or review['commit_snapshot'].get('status') != []
                or not isinstance(review.get('events'), list)
                or not any(isinstance(event, dict) and event.get('type') == 'committed' and event.get('commit') == original for event in review['events'])
                or not isinstance(review.get('test_results'), list)
                or any(not any(isinstance(result, dict) and result.get('role') == role and result.get('round') == review['round']
                               and result.get('report') == reports[role] for result in review['test_results']) for role in required)):
            raise Blocked('audit commit/result ledger is incomplete or stale')
        proof = status_closeout(self.p, review, intent, digest(review)) if original != intent['implementation_sha'] else None
        return digest(review), proof['candidate_tree'] if proof else tree, proof

    def workflow(self, sha):
        try:
            return ci.source_profile(sha, self.p.git, admission=True)['digest']
        except (ValueError, KeyError) as error:
            raise Blocked(str(error)) from error

    def review_binding(self, intent):
        reviewed, tree, proof = self.review_details(intent)
        if reviewed != self.state['review_digest'] or tree != self.state['implementation_tree'] or closeout_field(proof) != {k:self.state[k] for k in ('status_closeout',) if k in self.state}:
            raise Blocked('review evidence changed')

    def context(self):
        if self.intent_path and validate_intent(read_json(self.intent_path)) != self.state['intent']:
            raise Blocked('intent changed during release')
        self.review_binding(self.state['intent'])
        if (self.p.git('remote', 'get-url', 'origin') != publication.ORIGIN
                or self.p.git('remote', 'get-url', '--push', 'origin') != publication.ORIGIN
                or self.p.git('branch', '--show-current') != 'main'):
            raise Blocked('release origin or branch changed')
        flags = self.p.git('ls-files', '-v', '-z').split('\0')
        if any(record and not record.startswith('H ') for record in flags):
            raise Blocked('hidden index input refused')

    def guard(self, sha=None):
        self.context()
        head = self.p.guards()
        if head != (sha or self.state.get('metadata_sha') or self.state['intent']['implementation_sha']):
            raise Blocked('candidate HEAD changed')
        if self.workflow(head) != self.state['workflow']:
            raise Blocked('workflow identity changed')
        return head

    def ci_state(self, ref, sha, *, complete=False):
        state = ci.strict_status(ref, sha, ci.push_runs(sha, self.p.remaining), self.p.remaining, observations=self.observations)
        if state['status'] == 'pending': raise Pending('exact-ref latest CI attempts are pending')
        if state['status'] != 'green': raise Failed('exact-ref latest CI attempts failed')
        if complete:
            self.p.command(['python3', 'release-policy.py', 'check', sha + '^', sha, '--metadata-only', '--without-tag'])
            if self.workflow(sha) != self.state['workflow']: raise Blocked('full-suite workflow changed')
        return dict(state, profile='complete' if complete else 'required', workflow_contract=self.state['workflow'])

    def qualify(self):
        directory = self.p.private / ('qualify-' + self.state['intent_digest'][:16])
        self.save(effect={'name': 'qualification', 'path': str(directory)})
        if directory.exists() or directory.is_symlink():
            recorded = self.state.get('scratch') or {}
            current = directory.lstat()
            if (not stat.S_ISDIR(current.st_mode) or recorded.get('path') != str(directory)
                    or (current.st_dev, current.st_ino, current.st_uid) != (recorded.get('device'), recorded.get('inode'), recorded.get('uid'))):
                raise Blocked('qualification scratch ownership is unverified')
            shutil.rmtree(directory)
        directory.mkdir(mode=0o700)
        os.chown(directory, -1, os.getgid())
        info = directory.stat()
        self.save(scratch={'path': str(directory), 'device': info.st_dev, 'inode': info.st_ino, 'uid': info.st_uid})
        env = dict(os.environ, TMPDIR=str(directory))
        self.p.command(['python3', 'dev/check_env.py', '--group', 'node', '--tmp-root', str(directory)])
        self.p.command(['python3', 'dev/check_env.py', '--group', 'native-files', '--tmp-root', str(directory)])
        evidence = self.p.private / ('qualification-evidence-' + self.state['intent_digest'][:16])
        command = ['python3', 'dev/test_runner.py', '--artifacts', str(evidence), '--deadline', str(self.p.remaining()), '--', '--basetemp=' + str(directory / 'pytest'),
                   'ha-ops/tests/test_release_readiness.py',
                   'ha-ops/tests/test_release_orchestrator.py::test_input_schema_aggregates_errors',
                   'ha-ops/tests/test_release_orchestrator.py::test_checkout_restoration']
        result = self.p.command(command, env=env, transport=True, stream=True)
        if result: raise Failed('local release qualification failed')
        current = directory.stat()
        if (current.st_dev, current.st_ino, current.st_uid) != (info.st_dev, info.st_ino, info.st_uid):
            raise Blocked('qualification scratch identity changed')
        shutil.rmtree(directory)
        self.save(scratch=None, qualification={'status': 'passed', 'checks': command[7:], 'evidence': str(evidence), 'at': timestamp()})

    def predecessor(self):
        previous = self.p.load()
        if previous is None or previous['status'] == 'green': return
        named = self.state['intent'].get('failed_predecessor')
        archive_record = self.state.get('predecessor')
        if archive_record and previous['phase'] == 'branch' and previous['sha'] == self.state['intent']['implementation_sha']:
            archive = read_json(self.p.private / archive_record['file'], private=True)
            if archive.get('successor') != self.state['intent_digest'] or hashlib.sha256(publication.read_private(self.p.private / archive_record['file'])).hexdigest() != archive_record['sha256']:
                raise Blocked('conflicting predecessor activation')
            return
        if previous['phase'] != 'tag':
            if previous.get('ci', {}).get('status') == 'failed':
                fresh = ci.strict_status(previous['ref'], previous['sha'], ci.push_runs(previous['sha'], self.p.remaining))
                if not ci.definitively_failed(fresh): raise Pending('prior branch failure is no longer definitive')
            return
        if (not named or previous['ref'] != 'refs/tags/' + named
                or previous['status'] not in ('published', 'waiting') or not previous.get('tag_object')):
            raise Blocked('name the exact definitively failed published predecessor')
        raw = publication.read_private(self.p.path, 32768)
        expected = {previous['ref']: previous['tag_object'], previous['ref'] + '^{}': previous['sha']}
        reviewed_version = self.p.command(['python3', 'release-policy.py', 'version', self.state['intent']['implementation_sha']])
        if named != reviewed_version: raise Blocked('named predecessor differs from reviewed implementation version')
        # Bootstrap is an ordinary branch publication with an isolated, owned
        # checkpoint. The failed tag checkpoint remains immutable until proof.
        recovery.workflow(self.p.git, self.state['intent']['implementation_sha'])
        recovery.predecessor_state(self.p, previous, ci)
        if not self.state.get('qualification'):
            self.guard(); self.qualify(); self.guard()
        original = self.p
        bootstrap = original.implementation_bootstrap(self.state['intent_digest'])
        self.save(bootstrap={'file': bootstrap.path.name, 'predecessor_sha256': hashlib.sha256(raw).hexdigest()})
        try:
            self.p = bootstrap
            self.publish('implementation', self.state['intent']['implementation_sha'])
        finally:
            self.p = original
        if publication.read_private(self.p.path, 32768) != raw:
            raise Blocked('predecessor checkpoint changed during bootstrap')
        def verify():
            try:
                absence = recovery.verify(self.p, previous, self.state['intent']['implementation_sha'], ci, github)
            except recovery.Pending as error:
                raise Pending(str(error)) from error
            self.save(hosted_recovery={'predecessor': {key: previous[key] for key in ('ref', 'sha', 'tag_object')}, 'proof': absence})
            return absence['predecessor_ci'], absence
        fresh, absence = verify()
        if self.p.remote(previous['ref']) != expected: raise Blocked('predecessor changed after API observations')
        self.guard()
        name = 'predecessor-' + hashlib.sha256(raw + self.state['intent_digest'].encode() + digest(absence).encode()).hexdigest() + '.json'
        archive = {'schema': 1, 'checkpoint': base64.b64encode(raw).decode(), 'checkpoint_sha256': hashlib.sha256(raw).hexdigest(),
                   'remote': expected, 'ci': fresh, 'release': absence, 'successor': self.state['intent_digest']}
        self.save(effect={'name': 'archive-predecessor', 'file': name})
        destination = self.p.private / name
        if destination.exists() or destination.is_symlink():
            if read_json(destination, private=True) != archive: raise Blocked('predecessor archive conflicts')
        else:
            self.hosted_age(absence)
            publication.durable_json(destination, archive)
        self.save(predecessor={'file': name, 'sha256': hashlib.sha256(publication.read_private(destination)).hexdigest()}, effect={'name': 'activate-successor'})
        if publication.read_private(self.p.path, 32768) != raw: raise Blocked('predecessor checkpoint changed')
        old = self.p.remote('refs/heads/main').get('refs/heads/main')
        if not old: raise Blocked('origin main unavailable')
        if self.p.remote(previous['ref']) != expected: raise Blocked('predecessor changed before activation')
        activation_ci, activation_absence = verify()
        if activation_ci != fresh or activation_absence != absence:
            raise Pending('predecessor or hosted proof changed before activation')
        self.guard()
        self.p.state = dict(schema=1, root=self.p.root, gitdir=str(self.p.gitdir), origin=publication.ORIGIN,
                            phase='branch', ref='refs/heads/main', sha=self.state['intent']['implementation_sha'], old=old, tag_object=None)
        self.hosted_age(activation_absence)
        self.p.save('intent')

    def hosted_age(self, proof):
        if proof:
            try:
                recovery.check_age(proof['completed_at'])
            except recovery.Pending as error:
                raise Pending(str(error)) from error

    def hosted_guard(self):
        value = self.state.get('hosted_recovery')
        if value and not self.state.get('metadata_sha'):
            try:
                return recovery.verify(self.p, value['predecessor'], self.state['intent']['implementation_sha'], ci, github)
            except recovery.Pending as error:
                raise Pending(str(error)) from error

    def publish(self, gate, sha, *, complete=False):
        self.guard(sha)
        if gate != 'implementation':
            self.save(implementation_ci=self.ci_state('refs/heads/main', self.state['intent']['implementation_sha']))
        if gate == 'metadata-publication' and self.p.remote('refs/heads/main') not in (
                {'refs/heads/main': self.state['intent']['implementation_sha']}, {'refs/heads/main': sha}):
            raise Blocked('origin main changed before metadata publication')
        self.save(effect={'name': 'publish-' + gate, 'sha': sha})
        previous = self.p.load()
        unissued = previous is not None and previous['status'] == 'intent' and previous['sha'] == sha
        def before_effect(name):
            self.guard(sha)
            if gate != 'implementation':
                self.ci_state('refs/heads/main', self.state['intent']['implementation_sha'])
            if gate == 'tag':
                self.ci_state('refs/heads/main', sha, complete=True)
                if self.p.remote('refs/heads/main') != {'refs/heads/main': sha}:
                    raise Blocked('origin main changed before tag effect')
                observed = self.p.remote(self.p.state['ref'])
                if name == 'annotation' and observed: raise Blocked('version appeared remotely before local annotation')
            else:
                observed = self.p.remote('refs/heads/main')
                if observed not in ({'refs/heads/main': self.p.state['old']}, {'refs/heads/main': sha}):
                    raise Blocked('origin main changed before push')
            if self.state.get('same_version'): self.p.same_version_guard(sha, tag=gate=='tag')
            elif gate == 'implementation': self.retired_metadata_guard()
            self.hosted_guard()
            # CI and remote reads above may block: local authority must be last.
            self.guard(sha)
        self.p.before_effect = before_effect
        self.p.transport_destination = publication.ORIGIN
        try:
            self.p.execute('tag' if gate == 'tag' else 'branch', self.retry_effect == gate or unissued,
                           owner=self.state['intent_digest'])
        except Blocked:
            status = (self.p.state or {}).get('ci', {}).get('status')
            if status == 'pending': raise Pending('exact-ref CI is pending; repeat the same intent to observe')
            if status == 'failed': raise Failed('exact-ref CI failed; preserve this attempt')
            raise
        finally:
            self.p.before_effect = None
            self.p.transport_destination = 'origin'
        self.guard(sha)
        state = self.ci_state('refs/tags/' + self.state['version'] if gate == 'tag' else 'refs/heads/main', sha, complete=complete)
        self.save(**{gate + '_ci': state})

    def prepare_recovery_metadata(self):
        self.context()
        same=self.state['same_version']; implementation=same['implementation']
        message=policy.recovery_message(same['original'])
        tree=self.p.git('rev-parse',implementation+'^{tree}')
        issuance=dict(parent=implementation,tree=tree,message=message,same_version=same,intent_digest=self.state['intent_digest'])
        head=self.p.git('rev-parse','HEAD')
        if head==implementation:
            self.guard(implementation); self.ci_state('refs/heads/main',implementation)
            self.p.same_version_guard(head)
            if self.p.remote('refs/heads/main')!={'refs/heads/main':implementation}:raise Blocked('main changed before recovery seal')
            self.guard(implementation)
            self.save('metadata-commit',version=same['version'],metadata_tree=tree,metadata_issuance=issuance,effect={'name':'recovery-seal','parent':implementation})
            self.p.same_version_guard(head); self.guard(implementation)
            self.p.git('commit','--allow-empty','-m',message)
            head=self.p.git('rev-parse','HEAD')
        elif self.state.get('metadata_issuance')!=issuance:
            raise Blocked('recovery child lacks exact durable issuance')
        seal=policy.recovery_seal(head)
        if not seal or seal['original']!=same['original'] or seal['implementation']!=implementation or self.p.git('rev-parse',head+'^{tree}')!=tree:
            raise Blocked('unexpected recovery child')
        self.save('metadata-publication',metadata_sha=head)
        self.guard(head)

    def prepare_metadata(self):
        if self.state.get('same_version'): return self.prepare_recovery_metadata()
        self.context()
        implementation = self.state['intent']['implementation_sha']
        head = self.p.git('rev-parse', 'HEAD')
        if head != implementation:
            if self.state.get('hosted_recovery') and not self.state.get('metadata_sha'):
                witness = self.state.get('metadata_issuance')
                expected = dict(schema=1, parent=implementation, tree=self.state.get('metadata_tree'),
                                message=metadata.historical_commit_message(self.state['intent']['kind'], self.state['intent']['impact'], self.state['intent']['notes']),
                                intent_digest=self.state['intent_digest'])
                if (not isinstance(witness, dict) or any(witness.get(key) != value for key, value in expected.items())
                        or not isinstance(witness.get('proof'), dict)
                        or witness.get('proof_digest') != digest(witness['proof'])
                        or witness['proof'].get('fingerprint') != recovery.fingerprint(implementation, self.state['hosted_recovery']['predecessor'],
                            witness['proof']['predecessor_ci'], witness['proof']['run_id'], witness['proof']['attempt'])):
                    raise Blocked('metadata child has no durable hosted issuance witness')
            if (not self.state.get('metadata_tree') or self.p.git('rev-parse', 'HEAD^') != implementation
                    or self.p.git('rev-parse', 'HEAD^{tree}') != self.state['metadata_tree']):
                raise Blocked('unexpected metadata child; inspect before recovery')
        else:
            self.hosted_guard()
            self.ci_state('refs/heads/main', implementation)
            if not self.state.get('version'):
                self.guard(implementation)
                current_version = self.p.command(['python3', 'release-policy.py', 'version', implementation])
                for _ in range(100):
                    version = self.p.command(['python3', 'release-policy.py', 'next', current_version, self.state['intent']['kind'], '--available'])
                    if self.state.get('published_successor') and version!=self.state['published_successor']['target_version']:raise Blocked('explicit published successor cannot change its requested patch version')
                    ref = 'refs/tags/' + version
                    reserved = self.p.remote(ref)
                    if reserved and self.state.get('published_successor'):raise Blocked('explicit successor patch version became reserved')
                    if not reserved: break
                    if self.state['intent']['kind'] != 'patch': raise Blocked('computed major/minor version already reserved')
                    self.save(effect={'name': 'observe-reserved-tag', 'ref': ref, 'remote': reserved})
                    self.guard(implementation)
                    self.p.git('fetch', '--no-tags', publication.ORIGIN, ref + ':' + ref)
                    if self.p.remote(ref) != reserved or self.p.git('rev-parse', ref) != reserved.get(ref):
                        raise Blocked('reserved tag changed during exact fetch')
                else: raise Blocked('reserved patch version inventory exceeds bound')
                self.save(version=version, effect={'name': 'metadata-files', 'parent': implementation})
            if self.p.remote('refs/heads/main') != {'refs/heads/main': implementation}:
                raise Blocked('origin main changed before metadata preparation')
            # Read raw committed bytes to preserve all trailing newlines.
            original = [self.p.command(['git', 'show', implementation + ':' + p], raw=True).decode('utf-8') for p in ('ha-ops/config.yaml', 'ha-ops/CHANGELOG.md')]
            rendered = metadata.render(self.state['version'], self.state['intent']['notes'], *original)
            allowed = {'ha-ops/config.yaml', 'ha-ops/CHANGELOG.md'}
            changed = set(self.p.git('diff', '--name-only', 'HEAD').splitlines())
            staged = set(self.p.git('diff', '--cached', '--name-only').splitlines())
            untracked = self.p.git('ls-files', '--others', '--exclude-standard')
            if (changed | staged) - allowed or untracked: raise Blocked('unrelated work during metadata preparation')
            for path, old, new in zip(('ha-ops/config.yaml', 'ha-ops/CHANGELOG.md'), original, rendered):
                target = Path(path)
                if target.is_symlink() or target.read_text() not in (old, new): raise Blocked('unexpected release-file bytes')
                indexed = self.p.command(['git', 'show', ':' + path], raw=True).decode('utf-8')
                mode = self.p.git('ls-tree', implementation, '--', path).split(' ', 1)[0]
                index_mode = self.p.git('ls-files', '--stage', '--', path).split(' ', 1)[0]
                if indexed not in (old, new) or mode != index_mode or mode not in ('100644', '100755') or bool(target.stat().st_mode & stat.S_IXUSR) != (mode == '100755'):
                    raise Blocked('unexpected staged metadata bytes or file modes')
            self.context()
            if self.p.git('rev-parse', 'HEAD') != implementation: raise Blocked('metadata parent changed')
            for path, old, new in zip(('ha-ops/config.yaml', 'ha-ops/CHANGELOG.md'), original, rendered):
                target = Path(path)
                if target.is_symlink() or target.read_bytes() not in (old.encode('utf-8'), new.encode('utf-8')):
                    raise Blocked('metadata working bytes changed before preparation')
            self.observations.invalidate()
            metadata.prepare(self.state['version'], self.state['intent']['notes'], original)
            self.context()
            if self.p.git('rev-parse', 'HEAD') != implementation: raise Blocked('metadata parent changed before staging')
            for path, new in zip(('ha-ops/config.yaml', 'ha-ops/CHANGELOG.md'), rendered):
                if Path(path).is_symlink() or Path(path).read_bytes() != new.encode('utf-8'):
                    raise Blocked('metadata working bytes changed before staging')
            self.p.git('add', '--', 'ha-ops/config.yaml', 'ha-ops/CHANGELOG.md')
            self.save('metadata-commit', metadata_tree=self.p.git('write-tree'), effect={'name': 'metadata-commit', 'parent': implementation})
            self.context()
            self.ci_state('refs/heads/main', implementation)
            if self.p.remote('refs/heads/main') != {'refs/heads/main': implementation}:
                raise Blocked('origin main changed before metadata commit')
            issuance_proof = self.hosted_guard()
            self.context()
            if self.p.git('rev-parse', 'HEAD') != implementation: raise Blocked('metadata parent changed after observation')
            self.p.git('diff', '--cached', '--quiet', self.state['metadata_tree'], '--')
            if set(self.p.git('diff', '--cached', '--name-only', implementation).splitlines()) != allowed:
                raise Blocked('metadata staged scope changed after observation')
            for path, expected in zip(('ha-ops/config.yaml', 'ha-ops/CHANGELOG.md'), rendered):
                target = Path(path)
                if target.is_symlink() or target.read_bytes() != expected.encode('utf-8'):
                    raise Blocked('intended metadata working bytes changed after observation')
                indexed = self.p.command(['git', 'show', ':' + path], raw=True)
                mode = self.p.git('ls-tree', implementation, '--', path).split(' ', 1)[0]
                if indexed != expected.encode('utf-8') or bool(target.stat().st_mode & stat.S_IXUSR) != (mode == '100755'):
                    raise Blocked('intended metadata index/mode changed after observation')
            self.context()
            if self.p.git('rev-parse', 'HEAD') != implementation: raise Blocked('metadata parent changed before commit')
            # Persist authorization before issue so a lost commit response can
            # reconcile this exact child after the observation later expires.
            self.hosted_age(issuance_proof)
            self.save(metadata_issuance=dict(schema=1, parent=implementation, tree=self.state['metadata_tree'],
                      message=metadata.commit_message(self.state['intent']['kind'], self.state['intent']['impact'], self.state['intent']['notes']),
                      intent_digest=self.state['intent_digest'], proof=issuance_proof, proof_digest=digest(issuance_proof)))
            self.hosted_age(issuance_proof)
            # Commit the validated index, never implicitly restage worktree paths.
            self.p.git('commit', *metadata.commit_arguments(self.state['intent']['kind'], self.state['intent']['impact'], self.state['intent']['notes'])[:-3])
            head = self.p.git('rev-parse', 'HEAD')
        if self.p.git('rev-parse', head + '^{tree}') != self.state['metadata_tree']:
            raise Blocked('metadata child tree differs from intended tree')
        self.p.command(['python3', 'release-policy.py', 'check', implementation, head, '--metadata-only', '--without-tag'])
        # Verify an already-issued child; only historical identity reconstruction preserves legacy subjects.
        expected_message = metadata.historical_commit_message(self.state['intent']['kind'], self.state['intent']['impact'], self.state['intent']['notes'])
        if self.p.git('log', '-1', '--format=%B', head) != expected_message:
            raise Blocked('metadata commit message differs from admitted intent')
        self.save('metadata-publication', metadata_sha=head)
        self.guard(head)

    def verify_release(self):
        if self.state.get('same_version'):self.p.same_version_guard(self.state['metadata_sha'],tag=True)
        sha, tag = self.state['metadata_sha'], self.state['version']
        self.guard(sha)
        ref = 'refs/tags/' + tag
        checkpoint = self.p.load()
        if (not checkpoint or checkpoint['phase'] != 'tag' or checkpoint['ref'] != ref or checkpoint['sha'] != sha
                or self.p.remote(ref) != {ref: checkpoint['tag_object'], ref + '^{}': sha}
                or self.p.git('rev-parse', ref) != checkpoint['tag_object']):
            raise Blocked('immutable release annotation changed')
        tag_ci = self.ci_state('refs/tags/' + tag, sha)
        notes = github.notes_for(tag, sha, self.p.git)
        release = github.request('/releases/tags/' + tag, remaining=self.p.remaining)
        if not github.check_release(release, tag, notes): raise Pending('CI-owned GitHub Release is pending')
        latest = github.request('/releases/latest', remaining=self.p.remaining)
        if not isinstance(release.get('id'), int) or not isinstance(latest, dict) or (latest.get('id'), latest.get('tag_name')) != (release['id'], tag):
            raise Pending('matching Release is not verified Latest')
        self.save(tag_ci=tag_ci, release={'id': release['id'], 'url': release['html_url'], 'tag': tag, 'body': release['body'],
                                        'published_at': release['published_at'], 'draft': False, 'prerelease': False, 'latest': True})

    def cleanup(self):
        if self.state.get('same_version'):self.p.same_version_guard(self.state['metadata_sha'],tag=True)
        sha = self.state['metadata_sha']
        self.guard(sha)
        if self.p.remote('refs/heads/main') != {'refs/heads/main': sha}: raise Blocked('published main changed before cleanup')
        self.p.git('merge-base', '--is-ancestor', self.state['intent']['implementation_sha'], sha)
        results = []
        for item in self.state['intent']['owned_branches']:
            ref, tip = item['local_ref'], item['tip']
            self.p.git('check-ref-format', ref)
            self.p.git('merge-base', '--is-ancestor', tip, sha)
            worktrees = self.p.git('worktree', 'list', '--porcelain')
            if 'branch ' + ref + '\n' in worktrees + '\n': raise Blocked('owned branch is in use by a worktree')
            local = self.p.git('for-each-ref', '--format=%(objectname)', ref)
            if local and local != tip: raise Blocked('owned local branch tip changed')
            self.save(effect={'name': 'cleanup', 'ref': ref, 'tip': tip})
            if item['remote_ref']:
                remote = self.p.remote(ref)
                if remote and remote != {ref: tip}: raise Blocked('owned remote branch tip changed')
                if remote:
                    self.guard(sha)
                    if 'branch ' + ref + '\n' in self.p.git('worktree', 'list', '--porcelain') + '\n':
                        raise Blocked('owned branch became in use')
                    self.guard(sha)
                    self.p.command(['git', 'push', '--force-with-lease=' + ref + ':' + tip, publication.ORIGIN, ':' + ref], transport=True)
                if self.p.remote(ref): raise Blocked('owned remote branch deletion unverified')
            self.guard(sha)
            if 'branch ' + ref + '\n' in self.p.git('worktree', 'list', '--porcelain') + '\n':
                raise Blocked('owned branch became in use before local deletion')
            self.guard(sha)
            if local: self.p.git('update-ref', '-d', ref, tip)
            if self.p.git('for-each-ref', '--format=%(objectname)', ref): raise Blocked('owned local branch deletion unverified')
            results.append(dict(item, local_absent=True, remote_absent=bool(item['remote_ref'])))
        self.save(implementation_ci=self.ci_state('refs/heads/main', self.state['intent']['implementation_sha']),
                  **{'metadata-publication_ci': self.ci_state('refs/heads/main', sha, complete=True)})
        # All CI observations precede the final Release/Latest readback.
        self.verify_release()
        checkpoint = self.p.load()
        ref = 'refs/tags/' + self.state['version']
        expected = {'refs/heads/main': sha, ref: checkpoint['tag_object'], ref + '^{}': sha}
        observed = {}
        cleanup_refs = [item['remote_ref'] for item in self.state['intent']['owned_branches'] if item['remote_ref']]
        for line in self.p.git('ls-remote', publication.ORIGIN, *expected, *cleanup_refs).splitlines():
            value, actual_ref = line.split()
            if actual_ref not in expected or actual_ref in observed: raise Blocked('ambiguous final remote closure')
            observed[actual_ref] = value
        if observed != expected: raise Blocked('published main/tag changed during final observations')
        for item in self.state['intent']['owned_branches']:
            if self.p.git('for-each-ref', '--format=%(objectname)', item['local_ref']):
                raise Blocked('owned branch reappeared during final observations')
        self.guard(sha)
        self.save(cleanup=results)
        receipt = {key: self.state.get(key) for key in ('intent_digest', 'review_digest', 'implementation_tree', 'metadata_sha', 'metadata_tree', 'version', 'qualification',
                    'implementation_ci', 'metadata-publication_ci', 'tag_ci', 'release', 'cleanup', 'predecessor', 'workflow')}
        receipt.update(closeout_field(self.state.get('status_closeout')))
        receipt.update(schema=1, implementation_sha=self.state['intent']['implementation_sha'], scope=self.state['intent']['scope'],
                       review_reference=self.state['intent']['review'], context=self.state['intent']['context'],
                       kind=self.state['intent']['kind'], impact=self.state['intent']['impact'], origin=publication.ORIGIN,
                       branch_ref='refs/heads/main', tag_ref='refs/tags/' + self.state['version'], started=self.state['created'],
                       tag_object=checkpoint['tag_object'], peeled_target=sha,
                       complete=True, blockers=[], completed=timestamp())
        receipt_path = self.p.private / ('receipt-' + self.state['intent_digest'] + '.json')
        if receipt_path.exists() or receipt_path.is_symlink():
            retained = read_json(receipt_path, private=True)
            if {k: v for k, v in retained.items() if k != 'completed'} != {k: v for k, v in receipt.items() if k != 'completed'}:
                raise Blocked('retained receipt conflicts; preserve it for inspection')
            receipt = retained
        else:
            publication.durable_json(receipt_path, receipt)
        self.save('complete', status='complete', outcome='complete', blockers=[], next_action=None, receipt=receipt, effect=None)
        return receipt

    def failed_metadata_facts(self, record):
        """Fresh exact, untagged terminal-test failure; no cached failure authority."""
        sha, version = record['sha'], record['version']
        status = ci.strict_status('refs/heads/main', sha, ci.push_runs(sha, self.p.remaining), self.p.remaining)
        if not ci.definitively_failed(status):
            raise Pending('failed metadata latest required attempts are not definitively terminal red')
        ref = 'refs/tags/' + version
        main = 'refs/heads/main'
        observed = {}
        # One final advertisement binds main and both failed-version refs after
        # CI waits. No subsequent network read may stale this absence barrier.
        for line in self.p.git('ls-remote', publication.ORIGIN, main, ref, ref + '^{}').splitlines():
            parts = line.split()
            if (len(parts) != 2 or not publication.SHA.fullmatch(parts[0])
                    or parts[1] not in (main, ref, ref + '^{}') or parts[1] in observed):
                raise Blocked('unexpected failed metadata remote ref response')
            observed[parts[1]] = parts[0]
        if ref in observed or ref + '^{}' in observed:
            raise Blocked('failed metadata version is already tagged')
        if observed != {main: sha}:
            raise Blocked('failed metadata origin/main changed')
        if self.p.git('for-each-ref', '--format=%(objectname)', ref):
            raise Blocked('failed metadata version is already tagged locally')
        return status

    def retired_metadata_guard(self):
        record = self.state.get('retired_metadata')
        if not record: return
        if self.state.get('same_version'):
            self.p.same_version_guard(self.p.git('rev-parse','HEAD'))
            return
        implementation = self.state['intent']['implementation_sha']
        observed = self.p.remote('refs/heads/main')
        if observed == {'refs/heads/main': implementation}: return
        self.failed_metadata_facts(record)

    def rebind(self, intent_path, expected, same_version=False, published_successor=False):
        """Archive an exactly named eligible coordinator before descendant admission."""
        if same_version and published_successor:raise Blocked('rebind recovery modes are mutually exclusive')
        if not re.fullmatch('[0-9a-f]{64}', str(expected)):
            raise Blocked('rebind requires the exact original coordinator SHA256')
        self.intent_path = Path(intent_path).absolute()
        intent = validate_intent(read_json(self.intent_path))
        publication.release_token()
        with publication.publication_lock(self.p.private):
            old = self.load()
            if old is None: raise Blocked('no original coordinator to rebind')
            raw = publication.read_private(self.path)
            if old['intent'] == intent and old.get('lineage', {}).get('original_sha256') == expected:
                if bool(old.get('same_version')) != same_version or bool(old.get('published_successor')) != published_successor: raise Blocked('rebind recovery mode conflicts')
                archive = read_json(self.p.private / old['lineage']['file'], private=True)
                if archive.get('successor') != old['intent_digest'] or hashlib.sha256(base64.b64decode(archive['original'], validate=True)).hexdigest() != expected:
                    raise Blocked('lineage archive mismatch')
                if archive.get('same_version') != old.get('same_version'): raise Blocked('lineage recovery mode mismatch')
                if archive.get('published_successor') != old.get('published_successor'): raise Blocked('published successor lineage mode mismatch')
                if 'original_lineage' in archive and hashlib.sha256(base64.b64decode(archive['original_lineage'],validate=True)).hexdigest()!=archive.get('original_lineage_sha256'):raise Blocked('original same-version lineage archive mismatch')
                if 'checkpoint' in archive and hashlib.sha256(base64.b64decode(archive['checkpoint'], validate=True)).hexdigest() != archive.get('checkpoint_sha256'):
                    raise Blocked('lineage checkpoint archive mismatch')
                if old.get('same_version'):self.p.same_version_guard(old.get('metadata_sha') or old['intent']['implementation_sha'])
                return {'rebound': True, 'intent_digest': old['intent_digest']}
            if hashlib.sha256(raw).hexdigest() != expected: raise Blocked('stale original coordinator digest')
            allowed = {'schema', 'status', 'phase', 'root', 'gitdir', 'origin', 'intent', 'intent_digest',
                       'review_digest', 'implementation_tree', 'status_closeout', 'workflow', 'created', 'updated',
                       'outcome', 'blockers', 'next_action', 'effect'}
            retirement = None
            published = None
            prior_lineage_raw = None
            checkpoint_raw = None
            if published_successor:
                if (old['status']!='active' or old['phase']!='tag' or old.get('effect')!={'name':'publish-tag','sha':old.get('metadata_sha')}):
                    raise Blocked('published successor requires the issued active tag attempt')
                checkpoint=self.p.load();sha=old.get('metadata_sha');version=old.get('version')
                if (not checkpoint or checkpoint['phase']!='tag' or checkpoint['sha']!=sha or checkpoint['ref']!='refs/tags/'+str(version)
                        or checkpoint['status'] not in ('published','waiting') or not checkpoint.get('tag_object') or checkpoint.get('ci',{}).get('status')!='failed'):
                    raise Blocked('published predecessor checkpoint identity/status mismatch')
                if intent['kind']!='patch' or intent.get('failed_predecessor')!=version or policy.version_at(intent['implementation_sha'])!=version:
                    raise Blocked('published successor requires explicit patch intent naming the exact reviewed predecessor version')
                self.p.command(['python3','release-policy.py','check',sha+'^',sha,'--metadata-only'])
                status=recovery.predecessor_state(self.p,checkpoint,ci)
                if not ci.publisher_only_failed(status):raise Blocked('published successor requires terminal publisher-only failure with successful upstream tests')
                target_version=policy.next_version(version,'patch')
                if self.p.git('tag','--list',target_version) or self.p.remote('refs/tags/'+target_version):raise Blocked('explicit successor patch version is already reserved')
                published=dict(sha=sha,version=version,target_version=target_version,tag_object=checkpoint['tag_object'],ci=status)
                checkpoint_raw=publication.read_private(self.p.path)
                if old.get('lineage'):
                    lineage=old['lineage']['file']
                    if not re.fullmatch(r'coordinator-lineage-[0-9a-f-]+\.json',lineage):raise Blocked('invalid original lineage path')
                    prior_lineage_raw=publication.read_private(self.p.private/lineage,16*1024*1024)
            elif old['phase'] == 'metadata-publication':
                allowed |= {'bootstrap', 'hosted_recovery', 'implementation_ci', 'lineage', 'metadata_issuance',
                            'metadata_sha', 'metadata_tree', 'version', 'predecessor', 'qualification', 'scratch', 'metadata-publication_ci', 'retired_metadata', 'same_version'}
                sha = old.get('metadata_sha')
                if (old['status'] != 'active' or set(old) - allowed or not publication.SHA.fullmatch(str(sha))
                        or old.get('effect') != {'name': 'publish-metadata-publication', 'sha': sha}):
                    raise Blocked('not an allowlisted issued metadata branch attempt')
                checkpoint = self.p.load()
                if (not checkpoint or checkpoint['phase'] != 'branch' or checkpoint['ref'] != 'refs/heads/main'
                        or checkpoint['sha'] != sha or checkpoint['status'] not in ('published', 'waiting')
                        or checkpoint.get('tag_object') is not None or checkpoint.get('ci', {}).get('status') != 'failed'
                        or 'purpose' in checkpoint or 'owner' in checkpoint):
                    raise Blocked('failed metadata checkpoint identity/status mismatch')
                checkpoint_raw = publication.read_private(self.p.path)
                implementation = old['intent']['implementation_sha']
                if (self.p.git('rev-parse', sha + '^') != implementation
                        or self.p.git('rev-parse', sha + '^{tree}') != old.get('metadata_tree')
                        or self.p.command(['python3', 'release-policy.py', 'version', sha]) != old.get('version')
                        or (not old.get('same_version') and self.p.git('log', '-1', '--format=%B', sha) != metadata.historical_commit_message(old['intent']['kind'], old['intent']['impact'], old['intent']['notes']))):
                    raise Blocked('failed metadata commit identity changed')
                if old.get('same_version'):
                    seal=policy.recovery_seal(sha);same_old=old['same_version']
                    if (not seal or same_old!={'original':seal['original'],'implementation':implementation,'version':old['version']} or seal['implementation']!=implementation or old.get('metadata_issuance')!={'parent':implementation,'tree':old['metadata_tree'],'message':policy.recovery_message(seal['original']),'same_version':same_old,'intent_digest':old['intent_digest']}):raise Blocked('failed recovery seal identity changed')
                    lineage=old.get('lineage',{}).get('file','')
                    if not re.fullmatch(r'coordinator-lineage-[0-9a-f-]+\.json',lineage):raise Blocked('invalid original lineage path')
                    prior_lineage_raw=publication.read_private(self.p.private/lineage,16*1024*1024)
                    self.p.same_version_guard(sha)
                self.p.command(['python3', 'release-policy.py', 'check', implementation, sha, '--metadata-only', '--without-tag'])
                retirement = {'sha': sha, 'version': old['version']}
                retirement['ci'] = self.failed_metadata_facts(retirement)
            elif old['status'] != 'active' or old['phase'] != 'admit' or set(old) - allowed or old.get('effect') is not None:
                raise Blocked('only an allowlisted pre-effect or terminal failed metadata coordinator may be rebound')
            if same_version and retirement is None: raise Blocked('same-version requires an issued failed untagged metadata attempt')
            prior = old['intent']
            if not published_successor:
                for key in ('kind', 'impact', 'notes', 'context', 'failed_predecessor'):
                    if prior.get(key) != intent.get(key): raise Blocked('rebind business intent changed: ' + key)
            if any(item not in intent['owned_branches'] for item in prior['owned_branches']):
                raise Blocked('rebind cannot discard original branch ownership')
            old_review, old_tree, old_proof = self.review_details(prior)
            if old_review != old['review_digest'] or old_tree != old['implementation_tree'] or closeout_field(old_proof) != {k:old[k] for k in ('status_closeout',) if k in old} or self.workflow(prior['implementation_sha']) != old['workflow']:
                raise Blocked('original review changed')
            if prior['implementation_sha'] == intent['implementation_sha']: raise Blocked('rebind needs a reviewed descendant')
            ancestor = published['sha'] if published else retirement['sha'] if retirement else prior['implementation_sha']
            if ancestor == intent['implementation_sha']: raise Blocked('rebind needs a strict descendant')
            self.p.git('merge-base', '--is-ancestor', ancestor, intent['implementation_sha'])
            for item in intent['owned_branches']:
                self.p.git('check-ref-format', item['local_ref'])
                self.p.git('merge-base', '--is-ancestor', item['tip'], intent['implementation_sha'])
                local = self.p.git('for-each-ref', '--format=%(objectname)', item['local_ref'])
                if local and local != item['tip']: raise Blocked('owned branch tip differs at rebind')
            reviewed, tree, proof = self.review_details(intent)
            workflow = self.workflow(intent['implementation_sha'])
            recovery.workflow(self.p.git, intent['implementation_sha'])
            identity = digest({'intent': intent, 'review_digest': reviewed, 'origin': publication.ORIGIN, 'workflow': workflow, **closeout_field(proof)})
            same = None
            if same_version:
                if read_json(Path(self.p.root)/intent['review']).get('audit_profile')!='full':raise Blocked('same-version repair requires a full independent audit')
                policy.recovery_source(retirement['sha'], intent['implementation_sha'])
                same = dict(original=retirement['sha'], version=retirement['version'], implementation=intent['implementation_sha'])
                identity = digest({'intent': intent, 'review_digest': reviewed, 'origin': publication.ORIGIN, 'workflow': workflow, 'same_version': same, **closeout_field(proof)})
            if published:
                identity=digest({'intent':intent,'review_digest':reviewed,'origin':publication.ORIGIN,'workflow':workflow,'published_successor':published, **closeout_field(proof)})
            name = 'coordinator-lineage-' + expected + '-' + identity + ('-' + digest(retirement) if retirement else '') + '.json'
            archive = {'schema': 1, 'original': base64.b64encode(raw).decode(), 'original_sha256': expected, 'successor': identity}
            if published:
                archive.update(published_successor=published,checkpoint=base64.b64encode(checkpoint_raw).decode(),checkpoint_sha256=hashlib.sha256(checkpoint_raw).hexdigest())
                if prior_lineage_raw is not None:archive.update(original_lineage=base64.b64encode(prior_lineage_raw).decode(),original_lineage_sha256=hashlib.sha256(prior_lineage_raw).hexdigest())
            if retirement and prior_lineage_raw is not None:archive.update(original_lineage=base64.b64encode(prior_lineage_raw).decode(),original_lineage_sha256=hashlib.sha256(prior_lineage_raw).hexdigest())
            if retirement:
                archive.update(checkpoint=base64.b64encode(checkpoint_raw).decode(), checkpoint_sha256=hashlib.sha256(checkpoint_raw).hexdigest(),
                               failed_metadata=retirement, origin_main=retirement['sha'], tag_absent=True)
            self.state = dict(schema=1, status='active', phase='admit', root=self.p.root, gitdir=str(self.p.gitdir), origin=publication.ORIGIN,
                              intent=intent, intent_digest=identity, review_digest=reviewed, implementation_tree=tree, workflow=workflow,
                              created=timestamp(), lineage={'file': name, 'original_sha256': expected})
            self.state.update(closeout_field(proof))
            if same: self.state['same_version'] = same; archive['same_version'] = same
            if published:self.state['published_successor']=published
            if retirement: self.state['retired_metadata'] = retirement
            self.guard(intent['implementation_sha'])
            if publication.read_private(self.path) != raw: raise Blocked('original coordinator changed before archival')
            destination = self.p.private / name
            if destination.exists() or destination.is_symlink():
                if read_json(destination, private=True) != archive: raise Blocked('lineage archive conflicts')
            else: publication.durable_json(destination, archive)
            if retirement:
                fresh = self.failed_metadata_facts(retirement)
                if fresh != retirement['ci']: raise Pending('failed metadata attempts changed during archival')
            if published:
                fresh=recovery.predecessor_state(self.p,checkpoint,ci)
                if fresh!=published['ci']:raise Pending('published predecessor changed during archival')
                if publication.read_private(self.p.path)!=checkpoint_raw:raise Blocked('published checkpoint changed before activation')
                if prior_lineage_raw is not None and publication.read_private(self.p.private/old['lineage']['file'],16*1024*1024)!=prior_lineage_raw:raise Blocked('original lineage changed before activation')
            if retirement and prior_lineage_raw is not None and publication.read_private(self.p.private/old['lineage']['file'],16*1024*1024)!=prior_lineage_raw:raise Blocked('original lineage changed before activation')
            self.guard(intent['implementation_sha'])
            if retirement and publication.read_private(self.p.path) != checkpoint_raw:
                raise Blocked('failed metadata checkpoint changed before activation')
            if publication.read_private(self.path) != raw: raise Blocked('original coordinator changed before activation')
            self.save()
            return {'rebound': True, 'intent_digest': identity}

    def run(self, intent_path, retry_effect=None):
        self.intent_path = Path(intent_path).absolute()
        intent = validate_intent(read_json(self.intent_path))
        self.observations.invalidate()
        publication.release_token()
        self.retry_effect = retry_effect
        with self.ownership():
            self.state = self.load()
            if self.state is not None:
                if self.state['intent'] == intent and self.state['status'] == 'complete':
                    canonical = self.p.private / ('receipt-' + self.state['intent_digest'] + '.json')
                    try:
                        retained = read_json(canonical, private=True)
                    except FileNotFoundError as error:
                        raise Blocked('canonical completed receipt missing; preserve state for inspection') from error
                    if retained != self.state['receipt']:
                        raise Blocked('canonical completed receipt mismatch')
                    return retained
                if self.state['intent'] != intent:
                    if self.state['status'] != 'complete': raise Blocked('another immutable release intent owns the journal')
                    archive = self.p.private / ('completed-' + self.state['intent_digest'] + '.json')
                    if archive.exists() and read_json(archive, private=True) != self.state:
                        raise Blocked('completed coordinator archive conflicts')
                    publication.durable_json(archive, self.state)
                    self.state = None
            if self.state is None:
                if self.p.guards() != intent['implementation_sha']: raise Blocked('HEAD differs from reviewed implementation')
                for item in intent['owned_branches']:
                    self.p.git('check-ref-format', item['local_ref'])
                    self.p.git('merge-base', '--is-ancestor', item['tip'], intent['implementation_sha'])
                    local = self.p.git('for-each-ref', '--format=%(objectname)', item['local_ref'])
                    if local and local != item['tip']: raise Blocked('owned branch tip differs at admission')
                review_digest, tree, proof = self.review_details(intent)
                workflow = self.workflow(intent['implementation_sha'])
                identity = digest({'intent': intent, 'review_digest': review_digest, 'origin': publication.ORIGIN, 'workflow': workflow, **closeout_field(proof)})
                self.state = dict(schema=1, status='active', phase='admit', root=self.p.root, gitdir=str(self.p.gitdir), origin=publication.ORIGIN,
                                  intent=intent, intent_digest=identity, review_digest=review_digest, implementation_tree=tree, workflow=workflow, created=timestamp())
                self.state.update(closeout_field(proof))
                self.guard()
                self.save()
            if self.state['phase'] == 'admit':
                self.guard()
                self.predecessor()
                self.save('qualify')
            if self.state['phase'] == 'qualify':
                self.guard()
                if not self.state.get('qualification'): self.qualify()
                self.guard(); self.save('implementation')
            if self.state['phase'] == 'implementation':
                self.publish('implementation', intent['implementation_sha']); self.save('metadata')
            if self.state['phase'] in ('metadata', 'metadata-commit'): self.prepare_metadata()
            if self.state['phase'] == 'metadata-publication':
                self.publish('metadata-publication', self.state['metadata_sha'], complete=True); self.save('tag')
            if self.state['phase'] == 'tag':
                self.guard(); self.ci_state('refs/heads/main', self.state['metadata_sha'], complete=True)
                self.publish('tag', self.state['metadata_sha']); self.save('release')
            if self.state['phase'] == 'release': self.verify_release(); self.save('close')
            if self.state['phase'] == 'close': return self.cleanup()
        raise Blocked('release phase did not complete')


def observe():
    gitdir = Path(subprocess.check_output(['git', 'rev-parse', '--absolute-git-dir'], text=True, timeout=20).strip())
    private = gitdir / 'ha-ops-publication'
    if not private.exists(): return {'status': 'absent', 'complete': False}
    info = private.lstat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077: raise Blocked('unsafe publication storage')
    result = {'status': 'absent', 'complete': False}
    for name in ('coordinator.json', 'checkpoint.json'):
        path = private / name
        if path.exists() or path.is_symlink(): result[name] = read_json(path, private=True)
    if 'coordinator.json' in result:
        state = validate_journal(result['coordinator.json'], str(Path.cwd().resolve()), gitdir)
        result['coordinator_sha256'] = hashlib.sha256(publication.read_private(private / 'coordinator.json')).hexdigest()
        result.update(status=state.get('outcome', state['status']), phase=state['phase'], complete=state['status'] == 'complete')
    return result


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if argv and argv[0] == 'legacy-release':
        return subprocess.call(['bash', str(Path(__file__).with_name('release-interactive')), '--collect-input', *argv[1:]])
    if argv and argv[0] == 'legacy-release-input':
        try:
            notes = os.environ.get('HA_OPS_RELEASE_NOTES', '')
            metadata.subject(notes)
            if not re.search(r'^[-*] \S', notes, re.M): raise ValueError('changelog needs at least one list item')
            impact = os.environ.get('HA_OPS_RELEASE_IMPACT', '')
            if not impact.strip(): raise ValueError('release impact must not be empty')
            if '\n' in impact: raise ValueError('release impact must be one line')
        except ValueError as error:
            print('Error: ' + str(error), file=sys.stderr); return 1
        p = publication.Publication(600, 10)
        with publication.publication_lock(p.private) as descriptor:
            publication.coordinator_guard(p.private)
            return p.command(['bash', 'release-interactive', '--owned-lock-fd', str(descriptor), '--collected-input', *argv[1:]], transport=True, stream=True, pass_fds=(descriptor,))
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('run', 'rebind', 'status', 'inspect', 'cleanup-guard', 'legacy-lock-guard'))
    parser.add_argument('--intent')
    parser.add_argument('--from-digest')
    parser.add_argument('--same-version', action='store_true')
    parser.add_argument('--published-successor', action='store_true')
    parser.add_argument('--timeout', type=float, default=600)
    parser.add_argument('--poll', type=float, default=10)
    parser.add_argument('--retry-effect', choices=('implementation', 'metadata-publication', 'tag'))
    parser.add_argument('refs', nargs='*')
    args = parser.parse_args(argv)
    try:
        if args.action in ('run', 'rebind') and args.refs:
            raise Blocked('unexpected positional arguments for ' + args.action)
        if args.published_successor and (args.action!='rebind' or args.same_version):raise Blocked('--published-successor requires rebind and excludes --same-version')
        if args.same_version and args.action != 'rebind': raise Blocked('--same-version is only valid for rebind')
        if args.from_digest is not None and args.action != 'rebind':
            raise Blocked('--from-digest is only valid for rebind')
        if args.retry_effect is not None and args.action != 'run':
            raise Blocked('--retry-effect is only valid for run')
        if args.action == 'legacy-lock-guard':
            p = publication.Publication(args.timeout, args.poll)
            if len(args.refs) != 1: raise Blocked('internal release engine needs the owned shared lock')
            descriptor = int(args.refs[0])
            owned, expected = os.fstat(descriptor), (p.private / 'lock').lstat()
            if ((owned.st_dev, owned.st_ino) != (expected.st_dev, expected.st_ino)
                    or not stat.S_ISREG(owned.st_mode) or owned.st_uid != os.getuid() or owned.st_mode & 0o077):
                raise Blocked('internal release lock identity mismatch')
            publication.fcntl.flock(descriptor, publication.fcntl.LOCK_EX | publication.fcntl.LOCK_NB)
            publication.coordinator_guard(p.private)
            return 0
        if args.action in ('status', 'inspect'):
            print(json.dumps(observe(), sort_keys=True)); return 0
        if args.action == 'cleanup-guard':
            value = observe().get('coordinator.json', {})
            if (len(args.refs) != 2 or value.get('phase') != 'close'
                    or value.get('effect') != {'name': 'cleanup', 'ref': args.refs[0], 'tip': args.refs[1]}):
                raise Blocked('unowned cleanup push')
            for flags in ([], ['--push']):
                observed = subprocess.check_output(['git', 'remote', 'get-url', *flags, 'origin'], text=True, timeout=20).strip()
                if observed != value['origin']: raise Blocked('cleanup origin changed before transport')
            return 0
        if not args.intent: raise Blocked('--intent is required')
        if any(not math.isfinite(v) or v <= 0 for v in (args.timeout, args.poll)): raise Blocked('positive finite budgets required')
        validate_intent(read_json(args.intent))
        if args.action == 'rebind' and not re.fullmatch('[0-9a-f]{64}', str(args.from_digest)):
            raise Blocked('rebind requires the exact original coordinator SHA256')
        publication.release_token()
        if args.action == 'rebind':
            print(json.dumps(Runner(args.timeout, args.poll).rebind(args.intent, args.from_digest, args.same_version, args.published_successor), sort_keys=True)); return 0
        receipt = Runner(args.timeout, args.poll).run(args.intent, args.retry_effect)
        print(json.dumps({'status': 'complete', 'receipt': receipt}, sort_keys=True)); return 0
    except Pending as error:
        print(json.dumps({'status': 'pending', 'complete': False, 'reason': str(error)})); return 2
    except Failed as error:
        print(json.dumps({'status': 'failed', 'complete': False, 'reason': str(error)})); return 4
    except (TimeoutError, subprocess.TimeoutExpired, KeyboardInterrupt) as error:
        print(json.dumps({'status': 'unknown', 'complete': False, 'reason': str(error)})); return 5
    except (ValueError, OSError, KeyError, TypeError, StopIteration) as error:
        print(json.dumps({'status': 'needs-attention', 'complete': False, 'reason': str(error)})); return 3


if __name__ == '__main__':
    sys.exit(main())
