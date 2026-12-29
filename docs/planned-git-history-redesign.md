# Git History and Historical Restore Redesign

Status: TODO; separate next-version candidate, version number TBD. This is Backlog
task 20, separate from encryption UX task 19 and toolchain task 18. Current work
only hides the unsafe History UI. Re-enable History only after this redesign is
implemented, independently reviewed and user-accepted. Unrelated encryption,
toolchain or release work must not restore it. Provide no URL or feature flag
that exposes the legacy UI. Containment completion does not mark task 20 done.

## Reported Reproduction and Current Boundary

The user selected commit `5da9102a1c47ca506a7971bd570419e0f7d95ba5`.
The result appeared below the visible viewport and required manual scrolling.
A short raw diff referenced `homeassistant/.storage/lovelace_resources` and
`homeassistant/.storage_managed/core.config_entries.json`; a huge flat chooser of
all files made the intended Restore unclear. These SHA/path strings are reported
observations, not assertions about current admitted production path mappings.

At that point the UI offered Restore Preview. Cancel and Back to Current Files
did **not** exist; they are future navigation proposals to evaluate, not completed
features. The containment patch removes the actual History mount/callback and
renders any prepopulated History-mode component as nothing. Backend APIs and
existing pending Restore/Apply/Save recovery remain unchanged and reachable
through ordinary Changes and direct recovery. Hiding initiation is not an
API authorization boundary or a deployment to the live App.

## Fresh Results and File Navigation

Bring the user's own fresh requested result into view after it is ready, with
accessible focus/announcement behavior. Bind scrolling/focus to current request,
source, selection and component lifetime. A stale response, polling update or an
unrelated operation must not steal focus or scroll. Preserve the user's current
position when they did not request a new result.

Use the native hierarchical file tree and ordinary file-preview features of
HA-to-Git Changes, rather than a flat all-file list or raw diff as the primary
workflow. Preserve appropriate disclosure, selected-file intention, editing and
Result/Proposed inspection, Include/Exclude/Undo/Redo, Reload, wrapping, copy,
metadata, existence, large-file handling, validation, freshness and late-response
fences under the normal qualified preview contract. Determine what is applicable
to each History intent explicitly; do not silently make every historical file
writable or expose protected/database content. Review actual normal-App rendering
at desktop and narrow widths, light/dark and keyboard/accessible interactions.

## Two Distinct Intentions

**Commit Changes** means the selected commit's first parent → selected commit.
It explains what that commit changed; it is not the patch about to be written to
current Home Assistant. Define root-commit display separately rather than inventing
a parent. Clearly label source/target identities and read-only inspection.

**Restore Preview** means current Home Assistant → selected historical target.
It creates an actual immutable user intention with exact current-live, historical
source/target, selected managed paths, byte/existence and required metadata
identities. It uses full normal Preview features, explicit review/confirmation,
validation, freshness and recovery. Warn about the **actual current uncommitted
managed data** that would be replaced. Do not claim a Git worktree status alone
proves HA is unchanged, and do not overwrite newer live edits without an explicit
fresh reviewed decision. A changed target/live observation invalidates stale
approval. Preview/read failure has no write authority; uncertain effects never
replay automatically.

Provide a dedicated **Restore Commit** action so the operator does not have to
hunt for every file individually. It still constructs the immutable explicit
managed-scope intention and its full Preview/confirmation; clicking it must not
write immediately. Explain included/excluded paths and incompatible lifecycle
groups. Preserve bytes, existence and required attributes according to the
reviewed policy, configuration/readiness checks and recovery if HA/Core breaks.
Retain independently accessible operation-owned recovery even after reload,
auth loss or unavailable Core. This is not a whole-machine checkout/reset,
whole-host restore or an automatic promise to restore every Git path.

Mixed `.storage`, YAML and App Restore grouping, ordering and atomicity are OPEN
architecture decisions. Do not assume one atomic operation, add a new coordinator
or bypass existing incompatible-group/exclusion gates by documenting this action.
Evaluate proposed Cancel and Back to Current Files navigation while preserving
an already issued operation's recovery authority and uncertainty fences.

## Missing Keys: Open Design Questions

Keep these explicitly OPEN for this separate redesign:

- Where and when the operator chooses/imports a missing key in History.
- How missing keys are presented or aggregated without up to ten successive
  modal prompts; placement, aggregation, queue and dialog interaction are undecided.
- How to avoid the current broad-decryption problem and unnecessary decryption
  across history while preserving exact per-intent reads and key/session fences.

The accepted boundary is on-demand access and **no prompts during listing**.
Do not choose a modal placement, aggregate store, background broad-decrypt scan
or new key coordinator by implication. Key necessity/use counters are deferred,
not a substitute for this design or evidence that old keys can safely be deleted.

## Section Help and Acceptance Gates

Follow AGENTS.md for future new/touched sections requiring more than one short
line of explanation: accessible bundled `mdi:comment-question-outline` in the
header, same-App section documentation fetched only on explicit expansion,
loading/local error/Retry, proper indentation and Title Case. No initial-bundle,
page or hidden-DOM long Help content and no keys/private data in documentation.
Keep essential warnings and destructive confirmation safety text visible.

Before re-enabling, agree the OPEN decisions and implement/review them against
normal backend/security/recovery contracts. Verify both clearly distinct intents,
current uncommitted-data warning, guarded Restore Commit, exact managed scope,
large/native hierarchical previews, stale-response/focus behavior, validation
failure and interrupted/reloaded recovery. Use disposable real Git and synthetic
HA fixtures; actual rendered desktop/narrow normal-App proof is separate from
method tests, and physical-device results must be labeled honestly. No version,
release, live installation or new lifecycle coordinator is authorized by this plan.
