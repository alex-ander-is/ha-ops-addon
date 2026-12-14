import { LitElement, html, css } from "lit";
import { EditorState, StateEffect, StateField } from "@codemirror/state";
import { EditorView, Decoration, WidgetType, lineNumbers, keymap, BlockType } from "@codemirror/view";
import { unifiedMergeView } from "@codemirror/merge";
import { defaultKeymap, historyKeymap } from "@codemirror/commands";
import { ProposedSession, changes } from "./cm6-proposed.js";
import { DraftSession, serialize, decodeText, undo, redo, undoDepth, redoDepth, RequestFence, MAX_EVENTS } from "./cm6-session.js";
const theme = EditorView.theme({ "&": { height: "100%", backgroundColor: "var(--ha-card-bg,#fff)", color: "var(--ha-text,#222)" }, ".cm-scroller": { overflow: "auto", fontFamily: "monospace" }, ".cm-deletedChunk": { backgroundColor: "color-mix(in srgb,#d33 18%,var(--ha-card-bg,#fff))" }, ".cm-line.cm-changedLine": { backgroundColor: "color-mix(in srgb,#198c35 26%,var(--ha-card-bg,#fff)) !important" }, ".cm-deletedLine:before": { content: '"\u2212 "', color: "var(--ha-text,#222)" }, ".cm-changedLine:before": { content: '"+ "' }, ".active-block": { outline: "3px solid var(--ha-primary,#0388cc)", outlineOffset: "-3px" }, ".block-action": { display: "block", padding: "4px", border: "1px solid var(--ha-border,#aaa)" }, ".block-action.active": { outline: "3px solid var(--ha-primary,#0388cc)" } });
const mark = StateEffect.define();
const decorations = StateField.define({ create: () => Decoration.none, update: (value, tr) => {
  for (const e of tr.effects) if (e.is(mark)) return e.value;
  return value.map(tr.changes);
}, provide: (f) => EditorView.decorations.from(f) });
const activeMark = StateEffect.define();
const activeDecorations = StateField.define({ create: () => Decoration.none, update: (value, tr) => {
  for (const effect of tr.effects) if (effect.is(activeMark)) return effect.value;
  return value.map(tr.changes);
}, provide: (field) => EditorView.decorations.from(field) });
class ActionWidget extends WidgetType {
  constructor(owner, kind, block, token) {
    super();
    Object.assign(this, { owner, kind, block, token });
  }
  toDOM() {
    const box = document.createElement("div");
    box.className = "block-action" + (this.owner.active === this.block.key ? " active" : "");
    box.dataset.blockKey = this.block.key;
    const button = document.createElement("vaadin-button");
    button.textContent = this.kind === "source" ? "To Included" : "To Proposed";
    button.disabled = !!this.block.blocked || !!this.owner.session.conflict;
    button.addEventListener("focus", () => {
      this.owner.selectBlock(this.block.key);
    });
    button.addEventListener("click", () => this.owner.move(this.kind, this.block.key, this.token));
    box.append(button);
    if (this.block.blocked) {
      const note = document.createElement("span");
      note.textContent = " Overlapping edit \u2014 preserved";
      box.append(note);
    }
    return box;
  }
  ignoreEvent() {
    return false;
  }
}
class CM6Prototype extends LitElement {
  static properties = { snapshot: { attribute: false }, message: { state: true }, busy: { state: true }, direction: { state: true }, editing: { state: true }, linked: { state: true }, linkNotice: { state: true }, reviewResult: { state: true }, confirmOpen: { state: true } };
  static styles = css`:host{display:block;max-width:1100px;margin:auto;padding:16px 12px 70px 28px;color:var(--ha-text,#222);font-family:system-ui;box-sizing:border-box}.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.pane{height:280px;border:1px solid var(--ha-border,#888);margin:8px 0 16px;overflow:hidden}.editor{height:240px}.pane.empty{height:75px}small{font-weight:normal;font-size:0.8rem}h1{font-size:1.4rem}h2{font-size:1.1rem}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto}vaadin-button[disabled]{background:#eee!important;color:#666!important;border:1px solid #bbb!important}.conflict{padding:10px;border:2px solid #b33} @media(max-width:500px){:host{padding:10px 8px 70px 24px}.pane{height:240px}}`;
  constructor() {
    super();
    this.direction = "ha-to-git";
    this.message = "";
    this.busy = false;
    this.editing = false;
    this.generation = 0;
    this.requests = new RequestFence();
    this.active = "";
    this.linked = true;
    this.linkNotice = "Linked at certified unchanged target anchors.";
    this.lastScrolled = "source";
  }
  render() {
    return html`<h1>Proposed / Included</h1><p><strong>${this.snapshot?.path}</strong> · ${this.session?.dirty ? "Modified draft" : "Unchanged target"}</p><div class="controls"><vaadin-select label="Direction" .value=${this.direction} .items=${[{ label: "HA \u2192 Git", value: "ha-to-git" }, { label: "Git \u2192 HA", value: "git-to-ha" }]} @value-changed=${this.changeDirection}></vaadin-select><vaadin-button ?disabled=${this.busy} @click=${this.reloadFile}>Reload File</vaadin-button><vaadin-button @click=${() => {
      this.pendingDirection = null;
      this.openReset();
    }}>Reset Diff</vaadin-button><vaadin-checkbox label="Linked scrolling" ?disabled=${this.editing} .checked=${this.linked} @checked-changed=${(e) => {
      this.linked = e.detail.value;
      if (this.linked) this.linkScroll(this.lastScrolled);
    }}></vaadin-checkbox><vaadin-checkbox label="Edit result" .checked=${this.editing} @checked-changed=${this.toggleEdit}></vaadin-checkbox><vaadin-button ?disabled=${!this.session || !undoDepth(this.session.state)} @click=${() => this.history(undo)}>Undo</vaadin-button><vaadin-button ?disabled=${!this.session || !redoDepth(this.session.state)} @click=${() => this.history(redo)}>Redo</vaadin-button><vaadin-button ?disabled=${this.busy || !!this.session?.conflict} @click=${this.review}>Review draft</vaadin-button></div>${this.session?.conflict ? html`<p class="conflict" role="alert">Conflict: ${this.session.conflict} Exact draft and history preserved. Reload again or confirm Reset Diff to the latest successfully loaded pair.</p>` : ""}<p role="status">${this.message}</p><h2>Proposed <small>− removed · + added</small></h2><div id="proposed" class="pane"></div><h2>${this.editing ? "Included \u2014 Edit result" : "Included"}</h2>${!this.session?.dirty ? html`<p>No changes included yet.</p>` : ""}<div id="included" class=${this.session?.dirty ? "pane" : "pane empty"} ?hidden=${this.editing}></div><div ?hidden=${!this.editing}><div id="edit" class="pane editor"></div></div><p>Synthetic YAML only; memory-only draft, no Save/Apply. Physical mobile qualification: BLOCKED. ${this.editing ? "Independent scrolling while editing the result." : this.linkNotice} Unmatched changed/widget regions scroll independently. Left strip scrolls the page. Reload may create a new history baseline; source-only reload preserves history. Limits: 64 KiB, 4,096 lines, 300 transactions.</p>${this.reviewResult ? html`<p>Reviewed draft: ${this.reviewResult.noop ? "no changes" : "changes"}. ${this.reviewResult.policy}. Syntax only; HA semantics/includes unavailable.</p><pre>${this.reviewResult.diff}</pre>` : ""}<vaadin-confirm-dialog header="Reset Diff?" .opened=${this.confirmOpen || false} cancel-button-visible confirm-text="Reset Diff" @cancel=${() => {
      this.confirmOpen = false;
      this.resetChoice = null;
      this.pendingDirection = null;
    }} @confirm=${this.confirmReset}>Discard every included/manual edit and conflict using the latest successfully loaded file pair. Cancel keeps the draft.</vaadin-confirm-dialog>`;
  }
  firstUpdated() {
    this.beforeUnload = (e) => {
      if (this.session?.dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", this.beforeUnload);
    this.install(new ProposedSession(this.snapshot, this.direction, this.extensions(), (message) => this.message = message));
  }
  extensions() {
    return [theme, lineNumbers(), EditorView.lineWrapping, keymap.of([...defaultKeymap, ...historyKeymap]), EditorState.transactionFilter.of((tr) => tr.docChanged && this.session?.events >= MAX_EVENTS && !tr.isUserEvent("undo") && !tr.isUserEvent("redo") ? [] : tr)];
  }
  install(session) {
    this.controller?.abort();
    this.busy = false;
    this.editor?.destroy();
    this.editor = null;
    this.session = session;
    this.snapshot = session.snapshot;
    this.stale = !!session.conflict;
    this.reviewResult = null;
    this.requests.cancel();
    this.generation++;
    this.active = "";
    this.refresh();
  }
  refresh() {
    this.reviewResult = null;
    this.stale = !!this.session.conflict;
    const positions = { source: this.proposed?.scrollDOM.scrollTop || 0, result: this.included?.scrollDOM.scrollTop || 0 };
    for (const [element, handler] of this.scrollListeners || []) element.removeEventListener("scroll", handler);
    cancelAnimationFrame(this.scrollFrame);
    cancelAnimationFrame(this.releaseScrollFrame);
    this.proposed?.destroy();
    this.included?.destroy();
    this.presentations = {};
    const root = this.renderRoot, T = this.session.targetText;
    let projection;
    try {
      projection = this.session.proposedText;
    } catch (e) {
      this.session.conflict = e.message;
      projection = T;
    }
    let proposedBlocks = [], includedBlocks = [];
    try {
      proposedBlocks = this.session.proposedBlocks;
      includedBlocks = this.session.includedBlocks;
    } catch (error) {
      this.session.conflict = error.message;
    }
    this.stale = !!this.session.conflict;
    const available = [...proposedBlocks, ...includedBlocks];
    if (!available.some((b) => b.key === this.active)) this.active = available[0]?.key || "";
    const make = (name, text, kind) => {
      const view = new EditorView({ root, parent: root.querySelector("#" + name), state: EditorState.create({ doc: text, extensions: [theme, lineNumbers(), EditorView.lineWrapping, EditorState.readOnly.of(true), decorations, activeDecorations, unifiedMergeView({ original: T, mergeControls: false, allowInlineDiffs: false, syntaxHighlightDeletions: false, deletedChunkMaxLines: 4096, diffConfig: { scanLimit: 1e4, timeout: 30 } })] }) });
      const model = kind === "source" ? proposedBlocks : includedBlocks;
      let actual = [];
      try {
        actual = changes(T, text);
      } catch (error) {
        this.session.conflict = error.message;
        this.stale = true;
      }
      const ranges = [];
      for (const b of model) {
        const part = b.parts[0];
        const c = actual.find((x) => x.from === part.from && x.to === part.to && x.insert === part.insert);
        if (!c) continue;
        const pos = view.state.doc.lineAt(Math.min(c.start, view.state.doc.length)).from;
        ranges.push(Decoration.widget({ widget: new ActionWidget(this, kind, b, this.session.token()), block: true, side: -1 }).range(pos));
      }
      view.dispatch({ effects: mark.of(Decoration.set(ranges, true)) });
      view.scrollDOM.scrollTop = positions[kind];
      this.presentations[kind] = { view, model, actual };
      return view;
    };
    this.proposed = make("proposed", projection, "source");
    this.included = make("included", this.session.state.doc.toString(), "result");
    this.selectBlock(this.active);
    this.scrollListeners = [];
    for (const [kind, view] of [["source", this.proposed], ["result", this.included]]) {
      const handler = () => {
        if (this.scrollSuppressed === kind) return;
        this.lastScrolled = kind;
        if (this.linked && !this.editing) this.linkScroll(kind);
      };
      view.scrollDOM.addEventListener("scroll", handler, { passive: true });
      this.scrollListeners.push([view.scrollDOM, handler]);
    }
    if (this.editing) this.mountEditor();
    this.requestUpdate();
  }
  selectBlock(key) {
    const presentations = Object.values(this.presentations || {});
    if (!presentations.some(({ model }) => model.some((block) => block.key === key))) return;
    this.active = key;
    for (const node of this.renderRoot.querySelectorAll(".block-action")) node.classList.toggle("active", node.dataset.blockKey === key);
    for (const presentation of presentations) {
      const { view, model, actual } = presentation, block = model.find((block2) => block2.key === key);
      let start = null, end = null;
      const ranges = [];
      if (block) {
        const matching = block.parts.map((part) => actual.find((change) => change.from === part.from && change.to === part.to && change.insert === part.insert));
        if (matching.every(Boolean)) {
          start = matching[0].start;
          end = matching.at(-1).end;
          for (let position = view.state.doc.lineAt(Math.min(start, view.state.doc.length)).from; position <= Math.min(end, view.state.doc.length); ) {
            const line = view.state.doc.lineAt(position);
            ranges.push(Decoration.line({ class: "active-block" }).range(line.from));
            if (line.to >= view.state.doc.length) break;
            position = line.to + 1;
          }
        }
      }
      view.dispatch({ effects: activeMark.of(Decoration.set(ranges, true)) });
      view.requestMeasure({ read: (current) => [...current.dom.querySelectorAll(".cm-deletedChunk")].map((node) => ({ node, position: current.posAtDOM(node) })), write: (items) => {
        if (this.active !== key || !Object.values(this.presentations || {}).includes(presentation)) return;
        for (const item of items) item.node.classList.toggle("active-block", start !== null && item.position >= start && item.position <= end);
      } });
    }
  }
  linkScroll(kind) {
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = requestAnimationFrame(() => {
      if (!this.linked || this.editing) return;
      try {
        const source = kind === "source" ? this.proposed : this.included, destination = kind === "source" ? this.included : this.proposed;
        if (!source || !destination) return;
        const block = source.lineBlockAtHeight(source.scrollDOM.scrollTop);
        if (block.type !== BlockType.Text) throw Error("Deleted widget has no unique text anchor.");
        const left = changes(this.session.targetText, source.state.doc.toString()), right = changes(this.session.targetText, destination.state.doc.toString());
        let base = block.from, delta = 0;
        for (const c of left) {
          if (block.from < c.start) break;
          if (block.from <= c.end) throw Error("Changed block has no unique common-target anchor.");
          delta = c.to - c.end;
        }
        base += delta;
        let mapped = base;
        delta = 0;
        for (const c of right) {
          if (base < c.from) break;
          if (base <= c.to) throw Error("Other pane has no unique common-target anchor.");
          delta = c.end - c.to;
        }
        mapped += delta;
        if (mapped < 0 || mapped > destination.state.doc.length) throw Error("No certified common-target anchor.");
        const target = destination.lineBlockAt(mapped);
        if (target.type !== BlockType.Text) throw Error("Deleted widget has no unique text anchor.");
        const fraction = Math.max(0, Math.min(1, (source.scrollDOM.scrollTop - block.top) / Math.max(1, block.height)));
        this.scrollSuppressed = kind === "source" ? "result" : "source";
        destination.scrollDOM.scrollTop = target.top + fraction * Math.max(0, target.height - 1);
        cancelAnimationFrame(this.releaseScrollFrame);
        this.releaseScrollFrame = requestAnimationFrame(() => {
          this.scrollSuppressed = null;
        });
        this.linkNotice = "Linked at certified unchanged target anchors.";
      } catch (error) {
        this.linkNotice = "Independent here: " + error.message;
      }
    });
  }
  dispatch(spec, refresh = true) {
    const before = this.session.revision, tr = this.session.state.update(spec);
    this.session.update(tr);
    if (this.editor) this.editor.update([tr]);
    if (this.session.revision !== before) {
      if (refresh) this.refresh();
      return true;
    }
    return false;
  }
  move(kind, key, token) {
    try {
      const block = (kind === "source" ? this.session.proposedBlocks : this.session.includedBlocks).find((b) => b.key === key);
      if (!block) throw Error("Block changed; choose again.");
      const first = block.parts[0];
      const changed = this.dispatch(this.session.moveBlock(kind, key, token), false);
      if (changed) {
        const peers = kind === "source" ? this.session.includedBlocks : this.session.proposedBlocks;
        const peer = peers.find((b) => b.parts.some((p) => p.from === first.from));
        this.active = peer?.key || "";
        this.refresh();
        const view = kind === "source" ? this.editing ? this.editor : this.included : this.proposed;
        if (peer) {
          const part = peer.parts[0], text = kind === "source" ? this.session.state.doc.toString() : this.session.proposedText;
          const change = changes(this.session.targetText, text).find((c) => c.from === part.from);
          if (change) view.dispatch({ effects: EditorView.scrollIntoView(Math.min(change.start, view.state.doc.length), { y: "center" }) });
        }
      }
      this.message = changed ? "Block moved. Native Undo restores it." : "Draft unchanged; document/session limits.";
    } catch (e) {
      this.message = e.message;
    }
  }
  history(command) {
    command({ get state() {
      return this.owner.session.state;
    }, owner: this, dispatch: (tr) => {
      this.session.update(tr);
      if (this.editor) this.editor.update([tr]);
      this.refresh();
    } });
  }
  toggleEdit(e) {
    const value = e.detail.value;
    if (value === this.editing) return;
    this.editing = value;
    this.reviewResult = null;
    this.requests.cancel();
    this.controller?.abort();
    this.generation++;
    this.busy = false;
    this.updateComplete.then(() => {
      if (this.editing) this.mountEditor();
      else {
        this.editor?.destroy();
        this.editor = null;
        this.included?.requestMeasure();
      }
    });
  }
  mountEditor() {
    if (this.editor) return;
    this.editor = new EditorView({ root: this.renderRoot, parent: this.renderRoot.querySelector("#edit"), state: this.session.state, dispatchTransactions: (trs) => {
      for (const tr of trs) this.session.update(tr);
      this.editor.update(trs);
      if (trs.some((tr) => tr.docChanged)) this.refresh();
    } });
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
    this.resetChoice = { ...this.session.resetToken(), generation: this.generation, direction: this.direction };
    this.confirmOpen = true;
  }
  confirmReset() {
    this.confirmOpen = false;
    try {
      const choice = this.resetChoice;
      if (!choice || choice.generation !== this.generation || choice.direction !== this.direction) throw Error("Loaded file changed; confirm Reset Diff again.");
      const next = this.session.reset(choice, this.extensions(), (m) => this.message = m);
      if (this.pendingDirection) {
        this.direction = this.pendingDirection;
        this.pendingDirection = null;
        this.install(new ProposedSession(next.snapshot, this.direction, this.extensions(), (m) => this.message = m));
      } else this.install(next);
      this.message = "Diff reset to latest loaded file pair. History restarted.";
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
      const url = new URL("__dev_harness__/cm6-snapshot", this.base);
      url.searchParams.set("case", "universal");
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      const data = await response.json();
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
      this.message = "Reload conflict. Use Reload File or confirmed Reset Diff before review.";
      return;
    }
    const revision = this.session.revision, generation = ++this.generation, session = this.session, ticket = this.requests.begin(session);
    this.controller?.abort();
    const reviewController = this.requests.controller;
    const timer = setTimeout(() => {
      reviewController.abort();
      if (generation === this.generation) this.message = "Review timed out. Draft preserved; retry Review draft.";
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
      if (generation === this.generation) this.message = `${e.name === "AbortError" ? "Review timed out" : e.message} Draft preserved; retry Review draft.`;
    } finally {
      clearTimeout(timer);
      if (generation === this.generation) this.busy = false;
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("beforeunload", this.beforeUnload);
    this.controller?.abort();
    this.requests.cancel();
    this.generation++;
    cancelAnimationFrame(this.scrollFrame);
    cancelAnimationFrame(this.releaseScrollFrame);
    for (const [element, handler] of this.scrollListeners || []) element.removeEventListener("scroll", handler);
    this.proposed?.destroy();
    this.included?.destroy();
    this.editor?.destroy();
  }
}
customElements.define("ha-ops-cm6-prototype", CM6Prototype);
function openPrototype(snapshot, base) {
  const el = document.createElement("ha-ops-cm6-prototype");
  el.snapshot = snapshot;
  el.base = base;
  document.querySelector("ha-ops-app")?.replaceWith(el);
}
export {
  CM6Prototype,
  openPrototype
};
