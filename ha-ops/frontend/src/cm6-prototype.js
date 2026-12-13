import { LitElement, html, css } from "lit";
import { EditorView, lineNumbers, keymap, Decoration } from "@codemirror/view";
import { EditorState, StateEffect, StateField } from "@codemirror/state";
import { defaultKeymap, historyKeymap } from "@codemirror/commands";
import { DraftSession, undo, redo, undoDepth, redoDepth, serialize, MAX_BYTES, MAX_EVENTS, MAX_LINES, RequestFence, decodeText } from "./cm6-session.js";
const theme = EditorView.theme({ "&": { height: "100%", backgroundColor: "var(--lumo-base-color, #fff)", color: "var(--lumo-body-text-color, #222)" }, ".cm-scroller": { overflow: "auto", fontFamily: "monospace" }, "&.cm-focused": { outline: "2px solid var(--lumo-primary-color, #1769aa)" }, ".cm-content": { padding: "8px 0" }, ".cm-changed": { backgroundColor: "color-mix(in srgb, var(--ha-primary, #03a9f4) 15%, transparent)" }, ".cm-selectionBackground": { backgroundColor: "color-mix(in srgb, var(--ha-primary, #03a9f4) 30%, transparent) !important" } });
class CM6Prototype extends LitElement {
  static properties = { snapshot: { attribute: false }, message: { state: true }, source: { state: true }, linked: { state: true }, confirmOpen: { state: true }, reviewResult: { state: true }, busy: { state: true }, direction: { state: true }, discardOpen: { state: true }, fixture: { state: true } };
  static styles = css`:host{display:block;max-width:1100px;margin:auto;padding:16px 16px 80px 28px;color:var(--lumo-body-text-color,#222);font-family:system-ui;box-sizing:border-box}*{box-sizing:border-box}h1{font-size:1.35rem}.extent{flex-basis:100%;font-size:0.85rem;color:var(--ha-muted,#666)}.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}.pane{height:250px;min-height:130px;border:1px solid #999;overflow:hidden}.heading{font-weight:bold;margin:12px 0 4px}vaadin-select{width:180px}vaadin-button[disabled]{background:#eee!important;color:#666!important;border:1px solid #bbb!important}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:300px;overflow:auto}p{overflow-wrap:anywhere}.status{min-height:2em} @media(max-width:500px){:host{padding:10px 8px 80px 24px}.pane{height:210px}.controls{gap:4px}vaadin-button{font-size:12px;max-width:100%}}`;
  constructor() {
    super();
    this.source = "H";
    this.direction = "ha-to-git";
    this.fixture = "representative";
    this.linked = true;
    this.message = "";
    this.generation = 0;
    this.raf = 0;
    this.lastActive = "a";
    this.busy = false;
    this.requests = new RequestFence();
  }
  render() {
    return html`<h1>Selective editing prototype</h1>
      <p>
      <strong>${this.snapshot?.path}</strong> · <vaadin-badge>${this.stale ? "Stale snapshot" : this.session?.dirty ? "Modified draft" : "Unchanged target"}</vaadin-badge>
      </p>
      <p>Isolated synthetic fixture. Drafts stay in memory. No Save or Apply. Physical mobile qualification: BLOCKED.</p>
      <p>Only regular text modifications are supported. Additions/deletions, renames, symlinks, conflicts, binary or oversized input, metadata-only changes, and protected .storage files are unsupported. These fixed fixtures never read your configuration.</p>
      <div class="controls">
      <vaadin-select label="Fixture" .items=${["representative", "large", "wrapped", "crlf", "bom", "empty", "json"].map((value) => ({ value, label: value }))} .value=${this.fixture} @value-changed=${this.changeFixture}>
      </vaadin-select>
      <vaadin-button ?disabled=${this.busy} @click=${() => this.loadFixture(this.fixture)}>Retry / refresh snapshot</vaadin-button>
      <vaadin-button ?disabled=${this.busy || !this.session} @click=${() => {
      this.pendingChoice = { fixture: this.fixture, session: this.session, revision: this.session.revision };
      this.discardOpen = true;
    }}>Discard and rebuild fixture…</vaadin-button>
      <vaadin-select label="Direction" .items=${[{ label: "HA \u2192 Git", value: "ha-to-git" }, { label: "Git \u2192 HA", value: "git-to-ha" }]} .value=${this.direction} @value-changed=${this.changeDirection}>
      </vaadin-select>
      <vaadin-select label="Upper snapshot" .items=${[{ label: "Home Assistant", value: "H" }, { label: "Git", value: "G" }]} .value=${this.source} @value-changed=${this.changeSource}>
      </vaadin-select>
      <vaadin-checkbox label="Linked scrolling" .checked=${this.linked} @checked-changed=${(e) => {
      this.linked = e.detail.value;
      if (this.linked) this.linkScroll(this.lastActive);
    }}>
      </vaadin-checkbox>
      </div>
      <div class="heading">Snapshot ${this.source === "H" ? "Home Assistant" : "Git"} — read only · ${this.selectionLabel || "select complete lines"}</div>
      <div id="upper" class="pane">
      </div>
      <div class="controls">
      <vaadin-button @click=${() => this.navigate(-1)}>Previous change</vaadin-button>
      <vaadin-button @click=${() => this.navigate(1)}>Next change</vaadin-button>
      <span>${this.session?.chunks.length || 0} changed ${this.session?.chunks.length === 1 ? "block" : "blocks"}</span>
      <span class="extent">${this.extentPreview("chunk")}</span>
      <vaadin-button @click=${() => this.perform(() => this.session.acceptChunk(this.currentChunk()))}>Accept changed block</vaadin-button>
      <span class="extent">${this.extentPreview("selection")}</span>
      <vaadin-button @click=${this.acceptLines}>Accept selected lines</vaadin-button>
      <vaadin-button @click=${() => {
      this.confirmOpen = true;
    }}>Use entire snapshot…</vaadin-button>
      </div>
      <div class="heading">Result for ${this.direction === "ha-to-git" ? "Git" : "Home Assistant"} (R) — editable · ${this.session?.dirty ? "Modified" : "Same as target"}</div>
      <div id="lower" class="pane">
      </div>
      <div class="controls">
      <vaadin-button ?disabled=${!this.session || !undoDepth(this.session.state)} @click=${() => undo(this.lower)}>Undo</vaadin-button>
      <vaadin-button ?disabled=${!this.session || !redoDepth(this.session.state)} @click=${() => redo(this.lower)}>Redo</vaadin-button>
      <vaadin-button ?disabled=${this.busy || !this.session || this.stale} @click=${this.review}>Review draft</vaadin-button>
      </div>
      <p class="status" role="status">${this.message}</p>
      <p>Selection copies complete lines. Put the upper caret in a changed block to accept it; empty blocks use the adjacent boundary. Limit: ${MAX_BYTES} UTF-8 bytes, ${MAX_LINES} lines, ${MAX_EVENTS} document transactions per session; history stays in this session. Semantic object selection and origin coloring are deferred.</p>${this.reviewResult ? html`<p>${this.reviewResult.noop ? "Reviewed draft: no changes." : "Reviewed draft: changes."} Syntax only; HA semantics and includes were not checked. ${this.reviewResult.policy}</p>
      <pre>${this.reviewResult.diff}</pre>` : ""}<vaadin-confirm-dialog header="Replace the entire result?" .opened=${this.confirmOpen || false} cancel-button-visible confirm-text="Replace result" @cancel=${() => {
      this.confirmOpen = false;
    }} @confirm=${() => {
      this.confirmOpen = false;
      this.perform(() => this.session.replacement(this.snapshot[this.source]));
    }}>This replaces R with the selected snapshot, including its BOM and newline policy. Undo restores the previous draft.</vaadin-confirm-dialog>
      <vaadin-confirm-dialog header="Discard this draft?" .opened=${this.discardOpen || false} cancel-button-visible confirm-text="Discard draft" @cancel=${() => {
      this.discardOpen = false;
      this.pendingChoice = null;
    }} @confirm=${this.confirmDiscard}>The draft and its history exist only in this page. Discard explicitly starts the selected fixture or direction.</vaadin-confirm-dialog>`;
  }
  firstUpdated() {
    this.beforeUnload = (event) => {
      if (this.session?.dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", this.beforeUnload);
    this.initialize();
  }
  initialize() {
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.releaseRaf);
    this.suppress = null;
    this.resizeObserver?.disconnect();
    for (const [el, f] of this.scrollListeners || []) el.removeEventListener("scroll", f);
    this.upper?.destroy();
    this.lower?.destroy();
    this.controller?.abort();
    this.requests.cancel();
    this.generation++;
    this.reviewResult = null;
    this.stale = false;
    this.busy = false;
    this.source = this.direction === "ha-to-git" ? "H" : "G";
    const update = EditorView.updateListener.of((v) => {
      if (v.docChanged) {
        this.reviewResult = null;
        this.message = "Draft changed. Review this revision explicitly.";
        this.requestUpdate();
      }
    });
    this.session = new DraftSession(this.snapshot, this.direction, [marks, theme, EditorView.lineWrapping, lineNumbers(), keymap.of([...defaultKeymap, ...historyKeymap]), update, EditorState.transactionFilter.of((tr) => tr.docChanged && this.session?.events >= MAX_EVENTS && !tr.isUserEvent("undo") && !tr.isUserEvent("redo") ? [] : tr)], (message) => {
      this.message = message;
    });
    this.session.switchSource(this.source);
    const root = this.renderRoot;
    this.upper = new EditorView({ parent: root.querySelector("#upper"), root, state: EditorState.create({ doc: this.session.sourceText, extensions: [marks, theme, EditorView.lineWrapping, lineNumbers(), EditorState.readOnly.of(true), keymap.of(defaultKeymap), EditorView.updateListener.of((v) => {
      if (v.selectionSet || v.docChanged) {
        const s = v.state.selection.main;
        const r = this.session.selectedLines(s.from, s.to);
        this.selectionLabel = `lines ${v.state.doc.lineAt(r.from).number}\u2013${v.state.doc.lineAt(Math.max(r.from, r.to - 1)).number}`;
        this.requestUpdate();
      }
    })] }) });
    this.lower = new EditorView({ parent: root.querySelector("#lower"), root, state: this.session.state, dispatchTransactions: (trs) => {
      for (const tr of trs) this.session.update(tr);
      this.lower.update(trs);
      if (trs.some((tr) => tr.docChanged)) {
        this.requestUpdate();
        this.paint();
      }
      if (this.session.events >= MAX_EVENTS) this.message = "Session transaction limit reached. Undo remains available; copy your draft before leaving.";
    } });
    this.scrollListeners = [];
    for (const [id, view] of [["a", this.upper], ["b", this.lower]]) {
      const f = () => {
        if (this.suppress === id) return;
        this.lastActive = id;
        if (this.linked) this.linkScroll(id);
      };
      view.scrollDOM.addEventListener("scroll", f, { passive: true });
      this.scrollListeners.push([view.scrollDOM, f]);
    }
    this.resizeObserver = new ResizeObserver(() => {
      this.upper?.requestMeasure();
      this.lower?.requestMeasure();
      if (this.linked) this.linkScroll(this.lastActive);
    });
    this.resizeObserver.observe(root.querySelector("#upper"));
    this.resizeObserver.observe(root.querySelector("#lower"));
    this.paint();
    this.requestUpdate();
  }
  paint() {
    if (!this.upper || !this.lower) return;
    const chunks = this.session.chunks;
    for (const [view, k] of [[this.upper, "A"], [this.lower, "B"]]) {
      const ranges = [];
      for (const c of chunks) {
        let a = Math.min(c["from" + k], view.state.doc.length), b = Math.min(c["to" + k], view.state.doc.length);
        for (let pos = a; pos < b; ) {
          const l = view.state.doc.lineAt(pos);
          ranges.push(Decoration.line({ class: "cm-changed" }).range(l.from));
          pos = l.to + 1;
        }
      }
      view.dispatch({ effects: markEffect.of(Decoration.set(ranges, true)) });
    }
  }
  extentPreview(kind) {
    if (!this.session || !this.upper) return "";
    try {
      let from, to;
      if (kind === "chunk") {
        const chunk = this.session.chunks[this.currentChunk()];
        if (!chunk) return "Changed block: place the upper caret in a highlighted block.";
        const range2 = this.session.chunkRange(this.currentChunk());
        from = range2.from;
        to = range2.to;
      } else {
        const selection = this.upper.state.selection.main;
        ({ from, to } = this.session.selectedLines(selection.from, selection.to));
      }
      const range = kind === "chunk" ? this.session.chunkRange(this.currentChunk()) : null;
      const spec = range ? { changes: { from: range.resultFrom, to: range.resultTo } } : this.session.accept(from, to, true);
      const label = (doc, start, end) => {
        start = Math.min(start, doc.length);
        end = Math.min(end, doc.length);
        if (start === end) return start === doc.length ? "empty range at end of file" : `empty range before line ${doc.lineAt(start).number}`;
        const first = doc.lineAt(start).number, last = doc.lineAt(Math.max(start, end - 1)).number;
        return first === last ? `line ${first}` : `lines ${first}\u2013${last}`;
      };
      return `${kind === "chunk" ? "Changed block" : "Selected lines"}: source ${label(this.upper.state.doc, from, to)} \u2192 replace result ${label(this.lower.state.doc, spec.changes.from, spec.changes.to)}.`;
    } catch (error) {
      return `${kind === "chunk" ? "Changed block" : "Selected lines"}: ${error.message}`;
    }
  }
  currentChunk() {
    const p = this.upper.state.selection.main.head;
    let i = this.session.chunks.findIndex((c) => p >= c.fromA && p <= c.toA);
    return i;
  }
  perform(get) {
    try {
      const spec = get();
      const revision = this.session.revision;
      const previousMessage = this.message;
      this.lower.dispatch(spec);
      if (this.session.revision !== revision) this.message = "Draft updated. Undo restores this acceptance.";
      else if (this.message === previousMessage) this.message = Object.keys(spec).length ? "Draft unchanged. Acceptance was refused by document/session limits." : "No draft change. The selected text already matches the result.";
    } catch (e) {
      this.message = e.message;
    }
  }
  acceptLines() {
    const s = this.upper.state.selection.main;
    const r = this.session.selectedLines(s.from, s.to);
    this.perform(() => this.session.accept(r.from, r.to));
  }
  changeSource(e) {
    const value = e.detail.value;
    if (!this.session || !["H", "G"].includes(value) || value === this.source) return;
    this.source = value;
    this.session.switchSource(value);
    this.upper.dispatch({ changes: { from: 0, to: this.upper.state.doc.length, insert: this.session.sourceText } });
    this.paint();
  }
  changeDirection(e) {
    const value = e.detail.value;
    if (!this.session || value === this.direction) return;
    if (this.session.dirty || this.stale) {
      e.target.value = this.direction;
      this.pendingChoice = { direction: value, session: this.session, revision: this.session.revision };
      this.discardOpen = true;
      return;
    }
    this.direction = value;
    this.initialize();
  }
  navigate(step) {
    const chunks = this.session.chunks;
    if (!chunks.length) {
      this.message = "No changed blocks.";
      return;
    }
    const p = this.upper.state.selection.main.head;
    let index = step > 0 ? chunks.findIndex((c) => c.fromA > p) : chunks.findLastIndex((c) => c.fromA < p);
    if (index < 0) index = step > 0 ? 0 : chunks.length - 1;
    const pos = Math.min(chunks[index].fromA, this.upper.state.doc.length);
    this.upper.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    this.message = `Changed block ${index + 1} of ${chunks.length}.`;
  }
  changeFixture(e) {
    const value = e.detail.value;
    if (!this.session || !value || value === this.fixture) return;
    e.target.value = this.fixture;
    if (this.session.dirty || this.stale) {
      this.pendingChoice = { fixture: value, session: this.session, revision: this.session.revision };
      this.discardOpen = true;
    } else this.loadFixture(value);
  }
  confirmDiscard() {
    this.discardOpen = false;
    const pending = this.pendingChoice;
    this.pendingChoice = null;
    if (pending && (pending.session !== this.session || pending.revision !== this.session.revision)) {
      this.message = "Draft changed after the discard choice. Draft preserved; choose again.";
      return;
    }
    if (pending?.direction) {
      this.direction = pending.direction;
      this.initialize();
    } else if (pending?.fixture) this.loadFixture(pending.fixture, true);
  }
  async loadFixture(fixture, discard = false) {
    if (this.busy) return;
    const generation = ++this.generation;
    const owner = this.session, revision = owner.revision;
    this.requests.cancel();
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;
    const timer = setTimeout(() => {
      controller.abort();
      if (generation === this.generation) this.message = "Snapshot read timed out. Draft preserved; use Retry / refresh snapshot.";
    }, 1e4);
    this.busy = true;
    try {
      const url = new URL("__dev_harness__/cm6-snapshot", this.base);
      url.searchParams.set("case", fixture);
      const response = await fetch(url, { cache: "no-store", signal: controller.signal });
      const data = await response.json();
      if (generation !== this.generation || controller.signal.aborted) return;
      if (!response.ok || data.ok !== true) throw Error(data.message || "Snapshot read failed.");
      if (owner !== this.session || owner.revision !== revision) {
        this.message = "Draft changed during the snapshot read. Draft and history preserved; choose again.";
        return;
      }
      if (data.case !== fixture) throw Error("Snapshot response does not match the chosen fixture.");
      new DraftSession(data, this.direction);
      if ((this.session.dirty || this.stale) && !discard) {
        if (data.identity !== this.snapshot.identity) {
          this.stale = true;
          this.reviewResult = null;
          this.message = "Snapshot changed: draft is stale and preserved. Explicitly discard or retain its text before continuing.";
        } else this.message = "Snapshot remains current. Draft and history preserved.";
        return;
      }
      this.snapshot = data;
      this.fixture = fixture;
      this.initialize();
      this.message = "Synthetic snapshot loaded.";
    } catch (e) {
      if (generation === this.generation) this.message = `${e.name === "AbortError" ? "Snapshot read timed out" : e.message} Draft preserved; use Retry / refresh snapshot.`;
    } finally {
      clearTimeout(timer);
      if (generation === this.generation) this.busy = false;
    }
  }
  linkScroll(id) {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => {
      if (!this.linked || !this.upper || !this.lower) return;
      const a = id === "a" ? this.upper : this.lower, b = id === "a" ? this.lower : this.upper;
      const k = id === "a" ? "A" : "B", j = id === "a" ? "B" : "A";
      const block = a.lineBlockAtHeight(a.scrollDOM.scrollTop);
      let p = block.from, delta = 0, mapped = p;
      for (const c of this.session.chunks) {
        const f = Math.min(c["from" + k], a.state.doc.length), t = Math.min(c["to" + k], a.state.doc.length), g = Math.min(c["from" + j], b.state.doc.length), u = Math.min(c["to" + j], b.state.doc.length);
        if (p < f) {
          mapped = p + delta;
          break;
        }
        if (p <= t) {
          mapped = g + (t > f ? (p - f) / (t - f) * (u - g) : 0);
          break;
        }
        delta = u - t;
        mapped = p + delta;
      }
      mapped = Math.max(0, Math.min(b.state.doc.length, Math.round(mapped)));
      const dest = b.lineBlockAt(mapped);
      this.suppress = id === "a" ? "b" : "a";
      const fraction = Math.max(0, Math.min(1, (a.scrollDOM.scrollTop - block.top) / Math.max(1, block.height)));
      b.scrollDOM.scrollTop = dest.top + fraction * Math.max(0, dest.height - 1);
      cancelAnimationFrame(this.releaseRaf);
      this.releaseRaf = requestAnimationFrame(() => {
        this.suppress = null;
      });
    });
  }
  async review() {
    if (this.stale) {
      this.reviewResult = null;
      this.message = "Snapshot is stale. Explicitly discard and rebuild this fixture before review.";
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
    this.resizeObserver?.disconnect();
    this.controller?.abort();
    this.requests.cancel();
    this.generation++;
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.releaseRaf);
    for (const [el, f] of this.scrollListeners || []) el.removeEventListener("scroll", f);
    this.upper?.destroy();
    this.lower?.destroy();
  }
}
const markEffect = StateEffect.define();
const marks = StateField.define({ create: () => Decoration.none, update: (value, tr) => {
  for (const e of tr.effects) if (e.is(markEffect)) return e.value;
  return value.map(tr.changes);
}, provide: (f) => EditorView.decorations.from(f) });
customElements.define("ha-ops-cm6-prototype", CM6Prototype);
function openPrototype(snapshot, base) {
  new DraftSession(snapshot);
  const el = document.createElement("ha-ops-cm6-prototype");
  el.snapshot = snapshot;
  el.base = base;
  document.querySelector("ha-ops-app")?.replaceWith(el);
}
export {
  CM6Prototype,
  openPrototype
};
