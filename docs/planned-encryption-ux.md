# Encryption UX

Status: TODO; accepted UX contract recorded, not implemented. Future version number
is TBD. This is Backlog task 19, separate from History task 20 and the dependency
and toolchain maintenance already planned for 3.3 in task 18. Recording this plan
neither upgrades dependencies nor authorizes a version bump, release or live HA
installation. The current patch only quarantines History UI.

## Key Setup and Status

Load visible encryption status automatically; do not require a separate Load
click. Show explicit loading, empty, loaded and local error states with Retry.
Use vendor-free product wording. Offer **Create Key** or **Use Custom Key**, each
with a short statement of its effect. Custom input accepts the same supported
native private key as pasted text or a file, with consistent validation and no
automatic private-key disclosure. Avoid an ambiguous default-active checkbox;
use an explicit purpose-specific action after successful validation.

Validate after approximately 400 ms without further input. Validation is
nonmutating: it never imports, persists, activates or replaces a key. Fence stale
responses by current input/request identity. Disable the purpose action during
validation and invalid/error states. Malformed input shows the literal English
error **Invalid key format** inline. Distinguish invalid format, a valid key that
does not match the requested encrypted content, and unavailable validation;
transport failure must not be reported as a wrong key. File and pasted input
must have equivalent validation/error behavior. Do not log or persist form input
merely to validate it.

## Key List and Selection

Keys persist across reload and App restart. Explain that persistence explicitly;
closing a view does not delete stored keys. List every stored key by its ID, with
one **Used for New Commits** mark on the selected key. Do not introduce key roles,
generation roles, a per-file key selector or automatic old-key deletion. Allow
arbitrary reselection such as A → B → A → C. There is one selected key for new
selected encrypted versions, not an irreversible key-generation progression.

Use the accepted explanation:

> Changing the key protects future commits. It does not revoke access to older copies.

Importing an already stored identical key with no semantic selection change is
idempotent and preserves current work. A different selected key invalidates stale
key-dependent authority and affected previews with a clear warning. Key setup or
selection never writes managed files, commits or applies automatically. Existing
history stays unchanged. An explicit recovery-key download does not establish
that a recovery copy is actually held outside Home Assistant; explain the user's
responsibility without claiming verified external custody.

Key necessity/use counters and indicators are omitted from this proposed iteration.
No permanent file inventory, repository scans, caches or indexes are planned here.
Performance remains unqualified; this omission is not a measured result or proof
that deleting a key is safe. There is no five-year speed guarantee. Any future
inclusion requires an explicit decision and measured repository/history scale,
cold/warm paths and cache/index design with separate acceptance and resource
evidence.

## Secret and View Lifetime

The future UI has no Lock control. Preserve internal authentication, authorization,
session-loss and recovery invalidation; removing a UI control must not weaken those
boundaries. Explicitly clear ephemeral key text/file input and decrypted view state
when the corresponding form/view closes, on reload or on authorization loss.
CSS collapse or hiding alone is not secret cleanup. Persisted keys remain stored
unless an independently specified explicit operation removes them. Never prefill
private keys from storage into forms or silently delete keys during selection.

## Files and Errors

Show the **Encrypt** column only where the operator can manipulate encryption
intention. Preserve encrypted-storage icons even when the matching key is
unavailable: closed/open lock means unavailable/successfully decrypted view,
while either icon still denotes encrypted Git storage. Key setup alone does not
select or change files. Keep errors inline in their actual context, aligned and
indented with the Encryption Keys text. Use Title Case section headings.

Do not prompt for missing keys while listing files or commits. Missing-key History
placement, aggregation and the existing broad-decryption behavior belong to the
OPEN questions in task 20, not an implicit new dialog policy in this task.

## Section Help

Follow the universal AGENTS.md section Help rule. A section needing more than one
short line has an appropriately placed accessible header control using bundled
`mdi:comment-question-outline`. Fetch that section's same-App documentation only
on explicit expansion, never as initial-bundle, initial-page or hidden-DOM long
content. Provide accessible loading, local error and Retry, keyboard operation
and expanded-state feedback. Expanded text follows section indentation; headings
use Title Case. Help has no keys/private data and does not imply a public site.
Essential one-line status, safety warnings and destructive confirmation text
remain visible. This plan records the requirement; no Help runtime is implemented
by the containment patch.

## Acceptance and Verification

- Exercise automatic loading, empty/success/error/Retry and paste/file validation,
  rapid edits/out-of-order responses, malformed input, wrong key and unavailable
  validation. Prove validation alone has no durable or activation effects.
- Show all persisted IDs and exactly one Used for New Commits mark. Exercise
  A → B → A → C and identical-key reimport without losing unaffected work; warn
  and invalidate only affected stale authority on a semantic key change.
- Verify no automatic managed-file write/Commit/Apply, no history rewrite or old-key
  deletion, no automatic private-key reveal and explicit ephemeral cleanup.
- Verify conditional Encrypt column, encrypted icons without an available key,
  inline errors, proper indentation and Title Case in the actual normal App at
  desktop/narrow widths, light/dark, keyboard and accessibility states.
- Verify lazy Help has no initial long-content payload/DOM, fetches only on
  expansion and handles loading/error/Retry. Safety text must be visible while
  Help is closed. Keep physical-device proof distinct from browser emulation.
- Reuse the qualified key/storage/security/recovery model; any necessary backend
  change requires its own explicit architecture and acceptance. No counter,
  broad-decryption or History orchestration is silently added.
