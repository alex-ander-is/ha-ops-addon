# Planned 3.1.2: recognizable file changes and editable new-file Results

Status: IMPLEMENTED, pending release. The implementation
uses the accepted clarifications below. This status grants no release approval,
version bump, tag or Home Assistant installation.
Decision recorded: December 27, 2026.

## User outcome and agreed requirements

A new file must not force the user to accept all source content unchanged.
The user can include selected changes, edit the intended Result and review the
exact content before committing or applying it through the existing workflow.

Use the requested Home Assistant MDI icons in change rows:

| Change | File icon | Short explanatory label |
| --- | --- | --- |
| New destination file | `mdi:file-star-four-points-outline` | `mdi:star-four-points` followed by `New file` |
| Existing file being modified | `mdi:file-edit-outline` | Existing applicable status text |

Replace the visible new-file explanation
`Whole-file selection: CM6 requires an existing regular Git file; use whole-file review`
with the star icon and `New file`. Render the named icon, not the literal icon
identifier. Do not expose CM6/internal adapter terminology in this label.
The new-file indicator remains useful when the editable view is available;
it must not imply that accepting the complete file is required.
Keep the path visible and supply accessible text. Do not rely on color alone.
Directories and deletion indicators retain their existing semantics.

## Scope and proposed defaults

The required demonstrated case is HA to Git: a small ordinary UTF-8 YAML/JSON
file exists in live HA and is absent from the pinned Git source, as with
`homeassistant/.vscode/settings.json` in the user's screenshot.

Accepted scope: use the same new-destination behavior for Git to HA where the
existing native engine already permits creating that path. Storage admission
remains unchanged; this work introduces no new recovery engine.
Existing supported `.storage` operations continue to use their current policy
and stopped-Core Snapshot/recovery boundary.

Default interaction: open a new file unchecked, show the immutable source above
and an initially empty Result below. Nothing is created by opening or editing.
The user can use Include Change/Include All Changes, manual editing, Undo/Redo,
Clean All Changes, file exclusion and explicit review/confirmation. Reuse the
current selection rules: explicit Include selects the file; manual editing must
not override manual exclusion; toggling the checkbox preserves the draft/history.
Only selected, reviewed creation intent may enter Commit or Apply.

Rejecting all source content leaves no file creation to perform. Model absence
separately from an existing zero-byte file: equal empty text is not proof of
equal file state. An absent destination starts with no creation intent. Include All Changes on a
present zero-byte source explicitly accepts an empty file using the existing
action and a short explanation; native Undo/Redo restores that existence state.
Clean returns to absence, and clearing all new Result bytes removes creation
intent. An existing destination stays present when its Result is empty. Strict
JSON syntax still rejects zero-byte JSON; zero-byte YAML is supported. A checkbox
alone never grants empty creation. Manual exclusion preserves draft and history;
ordinary editing and history never automatically select an excluded file.

Determine the icon from the pinned change/destination identity. Including,
excluding or editing a draft does not turn a new file into an existing-file edit.
For HA to Git the destination is Git; for an admitted Git to HA creation it is HA.

## Reuse and implementation outline

The 3.1.1 baseline already supplies the editor, source/Result documents, native
history, selective inclusion, exact Result capture and Save/Apply orchestration.
`native_candidate.snapshot()` currently rejects missing Git and live files;
`capture()` reuses that snapshot as write authority. Remove neither guard in
isolation: extend snapshot, identity, review and operation capture together.

1. Extend the candidate model with explicit source/target existence. Reuse the
   editor's text documents for the absent side, without inventing a Git blob or
   materializing a placeholder file. Include existence in freshness identity.
2. Admit qualified creation candidates and preserve their exact Result through
   the existing frontend draft, selection, Undo/Redo, Reload File and review flow.
   A reload or file switch must not silently replace an edited Result.
3. Use existing native file-creation and metadata behavior to commit the reviewed
   Result. Preserve index ownership, scope/ignore rules, source/ref freshness,
   reviewed file/parent attributes and publication-uncertainty handling.
4. For admitted Apply creation, recheck target absence immediately before effects.
   If another writer creates the path after review, stop for fresh review rather
   than overwriting it. Retain the existing validation, approval and recovery
   boundaries; cleanup/rollback must preserve independently created content.
5. Add the requested bundled icons and short label to the native Vaadin contour.
   Follow the shared button theme being developed separately; do not reintroduce
   legacy controls or duplicate its styles.

Reuse the installed `@mdi/js` exports `mdiFileStarFourPointsOutline`,
`mdiFileEditOutline` and `mdiStarFourPoints`; all three were verified available
locally. No icon dependency or new editor/diff library is proposed.

## Acceptance and evidence

| Case | Expected result and proof |
| --- | --- |
| New `.vscode/settings.json` | New-file icon/label; selective editor available for admitted text; no CM6 error; actual rendered desktop and narrow-browser proof. |
| Partial acceptance | Include only part of a new source, edit it into valid content, review and commit exactly that Result in an isolated real Git repository. The omitted source must not appear. |
| Selection and history | Unchecked inspection/editing has no effects; explicit Include selects; manual Exclude retains draft; Undo/Redo and file switching retain the correct bytes and selection semantics. |
| No accepted changes | Opening, cancelling or excluding the file, or clearing all accepted changes, creates no unintended file, stage, commit or live write. Test absence versus an intentional empty file. |
| Freshness | A new destination appearing, source changing, scope/ignore policy changing or review ownership expiring rejects stale authority before effects; preserve the draft. |
| Encoding and syntax | Preserve Cyrillic/emoji, BOM, uniform LF/CRLF and final-newline policy; validate exact YAML/JSON Result before effects. Newness does not bypass text/syntax policy. |
| Metadata and adjacent paths | Creation uses reviewed attributes; unselected files/index entries remain unchanged. Preserve protected-path and ignore refusals. |
| Existing modified file | Edit icon; current partial Result/whole-file behavior and operation guards remain intact. |
| Reload/restart/uncertain publication | No approval or write/publication replay. Use existing durable operation evidence; do not invent draft persistence across restart beyond the current contract. |
| Admitted Apply direction | Isolated exact creation/readback with Save-produced same-commit metadata; absence rollback and racing independent-target preservation through actual native entrypoints. |

Use behavior-based affected backend/frontend tests and the normal App harness,
not only a standalone editor fixture. Reuse unchanged prior proofs, and run the
complete suite on actual release inputs if a release is subsequently authorized.
Physical Android/iOS qualification remains separately user-deferred; browser
emulation is not a physical-keyboard result.

## Boundaries and delivery

This plan does not increase the existing 64 KiB / 4,096-line editing limits or
fix the separate oversized `automations.yaml` case. It does not add binary,
symlink, arbitrary-extension or protected-file editing, component API probes,
automatic acceptance, a new synchronization layer or release recovery protocol.

Implementation follows the accepted direction and empty-file contract above and
retains the normal independent audit, rendered workflow and commit gates. No
release publication, version/tag change or installation on home HA is included.

## Implemented contour and verification boundary

Native snapshots and candidate identity bind `H_exists` and `G_exists`; strict
candidate envelopes bind boolean `result_exists` with exact bytes/revision.
Absent no-create entries suppress whole-source fallback and are omitted from
file patches, blobs, attributes, parent creation and permissions metadata. A
no-create-only Apply refuses before backup/lifecycle work. Existing independent
control-only Save behavior remains available. Native Git generates creation
patches from `/dev/null`; the ordinary Save index/publication and Apply
metadata/freshness/recovery engines retain authority.

CodeMirror native history includes existence-only actions, and cached/mounted
captures and review fingerprints retain existence. New destinations inherit the
source BOM and uniform newline policy for accepted and manual content; that
latent policy emits no bytes while Result is absent. Existing destinations
retain their own policy. Reload treats destination
appearance/disappearance as a target change and preserves draft/history behind
a conflict until explicit Clean. Newness and bundled icons derive from pinned
Preview identity, independently of Result edits or selection.

Focused real-Git checks cover exact new `.vscode/settings.json` Commit; explicit
empty YAML versus no creation; mixed skipped/materialized candidates; strict
existence schema and JSON syntax; Save-to-Apply same-commit metadata; exact new
Apply bytes/attributes/index; absence rollback; and zero/nonzero racing targets
after capacity waits. Existing candidate ownership, index, stale-proof and
publication/recovery checks remain in the affected selection. Node checks cover
existence-only Include/Clean/Undo/Redo, grouped history, manual clearing,
existing-empty preservation and existence-changing Reload. Normal App Shared MCP
rendering and confirmation are independent integration-review obligations;
physical Android/iOS qualification and a complete release-input suite are not
claimed by these developer checks. See `TESTING.md` for the focused selectors.
