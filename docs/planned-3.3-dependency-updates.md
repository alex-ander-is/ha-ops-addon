# HA Ops 3.3: dependency and toolchain maintenance

Status: TODO; assignment recorded December 29, 2026. Target release line: **3.3**
(prospective 3.3.0). This document records the agreed upgrade approach and the
existing architectural recommendation. It does not claim implementation,
qualification of all proposed versions, a version bump, release or installation.
Implementation needs a separately agreed execution intent under AGENTS.md.

## Outcome and boundaries

Bring HA Ops development, CI and eligible production dependencies onto supported,
qualified versions. Eliminate accidental dependence on the Mac's shared Node and
system Python. Demonstrate that updating an existing project environment works,
while independently preserving reproducible installation in CI. Keep existing
HA Ops behavior, file encryption, native Git workflow and recovery guarantees.

Read [AGENTS.md](../AGENTS.md), [TESTING.md](../TESTING.md), the actual current
locks/workflows and [virtualization instructions](../dev/virtualization/README.md).
Implement against current main, retaining newer unrelated work. Planning baseline:
`9742ac6262986a0db757423a197dd8f3632d077b`, App 3.2.1. The earlier architectural
inventory was checked December 29, 2026; its candidates below are dated leads,
not a claim that the baseline or latest upstream versions will remain unchanged.

This planning request records unresolved maintenance prerequisites rather than
starting dependent feature implementation. Before execution, refresh affected
version/security decisions and resolve the blockers below. Keep the existing
inventory evidence where still applicable instead of recursively repeating
intake for every implementation step or commit.

Excluded: new product features, UI redesign, changed encryption providers or
formats, history rewriting, shared Homebrew/system-tool upgrades, replacement
VMs, live HA writes/Apply/restarts and automatic installation. The target release
number authorizes none of these. Release publication needs a separate explicit
request and the existing complete release runner.

## Agreed decisions and pending choices

| Area | Baseline / existing opinion | Required disposition |
| --- | --- | --- |
| Node/npm | Local shared PATH selected Node 25.9.0; CI selects 22. Architect recommends isolated supported Node 24, with its compatible bundled npm. Dated candidate: 24.24.0 / npm 11.21.3. | Recheck supported patched 24.x at execution. Use one authoritative project version selection, consumed locally and by CI; expose actual paths/versions. Do not replace shared Node. |
| Development Python | Local CLT Python 3.9.6; CI selects 3.12. Architect recommends isolated supported 3.12 security patch. | Qualify exact patch and provisioning; preserve system Python. Recreate an isolated venv if required by interpreter binding, retaining rollback. |
| npm direct/transitive | Existing lock has 70 resolved packages. No Node engine conflict or Node ABI addon was found; esbuild uses a separate platform executable. | Recheck the actual lock and platform packages. Runtime-only migration first preserves package versions; inventory/update decisions for other packages remain mandatory. |
| Frontend updates | Dated candidates: Vaadin 25.2.8/25.2.9 to 25.4.1; esbuild 0.25.9 to 0.28.2; CodeMirror view 6.44.3 to 6.44.5; Lezer lr 1.4.13 to 1.4.14. | Qualify changelogs, APIs, bundle/notices, licensing and affected rendered flows. Resolve transitive dedupe-mixin through parent constraints; no forced major override. |
| Python development packages | pytest 8.4.2, xdist 3.8.0, PyYAML 6.0.3. Dated candidates: 9.2.0, 3.9.0, 6.0.5. | Qualify runner/plugins and affected tests; pytest major changes need an architect plan and user decision before adaptation. |
| Production base/APK/pip | Pinned base/digest, per-architecture APK closure, Python 3.14 cp314 wheels and runtime pip locks. | Account for every pin and advisory gap. Update declarations, retained signed artifacts, hashes and closures together if approved; changing Python ABI requires new matching wheel and both-architecture proof. |
| age/keygen | Existing qualified 1.4.0 provider and format. | Recheck support/advisories. Reuse unchanged architecture proof when inputs match; any required provider/format change needs a separate explicit decision. |
| GitHub Actions | checkout v4, setup-python v5, setup-node v4; dated upstream candidates are later majors. | Qualify action runtime, runner minimums, caching, auth and workflow-source guards before changing. An older major alone is not evidence of vulnerability. |
| Host and Linux tools | Existing Docker/Colima/Lima/UTM, guest OS, Git, SSH/OpenSSL and dev image/toolchain pins. | Inventory support/security and access gaps. Preserve shared host tools; request a concrete decision for needed host changes. Do not start a VM just to complete a version table. |

Every inventoried item ends as **updated and verified**, **already suitable with
evidence**, or **explicitly deferred by the user**. A pending decision is not a
deferral. Record sources/time, exact versions/platforms, relevant advisory reach,
reason, accepted risk/mitigation and revisit condition for every deferral. No
blanket retention of npm, Actions or base pins is approved by this assignment.

For adaptation, dependency replacement, substantial platform requalification or
shared-host changes, the architect first reports required work/order, alternatives,
verification, rollback, effort and risks of postponement. Recommend whether to
resolve the update first; the user chooses now or later before dependent work.

## Execution sequence

1. Capture current main, actual executable paths, declarations, locks, installed
   versions and current green proof. Complete the currency/security disposition
   table above, checking official support, advisories and compatibility. Missing
   evidence remains visible; an empty advisory response is not certification.
2. Resolve material choices and obtain the implementation intent agreement.
   Reuse the existing architect's supported-24 direction and native npm/tool
   mechanisms; no new environment manager, dependency resolver or audit service
   is prescribed. Qualify the smallest existing provisioning route. Use the
   required audit profile/roles for the eventual implementation.
3. Select isolated supported Python and Node. Bind local entrypoints and CI to
   authoritative project selections; make readiness reject mismatched selected
   versions with actionable output. Keep Python-only checks independent of Node.
   Update package engine/package-manager declarations consistently if adopted,
   without divergent duplicated version authorities. Preserve the old tools.
4. Prove the runtime transition against existing installed npm dependencies and
   unchanged package versions first. Node selection alone must not trigger broad
   `npm update`, deletion of `node_modules` or cache clearing. Run the normal
   frontend build and affected checks. Record any lock metadata change separately
   from an actual dependency-version change.
5. Apply approved package updates incrementally in reviewable groups, using
   native package-manager operations. Exact pins may need explicit version edits
   or targeted install commands; `npm update` alone need not advance them.
   Update declarations/locks together, inspect transitive churn, and build/check
   the affected behavior after each meaningful group. Reuse unaffected proof.
6. Diagnose failures before cleanup. Preserve the failing command/output and
   relevant old/new versions. Repair the affected addon/platform package first
   where applicable. Full local reinstall is a fallback for a demonstrated
   inconsistent tree, failed targeted repair or upstream requirement; record
   why. If a Python venv cannot survive the interpreter change, create a new
   isolated one and retain the old one rather than forcing an in-place upgrade.
   A successful clean retry does not prove the incremental path worked: record
   the upgrade limitation or repair it before claiming acceptance.
7. Preserve hosted `npm ci` against the committed lock, with valid download-cache
   reuse. Do not substitute an unchecked preexisting `node_modules` tree. Use
   actual Linux for platform-sensitive assertions, including the stdin-based
   Node regression for Linux argument limits; a successful Mac run is insufficient.
8. Deliver separately from future features. Inspect final scope and generated
   assets/notices, complete required reviews, commit, publish main through the
   canonical branch publisher, verify applicable exact-SHA checks and clean
   only confirmed task-owned scratch/refs after preserving proof.

Expected files: one authoritative Node version selection; isolated Python/tool
selection documentation/configuration; `ha-ops/frontend/package.json` and lock
when needed; `dev/check_env.py` and affected preflight tests; relevant workflows;
`TESTING.md`. Dev image/toolchain pins, runtime locks/installers, retained artifact
manifests, generated frontend assets/notices and workflow-contract fixtures enter
scope only when the corresponding approved update actually affects them. Update
existing mechanisms instead of inventing a parallel launcher or state store.

## Acceptance and evidence

| Guarantee | Required observable proof |
| --- | --- |
| Complete intake | Installed/declared/locked/CI versions and all inventory dispositions, source/time/security gaps; no unresolved blocking choice or silently deferred group. |
| Explicit supported tools | Actual local and CI versions/paths match the authoritative selections. Readiness accepts the intended setup and rejects wrong versions; no reliance on arbitrary PATH success. |
| Incremental npm upgrade | Recorded starting tree/runtime, commands and resulting version/lock diff demonstrate the normal update path without a preemptive reinstall. Any necessary fallback is justified and the limitation explicitly resolved. |
| Reproducible installation | Hosted `npm ci` accepts the committed manifest/lock under selected Node/npm. A valid cache is allowed; unexplained lock rewrites fail review. No duplicate clean local install solely to repeat CI. |
| Build and platform correctness | Both existing frontend entries and third-party notices build; affected Node VM, editor, direct-access and preflight checks pass on Mac arm64 and real Linux amd64. Other promised development architectures are explicitly qualified or scoped before execution. |
| UI behavior | If frontend dependencies/output change, actual normal-App Shared MCP evidence covers affected Vaadin light/dark, narrow, keyboard and disabled states plus editor/encrypted-file review paths. Unchanged proof is reusable; no needless whole-UI rerun. |
| Production dependencies | If base/APK/pip/bundled runtime inputs change, qualified amd64 and aarch64 images run the affected real tools and representative native workflow. Mere archive presence is insufficient. Preserve native encryption/format and recovery contracts. |
| State and recovery | Project upgrade preserves unrelated packages/configuration, Git work and secrets; no automatic Commit/Apply or old approval replay. Tool installation failure leaves the prior environment available and cannot be reported as a successful migration. Lab-only App upgrade proof is required if shipped runtime/persistent inputs change. |
| Resources | Record elapsed install/build/check/CI wait separately, package churn and disk use. Use existing resource-aware scheduling; track unexpected CPU/memory, guest unresponsiveness and low disk. Stop the affected expensive step, retain diagnostics and diagnose before retrying; no blind repeated VM restart. |
| Delivery | Required reviews clean; behavior-based local checks and minimal integration proof retained; applicable publication checks green on exact final SHA. Final release full-suite/tag/Latest gates remain unchanged if a release is separately requested. |
| Cleanup/rollback | Preserve logs, version/lock diff and acceptance mapping; remove only identified scratch/processes. Keep a documented owned isolated tool environment for future tasks and retain rollback until acceptance. Restore project pins/locks through ordinary corrective commits if needed, never rewrite published history or delete shared caches. |

No live HA test is an acceptance prerequisite. Lab use, when actually required,
must follow the exact existing HA Ops Lab UUID authorization and verify guest
responsiveness; preserve other VMs and host applications.

## Estimates and reporting

For a compatible Node alignment, the planning estimate is 20-40 minutes after
installation, with CI waiting separate. This is not a measured guarantee or a
time estimate for all groups above. Python migration and broader UI/Actions/base
updates need their own evidence-based estimates. Report a concrete incompatibility
and revised work estimate before expanding scope; do not budget a full local
reinstall or hours of speculative adaptation by default.

At handoff, map every accepted criterion to exact files/versions and executed
evidence, list approved deferrals and limitations, and distinguish implemented
maintenance, published source, prospective 3.3 release and live installation.

## Sources and evidence reuse

The December 29 architectural opinion and registry inventory are retained in the
prior task's local audit evidence, run `20261229-093653-4750b7f0`. They are research
inputs, not a completed migration audit. This durable assignment records the
actionable findings so execution does not depend on private audit-file access.
Revalidate changed facts at intake; do not freeze dated candidate versions as
permanent security recommendations.

- [Node release schedule](https://github.com/nodejs/Release#release-schedule)
- [Official Node release index](https://nodejs.org/dist/index.json)
- [HA frontend Node selection](https://github.com/home-assistant/frontend/blob/dev/.nvmrc)
- [Python supported versions](https://devguide.python.org/versions/)
- [npm install](https://docs.npmjs.com/cli/commands/npm-install)
- [npm update](https://docs.npmjs.com/cli/commands/npm-update)
- [npm ci](https://docs.npmjs.com/cli/commands/npm-ci)
- [Node-API compatibility](https://nodejs.org/api/n-api.html#implications-of-abi-stability)
- [Alpine support](https://alpinelinux.org/releases/)

Use official package/action releases and relevant advisory databases for each
chosen version. No new library or custom upgrade framework is required to record
or carry out this approach.
