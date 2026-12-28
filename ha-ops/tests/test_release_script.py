import pytest

import importlib.util
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]

@pytest.fixture(autouse=True)
def isolated_release_credentials(tmp_path, monkeypatch):
    monkeypatch.setenv('HOME', str(tmp_path / 'isolated-home'))
    monkeypatch.setenv('GITHUB_TOKEN', '')

CI_SPEC = importlib.util.spec_from_file_location("release_ci", ROOT / "release-ci.py")
CI = importlib.util.module_from_spec(CI_SPEC)
CI_SPEC.loader.exec_module(CI)


def run(args, cwd, **kwargs):
    return subprocess.run(args, cwd=cwd, text=True, capture_output=True, **kwargs)


def load_metadata():
    spec = importlib.util.spec_from_file_location('release_metadata_test', ROOT / 'release-metadata.py')
    module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
    return module


@pytest.mark.parametrize('title', ['A' * 72, 'é' * 72, 'A' + '😀' * 71, 'Keep  interior   spaces'])
def test_shared_subject_preserves_entire_first_effective_title(title):
    metadata = load_metadata()
    notes = '\n-* \n  - ** ' + title + '  \n- ' + 'B' * 300 + '\n'
    assert metadata.subject(notes) == title
    assert metadata.commit_arguments('patch', 'Maintenance', notes)[1] == title
    assert metadata.commit_message('patch', 'Maintenance', notes).splitlines()[0] == title


@pytest.mark.parametrize('title', ['A' * 73, 'é' * 73, 'A' + '😀' * 72, 'A' * 71 + ' ' + 'must not be cut'])
def test_shared_subject_refuses_full_oversize_before_prepare(title, tmp_path, monkeypatch):
    metadata = load_metadata(); notes = '- ' + title
    monkeypatch.chdir(tmp_path)
    for operation in (lambda: metadata.subject(notes), lambda: metadata.commit_arguments('patch', 'Maintenance', notes),
                      lambda: metadata.commit_message('patch', 'Maintenance', notes),
                      lambda: metadata.prepare('1.0.1', notes),
                      lambda: metadata.prepare('1.0.1', notes, ('version: "1.0.0"\n', '# Changelog\n\n## 1.0.0\n'))):
        with pytest.raises(ValueError, match=f'length {len(title)} exceeds limit 72; rephrase'):
            operation()
        assert list(tmp_path.iterdir()) == []
    # The explicitly historical identity helper alone retains issued legacy bytes.
    assert metadata.historical_commit_message('patch', 'Maintenance', notes).splitlines()[0] == title[:72]


def test_shared_subject_skips_prefix_only_and_refuses_empty_effective_title():
    metadata = load_metadata()
    with pytest.raises(ValueError, match='nonempty'):
        metadata.subject('\n-* \n ** -- \n')
    assert metadata.subject('-* \n- Useful first title\n- ' + 'B' * 200) == 'Useful first title'
    submitted = 'Keep release subject validation exact.'
    with pytest.raises(ValueError, match='exceeds limit 72'):
        metadata.subject('- ' + submitted + ' additional wording' * 10)
    assert metadata.subject('- ' + submitted) == submitted  # A newly submitted shorter prefix is valid.


class ReleaseScriptTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        (self.repo / "ha-ops").mkdir()
        (self.repo / "ha-ops/config.yaml").write_text('version: "0.11.0"\n')
        (self.repo / "ha-ops/CHANGELOG.md").write_text("# Changelog\n\n## 0.11.0\n\n- Previous release.\n")
        for name in ("release", "release-runner", "release-interactive", "release-metadata.py", "release-orchestrator.py", "publish-release", "release-policy.py", "release-ci.py", "release-proof.py", "release-publication.py", "release-github.py", "release-recovery.py", "release-auth.py"):
            shutil.copy2(ROOT / name, self.repo / name)
        hooks = self.repo / ".githooks"
        hooks.mkdir()
        shutil.copy2(ROOT / ".githooks/pre-push", hooks / "pre-push")
        for args in (
            ["git", "init", "-b", "main"],
            ["git", "config", "user.email", "test@example.invalid"],
            ["git", "config", "user.name", "Test User"],
            ["git", "config", "core.hooksPath", ".githooks"],
            ["git", "remote", "add", "origin", "git@github.com:alex-ander-is/ha-ops-addon.git"],
            ["git", "add", "."],
            ["git", "commit", "-m", "Previous release"],
            ["git", "tag", "-a", "0.11.0", "-m", "HA Ops 0.11.0"],
        ):
            result = run(args, self.repo)
            self.assertEqual(result.returncode, 0, result.stderr)
        result = run(["git", "update-ref", "refs/remotes/origin/main", "HEAD"], self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.push_log = self.repo.parent / (self.repo.name + "-push.log")
        self.addCleanup(self.push_log.unlink, missing_ok=True)
        self.bin = self.repo.parent / (self.repo.name + "-bin")
        self.bin.mkdir()
        self.addCleanup(shutil.rmtree, self.bin)
        self.env = dict(os.environ, PATH=str(self.bin) + os.pathsep + os.environ["PATH"],
                        PUSH_LOG=str(self.push_log), CI_GREEN="yes")
        self.env["REMOTE_STATE"] = str(self.bin / "remote-state.json")
        (self.bin / "git").write_text("#!/Library/Developer/CommandLineTools/usr/bin/python3\nimport json,os,subprocess,sys\nfrom pathlib import Path\nargs=sys.argv[1:]; state=Path(os.environ['REMOTE_STATE'])\nif args[0]=='ls-remote':\n refs=json.loads(state.read_text())\n requested=[arg for arg in args if arg.startswith('refs/')]\n if not requested: requested=['refs/heads/main'] if '--heads' in args else []\n for ref in requested:\n  if ref in refs: print(refs[ref]+'\\t'+ref)\n sys.exit(0)\nif args[0]=='push':\n with open(os.environ['PUSH_LOG'],'a') as log:log.write(' '.join(args)+'\\n')\n local,remote=args[-1].split(':'); refs=json.loads(state.read_text())\n refs[remote]=subprocess.check_output(['/usr/bin/git','rev-parse',local],text=True).strip()\n if remote.startswith('refs/tags/'):\n  refs[remote+'^{}']=subprocess.check_output(['/usr/bin/git','rev-parse',local+'^{}'],text=True).strip()\n state.write_text(json.dumps(refs));sys.exit(0)\nos.execv('/usr/bin/git',['/usr/bin/git',*args])\n".replace("/Library/Developer/CommandLineTools/usr/bin/python3", sys.executable).replace("'/usr/bin/git'", repr(shutil.which("git"))))
        (self.bin / "python3").write_text(
            '#!/bin/sh\n'
            'if [ "$1" = release-github.py ]; then exit "${RELEASE_EXIT:-0}"; fi\n'
            'if [ "$1" = release-ci.py ]; then\n'
            '  [ "$CI_GREEN" = yes ] || { echo "CI not verified" >&2; exit 1; }\n'
            '  while [ $# -gt 0 ]; do if [ "$1" = --status-file ]; then shift; printf \'%s\\n\' \'{"status":"green","runs":[]}\' > "$1"; fi; shift; done\n'
            '  exit 0\n'
            'fi\n'
            f'exec "{sys.executable}" "$@"\n'
        )
        for command in self.bin.iterdir():
            command.chmod(0o755)

    def script(self, args, remote_head=None, **kwargs):
        if remote_head is None:
            remote_head = run(["git", "rev-parse", "HEAD"], self.repo).stdout.strip()
        env = dict(self.env, REMOTE_HEAD=remote_head)
        import json
        Path(env["REMOTE_STATE"]).write_text(json.dumps({"refs/heads/main": remote_head}))
        return run(args, self.repo, env=env, **kwargs)

    def tearDown(self):
        self.tmp.cleanup()

    def release_snapshot(self):
        import stat
        selected = [self.repo / 'ha-ops/config.yaml', self.repo / 'ha-ops/CHANGELOG.md', self.repo / '.git/index']
        private = self.repo / '.git/ha-ops-publication'
        return ([(str(p.relative_to(self.repo)), p.read_bytes(), stat.S_IMODE(p.stat().st_mode)) for p in selected],
                run(['git', 'rev-parse', 'HEAD'], self.repo).stdout,
                run(['git', 'show-ref'], self.repo).stdout,
                None if not private.exists() else [(str(p.relative_to(private)), p.read_bytes(), stat.S_IMODE(p.stat().st_mode)) for p in sorted(private.rglob('*')) if p.is_file()])

    def test_subject_rejection_early_real_git_entrypoints(self):
        import json
        notes = '- ' + 'A' * 71 + ' ' + 'must not be cut'
        body = self.bin / 'oversized-notes'; body.write_text(notes + '\n')
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        intent = dict(schema=1, kind='patch', impact='Compatible maintenance', notes=notes,
                      implementation_sha=head, review='.codex-audit/runs/cli/state.json', scope=['release'],
                      context='Invalid subject early no-effect proof', owned_branches=[])
        target = self.bin / 'intent.json'; target.write_text(json.dumps(intent))
        # Any authentication access before refusal would produce the wrong diagnostic.
        (self.repo / 'release-auth.py').write_text("raise AssertionError('authentication must not run')\n")
        effects = self.bin / 'unexpected-effect'
        self.env.update(REFUSE_EFFECTS='yes', UNEXPECTED_EFFECT=str(effects), HA_OPS_RELEASE_IMPACT='Maintenance', HA_OPS_RELEASE_NOTES=notes)
        target_git = self.bin / 'git'
        wrapper = target_git.read_text()
        guard = "\nif os.environ.get('REFUSE_EFFECTS')=='yes' and args[0] in ('ls-remote','push','add','reset','commit','update-ref'):\n Path(os.environ['UNEXPECTED_EFFECT']).write_text('git '+args[0]);sys.exit(93)\n"
        target_git.write_text(wrapper.replace("if args[0]=='ls-remote':", guard + "if args[0]=='ls-remote':"))
        for name in ('mktemp', 'cp'):
            probe = self.bin / name
            probe.write_text('#!/bin/sh\nprintf effect > "$UNEXPECTED_EFFECT"\nexit 93\n'); probe.chmod(0o755)
        for existing in (False, True):
            if existing:
                private = self.repo / '.git/ha-ops-publication'; private.mkdir(mode=0o700)
                (private / 'coordinator.json').write_bytes(b'preserve exact prior evidence\n')
            for command in ([sys.executable, 'release-metadata.py', 'subject', str(body)],
                            [sys.executable, 'release-metadata.py', 'commit', 'patch', 'Maintenance', str(body)],
                            [sys.executable, 'release-metadata.py', '0.11.1', str(body)],
                            ['./release', '--intent', str(target)],
                            ['./release-runner', 'rebind', '--intent', str(target), '--from-digest', 'a' * 64],
                            ['./release', 'metadata-only', '--kind', 'patch'],
                            [sys.executable, 'release-orchestrator.py', 'legacy-release-input', '--kind', 'patch'],
                            ['bash', 'release-interactive', '--owned-lock-fd', '999', '--collected-input', '--kind', 'patch'],
                            ['bash', 'release-interactive', '--owned-lock-fd', '999', '--kind', 'patch']):
                with self.subTest(existing=existing, command=command):
                    before = self.release_snapshot()
                    result = self.script(command, input='Maintenance\n' + notes + '\n.\ny\n')
                    self.assertNotEqual(result.returncode, 0)
                    self.assertIn('exceeds limit 72; rephrase', result.stdout + result.stderr)
                    self.assertEqual(self.release_snapshot(), before)
                    self.assertFalse(self.push_log.exists())
                    self.assertFalse(effects.exists())

    def test_internal_input_handoff_is_not_a_public_collection_option(self):
        before = self.release_snapshot()
        result = self.script(['./release', 'metadata-only', '--collected-input', '--kind', 'patch'],
                             input='Maintenance\n- Retain explicit input collection.\n.\ny\n')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('unknown option: --collected-input', result.stderr)
        self.assertEqual(self.release_snapshot(), before)

    def test_subject_length72_early_real_git_metadata_commit(self):
        title = 'A' * 72
        result = self.script(['./release', 'metadata-only', '--kind', 'patch'],
                             input='Compatible maintenance\n- ' + title + '\n.\ny\n')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(run(['git', 'log', '-1', '--format=%s'], self.repo).stdout.rstrip('\n'), title)
        self.assertIn('- ' + title, (self.repo / 'ha-ops/CHANGELOG.md').read_text())
        self.assertFalse(self.push_log.exists())

    def test_subject_length72_declined_commit_preserves_single_input_collection(self):
        title = 'A' * 72
        before = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout
        result = self.script(['./release', 'metadata-only', '--kind', 'patch'],
                             input='Maintenance\n- ' + title + '\n.\nN\n')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.count('Release impact (one line, English):'), 1)
        self.assertEqual(result.stdout.count('Enter changelog lines in English'), 1)
        self.assertIn('Stopped before commit', result.stdout)
        self.assertEqual(run(['git', 'rev-parse', 'HEAD'], self.repo).stdout, before)
        self.assertIn('- ' + title, (self.repo / 'ha-ops/CHANGELOG.md').read_text())
        self.assertEqual(set(run(['git', 'diff', '--cached', '--name-only'], self.repo).stdout.splitlines()),
                         {'ha-ops/config.yaml', 'ha-ops/CHANGELOG.md'})

    def test_legacy_revalidates_changed_body_before_git_commit(self):
        before_head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout
        captured_index = self.bin / 'precommit-index'
        self.env['PRECOMMIT_INDEX'] = str(captured_index)
        wrapper = self.bin / 'python3'
        text = wrapper.read_text()
        insertion = ('if [ "$1" = -B ] && [ "$2" = release-metadata.py ] && [ "$3" = commit ]; then\n'
                     '  cp .git/index "$PRECOMMIT_INDEX"\n'
                     '  printf "%s\\n" "- ' + 'A' * 73 + '" > "$6"\n'
                     'fi\n')
        wrapper.write_text(text.replace('#!/bin/sh\n', '#!/bin/sh\n' + insertion, 1))
        result = self.script(['./release', 'metadata-only', '--kind', 'patch'],
                             input='Maintenance\n- Valid original complete release title.\n.\ny\n')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('length 73 exceeds limit 72; rephrase', result.stderr)
        self.assertEqual(run(['git', 'rev-parse', 'HEAD'], self.repo).stdout, before_head)
        self.assertEqual((self.repo / '.git/index').read_bytes(), captured_index.read_bytes())
        self.assertIn('- Valid original complete release title.', (self.repo / 'ha-ops/CHANGELOG.md').read_text())
        self.assertFalse(self.push_log.exists())

    def test_help_describes_classification_and_no_publish_option(self):
        result = run(["./release", "metadata-only", "--help"], self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("--kind major|minor|patch [version]", result.stdout)
        self.assertIn("N leaves release files staged", result.stdout)
        self.assertIn("./publish-release", result.stdout)

    def test_primary_release_help_and_invalid_inputs_have_no_effects_or_prompts(self):
        head=run(['git','rev-parse','HEAD'],self.repo).stdout
        original=[(self.repo/p).read_bytes() for p in ('ha-ops/config.yaml','ha-ops/CHANGELOG.md')]
        bad=self.bin/'invalid intent.json';bad.write_text('{"kind":"patch"}')
        cases=[[],['--kind','patch'],['--unknown'],['--intent'],['--intent',str(bad)],['--intent',str(self.bin/'missing.json')]]
        for args in cases:
            with self.subTest(args=args):
                result=self.script(['./release',*args],input='Maintenance\n- Must never be read.\n.\ny\n')
                self.assertNotEqual(result.returncode,0)
                self.assertNotIn('Release impact',result.stdout)
                self.assertEqual(run(['git','rev-parse','HEAD'],self.repo).stdout,head)
                self.assertEqual(run(['git','status','--porcelain'],self.repo).stdout,'')
                self.assertFalse((self.repo/'.git/ha-ops-publication').exists())
                self.assertEqual([(self.repo/p).read_bytes() for p in ('ha-ops/config.yaml','ha-ops/CHANGELOG.md')],original)
        help_result=run(['./release','--help'],self.repo)
        self.assertEqual(help_result.returncode,0)
        self.assertIn('./release --intent FILE',help_result.stdout)
        self.assertIn('metadata-only',help_result.stdout)
        self.assertIn('does not complete',help_result.stdout)
        self.assertFalse((self.repo/'.git/ha-ops-publication').exists())

    def test_action_inapplicable_arguments_refuse_valid_intent_before_storage(self):
        import json
        head=run(['git','rev-parse','HEAD'],self.repo).stdout.strip()
        intent=dict(schema=1,kind='patch',impact='Compatible maintenance',notes='- Complete compatible maintenance safely.',
                    implementation_sha=head,review='.codex-audit/runs/cli/state.json',scope=['release'],
                    context='Valid CLI schema no-effect refusal',owned_branches=[])
        target=self.bin/'valid intent.json';target.write_text(json.dumps(intent))
        cases=[['./release','unexpected-word','--intent',str(target)],
               ['./release-runner','rebind','unexpected-word','--intent',str(target),'--from-digest','a'*64],
               ['./release','--intent',str(target),'--from-digest','a'*64],
               ['./release-runner','rebind','--intent',str(target),'--from-digest','a'*64,'--retry-effect','tag'],
               ['./release-runner','status','--retry-effect','tag'],
               ['./release-runner','inspect','--from-digest','a'*64]]
        original=[(self.repo/p).read_bytes() for p in ('ha-ops/config.yaml','ha-ops/CHANGELOG.md')]
        for args in cases:
            with self.subTest(args=args):
                result=self.script(args,input='Maintenance\n- Must not execute.\n.\ny\n')
                self.assertNotEqual(result.returncode,0)
                self.assertTrue('unexpected positional' in result.stdout or 'only valid' in result.stdout,result.stdout+result.stderr)
                self.assertEqual(run(['git','rev-parse','HEAD'],self.repo).stdout.strip(),head)
                self.assertEqual(run(['git','status','--porcelain'],self.repo).stdout,'')
                self.assertFalse((self.repo/'.git/ha-ops-publication').exists())
                self.assertEqual([(self.repo/p).read_bytes() for p in ('ha-ops/config.yaml','ha-ops/CHANGELOG.md')],original)

    def test_saved_observe_missing_unsafe_and_retry_refuse_without_storage(self):
        for args in (['observe'],['observe','--retry'],['observe','--timeout','nan']):
            result=self.script(['./publish-release',*args])
            self.assertNotEqual(result.returncode,0)
            self.assertFalse((self.repo/'.git/ha-ops-publication').exists())
        private=self.repo/'.git/ha-ops-publication';private.mkdir(mode=0o700)
        self.assertNotEqual(self.script(['./publish-release','observe']).returncode,0)
        self.assertEqual(list(private.iterdir()),[])
        checkpoint=private/'checkpoint.json'
        for kind in ('malformed','oversized','symlink'):
            if kind=='symlink':checkpoint.symlink_to(self.bin/'missing-target')
            else:checkpoint.write_text('{' if kind=='malformed' else 'x'*32769);checkpoint.chmod(0o600)
            self.assertNotEqual(self.script(['./publish-release','observe']).returncode,0)
            self.assertFalse((private/'lock').exists())
            self.assertTrue(checkpoint.is_symlink() if kind=='symlink' else checkpoint.is_file())
            checkpoint.unlink()

    def test_primary_release_forwards_literal_argv_context_and_exit_once(self):
        log=self.bin/'dispatch.jsonl'
        (self.bin/'python3').write_text('#!'+sys.executable+'\nimport json,os,sys\nwith open('+repr(str(log))+',"a") as f:f.write(json.dumps({"args":sys.argv[1:],"cwd":os.getcwd(),"context":os.environ.get("HA_OPS_PUBLISH_CONTEXT")})+"\\n")\nraise SystemExit(23)\n')
        args=['--intent','path with spaces/$literal.json','--timeout','17','--poll','2','--retry-effect','tag']
        result=run(['./release',*args],self.repo,env=self.env)
        self.assertEqual(result.returncode,23)
        import json
        rows=[json.loads(line) for line in log.read_text().splitlines()]
        self.assertEqual(rows,[{'args':['-B','release-orchestrator.py','run',*args],'cwd':str(self.repo),'context':str(self.repo)}])

    def test_each_release_kind_computes_one_expected_increment(self):
        for kind, expected in (("major", "1.0.0"), ("minor", "0.12.0"), ("patch", "0.11.1")):
            with self.subTest(kind=kind):
                result = run([sys.executable, "release-policy.py", "next", "0.11.0", kind], self.repo)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(result.stdout.strip(), expected)

    def test_major_release_from_zero_series_prepares_one_dot_zero(self):
        result = self.script(
            ["./release", "metadata-only", "--kind", "major", "1.0.0"],
            input="Break old API\n- Replace the old API.\n.\nN\n",
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('version: "1.0.0"', (self.repo / "ha-ops/config.yaml").read_text())
        self.assertIn("## 1.0.0", (self.repo / "ha-ops/CHANGELOG.md").read_text())
        self.assertIn("ha-ops/config.yaml", run(["git", "diff", "--cached", "--name-only"], self.repo).stdout)
        self.assertEqual(run(["git", "tag", "-l", "1.0.0"], self.repo).stdout, "")
        self.assertEqual(run(["git", "rev-list", "--count", "HEAD"], self.repo).stdout.strip(), "1")

    def test_empty_changelog_restores_release_files_before_confirmation(self):
        result = self.script(["./release", "metadata-only", "--kind", "patch"], input="Internal maintenance\n.\n")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("changelog needs at least one list item", result.stderr)
        self.assertEqual((self.repo / "ha-ops/config.yaml").read_text(), 'version: "0.11.0"\n')
        self.assertEqual(run(["git", "status", "--porcelain"], self.repo).stdout, "")

    def test_failure_after_config_edit_restores_files_and_index(self):
        malformed = "# Changelog without a version section\n"
        (self.repo / "ha-ops/CHANGELOG.md").write_text(malformed)
        self.assertEqual(run(["git", "add", "ha-ops/CHANGELOG.md"], self.repo).returncode, 0)
        self.assertEqual(run(["git", "commit", "-m", "Malformed test fixture"], self.repo).returncode, 0)

        result = self.script(
            ["./release", "metadata-only", "--kind", "patch"],
            input="Internal maintenance\n- Tighten release checks.\n.\n",
        )

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("changelog has no version section", result.stderr)
        self.assertEqual((self.repo / "ha-ops/config.yaml").read_text(), 'version: "0.11.0"\n')
        self.assertEqual((self.repo / "ha-ops/CHANGELOG.md").read_text(), malformed)
        self.assertEqual(run(["git", "status", "--porcelain"], self.repo).stdout, "")

    def test_explicit_version_must_match_kind(self):
        result = self.script(["./release", "metadata-only", "--kind", "patch", "0.12.0"], input="Maintenance\n- Retain exact release controls.\n.\nN\n")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("patch release from 0.11.0 must be 0.11.1", result.stderr)

    def test_metadata_preparation_requires_green_published_implementation(self):
        self.env["CI_GREEN"] = "no"
        blocked = self.script(["./release", "metadata-only", "--kind", "patch"], input="Maintenance\n- Retain exact release controls.\n.\nN\n")
        self.assertNotEqual(blocked.returncode, 0)
        self.assertIn("CI not verified", blocked.stderr)
        self.assertEqual(run(["git", "status", "--porcelain"], self.repo).stdout, "")

    def test_metadata_commit_skips_reserved_tags_and_preserves_other_staged_files(self):
        reserved = run(["git", "tag", "-a", "0.11.1", "-m", "Reserved"], self.repo)
        self.assertEqual(reserved.returncode, 0, reserved.stderr)
        (self.repo / "unrelated").write_text("Unrelated staged content.\n")
        run(["git", "add", "unrelated"], self.repo)

        result = self.script(["./release", "metadata-only", "--kind", "patch", "0.11.2"],
                             input="Fix publication order\n- Gate the tag on CI.\n.\ny\n")
        self.assertEqual(result.returncode, 0, result.stderr)
        committed = run(["git", "diff", "--name-only", "HEAD^", "HEAD"], self.repo)
        self.assertEqual(set(committed.stdout.splitlines()), {"ha-ops/config.yaml", "ha-ops/CHANGELOG.md"})
        self.assertEqual(run(["git", "diff", "--cached", "--name-only"], self.repo).stdout, "unrelated\n")
        self.assertEqual(run(["git", "tag", "--list", "0.11.2"], self.repo).stdout, "")
        self.assertFalse(self.push_log.exists())

    def test_publisher_separates_refs_and_waits_for_green_metadata(self):
        original = run(["git", "rev-parse", "HEAD"], self.repo).stdout.strip()
        result = self.script(["./release", "metadata-only", "--kind", "patch"],
                             input="Fix publication order\n- Gate the tag on CI.\n.\ny\n")
        self.assertEqual(result.returncode, 0, result.stderr)

        branch = self.script(["./publish-release", "branch"], remote_head=original)
        self.assertEqual(branch.returncode, 0, branch.stderr)
        branch_ref = "push --no-follow-tags origin " + run(["git", "rev-parse", "HEAD"], self.repo).stdout.strip() + ":refs/heads/main"
        self.assertEqual(self.push_log.read_text().splitlines(), [branch_ref])

        late = self.script(["./publish-release", "tag"], remote_head=original)
        self.assertNotEqual(late.returncode, 0)
        self.assertIn("publish the branch", late.stderr)
        self.env["CI_GREEN"] = "no"
        red = self.script(["./publish-release", "tag"])
        self.assertNotEqual(red.returncode, 0)
        self.assertIn("CI not verified", red.stderr)
        self.assertEqual(run(["git", "tag", "--list", "0.11.1"], self.repo).stdout, "")
        self.assertEqual(self.push_log.read_text().splitlines(), [branch_ref])

        self.env["CI_GREEN"] = "yes"
        green = self.script(["./publish-release", "tag"])
        self.assertEqual(green.returncode, 0, green.stderr)
        self.assertEqual(self.push_log.read_text().splitlines(), [
            branch_ref, "push --no-follow-tags origin " + run(["git", "rev-parse", "0.11.1"], self.repo).stdout.strip() + ":refs/tags/0.11.1",
        ])
        self.assertEqual(run(["git", "cat-file", "-t", "0.11.1"], self.repo).stdout, "tag\n")

    def test_publisher_requires_active_hook(self):
        run(["git", "config", "--unset", "core.hooksPath"], self.repo)
        result = self.script(["./publish-release", "branch"])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("activate the repository pre-push hook", result.stderr)
        self.assertFalse(self.push_log.exists())


class ReleaseCITests(unittest.TestCase):
    def setUp(self):
        from unittest.mock import patch
        source = patch.object(CI, 'source_profile', return_value={'name': 'legacy-v1', 'workflows': sorted(CI.EXPECTED_WORKFLOWS)})
        source.start(); self.addCleanup(source.stop)

    def test_requires_both_workflows_on_the_exact_pushed_ref(self):
        sha = "a" * 40
        runs = [
            {"event": "push", "head_branch": "main", "head_sha": sha, "path": path,
             "display_title":"HA Ops CI | refs/heads/main", "id":index+1,"run_number":1,"run_attempt":1,
             "status": "completed", "conclusion": "success", "html_url": "https://github.com/example/repo/actions/runs/1"}
            for index,path in enumerate(sorted(CI.EXPECTED_WORKFLOWS))
        ]
        CI.require_green("main", sha, runs)
        for changed in ({"head_branch": "0.11.1"}, {"head_sha": "b" * 40}, {"event": "pull_request"}):
            with self.subTest(changed=changed), self.assertRaisesRegex(ValueError, "missing run"):
                CI.require_green("main", sha, [runs[0], dict(runs[1], **changed)])
        with self.assertRaisesRegex(ValueError, "completed/failure"):
            CI.require_green("main", sha, [runs[0], dict(runs[1], conclusion="failure")])
        with self.assertRaisesRegex(ValueError, "queued/None"):
            CI.require_green("main", sha, [runs[0], dict(runs[1], status="queued", conclusion=None)])


    def test_strict_full_ref_identity_latest_attempt_and_legacy_boundary(self):
        sha = 'a' * 40
        runs = [{'event':'push','head_branch':'main','head_sha':sha,'path':path,
                 'display_title':'HA Ops CI | refs/heads/main', 'id':index+1,
                 'run_number':1,'run_attempt':1,'status':'completed','conclusion':'success',
                 'html_url':'https://github.com/example/repo/actions/runs/'+str(index+1)}
                for index,path in enumerate(sorted(CI.EXPECTED_WORKFLOWS))]
        self.assertEqual(CI.strict_status('refs/heads/main',sha,runs)['status'],'green')
        self.assertEqual(CI.strict_status('refs/tags/main',sha,runs)['status'],'pending')
        historical=[dict(run,display_title='Old title') for run in runs]
        with self.assertRaises(ValueError): CI.require_green('main',sha,historical)
        self.assertEqual(CI.strict_status('refs/heads/main',sha,historical)['status'],'pending')
        for changed in ({'head_sha':'b'*40},{'event':'pull_request'},{'display_title':'HA Ops CI | refs/tags/main'}, {'path':'unknown.yml'}):
            self.assertEqual(CI.strict_status('refs/heads/main',sha,[runs[0],dict(runs[1],**changed)])['status'],'pending')
        newer=dict(runs[0],run_attempt=2,status='queued',conclusion=None)
        self.assertEqual(CI.strict_status('refs/heads/main',sha,[*runs,newer])['status'],'pending')
        newer.update(status='completed',conclusion='failure')
        self.assertEqual(CI.strict_status('refs/heads/main',sha,[*runs,newer])['status'],'failed')
        newer['conclusion']='success'
        self.assertEqual(CI.strict_status('refs/heads/main',sha,[*runs,newer])['status'],'green')
        with self.assertRaisesRegex(ValueError,'ambiguous'):
            CI.strict_status('refs/heads/main',sha,[*runs,dict(runs[0],run_number=2)])
        with self.assertRaisesRegex(ValueError,'ambiguous'):
            CI.strict_status('refs/heads/main',sha,[*runs,dict(runs[0],id=99)])
        with self.assertRaisesRegex(ValueError,'duplicate'):
            CI.strict_status('refs/heads/main',sha,[*runs,runs[0]])

    def test_wait_deadline_preserves_pending_links_and_quiet_identical_states(self):
        from unittest.mock import patch
        states=[]
        clock={'now':0}
        def sleep_until_next_poll(seconds): clock['now'] += 1
        with patch.object(CI.time,'monotonic',side_effect=lambda:clock['now']), patch.object(CI.time,'sleep',side_effect=sleep_until_next_poll) as sleep, patch.object(CI,'push_runs',return_value=[]):
            with self.assertRaises(TimeoutError):
                CI.wait_for_ci('refs/heads/main','a'*40,0.5,report=states.append)
            self.assertEqual(len(states),1)
            self.assertEqual(states[0]['status'],'pending')
            sleep.assert_called_once_with(0.5)


class PublisherProofTests(unittest.TestCase):
    """All pushes/receive hooks belong to a disposable local bare remote."""

    def setUp(self):
        ReleaseScriptTests.setUp(self)
        import venv
        self.runtime = self.bin / 'runtime'
        venv.EnvBuilder(with_pip=False).create(self.runtime)
        self.remote = self.bin / 'remote.git'
        self.assertEqual(run(['git', 'init', '--bare', str(self.remote)], self.repo).returncode, 0)
        self.assertEqual(run(['git', '-c', 'core.hooksPath=/dev/null', 'push', str(self.remote), 'main'], self.repo).returncode, 0)
        self.counter = self.bin / 'suite.log'
        self.hook_log = self.bin / 'hook.log'
        self.reject = self.bin / 'reject'
        self.env = {key: value for key, value in self.env.items() if not key.startswith('GIT_')}
        self.env.update(SUITE_LOG=str(self.counter), HOOK_LOG=str(self.hook_log))
        actual_git = shutil.which('git')
        # Git URL rewriting leaves origin verification exact and transports only to our fixture.
        self.assertEqual(run(['git', 'config', 'url.' + str(self.remote) + '.insteadOf',
                              'git@github.com:alex-ander-is/ha-ops-addon.git'], self.repo).returncode, 0)
        # get-url expands rewrites, so the wrapper exposes the configured origin solely for that guard.
        (self.bin / 'git').write_text(
            '#!/bin/sh\n'
            'if [ "$1" = remote ] && [ "$2" = get-url ]; then\n'
            '  echo git@github.com:alex-ander-is/ha-ops-addon.git; exit 0; fi\n'
            'if [ "$1" = push ] && [ "${MUTATE_SOURCE:-}" = branch ]; then\n'
            f'  "{actual_git}" commit --allow-empty -m "Concurrent owned commit" >/dev/null; fi\n'
            'if [ "$1" = push ] && [ "${MUTATE_SOURCE:-}" = tag ]; then\n'
            f'  "{actual_git}" tag -fa 0.11.1 -m "Concurrent owned annotation" >/dev/null; fi\n'
            'if [ "$1" = push ] && [ "${AMBIGUOUS_PUSH:-}" = yes ]; then\n'
            f'  "{actual_git}" "$@"; exit 7; fi\n'
            f'exec "{actual_git}" "$@"\n'
        )
        (self.bin / 'python3').write_text(
            '#!/bin/sh\n'
            'if [ "$1" = release-github.py ]; then exit "${RELEASE_EXIT:-0}"; fi\n'
            'case "$1" in *release-ci.py) state=green; [ "$CI_GREEN" = yes ] || state=failed; [ "$CI_GREEN" != pending ] || state=pending; while [ $# -gt 0 ]; do if [ "$1" = --status-file ]; then shift; printf \'{"status":"%s","runs":[]}\\n\' "$state" > "$1"; fi; shift; done; [ "$state" = green ]; exit $?;; esac\n'
            'if [ "$1" = -m ]; then\n'
            '  printf "%s\\n" "$*" >> "$SUITE_LOG"\n'
            '  mkdir -p "$(git rev-parse --absolute-git-dir)/ha-ops-release-proof/ha-ops-pytest-cache/v"\n'
            '  echo generated > "$(git rev-parse --absolute-git-dir)/ha-ops-release-proof/ha-ops-pytest-cache/v/cache"\n'
            '  if [ -n "${PROOF_MUTATE:-}" ]; then cp ha-ops/config.yaml "$PROOF_MUTATE"; echo changed >> ha-ops/config.yaml; cat "$PROOF_MUTATE" > ha-ops/config.yaml; fi\n'
            '  exit "${PROOF_EXIT:-0}"; fi\n'
            f'exec "{self.runtime}/bin/python3" "$@"\n'
        )
        for name in ('git', 'python3'):
            (self.bin / name).chmod(0o755)
        hook = self.repo / '.githooks/pre-push'
        hook.write_text(hook.read_text().replace('set -eu', 'set -eu\nprintf "hook\\n" >> "$HOOK_LOG"'))
        target = self.repo / 'ha-ops/frontend/node_modules/esbuild/bin/esbuild'
        target.parent.mkdir(parents=True)
        target.write_text('fixture esbuild\n')
        link = self.repo / 'ha-ops/frontend/node_modules/.bin/esbuild'
        link.parent.mkdir()
        link.symlink_to('../esbuild/bin/esbuild')
        self.assertEqual(run(['git', 'add', '.'], self.repo).returncode, 0)
        self.assertEqual(run(['git', 'commit', '-m', 'Instrument owned publisher fixture'], self.repo).returncode, 0)
        receive = self.remote / 'hooks/pre-receive'
        receive.write_text('#!/bin/sh\n' + 'grep -q \'"status": "push-started"\' "' + str(self.repo) + '/.git/ha-ops-publication/checkpoint.json" || exit 9\n' + '[ ! -e "' + str(self.reject) + '" ]\n')
        receive.chmod(0o755)

    script = ReleaseScriptTests.script
    tearDown = ReleaseScriptTests.tearDown

    def test_publisher_runs_focused_hook_on_retry_and_matching_tag(self):
        self.reject.touch()
        rejected = self.script(['./publish-release', 'branch'])
        self.assertNotEqual(rejected.returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1, rejected.stderr)
        self.reject.unlink()
        self.env['AMBIGUOUS_PUSH'] = 'yes'
        retry = self.script(['./publish-release', 'branch', '--retry'])
        self.assertEqual(retry.returncode, 0, retry.stderr)
        self.env.pop('AMBIGUOUS_PUSH')
        resumed = self.script(['./publish-release', 'resume'])
        self.assertEqual(resumed.returncode, 0, resumed.stderr)
        self.assertEqual(len(self.hook_log.read_text().splitlines()), 2)
        self.assertEqual(len(self.counter.read_text().splitlines()), 2)
        prepared = self.script(['./release', 'metadata-only', '--kind', 'patch'],
                               input='Release proof fixture\n- Exercise local evidence.\n.\ny\n')
        self.assertEqual(prepared.returncode, 0, prepared.stderr)
        metadata = self.script(['./publish-release', 'branch'])
        self.assertEqual(metadata.returncode, 0, metadata.stderr)
        self.assertEqual(len(self.counter.read_text().splitlines()), 3)
        self.env['CI_GREEN'] = 'no'
        red = self.script(['./publish-release', 'tag'])
        self.assertNotEqual(red.returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 3)
        self.env['CI_GREEN'] = 'yes'
        tag = self.script(['./publish-release', 'tag'])
        self.assertEqual(tag.returncode, 0, tag.stderr)
        self.assertEqual(len(self.counter.read_text().splitlines()), 4)
        self.assertEqual(len(self.hook_log.read_text().splitlines()), 4)
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        remote = run(['git', 'rev-parse', 'refs/tags/0.11.1^{}'], self.remote).stdout.strip()
        self.assertEqual(remote, head)
        expected = '-m pytest -q ' + str(self.repo.resolve() / 'ha-ops/tests/test_release_readiness.py')
        self.assertEqual(self.counter.read_text().splitlines(), [expected] * 4)


    def test_failed_ci_allows_deliberate_fix_but_pending_blocks_new_intent(self):
        import json
        self.env['CI_GREEN'] = 'red'
        failed = self.script(['./publish-release', 'branch'])
        self.assertNotEqual(failed.returncode, 0)
        checkpoint = self.repo / '.git/ha-ops-publication/checkpoint.json'
        self.assertEqual(json.loads(checkpoint.read_text())['ci']['status'], 'failed')
        (self.repo / 'fix.txt').write_text('reviewed correction')
        self.assertEqual(run(['git', 'add', '.'], self.repo).returncode, 0)
        self.assertEqual(run(['git', 'commit', '-m', 'Fix red CI fixture'], self.repo).returncode, 0)
        self.env['CI_GREEN'] = 'yes'
        corrected = self.script(['./publish-release', 'branch'])
        self.assertEqual(corrected.returncode, 0, corrected.stderr)
        (self.repo / 'next.txt').write_text('pending change')
        run(['git', 'add', '.'], self.repo)
        run(['git', 'commit', '-m', 'Pending fixture'], self.repo)
        self.env['CI_GREEN'] = 'pending'
        self.assertNotEqual(self.script(['./publish-release', 'branch']).returncode, 0)
        before = self.hook_log.read_text()
        (self.repo / 'next.txt').write_text('later commit')
        run(['git', 'add', '.'], self.repo)
        run(['git', 'commit', '-m', 'Must wait pending fixture'], self.repo)
        blocked = self.script(['./publish-release', 'branch'])
        self.assertNotEqual(blocked.returncode, 0)
        self.assertIn('unresolved', blocked.stderr)
        self.assertEqual(self.hook_log.read_text(), before)


    def test_concurrent_local_branch_move_refuses_immutable_candidate(self):
        import json
        captured = run(['git','rev-parse','HEAD'], self.repo).stdout.strip()
        original = run(['git','rev-parse','main'], self.remote).stdout.strip()
        self.env['MUTATE_SOURCE'] = 'branch'
        result = self.script(['./publish-release','branch'])
        self.assertNotEqual(result.returncode,0)
        state = json.loads((self.repo/'.git/ha-ops-publication/checkpoint.json').read_text())
        self.assertEqual(state['sha'],captured)
        self.assertEqual(run(['git','rev-parse','main'],self.remote).stdout.strip(),original)
        self.assertIn('candidate is no longer HEAD', result.stdout + result.stderr)
        self.assertFalse(self.counter.exists())

    def test_concurrent_tag_replacement_refuses_captured_annotation(self):
        self.assertEqual(self.script(['./publish-release','branch']).returncode,0)
        prepared=self.script(['./release','metadata-only','--kind','patch'],input='Correction fixture\n- Retain exact object.\n.\ny\n')
        self.assertEqual(prepared.returncode,0,prepared.stderr)
        self.assertEqual(self.script(['./publish-release','branch']).returncode,0)
        self.env['MUTATE_SOURCE']='tag'
        result=self.script(['./publish-release','tag'])
        self.assertNotEqual(result.returncode,0)
        remote=run(['git','show-ref','--verify','refs/tags/0.11.1'],self.remote)
        self.assertNotEqual(remote.returncode,0)
        self.assertIn('one new annotated release tag',result.stdout+result.stderr)


    def test_active_publication_lock_refuses_without_transport(self):
        import fcntl
        private = self.repo / '.git/ha-ops-publication'
        private.mkdir(mode=0o700)
        with (private / 'lock').open('w') as lock:
            (private / 'lock').chmod(0o600)
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            result = self.script(['./publish-release', 'branch'])
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(self.hook_log.exists())
            self.assertFalse((private / 'checkpoint.json').exists())


    def test_runtime_bytes_attributes_and_direct_push_context_invalidate(self):
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        env = dict(self.env, HA_OPS_PUBLISH_CONTEXT=str(self.repo.resolve()))
        command = ['python3', 'release-proof.py', head]
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1)
        wrapper = self.bin / 'python3'
        wrapper.write_text(wrapper.read_text() + '# Same-version executable replacement\n')
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 2)
        attributes = self.repo / '.git/info/attributes'
        attributes.write_text('ha-ops/app/static/ha-ops.js -whitespace\n')
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 3)
        self.assertEqual(run(command, self.repo, env=self.env).returncode, 0)
        self.assertEqual(run(command, self.repo, env=self.env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 5)


    def test_unsafe_private_cache_and_lock_reject_before_execution(self):
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        env = dict(self.env, HA_OPS_PUBLISH_CONTEXT=str(self.repo.resolve()), PROOF_EXIT='7')
        command = ['python3', 'release-proof.py', head]
        self.assertEqual(run(command, self.repo, env=dict(env, PROOF_EXIT='0')).returncode, 0)
        private = self.repo / '.git/ha-ops-release-proof'
        for path in (private, private / 'ha-ops-pytest-cache'):
            with self.subTest(path=path.name):
                path.chmod(0o755)
                try:
                    rejected = run(command, self.repo, env=env)
                    self.assertNotEqual(rejected.returncode, 0)
                    self.assertEqual(len(self.counter.read_text().splitlines()), 1)
                finally:
                    path.chmod(0o700)
        lock = private / 'lock'
        lock.unlink()
        lock.mkdir()
        rejected = run(command, self.repo, env=env)
        self.assertNotEqual(rejected.returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1)
        lock.rmdir()
        recovered = run(command, self.repo, env=env)
        self.assertIn('Reusing successful', recovered.stdout)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1)

    def test_inherited_git_execution_controls_never_reuse_or_mint_proof(self):
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        env = dict(self.env, HA_OPS_PUBLISH_CONTEXT=str(self.repo.resolve()))
        command = ['python3', 'release-proof.py', head]
        receipt = self.repo / '.git/ha-ops-release-proof/success.json'
        for key, value in (('GIT_DEFAULT_HASH', 'sha256'), ('GIT_TEMPLATE_DIR', str(self.bin)),
                           ('GIT_TEST_DEFAULT_INITIAL_BRANCH_NAME', 'other')):
            with self.subTest(key=key):
                self.assertEqual(run(command, self.repo, env=env).returncode, 0)
                self.assertTrue(receipt.exists())
                result = run(command, self.repo, env=dict(env, **{key: value}))
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertNotIn('Reusing successful', result.stdout)
                self.assertFalse(receipt.exists())

    def test_sourceless_installed_bytecode_change_requires_new_suite(self):
        import py_compile
        runtime = str(self.runtime / 'bin/python3')
        site = Path(run([runtime, '-c', 'import sysconfig; print(sysconfig.get_path("purelib"))'],
                        self.repo, env=self.env).stdout.strip())
        distribution = site / 'sourceless_probe-1.0.dist-info'
        distribution.mkdir()
        (distribution / 'METADATA').write_text('Metadata-Version: 2.1\nName: sourceless-probe\nVersion: 1.0\n')
        (distribution / 'RECORD').write_text('sourceless_probe.pyc,,\nsourceless_probe-1.0.dist-info/METADATA,,\nsourceless_probe-1.0.dist-info/RECORD,,\n')
        source = self.bin / 'probe-source.py'
        bytecode = site / 'sourceless_probe.pyc'
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        env = dict(self.env, HA_OPS_PUBLISH_CONTEXT=str(self.repo.resolve()))
        command = ['python3', 'release-proof.py', head]
        for value, count in (('before', 1), ('after!', 2)):
            source.write_text('VALUE = ' + repr(value) + '\n')
            py_compile.compile(str(source), cfile=str(bytecode), doraise=True)
            imported = run([runtime, '-c', 'import sourceless_probe; print(sourceless_probe.VALUE)'],
                           self.repo, env=self.env)
            self.assertEqual(imported.stdout.strip(), value)
            self.assertEqual(run(command, self.repo, env=env).returncode, 0)
            self.assertEqual(len(self.counter.read_text().splitlines()), count)
            self.assertIn('Reusing successful', run(command, self.repo, env=env).stdout)
            self.assertEqual(len(self.counter.read_text().splitlines()), count)


    def test_receipt_misses_failure_and_during_suite_mutation(self):
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        env = dict(self.env, HA_OPS_PUBLISH_CONTEXT=str(self.repo.resolve()))
        command = ['python3', 'release-proof.py', head]
        receipt = self.repo / '.git/ha-ops-release-proof/success.json'
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertTrue(receipt.exists())
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1)
        receipt.write_text('{corrupt')
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 2)
        observable = self.repo / 'ha-ops/.pytest_cache/observable.txt'
        observable.parent.mkdir()
        observable.write_text('readiness' + '-rejected marker')
        self.assertEqual(run(command, self.repo, env=dict(env, PROOF_EXIT='7')).returncode, 7)
        self.assertFalse(receipt.exists())
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 4)
        observable.write_text('changed input')
        mutation_copy = self.bin / 'mutation-copy'
        self.assertEqual(run(command, self.repo, env=dict(env, PROOF_MUTATE=str(mutation_copy))).returncode, 0)
        self.assertFalse(receipt.exists())
        self.assertEqual(run(command, self.repo, env=env).returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 6)


class PublicationStatusTests(unittest.TestCase):
    def test_interrupted_wait_preserves_bounded_linked_status(self):
        import json
        from unittest.mock import patch
        spec = importlib.util.spec_from_file_location('release_publication', ROOT / 'release-publication.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        with tempfile.TemporaryDirectory() as directory:
            publication = module.Publication.__new__(module.Publication)
            publication.private = Path(directory)
            publication.path = publication.private / 'checkpoint.json'
            publication.poll = 1
            publication.state = {'ref':'refs/heads/main','sha':'a'*40}
            linked = {'status':'pending','runs':[{'workflow':'expected','status':'queued','url':'https://github.com/example/repo/actions/runs/1'}]}
            def interrupted(*args, **kwargs):
                (publication.private / 'ci-status.json').write_text(json.dumps(linked))
                raise subprocess.TimeoutExpired('CI wait', 1)
            with patch.object(publication, 'same_version_guard'), patch.object(publication, 'remaining', return_value=1), patch.object(publication, 'command', side_effect=interrupted):
                with self.assertRaises(subprocess.TimeoutExpired):
                    publication.wait()
            saved = json.loads(publication.path.read_text())
            self.assertEqual(saved['ci'], linked)
            self.assertEqual(saved['status'],'waiting')


if __name__ == "__main__":
    unittest.main()


class RateAwareCITests(unittest.TestCase):
    def scenario(self, *, mode='normal', headers=None, timeout=120, green_after=0):
        import io,json
        from unittest.mock import patch
        from urllib.error import HTTPError
        spec=importlib.util.spec_from_file_location('rate_ci',ROOT/'release-ci.py');ci=importlib.util.module_from_spec(spec);spec.loader.exec_module(ci)
        clock={'now':0};sleeps=[];requests=[];errors=[]
        sha='a'*40;ref='refs/heads/main';wall=1800000000
        def run():
            complete=clock['now']>=green_after
            return dict(id=12,run_number=4,run_attempt=2 if mode in ('midpage','anchor') and clock['now']>=5 else 1,
                path=ci.NATIVE,event='push',head_sha=sha,head_branch='main',display_title='HA Ops CI | '+ref,
                status='completed' if complete else 'in_progress',conclusion='success' if complete else None,
                html_url='https://github.com/'+ci.REPO+'/actions/runs/12',repository={'full_name':ci.REPO},head_repository={'full_name':ci.REPO})
        def sleep(seconds):
            self.assertGreater(seconds,0);self.assertLessEqual(seconds,60);sleeps.append(seconds);clock['now']+=seconds
        def http(request,timeout):
            self.assertEqual(request.get_method(),'GET');url=request.full_url;requests.append((url,clock['now']))
            limited=(mode in ('primary','retry','secondary','permission','beyond','no-reset') and len(requests)==1) or mode in ('repeated','secondary-repeat')
            if limited:
                code=403;h={};body=b'permission denied'
                if mode in ('primary','beyond','no-reset'):h={'x-ratelimit-remaining':'0'};body=b'rate limit exceeded'
                if mode in ('primary','beyond'):h['x-ratelimit-reset']=str(wall+(60 if mode=='beyond' else 5))
                if mode in ('retry','repeated'):code=429;h={'retry-after':'1' if mode=='repeated' else '2'}
                if mode in ('secondary','secondary-repeat'):body=b'secondary rate limit exceeded'
                stream=io.BytesIO(body);errors.append(stream);raise HTTPError(url,code,'controlled',h,stream)
            row=run();h=dict(headers or {})
            if mode=='midpage' and len(requests)==1:
                rows=[row]+[dict(row,id=100+n,path='unrelated.yml') for n in range(99)]
                value={'workflow_runs':rows};h={'x-ratelimit-remaining':'0','x-ratelimit-reset':str(wall+5)}
            elif '/jobs?' in url:
                jobs=[dict(id=n,run_id=12,run_attempt=row['run_attempt'],head_sha=sha,head_branch='main',name=name,status=row['status'],conclusion=row['conclusion']) for n,name in enumerate(('topology','wrapper-contract'),1)]
                value={'total_count':2,'jobs':jobs}
                if mode=='anchor' and clock['now']<5:h={'x-ratelimit-remaining':'0','x-ratelimit-reset':str(wall+5)}
            elif '/actions/runs?' in url:value={'workflow_runs':[row]}
            else:
                value=row
                if mode=='last-green':h={'x-ratelimit-remaining':'0','x-ratelimit-reset':str(wall+999),'retry-after':'999'}
            if mode.startswith('successful-retry') and len(requests)==1:
                h={'retry-after':'5'}
                if mode.endswith('positive'):h.update({'x-ratelimit-remaining':'5','x-ratelimit-reset':str(wall+300)})
            class Response:
                headers=h
                def __enter__(self):return self
                def __exit__(self,*args):pass
                def read(self,limit):return json.dumps(value).encode()
            return Response()
        outcome=None
        with patch.object(ci,'source_profile',return_value={'name':'combined-v1','digest':'d'*64,'workflows':[ci.NATIVE]}),patch.object(ci,'urlopen',side_effect=http),patch.object(ci.time,'monotonic',side_effect=lambda:clock['now']),patch.object(ci.time,'time',side_effect=lambda:wall+clock['now']),patch.object(ci.time,'sleep',side_effect=sleep):
            try:outcome=ci.wait_for_ci(ref,sha,timeout,poll=2)
            except Exception as error:outcome=error
        self.assertIsNone(ci._GET_POLICY.get())
        self.assertTrue(all(error.closed for error in errors))
        self.assertTrue(all('/rate_limit' not in url for url,at in requests))
        return outcome,sleeps,requests,clock

    def test_normal_low_budget_endpoint_hint_and_malformed_headers(self):
        result,sleeps,requests,clock=self.scenario(green_after=2)
        self.assertEqual(result['status'],'green');self.assertEqual(sleeps,[2])
        result,sleeps,requests,clock=self.scenario(green_after=60,headers={'x-ratelimit-remaining':'4','x-ratelimit-reset':'1800000060'})
        self.assertEqual(result['status'],'green');self.assertEqual(sleeps,[60]);self.assertEqual(len(requests),6)
        result,sleeps,requests,clock=self.scenario(green_after=7,headers={'x-poll-interval':'7'})
        self.assertEqual(sleeps,[7])
        for malformed in ('NaN','inf','-1','1e300','not-a-number'):
            with self.subTest(header=malformed):
                result,sleeps,requests,clock=self.scenario(green_after=2,headers={'x-poll-interval':malformed,'x-ratelimit-remaining':malformed,'x-ratelimit-reset':malformed,'retry-after':malformed})
                self.assertEqual(result['status'],'green');self.assertEqual(sleeps,[2])

    def test_successful_exhaustion_restarts_whole_paginated_observation(self):
        result,sleeps,requests,clock=self.scenario(mode='midpage')
        self.assertEqual(result['status'],'green');self.assertEqual(result['runs'][0]['attempt'],2)
        self.assertEqual(sleeps,[5]);self.assertEqual(len(requests),4)
        self.assertTrue(all('page=2' not in url for url,at in requests))
        self.assertGreaterEqual(requests[1][1],5)
        result,sleeps,requests,clock=self.scenario(mode='anchor')
        self.assertEqual(result['status'],'green');self.assertEqual(result['runs'][0]['attempt'],2)
        self.assertEqual(sleeps,[5]);self.assertEqual(len(requests),5)
        self.assertIn('/actions/runs?',requests[2][0]);self.assertEqual(requests[2][1],5)

    def test_recognized_get_limits_pause_but_permissions_and_unusable_reset_do_not(self):
        for mode,delay in (('primary',5),('retry',2),('secondary',60)):
            with self.subTest(mode=mode):
                result,sleeps,requests,clock=self.scenario(mode=mode)
                self.assertEqual(result['status'],'green');self.assertEqual(sum(sleeps),delay)
        from urllib.error import HTTPError
        result,sleeps,requests,clock=self.scenario(mode='permission')
        self.assertIsInstance(result,HTTPError);self.assertEqual(len(requests),1);self.assertEqual(sleeps,[])
        result,sleeps,requests,clock=self.scenario(mode='no-reset')
        self.assertIsInstance(result,ValueError);self.assertEqual(len(requests),1);self.assertEqual(sleeps,[])

    def test_original_deadline_limits_retries_and_green_last_response_never_waits(self):
        result,sleeps,requests,clock=self.scenario(mode='beyond',timeout=20)
        self.assertIsInstance(result,TimeoutError);self.assertEqual(len(requests),1);self.assertEqual(sleeps,[])
        result,sleeps,requests,clock=self.scenario(mode='repeated',timeout=2.5)
        self.assertIsInstance(result,TimeoutError);self.assertEqual(sum(sleeps),2);self.assertEqual(len(requests),3)
        result,sleeps,requests,clock=self.scenario(mode='secondary-repeat',timeout=1000)
        self.assertIsInstance(result,ValueError);self.assertEqual(sum(sleeps),420);self.assertEqual(len(requests),4)
        result,sleeps,requests,clock=self.scenario(mode='last-green',timeout=2)
        self.assertEqual(result['status'],'green');self.assertEqual(sleeps,[])

    def test_successful_retry_after_gates_next_get_with_positive_or_absent_quota(self):
        for mode in ('successful-retry-positive','successful-retry-absent'):
            with self.subTest(mode=mode):
                result,sleeps,requests,clock=self.scenario(mode=mode)
                self.assertEqual(result['status'],'green');self.assertEqual(sleeps,[5])
                self.assertEqual(len(requests),4);self.assertEqual(requests[1][1],5)
                self.assertIn('/actions/runs?',requests[1][0])
                result,sleeps,requests,clock=self.scenario(mode=mode,timeout=4)
                self.assertIsInstance(result,TimeoutError);self.assertEqual(sleeps,[]);self.assertEqual(len(requests),1)
