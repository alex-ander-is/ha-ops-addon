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
| Fetch M05 | `G fetch --no-tags --no-recurse-submodules --no-write-fetch-head --no-auto-maintenance <remote> refs/heads/<branch>:refs/remotes/origin/<branch>`; full tracking-ref `rev-parse --verify ...^{commit}` | Objects and one tracking ref only; no force, tags, configured wildcard, FETCH_HEAD or index/live changes. Local-remote fixtures only; App Git/auth pending, SSH unsupported. |
| Preview, future | `G status --porcelain=v2 -z --untracked-files=all -- P`; `G diff --no-ext-diff --no-textconv --binary R -- P`; new-file `diff --no-index --binary /dev/null <validated live file>` | Read only; diff exit 1 means differences. Preview APIs/parsers are not implemented. Literal pathspec/optional-lock framing has a focused fixture. |
| Policy/control preparation M10-M18, future | `G read-tree R` without `-u`; exact policy paths `update-index --skip-worktree -- P`; control bytes `hash-object -w --stdin --no-filters`, `update-index --add --cacheinfo <mode>,<oid>,<reserved key>` | Ordinary index/objects only. No live generated ignore files, second index or checkout. Root/nested policy evaluation and App runtime remain gates; reserved keys are `.ha-ops/selection.json` and `.ha-ops/permissions.json`, sourced from `/data`. |
| Save M18-M19, future | Pin remote `R`; `G read-tree R`; `G add -A -- P`; reviewed exclusions `G rm --cached -- P`; insert approved control blobs; audit cached raw/binary diff against `R`; `write-tree`; `commit-tree <tree> -p R` | Reviewed index and local commit only; live unchanged. Respect repository-only entries and Git ignores, show ignored additions, no force-add. Remote-ahead/source change requires new review; conflict strategy deferred. Add/delete/binary regressions belong to implementation. |
| Publication M20-M21, future | Check expected remote and ancestry; push exact approved commit/ref once; inspect remote after uncertain response | Requires both expected-value equality and fast-forward only. Plain push or lease alone does not prove both; exact combined command unresolved and blocks M20. Never retry uncertain push automatically. |
| Ordinary Apply M23-M26, future | `G apply --check --binary <approved patch>`; capture pre-write bytes/current attributes; `G apply --binary <same patch>`; approved metadata deltas | Selected approved patch only, including add/delete/binary. No `--index`, `--cached`, reject, 3way or conflict markers. Preserve compatible edits and unapproved current attributes across inode replacement. Parent/race/attribute proof pending; no blanket whole-file hash refusal. |
| Recovery M24/M28, future | Qualify `G stash create`; if selected-new-file/index preservation is insufficient, qualify focused `hash-object`/`write-tree`/`commit-tree` and local recovery `update-ref` | Noncleaning retained local snapshot and matching numeric metadata; no live effects during capture. New-file/absence coverage and ordinary-index preservation unresolved. No `stash push`, generic engine or whole-tree reset. |
| Exact Restore M30, future | Pin reachable `R`; check selected-input freshness; scoped `G restore --source=R --worktree -- P` or qualified Git blob write; install matching reviewed metadata | Selected exact content/existence/attributes; unselected paths unchanged. Distinct Preview/confirmation plus shared HA safeguards/recovery. Deletion/parents/runtime proof pending. |

The foundation is unimported by production. Disposable host proofs do not
qualify deployed Linux Git, SSH/HTTPS authentication, metadata writes, mounts,
HA service transitions, browser flows, or any future operation in this table.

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
