# Planned 3.1.0: selective editing prototype with CM6 and Vaadin

Status: IMPLEMENTED, pending 3.1.0 release. No release completion version or tag
is represented by this status. The original December 11 plan and December 25
update remain historical context; the December 26 addendum records current scope.
Decision date: December 11, 2026.
Delivery unit: a working, isolated UX prototype, with an explicit user review
before connecting editable drafts to production Save or Apply.

## Outcome and authority

Let the user assemble an intended file from live Home Assistant and Git,
selectively accept changes, edit arbitrary lines, and undo mistakes. Start with
two vertically stacked visible editors and three independently held documents.
The user explicitly accepted trying two panels and returning to three if the UX
is unsatisfactory. The surrounding UI should remain Vaadin to the maximum
practical extent; CM6 is the agreed specialized code-editing surface.

The current request commissions this detailed plan for a new executing agent.
It does not commission implementation by the planning agent, publish 3.1.0,
install dependencies now, or authorize deployment or live HA effects.
The executing agent must follow current repository/global intake and audit rules,
using this agreement without presenting settled product choices as new questions.
It must resolve any material change to this contract before implementing it.

3.1.0 is a planned target, not a released version or a version bump instruction.
Do not change config.yaml, create a release changelog section, or tag 3.1.0 merely
to record this plan. Reconcile the target with the actual release state at intake.
Backlog item 8, historical .storage Restore in 3.1, remains a separate task;
this plan does not incorporate, close, or silently reschedule it.

## Agreed decisions and proposed boundaries

| Classification | Decision |
| --- | --- |
| User agreed | Two visible editors, stacked vertically, optimized for phones. Three panels remain a possible revision after UX review. |
| User agreed | Upper editor is a read-only HA or Git snapshot; lower editor is the editable intended result. Switching the upper snapshot leaves the result intact. |
| User agreed | HA to Git starts the result from Git; Git to HA starts it from HA. Unaccepted differences preserve the initial target content. |
| User agreed | Accept a full version or a selected part, manually edit, and recover through Undo/Redo or accepting an original again. |
| User agreed | Linked scrolling and a left-side strip for scrolling the page. |
| User agreed | CM6 editor surfaces, with Vaadin controls; arbitrary line editing is required. |
| Prototype boundary | Exercise both directions and candidate review in an isolated fixture. No prototype draft reaches existing production Save/Apply endpoints. |
| Reversible initial defaults | One active file, in-memory draft, wrapping enabled, upper snapshot initially set to the direction's source. Proposed layout dimensions below are adjustable after evidence. |
| Qualification pending | Exact dependency pins, vertical MergeView feasibility, device compatibility, resource thresholds, and any semantic block adapter. |

## Five user stories

1. **Compare and start safely.** As a user choosing HA to Git or Git to HA,
   I can see the direction, file, snapshot identities and target-based result,
   so that doing nothing preserves the current target.
2. **Build the intended result.** As a user, I can accept a whole HA/Git version
   or a specific change/line range, then freely edit the result, so that I can
   combine selected parts without replacing unrelated content.
3. **Recover from mistakes.** As a user, I can undo and redo each acceptance or
   manual edit, or restore a specific original block, without losing the rest
   of my work or confusing a snapshot with the intended result.
4. **Work on a phone.** As a user on Android or iOS, I can read corresponding
   content, type, select, scroll editors together, and scroll the page through
   a separate left strip, including while the keyboard is open.
5. **Review before any effect.** As a user, I can inspect the exact candidate
   changes against the original target and learn whether inputs have changed.
   In the prototype, I can finish this review without changing Git or live HA.

## Screen and terminology

Use US English for the product UI and documentation. Adapt to the existing HA
Ops theme, ingress base URL handling, typography, focus treatment and MDI icons.
Use a page section, not a narrow modal containing nested full-height editors.

Example: HA to Git, file homeassistant/automations.yaml.

```text
HA to Git                                  Prototype
homeassistant/automations.yaml

Compare snapshot  [ Home Assistant v ]
Read-only snapshot · captured …
[Use this Version]
    +-----------------------------------------+
    | Read-only code                         |
    +-----------------------------------------+

[Previous change] [Next change] [Accept change]
[Accept selected lines]       [Linked scrolling: on]

Result for Git                              Modified
[Undo] [Redo] [Use HA Version] [Use Git Version]
    +-----------------------------------------+
    | Editable intended result               |
    +-----------------------------------------+

[Review intended changes] [Discard draft]
Prototype only: reviewing does not save or apply changes.
```

The upper select contains exactly Home Assistant and Git, with consistent labels
elsewhere. Always show the canonical path and direction; do not make color or
an arrow the sole explanation. Snapshot labels must distinguish captured content
from current, freshly verified live state. Display time in the user's locale.
Do not expose internal ticket/hash terminology as the primary instruction.

The result heading always names the eventual destination, never labels a draft
as the actual current HA/Git version. Show Modified, Unchanged, Stale inputs,
Unsupported file, or Read failed as applicable. A whole-file match can say
Matches HA snapshot or Matches Git snapshot; mixed/manual content must not be
presented as wholly sourced from one side.

Use native Vaadin OSS Select, Button, Checkbox, Badge, Confirm Dialog and existing
status/message patterns. Add Notification only if justified; do not introduce a
new control dependency just to show a plain status message. Buttons acting on
code ranges are Vaadin controls outside CM6, not legacy HTML or the built-in
MergeView arrow buttons. Label icon buttons accessibly. Disabled buttons have a
pale gray background, muted text and muted border, as required by the repository.

On narrow widths, wrap action groups rather than horizontally clipping controls.
Keep both editors full code width after an initial proposed 28 CSS px left page
scroll strip, outside every editor/gutter. That strip must actually accept page
scroll gestures. Initial editor height is approximately 180–240 CSS px, tuned by
phone tests; do not set each editor to a full viewport height. Do not trap page
scroll, selection handles or keyboard viewport resize. With the keyboard open,
keep the edited line reachable and avoid jumping the entire page on every linked
scroll update. Use the same vertical order on desktop for this prototype.

## Document model and state transitions

Maintain immutable HA snapshot H, immutable Git snapshot G, and mutable result R.
Maintain file identity, direction, snapshot generation, capture metadata and a
request generation separate from the selected upper source. Track byte encoding,
line endings, BOM and final newline explicitly; displayed text is not an implicit
normalization instruction. The prototype admits losslessly representable UTF-8
text. Reject unsupported encodings and mixed line endings with an explanation
rather than silently rewriting bytes. Preserve supported LF/CRLF, BOM and final
newline through a documented round-trip policy and tests.

| Event | Required transition |
| --- | --- |
| Open HA to Git | Upper=H; R=G; clean history; no effect outside draft. |
| Open Git to HA | Upper=G; R=H; clean history; no effect outside draft. |
| Change upper snapshot | Switch H/G only; keep R, Undo/Redo, provenance, dirty status and a corresponding scroll anchor. |
| Accept full version | Replace R with that immutable snapshot in one isolated undoable transaction. If already identical, make no empty history event. |
| Accept change/range | Replace only the explicitly shown, unambiguously mapped target range. Unrelated R text survives. |
| Type/paste/cut | Edit R; use CM6 history grouping, preserve composition, and update comparison/provenance. |
| Undo/Redo | Restore text and associated acceptance/provenance effects together. Pure comparison/view changes are not text history. |
| Review | Freeze an identified R revision for candidate comparison; later editing invalidates that review. |
| Switch file/direction or refresh snapshots | Warn before discarding a dirty draft; offer Stay or Discard and continue. Never silently reinitialize it. |
| Snapshot becomes stale | Keep the user's text readable and copyable; mark stale and block accepted review authority until explicitly rebuilt. |
| Read failure | Show Retry; release read-only busy UI on both success and failure. Do not classify a failed read as an uncertain write. |
| Close/reload | Prototype is in-memory only; use available navigation protection for dirty drafts and clearly disclose that reload can lose them. No claim of guaranteed mobile unload prompts or crash recovery. |

Do not persist configuration content into localStorage, browser analytics, logs,
URLs or Git. A lost session cannot resume approvals. Use synthetic fixtures for
public screenshots and reports. Opening the prototype, switching snapshots and
editing must not alter production file selections or existing review tokens.

## Acceptance operations and accidental edits

Use CM6 history, not a second hand-written undo stack. Each Use Version, Accept
Change and Accept Selected Lines is a single isolated history event, distinct
from typing before and after it. Use isolateHistory; include acceptance-origin
state through supported history effects such as invertedEffects where needed.
An edit after Undo follows ordinary redo invalidation; source switching alone
must preserve Redo. Never rebuild EditorState for a toolbar update or snapshot
switch and accidentally reset result history.

Normal recovery: Undo the unwanted edit. If other wanted edits followed it,
select the affected change and accept its HA/Git original again; this action
itself is undoable. Whole-version buttons reset the whole result and are not
labelled as restoring only a block. Before replacing an already edited result,
use Vaadin confirmation that names the full-file effect; Cancel changes nothing,
Confirm is one undoable event, and Undo preserves the prior editing session.

A diff hunk is not necessarily a whole function or YAML/JSON object. Support
whole changed hunks and explicitly selected line ranges in the prototype.
Copy only when the corresponding replacement/insertion range in R is known;
show its extent before acceptance. For unmappable manual changes, refuse the
ambiguous copy with a useful message; the user can narrow the range or edit R.
Never guess by equal text, nearest line number or object name.

Demonstrate the user's whole-object/function use case with a structured fixture.
Automatic semantic selection is a conditional enhancement: qualify existing
language parsers first, and add an adapter only if it can identify boundaries
and an unambiguous destination. Otherwise record automatic semantic selection
as deferred; do not claim hunk selection implements it. Arbitrary manual text
editing and explicit range selection remain required.

## Linked scrolling contract

Both visible editors have independent vertical scroll containers; the page has
its own scroll space. Scrolling either editor should bring the corresponding
content into the other editor. Use a logical text anchor and mapped diff range,
including the offset within a wrapped line where practical. Equal pixel offsets
or equal percentages of total height do not satisfy the contract.

Account for insertions, deletions, empty files, long wrapped lines, uneven line
heights, manual edits, font/layout changes, source switching, beginning/end of
file and keyboard resize. A deleted/inserted-only region has no exact counterpart:
anchor to an explicitly chosen adjacent boundary without oscillation or invented
text correspondence. Add feedback-loop suppression and coalesce measurements.
A linked update must not focus the other editor, change selection, move the
caret or terminate IME composition. Preserve user momentum as far as the browser
allows; do not call focus on scroll.

Expose a Vaadin Linked scrolling checkbox, initially checked, for temporary
independent inspection. Re-enabling synchronizes from the most recently actively
scrolled pane. A failed or ambiguous mapping must degrade visibly, not trap the
page or silently claim exact alignment. Test corresponding text after settling,
not merely identical scrollTop values.

## Reuse decision and technical investigation

The agreed foundation is CM6. The executing architect must qualify exact package
versions and remaining integration boundaries before dependency installation.
The earlier comparison is evidence, not a claim that a finished adapter exists.
Research candidates observed during the discussion were @codemirror/view 6.44.3,
@codemirror/merge 6.13.0 and @codemirror/commands 6.11.2 (MIT). These are research
observations, not an approved installation set: resolve compatible state/language
packages and exact pins together, then record the actual tested lockfile.

| Candidate/facility | Reuse decision and limitation |
| --- | --- |
| Native Git diff/patch/check | Authoritative candidate review and eventual operation verification. Reuse existing Git facilities rather than create a parallel application diff engine. |
| CM6 EditorView, state, commands/history | Reuse editing, readonly behavior, selection, transactions, Undo/Redo and supported change mapping. |
| CM6 MergeView | First investigate as a ready two-document comparison. Its default layout is side by side; orientation a-b/b-a changes order, not stacked layout. |
| CM6 merge decorations/chunk facilities | Reuse supported public facilities if feasible. Any local comparison is presentation-only; it cannot authorize Git/live effects. Architect must explain and qualify any needed exception to the native-Git reuse rule. |
| CM5 Merge | Closer ready-made three-editor support, but this advantage is less relevant with two panels; authors identify CM6 as more mobile-friendly. Not selected. |
| Vaadin OSS | All product controls and status UI. Text Area lacks the required code comparison/editor behavior; wrapping CM6 is the explicitly agreed specialized exception. |
| Existing Vaadin CodeMirror add-ons | Directory presence is not qualification. The old experimental wrapper found during research is not an acceptable modern CM6 integration on its own. |

First prove stacked MergeView with each pane independently scrollable, wrapped
lines and controls disabled/replaced by Vaadin. Do not infer success from flex
CSS alone. If built-in alignment/measurement assumes side-by-side geometry,
record the exact obstacle and the smallest adapter. Prefer supported CM6 APIs;
do not fork the library, import private internals or silently replace it with a
home-grown diff engine. A material architecture change returns for agreement.

Keep the document/session model independent of editor layout so a third read-only
panel can be added later without changing H/G/R semantics or candidate identity.
Do not implement that third panel or a second maintained UI now.

Theme CM6 from the existing HA Ops/Vaadin theme tokens for background, text,
selection, focus, errors and contrast. Test Shadow DOM/root configuration,
attach/detach, hidden-to-visible refresh and ingress. Bundle exact qualified
packages and their lockfile; no runtime CDN, fonts or external code requests.
Use existing Lit/esbuild tooling; no Java Flow server, React rewrite, or commercial
Vaadin dependency. Report added packages, licenses and measured bundle delta.

## Baseline and integration map

At planning inspection, config.yaml identifies 3.0.19; no CM packages are in
ha-ops/frontend/package.json. The frontend is Lit 3.3.3 with Vaadin OSS 25.2.8
and esbuild. Re-read actual versions and source at implementation intake.

Start inspection at:

- ha-ops/frontend/src/ha-ops.js: Change List, file diff loading, direction and
  review state; native-preview-file currently returns a patch/metadata display,
  not a pair of full editable snapshot documents.
- ha-ops/frontend/package.json and its existing lockfile: dependency/build boundary.
- ha-ops/app/native_preview.py and server.py: authenticated preview identity,
  eligible-path reads, bounded responses, stale errors and existing route wiring.
- ha-ops/app/native_workflow.py, native_save.py and native_apply.py: existing
  authorization, review, index ownership and write/recovery boundaries.
- TESTING.md, dev/check_env.py, dev/test_runner.py and
  ha-ops/tests/browser/README.md: existing fixture and verification entrypoints.

Create a small editor/session component rather than embedding all editor state
into the current large UI module. Keep DOM/editor updates separate from session
identity. Abort obsolete requests and reject late results using generation,
file, direction and snapshot identity; canceled old loads must not replace R.

Prefer synthetic document fixtures in the existing isolated browser stand for
the first end-to-end checkpoint. If actual HA Ops snapshot loading is added,
make it authenticated, read-only, scoped to the current eligible Preview and
bound to immutable identities. Read full content from validated sources, never
reconstruct full files from a displayed patch. Enforce existing path, symlink,
policy, protected-content and resource limits server-side before returning data.
No arbitrary path reader, secret-file browser, index mutation or new live route
is justified by the prototype. Never silently truncate an editable document.

Initially support regular text modifications present on both sides. Show clear
unsupported reasons for binary/oversized/non-lossless input, additions/deletions,
renames, symlinks, conflicts and metadata-only changes; retain the existing safe
whole-file UI outside the prototype. A draft does not implicitly accept mode,
owner, group or parent-directory changes. Protected/generated .storage content
and registry integrity are not made editable merely because JSON parses.

The older ha-ops/docs/hunk-selection-todo.md assumes service branches, private
indexes and no client-authored final text. Those assumptions do not define this
prototype. Use current native architecture and the user's explicit manual-edit
requirement. Do not revive old branches/indexes or legacy execution paths.

## Candidate review and future effect boundary

The prototype review compares the original target snapshot T against exact R.
Use native Git to produce a read-only candidate diff in App-owned disposable
scratch, without touching the ordinary index or live mounts. Show path,
direction, content changes, newline/encoding decisions and validation errors.
A result identical to T is a visible no-op. Invalid YAML/JSON can remain in the
editable draft, but must be clearly invalid and cannot receive a valid candidate
review. Syntax success does not establish semantic HA validity. Reuse the existing
format-aware validation policy, including HA YAML tags/templates where supported;
a generic parser must not reject valid HA syntax or claim to validate included
files from an isolated text buffer. Separate parsing errors from unavailable
semantic validation and show the distinction.

Do not send R through an existing file-level review token as if it were the
original source file. Bind candidate identity to T, H, G, direction, path,
metadata policy, R revision and exact resulting bytes. Any stale review response
must be discarded. Prototype completion ends at a clearly labelled reviewed
draft, with Save/Apply absent or disabled and an explanation.

Production candidate Save/Apply is a subsequent explicitly agreed stage. It
must preserve existing backups, validation, source/scope freshness, ordinary
index ownership, locks, uncertain-write recovery and exact confirmation. Before
activation, specify which independent target edits can be preserved by native
Git patch applicability and which changes invalidate review; never overwrite the
whole latest target just because the user edited a whole-file draft. No command
queue, reconnect, refresh or upgrade may replay an approval or effect.

## Mobile qualification and evidence already collected

Prior browser probes used official CodeMirror demos in desktop Chromium with
approximately 340 px editor widths, synthetic 400-line text, changed lengths
and wrapping. They did not use physical phones or their keyboards.

- CM5 5.65.21 stacked layout: align mode moved panes together but did not retain
  corresponding content in the probe. Chunk-interpolated mode was closer, with
  a one-line discrepancy in one tested position. This is a probe of an adapted
  layout, not proof of an upstream CM5 defect.
- CM5 block/full replacement Undo/Redo passed in that desktop probe.
- Official CM6 demo: three standalone stacked editors rendered; full replacement,
  manual edit, two Undo and two Redo restored the expected text. No three-pane
  linked-scroll adapter or physical mobile input was tested.
- None of this proves the final stacked two-pane integration.

Known upstream issues checked December 11, 2026 must be rechecked for the exact
qualified version, including comments and fixes:

- Android issue 1816: long-text selection-handle behavior; partial fixes and
  remaining whole-document selection / Firefox scrolling reports.
- iOS issue 1780: keyboard-created paragraph text loss, including remaining
  focus/measurement cases after partial fixes. Reported keyboards include
  WeChat dictation; do not describe it as universal iOS input failure.

Require actual Android Chrome/Gboard and iOS Safari/Apple keyboard testing,
including Cyrillic/Latin entry, composition, autocorrect, multiline paste,
selection handles, delete/Enter, dictation where available, Undo/Redo and virtual
keyboard show/hide. Record device, OS, browser, keyboard, exact dependency
versions and result. Test an HA Companion WebView too if that is the user's
intended entry surface; desktop emulation is not a substitute. Include the known
issue reproductions on available relevant platforms and label unavailable ones.

No claim of production mobile readiness is permitted without device evidence.
A relevant reachable unresolved text-loss defect blocks production approval.
Do not silently patch upstream or call a desktop test a mobile pass. If physical
access is unavailable, deliver the working prototype plus a precise manual test
script and record mobile qualification as BLOCKED, asking for that evidence only
when needed. Missing device access does not prevent independent local work.

## Acceptance and verification matrix

| Area | Observable acceptance / proof |
| --- | --- |
| Initial state | Both directions initialize R from the target; no-op review contains no changes. |
| Snapshot choice | Switching H/G preserves exact R, dirty state, selection as applicable, and Undo/Redo; late reads cannot overwrite another session. |
| Mixed result | Fixture accepts one insertion, one deletion and one replacement from a source while retaining target-only text, then accepts a range from the other snapshot and manually edits it. Exact final bytes match expectation. |
| Recovery | Each acceptance is one undo event; full replacement confirmation Cancel is inert; Undo/Redo restore text and origin; editing after Undo invalidates only the appropriate redo branch. |
| Copy ambiguity | After overlapping manual edits, an unmappable copy refuses without text loss. Empty target ranges and final-line operations are explicit. |
| Structure | Whole JSON/YAML object or function selected and copied with documented boundaries; automatic semantic selection is either qualified or explicitly deferred. |
| Scrolling | Wheel, keyboard and touch from either pane track corresponding text through insertions/deletions/wrap; no feedback loop, focus change or page trap; unlink/relink works. |
| Responsive UI | At 360/390/430 CSS px and desktop, both editors are vertically stacked; all Vaadin controls are usable; the left strip scrolls the page; keyboard resize leaves edits reachable. |
| Input | Actual device evidence for the mobile matrix above, including the upstream reproductions or an explicitly recorded gap. |
| Byte preservation | LF/CRLF, BOM policy, empty file, Cyrillic, emoji, tabs and absent final newline round-trip; unsupported/mixed input is refused explicitly. |
| Freshness | Source/target identity or scope change flags stale without destroying R. Late review response cannot validate a new R revision. |
| Read errors | Auth refusal, timeout, invalid response and stale preview show actionable errors; Retry is possible; no persistent busy or write-recovery fence is invented. |
| Safety | Opening/editing/reviewing leaves ordinary Git index, refs, live file bytes/modes and production approval state unchanged; no secret contents reach telemetry or browser persistence. |
| Resource behavior | Lazy single-file loading, bounded document/history/diff memory, cancelable requests and detached-editor cleanup. No silent truncation; unsupported limits have visible reasons. |
| Review | Native Git diff corresponds to exact T -> R; invalid syntax cannot receive valid review; no Save/Apply route consumes prototype data. |
| Layout evolution | Session/model API holds H/G/R independently; adding a third view would not require changing result identity or source semantics. No third view is shipped now. |

Use existing test harnesses and focused affected tests rather than introducing a
parallel framework. Extend TESTING.md when implementation adds durable checks.
Unit tests should prove session/history/range/freshness behavior; real Git fixture
tests should prove candidate diff and no-effect boundaries. Render actual Vaadin
controls with CM6 through Shared Playwright MCP, inspect DOM/screenshots and
exercise the actual feature route; stub-only UI tests are insufficient.

Measure initial load, typing/acceptance responsiveness, scroll stability, memory
and bundle delta on representative HA configuration files, a long wrapped-line
case and a larger admitted file. Propose limits from those measurements and the
existing native limits before declaring readiness; arbitrary new file caps are
not established requirements. Dispose observers, editor instances, queued tasks
and owned scratch; bound Undo history without evicting an active dirty draft
silently. Record history retention behavior and user-visible limits.

## Implementation sequence for the next agent

1. **Re-establish context.** Read current AGENTS.md, Backlog.md, this document,
   compatibility preflight and current TESTING.md. Check status and preserve
   unfinished work before any branch switch. Reuse this chat's evidence only
   when exact versions and scope apply. No new checkout or linked worktree.
2. **Qualify reuse and architecture.** Under the required full audit, confirm CM6
   versions/licenses/mobile issue status and vertical MergeView feasibility.
   Record the smallest justified adapter and present any material change.
3. **Early vertical end-to-end checkpoint.** In the existing isolated browser
   stand, render two stacked CM6 panes with actual Vaadin controls, a switchable
   upper H/G snapshot, target-based R, one accepted change and Undo/Redo.
   Exercise linked scrolling before broad backend integration.
4. **Complete editing behavior.** Add range acceptance, full-version recovery,
   provenance/history, wrapping/page-scroll strip, loading/error/stale states
   and request generation fencing. Prove the mixed-content fixtures.
5. **Add prototype candidate review.** Reuse native Git and existing authenticated
   fixture boundaries. Prove no production Save/Apply reachability or effects.
6. **Independent verification and UX review.** Run affected tests, rendered desktop
   and narrow-width flows, and actual mobile matrix. Deliver a short demo and
   evidence tied to the exact candidate. Ask the user whether two panes suffice.
   If not, revise the view to three; do not defend the prototype by removing the
   user's selection/recovery requirements.
7. **Deliver only the agreed stage.** Keep status PLANNED until implementation
   and evidence justify updating it under repository rules. Normal verified
   branch delivery follows standing merge/push/check/cleanup authorization;
   release metadata/tag/publication and live installation retain their separate
   authorization. No production draft-to-effect integration is inferred from
   UX acceptance alone.

The final implementation handoff must list changed paths, exact commit and
qualified dependencies, which behavior was executed, physical-device evidence,
known defects, custom adapter code and why ready APIs were insufficient, measured
costs, deferred semantic selection/production wiring, and the user's two-vs-three
panel verdict. Never replace missing evidence with a test count.

## Primary research references

Checked during the December 11, 2026 discussion; recheck affected facts at intake.
Repositories moved from GitHub to code.haverbeke.berlin; an archived GitHub mirror
alone does not establish abandonment.

- [CM6 MergeView and public API](https://codemirror.net/docs/ref/#merge.MergeView)
- [CM6 history](https://codemirror.net/docs/ref/#commands.history)
- [Current MergeView source](https://code.haverbeke.berlin/codemirror/merge/src/branch/main/src/mergeview.ts)
- [Current history source](https://code.haverbeke.berlin/codemirror/commands/src/branch/main/src/history.ts)
- [Android issue 1816](https://code.haverbeke.berlin/codemirror/dev/issues/1816)
- [iOS issue 1780](https://code.haverbeke.berlin/codemirror/dev/issues/1780)
- [CM5 maintenance/mobile guidance](https://github.com/codemirror/codemirror5#readme)
- [Vaadin OSS component catalog](https://vaadin.com/docs/latest/components)
- [Vaadin third-party Web Component integration](https://vaadin.com/docs/latest/flow/component-internals/web-components)
- [Git diff](https://git-scm.com/docs/git-diff)
- [Git apply](https://git-scm.com/docs/git-apply)
- [Git three-way merge inputs](https://git-scm.com/docs/git-merge-file)
- [JetBrains editable diff views](https://www.jetbrains.com/help/idea/differences-viewer.html)
- [VS Code separate merge result](https://code.visualstudio.com/docs/sourcecontrol/merge-conflicts)
- [Beyond Compare source/output distinction](https://www.scootersoftware.com/v5help/viewtextmerge.html)


## Current accepted behavior and implementation update — 2026-12-25

The original plan and status above record the December 11 intake; they remain
historical context. Subsequent user-approved work integrated eligible ordinary
text Results into normal native Commit/Apply with the existing validation,
confirmation, metadata, backup and recovery gates. Result is the sole candidate
content preview. Unsupported text/metadata cases keep qualified whole-file
handling; this does not add partial `.storage` editing or historical Restore.
Existing qualified whole-file `.storage` Apply and separately planned historical
Restore in Backlog item 8 retain their own contracts.

Inspection is independent of operation selection. An unchecked file may expand,
Reload File and Edit Result. Checking/unchecking keeps its exact open component,
Result, selection and native history. A successful explicit Include Change or
Include All Changes checks that file; failed/no-op/stale actions do not. An actual
mutation that returns exact Result bytes/policy to the comparison target unchecks
it, while manual residue prevents a false clean state. Typing or Redo that makes a
draft dirty does not undo manual exclusion. Generic layout/loading events never
select. Only checked current/cached Results enter native operation preparation.
One editor is mounted, with view-free per-direction history on switching.

The implemented contour is verified through focused native/frontend contracts and
normal-App desktop/mobile-browser checks. Physical Android/iOS keyboard testing is
user-owned and deferred; no physical qualification or universal device readiness
is claimed. Keep the upstream text-loss risks and manual device matrix above for
that later work. This update does not announce a 3.1.0 release, tag, publication,
live installation or completion of unrelated backlog work.

## Current accepted implementation and pending release — 2026-12-26

Backlog items 14 and 8 are implemented, pending 3.1.0 release. The CM6/Vaadin
Result workflow now includes the storage work delivered in commits `280da99` and
`cdf884e`. The original prototype-only
boundary and December 25 exclusion of partial storage/history describe their
respective earlier scopes. Subsequent accepted work adds eligible strict-JSON
storage Results to native Commit/Apply while retaining one editor, unchecked
inspection, explicit inclusion and existing confirmation/metadata/backup gates.
Historical eligible storage Restore remains a distinct exact operation: reachable
commit, raw bytes/existence and same-commit file/required-parent metadata, not a
partial historical Result. Outer ancestors are immutable witnesses; differing
historical attributes refuse before Stop.

Storage Apply and historical Restore share the existing private whole-tree
Snapshot and recovery engine. Stop precedes the Snapshot and write; any selected
file or parent drift while stopping invalidates Review. Exact intended output is
checked while stopped, followed by configuration validation and Start/Core
readiness. Core may migrate or replace files after Start, so no post-Start byte
invariant is imposed. Technical checks do not prove component behavior: the user
checks configuration/components and freshly confirms acceptance before Snapshot
disposal. This completion reuses the shared native confirmation machinery, with
no component API probes/adapters or added WebSocket dependency.

Independent durable lifecycle attempts distinguish settled returned errors from
unknown requests. Reconnect, reload or process restart never replays an approval,
write, Stop or Start. Unknown lifecycle and failed configuration/readiness cannot
be cleared by manual acceptance. Explicit whole-tree Roll Back leaves Core
stopped; a separate freshly confirmed Start, technical readiness and manual
acceptance complete recovery.

The [December qualification](native-mvp-lab-qualification.md#storage-apply-and-historical-restore--december-26-2026)
records local real-Git proofs, normal-App desktop/narrow Shared Playwright checks
and separate installed Lab evidence with its limits. Operator fixture component
readback is test evidence, not a product adapter. Physical Android/iOS and keyboard
qualification remain explicitly user-deferred; no physical-device pass or
universal mobile readiness is claimed. Implementation status is not a release,
tag, publication or live installation claim. The original stories, acceptance
matrix and dated updates above remain preserved.
