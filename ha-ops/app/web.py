from native_git import GitFailure

import action_logging
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse
import base64
import copy
import hashlib
import json
import re
import select
import socket
import struct
import threading
import time
import uuid

import i18n
import jobs as job_logic
import registry_cleanup
import registry_diff
import state as state_store


def _(key, **values):
    return action_logging.translated(key,i18n.t(key, **values))


def deleted_entries_label(device_count, entity_count):
    if device_count and entity_count:
        return _("label.deleted_devices_and_entities")
    if device_count:
        return _("label.deleted_devices")
    if entity_count:
        return _("label.deleted_entities")
    return _("label.deleted_devices")


def deleted_entries_label_from_state(state, pending=False):
    prefix = "deleted_devices_pending" if pending else "last_deleted_devices"
    return deleted_entries_label(
        int(state.get(f"{prefix}_device_count") or 0),
        int(state.get(f"{prefix}_entity_count") or 0),
    )


STATUS_LABEL_KEYS = {
    "busy": "status.busy",
    "conflicts": "status.conflicts",
    "error": "status.error",
    "idle": "status.idle",
    "interrupted": "status.interrupted",
    "pending": "status.pending",
    "pending decision": "status.pending_decision",
    "running": "status.running",
    "success": "status.done",
    "warning": "status.warning",
}


def job_is_running(ctx, state=None):
    state = state if state is not None else ctx.read_state()
    run_lock = getattr(ctx, "run_lock", None)
    if run_lock is None:
        return state.get("last_status") == "running"
    if not run_lock.acquire(blocking=False):
        return True
    run_lock.release()
    return False


def command_in_flight(state):
    return any(record.get("status") in {"accepted", "running", "failed_unknown"}
               for record in (state.get("command_records") or {}).values()
               if isinstance(record, dict))


def repair_stale_running_state(ctx, state):
    if state.get("last_status") != "running":
        return state
    run_lock = getattr(ctx, "run_lock", None)
    if run_lock is None or not run_lock.acquire(blocking=False):
        return state
    try:
        current = ctx.read_state()
        if current.get("last_status") != "running":
            return current
        return ctx.write_state(
            {
                "last_run_at": ctx.utc_now(),
                "last_status": "interrupted",
                "last_message": _("message.previous_action_interrupted"),
            }
        )
    finally:
        run_lock.release()


def recovery_action_allowed(ctx, action):
    state = ctx.read_state()
    return action_allowed_in_state(state, action)


def action_allowed_in_state(state, action):
    return job_logic.recovery_action_allowed(state, action) and state_store.cleanup_action_allowed(state, action)


def reconcile_docker_prune_orphan(ctx, lock_acquired=False):
    run_lock = getattr(ctx, "run_lock", None)
    acquired_here = False
    if run_lock is not None and not lock_acquired:
        if not run_lock.acquire(blocking=False):
            return ctx.read_state(), False
        acquired_here = True
    try:
        current = ctx.read_state()
        classify = getattr(ctx, "classify_docker_prune_fence", None)
        fence = (
            classify(current)
            if classify is not None
            else state_store.classify_docker_prune_fence(current.get(state_store.DOCKER_PRUNE_FENCE_KEY))
        )
        if fence.get("kind") == "valid" and fence.get("phase") in state_store.DOCKER_PRUNE_ACTIVE_PHASES:
            transition = getattr(ctx, "transition_docker_prune_fence", None)
            updated = transition(
                    fence["operation_id"],
                    state_store.DOCKER_PRUNE_ACTIVE_PHASES,
                    "resolution_required",
                    {"context": _("message.docker_prune_orphaned")},
                ) if transition is not None else None
            if updated is not None:
                current = updated
        return current, True
    finally:
        if acquired_here:
            run_lock.release()


def reserve_action_slot(ctx, action="mutation"):
    if not recovery_action_allowed(ctx, action):
        return False, None, False
    run_lock = getattr(ctx, "run_lock", None)
    if run_lock is None:
        state = ctx.read_state()
        return not state.get("last_status") == "running" and action_allowed_in_state(state, action), state, False

    if not run_lock.acquire(blocking=False):
        return False, None, False
    try:
        state, reconciled = reconcile_docker_prune_orphan(ctx, lock_acquired=True)
        if not action_allowed_in_state(state, action):
            run_lock.release()
            return False, state, False
        return True, state, True
    except Exception:
        run_lock.release()
        raise


def release_action_slot(ctx, lock_acquired):
    if lock_acquired:
        ctx.run_lock.release()


def reserve_mutation_slot(ctx, action="mutation"):
    if job_is_running(ctx):
        return False, None, False
    return reserve_action_slot(ctx, action)


def action_label(action):
    return {
        "apply": _("action.apply"),
        "preview": _("action.preview_apply"),
        "save": _("action.save"),
        "save_preview": _("action.preview_save"),
        "deleted_devices_preview": _("action.check_deleted_devices"),
        "deleted_devices_delete": _("action.remove_deleted_entries"),
        "deleted_devices_confirm": _("action.confirm_changes"),
        "deleted_devices_revert": _("action.revert_changes"),
        "disk_usage": _("action.check_disk_usage"),
        "rollback": _("action.rollback"),
    }.get(action or "", action or _("label.none"))


def log_text_for_state(ctx, state, last_status, pending_deleted_devices, rollback_path):
    message = str(state.get("last_message") or "")
    details = [str(item) for item in (state.get("last_details") or []) if str(item)]

    if pending_deleted_devices and rollback_path:
        entries = deleted_entries_label(
            int(state.get("deleted_devices_pending_device_count") or 0),
            int(state.get("deleted_devices_pending_entity_count") or 0),
        )
        lines = [
            _("message.deleted_devices_waiting", entries=entries),
            "",
            f"{_('label.previous_action')}: {action_label(state.get('last_action'))}",
        ]
        if message:
            lines.append(f"{_('label.last_result')}: {message}")
        lines.extend(["", _("text.current_state")])
        try:
            cleanup = ctx.deleted_devices_cleanup_status(rollback_path)
            removed_entries = deleted_entries_label(cleanup.get("removed_devices", 0), cleanup.get("removed_entities", 0))
            current_entries = deleted_entries_label(cleanup.get("current_devices", 0), cleanup.get("current_entities", 0))
            added_entries = deleted_entries_label(cleanup.get("added_devices", 0), cleanup.get("added_entities", 0))
            lines.extend(
                [
                    _("text.cleanup_removed", count=cleanup["removed"], entries=removed_entries),
                    _("text.cleanup_current", count=cleanup["current"], entries=current_entries),
                    _("text.cleanup_added", count=cleanup["added"], entries=added_entries),
                    _("text.cleanup_returned", count=cleanup["returned"]),
                ]
            )
            entries = removed_entries
        except Exception as exc:
            action_logging.capture(exc,fatal=False)
            lines.append(_("text.rollback_status_unavailable", error=action_logging.safe_error(exc)))
        lines.extend(
            [
                _("text.rollback_available"),
                "",
                _("notice.deleted_devices_confirm_effect", entries=entries),
                _("notice.deleted_devices_revert_effect", entries=entries),
            ]
        )
        if details:
            lines.extend(["", _("label.previous_details"), *details])
        return "\n".join(lines)

    if details:
        return "\n".join(details)
    if message:
        return message
    return _("state.running") if last_status == "running" else _("message.no_log_entries")


def render_page(ctx):
    """Serve the same inert client shell for every ingress request."""
    return (Path(__file__).parent / "static" / "index.html").read_text(encoding="utf-8")


def start_background(target, *args, lock_acquired=False):
    kwargs = {"lock_acquired": True} if lock_acquired else {}
    thread = threading.Thread(target=action_logging.copied_worker(target), args=args, kwargs=kwargs, daemon=True)
    active=action_logging.CURRENT.get()
    if active:active.queued=True;active.emit('queued');active.queue_emitted=True
    try:thread.start()
    except BaseException:
        if active:active.queued=False
        raise
    return thread


def job_action(target):
    name = getattr(target, "__name__", "")
    return name.removeprefix("run_").removesuffix("_job") or "mutation"


PREVIEW_CONSUMING_ACTIONS = {"save", "apply"}
RETIRED_GIT_COMMANDS = state_store.RETIRED_GIT_COMMANDS
RETIRED_GIT_MESSAGE = state_store.RETIRED_GIT_MESSAGE

WS_MUTATING_COMMANDS = {
    "native_prepare", "native_confirm_selection", "native_preview", "native_review_save", "native_save", "native_inspect_save", "native_history", "native_history_diff", "native_review_restore", "native_review_apply", "native_apply", "native_inspect_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core",
    "disk_usage",
    "deleted_devices_preview",
    "retained_devices_preview",
    "retained_devices_delete",
    "select_retained_device",
    "deleted_devices_delete",
    "deleted_devices_confirm",
    "deleted_devices_revert",
}


class StalePreviewDecision(RuntimeError):
    pass


class _PreviewDiagnostics:
    """Four bounded milestones, using only fixed labels and numeric counts."""
    def __init__(self, ctx, command_id, generation, payload):
        self.ctx, self.command_id, self.generation = ctx, command_id, generation
        direction = payload.get('direction', 'save')
        self.direction = direction if direction in ('save', 'apply') else 'invalid'
        self.started = time.monotonic()
        self.stage = 'start'
        self.lines = []
        self.seen = set()

    def emit(self, stage, outcome='', status='running', ui_outcome=None):
        semantic={'start':'request_validation','validate_source_scope':'source_validation','compare_files':'read_data','response':'response','complete':'response'}.get(stage)
        if semantic:action_logging.progress(semantic)
        try:
            if stage not in {'start', 'validate_source_scope', 'compare_files', 'complete', 'error'} or stage in self.seen:
                return
            self.seen.add(stage)
            self.stage = stage if stage not in {'complete', 'error'} else self.stage
            elapsed = min(max(time.monotonic() - self.started, 0), 999999)
            line = (f'Native Preview id={self.command_id} direction={self.direction} '
                    f'stage={stage}{outcome} elapsed={elapsed:.2f}s')
            label = {'save': 'HA to Git', 'apply': 'Git to HA', 'invalid': 'unknown direction'}[self.direction]
            ui_line = ({'start': f'Preview {label} started. ID: {self.command_id}',
                        'validate_source_scope': 'Validating source and scope.',
                        'compare_files': 'Comparing files.'}.get(stage)
                       or f'{ui_outcome} ({elapsed:.2f}s).')
            self.lines.append(ui_line)
            try:
                self.ctx.log(line)
            except Exception:
                pass
            # A late diagnostic cannot replace a newer operation's UI Log.
            current = self.ctx.read_state()
            record = (current.get('command_records') or {}).get(self.command_id) or {}
            if current.get('operation_generation') == self.generation and record.get('command') == 'native_preview':
                self.ctx.write_state(dict(last_action='native_preview', last_status=status,
                    last_message=ui_line, last_details=list(self.lines)))
        except Exception:
            pass  # Diagnostics never change authority, response or settlement.

    def complete(self, result):
        try:
            changes = len(result.get('patches', [])) if result.get('intent') else sum(
                bool(row.get('changed', row.get('patch'))) or bool(
                    row.get('metadata', {}).get('before') and row.get('metadata', {}).get('after')
                    and row['metadata']['before'] != row['metadata']['after'])
                for row in result.get('patches', []))
            counts = {key: min(len(result.get(key, [])), 999999) for key in ('blocked', 'issues')}
            counts['patches'] = min(changes, 999999)
            warnings = counts['blocked'] + counts['issues']
            outcome = (f" changes={counts['patches']} warnings={warnings}"
                       f" blocked={counts['blocked']} issues={counts['issues']}"
                       f" no_changes={'yes' if not counts['patches'] else 'no'}")
            ui_outcome = ('Preview complete: ' + (f"{counts['patches']} change" + ('s' if counts['patches'] != 1 else '')
                          if counts['patches'] else 'no changes'))
            warnings_shown = ([f"{counts['blocked']} blocked"] if counts['blocked'] else [])
            if counts['issues']:
                warnings_shown.append(f"{counts['issues']} issue" + ('s' if counts['issues'] != 1 else ''))
            if warnings_shown:
                ui_outcome += '; ' + ', '.join(warnings_shown)
        except Exception:
            warnings, outcome, ui_outcome = 0, ' counts=unavailable', 'Preview complete; counts unavailable'
        action_logging.progress('response')
        self.emit('complete', outcome, 'warning' if warnings else 'success', ui_outcome)

    def fail(self, error):
        # Exception messages may contain paths, credentials or command stderr.
        from native_git import GitFailure
        category = ('timeout' if isinstance(error, TimeoutError) else
                    'permission' if isinstance(error, PermissionError) else
                    'invalid_request' if isinstance(error, ValueError) else
                    'io_error' if isinstance(error, OSError) else
                    'preview_refused' if isinstance(error, GitFailure) else 'internal_error')
        if self.stage == 'response':
            category = 'response_limit'
        stage_label = {'start': 'starting', 'validate_source_scope': 'validating source and scope',
                       'compare_files': 'comparing files', 'response': 'checking response size'}[self.stage]
        self.emit('error', f' category={category} last_stage={self.stage}', 'error',
                  f"Preview failed: {category.replace('_', ' ')} while {stage_label}")


class _EncryptionDiagnostics:
    """Best-effort fixed encryption milestones in the existing command Log."""
    LABELS = {'start':'Apply Encryption started.', 'validate':'Validating source and encryption policy.',
              'snapshot':'Preparing the reviewed file snapshots.', 'ready':'Encryption review ready; publication requires confirmation.',
              'staging':'Preparing reviewed Git objects.', 'committed':'Reviewed Git child prepared.',
              'pushing':'Checking the publication boundary.', 'issued':'Encryption publication started.',
              'published':'Encryption changes published to Git.', 'refused':'Encryption preparation refused. No changes were published.',
              'unknown':'Publication outcome is unknown. Use [Inspect Save publication]; do not retry publication.'}
    def __init__(self, ctx, command_id, generation, command, purpose='encryption'):
        self.ctx,self.command_id,self.generation,self.command=ctx,command_id,generation,command
        self.purpose=purpose
        if purpose=='selection':self.LABELS={**self.LABELS,'start':'Apply Selection Changes started.','validate':'Validating source, tracking, and encryption choices.','ready':'Selection review ready; applying requires confirmation.','issued':'Selection publication started.','published':'Selection changes applied to Git.','accepted':'Selection changes accepted; Git content is unchanged.','refused':'Selection preparation refused. No changes were published.'}
        self.started=time.monotonic();self.seen=set();self.lines=[];self.stage='request_validation';self.path='';self.issued=False;self.local_effect=False;self.failure=None;self.captured_stage=None;self.published=False;self.operation_id=command_id;self.cause=None

    def set_stage(self,stage,path=None):
        from selection_diagnostics import STAGES,ALIASES,safe_path
        candidate='reconcile_publication' if stage=='publication_confirmed' else ALIASES.get(stage,stage)
        if stage=='publication_confirmed':self.published=True
        if candidate in STAGES and self.captured_stage is None:self.stage=candidate;self.path=safe_path(path)
        if stage=='issued':self.issued=True
        if stage in ('staging_objects','child_commit'):self.local_effect=True

    def capture(self,error):
        if self.captured_stage is None:
            from selection_diagnostics import project
            self.captured_stage=self.stage
            self.cause=project(error,self.stage,self.path)

    def enrich(self,feedback):
        """Best-effort same-owner result enrichment, never command settlement."""
        try:
            with self.ctx.operation_store._condition:
                current=self.ctx.read_state();records=dict(current.get('command_records') or {});record=records.get(self.command_id) or {}
                if current.get('operation_generation')!=self.generation or record.get('generation')!=self.generation or record.get('command')!=self.command:return
                if any(other.get('accepted_at','')>record.get('accepted_at','') for other in records.values() if isinstance(other,dict)):return
                result=dict(record.get('result') or {});result.update(message=feedback['message'],encryption_feedback=feedback,diagnostic_schema=1)
                records[self.command_id]={**record,'result':result};self.ctx.write_state({'command_records':records})
        except Exception:pass

    def emit(self, stage, detail=''):
        try:
            if stage not in self.LABELS or stage in self.seen:return
            current=self.ctx.read_state();records=current.get('command_records') or {};record=records.get(self.command_id) or {}
            if (current.get('operation_generation')!=self.generation or record.get('generation')!=self.generation
                    or record.get('command')!=self.command or not record.get('accepted_at')
                    or any(other.get('accepted_at','')>record['accepted_at'] for other in records.values() if isinstance(other,dict))):return
            operation=current.get('active_operation') or {}
            if operation and operation.get('command_id')!=self.command_id and self.command!='native_inspect_save':return
            self.seen.add(stage)
            line=self.failure['message'] if self.failure and stage in ('refused','unknown') else self.LABELS[stage]+detail
            self.lines.append(line)
            elapsed=min(max(time.monotonic()-self.started,0),999999)
            try:self.ctx.log(line if self.failure and stage in ('refused','unknown') else f'Apply {"Selection Changes" if self.purpose=="selection" else "Encryption"} id={self.command_id} command={self.command} stage={stage} elapsed={elapsed:.2f}s'+detail)
            except Exception:pass
            # Recheck under the existing state lock after a possibly blocking log sink.
            with self.ctx.operation_store._condition:
                latest=self.ctx.read_state();latest_records=latest.get('command_records') or {}
                if latest.get('operation_generation')!=self.generation or any(other.get('accepted_at','')>record['accepted_at'] for other in latest_records.values() if isinstance(other,dict)):return
                self.ctx.write_state(dict(last_action=self.command,last_status='warning' if stage in {'refused','unknown'} else 'success' if stage in {'ready','published','accepted'} else 'running',last_message=line,last_details=list(self.lines)))
        except Exception:pass

    def complete(self,result):
        try:
            stage='ready' if self.command=='native_review_save' else 'published' if result.get('published') is True else 'accepted' if self.purpose=='selection' and result.get('selection_applied') is True else 'unknown' if (self.ctx.read_state().get('active_operation') or {}).get('evidence') else 'refused'
        except Exception:stage='unknown'
        self.emit(stage)
        return dict(phase='published' if stage in {'published','accepted'} else 'reviewed' if stage=='ready' else 'unknown' if stage=='unknown' else 'pre_effect',message=self.LABELS[stage],command_id=self.command_id,generation=self.generation)

    def fail(self,error):
        from selection_diagnostics import project
        from native_git import PublicationLeaseRejected
        try:current=self.ctx.read_state()
        except Exception:current={}
        record=(current.get('command_records') or {}).get(self.command_id) or {}
        operation=current.get('active_operation') or {};evidence=operation.get('evidence') or {}
        owned=operation.get('command')=='native_save' and (operation.get('command_id')==self.operation_id)
        if not owned:evidence={}
        result=record.get('result') or {}
        feedback=dict(self.cause) if self.cause is not None else project(error,self.stage,self.path)
        feedback['schema']=1
        if self.published or result.get('published') is True or evidence.get('publication_observed') is True:
            phase='published_recovery_required';truth='Publication is confirmed; local finalization or recovery is required.'
        elif result.get('published') is False and result.get('safe_terminal') is True:
            phase='rolled_back';truth='No changes were published; the owned local preparation was restored.'
        elif type(error) is PublicationLeaseRejected or evidence.get('phase')=='rejected_local':
            phase='not_published';truth='Git proved the remote update was not sent; preserve any remaining local recovery fence.'
        elif self.issued or evidence.get('publication_issued') is True or self.command=='native_inspect_save' and evidence.get('phase')=='pushing':
            phase='unknown';truth='Publication may have been issued; its outcome is not confirmed.'
        elif self.local_effect or evidence:
            phase='local_effect';truth='Local Git preparation may have changed; no remote publication was issued by this attempt.'
        else:
            phase='pre_effect';truth='No changes were published.'
        if phase in ('published_recovery_required','unknown','local_effect'):
            feedback['action']='Use [Inspect Save publication]; do not retry publication or clear the recovery fence.'
        feedback.update(phase=phase,command_id=self.command_id,generation=self.generation)
        if owned:feedback['operation_id']=operation['command_id']
        from selection_diagnostics import format_feedback
        active_action=action_logging.CURRENT.get()
        if active_action is not None:action_logging.bound_feedback_path(feedback,active_action.inputs)
        format_feedback(feedback)
        action_logging.capture(error,feedback)
        self.failure=feedback
        self.emit('refused' if phase in ('pre_effect','rolled_back','not_published') else 'unknown')
        return feedback


def body_first(body, key, default=""):
    value = (body or {}).get(key, default)
    if isinstance(value, list):
        return value[0] if value else default
    return value


def retained_preview_identity_matches_state(state, body):
    if not state.get("last_retained_devices_fingerprint") or not state.get("last_retained_devices_generated_at"):
        return False
    return (
        body_first(body, "retained_preview_fingerprint") == state.get("last_retained_devices_fingerprint")
        and body_first(body, "retained_preview_generated_at") == state.get("last_retained_devices_generated_at")
    )


def assert_command_readiness(ctx, action, expected_generation=None):
    if action not in PREVIEW_CONSUMING_ACTIONS:
        return expected_generation
    guard = getattr(ctx, "assert_repaired_for_current_preview_read", None)
    if guard is None:
        return expected_generation
    generation = guard(action)
    if expected_generation is not None and int(generation) != int(expected_generation):
        raise i18n.error('error.guard_state_startup_readiness')
    return generation


def start_reserved_background(ctx, target, *args, state_updates=None, lock_acquired=False, command_id=None):
    action = job_action(target)
    try:
        expected_generation = assert_command_readiness(ctx, action)
    except RuntimeError:
        if lock_acquired:
            ctx.run_lock.release()
        return False
    if not recovery_action_allowed(ctx, action):
        if lock_acquired:
            ctx.run_lock.release()
        return False
    if lock_acquired:
        # A caller may have reserved the lock before a concurrent recovery
        # fence was persisted; check again while it owns that reservation.
        state, _reconciled = reconcile_docker_prune_orphan(ctx, lock_acquired=True)
        if not action_allowed_in_state(state, action):
            ctx.run_lock.release()
            return False
        try:
            assert_command_readiness(ctx, action, expected_generation)
        except RuntimeError:
            ctx.run_lock.release()
            return False
        ok, reserved_lock = True, True
    else:
        ok, _state, reserved_lock = reserve_action_slot(ctx, action)
    if not ok:
        return False
    try:
        try:
            assert_command_readiness(ctx, action, expected_generation)
        except RuntimeError:
            release_action_slot(ctx, reserved_lock)
            return False
        if state_updates:
            ctx.write_state(state_updates)
        if command_id:
            def run_claimed_command():
                ctx.update_command(command_id, "running")
                try:
                    outcome = target(*args, lock_acquired=reserved_lock, **({"command_id": command_id} if action == "deleted_devices_preview" else {}))
                    final_state = ctx.read_state()
                    result = {"ok": outcome is not False and final_state.get("last_status") not in {"error", "interrupted"}
                              and not (action == "deleted_devices_delete" and final_state.get("last_status") == "warning"),
                        "status": final_state.get("last_status"), "message": final_state.get("last_message", "")}
                    if action == "deleted_devices_delete" and not result["ok"] and getattr(ctx, "deleted_devices_safe_failure", False):
                        result["safe_terminal"] = True
                    ctx.update_command(command_id, "terminal", result)
                    return result
                except BaseException as exc:
                    action_logging.capture(exc)
                    ctx.update_command(command_id, "terminal", {"ok": False, "message": action_logging.safe_error(exc)})
                    raise
            start_background(run_claimed_command)
        else:
            start_background(target, *args, lock_acquired=reserved_lock)
        return True
    except Exception:
        release_action_slot(ctx, reserved_lock)
        raise


def command_result(ok, message="", **extra):
    active=action_logging.CURRENT.get()
    if ok and active is not None and active.action in {'native_tree','native_folders','native_preview_file','native_reload_file','deleted_devices_preview_diff_get','pending_deleted_devices_diff_get','native_apply_logs'}:active.progress('response')
    if not ok and action_logging.CURRENT.get() is not None and action_logging.CURRENT.get().primary is None:action_logging.refuse()
    payload = {"ok": bool(ok), "message": message}
    payload.update(extra)
    return payload


def _deleted_devices_transient_snapshot_fields(ctx, state):
    if state.get("deleted_devices_pending_confirmation") and state.get("deleted_devices_rollback_path"):
        pending_tree = state.get("deleted_devices_pending_tree")
        if (
            isinstance(pending_tree, dict)
            and pending_tree.get("schema") == 1
        ) or (pending_tree is None and state.get("deleted_devices_pending_tree_error")):
            return {}
        try:
            return {
                "deleted_devices_pending_tree": ctx.deleted_devices_pending_tree(state["deleted_devices_rollback_path"]),
                "deleted_devices_pending_tree_error": "",
            }
        except Exception as exc:
            action_logging.capture(exc,fatal=False)
            return {
                "deleted_devices_pending_tree": None,
                "deleted_devices_pending_tree_error": state_store.redact_sensitive_text(action_logging.safe_error(exc,fatal=False)),
            }
    return {
        "deleted_devices_pending_tree": None,
        "deleted_devices_pending_tree_error": "",
    }


UI_STATE_FIELDS = frozenset({
    "action_events","action_events_evicted","action_display_epoch","action_stdout_dropped","action_plain_cleared","action_plain_report",
    "apply_backup_refusal", "preview_backup_refusal", "preview_backup_check",
    "last_seen_addon_version", "last_run_at", "last_status", "last_action", "last_message", "last_details",
    "last_release", "last_backup_slug", "last_diff_cursor", "last_diff_generated_at", "last_preview_commit", "last_preview_fingerprint",
    "last_preview_paths", "last_preview_conflicts", "last_preview_conflict_paths", "last_preview_live_fingerprints",
    "last_save_diff_cursor", "last_save_diff_generated_at", "last_save_preview_commit", "last_save_preview_fingerprint", "last_save_preview_paths",
    "last_save_preview_conflicts", "last_save_preview_conflict_paths", "last_save_commit_subject",
    "apply_preview_resolutions", "apply_preview_selected_paths", "save_preview_resolutions", "save_preview_selected_paths",
    "apply_preview_id", "apply_decision_revision", "save_preview_id", "save_decision_revision",
    "last_deleted_devices_rows", "last_deleted_devices_tree", "last_deleted_devices_count",
    "last_deleted_devices_device_count", "last_deleted_devices_entity_count", "last_deleted_devices_fingerprint",
    "last_deleted_devices_generated_at", "last_deleted_devices_command_id", "deleted_devices_backup_refusal", "deleted_devices_pending_confirmation", "deleted_devices_pending_device_count",
    "deleted_devices_pending_entity_count", "deleted_devices_pending_tree", "deleted_devices_pending_tree_error",
    "deleted_devices_recovery_phase", "last_retained_devices_rows", "last_retained_devices_fingerprint",
    "last_retained_devices_generated_at",
      "include_redundant_data",
    "conflicts", "conflict_type",
    "post_apply_save_recommended", "save_push_retry_pending", "operation_generation", "state_revision", "command_records",
})


def read_apply_logs(ctx,value):
    try:
        if not isinstance(value,dict) or set(value)!={'operation_id'} or not isinstance(value['operation_id'],str):raise ValueError('Exact current Apply operation required')
        return dict(ok=True,**ctx.native_workflow.apply.relevant_logs(ctx,value['operation_id']))
    except Exception as error:
        feedback=action_logging.capture(error)
        return dict(ok=False,message=feedback['message'] if feedback else action_logging.safe_error(error))


def native_snapshot(ctx, options):
    operation = ctx.read_state().get("active_operation") or {}
    if operation.get("command") == "native_apply":
        evidence = operation.get("evidence") or {}
        others = any(row.get("status") in {"accepted","running","failed_unknown"} and row.get("command_id") != operation.get("command_id") for row in (ctx.read_state().get("command_records") or {}).values())
        try:
            selection = json.loads(ctx.native_workflow.scope.load().encode())
        except Exception:
            selection = None
        prepared = evidence.get("prepared") if isinstance(evidence.get("prepared"),dict) else {}
        return dict(confirmed=selection is not None, selection=selection, prepared=False, source=prepared.get("source"),
                    error=("Native exact Restore requires explicit recovery" if evidence.get("write_policy")=="restore" else "Native Apply requires explicit recovery") if operation.get("phase") == "recovery_required" else "",
                    apply_operation=dict(operation_id=operation.get("command_id"),generation=ctx.read_state()["operation_generation"],phase=operation.get("phase"),write_phase=evidence.get("phase"),write_policy=evidence.get("write_policy","apply"),target_commit=evidence.get("target_commit"),app_service=(evidence.get('app_service') or {}).get('identity',{}).get('slug'),app_lifecycle=evidence.get('app_lifecycle'),storage=evidence.get('storage',False),storage_lifecycle=evidence.get('storage_lifecycle'),storage_rollback_receipt=evidence.get('storage_rollback_receipt'),storage_rollback_command_id=evidence.get('storage_rollback_command_id'),storage_rollback_generation=evidence.get('storage_rollback_generation'),storage_user_check=evidence.get('storage_user_check'),lifecycle=evidence.get('lifecycle'),journal=evidence.get('journal',[]),recovery_status=ctx.native_workflow.apply.storage_status(ctx,evidence) if evidence.get('storage') else ctx.native_workflow.apply.recovery_status(ctx,evidence) if evidence.get('lifecycle') else {},
                        available=operation.get("phase")=="recovery_required" and not others and not job_is_running(ctx)))
    if operation.get("command") == "native_save":
        evidence = operation.get("evidence") or {}
        pending_other = any(record.get("status") in {"accepted", "running", "failed_unknown"}
                            and record.get("command_id") != operation.get("command_id")
                            for record in (ctx.read_state().get("command_records") or {}).values())
        inspect_available = operation.get("phase") == "recovery_required" and not pending_other and not job_is_running(ctx)
        workflow = ctx.native_workflow
        try:
            selection = json.loads(workflow.scope.load().encode())
        except Exception:
            selection = None
        return dict(confirmed=selection is not None, selection=selection, prepared=False,
                    source=evidence.get("source") or (workflow._prepared() or {}).get("source"),
                    error="Native Save is fenced. Inspect publication; do not Refresh." if operation.get("phase") == "recovery_required" else "",
                    save_operation=dict(operation_id=operation.get("command_id"), phase=operation.get("phase"),
                                        publication_phase=evidence.get("phase"), commit=evidence.get("commit"), inspect_available=inspect_available))
    snapshot = ctx.native_workflow.snapshot(options,ctx.read_state().get('operation_generation'))
    saves = [record for record in (ctx.read_state().get("command_records") or {}).values()
             if record.get("command") == "native_save" and record.get("status") == "terminal"]
    applies=[record for record in (ctx.read_state().get('command_records') or {}).values() if record.get('command')=='native_apply' and record.get('status')=='terminal']
    if applies:
        last=max(applies,key=lambda record:(record.get('updated_at',''),str(record.get('command_id') or '')))
        result=last.get('result') or {}
        snapshot['apply_status']={'command_id':last.get('command_id'),**{key:result.get(key) for key in ('ok','message','lifecycle','journal')}}
    if saves:
        last = max(saves, key=lambda record: record.get("updated_at", ""))
        result = last.get("result") or {}
        snapshot["save_status"] = {"command_id": last.get("command_id"),
            **{key: result.get(key) for key in ("ok", "message", "commit", "published")}}
    return snapshot


def native_live_write_warnings(state):
    active = state.get('active_operation') or {}
    warnings = {}
    for record in (state.get('command_records') or {}).values():
        if record.get('command') == 'native_apply' and record.get('status') == 'terminal':
            marker = (record.get('result') or {}).get('live_write_warning')
            if marker:
                warnings[record['command_id']] = dict(marker, active=False)
    if active.get('command') == 'native_apply':
        marker = (active.get('evidence') or {}).get('live_write_warning')
        if marker:
            warnings[active['command_id']] = dict(marker, active=True)
    return sorted(warnings.values(), key=lambda row: row['at'])


def _snapshot_payload(ctx):
    if hasattr(ctx, "debug_snapshot"):
        payload = ctx.debug_snapshot()
    else:
        payload = {"state": state_store.redacted_state_snapshot(ctx.read_state())}
    raw_state = dict(payload.get("state") or {})
    from selection_diagnostics import restore_owned_snapshot_diagnostic
    observed=ctx.read_state()
    # Bind legacy display text and its identity to the same observation.
    legacy=state_store.redacted_state_snapshot(observed)
    for key in ('last_action','last_run_at','last_status','last_message','last_details'):raw_state[key]=legacy.get(key)
    try:restore_owned_snapshot_diagnostic(observed,raw_state,getattr(ctx,'operation_store',None))
    except Exception:pass  # Invalid diagnostic metadata never bypasses the generic scrub or breaks state reads.
    raw_state['action_events']=action_logging.snapshot_history(observed,getattr(ctx,'operation_store',None))
    raw_state['action_events_evicted']=action_logging.safe_counter(observed.get('action_events_evicted'))
    raw_state['action_display_epoch']=action_logging.safe_counter(observed.get('action_display_epoch'))
    raw_state['action_stdout_dropped']=action_logging.safe_counter(observed.get('action_stdout_dropped'))
    reports=observed.get('action_plain_cleared')
    raw_state['action_plain_cleared']=[value for value in reports[-256:] if type(value) is str and re.fullmatch(r'[0-9a-f]{64}',value)] if type(reports) is list else []
    raw_state['action_plain_report']=state_store.plain_report_identity(observed)
    raw_state.update(_deleted_devices_transient_snapshot_fields(ctx, raw_state))
    state = {key: raw_state.get(key) for key in UI_STATE_FIELDS}
    operation = raw_state.get(state_store.ACTIVE_OPERATION_KEY)
    state["active_operation"] = (
        {**{key:operation.get(key) for key in ("command","command_id","phase","message")},
         "evidence":{key:operation['evidence'].get(key) for key in
            ("kind","guidance","phase","affected_targets","selected_path_count","observed_path_count",
             "refs_match_pre","refs_match_intended")}
            if isinstance(operation.get('evidence'),dict) else None}
        if isinstance(operation,dict) else operation)
    state["docker_build_cache_prune_fence"] = state_store.classify_docker_prune_fence(raw_state.get(state_store.DOCKER_PRUNE_FENCE_KEY))["kind"] != "idle"
    accepted_job = command_in_flight(raw_state)
    if state["active_operation"] or state.get("last_status") == "running" or accepted_job:
        pending_commands = {
            record.get("command") for record in (raw_state.get("command_records") or {}).values()
            if isinstance(record, dict) and record.get("status") in {"accepted", "running", "failed_unknown"}
        }
        if isinstance(operation, dict):
            pending_commands.add(operation.get("command"))
        if state.get("last_status") == "running":
            pending_commands.add(state.get("last_action"))
        for key in ("last_deleted_devices_rows","last_retained_devices_rows"):
            state[key]=[]
    payload = {**payload, "state": state}
    options = ctx.load_options()
    display_time_fields = (
        "last_run_at", "last_diff_generated_at", "last_save_diff_generated_at",
        "last_deleted_devices_generated_at", "last_retained_devices_generated_at",
    )
    display_times = {
        key: ctx.format_time(raw_state.get(key), options) if hasattr(ctx, "format_time") else raw_state.get(key)
        for key in display_time_fields
    }
    docker_capability_status = ctx.docker_build_cache_capability() if hasattr(ctx, "docker_build_cache_capability") else {
        "available": False, "reason": _("docker_capability.unknown.reason"),
        "remedy": _("docker_capability.unknown.remedy"),
    }
    docker_fence = state_store.classify_docker_prune_fence(
        ctx.read_state().get(state_store.DOCKER_PRUNE_FENCE_KEY)
    )
    docker_recovery = {
        "kind": docker_fence.get("kind"),
        "phase": docker_fence.get("phase"),
        "operation_id": docker_fence.get("operation_id"),
        "recovery_token": docker_fence.get("recovery_token"),
    }
    # Optional display metadata must not prevent state/replay from loading.
    try:
        auth_mode = ctx.git_auth_mode(options)
    except (OSError, UnicodeError):
        auth_mode = "none"
    public_key = ""
    if auth_mode == "generated":
        try:
            public_key = ctx.load_generated_public_key()
        except (OSError, UnicodeError):
            pass
    repo_url = options.get("repo_url", "")
    git_access = {
        "mode": auth_mode,
        "uses_ssh": repo_url.startswith("git@") or repo_url.startswith("ssh://"),
        "public_key": public_key,
    }
    return {
        **payload,
        "schema_version": 1,
        "backend_version": ctx.addon_version(),
        "text": {key: i18n.t(key) for key in i18n.EN_TEXT},
        "view": {
            "direct_access": {"available": getattr(ctx,"direct_channel",None) is not None, "message": getattr(ctx,"direct_error","Direct HTTPS recovery is disabled.")},
            "native": native_snapshot(ctx, options) if hasattr(ctx, "native_workflow") else None,
            "native_live_write_warnings": native_live_write_warnings(ctx.read_state()),
            "branch": str(options.get("repo_branch") or "main"),
            "auth_mode": auth_mode,
            "git_access": git_access,
            "display_times": display_times,
            "docker_build_cache": {
                key: docker_capability_status.get(key) for key in ("kind", "available", "reason", "remedy")
            },
            "docker_prune_recovery": docker_recovery,
        },
    }


def unique_json_fields(pairs):
    value = {}
    for key, item in pairs:
        if key in value:
            raise ValueError('Duplicate JSON field')
        value[key] = item
    return value


def dispatch_command(ctx,command,body=None,start_job=None):
    if command in ('state_get','replay','debug_snapshot'):return _dispatch_command(ctx,command,body,start_job)
    envelope=body if isinstance(body,dict) else {}
    with action_logging.scope(ctx,command,envelope.get('command_id'),envelope.get('generation')) as action:
        action.progress('request_validation')
        result=_dispatch_command(ctx,command,body,start_job)
        action.result=result
        return result


def _dispatch_command(ctx, command, body=None, start_job=None):
    if command in RETIRED_GIT_COMMANDS:
        return command_result(False, RETIRED_GIT_MESSAGE, status=410)
    body = body or {}
    def record_duplicate_rejection(action):
        recorder = getattr(ctx, "dev_harness_record_duplicate_rejection", None)
        if recorder is not None and job_is_running(ctx):
            recorder(action)

    def finalize_rejected(command_id, ok, message=None):
        if command_id and not ok:
            ctx.update_command(
                command_id,
                "terminal",
                {"ok": False, "message": message or state_store.READINESS_BLOCKED_MESSAGE},
            )

    if command in {"native_folders", "native_tree", "native_preview_file", "native_reload_file"}:
        try:
            ctx.assert_repaired_for_current_preview_read("native folders")
        except RuntimeError as error:
            action_logging.capture(error)
            return command_result(False, action_logging.safe_error(error), status=409)
        ok, _state, locked = reserve_action_slot(ctx, command)
        if not ok or command_in_flight(ctx.read_state()):
            release_action_slot(ctx, locked)
            return command_result(False, "Another command is active or requires recovery", status=409)
        try:
            workflow = ctx.native_workflow
            if command in {'native_tree','native_folders'}:
                workflow.require_source_ready(ctx.load_options(),ctx.read_state().get('operation_generation'))
            action_logging.progress('read_data')
            if command == "native_tree":
                deadline = time.monotonic() + 7
                result = workflow.tree(body.get('path'), body['page'], body['page_size'], deadline=deadline)
                result.update(path=body.get('path') or '', page=body['page'], page_size=body['page_size'])
                if not body.get('path') and body['page'] == 0:
                    try:
                        result['inventory'] = ctx.tree_inventory(deadline)
                    except Exception as error:
                        action_logging.capture(error,fatal=False)
                        result['inventory'] = dict(complete=False, addons={}, repositories={})
                return command_result(True, **result)
            if command == "native_reload_file":
                if set(body) != {'ticket', 'direction', 'path'}:
                    raise ValueError('Exact per-file Reload parameters required')
                from native_candidate import reload_snapshot
                return command_result(True, snapshot=reload_snapshot(workflow, ctx.load_options(),
                    ctx.read_state()['operation_generation'], ctx.addon_version(),
                    body['ticket'], body['direction'], body['path']))
            if command == "native_preview_file":
                options, generation, version = ctx.load_options(), ctx.read_state()['operation_generation'], ctx.addon_version()
                value = workflow.preview_file(options, generation, version, body.get('ticket'), body.get('direction'), body.get('path'))
                try:
                    from native_candidate import snapshot
                    value['snapshot'] = snapshot(workflow, options, generation, version, body.get('ticket'), body.get('direction'), body.get('path'))
                except (ValueError, RuntimeError, OSError) as error:
                    action_logging.capture(error,fatal=False)
                    value['cm6_reason'] = action_logging.safe_error(error,fatal=False)
                return command_result(True, **value)
            return command_result(True, folders=workflow.folders(body.get("path")))
        except Exception as error:
            action_logging.capture(error)
            return command_result(False, action_logging.safe_error(error), status=409)
        finally:
            release_action_slot(ctx, locked)
    if command == "replay" and hasattr(ctx, "native_workflow"):
        ctx.native_workflow.save.clear_review(); ctx.native_workflow.apply.clear_review()
    if command == "state_get" or command == "replay":
        return command_result(True, "state snapshot", **_snapshot_payload(ctx))
    if command == "debug_snapshot":
        return command_result(True, "debug snapshot", **_snapshot_payload(ctx))
    if command == "deleted_devices_preview_diff_get":
        locked = False
        try:
            ok, state, locked = reserve_action_slot(ctx, command)
            if not ok or command_in_flight(ctx.read_state()):
                raise i18n.error("error.command_recovery_required")
            def identity(current):
                return tuple(current.get(key) for key in (
                    "last_deleted_devices_fingerprint", "last_deleted_devices_generated_at",
                    "last_deleted_devices_command_id"))
            expected = (body.get("fingerprint"), body.get("generated_at"), body.get("owner"))
            def validate(current):
                if (not all(isinstance(value, str) and value for value in expected)
                        or identity(current) != expected
                        or current.get("last_status") == "running"
                        or current.get("deleted_devices_pending_confirmation")
                        or current.get("deleted_devices_recovery_phase") not in (None, "", "none")
                        or current.get(state_store.ACTIVE_OPERATION_KEY)):
                    raise i18n.error('error.guard_web_deleted_entries_preview_changed_run_check_deleted_devices_again')
            validate(state)
            diff = registry_cleanup.proposed_deleted_devices_diff(ctx.config_dir, expected[0])
            validate(ctx.read_state())
            result = command_result(True, diff=diff, fingerprint=expected[0], generated_at=expected[1], owner=expected[2])
            if len(json.dumps(result).encode("utf-8")) > registry_cleanup.PROPOSED_DIFF_MAX_BYTES:
                raise i18n.error('error.guard_web_proposed_diff_is_too_large_to_display_completely')
            return result
        except Exception as exc:
            action_logging.capture(exc)
            return command_result(False, action_logging.safe_error(exc), status=409)
        finally:
            release_action_slot(ctx, locked)
    if command == "pending_deleted_devices_diff_get":
        try:
            state = ctx.read_state()
            if state.get(state_store.ACTIVE_OPERATION_KEY) or state.get("last_status") == "running" or command_in_flight(state):
                raise i18n.error('error.active_operation')
            if not state.get("deleted_devices_pending_confirmation") or not state.get("deleted_devices_rollback_path"):
                raise i18n.error('error.deleted_devices_cleanup_not_pending')
            return command_result(
                True,
                "pending deleted devices diff",
                diff=ctx.deleted_devices_pending_diff(state["deleted_devices_rollback_path"]),
            )
        except Exception as exc:
            action_logging.capture(exc)
            return command_result(False, action_logging.safe_error(exc))
    if command not in WS_MUTATING_COMMANDS:
        return command_result(False, "unknown command", status=404)
    if command in WS_MUTATING_COMMANDS:
        envelope_payload = body.get("payload", {})
        command_id = body.get("command_id")
        generation = body.get("generation")
        if command_id is not None:
            try:
                def validate_preview_at_claim(current):
                    updates = {}
                    if command == "select_retained_device":
                        if not retained_preview_identity_matches_state(current, envelope_payload):
                            raise StalePreviewDecision(_("error.retained_devices_preview_changed"))
                        identity = envelope_payload.get("identity")
                        selected = envelope_payload.get("selected")
                        rows = current.get("last_retained_devices_rows") or []
                        row = next((item for item in rows if item.get("identity") == identity), None)
                        if not isinstance(identity, str) or not identity or not isinstance(selected, bool) or not row or not row.get("retained_topics"):
                            raise StalePreviewDecision(_("error.retained_devices_preview_changed"))
                        return {"last_retained_devices_rows": [
                            {**item, "selected": selected} if item.get("identity") == identity else item
                            for item in rows
                        ]}
                    if command == "retained_devices_delete":
                        if not retained_preview_identity_matches_state(current, envelope_payload):
                            raise StalePreviewDecision(_("error.retained_devices_preview_changed"))
                        submitted = envelope_payload.get("candidate")
                        selected = [item.get("identity") for item in current.get("last_retained_devices_rows") or [] if item.get("selected")]
                        if not isinstance(submitted, list) or len(set(submitted)) != len(submitted) or set(submitted) != set(selected) or not selected:
                            raise StalePreviewDecision(_("error.retained_devices_preview_changed"))
                    return updates
                claimed, record = ctx.claim_command(
                    command_id, command, generation, envelope_payload,
                    validate=validate_preview_at_claim, immediate=command in {"select_retained_device"},
                )
            except Exception as exc:
                action_logging.capture(exc)
                record_duplicate_rejection(command)
                snapshot = _snapshot_payload(ctx)
                # Correlate only this App's unclaimed Roll Back refusal. The
                # existing authoritative response snapshot supplies absence;
                # no transport timeout or stale browser snapshot can do so.
                unclaimed = {}
                try:
                    owner = envelope_payload.get('operation_id') if isinstance(envelope_payload, dict) else None
                    current = snapshot['state']
                    if (command == 'native_rollback_apply' and isinstance(command_id, str) and str(uuid.UUID(command_id)) == command_id
                            and isinstance(owner, str) and str(uuid.UUID(owner)) == owner
                            and set(envelope_payload) == {'operation_id'} and type(generation) is int and generation >= 0
                            and type(current.get('state_revision')) is int and current['state_revision'] >= 0
                            and isinstance(current.get('command_records'), dict) and command_id not in current['command_records']):
                        unclaimed['unclaimed_rollback'] = dict(command=command, command_id=command_id, operation_id=owner,
                            generation=generation, state_revision=current['state_revision'])
                except (ValueError, TypeError, KeyError, AttributeError):
                    pass
                return command_result(False, action_logging.safe_error(exc), status=409, **snapshot, **unclaimed)
            if not claimed:
                recorded_result = record.get("result") if isinstance(record.get("result"), dict) else None
                return command_result(
                    bool(recorded_result.get("ok")) if recorded_result else record.get("status") in {"accepted", "running"},
                    str(recorded_result.get("message")) if recorded_result else _("message.duplicate_command"),
                    duplicate=True,
                    command_record=record,
                )
            active_action=action_logging.CURRENT.get()
            if active_action is not None:
                active_action.command_id=action_logging._id(record['command_id']);active_action.generation=action_logging._generation(record['generation']);active_action.payload_sha256=record.get('payload_sha256')
            # All subsequent native ownership/settlement uses the claim's
            # accepted identity, including supported UUID/generation coercions.
            if command.startswith("native_"):
                command_id, generation = record["command_id"], record["generation"]
        else:
            return command_result(False, "command_id is required", status=400)
    if command.startswith("native_"):
        locked = False
        preview_diagnostics = None
        encryption_diagnostics = None
        try:
            ok, _state, locked = reserve_action_slot(ctx, command)
            if not ok:
                error=i18n.error("error.command_recovery_required")
                # This refusal precedes every native adapter and effect.
                action_logging.capture_pre_effect(error)
                raise error
            ctx.update_command(command_id, "running")
            if command == 'native_preview':
                preview_diagnostics = _PreviewDiagnostics(ctx, command_id, generation, envelope_payload)
                preview_diagnostics.emit('start')
            workflow = ctx.native_workflow
            active_action=action_logging.CURRENT.get()
            if active_action is not None:active_action.inputs=action_logging.diagnostic_inputs(envelope_payload,workflow.save.reviewed if command=='native_save' else None)
            management_purpose=(envelope_payload.get('purpose') if command=='native_review_save' else (workflow.save.reviewed or {}).get('purpose') if command=='native_save' else ((ctx.read_state().get('active_operation') or {}).get('evidence') or {}).get('purpose') if command=='native_inspect_save' else None)
            if management_purpose in ('encryption','selection'):
                encryption_diagnostics=_EncryptionDiagnostics(ctx,command_id,generation,command,management_purpose)
                workflow.save.diagnostics=encryption_diagnostics
                encryption_diagnostics.operation_id=envelope_payload.get('operation_id') if command=='native_inspect_save' else command_id
                encryption_diagnostics.emit('start')
            if command == "native_review_save":
                if not {"selected", "subject"} <= set(envelope_payload) <= {"selected", "subject", "preview_ticket", "selected_directories", "candidates", "purpose", "proposal"}:
                    raise ValueError("Selected files and commit subject required")
                if "selected_directories" in envelope_payload and not isinstance(envelope_payload["selected_directories"], list):raise ValueError("Exact selected directory list required")
                if envelope_payload.get('purpose')=='selection' and (envelope_payload['selected']!=[] or 'proposal' not in envelope_payload):raise ValueError('Complete selection proposal required')
                if envelope_payload.get('purpose')!='selection' and 'proposal' in envelope_payload:raise ValueError('Selection proposal has wrong purpose')
                if encryption_diagnostics:encryption_diagnostics.set_stage('request_validation')
                workflow.apply.clear_review()
                options = ctx.load_options()
                version = ctx.addon_version()
                display = ({"display": workflow.display_preview(options, generation, version,
                            envelope_payload["preview_ticket"], "save")} if "preview_ticket" in envelope_payload else {})
                result = workflow.save.review(options, envelope_payload["selected"], envelope_payload["subject"],
                                              ctx.read_state().get("operation_generation"), version, selected_directories=envelope_payload.get("selected_directories", []), candidates=envelope_payload.get("candidates"), purpose=envelope_payload.get("purpose", "save"), proposal=envelope_payload.get("proposal"), **display)
            elif command in {"native_history", "native_history_diff", "native_review_restore"}:
                action_logging.progress('history_read')
                workflow.save.clear_review(); workflow.apply.clear_review()
                if command == "native_history":result=workflow.history.list(ctx,envelope_payload)
                elif command == "native_history_diff":result=workflow.history.diff(ctx,envelope_payload)
                else:
                    if set(envelope_payload)!={"commit","selected"}:raise ValueError("Exact historical commit and selected paths required")
                    result=workflow.history.review(ctx,envelope_payload["commit"],envelope_payload["selected"])
            elif command == "native_review_apply":
                if not {"selected"} <= set(envelope_payload) <= {"selected", "preview_ticket", "selected_directories", "candidates"}:
                    raise ValueError("Exact selected Apply files required")
                if "selected_directories" in envelope_payload and not isinstance(envelope_payload["selected_directories"], list):raise ValueError("Exact selected directory list required")
                workflow.save.clear_review()
                display = ({"display": workflow.display_preview(ctx.load_options(), generation, ctx.addon_version(),
                            envelope_payload["preview_ticket"], "apply")} if "preview_ticket" in envelope_payload else {})
                result = workflow.apply.review(ctx, envelope_payload["selected"], selected_directories=envelope_payload.get("selected_directories", []), candidates=envelope_payload.get("candidates"), **display)
            elif command == "native_apply":
                result = workflow.apply.execute(ctx,envelope_payload,command_id)
            elif command in {'native_stop_storage_core','native_start_storage_core'}:
                if set(envelope_payload)!={'operation_id','confirmed','lifecycle_identity'}:raise ValueError('Exact confirmed storage lifecycle payload required')
                result=workflow.apply.storage_core(ctx,envelope_payload['operation_id'],
                    'stop' if command=='native_stop_storage_core' else 'start',envelope_payload['confirmed'],command_id,envelope_payload['lifecycle_identity'])
            elif command in {'native_verify_apply','native_reboot_host'}:
                required={'operation_id','confirmed'} if command=='native_reboot_host' else {'operation_id'}
                if set(envelope_payload)!=required:raise ValueError('Exact recovery payload required')
                result=(workflow.apply.verify(ctx,envelope_payload['operation_id'],command_id) if command=='native_verify_apply' else workflow.apply.reboot(ctx,envelope_payload['operation_id'],envelope_payload['confirmed']))
            elif command in {"native_inspect_apply", "native_rollback_apply", "native_leave_apply"}:
                if set(envelope_payload) != {"operation_id"} and not (command=="native_leave_apply" and set(envelope_payload)=={"operation_id","confirmed","confirmation_id"}): raise ValueError("Exact Apply operation required")
                result = (workflow.apply.inspect(ctx,envelope_payload["operation_id"]) if command == "native_inspect_apply" else workflow.apply.resolve(ctx,envelope_payload["operation_id"],command=="native_rollback_apply",command_id,envelope_payload.get("confirmed"),envelope_payload.get("confirmation_id")))
            elif command == "native_save":
                result = workflow.save.execute(ctx, ctx.load_options(), envelope_payload, command_id)
            elif command == "native_inspect_save":
                if set(envelope_payload) != {"operation_id"}:
                    raise ValueError("Exact native Save operation required")
                action_logging.progress('inspect_recovery')
                result = workflow.save.inspect(ctx, ctx.load_options(), envelope_payload["operation_id"])
            elif command == "native_confirm_selection":
                workflow.require_source_ready(ctx.load_options(),generation)
                result = workflow.confirm(envelope_payload)
            elif command == "native_preview" and envelope_payload:
                if set(envelope_payload) != {"direction"}:
                    raise ValueError("Exact Preview direction required")
                workflow.save.clear_review(); workflow.apply.clear_review()
                result = workflow.preview_summary(ctx.load_options(), generation, ctx.addon_version(), envelope_payload["direction"], progress=preview_diagnostics.emit)
            else:
                if envelope_payload:
                    raise ValueError("This native command accepts no payload options")
                workflow.save.clear_review(); workflow.apply.clear_review()
                if command=='native_prepare':
                    options=ctx.load_options()
                    def preparation_fresh():
                        state=ctx.read_state();owner=(state.get('command_records') or {}).get(command_id) or {}
                        if (state.get('operation_generation')!=generation or owner.get('generation')!=generation
                                or owner.get('command')!='native_prepare' or owner.get('status') not in {'accepted','running'}
                                or ctx.load_options()!=options):
                            raise GitFailure('Source preparation owner or configuration changed',diagnostic_code='source_changed')
                    result=workflow.prepare(options,freshness=preparation_fresh,readiness_generation=generation)
                else:
                    result=workflow.preview(ctx.load_options(), **({'progress': preview_diagnostics.emit} if preview_diagnostics else {}))
            settled = (ctx.read_state().get("command_records") or {}).get(command_id) or {}
            if not (command == "native_apply" and settled.get("status") == "terminal"):
                ctx.update_command(command_id, "terminal", {"ok": True, "message": "Native operation complete",
                    **({key: result.get(key) for key in ("published", "commit", "message")} if command in {"native_save", "native_inspect_save"} else {}),
                    **({key:result.get(key) for key in ("message","rolled_back","storage_tree_receipt")} if command=="native_rollback_apply" else {})})
            # Display payload belongs only to this response, never durable approval state.
            response = command_result(True, native_result=result, **_snapshot_payload(ctx))
            if command in {'native_preview', 'native_review_save', 'native_review_apply'}:
                from native_git import PATCH_RESULT_LIMIT
                if preview_diagnostics:
                    preview_diagnostics.stage = 'response'
                encoded = 0
                for part in json.JSONEncoder().iterencode(response):
                    encoded += len(part.encode())
                    # The final two UI fields can add under 1 KiB to this
                    # snapshot. Reserve it before emitting a success outcome.
                    if encoded + (1024 if preview_diagnostics else 0) > PATCH_RESULT_LIMIT:
                        workflow.save.clear_review(); workflow.apply.clear_review()
                        if result.get('ticket'):
                            workflow.display_previews.pop(result['ticket'], None)
                        raise GitFailure('Encoded display response exceeds review budget',diagnostic_code='response_budget',diagnostic_context={'resource':'review_bytes','limit':PATCH_RESULT_LIMIT})
            if encryption_diagnostics:
                response['encryption_feedback']=encryption_diagnostics.complete(result)
                try:response.update(_snapshot_payload(ctx))
                except Exception:pass
            if preview_diagnostics:
                preview_diagnostics.complete(result)
                try:
                    response.update(_snapshot_payload(ctx))
                except Exception:
                    pass  # Optional refreshed diagnostics cannot fail Preview.
            return response
        except Exception as error:
            action_logging.capture(error)
            feedback=encryption_diagnostics.fail(error) if encryption_diagnostics else None
            if preview_diagnostics:
                preview_diagnostics.fail(error)
            current = ctx.read_state()
            operation = current.get("active_operation") or {}
            lost_owner = command == "native_save" and operation.get("command") == "native_save" and (
                operation.get("command_id") != command_id or operation.get("accepted_generation") != generation)
            lost_owner = lost_owner or (command == "native_apply" and operation.get("command") == "native_apply" and (operation.get("command_id") != command_id or operation.get("accepted_generation") != generation))
            lost_owner = lost_owner or (command == "native_apply" and (ctx.operation_store.readiness_snapshot()["status"] != "repaired" or current.get("operation_generation") != generation))
            safe = (command in {"native_save", "native_apply"} and not operation.get("evidence") and not lost_owner
                    and current.get("operation_generation") == generation)
            settled = (current.get("command_records") or {}).get(command_id) or {}
            # Save may already have atomically settled a proven rollback/success.
            # Do not erase its publication evidence with an outer diagnostic.
            if not lost_owner and not (command in {"native_save", "native_apply"} and settled.get("status") == "terminal"):
                ctx.update_command(command_id, "terminal", {"ok": False, "message": feedback["message"] if feedback else action_logging.safe_error(error), "safe_terminal": safe})
            active=action_logging.CURRENT.get()
            if active is not None and feedback is None:active.reconcile_save_settlement()
            if feedback:encryption_diagnostics.enrich(feedback)
            return command_result(False, feedback["message"] if feedback else action_logging.safe_error(error), status=409, **({"encryption_feedback":feedback} if feedback else {}))
        finally:
            if encryption_diagnostics and getattr(ctx.native_workflow.save,"diagnostics",None) is encryption_diagnostics:ctx.native_workflow.save.diagnostics=None
            release_action_slot(ctx, locked)
            if locked and command in {"native_history", "native_history_diff", "native_review_restore", "native_review_apply", "native_save", "native_inspect_save", "native_apply", "native_inspect_apply", "native_rollback_apply", "native_leave_apply", "native_verify_apply", "native_reboot_host", "native_stop_storage_core", "native_start_storage_core"}:
                ctx.write_state({})  # Publish released-lock Inspect availability to all tabs.
    if command in {"select_retained_device"}:
        return command_result(True, "Selection updated.", **_snapshot_payload(ctx))
    job_commands = {
        "disk_usage": (ctx.run_disk_usage_job, [], None, "message.disk_usage_started"),
        "deleted_devices_preview": (ctx.run_deleted_devices_preview_job, [], state_store.ALL_PREVIEW_CLEAR_UPDATES, "message.deleted_devices_check_started"),
        "retained_devices_preview": (ctx.run_retained_devices_preview_job, [], state_store.ALL_PREVIEW_CLEAR_UPDATES, "message.retained_devices_check_started"),
        "retained_devices_delete": (ctx.run_retained_devices_delete_job, [envelope_payload], None, "message.retained_devices_delete_started"),
        "deleted_devices_delete": (ctx.run_deleted_devices_delete_job, [envelope_payload], None, "message.deleted_devices_delete_started"),
        "deleted_devices_confirm": (ctx.run_deleted_devices_confirm_job, [], None, "message.deleted_devices_cleanup_confirm_started"),
        "deleted_devices_revert": (ctx.run_deleted_devices_revert_job, [], None, "message.deleted_devices_cleanup_revert_started"),
    }
    if command in job_commands:
        state = ctx.read_state()
        if not state_store.cleanup_action_allowed(state, command):
            message = job_logic.cleanup_blocked_message(state, command)
            finalize_rejected(command_id, False, message)
            return command_result(False, message, status=409)
        if (
            command == "retained_devices_delete"
            and not job_is_running(ctx)
            and not retained_preview_identity_matches_state(ctx.read_state(), envelope_payload)
        ):
            return command_result(False, _("error.retained_devices_preview_changed"), status=409)
        target, args, state_updates, message_key = job_commands[command]
        if start_job is None:
            ok = start_reserved_background(ctx, target, *args, state_updates=state_updates, command_id=command_id)
        else:
            ok = start_job(target, *args, state_updates=state_updates, command_id=command_id)
        finalize_rejected(command_id, ok)
        return command_result(ok, _("message.command_accepted") if ok else state_store.READINESS_BLOCKED_MESSAGE)
    return command_result(False, "unknown command", status=404)


def ingress_route(path, *endpoints):
    if path in endpoints:
        return path
    for endpoint in endpoints:
        if path.endswith(endpoint) and path[: -len(endpoint)]:
            return endpoint
    return path


GET_ENDPOINTS = ("/__dev_harness__/cm6-scenario", "/__dev_harness__/cm6-snapshot", "/native-folders", "/native-tree", "/native-preview-file", "/native-reload-file", "/health", "/api/v1/state", "/debug-snapshot", "/pending-deleted-devices-diff-get", "/deleted-devices-preview-diff-get", "/ws", "/__dev_harness__/diagnostics")

POST_ENDPOINTS = ("/__dev_harness__/cm6-scenario", "/__dev_harness__/cm6-review", "/__dev_harness__/prewrite-refusal-scenario", "/__dev_harness__/preview-detail-scenario", "/__dev_harness__/large-file-scenario", "/__dev_harness__/tree-scenario", "/native-apply-logs",
    "/native-prepare", "/native-confirm-selection", "/native-preview", "/native-review-save", "/native-save", "/native-inspect-save", "/native-history", "/native-history-diff", "/native-review-restore", "/native-review-apply", "/native-apply", "/native-inspect-apply", "/native-rollback-apply", "/native-leave-apply", "/native-verify-apply", "/native-reboot-host", "/native-stop-storage-core", "/native-start-storage-core",
    "/generate-key",
    "/clear-display-state",
    "/clear-preview",
    "/disk-usage",
    "/docker-build-cache-prune",
    "/docker-build-cache-prune-resolve",
    "/deleted-devices-preview",
    "/retained-devices-preview",
    "/retained-devices-delete",
    "/select-retained-device",
    "/deleted-devices-delete",
    "/deleted-devices-confirm",
    "/deleted-devices-revert",
    "/__dev_harness__/backup-policy",
    "/__dev_harness__/arm",
    "/__dev_harness__/release",
    "/__dev_harness__/clear-previews",
    "/__dev_harness__/seed-registry-preview",
    "/__dev_harness__/replace-retained-preview",
    "/__dev_harness__/backend-version",
)


def encrypted_http_route(target, method):
    """Classify only accepted endpoint paths, never query parameter values."""
    path = urlparse(target).path
    endpoints = GET_ENDPOINTS if method == 'GET' else POST_ENDPOINTS if method == 'POST' else ()
    route = ingress_route(path, *endpoints)
    if route in endpoints and route.startswith('/native-'):
        return 'native'
    import encryption_web
    return 'encryption' if encryption_web.action_route(path) else None


def ws_state_frames(ctx, base_revision=None):
    snapshot = _snapshot_payload(ctx)
    state = snapshot.get("state", {})
    revision = int(state.get("state_revision") or 0)
    if base_revision is not None and revision > int(base_revision):
        return [{
            "type": "state_patch",
            "base_revision": int(base_revision),
            "revision": revision,
            "patch": state,
            "state_complete": True,
            "readiness": snapshot.get("readiness", {}),
            "backend_version": snapshot.get("backend_version"),
            "schema_version": snapshot.get("schema_version"),
            "view": snapshot.get("view"),
            "text": snapshot.get("text"),
        }]
    return [{"type": "state", "revision": revision, **snapshot}]


def websocket_accept(key):
    digest = hashlib.sha1((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").encode("ascii")).digest()
    return base64.b64encode(digest).decode("ascii")


def read_ws_frame(rfile):
    header = rfile.read(2)
    if len(header) < 2:
        return None
    first, second = header
    opcode = first & 0x0F
    length = second & 0x7F
    if length == 126:
        length = struct.unpack("!H", rfile.read(2))[0]
    elif length == 127:
        length = struct.unpack("!Q", rfile.read(8))[0]
    if length > 64 * 1024 * 1024:
        raise ValueError("WebSocket command exceeds bounded request limit")
    mask = rfile.read(4) if second & 0x80 else b""
    payload = rfile.read(length)
    if mask:
        payload = bytes(byte ^ mask[index % 4] for index, byte in enumerate(payload))
    if opcode == 8:
        return None
    return payload.decode("utf-8", errors="strict")


def write_ws_frame(wfile, payload):
    data = json.dumps(payload).encode("utf-8")
    if len(data) < 126:
        header = bytes([0x81, len(data)])
    elif len(data) < 65536:
        header = bytes([0x81, 126]) + struct.pack("!H", len(data))
    else:
        header = bytes([0x81, 127]) + struct.pack("!Q", len(data))
    wfile.write(header + data)
    wfile.flush()


def create_handler(ctx):
    import direct_access
    class Handler(BaseHTTPRequestHandler):
        def send_html(self, content, status=200):
            active=action_logging.CURRENT.get()
            if active is not None and status>=400:
                active.result={'ok':False}
                if active.primary is None:active.refuse(phase='operation_pre_effect' if status<500 else 'operation_unknown')
            if hasattr(ctx, "native_workflow"):
                ctx.native_workflow.save.clear_review(); ctx.native_workflow.apply.clear_review()
            self.send_response(status)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(content.encode("utf-8"))

        def send_json(self, payload, status=200):
            active=action_logging.CURRENT.get()
            if active is not None and not active.queued and isinstance(payload,dict) and (payload.get('ok') is False or status>=400):
                active.result={'ok':False}
                if status>=400 and active.primary is None:active.refuse(phase='operation_pre_effect' if status<500 else 'operation_unknown')
            if active is not None and active.primary is not None and isinstance(payload,dict):
                payload={**payload,'action_feedback':active.primary}
            encryption = (getattr(getattr(ctx, 'native_workflow', None), 'encryption', None)
                          if encrypted_http_route(self.path, getattr(self, 'command', None)) == 'native' else None)
            if encryption is not None and encryption.session is not None:
                try:
                    ctx.native_workflow.encryption.fresh()
                except RuntimeError:
                    payload, status = dict(ok=False, message='Encrypted view authorization expired; reopen Home Assistant.'), 403
                    ctx.native_workflow.encryption.expire_view(ctx.native_workflow.encryption.session)
            command_id = getattr(self, "active_command_id", None)
            if command_id and not getattr(self, "command_scheduled", False) and isinstance(payload, dict):
                ctx.update_command(
                    command_id,
                    "terminal",
                    {"ok": bool(payload.get("ok", status < 400)), "message": str(payload.get("message", ""))},
                )
                self.active_command_id = None
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store, no-cache")
            self.end_headers()
            self.wfile.write(json.dumps(payload).encode("utf-8"))

        def wants_json(self):
            if getattr(self, "_force_json", False):
                return True
            accept = self.headers.get("Accept", "")
            requested_with = self.headers.get("X-Requested-With", "")
            return "application/json" in accept or requested_with == "fetch"

        def send_running_action(self):
            message = _("error.running_action")
            if self.wants_json():
                self.send_json({"ok": False, "message": message}, status=409)
            else:
                self.send_html(render_page(ctx), status=409)

        def send_recovery_blocked(self, action=None):
            state = ctx.read_state()
            action = action or (job_action(getattr(self, "blocked_target", None)) if getattr(self, "blocked_target", None) else "mutation")
            message = job_logic.cleanup_blocked_message(state, action)
            if self.wants_json():
                self.send_json({"ok": False, "message": message}, status=409)
            else:
                self.send_html(render_page(ctx), status=409)

        def send_startup_repair_blocked(self):
            message = state_store.READINESS_BLOCKED_MESSAGE
            if self.wants_json():
                self.send_json({"ok": False, "message": message}, status=409)
            else:
                self.send_html(render_page(ctx), status=409)


        def start_job(self, target, *args, state_updates=None, lock_acquired=False, command_id=None):
            action = job_action(target)
            command_id = command_id or getattr(self, "active_command_id", None)
            if start_reserved_background(
                ctx,
                target,
                *args,
                state_updates=state_updates,
                lock_acquired=lock_acquired,
                command_id=command_id,
            ):
                self.command_scheduled = True
                return True
            readiness = ctx.readiness_snapshot() if hasattr(ctx, "readiness_snapshot") else {"status": state_store.READINESS_REPAIRED}
            if action in PREVIEW_CONSUMING_ACTIONS and readiness.get("status") != state_store.READINESS_REPAIRED:
                self.send_startup_repair_blocked()
                return False
            if not recovery_action_allowed(ctx, action):
                self.blocked_target = target
                self.send_recovery_blocked()
                self.blocked_target = None
            else:
                recorder = getattr(ctx, "dev_harness_record_duplicate_rejection", None)
                if recorder is not None and job_is_running(ctx):
                    recorder(action)
                self.send_running_action()
            return False

        def do_GET(self):
            return self._action_boundary('GET',self._do_GET)

        def _action_boundary(self,method,perform):
            raw_route=urlparse(self.path).path
            route=ingress_route(raw_route,*GET_ENDPOINTS,*POST_ENDPOINTS)
            if route.startswith('/__dev_harness__/'):return perform()
            name=route.strip('/').replace('-','_')
            import encryption_web
            encryption_match=encryption_web.action_route(raw_route)
            if encryption_match:
                name='encryption_'+encryption_match[1]
                if method=='GET' and name=='encryption_status' and self.headers.get('X-HA-Ops-User-Action')!='manual':name=None
            elif '/api/direct-access/' in route:name='direct_'+route.rsplit('/',1)[-1]
            elif method=='GET' and (route in ('/','/health','/api/v1/state','/debug-snapshot','/ws') or re.fullmatch(r'/api/hassio_ingress/[A-Za-z0-9_-]+/?',raw_route)):name=None
            elif method=='GET' and ('/assets/' in route or route.endswith(('.js','.css','.ico'))):name=None
            if method=='GET' and raw_route.endswith('/encryption-probe'):name=None
            if route=='/native-apply-logs' and self.headers.get('X-HA-Ops-User-Action')!='manual':name=None
            if name is None:
                try:return perform()
                except Exception as error:
                    action_logging.quiet_failure(ctx,error);action_logging.RETHROWN.set(error)
                    raise
            with action_logging.scope(ctx,name) as action:
                try:
                    action.progress('authority_validation')
                    return perform()
                except Exception as error:
                    action_logging.capture(error);action.result={'ok':False}
                    raise

        def _do_GET(self):
            import encryption_web
            if encryption_web.probe(self, ctx):
                return
            if encrypted_http_route(self.path, 'GET'):
                with encryption_web.scope(self, ctx):
                    if encryption_web.request(self, ctx):
                        return
                    return self._get()
            return self._get()

        def _get(self):
            if direct_access.ingress_request(self, ctx): return
            parsed = urlparse(self.path)
            route = ingress_route(parsed.path, *GET_ENDPOINTS, "/diff-get", "/conflict-diff-get", "/internal-ids-diff-get")
            if route in {"/diff-get", "/conflict-diff-get", "/internal-ids-diff-get"}:
                self.send_json({"ok":False,"message":RETIRED_GIT_MESSAGE},status=410)
                return
            dev_harness_get = getattr(ctx, "dev_harness_handle_get", None)
            if dev_harness_get is not None:
                result = dev_harness_get(route, parsed)
                if result is not None:
                    self.send_json(result, status=200 if result.get("ok", True) else int(result.get("status", 409)))
                    return
            if route.startswith("/__dev_harness__/"):
                self.send_json({"ok": False, "message": _("error.not_found")}, status=404)
                return
            if route == "/native-folders":
                path = parse_qs(parsed.query).get("path", [None])[0]
                result = dispatch_command(ctx, "native_folders", {"path": path})
                self.send_json(result, status=int(result.pop("status", 200 if result.get("ok") else 409)))
                return
            if route in {"/native-tree", "/native-preview-file", "/native-reload-file"}:
                query = parse_qs(parsed.query, keep_blank_values=True)
                fields = {'path', 'page', 'page_size'} if route == "/native-tree" else {'ticket', 'direction', 'path'}
                required = fields - {'path'} if route == "/native-tree" else fields
                if not required <= query.keys() or not query.keys() <= fields or any(len(v) != 1 for v in query.values()):
                    self.send_json(command_result(False, 'Exact read parameters required'), status=400)
                    return
                body = {key: values[0] for key, values in query.items()}
                if route == "/native-tree":
                    try:
                        body.update(page=int(body['page']), page_size=int(body['page_size']))
                    except ValueError:
                        self.send_json(command_result(False, 'Invalid tree page'), status=400)
                        return
                result = dispatch_command(ctx, route[1:].replace('-', '_'), body)
                self.send_json(result, status=result.pop("status", 200 if result.get("ok") else 409))
                return
            if route == "/health":
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"ok": True}).encode())
                return
            if parsed.path.endswith('/assets/encryption-help.txt'):
                self.send_response(200)
                self.send_header('Content-Type', 'text/plain; charset=utf-8')
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write((Path(__file__).parent / 'static' / 'encryption-help.txt').read_bytes())
                return
            if parsed.path.endswith("/assets/cm6-prototype.js"):
                asset = Path(__file__).parent / 'static' / 'cm6-prototype.js'
                self.send_response(200)
                self.send_header('Content-Type', 'text/javascript; charset=utf-8')
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write(asset.read_bytes())
                return
            if parsed.path.endswith("/assets/ha-ops.js") or parsed.path.endswith("/assets/ha-ops.css"):
                filename = "ha-ops.css" if parsed.path.endswith(".css") else "ha-ops.js"
                asset = Path(__file__).parent / "static" / filename
                try:
                    content = asset.read_bytes()
                except OSError:
                    self.send_json({"ok": False, "message": _("error.asset_not_found")}, status=404)
                    return
                self.send_response(200)
                self.send_header("Content-Type", "text/css; charset=utf-8" if filename.endswith(".css") else "text/javascript; charset=utf-8")
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                self.wfile.write(content)
                return
            if route in {"/api/v1/state", "/debug-snapshot"}:
                self.send_json(dispatch_command(ctx, "debug_snapshot"))
                return
            if route == "/deleted-devices-preview-diff-get":
                query = parse_qs(parsed.query, keep_blank_values=True)
                if set(query) != {"fingerprint", "generated_at", "owner"} or any(len(values) != 1 for values in query.values()):
                    self.send_json(command_result(False, "Exact read parameters required"), status=400)
                    return
                result = dispatch_command(ctx, "deleted_devices_preview_diff_get", {key: values[0] for key, values in query.items()})
                self.send_json(result, status=200 if result.get("ok") else 409)
                return
            if route == "/pending-deleted-devices-diff-get":
                result = dispatch_command(ctx, "pending_deleted_devices_diff_get")
                self.send_json(result, status=200 if result.get("ok") else 409)
                return
            if route == "/ws":
                key = self.headers.get("Sec-WebSocket-Key")
                if not key:
                    self.send_json({"ok": False, "message": _("error.missing_websocket_key")}, status=400)
                    return
                self.send_response(101)
                self.send_header("Upgrade", "websocket")
                self.send_header("Connection", "Upgrade")
                self.send_header("Sec-WebSocket-Accept", websocket_accept(key))
                self.end_headers()
                try:
                    last_sequence = ctx.state_change_sequence() if hasattr(ctx, "state_change_sequence") else 0
                    replay_recorder = getattr(ctx, "dev_harness_record_ws_replay", None)
                    if replay_recorder is not None:
                        replay_recorder()
                    write_ws_frame(self.wfile, {"type": "ready", **dispatch_command(ctx, "replay")})
                    last_revision = int(_snapshot_payload(ctx).get("state", {}).get("state_revision") or 0)
                    while True:
                        try:
                            if getattr(self, "connection", None) is not None:
                                readable, writable_ready, exceptional_ready = select.select([self.connection], [], [], 0.5)
                                if not readable:
                                    raise socket.timeout()
                            message = read_ws_frame(self.rfile)
                        except (socket.timeout, TimeoutError):
                            next_sequence = (
                                ctx.wait_for_state_change(last_sequence, timeout=0)
                                if hasattr(ctx, "wait_for_state_change")
                                else last_sequence
                            )
                            if next_sequence != last_sequence:
                                last_sequence = next_sequence
                                for frame in ws_state_frames(ctx, base_revision=last_revision):
                                    write_ws_frame(self.wfile, frame)
                                    last_revision = int(frame.get("revision") or last_revision)
                            continue
                        if message is None:
                            return
                        try:
                            payload = json.loads(message, object_pairs_hook=unique_json_fields)
                            if not isinstance(payload, dict):raise ValueError("Exact command object required")
                        except (ValueError, RecursionError) as exc:
                            action_logging.capture(exc)
                            write_ws_frame(self.wfile, {"type": "result", "ok": False, "message": action_logging.safe_error(exc)})
                            continue
                        command = payload.get("command") or payload.get("type")
                        if isinstance(command, str) and command.startswith('native_'):
                            import encryption_web
                            with encryption_web.scope(self, ctx):
                                result = dispatch_command(ctx, command, payload)
                        else:
                            result = dispatch_command(ctx, command, payload)
                        write_ws_frame(
                            self.wfile,
                            {
                                "id": payload.get("id"),
                                "type": "replay" if command == "replay" else "result",
                                **result,
                            },
                        )
                        if command.startswith("native_") and result.get("ok") and isinstance(result.get("state"),dict):
                            # Native caller installs this returned baseline. The
                            # next unlocked-state patch must start at that revision.
                            last_revision = max(last_revision,int(result.get("revision") or result.get("state_revision") or result["state"].get("state_revision") or 0))
                        if command in {
                            "state_get",
                            "replay",
                            "select_retained_device",
                            "deleted_devices_preview",
                            "retained_devices_preview",
                            "retained_devices_delete",
                            "deleted_devices_delete",
                            "deleted_devices_confirm",
                            "deleted_devices_revert",
                        }:
                            # Sample before building the snapshot. A job may finish while
                            # frames are sent; sampling afterward would lose its notification.
                            last_sequence = ctx.state_change_sequence() if hasattr(ctx, "state_change_sequence") else last_sequence
                            for frame in ws_state_frames(ctx, base_revision=last_revision):
                                write_ws_frame(self.wfile, frame)
                                last_revision = int(frame.get("revision") or last_revision)
                finally:
                    if hasattr(ctx, "native_workflow"):
                        ctx.native_workflow.save.clear_review(); ctx.native_workflow.apply.clear_review()

            ingress_shell = re.fullmatch(r"/api/hassio_ingress/[^/]+/?", parsed.path) is not None
            if ("/api/" in parsed.path and not ingress_shell) or parsed.path.endswith(".json"):
                self.send_json({"ok": False, "message": _("error.not_found")}, status=404)
                return
            self.send_html(render_page(ctx))

        def do_POST(self):
            return self._action_boundary('POST',self._do_POST)

        def _do_POST(self):
            import encryption_web
            if encrypted_http_route(self.path, 'POST'):
                with encryption_web.scope(self, ctx):
                    if encryption_web.request(self, ctx):
                        return
                    return self._post()
            return self._post()

        def _post(self):
            if direct_access.ingress_request(self, ctx): return
            self._force_json = True
            parsed = urlparse(self.path)
            route = ingress_route(parsed.path, *POST_ENDPOINTS, *("/"+name.replace("_","-") for name in RETIRED_GIT_COMMANDS))
            if route.removeprefix("/").replace("-","_") in RETIRED_GIT_COMMANDS:
                self.send_json({"ok":False,"message":RETIRED_GIT_MESSAGE},status=410)
                return
            if route not in POST_ENDPOINTS:
                self.send_json({"ok": False, "message": _("error.not_found")}, status=404)
                return
            if route=='/native-apply-logs':
                try:
                    if parsed.query:raise ValueError('Exact log route required')
                    value=direct_access.body(self)
                    result=read_apply_logs(ctx,value)
                    self.send_json(result,status=200 if result['ok'] else 409)
                except (ValueError,TypeError,direct_access.Refused) as error:
                    action_logging.capture_pre_effect(error)
                    self.send_json(dict(ok=False,message='Exact bounded log request required'),status=400)
                return
            if route in {"/__dev_harness__/cm6-review", "/__dev_harness__/cm6-scenario", "/native-review-save", "/native-review-apply"}:
                # Fence this exact fixture route before the generic unbounded body reader.
                if route.startswith("/__dev_harness__/") and getattr(ctx, "dev_harness_handle_post", None) is None:
                    self.send_json(dict(ok=False, message="Not found"), status=404)
                    return
                lengths = self.headers.get_all('Content-Length', [])
                try:
                    if (len(lengths) != 1 or not 1 <= len(lengths[0]) <= 8 or not lengths[0].isascii() or not lengths[0].isdigit()
                            or not 0 < int(lengths[0]) <= (2048 if route.endswith('cm6-scenario') else 64 * 1024 * 1024 if route.startswith('/native-') else 400000)
                            or self.headers.get('Transfer-Encoding')
                            or self.headers.get('Content-Type', '').split(';')[0] != 'application/json'
                            or parsed.query):
                        raise ValueError('Exact bounded JSON review request required.')
                    def unique_fields(pairs):
                        value = {}
                        for key, item in pairs:
                            if key in value:
                                raise ValueError('Duplicate review field.')
                            value[key] = item
                        return value
                    connection = getattr(self, 'connection', None)
                    old_timeout = connection.gettimeout() if connection is not None else None
                    try:
                        deadline = time.monotonic() + 3.0
                        raw = bytearray()
                        read_chunk = getattr(self.rfile, 'read1', self.rfile.read)
                        while len(raw) < int(lengths[0]):
                            remaining = deadline - time.monotonic()
                            if remaining <= 0:
                                raise TimeoutError('Draft body deadline exceeded')
                            if connection is not None:
                                connection.settimeout(remaining)
                            chunk = read_chunk(min(65536, int(lengths[0]) - len(raw)))
                            if not chunk:
                                break
                            raw.extend(chunk)
                    finally:
                        if connection is not None:
                            connection.settimeout(old_timeout)
                    if len(raw) != int(lengths[0]):
                        raise ValueError('Incomplete review body.')
                    body = json.loads(raw.decode('utf-8'), object_pairs_hook=unique_fields)
                    if route.startswith('/native-'):
                        command = route[1:].replace('-', '_')
                        required = {'selected', 'subject'} if command == 'native_review_save' else {'selected'}
                        allowed = required | {'preview_ticket', 'selected_directories', 'candidates'} | ({'purpose','proposal'} if command == 'native_review_save' else set())
                        if (not isinstance(body, dict) or body.get('command') != command
                                or not body.get('command_id') or not isinstance(body.get('payload'), dict)
                                or not required <= body['payload'].keys() <= allowed):
                            raise ValueError('Exact bounded native review envelope required')
                    result = (dispatch_command(ctx, route[1:].replace("-", "_"), body) if route.startswith("/native-") else ctx.dev_harness_handle_post(route, body))
                    self.send_json(result, status=200 if result.get('ok') else int(result.get('status', 400)))
                except (ValueError, TypeError, UnicodeError, RecursionError, OSError) as error:
                    action_logging.capture_pre_effect(error)
                    self.close_connection = True
                    self.send_json(dict(ok=False, message='Invalid bounded draft review request.'), status=400)
                return
            length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(length) if length else b""
            if "application/json" in self.headers.get("Content-Type", ""):
                try:
                    body = json.loads(raw_body.decode()) if raw_body else {}
                except json.JSONDecodeError as exc:
                    action_logging.capture_pre_effect(exc)
                    self.send_json({"ok": False, "message": action_logging.safe_error(exc)}, status=400)
                    return
            else:
                body = parse_qs(raw_body.decode()) if raw_body else {}
            if not route.startswith("/__dev_harness__/") and (
                not isinstance(body, dict)
                or not body.get("command_id")
                or not isinstance(body.get("payload"), dict)
                or not isinstance(body.get("command"), str)
                or body.get("command") != route.removeprefix("/").replace("-", "_")
            ):
                self.send_json({"ok": False, "message": _("error.command_envelope_required")}, status=400)
                return
            if route == "/clear-preview":
                payload=body.get("payload",{})
                direction=payload.get("direction") if isinstance(payload,dict) else None
                if direction != "retained":
                    self.send_json({"ok":False,"message":RETIRED_GIT_MESSAGE},status=410)
                    return
            if route.removeprefix("/").replace("-", "_") in WS_MUTATING_COMMANDS:
                result = dispatch_command(ctx, body["command"], body)
                status = int(result.get("status", 200 if result.get("ok") else 409))
                proof = result.get('unclaimed_rollback')
                # This exact App refusal uses status in both the HTTP envelope
                # and correlated body, just like the direct and WS adapters.
                keep_status = (body['command'] == 'native_rollback_apply' and result.get('status') == 409
                    and isinstance(proof, dict) and set(proof) == {'command','command_id','operation_id','generation','state_revision'}
                    and proof['command'] == body['command'] and proof['command_id'] == body.get('command_id')
                    and proof['operation_id'] == body['payload'].get('operation_id')
                    and type(proof['generation']) is int and proof['generation'] == body.get('generation')
                    and type(proof['state_revision']) is int and proof['state_revision'] == (result.get('state') or {}).get('state_revision'))
                if not keep_status:
                    result.pop('status', None)
                self.send_json(result, status=status)
                return
            if route == "/docker-build-cache-prune":
                capability = ctx.docker_build_cache_capability()
                if not capability["available"]:
                    self.send_json({"ok": False, "message": f"{capability['reason']} {capability['remedy']}".strip()}, status=409)
                    return
            envelope_commands = {"/apply", "/save"}
            if isinstance(body, dict) and "command_id" in body and route not in envelope_commands:
                command = str(body.get("command") or route.removeprefix("/").replace("-", "_"))
                payload = body.get("payload")
                try:
                    claimed, record = ctx.claim_command(
                        body.get("command_id"),
                        command,
                        body.get("generation"),
                        payload,
                    )
                except Exception as exc:
                    action_logging.capture(exc)
                    self.send_json({"ok": False, "message": action_logging.safe_error(exc)}, status=409)
                    return
                if not claimed:
                    self.send_json({"ok": True, "message": _("message.duplicate_command"), "duplicate": True, "command_record": record})
                    return
                self.active_command_id = body.get("command_id")
                self.command_scheduled = False
                body = {key: value if isinstance(value, list) else [value] for key, value in payload.items()}
                if command in state_store.EFFECTFUL_COMMANDS:
                    ctx.update_command(self.active_command_id, "running")
            dev_harness_post = getattr(ctx, "dev_harness_handle_post", None)
            if dev_harness_post is not None:
                result = dev_harness_post(route, body)
                if result is not None:
                    self.send_json(result, status=200 if result.get("ok", True) else int(result.get("status", 409)))
                    return
            if route.startswith("/__dev_harness__/"):
                self.send_json({"ok": False, "message": _("error.not_found")}, status=404)
                return

            # The cleanup/recovery fence is authoritative at the HTTP boundary:
            # reject before a direct endpoint can mutate state or queue work.
            route_action = route.removeprefix("/").replace("-", "_")
            if not state_store.cleanup_action_allowed(ctx.read_state(), route_action):
                self.send_recovery_blocked(route_action)
                return
            if (
                state_store.deleted_devices_recovery_active(ctx.read_state())
                and route != "/deleted-devices-revert"
            ):
                self.send_recovery_blocked(route_action)
                return

            if route == "/generate-key":
                try:
                    action_logging.progress('key_catalog')
                    public_key = ctx.generate_deploy_key()
                    ctx.write_state(
                        {
                            "last_run_at": ctx.utc_now(),
                            "last_status": "idle",
                            "last_action": "generate_key",
                            "last_message": _("message.generated_deploy_key"),
                            "last_details": [public_key],
                        }
                    )
                    ctx.log("Generate Deploy Key completed successfully")
                    if self.wants_json():
                        self.send_json(
                            {
                                "ok": True,
                                "message": _("message.generated_deploy_key_reload"),
                                "public_key": public_key,
                            }
                        )
                        return
                except Exception as exc:
                    action_logging.capture(exc)
                    ctx.log(f"Generate Deploy Key failed: {action_logging.safe_error(exc)}")
                    ctx.write_state(
                        {
                            "last_run_at": ctx.utc_now(),
                            "last_status": "error",
                            "last_action": "generate_key",
                            "last_message": action_logging.safe_error(exc),
                            "last_details": [action_logging.safe_error(exc)],
                        }
                    )
                    if self.wants_json():
                        self.send_json({"ok": False, "message": action_logging.safe_error(exc)}, status=500)
                        return
                self.send_html(render_page(ctx))
                return

            if route == "/clear-display-state":
                ctx.clear_display_state()
                action_logging.progress('clear_display')
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.display_state_cleared")})
                else:
                    self.send_response(204)
                    self.end_headers()
                return

            if route == "/clear-preview":
                action_logging.progress('selection_update')
                direction = body.get("direction", [""])[0]
                ok, _state, lock_acquired = reserve_mutation_slot(ctx, "clear_preview")
                if not ok:
                    self.send_running_action()
                    return
                try:
                    if direction == "retained":
                        ctx.write_state(state_store.RETAINED_DEVICES_PREVIEW_CLEAR_UPDATES)
                        message = _("message.retained_devices_preview_cancelled")
                    else:
                        if self.wants_json():
                            self.send_json({"ok": False, "message": _("error.invalid_preview_direction")}, status=400)
                        else:
                            self.send_html(render_page(ctx), status=400)
                        return
                finally:
                    release_action_slot(ctx, lock_acquired)
                if self.wants_json():
                    self.send_json({"ok": True, "message": message})
                else:
                    self.send_html(render_page(ctx))
                return


            if route == "/disk-usage":
                if not self.start_job(ctx.run_disk_usage_job):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.disk_usage_started")})
                else:
                    self.send_html(render_page(ctx))
                return

            if route == "/docker-build-cache-prune":
                capability = ctx.docker_build_cache_capability()
                if not capability["available"]:
                    message = f"{capability['reason']} {capability['remedy']}".strip()
                    if self.wants_json():
                        self.send_json({"ok": False, "message": message}, status=409)
                    else:
                        self.send_html(render_page(ctx), status=409)
                    return
                ok, state, lock_acquired = reserve_action_slot(ctx, "docker_build_cache_prune")
                if not ok:
                    if state is not None and not action_allowed_in_state(state, "docker_build_cache_prune"):
                        self.send_recovery_blocked("docker_build_cache_prune")
                    else:
                        self.send_running_action()
                    return
                operation_id = str(uuid.uuid4())
                transferred = False
                try:
                    fence = ctx.classify_docker_prune_fence(state)
                    if fence.get("kind") != "idle":
                        self.send_running_action()
                        return
                    ctx.write_state(
                        {
                            state_store.DOCKER_PRUNE_FENCE_KEY: state_store.new_docker_prune_fence(
                                operation_id, ctx.utc_now()
                            ),
                            "last_run_at": ctx.utc_now(),
                            "last_status": "running",
                            "last_action": "docker_build_cache_prune",
                            "last_message": _("message.docker_prune_accepted"),
                        }
                    )
                    try:
                        command_id = getattr(self, "active_command_id", None)
                        def run_claimed_prune():
                            if command_id:
                                ctx.update_command(command_id, "running")
                            try:
                                outcome=ctx.run_docker_build_cache_prune_job(operation_id, lock_acquired=True)
                                final_state = ctx.read_state()
                                if command_id:
                                    ctx.update_command(command_id, "terminal", {
                                        "ok": outcome is not False and final_state.get("last_status") == "success",
                                        "message": final_state.get("last_message", ""),
                                    })
                                return {"ok":outcome is not False and final_state.get("last_status")=="success"}
                            except BaseException as exc:
                                action_logging.capture(exc)
                                if command_id:
                                    ctx.update_command(command_id, "terminal", {"ok": False, "message": action_logging.safe_error(exc)})
                                raise
                        start_background(run_claimed_prune)
                        self.command_scheduled = True
                        transferred = True
                    except Exception as exc:
                        action_logging.capture(exc)
                        ctx.transition_docker_prune_fence(
                            operation_id,
                            {"accepted"},
                            "resolution_required",
                            {"context": _("message.docker_prune_thread_failed"), "error": action_logging.safe_error(exc)[:2000]},
                        )
                        raise
                except Exception as exc:
                    action_logging.capture(exc)
                    if self.wants_json():
                        self.send_json({"ok": False, "message": action_logging.safe_error(exc)}, status=500)
                    else:
                        self.send_html(render_page(ctx), status=500)
                    return
                finally:
                    if lock_acquired and not transferred:
                        release_action_slot(ctx, True)
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.docker_prune_started")})
                else:
                    self.send_html(render_page(ctx))
                return

            if route == "/docker-build-cache-prune-resolve":
                ok, state, lock_acquired = reserve_action_slot(ctx, "docker_build_cache_prune_resolve")
                if not ok:
                    self.send_running_action()
                    return
                try:
                    mode = body.get("mode", [""])[0]
                    identity = (
                        body.get("operation_id", [""])[0]
                        if mode == "operation"
                        else body.get("recovery_token", [""])[0]
                    )
                    cleared = ctx.clear_docker_prune_fence(
                        mode,
                        identity,
                        {
                            "last_run_at": ctx.utc_now(),
                            "last_status": "idle",
                            "last_action": "docker_build_cache_prune_resolve",
                            "last_message": _("message.docker_prune_acknowledged"),
                            "last_details": [],
                        },
                    )
                    if cleared is None:
                        if self.wants_json():
                            self.send_json({"ok": False, "message": _("message.docker_prune_acknowledgement_stale")}, status=409)
                        else:
                            self.send_html(render_page(ctx), status=409)
                        return
                finally:
                    release_action_slot(ctx, lock_acquired)
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.docker_prune_acknowledged")})
                else:
                    self.send_html(render_page(ctx))
                return


            if route == "/deleted-devices-preview":
                if not self.start_job(ctx.run_deleted_devices_preview_job, state_updates=state_store.ALL_PREVIEW_CLEAR_UPDATES):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.deleted_devices_check_started")})
                else:
                    self.send_html(render_page(ctx))
                return

            if route == "/retained-devices-preview":
                if not self.start_job(ctx.run_retained_devices_preview_job, state_updates=state_store.ALL_PREVIEW_CLEAR_UPDATES):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.retained_devices_check_started")})
                else:
                    self.send_html(render_page(ctx))
                return

            if route == "/retained-devices-delete":
                if not job_is_running(ctx) and not retained_preview_identity_matches_state(ctx.read_state(), body):
                    self.send_json({"ok": False, "message": _("error.retained_devices_preview_changed")}, status=409)
                    return
                if not self.start_job(ctx.run_retained_devices_delete_job, body):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.retained_devices_delete_started")})
                else:
                    self.send_html(render_page(ctx))
                return


            if route == "/deleted-devices-delete":
                entries = deleted_entries_label_from_state(ctx.read_state())
                if not self.start_job(ctx.run_deleted_devices_delete_job):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.deleted_devices_delete_started", entries=entries)})
                else:
                    self.send_html(render_page(ctx))
                return

            if route == "/deleted-devices-confirm":
                entries = deleted_entries_label_from_state(ctx.read_state(), pending=True)
                if not self.start_job(ctx.run_deleted_devices_confirm_job):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.deleted_devices_cleanup_confirm_started", entries=entries)})
                else:
                    self.send_html(render_page(ctx))
                return

            if route == "/deleted-devices-revert":
                entries = deleted_entries_label_from_state(ctx.read_state(), pending=True)
                if not self.start_job(ctx.run_deleted_devices_revert_job):
                    return
                if self.wants_json():
                    self.send_json({"ok": True, "message": _("message.deleted_devices_cleanup_revert_started", entries=entries)})
                else:
                    self.send_html(render_page(ctx))
                return


            self.send_json({"ok": False, "message": _("error.not_found")}, status=404)

        def log_message(self, format, *args):
            return

    return Handler
