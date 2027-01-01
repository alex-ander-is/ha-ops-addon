
import action_logging

import secrets

import backups
import i18n
import disk_usage
import registry_cleanup
import state as state_store


def _(key, **values):
    return action_logging.translated(key,i18n.t(key, **values))


def enter_run_lock(ctx, action, lock_acquired=False):
    if lock_acquired:
        acquired = True
    else:
        acquired = ctx.run_lock.acquire(blocking=False)
    if not acquired:
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "busy",
                "last_action": action,
                "last_message": _("error.running_action"),
            }
        )
        action_logging.refuse('operation_changed',pre_effect=True)
        return False
    # This guard is intentionally here, after both normal and pre-reserved
    # lock acquisition paths converge.  A web caller cannot bypass it by
    # passing lock_acquired=True.
    if not recovery_action_allowed(ctx.read_state(), action):
        ctx.run_lock.release()
        action_logging.refuse('operation_changed',pre_effect=True)
        return False
    state = ctx.read_state()
    if not state_store.cleanup_action_allowed(state, action):
        ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "error",
                "last_action": action,
                "last_message": cleanup_blocked_message(state, action),
                "last_details": [cleanup_blocked_message(state, action)],
            }
        )
        ctx.run_lock.release()
        action_logging.refuse('operation_changed',pre_effect=True)
        return False
    return True


def release_run_lock(ctx):
    ctx.run_lock.release()


def assert_repaired_generation(ctx, action, expected_generation=None):
    guard = getattr(ctx, "assert_repaired_for_current_preview_read", None)
    if guard is None:
        return expected_generation
    generation = guard(action)
    if expected_generation is not None and int(generation) != int(expected_generation):
        raise i18n.error('error.guard_state_startup_readiness')
    return generation


def recovery_action_allowed(state, action):
    return (
        state_store.deleted_devices_recovery_allows(state, action)
        and not state_store.active_operation_blocks(state, action)
    )


def cleanup_blocked_message(state, action):
    operation = state.get(state_store.ACTIVE_OPERATION_KEY)
    if operation and state_store.active_operation_blocks(state, action):
        return _("error.active_operation")
    if state_store.deleted_devices_recovery_active(state):
        return state.get("last_message") or _("message.deleted_devices_cleanup_manual_recovery")
    if action == "deleted_devices_preview":
        return _("error.deleted_devices_pending_before_check")
    if action == "deleted_devices_delete":
        return _("error.deleted_devices_pending_before_delete")
    if action in {"retained_devices_preview", "retained_devices_delete"}:
        return _("error.deleted_devices_pending_before_retained")
    return _("message.pending_deleted_devices")


def log_action(ctx, message):
    try:
        ctx.log(message)
    except Exception:
        pass


def pending_deleted_devices_message():
    return _("message.pending_deleted_devices")


def deleted_entries_label(device_count, entity_count):
    if device_count and entity_count:
        return _("label.deleted_devices_and_entities")
    if device_count:
        return _("label.deleted_devices")
    if entity_count:
        return _("label.deleted_entities")
    return _("label.deleted_devices")


def state_deleted_entries_label(state, pending=False):
    prefix = "deleted_devices_pending" if pending else "last_deleted_devices"
    return deleted_entries_label(
        int(state.get(f"{prefix}_device_count") or 0),
        int(state.get(f"{prefix}_entity_count") or 0),
    )


def write_pending_deleted_devices(ctx, action, details=None, targets=None):
    ctx.write_state(
        {
            "last_run_at": ctx.utc_now(),
            "last_status": "error",
            "last_action": action,
            "last_message": pending_deleted_devices_message(),
            "last_details": details or [],
            "last_targets": targets or [],
        }
    )


def refresh_deleted_devices_preview_updates(ctx):
    action_logging.progress('registry_read')
    preview = ctx.build_deleted_devices_preview()
    return {
        "last_deleted_devices_preview": preview["summary"],
        "last_deleted_devices_rows": preview["rows"],
        "last_deleted_devices_tree": preview.get("tree"),
        "last_deleted_devices_tree_error": "",
        "last_deleted_devices_enrichment": preview.get("enrichment"),
        "last_deleted_devices_count": preview["count"],
        "last_deleted_devices_device_count": preview.get("device_count", 0),
        "last_deleted_devices_entity_count": preview.get("entity_count", 0),
        "last_deleted_devices_fingerprint": preview["fingerprint"],
        "last_deleted_devices_generated_at": ctx.utc_now(),
        "last_deleted_devices_command_id": None,
    }


def run_disk_usage_job(ctx, lock_acquired=False):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "disk_usage", lock_acquired):
        return False

    details = []
    write_state(
        {
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "disk_usage",
            "last_message": _("message.checking_disk_usage"),
            "last_details": details,
        }
    )

    try:
        action_logging.progress('filesystem_usage')
        details.extend(ctx.build_disk_usage_summary())
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "disk_usage",
                "last_message": _("message.disk_usage_finished"),
                "last_details": details,
            }
        )
        return True
    except Exception as exc:
        action_logging.capture(exc)
        details.append(action_logging.safe_error(exc))
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "error",
                "last_action": "disk_usage",
                "last_message": action_logging.safe_error(exc),
                "last_details": details,
            }
        )
        return False
    finally:
        release_run_lock(ctx)


def run_docker_build_cache_prune_job(operation_id, ctx, lock_acquired=False):
    owns_lock = False
    try:
        if not enter_run_lock(ctx, "docker_build_cache_prune", lock_acquired):
            return False
        owns_lock = True
        fence = ctx.classify_docker_prune_fence()
        if (
            fence.get("kind") != "valid"
            or fence.get("operation_id") != operation_id
            or fence.get("phase") != "accepted"
        ):
            return False
        if ctx.transition_docker_prune_fence(
            operation_id,
            {"accepted"},
            "dispatching",
            {"context": _("message.docker_prune_dispatching")},
        ) is None:
            return False
        action_logging.progress('docker_prune')
        result = ctx.prune_docker_build_cache()
        reclaimed = result["space_reclaimed"]
        message = (
            _("message.docker_prune_noop")
            if reclaimed == 0
            else _("message.docker_prune_finished", size=disk_usage.format_size(reclaimed))
        )
        cleared = ctx.complete_docker_prune_fence(
            operation_id,
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "success",
                "last_action": "docker_build_cache_prune",
                "last_message": message,
                "last_details": [message],
            },
        )
        if cleared is None:
            raise i18n.error('error.guard_jobs_message_docker_prune_terminal_write_failed')
        return True
    except Exception as exc:
        action_logging.capture(exc)
        try:
            ctx.transition_docker_prune_fence(
                operation_id,
                state_store.DOCKER_PRUNE_ACTIVE_PHASES,
                "resolution_required",
                {"context": _("message.docker_prune_ambiguous"), "error": action_logging.safe_error(exc)[:2000]},
            )
        except Exception:
            pass
        return False
    finally:
        if owns_lock:
            release_run_lock(ctx)


def run_deleted_devices_preview_job(ctx, lock_acquired=False, command_id=None):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "deleted_devices_preview", lock_acquired):
        return False

    details = []
    log_action(ctx, "deleted_devices preview: started")
    write_state(
        {
            **state_store.ALL_PREVIEW_CLEAR_UPDATES,
            **state_store.DELETED_DEVICES_PREVIEW_CLEAR_UPDATES,
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "deleted_devices_preview",
            "last_message": _("message.checking_deleted_devices"),
            "last_details": details,
        }
    )

    try:
        state = ctx.read_state()
        if state.get("deleted_devices_pending_confirmation"):
            raise i18n.error("error.deleted_devices_pending_before_check")
        action_logging.progress('registry_read')
        preview = ctx.build_deleted_devices_preview()
        count = preview["count"]
        entries = deleted_entries_label(preview.get("device_count", 0), preview.get("entity_count", 0))
        log_action(ctx, f"deleted_devices preview: found {count} deleted device(s)")
        message = _("message.deleted_devices_found", count=count, entries=entries)
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_preview",
                "last_message": message,
                "last_details": details,
                "last_deleted_devices_command_id": command_id,
                "last_deleted_devices_preview": preview["summary"],
                "last_deleted_devices_rows": preview["rows"],
                "last_deleted_devices_tree": preview.get("tree"),
                "last_deleted_devices_tree_error": "",
                "last_deleted_devices_enrichment": preview.get("enrichment"),
                "last_deleted_devices_count": count,
                "last_deleted_devices_device_count": preview.get("device_count", 0),
                "last_deleted_devices_entity_count": preview.get("entity_count", 0),
                "last_deleted_devices_fingerprint": preview["fingerprint"],
                "last_deleted_devices_generated_at": utc_now(),
            }
        )
        return True
    except Exception as exc:
        action_logging.capture(exc)
        details.append(action_logging.safe_error(exc))
        log_action(ctx, f"deleted_devices preview: failed: {action_logging.safe_error(exc)}")
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "error",
                "last_action": "deleted_devices_preview",
                "last_message": action_logging.safe_error(exc),
                "last_details": details,
                "last_deleted_devices_preview": "",
                "last_deleted_devices_rows": [],
                "last_deleted_devices_tree": None,
                "last_deleted_devices_tree_error": action_logging.safe_error(exc),
                "last_deleted_devices_enrichment": None,
                "last_deleted_devices_count": 0,
                "last_deleted_devices_device_count": 0,
                "last_deleted_devices_entity_count": 0,
                "last_deleted_devices_fingerprint": None,
                "last_deleted_devices_generated_at": None,
            }
        )
        return False
    finally:
        release_run_lock(ctx)


def retained_device_rows(candidates):
    rows = []
    for item in candidates:
        rows.append(
            {
                "selected": bool(item.get("retained_topics")),
                "identity": item.get("identity") or "",
                "identifiers": item.get("identifiers") or ["mqtt", f"zigbee2mqtt_{item.get('ieee', '')}"],
                "name": item.get("name") or "",
                "manufacturer": item.get("manufacturer") or "",
                "model": item.get("model") or "",
                "retained_topics": item.get("retained_topics") or [],
                "ieee": item.get("ieee") or "",
                "id": item.get("id") or "",
            }
        )
    return rows


def run_retained_devices_preview_job(ctx, lock_acquired=False):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "retained_devices_preview", lock_acquired):
        return False

    details = []
    log_action(ctx, "retained devices preview: started")
    write_state(
        {
            **state_store.ALL_PREVIEW_CLEAR_UPDATES,
            **state_store.RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES,
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "retained_devices_preview",
            "last_message": _("message.checking_retained_devices"),
            "last_details": details,
        }
    )

    try:
        state = ctx.read_state()
        if state.get("deleted_devices_pending_confirmation"):
            raise i18n.error("error.deleted_devices_pending_before_retained")
        action_logging.progress('mqtt_read')
        preview = ctx.build_retained_devices_preview()
        rows = retained_device_rows(preview["candidates"])
        count = len(rows)
        log_action(ctx, f"retained devices preview: found {count} candidate(s)")
        message = _("message.retained_devices_found", count=count, suffix="" if count == 1 else "s")
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "retained_devices_preview",
                "last_message": message,
                "last_details": details,
                "last_retained_devices_preview": preview["summary"],
                "last_retained_devices_rows": rows,
                "last_retained_devices_count": count,
                "last_retained_devices_fingerprint": preview["fingerprint"],
                "last_retained_devices_generated_at": utc_now(),
                "last_retained_devices_device_registry_fingerprint": preview.get("device_registry_fingerprint"),
                "last_retained_devices_scanned_paths": preview.get("scanned_paths") or [],
            }
        )
        return True
    except Exception as exc:
        action_logging.capture(exc)
        details.append(action_logging.safe_error(exc))
        log_action(ctx, f"retained devices preview: failed: {action_logging.safe_error(exc)}")
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "error",
                "last_action": "retained_devices_preview",
                "last_message": action_logging.safe_error(exc),
                "last_details": details,
                **state_store.RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES,
            }
        )
        return False
    finally:
        release_run_lock(ctx)


def _submitted_values(value):
    if value is None:
        return []
    if isinstance(value, (list, tuple, set)):
        return [str(item) for item in value]
    return [str(value)]


def _retained_selection_payload(selected):
    if isinstance(selected, dict):
        return {
            "candidate": _submitted_values(selected.get("candidate")),
            "retained_preview_fingerprint": (_submitted_values(selected.get("retained_preview_fingerprint")) or [""])[0],
            "retained_preview_generated_at": (_submitted_values(selected.get("retained_preview_generated_at")) or [""])[0],
        }
    return {
        "candidate": _submitted_values(selected),
        "retained_preview_fingerprint": "",
        "retained_preview_generated_at": "",
    }


def run_retained_devices_delete_job(selected, ctx, lock_acquired=False):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "retained_devices_delete", lock_acquired):
        return False

    details = []
    log_action(ctx, "retained devices delete: started")
    write_state(
        {
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "retained_devices_delete",
            "last_message": _("message.deleting_retained_devices"),
            "last_details": details,
        }
    )

    try:
        state = ctx.read_state()
        payload = _retained_selection_payload(selected)
        rows = state.get("last_retained_devices_rows") or []
        fingerprint = state.get("last_retained_devices_fingerprint")
        generated_at = state.get("last_retained_devices_generated_at")
        if not rows or not fingerprint or not generated_at:
            raise i18n.error("error.retained_devices_preview_required")
        if (
            payload["retained_preview_fingerprint"] != fingerprint
            or payload["retained_preview_generated_at"] != generated_at
        ):
            raise i18n.error("error.retained_devices_preview_changed")
        selected_identities = set(payload["candidate"])
        if not selected_identities:
            raise i18n.error("error.retained_devices_selection_required")
        topics = []
        selected_count = 0
        for row in rows:
            if str(row.get("identity") or "") not in selected_identities:
                continue
            selected_count += 1
            topics.extend(row.get("retained_topics") or [])
        if selected_count != len(selected_identities):
            raise i18n.error("error.retained_devices_preview_changed")
        if not topics:
            raise i18n.error("error.retained_devices_no_topics")

        cleared = []
        for topic in sorted(set(topics)):
            ctx.clear_retained_discovery_topic(topic)
            cleared.append(topic)
            ctx.add_detail(details, _("detail.cleared_retained_topic", topic=topic))
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "retained_devices_delete",
                "last_message": _("message.deleted_retained_devices", count=selected_count),
                "last_details": details,
                **state_store.RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES,
            }
        )
        log_action(ctx, f"retained devices delete: cleared {len(cleared)} topic(s)")
        return True
    except Exception as exc:
        action_logging.capture(exc)
        details.append(action_logging.safe_error(exc))
        log_action(ctx, f"retained devices delete: failed: {action_logging.safe_error(exc)}")
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "error",
                "last_action": "retained_devices_delete",
                "last_message": action_logging.safe_error(exc),
                "last_details": details,
            }
        )
        return False
    finally:
        release_run_lock(ctx)


def run_deleted_devices_delete_job(ctx, approval=None, lock_acquired=False):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "deleted_devices_delete", lock_acquired):
        return False

    details = []
    options = ctx.load_options()
    backup_slug = None
    core_stopped = False
    backup_operation_started = False
    mutation_started = False
    ctx.deleted_devices_safe_failure = False
    registry_changed = False
    result = None
    rollback = None
    restored_preview = None
    rollback_restore_failed = False
    state = ctx.read_state()
    entries = state_deleted_entries_label(state)
    log_action(ctx, "deleted_devices delete: started")
    refusal = state.get("deleted_devices_backup_refusal")
    write_state(
        {
            "deleted_devices_backup_refusal": None,
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "deleted_devices_delete",
            "last_message": _("message.deleting_deleted_devices", entries=entries),
            "last_details": details,
        }
    )

    try:
        if approval is None:
            approval = {}
        expected_approval_fields = {"backup_ack", "refusal_id", "fingerprint", "generated_at"}
        if not isinstance(approval, dict) or set(approval) not in (set(), expected_approval_fields):
            raise i18n.error("error.deleted_devices_backup_ack_invalid")
        acknowledged = bool(approval) and approval.get("backup_ack") is True
        if approval and not acknowledged:
            raise i18n.error("error.deleted_devices_backup_ack_invalid")
        if state.get("deleted_devices_pending_confirmation"):
            raise i18n.error("error.deleted_devices_pending_before_delete")
        fingerprint = state.get("last_deleted_devices_fingerprint")
        count = int(state.get("last_deleted_devices_count") or 0)
        device_count = int(state.get("last_deleted_devices_device_count") or 0)
        entity_count = int(state.get("last_deleted_devices_entity_count") or 0)
        entries = deleted_entries_label(device_count, entity_count)
        if not fingerprint or count <= 0:
            raise i18n.error("error.deleted_devices_preview_required")
        if ctx.device_registry_fingerprint() != fingerprint:
            raise i18n.error("error.deleted_devices_preview_changed", entries=entries)

        if acknowledged:
            refusal_matches = isinstance(refusal, dict) and all(
                approval.get(key) == refusal.get(key)
                for key in ("refusal_id", "fingerprint", "generated_at")
            )
            if not refusal_matches or (
                refusal.get("fingerprint") != fingerprint
                or refusal.get("generated_at") != state.get("last_deleted_devices_generated_at")
                or refusal.get("policy_identity") != backups.policy_identity(options, ctx.option_bool)
            ):
                raise i18n.error("error.deleted_devices_backup_ack_stale")
            backup_status, backup_slug, _checked_policy = backups.read_only_admission(ctx, options)
            if backup_status in {"missing", "stale"}:
                backup_slug = None
                ctx.add_detail(details, _("detail.deleted_devices_backup_acknowledged_once"))
            elif backup_status == "fresh":
                backup_operation_started = True
                action_logging.progress('backup')
                backup_slug = ctx.ensure_fresh_system_backup(options, details)
            else:
                raise i18n.error("error.deleted_devices_backup_unavailable")
        else:
            backup_operation_started = True
            action_logging.progress('backup')
            backup_slug = ctx.ensure_fresh_system_backup(options, details)
        if ctx.device_registry_fingerprint() != fingerprint:
            raise i18n.error("error.deleted_devices_preview_changed", entries=entries)
        ctx.add_detail(details, _("detail.stopping_core_for_deleted_devices"))
        mutation_started = True
        action_logging.progress('core_stop')
        ctx.core_stop()
        core_stopped = True
        action_logging.progress('backup')
        rollback = ctx.create_deleted_devices_rollback(fingerprint, state.get("last_deleted_devices_enrichment"))
        write_state(
            {
                "deleted_devices_pending_confirmation": True,
                "deleted_devices_rollback_path": rollback["path"],
                "deleted_devices_rollback_format": rollback.get("format"),
                "deleted_devices_rollback_fingerprint": rollback["fingerprint"],
                "deleted_devices_applied_fingerprint": None,
                "deleted_devices_pending_device_count": device_count,
                "deleted_devices_pending_entity_count": entity_count,
                "deleted_devices_pending_tree": state.get("last_deleted_devices_tree"),
                "deleted_devices_pending_tree_error": "",
                "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_RESTORE_REQUIRED,
            }
        )
        ctx.add_detail(details, _("detail.saved_deleted_devices_rollback"))
        action_logging.progress('write_live')
        result = ctx.clear_deleted_devices(fingerprint)
        registry_changed = True
        removed = result["removed"]
        log_action(ctx, f"deleted_devices delete: cleared {removed} {entries}")
        ctx.add_detail(details, _("detail.removed_deleted_devices", count=removed, entries=entries))
        ctx.add_detail(details, _("detail.starting_core"))
        try:
            action_logging.progress('core_start')
            ctx.core_start()
        except Exception as start_error:
            action_logging.capture(start_error)
            action_logging.progress('recovery')
            if rollback:
                ctx.add_detail(details, _("detail.homeassistant_core_failed_reverting_deleted_devices"))
                try:
                    action_logging.progress('recovery')
                    ctx.restore_deleted_devices_rollback(rollback["path"])
                    restored_preview = refresh_deleted_devices_preview_updates(ctx)
                except Exception as recovery_error:
                    action_logging.capture(recovery_error)
                    rollback_restore_failed = True
                    raise
                try:
                    action_logging.progress('core_start')
                    ctx.core_start()
                except Exception as recovery_error:
                    action_logging.capture(recovery_error)
                    # The snapshot is still needed until a later Revert can
                    # complete a fully quiesced recovery.
                    rollback_restore_failed = True
                    raise
                core_stopped = False
                if rollback.get("format") == "manifest_v1":
                    ctx.set_deleted_devices_rollback_phase(rollback["path"], "reverted")
                action_logging.progress('finalize_controls')
                ctx.discard_deleted_devices_rollback(rollback["path"])
                details.append(_("detail.reverted_deleted_devices_after_core_failure"))
                registry_changed = False
                raise
        core_stopped = False
        log_action(ctx, "deleted_devices delete: Core restarted, waiting for confirmation")

        if rollback.get("format") == "manifest_v1":
            ctx.set_deleted_devices_rollback_phase(rollback["path"], "pending_confirmation")
        pending_tree = None
        pending_tree_error = ""
        try:
            pending_tree = ctx.deleted_devices_pending_tree(rollback["path"])
        except Exception as tree_exc:
            action_logging.capture(tree_exc,fatal=False)
            pending_tree_error = action_logging.safe_error(tree_exc,fatal=False)

        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_delete",
                "last_message": _(
                    "message.deleted_deleted_devices",
                    count=removed,
                    entries=entries,
                ),
                "last_details": details,
                "last_backup_slug": backup_slug,
                "last_deleted_devices_preview": _("text.no_deleted_devices"),
                "last_deleted_devices_rows": [],
                "last_deleted_devices_tree": None,
                "last_deleted_devices_tree_error": "",
                "last_deleted_devices_enrichment": None,
                "last_deleted_devices_count": 0,
                "last_deleted_devices_device_count": 0,
                "last_deleted_devices_entity_count": 0,
                "last_deleted_devices_fingerprint": result["fingerprint"],
                "last_deleted_devices_generated_at": utc_now(),
                "deleted_devices_pending_confirmation": True,
                "deleted_devices_rollback_path": rollback["path"] if rollback else None,
                "deleted_devices_rollback_format": rollback.get("format") if rollback else None,
                "deleted_devices_rollback_fingerprint": rollback["fingerprint"] if rollback else None,
                "deleted_devices_applied_fingerprint": result["fingerprint"],
                "deleted_devices_pending_device_count": result.get("removed_devices", device_count),
                "deleted_devices_pending_entity_count": result.get("removed_entities", entity_count),
                "deleted_devices_pending_tree": pending_tree,
                "deleted_devices_pending_tree_error": pending_tree_error,
                "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_NONE,
            }
        )
        return True
    except Exception as exc:
        action_logging.capture(exc)
        ctx.deleted_devices_safe_failure = not mutation_started and (
            not backup_operation_started or not ctx.option_bool(options, "create_ha_backup", True)
        )
        backup_refusal = (
            {
                "refusal_id": secrets.token_urlsafe(24),
                "fingerprint": fingerprint,
                "generated_at": state.get("last_deleted_devices_generated_at"),
                "policy_identity": backups.policy_identity(options, ctx.option_bool),
                "message": action_logging.safe_error(exc),
            }
            if isinstance(exc, backups.FreshBackupRequired) and not approval and not core_stopped
            else None
        )
        rollback_restore_failed = rollback_restore_failed or bool(getattr(exc, "manual_recovery", False))
        details.append(action_logging.safe_error(exc))
        log_action(ctx, f"deleted_devices delete: failed: {action_logging.safe_error(exc)}")
        if core_stopped:
            try:
                action_logging.progress('core_start')
                ctx.core_start()
                details.append(_("detail.started_core_after_deletion_failure"))
            except Exception as start_exc:
                action_logging.capture(start_exc)
                details.append(_("detail.failed_start_core_after_deletion_failure", error=action_logging.safe_error(start_exc)))
        if rollback and not registry_changed and not restored_preview and not rollback_restore_failed:
            try:
                action_logging.progress('finalize_controls')
                ctx.discard_deleted_devices_rollback(rollback["path"])
            except Exception as rollback_exc:
                action_logging.capture(rollback_exc)
                details.append(_("detail.failed_discard_deleted_devices_rollback", error=action_logging.safe_error(rollback_exc)))
        write_state(
            {
                "deleted_devices_backup_refusal": backup_refusal,
                "last_run_at": utc_now(),
                "last_status": "warning" if backup_refusal else "error",
                "last_action": "deleted_devices_delete",
                "last_message": (
                    _("message.deleted_devices_cleanup_manual_recovery")
                    if rollback_restore_failed
                    else action_logging.safe_error(exc)
                ),
                "last_details": details,
                "last_backup_slug": backup_slug,
                **(restored_preview or {}),
                **(
                    {
                        **(
                            {}
                            if restored_preview
                            else {
                                "last_deleted_devices_preview": _("text.no_deleted_devices"),
                                "last_deleted_devices_rows": [],
                                "last_deleted_devices_tree": None,
                                "last_deleted_devices_tree_error": "",
                                "last_deleted_devices_enrichment": None,
                                "last_deleted_devices_count": 0,
                                "last_deleted_devices_device_count": 0,
                                "last_deleted_devices_entity_count": 0,
                                "last_deleted_devices_fingerprint": result.get("fingerprint") if result else None,
                                "last_deleted_devices_generated_at": utc_now(),
                            }
                        ),
                        "deleted_devices_pending_confirmation": True,
                        "deleted_devices_rollback_path": rollback["path"],
                        "deleted_devices_rollback_format": rollback.get("format"),
                        "deleted_devices_rollback_fingerprint": rollback["fingerprint"],
                        "deleted_devices_applied_fingerprint": result.get("fingerprint") if result else None,
                        "deleted_devices_pending_device_count": result.get("removed_devices", device_count) if result else device_count,
                        "deleted_devices_pending_entity_count": result.get("removed_entities", entity_count) if result else entity_count,
                        "deleted_devices_pending_tree": state.get("last_deleted_devices_tree"),
                        "deleted_devices_pending_tree_error": "",
                        "deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_MANUAL,
                    }
                    if rollback_restore_failed
                    else {}
                ),
                **(
                    {
                        "last_deleted_devices_preview": _("text.no_deleted_devices"),
                        "last_deleted_devices_rows": [],
                        "last_deleted_devices_tree": None,
                        "last_deleted_devices_tree_error": "",
                        "last_deleted_devices_enrichment": None,
                        "last_deleted_devices_count": 0,
                        "last_deleted_devices_device_count": 0,
                        "last_deleted_devices_entity_count": 0,
                        "last_deleted_devices_fingerprint": result.get("fingerprint") if result else None,
                        "last_deleted_devices_generated_at": utc_now(),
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
                    if registry_changed and not restored_preview and not rollback_restore_failed
                    else {}
                ),
                **(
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
                    if (restored_preview and not rollback_restore_failed)
                    or (rollback and not registry_changed and not rollback_restore_failed)
                    else {}
                ),
            }
        )
        return False
    finally:
        release_run_lock(ctx)


def run_deleted_devices_confirm_job(ctx, lock_acquired=False):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "deleted_devices_confirm", lock_acquired):
        return False

    details = []
    state = ctx.read_state()
    entries = state_deleted_entries_label(state, pending=True)
    log_action(ctx, "deleted_devices confirm: started")
    write_state(
        {
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "deleted_devices_confirm",
            "last_message": _("message.confirming_deleted_devices_cleanup", entries=entries),
            "last_details": details,
        }
    )
    try:
        if not state.get("deleted_devices_pending_confirmation"):
            raise i18n.error("error.deleted_devices_cleanup_not_pending")
        rollback_path = state.get("deleted_devices_rollback_path")
        if not rollback_path:
            raise i18n.error("error.deleted_devices_rollback_missing", entries=entries)
        applied_fingerprint = state.get("deleted_devices_applied_fingerprint")
        cleanup_status = ctx.deleted_devices_cleanup_status(rollback_path)
        if cleanup_status["returned"] > 0:
            raise i18n.error("error.deleted_devices_removed_returned", entries=entries)
        if applied_fingerprint and cleanup_status["fingerprint"] != applied_fingerprint:
            if cleanup_status["added"] > 0:
                details.append(
                    _(
                        "detail.device_registry_new_deleted_devices",
                        count=cleanup_status["added"],
                        entries=entries,
                    )
                )
                log_action(ctx, "deleted_devices confirm: new deleted_devices are present and preserved")
            else:
                details.append(_("detail.device_registry_changed_after_deletion", entries=entries))
                log_action(ctx, "deleted_devices confirm: registry fingerprint changed, removed deleted_devices did not return")
        if (
            registry_cleanup.rollback_manifest_is_v1(rollback_path)
            and not cleanup_status.get("terminal_phase")
        ):
            # This must succeed before state cleanup or artifact removal. A
            # failed durable terminal write leaves the pending source intact.
            ctx.set_deleted_devices_rollback_phase(rollback_path, "confirmed")
        action_logging.progress('finalize_controls')
        ctx.discard_deleted_devices_rollback(rollback_path)
        log_action(ctx, "deleted_devices confirm: confirmed and discarded rollback")
        details.append(_("detail.save_deleted_registry_cleanup"))
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_confirm",
                "last_message": _("message.confirmed_deleted_devices_cleanup", entries=entries),
                "last_details": details,
                **state_store.DELETED_DEVICES_PREVIEW_CLEAR_UPDATES,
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
        return True
    except Exception as exc:
        action_logging.capture(exc)
        message = action_logging.safe_error(exc)
        details.append(message)
        log_action(ctx, f"deleted_devices confirm: failed: {action_logging.safe_error(exc)}")
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "error",
                "last_action": "deleted_devices_confirm",
                "last_message": message,
                "last_details": details,
            }
        )
        return False
    finally:
        release_run_lock(ctx)


def run_deleted_devices_revert_job(ctx, lock_acquired=False):
    write_state = ctx.write_state
    utc_now = ctx.utc_now

    if not enter_run_lock(ctx, "deleted_devices_revert", lock_acquired):
        return False

    details = []
    state = ctx.read_state()
    entries = state_deleted_entries_label(state, pending=True)
    options = ctx.load_options()
    backup_slug = None
    core_stopped = False
    restore_applied = False
    recovery_armed = False
    core_start_failed_after_restore = False
    result = None
    log_action(ctx, "deleted_devices revert: started")
    write_state(
        {
            "last_run_at": utc_now(),
            "last_status": "running",
            "last_action": "deleted_devices_revert",
            "last_message": _("message.reverting_deleted_devices_cleanup", entries=entries),
            "last_details": details,
        }
    )

    try:
        if not state.get("deleted_devices_pending_confirmation"):
            raise i18n.error("error.deleted_devices_cleanup_not_pending")
        rollback_path = state.get("deleted_devices_rollback_path")
        if not rollback_path:
            raise i18n.error("error.deleted_devices_rollback_missing", entries=entries)

        # A prior Revert can have restored the registries and published its
        # terminal phase before artifact cleanup failed. Retrying it only
        # needs to finish that cleanup; it must not restore a second time.
        terminal_phase = None
        if registry_cleanup.rollback_manifest_is_v1(rollback_path):
            terminal_phase = registry_cleanup.load_rollback_manifest_metadata(rollback_path).get("phase")
            if terminal_phase not in registry_cleanup.ROLLBACK_TERMINAL_PHASES:
                terminal_phase = None
        else:
            cleanup_status = ctx.deleted_devices_cleanup_status(rollback_path)
            terminal_phase = cleanup_status.get("terminal_phase")
        if terminal_phase:
            if terminal_phase != registry_cleanup.ROLLBACK_PHASE_REVERTED:
                raise i18n.error("error.deleted_devices_already_confirmed", entries=entries)
            action_logging.progress('finalize_controls')
            ctx.discard_deleted_devices_rollback(rollback_path)
            preview_updates = refresh_deleted_devices_preview_updates(ctx)
            write_state(
                {
                    "last_run_at": utc_now(),
                    "last_status": "success",
                    "last_action": "deleted_devices_revert",
                    "last_message": _("message.reverted_deleted_devices_cleanup", entries=entries),
                    "last_details": details,
                    **preview_updates,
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
            return True

        action_logging.progress('backup')
        backup_slug = ctx.ensure_fresh_system_backup(options, details)
        # A process loss after this point must be recovered as a quiesced
        # rollback, even if Core has already restarted by the next App start.
        write_state({"deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_RESTORE_REQUIRED})
        if registry_cleanup.rollback_manifest_is_v1(rollback_path):
            ctx.set_deleted_devices_rollback_phase(rollback_path, "restore_required")
        recovery_armed = True
        ctx.add_detail(details, _("detail.stopping_core_for_deleted_devices_restore"))
        action_logging.progress('core_stop')
        ctx.core_stop()
        core_stopped = True
        action_logging.progress('recovery')
        result = ctx.restore_deleted_devices_rollback(rollback_path)
        restore_applied = True
        ctx.add_detail(details, _("detail.restored_deleted_devices", count=result.get("restored", 0), entries=entries))
        if result.get("preserved", 0) > 0:
            ctx.add_detail(details, _("detail.preserved_current_deleted_devices", count=result.get("preserved", 0), entries=entries))
        ctx.add_detail(details, _("detail.preserved_other_registry_changes"))
        ctx.add_detail(details, _("detail.starting_core"))
        try:
            action_logging.progress('core_start')
            ctx.core_start()
        except Exception as start_error:
            action_logging.capture(start_error)
            core_start_failed_after_restore = True
            raise
        core_stopped = False
        preview_updates = refresh_deleted_devices_preview_updates(ctx)
        if registry_cleanup.rollback_manifest_is_v1(rollback_path):
            ctx.set_deleted_devices_rollback_phase(rollback_path, "reverted")
        action_logging.progress('finalize_controls')
        ctx.discard_deleted_devices_rollback(rollback_path)
        log_action(ctx, "deleted_devices revert: restored deleted_devices and restarted Core")

        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "success",
                "last_action": "deleted_devices_revert",
                "last_message": _("message.reverted_deleted_devices_cleanup", entries=entries),
                "last_details": details,
                "last_backup_slug": backup_slug,
                **preview_updates,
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
        return True
    except Exception as exc:
        action_logging.capture(exc)
        details.append(action_logging.safe_error(exc))
        log_action(ctx, f"deleted_devices revert: failed: {action_logging.safe_error(exc)}")
        if core_stopped:
            try:
                action_logging.progress('core_start')
                ctx.core_start()
                details.append(_("detail.started_core_after_revert_failure"))
            except Exception as start_exc:
                action_logging.capture(start_exc)
                details.append(_("detail.failed_start_core_after_revert_failure", error=action_logging.safe_error(start_exc)))
        write_state(
            {
                "last_run_at": utc_now(),
                "last_status": "error",
                "last_action": "deleted_devices_revert",
                "last_message": action_logging.safe_error(exc),
                "last_details": details,
                "last_backup_slug": backup_slug,
                **(
                    {
                        **(
                            refresh_deleted_devices_preview_updates(ctx)
                            if result
                            else {}
                        ),
                        **(
                            {
                                "deleted_devices_pending_confirmation": False,
                                "deleted_devices_applied_fingerprint": None,
                                "deleted_devices_pending_device_count": 0,
                                "deleted_devices_pending_entity_count": 0,
                                "deleted_devices_pending_tree": None,
                                "deleted_devices_pending_tree_error": "",
                            }
                            if core_start_failed_after_restore
                            else {}
                        ),
                    }
                    if restore_applied
                    else {}
                ),
                **(
                    {"deleted_devices_recovery_phase": state_store.DELETED_DEVICES_RECOVERY_MANUAL}
                    if recovery_armed
                    else {}
                ),
            }
        )
        return False
    finally:
        release_run_lock(ctx)
