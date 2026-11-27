# Native-only public Git switch

The main workflow and user-approved Actions IDs retirement are implemented
locally. Native Git is the sole public Git workflow. Useful retired converter
code/tests are preserved as an inert, nonshipped [archive](../archive/actions-ids/README.md).
Device replacement resilience is a separate deferred Backlog item 7; no such
conversion feature is implemented here. Independent final review still gates
acceptance. Task 6 remains IN_PROGRESS; no release/deployed activation is claimed.

## Public boundary

The existing `native_*` commands are the only main Git workflow. Their HTTP,
WebSocket, ingress, durable claim, run lock and reviewed Save/Apply/exact Restore
engines are reused. A retired request is rejected before a claim, state change,
legacy callback or job scheduling, including old IDs and generations. It is
never translated into a new approval. Unknown endpoints remain 404.

| Retired contour | Result / replacement |
| --- | --- |
| `preview`, `save_preview`, `apply`, `save`, `reset_git_state`, `rollback` | 410; use native source preparation, Preview, reviewed Save/Apply or exact Restore |
| `resolve_conflict`, `approve_save_conflicts`, `addons`, `include_redundant_data` | 410; no legacy conflict, managed-target or redundant-export workflow |
| `acknowledge_recovery`, `retry_interrupted_save` | 410; retired evidence cannot become native recovery authority |
| `internal_ids_preview`, `internal_ids_diff_get`, `select_internal_ids`, `internal_ids_migrate` | 410; Actions IDs and its checkout commit/push writer are retired; future conversion is separate |
| `diff_get`, `conflict_diff_get` | 410; native scoped/raw history and preview remain current |
| `clear_preview` with save/apply/invalid direction | Refuse before claim; retained-device cancellation remains available |

Opening state/replay/debug no longer reads an old checkout manifest, release
inventory or managed Git targets. Vaadin mounts the native Git card, shared
status/log/version, key setup and unrelated registry/MQTT/disk/Docker tools.
Old main Git cards, legacy preview custom elements, managed targets, snapshots,
conflict/retry actions and the Actions IDs area are removed. Disabled styles and native lifecycle,
review expiration and explicit recovery controls remain intact.

## Caller removal and preserved dependencies

Legacy main jobs, their typed backup-continuation/outcome adapters, sync/release
AppContext wrappers, old interrupted Git inspectors and server dynamic execution
exports are removed. Retained jobs receive the existing AppContext directly;
they no longer eagerly bind dozens of dead callbacks. `add_detail` retains its
ordinary shared implementation without the removed preview-progress type.

The final production callers were cut before removing `conflicts.py`,
`releases.py`, `sync.py`, `storage_managed.py`, `heap_fingerprint.py`, `targets.py`
and `diff_split.py`; the approved tool removal also cuts
`internal_id_migration.py`, `git_ops.py` and their last context/job/legacy SSH
writer adapters. The shared `manifest.py` retains only the Home Assistant
lifecycle-policy adapter used by native Apply/Restore. Native engines, shared backup/capacity/lifecycle policies,
Core validation/reload, persistent auth and registry-owned rollback storage
remain. The retired converter, adapters, tests and unsafe publication reference are
retained only as `.py.txt` under the repository archive, outside the App build
context, with exact baseline provenance/hashes and explicit reuse limitations.

Optional deleted-device history now reads only the fixed
`homeassistant/.storage/core.device_registry` history through external NativeGit
metadata and a pinned prepared source. Log/blob reads retain existing bounds;
prepared/index/configuration authority is rechecked after waits. An unavailable,
oversized or changed source withholds enrichment and reports its unavailability
without blocking the live registry check. Successful provenance names its exact
commit and fixed source path. No checkout, HEAD guessing or live/index/ref write
is introduced.

## Startup and evidence

Shared startup repair expires only positively identified retired command
execution and old Save-push-retry authority. It retains the exact previous state
in inert `retired_git_evidence`, terminalizes retired in-flight records and
persists a generation above old claims before admitting fresh commands. It
never inspects, retries or discards the old checkout, commits, refs or releases.
Native Save/Apply including Restore, registry, Docker and unknown recovery
fences remain authoritative; transient display clearing does not release them.
Pending registry confirmation also blocks new native preparation/review/Save/
Apply before adapter effects. Residue from the earlier admission gap may contain
both native and registry fences: only the original owner's existing Inspect
(native Save) or Inspect/Roll Back/Leave (native Apply/Restore) remains admitted
through current operation-ID/generation and engine freshness/output checks.
This permits explicit resolution without an automatic rollback/replay or a
blanket prefix exception. Dual-service deployed behavior is not qualified here.

Standalone Docker uncertainty is also authoritative independently of
`active_operation`: valid accepted/dispatching/resolution-required fences and
all corrupt non-null values block every new native claim and admission, including
folders. `None` alone is idle. Original owner-matched native recovery remains
subject to its existing ID/generation/engine guards; the Docker worker and exact
explicit Docker resolution path are unchanged. State/replay diagnostics remain
available, and even a falsy corrupt field projects as a recovery fence.

The first independent contract/archive and selected integration reviews were
clean, but adverse probes exposed five cases of this Docker admission class,
including retired Save expiration leaving a standalone Docker fence. The helper
omission predated this cutover; it violated the accepted mutual-fence guarantee.
Correction 1 integrates those probes and class/nearest controls. Final independent
correction acceptance is still required; no engine or browser matrix was repeated.


This does not activate the 3.x destructive transition. Current 2.x retains its
existing registry/Docker repair boundary; completed 3.x retains its existing
direct reconciliation, with no newly introduced automatic registry restore.
The already audited future-version cleanup still applies only to proven private
legacy repo/work/releases/diff/native/state roots under its version, ownership,
mount and durable-phase guards. No physical runtime resources or remote branches
were deleted by source retirement. Linux/image, old-container trust handoff and
M02/M05/M22/M27 qualification remain open.

## Evidence and limits

An early actual local App checkpoint passed native Refresh, folder confirmation,
Preview/intraline/file choice, Review Save, History/raw diff, exact Restore review
and injected explicit native recovery rendering/operation identity. No Save,
Apply or publication effect was confirmed there. Unrelated tools and pale-gray
disabled controls were present. Subsequent inactive-class/helper deletion has
exact source-contour equivalence evidence for the native component, active
parent template, critical styles and state transport; only retired transport
branches changed. The rebuilt bundle uses the existing pinned dependencies.

Focused real AppContext proof also exercised native Apply, injected HA validation
failure, Inspect and explicit rollback with live/index/omitted-file invariants.
Selected public tool, startup-authority, fixed-history, transport/redaction and
structural contracts pass locally. Unchanged native byte/metadata/race, auth and
transition evidence is reused. No blanket module, full repository or browser
matrix was repeated. A second small affected Shared MCP check confirms Actions IDs is absent while
native setup and standalone tools remain visible. Earlier native main-flow and
recovery rendering is reused through unchanged active-contour proof. Independent
final reviewers determine acceptance; this document does not preclaim it.
