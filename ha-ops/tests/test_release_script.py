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
        for name in ("release", "publish-release", "release-policy.py", "release-ci.py"):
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


if __name__ == "__main__":
    unittest.main()
