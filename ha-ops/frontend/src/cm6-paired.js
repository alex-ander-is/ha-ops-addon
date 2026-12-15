import { Text } from "@codemirror/state";
import { decodeText, MAX_BYTES, MAX_LINES } from "./cm6-session.js";
import { changes } from "./cm6-proposed.js";
const MAX_DISPLAY_ROWS = MAX_LINES * 3;
const MAX_DISPLAY_BYTES = MAX_BYTES * 4 + MAX_DISPLAY_ROWS * 2;
function records(text) {
  const doc = Text.of(text.split("\n"));
  const lines = Array.from({ length: doc.lines }, (_, index) => {
    const line = doc.line(index + 1), hasBreak = index + 1 < doc.lines;
    return { index, text: line.text, from: line.from, to: line.to, end: line.to + (hasBreak ? 1 : 0), raw: line.text + (hasBreak ? "\n" : "") };
  });
  return { doc, lines };
}
function mapBoundary(position, edits, association) {
  let lo = 0, hi = edits.length;
  while (lo < hi) {
    const middle = lo + hi >> 1;
    if (edits[middle].from <= position) lo = middle + 1;
    else hi = middle;
  }
  if (!lo) return position;
  const change = edits[lo - 1];
  if (position === change.from && change.from === change.to) return association > 0 ? change.end : change.start;
  if (position === change.from) return change.start;
  if (position === change.to) return change.end;
  if (position < change.to) return null;
  return position + change.end - change.to;
}
function own(cell, part, from, to, start, end) {
  if (from < end && to > start || from === to && from >= start && from <= end) {
    const a = Math.max(0, Math.min(cell.text.length, from - start));
    const b = Math.max(a, Math.min(cell.text.length, to - start));
    cell.spans.push({ key: part.key, from: a, to: b, targetFrom: part.from, targetTo: part.to, accepted: !!part.included });
  }
}
function panePlan(target, text, blocks) {
  const edits = changes(target, text), before = records(target), after = records(text);
  const afterLines = text === "" ? [] : after.lines;
  const lookup = new Map(afterLines.map((line) => [line.from, line.index]));
  const anchors = [];
  let editIndex = 0;
  for (const line of before.lines) {
    while (editIndex < edits.length && edits[editIndex].to <= line.from && edits[editIndex].from < line.from) editIndex++;
    let intersects = false;
    for (let index2 = editIndex; index2 < edits.length && edits[index2].from < line.end; index2++) {
      const change = edits[index2];
      if (change.from < line.end && change.to > line.from || change.from === change.to && change.from > line.from && change.from < line.end) {
        intersects = true;
        break;
      }
    }
    if (intersects) continue;
    const start = mapBoundary(line.from, edits, 1), end = mapBoundary(line.end, edits, -1), index = lookup.get(start);
    if (start !== null && end !== null && index !== void 0 && after.lines[index].end === end && after.lines[index].raw === line.raw) anchors.push({ i: line.index, j: index });
  }
  const targetCells = before.lines.map((line) => ({ text: line.text, raw: line.raw, status: target === "" || line.raw === "" ? "boundary" : "removed", originalFrom: line.from, originalTo: line.to, originalEnd: line.end, spans: [] }));
  const slots = /* @__PURE__ */ new Map(), addedByIndex = /* @__PURE__ */ new Map();
  let i = 0, j = 0;
  const gap = (toI, toJ) => {
    if (toJ > j) {
      const cells = after.lines.slice(j, toJ).map((line) => ({ text: line.text, raw: line.raw, status: line.raw === "" ? "boundary" : "added", afterFrom: line.from, afterTo: line.to, afterEnd: line.end, spans: [] }));
      cells.forEach((cell, offset) => addedByIndex.set(j + offset, cell));
      slots.set(toI, cells);
    }
    i = toI;
    j = toJ;
  };
  for (const anchor of anchors) {
    if (anchor.i < i || anchor.j < j) throw Error("Non-monotonic line correspondence.");
    gap(anchor.i, anchor.j);
    targetCells[anchor.i].status = "neutral";
    i = anchor.i + 1;
    j = anchor.j + 1;
  }
  gap(before.lines.length, afterLines.length);
  const flat = blocks.flatMap((block) => block.parts.map((part) => ({ ...part, key: block.key }))).sort((a, b) => a.from - b.from || a.to - b.to || a.key.localeCompare(b.key));
  let cursor = 0, out = "";
  const mapped = [];
  for (const part of flat) {
    if (part.from < cursor || part.to < part.from || part.to > target.length) throw Error("Overlapping display ownership.");
    out += target.slice(cursor, part.from);
    const start = out.length;
    out += part.insert;
    mapped.push({ ...part, start, end: out.length });
    cursor = part.to;
  }
  out += target.slice(cursor);
  if (out !== text) throw Error("Display ownership does not reconstruct the projection.");
  for (const part of mapped) {
    const first = before.doc.lineAt(part.from).number - 1, last = before.doc.lineAt(Math.max(part.from, part.to - 1)).number - 1;
    for (let index = first; index <= last; index++) {
      const cell = targetCells[index];
      if (cell.status === "removed") own(cell, part, part.from, part.to, cell.originalFrom, cell.originalEnd);
    }
    const addedFirst = after.doc.lineAt(part.start).number - 1, addedLast = after.doc.lineAt(Math.max(part.start, part.end - 1)).number - 1;
    for (let index = addedFirst; index <= addedLast; index++) {
      const cell = addedByIndex.get(index);
      if (cell) own(cell, part, part.start, part.end, cell.afterFrom, cell.afterEnd);
    }
  }
  const reconstructed = [];
  for (let boundary = 0; boundary <= before.lines.length; boundary++) {
    for (const cell of slots.get(boundary) || []) reconstructed.push(cell.raw);
    if (boundary < before.lines.length && targetCells[boundary].status === "neutral") reconstructed.push(before.lines[boundary].raw);
  }
  if (reconstructed.join("") !== text) throw Error("Typed display cells failed exact reconstruction.");
  return { targetCells, slots, blocks };
}
function pairedRows(target, source, result, sourceBlocks = [], resultBlocks = []) {
  for (const text of [target, source, result]) {
    decodeText(text);
    if (text.includes("\r")) throw Error("Display requires normalized text.");
  }
  const panes = { source: panePlan(target, source, sourceBlocks), result: panePlan(target, result, resultBlocks) };
  const count = records(target).lines.length, rows = [];
  const finish = (cell) => {
    const spans = cell.spans.sort((a, b) => a.targetFrom - b.targetFrom || a.targetTo - b.targetTo || a.key.localeCompare(b.key));
    return { ...cell, spans, owners: [...new Set(spans.map((span) => span.key))] };
  };
  for (let boundary = 0; boundary <= count; boundary++) {
    const a = panes.source.slots.get(boundary) || [], b = panes.result.slots.get(boundary) || [];
    for (let ordinal = 0; ordinal < Math.max(a.length, b.length); ordinal++) rows.push({
      key: `b:${boundary}:${ordinal}`,
      boundary,
      targetLine: null,
      source: finish(a[ordinal] || { text: "", raw: "", status: "alignment", spans: [] }),
      result: finish(b[ordinal] || { text: "", raw: "", status: "alignment", spans: [] })
    });
    if (boundary < count) rows.push({ key: `t:${boundary + 1}`, boundary, targetLine: target === "" ? null : boundary + 1, source: finish(panes.source.targetCells[boundary]), result: finish(panes.result.targetCells[boundary]) });
  }
  const bytes = new TextEncoder().encode(rows.map((row) => row.source.text + "\n" + row.result.text + "\n").join("")).length;
  if (rows.length > MAX_DISPLAY_ROWS || bytes > MAX_DISPLAY_BYTES) throw Error("Paired display exceeds its bounded row/text envelope; nothing was truncated.");
  const blockRows = { source: /* @__PURE__ */ new Map(), result: /* @__PURE__ */ new Map() }, rowIndex = /* @__PURE__ */ new Map();
  for (let index = 0; index < rows.length; index++) {
    rowIndex.set(rows[index].key, index);
    for (const kind of ["source", "result"]) for (const key of rows[index][kind].owners) {
      const list = blockRows[kind].get(key) || [];
      list.push(index);
      blockRows[kind].set(key, list);
    }
  }
  for (const kind of ["source", "result"]) for (const block of panes[kind].blocks) if (!blockRows[kind].has(block.key)) throw Error("A domain block has no certified display row.");
  return { rows, blockRows, rowIndex, bytes, displayDoc: rows.map(() => " ").join("\n") };
}
function resolveAnchor(rows, anchor) {
  if (!rows.length) return 0;
  const exact = rows.findIndex((row) => row.key === anchor?.key);
  if (exact >= 0) return exact;
  let best = 0, distance = Infinity;
  for (let index = 0; index < rows.length; index++) {
    const next = Math.abs(rows[index].boundary - (anchor?.boundary || 0));
    if (next < distance) {
      distance = next;
      best = index;
    }
  }
  return best;
}
function commonHeights(source, result, floor = 20) {
  return source.map((height, index) => Math.max(floor, height || 0, result[index] || 0));
}
export {
  MAX_DISPLAY_BYTES,
  MAX_DISPLAY_ROWS,
  commonHeights,
  pairedRows,
  resolveAnchor
};
