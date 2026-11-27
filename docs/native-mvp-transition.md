# Native 3.x first-start contract

This implements the approved November 22, 2026 private-state transition from
2.6.4 to the intended native 3.0 product. It does not activate 3.0, change the
App version, publish, install, or qualify the complete native-only product.
Destructive transition runs only for a supported numeric `3.x.y` application
version. Intermediate `2.x.y` builds perform persistent SSH bootstrap and retain
legacy startup repair; malformed and unsupported major versions refuse startup.
Requests, options and environment variables cannot activate the transition.

## Persistent authentication and the handoff prerequisite

Every startup validates `/data/auth/ssh` and the standard `/root/.ssh` symlink.
Private directories are `0700`, imported files `0600`, with the process's
supported numeric ownership. A correct link retains its inode. An absent link
is created. A real available SSH directory is imported as a bounded flat set of
regular, unlinked files; unsupported links, configuration/directory shapes,
unsafe ownership/modes and conflicting destinations refuse without overwriting
copies. Identical destinations permit an idempotent retry. Source bytes are
read back before the proven old directory is retired; durable copy/ownership
markers make a completed quarantine removal safe to finish after interruption.

The complete generated pair moves from legacy `/data/work/generated_deploy_key`
and `.pub` to `/data/auth/ssh/generated_deploy_key` and `.pub` before cleanup.
Generation and public-key display use those canonical paths. Native fetch
identities remain temporary, private and bounded under `/data/auth`, outside
legacy work and the standard SSH directory. Manual keys stay byte-for-byte in
the existing protected App option and keep precedence. Bootstrap never generates
an identity, merges trust, scans host keys, changes the configured remote or
weakens the existing hardened SSH command. The standard SSH trust location now
has persistent backing.

**Trust that existed only in an already removed old container is unavailable.**
The installed 2.6.4 image does not contain this new startup module. Do not invoke
`native_transition` there as though it had already shipped. Production upgrade
therefore has a deployment prerequisite: qualify an available-source pre-upgrade
handoff while the old container still exists, staging exact useful SSH/trust
files in persistent `/data/auth/ssh` with private modes and verified readback.
The November 23 isolated qualification adds a self-contained, bounded
[available-container helper and procedure](native-mvp-lab-qualification.md#handoff-supported-procedure).
It passed in reconstructed historical 2.6.4 App source with the new module absent;
that runtime used the recorded current base/packages, not the historical deployed
binary. It does not perform or qualify the production handoff. Container recreation must wait for that prerequisite or a separate explicit trust-recreation decision. An empty/new trust
store is reported as unavailable old trust, never as preserved trust. No key,
trust contents or identity hashes belong in logs, Git or public diagnostics.

## Ordered local transition

Startup runs before HTTP workers. A private file lock serializes bootstrap.
`/data/native-transition.json` contains only bounded schema, phase, numeric
identities, planned private paths, completion progress, generation barrier and
source-readiness status; it contains no old command payloads or authentication.
Atomic writes fsync files and parent directories and refresh authority before
publication.

1. Preserve and verify available authentication. Preserve options/settings and
   `/data/direct-auth`; the final M27 direct-access decision remains open.
2. Plan exact old private roots and a generation strictly above all supported
   old current/accepted generations before deleting state. Only an absent file
   means missing authority: existing state, sidecar, journal and SSH handoff
   records must be JSON objects; null/falsy non-objects refuse before cleanup. Corruption and
   exhausted JavaScript-safe generations refuse startup.
3. Remove only recorded, owned old work, releases, diff artifacts, native
   metadata, state and identified state sidecar, plus recognized legacy Git
   storage at the configured private repository path. Repository configuration
   alone is not ownership evidence. Protected, overlapping, outside, symlink,
   replaced or mounted cleanup roots refuse. Linux kernel mount inventory also
   rejects mounted descendants and mounted ancestors strictly below `/data`,
   including same-device bind mounts; the intended `/data` backing mount remains
   allowed. Unknown
   siblings and all managed live roots remain untouched.
4. Persist per-root progress, then `legacy_cleaned`, before creating any fresh
   native storage. Partial removal resumes the same recorded identity. Cleanup
   never repeats after this phase; unknown/replaced new native resources are
   preserved and require inspection.
5. Initialize owned `/data/native/repository.git`, publish clean state at the
   new barrier, and rebind `OperationStore`. Use existing hardened fetch and
   external index preparation, with fresh route/options/version/mount/journal
   checks after waits and before index/prepared/complete publication. No live
   checkout, reset, clean, permission change, service call or remote push occurs.
   Remote control files remain indexed history and never confirm selection.

## Local completion and source readiness

Local transition completion and Git readiness are separate facts. With a valid
configured source, first startup fetches and prepares the ordinary external
index. Missing source/key or a completed, reaped fetch refusal can complete the
local transition with `source_status=setup_needed`, no index/prepared approval
and an explicit unprepared-source message. Existing Generate Key and Refresh
remain reachable. The user explicitly configures/generates a key and requests
Refresh; source-consuming operations stay blocked until source preparation.

Git metadata and temporary/lock settlement are common incomplete-transition
authority, not a fetch-error-only check. The trusted freshness guard validates
settlement before reusing initialized storage, after waits and before index,
prepared/source-prepared or complete publication. A successful fetch or ordinary
retry never settles a previous unknown temporary. Unknown resources are preserved
for explicit inspection; transition does not delete them automatically. Durable
completed ordinary 3.x restart retains its separate preservation contract.

This fallback accepts only known source-stage cases after ownership, auth,
journal and Git metadata validation, with no index, prepared file/temp, lock, unsettled worker or Git temporary
object/pack/quarantine/commit-graph resources. Settled fetched objects and a
legitimate remote branch named `tmp_branch` remain allowed. Generic Git failures, timeouts/uncertain cleanup, unsafe
metadata and unknown partial effects remain fatal. Fetch objects/tracking refs
may exist inside the proven fresh owned repository; they are not an approval.

Before replacing an existing startup index, preparation proves an exact existing
prepared baseline or the current tracking source's exact read-tree/eligible-skip
state using the existing Git index verifier. An owned repository directory alone
never qualifies new staging. Unknown rows/flags, changed tracking authority or
partial prepared-without-index state refuse and preserve bytes. Index/prepared
inputs are pinned across fetch and publication; a returned fetch cannot insert
staging and have it overwritten. Clean proven interrupted preparation remains
resumable. No second index parser, merge or recovery engine is introduced.

A completed 3.x restart bootstraps SSH and reconciles only native operation
fences. It does not fetch automatically, clean private roots, reset selection,
invoke legacy repair, regenerate keys or replay Save/Apply/Restore. New native
selection, prepared source and recovery remain intact. Every restart expires old
command authority through the existing generation boundary. A stale old
`native_confirm_selection` envelope cannot repopulate selection.

## Qualification

Disposable host tests exercise actual `server.main` with the network listener
replaced, real local bare Git, own generated keys and injected private roots.
The actual command/HTTP handler covers setup, Generate Key, explicit Refresh and
stale-generation refusal. `run.sh` source proves it execs that entrypoint without
unconditionally creating legacy directories. No UI component or access channel
changes in this slice.

macOS tests use a trusted constructor-injected mount inventory; this is not a
production bypass and does not prove Linux mount behavior. The implementation
uses decoded Linux `/proc/self/mountinfo` and descriptor-safe standard-library
removal under a stable container mount namespace. Recorded identities are
rechecked immediately before public descriptor-safe `shutil.rmtree`; observable
replacement after waits refuses. This pre-serve boundary assumes no supported
concurrent App writers. It does not claim atomic historical-inode/ancestor
pinning against hostile same-UID changes between immediate syscalls or arbitrary
privileged remounts. The actual Alpine/s6 image and production upgrade/handoff
remain unqualified. Full native-only API/UI activation and M27 remain pending.


After semantic Git qualification, exact immutable index/prepared bytes remain
bound through every later metadata wait and prepared/journal publication guard.
Each guard ends with a pure descriptor-relative filesystem comparison; it does
not introduce another unguarded Git wait. Setup-unavailable completion binds
the proven absence of both files in the same way. Changed or missing qualified
inputs refuse and preserve unknown staging. Completed ordinary restart remains
a preservation path.

Raw binary index observation has a separate 8 MiB ceiling; Git framing and
control JSON retain their 1 MiB ceilings. Git v2/v3 entries use 62/64 fixed bytes
plus pathname and 1–8 padding bytes, versus about 53 bytes plus pathname in the
existing framed stage rows. Thus a supported 1 MiB framed source produces under
about 1.4 MiB of base index entries; 8 MiB leaves substantial normal-extension
headroom. Split-index, untracked-cache, fsmonitor and sparse-index features stay
disabled. This is a bounded normal generated-index allowance, not support for
arbitrarily inflated extensions. See the [official Git index format](https://git-scm.com/docs/gitformat-index).
