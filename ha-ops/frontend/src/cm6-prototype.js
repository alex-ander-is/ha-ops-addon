import "./button-theme.js";
import "./cm6-files.js";
import { LitElement, html, css } from "lit";
import { EditorState, StateEffect, StateField, Transaction } from "@codemirror/state";
import { EditorView, Decoration, lineNumbers, keymap } from "@codemirror/view";
import { defaultKeymap, historyKeymap } from "@codemirror/commands";
import { getOriginalDoc } from "@codemirror/merge";
import { editExtensions, editPosition, editAnchor, editCompartment, editLineTop, uiCompartment, wrapCompartment } from "./cm6-edit.js";
import { ProposedSession, changes } from "./cm6-proposed.js";
import { DraftSession, serialize, decodeText, undo, redo, undoDepth, redoDepth, RequestFence, MAX_EVENTS, recovery, existence } from "./cm6-session.js";
import { pairedRows, resolveAnchor } from "./cm6-paired.js";
import { rowDecorations, estimateHeights, ROW_HEIGHT } from "./cm6-paired-view.js";
const theme = EditorView.theme({ "&": { height: "100%", backgroundColor: "var(--ha-card-bg,#fff)", color: "var(--ha-text,#222)" }, ".cm-scroller": { overflowY: "scroll", scrollbarGutter: "stable", fontFamily: "monospace", fontSize: "13px", lineHeight: "20px" }, ".cm-content": { padding: "4px 0", minWidth: "0", width: "100%" }, ".cm-line": { padding: "0" }, ".paired-row": { position: "relative", boxSizing: "border-box", paddingLeft: "62px", paddingRight: "4px", lineHeight: "20px", overflow: "hidden" }, ".paired-row-text": { display: "block", whiteSpace: "pre-wrap", overflowWrap: "anywhere", minHeight: "20px", tabSize: "4" }, ".paired-number": { position: "absolute", left: "0", top: "0", width: "40px", textAlign: "right", color: "var(--ha-muted,#777)" }, ".paired-sign": { color: "color-mix(in srgb,var(--diff-color) 75%,var(--ha-text,#222))", fontWeight: "600", position: "absolute", left: "44px", top: "0", width: "14px" }, ".paired-row.removed": { "--diff-color": "#d33", backgroundColor: "color-mix(in srgb,var(--diff-color) 9%,var(--ha-card-bg,#fff))" },
  ".paired-row.added": { "--diff-color": "#198c35", backgroundColor: "color-mix(in srgb,var(--diff-color) 9%,var(--ha-card-bg,#fff))" },
  ".paired-row.alignment": { backgroundColor: "var(--ha-code-bg,rgba(127,127,127,.05))" },
  ".active-block": { boxShadow: "inset 2px 0 #888, inset -2px 0 #888" },
  ".frame-top": { borderTop: "none", backgroundImage: "linear-gradient(#888,#888)", backgroundSize: "100% 2px", backgroundRepeat: "no-repeat" },
  ".frame-bottom::after": { content: '\"\"', position: "absolute", left: "0", right: "0", bottom: "0", height: "2px", background: "#888" },
  ".paired-row.accepted": { backgroundColor: "color-mix(in srgb,var(--diff-color) 3%,var(--ha-card-bg,#fff))" },
  ".changed-span": { backgroundColor: "color-mix(in srgb,var(--diff-color) 29%,var(--ha-card-bg,#fff))", boxDecorationBreak: "clone" },
  ".changed-span.accepted-part": { backgroundColor: "color-mix(in srgb,var(--diff-color) 11%,var(--ha-card-bg,#fff))" },
  ".selected-span": { textDecoration: "none", backgroundColor: "color-mix(in srgb,var(--ha-primary,#0388cc) 35%,var(--ha-card-bg,#fff))", outline: "1px solid color-mix(in srgb,var(--ha-primary,#0388cc) 75%,var(--ha-text,#222))", outlineOffset: "-1px" },
  ".selected-span.accepted-part": { backgroundColor: "color-mix(in srgb,var(--ha-primary,#0388cc) 15%,var(--ha-card-bg,#fff))" },
  ".cm-content .cm-changedLine": { backgroundColor: "color-mix(in srgb,#198c35 3%,var(--ha-card-bg,#fff))" },
  ".cm-content .cm-deletedChunk": { backgroundColor: "color-mix(in srgb,#d33 3%,var(--ha-card-bg,#fff))" },
  ".cm-content .cm-changedText": { backgroundColor: "color-mix(in srgb,#198c35 11%,var(--ha-card-bg,#fff))", backgroundImage: "none", textDecoration: "none" },
  ".cm-deletedChunk .cm-deletedText": { backgroundColor: "color-mix(in srgb,#d33 11%,var(--ha-card-bg,#fff))", backgroundImage: "none", textDecoration: "none" },
  "@media (forced-colors: active)": {
    ".paired-row": { backgroundColor: "Canvas", color: "CanvasText" },
    ".changed-span": { border: "1px solid GrayText", boxSizing: "border-box" },
    ".changed-span.accepted-part": { borderStyle: "dashed" },
    ".selected-span, .selected-span.accepted-part": { backgroundColor: "Highlight", color: "HighlightText", outline: "2px solid Highlight", outlineOffset: "1px", forcedColorAdjust: "none" },
    ".cm-content .cm-changedText, .cm-deletedChunk .cm-deletedText": { border: "1px dashed GrayText", backgroundColor: "Canvas", color: "CanvasText" },
    ".active-block": { borderLeft: "2px solid CanvasText", borderRight: "2px solid CanvasText" },
    ".frame-top": { borderTop: "2px solid CanvasText" },
    ".frame-bottom": { borderBottom: "2px solid CanvasText" }
  }
});
const mark = StateEffect.define();
const decorations = StateField.define({ create: () => Decoration.none, update: (value, tr) => {
  for (const effect of tr.effects) if (effect.is(mark)) return effect.value;
  return value.map(tr.changes);
}, provide: (field) => EditorView.decorations.from(field) });
class CM6Prototype extends LitElement {
  static properties = { snapshot: { attribute: false }, message: { state: true }, busy: { state: true }, direction: { state: true }, editing: { state: true }, linked: { state: true }, reviewResult: { state: true }, confirmOpen: { state: true }, restored: { attribute: false }, fileMode: { type: Boolean }, wrapLines: { type: Boolean } };
  static styles = css`:host{--comparison-height:280px;display:block;width:100%;min-width:0;margin:0;padding:0 0 0 24px;color:var(--ha-text,#222);font-family:system-ui;box-sizing:border-box}.linked-control{margin-left:auto}.controls{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.pane{height:var(--comparison-height);border:1px solid var(--ha-border,#888);margin:0;overflow:hidden;box-sizing:border-box}.pane-head{padding:0;box-sizing:border-box}.pane-head[data-pane-header="result"]{margin-top:20px}.pane-caption{display:block;box-sizing:border-box;width:100%;padding:6px 8px;font-size:13px;font-weight:600;line-height:20px;color:var(--ha-text,#222);background:color-mix(in srgb,var(--ha-primary,#0388cc) 14%,var(--ha-card-bg,#fff));border-top:1px solid color-mix(in srgb,var(--ha-primary,#0388cc) 35%,var(--ha-border,#888))}.pane{margin-top:0}.pane-title{display:flex;align-items:baseline;justify-content:flex-end;padding:8px 0;gap:12px;flex-wrap:wrap;box-sizing:border-box}.pane-title vaadin-checkbox{margin-left:auto;margin-right:0}.pane-title:has(vaadin-checkbox) .pane-actions{margin-left:0}.pane-actions{display:flex;align-items:baseline;gap:6px;margin-left:auto;width:max-content;flex:none}.pane-actions vaadin-button{width:max-content;flex:none}.pane-head.narrow .pane-actions{flex-basis:100%;display:flex;flex-direction:column;align-items:flex-end}.file-tools{margin-left:auto;display:inline-flex;align-items:center;gap:8px}.pane-actions vaadin-button{box-sizing:border-box;white-space:nowrap}.pane-actions vaadin-button::part(label){white-space:nowrap}.block-status{margin:0 0 12px;padding:6px 8px;box-sizing:border-box;height:34px;min-height:34px;font-size:.75rem;line-height:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ha-text,#222);background:var(--ha-card-bg,#fff);border:1px solid var(--ha-border,#888)}#proposed{margin-bottom:0}h1{font-size:1.3rem;margin:0 0 6px}p{margin:6px 0}vaadin-select{width:160px}.conflict{padding:10px;border:2px solid #b33}@media(max-width:500px){:host{--comparison-height:240px}}`;
  constructor() {
    super();
    this.editDiff = editCompartment;
    this.wrapLines = true;
    this.direction = "ha-to-git";
    this.message = "";
    this.busy = false;
    this.editing = false;
    this.generation = 0;
    this.requests = new RequestFence();
    this.active = "";
    this.selected = { source: "", result: "" };
    this.viewGeneration = 0;
    this.linked = true;
    this.lastScrolled = "source";
  }
  render() {
    return html`${this.fileMode ? "" : html`<h1>Proposed / Result</h1><p><strong>${this.snapshot?.path}</strong> · ${this.session?.dirty ? "Modified draft" : "Unchanged target"}</p>`}<div class="controls">${this.fileMode ? "" : html`<vaadin-select label="Direction" .value=${this.direction} .items=${[{ label: "HA \u2192 Git", value: "ha-to-git" }, { label: "Git \u2192 HA", value: "git-to-ha" }]} @value-changed=${this.changeDirection}></vaadin-select>`}${this.fileMode ? "" : html`<span class="file-tools"><vaadin-checkbox label="Wrap Lines" .checked=${this.wrapLines} @checked-changed=${(e) => this.setWrap(e.detail.value)}></vaadin-checkbox><vaadin-button theme="secondary" ?disabled=${this.busy} @click=${this.reloadFile}>Reload File</vaadin-button></span>`}<vaadin-button theme="secondary" ?disabled=${this.busy || !!this.session?.conflict || !(this.pendingCount || this.session?.emptyCreationAvailable)} @click=${() => this.includeAll()}>Include All Changes</vaadin-button>${this.session?.emptyCreationAvailable ? html`<span>Create an empty file with Include All Changes.</span>` : ""}<vaadin-button theme="secondary" @click=${() => {
      this.pendingDirection = null;
      this.openReset();
    }}>Clean All Changes</vaadin-button><vaadin-button theme="secondary" ?disabled=${!this.session || !undoDepth(this.session.state)} @click=${() => this.history(undo)}>Undo</vaadin-button><vaadin-button theme="secondary" ?disabled=${!this.session || !redoDepth(this.session.state)} @click=${() => this.history(redo)}>Redo</vaadin-button><vaadin-checkbox class="linked-control" label="Linked Scrolling" .checked=${this.linked} @checked-changed=${(e) => {
      this.linked = e.detail.value;
      if (this.linked) this.linkScroll(this.lastScrolled);
    }}></vaadin-checkbox></div>${this.session?.conflict ? html`<p class="conflict" role="alert">Conflict: ${this.session.conflict} Exact draft and history preserved. Reload again or confirm Clean All Changes to the latest successfully loaded pair.</p>` : ""}<p role="status">${this.message}</p>${this.paneHeader("source")}<div id="proposed" class="pane"></div>${this.comparisonError ? html`<p class="comparison-error" role="alert">Comparison unavailable: ${this.comparisonError}</p>` : ""}${this.paneHeader("result")}<div id="included" class="pane" ?hidden=${this.editing}></div><div ?hidden=${!this.editing}><div id="edit" class="pane"></div></div><vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" header=${this.pendingDirection ? "Change Direction?" : "Clean All Changes?"} .opened=${this.confirmOpen || false} cancel-button-visible confirm-text=${this.pendingDirection ? "Discard draft and switch" : "Clean All Changes"} @cancel=${this.cancelConfirmation} @confirm=${this.confirmReset}>${this.pendingDirection ? "Discard the current draft and its history, then start the other direction from the latest loaded file pair. Cancel keeps the current direction and draft." : "Clear accepted and manual draft changes using the latest loaded file pair. One Undo restores the whole draft. Cancel keeps it."}</vaadin-confirm-dialog>`;
  }
  updated() {
    if(this.isConnected===false){this.actionsObserver?.disconnect();return;}
    this.actionsObserver?.disconnect();
    this.actionsObserver = new ResizeObserver(() => this.fitActions());
    for (const header of this.renderRoot.querySelectorAll(".pane-head")) this.actionsObserver.observe(header);
    this.fitActions();
  }
  fitActions() {
    for (const header of this.renderRoot.querySelectorAll(".pane-head")) {
      const group = header.querySelector(".pane-actions"), edit = header.querySelector("vaadin-checkbox");
      const buttons = [...group.querySelectorAll("vaadin-button")];
      const required = (edit ? edit.getBoundingClientRect().width + 12 : 0) + buttons.reduce((n, b) => n + b.getBoundingClientRect().width, 0) + 12;
      header.classList.toggle("narrow", required > header.clientWidth - 0.5);
    }
  }
  firstUpdated() {
    if(this.isConnected===false)return;
    this.beforeUnload = (e) => {
      if (this.session?.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", this.beforeUnload);
    this.fontHandler = () => {
      if (this.plan && this.proposed && this.included) this.resetRowLayout();
    };
    document.fonts?.addEventListener("loadingdone", this.fontHandler);
    if (this.restored) {
      const saved = this.restored;
      this.direction = saved.session.direction;
      this.editing = saved.editing;
      this.linked = saved.linked;
      this.lastScrolled = saved.lastScrolled || "source";
      this.resumeAnchors = saved.anchors || { source: saved.anchor, result: saved.anchor };
      let session = saved.session;
      session.refusal.notify = (message) => this.message = message;
      session.state = session.state.update({ effects: uiCompartment.reconfigure(this.uiExtensions()), annotations: Transaction.addToHistory.of(false) }).state;
      session = session.reload(this.snapshot, this.extensions(), (message) => this.message = message);
      this.install(session);
      if (saved.anchor) {
        this.pendingAnchor = saved.anchor;
        this.restoreAnchor(saved.anchor, "result");
      }
      this.restored = null;
      this.resumeAnchors = null;
    } else this.install(new ProposedSession(this.snapshot, this.direction, this.extensions(), (message) => this.message = message));
  }
  extensions() {
    return [uiCompartment.of([])];
  }
  uiExtensions() {
    return [theme, this.editDiff.of([]), wrapCompartment.of(this.wrapExtensions()), keymap.of([...defaultKeymap, ...historyKeymap]), EditorState.transactionFilter.of((tr) => (tr.docChanged || tr.effects.some(effect => effect.is(existence))) && this.session?.events >= MAX_EVENTS && !tr.isUserEvent("undo") && !tr.isUserEvent("redo") && !tr.annotation(recovery) ? [] : tr)];
  }
  wrapExtensions() {
    return [this.wrapLines ? EditorView.lineWrapping : [], EditorView.theme({ ".cm-content .cm-deletedLine": { whiteSpace: this.wrapLines ? "pre-wrap" : "pre", overflowWrap: this.wrapLines ? "anywhere" : "normal" } })];
  }
  setWrap(value) {
    if (value === this.wrapLines) return;
    const anchors = { source: this.captureAnchor("source"), result: this.captureAnchor("result") };
    this.wrapLines = value;
    if (this.session) {
      const tr = this.session.state.update({ effects: wrapCompartment.reconfigure(this.wrapExtensions()), annotations: Transaction.addToHistory.of(false) });
      this.session.update(tr);
      this.updateEditor([tr]);
      this.resetRowLayout();
      this.pendingAnchor = anchors[this.lastScrolled];
      this.pendingIndependent = anchors;
      this.restoreAnchor(anchors[this.lastScrolled]);
    }
    this.dispatchEvent(new CustomEvent("wrap-lines-changed", { detail: value, bubbles: true, composed: true }));
  }
  unwrappedWidth() {
    if (this.wrapLines) return 0;
    const canvas = document.createElement("canvas"), context = canvas.getContext("2d");
    context.font = "13px monospace";
    let max = 0;
    for (const row of this.plan.rows) for (const kind of ["source", "result"]) max = Math.max(max, context.measureText(row[kind].text.replace(/\t/g, "    ")).width);
    return Math.ceil(max + 68);
  }
  captureCandidate() {
    if (!this.session || this.session.conflict || this.comparisonError || this.busy) throw Error("Reload or resolve this file before continuing.");
    return Object.freeze({path:this.session.snapshot.path, identity:this.session.snapshot.identity,
      revision:this.session.revision, result_exists:this.session.resultExists, result:serialize(this.session.state)});
  }
  suspend() {
    if (!this.session) return this.restored || null;
    const anchors = { source: this.captureAnchor("source"), result: this.captureAnchor("result") };
    const saved = { session: this.session, editing: this.editing, linked: this.linked, lastScrolled: this.lastScrolled, anchors, anchor: anchors.result };
    this.session.state = this.session.state.update({ effects: uiCompartment.reconfigure([]), annotations: Transaction.addToHistory.of(false) }).state;
    this.session.refusal.notify = () => {
    };
    return saved;
  }
  install(session) {
    session.state = session.state.update({ effects: uiCompartment.reconfigure(this.uiExtensions()), annotations: Transaction.addToHistory.of(false) }).state;
    this.modeGeneration = (this.modeGeneration || 0) + 1;
    this.controller?.abort();
    this.busy = false;
    this.editorScrollCleanup?.();
    this.editor?.destroy();
    this.editor = null;
    this.session = session;
    session.refusal.notify = (message) => this.message = message;
    this.snapshot = session.snapshot;
    this.stale = !!session.conflict;
    this.reviewResult = null;
    this.requests.cancel();
    this.generation++;
    this.active = "";
    this.refresh();
  }
  paneHeader(kind) {
    const model = this.presentations?.[kind]?.model || [], key = this.selected?.[kind], block = model.find((block2) => block2.key === key), index = block ? model.indexOf(block) : -1, token = this.session?.token();
    return html`<section class="pane-head" data-pane-header=${kind}><div class="pane-title">${kind === "result" ? html`<vaadin-checkbox label="Edit Result" .checked=${this.editing} @checked-changed=${this.toggleEdit}></vaadin-checkbox>` : ""}<div class="pane-actions"><vaadin-button theme="secondary small" data-action="previous" data-pane=${kind} aria-label="Previous Change" ?disabled=${!model.length || this.active === key && index <= 0 || kind === "result" && this.editing} @click=${() => this.navigateBlock(kind, -1)}>Previous Change</vaadin-button><vaadin-button theme="secondary small" data-action="next" data-pane=${kind} aria-label="Next Change" ?disabled=${!model.length || this.active === key && index >= model.length - 1 || kind === "result" && this.editing} @click=${() => this.navigateBlock(kind, 1)}>Next Change</vaadin-button><vaadin-button theme="primary small" data-action="transfer" data-pane=${kind} ?disabled=${!block || block.blocked || block.accepted || this.active !== block.key || !!this.session?.conflict || kind === "result" && this.editing} @focus=${() => {
      if (block) this.selectBlock(block.key);
    }} @click=${() => {
      if (block) this.move(kind, block.key, token);
    }}>${kind === "source" ? "Include Change" : "Exclude Change"}</vaadin-button></div></div><span class="pane-caption">${kind === "source" ? this.direction === "ha-to-git" ? "Proposed: From Live HA version" : "Proposed: From Git version" : this.direction === "ha-to-git" ? "Result: To be committed to Git" : "Result: To be applied to live HA"}</span></section>`;
  }
  blockStatus() {
    if (this.comparisonError) return `Comparison unavailable: ${this.comparisonError}`;
    for (const kind of ["source", "result"]) {
      if (kind === "result" && this.editing) continue;
      const model = this.presentations?.[kind]?.model || [];
      const index = model.findIndex((block) => block.key === this.active);
      if (index >= 0) return `${kind === "source" ? "Proposed" : "Result"} \xB7 Block ${index + 1}/${model.length} \xB7 ${this.blockExtent(model[index])}`;
    }
    return this.editing ? "Editing result. Select a Proposed change." : "Select a change in Proposed or Result.";
  }
  blockExtent(block) {
    const first = block.parts[0], last = block.parts.at(-1), doc = EditorState.create({ doc: this.session.targetText }).doc, a = doc.lineAt(first.from), b = doc.lineAt(last.to);
    return first.from === last.to ? `boundary at target ${a.number}:${first.from - a.from + 1}` : `target ${a.number}:${first.from - a.from + 1}\u2013${b.number}:${last.to - b.from + 1}`;
  }
  captureAnchor(kind = this.lastScrolled) {
    const view = kind === "source" ? this.proposed : this.editing ? this.editor : this.included;
    if (!view || !this.plan) return null;
    const padding = view.documentPadding?.top || 0;
    const height = view.scrollDOM.scrollTop - padding;
    const block = view.elementAtHeight(height);
    if (kind === "result" && this.editing) {
      const target = getOriginalDoc(view.state).toString(), result = view.state.doc.toString();
      const anchor = editAnchor(this.plan, block.from, target, result);
      if (!anchor.approximate) {
        const pos = editPosition(this.plan, anchor, target, result);
        anchor.offset = height - editLineTop(view, pos);
      }
      return anchor;
    }
    const index = Math.max(0, Math.min(this.plan.rows.length - 1, Math.floor(block.from / 2))), row = this.plan.rows[index];
    return { key: row.key, boundary: row.boundary, offset: height - (this.offsets[index] || 0) };
  }
  restoreAnchor(anchor, kind = this.lastScrolled) {
    if (!this.plan || !anchor) return;
    if (this.editing && this.editor) {
      this.restoreEditing(anchor, kind);
      return;
    }
    const index = resolveAnchor(this.plan.rows, anchor), views = this.linked && !this.editing ? [this.proposed, this.included] : [kind === "source" ? this.proposed : this.included];
    const max = Math.min(...views.filter(Boolean).map((view) => Math.max(0, view.scrollDOM.scrollHeight - view.scrollDOM.clientHeight)));
    for (const view of views.filter(Boolean)) {
      const top = Math.max(0, Math.min(max, (this.offsets[index] || 0) + (view.documentPadding?.top || 0) + Math.min(anchor.offset || 0, Math.max(0, this.heights[index] - 1))));
      this.expectedScroll ??= {};
      if (Math.abs(view.scrollDOM.scrollTop - top) > 0.5) {
        this.expectedScroll[view === this.proposed ? "source" : "result"] = top;
        view.scrollDOM.scrollTop = top;
      }
    }
  }
  refresh() {
    this.dispatchEvent(new CustomEvent("candidate-changed", {bubbles:true,composed:true}));
    this.snapshot = this.session.snapshot;
    const editAnchorBefore = this.editRestoreAnchor || (this.editing && this.editor ? this.captureAnchor("result") : null);
    this.editRestoreAnchor = null;
    if (this.editing) this.configureEdit();
    const resetEditor = this.editor && this.editor.state !== this.session.state;
    if (resetEditor) this.editor.setState(this.session.state);
    const anchors = this.resumeAnchors || { source: this.captureAnchor("source"), result: this.captureAnchor("result") };
    const previous = this.plan, previousHeights = this.heights, previousIntrinsic = this.intrinsic;
    const oldViews = { source: this.proposed, result: this.included };
    const effectiveWidth = this.proposed?.scrollDOM.clientWidth || this.renderRoot.querySelector("#proposed")?.clientWidth || 390;
    this.reviewResult = null;
    this.stale = !!this.session.conflict;
    this.viewGeneration++;
    const generation = this.viewGeneration;
    this.rowObserver?.disconnect();
    for (const [element, name, handler] of this.scrollListeners || []) element.removeEventListener(name, handler);
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
    this.comparisonError = "";
    let sourceBlocks = [], resultBlocks = [], source = this.session.targetText;
    try {
      sourceBlocks = this.session.sourceBlocks;
      resultBlocks = this.session.includedBlocks;
      source = decodeText(this.session.sourceRaw).text;
      this.plan = pairedRows(this.session.targetText, source, this.session.state.doc.toString(), sourceBlocks, resultBlocks);
    } catch (error) {
      this.comparisonError = error.message;
      this.plan = pairedRows(this.session.targetText, this.session.targetText, this.session.targetText);
    }
    this.selected ??= { source: "", result: "" };
    for (const [kind, model] of [["source", sourceBlocks], ["result", resultBlocks]]) {
      const selected = model.find((block) => block.key === this.selected[kind]);
      this.selected[kind] = selected?.key || model[0]?.key || "";
    }
    const active = [...sourceBlocks, ...resultBlocks].find((block) => block.key === this.active);
    this.active = active?.key || this.selected.source || this.selected.result || "";
    const compatible = !!oldViews.source && !!oldViews.result && previous?.displayDoc === this.plan.displayDoc && previous.rows.length === this.plan.rows.length && previous.rows.every((row, index) => row.key === this.plan.rows[index].key);
    this.contentWidth = this.unwrappedWidth();
    const estimated = this.wrapLines ? estimateHeights(this.plan.rows, effectiveWidth) : this.plan.rows.map(() => ROW_HEIGHT);
    this.intrinsic = { source: [], result: [] };
    this.heights = this.plan.rows.map((row, index) => {
      if (!compatible) return estimated[index];
      const old = previous.rows[index];
      for (const kind of ["source", "result"]) {
        const other = kind === "source" ? "result" : "source";
        if (row[kind].text === old[kind].text) this.intrinsic[kind][index] = previousIntrinsic?.[kind]?.[index];
        else if (row[kind].text === old[other].text) this.intrinsic[kind][index] = previousIntrinsic?.[other]?.[index];
      }
      const samePair = row.source.text === old.source.text && row.result.text === old.result.text || row.source.text === old.result.text && row.result.text === old.source.text;
      return samePair ? previousHeights[index] : Math.max(previousHeights[index], estimated[index]);
    });
    this.rebuildOffsets();
    this.measurePass = 0;
    this.expectedScroll ??= {};
    this.presentations = {};
    this.initialScrollTargets = {};
    this.pendingCount = sourceBlocks.flatMap((block) => block.parts).filter((part) => !part.included).length;
    const models = { source: this.comparisonError ? [] : sourceBlocks, result: this.comparisonError ? [] : resultBlocks };
    if (compatible) {
      this.proposed = oldViews.source;
      this.included = oldViews.result;
      for (const kind of ["source", "result"]) this.presentations[kind] = { view: oldViews[kind], model: models[kind] };
      this.updateRows();
    } else {
      oldViews.source?.destroy();
      oldViews.result?.destroy();
      for (const [kind, name] of [["source", "proposed"], ["result", "included"]]) {
        const anchor = this.linked && !this.editing ? anchors[this.lastScrolled] : anchors[kind];
        const row = resolveAnchor(this.plan.rows, anchor);
        const initialScroll = this.initialScrollHandler(row * 2,
          () => generation === this.viewGeneration,
          view => this.restoreInitialScroll(view, kind, anchor));
        const view = new EditorView({ root: this.renderRoot, parent: this.renderRoot.querySelector("#" + name), state: this.projectionState(kind, initialScroll), scrollTo: EditorView.scrollIntoView(row * 2, { y: "start", yMargin: 0 }) });
        this.presentations[kind] = { view, model: models[kind] };
        this.initialScrollTargets[kind] = Math.max(0, Math.min(view.scrollDOM.scrollHeight - view.scrollDOM.clientHeight, (this.offsets[row] || 0) + view.documentPadding.top));
        if (kind === "source") this.proposed = view;
        else this.included = view;
      }
    }
    this.scrollListeners = [];
    for (const [kind, { view }] of Object.entries(this.presentations)) {
      view.scrollDOM.tabIndex = 0;
      view.scrollDOM.setAttribute("aria-label", kind === "source" ? "Proposed code" : "Result code");
      this.expectedScroll[kind] = view.scrollDOM.scrollTop;
      const intent = () => {
        if (this.editing && kind === "result") return;
        this.userIntentEpoch = (this.userIntentEpoch || 0) + 1;
        delete this.initialScrollTargets[kind];
        this.expectedScroll[kind] = null;
        this.lastScrolled = kind;
        this.pendingAnchor = null;
        this.pendingIndependent = null;
        this.measurePass = 0;
      };
      const scroll = () => {
        if (this.editing && kind === "result") return;
        const expected = this.expectedScroll[kind];
        if (expected !== null && expected !== void 0 && Math.abs(view.scrollDOM.scrollTop - expected) < 1) {
          this.expectedScroll[kind] = null;
          return;
        }
        const initial = this.initialScrollTargets[kind];
        delete this.initialScrollTargets[kind];
        if (initial !== void 0 && Math.abs(view.scrollDOM.scrollTop - initial) < 1) return;
        this.userIntentEpoch = (this.userIntentEpoch || 0) + 1;
        this.expectedScroll[kind] = null;
        this.lastScrolled = kind;
        this.pendingAnchor = null;
        this.pendingIndependent = null;
        this.measurePass = 0;
        if (this.linked) this.linkScroll(kind);
        this.queueMeasure();
      };
      for (const [name, handler] of [["scroll", scroll], ["wheel", intent], ["touchstart", intent], ["pointerdown", intent], ["keydown", intent]]) {
        view.scrollDOM.addEventListener(name, handler, { passive: true });
        this.scrollListeners.push([view.scrollDOM, name, handler]);
      }
    }
    this.layoutWidth = this.renderRoot.host.clientWidth || 390;
    this.rowObserver = new ResizeObserver(() => {
      if (generation === this.viewGeneration) {
        const width = this.renderRoot.host.clientWidth;
        if (Math.abs(width - this.layoutWidth) > 0.5) this.resetRowLayout(width);
      }
    });
    this.rowObserver.observe(this.renderRoot.host);
    this.pendingAnchor = anchors[this.lastScrolled];
    this.pendingIndependent = anchors;
    if (!compatible) {
      const epoch = this.userIntentEpoch || 0;
      for (const { view } of Object.values(this.presentations)) view.requestMeasure({ read: () => null, write: () => {
        if (generation !== this.viewGeneration || epoch !== (this.userIntentEpoch || 0)) return;
        if (this.linked && !this.editing) this.restoreAnchor(anchors[this.lastScrolled]);
        else for (const kind of ["source", "result"]) this.restoreAnchor(anchors[kind], kind);
      } });
    }
    this.queueMeasure();
    if (this.editing) {
      this.mountEditor(this.resumeAnchors?.result || void 0);
      if (editAnchorBefore && (resetEditor || this.editNeedsRestore)) {
        this.editNeedsRestore = false;
        this.restoreEditing(editAnchorBefore, "result");
        const mode = this.modeGeneration, epoch = this.userIntentEpoch || 0;
        this.editor.requestMeasure({ read: () => null, write: () => {
          if (mode === this.modeGeneration && epoch === (this.userIntentEpoch || 0) && this.editing) this.restoreEditing(editAnchorBefore, "result");
        } });
      }
    }
    this.requestUpdate();
  }
  initialScrollHandler(pos, valid, restore) {
    const epoch = this.userIntentEpoch || 0;
    let pending = true;
    return EditorView.scrollHandler.of((view, range, options) => {
      if (!pending) return false;
      pending = false;
      if (this.isConnected === false || epoch !== (this.userIntentEpoch || 0) || !valid(view)
          || range.from !== pos || range.to !== pos || options.y !== "start" || options.yMargin !== 0) return false;
      restore(view);
      return true;
    });
  }
  restoreInitialScroll(view, kind, anchor, pos) {
    const row = resolveAnchor(this.plan.rows, anchor);
    const top = kind === "edit" ? editLineTop(view, pos) : this.offsets[row] || 0;
    const destination = Math.max(0, Math.min(view.scrollDOM.scrollHeight - view.scrollDOM.clientHeight,
      top + (view.documentPadding?.top || 0) + (anchor?.offset || 0)));
    if (kind === "edit") this.editExpected = destination;
    else this.expectedScroll[kind] = destination;
    view.scrollDOM.scrollTop = destination;
  }
  projectionState(kind, initialScroll = []) {
    return EditorState.create({ doc: this.plan.displayDoc, extensions: [theme, initialScroll, EditorState.readOnly.of(true), EditorView.editable.of(false), decorations.init(() => rowDecorations(this, kind, this.plan, this.heights, this.active)), EditorView.updateListener.of((update) => {
      if (update.viewportChanged) this.queueMeasure();
    })] });
  }
  resetRowLayout(width = this.layoutWidth) {
    const anchors = { source: this.captureAnchor("source"), result: this.captureAnchor("result") };
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
    cancelAnimationFrame(this.scrollFrame);
    this.layoutWidth = width;
    this.intrinsic = { source: [], result: [] };
    this.contentWidth = this.unwrappedWidth();
    this.heights = this.wrapLines ? estimateHeights(this.plan.rows, width) : this.plan.rows.map(() => ROW_HEIGHT);
    this.rebuildOffsets();
    this.resetProjectionGeometry();
    this.pendingAnchor = anchors[this.lastScrolled];
    this.pendingIndependent = anchors;
    this.measurePass = 0;
    this.queueMeasure();
  }
  resetProjectionGeometry() {
    for (const [kind, { view }] of Object.entries(this.presentations)) {
      view.setState(this.projectionState(kind));
      view.contentDOM.style.width = this.wrapLines ? "100%" : this.contentWidth + "px";
      view.contentDOM.style.minWidth = this.wrapLines ? "0" : this.contentWidth + "px";
      this.expectedScroll[kind] = view.scrollDOM.scrollTop;
    }
  }
  rebuildOffsets() {
    this.offsets = [];
    let total = 0;
    for (const height of this.heights) {
      this.offsets.push(total);
      total += height;
    }
  }
  updateRows() {
    this.rebuildOffsets();
    for (const view of [this.proposed, this.included].filter(Boolean)) {
      view.contentDOM.style.width = this.wrapLines ? "100%" : this.contentWidth + "px";
      view.contentDOM.style.minWidth = this.wrapLines ? "0" : this.contentWidth + "px";
    }
    for (const [kind, presentation] of Object.entries(this.presentations || {})) presentation.view.dispatch({ effects: mark.of(rowDecorations(this, kind, this.plan, this.heights, this.active)) });
  }
  queueMeasure() {
    if (this.measureFrame || !this.proposed || !this.included || this.editing) return;
    const generation = this.viewGeneration;
    const ticket = requestAnimationFrame(() => {
      if (this.measureFrame === ticket) this.measureFrame = 0;
      if (generation !== this.viewGeneration || this.measurePass >= 3 || !this.wrapLines) return;
      this.measurePass++;
      const observations = { source: /* @__PURE__ */ new Map(), result: /* @__PURE__ */ new Map() };
      for (const [kind, { view }] of Object.entries(this.presentations)) for (const element of view.dom.querySelectorAll(".paired-row")) {
        const index = this.plan.rowIndex.get(element.dataset.rowKey) ?? -1;
        if (index >= 0) observations[kind].set(index, Math.max(ROW_HEIGHT, element.querySelector(".paired-row-text").getBoundingClientRect().height));
      }
      let changed = false;
      for (const kind of ["source", "result"]) for (const [index, height] of observations[kind]) this.intrinsic[kind][index] = height;
      const indices = /* @__PURE__ */ new Set([...observations.source.keys(), ...observations.result.keys()]);
      const anchor = this.pendingAnchor || this.captureAnchor(), independent = this.pendingIndependent || { source: this.captureAnchor("source"), result: this.captureAnchor("result") };
      for (const index of indices) {
        const height = Math.max(ROW_HEIGHT, this.intrinsic.source[index] ?? this.heights[index], this.intrinsic.result[index] ?? this.heights[index]);
        if (Math.abs(height - this.heights[index]) > 0.5) {
          this.heights[index] = height;
          changed = true;
        }
      }
      if (changed) {
        this.rebuildOffsets();
        this.resetProjectionGeometry();
      }
      if (!this.linked && !this.editing) {
        for (const kind of ["source", "result"]) this.restoreAnchor(independent[kind], kind);
      } else this.restoreAnchor(anchor);
      this.pendingAnchor = null;
      this.pendingIndependent = null;
      if (changed) this.queueMeasure();
    });
    this.measureFrame = ticket;
  }
  selectBlock(key) {
    let kind;
    for (const side of ["source", "result"]) if (this.presentations?.[side]?.model.some((block) => block.key === key)) kind = side;
    if (!kind) return;
    this.active = key;
    this.selected[kind] = key;
    this.updateRows();
    this.requestUpdate();
  }
  navigateBlock(kind, step) {
    const model = this.presentations?.[kind]?.model || [];
    if (!model.length) return;
    const current = model.findIndex((block2) => block2.key === this.selected[kind]), index = Math.max(0, Math.min(model.length - 1, current + step)), block = model[index];
    this.selectBlock(block.key);
    const row = this.plan.blockRows[kind].get(block.key)?.[0];
    if (row !== void 0) {
      const view = kind === "source" ? this.proposed : this.included;
      const anchor = { key: this.plan.rows[row].key, boundary: this.plan.rows[row].boundary, offset: 0 };
      this.lastScrolled = kind;
      this.pendingAnchor = anchor;
      this.pendingIndependent = null;
      this.measurePass = 0;
      this.restoreAnchor(anchor, kind);
      this.queueMeasure();
    }
  }
  linkScroll(kind) {
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = requestAnimationFrame(() => {
      if (!this.linked) return;
      if (this.editing) {
        this.restoreEditing(this.captureAnchor(this.lastScrolled), this.lastScrolled, true);
        return;
      }
      this.restoreAnchor(this.captureAnchor(this.lastScrolled), this.lastScrolled);
    });
  }
  updateEditor(transactions, intent = "change") {
    if (transactions.length) this.emitMutation(intent, transactions[0].startState);
    if (!this.editor) return;
    let anchor = null;
    try {
      anchor = this.captureAnchor("result");
    } catch {
      this.message = "Scroll context unavailable; draft preserved.";
    }
    this.editor.update(transactions);
    if (this.editor.state !== this.session.state) {
      this.editor.setState(this.session.state);
      this.editRestoreAnchor = anchor;
      this.editNeedsRestore = true;
    }
  }
  emitMutation(intent, beforeState, contextChanged = false) {
    if (!contextChanged && serialize(beforeState) === serialize(this.session.state)) return;
    const session = this.session;
    this.dispatchEvent(new CustomEvent("result-mutated", {bubbles:true,composed:true,detail:{
      actor:this, session, revision:session.revision, intent, path:session.snapshot.path,
      identity:session.snapshot.identity, direction:session.direction
    }}));
  }
  dispatch(spec, refresh = true, intent = "change") {
    const before = this.session.revision, tr = this.session.state.update(spec);
    this.session.update(tr);
    this.updateEditor([tr], intent);
    if (this.session.revision !== before) {
      if (serialize(tr.startState) === serialize(this.session.state)) this.emitMutation(intent,tr.startState,true);
      if (refresh) this.refresh();
      return true;
    }
    return false;
  }
  move(kind, key, token) {
    try {
      if (this.active !== key) throw Error("Select this block with Previous/Next or its code before transferring.");
      const block = (kind === "source" ? this.session.sourceBlocks : this.session.includedBlocks).find((b) => b.key === key);
      if (!block) throw Error("Block changed; choose again.");
      const first = block.parts[0];
      const changed = this.dispatch(this.session.moveBlock(kind, key, token), false, kind === "source" ? "include" : "change");
      if (changed) {
        const peers = kind === "source" ? this.session.includedBlocks : this.session.sourceBlocks;
        const peer = peers.find((b) => b.parts.some((p) => p.from === first.from));
        this.active = peer?.key || "";
        if (peer) this.selected[kind === "source" ? "result" : "source"] = peer.key;
        this.refresh();
      }
      this.message = changed ? "Block moved. Native Undo restores it." : "Draft unchanged; document/session limits.";
    } catch (e) {
      this.message = e.message;
    }
  }
  includeAll() {
    try {
      const changed = this.dispatch(this.session.includeAll(this.session.token()), true, "include-all");
      this.message = changed ? "All pending changes included. Undo restores the draft." : "Draft unchanged.";
    } catch (error) {
      this.message = error.message;
    }
  }
  history(command) {
    const changed = command({ get state() {
      return this.owner.session.state;
    }, owner: this, dispatch: (tr) => {
      const revision = this.session.revision;
      this.session.update(tr);
      this.updateEditor([tr]);
      if (this.session.revision !== revision && serialize(tr.startState) === serialize(this.session.state)) this.emitMutation("change",tr.startState,true);
      this.refresh();
    } });
    if (changed) this.message = command === undo ? "Undid the last draft change." : "Redid the last draft change.";
  }
  configureEdit() {
    let original;
    try {
      original = getOriginalDoc(this.session.state).toString();
    } catch {
    }
    if (original === this.session.targetText) return;
    const tr = this.session.state.update({ effects: this.editDiff.reconfigure(editExtensions(this.session.targetText)), annotations: Transaction.addToHistory.of(false) });
    this.session.update(tr);
  }
  restoreEditing(anchor, kind, followersOnly = false) {
    if (!anchor || !this.editor) return;
    const index = resolveAnchor(this.plan.rows, anchor);
    if ((!followersOnly || kind !== "source") && (this.linked || kind === "source")) {
      const top = Math.max(0, Math.min(this.proposed.scrollDOM.scrollHeight - this.proposed.scrollDOM.clientHeight, (this.offsets[index] || 0) + (this.proposed.documentPadding?.top || 0) + (anchor.offset || 0)));
      this.expectedScroll.source = top;
      this.proposed.scrollDOM.scrollTop = top;
    }
    if ((!followersOnly || kind !== "result") && (this.linked || kind === "result")) {
      const pos = editPosition(this.plan, anchor, this.session.targetText, this.session.state.doc.toString());
      const realAnchor = editAnchor(this.plan, pos, this.session.targetText, this.session.state.doc.toString());
      const realIndex = resolveAnchor(this.plan.rows, realAnchor);
      const offset = anchor.approximate || realAnchor.approximate ? 0 : (anchor.offset || 0) + (this.offsets[index] || 0) - (this.offsets[realIndex] || 0);
      const top = Math.max(0, Math.min(this.editor.scrollDOM.scrollHeight - this.editor.scrollDOM.clientHeight, editLineTop(this.editor, pos) + (this.editor.documentPadding?.top || 0) + offset));
      this.editExpected = top;
      this.editor.scrollDOM.scrollTop = top;
    }
  }
  toggleEdit(e) {
    const value = e.detail.value;
    if (value === this.editing) return;
    const anchor = this.captureAnchor("result") || this.captureAnchor("source");
    const sourceAnchor = this.captureAnchor("source");
    const generation = this.modeGeneration = (this.modeGeneration || 0) + 1;
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
    this.editing = value;
    this.updateComplete.then(() => {
      if (generation !== this.modeGeneration || this.isConnected === false) return;
      if (this.editing) this.mountEditor(anchor);
      else {
        this.editorScrollCleanup?.();
        this.editorScrollCleanup = null;
        this.editor?.destroy();
        this.editor = null;
        this.pendingAnchor = anchor;
        this.pendingIndependent = { source: sourceAnchor, result: anchor };
        this.measurePass = 0;
        this.restoreAnchor(anchor, "result");
        const epoch = this.userIntentEpoch || 0;
        this.included.requestMeasure({ read: () => null, write: () => {
          if (generation === this.modeGeneration && epoch === (this.userIntentEpoch || 0) && !this.editing) this.restoreAnchor(anchor, "result");
        } });
        this.queueMeasure();
      }
    });
  }
  mountEditor(anchor = this.captureAnchor("source")) {
    if (this.editor) {
      this.editorGeneration = this.modeGeneration;
      return;
    }
    this.configureEdit();
    const pos = editPosition(this.plan, anchor, this.session.targetText, this.session.state.doc.toString());
    const mode = this.modeGeneration;
    const initialScroll = this.initialScrollHandler(pos,
      () => mode === this.modeGeneration && this.editing,
      view => this.restoreInitialScroll(view, "edit", anchor, pos));
    const initial = this.session.state.update({effects:this.editDiff.reconfigure([editExtensions(this.session.targetText), initialScroll]), annotations:Transaction.addToHistory.of(false)});
    this.session.update(initial);
    this.editor = new EditorView({ root: this.renderRoot, parent: this.renderRoot.querySelector("#edit"), state: this.session.state, scrollTo: EditorView.scrollIntoView(pos, { y: "start", yMargin: 0 }), dispatchTransactions: (trs) => {
      for (const tr of trs) this.session.update(tr);
      this.updateEditor(trs);
      if (trs.some((tr) => tr.docChanged) || this.editor.state !== trs.at(-1)?.state) this.refresh();
    } });
    const view = this.editor;
    this.restoreEditing(anchor, "result");
    this.editorGeneration = this.modeGeneration;
    const intent = () => {
      this.editExpected = void 0;
      this.userIntentEpoch = (this.userIntentEpoch || 0) + 1;
      this.lastScrolled = "result";
    };
    const scroll = () => {
      if (!this.editing || this.editor !== view || this.editorGeneration !== this.modeGeneration) return;
      if (this.editExpected !== void 0 && Math.abs(view.scrollDOM.scrollTop - this.editExpected) < 1) {
        this.editExpected = void 0;
        return;
      }
      this.userIntentEpoch = (this.userIntentEpoch || 0) + 1;
      this.lastScrolled = "result";
      if (this.linked) this.linkScroll("result");
    };
    const listeners = [["scroll", scroll], ["wheel", intent], ["touchstart", intent], ["pointerdown", intent], ["keydown", intent]];
    for (const [name, handler] of listeners) view.scrollDOM.addEventListener(name, handler, { passive: true });
    this.editorScrollCleanup = () => {
      for (const [name, handler] of listeners) view.scrollDOM.removeEventListener(name, handler);
    };
  }
  changeDirection(e) {
    const value = e.detail.value;
    if (!this.session || value === this.direction) return;
    if (!this.session.dirty && !this.session.conflict) {
      this.direction = value;
      this.install(new ProposedSession(this.session.latestSnapshot, value, this.extensions(), (message) => this.message = message));
      return;
    }
    e.target.value = this.direction;
    this.pendingDirection = value;
    this.openReset();
  }
  openReset() {
    this.resetChoice = { ...this.session.resetToken(), generation: this.generation, direction: this.direction, nextDirection: this.pendingDirection || null };
    this.confirmOpen = true;
  }
  cancelConfirmation() {
    this.confirmOpen = false;
    this.resetChoice = null;
    this.pendingDirection = null;
  }
  confirmReset() {
    this.confirmOpen = false;
    try {
      const choice = this.resetChoice;
      const switching = this.pendingDirection || null;
      const token = this.session.resetToken();
      if (!choice || choice.generation !== this.generation || choice.direction !== this.direction || choice.nextDirection !== switching || ["session", "revision", "identity", "latest"].some((key) => choice[key] !== token[key])) throw Error(switching ? "Draft or loaded file changed; choose the direction and confirm again." : "Draft or loaded file changed; confirm Clean All Changes again.");
      if (switching) {
        const next = new ProposedSession(this.session.latestSnapshot, switching, this.extensions(), (m) => this.message = m);
        this.direction = switching;
        this.install(next);
        this.message = "Direction changed. Previous draft and history discarded.";
      } else {
        const changed = this.dispatch(this.session.clean(choice));
        this.message = changed ? "Draft cleared. One Undo restores every draft change." : "Draft already clean.";
      }
    } catch (e) {
      this.message = e.message;
    }
    this.resetChoice = null;
    this.pendingDirection = null;
  }
  async reloadFile() {
    if (this.busy) return;
    const owner = this.session, revision = owner.revision, direction = this.direction, generation = ++this.generation;
    this.requests.cancel();
    this.controller?.abort();
    const controller = this.controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1e4);
    this.busy = true;
    this.reviewResult = null;
    try {
      let data, response;
      if (this.nativeRead) {
        data = await this.nativeRead(controller.signal);
        response = {ok:true};
      } else {
        const url = new URL("__dev_harness__/cm6-snapshot", this.base);
        url.searchParams.set("case", this.session.snapshot.case);
        response = await fetch(url, { cache: "no-store", signal: controller.signal });
        data = await response.json();
      }
      if (generation !== this.generation || owner !== this.session || revision !== owner.revision || direction !== this.direction || controller.signal.aborted) {
        if (generation === this.generation) this.message = "Draft changed during Reload File; exact result preserved. Retry explicitly.";
        return;
      }
      if (!response.ok || data.ok !== true) throw Error(data.message || "Reload failed.");
      const next = owner.reload(data, this.extensions(), (m) => this.message = m);
      if (next === owner) {
        this.snapshot = owner.snapshot;
        this.refresh();
      } else this.install(next);
      this.stale = !!this.session.conflict;
      if (this.nativeRead) this.dispatchEvent(new CustomEvent("native-file-loaded", {detail:data,bubbles:true,composed:true}));
      this.message = this.stale ? "Reload conflict: exact draft preserved." : next === owner ? "File reloaded; result and history preserved." : "File reloaded with compatible edits; history baseline restarted.";
    } catch (e) {
      if (generation === this.generation) this.message = e.message + " Draft preserved; retry Reload File.";
    } finally {
      clearTimeout(timer);
      if (generation === this.generation || !this.busy) this.busy = false;
    }
  }
  async review() {
    if (this.stale) {
      this.reviewResult = null;
      this.message = "Reload conflict. Use Reload File or confirmed Clean All Changes before review.";
      return;
    }
    const revision = this.session.revision, generation = ++this.generation, session = this.session, ticket = this.requests.begin(session);
    this.controller?.abort();
    const reviewController = this.requests.controller;
    const timer = setTimeout(() => {
      reviewController.abort();
      if (generation === this.generation) this.message = "Review timed out. Draft preserved; retry Review Before Apply.";
    }, 1e4);
    this.busy = true;
    this.reviewResult = null;
    const resultText = serialize(session.state);
    try {
      const response = await fetch(new URL("__dev_harness__/cm6-review", this.base), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ identity: this.snapshot.identity, case: this.snapshot.case, direction: this.direction, revision, result: resultText }), signal: ticket.signal });
      const data = await response.json();
      if (generation !== this.generation || !this.requests.current(ticket, this.session)) return;
      if (!response.ok || data.ok !== true) throw Error(data.message || "Review failed.");
      const fields = ["ok", "identity", "case", "direction", "revision", "path", "metadata_policy", "digest", "review_id", "noop", "diff", "policy", "syntax", "semantic_validation"];
      if (!data || typeof data !== "object" || Object.keys(data).length !== fields.length || fields.some((key) => !Object.hasOwn(data, key)) || data.identity !== session.snapshot.identity || data.case !== session.snapshot.case || data.path !== session.snapshot.path || data.metadata_policy !== session.snapshot.metadata_policy || data.direction !== session.direction || data.revision !== revision || data.syntax !== "valid" || data.semantic_validation !== "unavailable: isolated buffer; HA semantics and includes were not checked" || typeof data.noop !== "boolean" || typeof data.diff !== "string" || typeof data.policy !== "string" || !/^UTF-8 · (LF|CRLF) · (with|without) BOM · (with|without) final newline$/.test(data.policy) || !/^[0-9a-f]{64}$/.test(data.digest || "") || !/^draft-review:[0-9a-f]{64}$/.test(data.review_id || "")) throw Error("Invalid review identity or response schema.");
      const decoded = decodeText(resultText);
      const bytePolicy = `UTF-8 \xB7 ${decoded.policy.eol === "\r\n" ? "CRLF" : "LF"} \xB7 ${decoded.policy.bom ? "with" : "without"} BOM \xB7 ${resultText.endsWith("\n") ? "with" : "without"} final newline`;
      if (data.policy !== bytePolicy || new TextEncoder().encode(data.diff).length > 4e5 || data.noop && data.diff !== "") throw Error("Review byte policy or diff envelope does not match the draft.");
      const hash = async (text) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))), (byte) => byte.toString(16).padStart(2, "0")).join("");
      const digest = await hash(resultText);
      if (generation !== this.generation || !this.requests.current(ticket, this.session) || this.stale) return;
      if (digest !== data.digest) throw Error("Review bytes do not match the current draft.");
      const binding = [session.snapshot.identity, session.direction, session.snapshot.path, session.snapshot.metadata_policy, revision, digest];
      const reviewId = "draft-review:" + await hash(JSON.stringify(binding));
      if (generation !== this.generation || !this.requests.current(ticket, this.session) || this.stale) return;
      if (data.review_id !== reviewId || data.noop !== (resultText === session.target)) throw Error("Review binding does not match the current draft.");
      this.reviewResult = data;
      this.message = "Reviewed draft only. No operation approval was created.";
    } catch (e) {
      if (generation === this.generation) this.message = `${e.name === "AbortError" ? "Review timed out" : e.message} Draft preserved; retry Review Before Apply.`;
    } finally {
      clearTimeout(timer);
      if (generation === this.generation) this.busy = false;
    }
  }
  disconnectedCallback() {
    this.modeGeneration = (this.modeGeneration || 0) + 1;
    super.disconnectedCallback();
    window.removeEventListener("beforeunload", this.beforeUnload);
    document.fonts?.removeEventListener("loadingdone", this.fontHandler);
    this.controller?.abort();
    this.requests.cancel();
    this.generation++;
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
    cancelAnimationFrame(this.releaseScrollFrame);
    this.releaseScrollFrame = 0;
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
    this.rowObserver?.disconnect();
    this.actionsObserver?.disconnect();
    this.viewGeneration++;
    for (const [element, name, handler] of this.scrollListeners || []) element.removeEventListener(name, handler);
    this.proposed?.destroy();
    this.included?.destroy();
    this.editorScrollCleanup?.();
    this.editor?.destroy();
    this.proposed = null;
    this.included = null;
    this.editor = null;
    this.presentations = {};
    this.scrollListeners = [];
  }
}
customElements.define("ha-ops-cm6-prototype", CM6Prototype);
function openPrototype(snapshot, base) {
  const el = document.createElement("ha-ops-cm6-prototype");
  el.snapshot = snapshot;
  el.base = base;
  document.querySelector("ha-ops-app")?.replaceWith(el);
}
function validateNativeSnapshot(snapshot, direction) {
  if (typeof snapshot.H_exists !== "boolean" || typeof snapshot.G_exists !== "boolean" || !snapshot.H_exists && snapshot.H !== "" || !snapshot.G_exists && snapshot.G !== "") throw Error("Invalid file existence snapshot.");
  if(snapshot.capability!=="cm6-native-v1")throw Error("Expected a native file snapshot.");
  new DraftSession(snapshot,direction);
  return snapshot;
}
export {
  CM6Prototype,
  validateNativeSnapshot,
  openPrototype
};
