# Encrypted native files

HA Ops stores selected complete native files as binary age ciphertext at their
original Git paths. `.ha-ops/encryption.json` records schema 1 public key and
format information. The permissions manifest retains native paths and full
numeric ownership/modes. The live filesystem contains native file bytes.

## Administrator workflow

Open HA Ops through Home Assistant administrator ingress on Supervisor
2026.12.0 or later. Open **Encryption keys** in Tracked Structure. Create a key
or import one native identity. New encryption uses a native hybrid key. Import
classic historical identities with **Use for new encryption** cleared.

Download a recovery key and keep the copy outside Home Assistant. Losing the
matching private key prevents recovery of encrypted history. Restoring an older
configuration may require signing in again to integrations.

Each file's **Encrypt** checkbox prepares its intended storage mode. Tracking
and operation selection remain independent. **Encryption change pending** lasts
until the selected explicit Commit succeeds. Disabling requires the warning
confirmation and a later selected Commit. Earlier plaintext Git history remains
readable to repository readers.

A closed lock means the current encrypted version has not been successfully
decoded for this administrator session. An open lock means the complete version
was decoded successfully. Git continues to contain ciphertext. Lock clears the
session's views and pre-effect authority while retaining durable identities.
Issued operations retain their existing bounded settlement/recovery authority.

## Authorization and storage

Private identities and catalog live under `/data/encryption/keys`, with
owner-only directories and files. Keys survive App restart. Decoded views and
pending approvals stay in memory. Temporary native Git diff inputs use
identity-marked owner-only `/data/native/encryption-tmp` directories outside Git.

Every dependent HTTP request checks the actual ingress peer, unique identity
and administrator groups, this App's own ingress context, browser session and
reported Supervisor capability. A no-secret challenge through Supervisor ingress
refreshes the existing session after blocking work and before dependent effects.
Encryption-enabled repositories send native commands over HTTP. Generic state
and direct recovery responses carry public operation metadata.

Complete child output is quarantined until EOF, successful exit, byte/deadline
limits and current authority checks pass. Malformed native JSON/YAML remains
editable after successful decoding. Result capture and Commit/Apply enforce
native syntax before effects. Git admission receives finalized ciphertext.
Ordinary encrypted preimages are encrypted before recovery objects are written.
Protected StorageTree recovery retains its existing private non-Git whole-tree
preimage and stopped-Core safeguards.

## Acceptance-to-proof map

| Contour | Implementation and proof |
| --- | --- |
| Pinned installation and both architectures | `runtime-age.lock`, build-only `runtime-age-install.py`, `encrypted-files-runtime-proof.json`; exact archive and binary SHA256, exact members/types, owner modes, installed CLI outcomes and native/emulated resource boundaries |
| Partial output, deadlines and revocation | `Age` in `native_encryption.py`; synthetic failed-child, bounded-output, timeout and authority-revocation tests in `test_native_encryption.py` |
| Keys and offline recovery | `KeyStore`; real pinned CLI generation/import/derive/export round trips and unsafe-file refusal; Linux descriptor-directory generation has a separate installed-runtime gate |
| Policy, paths and request ownership | Strict schema/public-recipient mapping, exact credential-file exception, ingress header and same-user independent-session tests |
| Selected Commit and failed preparation | Real native Save entrypoints, exact same-path ciphertext/control commit, offline equality and all-object local/remote scans including unreachable failed staging objects |
| Native Apply and recovery | Real native Apply entrypoints, decoded target, encrypted ordinary preimage, injected validation failure and explicit exact Roll Back with all-object scans |
| Format changes and unchanged bytes | Pending checkbox intention, warning refusal/cancel boundary, selected confirmed disable and repeated unchanged ciphertext object reuse |
| History and malformed native text | Retained old key, missing historical identity refusal, complete malformed source decoding and native effect-admission refusal |
| Existing native behavior | Affected Preview/workflow/metadata, selected Result Save/Apply/History, UI logic and protected direct TLS tests through the existing protected runner |
| Installed App and rendered UI | Exact candidate, real ingress capability, generated-key metadata/export, complete Commit/Apply/Restore/recovery and normal Vaadin desktop/narrow/theme/keyboard/modal/icon evidence belong to the task audit receipt |

The runtime proof distinguishes native aarch64 from emulated amd64. Docker image
sizes are the Docker-reported values for the recorded builds. Raw installed
binary size and measured process RSS are separate measurements. Sigsum proofs
were obtained during dependency qualification, and Sigsum verification remains
unperformed. The App version and release metadata follow the existing release
workflow independently of this implementation.
