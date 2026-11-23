# Retired Actions IDs reference — inert, not shipped

The user chose to remove Actions IDs from the native Git cutover. These text
artifacts preserve the useful old converter and its semantic tests/adapters for
future research. They are **not an installed feature, runnable test suite or
approved implementation** of device replacement resilience (Backlog item 7).

Converter/code provenance is this repository's `ef220b4` baseline. Exact full
commit, original paths, whole-source SHA-256 hashes, extracted declaration line
ranges and archived-byte hashes are recorded in `provenance.json`. Full modules
are copied byte for byte; adapter/test extracts preserve the named baseline
source spans. `.py.txt` filenames cannot be imported normally or collected by
pytest. The archive is outside `ha-ops/`, the Docker build context; the image's
`COPY app /app` cannot install it. No loader, route, UI or runtime import points
here. Read it as text; do not add it to `sys.path` or revive its old test harness.

Separate historical **usage evidence**, not code ancestry:
[ha-config conversion 78553d5](https://github.com/alex-ander-is/ha-config/commit/78553d5346fdf1914b5fb1f30133f80649cd27ec).
That configuration commit demonstrates an actual migration of device/entity ID
references to entity/state and MQTT topic/action expressions. It does not prove
that merely reusing a display name preserves behavior, nor that every current
configuration or replacement model is covered.

The converter handled a bounded subset of root automation/script/scene YAML,
using entity/device registry and split Zigbee2MQTT evidence. Its retained tests
illustrate supported transformations, MQTT guards, stale device evidence,
unresolved blocks, selected files and freshness checks. The extracts depend on
retired fixtures/APIs and are intentionally not executable. They do not qualify
includes/packages/dashboards/all integrations, complete reference auditing,
compatible replacement capabilities or the future source/write surface. The
old tool's assumptions and vocabulary must be reviewed before borrowing logic.

**Unsafe legacy publication:** the archived job adapter's
`commit_pending_internal_ids_migration` stages a checkout, commits, pushes and
may pull/rebase/retry. The old auth/Git helpers also assume that checkout model.
These are historical evidence, not a reuse recommendation. Do not restore that
writer, automatic publication or hidden checkout inside a native tool. A future
feature needs its own approved candidate/intent/confirmation, supported-surface,
validation and recovery design. No future conversion is implemented here, and
HA-managed registry identities must not be rewritten to simulate stable names.
