import { Chunk } from "@codemirror/merge";
import { Text, StateEffect, StateField, Transaction } from "@codemirror/state";
import { isolateHistory, invertedEffects } from "@codemirror/commands";
import { DraftSession, decodeText, serialize, makeState, metadata, metaField, recovery, existence, targetExistence } from "./cm6-session.js";
function codePointBoundary(text, position2) {
  if (position2 <= 0 || position2 >= text.length) return true;
  const before = text.charCodeAt(position2 - 1), after = text.charCodeAt(position2);
  return !(before >= 55296 && before <= 56319 && after >= 56320 && after <= 57343);
}
function certifyChanges(a, b, edits) {
  let x = 0, y = 0;
  const pieces = [];
  for (const change of edits) {
    const { from, to, start, end } = change;
    if (![from, to, start, end].every(Number.isInteger) || from < x || start < y || to < from || end < start || to > a.length || end > b.length || ![from, to].every((position2) => codePointBoundary(a, position2)) || ![start, end].every((position2) => codePointBoundary(b, position2)) || a.slice(x, from) !== b.slice(y, start) || change.insert !== b.slice(start, end)) throw Error("Uncertifiable comparison.");
    pieces.push(a.slice(x, from), change.insert);
    x = to;
    y = end;
  }
  if (a.slice(x) !== b.slice(y)) throw Error("Uncertifiable comparison tail.");
  pieces.push(a.slice(x));
  if (pieces.join("") !== b) throw Error("Comparison does not reconstruct the exact result.");
}
function lineStart(text, position2) {
  return position2 === 0 || text[position2 - 1] === "\n";
}
function actualLineStarts(text) {
  const starts = [0];
  for (let position2 = 0; position2 < text.length; position2++) if (text[position2] === "\n") starts.push(position2 + 1);
  return starts;
}
function firstLineStart(starts, position2) {
  let lo = 0, hi = starts.length;
  while (lo < hi) {
    const middle = lo + hi >> 1;
    if (starts[middle] < position2) lo = middle + 1;
    else hi = middle;
  }
  return starts[lo];
}
function normalizeLineSplices(a, b, native) {
  certifyChanges(a, b, native);
  const normalized = native.map((change) => ({ ...change })), startsA = actualLineStarts(a), startsB = actualLineStarts(b);
  for (let index = 0; index < native.length; index++) {
    const change = native[index], difference = change.to - change.from - (change.end - change.start);
    if (!difference) continue;
    let candidate;
    if (difference > 0) {
      const from = firstLineStart(startsA, change.from);
      if (from === void 0) continue;
      const start = change.start + from - change.from;
      candidate = { ...change, from, to: from + difference, start, end: start };
    } else {
      const start = firstLineStart(startsB, change.start);
      if (start === void 0) continue;
      const from = change.from + start - change.start;
      candidate = { ...change, from, to: from, start, end: start - difference };
    }
    if (candidate.to > a.length || candidate.end > b.length || candidate.from < 0 || candidate.start < 0 || ![candidate.from, candidate.to].every((position2) => codePointBoundary(a, position2)) || ![candidate.start, candidate.end].every((position2) => codePointBoundary(b, position2)) || !lineStart(a, candidate.from) || !lineStart(a, candidate.to) || !lineStart(b, candidate.start) || !lineStart(b, candidate.end)) continue;
    const previous = native[index - 1], next = native[index + 1];
    if (previous && (candidate.from < previous.to || candidate.start < previous.end)) continue;
    if (next && (candidate.to > next.from || candidate.end > next.start || candidate.to === next.from && next.from === next.to || candidate.end === next.start && next.start === next.end)) continue;
    candidate.insert = b.slice(candidate.start, candidate.end);
    const rightA = Math.max(change.to, candidate.to), rightB = change.end + rightA - change.to;
    if (rightB > b.length || a.slice(change.from, candidate.from) !== b.slice(change.start, candidate.start) || a.slice(change.to, rightA) !== b.slice(change.end, rightB)) continue;
    const expected = b.slice(change.start, rightB);
    if (change.insert + a.slice(change.to, rightA) !== expected || a.slice(change.from, candidate.from) + candidate.insert + a.slice(candidate.to, rightA) !== expected) continue;
    normalized[index] = candidate;
  }
  try {
    certifyChanges(a, b, normalized);
    return normalized;
  } catch {
    return native.map((change) => ({ ...change }));
  }
}
function changes(a, b) {
  const chunks = Chunk.build(Text.of(a.split("\n")), Text.of(b.split("\n")), { scanLimit: 1e4, timeout: 30 });
  const native = chunks.flatMap((chunk, index) => {
    if (!chunk.precise) throw Error("Imprecise comparison; conflict preserves the draft.");
    return chunk.changes.map((change) => ({ from: chunk.fromA + change.fromA, to: chunk.fromA + change.toA, start: chunk.fromB + change.fromB, end: chunk.fromB + change.toB, chunk: index, insert: b.slice(chunk.fromB + change.fromB, chunk.fromB + change.toB) }));
  });
  return normalizeLineSplices(a, b, native);
}
const touches = (a, b) => a.from <= b.to && a.to >= b.from;
const same = (a, b) => a.from === b.from && a.to === b.to && a.insert === b.insert;
function position(pos, edits) {
  let delta = 0;
  for (const c of edits) {
    if (pos < c.from) return pos + delta;
    if (pos === c.from) return c.start;
    if (pos === c.to) return c.end;
    if (pos < c.to) throw Error("Ambiguous changed boundary.");
    delta = c.end - c.to;
  }
  return pos + delta;
}
function apply(text, edits) {
  for (const c of [...edits].sort((a, b) => b.from - a.from)) text = text.slice(0, c.from) + c.insert + text.slice(c.to);
  decodeText(text);
  return text;
}
const policy = (raw) => JSON.stringify(decodeText(raw).policy);
const contextEffect = StateEffect.define();
const contextField = StateField.define({ create: () => null, update(value, tr) {
  for (const e of tr.effects) if (e.is(contextEffect)) return e.value;
  return value;
} });
function contextExtensions(snapshot) {
  return [contextField.init(() => ({ snapshot: Object.freeze({ ...snapshot }), conflict: "" })), invertedEffects.of((tr) => tr.effects.some((e) => e.is(contextEffect)) ? [contextEffect.of(tr.startState.field(contextField))] : [])];
}
class ProposedSession extends DraftSession {
  constructor(snapshot, direction, extensions = [], onRefusal) {
    super(snapshot, direction, [...contextExtensions(snapshot), ...extensions], onRefusal);
    this.latestSnapshot = Object.freeze({ ...snapshot });
    this.conflict = "";
  }
  currentContext() {
    return { snapshot: this.snapshot, conflict: this.conflict };
  }
  syncContext() {
    this.state = this.state.update({ effects: contextEffect.of(this.currentContext()), annotations: Transaction.addToHistory.of(false) }).state;
  }
  useContext(context) {
    this.snapshot = context.snapshot;
    this.conflict = context.conflict;
    this.documents = { H: decodeText(this.snapshot.H), G: decodeText(this.snapshot.G) };
    this.target = this.snapshot[this.direction === "ha-to-git" ? "G" : "H"];
    this.chunkCache = null;
  }
  update(tr) {
    const transition = tr.effects.some((e) => e.is(contextEffect));
    const revision = this.revision;
    super.update(tr);
    if (transition) {
      if (this.revision === revision) {
        this.revision++;
        this.events++;
        this.review = null;
      }
      this.useContext(this.state.field(contextField));
      const latest = this.latestSnapshot;
      if (latest.identity !== this.snapshot.identity) {
        const target = latest[this.direction === "ha-to-git" ? "G" : "H"];
        if ((latest[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true) !== this.targetExists || target !== this.target || latest.path !== this.snapshot.path || latest.metadata_policy !== this.snapshot.metadata_policy) this.conflict = "Historical draft uses an older target; Clean All Changes to use the latest loaded pair.";
        else this.reload(latest);
      }
      this.syncContext();
    }
  }
  clean(token) {
    if (token.session !== this || token.revision !== this.revision || token.identity !== this.snapshot.identity || token.latest !== this.latestSnapshot.identity) throw Error("Draft or loaded file changed; confirm Clean All Changes again.");
    const snapshot = this.latestSnapshot, raw = snapshot[this.direction === "ha-to-git" ? "G" : "H"], parsed = decodeText(raw);
    const targetExists = snapshot[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true;
    const resultPolicy = targetExists ? parsed.policy : decodeText(snapshot[this.direction === "ha-to-git" ? "H" : "G"]).policy;
    if (this.resultExists === (snapshot[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true) && raw === serialize(this.state) && snapshot.identity === this.snapshot.identity && !this.conflict) return {};
    return { changes: { from: 0, to: this.state.doc.length, insert: parsed.text }, effects: [targetExistence.of(snapshot[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true), existence.of(snapshot[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true), metadata.of({ policy: resultPolicy, touched: [] }), contextEffect.of({ snapshot, conflict: "" })], annotations: [isolateHistory.of("full"), recovery.of(true)], userEvent: "input.accept" };
  }
  get emptyCreationAvailable() {
    return !this.targetExists && !this.resultExists && decodeText(this.sourceRaw).text === "" && (this.snapshot[this.direction === "ha-to-git" ? "H_exists" : "G_exists"] ?? true);
  }
  includeAll(token = this.token()) {
    if (token.session !== this || token.revision !== this.revision || token.identity !== this.snapshot.identity || this.conflict) throw Error("Draft authority changed; bulk inclusion refused.");
    const pending = this.proposed;
    if (!pending.length) return this.emptyCreationAvailable ? { effects: existence.of(true), annotations: isolateHistory.of("full"), userEvent: "input.accept" } : {};
    const specs = pending.map((part) => this.move("source", part.key, token).changes).sort((a, b) => a.from - b.from || a.to - b.to);
    for (let i = 1; i < specs.length; i++) if (specs[i].from < specs[i - 1].to || specs[i].from === specs[i - 1].to && (specs[i].from === specs[i].to || specs[i - 1].from === specs[i - 1].to)) throw Error("Overlapping bulk changes; draft preserved.");
    const next = specs.slice().reverse().reduce((text, c) => text.slice(0, c.from) + c.insert + text.slice(c.to), this.state.doc.toString());
    const policy = this.state.field(metaField).policy;
    decodeText((policy.bom ? "\uFEFF" : "") + next.replace(/\n/g, policy.eol));
    return { changes: specs, annotations: isolateHistory.of("full"), userEvent: "input.accept" };
  }
  get sourceRaw() {
    return this.snapshot[this.direction === "ha-to-git" ? "H" : "G"];
  }
  get targetText() {
    return decodeText(this.target).text;
  }
  get canonical() {
    return changes(this.targetText, decodeText(this.sourceRaw).text);
  }
  get local() {
    return changes(this.targetText, this.state.doc.toString());
  }
  key(kind, c) {
    return JSON.stringify([this.snapshot.identity, kind, c.from, c.to, c.insert]);
  }
  get sourceParts() {
    const local = this.local;
    return this.canonical.map((c) => {
      const overlaps = local.filter((x) => touches(c, x));
      const included = overlaps.length === 1 && same(c, overlaps[0]);
      return { ...c, key: this.key("source", c), included, blocked: !included && overlaps.length > 0 };
    });
  }
  get proposed() {
    return this.sourceParts.filter((part) => !part.included);
  }
  get sourceBlocks() {
    return this.blocks(this.sourceParts, "source").map((block) => ({ ...block, accepted: block.parts.every((part) => part.included) }));
  }
  get included() {
    const canonical = this.canonical;
    return this.local.map((c) => ({ ...c, key: this.key("result", c), blocked: canonical.some((x) => touches(c, x)) && !canonical.some((x) => same(c, x)) }));
  }
  blocks(items, kind) {
    const groups = /* @__PURE__ */ new Map();
    for (const part of items) {
      const owner = kind === "result" ? this.canonical.find((c) => same(c, part)) : null;
      const grouping = kind === "source" ? part.chunk : owner ? `source:${owner.chunk}` : `manual:${part.key}`;
      const group = groups.get(grouping) || [];
      group.push(part);
      groups.set(grouping, group);
    }
    return [...groups.values()].map((parts) => ({ parts, key: JSON.stringify([this.snapshot.identity, kind, parts.map((p) => p.key)]), blocked: parts.some((p) => p.blocked) }));
  }
  get proposedBlocks() {
    return this.blocks(this.proposed, "source");
  }
  get includedBlocks() {
    return this.blocks(this.included, "result");
  }
  moveBlock(kind, key, token) {
    const block = (kind === "source" ? this.sourceBlocks : this.includedBlocks).find((b) => b.key === key);
    if (!block || block.blocked) throw Error("Block is ambiguous or changed; draft preserved.");
    const specs = block.parts.filter((part) => kind !== "source" || !part.included).flatMap((part) => {
      const spec = this.move(kind, part.key, token);
      return Array.isArray(spec.changes) ? spec.changes : [spec.changes];
    });
    return { changes: specs, annotations: isolateHistory.of("full"), userEvent: "input.accept" };
  }
  get proposedText() {
    return apply(this.targetText, this.proposed);
  }
  token() {
    return { session: this, revision: this.revision, identity: this.snapshot.identity };
  }
  move(kind, key, token) {
    if (token.session !== this || token.revision !== this.revision || token.identity !== this.snapshot.identity) throw Error("Block changed; choose its current action.");
    if (this.conflict) throw Error("Reload conflict: reset or reload before moving blocks.");
    const c = (kind === "source" ? this.proposed : this.included).find((x) => x.key === key);
    if (!c || c.blocked) throw Error("Overlapping edits make this block ambiguous; draft preserved.");
    const spec = kind === "source" ? { from: position(c.from, this.local), to: position(c.to, this.local), insert: c.insert } : { from: c.start, to: c.end, insert: this.targetText.slice(c.from, c.to) };
    return { changes: spec, annotations: isolateHistory.of("full"), userEvent: "input.accept" };
  }
  resetToken() {
    return { ...this.token(), latest: this.latestSnapshot.identity };
  }
  reset(token, extensions = [], onRefusal) {
    if (token.session !== this || token.revision !== this.revision || token.identity !== this.snapshot.identity || token.latest !== this.latestSnapshot.identity) throw Error("Draft or loaded file changed; confirm Reset Diff again.");
    return new ProposedSession(this.latestSnapshot, this.direction, extensions, onRefusal);
  }
  reload(fresh, extensions = [], onRefusal) {
    new DraftSession(fresh, this.direction);
    if (fresh.path !== this.snapshot.path || fresh.case !== this.snapshot.case) throw Error("Reload returned another file.");
    this.latestSnapshot = Object.freeze({ ...fresh });
    try {
      if ((fresh[this.direction === "ha-to-git" ? "G_exists" : "H_exists"] ?? true) !== this.targetExists) throw Error("Target existence changed; draft preserved. Clean All Changes to use the latest target.");
      const oldT = this.targetText, oldS = decodeText(this.sourceRaw).text, R = this.state.doc.toString();
      const targetRaw = fresh[this.direction === "ha-to-git" ? "G" : "H"], sourceRaw = fresh[this.direction === "ha-to-git" ? "H" : "G"];
      const newT = decodeText(targetRaw).text, newS = decodeText(sourceRaw).text, local = this.local;
      if (this.dirty && (policy(targetRaw) !== policy(this.target) || policy(sourceRaw) !== policy(this.sourceRaw))) throw Error("BOM/newline policy changed over a local draft.");
      const oldSource = this.canonical, sourceEdits = changes(oldS, newS), newSource = changes(oldT, newS);
      for (const edit of sourceEdits) {
        const spans = [];
        let a = 0, b = 0;
        for (const c of oldSource) {
          if (edit.from <= c.start && edit.to >= b) spans.push({ from: a + Math.max(0, edit.from - b), to: Math.min(c.from, a + Math.max(0, edit.to - b)) });
          if (edit.from <= c.end && edit.to >= c.start) spans.push({ from: c.from, to: c.to });
          a = c.to;
          b = c.end;
        }
        if (edit.to >= b) spans.push({ from: a + Math.max(0, edit.from - b), to: a + Math.max(0, edit.to - b) });
        for (const span of spans.filter((x) => x.to >= x.from)) for (const l of local) if (touches(span, l) && !newSource.some((n) => same(n, l))) throw Error("Fresh source overlaps included/manual edits.");
      }
      const external = changes(oldT, newT), retained = [];
      for (const l of local) {
        const overlap = external.filter((e) => touches(l, e));
        if (overlap.length) {
          if (overlap.length === 1 && same(l, overlap[0])) continue;
          throw Error("Fresh target overlaps included/manual edits.");
        }
        retained.push({ from: position(l.from, external), to: position(l.to, external), insert: l.insert });
      }
      if (targetRaw === this.target) {
        this.snapshot = Object.freeze({ ...fresh });
        this.documents = { H: decodeText(fresh.H), G: decodeText(fresh.G) };
        this.chunkCache = null;
        if (!this.targetExists && !this.resultExists) this.state = this.state.update({ effects: metadata.of({ policy: decodeText(sourceRaw).policy, touched: [] }), annotations: Transaction.addToHistory.of(false) }).state;
        this.conflict = "";
        this.review = null;
        this.syncContext();
        return this;
      }
      const next = new ProposedSession(fresh, this.direction, extensions, onRefusal), text = apply(newT, retained);
      const expected = (decodeText(targetRaw).policy.bom ? "\uFEFF" : "") + text.replace(/\n/g, decodeText(targetRaw).policy.eol);
      next.state = makeState(expected, [...contextExtensions(fresh), ...extensions], message=>next.refusal.notify(message), next.targetExists, this.resultExists);
      if (serialize(next.state) !== expected) throw Error("Rebased result was refused; exact old draft preserved.");
      return next;
    } catch (error) {
      this.conflict = error.message;
      this.syncContext();
      this.review = null;
      return this;
    }
  }
}
export {
  ProposedSession,
  changes,
  normalizeLineSplices
};
