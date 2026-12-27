import { EditorState, StateEffect, StateField, Annotation, Text } from "@codemirror/state";
import { history, isolateHistory, invertedEffects, undo, redo, undoDepth, redoDepth } from "@codemirror/commands";
import { Chunk } from "@codemirror/merge";
const MAX_BYTES = 65536;
const MAX_EVENTS = 300;
const MAX_LINES = 4096;
const encoder = new TextEncoder();
function decodeText(raw) {
  if (typeof raw !== "string" || /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/u.test(raw) || raw.includes("\0")) throw Error("Only lossless UTF-8 regular text is supported.");
  if (encoder.encode(raw).length > MAX_BYTES || raw.split("\n").length > MAX_LINES) throw Error(`Document exceeds ${MAX_BYTES} bytes or ${MAX_LINES} lines; nothing was truncated.`);
  const bom = raw.startsWith("\uFEFF");
  const content = bom ? raw.slice(1) : raw;
  const crlf = content.includes("\r\n");
  if (content.replace(/\r\n/g, "").includes("\r") || crlf && content.replace(/\r\n/g, "").includes("\n")) throw Error("Mixed newline styles are unsupported.");
  return { text: content.replace(/\r\n/g, "\n"), policy: { bom, eol: crlf ? "\r\n" : "\n" } };
}
const recovery = Annotation.define();
const metadata = StateEffect.define();
const existence = StateEffect.define();
const existenceField = StateField.define({
  create: () => true,
  update(value, tr) {
    const effects = tr.effects.filter(effect => effect.is(existence));
    if (effects.length) return effects.at(-1).value;
    if (tr.docChanged || tr.effects.some(effect => effect.is(metadata))) {
      return tr.newDoc.length > 0 || tr.startState.field(targetPresence);
    }
    return value;
  }
});
const targetExistence = StateEffect.define();
const targetPresence = StateField.define({ create: () => true, update(value, tr) {
  for (const effect of tr.effects) if (effect.is(targetExistence)) value = effect.value;
  return value;
} });
const metaField = StateField.define({
  create: () => ({ policy: { bom: false, eol: "\n" }, touched: [] }),
  update(value, tr) {
    for (const effect of tr.effects) if (effect.is(metadata)) return effect.value;
    if (!tr.docChanged) return value;
    const touched = value.touched.map(([a, b]) => [tr.changes.mapPos(a, -1), tr.changes.mapPos(b, 1)]);
    if (!tr.isUserEvent("input.accept")) tr.changes.iterChangedRanges((a, b, c, d) => touched.push([c, d]));
    return { ...value, touched };
  }
});
function serialize(state) {
  if (!state.field(existenceField)) return "";
  const { policy } = state.field(metaField);
  return (policy.bom ? "\uFEFF" : "") + state.doc.toString().replace(/\n/g, policy.eol);
}
function makeState(raw, extensions = [], onRefusal = () => {
}, targetExists = true, resultExists = targetExists, initialPolicy = null) {
  const parsed = decodeText(raw);
  return EditorState.create({ doc: parsed.text, extensions: [
    targetPresence.init(() => targetExists),
    existenceField.init(() => resultExists),
    invertedEffects.of(tr => tr.effects.some(e => e.is(targetExistence)) ? [targetExistence.of(tr.startState.field(targetPresence))] : []),
    invertedEffects.of(tr => tr.docChanged || tr.effects.some(e => e.is(existence) || e.is(metadata)) ? [existence.of(tr.startState.field(existenceField))] : []),
    metaField.init(() => ({ policy: initialPolicy || parsed.policy, touched: [] })),
    history({ minDepth: MAX_EVENTS, newGroupDelay: 350 }),
    invertedEffects.of((tr) => tr.docChanged || tr.effects.some((e) => e.is(metadata) || e.is(existence) || e.is(targetExistence)) ? [metadata.of(tr.startState.field(metaField))] : []),
    EditorState.changeFilter.of((tr) => {
      if (!tr.docChanged) return true;
      const effect = tr.effects.find((e) => e.is(metadata));
      const policy = (effect?.value || tr.startState.field(metaField)).policy;
      const raw2 = (policy.bom ? "\uFEFF" : "") + tr.newDoc.toString().replace(/\n/g, policy.eol);
      try {
        decodeText(raw2);
        return true;
      } catch (error) {
        onRefusal(error.message);
        return false;
      }
    }),
    ...extensions
  ] });
}
class DraftSession {
  constructor(snapshot, direction = "ha-to-git", extensions = [], onRefusal = () => {
  }) {
    if (!snapshot || snapshot.ok !== true || !["cm6-fixture-v1", "cm6-native-v1"].includes(snapshot.capability) || typeof snapshot.identity !== "string" || typeof snapshot.path !== "string" || !["ha-to-git", "git-to-ha"].includes(direction)) throw Error("Invalid file snapshot.");
    if (snapshot.capability === "cm6-native-v1" && (typeof snapshot.H_exists !== "boolean" || typeof snapshot.G_exists !== "boolean" || !snapshot.H_exists && snapshot.H !== "" || !snapshot.G_exists && snapshot.G !== "")) throw Error("Invalid file existence snapshot.");
    this.documents = { H: decodeText(snapshot.H), G: decodeText(snapshot.G) };
    this.snapshot = Object.freeze({ ...snapshot });
    this.direction = direction;
    this.source = direction === "ha-to-git" ? "H" : "G";
    this.target = direction === "ha-to-git" ? snapshot.G : snapshot.H;
    this.refusal={notify:onRefusal};
    this.state = makeState(this.target, extensions, message=>this.refusal.notify(message), this.targetExists, this.targetExists, this.targetExists ? null : this.documents[this.source].policy);
    this.revision = 0;
    this.review = null;
    this.events = 0;
  }
  get sourceText() {
    return this.documents[this.source].text;
  }
  get chunks() {
    if (this.chunkCache?.doc === this.state.doc && this.chunkCache.source === this.source) return this.chunkCache.chunks;
    const chunks = Chunk.build(Text.of(this.sourceText.split("\n")), this.state.doc, { scanLimit: 1e4, timeout: 30 });
    this.chunkCache = { doc: this.state.doc, source: this.source, chunks };
    return chunks;
  }
  get targetExists() { return this.snapshot[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true; }
  get resultExists() { return this.state.field(existenceField); }
  get dirty() {
    return this.resultExists !== this.targetExists || serialize(this.state) !== this.target;
  }
  switchSource(source) {
    if (!["H", "G"].includes(source)) throw Error("Unknown source.");
    this.source = source;
  }
  update(tr) {
    this.state = tr.state;
    if (tr.docChanged || tr.effects.some((e) => e.is(metadata) || e.is(existence))) {
      this.revision++;
      this.review = null;
      this.events++;
    }
  }
  replacement(raw) {
    const p = decodeText(raw);
    if (raw === serialize(this.state)) return {};
    return { changes: { from: 0, to: this.state.doc.length, insert: p.text }, effects: metadata.of({ policy: p.policy, touched: [] }), annotations: isolateHistory.of("full"), userEvent: "input.accept" };
  }
  certifiedChanges() {
    const source = this.sourceText, result = this.state.doc.toString();
    const changes = this.chunks.flatMap((chunk, index) => chunk.changes.map((change) => ({
      fromA: chunk.fromA + change.fromA,
      toA: chunk.fromA + change.toA,
      fromB: chunk.fromB + change.fromB,
      toB: chunk.fromB + change.toB,
      precise: chunk.precise,
      chunk: index
    })));
    let a = 0, b = 0;
    for (const change of changes) {
      const { fromA, toA, fromB, toB } = change;
      if (![fromA, toA, fromB, toB].every(Number.isInteger) || fromA < a || fromB < b || toA < fromA || toB < fromB || toA > source.length || toB > result.length || source.slice(a, fromA) !== result.slice(b, fromB)) throw Error("Diff coordinates cannot be certified; copy refused.");
      a = toA;
      b = toB;
    }
    if (source.slice(a) !== result.slice(b)) throw Error("Diff tail cannot be certified; copy refused.");
    return changes;
  }
  assertUntouched(from, to) {
    if (this.state.field(metaField).touched.some(([a, b]) => from <= b && to >= a)) throw Error("This range overlaps manual edits. Keep the draft or explicitly replace the full version.");
  }
  chunkRange(index) {
    const changes = this.certifiedChanges().filter((change) => change.chunk === index);
    if (!changes.length) throw Error("Select a changed block.");
    if (changes.some((change) => !change.precise)) throw Error("Diff is imprecise. Select another exact range.");
    return { from: changes[0].fromA, to: changes.at(-1).toA, resultFrom: changes[0].fromB, resultTo: changes.at(-1).toB, changes };
  }
  accept(from, to, preview = false) {
    const changes = this.certifiedChanges(), source = this.sourceText;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < from || to > source.length) throw Error("Invalid source range.");
    const map = (pos, side) => {
      let delta = 0;
      for (const change of changes) {
        const { fromA: a2, toA: z, fromB: b2, toB: y } = change;
        if (pos < a2) return pos + delta;
        if (!change.precise && pos >= a2 && pos <= z) throw Error("Diff is imprecise. Select another exact range.");
        if (pos === a2 && a2 === z) return side === "start" ? y : b2;
        if (pos === a2) return b2;
        if (pos === z) return y;
        if (pos > a2 && pos < z) throw Error("Selection ends inside a changed block. Select its complete lines.");
        delta = y - z;
      }
      return pos + delta;
    };
    const empty = from === to ? changes.filter((change) => change.fromA === from && change.toA === to) : [];
    if (empty.some((change) => !change.precise)) throw Error("Diff is imprecise.");
    const a = empty.length ? empty[0].fromB : map(from, "start"), b = empty.length ? empty.at(-1).toB : map(to, "end");
    if (a > b || changes.some((change) => !change.precise && change.fromA < to && change.toA > from)) throw Error("Uncertifiable selection; copy refused.");
    this.assertUntouched(a, b);
    if (!preview && this.state.sliceDoc(a, b) === source.slice(from, to)) return {};
    return { changes: { from: a, to: b, insert: source.slice(from, to) }, annotations: isolateHistory.of("full"), userEvent: "input.accept" };
  }
  acceptChunk(index) {
    const range = this.chunkRange(index);
    const changes = range.changes.map((change) => {
      this.assertUntouched(change.fromB, change.toB);
      return { from: change.fromB, to: change.toB, insert: this.sourceText.slice(change.fromA, change.toA) };
    });
    return { changes, annotations: isolateHistory.of("full"), userEvent: "input.accept" };
  }
  selectedLines(from, to) {
    const doc = Text.of(this.sourceText.split("\n"));
    const first = doc.lineAt(from), last = doc.lineAt(Math.max(from, to - 1));
    return { from: first.from, to: last.to < doc.length ? last.to + 1 : last.to };
  }
}
class RequestFence {
  constructor() {
    this.generation = 0;
  }
  begin(session) {
    this.cancel();
    this.controller = new AbortController();
    return { generation: this.generation, session, revision: session.revision, identity: session.snapshot.identity, direction: session.direction, signal: this.controller.signal };
  }
  current(ticket, session) {
    return !ticket.signal.aborted && ticket.generation === this.generation && ticket.session === session && ticket.revision === session.revision && ticket.identity === session.snapshot.identity && ticket.direction === session.direction;
  }
  cancel() {
    this.controller?.abort();
    this.generation++;
  }
}
export {
  DraftSession,
  MAX_BYTES,
  MAX_EVENTS,
  MAX_LINES,
  RequestFence,
  decodeText,
  makeState,
  metaField,
  metadata,
  existence,
  existenceField,
  targetExistence,
  recovery,
  redo,
  redoDepth,
  serialize,
  undo,
  undoDepth
};
