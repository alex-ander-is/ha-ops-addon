# Agent Instructions

Task backlog: `./Backlog.md`. Use it for HA Ops task discovery. Selecting an
entry requires intention alignment under the global planning rules before
implementation; preserve task text, order and status.

## Prefer existing solutions before custom mechanisms

For task 6.x, treat a custom conceptual mechanism as an explicit design
decision. Before proposing one, inspect Git's documented commands and options,
identify every part of the required behavior Git can handle, and use those parts
even if Git cannot handle the whole feature. Then search for ready-made
libraries and existing implementation examples, including relevant archived
HA Ops code. Assess their fit rather than copying them blindly. A long period
without commits is not by itself a reason to reject a mature library; relevant,
valid bugs left unresolved for a long time are a reason for caution.

Before writing a custom conceptual solution, tell the user what it would do,
which native Git capabilities and existing solutions were considered, why they
do not cover the remaining need, and the main cost or risk. Resolve material
design choices with the user before implementation. This applies to mechanisms
such as diff, merge, history or rollback, not to every line of glue code or
individual class. In particular, do not implement a separate diff engine when
Git's diff provides the required result.

Before using or provisioning local HA Ops test environments, read
`dev/virtualization/README.md`. Reuse the prepared Colima and UTM VMs; do not
create replacement VMs for the native Git MVP.

All docs and interface must be written in US English.
For HA Ops App changes under `ha-ops/` other than tests, every block/bunch of changes must bump `ha-ops/config.yaml` and add a matching new section in `ha-ops/CHANGELOG.md` before the last commit. If the work involves a series of commits, bump at the end. The commit that bumps `ha-ops/config.yaml` must have an annotated plain-version Git tag on that same commit. Repository instructions, release tooling, hooks, and tests alone do not change the shipped App and do not require an App version bump.
For a user-requested App fix or feature, passing verification means the change is ready to commit, not that delivery is complete. Before reporting it as done, create a behavior-focused commit that includes the App change, the new version, and its changelog section, and attach the matching annotated version tag. Do this even when the user did not separately ask for a commit. Never call a fix or feature ready while its App changes are only staged or unstaged, its version is only in the working tree, or its release commit lacks the tag. If verification or local commit/tag creation cannot finish, report the exact blocker and call the work incomplete.
Classify every App release from the actual diff before choosing its version: `major` for incompatible changes (`X++`, including `0.Y.Z` to `1.0.0`), `minor` for new or changed compatible functionality (`Y++`), and `patch` only for compatible fixes, documentation, tests, packaging metadata, or internal maintenance (`Z++`). State the classification and reason before publishing, especially when it differs from recent version history. Do not use the number of previous patch releases as the default classification.
Use `./release --kind major|minor|patch` to calculate the next version, enter the changelog and impact reason, and stage release files. When publication is authorized, confirm its final prompt to create the behavior-focused release commit with `Release-Type` and `Release-Impact` trailers, tag it, and publish. Otherwise, stop at the final prompt, create that commit and annotated tag locally, and verify them with `release-policy.py check` against the previous version tag. The pre-push hook and `./publish-release` must reject a release whose version increment, commit classification, changelog, or tag disagree. A future explicit request to release authorizes the complete local commit/tag and publication sequence unless the user excludes a step; changing this rule or the release tooling alone does not authorize a new release.
Publish only by invoking `./publish-release`; do not call `git push` directly. It must verify the expected `origin`, current branch, matching local tag, and release classification before publishing branch and tag together. Never move an existing tag or force-push without explicit approval. A release request does not authorize deployment or live Home Assistant changes.

After every authorized GitHub push, continue through remote CI verification using
`git-commit-discipline` and its `references/github-ci-delivery.md` procedure.
`./publish-release` returning successfully is publication only. Match pushed
branch/tag commits, wait for every applicable workflow/job/check, and investigate
non-green outcomes before declaring delivery successful. The App release tag may
be an ancestor of main when only tooling/tests/instructions follow it; preserve
`publish-release`'s no-unreleased-App-changes invariant instead of requiring equal
branch/tag SHAs. Record the actual SHA for each CI result and do not invent a
missing tag run when the pushed workflow configuration does not trigger one. Discover expected runs
from the pushed workflow definitions, including `.github/workflows/`; do not
accept an empty run list or one green workflow as complete CI. If `gh` is absent,
use approved GitHub API/browser access. A local pre-push test waiver does not waive
CI monitoring. Respect explicit user-deferred fixes; report actual red/pending/
unverified CI without changing tests or workflows to manufacture green results.
This is an agent follow-through obligation; it does not authorize deployment,
force pushes, tag movement, or publishing a local-only instructions commit.

Before any special approval or non-obvious tool request, explain what the request will do, why it is needed, what files or external state it can touch, and whether the task can continue without it. This applies to elevated commands, plugin installs, GUI/browser openings, network access, destructive actions, and long generated commands. Ordinary file reads and short local tests do not need this preface.
When a bug is found or fixed, always add or update regression tests that fail on the bug and pass with the fix. Do this automatically; the user should not need to ask for tests. For visual UI behavior, run the affected flow with Playwright, inspect the resulting screenshot or DOM evidence, and keep fixing until the rendered UI matches the user-visible contract; do not treat green non-visual unit tests as sufficient for a visual feature.
If tests are red after your changes, fix them yourself without waiting for an explicit user command or approval, then report what failed and what was fixed. If the fix belongs to the current unpushed work, include it in the current change set. If it fixes an older unrelated bug, make a separate commit named `Bugfix: ...`.
Avoid redundant test runs. This repository has a pre-push hook that runs the HA Ops test suite; do not also run that exact suite manually immediately before pushing unless code changed after the last run or you need faster feedback before committing. Prefer pushing branch and tags together when practical so the hook runs once.
When adding a new feature that persists UI or workflow state, define how that state is cleared on refresh, restart, and version update. Add or update tests that prove stale state does not reappear without the user starting that feature again.
Disabled buttons must be visibly disabled on their own, not only slightly different from enabled buttons. Use a pale gray background, muted text, and muted border for every disabled button, and keep this rule for new UI.
For UI work, use Vaadin OSS components and Vaadin-first patterns before custom controls. Do not introduce Vaadin Commercial Features unless the user explicitly approves the dependency and licensing impact.

Before changing or reviewing the HA Ops 0.8 service-branch preview/save/apply
flow, read `ha-ops/docs/service-branch-merge-contract.md`. It documents the
parts of the branch, preview, conflict, `.storage`, and UI behavior that are
intentional versus unsafe shortcuts.

## Cleanup before commit approval

After verification and review, before requesting commit approval or creating an
already-authorized commit, preserve required reports/screenshots in durable task
artifacts and clean the exact inventory of verified task-owned temporary files,
fixtures and local servers. Recheck ownership and contents before removal. Never
use broad deletion/process killing, remove user TODOs, discard unrelated changes,
or clear/close the shared persistent browser profile or user-owned pages. Report
any retained session or uncertain ownership rather than silently deleting it.
Inspect the final staged file list/diff, run `git diff --cached --check` and
`python3 -m pytest ha-ops/tests/test_release_readiness.py` before the commit step.
Keep local fixture paths, scratch outputs and current run IDs out of release
inputs, including documentation examples; prefer `mktemp` with guaranteed cleanup.
Repeat relevant review/checks if cleanup changes tracked content. The unchanged
pre-push hook remains the full-suite gate; do not repeat that suite immediately
before publishing. Restore any targeted stash of user changes exactly after
publication and clean any new task scratch created by delivery checks.

Design functional UI parts as reusable components from the start. Prefer the
installed Vaadin OSS components, and inspect the installed version before
adding a custom control. Wrap app-specific behavior in small components with
clear inputs and events. Use one shared status-badge component for status and
backup-warning badges instead of styling each instance separately. Keep its
appearance and accessibility consistent wherever it is used, including across
light and shadow roots. Ask the user when a choice about component behavior or
scope cannot be resolved from existing product requirements.

## One-scenario process trial

Status: the one-scenario experiment was completed by local product commit
`02111f4`; results and the retain/adjust recommendation are recorded in
`docs/native-mvp-progress.md`. The grant is consumed. Do not apply this trial
again or make it a default without a new user decision.

The following records the process tested after the first native MVP timebox. It does
not change global rules, authorize product scope, renew an elapsed time grant,
or start implementation by itself. Do not extend the experiment automatically.

- Define one observable user outcome and its acceptance-to-proof map. Treat
  adjacent MXX labels as internal checklist items, not separate audit roots.
  Preserve separate delivery boundaries for separately requested top-level tasks.
- Use one audit run and one team for that scenario: architect, risk analyst,
  developer and three independent testers. Keep roles separate and retain their
  context across internal slices and corrections, within runtime limits. Do not
  revive retired agents or reset clocks to preserve a team.
- Maintain one short shared handoff: accepted outcome/non-goals, source and
  snapshot, changed paths, applicable M00 reuse decisions, risks and executed
  proof. Reopen research only for affected new concepts or stale evidence.
  Do not transmit peer testers' unpublished findings before their own reports.
- Use existing audit `report-template` and `validate-report` commands. Populate
  paths and check outcomes from actual tool results; avoid hand-copying cumulative
  paths into correction reports. Do not change the report schema or build a new
  reporting framework for this experiment.
- Run focused affected checks during iteration. Assign one owner to the final
  complete required matrix; repeat when changes or failures invalidate evidence.
  Keep all required browser, platform, restart and recovery checks for the scope.
  Reuse existing portable fixtures instead of adding a parallel test framework.
- Preserve small logical commits, but respect the audit commit gate: review the
  sealed result first and use the supported reviewed commit-series path when
  appropriate. Do not manufacture findings or bypass gates to advance slices.
- Record root wall time by phase, handoff/registration count, report retries,
  repeated checks and their reasons, correction rounds, and completed user
  acceptance. End idle bootstrap turns instead of polling before assignment.
- After this one scenario, report the quality gates and overhead comparison.
  Faster partial work is not a completed scenario. Record retain/adjust/reject
  as a recommendation and wait for the user before making this a default.
