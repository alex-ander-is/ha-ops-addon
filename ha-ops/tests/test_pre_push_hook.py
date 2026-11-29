import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
HOOK = ROOT / ".githooks" / "pre-push"
ZERO_SHA = "0" * 40


def run(command, cwd, **kwargs):
    return subprocess.run(command, cwd=cwd, text=True, capture_output=True, check=True, **kwargs)


class PrePushHookTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.repo = self.root / "repo"
        self.remote = self.root / "remote.git"
        self.fake_bin = self.root / "bin"
        self.fake_bin.mkdir()
        python = self.fake_bin / "python3"
        python.write_text(
            '#!/bin/sh\n'
            'case "$1" in */release-ci.py)\n'
            '  printf "%s %s\\n" "$2" "$3" >> "$CI_COMMAND_LOG"\n'
            '  if [ "$3" != "$GREEN_SHA" ]; then echo "CI is not green" >&2; exit 1; fi\n'
            '  exit 0;;\n'
            'esac\n'
            'if [ "$1" = "-m" ]; then\n'
            '  printf "%s\\n" "$*" >> "$PYTHON_COMMAND_LOG"\n'
            '  exit 0\n'
            'fi\n'
            f'exec "{sys.executable}" "$@"\n'
        )
        python.chmod(0o755)
        self.python_command_log = self.root / "python-command.log"

        run(["git", "init", "--bare", str(self.remote)], cwd=self.root)
        run(["git", "init", "-b", "main", str(self.repo)], cwd=self.root)
        run(["git", "config", "user.email", "test@example.com"], cwd=self.repo)
        run(["git", "config", "user.name", "Test User"], cwd=self.repo)
        run(["git", "remote", "add", "origin", str(self.remote)], cwd=self.repo)
        self.write_file("ha-ops/config.yaml", 'version: "0.1.1"\n')
        self.write_file("ha-ops/CHANGELOG.md", "# Changelog\n\n## 0.1.1\n\n- Initial.\n")
        self.write_file("ha-ops/app.py", "print('hello')\n")
        run(["git", "add", "."], cwd=self.repo)
        run(["git", "commit", "-m", "Initial"], cwd=self.repo)
        run(["git", "tag", "-a", "0.1.1", "-m", "HA Ops 0.1.1"], cwd=self.repo)
        self.base = self.rev_parse("HEAD")
        run(["git", "push", "origin", "main"], cwd=self.repo)

    def tearDown(self):
        self.tmp.cleanup()

    def write_file(self, relative_path, text):
        path = self.repo / relative_path
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)

    def rev_parse(self, ref):
        return run(["git", "rev-parse", ref], cwd=self.repo).stdout.strip()

    def commit(self, message):
        run(["git", "add", "."], cwd=self.repo)
        run(["git", "commit", "-m", message], cwd=self.repo)
        return self.rev_parse("HEAD")

    def release_commit(self, kind, version, note="Change"):
        self.write_file("ha-ops/config.yaml", f'version: "{version}"\n')
        self.write_file(
            "ha-ops/CHANGELOG.md",
            f"# Changelog\n\n## {version}\n\n- {note}.\n\n## 0.1.1\n\n- Initial.\n",
        )
        return self.commit(f"{note}\n\nRelease-Type: {kind}\nRelease-Impact: {note} impacts users")

    def invoke_hook(self, stdin, green_sha=""):
        env = os.environ.copy()
        env["PATH"] = str(self.fake_bin) + os.pathsep + env["PATH"]
        env["PYTHON_COMMAND_LOG"] = str(self.python_command_log)
        env["CI_COMMAND_LOG"] = str(self.root / "ci.log")
        env["GREEN_SHA"] = green_sha
        return subprocess.run(
            [str(HOOK), "origin", str(self.remote)],
            cwd=self.repo,
            input=stdin,
            text=True,
            capture_output=True,
            env=env,
        )

    def branch_push_stdin(self, head):
        return f"refs/heads/main {head} refs/heads/main {self.base}\n"

    def test_allows_implementation_push_without_version_bump(self):
        self.write_file("ha-ops/app.py", "print('changed')\n")
        head = self.commit("Change app")

        result = self.invoke_hook(self.branch_push_stdin(head))

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertFalse((self.root / "ci.log").exists())

    def test_allows_hook_only_push_without_release_bump(self):
        self.write_file(".githooks/pre-push", "#!/bin/sh\nexit 0\n")
        head = self.commit("Change hook")

        result = self.invoke_hook(self.branch_push_stdin(head))

        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Running HA Ops tests before push", result.stdout)
        self.assertIn("Running parallel test group", result.stdout)
        self.assertEqual(
            self.python_command_log.read_text(),
            "-m pytest -n auto ha-ops/tests\n",
        )

    def test_rejects_push_when_remote_main_moved(self):
        self.write_file("ha-ops/app.py", "print('remote change')\n")
        remote_head = self.commit("Remote update")
        run(["git", "push", "origin", "main"], cwd=self.repo)
        self.write_file("ha-ops/config.yaml", 'version: "0.2.0"\n')
        self.write_file("ha-ops/CHANGELOG.md", "# Changelog\n\n## 0.2.0\n\n- Change.\n\n## 10\n\n- Initial.\n")
        head = self.commit("Release from stale remote")
        run(["git", "tag", "0.2.0"], cwd=self.repo)

        result = self.invoke_hook(self.branch_push_stdin(head))

        self.assertNotEqual(result.returncode, 0)
        self.assertIn(f"remote main moved from {self.base} to {remote_head}", result.stderr)

    def test_metadata_push_requires_green_remote_parent_before_tag_exists(self):
        head = self.release_commit("minor", "0.2.0")
        pending = self.invoke_hook(self.branch_push_stdin(head))
        self.assertNotEqual(pending.returncode, 0)
        self.assertIn("CI is not green", pending.stderr)
        green = self.invoke_hook(self.branch_push_stdin(head), green_sha=self.base)
        self.assertEqual(green.returncode, 0, green.stderr)
        self.assertIn("Verified minor release", green.stdout)
        self.assertEqual(run(["git", "tag", "--list", "0.2.0"], cwd=self.repo).stdout, "")

    def test_rejects_combined_main_and_tag_push(self):
        head = self.release_commit("minor", "0.2.0")
        stdin = self.branch_push_stdin(head) + self.tag_push_stdin("0.2.0")
        result = self.invoke_hook(stdin)

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("publish the tag separately", result.stderr)

    def test_rejects_invalid_classification(self):
        head = self.release_commit("patch", "0.2.0")
        result = self.invoke_hook(self.branch_push_stdin(head), green_sha=self.base)

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("patch release from 0.1.1 must be 0.1.2", result.stderr)

    def test_rejects_version_commit_with_app_change(self):
        self.write_file("ha-ops/app.py", "print('changed')\n")
        head = self.release_commit("minor", "0.2.0")
        result = self.invoke_hook(self.branch_push_stdin(head), green_sha=self.base)

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("must change only config.yaml and CHANGELOG.md", result.stderr)

    def test_rejects_version_commit_with_other_config_changes(self):
        self.release_commit("minor", "0.2.0")
        self.write_file("ha-ops/config.yaml", 'version: "0.2.0"\nname: "Unreviewed"\n')
        run(["git", "add", "."], cwd=self.repo)
        run(["git", "commit", "--amend", "--no-edit"], cwd=self.repo)
        result = self.invoke_hook(self.branch_push_stdin(self.rev_parse("HEAD")), green_sha=self.base)

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("may change only the version line", result.stderr)

    def tag_push_stdin(self, version, lightweight=False):
        command = ["git", "tag", version] if lightweight else ["git", "tag", "-am", "Release", version]
        run(command, cwd=self.repo)
        return f"refs/tags/{version} {self.rev_parse(version)} refs/tags/{version} {ZERO_SHA}\n"

    def test_tag_requires_annotation_published_target_and_green_metadata(self):
        head = self.release_commit("major", "1.0.0", note="Break old API")
        stdin = self.tag_push_stdin("1.0.0")
        unpublished = self.invoke_hook(stdin, green_sha=head)
        self.assertNotEqual(unpublished.returncode, 0)
        self.assertIn("target the published main commit", unpublished.stderr)

        run(["git", "push", "origin", "main"], cwd=self.repo)
        pending = self.invoke_hook(stdin, green_sha=self.base)
        self.assertNotEqual(pending.returncode, 0)
        self.assertIn("CI is not green", pending.stderr)
        accepted = self.invoke_hook(stdin, green_sha=head)
        self.assertEqual(accepted.returncode, 0, accepted.stderr)

    def test_rejects_lightweight_release_tag(self):
        head = self.release_commit("minor", "0.2.0")
        run(["git", "push", "origin", "main"], cwd=self.repo)
        result = self.invoke_hook(self.tag_push_stdin("0.2.0", lightweight=True), green_sha=head)

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("must be annotated", result.stderr)


if __name__ == "__main__":
    unittest.main()
