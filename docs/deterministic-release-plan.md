# Deterministic release delivery proposal

Status: approved design; implementation is in verification. Recorded on December 11, 2026 for
[Backlog item 13](../Backlog.md). This document does not replace the current
release rules or authorize repository-setting changes, publication, or installation.

Implementation note: the subsequently user-approved runner and its operational
contract are documented in [Complete release delivery](release-runner.md).
The original proposal below is retained as the accepted design record;
implementation verification and actual release completion are separate gates.

## Outcome

An agent supplies the semantic release inputs once. A repository-owned runner
executes the complete permitted sequence, derives evidence itself, and refuses
every transition whose prerequisites are missing, stale, failed, or unknown.
Forgetting a command must leave a visible incomplete state, never a successful
release result. Network and CI outcomes remain external inputs; the deterministic
guarantee covers action ordering, identity, admission, recovery, and completion.

## Existing implementation to extend

| Existing component | Reuse | Missing integration |
| --- | --- | --- |
| `release` | Explicit release type and impact, computed version, changelog validation, isolated metadata commit | It prepares metadata only; the agent currently coordinates the surrounding commands |
| `release-policy.py` | Version calculation, immutable prior notes, metadata-only diff, annotated tag and peeled commit checks | One shared gate implementation must be used by every entry point |
| `release-publication.py` / `publish-release` | Verified origin, immutable candidate, lock, bounded effects, exact remote reconciliation, phase checkpoint | One invocation does not drive the full release; definitively failed published tags have no supported successor transition |
| `release-ci.py` | Exact full ref, SHA, workflow identity and current attempt selection | The complete runner must require the correct test profile and retain evidence for all phases |
| `release-github.py` | Existing-tag-only publication, changelog-derived notes, readback, no blind POST replay | Completion also needs explicit Latest verification and an overall delivery receipt |
| `.githooks/pre-push` and GitHub workflows | Independent checks of actual publication inputs | Entry-point omissions and checkout/tag integration need end-to-end coverage |

Extend these mechanisms. Do not introduce a second publisher, version calculator,
CI status evaluator, or release-notes authority. Existing phase commands should
use the same transition checks as the complete runner.

## Proposed input boundary

The exact command syntax remains a design choice. The intended interface is one
complete `run` invocation with a structured release-intent file, plus read-only
`status` and `inspect` operations. Existing `publish-release resume` must remain
read-only; it must not gain implicit push, retry, or next-phase effects.

Required semantic inputs:

- Release type: `major`, `minor`, or `patch`.
- A nonempty compatibility/impact explanation.
- Substantive English release notes covering the selected change range.
- The expected reviewed implementation commit, bound to recorded review evidence.
- When applicable, the exact failed predecessor tag to supersede with a new
  version. This is a separate, explicit recovery choice, not a global bypass.

Report all invalid/missing fields before the first publication effect. Do not
accept agent-supplied booleans such as `tests_passed` or `ci_green` as evidence.
The script cannot establish the semantic truth of an impact explanation; review
must still assess release classification and notes against the actual changes.

Repository policy supplies the allowed origin, target branch, version/changelog
paths, tag format, workflow set, test profiles and publication order. The runner
derives the next unused version, current remote identities, metadata commit,
annotation object, workflow attempts and Release record. The agent must not
manually copy those values between phases.

Delivery context must also record reviewed scope and task-owned branch/resource
identities when they are created. Cleanup must not depend on the agent remembering
their names at the end or infer ownership from a branch prefix.

## Mandatory sequence and gates

| Stage | Script-owned action | Refusal or completion condition |
| --- | --- | --- |
| Admit intent | Validate inputs, repository, branch, reviewed SHA, clean candidate, Git visibility and exclusive ownership; inspect pending publication state | Missing fields, unrelated/changed inputs, conflicting owner or unresolved external outcome block effects |
| Qualify release path | Run required local checks; validate the applicable workflow and annotated-tag checkout contract | A release-tooling change needs a real-Git checkout-to-policy rehearsal before publication, including adverse cases |
| Publish implementation | Reconfirm remote tip; publish the exact reviewed candidate without tags | The expected branch workflows must succeed on this exact SHA before metadata preparation |
| Prepare metadata | Calculate the next permitted version; prepend notes; create the separate metadata commit | Only the intended version line and new changelog section may change; prior sections remain byte-preserved |
| Publish metadata | Push the exact metadata commit without tags and wait | The final metadata SHA must pass the complete suite and all applicable checks; no repeated full suite at every earlier phase |
| Publish tag | Create one annotated tag targeting that verified metadata commit; publish it separately | Version, annotation object and peeled commit must match locally and remotely; an existing different tag is a conflict |
| Verify tag and Release | Wait for exact-tag checks and the CI-owned GitHub Release publisher; read the result back | Required current attempts succeed; Release tag, notes, target, non-draft/non-prerelease status and Latest designation match |
| Close delivery | Verify published reachability, retire only proven task-owned integrated branches/resources, preserve evidence and issue a receipt | Required cleanup is verified or an explicit unresolved ownership decision is reported; otherwise no `complete` result |

Missing/delayed workflows, failed or skipped required work, API errors and timeouts
must not be interpreted as success. Evidence is bound to the exact candidate and
workflow contract. Changing source, notes, release type, ref, origin, workflow or
candidate identity invalidates the relevant downstream authority.

Preserve the current event-SHA checkout behavior for ordinary branches and pull
requests. The tag repair restores only the exact event tag in runner-local Git
metadata before the unchanged annotation and target checks. Verify that a moved,
deleted, lightweight or unavailable remote tag still fails closed.

## Recovery model

Distinguish at least these externally observable states:

| State | Permitted behavior |
| --- | --- |
| Ready, no effect issued | Run the next admitted phase under the current explicit invocation |
| Confirmed not published | An explicit retry may reattempt the same immutable effect after fresh remote checks |
| Published, checks pending | Observe the same identity; do not push again or substitute another candidate |
| Published, current exact-ref CI definitively failed | Preserve the attempt; a separately named successor may proceed only through the verified failed-attempt transition |
| Published, CI green, Release pending | Observe the matching Release; do not repeat an uncertain create request |
| Unknown or conflicting external outcome | Read-only reconciliation; no automatic retry, deletion, replacement or successor |
| Complete | Repeated observation returns the existing receipt without another commit, tag or Release write |

For a failed-tag successor, recheck the original origin, annotation object and
peeled commit, the latest exact-ref CI attempt, and the Release outcome. The
transition must reject pending/rerunning CI, inaccessible facts, changed refs,
conflicting Release data, or any uncertain publication. Preserve the prior
checkpoint and failure evidence in durable history before activating a successor.
Do not delete the checkpoint to unlock work or move the failed published tag.
The precise transition and any explicit recovery input require approval before
implementation; this proposal records the intended behavior, not an installed
exception.

Record intent before each possible external effect and reconcile its outcome
after interruption. A local timeout is not proof of remote failure. A new process
must read and validate persisted state instead of replaying commands from a chat.
Bound commands and observation waits; preserve a next-action report when a budget
expires. Journal history and retention must preserve unresolved attempts and
verified delivery evidence without accumulating disposable fixtures indefinitely.

## Enforcement and verification

The supported entry points, hooks and CI must share the same admission checks.
There must be no normal `skip checks`/`ignore pending` route. Local hooks alone
cannot enforce the workflow against a direct push that bypasses them: assess
GitHub branch/tag rules and release-publishing permissions as a second layer.
Changing those settings is a separate operational decision; preserve legitimate
CI publication and recovery access. Evaluate repository compatibility before
enabling immutable releases or new rules.

Acceptance must include:

- A complete successful release in disposable Git/API fixtures and final hosted
  exact-ref verification for the first rollout.
- Missing/invalid parameters, wrong origin/branch/SHA, dirty or hidden inputs,
  stale review evidence, malformed state and concurrent invocations refusing
  before unauthorized effects.
- Reproduction of the checkout annotation loss, restoration with unchanged HEAD
  and remote, and continued rejection of lightweight/moved/deleted tags.
- Branch, pull-request and tag workflow paths exercised separately. Release
  tooling changes require the checkout-to-policy path, not only helper tests.
- Delayed/missing/failed CI, a newer rerun superseding old evidence, and unavailable
  API observations refusing the next phase.
- Interruption before and after each external effect, successful remote writes
  with lost responses, repeat invocations, and no duplicate commit/tag/Release.
- Known-failed branch and tag recovery; unknown, pending, changed or conflicting
  predecessors remain blocked, with prior evidence preserved.
- The final receipt absent whenever tag checks, Release readback, Latest or
  required cleanup remain unverified.

The receipt should contain version, implementation/metadata SHAs, annotation
object and peeled target, exact branch/tag check URLs and attempts, the Release
URL and readback result, cleanup results, and remaining blockers. Exclude secrets.
The complete `run` command must return its success exit status only with a
verified complete receipt. Pending, refused, failed and unknown outcomes need
distinct machine-readable statuses and non-success results. A successful
read-only `status` request means observation succeeded, not that a release did.

## Proposed resolution of the 3.0.19 incident

Preserve published tag `3.0.19` and its failure history. The incident record showed
no GitHub Release for it. The checkout repair is local commit `2bc5660`; the
publisher's failed-tag successor transition is not implemented.

After the recovery change is approved, implemented and verified, publish the
reviewed fixes through the same managed runner and prepare the next unused patch
version (candidate `3.0.20`, subject to fresh local/remote checks). Its notes must
cover the functional changes since the last successfully published Release,
including the changes described under the unsuccessful `3.0.19` section. Preserve
that earlier section and tag. Finish only after the new branch/tag checks,
matching GitHub Release, Latest and owned-resource cleanup are verified.

Recording this plan does not itself approve or execute the broader runner,
failed-tag recovery transition, repository-setting changes or another release.

## Sources and rollout boundary

Current repository sources: `release`, `release-policy.py`,
`release-publication.py`, `release-ci.py`, `release-github.py`, `.githooks/pre-push`,
the three `.github/workflows` files, and `TESTING.md`.

- [checkout v4 ref handling](https://github.com/actions/checkout/blob/v4/src/ref-helper.ts)
- [Failed 3.0.19 tag verification](https://github.com/alex-ander-is/ha-ops-addon/actions/runs/48659535618)
- [GitHub ruleset capabilities](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)
- [GitHub release immutability](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/establish-provenance-and-integrity/prevent-release-changes)

Implementation needs a separately agreed scope, architect reuse decision, risk
review and independent verification. This proposal is limited to HA Ops delivery;
it does not authorize Home Assistant installation, Apply, restart or updates.
