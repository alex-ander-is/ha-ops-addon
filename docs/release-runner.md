# Complete release delivery

`./release-runner run --intent FILE` drives the approved release sequence over
the existing publisher, policy, CI and GitHub Release helpers. It never installs
the App or changes Home Assistant. The CI-owned GitHub workflow remains the only
Release creator. Existing `./release`, `./publish-release branch|tag` and the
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
./release-runner run --intent .git/release-intent.json --timeout 1200 --poll 10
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
./release-runner run --intent .git/release-intent.json --retry-effect implementation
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

## Failed published tag recovery and credentials

The named predecessor must exactly match the saved published tag checkpoint and
fresh remote annotation/peeled target. Every required latest CI attempt must be
present and terminal, at least one must have definitively failed, and no rerun
may be pending. The runner also needs authenticated Release listing with verified
repository push/draft visibility. A public or authenticated tag lookup returning
404 cannot prove that a private draft is absent. Listings are bounded and paginated;
existing/draft records, exhausted pagination or inaccessible permissions block.

Make an appropriately scoped standard `GITHUB_TOKEN` available through your
normal secure environment/secret manager before invoking the command. Do not put
its value in an intent, command argument, repository file, log or chat. Token
presence alone is insufficient: repository access and draft visibility are
verified through authenticated API observations. A missing credential reports
`credential-required` and leaves the existing publication checkpoint untouched.

Before successor activation, the exact old checkpoint bytes/hash and fresh
remote, CI and Release-absence proof are archived durably under a deterministic
identity. Recovery across archival or activation is idempotent. The published
`3.0.19` tag is never moved, deleted or retried by this transition. The actual
incident remains blocked when sufficient API authentication is unavailable;
successful fixture evidence does not claim that a real release was published.

No GitHub repository settings are changed. Final hosted exact-ref branch/tag
checks and matching nondraft Latest Release readback remain rollout requirements.
