# Agent Instructions

Follow the parent workspace and `~/.cli/codex/AGENTS.md`. Global development,
verification, audit and cleanup policies are authoritative; this file records
HA Ops-specific commands and product constraints.

HA Ops task backlog: `./Backlog.md`.

## Approved 2.6.4 to 3.0.0 transition

The user approved this transition contract on November 22, 2026. It supersedes
older native-MVP instructions that prohibit all migration or require retaining
obsolete local Git work and recovery through this one-time major transition.
Ordinary operation and recovery rules still apply after the transition.

- Preserve state that the completed 3.0 product actually uses: Git connection
  settings, configured SSH identity and trust, and compatible user-configurable
  safeguards. Keep policy implemented in code rather than migrating it as data.
- Store persistent SSH files in `/data/auth/ssh`. On every container start,
  ensure `/root/.ssh` points to that directory. Leave an already correct link
  alone; create a missing link; handle an existing directory or different link
  explicitly without losing useful authentication data. Never blindly replace
  or recursively delete an unknown SSH target. Keep private directories `0700`
  and private files `0600`; preserve the existing deploy-key identity.
- Preserve manual keys in the existing protected App option. Move the generated
  key pair out of legacy `/data/work` before cleaning that directory. Do not log
  keys or put authentication material in Git. Trust stored only in the old
  container needs a pre-upgrade handoff; first-start code must not claim it can
  recover files from a container that has already been removed.
- Discard obsolete HA Ops-owned local Git repositories, auxiliary worktrees,
  refs, staging, unpublished local work, previews, exports, diff artifacts,
  legacy recovery, local release snapshots and transient operation/UI state.
  Preserve useful authentication/settings before removing old resources. Prove
  that cleanup targets belong to private App storage and never follow a cleanup
  path into live mounts, shared storage or an unknown external location.
- Initialize fresh Git metadata under `/data/native/repository.git` and fetch
  the configured remote branch. Do not adopt old local Git history or staging.
  Index preparation must not check out, reset, clean or write the live worktree.
- Start with no folders or Apps selected. Do not infer or propose selection from
  old state. Require a new user selection and review; never migrate approvals,
  nonces or permission to replay a command.
- Leave live Home Assistant files, ownership, modes and services unchanged until
  an explicitly approved Apply. Do not prune shared Docker resources, system
  backups or certificates as App-private cleanup. Remote branches and published
  history remain unchanged unless separately authorized.
- A Git migration commit is justified only by useful tracked content requiring
  conversion. Analyze actual candidates first; do not invent a migration commit
  for local storage relocation, missing historical metadata or an empty tree
  selection. Any publication retains its separate authorization boundary.
- Determine whether direct-access authorization remains useful from the final
  M27 capability decision. Preserve it if that access remains; remove it only
  when the corresponding feature is retired. Do not silently discard auth while
  that decision remains unresolved.
- Make the transition resumable and one-time. A later 3.0 restart must preserve
  newly created native state and recovery. Do not activate destructive legacy
  cleanup in intermediate 2.6.x development builds. The target version 3.0.0 is
  not authorization to bump, tag, publish, install or change live HA now.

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

## App release sequence

For local release commands, use the user-managed token file
`~/.codex/tokens/ha-ops-github-token`. Before invoking `./release`,
`./release-runner`, `./publish-release`, or the Python release tools, load its
single-line value into `GITHUB_TOKEN` when that variable is unset or empty.
Keep an existing nonempty `GITHUB_TOKEN`, including the GitHub Actions token.
The tools consume the environment variable; they do not load this file themselves.
Load the token without shell tracing and never print, log, commit, or copy its
value into task evidence. Keep the token file outside the repository with mode
`0600`. If it is unavailable, report the missing authenticated access before
starting repeated API polling. This token path is the local HA Ops release
credential convention and supersedes earlier suggested paths.

For this repository, unpublished local commits may be amended, reordered,
removed or replaced when correcting unfinished work. First fetch and verify
that the affected commits are absent from every remote ref and published tag.
Preserve unrelated work and keep the result fast-forward aligned with origin.
Published commits and tags require a new correction commit unless the user
explicitly authorizes rewriting that published history. Never force-push under
the local-only exception.

- Commit App changes with a behavior-focused subject after local verification.
  Release tooling, instructions, hooks, and tests alone need no App version bump.
  A local implementation request ends with the verified implementation commit.
- For an authorized release, use `./publish-release branch` to publish the
  implementation on main at the verified `origin`. Wait for all applicable CI
  checks on that exact SHA and ref.
- Classify the release from the actual change: major for incompatible behavior,
  minor for compatible functionality, and patch for compatible fixes or
  maintenance. Run `./release --kind major|minor|patch` from the green main tip.
  Confirm to create a separate commit with only the config version, changelog
  entry, and the release classification and impact trailers. Preserve previous
  changelog sections. Skip patch numbers reserved by local tags.
- Publish the metadata commit with `./publish-release branch` and wait for CI
  on its exact SHA. Run `./publish-release tag` to publish the annotated plain
  version tag separately. It targets the green, published metadata commit.
  Confirm the remote target and wait for all applicable tag-triggered checks.
- Follow `git-commit-discipline` for monitoring and remediation. The repository
  pre-push hook must be active. Use the repository publisher for release pushes.
  Never move an existing tag or force-push without explicit approval. Release
  permission does not authorize deployment or live Home Assistant changes.

For HA Ops visual UI behavior, run the affected flow with Playwright through
Shared MCP and inspect screenshot or DOM evidence; do not treat green non-visual unit tests as sufficient
for HA Ops rendering under the global verification policy.
Disabled buttons must be visibly disabled on their own, not only slightly different from enabled buttons. Use a pale gray background, muted text, and muted border for every disabled button, and keep this rule for new UI.
For UI work, use Vaadin OSS components and Vaadin-first patterns before custom controls. Do not introduce Vaadin Commercial Features unless the user explicitly approves the dependency and licensing impact.
Use the Material Design Icons (MDI) set used by Home Assistant for App UI icons.
Use `mdi:folder` for directories and `mdi:file-outline` for generic files.
Bundle the named icons with the App so they work in ingress and direct access.

Before changing or reviewing the HA Ops 0.8 service-branch preview/save/apply
flow, read `ha-ops/docs/service-branch-merge-contract.md`. It documents the
parts of the branch, preview, conflict, `.storage`, and UI behavior that are
intentional versus unsafe shortcuts.

## Preparation failures and interface availability

- Block competing actions while a preparation or read-only operation is running.
- After it completes, release the interface on both success and failure. A
  completed read failure is not an uncertain write and must not require manual
  recovery. Keep independent checks and previews available.
- Gate continuation of the failed workflow on successful fresh preparation.
  An explicitly supported bypass, such as Acknowledge, may permit that specific
  continuation with its existing scope and freshness checks. Never infer consent
  from an error, a retry, a reload, or an upgrade.
- For commands that combine preparation with effects, explicitly distinguish the
  pre-effect phase from the first possible external effect, including backup
  creation, file writes, publication and service stop/start requests. Preserve
  recovery fencing when an issued effect has an uncertain outcome.
- Test running, successful, failed and interrupted preparation separately from
  failures after effects begin. Include upgrade recovery for previously persisted
  preparation failures; do not unlock unknown operations based only on error text.

## HA Ops delivery checks

Follow `~/.cli/agents/DELIVERY_CLEANUP_POLICY.md`. The focused project gate is
`python3 -m pytest ha-ops/tests/test_release_readiness.py`, alongside
`git diff --cached --check`. The pre-push hook repeats this focused check;
GitHub Actions runs the complete suite on final release inputs.

For shared HA Ops status and backup-warning badges, use one Vaadin OSS component
with consistent appearance and accessibility across light and shadow roots.

Historical process-trial results remain in `docs/native-mvp-progress.md`.
The adopted defaults now live in the global rules; no local trial is active.

## GitHub Release completion

A release request includes the GitHub Release record, not only the Git tag.
After both exact-tag test jobs pass, the primary workflow publisher creates the
matching section from `ha-ops/CHANGELOG.md` at that tag. It verifies the remote
annotated tag, commit and App version before writing and never creates or moves
a tag. Existing published notes are checked, not silently overwritten.

`./publish-release tag` and `resume` wait for that published record before
reporting success. On failure, inspect the workflow and the exact Release before
retrying; never blindly repeat a publication with an unknown outcome. Verify the
Release URL, body, non-draft status and Latest designation at delivery. Tooling-only
changes require no new App version. Historical backfill uses existing remote
tags only, oldest first; publication dates cannot be backdated. Preserve the
original tag/commit dates explicitly and keep existing history intact.
