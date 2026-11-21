# Native MVP command effects

M00 is approved. This is the compact M01/M02 design record, not acceptance of
future workflows. `G` means controlled Git with
`--git-dir=/data/native/repository.git --work-tree=/ --literal-pathspecs`,
scrubbed environment, no inherited hooks/helpers or optional index writes.
`P` means exact validated approved paths, `R` a pinned full commit. An empty
selection must return before any path-scoped Git command. All future public
mutations use the existing durable command claim and operation lock.

| Operation | Native command sequence | Effects and remaining proof |
| --- | --- | --- |
| Bind/init M03-M04 | `git init --bare --template=<owned empty directory> /data/native/repository.git`; then explicit `G` framing with `core.bare=false` | Owned metadata only; unborn HEAD, no index/live changes. Dormant host fixtures cover init/repeat, no clone/checkout/reset or legacy adoption. |
| Fetch M05 | `G fetch --no-tags --no-recurse-submodules --no-write-fetch-head --no-auto-maintenance <remote> refs/heads/<branch>:refs/remotes/origin/<branch>`; full tracking-ref `rev-parse --verify ...^{commit}` | Objects and one tracking ref only; no force, tags, configured wildcard, FETCH_HEAD or index/live changes. Configured manual/generated SSH adapter is locally qualified below; deployed encrypted authentication remains unqualified. |
| Display Preview M13-M14, dormant | `G cat-file -t R`; exact NUL-framed `G ls-tree -z --full-tree R -- P` and `G ls-files -v --stage -z -- P`; selected tracked `G diff --no-ext-diff --no-textconv --no-renames --no-color --binary --full-index --no-relative --src-prefix=a/ --dst-prefix=b/ R -- P`; selected new `G -C <root> diff --no-index <same diff options> -- /dev/null <relative path>` | Immutable raw bytes for exact selected regular files only. Source must be a full lowercase SHA-1 commit. Selected source/index mode and OID must already match; selected assume-unchanged, skip-worktree, unmerged, missing/divergent entries require preparation elsewhere. New paths must be absent from source and index. No-index alone accepts exit 0/1; all other errors withhold the entire result. No preparation or writes. |
| Policy/control preparation M10-M18, future | `G read-tree R` without `-u`; exact policy paths `update-index --skip-worktree -- P`; control bytes `hash-object -w --stdin --no-filters`, `update-index --add --cacheinfo <mode>,<oid>,<reserved key>` | Ordinary index/objects only. No live generated ignore files, second index or checkout. Root/nested policy evaluation and App runtime remain gates; reserved keys are `.ha-ops/selection.json` and `.ha-ops/permissions.json`, sourced from `/data`. |
| Save M18-M19, future | Pin remote `R`; `G read-tree R`; `G add -A -- P`; reviewed exclusions `G rm --cached -- P`; insert approved control blobs; audit cached raw/binary diff against `R`; `write-tree`; `commit-tree <tree> -p R` | Reviewed index and local commit only; live unchanged. Respect repository-only entries and Git ignores, show ignored additions, no force-add. Remote-ahead/source change requires new review; conflict strategy deferred. Add/delete/binary regressions belong to implementation. |
| Publication M20-M21, future | Check expected remote and ancestry; push exact approved commit/ref once; inspect remote after uncertain response | Requires both expected-value equality and fast-forward only. Plain push or lease alone does not prove both; exact combined command unresolved and blocks M20. Never retry uncertain push automatically. |
| Ordinary Apply M23-M26, future | `G apply --check --binary <approved patch>`; capture pre-write bytes/current attributes; `G apply --binary <same patch>`; approved metadata deltas | Selected approved patch only, including add/delete/binary. No `--index`, `--cached`, reject, 3way or conflict markers. Preserve compatible edits and unapproved current attributes across inode replacement. Parent/race/attribute proof pending; no blanket whole-file hash refusal. |
| Recovery M24/M28, future | Qualify `G stash create`; if selected-new-file/index preservation is insufficient, qualify focused `hash-object`/`write-tree`/`commit-tree` and local recovery `update-ref` | Noncleaning retained local snapshot and matching numeric metadata; no live effects during capture. New-file/absence coverage and ordinary-index preservation unresolved. No `stash push`, generic engine or whole-tree reset. |
| Exact Restore M30, future | Pin reachable `R`; check selected-input freshness; scoped `G restore --source=R --worktree -- P` or qualified Git blob write; install matching reviewed metadata | Selected exact content/existence/attributes; unselected paths unchanged. Distinct Preview/confirmation plus shared HA safeguards/recovery. Deletion/parents/runtime proof pending. |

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
change folder configuration, stage files, or authorize Save/Apply. M15 operation
authorization remains deferred. Metadata-only, deleted, binary, new and unchanged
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
to its local authoritative value. No M15 token or persistent selection store is
introduced. Current production auth/App-image/live-write limits remain unchanged.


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
