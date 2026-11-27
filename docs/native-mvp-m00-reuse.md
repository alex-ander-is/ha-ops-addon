# Native Git MVP: M00 reuse review

Reviewed on November 20, 2026. Status: the user approved the M00 reuse table
and subsequently authorized implementation. Task 6 remains in progress.

## Scope and evidence

This is the architecture reuse gate in task 6 of `Backlog.md`. It inventories
the required behavior before implementation. The user approved its decisions
and authorized work after the research review. This does not authorize
publication or live writes. The current dormant foundation is recorded below.

## Confirmed development decisions

The user agreed to the following behavior during the November 20 discussion
and explicitly requested that it be recorded in the development plan. These
decisions are reflected directly in `Backlog.md` and its scheduled slices,
the requirements below, and the revised M00 recommendations. The subsequent
explicit M00 approval closed the reuse gate and authorized implementation.
Rows affected by these amendments remain the implementation decision record.

- **One operation and one ordinary index.** Reuse main's existing durable
  command claim and operation lock. The submitting page immediately disables
  conflicting controls; other tabs/windows receive the shared operation state.
  The server rejects a conflicting direct HTTP/WebSocket command even before
  another page has refreshed. Do not add application-managed isolated indexes,
  auxiliary worktrees, or a parallel-operation framework to solve multiple tabs.
  This lock governs HA Ops commands, not independent writes by Core or services.
- **Approved direct native path map.** The user chose `/` as the App's single
  worktree root: Git `homeassistant/...` means `/homeassistant/...`, and Git
  `addon_configs/<actual mounted directory>/...` means the corresponding real
  path under `/addon_configs`. Resolve mount-directory names; do not infer them
  from abstract slugs. The allowed-root/secret/path guards still exclude the
  rest of `/`. Current main's `addons/<slug>` repository keys are explicitly
  incompatible with this binding, not aliases Git translates. Show an actionable
  layout mismatch for affected App configs, preserve their entries/history and
  require an explicit layout decision before operating on them. No automatic
  migration, renaming, copying or live symlink scheme is introduced. Existing
  repository-only entries remain in Git/index without materializing in live.
- **No replay of earlier effects.** An earlier operation is a command accepted
  before a disconnect, App restart, or version update. Reconnect may replay its
  recorded result and restore diagnostic UI state, but must not dispatch its
  mutation again. In particular, an uncertain push is inspected rather than
  automatically repeated; an interrupted Apply retains explicit recovery.
- **One readable Git-tracked folder-selection authority.** The user chose an
  explicit control document containing recursive inclusions/exclusions, not
  reconstruction from the index or arbitrary `.gitignore` rules. Its confirmed
  pending working version may persist under `/data`; publish it through reviewed
  Save with approved index/manifest changes. Confirmation itself does not stage,
  commit, push or write live HA files. Do not keep another authoritative copy in
  options/state. Selection is enforced through exact approved Git paths and
  staged-result checks, not generated ignore rules. A fresh installation
  remains unchecked until any existing Git selection is explicitly reviewed
  and confirmed. Reloading confirmed configuration never restores operation
  approval. M10 defines the document path/format and proves round trips before
  M11-M12 use it; choosing the authority is no longer an open question.
- **No HA Ops-managed ignore generation/publication.** Remove that mechanism
  from MVP. Existing repository `.gitignore` files are policy inputs to respect,
  not artifacts to synchronize with selection. A selected new/reincluded path
  excluded by Git is a visible discrepancy; do not silently omit or force-add
  it with `git add -f` or another bypass without a separate explicit decision.
  Already tracked files retain normal Git ignore semantics. On exclusion,
  reviewed `git rm --cached` removes only formerly managed live index entries,
  with matching manifest updates; live files and repository-only entries remain.
  HA Ops separately enforces selected-path and known-secret/private boundaries.
  Qualify native Git evaluation of existing root/nested rules without checking
  repository-only policy files into live. This is a concrete binding proof,
  not a reason to write an ignore parser or assume missing policy means allow.
- **Ordinary Apply: approved patch, with file checkboxes.** Selecting a file approves its
  reviewed Git patch, not replacement of all its current bytes. Keep whole-file
  checkbox selection and raw Git diffs; do not add hunk/line-selection controls.
  Apply uses ordinary `git apply` applicability, without merge/rebase or live
  conflict markers. Preserve unrelated edits in selected files and all
  unselected paths. A whole-file fingerprint change alone does not invalidate
  Apply. Git may refuse changed hunk context even when replacement lines have
  not changed; show a fresh diff instead of inventing a matching algorithm.
  A changed source revision, scope, or approved patch still requires new review;
  path, metadata, authorization, and HA safety checks remain applicable.
- **Metadata deltas are explicit review content.** Show numeric UID/GID and
  full mode before/after beside the content diff, including required parent
  changes and attributes for new paths. A file checkbox authorizes only shown
  content/attribute changes and reviewed creation attributes. Ordinary Apply
  preserves current unapproved attributes of existing files and parents; it
  must not blindly install all attributes from the Git revision's manifest.
  Capture those current values immediately before writing and preserve them
  even if Git rewrites a file through a new inode. Recheck the previous values
  of explicitly approved attribute changes; changed preconditions require new
  review. For example, content-only Apply must retain a concurrent `0644` to
  `0640` change. Exact historical Restore installs the matching historical
  attributes under its strict selected-input freshness rule; rollback restores
  the pre-operation attributes. These are three separate metadata policies.
- **Exact historical Restore is a separate write policy.** The user chose exact
  selected-file restoration, not ordinary Apply's compatible-edit preservation.
  Its separate Preview/confirmation clearly explains that selected files and
  their reviewed attributes will match the chosen reachable commit, including
  reviewed deletions and required parent metadata. Newer edits inside selected
  files are replaced; unselected live paths remain untouched. A change to a
  selected live input after Restore Preview requires fresh review before writing.
  Share authorization, backup, capacity, service, validation and local recovery
  safeguards with Apply; do not build another recovery engine or route Restore
  through ordinary patch applicability without enforcing the exact target.
- **Native intraline highlighting.** Show changed fragments within changed
  lines, not just whole added/deleted lines. Use Git's `--word-diff=porcelain`
  and qualify `--word-diff-regex` (including `.` for character-level comparison)
  for the desired granularity. Reuse main's existing diff display and styles;
  replace its custom `changedRanges` calculation with Git-provided fragments.
  This is textual highlighting, not semantic YAML/JSON analysis. Keep the
  ordinary approved patch as the Apply input; word-diff output is presentation
  of the same compared content, not an executable patch or extra authorization.
- **Postconditions and user choice.** Verify that the approved change took
  effect, the unselected remainder was preserved, operation staging was settled,
  and HA validation succeeded. An unexpected result shows the actual diff and
  explanation with explicit **Leave as Is** and **Roll Back** choices. Keeping
  an unexpected result is an explicit resolution, not a successful validation.
  Independent background changes outside the patch are not an Apply failure
  solely because the overall live diff changed.
- **Selection is not Git terminology.** The selected intention becomes empty
  after successful Apply; absent independent live writes, the unselected
  remainder stays identical. Do not equate these UI sets with literal
  `git diff --cached` / `git diff` outputs, or assume `git apply` consumes
  staging automatically. An index-only failure restores its known pre-operation
  tree without writing live content or permissions. Resolve an uncertain push
  before discarding evidence or resetting operation staging.
- **Reuse main's HA safeguards.** Carry forward its validation, service
  stop/start and recovery behavior, adapting the write/recovery boundary to
  selected paths. Prefer focused reuse over a new general recovery framework.
  Acknowledge is the user's conscious acceptance of proceeding without a fresh
  system backup; do not turn it into another freshness prohibition. Existing
  one-use consent, unavailable-inventory handling and other safety checks remain.
- **Git-backed local recovery is the preferred direction to qualify.** Capture
  current pre-write live bytes, existence, numeric UID/GID and full mode, plus
  required parent metadata, with the matching manifest in a local recovery
  commit/ref. Capture immediately before live effects, rather than treating an
  earlier Preview as a current backup. Retain the point through application,
  HA validation, and any explicit failure resolution; retire it only after
  verified success or completed explicit resolution. Never publish it or switch
  the live checkout merely to create it. Restore only affected paths/parents,
  preserving unrelated changes; a whole-tree `reset --hard` is not the rollback.
  Snapshot scope must cover everything the operation may modify; capturing all
  managed live files is optional, not a requirement to capture the entire HA
  installation. Preserve the existing no-replay behavior on refresh/restart/update;
  retained recovery refs are not disposable startup scratch.
- **Qualify stash before custom snapshot assembly.** Check `git stash create`
  as a ready-made non-cleaning primitive before building a snapshot mechanism.
  It can represent index and worktree separately, but the selected method must
  prove coverage of relevant new files, the permission manifest, original index
  restoration, durable ref retention, and interrupted recovery. Ordinary
  `stash push` cleans live changes and is unsuitable here; `stash apply --index`
  can conflict and is not an established deterministic rollback sequence.
  A local recovery commit/ref is the agreed candidate; exact commands remain
  a qualification task, not an already implemented or verified facility.
- **Bounded legacy cleanup.** Remove only verified HA Ops-owned auxiliary
  worktrees, scratch local refs and abandoned temporary files from the retired
  workflow. Require ownership/identity evidence rather than a matching prefix.
  Preserve live files, user branches/refs, the configured remote, deploy keys,
  private browser authorization and unresolved recovery snapshots. Inspect
  uncertain publication before clearing abandoned staging. Cleanup is not
  permission to repeat, roll back or discard an unresolved operation.
- **Independent recovery access is conditional.** First check actual existing
  App ingress/status/recovery availability during Core stop in an isolated HA
  lab, including an open page, reload and reconnect. Add minimal authenticated
  independent access only for a demonstrated loss of required access. If the
  existing path suffices, retain it and add no listener, enrollment or second UI.
  No production Core stop is authorized for this qualification. M00 has not
  established whether this extra access is needed; R18 is a conditional reuse
  candidate, not mandatory implementation work.

The relevant native facilities are documented in [git apply](https://git-scm.com/docs/git-apply),
[git stash](https://git-scm.com/docs/git-stash),
[git diff](https://git-scm.com/docs/git-diff), and
[git commit-tree](https://git-scm.com/docs/git-commit-tree).
The revised scope boundary uses [exact-path add](https://git-scm.com/docs/git-add),
[cached removal](https://git-scm.com/docs/git-rm), and existing
[ignore semantics](https://git-scm.com/docs/gitignore), with
[check-ignore](https://git-scm.com/docs/git-check-ignore) and
[ls-files exclusion facilities](https://git-scm.com/docs/git-ls-files) as
qualification inputs. No custom ignore matcher is selected.

| Scheduled slices | Required change to the development contract and future proof |
| --- | --- |
| M02, M15, M23, M25 | M02 records command effects using existing evidence and checks only genuinely uncertain effects. M15/M23/M25 supply implementation regressions for compatible edits, preserved unselected files and refusal without live writes. No blanket whole-file freshness refusal or merge-versus-replace choice for ordinary Apply. |
| M10-M12, M18-M19 | Prove the readable selection document is authoritative, confirmed working edits survive reload, fresh installation stays unchecked, exact paths constrain staging and index-only exclusions preserve live/repository-only files. Respect existing ignore policy without generating/publishing it; selected-but-ignored additions need an explicit decision before bypass. |
| M13-M16, M33 | Obtain intraline fragments from Git and adapt the existing renderer. Verify several edits on one line, punctuation/numeric changes, whitespace and Unicode, correct escaping and unchanged Apply input. No custom intraline diff algorithm; rendered verification is required. |
| M17, M24, M26 | Qualify Git recovery/stash primitives before custom work; prove current bytes, additions/deletions, UID/GID/full mode and required parents restore together, and index-only cleanup changes no live attributes. |
| M16-M17, M23, M26 | Show attribute deltas/creation attributes; prove content-only Apply preserves independently changed mode/owner and unapproved parent attributes even across inode replacement. Approved attribute old values are checked; exact Restore and rollback install their respective historical/pre-operation metadata. |
| M22, M27, M28 | Reuse HA checks/services/recovery; prove postconditions and explicit Leave as Is / Roll Back, including failed validation, interrupted writes, retained recovery refs, and restart without replay. |
| M21, M32, M33 | Reuse the existing lock across tabs and direct HTTP/WebSocket calls; preserve uncertainty before cleanup; prove selected intention clears while unrelated differences survive. Rendered UI proof remains required when controls change. |
| M21, M28, M31 | Prove reconnect/restart replays results only; owned legacy cleanup preserves user state, authorization and unresolved recovery refs and does not erase uncertain-push evidence. |
| M27-M28, R18 | Establish actual existing App access during Core stop in the isolated HA lab before committing to independent access. Existing access sufficient means no additional channel; preserve the conditional boundary in estimates and implementation. |
| M29-M30 | Prove exact selected content and matching historical attributes, reviewed deletions, unchanged unselected paths, and stale selected-input refusal after Restore Preview. Distinguish this from ordinary Apply's compatible-edit preservation. |

### Proportionate command preparation

#### Verified native policy/control primitives

Two disposable local fixtures on Git `2.54.0 (Apple Git-157)` established:

| Case | Observed result |
| --- | --- |
| Worktree `.gitignore` present | `check-ignore` applies it. |
| Same blob only in an ordinary index entry | The absent policy is not applied. |
| Absent policy entry marked `skip-worktree` | Git reads the indexed blob without a live copy. |
| Root and nested indexed-only ignore files, including negation | Native nested precedence is honored. |
| A worktree ignore file exists alongside the indexed fallback | Worktree contents take precedence. |
| Selection document outside the worktree | `hash-object -w` plus `update-index --add --cacheinfo` stages its exact bytes without creating a live file. |

Git's [v2.54.0 ignore reader](https://raw.githubusercontent.com/git/git/v2.54.0/dir.c)
implements the indexed fallback in `read_skip_worktree_file_from_index`.
[update-index](https://git-scm.com/docs/git-update-index) documents direct blob
entries and skip-worktree limitations. This flag does not guarantee every Git
command avoids writes; exact selected-path framing remains mandatory.

For MVP, prepare absent repository-only ignore entries from the pinned revision
outside Preview. Preview reads the prepared policy without changing the index
or flags. UI identifies actual rule sources and revision. A remote-only blob
not prepared in that index is explicitly shown as inactive/unavailable policy;
withhold affected new additions until resolved. Also show a live-versus-index
policy discrepancy rather than silently claim the reviewed remote rules apply.
Retain normal tracked-file ignore semantics and do not block unrelated tracked
operations for an inactive ignore rule. Confirm these primitives on the actual
App Git version before their dependent implementation; this is not an extra
matrix of preparatory projects. Both fixtures were cleaned automatically.
Also account for existing `$GIT_DIR/info/exclude` and any explicitly configured
`core.excludesFile` according to Git precedence, reporting those sources in UI.
The controlled runner must not inherit undeclared ambient host/global policy;
do not generate an alternate exclude file as a substitute selection mechanism.

The `/data` selection document and permission manifest enter the single ordinary
index as reviewed Git blobs at reserved repository-only control keys. They are
not copied/checked out into live HA directories and need no synchronization
layer. M10 defines their keys; M18 stages their reviewed content through Git.

| Git key | Runtime path / handling |
| --- | --- |
| `homeassistant/<relative>` | `/homeassistant/<relative>`, subject to managed-path policy |
| `addon_configs/<actual mounted directory>/<relative>` | Same path below `/addon_configs`, resolved from actual mount evidence |
| Legacy `addons/<slug>/<relative>` | Incompatible binding; preserve Git entries and report mismatch, never silently map or delete |
| Reserved selection/permission control keys | Blobs staged from `/data` directly; no live checkout/copy |
| Unrelated repository-only documentation/tests | Retain index/history entries; no live checkout or inferred deletion |

#### Compact command table

M02 delivers one compact table with operation, exact native command sequence,
index/live/ref effects, authoritative source or existing proof, and any specific
uncertainty with its dependent implementation slice. Operations and refusal
cases are rows, not separately scheduled 15-25-minute projects. Reuse known Git
behavior from documentation and applicable existing tests. Do not run a complete
matrix or repeat established proofs merely to finish preparation.

Use a few focused isolated checks only where an unverified effect determines
the design, for example attribute preservation during Git content writes,
repository-only ignore policy evaluation, or non-cleaning snapshot coverage.
Combine related checks where useful; this is not another mandatory checklist
of preparatory projects. Full acceptance/regression cases belong to the matching
implementation slices. If an effect remains unresolved beyond the preparation
timebox, record the concrete blocker and stop only its dependent work;
independent repository/UI work may proceed after the applicable M00 approval.
Do not resolve a safety-critical unknown by assumption. The existing proof map
describes delivery obligations, not requirements to execute every case before
writing any product code. No command-design checks were executed in this
documentation update.

### New integration code versus existing mechanisms

New code is expected at the application boundaries below. This is not approval
to replace existing Git algorithms or reuse components with new frameworks.

| New integration work | Existing foundation |
| --- | --- |
| Safe first initialization and live repository binding | Native Git init/fetch and focused archived repository framing |
| Preview, confirmation, Save/Apply and postcondition orchestration | Native Git commands plus main's API, operation lock and HA safeguards |
| Git history and exact selected Restore API/UI wiring | Git log/show/object readers and existing diff view; shared HA safeguards/recovery with a distinct exact-target write policy |
| Ownership-limited retired-workflow cleanup | Git resource/ref commands and archived ownership checks |
| Intraline presentation adapter | Git word diff and main's existing rendering/styles |

Adapt existing folder selection, metadata/permissions, authentication, backup
checks, service control and test fixtures. No need for a custom diff, merge,
history or snapshot algorithm has been established. Qualify stash/Git snapshot
primitives first; propose custom recovery work only for a demonstrated remaining
gap. Most effort is integration and failure verification, not new algorithms.

Existing-lock evidence gathered during this discussion: five focused backend
tests passed in `test_client_contract.py` / `test_server.py`, covering concurrent
claims, HTTP/WebSocket deduplication, reserved-start guards and fenced preview
access; two complete-module frontend `fences` / `transport` scenarios passed.
These seven checks support reuse of main's existing mechanism. They are not
browser-rendering proof or tests of a future native Apply/recovery implementation.

Source revisions are local, inspected without checking out another branch:

| Alias | Source | Exact commit |
| --- | --- | --- |
| B | Working 2.6.5 baseline, local `main` | `283a4bf25a4f5367f8c307216fb79d480a64f94f` |
| A0 | `codex/archive-main-before-6x` | `f164e6a6f808c6a3b7d1fee0bc81d374f72977a1` |
| A25 | `codex/archive-native-6-25` | `d1a10e58891f5f2231c4c86cbe76c410baa6d254` |
| C | Current research checkout, including prepared-environment runbook | `bb7497f37603a05d003baf7399808f8411e8afac` |

The research checkout started at
`bb7497f37603a05d003baf7399808f8411e8afac`. Its `ha-ops/` tree matches B.
The preexisting edits to `Backlog.md` are task input, not changes made by M00.
Both archives already contain native code; their contents must be compared,
not inferred from their names. Source references below use
`alias:path:symbol`; inspect them with `git show <commit>:<path>`.

The target remains the existing Linux App image and its five declared
architectures. Its Dockerfile installs Git from APK without a version pin.
The host reports Git `2.54.0 (Apple Git-157)`; that does not identify the Linux
runtime. The frontend lockfile specifies Vaadin `25.2.8` (Apache-2.0) and Lit
`3.3.3` (BSD-3-Clause). Their packages are not installed in this checkout;
lockfile inspection and published documentation are not a rendered UI proof.

## Required behavior before selecting mechanisms

1. Bind persistent Git metadata to the real live filesystem without setup
   checking out, deleting, or overwriting live files.
2. Select folders recursively using one readable Git-tracked selection document,
   initially select nothing, respect existing ignore rules, and review exact
   staging/index changes without generating or publishing `.gitignore`.
3. Let Git describe tracked and untracked changes, stage reviewed whole files,
   commit and publish them while preserving unrelated paths and refs.
4. Ordinary Apply preserves compatible live edits and unapproved attributes
   using the approved content/metadata intention;
   explicit historical Restore exactly replaces selected content and attributes.
   Inapplicable Apply patches or changed reviewed source/scope require review;
   Restore additionally refuses selected live inputs changed after its Preview.
5. Preserve the HA-specific authorization, secrets/path boundaries, backup
   warning, capacity, validation, service coordination, and recovery needed
   around those Git actions.
6. Keep refresh, reconnect, restart, and update from replaying consent, push,
   or live writes; keep recovery available after an interrupted Apply.
7. Deliver one Vaadin workflow while retaining unrelated registry, MQTT,
   disk, and deploy-key tools and the existing isolated verification strategy.

## Reuse decision table

The architect's source-qualified decisions are recorded below. Each decision
is a proposal until the user accepts this review. Work estimates describe
bounded implementation work, not promises that a whole mechanism fits one slice.

In source references, `app/` abbreviates `ha-ops/app/`, and `ui/` abbreviates
`ha-ops/frontend/src/`. The native Git framing, inventory, metadata, scope,
Apply, and recovery files were compared between A0 and A25 and are identical;
one archive reference suffices for those shared bodies. Frontend and direct
access differences were inspected separately. `Adapt` means extract a focused
part and change its contract; `borrow pattern` means reuse a technique rather
than import its framework. Neither means rewrite the mechanism from scratch.

| ID / problem and required behavior | Exact existing source or capability | Fit and concrete gap | Decision, reason, and expected work |
| --- | --- | --- | --- |
| R01 Public Preview/Save/Apply/restore actions and HTTP/WebSocket consistency | `B:app/web.py:dispatch_command`, `B:app/web.py:create_handler`, `B:app/web.py:ws_state_frames` | Durable command envelopes, generations and replay responses fit. Service-branch projections, conflict choices and semantic diff responses do not. | **Adapt.** Route one action at a time through the existing boundary, replacing its old handler/projection. Moderate interface work; no new API framework or parallel legacy workflow. |
| R02 Serialize operations; refresh, restart and update never replay authority/effects | `B:app/state.py:OperationStore.claim_command`, `B:app/state.py:OperationStore.reconcile_startup_fence`, `B:app/state.py:repair_startup_state`; `A25:app/native_operations.py:NativeOperationStore.lifecycle` | Main already claims before dispatch, fences direct API calls across tabs, and preserves uncertain effectful outcomes. Archive capsules, pins, migration schemas and operation framework are excessive. | **Adapt main.** Reuse the existing UI/API operation lock and durable evidence; expire review/approval. Add only needed native index/publication/recovery observations to that lifecycle. No new concurrency framework. |
| R03 Persistent Git directory and approved native path binding | `A25:app/native_git.py:NativeGit.__init__`, `A25:app/native_git.py:NativeGit._argv`; counterexample `B:app/git_ops.py:ensure_repo`; native git-dir/work-tree and index-only loading | Archive framing fits but assumes existing metadata. Main bootstrap checks out/resets and its legacy `addons/<slug>` keys do not match actual `/addon_configs` paths. Archive migration is outside MVP. | **Adapt framing; add small bootstrap glue.** Use worktree `/` with actual `homeassistant`/`addon_configs` prefixes, allowed-root guards and actionable legacy-layout errors. Preserve old entries/history and repository-only controls without checkout. M01 records these effects; no live copy, alias or automatic migration. |
| R04 Safe Git invocation and configured SSH/HTTPS access | `A25:app/native_git.py:NativeGit._environment`, `A25:app/native_git.py:NativeGit._argv`; `B:app/git_auth.py:git_env`, `B:app/git_auth.py:setup_git_ssh_env` | Argument lists, literal paths, environment/hook controls and bounded subprocess techniques fit. Archived local runner disables transports and strips auth environment; it cannot be copied unchanged for fetch/push. | **Adapt.** Extract one runner and explicitly compose validated transport/auth policy. Preserve deploy-key features; safely quote the SSH key-path argument. Bounded runner/auth integration work; no new Git library. |
| R05 Managed roots, symlinks, special files, known secrets and private state | `A25:app/native_inventory.py:Policy.reason`, `A25:app/native_inventory.py:_directory_at`, `A25:app/native_inventory.py:path_bytes`; `B:app/manifest.py:validate_addon_live_path` | Archive no-follow traversal and byte-safe paths fit. Its migration exceptions and entire topology inventory are unnecessary for a directory listing. Resolve-only checks and a bare `--` separator are insufficient. | **Adapt focused policy/traversal.** Reuse known-secret/private-path exclusions; validate new/deleted paths and required parents again at effects. Separate directory metadata listing from selected content capture. Moderate extraction; no arbitrary mixed-content secret scanner. |
| R06 Expandable recursive folder checkboxes and one confirmed-scope authority | `A0:ui/sections/folder-scope.js:HaOpsFolderScope`; `A25:ui/ha-ops.js:HaOpsFolderScope`; `A25:app/native_scope.py:NativeScope.folders`; Vaadin Details/Checkbox | Existing expansion, recursive checks and partial state fit; obsolete Calculate/Compact/discovery controls and archived policy transactions do not. The user chose a readable Git-tracked selection document as the sole authority. | **Adapt A0 component.** Keep local drafts, initial empty scope and read-only directory metadata. Persist confirmed working edits to the same document under `/data`, without a second options/state authority or automatic staging/commit. Selected folders include future descendants. M10 proves document reload/round trips before M11-M12; no Grid dependency. |
| R07 Exact-path scope, explicit ignore sources and index-only exclusions | `A25:app/native_inventory.py:audit_index_output`; rejected generators `A25:app/native_inventory.py:render_ignore`, `A25:app/native_scope.py:rules_bytes`; native check-ignore/update-index | Local fixtures prove missing ignore files are read from indexed blobs marked skip-worktree, with nested precedence and worktree-first behavior. Actual App Git qualification remains. Remote blobs not prepared in the index are not active policy. | **Use native policy fallback and staged-path audit.** Prepare pinned repository-only policy outside Preview; show actual sources/revision and discrepancies, withhold affected additions when policy is inactive/inconsistent, and never force-add silently. No generated ignore file or live checkout; preserve unrelated index entries and normal tracked-file semantics. |
| R08 Selected tracked/untracked changes and raw read-only Preview | `A25:app/native_git.py:parse_status`, `A25:app/native_git.py:parse_index`, `A25:app/native_git.py:NativeGit.status`; counterexample `B:app/sync.py:build_save_preview`; Git status/diff/no-index/word-diff | Parsers, command framing and main's existing renderer/styles fit. Archived status returns all tracked changes; main preview exports copies and normalizes registries. Its custom intraline range calculation should be replaced by Git's fragments. | **Adapt parsers/display; reuse Git facilities.** Scope results, keep NUL-safe identities, include new files without staging and suppress optional index writes. Show Git-provided intraline highlights; keep the ordinary patch for Apply. No custom diff engine, semantic grouping or materialized comparison tree. |
| R09 File-checkbox review, content/attribute freshness and local UI choices | `B:app/web.py:preview_identity_for_state`, `B:app/web.py:preview_batch_updates`; `B:ui/ha-ops.js:HaOpsPreview`; `A25:app/native_preview.py:NativePreview._apply_fence` | Main claims, drafts, display and badges fit. Ordinary Apply permits compatible bytes and unapproved attributes to change; reviewed attribute old values still need checking. Exact Restore has strict selected-input freshness. | **Adapt.** Bind source/scope and shown content/metadata intention, including creation attributes. Show UID/GID/mode deltas alongside Git diff. Preserve current unapproved values; fresh review follows changed approved attribute preconditions or stale exact Restore inputs. Keep expansion/disabled controls; no hunk-selection UI. |
| R10 Save reviewed exact paths using one ordinary index | `B:app/git_ops.py:stage_paths`, `B:app/git_ops.py:commit_if_needed`; `A25:app/native_save.py:NativeSave.build`; `A25:app/native_metadata.py:validate`; native index/tree/commit facilities | Wrappers and staged-result checks fit. Main service-branch/export Save and archived isolated indexes do not. No generated ignore artifact is needed. | **Borrow pattern.** Stage exact approved content, selection document and manifest, honoring existing ignore policy; verify the result and preserve unrelated remote/index paths. Record baseline/remote-ahead/refusal/publication in one command table, reuse known evidence, and run full regressions with implementation. No new merge engine. |
| R11 Expected-value, fast-forward publication and uncertain-outcome reconciliation | `B:app/app_context.py:AppContext.inspect_interrupted_save`; `A25:app/native_publication.py:GitCLITransport.push`, `A25:app/native_publication.py:NativePublication.diagnose`; Git remote inspection/push | Existing diagnostics/no-retry patterns fit. Archive force-with-lease alone does not prove no history replacement; main retry/reset behavior assumes old branches. | **Adapt diagnostics; borrow pattern.** Record route/ref/expected OID/commit before publication, reconcile uncertainty read-only before clearing abandoned staging, and never retry on reconnect. Exact publication invariant requires M02; do not copy a push method as proof. |
| R12 Numeric ownership/full mode with operation-specific application | `A25:app/native_metadata.py:Record`, `A25:app/native_metadata.py:capture`, `A25:app/native_metadata.py:select`, `A25:app/native_metadata.py:restore`; Etckeeper pattern | Numeric IDs, full `0o7777`, parent closure and verified chown-then-chmod fit. Unconditional installation of the Git manifest during content-only Apply would overwrite independent live attributes. Policy/Binding/capability plumbing needs extraction. | **Adapt the adapter and delta review.** Ordinary Apply changes only approved fields/creation attributes and preserves current unapproved values, including after inode replacement. Exact Restore installs historical attributes; rollback uses pre-operation ones. Keep same-commit manifest history/reinclusion behavior; no ACLs, xattrs or second metadata authority. |
| R13 Selected patch Apply/deletion with no unreviewed attribute reset | `A25:app/native_preview.py:NativePreview._apply_fence`; `A25:app/native_apply.py:NativeApply._run`, `B:app/jobs.py:run_apply_job`; native Git apply | Compatible edits are allowed; coupled archive execution and main's broad/normalized writes do not directly implement this path. Check unverified content-write attribute effects where needed for the design. | **Adapt checks and main safeguards.** Git applies approved content; preserve independent bytes/current unapproved attributes and check approved attribute old values. Refuse inapplicable patches without partial hunks/markers. No merge/rebase, blanket file refusal or custom matcher. Use focused design checks, then regressions with implementation. |
| R14 Recover selected uncommitted bytes, absence and metadata after interruption | `A25:app/native_recovery.py:RecoveryStore.prepare`, `A25:app/native_recovery.py:RecoveryStore.install`, `A25:app/native_recovery.py:RecoveryStore.rollback`; `B:app/sync.py:apply_recovery_inventory`; `B:app/releases.py:create_release_snapshot`; Git stash-create/tree/commit/ref facilities | Main's recovery orchestration is the reuse starting point, adapted from optional whole-target exports to exact operation scope. Archive intent/readback techniques remain available where needed; its capability/draft framework is excessive. | **Adapt main; qualify native Git snapshot first.** Check stash create before custom assembly, reusing documentation and existing proof. Retain pre-write content/metadata until validated success or completed explicit resolution; restore only affected paths. Full coverage/crash recovery belongs to M24/M28 implementation. No whole-tree hard reset or new general framework. |
| R15 Backup freshness warning and one-use explicit continuation | `B:app/backups.py:classify_backup_inventory`, `B:app/backups.py:latest_system_backup_status`, `B:app/backups.py:read_only_admission`; counterexample `B:app/backups.py:ensure_fresh_system_backup` | Read-only classifiers already handle dates, location, ambiguity and system content. The ensure wrapper may create a system backup automatically, contrary to MVP. | **Reuse unchanged classifiers; adapt continuation.** Bind acknowledgement to current review/selection/policy and expire it on edits/reload/restart. Missing/stale differs from unavailable inventory. Reuse current warning component/test patterns; never invoke automatic backup creation. |
| R16 Capacity for Git, recovery and writes on each affected volume | `A25:app/native_disk.py:NativeDisk.project`, `A25:app/native_disk.py:NativeDisk.guard`; `B:app/disk_usage.py:build_disk_usage_summary` | Archive block/inode observations and effect-time checks fit. Its demand model includes obsolete worktrees/indexes/migration. Disk overview alone is diagnostics, not admission. | **Adapt smallest capacity primitives.** Account for actual MVP temporary/control/recovery/write demand and preserve diagnostic/recovery capacity. Keep per-volume checks; validate estimates in Linux fixtures. Focused forecast adaptation, not a new general resource framework. |
| R17 HA validation and truthful service stop/start/recovery | `B:app/supervisor.py:call_supervisor`, `B:app/supervisor.py:do_core_check`; `A25:app/native_services.py:ServiceStore.prepare`, `A25:app/native_services.py:ServiceStore.reconcile` | Existing main adapters and workflow are the reuse starting point. Command acceptance alone does not prove stopped/running/healthy; bounded execution and qualified responses remain relevant. | **Adapt main's existing checks and service workflow.** Preserve original running disposition and incomplete recovery. Borrow a focused archived technique only for an evidenced remaining gap; do not introduce another general service framework. No per-App restart optimization. |
| R18 Conditional access qualification during Core stop | `A0:app/direct_access.py:ingress_context`, `A0:app/direct_access.py:create_handler`; `A25:app/direct_auth.py:Authority.authenticate`; `A0:ui/sections/direct-recovery.ts:HaOpsDirect` | Whether the actual App loses required access is not established. Archived authenticated access is a candidate only if needed; its default listener is diagnostic and does not finish recovery wiring. | **Verify existing access first; adapt only if a gap is proved.** In the isolated HA lab check open page, reload, reconnect and recovery/status during Core stop. If existing access suffices, add no channel. Otherwise reuse the smallest authenticated subset, preserve private auth and never restore prior Apply approval. No mandatory extra listener or second UI. |
| R19 Reachable Git history and exact selected historical Restore | `A25:app/native_git.py:NativeGit.resolve_tree`, `A25:app/native_git.py:NativeGit.copy_blob`; counterexample `B:app/releases.py:list_releases`; Git log/show | Git object readers fit; release directories are recovery snapshots, not Git history. The user chose exact replacement of selected files/attributes, unlike ordinary Apply's compatible-edit behavior. | **Borrow readers; add focused history/Restore wiring.** Separate Preview/confirmation shows exact chosen-commit content, reviewed deletions and matching metadata. Recheck selected live inputs before replacement; changes require review. Preserve unselected paths and reuse HA safeguards/recovery with an exact-target policy. No reflog dependency or new recovery engine. |
| R20 First-native-start cleanup without migration or user/live/auth loss | `A25:app/native_git.py:NativeGit._check_owner`, `A25:app/native_git.py:NativeGit._cleanup`; counterexamples `B:app/jobs.py:run_reset_git_state_job`, `A25:app/native_migration_transition.py:Transition._actions` | Owner/backlink/identity checks are useful. Main reset force-pushes service refs; archive transition migrates/copies/publishes. Neither is allowed startup cleanup. | **Borrow ownership checks; write bounded cleanup glue.** Enumerate proven App-owned artifacts only; preserve user refs, live files, configured remote and private auth. Reconcile uncertain publication first. No prefix-only ownership, old-state migration or startup replay. |
| R21 Retain separate tools while retiring old Git execution/UI clusters | `B:app/registry_cleanup.py`, `B:app/internal_id_migration.py`, `B:app/disk_usage.py`, `B:app/docker_api.py`, `B:app/git_auth.py`; `B:app/web.py:dispatch_command` | Tool behavior fits, but context/state/locks/utilities are shared with old Git paths. Bulk file deletion would remove still-reachable functionality. | **Reuse unchanged tool behavior.** Trace public calls and remove one unreachable legacy cluster at a time after native routing replaces it. Preserve existing admission/recovery guards and native Vaadin components. Dependency cleanup, not redesign of unrelated tools. |
| R22 Isolated local verification without live HA or a new test framework | `B:app/dev_harness.py:FakeSupervisor`; `B:ha-ops/tests/test_client_contract.py:ClientContractTests`; `A25:ha-ops/tests/test_native_metadata.py`, `A25:ha-ops/tests/test_native_apply_ext4.py`, `A25:ha-ops/tests/test_native_network_publication.py`; `C:dev/virtualization/README.md` | Existing local remotes, fake Supervisor, browser flows and prepared Linux labs fit. Archived service-branch/migration acceptance and generalized receipt infrastructure do not. | **Adapt fixtures and selected cases.** Reuse portable path, metadata, crash, uncertainty and scope regressions. Use existing Linux environments for ownership/mount effects and browser checks for actual controls. No archived framework restoration or replacement VMs. |

### R21 user amendment — November 23, 2026

The original R21 row above remains the historical decision. The user explicitly
excepted **Actions IDs** from unchanged-tool preservation: remove its current
runtime/API/Vaadin controls and legacy checkout commit/push writer from the
native cutover, retaining useful code/tests only in the inert, nonshipped
[reference archive](../archive/actions-ids/README.md). Registry/MQTT/disk/key
features retain their existing behavior and safeguards.

Device replacement resilience is recorded separately as [Backlog item 7](../Backlog.md),
with candidate discovery, inferred intent/coverage and explicit confirmation.
It is not part of HA to Git, Git to HA or the current implementation; its
source/write surface and safety architecture remain future decisions. Matching
a display name alone is not proof of stable configuration binding, and no
HA-managed registry identities are rewritten. This records the accepted user
choice; it does not reopen M00 research or authorize that future feature.

Coverage of the scheduled slices (coverage is not implementation approval):

| Slices | Decision rows |
| --- | --- |
| M01-M02 | R03-R05, R07-R14; documented proof boundaries below |
| M03-M05 | R03-R04 |
| M06-M07 | R05-R06 |
| M08-M10 | R02, R06 |
| M11-M12 | R07, R12 |
| M13-M16 | R08-R09 |
| M17-M19 | R10, R12 |
| M20-M21 | R02, R11 |
| M22 | R04-R05, R15-R17 |
| M23-M28 | R09, R12-R18 |
| M29-M30 | R12, R19 |
| M31 | R02, R20 |
| M32-M34 | R01, R06, R09, R18, R21 |
| Verification throughout | R22 |

## External candidates and qualification

The architect recommends the existing Git executable, Python standard library,
and locked Vaadin/Lit stack. No new dependency is proposed or installed.

| Candidate and inspected version | Evidence, fit, and maintenance | Incremental cost and decision |
| --- | --- | --- |
| Git CLI; target version not yet measured | The [Git manual](https://git-scm.com/docs/git), [index loading](https://git-scm.com/docs/git-read-tree), [status](https://git-scm.com/docs/git-status), [diff](https://git-scm.com/docs/git-diff), [ignore rules](https://git-scm.com/docs/gitignore), [restore](https://git-scm.com/docs/git-restore), and [publication](https://git-scm.com/docs/git-push) provide the required native operations. Git is already in the App. | Select native commands. Keep application code to command framing and HA boundaries. The dormant runner is qualified only with disposable host fixtures. Confirm the actual Linux version and applicable fixes before production activation; host version alone is insufficient. |
| GitPython 3.2.1 candidate | [Tutorial](https://gitpython.readthedocs.io/en/stable/tutorial.html) and [installation requirements](https://gitpython.readthedocs.io/en/stable/intro.html) show an active wrapper that still uses Git and adds GitDB. Some cached documentation identifies 3.1.62 instead. Official advisories for [unsafe pull refspecs](https://github.com/gitpython-developers/GitPython/security/advisories/GHSA-f9j4-qggq-h239) and [unguarded protocol/options](https://github.com/gitpython-developers/GitPython/security/advisories/GHSA-w8jc-g24h-crhw) identify fixes in 3.2.0. | Reject as redundant for explicit command sequences, rather than claiming the patched candidate is vulnerable or abandoned. Adds dependency and wrapper-version obligations without removing HA safety work. |
| pygit2 1.20.1 | Its [installation documentation](https://www.pygit2.org/install.html) requires Python 3.11+ and libgit2; wheel availability depends on platform. | Reject for this MVP: another Git implementation boundary and native build/wheel qualification across the App's five architectures. No need to incur those costs while Git is already required. |
| Dulwich 0.25.0 documentation | The [project](https://www.dulwich.io/) and [porcelain tutorial](https://dulwich.readthedocs.io/en/stable/tutorial/porcelain.html) provide an actively maintained independent Git implementation. | Reject as unnecessary replacement of installed Git. Its protocol/merge behavior would need separate qualification. Rejection is about fit and cost; no claim of unresolved material defects was established. |
| yadm 3.5.0 source; conceptual example only | The [source](https://raw.githubusercontent.com/yadm-dev/yadm/master/yadm) uses `repo.git`, explicit repository routing, and a separate worktree; the [overview](https://yadm.io/docs/overview) keeps files at their real locations in one repository. | Borrow the external-repository/live-worktree pattern. Do not install or copy GPL-3.0-or-later source, hooks, templates, automatic actions, or its dotfile policy. It does not supply reviewed HA operations. |
| Etckeeper; current unversioned README, pattern only | The [README](https://etckeeper.branchable.com/README/) documents storing ownership/permissions alongside content in Git, and package-manager/cron commits. The [project issue list](https://etckeeper.branchable.com/todo/) was also inspected. Sparse activity alone does not disqualify this mature pattern. | Borrow the metadata-in-the-same-commit concept; prefer the existing HA Ops adapter. Do not install the GPL-2.0-or-later package or execute metadata shell scripts. Its automatic commits and system-wide defaults do not fit reviewed HA Save. |
| Vaadin 25.2.8 and Lit 3.3.3, existing lockfile | Published [Checkbox](https://vaadin.com/docs/latest/components/checkbox) supports indeterminate state; [Details](https://vaadin.com/docs/latest/components/details) supplies expansion. The [25.2.8 release](https://github.com/vaadin/web-components/releases/tag/v25.2.8) and upstream issues were checked. [Tree Grid](https://vaadin.com/docs/latest/components/tree-grid) is a plausible alternative, but `@vaadin/grid` is not an existing dependency. | Adapt existing Details/Checkbox composition and reactive components first. No Grid or commercial component is needed for the proposed folder control. Later DOM, keyboard, partial-selection, and expansion-continuity checks remain required. |

The dependency review is scoped, not a claim of defect-free software. Git's
[current clone advisory](https://github.com/git/git/security/advisories/GHSA-vp2w-7xxj-jvxr)
lists upstream 2.54.0 as affected and 2.54.1 as fixed, including a nonrecursive
clone/checkout attack. The host's Apple backport status and the App's actual
APK version were not established. The proposed init/fetch setup avoids the
documented clone/checkout trigger; that is not a substitute for runtime security
qualification. No Git upgrade or HA release-note analysis is part of M00.

The filtered Vaadin open-issue query and tagged Checkbox/Details source pages
could not be fetched. A historical indeterminate accessibility report,
[issue 2835](https://github.com/vaadin/web-components/issues/2835), is closed
and concerns version 22; it is not evidence of a current 25.2.8 defect or of
complete accessibility. The existing lockfile stays unchanged. No rejected
library was installed or exhaustively certified for a runtime we will not use.

## Command effects and implementation proof boundaries

- Preview must not stage, refresh the ordinary index as a side effect, publish,
  or change live files. Git documents `GIT_OPTIONAL_LOCKS=0`; untracked raw diffs
  can use Git's no-index comparison without intent-to-add staging.
- Intraline highlights come from Git word diff. The ordinary approved patch
  remains the Apply input; presentation must not silently hide changes or alter
  the compared content. No new diff algorithm is justified for highlighting.
- Loading a remote tree into the index is distinct from updating the worktree.
  Repository-only files must survive in the index and must not become apparent
  live deletions. Empty selection must stop before an unscoped command.
- The selection document and exact approved paths constrain staging/Apply;
  audit staged changes while retaining unrelated repository-only index entries.
  Existing ignore policy is respected but not generated or published. Selected
  ignored additions are visible discrepancies; no implicit force-add. Prove
  root/nested policy evaluation without live checkout; do not assume ordinary
  worktree discovery automatically sees ignore files stored only in Git.
- Remote-ahead Save, additions, deletions, binary files, and conflicts need
  entries in the compact native-command table. Apply is the approved Git patch,
  without merge/rebase or live conflict markers. Reuse documented applicability
  semantics; check uncertain effects only. Compatible-edit, deletion and refusal
  regressions belong to the affected implementation slices rather than a new
  sequence of preparatory projects. Save's remote-ahead handling stays explicit.
- Exact historical Restore replaces selected content/attributes after its own
  Preview, with strict selected-input freshness. Reuse Apply's HA safeguards and
  recovery without inheriting its compatible-edit preservation policy.
- Independent access during Core stop is conditional on actual isolated-lab
  evidence. If existing App access suffices, no separate channel is required.
- Publication must enforce both the reviewed expected remote value and
  fast-forward-only behavior. A plain non-forced push is not by itself proof
  of expected-value equality if the remote was rewound. An explicit Git lease
  supplies an expected-value check but can permit history replacement; M02 must
  record the complete invariant and supporting evidence rather than silently
  change the product rule; implementation carries its concurrency regressions.
- Git can store pre-Apply live bytes in a local recovery snapshot. Qualify
  stash create before custom assembly and prove original index/new-file coverage.
  Numeric ownership and full special permission bits require the matching
  manifest. Restore only the operation's affected paths and required parents;
  ordinary prior Git history alone is not a snapshot of current uncommitted bytes.
- Ordinary Apply does not reset every selected file/parent attribute from Git.
  Show reviewed UID/GID/mode changes and creation attributes; preserve current
  unapproved values across content writes. Check approved attribute preconditions.
  Prove a content-only Apply preserves an independent `0644` to `0640` change.
- Parent metadata, ownership preservation across inode replacement, symlink
  races, partial writes, service failures and uncertainty need focused Linux
  fixtures. Documentation and source inspection are not those execution proofs.

## Verification and decision status

M00 verifies source availability, documented capability, and reuse fit. It does
not verify a future implementation or run the archived feature test suites as
MVP acceptance tests. No live system was used as a test environment. The only
live access was the required read-only compatibility version snapshot; there
were no open compatibility-plan items.

The initial M00 proposal received architect review of its 22 rows and candidate
appendix. Initial research resolved 86 source anchors across 40 revision/file
pairs and checked the six stated archive-file equivalences while preserving
the original Backlog input. Subsequent user-agreed planning amendments above
are documented changes, not a new independent product audit; their remaining
source references and cross-document consistency are checked at delivery.
The initial research's focused release-readiness check passed: 5 tests.
The later seven existing-lock checks are recorded with their scope above.
Future native Apply/recovery behavior, rendered UI flows and Linux fixture
effects remain unverified. No browser sessions or servers were created.

The user accepted the reuse table and authorized work. The first implementation
is a dormant M03-M07 foundation: external bare metadata with explicit worktree
framing, init/fetch with no checkout, managed-path guards, and one-level directory
metadata. Its only callers are disposable tests; production API/UI integration
has not started. M05 production authentication and actual App Git qualification
remain pending; SSH is explicitly unsupported by this foundation. HTTPS command
framing exists but no network/auth acceptance test has run. Local-test transport
is an explicit fixture mode. No slice or full task is closed by this paragraph.

The compact [command/effect table](native-mvp-commands.md) records M01/M02 design
and its future proof boundaries. It is not implementation of Save, Apply,
publication, recovery, or Restore. The foundation uses Python 3.9-compatible
stdlib glue, no dependencies or archived operation framework. Metadata safety
inspection currently walks the owned repository metadata; large-repository cost
and mutation-time race fencing require qualification before public integration.
Preserve this document as the decision record; add a row for a newly discovered
conceptual mechanism before implementing it.
