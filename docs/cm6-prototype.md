# Proposed / Result editor and synthetic harness

Open an owned `ha-ops/dev_harness.py --root <owned-child> --port 0 --print-json`
stand at its printed ingress URL plus `#cm6-prototype`. The real App bundle probes
the harness capability before loading the separate editor asset. Successful
prototype entry opens no native-workflow socket. Production returns 404 for
fixture read/review/scenario routes. The separate editor asset is shared with the
normal native Changes workflow described below.

Normal HA Ops Changes uses current native Preview evidence for existing regular
ordinary YAML/JSON files admitted by CM6 (64KiB / 4,096 lines). Full H/G snapshots
come from bounded, no-symlink native reads and Git blobs, tied to the exact current
Preview ticket, source, scope, index, version, generation and content identity.
Other eligible native files retain explicit whole-file selection and their
existing lifecycle restrictions. A selected CM6 file contributes its exact Result;
an unchanged Result is a content no-op and never substitutes the source version.

Commit and Apply internally prepare an immutable native review of the selected
Results and whole-file choices. Syntax validation reports only the affected path
and bounded line/column; it never resolves HA include/secret tags. Native Save
stages the exact reviewed Result blob without writing source mounts. Native Apply
uses the native Git patch from the original live target to Result. Reload File refreshes only the current file through a fresh native per-file
proof under the original Preview ticket. Other files retain their frozen evidence.
Source/index/scope/generation/version changes still require a fresh Preview.
Source-only Reload preserves Result and native history; compatible target changes
use the existing rebase, while overlaps preserve the draft and require explicit
Clean All Changes to the latest loaded pair. A further file mutation invalidates
the per-file proof; no whole-file replacement of newer content occurs. Both retain native ownership, source/index/scope freshness,
one-shot confirmation, metadata/parent approvals and recovery. Acknowledge is
available only for the current Apply review's missing/stale backup warning;
unavailable backups refuse. Editing, Undo, selection or review invalidation clears
associated consent. Commit retains its existing actual Git publication semantics.

Only one native CM6 component is mounted. Closed drafts keep view-free native state/history. Unchecking leaves an open
editor intact and excludes its draft from operations. After success, only the
processed cached drafts are cleared. The fixture hash routes below remain isolated
and never grant native operation authority.

The tracked `#file-preview` route keeps the actual HA Ops App chrome on the
verified synthetic harness and inserts its Changes file controller. Other App
sections are inert; its normal read-only/synthetic socket has no production
workflow authority. No temporary script injection or bundle replacement is used.
Only two fixed descriptors are readable: `universal.yaml` (`universal`) and
`fixture.yaml` (`representative`). Reload uses the active snapshot case.

Files initially are unchecked and closed. Independent disclosure permits loading,
Reload and editing without operation selection. Checking/unchecking preserves the
same open editor, exact Result, byte policy, text selection and Undo/Redo.
Successful explicit Include Change/Include All checks its file; an actual mutation
returning exact Result to target unchecks it. Manual residue keeps it dirty, and
typing/Redo does not recheck a manually excluded draft. Generic refresh/layout and
failed/no-op Include never select. Closing/switching, rather than unchecking,
suspends/destroys the view while retaining per-direction native state. Reopening
rebinds callbacks/refusal delivery; stale read/import completions cannot reopen an
old file or close the new one. Filename text stays selectable.

`getSelectedIntentions()` on the file controller derives an immutable memory-only
envelope from current selection and current/cached serialized R at call time.
Unchecked dirty files are absent. Selected never-opened files are explicitly
unloaded; loaded results remain unreviewed or conflicted, never Apply/Save tokens.
Late reads cannot reopen collapsed or replaced files or add them back to that envelope.

**Wrap Lines**, immediately left of **Reload File**, defaults on and is shared
across files. It controls both paired text and the real native editor/deleted
original. Off uses real horizontal content extent and one-line rows; on restores
shared measured wrapping. Neither preference changes YAML, revision, selection,
comparison authority or history. The file shell shows the ordinary HA → Git
context; the standalone prototype retains its Direction selector for both-way
qualification.

The single `universal.yaml` example contains independent source replacements,
insertions/removals, retained target material, Cyrillic/emoji and wrapping. The
only selector is Direction. HA → Git starts from Git; Git → HA starts from HA.
Proposed always displays the full original target-to-source changes, including
accepted additions and removals. Accepted parts retain their signs and code, with
fainter red/green backgrounds derived from the exact current draft. Result displays
target-to-exact-draft changes, including manual edits. Both are read-only paired
display projections derived from certified public CM6 changes. Every real target
line has the same row in both panes; real added text occupies shared insertion
slots, with explicitly unnumbered blank alignment cells on the other side. Target
gutters never number a button, inserted line or alignment cell. Display documents
are disposable presentation state and never become the authoritative result or
candidate review input.

Each attached pane caption identifies its direction-dependent origin/destination:
**Proposed: From Live HA version** / **Result: To be committed to Git**, or
**Proposed: From Git version** / **Result: To be applied to live HA**. Each caption
is a full-width theme-tinted strip below the controls, directly against its editor
border. It stays visible during internal code scrolling, including **Edit Result**.
The unframed action rows have vertical spacing, and the Result group starts after
a 20px gap. When all actions fit, their intrinsic widths share a baseline and the
entire three-action group is rightmost, with Edit Result immediately before it.
Otherwise all three actions move to separate right-aligned rows; Edit Result
stays right on the preceding row. The comparison fills the card's inner width
apart from a 24px left lane for scrolling the page.
Headers contain native
Vaadin **Previous Change**, **Next Change** and **Include Change** / **Exclude Change**. These
controls sit outside the editor scrollers
and consume no code-row height. Navigation clamps at the first/last block and can reveal an inactive single block.
It reaches every precise block, including
multiple owners on one line, and reveals its stable target anchor. A code click
selects its exact owner where distinguishable; ambiguous clicks retain a valid
owner or select deterministically without changing text. The block summary is omitted; genuine comparison refusals remain visible in a
dedicated alert. A continuous
geometry-neutral gray outer frame plus precise
underlined spans distinguish selection. Transfers use the existing certified model
as one native history transaction; inactive pane transfers stay disabled until
explicit code selection or Previous/Next navigation. This prevents a repeated Enter
from applying a different unseen source block after a move.

An inverse partitions accepted source ownership from unrelated manual changes;
uncertifiable coalesced overlaps refuse. Old callbacks cannot choose a newer block.

**Edit Result** sits in the Result header and replaces its display with the one
real editable result; two panes remain visible. Native CM6 unified comparison
keeps green current changes and red, uneditable original target widgets. The
number/sign/text allocation remains 40/44/62px, with target-reference numbers
and unnumbered inserted lines. Toggling preserves logical context, exact intra-row pixel offset for mapped text,
and native selection/history; display configuration adds no document or history event. Its
retained EditorState owns text, selection and native Undo/Redo,
including when editing is hidden. Presentation views never authorize candidate
bytes or mutate the result through their original-document controls. Linked
scrolling in display mode follows a shared row key and offset within the row from
either pane.
Both panes use the same measured maximum row height for legitimate changes and
wrapping, including insertion/deletion slots and EOF. Public CM6 inline replacement
widgets retain newline boundaries and viewport virtualization; no private spacer
algorithm or documentTop comparison is used. Width/font changes clear both display
height maps, preserving logical anchors, the real draft and review. Measurements
read natural inner text height, so imposed common heights do not inflate successive
passes. Work is generation-fenced and limited to three settling passes; only
current bounded row caches survive. Empty, populated and editable viewports use one
responsive height variable. Unlink preserves each pane's independent anchor;
relink adopts the last human-scrolled pane. **Linked Scrolling** stays available
in Edit Result. Its certified target/result adapter synchronizes corresponding
logical lines from either leader; deleted original or source-only regions snap
to the deterministic nearest real result boundary. Native deletion/wrap geometry
can differ in pixels from paired rows. It never makes deleted text editable or
grants copy authority. If bounded comparison is imprecise, scrolling falls back
to a clamped logical line only; comparison refusal remains visible and the
real editable draft/history stays synchronized. No fallback authorizes a transfer
or certifies a comparison. The edit original follows the effective historical target
through Clean, Undo and Reload; latest-read conflict fences remain unchanged.
Native CM6 folds original deletion blocks larger than 2,000 lines behind its
explicit more-lines expansion. Full original text remains available; this is
comparison presentation only. The number gutter marks the first target line for
such folded blocks rather than inventing labels across hidden context.
The left strip scrolls the page. Physical phone/keyboard qualification is user-deferred; browser emulation fulfills this delivery’s agreed layout checks.

**Reload File** always reads only this example. Compatible source-only changes
preserve the exact result state and history. Disjoint target changes receive a
certified rebase with an explicit new history baseline. Source evolution is checked
against accepted/manual regions even when the target stayed identical. Any overlap,
imprecise mapping, conflicting zero-width boundary or byte-policy ambiguity retains
the exact result/history and records conflict outside YAML. The newest successfully
validated pair is cached separately. Review and ambiguous moves remain blocked.
A late response cannot overwrite edits made during the request.

**Include All Changes** preflights every pending source part against the same draft
and includes them in one native history transaction. Disjoint manual edits remain;
a genuine overlap refuses the whole operation. One Undo reverses the bulk action.

**Clean All Changes** is the sole clear/reset control. Confirmation clears both
accepted and manual changes to the latest successfully loaded target, including a
cached conflict pair, without an implicit read. One native Undo restores the whole
pre-Clean draft, byte policy and historical comparison context. Latest successful
read knowledge never rewinds: a recovered historical target remains fenced from
Review/transfers, while certified compatible source-only evolution can be adopted.
Consent binds session, revision, latest identity, direction and request generation;
newer edits or reads require another confirmation. Cancel is inert.

Clean direction changes are immediate. Dirty/conflicted direction changes use the
separate **Change Direction?** confirmation with **Discard draft and switch**. It
explicitly discards that draft and its history and starts the other direction;
this operation does not promise Undo. Cancel preserves the original direction,
draft and history. Edits made while confirming reject the stale switch.
Dirty drafts request the browser's available beforeunload protection. All draft
state is memory-only; mobile/crash recovery is not guaranteed.

For deterministic Reload testing, the harness owner may POST exact JSON
`{"scenario":"independent"}` to `__dev_harness__/cm6-scenario` on that owned ingress
base. Allowed scenarios are `baseline`, `independent` (fresh target elsewhere),
`overlap` (fresh target at light), `source-overlap`, `source-disjoint` and `combined`.
The endpoint changes only that harness's in-memory universal file pair. It accepts
no caller path/content/command; its JSON body is bounded to 2,048 bytes. GET never
changes versions. Separate harnesses and legacy lower-level cases are independent.
Universal candidate review resolves the current atomic pair before native Git and
rechecks its identity afterward; historical/racing authority refuses.

**Result** is the sole preview. There is no per-file review action or repeated raw
diff below it. YAML validation is reserved for future Commit/Apply actions; this
prototype adds neither action. The existing bounded read-only review endpoint
and its non-UI contract checks remain available for isolated harness testing.

The prior lossless UTF-8/BOM/uniform LF/CRLF/final-newline handling, 64 KiB / 4,096-line
admission and 300 transaction session limit remain. Mixed newline, NUL/binary,
nonlossless and unsupported/protected file operations are outside the prototype.
No content is silently truncated. Exact MIT CM6 state 6.7.6, view 6.44.3, merge
6.13.0, commands 6.11.2 and language 6.13.1 remain pinned; no dependencies were added.
`npm --prefix ha-ops/frontend run build` regenerates both actual bundles and exact
bundled package notices in `app/static/cm6-prototype-LICENSE.txt`.

## Physical device qualification: user-deferred

Desktop/mobile-emulated Chromium checks satisfy the agreed delivery UX proof; they
are not physical device results. For later user-owned qualification record
model, OS, browser, keyboard and exact dependencies for Android Chrome/Gboard and
iOS Safari/Apple keyboard; repeat in Companion WebView if intended. Test Latin and
Cyrillic composition/autocorrect, multiline paste, emoji/tabs, handles/whole-file
selection, delete/Enter, native Undo/Redo, virtual keyboard resize, touch scroll,
dictation and focus changes. Reproduce upstream issues 1816 and 1780, including
whole-document selection and paragraph loss. Record expected/actual bytes. A
reachable text-loss defect blocks production readiness; no device result is claimed.

## Paired display bounds and measured cost

Each admitted target, proposed and result input remains bounded by 64 KiB and
4,096 lines. The derived union is limited to 12,288 rows and 286,720 combined UTF-8
display bytes; excess refuses without truncation. Full-line expansion is certified
by reconstructing both intended projections. Character ownership remains separate
from row geometry. Near-linear interval sweeps and per-row ownership indexes avoid
row-by-part quadratic work. Large domain keys remain shared in-memory references,
not per-row JSON or DOM attributes. Common-height estimates keep offscreen maps
paired, while real text is measured only in virtualized visible rows.

One desktop Node sample with 3,001 target lines and 429 precise blocks planned
3,430 rows / 55,912 display bytes in 17.7 ms after 36.6 ms of existing model setup.
The owned Chromium stand rendered 26 of 3,060 rows per pane (~30 ms mount and
~91 ms through six frames); a separate ~55 KiB insertion also stayed virtualized.
These are individual diagnostic samples, not guarantees or mobile qualification.

## Partial storage Result and explicit recovery

Eligible tracked regular files beneath `homeassistant/.storage/` use the same
single native Result editor, including extensionless filenames. Opening a file
keeps it unchecked. Include/Exclude, manual Result edits and view-free draft
history retain existing selection behavior. Protected credentials, private
recovery resources, databases, unsafe filesystem nodes and files outside the
current authenticated Preview remain unavailable. Result syntax is strict JSON
for storage regardless of suffix; invalid syntax refuses Review without
discarding the draft. Syntax checking does not validate component behavior.

Apply binds the exact reviewed Result patch. Selected content and identity must
still match after Core Stop; a shutdown flush requires a new Review. The private
whole-storage Snapshot is captured only after positive stopped-Core and settled
job observations. Result bytes and approved attributes are checked while stopped,
including immediately before Start. Core may legitimately migrate or replace
storage afterward. Configuration checking and Core readiness are technical gates;
the user checks that their configuration and components work as intended.

After Core is ready, an orange **Check changes** notice and **Confirm Changes**
action retain the Snapshot and durable operation until fresh explicit acceptance.
The confirmation explains that it finishes the operation and discards the private
whole-storage Snapshot. Reload and App restart preserve this waiting state and
never restore consent or replay effects. Each ready cycle has an exact durable
confirmation identity; the dialog freezes it and expires when that identity or
operation generation changes. Confirmation cannot settle an unknown
lifecycle request, failed configuration check or unavailable Core readiness.

A definitive Start error permits separately confirmed **Stop Core**, followed
by explicit whole-tree **Roll Back**. Roll Back rewinds all `.storage` content
since the Snapshot, including unselected settings and credentials, and leaves
Core stopped. Its durable exact receipt and Snapshot survive restart. **Start
Core** is a further confirmation that checks the restored receipt and configuration
before one new request. After Core readiness, the same orange user-check and
confirmation flow retains the Snapshot until the user accepts. Failed confirmed
recovery Start retains it for another explicitly confirmed settled recovery cycle.
Original and subsequent Stop/Start attempts retain independent command, generation,
worker, boot, dispatch, response and observation records. Unknown requests stay
fenced until existing qualified recovery evidence resolves their ability to execute.

Git History offers a distinct exact historical Restore for eligible storage
files, using raw bytes and metadata from the same reachable commit. Historical
Restore does not use a partial Result editor. It shares stopped-Core Snapshot,
Roll Back, separate Start and manual acceptance with storage Apply. Required
ancestors outside `.storage` must already match historical attributes and remain
immutable freshness witnesses; Restore never changes them.
