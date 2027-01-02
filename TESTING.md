# Testing HA Ops

## Complete release runner

The complete command and structured input are documented in
[`docs/release-runner.md`](docs/release-runner.md). Its focused production-method
and disposable real-Git/API proofs are `ha-ops/tests/test_release_orchestrator.py`.
Use the fresh primary-GID scratch and protected-runner procedure below with
`native-files` and `node` readiness. The complete/successor/pending controls run
the actual publisher, local hooks, shared metadata and release policy. GitHub
observations and hook CI responses are controlled. Most state-machine cases
also control only the exact repeated qualification/readiness child argv; the
actual qualification method still owns scratch, records outcomes and propagates
failure. Unexpected commands delegate to the real interpreter. Interruption tests
cover archival/activation, metadata writes/commit, local annotation, each push
and final receipt. Cleanup tests use actual local/remote refs and expected-old
leases. No production fixture switch or publication bypass exists.

`test_real_git_complete_release_and_repeat_no_effect` retains and counts the real
two prerequisite subprocesses, protected qualification pytest, and readiness
pytest on all three native pushes. Nonzero qualification/prerequisite and hook
controls prove failure propagation and no later publication. Separate hook and
readiness modules retain their actual execution coverage. Other cases exercise
their original lost-response, interruption, rerun, malformed-report, scope,
metadata-rebind and tag-barrier assertions with independent writable Git state.
The fixture/control isolation proof mutates one repository/index/refs/remote/
journal/control without changing the other; no shared writable template or
persistent success cache is used. Before/after performance comparisons retain
the exact original node IDs, interpreter and worker count; new boundary/isolation
proofs are timed separately.

`test_release_auth.py` exercises private token-file/format/precedence and lazy
entrypoint boundaries. Release API fixtures isolate HOME and credentials and
copy the shared loader; they never read the real user token file.

Changed legacy helpers additionally select `ReleaseScriptTests`, `ReleaseCITests`
and `PublicationStatusTests` in `test_release_script.py`, `test_github_release.py`,
`PrePushHookTests` in `test_pre_push_hook.py`, and `test_release_readiness.py`.
`RateAwareCITests` additionally exercises actual urllib success/error headers
with a fake wall/monotonic clock: cost-aware pacing, partial-observation restart,
rate/permission distinction and original deadline enforcement. No live quota
exhaustion experiment is needed.
The required CI wrapper job invokes `dev/release_fixture_checks.py` against the
trusted push-before or PR-base commit and checked-out HEAD. Shared release,
workflow, fixture, runner or dependency changes select the fixed complete release
test group (orchestrator, release script, GitHub, hook, readiness, auth and selector
modules); unavailable bases select it conservatively. It is intentionally CI-only:
local qualification and pre-push retain finite focused children. Valid branch
metadata uses the topology job's full product suite through the same protected,
fixed-config helper instead of duplicating it.
Both selections reject external pytest overrides and use a private minimal
pytest config so repository addopts cannot trim collection; its nonzero exit
fails the job. The exact current source profile also pins the selector Git blob,
including every byte, while preserving historical workflow qualification.
The full suite remains a final metadata CI requirement. Fixture success does not
authorize skipping hosted exact-ref CI or draft-visible predecessor qualification.

Hosted recovery proofs additionally exercise installation-token listing without
user permissions metadata, public exact run/attempt/jobs fingerprints, freshness
and rerun refusal, pre-effect raw-byte coordinator CAS/archive/rebind, and an
isolated real-Git bootstrap with lost-response reconciliation. The original
failed-tag checkpoint stays byte-identical while public proof is missing; the
vertical fixture then completes the ordinary successor receipt with no local
token. Actual hosted installation-token behavior remains a rollout gate.

Run commands from the repository root with the dependencies pinned in
`requirements-dev.txt` (pytest 8.4.2 and pytest-xdist 3.8.0).

CI HTTP-count proofs use the actual publisher/gate and Runner CI methods with
only HTTP/source boundaries controlled. They retain fresh latest/direct reads,
prove terminal-Job reuse and invalidation, and keep standalone hook/child checks
independent. The same publisher scenario retains two Release GETs and one POST.

## Release subject admission

`release-metadata.py` extracts the first effective title using the established
outer/bullet-prefix stripping, then accepts the entire title at up to72 Unicode
code points. Longer fresh input refuses with its length, the72 limit and rephrase
guidance; no helper truncates a newly admitted title. A newly submitted shorter
title is valid even when it is a prefix of a rejected title. Later bullets do
not become the title. Other existing note/schema policies remain in force.

Select `shared_subject`, `subject_length72`, `subject_rejection_early` and
`legacy_revalidates` in `test_release_script.py`, and `oversized_direct`,
`historical_long` and `structured_subject` in `test_release_orchestrator.py`.
The real-Git ingress regression checks pristine/existing publication storage,
release bytes/modes, raw index, HEAD/refs and transient auth/network/stage/reset/
temp/copy effect markers. Legacy input is collected once in shell memory before
publication storage/lock/authentication, with strict revalidation at its internal
handoff and direct metadata commit. Piped final y/N remains available.
Historical journal observations retain structural/digest/receipt validation;
only explicitly named already-issued commit identity reconstruction preserves
legacy truncation. Historical business-note immutability is unchanged, and old
notes do not grant fresh admission. Direct Runner proof snapshots after its
existing constructor; public CLI proof owns the no-storage-before-admission
boundary. Reuse unchanged publisher guards and one ordinary real-Git complete/
repeat control; broad release-tool execution belongs to the existing main CI
group rather than a local full-module/full-product run.

## Publication hook and verification selection

```sh
python3 -m pytest -n auto ha-ops/tests
```

GitHub Actions runs the complete selection once on the final release metadata
commit. The pre-push hook, implementation commit CI and tag CI run focused
release-readiness checks. For an explicitly requested local full run,
`release-proof.py` adds
`-o cache_dir=<private-Git-directory>/ha-ops-release-proof/ha-ops-pytest-cache`.
Generated cache stays outside observed source; existing nested `.pytest_cache`
and `.git` inputs remain fingerprinted.

`release-proof.py` may reuse one successful local run for unchanged current-main
inputs when invoked explicitly. Origin, ref, metadata and exact CI guards
always run first in the publication hook. Evidence
is local, trusted same-user state under owned mode-0700 per-worktree Git storage.
A kernel lock serializes lookup, invalidation, execution and atomic publication;
it is released on process exit. Unsafe/unavailable storage or locking rejects
before execution. Before each executed suite, prior evidence is revoked; failed
or interrupted runs cannot leave their predecessor reusable.

Identity covers commit/tree/index, actual worktree bytes and modes (including
ignored inputs), supported in-root file symlinks such as esbuild, runtime and
installed code including ordinary sourceless `.pyc`, selected nonsecret
environment values, temporary-directory identity/ownership/mode, effective
whitespace attributes and relevant Git configuration. Before/after mutation
witnesses fence concurrent edits and change-and-restore. Only real Git storage,
root `.git`, generated `__pycache__` and audit outputs are excluded. External or
unsupported links/files, editable packages, active `.pth` startup paths and
source/code-loading/selection overrides decline reuse. Inherited `GIT_*`
controls decline reuse except `GIT_EXEC_PATH` and `GIT_PREFIX`; Git helper
bytes are included when `GIT_EXEC_PATH` is present.

Prepare a clean venv outside the repository with
`python3 -m venv --without-pip <venv>`, install `requirements-dev.txt` using an
existing installer targeting that interpreter (for example modern pip's
`--python <venv>/bin/python3`), then activate it before publishing. The hook never
installs dependencies. Keep tool-injected Git settings intact; unsupported
contexts execute the full argv without recording reusable success.
Inherited `PYTEST_ADDOPTS` can still alter pytest's actual selection: clear test
selection overrides before publication. A deliberately reduced run never
creates reusable full-suite evidence.

For corrupt evidence, retry to run the suite again. For unsafe storage/locking,
inspect ownership, permissions and path types in this checkout's private Git
directory and repair the known cause before retrying; do not remove an active
lock or change tool-injected configuration to force reuse. Receipts are not
protection against owners who can edit hooks, nor a hermetic machine snapshot.

For local development, review and commit, select proofs from acceptance criteria, failure
class and changed dependencies under the global verification policy; reuse
applicable recorded evidence. A full run needs an explicit impact reason. `-n auto` already
uses the machine's physical CPU count. Workers are separate processes, which
isolates module globals and mocks; each real workflow uses disposable local
Git/config fixtures and fake Supervisor calls, never a live HA installation.

Saved-publication observation regressions snapshot raw index/HEAD, all refs,
stash, config and tracked/untracked/ignored bytes/modes across dirty descendant,
detached and independently moved local-tag checkouts. `./publish-release observe`
is one-shot saved-attempt diagnostics, never a successful publication claim.

## Operational action diagnostics

Operational HTTP, WebSocket, direct recovery and background work share the
standard `logging` action context. Check one intent, sparse semantic milestones
and the owning terminal result, including caught job failures. Queue acceptance
is not completion. Canonical history is immediate; external stdout uses one bounded
standard-library queue/listener and never gates business work. Queue saturation
reports an observable omitted-output count, and shutdown/observation never waits
unboundedly for a stalled sink. Error trees retain bounded registered application frames and
cause/context relationships; raw exception text, arguments, source and provider
streams must stay absent from stdout, stored history, responses and the Log.

`test_jobs.py` exercises the protected HTTP boundary, ingress prefixes, quiet
polls, manual status reads, all background job families and thread authority
isolation. `test_state.py` checks atomic bounded history, sink failure, typed
reprojection and malformed/cyclic metadata. The existing server, native Save,
encryption, Apply and UI tests retain effect, ownership, draft and recovery
invariants. For the rendered contour use the normal App: keep local draft edits
request-free, preserve history through Preview/refresh, place component details
before the owning terminal tree, and verify Clear Display only clears display
history. Path replay requires a bounded runtime witness bound to the accepted
command identity, generation and payload hash; after restart keep the cause and
omit any unprovable optional path. Repeated Clear must also suppress unchanged
legacy detail/status sources across reload while allowing fresh same-owner
reports. Use isolated synthetic fixtures; these checks require no live HA calls.

## Release publication gates

Enable the repository hook with `git config core.hooksPath .githooks`.
The canonical authorized release command is `./release --intent FILE`, using
the mandatory reviewed structured classification, impact and notes described
in `docs/release-runner.md`. It drives all existing phases; only a complete
receipt confirms implementation/metadata/tag CI, Release/Latest and cleanup.

Ordinary task delivery remains `./publish-release branch`. Explicit maintenance
uses `./release metadata-only --kind major|minor|patch` and the low-level
`./publish-release branch|tag|resume` commands with unchanged safeguards.
These are not a recommended replacement for the complete release command.

Managed publication verifies the target-source profile for the exact full ref,
current attempt, remote annotated object and peeled commit. Missing/pending
checks wait and red/API-unknown checks block. Existing branch/tag verification
and recovery tests remain applicable below the thin primary wrapper.

A mode-0700 per-worktree Git directory stores one bounded local checkpoint,
serialized by a kernel lock. Transport uses the saved immutable commit/annotation object as source. Managed
hooks require that candidate to remain HEAD with clean tracked inputs and no
hidden index flags before and after the full-suite gate. Intent is saved before
push or local annotation;
resume only reads exact remote state and waits, never pushes/creates a tag or
advances release phases. A failed/uncertain transport reconciles exact remote
object identity; matching accepted target waits without a second push, the old
branch/absent tag records not-published, an unrelated target refuses, and no
remaining query budget leaves an unknown outcome to resume. New unrelated work
cannot replace a pending, unknown or conflicting checkpoint. An explicit new
branch publication may supersede a definitive red-CI branch only after its
previous exact remote target is reconfirmed, or a definitively not-published
attempt after its old/absent remote state is reconfirmed. This permits reviewed
fix commits without deleting evidence; it never pushes automatically. Resume grants a new finite wait budget
for the saved identity, not permission to change SHA/ref/origin. Keep local HEAD
and annotation unchanged while resuming. Corrupt/unsafe/foreign checkpoints or
active concurrent owners refuse without cleanup of unknown evidence.

Historical unmarked CI remains compatible only with the existing one-shot
`release-ci.py main SHA` calls in metadata preparation and pre-push. Strict managed
wait never downgrades: an old unmarked remote tip is unverified until a legitimate
new marked push/check provides exact-ref evidence. Choose `--timeout` from the measured local hook/suite duration plus expected
remote CI time and a reconciliation margin; keep it within the current authorized
work period. Timeouts are local phase limits, not proof that a remote push failed. No automatic retry or next-stage
release occurs.

The focused checks for this sequence are `ha-ops/tests/test_release_script.py`
and `ha-ops/tests/test_pre_push_hook.py`. They use disposable Git repositories
and fixture CI results. Owned temporary checkouts, clean venvs, local bare
remotes and wrappers keep all fixture transport local. The real publisher and
installed hook prove receive-rejected retry and annotated-tag reuse with exact
suite counters, actual remote targets, the ordinary esbuild symlink and generated
private cache. Focused helper regressions cover input/runtime invalidation,
unsafe storage, actual Git tracking controls, sourceless installed code and recovery.

## Tracked Structure: bounded pages and independent diagnostics

Source-readiness changes select `test_native_workflow.py -k source_readiness`,
`test_native_encryption.py -k source_readiness` and the readiness/complete-policy,
pending-delta and known-publication cases in `test_native_ui.py`. Use the
protected runner with fresh owned basetemps. For first-preparation interruption
or restart, select the partial-prepare and partial-candidate cases in
`test_native_transition.py`: these include genuinely new Python processes,
explicit local HTTP Retry, packed refs, foreign staging and strict startup
ownership checks. Startup qualification must remain read-only and unready.
Rendered acceptance uses the normal App/harness and Shared MCP: verify loading,
settled failure with independent key setup, Retry, preserved Track/Encrypt
choices after remote drift, and one automatic preparation after known Save or
Inspect acceptance, ending ready/clean without another publication. Incomplete
key-only status must never replace a complete current-source policy. Issued
selection consumption tests cover later-source races, exact reviewed effects,
newer choices, retained Inspect identity and receipt replay. Reuse
unchanged evidence and affected checks; these groups do not require live HA.

The structure Grid uses Vaadin OSS `allRowsVisible` with an explicitly flattened
visible row list. Each branch fetches 50 immediate entries on expansion; only its
inline **Load more** button fetches another page. Retained/rendered rows grow with
operator requests. Filesystem listing still scans the immediate directory to
sort a page; bounded response size does not imply constant filesystem work.

Use `test_native_workflow.py -k 'tree or folder_reads_observe_startup_fence'` for
ordinary index/source separation, protected metadata without live-content opens,
literal UTF-8/pathspec names, unavailable versus valid empty index, immutable
index/live readback and one root-refresh Supervisor inventory. `test_native_ui.py`
checks folder bulk rules, exact file overrides and separate actual-index details, explicit continuation,
page shape/retry/deduplication, obsolete reads, multi-branch refresh, retained
loaded extent/draft, focus restoration through Vaadin shadow roots, and exact
App slug/name collisions. These synthetic/production-method checks do not qualify
actual Vaadin layout or installed mount/Supervisor identity.

For rendered proof, start a new disposable `ha-ops/dev_harness.py` root and POST
`__dev_harness__/tree-scenario` with form `inventory=complete` under its ingress
URL. This explicit harness-only fixture creates 2,001 wide-folder files plus a
nested lazy folder, mixed-rule folders, synthetic protected storage/cloud names,
and three App folders. It prepares the fixture source and deliberately stages
synthetic `.storage/auth` and `core.config` so membership differs from source and
policy. Do not Refresh Git Source over this staging. Switch `inventory` to
`absent`, `failed`, or `malformed`, then Refresh Tree; complete absence and failed
observation must have different Details. The fixture cannot contact Supervisor.

Run `ha-ops/tests/browser/tracked-structure.mjs` through Shared Playwright MCP,
first at desktop width 1280 and then width 390. It checks bounded requests,
page scrolling, ordinary-index/protected states, App labels and refresh continuity.
Keep the existing directional Preview/Confirm flow as the adjacent transport
smoke. Installed HA Ops Lab qualification separately compares the real mount
basenames, exact installed slugs and real ordinary Git index, with unchanged
index identity/bytes/mode; see the qualification ledger. The full repository
suite remains the pre-push gate, rather than a repeated developer iteration.

The attached selection footer and current-session Revert use existing
`test_native_ui.py -k 'selection_footer_reset or intention_notice'` and
`test_native_encryption.py -k 'reset_selection or reset_route'` guards. The actual
HTTP/real-Git reset checkpoint binds a disposable loopback listener; run that
selector in the approved host context if a sandbox denies socket binding. It
shuts down its listener and verifies unchanged live files, Git/index/refs,
confirmed selection and key catalog. Use a fresh protected-runner basetemp.

## Observed Tracked Structure sizes

The additive row `size_info` reports logical lengths of ordinary files and the
recursive sum for a directory. Totals include Git-ignored and policy-protected
ordinary names, including metadata beneath `.storage` and `.cloud`; tracking and
content-access policy stays independent. Hardlinks count once per pathname and
sparse files use logical length, not allocated blocks. Links, sockets, FIFOs and
devices are not counted. No ordinary-file contents are opened by this observer.

One streaming descriptor-safe budget serves the entire returned tree page:
10,000 entry observations, depth 32 and at most 0.5 seconds of cooperative work,
also clamped to the existing request deadline with diagnostic reserve. No
per-folder fresh budget, large child list, background worker or persistent cache
is introduced. Directory identity/binding and detected metadata changes are
checked; errors, cross-device descent and exhausted limits produce explicit
partial/unavailable results. A verified empty directory is complete zero. These
are observed sizes, not an atomic filesystem snapshot; a blocked filesystem
syscall cannot be interrupted by the cooperative checks. The existing immediate
page sorting scan remains separate and unchanged.

Run `python3 -m pytest -q ha-ops/tests/test_native_sizes.py` for synthetic ordinary,
ignored, protected, hardlinked, sparse, empty, link/cycle/outside, FIFO/socket,
unreadable, disappearing/replaced/moved-parent, shared-limit and cleanup cases,
plus the actual tree response with unchanged ordinary index. The size selectors
in `test_native_ui.py` cover B/KB/MB/GB with divisor 1024, partial zero, malformed
metadata, continuation blanks and size invalidation through refresh/failure and
obsolete responses. Other affected tree/UI selectors retain folder selection,
paging, expansion and focus. No full-suite iteration is required for this slice;
the final release commit CI remains the full-suite gate.

The explicit `tree-scenario` harness fixture adds a complete 23 B directory
(including ignored and protected synthetic names), an empty directory/zero-byte
file and a depth-limited partial directory. Root-owned Shared MCP execution of
`tracked-structure.mjs` at 1280 and 390 verifies actual shipped Size cells,
accessible partial reason, page scrolling and keyboard/scroll access to all
four columns. Narrow layouts may use the Grid's horizontal scroller; vertical
scrolling remains on the page. Refresh invalidates retained size metadata before
rereading, including last-good rows restored after errors, rather than showing
an old total as a fresh successful observation.

## Folder configuration list and confirmation display

The structure page and its native Confirm folder configuration dialog reuse one
escaped path-list template: Include/Exclude h3 headings, one monospaced wrapped
code element per path in draft order, and an explicit `(none)` for empty groups.
Only this dialog's exported overlay/content/header/footer parts receive viewport
and scrolling rules. The native header/footer stay outside its single content
scroller; a labeled focusable content region supports keyboard scrolling. Native
focus trapping, Cancel/Escape and confirmation remain unchanged. The documented
Vaadin `accessibleDescriptionRef` points to the scope-summary paragraph, avoiding
cached stale list text while the dynamic paths remain accessible in the region.

`test_native_ui.py -k folder_lists` checks literal special/long/empty paths, shared
page/dialog rendering, no render/Cancel command, unchanged single confirmation
payload and the still-native source-refresh binding. Reuse the nearest lifecycle
and tree draft tests. Run `ha-ops/tests/browser/folder-configuration.mjs` through
Shared MCP on an owned loopback harness at desktop, narrow, and short 390×480
viewports. It measures actual overlay/content/footer geometry, scrolls to the
last path, checks native keyboard focus/cancel/escape, public description and
associated ignore-policy help, then sends one ordinary local confirmation. The
owner dialog host can be boxless: wait on its visible region or native buttons,
not owner-host visibility. This display-only slice needs no backend/size or full
repository test rerun; final release commit CI remains the full-suite gate.

## Durable Roll Back outcome in Vaadin

The Roll Back panel observes the existing authenticated command journal as soon
as its one request is sent, independently of the POST/WS acknowledgement. The
receipt joins the exact Roll Back command ID and `recovery_owner` to the original
Apply record. A successful child request uses that original record's exact
stored outcome, including the Core disposition; generic child success text is
insufficient. Reload reconstructs the same join from current recovery or the
identity-bearing terminal Apply status. Missing/pruned/mismatched records and
`failed_unknown` remain unconfirmed. An interrupted request with a durable
original resolution displays the two outcomes separately.

Select the `test_rollback_*` cases in `test_native_ui.py` for actual production
component/App methods with a permanently unresolved POST, temporary/hung state
reads, terminal/error receipts, reload, stale revisions/responses, changed
owners, session/auth failures and detach. They assert one mutation, journal-led
pending settlement and no automatic retry/Inspect/Core check. Same-owner
unconfirmed receipts keep the Vaadin Roll Back control visibly disabled after a
lost response; a proven App refusal retains its actual reason. A bounded correlated marker on the
existing pre-claim 409 response uses the App snapshot and exact request/owner/
generation. Gateway errors, untrusted shapes and observer detach remain unknown;
any contradictory child record keeps the sent request fenced. The existing
small/large display transport, storage control and command-claim proofs remain
applicable. `test_native_apply_status_projects_exact_durable_owner_identity`
checks the additive read-only status identity and deterministic timestamp tie.

The parent owns one nonoverlapping baseline read at a time. It aborts a read
wait after five seconds, retries temporary failures at the existing two-second
interval and stops automatic reads on authorization refusal or detach. Protected
session establishment precedes state reads/control enabling. A healthy ingress
WS remains healthy when its independent observation GET fails. Lifecycle status
refresh delegates to this same reader. These are observer bounds: no elapsed
time declares the server operation failed or authorizes another mutation.

The earlier Lab Roll Back reached the durable terminal result after 18.530 s.
The browser probe waited 18 s. In the installed repeat, one real protected
Roll Back settled after an injected 8-second browser acknowledgement timeout
and a transient state read failure. Vaadin read the exact journal result and
showed it again after reload, with one mutation total and zero POSTs on reload.
The final normal HTTP adapter delta has a focused actual-handler-to-client test.
See the [qualification ledger](docs/native-mvp-lab-qualification.md) for exact
file/Core readbacks and when to repeat each proof. The full suite remains the
publication gate.

## File eligibility, lazy Change List and bounded large patches

Tracking folder selection has no byte-size gate and confirmation does not stage
or write live files. Change List admission is separate: either compared ordinary
live file or immutable source blob above 8,388,608 B makes the row unchecked,
visibly disabled with **File is too large** in both directions. Exactly that
length remains eligible. Privacy/type/ignore policy applies before size/content
inspection; ignored additions and protected paths retain their existing rules.

The Change List uses shared candidate/metadata discovery and Git name-only
comparison, never eager raw patches. Its ticket stores source/index/scope/live/
parent/policy witnesses and file eligibility. Details are generated per eligible
file on demand; loaded digest evidence is checked at Review, while an unopened
row is bound to unchanged summary witnesses and the newly displayed exact Review.
Known oversized rows do not invalidate eligible work when their live contents
keep changing. Their Git status observations share a one-second budget; a failed
comparison retains a disabled row, while eligible/source/index/policy/parent
witnesses remain strict. Oversized detail and forged selected paths are refused server-side, including
no-ticket APIs, before Save hashing or Apply capture. Source sizes use Git blob
object length, not pack disk size. File growth and stale evidence refuse work.

The independent trusted raw patch stream is 64 MiB. Only exact hardened diff
(including staged verification), apply/check/reverse/numstat forms receive it.
Ordinary Git output and controls remain 1 MiB; blob capture stays 8 MiB per file
and 16 MiB aggregate per operation side, and path count remains 2,000. A batch
beyond existing recovery/capacity or encoded Review bounds asks for fewer files;
this never truncates the Change List. Optional word display remains limited to
256 KiB raw, 1 MiB porcelain and 50,000 runs, with raw-only fallback.

Encoded details and Save/Apply reviews retain the separate 64 MiB display cap,
including the public command response envelope before exposing approval. Save
Review now uses that existing envelope instead of 4 MiB. The client chooses HTTP
before sending Preview, Save Review and Apply Review even with a healthy WS;
there is no transport replay. Legacy small WS calls retain their ingress bound.
Server details and client retained detail payloads are bounded to 64 MiB; client
cache eviction is explicit with Retry, and collapsing releases loaded payloads.
The detail queue stays serialized and skips ineligible/closed/obsolete paths.

`test_native_large_files.py` exercises both-side exact/+1 boundaries, no eager
raw summary, direct/forged admission, trusted-stream framing and a real two-file
workflow. Two roughly 6 MiB files produced a 25,088,550 B combined patch and a
25,341,139 B public Save Review in the initial measured fixture. Actual Apply
wrote exact source bytes, induced validation failure, survived a fresh AppContext,
then Inspect and explicit Roll Back restored bytes/UID/GID/modes/index/unselected
neighbors. Selected-only Save published the expected normalized blobs. That
fixture took 10.29 s and observed process peak RSS about 647 MiB on the macOS test
host; these are concrete observations, not a general memory guarantee for every
64 MiB batch. Durable recovery omits raw patch copies and keeps existing guards.

Select affected native Preview/Save/Apply/workflow/UI and runner guards; the full
suite belongs to the publication hook. Root-owned Shared MCP executes
`browser/large-file-preview.mjs` at desktop/narrow using the explicit inert
`large-file-scenario` harness fixture. It checks folder-confirm index invariance,
both-direction disabled rows, synthetic/bulk/Expand All/detail behavior, bounded
client cache and >8 MiB exact two-file reviews, including healthy-WS HTTP-first
Save Review. Existing isolated installed recovery receipts remain historical
qualification, not a claim that this version was installed in live HA.

## Protected direct HTTPS candidate

Direct recovery defaults off with Supervisor host mapping8100/tcp null. Enabled
setup requires explicit HTTPS origin/host mapping and safe existing certificate
files under read-only /ssl; there is no HTTP fallback or certificate generation.
The archive browser Authority is adapted for HTTPS only, while enrollment accepts
only verified current ingress peer/context and exact source Origin. Direct mode
uses the same Vaadin state/recovery, HTTP polling and four existing native recovery
commands; all normal work/tools/WS are refused before claim. Tokens/grants/CSRF
and native operation ownership remain separate authorities.

Focused default-off, unsafe TLS/config, nonce/grant replay/origin/persistent-cookie/
process-CSRF, forged ingress, exact-route/CSRF/shared-dispatch and bounded stalled
TLS/intake tests qualify the changed local boundaries. One initial loopback bind
was sandbox-denied; only that TLS case was repeated in an authorized host-local
fixture. Installed TLS/enrollment/Core-stop rendered acceptance is root-owned;
unit/local TLS success does not establish it.

The exact `2.6.4` tag's existing Authority and synchronous independent-window
flow are the reuse baseline. Correction 1 restores the tagged popup behavior in
the same current Vaadin component; HTTPS-only/defaultoff framing and current
snapshot/dispatcher adapters retain the accepted recovery-only boundary. The
November 24 documentation update changes no runtime, bundle or test input from
that correction. Its focused auth/TLS/intake and disabled-control/popup guards
are reused without a new test/build run.

Actual unchanged-candidate probes distinguish App loopback/guest-published
concurrent completion from intermittent host-forwarded concurrent resets across
shell, CSS and JavaScript; serial host requests complete. No product cause or
transport workaround is inferred. Actual normal enrollment, existing-tab/full-
reload access with Core stopped and narrow fresh-tab heading/state200 evidence
are recorded in the [qualification ledger](docs/native-mvp-lab-qualification.md).
The root finally receipt verifies Core/App running before a later access loss;
access recovered without force. A separate actual public Apply with invalid own
source failed real Supervisor validation and retained recovery. Direct-browser
Inspect and Roll Back succeeded; exact bytes/UID/GID/fullmode, ordinary index and
three neighboring files matched baseline and the active operation cleared.
Core was running for rollback. These combined proofs qualify the approved
protected-channel slice, not a Core-stopped rollback or full M27 lifecycle.
No old SSH/helper/module/full-suite or unrelated browser repetition is implied.
Audit records exact cleanup, final acceptance and remaining qualification;
restart/.storage/App-service gates remain disabled.

## Current isolated runtime qualification

Use the [acceptance/evidence ledger](docs/native-mvp-lab-qualification.md) for
current Alpine image/source pins, actual default s6/run.sh startup, own encrypted
SSH, Linux 3.x transition and explicit filesystem recovery effects. New code
is the standalone pre-upgrade helper outside the App build context
and the evidenced exact SSH porcelain username-redaction classification fix. Its
selected actual historical-source-runtime checks cover exact/idempotent copying
and collision/partial-pair/link/hardlink/mode refusal; existing engine proofs are
reused while their source/runtime dependencies remain applicable. Initial
reporter/probe-shape failures are retained separately from passing product effects.
Strict positive/negative framing and process-cleanup uncertainty guards plus
nearest Save remote-ahead/lease selectors qualify the bounded runtime delta. A
rebuilt exact App image reruns only the actual encrypted publication refusals;
unchanged methods/modules reuse the first image evidence. No full module, full
repository suite or browser repetition is warranted by this delta. Actual HAOS
ingress/Core-stop/Supervisor validation remains an explicit environment/implementation gate, never a fake-service pass.
The prior native-only audit in baseline8249697 is closed; pending-review language
in its historical evidence below does not reopen that accepted delivery.

The initial independent failure review returned the helper exact-mode family.
Persistent `test_native_transition.py` helper guards now cover restrictive umask,
owner-only/sticky directory modes, exact source0400 preservation, unsafe destination
and source-alias refusal, and unsupported mode readback. The three independent
reproductions and nearest idempotent/collision/foreign controls passed; a bounded
network-disabled cached-Linux mode-only proof establishes retained file4600 to0600.
App/NativeGit/image/runtime proof is unchanged and reused; no framing40, encrypted
SSH/startup/Apply/Restore/module/suite/browser repetition for this correction.

Correction2 covers the adjacent stable single-link source-file bind alias:
retain every original file/directory device+inode witness from initial stable
reads, reject all same/cross-name target aliases before mode effects, and retain
normal exact target modes. Select persistent real-descriptor alias/nearest mode
and foreign/directory-alias guards plus the independent reproduction; one actual
Linux bind refusal qualifies source bytes/identity/UID/GID/fullmode preservation.
Earlier cold ownership observations are retained separately from the explicitly
stable pre-helper baseline. Installed runtime and expensive proofs remain reused.

## Current native-only switch

Follow the [public/caller contract](docs/native-mvp-native-only.md).
Select acceptance and changed-dependency proofs; do not run entire modules or
the repository merely because common files changed. Current proof ownership:

| Guarantee | Focused proof / reuse |
| --- | --- |
| Retired requests cannot claim or schedule | `test_native_only.py` retired direct/JSON/form/ingress guards with poisoned context; claim/duplicate/stale-generation and mixed-cancel guards |
| Native workflow/recovery remains usable | One affected actual Shared MCP flow; exact active native/parent/style/transport contour equivalence after inactive deletion; one real AppContext Apply validation-failure→Inspect→rollback selector |
| Tool callbacks and owned recovery survive dependency removal | Selected public disk/registry/MQTT callbacks, retained cancel, registry delete preflight/pending recovery and native/registry/Docker/unknown startup fences |
| Standalone Docker uncertainty blocks native admission | Integrated five independent reproductions; all-native/direct-claim accepted/dispatching/resolution/corrupt/falsy-corrupt matrix, idle/owner controls, exact Docker resolution and unchanged registry controls |
| Optional history has native provenance and no effects | Fixed NativeGit registry blob, prepared-source freshness/unavailability and no-write fingerprints |
| No obsolete positive workflow tests or unsafe fixture fallback | Explicit retired-scenario map, test-only owned AppContext/SSH/native-worktree injection, syntax/import/collection and pinned bundle checks |

Actions IDs runtime/last checkout helpers are removed by user choice. Its inert
archive receives only exact-byte/provenance/nonpackaging checks; the separate
future conversion feature has no active implementation or behavioral test here.
Selected retired-request/startup guards and one affected removal/tool-presence
MCP check qualify this delta; final independent acceptance remains pending. The earlier
1,359-case full-suite execution, later targeted checks and actual rendered evidence apply only
to unchanged engine/auth/transition boundaries. Retired service-branch and old
preview/continuation assertions are removed with their production behavior;
shared backup policy, registry semantics and current durable claims are retained.
The table below records current collection inventory, not an executed full run
or a quality claim.

## Selectable groups

Choose prerequisites explicitly; readiness never runs tests or starts resources.
Create a new scratch parent, set its primary group before fixtures, canonicalize
its path and keep evidence outside it. Use the same `TMPDIR` and a fresh basetemp
for readiness and the protected runner:

```sh
ha_ops_scratch="$(mktemp -d "${TMPDIR:-/tmp}/ha-ops-tests.XXXXXX")"
chgrp "$(id -g)" "$ha_ops_scratch"
ha_ops_scratch="$(cd "$ha_ops_scratch" && pwd -P)"
python3 dev/check_env.py --group native-files --tmp-root "$ha_ops_scratch"
TMPDIR="$ha_ops_scratch" python3 dev/test_runner.py -- \
  --basetemp="$ha_ops_scratch/pytest-selected" ha-ops/tests/test_native_metadata.py
```

The checker prints an exact scoped follow-on command, so an unrelated ambient
`TMPDIR` is not silently reused. It verifies actual probe-file UID/primary GID,
readback and safe cleanup; it never repairs a supplied path. After the runner
exits, retain evidence, verify the scratch inode/ownership against the identity
you recorded at creation, then remove only that owned scratch. Never reuse an
existing basetemp: pytest clears it. Independent selected readiness checks can
overlap development with separate owned roots.

| Behavior group | Files under `ha-ops/tests/` | Prerequisite | Automated proof boundary |
| --- | --- | --- | --- |
| Server and workflows | `test_server.py` | `native-files` | State/transport/startup/auth and harness safety |
| Backups | `test_backup_continuation.py` | `python` | Backup policy and continuation contracts |
| Client and retained access | `test_client_contract.py`, `test_direct_access.py` | `node` for Node-bearing cases | Command claims, native status, direct HTTPS and auth; TLS cases also require OpenSSL |
| Preview decisions | `test_preview_decisions.py` | `node` | Inert cleanup/source guards; no rendered browser |
| Registry and layout | `test_registry_diff.py`, `test_heap_layout.py` | `python` | Semantic registry and heap/layout policy |
| Native workflow | `test_native_only.py`, `test_native_transition.py`, `test_native_history.py`, `test_native_apply.py`, `test_native_save.py`, `test_native_auth.py`, `test_native_git.py`, `test_native_scope.py`, `test_native_metadata.py`, `test_native_preview.py`, `test_native_workflow.py` | `native-files` | Select affected real-Git/filesystem/recovery guarantees |
| Native sizes and large files | `test_native_sizes.py`, `test_native_large_files.py` | `native-files` | File boundaries, two 6 MiB Save/Apply/restart/rollback, review limits, growth and cleanup |
| Native UI logic | `test_native_ui.py` | `node` | Production UI methods; rendered evidence remains separate |
| Release safeguards | `test_release_readiness.py`, `test_pre_push_hook.py`, `test_release_script.py`, `test_github_release.py` | `native-files` and `node` | Metadata, local proof reuse and publication guards |
| Development prerequisites | `test_preflight.py` | `python` | Inert preflight and protected-runner contracts |

Select exact files/nodeids or a behavior expression through the existing runner:

```sh
python3 dev/check_env.py --group node --tmp-root "$ha_ops_scratch"
TMPDIR="$ha_ops_scratch" python3 dev/test_runner.py -- \
  --basetemp="$ha_ops_scratch/pytest-large-ui" ha-ops/tests/test_native_ui.py \
  -k 'ineligible_files or large_display or diff_row or diff_http or malformed_diff or single_patch'
# Execute these inside an already prepared native Linux runtime, when affected:
python3 dev/check_env.py --group linux-node --tmp-root "$ha_ops_scratch"
TMPDIR="$ha_ops_scratch" python3 dev/test_runner.py -- \
  --basetemp="$ha_ops_scratch/pytest-linux-node" \
  ha-ops/tests/test_native_ui.py ha-ops/tests/test_preview_decisions.py
```

Large source-derived Node scripts use the existing CommonJS stdin pattern:
`subprocess.run(['node', '--input-type=commonjs', '-'], input=script, ...)`.
Linux commonly limits one argument to 128 KiB, so embedding a growing production
class in `node -e` can fail with `E2BIG` before JavaScript executes. Preserve all
assertions and subprocess failure/timeout handling when changing transport.
Short helpers that consume separate data on stdin retain that protocol; for
example, `test_native_apply.py` sends JSON results to its short `node -e` helper.
Qualify platform-sensitive changes with actual Linux and the Node 22 major used
by CI. A macOS run or a different Node major does not qualify Linux argv limits.

Linux readiness requires actual Linux plus the pinned Python dependencies, Git
and working Node builtins/VM. The cached Colima test image is Python-only; it is
not a Linux Node route. Missing prepared capability remains unqualified; do not
start/build/install through `ha_ops_dev.py run` as a preflight workaround. When
client/access Node behavior changes, add the existing
`test_client_contract.py::test_lovelace_review_and_recovery_use_existing_vaadin_without_yaml_resolution_bypass`,
`test_direct_access.py::test_direct_secondary_controls_and_top_level_enrollment`
or `test_direct_access.py::test_recovery_countdown_confirmation_and_opt_in_logs_production_methods`
nodeids as appropriate.

For visual large-file behavior, retain existing folder selection and confirmation,
then run [large-file-preview.mjs](ha-ops/tests/browser/large-file-preview.mjs) as
its async function through Shared Playwright MCP on a fresh owned fixture page.
It seeds only `__dev_harness__/large-file-scenario` and checks Change List,
Preview/Review, file limits and unchanged ordinary index. See the
[browser instructions](ha-ops/tests/browser/README.md) for separate cheap
`browser-fixture` readiness and actual rendered proof. `native-preview.mjs` is
an affected API/Git/WebSocket integration, not a cheap prerequisite probe.

`lab` checks only the exact existing HA Ops Lab identity/status and documented
guest listener; it starts nothing and never qualifies authenticated App behavior.
Use installed Lab proof only when real HA/Supervisor/mount/Core lifecycle
integration changes. Ordinary local source/large-file UI work does not select it.
The complete publication/pre-push and remote CI gates remain required.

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
run focused groups independently after moving imports or fixtures. Broaden for concrete scheduling/isolation dependencies and state which proof
requires the expansion. Avoid duplicating applicable recorded runs or the
unchanged hook immediately before an authorized push.


## Historical delivered-slice dependency records

The following sections preserve prior slice evidence and dependency rationale.
They do not automatically prescribe current verification; use the current
acceptance/proof map above and record concrete invalidated guarantees.

### Native display change dependencies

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
NativeGit and rendered UI. That slice assigned one integration owner its
full 1,140-item repository run and actual Shared MCP Save flow. Future checks
follow current impact-based selection, rather than repeating this historical gate. Developer iteration uses focused Save/client/UI/preview checks;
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
TMPDIR="$ha_ops_scratch" python3 dev/test_runner.py -- -p no:cacheprovider \
  --basetemp="$ha_ops_scratch/pytest" ha-ops/tests/test_native_apply.py >"$ha_ops_log" 2>&1
```

After the process exits, record its status and retain the external log. Verify
that the scratch path still identifies the exact directory you created and own,
then remove only that scratch parent and its fixture children. Do not clean a
shared pytest or temporary root. The original common NativeGit, State and
HTTP/WebSocket change used a complete integration run plus Shared MCP
ordinary/creation rollback and two-tab checks. Later changes select affected
proofs and reuse unchanged boundaries under the current verification policy. Core-stop/restart,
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
focused history/UI cases and changed shared Apply guards. The original integration gate used the complete repository plus actual Vaadin
History, Restore Preview/confirmation/cancel and validation-failure/rollback
flows. Future corrections select affected proofs and reuse applicable evidence.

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

## Native 3.x startup transition dependencies

`test_native_transition.py` uses own keys, a local bare remote, private storage,
real startup and the production HTTP command handler. It checks actual
`server.main` with only the listener replaced: 2.x non-cleanup, 3.x auth-first
cleanup/fresh Git/live fingerprints, exact generation barrier, source-unprepared
setup/Generate Key/explicit Refresh, failure/resume, completed restart with no
fetch and preserved new selection/recovery. `run.sh` source wiring is checked
separately; these are host-entrypoint proofs, not an Alpine/s6 image run.

Adverse cases cover SSH links/collisions/private modes, partial pairs and stale
handoff markers, protected/outside/mounted/replaced cleanup roots, unknown new
resources, corrupt generations, durable-phase interruption, partial deletion,
fetch/index/publication waits and unknown/unsettled source failures. Existing
native auth/workflow/Git/client plus server startup/key/path/display groups are
the affected regression contour. The recorded complete integration runs cover current 2.x and ordinary native
Save/Apply/Restore. Select new checks from changed behavior and acceptance
criteria, using the owned primary-GID TMPDIR/PYCACHE setup above; complete
modules or the repository are not automatic correction or local-commit gates.

Mount inventory is a trusted constructor injection in macOS fixtures. Production
uses stable Linux kernel mount inventory and descriptor-safe stdlib deletion;
macOS results do not qualify Linux mounts or the actual container image. Tests
always inject an owned temporary SSH home; no fixture may bootstrap the host's
real `/root/.ssh`. Real socket tests require the approved host execution path;
production HTTP-handler tests can use owned byte streams without a listener.
The old-container trust handoff remains a separately qualified deployment
prerequisite, not an action performed by this test or development run.


The first transition seal's complete gate passed all 1,308 cases in 174.11 s,
plus actual main/HTTP/Shared MCP setup, Generate Key, explicit Refresh and restart.
Independent failure probes then exposed three additional classes: mounted
ancestors below private data, non-object JSON authorities, and unknown Git temp
resources during source-refusal admission. Correction regressions retain those
proofs and their controls, broaden object/pack/graph/quarantine temp shapes,
preserve legitimate `/data` backing mounts and settled `tmp_branch` refs, and
require refusal/no listener for corrupt state. `test_native_transition.py` now
has 105 cases; complete collection is 1,343. Correction iteration/review reuses
unchanged initial full-suite and rendered source; independent retests establish
closure without automatically repeating the complete gate.


Correction 1 closed the mounted-ancestor and corrupt-authority probes, but two
whole-class retests still admitted Git temporaries after a successful fetch or
ordinary retry. Correction 2 therefore moves settlement into the common
incomplete-transition freshness guard. Added normal-success/retry, source-prepared
resume, phase and prepared/complete publication-wait cases retain unknown files
and forbid completion. An explicit test-owned inspected-file removal permits
resume, while completed ordinary 3.x restart keeps its preservation behavior.
Transition coverage is now 113 cases; complete collection is 1,351. The initial
1,308-case full gate/rendered source and unchanged integration paths are reused;
correction retests are focused and independent, not a duplicate complete run.


The final correction extends settlement from temp/lock filenames to index
semantics. A valid unexpected staged index on retry must remain unchanged;
existing prepared/source-derived baselines and skip flags are qualified through
Git's existing verifier. Added returned-fetch, changed-ref/flag, unknown prepared
and partial-index guards retain the interrupted-own-index positive control.
That correction executed the complete affected modules and integration ran
1,359 cases successfully in 183.66 s. Its independent probes nevertheless found
the two defects below; execution count did not establish adversarial closure.


The user authorized one additional correction (4/4) under the updated global
verification policy. Its candidate proof map is deliberately targeted:

| Acceptance boundary | Current proof / evidence owner |
| --- | --- |
| Preserve qualified staging through final metadata/publication waits | Integrated independent late-metadata reproduction, index/prepared/removal publication controls, setup-absence control; failure reviewer independently qualifies late freshness |
| Preserve supported source capacity with separately bounded raw index reads | Integrated 16,000-row source reproduction, unchanged 1 MiB control limit, 8 MiB index ceiling and short-read controls; contract reviewer independently qualifies capacity |
| Keep legitimate preparation/resume/startup working | Clean interrupted index, changed-route resume, ordinary real preview and missing-source/key/reaped-refusal startup selectors; integration reviewer owns minimal actual startup/prepare/restart |
| Unchanged Apply/Save/Restore, transports and visible setup | Reuse sealed correction-3 1,359-pass execution and prior actual Shared MCP evidence; no full module, repository or browser rerun for this delta |

Local developer checks passed the two reproductions and nearest guards/positive
controls (logs retained outside release inputs). Final independent delta reviews
remain pending. Collection is 1,368 items, including 127 transition items; these
are inventory figures, not a quality claim or an executed full run.

## GitHub Release completion

A release request includes the GitHub Release record, not only the Git tag.
After both exact-tag test jobs pass, the primary workflow publisher creates the
matching section from `ha-ops/CHANGELOG.md` at that tag. It verifies the remote
annotated tag, commit and App version before writing and never creates or moves
a tag. Existing published notes are checked, not silently overwritten.

`./publish-release tag` and `resume` wait for that published record before
reporting success. On failure, inspect the workflow and the exact Release before
retrying; never blindly repeat a publication with an unknown outcome. Verify the
Release URL, body, non-draft status and Latest designation at delivery. Tooling-only
changes require no new App version. Historical backfill uses existing remote
tags only, oldest first; publication dates cannot be backdated. Preserve the
original tag/commit dates explicitly and keep existing history intact.


## Changed registries after a legacy prewrite refusal

The server regression `test_changed_registry_prewrite_recovery_rebuilds_real_current_preview`
uses actual device/entity JSON files, production startup recovery and production Check.
It covers active-entry/format changes and replaced deleted membership separately,
plus discarded historical authority, repeat startup and zero recovery effects.
Existing stale-preview deletion and one-use backup acknowledgement guards remain
required affected proofs; availability recovery does not change those boundaries.

For rendered evidence, POST `/__dev_harness__/prewrite-refusal-scenario` with
`mode=active`, `deleted` or `both` in the disposable local harness. The fixture
prepares an old real preview, persists the exact historical terminal refusal,
changes the registry files, then runs actual startup repair. Its response reports
historical/current counts and fingerprints, expired old preview, preserved error,
unchanged registry bytes during repair, and Supervisor calls. Only this fixture
enables the fake read-only Core-running response; lifecycle/backup POST calls
remain forbidden. `real_registry_preview_fixture` makes the next UI Check use
the production job. Expect the old count of two to become four for `both` or
`deleted`; Check is available before it runs, and Delete/Acknowledge has no
inherited authority. Verify the fresh current-data tree and reload behavior via
Shared Playwright MCP. No live HA or production endpoint is involved.

## Genuine native startup prewrite recovery

`test_native_transition.py` covers actual `server.main` →
`native_transition.startup` → `NativeTransition.run` with a genuinely completed
transition, then a historical refusal and changed real registries. Only the HTTP
listener is bounded; reconciliation, readiness, journal validation and fresh
Check are production paths. Unknown Core and rollback evidence preserve the
fence; invalid journal/generation refuse before reconciliation or listener.
Generic repair, lifecycle, backup and registry mutation remain forbidden.

For process/browser proof use a fresh owned temporary root and approved host
loopback access (workspace-only execution may refuse binding):

```sh
TMPDIR=/private/tmp PYTHONPYCACHEPREFIX=/private/tmp/haops-stand-pycache \
  python3 ha-ops/dev_harness.py --root /private/tmp/haops-native-startup-owned \
  --port 8150 --native-startup-scenario safe --print-json
```

This explicit mode first obtains a completed journal through actual transition,
prepares the old refusal and changed registry files **without repair**, prints PID,
entrypoint and pre-start hashes, then invokes actual `server.main` which creates
the HTTP server. It uses disposable SSH/mount inputs, real local Git and a fake
read-only Core observation. It never uses `serve_context`. The first UI Check
must already be available; no fixture POST is needed. Old Delete/Acknowledge has
no authority; fresh production Check finds four current entries. Compare initial
`native-entrypoint-before.json` with `__dev_harness__/diagnostics.native_entrypoint`
for readiness and unchanged journal/registry hashes, plus zero forbidden calls.

Use a separate fresh root/port with `--native-startup-scenario uncertain` for the
rollback-artifact negative: Check remains fenced. To verify process restart,
stop only the owned PID, then repeat its command with `--native-startup-resume`;
the root, local Git and completed journal are reused, with no fixture reseeding.
Preserve roots until evidence/restart checks finish, then remove only owned
fixture roots and stop owned processes. No live HA or `/root/.ssh` is accessed.

## Isolated CM6 draft prototype

`ha-ops/tests/test_cm6_prototype.py` executes the real native-Git candidate diff,
strict fixture identity/schema/body/resource limits, syntax-only HA-tag parsing,
production fixture-route 404/pre-read refusal, no fixture command-claim/no-effect boundaries and the
Node session contract. `ha-ops/frontend/test/cm6-prototype.test.mjs` directly tests
CM6 native history, mixed-source/range mapping, manual-overlap refusal, exact byte
policy and late-response fencing. Use the existing primary-GID owned TMPDIR and
`dev/test_runner.py`; no live HA or network listener is required for these cases.
The focused shared boundary matrix adds `test_client_contract.py` and the existing
native UI rollback source-extraction cases. Build both frontend entries with npm.

Render the actual isolated App through Shared MCP at its printed ingress URL plus
`#cm6-prototype`. `ha-ops/tests/browser/cm6-prototype.mjs` is a `browser_run_code`
function, never a direct Playwright/CDP runner. It checks actual Vaadin acceptance,
native Undo/Redo across a snapshot switch, full replacement Cancel, native-Git
review, stacked layout at 360/390/430/1200 CSS px and absence of browser errors.
Record light/dark, linked/independent wheel/keyboard/touch-anchor evidence and
representative/large/wrapped timing measurements separately. The owner closes its
MCP tabs and harness process/root after preserving evidence. Physical
Android/iOS/Companion qualification is explicitly user-deferred; retain the manual
matrix and upstream text-loss risks in `docs/cm6-prototype.md`. Browser emulation
is sufficient for the agreed delivery UX checks and is not an actual-device pass.

## Proposed / Result workflow

The current isolated CM6 route uses one universal YAML and two read-only unified
diffs. Edit Result replaces the lower diff, preserving the retained native state.
The existing Node contract now adds canonical proposal/inverse ownership, grouped
one-event history, source-only and combined reload conflicts in both directions,
compatible target rebasing, exact filter-independent rebase seeding, stale actions,
Clean consent and deferred request ownership. Legacy session/byte/fuzz proofs remain.
`test_cm6_prototype.py` also checks independent atomic universal stores, stable GET,
bounded exact scenario mutation and current identity before/after real Git review.
The Shared-MCP-only browser function now exercises actual local move/inverse,
source conflict, Cancel/Clean and stacked widths. Owner scenario commands and the
user-deferred physical-device qualification is documented in `docs/cm6-prototype.md`.

## Paired display row alignment

The CM6 Node contract retains the unchanged domain/history/Reload/review guards
and adds typed paired-row reconstruction, 1,200 random normalized projections,
empty/EOF/newline boundaries, same-line multi-owner selection/inverse, bounded
large insertion, shared heights/anchors and independent/edit scrolling. The browser
function now measures actual shared row keys, relative tops/heights and equal
max scroll across 390→1200→390, both scroll leaders and changed/wrapped/EOF regions;
equal scrollTop alone is insufficient. It also checks equal Edit viewport, external
header controls/navigation, transfer focus gating and exact R/Undo/Redo. The helper
preserves CM6 virtualization by retaining newline boundaries between inline row
replacements. Check newly added paired modules with `git diff --no-index --check`
against `/dev/null` as well as tracked/staged whitespace guards.

## Selected Changes file preview

Use the actual normal App on an owned synthetic harness at `#file-preview`.
`ha-ops/tests/browser/cm6-files.mjs` is the Shared-MCP function for initially off
file selection, independent disclosure, exact native draft/Undo retention through
unchecking and view-free restore after explicit collapse, selected intention filtering, single-view switching, global Wrap Lines,
long paired/native horizontal extent, intrinsic all-or-none action grouping and
visible comparison refusal without a block summary. The existing Node contract
covers delayed read/switch/collapse races and unchecked read retention, immutable intention data, bounded
whitelisted identities and BOM/CRLF/no-final-newline handoff with rebound refusal
sinks. No temporary server bundle patch is part of this tracked route.

For heading/baseline qualification use actual glyph or zero-size baseline markers,
not only host rectangles. Test360/400/1200 and the actual fit boundary. Verify Wrap
off reaches the final real text glyph in both paired panes and native real/deleted
content; Wrap on restores common row geometry and leaves exact bytes, revision,
selection and native history unchanged. `#cm6-prototype` remains the standalone
pixel/typing/history regression route. Unrelated normal-App controls are inert in
file preview; only the synthetic harness may serve its fixture assets/read paths.

## Native selected Result candidates

The normal Changes card now loads CM6 snapshots through authenticated native
Preview details; fixture hash routes remain synthetic. Focused native Save/Apply
cases cover exact partial/manual Results, content no-ops, BOM/CRLF, immutable
one-shot review, syntax/schema/staleness refusal, backup acknowledgement,
foreign-index ownership, uncertain publication inspection and exact original-live
rollback. Use the existing disposable `save_fixture` / `apply_fixture` tests in
`test_native_save.py` and `test_native_apply.py`; never use live HA as a test.
`test_native_ui.py` covers selected/current Result capture, delayed responses,
direction-isolated view-free caches, deselection exclusion and dirty-cache unload
warnings. Native candidate HTTP pre-read/envelope limits are covered in
`test_cm6_prototype.py`. Unchanged native recovery proofs remain applicable.

The foreman's normal-App Shared MCP run uses an owned real native harness/local
bare remote and independently checks the committed blob and mounted Apply bytes.
This differs from the isolated `#file-preview` demonstration and cannot be replaced
with synthetic success messages. No local full suite is required for this bounded
contour; run the affected tests with the primary-GID protected runner above.

Per-file Reload regressions retain the original global Preview ticket while
refreshing only exact selected-path native evidence. Both Save and Apply consume
the refreshed proof, preserve other file evidence, and refuse a subsequent live
mutation. The native Save ownership regression revokes authority on all four
candidate index-observation returns and asserts no post-revocation object/index
writes. Frontend contracts verify the parent detail follows the refreshed snapshot
and source-only Reload preserves exact Result/history.

## Inspect before selecting (2026-12-25)

Normal Changes and the synthetic file controller allow unchecked inspection,
Reload and editing. Checkbox changes retain the same open editor/history. A
successful explicit Include selects its file; an actual return to exact target
unselects it. Manual residue and manual exclusion are preserved. Generic render,
failed/no-op Include, dirty typing and Redo never silently select. Capture stays
selected-only, and existing control-only Commit remains available through native
preparation rather than a new invented selection flag.

Focused `test_native_ui.py` and the existing frontend Node contract exercise action
provenance/actor ownership, exact dirty state, unchecked open/read retention,
late-response cancellation and native candidate filtering. The foreman's normal
App Shared MCP check supplies current desktop/mobile-emulated UX evidence before
the additive plan/backlog update. No live HA or physical-device result is claimed.

## Partial storage Result and durable lifecycle recovery

Use the protected runner with fresh primary-GID scratch for affected storage and
candidate selectors in `test_native_apply.py`. Actual Git checks exact partial
Result bytes before Start and legitimate Core replacement afterward, with stable
index/neighbors. Manual-confirmation cases retain the private whole-storage
Snapshot across reload/startup, refuse unknown lifecycle/configuration/readiness
failures, then consume one fresh confirmed acceptance and retire the Snapshot.
Repeated recovery Start/Stop/Roll Back cases preserve independent attempts and use
the same manual user-check completion after technical readiness.

`test_storage_recovery_direct_routes_keep_exact_envelopes_and_authentication` in
`test_server.py` uses the real protected direct handler for exact confirmed
payloads, Origin and CSRF rejection. Receipt tests join real public state/native
projection to the production frontend selector; private operation evidence stays
redacted. Existing interrupted-exchange and private ownership regressions remain
applicable. Native History exact storage Restore has its separate focused contour
below; mixed, protected and stale selections remain refused.
Actual normal-App desktop/narrow rendering and isolated Linux whole-tree metadata
proof are separate evidence. The user explicitly checks configuration and
component behavior before confirmation.

## Exact historical storage Restore

The complete `test_native_history.py` contour covers reachable same-commit raw
Restore and ordinary adjacent recovery. Storage-specific checks exercise actual
History → exact Review → Confirm → Stop → private whole-tree Snapshot → raw
historical bytes/full metadata → configuration check → Start → manual acceptance.
Core migration after the exact stopped readback is permitted. Multi-file
creation/deletion/CRLF, immutable outer ancestor mismatch/missing metadata and
shutdown drift, protected/database/SQLite nondisclosure, pre-temporary-open and
pre-publication authority loss, restart/no replay and whole-tree Roll Back are
separate focused cases. Live temporary files are preserved if stopped/ownership
proof is lost; cleanup is never an unguarded write. Installed App/Lab and actual
rendered desktop/mobile proof remain separate evidence.

## Editable new destination Results

`test_native_save.py` selectors `new_candidate`, `candidate_existence_schema`,
`candidate_invalid_absence`, `existing_candidate_empty` and `mixed_no_create`
exercise strict existence intent, actual exact new JSON Commit, intentional empty
YAML, mixed no-create omission and stale target observation.
`test_native_apply.py` selectors `new_candidate`, `existing_candidate_empty` and
`mixed_no_create` exercise actual Save-produced metadata followed by reverse
Apply, exact bytes/attributes/index, empty versus absent output, absence rollback
and late independent-target preservation. Existing `candidate` selectors retain
exact capture, source/index/owner/backup gates and uncertain-outcome recovery.
Use these affected selectors with fresh protected-runner basetemps; editing shared
modules alone is not a reason to run their entire modules.

`node ha-ops/frontend/test/cm6-prototype.test.mjs` includes both directions' native
existence-only Include/Clean/Undo/Redo, grouped history, manual clearing,
source-derived new-file BOM/uniform-EOL policy (including BOM-only source, absent
capture, manual clearing and policy-changing Reload), and existence-changing
Reload. `test_native_ui.py` selectors `new_file_icons`,
`exact_result_capture`, `native_drafts_are_isolated`, `cached_result_never`,
`per_file_reload`, `unchecked_inspection` and `unchecked_open` cover icon identity,
existence fingerprints, retained draft/history and explicit Include selection.
`test_cm6_prototype.py::test_native_candidate_http_bound_and_envelope_refuse_before_claim`
retains bounded HTTP entrypoint refusal. Normal App Shared MCP verification must
also inspect new/edit SVG icons, visible New file text and empty-source Include
availability at desktop/narrow widths, preserve manual exclusion across edits
and history, then confirm actual native Save/Apply and independently read outputs.
Strict empty JSON remains invalid; intentional zero-byte creation uses supported
YAML and the existing Include All Changes action.

## Same-task status closeout review reuse

Select `test_release_orchestrator.py -k status_closeout` with `native-files` and
`node` prerequisites and the fresh primary-GID protected runner above. These real
Git fixtures cover original task/assignment identity, extra qualification links,
linear monotonic status moves, raw bytes/modes/history, old audit ledgers and
coordinator/receipt provenance. Reuse unchanged product/Lab evidence. Include one
existing actual complete/repeat or interruption fixture for the touched runner;
the full suite remains a hosted exact-SHA publication gate.

## Temporary History UI Quarantine

Select `test_native_ui.py::test_history_ui_quarantine_keeps_changes_and_pending_recovery_without_effects`
with the existing fresh primary-GID scratch, `node`/`native-files` prerequisites
and protected runner. Add affected native page lifecycle, History request-freshness
and existing storage recovery summary/confirmation selectors. The guard executes
production render methods: normal App has no History mount, populated History mode
renders nothing, and Changes remains shown with pending Restore/Apply/Save recovery
without a diff, in normal/direct transport contexts. Rendering issues no commands.
Backend History APIs and operation-owned recovery remain unchanged.

Rebuild the tracked main bundle using installed locked frontend dependencies.
Separate actual normal-App desktop/narrow Shared MCP proof must show absent
History list/raw diff/flat chooser/new Restore initiator and retained Changes and
recovery. Component-method proof is not a screenshot or physical-device result.
History may return only after separate task 20 is implemented, reviewed and
user-accepted; no URL/feature flag or unrelated release work exposes legacy UI.
No full local suite is justified by this bounded containment; retain focused
readiness and hosted publication gates.

## Encryption Keys UX

Task 19 keeps the qualified native provider, storage schema, ingress authorization,
classic-key decryption and hybrid-key selection boundaries. Select
`test_native_encryption.py -k 'pure_identity or key_reselection or validation_http'`
for pure stdin validation, malformed/mismatch/unavailable classification, no disk
creation or authority changes during validation, arbitrary reselection and exact
catalog-preserving no-ops. Retain the adjacent provider/guard, persistent-key,
classic-key and encrypted-view teardown selectors when those contracts change.

Select `test_native_ui.py -k 'encryption_ux or encryption_auto'` for production
component debounce, serialized async ownership, stale input/file/response fences,
file text remaining hidden, explicit secret cleanup, lazy Help, read-body timeout,
stable authorization-error Retry and ordinary draft preservation on no-op.
The correction selectors `completed_import`, `initial_tree_and_key` and
`uncertain_key` additionally cover completed-effect reconciliation after form
close/edit, actual queued tree/status ownership, detached event targets, and
unknown-effect invalidation without automatic replay. Authorization refusals are
checked before JSON/body parsing across primary/follow-up/export requests.
Include the existing History quarantine and native page lifecycle selectors when
common rendering changes. Rebuild the tracked main bundle with installed locked
frontend dependencies. These checks do not replace rendered normal-App Shared MCP
proof of desktop/narrow, light/dark, keyboard/focus/disabled states and real paste,
file, reselection, no-op, Help and error flows. A fixture-only synthetic ingress
authority seam must remain outside production; record any Darwin generation seam
separately from unchanged Linux generation qualification. No full local suite is
required for this bounded UX contour; retain focused readiness and publication
gates.

## Edited Encrypted Result Navigation

The first Encryption Keys delivery proved unconditional encrypted-view cleanup,
but missed voluntary navigation with a genuinely edited CM6 Result. The regression
is covered by `test_native_ui.py -k 'dirty_encrypted_voluntary or discard_context
or encrypt_capability'`: actual ProposedSession state and native Undo/Redo must
survive Cancel/Escape without a new read, removed editor, state clone, changed
file/tracking selection, or suspended encrypted draft. Confirm explicitly purges
and unselects affected files before its captured action. Mandatory auth/source/
version/disconnect cleanup remains immediate and makes old confirmations inert.

Select adjacent file-read/draft/candidate/lifecycle/History tests when the guard
or delayed publication changes. Include cross-panel Preview, Refresh Git Source,
tracking and key-intention/selection origins before busy/pending transitions;
read/status/Help/export/same-key no-op/inactive-classic import remain unprompted.
Delayed network and module publication may not close a newly dirty editor.
Use the normal App with two genuinely encrypted synthetic files for actual native
Vaadin Cancel/Escape/Confirm, editing and Undo/Redo; plain dirty-boolean doubles
are insufficient. Measure Encryption Keys heading/body/error/button/Help left
edges at desktop/narrow in light/dark, and verify actual empty versus active-key
Encrypt visibility. Provider/storage/Linux generation qualification is unchanged.

Approval-gated tracking and Encrypt changes share one synchronous owning-Vaadin/
native-input rollback invariant. The `tracking_rollback` and `encrypt_rollback`
selectors use distinct host/currentTarget and native target surfaces, including
checked/mixed tracking and both Encrypt enable/unencrypt branches. Validate
frame-zero host property/reflected checkmark/native checked/model coherence in
the real keyboard flow; a local dialog or later render must not heal the state.

## Contextual Encryption Help

Select `test_native_ui.py -k 'encryption_help_popover or encryption_cards'` for
instance-owned Popover targeting, explicit-only lazy loading, close/retry epochs,
stale success/error suppression, safe heading/paragraph rendering, teardown focus
suppression, and sibling-card ownership. Retain the Encryption Keys UX and edited
encrypted Result selectors above when changing this shared component. Rebuild the
tracked production bundle after source changes. The normal-App Shared MCP proof
must additionally cover all four close paths, focus return, light/dark desktop
and narrow viewport containment, internal scrolling, local error/Retry, and stable
underlying page positions. Method tests do not establish rendered behavior.

## Reviewed Encryption Management

Use the existing pinned real age fixture (`HAOPS_TEST_AGE_DIR`) and fresh owned
primary-GID protected-runner scratch. Select `test_native_encryption.py -k
'management or storage_format_only'` for mixed Git/live provenance, absent live
Git files, exact new-file tracking, absent initial scope, persisted-only ordinary
Save, pending-new plaintext refusal, identity/policy/authority/index drift,
inspection/finalization without replay, and real no-op ciphertext reuse. Existing
native Save ownership, candidate, scope, index, transport and recovery tests are
reused for the shared execution engine; select affected ones when that engine
changes. Existing encryption provider, Apply recovery and containment tests retain
their separate qualification boundary.

Select `test_native_ui.py -k 'management or encryption or dirty_encrypted or
rollback_restores'` plus the strict client native-control contour for immediate
retained-row projection, status-only reconciliation, complete Encrypted lists,
unknown-outcome recovery, explicit review purpose, lazy Help, and real CM6 discard
preservation. Normal-App Shared MCP proof must use actual command HTTP and a
local disposable Git remote/provider, inspect committed decrypted bytes, and
cover slow/error checkbox geometry, review/Cancel/ack/final confirmation,
light/dark desktop/narrow, aligned keys, and factual locks without Changes
management notices. Fixture authentication stays outside production. No broad
product-local suite or live HA operation is required by this contour.

## Selection Rules For Missing Paths

Use the protected runner with fresh private primary-GID scratch and an explicit,
never-reused basetemp. In `test_native_workflow.py`, select `absent_selection`,
`missing_selection`, `missing_recursive_selection` and `deleted_only_selection`
for retained deny rules, Git-backed deleted directories, exact file rules,
unsafe ancestors and bounded source lookup. Qualified regular Git leaves use
one sorted index and slash-delimited binary search; no ancestor-prefix copies
or repeated full-tree search are needed for each rule. Preview witnesses omit
only synthetic missing-directory issues and preserve actual unsafe entries.
Select `aggregate_app_root` and `supported_live_home` for existence-independent
aggregate-root refusal, preserved stored rule bytes and supported root positives.

In `test_native_encryption.py`, select `local_selection_proposal_keyless`,
`missing_selection`, `absent_selection_rule` and `selection_diagnostic_real_http`
for real HTTP review/confirmation, no preparation effects, exact control
publication, source freshness and interrupted local finalization without a
second push. A same-worker refusal before the sole push launch records the
existing `rejected_local` phase before strict cleanup; a crash before that
record or an already issued publication retains the conservative fence.
The `pushing` checkpoint regression covers refusal immediately after the durable
phase change, before the first guarded owner check as well as inside the final callback.
Inspect never repeats publication. The HTTP cases need a local loopback listener. In
`test_native_save.py`, select `selection_rule_diagnostic`,
`selection_diagnostic_snapshot` and `selection_diagnostic_expected` for bounded
input-owned paths, matching review nonces, safe reprojection and distinct fixed
diagnostic reasons. No live HA changes, new provider or frontend build is
required for this backend contour.
