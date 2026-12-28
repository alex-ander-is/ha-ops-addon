import { WidgetType, Decoration } from "@codemirror/view";
const ROW_HEIGHT = 20;
function textSegments(cell) {
  const events = /* @__PURE__ */ new Map([[0, { add: [], remove: [] }], [cell.text.length, { add: [], remove: [] }]]);
  for (const span of cell.spans) {
    if (span.from === span.to) continue;
    for (const [position, kind] of [[span.from, "add"], [span.to, "remove"]]) {
      const event = events.get(position) || { add: [], remove: [] };
      event[kind].push(span.key);
      events.set(position, event);
    }
  }
  const positions = [...events.keys()].sort((a, b) => a - b), active = /* @__PURE__ */ new Map(), segments = [];
  for (let index = 0; index < positions.length - 1; index++) {
    const from = positions[index], to = positions[index + 1], event = events.get(from);
    for (const key of event.remove) {
      const count = (active.get(key) || 0) - 1;
      if (count > 0) active.set(key, count);
      else active.delete(key);
    }
    for (const key of event.add) active.set(key, (active.get(key) || 0) + 1);
    segments.push({ from, to, keys: [...active.keys()] });
  }
  return segments;
}
class PairedRow extends WidgetType {
  constructor(owner, kind, row, index, height, active, frame = "") {
    super();
    Object.assign(this, { owner, kind, row, index, height, active: row[kind].owners.includes(active) ? active : "" });
    this.cell = row[kind];
    this.frame = frame;
    this.wrap = owner.wrapLines !== false;
    this.contentWidth = owner.contentWidth || 0;
  }
  get estimatedHeight() {
    return this.height;
  }
  eq(other) {
    return this.owner === other.owner && this.kind === other.kind && this.row.key === other.row.key && this.height === other.height && this.active === other.active && this.cell === other.cell && this.frame === other.frame && this.wrap === other.wrap && this.contentWidth === other.contentWidth;
  }
  toDOM() {
    const cell = this.row[this.kind], element = document.createElement("span");
    element.className = `paired-row ${this.kind}-pane ${cell.status}${this.frame ? " active-block " + this.frame : ""}${cell.spans.length && (this.kind === "result" || cell.spans.every((span) => span.accepted)) ? " accepted" : ""}`;
    element.dataset.rowKey = this.row.key;
    element.dataset.rowKind = cell.status;
    element.dataset.targetLine = this.row.targetLine ?? "";
    element.dataset.boundary = this.row.boundary;
    element.style.height = this.height + "px";
    element.style.display = "inline-block";
    element.style.verticalAlign = "top";
    element.style.width = this.wrap ? "100%" : this.contentWidth + "px";
    element.style.overflow = this.wrap ? "hidden" : "visible";
    const number = document.createElement("span");
    number.className = "paired-number";
    number.textContent = this.row.targetLine ?? "";
    number.setAttribute("aria-hidden", "true");
    const sign = document.createElement("span");
    sign.className = "paired-sign";
    sign.textContent = cell.status === "removed" ? "\u2212" : cell.status === "added" ? "+" : "";
    sign.setAttribute("aria-hidden", "true");
    const text = document.createElement("span");
    text.className = "paired-row-text";
    text.dataset.rowText = "";
    text.style.whiteSpace = this.wrap ? "pre-wrap" : "pre";
    text.style.overflowWrap = this.wrap ? "anywhere" : "normal";
    for (const { from, to, keys } of textSegments(cell)) {
      const segment = document.createElement("span");
      segment.textContent = cell.text.slice(from, to);
      if (keys.length) segment.classList.add("changed-span");
      if (keys.length) segment.addEventListener("click", (event) => {
        event.stopPropagation();
        const key = keys.includes(this.owner.active) ? this.owner.active : keys[0];
        this.owner.selectBlock(key);
      });
      if (keys.includes(this.active)) segment.classList.add("selected-span");
      if (keys.length && (this.kind === "result" || cell.spans.filter((span) => span.from < to && span.to > from).every((span) => span.accepted))) segment.classList.add("accepted-part");
      text.append(segment);
    }
    if (!cell.text.length) text.setAttribute("aria-label", cell.status === "alignment" ? "Alignment space" : "Empty line");
    element.append(number, sign, text);
    element.addEventListener("click", (event) => {
      const keys = cell.owners;
      if (keys.length) {
        const key = keys.includes(this.owner.active) ? this.owner.active : keys[0];
        this.owner.selectBlock(key);
      }
    });
    return element;
  }
  ignoreEvent() {
    return true;
  }
}
function rowDecorations(owner, kind, plan, heights, active) {
  const indices = plan.blockRows[kind].get(active) || [], first = indices[0], last = indices.at(-1);
  return Decoration.set(plan.rows.map((row, index) => Decoration.replace({ widget: new PairedRow(owner, kind, row, index, heights[index], active, index >= first && index <= last ? `frame-side${index === first ? " frame-top" : ""}${index === last ? " frame-bottom" : ""}` : ""), block: false }).range(index * 2, index * 2 + 1)), true);
}
function estimateHeights(rows, width) {
  const columns = Math.max(8, Math.floor((width - 66) / 7.83));
  return rows.map((row) => ROW_HEIGHT * Math.max(1, ...["source", "result"].map((kind) => Math.ceil(row[kind].text.replace(/\t/g, "    ").length / columns))));
}
export {
  PairedRow,
  ROW_HEIGHT,
  estimateHeights,
  rowDecorations,
  textSegments
};
