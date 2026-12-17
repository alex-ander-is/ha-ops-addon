import { Text, Compartment } from "@codemirror/state";
import { EditorView, lineNumbers, gutter, GutterMarker, lineNumberWidgetMarker, BlockType } from "@codemirror/view";
import { unifiedMergeView, getOriginalDoc, getChunks } from "@codemirror/merge";
import { changes } from "./cm6-proposed.js";
import { resolveAnchor } from "./cm6-paired.js";
const pendingScrolls = /* @__PURE__ */ new WeakMap();
function setEditScrollHandler(view, handler) {
  pendingScrolls.set(view, handler);
}
function editLineTop(view, pos) {
  const block = view.lineBlockAt(pos);
  if (Array.isArray(block.type)) {
    const texts = block.type.filter((part) => part.type === BlockType.Text);
    const text = texts.find((part) => part.from === pos && part.to > pos) || texts.find((part) => part.from < pos && part.to > pos) || texts.filter((part) => part.from === pos).at(-1) || texts.at(-1);
    if (text) return text.top;
  }
  return block.top;
}
function mapEditOffset(pos, edits, reverse = false) {
  let delta = 0;
  for (const c of edits) {
    const from = reverse ? c.start : c.from, to = reverse ? c.end : c.to, start = reverse ? c.from : c.start, end = reverse ? c.to : c.end;
    if (pos < from) return pos + delta;
    if (pos <= to) return pos === to ? end : start;
    delta = end - to;
  }
  return pos + delta;
}
function editPosition(plan, anchor, target, result) {
  const row = plan.rows[resolveAnchor(plan.rows, anchor)];
  if (!row) return 0;
  const resultDoc = Text.of(result.split("\n")), targetDoc = Text.of(target.split("\n"));
  const line = Math.max(1, Math.min(targetDoc.lines, row.targetLine || row.boundary + 1));
  try {
    const edits = changes(target, result);
    if (row.result.afterFrom !== void 0) return Math.max(0, Math.min(result.length, row.result.afterFrom));
    return Math.max(0, Math.min(result.length, mapEditOffset(targetDoc.line(line).from, edits)));
  } catch {
    return resultDoc.line(Math.min(resultDoc.lines, line)).from;
  }
}
function editAnchor(plan, pos, target, result) {
  const targetDoc = Text.of(target.split("\n")), resultDoc = Text.of(result.split("\n"));
  pos = Math.max(0, Math.min(result.length, pos));
  let line, exact, approximate = false;
  try {
    const edits = changes(target, result);
    const at = Math.max(0, Math.min(targetDoc.length, mapEditOffset(pos, edits, true)));
    line = targetDoc.lineAt(at).number;
    exact = plan.rows.find((row2) => row2.result.afterFrom !== void 0 && pos >= row2.result.afterFrom && pos <= row2.result.afterTo);
  } catch {
    line = Math.min(targetDoc.lines, resultDoc.lineAt(pos).number);
    approximate = true;
  }
  const row = exact || plan.rows.find((row2) => row2.targetLine === line) || plan.rows.at(-1);
  return { key: row?.key || "", boundary: row?.boundary || 0, offset: 0, ...approximate ? { approximate: true } : {} };
}
const editCompartment = new Compartment();
const uiCompartment = new Compartment();
const wrapCompartment = new Compartment();
const cache = /* @__PURE__ */ new WeakMap();
function mapping(state) {
  let value = cache.get(state);
  if (!value) {
    const target = getOriginalDoc(state).toString();
    value = { target, doc: Text.of(target.split("\n")), edits: (() => {
      try {
        return changes(target, state.doc.toString());
      } catch {
        return null;
      }
    })() };
    cache.set(state, value);
  }
  return value;
}
class Sign extends GutterMarker {
  toDOM() {
    const el = document.createElement("span");
    el.textContent = "+";
    return el;
  }
}
const plus = new Sign();
class DeletedNumbers extends GutterMarker {
  constructor(lines, width, wrap = true) {
    super();
    this.lines = lines;
    this.width = width;
    this.wrap = wrap;
  }
  eq(other) {
    return this.width === other.width && this.wrap === other.wrap && JSON.stringify(this.lines) === JSON.stringify(other.lines);
  }
  toDOM() {
    const root = document.createElement("div");
    root.style.cssText = "width:40px;overflow:hidden;text-align:right";
    for (const { number, text } of this.lines) {
      const line = document.createElement("div");
      line.style.cssText = `position:relative;width:${this.width}px;white-space:${this.wrap ? "pre-wrap" : "pre"};overflow-wrap:${this.wrap ? "anywhere" : "normal"};line-height:20px;min-height:20px;text-align:left;tab-size:4`;
      const measure = document.createElement("span");
      measure.textContent = text || "\u200B";
      measure.style.visibility = "hidden";
      measure.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = String(number);
      label.style.cssText = "position:absolute;left:0;top:0;width:40px;text-align:right";
      line.append(measure, label);
      root.append(line);
    }
    return root;
  }
}
function editLineNumber(number, state) {
  if (number > state.doc.lines) return String(number);
  const m = mapping(state), pos = state.doc.line(number).from;
  if (!m.edits) return "";
  if (m.edits.some((c) => pos >= c.start && pos < c.end)) return "";
  return String(m.doc.lineAt(Math.min(m.doc.length, mapEditOffset(pos, m.edits, true))).number);
}
function editExtensions(target) {
  return [
    EditorView.scrollHandler.of((view, range, options) => pendingScrolls.get(view)?.(range, options) || false),
    unifiedMergeView({ original: target, mergeControls: false, gutter: false, allowInlineDiffs: false, syntaxHighlightDeletions: false, highlightChanges: true, diffConfig: { scanLimit: 1e4, timeout: 30 } }),
    lineNumbers({ formatNumber: editLineNumber }),
    lineNumberWidgetMarker.of((view, widget, block) => {
      const chunk = getChunks(view.state)?.chunks.find((chunk2) => chunk2.fromB === block.from && chunk2.toA > chunk2.fromA);
      if (!chunk) return null;
      const original = getOriginalDoc(view.state), first = original.lineAt(Math.min(original.length, chunk.fromA)).number, last = original.lineAt(Math.min(original.length, chunk.endA)).number;
      const lines = [];
      for (let number = first; number <= (last - first > 2e3 ? first : last); number++) lines.push({ number, text: original.line(number).text });
      return new DeletedNumbers(lines, Math.max(1, view.scrollDOM.clientWidth - 66), view.lineWrapping);
    }),
    gutter({ class: "cm-edit-sign", lineMarker(view, line) {
      return getChunks(view.state)?.chunks.some((c) => line.from >= c.fromB && line.from < c.toB) ? plus : null;
    }, lineMarkerChange: (update) => update.docChanged || update.transactions.some((tr) => tr.effects.length) }),
    EditorView.theme({ ".cm-content": { width: "calc(100% - 62px)", flexShrink: "1", padding: "4px 0", tabSize: "4" }, ".cm-line": { padding: "0 4px 0 0" }, ".cm-gutters": { backgroundColor: "transparent", border: "none", width: "62px", minWidth: "62px" }, ".cm-lineNumbers": { width: "40px", color: "var(--ha-muted,#777)" }, ".cm-lineNumbers .cm-gutterElement": { width: "40px", minWidth: "40px", padding: "0", textAlign: "right" }, ".cm-edit-sign": { width: "22px" }, ".cm-edit-sign .cm-gutterElement": { padding: "0 0 0 4px" }, ".cm-deletedChunk": { padding: "0 4px 0 0", backgroundColor: "color-mix(in srgb,#d33 18%,var(--ha-card-bg,#fff))" }, ".cm-deletedLine": { position: "relative", whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: "20px" }, ".cm-deletedLine::before": { content: '"\u2212"', position: "absolute", left: "-18px" }, ".cm-changedLine": { backgroundColor: "color-mix(in srgb,#198c35 26%,var(--ha-card-bg,#fff))" }, ".cm-deletedText, .cm-changedText": { backgroundColor: "transparent" }, ".cm-scroller": { fontSize: "13px", lineHeight: "20px" } })
  ];
}
export {
  editAnchor,
  editCompartment,
  editExtensions,
  editLineNumber,
  editLineTop,
  editPosition,
  mapEditOffset,
  setEditScrollHandler,
  uiCompartment,
  wrapCompartment
};
