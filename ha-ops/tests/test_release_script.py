import importlib.util
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
CI_SPEC = importlib.util.spec_from_file_location("release_ci", ROOT / "release-ci.py")
CI = importlib.util.module_from_spec(CI_SPEC)
CI_SPEC.loader.exec_module(CI)


def run(args, cwd, **kwargs):
    return subprocess.run(args, cwd=cwd, text=True, capture_output=True, **kwargs)


class ReleaseScriptTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name)
        (self.repo / "ha-ops").mkdir()
        (self.repo / "ha-ops/config.yaml").write_text('version: "0.11.0"\n')
        (self.repo / "ha-ops/CHANGELOG.md").write_text("# Changelog\n\n## 0.11.0\n\n- Previous release.\n")
        for name in ("release", "publish-release", "release-policy.py", "release-ci.py", "release-proof.py"):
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
        (self.bin / "git").write_text(
            '#!/bin/sh\n'
            'if [ "$1" = ls-remote ]; then\n'
            '  case "$*" in *--heads*) printf "%s\\trefs/heads/main\\n" "$REMOTE_HEAD";; esac\n'
            '  exit 0\n'
            'fi\n'
            'if [ "$1" = push ]; then printf "%s\\n" "$*" >> "$PUSH_LOG"; exit 0; fi\n'
            f'exec "{shutil.which("git")}" "$@"\n'
        )
        (self.bin / "python3").write_text(
            '#!/bin/sh\n'
            'if [ "$1" = release-ci.py ]; then\n'
            '  [ "$CI_GREEN" = yes ] || { echo "CI not verified" >&2; exit 1; }\n'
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
        return run(args, self.repo, env=env, **kwargs)

    def tearDown(self):
        self.tmp.cleanup()

    def test_help_describes_classification_and_no_publish_option(self):
        result = run(["./release", "--help"], self.repo)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("--kind major|minor|patch [version]", result.stdout)
        self.assertIn("N leaves release files staged", result.stdout)
        self.assertIn("./publish-release", result.stdout)

    def test_each_release_kind_computes_one_expected_increment(self):
        for kind, expected in (("major", "1.0.0"), ("minor", "0.12.0"), ("patch", "0.11.1")):
            with self.subTest(kind=kind):
                result = run([sys.executable, "release-policy.py", "next", "0.11.0", kind], self.repo)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(result.stdout.strip(), expected)

    def test_major_release_from_zero_series_prepares_one_dot_zero(self):
        result = self.script(
            ["./release", "--kind", "major", "1.0.0"],
            input="Break old API\n- Replace the old API.\n.\nN\n",
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('version: "1.0.0"', (self.repo / "ha-ops/config.yaml").read_text())
        self.assertIn("## 1.0.0", (self.repo / "ha-ops/CHANGELOG.md").read_text())
        self.assertIn("ha-ops/config.yaml", run(["git", "diff", "--cached", "--name-only"], self.repo).stdout)
        self.assertEqual(run(["git", "tag", "-l", "1.0.0"], self.repo).stdout, "")
        self.assertEqual(run(["git", "rev-list", "--count", "HEAD"], self.repo).stdout.strip(), "1")

    def test_empty_changelog_restores_release_files_before_confirmation(self):
        result = self.script(["./release", "--kind", "patch"], input="Internal maintenance\n.\n")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("changelog needs a nonempty line", result.stderr)
        self.assertEqual((self.repo / "ha-ops/config.yaml").read_text(), 'version: "0.11.0"\n')
        self.assertEqual(run(["git", "status", "--porcelain"], self.repo).stdout, "")

    def test_failure_after_config_edit_restores_files_and_index(self):
        malformed = "# Changelog without a version section\n"
        (self.repo / "ha-ops/CHANGELOG.md").write_text(malformed)
        self.assertEqual(run(["git", "add", "ha-ops/CHANGELOG.md"], self.repo).returncode, 0)
        self.assertEqual(run(["git", "commit", "-m", "Malformed test fixture"], self.repo).returncode, 0)

        result = self.script(
            ["./release", "--kind", "patch"],
            input="Internal maintenance\n- Tighten release checks.\n.\n",
        )

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("changelog has no version section", result.stderr)
        self.assertEqual((self.repo / "ha-ops/config.yaml").read_text(), 'version: "0.11.0"\n')
        self.assertEqual((self.repo / "ha-ops/CHANGELOG.md").read_text(), malformed)
        self.assertEqual(run(["git", "status", "--porcelain"], self.repo).stdout, "")

    def test_explicit_version_must_match_kind(self):
        result = self.script(["./release", "--kind", "patch", "0.12.0"])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("patch release from 0.11.0 must be 0.11.1", result.stderr)

    def test_metadata_preparation_requires_green_published_implementation(self):
        self.env["CI_GREEN"] = "no"
        blocked = self.script(["./release", "--kind", "patch"])
        self.assertNotEqual(blocked.returncode, 0)
        self.assertIn("CI not verified", blocked.stderr)
        self.assertEqual(run(["git", "status", "--porcelain"], self.repo).stdout, "")

    def test_metadata_commit_skips_reserved_tags_and_preserves_other_staged_files(self):
        reserved = run(["git", "tag", "-a", "0.11.1", "-m", "Reserved"], self.repo)
        self.assertEqual(reserved.returncode, 0, reserved.stderr)
        (self.repo / "unrelated").write_text("Unrelated staged content.\n")
        run(["git", "add", "unrelated"], self.repo)

        result = self.script(["./release", "--kind", "patch", "0.11.2"],
                             input="Fix publication order\n- Gate the tag on CI.\n.\ny\n")
        self.assertEqual(result.returncode, 0, result.stderr)
        committed = run(["git", "diff", "--name-only", "HEAD^", "HEAD"], self.repo)
        self.assertEqual(set(committed.stdout.splitlines()), {"ha-ops/config.yaml", "ha-ops/CHANGELOG.md"})
        self.assertEqual(run(["git", "diff", "--cached", "--name-only"], self.repo).stdout, "unrelated\n")
        self.assertEqual(run(["git", "tag", "--list", "0.11.2"], self.repo).stdout, "")
        self.assertFalse(self.push_log.exists())

    def test_publisher_separates_refs_and_waits_for_green_metadata(self):
        original = run(["git", "rev-parse", "HEAD"], self.repo).stdout.strip()
        result = self.script(["./release", "--kind", "patch"],
                             input="Fix publication order\n- Gate the tag on CI.\n.\ny\n")
        self.assertEqual(result.returncode, 0, result.stderr)

        branch = self.script(["./publish-release", "branch"], remote_head=original)
        self.assertEqual(branch.returncode, 0, branch.stderr)
        branch_ref = "push --no-follow-tags origin refs/heads/main:refs/heads/main"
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
            branch_ref, "push --no-follow-tags origin refs/tags/0.11.1:refs/tags/0.11.1",
        ])
        self.assertEqual(run(["git", "cat-file", "-t", "0.11.1"], self.repo).stdout, "tag\n")

    def test_publisher_requires_active_hook(self):
        run(["git", "config", "--unset", "core.hooksPath"], self.repo)
        result = self.script(["./publish-release", "branch"])
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("activate the repository pre-push hook", result.stderr)
        self.assertFalse(self.push_log.exists())


class ReleaseCITests(unittest.TestCase):
    def test_requires_both_workflows_on_the_exact_pushed_ref(self):
        sha = "a" * 40
        runs = [
            {"event": "push", "head_branch": "main", "head_sha": sha, "path": path,
             "status": "completed", "conclusion": "success", "html_url": "https://example.invalid"}
            for path in sorted(CI.EXPECTED_WORKFLOWS)
        ]
        CI.require_green("main", sha, runs)
        for changed in ({"head_branch": "0.11.1"}, {"head_sha": "b" * 40}, {"event": "pull_request"}):
            with self.subTest(changed=changed), self.assertRaisesRegex(ValueError, "missing run"):
                CI.require_green("main", sha, [runs[0], dict(runs[1], **changed)])
        with self.assertRaisesRegex(ValueError, "completed/failure"):
            CI.require_green("main", sha, [runs[0], dict(runs[1], conclusion="failure")])
        with self.assertRaisesRegex(ValueError, "queued/None"):
            CI.require_green("main", sha, [runs[0], dict(runs[1], status="queued", conclusion=None)])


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
            f'exec "{actual_git}" "$@"\n'
        )
        (self.bin / 'python3').write_text(
            '#!/bin/sh\n'
            'case "$1" in *release-ci.py) [ "$CI_GREEN" = yes ]; exit $?;; esac\n'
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
        receive.write_text(f'#!/bin/sh\n[ ! -e "{self.reject}" ]\n')
        receive.chmod(0o755)

    script = ReleaseScriptTests.script
    tearDown = ReleaseScriptTests.tearDown

    def test_publisher_reuses_real_failed_transport_retry_and_matching_tag(self):
        self.reject.touch()
        rejected = self.script(['./publish-release', 'branch'])
        self.assertNotEqual(rejected.returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1, rejected.stderr)
        self.reject.unlink()
        retry = self.script(['./publish-release', 'branch'])
        self.assertEqual(retry.returncode, 0, retry.stderr)
        self.assertIn('Reusing successful', retry.stdout)
        self.assertEqual(len(self.counter.read_text().splitlines()), 1)
        prepared = self.script(['./release', '--kind', 'patch'],
                               input='Release proof fixture\n- Exercise local evidence.\n.\ny\n')
        self.assertEqual(prepared.returncode, 0, prepared.stderr)
        metadata = self.script(['./publish-release', 'branch'])
        self.assertEqual(metadata.returncode, 0, metadata.stderr)
        self.assertEqual(len(self.counter.read_text().splitlines()), 2)
        self.env['CI_GREEN'] = 'no'
        red = self.script(['./publish-release', 'tag'])
        self.assertNotEqual(red.returncode, 0)
        self.assertEqual(len(self.counter.read_text().splitlines()), 2)
        self.env['CI_GREEN'] = 'yes'
        tag = self.script(['./publish-release', 'tag'])
        self.assertEqual(tag.returncode, 0, tag.stderr)
        self.assertIn('Reusing successful', tag.stdout)
        self.assertEqual(len(self.counter.read_text().splitlines()), 2)
        self.assertEqual(len(self.hook_log.read_text().splitlines()), 4)
        head = run(['git', 'rev-parse', 'HEAD'], self.repo).stdout.strip()
        remote = run(['git', 'rev-parse', 'refs/tags/0.11.1^{}'], self.remote).stdout.strip()
        self.assertEqual(remote, head)
        expected = '-m pytest -n auto -o cache_dir=' + str(self.repo.resolve() / '.git/ha-ops-release-proof/ha-ops-pytest-cache') + ' ha-ops/tests'
        self.assertEqual(self.counter.read_text().splitlines(), [expected, expected])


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


if __name__ == "__main__":
    unittest.main()
