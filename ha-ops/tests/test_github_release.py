import pytest

import importlib.util
import json
from pathlib import Path
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]

@pytest.fixture(autouse=True)
def isolated_release_credentials(tmp_path, monkeypatch):
    monkeypatch.setenv('HOME', str(tmp_path / 'isolated-home'))
    monkeypatch.setenv('GITHUB_TOKEN', '')

SPEC = importlib.util.spec_from_file_location('release_github', ROOT / 'release-github.py')
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class GitHubReleaseTests(unittest.TestCase):
    def release(self, **updates):
        return dict(tag_name='3.0.15', draft=False, prerelease=False,
                    published_at='2026-12-09T17:34:32Z', body='Notes',
                    html_url='https://github.com/alex-ander-is/ha-ops-addon/releases/tag/3.0.15', **updates)

    def test_existing_verified_release_never_posts_and_mismatch_never_overwrites(self):
        with patch.object(MODULE, 'request', return_value=self.release()) as api:
            MODULE.publish('3.0.15', 'a' * 40, 'Notes')
            self.assertEqual(api.call_count, 1)
        for field, value in (('draft', True), ('prerelease', True), ('body', 'Other'), ('tag_name', '3.0.14')):
            item=self.release(); item[field]=value
            with self.subTest(field=field), patch.object(MODULE, 'request', return_value=item) as api:
                with self.assertRaises(ValueError):
                    MODULE.publish('3.0.15', 'a' * 40, 'Notes')
                self.assertEqual(api.call_count, 1)

    def test_post_requires_readback_and_uncertain_post_is_never_retried(self):
        item=self.release(); item['body']='Notes\r\n\r\n---\r\nOriginal tagged commit: `abc`'
        self.assertTrue(MODULE.check_release(item,'3.0.15','Notes'))
        with patch.object(MODULE, 'request', side_effect=[None, self.release(), self.release()]) as api:
            MODULE.publish('3.0.15', 'a' * 40, 'Notes')
            self.assertEqual(api.call_count, 3)
            payload=api.call_args_list[1].args[1]
            self.assertEqual(payload['target_commitish'], 'a' * 40)
            self.assertFalse(payload['draft'])
        with patch.object(MODULE, 'request', side_effect=[None, TimeoutError('unknown')]) as api:
            with self.assertRaises(TimeoutError): MODULE.publish('3.0.15', 'a' * 40, 'Notes')
            self.assertEqual(api.call_count, 2)

    def test_delayed_readback_retries_only_get_and_stays_bounded(self):
        for responses, clock, success in (
                ([None, self.release(), None, self.release()], [0, 0], True),
                ([None, self.release(), None, None], [0, 0, 1], False)):
            with self.subTest(success=success), patch.object(MODULE, 'request', side_effect=responses) as api, patch.object(MODULE.time, 'monotonic', side_effect=clock), patch.object(MODULE.time, 'sleep'):
                if success:
                    MODULE.publish('3.0.15', 'a' * 40, 'Notes', readback_timeout=0.5)
                else:
                    with self.assertRaises(TimeoutError):
                        MODULE.publish('3.0.15', 'a' * 40, 'Notes', readback_timeout=0.5)
                self.assertEqual(api.call_count, 4)
                self.assertEqual(sum(call.args[0] == '/releases' for call in api.call_args_list), 1)

    def test_notes_are_tag_bound_and_relative_links_resolve(self):
        sha='a' * 40
        refs=f"{'b' * 40}\trefs/tags/3.0.15\n{sha}\trefs/tags/3.0.15^{{}}"
        changelog='# Changelog\n\n## 3.0.15\n\nNotes [guide](../docs/guide.md)\n\n## 3.0.14\nOld'
        with patch.object(MODULE,'git',side_effect=[refs,sha,'version: "3.0.15"',changelog]):
            self.assertEqual(MODULE.notes_for('3.0.15',sha),'Notes [guide](https://github.com/alex-ander-is/ha-ops-addon/blob/3.0.15/docs/guide.md)')
        for values in ([refs,'c'*40], [refs,sha,'version: "3.0.14"'], [refs,sha,'version: "3.0.15"','# No notes']):
            with patch.object(MODULE,'git',side_effect=values),self.assertRaises(ValueError): MODULE.notes_for('3.0.15',sha)

    def test_missing_release_cannot_mark_tag_publication_green(self):
        spec=importlib.util.spec_from_file_location('publication', ROOT/'release-publication.py')
        publication=importlib.util.module_from_spec(spec);spec.loader.exec_module(publication)
        p=object.__new__(publication.Publication);p.private=Path('/not-created');p.state={'phase':'tag','ref':'refs/tags/3.0.15','sha':'a'*40}
        p.remaining=lambda:30
        p.poll=1
        def command(args, **kw):
            if args[1]=='release-ci.py':
                status.write_text(json.dumps({'status':'green','runs':[]}));return 0
            return 1
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            p.private=Path(tmp);status=p.private/'ci-status.json'
            with patch.object(p,'same_version_guard'),patch.object(p,'command',side_effect=command),patch.object(p,'save') as save,patch.object(p,'reconcile',return_value=True):
                with self.assertRaisesRegex(publication.Blocked,'GitHub Release'):p.wait()
                self.assertNotIn('green',[c.args[0] for c in save.call_args_list])


class CombinedPublisherTests(unittest.TestCase):
    def test_upstream_only_publisher_does_not_wait_for_itself_but_external_gate_does(self):
        self.run_combined()

    def run_combined(self, bad=None):
        import os
        spec=importlib.util.spec_from_file_location('combined_ci', ROOT/'release-ci.py')
        ci=importlib.util.module_from_spec(spec);spec.loader.exec_module(ci)
        sha='a'*40; ref='refs/tags/3.0.22'
        run=dict(id=301,run_number=8,run_attempt=1,path=ci.NATIVE,event='push',head_sha=sha,head_branch='3.0.22',
                 display_title='HA Ops CI | '+ref,status='in_progress',conclusion=None,html_url='https://github.com/'+ci.REPO+'/actions/runs/301',
                 repository={'full_name':ci.REPO},head_repository={'full_name':ci.REPO})
        jobs=[dict(id=i,run_id=301,run_attempt=1,head_sha=sha,head_branch='3.0.22',name=name,status='completed',conclusion='success')
              for i,name in enumerate(('topology','wrapper-contract','publish'),1)]
        jobs[-1].update(status='in_progress',conclusion=None)
        if bad=='missing': jobs.pop(0)
        if bad=='skipped': jobs[0]['conclusion']='skipped'
        if bad=='queued': jobs[0].update(status='queued',conclusion=None)
        if bad=='attempt': run['run_attempt']=2
        if bad=='foreign': run['head_repository']={'full_name':'foreign/fork'}
        if bad=='duplicate': jobs.append(dict(jobs[0],id=99))
        if bad=='job-sha': jobs[0]['head_sha']='b'*40
        if bad=='job-attempt': jobs[0]['run_attempt']=2
        def api(path, remaining=lambda:15):
            if '/jobs?' in path:
                if bad=='newer-during-jobs': run['run_attempt']=2
                return {'total_count':len(jobs)+(1 if bad=='truncated' else 0),'jobs':jobs}
            return dict(run)
        env=dict(GITHUB_ACTIONS='true',GITHUB_REPOSITORY=ci.REPO,GITHUB_EVENT_NAME='push',GITHUB_REF=ref,GITHUB_SHA=sha,
                 GITHUB_JOB='publish',GITHUB_WORKFLOW_REF=ci.REPO+'/'+ci.NATIVE+'@'+ref,GITHUB_RUN_ID='301',GITHUB_RUN_ATTEMPT='1')
        release=dict(tag_name='3.0.22',body='Notes',draft=False,prerelease=False,published_at='2026-01-01T00:00:00Z',html_url='https://github.com/'+ci.REPO+'/releases/tag/3.0.22')
        with patch.object(ci,'source_profile',return_value={'name':'combined-v1','workflows':[ci.NATIVE]}), patch.object(ci,'push_runs',side_effect=lambda *a:[dict(run)]), patch.object(ci,'api',side_effect=api), patch.dict(os.environ,env):
            with patch.object(MODULE,'request',side_effect=[None,release,release]) as requests:
                if bad:
                    with self.assertRaises((ValueError,TypeError)):MODULE.publish('3.0.22',sha,'Notes',authorize=lambda:ci.publisher_gate(ref,sha))
                    self.assertFalse(any(call.args[0]=='/releases' for call in requests.call_args_list))
                else:
                    self.assertEqual(ci.strict_status(ref,sha,[run])['status'],'pending')
                    MODULE.publish('3.0.22',sha,'Notes',authorize=lambda:ci.publisher_gate(ref,sha))
                    self.assertEqual(sum(call.args[0]=='/releases' for call in requests.call_args_list),1)
                    run.update(status='completed',conclusion='success');jobs[-1].update(status='completed',conclusion='success')
                    self.assertEqual(ci.strict_status(ref,sha,[run])['status'],'green')
                    jobs[-1]['conclusion']='skipped'
                    self.assertEqual(ci.strict_status(ref,sha,[run])['status'],'failed')
                    run['display_title']='HA Ops CI | refs/heads/3.0.22'
                    self.assertEqual(ci.strict_status('refs/heads/3.0.22',sha,[dict(run)])['status'],'green')

    def test_unqualified_upstream_or_provenance_never_posts(self):
        for bad in ('missing','skipped','queued','attempt','foreign','duplicate','job-sha','job-attempt','truncated','newer-during-jobs'):
            with self.subTest(bad=bad):self.run_combined(bad)


class SourceProfileTests(unittest.TestCase):
    def test_exact_sources_select_legacy_combined_or_refuse_unknown(self):
        import hashlib
        spec=importlib.util.spec_from_file_location('profile_ci',ROOT/'release-ci.py')
        ci=importlib.util.module_from_spec(spec);spec.loader.exec_module(ci)
        def read_for(native, wrapper='', manual=None):
            def read(*args):
                if args[0]=='rev-parse': return ci.FIXTURE_SELECTOR_BLOB
                if args[0]=='ls-tree': return ci.EXPECTED_WORKFLOWS - {ci.NATIVE} if wrapper else ''
                path=args[1].split(':',1)[1]
                return native if path==ci.NATIVE else wrapper if path.endswith('local-virtualization.yml') else manual or ci.MANUAL_RELEASE
            return read
        legacy=ci.source_profile('a'*40,read_for(ci.LEGACY_NATIVE,ci.LEGACY_WRAPPER),admission=True)
        self.assertEqual(legacy['digest'],hashlib.sha256(ci.LEGACY_NATIVE.strip().encode()).hexdigest())
        self.assertEqual(len(legacy['workflows']),2)
        combined=ci.source_profile('b'*40,read_for(ci.COMBINED_NATIVE),admission=True)
        self.assertEqual(combined['workflows'],[ci.NATIVE])
        self.assertNotEqual(combined['digest'],ci.source_profile('b'*40,read_for(ci.PRE_FIXTURE_NATIVE))['digest'])
        locked=ci.source_profile('c'*40,read_for(ci.LOCKED_NATIVE),admission=True)
        self.assertEqual(locked['workflows'],[ci.NATIVE])
        self.assertNotEqual(locked['digest'],combined['digest'])
        self.assertEqual((ROOT/ci.NATIVE).read_text().strip(),ci.LOCKED_NATIVE.strip())
        valid = read_for(ci.COMBINED_NATIVE)
        with self.assertRaises(ValueError):
            ci.source_profile('b'*40,lambda *args: '0'*40 if args[0]=='rev-parse' else valid(*args))
        for read in (read_for(ci.COMBINED_NATIVE+'\n# changed'),read_for(ci.COMBINED_NATIVE,ci.LEGACY_WRAPPER),
                     read_for(ci.COMBINED_NATIVE,manual=ci.MANUAL_RELEASE+'\n# changed'),read_for('unknown')):
            with self.assertRaises(ValueError):ci.source_profile('b'*40,read)
        historic=ci.LEGACY_NATIVE.replace('            # Restore the annotation that checkout v4 can replace with the event commit.\n            git fetch --force --no-tags origin "$GITHUB_REF:$GITHUB_REF"\n','')
        self.assertEqual(ci.source_profile('a'*40,read_for(historic,ci.LEGACY_WRAPPER))['name'],'legacy-v1')
        with self.assertRaises(ValueError):ci.source_profile('a'*40,read_for(historic,ci.LEGACY_WRAPPER),admission=True)

    def test_primary_workflow_has_parallel_tests_and_one_needs_gated_tag_publisher(self):
        import yaml
        value=yaml.safe_load((ROOT/'.github/workflows/native-topology.yml').read_text())
        self.assertEqual(set(value['jobs']),{'topology','wrapper-contract','publish'})
        self.assertEqual(value['permissions'],{'contents':'read'})
        publish=value['jobs']['publish']
        self.assertEqual(set(publish['needs']),{'topology','wrapper-contract'})
        self.assertIn("needs.topology.result == 'success'",publish['if'])
        self.assertIn("needs.wrapper-contract.result == 'success'",publish['if'])
        self.assertIn("github.event_name == 'push'",publish['if'])
        self.assertIn("startsWith(github.ref, 'refs/tags/')",publish['if'])
        self.assertEqual(publish['permissions'],{'contents':'write','actions':'read'})
        self.assertFalse(publish['steps'][0]['with']['persist-credentials'])
        for name in ('topology','wrapper-contract'):
            steps=value['jobs'][name]['steps']
            install=next(i for i,step in enumerate(steps) if step.get('run')=='npm ci --prefix ha-ops/frontend')
            self.assertEqual(steps[install-1],{'uses':'actions/setup-node@v4','with':{'node-version':'22'}})
            self.assertLess(install,len(steps)-1)
        wrapper=value['jobs']['wrapper-contract']['steps'][-1]['run']
        self.assertIn('dev/release_fixture_checks.py --base',wrapper)
        self.assertNotIn('test_release_readiness.py',wrapper)
        self.assertFalse((ROOT/'.github/workflows/local-virtualization.yml').exists())
        manual=yaml.safe_load((ROOT/'.github/workflows/github-release.yml').read_text())
        self.assertEqual(set(manual[True]),{'workflow_dispatch'})


class ExternalAttemptReadbackTests(unittest.TestCase):
    def test_external_jobs_wait_revalidates_current_attempt_and_context(self):
        spec=importlib.util.spec_from_file_location('external_ci',ROOT/'release-ci.py')
        ci=importlib.util.module_from_spec(spec);spec.loader.exec_module(ci)
        sha='a'*40;ref='refs/heads/main'
        initial=dict(id=12,run_number=4,run_attempt=1,path=ci.NATIVE,event='push',head_sha=sha,head_branch='main',
                     display_title='HA Ops CI | '+ref,status='completed',conclusion='success',html_url='https://github.com/'+ci.REPO+'/actions/runs/12',
                     repository={'full_name':ci.REPO},head_repository={'full_name':ci.REPO})
        mutations=[{},dict(run_attempt=2,status='queued',conclusion=None),dict(run_attempt=2,conclusion='failure'),dict(head_sha='b'*40)]
        for mutation in mutations:
            with self.subTest(mutation=mutation):
                current=dict(initial);calls=[]
                jobs=[dict(id=i,run_id=12,run_attempt=1,head_sha=sha,head_branch='main',name=name,status='completed',conclusion='success')
                      for i,name in enumerate(('topology','wrapper-contract'),1)]
                def api(path,remaining=lambda:15):
                    calls.append(path)
                    if '/jobs?' in path:
                        current.update(mutation)
                        return {'total_count':2,'jobs':jobs}
                    return dict(current)
                with patch.object(ci,'source_profile',return_value={'name':'combined-v1','workflows':[ci.NATIVE]}),patch.object(ci,'api',side_effect=api):
                    state=ci.strict_status(ref,sha,[initial])
                self.assertEqual(state['status'],'pending' if mutation else 'green')
                self.assertEqual(calls[-1],'/actions/runs/12')
                self.assertEqual(len([path for path in calls if '/jobs?' not in path]),1)


def observation_fixture(ci, *, publisher=False):
    import collections
    sha='a'*40;ref='refs/tags/3.0.22' if publisher else 'refs/heads/main'
    run=dict(id=301,run_number=8,run_attempt=1,path=ci.NATIVE,event='push',head_sha=sha,head_branch=ref.split('/',2)[2],
             display_title='HA Ops CI | '+ref,status='in_progress' if publisher else 'completed',conclusion=None if publisher else 'success',
             html_url='https://github.com/'+ci.REPO+'/actions/runs/301',repository={'full_name':ci.REPO},head_repository={'full_name':ci.REPO})
    control={'latest':dict(run),'current':dict(run),'bad_jobs':False,'api_error':False}
    counts=collections.Counter()
    def http(request,timeout):
        import json
        path=request.full_url.split('/repos/'+ci.REPO)[1]
        if control['api_error']:raise ValueError('controlled API failure')
        if '/jobs?' in path:
            counts['jobs']+=1
            names=('topology','wrapper-contract','publish') if publisher else ('topology','wrapper-contract')
            jobs=[dict(id=i,run_id=301,run_attempt=1,head_sha=sha,head_branch=run['head_branch'],name=name,status='completed',conclusion='success') for i,name in enumerate(names,1)]
            if publisher:jobs[-1].update(status='in_progress',conclusion=None)
            if control['bad_jobs']:jobs[0]['conclusion']='skipped'
            value={'total_count':len(jobs),'jobs':jobs}
        elif path.startswith('/actions/runs?'):
            counts['runs_list']+=1;value={'workflow_runs':[dict(control['latest'])]}
        else:
            counts['direct_run']+=1;value=dict(control['current'])
        class Response:
            def __enter__(self):return self
            def __exit__(self,*args):pass
            def read(self,limit):return json.dumps(value).encode()
        return Response()
    return sha,ref,run,control,counts,http


class ObservationReuseTests(unittest.TestCase):
    def load(self):
        spec=importlib.util.spec_from_file_location('reuse_ci',ROOT/'release-ci.py')
        ci=importlib.util.module_from_spec(spec);spec.loader.exec_module(ci);return ci

    def test_actual_publisher_http_count_preserves_effects_and_fresh_barriers(self):
        import os
        ci=self.load();sha,ref,run,control,counts,http=observation_fixture(ci,publisher=True)
        profile={'name':'combined-v1','digest':'d'*64,'workflows':[ci.NATIVE]};observations=ci.Observations('publish-count')
        env=dict(GITHUB_ACTIONS='true',GITHUB_REPOSITORY=ci.REPO,GITHUB_EVENT_NAME='push',GITHUB_REF=ref,GITHUB_SHA=sha,
                 GITHUB_JOB='publish',GITHUB_WORKFLOW_REF=ci.REPO+'/'+ci.NATIVE+'@'+ref,GITHUB_RUN_ID='301',GITHUB_RUN_ATTEMPT='1')
        release=dict(tag_name='3.0.22',body='Notes',draft=False,prerelease=False,published_at='2026-01-01T00:00:00Z',html_url='https://github.com/'+ci.REPO+'/releases/tag/3.0.22')
        exists=[]
        def request(path,payload=None):
            if payload is not None:
                self.assertIsNone(observations.key);counts['release_post']+=1;exists.append(True);return release
            counts['release_get']+=1;return release if exists else None
        with patch.object(ci,'source_profile',return_value=profile),patch.object(ci,'urlopen',side_effect=http),patch.dict(os.environ,env),patch.object(MODULE,'request',side_effect=request):
            MODULE.publish('3.0.22',sha,'Notes',authorize=lambda:ci.publisher_gate(ref,sha,observations=observations),observations=observations)
        self.assertEqual(dict(counts),dict(runs_list=6,jobs=3,direct_run=3,release_get=2,release_post=1))
        print('CI_OBSERVATION_COUNTS='+json.dumps(dict(counts),sort_keys=True))
        self.assertIsNone(observations.key)

    def test_actual_runner_ci_method_reuses_terminal_jobs_but_not_anchors(self):
        from types import SimpleNamespace
        spec=importlib.util.spec_from_file_location('reuse_runner',ROOT/'release-orchestrator.py');runner_module=importlib.util.module_from_spec(spec);spec.loader.exec_module(runner_module)
        ci=runner_module.ci;sha,ref,run,control,counts,http=observation_fixture(ci)
        profile={'name':'combined-v1','digest':'d'*64,'workflows':[ci.NATIVE]}
        runner=object.__new__(runner_module.Runner);runner.p=SimpleNamespace(remaining=lambda:15);runner.state={'workflow':'qualified'}
        with patch.object(ci,'source_profile',return_value=profile),patch.object(ci,'urlopen',side_effect=http):
            runner.observations=None
            for i in range(2):runner.ci_state(ref,sha)
            self.assertEqual(sum(counts.values()),6)
            counts.clear();runner.observations=ci.Observations('runner-count')
            first=runner.ci_state(ref,sha);first['runs'][0]['jobs'][0]['conclusion']='failure'
            self.assertEqual(runner.ci_state(ref,sha)['status'],'green')
            self.assertEqual(dict(counts),dict(runs_list=2,jobs=1,direct_run=2))
            print('RUNNER_OBSERVATION_COUNTS='+json.dumps(dict(counts),sort_keys=True))
            runner.observations.invalidate();control['bad_jobs']=True
            with self.assertRaises(runner_module.Failed):runner.ci_state(ref,sha)
            self.assertIsNone(runner.observations.key)

    def test_reuse_never_masks_stale_direct_errors_deadlines_or_new_invocations(self):
        ci=self.load();sha,ref,run,control,counts,http=observation_fixture(ci)
        profile={'name':'combined-v1','digest':'d'*64,'workflows':[ci.NATIVE]};observations=ci.Observations('race')
        with patch.object(ci,'source_profile',return_value=profile),patch.object(ci,'urlopen',side_effect=http):
            def check(budget=lambda:15):return ci.strict_status(ref,sha,ci.push_runs(sha),budget,observations=observations)
            self.assertEqual(check()['status'],'green')
            control['current'].update(run_attempt=2,status='queued',conclusion=None)
            self.assertEqual(check()['status'],'pending');self.assertIsNone(observations.key)
            control['current']=dict(run);self.assertEqual(check()['status'],'green')
            control['api_error']=True
            with self.assertRaises(ValueError):check()
            self.assertIsNone(observations.key);control['api_error']=False
            self.assertEqual(check()['status'],'green')
            with self.assertRaises(TimeoutError):check(lambda:0)
            self.assertIsNone(observations.key)
            self.assertIsNone(ci.Observations('new invocation').jobs())

    def test_scope_and_mode_keys_and_copies_do_not_share_mutable_authority(self):
        ci=self.load();obs=ci.Observations('scope');sha,ref,run,control,counts,http=observation_fixture(ci)
        profile={'name':'combined-v1','digest':'d'*64,'workflows':[ci.NATIVE]}
        row=[{'name':'topology','status':'completed','conclusion':'success'}]
        obs.bind(ref,sha,profile,run,'external');obs.remember(row);row[0]['conclusion']='failure'
        self.assertEqual(obs.jobs()[0]['conclusion'],'success')
        for changed in ('ref','sha','digest','attempt','mode','lifecycle'):
            obs.bind(ref,sha,profile,run,'external');obs.remember([{'status':'completed','conclusion':'success'}])
            obs.bind(ref+'/other' if changed=='ref' else ref,'b'*40 if changed=='sha' else sha,
                     dict(profile,digest='e'*64) if changed=='digest' else profile,
                     dict(run,run_attempt=2) if changed=='attempt' else dict(run,status='queued') if changed=='lifecycle' else run,
                     'publisher' if changed=='mode' else 'external')
            self.assertIsNone(obs.jobs())
