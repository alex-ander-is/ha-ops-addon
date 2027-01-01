import ast
import pytest
import importlib.util
import io
import json
import subprocess
import sys
import tempfile
import threading
import time
import unicodedata
import unittest
import uuid
from unittest import mock
from datetime import datetime, timedelta, timezone
from email.message import Message
from pathlib import Path
from types import MethodType, ModuleType
from urllib.parse import parse_qs, urlencode, urlparse


ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = ROOT.parent
SERVER_PATH = ROOT / "app" / "server.py"
I18N_PATH = ROOT / "app" / "i18n.py"
I18N_GUARD_PATHS = [
    ROOT / "app" / "app_context.py",
    ROOT / "app" / "jobs.py",
    ROOT / "app" / "state.py",
    ROOT / "app" / "web.py",
]
I18N_APP_PATHS = sorted((ROOT / "app").glob("*.py"))


def load_server():
    sys.modules.pop("server", None)
    spec = importlib.util.spec_from_file_location("server", SERVER_PATH)
    server = importlib.util.module_from_spec(spec)
    sys.modules["server"] = server
    spec.loader.exec_module(server)
    # Test-only context injection; production exports have been removed.
    class CurrentContextModule(ModuleType):
        path_names={"DATA_DIR":"data_dir","WORK_DIR":"work_dir","STATE_PATH":"state_path",
            "OPTIONS_PATH":"options_path","RELEASES_DIR":"releases_dir","CONFIG_DIR":"config_dir",
            "ADDON_CONFIGS_DIR":"addon_configs_dir","ADDON_CONFIG_PATH":"addon_config_path",
            "GENERATED_DEPLOY_KEY_PATH":"generated_deploy_key_path","GENERATED_DEPLOY_KEY_PUB_PATH":"generated_deploy_key_pub_path"}
        def __getattr__(self,name):
            ctx=self._CTX
            if name in self.path_names:return getattr(ctx,self.path_names[name])
            if name=='RUN_LOCK':return ctx.run_lock
            if hasattr(ctx,name):return getattr(ctx,name)
            if hasattr(server.app_context.state_store,name):return getattr(server.app_context.state_store,name)
            raise AttributeError(name)
        def __setattr__(self,name,value):
            ctx=self.__dict__.get('_CTX')
            if ctx is not None and name in self.path_names:setattr(ctx,self.path_names[name],Path(value));return
            if ctx is not None and name=='RUN_LOCK':ctx.run_lock=value;return
            if ctx is not None and name not in {'_CTX','Handler'} and hasattr(ctx,name):setattr(ctx,name,value);return
            super().__setattr__(name,value)
    server.__class__=CurrentContextModule
    return server


def load_i18n():
    sys.modules.pop("i18n", None)
    spec = importlib.util.spec_from_file_location("i18n", I18N_PATH)
    module = importlib.util.module_from_spec(spec)
    sys.modules["i18n"] = module
    spec.loader.exec_module(module)
    return module


def load_dev_harness():
    server = load_server()
    sys.modules.pop("dev_harness", None)
    spec = importlib.util.spec_from_file_location("dev_harness", ROOT / "app" / "dev_harness.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules["dev_harness"] = module
    spec.loader.exec_module(module)
    return server, module


def business_state(value):
    observational={'action_events','action_events_evicted','action_event_sequence','action_display_epoch','state_revision'}
    return {key:item for key,item in value.items() if key not in observational}


class ServerTests(unittest.TestCase):


    def client_state(self, server):
        return server.web._snapshot_payload(server._CTX)["state"]


    def select_all_save_preview_files(self, server):
        state = server.read_state()
        server.write_state({"save_preview_selected_paths": list(state.get("last_save_preview_paths") or [])})

    def select_all_apply_preview_files(self, server):
        state = server.read_state()
        server.write_state({"apply_preview_selected_paths": list(state.get("last_preview_paths") or [])})

    def assertEnglishTranslationText(self, text, context):
        offenders = []
        for index, char in enumerate(text):
            if ord(char) <= 0x7F or not unicodedata.category(char).startswith("L"):
                continue
            codepoint = f"U+{ord(char):04X}"
            name = unicodedata.name(char, "UNKNOWN")
            start = max(0, index - 24)
            end = min(len(text), index + 25)
            snippet = text[start:end].replace("\n", "\\n")
            offenders.append(f"{context}: {codepoint} {name} in {snippet!r}")
        if offenders:
            self.fail("Non-English alphabet text found:\n" + "\n".join(offenders))

    def test_english_translation_library_has_no_non_english_alphabet_text(self):
        i18n = load_i18n()
        self.assertEnglishTranslationText("ASCII punctuation, quotes, arrows ->, and Emoji 😀 stay allowed.", "guard sample")
        for key, value in i18n.EN_TEXT.items():
            self.assertEnglishTranslationText(value, key)

    def test_literal_translation_keys_exist_in_english_catalog(self):
        i18n = load_i18n()
        offenders = []
        for path in I18N_APP_PATHS:
            source = path.read_text()
            tree = ast.parse(source, filename=str(path))
            for node in ast.walk(tree):
                if not isinstance(node, ast.Call) or not node.args:
                    continue
                func = node.func
                is_lookup = isinstance(func, ast.Name) and func.id == "_"
                is_i18n_lookup = (
                    isinstance(func, ast.Attribute)
                    and func.attr in {"t", "error"}
                    and isinstance(func.value, ast.Name)
                    and func.value.id == "i18n"
                )
                if not (is_lookup or is_i18n_lookup):
                    continue
                key_arg = node.args[0]
                if (
                    isinstance(key_arg, ast.Constant)
                    and isinstance(key_arg.value, str)
                    and key_arg.value not in i18n.EN_TEXT
                ):
                    offenders.append(f"{path.name}:{node.lineno}: {key_arg.value}")
        if offenders:
            self.fail("Translation lookup keys missing from English catalog:\n" + "\n".join(offenders))

    def test_user_facing_message_literals_use_translation_catalog(self):
        def is_catalog_or_exception_message(node):
            if isinstance(node, ast.Constant) and node.value == "":
                return True
            if isinstance(node, ast.Constant) and isinstance(node.value, str):
                return False
            if isinstance(node, ast.JoinedStr):
                return False
            if isinstance(node, ast.Call):
                if isinstance(node.func, ast.Name) and node.func.id in {"_", "str"}:
                    return True
                if (
                    isinstance(node.func, ast.Attribute)
                    and node.func.attr == "t"
                    and isinstance(node.func.value, ast.Name)
                    and node.func.value.id == "i18n"
                ):
                    return True
            if isinstance(node, ast.IfExp):
                return is_catalog_or_exception_message(node.body) and is_catalog_or_exception_message(node.orelse)
            return True

        def add_offender(path, source, node, label, offenders):
            segment = ast.get_source_segment(source, node) or type(node).__name__
            offenders.append(f"{path.name}:{node.lineno}: {label} uses {segment}")

        offenders = []
        for path in I18N_GUARD_PATHS:
            source = path.read_text()
            tree = ast.parse(source, filename=str(path))
            for node in ast.walk(tree):
                if isinstance(node, ast.Dict):
                    for key, value in zip(node.keys, node.values):
                        if (
                            isinstance(key, ast.Constant)
                            and key.value == "last_message"
                            and not is_catalog_or_exception_message(value)
                        ):
                            add_offender(path, source, value, "last_message", offenders)
                        if isinstance(key, ast.Constant) and key.value == "last_details":
                            if isinstance(value, ast.List):
                                for item in value.elts:
                                    if not is_catalog_or_exception_message(item):
                                        add_offender(path, source, item, "last_details list item", offenders)
                            elif not is_catalog_or_exception_message(value):
                                add_offender(path, source, value, "last_details", offenders)
                if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "send_json":
                    for arg in node.args[:1]:
                        if not isinstance(arg, ast.Dict):
                            continue
                        for key, value in zip(arg.keys, arg.values):
                            if (
                                isinstance(key, ast.Constant)
                                and key.value == "message"
                                and not is_catalog_or_exception_message(value)
                            ):
                                add_offender(path, source, value, "JSON message", offenders)
                if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                    if (
                        node.func.attr == "append"
                        and isinstance(node.func.value, ast.Name)
                        and node.func.value.id == "details"
                        and node.args
                        and not is_catalog_or_exception_message(node.args[0])
                    ):
                        add_offender(path, source, node.args[0], "details.append", offenders)
                    if node.func.attr == "add_detail" and node.args:
                        message_arg = node.args[-1]
                        if not is_catalog_or_exception_message(message_arg):
                            add_offender(path, source, message_arg, "add_detail", offenders)
        if offenders:
            self.fail("User-facing messages bypass the translation catalog:\n" + "\n".join(offenders))

    def test_generated_frontend_bundle_has_narrow_whitespace_check_exception(self):
        bundle_attr = subprocess.run(
            ["git", "check-attr", "whitespace", "--", "ha-ops/app/static/ha-ops.js"],
            cwd=REPO_ROOT,
            check=True,
            text=True,
            capture_output=True,
        ).stdout.strip()
        source_attr = subprocess.run(
            ["git", "check-attr", "whitespace", "--", "ha-ops/frontend/src/ha-ops.js"],
            cwd=REPO_ROOT,
            check=True,
            text=True,
            capture_output=True,
        ).stdout.strip()

        self.assertEqual(bundle_attr, "ha-ops/app/static/ha-ops.js: whitespace: unset")
        self.assertEqual(source_attr, "ha-ops/frontend/src/ha-ops.js: whitespace: unspecified")


    def test_f013_deleted_devices_confirm_failure_uses_catalog_message(self):
        server = load_server()
        i18n = server.app_context.job_logic.i18n
        key = "error.deleted_devices_cleanup_not_pending"
        original = i18n.EN_TEXT[key]
        i18n.EN_TEXT[key] = "CATALOG: no deleted_devices confirmation pending."
        try:
            with tempfile.TemporaryDirectory() as tmp:
                self.configure_paths(server, Path(tmp))
                server.write_state({"deleted_devices_pending_confirmation": False})
                self.assertFalse(server.run_deleted_devices_confirm_job())
                state = server.read_state()
                self.assertIn("CATALOG: no deleted_devices confirmation pending.", state["last_message"])
                self.assertIn("CATALOG: no deleted_devices confirmation pending.", state["last_details"][-1])
                self.assertNotIn("No deleted_devices cleanup is pending confirmation.", state["last_details"])
        finally:
            i18n.EN_TEXT[key] = original


    def test_f017_deleted_devices_preconditions_render_from_translation_catalog(self):
        server = load_server()
        i18n = server.app_context.job_logic.i18n
        replacements = {
            "error.deleted_devices_cleanup_not_pending": "CATALOG: no cleanup pending.",
            "error.deleted_devices_pending_before_check": "CATALOG: pending before deleted_devices check.",
            "error.deleted_devices_pending_before_retained": "CATALOG: pending before retained check.",
            "error.deleted_devices_rollback_missing": "CATALOG: rollback missing.",
        }
        originals = {key: i18n.EN_TEXT[key] for key in replacements}

        class JobContext:
            def __init__(self, state):
                self.run_lock = threading.Lock()
                self.state = dict(state)
                self.updates = []

            def utc_now(self):
                return "2026-06-15T12:00:00+00:00"

            def load_options(self):
                return {}

            def read_state(self):
                return dict(self.state)

            def write_state(self, updates):
                self.updates.append(updates)
                self.state.update(updates)

            def log(self, message):
                pass

        cases = [
            (
                "deleted_devices check blocked",
                server.app_context.job_logic.run_deleted_devices_preview_job,
                {"deleted_devices_pending_confirmation": True},
                "CATALOG: pending before deleted_devices check.",
                "Confirm or revert the pending deleted_devices cleanup before checking again.",
            ),
            (
                "retained devices check blocked",
                server.app_context.job_logic.run_retained_devices_preview_job,
                {"deleted_devices_pending_confirmation": True},
                "CATALOG: pending before retained check.",
                "Confirm or revert the pending deleted_devices cleanup before checking retained devices.",
            ),
            (
                "revert not pending",
                server.app_context.job_logic.run_deleted_devices_revert_job,
                {"deleted_devices_pending_confirmation": False},
                "CATALOG: no cleanup pending.",
                "No deleted_devices cleanup is pending confirmation.",
            ),
            (
                "revert rollback missing",
                server.app_context.job_logic.run_deleted_devices_revert_job,
                {"deleted_devices_pending_confirmation": True},
                "CATALOG: rollback missing.",
                "Deleted devices rollback snapshot is missing.",
            ),
        ]

        try:
            i18n.EN_TEXT.update(replacements)
            for label, action, state, expected, forbidden in cases:
                with self.subTest(label=label):
                    ctx = JobContext(state)
                    self.assertFalse(action(ctx))
                    self.assertIn(expected, ctx.updates[-1]["last_message"])
                    self.assertIn(expected, ctx.updates[-1]["last_details"][-1])
                    self.assertNotIn(forbidden, ctx.updates[-1]["last_details"])
        finally:
            i18n.EN_TEXT.update(originals)


    def test_f013_retained_devices_preview_summary_uses_catalog(self):
        server = load_server()
        i18n = server.app_context.registry_cleanup.i18n
        key = "preview.retained_description"
        original = i18n.EN_TEXT[key]
        i18n.EN_TEXT[key] = "CATALOG: retained preview description."
        try:
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                storage = root / ".storage"
                storage.mkdir()
                (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": []}}))
                preview = server.app_context.registry_cleanup.build_stale_mqtt_discovery_preview(root, retained_topics=[])
                self.assertIn("CATALOG: retained preview description.", preview["summary"])
        finally:
            i18n.EN_TEXT[key] = original

    def test_header_shows_version_next_to_title_without_footer_version(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))

            page = server.web.render_page(server.context())
            snapshot = server.web._snapshot_payload(server.context())
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertEqual(snapshot["backend_version"], server.addon_version())
            self.assertIn('data-testid="version-badge"', source)
            self.assertIn('data-testid="status-badge"', source)
            self.assertNotIn(server.addon_version(), page)
            self.assertNotIn("<footer>HA Ops", page)

    def test_page_bootstraps_client_version_and_modal_text(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.ADDON_CONFIG_PATH = root / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "1.2.3"\n')

            page = server.web.render_page(server.context())
            snapshot = server.web._snapshot_payload(server.context())
            self.assertEqual(snapshot["backend_version"], "1.2.3")
            self.assertNotIn("__HA_OPS_BOOT_VERSION__", page)
            self.assertIn("Reload HA Ops", json.dumps(snapshot["text"]))
            self.assertIn("New HA Ops Version Available", json.dumps(snapshot["text"]))


    def test_render_page_uses_external_reactive_module_without_inline_transport(self):
        server = load_server()
        page = server.web.render_page(server.context())
        self.assertIn('<ha-ops-app data-testid="ha-ops-app">', page)
        self.assertIn('<script type="module" src="assets/ha-ops.js"></script>', page)
        self.assertNotIn("function applyFragments", page)
        self.assertNotIn("data-ws-fragment", page)

    def test_log_scroll_sticks_to_bottom_unless_user_scrolls_up(self):
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn('sessionStorage.getItem("haOpsLogScrollState")', script)
        self.assertIn("log.scrollHeight - log.scrollTop - log.clientHeight <= 4", script)
        self.assertIn("saved?.sticky === false", script)
        self.assertIn("log.scrollTop = log.scrollHeight", script)

    def test_log_wraps_long_lines(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []

            stylesheet = (ROOT / "app" / "static" / "ha-ops.css").read_text()

        self.assertIn(".details-card ha-ops-log", stylesheet)
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn("white-space: pre-wrap", script)

    def configure_paths(self, server, root):
        data=root/'data';config=root/'homeassistant';addons=root/'addon_configs';home=root/'home'
        for path in (data,config,addons,home,data/'work',data/'auth/ssh'):path.mkdir(parents=True,exist_ok=True)
        native=server.app_context.NativeWorkflow(data/'native',root)
        server._CTX=server.app_context.AppContext(data_dir=data,config_dir=config,addon_configs_dir=addons,
            addon_config_path=ROOT/'config.yaml',native_workflow=native,startup_ssh_path=home/'.ssh',startup_mount_inventory=lambda:[])
        server.Handler=server.web.create_handler(server._CTX)
        server.log=lambda message:None

    def post_json(self, server, path, body=b""):
        return self.post_json_context(server.web, server.context(), path, body=body)

    def post_json_context(self, web_module, context, path, body=b""):
        # Exercise the public versioned command envelope. The older tests pass
        # form-encoded payloads to this helper; keep their scenario data while
        # sending it through the current JSON boundary.
        route = urlparse(path).path.rsplit("/", 1)[-1]
        if not route.startswith("__dev_harness__") and "__dev_harness__" not in path:
            values = parse_qs(body.decode()) if body else {}
            payload = {key: entries if len(entries) > 1 else entries[0] for key, entries in values.items()}
            body = json.dumps({
                "command_id": str(uuid.uuid4()),
                "command": route.replace("-", "_"),
                "generation": context.read_state().get("operation_generation", 0),
                "payload": payload,
            }).encode()
        handler = web_module.create_handler(context)
        request = handler.__new__(handler)
        request.path = path
        request.rfile = io.BytesIO(body)
        request.wfile = io.BytesIO()
        request.headers = Message()
        request.headers["Accept"] = "application/json"
        request.headers["X-Requested-With"] = "fetch"
        if "__dev_harness__" not in path:
            request.headers["Content-Type"] = "application/json"
        if body:
            request.headers["Content-Length"] = str(len(body))
        request.responses = []
        request.response_headers = []
        request.send_response = MethodType(lambda self, status: self.responses.append(status), request)
        request.send_header = MethodType(lambda self, key, value: self.response_headers.append((key, value)), request)
        request.end_headers = MethodType(lambda self: None, request)
        request.send_error = MethodType(lambda self, status, *args, **kwargs: self.responses.append(status), request)
        request.do_POST()
        return request

    def preview_identity_body(self, server, direction, values):
        payload = dict(values)
        payload["preview_identity"] = json.dumps(server.web.preview_identity_for_state(server.read_state(), direction))
        return urlencode(payload).encode()

    def get_json_context(self, web_module, context, path):
        handler = web_module.create_handler(context)
        request = handler.__new__(handler)
        request.path = path
        request.rfile = io.BytesIO()
        request.wfile = io.BytesIO()
        request.headers = Message()
        request.responses = []
        request.response_headers = []
        request.send_response = MethodType(lambda self, status: self.responses.append(status), request)
        request.send_header = MethodType(lambda self, key, value: self.response_headers.append((key, value)), request)
        request.end_headers = MethodType(lambda self: None, request)
        request.send_error = MethodType(lambda self, status, *args, **kwargs: self.responses.append(status), request)
        request.do_GET()
        return request

    def wait_until(self, predicate, timeout=3):
        deadline = time.time() + timeout
        while time.time() < deadline:
            if predicate():
                return True
            time.sleep(0.01)
        return bool(predicate())

    def git(self, args, cwd):
        return subprocess.run(["git"] + args, cwd=cwd, check=True, text=True, capture_output=True)

    def git_commit_all(self, repo, message):
        self.git(["add", "-A"], repo)
        self.git(
            [
                "-c",
                "user.name=Test",
                "-c",
                "user.email=test@example.com",
                "commit",
                "-m",
                message,
            ],
            repo,
        )

    def write_device_registry_file(self, path, devices=None, deleted_devices=None):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(
            json.dumps(
                {
                    "version": 1,
                    "minor_version": 12,
                    "key": "core.device_registry",
                    "data": {
                        "devices": devices or [],
                        "deleted_devices": deleted_devices or [],
                    },
                }
            )
        )


    def push_service_branches(self, seed):
        for branch in ("ha-ops/ha-live", "ha-ops/base"):
            exists = subprocess.run(
                ["git", "show-ref", "--verify", "--quiet", f"refs/heads/{branch}"],
                cwd=seed,
                text=True,
                capture_output=True,
            )
            if exists.returncode != 0:
                self.git(["branch", branch], seed)
        self.git(["push", "origin", "ha-ops/ha-live", "ha-ops/base"], seed)

    def seed_remote(self, root, file_text="base\n"):
        remote = root / "remote.git"
        seed = root / "seed"
        self.git(["init", "--bare", str(remote)], root)
        self.git(["init", str(seed)], root)
        self.git(["checkout", "-b", "main"], seed)
        path = seed / "homeassistant" / "configuration.yaml"
        path.parent.mkdir(parents=True)
        path.write_text(file_text)
        self.git_commit_all(seed, "base")
        self.git(["remote", "add", "origin", str(remote)], seed)
        self.git(["push", "-u", "origin", "main"], seed)
        self.push_service_branches(seed)
        return remote

    def remote_file(self, remote, path):
        result = subprocess.run(
            ["git", "--git-dir", str(remote), "show", f"main:{path}"],
            check=True,
            text=True,
            capture_output=True,
        )
        return result.stdout

    def prepare_empty_save_preview(self, server, root):
        self.configure_paths(server, root)
        remote = root / "remote.git"
        subprocess.run(["git", "init", "--bare", str(remote)], check=True, capture_output=True)
        (server.CONFIG_DIR / "configuration.yaml").write_text("homeassistant:\n")
        server.OPTIONS_PATH.write_text(
            json.dumps(
                {
                    "repo_url": str(remote),
                    "repo_branch": "main",
                    "repo_path": "ha-config",
                    "apply_path": "homeassistant",
                    "restart_after_apply": False,
                }
            )
        )
        server.get_installed_addons = lambda: []
        self.assertTrue(server.run_save_preview_job(), server.read_state()["last_message"])
        self.select_all_save_preview_files(server)
        return remote

    def remote_main_subject(self, remote):
        result = subprocess.run(
            ["git", "--git-dir", str(remote), "log", "-1", "--format=%s", "main"],
            check=True,
            text=True,
            capture_output=True,
        )
        return result.stdout.strip()

    def write_heap_yaml_set(self, root, label):
        root.mkdir(parents=True, exist_ok=True)
        normalized = label.lower().replace(" ", "_")
        (root / "configuration.yaml").write_text(f"{normalized}:\n")
        (root / "automations.yaml").write_text(f"- id: {normalized}_auto\n  alias: {label} Auto\n")
        (root / "scripts.yaml").write_text(f"{normalized}_script:\n  sequence: []\n")
        (root / "scenes.yaml").write_text(f"- id: {normalized}_scene\n  name: {label} Scene\n  entities: {{}}\n")


    def remote_parents(self, remote, ref):
        result = subprocess.run(
            ["git", "--git-dir", str(remote), "rev-list", "--parents", "-n", "1", ref],
            check=True,
            text=True,
            capture_output=True,
        )
        return result.stdout.strip().split()[1:]

    def remote_rev(self, remote, ref):
        result = subprocess.run(
            ["git", "--git-dir", str(remote), "rev-parse", ref],
            check=True,
            text=True,
            capture_output=True,
        )
        return result.stdout.strip()

    def repo_status(self, repo):
        return self.git(["status", "--porcelain"], repo).stdout.strip()

    def merge_head_exists(self, repo):
        path = self.git(["rev-parse", "--git-path", "MERGE_HEAD"], repo).stdout.strip()
        return (repo / path).exists()


    def make_rebase_conflict(self, server, root):
        remote = self.seed_remote(root)
        repo = server.DATA_DIR / "ha-config"
        self.git(["clone", str(remote), str(repo)], root)
        self.git(["checkout", "main"], repo)

        local_path = repo / "homeassistant" / "configuration.yaml"
        local_path.write_text("ha\n")
        self.git_commit_all(repo, "ha")

        updater = root / "updater"
        self.git(["clone", str(remote), str(updater)], root)
        self.git(["checkout", "main"], updater)
        updater_path = updater / "homeassistant" / "configuration.yaml"
        updater_path.write_text("git\n")
        self.git_commit_all(updater, "git")
        self.git(["push", "origin", "main"], updater)

        server.OPTIONS_PATH.write_text(
            json.dumps({"repo_url": str(remote), "repo_branch": "main", "repo_path": "ha-config"})
        )
        with self.assertRaises(RuntimeError):
            server.git_pull_rebase(repo, server.git_env(server.load_options()), "main")
        self.assertEqual(server.git_conflict_paths(repo), ["homeassistant/configuration.yaml"])
        return remote

    def test_state_write_replaces_temp_file(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)

            server.write_state({"last_status": "success", "last_message": "ok"})

            self.assertEqual(server.read_state()["last_status"], "success")
            self.assertEqual(server.read_state()["last_message"], "ok")
            self.assertFalse((server.STATE_PATH.parent / f".{server.STATE_PATH.name}.tmp").exists())

    def test_core_check_accepts_current_supervisor_success_payload(self):
        server = load_server()

        server.app_context.supervisor.do_core_check(lambda method, path: {"result": "ok", "data": {}})

        with self.assertRaisesRegex(RuntimeError, "config check failed"):
            server.app_context.supervisor.do_core_check(lambda method, path: {"result": "error", "data": {}})


    def test_render_page_formats_state_times_in_home_assistant_timezone(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            (server.CONFIG_DIR / ".storage").mkdir()
            (server.CONFIG_DIR / ".storage" / "core.config").write_text(
                json.dumps({"data": {"time_zone": "Europe/Prague"}})
            )
            server.get_installed_addons = lambda: []
            server.write_state(
                {
                    "last_run_at": "2026-05-14T19:52:16+00:00",
                    "last_diff_generated_at": "2026-05-14T19:52:16+00:00",
                    "last_save_diff_generated_at": "2026-05-14T19:52:16+00:00",
                }
            )

            snapshot = server.web._snapshot_payload(server.context())
            display = snapshot["view"]["display_times"]
            self.assertEqual(display["last_run_at"], "2026-05-14T21:52:16+02:00")
            self.assertEqual(display["last_diff_generated_at"], "2026-05-14T21:52:16+02:00")
            self.assertEqual(snapshot["state"]["last_run_at"], "2026-05-14T19:52:16+00:00")


    def test_reactive_pending_deleted_devices_contract_clears_diff_and_recomputes_disabled_controls(self):
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()

        self.assertIn("function normalizePendingDeletedDevicesState(state)", script)
        self.assertIn('state.deleted_devices_pending_diff = "";', script)
        self.assertIn("this.state = normalizePendingDeletedDevicesState(structuredClone(frame.state));", script)
        self.assertIn("this.state = normalizePendingDeletedDevicesState({ ...this.state, ...(frame.patch || {}) });", script)
        self.assertIn('deletedEntriesLabel(this.state, "deleted_devices_pending")', script)
        self.assertIn("class HaOpsPendingRawDiff", script)
        self.assertIn('fetch("pending-deleted-devices-diff-get")', script)
        self.assertIn("renderDeletedDevicesTree(pendingTree, true)", script)
        self.assertNotIn("highlightedDiffLines(pendingDiff)", script)
        self.assertNotIn("<ul><li>${removedText}</li></ul>", script)
        self.assertIn("const pending = Boolean(this.state.deleted_devices_pending_confirmation);", script)
        self.assertIn("const controlsBlocked = blocked || pending || this.directMode || this.encryptionBusy;", script)
        for command in ("disk_usage", "docker_build_cache_prune"):
            self.assertIn(f'this.actionButton("{command}"', script)


    def test_reactive_cleanup_preview_source_uses_text_catalog(self):
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        for key in (
            "TEXT.confirmDeletedDevicesDelete",
            "TEXT.confirmRetainedDevicesDelete",
            "TEXT.removeDeletedEntries",
            "TEXT.revertDeletedDevices",
            "TEXT.confirmChanges",
            "TEXT.deleteRetainedDevices",
            "TEXT.retainedPreviewNotice",
            "TEXT.retainedDeleteNotice",
            "TEXT.pendingDeletedDevicesTitle",
            "TEXT.pendingDeletedDevicesMessage",
            "TEXT.pendingDeletedDevicesRemoved",
            "TEXT.deletedDevicesPendingNotice",
            "TEXT.pendingDiffUnavailable",
            "TEXT.conflictDiffTitle",
            "TEXT.statusDone",
            "TEXT.noDeletedDevices",
            "TEXT.noRetainedDevices",
            "TEXT.deletedDevicesAndEntitiesLabel",
            "TEXT.deletedEntitiesLabel",
            "TEXT.deletedDevicesLabel",
            "TEXT.entitiesToRemoveLabel",
            "TEXT.deletedDeviceGroupEntryCount",
            "TEXT.deletedDeviceGroupActiveCount",
        ):
            self.assertIn(key, script)
        self.assertNotIn("Stop Home Assistant Core and remove {entries}?", script)
        self.assertNotIn("Clear selected MQTT retained discovery topics only? This does not delete files or registry/database records.", script)
        self.assertNotIn("No retained devices candidates found.", script)

    def test_reactive_diff_highlighter_pairs_changed_line_substrings(self):
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn("function changedRanges(oldText, newText)", script)
        self.assertIn("renderChangedText(line.slice(1), changedRange)", script)
        self.assertIn('class="diff-changed"', script)
        self.assertIn("while (blockIndex < lines.length && lines[blockIndex].startsWith(\"-\")", script)
        self.assertIn("while (blockIndex < lines.length && lines[blockIndex].startsWith(\"+\")", script)
        self.assertNotIn("unsafeHTML", script)


    def test_startup_repairs_stale_running_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)

            server.write_state(
                {
                    "last_status": "running",
                    "last_message": "Building apply preview without changing live config.",
                    "last_details": ["Building apply preview without changing live config."],
                    "last_diff": "old diff",
                }
            )

            server._CTX.repair_startup_state()

            state = server.read_state()
            self.assertEqual(state["last_status"], "interrupted")
            self.assertEqual(state["last_message"], "Previous action was interrupted by HA Ops restart.")
            self.assertEqual(state["last_details"], [])
            self.assertEqual(state["last_diff"], "")

    def test_startup_reverts_interrupted_deleted_devices_cleanup(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {
                "data": {
                    "devices": [],
                    "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                }
            }
            registry_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            rollback_path = server.WORK_DIR / "deleted-devices-rollback" / "core.device_registry"
            rollback_path.parent.mkdir(parents=True)
            rollback_path.write_text(json.dumps(original))
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")
            server.write_state(
                {
                    "last_status": "running",
                    "last_action": "deleted_devices_delete",
                    "last_message": "Deleting deleted_devices.",
                    "last_deleted_devices_rows": [{"id": "deleted-1", "recovered_name": "stale recovered"}],
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(rollback_path),
                    "deleted_devices_rollback_fingerprint": "before",
                    "deleted_devices_applied_fingerprint": None,
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(json.loads(registry_path.read_text()), original)
            self.assertEqual(events, ["stop", "start"])
            self.assertEqual(state["last_status"], "interrupted")
            self.assertEqual(state["last_message"], "Interrupted deleted devices cleanup was reverted on startup.")
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertFalse(rollback_path.exists())
            self.assertEqual(state["last_deleted_devices_count"], 1)
            self.assertNotIn("recovered_name", state["last_deleted_devices_rows"][0])

    def test_startup_recovery_does_not_restore_when_core_stop_fails(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {"data": {"devices": [], "deleted_devices": [{"id": "deleted-1"}]}}
            registry_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            rollback_path = server.WORK_DIR / "deleted-devices-rollback" / "core.device_registry"
            rollback_path.parent.mkdir(parents=True)
            rollback_path.write_text(json.dumps(original))
            events = []

            def fail_stop():
                events.append("stop")
                raise RuntimeError("stop failed")

            server.core_stop = fail_stop
            server.core_start = lambda: events.append("start")
            server.write_state(
                {
                    "last_status": "running",
                    "last_action": "deleted_devices_delete",
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(rollback_path),
                    "deleted_devices_recovery_phase": "restore_required",
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(events, ["stop"])
            self.assertEqual(json.loads(registry_path.read_text())["data"]["deleted_devices"], [])
            self.assertEqual(state["deleted_devices_recovery_phase"], "manual_recovery")
            self.assertTrue(Path(state["deleted_devices_rollback_path"]).exists())


    def test_manual_recovery_http_blocks_mutations_before_job_dispatch(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as directory:
            self.configure_paths(server, Path(directory))
            server.write_state({"deleted_devices_recovery_phase": "manual_recovery",
                                "deleted_devices_rollback_path": str(Path(directory) / "rollback")})
            before = server.read_state()
            for path, expected in (("/apply", 410), ("/save", 410), ("/rollback", 410),
                                   ("/native-prepare", 409), ("/deleted-devices-confirm", 409)):
                with self.subTest(path=path):
                    response = self.post_json(server, path)
                    self.assertEqual(response.responses[-1], expected)
                    self.assertFalse(json.loads(response.wfile.getvalue().decode())["ok"])
                    self.assertEqual(server.read_state()["deleted_devices_recovery_phase"], before["deleted_devices_recovery_phase"])
                    self.assertEqual(server.read_state()["deleted_devices_rollback_path"], before["deleted_devices_rollback_path"])

    def test_startup_recovers_delete_crash_after_core_start(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {"data": {"devices": [], "deleted_devices": [{"id": "deleted-1"}]}}
            registry_path.write_text(json.dumps(original))
            server.core_stop = lambda: None

            def crash_after_start():
                raise BaseException("simulated power loss")

            server.core_start = crash_after_start
            self.assertTrue(server.run_deleted_devices_preview_job())
            with self.assertRaises(BaseException):
                server.run_deleted_devices_delete_job()
            self.assertEqual(server.read_state()["deleted_devices_recovery_phase"], "restore_required")

            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")
            server._CTX.repair_startup_state()

            self.assertEqual(events, ["stop", "start"])
            self.assertEqual(json.loads(registry_path.read_text()), original)
            self.assertEqual(server.read_state()["deleted_devices_recovery_phase"], "none")

    def test_startup_recovers_revert_crash_after_core_start(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {"data": {"devices": [], "deleted_devices": [{"id": "deleted-1"}]}}
            registry_path.write_text(json.dumps(original))
            server.core_stop = lambda: None
            server.core_start = lambda: None
            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())

            def crash_after_start():
                raise BaseException("simulated power loss")

            server.core_stop = lambda: None
            server.core_start = crash_after_start
            with self.assertRaises(BaseException):
                server.run_deleted_devices_revert_job()
            self.assertEqual(server.read_state()["deleted_devices_recovery_phase"], "restore_required")

            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")
            server._CTX.repair_startup_state()

            self.assertEqual(events, ["stop", "start"])
            self.assertEqual(json.loads(registry_path.read_text()), original)
            self.assertEqual(server.read_state()["deleted_devices_recovery_phase"], "none")

    def test_startup_clears_transient_display_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_seen_addon_version": server.context().addon_version()})
            server.write_state(
                {
                    "last_status": "success",
                    "last_details": ["old detail"],
                    "last_diff": "old diff",
                    "last_save_preview": "old save",
                    "last_save_commit_subject": "Old custom subject",
                    "last_internal_ids_preview": "old internal ids preview",
                    "last_internal_ids_rows": [{"index": 0, "path": "automations.yaml"}],
                    "last_internal_ids_count": 1,
                    "last_preview_fingerprint": "keep",
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_status"], "success")
            self.assertEqual(state["last_details"], [])
            self.assertEqual(state["last_diff"], "")
            self.assertEqual(state["last_save_preview"], "")
            self.assertEqual(state["last_internal_ids_preview"], "")
            self.assertEqual(state["last_internal_ids_rows"], [])
            self.assertEqual(state["last_internal_ids_count"], 0)
            self.assertEqual(state["last_preview_fingerprint"], "keep")

    def test_startup_clears_stale_status_after_addon_version_change(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.ADDON_CONFIG_PATH = root / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "0.6.21"\n')
            server.write_state(
                {
                    "last_seen_addon_version": "0.6.20",
                    "last_status": "error",
                    "last_action": "apply_preview",
                    "last_message": "automation count mismatch: expected 159, got 158",
                    "last_details": ["automation count mismatch: expected 159, got 158"],
                    "last_diff": "old diff",
                    "last_preview_commit": "abc",
                    "last_preview_fingerprint": "old",
                    "last_preview_live_fingerprints": {"homeassistant": {"hash": "sha256:old"}},
                    "last_deleted_devices_rows": [{"id": "deleted-1", "recovered_name": "stale recovered"}],
                    "last_deleted_devices_count": 1,
                    "last_deleted_devices_fingerprint": "old-deleted",
                    "last_deleted_devices_generated_at": "2026-05-22T12:00:00+00:00",
                    "last_deleted_devices_enrichment": {"schema": 1, "devices": [], "presentation_context": {"current_zigbee2mqtt_slug": "reviewed_z2m"}},
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_seen_addon_version"], "0.6.21")
            self.assertEqual(state["last_status"], "idle")
            self.assertIsNone(state["last_action"])
            self.assertIn("HA Ops updated to 0.6.21", state["last_message"])
            self.assertEqual(state["last_details"], [])
            self.assertEqual(state["last_diff"], "")
            self.assertIsNone(state["last_preview_commit"])
            self.assertIsNone(state["last_preview_fingerprint"])
            self.assertEqual(state["last_preview_live_fingerprints"], {})
            self.assertEqual(state["last_deleted_devices_rows"], [])
            self.assertEqual(state["last_deleted_devices_count"], 0)
            self.assertIsNone(state["last_deleted_devices_fingerprint"])
            self.assertIsNone(state["last_deleted_devices_enrichment"])


    def test_startup_keeps_error_when_addon_version_is_unchanged(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.ADDON_CONFIG_PATH = root / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "0.6.21"\n')
            server.write_state(
                {
                    "last_seen_addon_version": "0.6.21",
                    "last_status": "error",
                    "last_action": "apply_preview",
                    "last_message": "automation count mismatch: expected 159, got 158",
                    "last_details": ["automation count mismatch: expected 159, got 158"],
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_status"], "error")
            self.assertEqual(state["last_action"], "apply_preview")
            self.assertEqual(state["last_message"], "automation count mismatch: expected 159, got 158")
            self.assertEqual(state["last_details"], [])

    def test_startup_keeps_pending_deleted_devices_on_addon_version_change(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.ADDON_CONFIG_PATH = root / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "0.6.21"\n')
            server.write_state(
                {
                    "last_seen_addon_version": "0.6.20",
                    "last_status": "pending",
                    "last_action": "deleted_devices_delete",
                    "last_message": "Deleted 1 deleted_devices entry. Confirm or revert the changes.",
                    "last_deleted_devices_preview": "old preview",
                    "last_deleted_devices_count": 1,
                    "last_deleted_devices_fingerprint": "fingerprint",
                    "last_deleted_devices_enrichment": {"schema": 1, "devices": [], "presentation_context": {"current_zigbee2mqtt_slug": "reviewed_z2m"}},
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": "/tmp/rollback",
                    "deleted_devices_rollback_fingerprint": "before",
                    "deleted_devices_applied_fingerprint": "after",
                    "last_preview_commit": "apply-commit",
                    "last_preview_fingerprint": "apply-fingerprint",
                    "last_preview_live_fingerprints": {"homeassistant/configuration.yaml": "live"},
                    "last_preview_paths": ["homeassistant/configuration.yaml"],
                    "last_preview_conflicts": True,
                    "apply_preview_resolutions": {"homeassistant/configuration.yaml": "git"},
                    "last_save_preview_commit": "save-commit",
                    "last_save_preview_fingerprint": "save-fingerprint",
                    "last_save_preview_paths": ["homeassistant/configuration.yaml"],
                    "last_save_preview_conflicts": True,
                    "save_preview_resolutions": {"homeassistant/configuration.yaml": "ha"},
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_seen_addon_version"], "0.6.21")
            self.assertEqual(state["last_status"], "pending")
            self.assertEqual(state["last_action"], "deleted_devices_delete")
            self.assertEqual(state["last_message"], "Deleted 1 deleted_devices entry. Confirm or revert the changes.")
            self.assertEqual(state["last_deleted_devices_preview"], "old preview")
            self.assertEqual(state["last_deleted_devices_count"], 1)
            self.assertEqual(state["last_deleted_devices_enrichment"]["presentation_context"]["current_zigbee2mqtt_slug"], "reviewed_z2m")
            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertEqual(state["deleted_devices_rollback_path"], "/tmp/rollback")
            self.assertIsNone(state["last_preview_commit"])
            self.assertIsNone(state["last_preview_fingerprint"])
            self.assertEqual(state["last_preview_live_fingerprints"], {})
            self.assertEqual(state["last_preview_paths"], [])
            self.assertFalse(state["last_preview_conflicts"])
            self.assertEqual(state["apply_preview_resolutions"], {})
            self.assertIsNone(state["last_save_preview_commit"])
            self.assertIsNone(state["last_save_preview_fingerprint"])
            self.assertEqual(state["last_save_preview_paths"], [])
            self.assertFalse(state["last_save_preview_conflicts"])
            self.assertIsNone(state["last_save_commit_subject"])
            self.assertEqual(state["save_preview_resolutions"], {})

            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            rollback_path = server.WORK_DIR / "deleted-devices-rollback" / "core.device_registry"
            rollback_path.parent.mkdir(parents=True)
            rollback_path.write_text(
                json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}]}})
            )
            server.write_state({"deleted_devices_rollback_path": str(rollback_path)})
            self.assertTrue(server.run_deleted_devices_confirm_job())
            state = server.read_state()
            self.assertEqual(state["apply_preview_resolutions"], {})
            self.assertEqual(state["save_preview_resolutions"], {})

    def test_refresh_clears_transient_conflicts_from_display_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            server.write_state(
                {
                    "last_status": "conflicts",
                    "last_message": "Resolve Git conflicts before continuing.",
                    "conflicts": ["homeassistant/configuration.yaml"],
                    "conflict_type": "save_unknown_base",
                    "save_conflict_resolutions": {"homeassistant/configuration.yaml": "git"},
                }
            )

            snapshot = server.web._snapshot_payload(server.context())["state"]
            self.assertEqual(snapshot["last_status"], "conflicts")
            self.assertEqual(snapshot["last_action"], None)

            server.clear_display_state()
            state = server.read_state()
            snapshot = server.web._snapshot_payload(server.context())["state"]

            self.assertEqual(state["conflicts"], [])
            self.assertIsNone(state["conflict_type"])
            self.assertEqual(state["save_conflict_resolutions"], {})
            self.assertNotEqual(snapshot["last_status"], "conflicts")

    def test_refresh_clears_transient_success_status(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_status": "success",
                    "last_action": "save",
                    "last_message": "Save finished successfully.",
                }
            )

            server.clear_display_state()
            state = server.read_state()
            snapshot = server.web._snapshot_payload(server.context())["state"]

            self.assertEqual(state["last_status"], "idle")
            self.assertIsNone(state["last_action"])
            self.assertEqual(snapshot["last_status"], "idle")
            self.assertIn("Previous transient status was cleared", snapshot["last_message"])


    def test_post_apply_save_notice_clears_on_version_update(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.ADDON_CONFIG_PATH = root / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "0.6.21"\n')
            server.write_state(
                {
                    "last_seen_addon_version": "0.6.20",
                    "post_apply_save_recommended": True,
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertFalse(state["post_apply_save_recommended"])


    def test_success_status_is_displayed_as_done(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_status": "success", "last_message": "Preview finished successfully."})

            snapshot = server.web._snapshot_payload(server.context())
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertEqual(snapshot["state"]["last_status"], "success")
            self.assertIn('status === "success" ? TEXT.statusDone', source)
            self.assertEqual(snapshot["text"]["status.done"], "done")

    def test_stale_running_status_is_repaired_when_lock_is_free(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            server.write_state({"last_status": "running", "last_message": "Preparing HA to Git save preview."})

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_status"], "interrupted")
            self.assertEqual(server.web._snapshot_payload(server.context())["state"]["last_status"], "interrupted")

    def test_status_badge_labels_come_from_translation_catalog(self):
        server = load_server()
        i18n = server.web.i18n
        replacements = {
            "status.running": "CATALOG: running sentinel",
            "status.conflicts": "CATALOG: conflicts sentinel",
            "status.pending_decision": "CATALOG: pending decision sentinel",
        }
        originals = {key: i18n.EN_TEXT[key] for key in replacements}
        try:
            i18n.EN_TEXT.update(replacements)
            with tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                self.configure_paths(server, root)
                server.get_installed_addons = lambda: []

                server.write_state({"last_status": "running"})
                running = server.web._snapshot_payload(server.context())
                self.assertEqual(running["text"]["status.running"], "CATALOG: running sentinel")

                server.write_state(
                    {
                        "last_status": "idle",
                        "conflicts": ["homeassistant/configuration.yaml"],
                        "conflict_type": "save_unknown_base",
                    }
                )
                conflicts = server.web._snapshot_payload(server.context())
                self.assertEqual(conflicts["text"]["status.conflicts"], "CATALOG: conflicts sentinel")

                rollback_path = root / "work" / "deleted-devices-rollback" / "core.device_registry"
                rollback_path.parent.mkdir(parents=True)
                rollback_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
                server.write_state(
                    {
                        "conflicts": [],
                        "deleted_devices_pending_confirmation": True,
                        "deleted_devices_rollback_path": str(rollback_path),
                    }
                )
                pending = server.web._snapshot_payload(server.context())
                self.assertEqual(pending["text"]["status.pending_decision"], "CATALOG: pending decision sentinel")
        finally:
            i18n.EN_TEXT.update(originals)


    def test_running_page_uses_websocket_replay_until_job_finishes(self):
        server = load_server()
        page = server.web.render_page(server.context())
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn("<ha-ops-app", page)
        self.assertIn('command: "replay"', script)
        command_flow = script[script.index("async dispatchCommand(command, action, payload = {})"):script.index("async pollHttpCommand")]
        self.assertNotIn("window.location.reload", command_flow)

    def test_startup_clears_empty_error_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_seen_addon_version": server.context().addon_version()})
            server.write_state(
                {
                    "last_status": "error",
                    "last_message": "",
                    "last_details": [],
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_status"], "idle")
            self.assertEqual(state["last_message"], "Previous stale error was cleared. Run an action when ready.")

    def test_startup_clears_stale_successful_config_check_error(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_seen_addon_version": server.context().addon_version()})
            server.write_state(
                {
                    "last_status": "error",
                    "last_action": "apply",
                    "last_message": "Home Assistant config check failed: {'result': 'ok', 'data': {}}",
                    "last_details": ["Home Assistant config check failed: {'result': 'ok', 'data': {}}"],
                }
            )

            server._CTX.repair_startup_state()
            state = server.read_state()

            self.assertEqual(state["last_status"], "idle")
            self.assertEqual(state["last_message"], "Previous stale error was cleared. Run an action when ready.")

    def test_app_context_uses_injected_paths_and_callbacks(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            ctx = server.app_context.AppContext(
                data_dir=root / "data",
                config_dir=root / "homeassistant",
                addon_configs_dir=root / "addon_configs",
                addon_config_path=root / "config.yaml",
            )
            ctx.data_dir.mkdir(parents=True)
            ctx.work_dir.mkdir(parents=True)
            ctx.config_dir.mkdir(parents=True)
            ctx.addon_configs_dir.mkdir(parents=True)
            ctx.write_state({"managed_addons": ["local_zigbee2mqtt"]})
            calls = []

            def fake_run_command(command, env=None, cwd=None):
                calls.append((command, cwd))
                return subprocess.CompletedProcess(command, 0, "", "")

            ctx.run_command = fake_run_command

            job_deps = ctx.job_deps()
            self.assertIs(job_deps, ctx)
            self.assertIs(job_deps.run_lock, ctx.run_lock)
            self.assertEqual(ctx.read_state()["managed_addons"], ["local_zigbee2mqtt"])
            ctx.build_disk_usage_summary=lambda:["owned fixture callback"]
            self.assertTrue(ctx.run_disk_usage_job())
            self.assertIn("owned fixture callback",ctx.read_state()["last_details"])

    def test_default_app_context_uses_home_assistant_config_mount(self):
        server = load_server()

        ctx = server.app_context.AppContext()

        self.assertEqual(ctx.config_dir, Path("/homeassistant"))
        self.assertEqual(ctx.options_path, Path("/data/options.json"))

    def test_git_access_snapshot_selected_mode_url_matrix_and_public_only(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            ctx = server.context()
            key, pub = ctx.generated_deploy_key_path, ctx.generated_deploy_key_pub_path
            private = "GENERATED_PRIVATE_SENTINEL"
            manual = "MANUAL_PRIVATE_SENTINEL"
            public = "ssh-ed25519 PUBLIC_SENTINEL <comment>&"
            for mode in ("none", "generated", "manual"):
                for url in ("git@example.invalid:repo", "ssh://example.invalid/repo", "https://user:secret@example.invalid/repo", "", " git@example.invalid:repo"):
                    with self.subTest(mode=mode, url=url):
                        for path in (key, pub):
                            path.unlink(missing_ok=True)
                        if mode != "none":
                            key.write_text(private)
                            pub.write_text(public + "\n")
                        options = {"repo_url": url, "git_ssh_key": manual if mode == "manual" else ""}
                        ctx.options_path.write_text(json.dumps(options))
                        before = ctx.read_state()
                        original = ctx.load_generated_public_key
                        with mock.patch.object(ctx, "load_generated_public_key", wraps=original) as loader:
                            snapshot = server.web._snapshot_payload(ctx)
                        self.assertEqual(snapshot["view"]["git_access"], {
                            "mode": mode, "uses_ssh": url.startswith(("git@", "ssh://")),
                            "public_key": public if mode == "generated" else "",
                        })
                        self.assertEqual(snapshot["view"]["auth_mode"], mode)
                        self.assertEqual(loader.call_count, int(mode == "generated"))
                        self.assertEqual(ctx.read_state(), before)
                        self.assertEqual(json.loads(ctx.options_path.read_text()), options)
                        encoded = json.dumps(snapshot)
                        for secret in (private, manual, "user:secret", str(key), str(pub)):
                            self.assertNotIn(secret, encoded)

    def test_git_access_snapshot_clears_removed_pair_and_manual_override(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            ctx = server.context()
            ctx.generated_deploy_key_path.write_text("PRIVATE")
            ctx.generated_deploy_key_pub_path.write_text("public-one")
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"]["public_key"], "public-one")
            ctx.generated_deploy_key_pub_path.write_text("public-two")
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"]["public_key"], "public-two")
            ctx.options_path.write_text(json.dumps({"git_ssh_key": "MANUAL"}))
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"], {
                "mode": "manual", "uses_ssh": False, "public_key": ""})
            ctx.options_path.write_text("{}")
            ctx.generated_deploy_key_path.unlink()
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"]["mode"], "none")
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"]["public_key"], "")
            ctx.generated_deploy_key_path.write_text("PRIVATE")
            ctx.generated_deploy_key_pub_path.unlink()
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"]["mode"], "none")

    def test_git_access_optional_display_read_failures_preserve_usable_snapshot(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            ctx = server.context()
            ctx.generated_deploy_key_path.write_text("PRIVATE")
            ctx.generated_deploy_key_pub_path.write_text("public")
            before = ctx.read_state()
            for error in (PermissionError("unreadable"), UnicodeError("invalid encoding")):
                with self.subTest(error=type(error).__name__), mock.patch.object(ctx, "load_generated_public_key", side_effect=error):
                    for command in ("state_get", "debug_snapshot", "replay"):
                        response = server.web.dispatch_command(ctx, command)
                        self.assertTrue(response["ok"])
                        self.assertEqual(response["view"]["git_access"], {
                            "mode": "generated", "uses_ssh": False, "public_key": ""})
                        self.assertEqual(response["view"]["auth_mode"], "generated")
            with mock.patch.object(ctx, "git_auth_mode", side_effect=OSError("metadata unavailable")), mock.patch.object(ctx, "load_generated_public_key") as loader:
                self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"]["mode"], "none")
                loader.assert_not_called()
            self.assertEqual(ctx.read_state(), before)
            self.assertEqual(ctx.generated_deploy_key_path.read_text(), "PRIVATE")

    def test_git_access_http_generation_duplicate_and_failure_keep_authoritative_projection(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            ctx = server.context()
            calls = []
            def generate():
                calls.append(True)
                ctx.generated_deploy_key_path.write_text("PRIVATE_SENTINEL")
                ctx.generated_deploy_key_pub_path.write_text("ssh-ed25519 fixture-public")
                return "ssh-ed25519 fixture-public"
            def send(envelope):
                handler = server.web.create_handler(ctx)
                request = handler.__new__(handler)
                body = json.dumps(envelope).encode()
                request.path = "/generate-key"
                request.rfile, request.wfile = io.BytesIO(body), io.BytesIO()
                request.headers = Message()
                for name, value in {"Accept": "application/json", "Content-Type": "application/json",
                                    "X-Requested-With": "fetch", "Content-Length": str(len(body))}.items():
                    request.headers[name] = value
                request.responses = []
                request.send_response = MethodType(lambda self, status: self.responses.append(status), request)
                request.send_header = MethodType(lambda *args: None, request)
                request.end_headers = MethodType(lambda *args: None, request)
                request.do_POST()
                return request.responses[-1], json.loads(request.wfile.getvalue())
            envelope = {"command_id": str(uuid.uuid4()), "command": "generate_key",
                        "generation": ctx.read_state()["operation_generation"], "payload": {}}
            with mock.patch.object(ctx, "generate_deploy_key", side_effect=generate):
                status, response = send(envelope)
                self.assertEqual(status, 200)
                self.assertTrue(response["ok"])
                duplicate_status, duplicate = send(envelope)
                self.assertEqual(duplicate_status, 200)
                self.assertTrue(duplicate["duplicate"])
            self.assertEqual(len(calls), 1)
            self.assertEqual(ctx.read_state()["command_records"][envelope["command_id"]]["status"], "terminal")
            access = server.web._snapshot_payload(ctx)["view"]["git_access"]
            self.assertEqual(access["public_key"], "ssh-ed25519 fixture-public")
            failed = {**envelope, "command_id": str(uuid.uuid4()), "generation": ctx.read_state()["operation_generation"]}
            with mock.patch.object(ctx, "generate_deploy_key", side_effect=RuntimeError("fixture keygen failure")) as keygen:
                status, response = send(failed)
                self.assertEqual(status, 500)
                self.assertFalse(response["ok"])
                send(failed)
                self.assertEqual(keygen.call_count, 1)
            self.assertEqual(server.web._snapshot_payload(ctx)["view"]["git_access"], access)

    def test_git_auth_module_uses_injected_paths_and_runner(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            work = root / "work"
            key_path = work / "generated_deploy_key"
            pub_path = work / "generated_deploy_key.pub"

            self.assertEqual(server.app_context.git_auth.git_auth_mode({}, key_path, pub_path), "none")
            self.assertEqual(server.app_context.git_auth.git_auth_mode({"git_ssh_key": "KEY"}, key_path, pub_path), "manual")

            pub_path.parent.mkdir(parents=True, exist_ok=True)
            key_path.write_text("generated-private")
            pub_path.write_text("generated-public\n")
            self.assertEqual(server.app_context.git_auth.git_auth_mode({}, key_path, pub_path), "generated")
            self.assertEqual(server.app_context.git_auth.load_generated_public_key(pub_path), "generated-public")

            commands = []

            def fake_keygen(command, env=None, cwd=None):
                commands.append(command)
                (work / "generated_deploy_key.new").write_text("new-private")
                (work / "generated_deploy_key.new.pub").write_text("new-public\n")
                return subprocess.CompletedProcess(command, 0, "", "")

            public_key = server.app_context.git_auth.generate_deploy_key(work, key_path, pub_path, fake_keygen, lambda message: None)

            self.assertEqual(public_key, "new-public")
            self.assertEqual(key_path.read_text(), "new-private")
            self.assertEqual(key_path.stat().st_mode & 0o777, 0o600)
            self.assertEqual(commands[0][0], "ssh-keygen")


    def test_backup_gate_blocks_when_backup_is_missing_and_creation_disabled(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.latest_system_backup_status = lambda options: {
                "stale": True,
                "max_age_hours": 24,
                "message": "No system Home Assistant backups found.",
            }
            with self.assertRaises(RuntimeError):
                server.ensure_fresh_system_backup(
                    {"require_fresh_backup": True, "create_ha_backup": False},
                    [],
                )

    def test_latest_backup_accepts_homeassistant_automatic_backup_with_local_location(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            backup_date = (datetime.now(timezone.utc) - timedelta(hours=19)).replace(microsecond=0).isoformat()
            server.backup_manager_info = lambda: {
                "backups": [
                    {
                        "slug": "automatic",
                        "name": "Automatic backup",
                        "date": backup_date,
                        "type": "partial",
                        "content": {"homeassistant": True},
                        "location": None,
                    }
                ]
            }

            status = server.latest_system_backup_status({"backup_max_age_hours": 24, "backup_require_location": True})

            self.assertFalse(status["stale"])
            self.assertEqual(status["backup"]["slug"], "automatic")
            self.assertIn("1 location", status["message"])


    def test_clean_git_checkout_imports_server(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            checkout = root / "checkout"
            self.git(["clone", str(ROOT.parent), str(checkout)], root)
            status = self.git(["status", "--porcelain"], checkout).stdout.strip()
            self.assertEqual(status, "")

            script = (
                "import importlib.util, pathlib; "
                "path = pathlib.Path('ha-ops/app/server.py').resolve(); "
                "spec = importlib.util.spec_from_file_location('server_clean_checkout', path); "
                "module = importlib.util.module_from_spec(spec); "
                "spec.loader.exec_module(module); "
                "assert module.context().host == '0.0.0.0'"
            )
            subprocess.run(["python3", "-c", script], cwd=checkout, check=True, text=True, capture_output=True)

    def test_worktree_imports_server_without_sys_modules_registration(self):
        script = (
            "import importlib.util, pathlib; "
            f"path = pathlib.Path({str(SERVER_PATH)!r}); "
            "spec = importlib.util.spec_from_file_location('server_worktree_import', path); "
            "module = importlib.util.module_from_spec(spec); "
            "spec.loader.exec_module(module); "
            "assert module.context().host == '0.0.0.0'"
        )
        subprocess.run(["python3", "-c", script], check=True, text=True, capture_output=True)

    def test_render_page_survives_unavailable_backup_api(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.backup_manager_info = lambda: (_ for _ in ()).throw(RuntimeError("no supervisor"))
            server.get_installed_addons = lambda: []

            page = server.web.render_page(server.context())
            self.assertIn("<ha-ops-app", page)
            self.assertNotIn("Backup status unavailable", page)

    def test_ingress_root_serves_static_shell_but_unknown_api_is_json_404(self):
        server = load_server()
        handler = server.web.create_handler(object())
        for path, status in (("/api/hassio_ingress/local-ha-ops/", 200),
                             ("/api/hassio_ingress/local-ha-ops/api/v1/unknown", 404)):
            with self.subTest(path=path):
                request = handler.__new__(handler)
                request.path = path
                request.wfile = io.BytesIO()
                request.headers = Message()
                request.responses = []
                request.send_response = MethodType(lambda self, value: self.responses.append(value), request)
                request.send_header = MethodType(lambda self, key, value: None, request)
                request.end_headers = MethodType(lambda self: None, request)
                request.do_GET()
                self.assertEqual(request.responses[-1], status)
                if status == 200:
                    self.assertIn(b"<ha-ops-app", request.wfile.getvalue())
                else:
                    self.assertNotIn(b"<ha-ops-app", request.wfile.getvalue())

    def test_static_shell_does_not_mutate_backup_gate_error(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_seen_addon_version": server.context().addon_version()})
            server.get_installed_addons = lambda: []
            server.latest_system_backup_status = lambda options: {
                "stale": False,
                "message": "Automatic backup at 2026-05-14T01:15:00+00:00 (19 hour(s) ago, 1 location(s)).",
            }
            original_message = server.web.i18n.EN_TEXT["message.fresh_system_backup_available"]
            server.web.i18n.EN_TEXT["message.fresh_system_backup_available"] = (
                "CATALOG: fresh backup recovered. Run an action when ready."
            )

            try:
                server.write_state(
                    {
                        "last_status": "error",
                        "last_action": "apply",
                        "last_message": "No fresh system backup found within 24 hour(s): No system Home Assistant backups found.",
                    }
                )

                server._CTX.repair_startup_state()
                snapshot = server.web._snapshot_payload(server.context())["state"]
            finally:
                server.web.i18n.EN_TEXT["message.fresh_system_backup_available"] = original_message

            self.assertEqual(snapshot["last_status"], "error")
            self.assertIn("No fresh system backup found", snapshot["last_message"])

    def test_startup_clears_stale_successful_config_check_error_in_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_seen_addon_version": server.context().addon_version()})
            server.get_installed_addons = lambda: []
            server.latest_system_backup_status = lambda options: {"stale": False, "message": "Fresh backup"}
            original_message = server.web.i18n.EN_TEXT["message.stale_config_check_cleared"]
            server.web.i18n.EN_TEXT["message.stale_config_check_cleared"] = (
                "CATALOG: stale config check cleared. Run an action when ready."
            )

            try:
                server.write_state(
                    {
                        "last_status": "error",
                        "last_action": "apply",
                        "last_message": "Home Assistant config check failed: {'result': 'ok', 'data': {}}",
                    }
                )

                server._CTX.repair_startup_state()
                snapshot = server.web._snapshot_payload(server.context())["state"]
            finally:
                server.web.i18n.EN_TEXT["message.stale_config_check_cleared"] = original_message

            self.assertNotEqual(snapshot["last_status"], "error")
            self.assertNotIn("Home Assistant config check failed", snapshot["last_message"])
            self.assertIn("Previous stale error was cleared", snapshot["last_message"])


    def test_disk_usage_job_writes_read_only_summary_to_log(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            (server.CONFIG_DIR / "home-assistant_v2.db").write_bytes(b"x" * 2048)
            (server.CONFIG_DIR / "zigbee2mqtt").mkdir()
            (server.CONFIG_DIR / "zigbee2mqtt" / "state.json").write_bytes(b"x" * 1024)
            (server.CONFIG_DIR / ".storage").mkdir()
            (server.CONFIG_DIR / ".storage" / "core.config").write_bytes(b"x" * 256)
            (server.CONFIG_DIR / "custom_components").mkdir()
            (server.CONFIG_DIR / "custom_components" / "demo.py").write_bytes(b"x" * 128)
            (server.CONFIG_DIR / "www").mkdir()
            (server.CONFIG_DIR / "www" / "dashboard.js").write_bytes(b"x" * 64)
            (server.CONFIG_DIR / "home-assistant.log").write_bytes(b"x" * 32)
            (server.DATA_DIR / "state.json").write_text("{}")
            (server.ADDON_CONFIGS_DIR / "9336c2b0_zigbee2mqtt").mkdir()
            (server.ADDON_CONFIGS_DIR / "9336c2b0_zigbee2mqtt" / "configuration.yaml").write_bytes(b"x" * 512)

            def fake_run_command(command, env=None, cwd=None):
                if command[0] == "df":
                    return subprocess.CompletedProcess(
                        command,
                        0,
                        "\n".join(
                            [
                                "Filesystem 1B-blocks Used Available Use% Mounted on",
                                "/dev/test 10G 6G 4G 60% /data",
                                "/dev/test 10G 6G 4G 60% /data",
                                "",
                            ]
                        ),
                        "",
                    )
                if command[0] == "docker":
                    return subprocess.CompletedProcess(command, 127, "", "docker: not found\n")
                return subprocess.CompletedProcess(command, 1, "", "unexpected command\n")

            server.context().run_command = fake_run_command

            self.assertTrue(server.run_disk_usage_job())
            state = server.read_state()
            details = "\n".join(state["last_details"])

            self.assertEqual(state["last_action"], "disk_usage")
            self.assertEqual(state["last_status"], "success")
            self.assertIn("Disk usage summary (read-only).", details)
            self.assertIn("Storage: 6.0 GB of 10.0 GB", details)
            self.assertIn("  - System: 6.0 GB", details)
            self.assertIn("  - App data:", details)
            self.assertIn("  - Home Assistant:", details)
            self.assertIn("  - Free space: 4.0 GB", details)
            self.assertIn("Visible filesystems (deduplicated):", details)
            self.assertEqual(details.count("/data on /dev/test"), 1)
            self.assertIn("DB", details)
            self.assertIn("zigbee2mqtt", details)
            self.assertIn(".storage", details)
            self.assertIn("custom_components", details)
            self.assertIn("www", details)
            self.assertIn("logs", details)
            self.assertIn("App configs", details)
            self.assertIn("Docker: unavailable from HA Ops App", details)
            self.assertNotIn("System journal:", details)
            self.assertIn("Disk usage summary finished.", details)

    def test_disk_usage_reads_supervisor_host_and_docker_socket_diagnostics(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            config_dir = root / "homeassistant"
            data_dir = root / "data"
            addon_configs_dir = root / "addon_configs"
            backup_dir = root / "backup"
            for path in (config_dir, data_dir, addon_configs_dir, backup_dir):
                path.mkdir()
            docker_payload = {
                "LayersSize": 8 * 1024**3,
                "Images": [{"RepoTags": ["homeassistant/aarch64-addon:latest"], "Size": 512 * 1024**2}],
                "Containers": [{"SizeRw": 128 * 1024**2}],
                "Volumes": [{"Name": "zigbee2mqtt-data", "UsageData": {"Size": 256 * 1024**2}}],
                "BuildCache": [{"Size": 64 * 1024**2}],
            }

            def fake_run_command(command, env=None, cwd=None):
                if command[0] == "df":
                    return subprocess.CompletedProcess(command, 0, "Filesystem Size Used Avail Use% Mounted on\n", "")
                return subprocess.CompletedProcess(command, 1, "", "unexpected command\n")

            def fake_call_supervisor(method, path, payload=None):
                self.assertEqual((method, path), ("GET", "/host/info"))
                return {"data": {"disk_total": "13.6 GB", "disk_used": "11.9 GB", "disk_free": "1.1 GB"}}

            lines = server.app_context.disk_usage.build_disk_usage_summary(
                config_dir,
                data_dir,
                addon_configs_dir,
                backup_dir,
                fake_run_command,
                fake_call_supervisor,
                root / "unused-docker.sock",
                lambda: docker_payload,
            )
            details = "\n".join(lines)

            self.assertIn("Host:", details)
            self.assertIn("disk_used: 11.9 GB", details)
            self.assertIn("Docker:", details)
            self.assertIn("Layers: 8.0 GB", details)
            self.assertIn("Images: 1 image(s), 512.0 MB total image size.", details)
            self.assertIn("homeassistant/aarch64-addon:latest", details)
            self.assertIn("Containers: 1 container(s), 128.0 MB writable.", details)
            self.assertIn("Volumes: 1 volume(s), 256.0 MB.", details)
            self.assertIn("Build cache: 1 item(s), 64.0 MB.", details)

    def test_disk_usage_counts_shared_backing_filesystem_once(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            config_dir = root / "config"
            data_dir = root / "data"
            addon_configs_dir = root / "addon"
            backup_dir = root / "backup"
            for path in (config_dir, data_dir, addon_configs_dir, backup_dir):
                path.mkdir()

            def fake_run_command(command, env=None, cwd=None):
                if command[0] == "df":
                    return subprocess.CompletedProcess(
                        command,
                        0,
                        "\n".join(
                            [
                                "Filesystem 1B-blocks Used Available Use% Mounted on",
                                "/dev/root 100G 60G 40G 60% /config",
                                "/dev/root 100G 60G 40G 60% /data",
                                "/dev/root 100G 60G 40G 60% /addon",
                                "/dev/root 100G 60G 40G 60% /backup",
                                "",
                            ]
                        ),
                        "",
                    )
                return subprocess.CompletedProcess(command, 0, "", "")

            lines = server.app_context.disk_usage.build_disk_usage_summary(
                config_dir,
                data_dir,
                addon_configs_dir,
                backup_dir,
                fake_run_command,
                docker_socket_path=root / "missing-docker.sock",
            )
            details = "\n".join(lines)

            self.assertIn("Storage: 60.0 GB of 100.0 GB", details)
            self.assertIn("  - Free space: 40.0 GB", details)
            self.assertNotIn("Storage: 240.0 GB of 400.0 GB", details)
            self.assertEqual(details.count(" on /dev/root:"), 1)

    def test_disk_usage_mapped_path_summary_reports_partial_when_walk_is_bounded(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            config_dir = root / "homeassistant"
            data_dir = root / "data"
            addon_configs_dir = root / "addon_configs"
            backup_dir = root / "backup"
            for path in (config_dir, data_dir, addon_configs_dir, backup_dir):
                path.mkdir()
            for index in range(5):
                (config_dir / f"file-{index}.txt").write_bytes(b"x" * 1024)

            def fake_run_command(command, env=None, cwd=None):
                return subprocess.CompletedProcess(command, 0, "", "")

            lines = server.app_context.disk_usage.build_disk_usage_summary(
                config_dir,
                data_dir,
                addon_configs_dir,
                backup_dir,
                fake_run_command,
                docker_socket_path=root / "missing-docker.sock",
                path_walk_max_entries=2,
            )
            details = "\n".join(lines)

            self.assertIn("  - Home Assistant:", details)
            self.assertIn("partial: stopped before full traversal", details)
            self.assertIn("(entries)", details)

    def test_disk_usage_optional_sections_time_out_individually(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            config_dir = root / "homeassistant"
            data_dir = root / "data"
            addon_configs_dir = root / "addon_configs"
            backup_dir = root / "backup"
            for path in (config_dir, data_dir, addon_configs_dir, backup_dir):
                path.mkdir()

            def slow_run_command(command, env=None, cwd=None):
                time.sleep(0.2)
                return subprocess.CompletedProcess(command, 0, f"{command[0]} completed\n", "")

            def slow_call_supervisor(method, path, payload=None):
                time.sleep(0.2)
                return {"data": {"disk_used": "11.9 GB"}}

            def slow_docker_system_df():
                time.sleep(0.2)
                return {"LayersSize": 0, "Images": [], "Containers": [], "Volumes": [], "BuildCache": []}

            started = time.monotonic()
            lines = server.app_context.disk_usage.build_disk_usage_summary(
                config_dir,
                data_dir,
                addon_configs_dir,
                backup_dir,
                slow_run_command,
                slow_call_supervisor,
                root / "missing-docker.sock",
                slow_docker_system_df,
                optional_timeout_seconds=0.01,
            )
            elapsed = time.monotonic() - started
            details = "\n".join(lines)

            self.assertLess(elapsed, 0.15)
            self.assertIn("Storage: unavailable from HA Ops App (The operation exceeded its configured time budget.", details)
            self.assertIn("Host: unavailable from HA Ops App (The operation exceeded its configured time budget.", details)
            self.assertIn("Docker: unavailable from HA Ops App (The operation exceeded its configured time budget.", details)
            self.assertNotIn("System journal:", details)

    def test_disk_usage_treats_docker_socket_errors_as_optional(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            config_dir = root / "homeassistant"
            data_dir = root / "data"
            addon_configs_dir = root / "addon_configs"
            backup_dir = root / "backup"
            for path in (config_dir, data_dir, addon_configs_dir, backup_dir):
                path.mkdir()

            def fake_run_command(command, env=None, cwd=None):
                return subprocess.CompletedProcess(command, 0, "", "")

            original_docker_system_df = server.app_context.disk_usage._docker_system_df
            server.app_context.disk_usage._docker_system_df = lambda socket_path: (_ for _ in ()).throw(
                PermissionError("socket denied")
            )
            try:
                lines = server.app_context.disk_usage.build_disk_usage_summary(
                    config_dir,
                    data_dir,
                    addon_configs_dir,
                    backup_dir,
                    fake_run_command,
                )
            finally:
                server.app_context.disk_usage._docker_system_df = original_docker_system_df
            details = "\n".join(lines)

            self.assertIn("Disk usage summary (read-only).", details)
            self.assertIn("Docker: unavailable from HA Ops App (A required file operation was denied.", details)

    def test_disk_usage_treats_unexpected_docker_payload_as_optional(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            config_dir = root / "homeassistant"
            data_dir = root / "data"
            addon_configs_dir = root / "addon_configs"
            backup_dir = root / "backup"
            for path in (config_dir, data_dir, addon_configs_dir, backup_dir):
                path.mkdir()

            def fake_run_command(command, env=None, cwd=None):
                return subprocess.CompletedProcess(command, 0, "", "")

            lines = server.app_context.disk_usage.build_disk_usage_summary(
                config_dir,
                data_dir,
                addon_configs_dir,
                backup_dir,
                fake_run_command,
                docker_system_df=lambda: {"Images": "not-a-list"},
            )
            details = "\n".join(lines)

            self.assertIn("Disk usage summary (read-only).", details)
            self.assertIn(
                "Docker: unavailable from HA Ops App (The command envelope or review arguments are invalid.",
                details,
            )

    def test_docker_socket_connection_has_short_timeout(self):
        server = load_server()

        connection = server.app_context.disk_usage._UnixSocketHTTPConnection(Path("/tmp/docker.sock"))

        self.assertEqual(connection.timeout, 5)

    def test_disk_usage_action_is_disabled_while_job_is_running(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []

            server.context().run_lock.acquire()
            try:
                self.assertTrue(server.web.job_is_running(server.context()))
            finally:
                server.context().run_lock.release()
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn('this.actionButton("disk_usage", t("action.check_disk_usage"), { disabled: controlsBlocked })', source)

    def test_disk_usage_post_is_rejected_while_job_is_running(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as directory:
            self.configure_paths(server, Path(directory))
            ctx = server.context()
            command_id = str(uuid.uuid4())
            ctx.claim_command(command_id, "native_preview", ctx.read_state()["operation_generation"], {})
            ctx.update_command(command_id, "running")
            before = ctx.read_state()
            response = self.post_json(server, "/disk-usage")
            self.assertEqual(response.responses[-1], 409)
            self.assertEqual(business_state(ctx.read_state()), business_state(before))
            self.assertFalse(json.loads(response.wfile.getvalue().decode())["ok"])

    def test_maintenance_actions_are_disabled_during_pending_deleted_devices(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            server.context().docker_api.socket_is_available = lambda: True
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": False, "docker_api": True}
            }
            server.write_state(
                {
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(root / "missing-rollback"),
                }
            )

            projection = self.client_state(server)
            self.assertTrue(projection["deleted_devices_pending_confirmation"])
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn('const controlsBlocked = blocked || pending || this.directMode || this.encryptionBusy;', source)
            for action in ("disk_usage", "docker_build_cache_prune", "deleted_devices_preview"):
                self.assertIn(f'this.actionButton("{action}"', source)

    def test_pending_deleted_devices_rejects_disk_usage_and_native_prepare_http_and_ws(self):
        server = load_server()
        for action, endpoint in (("disk_usage", "/disk-usage"), ("native_prepare", "/native-prepare")):
            with self.subTest(action=action):
                with tempfile.TemporaryDirectory() as tmp:
                    root = Path(tmp)
                    self.configure_paths(server, root)
                    calls = []
                    setattr(
                        server.context(),
                        f"run_{action}_job",
                        lambda lock_acquired=False, action=action: calls.append((action, lock_acquired)),
                    )
                    server.write_state(
                        {
                            "deleted_devices_pending_confirmation": True,
                            "deleted_devices_rollback_path": str(root / "missing-rollback"),
                        }
                    )

                    http = self.post_json(server, endpoint)
                    ws = server.web.dispatch_command(server.context(), action, {
                        "command_id": str(uuid.uuid4()),
                        "generation": server.read_state()["operation_generation"],
                        "payload": {},
                    })

                    self.assertEqual(http.responses[-1], 409)
                    self.assertFalse(ws["ok"])
                    self.assertEqual(ws["status"], 409)
                    self.assertEqual(calls, [])
                    self.assertNotEqual(server.read_state().get("last_status"), "running")

    def test_deleted_devices_preview_lists_entities_as_grid_rows(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.area_registry").write_text(
                json.dumps({"data": {"areas": [{"id": "bathroom", "name": "Bathroom"}]}})
            )
            (storage / "core.entity_registry").write_text(
                json.dumps(
                    {
                        "data": {
                            "entities": [],
                            "deleted_entities": [
                                {
                                    "device_id": "deleted-1",
                                    "area_id": "bathroom",
                                    "entity_id": "sensor.bathroom_presence_illuminance",
                                    "original_name": "Illuminance",
                                    "original_device_class": "illuminance",
                                }
                            ],
                        }
                    }
                )
            )
            (storage / "core.device_registry").write_text(
                json.dumps(
                    {
                        "version": 1,
                        "minor_version": 12,
                        "key": "core.device_registry",
                        "data": {
                            "devices": [],
                            "deleted_devices": [
                                {
                                    "id": "deleted-1",
                                    "name": "Bathroom Presence",
                                    "manufacturer": "Moes",
                                    "model": "Scene remote",
                                    "identifiers": [["mqtt", "old"]],
                                }
                            ],
                        },
                    }
                )
            )

            self.assertTrue(server.run_deleted_devices_preview_job())
            state = server.read_state()

            self.assertEqual(state["last_deleted_devices_count"], 2)
            self.assertEqual(
                state["last_deleted_devices_rows"],
                [
                    {
                        "area": "Bathroom",
                        "entity_id": "sensor.bathroom_presence_illuminance",
                        "original_name": "Illuminance",
                        "original_device_class": "illuminance",
                        "id": "deleted-1",
                    },
                    {
                        "area": "Bathroom",
                        "id": "",
                        "entity_id": "sensor.bathroom_presence_illuminance",
                        "original_name": "Illuminance",
                        "original_device_class": "illuminance",
                        "kind": "deleted_entity",
                    },
                ],
            )
            projection = self.client_state(server)
            self.assertEqual(projection["last_deleted_devices_count"], 2)
            self.assertIn("Bathroom Presence", json.dumps(projection["last_deleted_devices_tree"]))
            self.assertIn("sensor.bathroom_presence_illuminance", json.dumps(projection["last_deleted_devices_tree"]))
            self.assertIn("renderDeletedDevicesTree(tree)", (ROOT / "frontend" / "src" / "ha-ops.js").read_text())

    def test_deleted_devices_table_keeps_grid_columns_aligned(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            server.write_state(
                {
                    "last_deleted_devices_generated_at": "2026-06-27T07:37:13+00:00",
                    "last_deleted_devices_count": 4,
                    "last_deleted_devices_rows": [
                        {
                            "id": "deleted-1",
                            "recovered_name": "Living Room Motion",
                            "recovered_manufacturer": "Aqara",
                            "recovered_model": "Motion sensor",
                            "recovered_model_id": "RTCGQ11LM",
                            "recovered_identifiers": [["mqtt", "zigbee2mqtt_0x00158d0001"]],
                            "source_commit": "0123456789abcdef0123456789abcdef01234567",
                            "source_path": "homeassistant/.storage/core.device_registry",
                        },
                        {
                            "id": "deleted-2",
                            "recovered_name": "Kitchen Button",
                        },
                        {
                            "id": "deleted-3",
                            "recovered_model": "Smart plug",
                            "recovered_model_id": "TS011F_plug_3",
                        },
                        {
                            "id": "deleted-4",
                            "recovered_manufacturer": "Tuya",
                        },
                    ],
                }
            )

            projection = self.client_state(server)
            self.assertEqual(len(projection["last_deleted_devices_rows"]), 4)
            self.assertEqual(projection["last_deleted_devices_rows"][0]["recovered_name"], "Living Room Motion")
            style = (ROOT / "app" / "static" / "ha-ops.css").read_text()
            self.assertIn("grid-template-columns: minmax(32ch, 1fr) minmax(18ch, 0.7fr) minmax(42ch, 1.4fr) minmax(34ch, 1.2fr)", style)
            self.assertIn(".deleted-device-header,", style)
            self.assertIn(".deleted-device-row", style)
            client = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn("renderHeaderCells", client)
            self.assertIn("renderRowCells", client)
            self.assertIn("deleted-device-cell-", client)


    def test_retained_devices_preview_explains_topic_only_cleanup(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_retained_devices_generated_at": "2026-05-22T12:00:00+00:00",
                    "last_retained_devices_rows": [
                        {
                            "selected": True,
                            "identifiers": ["mqtt", "zigbee2mqtt_0xabc123fffed45678"],
                            "name": "detached_button",
                            "manufacturer": "Example",
                            "model": "Battery button",
                            "retained_topics": [
                                "homeassistant/device_automation/0xabc123fffed45678/action_hold/config"
                            ],
                            "identity": "row-identity",
                        }
                    ],
                    "last_retained_devices_fingerprint": "retained-fingerprint",
                }
            )

            projection = self.client_state(server)
            self.assertEqual(projection["last_retained_devices_fingerprint"], "retained-fingerprint")
            self.assertEqual(projection["last_retained_devices_rows"][0]["identity"], "row-identity")
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn("TEXT.retainedPreviewNotice", source)
            self.assertIn("TEXT.retainedDeleteNotice", source)
            self.assertIn("renderRetainedDevicesTable(rows", source)

    def test_retained_devices_fingerprint_covers_topics_and_scanned_z2m_context(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            z2m = server.CONFIG_DIR / "zigbee2mqtt"
            storage.mkdir()
            z2m.mkdir()
            (storage / "core.device_registry").write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [
                                {
                                    "id": "stale-device",
                                    "identifiers": [["mqtt", "zigbee2mqtt_0xabc123fffed45678"]],
                                    "name": "Detached Button",
                                },
                            ]
                        }
                    }
                )
            )

            preview_a = server.app_context.registry_cleanup.build_stale_mqtt_discovery_preview(
                server.CONFIG_DIR,
                ["homeassistant/device_automation/0xabc123fffed45678/action_hold/config"],
            )
            preview_b = server.app_context.registry_cleanup.build_stale_mqtt_discovery_preview(
                server.CONFIG_DIR,
                ["homeassistant/device_automation/0xabc123fffed45678/action_double/config"],
            )
            (z2m / "state.json").write_text('[{"ieee_address":"0x0017880104abcd12"}]')
            preview_c = server.app_context.registry_cleanup.build_stale_mqtt_discovery_preview(
                server.CONFIG_DIR,
                ["homeassistant/device_automation/0xabc123fffed45678/action_hold/config"],
            )

            self.assertNotEqual(preview_a["fingerprint"], preview_b["fingerprint"])
            self.assertNotEqual(preview_a["fingerprint"], preview_c["fingerprint"])
            self.assertEqual(preview_a["device_registry_fingerprint"], preview_b["device_registry_fingerprint"])
            self.assertEqual(preview_a["device_registry_fingerprint"], preview_c["device_registry_fingerprint"])
            self.assertTrue(preview_a["candidates"][0]["identity"])

    def test_retained_devices_delete_rejects_stale_preview_identity_before_clearing_topics(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            cleared = []
            server._CTX.clear_retained_discovery_topic = cleared.append
            row_a = {
                "identity": "identity-a",
                "selected": True,
                "retained_topics": ["homeassistant/device_automation/0xaaaabbbbccccdddd/action_hold/config"],
            }
            row_b = {
                "identity": "identity-b",
                "selected": True,
                "retained_topics": ["homeassistant/device_automation/0xffffbbbbccccdddd/action_hold/config"],
            }
            server.write_state(
                {
                    "last_retained_devices_rows": [row_a],
                    "last_retained_devices_count": 1,
                    "last_retained_devices_fingerprint": "fingerprint-a",
                    "last_retained_devices_generated_at": "2026-08-31T10:00:00+00:00",
                }
            )
            submitted = {
                "candidate": ["identity-a"],
                "retained_preview_fingerprint": ["fingerprint-a"],
                "retained_preview_generated_at": ["2026-08-31T10:00:00+00:00"],
            }
            server.write_state(
                {
                    "last_retained_devices_rows": [row_b],
                    "last_retained_devices_count": 1,
                    "last_retained_devices_fingerprint": "fingerprint-b",
                    "last_retained_devices_generated_at": "2026-08-31T10:01:00+00:00",
                }
            )

            self.assertFalse(server._CTX.run_retained_devices_delete_job(submitted))
            state = server.read_state()
            self.assertEqual(cleared, [])
            self.assertIn("Retained devices preview changed. Run Check retained devices again.", state["last_message"])
            self.assertEqual(state["last_retained_devices_rows"], [row_b])

    def test_retained_devices_delete_uses_stable_identity_not_row_index(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            cleared = []
            server._CTX.clear_retained_discovery_topic = cleared.append
            server.write_state(
                {
                    "last_retained_devices_rows": [
                        {
                            "identity": "identity-a",
                            "selected": True,
                            "retained_topics": ["homeassistant/device_automation/0xaaaabbbbccccdddd/action_hold/config"],
                        }
                    ],
                    "last_retained_devices_count": 1,
                    "last_retained_devices_fingerprint": "fingerprint-a",
                    "last_retained_devices_generated_at": "2026-08-31T10:00:00+00:00",
                }
            )

            self.assertTrue(
                server._CTX.run_retained_devices_delete_job(
                    {
                        "candidate": ["identity-a"],
                        "retained_preview_fingerprint": ["fingerprint-a"],
                        "retained_preview_generated_at": ["2026-08-31T10:00:00+00:00"],
                    }
                )
            )
            self.assertEqual(cleared, ["homeassistant/device_automation/0xaaaabbbbccccdddd/action_hold/config"])

    def test_pending_deleted_cleanup_blocks_cleanup_jobs_http_and_websocket_dispatch(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"deleted_devices_pending_confirmation": True})

            job_cases = [
                ("retained preview", lambda: server._CTX.run_retained_devices_preview_job()),
                ("retained delete", lambda: server._CTX.run_retained_devices_delete_job({})),
            ]
            for label, action in job_cases:
                with self.subTest(boundary="job", label=label):
                    self.assertFalse(action())

            for route in ("/retained-devices-preview", "/retained-devices-delete"):
                with self.subTest(boundary="http", route=route):
                    response = self.post_json(server, route)
                    self.assertEqual(response.responses[-1], 409)

            scheduled = []

            def start_job(target, *args, **kwargs):
                scheduled.append(target.__name__)
                return True

            for command in ("retained_devices_preview", "retained_devices_delete"):
                with self.subTest(boundary="websocket", command=command):
                    result = server.web.dispatch_command(server.context(), command, start_job=start_job)
                    self.assertFalse(result["ok"])
            self.assertEqual(scheduled, [])

    def test_clear_stale_mqtt_discovery_topics_publishes_empty_retained_payloads(self):
        server = load_server()
        published = []

        cleared = server.app_context.registry_cleanup.clear_stale_mqtt_discovery_topics(
            [
                "homeassistant/device_automation/0xabc123fffed45678/action_hold/config",
                "homeassistant/device_automation/0xabc123fffed45678/action_double/config",
                "homeassistant/device_automation/0xabc123fffed45678/action_hold/config",
            ],
            published.append,
        )

        self.assertEqual(
            cleared,
            [
                "homeassistant/device_automation/0xabc123fffed45678/action_double/config",
                "homeassistant/device_automation/0xabc123fffed45678/action_hold/config",
            ],
        )
        self.assertEqual(published, cleared)

    def test_retained_mqtt_discovery_uses_direct_mosquitto_client(self):
        server = load_server()
        commands = []

        def run_command(command):
            commands.append(command)
            return subprocess.CompletedProcess(
                command,
                124,
                stdout="homeassistant/device_automation/0xabc123fffed45678/action_hold/config {}\n",
                stderr="",
            )

        topics = server.app_context.registry_cleanup.list_retained_discovery_topics(
            run_command,
            {"host": "mqtt.local", "port": 1884, "username": "ha-ops", "password": "secret"},
        )

        self.assertEqual(topics, ["homeassistant/device_automation/0xabc123fffed45678/action_hold/config"])
        command = commands[0]
        self.assertEqual(
            command,
            [
                "timeout",
                "8",
                "mosquitto_sub",
                "-h",
                "mqtt.local",
                "-p",
                "1884",
                "-u",
                "ha-ops",
                "-P",
                "secret",
                "-t",
                "homeassistant/#",
                "-v",
            ],
        )
        self.assertNotIn("docker", command)
        self.assertNotIn("/data/system_user.json", command)

    def test_retained_mqtt_cleanup_uses_direct_mosquitto_client(self):
        server = load_server()
        commands = []

        def run_command(command):
            commands.append(command)
            return subprocess.CompletedProcess(command, 0, stdout="", stderr="")

        server.app_context.registry_cleanup.publish_empty_retained_topic(
            run_command,
            "homeassistant/device_automation/0xabc123fffed45678/action_hold/config",
            {"host": "mqtt.local", "port": 1884, "username": "ha-ops", "password": "secret"},
        )

        command = commands[0]
        self.assertEqual(
            command,
            [
                "mosquitto_pub",
                "-h",
                "mqtt.local",
                "-p",
                "1884",
                "-u",
                "ha-ops",
                "-P",
                "secret",
                "-r",
                "-n",
                "-t",
                "homeassistant/device_automation/0xabc123fffed45678/action_hold/config",
            ],
        )
        self.assertNotIn("docker", command)
        self.assertNotIn("/data/system_user.json", command)

    def test_retained_mqtt_discovery_gets_credentials_from_supervisor_service(self):
        server = load_server()
        commands = []
        calls = []
        ctx = server.app_context.AppContext()
        ctx.call_supervisor = lambda method, path, payload=None: (
            calls.append((method, path)),
            {"host": "mqtt.local", "port": 1884, "username": "ha-ops", "password": "secret"},
        )[1]
        ctx.run_command = lambda command, env=None, cwd=None: (
            commands.append(command),
            subprocess.CompletedProcess(command, 124, stdout="", stderr=""),
        )[1]

        ctx.list_retained_discovery_topics()

        self.assertEqual(calls, [("GET", "/services/mqtt")])
        self.assertIn("-u", commands[0])
        self.assertIn("ha-ops", commands[0])

    def test_retained_mqtt_service_errors_are_explicit(self):
        server = load_server()

        with self.assertRaisesRegex(RuntimeError, "No access to mqtt service"):
            server.app_context.supervisor.mqtt_service(
                lambda method, path: {"result": "error", "message": "No access to mqtt service!"}
            )

    def test_addon_declares_mqtt_service_dependency(self):
        config = (ROOT / "config.yaml").read_text(encoding="utf-8")

        self.assertIn("services:", config)
        self.assertIn("  - mqtt:need", config)

    def test_addon_declares_homeassistant_api_access(self):
        config = (ROOT / "config.yaml").read_text(encoding="utf-8")
        readme = (ROOT / "README.md").read_text(encoding="utf-8")

        self.assertIn("hassio_api: true", config)
        self.assertIn("homeassistant_api: true", config)
        self.assertIn("docker_api: true", config)
        self.assertIn("Docker API capability is broad", readme)
        self.assertIn("/system/df", readme)


    def test_running_action_log_does_not_add_duplicate_context_details(self):
        jobs_source = (ROOT / "app" / "jobs.py").read_text()

        duplicate_detail_keys = [
            "detail.checking_deleted_devices",
            "detail.checking_internal_ids",
            "detail.checking_retained_devices",
            "detail.resetting_git_state",
        ]
        for key in duplicate_detail_keys:
            with self.subTest(key=key):
                self.assertNotIn(key, jobs_source)


    def test_deleted_devices_preview_log_keeps_check_before_result(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            server.write_state(
                {
                    "last_save_preview": "stale save preview",
                    "last_save_diff": "stale save diff",
                    "last_save_diff_generated_at": "old",
                    "last_diff": "stale apply diff",
                    "last_diff_generated_at": "old",
                }
            )

            self.assertTrue(server.run_deleted_devices_preview_job())
            state = server.read_state()
            page = server.web.render_page(server.context())

            self.assertEqual(state["last_save_preview"], "")
            self.assertEqual(state["last_save_diff"], "")
            self.assertIsNone(state["last_save_diff_generated_at"])
            self.assertEqual(state["last_diff"], "")
            self.assertIsNone(state["last_diff_generated_at"])
            self.assertNotIn("Save Preview", page)
            self.assertNotIn("stale save diff", page)
            self.assertEqual(state["last_message"], "Found 0 deleted devices.")
            self.assertEqual(
                state["last_details"],
                [
                    "Checking Home Assistant deleted devices and entities.",
                    "Found 0 deleted devices.",
                ],
            )
            self.assertNotIn("Checking deleted_devices.", state["last_details"])
            projected = self.client_state(server)
            self.assertLess(
                projected["last_details"].index("Checking Home Assistant deleted devices and entities."),
                projected["last_details"].index("Found 0 deleted devices."),
            )

    def test_log_appends_message_after_details(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_status": "success",
                    "last_action": "synthetic",
                    "last_message": "Finished.",
                    "last_details": ["Step 1.", "Step 2."],
                }
            )

            state = server.read_state()

            self.assertEqual(state["last_details"], ["Step 1.", "Step 2.", "Finished."])
            self.assertEqual(self.client_state(server)["last_details"], state["last_details"])
            self.assertIn('this.state.last_details?.at(-1) !== this.state.last_message',
                          (ROOT / "frontend" / "src" / "ha-ops.js").read_text())

    def test_log_appends_running_message_after_details(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_status": "running",
                    "last_action": "synthetic",
                    "last_message": "Preparing HA to Git save.",
                    "last_details": ["Using branch main."],
                }
            )

            state = server.read_state()

            self.assertEqual(state["last_details"], ["Using branch main.", "Preparing HA to Git save."])
            self.assertEqual(self.client_state(server)["last_details"], state["last_details"])
            self.assertIn('this.state.last_details?.at(-1) !== this.state.last_message',
                          (ROOT / "frontend" / "src" / "ha-ops.js").read_text())

    def test_add_detail_keeps_action_message_separate_from_details(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_status": "running",
                    "last_message": "Checking HA changes after Git → HA; Git unchanged.",
                    "last_details": [],
                }
            )
            details = []

            server.context().add_detail(details, "Committed pending Internal IDs migration changes to Git: abc123.")
            state = server.read_state()

            self.assertEqual(
                state["last_message"],
                "Checking HA changes after Git → HA; Git unchanged.",
            )
            self.assertEqual(state["last_details"], ["Committed pending Internal IDs migration changes to Git: abc123."])

    def test_add_detail_does_not_restore_running_after_terminal_status(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_status": "success",
                    "last_message": "Save preview finished successfully.",
                    "last_details": ["Pushed to origin/ha-ops/base."],
                }
            )
            details = ["Pushed to origin/ha-ops/base."]

            server.context().add_detail(details, "Late detail from completed save preview.")
            state = server.read_state()

            self.assertEqual(state["last_status"], "success")
            self.assertEqual(
                state["last_details"],
                ["Pushed to origin/ha-ops/base.", "Late detail from completed save preview."],
            )


    def test_approve_deleted_devices_clears_array_with_core_stopped(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "version": 1,
                        "minor_version": 12,
                        "key": "core.device_registry",
                        "data": {
                            "devices": [{"id": "live"}],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        },
                    }
                )
            )
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")
            logs = []
            server.log = lambda message: logs.append(message)

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())

            data = json.loads(registry_path.read_text())
            self.assertEqual(data["data"]["deleted_devices"], [])
            self.assertEqual(data["data"]["devices"], [{"id": "live"}])
            self.assertEqual(events, ["stop", "start"])
            state = server.read_state()
            self.assertEqual(state["last_deleted_devices_count"], 0)
            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertTrue(Path(state["deleted_devices_rollback_path"]).exists())


    def test_deleted_devices_preview_includes_mixed_deleted_registry_entries(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(
                json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "device-1", "name": "Old Button"}]}})
            )
            (storage / "core.entity_registry").write_text(
                json.dumps({"data": {"entities": [], "deleted_entities": [{"id": "entity-1", "entity_id": "sensor.philips_1_lqi"}]}})
            )

            self.assertTrue(server.run_deleted_devices_preview_job())
            state = server.read_state()
            self.assertEqual(state["last_deleted_devices_count"], 2)
            self.assertIn("Old Button", state["last_deleted_devices_preview"])
            self.assertIn("sensor.philips_1_lqi", state["last_deleted_devices_preview"])

    def test_deleted_devices_preview_builds_semantic_tree_with_context_groups(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.area_registry").write_text(json.dumps({"data": {"areas": [{"id": "kitchen", "name": "Kitchen"}]}}))
            (storage / "core.device_registry").write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [{"id": "live-device"}],
                            "deleted_devices": [
                                {"id": "device-1", "name": "Old Button", "manufacturer": "Example", "model": "Button", "area_id": "kitchen"}
                            ],
                        }
                    }
                )
            )
            (storage / "core.entity_registry").write_text(
                json.dumps(
                    {
                        "data": {
                            "entities": [{"id": "active-1", "entity_id": "sensor.old_battery", "device_id": "device-1"}],
                            "deleted_entities": [
                                {"id": "entity-1", "entity_id": "sensor.old_action", "device_id": "device-1"},
                                {"id": "entity-2", "entity_id": "sensor.orphan"},
                            ],
                        }
                    }
                )
            )

            self.assertTrue(server.run_deleted_devices_preview_job())
            tree = server.read_state()["last_deleted_devices_tree"]

            self.assertEqual(tree["device_groups"][0]["device"]["label"], "Old Button")
            self.assertEqual(tree["device_groups"][0]["device"]["manufacturer"], "Example")
            self.assertEqual(tree["device_groups"][0]["device"]["area"], "Kitchen")
            self.assertEqual(tree["device_groups"][0]["deleted_entities"][0]["entity_id"], "sensor.old_action")
            self.assertEqual(tree["device_groups"][0]["active_entities"][0]["entity_id"], "sensor.old_battery")
            self.assertEqual(tree["orphan_entity_groups"][0]["deleted_entities"][0]["entity_id"], "sensor.orphan")

    def test_deleted_devices_preview_infers_missing_entity_device_links_from_unique_prefix(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.area_registry").write_text(json.dumps({"data": {"areas": [{"id": "kitchen", "name": "Kitchen"}]}}))
            (storage / "core.device_registry").write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [
                                {
                                    "id": "b31f14db9f048950d3525ebb1f34ed93",
                                    "identifiers": [["hassio", "61804cda_old_zigbee2mqtt"]],
                                },
                                {"id": "mosquitto-app", "identifiers": [["hassio", "61804cda_mosquitto"]]},
                                {"id": "physical-z2m", "identifiers": [["mqtt", "zigbee2mqtt_0x00124B000000ABCD"]]},
                                {
                                    "id": "kitchen_presence",
                                    "name": "kitchen_presence",
                                    "area_id": "kitchen",
                                    "identifiers": [["zha", "a4:c1:38:a3:71:09:9d:d7"]],
                                },
                            ],
                        }
                    }
                )
            )
            (storage / "core.entity_registry").write_text(
                json.dumps(
                    {
                        "data": {
                            "entities": [],
                            "deleted_entities": [
                                {"id": "entity-z2m", "entity_id": "binary_sensor.zigbee2mqtt_running", "device_id": "b31f14db9f048950d3525ebb1f34ed93"},
                                {"id": "entity-physical-z2m", "entity_id": "sensor.unlinked_physical", "device_id": "stale-device-id", "unique_id": "z2m_0x00124B000000aBcD_lqi"},
                                {"id": "entity-kitchen", "entity_id": "binary_sensor.kitchen_presence_occupancy"},
                                {"id": "entity-kitchen-rc-battery", "entity_id": "sensor.kitchen_rc_battery"},
                                {"id": "entity-kitchen-rc-lq", "entity_id": "sensor.kitchen_rc_linkquality"},
                                {
                                    "id": "entity-tze-rssi",
                                    "entity_id": "sensor.tze204_qasjif9e_ts0601_rssi",
                                    "unique_id": "a4:c1:38:a3:71:09:9d:d7-1-0-rssi",
                                },
                                {
                                    "id": "entity-tze-lqi",
                                    "entity_id": "sensor.tze204_qasjif9e_ts0601_lqi",
                                    "unique_id": "a4:c1:38:a3:71:09:9d:d7-1-0-lqi",
                                },
                                {"id": "entity-orphan", "entity_id": "sensor.unrelated_orphan"},
                            ],
                        }
                    }
                )
            )

            server.get_installed_addons = lambda: [{"slug": "new_zigbee2mqtt", "name": "Zigbee2MQTT"}]
            self.assertTrue(server.run_deleted_devices_preview_job())
            tree = server.read_state()["last_deleted_devices_tree"]
            groups_by_id = {group["device"]["id"]: group for group in tree["device_groups"]}

            self.assertEqual(groups_by_id["b31f14db9f048950d3525ebb1f34ed93"]["device"]["label"], "OLD Zigbee2MQTT")
            self.assertEqual(groups_by_id["b31f14db9f048950d3525ebb1f34ed93"]["device"]["manufacturer"], "App")
            self.assertEqual(groups_by_id["b31f14db9f048950d3525ebb1f34ed93"]["device"]["model"], "Supervisor")
            self.assertEqual(groups_by_id["b31f14db9f048950d3525ebb1f34ed93"]["presentation_reason"], {"kind": "previous_zigbee2mqtt_app", "old_slug": "old_zigbee2mqtt", "current_slug": "new_zigbee2mqtt"})
            self.assertEqual(groups_by_id["b31f14db9f048950d3525ebb1f34ed93"]["deleted_entities"][0]["entity_id"], "binary_sensor.zigbee2mqtt_running")
            self.assertEqual(groups_by_id["mosquitto-app"]["device"]["label"], "Mosquitto")
            self.assertNotIn("presentation_reason", groups_by_id["mosquitto-app"])
            self.assertEqual(groups_by_id["physical-z2m"]["deleted_entities"], [])
            dangling = next(group for group in tree["orphan_entity_groups"] if group["device_id"] == "stale-device-id")
            self.assertEqual(dangling["deleted_entities"][0]["entity_id"], "sensor.unlinked_physical")
            self.assertEqual(groups_by_id["kitchen_presence"]["device"]["label"], "Kitchen Presence")
            self.assertEqual(
                [entity["entity_id"] for entity in groups_by_id["kitchen_presence"]["deleted_entities"]],
                [
                    "binary_sensor.kitchen_presence_occupancy",
                    "sensor.tze204_qasjif9e_ts0601_rssi",
                    "sensor.tze204_qasjif9e_ts0601_lqi",
                ],
            )
            self.assertEqual(groups_by_id["kitchen_presence"]["device"]["area"], "Kitchen")
            self.assertEqual(groups_by_id["kitchen_rc"]["device"]["model"], "")
            self.assertEqual(
                [entity["entity_id"] for entity in groups_by_id["kitchen_rc"]["deleted_entities"]],
                ["sensor.kitchen_rc_battery", "sensor.kitchen_rc_linkquality"],
            )
            self.assertNotIn("tze204_qasjif9e_ts0601", groups_by_id)
            self.assertEqual(tree["orphan_entity_groups"][0]["deleted_entities"][0]["entity_id"], "sensor.unrelated_orphan")

    def test_deleted_devices_unique_id_ieee_link_requires_one_unambiguous_complete_token(self):
        registry_cleanup = load_server().app_context.registry_cleanup
        device_data = {
            "data": {
                "devices": [],
                "deleted_devices": [
                    {"id": "good", "identifiers": [["mqtt", "zigbee2mqtt_0x00124B000000ABCD"]]},
                    {"id": "duplicate-a", "identifiers": [["mqtt", "zigbee2mqtt_0x00124B000000EEEE"]]},
                    {"id": "duplicate-b", "identifiers": [["mqtt", "zigbee2mqtt_0x00124B000000EEEE"]]},
                ],
            }
        }
        entity_data = {
            "data": {
                "entities": [],
                "deleted_entities": [
                    {"id": "valid", "entity_id": "sensor.valid", "unique_id": "z2m_0x00124B000000aBcD_lqi"},
                    {"id": "long", "entity_id": "sensor.long", "unique_id": "z2m_0x00124B000000ABCD0"},
                    {"id": "prefix", "entity_id": "sensor.prefix", "unique_id": "az2m0x00124B000000ABCD"},
                    {"id": "two", "entity_id": "sensor.two", "unique_id": "0x00124B000000ABCD_0x00124B000000ABCD"},
                    {"id": "duplicate", "entity_id": "sensor.duplicate", "unique_id": "z2m_0x00124B000000EEEE_lqi"},
                ],
            }
        }

        tree = registry_cleanup.build_deleted_devices_tree_from_data(device_data, entity_data, {"data": {"areas": []}})
        groups = {group["device"]["id"]: group for group in tree["device_groups"]}
        self.assertEqual([entity["id"] for entity in groups["good"]["deleted_entities"]], ["valid"])
        orphan_ids = {entity["id"] for group in tree["orphan_entity_groups"] for entity in group["deleted_entities"]}
        self.assertEqual(orphan_ids, {"long", "prefix", "two", "duplicate"})

    def test_deleted_devices_preview_rejects_non_array_consumed_registry_paths(self):
        cases = [
            ("core.device_registry", {"data": {"devices": {}, "deleted_devices": []}}, "data.devices must be an array"),
            ("core.device_registry", {"data": {"devices": [], "deleted_devices": {}}}, "data.deleted_devices must be an array"),
            ("core.entity_registry", {"data": {"entities": {}, "deleted_entities": []}}, "data.entities must be an array"),
            ("core.entity_registry", {"data": {"entities": [], "deleted_entities": {}}}, "data.deleted_entities must be an array"),
            ("core.area_registry", {"data": {"areas": {}}}, "data.areas must be an array"),
        ]
        for registry_name, bad_payload, expected in cases:
            with self.subTest(registry_name=registry_name, expected=expected):
                server = load_server()
                with tempfile.TemporaryDirectory() as tmp:
                    root = Path(tmp)
                    self.configure_paths(server, root)
                    storage = server.CONFIG_DIR / ".storage"
                    storage.mkdir()
                    (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "old"}]}}))
                    (storage / "core.entity_registry").write_text(json.dumps({"data": {"entities": [], "deleted_entities": []}}))
                    (storage / "core.area_registry").write_text(json.dumps({"data": {"areas": []}}))
                    (storage / registry_name).write_text(json.dumps(bad_payload))

                    self.assertFalse(server.run_deleted_devices_preview_job())
                    state = server.read_state()

                    self.assertIn(expected, state["last_message"])
                    self.assertIsNone(state["last_deleted_devices_tree"])
                    self.assertIsNone(state["last_deleted_devices_fingerprint"])

    def test_server_pending_deleted_devices_render_uses_semantic_tree_not_raw_diff(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "device-1", "name": "Old Button"}]}}))
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            projection = self.client_state(server)
            self.assertTrue(projection["deleted_devices_pending_confirmation"])
            self.assertIn("Old Button", json.dumps(projection["deleted_devices_pending_tree"]))
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn("renderDeletedDevicesTree(pendingTree, true)", source)
            self.assertIn("<ha-ops-pending-raw-diff>", source)


    def test_deleted_entities_fingerprint_blocks_stale_delete_before_core_stop(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            entity_path = storage / "core.entity_registry"
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [{"id": "entity-1", "entity_id": "sensor.old"}]}}))
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")

            self.assertTrue(server.run_deleted_devices_preview_job())
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [{"id": "entity-2", "entity_id": "sensor.new"}]}}))

            self.assertFalse(server.run_deleted_devices_delete_job())
            self.assertEqual(events, [])
            self.assertIn("changed since preview", server.read_state()["last_message"])

    def test_confirm_deleted_entities_keeps_pending_when_removed_entity_returns(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            entity_path = storage / "core.entity_registry"
            entity = {"id": "entity-1", "entity_id": "sensor.philips_1_lqi"}
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [entity]}}))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [entity]}}))

            self.assertFalse(server.run_deleted_devices_confirm_job())
            self.assertTrue(server.read_state()["deleted_devices_pending_confirmation"])
            self.assertIn("returned", server.read_state()["last_message"])

    def test_revert_deleted_entities_preserves_new_entity_tombstones(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            entity_path = storage / "core.entity_registry"
            old = {"id": "entity-1", "entity_id": "sensor.philips_1_lqi"}
            new = {"id": "entity-2", "entity_id": "sensor.new_lqi"}
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [old]}}))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [new]}}))
            self.assertTrue(server.run_deleted_devices_revert_job())
            self.assertEqual(json.loads(entity_path.read_text())["data"]["deleted_entities"], [new, old])

    def test_deleted_entities_write_failure_restores_devices_and_keeps_no_pending_cleanup(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            device_path = storage / "core.device_registry"
            original_devices = {"data": {"devices": [], "deleted_devices": [{"id": "device-1"}]}}
            original_entities = {"data": {"entities": [], "deleted_entities": [{"id": "entity-1", "entity_id": "sensor.old"}]}}
            device_path.write_text(json.dumps(original_devices))
            entity_path = storage / "core.entity_registry"
            entity_path.write_text(json.dumps(original_entities))
            server.core_stop = lambda: None
            server.core_start = lambda: None
            self.assertTrue(server.run_deleted_devices_preview_job())

            registry_cleanup = server.app_context.registry_cleanup
            original_replace = registry_cleanup.os.replace

            def fail_entity_replace(source, destination):
                if Path(destination) == entity_path:
                    raise OSError("entity replace failed")
                return original_replace(source, destination)

            registry_cleanup.os.replace = fail_entity_replace
            try:
                self.assertFalse(server.run_deleted_devices_delete_job())
            finally:
                registry_cleanup.os.replace = original_replace

            self.assertEqual(json.loads(device_path.read_text()), original_devices)
            self.assertEqual(json.loads(entity_path.read_text()), original_entities)
            state = server.read_state()
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertIsNone(state["deleted_devices_rollback_path"])
            self.assertEqual(list(storage.glob(".*.deleted-entries.*")), [])

    def test_deleted_entities_write_and_device_compensation_failure_keeps_manual_recovery(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            device_path = storage / "core.device_registry"
            device_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "device-1"}]}}))
            entity_path = storage / "core.entity_registry"
            entity_path.write_text(json.dumps({"data": {"entities": [], "deleted_entities": [{"id": "entity-1", "entity_id": "sensor.old"}]}}))
            server.core_stop = lambda: None
            server.core_start = lambda: None
            self.assertTrue(server.run_deleted_devices_preview_job())

            registry_cleanup = server.app_context.registry_cleanup
            original_replace = registry_cleanup.os.replace

            def fail_entity_and_device_compensation(source, destination):
                source = Path(source)
                destination = Path(destination)
                if destination == entity_path:
                    raise OSError("entity replace failed")
                if destination == device_path and source.name.endswith(".deleted-entries.restore.tmp"):
                    raise OSError("device compensation failed")
                return original_replace(source, destination)

            registry_cleanup.os.replace = fail_entity_and_device_compensation
            try:
                self.assertFalse(server.run_deleted_devices_delete_job())
            finally:
                registry_cleanup.os.replace = original_replace

            state = server.read_state()
            rollback_path = Path(state["deleted_devices_rollback_path"])
            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertTrue(rollback_path.exists())
            self.assertIn("Manual recovery is required", state["last_message"])
            self.assertTrue(any("Context: error_type=" in detail for detail in state["last_details"]))
            self.assertNotIn("device compensation failed", "\n".join(state["last_details"]))

    def test_deleted_entities_absent_and_legacy_rollback_leave_entity_registry_untouched(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            device_path = storage / "core.device_registry"
            device_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "device-1"}]}}))
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertEqual(server.read_state()["last_deleted_devices_count"], 1)
            self.assertFalse((storage / "core.entity_registry").exists())
            self.assertTrue(server.run_deleted_devices_delete_job())
            self.assertFalse((storage / "core.entity_registry").exists())

            rollback = root / "work" / "deleted-devices-rollback" / "core.device_registry"
            rollback.parent.mkdir(parents=True)
            rollback.write_text(json.dumps({"data": {"deleted_devices": [{"id": "device-1"}]}}))
            entity_path = storage / "core.entity_registry"
            entity_path.write_text(json.dumps({"data": {"deleted_entities": [{"id": "entity-current"}]}}))
            status = server._CTX.deleted_devices_cleanup_status(str(rollback))
            self.assertEqual(status["removed"], 1)
            self.assertNotIn("deleted_entities before cleanup", server._CTX.deleted_devices_pending_diff(str(rollback)))
            server.write_state(
                {
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(rollback),
                    "deleted_devices_applied_fingerprint": None,
                }
            )
            self.assertTrue(server.run_deleted_devices_confirm_job())
            self.assertEqual(json.loads(entity_path.read_text())["data"]["deleted_entities"], [{"id": "entity-current"}])


    def test_deleted_devices_delete_preflight_does_not_scan_git_history(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            server.get_installed_addons = lambda: []
            storage = server.CONFIG_DIR / ".storage"
            self.write_device_registry_file(storage / "core.device_registry", deleted_devices=[{"id": "deleted-1"}])
            server.OPTIONS_PATH.write_text(json.dumps({"repo_path": "ha-config", "apply_path": "homeassistant", "require_fresh_backup": False}))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            server.context().deleted_devices_history_context=mock.Mock(side_effect=AssertionError("delete must not scan history"))
            calls = []

            def fail_on_history(command, env=None, cwd=None, timeout=None):
                calls.append(command)
                if command[:2] == ["git", "log"] or command[:2] == ["git", "show"]:
                    raise AssertionError("delete preflight scanned git history")
                return subprocess.run(command, cwd=cwd, env=env, text=True, capture_output=True, check=False, timeout=timeout)

            server.run_command = fail_on_history

            self.assertTrue(server.run_deleted_devices_delete_job(),server.read_state()["last_message"])
            server.context().deleted_devices_history_context.assert_not_called()
            self.assertFalse([command for command in calls if command[:2] in (["git", "log"], ["git", "show"])])

    def test_recovered_deleted_device_rows_clear_with_display_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_deleted_devices_preview": "old",
                    "last_deleted_devices_rows": [{"id": "deleted-1", "recovered_name": "living_room_xmas_train"}],
                    "last_deleted_devices_count": 1,
                    "last_deleted_devices_fingerprint": "fingerprint",
                    "last_deleted_devices_generated_at": "2026-05-16T12:00:00+00:00",
                }
            )

            server.clear_display_state()
            state = server.read_state()

            self.assertEqual(state["last_deleted_devices_rows"], [])
            self.assertEqual(state["last_deleted_devices_preview"], "")

    def test_confirm_deleted_devices_discards_rollback(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            rollback_path = Path(server.read_state()["deleted_devices_rollback_path"])

            self.assertTrue(server.run_deleted_devices_confirm_job())
            state = server.read_state()

            self.assertFalse(rollback_path.exists())
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertIsNone(state["deleted_devices_rollback_path"])

    def test_revert_deleted_devices_restores_rollback(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {
                "data": {
                    "devices": [],
                    "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                }
            }
            registry_path.write_text(json.dumps(original))
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            self.assertEqual(json.loads(registry_path.read_text())["data"]["deleted_devices"], [])
            rollback_path = Path(server.read_state()["deleted_devices_rollback_path"])

            self.assertTrue(server.run_deleted_devices_revert_job())
            state = server.read_state()

            self.assertEqual(json.loads(registry_path.read_text()), original)
            self.assertEqual(events, ["stop", "start", "stop", "start"])
            self.assertFalse(rollback_path.exists())
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertEqual(state["last_deleted_devices_count"], 1)

    def test_failed_deleted_devices_start_reverts_cleanup(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {
                "data": {
                    "devices": [],
                    "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                }
            }
            registry_path.write_text(json.dumps(original))
            events = []
            server.core_stop = lambda: events.append("stop")
            start_calls = {"count": 0}

            def start_fails_then_succeeds():
                events.append("start")
                start_calls["count"] += 1
                if start_calls["count"] == 1:
                    raise RuntimeError("start failed")

            server.core_start = start_fails_then_succeeds

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertFalse(server.run_deleted_devices_delete_job())
            state = server.read_state()

            self.assertEqual(json.loads(registry_path.read_text()), original)
            self.assertEqual(events, ["stop", "start", "start"])
            self.assertFalse(state.get("deleted_devices_pending_confirmation", False))
            self.assertEqual(state["last_deleted_devices_count"], 1)
            self.assertIn("Old Button", state["last_deleted_devices_preview"])
            self.assertIn("error_type=RuntimeError", state["last_message"])
            self.assertNotIn("start failed", state["last_message"])

    def test_refresh_clears_deleted_devices_preview_without_pending_cleanup(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            server.write_state(
                {
                    "last_deleted_devices_preview": "deleted_devices entries to remove (1):\n- Old Button",
                    "last_deleted_devices_count": 1,
                    "last_deleted_devices_fingerprint": "fingerprint",
                    "last_deleted_devices_generated_at": "2026-05-16T12:00:00+00:00",
                }
            )

            server.clear_display_state()
            state = server.read_state()
            page = server.web.render_page(server.context())

            self.assertEqual(state["last_deleted_devices_preview"], "")
            self.assertEqual(state["last_deleted_devices_rows"], [])
            self.assertEqual(state["last_deleted_devices_count"], 0)
            self.assertIsNone(state["last_deleted_devices_fingerprint"])
            self.assertIsNone(state["last_deleted_devices_generated_at"])
            body_markup = page.split("<script>", 1)[0]
            self.assertNotIn("Deletion of deleted_devices Preview", body_markup)
            self.assertNotIn("Approve Deletion", body_markup)

    def test_refresh_preserves_deleted_devices_preview_during_pending_cleanup(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            server.write_state(
                {
                    "last_deleted_devices_preview": "No deleted_devices entries found.",
                    "last_deleted_devices_rows": [],
                    "last_deleted_devices_count": 0,
                    "last_deleted_devices_fingerprint": "after",
                    "last_deleted_devices_generated_at": "2026-05-16T12:00:00+00:00",
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": "/tmp/rollback",
                    "deleted_devices_rollback_fingerprint": "before",
                    "deleted_devices_applied_fingerprint": "after",
                }
            )

            server.clear_display_state()
            state = server.read_state()
            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertEqual(state["last_deleted_devices_fingerprint"], "after")
            self.assertEqual(state["deleted_devices_rollback_path"], "/tmp/rollback")
            projection = self.client_state(server)
            self.assertTrue(projection["deleted_devices_pending_confirmation"])
            self.assertTrue(projection["deleted_devices_pending_tree_error"])
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn("TEXT.confirmChanges", source)
            self.assertIn("TEXT.revertDeletedDevices", source)

    def test_pending_deleted_devices_cleanup_renders_decision_log_not_error(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.get_installed_addons = lambda: []
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-2", "name": "New Deleted Button"}],
                        }
                    }
                )
            )
            rollback_path = root / "work" / "deleted-devices-rollback" / "core.device_registry"
            rollback_path.parent.mkdir(parents=True)
            rollback_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            server.write_state(
                {
                    "last_status": "error",
                    "last_action": "deleted_devices_revert",
                    "last_message": "Registry entries changed after deletion. Review manually before reverting.",
                    "last_details": [],
                    "last_deleted_devices_preview": "No deleted_devices entries found.",
                    "last_deleted_devices_rows": [],
                    "last_deleted_devices_count": 0,
                    "last_deleted_devices_fingerprint": "after",
                    "last_deleted_devices_generated_at": "2026-05-16T12:00:00+00:00",
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(rollback_path),
                    "deleted_devices_rollback_fingerprint": "before",
                    "deleted_devices_applied_fingerprint": "after",
                }
            )

            projection = self.client_state(server)
            self.assertTrue(projection["deleted_devices_pending_confirmation"])
            self.assertEqual(projection["last_status"], "error")
            self.assertIn("Old Button", json.dumps(projection["deleted_devices_pending_tree"]))
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn('const status = pending ? "pending decision"', source)
            self.assertIn("renderDeletedDevicesTree(pendingTree, true)", source)
            self.assertIn("TEXT.deletedDevicesPendingNotice", source)

    def test_pending_deleted_devices_cleanup_blocks_check_and_delete(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            projection = self.client_state(server)
            self.assertTrue(projection["deleted_devices_pending_confirmation"])
            source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
            self.assertIn('disabled: controlsBlocked', source)
            self.assertIn('this.actionButton("deleted_devices_confirm"', source)
            self.assertIn('this.actionButton("deleted_devices_revert"', source)
            self.assertFalse(server.run_deleted_devices_preview_job())
            self.assertIn("pending deleted devices cleanup", server.read_state()["last_message"])
            self.assertFalse(server.run_deleted_devices_delete_job())
            self.assertIn("pending deleted devices cleanup", server.read_state()["last_message"])


    def test_failed_deleted_devices_preview_clears_old_approval(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "last_deleted_devices_preview": "old",
                    "last_deleted_devices_count": 1,
                    "last_deleted_devices_fingerprint": "old",
                    "last_deleted_devices_generated_at": "2026-05-16T12:00:00+00:00",
                }
            )

            self.assertFalse(server.run_deleted_devices_preview_job())
            state = server.read_state()

            self.assertEqual(state["last_deleted_devices_preview"], "")
            self.assertEqual(state["last_deleted_devices_count"], 0)
            self.assertIsNone(state["last_deleted_devices_fingerprint"])
            self.assertIsNone(state["last_deleted_devices_generated_at"])

    def test_stale_deleted_devices_fingerprint_fails_before_core_stop(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")

            self.assertTrue(server.run_deleted_devices_preview_job())
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-2", "name": "New Old Button"}],
                        }
                    }
                )
            )

            self.assertFalse(server.run_deleted_devices_delete_job())

            self.assertEqual(events, [])
            self.assertIn("changed since preview", server.read_state()["last_message"])

    def test_deleted_devices_stale_backup_requires_one_exact_acknowledgement(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            server.OPTIONS_PATH.write_text(json.dumps({
                "require_fresh_backup": True, "create_ha_backup": False,
                "backup_max_age_hours": 24,
            }))
            registry = server.CONFIG_DIR / ".storage" / "core.device_registry"
            self.write_device_registry_file(registry, deleted_devices=[{"id": "deleted-1"}])
            server.latest_system_backup_status = lambda options=None: {
                "available": True, "refusal_reason": "stale", "stale": True,
                "max_age_hours": 24, "message": "Old system backup",
            }
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertFalse(server.run_deleted_devices_delete_job())
            state = self.client_state(server)
            refusal = state["deleted_devices_backup_refusal"]
            self.assertEqual(events, [])
            self.assertEqual(refusal["fingerprint"], state["last_deleted_devices_fingerprint"])
            self.assertIn("No fresh system backup", refusal["message"])

            approval = {
                "backup_ack": True, "refusal_id": refusal["refusal_id"],
                "fingerprint": refusal["fingerprint"], "generated_at": refusal["generated_at"],
            }
            self.assertFalse(server.run_deleted_devices_delete_job({**approval, "refusal_id": "wrong"}))
            self.assertEqual(events, [])
            self.assertIsNone(server.read_state()["deleted_devices_backup_refusal"])

            self.assertFalse(server.run_deleted_devices_delete_job())
            refusal = server.read_state()["deleted_devices_backup_refusal"]
            approval.update(refusal_id=refusal["refusal_id"])
            self.assertTrue(server.run_deleted_devices_delete_job(approval))
            self.assertEqual(events, ["stop", "start"])
            state = server.read_state()
            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertIsNone(state["deleted_devices_backup_refusal"])
            self.assertIn("acknowledged for this cleanup attempt only", " ".join(state["last_details"]))

    def test_deleted_devices_backup_acknowledgement_expires_with_policy_or_restart(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": True, "create_ha_backup": False}))
            self.write_device_registry_file(server.CONFIG_DIR / ".storage" / "core.device_registry",
                                            deleted_devices=[{"id": "deleted-1"}])
            server.latest_system_backup_status = lambda options=None: {
                "available": True, "refusal_reason": "missing", "stale": True,
                "max_age_hours": 24, "message": "No system Home Assistant backups found.",
            }
            server.core_stop = mock.Mock()
            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertFalse(server.run_deleted_devices_delete_job())
            refusal = server.read_state()["deleted_devices_backup_refusal"]
            approval = {"backup_ack": True, "refusal_id": refusal["refusal_id"],
                        "fingerprint": refusal["fingerprint"], "generated_at": refusal["generated_at"]}
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": True, "create_ha_backup": False,
                                                       "backup_max_age_hours": 12}))
            self.assertFalse(server.run_deleted_devices_delete_job(approval))
            self.assertIn("acknowledgement changed", server.read_state()["last_message"])
            server.core_stop.assert_not_called()

            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": True, "create_ha_backup": False}))
            self.assertFalse(server.run_deleted_devices_delete_job())
            self.assertIsNotNone(server.read_state()["deleted_devices_backup_refusal"])
            server.context().operation_store.begin_repair()
            self.assertIsNone(server.read_state()["deleted_devices_backup_refusal"])

    def test_deleted_devices_web_command_passes_exact_backup_acknowledgement_to_job(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            approval = {"backup_ack": True, "refusal_id": "one-use-token",
                        "fingerprint": "preview-fingerprint", "generated_at": "preview-time"}
            scheduled = []
            result = server.web.dispatch_command(server.context(), "deleted_devices_delete", {
                "command_id": str(uuid.uuid4()),
                "generation": server.read_state()["operation_generation"],
                "payload": approval,
            }, start_job=lambda target, *args, **kwargs: scheduled.append((target.__name__, args)) or True)
            self.assertTrue(result["ok"])
            self.assertEqual(scheduled, [("run_deleted_devices_delete_job", (approval,))])

    def test_deleted_devices_web_backup_refusal_is_safe_and_can_continue(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": True, "create_ha_backup": False}))
            self.write_device_registry_file(server.CONFIG_DIR / ".storage" / "core.device_registry",
                                            deleted_devices=[{"id": "deleted-1"}])
            server.latest_system_backup_status = lambda options=None: {
                "available": True, "refusal_reason": "stale", "stale": True,
                "max_age_hours": 24, "message": "Old system backup",
            }
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")
            self.assertTrue(server.run_deleted_devices_preview_job())
            with mock.patch.object(server.web, "start_background", side_effect=lambda task: task()):
                def send(payload):
                    return server.web.dispatch_command(server.context(), "deleted_devices_delete", {
                        "command_id": str(uuid.uuid4()),
                        "generation": server.read_state()["operation_generation"],
                        "payload": payload,
                    })

                self.assertTrue(send({})["ok"])
                state = server.read_state()
                self.assertIsNone(state["active_operation"])
                self.assertEqual(state["last_status"], "warning")
                self.assertEqual(events, [])
                self.assertIsNotNone(state["deleted_devices_backup_refusal"])
                record = next(row for row in state["command_records"].values()
                              if row["command"] == "deleted_devices_delete")
                self.assertTrue(record["result"]["safe_terminal"])
                refusal = state["deleted_devices_backup_refusal"]
                self.assertTrue(send({"backup_ack": True, "refusal_id": refusal["refusal_id"],
                                      "fingerprint": refusal["fingerprint"],
                                      "generated_at": refusal["generated_at"]})["ok"])
                self.assertEqual(events, ["stop", "start"])
                self.assertTrue(server.read_state()["deleted_devices_pending_confirmation"])

    def test_deleted_devices_revalidates_after_backup_before_core_stop(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")

            self.assertTrue(server.run_deleted_devices_preview_job())

            def mutate_during_backup(options, details):
                registry_path.write_text(
                    json.dumps(
                        {
                            "data": {
                                "devices": [],
                                "deleted_devices": [{"id": "deleted-2", "name": "New Old Button"}],
                            }
                        }
                    )
                )
                return "backup-slug"

            server.ensure_fresh_system_backup = mutate_during_backup

            self.assertFalse(server.run_deleted_devices_delete_job())
            state = server.read_state()

            self.assertEqual(events, [])
            self.assertEqual(state["last_backup_slug"], "backup-slug")
            self.assertIn("changed since preview", state["last_message"])

    def test_deleted_devices_partial_success_retains_manual_recovery_when_core_start_fails(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            events = []
            server.core_stop = lambda: events.append("stop")

            def fail_start():
                events.append("start")
                raise RuntimeError("start failed")

            server.core_start = fail_start

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertFalse(server.run_deleted_devices_delete_job())
            state = server.read_state()
            data = json.loads(registry_path.read_text())

            self.assertEqual(data["data"]["deleted_devices"], [{"id": "deleted-1", "name": "Old Button"}])
            self.assertEqual(events, ["stop", "start", "start", "start"])
            self.assertTrue(state.get("deleted_devices_pending_confirmation", False))
            self.assertEqual(state["last_deleted_devices_count"], 1)
            self.assertIn("Old Button", state["last_deleted_devices_preview"])
            self.assertEqual(state["deleted_devices_recovery_phase"], "manual_recovery")
            self.assertIn("error_type=RuntimeError", "\n".join(state["last_details"]))

    def test_deleted_devices_failed_restore_preserves_manual_recovery_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            events = []
            server.core_stop = lambda: events.append("stop")

            def fail_start():
                events.append("start")
                raise RuntimeError("start failed")

            def fail_restore(_rollback_path):
                raise RuntimeError("restore failed")

            server.core_start = fail_start
            server._CTX.restore_deleted_devices_rollback = fail_restore

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertFalse(server.run_deleted_devices_delete_job())
            state = server.read_state()
            data = json.loads(registry_path.read_text())

            self.assertEqual(data["data"]["deleted_devices"], [])
            self.assertEqual(events, ["stop", "start", "start"])
            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertTrue(Path(state["deleted_devices_rollback_path"]).exists())
            self.assertIsNotNone(state["deleted_devices_rollback_fingerprint"])
            self.assertIsNotNone(state["deleted_devices_applied_fingerprint"])
            self.assertEqual(state["last_deleted_devices_count"], 0)
            self.assertIn("Manual recovery is required", state["last_message"])
            self.assertIn("restore failed", "\n".join(state["last_details"]))


    def test_v1_revert_preserves_entity_registry_created_after_snapshot(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "old"}]}}))
            server.core_stop = lambda: None
            server.core_start = lambda: None
            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            entity_path = storage / "core.entity_registry"
            current_entities = {"data": {"entities": [{"entity_id": "sensor.new"}], "deleted_entities": [{"id": "new"}]}}
            entity_path.write_text(json.dumps(current_entities))

            self.assertTrue(server.run_deleted_devices_revert_job())

            self.assertEqual(json.loads(entity_path.read_text()), current_entities)

    def test_confirm_deleted_devices_refuses_non_array_current_registry_and_keeps_rollback(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "old"}]}}))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            rollback = Path(server.read_state()["deleted_devices_rollback_path"])
            registry_path.write_text(json.dumps({"data": {"devices": [], "deleted_devices": {"id": "old"}}}))

            self.assertFalse(server.run_deleted_devices_confirm_job())
            state = server.read_state()

            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertTrue(rollback.exists())
            self.assertIn("data.deleted_devices must be an array", state["last_message"])

    def test_revert_v1_repairs_non_array_device_tombstones_without_dropping_live_devices(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            snapshot = {"data": {"devices": [], "deleted_devices": [{"id": "old"}]}}
            registry_path.write_text(json.dumps(snapshot))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            rollback = Path(server.read_state()["deleted_devices_rollback_path"])
            current = {"data": {"devices": [{"id": "new-live"}], "deleted_devices": {"id": "old"}}}
            registry_path.write_text(json.dumps(current))

            self.assertTrue(server.run_deleted_devices_revert_job())
            state = server.read_state()

            self.assertEqual(
                json.loads(registry_path.read_text()),
                {"data": {"devices": [{"id": "new-live"}], "deleted_devices": [{"id": "old"}]}},
            )
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertFalse(rollback.exists())

    def test_revert_v1_repairs_non_array_entity_tombstones_without_dropping_live_entities(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            entity_path = storage / "core.entity_registry"
            snapshot = {"data": {"entities": [], "deleted_entities": [{"id": "old-entity", "entity_id": "sensor.old"}]}}
            entity_path.write_text(json.dumps(snapshot))
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            rollback = Path(server.read_state()["deleted_devices_rollback_path"])
            entity_path.write_text(json.dumps({"data": {"entities": [{"entity_id": "sensor.new"}], "deleted_entities": {"id": "old-entity"}}}))

            self.assertTrue(server.run_deleted_devices_revert_job())
            state = server.read_state()

            self.assertEqual(
                json.loads(entity_path.read_text()),
                {
                    "data": {
                        "entities": [{"entity_id": "sensor.new"}],
                        "deleted_entities": [{"id": "old-entity", "entity_id": "sensor.old"}],
                    }
                },
            )
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertFalse(rollback.exists())

    def test_v1_startup_recovery_preserves_entity_registry_created_after_snapshot(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "old"}]}}))
            server.core_stop = lambda: None
            server.core_start = lambda: None
            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            rollback = server.read_state()["deleted_devices_rollback_path"]
            entity_path = storage / "core.entity_registry"
            current_entities = {"data": {"entities": [{"entity_id": "sensor.new"}], "deleted_entities": [{"id": "new"}]}}
            entity_path.write_text(json.dumps(current_entities))
            server._CTX.set_deleted_devices_rollback_phase(rollback, "restore_required")
            server.write_state({"deleted_devices_recovery_phase": "restore_required"})

            server._CTX.repair_startup_state()

            self.assertEqual(json.loads(entity_path.read_text()), current_entities)

    def test_confirm_deleted_devices_allows_unrelated_registry_changes_after_delete(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            data = json.loads(registry_path.read_text())
            data["data"]["devices"].append({"id": "new-live"})
            registry_path.write_text(json.dumps(data))

            self.assertTrue(server.run_deleted_devices_confirm_job())
            state = server.read_state()

            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertIn("Confirmed deleted devices cleanup", state["last_message"])
            self.assertIn("removed deleted devices did not return", "\n".join(state["last_details"]))

    def test_confirm_deleted_devices_allows_new_deleted_devices_after_delete(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            data = json.loads(registry_path.read_text())
            data["data"]["deleted_devices"] = [{"id": "deleted-2", "name": "Returned Button"}]
            registry_path.write_text(json.dumps(data))

            self.assertTrue(server.run_deleted_devices_confirm_job())
            state = server.read_state()
            data = json.loads(registry_path.read_text())

            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertEqual(data["data"]["deleted_devices"], [{"id": "deleted-2", "name": "Returned Button"}])
            self.assertIn("Confirmed deleted devices cleanup", state["last_message"])
            self.assertIn("new deleted devices", "\n".join(state["last_details"]))

    def test_confirm_deleted_devices_fails_when_removed_entry_returns_after_delete(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            server.core_stop = lambda: None
            server.core_start = lambda: None

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            data = json.loads(registry_path.read_text())
            data["data"]["deleted_devices"] = [{"id": "deleted-1", "name": "Old Button"}]
            registry_path.write_text(json.dumps(data))

            self.assertFalse(server.run_deleted_devices_confirm_job())
            state = server.read_state()

            self.assertTrue(state["deleted_devices_pending_confirmation"])
            self.assertIn("removed by this cleanup returned", state["last_message"])

    def test_revert_deleted_devices_restores_only_deleted_devices(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            registry_path.write_text(
                json.dumps(
                    {
                        "data": {
                            "devices": [],
                            "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                        }
                    }
                )
            )
            events = []
            server.core_stop = lambda: events.append("stop")
            server.core_start = lambda: events.append("start")
            logs = []
            server.log = lambda message: logs.append(message)

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            data = json.loads(registry_path.read_text())
            data["data"]["devices"].append({"id": "new-live"})
            data["data"]["deleted_devices"] = [{"id": "deleted-2", "name": "New Deleted Button"}]
            registry_path.write_text(json.dumps(data))

            self.assertTrue(server.run_deleted_devices_revert_job())
            state = server.read_state()
            data = json.loads(registry_path.read_text())

            self.assertEqual(events, ["stop", "start", "stop", "start"])
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertEqual(data["data"]["devices"], [{"id": "new-live"}])
            self.assertEqual(
                data["data"]["deleted_devices"],
                [
                    {"id": "deleted-2", "name": "New Deleted Button"},
                    {"id": "deleted-1", "name": "Old Button"},
                ],
            )
            self.assertIn("Reverted deleted devices cleanup", state["last_message"])
            self.assertIn("Preserved 1 current deleted devices", "\n".join(state["last_details"]))
            self.assertIn("Preserved other current core.device_registry changes", "\n".join(state["last_details"]))
            self.assertIn("deleted_devices revert: restored deleted_devices", "\n".join(logs))

    def test_revert_deleted_devices_start_failure_disables_confirmation_after_restore(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.OPTIONS_PATH.write_text(json.dumps({"require_fresh_backup": False}))
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            registry_path = storage / "core.device_registry"
            original = {
                "data": {
                    "devices": [],
                    "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}],
                }
            }
            registry_path.write_text(json.dumps(original))
            events = []
            server.core_stop = lambda: events.append("stop")
            start_calls = {"count": 0}

            def start_fails_on_revert():
                events.append("start")
                start_calls["count"] += 1
                if start_calls["count"] >= 2:
                    raise RuntimeError("start failed")

            server.core_start = start_fails_on_revert

            self.assertTrue(server.run_deleted_devices_preview_job())
            self.assertTrue(server.run_deleted_devices_delete_job())
            self.assertFalse(server.run_deleted_devices_revert_job())
            state = server.read_state()

            self.assertEqual(json.loads(registry_path.read_text()), original)
            self.assertEqual(events, ["stop", "start", "stop", "start", "start"])
            self.assertFalse(state["deleted_devices_pending_confirmation"])
            self.assertIsNone(state["deleted_devices_applied_fingerprint"])
            self.assertEqual(state["last_deleted_devices_count"], 1)
            self.assertIn("Old Button", state["last_deleted_devices_preview"])
            self.assertIn("error_type=RuntimeError", state["last_message"])
            self.assertNotIn("start failed", state["last_message"])


    def test_docker_api_negotiation_uses_numeric_versions_and_bounds(self):
        server = load_server()
        api = server.app_context.docker_api
        self.assertEqual(api.select_api_version("1.52", "1.24"), (1, 41))
        self.assertEqual(api.select_api_version("1.40", "1.39"), (1, 40))
        self.assertEqual(api.select_api_version("1.52", "1.52"), (1, 52))
        with self.assertRaises(api.DockerAPIError):
            api.select_api_version("1.38", "1.24")
        with self.assertRaises(api.DockerAPIError):
            api.select_api_version("1.52", "1.x")

    def test_docker_api_legacy_reclaimable_is_upper_bound(self):
        server = load_server()
        usage = server.app_context.docker_api.build_cache_usage(
            {
                "BuildCache": [
                    {"Size": 10, "InUse": False, "Shared": False},
                    {"Size": 20, "InUse": True, "Shared": False},
                    {"Size": 30, "InUse": True, "Shared": True},
                ]
            },
            (1, 41),
        )
        self.assertEqual(usage, {"count": 3, "size": 60, "reclaimable": 40})

    def test_docker_api_152_rejects_impossible_reclaimable_total(self):
        server = load_server()
        api = server.app_context.docker_api
        self.assertEqual(
            api.build_cache_usage(
                {
                    "BuildCacheUsage": {
                        "TotalSize": 50,
                        "Reclaimable": 20,
                        "Active": 1,
                        "TotalCount": 2,
                    }
                },
                (1, 52),
            )["reclaimable"],
            20,
        )
        with self.assertRaises(api.DockerAPIError):
            api.build_cache_usage({"BuildCacheUsage": {"TotalSize": 20, "Reclaimable": 50}}, (1, 52))

    def test_docker_prune_active_resolution_and_corrupt_ui_lifecycle(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            operation_id = "f9e35068-0f1d-4eca-83f8-93bfd878cbea"
            fence = server.app_context.state_store.new_docker_prune_fence(
                operation_id, "2026-07-12T18:00:00+00:00"
            )

            for phase in ("accepted", "dispatching"):
                with self.subTest(phase=phase):
                    server.write_state({"docker_build_cache_prune_fence": dict(fence, phase=phase)})
                    projection = server.web._snapshot_payload(server.context())
                    self.assertEqual(projection["view"]["docker_prune_recovery"]["phase"], phase)
                    self.assertTrue(projection["state"]["docker_build_cache_prune_fence"])
                    self.assertNotIn("value", projection["view"]["docker_prune_recovery"])

            server.write_state({"docker_build_cache_prune_fence": dict(fence, phase="resolution_required")})
            recovery = server.web._snapshot_payload(server.context())["view"]["docker_prune_recovery"]
            self.assertEqual(recovery["phase"], "resolution_required")
            self.assertEqual(recovery["operation_id"], operation_id)

            corrupt = {"schema": 99, "operation_id": operation_id}
            server.write_state({"docker_build_cache_prune_fence": corrupt})
            recovery = server.web._snapshot_payload(server.context())["view"]["docker_prune_recovery"]
            self.assertEqual(recovery["kind"], "corrupt")
            self.assertIsNone(recovery["operation_id"])
            self.assertTrue(recovery["recovery_token"].startswith("corrupt:"))
            self.assertEqual(server.read_state()["docker_build_cache_prune_fence"], corrupt)
            token = server.app_context.state_store.classify_docker_prune_fence(corrupt)["recovery_token"]
            response = self.post_json(
                server,
                "/docker-build-cache-prune-resolve",
                body=f"mode=corrupt&recovery_token={token}".encode(),
            )
            self.assertEqual(response.responses[-1], 200)
            self.assertIsNone(server.read_state()["docker_build_cache_prune_fence"])

    def test_docker_prune_acknowledgement_and_success_do_not_resurrect(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            operation_id = "f9e35068-0f1d-4eca-83f8-93bfd878cbea"
            fence = server.app_context.state_store.new_docker_prune_fence(
                operation_id, "2026-07-12T18:00:00+00:00"
            )
            server.write_state({"docker_build_cache_prune_fence": dict(fence, phase="resolution_required")})

            response = self.post_json(
                server,
                "/docker-build-cache-prune-resolve",
                body=f"mode=operation&operation_id={operation_id}".encode(),
            )
            self.assertEqual(response.responses[-1], 200)
            self.assertIsNone(server.read_state()["docker_build_cache_prune_fence"])
            self.assertNotIn(">Acknowledge</button>", server.web.render_page(server.context()))

            server.clear_display_state()
            server.repair_startup_state()
            self.assertIsNone(server.read_state()["docker_build_cache_prune_fence"])

            server.write_state({"docker_build_cache_prune_fence": fence})
            server.context().docker_api.prune_build_cache = lambda: {
                "space_reclaimed": 12,
                "caches_deleted": ["cache-id"],
            }
            server.RUN_LOCK.acquire()
            self.assertTrue(server.run_docker_build_cache_prune_job(operation_id, lock_acquired=True))
            self.assertIsNone(server.read_state()["docker_build_cache_prune_fence"])
            self.assertEqual(server.read_state()["last_status"], "success")

            server.clear_display_state()
            server.repair_startup_state()
            self.assertIsNone(server.read_state()["docker_build_cache_prune_fence"])
            self.assertNotIn(">Acknowledge</button>", server.web.render_page(server.context()))

    def test_docker_prune_fence_survives_refresh_restart_and_version_update(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            operation_id = "f9e35068-0f1d-4eca-83f8-93bfd878cbea"
            fence = server.app_context.state_store.new_docker_prune_fence(
                operation_id, "2026-07-12T18:00:00+00:00"
            )
            server.write_state({
                "last_seen_addon_version": "0.9.1",
                "docker_build_cache_prune_fence": fence,
            })

            server.clear_display_state()
            self.assertEqual(
                server.read_state()["docker_build_cache_prune_fence"]["operation_id"], operation_id
            )

            server.repair_startup_state()
            restarted = server.read_state()["docker_build_cache_prune_fence"]
            self.assertEqual(restarted["phase"], "resolution_required")
            self.assertEqual(restarted["operation_id"], operation_id)

            server.ADDON_CONFIG_PATH = Path(tmp) / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "0.9.2"\n')
            server.repair_startup_state()
            updated = server.read_state()["docker_build_cache_prune_fence"]
            self.assertEqual(updated["phase"], "resolution_required")
            self.assertEqual(updated["operation_id"], operation_id)
            self.assertEqual(server.web._snapshot_payload(server.context())["view"]["docker_prune_recovery"]["phase"], "resolution_required")

    def test_docker_prune_fence_corruption_token_is_canonical_and_durable(self):
        server = load_server()
        state_store = server.app_context.state_store
        first = state_store.classify_docker_prune_fence({"b": 2, "a": 1})
        second = state_store.classify_docker_prune_fence({"a": 1, "b": 2})
        self.assertEqual(first["kind"], "corrupt")
        self.assertEqual(first["recovery_token"], second["recovery_token"])
        self.assertTrue(first["recovery_token"].startswith("corrupt:"))

    def test_docker_prune_fence_requires_exact_acknowledgement_identity(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "state.json"
            operation_id = "f9e35068-0f1d-4eca-83f8-93bfd878cbea"
            server.app_context.state_store.write_state(
                path,
                {
                    "docker_build_cache_prune_fence": {
                        "schema": 1,
                        "operation_id": operation_id,
                        "phase": "resolution_required",
                        "accepted_at": "2026-07-12T18:00:00+00:00",
                    }
                },
            )
            self.assertIsNone(server.app_context.state_store.clear_docker_prune_fence(path, "operation", str(__import__("uuid").uuid4())))
            self.assertIsNotNone(server.app_context.state_store.clear_docker_prune_fence(path, "operation", operation_id))

    def test_docker_build_cache_capability_is_fail_closed_and_explains_remedy(self):
        server = load_server()
        capability = server.app_context.docker_capability
        cases = {
            "available": ({"data": {"protected": False, "docker_api": True}}, capability.AVAILABLE),
            "protected": ({"data": {"protected": True, "docker_api": True}}, capability.PROTECTION_ENABLED),
            "docker api": ({"data": {"protected": False, "docker_api": False}}, capability.DOCKER_API_UNAVAILABLE),
            "missing": ({"data": {"protected": False}}, capability.UNKNOWN),
            "non boolean": ({"data": {"protected": "false", "docker_api": True}}, capability.UNKNOWN),
            "malformed": ({"data": []}, capability.UNKNOWN),
        }
        for name, (payload, expected) in cases.items():
            with self.subTest(name=name):
                self.assertEqual(capability.classify_self_info(payload), expected)

        with tempfile.TemporaryDirectory() as tmp:
            socket_path = Path(tmp) / "docker.sock"
            api = server.app_context.docker_api.DockerAPI(socket_path=socket_path)
            self.assertFalse(api.socket_is_available())
            socket_path.write_text("not a socket")
            self.assertFalse(api.socket_is_available())

        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": True, "docker_api": True}
            }
            capability_view = server.web._snapshot_payload(server.context())["view"]["docker_build_cache"]
            self.assertFalse(capability_view["available"])
            self.assertIn("Protection mode is enabled", capability_view["reason"])
            self.assertIn("turn off Protection mode", capability_view["remedy"])

    def test_docker_build_cache_capability_explains_missing_runtime_socket(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            server.context().docker_api.socket_is_available = lambda: False
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": False, "docker_api": True}
            }
            capability = server.context().docker_build_cache_capability()
            capability_view = server.web._snapshot_payload(server.context())["view"]["docker_build_cache"]

        self.assertFalse(capability["available"])
        self.assertEqual(capability["kind"], server.app_context.docker_capability.RUNTIME_SOCKET_UNAVAILABLE)
        self.assertIn("Docker API socket is not mounted", capability["reason"])
        self.assertIn("Restart HA Ops", capability["remedy"])
        self.assertFalse(capability_view["available"])
        self.assertIn("Docker API socket is not mounted", capability_view["reason"])

    def test_docker_build_cache_prune_rechecks_capability_before_mutating_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": True, "docker_api": True}
            }
            before = server.read_state()
            response = self.post_json(server, "/docker-build-cache-prune")
            self.assertEqual(response.responses[-1], 409)
            self.assertEqual(business_state(server.read_state()), business_state(before))
            payload = json.loads(response.wfile.getvalue().decode())
            self.assertFalse(payload["ok"])
            self.assertIn("Protection mode is enabled", payload["message"])

    def test_docker_build_cache_prune_is_rejected_during_pending_deleted_devices(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.context().docker_api.socket_is_available = lambda: True
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": False, "docker_api": True}
            }
            calls = []
            server.context().run_docker_build_cache_prune_job = lambda operation_id, lock_acquired=False: calls.append(
                (operation_id, lock_acquired)
            )
            server.write_state(
                {
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(root / "missing-rollback"),
                }
            )

            before = server.read_state()
            response = self.post_json(server, "/docker-build-cache-prune")

            self.assertEqual(response.responses[-1], 409)
            self.assertEqual(calls, [])
            self.assertIsNone(server.read_state()["docker_build_cache_prune_fence"])
            self.assertEqual(server.read_state()["operation_generation"], before["operation_generation"])
            payload = json.loads(response.wfile.getvalue().decode())
            self.assertFalse(payload["ok"])
            self.assertIn("pending deleted devices cleanup", payload["message"])

    def test_post_lock_pending_deleted_devices_blocks_reserved_starts(self):
        server = load_server()

        class RaceContext:
            def __init__(self):
                self.run_lock = threading.Lock()
                self.reads = 0
                self.state_updates = []
                self.calls = []

            def read_state(self):
                self.reads += 1
                return {
                    "last_status": "idle",
                    "deleted_devices_pending_confirmation": self.reads >= 2,
                    "deleted_devices_rollback_path": "/tmp/rollback" if self.reads >= 2 else None,
                    "docker_build_cache_prune_fence": None,
                }

            def write_state(self, updates):
                self.state_updates.append(updates)

            def run_disk_usage_job(self, lock_acquired=False):
                self.calls.append(("disk_usage", lock_acquired))

        for action in ("disk_usage", "reset_git_state", "docker_build_cache_prune"):
            with self.subTest(action=action):
                ctx = RaceContext()
                ok, state, lock_acquired = server.web.reserve_action_slot(ctx, action)
                self.assertFalse(ok)
                self.assertFalse(lock_acquired)
                self.assertTrue(state["deleted_devices_pending_confirmation"])
                self.assertTrue(ctx.run_lock.acquire(blocking=False))
                ctx.run_lock.release()

        ctx = RaceContext()
        ctx.run_lock.acquire()
        ok = server.web.start_reserved_background(
            ctx,
            ctx.run_disk_usage_job,
            lock_acquired=True,
            state_updates={"last_status": "running"},
        )
        self.assertFalse(ok)
        self.assertEqual(ctx.state_updates, [])
        self.assertEqual(ctx.calls, [])
        self.assertTrue(ctx.run_lock.acquire(blocking=False))
        ctx.run_lock.release()

    def test_disk_usage_skips_docker_after_unavailable_capability(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))
            calls = []

            def call_supervisor(method, path, payload=None, timeout=None):
                calls.append((method, path))
                return {"data": {"protected": True, "docker_api": True}}

            server.context().call_supervisor = call_supervisor
            server.context().docker_api.disk_usage = lambda: self.fail("Docker must not be opened")
            details = "\n".join(server.context().build_disk_usage_summary())
            self.assertIn("Protection mode is enabled", details)
            self.assertIn("turn off Protection mode", details)
            self.assertIn(("GET", "/addons/self/info"), calls)

    def test_docker_build_cache_readiness_matrix_has_disabled_reason(self):
        server = load_server()
        state_store = server.app_context.state_store
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.context().docker_api.socket_is_available = lambda: True
            available = {"data": {"protected": False, "docker_api": True}}
            unavailable = {"data": {"protected": True, "docker_api": True}}
            cases = (
                ("capability", unavailable, {}, "Protection mode is enabled"),
                ("running", available, {"last_status": "running"}, None),
                (
                    "fence",
                    available,
                    {state_store.DOCKER_PRUNE_FENCE_KEY: {"schema": 1, "operation_id": "fence-id", "phase": "resolution_required", "accepted_at": "2026-07-13T00:00:00+00:00"}},
                    "Resolve or acknowledge",
                ),
            )
            for name, capability, state, hint in cases:
                with self.subTest(name=name):
                    server.context().call_supervisor = lambda method, path, payload=None, timeout=None, capability=capability: capability
                    server.write_state(state)
                    lock = server.context().run_lock if name == "running" else None
                    if lock is not None:
                        self.assertTrue(lock.acquire(blocking=False))
                    try:
                        projection = server.web._snapshot_payload(server.context())
                    finally:
                        if lock is not None:
                            lock.release()
                    if name == "fence":
                        self.assertTrue(projection["state"]["docker_build_cache_prune_fence"])
                    if name == "capability":
                        self.assertFalse(projection["view"]["docker_build_cache"]["available"])
                        self.assertIn(hint, projection["view"]["docker_build_cache"]["reason"])
                    else:
                        self.assertTrue(projection["view"]["docker_build_cache"]["available"])
                    source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
                    self.assertIn("disabled: controlsBlocked || !this.view.docker_build_cache?.available", source)
                    if name == "fence":
                        self.assertIn('t("docker_prune.disabled.fence")', source)
                    server.write_state({"last_status": "idle", "save_push_retry_pending": False, state_store.DOCKER_PRUNE_FENCE_KEY: None})

    def test_docker_prune_uses_vaadin_confirmation_and_server_disabled_state(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.context().docker_api.socket_is_available = lambda: True
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": False, "docker_api": True}
            }
            projection = server.web._snapshot_payload(server.context())
        self.assertTrue(projection["view"]["docker_build_cache"]["available"])
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn("<vaadin-confirm-dialog", script)
        self.assertIn('confirm: t("confirm.docker_build_cache_prune")', script)

    def test_disk_usage_controls_are_same_row_and_prune_copy_is_explicit(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.context().docker_api.socket_is_available = lambda: True
            server.context().call_supervisor = lambda method, path, payload=None, timeout=None: {
                "data": {"protected": False, "docker_api": True}
            }
            projection = server.web._snapshot_payload(server.context())
        self.assertTrue(projection["view"]["docker_build_cache"]["available"])
        source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        section = source[source.index('t("heading.disk_usage")') : source.index('t("heading.deleted_devices")')]
        self.assertLess(section.index('this.actionButton("disk_usage"'), section.index('this.actionButton("docker_build_cache_prune"'))
        self.assertIn('confirm: t("confirm.docker_build_cache_prune")', section)


    def test_run_command_keeps_normal_newline_decoding_outside_diff(self):
        server = load_server()
        result = server.context().run_command([
            sys.executable, "-c",
            "import os; os.write(1, b'first\\rsecond\\r\\nthird\\n'); os.write(2, b'error\\rnext\\r\\n')",
        ])
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "first\nsecond\nthird\n")
        self.assertEqual(result.stderr, "error\nnext\n")


    def test_websocket_url_and_commands_are_ingress_relative(self):
        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn('const url = new URL("ws", baseUrl());', script)
        self.assertIn('url.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";', script)
        self.assertIn('command.replaceAll("_", "-")', script)


    def test_ingress_prefixed_ws_route_accepts_upgrade(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            handler = server.web.create_handler(server.context())
            request = handler.__new__(handler)
            request.path = "/api/hassio_ingress/abc123/ws"
            request.rfile = io.BytesIO()
            request.wfile = io.BytesIO()
            request.headers = Message()
            request.headers["Sec-WebSocket-Key"] = "dGhlIHNhbXBsZSBub25jZQ=="
            request.responses = []
            request.response_headers = []
            request.send_response = MethodType(lambda self, status: self.responses.append(status), request)
            request.send_header = MethodType(lambda self, key, value: self.response_headers.append((key, value)), request)
            request.end_headers = MethodType(lambda self: None, request)

            request.do_GET()

            self.assertEqual(request.responses[0], 101)
            self.assertTrue(request.wfile.getvalue())


    def test_state_replay_snapshot_uses_redacted_generation_not_raw_diff(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({
                "last_diff": "raw apply diff body",
                "last_preview_paths": ["homeassistant/configuration.yaml"],
            })

            replay = server.web.dispatch_command(server.context(), "replay")
            payload = json.dumps(replay)
            self.assertTrue(replay["ok"])
            self.assertEqual(replay["readiness"]["status"], server.app_context.state_store.READINESS_REPAIRED)
            self.assertIn("last_diff_cursor", replay["state"])
            self.assertNotIn("raw apply diff body", payload)

    def test_pending_deleted_devices_tree_is_snapshot_primary_and_raw_diff_is_lazy(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            storage = server.CONFIG_DIR / ".storage"
            storage.mkdir()
            current = storage / "core.device_registry"
            rollback = root / "work" / "deleted-devices-rollback" / "core.device_registry"
            rollback.parent.mkdir(parents=True)
            current.write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}))
            rollback.write_text(
                json.dumps({"data": {"devices": [], "deleted_devices": [{"id": "deleted-1", "name": "Old Button"}]}})
            )
            server.write_state(
                {
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(rollback),
                    "deleted_devices_pending_device_count": 1,
                    "deleted_devices_pending_entity_count": 0,
                }
            )

            replay = server.web.dispatch_command(server.context(), "replay")
            full = server.web.ws_state_frames(server.context())[0]
            patch = server.web.ws_state_frames(
                server.context(),
                base_revision=server.read_state()["state_revision"] - 1,
            )[0]
            persisted = json.loads(server.STATE_PATH.read_text())

            for state in (replay["state"], full["state"], patch["patch"]):
                self.assertEqual(state["deleted_devices_pending_tree"]["device_groups"][0]["device"]["label"], "Old Button")
                self.assertEqual(state["deleted_devices_pending_tree_error"], "")
                self.assertNotIn("deleted_devices_pending_diff", state)
                self.assertNotIn("deleted_devices_pending_diff_error", state)
            self.assertNotIn("deleted_devices_pending_diff", json.dumps(replay))
            self.assertNotIn("deleted_devices_pending_diff", persisted)

            raw = server.web.dispatch_command(server.context(), "pending_deleted_devices_diff_get")
            self.assertTrue(raw["ok"])
            self.assertIn("deleted devices before cleanup", raw["diff"])

    def test_pending_deleted_devices_tree_snapshot_clears_when_not_applicable_or_errors(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            stale_state = server.app_context.state_store.default_state()
            stale_state.update(
                {
                    "deleted_devices_pending_confirmation": False,
                    "deleted_devices_pending_tree": {"stale": True},
                    "deleted_devices_pending_tree_error": "stale error",
                    "state_revision": 1,
                }
            )
            server.STATE_PATH.write_text(json.dumps(stale_state))

            cleared = server.web.dispatch_command(server.context(), "replay")["state"]
            self.assertIsNone(cleared["deleted_devices_pending_tree"])
            self.assertEqual(cleared["deleted_devices_pending_tree_error"], "")

            server.write_state(
                {
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(root / "missing-rollback"),
                }
            )
            errored = server.web.dispatch_command(server.context(), "replay")["state"]
            self.assertIsNone(errored["deleted_devices_pending_tree"])
            self.assertTrue(errored["deleted_devices_pending_tree_error"])
            self.assertNotEqual(errored["deleted_devices_pending_tree_error"], "stale error")

            server.write_state(
                {
                    "deleted_devices_pending_confirmation": False,
                    "deleted_devices_rollback_path": None,
                }
            )
            patch = server.web.ws_state_frames(
                server.context(),
                base_revision=server.read_state()["state_revision"] - 1,
            )[0]["patch"]
            self.assertIsNone(patch["deleted_devices_pending_tree"])
            self.assertEqual(patch["deleted_devices_pending_tree_error"], "")

    def test_debug_snapshot_exposes_backend_version(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.ADDON_CONFIG_PATH = root / "config.yaml"
            server.ADDON_CONFIG_PATH.write_text('version: "1.2.3"\n')

            debug = server.web.dispatch_command(server.context(), "debug_snapshot")

            self.assertTrue(debug["ok"])
            self.assertEqual(debug["backend_version"], "1.2.3")

    def test_ws_state_frames_expose_backend_version_on_full_and_patch_frames(self):
        server, harness = load_dev_harness()
        with tempfile.TemporaryDirectory() as tmp:
            ctx = harness.create_context(root=Path(tmp), keep_root=True)
            ctx.dev_harness_backend_version = "1.2.3"
            ctx.repair_startup_state()
            full = server.web.ws_state_frames(ctx)[0]
            ctx.write_state({"last_status": "running", "last_message": "Apply still running."})
            state = ctx.read_state()

            patch = server.web.ws_state_frames(ctx, base_revision=state["state_revision"] - 1)[0]

            self.assertEqual(full["type"], "state")
            self.assertEqual(full["backend_version"], "1.2.3")
            self.assertEqual(patch["type"], "state_patch")
            self.assertEqual(patch["backend_version"], "1.2.3")
            self.assertNotIn("backend_version", patch["patch"])

    def test_ws_replay_frames_carry_state_and_log_without_raw_diff(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({
                "last_diff": "raw apply diff body",
                "last_message": "Apply still running.",
                "last_details": ["line one", "line two"],
            })

            frames = server.web.ws_state_frames(server.context())
            payload = json.dumps(frames)
            self.assertEqual(frames[0]["type"], "state")
            self.assertEqual(frames[0]["state"]["last_message"], "Apply still running.")
            self.assertEqual(frames[0]["state"]["last_details"], ["line one", "line two"])
            self.assertNotIn("raw apply diff body", payload)

    def test_debug_and_ws_snapshots_redact_sensitive_status_and_log_values(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            command_id = "abababab-abab-4bab-8bab-abababababab"
            secrets = {
                "token": "token=top-secret-token",
                "url": "https://operator:password@github.com/private/home-config.git",
                "host": "home-assistant.private.example",
                "path": "/config/secrets.yaml",
            }
            message = "Failure at {url} on {host} with {token}".format(**secrets)
            detail = "Could not read {path}; Authorization: Bearer bearer-secret-value".format(**secrets)
            server.write_state({
                "last_message": message,
                "last_details": [detail],
                "command_records": {
                    command_id: {
                        "command_id": command_id,
                        "command": "preview",
                        "status": "terminal",
                        "result": {"ok": False, "message": message},
                    },
                },
            })

            debug = server.context().debug_snapshot()
            replay = server.web.dispatch_command(server.context(), "replay")
            frames = server.web.ws_state_frames(server.context())
            payload = json.dumps({"debug": debug, "replay": replay, "frames": frames})

            for secret in secrets.values():
                self.assertNotIn(secret, payload)
            self.assertNotIn("bearer-secret-value", payload)
            self.assertIn("[REDACTED_URL]", payload)
            self.assertIn("[REDACTED_HOST]", payload)
            self.assertIn("[REDACTED_PATH]", payload)
            self.assertIn("[REDACTED]", payload)

    def test_ws_replay_frames_carry_redacted_state_without_fragments(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({
                "last_save_diff": "diff --git a/homeassistant/configuration.yaml b/homeassistant/configuration.yaml\n+new",
                "last_save_diff_generated_at": "2026-08-27T00:00:00+00:00",
                "last_save_preview_paths": ["homeassistant/configuration.yaml"],
                "save_preview_selected_paths": ["homeassistant/configuration.yaml"],
            })

            frames = server.web.ws_state_frames(server.context())
            self.assertEqual(frames[0]["type"], "state")
            self.assertNotIn("fragments", frames[0])
            self.assertEqual(frames[0]["state"]["last_save_preview_paths"], ["homeassistant/configuration.yaml"])
            self.assertNotIn("last_save_diff", frames[0]["state"])

    def test_ws_patch_uses_explicit_base_and_revision(self):
        server, harness = load_dev_harness()
        with tempfile.TemporaryDirectory() as tmp:
            ctx = harness.create_context(root=Path(tmp), keep_root=True)
            ctx.repair_startup_state()
            ctx.run_lock.acquire()
            try:
                ctx.write_state({"last_status": "running", "last_message": "Apply still running."})
                state = ctx.read_state()
                frame = server.web.ws_state_frames(ctx, base_revision=state["state_revision"] - 1)[0]
            finally:
                ctx.run_lock.release()

            self.assertEqual(frame["type"], "state_patch")
            self.assertEqual(frame["base_revision"], frame["revision"] - 1)
            self.assertEqual(frame["patch"]["last_status"], "running")

    def test_operation_store_state_change_sequence_advances_on_background_updates(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            initial = server.context().state_change_sequence()

            server.write_state({"last_status": "running", "last_details": ["background line"]})
            changed = server.context().wait_for_state_change(initial, timeout=0)

            self.assertGreater(changed, initial)
            frames = server.web.ws_state_frames(server.context())
            self.assertEqual(frames[0]["state"]["last_details"], ["background line"])

    def test_durable_command_claim_deduplicates_ws_and_http_dispatch(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            command_id = "11111111-1111-4111-8111-111111111111"
            generation = server.read_state()["operation_generation"]
            envelope = {
                "command_id": command_id,
                "generation": generation,
                "payload": {},
            }
            scheduled = []

            def start_job(target, *args, **kwargs):
                scheduled.append((target.__name__, args, kwargs))
                return True

            first = server.web.dispatch_command(server.context(), "disk_usage", envelope, start_job=start_job)
            duplicate = server.web.dispatch_command(server.context(), "disk_usage", envelope, start_job=start_job)

            self.assertTrue(first["ok"])
            self.assertTrue(duplicate["ok"])
            self.assertTrue(duplicate["duplicate"])
            self.assertEqual(len(scheduled), 1)
            self.assertEqual(server.read_state()["command_records"][command_id]["status"], "accepted")


    def test_ws_cleanup_block_terminalizes_claimed_command_id(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state(
                {
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(root / "missing-rollback"),
                }
            )
            command_id = "99999999-9999-4999-8999-999999999999"
            generation = server.read_state()["operation_generation"]

            result = server.web.dispatch_command(
                server.context(),
                "disk_usage",
                {
                    "command_id": command_id,
                    "generation": generation,
                    "payload": {},
                },
            )

            self.assertFalse(result["ok"])
            self.assertEqual(result["status"], 409)
            self.assertIn("pending deleted devices cleanup", result["message"])
            record = server.read_state()["command_records"][command_id]
            self.assertEqual(record["status"], "terminal")
            self.assertFalse(record["result"]["ok"])
            self.assertEqual(record["result"]["message"], result["message"])

    def test_prewrite_background_errors_release_and_preserve_diagnostics(self):
        server = load_server()
        for action in ("disk_usage", "deleted_devices_preview", "retained_devices_preview"):
            for raises in (False, True):
                with self.subTest(action=action, raises=raises), tempfile.TemporaryDirectory() as tmp:
                    self.configure_paths(server, Path(tmp))
                    ctx=server.context(); command_id=str(uuid.uuid4())
                    generation=ctx.read_state()["operation_generation"]
                    ctx.operation_store.claim_command(command_id, action, generation, {})
                    def target(lock_acquired=False, **kwargs):
                        try:
                            ctx.write_state(dict(last_action=action, last_status="running", last_message="working"))
                            if raises:
                                raise RuntimeError("fixture exception")
                            ctx.write_state(dict(last_action=action, last_status="error", last_message="fixture refusal"))
                            return False
                        finally:
                            if lock_acquired: ctx.run_lock.release()
                    target.__name__="run_" + action + "_job"
                    def run(worker, *args, **kwargs):
                        try: worker(*args, **kwargs)
                        except RuntimeError: pass
                    with mock.patch.object(server.web, "start_background", run):
                        self.assertTrue(server.web.start_reserved_background(ctx, target, command_id=command_id))
                    current=ctx.read_state()
                    self.assertIsNone(current["active_operation"])
                    self.assertEqual(current["last_status"], "error")
                    self.assertIn("Code: unexpected_error" if raises else "fixture refusal", current["last_message"])
                    if raises:self.assertNotIn("fixture exception", current["last_message"])
                    self.assertEqual(current["command_records"][command_id]["status"], "terminal")
                    self.assertTrue(ctx.operation_store.claim_command(str(uuid.uuid4()), action, current["operation_generation"], {})[0])

    def test_prewrite_real_worker_exit_settles_after_preview_generation_advance(self):
        server=load_server()
        for action in ("deleted_devices_preview", "retained_devices_preview"):
            with self.subTest(action=action), tempfile.TemporaryDirectory() as tmp:
                self.configure_paths(server, Path(tmp)); ctx=server.context()
                command_id=str(uuid.uuid4()); generation=ctx.read_state()["operation_generation"]
                ctx.operation_store.claim_command(command_id, action, generation, {})
                def fail(): raise SystemExit("injected read-thread exit")
                setattr(ctx, "build_" + action, fail)
                def run(worker, *args, **kwargs):
                    with self.assertRaises(SystemExit): worker(*args, **kwargs)
                with mock.patch.object(server.web, "start_background", run):
                    server.web.start_reserved_background(ctx, getattr(ctx, "run_" + action + "_job"), command_id=command_id)
                current=ctx.read_state()
                self.assertGreater(current["operation_generation"], generation)
                self.assertEqual(current["last_status"], "error")
                self.assertIn("Code: unexpected_error", current["last_message"])
                self.assertNotIn("injected read-thread exit", current["last_message"])
                self.assertEqual(current["command_records"][command_id]["status"], "terminal")
                # A duplicate late completion cannot replace newer same-action diagnostics.
                ctx.write_state(dict(last_action=action, last_status="running", last_message="newer preparation"))
                ctx.operation_store.update_command(command_id, "terminal", dict(ok=False, message="late stale result"))
                self.assertEqual(ctx.read_state()["last_message"], "newer preparation")

    def test_prewrite_terminal_settlement_exact_ownership(self):
        server = load_server()
        for command in sorted(server.app_context.state_store.STATE_ONLY_COMMANDS | {"native_save", "deleted_devices_delete"}):
            for mismatch in (None, "command", "accepted_generation", "command_id"):
                with self.subTest(command=command, mismatch=mismatch), tempfile.TemporaryDirectory() as tmp:
                    self.configure_paths(server, Path(tmp))
                    ctx = server.context()
                    store = ctx.operation_store
                    command_id = str(uuid.uuid4())
                    generation = ctx.read_state()["operation_generation"]
                    record = dict(command_id=command_id, command=command, generation=generation, status="running")
                    operation = dict(command_id=command_id, command=command, accepted_generation=generation, phase="dispatching")
                    if mismatch:
                        operation[mismatch] = generation + 1 if mismatch == "accepted_generation" else "other"
                    ctx.write_state(dict(command_records={command_id:record}, active_operation=operation,
                                         last_action=command, last_status="running"))
                    error = dict(ok=False, status="error", message="fixture preparation failure")
                    store.update_command(command_id, "terminal", error)
                    current = ctx.read_state()
                    released = command in server.app_context.state_store.STATE_ONLY_COMMANDS and mismatch is None
                    self.assertEqual(current["active_operation"] is None, released)
                    self.assertEqual(current["command_records"][command_id]["result"], error)
                    if released:
                        self.assertEqual(current["last_status"], "error")

    def test_prewrite_startup_settles_only_exact_interrupted_owner(self):
        server = load_server()
        for mismatch in (False, True):
            with self.subTest(mismatch=mismatch), tempfile.TemporaryDirectory() as tmp:
                self.configure_paths(server, Path(tmp))
                ctx = server.context()
                command_id = str(uuid.uuid4())
                generation = ctx.read_state()["operation_generation"]
                ctx.write_state(dict(last_action="disk_usage", last_status="running", command_records={command_id:dict(
                    command_id=command_id, command="disk_usage", generation=generation, status="running")},
                    active_operation=dict(command_id=command_id, command="disk_usage", phase="dispatching",
                                          accepted_generation=generation + int(mismatch))))
                ctx.operation_store.begin_repair()
                fence = ctx.operation_store.reconcile_startup_fence()
                ctx.operation_store.mark_repaired()
                self.assertEqual(fence is None, not mismatch)
                if not mismatch:
                    self.assertEqual(ctx.read_state()["last_status"], "interrupted")
                    self.assertEqual(ctx.read_state()["command_records"][command_id]["status"], "terminal")

    def test_legacy_prewrite_refusal_reconciliation_is_read_only_and_fails_closed(self):
        server = load_server()
        for defect in (None, "core", "details", "artifact", "pending", "generation", "raced", "missing", "symlink", "orphan", "invalid_manifest", "raced_artifact", "docker_fence", "docker_empty_object", "docker_empty_list", "docker_false", "docker_zero", "docker_empty_string", "docker_corrupt"):
            with self.subTest(defect=defect), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                self.configure_paths(server, root)
                ctx = server.context()
                command_id = str(uuid.uuid4())
                message = "No fresh system backup found within 24 hour(s): No system Home Assistant backups found."
                generation = ctx.read_state()["operation_generation"]
                ctx.write_state(dict(last_status="error", last_action="deleted_devices_delete", last_message=message,
                    last_details=["Deleting deleted devices and entities.", message],
                    last_deleted_devices_fingerprint="a"*64, last_deleted_devices_count=2,
                    last_deleted_devices_device_count=1, last_deleted_devices_entity_count=1,
                    last_deleted_devices_generated_at="fixture", command_records={command_id:dict(command_id=command_id,
                    command="deleted_devices_delete", generation=generation, status="terminal",
                    result=dict(ok=False, status="error", message=message))}, active_operation=dict(command_id=command_id,
                    command="deleted_devices_delete", accepted_generation=generation, phase="recovery_required")))
                ctx.load_options = lambda: dict(require_fresh_backup=True, create_ha_backup=False)
                observations = []
                def observe_core():
                    observations.append("core")
                    if defect == "raced":
                        ctx.write_state(dict(last_message="concurrent newer observation"))
                    if defect == "raced_artifact":
                        path=ctx.work_dir/"deleted-devices-rollback"; path.mkdir(); (path/"unknown.snapshot").write_text("new evidence")
                    return "stopped" if defect == "core" else "running"
                ctx.core_disposition = observe_core
                corrupt_docker_values = {"docker_empty_object": {}, "docker_empty_list": [], "docker_false": False,
                    "docker_zero": 0, "docker_empty_string": "", "docker_corrupt": {"unknown": "recovery"}}
                if defect in corrupt_docker_values:
                    ctx.write_state({"docker_build_cache_prune_fence": corrupt_docker_values[defect]})
                if defect == "docker_fence":
                    ctx.write_state({"docker_build_cache_prune_fence": {"schema":1,"operation_id":str(uuid.uuid4()),"phase":"resolution_required","accepted_at":"2026-12-09T08:00:00+00:00"}})
                if defect == "symlink":
                    (ctx.work_dir/"deleted-devices-rollback").symlink_to(root/"missing")
                if defect in {"orphan", "invalid_manifest"}:
                    path=ctx.work_dir/"deleted-devices-rollback"; path.mkdir(); (path/("core.device_registry.snapshot" if defect == "orphan" else "rollback-manifest-v1.json")).write_text("invalid")
                if defect == "details": ctx.write_state(dict(last_details=["Stopping Core", message]))
                if defect == "pending": ctx.write_state(dict(deleted_devices_pending_confirmation=True))
                if defect == "generation":
                    op=ctx.read_state()["active_operation"]; op["accepted_generation"] += 1
                    ctx.write_state(dict(active_operation=op))
                if defect == "artifact":
                    path=ctx.work_dir/"deleted-devices-rollback"; path.mkdir(); (path/"unknown.snapshot").write_text("unknown")
                if defect == "missing":
                    raw=json.loads(ctx.state_path.read_text()); raw.pop("deleted_devices_rollback_path"); ctx.state_path.write_text(json.dumps(raw))
                ctx.core_start = mock.Mock(side_effect=AssertionError("no lifecycle effects"))
                ctx.restore_deleted_devices_rollback = mock.Mock(side_effect=AssertionError("no registry effects"))
                ctx._repair_startup_state_locked = mock.Mock(side_effect=AssertionError("no generic repair"))
                ctx.repair_startup_state()
                current=ctx.read_state()
                if defect == "raced":
                    self.assertEqual(observations, ["core"])
                    self.assertEqual(current["last_message"], "concurrent newer observation")
                self.assertEqual(current["active_operation"] is None, defect is None, defect)
                ctx.core_start.assert_not_called(); ctx.restore_deleted_devices_rollback.assert_not_called()
                if defect is None:
                    self.assertEqual(current["last_message"], message)
                    self.assertFalse(current["command_records"][command_id]["result"]["ok"])
                    self.assertTrue(current["command_records"][command_id]["result"]["recovered_prewrite"])
                    self.assertEqual(current["last_deleted_devices_count"], 0)
                    self.assertIsNone(current["deleted_devices_backup_refusal"])
                    self.assertFalse(ctx._reconcile_legacy_prewrite_failure())
                    accepted, _record=ctx.operation_store.claim_command(str(uuid.uuid4()), "deleted_devices_preview",
                        current["operation_generation"], {})
                    self.assertTrue(accepted)

    def test_restart_marks_unresolved_durable_command_failed_unknown(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            command_id = "22222222-2222-4222-8222-222222222222"
            store = server.app_context.state_store.OperationStore(server.STATE_PATH)
            generation = store.read_state()["operation_generation"]
            claimed, _record = store.claim_command(command_id, "native_save", generation, {})
            self.assertTrue(claimed)
            store.update_command(command_id, "running")

            restarted = server.app_context.state_store.OperationStore(server.STATE_PATH)
            restarted.begin_repair()
            restarted.mark_repaired()

            record = restarted.read_state()["command_records"][command_id]
            self.assertEqual(record["status"], "failed_unknown")
            self.assertFalse(record["result"]["ok"])

    def test_terminal_command_id_remains_deduplicated_after_more_than_200_commands(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            store = server.app_context.state_store.OperationStore(server.STATE_PATH)
            generation = store.read_state()["operation_generation"]
            first_id = None

            for index in range(201):
                command_id = str(uuid.UUID(int=index + 1))
                first_id = first_id or command_id
                claimed, _record = store.claim_command(command_id, "native_preview", generation, {})
                self.assertTrue(claimed)
                terminal = store.update_command(
                    command_id,
                    "terminal",
                    {"ok": True, "message": f"completed {index}"},
                )
                self.assertEqual(terminal["status"], "terminal")

            claimed, record = store.claim_command(first_id, "native_preview", generation, {})

            self.assertFalse(claimed)
            self.assertEqual(record["status"], "terminal")
            self.assertEqual(record["result"], {"ok": True, "message": "completed 0"})
            self.assertEqual(len(store.read_state()["command_records"]), 201)

    def test_ws_command_path_does_not_write_http_response_after_upgrade_failure(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.context().operation_store.begin_repair()
            result = server.web.dispatch_command(server.context(), "native_preview", {
                "command_id": str(uuid.uuid4()),
                "generation": server.read_state()["operation_generation"],
                "payload": {},
            })

            self.assertFalse(result["ok"])
            self.assertIn("Code: catalog_error_guard_state_startup_readiness", result["message"])
            self.assertIn("refresh/retry after HA Ops finishes recovery", result["message"])

    def test_ws_mvp_has_no_reload_dependency_for_running_or_command_results(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.configure_paths(server, root)
            server.write_state({"last_status": "running", "last_message": "Apply still running."})
            page = server.web.render_page(server.context())

        script = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        self.assertIn("this.connect();", script)
        self.assertNotIn("reloadSoon", script)
        command_flow = script[script.index("async dispatchCommand(command, action, payload = {})"):script.index("observeBackendVersion(version)")]
        self.assertNotIn("window.location.reload", command_flow)
        self.assertIn("this.applyPatch(frame)", script)

    def test_frontend_version_mismatch_guard_is_present_in_source_and_build(self):
        source = (ROOT / "frontend" / "src" / "ha-ops.js").read_text()
        built = (ROOT / "app" / "static" / "ha-ops.js").read_text()

        for script in (source, built):
            self.assertIn("observeBackendVersion", script)
            self.assertIn("acknowledgeVersionMismatch", script)
            self.assertIn("window.location.reload", script)
            self.assertIn("Reload HA Ops", script)
            self.assertIn("Acknowledge Risks & Continue", script)
            self.assertIn("rgba(0, 0, 0, 0.33)", script)
            self.assertIn("@cancel=", script)


    def test_dev_harness_refuses_live_homeassistant_roots(self):
        _server, harness = load_dev_harness()
        for unsafe in ("/data", "/homeassistant", "/addon_configs", "/backup", "/Users/purportex/Work/HA/ha-config"):
            with self.subTest(unsafe=unsafe):
                with self.assertRaises(RuntimeError):
                    harness.safe_root_guard(unsafe, explicit=True)

    def test_dev_harness_seeds_disposable_fixture_tree_and_fake_repo(self):
        _server, harness = load_dev_harness()
        with tempfile.TemporaryDirectory() as tmp:
            fixture = harness.seed_fixture_root(Path(tmp))

            self.assertTrue((fixture["data_dir"] / "options.json").exists())
            self.assertTrue((fixture["config_dir"] / "configuration.yaml").exists())
            self.assertTrue((fixture["addon_configs_dir"] / "local_mqtt" / "options.json").exists())
            self.assertTrue((fixture["remote_dir"] / "HEAD").exists())
            self.assertEqual(fixture["options"]["repo_path"], "ha-config")
            self.assertTrue(str(fixture["root"]).startswith(str(Path(tempfile.gettempdir()).resolve())))

    def test_dev_harness_history_preview_matches_deleted_registry_diff(self):
        _server, harness = load_dev_harness()
        with tempfile.TemporaryDirectory() as tmp:
            ctx = harness.create_context(Path(tmp) / "fixture")
            response = ctx.dev_harness_handle_post(
                "/__dev_harness__/preview-detail-scenario", {"mode": ["registry-history"]}
            )
            self.assertTrue(response["ok"])
            preview = ctx.build_deleted_devices_preview()
            self.assertEqual(preview["device_count"], 1)
            self.assertEqual(preview["entity_count"], 2)
            group = preview["tree"]["device_groups"][0]
            self.assertEqual(group["device"]["label"], "HACS")
            self.assertEqual(group["device"]["id"], "cabb69d1cd433b4145c3fe6c7003bfde")
            self.assertEqual(len(group["device"]["source_commit"]), 40)
            self.assertEqual(group["device"]["source_path"], "homeassistant/.storage/core.device_registry")
            self.assertEqual(
                [entity["association"]["kind"] for entity in group["deleted_entities"]],
                ["inferred_config_entry_identifier", "inferred_config_entry_identifier"],
            )
            patch = _server.app_context.registry_cleanup.proposed_deleted_devices_diff(ctx.config_dir, preview["fingerprint"])
            self.assertIn('"id": "cabb69d1cd433b4145c3fe6c7003bfde"', patch)
            self.assertIn('"config_entry_id": "marketplace-entry"', patch)
            self.assertNotIn(group["device"]["source_commit"], patch)
            rollback = ctx.create_deleted_devices_rollback(preview["fingerprint"], preview["enrichment"])
            pending = _server.app_context.registry_cleanup.build_deleted_devices_pending_tree(
                ctx.config_dir, rollback["path"]
            )
            pending_group = next(item for item in pending["device_groups"]
                                 if item["device"]["id"] == "cabb69d1cd433b4145c3fe6c7003bfde")
            self.assertEqual(
                [(item["entity_id"], item["association"]["kind"])
                 for item in group["deleted_entities"]],
                [(item["entity_id"], item["association"]["kind"])
                 for item in pending_group["deleted_entities"]],
            )

    def test_changed_registry_prewrite_fixture_is_reachable_through_http_handler(self):
        server, harness = load_dev_harness()
        route = "/__dev_harness__/prewrite-refusal-scenario"
        for prefix in ("", "/api/hassio_ingress/local-ha-ops"):
            with self.subTest(prefix=prefix), tempfile.TemporaryDirectory() as tmp:
                ctx = harness.create_context(Path(tmp) / "fixture")
                # Invoke the production HTTP parser, route allowlist and harness dispatch.
                response = self.post_json_context(server.web, ctx, prefix + route, body=b"mode=both")
                self.assertEqual(response.responses, [200])
                receipt = json.loads(response.wfile.getvalue())
                self.assertTrue(receipt["ok"])
                self.assertTrue(receipt["released"])
                self.assertTrue(receipt["old_preview_cleared"])
                self.assertTrue(receipt["failure_preserved"])
                self.assertTrue(receipt["registry_bytes_unchanged"])
                self.assertEqual(receipt["historical_count"], 2)
                self.assertEqual(receipt["current_count"], 4)
                self.assertEqual(receipt["forbidden_calls"], [])
                self.assertIsNone(ctx.read_state()["active_operation"])
                # The same allowlisted URL grants no fixture capability in production.
                self.configure_paths(server, Path(tmp) / "production")
                response = self.post_json_context(server.web, server.context(), prefix + route, body=b"mode=both")
                self.assertEqual(response.responses, [404])
                self.assertFalse(json.loads(response.wfile.getvalue())["ok"])
                self.assertFalse((server.context().config_dir/".storage"/"core.device_registry").exists())

    def test_changed_registry_prewrite_recovery_rebuilds_real_current_preview(self):
        server, harness = load_dev_harness()
        for mode in ("active", "deleted", "both"):
            with self.subTest(mode=mode), tempfile.TemporaryDirectory() as tmp:
                ctx = harness.create_context(Path(tmp) / "fixture")
                forbidden = ("core_stop", "core_start", "create_ha_backup", "clear_deleted_devices",
                    "restore_deleted_devices_rollback", "create_deleted_devices_rollback", "_repair_startup_state_locked")
                with mock.patch.multiple(ctx, **{name:mock.DEFAULT for name in forbidden}) as effects:
                    for name, effect in effects.items():
                        effect.side_effect = AssertionError("Forbidden recovery effect: " + name)
                    response = ctx.dev_harness_handle_post("/__dev_harness__/prewrite-refusal-scenario", {"mode":[mode]})
                    for effect in effects.values(): effect.assert_not_called()
                    self.assertTrue(response["released"])
                    self.assertTrue(response["old_preview_cleared"])
                    self.assertTrue(response["failure_preserved"])
                    self.assertTrue(response["registry_bytes_unchanged"])
                    self.assertEqual(response["historical_count"], 2)
                    self.assertEqual(response["current_count"], 2 if mode == "active" else 4)
                    self.assertNotEqual(response["historical_fingerprint"], response["current_fingerprint"])
                    self.assertEqual(response["forbidden_calls"], [])
                    self.assertEqual(response["supervisor_calls"], [{"method":"GET", "path":"/core/api/core/state", "payload":None, "timeout":8}])
                    self.assertTrue(ctx.real_registry_preview_fixture)
                    self.assertIsNone(ctx.read_state()["deleted_devices_backup_refusal"])
                    # No old selection or arbitrary old acknowledgement can resume delete.
                    self.assertFalse(server.app_context.AppContext.run_deleted_devices_delete_job(ctx,
                        approval=dict(backup_ack=True, refusal_id="old", fingerprint=response["historical_fingerprint"], generated_at="old")))
                    self.assertEqual(ctx.read_state()["last_deleted_devices_count"], 0)
                # Actual repeat startup keeps the old preview expired and admits a new Check.
                ctx.repair_startup_state()
                self.assertIsNone(ctx.read_state()["active_operation"])
                self.assertIsNone(ctx.read_state()["deleted_devices_backup_refusal"])
                paths = [ctx.config_dir/".storage"/name for name in ("core.device_registry", "core.entity_registry")]
                registry_bytes = [path.read_bytes() for path in paths]
                command_id = str(uuid.uuid4())
                def run(worker, *args, **kwargs): worker(*args, **kwargs)
                with mock.patch.object(server.web, "start_background", run):
                    result = server.web.dispatch_command(ctx, "deleted_devices_preview", dict(command_id=command_id,
                        generation=ctx.read_state()["operation_generation"], payload={}))
                self.assertTrue(result["ok"])
                current = ctx.read_state()
                self.assertEqual(current["command_records"][command_id]["status"], "terminal")
                self.assertEqual(current["last_status"], "success")
                self.assertEqual(current["last_deleted_devices_count"], response["current_count"])
                self.assertEqual(current["last_deleted_devices_fingerprint"], response["current_fingerprint"])
                self.assertTrue(current["last_deleted_devices_generated_at"])
                tree_text = json.dumps(current["last_deleted_devices_tree"])
                self.assertIn("current-deleted-device-a" if mode != "active" else "old-deleted-device", tree_text)
                self.assertIn("sensor.current_removed_a" if mode != "active" else "sensor.old_removed", tree_text)
                self.assertEqual(registry_bytes, [path.read_bytes() for path in paths])
                self.assertFalse(any(call.get("forbidden") or call["method"] != "GET" for call in ctx.fake_supervisor.calls))
                # Read-only fixture permission never grants lifecycle/backup POST access.
                for path in ("/core/stop", "/core/start", "/backups/new/full"):
                    with self.assertRaises(RuntimeError): ctx.fake_supervisor.call("POST", path)

    def test_dev_harness_fake_supervisor_records_and_rejects_live_risk_calls(self):
        _server, harness = load_dev_harness()
        fake = harness.FakeSupervisor()

        addons = fake.call("GET", "/addons")
        self.assertEqual(addons["addons"][0]["slug"], "local_mqtt")
        with self.assertRaises(RuntimeError):
            fake.call("POST", "/core/restart")

        self.assertEqual(fake.calls[0]["path"], "/addons")
        self.assertEqual(fake.calls[1]["path"], "/core/restart")
        self.assertTrue(fake.calls[1]["forbidden"])


    def test_dev_harness_can_override_backend_version_without_state_patch_pollution(self):
        server, harness = load_dev_harness()
        with tempfile.TemporaryDirectory() as tmp:
            ctx = harness.create_context(root=Path(tmp), keep_root=True)

            result = ctx.dev_harness_handle_post("/__dev_harness__/backend-version", {"version": ["9.8.7"]})
            frame = server.web.ws_state_frames(ctx)[0]

            self.assertEqual(result, {"ok": True, "backend_version": "9.8.7"})
            self.assertEqual(ctx.addon_version(), "9.8.7")
            self.assertEqual(frame["backend_version"], "9.8.7")
            self.assertNotIn("backend_version", frame["state"])

    def test_dev_harness_diagnostics_are_absent_from_default_context(self):
        server = load_server()
        with tempfile.TemporaryDirectory() as tmp:
            self.configure_paths(server, Path(tmp))

            response = self.get_json_context(server.web, server.context(), "/__dev_harness__/diagnostics")

            self.assertEqual(response.responses[-1], 404)
            self.assertNotIn(b"dev_harness", response.wfile.getvalue())


    def test_dev_harness_diagnostics_are_redacted_and_expose_no_raw_diff(self):
        server, harness = load_dev_harness()
        with tempfile.TemporaryDirectory() as tmp:
            ctx = harness.create_context(root=Path(tmp), keep_root=True)
            ctx.repair_startup_state()
            ctx.harness_controller.arm("deleted_devices_preview", "running")
            self.post_json_context(server.web, ctx, "/deleted-devices-preview")
            self.assertTrue(
                self.wait_until(lambda: ctx.harness_controller.diagnostics(ctx)["gates"]["deleted_devices_preview:running"]["held"])
            )
            ctx.harness_controller.release("deleted_devices_preview", "running")
            self.assertTrue(
                self.wait_until(lambda: ctx.harness_controller.diagnostics(ctx)["state"]["last_status"] == "success")
            )

            response = self.get_json_context(server.web, ctx, "/__dev_harness__/diagnostics")
            payload = response.wfile.getvalue().decode()
            snapshot = self.get_json_context(server.web, ctx, "/debug-snapshot").wfile.getvalue().decode()

            self.assertEqual(response.responses[-1], 200)
            self.assertIn("deleted_devices_preview", payload)
            self.assertNotIn("diff --git", payload)
            self.assertNotIn("diff --git", snapshot)

if __name__ == "__main__":
    unittest.main()


def test_native_preview_diagnostics_bounded_both_directions_and_never_repeat(tmp_path):
    """Real native Preview, state projection and settlement; no live HA/listener."""
    from test_native_workflow import workflow
    from test_native_save import save_fixture, command
    import web
    ctx, native, root, remote = save_fixture.__wrapped__(workflow.__wrapped__(tmp_path), tmp_path)
    lines = []
    ctx.log = lines.append
    for direction in ('save', 'apply'):
        command_id = str(uuid.uuid4()).upper()
        start = len(lines)
        value = command(ctx, 'native_preview', {'direction': direction}, command_id)
        assert value['ok'], value
        result = value['native_result']
        emitted = [line for line in lines[start:] if line.startswith("Native Preview ")]
        journey=[row for row in ctx.read_state()["action_events"] if row.get("command_id")==command_id.lower()]
        assert journey[-1]["outcome"]=="succeeded"
        assert [row["stage"] for row in journey if row["outcome"]=="progress"]==["request_validation","source_validation","read_data","response"]
        assert len(emitted) == 4
        assert all(f'id={command_id.lower()} direction={direction}' in line and len(line) < 300 for line in emitted)
        assert [line.split('stage=')[1].split()[0] for line in emitted] == [
            'start', 'validate_source_scope', 'compare_files', 'complete']
        assert f"changes={len(result['patches'])}" in emitted[-1]
        assert 'warnings=' in emitted[-1] and 'elapsed=' in emitted[-1]
        state = ctx.read_state()
        assert state['last_status'] == 'warning'  # fixture contains an ignored path
        assert len(state['last_details']) == 4
        assert state['last_details'] == value['state']['last_details']
        assert state['last_details'][-1] == state['last_message']
        assert 'ID:' not in state['last_details'][-1]
        assert '=' not in state['last_details'][-1]
        assert ('HA to Git' if direction == 'save' else 'Git to HA') in state['last_details'][0]
        assert web.log_text_for_state(ctx, state, state['last_status'], False, None).splitlines() == state['last_details']
        replay = command(ctx, 'native_preview', {'direction': direction}, command_id)
        assert replay['duplicate']
        assert len([line for line in lines[start:] if line.startswith('Native Preview ')])==4
    assert command(ctx, 'native_preview')['ok']
    assert 'direction=save' in next(line for line in reversed(lines) if line.startswith('Native Preview '))  # Legacy no-payload Preview.
    # File count cannot increase event count or leak names/content.
    for index in range(25):
        (root / 'homeassistant' / f'private-{index}.yaml').write_text('secret-value\n')
    count = len([line for line in lines if line.startswith('Native Preview ')])
    assert command(ctx, 'native_preview', {'direction': 'save'})['ok']
    assert len([line for line in lines if line.startswith('Native Preview ')]) == count + 4
    assert all(not any(value in line for value in ('homeassistant', '<script>', 'diff --git', 'secret-value', 'private-')) for line in lines)


def test_native_preview_diagnostics_empty_failure_redaction_and_response_limit(tmp_path):
    from test_native_workflow import workflow
    from test_native_save import save_fixture, command
    from native_git import GitFailure
    ctx, native, root, remote = save_fixture.__wrapped__(workflow.__wrapped__(tmp_path), tmp_path)
    lines = []
    ctx.log = lines.append
    # An empty real selection still passes actual Preview validation/comparison.
    native.confirm({'include': [], 'exclude': []})
    for payload in ({'direction': 'save'}, {'direction': 'apply'}, {}):
        value = command(ctx, 'native_preview', payload)
        assert value['ok'], value
        assert value['native_result'].get('patches',[])==[]
        assert 'no changes' in ctx.read_state()['last_message'].lower()
        assert ctx.read_state()['last_status'] == 'success'
    native.confirm({'include': ['homeassistant'], 'exclude': []})
    # Actual source failure occurs before comparison, and never prints raw cause.
    prepared_bytes = native.prepared_path.read_bytes()
    native.prepared_path.unlink()
    count = len([line for line in lines if line.startswith('Native Preview ')])
    value = command(ctx, 'native_preview', {'direction': 'save'})
    assert not value['ok'] and len([line for line in lines if line.startswith('Native Preview ')]) == count + 3
    assert 'category=preview_refused last_stage=validate_source_scope' in next(line for line in reversed(lines) if line.startswith('Native Preview '))
    native.prepared_path.write_bytes(prepared_bytes)
    secret = 'ssh://credential:secret@private.invalid/homeassistant/key\nRAW STDERR'
    count = len([line for line in lines if line.startswith('Native Preview ')])
    with mock.patch.object(native, '_tree', side_effect=PermissionError(secret)):
        value = command(ctx, 'native_preview', {'direction': 'apply'})
    assert not value['ok'] and len([line for line in lines if line.startswith('Native Preview ')]) == count + 3
    assert 'category=permission' in next(line for line in reversed(lines) if line.startswith('Native Preview '))
    assert secret not in '\n'.join(lines + ctx.read_state()['last_details'])
    count = len([line for line in lines if line.startswith('Native Preview ')])
    with mock.patch('native_workflow.NativePreview.read', side_effect=RuntimeError(secret)):
        value = command(ctx, 'native_preview', {'direction': 'save'})
    assert not value['ok'] and len([line for line in lines if line.startswith('Native Preview ')]) == count + 4
    assert 'category=internal_error last_stage=compare_files' in next(line for line in reversed(lines) if line.startswith('Native Preview '))
    assert secret not in '\n'.join(lines + ctx.read_state()['last_details'])
    count = len([line for line in lines if line.startswith('Native Preview ')])
    previous_tickets = set(native.display_previews)
    with mock.patch('native_git.PATCH_RESULT_LIMIT', 1):
        value = command(ctx, 'native_preview', {'direction': 'save'})
    assert not value['ok'] and len([line for line in lines if line.startswith('Native Preview ')]) == count + 4
    assert 'category=response_limit last_stage=response' in next(line for line in reversed(lines) if line.startswith('Native Preview '))
    assert not any('stage=complete' in line for line in [line for line in lines if line.startswith('Native Preview ')][count:])
    assert set(native.display_previews) <= previous_tickets  # Oversized ticket is revoked.
    assert ctx.read_state()['last_status'] == 'error'
    assert not command(ctx, 'native_preview', {'direction': secret})['ok']
    assert secret not in '\n'.join(lines + ctx.read_state()['last_details'])


def test_native_preview_diagnostics_failures_never_change_authority(tmp_path):
    from test_native_workflow import workflow
    from test_native_save import save_fixture, command
    ctx, native, root, remote = save_fixture.__wrapped__(workflow.__wrapped__(tmp_path), tmp_path)
    for logger in (mock.Mock(side_effect=RuntimeError('Owned logger failure')), None):
        ctx.log = logger
        value = command(ctx, 'native_preview', {'direction': 'save'})
        assert value['ok'] and value['native_result']['ticket'] in native.display_previews
        assert ctx.read_state()['active_operation'] is None
        assert ctx.read_state()['last_status'] == 'warning'
    class DiagnosticFailure(dict):
        def get(self, *args, **kwargs):
            raise RuntimeError('Diagnostic-only formatting failure')
    original = native.preview_summary
    ctx.log = mock.Mock()
    with mock.patch.object(native, 'preview_summary', side_effect=lambda *a, **k: DiagnosticFailure(original(*a, **k))):
        value = command(ctx, 'native_preview', {'direction': 'save'})
    assert value['ok'] and value['native_result']['ticket'] in native.display_previews
    assert 'counts unavailable' in ctx.read_state()['last_details'][-1]
    # Optional UI diagnostic writes can also fail independently.
    original_write = ctx.write_state
    ctx.write_state = lambda updates: (_ for _ in ()).throw(RuntimeError('UI unavailable')) if updates.get('last_action') == 'native_preview' else original_write(updates)
    value = command(ctx, 'native_preview', {'direction': 'apply'})
    assert value['ok'] and value['native_result']['ticket'] in native.display_previews


def test_storage_recovery_direct_routes_keep_exact_envelopes_and_authentication():
    from test_direct_access import _recovery_handler_request
    for command in ('native_stop_storage_core','native_start_storage_core'):
        route='/direct/'+command.replace('_','-')
        envelope=dict(command=command,command_id='owned-command',generation=1,payload=dict(operation_id='owned',confirmed=True,lifecycle_identity='a'*64))
        with mock.patch('web.dispatch_command',return_value={'ok':True}) as dispatch:
            assert _recovery_handler_request(route,envelope)[0]==200
            dispatch.assert_called_once();dispatch.reset_mock()
            for headers in ({'X-CSRF-Token':'wrong'},{'Origin':'https://foreign.invalid'}):
                assert _recovery_handler_request(route,envelope,headers)[0]==403
            for payload in ({'operation_id':'owned'},{'operation_id':'owned','confirmed':True},{'operation_id':'owned','confirmed':True,'lifecycle_identity':'a'*64,'force':True}):
                assert _recovery_handler_request(route,dict(envelope,payload=payload))[0]==403
            dispatch.assert_not_called()


def test_native_preview_diagnostics_stale_generation_cannot_replace_ui(tmp_path):
    from test_native_workflow import workflow
    from test_native_save import save_fixture
    import web
    ctx, native, root, remote = save_fixture.__wrapped__(workflow.__wrapped__(tmp_path), tmp_path)
    generation = ctx.read_state()['operation_generation']
    command_id = str(uuid.uuid4())
    ctx.claim_command(command_id, 'native_preview', generation, {})
    diagnostic = web._PreviewDiagnostics(ctx, command_id, generation, {})
    ctx.write_state({'operation_generation': generation + 1, 'last_details': ['New operation']})
    ctx.log = mock.Mock()
    diagnostic.emit('compare_files')
    assert ctx.read_state()['last_details'] == ['New operation']


from test_native_encryption import age as policy_diagnostic_age


def test_encryption_policy_diagnostics_review_failure_publication_and_unknown(tmp_path, policy_diagnostic_age):
    from test_native_workflow import workflow
    from test_native_save import save_fixture, command, save, tip
    from test_native_encryption import new_key
    from native_encryption import KeyStore, request_scope
    ctx,w,root,remote=save_fixture.__wrapped__(workflow.__wrapped__(tmp_path),tmp_path)
    lines=[];ctx.log=lines.append
    with request_scope('policy-log',lambda:None):
        w.encryption.store=KeyStore(w.data.parent,policy_diagnostic_age);new_key(w.encryption.store,policy_diagnostic_age,w.data.parent)
        path='homeassistant/new.yaml';w.encryption.intention(tip(remote),path,True)
        (root/'.gitignore').write_text('*.yaml\n')
        refused=command(ctx,'native_review_save',dict(purpose='encryption',selected=[path],subject='Encryption fixture'))
        assert not refused['ok'] and refused['encryption_feedback']['phase']=='pre_effect'
        assert path in refused['message'] and 'No changes were published' in refused['message']
        assert ctx.read_state()['last_status']=='warning' and path in ctx.read_state()['last_message']
        assert any(row['outcome']=='failed' and (row.get('feedback') or {}).get('code')==refused['encryption_feedback']['code'] for row in ctx.read_state()['action_events']), [(row['outcome'],(row.get('feedback') or {}).get('code')) for row in ctx.read_state()['action_events']]
        (root/'.gitignore').unlink()
        reviewed=command(ctx,'native_review_save',dict(purpose='encryption',selected=[path],subject='Encryption fixture'))
        assert reviewed['ok'] and reviewed['encryption_feedback']['phase']=='reviewed'
        w.save.checkpoint=lambda phase:(_ for _ in ()).throw(RuntimeError('PRIVATE-STDERR-SENTINEL')) if phase=='published' else None
        outcome=save(ctx,reviewed['native_result'])
        assert not outcome['ok'] and outcome['encryption_feedback']['phase']=='unknown'
        assert 'No changes were published' not in outcome['message']
        operation=ctx.read_state()['active_operation'];assert operation
        inspected=command(ctx,'native_inspect_save',dict(operation_id=operation['command_id']))
        assert inspected['ok'] and inspected['encryption_feedback']['phase']=='published'
        assert any('stage=issued' in line for line in lines) and any('stage=published' in line for line in lines)
        assert 'PRIVATE-STDERR-SENTINEL' not in '\n'.join(lines+ctx.read_state()['last_details'])


def test_encryption_policy_diagnostic_sink_failure_and_stale_generation_are_inert(tmp_path, policy_diagnostic_age):
    from test_native_workflow import workflow
    from test_native_save import save_fixture, command, save, tip
    from test_native_encryption import new_key
    from native_encryption import KeyStore, request_scope
    from unittest import mock
    import web
    ctx,w,root,remote=save_fixture.__wrapped__(workflow.__wrapped__(tmp_path),tmp_path)
    with request_scope('policy-log-fault',lambda:None):
        w.encryption.store=KeyStore(w.data.parent,policy_diagnostic_age);new_key(w.encryption.store,policy_diagnostic_age,w.data.parent)
        path='homeassistant/new.yaml';w.encryption.intention(tip(remote),path,True)
        actual_write=ctx.write_state
        def fail_diagnostic(updates):
            if updates.get('last_action') in {'native_review_save','native_save'} and 'last_details' in updates:raise OSError('PRIVATE-TOKEN-LOG-SENTINEL')
            return actual_write(updates)
        with mock.patch.object(ctx,'write_state',side_effect=fail_diagnostic),mock.patch.object(ctx,'log',side_effect=OSError('PRIVATE-TOKEN-LOG-SENTINEL')):
            reviewed=command(ctx,'native_review_save',dict(purpose='encryption',selected=[path],subject='Encryption fixture'))
            assert reviewed['ok'],reviewed
            result=save(ctx,reviewed['native_result']);assert result['ok'] and result['native_result']['published']
        state=ctx.read_state();assert state['active_operation'] is None
        owner=next((key,value) for key,value in state['command_records'].items() if value['command']=='native_review_save')
        diagnostic=web._EncryptionDiagnostics(ctx,owner[0],state['operation_generation']-1,'native_review_save')
        before=ctx.read_state()['last_details'];diagnostic.emit('refused');assert ctx.read_state()['last_details']==before
        assert 'PRIVATE-TOKEN-LOG-SENTINEL' not in json.dumps(ctx.read_state())


def test_encryption_policy_diagnostics_newer_same_generation_cannot_be_replaced(tmp_path):
    import web
    from test_native_workflow import workflow
    from test_native_save import save_fixture,command
    ctx,w,root,remote=save_fixture.__wrapped__(workflow.__wrapped__(tmp_path),tmp_path)
    value=command(ctx,'native_review_save',dict(purpose='encryption',selected=[],subject='No effect'))
    state=ctx.read_state();owner=max(state['command_records'].values(),key=lambda row:row['accepted_at'])
    diagnostic=web._EncryptionDiagnostics(ctx,owner['command_id'],owner['generation'],'native_review_save')
    def newer(_line):
        current=ctx.read_state();records=dict(current['command_records']);records['newer']={**owner,'command_id':'newer','accepted_at':'9999-12-31T23:59:59Z'}
        ctx.write_state(dict(command_records=records,last_details=['newer operation'],last_message='newer operation'))
    ctx.log=newer;diagnostic.emit('refused')
    assert ctx.read_state()['last_details']==['newer operation']


def test_selection_diagnostic_unknown_metadata_never_formats_untrusted_exception():
    import errno
    from native_git import GitFailure
    from selection_diagnostics import project
    secret='DO-NOT-READ-MESSAGE-ARGS-CLASS-FILE-NOTES-OR-CAUSE'
    class Untrusted(Exception):
        def __str__(self):raise AssertionError('Exception text must not be inspected')
        def __repr__(self):raise AssertionError('Exception repr must not be inspected')
        @property
        def __traceback__(self):raise AssertionError('Custom traceback attribute must not be inspected')
    error=Untrusted(secret);error.diagnostic_code='scope_changed';error.diagnostic_context={'path':'/private/'+secret};error.__cause__=RuntimeError(secret)
    code=compile('raise supplied','/private/'+secret,'exec')
    try:exec(code,{'supplied':error})
    except Untrusted as caught:feedback=project(caught,'transform')
    assert feedback['code']=='unexpected_error' and feedback['context']['error_type']=='ApplicationError';assert secret not in json.dumps(feedback)
    malicious=GitFailure(secret,stderr=secret.encode(),stdout=secret.encode(),diagnostic_code=secret,diagnostic_context={'path':'homeassistant/.storage/auth','line':secret,'resource':secret,'limit':float('inf')})
    feedback=project(malicious,'transform');assert feedback['code']=='unexpected_error' and feedback['path']=='';assert secret not in json.dumps(feedback)
    feedback=project(PermissionError(errno.EACCES,secret,'/private/'+secret),'snapshot');assert feedback['code']=='io_permission' and feedback['context']['errno_name']=='EACCES';assert secret not in json.dumps(feedback)


@pytest.mark.parametrize('route',['/native-review-save','/native-review-apply','/native-apply-logs'])
@pytest.mark.parametrize('body',[b'[',b'\xff',b'{"command":1,"command":2}',b'{}'])
def test_bounded_request_catch_preserves_original_pre_effect_hierarchy(tmp_path,route,body):
    import action_logging
    from test_native_save import save_fixture,fingerprint
    from test_native_workflow import workflow,git
    ctx,w,root,remote=save_fixture.__wrapped__(workflow.__wrapped__(tmp_path),tmp_path)
    handler=web.create_handler(ctx) if 'web' in globals() else __import__('web').create_handler(ctx)
    request=handler.__new__(handler);request.path=route;request.command='POST';request.rfile=io.BytesIO(body);request.wfile=io.BytesIO();request.headers=Message()
    request.headers['Content-Type']='application/json';request.headers['Content-Length']=str(len(body));request.headers['Accept']='application/json';request.headers['X-HA-Ops-User-Action']='manual';codes=[]
    request.send_response=codes.append;request.send_header=lambda *args:None;request.end_headers=lambda:None
    before=(w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),dict(w.encryption.pending))
    request.do_POST()
    read_refusal=route=='/native-apply-logs' and body==b'{}'
    assert codes[-1]==(409 if read_refusal else 400)
    row=ctx.read_state()['action_events'][-1]
    assert row['outcome']=='failed' and row['feedback']['phase']==('read_failed' if read_refusal else 'operation_pre_effect') and row['hierarchy']
    assert row['stage']==row['feedback']['stage']==row['hierarchy'][0]['stage']
    assert row['hierarchy'][0]['role']=='failure' and row['hierarchy'][0]['causes'][0]['type']!='DetectedRefusal'
    assert (w._index(),git(remote,'show-ref'),fingerprint(root),w.scope.load().encode(),w.encryption.pending)==before


@pytest.mark.parametrize('status',[400,409,500])
@pytest.mark.parametrize('kind',['html','json'])
def test_real_response_adapter_records_rejected_status(tmp_path,status,kind):
    import action_logging,web
    from test_native_save import save_fixture
    from test_native_workflow import workflow
    ctx,*_=save_fixture.__wrapped__(workflow.__wrapped__(tmp_path),tmp_path)
    Handler=web.create_handler(ctx);request=Handler.__new__(Handler);request.path='/disk-usage';request.command='POST';request.wfile=io.BytesIO();codes=[]
    request.send_response=codes.append;request.send_header=lambda *args:None;request.end_headers=lambda:None
    with action_logging.scope(ctx,'disk_usage'):
        if kind=='html':request.send_html('Inert shell',status)
        else:request.send_json({'ok':False,'message':'Fixed safe refusal'},status)
    row=ctx.read_state()['action_events'][-1];assert codes==[status] and row['outcome'] in ('failed','unknown') and row['hierarchy']
    assert row['outcome']!='succeeded'
