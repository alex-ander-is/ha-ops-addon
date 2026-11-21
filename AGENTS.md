# Agent Instructions

Follow the parent workspace and `~/.cli/codex/AGENTS.md`. Global development,
verification, audit and cleanup policies are authoritative; this file records
HA Ops-specific commands and product constraints.

HA Ops task backlog: `./Backlog.md`.

## Native Git reuse boundary

For native Git MVP work, use Git's own diff, merge, history and patch facilities
where they satisfy the accepted contract; do not add a parallel diff engine.
Qualify relevant archived HA Ops adapters against the approved reuse table in
`docs/native-mvp-m00-reuse.md`. Apply global existing-solution research to the
remaining custom mechanisms; do not rediscover accepted product decisions.

Before using or provisioning local HA Ops test environments, read
`dev/virtualization/README.md`. Reuse the prepared Colima and UTM VMs; do not
create replacement VMs for the native Git MVP.

All docs and interface must be written in US English.
For HA Ops App changes under `ha-ops/` other than tests, every block/bunch of changes must bump `ha-ops/config.yaml` and add a matching new section in `ha-ops/CHANGELOG.md` before the last commit. If the work involves a series of commits, bump at the end. The commit that bumps `ha-ops/config.yaml` must have an annotated plain-version Git tag on that same commit. Repository instructions, release tooling, hooks, and tests alone do not change the shipped App and do not require an App version bump.
For a user-requested App fix or feature, passing verification means the change is ready to commit, not that delivery is complete. Before reporting it as done, create a behavior-focused commit that includes the App change, the new version, and its changelog section, and attach the matching annotated version tag. Do this even when the user did not separately ask for a commit. Never call a fix or feature ready while its App changes are only staged or unstaged, its version is only in the working tree, or its release commit lacks the tag. If verification or local commit/tag creation cannot finish, report the exact blocker and call the work incomplete.
Classify every App release from the actual diff before choosing its version: `major` for incompatible changes (`X++`, including `0.Y.Z` to `1.0.0`), `minor` for new or changed compatible functionality (`Y++`), and `patch` only for compatible fixes, documentation, tests, packaging metadata, or internal maintenance (`Z++`). State the classification and reason before publishing, especially when it differs from recent version history. Do not use the number of previous patch releases as the default classification.
Use `./release --kind major|minor|patch` to calculate the next version, enter the changelog and impact reason, and stage release files. When publication is authorized, confirm its final prompt to create the behavior-focused release commit with `Release-Type` and `Release-Impact` trailers, tag it, and publish. Otherwise, stop at the final prompt, create that commit and annotated tag locally, and verify them with `release-policy.py check` against the previous version tag. The pre-push hook and `./publish-release` must reject a release whose version increment, commit classification, changelog, or tag disagree. A future explicit request to release authorizes the complete local commit/tag and publication sequence unless the user excludes a step; changing this rule or the release tooling alone does not authorize a new release.
Publish only by invoking `./publish-release`; do not call `git push` directly. It must verify the expected `origin`, current branch, matching local tag, and release classification before publishing branch and tag together. Never move an existing tag or force-push without explicit approval. A release request does not authorize deployment or live Home Assistant changes.

For HA Ops publication, apply `git-commit-discipline` remote-CI verification.
The App release tag may be an ancestor of main when only tooling/tests/instructions
follow it: preserve `publish-release`'s no-unreleased-App-changes invariant rather
than require equal branch/tag SHAs. Discover expected checks from the pushed
workflow definitions and record their actual SHAs; the publisher's successful
return alone does not qualify CI.

For HA Ops visual UI behavior, run the affected flow with Playwright through
Shared MCP and inspect screenshot or DOM evidence; do not treat green non-visual unit tests as sufficient
for HA Ops rendering under the global verification policy.
Disabled buttons must be visibly disabled on their own, not only slightly different from enabled buttons. Use a pale gray background, muted text, and muted border for every disabled button, and keep this rule for new UI.
For UI work, use Vaadin OSS components and Vaadin-first patterns before custom controls. Do not introduce Vaadin Commercial Features unless the user explicitly approves the dependency and licensing impact.

Before changing or reviewing the HA Ops 0.8 service-branch preview/save/apply
flow, read `ha-ops/docs/service-branch-merge-contract.md`. It documents the
parts of the branch, preview, conflict, `.storage`, and UI behavior that are
intentional versus unsafe shortcuts.

## HA Ops delivery checks

Follow `~/.cli/agents/DELIVERY_CLEANUP_POLICY.md`. The focused project gate is
`python3 -m pytest ha-ops/tests/test_release_readiness.py`, alongside
`git diff --cached --check`. The unchanged pre-push hook remains the complete
HA Ops suite gate under the global test-reuse policy.

For shared HA Ops status and backup-warning badges, use one Vaadin OSS component
with consistent appearance and accessibility across light and shadow roots.

Historical process-trial results remain in `docs/native-mvp-progress.md`.
The adopted defaults now live in the global rules; no local trial is active.
