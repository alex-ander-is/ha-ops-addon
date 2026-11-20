# Native MVP implementation progress

## Completed local increment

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
macOS filesystem refuses creating such names. Independent final review remains
a delivery gate; the unchanged broader code retains its earlier 778-test suite
evidence, without claiming a new full-suite run for this increment.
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
