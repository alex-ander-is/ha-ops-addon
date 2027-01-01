import json
from collections import OrderedDict
import os
import hashlib
import re
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

import i18n
import policies


def _(key, **values):
    return i18n.t(key, **values)


STATE_LOCK = threading.RLock()

READINESS_NOT_STARTED = "not_started"
READINESS_RUNNING = "running"
READINESS_REPAIRED = "repaired"
READINESS_BLOCKED = "blocked"
READINESS_BLOCKED_MESSAGE = "startup repair not complete; refresh/retry after HA Ops finishes recovery."
ACTIVE_OPERATION_KEY = "active_operation"
RETIRED_GIT_COMMANDS = frozenset({
    "preview", "save_preview", "apply", "save", "reset_git_state", "rollback",
    "internal_ids_preview", "internal_ids_diff_get", "internal_ids_migrate", "select_internal_ids",
    "resolve_conflict", "approve_save_conflicts", "addons", "include_redundant_data",
    "acknowledge_recovery", "retry_interrupted_save", "diff_get", "conflict_diff_get",
})
RETIRED_GIT_MESSAGE = "This workflow is retired. Refresh the App; old requests cannot authorize changes."
STATE_ONLY_COMMANDS = frozenset({
    "native_prepare", "native_confirm_selection", "native_preview", "native_review_save",
    "native_history", "native_history_diff", "native_review_restore", "native_review_apply",
    "native_inspect_save", "native_inspect_apply", "select_retained_device",
    "disk_usage", "deleted_devices_preview",
    "retained_devices_preview", "clear_display_state",
})
EFFECTFUL_COMMANDS = frozenset({
    "preview", "save_preview", "apply", "save", "native_save", "native_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core", "reset_git_state",
    "retained_devices_delete", "deleted_devices_delete",
    "deleted_devices_confirm", "deleted_devices_revert", "rollback",
    "docker_build_cache_prune", "generate_key", "resolve_conflict", "clear_preview", "approve_save_conflicts",
    "retry_interrupted_save",
})

EFFECTFUL_COMMANDS = EFFECTFUL_COMMANDS - RETIRED_GIT_COMMANDS


def owns_command(operation, record, command_id):
    """Only exact durable identity may settle a reservation."""
    return (isinstance(operation, dict) and isinstance(record, dict)
            and isinstance(command_id, str) and operation.get("command_id") == command_id
            and record.get("command_id") == command_id
            and operation.get("command") == record.get("command")
            and type(record.get("generation")) is int
            and record["generation"] >= 0
            and type(operation.get("accepted_generation")) is int
            and operation["accepted_generation"] == record["generation"]
            and operation.get("phase") in {"accepted", "dispatching", "recovery_required"})


def active_operation_blocks(state, action=None):
    operation = state.get(ACTIVE_OPERATION_KEY)
    if not operation:
        return False
    if (isinstance(operation, dict) and operation.get("command") == "native_save"
            and action == "native_inspect_save" and operation.get("phase") == "recovery_required"):
        return False
    if (isinstance(operation, dict) and operation.get("command") == "native_apply"
            and action in {"native_inspect_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core"} and operation.get("phase") == "recovery_required"):
        return False
    if not isinstance(operation, dict) or operation.get("phase") == "recovery_required":
        return True
    return action != operation.get("command")

DIFF_FIELDS = {
    "last_diff": "apply",
    "last_save_diff": "save",
}
DIFF_CURSOR_FIELDS = {
    "last_diff": "last_diff_cursor",
    "last_save_diff": "last_save_diff_cursor",
}
REDACTED_TEXT_FIELDS = {
    "preview_backup_check", "preview_backup_refusal",
    ACTIVE_OPERATION_KEY,
    "last_message",
    "last_details",
    "last_preview_warnings",
    "last_save_preview_warnings",
}
REDACTED_VALUE = "[REDACTED]"
REDACTED_URL = "[REDACTED_URL]"
REDACTED_PATH = "[REDACTED_PATH]"
REDACTED_HOST = "[REDACTED_HOST]"
SENSITIVE_VALUE_RE = re.compile(
    r"(?i)(\b(?:api[_-]?key|access[_-]?token|auth(?:orization)?|password|secret|token)\b\s*[:=]\s*)"
    r"(?:\"[^\"]*\"|'[^']*'|[^\s,;]+)"
)
BEARER_RE = re.compile(r"(?i)\bbearer\s+[A-Za-z0-9._~+/=-]+")
URL_RE = re.compile(r"\b(?:https?|ssh|git)://[^\s\"'<>]+|\bgit@[A-Za-z0-9.-]+:[^\s\"'<>]+")
WINDOWS_PATH_RE = re.compile(r"(?i)(?<![A-Za-z0-9_])[A-Z]:\\(?:[^\\\s]+\\)*[^\\\s,;]+")
UNIX_PATH_RE = re.compile(r"(?<![A-Za-z0-9_])/(?:[^/\s,;]+/)*[^/\s,;]+")
IPV4_RE = re.compile(r"\b(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b")
HOSTNAME_RE = re.compile(
    r"\b(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}\b"
)
PREVIEW_GENERATION_FIELDS = {
    *DIFF_FIELDS.keys(),
    *DIFF_CURSOR_FIELDS.values(),
    "last_diff_generated_at",
    "last_preview_commit",
    "last_preview_fingerprint",
    "last_preview_deletions",
    "last_preview_storage_changes",
    "last_preview_storage_paths",
    "last_preview_live_fingerprints",
    "last_preview_warnings",
    "last_preview_paths",
    "last_preview_conflicts",
    "last_preview_conflict_paths",
    "last_save_preview",
    "last_save_diff_generated_at",
    "last_save_preview_commit",
    "last_save_preview_fingerprint",
    "last_save_preview_warnings",
    "last_save_preview_paths",
    "last_save_preview_conflicts",
    "last_save_preview_conflict_paths",
}

# A cleanup rollback can outlive the App process.  Keep the recovery contract
# in state rather than deriving it from a transient job status.
DELETED_DEVICES_RECOVERY_NONE = "none"
DELETED_DEVICES_RECOVERY_RESTORE_REQUIRED = "restore_required"
DELETED_DEVICES_RECOVERY_RECOVERING = "recovering"
DELETED_DEVICES_RECOVERY_MANUAL = "manual_recovery"
DELETED_DEVICES_RECOVERY_ACTIVE = {
    DELETED_DEVICES_RECOVERY_RESTORE_REQUIRED,
    DELETED_DEVICES_RECOVERY_RECOVERING,
    DELETED_DEVICES_RECOVERY_MANUAL,
}

DOCKER_PRUNE_FENCE_KEY = "docker_build_cache_prune_fence"
DOCKER_PRUNE_ACTIVE_PHASES = {"accepted", "dispatching"}
TRANSIENT_SNAPSHOT_FIELDS = {
    "deleted_devices_pending_diff",
    "deleted_devices_pending_diff_error",
}
RETIRED_STATE_FIELDS = {"homeassistant_organizer_enabled"}


def _valid_timestamp(value):
    if not isinstance(value, str):
        return False
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed.tzinfo is not None
    except ValueError:
        return False


def classify_docker_prune_fence(value):
    if value is None:
        return {"kind": "idle"}
    valid = isinstance(value, dict) and value.get("schema") == 1
    operation_id = value.get("operation_id") if isinstance(value, dict) else None
    phase = value.get("phase") if isinstance(value, dict) else None
    try:
        parsed_uuid = uuid.UUID(operation_id) if isinstance(operation_id, str) else None
        valid = valid and str(parsed_uuid) == operation_id.lower() and parsed_uuid.variant == uuid.RFC_4122
    except (ValueError, AttributeError):
        valid = False
    valid = valid and isinstance(phase,str) and phase in DOCKER_PRUNE_ACTIVE_PHASES | {"resolution_required"}
    valid = valid and _valid_timestamp(value.get("accepted_at"))
    for key in ("context", "error"):
        if isinstance(value,dict) and key in value and (not isinstance(value[key], str) or len(value[key]) > 2000):
            valid = False
    if valid:
        return {"kind": "valid", "phase": phase, "operation_id": operation_id.lower(), "value": value}
    canonical = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=True)
    token = "corrupt:" + hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    return {"kind": "corrupt", "phase": "resolution_required", "recovery_token": token, "value": value}


def new_docker_prune_fence(operation_id, accepted_at):
    return {"schema": 1, "operation_id": str(operation_id), "phase": "accepted", "accepted_at": accepted_at}


def transition_docker_prune_fence(path, operation_id, from_phases, phase, updates=None):
    with STATE_LOCK:
        current = read_state(path)
        classified = classify_docker_prune_fence(current.get(DOCKER_PRUNE_FENCE_KEY))
        if classified.get("kind") != "valid" or classified.get("operation_id") != operation_id or classified.get("phase") not in set(from_phases):
            return None
        fence = dict(classified["value"], phase=phase)
        if updates:
            fence.update(updates)
        current[DOCKER_PRUNE_FENCE_KEY] = fence
        _replace_state(path, current)
        return current


def clear_docker_prune_fence(path, mode, identity, updates=None):
    with STATE_LOCK:
        current = read_state(path)
        classified = classify_docker_prune_fence(current.get(DOCKER_PRUNE_FENCE_KEY))
        matches = (
            mode == "operation" and classified.get("kind") == "valid"
            and classified.get("phase") == "resolution_required" and classified.get("operation_id") == identity
        ) or (mode == "corrupt" and classified.get("kind") == "corrupt" and classified.get("recovery_token") == identity)
        if not matches:
            return None
        current[DOCKER_PRUNE_FENCE_KEY] = None
        if updates:
            current.update(updates)
        _replace_state(path, current)
        return current


def complete_docker_prune_fence(path, operation_id, updates):
    with STATE_LOCK:
        current = read_state(path)
        classified = classify_docker_prune_fence(current.get(DOCKER_PRUNE_FENCE_KEY))
        if (
            classified.get("kind") != "valid"
            or classified.get("operation_id") != operation_id
            or classified.get("phase") != "dispatching"
        ):
            return None
        current[DOCKER_PRUNE_FENCE_KEY] = None
        current.update(updates)
        _replace_state(path, current)
        return current


def _replace_state(path, current):
    path.parent.mkdir(parents=True, exist_ok=True)
    current = sanitize_state_for_persistence(current)
    temp_path = path.with_name(f".{path.name}.tmp")
    with temp_path.open("w", encoding="utf-8") as stream:
        json.dump(current, stream, indent=2, sort_keys=True)
        stream.flush()
        os.fsync(stream.fileno())
    os.replace(temp_path, path)
    directory = os.open(path.parent, os.O_RDONLY)
    try:
        os.fsync(directory)
    finally:
        os.close(directory)


def deleted_devices_recovery_phase(state):
    """Return a compatible recovery phase for persisted cleanup state."""
    phase = state.get("deleted_devices_recovery_phase")
    if phase in DELETED_DEVICES_RECOVERY_ACTIVE:
        return phase
    # Before the coordinator existed, an interrupted delete with a snapshot
    # was the only persisted recovery signal.
    if (
        state.get("last_status") == "running"
        and state.get("last_action") in {"deleted_devices_delete", "deleted_devices_revert"}
        and state.get("deleted_devices_rollback_path")
    ):
        return DELETED_DEVICES_RECOVERY_RESTORE_REQUIRED
    if phase == DELETED_DEVICES_RECOVERY_NONE:
        return phase
    return DELETED_DEVICES_RECOVERY_NONE


def deleted_devices_recovery_active(state):
    return deleted_devices_recovery_phase(state) in DELETED_DEVICES_RECOVERY_ACTIVE


def deleted_devices_recovery_allows(state, action):
    """Only Revert can resolve a persisted manual/restart recovery fence."""
    return not deleted_devices_recovery_active(state) or action == "deleted_devices_revert"


CLEANUP_ACTIONS = {
    "preview",
    "save_preview",
    "apply",
    "save",
    "reset_git_state",
    "disk_usage",
    "deleted_devices_preview",
    "deleted_devices_delete",
    "deleted_devices_confirm",
    "deleted_devices_revert",
    "retained_devices_preview",
    "retained_devices_delete",
    "internal_ids_preview",
    "internal_ids_migrate",
    "docker_build_cache_prune",
}
CLEANUP_PENDING_ALLOWED_ACTIONS = {"deleted_devices_confirm", "deleted_devices_revert"}


def deleted_devices_pending_cleanup_active(state):
    return bool(state.get("deleted_devices_pending_confirmation"))


def native_recovery_action_allowed(state, action):
    operation=state.get(ACTIVE_OPERATION_KEY)
    return (isinstance(operation,dict) and operation.get('phase')=='recovery_required' and (
        operation.get('command')=='native_save' and action=='native_inspect_save'
        or operation.get('command')=='native_apply' and action in {'native_inspect_apply','native_rollback_apply','native_leave_apply','native_verify_apply','native_reboot_host','native_stop_storage_core','native_start_storage_core'}))


def docker_native_action_allowed(state, action):
    # None alone is idle. Every valid active/uncertain or corrupt standalone
    # fence blocks new native work, independently of a command-operation fence.
    if not isinstance(action,str) or not action.startswith('native_'):
        return True
    return (classify_docker_prune_fence(state.get(DOCKER_PRUNE_FENCE_KEY))['kind']=='idle'
        or native_recovery_action_allowed(state,action))


def cleanup_action_allowed(state, action):
    if active_operation_blocks(state, action) or not docker_native_action_allowed(state,action):
        return False
    if deleted_devices_recovery_active(state):
        return action == "deleted_devices_revert"
    if deleted_devices_pending_cleanup_active(state) and (action in CLEANUP_ACTIONS or isinstance(action,str) and action.startswith("native_")):
        # Dual fences preserve only original explicit native recovery. Claim and
        # engine guards still bind operation ID, generation and known outputs.
        return action in CLEANUP_PENDING_ALLOWED_ACTIONS or native_recovery_action_allowed(state,action)
    return True

APPLY_PREVIEW_CLEAR_UPDATES = {
    "apply_backup_refusal": None,
    "preview_backup_refusal": None,
    "preview_backup_check": None,
    "apply_preview_id": None,
    "apply_decision_revision": 0,
    "last_diff": "",
    "last_diff_cursor": None,
    "last_diff_generated_at": None,
    "last_preview_commit": None,
    "last_preview_fingerprint": None,
    "last_preview_deletions": None,
    "last_preview_storage_changes": False,
    "last_preview_storage_paths": [],
    "last_preview_live_fingerprints": {},
    "last_preview_warnings": [],
    "last_preview_paths": [],
    "last_preview_conflicts": False,
    "last_preview_conflict_paths": [],
    "apply_preview_resolutions": {},
    "apply_preview_selected_paths": [],
}
SAVE_PREVIEW_CLEAR_UPDATES = {
    "save_preview_id": None,
    "save_decision_revision": 0,
    "last_save_preview": "",
    "last_save_diff": "",
    "last_save_diff_cursor": None,
    "last_save_diff_generated_at": None,
    "last_save_preview_commit": None,
    "last_save_preview_fingerprint": None,
    "last_save_preview_warnings": [],
    "last_save_preview_paths": [],
    "last_save_preview_conflicts": False,
    "last_save_preview_conflict_paths": [],
    "last_save_commit_subject": None,
    "save_preview_resolutions": {},
    "save_preview_selected_paths": [],
}
SAVE_PUSH_RETRY_CLEAR_UPDATES = {
    "save_push_retry_pending": False,
    "save_push_retry_commit": None,
}
DELETED_DEVICES_PREVIEW_CLEAR_UPDATES = {
    "deleted_devices_backup_refusal": None,
    "last_deleted_devices_preview": "",
    "last_deleted_devices_rows": [],
    "last_deleted_devices_tree": None,
    "last_deleted_devices_tree_error": "",
    "last_deleted_devices_enrichment": None,
    "last_deleted_devices_count": 0,
    "last_deleted_devices_device_count": 0,
    "last_deleted_devices_entity_count": 0,
    "last_deleted_devices_fingerprint": None,
    "last_deleted_devices_generated_at": None,
    "last_deleted_devices_command_id": None,
    "deleted_devices_pending_tree": None,
    "deleted_devices_pending_tree_error": "",
}
RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES = {
    "last_retained_devices_preview": "",
    "last_retained_devices_rows": [],
    "last_retained_devices_count": 0,
    "last_retained_devices_fingerprint": None,
    "last_retained_devices_generated_at": None,
    "last_retained_devices_device_registry_fingerprint": None,
    "last_retained_devices_scanned_paths": [],
}
INTERNAL_IDS_PREVIEW_CLEAR_UPDATES = {
    "last_internal_ids_preview": "",
    "last_internal_ids_preview_id": None,
    "last_internal_ids_rows": [],
    "last_internal_ids_count": 0,
    "last_internal_ids_fingerprint": None,
    "last_internal_ids_generated_at": None,
    "last_internal_ids_unresolved": [],
}
ALL_PREVIEW_CLEAR_UPDATES = {
    **APPLY_PREVIEW_CLEAR_UPDATES,
    **SAVE_PREVIEW_CLEAR_UPDATES,
    **DELETED_DEVICES_PREVIEW_CLEAR_UPDATES,
    **RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES,
    **INTERNAL_IDS_PREVIEW_CLEAR_UPDATES,
}
DISPLAY_CLEAR_UPDATES = {
    "last_details": [],
    "last_diff": "",
    "last_diff_generated_at": None,
    "last_preview_warnings": [],
    **SAVE_PREVIEW_CLEAR_UPDATES,
    "conflicts": [],
    "conflict_type": None,
    "save_conflict_resolutions": {},
}


def save_preview_clear_updates(clear_save_retry_pending=False):
    updates = dict(SAVE_PREVIEW_CLEAR_UPDATES)
    if clear_save_retry_pending:
        updates.update(SAVE_PUSH_RETRY_CLEAR_UPDATES)
    return updates


def display_clear_updates(preserve_save_retry=False, clear_save_retry_pending=False):
    updates = dict(DISPLAY_CLEAR_UPDATES)
    if preserve_save_retry:
        for key in SAVE_PREVIEW_CLEAR_UPDATES:
            updates.pop(key, None)
    elif clear_save_retry_pending:
        updates.update(SAVE_PUSH_RETRY_CLEAR_UPDATES)
    return updates


def utc_now():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def release_now():
    return datetime.now().strftime("%Y-%m-%d_%H-%M-%S")


def format_time(value, time_zone_name=None):
    if value in (None, ""):
        return ""
    try:
        parsed = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
    except ValueError:
        return str(value)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    if time_zone_name:
        try:
            parsed = parsed.astimezone(ZoneInfo(time_zone_name))
        except ZoneInfoNotFoundError:
            parsed = parsed.astimezone()
    else:
        parsed = parsed.astimezone()
    return parsed.replace(microsecond=0).isoformat()


def load_json(path, default):
    if not path.exists():
        return default
    return json.loads(path.read_text())


def load_options(path):
    return load_json(path, {})


def option_bool(options, name, default):
    return policies.option_bool(options, name, default)


def option_int(options, name, default, minimum=0):
    return policies.option_int(options, name, default, minimum)


def default_state():
    return {
        "last_seen_addon_version": None,
        "last_run_at": None,
        "last_status": "idle",
        "last_action": None,
        "last_message": _("message.no_runs_yet"),
        "last_details": [],
        "last_release": None,
        "last_backup_slug": None,
        "preview_backup_refusal": None,
        "preview_backup_check": None,
        "last_targets": [],
        "last_diff": "",
        "last_diff_cursor": None,
        "last_diff_generated_at": None,
        "last_preview_commit": None,
        "last_preview_fingerprint": None,
        "last_preview_deletions": None,
        "last_preview_storage_changes": False,
        "last_preview_storage_paths": [],
        "last_preview_live_fingerprints": {},
        "last_preview_warnings": [],
        "last_preview_paths": [],
        "last_preview_conflicts": False,
        "last_preview_conflict_paths": [],
        "apply_preview_resolutions": {},
        "apply_preview_selected_paths": [],
        "last_save_preview": "",
        "last_save_diff": "",
        "last_save_diff_cursor": None,
        "last_save_diff_generated_at": None,
        "last_save_preview_commit": None,
        "last_save_preview_fingerprint": None,
        "last_save_preview_warnings": [],
        "last_save_preview_paths": [],
        "last_save_preview_conflicts": False,
        "last_save_preview_conflict_paths": [],
        "last_save_commit_subject": None,
        "save_preview_resolutions": {},
        "save_preview_selected_paths": [],
        "last_deleted_devices_preview": "",
        "last_deleted_devices_rows": [],
        "last_deleted_devices_tree": None,
        "last_deleted_devices_tree_error": "",
        "last_deleted_devices_enrichment": None,
        "last_deleted_devices_count": 0,
        "last_deleted_devices_device_count": 0,
        "last_deleted_devices_entity_count": 0,
        "last_deleted_devices_fingerprint": None,
        "last_deleted_devices_generated_at": None,
        "deleted_devices_backup_refusal": None,
        "last_deleted_devices_command_id": None,
        "last_retained_devices_preview": "",
        "last_retained_devices_rows": [],
        "last_retained_devices_count": 0,
        "last_retained_devices_fingerprint": None,
        "last_retained_devices_generated_at": None,
        "last_retained_devices_device_registry_fingerprint": None,
        "last_retained_devices_scanned_paths": [],
        "last_internal_ids_preview": "",
        "last_internal_ids_preview_id": None,
        "last_internal_ids_rows": [],
        "last_internal_ids_count": 0,
        "last_internal_ids_fingerprint": None,
        "last_internal_ids_generated_at": None,
        "last_internal_ids_unresolved": [],
        "apply_preview_id": None,
        "apply_decision_revision": 0,
        "save_preview_id": None,
        "save_decision_revision": 0,
        "deleted_devices_pending_confirmation": False,
        "deleted_devices_rollback_path": None,
        "deleted_devices_rollback_format": None,
        "deleted_devices_rollback_fingerprint": None,
        "deleted_devices_applied_fingerprint": None,
        "deleted_devices_pending_device_count": 0,
        "deleted_devices_pending_entity_count": 0,
        "deleted_devices_pending_tree": None,
        "deleted_devices_pending_tree_error": "",
        "deleted_devices_recovery_phase": DELETED_DEVICES_RECOVERY_NONE,
        "managed_addons": [],
        "include_redundant_data": False,
        "post_apply_save_recommended": False,
        "save_push_retry_pending": False,
        "save_push_retry_commit": None,
        "save_intent": None,
        "apply_intent": None,
        DOCKER_PRUNE_FENCE_KEY: None,
        "conflicts": [],
        "conflict_type": None,
        "save_conflict_resolutions": {},
        "operation_generation": 0,
        "state_revision": 0,
        "command_records": {},
        ACTIVE_OPERATION_KEY: None,
    }


def _artifact_root(path):
    return Path(path).parent / "diff-artifacts"


def _artifact_manifest_path(path, cursor):
    if not isinstance(cursor, dict) or cursor.get("schema") != 1:
        return None
    artifact = cursor.get("artifact")
    if not isinstance(artifact, str) or "/" in artifact or "\\" in artifact:
        return None
    return _artifact_root(path) / artifact


def _write_diff_artifact(path, text, kind, generation):
    payload = str(text or "").encode("utf-8")
    digest = hashlib.sha256(payload).hexdigest()
    artifact_id = f"{kind}-g{int(generation)}-{digest[:16]}.diff"
    target = _artifact_root(path) / artifact_id
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        temp_path = target.with_name(f".{target.name}.tmp")
        with temp_path.open("wb") as stream:
            stream.write(payload)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temp_path, target)
        directory = os.open(target.parent, os.O_RDONLY)
        try:
            os.fsync(directory)
        finally:
            os.close(directory)
    return {
        "schema": 1,
        "kind": kind,
        "generation": int(generation),
        "artifact": artifact_id,
        "sha256": digest,
        "bytes": len(payload),
    }


def _read_diff_artifact(path, cursor, expected_generation=None):
    manifest = _artifact_manifest_path(path, cursor)
    if manifest is None:
        return ""
    if expected_generation is not None and int(cursor.get("generation", -1)) != int(expected_generation):
        return ""
    try:
        payload = manifest.read_bytes()
    except OSError:
        return ""
    if hashlib.sha256(payload).hexdigest() != cursor.get("sha256"):
        return ""
    return payload.decode("utf-8", errors="replace")


def hydrate_diff_fields(path, current):
    current = dict(default_state(), **dict(current or {}))
    for field in RETIRED_STATE_FIELDS:
        current.pop(field, None)
    generation = current.get("operation_generation")
    for field, cursor_field in DIFF_CURSOR_FIELDS.items():
        if not current.get(field) and current.get(cursor_field):
            current[field] = _read_diff_artifact(path, current.get(cursor_field), expected_generation=generation)
    return current


def sanitize_state_for_persistence(current):
    current = dict(default_state(), **dict(current or {}))
    for field in DIFF_FIELDS:
        if current.get(field):
            current[field] = ""
    for field in TRANSIENT_SNAPSHOT_FIELDS | RETIRED_STATE_FIELDS:
        current.pop(field, None)
    return current


def redact_sensitive_text(value):
    text = str(value)
    text = BEARER_RE.sub(REDACTED_VALUE, text)
    text = SENSITIVE_VALUE_RE.sub(lambda match: match.group(1) + REDACTED_VALUE, text)
    text = URL_RE.sub(REDACTED_URL, text)
    text = WINDOWS_PATH_RE.sub(REDACTED_PATH, text)
    text = UNIX_PATH_RE.sub(REDACTED_PATH, text)
    text = IPV4_RE.sub(REDACTED_HOST, text)
    return HOSTNAME_RE.sub(REDACTED_HOST, text)


def redact_diagnostic_value(value):
    if isinstance(value, str):
        return redact_sensitive_text(value)
    if isinstance(value, list):
        return [redact_diagnostic_value(item) for item in value]
    if isinstance(value, dict):
        return {key: redact_diagnostic_value(item) for key, item in value.items()}
    return value


def redacted_state_snapshot(current):
    snapshot = sanitize_state_for_persistence(current)
    for field in DIFF_FIELDS:
        snapshot[field] = ""
    for field in REDACTED_TEXT_FIELDS:
        snapshot[field] = redact_diagnostic_value(snapshot.get(field))
    snapshot["command_records"]=dict(snapshot.get("command_records") or {})
    for command_id, record in snapshot["command_records"].items():
        if isinstance(record, dict) and record.get("result") is not None:
            snapshot["command_records"][command_id] = {
                **record,
                "result": redact_diagnostic_value(record.get("result")),
            }
    return snapshot


def read_state(path, hydrate_diffs=True):
    current = load_json(path, default_state())
    if hydrate_diffs:
        return hydrate_diff_fields(path, current)
    for field in RETIRED_STATE_FIELDS:
        current.pop(field, None)
    return current


def write_state(path, updates):
    with STATE_LOCK:
        current = read_state(path, hydrate_diffs=False)
        current.update(updates)
        if any(key in PREVIEW_GENERATION_FIELDS or key in {
            "apply_preview_id", "apply_decision_revision", "apply_preview_selected_paths", "apply_preview_resolutions",
        } for key in updates):
            current["apply_backup_refusal"] = None
            current["preview_backup_refusal"] = None
            if "preview_backup_check" not in updates:
                current["preview_backup_check"] = None
        current["state_revision"] = int(current.get("state_revision") or 0) + 1
        current["operation_generation"] = int(current.get("operation_generation") or 0)
        advance_generation = any(key in PREVIEW_GENERATION_FIELDS for key in updates)
        if updates.get("deleted_devices_pending_confirmation") is True:
            advance_generation = True
        if advance_generation:
            current["operation_generation"] = int(current.get("operation_generation") or 0) + 1
        generation = current["operation_generation"]
        for field, kind in DIFF_FIELDS.items():
            if field in updates:
                cursor_field = DIFF_CURSOR_FIELDS[field]
                text = updates.get(field) or ""
                if text:
                    current[cursor_field] = _write_diff_artifact(path, text, kind, generation)
                else:
                    current[cursor_field] = None
                current[field] = ""
        if updates.get("deleted_devices_pending_confirmation") is True:
            current.update(APPLY_PREVIEW_CLEAR_UPDATES)
            current.update(SAVE_PREVIEW_CLEAR_UPDATES)
        _replace_state(path, current)
        return hydrate_diff_fields(path, current)


class OperationStore:
    """Linearized readiness, generation and diff-artifact boundary."""

    def __init__(self, path):
        self.path = Path(path)
        self._lock = threading.RLock()
        self._condition = threading.Condition(self._lock)
        self._readiness = READINESS_REPAIRED
        self._readiness_generation = self._persisted_generation()
        self._change_sequence = 0
        self._blocked_message = ""
        self._diagnostic_paths=OrderedDict()

    def _persisted_generation(self):
        try:
            current = read_state(self.path, hydrate_diffs=False)
            return int(current.get("operation_generation") or 0)
        except Exception:
            return 0

    def _expire_retired_git_authority(self):
        """Expire only positively named retired execution; retain exact inert evidence."""
        current=read_state(self.path,hydrate_diffs=False)
        operation=current.get(ACTIVE_OPERATION_KEY)
        retired_operation=(isinstance(operation,dict)
            and operation.get('command') in RETIRED_GIT_COMMANDS
            and operation.get('phase') in {'accepted','dispatching','recovery_required'}
            and isinstance(operation.get('command_id'),str))
        records=dict(current.get('command_records') or {})
        retired_records={key:value for key,value in records.items() if isinstance(value,dict)
            and value.get('command') in RETIRED_GIT_COMMANDS
            and value.get('status') in {'accepted','running','failed_unknown'}}
        retired_running=current.get('last_action') in RETIRED_GIT_COMMANDS and current.get('last_status')=='running'
        if not (retired_operation or retired_records or retired_running or current.get('save_push_retry_pending')):
            return
        generations=[current.get('operation_generation',0)]
        generations.extend(value.get('generation',0) for value in records.values() if isinstance(value,dict))
        if isinstance(operation,dict):generations.append(operation.get('accepted_generation',0))
        if any(type(value) is not int or not 0<=value<2**53-2 for value in generations):
            raise i18n.error('error.guard_state_cannot_safely_expire_retired_git_generation_preserve_state_for_inspection')
        evidence={key:value for key,value in current.items() if key!='retired_git_evidence'}
        retained=current.get('retired_git_evidence',[])
        if not isinstance(retained,list) or any(not isinstance(item,dict) for item in retained):
            raise i18n.error('error.guard_state_invalid_retained_git_evidence_preserve_state_for_inspection')
        retained=list(retained)
        retained.append(evidence)
        current['retired_git_evidence']=retained
        current['operation_generation']=max(generations)+1
        for key,value in retired_records.items():
            records[key]={**value,'status':'terminal','result':{'ok':False,'message':RETIRED_GIT_MESSAGE}}
        current['command_records']=records
        if retired_operation:current[ACTIVE_OPERATION_KEY]=None
        if retired_running:
            current.update(last_status='interrupted',last_message=RETIRED_GIT_MESSAGE)
        current.update(save_push_retry_pending=False,save_push_retry_commit=None)
        current['state_revision']=int(current.get('state_revision') or 0)+1
        _replace_state(self.path,current)
        self._readiness_generation=max(self._readiness_generation,current['operation_generation'])

    def begin_repair(self):
        with self._condition:
            self._expire_retired_git_authority()
            # A restart expires the warning; no consent survives process recovery.
            write_state(self.path, {"apply_backup_refusal": None, "preview_backup_refusal": None, "preview_backup_check": None,
                                    "deleted_devices_backup_refusal": None})
            self._readiness_generation += 1
            self._readiness = READINESS_RUNNING
            self._blocked_message = ""
            self._change_sequence += 1
            self._condition.notify_all()
            return self._readiness_generation

    def mark_repaired(self):
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            current["operation_generation"] = max(
                int(current.get("operation_generation") or 0),
                int(self._readiness_generation),
            )
            now = datetime.now(timezone.utc).isoformat()
            records = dict(current.get("command_records") or {})
            for command_id, record in records.items():
                if record.get("status") in {"accepted", "running", "failed_unknown"}:
                    owner_id=record.get('recovery_owner')
                    owner=records.get(owner_id,{}) if isinstance(owner_id,str) else {}
                    operation=current.get(ACTIVE_OPERATION_KEY) or {}
                    retained=(operation.get('command')=='native_apply' and operation.get('command_id')==owner_id
                              and operation.get('phase')=='recovery_required' and owner.get('command')=='native_apply'
                              and operation.get('accepted_generation')==owner.get('generation'))
                    resolved=(not operation and owner.get('command')=='native_apply' and owner.get('status')=='terminal'
                              and isinstance(owner.get('result'),dict) and owner['result'].get('ok') is True)
                    owned_recovery=(record.get('command') in {'native_verify_apply','native_reboot_host','native_stop_storage_core','native_start_storage_core','native_rollback_apply','native_leave_apply'}
                                    and (retained or resolved))
                    if owned_recovery:
                        records[command_id]={**record,'status':'terminal','updated_at':now,
                            'result':{'ok':False,'message':'Interrupted owned recovery request; original Apply evidence is authoritative. No request was replayed.',
                                      'recovery_owner':owner_id,'original_resolution_durable':bool(resolved)}}
                    elif record.get("command") in STATE_ONLY_COMMANDS:
                        records[command_id] = {
                            **record, "status": "terminal", "updated_at": now,
                            "result": {"ok": False, "message": "Interrupted state-only command; refresh and retry."},
                        }
                    else:
                        records[command_id] = {
                            **record, "status": "failed_unknown", "updated_at": now,
                            "result": {"ok": False, "message": "Command outcome is unknown after HA Ops restart."},
                        }
                        if current.get(ACTIVE_OPERATION_KEY) is None:
                            current[ACTIVE_OPERATION_KEY] = {
                                "command_id": command_id, "command": record.get("command"),
                                "phase": "recovery_required", "message": "Effectful command has no recovery evidence; inspect manually.",
                            }
            current["command_records"] = records
            current["state_revision"] = int(current.get("state_revision") or 0) + 1
            _replace_state(self.path, current)
            self._readiness_generation = int(current.get("operation_generation") or 0)
            self._readiness = READINESS_REPAIRED
            self._blocked_message = ""
            self._change_sequence += 1
            self._condition.notify_all()
            return self.readiness_snapshot()

    def settle_legacy_prewrite(self, expected, validate_artifacts):
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            if current != expected or not validate_artifacts():
                return False
            operation = current[ACTIVE_OPERATION_KEY]
            records = dict(current["command_records"])
            record = records[operation["command_id"]]
            records[operation["command_id"]] = {**record, "result": {
                **record["result"], "safe_terminal": True, "recovered_prewrite": True}}
            current.update(DELETED_DEVICES_PREVIEW_CLEAR_UPDATES)
            current.update(command_records=records, active_operation=None,
                           state_revision=int(current.get("state_revision") or 0) + 1)
            _replace_state(self.path, current)
            self._change_sequence += 1
            self._condition.notify_all()
            return True

    def reconcile_startup_fence(self):
        """Preserve uncertainty before any generic startup repair can clear it."""
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            operation = current.get(ACTIVE_OPERATION_KEY)
            if operation is None:
                return None
            records = dict(current.get("command_records") or {})
            if not isinstance(operation, dict) or operation.get("phase") not in {"accepted", "dispatching", "recovery_required"}:
                current[ACTIVE_OPERATION_KEY] = {
                    "command": "unknown", "command_id": None, "phase": "recovery_required",
                    "message": "Operation evidence is invalid; review state manually before another mutation.",
                }
            elif (operation.get("command") in STATE_ONLY_COMMANDS
                  and owns_command(operation, records.get(operation.get("command_id")), operation.get("command_id"))
                  and records[operation["command_id"]].get("status") in {"accepted", "running", "failed_unknown", "terminal"}):
                command_id = operation["command_id"]
                record = records[command_id]
                if record["status"] != "terminal":
                    records[command_id] = {**record, "status": "terminal", "result": {
                        "ok": False, "message": "Interrupted state-only command; refresh and retry."}}
                    if current.get("last_status") == "running" and current.get("last_action") == operation["command"]:
                        current.update(last_status="interrupted", last_message=records[command_id]["result"]["message"])
                current["command_records"] = records
                current[ACTIVE_OPERATION_KEY] = None
            elif (
                operation.get("command") in {"preview", "save_preview"}
                and operation.get("phase") == "recovery_required"
                and isinstance(operation.get("command_id"), str)
                and isinstance(records.get(operation.get("command_id")), dict)
                and records[operation["command_id"]].get("status") == "terminal"
                and isinstance(records[operation["command_id"]].get("result"), dict)
                and records[operation["command_id"]]["result"].get("ok") is False
                and records[operation["command_id"]]["result"].get("status") == "error"
            ):
                current[ACTIVE_OPERATION_KEY] = None
                current.update(ALL_PREVIEW_CLEAR_UPDATES)
            elif operation.get("command") in STATE_ONLY_COMMANDS:
                current[ACTIVE_OPERATION_KEY] = {**operation, "phase": "recovery_required"}
            elif operation.get("command") in {"native_save", "native_apply"}:
                current[ACTIVE_OPERATION_KEY] = {**operation, "phase": "recovery_required",
                    "message": ("Native Apply interrupted; explicitly Inspect Apply. No automatic live writes or rollback."
                                if operation.get("command") == "native_apply" else "Native Save interrupted; explicitly Inspect publication. No automatic network or retry.")}
            elif operation["phase"] == "accepted":
                command_id = operation.get("command_id")
                record = records.get(command_id)
                if record and record.get("status") == "accepted":
                    records[command_id] = {
                        **record, "status": "terminal",
                        "result": {"ok": False, "message": "Interrupted before dispatch; run a fresh Preview."},
                    }
                    current["command_records"] = records
                    current[ACTIVE_OPERATION_KEY] = None
                    current.update(ALL_PREVIEW_CLEAR_UPDATES)
                else:
                    current[ACTIVE_OPERATION_KEY] = {**operation, "phase": "recovery_required"}
            else:
                current[ACTIVE_OPERATION_KEY] = {**operation, "phase": "recovery_required"}
            current["state_revision"] = int(current.get("state_revision") or 0) + 1
            _replace_state(self.path, current)
            self._change_sequence += 1
            self._condition.notify_all()
            return current.get(ACTIVE_OPERATION_KEY)




    def mark_blocked(self, message=None):
        with self._condition:
            self._readiness = READINESS_BLOCKED
            self._blocked_message = str(message or READINESS_BLOCKED_MESSAGE)
            self._change_sequence += 1
            self._condition.notify_all()
            return self.readiness_snapshot()

    def state_change_sequence(self):
        with self._condition:
            return int(self._change_sequence)

    def wait_for_state_change(self, after_sequence, timeout=None):
        with self._condition:
            self._condition.wait_for(
                lambda: self._change_sequence != int(after_sequence),
                timeout=timeout,
            )
            return int(self._change_sequence)

    def readiness_snapshot(self):
        with self._condition:
            return {
                "status": self._readiness,
                "generation": int(self._readiness_generation),
                "message": self._blocked_message if self._readiness == READINESS_BLOCKED else "",
            }

    def assert_repaired_for_current_preview_read(self, reason="current-preview"):
        snapshot = self.readiness_snapshot()
        if snapshot["status"] != READINESS_REPAIRED:
            raise i18n.error('error.guard_state_startup_readiness')
        return snapshot["generation"]

    def read_state(self, hydrate_diffs=True, require_repaired=False):
        with self._lock:
            if require_repaired:
                self.assert_repaired_for_current_preview_read()
            return read_state(self.path, hydrate_diffs=hydrate_diffs)

    def write_state(self, updates):
        with self._condition:
            current = write_state(self.path, updates)
            self._readiness_generation = int(current.get("operation_generation") or 0)
            self._change_sequence += 1
            self._condition.notify_all()
            return current

    def remember_diagnostic_path(self,command_id,generation,payload_hash,path):
        """Runtime-only witness from actual accepted inputs; never authority."""
        from selection_diagnostics import safe_path
        if (type(command_id) is not str or type(generation) is not int or type(payload_hash) is not str
                or not re.fullmatch(r'[0-9a-f]{64}',payload_hash) or safe_path(path)!=path or not path):return
        with self._condition:
            record=(read_state(self.path,hydrate_diffs=False).get('command_records') or {}).get(command_id)
            if not isinstance(record,dict) or record.get('generation')!=generation or record.get('payload_sha256')!=payload_hash:return
            key=(command_id,generation,payload_hash,path)
            self._diagnostic_paths[key]=True;self._diagnostic_paths.move_to_end(key)
            while len(self._diagnostic_paths)>128:self._diagnostic_paths.popitem(last=False)

    def diagnostic_path_matches(self,command_id,record,path):
        if (type(record) is not dict or record.get('command_id')!=command_id
                or type(record.get('generation')) is not int or type(record.get('payload_sha256')) is not str
                or not re.fullmatch(r'[0-9a-f]{64}',record['payload_sha256'])):return False
        key=(command_id,record['generation'],record['payload_sha256'],path)
        try:
            with self._condition:return key in self._diagnostic_paths
        except (TypeError,AttributeError):return False

    def append_action_event(self,event):
        """Atomically append bounded display history without replacing owner state."""
        from action_logging import validate_event,safe_counter
        safe=validate_event(event)
        if safe is None:return None
        with self._condition:
            current=read_state(self.path,hydrate_diffs=False)
            prior=current.get('action_events')
            history=[]
            for row in prior[-256:] if isinstance(prior,list) else []:
                try:checked=validate_event(row)
                except Exception:checked=None
                if checked is not None:history.append(checked)
            if any(row.get('event_id')==safe['event_id'] for row in history if isinstance(row,dict)):return None
            sequence=safe_counter(current.get('action_event_sequence'))+1
            safe=dict(safe,sequence=sequence);history.append(safe)
            evicted=safe_counter(current.get('action_events_evicted'))
            while len(history)>256 or len(json.dumps(history).encode())>262144:
                history.pop(0);evicted+=1
            current.update(action_events=history,action_event_sequence=sequence,action_events_evicted=evicted)
            current['state_revision']=int(current.get('state_revision') or 0)+1
            _replace_state(self.path,current)
            self._change_sequence+=1;self._condition.notify_all()
            return safe

    def note_action_sink_drop(self):
        with self._condition:
            current=read_state(self.path,hydrate_diffs=False)
            from action_logging import safe_counter
            current['action_stdout_dropped']=safe_counter(current.get('action_stdout_dropped'))+1
            current['state_revision']=int(current.get('state_revision') or 0)+1
            _replace_state(self.path,current);self._change_sequence+=1;self._condition.notify_all()

    def clear_action_display(self,previous_report=None):
        from action_logging import safe_counter
        with self._condition:
            current=read_state(self.path,hydrate_diffs=False)
            reports=current.get('action_plain_cleared')
            reports=[value for value in reports[-256:] if type(value) is str and re.fullmatch(r'[0-9a-f]{64}',value)] if type(reports) is list else []
            if type(previous_report) is str and re.fullmatch(r'[0-9a-f]{64}',previous_report):reports=[value for value in reports if value!=previous_report]+[previous_report]
            if current.get('last_message') or current.get('last_details'):
                identity=plain_report_identity(current)
                reports=[value for value in reports if value!=identity]+[identity]
            current['action_plain_cleared']=reports[-256:]
            current.update(action_events=[],action_events_evicted=0,action_stdout_dropped=0,action_display_epoch=safe_counter(current.get('action_display_epoch'))+1)
            current['state_revision']=int(current.get('state_revision') or 0)+1
            _replace_state(self.path,current);self._change_sequence+=1;self._condition.notify_all()

    def claim_command(self, command_id, command, generation, payload, validate=None, immediate=False):
        """Durably claim one browser mutation before any work is scheduled."""
        if command in RETIRED_GIT_COMMANDS or (command=="clear_preview" and (not isinstance(payload,dict) or payload.get("direction")!="retained")):
            raise RuntimeError(RETIRED_GIT_MESSAGE)
        try:
            parsed = uuid.UUID(str(command_id))
        except (ValueError, TypeError, AttributeError) as exc:
            raise ValueError("command_id must be a UUID") from exc
        canonical_id = str(parsed)
        if canonical_id != str(command_id).lower():
            raise ValueError("command_id must use canonical UUID form")
        if not isinstance(command, str) or not command:
            raise ValueError("command is required")
        if not isinstance(payload, dict):
            raise ValueError("payload must be an object")
        canonical_payload = json.dumps(payload, ensure_ascii=True, sort_keys=True, separators=(",", ":"))
        payload_digest = hashlib.sha256(canonical_payload.encode("utf-8")).hexdigest()
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            if not docker_native_action_allowed(current,command):
                raise i18n.error('error.guard_state_docker_recovery_requires_explicit_resolution_before_new_native_work')
            records = dict(current.get("command_records") or {})
            existing = records.get(canonical_id)
            if existing is not None:
                if existing.get("command") != command or existing.get("payload_sha256") != payload_digest:
                    raise ValueError("command_id was already used for a different command")
                return False, dict(existing)
            if self._readiness != READINESS_REPAIRED:
                raise i18n.error('error.guard_state_startup_readiness')
            operation = current.get(ACTIVE_OPERATION_KEY) or {}
            inspection = (command == "native_inspect_save" and operation.get("command") == "native_save"
                          and operation.get("phase") == "recovery_required"
                          and payload.get("operation_id") == operation.get("command_id"))
            inspection = inspection or (command in {"native_inspect_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core"}
                          and operation.get("command") == "native_apply" and operation.get("phase") == "recovery_required"
                          and payload.get("operation_id") == operation.get("command_id"))
            if command in {"native_inspect_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core"} and not inspection:
                raise i18n.error('error.guard_state_native_apply_recovery_changed_inspect_current_state_before_resolving')
            if operation and not inspection:
                raise i18n.error('error.guard_state_another_operation_is_active_or_requires_recovery')
            if any(record.get("status") in {"accepted", "running", "failed_unknown"}
                   and not (inspection and record.get("command_id") == operation.get("command_id")) for record in records.values()):
                raise i18n.error('error.guard_state_another_command_is_active_or_has_an_uncertain_outcome')
            if current.get("save_push_retry_pending") and command != "clear_display_state":
                raise i18n.error('error.guard_state_message_save_push_retry_still_pending')
            current_generation = int(current.get("operation_generation") or 0)
            if int(generation) != current_generation:
                raise i18n.error('error.guard_state_stale_command_generation_replay_state_and_try_again')
            validated_updates = validate(hydrate_diff_fields(self.path, current)) if validate is not None else None
            if validated_updates is not None:
                if not isinstance(validated_updates, dict):
                    raise ValueError("command validation returned invalid state updates")
                current.update(validated_updates)
            # Validation and consumption share the same durable claim/reservation.
            claimed_policy = (current.get("preview_backup_refusal") or {}).get("policy_identity") if command == "preview" else (current.get("apply_backup_refusal") or {}).get("policy_identity")
            if command not in {"native_prepare", "native_confirm_selection", "native_preview", "native_review_save", "native_save", "native_inspect_save", "native_history", "native_history_diff", "native_review_restore", "native_review_apply", "native_apply", "native_inspect_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core"}:
                current["apply_backup_refusal"] = None
                current["preview_backup_refusal"] = None
                current["preview_backup_check"] = None
            now = datetime.now(timezone.utc).isoformat()
            record = {
                "command_id": canonical_id,
                "command": command,
                "generation": current_generation,
                "payload_sha256": payload_digest,
                "status": "terminal" if immediate else "accepted",
                "accepted_at": now,
                "updated_at": now,
                "job_id": canonical_id,
                "result": {"ok": True, "message": "Selection updated."} if immediate else None,
            }
            if inspection and operation.get('command')=='native_apply':record['recovery_owner']=operation['command_id']
            records[canonical_id] = record
            current["command_records"] = records
            if command in EFFECTFUL_COMMANDS and not inspection:
                current[ACTIVE_OPERATION_KEY] = {
                    "command_id": canonical_id,
                    "command": command,
                    "payload_sha256": payload_digest,
                    "accepted_generation": current_generation,
                    "apply_backup_mode": payload.get("backup_mode", "normal") if command == "apply" else None,
                    "preview_backup_mode": payload.get("preview_backup_mode", "normal") if command == "preview" else None,
                    "backup_policy_identity": claimed_policy,
                    "phase": "accepted",
                    "accepted_at": now,
                }
            current["state_revision"] = int(current.get("state_revision") or 0) + 1
            _replace_state(self.path, current)
            self._change_sequence += 1
            self._condition.notify_all()
            return True, dict(record)

    def native_save_ownership(self, command_id, accepted_generation, worker_generation=None):
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            operation = current.get(ACTIVE_OPERATION_KEY) or {}
            record = (current.get("command_records") or {}).get(command_id) or {}
            if (self._readiness != READINESS_REPAIRED or type(accepted_generation) is not int
                    or operation.get("command") != "native_save" or operation.get("command_id") != command_id
                    or record.get("command") != "native_save" or record.get("generation") != accepted_generation
                    or operation.get("accepted_generation") != accepted_generation
                    or worker_generation is not None and current.get("operation_generation") != worker_generation):
                raise i18n.error('error.guard_state_native_save_operation_ownership_changed_no_mutation_permitted')
            return dict(operation)

    def update_native_save_operation(self, command_id, accepted_generation, evidence=None, clear=False, worker_generation=None):
        with self._condition:
            operation = self.native_save_ownership(command_id, accepted_generation, worker_generation)
            return self.write_state({ACTIVE_OPERATION_KEY: None if clear else dict(operation, evidence=evidence)})

    def complete_native_save_operation(self, command_id, accepted_generation, result, worker_generation=None):
        with self._condition:
            self.native_save_ownership(command_id, accepted_generation, worker_generation)
            # Evidence and command result settle in one existing-store replace;
            # no crash gap with a cleared intent but a still-running command.
            return self.update_command(command_id, "terminal", result)

    def native_apply_ownership(self, command_id, accepted_generation, worker_generation):
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            operation = current.get(ACTIVE_OPERATION_KEY) or {}
            record = (current.get("command_records") or {}).get(command_id) or {}
            if (self._readiness != READINESS_REPAIRED or type(accepted_generation) is not int
                    or operation.get("command") != "native_apply" or operation.get("command_id") != command_id
                    or record.get("command") != "native_apply" or record.get("generation") != accepted_generation
                    or operation.get("accepted_generation") != accepted_generation
                    or current.get("operation_generation") != worker_generation):
                raise i18n.error('error.guard_state_native_apply_operation_ownership_changed_no_effects_permitted')
            return dict(operation)

    def update_native_apply_operation(self, command_id, accepted_generation, evidence, worker_generation):
        with self._condition:
            operation = self.native_apply_ownership(command_id, accepted_generation, worker_generation)
            return self.write_state({ACTIVE_OPERATION_KEY: dict(operation, evidence=evidence)})

    def complete_native_apply_operation(self, command_id, accepted_generation, result, worker_generation):
        with self._condition:
            self.native_apply_ownership(command_id, accepted_generation, worker_generation)
            return self.update_command(command_id, "terminal", result)



    def update_command(self, command_id, status, result=None):
        if status not in {"accepted", "running", "terminal", "failed_unknown"}:
            raise ValueError("invalid command status")
        with self._condition:
            current = read_state(self.path, hydrate_diffs=False)
            records = dict(current.get("command_records") or {})
            record = records.get(str(command_id))
            if not isinstance(record, dict):
                return None
            previous_status = record.get("status")
            if status == "terminal" and record.get("command") == "preview" and isinstance(result, dict):
                result = dict(result)
                binding = result.pop("preview_terminal_binding", None)
                # A still-owned failure before inventory has no backup authority,
                # but can safely report its actual cause and release its fence.
                early_error = (result.get("ok") is False and result.get("status") == "error"
                               and result.get("safe_terminal") is True
                               and not result.get("preview_invalidated")
                               and result.get("preview_backup_refusal") is None)
                if isinstance(binding, dict) and (
                    self._readiness != READINESS_REPAIRED
                    or binding.get("operation") != (current.get(ACTIVE_OPERATION_KEY) or {})
                    or binding.get("generation") != current.get("operation_generation")
                    or binding.get("check") is None and not early_error
                    or binding.get("check") != current.get("preview_backup_check")
                ):
                    result = {**result, "ok": False, "status": "error", "safe_terminal": False,
                              "preview_backup_refusal": None, "preview_invalidated": True,
                              "message": "Preview operation changed; run a fresh Preview after recovery."}
                operation = current.get(ACTIVE_OPERATION_KEY) or {}
                if result.get("preview_invalidated") and operation.get("command_id") == str(command_id):
                    # Preserve the initial fence, but leave a stable error for supported restart recovery.
                    current.update(last_status="error", last_action="preview", last_message=result["message"],
                                   last_details=[result["message"]])
            record = {
                **record,
                "status": status,
                "updated_at": datetime.now(timezone.utc).isoformat(),
                "result": result if result is not None else record.get("result"),
            }
            records[str(command_id)] = record
            current["command_records"] = records
            operation = current.get(ACTIVE_OPERATION_KEY)
            if isinstance(operation, dict) and operation.get("command_id") == str(command_id):
                if status == "running" and operation.get("phase") == "accepted":
                    current[ACTIVE_OPERATION_KEY] = {**operation, "phase": "dispatching"}
                elif status == "terminal":
                    refusal = result.get("backup_refusal") if isinstance(result, dict) else None
                    if (record.get("command") == "apply" and isinstance(refusal, dict)
                        and refusal.get("operation_id") == str(command_id)
                        and refusal.get("generation") == operation.get("accepted_generation")
                        and refusal.get("generation") == current.get("operation_generation")):
                        current["apply_backup_refusal"] = refusal
                        current[ACTIVE_OPERATION_KEY] = None
                    elif (self._readiness == READINESS_REPAIRED and operation.get("phase") == "dispatching"
                          and record.get("command") == "preview" and isinstance(result, dict)
                          and isinstance(result.get("preview_backup_refusal"), dict)
                          and result["preview_backup_refusal"].get("operation_id") == str(command_id)
                          and result["preview_backup_refusal"].get("accepted_generation") == operation.get("accepted_generation")
                          and result["preview_backup_refusal"].get("generation") == current.get("operation_generation")
                          and (current.get("preview_backup_check") or {}).get("operation_id") == str(command_id)
                          and (current.get("preview_backup_check") or {}).get("generation") == current.get("operation_generation")):
                        current["preview_backup_refusal"] = result["preview_backup_refusal"]
                        current[ACTIVE_OPERATION_KEY] = None
                    elif record.get("command") in STATE_ONLY_COMMANDS:
                        if (owns_command(operation, record, str(command_id))
                                and current.get("operation_generation") == record.get("generation")):
                            current[ACTIVE_OPERATION_KEY] = None
                        else:
                            current[ACTIVE_OPERATION_KEY] = {**operation, "phase": "recovery_required"}
                    elif (record.get('command')=='native_apply' and isinstance(result,dict)
                          and result.get('awaiting_user_confirmation') is True
                          and (operation.get('evidence') or {}).get('storage') is True
                          and (operation.get('evidence') or {}).get('phase')=='storage_awaiting_confirmation'
                          and (operation.get('evidence') or {}).get('storage_user_check')):
                        current[ACTIVE_OPERATION_KEY]={**operation,'phase':'recovery_required',
                            'message':'Core is ready. Check your changes, then Confirm Changes to discard the Snapshot.'}
                    elif operation.get("phase") == "accepted" or isinstance(result, dict) and (
                        result.get("ok") is True or result.get("safe_terminal") is True
                    ):
                        current[ACTIVE_OPERATION_KEY] = None
                    else:
                        current[ACTIVE_OPERATION_KEY] = {
                            **operation, "phase": "recovery_required",
                            "message": "Operation outcome is uncertain; inspect affected state before acknowledgement.",
                        }
            if (status == "terminal" and record.get("command") in STATE_ONLY_COMMANDS
                    and record.get("command_id") == str(command_id)
                    and previous_status == "running"
                    and not any(key != str(command_id) and isinstance(other, dict)
                                and other.get("status") in {"accepted", "running", "failed_unknown"}
                                for key, other in records.items())
                    and current.get("last_status") == "running"
                    and current.get("last_action") == record.get("command")
                    and (not operation or owns_command(operation, record, str(command_id)))):
                current.update(last_status="success" if isinstance(result, dict) and result.get("ok") is True else "error",
                               last_message=str((result or {}).get("message", "Preparation interrupted; refresh and retry.")))
            current["state_revision"] = int(current.get("state_revision") or 0) + 1
            _replace_state(self.path, current)
            self._change_sequence += 1
            self._condition.notify_all()
            return dict(record)


    def redacted_snapshot(self):
        with self._lock:
            readiness = self.readiness_snapshot()
            readiness["message"] = redact_sensitive_text(readiness.get("message", ""))
            return {
                "readiness": readiness,
                "state": redacted_state_snapshot(read_state(self.path, hydrate_diffs=False)),
            }



def clear_display_state(path, preserve_save_retry=False, clear_save_retry_pending=False):
    updates = display_clear_updates(
        preserve_save_retry=preserve_save_retry,
        clear_save_retry_pending=clear_save_retry_pending,
    )
    current = read_state(path)
    if not current.get("deleted_devices_pending_confirmation"):
        updates.update(DELETED_DEVICES_PREVIEW_CLEAR_UPDATES)
    updates.update(RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES)
    updates.update(INTERNAL_IDS_PREVIEW_CLEAR_UPDATES)
    if current.get("last_status") in {"success", "conflicts"}:
        updates.update(
            {
                "last_status": "idle",
                "last_action": None,
                "last_message": _("message.previous_transient_status_cleared"),
            }
        )
    return write_state(path, updates)


def has_error_context(state):
    return bool(state.get("last_message") or state.get("last_details") or state.get("conflicts"))


def is_recovered_stale_error(state):
    message = str(state.get("last_message", ""))
    return message == "Home Assistant config check failed: {'result': 'ok', 'data': {}}"


def repair_startup_state(path, now, addon_version=None, preserve_save_retry=False, clear_save_retry_pending=False):
    state_file_exists = path.exists()
    current = read_state(path)
    current.update({"preview_backup_refusal": None, "preview_backup_check": None})
    stored_version = current.get("last_seen_addon_version")
    known_addon_version = addon_version if addon_version and addon_version != "unknown" else None
    version_changed = bool(known_addon_version) and state_file_exists and stored_version != known_addon_version
    if known_addon_version:
        addon_version = known_addon_version
        current["last_seen_addon_version"] = addon_version

    if version_changed:
        current.update(
            display_clear_updates(
                preserve_save_retry=preserve_save_retry,
                clear_save_retry_pending=clear_save_retry_pending,
            )
        )
        current.update(APPLY_PREVIEW_CLEAR_UPDATES)
        if not preserve_save_retry:
            current.update(save_preview_clear_updates(clear_save_retry_pending=clear_save_retry_pending))
        if not current.get("deleted_devices_pending_confirmation"):
            current.update(DELETED_DEVICES_PREVIEW_CLEAR_UPDATES)
        current.update(RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES)
        current.update(INTERNAL_IDS_PREVIEW_CLEAR_UPDATES)
        current["post_apply_save_recommended"] = False
        if current.get("last_status") != "running" and not current.get("deleted_devices_pending_confirmation"):
            current.update(
                {
                    "last_status": "idle",
                    "last_action": None,
                    "last_message": _("message.addon_updated_status_cleared", version=addon_version),
                }
            )
            return write_state(path, current)

    current.update(
        display_clear_updates(
            preserve_save_retry=preserve_save_retry,
            clear_save_retry_pending=clear_save_retry_pending,
        )
    )
    if not current.get("deleted_devices_pending_confirmation"):
        current.update(DELETED_DEVICES_PREVIEW_CLEAR_UPDATES)
    current.update(RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES)
    current.update(INTERNAL_IDS_PREVIEW_CLEAR_UPDATES)
    if current.get("last_status") == "error" and (not has_error_context(current) or is_recovered_stale_error(current)):
        current.update(
            {
                "last_status": "idle",
                "last_action": None,
                "last_message": _("message.previous_stale_error_cleared"),
            }
        )
    if current.get("last_status") != "running":
        return write_state(path, current)

    current.update(
        {
            "last_run_at": now,
            "last_status": "interrupted",
            "last_message": _("message.previous_action_interrupted"),
        }
    )
    return write_state(path, current)


def plain_report_identity(value):
    """Bounded display identity, not authentication or a security witness."""
    fields={key:value.get(key) for key in ('last_action','last_run_at','last_status','last_message','last_details')}
    return hashlib.sha256(json.dumps(fields,sort_keys=True,ensure_ascii=True,separators=(',',':')).encode()).hexdigest()
