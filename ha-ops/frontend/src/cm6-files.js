import { LitElement, html, css } from "lit";
import { mdiFileOutline, mdiChevronRight, mdiChevronDown } from "@mdi/js";
import { FileReviewStore, FILES } from "./cm6-files-model.js";
class CM6Files extends LitElement {
  static properties = { base: { attribute: false }, wrap: { state: true }, version: { state: true } };
  static styles = css`:host{display:block;min-width:0;box-sizing:border-box;margin:16px 0;padding:20px;border:1px solid var(--ha-border,#d7dce0);border-radius:12px;background:var(--ha-card-bg,white);color:var(--ha-text,#111827)}h2{margin-top:0}.file{border:0;border-bottom:1px solid var(--ha-border,#888);margin:0}.heading{display:flex;align-items:center;gap:8px;min-height:44px;flex-wrap:wrap;padding:4px 8px;min-width:0}.heading svg{width:20px;height:20px;fill:currentColor;flex:none}.file-identity{display:flex;align-items:center;gap:8px;min-height:44px;min-width:200px;flex:1}.filename{font:16px/24px system-ui;user-select:text;overflow-wrap:anywhere;min-width:100px;flex:1}.heading .disclosure{width:24px;min-width:24px;padding:0;height:32px;flex:none}.heading vaadin-checkbox{flex:none}.heading .disclosure:not([disabled]){background:transparent;border:0}.changes-title{display:flex;align-items:baseline;gap:20px}.file-tools vaadin-button{font:16px/24px system-ui;width:max-content;min-width:max-content;padding:0 10px;height:32px}.file-tools{margin-left:auto;display:inline-flex!important;justify-content:flex-end;align-items:baseline;gap:8px;padding:0!important;flex:none}.file-select::part(label){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}vaadin-button[disabled]{background:#eee!important;color:#666!important;border:1px solid #bbb!important}.heading .disclosure[disabled]{background:transparent!important;border:0!important;color:var(--ha-muted,#56616b)!important}.message{padding:8px}#mount{min-width:0}`;
  constructor() {
    super();
    this.store = new FileReviewStore();
    this.wrap = true;
    this.version = 0;
  }
  getSelectedIntentions() {
    return this.store.getSelectedIntentions();
  }
  render() {
    return html`<div class="changes-title"><h2>Changes</h2><span>HA → Git</span></div>${FILES.map((file) => html`<section class="file" data-file=${file.id}><div class="heading"><div class="file-identity"><vaadin-checkbox .checked=${this.store.selected.has(file.id)} class="file-select" label=${`Select ${file.path}`} @checked-changed=${(e) => {
      this.store.select(file.id, e.detail.value);
      this.version++;
    }}></vaadin-checkbox><vaadin-button class="disclosure" aria-label=${`${this.store.active?.id === file.id ? "Collapse" : "Expand"} ${file.path}`} aria-expanded=${String(this.store.active?.id === file.id)} @click=${() => this.toggle(file.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${this.store.active?.id === file.id ? mdiChevronDown : mdiChevronRight}></path></svg></vaadin-button><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${mdiFileOutline}></path></svg><span class="filename">${file.path}</span></div>${this.store.active?.id === file.id ? html`<div class="file-tools"><vaadin-checkbox label="Wrap Lines" .checked=${this.wrap} @checked-changed=${(e) => {
      this.wrap = e.detail.value;
      this.store.active?.editor?.setWrap(this.wrap);
    }}></vaadin-checkbox><vaadin-button @click=${() => this.store.active?.editor?.reloadFile()}>Reload File</vaadin-button></div>` : ""}</div>${this.store.active?.id === file.id ? html`<div class="message" role="status">${this.store.active.busy ? "Loading\u2026" : this.store.active.error || ""}${this.store.active.error ? html`<vaadin-button @click=${() => this.toggle(file.id, true)}>Retry</vaadin-button>` : ""}</div><div id="mount"></div>` : ""}</section>`)}`;
  }
  async toggle(id, retry = false) {
    if (!retry && this.store.active?.id === id) {
      this.store.close();
      this.version++;
      return;
    }
    const pending = this.store.open(id, async (file, signal) => {
      const url = new URL("__dev_harness__/cm6-snapshot", this.base);
      url.searchParams.set("case", file.case);
      const response = await fetch(url, { cache: "no-store", signal });
      if (!response.ok) throw Error("Read failed. Retry this file.");
      return response.json();
    });
    this.version++;
    const record = await pending;
    this.version++;
    await this.updateComplete;
    if (!record || !this.store.current(record) || this.isConnected === false) return;
    const editor = document.createElement("ha-ops-cm6-prototype");
    editor.base = this.base;
    editor.snapshot = record.snapshot;
    editor.restored = this.store.drafts.get(id) || null;
    editor.fileMode = true;
    editor.wrapLines = this.wrap;
    editor.addEventListener("wrap-lines-changed", (e) => {
      this.wrap = e.detail;
    });
    record.editor = editor;
    editor.addEventListener("result-mutated", event => {
      if(event.target===editor && this.store.mutation(record,editor,event.detail)) this.version++;
    });
    record.suspend = () => editor.suspend();
    record.remove = () => editor.remove();
    this.renderRoot.querySelector("#mount")?.append(editor);
    await editor.updateComplete;
    if (!this.store.current(record)) {
      editor.remove();
      return;
    }
  }
  disconnectedCallback() {
    this.store.close();
    super.disconnectedCallback();
  }
}
customElements.define("ha-ops-cm6-files", CM6Files);
export {
  CM6Files
};
