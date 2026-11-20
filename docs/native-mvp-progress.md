# Native MVP implementation progress

## Timebox result

Four independently reviewed local code increments were completed in about
63 minutes, including final bookkeeping. No new task started after the
60-minute boundary; the final task began before it and finished within the
user-authorized 90-minute ceiling. Full task 6 is still in progress.

| Local commit | Delivered backend contour | Remaining boundary |
| --- | --- | --- |
| `1a55af8` | M03-M07 native repository, scoped fetch and managed-path foundation; compact M01/M02 command record | Production authentication and current App runtime qualification |
| `bde6243` | M10 readable confirmed selection and partial M11 live candidates | Git-ignore/index eligibility and public folder UI |
| `9ddb4cd` | M17 numeric UID/GID/full-mode capture and deterministic manifest | Metadata write policies and Git publication |
| `e0f7a02` | M13-M14 exact selected raw Git patches, including new files without staging | Index preparation, public Preview/approval and workflow integration |

These modules are dormant: current public UI/API operations have not switched
to the native workflow. No release/version/tag, publication or live HA change
was performed. The preexisting unrelated Backlog history deletion was preserved.

Final complete suite: **983 passed, zero skipped, 89.77 seconds, 10 workers**.
This includes 279 new native tests and 704 existing cases. All four increments
have three clean independent final tester passes; two needed one correction
round. Four concrete defects were fixed: symbolic ref redirection, a private
backup exclusion assuming a slug, malformed-name inventory refusal, and process
cleanup masking its primary failure. Final release-readiness: 5 passed.
Actual model/effort metadata was not exposed by the collaboration runtime;
requested settings were recorded without claiming runtime verification.

| Phase across the whole timebox | Approximate wall time |
| --- | ---: |
| Required context, architecture, risks and handoffs | 15 min |
| Implementation and focused development checks | 22 min |
| Independent review, correction and retest | 18 min |
| Cleanup, commits, progress and test documentation | 8 min |

These are rounded root phase measurements, not summed agent effort or billing.
The full-suite time is included in review, not added again. Fixed overhead is
most visible in repeated role bootstrap, manual registration and report-shape
retries. Three fixture issues required adaptation (exception
identity, non-UTF-8 creation and Unix-socket path length); no broader framework
was added. Reusing M00 evidence, idle agents ending bootstrap turns, deduplicated
findings and one shared complete-suite owner reduced repeated work. The next
session should group adjacent integration work into one coherent reviewed
scenario rather than repeat a fresh intake for each small module.

## Linux primitive evidence and limits

The existing local Colima profile was already running. A cached Linux/arm64
App 2.6.1 image contained Git 2.54.0 and Python 3.14.8. Disposable containers
without networking or host mounts, with read-only root filesystems and a small
tmpfs, passed indexed skip-worktree ignore fallback, nested negation,
worktree-policy precedence and external control-blob staging without a live
copy. A non-root fixture also verified the current read-only metadata adapter
with UID/GID 12345:23456, mode 6750, parent mode 1750 and fresh recapture at 0640.
Owned containers exited with automatic removal; the metadata container's
absence was verified. No VM was started and no package/image was installed.

This is exact cached-runtime evidence, not current App qualification: the
current Dockerfile differs from the cached 2.6.1 build. Git normalization and
pre/post replacement observation also do not constitute an atomic live snapshot.

## First local increment detail

M00 was explicitly approved. The first reviewed increment is committed as
`1a55af8`: dormant native repository and managed-path foundation (M03-M07),
plus the compact M01/M02 command/effect design. It does not activate a public
workflow. M05 production authentication, actual App Git qualification and
future operations remain pending; full task 6 is not complete.

Proof: one complete suite passed 778 tests in 78.87 seconds. Following the
isolated native-guard correction, 88 native tests passed; all three independent
reviewers passed the corrected snapshot. Final release-readiness: 5 passed.
No version bump, release tag, publication, VM or live HA changes were made.

## Timebox and observed costs

The user authorized 60 minutes for sequential work, allowing only the last
started task to finish within 90 minutes total. First increment elapsed about
20 minutes; these are wall-time measurements, not billed agent effort.

| Activity | Approximate wall time | Observation |
| --- | ---: | --- |
| Required context, architecture and risks | 6 min | Existing M00 evidence reused; structured registration and report shape retries add overhead. |
| Implementation and focused tests | 6 min | Process lifecycle and metadata/path safety fixtures cost more than Git command wiring. |
| Independent review, correction and retest | 7 min | Two actual defects: textual symbolic-ref redirection and private-backup exclusion assuming a slug. One correction round; duplicate findings consolidated. |
| Cleanup and local commit | 1 min | Preserve unrelated Backlog edits and durable proof; no publication. |

The full suite itself took about 79 seconds. The larger costs were serialized
handoffs and safety proof, not test runtime. Reuse unchanged test evidence,
run one full suite per relevant snapshot, use report templates, and keep
conceptual fixes shared across duplicate findings. Required independent checks
remain in place.

## Selection and live-candidate increment

M10 now has a dormant folder-selection adapter: Git key
`.ha-ops/selection.json`, confirmed working document `/data/native/selection.json`.
Version 1 contains only `version`, `include` and `exclude`. Paths are canonical
managed folders; the most specific ancestor rule wins, including reinclusion
below an exclusion. Unknown fields/versions and unsafe paths are rejected.
Absent folders remain configuration for future descendants.

Constructors, drafts, loads and inventory do not persist anything. Explicit
confirmation atomically writes only the data document, refuses corrupt or
unsafe existing state, and never invokes Git. Fresh installs load empty;
existing Git proposals require explicit review and confirmation. Refresh,
restart and update reload configuration only, never operation approval. Public
caller review freshness remains a future integration gate.

M11 is **partial**: metadata-only live candidate enumeration returns exact
safe regular-file paths in byte order, explicit refused/unavailable issues and
an incomplete flag. Excluded subtrees are pruned unless a deeper inclusion
needs traversal. Future descendants appear on the next enumeration. Results
explicitly remain **not Git-qualified**: no ignore-policy evaluation, tracked
missing paths, index preparation or approved Git path set is supplied.

Implementation and initial focused checks took about seven minutes after
dispatch; one review correction took about two additional minutes. Review found
that CR/LF live filenames could escape the inventory refusal boundary, including
unselected siblings. Four real-filesystem regressions now prove selected unsafe
names produce explicit incomplete issues while unrelated names preserve a
complete safe result. Final focused selection, native foundation and release
readiness checks passed 143 tests in 2.29 seconds (50 new selection cases).
The non-UTF-8 filename boundary uses injected name/stat metadata because this
macOS filesystem refuses creating such names. The independent final review passed; the final series suite above covers
the completed source. Its earlier focused evidence was reused during iteration.
No production caller, dependency, public UI, live change or publication was added.

## Read-only metadata foundation

M17 now has a dormant numeric metadata capture and minimal manifest adapter.
It observes exactly the selected regular files plus their managed-directory
parents: `homeassistant` and descendants, or `addon_configs/<actual directory>`
and descendants. It excludes the binding root and `addon_configs` container;
empty input is inert. Missing, refused, symlink and special paths fail the
whole capture. No file contents or unrelated siblings are read or enumerated.

Frozen records retain numeric UID/GID and all `0000`–`7777` permission bits.
Readable deterministic JSON uses one `entries` array, exact fields, four-digit
octal modes and reversible filesystem paths, including non-UTF-8 POSIX bytes.
Strict parsing rejects duplicate fields/paths and inconsistent parent closure.
There is no format version or evolution mechanism in this increment.

Each capture observes current attributes again; a manifest is a bounded
observation, not durable freshness or Git eligibility. No public caller,
persistence, index preparation or permission write is implemented. Apply's
approved-delta/preserve-current policy, historical Restore metadata and rollback
remain separate future write policies. Portable host tests do not qualify
current App Linux ownership, mounts or its Dockerfile runtime.

## Dormant display Preview

M13-M14 now have a display-only reader returning immutable raw Git patches for
exact selected paths against a full pinned SHA-1 commit. Git supplies tracked
modification/deletion and binary patches; new files use its no-index diff from
the validated binding root with stable repository-relative headers. Only that
no-index call accepts exit 1 as a successful difference.

The reader requires selected ordinary-index entries already equal to the
source mode/OID, and rejects selected missing, divergent, unmerged,
assume-unchanged and skip-worktree states with a preparation-required refusal.
Unrelated index states do not block the selection. It never prepares an index,
writes objects/refs/live files, persists approval, or activates a route/UI.
Empty input is inert; a later failure withholds all earlier patches.

No-follow observations traverse binding ancestry and live components, including
safe missing parents for deletions. Observed replacement withholds the result;
unrelated directory additions do not invalidate parent identity. These checks
do not provide an atomic snapshot or exclude transient replacement; stronger
hostile transient-swap hardening is outside this approved increment.
Git attribute normalization and `core.filemode` remain its
explicit content/mode policy. Current App runtime and M11/M12 preparation,
M15 freshness/approval and M16 UI qualification remain pending.

Focused proofs cover raw text/binary patches with isolated `git apply --check`,
index refusal states, exact unusual paths, unsafe components, no-write
fingerprints, failure withholding and controlled external configuration.
A real macOS sandbox output-limit probe also exposed denied process-group
cleanup masking the primary Git failure. The runner now preserves that failure
with an explicit cleanup-unverified diagnostic, closes pipes, attempts direct
child termination and bounded reaping, and never reports cleanup denial as
success. Injected denial tests cover already-exited and live direct children.

## Next increment

Qualify native Git ignore sources and ordinary-index preparation for the full
M11 boundary before exposing selection as Git-approved scope. M08-M09 UI, M12
exclusions, production runtime/auth, Save, Apply, recovery, Restore and public
wiring remain pending.

## One-scenario process trial

Status: armed for the next agreed implementation scenario; not yet executed.
The user authorized trying the proposed process changes and evaluating their
effect. This is local to this repository and expires after one scenario; it
does not start a new product run or extend the preceding time grant.

Use one accepted end-to-end user outcome, one audit run and one team across
its internal MXX slices. Preserve separate architecture, risk, implementation
and three independent verification roles, all required checks and commit gates.
Use existing report templates, a shared concise handoff and portable fixtures;
do not add automation infrastructure merely to run the experiment.
Automatic collection of every report field is not implemented by this edit.
Existing templates/validation and tool-derived facts are the initial mechanism;
measure remaining manual report work before changing central audit tooling.

| Measurement | Previous timebox baseline | Pilot result |
| --- | --- | --- |
| Root elapsed time | About 63 min | Pending |
| Context, architecture, risks and handoffs | About 15 min | Pending |
| Implementation and focused checks | About 22 min | Pending |
| Independent review, correction and retest | About 18 min | Pending |
| Cleanup, commits and documentation | About 8 min | Pending |
| Preparation plus delivery share | About 37% (23/63) | Pending; target at most 25% |
| Audit roots / role starts | 4 / 24 | Target 1 / 6 for one scenario, subject to runtime rules |
| Completed user scenario | Four dormant backend increments; public workflow pending | Name the outcome and prove actual completion |
| Quality evidence | 983 tests passed, no skips; three clean final testers per increment | Acceptance map, required checks, skips, open/escaped defects |

Also record report-shape retries, duplicate checks and their justifications,
correction rounds, environment/fixture fixes and external waits. Count all
wall time once; parallel role effort and billed cost are separate quantities.
The historical phase values are rounded estimates, so report the new raw
timestamps rather than implying precise baseline instrumentation.

Success requires the full agreed scenario, no unresolved in-scope findings,
and every applicable quality gate passed. Reduced preparation/delivery share
is the efficiency target; test count or fewer reported defects alone cannot
establish unchanged quality. A result missing public integration or required
platform/browser evidence remains partial even if it is faster.

Compare overhead share, repeated work and actual accepted outcome, not just
total minutes: the next scenario has different complexity. One run provides
directional evidence, not a controlled A/B or proof of long-term defect rates.
Finish with a retain/adjust/reject recommendation; adopting a permanent process
requires the user's decision. The repository-local instruction section can be
removed independently if the trial is rejected.

## One-scenario local integration pilot — implementation checkpoint

Accepted outcome: in the actual local App, choose recursive actual folders,
confirm their configuration, then display a real native Git preview and numeric
metadata against a pinned Git source. Refresh Git Source is an explicit separate
preparation action. The native card has no Save/Apply or file approvals. This is
an intermediate local integration; the complete native MVP is not claimed.

The implementation reuses the approved M00 Git/path/scope/metadata/preview
adapters, existing durable command claims/run lock, Lit/Vaadin and existing
harness. No dependency, release/version/tag, live HA or production network
change was introduced. Backlog's preexisting historical deletion is preserved.

Acceptance proof at the implementation checkpoint:

| Criterion | Executed proof |
| --- | --- |
| Real public App flow | Shared Playwright MCP: Refresh, lazy folder expansion, recursive Include, exact Confirm dialog, real raw Git result and numeric metadata |
| Exact selected union and policy | Disposable real Git tests: edits, additions, tracked deletions/missing folder, nested indexed-only negation, normal tracked files, metadata info/exclude, ambient global excludes suppressed, and discrepant-policy blocked additions |
| Read-only Preview / limited Confirm | Live and metadata/index/ref/selection byte+mode/UID/GID fingerprints; Confirm changes only selection.json; observed live/policy change withholds the result |
| Metadata honesty | Same-commit permissions history, numeric current values, parent closure, metadata-only change and absent historical values |
| Concurrency and replay | Real App API runner: held real native command rejects HTTP and WebSocket peers; duplicate ID is diagnostic, stale generation refuses; failures release run lock |
| Display lifetime | Shared MCP reload/new tab blank result with confirmed configuration retained; component test also rejects a late response across reconnect |
| Rendered appearance | Desktop/mobile screenshots inspected; mobile viewport/scroll width 390/390; held controls have RGB 233/236/239 fill and muted text |
| Unsafe/corrupt/unknown input | Symlink/private paths withheld, invalid manifest and interrupted preparation not ready, staged/conflicted/unknown flag index refused without replacement, source/configuration changes refused |

The developer's initial rendered smoke ran before sealing/reviewer dispatch.
An initial legacy harness hold was allowed to time out and created its expected
recovery fence; that temporary fixture was discarded. The successful two-tab
native concurrency proof uses a scheduling gate around the real native adapter,
not synthetic patch data. Initial check-ignore probes exposed Git's required
stdin NUL framing and incompatibility with global literal pathspec mode; the
qualified native invocation and regression fixtures cover both.

The host's advertised Shared Playwright JavaScript runtime actually imports
direct Playwright. Rendered work therefore used the actual Shared MCP tools,
with owned sessions/tabs and temporary local harnesses. The repeatable Node
preflight is honestly API/real-Git coverage and never opens a browser/profile.
Local loopback binding required the supported elevated sandbox path.

Timing checkpoint: shared grant began 21:53:58Z; registered development began
about 22:00Z; first rendered real-Git flow passed at 22:07Z. Focused checks and
failure/policy/lifecycle coverage followed within the same team/run. One root
owner still owns the final complete matrix, and all three independent testers
must pass the sealed snapshot before any commit. Final review/correction,
cleanup/delivery timings, report retries and the retain/adjust/reject decision
remain to be recorded by the foreman after those gates. The pilot's permanent
adoption still requires the user's decision.

Before seal, the foreman identified one scope-isolation failure class: policy
reads and name/count validation could include unrelated repository-only paths.
Preparation now observes only safe managed/root policy presence, Preview reads
only safe selected ancestor policies, and unrelated Git identities remain opaque
NUL-framed index entries. Regressions cover private/unselected policies without
live content reads, newline/non-UTF8 repository-only names through native Git
index framing, legacy entries and a bounded 2,100-entry unrelated tree. This was
corrected before independent review, within the same implementation package.
The final focused native matrix passed 300 tests in 12.73 seconds; the real
App HTTP/WebSocket fixture preflight also passed after that scope correction.
A rendered HTML-looking raw patch remained literal text with zero script nodes
and no execution. Full repository verification remains the root owner's gate.


The first independent review returned two duplicate parent-metadata findings
and one mobile provenance overflow. The foreman's final contract check also
required effective inherited/mixed folder selection and inherited dark theme.
One correction package observes deletion-only parent directories separately
without weakening the metadata Manifest closure, replaces the two rule boxes
with one effective Vaadin checkbox per folder, clears descendant overrides on
branch toggles, wraps full provenance hashes, and maps native Vaadin controls
and content to existing HA theme tokens. Missing parent directories remain
unavailable; directory identity/UID/GID/mode is rechecked after Preview.

Correction proof: 157 affected native/UI/metadata/previous-preview tests passed
in 22.95 seconds, and the independently supplied deletion regression now passes.
The real App API/WebSocket preflight passed again. Shared MCP verified inherited
child selection, parent mixed state, re-inclusion below an excluded parent,
and selecting a mixed parent clearing descendant overrides. A real deletion
branch showed current parent UID501/GID20/mode0750 with its file still deleted.
At mobile width390, full indexed-fallback policy provenance wrapped with body
scrollWidth390 in both light and HA dark themes. Dark native host/code surfaces
computed to RGB32/33/36 and48/49/52, content and Vaadin control text to241/241/241,
and muted text to181/185/192. Screenshots were inspected outside release inputs.
The original full matrix was 1,004 passed with zero skips; the designated
integration owner determines the final required retest after this correction.
