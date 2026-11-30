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
            '  if [ -n "${HOOK_MUTATE:-}" ]; then echo changed >> "$HOOK_MUTATE"; fi\n'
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

    def invoke_hook(self, stdin, green_sha="", **overrides):
        env = os.environ.copy()
        env["PATH"] = str(self.fake_bin) + os.pathsep + env["PATH"]
        env["PYTHON_COMMAND_LOG"] = str(self.python_command_log)
        env["CI_COMMAND_LOG"] = str(self.root / "ci.log")
        env["GREEN_SHA"] = green_sha
        env.update(overrides)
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
            f"-m pytest -n auto -o cache_dir={self.repo.resolve()}/.git/ha-ops-release-proof/ha-ops-pytest-cache ha-ops/tests\n",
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

    def test_raw_annotated_source_requires_current_named_object(self):
        head=self.release_commit('minor','0.2.0')
        run(['git','push','origin','main'],cwd=self.repo)
        named=self.tag_push_stdin('0.2.0')
        tag=self.rev_parse('0.2.0')
        raw=named.replace('refs/tags/0.2.0 ',tag+' ',1)
        self.assertEqual(self.invoke_hook(raw,green_sha=head).returncode,0)
        run(['git','tag','-fa','0.2.0','-m','Changed annotation'],cwd=self.repo)
        rejected=self.invoke_hook(raw,green_sha=head)
        self.assertNotEqual(rejected.returncode,0)
        self.assertIn('one new annotated release tag',rejected.stderr)

    def test_managed_candidate_refuses_hidden_flags_and_after_suite_changes(self):
        self.write_file('ha-ops/app.py',"print('candidate')\n")
        head=self.commit('Managed candidate')
        run(['git','update-index','--assume-unchanged','ha-ops/app.py'],cwd=self.repo)
        self.write_file('ha-ops/app.py',"print('hidden')\n")
        hidden=self.invoke_hook(self.branch_push_stdin(head),HA_OPS_PUBLISH_CONTEXT=str(self.repo))
        self.assertNotEqual(hidden.returncode,0)
        self.assertIn('hidden index flags',hidden.stderr)
        self.assertFalse(self.python_command_log.exists())
        run(['git','update-index','--no-assume-unchanged','ha-ops/app.py'],cwd=self.repo)
        self.write_file('ha-ops/app.py',"print('candidate')\n")
        changed=self.invoke_hook(self.branch_push_stdin(head),HA_OPS_PUBLISH_CONTEXT=str(self.repo),HOOK_MUTATE=str(self.repo/'ha-ops/app.py'))
        self.assertNotEqual(changed.returncode,0)
        self.assertIn('tracked changes',changed.stderr)
        self.assertEqual(len(self.python_command_log.read_text().splitlines()),1)


    def test_rejects_lightweight_release_tag(self):
        head = self.release_commit("minor", "0.2.0")
        run(["git", "push", "origin", "main"], cwd=self.repo)
        result = self.invoke_hook(self.tag_push_stdin("0.2.0", lightweight=True), green_sha=head)

        self.assertNotEqual(result.returncode, 0)
        self.assertIn("must be annotated", result.stderr)


class ReleaseProofManifestTests(unittest.TestCase):
    def setUp(self):
        import importlib.util
        spec = importlib.util.spec_from_file_location('release_proof', ROOT / 'release-proof.py')
        self.proof = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.proof)
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()

    def test_nested_git_and_pytest_cache_are_actual_readiness_inputs(self):
        import importlib.util
        from unittest.mock import patch
        spec = importlib.util.spec_from_file_location('readiness', ROOT / 'ha-ops/tests/test_release_readiness.py')
        readiness = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(readiness)
        baseline = self.proof.manifest(self.root)
        for directory in ('.git', '.pytest_cache'):
            path = self.root / 'ha-ops' / directory / 'observable.txt'
            path.parent.mkdir(parents=True)
            path.write_text('fixture' + '-marker\n')
            with patch.object(readiness, 'ROOT', self.root / 'ha-ops'):
                self.assertIn(path, list(readiness.repo_text_files()))
            self.assertNotEqual(baseline, self.proof.manifest(self.root))

    def test_ordinary_esbuild_link_binds_target_and_parent_replacements(self):
        import shutil
        target = self.root / 'node_modules/esbuild/bin/esbuild'
        target.parent.mkdir(parents=True)
        target.write_bytes(b'original')
        link = self.root / 'node_modules/.bin/esbuild'
        link.parent.mkdir()
        link.symlink_to('../esbuild/bin/esbuild')
        first = self.proof.manifest(self.root)
        target.write_bytes(b'changed')
        self.assertNotEqual(first, self.proof.manifest(self.root))
        target.write_bytes(b'original')
        first = self.proof.manifest(self.root)
        target.chmod(0o755)
        self.assertNotEqual(first, self.proof.manifest(self.root))
        first = self.proof.manifest(self.root)
        replacement = target.with_name('replacement')
        replacement.write_bytes(target.read_bytes())
        replacement.chmod(0o755)
        replacement.replace(target)
        self.assertNotEqual(first, self.proof.manifest(self.root))
        first = self.proof.manifest(self.root)
        moved = target.parent.with_name('old')
        target.parent.rename(moved)
        target.parent.mkdir()
        shutil.copy2(moved / target.name, target)
        shutil.rmtree(moved)
        self.assertNotEqual(first, self.proof.manifest(self.root))

    def test_unsupported_links_and_special_files_fail_closed(self):
        link = self.root / 'link'
        for destination in ('missing', 'link', '/etc/hosts', '.'):
            with self.subTest(destination=destination):
                link.symlink_to(destination)
                with self.assertRaises((self.proof.Ineligible, OSError, RuntimeError)):
                    self.proof.manifest(self.root)
                link.unlink()
        os.mkfifo(self.root / 'fifo')
        with self.assertRaises(self.proof.Ineligible):
            self.proof.manifest(self.root)

    def test_selection_loading_and_git_overrides_decline_reuse(self):
        from unittest.mock import patch
        for key in ('PYTEST_ADDOPTS', 'PYTEST_PLUGINS', 'PYTHONPATH', 'NODE_OPTIONS',
                    'HA_OPS_FRONTEND_SOURCE', 'HA_OPS_BACKUP_RUNNER_SOURCE', 'GIT_CONFIG_COUNT',
                    'GIT_DEFAULT_HASH', 'GIT_TEMPLATE_DIR', 'GIT_SSH_COMMAND'):
            with self.subTest(key=key), patch.dict(os.environ, {key: 'unsupported'}, clear=True):
                with self.assertRaises(self.proof.Ineligible):
                    self.proof.environment()


    def test_aba_mutation_changes_witness_and_corrupt_receipts_miss(self):
        path = self.root / 'source.py'
        path.write_text('original')
        before = self.proof.manifest(self.root)
        path.write_text('changed')
        path.write_text('original')
        after = self.proof.manifest(self.root)
        self.assertEqual(before[0], after[0])
        self.assertNotEqual(before[1], after[1])
        receipt = self.root / 'receipt'
        receipt.write_text('{"schema": 1, "digest": "ok"}')
        receipt.chmod(0o600)
        self.assertTrue(self.proof.receipt_matches(receipt, 'ok'))
        receipt.chmod(0o644)
        self.assertFalse(self.proof.receipt_matches(receipt, 'ok'))
        receipt.unlink()
        receipt.symlink_to(path)
        self.assertFalse(self.proof.receipt_matches(receipt, 'ok'))


if __name__ == "__main__":
    unittest.main()
