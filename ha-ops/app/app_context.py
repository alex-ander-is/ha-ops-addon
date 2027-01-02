
import action_logging
import io
import os
import re
import secrets
import subprocess
import threading
from pathlib import Path

import backups as backup_policy
import disk_usage
import docker_capability
import docker_api
import git_auth
import jobs as job_logic
import policies
import registry_cleanup
import state as state_store
import supervisor
import i18n
from native_workflow import NativeWorkflow
from native_auth import NativeAuth


_LIFECYCLE_WORKER_TOKEN=secrets.token_hex(16)


def _(key, **values):
    return action_logging.translated(key,i18n.t(key, **values))


class AppContext:
    def __init__(
        self,
        data_dir=Path("/data"),
        config_dir=Path("/homeassistant"),
        addon_configs_dir=Path("/addon_configs"),
        addon_config_path=Path("/app/config.yaml"),
        host="0.0.0.0",
        port=8099,
        native_workflow=None,
        startup_ssh_path=Path("/root/.ssh"),
        startup_mount_inventory=None,
    ):
        self.host = host
        self.port = port
        self.data_dir = Path(data_dir)
        self.work_dir = self.data_dir / "work"
        self.state_path = self.data_dir / "state.json"
        self.options_path = self.data_dir / "options.json"
        self.releases_dir = self.data_dir / "releases"
        self.config_dir = Path(config_dir)
        self.addon_configs_dir = Path(addon_configs_dir)
        self.addon_config_path = Path(addon_config_path)
        self.auth_dir = self.data_dir / "auth"
        self.ssh_dir = self.auth_dir / "ssh"
        self.startup_ssh_path = Path(startup_ssh_path)
        self.startup_mount_inventory = startup_mount_inventory
        self.generated_deploy_key_path = self.ssh_dir / "generated_deploy_key"
        self.generated_deploy_key_pub_path = self.ssh_dir / "generated_deploy_key.pub"
        self.run_lock = threading.Lock()
        self.operation_store = state_store.OperationStore(self.state_path)
        self.docker_api = docker_api.DockerAPI()
        self.native_workflow = native_workflow or NativeWorkflow(self.data_dir / "native", native_auth=NativeAuth(
            self.auth_dir, self.generated_deploy_key_path, self.generated_deploy_key_pub_path))
        self.native_workflow.source_context=lambda:(self.load_options(),self.read_state().get('operation_generation'))

    def utc_now(self):
        return state_store.utc_now()

    def release_now(self):
        return state_store.release_now()

    def local_time_zone(self, options=None):
        options = options if options is not None else self.load_options()
        configured = options.get("time_zone") or options.get("timezone")
        if configured:
            return configured

        core_config = self.config_dir / ".storage" / "core.config"
        if core_config.exists():
            try:
                data = self.load_json(core_config, {}).get("data", {})
                if data.get("time_zone"):
                    return data["time_zone"]
            except Exception:
                pass

        return os.environ.get("TZ")

    def format_time(self, value, options=None):
        return state_store.format_time(value, self.local_time_zone(options))

    def load_json(self, path, default):
        return state_store.load_json(path, default)

    def load_options(self):
        return state_store.load_options(self.options_path)

    def option_bool(self, options, name, default):
        return state_store.option_bool(options, name, default)

    def option_int(self, options, name, default, minimum=0):
        return state_store.option_int(options, name, default, minimum)

    def read_state(self):
        return self.operation_store.read_state()

    def write_state(self, updates):
        if "last_details" in updates and "last_message" in updates and updates.get("last_action"):
            message = str(updates.get("last_message") or "")
            if message:
                details = updates.get("last_details")
                if not isinstance(details, list):
                    details = []
                if not details or str(details[-1]) != message:
                    details.append(message)
                updates = {**updates, "last_details": details}
        return self.operation_store.write_state(updates)


    def readiness_snapshot(self):
        return self.operation_store.readiness_snapshot()

    def assert_repaired_for_current_preview_read(self, reason="current-preview"):
        return self.operation_store.assert_repaired_for_current_preview_read(reason)


    def debug_snapshot(self):
        return self.operation_store.redacted_snapshot()


    def state_change_sequence(self):
        return self.operation_store.state_change_sequence()

    def wait_for_state_change(self, after_sequence, timeout=None):
        return self.operation_store.wait_for_state_change(after_sequence, timeout=timeout)

    def claim_command(self, command_id, command, generation, payload, validate=None, immediate=False):
        return self.operation_store.claim_command(
            command_id, command, generation, payload, validate=validate, immediate=immediate,
        )

    def update_command(self, command_id, status, result=None):
        return self.operation_store.update_command(command_id, status, result=result)

    def classify_docker_prune_fence(self, state=None):
        state = state if state is not None else self.read_state()
        return state_store.classify_docker_prune_fence(state.get(state_store.DOCKER_PRUNE_FENCE_KEY))

    def transition_docker_prune_fence(self, operation_id, from_phases, phase, updates=None):
        return state_store.transition_docker_prune_fence(
            self.state_path, operation_id, from_phases, phase, updates=updates
        )

    def clear_docker_prune_fence(self, mode, identity, updates=None):
        return state_store.clear_docker_prune_fence(self.state_path, mode, identity, updates=updates)

    def complete_docker_prune_fence(self, operation_id, updates):
        return state_store.complete_docker_prune_fence(self.state_path, operation_id, updates)

    def prune_docker_build_cache(self):
        return self.docker_api.prune_build_cache()

    def docker_build_cache_capability(self):
        """Read the current Supervisor grants before any Docker operation."""
        try:
            payload = self.call_supervisor("GET", "/addons/self/info", timeout=5)
            kind = docker_capability.classify_self_info(payload)
            if kind == docker_capability.AVAILABLE and not self.docker_api.socket_is_available():
                kind = docker_capability.RUNTIME_SOCKET_UNAVAILABLE
        except Exception:
            kind = docker_capability.UNKNOWN
        return {"kind": kind, **docker_capability.details(kind, _)}


    def clear_display_state(self):
        from action_logging import progress
        progress('clear_display')
        state = self.read_state()
        result=state_store.clear_display_state(self.state_path,preserve_save_retry=bool(state.get("save_push_retry_pending")))
        self.operation_store.clear_action_display(state_store.plain_report_identity(state))
        return result

    def repair_startup_state(self):
        try:
            legacy_released = self._reconcile_legacy_prewrite_failure()
            self.operation_store.begin_repair()
            fence = self.operation_store.reconcile_startup_fence()
            if fence and fence.get("command") == "native_save":
                self.native_workflow.save.clear_review()
            if fence and fence.get("command") == "native_apply":
                self.native_workflow.apply.clear_review()
            result = self.read_state() if fence or legacy_released else self._repair_startup_state_locked()
            self.operation_store.mark_repaired()
            return result
        except Exception as exc:
            action_logging.capture(exc)
            self.operation_store.mark_blocked(exc)
            raise


    def _reconcile_legacy_prewrite_failure(self):
        """Qualify the old pre-Core refusal without replaying any user intention."""
        current = self.operation_store.read_state(hydrate_diffs=False)
        operation = current.get("active_operation")
        records = current.get("command_records")
        if not isinstance(operation, dict) or not isinstance(records, dict):
            return False
        record = records.get(operation.get("command_id"))
        if (not state_store.owns_command(operation, record, operation.get("command_id"))
                or operation.get("command") != "deleted_devices_delete"
                or operation.get("phase") != "recovery_required"
                or record.get("status") != "terminal"):
            return False
        result = record.get("result")
        message = current.get("last_message")
        if (not isinstance(result, dict) or result.get("ok") is not False
                or result.get("status") != "error" or result.get("message") != message
                or current.get("last_status") != "error" or current.get("last_action") != "deleted_devices_delete"
                or not isinstance(message, str)
                or not re.fullmatch(r"No fresh system backup found within [1-9][0-9]* hour\(s\): [^\n]+", message)
                or current.get("last_details") != ["Deleting deleted devices and entities.", message]):
            return False
        absent_fields = {
            "deleted_devices_pending_confirmation", "deleted_devices_rollback_path", "deleted_devices_rollback_format",
            "deleted_devices_rollback_fingerprint", "deleted_devices_applied_fingerprint",
            "deleted_devices_pending_device_count", "deleted_devices_pending_entity_count", "deleted_devices_recovery_phase"}
        if not absent_fields <= current.keys():
            return False
        fingerprint = current.get("last_deleted_devices_fingerprint")
        counts = [current.get(key) for key in ("last_deleted_devices_count", "last_deleted_devices_device_count", "last_deleted_devices_entity_count")]
        if (not isinstance(fingerprint, str) or not re.fullmatch(r"[0-9a-f]{64}", fingerprint)
                or any(type(value) is not int or value < 0 for value in counts)
                or counts[0] <= 0 or counts[0] != counts[1] + counts[2]
                or any(current.get(key) for key in (
                    "deleted_devices_pending_confirmation", "deleted_devices_rollback_path", "deleted_devices_rollback_format",
                    "deleted_devices_rollback_fingerprint", "deleted_devices_applied_fingerprint",
                    "deleted_devices_pending_device_count", "deleted_devices_pending_entity_count", "deleted_devices_pending_tree",
                    "deleted_devices_pending_tree_error", "deleted_devices_backup_refusal", "save_push_retry_pending"))
                or current.get(state_store.DOCKER_PRUNE_FENCE_KEY) is not None
                or current.get("deleted_devices_recovery_phase") != state_store.DELETED_DEVICES_RECOVERY_NONE
                or any(not isinstance(value, dict) or value.get("status") in {"accepted", "running", "failed_unknown"}
                       for value in records.values())):
            return False
        try:
            options = self.load_options()
            if (not self.option_bool(options, "require_fresh_backup", True)
                    or self.option_bool(options, "create_ha_backup", True)):
                return False
            rollback = registry_cleanup.rollback_dir(self.work_dir)
            def artifacts_absent():
                # Rechecked under the store lock after all external observations.
                return not rollback.is_symlink() and (not rollback.exists()
                    or rollback.is_dir() and not any(rollback.iterdir()))
            if not artifacts_absent():
                return False
            # Historical preview freshness grants no authority here: it is discarded.
            # Only a new Check can prepare current registry data for a later delete.
            if self.core_disposition() != "running":
                return False
            return self.operation_store.settle_legacy_prewrite(current, artifacts_absent)
        except Exception:
            return False

    def _repair_startup_state_locked(self):
        state = self.read_state()
        fence = self.classify_docker_prune_fence(state)
        if fence.get("kind") == "valid" and fence.get("phase") in state_store.DOCKER_PRUNE_ACTIVE_PHASES:
            self.transition_docker_prune_fence(
                fence["operation_id"], state_store.DOCKER_PRUNE_ACTIVE_PHASES, "resolution_required",
                {"context": _("message.docker_prune_interrupted")},
            )
            state = self.read_state()
        # v1 is authoritative independently of state.json.  Legacy files have
        # no lifecycle metadata and remain deliberately state-scoped below.
        manifest_status = registry_cleanup.rollback_manifest_status(self.work_dir)
        if manifest_status["status"] == "invalid":
            return self.write_state(
                {
                    "last_status": "error",
                    "last_action": "deleted_devices_delete",
                    "last_message": _("message.interrupted_deleted_devices_manual_recovery"),
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_rollback_path": str(manifest_status["path"]),
                    "deleted_devices_rollback_format": "manifest_v1",
                    "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_MANUAL,
                }
            )
        if manifest_status["status"] == "valid":
            manifest = manifest_status["manifest"]
            path = str(manifest_status["path"])
            phase = manifest["phase"]
            if phase in registry_cleanup.ROLLBACK_TERMINAL_PHASES:
                registry_cleanup.discard_deleted_devices_rollback(path)
                return self.write_state(
                    {
                        "deleted_devices_pending_confirmation": False,
                        "deleted_devices_rollback_path": None,
                        "deleted_devices_rollback_format": None,
                        "deleted_devices_rollback_fingerprint": None,
                        "deleted_devices_applied_fingerprint": None,
                        "deleted_devices_pending_device_count": 0,
                        "deleted_devices_pending_entity_count": 0,
                        "deleted_devices_pending_tree": None,
                        "deleted_devices_pending_tree_error": "",
                        "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_NONE,
                    }
                )
            if phase == registry_cleanup.ROLLBACK_PHASE_PENDING:
                pending_tree = None
                pending_tree_error = ""
                try:
                    pending_tree = self.deleted_devices_pending_tree(path)
                except Exception as exc:
                    action_logging.capture(exc)
                    pending_tree_error = action_logging.safe_error(exc)
                return self.write_state(
                    {
                        "deleted_devices_pending_confirmation": True,
                        "deleted_devices_rollback_path": path,
                        "deleted_devices_rollback_format": "manifest_v1",
                        "deleted_devices_rollback_fingerprint": manifest.get("fingerprint"),
                        "deleted_devices_pending_device_count": manifest.get("device_count", 0),
                        "deleted_devices_pending_entity_count": manifest.get("entity_count", 0),
                        "deleted_devices_pending_tree": pending_tree,
                        "deleted_devices_pending_tree_error": pending_tree_error,
                        "last_deleted_devices_tree": None,
                        "last_deleted_devices_tree_error": "",
                        "last_deleted_devices_enrichment": None,
                        "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_NONE,
                    }
                )
            state = dict(state, deleted_devices_rollback_path=path, deleted_devices_rollback_format="manifest_v1")
            return self.recover_deleted_devices_cleanup(state)
        if (
            state.get("deleted_devices_rollback_format") == "manifest_v1"
            and registry_cleanup.rollback_manifest_is_v1(state.get("deleted_devices_rollback_path") or "")
        ):
            return self.write_state(
                {
                    "last_status": "error",
                    "last_action": "deleted_devices_delete",
                    "last_message": _("message.interrupted_deleted_devices_manual_recovery"),
                    "deleted_devices_pending_confirmation": True,
                    "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_MANUAL,
                }
            )
        phase = state_store.deleted_devices_recovery_phase(state)
        if phase in {
            state_store.DELETED_DEVICES_RECOVERY_RESTORE_REQUIRED,
            state_store.DELETED_DEVICES_RECOVERY_RECOVERING,
        } and state.get("deleted_devices_rollback_path"):
            return self.recover_deleted_devices_cleanup(state)
        return state_store.repair_startup_state(
            self.state_path,
            self.utc_now(),
            self.addon_version(),
        )

    def recover_deleted_devices_cleanup(self, state):
        """Converge an interrupted registry cleanup only while Core is stopped."""
        details = list(state.get("last_details") or [])
        rollback_path = state.get("deleted_devices_rollback_path")
        restored = False
        core_stopped = False
        try:
            self.write_state({"deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_RECOVERING})
            self.core_stop()
            core_stopped = True
            self.restore_deleted_devices_rollback(rollback_path)
            restored = True
            details.append(_("detail.restored_deleted_devices_after_restart"))
            self.core_start()
            details.append(_("detail.started_core_after_restore"))
            if registry_cleanup.rollback_manifest_is_v1(rollback_path):
                self.set_deleted_devices_rollback_phase(rollback_path, registry_cleanup.ROLLBACK_PHASE_REVERTED)
            preview = self.build_deleted_devices_preview()
            self.discard_deleted_devices_rollback(rollback_path)
            return self.write_state(
                {
                    "last_run_at": self.utc_now(),
                    "last_status": "interrupted",
                    "last_action": "deleted_devices_delete",
                    "last_message": _("message.interrupted_deleted_devices_reverted"),
                    "last_details": details,
                    "last_deleted_devices_preview": preview["summary"],
                    "last_deleted_devices_rows": preview["rows"],
                    "last_deleted_devices_tree": preview.get("tree"),
                    "last_deleted_devices_tree_error": "",
                    "last_deleted_devices_enrichment": preview.get("enrichment"),
                    "last_deleted_devices_count": preview["count"],
                    "last_deleted_devices_device_count": preview.get("device_count", 0),
                    "last_deleted_devices_entity_count": preview.get("entity_count", 0),
                    "last_deleted_devices_fingerprint": preview["fingerprint"],
                    "last_deleted_devices_generated_at": self.utc_now(),
                    "deleted_devices_pending_confirmation": False,
                    "deleted_devices_rollback_path": None,
                    "deleted_devices_rollback_format": None,
                    "deleted_devices_rollback_fingerprint": None,
                    "deleted_devices_applied_fingerprint": None,
                    "deleted_devices_pending_device_count": 0,
                    "deleted_devices_pending_entity_count": 0,
                    "deleted_devices_pending_tree": None,
                    "deleted_devices_pending_tree_error": "",
                    "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_NONE,
                }
            )
        except Exception as exc:
            action_logging.capture(exc)
            details.append(_("detail.startup_deleted_devices_recovery_failed", error=action_logging.safe_error(exc)))
            if core_stopped:
                try:
                    self.core_start()
                    details.append(_("detail.started_core_after_startup_recovery_failure"))
                except Exception as start_exc:
                    action_logging.capture(start_exc)
                    details.append(_("detail.failed_start_core_after_startup_recovery_failure", error=action_logging.safe_error(start_exc)))
            updates = {
                "last_run_at": self.utc_now(),
                "last_status": "error",
                "last_action": "deleted_devices_delete",
                "last_message": _("message.interrupted_deleted_devices_manual_recovery"),
                "last_details": details,
                # Keep the snapshot and fence even when restore completed but
                # the later start/preview/discard step did not.
                "deleted_devices_pending_confirmation": bool(rollback_path),
                "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_MANUAL,
            }
            if restored:
                try:
                    preview = self.build_deleted_devices_preview()
                    updates.update(
                        {
                            "last_deleted_devices_preview": preview["summary"],
                            "last_deleted_devices_rows": preview["rows"],
                            "last_deleted_devices_tree": preview.get("tree"),
                            "last_deleted_devices_tree_error": "",
                            "last_deleted_devices_enrichment": preview.get("enrichment"),
                            "last_deleted_devices_count": preview["count"],
                            "last_deleted_devices_device_count": preview.get("device_count", 0),
                            "last_deleted_devices_entity_count": preview.get("entity_count", 0),
                            "last_deleted_devices_fingerprint": preview["fingerprint"],
                            "last_deleted_devices_generated_at": self.utc_now(),
                            "deleted_devices_pending_confirmation": True,
                        }
                    )
                except Exception:
                    pass
            return self.write_state(updates)

    # Kept for compatibility with existing callers and state-repair tests.
    def repair_interrupted_deleted_devices_cleanup(self, state):
        return self.recover_deleted_devices_cleanup(state)

    def run_command(self, command, env=None, cwd=None, timeout=None):
        # Diff hunk carriage returns must survive command output decoding.
        preserve_diff_newlines = bool(command) and Path(command[0]).name == "diff"
        result = subprocess.run(
            command,
            cwd=str(cwd) if cwd else None,
            env=env,
            text=not preserve_diff_newlines,
            capture_output=True,
            check=False,
            timeout=timeout,
        )
        if preserve_diff_newlines:
            with io.TextIOWrapper(io.BytesIO(result.stdout), newline="") as stdout:
                result.stdout = stdout.read()
            with io.TextIOWrapper(io.BytesIO(result.stderr)) as stderr:
                result.stderr = stderr.read()
        return result

    def _log_stdout(self,message):
        print(f'[ha-ops] {message}',flush=True)

    def log(self, message):
        from action_logging import compatibility_log
        compatibility_log(self,message)

    def log_state_summary(self, prefix="State"):
        state = self.read_state()
        pending = "yes" if state.get("deleted_devices_pending_confirmation") else "no"
        rollback = "yes" if state.get("deleted_devices_rollback_path") else "no"
        conflicts = len(state.get("conflicts") or [])
        self.log(
            f"{prefix}: status={state.get('last_status')} action={state.get('last_action')} "
            f"pending_deleted_devices={pending} rollback={rollback} conflicts={conflicts}"
        )

    def add_detail(self, details, message):
        details.append(message)
        self.write_state(
            {
                "last_run_at": self.utc_now(),
                "last_details": details,
            }
        )

    def addon_version(self):
        if not self.addon_config_path.exists():
            return "unknown"
        for line in self.addon_config_path.read_text().splitlines():
            if line.startswith("version:"):
                return line.split(":", 1)[1].strip().strip("\"'")
        return "unknown"

    def generated_deploy_key_exists(self):
        return git_auth.generated_deploy_key_exists(self.generated_deploy_key_path, self.generated_deploy_key_pub_path)

    def load_generated_public_key(self):
        return git_auth.load_generated_public_key(self.generated_deploy_key_pub_path)

    def git_auth_mode(self, options):
        return git_auth.git_auth_mode(options, self.generated_deploy_key_path, self.generated_deploy_key_pub_path)


    def generate_deploy_key(self):
        return git_auth.generate_deploy_key(
            self.ssh_dir,
            self.generated_deploy_key_path,
            self.generated_deploy_key_pub_path,
            self.run_command,
            self.log,
        )

    def call_supervisor(self, method, path, payload=None, timeout=None):
        if timeout is None:
            return supervisor.call_supervisor(method, path, payload, self.run_command)

        def run_command(command):
            return self.run_command(command, timeout=timeout)

        return supervisor.call_supervisor(method, path, payload, run_command)

    def tree_inventory(self, deadline):
        def observe(path, remaining):
            return supervisor.observe_supervisor('GET', path, run_command=lambda command: self.run_command(command, timeout=remaining), max_time=remaining)
        return supervisor.tree_inventory(observe, deadline)

    def get_installed_addons(self):
        return supervisor.get_installed_addons(self.call_supervisor)

    def get_addon_info(self, slug):
        return supervisor.get_addon_info(slug, self.call_supervisor)

    def addon_action(self, slug, action):
        return supervisor.addon_action(slug, action, self.call_supervisor)

    def core_stop(self):
        action_logging.progress('core_stop')
        return supervisor.core_stop(self.call_supervisor)

    def core_start(self):
        action_logging.progress('core_start')
        return supervisor.core_start(self.call_supervisor)

    @property
    def lifecycle_worker_token(self):
        # Module/process lifetime: another context in this process is not proof
        # of a container restart or permission to tolerate an overlay change.
        return _LIFECYCLE_WORKER_TOKEN

    def host_boot_id(self):
        import uuid
        try:
            value=Path('/proc/sys/kernel/random/boot_id').read_text().strip()
            return str(uuid.UUID(value)) if str(uuid.UUID(value))==value else None
        except (OSError,ValueError):return None

    def core_disposition(self):
        return supervisor.core_disposition(lambda method,path,payload=None:self.call_supervisor(method,path,payload,timeout=8),self.observe_supervisor)

    def storage_core_stop_disposition(self):
        return supervisor.storage_core_stop_disposition(lambda method,path,payload=None:self.call_supervisor(method,path,payload,timeout=8),self.observe_supervisor)

    def observe_supervisor(self,method,path,payload=None):
        return supervisor.observe_supervisor(method,path,payload,lambda command:self.run_command(command,timeout=10))

    def host_reboot_available(self):
        try:
            value=self.call_supervisor('GET','/host/info',timeout=8)
            return isinstance(value,dict) and value.get('result')=='ok' and 'reboot' in value.get('data',{}).get('features',[])
        except Exception:return False

    def host_reboot(self):
        status,value=supervisor.observe_supervisor('POST','/host/reboot',{'force':False},lambda command:self.run_command(command,timeout=20),max_time=15)
        if status==200 and isinstance(value,dict) and value.get('result')=='ok':return
        if (400<=status<=599 and isinstance(value,dict) and value.get('result')=='error' and isinstance(value.get('error_key'),str) and value['error_key']):raise supervisor.HostRebootReturnedError(status)
        raise i18n.error('error.guard_app_context_host_reboot_response_is_unknown_the_attempt_remains_consumed')

    def lifecycle_remote_inflight(self):
        try:
            value=self.call_supervisor('GET','/jobs/info',timeout=8)
            def pending(node):
                if isinstance(node,list):return any(pending(row) for row in node)
                if not isinstance(node,dict):return False
                if node.get('name') in {'home_assistant_core_restart','home_assistant_core_start','home_assistant_core_stop'} and node.get('done') is False:return True
                return pending(node.get('child_jobs',[])) or pending(node.get('data',{})) or pending(node.get('jobs',[]))
            return pending(value)
        except Exception:return False

    def storage_lifecycle_remote_inflight(self):
        # Storage replacement requires a positive jobs observation. YAML retains its existing policy.
        try:
            value=self.call_supervisor('GET','/jobs/info',timeout=8)
            if not isinstance(value,dict) or value.get('result')!='ok' or not isinstance(value.get('data'),dict) or not isinstance(value['data'].get('jobs'),list):return True
            def pending(rows):
                for row in rows:
                    if not isinstance(row,dict) or not isinstance(row.get('name'),str) or type(row.get('done')) is not bool:return True
                    if row['name'] in {'home_assistant_core_restart','home_assistant_core_start','home_assistant_core_stop'} and not row['done']:return True
                    children=row.get('child_jobs',[])
                    if not isinstance(children,list) or pending(children):return True
                return False
            return pending(value['data']['jobs'])
        except Exception:return True

    def native_storage_stop(self):
        return supervisor.storage_core_action('stop',lambda command:self.run_command(command,timeout=185))

    def native_storage_start(self):
        return supervisor.storage_core_action('start',lambda command:self.run_command(command,timeout=185))

    def core_restart(self):
        return supervisor.restart_core_observed(lambda command:self.run_command(command,timeout=185))

    def core_reload_yaml(self):
        return supervisor.core_reload_yaml(self.call_supervisor)

    def core_reload_lovelace(self):
        return supervisor.core_reload_lovelace(self.call_supervisor)

    def core_reload_themes(self):
        return supervisor.core_reload_themes(self.call_supervisor)

    def do_core_check(self):
        action_logging.progress('validation')
        return supervisor.do_core_check(lambda method,path,payload=None:self.call_supervisor(method,path,payload,timeout=120))

    def backup_mount_info(self):
        return supervisor.backup_mount_info(self.call_supervisor)

    def default_backup_mount(self):
        return supervisor.default_backup_mount(self.backup_mount_info)

    def create_ha_backup(self, name_prefix, backup_location=None):
        action_logging.progress('backup')
        return supervisor.create_ha_backup(name_prefix, backup_location, self.call_supervisor, self.release_now)

    def backup_manager_info(self):
        return supervisor.backup_manager_info(self.call_supervisor)

    def mqtt_service(self):
        return supervisor.mqtt_service(self.call_supervisor)

    def latest_system_backup_status(self, options=None):
        options = options or self.load_options()
        return backup_policy.latest_system_backup_status(
            options,
            policies.DEFAULT_BACKUP_MAX_AGE_HOURS,
            self.option_int,
            self.option_bool,
            self.backup_manager_info,
        )

    def ensure_fresh_system_backup(self, options, details):
        action_logging.progress('backup')
        return backup_policy.ensure_fresh_system_backup(
            options,
            details,
            self.option_bool,
            self.add_detail,
            self.latest_system_backup_status,
            self.default_backup_mount,
            self.create_ha_backup,
            self.backup_manager_info,
        )


    def addon_is_zigbee2mqtt(self, addon):
        text = f"{addon.get('slug', '')} {addon.get('name', '')} {addon.get('description', '')}".lower()
        return "zigbee2mqtt" in text or "zigbee2mqtt" in text.replace(" ", "")


    def _native_tool_source(self):
        """Read-only tools share prepared-source authority, never an old checkout."""
        w=self.native_workflow;prepared=w._prepared()
        if not prepared:raise i18n.error('error.guard_app_context_refresh_git_source_before_checking_native_source_history')
        binding=(w._index_snapshot(),w._read_file(w.data,b'prepared.json'))
        version=self.addon_version();generation=self.read_state()['operation_generation']
        def fresh():
            w.save._source_fresh(self,prepared)
            w._check_configuration(prepared,self.load_options())
            if self.addon_version()!=version or self.read_state()['operation_generation']!=generation:
                raise i18n.error('error.guard_app_context_native_tool_source_authority_changed')
            w._expect_prepared_authority(binding)
        w._verify_index(prepared);fresh()
        return dict(native_git=w.git,source=prepared['source'],freshness=fresh,
                    logical_read=lambda commit,path:w.encryption.read(commit,path),available=True)

    def deleted_devices_history_context(self):
        try:return self._native_tool_source()
        except Exception:
            return dict(available=False,reason='Native registry history unavailable; prepare the Git source with Refresh')

    def build_deleted_devices_preview(self):
        action_logging.progress('registry_read')
        current_slug = None
        try:
            slugs = [addon.get("slug") for addon in self.get_installed_addons() if isinstance(addon, dict) and self.addon_is_zigbee2mqtt(addon)]
            valid = [slug for slug in slugs if registry_cleanup.valid_zigbee2mqtt_app_slug(slug)]
            if len(valid) == 1:
                current_slug = valid[0]
        except Exception as exc:
            action_logging.capture(exc,fatal=False)
            self.log(f"deleted_devices App presentation disabled: {action_logging.safe_error(exc,fatal=False)}")
        return registry_cleanup.build_deleted_devices_preview(
            self.config_dir, self.deleted_devices_history_context(), current_slug
        )

    def list_retained_discovery_topics(self):
        action_logging.progress('mqtt_read')
        return registry_cleanup.list_retained_discovery_topics(self.run_command, self.mqtt_service())

    def build_retained_devices_preview(self):
        action_logging.progress('mqtt_classify')
        return registry_cleanup.build_stale_mqtt_discovery_preview(self.config_dir, self.list_retained_discovery_topics())

    def clear_retained_discovery_topic(self, topic):
        action_logging.progress('mqtt_delete')
        return registry_cleanup.publish_empty_retained_topic(self.run_command, topic, self.mqtt_service())


    def device_registry_fingerprint(self):
        action_logging.progress('registry_validate')
        return registry_cleanup.device_registry_fingerprint(self.config_dir)

    def clear_deleted_devices(self, expected_fingerprint):
        action_logging.progress('write_live')
        return registry_cleanup.clear_deleted_devices(self.config_dir, expected_fingerprint)

    def create_deleted_devices_rollback(self, expected_fingerprint, enrichment=None):
        action_logging.progress('backup')
        return registry_cleanup.create_deleted_devices_rollback(self.config_dir, self.work_dir, expected_fingerprint, enrichment)

    def set_deleted_devices_rollback_phase(self, rollback_path, phase):
        return registry_cleanup.rollback_manifest_phase(rollback_path, phase)

    def deleted_devices_cleanup_status(self, rollback_path):
        return registry_cleanup.deleted_devices_cleanup_status(self.config_dir, rollback_path)

    def deleted_devices_pending_diff(self, rollback_path):
        action_logging.progress('registry_diff')
        return registry_cleanup.deleted_devices_pending_diff(self.config_dir, rollback_path)

    def deleted_devices_pending_tree(self, rollback_path):
        action_logging.progress('registry_read')
        return registry_cleanup.build_deleted_devices_pending_tree(self.config_dir, rollback_path)

    def restore_deleted_devices_rollback(self, rollback_path):
        action_logging.progress('recovery')
        return registry_cleanup.restore_deleted_devices_rollback(self.config_dir, rollback_path)

    def discard_deleted_devices_rollback(self, rollback_path):
        action_logging.progress('recovery')
        return registry_cleanup.discard_deleted_devices_rollback(rollback_path)


    def enforce_apply_limits(self, options, preview):
        max_deletions = self.option_int(options, "max_apply_deletions", policies.DEFAULT_MAX_APPLY_DELETIONS, minimum=0)
        if preview["deletions"] > max_deletions:
            raise i18n.error("error.apply_delete_limit", deletions=preview["deletions"], limit=max_deletions)

    def job_deps(self):
        # Tools use their existing AppContext directly; no eager legacy callbacks.
        return self


    def build_disk_usage_summary(self):
        action_logging.progress('filesystem_usage')
        docker_capability_status = self.docker_build_cache_capability()
        return disk_usage.build_disk_usage_summary(
            self.config_dir,
            self.data_dir,
            self.addon_configs_dir,
            Path("/backup"),
            self.run_command,
            self.call_supervisor,
            docker_system_df=self.docker_api.disk_usage,
            docker_capability_status=docker_capability_status,
        )

    def run_docker_build_cache_prune_job(self, operation_id, lock_acquired=False):
        return job_logic.run_docker_build_cache_prune_job(
            operation_id, self.job_deps(), lock_acquired=lock_acquired
        )

    def run_disk_usage_job(self, lock_acquired=False):
        return job_logic.run_disk_usage_job(self.job_deps(), lock_acquired=lock_acquired)

    def run_deleted_devices_preview_job(self, lock_acquired=False, command_id=None):
        return job_logic.run_deleted_devices_preview_job(self.job_deps(), lock_acquired=lock_acquired, command_id=command_id)

    def run_retained_devices_preview_job(self, lock_acquired=False):
        return job_logic.run_retained_devices_preview_job(self.job_deps(), lock_acquired=lock_acquired)

    def run_retained_devices_delete_job(self, selected, lock_acquired=False):
        return job_logic.run_retained_devices_delete_job(selected, self.job_deps(), lock_acquired=lock_acquired)


    def run_deleted_devices_delete_job(self, approval=None, lock_acquired=False):
        return job_logic.run_deleted_devices_delete_job(self.job_deps(), approval, lock_acquired=lock_acquired)

    def run_deleted_devices_confirm_job(self, lock_acquired=False):
        return job_logic.run_deleted_devices_confirm_job(self.job_deps(), lock_acquired=lock_acquired)

    def run_deleted_devices_revert_job(self, lock_acquired=False):
        return job_logic.run_deleted_devices_revert_job(self.job_deps(), lock_acquired=lock_acquired)


def create_default_context():
    return AppContext()
