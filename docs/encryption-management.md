# Reviewed Encryption Management

Tracked Structure owns encryption publication. Its Encrypt column records a
session-owned intention; the Encrypted list comes from the authenticated complete
policy projection, including collapsed and live-absent files. The main
[Apply Encryption] action opens a detailed review dialog. After any required
parent-property acknowledgment, the dialog's [Apply Encryption] button is the
single publication confirmation. Cancel and Escape publish nothing.

| File source | Published logical bytes | Tracking and metadata |
| --- | --- | --- |
| Already in bound Git source | Exact existing Git bytes, including decryption before a key/storage transformation | Preserve Git mode and recorded permission metadata; live divergence or absence is irrelevant |
| Absent from Git | Exact reviewed regular, bounded, no-follow HA snapshot | Add only necessary exact-file tracking and missing parent/file permission records |

The review identifies every file's encryption/plaintext/key action and source,
selected key, required tracking and parent changes. Confirmation rebuilds and
binds the review against source, session/key generation, original local tracking,
Git index, new-file identity/bytes/metadata, parent identity and ignore policy.
Checks repeat after blocking authorization/network work and immediately before
publication. Raw new-file plaintext stays in bounded memory; encryption precedes
any object write. No live HA file or service is changed.

The `native_review_save` command accepts the exact existing review envelope plus
`purpose: "encryption"`. Its selected paths must equal the complete pending set.
It uses the same one-shot `native_save` confirmation, operation-store ownership,
leased child publication, recovery fence, and explicit inspection as ordinary
Save. It does not create a second publication engine. The durable purpose and
versioned finalization evidence distinguish original local scope, proposed exact
tracking, and matching session intentions. Proven publication finalizes local
tracking idempotently; interrupted finalization is reconciled by inspection
without another push. Newer or unrelated intentions are preserved.

Ordinary Changes [Commit] and [Apply] use persisted encryption policy. Changing
the selected key or a pending management checkbox does not silently rotate or
remove encryption during a content operation. A new file with pending encryption
must complete [Apply Encryption] before an ordinary [Commit] can publish it.
Existing recovery controls and factual open/closed lock icons remain available;
management notices belong in Tracked Structure.

Checkbox and key-status reconciliation patches encryption fields over retained
tree rows. It does not refresh topology or insert loading continuation rows.
Unknown intention outcomes remain fenced until an explicit status reload; errors
stay beside management actions below the tree. Key identifiers and actions use a
responsive aligned layout. Long explanations remain in safe, authenticated lazy
Help; button references use `[Button Name]` notation under `AGENTS.md`.

Dependency/toolchain task 18 remains explicitly deferred under its accepted
version/security qualification limits. This feature adds no dependencies and
changes no provider format, History behavior, live installation or HA Apply.
