import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import yaml


ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = ROOT.parent
CHANGELOG_PATH = ROOT / "CHANGELOG.md"
CONFIG_PATH = ROOT / "config.yaml"
TEXT_SUFFIXES = {
    ".css",
    ".html",
    ".js",
    ".json",
    ".md",
    ".py",
    ".sh",
    ".txt",
    ".yaml",
    ".yml",
}


def repo_text_files():
    for path in ROOT.rglob("*"):
        if not path.is_file():
            continue
        if path.suffix not in TEXT_SUFFIXES:
            continue
        if "__pycache__" in path.parts or ".codex-audit" in path.parts:
            continue
        yield path


def changelog_section(text, version):
    marker = f"## {version}"
    start = text.find(marker)
    if start < 0:
        return None
    next_start = text.find("\n## ", start + len(marker))
    if next_start < 0:
        return text[start:]
    return text[start:next_start]


def native_workflow():
    return yaml.safe_load((REPO_ROOT / '.github/workflows/native-topology.yml').read_text())


def run_native_workflow(ref, *, fetch_status=0, metadata_status=1):
    step = next(step for step in native_workflow()['jobs']['topology']['steps']
                if step.get('name') == 'Native workflow and release safeguards')
    with tempfile.TemporaryDirectory(prefix='ha-ops-ci-shell-') as directory:
        root = Path(directory)
        events = root / 'events.jsonl'
        stub = f'#!{sys.executable}\n' + '''import json, os, sys
from pathlib import Path
command = [Path(sys.argv[0]).name, *sys.argv[1:]]
with open(os.environ['HA_OPS_CI_EVENTS'], 'a') as output:
    output.write(json.dumps(command) + '\\n')
if command[0] == 'git':
    sys.exit(int(os.environ['HA_OPS_FETCH_STATUS']))
if '--without-tag' in command:
    sys.exit(int(os.environ['HA_OPS_METADATA_STATUS']))
'''
        for name in ('git', 'python3'):
            executable = root / name
            executable.write_text(stub)
            executable.chmod(0o755)
        env = dict(os.environ, GITHUB_REF=ref, HA_OPS_CI_EVENTS=str(events),
                   HA_OPS_FETCH_STATUS=str(fetch_status), HA_OPS_METADATA_STATUS=str(metadata_status),
                   PATH=str(root) + os.pathsep + os.environ.get('PATH', os.defpath))
        # GitHub's default Linux run shell propagates errors with Bash -e.
        result = subprocess.run(['bash', '--noprofile', '--norc', '-e', '-c', step['run']],
                                cwd=root, env=env, capture_output=True, text=True, timeout=5)
        return result, [json.loads(line) for line in events.read_text().splitlines()] if events.exists() else []


class ReleaseReadinessTests(unittest.TestCase):
    def test_tag_workflow_restores_exact_ref_before_unchanged_release_policy(self):
        steps = native_workflow()['jobs']['topology']['steps']
        checkout, = (step for step in steps if step.get('uses', '').startswith('actions/checkout@'))
        self.assertEqual(checkout, {'uses': 'actions/checkout@v4', 'with': {'fetch-depth': 0}})
        for ref in ('refs/tags/1.2.3', "refs/tags/release;$(false)'quoted"):
            with self.subTest(ref=ref):
                subprocess.run(['git', 'check-ref-format', ref], check=True, capture_output=True)
                result, commands = run_native_workflow(ref)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertEqual(commands, [
                    ['git', 'fetch', '--force', '--no-tags', 'origin', ref + ':' + ref],
                    ['python3', 'release-policy.py', 'check', 'HEAD^', 'HEAD', '--metadata-only'],
                    ['python3', '-m', 'pytest', '-q', 'ha-ops/tests/test_release_readiness.py'],
                ])

    def test_tag_workflow_failed_fetch_stops_policy_and_tests(self):
        ref = 'refs/tags/1.2.3'
        result, commands = run_native_workflow(ref, fetch_status=17)
        self.assertEqual(result.returncode, 17, result.stderr)
        self.assertEqual(commands, [
            ['git', 'fetch', '--force', '--no-tags', 'origin', ref + ':' + ref],
        ])

    def test_branch_and_pull_request_workflows_do_not_fetch_tag_refs(self):
        for ref in ('refs/heads/main', 'refs/pull/42/merge'):
            for metadata_status in (0, 1):
                with self.subTest(ref=ref, metadata_status=metadata_status):
                    result, commands = run_native_workflow(ref, metadata_status=metadata_status)
                    self.assertEqual(result.returncode, 0, result.stderr)
                    self.assertEqual(commands, [
                        ['python3', 'release-policy.py', 'check', 'HEAD^', 'HEAD', '--metadata-only', '--without-tag'],
                        ['python3', 'dev/release_fixture_checks.py', '--full-product'] if metadata_status == 0 else
                        ['python3', '-m', 'pytest', '-q', 'ha-ops/tests/test_release_readiness.py'],
                    ])

    def test_config_version_has_matching_changelog_entry(self):
        config = CONFIG_PATH.read_text()
        match = re.search(r'^version:\s*"([^"]+)"', config, re.MULTILINE)
        self.assertIsNotNone(match)

        changelog = CHANGELOG_PATH.read_text()
        section = changelog_section(changelog, match.group(1))
        self.assertIsNotNone(section)
        self.assertRegex(section, r"\n- .+")

    def test_displayed_terminology_uses_apps(self):
        legacy_term = re.compile(r"\badd-" + r"ons?\b", re.IGNORECASE)
        paths = [REPO_ROOT / "AGENTS.md", REPO_ROOT / "README.md", REPO_ROOT / "repository.yaml", *repo_text_files()]
        matches = []

        for path in paths:
            text = path.read_text(encoding="utf-8", errors="ignore")
            if legacy_term.search(text):
                matches.append(str(path.relative_to(REPO_ROOT)))

        self.assertEqual(matches, [])
        self.assertIn('name: HA Ops Apps', (REPO_ROOT / "repository.yaml").read_text(encoding="utf-8"))

    def test_repo_text_files_do_not_contain_local_fixture_markers(self):
        private_tmp = "/" + "private" + "/" + "tmp"
        live_artifacts = "ha-ops-live-" + "artifacts"
        run_id = re.compile(r"20\d{6}-\d{6}(?:-[A-Za-z0-9_.-]+)?")
        failures = []

        for path in repo_text_files():
            relative = path.relative_to(ROOT)
            text = path.read_text(encoding="utf-8", errors="ignore")
            for marker in (private_tmp, live_artifacts):
                if marker in text:
                    failures.append(f"{relative}: contains local fixture marker")
            if run_id.search(text):
                failures.append(f"{relative}: contains audit-loop run identifier")

        self.assertEqual([], failures)

    def test_duplicate_running_log_changelog_note_stays_in_its_release(self):
        changelog = CHANGELOG_PATH.read_text()
        documented_section = changelog_section(changelog, "0.8.54")
        self.assertIsNotNone(documented_section)
        duplicate_running_log_note = (
            "Avoid duplicate running log context lines"
        )
        self.assertIn(duplicate_running_log_note, documented_section)

        old_section = changelog_section(changelog, "0.8.53")
        self.assertIsNotNone(old_section)
        self.assertNotIn(duplicate_running_log_note, old_section)

    def test_agents_require_visual_ui_bugs_to_use_playwright_evidence(self):
        agents = (REPO_ROOT / "AGENTS.md").read_text(encoding="utf-8")

        self.assertIn("run the affected flow with Playwright", agents)
        self.assertIn("screenshot or DOM evidence", agents)
        self.assertIn("do not treat green non-visual unit tests as sufficient", agents)


if __name__ == "__main__":
    unittest.main()
