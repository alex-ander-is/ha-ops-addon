# Changelog

Released sections are immutable. Put every new change into a new version section.

## 3.9.1

- Handle absent tracked paths and preserve encrypted Apply results
- Keep safe exclusions and qualify missing included folders against Git.
- Retain exact-file and App-folder boundaries with actionable selection errors.
- Recover known unissued Save operations without replaying publication.
- Preserve verified Apply results when encryption authorization expires during response construction.

## 3.9.0

- Explain HA Ops actions and failures with correlated journey logs
- Record action intent, meaningful stages and truthful background and recovery outcomes.
- Keep safe causes, next steps and one native exception hierarchy without credentials or file contents.
- Preserve bounded action history in Log across Preview, refresh and reconnect.
- Cover operational commands, tools, encryption, protected access and user-triggered reads with regression checks.

## 3.8.0

- Keep tracking and encryption choices local until Apply
- Edit Track and Encrypt without per-click server requests or global checkbox flashing.
- Apply the complete reviewed selection in one guarded transaction, or revert all local choices without a request.
- Preserve existing Git content during encryption changes and avoid automatically capturing unrelated plaintext files.
- Keep full-width selection summaries vertical, with Apply and Revert aligned below the tree footer.
- Widen selection review dialogs to 1280px or 90% of the viewport and separate file entries by one line.
- Refresh tracking facts and accepted selections after successful publication and recovery inspection.

## 3.7.0

- Keep tracking and encryption choices local until Apply
- Edit Track and Encrypt without per-click server requests or global checkbox flashing.
- Apply the complete reviewed selection in one guarded transaction, or revert all local choices without a request.
- Preserve existing Git content during encryption changes and avoid automatically capturing unrelated plaintext files.
- Keep full-width selection summaries vertical, with Apply and Revert aligned below the tree footer.
- Widen selection review dialogs to 1280px or 90% of the viewport and separate file entries by one line.
- Refresh tracking facts and accepted selections after successful publication and recovery inspection.

## 3.6.1

- Make tree selections reversible with clear summaries and actions
- Attach selection summaries and contextual status below the tree.
- Align Apply Selected Encryption, Revert Selection Changes and Confirm Selection Changes below the gray section on the right.
- Revert unpublished tracking and encryption choices without changing Git, keys or live Home Assistant files.
- Reconcile uncertain reset outcomes explicitly and preserve newer selections.
- Keep status projection linear and reject contradictory reset responses.

## 3.6.0

- Choose file tracking explicitly with optional encryption
- Select folders in bulk and keep exact file exceptions.
- Require confirmed Track before Encrypt and enforce the subset on the server.
- Remove excluded Git files through reviewed Commit while preserving live HA files and encrypted history.
- Keep ignored and protected files unavailable with clear reasons, including failed-refresh states.
- Add real Git/Age, selection, stale-state and checkbox regression coverage.

## 3.5.2

- Show actual file tracking and precise ignore reasons.
- Display file tracking independently of folder selection; leave new ignored files unchecked.
- Explain whether .gitignore disables tracking, encryption, or both.
- Keep protected-path failures local to each file, classify inspection failures, and clear stale ignore status after refresh.

## 3.5.1

- Fix encryption policy checks and status recovery.
- Disable Encrypt for new files excluded by Git ignore policy and explain the reason immediately; preserve normal tracked-file behavior.
- Recheck source and live ignore rules, retain blocked pending intentions, and support explicit cancellation without publishing plaintext.
- Show clear encryption warnings and bounded operation steps and errors in Log, including truthful publication outcomes.
- Preserve acknowledged Encrypt selections and the Encrypted list when status loading fails, and reconcile through read-only status reload without replaying changes.

## 3.5.0

- Manage file encryption directly from Tracked Structure.
- Review and publish encryption changes with one confirmation: transform existing Git contents and add new files from reviewed Home Assistant snapshots without changing live HA.
- Show a complete Encrypted list, retain exact file tracking, and keep the tree stable during slow responses and failures.
- Keep ordinary Commit and Apply on persisted encryption policy; prevent pending new encrypted files from being stored as plaintext through Changes.
- Align key controls, simplify section text, and provide structured on-demand Help with bracketed button names.

## 3.4.0

- Manage file encryption directly from Tracked Structure.
- Review and publish encryption changes with one confirmation: transform existing Git contents and add new files from reviewed Home Assistant snapshots without changing live HA.
- Show a complete Encrypted list, retain exact file tracking, and keep the tree stable during slow responses and failures.
- Keep ordinary Commit and Apply on persisted encryption policy; prevent pending new encrypted files from being stored as plaintext through Changes.
- Align key controls, simplify section text, and provide structured on-demand Help with bracketed button names.

## 3.3.1

- Show contextual encryption Help and separate configuration cards.
- Open Encryption Keys Help beside its message-question button in an accessible Vaadin Popover with structured on-demand guidance, Retry, keyboard dismissal, and bounded scrolling.
- Separate Encryption Keys and Tracked Structure into equal-level cards while preserving key, editor, and selection behavior.

## 3.3.0

- Validate encryption keys and protect unsaved encrypted Results.
- Validate encryption keys before saving them, with Create and Custom flows, paste or file input, precise errors, and automatic key-store status.
- Show full key identities and one persistent selection for new commits. Keep permissions and pending work when the effective key does not change, and provide accessible Encryption Keys Help.
- Ask before discarding edited decrypted Results when closing or switching files. Cancel and Escape preserve the current text, selection, and native Undo/Redo; confirmed discard clears the affected plaintext.
- Hide Encrypt controls until a usable key is available, retain encrypted-storage icons, and align Encryption Keys content and actions.
- Temporarily hide Git History while its separate UX redesign is pending.
- Keep existing dependency and runtime versions; the separately planned dependency maintenance remains deferred.

## 3.2.1

- Show concise Preview milestones in the UI and App logs.
- Cover both HA to Git and Git to HA with result, elapsed time and a safe error category, without file contents, keys or raw command output.
- Keep only the current Preview in the UI and emit at most four short system records per Preview, independent of file count. Reuse existing system logging without another log file.

## 3.2.0

- Encrypt selected native files in Git with native age 1.4.0.
- Manage persistent native hybrid keys, import historical identities, and download recovery keys for custody outside Home Assistant.
- Choose Encrypt independently of Track. Require a warning before preparing unencrypted storage and change storage mode only with the next explicit selected Commit.
- Review and edit complete decoded source and Result, including eligible integration settings and credentials, while storing ciphertext at unchanged Git paths.
- Apply native plaintext through the guarded workflow and restore encrypted historical versions with their matching policy and keys. Preserve private whole-storage recovery across Core stops and App restarts.
- Require Supervisor 2026.12.0 or later and administrator ingress for keys and decoded views. Lock and session loss invalidate decoded views and pending authority; direct HTTPS remains limited to existing recovery.
- Quarantine subprocess output until complete success and enforce byte and deadline limits. Prevent plaintext admission to Git objects and Git recovery stores.
- Keep a recovery key outside Home Assistant. Losing the matching key prevents recovery, and restoring older credentials may require integration sign-in.

## 3.1.2

- Unify Vaadin button appearance across the App, with theme-aware neutral actions, clear disabled states and consistent keyboard focus.
- Edit new YAML and JSON file Results before Commit or eligible Apply; include selected source changes or manually prepare the exact content using the existing review workflow.
- Distinguish an absent new Result from an explicitly accepted empty file. Clearing a new Result creates nothing, while an empty existing Result preserves the file.
- Preserve draft content and native Undo/Redo during manual file exclusion; ordinary editing never automatically includes an excluded file. Retain encoding, newline, freshness and native operation safeguards.
- Identify new and edited files with bundled Home Assistant MDI icons and a concise New file label.
- Highlight changed bytes more strongly within pale red/green rows and mute changes already included in the Result. Use one thin gray current-block frame in both panels, without blue fragment fills or boxes.
- Preserve literal text and change ranges, with verified light/dark, narrow/wrapped and forced-colors rendering.

## 3.1.1

- Assemble selected file changes in the normal Changes view with vertically stacked CodeMirror 6 source and editable Result panels, exact line transfers, Undo/Redo, preserved drafts and responsive review.
- Inspect and edit unchecked files, explicitly Include or Exclude them, and Commit or Apply only selected Results through the existing confirmation and metadata safeguards.
- Apply eligible partial .storage Results and restore exact historical .storage files through stopped-Core validation and a private whole-storage Snapshot.
- Persist independent recovery Stop/Start attempts across reloads and App restarts; allow recovery after a definitively failed Start while refusing replay after an unknown outcome.
- Retain the Snapshot after Core readiness until the user checks the affected configuration and confirms the shared completion action; allow normal Core storage migrations after Start.
- Improve Changes layout, diff context, inclusion colors and scroll stability.
- Make complete release delivery the default guarded workflow, qualify affected release fixtures in CI, load credentials safely and pace CI polling within the GitHub rate budget.
- Correct publisher checks when hosted checkout replaces a local annotated tag with the event commit.
- Recover a terminal failed publisher through a verified patch successor while preserving the original tag and failure evidence.

## 3.1.0

- Assemble selected file changes in the normal Changes view with vertically stacked CodeMirror 6 source and editable Result panels, exact line transfers, Undo/Redo, preserved drafts and responsive review.
- Inspect and edit unchecked files, explicitly Include or Exclude them, and Commit or Apply only selected Results through the existing confirmation and metadata safeguards.
- Apply eligible partial .storage Results and restore exact historical .storage files through stopped-Core validation and a private whole-storage Snapshot.
- Persist independent recovery Stop/Start attempts across reloads and App restarts; allow recovery after a definitively failed Start while refusing replay after an unknown outcome.
- Retain the Snapshot after Core readiness until the user checks the affected configuration and confirms the shared completion action; allow normal Core storage migrations after Start.
- Improve Changes layout, diff context, inclusion colors and scroll stability.
- Make complete release delivery the default guarded workflow, qualify affected release fixtures in CI, load credentials safely and pace CI polling within the GitHub rate budget.

## 3.0.23

- Keep the deleted registry tree root icon white on black.
- Color only actual device and entity removal markers red.
- Restore missing and pending CI recovery tests for the combined workflow.

## 3.0.22

- Keep the deleted registry tree root icon white on black.
- Color only actual device and entity removal markers red.

## 3.0.21

- Deliver accumulated Change List and release workflow repairs.
- Omit unchanged text and binary files while preserving real content and permission changes.
- Restore Collapse All and Expand All for every Change List folder and file diff.
- Keep oversized files visibly refused without an unverified Modified label.
- Clarify retained-device discovery and color deleted-device icons red.
- Restore annotated tags in CI and drive releases through mandatory reviewed gates, durable recovery and verified completion.

## 3.0.20

- Deliver accumulated Change List and release workflow repairs.
- Omit unchanged text and binary files while preserving real content and permission changes.
- Restore Collapse All and Expand All for every Change List folder and file diff.
- Keep oversized files visibly refused without an unverified Modified label.
- Clarify retained-device discovery and color deleted-device icons red.
- Restore annotated tags in CI and drive releases through mandatory reviewed gates, durable recovery and verified completion.

## 3.0.19

- Show verified changes and restore bulk Change List controls.
- Omit unchanged text and binary files even when filesystem metadata changes; preserve real content and permission changes.
- Make Collapse All and Expand All update every folder and file diff while preserving selections.
- Keep oversized files visibly refused without an unverified Modified label.
- Color deleted-device tree icons red and explain retained-device discovery before Check.

## 3.0.18

- Explain deleted registry records before Check and align its result.
- Align result text with the Check button baseline and wrap it below the button on narrow screens.

## 3.0.17

- Restore deleted-registry checks through normal 3.x startup.
- Run guarded prewrite refusal recovery before startup expires its evidence, while preserving uncertain-operation fences and deletion freshness checks.
- Verify actual server.main, native transition, process restart, and current-data Check in tests and the local browser stand.

## 3.0.16

- Allow a fresh deleted-registry Check after a prewrite backup refusal even when Home Assistant registry files changed.
- Discard the historical preview and acknowledgement state, then rebuild the preview from current registry contents.
- Preserve registry freshness checks before deletion and cover recovery with real file changes and the actual browser harness path.

## 3.0.15

- Release the interface after completed preparation failures while keeping unsafe continuations gated.
- Settle interrupted read-only commands without retaining a false running state or recovery block.
- Recover the known legacy deleted-registry backup refusal only after verifying unchanged registries and absent competing recovery evidence; require a fresh Check.

## 3.0.14

- Show a warning with Retry after backup and Acknowledge & Proceed actions when the backup freshness gate refuses deleted registry cleanup.
- Bind acknowledgement to one preview, backup policy, and one attempt; recheck the registry and backup status before stopping Home Assistant Core.
- Keep the preview usable after a pre-Core backup refusal instead of requiring manual recovery.

## 3.0.13

- Group HACS entity entries under the HACS device when their config entry and identifier match uniquely.
- Label this inferred relationship in the preview and keep ambiguous matches separate.

## 3.0.12

Clarify historical device names in deleted registry preview

- Show the actual device registry ID for each removed device so it can be found in the raw diff.
- Explain names recovered from Git history without presenting commit hashes or source paths as deletion candidates.
- Cover the HACS history case in the isolated test harness and automated checks.

## 3.0.11

- Hide saved deleted registry previews after page reload until a new check runs.
- Keep pending cleanup confirmation and recovery visible across reloads.

## 3.0.10

- Show deleted registry entries as a device tree with clear removal and kept-state markers.
- Show full Bluetooth addresses, grouped entity relationships, and a colored raw diff in the preview.
- Align tree connectors and removal icons with their labels without crossing text.

## 3.0.9

- Separate Change List diff disclosure, file selection, and path copying.
- Show confirmed UID, GID, and mode changes in aligned rows. Omit unchanged values.
- Review existing directory permission changes independently, without changing descendants or unselected parents.
- Show a reason when directory permissions cannot be applied, including Home Assistant storage and App directories.
- Show one colored Git diff with verified inline highlights, an adjacent line-wrap control, readable scrollbars, and a separate note about the final newline.
- Give failed diff requests actionable HTTP feedback and an explicit retry.
- Preserve exact Save and Apply ownership, freshness, and recovery checks for directory permission changes.

## 3.0.8

- Keep oversized files visible but unselectable in Change List.
- Keep Tracked Structure folder selection independent of file and aggregate patch sizes.
- Apply the 8 MiB file limit in HA to Git and Git to HA, with a disabled checkbox and File is too large.
- Discover changes without eager patches and load eligible diffs on demand, so an aggregate patch above 8 MiB does not block the list.
- Keep selected large reviews on HTTP and preserve file admission, freshness, capacity and exact rollback checks.
- Show observed file and recursive folder sizes in B/KB/MB/GB.
- Render Include and Exclude as headings with monospaced paths on separate lines, and scroll long folder confirmation content within the viewport.
- Explain how Refresh Git Source loads repository ignore rules without writing live Home Assistant files.

## 3.0.6

Keep Tracked Structure readable while browsing and refreshing folders

- Let the page scroll with explicitly loaded tree rows, and load wide folders in bounded pages with keyboard-accessible Load more controls.
- Show inherited read-only file tracking separately from ordinary Git index membership, with explicit policy exclusions for protected paths.
- Identify App config folders by exact Supervisor slugs and distinguish running, stopped, unmatched and unavailable inventory states.
- Preserve selection drafts, expanded branches, loaded pages and focus across refreshes, including temporary read failures.

## 3.0.5

Separate tracking reasons from file and folder names

- Place protection reasons immediately before the tracking checkboxes.
- Display the Home Assistant Material Design folder and file icons beside the names.

## 3.0.2

Restore the directional Preview workflow

- Put the header and operation log first and bring back Preview HA to Git and Preview Git to HA.
- Browse tracked folders in a separate paged tree with lazy expansion, short names, and selection preserved on refresh.
- Load each file diff and its metadata from the collapsed Change List on demand.
- Add contextual access-recovery help to the log once an Apply or Restore is accepted.

## 3.0.1

Stabilize Preview and Restore verification on Linux

- Exercise the 8 MiB raw Preview patch limit independently of word display.
- Verify that Restore rejects a file replaced with a distinct inode.

## 3.0.0

Move HA Ops to a native Git workflow.

- Review and save selected live changes to Git, or review and apply selected
  Git changes to Home Assistant.
- Browse Git History and restore selected ordinary Home Assistant files from
  a reachable commit. Restore checks the configuration and reloads YAML through
  Supervisor. Historical `.storage` Restore is planned for 3.1. Use Roll Back
  to recover from an unsuccessful Apply or Restore.
- The first 3.0 start rebuilds local Git metadata from the configured remote
  branch. Choose managed targets again. Legacy local Git state, previews,
  recovery records, and Release Snapshots are cleared from private App storage.
  The transition leaves live Home Assistant files and remote Git history intact.
- **Before upgrading from 2.6.4 over SSH**, [transfer SSH host trust while the
  old App container is still available](../docs/upgrade-to-3.0.md). The
  configured SSH identity and verified trust carry forward in persistent
  App storage.

## 2.6.4

Restore Acknowledge and Retry after backup refusal for Home Assistant heap previews.

- Preserve structured live fingerprints across preview identity creation and validation.
- Keep partial file selections and one-use backup acknowledgement checks intact.

## 2.6.3

Place direct-access setup between Git Access and Managed Targets at full width.

- Show confirmed direct-access success and explain closing the tab and bookmarking the page.

## 2.6.2

Repair stale direct setup authorization without changing its security protocol.
- Fetch a fresh context-bound nonce for each explicit Allow click, preserve popup handling, and prevent duplicate requests.
- Validate and capture the direct address, preserve actionable refusal feedback, and confirm remembered access only after the direct session succeeds.
- Report diagnostics failures separately from authorization and cover idle enrollment and failure recovery with focused browser regressions.

## 2.6.1

Restore fresh App installation with the unchanged reviewed runtime

- Pin the immutable multiarchitecture HA base directly in Dockerfile and remove the deprecated Supervisor build override.
- Install the existing signed, SHA256-locked APK closure from two retained release assets; verify bundle identity, exact membership and every package before offline APK installation.
- Preserve runtime versions, trusted package signatures and pip hashes; fail closed if an exact release asset is unavailable or changed.

## 2.6.0

Recover divergent Git state through Reset Git State
- Preserve the previous local user-branch tip in a durable local recovery reference before aligning the clean checkout with origin.
- Build service candidates in an isolated checkout and publish only HA Ops service branches with explicit expected-tip leases; never push the remote user branch or change live Home Assistant files.
- Offer Reset recovery for the exact legacy failed-Reset fence and bound interrupted checkpoints, with explicit retries after reload, restart, or update.
- Keep unknown operations, Apply/Save recovery, dirty checkout files, and concurrent branch changes fenced; clear old previews and decisions after recovery.

## 2.5.4

Validate explicit Review identities before resuming cache cleanup

- Require exact eligible saved candidate and scope before Review cleanup retry, and a current model-bound content challenge before opening content.
- Expire held views before validation without synchronous cleanup; preserve finite asynchronous cleanup debt and recheck grants and candidate descriptors at the reclamation boundary.
- Cover invalid references, prefix EIO retry limits, metadata and lease races, pointer substitution, and valid recovery.

## 2.5.3

Stop persistent migration cleanup retries after three failed passes

- Retain cleanup diagnostics and owned evidence after the initial failure and two retries; passive content activity cannot restart exhausted cleanup.
- Keep healthy content leases expiring normally and allow deliberate review or content-open recovery after repair.
- Cover partial payload EIO, real lock contention, cleanup guard exits, explicit retries, and shutdown lifecycle.

## 2.5.2

Avoid redundant migration cleanup reads and terminal retries

- Keep active spool verification strict on explicit review and content open while cleanup checks ownership and location without rereading active payload bytes.
- Retain corrupt cache diagnostics without automatic polling; retry transient lock and I/O failures and allow explicit review to retry after repair.
- Check the actual private payload filename in retirement regression coverage.

## 2.5.1

Bound migration content leases and preserve safe explicit deferral

- Expire abandoned migration content views with exact authenticated lifecycle handling and owned cleanup before allocation admission.
- Keep refusal and dismissal reachable when only obsolete cached content is invalid, while approval and inspection remain strict.

## 2.5.0

Add private browser access and reliable dormant migration review

- Add remembered private browser access with independent authentication, explicit authorization, and Vaadin UI improvements.
- Add dormant native storage, Git, metadata, scope, review, recovery, and migration infrastructure with isolated Linux/runtime verification; production migration activation remains deferred.
- Keep large migration content copies bounded by stdout progress, reclaim exact owned pending failures, and preserve retained views across independent authenticated contexts.
- Show complete UTF-8 boundary characters with labeled text byte ranges while retaining exact raw byte, hex, base64, and SHA content evidence.

## 2.4.1

Unify status and backup warning badges

- Use one reusable Vaadin status badge for header status, version, and backup warnings, preserving title-row geometry, HA theme colors, and the distinct version tint.
- Verify shared rendering across shadow roots, severity and theme changes, desktop/mobile layouts, and backup continuation recovery.

## 2.4.0

Check backup freshness before building Git to HA previews

- Check the backup inventory before repository checkout or diff construction and show missing or stale backup warnings immediately.
- Add separate one-use Continue Preview Without a Fresh Backup and Retry Preview actions; reviewing a diff grants no Apply authority.
- Recheck backup freshness for acknowledged Apply without creating backups, retaining current recovery and reviewed-decision safeguards.

## 2.3.3

Keep missing or stale backup warnings visible after reload

- Show the configured backup freshness warning with a native WARNING badge after reload or in a new tab, while keeping continuation restricted to the submitted review.
- Record typed backup refusals as unsuccessful commands with warning severity and preserve recovery fences for unmatched outcomes.
- Retain reviewed diffs and one-use Acknowledge and Retry behavior.

## 2.3.2

Restore Git Access deploy-key guidance and public key

- Show the selected authentication mode and SSH URL guidance in Git Access.
- Display the generated public key with GitHub Deploy Keys write-access instructions and a Regenerate Deploy Key action.
- Keep the public-key view current after generation, reload, key removal, and manual-key selection.

## 2.3.1

Keep unchanged-target statuses out of file previews

- Exclude unchanged-target status lines from expanded Apply and Save file diffs.
- Preserve literal status text inside diff hunks and the complete raw preview.
- Reset parser context at status boundaries and cover target ordering, deleted files, and both preview directions.

## 2.3.0

Keep preview selections local until Apply or Save

- Update checkbox, Select All/None, and HA/Git choices instantly on the current page, with no reload or tab memory.
- Validate and replace the full Apply/Save decision batch atomically at command claim.
- Remove obsolete per-click selection and resolution commands.
- Update preview and backup continuation regressions for local drafts.

## 2.2.3

- Preserve expanded Apply and Save diffs, wrapping, scroll positions, and review state through file selection and HA/Git choices.
- Block repeated decisions until authoritative settlement and restore eligible control focus after native disabled blur.
- Keep Vaadin checkbox hosts and native inputs synchronized with authoritative state so checking and unchecking both work.

## 2.2.2

- Keep Acknowledge & Proceed before Retry Git to HA while Retry replaces the disabled Apply action.

## 2.2.1

- Present the missing or stale backup notice as an ERROR badge.
- Style Retry as primary and Acknowledge & Proceed as secondary.

## 2.2.0

- Allow a reviewed Git-to-HA Apply without a fresh system backup.
- Offer Acknowledge & Proceed or Retry when the verified backup gate blocks Apply; bind acknowledgement to the exact preview decision and consume it once.
- Validate backup inventories and successful backup creation responses before Apply or Retry, while preserving other preview, snapshot, and recovery safeguards.
- Keep Apply follow-up actions available through WebSocket replay and completion updates.

## 2.1.1

- Let the Log card grow to the height of the controls before its own scrollbar appears.

## 2.1.0

- Keep Managed Targets guidance visible and collapse its table by default.
- Explain how selecting Apps affects Save HA to Git and Apply Git to HA.
- Reset the table disclosure on reload without sharing its state between tabs.

## 2.0.2

- Ignore recursively empty Git checkout directories while still refusing untracked files.
- Clear the recovery fence after a handled Preview failure, and refresh the client from API when WebSocket updates are missed.
- On upgrade, clear an old Preview recovery fence only when its command record proves a completed error.
- Update the Actions IDs browser fixture to use root automations.yaml.

## 2.0.1

- Explain which Home Assistant registry references are scanned, show a Zigbee2MQTT topic example, and state when changes reach live HA.

## 2.0.0

- Use root automations.yaml, scripts.yaml, and scenes.yaml throughout Save, Apply, and Check actions IDs.
- Reject unsupported legacy manifest fields and source layouts during Save and Apply validation, and clear the retired UI preference from state.
- Remove obsolete controls and documentation while preserving semantic preview fingerprints.

## 1.0.3

- Preserve unpublished local commits when cancelling a failed Save push.
- Hide preview diffs as soon as a job is accepted and reject older HTTP state snapshots.
- Require the exact server diff before Actions IDs migration and verify its full browser workflow.

## 1.0.2

- Preserve newer local commits when retrying or cancelling a failed Save push.
- Verify Save, Apply, conflict controls, Internal IDs, recovery and HTTP fallback in desktop and phone browsers.
- Mark the Vaadin migration complete in the UI documentation.

## 1.0.1

- Preserve unpublished local repository commits before Preview, Apply, or Reset can reset Git state.
- Ignore late preview and conflict diff responses after their reviewed state changes.

## 1.0.0

- Move HA Ops controls to a static Lit/Vaadin client backed by a versioned JSON API.
- Validate and serialize every accepted command on the server, reject stale preview decisions, and keep all tabs blocked while work runs.
- Keep exact Check actions IDs diffs tied to the active preview and fence uncertain Save or Apply outcomes for reviewed recovery after restart.
- Preserve the existing temporary Apply rollback on caught errors without creating a second durable copy.

## 0.11.0

- Explain Home Assistant entity and device registry preview changes as added, removed, or changed records, highlighting identifier changes and removals for review while keeping the raw diff available.
- Pair devices by unambiguous hardware identifiers when their internal registry ID changes, and fall back to the raw diff for changes that cannot be explained safely.
- Add the HA Ops repository URL to App metadata.

## 0.10.36

- Remove the pending deleted-devices decision UI as soon as Confirm succeeds, even when its WebSocket state update is delayed.

## 0.10.35

- Group deleted ZHA diagnostic entities with their device when one complete, unique IEEE address proves the association.

## 0.10.34

- Group deleted-registry entities under a uniquely proven Zigbee IEEE device, explain stale Zigbee2MQTT App/Supervisor entries without mislabelling other Apps, and retain that explanation through pending cleanup replay.

## 0.10.33

- Tighten deleted-registry cleanup cards by moving identifiers into the card header, hiding empty active-entity counts, using `Entities to remove` copy, and wrapping long entity IDs on mobile.

## 0.10.32

- Show deleted-registry cleanup as readable device/probable groups, label Hass.io App tombstones such as Zigbee2MQTT by name, and replace the legacy approval button copy with `Remove Deleted Entries`.

## 0.10.31

- Group deleted entities without `device_id` under the matching deleted device when there is one safe entity-id prefix match, and require Playwright screenshot/DOM verification for visual UI work.

## 0.10.30

- Replace pending deleted-device cleanup raw diffs with a semantic Vaadin Details tree, lazy-load the advanced raw diff only when expanded, and fail closed on malformed registry arrays.

## 0.10.29

- Show the pending deleted-device cleanup rollback diff in the reactive UI and keep maintenance actions fenced until the pending decision is confirmed or reverted.

## 0.10.28

- Show pending deleted-device cleanup as a decision state in the reactive UI, keeping Confirm and Revert available instead of showing a stale done state.

## 0.10.27

- Make the deleted-device preview use one shared table grid so headers and data rows keep identical column widths.

## 0.10.26

- Render each deleted-device preview entry in one grid context so its two visual lines always share column widths.

## 0.10.25

- Normalize deleted-device preview column padding so every grid column has the same internal text inset.

## 0.10.24

- Give deleted-device cleanup preview entity IDs enough grid width, keep the first column inset, and cover column alignment in browser smoke tests.
- Save browser smoke screenshots for key HA Ops UI states.

## 0.10.23

- Style the stale-client acknowledgement action as a visible secondary button.

## 0.10.22

- Align deleted-device cleanup preview cells to their shared grid columns without left-padding drift.

## 0.10.21

- Warn already-open HA Ops clients when the backend App version changes, with reload and acknowledgement options.

## 0.10.20

- Keep each deleted-device cleanup preview entry visually grouped while giving ID and identifier values more room.

## 0.10.19

- Reorder deleted-device cleanup preview columns so long manufacturer/model values no longer spill across narrow leading columns.

## 0.10.18

- Align both deleted-device cleanup preview lines on a shared grid so columns keep the same positions.

## 0.10.17

- Split deleted-device cleanup preview rows into two readable lines while keeping Manufacturer / Model as one combined field.

## 0.10.16

- Show deleted-device and retained-MQTT cleanup previews reactively after checks finish, keep retained-topic deletion tied to the exact reviewed preview, and block cleanup actions while deleted-device cleanup is awaiting confirmation.

## 0.10.15

- Keep the Save HA to Git commit subject label, input, and action button on one row with the input filling the available space.

## 0.10.14

- Keep expanded reactive diffs within the Change List card and scroll long unwrapped lines inside each diff block.
- Add per-file and global line-wrapping controls for reactive diff rows without triggering extra diff loads.
- Restore the Save HA to Git commit subject field beside the save action while keeping Apply to HA payloads unchanged.

## 0.10.13

- Replace reactive Change List radio buttons with adjacent `Use HA Version` and `Use Git Version` action buttons.
- Render preview files as independent Vaadin Details rows so multiple diffs can stay open while Expand All and Collapse All continue to work.
- Keep per-file diff loading lazy and prevent checkbox or version-button activation from accidentally toggling the row.

## 0.10.11

- Restore the reactive Change List as a single card before Git Access, including the loading state while Preview or Save Preview is still running.
- Add server-authoritative include checkboxes and Git/HA version choices to each reactive preview file row.
- Highlight changed substrings inside added and deleted diff lines while keeping file diff bodies lazy-loaded until expansion.
- Keep preview controls usable on mobile and cover the normal Save HA-default/Git-override path in browser smoke tests.

## 0.10.10

- Move the HA Ops status badge into the page header next to the version badge and remove the floating connection badge from the production UI.
- Keep idle WebSocket connections open without one-second reconnect churn by avoiding socket timeouts on buffered WebSocket reads.
- Show degraded transport state through the header status badge only when it matters, while keeping normal operation results such as `done` visible after successful actions.

## 0.10.9

- Stabilize the reactive preview UI so WebSocket reconnects do not flicker the connection state, diff rows stay in the page flow, expanded diffs remain open across refreshes, and diff lines are highlighted.
- Keep Change List selection and HA/Git resolution decisions server-authoritative, reject stale preview decisions after preview replacement, and keep same-preview decisions from invalidating current diff cursors.
- Isolate HA Ops reactive UI theme variables so opening the App does not change the surrounding Home Assistant theme.

## 0.10.8

- Restore the reactive preview completion controls so users can run Git to HA through Apply and HA to Git through Save after reviewing preview files.
- Update the browser smoke coverage to exercise those full user flows through the HTTP fallback path without `crypto.randomUUID()`.

## 0.10.7

- Fall back from `crypto.randomUUID()` when Home Assistant ingress does not expose it, keeping reactive command dispatch working in the App UI.
- Cover the fallback in the local browser smoke scenario.

## 0.10.6

- Replace WebSocket HTML fragments with a Lit 3 reactive state/revision client and pinned Vaadin 25 OSS controls, including mobile layout and visibly disabled controls.
- Persist idempotent command records before scheduling work, return existing results for duplicate command IDs, and fail unresolved accepted/running commands closed after restart.
- Load preview diff detail lazily per file and reject stale generation references without exposing raw diffs in replay or debug snapshots.
- Rewrite the local browser scenarios around HA Ops host-level test IDs, accessible names, reconnect/replay, HTTP fallback, and Lit preview components.

## 0.10.5

- Restore the HA Ops log panel as a fixed-height scroll area matched to the left control column, with a 500px fallback on stacked mobile layouts.
- Keep preview Expand, Collapse, Expand All, Collapse All, and Wrap controls working after WebSocket fragment updates replace the preview markup.

## 0.10.4

- Move the HA Ops version from the page footer to the right side of the main title row, using the same muted text style as the page subtitle.

## 0.10.3

- Add a safe local HA Ops web harness with disposable Home Assistant/App/Git fixtures, fake Supervisor responses, deterministic preview gates, and browser smoke coverage for WebSocket updates, reconnect replay, debug redaction, lazy diff retrieval, disabled controls, and fetch fallback.
- Accept ingress-prefixed POST fallback routes for Preview Git to HA and Preview HA to Git, so non-WebSocket preview submissions reach the same background job path as direct routes.
- Treat a non-callable WebSocket object as unavailable and fall back to fetch instead of failing the async form submission.

## 0.10.2

- Send Preview HA to Git and Preview Git to HA through the WebSocket command registry so live logs and preview fragments update without falling back to the old refresh-oriented fetch path.
- Remove refresh wording from the main HA-to-Git and Git-to-HA start messages now that those flows stream updates into the open page.

## 0.10.1

- Keep the WebSocket endpoint under Home Assistant's single-segment ingress URL when the page URL has no trailing slash, so live logs and preview updates stream without a manual refresh.

## 0.10.0

- Add the WebSocket command/event transport MVP for HA Ops, keeping the server-rendered UI and no-JS POST fallback while updating open pages through streamed state, log, result, and server-rendered fragment frames.
- Store large preview diffs as lazy artifacts behind cursors so state, replay, debug snapshots, and page bootstrap stay lightweight and redacted.
- Add OperationStore readiness and generation guards so Save, Apply, replay, and lazy diff retrieval fail closed across startup repair, reconnect, stale previews, and HA ingress WebSocket paths.

## 0.9.11

- Default selected Git-to-HA conflict files to the visibly checked Git version, so Confirm Apply to HA is the single approval while Keep Unchanged remains available as an explicit live-version override.

## 0.9.10

- Clarify that the post-apply HA-to-Git preview only checks changes and does not modify Git yet.

## 0.9.9

- Clear uncommitted HA live-export leftovers before switching back to the configured Git branch, so a later preview or Save does not fail with a blocked checkout.

## 0.9.8

- Remind users in the confirmation result and below Check deleted devices and entities to save the live registry to Git before the next Git-to-HA apply can restore old deleted entries.

## 0.9.7

- Hide the redundant build-cache warning while another HA Ops operation already disables the cleanup control.
- Format automatic Home Assistant config Save commit timestamps with non-breaking spaces around the date/time separator.

## 0.9.6

- Wrap long Log lines so disk-usage and other diagnostic output remains readable in the HA Ops interface.
- Omit unavailable system-journal diagnostics that HA Ops cannot inspect from its App container.

## 0.9.5

- Detect a missing Docker API socket after the App has been granted Docker access, and explain that restarting HA Ops applies the runtime grant.

## 0.9.4

- Explain unavailable Docker build-cache access, including the administrator action required when HA Ops Protection mode is enabled.
- Disable unavailable build-cache cleanup and require a delayed second confirmation when it is available.

## 0.9.3

- Run the HA Ops pre-push test suite in parallel across available CPU cores.

## 0.9.2

- Add version-negotiated Docker build-cache usage estimates and one-shot all-cache pruning.
- Preserve ambiguous or corrupt prune state until explicit acknowledgement.

## 0.9.1

- Highlight the default Git choice immediately when selecting a Git-to-HA Apply preview row, including Lovelace dashboard storage files.
- Report early Save state-read failures cleanly and clear deleted-device cleanup confirmation state after a successful revert restore even if Core restart fails.

## 0.9.0

- Extend deleted registry cleanup to cover both device and entity tombstones, preserving new tombstones during Confirm or Revert.
- Store cleanup rollback state as a durable manifest and block mutating HA Ops actions while a failed restore requires manual recovery; read-only Disk Usage remains available.
- Show the affected entry type and entity ID throughout the cleanup preview, confirmation, and recovery UI.

## 0.8.56

- Use Home Assistant's current Apps terminology in displayed names, documentation, translations, and runtime messages.

## 0.8.55

- Reload frontend themes after Git-to-HA Apply or release rollback when only files in `themes/` changed, without restarting Core or running the general YAML reload.
- Offer `.editorconfig`, `.vscode/settings.json`, and `.prettierignore` as optional Git-only candidates in the first HA-to-Git preview; they are never synced to live Home Assistant.

## 0.8.54

- Avoid duplicate running log context lines for checks such as deleted_devices, Internal IDs, retained devices, and Reset Git State.

## 0.8.53

- Prefix running preparation log messages with the HA Ops action context so Preview, Save, and Apply logs show whether they belong to HA to Git or Git to HA.

## 0.8.52

- Render the deleted device cleanup preview as flexible rows instead of a fixed table and combine manufacturer and model details into one stacked column for better scanning.

## 0.8.51

- Hide empty columns in the deleted device cleanup preview table and size ID, identifier, source, name, manufacturer, and model columns more efficiently for review.

## 0.8.50

- Show recovered names, manufacturers, models, identifiers, and source commits for deleted device cleanup candidates by reading local Home Assistant config Git history; keep the enrichment read-only and fall back to the live-only preview when history is unavailable.
- Keep deleted device cleanup deletion checks based only on the live device registry fingerprint so Git history changes cannot block or alter cleanup.

## 0.8.49

- Reload Lovelace resources instead of stopping and starting Core when Git-to-HA Apply only changes `lovelace_resources`; dashboard/config storage still uses the normal storage lifecycle.
- Keep the committed custom HA-to-Git Save commit subject visible in the disabled Save Preview field after Confirm Save to Git completes.

## 0.8.48

- Keep repository-only files such as tests out of Git-to-HA Apply conflict previews so only managed target files appear in Apply decisions.

## 0.8.47

- Keep repository-only files such as tests out of HA-to-Git Save previews and Save commits so HA Ops only offers Home Assistant managed config paths.

## 0.8.46

- Tie HA-to-Git Save push retries to the specific pending Save commit so stale retry state cannot push unrelated local commits.
- Block unrelated HA Ops workflow actions while a HA-to-Git Save push retry is pending so Retry can only push the already-created Save commit.
- Keep automatic display-state cleanup from discarding pending HA-to-Git Save push retries; only explicit Save cancel discards the unpushed pending Save commit.
- Keep Save push retries pending when the exact pending commit push is rejected instead of rebasing and pushing a new commit.
- Report a warning instead of clearing the Change List when a successful Save push retry cannot rebuild the preview because the checkout is dirty.
- Disable stale retained-device deletion and deleted-device confirm/revert controls while a Save push retry is pending.
- Disable Save conflict controls while a Save push retry is pending, matching the server-side retry-only guard.
- Reset the local checkout to the pushed pending Save commit after a successful retry so later Saves cannot push unrelated local commits.

## 0.8.45

- Disable the HA-to-Git Save commit subject field while retrying a failed push of an already-created Save commit.
- Render pending HA-to-Git Save push retries as retry-only by disabling ignored file and HA/Git decisions while leaving Confirm Save enabled.
- Preserve pending HA-to-Git Save push retries across startup display-state refresh while a local unpushed Save commit still exists.

## 0.8.44

- Recompute unchanged default HA-to-Git Save commit subjects when the Save job starts so delayed confirmations use the current timestamp.

## 0.8.43

- Let HA-to-Git Save confirmations edit the Git commit subject before saving.

## 0.8.42

- Render HA-to-Git Save conflict preview diffs from Git stage blobs for all conflicted files so Lovelace storage previews never show Git conflict markers.

## 0.8.41

- Keep HA Ops pages refreshing while a background job is still running so long Save and Apply operations do not leave stale disabled preview controls on screen.

## 0.8.40

- Create both normalized Save preview diff roots before comparing HA-only additions so HA-to-Git preview does not fail on directory-only `diff` inputs.

## 0.8.33

- Refresh the Git-to-HA Apply Change List after a successful partial Apply so applied files disappear, unselected files remain visible, and the refreshed preview commit tracks the repo branch.

## 0.8.32

- Add inline help under the highlighted post-apply HA-to-Git review button so users understand it is still the normal preview action.

## 0.8.31

- Rework Disk Usage into a single read-only Storage tree with inferred System, App data, Home Assistant, and Free space categories.
- Deduplicate repeated filesystem rows by backing filesystem totals and keep Home Assistant config child details in the report.
- Keep filesystem, Docker, Supervisor, journal, and path traversal diagnostics bounded with explicit partial or unavailable messages.

## 0.8.30

- Add a read-only Disk Usage action that prints mapped HA Ops storage sizes, Supervisor host disk fields, and Docker `/system/df` diagnostics to the Log.
- Declare `docker_api: true` for read-only Docker `/system/df` diagnostics; this Home Assistant App capability is broad.

## 0.8.29

- Complete required Home Assistant entity registry metadata before Git-to-HA Apply writes reduced registry data.
- Roll back Home Assistant config files and managed storage projections when Apply or config check fails.
- Keep HA Ops service branches aligned with live normalized storage after successful Apply.

## 0.8.28

- Keep Git-to-HA Apply writes on raw previews so registry diff normalization cannot remove Home Assistant metadata.
- Reject invalid or incomplete protected registry storage before stopping Home Assistant Core.
- Try to start Home Assistant Core if Apply fails after a storage sync stop.

## 0.8.27

- Remove the duplicate textual preview summary above the interactive Change List.

## 0.8.26

- Show stale HA Ops internal Git branch push failures as warnings with Reset Git State guidance.

## 0.8.25

- Keep the Log scrolled to the newest line by default while preserving manual scrollback.

## 0.8.24

- Refresh the Save Preview Change List after a successful Save so committed files disappear immediately.

## 0.8.23

- Add a Reset Git State recovery action that rebuilds HA Ops service branches from current main and live Home Assistant export.

## 0.8.22

- Align expanded preview Collapse Diff controls left while keeping the preview choice toggle on the right.
- Scroll to the next preview file after collapsing an expanded diff.
- Keep unicode escape hover spans intact when inline diff highlighting cuts through an escape code.
- Treat stale Save previews that rebuild to no changes as a successful no-op instead of asking for review.
- Keep unselected HA-to-Git Save files visible in later previews after a partial Save.

## 0.8.21

- Explain disabled preview Confirm actions when no Change List files are selected.
- Update README preview selection, storage approval, and Git deletion behavior.

## 0.8.20

- Keep expanded preview files open after changing per-file preview choices.
- Add explicit per-file preview selection so Save and Apply only process checked Change List rows.
- Keep cleanly merged conflict-preview files under the same Change List selection rules.

## 0.8.19

- Add a lower Collapse Diff button to expanded per-file preview diffs.
- Show rendered characters when hovering over Unicode escape codes in diffs.

## 0.8.18

- Keep the Managed Targets checkbox header from overlapping the Target column.
- Repair stale running UI state when no HA Ops job is active.

## 0.8.17

- Show per-file preview choices as visible toggles, moving them below the diff when a file is expanded, and keep Confirm as the only Save or Apply trigger.

## 0.8.16

- Move per-file preview choice actions below expanded diffs and keep the wrap control in the file header.

## 0.8.13

- Group Save and Apply preview diffs by file with collapsed per-file rows, change labels, global expand/collapse controls, and footer Confirm/Cancel actions.

## 0.8.12

- Hide stale Save and Apply previews while deleted_devices cleanup is waiting for confirm or revert.

## 0.8.11

- Remove the obsolete Apply storage approval endpoint and keep early Save errors from escaping the job error handler.

## 0.8.10

- Preserve Save merge commits when retrying a failed push after the Git branch moved.

## 0.8.9

- Apply clean Git-only deletions shown in conflict previews to live Home Assistant and count them against Apply deletion limits.

## 0.8.8

- Preserve same-content divergent service-branch merges as real merge commits.

## 0.8.7

- Default unresolved non-conflict Apply preview paths to Git when another path is explicitly kept from HA.

## 0.8.6

- Document the HA Ops 0.8 service-branch merge contract for future code reviews.
- Show and fingerprint cleanly merged files in conflict previews.

## 0.8.5

- Require explicit HA/Git choices for every conflict preview file before Save or Apply can be confirmed.

## 0.8.4

- Refresh local HA Ops service branches from origin before rebuilding live previews.
- Update README and job details for service-branch previews.

## 0.8.3

- Reject stale HA to Git conflict previews when live Home Assistant content changes after preview.
- Resolve modify/delete merge conflicts when the selected side deleted the file.

## 0.8.2

- Reject stale Git to HA conflict previews when live Home Assistant changes after preview.
- Apply confirmed protected .storage merge conflicts instead of reporting success after skipping them.

## 0.8.1

- Bootstrap HA Ops service branches for existing repositories that only have the configured Git branch.
- Keep freshly exported live HA state when building Git to HA merge previews, allow conflict previews to be confirmed, and clean up no-op merges.

## 0.8.0

- Rework HA to Git and Git to HA previews around HA Ops service branches so both directions use Git-style three-way merges.
- Require a fresh Preview before Save or Apply confirmation, and warn with an updated preview when Git or live HA changed in between.

## 0.7.29

- Move HA to Git and Git to HA approvals into the preview step with all-file and per-file HA/Git choices.

## 0.7.28

- Show Git to HA registry safety warnings as a separate Apply Preview warning panel instead of injecting them into the diff.

## 0.7.27

- Show Git to HA registry safety warnings directly in the preview diff and warn when live registry devices or entities would be removed.

## 0.7.26

- Warn when Git to HA would downgrade newer live Home Assistant entity registry metadata.

## 0.7.25

- Reject HA Ops pushes that forget to include a version bump, changelog entry, and matching release tag.

## 0.7.23

- Highlight post-apply HA registry follow-up with a persistent warning and orange HA to Git preview button.

## 0.7.22

- Keep the Managed Targets checkbox column fixed to checkbox width.

## 0.7.20

- Request Home Assistant Core API access so Git to HA can reload YAML after applying changes.

## 0.7.19

- Rename the Actions IDs migration button to make the Git write explicit.

## 0.7.18

- Use live Zigbee2MQTT data as read-only context for Actions IDs migrations when runtime files are ignored by Git.

## 0.7.17

- Use selected Zigbee2MQTT App source data when previewing and applying Actions IDs migrations.

## 0.7.16

- Clear all stale preview panels when starting any preview or maintenance check.

## 0.7.15

- Treat Home Assistant device registry sw_version as redundant runtime data in previews, saves, and applies.

## 0.7.14

- Keep the retained devices delete checkbox column fixed to checkbox width.

## 0.7.13

- Read retained devices MQTT credentials from the Supervisor MQTT service instead of a Mosquitto container file.
- Declare the HA Ops MQTT service dependency so retained devices checks can authenticate to the broker.

## 0.7.12

- Add spacing below the Log header.
- Use direct Mosquitto clients for retained devices checks instead of Docker.

## 0.7.11

- Render Log entries by appending details first and the latest message last.

## 0.7.10

- Split maintenance checks into separate UI sections with explicit flow descriptions.

## 0.7.9

- Avoid duplicate log lines when a running action message is also the latest detail.
- Skip Internal IDs migrations for Zigbee2MQTT registry devices missing from current Zigbee2MQTT files.

## 0.7.8

- Report dirty checkout paths before Git sync actions instead of showing a raw pull rebase error.
- Accept both repository-root and apply-path Internal IDs migration changes when auto-committing pending migrations.

## 0.7.7

- Keep Internal IDs preview log entries in chronological order.
- Commit pending Internal IDs migration changes before later Git actions so HA Ops does not block itself on a dirty checkout.

## 0.7.6

- Remove the duplicate unresolved device blocks summary below the Internal IDs migration table.

## 0.7.5

- Align Internal IDs migration expand controls with their file rows.
- Show unresolved Internal IDs migration YAML blocks inside the expanded file row.
- Show unresolved-only rows as not selectable and make disabled buttons visibly gray.

## 0.7.4

- Remove the extra divider drawn by action-area checkboxes between grouped controls.
- Simplify Internal IDs migration totals and table columns to show only per-file candidates and unresolved counts.
- Combine Internal IDs migration file selection and diff preview into one expandable list.

## 0.7.3

- Clear stale Internal IDs migration previews after refresh, restart, and App updates.
- Rename the Internal IDs check action to Check actions IDs and group primary controls by HA to Git, Git to HA, and Maintenance sections.

## 0.7.2

- Keep Internal IDs migration file paths clipped with ellipsis so they do not overlap metric columns.

## 0.7.1

- Improve Internal IDs migration UI table sizing and split check actions into separate rows.
- Avoid duplicate Internal IDs preview progress text while checks are running.

## 0.7.0

- Add an internal id migration flow for HA Ops automations, scripts, and scenes with preview and checkbox approval.

## 0.6.23

- Add a retained devices cleanup flow for stale Zigbee2MQTT MQTT discovery topics with checkbox approval.

## 0.6.22

- Treat Home Assistant entity registry supported_features as redundant runtime data in normalized registry diffs and applies.

## 0.6.21

- Clear stale transient status after an HA Ops App version update so old errors are not shown as fresh failures.

## 0.6.20

- Store and recheck a canonical RFC 8785 live automation/script/scene fingerprint between Preview Git to HA and Apply Git to HA.

## 0.6.18

- Move Include redundant data under the HA to Git actions.
- Clear stale Save previews and Save conflict resolutions when Include redundant data changes.
- Keep Git to HA approval fingerprints stable across diff header timestamp changes.

## 0.6.17

- Preserve live Home Assistant registry hidden fields during Git to HA preview and approved apply.
- Hide normalized registry-only noise from Git to HA previews and storage approval checks.
- Show completed actions as done instead of success.
- Add an Include redundant data toggle for raw 1:1 HA to Git registry saves and previews.

## 0.6.16

- Clear stale preview diffs before starting Preview HA to Git, Preview Git to HA, and Check deleted_devices.
- Add a Git pre-push hook that blocks pushes while the test suite is failing.
- Keep Save commits from changing registry fields and ordering that are hidden from normalized diffs.

## 0.6.15

- Hide the redundant Save Preview diff while Save conflicts are pending.
- Keep Save commits from rewriting unchanged registry entries while normalizing changed registry entries.

## 0.6.14

- Save normalized Home Assistant registry files to Git when real registry changes are committed.

## 0.6.13

- Use the same normalized Home Assistant registry diff in Save conflict details as in Save Preview.

## 0.6.12

- Keep normalized Home Assistant registry Save Preview diffs readable instead of rendering each registry as one long line.

## 0.6.11

- Hide Home Assistant registry noise from Save Preview diff output even when the same registry file has real changes.

## 0.6.10

- Ignore additional Home Assistant registry noise-only changes in Save Preview and Save commits while preserving real registry state changes.
- Explain Release Snapshots before the empty snapshot state.

## 0.6.9

- Ignore Home Assistant registry order-only changes in Save Preview and Save commits.

## 0.6.8

- Keep action results visible after async Save or Apply actions instead of racing them with display-state cleanup.
- Report Save outcomes explicitly as pushed changes or no live changes.

## 0.6.7

- Keep Save and Apply preview diffs complete instead of truncating long output.
- Document the planned device registry connection-order diff stabilization.

## 0.6.6

- Show a colored deleted_devices diff while cleanup is pending so Confirm and Revert have visible consequences.

## 0.6.5

- Show pending deleted_devices cleanup as a decision state instead of a generic error.
- Move action messages from the overview card into the Log panel and remove unclear preview deletion metadata from the overview.

## 0.6.4

- Hide empty Apply Preview and Save Preview sections until their previews exist.
- Allow confirming deleted_devices cleanup after harmless device registry changes when deleted_devices remains empty.
- Merge deleted_devices during Revert so unrelated registry changes and newly added deleted_devices entries are preserved.
- Log startup state and deleted_devices cleanup actions for troubleshooting.

## 0.6.3

- Clear stale deleted_devices preview results on manual refresh unless a cleanup is pending confirmation.

## 0.6.2

- Clear transient success status on manual page refresh and simplify deleted_devices preview columns.

## 0.6.1

- Show deleted_devices candidates as an entity-aware table and keep cleanup actions next to the preview.
- Clear transient conflict UI on manual page refresh while preserving conflicts during internal action reloads.

## 0.6.0

- Add a two-step deleted_devices cleanup flow with preview and approved deletion from the live Home Assistant device registry.

## 0.5.7

- Keep the HA Ops two-column layout active on medium-wide screens and prevent diff content from escaping page padding.

## 0.5.6

- Let the HA Ops page use the full browser width and keep Last Run Details scrollable beside the controls.

## 0.5.5

- Show full conflict details without truncating long diffs.

## 0.5.4

- Keep real Home Assistant areas such as `Unknown` separate from service buckets.
- Document stable entity-reference conversion for automation, script, and scene YAML.

## 0.5.3

- Merge managed App selection into the targets table.
- Hide the protected-storage implementation detail from the main targets table.

## 0.4.38

- Clear stale `Home Assistant config check failed: {'result': 'ok', 'data': {}}` errors left by earlier versions.

## 0.4.37

- Accept the current Supervisor config-check success response so Apply can continue to Core start.
- Avoid stopping Home Assistant Core for no-op managed `core.config_entries` projections.

## 0.4.36

- Suppress stale backup-gate errors on the main page once a fresh Home Assistant backup is visible.
- Reset empty persisted error states on startup instead of showing an unexplained error badge.

## 0.4.35

- Split action buttons into HA-to-Git and Git-to-HA rows, with Save and Apply as primary actions.
- Accept recent Home Assistant automatic backups stored in a local or configured location when enforcing the fresh backup gate.

## 0.4.34

- Display Last Run and preview generation timestamps in the Home Assistant local timezone.
- Render Save Preview diffs with the same colored line and inline-change highlighting as conflict diffs.

## 0.4.33

- Clear transient Last Run Details, Apply Preview, and Save Preview content when the UI is refreshed or left.
- Preserve apply safety state such as preview fingerprints and storage approvals while clearing only displayed text.

## 0.4.32

- Show full Git-to-HA previews for allowlisted .storage files, including protected registries.
- Require explicit approval before applying any Git-to-HA .storage change.
- Add one-click approval for Save HA to Git conflicts where live Home Assistant should overwrite Git.

## 0.4.31

- Restore the Home Assistant live config path to /homeassistant when addon_config is also mounted at /config.

## 0.4.30

- Use the Home Assistant App config mount at /config as the default live config path.

## 0.4.29

- Skip managed core.config_entries projections when the live raw .storage file is missing.
- Show interrupted startup actions as interrupted instead of error.

## 0.4.28

- Show Git-to-HA preview target progress in the UI while preview is running.
- Mark stale running actions as interrupted after HA Ops restarts.

## 0.4.27

- Build Git-to-HA previews from managed config baselines instead of copying and diffing the full live trees.

## 0.4.26

- Add startup exception logging and per-target apply preview progress logs.

## 0.4.25

- Render Save Preview as a single field and avoid duplicate "No Save changes" blocks.

## 0.4.24

- Add spacing between stacked preview fields in the ingress UI.

## 0.4.23

- Align App presentation assets with Home Assistant expectations: keep a 128x128 app icon and use a landscape logo.
- Document that update indicators come from Supervisor version state, not from App image assets.

## 0.4.22

- Restore the App icon for Home Assistant Apps lists.

## 0.4.21

- Make managed App checkboxes save immediately and remove the separate Save App Selection button.

## 0.4.20

- Replace the always-rendered Save Candidates block with an explicit Preview HA to Git action.
- Preview HA to Git builds the Save result in a temporary tree and shows changes without commit or push.

## 0.4.19

- Add a persistent Save Candidates section that shows live config files eligible for Save HA to Git.

## 0.4.18

- Removed the App icon while keeping the logo.

## 0.4.17

- Show Save export candidate files before the unknown-base conflict gate and keep them visible after resolving Save conflicts.

## 0.4.16

- Show the Git file change list prepared by Save HA to Git before commit and push.

## 0.4.15

- Export `core.config_entries` as a redacted managed projection instead of raw `.storage`.
- Apply managed config entry projections by merging only allowlisted safe fields into existing entries.

## 0.4.14

- Add HA Ops App icon and logo assets.

## 0.4.13

- Store unresolved Git conflicts as a `conflicts` state instead of a generic error state.

## 0.4.12

- Show `CONFLICTS` instead of `ERROR` when unresolved Git conflicts require user choice.

## 0.4.11

- Highlight changed fragments inside modified conflict diff lines.

## 0.4.10

- Add an optional line wrapping toggle for conflict diff blocks.

## 0.4.9

- Add colored conflict diff highlighting.
- Keep long conflict lines inside horizontally scrollable diff blocks.

## 0.4.8

- Explain Git conflict choices in the UI.
- Show conflict details before choosing between HA and Git versions.

## 0.4.7

- Add safety coverage for AppContext, Git auth, conflict handling, and HTTP handler wiring.
- Move Git auth, conflict resolution, app context, and web handler logic out of the server entrypoint.
- Keep `server.py` as a composition layer while preserving existing routes and UI behavior.

## 0.4.6

- Split server internals into UI, state, supervisor, backups, manifest, Git, sync, jobs, and target modules.
- Avoid stopping Home Assistant Core twice when Apply fails after Core was already stopped for `.storage` sync.
- Recursively remove excluded runtime files from App save destinations before exporting live config.
- Reject App manifest live paths outside expected App config roots.
- Filter release snapshots to managed config paths to avoid storing runtime databases and logs.
- Add regression coverage for rollback, delete semantics, protected storage, conflict blocking, and clean checkout imports.

## 0.4.5

- Apply selected Apps as an overlay by default so partial Git sources do not delete live-only App files.
- Keep destructive App deletes available only through explicit `delete: true`.

## 0.4.4

- Run Home Assistant config check after syncing and before starting Core when `.storage` apply stopped Core.

## 0.4.3

- Reject empty, absolute, current-directory, and parent-escaping `repo_path` values before touching the local checkout.

## 0.4.2

- Clean untracked and ignored files from the local checkout before reading Git sources or saving live config.
- Prevent stale files left in `/data/ha-config` from affecting Preview, Apply, or Save.

## 0.4.1

- Make Managed Apps checkboxes control App targets even when `ha-ops.json` exists.
- Preserve manifest options for selected Apps while excluding unchecked Apps.
- Save selected Apps from live config even when Git currently contains only a `.gitkeep` scaffold.

## 0.4.0

- Replace the export-branch flow with `Save HA to Git`, `Preview Git to HA`, and `Apply Git to HA`.
- Make empty or partial Git repositories safe: Apply is an overlay/no-op and does not delete live-only config.
- Add installed App discovery with managed App checkboxes.
- Add file-level Git conflict resolution for save conflicts.
- Keep commit metadata out of the main status UI because live Home Assistant can change outside Git.

## 0.3.20

- Require a fresh system backup before Apply and create a full system backup when needed.
- Require the backup to be stored in a configured backup location by default.
- Require Apply to match the last Preview Apply commit and diff fingerprint.
- Block Apply when previewed deletions exceed the configured limit.
- Skip protected `.storage` files unless a target explicitly sets `allow_protected_storage`.
- Prune local release snapshots by count and age.

## 0.3.19

- Add an Apply Preview action that shows a diff before applying Git config.
- Show latest Home Assistant backup status in the UI.
- Rename the action button to `Pull & Apply`.
- Use checksum-based sync so same-size config edits are not skipped.
- Skip optional App targets whose source folder only contains `.gitkeep`.
- Validate manifest paths, rollback release names, and make deploy key regeneration atomic.

## 0.3.18

- Exclude temporary files and `node_modules` symlinks from exported Zigbee2MQTT external converters.

## 0.3.17

- Export and apply config-only Zigbee2MQTT files from Home Assistant config storage.

## 0.3.16

- Force-stage allowlisted Home Assistant `.storage` config files during Export and Push even when repository `.gitignore` ignores `.storage`.

## 0.3.15

- Show `Running...` in Last Run Details while an operation is running and no details are available yet.

## 0.3.14

- Export only Home Assistant config paths instead of downloaded custom components, frontend assets, binaries, secrets, and runtime files.
- Leave non-config Home Assistant paths unmanaged during Apply.

## 0.3.13

- Read the current remote `origin/export` SHA before Push and use an explicit force-with-lease.

## 0.3.12

- Export selected safe Home Assistant `.storage` configuration files.
- Apply selected `.storage` files in overlay mode so auth/session/token files are not deleted.

## 0.3.11

- Show the running HA Ops version in the ingress UI footer.

## 0.3.10

- Recreate the local `export` branch from `origin/main` on every Export.
- Push `origin/export` with `--force-with-lease` so export stays a fresh review branch.

## 0.3.9

- Remove previously exported excluded files from the `export` branch before copying live config.
- Report how many excluded items were cleaned from each export destination.

## 0.3.8

- Push local `export` commits even when the working tree has no uncommitted changes.
- Report whether `origin/export` is missing or already up to date.

## 0.3.7

- Disable Apply, Export, and Push buttons while an action is running.
- Skip `git push` when there are no local export changes to commit.

## 0.3.6

- Reduce exported Home Assistant noise by excluding runtime storage, cache, compiled files, frontend bundles, media cache, and Zigbee2MQTT runtime state.
- Keep Push action output concise in the activity log.

## 0.3.5

- Add explicit Export and Push actions for bootstrapping a Git-backed config from live Home Assistant state on the `export` branch.
- Exclude runtime storage, cache, database, log, backup, deps, frontend bundle, media cache, and tts files from export by default.

## 0.3.4

- Use Home Assistant theme variables in the ingress UI.
- Use `restart_after_apply` as the default restart behavior for manifest targets without `restart_after_sync`.
- Add English and Russian option translations.
