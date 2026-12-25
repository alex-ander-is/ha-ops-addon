import { DraftSession, serialize } from "./cm6-session.js";
const FILES = Object.freeze([{ id: "universal", case: "universal", path: "universal.yaml" }, { id: "representative", case: "representative", path: "fixture.yaml" }].map(Object.freeze));
class FileReviewStore {
  constructor() {
    this.selected = /* @__PURE__ */ new Set();
    this.drafts = /* @__PURE__ */ new Map();
    this.active = null;
    this.generation = 0;
  }
  descriptor(id) {
    const file = FILES.find((f) => f.id === id);
    if (!file) throw Error("Unknown fixture file.");
    return file;
  }
  select(id, value) {
    this.descriptor(id);
    if (value) this.selected.add(id);
    else {
      this.selected.delete(id);
    }
  }
  current(record) {
    return this.active === record && record.generation === this.generation;
  }
  close() {
    const old = this.active;
    this.active = null;
    this.generation++;
    if (old) {
      old.controller.abort();
      clearTimeout(old.timer);
      try {
        const saved = old.suspend?.();
        if (saved) this.drafts.set(old.id, saved);
      } finally {
        old.remove?.();
      }
    }
  }
  async open(id, read) {
    const file = this.descriptor(id);
    this.close();
    const record = { id, generation: this.generation, controller: new AbortController(), busy: true };
    this.active = record;
    record.timer = setTimeout(() => record.controller.abort(), 1e4);
    try {
      const snapshot = await read(file, record.controller.signal);
      if (!this.current(record)) return null;
      new DraftSession(snapshot);
      if (snapshot.case !== file.case || snapshot.path !== file.path) throw Error("Fixture identity mismatch.");
      record.snapshot = snapshot;
      return record;
    } catch (error) {
      if (this.current(record)) record.error = error.message;
      return null;
    } finally {
      clearTimeout(record.timer);
      if (this.current(record)) record.busy = false;
    }
  }
  mutation(record, editor, detail) {
    const session = editor?.session;
    if (!this.current(record) || record.editor !== editor || editor.isConnected === false || !detail
        || detail.actor !== editor || detail.session !== session || detail.revision !== session?.revision
        || detail.identity !== session.snapshot.identity || detail.path !== record.snapshot.path
        || detail.direction !== session.direction || !['include','include-all','change'].includes(detail.intent)) return false;
    record.mutationRevisions ||= new WeakMap();
    if ((record.mutationRevisions.get(session) ?? -1) >= detail.revision) return false;
    record.mutationRevisions.set(session, detail.revision);
    if (!session.dirty) this.select(record.id,false);
    else if (detail.intent==='include'||detail.intent==='include-all') this.select(record.id,true);
    return true;
  }
  getSelectedIntentions() {
    const results = [], blocked = [];
    for (const id of this.selected) {
      const file = this.descriptor(id), session = (this.active?.id === id ? this.active.editor?.session : null) || this.drafts.get(id)?.session;
      if (!session) {
        blocked.push(Object.freeze({ id, path: file.path, status: "unloaded" }));
        continue;
      }
      try {
        const result = serialize(session.state);
        results.push(Object.freeze({ id, path: file.path, direction: session.direction, revision: session.revision, identity: session.snapshot.identity, result, status: session.conflict ? "conflicted" : "unreviewed" }));
      } catch {
        blocked.push(Object.freeze({ id, path: file.path, status: "unavailable" }));
      }
    }
    return Object.freeze({ selectedIds: Object.freeze([...this.selected]), results: Object.freeze(results), blocked: Object.freeze(blocked) });
  }
}
export {
  FILES,
  FileReviewStore
};
