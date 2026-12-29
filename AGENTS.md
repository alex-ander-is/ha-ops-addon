# Agent Instructions

Follow the parent workspace and `~/.cli/codex/AGENTS.md`. Global development,
verification, audit and cleanup policies are authoritative; this file records
HA Ops-specific commands and product constraints.

HA Ops task backlog: `./Backlog.md`.

## Dependency and toolchain updates before task intent

Standing user instruction: every new HA Ops feature, ticket, fix or maintenance
task that may result in a commit starts with dependency and toolchain currency
and security checks **before presenting its implementation intent**. This also
applies to tests, release tooling and agent instructions. Do not treat a working
local executable, an existing pin or green historical CI as evidence that its
version is still supported or free of relevant known vulnerabilities.

- Inventory all versioned inputs used by HA Ops: production and development
  runtimes, Node and Python, direct and transitive npm/pip/APK dependencies,
  container base images and digests, bundled executables, test/build tools,
  GitHub Actions and the local virtualization/container toolchain. Distinguish
  installed, declared, locked and CI versions. Check official supported-release
  policies, current stable/LTS releases, relevant advisories and compatibility
  requirements; record source URLs, check time and unavailable evidence in the
  existing task evidence. Prefer an appropriate supported release over the
  numerically highest release; EOL versions need explicit resolution.
- The user authorizes routine compatible updates in the isolated HA Ops project
  environment as task preparation, subject to managed tool approvals. Update
  declarations and resolved locks/digests together, verify affected behavior on
  the target platforms, and deliver this preparation separately before proposing
  the feature intent. Account for all inventoried versions: updated, already
  current/supported, or explicitly deferred. Never silently omit transitive,
  development or CI dependencies merely because the App starts.
- An update that needs code adaptation, dependency replacement, a changed
  support/security contract, substantial platform requalification, downtime,
  destructive migration, or a change to shared host tooling is a blocker for
  dependent feature work. The architect first prepares an upgrade plan covering
  required changes and order, compatibility, verification and rollback, effort,
  and the concrete risks/mitigations of postponing it. Explain why resolving the
  upgrade first is recommended. The user chooses upgrade now or defer; do not
  install first, infer deferral from silence, or bury the decision in the feature
  intent. Record a deferral's exact versions/scope, accepted risks and revisit
  condition before continuing the dependent task.
- Keep project tools isolated and make local and CI version selection explicit.
  Do not upgrade the Mac's shared Homebrew environment or unrelated projects
  automatically. A Node check must cover the selected supported major and real
  Linux where platform behavior matters, rather than only testing that whatever
  `node` happens to be on PATH can execute JavaScript.
- This preparation does not authorize an App version bump, release/tag, live HA
  update, restart, installation or Apply. HA compatibility preflight and its
  separate live-system approval boundaries still apply. Preserve the existing
  provider/format and platform qualification contracts until an approved
  upgrade deliberately changes them.
- Run this gate at task intake, not recursively for each commit or audit stage
  within already accepted work. Reuse its recorded evidence while applicable;
  recheck affected decisions when dependency inputs, support status or relevant
  security evidence changes. No feature intent is ready while a required update
  decision or verification remains unresolved.

### Incremental local upgrades and reproducible CI

Standing user decision: distinguish upgrading a runtime, updating dependency
versions, installing dependencies and building application assets. A Node major
change alone does not require updating every npm package or deleting
`node_modules`. Do not run broad `npm update` merely to switch Node; it can
change dependency resolution and the lockfile independently of that switch.

- Start locally with the existing isolated project environment and installed
  dependencies. Record the baseline, select the approved runtime, update only
  the intended packages with the native package manager, then run the ordinary
  build and behavior-based affected checks. Preserve unrelated packages and
  caches. Review every declaration/lock change and explain required transitive
  changes; incremental updating does not waive the complete currency inventory.
- Diagnose a concrete incompatibility before escalating cleanup. Prefer a
  targeted rebuild/reinstall for an affected native addon or platform binary.
  A full local dependency reinstall or cache reset needs a recorded reason,
  such as a demonstrated inconsistent installation, failed targeted repair or
  an upstream requirement. Do not make it the default or erase evidence first.
- Respect the package manager's actual limits: a Python interpreter change may
  require a new isolated virtual environment because the old one is tied to its
  interpreter. Record that necessity, preserve the old environment for rollback
  and reuse downloads where valid; do not modify system Python or shared tools.
- Preserve CI's independent reproducibility gate: `npm ci` installs the exact
  committed lock and replaces any existing `node_modules`; a valid npm download
  cache may still be reused. Local incremental success and CI reproducibility
  are complementary evidence. Do not add a duplicate clean local install when
  applicable CI already supplies it, or weaken CI to reuse an unverified tree.
- Rebuilding frontend output is separate from reinstalling dependencies and
  rebuilding the App image. Run each only when its inputs or required proof
  demand it. Record platform/runtime paths, selected checks, results, unexpected
  dependency churn and any escalation. Separate download/install time, active
  verification and CI waiting in estimates; extend an estimate only for an
  identified blocker, not an assumed full reinstall.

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

Release commands and Python GitHub consumers load credentials automatically.
A nonempty `GITHUB_TOKEN`, including the GitHub Actions token, takes priority.
Otherwise they read the user-managed `~/.codex/tokens/ha-ops-github-token` as a
raw single-line value from a private regular same-user file (mode `0600`).
Do not source/export the file manually or print, log, commit, or copy its value
into evidence. Missing optional credentials retain public/tokenless behavior;
present unsafe or malformed credentials refuse before publication effects.
Help, offline status/inspect and explicitly public recovery reads do not load
credentials. Format checks do not prove GitHub validity or permission.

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
- For ordinary reviewed task delivery, `./publish-release branch` remains the
  guarded main publication tool and does not request an App release.
- For an authorized complete release, prepare the reviewed structured intent
  with exact implementation/review/scope, classification (major/minor/patch),
  impact and English notes. Run `./release --intent FILE` from clean main.
  The existing complete runner owns implementation/metadata/tag CI, Release,
  Latest and cleanup; success requires its complete receipt.
- `./release metadata-only --kind major|minor|patch` and explicit
  `./publish-release branch|tag|resume` are low-level maintenance interfaces,
  not the normal complete release sequence. They retain the same locks and
  phase guards. Never treat prepared metadata or a tag alone as completion.
- Follow `git-commit-discipline` for monitoring and remediation. The repository
  pre-push hook must be active. Use the repository publisher for release pushes.
  Never move an existing tag or force-push without explicit approval. Release
  permission does not authorize deployment or live Home Assistant changes.

For HA Ops visual UI behavior, run the affected flow with Playwright through
Shared MCP and inspect screenshot or DOM evidence; do not treat green non-visual unit tests as sufficient
for HA Ops rendering under the global verification policy.
## Section Help and explanatory content

For every future new or touched HA Ops section needing more than one short line
of explanation, include section Help in its feature intent and acceptance criteria.
Use an accessible header control with the bundled `mdi:message-question`
icon, a meaningful accessible name, keyboard operation and expanded-state feedback.
Fetch that section's same-App documentation only when Help is explicitly expanded;
never embed long Help content in the initial bundle, page or hidden DOM. Provide
accessible loading feedback, a local error and Retry. Documentation contains no
keys or private data; this does not imply a public documentation site.
Indent expanded content consistently with the section text and use Title Case
headings. Essential one-line status, safety warnings and destructive confirmation
text stay visible without expanding Help. Write every Help reference to a button
name in square brackets, using its current exact visible label (for example
`[Apply Encryption]` or `[Create Key]`). Keep explanations concise and deduplicated;
button descriptions belong in lazy Help rather than repeated section paragraphs.
This rule governs future feature work;
it does not itself implement Help or retrofit existing sections.

## App-wide button appearance

This contract applies throughout HA Ops: dashboard actions, tools, editors,
Tracked Structure, history, recovery, dialogs and future screens, in both light
DOM and shadow DOM. Keep the shared component theme in
`ha-ops/frontend/src/button-theme.js`; do not recreate button palettes or
interaction styles in individual screens.

- Use native `vaadin-button`. Every app-owned ordinary text action explicitly
  uses `theme="secondary"`, including both Preview actions and all Check/Clear
  actions. Do not rely on Vaadin's unthemed appearance. Vaadin-generated dialog
  buttons inherit the same registered component theme; explicitly set dialog
  `cancel-theme="secondary"` and `reject-theme="secondary"`, with
  `confirm-theme="primary"` for the emphasized confirmation.
- Available neutral buttons use the card background (`--ha-card-bg`), primary
  text (`--ha-text`) and a 1px divider-colored border (`--ha-border`), following
  the active Home Assistant light/dark theme. Standard geometry is 34px high,
  6px radius, 0 8px padding and the app font at 16px/24px, weight 500. Width
  follows the label; do not make unrelated labels the same width.
- Hover on every available neutral button mixes 6% text color into its card
  background and strengthens the border. Keyboard focus uses a visible 2px
  primary-colored outline with 2px offset. Use the same rules in every root.
- Disabled buttons of every variant use pale gray `#e5e7eb`, muted text
  `#6b7280`, a muted 1px border `#d1d5db` and opacity 1. They must be recognizable
  without an enabled neighbor. Do not make disabled disclosure/icon controls
  transparent or add local disabled overrides. Preserve system colors in
  forced-colors mode.
- Explicit semantic variants are allowed: `primary` for an intentional emphasized
  action, `warning` for the existing caution/confirmation action, and
  `icon tertiary` for compact disclosure/copy controls. Their disabled and
  keyboard-focus appearance still follows the shared contract. Do not use a
  semantic color merely to distinguish a section or implementation path.
- `small` is an explicit compact layout modifier for dense editor/tree controls
  (32px high, 13px/20px text, 0 6px padding); combine it with the role, for example
  `theme="secondary small"`. Geometry-only icon sizing is allowed. Ordinary
  dashboard actions always use the standard size.
- Verify visual changes on the actual local harness with Shared Playwright MCP,
  including available, disabled, hover and keyboard-focus states and at least
  one nested shadow-root action. Keep action availability and command behavior
  unchanged when only styling is requested.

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
