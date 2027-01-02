import json
import hashlib
import shutil
import subprocess
import tempfile
import threading
import time
import uuid
import supervisor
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
        self.allow_prewrite_core_observation = False

    def call(self, method, path, payload=None, timeout=None):
        method = str(method or "GET").upper()
        path = str(path or "")
        record = {"method": method, "path": path, "payload": payload, "timeout": timeout}
        self.calls.append(record)
        if self.allow_prewrite_core_observation and (method, path) == ("GET", "/core/api/core/state"):
            return {"state": "RUNNING"}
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

    def run_job(self, ctx, action, lock_acquired=False):
        action = self._normalize_action(action)
        if not job_logic.enter_run_lock(ctx, action, lock_acquired):
            return False
        outcome = True
        gate = "running"
        details = [f"HARNESS {action} running-held"]
        try:
            with self._lock:
                self.counters["started_jobs"][action] = self.counters["started_jobs"].get(action, 0) + 1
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
            if action == "deleted_devices_preview":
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
                raise RuntimeError("Unsupported retained fixture job")
            with self._lock:
                self.counters["completed_jobs"][action] = self.counters["completed_jobs"].get(action, 0) + 1
                self.events.append({"action": action, "phase": "terminal"})
            return outcome
        except Exception as exc:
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
    def __init__(self, root, host="127.0.0.1", port=0, seed=True):
        fixture = seed_fixture_root(root) if seed else dict(root=Path(root), data_dir=Path(root)/"data",
            config_dir=Path(root)/"homeassistant", addon_configs_dir=Path(root)/"addon_configs")
        self.dev_harness_root = fixture["root"]
        self.dev_harness_enabled = True
        import cm6_fixture
        self.cm6_fixture_store = cm6_fixture.UniversalStore()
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

    def tree_inventory(self, deadline):
        def observe(path, remaining):
            mode = getattr(self, 'tree_inventory_mode', 'complete')
            self.fake_supervisor.calls.append(dict(method='GET', path=path, timeout=remaining))
            if mode == 'failed':
                raise RuntimeError('Synthetic inventory unavailable')
            addons = [
                dict(slug='07ef30c0_ha_ops', name='HA Ops', state='started', repository='07ef30c0'),
                dict(slug='9336c2b0_zigbee2mqtt', name='Zigbee2MQTT', state='started', repository='9336c2b0'),
                dict(slug='61804cda_zigbee2mqtt', name='Zigbee2MQTT', state='stopped', repository='61804cda'),
                dict(slug='local_mqtt', name='Local MQTT', state='unknown'),
            ]
            if mode == 'absent':
                addons = []
            if mode == 'malformed':
                addons.append(dict(name='Missing slug'))
            value = {'addons': addons} if path == '/addons' else {'repositories':[
                dict(slug='07ef30c0', name='HA Ops repository'),
                dict(slug='9336c2b0', name='Zigbee2MQTT repository A'),
                dict(slug='61804cda', name='Zigbee2MQTT repository B'),
            ]}
            return 200, dict(result='ok', data=value)
        return supervisor.tree_inventory(observe, deadline)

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


    def run_deleted_devices_preview_job(self, lock_acquired=False, command_id=None):
        if getattr(self, "real_registry_preview_fixture", False):
            return super().run_deleted_devices_preview_job(lock_acquired=lock_acquired, command_id=command_id)
        result = self.harness_controller.run_job(self, "deleted_devices_preview", lock_acquired=lock_acquired)
        if result:
            self.write_state({"last_deleted_devices_command_id": command_id})
        return result

    def run_deleted_devices_delete_job(self, approval=None, lock_acquired=False):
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
        if route == "/__dev_harness__/cm6-snapshot":
            from urllib.parse import parse_qs
            import cm6_fixture
            query = parse_qs(parsed.query, keep_blank_values=True)
            try:
                if set(query) - {'case'} or any(len(v) != 1 for v in query.values()):
                    raise ValueError('Exact fixed fixture query required.')
                case = query.get('case', ['representative'])[0]
                return self.cm6_fixture_store.read() if case == 'universal' else cm6_fixture.snapshot(case)
            except (ValueError, TypeError) as exc:
                return dict(ok=False, status=400, message=str(exc))
        if route == "/__dev_harness__/diagnostics":
            payload = self.harness_controller.diagnostics(self)
            payload["supervisor_calls"] = [
                {"method": call["method"], "path": call["path"], "forbidden": bool(call.get("forbidden"))}
                for call in self.fake_supervisor.calls
            ]
            if hasattr(self, "native_entrypoint_fixture"):
                payload["native_entrypoint"] = dict(self.native_entrypoint_fixture,
                    readiness=self.operation_store.readiness_snapshot(),
                    journal_sha256=hashlib.sha256((self.data_dir/"native-transition.json").read_bytes()).hexdigest(),
                    registry_sha256={path.name:hashlib.sha256(path.read_bytes()).hexdigest()
                        for path in (self.config_dir/".storage").glob("core.*_registry")})
            return payload
        return None

    def seed_changed_registry_prewrite_refusal(self, mode, repair=True):
        if mode not in {"active", "deleted", "both"}:
            raise ValueError("Unknown changed registry fixture mode")
        self.real_registry_preview_fixture = True
        self.fake_supervisor.allow_prewrite_core_observation = True
        options = self.load_options()
        options.update(require_fresh_backup=True, create_ha_backup=False)
        self.options_path.write_text(json.dumps(options))
        storage = self.config_dir / ".storage"
        storage.mkdir(parents=True, exist_ok=True)
        device_path = storage / "core.device_registry"
        entity_path = storage / "core.entity_registry"
        devices = {"version": 1, "data": {"devices": [{"id": "active-device", "name": "Active before refusal"}],
            "deleted_devices": [{"id": "old-deleted-device", "name": "Old removed device"}]}}
        entities = {"version": 1, "data": {"entities": [{"id": "active-entity", "entity_id": "sensor.active", "name": "Before refusal"}],
            "deleted_entities": [{"id": "old-deleted-entity", "entity_id": "sensor.old_removed"}]}}
        device_path.write_text(json.dumps(devices))
        entity_path.write_text(json.dumps(entities))
        if not super().run_deleted_devices_preview_job():
            raise RuntimeError("Historical real registry Check failed")
        historical = self.read_state()
        command_id = str(uuid.uuid4())
        generation = historical["operation_generation"]
        message = "No fresh system backup found within 24 hour(s): No system Home Assistant backups found."
        self.write_state(dict(last_action="deleted_devices_delete", last_status="error", last_message=message,
            last_details=["Deleting deleted devices and entities.", message],
            command_records={command_id:dict(command_id=command_id, command="deleted_devices_delete", generation=generation,
                status="terminal", result=dict(ok=False, status="error", message=message))},
            active_operation=dict(command_id=command_id, command="deleted_devices_delete", accepted_generation=generation,
                phase="recovery_required")))
        if mode in {"active", "both"}:
            devices["data"]["devices"][0]["name"] = "Active changed after refusal"
            entities["data"]["entities"][0]["name"] = "Active entity changed after refusal"
        if mode in {"deleted", "both"}:
            devices["data"]["deleted_devices"] = [
                {"id": "current-deleted-device-a", "name": "Current removed device A"},
                {"id": "current-deleted-device-b", "name": "Current removed device B"}]
            entities["data"]["deleted_entities"] = [
                {"id": "current-deleted-entity-a", "entity_id": "sensor.current_removed_a"},
                {"id": "current-deleted-entity-b", "entity_id": "sensor.current_removed_b"}]
        device_path.write_text(json.dumps(devices, indent=2))
        entity_path.write_text(json.dumps(entities, indent=2))
        current_preview = self.build_deleted_devices_preview()
        registry_bytes = [path.read_bytes() for path in (device_path, entity_path)]
        call_start = len(self.fake_supervisor.calls)
        if repair:
            self.repair_startup_state()
        repaired = self.read_state()
        calls = self.fake_supervisor.calls[call_start:]
        return dict(ok=True, mode=mode, historical_count=historical["last_deleted_devices_count"],
            current_count=current_preview["count"], historical_fingerprint=historical["last_deleted_devices_fingerprint"],
            current_fingerprint=current_preview["fingerprint"], released=repaired.get("active_operation") is None,
            old_preview_cleared=all(repaired.get(key) == value for key, value in state_store.DELETED_DEVICES_PREVIEW_CLEAR_UPDATES.items()),
            failure_preserved=repaired.get("last_message") == message,
            registry_bytes_unchanged=registry_bytes == [path.read_bytes() for path in (device_path, entity_path)],
            supervisor_calls=calls, forbidden_calls=[call for call in calls if call.get("forbidden") or call["method"] != "GET"])

    def dev_harness_handle_post(self, route, body):
        if route == "/__dev_harness__/cm6-scenario":
            try:
                return self.cm6_fixture_store.mutate(body)
            except (ValueError, TypeError) as exc:
                return dict(ok=False, status=400, message=str(exc))
        if route == "/__dev_harness__/cm6-review":
            import cm6_fixture
            try:
                return cm6_fixture.review(body, getattr(self, 'cm6_fixture_store', None))
            except Exception as exc:
                # No operation was attempted: this is an ordinary retryable read failure.
                return dict(ok=False, status=400, message=str(exc)[:500])
        if route == "/__dev_harness__/prewrite-refusal-scenario":
            return self.seed_changed_registry_prewrite_refusal(_first(body, "mode") or "both")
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
        if route == '/__dev_harness__/preview-detail-scenario':
            import hashlib
            mode = _first(body, 'mode')
            if mode == 'mutate':
                path = self.config_dir / 'large_files' / 'small.yaml'
                with path.open('a') as stream:
                    stream.write('# changed after summary\n')
            elif mode in {'registry', 'registry-history', 'empty'}:
                self.real_registry_preview_fixture = True
                if mode == 'registry-history' and not getattr(self, 'registry_history_fixture_seeded', False):
                    source = self.dev_harness_root / 'seed-repo' / 'homeassistant' / '.storage' / 'core.device_registry'
                    source.parent.mkdir(parents=True, exist_ok=True)
                    source.write_text(json.dumps({'version':1, 'data':{'devices':[
                        {'id':'cabb69d1cd433b4145c3fe6c7003bfde', 'name':'HACS', 'manufacturer':'hacs.xyz', 'config_entry_id':'marketplace-entry', 'identifiers':[['hacs','historical-hacs-id']]}
                    ], 'deleted_devices':[]}}))
                    _run(['git','add','--','homeassistant/.storage/core.device_registry'], cwd=self.dev_harness_root / 'seed-repo')
                    _run(['git','commit','-m','Seed historical HACS device name'], cwd=self.dev_harness_root / 'seed-repo')
                    _run(['git','push','origin','main'], cwd=self.dev_harness_root / 'seed-repo')
                    self.registry_history_fixture_seeded = True
                if mode == 'registry-history':
                    self.native_workflow.prepare(self.load_options())
                devices = ([{'id':'cabb69d1cd433b4145c3fe6c7003bfde', 'config_entry_id':'marketplace-entry', 'identifiers':[['hacs','historical-hacs-id']]}] if mode == 'registry-history' else [
                    {'id':'kitchen-bluetooth-a', 'name':'Kitchen Bluetooth', 'identifiers':[], 'connections':[['bluetooth','AA:BB:CC:DD:11:22']]},
                    {'id':'kitchen-bluetooth-b', 'name':'Kitchen Bluetooth', 'identifiers':[], 'connections':[['bluetooth','AA:BB:CC:DD:33:44']]},
                    {'id':'mixed-device', 'name':'Mixed deleted device'},
                ])
                entities = ([
                    {'id':'hacs-switch', 'entity_id':'switch.hacs_pre_release', 'config_entry_id':'marketplace-entry', 'platform':'marketplace'},
                    {'id':'hacs-update', 'entity_id':'update.hacs_update', 'config_entry_id':'marketplace-entry', 'platform':'marketplace'},
                ] if mode == 'registry-history' else [
                    {'id':'removed-id', 'entity_id':'sensor.removed', 'device_id':'mixed-device', 'note':'<script>exact deleted value</script>'},
                    {'id':'p1s-a', 'entity_id':'sensor.p1s_01_temperature'},
                    {'id':'p1s-b', 'entity_id':'sensor.p1s_01_humidity'},
                    {'id':'wc-fan-a', 'entity_id':'fan.wc_fan_speed'},
                    {'id':'orphan-id', 'entity_id':'sensor.orphan'},
                ])
                for name, active, deleted in (
                    ('device', 'devices', [] if mode == 'empty' else devices),
                    ('entity', 'entities', [] if mode == 'empty' else entities),
                ):
                    path = self.config_dir / '.storage' / f'core.{name}_registry'
                    active_entries = [{'id':f'ACTIVE_{name}_CANARY'}]
                    if name == 'device':
                        active_entries.extend([{'id':'current-p1s', 'name':'P1S'}, {'id':'current-wc-fan', 'name':'WC Fan'}])
                        if mode == 'registry-history':
                            active_entries.append({'id':'marketplace-sibling', 'name':'mini-graph-card', 'config_entry_id':'marketplace-entry', 'identifiers':[['marketplace','mini-graph-card']]})
                    if name == 'entity':
                        active_entries.append({'id':'ACTIVE_RELATED_CANARY', 'entity_id':'sensor.active_canary', 'device_id':'mixed-device'})
                    path.write_text(json.dumps({'version':1, 'data':{active:active_entries, 'deleted_'+active:deleted}}))
            elif mode != 'observe':
                return {'ok':False, 'status':400}
            paths = [self.config_dir / '.storage' / f'core.{name}_registry' for name in ('device','entity')]
            return {'ok':True, 'registry_hashes':{path.name:hashlib.sha256(path.read_bytes()).hexdigest() for path in paths if path.exists()}}
        if route == '/__dev_harness__/large-file-scenario':
            import hashlib
            root = self.dev_harness_root
            if not getattr(self, 'large_fixture_seeded', False):
                paths = ['homeassistant/large_files/one.yaml','homeassistant/large_files/two.yaml','homeassistant/large_files/oversized.yaml','homeassistant/large_files/small.yaml']
                old = (b'# source ' + b'g' * 117 + b'\n') * 49000
                new = (b'# live   ' + b'l' * 117 + b'\n') * 49000
                for path in paths:
                    source = root / 'seed-repo' / path
                    live = root / path
                    source.parent.mkdir(parents=True, exist_ok=True)
                    live.parent.mkdir(parents=True, exist_ok=True)
                    source.write_bytes(b'source: old\n' if path.endswith('small.yaml') else b'g' * (8388608 + 1) if path.endswith('oversized.yaml') else old)
                    live.write_bytes(b'live: new\n' if path.endswith('small.yaml') else b'l' * (8388608 + 1) if path.endswith('oversized.yaml') else new)
                ble = 'homeassistant/.storage/ble_esl.01M6JZRPN2PBVHD7347NEGCJ2Z.images'
                for base, value in ((root / 'seed-repo', 'old'), (root, 'new')):
                    target = base / ble
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_text(json.dumps({'fixture':value}) + '\n')
                _run(['git','add','--','homeassistant/large_files',ble], cwd=root / 'seed-repo')
                _run(['git','commit','-m','Seed mixed large-file fixture'], cwd=root / 'seed-repo')
                _run(['git','push','origin','main'], cwd=root / 'seed-repo')
                self.native_workflow.prepare(self.load_options())
                self.large_fixture_seeded = True
            index = self.native_workflow._index_snapshot()
            return dict(ok=True,root=str(root),index_sha256=hashlib.sha256(index or b'').hexdigest())
        if route == '/__dev_harness__/tree-scenario':
            mode = _first(body, 'inventory') or 'complete'
            if mode not in {'complete', 'absent', 'failed', 'malformed'}:
                raise RuntimeError('Unknown synthetic inventory mode')
            self.tree_inventory_mode = mode
            root = self.dev_harness_root
            fixtures = {
                'homeassistant/.storage/auth': 'synthetic credentials, never opened by tree',
                'homeassistant/.storage/core.config': 'synthetic eligible storage',
                'homeassistant/.cloud/token': 'synthetic cloud, never opened by tree',
                'homeassistant/nested/excluded/file.yaml': 'excluded fixture',
                'homeassistant/nested/excluded/reincluded/file.yaml': 'reincluded fixture',
                'homeassistant/wide/zz-directory/grandchild.yaml': 'lazy grandchild',
                'homeassistant/size_complete/normal.yaml': 'data',
                'homeassistant/size_complete/ignored.tmp': 'ignored',
                'homeassistant/size_complete/.storage/auth': 'secret',
                'homeassistant/size_complete/.gitignore': '*.tmp\n',
            }
            for slug in ('07ef30c0_ha_ops', '9336c2b0_zigbee2mqtt', '61804cda_zigbee2mqtt'):
                fixtures['addon_configs/' + slug + '/options.json'] = '{"synthetic":true}'
            for name, value in fixtures.items():
                file = root / name
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_text(value)
            (root / 'homeassistant/size_empty').mkdir(exist_ok=True)
            (root / 'homeassistant/size_zero').touch()
            (root / 'homeassistant/size_partial' / Path(*(['deep'] * 34))).mkdir(parents=True, exist_ok=True)
            for index in range(2001):
                (root / 'homeassistant/wide' / f'item-{index:04}.yaml').touch()
            if not getattr(self, 'tree_fixture_seeded', False):
                self.native_workflow.prepare(self.load_options())
                # Deliberately index a protected synthetic name to prove the
                # diagnostic observes staging independently of policy/source.
                self.native_workflow.git._raw(('add', '-f', '--', 'homeassistant/.storage/auth', 'homeassistant/.storage/core.config'))
                self.tree_fixture_seeded = True
            return dict(ok=True, inventory=mode, root=str(root))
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

    def prepare(self, options, **qualification):
        self.controller.wait_native("native_prepare")
        return super().prepare(options, **qualification)

    def confirm(self, payload):
        self.controller.wait_native("native_confirm_selection")
        return super().confirm(payload)

    def preview(self, options=None, exact_paths=None, **display):
        self.controller.wait_native("native_preview")
        return super().preview(options, exact_paths=exact_paths, **display)


def create_context(root=None, host="127.0.0.1", port=0, keep_root=False, seed=True):
    if root is None:
        root = tempfile.mkdtemp(prefix="ha-ops-dev-harness-")
        explicit = False
    else:
        root = safe_root_guard(root, explicit=True)
        explicit = True
        Path(root).mkdir(parents=True, exist_ok=True)
    ctx = DevHarnessContext(root, host=host, port=port, seed=seed)
    ctx.native_workflow = NativeHarnessWorkflow(ctx)
    ctx.native_workflow.source_context=lambda:(ctx.load_options(),ctx.read_state().get('operation_generation'))
    ctx.dev_harness_keep_root = bool(keep_root or explicit)
    return ctx


def create_native_entrypoint_context(root, host="127.0.0.1", port=8099, scenario="safe", resume=False):
    """Prepare private files, then leave all post-refusal recovery to server.main."""
    import native_transition
    if scenario not in {"safe", "uncertain"} or not 1 <= int(port) <= 65535:
        raise ValueError("Explicit fixture scenario and nonzero listener port required")
    ctx = create_context(root, host=host, port=port, keep_root=True, seed=not resume)
    ctx.native_workflow = NativeWorkflow(ctx.data_dir/"native", ctx.dev_harness_root, ctx.dev_harness_root/"remote.git")
    ctx.native_workflow.source_context=lambda:(ctx.load_options(),ctx.read_state().get('operation_generation'))
    home = ctx.dev_harness_root/"fixture-home"
    home.mkdir(exist_ok=True)
    ctx.startup_ssh_path = home/".ssh"
    if not ctx.startup_ssh_path.exists():ctx.startup_ssh_path.mkdir(mode=0o700)
    ctx.startup_mount_inventory = lambda: []
    ctx.real_registry_preview_fixture = True
    ctx.fake_supervisor.allow_prewrite_core_observation = True
    ctx.fake_supervisor.allow_native_validation = False
    if not resume:
        # The real transition writes its own completed journal before test seeding.
        native_transition.startup(ctx)
        seeded = ctx.seed_changed_registry_prewrite_refusal("both", repair=False)
        if seeded["released"] or seeded["historical_fingerprint"] == seeded["current_fingerprint"]:
            raise RuntimeError("Native entrypoint fixture was not left blocked and stale")
        if scenario == "uncertain":
            rollback = ctx.work_dir/"deleted-devices-rollback"
            rollback.mkdir(parents=True, exist_ok=True)
            (rollback/"unknown.snapshot").write_text("Unknown recovery evidence; preserve fence")
    journal=ctx.data_dir/"native-transition.json"
    if json.loads(journal.read_text()).get("phase") != "complete":
        raise RuntimeError("Genuine completed transition required")
    ctx.native_entrypoint_fixture = dict(entrypoint="server.main", scenario=scenario, resume=resume,
        pre_start_state_sha256=hashlib.sha256(ctx.state_path.read_bytes()).hexdigest(),
        pre_start_active_operation=ctx.read_state().get("active_operation"),
        pre_start_journal_sha256=hashlib.sha256(journal.read_bytes()).hexdigest(),
        pre_start_registry_sha256={path.name:hashlib.sha256(path.read_bytes()).hexdigest()
            for path in (ctx.config_dir/".storage").glob("core.*_registry")})
    (ctx.dev_harness_root/"native-entrypoint-before.json").write_text(json.dumps(ctx.native_entrypoint_fixture, indent=2))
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
