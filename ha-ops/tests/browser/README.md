# HA Ops local browser smoke

Run:

```bash
PLAYWRIGHT_SHARED_ROOT=/Users/purportex/Applications/Playwright node ha-ops/tests/browser/run.mjs
```

The runner starts `ha-ops/dev_harness.py` on `127.0.0.1` with an ingress-like
base URL, temporary `data/`, `homeassistant/`, `addon_configs/`, a fake Git
remote, and a fake Supervisor. Scenarios use HA Ops host-level test IDs and
accessible names to cover Lit/Vaadin bootstrap, WebSocket preview submission,
state revision replay, reconnect, lazy per-file `diff-get`, debug snapshot
redaction, disabled/running UI, mobile layout, and HTTP dispatch when WebSocket
is unavailable before send.

Out of scope for this smoke: real Supervisor ingress proxying, live Home
Assistant backups, Core restart/reload, App lifecycle changes, and writes to
the real HA config or user Git remotes.

## Backup continuation flow

Run the focused visible-browser flow with the shared Playwright runtime:

```bash
/Users/purportex/Applications/Playwright/bin/playwright-node ha-ops/tests/browser/backup-continuation.mjs
```

It uses the shared persistent Chrome profile, preserves existing pages, and
closes only its recorded task-owned tabs and temporary harness after inspection,
while preserving existing pages and the browser profile. Ownership is recorded
before querying tab IDs. Initialization or tab-close failures still stop the owned
harness and attempt cleanup of every acquired tab independently. Cleanup failures
produce a nonzero exit and details in `cleanup.json`; the exact temporary fixture
root is removed only after the owned harness exits. Browser/page/session acquisition,
identity queries, fixture requests and teardown have bounded waits. Late owned
page/session replies are cleaned during a one-second grace. An unresolved reply
after grace records `pendingOperations` and `cleanupIncomplete` and fails the run;
it never claims complete cleanup or closes the shared browser context. If that profile
is already running with CDP enabled, set `HA_OPS_BROWSER_CDP_URL` to its local
endpoint. Screenshots and DOM evidence are written to the temporary directory printed
by the runner (override with `HA_OPS_BROWSER_ARTIFACTS_DIR`). The fixture simulates missing/stale/fresh policy
results and configured freshness limits; the real backup gate and Apply job are covered by
`test_backup_continuation.py` using temporary local Git/config fixtures.

The browser flow verifies all four status/version/backup badge sites through their
native Vaadin shadow roots: original title-row geometry, distinct version tints,
HA theme inheritance, severity changes, literal labels, desktop/mobile bounds,
and forced colors. Explicit HA dark variables are changed after mounting. Set
`HA_OPS_BROWSER_BUNDLE_OVERRIDE` and optional `HA_OPS_BROWSER_CSS_OVERRIDE` to
serve disposable historical assets for regression proof without editing App files.

The browser flow exercises refusal, normal Retry, fresh Retry, and one-attempt
acknowledgement over WebSocket and HTTP fallback, plus retained decisions,
visible WARNING after reload and in a new tab without actionable continuation,
connection blocking, native Vaadin badge/controls, footer layout, and disabled
styles. It makes no live Supervisor or user Git remote calls.

## Preview decision continuity

Run the focused rendered regression with the shared Playwright runtime:

```bash
/Users/purportex/Applications/Playwright/bin/playwright-node ha-ops/tests/browser/preview-decisions.mjs
```

The flow covers Apply and Save selection and HA/Git choices over WebSocket and
HTTP, mounted expanded diff continuity, mutation fencing, focus settlement and
content invalidation. It uses disposable local fixtures and the shipped static
bundle. Set `HA_OPS_BROWSER_CDP_URL` to reuse an already running shared browser.
It preserves existing pages and leaves the temporary harness and browser open.
Screenshots and DOM evidence go to the printed temporary directory; override
it with `HA_OPS_BROWSER_ARTIFACTS_DIR`. `HA_OPS_BROWSER_BUNDLE_OVERRIDE` serves a
disposable historical bundle for regression proof without changing App files.

The separate `test_preview_decisions.py` group runs nine complete-module Node
scenarios with inert Lit/Vaadin imports. It explicitly skips when Node is
unavailable and does not replace this rendered flow. Use
`HA_OPS_FRONTEND_SOURCE` to select a disposable historical source for those
logic regressions.

The decision runner uses fresh disposable previews and the shipped static bundle.
It verifies local native checkbox and HA/Git controls, immediate Confirm state,
zero edit dispatch or transport, retained expanded semantic/raw diff nodes,
two-axis scroll, keyboard focus and Save subject, reload-empty decisions, and
one complete final Apply/Save batch over WebSocket and HTTP. Real final commands
are held by the local harness to inspect mounted disabled review content.

The backup runner verifies mounted local review through a typed refusal,
local-edit dismissal, empty reload decisions with no actionable old continuation,
normal Retry, fresh Retry and acknowledgement. Existing shared pages and profile
are retained. Each runner records its exact harness PID/root and page ownership
in `runtime.json`; preserve evidence before stopping only its recorded fixture.

## Native local pilot: real Git and Shared MCP

Run the actual App API/real Git fixture preflight:

```sh
node ha-ops/tests/browser/native-preview.mjs
```

This runner starts the existing temporary ingress-like harness, uses the real
`NativeWorkflow` and ordinary Git index, verifies HTTP/WebSocket command fences,
and removes its owned fixture. It writes runtime, result and cleanup evidence
to the printed evidence directory. It imports no browser runtime and does not
claim rendered coverage. The existing `runtime.mjs` on this host imports direct
Playwright; do not use it as a substitute for Shared Playwright MCP.

For rendered verification, start `python3 ha-ops/dev_harness.py --port 0
--print-json`, record its tool session/PID/root and printed base URL, then use
Shared Playwright MCP in headless mode. Reuse the MCP-owned initial blank and
record session/tab IDs. Open only the task's fixture URL and perform:

1. Verify unconfirmed selection and both disabled Preview actions. Refresh Git
   Source in Tracked Structure.
2. Expand `homeassistant`, check its recursive checkbox, then uncheck the inherited
   `.storage` checkbox. Verify the parent becomes mixed and child is unchecked.
   Confirm Selection and review the exact include/exclude configuration.
3. Run Preview HA to Git or Preview Git to HA. Open one file, then expand its
   raw patch and inspect actual Git source/live
   changes, full source OID, numeric UID/GID/four-digit modes, and unavailable
   historical metadata. Confirm native output creates no legacy approval paths.
4. Change a folder draft: the result clears and Preview disables until Confirm.
   Reload, open a second owned tab, and reconnect: confirmed configuration stays;
   rendered results remain blank until a new explicit Preview.
5. POST `{action:"native_prepare",gate:"running"}` to the harness-only
   `__dev_harness__/arm` endpoint, then start Refresh in the first tab without
   awaiting its completion. Both tabs must disable conflicting native controls.
   Direct HTTP and WebSocket native commands must refuse while it is held.
   POST the same object to `__dev_harness__/release` within the 30-second gate.
   The gate delays the real adapter; it never fabricates a native result.
6. Inspect screenshots/DOM at desktop and 390-pixel mobile width. Disabled
   Vaadin buttons use pale gray fill, muted text and a muted border. Raw patch
   markup must remain literal text.

Finish only owned MCP tabs, verify closure with `browser_session status`, then
stop only the recorded harness process and confirm its owned temporary root was
removed. Preserve screenshots and result evidence outside release inputs.
No live HA, real credentials, production network, App image qualification or
native Save/Apply is covered by this local pilot.

## Directional Preview and Apply log

Start a fresh local harness with `python3 ha-ops/dev_harness.py --port 0
--print-json`. Populate the printed disposable fixture root with the protected
folder and 36 empty directories before opening its ingress URL in an owned
Shared Playwright MCP tab.

```sh
mkdir "$fixture_root/homeassistant/.cloud"
for index in $(seq -w 1 36); do
  mkdir "$fixture_root/homeassistant/scroll-proof-$index"
done
```

Use the harness JSON `root` value for `fixture_root`.
Pass the contents of [directional-preview.mjs](directional-preview.mjs) as the
`code` argument to `browser_run_code`. This test accepts a loopback harness
with the development diagnostics endpoint.

The test uses the shipped App and its disposable Git and YAML fixtures. It
checks disabled Preview actions and their warning, one-level Tree Grid requests
virtual scrolling and draft retention on refresh, separate Preview directions,
one-file lazy diff, numeric metadata, selection by keyboard, cancellation,
History invalidation of Apply Review, and a single recovery link before validation
that remains after Apply and same-page reconnect. The harness Supervisor is
simulated. Shut down only the harness you started and close only your owned
MCP tabs.

### Native intraline and local file choices

Use the same actual App + Shared MCP flow above. Extend only the owned disposable
fixture with a line containing several separated edits, literal script/marker
text, valid same-source numeric metadata for a metadata-only file, and deleted,
binary, new and unchanged files. Refresh source and confirm the folder scope.

Verify eligible changed rows remain visible, including changes to metadata
with empty content patches.
Git intraline fragments must show several added/removed spans without executing
markup; binary/newline-only/unsupported presentation must retain an honest raw
patch fallback. The single **Git patch** view has its Wrap/Unwrap button beside
the heading and a separate Before/After note for missing final line breaks.
Inspect verified numeric transitions on collapsed rows; unavailable history must
not claim a permissions change. Known changed folders have independent metadata
choices without a content disclosure or implicit changes to their descendants.

All **Include preview file path** controls start unchecked. Choose a content-changing
file and a metadata-only file: inspect the local selected count, unchanged folder
configuration, unchanged empty legacy approval paths, and zero HTTP/WebSocket
traffic from those toggles. Evidence is never filtered by file choice. Test a
synthetic change against a disabled checkbox: it must restore its prior value.
Reload/new tab/reconnect and new/failed Preview must clear choices; unrelated
baseline updates retain them. Inspect actual native file rows at desktop/mobile
and with inherited HA dark variables. Choices authorize no Save/Apply operation.


### Reviewed native Save and uncertain publication

Use only the existing disposable main App harness and Shared Playwright MCP.
Confirm include `homeassistant`, exclude none; leave one **eligible displayed**
file unchecked. Preview, select another file, Review Save, inspect exact patches,
file attributes and control documents. Parent attributes and a changed folder /
index-exclusion group require their own initially-unchecked acknowledgements.
Confirm Save in the separate Vaadin dialog. Inspect the actual local bare remote:
C has sole parent R, only chosen files/controls changed, and the unchecked live
change remains live and unsaved. Following Preview must still show that change.

Change a selected live file after Review and confirm: Save must refuse before
staging/publication and clear the nonce. Reload/new tab/reconnect must show no
old review/approval. Inspect desktop/mobile light/dark review content and native
strong-disabled styling. A duplicate command response is diagnostic only; the
UI must not assume a new review payload or retry publication.

The trusted fixture gate can hold `action:native_save, gate:pushing` through
`__dev_harness__/arm` / `release`; release within its 30-second timeout. A
second owned tab must show all native mutations and Inspect disabled, while a
direct competing HTTP/WebSocket command refuses. The separate fixture gate
`action:native_save, gate:lost-response` injects one error **after real local
remote acceptance**. This is scheduling/failure injection, not fake Save data.
After the fence appears, explicit **Inspect Save publication** observes C and
finalizes without another push. Inspect while another Inspector runs is disabled
in every tab. Preserve operation uncertainty when the remote is R/other/unknown;
never test against a real user remote or substitute a retry for inspection.


### Native ordinary Apply

Use only the owned disposable harness and Shared MCP. Refresh/confirm folders,
Preview, choose ordinary HA files and Review Apply. Verify the live-to-Git raw
patch, separate file and parent attribute groups, initially unapproved required
creation groups and typed backup warnings. Confirm only after explicit groups.
Arm `native_apply/fail-validation` through the existing fixture arm route to
return one failure from the actual main core-check adapter; rollback then uses
the configured main rollback reload policy. No actual HA endpoint is contacted.
Check a compatible post-review append and 0640 survive Apply and are restored by
explicit Roll Back, with omitted eligible paths and ordinary index unchanged.
Also select a source-only file with manifest creation/parent attributes plus a
live-only deletion: rollback removes only the owned empty new parents and
restores exact deleted-file prewrite bytes/attributes. Unknown children/inodes
remain fenced. Hold `native_apply/before_live_write` for two-tab disabled/API
claim checks. Review must survive ordinary unlocked-state updates without
automatic replay; real reload/reconnect must clear its authority.

`.storage`, Core stop/restart and App-service paths remain unqualified/disabled.
Do not substitute fake native result projection or direct Playwright/CDP. Record
owned PID/root/session/tab IDs and close only those resources after proof.
