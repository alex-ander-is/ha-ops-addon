# Encrypted managed files: implementation assignment

Status: TODO; decisions complete, feature not implemented. Checked December 28,
2026. Implement against **current main** after reading its instructions and code.
Do not bump the App version, create a tag, release, install or change live HA unless
separately requested. Release numbering is outside this implementation handoff.

## Goal, scope and read-first baseline

Store complete selected native files, including mixed settings and credentials,
as age ciphertext in Git. An authorized administrator can inspect decoded
HA/Git/base versions, edit the normal Result, explicitly Commit ciphertext and
Apply reviewed native bytes to the unchanged HA path. The motivating admitted
exception is `homeassistant/.storage/core.config_entries`; preserve its complete
nested/unknown settings and credentials without field redaction.

Read [AGENTS.md](../AGENTS.md), [TESTING.md](../TESTING.md),
[the native reuse contract](native-mvp-m00-reuse.md), this assignment and
[the completed age qualification](age-qualification.md). The source map below
names the current boundaries inspected at source baseline
`17a2bb7f6352967fe990e34d98181551e4206110`; recheck those boundaries on current
main without reverting newer work. The qualification contains exact dependency
pins, executed evidence and the remaining fixed platform acceptance gates.

Implement the whole protection contour: keys, authorization, tree controls,
Preview/Result, selected Commit, Apply, history/Restore and both recovery paths.
Do not ship protection only at the final branch while earlier objects or exports
contain plaintext. Existing historical plaintext is outside cleanup scope.

Excluded: custom encryption primitives/formats, field redaction, passphrases,
plugins/SSH/hardware providers, session-only key storage, multi-recipient or
per-user/per-file keys, automatic key deletion/rotation, history rewriting,
generic new Git filters/services, new WebSocket dependencies, a new idle-timeout
setting, broader private-path admission, live HA changes and release work.

## Fixed dependency, native format and subprocess boundary

Use **FiloSottile age 1.4.0 CLI and age-keygen only**, under BSD-3-Clause. The
selection and packaging route are final; do not select a library/provider again.
Use official pinned release archives and the exact installation contract in
[qualification](age-qualification.md#packaging-and-platform-acceptance).

Generate one native hybrid active key explicitly:

```text
/usr/local/bin/age-keygen -pq=true -o <new-private-identity-path>
/usr/local/bin/age-keygen -y <verified-private-identity-path>
```

Active native recipients use `age1pq1`; private native identities use
`AGE-SECRET-KEY-PQ-1`. Do not assume the old short recipient width. Validate and
derive the canonical public recipient through pinned age-keygen. Historical
classic native identities are accepted **for decryption only**; they cannot
become the active encryption key. Reject plugins, SSH/passphrase formats and
multiple noncomment private identities in a single import. Separate keys require
separate explicit import actions.

Use these argv arrays with absolute pinned executable paths, `shell=False` and
exact full native file bytes on stdin:

```text
[age, "--encrypt", "--recipient", public_recipient]
[age, "--decrypt", "--identity", verified_private_identity_path]
```

Ciphertext is native **binary age**, without armor, Base64 or an App frame.
Bound input/output, file/aggregate budgets and child deadlines; account for
ciphertext overhead. The existing CM6 64 KiB editor boundary remains distinct
from qualified larger whole-file review. Use a minimal controlled environment,
remove inherited `AGE_*` and untrusted plugin/PATH settings, and admit no
interactive prompt or secret argv/environment value. Terminate only the owned
process group on cancellation/timeout and sanitize stderr.

**All child output is quarantined.** age can emit plaintext before ultimately
failing. Admit plaintext only after complete EOF, child exit0, budgets, authorization,
exact source/path/policy/key/session bindings, lossless UTF-8 and existing source
format/capability checks all pass. Only then has this supported source been
successfully decrypted: show the open lock and normal source/Result editor even
if the complete JSON/YAML text has syntax errors, so it can be inspected and
repaired. A configuration syntax error is not a wrong-key or ciphertext failure.

Keep native Result syntax validation at its existing capture/Commit/Apply gates.
Retain invalid editable drafts with specific validation errors and block those
effects until repaired. Failed/incomplete decryption still discards all output:
no open lock, partial Result, Git object, generic Snapshot/response or live write
may receive it. Encryption also requires complete child0 before ciphertext
admission.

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
  accessibility, and lazy loading. Use the existing normal-App status layout for combined change and
  encryption indicators; preserve both meanings.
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

## Persistent keys, recovery export and authorization

The confirmed MVP stores private keys persistently under
`/data/encryption/keys`, outside native Git, managed mounts, generic exports and
UI state. Keep directories 0700 and identity/catalog files 0600, same owner,
regular no-follow single-link files; use ownership-checked atomic writes.
Preserve keys across restart/update. An explicit Lock invalidates this view and
its pre-effect jobs, not durable keys; key presence alone grants no view.

Provide administrator-only `Create key`, `Import existing key`, active-key
selection and `Download recovery key`. One active native hybrid key pair per
repository encrypts new selected versions. Retain every older required identity
for history/recovery. Changing active key does not rewrite blobs: a selected
recipient change is a real pending storage change; unselected paths stay exact.
Missing historical key means locked state/import guidance, never empty data,
active-key substitution or deletion.

Export the native identity as an explicit attachment with friendly repository,
public key ID and date comments, `no-store`/`no-cache`, no URL secret and no browser
persistent storage. Offer export after setup and later by key ID. Download is
not proof of external custody. The external copy is user-controlled, outside HA;
HA Ops does not reuse HA's backup-encryption key/format. Keep the accepted note
short near setup/export:

> Save a recovery key outside Home Assistant. Without the matching key, encrypted
> history cannot be recovered. Restoring an older version may require signing in
> again to some integrations.

Use released Supervisor **2026.12.0+ ingress identity/groups capability**, not
`/auth/list`, panel visibility, remembered direct cookies or a new WebSocket
client. On every key/plaintext/Result/encrypted-review request and any WS
upgrade/session carrying those dependent views require actual socket peer `172.30.32.2`, exact expected ingress context,
exactly one well-formed `X-Remote-User-Id`, and exactly one bounded comma-separated
`X-Remote-User-Groups` containing `system-admin`. Refuse missing, unknown,
duplicate (including case variants), malformed/nonadmin or untrusted metadata.
Released Supervisor filters caller identity/groups and sets effective groups;
owner is folded into system-admin. Require both reported version>=2026.12.0 and
exercised header capability. Older/unknown deployments get an actionable
capability diagnostic; independent ordinary features remain available. This
qualification does not establish the current home's Supervisor capability or
authorize an upgrade.

Bind each decoded view to ingress user/context, source/policy, key generation,
Result and operation generation, using current CSRF/origin checks and the
**existing authenticated ingress/session lifetime**. Do not invent a 15-minute
idle policy or new expiry setting. Lock, auth loss/expiry, source/key change and
App restart invalidate view/draft/pre-effect job authority. Hide plaintext
immediately; do not claim secure RAM erasure. After effects begin retain only
existing operation-owned key/recovery authority until known settlement, keep
uncertainty fences and never replay effects. The existing pre-authorized direct
recovery channel may finish that operation internally during Core stop; it
cannot expose a new decrypted UI, manage/export keys or grant new authority.

## Git mapping and strict schema 1

Keep the original logical Git path exactly, including
`homeassistant/.storage/core.config_entries`. There is no `.age` sibling or
duplicate target. Reserve index-only `.ha-ops/encryption.json` alongside
`.ha-ops/selection.json`; never materialize it into live `/`.

```json
{
  "schema": 1,
  "files": {
    "homeassistant/.storage/core.config_entries": {
      "format": "age-v1",
      "recipient": "<canonical native age1pq1 public recipient>",
      "key_id": "<full SHA256 of canonical public recipient bytes>"
    }
  }
}
```

The placeholders illustrate schema, not accepted recipient values. Canonical
recipient bytes are the validated single public-recipient UTF-8 line without its
line terminator. Key ID hashes public data only. Encrypted entries only; absence
means plaintext for that commit. Reject duplicate/unknown fields, malformed or
out-of-scope paths, conflicting reserved files, invalid recipient/key ID and
policy/blob mismatch. No plaintext/private-key digests or secret-derived metadata
enter Git. UID/GID/full-mode history remains in index-only
**`.ha-ops/permissions.json`**, keyed by the unchanged path; **`ha-ops.json` is the
separate Apply/service policy**, not the permission manifest.

The encrypted plaintext is exactly the native bytes, without an inner envelope.
A native exported identity plus `age --decrypt -i recovery-key.txt encrypted-file`
therefore recovers the original offline without HA Ops. Manual recovery decrypts
to a new private file, requires exit0/complete output and native validation, and
reviews target/lifecycle before placement.

Bind an operation to exact commit, canonical path, ciphertext OID, policy bytes,
recipient/key ID, mode and reviewed decoded Result/session; recheck after blocking
work and before effects. New Git source requires fresh decoded review. This is
source/operation authority, not a claim of cryptographic filename authentication,
filename secrecy or repository authenticity. Refuse ciphertext without matching
policy and plaintext/invalid ciphertext under encrypted policy; never autodetect
and downgrade. Earlier commits without policy remain plaintext history.

Enabling encryption atomically commits ciphertext+entry; explicitly warned
disabling atomically commits native plaintext+entry removal at the **same path**.
Neither checkbox nor Commit changes live bytes. Compare decoded bytes, mode,
recipient and format; reuse the existing ciphertext object when all match.
Unselected paths and control entries remain exact. Recipient-only changes are
real changes; randomized ciphertext alone is not.

## Native workflow, admission and containment

Normal managed text plus explicitly qualified core.config_entries are admitted.
Both encrypted and WARNING-confirmed plaintext Commit must genuinely work for
that exception. Retain all nested/unknown decrypted JSON fields and enforce current syntax,
finite-value and depth checks at Result capture/Commit/Apply effect admission. Preserve independent Track/Encrypt/file
operation selection, Gitignore semantics and native canonical/symlink/size
safeguards. Do not globally remove raw-path refusal; `.storage/auth`, auth-provider
files, `.ssh`, private keys, secrets.yaml and coordinator backups remain refused.

| Operation | Required behavior |
| --- | --- |
| Locked inspection | Show path/format/needed public key information only; missing keys block dependent actions and release known read failures normally. |
| Preview/Result | Decode pinned base/HA/Git as needed before normal Git diff/three-way review; private authorized Result preserves current Include/Exclude/Undo/Redo/existence behavior. |
| Selected Commit | Validate complete Result, encrypt before any Git object/index admission, then verify exact staged ciphertext+control+permissions tree before existing guarded commit/publication. |
| Apply | Decode/validate before effects, then use existing exact native patch, metadata, freshness, validation/lifecycle and backup policy. Ciphertext never reaches HA as configuration. |
| History/Restore | Use each commit's policy and old key; preserve absent/empty/plaintext/ciphertext distinction, exact replacement and metadata/recovery. |
| Lock/restart/interruption | Keys persist; views/approvals do not resume. Preserve post-effect operation recovery/fences; no uncertain push/Stop/Start replay. |

For newly encrypted versions, plaintext must never enter any Git object/index,
ref/reflog/pack, unreachable failed-prepare object, temporary service/user ref or
Git-backed recovery snapshot. The live worktree remains native plaintext; do not
`git add`/hash its raw path for encrypted entries. Do not revive the retired
ha-live exporter or encrypt only its final user branch. The
[0.8 service contract](../ha-ops/docs/service-branch-merge-contract.md) is historical
boundary evidence, not an active implementation route.

Use bounded memory/streams first. Where Git diff/merge requires regular files,
use owned `/data/native/encryption-tmp/<session-operation>`0700/0600 outside Git,
managed/export roots, with identity-bounded success/error/startup cleanup. No
`git init/add/hash-object` over plaintext scratch. No decoded plaintext in generic
status/command history, durable drafts/patch journals, UI snapshots, shared caches,
WebSocket broadcasts, logs or diagnostic exceptions. Durable receipts carry only
ciphertext/source/policy/public-key/operation identities.

Two recovery contours are mandatory:

- Ordinary encrypted-file Git-backed preimages must be ciphertext **before**
  object admission, with local key/format metadata and no persisted raw patch.
- Protected `StorageTree` keeps its existing restrictive owner-bound0700 local
  whole-tree plaintext `config/.ha-ops-recovery-*` preimage, excluded from capture
  and exports. It deliberately never uses Git. Preserve its atomic exchange,
  exact metadata, explicit receipt/identity cleanup and stopped-Core Roll Back.
  Its qualified local preimage remains restorable without a Git decryption key.

No key/decoded JSON bypasses existing Core stop, whole-tree Snapshot, validation,
Start/readiness, manual acceptance or exact historical Restore safeguards.
Ordinary YAML and storage lifecycles stay separate. Key/session loss before
effects releases a known read failure; after uncertain effects retain the
operation fence and explicit recovery/import path.

## Required source and adapter map

App module names below are under `ha-ops/app/`; frontend/runtime paths are
explicit. Inspect current main and preserve newer source.

| Current surface | Required adaptation |
| --- | --- |
| `ha-ops/app/native_paths.py`; `native_scope.py` selection/SELECTION_KEY | Context-aware encryptable admission and index-only encryption control; independent Track/Encrypt/operation selection; keep private-root/symlink/refusal rules. No clean/smudge/textconv filters. |
| `native_preview.NativePreview._binary_changed/read`; `native_workflow.py` preview/display/preview_file | Decode before diff; bypass raw live-versus-ciphertext comparisons and hash-object --path. Use native Git diff --no-index in private nonrepository scratch; no plaintext Git merge base. |
| `native_candidate.py` snapshot/reload/capture | Retain bounded lossless UTF-8 source inspection without JSON/YAML syntax parsing; complete authorized decryption may open the lock and editable repair view. Keep syntax validation at existing Result capture/Commit/Apply gates, retaining invalid drafts/errors without effects. Bind commit/OID/path/key generation/mode/policy/session/Result; no generic durable decoded snapshot. |
| `native_save.py` review/_stage | Encrypt complete selected Result before ANY hash-object -w, git add or index update. Finalized ciphertext alone uses hash-object -w --stdin --no-filters then update-index --cacheinfo. Stage encryption+permissions controls atomically; preserve current owned ordinary index/publication leases. |
| `native_apply.py` review/_snapshot/install/recovery | Decode and validate before effects; adapt ordinary Git-backed preimages to ciphertext and retain native patch/attributes/known-outcome recovery; never raw-preimage hash or persisted plaintext patch journal. |
| `native_storage_tree.StorageTree`; `native_metadata.py` | Preserve existing non-Git protected-storage Snapshot/atomic exchange and parent/full-mode restoration. Read permissions.json from the correct commit; keep ha-ops.json service policy separate. |
| `native_history.NativeHistory.diff/review` | Decode using per-commit policy/historical key. Move current TemporaryDirectory plaintext staging to owned private encryption scratch; reuse Git diff/merge-file there without repository initialization/object admission. |
| `web.py` native_preview_file/native_candidate/history/key handlers and _snapshot_payload; `state.py`; operation_store | Authorized no-store session payloads only. Allowlist generic state/WS/receipt serialization; do not persist _write_diff_artifact plaintext, raw H/G snapshots or Result. Invalidate views while retaining only post-effect recovery authority. |
| `direct_access.py` ingress_context; `direct_auth.Authority` | Add the qualified ingress administrator gate for every new dependent request/WS upgrade; remembered direct cookie alone is insufficient. Preserve existing pre-authorized direct recovery without key export/plaintext UI. |
| `registry_cleanup.py`; `app_context._native_tool_source` | Read encryptable registry/history through logical decode adapter with administrator-session authority, or explicit locked/unavailable. Never parse ciphertext as JSON, silently omit a file or leak diagnostics. |
| `ha-ops/frontend/src/ha-ops.js`; `cm6-files*`, `cm6-proposed.js`, `cm6-session.js`, `cm6-prototype.js`; bundled icons/button-theme.js | Native Vaadin Encrypt/WARNING, both bundled MDI lock icons and shared accessible themes; current Result/history/selection behavior remains. Closed/open reflects successful view decoding, independent of encrypted Git storage. |
| `ha-ops/runtime-install.sh`, Dockerfile, runtime-profile.json; new runtime-age.lock | Exact separate official archive pins, SHA-before-extract, two required binaries/license only, retained old APK/pip closure and two-architecture pinned-Alpine acceptance. |
| Native-only route tests and every Git/recovery store | Retired service-export routes stay unreachable. Inspect all new objects/all refs/reflogs/unreachable objects after success and failure for synthetic plaintext canaries, including service refs if present. |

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
| Complete decryption with malformed native syntax | Valid age input completes EOF/exit0, budgets/auth/bindings and supported lossless UTF-8 checks; malformed JSON/YAML opens the decrypted lock and normal editable repair view. Preserve the invalid draft and specific errors; capture/Commit/Apply remain blocked until valid. Do not label it wrong-key/ciphertext failure. |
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

## Implementation order and deliverables

1. Package pinned age/keygen and pass both exact-image architecture gates from
   [qualification](age-qualification.md#packaging-and-platform-acceptance).
   First end-to-end checkpoint: synthetic encrypted core.config_entries capture
   → ingress-admin decoded review → explicit selected Commit → exact native-target
   preparation, plus all-object plaintext scan after successful AND failed prepare.
2. Complete key persistence/import/export/Lock, administrator capability gate,
   tree Encrypt/pending/WARNING and session-private Result behavior.
3. Complete per-commit history/Restore, ordinary encrypted preimages, protected
   StorageTree recovery, direct-recovery boundary, concurrency and no-replay cases.
4. Exercise the full acceptance matrix with disposable keys and unique synthetic
   canaries: empty/absent/large/invalid native text, wrong/missing/historical key,
   truncated/invalid-final output/timeout, swapped path/policy, mode/key-only change,
   object reuse, unselected controls, auth loss, Core stop and App restart/recovery.
5. Follow TESTING.md affected groups then one final publication gate. Inspect
   actual normal-App Vaadin desktop/narrow/light/dark/forced-colors/keyboard,
   Cancel/confirm and both icons through Shared MCP in the approved isolated HA
   Ops Lab. Report browser emulation separately from physical-device evidence.

Deliver code/tests/docs, exact runtime-age.lock and measured runtime-profile,
platform/build provenance, acceptance-to-proof map, canary scans of every newly
reachable/unreachable Git store, key/offline-recovery proof and normal-App/Lab
results with honest limitations. No partial feature release, silent dependency
fallback, version bump/tag or home installation is part of this assignment.
