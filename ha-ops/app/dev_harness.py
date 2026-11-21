import json
import shutil
import subprocess
import tempfile
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

import app_context
import jobs as job_logic
import state as state_store
import web
from native_workflow import NativeWorkflow


APP_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_INGRESS_TOKEN = "local-ha-ops"
FORBIDDEN_ROOTS = (
    Path("/data"),
    Path("/homeassistant"),
    Path("/addon_configs"),
    Path("/backup"),
    Path("/Users/purportex/Work/HA/ha-config"),
)
ALLOWED_FAKE_READS = {
    ("GET", "/addons"),
    ("GET", "/addons/self/info"),
    ("GET", "/mounts"),
    ("GET", "/backups/info"),
    ("GET", "/services/mqtt"),
    ("GET", "/supervisor/ping"),
}
FORBIDDEN_LIVE_RISK_PREFIXES = (
    "/core/",
    "/addons/",
    "/supervisor/update",
    "/supervisor/restart",
    "/supervisor/repair",
    "/backups/new",
)


def _resolved(path):
    return Path(path).expanduser().resolve()


def safe_root_guard(root, explicit=False):
    root = _resolved(root)
    for forbidden in FORBIDDEN_ROOTS:
        forbidden = _resolved(forbidden)
        if root == forbidden or forbidden in root.parents:
            raise RuntimeError(f"dev harness refuses unsafe root: {root}")
    temp_root = _resolved(tempfile.gettempdir())
    repo_dev_root = _resolved(APP_ROOT / ".ha-ops-dev")
    if root == temp_root or temp_root in root.parents:
        return root
    if explicit and (root == repo_dev_root or repo_dev_root in root.parents):
        return root
    raise RuntimeError(
        "dev harness root must be a temporary directory or an explicit path under ha-ops/.ha-ops-dev"
    )


def _run(command, cwd=None):
    result = subprocess.run(command, cwd=cwd, check=False, text=True, capture_output=True)
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or result.stdout.strip() or f"{command[0]} failed")
    return result


def seed_fixture_root(root):
    root = safe_root_guard(root, explicit=True)
    data_dir = root / "data"
    config_dir = root / "homeassistant"
    addon_configs_dir = root / "addon_configs"
    remote_dir = root / "remote.git"
    seed_repo = root / "seed-repo"
    for path in (data_dir, config_dir / ".storage", addon_configs_dir / "local_mqtt", data_dir / "work"):
        path.mkdir(parents=True, exist_ok=True)

    (config_dir / "configuration.yaml").write_text(
        "default_config:\ninput_boolean:\n  harness_live_only:\n    name: Harness live only\n"
    )
    (config_dir / ".storage" / "core.config").write_text(
        json.dumps({"version": 1, "data": {"time_zone": "UTC"}}, indent=2)
    )
    (addon_configs_dir / "local_mqtt" / "options.json").write_text(json.dumps({"fixture": True}, indent=2))

    _run(["git", "init", "--bare", str(remote_dir)])
    seed_repo.mkdir(parents=True, exist_ok=True)
    _run(["git", "init", "-b", "main"], cwd=seed_repo)
    _run(["git", "config", "user.email", "ha-ops-dev-harness@example.invalid"], cwd=seed_repo)
    _run(["git", "config", "user.name", "HA Ops Dev Harness"], cwd=seed_repo)
    (seed_repo / "homeassistant").mkdir(parents=True, exist_ok=True)
    (seed_repo / "homeassistant" / "configuration.yaml").write_text(
        "default_config:\ninput_boolean:\n  harness_git_only:\n    name: Harness git only\n"
    )
    (seed_repo / "ha-ops.json").write_text(
        json.dumps(
            {
                "targets": [
                    {
                        "id": "homeassistant",
                        "type": "homeassistant",
                        "source": "homeassistant",
                        "apply": True,
                    }
                ]
            },
            indent=2,
        )
    )
    _run(["git", "add", "-A"], cwd=seed_repo)
    _run(["git", "commit", "-m", "Seed HA Ops harness fixture"], cwd=seed_repo)
    _run(["git", "remote", "add", "origin", str(remote_dir)], cwd=seed_repo)
    _run(["git", "push", "-u", "origin", "main"], cwd=seed_repo)
    for branch in ("ha-ops/ha-live", "ha-ops/base"):
        _run(["git", "branch", branch], cwd=seed_repo)
        _run(["git", "push", "origin", branch], cwd=seed_repo)

    options = {
        "repo_url": str(remote_dir),
        "repo_branch": "main",
        "repo_path": "ha-config",
        "manifest_path": "ha-ops.json",
        "apply_path": "homeassistant",
        "require_fresh_backup": False,
        "time_zone": "UTC",
    }
    (data_dir / "options.json").write_text(json.dumps(options, indent=2, sort_keys=True))
    return {
        "root": root,
        "data_dir": data_dir,
        "config_dir": config_dir,
        "addon_configs_dir": addon_configs_dir,
        "remote_dir": remote_dir,
        "seed_repo": seed_repo,
        "options": options,
    }


class FakeSupervisor:
    def __init__(self):
        self.calls = []
        self.core_check_failures = 0
        self.allow_native_validation = False

    def call(self, method, path, payload=None, timeout=None):
        method = str(method or "GET").upper()
        path = str(path or "")
        record = {"method": method, "path": path, "payload": payload, "timeout": timeout}
        self.calls.append(record)
        if path == "/core/check" and self.core_check_failures:
            self.core_check_failures -= 1
            return {"result":"error", "message":"Fixture forced validation failure"}
        if self.allow_native_validation and path in {"/core/check", "/core/api/services/homeassistant/reload_all", "/core/api/services/frontend/reload_themes"}:
            return {"result":"ok"}
        if (method, path) in ALLOWED_FAKE_READS or (method == "GET" and path.startswith("/addons/") and path.endswith("/info")):
            return self._fake_response(path)
        if method != "GET" or any(path.startswith(prefix) for prefix in FORBIDDEN_LIVE_RISK_PREFIXES):
            record["forbidden"] = True
            raise RuntimeError(f"dev harness fake Supervisor forbids {method} {path}")
        return self._fake_response(path)

    def _fake_response(self, path):
        if path == "/addons":
            return {"addons": [{"slug": "local_mqtt", "name": "Local MQTT"}]}
        if path.startswith("/addons/") and path.endswith("/info"):
            slug = path.split("/")[2]
            return {"slug": slug, "name": slug.replace("_", " ").title(), "state": "started"}
        if path == "/mounts":
            return {"mounts": []}
        if path == "/backups/info":
            return {"backups": []}
        if path == "/services/mqtt":
            return {"host": "127.0.0.1", "port": 1883}
        return {"result": "ok"}


class HarnessScenarioController:
    def __init__(self):
        self._lock = threading.Lock()
        self._gates = {}
        self.counters = {
            "started_jobs": {},
            "held_jobs": {},
            "completed_jobs": {},
            "duplicate_rejections": {},
            "retained_topics_cleared": 0,
            "ws_replays_seen": 0,
            "log_markers_emitted": 0,
        }
        self.events = []
        self.last_save_commit_subject = None
        self.backup_policy = None
        self.backup_max_age_hours = 24
        self.counters["backup_gate_calls"] = 0
        self.counters["backup_acknowledgements"] = 0

    def arm(self, action, gate):
        action = self._normalize_action(action)
        gate = str(gate or "running")
        with self._lock:
            self._gates[(action, gate)] = {
                "armed": True,
                "held": threading.Event(),
                "release": threading.Event(),
                "phase": "gate-armed",
            }
            self.events.append({"action": action, "gate": gate, "phase": "gate-armed"})
        return {"ok": True, "action": action, "gate": gate}

    def release(self, action, gate):
        action = self._normalize_action(action)
        gate = str(gate or "running")
        with self._lock:
            item = self._gates.get((action, gate))
            if item is None:
                return {"ok": False, "status": 404, "message": "gate is not armed"}
            item["phase"] = "gate-released"
            self.events.append({"action": action, "gate": gate, "phase": "gate-released"})
            item["release"].set()
        return {"ok": True, "action": action, "gate": gate}

    def record_duplicate_rejection(self, action):
        action = self._normalize_action(action)
        with self._lock:
            self.counters["duplicate_rejections"][action] = self.counters["duplicate_rejections"].get(action, 0) + 1
            self.events.append({"action": action, "phase": "duplicate-rejected"})

    def record_ws_replay(self):
        with self._lock:
            self.counters["ws_replays_seen"] += 1
            self.events.append({"phase": "ws-replay"})

    def wait_native(self, action, gate="running"):
        """Pause a real native adapter call using the existing fixture gate."""
        with self._lock:
            item = self._gates.get((action, gate))
            self.counters["started_jobs"][action] = self.counters["started_jobs"].get(action, 0) + 1
            if item is not None:
                item["phase"] = "running-held"
                item["held"].set()
                self.counters["held_jobs"][action] = self.counters["held_jobs"].get(action, 0) + 1
        if item is not None and not item["release"].wait(timeout=30):
            raise RuntimeError("Native fixture gate timed out")

    def run_job(self, ctx, action, lock_acquired=False, commit_subject=None, backup_mode="normal", preview_backup_mode="normal"):
        action = self._normalize_action(action)
        if not job_logic.enter_run_lock(ctx, action, lock_acquired):
            return False
        outcome = True
        gate = "running"
        details = [f"HARNESS {action} running-held"]
        try:
            with self._lock:
                self.counters["started_jobs"][action] = self.counters["started_jobs"].get(action, 0) + 1
                if action == "save":
                    self.last_save_commit_subject = commit_subject
                item = self._gates.get((action, gate))
                if item is not None:
                    item["phase"] = "running-held"
                    item["held"].set()
                    self.counters["held_jobs"][action] = self.counters["held_jobs"].get(action, 0) + 1
                    self.events.append({"action": action, "gate": gate, "phase": "running-held"})
                self.counters["log_markers_emitted"] += 1
            ctx.write_state(
                {
                    "last_run_at": ctx.utc_now(),
                    "last_status": "running",
                    "last_action": action,
                    "last_message": f"HARNESS {action} running-held",
                    "last_details": details,
                }
            )
            if item is not None and not item["release"].wait(timeout=30):
                raise RuntimeError(f"dev harness gate timed out: {action}/{gate}")
            if action == "preview":
                refusal = job_logic.preview_backup_gate(ctx, ctx.load_options(), preview_backup_mode)
                if not isinstance(refusal, job_logic.PreviewBackupAdmission):
                    return refusal
                outcome = self._write_apply_preview(ctx, details, refusal)
            elif action == "save_preview":
                self._write_save_preview(ctx, details)
            elif action == "apply":
                if self.backup_policy is not None:
                    if backup_mode == "acknowledge":
                        status, slug, _policy = job_logic.backups.read_only_admission(ctx, ctx.load_options())
                        if status == "unavailable":
                            raise RuntimeError("Backup status unavailable; acknowledged Apply cannot proceed.")
                        self.counters["backup_acknowledgements"] += 1
                    else:
                        self.counters["backup_gate_calls"] += 1
                        if self.backup_policy in {"missing", "stale"}:
                            state = ctx.read_state()
                            ctx.write_state({"last_status": "warning", "last_message": f"No fresh system backup found within {self.backup_max_age_hours} hour(s)"})
                            return job_logic.ApplyBackupRefusal(
                                state["active_operation"]["command_id"], state["operation_generation"], self.backup_max_age_hours,
                                job_logic.backups.policy_identity(ctx.load_options(), ctx.option_bool),
                            )
                self._write_apply_complete(ctx, details)
            elif action == "deleted_devices_preview":
                self._write_deleted_devices_preview(ctx, details)
            elif action == "deleted_devices_delete":
                self._write_deleted_devices_pending(ctx, details)
            elif action == "deleted_devices_confirm":
                self._write_deleted_devices_confirmed(ctx, details)
            elif action == "deleted_devices_revert":
                self._write_deleted_devices_reverted(ctx, details)
            elif action == "retained_devices_preview":
                self._write_retained_devices_preview(ctx, details)
            elif action == "retained_devices_delete":
                self._write_retained_devices_delete(ctx, details)
            else:
                self._write_save_complete(ctx, details)
            with self._lock:
                self.counters["completed_jobs"][action] = self.counters["completed_jobs"].get(action, 0) + 1
                self.events.append({"action": action, "phase": "terminal"})
            return outcome
        except Exception as exc:
            if action == "preview":
                return job_logic.PreviewBackupInvalidated()
            ctx.write_state(
                {
                    "last_run_at": ctx.utc_now(),
                    "last_status": "error",
                    "last_action": action,
                    "last_message": str(exc),
                    "last_details": [*details, str(exc)],
                }
            )
            return False
        finally:
            job_logic.release_run_lock(ctx)

    def diagnostics(self, ctx=None):
        with self._lock:
            gates = {
                f"{action}:{gate}": {
                    "phase": item["phase"],
                    "held": item["held"].is_set(),
                    "released": item["release"].is_set(),
                }
                for (action, gate), item in self._gates.items()
            }
            payload = {
                "ok": True,
                "gates": gates,
                "counters": json.loads(json.dumps(self.counters)),
                "events": list(self.events[-50:]),
                "last_save_commit_subject": self.last_save_commit_subject,
            }
        if ctx is not None:
            state = ctx.read_state()
            payload["state"] = {
                "last_status": state.get("last_status"),
                "last_action": state.get("last_action"),
                "last_message": state.get("last_message"),
                "operation_generation": state.get("operation_generation"),
                "job_running": web.job_is_running(ctx, state),
                "state_sequence": ctx.state_change_sequence(),
            }
        return payload

    def _write_apply_preview(self, ctx, details, admission):
        path = "homeassistant/configuration.yaml"
        second_path = "homeassistant/packages/harness.yaml"
        diff = (
            "diff --git a/homeassistant/configuration.yaml b/homeassistant/configuration.yaml\n"
            "--- a/homeassistant/configuration.yaml\n"
            "+++ b/homeassistant/configuration.yaml\n"
            "@@ -1,2 +1,3 @@\n"
            " default_config:\n"
            "+input_boolean:\n"
            "+  harness_git_only:\n"
            "diff --git a/homeassistant/packages/harness.yaml b/homeassistant/packages/harness.yaml\n"
            "new file mode 100644\n"
            "--- /dev/null\n"
            "+++ b/homeassistant/packages/harness.yaml\n"
            "@@ -0,0 +1,2 @@\n"
            "+input_boolean:\n"
            "+  harness_git_package:\n"
        )
        check = {**admission.check, "generation": admission.generation + 1}
        final = ctx.publish_preview_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "preview",
                "last_message": "Harness Git to HA preview finished.",
                "last_details": [*details, "Harness Git to HA preview finished."],
                "preview_backup_check": check,
                "last_diff": diff,
                "last_diff_generated_at": ctx.utc_now(),
                "last_preview_commit": "harness-preview",
                "last_preview_fingerprint": "harness-preview-fingerprint",
                "last_preview_deletions": 0,
                "last_preview_storage_changes": False,
                "last_preview_storage_paths": [],
                "last_preview_live_fingerprints": {"homeassistant": {
                    "version": 1, "hash": "sha256:harness-live-fingerprint",
                    "counts": {"automations": 1, "scripts": 0, "scenes": 0},
                    "ids": {"automations": ["harness-live"], "scripts": [], "scenes": []},
                }},
                "last_preview_warnings": [],
                "last_preview_paths": [path, second_path],
                "last_preview_conflicts": False,
                "last_preview_conflict_paths": [],
                "apply_preview_resolutions": {},
                "apply_preview_selected_paths": [],
            }, admission.operation, admission.generation, admission.check,
        )
        return job_logic.PreviewJobOutcome(True, "success", final["last_message"], check, admission.operation, int(final["operation_generation"]))

    def _write_save_preview(self, ctx, details):
        path = "homeassistant/configuration.yaml"
        second_path = "homeassistant/packages/live_harness.yaml"
        long_value = "x" * 2200
        diff = (
            "diff --git a/homeassistant/configuration.yaml b/homeassistant/configuration.yaml\n"
            "--- a/homeassistant/configuration.yaml\n"
            "+++ b/homeassistant/configuration.yaml\n"
            "@@ -1,2 +1,3 @@\n"
            " default_config:\n"
            "+input_boolean:\n"
            "+  harness_live_only:\n"
            f"+  harness_long_line: \"{long_value}\"\n"
            "diff --git a/homeassistant/packages/live_harness.yaml b/homeassistant/packages/live_harness.yaml\n"
            "new file mode 100644\n"
            "--- /dev/null\n"
            "+++ b/homeassistant/packages/live_harness.yaml\n"
            "@@ -0,0 +1,2 @@\n"
            "+input_boolean:\n"
            "+  harness_live_package:\n"
        )
        summary = (
            "Save preview changes (2):\n"
            "- Modified: homeassistant/configuration.yaml\n"
            "- Added: homeassistant/packages/live_harness.yaml"
        )
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "save_preview",
                "last_message": "Harness HA to Git preview finished.",
                "last_details": [*details, "Harness HA to Git preview finished."],
                "last_save_preview": summary,
                "last_save_diff": diff,
                "last_save_diff_generated_at": ctx.utc_now(),
                "last_save_preview_commit": "harness-save-preview",
                "last_save_preview_fingerprint": "harness-save-preview-fingerprint",
                "last_save_preview_warnings": [],
                "last_save_preview_paths": [path, second_path],
                "last_save_preview_conflicts": False,
                "last_save_preview_conflict_paths": [],
                "last_save_commit_subject": "Harness save preview",
                "save_preview_resolutions": {},
                "save_preview_selected_paths": [],
            }
        )

    def _write_apply_complete(self, ctx, details):
        ctx.write_state(
            {
                **state_store.APPLY_PREVIEW_CLEAR_UPDATES,
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "apply",
                "last_message": "Harness Git automation applied to HA.",
                "last_details": [*details, "Harness Git automation applied to HA."],
                "post_apply_save_recommended": True,
            }
        )

    def _write_save_complete(self, ctx, details):
        ctx.write_state(
            {
                **state_store.SAVE_PREVIEW_CLEAR_UPDATES,
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "save",
                "last_message": "Harness live HA changes committed to Git.",
                "last_details": [*details, "Harness live HA changes committed to Git."],
                "post_apply_save_recommended": False,
            }
        )

    def _write_deleted_devices_preview(self, ctx, details):
        tree = self._deleted_devices_tree("preview")
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_preview",
                "last_message": "Harness deleted devices preview finished.",
                "last_details": [*details, "Harness deleted devices preview finished."],
                "last_deleted_devices_preview": "Harness deleted devices preview.",
                "last_deleted_devices_tree": tree,
                "last_deleted_devices_tree_error": "",
                "last_deleted_devices_enrichment": {
                    "schema": 1,
                    "devices": [
                        {
                            "id": "deleted-device",
                            "recovered_name": "Detached Button",
                            "manufacturer": "Example",
                            "model": "Button",
                            "model_id": "",
                            "identifiers": [["mqtt", "zigbee2mqtt_0xaaaabbbbccccdddd"]],
                            "source_commit": "abcdef1234567890",
                            "source_path": "homeassistant/.storage/core.device_registry",
                        }
                    ],
                },
                "last_deleted_devices_rows": [
                    {
                        "id": "deleted-device",
                        "recovered_name": "Detached Button",
                        "recovered_manufacturer": "Example",
                        "recovered_model": "Button",
                        "recovered_identifiers": [["mqtt", "zigbee2mqtt_0xaaaabbbbccccdddd"]],
                    },
                    {
                        "id": "2f0973a7c988fe6d6d82405840dfbaa",
                        "entity_id": "binary_sensor.zigbee2mqtt_running",
                    },
                    {
                        "id": "29192c5e43314167861757da9f9dc53b",
                        "entity_id": "binary_sensor.kitchen_presence_occupancy",
                        "recovered_name": "Kitchen Presence Occupancy",
                    },
                ],
                "last_deleted_devices_count": 3,
                "last_deleted_devices_device_count": 1,
                "last_deleted_devices_entity_count": 2,
                "last_deleted_devices_fingerprint": "harness-deleted-fingerprint",
                "last_deleted_devices_generated_at": ctx.utc_now(),
            }
        )

    def _write_deleted_devices_pending(self, ctx, details):
        storage = ctx.config_dir / ".storage"
        storage.mkdir(parents=True, exist_ok=True)
        current_registry = storage / "core.device_registry"
        rollback_path = ctx.dev_harness_root / "data" / "work" / "harness-deleted-rollback.json"
        rollback_path.parent.mkdir(parents=True, exist_ok=True)
        current_registry.write_text(json.dumps({"data": {"devices": [], "deleted_devices": []}}, indent=2))
        rollback_path.write_text(
            json.dumps(
                {
                    "data": {
                        "devices": [],
                        "deleted_devices": [{"id": "deleted-device", "name": "Detached Button"}],
                    }
                },
                indent=2,
            )
        )
        ctx.write_state(
            {
                **state_store.RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES,
                **state_store.INTERNAL_IDS_PREVIEW_CLEAR_UPDATES,
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_delete",
                "last_message": "Harness deleted devices cleanup is waiting for confirmation.",
                "last_details": [*details, "Harness deleted devices cleanup is waiting for confirmation."],
                "last_deleted_devices_preview": "No deleted devices or entities found.",
                "last_deleted_devices_rows": [],
                "last_deleted_devices_tree": None,
                "last_deleted_devices_tree_error": "",
                "last_deleted_devices_enrichment": None,
                "last_deleted_devices_count": 0,
                "last_deleted_devices_device_count": 0,
                "last_deleted_devices_entity_count": 0,
                "deleted_devices_pending_confirmation": True,
                "deleted_devices_rollback_path": str(rollback_path),
                "deleted_devices_pending_device_count": 1,
                "deleted_devices_pending_entity_count": 0,
                "deleted_devices_pending_tree": self._deleted_devices_tree("pending"),
                "deleted_devices_pending_tree_error": "",
            }
        )

    def _deleted_devices_tree(self, generated_from):
        return {
            "schema": 1,
            "generated_from": generated_from,
            "counts": {"devices": 4, "deleted_entities": 7, "active_entities": 0, "orphan_deleted_entities": 0},
            "warnings": [],
            "device_groups": [
                {
                    "device": {
                        "id": "b31f14db9f048950d3525ebb1f34ed93",
                        "label": "Old Zigbee2MQTT",
                        "name": "Old Zigbee2MQTT",
                        "manufacturer": "App",
                        "model": "Supervisor",
                        "model_id": "",
                        "area": "",
                        "identifiers": [["hassio", "61804cda_old_z2m"]],
                        "source_commit": "abcdef1234567890",
                        "source_path": "homeassistant/.storage/core.device_registry",
                    },
                    "deleted_entities": [{"id": "entity-a", "entity_id": "binary_sensor.zigbee2mqtt_running", "name": ""}],
                    "active_entities": [],
                    "counts": {"deleted_entities": 1, "active_entities": 0},
                    "presentation_reason": {
                        "kind": "previous_zigbee2mqtt_app",
                        "old_slug": "old_z2m",
                        "current_slug": "new_z2m",
                    },
                },
                {
                    "device": {
                        "id": "mosquitto-app",
                        "label": "Mosquitto",
                        "name": "Mosquitto",
                        "manufacturer": "App",
                        "model": "Supervisor",
                        "model_id": "",
                        "area": "",
                        "identifiers": [["hassio", "61804cda_mosquitto"]],
                        "source_commit": "",
                        "source_path": "",
                    },
                    "deleted_entities": [{"id": "entity-mosquitto", "entity_id": "sensor.mosquitto_status", "name": ""}],
                    "active_entities": [],
                    "counts": {"deleted_entities": 1, "active_entities": 0},
                },
                {
                    "device": {
                        "id": "kitchen_presence",
                        "label": "Kitchen Presence",
                        "name": "Kitchen Presence",
                        "manufacturer": "Example",
                        "model": "Presence Sensor",
                        "model_id": "",
                        "area": "Kitchen",
                        "identifiers": [["zha", "a4:c1:38:a3:71:09:9d:d7"]],
                        "source_commit": "",
                        "source_path": "",
                    },
                    "deleted_entities": [
                        {"id": "entity-b", "entity_id": "binary_sensor.kitchen_presence_occupancy", "name": "Kitchen Presence Occupancy"},
                        {"id": "entity-e", "entity_id": "sensor.tze204_qasjif9e_ts0601_rssi", "name": ""},
                        {"id": "entity-f", "entity_id": "sensor.tze204_qasjif9e_ts0601_lqi", "name": ""},
                    ],
                    "active_entities": [],
                    "counts": {"deleted_entities": 3, "active_entities": 0},
                },
                {
                    "device": {
                        "id": "kitchen_rc",
                        "label": "Kitchen RC",
                        "name": "Kitchen RC",
                        "manufacturer": "",
                        "model": "",
                        "model_id": "",
                        "area": "",
                        "identifiers": [],
                        "source_commit": "",
                        "source_path": "",
                    },
                    "deleted_entities": [
                        {"id": "entity-c", "entity_id": "sensor.kitchen_rc_battery", "name": ""},
                        {"id": "entity-d", "entity_id": "sensor.kitchen_rc_linkquality", "name": ""},
                    ],
                    "active_entities": [],
                    "counts": {"deleted_entities": 2, "active_entities": 0},
                },
            ],
            "orphan_entity_groups": [],
        }

    def _write_deleted_devices_reverted(self, ctx, details):
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_revert",
                "last_message": "Harness deleted devices cleanup reverted.",
                "last_details": [*details, "Harness deleted devices cleanup reverted."],
                "deleted_devices_pending_confirmation": False,
                "deleted_devices_rollback_path": None,
                "deleted_devices_pending_device_count": 0,
                "deleted_devices_pending_entity_count": 0,
                "deleted_devices_pending_tree": None,
                "deleted_devices_pending_tree_error": "",
            }
        )

    def _write_deleted_devices_confirmed(self, ctx, details):
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_confirm",
                "last_message": "Harness deleted devices cleanup confirmed.",
                "last_details": [*details, "Harness deleted devices cleanup confirmed."],
                "deleted_devices_pending_confirmation": False,
                "deleted_devices_rollback_path": None,
                "deleted_devices_pending_device_count": 0,
                "deleted_devices_pending_entity_count": 0,
                "deleted_devices_pending_tree": None,
                "deleted_devices_pending_tree_error": "",
            }
        )

    def _retained_rows(self, suffix="a"):
        return [
            {
                "identity": f"harness-retained-{suffix}",
                "selected": True,
                "identifiers": ["mqtt", f"zigbee2mqtt_0xaaaabbbbccccddd{suffix}"],
                "name": f"retained_{suffix}",
                "manufacturer": "Example",
                "model": "Battery button",
                "retained_topics": [f"homeassistant/device_automation/0xaaaabbbbccccddd{suffix}/action_hold/config"],
            }
        ]

    def _write_retained_devices_preview(self, ctx, details):
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "retained_devices_preview",
                "last_message": "Harness retained devices preview finished.",
                "last_details": [*details, "Harness retained devices preview finished."],
                "last_retained_devices_preview": "Harness retained devices preview.",
                "last_retained_devices_rows": self._retained_rows("a"),
                "last_retained_devices_count": 1,
                "last_retained_devices_fingerprint": "harness-retained-fingerprint-a",
                "last_retained_devices_generated_at": ctx.utc_now(),
                "last_retained_devices_device_registry_fingerprint": "harness-device-registry-fingerprint",
                "last_retained_devices_scanned_paths": ["zigbee2mqtt/state.json"],
            }
        )

    def replace_retained_preview(self, ctx):
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "retained_devices_preview",
                "last_message": "Harness retained devices preview replaced.",
                "last_details": ["Harness retained devices preview replaced."],
                "last_retained_devices_preview": "Harness retained devices preview B.",
                "last_retained_devices_rows": self._retained_rows("b"),
                "last_retained_devices_count": 1,
                "last_retained_devices_fingerprint": "harness-retained-fingerprint-b",
                "last_retained_devices_generated_at": ctx.utc_now(),
            }
        )
        return {"ok": True}

    def _write_retained_devices_delete(self, ctx, details):
        with self._lock:
            self.counters["retained_topics_cleared"] += 1
        ctx.write_state(
            {
                **state_store.RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES,
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "retained_devices_delete",
                "last_message": "Deleted retained discovery for 1 retained device candidate(s).",
                "last_details": [*details, "Deleted retained discovery for 1 retained device candidate(s)."],
            }
        )

    def _normalize_action(self, action):
        action = str(action or "").replace("-", "_")
        if action not in {
            "native_prepare", "native_confirm_selection", "native_preview", "native_save", "native_apply",
            "preview",
            "save_preview",
            "apply",
            "save",
            "deleted_devices_preview",
            "deleted_devices_delete",
            "deleted_devices_confirm",
            "deleted_devices_revert",
            "retained_devices_preview",
            "retained_devices_delete",
        }:
            raise RuntimeError(f"unsupported dev harness action: {action}")
        return action


class DevHarnessContext(app_context.AppContext):
    def __init__(self, root, host="127.0.0.1", port=0):
        fixture = seed_fixture_root(root)
        self.dev_harness_root = fixture["root"]
        self.dev_harness_enabled = True
        self.fake_supervisor = FakeSupervisor()
        self.harness_controller = HarnessScenarioController()
        self.dev_harness_backend_version = None
        super().__init__(
            data_dir=fixture["data_dir"],
            config_dir=fixture["config_dir"],
            addon_configs_dir=fixture["addon_configs_dir"],
            addon_config_path=APP_ROOT / "config.yaml",
            host=host,
            port=int(port),
        )

    def call_supervisor(self, method, path, payload=None, timeout=None):
        return self.fake_supervisor.call(method, path, payload=payload, timeout=timeout)

    def addon_version(self):
        if self.dev_harness_backend_version:
            return self.dev_harness_backend_version
        return super().addon_version()

    def get_installed_addons(self):
        return self.fake_supervisor.call("GET", "/addons").get("addons", [])

    def get_addon_info(self, slug):
        return self.fake_supervisor.call("GET", f"/addons/{slug}/info")

    def addon_action(self, slug, action):
        return self.fake_supervisor.call("POST", f"/addons/{slug}/{action}")

    def core_stop(self):
        return self.fake_supervisor.call("POST", "/core/stop")

    def core_start(self):
        return self.fake_supervisor.call("POST", "/core/start")

    def core_restart(self):
        return self.fake_supervisor.call("POST", "/core/restart")

    def core_reload_yaml(self):
        return super().core_reload_yaml()

    def core_reload_lovelace(self):
        return self.fake_supervisor.call("POST", "/core/reload_lovelace")

    def core_reload_themes(self):
        return super().core_reload_themes()

    def create_ha_backup(self, name_prefix, backup_location=None):
        return self.fake_supervisor.call("POST", "/backups/new/full")

    def backup_manager_info(self):
        return self.fake_supervisor.call("GET", "/backups/info")

    def backup_mount_info(self):
        return self.fake_supervisor.call("GET", "/mounts")

    def latest_system_backup_status(self, options=None):
        self.harness_controller.counters["backup_inventory_queries"] = self.harness_controller.counters.get("backup_inventory_queries", 0) + 1
        policy = self.harness_controller.backup_policy or "fresh"
        return {"available": policy != "unavailable", "refusal_reason": policy if policy in {"missing", "stale"} else None,
                "stale": policy != "fresh", "backup": {"slug": "harness-fresh"} if policy == "fresh" else None,
                "max_age_hours": self.harness_controller.backup_max_age_hours}

    def run_preview_job(self, preview_backup_mode="normal", lock_acquired=False):
        return self.harness_controller.run_job(self, "preview", lock_acquired=lock_acquired, preview_backup_mode=preview_backup_mode)

    def run_save_preview_job(self, lock_acquired=False):
        return self.harness_controller.run_job(self, "save_preview", lock_acquired=lock_acquired)

    def run_apply_job(self, backup_mode="normal", lock_acquired=False):
        return self.harness_controller.run_job(self, "apply", lock_acquired=lock_acquired, backup_mode=backup_mode)

    def run_save_job(self, commit_subject=None, lock_acquired=False):
        return self.harness_controller.run_job(self, "save", lock_acquired=lock_acquired, commit_subject=commit_subject)

    def run_deleted_devices_preview_job(self, lock_acquired=False):
        return self.harness_controller.run_job(self, "deleted_devices_preview", lock_acquired=lock_acquired)

    def run_deleted_devices_delete_job(self, lock_acquired=False):
        return self.harness_controller.run_job(self, "deleted_devices_delete", lock_acquired=lock_acquired)

    def run_deleted_devices_revert_job(self, lock_acquired=False):
        return self.harness_controller.run_job(self, "deleted_devices_revert", lock_acquired=lock_acquired)

    def run_retained_devices_preview_job(self, lock_acquired=False):
        return self.harness_controller.run_job(self, "retained_devices_preview", lock_acquired=lock_acquired)

    def run_retained_devices_delete_job(self, selected, lock_acquired=False):
        return job_logic.run_retained_devices_delete_job(selected, self.job_deps(), lock_acquired=lock_acquired)

    def clear_retained_discovery_topic(self, topic):
        with self.harness_controller._lock:
            self.harness_controller.counters["retained_topics_cleared"] += 1
        return None

    def deleted_devices_cleanup_status(self, rollback_path):
        return {"removed": 1, "current": 0, "added": 0, "returned": 0, "removed_devices": 1, "removed_entities": 0, "current_devices": 0, "current_entities": 0, "added_devices": 0, "added_entities": 0}

    def deleted_devices_pending_diff(self, rollback_path):
        return "--- deleted devices before cleanup\n+++ deleted devices now\n@@ -1 +0,0 @@\n- deleted-device\n"

    def deleted_devices_pending_tree(self, rollback_path):
        return self.harness_controller._deleted_devices_tree("pending")

    def dev_harness_record_duplicate_rejection(self, action):
        self.harness_controller.record_duplicate_rejection(action)

    def dev_harness_record_ws_replay(self):
        self.harness_controller.record_ws_replay()

    def dev_harness_handle_get(self, route, parsed):
        if route == "/__dev_harness__/diagnostics":
            payload = self.harness_controller.diagnostics(self)
            payload["supervisor_calls"] = [
                {"method": call["method"], "path": call["path"], "forbidden": bool(call.get("forbidden"))}
                for call in self.fake_supervisor.calls
            ]
            return payload
        return None

    def dev_harness_handle_post(self, route, body):
        if route == "/__dev_harness__/backup-policy":
            policy = _first(body, "policy")
            if policy not in {"missing", "stale", "fresh", "unavailable"}:
                return {"ok": False, "status": 400}
            hours = _first(body, "hours") or "24"
            if not hours.isdecimal() or not 1 <= int(hours) <= 168:
                return {"ok": False, "status": 400}
            options = self.load_options()
            options.update(require_fresh_backup=True, backup_max_age_hours=int(hours))
            self.options_path.write_text(json.dumps(options))
            self.harness_controller.backup_max_age_hours = int(hours)
            self.harness_controller.backup_policy = policy
            return {"ok": True}
        if route == "/__dev_harness__/seed-internal-ids":
            config = self.internal_ids_config_dir()
            storage = config / ".storage"
            z2m = config / "zigbee2mqtt"
            storage.mkdir(parents=True, exist_ok=True)
            z2m.mkdir(parents=True, exist_ok=True)
            (storage / "core.entity_registry").write_text(json.dumps({"data": {"entities": [
                {"id": "11111111111111111111111111111111", "entity_id": "switch.fixture", "device_id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}
            ]}}))
            (storage / "core.device_registry").write_text(json.dumps({"data": {"devices": [
                {"id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", "identifiers": [["mqtt", "zigbee2mqtt_0x00124b00226b31f8"]], "name": "fixture_remote"}
            ]}}))
            (z2m / "state.json").write_text(json.dumps([{"ieee_address": "0x00124b00226b31f8", "friendly_name": "fixture_remote"}]))
            (config / "automations.yaml").write_text("""- id: 'fixture'
  alias: Fixture action
  triggers: []
  conditions: []
  actions:
  - type: turn_on
    device_id: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
    entity_id: '11111111111111111111111111111111'
    domain: switch
""")
            return {"ok": True}
        if route == "/__dev_harness__/arm":
            return self.harness_controller.arm(_first(body, "action"), _first(body, "gate") or "running")
        if route == "/__dev_harness__/release":
            return self.harness_controller.release(_first(body, "action"), _first(body, "gate") or "running")
        if route == "/__dev_harness__/clear-previews":
            self.write_state(state_store.ALL_PREVIEW_CLEAR_UPDATES)
            return {"ok": True}
        if route == "/__dev_harness__/seed-registry-preview":
            path = "homeassistant/.storage/core.entity_registry"
            diff = "\n".join([
                f"diff --git a/{path} b/{path}",
                f"--- a/{path}",
                f"+++ b/{path}",
                "@@ -1,2 +1,2 @@",
                '-      {"entity_id":"sensor.old","id":"same","name":"Old"},',
                '-      {"entity_id":"sensor.removed","id":"gone","name":"Removed"},',
                '+      {"entity_id":"sensor.new","id":"same","name":"New"},',
                '+      {"entity_id":"sensor.added","id":"fresh","name":"Added"},',
            ])
            self.write_state({
                **state_store.ALL_PREVIEW_CLEAR_UPDATES,
                "last_status": "success",
                "last_action": "save_preview",
                "last_save_diff": diff,
                "last_save_preview_commit": "harness-registry-preview",
                "last_save_preview_fingerprint": "harness-registry-preview-fingerprint",
                "last_save_preview_paths": [path],
            })
            return {"ok": True, "path": path}
        if route == "/__dev_harness__/replace-retained-preview":
            return self.harness_controller.replace_retained_preview(self)
        if route == "/__dev_harness__/backend-version":
            version = str(_first(body, "version")).strip()
            if not version:
                raise RuntimeError("version is required")
            self.dev_harness_backend_version = version
            return {"ok": True, "backend_version": version}
        return None


def _first(body, name):
    value = body.get(name, [""])
    return value[0] if isinstance(value, list) else value


class NativeHarnessWorkflow(NativeWorkflow):
    """Real Git and filesystem adapter, with only a test scheduling gate."""
    def __init__(self, ctx):
        super().__init__(ctx.data_dir / "native", ctx.dev_harness_root,
                         ctx.dev_harness_root / "remote.git")
        self.controller = ctx.harness_controller
        ctx.fake_supervisor.allow_native_validation = True
        self.save.checkpoint = self.save_checkpoint
        def apply_checkpoint(phase):
            self.controller.wait_native("native_apply", phase)
            if phase == "validating":
                with self.controller._lock:
                    fault = self.controller._gates.get(("native_apply", "fail-validation"))
                    if fault and fault.get("armed"):
                        fault["armed"] = False
                        ctx.fake_supervisor.core_check_failures = 1
        self.apply.checkpoint = apply_checkpoint

    def save_checkpoint(self, phase):
        self.controller.wait_native("native_save", phase)
        if phase == "published":
            with self.controller._lock:
                fault = self.controller._gates.get(("native_save", "lost-response"))
                if fault and fault.get("armed"):
                    fault["armed"] = False
                    raise RuntimeError("Fixture lost response after remote accepted Save; Inspect publication")

    def prepare(self, options):
        self.controller.wait_native("native_prepare")
        return super().prepare(options)

    def confirm(self, payload):
        self.controller.wait_native("native_confirm_selection")
        return super().confirm(payload)

    def preview(self, options=None, exact_paths=None):
        self.controller.wait_native("native_preview")
        return super().preview(options, exact_paths=exact_paths)


def create_context(root=None, host="127.0.0.1", port=0, keep_root=False):
    if root is None:
        root = tempfile.mkdtemp(prefix="ha-ops-dev-harness-")
        explicit = False
    else:
        root = safe_root_guard(root, explicit=True)
        explicit = True
        Path(root).mkdir(parents=True, exist_ok=True)
    ctx = DevHarnessContext(root, host=host, port=port)
    ctx.native_workflow = NativeHarnessWorkflow(ctx)
    ctx.dev_harness_keep_root = bool(keep_root or explicit)
    return ctx


def serve_context(ctx):
    ctx.releases_dir.mkdir(parents=True, exist_ok=True)
    ctx.repair_startup_state()
    httpd = ThreadingHTTPServer((ctx.host, ctx.port), web.create_handler(ctx))
    ctx.port = httpd.server_address[1]
    return httpd


def ingress_base_url(ctx, token=DEFAULT_INGRESS_TOKEN):
    return f"http://{ctx.host}:{ctx.port}/api/hassio_ingress/{token}/"


def cleanup_context(ctx):
    if getattr(ctx, "dev_harness_keep_root", False):
        return
    root = getattr(ctx, "dev_harness_root", None)
    if root:
        shutil.rmtree(root, ignore_errors=True)
