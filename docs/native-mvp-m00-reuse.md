# Native Git MVP: M00 reuse review

Reviewed on November 20, 2026. Status: proposed decisions, awaiting user review.

## Scope and evidence

This is the architecture reuse gate in task 6 of `Backlog.md`. It inventories
the required behavior before implementation. It does not approve product code,
implement M01/M02 command sequences, or authorize publication or live writes.
The user approved this research scope separately from approving its decisions.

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
2. Select folders recursively, initially select nothing, and preview the
   resulting scope and ignore/index changes before confirmation.
3. Let Git describe tracked and untracked changes, stage reviewed whole files,
   commit and publish them while preserving unrelated paths and refs.
4. Apply or explicitly restore only reviewed selected content and matching
   metadata. Changed inputs and unresolved conflicts stop for a new decision.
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
| R02 Serialize operations; refresh, restart and update never replay authority/effects | `B:app/state.py:OperationStore.claim_command`, `B:app/state.py:OperationStore.reconcile_startup_fence`, `B:app/state.py:repair_startup_state`; `A25:app/native_operations.py:NativeOperationStore.lifecycle` | Main claims before dispatch and preserves uncertain effectful outcomes. Archive lifecycle patterns fit, but its capsules, pins, migration schemas and operation framework are excessive. | **Adapt main; borrow pattern.** Keep durable evidence and one exclusive Git operation boundary; expire review/approval. Add native index/publication/recovery observations to the existing lifecycle. Medium state/contract adaptation. |
| R03 Persistent Git directory with actual live worktree; safe setup/fetch | `A25:app/native_git.py:NativeGit.__init__`, `A25:app/native_git.py:NativeGit._argv`; counterexample `B:app/git_ops.py:ensure_repo`; Git external git-dir/work-tree and index-only tree loading | Archive framing fits but assumes existing metadata. Main clones/checks out/resets; archive migration also writes policy and copies old state. Neither bootstrap fits. | **Adapt; write new small bootstrap glue.** Reuse explicit anchors and native init/fetch/read-tree capabilities, preserve repository-only index entries and show setup errors. Exact command proof belongs to M01. No second managed live copy. |
| R04 Safe Git invocation and configured SSH/HTTPS access | `A25:app/native_git.py:NativeGit._environment`, `A25:app/native_git.py:NativeGit._argv`; `B:app/git_auth.py:git_env`, `B:app/git_auth.py:setup_git_ssh_env` | Argument lists, literal paths, environment/hook controls and bounded subprocess techniques fit. Archived local runner disables transports and strips auth environment; it cannot be copied unchanged for fetch/push. | **Adapt.** Extract one runner and explicitly compose validated transport/auth policy. Preserve deploy-key features; safely quote the SSH key-path argument. Bounded runner/auth integration work; no new Git library. |
| R05 Managed roots, symlinks, special files, known secrets and private state | `A25:app/native_inventory.py:Policy.reason`, `A25:app/native_inventory.py:_directory_at`, `A25:app/native_inventory.py:path_bytes`; `B:app/manifest.py:validate_addon_live_path` | Archive no-follow traversal and byte-safe paths fit. Its migration exceptions and entire topology inventory are unnecessary for a directory listing. Resolve-only checks and a bare `--` separator are insufficient. | **Adapt focused policy/traversal.** Reuse known-secret/private-path exclusions; validate new/deleted paths and required parents again at effects. Separate directory metadata listing from selected content capture. Moderate extraction; no arbitrary mixed-content secret scanner. |
| R06 Expandable recursive folder checkboxes and confirmed scope | `A0:ui/sections/folder-scope.js:HaOpsFolderScope`; `A25:ui/ha-ops.js:HaOpsFolderScope`; `A25:app/native_scope.py:NativeScope.folders`; Vaadin Details/Checkbox | Existing component already expands, checks descendants and shows partial selection. Obsolete Calculate/Compact/discovery controls and its policy-confirmation transaction do not fit. | **Adapt A0 component.** Keep Vaadin controls and existing byte-component identities. Add a local draft, initially empty confirmed selection and included/excluded review; persist only confirmation. A selected folder includes future new descendants. Use a read-only directory-metadata endpoint without content reads. Several narrow UI/state slices; no Grid dependency. |
| R07 Reviewed ignore rules and index-only exclusions; current recapture on reinclusion | `A25:app/native_inventory.py:_literal`, `A25:app/native_inventory.py:render_ignore`, `A25:app/native_inventory.py:audit_index_output`; `A25:app/native_scope.py:rules_bytes`; Git ignore/rm-cached | Literal escaping and index validation fit. Archived ignore generation enumerates known files, missing future descendants; its whole-index policy rejects repository-only files that MVP must preserve. | **Adapt focused helpers.** Generate folder rules and reviewed tracked removals; inspect changed/staged paths without rejecting unrelated retained entries. Reinclude through fresh content/metadata capture and separately reviewed Save. Focused scope/index projection, never live deletion. |
| R08 Selected tracked/untracked changes and raw read-only Preview | `A25:app/native_git.py:parse_status`, `A25:app/native_git.py:parse_index`, `A25:app/native_git.py:NativeGit.status`; counterexample `B:app/sync.py:build_save_preview`; Git status/diff/no-index | Parsers and framing fit. Archived status still returns all tracked changes; main preview exports copies and normalizes registry content. Neither is the new scoped Preview as-is. | **Adapt parsers; reuse Git facilities.** Scope raw results, keep NUL-safe identities, include new files without staging and suppress optional index writes. Narrow query/display integration; no custom diff engine, semantic grouping or materialized comparison tree. |
| R09 Whole-file review, stale-input rejection and local UI choices | `B:app/web.py:preview_identity_for_state`, `B:app/web.py:preview_batch_updates`; `B:ui/ha-ops.js:HaOpsPreview`; `A25:app/native_preview.py:NativePreview._apply_fence` | Main atomic complete-batch claims, local drafts, raw display and shared badges fit. Service-branch/normalized fingerprints and guided conflict choices do not. | **Adapt.** Bind revision, confirmed scope, raw diff and selected live identities. Content/lifecycle changes expire approval and require fresh review. Preserve expansion on ordinary local edits and visibly disabled controls. Moderate identity/UI adaptation, no hunk controls. |
| R10 Save reviewed files using one ordinary index, preserving unrelated remote paths | `B:app/git_ops.py:stage_paths`, `B:app/git_ops.py:commit_if_needed`; `A25:app/native_save.py:NativeSave.build`; `A25:app/native_metadata.py:validate`; native index/tree/commit facilities | Small wrappers and staged-result equality techniques fit. Main service-branch/export Save and archived isolated-index candidate framework contradict the MVP. | **Borrow pattern.** Use native staging/commit/merge facilities plus a small reviewed-scope/result check. Remote-ahead behavior, parent and conflicts require M02 proof. Moderate orchestration; do not import either Save engine or invent a merge engine. |
| R11 Expected-value, fast-forward publication and uncertain-outcome reconciliation | `B:app/app_context.py:AppContext.inspect_interrupted_save`; `A25:app/native_publication.py:GitCLITransport.push`, `A25:app/native_publication.py:NativePublication.diagnose`; Git remote inspection/push | Existing diagnostics/no-retry patterns fit. Archive force-with-lease alone does not prove no history replacement; main retry/reset behavior assumes old branches. | **Adapt diagnostics; borrow pattern.** Record route/ref/expected OID/commit before publication, reconcile uncertainty read-only before clearing abandoned staging, and never retry on reconnect. Exact publication invariant requires M02; do not copy a push method as proof. |
| R12 Numeric ownership/full-mode manifest, required parents and matching Git history | `A25:app/native_metadata.py:Record`, `A25:app/native_metadata.py:capture`, `A25:app/native_metadata.py:select`, `A25:app/native_metadata.py:restore`; Etckeeper pattern | Archive already validates numeric IDs, full `0o7777`, content identity and parent closure; restore chowns then chmods and verifies results. Policy/Binding/capability plumbing is tightly coupled. | **Adapt the existing adapter.** Extract codec/capture/select/restore with same-commit binding and fresh reinclusion. Reviewed exclusion removes current-tree content/manifest entries only; reachable earlier commits retain matching content and parent metadata. Historical restore never relies on reflogs. Moderate decoupling; no ACLs, xattrs, format evolution or second metadata source. |
| R13 Selected Apply/deletion; any post-Preview change stops; no live conflict markers | `A25:app/native_preview.py:NativePreview._apply_fence`; counterexamples `A25:app/native_apply.py:NativeApply._run`, `B:app/jobs.py:run_apply_job`; native selected restore/apply | Exact live-input fences fit. Archive Apply deliberately incorporates compatible later edits; main uses service branches, target-wide sync and normalized registry writes. Both violate the new contract. | **Borrow checks, not engines.** Git supplies content/diffs/conflict operations; a focused HA guard enforces selected writes and fresh approval. M02 must establish the exact write sequence and any justified non-Git step before implementation. |
| R14 Recover selected uncommitted bytes, absence and metadata after interruption | `A25:app/native_recovery.py:RecoveryStore.prepare`, `A25:app/native_recovery.py:RecoveryStore.install`, `A25:app/native_recovery.py:RecoveryStore.rollback`; `B:app/sync.py:apply_recovery_inventory`; `B:app/releases.py:create_release_snapshot` | Archive selected before/after payloads, durable intent and readback fit; its capability/draft framework is excessive. Main optional whole-target export snapshot cannot supply exact selected recovery. | **Adapt focused recovery techniques.** Reduce to selected write set and required parent metadata. Preserve failed-Apply recovery until explicit resolution; successful validation returns idle. Several recovery slices with crash tests; Git history cannot substitute for uncommitted bytes. |
| R15 Backup freshness warning and one-use explicit continuation | `B:app/backups.py:classify_backup_inventory`, `B:app/backups.py:latest_system_backup_status`, `B:app/backups.py:read_only_admission`; counterexample `B:app/backups.py:ensure_fresh_system_backup` | Read-only classifiers already handle dates, location, ambiguity and system content. The ensure wrapper may create a system backup automatically, contrary to MVP. | **Reuse unchanged classifiers; adapt continuation.** Bind acknowledgement to current review/selection/policy and expire it on edits/reload/restart. Missing/stale differs from unavailable inventory. Reuse current warning component/test patterns; never invoke automatic backup creation. |
| R16 Capacity for Git, recovery and writes on each affected volume | `A25:app/native_disk.py:NativeDisk.project`, `A25:app/native_disk.py:NativeDisk.guard`; `B:app/disk_usage.py:build_disk_usage_summary` | Archive block/inode observations and effect-time checks fit. Its demand model includes obsolete worktrees/indexes/migration. Disk overview alone is diagnostics, not admission. | **Adapt smallest capacity primitives.** Account for actual MVP temporary/control/recovery/write demand and preserve diagnostic/recovery capacity. Keep per-volume checks; validate estimates in Linux fixtures. Focused forecast adaptation, not a new general resource framework. |
| R17 HA validation and truthful service stop/start/recovery | `B:app/supervisor.py:call_supervisor`, `B:app/supervisor.py:do_core_check`; `A25:app/native_services.py:ServiceStore.prepare`, `A25:app/native_services.py:ServiceStore.reconcile` | Existing endpoint adapters and durable service-intent patterns fit. Command acceptance alone does not prove stopped/running/healthy; main calls need bounded execution and qualified responses. | **Adapt adapters; borrow journal pattern.** Preserve original running disposition, observe state/health and retain incomplete service recovery. Reduce archive framework dependencies. Several bounded service/check slices; no per-App restart optimization. |
| R18 Authenticated recovery/status access if stopping Core removes ingress | `A0:app/direct_access.py:ingress_context`, `A0:app/direct_access.py:create_handler`; `A25:app/direct_auth.py:Authority.authenticate`; `A0:ui/sections/direct-recovery.ts:HaOpsDirect` | Existing enrollment, one-use grants, hashed browser tokens, origin/CSRF and bounded intake fit. A0 has refined nonce/popup/wire handling. The default archived listener is diagnostic; recovery actions remain disabled. | **Adapt focused direct access.** Add only necessary explicit recovery/status wiring and readiness proof; do not expose the ingress handler directly. Auth never restores old Apply approval. Preserve private browser authorization during cleanup. Bounded integration, not a second full UI. |
| R19 Reachable Git history and explicit selected historical restore | `A25:app/native_git.py:NativeGit.resolve_tree`, `A25:app/native_git.py:NativeGit.copy_blob`; counterexample `B:app/releases.py:list_releases`; Git log/show | Git object readers fit. Main release directories are recovery snapshots, not Git history; archive scope provenance is not a replacement history database. | **Borrow object-reading pattern; write small history glue.** List reachable commits, show raw Git diff, read matching manifest and route selection through the same guarded Apply. Narrow history/API/UI work; no reflog durability or separate restore engine. |
| R20 First-native-start cleanup without migration or user/live/auth loss | `A25:app/native_git.py:NativeGit._check_owner`, `A25:app/native_git.py:NativeGit._cleanup`; counterexamples `B:app/jobs.py:run_reset_git_state_job`, `A25:app/native_migration_transition.py:Transition._actions` | Owner/backlink/identity checks are useful. Main reset force-pushes service refs; archive transition migrates/copies/publishes. Neither is allowed startup cleanup. | **Borrow ownership checks; write bounded cleanup glue.** Enumerate proven App-owned artifacts only; preserve user refs, live files, configured remote and private auth. Reconcile uncertain publication first. No prefix-only ownership, old-state migration or startup replay. |
| R21 Retain separate tools while retiring old Git execution/UI clusters | `B:app/registry_cleanup.py`, `B:app/internal_id_migration.py`, `B:app/disk_usage.py`, `B:app/docker_api.py`, `B:app/git_auth.py`; `B:app/web.py:dispatch_command` | Tool behavior fits, but context/state/locks/utilities are shared with old Git paths. Bulk file deletion would remove still-reachable functionality. | **Reuse unchanged tool behavior.** Trace public calls and remove one unreachable legacy cluster at a time after native routing replaces it. Preserve existing admission/recovery guards and native Vaadin components. Dependency cleanup, not redesign of unrelated tools. |
| R22 Isolated local verification without live HA or a new test framework | `B:app/dev_harness.py:FakeSupervisor`; `B:ha-ops/tests/test_client_contract.py:ClientContractTests`; `A25:ha-ops/tests/test_native_metadata.py`, `A25:ha-ops/tests/test_native_apply_ext4.py`, `A25:ha-ops/tests/test_native_network_publication.py`; `C:dev/virtualization/README.md` | Existing local remotes, fake Supervisor, browser flows and prepared Linux labs fit. Archived service-branch/migration acceptance and generalized receipt infrastructure do not. | **Adapt fixtures and selected cases.** Reuse portable path, metadata, crash, uncertainty and scope regressions. Use existing Linux environments for ownership/mount effects and browser checks for actual controls. No archived framework restoration or replacement VMs. |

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
| Git CLI; target version not yet measured | The [Git manual](https://git-scm.com/docs/git), [index loading](https://git-scm.com/docs/git-read-tree), [status](https://git-scm.com/docs/git-status), [diff](https://git-scm.com/docs/git-diff), [ignore rules](https://git-scm.com/docs/gitignore), [restore](https://git-scm.com/docs/git-restore), and [publication](https://git-scm.com/docs/git-push) provide the required native operations. Git is already in the App. | Select native commands. Keep application code to command framing and HA boundaries. Confirm the actual Linux version and applicable fixes before implementing the runner; host version alone is insufficient. |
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

## Boundaries that M01/M02 must prove

- Preview must not stage, refresh the ordinary index as a side effect, publish,
  or change live files. Git documents `GIT_OPTIONAL_LOCKS=0`; untracked raw diffs
  can use Git's no-index comparison without intent-to-add staging.
- Loading a remote tree into the index is distinct from updating the worktree.
  Repository-only files must survive in the index and must not become apparent
  live deletions. Empty selection must stop before an unscoped command.
- Ignore rules do not untrack existing files or constrain Apply. Selected-path
  checks must independently cover the staged result and the live write set.
- Remote-ahead Save, additions, deletions, binary files, and conflicts need
  exact native command sequences. A live three-way Apply can write conflict
  markers; neither the old service-branch merge nor the archived compatible-edit
  merge is an acceptable substitute. The remaining merge-versus-replace choice
  belongs to M02, before Save/Apply code.
- Publication must enforce both the reviewed expected remote value and
  fast-forward-only behavior. A plain non-forced push is not by itself proof
  of expected-value equality if the remote was rewound. An explicit Git lease
  supplies an expected-value check but can permit history replacement; M02 must
  prove the complete invariant rather than silently change the product rule.
- Git cannot restore uncommitted pre-Apply live bytes, numeric ownership, or
  full special permission bits by itself. The selected recovery/metadata
  adapter must cover those gaps without becoming another merge engine.
- Parent metadata, permissions, symlink races, partial disk writes, service
  failures, and outcome uncertainty need focused Linux fixtures. Documentation
  and source inspection are not those execution proofs.

## Verification and decision status

M00 verifies source availability, documented capability, and reuse fit. It does
not verify a future implementation or run the archived feature test suites as
MVP acceptance tests. No live system was used as a test environment. The only
live access was the required read-only compatibility version snapshot; there
were no open compatibility-plan items.

The architect reviewed all 22 rows and the candidate appendix. The foreman
resolved all 86 local source anchors across 40 revision/file pairs, checked
the six stated archive-file equivalences, confirmed all 22 rows and scheduled
slice coverage, and verified that the original `Backlog.md` bytes were preserved.
The repository's focused release-readiness check passed: 5 tests. Product
tests, rendered UI flows and Linux fixture experiments were not run for this
documentation-only task. No task-owned fixtures, browser sessions, or servers
were created.

The research gate remains open until the user accepts the table. M01 and
later slices have not started. Preserve this document as the decision record;
add a row for a newly discovered conceptual mechanism before implementing it.
