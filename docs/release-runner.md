# Complete release delivery

`./release --intent FILE` drives the approved release sequence over
the existing publisher, policy, CI and GitHub Release helpers. It never installs
the App or changes Home Assistant. The CI-owned GitHub workflow remains the only
Release creator. Explicit `./release metadata-only`, `./publish-release branch|tag` and the
observation-only `./publish-release resume` remain available; an active runner
owns their shared lock and blocks competing mutation commands.

Prepare the pinned development environment from `TESTING.md`, activate the
repository hook with `git config core.hooksPath .githooks`, and finish the reviewed
implementation commit on clean `main`. Fetch and push origin must both be the
configured HA Ops SSH origin. The review reference must be the real schema-3
committed audit run for that exact SHA, tree and task paths, with no active roles
or open findings and all required completed clean tester reports. A hand-written
approval assertion or a `tests_passed` flag is not accepted. Same-user local audit
evidence is trusted process evidence, not cryptographic human attestation.

Create an intent file outside tracked release inputs, for example
`.git/release-intent.json`, with this schema (replace the example SHA, audit run
and scope with the actual committed review):

```json
{
  "schema": 1,
  "kind": "patch",
  "impact": "Compatible release workflow and recovery repairs",
  "notes": "- Deliver the reviewed changes through verified release gates.",
  "implementation_sha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "review": ".codex-audit/runs/approved-run/state.json",
  "scope": ["release-orchestrator.py", "docs/release-runner.md"],
  "context": "Reviewed delivery of the selected release changes",
  "owned_branches": [],
  "failed_predecessor": "3.0.19"
}
```

`kind`, `impact`, substantive English bullet `notes`, implementation SHA, review,
scope, context and the explicit owned-branch list are mandatory. Unknown keys,
control characters, surrounding impact whitespace and commit-trailer/protocol
injection are refused. `failed_predecessor` is optional and must identify the
exact active failed published tag. Classification and notes still need human
review; the runner cannot establish their semantic accuracy. For a successor,
notes must cover the selected changes since the last successful Release,
including relevant changes described under the failed version. Earlier notes
and tags are preserved.

An owned branch entry has exactly these fields:

```json
{
  "local_ref": "refs/heads/codex/reviewed-task",
  "tip": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "remote_ref": null,
  "remote_tip": null,
  "context": "Branch created for this reviewed task"
}
```

For a published owned branch, supply the identical full ref and SHA in
`remote_ref` and `remote_tip`. Ownership is never inferred from its name.
Only integrated exact tips can be retired. In-use, changed, unique or uncertain
refs block completion; remote deletion uses an exact expected-old lease and
local deletion uses Git's expected-old compare-and-swap.

```sh
./release --intent .git/release-intent.json --timeout 1200 --poll 10
./release-runner status
./release-runner inspect
```

The eight gates are admission, local qualification, implementation publication,
separate metadata preparation, complete-profile metadata publication, separate
annotated-tag publication, exact tag/Release/Latest readback, and verified owned
cleanup. The runner calculates versions through `release-policy.py`; remote
reserved patch tags are read through exact non-forced local fetches before the
same policy computes the next free version. No existing tag is overwritten.

The metadata complete-suite proof is bound to the exact reviewed native workflow
contract: default event-SHA checkout, the scoped annotation restoration, and the
unconditional complete pytest command selected by a real valid metadata commit.
Changed step conditions, workflow environment or checkout inputs invalidate that
contract. Required latest workflow identities, run numbers and attempts are
retained and refreshed before effects and completion. Missing, pending, skipped
or failed required work never supplies success authority.

One private Git directory, `ha-ops-publication`, contains the shared lock, existing
phase checkpoint, coordinator journal, qualification logs, predecessor archives
and immutable receipts. Intent is persisted before effects. Repeating the same
intent reconciles issued effects before proceeding and never blindly repeats a
push, metadata commit, tag or Release creation. Changed intent/review identity
is refused. A confirmed unpublished phase requires a deliberate named retry:

```sh
./release --intent .git/release-intent.json --retry-effect implementation
```

The other retry names are `metadata-publication` and `tag`. Inspect the saved
effect and remote outcome first. An unknown transport or changed ref does not
authorize retry or predecessor replacement. `status` and `inspect` are offline
read-only operations: they create no storage, locks, bytecode, fetch, commit or
tag. Their exit status reports observation success, not completed delivery.

The mutation command emits JSON outcomes: complete exits 0 with a verified
receipt; pending exits 2; needs-attention exits 3; failed exits 4; unknown exits 5.
The journal retains the blocker and next action. Complete receipts retain intent
and review digests/scope, implementation and metadata identities, annotation and
peeled target, CI attempts/profiles/URLs, predecessor archive/hash, Release notes,
ID/URL/status/Latest evidence, cleanup and timestamps. A repeated completed intent
returns its retained receipt without new publication. A later separate intent
archives the completed coordinator while preserving its receipt.

## Failed published tag recovery without a local token

The default recovery uses the automatic GitHub Actions installation token; no
local token, credential export, or repository-settings change is needed. The
named predecessor must exactly match the saved published tag checkpoint and
fresh remote annotation/peeled target. Every required latest CI attempt must be
present and terminal, with at least one definitive failure. Pending reruns block.

For an existing **pre-effect** coordinator admitted to an older reviewed
implementation, first prepare a newly reviewed strict descendant. Preserve the
business intent (kind, impact, notes, context and failed predecessor), keep
existing owned branches, and explicitly add any newly owned branch. Change only
the machine review/SHA/scope context. Obtain the original raw coordinator digest
from the offline status command, then perform the supported transition:

```sh
./release-runner status
./release-runner rebind --intent .git/release-intent-successor.json --from-digest ORIGINAL_COORDINATOR_SHA256
./release --intent .git/release-intent-successor.json
```

Rebind verifies both reviews and descendant ancestry, rejects unknown fields,
archives the original exact bytes and hash, and atomically admits the successor
under the existing shared lock. The digest is a compare-and-swap requirement,
not a bypass. Repeating the same transition after interruption is safe; another
successor conflicts. It never writes the original failed-tag checkpoint,
metadata or a tag.

One issued-effect exception is supported: an exact untagged metadata-publication
branch attempt whose latest required CI attempts are all terminal, with an
actual test failure. Its accepted main checkpoint, metadata parent/tree/version/
message, unchanged business intent and a newly reviewed strict descendant are
required. Rebind archives both original coordinator and phase-checkpoint bytes
and hashes before replacing only the coordinator. Fresh main/tag absence and
terminal CI are checked again before activation and any advancing transport.
The existing failed-branch publisher and normal qualification/CI gates then
publish the reviewed implementation and compute the next ordinary patch from
the published metadata version, preserving history (for example .20 to .21).
All other issued, unknown, pending, tagged or effect-bearing states remain
blocked; no failed metadata tag, force push or policy waiver is implied.

The runner performs local qualification, then publishes only the exact reviewed
implementation main SHA through the existing guarded SSH publisher. Its fixed
purpose/digest-owned `implementation-bootstrap-<intent-digest>.json` checkpoint
is separate from the failed tag checkpoint. Uncertain transport is reconciled
before any retry; an already exact remote main is observed without another push.
The ordinary hook and both exact-ref test-job gates in the primary workflow remain in force.

The dedicated push-only recovery workflow runs on implementation main pushes,
excluding the two metadata-only paths. Its exact reviewed bytes pin checkout to
the event SHA with persisted credentials disabled. Only its GET-only qualifier
receives contents-write installation-token permission. It completely scans the
authenticated paginated Release list, including drafts, after checking the
annotated predecessor and all latest terminal CI attempts. It never uses a tag
404 as absence proof or publishes a Release. A dependent unprivileged proof job
publishes a canonical digest in its name, binding repository, workflow, full ref,
implementation SHA, old tag object/target, predecessor CI attempts and hosted run
ID/attempt. Missing/nonapplicable output cannot authorize a named predecessor.

The local runner uses public APIs even when an unrelated local token is present.
It checks the exact latest recovery run and attempt, same-repository push/main
context, all paginated jobs, successful qualifier and matching dependent proof,
then rereads latest-attempt identity. The qualifier completion must be no more
than ten minutes old, with at most thirty seconds future clock skew. Delaying
the proof job cannot refresh this age. A newer queued/failed rerun invalidates
the prior proof. API/schema/pagination errors fail closed. When missing or
expired, explicitly rerun the **complete recovery workflow** in GitHub Actions,
then repeat the immutable local command; the runner never triggers reruns.

Only fresh certified recovery can archive the original phase checkpoint and
activate the normal successor. The archive retains exact checkpoint bytes/hash,
tag/CI observations and public certificate provenance. Freshness is checked
again before activation and the first metadata commit; after that durable
commit, normal exact metadata/full-suite/tag/Release/Latest/cleanup gates govern
the successor. Long metadata CI does not retroactively invalidate completed
predecessor activation. The `3.0.19` tag is never moved, deleted or retried.
Before issuing the metadata commit, the runner durably records its exact
parent, tree, message, intent and freshly checked hosted proof identity. If the
commit succeeds but its acknowledgement is lost, only that exact witnessed
child can resume after the certificate expires. A still-unissued commit needs
fresh proof, and an unwitnessed manually created child grants no authority.
Certificate age is checked after the final remote observations and again using
the local clock immediately before archive/activation and commit issuance.

Absence is a bounded cross-API observation, not an atomic or perpetual guarantee.
An independently created draft after the scan remains a concurrent-owner race;
release work requires one trusted owner. If hosted token permissions do not
provide draft visibility, the qualifier fails and the original checkpoint stays
intact. Final rollout must demonstrate the actual hosted automatic-token job and
public local verification before any successor metadata/tag effect; disposable
fixtures alone do not claim a real publication.

The shared direct authenticated-listing utility retains its original repository
push-access check for other callers. The coordinator has one hosted recovery
authority; neither ambient token presence nor a resume option can change it.

## Primary CI source profiles

Current branch, pull-request and tag checks use one primary workflow. Its
`topology` and `wrapper-contract` jobs run in parallel on separate runners;
each installs its own pinned requirements. Topology keeps the exact annotation
restoration and metadata policy: a metadata commit runs the complete suite once,
other commits/tags run focused readiness. Wrapper smoke runs the protected
runner's small input-schema test and virtualization help; it does not duplicate
the workflow-level readiness selection. The complete suite retains every test,
including the deliberately real nested release-subprocess integration control.

The automatic tag publisher needs both successful jobs and alone has write
permission. Its internal admission verifies the actual current run/attempt and
upstream jobs while its own workflow is still running. External callers wait
for the publisher and entire tag run to complete, then separately verify the
Release/Latest record. A skipped branch publisher is inapplicable. Rerunning
only failed jobs cannot borrow test successes from a prior attempt: rerun all
required jobs when the current attempt lacks them.

Required CI is selected from qualified workflow bytes at the target commit,
never inferred from available runs. Historical commits retain their original
two-workflow profile; the pre-annotation-restoration historical profile can be
observed for failed-tag recovery but cannot admit a new release candidate.
Unknown or downgraded workflow source, missing jobs and ambiguous attempts fail
closed. The manual historical Release workflow is dispatch-only, uses trusted
default-branch helpers and the requested tag's complete source profile. It does
not supply a second automatic publisher or a bypass for incomplete CI.

CI observation reuse is confined to one same-process operation. Only fully
terminal successful external Jobs can be copied into a single-entry snapshot,
bound to repository/ref/SHA/source digest/current run/attempt and evaluation
mode. Every use still selects latest runs afresh and reads the exact current run
after Jobs; those barriers are never cached. Phase/effect/issuance changes,
errors, deadlines and new invocations invalidate the snapshot. Release POST and
readback polling also start fresh segments. The executing publisher's Jobs are
never reused because its own job is nonterminal; its fresh list row replaces
only a redundant initial direct GET, with final latest/direct barriers retained.
Standalone pre-push and publication-wait child processes independently query CI;
no status-file receipt, environment flag or cross-process cache grants authority.

Complete CI waits use the response headers from their existing GETs to pace
polling. The delay is at least the configured `--poll` and valid
`x-poll-interval`; with a usable quota window it also reserves one request and
spreads the observed full-check request cost across the remaining budget.
These shared-IP headers cannot reserve quota against other clients. Recognized
primary/secondary limits pause only read-only GETs, under the original monotonic
timeout, with at most three rate pauses and sleep chunks of at most 60 seconds.
A pause discards the entire partial CI observation before starting again;
latest-attempt and final direct-run checks remain mandatory. Permission failures
and unusable exhaustion guidance refuse. No POST or Git transport is retried,
and one-shot admission/observation commands do not acquire implicit waits.

`./publish-release observe` performs one bounded observation of the fixed saved
checkpoint's ref/SHA and current CI from a dirty, detached or descendant checkout.
It preserves checkout/index/refs/stashes and both origin identities, using the
shared lock. Only private CI diagnostics may change. It never sets publication
green, resolves unknown transport, retries, waits for completion or activates a
successor. Missing storage/checkpoint refuses without creation. Offline
`./release-runner status` and guarded `./publish-release resume` remain distinct.

Release credentials load lazily from a nonempty `GITHUB_TOKEN` first, otherwise
from `~/.codex/tokens/ha-ops-github-token`. Keep this user-managed file outside
Git, private (`0600`), regular and owned by the current user, containing only
the raw token on one line (an optional final LF/CRLF is accepted). Do not use
assignment or shell `export` syntax. Missing optional credentials retain public
reads and tokenless hosted recovery; present invalid credentials refuse before
publication effects. Help, offline status/inspect and explicitly public reads
do not load credentials. Format validation grants no GitHub permissions.

The required wrapper CI job automatically runs the complete fixed release test
group (including the release-script and proof-cache cases) when the event's
complete base-to-HEAD range changes release/CI/fixture inputs.
Unknown bases conservatively select the full group. Callers cannot choose
individual node IDs; the helper rejects external pytest selection overrides.
Policy-verified branch metadata receives the topology full product suite through
the same protected helper with a private minimal config, preventing repository
addopts from trimming it. Root and nested conftest/config/dev inputs trigger
the same required gate on push and PR. Hooks and local qualification keep their
focused child checks to avoid
recursive fixtures. The qualified source digest binds the selector's exact Git
blob as well as workflow contracts; historical combined workflows retain their
original exact source identity.

## Retain an exact failed untagged version

`./release-runner rebind --same-version --intent <reviewed-intent.json> --from-digest <original-coordinator-sha256>`

Repeated failed, untagged recovery seals use the same guarded command. Each seal
keeps one immediate failed-predecessor trailer and the original ordinary release
business message. The runner and publisher validate a bounded chain (at most 32
seals), preserve prior raw lineage with hashes, and still require fresh failed
complete CI for the newest predecessor. A public seal never replaces owned local
lineage or any implementation, metadata or tag CI gate.

explicitly retains the version of an issued metadata commit whose latest required
CI is definitively failed and whose version has no local or remote tag. Without
this option, rebind retains its existing next-version successor behavior.

The original coordinator and publication checkpoint are archived byte for byte.
The reviewed repair must be a strict descendant of the failed metadata commit,
with the same business intent and unchanged version/changelog throughout its
history. The runner creates one intentional empty metadata seal directly above
that repair, preserving its tree and exact version, with canonical provenance
back to the failed commit. Interrupted issuance reconciles only that exact
recorded child; it never creates another seal or rewrites the failed commit.
Before creating the local tag ref, the runner records the exact native Git
annotation object. An absent-only compare-and-swap creates the ref; an interrupted
response reconciles that same object and refuses a foreign replacement. Completed
recovery receipts remain scoped to their issued candidate and do not capture
later ordinary branch publication.

Structural provenance selects full product CI but is not publication authority.
Local runner, publisher and pre-push paths also require the matching owned
lineage and fresh original failure witness. Hosted Release publication verifies
public provenance, fresh original failure, complete candidate CI and exact
published main/annotated tag, without requiring a private local coordinator.
Pending, missing, cancelled, inaccessible or newly green predecessor CI, changed
main/tag identities and foreign annotations block advancement. Normal exact-SHA
CI, separate tag, Release and Latest barriers remain in force.

The topology and wrapper-contract jobs install the unchanged frontend lockfile
with `npm ci` before tests. Installation failure fails the job; caches and local
`node_modules` do not substitute for this prerequisite.

## Explicit successor of a failed published tag

Use `./release-runner rebind --published-successor --intent <reviewed-intent.json>
--from-digest <original-coordinator-sha256>` only for the exact active issued tag
attempt with a published/waiting owned checkpoint. This mode excludes
`--same-version`. The new intent must be a patch, name the exact current version
as `failed_predecessor`, and bind a reviewed strict descendant. Only this explicit
mode permits new business impact, notes and context; default rebind stays strict.
Then continue the unchanged intent with `./release --intent <reviewed-intent.json>`.

The old coordinator, checkpoint and any same-version lineage are archived byte
for byte. Original tag/history stay immutable. Recovery alone may recognize a
terminal combined-workflow publisher failure when both required upstream tests
succeeded; it remains a failure and never satisfies ordinary green CI. Missing,
pending, unknown or mismatched identities remain blocked. The existing separate
owned bootstrap and fresh hosted absent-Release certificate are still required
before activating the successor checkpoint and ordinary patch metadata/tag flow.

### Automatic same-task status closeout

The runner can retain an original committed audit across a strict linear status
closeout. It validates every original report, result/event ledger and clean
snapshot against the original reviewed commit and tree. The candidate keeps its
own SHA/tree and must pass all ordinary exact-ref publication and CI gates.

Identity comes exclusively from consistent `Task N` references in the original
audit task and accepted goal, plus one original numbered Backlog entry. Its unique
`Detailed task and acceptance:` or `Plan and acceptance:` clause must link one
canonical `docs/...md` assignment explicitly named in the accepted goal/scope.
Other qualification links do not select the assignment. Duplicate, missing or
candidate-only claims require ordinary exact-candidate review.

Each intervening single-parent commit must perform at least one of these two
finite monotonic moves, with all other bytes and regular-file modes unchanged:

- The same Backlog row changes `[TODO]` or `[IN_PROGRESS]` to `[DONE]`.
- The assignment status immediately following its heading and blank line changes
  `Status: TODO; decisions complete, feature not implemented. Checked` to
  `Status: IMPLEMENTED; locally and in Lab verified. Checked`.

The assignment move is anchored to the recognized actual status span; matching
text in headings or historical body examples remains immutable. Raw tree records
must be complete, unique and canonically ordered using Git directory-slash
comparison before any mapping. Dates, line endings, EOF, task titles and remaining
prose are immutable. Adds,
deletes, renames, type/mode changes, merges, empty commits, other paths and reverted
unsafe intermediate changes refuse. Qualification refuses replacement refs, custom
replacement namespaces, grafts and shallow history; raw object reads explicitly
disable replacements and verify the original commit tree. Each move can happen
once, so a valid chain
has at most two commits. Raw object reads first check sizes: Markdown/tree objects
are at most 1 MiB and commit headers/messages at most 16 KiB; unsupported shapes
fall back to exact-candidate review. Tree comparison walks only changed allowed
prefixes rather than capturing an unbounded repository-wide diff.

Intent scope must equal the original reviewed scope union the actual status paths.
Optional deterministic `status_closeout` provenance preserves original review
identity separately from candidate identity and ordered commit/blob evidence.
It is bound to coordinator identity, refreshed active context, rebind and the
completion receipt. Cached completion compares the inline receipt with the
existing private `receipt-<intent_digest>.json` authority written at completion;
a missing or mismatching canonical receipt refuses. It does not consult the
current audit, HEAD, branch or CI, so archived original audits do not break old
completed replay. This guards coordinator/inline-proof drift, not an owner forging
all trusted private records. Existing exact-SHA records without this field retain
their prior digest.
No audit is copied, rewritten or described as manually reviewing the candidate.
