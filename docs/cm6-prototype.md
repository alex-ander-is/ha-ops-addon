# Isolated CM6 selective editing prototype

Open an owned `ha-ops/dev_harness.py --root <owned-temp-child> --port 0 --print-json`
stand at its printed ingress URL plus `#cm6-prototype`. The normal App bundle
probes a synthetic capability for at most five seconds before registering the
normal App. Successful prototype entry never opens the native workflow socket.
The separate built editor asset and snapshot/review routes return 404 outside
the dev harness. No production configuration reader or draft Save/Apply exists.

Two stacked editors hold an immutable selected snapshot above and an independently
editable result below. HA → Git starts from Git; Git → HA starts from HA. Changing
H/G changes only the upper snapshot. Both source snapshots, target byte policy,
result state and native CM6 history belong to one session. Direction/file changes
confirm discarding a modified draft; Cancel preserves it. Refresh preserves a
modified draft and flags changed snapshot identity. No browser storage is used.

Put the upper caret in a highlighted changed block and use **Accept changed
block**, or select complete lines and use **Accept selected lines**. Previous and
Next navigate blocks. Line selection expands to whole lines, excluding a final
unselected line whose start is the selection endpoint. Empty-side deletions have
an explicit adjacent boundary. Endpoints inside changed blocks and overlaps with
manual result edits refuse atomically. A boundary beside a target-only insertion
does not consume that insertion. Full snapshot replacement confirms explicitly,
carries its BOM/newline policy and is one native Undo event. Ordinary range
acceptance preserves the target's byte policy. Undo/Redo also restore byte policy
and conservative manual-touch information. Origin colors and automatic semantic
object selection are deferred; select a whole object/function by its lines.

Linked scrolling maps the visible line anchor through public CM6 Chunk coordinates
and then uses each editor's own line-block geometry. Changed regions use visual
interpolation; they do not establish an exact text-copy mapping. Unlink permits
independent inspection; relink follows the last scrolled pane. The left 24–28 px
strip stays outside editor scrollers for page scrolling. No scroll operation moves
focus or selection. The adapter uses two EditorViews because MergeView 6.13.0's
screen-origin spacers assume side-by-side geometry; stacking it created a leading
210 px spacer in a 190 px upper viewport. No private API or fork is used.

Review sends exact serialized R to a fixture-only bounded endpoint. Server-derived
identity includes immutable H/G, canonical fixture path and content-only metadata
policy; review identity additionally binds direction, revision and SHA-256 of exact
R bytes. Native `git diff --no-index --no-ext-diff --no-textconv` runs in owned
throwaway scratch with isolated Git configuration and bounded time/output. The
ordinary index, refs, live mount files and native review authorities are untouched.
A draft-review ID is never a native Save/Apply approval. JSON uses strict parsing;
YAML parses events without constructing tags or following includes. A valid review
means syntax only: HA semantics and include validation remain unavailable. Invalid
syntax stays editable and receives no reviewed status. Errors preserve R and offer
explicit retry; late responses cannot validate another session or revision.

Only strict lossless UTF-8 regular text modifications are supported. LF, uniform
CRLF, BOM, tabs, Cyrillic, emoji, empty content and missing final newline round-trip.
Mixed newlines, lone surrogates, NUL/binary, unsupported file operations, protected
`.storage` and attribute changes are refused or outside the synthetic catalog.
No content is silently truncated. Prototype admission is 65,536 UTF-8 bytes and
4,096 lines per document. Detailed diff work has a 30 ms/10,000 scan bound; imprecise
copy mappings refuse. A session admits 300 changed transactions; it then allows
Undo/Redo and retaining/copying the draft rather than silently dropping history.
History remains memory-only for the page lifetime. Server JSON body is 400,000
bytes (including worst-case escaping), body read three seconds, native Git three
seconds and combined stdout/stderr 400,000 bytes. Parser nesting is bounded.

Exact direct MIT dependencies are state 6.7.6, view 6.44.3, merge 6.13.0, commands
6.11.2 and language 6.13.1. `npm ls` resolves one state/view instance. Existing
Lit/Vaadin/esbuild remain in use. No runtime CDN, external font or code request is
introduced. The main bundle excludes CM6; only the capability-gated fixture asset
loads it. Build both with `npm --prefix ha-ops/frontend run build`.

## Physical device qualification: BLOCKED

Desktop Chromium width emulation is layout evidence only. Before production use,
record device model, OS, browser, keyboard and these exact dependency versions for
Android Chrome/Gboard and iOS Safari/Apple keyboard; repeat in Companion WebView if
that is the intended entry surface. For each fixture/direction:

1. Enter Latin and Cyrillic, compose/autocorrect words, use Enter/delete and paste
   multiline text including emoji, tabs and a long wrapped line.
2. Select using handles, expand to the whole document, copy a structured block,
   accept it, manually edit, then Undo/Redo through each action.
3. Show/hide and resize the virtual keyboard; scroll both panes with touch, unlink
   and relink; verify the caret, selection, text and page-scroll strip stay usable.
4. Exercise dictation if available, including two paragraphs while changing focus.
   Check upstream issues 1816 (whole-document selection/scrolling) and 1780
   (focus/measurement/dictation paragraph loss), which remain unresolved in the
   qualified research. Record exact expected/actual bytes and any lost text.
5. Confirm full replacement and dirty-navigation Cancel are inert; confirm native
   Undo restores BOM/CRLF and that syntax errors remain editable without review.

A relevant reachable text-loss defect blocks production readiness. No physical
Android, iOS or Companion result is claimed by this prototype. The user's two-pane
versus three-pane UX verdict remains a separate evaluation of the delivered demo.

## Observed prototype costs

On the owned macOS Chromium stand at 390 × 900 CSS px, one observed navigation
reached both editors in 124 ms. Single samples for representative (4,512 bytes /
187 lines), wrapped (20,272 / 67) and larger (42,962 / 2,006) fixtures took
50/39/46 ms for a Playwright acceptance action plus readback and 11/3/5 ms for text
entry plus readback. Switching to wrapped/larger took 132/131 ms. After six frames
(94/94/92 ms), linked anchors matched exact document lines 151/66/1,450, including
the wrapped region; matching text does not require equal scrollTop. Whole-page
Chromium usedJSHeap snapshots were approximately 7.6/11.7/12.9 MB while switching,
including GC noise. These are single desktop observations, not a latency guarantee
or a retention/leak measurement. The 64 KiB / 4,096-line ceiling is provisional;
43 KiB / 2,006 lines is the larger rendered admission actually measured.

The build generates `ha-ops/app/static/cm6-prototype-LICENSE.txt` from the exact
packages actually included in the fixture output. It retains each package name,
version and copyright/permission notice, deduplicating only identical full text.

Round-one adverse review corrections use `Chunk.changes` absolute character
coordinates, including negative relative offsets, rather than presentation line
bounds. Unchanged anchors and the complete source/result tails must certify before
copying. The regression matrix includes 1,200 deterministic blank/repeated/Unicode
pairs and minimized leading-blank/EOF cases. All manual document transactions,
including native transpose and line movement, carry conservative touch protection.
Fixture replacement permission is bound to the exact session/revision both before
and after its request; later edits always survive. Known stale snapshots block
review until an explicit discard/rebuild. Successful review responses require an
exact schema, metadata policy, case/path/identity and SHA-256 of exact R bytes,
with freshness checked again after asynchronous digest work. Wrapped scroll uses
bounded block fractions. Dirty drafts register the browser's available
`beforeunload` protection; this cannot guarantee mobile/crash recovery.
