# HA Ops owned browser fixtures and Shared MCP

Cheap prerequisites, API integration and rendered proof are separate selections.
The preflight never opens a browser, starts a harness, stops a supplied PID or
removes its root. Start a harness only when the affected rendered flow needs it.
Use a new primary-GID scratch parent as described in `TESTING.md`, then record
its new child root and the harness tool session:

```sh
ha_ops_fixture_root="$ha_ops_scratch/harness"
TMPDIR="$ha_ops_scratch" python3 "$(pwd)/ha-ops/dev_harness.py" --root "$ha_ops_fixture_root" --port 0 --print-json
```

Keep the process in its owned tool session and save its first printed JSON object
to an owned small file outside the fixture root (`ha_ops_fixture_info`). It binds
PID, root and exact loopback ingress URL. Check only this fixture:

```sh
python3 dev/check_env.py --group browser-fixture --tmp-root "$ha_ops_scratch" \
  --fixture-info "$ha_ops_fixture_info"
```

The check requires Python pins, Git, working Node, `ps` and `lsof`; it verifies
owned process arguments and numeric `lsof -nP` PID/listener binding before bounded ingress state
and shipped bundle GETs. Missing host visibility is NOT READY, never permission
to adopt an unknown listener. It rejects redirects and arbitrary URLs. It does
not establish Shared MCP availability, authentication or rendered behavior.

For rendering, use only Shared Playwright MCP, preserve unrelated sessions and
pages, reuse your owned initial blank, and record session/tab IDs. Open the
printed ingress URL. Pass the affected async `(page) => {...}` script contents
as Shared MCP `browser_run_code` code on that owned page:

- `large-file-preview.mjs`: existing folder selection and confirmation, unchanged
  ordinary index, large-file Change List/Preview/Review, limits and HTTP routing.
  Its POST to `__dev_harness__/large-file-scenario` seeds only this fresh fixture.
- `directional-preview.mjs`, `tracked-structure.mjs` and
  `folder-configuration.mjs`: their respective affected actual Vaadin flows.

`run.mjs`, `backup-continuation.mjs` and `preview-decisions.mjs` retain historical
direct-runtime wrappers; do not launch those wrappers or attach via CDP. Use the
relevant scenario expectations through the owned Shared MCP page instead. Direct
Playwright imports are not a fallback when MCP is unavailable. Backup continuation
checks include refusal/retry/acknowledgement, warning persistence, native badges,
disabled controls and HTTP/WebSocket continuity; preview decisions include
selection, focus, expanded diff continuity and reload-empty decisions.

Preserve screenshots/DOM evidence outside release inputs. Close only owned MCP
tabs and verify `browser_session status`; stop only the harness process whose
ownership you recorded, wait for exit, then verify its exact root identity before
cleanup. An existing supplied fixture stays under its owner's lifecycle control.
No live HA, actual Supervisor/Core/App lifecycle or user Git remote is covered.

## Native local pilot: real Git and Shared MCP

Run the affected App API/real Git integration only when that behavior changes:

```sh
node ha-ops/tests/browser/native-preview.mjs
```

This runner starts the existing temporary ingress-like harness, uses the real
`NativeWorkflow` and ordinary Git index, verifies HTTP/WebSocket command fences,
and removes its owned fixture. It writes runtime, result and cleanup evidence
to the printed evidence directory. It imports no browser runtime and does not
claim rendered coverage. The existing `runtime.mjs` on this host imports direct
Playwright; do not use it as a substitute for Shared Playwright MCP.

For rendered verification, use the explicitly rooted harness above, record its tool session/PID/root and printed base URL, then use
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

Start a fresh explicitly rooted local harness as described above. Populate the printed disposable fixture root with the protected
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
