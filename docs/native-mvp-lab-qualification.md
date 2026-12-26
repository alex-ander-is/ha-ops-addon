# Isolated runtime qualification — November 23–27, 2026

This ledger records installed HAOS acceptance and the earlier isolated runtime
checks. Task 6 stays IN_PROGRESS. Earlier status and qualification statements
describe their respective checkpoints.

## Storage Apply and historical Restore — December 26, 2026

A separate test App in HA Ops Lab matched all 44 installed source/runtime files
and used Python 3.14.8. Actual partial storage Apply, durable recovery Stop,
App restart without lifecycle replay, exact whole-storage Roll Back of 29 entries,
separate Start and explicit manual acceptance passed. Whole-tree comparison
included bytes, existence and numeric ownership/full modes. Historical Restore
also passed with three distinct states: the reachable historical ancestor,
current Git source and live storage. Real Stop, exact historical write,
configuration check, Start, operator component readback and manual Snapshot
cleanup completed. Component APIs were used only by the operator's fixture
verification; the product has no component adapter or added dependency.

Normal-App Shared MCP review covered desktop width 1280 and mobile-emulated width
390, exact historical commit/metadata confirmation and no document overflow.
Physical phones were not tested. A negative configuration-preparation attempt
was not established and is not counted: original configuration remained intact
and the late command was revoked. Configuration rejection, Start-error and
unknown lifecycle behavior retain their isolated real-Git qualification.

Guest systemd watchdog stalls were observed before the candidate App started;
their root cause was not established. The temporary test App, its data,
containers, source and TLS material were removed after qualification. The
November sections below retain their original scope and evidence.

## Task 6 acceptance review

The November 27 review records M02, M05 and M22 alongside the installed M31
upgrade below. Together with the previously accepted 31 steps, this brings
the local evidence count to **35/35 M steps**, counted equally and within the
documented scope of each step.

| Step | Evidence and boundary |
| --- | --- |
| M02 command effects | The [current command table](native-mvp-commands.md) matches the native adapters. The selected Git fixtures cover Save with exact controls, remote advance before staging, a concurrent lease refusal, and a lost publication response followed by explicit Inspect without a second push. They also cover compatible Apply with failed validation and exact rollback, and historical Restore success and reviewed deletion. The [isolated Linux evidence](#acceptance-and-evidence-map) verifies exact Restore bytes and full numeric modes. |
| M05 configured source | The [installed HAOS check](#actual-installed-haos-app--earlier-qualification) exercised Generate Key and explicit SSH Refresh with the owned receiver. The first installed 3.x start fetched again on the copied data and pinned the expected branch commit. The exact-branch Git fixture separately compares live files, the ordinary index and unrelated refs around fetch. Manual-key selection and failure without fallback are covered by the isolated SSH and host checks. |
| M22 Apply safeguards | Current claim and review ownership gate Apply. Storage Apply also requires a current authenticated recovery-channel witness. Backup tests cover missing or stale acknowledgement, unavailable status and a changed policy. Capacity checks cover blocks and parent inodes, with a separate authority check after sampling. The [installed M27 evidence](#m27-closure-and-count) includes real Supervisor validation, rollback and the supported Core and App lifecycle. Refusal for insufficient capacity uses simulated low-capacity inputs. |
| M31 upgrade | The [installed upgrade](#installed-m31-upgrade-on-copied-app-data) proves the version gate, exact cleanup, protected files, offline restart and replay. The original operation and its recovery evidence remained in the original App. |

The selected retest exposed a stale Save test mock for the removed legacy
inspector. The test now uses the same temporary guard as the Apply startup
test and also checks that replay returns the original Save fence and commit.
The original result was 38 passes and one fixture failure. The corrected
scenario and four adjacent cases passed. The full suite remains the publication
gate.

The approved 3.0 scope for [historical Restore](native-mvp-commands.md#reachable-history-and-exact-historical-restore)
is ordinary selected Home Assistant files with supported validation and YAML
reload. Admission excludes `.storage`, App configuration paths, and policies
requiring a Core restart. Historical `.storage` Restore is planned for 3.1
in [Backlog task 8](../Backlog.md#2026-11-27). A production upgrade still needs
its own pre-upgrade trust check and an available-container handoff when needed.

## Installed historical Restore of ordinary YAML

On November 27 a separate protected test App at 3.0.0 ran in HA Ops Lab.
Its 36 runtime files matched the original Lab App. The configured SSH source
was a temporary branch with two commits. The historical commit contained a
temporary script in `homeassistant/scripts.yaml` and the file's numeric
metadata. The confirmed current source and live file did not contain the script.

| Check | Installed result |
| --- | --- |
| History and review | The historical commit was reachable and selectable. The public History and Restore Preview commands returned the expected diff, one selected file and the required metadata acknowledgement. The missing-backup warning was explicitly acknowledged through the standard review. Preview kept the file and index unchanged. |
| Exact installation | One public Confirm completed with HTTP 200 and a durable `Exact Restore validated` outcome. The selected file matched the historical bytes and UID/GID `0:0` with mode `0640`. The ordinary index and three unselected YAML files matched their original bytes and identities. |
| Real validation and reload | Supervisor logged the test App's `/core/check` request and confirmed valid configuration. Its temporary check container exited successfully. After YAML reload the authenticated Core API exposed the historical script with its expected alias and state `off`. The Core container and its start time remained unchanged. |

The original `scripts.yaml` was restored with the same bytes, inode, owner,
and mode. A cleanup YAML reload made the fixture entity unavailable. Its
identified registry entry was then removed through the Core API and verified
absent. The original App operation, failed Roll Back record, state file and
recovery ref matched their pre-test baselines. The separate test App and
temporary Git ref were removed. No release or production change was made.

## Installed M31 upgrade on copied App data

On November 27, Supervisor installed a separate protected local App at 2.6.5
and updated it to test version 3.0.0 against the same copy of the installed
App's `/data`. Both builds used the filesystem from the installed 2.6.5 image.
The 36 runtime files matched the original App, with test packaging metadata
excluded. The fixture had private writable data and read-only Core and App
configuration mounts. Ingress, Supervisor API access and the Docker socket
were disabled for the test App.

| Check | Installed result |
| --- | --- |
| Version gate and exact cleanup | The 2.6.5 start kept its copied recovery state and created no transition journal. On 3.0.0, the journal recorded exactly seven old roots. These were `.state.json.tmp`, `diff-artifacts`, `ha-config`, `native`, `releases`, `state.json`, and `work`. Recorded root identities matched the inputs. The detached worktree, scratch ref and unpublished commit were absent. Fresh native and state roots had new inodes. |
| Preserved state | The generated key pair and existing `known_hosts` retained exact bytes, ownership, mode and inode. Effective options, direct-access data and unknown siblings matched their baselines. Four Core YAML files and two App fixture files retained exact bytes, inodes, numeric ownership and full modes. The manual-key option was empty. |
| Fetch and old command refusal | The first 3.0.0 start reached `complete` with the configured SSH source prepared, a fresh ordinary index, and no confirmed folder selection. The journal barrier was 61, above old maximum 60. The initial worker generation was 62. Stale selection and the exact old Roll Back request returned HTTP 409 without claims. WebSocket replay left the state file identical. |
| Completed restart | A new selection reached a terminal result. The exact duplicate request returned the stored record without rewriting selection. Restart with the test container disconnected from its SSH receiver advanced the worker generation to 63. The transition journal, native tree, ordinary index, selection, new native ref and recreated `work` matched their baselines. WebSocket ready and replay returned the same terminal result without writes. |

The first packaging attempt tried to pull a local base image and failed. The
Lab then lost HTTP and guest RPC, and a forced VM cold start restored access.
The original recovery record, failed Roll Back and snapshot matched their
pre-outage evidence. After the test, the running original 2.6.5 data tree also
matched its post-boot baseline exactly. The test App, its data and images, and
the temporary Lab network rules were removed. The original App was healthy
and Core returned HTTP 200.

This closes the installed M31 upgrade check with existing persistent generated
identity and trust. For an installation whose SSH trust is confined to its old
container, the [handoff procedure](#handoff-supported-procedure) applies before
that container is removed.

## Successful installed multi-file .storage Apply — November 27

One normal Apply (`6bb5bf03-dc4c-4a6f-b53d-1e12f28496d6`) ran on the
existing HA Ops Lab with the corrected App image. The exact reviewed paths
were `homeassistant/.storage/frontend.system_data` and
`homeassistant/.storage/lovelace.haops_generic_9c270027`, a registered named
dashboard with a stable storage path. The two fixtures had settled on disk
before Review. HA Ops reached the authenticated recovery channel with
Protection enabled. The installed App matched 35 runtime file hashes.

| Observable outcome | Verification | Repeat when |
| --- | --- | --- |
| Reviewed storage patch applies and passes validation before Start | The durable journal records Stop, a ready private checkpoint, the write, and validation. The actual Supervisor log reported `Home Assistant config is valid` before the Start intent. Both selected files matched the source Git digests and retained UID/GID and full modes. The ordinary Git index matched its original hash and identity. | Storage paths, patch validation, checkpoint ordering, or Supervisor validation changes. |
| Core starts exactly once and becomes ready | The same main Core container emitted one Stop and one Start, and no Restart event in the operation window. The journal recorded one Start intent and an HTTP 200 result. The Core API returned `RUNNING`, the Lab HTTP endpoint returned 200, and the authenticated Frontend and Lovelace APIs returned the applied values. | Core lifecycle dispatch, stopped/running detection, or readiness criteria change. |
| The journal retains a successful result when the caller stops waiting | The guest RPC returned a pending job before the Apply finished. A read of the exact command UUID returned `terminal` with `ok: true`, `configuration_verified: true`, no active operation, and the private checkpoint marked removed. The App returned to idle. The Apply command was sent once. | Result publication, recovery checkpoints, or transport observation changes. |

The terminal journal, Supervisor lines and Docker events are archived under
`20261125-213934-39571dd7/evidence/installed-storage-success-20261127`.
Cleanup removed the owned dashboard and Frontend marker, temporary Git ref,
TLS files and guest UDP rules used to stabilize the Lab network. The original
App-service operation and its recovery evidence were reattached and verified.
Protection remained enabled, and the temporary HTTPS listener was closed.

## App-service Apply and Roll Back — acceptance recorded November 27

Audit `20261126-194213-dff3fda2` qualifies the agreed one-file App-service
workflow in HA Ops Lab (`298B63B5-0B7E-46FD-BB16-C90A215D85A2`). The target
was the separate installed App `local_haops_m27_probe`. Docker inspection and
readback inside the fixture matched the selected
`addon_configs/local_haops_m27_probe` directory to the fixture's
`/fixture-config` bind. HA Ops used Docker inspection while Protection was
explicitly disabled for the test.

| Observable outcome | Verification | Repeat when |
| --- | --- | --- |
| A stale App directory is refused before Stop or a write | The installed probe replaced the owned fixture directory after Review. Apply returned HTTP 409. The target kept its running container and start timestamp. Selected and neighboring files and the ordinary Git index matched the baseline. | App identity, bind observation, or Review freshness changes. |
| A reviewed file is applied and read by the restarted App | The initial installed build recorded one Stop and one Start. The replacement container reported the exact selected Git file digest. Ownership, full mode, neighboring file and ordinary index stayed as expected. Round 2 reviewed the later bind and output guards against this evidence and ran focused checks. | Git write, Supervisor lifecycle, startup identity, or target readback changes. |
| Recovery survives Apply interruption without replay | The installed Vaadin reload earlier retained the same interrupted operation and sent zero mutations. On the corrected build, a fresh Apply was interrupted after the Git write and before Start. Inspect identified the same operation in a new worker generation. One explicit Roll Back restored bytes, UID/GID and full mode `0640`, leaving the fixture stopped and the neighboring file and ordinary index exact. | Startup recovery, Vaadin result projection, restore publication, or stopped-App admission changes. |
| Interruption immediately after replacement is recoverable without a second write | A second fresh operation interrupted Roll Back immediately after the atomic rename. Inspect matched the restored inode and metadata to the durable pre-rename receipt. An explicit Roll Back finalized the journal with the same inode. Both corrected runs observed one Stop and zero Starts during Apply and recovery. | Pending installer identity, atomic replacement, or recovery completion changes. |
| Protection and the prior operation are restored after testing | The original App data and old recovery record, failed child and Git snapshot ref matched their baselines after reattachment. The corrected HA Ops image returned HTTP 200 with Protection enabled and no Docker socket. Core responded, the fixture App was stopped, and the disposable data copy and fault hook were removed. | Lab staging, authorization, or cleanup changes. |

The first installed Roll Back restored bytes but left mode `0600` after a
stale operation-generation check. Its record is preserved. The corrected image
matched 37 installed runtime file hashes. Both new operations reached durable
success and all three round-2 independent reviews recorded zero findings.
The audit evidence directories `installed-app-service` and
`installed-app-service-r2` retain the original and corrected receipts. The
App-service implementation is committed locally in `3ca03b9`.

### M27 closure and count

| M27 obligation | Current evidence |
| --- | --- |
| Existing access during Core stop and authenticated recovery when required | The earlier ingress-only probe lost status, reload and reconnect. The opt-in protected channel subsequently served stopped-Core status and recovery. The later ordinary YAML and storage probes used protected recovery with Core stopped. |
| Ordinary YAML validation and lifecycle | The installed YAML probe reached successful Supervisor validation, exactly one selected Core restart, and readiness. A separate failed-validation probe restored exact files while Core stayed stopped. The lost-response probe retained the journal and did not replay the command. |
| Eligible `.storage` Apply and Core lifecycle | The successful installed multi-file probe above passed validation, started Core once, reached readiness, and recorded terminal success. The separate interrupted probe proved exact whole-tree recovery while Core stayed stopped. |
| Installed App-service lifecycle and exact stopped rollback | The one-file App-service acceptance above passed within its verified-bind and explicitly granted Docker-access boundary. |

M27 passes local Lab acceptance. This moves the unweighted count from
**30/35 to 31/35**. The App-service implementation is committed locally.
No other M label is counted by this review. M02 already has the command/effect
table, M05 has the installed configured SSH fetch witness, and M31 has the
2.x cold-start persistence comparison. The installed 3.x transition remains
a separate qualification gap.

## Journal-backed Roll Back receipt — November 26

The previous large YAML Roll Back needed 18.530 seconds between command
acceptance and the durable `Rolled back` outcome. The original browser probe
waited 18 seconds. During the operation, the configuration check container ran
for 14.487 seconds. The Supervisor log confirmed valid configuration just
before HA Ops saved the outcome.

Audit `20261126-110815-689076a1` ties the status to the exact Roll Back command
UUID, its `recovery_owner` and the original Apply record. The panel reads the
authenticated journal while the command response is pending. Missing or
contradictory evidence stays unconfirmed, and a durable resolution from the
journal supersedes a late response. Protected session establishment precedes
control activation. A read times out after five seconds, and the existing
two-second polling cadence resumes after transient faults.

| Observable outcome | Verification | Repeat when |
| --- | --- | --- |
| One Roll Back settles in the visible UI even if the browser times out | One protected POST on the 7,320,620-byte, two-file YAML fixture in HA Ops Lab. The browser test timed out its acknowledgement at 8.003 s and failed one state read. The wire reply arrived at 18.325 s. The panel switched from unconfirmed to `Rolled back` from the journal and cleared pending state. Nine state reads succeeded and the mutation count stayed one. | Receipt matching, transport waiting, HTTP polling, or Vaadin rendering changes. |
| Reload presents the exact saved outcome | Reload fetched authenticated state with HTTP 200 and displayed the same `Rolled back` receipt. The browser observed zero POSTs on reload. | Reload initialization, session/read routing, state projection, or receipt rendering changes. |
| Exact rollback still leaves a stopped Core stopped | The terminal journal matched the single browser request UUID and original Apply UUID. Both files matched the pre-Apply bytes, UID/GID and full modes. The ordinary index, neighboring configuration and Recorder files matched their control receipts. Core kept the same exited container and start timestamp across rollback. | The restore engine, durable journal ownership, or Core recovery disposition changes. |
| Ordinary HTTP preserves exact pre-claim refusal while uncertainty stays fenced | The actual root and ingress-prefixed HTTP handler retained the exact App refusal marker and status. Tests fed the response into the production client. Adverse cases exercised gateway error, detach, conflicting/unknown journal children, late replies and changed owners. | The normal HTTP response adapter, command admission or observation authority changes. |

All 36 runtime file hashes matched the installed protected candidate. The
final correction was confined to the ordinary HTTP POST adapter and its
test. The bundled browser code, protected handler and shared dispatcher were
verified identical to the installed proof. HA Ops Lab returned to the original
App image and options. Core and App answered successfully, the Git fixture was
stopped and the temporary HTTPS listener was closed.

## Larger native patch budget — November 26

The selected implementation supports 8,388,608 aggregate raw patch bytes through
Preview, Apply Review and exact Git Apply. Purpose-specific runner allowances
preserve ordinary 1 MiB command/control/stderr and 30-second timeout budgets.
The independently encoded display budget is 67,108,864 bytes; invalid UTF-8
replacement can expand one raw byte to six JSON bytes. Existing HTTP display
routes avoid Supervisor's 16,777,216-byte WS message ceiling. The client chooses
HTTP before dispatch for Preview and Apply Review; Apply/decisions retain their
current transport. Small legacy WS display requests remain supported, while
oversize legacy callers must explicitly choose HTTP. No uncertain request is
replayed. Optional intraline presentation is independently bounded and may
report raw-only availability.

One authorized read-only observation on the ODROID-N2Plus showed 6 logical
CPUs, 3.69 GiB total RAM, 1.52 GiB available RAM and 2.46 GiB free on the data
mount. HA Ops had no explicit Docker CPU or memory quota. All load and file
writes ran in HA Ops Lab, an aarch64 HAOS guest with about 2 GiB RAM. The
candidate for audit `20261126-092011-ec40017e` matched 34 installed runtime files.

| Observable outcome | Verification | Repeat when |
| --- | --- | --- |
| The browser can display and review a large patch even when its response exceeds the ingress WS ceiling | The installed Vaadin UI displayed both files and reviewed all 7,320,620 raw bytes over HTTP. Preview returned 19,999,565 bytes in 1.74 s and Review returned 19,974,777 bytes in 2.15 s. Both files showed the explicit raw-only reason. The browser's sampled JavaScript heap at Review was about 35.6 MiB. | Raw or display bounds, JSON encoding, ingress transport, or large-diff rendering changes. |
| One confirmed Apply writes the exact Git targets and retains recovery on a real config error | Both YAML files matched the fixture commit byte for byte. Supervisor rejected the intentionally invalid YAML at `/core/check` with HTTP 400 about 22.1 s after acceptance. The same operation was recovered after restarting the App. The failed operation state contained no patch copy. | Git write, Review freshness, validation, durable state, or restart behavior changes. |
| Explicit rollback is exact with Core stopped | Protected Inspect after restarting the App offered Roll Back and sent no mutation. One explicit request restored exact bytes, UID/GID and modes for both files. Recorder files, the neighboring config, the ordinary Git index and existing rollback refs matched their control receipts. The browser test's 18-second response wait expired. Durable `Rolled back` and guest readback verified success without resending. Core kept the same exited container and start timestamp. | Recovery UI or transport, snapshot ownership, lifecycle or installer changes. |
| Near-bound and oversized patches follow the same admission rules | Disposable public-dispatch and real-Git checks ran 1,651,211 and 8,001,299 raw bytes through Apply and exact recovery after injected validation failures. An over-8-MiB aggregate was refused before snapshot publication or live writes. Focused checks cover inclusive runner limits, stale Review invalidation, and more than 48 MiB of JSON from an 8 MiB invalid-UTF-8 fixture. | Raw/encoded bounds, Git command framing, or Review authority changes. |
| Memory and scratch stay bounded in the measured Lab workloads | The App cgroup, including Git children, peaked at 123.7 MiB through Preview, Review and Apply. The new cgroup after App restart peaked at 41.6 MiB through rollback. In a separate directory on the same Lab config mount, the installed storage routines captured and restored 96 MiB in 1.62 s and 3.60 s, with 27 MiB peak process RSS and about 144 MiB peak additional disk use. Created, removed and moved test files were included in the exact comparison. | Cgroup sampling scope, serialization, compression, staging, or storage copy/exchange changes. |

The hardware sample and Lab measurements support the 8 MiB patch allowance.
Keep 1 MiB for ordinary Git controls and stderr, 30 seconds per Git command,
8 MiB per captured file, 16 MiB per live/source side, 2,000 selected paths,
and 8 MiB for index observation. Apply file and selection limits protect
snapshot and target work. Legacy historical diff/Restore and Save Review keep
their separate 1 MiB and 4 MiB ceilings. Whole-storage remains limited to
32 MiB per file and 128 MiB per tree with its existing entry, manifest and
xattr bounds. The independent 96 MiB probe informs that decision. It used
synthetic data and the storage routines directly, so the table reports its
measurements separately from the installed Apply. Per-filesystem capacity
admission still reserves 8 MiB plus three times the combined live/source bytes
and parent allocation, with inode checks. The one guest and workload provide
observations for these limits. After cleanup, the original App and the ready
Core both answered HTTP 200. The temporary recovery listener was closed, the
Git fixture was stopped, and there was no active operation. Full verification
remains a pre-release check.

## Multi-file Git Apply inside .storage — November 25

Audit `20261125-213934-39571dd7` extends the stopped-Core workflow to reviewed,
eligible files inside `homeassistant/.storage`. It uses the ordinary Git patch
and index, checked per-file output, the existing metadata approval and the
private whole-tree checkpoint. File bytes do not need a component-specific
schema. Selection, private-path, credential and database exclusions still
apply. App-service, mixed storage/YAML batches and historical storage Restore
remain outside this qualification.

| Observable outcome | Check | Repeat when |
| --- | --- | --- |
| One reviewed Git Apply changes two storage components | Protected access was authorized, and Vaadin reviewed exactly the Frontend system data and one named Lovelace dashboard file. Core was stopped and the private checkpoint was ready before both selected outputs matched the Git fixture. One early attempt was refused before Stop when the recovery browser witness expired. Fresh Review and a renewed witness allowed the recorded Apply. | Selection, patch projection, protected access admission or stopped-write ordering changes. |
| Interrupted Apply keeps the checkpoint and does not replay | A Lab-only hook paused the command after both outputs and before the Core check. The exact App was interrupted and relaunched from the same installed image. Protected Inspect recovered the same operation, offered Roll Back, and issued no mutation on reload. Core had no recorded Start request. | Command ownership, startup repair, validation boundary or protected recovery changes. |
| Roll Back restores all of .storage while Core remains stopped | One explicit protected Roll Back worked from the retained checkpoint. Compared all 32 paths, contents, UID/GID, full modes and extended attributes using an independent stopped-tree inventory. The fixture covered an added file, a removed file and a move. Recorder files, the ordinary Git index and existing recovery refs kept their identities or hashes as applicable. | Storage coverage, supported metadata, recovery ownership or atomic exchange changes. |
| Additions and deletions use the same path policy | Focused real-Git fixtures combined edits, deletion and binary creation below missing parents. Adverse tests covered an interrupted initial mkdir and a partial deletion. Git can prune empty directories during deletion, so an operation-owned anchor keeps the exchange root available through a partial write. | Path admission, Git write effects, parent metadata or anchor handling changes. |
| Core accepts the restored component data | After the stopped comparison, an independent operator Start returned Core to ready. The authenticated Frontend and Lovelace APIs returned the original values. | Core lifecycle validation or storage compatibility changes. |

All 34 installed App files matched the verified candidate. The 119-case
selected regression run and three independent reviews passed. The full suite
remains a pre-release check. The protected test and its cleanup used only HA
Ops Lab. Task 6 remains IN_PROGRESS at 30/35 accepted steps. App-service remains
the separate M27 qualification.

## Private whole-storage Apply recovery — November 25

Audit `20261125-201313-928b53ec` qualifies the reviewed
`homeassistant/.storage/lovelace` write with a complete private checkpoint of
the supported `.storage` tree. Apply still uses the reviewed native Git patch
and the ordinary index. It captures the checkpoint after a confirmed Core Stop
and before writing the patch. The mode-0700 recovery directory stays on the
configuration mount so Roll Back can use one atomic directory exchange.
Recovery content stays out of Git, including the credential files. A whole
configuration backup can include the private files while they exist. Roll Back
rewinds every change within `.storage` since the checkpoint and leaves Core
stopped. Recorder and ordinary Git state are outside the exchange.

| Observable outcome | Check in the isolated installed App | Repeat when |
| --- | --- | --- |
| Apply captures all of stopped `.storage` before the reviewed Git write | Vaadin Review selected only the legacy Lovelace path. The journal placed the 32-entry checkpoint after the confirmed Stop and before the Git write. Core started with the intended title and migrated the old path into the dashboard registry and canonical file. Apply retained recovery because the reviewed path was gone. | Selected storage policy, stopped observation, capture, or Git write ordering changes. |
| Explicit Roll Back restores the complete tree including effects of a real migration | Compared paths, file bytes, UID/GID, full modes and extended attributes against the private checkpoint while Core was stopped. The tree had three added paths, three missing paths and five changed entries before Roll Back. All 32 original entries matched after exchange. The Recorder database and two pre-existing copies retained their identities and byte hashes across recovery. The ordinary Git index and recovery refs matched their pre-Apply values. | Supported tree types or metadata, mount ownership, privacy exclusions, or the exchange implementation changes. |
| App interruption after the exchange preserves recovery without replay | A Lab-only tracer stopped the App immediately after successful `renameat2` and before the outcome was journaled. The installed App restarted into the original operation. Reload sent no mutation requests. Protected Inspect recognized the completed exchange, and explicit Roll Back finalized the durable result with the same restored directory identity. No Core start or restart event occurred during recovery. | Exchange intent or receipt, startup ownership, direct recovery, or command replay prevention changes. |
| Core can start from the restored checkpoint | After the stopped comparison, one separate operator Start returned Core to ready. The authenticated Lovelace API returned the original title after the normal storage migration ran from the restored inputs. | Core lifecycle validation, supported storage format, or post-restore startup assumptions change. |

The Apply used the intermediate build and the interrupted Roll Back used the
corrected build on the same checkpoint. All 34 runtime hashes matched for each
installation. The correction kept the checkpoint format, added pre-write
authority checks, and made early capture failures and interrupted stage
publication recoverable. The App rebuild changed only the container root
overlay. Recovery correctly refused on that boot and resumed after a verified
Lab-only host reboot. Focused correction tests and three independent reviews
closed the four correction classes. The full suite remains a pre-release check.

The snapshot covers storage recovery for the existing reviewed Lovelace write.
M27 still requires App-service qualification with a verified installed-service
mapping. Task 6 remains IN_PROGRESS at 30/35 accepted steps.

## Ordinary YAML Apply restart and recovery — November 24

Audit `20261124-211120-6df33bba` qualifies the ordinary reviewed YAML slice
of M27 and its M22 preflight. The implementation reuses the current Apply
journal and pre-write Git snapshot, the Supervisor adapter, and protected
Vaadin recovery. Main, the exact `2.6.4` tag and both archives were checked
for reusable behavior. Supervisor has no request identifier for looking up
a lost restart response. The journal records dispatch before sending, and
the host boot ID establishes when the previous host can no longer run that
request. The snapshot and existing ownership checks authorize the file restore.

| Observable outcome | Check in the isolated installed App | Repeat when |
| --- | --- | --- |
| One chosen Core restart after successful validation, then readiness | Reviewed Apply through Vaadin and a later valid Apply through the installed public API. Supervisor reported validation and readiness, and the main Core container emitted one restart and one start event for the latter operation. Selected attributes, neighbors and the ordinary index were checked. | Validation/restart ordering, restart policy or Supervisor readiness changes. |
| Explicit Roll Back leaves an already stopped Core stopped | Stopped Core independently, induced a real YAML validation error, then used protected Inspect and Roll Back. Core stayed exited with the same start time and no start/restart events. Selected bytes, UID/GID/mode, neighbors and index matched. | Stopped-Core classification, rollback disposition or the shared raw installer changes. |
| Interruption leaves a recoverable snapshot without repeating the request | Interrupted the App after the real Core stop event and before the response. Restart intent and snapshot survived. The later Verify Apply returned current configuration verified and restart count unknown after a new host boot. Readiness on the original boot made Verify available but did not establish the original restart outcome. | Journal durability, command admission, readiness or Verify changes. |
| Five-minute wait, on-demand logs and one explicit host reboot | Protected Vaadin retained the deadline across reload, kept Reboot HA disabled during the countdown and enabled it at expiry with Core stopped. The help link was visible. The explicit log load and automatic refresh returned bounded Apply-interval Supervisor logs. After confirmation the browser sent one request, Supervisor returned HTTP 200 for nonforced reboot, and the guest reported a different boot ID. A temporary fixture injected a lost response before dispatch for this reboot trial and was removed before pressing the button. The actual post-dispatch loss was exercised separately. | Countdown/authentication, Supervisor logs, reboot admission or boot identity changes. |
| The original snapshot permits explicit exact Roll Back after the new boot | Protected Inspect succeeded after the confirmed reboot. The original operation recorded terminal Roll Back success, and guest readback matched selected bytes and UID/GID/mode, neighbors and index. Core stayed exited. The browser timed out waiting for the rollback response, then reload showed the durable result with zero reboot or rollback requests. | Recovery mount binding, snapshot authority or result replay protection changes. |

The final install matched all 35 runtime source hashes. A real cold start
exposed a changed container root overlay identity while the owned underlying
mounts stayed exact. The reviewed correction checks fresh boot and current
overlay provenance before permitting that specific drift. The three independent
final reviews closed without open findings. Focused tests and actual Lab probes
qualify this story. The full suite remains a pre-release gate.

M02 already has the exact command/effect table and the selected Git effect
witnesses below. M05 already has a real configured SSH public fetch witness;
the installed proof covers the Lab SSH fixture. The later M31 cold-start
comparison below closes the earlier persistence gap. The installed destructive
3.x transition remains unqualified. These records require no extra probe in
this ordinary YAML slice. M27 still requires separate `.storage` and
App-service qualification, including verified installed-service mapping for
App paths. Task 6 stays IN_PROGRESS at 30/35.

## Protected direct HTTPS correction and qualification limit

Initial independent contract/failure reviews were clean; integration found
secondary persisted tool controls missed the direct-mode disabled predicate.
Root's actual installed enrollment exposed a second class: assigning the HTTPS
URL inside HA's ingress iframe conflicts with the retained frame-ancestors:none
policy. The correction disables all normal secondary controls and opens a
separate window synchronously from the explicit Allow gesture, severs opener,
sets no-referrer and then navigates only that window. Blocked/closed windows
produce a visible error with no automatic grant retry; anti-framing stays intact.

Actual installed source/defaultoff/no-listener/no-store/nullmapping and enabled
ownTLS/unauthorized403 were verified before correction. On November 23 the
corrected popup stripped its fragment but a bundle connection reset left the
page blank. The outage cutoff had passed, so that interval supplied neither a
protected direct Core-stop pass nor an owned native rollback pass.

### Exact tagged reuse and unchanged-candidate replay

The exact `2.6.4` tag is `7c9288c85ab9d0b02949f2d57b44fd8b3d24052c`.
Its frontend already synchronously opened `about:blank`, set `opener = null`,
obtained the one-use grant and navigated that independent window. The initial
iframe navigation was an avoidable adaptation regression; correction 1 restores
that existing pattern in the current Vaadin component, with no-referrer and
blocked/closed-window handling. It does not retain the old diagnostics UI.

The tagged Authority's existing method bodies match the archived source; the
archive adds only a read-only observation helper. Current nonce, grant, hash,
remembered-session and process-authority method bodies are reused. The bounded
adapters establish and verify private descriptor modes, default to Secure
cookies and require HTTPS origins. Method-body equality is source provenance,
not a claim that the stricter module-level origin parser is semantically unchanged.
The tagged HTTP-capable/default-mapped listener and old migration diagnostics
are deliberately excluded: current framing serves the current snapshot and
existing dispatcher, explicit defaultoff/null mapping, safe read-only TLS inputs
and the four already-owned native recovery commands. No replacement auth or
transaction engine was introduced.

On November 24, all 35 installed runtime hashes still matched the unchanged
correction-1 candidate. Concurrent exact-content probes completed 6/6 at App
loopback and 6/6 at the guest Docker-published port. The host-forwarded route
completed 1/6 concurrently, with resets affecting tiny shell/CSS responses as
well as JavaScript; serial requests completed 6/6. This localizes the observed
difference to that route without diagnosing its cause. It does not justify a
shipping retry, serialization, proxy or asset-loader workaround.

The unchanged candidate then completed normal ingress enrollment into a separate
top-level tab, stripped the grant fragment and rendered the current direct UI
with session/state200. During an actual root-owned Core stop, Core was observed
exited while App remained running. The existing tab and a full reload retained
the heading and session/state200. A fresh tab returned the heading and state200;
its immediate sample did not yet show the direct banner, so it is not a settled
full-component rendering assertion. Core remained exited at that check. The
finally job completed with stop/start resultok and both Core and App read back
running. These are actual protected access proofs, not a native recovery effect.

A later receiver-inspection RPC timed out, followed by host HTTP/HTTPS access
failure after that verified restoration. No recovery seed or Apply had run at
that point. Access subsequently recovered without force. Cause remains
unestablished; the prior bundle reset is not established as a shipping defect.

After recovery, root started only the existing owned receiver to seed an invalid
`automations.yaml` in its own Git source. Public prepare, Preview, selected Review
and Confirm Apply reached the real Supervisor `/core/check`, returned400 and
retained `recovery_required`. In the actual direct browser, explicit Inspect
returned HTTP200 with rollback available; explicit Roll Back returned HTTP200
and `rolled_back=true`. Readback matched pre-Apply bytes, UID/GID/fullmode, the
ordinary index and three neighboring files, and the active operation cleared.
Core was running during this rollback. This establishes owned native recovery
through the protected channel, separately from the stopped-Core transport proof;
it does not establish a Core-stopped rollback or a stop-dependent transaction.

The approved protected-channel slice has actual installed access and native
recovery evidence. Full M27 lifecycle qualification remains OPEN, the accepted
30/35 count is unchanged and all service/storage/App gates remain. Root owns
endpoint, TLS, browser and fixture cleanup; exact resource receipts and independent
review/delivery status are recorded in the audit. No cleanup result is inferred
from successful recovery.

## Protected direct HTTPS increment

The approved recovery channel is opt-in, defaultoff, with no default host port.
Configure a canonical HTTPS origin, explicit Supervisor8100 mapping and existing
safe certificate/key leaf filenames under read-only /ssl. Ingress remains usable
if TLS/auth/configuration fails; there is no HTTP downgrade or generated trust.
Only an explicit Allow this browser action from verified ingress can issue a
short-lived one-use fragment grant. Remembered cookies are secure/HttpOnly/Strict;
private disk stores hashes, while grants/nonces/CSRF remain process-scoped.

Direct mode serves the same Vaadin component and current native snapshots over
protected HTTP polling; normal Git/tools and WebSocket routes are unavailable.
Only existing native Inspect Save/Inspect Apply/Roll Back/Leave as Is pass the
exact-route, cookie, Origin/Host and CSRF gate to the same AppContext dispatcher,
without changing original operation/generation or native recovery guards.
Configuration/certificate changes fail closed before work. Local selected TLS/
auth/routing/intake proof is separate from root's actual installed/enrollment/
Core-stop browser qualification. Final acceptance and observed limits are recorded
in the audit; no Core restart/storage/App-service enablement follows automatically.

Root's follow-up exact HAOS cold-start comparison now passes source, ordinary
index, scope, prepared bytes, key/trust metadata, base and fixture preservation,
with generation2→3 and own receiver down. This closes that prior comparison gap;
it is forced-recovery cold-start evidence, not a separately planned graceful
App restart or installed destructive3.x upgrade. The earlier outage/access and
cleanup chronology below remains historical; current receipts are in the audit.

## Actual installed HAOS App — earlier qualification

The existing isolated HA Ops Lab was observed on HAOS 18.3/kernel 6.18.52,
Supervisor 2026.11.0 and Core 2026.10.4 on the existing guest port80 route.
Root installed and started the exact current `local_ha_ops` 2.6.5 App from
`ed5ddbb037282c97ac05791a77d697f17b32c6f5`. The installed image is
`sha256:a9c35b9a15cab314b465591f096ba6450b645670b2a321d8c1e53cd701b9c6ef`;
all 33 installed App/run/config source files match that commit. Git is 2.54.1 and
Python 3.14.10. Actual writable `/data`, `/homeassistant` and `/addon_configs`
mounts were observed. This is an installed Supervisor-managed App, unlike the
earlier generic/container-only fixture. There is no shipping App code change
in this evidence increment and no home HA/HAUI effect.

Unknown old 2.4.1 store source and private data were preserved by root outside
Supervisor scan roots before fresh installation; they were neither imported
nor read for credentials or Git configuration. Effective fresh remote/manual
key settings were verified empty before any source command. Root retains those
originals and the installed lab App/VM; they are not disposable cleanup scratch.

| Boundary | Actual installed proof | Remaining limit |
| --- | --- | --- |
| M05 configured SSH | Public Generate Key, then explicit public native_prepare against a new own upload-pack-only SSH receiver on the existing hassio network; standard trust established, source pinned, explicit folder configuration and raw Preview succeed | No published receiver port, user key/agent/remote or host-key bypass. Prior unchanged current-image changed-host/manual/lease proof is reused rather than repeated |
| M02 mounted source/index/Preview | Own tracked source, ordinary external index and exact own fixture scope are observed through current public claims. A changed selected parent type is blocked with no eligible patch; ordinary index/selection and restored fixture remain exact | The response is a successful Preview containing blocked-path evidence, not necessarily a whole-command HTTP failure. An initial probe assertion expected the wrong shape; corrected only that negative case without repeating fetch |
| M22 actual safeguards and ordinary Apply | Actual backup classification is available/missing while require_fresh_backup stays true. A fresh public Review/Confirm Apply acknowledges that missing backup, uses no metadata/parent acknowledgment, preserves current UID/GID/0644 and unselected fixture/index, and finishes with real Supervisor validation and YAML reload | No backup was created or policy disabled. This qualifies ordinary approved-patch paths and current HA check/reload, not Core restart, stopped storage or App-service writes |
| M31 current 2.x persistence | Root's normal option-materialization App restart retains the new generated key; installed 2.6.5 has no destructive 3.x journal. Native source/scope/index/prepared and non-content key/trust baseline metadata witnesses were captured for a later restart comparison | A forced VM power-cycle later cold-started a new App container with the receiver observed down; the exact persistence comparison remains blocked by guest RPC timeout. No installed destructive 3.x upgrade or production old-container handoff is claimed; copied-version/helper evidence remains separately labeled |
| M27 access gate | Before outage an authorized ingress session returned shell/state200 and App WebSocket ready. With only Core stopped and App still running, existing-session reload/status, new navigation/session and WebSocket reconnect reset; old WebSocket closed | Gate FAILED. This is an authorized API-issued session/transport proof, not a rendered authenticated-browser outage pass; the owned login browser is closed. No lifecycle guard was lifted and no new listener/auth channel was implemented |

The four base Lab YAML files were already empty before installation. A real
Core configuration check returned 400/NoneType validation failure for that old
fixture; no App permission/source defect was established. Root approved exact
minimal mappings/lists from the installed official Core template, retaining
`http.server_port:80` and existing automation/script/scene includes. Only the
own bare source was advanced; the live files were initialized through the
existing public Refresh, explicit homeassistant folder confirmation, Preview,
fresh Review and single Confirm ordinary Apply. All 4 selected outputs match
the approved template, current numeric attributes and the unselected own fixture
remain exact, and Apply returned `Apply validated` with no recovery fence.
No direct base-file bootstrap, disabled backup check or mocked Supervisor was
used. These intentional lab initialization files remain useful lab state.

### Chronology and current access/cleanup uncertainty

Root's finally receipt verified Core and App running and HTTP200 restored after
the bounded outage. Later official guest RPC and host HTTP probes timed out;
the VM initially remained started. The later cause is unestablished and is not
attributed to an App defect or VM damage. Under existing explicit user force-stop
authorization, root verified the same lab VM stopped and cold-started it without
disk/network/configuration changes. HAOS18.3 boot and host HTTP200 returned;
root observed the own receiver exited255 and a new App container running.
This is a forced-VM-recovery cold start, not the separately planned graceful App
restart. The one authorized exact persistence comparison again timed out in
UTM's guest RPC; no comparison result or lost-state diagnosis is inferred.
Subsequent host HTTP and a freshly identified read-only serial endpoint again
failed to respond. Latest guest access is unavailable; no further reboot or
guest call is authorized in this recorded interval.
One earlier attempted stop of only the owned SSH receiver had timed out and was
not replayed; its current stopped state was subsequently observed by root.
Exact receiver/image/volume/context/fixture teardown remains pending guest access
and root sequencing. Artifacts are retained, all developer guest calls are
paused, and no completed cleanup is claimed.

The own receiver uses one labeled container/image/volume without a host port or
new network. The exact ownership and stop/removal manifest, approved consumed
review summary, source/Apply/backup/capacity/restart-baseline results and verified
redacted copies are retained in the active audit's `evidence/haos` directory.
Raw keys/trust, options, authentication tokens, cookies, context archives and
raw single-use review nonce are excluded from those durable evidence copies.
Root owns Core/App/VM sequencing and any material recovery-channel decision.
Restart/.storage/App-service guards and missing lifecycle/service mapping stay
unchanged. No full suite, old engine module, unrelated browser or old SSH/helper
matrix was repeated for this installed qualification.

## Earlier Colima qualification — historical interval

The following current-image/container evidence was recorded before HAOS became
reachable. It did not itself qualify an installed HAOS App or production upgrade.
M32–M34 had been delivered at baseline8249697; the later runtime/helper corrections
are committed in ed5ddbb. All original runtime fidelity and copied-version limits
remain applicable to reuse.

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


## Tracked Structure 3.0.6 qualification boundary

The local tree harness uses real disposable Git metadata and an explicit fake
Supervisor inventory. Its `tree-scenario` endpoint supplies complete, complete
empty, failed and malformed inventory modes; same-name Zigbee2MQTT Apps have
different complete slugs and Running/Stopped states. These scenarios qualify
presentation and failure distinctions only. They do not establish the installed
Lab's mount-to-App identity or prove a production credential path is safe to read.

For the installed candidate, record the exact HA Ops Lab VM UUID, candidate
identity, App version and real container mount map. Compare only immediate
`/addon_configs` basenames to a bounded complete `GET /addons` inventory by full
slug. Store repository metadata may name a repository but cannot prove an App is
installed. Preserve unmatched folders with an honest possible-leftover label;
unavailable/incomplete inventory must not imply absence.

Compare visible Details to literal, NUL-framed `git ls-files --cached --full-name
-z -- <visible paths>` against `/data/native/repository.git` and worktree `/`.
Record index hash, inode, mode and timestamps before/after Refresh Tree and
read-only live fingerprints for the synthetic eligible/protected fixture paths.
Protected `.storage/auth` and `.cloud` stay excluded and no file content is
opened by the tree reader. Page scrolling, focus and the last wrapped row need
rendered desktop/narrow proof with the shipped bundle. Actual Lab/browser
receipts are recorded by the qualification owner; local synthetic tests alone
must never be reported as an installed pass.


### November 29, 2026: rendered and installed candidate observations

Shared Playwright MCP exercised the shipped candidate at widths 1280 and 390.
The 2,001-file fixture loaded 50 children initially and exactly 50 more on an
explicit Load more, without reading the grandchild. The page scrolled while the
Grid's vertical offset stayed zero. All three columns fit at narrow width.
Inherited/protected file states, mixed nested folder rules, App inventory failure
modes and refresh retention of branches, page extent, draft and shadow-input
focus were observed. Independent review then found exact-key and repeated/failed
refresh edge cases; those corrections have focused regressions and require the
final bundle recheck before release.

The candidate backend was installed in the existing HA Ops Lab. Real mount
basenames matched `local_ha_ops` (Running) and `local_haops_m27_probe` (Stopped);
two unmatched configuration folders remained possible leftovers. The ordinary
index was initially absent and correctly displayed Git index unavailable. A
separate fixture setup created a valid index containing only two owned synthetic
eligible files, including one under `.storage`; no credential content was read
or indexed. All 54 observed row labels matched literal ordinary-index output.
Index bytes, hash, inode, mode and modification/change timestamps were unchanged
through tree reads and rendered Refresh Tree; protected path metadata was also
unchanged. With the Home Assistant parent selected only in the browser draft,
the synthetic storage file was checked/disabled and In Git index; `auth` and
`.cloud` were unchecked/disabled with explicit policy exclusions and Not in Git
index. The temporary UI proxy rejected POST requests and used the supported HTTP
state baseline. No Confirm Selection or live-home operation was performed.
