#!/usr/bin/env python3
"""One bounded publication phase; resume only observes the saved exact intent."""
import argparse
import base64
import hashlib
import importlib.util
import fcntl
import json
import math
import os
from pathlib import Path
import re
import signal
import stat
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone, timedelta
from contextlib import contextmanager


def release_token():
    spec = importlib.util.spec_from_file_location('release_auth', Path(__file__).with_name('release-auth.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.token()

ORIGIN = 'git@github.com:alex-ander-is/ha-ops-addon.git'
SHA = re.compile('[0-9a-f]{40}')


class Blocked(ValueError):
    pass


def read_private(path, limit=2 * 1024 * 1024):
    fd = os.open(str(path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    with os.fdopen(fd, 'rb') as stream:
        info = os.fstat(stream.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_uid != os.getuid() or info.st_mode & 0o077 or info.st_size > limit:
            raise Blocked('unsafe private release evidence')
        raw = stream.read(limit + 1)
        if len(raw) > limit:
            raise Blocked('oversized release evidence')
        return raw


def durable_json(path, value):
    fd, temporary = tempfile.mkstemp(dir=str(path.parent), prefix=path.stem + '-')
    try:
        with os.fdopen(fd, 'w') as stream:
            json.dump(value, stream, sort_keys=True)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
        directory = os.open(str(path.parent), os.O_RDONLY | os.O_DIRECTORY)
        try: os.fsync(directory)
        finally: os.close(directory)
    finally:
        Path(temporary).unlink(missing_ok=True)


@contextmanager
def publication_lock(private):
    fd = os.open(str(private / 'lock'), os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW | os.O_NONBLOCK, 0o600)
    with os.fdopen(fd, 'r+') as lock:
        info = os.fstat(lock.fileno())
        if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_uid != os.getuid() or info.st_mode & 0o077:
            raise Blocked('unsafe publication lock')
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        yield lock.fileno()


def coordinator_guard(private, owner=None):
    path = private / 'coordinator.json'
    if path.exists() or path.is_symlink():
        state = json.loads(read_private(path))
        if (type(state) is not dict or type(state.get('schema')) is not int or state['schema'] != 1 or state.get('status') not in ('active', 'complete')
                or not re.fullmatch('[0-9a-f]{64}', str(state.get('intent_digest')))
                or state.get('root') != str(Path.cwd().resolve()) or state.get('gitdir') != str(private.parent)
                or state.get('origin') != ORIGIN):
            raise Blocked('invalid coordinator state')
        if state['status'] == 'complete' and (state.get('phase') != 'complete' or not isinstance(state.get('receipt'), dict)
                or state['receipt'].get('complete') is not True or state['receipt'].get('blockers') != []):
            raise Blocked('coordinator completion receipt missing')
        if state['status'] != 'complete' and owner != state.get('intent_digest'):
            raise Blocked('release-runner owns this publication; continue its immutable intent')


def load_ci():
    spec = importlib.util.spec_from_file_location('saved_release_ci', Path(__file__).with_name('release-ci.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Publication:
    def __init__(self, timeout, poll, *, existing=False):
        self.deadline = time.monotonic() + timeout
        self.timeout, self.poll = timeout, poll
        self.root = str(Path.cwd().resolve())
        self.gitdir = Path(self.git('rev-parse', '--absolute-git-dir')).resolve()
        self.private = self.gitdir / 'ha-ops-publication'
        if not existing: self.private.mkdir(mode=0o700, exist_ok=True)
        info = self.private.lstat()
        if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o077:
            raise Blocked('unsafe publication storage')
        self.path = self.private / 'checkpoint.json'
        self.state = None

    def same_version_guard(self, head, *, tag=False):
        """Local owned lineage AND fresh public failure; structural seals alone are inert."""
        spec=importlib.util.spec_from_file_location('publication_policy',Path(__file__).with_name('release-policy.py'))
        policy=importlib.util.module_from_spec(spec);spec.loader.exec_module(policy)
        seal=policy.recovery_seal(head)
        path=self.private/'coordinator.json'
        state=json.loads(read_private(path)) if path.exists() or path.is_symlink() else None
        same=state.get('same_version') if isinstance(state,dict) else None
        if not same and seal is None:return
        if seal is None and same and state.get('status')=='complete' and head!=state.get('metadata_sha'):return
        if not same or state.get('status') not in ('active','complete') or state.get('root')!=self.root or state.get('gitdir')!=str(self.gitdir) or state.get('origin')!=ORIGIN:
            raise Blocked('same-version publication requires its owned coordinator')
        implementation=state['intent']['implementation_sha'];original=same['original']
        if same!={'original':original,'implementation':implementation,'version':same.get('version')}:
            raise Blocked('same-version mode identity mismatch')
        identity={'intent':state['intent'],'review_digest':state['review_digest'],'origin':state['origin'],'workflow':state['workflow'],'same_version':same}
        if 'status_closeout' in state:identity['status_closeout']=state['status_closeout']
        if hashlib.sha256(json.dumps(identity,sort_keys=True,separators=(',',':')).encode()).hexdigest()!=state['intent_digest']:
            raise Blocked('same-version immutable identity mismatch')
        name=state.get('lineage',{}).get('file','')
        if not re.fullmatch(r'coordinator-lineage-[0-9a-f-]+\.json',name):raise Blocked('missing owned lineage archive')
        archive=json.loads(read_private(self.private/name,16*1024*1024))
        raw=base64.b64decode(archive['original'],validate=True);checkpoint=base64.b64decode(archive['checkpoint'],validate=True)
        if (hashlib.sha256(raw).hexdigest()!=archive.get('original_sha256') or archive['original_sha256']!=state['lineage']['original_sha256']
                or hashlib.sha256(checkpoint).hexdigest()!=archive.get('checkpoint_sha256') or archive.get('same_version')!=same or archive.get('successor')!=state['intent_digest']):
            raise Blocked('same-version original archives changed')
        # Each archived predecessor retains its own immutable local authority.
        link=archive;successor_intent=state['intent']
        for depth in range(policy.MAX_RECOVERY_DEPTH+1):
            previous_raw=base64.b64decode(link['original'],validate=True)
            previous_checkpoint=base64.b64decode(link['checkpoint'],validate=True)
            if hashlib.sha256(previous_raw).hexdigest()!=link.get('original_sha256') or hashlib.sha256(previous_checkpoint).hexdigest()!=link.get('checkpoint_sha256'):raise Blocked('nested recovery archive hash mismatch')
            previous=json.loads(previous_raw);saved_checkpoint=json.loads(previous_checkpoint)
            if any(previous['intent'].get(key)!=successor_intent.get(key) for key in ('kind','impact','notes','context','failed_predecessor')):raise Blocked('nested recovery business intent changed')
            previous_identity={key:previous[key] for key in ('intent','review_digest','origin','workflow')}
            for key in ('same_version','status_closeout','published_successor'):
                if key in previous:previous_identity[key]=previous[key]
            if hashlib.sha256(json.dumps(previous_identity,sort_keys=True,separators=(',',':')).encode()).hexdigest()!=previous.get('intent_digest'):raise Blocked('nested recovery intent mismatch')
            binding=link.get('same_version') or {}
            if (binding.get('original')!=previous.get('metadata_sha') or binding.get('version')!=previous.get('version') or saved_checkpoint.get('sha')!=previous.get('metadata_sha') or saved_checkpoint.get('phase')!='branch' or saved_checkpoint.get('ref')!='refs/heads/main' or saved_checkpoint.get('status') not in ('published','waiting') or saved_checkpoint.get('tag_object') is not None or saved_checkpoint.get('ci',{}).get('status')!='failed' or 'purpose' in saved_checkpoint or 'owner' in saved_checkpoint):raise Blocked('nested recovery failed checkpoint binding mismatch')
            mode=previous.get('same_version')
            if not mode:
                break
            previous_seal=policy.recovery_seal(previous['metadata_sha'])
            if (not previous_seal or previous_seal['version']!=previous['version'] or previous_seal['implementation']!=previous['intent']['implementation_sha'] or mode!={'original':previous_seal['original'],'implementation':previous['intent']['implementation_sha'],'version':previous['version']} or saved_checkpoint.get('sha')!=previous['metadata_sha'] or saved_checkpoint.get('ci',{}).get('status')!='failed'):raise Blocked('nested recovery predecessor mismatch')
            nested=base64.b64decode(link.get('original_lineage',''),validate=True)
            if len(nested)>16*1024*1024 or hashlib.sha256(nested).hexdigest()!=link.get('original_lineage_sha256'):raise Blocked('nested recovery lineage hash mismatch')
            child=json.loads(nested)
            if (child.get('successor')!=previous['intent_digest'] or child.get('same_version')!=mode or child.get('original_sha256')!=previous.get('lineage',{}).get('original_sha256')):raise Blocked('nested recovery lineage binding mismatch')
            link=child;successor_intent=previous['intent']
        else:raise Blocked('nested recovery lineage depth exceeded')
        prior=json.loads(raw);old_checkpoint=json.loads(checkpoint)
        if prior.get('metadata_sha')!=original or prior.get('version')!=same['version'] or old_checkpoint.get('sha')!=original or old_checkpoint.get('ci',{}).get('status')!='failed':
            raise Blocked('same-version failed attempt identity changed')
        if policy.recovery_source(original,implementation)[1]!=same['version']:
            raise Blocked('same-version metadata changed')
        old_reconciliation=(head==original and self.state and self.state.get('phase')=='branch' and self.state.get('sha')==original
                            and all(self.state.get(k)==old_checkpoint.get(k) for k in ('old','ref','tag_object')))
        if head!=implementation and not old_reconciliation:
            if seal is None or seal['original']!=original or seal['implementation']!=implementation or state.get('metadata_sha')!=head:
                raise Blocked('unowned recovery seal candidate')
        elif seal is not None and not old_reconciliation:raise Blocked('unexpected recovery seal implementation')
        if state['status']=='complete':
            saved=self.load()
            if (not saved or saved.get('sha')!=head or saved.get('phase')!='tag' or saved.get('ref')!='refs/tags/'+same['version']
                    or not saved.get('tag_object') or saved.get('status') not in ('green','published','waiting')):
                raise Blocked('completed recovery can only reconcile its issued checkpoint')
        ci=getattr(self,'ci_module',None) or load_ci()
        if tag:
            candidate=ci.strict_status('refs/heads/main',head,ci.push_runs(head,self.remaining),self.remaining)
            if candidate['status']!='green':raise Blocked('recovery seal complete CI is not green')
        failed=ci.recovery_failure(original,self.remaining)
        version=same['version'];ref='refs/tags/'+version
        observed={}
        for line in self.git('ls-remote',ORIGIN,'refs/heads/main',ref,ref+'^{}').splitlines():
            sha,name=line.split()
            if name in observed or name not in ('refs/heads/main',ref,ref+'^{}') or not SHA.fullmatch(sha):raise Blocked('invalid recovery ref observation')
            observed[name]=sha
        allowed={head} if tag or old_reconciliation else ({original,implementation} if head==implementation else {implementation,head})
        if observed.get('refs/heads/main') not in allowed:raise Blocked('recovery main changed')
        saved=self.state if self.state and self.state.get('phase')=='tag' and self.state.get('sha')==head else self.load()
        owned=saved.get('tag_object') if saved and saved.get('phase')=='tag' and saved.get('sha')==head else None
        local=self.git('for-each-ref','--format=%(objectname)',ref)
        if local and (not owned or local!=owned or self.git('cat-file','-t',ref)!='tag' or self.git('rev-parse',ref+'^{}')!=head):raise Blocked('foreign local recovery tag')
        remote={k:v for k,v in observed.items() if k!='refs/heads/main'}
        if remote and (not owned or remote!={ref:owned,ref+'^{}':head}):raise Blocked('foreign remote recovery tag')
        return failed

    def prepare_annotation(self, ref, head):
        """Record the exact native annotated object before its absent-only ref effect."""
        retained=self.state.get('annotation_intent')
        if retained:
            if (set(retained)!={'ref','sha','object','payload'} or retained['ref']!=ref or retained['sha']!=head
                    or retained['object']!=self.state.get('tag_object')
                    or not retained['payload'].startswith('object '+head+'\ntype commit\ntag '+ref[10:]+'\ntagger ')
                    or not retained['payload'].endswith('\n\nHA Ops '+ref[10:]+'\n')
                    or self.git('cat-file','-t',retained['object'])!='tag'
                    or self.git('cat-file','tag',retained['object'])!=retained['payload'].strip()):
                raise Blocked('recorded annotation intent differs')
            return retained['object']
        tagger=self.git('var','GIT_COMMITTER_IDENT')
        if not re.fullmatch(r'[^\n]+ <[^>\n]+> [0-9]+ [+-][0-9]{4}',tagger):raise Blocked('invalid annotation identity')
        payload='object '+head+'\ntype commit\ntag '+ref[10:]+'\ntagger '+tagger+'\n\nHA Ops '+ref[10:]+'\n'
        object_id=self.command(['git','mktag'],input_text=payload)
        if not SHA.fullmatch(object_id):raise Blocked('invalid native annotation object')
        self.save('intent',tag_object=object_id,annotation_intent=dict(ref=ref,sha=head,object=object_id,payload=payload))
        return object_id

    def implementation_bootstrap(self, owner):
        """Fixed-purpose checkpoint; never aliases the ordinary failed-tag state."""
        value = Publication(self.remaining(), self.poll)
        if not re.fullmatch('[0-9a-f]{64}', owner): raise Blocked('invalid bootstrap owner')
        value.path = value.private / ('implementation-bootstrap-' + owner + '.json')
        value.bootstrap_owner = owner
        return value

    def remaining(self):
        value = self.deadline - time.monotonic()
        if value <= 0:
            raise TimeoutError('phase deadline reached; remote outcome may be unknown')
        return value

    def command(self, args, *, transport=False, stream=False, env=None, pass_fds=(), raw=False, input_text=None):
        observations = getattr(self, 'observations', None)
        if observations is not None and (transport or (len(args) > 1 and args[0] == 'git' and args[1] in ('fetch', 'add', 'commit', 'tag', 'push', 'update-ref', 'reset'))):
            observations.invalidate()
        remaining = self.remaining()
        process = subprocess.Popen(args, text=not raw, stdout=None if stream else subprocess.PIPE, stderr=None if stream else subprocess.PIPE, start_new_session=True, env=env, pass_fds=pass_fds, stdin=subprocess.PIPE if input_text is not None else None)
        try:
            out, err = process.communicate(input=input_text, timeout=min(remaining, self.timeout if transport else 20))
        except BaseException:
            try:
                os.killpg(process.pid, signal.SIGTERM)
                process.communicate(timeout=0.2)
            except (ProcessLookupError, subprocess.TimeoutExpired):
                try: os.killpg(process.pid, signal.SIGKILL)
                except ProcessLookupError: pass
                process.communicate(timeout=1)
            raise
        if transport:
            if not stream:
                print(out + err, end='', flush=True)
            return process.returncode
        if process.returncode:
            message = err or out or 'command failed'
            raise Blocked((message.decode('utf-8', 'replace') if isinstance(message, bytes) else message).strip())
        return out if raw else out.strip()

    def git(self, *args):
        return self.command(['git', *args])

    def save(self, status, **values):
        self.state.update(status=status, updated=datetime.now(timezone.utc).isoformat(), **values)
        durable_json(self.path, self.state)
        print('Publication ' + status + ': ' + self.state['ref'] + ' at ' + self.state['sha'], flush=True)

    def load(self):
        try:
            fd = os.open(str(self.path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
        except FileNotFoundError:
            return None
        with os.fdopen(fd, 'rb') as stream:
            info = os.fstat(stream.fileno())
            if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1 or info.st_uid != os.getuid() or info.st_mode & 0o077 or info.st_size > 32768:
                raise Blocked('unsafe checkpoint')
            raw = stream.read(32769)
            if len(raw) > 32768:
                raise Blocked('oversized checkpoint')
            state = json.loads(raw)
        if (type(state) is not dict or state.get('schema') != 1 or state.get('root') != self.root
                or state.get('gitdir') != str(self.gitdir) or state.get('origin') != ORIGIN
                or state.get('phase') not in ('branch', 'tag')
                or state.get('status') not in ('intent', 'push-started', 'published', 'not-published', 'conflict', 'waiting', 'green', 'unknown')
                or not isinstance(state.get('old'), str) or not SHA.fullmatch(state['old'])
                or not isinstance(state.get('sha'), str) or not SHA.fullmatch(state['sha'])
                or not isinstance(state.get('ref'), str)
                or not re.fullmatch(r'refs/(?:heads/main|tags/[0-9]+\.[0-9]+\.[0-9]+)', state['ref'])
                or state.get('tag_object') is not None and not SHA.fullmatch(str(state['tag_object']))
                or 'ci' in state and type(state['ci']) is not dict):
            raise Blocked('checkpoint identity/schema mismatch')
        if state['phase'] == 'branch' and state['ref'] != 'refs/heads/main' or state['phase'] == 'tag' and not state['ref'].startswith('refs/tags/'):
            raise Blocked('checkpoint phase/ref mismatch')
        if getattr(self, 'bootstrap_owner', None) and (state.get('purpose') != 'implementation-bootstrap'
                or state.get('owner') != self.bootstrap_owner or state['phase'] != 'branch'):
            raise Blocked('bootstrap checkpoint ownership/purpose mismatch')
        return state

    def guards(self):
        if self.git('remote', 'get-url', 'origin') != ORIGIN or self.git('remote', 'get-url', '--push', 'origin') != ORIGIN:
            raise Blocked('unexpected origin')
        if self.git('branch', '--show-current') != 'main':
            raise Blocked('current branch is not main')
        if self.git('status', '--porcelain'):
            raise Blocked('working tree must be clean')
        try:
            hooks = self.git('config', '--get', 'core.hooksPath')
        except Blocked:
            hooks = ''
        if hooks != '.githooks' or not os.access('.githooks/pre-push', os.X_OK):
            raise Blocked('activate the repository pre-push hook with git config core.hooksPath .githooks')
        return self.git('rev-parse', 'HEAD')

    def remote(self, ref, *, destination='origin'):
        output = self.git('ls-remote', destination, ref, ref + '^{}')
        result = {}
        for line in output.splitlines():
            parts = line.split()
            if len(parts) != 2 or not SHA.fullmatch(parts[0]) or parts[1] not in (ref, ref + '^{}') or parts[1] in result:
                raise Blocked('unexpected exact remote ref response')
            result[parts[1]] = parts[0]
        return result

    def observe_saved(self):
        """Record one exact saved-attempt observation without checkout admission."""
        for flags in ([], ['--push']):
            if self.git('remote', 'get-url', *flags, 'origin') != ORIGIN: raise Blocked('unexpected origin')
        self.state = self.load()
        if self.state is None: raise Blocked('no saved publication checkpoint')
        saved_status = self.state['status']
        result = {'at': datetime.now(timezone.utc).isoformat(), 'ref': self.state['ref'],
                  'sha': self.state['sha'], 'status': 'unknown', 'complete': False,
                  'publication_status': saved_status}
        current_ci = {'status': 'unknown', 'runs': []}
        try:
            self.git('cat-file', '-e', self.state['sha'] + '^{commit}')
            ci = load_ci()
            ci.git = self.git  # Bound immutable-source reads to this observation budget.
            ci.source_profile(self.state['sha'])
            expected = {self.state['ref']: self.state['sha']}
            if self.state['phase'] == 'tag':
                expected = {self.state['ref']: self.state['tag_object'], self.state['ref'] + '^{}': self.state['sha']}
            remote = self.remote(self.state['ref'], destination=ORIGIN)
            result['remote'] = remote
            if remote != expected:
                result['status'] = 'conflict'
            else:
                current_ci = ci.strict_status(self.state['ref'], self.state['sha'], ci.push_runs(self.state['sha'], self.remaining), self.remaining)
                result.update(status=current_ci['status'], ci=current_ci)
                final = self.remote(self.state['ref'], destination=ORIGIN)
                result['remote'] = final
                if final != expected:
                    result['status'] = 'conflict'; current_ci = {'status': 'unknown', 'runs': []}
            for flags in ([], ['--push']):
                if self.git('remote', 'get-url', *flags, 'origin') != ORIGIN: raise Blocked('origin changed during observation')
            self.remaining()
        except (OSError, ValueError, KeyError, TypeError, AttributeError, TimeoutError, subprocess.SubprocessError) as error:
            result.update(status='unknown', error=str(error)[:2048])
            current_ci = {'status': 'unknown', 'runs': []}
        if result['status'] in ('unknown', 'conflict'): result['ci'] = current_ci
        if saved_status not in ('published', 'waiting', 'green') and result['status'] != 'conflict':
            result['status'] = 'unknown'
        # Never change transport/effect status, call wait/reconcile, or lend a
        # failed CI result to an unknown/uncertain transport checkpoint.
        if saved_status in ('published', 'waiting'): self.state['ci'] = current_ci
        self.state['last_observation'] = result
        if len(json.dumps(self.state).encode()) > 32768: raise Blocked('saved observation exceeds checkpoint bound')
        durable_json(self.path, self.state)
        return result

    def reconcile(self):
        self.same_version_guard(self.state['sha'],tag=self.state.get('phase')=='tag')
        ref = self.state['ref']
        observed = self.remote(ref)
        if self.state['phase'] == 'branch':
            accepted = observed == {ref: self.state['sha']}
            previous = observed == {ref: self.state['old']}
        else:
            accepted = self.state['tag_object'] is not None and observed == {ref: self.state['tag_object'], ref + '^{}': self.state['sha']}
            previous = not observed
        if accepted:
            self.save('published', remote=observed)
            return True
        if previous:
            self.save('not-published', remote=observed)
            return False
        self.save('conflict', remote=observed)
        raise Blocked('remote target differs from checkpoint; no push will be replayed')

    def wait(self):
        self.same_version_guard(self.state['sha'],tag=self.state.get('phase')=='tag')
        status_file = self.private / 'ci-status.json'
        if status_file.exists() and (status_file.is_symlink() or not status_file.is_file()):
            raise Blocked('unsafe CI status path')
        status_file.unlink(missing_ok=True)
        ci = self.state.get('ci', {})
        try:
            result = self.command(['python3', 'release-ci.py', self.state['ref'], self.state['sha'], '--wait',
                                   '--timeout', str(self.remaining()), '--poll', str(self.poll), '--status-file', str(status_file)], transport=True, stream=True)
        finally:
            # Preserve the last linked status even on timeout or interrupt.
            if status_file.exists():
                fd = os.open(str(status_file), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
                with os.fdopen(fd, 'rb') as stream:
                    info = os.fstat(stream.fileno())
                    if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_size > 32768:
                        raise Blocked('unsafe CI status evidence')
                    raw = stream.read(32769)
                    if len(raw) > 32768:
                        raise Blocked('oversized CI evidence')
                    ci = json.loads(raw)
                if type(ci) is not dict or ci.get('status') not in ('green', 'pending', 'failed') or not isinstance(ci.get('runs'), list):
                    raise Blocked('invalid CI evidence')
                self.save('waiting', ci=ci)
        if result or ci.get('status') != 'green':
            raise Blocked('CI is not verified; inspect linked runs and resume')
        if not self.reconcile():
            raise Blocked('remote target disappeared while waiting')
        if self.state['phase'] == 'tag':
            verified = self.command(['python3', 'release-github.py', 'verify', self.state['ref'][10:],
                                     self.state['sha'], '--timeout', str(min(1800, self.remaining()))],
                                    transport=True, stream=True)
            if verified:
                raise Blocked('GitHub Release is not verified; inspect the publication workflow and resume')
        self.save('green', ci=ci)

    def execute(self, phase, retry, *, owner=None):
        release_token()
        if getattr(self, 'bootstrap_owner', None) and (phase != 'branch' or owner != self.bootstrap_owner):
            raise Blocked('bootstrap can only publish its owned implementation branch')
        if phase != 'resume':
            coordinator_guard(self.private, owner)
        head = self.guards()
        self.same_version_guard(head,tag=phase=='tag')
        previous = self.load()
        if phase == 'resume':
            if previous is None:
                raise Blocked('no checkpoint to resume')
            self.state = previous
            if head != previous['sha']:
                raise Blocked('HEAD differs from saved publication')
            if previous['phase'] == 'tag':
                self.validate_tag(previous['ref'], head)
            if not self.reconcile():
                raise Blocked('not published; inspect failure then explicitly retry the same phase with --retry')
            self.wait()
            return
        ref = 'refs/heads/main' if phase == 'branch' else 'refs/tags/' + self.command(['python3', 'release-policy.py', 'version', head])
        same = previous is not None and (previous['phase'], previous['ref'], previous['sha']) == (phase, ref, head)
        if same and previous.get('status') == 'green':
            self.state = previous
            if not self.reconcile(): raise Blocked('previous green publication changed remotely')
            self.wait()
            return
        if previous is not None and previous.get('status') != 'green':
            self.state = previous
            if not same:
                failed_branch = previous['phase'] == phase == 'branch' and previous.get('ci', {}).get('status') == 'failed'
                not_published = previous.get('status') == 'not-published'
                if failed_branch:
                    if not self.reconcile():
                        raise Blocked('failed-CI branch no longer has its exact published target')
                elif not_published:
                    if self.reconcile():
                        raise Blocked('previous attempt is now published; resume before supersession')
                else:
                    raise Blocked('another unresolved publication exists; resume its exact checkpoint')
            else:
                if self.reconcile():
                    self.wait()
                    return
                if not retry:
                    raise Blocked('not published; inspect failure then explicitly retry with --retry')
        old = self.remote('refs/heads/main').get('refs/heads/main')
        if old is None:
            raise Blocked('could not verify origin/main')
        if phase == 'branch':
            self.git('merge-base', '--is-ancestor', old, head)
        else:
            if old != head:
                raise Blocked('publish the branch and verify its CI before tagging')
            self.command(['python3', 'release-policy.py', 'check', head + '^', head, '--metadata-only', '--without-tag'])
            self.command(['python3', 'release-ci.py', 'main', head])
        self.state = {'schema': 1, 'root': self.root, 'gitdir': str(self.gitdir), 'origin': ORIGIN,
                      'phase': phase, 'ref': ref, 'sha': head, 'old': old, 'tag_object': None,
                      'deadline': (datetime.now(timezone.utc) + timedelta(seconds=self.remaining())).isoformat(), 'runs': []}
        if getattr(self, 'bootstrap_owner', None):
            self.state.update(purpose='implementation-bootstrap', owner=self.bootstrap_owner)
        if phase=='tag' and same and previous.get('annotation_intent'):
            self.state.update(tag_object=previous['tag_object'],annotation_intent=previous['annotation_intent'])
        self.save('intent')
        if phase == 'branch' and old == head:
            if not self.reconcile(): raise Blocked('exact branch changed during observation')
            self.wait()
            return
        if phase == 'tag':
            exists = self.command(['git', 'tag', '--list', ref[10:]])
            if not exists:
                recovery_annotation=self.same_version_guard(head,tag=True) is not None
                object_id=self.prepare_annotation(ref,head) if recovery_annotation else None
                if getattr(self, 'before_effect', None): self.before_effect('annotation')
                self.same_version_guard(head,tag=True)
                if recovery_annotation:self.git('update-ref',ref,object_id,'0'*40)
                else:self.git('tag', '-a', ref[10:], head, '-m', 'HA Ops ' + ref[10:])
            self.validate_tag(ref, head)
            self.save('intent', tag_object=self.git('rev-parse', ref))
        if self.reconcile():
            self.wait()
            return
        if getattr(self, 'before_effect', None): self.before_effect('push')
        self.same_version_guard(head,tag=phase=='tag')
        self.save('push-started')
        try:
            self.command(['git', 'push', '--no-follow-tags', getattr(self, 'transport_destination', 'origin'), (self.state['sha'] if phase == 'branch' else self.state['tag_object']) + ':' + ref], transport=True)
        except (OSError, subprocess.TimeoutExpired, TimeoutError, KeyboardInterrupt):
            self.save('unknown')
            if self.deadline - time.monotonic() > 0:
                self.reconcile()
            raise
        if not self.reconcile():
            raise Blocked('push was not accepted; no automatic retry')
        self.wait()

    def validate_tag(self, ref, head):
        if self.git('cat-file', '-t', ref) != 'tag' or self.git('rev-parse', ref + '^{}') != head:
            raise Blocked('release tag must be annotated and target saved commit')
        self.command(['python3', 'release-policy.py', 'check', head + '^', head, '--metadata-only'])
        if self.state and self.state.get('tag_object') and self.git('rev-parse', ref) != self.state['tag_object']:
            raise Blocked('annotation object differs from saved publication')


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog='observe reads the saved exact attempt once from any checkout; it never retries or completes publication.')
    parser.add_argument('phase', choices=('branch', 'tag', 'resume', 'observe'))
    parser.add_argument('--timeout', type=float, default=600)
    parser.add_argument('--poll', type=float, default=10)
    parser.add_argument('--retry', action='store_true')
    args = parser.parse_args()
    if any(not math.isfinite(value) or value <= 0 for value in (args.timeout, args.poll)) or args.phase in ('resume', 'observe') and args.retry:
        parser.error('positive finite budgets required; resume/observe never retry')
    publication = None
    try:
        release_token()
        publication = Publication(args.timeout, args.poll, existing=args.phase == 'observe')
        if args.phase == 'observe' and publication.load() is None: raise Blocked('no saved publication checkpoint')
        with publication_lock(publication.private):
            if args.phase == 'observe':
                result = publication.observe_saved()
                print(json.dumps(result, sort_keys=True))
                return {'green': 0, 'pending': 2, 'failed': 4}.get(result['status'], 3)
            publication.execute(args.phase, args.retry)
        return 0
    except (OSError, ValueError, TimeoutError, subprocess.TimeoutExpired, KeyboardInterrupt) as error:
        print('Publication blocked: ' + str(error) + '\nResume read-only: ./publish-release resume --timeout ' + str(args.timeout), file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
