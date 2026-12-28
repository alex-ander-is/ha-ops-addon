# Next planned version: encrypted files with decrypted review

Status: TODO; planning record of the agreed user experience, not implementation,
dependency approval, release authorization, or permission to change live HA.
Recorded: December 28, 2026.
Target: the next agreed version. The version number remains open; 3.2.0 is a
proposed feature-release target, not a reserved or approved release number.

## Outcome

Keep complete versions of selected files, including mixed configuration and
credentials, encrypted in Git. An authorized HA Ops user with the matching
private key can inspect decrypted HA/Git versions, build an editable Result,
commit it encrypted, and apply reviewed plaintext to the native HA path.

The motivating case is `.storage/core.config_entries`: useful integration
configuration and credentials share one JSON document, and generic YAML
`!secret` expansion is unavailable there. Whole-file encryption avoids requiring
the user to classify every field before saving a complete version. This is not
a field-redaction engine or a change to how Home Assistant reads its live files.
Use synthetic integration records in development and tests.

This document records accepted behavior separately from proposed implementation
choices. The implementation intake must resolve the open decisions below and
qualify reuse before product code is written.

## Accepted product contract

1. Encryption applies to the complete file contents stored in Git. Native HA
   continues to receive the original plaintext format and logical path.
2. The file tree has a per-file `Encrypt` checkbox, independent of `Track`.
   A change takes effect with the next successful explicit Commit, not on click.
3. Disabling encryption requires a modal WARNING and can then store that file
   unencrypted. Confirmation changes the draft; it does not commit or Apply.
4. `mdi:file-lock-outline` means an encrypted file has not been successfully
   decrypted for the current authorized view. `mdi:file-lock-open-outline`
   means it has been successfully decrypted. The open lock does **not** mean
   that Git stores plaintext. Ordinary unencrypted files use their normal icon.
5. Use generated encryption keys rather than a user-invented password as the
   primary protection. Generate/import/export UX must be available.
6. The user accepts the risks of losing a required key and restoring expired or
   revoked credentials. Explain these briefly during setup and recovery-key
   export; do not introduce another recurring approval before every Apply.

## File-tree and mode-change UX

- Add `Encrypt` to the existing native Vaadin file tree. It is a file control;
  recursive folder encryption and inheritance are not part of this agreement.
  Preserve the existing inherited folder rules for `Track`.
- Changing `Encrypt` never implicitly enables `Track`, stages content, commits,
  changes a live file, or authorizes Apply. Preserve unchecked drafts and the
  current explicit operation-selection rules.
- A format-only change appears in Change List even when decrypted text is
  identical. Show `Encryption change pending` until the corresponding commit
  succeeds. A canceled or failed commit must not claim that protection changed.
- The checkbox describes the intended Git storage mode; the lock icon describes
  whether encrypted content was actually decrypted. Keep those states separate.
- Missing/wrong keys and invalid encrypted data never produce an open lock.
  Show a readable error alongside the locked state. Never treat a failed decrypt
  as an empty file, deletion, or permission to save plaintext.
- Bind decrypted views to the exact source version, file, key, and authorized
  session. A changed source, key removal, session expiry, or explicit lock must
  invalidate stale plaintext views and decisions as appropriate.
- Preserve existing New/Modified information, paths, keyboard navigation,
  accessibility, and lazy loading. Resolve the placement of combined change and
  encryption indicators in the normal App review; do not lose either meaning.
- Bundle both requested MDI icons. Tooltips/accessibility labels must distinguish
  `Encrypted — locked`, `Encrypted — decrypted`, and pending storage-mode changes.
  Do not communicate these states with color alone.
- Use Vaadin OSS controls and the shared App button/dialog theme. Disabled
  controls must be visibly disabled in light/dark and forced-colors modes.

### Disable-encryption WARNING

Title: `Store this file without encryption?`

Body: `The next commit will store this file without encryption. Anyone with
access to the repository will be able to read it, and its content will remain
in Git history.`

Buttons: `Cancel` and `Store unencrypted`. Cancel, Escape, and dismissal preserve
the previous encrypted intention. Confirmation sets only the pending mode change;
the normal selected-file Commit remains necessary. Bind this confirmation to the
file and reviewed mode transition, rather than a reusable global bypass.

Always-available help: `Encrypting new versions does not remove plaintext from
earlier commits.` Do not rewrite or purge old history as part of this feature.

For files admitted to this feature, confirmed disabling must genuinely support
the agreed plaintext Commit behavior. Existing ineligible authentication/key
paths remain ineligible unless separately qualified; encryption is not a blanket
way to export everything under a selected directory.

## Keys and setup

Use a maintained existing tool/library to generate random public/private keys;
do not invent a cryptographic format or implement encryption primitives.
The public recipient key may be stored as non-secret configuration. Private keys
must never enter Git, tracked configuration, normal logs, URLs, browser persistent
storage, or exported Preview/history records.

Proposed setup flow:

1. Choose `Create key` or `Import existing key`.
2. Offer `Download recovery key`, with a readable key name/ID and the short
   recovery note below. The user keeps the copy outside HA, for example in a
   password manager. Export is an explicit authorized action.
3. Choose the supported storage mode, then select files using `Encrypt`.

The storage-mode decision is **not yet accepted**:

| Proposed mode | Private-key location | Behavior and tradeoff |
| --- | --- | --- |
| Store on HA; recommended proposal | Private HA Ops App data outside all Git/export roots; directories `0700`, files `0600` | Available after App restart under HA authorization. An administrator with access to App data can decrypt the history. |
| Session only; alternative proposal | Authorized server-session memory after importing the key | Requires import again after expiry/restart; do not persist the key to disk. |

Do not silently implement the recommended mode as a confirmed user choice.
The implementation intake must settle whether MVP supports one mode or both,
including expiry and the behavior of authorized in-progress jobs when a session
locks. A closed browser tab is not reliable proof of immediate server-memory
erasure; make only guarantees supported by the runtime.

Propose one active encryption key pair per repository. Keep older decryption
keys available for history, identify the required key when opening an old
version, and never delete old keys automatically on rotation. Multi-recipient,
per-user/per-file keys, hardware keys, and external key-management services are
separate possible extensions, not silently included MVP requirements.

Key generation, import, export, decrypted inspection, and key management require
qualified HA administrator authorization. Reuse existing ingress/direct-access
authentication; verify role handling and reject spoofed identity headers or
unknown users. Key availability is not authorization. A shared server key must
not unlock plaintext for another user's unauthorized session.

Short accepted-risk copy:

> Save a recovery key outside Home Assistant. Without the matching key, encrypted
> history cannot be recovered. Restoring an older version may require signing in
> again to some integrations.

Keep this copy near setup/export. Do not promise that restoring old token bytes
reactivates credentials that their provider has expired or revoked.

## Preview, Commit, Apply, and history

| Operation | Required behavior |
| --- | --- |
| Locked inspection | Show path, encrypted status, and needed key information without plaintext. Missing keys block dependent actions with a recoverable explanation; independent files/actions remain usable. |
| Preview | Decode the exact pinned versions needed for comparison, including the base for three-way review. Show the normal plaintext diff/Result only to the authorized session. Preview never changes live HA. |
| Commit HA to Git | Validate the selected Result, encrypt the selected complete contents, and commit its storage policy/key reference atomically with the blob. Preserve unselected paths and the existing publication/retry contract. |
| Apply Git to HA | Decrypt and validate the approved pinned Result before effects. Apply native plaintext through the existing qualified validation, metadata, freshness, and lifecycle safeguards. Never write ciphertext to a native HA configuration path. |
| History and Restore | Identify the format and required historical key for each selected version. Reuse existing explicit Restore review, exact replacement semantics, metadata, lifecycle, and recovery. No implicit downgrade to plaintext. |
| Restart or interrupted operation | Persistent keys, if selected, may become available again; previews, approvals, and external-effect authority do not resume automatically. Preserve explicit recovery fences and never replay uncertain effects. |

Git sees encrypted contents as an opaque blob. Reuse existing Git diff/merge
facilities where they fit the decrypted review contract and keep the existing
editor/Result semantics; do not add another parallel diff engine. A ciphertext
binary conflict must lead to qualified decrypted review, not conflict markers
inside ciphertext or arbitrary last-writer replacement.

Compare decoded content **and** intended storage mode to determine changes.
If content, format, and recipients are unchanged, reuse the existing encrypted
blob. Do not create a commit just because randomized encryption produced
different bytes; do not alter the chosen tool's encryption behavior to hide that
noise. Recipient/key changes are real changes even when plaintext is identical.

Bind confirmation to source/live identities, selected paths, exact Result,
format/mapping policy, and key identity. Recheck after blocking work and before
effects. Missing keys, key replacement, concurrent edits, or changed policy must
not silently change the approved Result. Keep unknown outcomes distinct from
known pre-effect failures and from definitively failed effects.

## Plaintext containment and recovery

Audit the complete data path, not just the final Commit. For newly encrypted
versions, plaintext must not be written to Git objects, indexes, temporary refs,
service branches, reflogs, packs, or Git-backed recovery snapshots. This includes
unreachable objects created by a failed operation. Existing historical plaintext
is not removed by enabling encryption; explicitly confirmed future plaintext
Commits follow the disable-encryption contract.

The current native Git worktree can point at live HA, whose native file remains
plaintext. This is not permission to stage/hash it as plaintext: qualify the
encrypted-entry adapter around that existing boundary. Likewise, do not export
plaintext to `ha-ops/ha-live` before encrypting only the user branch. Inspect
[the service-branch contract](../ha-ops/docs/service-branch-merge-contract.md).

Prefer memory/streams for decrypted Git versions and Results. If a reused tool
requires regular temporary files, qualify their private location, restrictive
permissions, ownership, lifetime, crash cleanup, and absence from Git/export
roots before adopting that mechanism. Keep plaintext out of logs, error dumps,
persisted UI drafts/history, shared caches, and unauthenticated responses.
Do not promise secure RAM erasure beyond the managed runtime's capabilities.

Qualify all current private Snapshot/recovery paths for the newly admitted
secret-bearing files. Preserve preimage coverage and metadata without creating
plaintext Git-backed snapshots. Recovery must remain possible if a required key
is unavailable after restart: retain the fence, identify the required key, and
offer explicit recovery/import rather than dropping the operation state.

## Admission and HA compatibility

Start with supported managed text files whose decrypted bytes can use existing
validation/editing, including qualified support for `core.config_entries` as
the motivating protected-storage case. Binary ciphertext does not imply a new
arbitrary-binary editor or unlimited file sizes.

Map each encrypted Git entry to its native logical HA path unambiguously.
Qualify format detection, existing plaintext history, creation/deletion, and
collisions before implementation. The exact envelope/policy schema and whether
the Git path retains its name or uses a suffix remain architecture decisions.
Never allow an encrypted/plaintext pair to overwrite the same target silently.

Current raw-path refusal is not already solved by this plan. Extend admission
only for explicitly qualified target paths and modes; preserve unrelated private
path exclusions, canonical-path/symlink safeguards, and supported file limits.
Revalidate decrypted JSON/schema and `.storage` lifecycle after admission.
The encryption WARNING authorizes a storage-mode intention, not a live Apply.

Preserve the current Core Stop/Start, whole-tree Snapshot, validation, explicit
acceptance, and recovery contracts for protected storage. Keep ordinary YAML
and storage lifecycles separate where currently required. A key, successful
decryption, or readable JSON never bypasses backup policy, freshness checks,
explicit file selection, or live-operation confirmation.

## Reuse decisions required before implementation

- Qualify a maintained existing whole-file encryption tool/library for the App's
  supported platforms and container/runtime. [age](https://github.com/FiloSottile/age)
  is a candidate, not an already approved dependency/version. Record licensing,
  deployment cost, key/format compatibility, maintenance and relevant current
  issue/advisory evidence. No package installation is authorized by this plan.
- Reuse native Git, current operation/state/recovery guards, the single Result
  editor, Vaadin controls, MDI assets, and shared theme. Identify exact adapters
  whose plaintext assumptions must change, including export and Snapshot code.
- Inspect the official [HA ingress authorization model](https://contributors.home-assistant.io/apps/guides/ingress/)
  and [HA backup emergency-kit UX](https://www.home-assistant.io/more-info/backup-emergency-kit).
  The latter is a UX reference; reusing HA's backup key or format is not agreed.

## Acceptance and evidence for implementation

Use disposable generated keys and synthetic unique canary credentials only.
Never use the home's live credential file as a test fixture.

| Case | Required observable proof |
| --- | --- |
| Initial encryption | Checkbox creates a pending format-only change; explicit Commit stores encrypted content/policy together and preserves exact decoded bytes. |
| Disable encryption | Cancel/Escape preserves the old intention; WARNING confirmation prepares a plaintext change; only the selected explicit Commit changes storage. |
| Lock indicators | Closed before successful decryption; open only for a successfully decrypted pinned version; ordinary files remain ordinary. Loaded-key presence alone never opens the lock. |
| Selection and editing | Track/Encrypt/operation selection remain independent; manual edits, exclusion, Undo/Redo, empty versus absent files, and new-file behavior retain existing semantics. |
| Wrong/missing key or invalid blob | Safe failure with no partial output, plaintext fallback, staging, live writes, or misleading empty Result. Unrelated actions recover normally. |
| Stable unchanged content | Repeated Preview/Commit preparation creates no spurious content changes or commits. Format-only and recipient-only changes remain visible. |
| All Git storage | Scan new objects, all service/user refs and private Git recovery stores, including after failed/interrupted preparation; no plaintext canary for encrypted versions. |
| Authorized view | Administrator and unauthorized/expired/direct/ingress sessions behave correctly; one session's import/decryption does not disclose plaintext to another. |
| Three-way review | Different encrypted base/HA/Git contents produce the correct decoded diff/Result without secret-bearing service-branch exports. |
| Native Apply | The approved exact decoded bytes and metadata reach only the intended logical path through the existing lifecycle; ciphertext never reaches HA as configuration. |
| Mixed integration file | Synthetic config_entries with settings, credentials, nested/unknown fields and multiple stable IDs round-trip completely without field blacklists or credential loss. |
| Freshness and concurrency | Source, Result, mode, mapping, recipient or live changes after review invalidate/review as required; no stale overwrite or borrowed decryption authority. |
| Failure and reconnect | Cover failure before effects, partial writes, failed/unknown Stop/Start, push uncertainty, key/session loss, refresh and App restart; no implicit replay or plaintext state persistence. |
| History and key change | Old encrypted and plaintext revisions are distinguished; the correct old key reads history; missing historical keys produce guidance, not deletion or substitution. |
| Restore and recovery | Prove complete protected preimages/metadata and explicit recovery after a failed storage operation without plaintext Git snapshots or loss of fences. |
| Real UI | Inspect the normal App with Shared Playwright: desktop/narrow, light/dark, forced-colors, keyboard/focus, modal Cancel/confirm, and both rendered bundled MDI lock icons. |

Qualify the complete path in the existing isolated HA Ops Lab using synthetic
fixtures, including encrypted capture, decrypted review, selected Commit,
eligible Apply, historical Restore, and recovery. Follow `TESTING.md`; reuse
unchanged proof and reserve the complete suite for the prescribed publication
gate. State browser emulation and physical-device evidence separately.

## Proposed implementation sequence

1. Resolve the version and key-storage decisions; qualify the crypto dependency,
   format/path mapping, private Snapshot strategy, and existing-code reuse.
2. Prove a synthetic end-to-end vertical slice that never writes plaintext Git
   objects: encrypt, decode, compare, selected Commit, native-target preparation.
3. Integrate the file-tree checkbox, pending state, lock indicators, setup/import/
   export, WARNING, and authorized decrypted editor using existing UI components.
4. Complete service-branch Preview, exact Result capture, Apply/history/Restore,
   concurrency guards, and protected recovery under the chosen key lifecycle.
5. Run the acceptance matrix, isolated lab proof, normal-App visual review and
   delivery checks; update documentation from executed evidence.

These are checkpoints within one feature, not permission for partial delivery
that encrypts only the final user-branch commit. Implementation, version bump,
release/publication of the App, and live installation retain their separate
agreement and authorization boundaries. This planning change needs document,
link, terminology and diff checks only; it changes no application behavior.
