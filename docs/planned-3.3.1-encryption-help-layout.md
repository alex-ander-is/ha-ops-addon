# Planned 3.3.1: contextual encryption Help and separate configuration cards

Status: TODO; product decisions explicitly approved by the user on 2026-12-29.
This is Backlog task 21, an addition to task 19, with the user-selected target
version **3.3.1**. Implementation has not started. This document and its backlog
entry are the deliverables of the current planning request; they do not represent
an implementation, version bump, tag, release or live Home Assistant installation.

## Handoff and approved decisions

The user approved all of the following after reviewing screenshots of 3.3.0:

1. Use **Vaadin Popover**, visually anchored to the Encryption Keys `?` button.
2. Open it on explicit button activation, directly beside/below that button,
   without moving the underlying page. Use a distinct rectangular surface with
   a border, subtly different background and small shadow, similar to a note
   admonition. Include the heading **Encryption Keys — Help**, a close button,
   and formatted subsections. Aim for 480–560 px width on a wide screen; fit the
   available viewport on a narrow screen, with internal scrolling when needed.
3. Close through the close button, repeated `?` activation, outside click or
   Escape. Return keyboard focus to the invoking button when it still exists.
4. Put **Encryption Keys** and **Tracked Structure** in two separate cards, in
   that order, with equal-level headings, separate borders and a visible gap.
   Keep `?` in the Encryption Keys card heading.
5. Add the required Popover component as part of this bounded feature addition.
   Keep broad dependency/toolchain task 18 deferred. Deliver the feature for
   **3.3.1**, rather than silently selecting a different version.

These are accepted decisions, not alternatives that the next agent needs to
ask the user to choose again. A future implementation assignment activates the
work; a material deviation or newly evidenced incompatibility still needs an
explicit decision. Follow the actual next assignment for release authorization.
The target version alone does not mean that this planning turn publishes it.

## Problem and baseline

In released 3.3.0, clicking `?` inserts plain Help text after the controls and key
list at the bottom of Encryption Keys. It resembles existing page text, appears
far from its trigger, and pushes the content below it down. The user could not
immediately recognize what had opened.

The large Tracked Structure heading currently precedes Encryption Keys, which
has a smaller heading inside the same visual card. Refresh Git Source, Refresh
Tree, source information and the directory grid follow without a clear section
boundary. Encryption therefore looks like part of source selection.

Verified planning baseline: tag **3.3.0**, commit
`f300b31386b98ce3c4131b36fad04cecc3c75e78`. Recheck the checkout and published
refs at implementation intake; preserve later or unrelated work. The original
[task 19 plan](planned-encryption-ux.md) and its backlog wording retain historical
TODO statements. They are not evidence that the released task 19 runtime must
be implemented again. This task adds only the Help presentation and separation
described here.

## Target layout

Two sibling cards must be identifiable even while Help is closed:

```text
Encryption Keys                                      [?]
  Essential explanations and safety text
  Key-store status, errors and Retry
  Create Key / Use Custom Key
  Custom-key form, stored keys and recovery downloads
  Encryption-specific warnings

                 visible gap between bordered cards

Tracked Structure
  Refresh Git Source / Refresh Tree
  Source policy explanation and source identity
  Tracked directory/file grid
  Include / Exclude and existing selection controls
```

Use the existing App card appearance and consistent padding. A card boundary
does not require another component dependency. All touched interactive controls
must remain native Vaadin components. Keep headings aligned with their own card
contents, and keep the two card headings at the same semantic and visual level.
Do not retain a duplicate Tracked Structure heading above the Encryption Keys
card. Keep encryption warnings inside their card, rather than as orphan text
between cards. Source-policy messages and source/tree actions belong to Tracked
Structure. Do not duplicate those controls or change their operation semantics.

## Popover interaction and presentation

- Use the native Vaadin Popover anchored to this component instance's Help
  button. Avoid document-global target lookup that could select another view's
  trigger. Keep the existing bundled `mdi:comment-question-outline` icon.
- Open on click, Enter or Space. Hover or merely tabbing onto `?` must not open
  long documentation or start fetching it.
- Prefer placement immediately below the trigger. Let the component adjust its
  position to available space; the surface must remain visibly associated with
  the button and entirely usable within the viewport.
- Opening Help must not expand the card or shift the page, tree or editor.
  Do not auto-scroll the page to a distant documentation block.
- Show a distinct theme-aware surface: border, internal spacing, restrained
  background difference and shadow. Match light/dark themes and visible focus.
  The documentation is informational; do not style the whole panel as an error
  or destructive warning.
- Treat 480–560 px as the desktop reading-width target, not a mobile minimum.
  Constrain width and height to available space, allow vertical scrolling inside
  the reading area, and avoid horizontal page overflow or clipped close actions.
  Keep the heading and close action readily accessible while reading long text.
- Use a labelled, keyboard-accessible non-modal Help surface. Provide meaningful
  heading/paragraph/list semantics and sensible focus entry. Support Tab and
  Shift+Tab. Do not impose an unrelated modal workflow on the page.
- Support all four approved close paths and focus return. If the trigger is
  removed by navigation, teardown or authorization loss, close the overlay
  without attempting to focus a stale element. Leave no orphan overlay.
- Help interactions themselves must have no key, selection, Preview, Commit or
  Apply effects. Independent explicit actions elsewhere retain their existing
  guards; the Help surface grants no operation authority.

## Structured content and lazy loading

Preserve the existing same-App Help delivery and its lazy-loading contract.
Fetch or load long documentation only after explicit opening. Do not put its
full text into the initial main bundle, initial page payload or hidden initial
DOM. Do not introduce an external documentation site, iframe, Markdown parser
or document service just to display these few sections.

Present the existing guidance as real headings and paragraphs/lists, including
key persistence/import, New Commits, Recovery Copies and Encrypted Files.
Preserve its meaning and reflect current behavior, including cancellable
discard of edited decrypted Results. Essential status, concise safety warnings
and destructive confirmation text remain visible in their operational context
when Help is closed; do not move them exclusively into the Popover.

Use a safe renderer for trusted bundled content. Do not introduce `unsafeHTML`
or interpolate arbitrary returned HTML. The architect may choose a small safe
section representation within the existing asset flow; this task does not
require a general documentation framework.

Loading, error and Retry must appear **inside the same anchored surface**.
Opening must give immediate local feedback, even while the asset is loading.
Reuse request/epoch freshness fences: close/reopen, Retry, delayed responses,
component removal and authorization changes must not reopen a closed panel or
populate a different instance. Preserve appropriate accessible status and
expanded-state feedback without announcing the entire document as an alert.

## Dependencies and task 18 deferral

Planning inspection found Vaadin dependencies pinned to **25.2.8**, Lit **3.3.3**,
esbuild **0.25.9** and `@mdi/js` **7.4.47**. `@vaadin/popover` is not currently a
declared dependency. These are baseline observations, not a new support or
security qualification.

The user explicitly accepted the existing versions and previously identified
risks, including the observed local Node **25.9.0**, Python **3.9.6** and the
recorded EOL/incomplete-security-check limitations, while deferring
[task 18](planned-3.3-dependency-updates.md). Keep that decision visible. Inspect
actual local, declared, locked and CI inputs before implementation rather than
assuming that these observed executable versions remain installed.

Qualify a compatible **OSS** Popover package against the existing Vaadin line:
official API/Lit integration, license, browser/runtime requirements, relevant
defects/advisories and required direct/transitive changes. Prefer the matching
qualified version where available; do not assume platform and npm versions are
interchangeable. Add only the required component and necessary reviewed lock
changes. Do not run broad `npm update`, upgrade shared host tools, reset caches
or perform a full local reinstall by default. Preserve independent CI `npm ci`.

The existing deferral does not establish that a newly added package is safe.
If the component cannot be integrated without a broader upgrade or materially
different support/security contract, present the concrete evidence and smallest
options before changing that boundary. Do not silently substitute a custom
popover, Tooltip, inline expansion or side drawer for the approved component.

## Invariants and non-goals

- Preserve existing key storage, provider/format, validation, active-key and
  semantic no-op behavior. Opening or closing Help never creates, imports,
  activates, downloads, reveals or deletes a key.
- Preserve file tracking/encryption intention, capability-conditioned Encrypt,
  lock icons, pending work, decrypted Results, dirty-discard confirmation,
  Cancel/Escape behavior and native Undo/Redo. Help dismissal must not dismiss
  or confirm a different operation dialog.
- Preserve auth/session/source freshness, mandatory secret cleanup, component
  teardown and current recovery rules. Moving markup must not remount editors,
  reset selections or invalidate state merely because Help changes.
- Preserve source refresh/tree selection/Include/Exclude behavior and existing
  disabled states. Disabled buttons must remain visibly disabled as required
  by workspace instructions.
- Keep History task 20 and dependency/toolchain task 18 separate. Add no key-use
  counters, inventory scans, persistent cache/index, broader History/Restore,
  crypto/backend redesign, live writes, Apply, restart or installation.

## Implementation map and references

Start with the existing implementation rather than rebuilding task 19:

- `ha-ops/frontend/src/ha-ops.js`: `HaOpsNativePreview.structureTemplate`,
  `encryptionTemplate`, `toggleEncryptionHelp`, Help properties/styles and
  lifecycle reset paths. Inspect the owning outer card before splitting it;
  produce sibling cards rather than nested duplicate frames.
- `ha-ops/app/static/encryption-help.txt`: current lazy documentation asset.
  Inspect its same-App serving path if the safe representation needs adjustment.
- `ha-ops/frontend/package.json` and `package-lock.json`: bounded component
  addition and reviewed resolution.
- `ha-ops/app/static/ha-ops.js` and any generated lazy assets: rebuild through
  the normal frontend build, never hand-edit generated output.
- `ha-ops/tests/test_native_ui.py`, `test_client_contract.py` and `TESTING.md`:
  affected lifecycle/rendering/contract proof and the documented normal-App
  browser workflow. Retain the strict visible-native-control guard, its narrow
  hidden file-picker allowance and current checkbox-binding regressions.
- [Vaadin Popover](https://vaadin.com/docs/latest/components/popover) and
  [dialogs and popovers](https://vaadin.com/docs/latest/building-apps/ui-basics/add-dialogs-popovers):
  authoritative component behavior. Verify the selected package's actual API;
  current documentation alone is not proof for every pinned version.
- [Release runner](release-runner.md), repository `AGENTS.md` and workspace
  instructions: audit, environment, verification, publication and cleanup rules.

The screenshots that motivated this task are temporary chat attachments. This
document records their relevant observations; execution must not depend on the
next agent finding those temporary files or private prior-agent audit folders.

## Acceptance and evidence

| Criterion | Required observable proof |
| --- | --- |
| Two distinct cards | Normal App before/after screenshots and DOM: Encryption Keys first, Tracked Structure second, equal-level headings, separate borders/gap, aligned contents and no duplicate heading. Check empty and populated key stores. |
| Correct ownership | Source actions, policy/source identity, grid and Include/Exclude remain in Tracked Structure; key operations and encryption warnings remain in Encryption Keys. Existing actions remain usable. |
| Immediate contextual Help | Click/Enter/Space opens the visibly distinct panel beside the exact `?`; heading and close action are obvious. Measure unchanged underlying card/tree/editor positions and unchanged page scroll. |
| Responsive rendering | Actual normal-App desktop and narrow viewport proof in light/dark themes; panel stays in the viewport, readable width, internal long-content scrolling, no horizontal overflow or clipped controls. Label browser emulation separately from physical-device proof. |
| Structured accessible reading | Inspect real heading/paragraph/list semantics, accessible name/trigger relationship, expanded state, keyboard focus/Tab order and visible focus. Do not treat styled plain-text headings as equivalent. |
| All close paths | Close button, repeated trigger, neutral outside click and Escape each dismiss Help with the specified focus return. Navigation/teardown closes it safely; no stale overlay or unrelated dialog action. |
| Lazy loading and recovery | Network/bundle/DOM proof of no initial long-content load; immediate loading surface on explicit open, local failure+Retry in that same surface, and successful recovery. Rapid close/reopen, stale success/error and Retry cannot reopen or contaminate another instance. |
| No operation side effects | Compare key/active-key state, selection, draft text and native history before/after Help interactions. Retain dirty encrypted Result confirmation/Cancel/Escape and mandatory auth-loss cleanup; no automatic managed-file write/Commit/Apply. |
| Bounded dependency addition | Record selected package/API/license/qualification and actual declaration/lock diff, build results and necessary transitive changes. Existing broad task 18 deferral remains explicit. |
| Delivery integrity | Map each row to exact checks and normal-App evidence on the reviewed snapshot. Run affected checks locally, normal frontend build and required readiness gates. Keep applicable exact-SHA CI/full release gates; do not claim a version or release before its actual artifacts and readbacks exist. |

Use focused behavior-based tests and real rendered proof. Add an early normal-App
checkpoint for the Popover anchor, visible surface and keyboard closure before
finishing the rest of the layout. Reuse unchanged key/backend/security evidence
where applicable, with an explicit scope justification. Avoid brittle source
literal assertions, weakened legacy-control guards, duplicated broad local
suites or a new browser/test harness when existing methods suffice.

## Execution and delivery boundary

1. Read the actual current instructions, backlog and this accepted contract.
   Preserve unrelated work and use the single existing checkout. Follow HA
   preflight and its chat-local snapshot rule; this UX work requires no live HA
   state changes. Start the new agent's own bounded runtime/audit as required.
2. Record the retained task 18 deferral, qualify the bounded Popover addition,
   inspect current state ownership and prepare the implementation/proof plan.
   Do not reopen the accepted product choices solely because the agent is new.
3. Implement and verify the early Popover checkpoint, then the two-card layout,
   structured lazy content and focused regressions as one coherent task.
4. Complete the required independent review, final build/readiness, task-owned
   cleanup and ordinary Git delivery under the current repository rules.
5. Keep **3.3.1** as the user-selected delivery target. Do not bump version files
   as part of recording this plan or alter released 3.3.0 notes/tags. At an
   authorized release, use the canonical complete runner and separate verified
   metadata/tag/Release sequence; a conflicting or reserved version requires a
   concrete decision, not an overwritten tag or silent renumbering.
6. Report the exact implementation/evidence/CI state and any remaining limits.
   Release and live HA installation are distinct operations. Preserve the wording
   and status of unrelated backlog items, including tasks 18–20.
