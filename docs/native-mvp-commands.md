# Native MVP command effects

Current implementation: the [native-only public contract](native-mvp-native-only.md)
retires the old main Git and Actions IDs routes before claim and keeps native
commands canonical. The native-only cutover audit closed at `8249697`.
Device replacement conversion remains a separate backlog item.

The [acceptance ledger](native-mvp-lab-qualification.md) records isolated
Linux and installed HAOS evidence, including the supported lifecycle paths
and the 3.x startup transition.

In this M01/M02 command table, `G` means controlled Git with
`--git-dir=/data/native/repository.git --work-tree=/ --literal-pathspecs`,
scrubbed environment, no inherited hooks/helpers or optional index writes.
`P` means exact validated paths, `R` the pinned source commit, `C` a candidate
or historical commit, and `B` the configured branch. An empty selection stops
path-scoped work. Public mutations use the durable claim and operation lock.

| Operation | Native command sequence | Effects and evidence |
| --- | --- | --- |
| Bind/init M03–M04 | `git init --bare --template=<owned empty directory> /data/native/repository.git`, then bind `G` with `core.bare=false` | Creates private Git metadata. Startup and init fixtures verify that the initial index and live tree remain untouched. |
| Fetch M05 | `G fetch --no-tags --no-recurse-submodules --no-write-fetch-head --no-auto-maintenance -- <remote> refs/heads/B:refs/remotes/origin/B`, then `G rev-parse --verify refs/remotes/origin/B^{commit}` | Fetch changes objects and one tracking ref, leaving the live tree, index and unrelated refs intact. Installed SSH and exact-branch Git fixtures witness these effects. |
| Prepare index M10–M18 | Validate source control blobs, `G read-tree R` without `-u`, and `G update-index --skip-worktree -- P` for qualified repository-only ignore files | Refresh prepares the ordinary index and leaves live files intact. Selection and permission control entries use `.ha-ops/selection.json` and `.ha-ops/permissions.json`. Local confirmation writes the private selection and leaves staging to Save. |
| Display Preview M13–M14 | Validate commit type, exact NUL-framed `G ls-tree -z --full-tree R -- P` and `G ls-files -v --stage -z -- P`. Use `G diff <raw options> R -- P` for tracked paths and `G -C <root> diff --no-index <raw options> -- /dev/null <path>` for eligible additions | Raw options disable external diff, text conversion, rename detection and color, and preserve binary/full index output. Preview and the installed changed-parent refusal preserve ordinary index and live state. |
| Reviewed Save M15/M18–M19 | Confirm Review and compare `G ls-remote --refs --exit-code -- <remote> refs/heads/B` to `R` before staging. Use `G add -- P`, `G update-index --force-remove -- P` for reviewed index-only removals, and `G hash-object -w --stdin --no-filters` plus `G update-index --add --cacheinfo` for controls. Audit `G write-tree` and exact cached patches, create `G commit-tree <tree> -p R`, and retain `C` with an absent-only `G update-ref` | Remote-ahead, divergence or missing branch refuses before staging. The selected Save fixtures verify exact committed content, metadata and omission. The live tree stays untouched. |
| Publication and Inspect M20–M21 | Recheck the exact remote tip before push. Verify `G rev-list --parents -n 1 C` and `G merge-base --is-ancestor R C`, then `G push --porcelain --no-tags --recurse-submodules=no --force-with-lease=refs/heads/B:R -- <remote> C:refs/heads/B`. Use exact `ls-remote` for readback and explicit Inspect | The lease and sole-parent proof guard one fast-forward publication. Exact stale lease refusal permits owned rollback. Uncertain outcomes keep the recovery fence and Inspect observes without pushing. Real Git race and encrypted SSH fixtures qualify these paths. |
| Ordinary Apply M23–M26 | `G apply --check --binary -`, capture pre-write bytes and current numeric attributes, then `G apply --binary -` with the same approved patch and apply reviewed metadata deltas | Selected additions, deletions and compatible edits follow the reviewed patch with unchanged ordinary index. Installed HA validation and lifecycle evidence cover the supported Apply paths. |
| Apply recovery M24/M28 | `G hash-object -w --stdin --no-filters`, `G mktree`, `G commit-tree` and an absent-only owned recovery `G update-ref` | Captures exact pre-write raw bytes, absence and numeric metadata in private objects. Installed interruption and explicit Roll Back evidence covers ownership, restart and recovery. |
| Reachable history M29 | Bounded `G log R` and `G merge-base --is-ancestor C R`, then first-parent `G diff` or root `G diff-tree --root --no-commit-id -p` on exact permitted paths | Read-only reachable history, with continuations bound to source, scope and index. |
| Exact Restore M30 | Pin reachable `C`, read exact `G cat-file blob <OID>` and same-commit metadata, then use raw `G diff --no-index` for review and the shared raw installer for the approved write | Ordinary HA files retain their qualified reload path. Eligible storage files use the shared stopped-Core private whole-tree Snapshot, raw historical installer, configuration check, Start and fresh manual acceptance. Mixed lifecycle groups, protected storage, differing outer ancestor attributes and App configuration paths are refused. Ordinary Restore policies requiring Core restart remain refused. Local real-Git checks and the separately documented December Lab qualification cover storage Restore. |

## Tracked Structure selection scope

For 3.0.6, users configure tracking through folders. A file row shows the
effective selection as a read-only **Track** checkbox. The closest applicable
folder rule determines whether an eligible file is checked. When that rule
selects the folder, a file excluded by policy still shows an unchecked,
disabled box and its reason in **Details**, such as **Excluded by policy ·
Known storage credentials** for `.storage/auth`. The ordinary Git index state
is shown separately. **Confirm Selection** saves the scope for future operations.
In Preview, the user can still select individual changes for a specific Save
or Apply.

Persistent file-level overrides are deferred because they change the scope
contract shared by Git operations. A future implementation would need to address
the following:

- **Storage and compatibility.** The confirmation API accepts only recursive
  `include` and `exclude` directory rules. The version 1 selection document is
  used in both private App state and the Git-tracked
  `.ha-ops/selection.json` control. It is also validated when preparing a source
  revision. A file override needs an exact-path rule distinct from a recursive
  directory rule. The reader must preserve the meaning of existing documents.
  A compatible format or explicit version migration also needs a defined
  outcome when an older App reads a repository with file overrides.
- **Precedence and the UI.** Define how an explicit file rule interacts with
  parent toggles, nested folder exceptions and the folder's mixed checkbox.
  Define how the user clears an override to restore inheritance. Implement and
  verify the same effective state in the draft, after **Confirm Selection**, and
  after refresh or restart, including rows that have yet to load.
- **Files that differ between live HA and Git.** The server currently validates
  folder rules against live directories. Preview combines live inventory with
  paths in the pinned Git source, including tracked files missing locally. A
  file rule needs defined behavior for missing paths, tracked deletions, renames
  and a file replaced by a directory or symlink. Selecting a single file inside
  an excluded folder also requires the inventory to reach that exact path while
  keeping its siblings outside the selection.
- **Safety and operation review.** Protected paths, unsafe path types and
  operation-specific checks must still take precedence. Verify both Preview
  directions, reviewed Save and Apply, and History and Restore scope filtering
  against the same effective rules. A confirmed scope change must invalidate
  stale previews and reviews. Test that overrides only change tracking scope and
  that actual staging or live writes still require their existing reviewed
  operations.

## Historical foundation checks

The following staged development notes retain their original scope.

The foundation is unimported by production. Disposable host proofs do not
qualify deployed Linux Git, SSH/HTTPS authentication, metadata writes, mounts,
HA service transitions, browser flows, or any future operation in this table.

The dormant display reader returns before all filesystem/Git access on empty
input. It never treats candidate inventory as approved scope or persists an
approval. Source/index prerequisites are checked only for exact selected paths,
including after patch generation; unrelated index divergence does not block a
valid selection. Component-wise no-follow observations support safely missing
parents for deletions and withhold all patches on observed replacement. Parent
identity excludes directory timestamps so unrelated sibling additions do not
invalidate the observation. Pre/post checks do not provide an atomic snapshot
or exclude transient path replacement. Stronger hostile transient-swap
hardening is outside this approved increment.

Patches follow Git's existing attributes/normalization and permitted
`core.filemode` policy, rather than promising literal unfiltered live-byte
capture. External diff and textconv are disabled, and raw patch bytes and
headers are never rewritten. Current App qualification, M11/M12 preparation,
M15 approval/freshness and M16 UI remain pending. No public caller is added.

The dormant selection adapter implements only M10 configuration confirmation:
`/data/native/selection.json` uses version 1 `include`/`exclude` folder arrays;
most-specific component ancestors win. Confirmation never runs the future Git
control-preparation commands above. Its partial M11 inventory is metadata-only
live candidates, explicitly not Git-qualified; ignores, tracked deletions and
ordinary-index preparation remain pending. Configuration reload after refresh,
restart or update grants no operation approval.

The dormant M17 metadata adapter invokes no Git command. `capture(binding,
selected)` observes only exact selected regular files and their bounded managed
parent closure through descriptor-relative no-follow traversal. Empty input
returns without traversal; any missing, unsafe or refused path fails the whole
capture. Numeric UID/GID and all four octal permission digits are represented
in the minimal readable in-memory JSON manifest, with reversible POSIX path
bytes and strict duplicate/closure validation. No format version, persistence,
content reads, directory enumeration or ownership/permission writes are added.
A new capture measures current attributes again. These observations confer
neither Git eligibility nor future Apply, Restore or rollback approval; those
write policies and current App Linux/mount qualification remain pending.

## Local public integration pilot (November 20, 2026)

The earlier dormant-only descriptions above describe the foundation increments.
The local pilot now calls them through `NativeWorkflow`, the existing AppContext,
command claims/run lock, HTTP/WebSocket endpoints and a dedicated Vaadin card.
This is intermediate local integration, not delivery of the full native MVP.
Existing legacy workflows remain separate and unchanged by native results.

- `native_prepare` / **Refresh Git Source** explicitly initializes external
  metadata, fetches/pins the configured branch, refuses unknown/staged/conflicted
  index state, and seeds the ordinary index with `read-tree` without `-u`.
  Repository-only ignore entries use the ordinary index's skip-worktree flag;
  no checkout, live copy, auxiliary index or generated ignore file is used.
- `native_confirm_selection` persists only `/data/native/selection.json` after
  exact include/exclude review. The proposal is never automatically confirmed.
- `native_preview` consumes the prepared source and confirmed selection. It
  uses the selected Git/live union for tracked edits/deletions and new files;
  native `check-ignore --stdin -z -v` supplies real ignore evidence. This one
  command disables Git's global literal-pathspec setting because check-ignore
  accepts literal filenames, not Git pathspec magic. Other commands retain the
  hardened runner's literal framing.
- Numeric metadata is observed without writes. Same-commit permissions history
  appears when valid; absent history is unavailable. Content-empty patches do
  not hide metadata deltas. Source policy discrepancy withholds affected new
  additions while retaining unrelated tracked results.
- Preview payloads are response-local display data. They never populate legacy
  paths/resolutions/approval state or durable command result payloads. Reload,
  new tab, reconnect or source change clears the display; confirmed folder
  configuration survives. An uncertain accepted command is inspected, not sent
  again. Native commands preserve the legacy backup/refusal fields.

Production roots remain `/` and `/data/native/repository.git`; the disposable
root and file transport exist only in trusted constructor/harness injection.
Explicit Refresh supports configured manual/generated SSH identity through the
bounded adapter described below. Snapshot and Preview never materialize keys.
Public HTTPS retains hardened URL/runner validation. Host Git fixtures
qualify this local scenario only: current Dockerfile/App-image, real HTTPS/SSH
authentication, deployed mounts, services and all live writes remain unqualified.

## Native file choices and Git intraline display

Each eligible exact file now has a **Select file: path** checkbox and associated
file/parent numeric metadata. Initial selection is empty; the count is local to
this page. Choices neither hide evidence nor send commands, persist state,
change folder configuration, stage files, or authorize Save/Apply. A separate
read-only Review Save and explicit confirmation now provide the bounded native
Save authorization described below. Metadata-only, deleted, binary, new and unchanged
files remain available; associated parents are informational observations.

The ordinary raw Git patch and its command flags remain unchanged. A separate
read uses `--word-diff=porcelain` with the qualified C-locale token regex
`[[:alnum:]_]+|[^[:alnum:]_[:space:]]+|[[:space:]]`. Git computes matching; the
bounded LF-framed byte parser only serializes context/add/remove/newline records.
Fragments preserve strict UTF-8 and whitespace and render as escaped Lit text.
Binary, malformed/unsupported UTF-8 presentation, mode-only and newline-only
cases explicitly direct the user to the raw patch. Porcelain cannot establish
exact end-of-file newline details. Both outputs count toward the existing
aggregate bound and remain inside the same post-read live/index/source fence;
Git infrastructure failures withhold the whole Preview.

Choices reset on result replacement, new/failed Preview, scope/source/readiness
or backend-version change, disconnect/remount and page reload/new tab. An
unchanged baseline preserves choices; a delayed old response cannot restore
them. Synthetic toggles while disabled are refused and the checkbox is restored
to its local authoritative value. No persistent file-choice store is introduced;
Save uses a separate one-use, process-local review nonce. Current production auth/App-image/live-write limits remain unchanged.


## Configured SSH source Refresh

Explicit **Refresh Git Source** now reuses the App's existing key choice:
nonempty manual `git_ssh_key` wins; otherwise the existing generated private and
public pair is required. Manual wrapping whitespace is normalized with exactly
one terminal LF. There is no fallback after a bad/encrypted manual identity.
Generated private keys must be bounded, regular, single-link, owned by the
runtime account, privately permissioned and reachable without symlinks. The
original file is read through a no-follow descriptor into an owned ephemeral
0700 directory/0600 copy, closing the validation-to-OpenSSH pathname-swap gap.
Original bytes/modes are never repaired, replaced or logged. The copy is removed
after Git and its bounded owned process group finish, including failure/timeout.

Only an accepted explicit Refresh enters this key context, after literal remote,
branch and existing ordinary-index checks. Constructors, native readiness,
GET/replay, folders, confirmation, Preview and HTTPS create/read no new private
key files and run no SSH. Existing already-loaded option/mode-presence handling
and legacy key helpers are unchanged. No request payload controls key paths,
SSH commands, environment or transport. Keys never enter argv/environment,
prepared state, snapshots or client diagnostics; failures use generic messages.

Native Git strips ambient Git/SSH agent/askpass variables, then supplies only a
trusted per-fetch `GIT_SSH_COMMAND` and `GIT_SSH_VARIANT=ssh`. The command uses an
absolute executable and shell-quoted fixed arguments: isolated `-F /dev/null`,
explicit identity, BatchMode, IdentitiesOnly, IdentityAgent none, public-key-only
authentication, no passwords/certificates/agent forwarding/multiplex/proxies or
local commands. Literal `ssh://[user@]host[:port]/path` and `[user@]host:path`
DNS/IPv4 endpoints are supported conservatively. Options, controls, whitespace,
passwords, encoded delimiters, helper protocols and malformed ports are refused
before credential access. Custom SSH config aliases, routing/proxies, IPv6 and
custom trust policy are not imported or silently replaced.

Host checking retains `StrictHostKeyChecking=accept-new` and OpenSSH's normal
runtime-account user **and** global known_hosts paths. Refresh can append an
unknown host to that existing trust store; changed known host keys refuse. No
fresh HOME/trust store, `/dev/null` known_hosts, bypass or host-key removal is
used. Changing that trust policy requires a separate decision.

Local qualification used the controlled runner's Git 2.54.0 (Apple Git-157) and
/usr/bin/ssh OpenSSH_10.5p1, LibreSSL 3.3.6, own disposable ssh-keygen keys and a
trusted test-only bridge executing real local git-upload-pack. This proves
identity framing, parsing, pack/object transfer and a full pinned OID, **not**
encrypted SSH authentication or a host-key handshake. Isolated `ssh -G` used
only disposable key/trust paths and proved configuration. No actual user/App
key, user repository, production network or current App image was exercised.


## Reviewed Save and publication

The native card now supports one complete Save story. Choose eligible files in
Preview, request **Review Save**, inspect exact selected raw patches and numeric
file attributes, then explicitly confirm publication. Review is read-only:
no index/object/ref/key changes and no remote query. It binds the full source,
route, branch, exact confirmed scope bytes, index tree/flags, selected live
content/attributes/parent observations, subject and backend generation/version.
Unchecked eligible live edits are not observed or fenced during Save validation.
Large selected files are streamed under time/aggregate-byte bounds; policy and
control documents retain their separate small-document limits.

New or changed shared directory attributes have a separate initially-unchecked
acknowledgement. Existing parent history is preserved when that optional group
is declined; new required parent records must be acknowledged. A changed folder
control and every proven old-managed index-only exclusion form one required
atomic group. No old selection evidence means no inferred ownership/removal;
ambiguous repository entries remain intact and visible. Unselected metadata
history and repository-only/policy entries remain unchanged. The readable
selection/permissions JSON is inserted only into the ordinary index, never a
live `/.ha-ops` directory. No Save operation changes live bytes or permissions.

Confirmation consumes its nonce once under the existing command claim/run lock.
Only exact reviewed file/exclusion/control entries are staged and audited against
the entire expected tree; cached raw patches must equal those shown. Git's
normalization policy is honored. If a new executable's no-index patch cannot
match `core.filemode=false` staging, Review refuses visibly rather than changing
configuration or patch headers. Fixed `diff.autoRefreshIndex=false` prevents
Git's default empty-diff `update-index --refresh` side effect; raw patch flags
and bytes remain unchanged ([Git diff configuration](https://www.kernel.org/pub/software/scm/git/docs/git-diff.html)).

Before the first index/object mutation, the existing operation store durably
records native intent and approved target identities. Owner ID, accepted
version/generation and repaired readiness gate every mutation, evidence update,
rollback and publication. Native commands use the canonical identity/generation
returned by their durable claim. Fresh configured route, exact preparation and
tracking source are checked after network waits and immediately before push.
The actual yielded remote/branch tuple is separately bound to the immutable
reviewed/evidence route before every remote query and push, including Inspect;
a later valid configuration snapshot cannot authorize a captured other route.
Unknown preparation is preserved during finalization; only the recorded R and
exact operation-owned C states permit idempotent local completion. Operation-ref
creation atomically requires absence, preserving unknown collisions. Failed
creation never grants cleanup ownership; a found ref without exact successful
creation/recorded commit evidence stays fenced, even with a matching marker and
parent. A crash in the unprovable creation-to-record gap retains the ref. Commit C
has exactly one parent R and an operation
marker. A guarded temporary operation ref retains C while publication is
uncertain and is removed after definitive success/known rollback. Success
atomically records terminal commit evidence and clears the fence; prepared
source, tracking ref and ordinary index then consistently reference C.

Publication additionally checks the remote tip is R and combines sole-parent /
ancestry proof with an exact expected-R lease. A lease alone can overwrite a
sibling; the ancestry proof independently prevents that. No rebase, merge,
plain force, implicit lease, tag push or automatic retry is used. The sole-ref
Git porcelain LOCAL `[rejected] (stale info)` status, with exact destination,
commit/ref framing and exit 1, proves no update was sent. Only that typed result
permits owned index/ref rollback and a new Refresh/Review. Remote rejections,
extra/malformed status, transport errors and unqualified output remain uncertain.

A lost response, timeout or crash after durable pushing intent keeps the native
Save recovery fence and local C. Startup/GET/replay perform no remote/key work
and never enter the legacy service-branch inspector. **Inspect Save publication**
is explicit. Observing exactly C finalizes owned local state; R, divergence or
an unreadable remote remains fenced because a single observation cannot prove
a delayed push will never complete. Inspect never pushes. Earlier no-write or
prepublication crashes can be explicitly abandoned after verifying the exact
prepared/owned index and flags, without network; unknown staging remains fenced.
All tabs and HTTP/WebSocket mutations honor the same fence. Only one Inspector
is available at a time; no Retry Publish control exists.

Local own-fixture Git/bare-remote and actual App browser proofs cover partial
file Save, controls/metadata, deletion/binary/large files, stale selections,
unsupported opaque exclusion-name preservation, canonical claim settlement,
source/route changes and owned partial-finalization recovery,
lease races, rollback/unknown staging, restart and accepted-remote/lost-response
Inspect. This Save slice does not qualify Restore, production credentials/remotes, deployed mounts or the current App image. Native ordinary Apply is described below. No actual user remote was contacted for proof.


### Native ordinary Apply and explicit recovery

Choose file rows, then **Review Apply**. Git generates the immutable current-live
to pinned-source patch; the server verifies its NUL-framed Git path set. Confirm
consumes one page-local nonce. Existing metadata approval covers displayed delta
fields only; unapproved current attributes and independent compatible hunks stay.
New files require same-source numeric creation attributes and a separate required
parent acknowledgement. Source manifest policy maps exactly one homeassistant
target to the actual native homeassistant mount; default and per-target main
lifecycle policies for Apply AND rollback are bound across waits. Core-stop,
restart, storage and App-service paths fail closed pending actual M27 lab access.

Backup admission uses the existing read-only classifier, never auto-creation.
Missing/stale status requires a fresh review-bound explicit continuation;
unavailable status cannot be acknowledged. Capacity checks cover metadata and
each affected live volume, including source target sizes, required directories,
replacement, snapshot, rollback and journal reserve. Raw recovery is bounded to
8 MiB/file and 16 MiB aggregate capture/target data, with existing default 1 MiB
Git policy/command limits unchanged. This bounds payload memory, not total Python
or OS process memory; deployment resources remain unqualified.

No live write starts until raw blobs, file/absence and parent manifests, commit,
successful absent-only ref CAS, readback and durable ownership are proven. Git
apply uses binary/check flags without index/cached/3way/reject. The ordinary
index stays byte-identical. Validation and reload use actual main adapters;
postconditions run after the last blocking hook. Failures retain the snapshot
and fence with **Inspect Apply**, **Roll Back**, **Leave as Is**. Recovery restores
only known outputs/owned identities, exact current prewrite bytes and attributes;
unknown edits, children, replaced refs or unproven creation gaps remain fenced.
No automatic replay, service action or rollback occurs at restart/reconnect.
Terminal resolution is durable before optional expected-value ref retirement.

Actual local App/MCP fixtures prove compatible edits/0640, required new parent
attributes, eligible omitted files, forced main validation failure and explicit
rollback. Fake Supervisor qualifies adapter orchestration only. Real HA, deployed
permissions/capacity, Core-stop access, Restore and full native MVP are not claimed.

Apply recovery rechecks exact known target bytes, attributes, inode and parent
state after the final wait before each destructive step. New directory identity
is established immediately after successful mkdir, before any Git/guard wait.
Current worker version/capacity/deletion limits are rechecked; a fresh explicit
recovery binds the new worker version/generation while old consent stays consumed.
Only the same pinned effective lifecycle policy governs post-validation actions.

Capacity admission finishes by refreshing operation ownership, actual bindings,
source/scope/index, current worker version, effective policies and deletion limits.
The final freshness check contains no capacity tail. Recovery retains the same
near-effect exact file/parent expectations; unknown changed state stays fenced.


## Reachable history and exact historical Restore

`native_history` lists at most 50 commits reachable from the current prepared
source, with explicit continuation. `native_history_diff` accepts only an exact
lowercase commit OID proven reachable from that source. Its raw Git diff is
first-parent to selected commit, or the root diff for a root commit. Both sides
are filtered to confirmed safe regular managed paths before requesting patches;
private, unsupported, opaque and excluded entries never enter the raw response.
Browsing performs no object, ref, index or live writes.

`native_review_restore` accepts the selected commit and exact selected files,
including target-only historical files and reviewed live-file deletions. Its
response-local nonce binds the current preparation, scope, index, mounts,
generation/version, policies and exact selected/parent observations. All target
file metadata and every required parent record must belong to that same commit;
missing metadata is unavailable, never substituted from current source or live.
Deletion does not invent file metadata or remove existing directories.

**Restore Preview** shows raw Git comparisons of captured bytes without repository
filters, numeric file/parent attributes and the warning that newer selected edits
will be replaced. **Confirm exact Restore** requires all target file attributes,
reviewed required parent changes and any applicable backup warning. Its existing
`native_apply` payload carries only the one-use nonce and typed acknowledgements;
clients cannot choose policy, target or paths at confirmation. Ordinary Apply
continues to use its compatible Git patch semantics.

Restore uses the same operation ownership, lock, read-only backup admission,
current limits/capacity, HA check/reload and raw pre-operation recovery snapshot.
A shared descriptor-relative installer writes exact raw blobs and is also used by
explicit rollback. Every returned wait refreshes authority and strict selected
state; expected state advances only after proven own effects. Known bytes,
identities and actual numeric attributes are recorded incrementally. Requested
attributes are never reported as applied before descriptor readback. A runtime
that silently strips special mode bits refuses exact success and retains known
output for explicit recovery. An unprovable effect-to-evidence crash gap or
unknown file/parent/child remains fenced for manual resolution.

Restart and reconnect restore diagnostics and explicit **Inspect Restore**,
**Roll Back** or **Leave as Is** actions. They do not repeat approvals or writes.
Restore admission covers ordinary selected paths under `homeassistant/`.
It refuses `.storage`, App configuration paths, and policies requiring a Core
restart on Restore or Roll Back. Host and Vaadin checks cover review and
recovery. The isolated Linux runtime also verified exact raw bytes and full
numeric modes. The [installed YAML Restore](native-mvp-lab-qualification.md#installed-historical-restore-of-ordinary-yaml)
verified real Supervisor validation and reload for ordinary files.


History and Restore review use the same HTTP/WebSocket command protocol as the
other native operations: `/native-history`, `/native-history-diff` and
`/native-review-restore` accept exact command envelopes, including under the
existing ingress prefix. Confirmation and recovery retain `/native-apply`,
`/native-inspect-apply` and `/native-rollback-apply`. The transport regression
checks every native command's HTTP registration and exercises the complete
Restore failure/inspection/rollback path over direct and ingress-prefixed HTTP.

The initial complete integration gate reported 1,234 passes and one existing
metadata consumer-guard failure; separate HTTP probes found the three missing
route registrations. The correction changes those registrations and the
approved Manifest consumer set only. Existing final-bundle Vaadin and shared
executor proofs are reused; independent correction retests establish closure.

## Native 3.x startup transition

The [first-start contract](native-mvp-transition.md) governs the approved
2.6.4→3.0 private-state transition. Persistent `/root/.ssh`→`/data/auth/ssh`
bootstrap runs on every container start; only supported `3.x.y` activates the
one-time local cleanup/init/generation barrier. Current 2.x retains legacy
startup repair and never activates that cleanup. The version gate is not a
release request.

Fresh source preparation uses existing `NativeWorkflow.prepare`, hardened
fetch, `read-tree` without `-u` and the ordinary index. Its trusted startup
freshness callback runs after fetch and before index flags, prepared-state and
completion publication. Only a positive-exit fetch refusal with verified worker
cleanup gets the typed setup-unavailable outcome; metadata/ownership/unknown
partial effects remain fatal. Missing source/key or that safe refusal leaves
local transition complete and Git unprepared so existing Generate Key/explicit
Refresh are reachable. Completed restarts never refetch or clean new native
state. Old command generations and approvals are discarded, not migrated.

The generated pair and temporary fetch identities use persistent auth storage;
manual option bytes and direct-access authorization are preserved. Trust that
was only in the old removed container cannot be reconstructed. Qualifying a
pre-upgrade handoff for the installed 2.6.4 image remains a deployment prerequisite;
the new importer is not already present in that old image. No production
handoff, Git migration commit, remote-ref deletion, install or live write is
performed by this implementation task.


Transition correction guards treat mounted ancestors strictly below `/data` as
outside the disposable private-storage boundary; the `/data` backing mount is
allowed. Existing private JSON authorities must be objects, so persisted
null/falsy values never reset the generation or masquerade as missing markers.
A safely reaped source refusal also requires absence of unsettled Git temporary
object, pack, quarantine and graph resources, including directories. Settled
fetched objects/tracking refs remain compatible with local setup completion.


The temporary/lock predicate is part of the common incomplete-transition
freshness guard, including metadata validation followed by a fresh authority
check. It gates resumed storage, successful fetch, prepared/source-prepared and
complete publication as well as source-unavailable fallback. A later successful
fetch cannot qualify retained unknown temporary resources. Completed ordinary
3.x startup remains a preservation path; no automatic cleanup was added.


Startup index replacement also requires semantic provenance: the existing
`_verify_index` qualifies a prepared baseline or exact current source-derived
read-tree/skip state. Directory ownership or a valid index file alone is not a
bypass. Unknown staging and partial prepared/index states are preserved. Exact
index/prepared inputs are rechecked after fetch and before replacement/publication;
clean interrupted source preparation remains resumable.


Final startup publication retains the semantically qualified exact index and
prepared bytes across every subsequent metadata wait, ending each guard with a
pure filesystem comparison. Source-unavailable setup likewise binds their
absence. Unknown changes refuse without replacing staging. Raw index reads use
a separate bounded 8 MiB allowance for binary-entry/stat overhead; Git framing
and control JSON retain 1 MiB bounds. No new command or access channel is added.


Standalone Docker prune uncertainty blocks every new native command/claim,
independently of `active_operation`, for valid active/uncertain or corrupt fences.
Original-owner native Inspect/rollback/leave and exact Docker resolution keep
their existing ownership/freshness guards; state/replay remain diagnostic reads.
No automatic resolution, retry or replay is added.

## Independent directory permissions and patch display (November 30, 2026)

Change List summaries include numeric UID, GID and four-digit mode transitions
only when both same-source and current records are known and differ. Existing
known directories have independent, nonrecursive choices. Review Save/Apply
accept optional `selected_directories: ["exact/path"]` beside `selected` file
paths; their combined limit is 2,000, with no duplicate or cross-kind choices.
Directories never enter file content reads, diff requests or Git add commands.
The permission manifest still requires exactly the parent closure of recorded
files; orphaned directory choices are refused.

Selecting a file no longer authorizes changes to existing parent permissions,
even with `parents_ack: true`. Only explicit directory choices change existing
directory records/attributes. Parent acknowledgement remains necessary for
required creation metadata. Restore and legacy recovery keep their existing
contracts. Save preserves unselected historical directory records and child
blobs. Ordinary HA directory Apply snapshots exact attributes and identity and
journals bounded known syscall outputs before/after ownership and mode changes.
Unknown drift stays fenced; explicit rollback can resume after reconstruction.

App and Home Assistant storage folder permission Apply remain unavailable;
they never fall through to ordinary Apply. Directory Apply with configured Core
restart is also unavailable. On a non-root worker, target permissions must retain
the read/search access required by descriptor-based recovery. Unsupported exact
special modes fail with recovery evidence; host tests do not qualify Linux
special-mode success or production lifecycle changes.

The file detail shows one escaped Git patch with addition/deletion line colors.
Bounded Git word fragments decorate a line only when its reconstructed text
exactly matches that raw hunk line. The operation patch/digest remain unchanged.
Before/After notes explain missing final line breaks separately. Per-file wrap
is next to the patch heading; all five bulk controls remain, with diff controls
restricted to eligible files. At 5,000 lines the display uses one plain patch text
node with an explicit explanation, limiting DOM growth. Detailed Git fragments
retain the existing 256 KiB raw, 1 MiB presentation and 50,000-run budgets.
