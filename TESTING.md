# Testing HA Ops

Run commands from the repository root with the dependencies pinned in
`requirements-dev.txt` (pytest 8.4.2 and pytest-xdist 3.8.0).

## Full verification

```sh
python3 -m pytest -n auto ha-ops/tests
```

The pre-push hook runs this entire suite. Focused groups below shorten the
development feedback loop; they do not replace that gate. `-n auto` already
uses the machine's physical CPU count. Workers are separate processes, which
isolates module globals and mocks; each real workflow uses disposable local
Git/config fixtures and fake Supervisor calls, never a live HA installation.

## Selectable groups

Every Python test file belongs to one of these groups. Counts are collected
pytest items including the preview decision guards (1238 total); remaining
`subTest` loops exercise additional cases within some items.

| Group | Files under `ha-ops/tests/` | Items | Coverage |
| --- | --- | ---: | --- |
| Server and workflows | `test_server.py` | 440 | Save/Apply previews, Git branches, conflicts, protected storage, rollback, cleanup, migration, state, transport, UI source contracts, diagnostics, and local harness safety |
| Backups | `test_backup_continuation.py` | 161 | Backup classification and creation policy, real Apply refusal/retry/acknowledgement, crash recovery, and HTTP/WebSocket replay |
| Client commands | `test_client_contract.py` | 24 | Durable command claims, concurrency, preview identities, stale selections, recovery, and client/server boundaries |
| Preview decisions | `test_preview_decisions.py` | 47 | Complete frontend module with inert Lit/Vaadin imports: local edits, content lifetime, synchronous final batches, refusal dismissal, real-operation fences, and native checkbox guards |
| Registry and layout | `test_registry_diff.py`, `test_heap_layout.py` | 10 | Semantic registry diffs, root heap discovery, and rejection of retired layout/settings |
| Native workflow | `test_native_history.py`, `test_native_apply.py`, `test_native_save.py`, `test_native_auth.py`, `test_native_git.py`, `test_native_scope.py`, `test_native_metadata.py`, `test_native_preview.py`, `test_native_workflow.py`, `test_native_ui.py` | 534 | Repository/path framing, confirmed recursive scope, numeric metadata, index/ignore preparation, read-only public Preview, Git intraline byte parsing, page-local file choices and isolated configured SSH identity/fetch and reviewed Save/publication/recovery; isolated local fixtures, no live HA |
| Release safeguards | `test_release_readiness.py`, `test_pre_push_hook.py`, `test_release_script.py` | 22 | Release metadata, historical changelog placement, terminology, hook gate, release classification, tags, and failure rollback |

```sh
# Server and workflows
python3 -m pytest -n auto ha-ops/tests/test_server.py
# Backups
python3 -m pytest -n auto ha-ops/tests/test_backup_continuation.py
# Client commands
python3 -m pytest ha-ops/tests/test_client_contract.py
# Preview decisions (requires Node)
python3 -m pytest ha-ops/tests/test_preview_decisions.py
# Registry and layout
python3 -m pytest ha-ops/tests/test_registry_diff.py ha-ops/tests/test_heap_layout.py
# Native workflow
python3 -m pytest -n auto ha-ops/tests/test_native_history.py ha-ops/tests/test_native_apply.py ha-ops/tests/test_native_save.py ha-ops/tests/test_native_auth.py ha-ops/tests/test_native_git.py ha-ops/tests/test_native_scope.py ha-ops/tests/test_native_metadata.py ha-ops/tests/test_native_preview.py ha-ops/tests/test_native_workflow.py ha-ops/tests/test_native_ui.py
# Release safeguards
python3 -m pytest ha-ops/tests/test_release_readiness.py ha-ops/tests/test_pre_push_hook.py ha-ops/tests/test_release_script.py
```

The smaller groups omit worker startup overhead. Each command can run alone
in a fresh Python process. For narrower iteration, select a class or name:

```sh
# Fast policy matrix without real Git Apply fixtures
python3 -m pytest ha-ops/tests/test_backup_continuation.py::BackupPolicyTests
# Save and Apply behavior inside the larger server group
python3 -m pytest -n auto ha-ops/tests/test_server.py -k 'save or apply'
# One independently collected backup counterexample (quote spaces/brackets)
python3 -m pytest 'ha-ops/tests/test_backup_continuation.py::test_real_retry_rejects_ambiguous_post_creation_inventory_in_either_order[duplicate slug before]'
```

The nine preview decision scenarios run the complete production frontend module
through Node. When Node is unavailable, they explicitly skip; those skips do
not verify frontend behavior. `HA_OPS_FRONTEND_SOURCE` selects a disposable
historical source for regression proof. Inert Lit/Vaadin imports test logic,
so these items do not establish DOM continuity, native focus, or appearance.

The native `ha-ops/tests/browser/native-preview.mjs` preflight covers real Git,
API and WebSocket behavior only. Its actual rendered verification uses Shared
Playwright MCP, following the browser README; the preflight itself opens no browser.

Browser smoke tests are a separate visual layer and are not collected by
pytest. `ha-ops/tests/browser/run.mjs` covers the local client/harness,
`ha-ops/tests/browser/backup-continuation.mjs` covers the backup footer flow,
and `ha-ops/tests/browser/preview-decisions.mjs` covers preview decisions.
See [browser instructions](ha-ops/tests/browser/README.md) for commands and
session behavior. Run the affected browser flow for visual changes; source
contract assertions alone cannot establish rendered behavior.

## Inventory review and parallelism

The October 2026 review covered all eight Python test files and both browser
flows. No test was proven obsolete or redundant, so all scenarios were kept.
An AST comparison found no identical Python test bodies. Similar checks often
cover different boundaries: backup policy classification versus real Apply
effects, source contracts versus rendered browser behavior, and state-store
claims versus HTTP/WebSocket dispatch. Retired layout rejection remains an
active compatibility boundary. The historical 0.8.54 changelog guard still
protects the placement of its correction.

Three slow backup `subTest` loops serialized 55 invalid-inventory cases,
14 ambiguous-created-backup cases, and 12 error-envelope cases into only
three schedulable items. They are now 81 independently collected cases with
the same payload families and assertions. The count rises from 534 to 612
without removing coverage. Each case gets its own temporary Git/config tree;
fixture cleanup also runs if setup fails. Timestamped payloads are built at
execution time and only stable case names enter collection IDs.

Use pytest for this suite: the three matrices are module-level parametrized
tests alongside existing `unittest.TestCase` classes. Pytest parametrization
does not work on `TestCase` methods. Short policy loops remain intact because
splitting them adds collection cost without addressing the measured tail.

## Measuring changes

```sh
python3 -m pytest -n auto ha-ops/tests --durations=15
python3 -m pytest -n auto ha-ops/tests/test_backup_continuation.py \
  -k 'invalid_inventory_families or ambiguous_post_creation or error_response_with_backup_data' \
  --durations=10
```

Compare sequential runs on the same machine, interpreter, worker count, and
command, with no competing test run. Report wall time as well as slow items;
more workers or more cases can increase Git setup and disk contention. The
initial focused comparison with ten workers was 18.22 s before the split and
15.76 s after it (81 scenarios in both). Splitting only the 14-case loop took
20.39 s because the 55-case loop still dominated. These are single-run
measurements, not a guaranteed speedup on other machines. The complete suite
on the same host took 94.25 s before this work and 53.54 s after it, using
`-n auto` with ten workers; compare fresh measurements when evaluating further
changes rather than treating those timings as a performance threshold.

For test maintenance, preserve each safety assertion and scenario until
redundancy is demonstrated at the same boundary. Check stable collection and
run focused groups independently after moving imports or fixtures. Run the
full suite for scheduling/isolation changes, and avoid rerunning it immediately
before an authorized push when the unchanged hook will run the same gate.


## Native display change dependencies

The current intraline/file-choice contour is 140 collected items:

```sh
python3 -m pytest -n auto ha-ops/tests/test_native_preview.py ha-ops/tests/test_native_workflow.py ha-ops/tests/test_native_ui.py ha-ops/tests/test_preview_decisions.py
```

`native_preview` exercises actual host Git, strict porcelain framing/UTF-8,
raw patch fidelity, combined output limits and races across both reads.
`native_workflow` checks exact eligible file/parent metadata associations and
read-only fingerprints. `native_ui` requires Node for the real component's
page-local choice lifecycle and synthetic-disabled-event guards. The existing
preview decision module checks adjacent legacy client behavior with inert
Lit/Vaadin imports. These logic checks do not replace the Shared MCP rendered
native flow documented in the browser README. Node/Git unavailability is an
explicit unverified environment, not a successful visual or integration check.
Select one integration owner for this final affected matrix; broaden when
common command/transport dependencies actually change. Collection counts above
were checked with `--collect-only`; collection does not execute the full suite.


## Native SSH adapter dependencies

The configured SSH slice adds 50 own-key authentication tests and one native
runner environment regression. It uses installed `ssh-keygen`, `/usr/bin/ssh`
and Git; no daemon, network connection or package installation is required.
Tests generate and remove only disposable fixture keys. A trusted local SSH
bridge parses the selected own key and executes real `git upload-pack`; this
proves object transfer and framing, not encrypted authentication/host handshake.
`ssh -G` reads only explicit disposable key/trust configuration for its proof.

Because this slice changes the common NativeGit environment and AppContext
wiring, the designated final integration owner runs `test_native_git.py`,
`test_native_auth.py`, `test_native_workflow.py`, `test_native_preview.py`,
`test_native_ui.py`, `test_client_contract.py`, `test_preview_decisions.py`,
then only the three
`test_server.py` selectors matching `default_app_context or git_access_snapshot`.
This is 236 affected native + 24 client + 47 adjacent-preview + 3 server items.
The 137 scope/metadata tests prove no Git/process use and their production
modules are unchanged, so this slice intentionally omits them. Broaden
only for a changed dependency or a finding; this affected matrix does not claim
full-repository execution. Collection above was refreshed without running all
1,077 tests. HTTPS, native Preview, lock/replay and unchanged legacy key helpers
remain part of the compatibility proof.


## Reviewed native Save dependencies

`test_native_save.py` adds 62 disposable-bare-remote and strict protocol cases for selected-only
content/metadata, atomic controls/exclusions, no-write Review, parent choices,
large/binary/deleted files, normalized Git modes, lease/ancestry races, exact
owner/readiness fencing, replay, startup gaps, rollback and uncertain Inspect.
The actual HTTP lease-race case proves a strictly qualified local stale-lease
rejection restores the owned index/ref and permits Refresh/new Review; malformed
or remote-rejected porcelain, transport failures and unobserved pushes do not.
Save cases also guard canonical accepted claims, prepared/tracking/configuration
freshness after network waits and durable phases, unknown operation-ref CAS,
opaque-name exclusion preservation and idempotent own partial finalization.
First/final/Inspect actual transport tuples must match the bound route before
network calls. Unknown ref collisions and unprovable ref-creation crash gaps
remain preserved/fenced through explicit local Inspect.
`test_native_preview.py` additionally guards unchanged-file index fingerprints
with Git's auto-refresh disabled. The original scope/metadata consumer guards
explicitly allow the approved Save adapter; their read-only/schema tests remain.

This story changes common `state.py`, public HTTP/WebSocket commands, startup,
NativeGit and rendered UI. One designated integration owner therefore runs the
full 1,140-item repository suite once after sealing, plus the actual Shared MCP
Save flow. Developer iteration uses focused Save/client/UI/preview checks;
collection-only counts do not claim full execution. Do not duplicate the entire
matrix immediately before that final owner gate.


## Native ordinary Apply dependencies

`test_native_apply.py` has 51 isolated Git/mount/fake-Supervisor cases. It covers
immutable live-to-Git patches, compatible edits, file/parent delta groups,
required creation metadata, additions/deletions, raw snapshots, explicit rollback,
unknown children/inodes/refs, capacity/backup admission, source lifecycle policy,
phase/generation fencing, startup and exact native WebSocket revision baselines.
The raw snapshot allowance is private to exact hash-object/cat-file blob commands:
8 MiB per file, 16 MiB aggregate before/target sets; normal 1 MiB command/policy
bounds remain. Each metadata/live volume reserves file+parent blocks/inodes.

Create a fresh `mktemp`-owned scratch parent and set its primary group before
creating fixtures. Scope `TMPDIR` to the test process and keep pytest's basetemp
in a child directory; write the log outside the scratch parent:

```sh
ha_ops_scratch="$(mktemp -d "${TMPDIR:-/tmp}/ha-ops-tests.XXXXXX")"
ha_ops_log="$(mktemp "${TMPDIR:-/tmp}/ha-ops-test-log.XXXXXX")"
chgrp "$(id -g)" "$ha_ops_scratch"
TMPDIR="$ha_ops_scratch" python3 -m pytest -p no:cacheprovider \
  --basetemp="$ha_ops_scratch/pytest" ha-ops/tests/test_native_apply.py >"$ha_ops_log" 2>&1
```

After the process exits, record its status and retain the external log. Verify
that the scratch path still identifies the exact directory you created and own,
then remove only that scratch parent and its fixture children. Do not clean a
shared pytest or temporary root. Changes touch common NativeGit, State and
HTTP/WebSocket startup/locking, so the designated integration owner runs the full
repository once after seal, with actual Shared MCP ordinary/creation rollback
and two-tab checks. Developer runs focused checks only. Core-stop/restart,
`.storage`, App-service mounts and real M27 ingress qualification stay disabled.

Correction guards recheck full file bytes/attributes/inodes and safe parents after
waits immediately before rollback rename/unlink/attribute effects; mkdir identity
is captured before a guard wait. Worker version, fresh capacity/limits and pinned
effective lifecycle policy remain fenced. Generic effectful client matrices give
native recovery commands their valid original Apply owner and exact payload.

After-capacity freshness regressions mutate the pinned preparation, current
deletion limit, effective lifecycle policy or worker version at the final returned
capacity boundary. Pure capacity sampling has no nested guard; admission always
finishes with a capacity-free fresh authority check before target effects.


## Reachable history and exact Restore dependencies

`test_native_history.py` covers disposable real root/merge/paged histories, exact
reachable commit filtering, scoped private/unsupported paths, no-write browsing,
same-commit metadata, raw binary/CRLF/EOL-filter behavior, metadata-only changes,
creation/shared parents/deletion, strict stale selected/parent inputs, after-wait
authority, partial known outputs, one-use/cross-review authority, restart, HA
validation/reload failures and explicit rollback. `test_native_ui.py` also checks
history/Restore selection and stale asynchronous review lifetime through the
production component methods. Rendered Shared MCP evidence is still required.

Use the owned primary-GID scratch/TMPDIR setup above. Developer iteration runs
focused history/UI cases and changed shared Apply guards. One designated final
integration owner runs the complete repository suite once after the sealed
snapshot, plus actual Vaadin History, Restore Preview/confirmation/cancel and
validation-failure/explicit-rollback flows. Other reviewers use focused probes.

This macOS sandbox silently strips requested set-GID bits, even for the current
UID/primary GID. The special-mode regression requires either exact successful
readback or refusal with known-output explicit rollback; it never treats stripped
bits as exact success. Supported numeric modes and raw-byte replacement are
verified locally. Deployed Linux special-mode success remains unqualified; do
not provision a VM or change privilege to satisfy this host-only test.


The History/Restore transport regression starts an owned `127.0.0.1:0` Python
HTTP server and always shuts it down. It uses the production handler with real
Git/live fixtures, never production HA. A sandbox that blocks local socket bind
must run these tests through the approved host/elevated local-network context;
a bind permission error is unverified environment, not a successful HTTP proof.
One class-level envelope probe covers every supported native WebSocket command's
HTTP route, and two complete Restore failure/rollback cases cover direct and
ingress-prefixed endpoints. This protects route registration as new native
commands are added.

The initial sealed complete gate executed 1,235 cases: 1,234 passed and one
metadata consumer-allowlist case failed. Initial final-bundle rendered checks
passed, but direct HTTP probes exposed the missing three route registrations.
Correction verification therefore targets `test_native_history.py`,
`test_native_metadata.py`, `test_client_contract.py` and existing server
HTTP/ingress/envelope selectors. Reuse the initial unchanged executor/UI/full
coverage; do not repeat the entire suite solely for the route tuple and the
approved metadata consumer-set correction. New collection is 1,238 cases.
