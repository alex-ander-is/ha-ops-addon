# Planned 3.1.3: background highlighting for selected change fragments

Status: IMPLEMENTED; release tracking is separate. The user has reviewed the
rendered implementation and authorized the follow-up refinement and release.
This document records no version, tag, publication or Home Assistant installation.
Recorded: December 27, 2026.

## Outcome

Replace the underline on every fragment belonging to the currently selected
change with clear background highlighting. The current decoration resembles
literal underscores, particularly on indentation and punctuation in templates.

Apply the change to all selected fragments: letters, whitespace, indentation,
quotes, punctuation and template delimiters such as `{%`, `%}`, `{{` and `}}`.
It is not a whitespace-only repair or a Jinja-specific rule. Real underscore
characters in names such as `selected_target` remain unchanged.

## Visual contract

- Highlight the same fragment ranges currently selected by the change navigator,
  in Proposed and Result wherever those ranges are rendered. Cover disjoint
  spans and wrapped lines; do not broaden the selection to unrelated text.
- Remove the selected-fragment underline completely. Use a background treatment
  that remains recognizable on both red removed rows and green added rows, as
  well as on accepted/faded fragments, in HA light and dark themes.
- Preserve readable foreground text, existing added/removed signs and colors,
  and the current selected-block outline. Background styling must not obscure
  the distinction between an addition, a removal and the active selection.
- Use existing HA/theme tokens for the proposed highlight; finalize its exact
  tint/opacity through actual rendered comparison, not a hardcoded light-only
  color. Retain a visible active indication in forced-colors mode.
- Navigation and clicks move the background highlight to the current change;
  no old highlight may remain on previously selected fragments.

## Reuse and scope

The current custom editor theme defines `.selected-span` with an underline in
`ha-ops/frontend/src/cm6-prototype.js`. The existing range/active-key mapping in
`cm6-paired-view.js` applies that class. Reuse that mapping and change its visual
treatment; this needs no new diff engine, editor dependency or template parser.
Follow the current Vaadin-first UI and shared theme contracts.

Keep file contents, source/Result bytes, selection meaning, Include/Exclude,
Undo/Redo, editing, scroll behavior and backend operations unchanged. This plan
does not enlarge file limits or subsume the new-file functionality planned for
3.1.2. Do not remove real underscores or otherwise alter the displayed text to
achieve the visual change.

## Acceptance and verification for implementation

1. Reproduce the user's template example in the normal App harness: a block YAML
   scalar versus quoted text, indentation, delimiters and trailing quotes. All
   selected fragments use background styling, with no selected-span underline.
2. Verify text-only, whitespace-only, punctuation and multiple disjoint ranges;
   navigate between changes and compare Proposed and Result at desktop and
   narrow widths, including wrapped content.
3. Inspect real rendering with Shared Playwright in light/dark themes and
   forced-colors mode. Confirm that selection, additions and removals remain
   distinguishable and text remains readable; do not qualify this with only a
   CSS-string assertion or a standalone editor fixture.
4. Verify that copied/plain text and captured Result bytes are unchanged, that
   literal underscores survive, and that Include/Exclude and native Undo/Redo
   still operate on the same ranges. Reuse unaffected backend proofs.

This planning update requires documentation/link/diff checks only. The visual
and behavior checks above belong to implementation. A subsequent authorized
release retains its normal complete-suite and exact-SHA publication gates;
physical phone qualification is not implied by browser emulation.

## Accepted Fork clarification and implemented presentation

The accepted hierarchy uses pale red/green rows and stronger backgrounds on the
existing exact changed fragments. Fragments already included in Result are
quieter in both panels; “included” describes the draft content, independently of
the file checkbox. The active fragment uses the HA primary accent with an
outline and no underline. Added/removed signs remain visible and retain semantic
color, including when the active accent is present. Literal underscores remain
ordinary file characters.

The implementation adds presentation classes from existing ownership/accepted
information and reuses the same segment keys and text. It changes no range
calculation, navigation, session/history, file selection or operation behavior.
The native Edit Result contour uses the same quieter in-Result row/text
hierarchy and removes the bundled merge gradient underline. Forced-colors uses
system colors, a real active outline and solid/dashed fragment borders so the
current and included state does not rely on background images or shadows.

Normal App proof uses the existing safe local harness with actual scalar versus
quoted-template, whitespace-only, punctuation and disjoint-span changes. Inspect
light/dark HA token palettes, desktop and 390px wrapped layouts, forced colors,
active navigation, Include/Exclude and native Undo/Redo. Exact DOM/candidate text
and literal underscores must match their existing source/Result state; no backend
operation is needed for this presentation-only task. Representative actual
screenshots and executed evidence are retained in the task audit run for user
review; screenshots are not release approval or physical-phone qualification.

## Accepted follow-up: semantic colors and one current-block frame

After reviewing the actual implementation, the user removed the extra selection
color: neither pane uses blue fragment fill or per-fragment outlines/borders.
The navigator indicates the current block only with a 1px gray frame on all
sides. Pale red/green rows, stronger changed bytes and quieter already-in-Result
fragments remain unchanged. This supersedes the earlier primary-accent and
fragment-outline treatment above; range/active keys and draft behavior stay the
same. Forced-colors uses the system Canvas/CanvasText/GrayText palette and a real
1px current-block border, without extra fragment selection colors or frames.
The user separately authorized a release after this refinement's review. This
implementation note itself changes no version, tag, release metadata or live HA.
