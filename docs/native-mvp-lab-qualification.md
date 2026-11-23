# Isolated runtime qualification — November 23, 2026

This records the current App/container evidence for M02/M05/M22/M31 and the
remaining M27 access and implementation gate. It does not qualify an installed
HAOS App, a production upgrade or a release. The prior native-only audit is
closed in baseline `8249697`: M32–M34's API/Vaadin retirement is delivered.
The accepted local implementation boundary is 30/35 M steps (85.7%, unweighted);
M02/M05/M22/M27/M31 remain separately qualified/partial below. Task 6 remains
IN_PROGRESS; the deferred device replacement feature is unchanged.

## Runtime and source binding

The current tracked `ha-ops/Dockerfile` and its exact tracked context were built
in the existing `ha-ops-dev` Colima engine, without host dependency installation
or a replacement VM. Context manifest SHA-256:
`d4b2b6fb9279f0c641f30c0312cee0edff6e54aab693f6e27a5b4dfc3ee31ed1`.
Source commit: `82496970cbe343a09cc50770f67e48cda1b064f8`.

- Resolved `ghcr.io/home-assistant/base:latest` digest:
  `sha256:58422480a299b16b6ea376c2167463206d430619ed02b40cd687c8bd6875519e`.
- Current App image:
  `sha256:f893e015c95faa48e53272168b759bbf2bdef81be0011c6110ec903d090caf4e`.
- Linux arm64, Alpine 3.24 / HA base 2026.11.0; kernel `6.8.0-117-generic`;
  Git 2.54.1, Python 3.14.10, OpenSSH 10.3p1, `libcrypto3-3.5.9-r0`.
- The mutable base and package results are observations for this build, not
  an immutable promise made by the Dockerfile tag.
- A separate copied context changes only its version to `3.0.0` for destructive
  gate qualification. Tracked `ha-ops/config.yaml` remains `2.6.5`.

Retained audit artifacts include the resource ownership manifest, image
inspect/build logs and context/source manifests. They bind the exact containers,
labels, images, volumes and scripts outside release inputs. Own SSH runs
use a Docker `--internal` network, fixture-only keys/host trust and a bare
remote; no production endpoint, credentials, agent or user remote is used.

## Acceptance and evidence map

| Boundary | Executed proof | Limit / reuse |
| --- | --- | --- |
| M05 real configured SSH | Actual NativeAuth + public native_prepare transfers objects; first standard trust established, exact trust survives new containers; changed host and wrong manual key with valid generated pair refuse; private identity directories cleaned | Python entrypoint override initially; default App entrypoint subsequently fetches the same own SSH source. No host-key bypass, trust reset or keyscan. No claim about HTTPS or a deployed HAOS installation |
| M31 actual entrypoint / version gate | Current image default s6 → `/run.sh` → `server.main`: 2.x preserves legacy roots and never creates transition journal; copied-context 3.x removes planned old roots, fresh-fetches/indexes and starts with absent/unconfirmed selection; generation exceeds every recorded old accepted generation | Actual Linux default startup, not an installed Supervisor-managed App. Original options/auth/direct-auth and live bytes/UID/GID/mode2640 preserved |
| M31 completed restart | Stop fixture SSH, restart default 3.x App, retain confirmed scope; repeat with a real HTTP-created native Restore snapshot/recovery and preserve original operation | No automatic fetch, cleanup or approval replay. Opaque direct-auth data preservation does not implement a direct access channel |
| M31 interruption and unknown resources | Inject interruption after durable legacy_cleaned; resume preserves newly created work. Actual Linux nested mount `/data/work/nested` refuses before cleanup/journal. Late metadata wait stages unknown index row; refusal preserves index and does not publish complete | Existing pre-serve stable private-storage/no concurrent App writer model. No hostile privileged remount or same-UID syscall-gap claim; extensive unchanged host adversarial proof reused |
| Available-old trust handoff | Self-contained helper runs in reconstructed historical 2.6.4 source image with new module absent; exact/idempotent readback preserves originals, manual option and settings; new 3.x fetch succeeds using persistent trust | Historical App source `37d9d3583a12edbb76eb2ed3376bbc0ff3e8f04c`, reconstructed on today's recorded base/packages, not an archived deployed binary. Available old container/source is required |
| Handoff refusal | Own conflict, source/destination partial pair, source symlink/hardlink, destination link and unsafe private mode refuse while originals remain exact | Flat bounded shape only; see helper procedure. No universal migration or removed-container trust recovery |
| M02/M22 ordinary Apply | Final-image native Git apply preserves a compatible edit added after review and unapproved current 2640 mode, creates a selected file with 0600 and deletes only the selected live file; actual unavailable Supervisor retains recovery; explicit rollback restores bytes/existence/mode and retains unavailable-validation recovery until explicit Leave | Ordinary index and omitted file remain exact; this qualifies actual Linux Git apply, not HA validation/reload |
| M02/M22 Save and exact Restore effects | Actual HTTP Save publishes own child over encrypted SSH, sole reviewed parent, exact numeric2640 manifest and unchanged live inputs. Actual HTTP exact Restore writes historical raw bytes and Linux setgid2640; unchanged ordinary index/omitted live file | Real filesystem effects, actual production adapters; no real Supervisor exists in the Docker fixture |
| Explicit recovery effects | Missing Supervisor fails in validating; actual Inspect finds owned snapshot. Completed App restart preserves recovery. Explicit Roll Back restores newer raw bytes/mode0640 with unchanged index/omitted file, keeps recovery when validation remains unavailable; explicit Leave then resolves | No claim of successful HA validation/reload or completed HA rollback. Prior unchanged engine/compatible-edit/failure matrices remain applicable |
| M22 capacity observation | Real descriptor fstatvfs observations at private/live/App mount paths report available bytes/inodes; actual Apply/recovery capacity admission ran | Owned named volumes share the same backing st_dev/pool. No independent pool, disk exhaustion or HAOS mount qualification is inferred |
| M27/Core-stop/App classes | No enablement or production lifecycle edit | Base HA Ops Lab access remains unestablished at this checkpoint. Native stop/start transaction and verified installed-App mapping are missing implementation, in addition to actual ingress/Core-stop qualification. Restart, .storage and App-service gates stay blocked |

Final independent review is pending. This is an acceptance/proof map, not a
count-based quality claim or closure of all five remaining M steps.

## Exact SSH lease classification correction

Actual Git 2.54.1 omitted the username from the local porcelain `To` line for
`ssh://git@host/path`, while retaining exact stale-info rejection framing. The
original strict classifier expected the configured string verbatim; it therefore
kept a conservative uncertain Save fence even though this local Git outcome
proved no update was sent. The owned remote contained only the injected
concurrent child. No lease bypass or unintended publication occurred.

The bounded correction accepts either the exact configured destination or only
the username-redacted rendering of a validated SSH URL or SCP route. Return 1, exact
candidate/ref, local `[rejected] (stale info)`, single complete frame and `Done`
remain mandatory. Banners, foreign routes, extra/remote rejections, truncated
output, other exit codes and unverified process-group cleanup retain the
original GitFailure/fence. The same bounded actual SCP-style probe also proved
username redaction; its validated exact `user@host:path` → `host:path` rendering is accepted with the
same single-frame/ref/commit/exit/cleanup constraints. No retry, URL
normalization or trust relaxation was added.

The rebuilt current App image is
`sha256:1989ab83ed9fb501d21dc97009e3f79b4bcf7998e5620dfd63179b7dd22d4d38`;
context SHA-256 is
`acbe7e538ed6fc6eebf9b5169836232729a4fbd808e8f43bac6c6c369a733e39`.
Its context delta contains only `app/native_git.py` and its regression file;
installed runtime delta is only `NativeGit.publish_child`. The resolved base,
all other methods/modules, run.sh/config and UI match the first image. Therefore
prior nonpublication SSH/startup/transition/Restore evidence is reused; the
actual encrypted URL/SCP lease/remote-ahead/missing-key contour passed on this
image. Both forms preserve the concurrent remote child and restore the owned
index; missing key refuses before transport with trust unchanged and no private
identity directories/Git/SSH children remaining.
Nearest strict-framing, cleanup-uncertainty and Save-lease controls passed;
independent final review remains pending. No complete module/suite/browser rerun.

## Diagnostics versus product results

The first encrypted fetch completed its assertions and established trust, then
the reporter failed because the image lacks an `openssl` CLI. Metadata was
corrected using `ssh -V`/installed package information; trust was retained and
never reset to manufacture another first-trust pass. One HTTP probe omitted the
required command field and received 400; one restart reporter expected a
nonexistent evidence key. Corrected probes verified the existing resulting
state; neither was a product failure. Logs are retained externally.

## Handoff mode correction after initial review

Initial contract/integration review accepted the bounded partial scope; failure
review found one private-mode class. A restrictive umask could leave new files
at0400, idempotent owner-only directories stayed0500, and an existing sticky
private directory retained1700 despite a successful helper result. Originals
remained safe; exact0700/0600 target postconditions were not established.

The correction normalizes new owned descriptors and preflight-qualified exact
owned destinations with fchmod/fsync and full-mode readback: directories0700,
files0600. That correction refused unknown/foreign/link/hardlink destinations
and directory aliases; the later file-alias correction below completes the
original identity disjointness check. Unsupported exact-mode readback refuses;
the file-alias correction qualifies original identity preservation separately. The three actual reproductions and nearest
source0400/idempotent/foreign/collision controls pass. One network-disabled cached
Linux mode-only proof confirms regular-file4600 was retained before the helper
and normalized to0600, alongside sticky1700/owner0500/umask0200. The initial
macOS regular-file set-ID attempt was unqualified because the kernel stripped
the bit before the helper; it is not counted as a passing special-file proof.

This delta changes only the standalone helper, its persistent registered guards
and documentation. Installed App inputs including NativeGit and image provenance
remain unchanged; encrypted SSH/startup/transition/Apply/Restore/framing/UI proof
is reused. No image rebuild, full module/suite or browser rerun. Independent
correction review remains pending; this does not close the remaining HAOS/M27
access/implementation or production handoff prerequisites.

## Handoff source-file alias correction

Correction1's exact-mode defect is closed. Independent contract and integration
review then found one adjacent source-preservation class: distinct parent
directories and regular single-link files do not exclude a stable Linux file
bind alias. Normalizing such a destination also changed the original0400 source
to0600 while claiming original preservation.

The helper now retains device/inode witnesses for **all original source files
and directories from their first stable reads**. Every existing destination
preflight and every target-mode effect compares against that complete set,
regardless of basename. A source alias refuses before chmod/publication;
separate exact copies still reach full0700/0600. Persistent same-name/cross-name
real-descriptor routing guards and the independent reproduction pass, alongside
the nearest ordinary mode/idempotent/foreign/directory-alias controls.

A single qualified cached-Linux file bind case uses separate0700 parents, a
regular single-link alias and a stable owner/mode baseline. Helper refusal
preserves exact source bytes, device/inode, UID/GID and0400. Earlier cold shared
fixture observations reported0:0 before the first read and501:20 afterward;
their cause is unresolved, and they are retained separately. Qualified effect
comparison begins after explicit stable501:20 ownership checks before helper
execution; no source chown or ownership adaptation was added.

Only helper/registered guards and these proof notes changed. Installed App,
NativeGit/image/UI and earlier expensive runtime proofs remain unchanged and
reused. No mount framework, concurrent-remount guarantee, new channel or HAOS/M27
completion is claimed. Independent correction2 review remains pending.

## Handoff supported procedure

[The standalone helper](../dev/virtualization/preserve_legacy_ssh.py) has no App
imports. While the old container still exists, quiesce its private App writers
and stream this reviewed file through an already-authorized existing container
execution mechanism to `python3 -` **inside that old container**, as the App's
owner. The qualification used only the owned Colima container execution path.
This adds no production console, port, credentials or deployment channel.

The default paths are `/data` and `/root/.ssh`. Both the SSH directory and
`/data/work` must exist as supported no-follow owner directories. SSH entries
are limited to `known_hosts`, `known_hosts.old`, `authorized_keys` and complete
`id_*` pairs; the optional generated pair comes from legacy work. All files
must be regular, single-link, owner-readable, safely permissioned and at most
128KiB, with at most 64 resulting files. `config`, custom shapes, missing source
directories, partial pairs, links/hardlinks, unsafe modes and destination
conflicts refuse. The helper preserves source files and does not install the
standard symlink, generate keys, merge trust, scan a host or remove old storage.
Existing exact private destinations permit idempotent readback; success requires
full directory0700/file0600 modes independent of umask. Owned owner-only/special
mode bits are normalized only after destination preflight, with exact readback. An interrupted
partial pair requires explicit inspection; it is never silently adopted.

Require `ok:true`, exact private destination readback and the required trust
presence before removing/recreating the available old container. A result with
`trust_present:false` does not preserve unavailable old trust. Trust that existed
only in an already removed container cannot be recovered by this helper.
Actual production execution and installed-old-runtime qualification remain
separate deployment prerequisites; neither occurred in this isolated run.
