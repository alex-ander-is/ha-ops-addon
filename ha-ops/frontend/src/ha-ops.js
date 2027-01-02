import "./button-theme.js";
import { LitElement, css, html, nothing, render as renderLit } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { live } from "lit/directives/live.js";
import { ref } from "lit/directives/ref.js";
import { mdiFileOutline, mdiFileLockOutline, mdiFileLockOpenOutline, mdiFileStarFourPointsOutline, mdiFileEditOutline, mdiStarFourPoints, mdiFolder, mdiChevronRight, mdiChevronDown, mdiDevices, mdiToyBrickRemoveOutline, mdiMessageQuestion } from "@mdi/js";
import { columnBodyRenderer } from "@vaadin/grid/lit.js";
import "@vaadin/badge";
import "@vaadin/button";
import "@vaadin/checkbox";
import "@vaadin/confirm-dialog";
import "@vaadin/details";
import "@vaadin/grid/vaadin-grid.js";
import "@vaadin/grid/vaadin-grid-column.js";
import "@vaadin/progress-bar";
import "@vaadin/popover";
import "@vaadin/select";
import "@vaadin/text-field";
import "@vaadin/text-area";

let TEXT = {};
const TEXT_KEYS = {
  "expand": "button.expand_diff",
  "collapse": "button.collapse_diff",
  "expandAll": "button.expand_all",
  "collapseAll": "button.collapse_all",
  "selectAll": "button.select_all",
  "selectNone": "button.select_none",
  "wrapLines": "button.wrap_lines",
  "unwrapLines": "button.unwrap_lines",
  "wrapAllLines": "button.wrap_all_lines",
  "unwrapAllLines": "button.unwrap_all_lines",
  "changeList": "heading.change_list",
  "deletedDevicesPreview": "heading.deleted_devices_preview",
  "retainedDevicesPreview": "heading.retained_devices_preview",
  "gitAccess": "heading.git_access",
  "applyPreview": "heading.git_to_ha",
  "savePreview": "heading.ha_to_git",
  "apply": "action.apply",
  "deleteRetainedDevices": "action.delete_retained_devices",
  "removeDeletedEntries": "action.remove_deleted_entries",
  "revertDeletedDevices": "action.revert_changes",
  "save": "action.save",
  "useGitVersion": "action.use_git_version",
  "useHaVersion": "action.use_ha_version",
  "retryApply": "action.retry_apply",
  "acknowledgeBackup": "action.acknowledge_backup",
  "backupRequired": "message.backup_required",
  "confirmDeletedDevicesDelete": "confirm.deleted_devices_delete",
  "confirmRetainedDevicesDelete": "confirm.retained_devices_delete",
  "reloadHaOps": "action.reload_ha_ops",
  "acknowledgeRisksContinue": "action.acknowledge_risks_continue",
  "versionMismatchTitle": "heading.version_mismatch",
  "versionMismatchWarning": "warning.version_mismatch",
  "includeFile": "label.include_preview_file",
  "area": "label.area",
  "id": "label.id",
  "entityId": "label.entity_id",
  "generatedAt": "label.generated_at",
  "identifiers": "label.identifiers",
  "name": "label.name",
  "manufacturerModel": "label.manufacturer_model",
  "originalName": "label.original_name",
  "originalDeviceClass": "label.original_device_class",
  "retainedDiscoveryTopics": "label.retained_discovery_topics",
  "source": "label.source",
  "deleteLabel": "label.delete",
  "commitSubject": "label.commit_subject",
  "versionChoice": "label.preview_version_choice",
  "loadingDiff": "message.loading_diff",
  "loadingPreviewDiff": "message.loading_preview_diff",
  "unavailableDiff": "text.diff_detail_unavailable",
  "noDeletedDevices": "text.no_deleted_devices",
  "noRetainedDevices": "text.no_retained_devices",
  "retainedPreviewNotice": "notice.retained_devices_preview",
  "retainedDeleteNotice": "notice.retained_devices_delete",
  "deletedDevicesLabel": "label.deleted_devices",
  "deletedEntitiesLabel": "label.deleted_entities",
  "deletedDevicesAndEntitiesLabel": "label.deleted_devices_and_entities",
  "activeEntitiesLabel": "label.active_entities",
  "entitiesToRemoveLabel": "label.entities_to_remove",
  "entitiesRemovedLabel": "label.entities_removed",
  "deletedDevicesPendingNotice": "notice.deleted_devices_pending",
  "pendingDeletedDevicesMessage": "message.pending_deleted_devices",
  "pendingDeletedDevicesRemoved": "text.cleanup_removed",
  "pendingDeletedDevicesTitle": "heading.pending_deleted_devices_diff",
  "pendingDiffUnavailable": "error.pending_diff_unavailable",
  "advancedRawDiff": "heading.advanced_raw_diff",
  "registryChanges": "heading.registry_changes",
  "registryAdded": "text.registry_added",
  "registryRemoved": "text.registry_removed",
  "registryChanged": "text.registry_changed",
  "registryFields": "text.registry_fields",
  "registryReview": "text.registry_review",
  "rawDiffLoadsOnExpand": "text.raw_diff_loads_on_expand",
  "deletedDeviceGroupActiveCount": "text.deleted_device_group_active_count",
  "deletedDeviceGroupRemoveCount": "text.deleted_device_group_remove_count",
  "deletedDeviceGroupEntryCount": "text.deleted_device_group_entry_count",
  "deletedDeviceGroupRemovedEntryCount": "text.deleted_device_group_removed_entry_count",
  "deviceEntryLabel": "label.device_entry",
  "deviceEntriesLabel": "label.device_entries",
  "entityEntryLabel": "label.entity_entry",
  "entityEntriesLabel": "label.entity_entries",
  "proposedRemovalRawDiff": "heading.proposed_removal_raw_diff",
  "deletedDevicePreviousZigbee2mqttApp": "text.deleted_device_previous_zigbee2mqtt_app",
  "conflictDiffTitle": "title.conflict_diff",
  "statusDone": "status.done",
  "statusPendingDecision": "status.pending_decision",
  "confirm": "action.confirm",
  "confirmChanges": "action.confirm_changes"
};
const t = (key, values = {}) => {
  let result = TEXT.catalog?.[key] || key;
  for (const [name, value] of Object.entries(values)) result = result.replaceAll(`{${name}}`, String(value));
  return result;
};
const DIRECT_RECOVERY = new Set(["native_inspect_save","native_inspect_apply","native_rollback_apply","native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core"]);
const WS_COMMANDS = new Set([
  "native_prepare", "native_confirm_selection", "native_preview", "native_review_save", "native_save", "native_inspect_save", "native_history", "native_history_diff", "native_review_restore", "native_review_apply", "native_apply", "native_inspect_apply", "native_rollback_apply", "native_leave_apply","native_verify_apply","native_reboot_host","native_stop_storage_core","native_start_storage_core",
  "disk_usage",
  "deleted_devices_preview", "retained_devices_preview", "retained_devices_delete",
  "select_retained_device",
  "deleted_devices_delete",
  "deleted_devices_confirm", "deleted_devices_revert",
]);
const TERMINAL_STATE_SYNC_COMMANDS = new Set(["deleted_devices_confirm", "deleted_devices_revert"]);

function knownVersion(value) {
  const version = String(value || "").trim();
  return Boolean(version) && version !== "unknown";
}

function checkboxRequest(event, authoritativeChecked) {
  const checkbox = event.currentTarget;
  const requested = checkbox.checked;
  checkbox.checked = Boolean(authoritativeChecked);
  return requested;
}

function diffLineKind(line) {
  if (line.startsWith("@@")) return "hunk";
  if (line.startsWith("+++") || line.startsWith("---")) return "meta";
  if (line.startsWith("+")) return "add";
  if (line.startsWith("-")) return "del";
  if (line.startsWith("diff --git")) return "meta";
  return "ctx";
}

function changedRanges(oldText, newText) {
  let prefixLength = 0;
  const maxPrefix = Math.min(oldText.length, newText.length);
  while (prefixLength < maxPrefix && oldText[prefixLength] === newText[prefixLength]) prefixLength += 1;

  let suffixLength = 0;
  const maxSuffix = Math.min(oldText.length, newText.length) - prefixLength;
  while (
    suffixLength < maxSuffix
    && oldText[oldText.length - suffixLength - 1] === newText[newText.length - suffixLength - 1]
  ) {
    suffixLength += 1;
  }

  return [
    [prefixLength, oldText.length - suffixLength],
    [prefixLength, newText.length - suffixLength],
  ];
}

const UNICODE_ESCAPE_RE = /\\(?:U[0-9A-Fa-f]{8}|u[0-9A-Fa-f]{4})/g;

function unicodeEscapeCharacter(value) {
  const codepoint = Number.parseInt(value.slice(2), 16);
  if (codepoint >= 0xd800 && codepoint <= 0xdfff) return null;
  try {
    return String.fromCodePoint(codepoint);
  } catch (_error) {
    return null;
  }
}

function expandChangedRangeForUnicodeEscapes(text, range) {
  let [start, end] = range;
  for (const match of text.matchAll(UNICODE_ESCAPE_RE)) {
    if (match.index < end && start < match.index + match[0].length) {
      start = Math.min(start, match.index);
      end = Math.max(end, match.index + match[0].length);
    }
  }
  return [start, end];
}

function renderDiffText(text) {
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(UNICODE_ESCAPE_RE)) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    const character = unicodeEscapeCharacter(match[0]);
    parts.push(character
      ? html`<span class="unicode-escape" title=${character} data-unicode-char=${character}>${match[0]}</span>`
      : match[0]);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function renderChangedText(text, range) {
  const [start, end] = expandChangedRangeForUnicodeEscapes(text, range);
  if (start >= end) return renderDiffText(text);
  return [
    ...renderDiffText(text.slice(0, start)),
    html`<span class="diff-changed">${renderDiffText(text.slice(start, end))}</span>`,
    ...renderDiffText(text.slice(end)),
  ];
}

function renderDiffLine(line, changedRange = null) {
  const kind = diffLineKind(line);
  const staticKind = {
    add: "diff-add",
    del: "diff-del",
    hunk: "diff-hunk",
    meta: "diff-file",
    ctx: "diff-context",
  }[kind];
  const content = changedRange && (kind === "add" || kind === "del")
    ? [line.slice(0, 1), ...renderChangedText(line.slice(1), changedRange)]
    : renderDiffText(line || " ");
  return html`<span class=${`line ${kind} diff-line ${staticKind}`}>${content}</span>`;
}

function highlightedDiffLines(diff) {
  const lines = String(diff || "").split("\n");
  const rendered = [];
  let index = 0;
  while (index < lines.length) {
    const removed = [];
    const added = [];
    let blockIndex = index;
    while (blockIndex < lines.length && lines[blockIndex].startsWith("-") && !lines[blockIndex].startsWith("---")) {
      removed.push(lines[blockIndex]);
      blockIndex += 1;
    }
    while (blockIndex < lines.length && lines[blockIndex].startsWith("+") && !lines[blockIndex].startsWith("+++")) {
      added.push(lines[blockIndex]);
      blockIndex += 1;
    }
    if (removed.length || added.length) {
      const pairs = Math.min(removed.length, added.length);
      for (let pairIndex = 0; pairIndex < pairs; pairIndex += 1) {
        const [oldRange, newRange] = changedRanges(removed[pairIndex].slice(1), added[pairIndex].slice(1));
        rendered.push(renderDiffLine(removed[pairIndex], oldRange));
        rendered.push(renderDiffLine(added[pairIndex], newRange));
      }
      for (const line of removed.slice(pairs)) rendered.push(renderDiffLine(line));
      for (const line of added.slice(pairs)) rendered.push(renderDiffLine(line));
      index = blockIndex;
    } else {
      rendered.push(renderDiffLine(lines[index]));
      index += 1;
    }
  }
  return rendered;
}

function coloredRawDiffLines(diff) {
  const classes = { add: "diff-add", del: "diff-del", hunk: "diff-hunk", meta: "diff-file", ctx: "diff-context" };
  return (String(diff || "").match(/[^\n]*\n|[^\n]+$/g) || []).map((line) =>
    html`<span class=${`raw-line ${classes[diffLineKind(line)]}`}>${line}</span>`
  );
}

function uuid() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function baseUrl() {
  const base = new URL(window.location.href);
  if (!base.pathname.endsWith("/")) {
    const slash = base.pathname.lastIndexOf("/");
    const segment = base.pathname.slice(slash + 1);
    base.pathname = segment && !segment.includes(".") ? `${base.pathname}/` : base.pathname.slice(0, slash + 1);
  }
  return base;
}

function websocketUrl() {
  const url = new URL("ws", baseUrl());
  url.protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return url.href;
}

// Native Vaadin owns content/slots; this component owns every app badge's appearance.
class HaOpsStatusBadge extends LitElement {
  static properties = {
    severity: { type: String, reflect: true },
    label: { type: String },
    accessibleLabel: { type: String, attribute: "accessible-label" },
  };
  static styles = css`
    :host {
      display: inline-flex; flex: none; font-family: var(--ha-font, system-ui, sans-serif);
      --status-color: var(--ha-success, #43a047);
      --status-background-tint: 14%; --status-border-tint: 30%;
    }
    :host([severity="error"]) { --status-color: var(--ha-error, #db4437); }
    :host([severity="running"]), :host([severity="conflicts"]) { --status-color: var(--ha-info, #039be5); }
    :host([severity="warning"]), :host([severity="pending"]), :host([severity="pending decision"]),
    :host([severity="interrupted"]), :host([severity="transport"]) { --status-color: var(--ha-warning, #f9ab00); }
    :host([severity="neutral"]), :host([severity="version"]) { --status-color: var(--ha-muted, #6b7280); }
    :host([severity="version"]) { --status-background-tint: 10%; --status-border-tint: 28%; }
    vaadin-badge {
      height: auto; min-width: 0; margin: 0; text-transform: uppercase;
      --vaadin-badge-padding: 6px 12px;
      --vaadin-badge-font-size: .8rem;
      --vaadin-badge-font-weight: 400;
      --vaadin-badge-font-family: inherit;
      --vaadin-badge-line-height: normal;
      --vaadin-badge-border-radius: 999px;
      --vaadin-badge-border-width: 1px;
      --vaadin-badge-background: color-mix(in srgb, var(--status-color) var(--status-background-tint), transparent);
      --vaadin-badge-border-color: color-mix(in srgb, var(--status-color) var(--status-border-tint), transparent);
      --vaadin-badge-text-color: var(--status-color);
    }
  `;
  constructor() { super(); this.severity = "idle"; this.label = ""; this.accessibleLabel = ""; }
  get badgeTheme() {
    if (this.severity === "error") return "error";
    if (["warning", "pending", "pending decision", "interrupted", "transport"].includes(this.severity)) return "warning";
    if (["running", "conflicts", "version", "neutral"].includes(this.severity)) return "";
    return "success";
  }
  render() {
    return html`<vaadin-badge theme=${this.badgeTheme} aria-label=${this.accessibleLabel || nothing}>${this.label}</vaadin-badge>`;
  }
}
customElements.define("ha-ops-status-badge", HaOpsStatusBadge);

class HaOpsLog extends LitElement {
  static properties = { lineAction:{type:String}, plainReport:{type:String}, clearedPlainReports:{attribute:false}, actionEvents:{attribute:false}, historyEvicted:{type:Number}, stdoutDropped:{type:Number}, displayEpoch:{type:Number}, lines: { type: Array }, previewLog:{type:Boolean}, status: { type: String }, operation:{type:Object}, journal:{type:Array}, applyOutcome:{attribute:false}, lineContext:{type:String}, writeWarnings:{attribute:false}, connection:{type:String}, csrf:{type:String}, supervisorLines:{state:true}, logNotice:{state:true}, logsEnabled:{state:true}, logLoading:{state:true} };
  static styles = css`
    :host { display: contents; }
    pre { box-sizing: border-box; min-height:160px; height: 100%; margin: 0; overflow: auto; white-space: pre-wrap; overflow-wrap:anywhere; }
  `;
  constructor() {
    super();
    this.lines = [];this.actionEvents=[];this.historyEvicted=0;
    this.status = "idle"; this.supervisorLines=[];this.logNotice="";this.logsEnabled=false;this.logLoading=false;this.logEpoch=0;this.seenLogIds=new Set();
    this.logEntries = [];
    this.seenEntries = new Set();
    this.historicalWarnings = new Set();
  }

  appendEntry(entry) {
    if (this.seenEntries.has(entry.key) || this.suppressedEntries?.has(entry.key)) return;
    this.seenEntries.add(entry.key);
    const terminal=entry.beforeEvent?this.logEntries.findIndex(row=>row.actionEvent===entry.beforeEvent):-1;
    if(terminal>=0)this.logEntries.splice(terminal,0,entry);else this.logEntries.push(entry);
  }

  willUpdate() {
    if(this.lastDisplayEpoch!==undefined && this.displayEpoch!==undefined && this.lastDisplayEpoch!==this.displayEpoch){
      if(this.lines?.length)this.clearedPlainKeys=new Set(this.lines.map((line,index)=>JSON.stringify(['plain',this.lineContext,index,line])).slice(-256));
      this.clearedActionSequence=Math.max(this.clearedActionSequence || 0,...(this.actionEvents || []).map(row=>Number.isSafeInteger(row.sequence)?row.sequence:0));
      this.clearedActionIds=new Set((this.actionEvents || []).map(row=>row.event_id).slice(-256));
      this.clearedJournalOwner=this.operation?.operation_id || this.applyOutcome?.command_id;
      this.clearedJournalAt=(this.journal || []).reduce((last,row)=>row.at>last?row.at:last,this.clearedJournalOwner===this.previousClearedOwner?(this.clearedJournalAt || ''):'');
      this.clearedJournalBoundary=new Set((this.journal || []).filter(row=>row.at===this.clearedJournalAt).map(row=>JSON.stringify(['phase',this.clearedJournalOwner,row.at,row.phase])).slice(-256));
      this.clearedWarningIds=new Set((this.writeWarnings || []).map(row=>row.operation_id).slice(-256));
      this.previousClearedOwner=this.clearedJournalOwner;this.clearedOutcomeKey=JSON.stringify(['outcome',this.applyOutcome?.command_id,this.applyOutcome?.message]);
      this.suppressedEntries=new Set(this.seenEntries);this.logEntries=[];this.seenEntries=new Set();
    }
    this.lastDisplayEpoch=this.displayEpoch;
    const completed=new Set((this.actionEvents || []).filter(row=>['succeeded','failed','degraded','unknown','refused','awaiting_confirmation'].includes(row.outcome)).map(row=>row.action));
    this.logEntries=this.logEntries.filter(entry=>{if(entry.plain && entry.lineStatus==='running' && completed.has(entry.lineAction)){this.seenEntries.delete(entry.key);return false;}return true;});
    if(Array.isArray(this.actionEvents)){
      const ids=new Set(this.actionEvents.map(row=>row.event_id));
      this.logEntries=this.logEntries.filter(entry=>{if(entry.actionEvent && !ids.has(entry.actionEvent)){this.seenEntries.delete(entry.key);return false;}return true;});
      for(const row of this.actionEvents)if(typeof row.event_id==='string' && typeof row.message==='string' && !this.clearedActionIds?.has(row.event_id) && !(Number.isSafeInteger(row.sequence) && row.sequence<=this.clearedActionSequence))this.appendEntry({key:JSON.stringify(['action',row.event_id]),actionEvent:row.event_id,text:row.message});
    }
    // Preview is a current-operation projection, never a growing history.
    // Keep independent Apply phases and live-write warnings intact.
    if (this.previewLog || this.previousPreviewLog) {
      this.logEntries = this.logEntries.filter(entry => {
        if (entry.preview || (this.previewLog && entry.plain)) {
          this.seenEntries.delete(entry.key); return false;
        }
        return true;
      });
    }
    this.previousPreviewLog = this.previewLog;
    const warnings = this.writeWarnings || [];
    if (!this.writeBaselineSeen && Array.isArray(this.writeWarnings)) {
      this.historicalWarnings = new Set(warnings.filter(row => !row.active).map(row => row.operation_id));
      this.writeBaselineSeen = true;
    }

    const owner = this.operation?.operation_id || this.applyOutcome?.command_id;
    const events = (this.journal || []).map(row => ({
      key: JSON.stringify(['phase', owner, row.at, row.phase]),
      at: row.at,
      text: `${row.at} Apply: ${row.phase.replaceAll('_',' ')}`,
    }));
    for (const row of warnings) {
      if (!this.historicalWarnings.has(row.operation_id) && !this.clearedWarningIds?.has(row.operation_id)) {
        events.push({key: JSON.stringify(['write', row.operation_id]), at: row.at, warning: row});
      }
    }
    events.sort((left, right) => left.at.localeCompare(right.at));
    for (const entry of events)if(!(entry.key.startsWith('["phase"') && owner===this.clearedJournalOwner && (entry.at<this.clearedJournalAt || entry.at===this.clearedJournalAt && this.clearedJournalBoundary?.has(entry.key))))this.appendEntry(entry);
    const outcome = this.applyOutcome;
    if (outcome?.message && JSON.stringify(['outcome',outcome.command_id,outcome.message])!==this.clearedOutcomeKey) this.appendEntry({
      key: JSON.stringify(['outcome', outcome.command_id, outcome.message]), text: outcome.message,
    });
    const owningTerminal=[...(this.actionEvents || [])].reverse().find(row=>row.action===this.lineAction && ['succeeded','failed','degraded','unknown','refused','awaiting_confirmation'].includes(row.outcome));
    for (const [index, line] of this.lines.entries()) {
      if (line && !(this.plainReport && this.clearedPlainReports?.includes(this.plainReport)) && !(!this.plainReport && this.clearedPlainKeys?.has(JSON.stringify(['plain',this.lineContext,index,line]))) && !(this.status==='running' && completed.has(this.lineAction)) && !(this.actionEvents || []).some(row=>row.feedback?.message===line)) this.appendEntry({lineAction:this.lineAction,lineStatus:this.status,beforeEvent:owningTerminal?.event_id,key: JSON.stringify(['plain', this.lineContext, index, line]), text: line, plain:true, preview:!!this.previewLog});
    }
  }

  writeWarning(row) {
    const action = row.policy === 'restore' ? 'restore the selected files in' : 'apply the reviewed changes to';
    return html`<span data-testid="native-live-write-warning" data-operation-id=${row.operation_id}>${row.at} HA Ops is about to ${action} your live Home Assistant configuration. These changes may interrupt access. If you lose access, see <a href="https://www.home-assistant.io/docs/locked_out/" target="_blank" rel="noopener noreferrer">I’m locked out!</a></span>`;
  }
  render() {
    return html`${this.operation ? html`<vaadin-button theme="secondary" data-testid="load-supervisor-logs" ?disabled=${!['connected','http'].includes(this.connection) || this.logLoading} @click=${()=>this.toggleRelevantLogs()}>${this.logsEnabled ? 'Stop refreshing Supervisor Logs' : 'Load relevant Supervisor Logs'}</vaadin-button>`:nothing}
      ${this.logNotice ? html`<p role="status">${this.logNotice}</p>`:nothing}
      ${this.historyEvicted?html`<p role="status">Bounded action history: ${this.historyEvicted} earlier events omitted.</p>`:nothing}
      ${this.stdoutDropped?html`<p role="status">External log output: ${this.stdoutDropped} events omitted because the bounded output queue was full. Stored action history remains available.</p>`:nothing}
      <pre data-testid="operation-log" aria-label="Operation log">${this.logEntries.map((entry, index) =>
        html`${index ? '\n' : ''}${entry.warning ? this.writeWarning(entry.warning) : entry.text}`)}</pre>`;
  }
  stopRelevantLogs() {
    this.logsEnabled=false;this.logEpoch++;clearTimeout(this.logTimer);this.logController?.abort();this.logController=null;this.logLoading=false;
  }
  disconnectedCallback() {this.stopRelevantLogs();super.disconnectedCallback?.();}
  toggleRelevantLogs() {
    if (!this.operation || !['connected','http'].includes(this.connection) || this.logLoading) return;
    if(this.logsEnabled){this.stopRelevantLogs();return;}
    this.logsEnabled=true;this.fetchRelevantLogs(true);
  }
  async fetchRelevantLogs(manual=false) {
    if(!this.logsEnabled || this.logLoading || !this.operation || !['connected','http'].includes(this.connection))return;
    const id=this.operation.operation_id,epoch=this.logEpoch;this.logLoading=true;
    const controller=new AbortController();this.logController=controller;const timeout=setTimeout(()=>controller.abort(),12000);
    try {
      const response=await fetch(new URL('native-apply-logs',baseUrl()),{method:'POST',headers:{'Content-Type':'application/json',...(manual?{'X-HA-Ops-User-Action':'manual'}:{}),...(window.haOpsDirect?{'X-CSRF-Token':this.csrf || ''}:{})},body:JSON.stringify({operation_id:id}),signal:controller.signal});
      const value=await response.json();
      if(epoch!==this.logEpoch || id!==this.operation?.operation_id || !this.logsEnabled || !['connected','http'].includes(this.connection))return;
      if([401,403].includes(response.status)){this.stopRelevantLogs();this.logNotice='Supervisor log refresh stopped. Reopen protected authorization before loading logs again.';return;}
      if(!response.ok || !value.ok)throw Error('Relevant timestamped Supervisor logs are unavailable.');
      for (const row of value.lines || []) {
        if (this.seenLogIds.has(row.id)) continue;
        this.seenLogIds.add(row.id);
        this.appendEntry({key: JSON.stringify(['supervisor', id, row.id]), text: String(row.text), supervisor: true});
      }
      const supervisor = this.logEntries.filter(entry => entry.supervisor).slice(-500);
      while (supervisor.map(entry => entry.text).join('\n').length > 65536) supervisor.shift();
      const visibleEntries = new Set(supervisor);
      this.logEntries = this.logEntries.filter(entry => {
        if (!entry.supervisor || visibleEntries.has(entry)) return true;
        this.seenEntries.delete(entry.key);
        return false;
      });
      this.supervisorLines = supervisor.map(entry => entry.text);
      if(this.seenLogIds.size>2000){this.seenLogIds=new Set((value.lines || []).map(row=>row.id));this.logNotice='Bounded display history; earlier entries may be omitted.';}
      else this.logNotice=[value.interval,value.warning].filter(Boolean).join(' ');
    }catch(error){if(epoch===this.logEpoch && this.logsEnabled)this.logNotice='Relevant timestamped Supervisor logs are unavailable; local progress is preserved.';}
    finally{clearTimeout(timeout);if(epoch===this.logEpoch){this.logLoading=false;this.logController=null;if(this.logsEnabled)this.logTimer=setTimeout(()=>this.fetchRelevantLogs(),5000);}}
  }
  firstUpdated() {
    const log = this.renderRoot.querySelector("pre");
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem("haOpsLogScrollState") || "null"); } catch (_error) {}
    requestAnimationFrame(() => {
      log.scrollTop = saved?.sticky === false ? Math.min(saved.scrollTop || 0, log.scrollHeight - log.clientHeight) : log.scrollHeight;
    });
    log.addEventListener("scroll", () => {
      const sticky = log.scrollHeight - log.scrollTop - log.clientHeight <= 4;
      sessionStorage.setItem("haOpsLogScrollState", JSON.stringify({ sticky, scrollTop: log.scrollTop }));
    }, { passive: true });
  }
  updated(changed) {
    if(changed?.has('operation') && changed.get('operation')?.operation_id!==this.operation?.operation_id){this.stopRelevantLogs();this.supervisorLines=[];this.seenLogIds=new Set();this.logNotice='';}
    if(!this.operation || !['connected','http'].includes(this.connection))this.stopRelevantLogs();
    const log = this.renderRoot.querySelector("pre");
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem("haOpsLogScrollState") || "null"); } catch (_error) {}
    if (!saved || saved.sticky !== false) requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }
}
customElements.define("ha-ops-log", HaOpsLog);

function hasCommandInFlight(state, commands) {
  const runningStatuses = new Set(["accepted", "running", "failed_unknown"]);
  return Object.values(state.command_records || {})
    .some((record) => commands.includes(record.command) && runningStatuses.has(record.status));
}

// A display receipt joins the exact recovery request to its original Apply.
// This carries no approval and never causes a command to be sent.
function nativeRollbackReceipt(state, native, expected = null) {
  const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);
  const records = state?.command_records || {};
  const activeOwner = state?.active_operation?.command === 'native_apply' ? state.active_operation.command_id : native?.apply_operation?.operation_id;
  const currentOwner=activeOwner || native?.apply_status?.command_id;
  if (expected && currentOwner && currentOwner !== expected.ownerId) return null;
  const ownerId = expected?.ownerId || activeOwner || native?.apply_status?.command_id;
  if (!uuid(ownerId)) return null;
  let commandId = expected?.id;
  if (!commandId) {
    const candidates = Object.entries(records).filter(([id, row]) => uuid(id) && row?.command_id === id
      && row.command === 'native_rollback_apply' && row.recovery_owner === ownerId && Number.isFinite(Date.parse(row.accepted_at)));
    candidates.sort(([a, x], [b, y]) => Date.parse(y.accepted_at) - Date.parse(x.accepted_at) || b.localeCompare(a));
    commandId = candidates[0]?.[0];
  }
  if (!uuid(commandId)) return null;
  const result = (kind, message, settled = false) => ({commandId, ownerId, kind, message, settled, revision:state?.state_revision});
  const unknown = () => result('unknown', 'Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated.');
  const child = records[commandId], owner = records[ownerId];
  if (!child || child.command_id !== commandId || child.command !== 'native_rollback_apply' || child.recovery_owner !== ownerId
      || !owner || owner.command_id !== ownerId || owner.command !== 'native_apply') return unknown();
  const continuation=native?.apply_operation, receipt=continuation?.storage_rollback_receipt;
  if(continuation?.operation_id===ownerId && continuation?.phase==='recovery_required'
      && continuation?.write_phase==='storage_rolled_back' && continuation?.storage_rollback_command_id===commandId
      && Number.isInteger(continuation?.storage_rollback_generation) && child.generation===continuation.storage_rollback_generation
      && receipt?.core==='stopped' && /^[a-f0-9]{64}$/.test(receipt?.seal || '')
      && Number.isInteger(receipt?.entries) && receipt.entries>=0 && Number.isInteger(receipt?.bytes) && receipt.bytes>=0)
    return result('completed','Whole .storage Roll Back completed exactly. Core was left stopped; Start Core requires a separate confirmation.',true);
  if (['accepted', 'running'].includes(child.status)) return result('running', 'Roll Back is running. Checking the stored outcome; the request is not repeated.');
  if (child.status !== 'terminal' || typeof child.result?.ok !== 'boolean' || (typeof child.result.message !== 'string' || !child.result.message.trim())) return unknown();
  if (child.result.ok === false) {
    if (child.result.original_resolution_durable === true) {
      if (owner.status !== 'terminal' || owner.result?.ok !== true || (typeof owner.result.message !== 'string' || !owner.result.message.trim())) return unknown();
      return result('interrupted', `${child.result.message} Stored Apply outcome: ${owner.result.message}`, true);
    }
    return result('failed', child.result.message, true);
  }
  if (owner.status !== 'terminal' || owner.result?.ok !== true || (typeof owner.result.message !== 'string' || !owner.result.message.trim())) return unknown();
  return result('completed', owner.result.message, true);
}

const CLEANUP_RECOVERY_ACTIVE = new Set(["restore_required", "recovering", "manual_recovery"]);
function deletedEntriesLabel(state, prefix = "last_deleted_devices") {
  const devices = Number(state[`${prefix}_device_count`] || 0);
  const entities = Number(state[`${prefix}_entity_count`] || 0);
  if (devices && entities) return TEXT.deletedDevicesAndEntitiesLabel;
  if (entities) return TEXT.deletedEntitiesLabel;
  return TEXT.deletedDevicesLabel;
}

function normalizePendingDeletedDevicesState(state) {
  const pending = Boolean(state.deleted_devices_pending_confirmation && state.deleted_devices_rollback_path);
  if (!pending) {
    state.deleted_devices_pending_diff = "";
    state.deleted_devices_pending_diff_error = "";
  }
  return state;
}

function deletedDevicesRecoveryActive(state) {
  return CLEANUP_RECOVERY_ACTIVE.has(state.deleted_devices_recovery_phase);
}

function renderDeletedDevicesTable(rows) {
  if (!rows?.length) return html`<p>${TEXT.noDeletedDevices}</p>`;
  const columnsByKey = {
    "area": ["area", TEXT.area, (row) => row.area || ""],
    "id": ["id", TEXT.id, (row) => row.id || ""],
    "entity-id": ["entity-id", TEXT.entityId, (row) => row.entity_id || ""],
    "name": ["name", TEXT.name, (row) => row.recovered_name || ""],
    "device": ["device", "Manufacturer and Model", (row) => {
      const model = [row.recovered_model, row.recovered_model_id].filter(Boolean).join(" / ");
      return [row.recovered_manufacturer, model].filter(Boolean).join("\n");
    }],
    "identifiers": ["identifiers", TEXT.identifiers, (row) => (row.recovered_identifiers || []).slice(0, 3).map((identifier) => Array.isArray(identifier) ? identifier.join(":") : String(identifier)).join(", ")],
    "original-name": ["original-name", TEXT.originalName, (row) => row.original_name || ""],
    "source": ["source", TEXT.source, (row) => [String(row.source_commit || "").slice(0, 12), row.source_path].filter(Boolean).join(" ")],
  };
  const primaryKeys = ["id", "original-name", "area", "device"];
  const secondaryKeys = ["identifiers", "name", "entity-id", "source"];
  const renderHeaderCells = (keys, line) => keys.map((key) => {
    const [_className, label] = columnsByKey[key];
    return html`<div class=${`deleted-device-header-cell deleted-device-cell-${line} deleted-device-col-${key}`}>${label}</div>`;
  });
  const renderRowCells = (keys, row, line) => keys.map((key) => {
        const [_className, _label, value] = columnsByKey[key];
        const text = String(value(row));
        return html`<div class=${`deleted-device-cell deleted-device-cell-${line} deleted-device-cell-${key} deleted-device-col-${key}`}>
          ${["id", "entity-id", "identifiers", "source"].includes(key) ? html`<code>${text}</code>` : text}
        </div>`;
      });
  return html`
    <div class="table-scroll">
      <div class="deleted-devices-table">
        <div class="deleted-device-header">
          ${renderHeaderCells(primaryKeys, "primary")}
          ${renderHeaderCells(secondaryKeys, "secondary")}
        </div>
        ${rows.map((row) => html`<div class="deleted-device-row">
          ${renderRowCells(primaryKeys, row, "primary")}
          ${renderRowCells(secondaryKeys, row, "secondary")}
        </div>`)}
      </div>
    </div>
  `;
}

function entityLabel(entity) {
  return entity?.entity_id || entity?.name || entity?.id || "";
}

function deletedEntryCount(kind, count, removed) {
  const entries = kind === "device"
    ? count === 1 ? TEXT.deviceEntryLabel || "device entry" : TEXT.deviceEntriesLabel || "device entries"
    : count === 1 ? TEXT.entityEntryLabel || "entity entry" : TEXT.entityEntriesLabel || "entity entries";
  return (removed ? TEXT.deletedDeviceGroupRemovedEntryCount || "{count} {entries} removed" : TEXT.deletedDeviceGroupEntryCount || "{count} {entries} to remove")
    .replace("{count}", String(count)).replace("{entries}", entries);
}

function deletedTreeIcon(path, kind = "") {
  return html`<svg class="deleted-tree-icon" data-removal-icon=${kind || nothing} aria-hidden="true" focusable="false" viewBox="0 0 24 24"><path d=${path}></path></svg>`;
}

function renderEntityList(label, entities, deleted = false) {
  if (!entities?.length) return nothing;
  return html`<li class="deleted-tree-node deleted-entity-group"><div class="deleted-tree-group-label">${label}</div>
    <ul class="deleted-tree-children deleted-entity-list">${entities.map((entity) => html`<li class="deleted-tree-node deleted-entity-leaf">
    ${deleted ? deletedTreeIcon(mdiToyBrickRemoveOutline, "entity") : nothing}<span>${entityLabel(entity)}
      ${entity.association?.kind === "inferred_name" ? html`<small class="deleted-entity-association">Matched by device name</small>` : nothing}
      ${entity.association?.kind === "inferred_config_entry_identifier" ? html`<small class="deleted-entity-association">Matched by config entry and identifier</small>` : nothing}
      ${entity.association?.kind === "zigbee_ieee" ? html`<small class="deleted-entity-association">Matched by Zigbee IEEE identity</small>` : nothing}
    </span></li>`)}</ul></li>`;
}

function renderDeletedDevicesTree(tree, removed = false) {
  if (!tree || typeof tree !== "object") return html`<p>${TEXT.noDeletedDevices}</p>`;
  const deviceGroups = tree.device_groups || [];
  const orphanGroups = tree.orphan_entity_groups || [];
  if (!deviceGroups.length && !orphanGroups.length) return html`<p>${TEXT.noDeletedDevices}</p>`;
  return html`
    <div class="deleted-devices-tree">
      ${(tree.warnings || []).map((warning) => html`<p class="action-hint">${warning.startsWith("Native registry history source:")
        ? "Some device names come from Git history; only marked registry entries are removed."
        : warning}</p>`)}
      <vaadin-details class="deleted-devices-root" opened>
        <vaadin-details-summary slot="summary"><span class="deleted-tree-root-icon">${deletedTreeIcon(mdiDevices)}</span><span class="deleted-tree-root-label">Deleted registry entries
          <span class="deleted-device-summary-meta">${[
            Number.isInteger(tree.counts?.deleted_devices) && tree.counts.deleted_devices > 0 ? deletedEntryCount("device", tree.counts.deleted_devices, removed) : "",
            Number.isInteger(tree.counts?.deleted_entities) ? deletedEntryCount("entity", tree.counts.deleted_entities, removed) : ""
          ].filter(Boolean).join(", ")}</span></span></vaadin-details-summary>
      <ul class="deleted-tree-children deleted-device-branches">
      ${deviceGroups.map((group) => {
        const device = group.device || {};
        const counts = group.counts || {};
        const model = [device.manufacturer, device.model, device.model_id].filter(Boolean).join(" / ");
        const summary = [device.label || device.id || TEXT.deletedDevicesLabel, model, device.area].filter(Boolean).join(" · ");
        const deletedCount = Number(counts.deleted_entities || 0);
        const activeCount = Number(counts.active_entities || 0);
        // Older persisted trees lack the device count; do not infer a tombstone
        // from a presentation group, which may contain only orphan entities.
        const hasDeviceCount = Number.isInteger(counts.deleted_devices) && counts.deleted_devices >= 0;
        const metaParts = [];
        if (hasDeviceCount && counts.deleted_devices > 0) metaParts.push(deletedEntryCount("device", counts.deleted_devices, removed));
        if (deletedCount > 0 || !hasDeviceCount) metaParts.push(deletedEntryCount("entity", deletedCount, removed));
        if (activeCount > 0) {
          metaParts.push((TEXT.deletedDeviceGroupActiveCount || "{active} active entities").replace("{active}", String(activeCount)));
        }
        const meta = metaParts.join(", ");
        const historicalName = Boolean(device.source_commit || device.source_path);
        const identifiers = (device.identifiers || []).slice(0, 3).map((identifier) =>
          Array.isArray(identifier) ? identifier.join(":") : String(identifier)
        ).join(", ");
        const bluetooth = /^(?:[0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(device.bluetooth_address || "")
          ? `Bluetooth ${device.bluetooth_address}`
          : /^[0-9A-F]{2}:[0-9A-F]{2}$/.test(device.bluetooth_suffix || "") ? `Bluetooth …${device.bluetooth_suffix}` : "";
        const reason = group.presentation_reason || {};
        const hasChildren = Boolean(group.deleted_entities?.length || group.active_entities?.length);
        const summaryContent = html`
          ${hasDeviceCount && counts.deleted_devices > 0 ? deletedTreeIcon(mdiToyBrickRemoveOutline, "device") : nothing}
          <div class="deleted-device-summary-row">
            <span class="deleted-device-summary-left">
              <span class="deleted-device-summary-main">${summary}</span>
              ${group.kind === "current_device" ? html`<span class="deleted-device-kind">Current device (kept)</span>` : group.kind === "synthetic_group" ? html`<span class="deleted-device-kind">Probable group</span>` : nothing}
              <span class="deleted-device-summary-meta">${meta}</span>
              ${historicalName ? html`<small class="deleted-device-kind">Name from Git history; not an additional removal</small>` : nothing}
              ${hasDeviceCount && counts.deleted_devices > 0 && device.id ? html`<small class="deleted-device-kind">Device ID in raw diff: <code>${device.id}</code></small>` : nothing}
            </span>
            ${identifiers || bluetooth ? html`<code class="deleted-device-summary-identifier">${[identifiers, bluetooth].filter(Boolean).join(" · ")}</code>` : nothing}
          </div>`;
        const annotationContent = html`
          ${reason.kind === "previous_zigbee2mqtt_app" ? html`<p class="action-hint">${(TEXT.deletedDevicePreviousZigbee2mqttApp || "Historical presentation only: these entities are associated with previous Zigbee2MQTT App/Supervisor slug {old_slug}; current App slug is {current_slug}.").replace("{old_slug}", reason.old_slug || "").replace("{current_slug}", reason.current_slug || "")}</p>` : nothing}`;
        const childGroups = html`<ul class="deleted-tree-children deleted-device-children">
          ${renderEntityList(removed ? TEXT.entitiesRemovedLabel || "Entity entries removed" : TEXT.entitiesToRemoveLabel || "Entities to remove", group.deleted_entities || [], true)}
          ${renderEntityList(`${TEXT.activeEntitiesLabel || "Active entities"} (kept)`, group.active_entities || [])}
        </ul>`;
        return html`
          <li class="deleted-tree-node deleted-device-node">${hasChildren ? html`<vaadin-details class="deleted-device-group" opened>
            <vaadin-details-summary slot="summary">${summaryContent}</vaadin-details-summary>
            ${childGroups}${annotationContent}
          </vaadin-details>` : html`<div class="deleted-device-leaf">${summaryContent}</div>
            ${reason.kind === "previous_zigbee2mqtt_app" ? html`<div class="deleted-device-leaf-meta">${annotationContent}</div>` : nothing}`}</li>
        `;
      })}
      ${orphanGroups.map((group) => {
        const summary = html`<span class="deleted-device-summary-main">${group.label || TEXT.deletedEntitiesLabel}</span>
          <span class="deleted-device-summary-meta">${deletedEntryCount("entity", Number(group.counts?.deleted_entities ?? group.deleted_entities?.length ?? 0), removed)}</span>`;
        return html`<li class="deleted-tree-node deleted-device-node">${group.deleted_entities?.length ? html`<vaadin-details class="deleted-device-group orphan-entities" opened>
          <vaadin-details-summary slot="summary">${summary}</vaadin-details-summary>
          <ul class="deleted-tree-children deleted-device-children">${renderEntityList(removed ? TEXT.entitiesRemovedLabel || "Entity entries removed" : TEXT.entitiesToRemoveLabel || "Entities to remove", group.deleted_entities, true)}</ul>
        </vaadin-details>` : html`<div class="deleted-orphan-leaf">${summary}</div>`}</li>`;
      })}
      </ul></vaadin-details>
    </div>
  `;
}

class HaOpsPendingRawDiff extends LitElement {
  static properties = { opened: { type: Boolean }, diff: { type: String }, diffState: { type: String } };
  static styles = css`
    :host { display: block; min-width: 0; max-width: 100%; margin-top: .85rem; }
    vaadin-details { border: 1px solid var(--ha-ops-border, #d0d7de); border-radius: 8px; overflow: hidden; min-width: 0; max-width: 100%; }
    vaadin-details::part(content) { min-width: 0; max-width: 100%; overflow: hidden; }
    vaadin-details-summary { width: 100%; }
    pre { box-sizing: border-box; width: 100%; max-width: 100%; min-width: 0; margin: 0; padding: .75rem; overflow-x: auto; overflow-y: auto; white-space: pre-wrap; overflow-wrap: anywhere; border-top: 1px solid var(--ha-ops-border, #d0d7de); background: var(--ha-ops-code-bg, #f6f8fa); }
    .raw-line { white-space: pre-wrap; }
    .line { display: block; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--ha-ops-code-text, #24292f); }
    .diff-add { color: var(--ha-ops-diff-add-text, #116329); background: var(--ha-ops-diff-add-bg, #dafbe1); }
    .diff-del { color: var(--ha-ops-diff-del-text, #82071e); background: var(--ha-ops-diff-del-bg, #ffebe9); }
    .diff-hunk { color: var(--ha-ops-diff-hunk-text, #0550ae); background: var(--ha-ops-diff-hunk-bg, #ddf4ff); }
    .diff-file, .diff-context { background: transparent; }
    [role="status"] { padding: .75rem; color: var(--ha-ops-muted-text, #57606a); }
  `;
  constructor() {
    super();
    this.opened = false;
    this.diff = "";
    this.diffState = "idle";
  }
  render() {
    return html`
      <vaadin-details .opened=${this.opened} @opened-changed=${this.onOpenedChanged}>
        <vaadin-details-summary slot="summary">${this.rawDiffLabel || TEXT.advancedRawDiff || "Advanced raw diff"}</vaadin-details-summary>
        ${this.diffState === "loaded"
          ? html`<pre aria-label=${this.rawDiffLabel || TEXT.conflictDiffTitle || "Conflict diff"}>${this.preserveRaw === true ? coloredRawDiffLines(this.diff) : highlightedDiffLines(this.diff)}</pre>`
          : html`<div role="status">${this.diffState === "error" ? this.diff : TEXT.rawDiffLoadsOnExpand || "Raw registry diff loads only when this section is expanded."}</div>`}
      </vaadin-details>
    `;
  }
  async onOpenedChanged(event) {
    const opened = Boolean(event.detail.value);
    this.opened = opened;
    if (!opened || this.diffState === "loaded" || this.diffState === "loading") return;
    this.diffState = "loading";
    try {
      const response = await fetch("pending-deleted-devices-diff-get");
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.message || "Raw diff unavailable");
      this.diff = payload.diff || "";
      this.diffState = "loaded";
    } catch (error) {
      this.diff = error.message;
      this.diffState = "error";
    }
  }
}
customElements.define("ha-ops-pending-raw-diff", HaOpsPendingRawDiff);

class HaOpsProposedRawDiff extends HaOpsPendingRawDiff {
  static properties = { identity: {type:String} };
  get rawDiffLabel() { return TEXT.proposedRemovalRawDiff || "Proposed removal raw diff"; }
  constructor() { super(); this.identity = ''; this.preserveRaw = true; }
  resetDiff() {
    this.controller?.abort(); this.controller = null;
    this.opened = false; this.diff = ''; this.diffState = 'idle';
  }
  willUpdate(changed) { if (changed.has('identity')) this.resetDiff(); }
  disconnectedCallback() { this.resetDiff(); super.disconnectedCallback(); }
  render() {
    return html`<p>Proposed removal detail: exact deleted arrays become empty. Whole-file serialization-only formatting is omitted.</p>${super.render()}`;
  }
  async onOpenedChanged(event) {
    this.opened = Boolean(event.detail.value);
    if (!this.opened || ['loaded','loading'].includes(this.diffState) || !this.identity) return;
    const identity = this.identity, controller = new AbortController();
    this.controller = controller; this.diffState = 'loading';
    const current = () => this.identity === identity && this.controller === controller && this.isConnected !== false;
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const [fingerprint, generated_at, owner] = JSON.parse(identity);
      const query = new URLSearchParams({fingerprint, generated_at, owner});
      const response = await fetch('deleted-devices-preview-diff-get?' + query, {cache:'no-store',signal:controller.signal});
      const value = await response.json();
      if (!current()) return;
      if (!response.ok || value.ok !== true) throw Error(value.message || 'Proposed diff unavailable. Run Check again.');
      if (JSON.stringify([value.fingerprint,value.generated_at,value.owner]) !== identity || typeof value.diff !== 'string') throw Error('Preview changed. Run Check again.');
      if (new TextEncoder().encode(value.diff).byteLength > 8 * 1024 * 1024) throw Error('Proposed diff is too large to display completely.');
      this.diff = value.diff || 'No deleted entries to remove.'; this.diffState = 'loaded';
    } catch (error) {
      if (current()) { this.diff = controller.signal.aborted ? 'Proposed diff request timed out. Reopen to retry.' : error.message; this.diffState = 'error'; }
    } finally { clearTimeout(timer); }
  }
}
customElements.define('ha-ops-proposed-raw-diff', HaOpsProposedRawDiff);

function renderRetainedDevicesTable(rows, disabled, onToggle) {
  if (!rows?.length) return html`<p>${TEXT.noRetainedDevices}</p>`;
  return html`
    <div class="table-scroll">
      <table class="retained-devices-table">
        <colgroup><col class="checkbox-col"><col><col><col><col></colgroup>
        <thead><tr>
          <th class="checkbox-col" aria-label=${TEXT.deleteLabel}></th>
          <th>${TEXT.identifiers}</th>
          <th>${TEXT.name}</th>
          <th>${TEXT.manufacturerModel}</th>
          <th>${TEXT.retainedDiscoveryTopics}</th>
        </tr></thead>
        <tbody>
          ${rows.map((row) => html`<tr>
            <td class="checkbox-col">
              <vaadin-checkbox aria-label=${`${TEXT.deleteLabel} ${row.name || row.identity || ""}`}
                .checked=${Boolean(row.selected)} ?disabled=${disabled}
                @change=${(event) => { const selected = checkboxRequest(event, row.selected);
                  onToggle(row.identity, selected); }}></vaadin-checkbox>
            </td>
            <td><code>${String(row.identifiers || "")}</code></td>
            <td>${row.name || ""}</td>
            <td>${[row.manufacturer, row.model].filter(Boolean).join(" | ")}</td>
            <td><pre>${(row.retained_topics || []).join("\n")}</pre></td>
          </tr>`)}
        </tbody>
      </table>
    </div>
  `;
}

class HaOpsNativePreview extends LitElement {
  static properties = { sourcePreparation:{state:true},sourcePreparationError:{state:true},localSelectionRevision:{state:true}, localSelectionError:{state:true}, previewEvidence:{attribute:false}, selectionResetState:{state:true},selectionResetError:{state:true}, encryptionAcknowledgedIntent:{state:true}, encryptionFeedback:{state:true}, encryptionManagementError:{state:true}, encryptionIntentUncertain:{state:true}, discardConfirmation:{state:true}, guardDiscard:{attribute:false}, encryptionPaste:{state:true}, encryptionFileName:{state:true}, encryptionLoad:{state:true}, encryptionError:{state:true}, encryptionNotice:{state:true}, encryptionForm:{state:true}, encryptionValidation:{state:true}, encryptionHelpOpen:{state:true}, encryptionHelpState:{state:true}, encryptionHelpText:{state:true}, encryptionKeyBusy:{state:true}, encryptionStatus:{state:true}, encryptionImport:{state:true}, encryptionConfirm:{state:true}, encryptionExport:{state:true}, nativeWrap:{state:true}, collapsedDirectories:{state:true}, copyStatus:{state:true}, refreshState:{attribute:false}, rollbackReceipt:{attribute:false}, recoveryConfirm:{state:true}, recoveryTick:{state:true}, history:{state:true}, historyDiff:{state:true}, historySelected:{state:true}, applyReview:{state:true}, applyConfirmOpen:{state:true}, applyAck:{state:true}, applyParentsAck:{state:true}, applyBackupAck:{state:true}, applyMessage:{state:true}, saveReview: {state:true}, saveSubject: {state:true}, parentsAck: {state:true}, saveConfirmOpen: {state:true}, saveMessage: {state:true}, config: { type: Object }, blocked: { type: Boolean }, connection: { type: String }, backendVersion: { type: String }, selectedFiles: { state: true }, runCommand: {}, mode:{type:String}, scopeDirty:{type:Boolean}, draftChanged:{attribute:false}, treeErrors:{state:true}, treeBranches:{state:true}, treeExpanded:{state:true}, treeInventory:{state:true}, treeRefreshing:{state:true}, openFiles:{state:true}, fileDetails:{state:true}, unwrappedFiles:{state:true}, draft: { state: true }, dirty: { state: true }, result: { state: true, noAccessor: true }, error: { state: true }, pending: { state: true }, confirmOpen: { state: true } };
  static styles = css`
    :host { display:block; margin: 16px 0; padding: 20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); overflow-wrap:anywhere;
      --vaadin-text-color: var(--ha-text, #111827); --vaadin-text-color-secondary: var(--ha-muted, #56616b);
      --vaadin-background-color: var(--ha-card-bg, white); --vaadin-background-container: var(--ha-card-bg, white);
      --vaadin-border-color: var(--ha-border, #d7dce0); --vaadin-border-color-secondary: var(--ha-border, #d7dce0);
    }
    :host([mode="structure"]) { padding:0; border:0; border-radius:0; background:transparent; }
    .configuration-card { min-width:0; padding:20px; border:1px solid var(--ha-border, #d7dce0); border-radius:12px; background:var(--ha-card-bg, white); }
    .configuration-card + .configuration-card { margin-top:16px; }
    h2 { margin-top:0; } code, pre { overflow-wrap:anywhere; } pre { white-space:pre-wrap; background:var(--ha-code-bg, #f4f6f8); color:var(--ha-text, #111827); padding:12px; overflow:auto; max-height:480px; }
    :host([mode="changes"]:not([shown])) { display:none; }
    .candidate-title{display:flex;align-items:baseline;gap:20px}.candidate-file{border-bottom:1px solid var(--ha-border,#d7dce0);min-width:0}.candidate-heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:4px 8px;min-width:0}.candidate-identity{display:flex;align-items:center;gap:8px;min-height:44px;min-width:200px;flex:1}.candidate-heading svg{width:20px;height:20px;fill:currentColor;flex:none}.candidate-name{font:16px/24px system-ui;user-select:text;overflow-wrap:anywhere;min-width:80px;flex:1}.new-file-label{display:inline-flex;align-items:center;gap:4px;white-space:nowrap}.candidate-tools{margin-left:auto;display:inline-flex;align-items:baseline;gap:8px;flex:none}.candidate-disclosure{width:24px;min-width:24px;height:32px;padding:0}.candidate-select::part(label){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .file-row { border-top:1px solid var(--ha-border, #d7dce0); min-width:0; padding-block:4px; }
    .file-row-header, .change-columns { display:grid; grid-template-columns:minmax(0,3fr) minmax(0,2fr); gap:12px; align-items:center; }
    .change-columns { font-weight:600; padding-block:8px; }
    .file-row[hidden] { display:none; }
    .tree-name { display:flex; align-items:center; min-width:0; gap:2px; padding-inline-start:min(calc(var(--path-depth, 0) * 12px), 48px); }
    .path-cell { display:grid; grid-template-columns:28px 24px 28px minmax(0,1fr); align-items:center; min-width:0; gap:2px; padding-inline-start:min(calc(var(--path-depth, 0) * 12px), 48px); }
    .checkbox-space { width:24px; }
    .directory-properties { padding-block:2px; }
    .directory-properties .row-metadata { grid-column:4; }
    /* Keep Vaadin's native marker size and contain its enlarged input target. */
    vaadin-checkbox:not([has-label]) { margin:0; width:1lh; height:1lh; min-height:0; --vaadin-checkbox-gap:0; overflow:clip; }
    vaadin-checkbox:not([has-label])[focus-ring]::part(checkbox) { outline-offset:-2px; }
    .save-footer, .review-actions { display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-block:16px; }
    .selection-action { display:flex; flex-direction:column; align-items:flex-start; gap:4px; }
    .review-actions { flex-direction:column; align-items:flex-start; gap:4px; }
    .save-footer .selection-action { margin-inline-start:auto; }
    .save-footer > [data-testid="native-selected-count"] { flex-basis:100%; }
    .save-footer label { flex:none; }
    .save-footer vaadin-text-field { flex:1 1 24rem; width:auto; min-width:min(100%,24rem); }
    [data-testid="native-selected-count"] { white-space:nowrap; }
    .file-detail { background:var(--ha-code-bg, #f4f6f8); padding:8px 12px 12px; }
    .file-detail pre { margin:0; padding:8px 0 0; }
    .file-detail .patch-heading { justify-content:flex-end; }
    .path-copy, .tree-disclosure { flex:none; width:28px; min-width:28px; height:32px; margin:0; padding:0; }
    .path-copy svg, .tree-disclosure svg { display:block; width:20px; height:20px; fill:currentColor; }
    .copy-status code { user-select:text; white-space:pre-wrap; overflow-wrap:anywhere; }
    .file-details { min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .file-details > * { display:inline; }
    .file-integration-label { font-weight:600; }
    .file-disclosure { flex:none; width:28px; min-width:28px; height:32px; margin:0; padding:0; }
    .file-disclosure svg { display:block; width:24px; height:24px; fill:currentColor; }
    .file-disclosure-space { flex:none; width:28px; height:32px; }
    .file-content { min-width:0; }
    .file-path, .tree-basename { display:block; min-width:0; flex:1 1 auto; user-select:text; cursor:text; white-space:pre; overflow:hidden; text-overflow:ellipsis; }
    .file-row.ineligible { color:var(--ha-muted, #56616b); }
    .file-ineligible-reason { color:var(--ha-muted, #56616b); }
    .file-row vaadin-checkbox[disabled]::part(checkbox) { background:#e9ecef; border-color:#ced4da; }
    .file-row vaadin-details { min-width:0; }
    .file-row vaadin-details-summary { overflow-wrap:anywhere; }
    .file-kind { color:var(--ha-muted, #56616b); }
    .file-detail.unwrap pre { white-space:pre; overflow-wrap:normal; }
    vaadin-grid { display:block; min-width:0; width:100%; }
    .tree-icon { width:20px; height:20px; margin-inline-end:5px; vertical-align:middle; fill:currentColor; }
    .tree-reason { overflow-wrap:anywhere; white-space:normal; }
    .folder-selection-lists, .folder-selection-content { min-width:0; max-width:100%; }
    .folder-path { display:block; white-space:pre-wrap; overflow-wrap:anywhere; font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; margin-block:4px; }
    .tree-selection-footer { margin:0; padding:16px; border:1px solid var(--ha-border,#d7dce0); border-top:0; border-radius:0 0 8px 8px; background:color-mix(in srgb,black 6%,var(--ha-card-bg,white)); min-width:0; }
    .selection-actions { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:flex-end; margin-top:12px; }
    .tree-selection-footer h3 { margin-top:0; }
    .tree-selection-footer .folder-selection-lists { display:grid; grid-template-columns:minmax(0,1fr); gap:12px; }
    .tree-selection-footer p { overflow-wrap:anywhere; }
    .source-policy-help { color:var(--ha-muted, #56616b); }
    vaadin-confirm-dialog.folder-selection-dialog { --vaadin-confirm-dialog-min-width:0; --vaadin-confirm-dialog-max-width:42rem; }
    vaadin-confirm-dialog.folder-selection-dialog::part(overlay) { max-height:calc(100vh - 32px); max-height:calc(100dvh - 32px); max-width:calc(100vw - 32px); overflow:hidden; }
    vaadin-confirm-dialog.folder-selection-dialog::part(content) { min-height:0; flex:1 1 auto; overflow-y:auto; overscroll-behavior:contain; }
    vaadin-confirm-dialog.folder-selection-dialog::part(header), vaadin-confirm-dialog.folder-selection-dialog::part(footer) { flex:none; }

    .row-metadata { font-size:0.85em; overflow-wrap:anywhere; }
    .patch-heading { display:flex; align-items:center; gap:12px; font-weight:600; }
    .raw-file-patch { min-width:0; max-height:32rem; overflow:auto; white-space:pre-wrap; scrollbar-color:#748394 #e3e8ed; scrollbar-width:auto; }
    .unwrap .raw-file-patch { white-space:pre; }
    .raw-file-patch::-webkit-scrollbar { width:12px; height:12px; }
    .raw-file-patch::-webkit-scrollbar-thumb { background:#748394; border:2px solid #e3e8ed; border-radius:6px; }
    .raw-file-patch::-webkit-scrollbar-track { background:#e3e8ed; }
    .patch-line { display:block; min-height:1.3em; }
    .patch-line.added { background:#e6f4e9; color:#174b2b; }
    .patch-line.removed { background:#fce8e8; color:#6f2020; }
    .patch-line.hunk { background:#e7eff9; color:#244569; }
    .patch-line.header { color:#536273; font-weight:600; }
    .patch-line ins { background:#acf0b8; text-decoration:underline; font-weight:600; }
    .patch-line del { background:#ffbaba; text-decoration:line-through; font-weight:600; }
    @media(max-width:600px) { .file-row-header, .change-columns { gap:8px; } .path-cell, .tree-name { padding-inline-start:min(calc(var(--path-depth, 0) * 6px), 12px); } }
    .intraline .added { background:color-mix(in srgb, var(--ha-success, #43a047) 25%, transparent); text-decoration:underline; }
    .intraline .removed { background:color-mix(in srgb, var(--ha-error, #db4437) 22%, transparent); text-decoration:line-through; }
    .fragment-key { font-size:.9em; } .hunk-label { display:block; color:var(--ha-muted, #56616b); }
    .actions { display:flex; flex-wrap:wrap; gap:8px; margin:12px 0; } .folder { margin:8px 0; } .children { margin-left:20px; }
    .error { color:#a52222; } .muted { color:var(--ha-muted, #56616b); } dl { margin:8px 0; }

    .encryption-section { margin:0; } .encryption-content { padding-inline-start:0; } .encryption-heading { display:flex;align-items:center;gap:8px; } .encryption-heading h2 { margin:0; } .encryption-help-icon { width:20px;height:20px;fill:currentColor; } .encryption-publication-dialog::part(overlay) { width:min(1280px,90vw); max-width:90vw; display:flex; flex-direction:column; overflow:hidden; } .encryption-publication-dialog::part(header), .encryption-publication-dialog::part(footer) { flex:none; } .encryption-publication-dialog::part(content) { flex:1; min-height:0; overflow:auto; } .encryption-publication-review { width:100%; min-width:0; overflow-wrap:anywhere; } .encryption-publication-review li + li { margin-block-start:1lh; } .encryption-checkbox-reason { display:inline-flex; align-items:center; } .encryption-checkbox-reason:focus-visible { outline:2px solid var(--ha-primary,#039be5); outline-offset:2px; } .encryption-checkbox-reason vaadin-checkbox[disabled]::part(checkbox) { background:#e5e7eb; border-color:#d1d5db; color:#6b7280; } .encryption-reason-popover::part(content) { max-width:min(24rem,calc(100vw - 32px)); padding:8px 12px; overflow-wrap:anywhere; } .encryption-key-id { overflow-wrap:anywhere; min-width:0; } .encryption-key-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); align-items:center; gap:16px; } .encryption-key-row .actions { align-items:center; } @media(max-width:600px) { .encryption-key-row { grid-template-columns:minmax(0,1fr); gap:0; } } .encryption-help-popover::part(overlay) { border:1px solid var(--ha-border, #d7dce0); border-radius:8px; background:var(--ha-card-bg, white); color:var(--ha-text, #111827); box-shadow:0 4px 18px #0003; max-width:calc(100vw - 24px); max-height:calc(100dvh - 24px); overflow:hidden; } .encryption-help-popover::part(content) { display:flex; flex-direction:column; padding:0; overflow:hidden; } .encryption-help-panel { display:flex; flex-direction:column; flex:1; min-height:0; max-height:min(640px, calc(100dvh - 48px)); min-width:0; background:color-mix(in srgb, var(--ha-info, #039be5) 4%, var(--ha-card-bg, white)); } .encryption-help-header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-bottom:1px solid var(--ha-border, #d7dce0); flex:none; } .encryption-help-header h2 { font-size:1.1rem; margin:0; } .encryption-help-body { padding:0 16px 12px; overflow-y:auto; overscroll-behavior:contain; min-height:0; } .encryption-help-body h3 { font-size:1rem; margin-bottom:.4rem; } .encryption-help-body p { line-height:1.5; } .encryption-content vaadin-text-area { width:100%; }
    .storage-user-check { margin:16px 0;padding:16px;border:2px solid #c2410c;border-radius:8px;background:#ffedd5;color:#7c2d12; }
    .storage-user-check h3 { margin-top:0; }
`;
  constructor() {
    super();
    this.history=null; this.historyDiff=null; this.historySelected=new Set(); this.config = {}; this.draft = {include:[],exclude:[]}; this.dirty = false; this.result = null; this.error = ''; this.pending = false; this.confirmOpen = false; this.displayEpoch = 0; this.nativeDrafts = new Map(); this.nativeWrap=true; this.applyReview = null; this.applyConfirmOpen = false; this.applyAck = false; this.applyParentsAck = false; this.applyBackupAck = false; this.applyMessage = ""; this.saveReview = null; this.saveSubject = "Save selected Home Assistant changes"; this.parentsAck = false; this.cancelSaveConfirmation(); this.saveMessage = "";
    this.mode = 'changes';
    this.discardConfirmation=null;this.encryptionPaste='';this.encryptionFileName='';this.encryptionLoad='idle';this.encryptionError='';this.encryptionNotice='';this.encryptionForm=false;this.encryptionValidation=null;this.encryptionHelpOpen=false;this.encryptionHelpState='idle';this.encryptionHelpText='';this.encryptionManagementError='';this.encryptionIntentUncertain=false;this.encryptionAcknowledgedIntent=null;this.encryptionEpoch=0;this.encryptionInputEpoch=0;this.encryptionHelpEpoch=0;this.encryptionKeyBusy=false;this.encryptionOwner=null;this.encryptionRequests=new Set();this.encryptionStatus = null; this.encryptionImport = ''; this.encryptionConfirm = null; this.encryptedPaths = new Set();
    this.sourcePreparation='idle';this.sourcePreparationError='';this.sourcePreparationEpoch=0;this.sourcePreparationOwner=null;this.localTrackingExpectations=new Map();
    this.localSelectionRevision=0;this.localSelectionError="";this.localPlaintext=new Set();this.localEncryption=new Map();this.scopeDirty = false;this.selectionResetState='idle';this.selectionResetError='';
    this.treeErrors = new Map();
    this.treeEpoch = 0;
    this.treeQueue = Promise.resolve();
    HaOpsNativePreview.diffRegionSequence = (HaOpsNativePreview.diffRegionSequence || 0) + 1;
    this.diffRegionPrefix = `native-diff-${HaOpsNativePreview.diffRegionSequence}`;
    this.nativeReadStatuses = new WeakMap();
    this.treeBranches = new Map(); this.treeExpanded = new Set(); this.treeInventory = null; this.treeRefreshing = false; this.treeExtents = new Map();
  }
  get result() { return this._result; }
  set result(value) {
    const previous = this._result;
    if(previous!==value)for(const node of this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype')||[])this.cancelFile(node.snapshot.path);
    if(previous!==value)this.cancelDiscardConfirmation();
    this._result = value;
    for (const row of value?.patches || []) if (row.encrypted || row.intended_encrypt || row.path==='homeassistant/.storage/core.config_entries') this.encryptedPaths?.add(row.path);
    if (previous !== value) {
      this.applyReview = null; this.applyConfirmOpen = false; this.saveReview = null; this.cancelSaveConfirmation();
      for (const state of this.fileDetails?.values() || []) state.request?.controller?.abort();
      this.collapsedDirectories = new Set();
      this.copySequence = (this.copySequence || 0) + 1; this.copyStatus = null;
      this.selectedFiles = new Set();
      this.openFiles = new Set();
      this.fileDetails = new Map();
      this.unwrappedFiles = new Set();
      this.detailQueue = Promise.resolve();
      this.publishEncryptionRows(value);
      this.requestUpdate?.('result', previous);
    }
  }
  invalidateReview() {
    this.displayEpoch++;
    this.applyAck=false;this.applyParentsAck=false;this.applyBackupAck=false;this.parentsAck=false;
    this.applyReview = null;
    this.applyConfirmOpen = false;
    this.saveReview = null;
    this.cancelSaveConfirmation();
  }
  invalidateResult() { this.cancelDiscardConfirmation();for(const node of this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype')||[]) this.cancelFile(node.snapshot.path); this.history=null; this.historyDiff=null; this.historySelected=new Set(); this.applyAck = false; this.applyParentsAck = false; this.applyBackupAck = false; this.applyReview = null; this.applyConfirmOpen = false; this.result = null; this.saveReview = null; this.cancelSaveConfirmation(); this.selectedFiles = new Set(); this.displayEpoch++; }
  connectedCallback() { super.connectedCallback?.();
    this.encryptionLocked = event => {const retained=event?.detail?.retainStatus?{status:this.encryptionStatus,load:this.encryptionLoad}:null;const preserveInput=Boolean(event?.detail?.selectionChanged && event.detail.origin===this && event.detail.preserveForm);this.resetEncryptionContext(preserveInput);this.invalidateEncryptedViews(preserveInput);if(retained){this.encryptionStatus=retained.status;this.encryptionLoad=retained.load;}if(!event?.detail?.selectionChanged){this.encryptionLoad='error';this.encryptionError='Encryption authorization unavailable. Reopen Home Assistant or retry loading keys.';}};
    this.encryptionStateChanged = event => this.syncEncryptionRows(event.detail.rows, event.detail.source, event.detail.complete);
    globalThis.addEventListener?.('ha-ops-encryption-state', this.encryptionStateChanged);
    globalThis.addEventListener?.('ha-ops-encryption-lock', this.encryptionLocked);
    this.beforeNativeUnload=event=>{this.clearEncryptionInput();this.warnNativeUnload(event);};globalThis.addEventListener?.("beforeunload",this.beforeNativeUnload); this.invalidateResult();this.recoveryTimer=setInterval(()=>{this.recoveryTick=performance.now();if(this.config?.apply_operation?.lifecycle)this.refreshRecoveryStatus();},1000); }
  invalidateEncryptedViews(preserveInput=false) {
    // Teardown may suspend an editor. Purge only after it has finished.
    this.invalidateResult();
    for (const key of this.nativeDrafts.keys()) {
      try { if (this.encryptedPaths.has(JSON.parse(key)[1])) this.nativeDrafts.delete(key); } catch {}
    }
    if(!preserveInput)this.clearEncryptionInput(); this.encryptionConfirm=null;
    this.resetTreeReads();
    this.treeBranches=new Map([...this.treeBranches].map(([path,branch])=>[path,{
      ...branch,items:branch.items.map(row=>row.encrypted?{...row,decrypted:false}:row),
    }]));
  }
  syncEncryptionRows(rows, source, complete=false) {
    if (!Array.isArray(rows) || this.config?.source && source !== this.config.source) return;
    const states=new Map(rows.filter(row=>row && typeof row.path==='string').map(row=>[row.path,row]));
    this.treeBranches=new Map([...this.treeBranches].map(([path,branch])=>[path,{
      ...branch,items:branch.items.map(row=>{
        const state=states.get(row.path) || (complete && row.kind==='file'?{}:null);
        if(!state)return row;
        return {...row,encrypted:Boolean(state.encrypted),decrypted:Boolean(state.decrypted),
          intended_encrypt:Boolean(state.intended_encrypt),encryption_pending:Boolean(state.encryption_pending),...(Object.hasOwn(state,'encryption_eligible')?{encryption_eligible:state.encryption_eligible,encryption_reason:state.encryption_reason,encryption_code:state.encryption_code,tracking_eligible:state.encryption_eligible,tracking_reason:state.encryption_reason,tracking_refused:['ignored','unsafe','kind'].includes(state.encryption_code),ignored:state.ignored===true,ignore_source:state.ignored===true?state.ignore_source:null,ignore_code:state.ignore_code,ignore_reason:state.ignore_reason}:{})};
      }),
    }]));
  }
  publishEncryptionRows(value) {
    if (!Array.isArray(value?.patches)) return;
    const rows=value.patches.filter(row=>row.encrypted || row.intended_encrypt || row.encryption_pending)
      .map(row=>({path:row.path,encrypted:row.encrypted,decrypted:row.decrypted,
        intended_encrypt:row.intended_encrypt,encryption_pending:row.encryption_pending}));
    if (!rows.length) return;
    this.syncEncryptionRows(rows,value.source);
    if(globalThis.dispatchEvent)globalThis.dispatchEvent(new CustomEvent('ha-ops-encryption-state',{
      detail:{source:value.source,rows},
    }));
  }
  async refreshRecoveryStatus() {
    if(this.recoveryRefreshing || !['connected','http'].includes(this.connection))return;
    if(this.lastRecoveryRefresh && performance.now()-this.lastRecoveryRefresh<3000)return;
    this.lastRecoveryRefresh=performance.now();this.recoveryRefreshing=true;
    try { await this.refreshState?.(); } finally {this.recoveryRefreshing=false;}
  }
  recoveryRemaining(operation) {
    const remaining=operation?.recovery_status?.remaining ?? 300;
    return Math.max(0,remaining-Math.floor(Math.max(0,performance.now()-(this.recoveryReceived || performance.now()))/1000));
  }
  recoveryDeadline(operation) {
    const date=new Date(operation?.lifecycle?.deadline*1000);return Number.isFinite(date.getTime()) ? date.toISOString() : 'unavailable';
  }
  disconnectedCallback() { this.selectionClientEpoch=(this.selectionClientEpoch || 0)+1;this.invalidateSelectionSource('idle');this.resetEncryptionContext();globalThis.removeEventListener?.('ha-ops-encryption-lock',this.encryptionLocked);globalThis.removeEventListener?.('ha-ops-encryption-state',this.encryptionStateChanged);this.invalidateEncryptedViews();globalThis.removeEventListener?.("beforeunload",this.beforeNativeUnload);this.recoveryAction=null;this.storageConfirmation=null;this.storageLifecycleConfirmation=null;clearInterval(this.recoveryTimer);this.recoveryConfirm=null;this.invalidateResult();this.resetTreeReads();super.disconnectedCallback?.(); }
  fileChoiceBlocked() { return this.blocked || this.pending || !['connected', 'http'].includes(this.connection) || !this.result; }
  toggleFile(path, checked, checkbox) {
    const exists = this.result?.patches?.some(file => file.path === path && file.eligible !== false);
    if (!exists && this.selectedFiles.has(path)) this.selectedFiles = new Set([...this.selectedFiles].filter(value => value !== path));
    if (this.fileChoiceBlocked() || !exists) {
      if (checkbox) checkbox.checked = this.selectedFiles.has(path);
      return;
    }
    const selected = new Set(this.selectedFiles);
    if (checked) selected.add(path); else selected.delete(path);
    this.selectedFiles = selected; this.invalidateReview();
    if (checkbox) checkbox.checked = selected.has(path);
  }
  rowMetadataText(row) {
    if (!['file','directory'].includes(row?.before?.kind) || row.before.kind !== row?.after?.kind) return '';
    return [['uid','UID'],['gid','GID'],['mode','Mode']]
      .filter(([key]) => {
        const valid = value => key === 'mode' ? typeof value === 'string' && /^[0-7]{4}$/.test(value) : Number.isSafeInteger(value) && value >= 0;
        return valid(row.before[key]) && valid(row.after[key]) && row.before[key] !== row.after[key];
      })
      .map(([key,label]) => `${label} ${row.before[key]} → ${row.after[key]}`).join(' • ');
  }
  fileRegionId(path) {
    return `${this.diffRegionPrefix}-${Array.from(path, character => character.codePointAt(0).toString(16)).join('-')}`;
  }
  contentCapable(row) { return row?.eligible !== false && row?.entry_kind !== 'directory' && row?.kind !== 'metadata'; }
  fileLabel(path) { return /^homeassistant\/\.storage\/ble_esl\.[A-Z0-9]{26}\.images$/.test(path) ? 'BLE ESL images' : ''; }
  freshFilePreview(display, epoch) {
    if (this.result !== display || this.displayEpoch !== epoch || this.fileChoiceBlocked() || this.isConnected === false) return;
    return this.act('native_preview', {direction:display.intent});
  }
  changeTreeRows() {
    const roots = new Map();
    for (const patch of this.result?.patches || []) {
      let siblings = roots, path = '';
      const segments = patch.path.split('/');
      segments.forEach((name, depth) => {
        path = depth ? `${path}/${name}` : name;
        let node = siblings.get(name);
        if (!node) {
          node = {path, name, depth, children:new Map(), patch:null};
          siblings.set(name, node);
        }
        if (depth === segments.length - 1) node.patch = patch;
        siblings = node.children;
      });
    }
    const rows = [];
    const visit = (siblings, hidden = false) => {
      for (const node of siblings.values()) {
        rows.push({...node, hidden});
        visit(node.children, hidden || this.collapsedDirectories.has(node.path));
      }
    };
    visit(roots);
    return rows;
  }
  toggleChangeDirectory(path) {
    const collapsed = new Set(this.collapsedDirectories);
    if (collapsed.has(path)) collapsed.delete(path); else collapsed.add(path);
    this.collapsedDirectories = collapsed;
  }
  async copyPath(path) {
    const sequence = this.copySequence = (this.copySequence || 0) + 1;
    this.copyStatus = {path, state:'pending'};
    try {
      if (typeof globalThis.navigator?.clipboard?.writeText !== 'function') throw new Error('Clipboard unavailable');
      await globalThis.navigator.clipboard.writeText(path);
      if (sequence === this.copySequence && this.isConnected !== false) this.copyStatus = {path, state:'success'};
    } catch {
      if (sequence === this.copySequence && this.isConnected !== false) this.copyStatus = {path, state:'failure'};
    }
  }
  copyStatusTemplate() {
    const status = this.copyStatus;
    return html`<div class="copy-status" role="status" aria-live="polite" aria-atomic="true">${!status ? nothing : status.state === 'pending'
      ? html`Copying full path…` : status.state === 'success' ? html`Path copied.`
        : html`Could not copy. Select and copy the full path manually: <code>${status.path}</code>`}</div>`;
  }
  fileRows() {
    return (this.result?.patches||[]).map(patch=>{
      const {path,eligible=true,reason='',entry_kind='file'}=patch,detail=this.fileDetails.get(path);
      const selected=this.selectedFiles.has(path),open=this.openFiles.has(path),content=this.contentCapable(patch),directory=entry_kind==='directory';
      return html`<section class="candidate-file" data-file-path=${path}>
        <div class="candidate-heading"><div class="candidate-identity">
          <vaadin-checkbox class="candidate-select" label=${`Select ${path}`} .checked=${live(selected)} ?disabled=${this.fileChoiceBlocked()||!eligible} @change=${event=>this.toggleFile(path,event.target.checked,event.target)}></vaadin-checkbox>
          <vaadin-button class="candidate-disclosure" theme="icon tertiary" aria-label=${`${open?'Collapse':'Expand'} ${path}`} aria-expanded=${String(open)} aria-controls=${this.fileRegionId(path)} ?disabled=${!content||this.fileChoiceBlocked()} @click=${()=>this.expandFile(path,!open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${open?mdiChevronDown:mdiChevronRight}></path></svg></vaadin-button>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${directory?mdiFolder:patch.kind==='added'?mdiFileStarFourPointsOutline:['modified','metadata'].includes(patch.kind)?mdiFileEditOutline:mdiFileOutline}></path></svg><span class="candidate-name" title=${path}>${path}</span>${patch.encrypted?this.encryptionIcon(patch):nothing}${!directory&&patch.kind==='added'?html`<span class="new-file-label"><svg viewBox="0 0 24 24" aria-hidden="true"><path d=${mdiStarFourPoints}></path></svg>New file</span>`:nothing}
        </div>${content?html`<div class="candidate-tools"><vaadin-checkbox label="Wrap Lines" .checked=${this.nativeWrap} @checked-changed=${event=>{this.nativeWrap=event.detail.value;for(const node of this.renderRoot.querySelectorAll('ha-ops-cm6-prototype'))node.setWrap(this.nativeWrap);}}></vaadin-checkbox><vaadin-button theme="secondary" ?disabled=${!open||this.fileChoiceBlocked()} @click=${()=>detail?.snapshot?this.nativeEditor(path)?.reloadFile():this.loadFile(path,true)}>Reload File</vaadin-button></div>`:nothing}</div>
        ${!eligible?html`<p>${reason}</p>`:nothing}${this.rowMetadataText(patch.metadata)?html`<p>${this.rowMetadataText(patch.metadata)}</p>`:nothing}
        ${open&&content?html`<div class="file-content" id=${this.fileRegionId(path)} role="region" aria-label=${`Diff for ${path}`}>${detail?.snapshot?this.nativeEditorTemplate(path,detail):detail?.file?html`${this.nativeDrafts.has(this.nativeDraftKey(path))?html`<p role="alert">Cached Result preserved. This file cannot use whole-file fallback; unselect it or reopen a compatible Preview.</p>`:nothing}<p>Whole-file selection: ${detail.cm6Reason||'CM6 is unavailable for this file.'}</p>${this.fileDetailTemplate(detail.file)}`:detail?.error?html`<p role="alert">${detail.error}</p><vaadin-button theme="secondary" @click=${()=>this.loadFile(path,true)}>Retry file</vaadin-button>`:html`<p role="status">Loading file…</p>`}</div>`:nothing}
      </section>`;
    });
  }
  warnNativeUnload(event) {
    const active = [...(this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype') || [])];
    const dirty = active.some(node => node.session?.dirty)
      || [...this.nativeDrafts.values()].some(saved => saved.session?.dirty);
    if (dirty) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
  nativeDraftKey(path, intent=this.result?.intent) {
    return JSON.stringify([intent,path]);
  }
  nativeDirection() { return this.result?.intent==='save'?'ha-to-git':'git-to-ha'; }
  nativeEditor(path) {
    return [...(this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype')||[])].find(node=>node.snapshot?.path===path);
  }
  closeOtherNativeEditors(path) {
    const closed=[];
    for(const node of (this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype')||[])) {
      if(node.snapshot.path!==path){this.cancelFile(node.snapshot.path);closed.push(node.snapshot.path);}
    }
    if(closed.length)this.openFiles=new Set([...this.openFiles].filter(value=>!closed.includes(value)));
  }
  nativeEditorTemplate(path, detail) {
    return html`      <ha-ops-cm6-prototype .base=${baseUrl()} .snapshot=${detail.snapshot} .fileMode=${true}
        .direction=${this.nativeDirection()} .restored=${this.nativeDrafts.get(this.nativeDraftKey(path))} .wrapLines=${this.nativeWrap}
        .nativeRead=${async(signal)=>{
          const url=new URL('native-reload-file',baseUrl());url.search=new URLSearchParams({ticket:this.result.ticket,direction:this.result.intent,path});
          const response=await fetch(url,{signal,cache:'no-store'}),value=await response.json();
          if(!response.ok||!value.ok||!value.snapshot)throw Error(value.message||value.cm6_reason||'File reload unavailable');
          if(value.snapshot.path!==path||value.snapshot.ticket!==this.result.ticket||value.snapshot.direction!==this.result.intent)throw Error('Reload does not match this file and direction.');
          const {validateNativeSnapshot}=await import(new URL('assets/cm6-prototype.js',baseUrl()).href);
          validateNativeSnapshot(value.snapshot,this.nativeDirection());
          return value.snapshot;
        }} @result-mutated=${event=>this.nativeResultMutated(path,event)} @native-file-loaded=${event=>this.nativeSnapshotLoaded(path,event.detail)} @candidate-changed=${()=>this.nativeCandidateChanged()}></ha-ops-cm6-prototype>`;
  }
  nativeResultMutated(path, event) {
    const detail = event.detail, actor = this.nativeEditor(path), session = actor?.session;
    if (!detail || !session || event.target !== actor || detail.actor !== actor || actor.isConnected === false
        || detail.session !== session || detail.revision !== session.revision
        || detail.path !== path || detail.identity !== session.snapshot.identity
        || session.snapshot.ticket !== this.result?.ticket || detail.direction !== this.nativeDirection()
        || session.direction !== this.nativeDirection() || this.fileChoiceBlocked()
        || !['include','include-all','change'].includes(detail.intent)
        || !this.result.patches.some(row=>row.path===path&&row.eligible!==false)) return;
    this.nativeMutationRevisions ||= new WeakMap();
    if ((this.nativeMutationRevisions.get(session) ?? -1) >= detail.revision) return;
    this.nativeMutationRevisions.set(session, detail.revision);
    if (!session.dirty) this.toggleFile(path,false);
    else if (detail.intent==='include'||detail.intent==='include-all') this.toggleFile(path,true);
  }
  nativeSnapshotLoaded(path, snapshot) {
    const detail = this.fileDetails.get(path);
    if (!detail || snapshot.path !== path || snapshot.ticket !== this.result?.ticket
        || snapshot.direction !== this.result?.intent) return;
    this.fileDetails = new Map(this.fileDetails).set(path, {...detail, snapshot});
    this.nativeCandidateChanged();
  }
  nativeCandidateChanged() {
    // The mounted session is authoritative; do not retain its obsolete cache copy.
    for (const node of this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype') || []) {
      if (node.session) this.nativeDrafts.delete(this.nativeDraftKey(node.snapshot.path));
    }
    this.invalidateReview();
  }
  captureCandidates() {
    const candidates = [];
    for (const path of this.selectedFiles) {
      const detail = this.fileDetails.get(path);
      const saved = this.nativeDrafts.get(this.nativeDraftKey(path));
      if (saved?.session && !detail?.snapshot) {
        throw Error(`Cached Result for ${path} cannot use whole-file fallback. Unselect it or reopen a compatible Preview; the draft is preserved.`);
      }
      if (detail?.snapshot) {
        const editor = this.nativeEditor(path);
        const session = editor?.session || saved?.session;
        if (session && session.direction !== this.nativeDirection()) {
          throw Error('Result direction does not match the current Changes direction. Reopen this file.');
        }
        if (editor?.session) candidates.push(editor.captureCandidate());
        else if (saved?.candidate && saved.candidate.identity === detail.snapshot.identity) candidates.push(saved.candidate);
        else throw Error('Open the selected file and wait for Result before continuing.');
      } else if (this.result?.patches.some(row => row.path === path && ['modified','added'].includes(row.kind)
          && (/^homeassistant\/.*\.(yaml|yml|json)$/.test(path) || path.startsWith('homeassistant/.storage/'))) && !detail?.file) {
        throw Error('Open the selected file and wait for its content eligibility.');
      }
    }
    const bytes = candidates.reduce((total, candidate) => total + new TextEncoder().encode(candidate.result).length, 0);
    if (bytes > 64 * 1024 * 1024) {
      throw Error('Selected Results exceed the 64MiB native review budget; choose fewer files.');
    }
    return candidates;
  }
  candidateSelectionIdentity() {
    try {
      return JSON.stringify([[...this.selectedFiles].sort(), this.captureCandidates()]);
    } catch {
      return null;
    }
  }
  patchPresentation(file) {
    let newline = -1;
    for (let lines = 0; lines < 5000; lines++) {
      newline = file.patch.indexOf('\n', newline + 1);
      if (newline < 0) break;
      if (lines === 4999) return {lines:[],eof:[],highlighted:false,raw:file.patch,limited:true};
    }
    const raw = (file.patch || '').split('\n');
    if (raw.at(-1) === '') raw.pop();
    const groups = new Map();
    if (file.patch.length <= 256 * 1024 && file.intraline?.status === 'available') {
      for (const hunk of file.intraline.hunks) {
        const old = [], next = []; let before = [], after = [], hasBefore = false, hasAfter = false;
        for (const run of hunk.runs) {
          if (run.kind === 'newline') {
            if (hasBefore) old.push(before); if (hasAfter) next.push(after);
            before = []; after = []; hasBefore = hasAfter = false;
          } else {
            if (run.kind !== 'added') { before.push(run); hasBefore = true; }
            if (run.kind !== 'removed') { after.push(run); hasAfter = true; }
          }
        }
        groups.set(hunk.label, {old,next,oi:0,ni:0});
      }
    }
    let group = null, remaining = null, previous = null, highlighted = false;
    const eof = new Set(), lines = [];
    for (const text of raw) {
      const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: .*)?$/.exec(text);
      if (hunk) { group = groups.get(text); remaining = [Number(hunk[2] ?? 1),Number(hunk[4] ?? 1)]; previous = null; lines.push({text,kind:'hunk'}); continue; }
      if (text === '\\ No newline at end of file' && remaining && previous) {
        if (previous === '-' || previous === ' ') eof.add('Before');
        if (previous === '+' || previous === ' ') eof.add('After');
        previous = null; continue;
      }
      const prefix = text[0];
      if (remaining && remaining.some(value => value > 0) && [' ','+','-'].includes(prefix)) {
        const before = prefix !== '+', after = prefix !== '-';
        if (before) remaining[0]--; if (after) remaining[1]--;
        if (remaining.some(value => value < 0)) { remaining = null; group = null; }
        let runs;
        if (group) {
          const old = before ? group.old[group.oi++] : null, next = after ? group.next[group.ni++] : null;
          const exact = value => value && value.map(run => run.text).join('') === text.slice(1);
          if ((!before || exact(old)) && (!after || exact(next))) runs = prefix === ' ' ? undefined : prefix === '-' ? old : next;
          else group = null;
        }
        if (runs?.some(run => run.kind !== 'context')) highlighted = true;
        lines.push({text,kind:prefix === '+' ? 'added' : prefix === '-' ? 'removed' : 'context',runs}); previous = remaining ? prefix : null;
      } else { lines.push({text,kind:'header'}); previous = null; remaining = null; group = null; }
    }
    return {lines,eof:[...eof],highlighted};
  }
  fileDetailTemplate(file) {
    const unwrap = this.unwrappedFiles.has(file.path), display = this.patchPresentation(file);
    const eofNotice = display.eof.length === 2 ? 'The old and new versions have no final newline.' : display.eof.includes('Before') ? 'The old version has no final newline.' : 'The new version has no final newline.';
    return html`<div class=${unwrap ? 'file-detail unwrap' : 'file-detail'}>
      <div class="patch-heading"><vaadin-button theme="secondary small" @click=${() => this.wrapFile(file.path, unwrap)}>${unwrap ? 'Wrap Lines' : 'Unwrap Lines'}</vaadin-button></div>
      ${file.patch && !display.highlighted ? html`<p class="muted">${display.limited ? 'Detailed highlighting is unavailable for this many lines; the exact Git patch is shown as plain text.' : file.patch.length > 256 * 1024 ? 'Detailed highlighting is unavailable for this large change.' : 'Detailed highlighting is unavailable for this change; line colors show the Git patch.'}</p>` : nothing}
      ${display.eof.length ? html`<p class="eof-note">${eofNotice}</p>` : nothing}
      <pre class="raw-file-patch" tabindex="0" aria-label="Git patch, scroll horizontally and vertically"><code>${display.raw || (display.lines.length ? display.lines.map(line => html`<span class=${`patch-line ${line.kind}`} aria-label=${line.kind === 'added' ? 'Added line' : line.kind === 'removed' ? 'Removed line' : nothing}>${line.runs ? html`${line.text[0]}${line.runs.map(run => run.kind === 'added' ? html`<ins>${run.text}</ins>` : run.kind === 'removed' ? html`<del>${run.text}</del>` : run.text)}` : line.text || ' '}</span>`) : 'No content patch.')}</code></pre>
    </div>`;
  }
  encryptedEditor(path) {
    return this.encryptedPaths.has(path) || this.fileDetails.get(path)?.encrypted || this.result?.patches?.some(row=>row.path===path && row.encrypted);
  }
  editorGuardToken(actor) {
    const session=actor.session,token=session?.resetToken?.() || {};
    return {actor,session,revision:session?.revision,identity:token.identity ?? actor.snapshot?.identity,
      latest:token.latest ?? session?.latestSnapshot?.identity,direction:session?.direction ?? actor.direction,generation:actor.generation};
  }
  encryptedEditorTokens(paths) {
    const allowed=paths && new Set(paths);
    return [...(this.renderRoot?.querySelectorAll?.('ha-ops-cm6-prototype') || [])]
      .filter(actor=>(!allowed || allowed.has(actor.snapshot?.path)) && this.encryptedEditor(actor.snapshot?.path))
      .map(actor=>this.editorGuardToken(actor));
  }
  editorGuardCurrent(token) {
    const actor=this.nativeEditor(token.actor.snapshot?.path),now=this.editorGuardToken(token.actor);
    return actor===token.actor && ['session','revision','identity','latest','direction','generation'].every(key=>now[key]===token[key]);
  }
  discardStateIdentity() {
    return JSON.stringify([[...this.openFiles].sort(),[...this.selectedFiles].sort(),this.draft,this.config?.selection,
      this.config?.source,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion,this.connection]);
  }
  requestVoluntaryDiscard(descriptor, paths, perform, valid=()=>true) {
    if(this.discardConfirmation || !valid())return false;
    const actors=this.encryptedEditorTokens(paths).filter(token=>token.session?.dirty || token.session?.conflict);
    if(!actors.length)return perform();
    let focus=globalThis.document?.activeElement;while(focus?.shadowRoot?.activeElement)focus=focus.shadowRoot.activeElement;
    return new Promise(resolve=>{
      this.discardConfirmation={descriptor:Object.freeze({...descriptor}),actors,perform,valid,resolve,focus,result:this.result,ticket:this.result?.ticket,
        intent:this.result?.intent,source:this.config?.source,epoch:this.displayEpoch,auth:this.encryptionEpoch,state:this.discardStateIdentity()};
    });
  }
  discardConfirmationCurrent(context) {
    return Boolean(context) && context===this.discardConfirmation && this.isConnected!==false && !this.pending && !this.blocked && (!this.scopeDirty || context.descriptor?.kind==='selection-reset')
      && context.result===this.result && context.ticket===this.result?.ticket && context.intent===this.result?.intent
      && context.epoch===this.displayEpoch && context.auth===this.encryptionEpoch && context.source===this.config?.source
      && context.state===this.discardStateIdentity() && context.valid() && context.actors.every(token=>this.editorGuardCurrent(token));
  }
  cancelDiscardConfirmation(context=this.discardConfirmation) {
    if(!context || context!==this.discardConfirmation)return;
    this.discardConfirmation=null;const focus=context.focus;context.actors=[];context.perform=null;context.valid=null;context.focus=null;context.resolve(false);focus?.focus?.();
  }
  confirmDiscardTransition(context) {
    if(!this.discardConfirmationCurrent(context)){
      if(context===this.discardConfirmation){this.cancelDiscardConfirmation(context);this.error='Result or action changed. Choose the action again.';}return;
    }
    this.discardConfirmation=null;
    const affected=new Set(context.actors.map(token=>token.actor.snapshot.path)),perform=context.perform;
    context.actors=[];context.perform=null;context.valid=null;context.focus=null;
    for(const path of affected)this.cancelFile(path);
    this.selectedFiles=new Set([...this.selectedFiles].filter(path=>!affected.has(path)));this.invalidateReview();
    try{context.resolve(perform());}catch(error){this.error=error.message;context.resolve(false);}
  }
  discardTemplate() {
    const context=this.discardConfirmation;if(!context)return nothing;
    return repeat([context],value=>value,value=>html`<vaadin-confirm-dialog header="Discard Edited Encrypted Results?" .opened=${true}
      confirm-theme="warning" cancel-theme="secondary" reject-theme="secondary" confirm-text="Discard Changes" cancel-text="Cancel" cancel-button-visible
      @confirm=${()=>this.confirmDiscardTransition(value)} @cancel=${()=>this.cancelDiscardConfirmation(value)} @closed=${()=>this.cancelDiscardConfirmation(value)}>
      The edited encrypted Results and their Undo and Redo history will be discarded. These files will be unselected. Cancel keeps your current work.
    </vaadin-confirm-dialog>`);
  }
  guardVoluntaryAction(descriptor, perform, valid=()=>true) {
    return this.guardDiscard ? this.guardDiscard(descriptor,perform,valid) : this.requestVoluntaryDiscard(descriptor,null,perform,valid);
  }
  expandFile(path, open, approved=false) {
    if (!this.result || this.openFiles.has(path) === open || !this.result.patches.some(row => row.path === path && this.contentCapable(row))) return;
    if(!approved){const display=this.result,state=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:'file',path,open},open?[...this.openFiles].filter(other=>other!==path):[path],()=>this.expandFile(path,open,true),()=>this.result===display && state===this.discardStateIdentity());}
    if(open){for(const other of [...this.openFiles])if(other!==path){this.cancelFile(other);this.openFiles.delete(other);}}
    const paths = new Set(this.openFiles);
    if (open) paths.add(path); else paths.delete(path);
    this.openFiles = paths;
    if (open) this.loadFile(path);
    else this.cancelFile(path);
  }
  expandAllFiles(open, approved=false) {
    if(!this.result || this.fileChoiceBlocked())return;
    if(!approved){const display=this.result,state=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:'bulk-files',open},null,()=>this.expandAllFiles(open,true),()=>this.result===display && state===this.discardStateIdentity());}
    this.collapsedDirectories = new Set(open ? [] : this.changeTreeRows()
      .filter(node => node.children.size > 0 || !node.patch || node.patch.entry_kind === 'directory')
      .map(node => node.path));
    const paths = this.result.patches.filter(row => this.contentCapable(row)).map(row => row.path);
    this.openFiles = new Set(open ? paths : []);
    if (open) for (const path of paths) this.loadFile(path);
    else for (const path of paths) this.cancelFile(path);
  }
  selectAllFiles(selected) {
    if (this.fileChoiceBlocked()) return;
    this.selectedFiles = new Set(selected ? this.result.patches.filter(row => row.eligible !== false).map(row => row.path) : []);
    this.applyReview = null; this.applyConfirmOpen = false; this.saveReview = null; this.cancelSaveConfirmation();
  }
  wrapFile(path, wrapped) {
    const paths = new Set(this.unwrappedFiles);
    if (wrapped) paths.delete(path); else paths.add(path);
    this.unwrappedFiles = paths;
  }
  cancelFile(path) {
    const editor=this.nativeEditor(path),detail=this.fileDetails.get(path);
    if(this.encryptedPaths.has(path) || detail?.encrypted || this.result?.patches?.some(row=>row.path===path && row.encrypted)) {
      detail?.request?.controller?.abort();editor?.remove();
      const details=new Map(this.fileDetails);details.delete(path);this.fileDetails=details;
      for(const key of this.nativeDrafts.keys()){try{if(JSON.parse(key)[1]===path)this.nativeDrafts.delete(key);}catch{}}
      this.displayEpoch++;return;
    }
    if(detail?.snapshot&&editor?.session) {
      let candidate;
      try{candidate=editor.captureCandidate();}catch{/* Conflicted drafts still retain exact native history. */}
      const saved=editor.suspend();saved.candidate=candidate;this.nativeDrafts.set(this.nativeDraftKey(path),saved);
      editor.remove();
      return;
    }
    if(detail?.snapshot)return;
    const request = this.fileDetails.get(path)?.request;
    request?.controller?.abort();
    const details = new Map(this.fileDetails);
    details.delete(path);
    this.fileDetails = details;
  }
  responseObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) &&
      [Object.prototype, null].includes(Object.getPrototypeOf(value));
  }
  safeResponseMessage(value) {
    if (typeof value !== 'string') return '';
    const message = value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    if (/https?:\/\/|[?&](?:access_token|token|key|authorization|auth|code)=|bearer\s|<!|<\/?[a-z][^>]*>|^[{[]/i.test(message)) return '';
    return message.slice(0, 512);
  }
  invalidNativeResponse(kind, status) {
    return `Invalid ${kind} response${status ? ` (HTTP ${status})` : ''}. ${kind === 'folder' ? 'Retry loading this branch.' : 'Retry this file.'}`;
  }
  async readNativeJson(url, controller, unavailable, kind = 'legacy') {
    const {signal} = controller;
    if (signal.aborted) throw Error(unavailable);
    let rejectRead;
    const aborted = new Promise((_, reject) => {rejectRead = () => reject(Error(unavailable));});
    signal.addEventListener('abort', rejectRead, {once:true});
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const reading = (async () => {
        let response;
        const retry = kind === 'folder' ? 'Retry loading this branch.' : 'Retry this file.';
        try { response = await fetch(url, {cache:'no-store', signal}); }
        catch (error) {
          if (kind !== 'diff') throw error;
          throw Error(signal.aborted ? unavailable : `No response from the server. ${retry}`);
        }
        if ([401,403].includes(response.status)) globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock'));
        if (kind !== 'diff') {
          const value = await response.json();
          if (!response.ok || !value.ok) throw Error(value.message || unavailable);
          return value;
        }
        const status = Number.isInteger(response.status) && response.status >= 100 && response.status <= 599 ? response.status : null;
        const prefix = status ? `HTTP ${status}: ` : '';
        const media = response.headers?.get?.('content-type')?.split(';')[0].trim().toLowerCase();
        if (media && media !== 'application/json' && !/^application\/[a-z0-9.+-]+\+json$/.test(media)) {
          throw Error(`${prefix}The server returned a non-JSON response. ${retry}`);
        }
        let value;
        try { value = await response.json(); }
        catch { throw Error(signal.aborted ? unavailable : response.ok ? this.invalidNativeResponse(kind, status) : `${prefix}The server returned invalid JSON. ${retry}`); }
        if (!this.responseObject(value) || typeof value.ok !== 'boolean') throw Error(this.invalidNativeResponse(kind, status));
        if (!response.ok || value.ok !== true) {
          const error = Error(prefix + (this.safeResponseMessage(value.message) || `The server refused the request. ${retry}`));
          error.stale = status === 409 && value.message === 'Preview is stale; run a fresh Preview.';
          throw error;
        }
        this.nativeReadStatuses.set(value, status);
        return value;
      })();
      return await Promise.race([reading, aborted]);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', rejectRead);
    }
  }
  validateFileResponse(value) {
    const file = value.file;
    const invalid = () => { throw Error(this.invalidNativeResponse('diff', this.nativeReadStatuses.get(value))); };
    const attributes = entry => entry == null || this.responseObject(entry) &&
      Number.isSafeInteger(entry.uid) && entry.uid >= 0 && Number.isSafeInteger(entry.gid) && entry.gid >= 0 && typeof entry.mode === 'string' && /^[0-7]{4}$/.test(entry.mode);
    const metadata = row => this.responseObject(row) && attributes(row.before) && attributes(row.after);
    if (!this.responseObject(file) || typeof file.patch !== 'string' || !metadata(file.metadata) ||
        !Array.isArray(file.parents) || !file.parents.every(row => metadata(row) && typeof row.path === 'string')) invalid();
    const intraline = file.intraline;
    if (intraline !== undefined && (!this.responseObject(intraline) ||
        !['available','unavailable','unchanged'].includes(intraline.status) ||
        intraline.status === 'available' && (!Array.isArray(intraline.hunks) || !intraline.hunks.every(hunk =>
          this.responseObject(hunk) && typeof hunk.label === 'string' && Array.isArray(hunk.runs) && hunk.runs.every(run =>
            this.responseObject(run) && ['context','added','removed','newline'].includes(run.kind) && typeof run.text === 'string'))))) {
      return {...file, intraline:{status:'unavailable',reason:'Optional intraline response was invalid; inspect the raw Git patch.',hunks:[]}};
    }
    if (intraline && typeof intraline.reason !== 'string') return {...file, intraline:{...intraline,reason:'Inspect the raw Git patch.'}};
    return file;
  }
  nativeFileModule() { return import(new URL('assets/cm6-prototype.js',baseUrl()).href); }
  loadFile(path, retry = false, approved=false) {
    const display = this.result;
    const old = this.fileDetails.get(path);
    if (!display?.ticket || !display.patches.some(row => row.path === path && this.contentCapable(row)) || old && (!retry || !old.error)) return;
    if(!approved && this.encryptedEditorTokens().some(token=>token.actor.snapshot?.path!==path && (token.session?.dirty || token.session?.conflict))){const state=this.discardStateIdentity();return this.requestVoluntaryDiscard({kind:'load-file',path},[...this.openFiles].filter(other=>other!==path),()=>this.loadFile(path,retry,true),()=>this.result===display && state===this.discardStateIdentity());}
    const request = {};
    const publishable=()=>!this.encryptedEditorTokens().some(token=>token.actor.snapshot?.path!==path && (token.session?.dirty || token.session?.conflict));
    this.fileDetails = new Map(this.fileDetails).set(path, {request});
    const current = () => this.result === display && this.openFiles.has(path) && this.fileDetails.get(path)?.request === request;
    this.detailQueue = this.detailQueue.then(async () => {
      if (!current() || !this.openFiles.has(path)) return;
      request.controller = new AbortController();
      const url = new URL('native-preview-file', baseUrl());
      url.search = new URLSearchParams({ticket:display.ticket, direction:display.intent, path});
      let detail;
      try {
        const value = await this.readNativeJson(url, request.controller, 'Diff request timed out. Retry this file.', 'diff');
        if (!current()) return;
        if (value.ticket !== display.ticket || value.intent !== display.intent || this.responseObject(value.file) && value.file.path !== path) {
          throw Object.assign(Error('The diff no longer matches this Preview. Run a fresh Preview.'), {stale:true});
        }
        if(value.snapshot) {
          if(value.snapshot.capability!=='cm6-native-v1'||value.snapshot.path!==path||typeof value.snapshot.identity!=='string'||typeof value.snapshot.H!=='string'||typeof value.snapshot.G!=='string')throw Error('Invalid full file snapshot');
          const {validateNativeSnapshot}=await this.nativeFileModule();
          validateNativeSnapshot(value.snapshot,display.intent==='save'?'ha-to-git':'git-to-ha');
          if (!current()) return;
          if(!publishable())throw Error('An edited encrypted Result is open. Choose this file again to review discarding it.');
          this.closeOtherNativeEditors(path);
        }
        if(!publishable())throw Error('An edited encrypted Result is open. Choose this file again to review discarding it.');
        detail = {file:this.validateFileResponse(value),snapshot:value.snapshot,cm6Reason:value.cm6_reason};
      } catch (error) {
        detail = {error:error.message, stale:error.stale === true};
      }
      if (current()) this.cacheFileDetail(path, detail);
    });
  }
  cacheFileDetail(path, detail, limit = 64 * 1024 * 1024) {
    const entries = new Map(this.fileDetails);
    if (detail.file) {
      const bytes = new TextEncoder().encode(JSON.stringify(detail.file)).byteLength;
      if (bytes > limit) detail = {error:'Diff exceeds the display budget. Review fewer files.'};
      else {
        let retained = [...entries].reduce((total,[key,value]) => total + (key === path ? 0 : value.bytes || 0), 0);
        for (const [key, value] of entries) {
          if (retained + bytes <= limit) break;
          if (key !== path && value.file) {
            retained -= value.bytes || 0;
            entries.set(key, {error:'Diff was evicted from the display cache. Retry this file.'});
          }
        }
        detail = {...detail, bytes};
      }
    }
    this.fileDetails = entries.set(path, detail);
  }
  updated(changed) {
    if(this.discardConfirmation && !this.discardConfirmationCurrent(this.discardConfirmation)){this.cancelDiscardConfirmation();this.error='Result or action changed. Choose the action again.';}
    if(changed.has('connection')){this.selectionClientEpoch=(this.selectionClientEpoch || 0)+1;this.invalidateSelectionSource('idle');if(!['connected','http'].includes(this.connection)){this.resetEncryptionContext();this.invalidateEncryptedViews();}}
    if(changed.has('mode')){this.selectionClientEpoch=(this.selectionClientEpoch || 0)+1;this.invalidateSelectionSource('idle');if(this.mode!=='structure')this.resetEncryptionContext();}
    if (this.result && (changed.has('selectedFiles') || changed.has('result'))) {
      const allowed = new Set(this.result.patches.filter(row => row.eligible !== false).map(row => row.path));
      const selected = new Set([...this.selectedFiles].filter(path => allowed.has(path)));
      if (selected.size !== this.selectedFiles.size) this.selectedFiles = selected;
    }
    if (this.mode === 'changes') this.toggleAttribute?.('shown', Boolean(this.result || this.error || this.pending || this.config?.apply_operation || this.config?.save_operation || this.applyMessage || this.saveMessage || this.rollbackReceipt));
    if (changed.has('scopeDirty') && this.scopeDirty) this.invalidateResult();
    if (changed.has('rollbackReceipt')) this.showRollbackReceipt();
    if (changed.has('backendVersion') && changed.get('backendVersion') !== this.backendVersion) {this.invalidateSelectionSource('idle');this.resetEncryptionContext();this.invalidateEncryptedViews();}
    if (this.saveConfirmation && !this.currentSaveConfirmation(this.saveConfirmation)) this.cancelSaveConfirmation();
    if (changed.has('blocked') && this.blocked) { this.confirmOpen = false; this.cancelSaveConfirmation(); this.applyConfirmOpen = false; }
    if (changed.has('config') && this.config) {
      if((this.storageLifecycleConfirmation || ['native_stop_storage_core','native_start_storage_core'].includes(this.recoveryConfirm)) && !this.storageLifecycleConfirmationCurrent()){this.storageLifecycleConfirmation=null;if(['native_stop_storage_core','native_start_storage_core'].includes(this.recoveryConfirm))this.recoveryConfirm=null;}
      if(this.storageConfirmation && !this.storageConfirmationCurrent()){this.storageConfirmation=null;if(this.recoveryConfirm==='native_leave_apply')this.recoveryConfirm=null;}
      this.recoveryReceived=performance.now();if(changed.get('config')?.apply_operation?.operation_id!==this.config.apply_operation?.operation_id)this.recoveryConfirm=null;
      if(!this.config.apply_operation && this.config.apply_status && !this.rollbackReceipt)this.applyMessage=this.config.apply_status.message ? `Recorded Apply outcome: ${this.config.apply_status.message}` : '';
      if (changed.get('config')?.save_operation && !this.config.save_operation && this.config.save_status) {
        this.error = this.config.save_status.ok ? '' : this.config.save_status.message || '';
        this.saveMessage = this.config.save_status.ok ? this.config.save_status.message || '' : '';
      }
      const readinessKey = JSON.stringify([this.config.confirmed, this.config.prepared, this.config.error]);
      if (readinessKey !== this.readinessKey) { this.readinessKey = readinessKey; this.invalidateResult(); }
      const key = JSON.stringify(this.config.selection);
      if (key !== this.selectionKey) { this.selectionKey = key; if (!this.dirty && !(this.localSelectionEnabled() && this.localSelectionBaseline)) { this.draft = structuredClone(this.config.selection || {include:[],exclude:[]}); this.setDraftDirty(false); } this.invalidateResult(); }
      if(this.sourcePreparation==='ready' && !this.sourcePreparationOwner && (this.config.source_ready!==true || this.sourcePreparedSource!==this.config.source))this.invalidateSelectionSource('failed','Git source changed. Resolve recovery if required, then Refresh Git Source.');
      if (this.source !== this.config.source) { this.source = this.config.source; this.resetEncryptionContext();this.invalidateEncryptedViews(); }
    }
    if (changed.has('connection') && !['connected','http'].includes(this.connection)) { this.invalidateEncryptedViews(); this.confirmOpen = false; }
    if(this.mode==='structure' && this.sourcePreparation==='idle' && !this.sourcePreparationOwner && !this.blocked && !this.pending && !this.encryptionOwner && ['connected','http'].includes(this.connection))this.prepareSelectionSource();
    if(this.mode==='structure' && (this.selectionSourceReady() || this.sourcePreparation==='failed') && ['connected','http'].includes(this.connection) && this.encryptionLoad==='idle' && !this.blocked && !this.pending && !this.encryptionOwner)this.encryptionAction('status');
    if(this.mode==='structure' && this.selectionSourceReady() && ['connected','http'].includes(this.connection) && !['idle','loading'].includes(this.encryptionLoad) && !this.encryptionOwner && !this.treeBranches.has(''))this.loadBranch('');
  }
  visibleTreeRows() {
    if(this.localSelectionEnabled() && this.localTreeCache?.branches===this.treeBranches && this.localTreeCache.expanded===this.treeExpanded)return this.localTreeCache.rows;
    const rows = [];
    const append = (path, level) => {
      const branch = this.treeBranches.get(path);
      if (!branch) return;
      for (const item of branch.items) {
        rows.push({...item, level});
        if (this.treeExpanded.has(item.path)) append(item.path, level + 1);
      }
      if (branch.loading || branch.error || branch.pages * 50 < branch.size) {
        rows.push({path:`@more:${path}`, branch:path, kind:'continuation', level,
          name:branch.error ? 'Retry loading' : branch.loading ? 'Loading…' : 'Load more', loading:branch.loading, error:branch.error, refreshFailed:branch.refreshFailed});
      }
    };
    append('', 0);
    this.localTreeCache={branches:this.treeBranches,expanded:this.treeExpanded,rows};return rows;
  }
  loadBranch(path, more = false, refresh = false) {
    const old = this.treeBranches.get(path);
    if (old?.loading || old && !more && !old.error && !old.stale && !refresh) return old?.promise || Promise.resolve();
    if (more && old && !old.error && old.pages * 50 >= old.size) return Promise.resolve();
    const epoch = this.treeEpoch;
    const branch = {...(old || {items:[], size:1, pages:0}), loading:true, error:null, request:{}};
    const replacing = refresh || Boolean(old?.refreshFailed || old?.stale);
    const page = replacing ? 0 : branch.pages;
    this.treeBranches = new Map(this.treeBranches).set(path, branch);
    const current = () => epoch === this.treeEpoch && this.treeBranches.get(path)?.request === branch.request;
    const promise = this.treeQueue.catch(() => {}).then(async () => {
      if(this.encryptionOwner)await this.encryptionOwner.finished;
      if (!current()) return;
      const controller = new AbortController(); this.treeRead = controller;
      try {
        const url = new URL('native-tree', baseUrl());
        if (path) url.searchParams.set('path', path);
        url.searchParams.set('page', String(page)); url.searchParams.set('page_size', '50');
        const value = await this.readNativeJson(url, controller, 'Folder request timed out. Retry loading this branch.');
        if (!current()) return;
        if (!Array.isArray(value.items) || !Number.isInteger(value.size) || value.size < 0 ||
            value.items.length > 50 || value.items.length > Math.max(0, value.size - page * 50) || (page * 50 < value.size && !value.items.length) || value.path !== path || value.page !== page || value.page_size !== 50 ||
            value.items.some(row => !row || typeof row.path !== 'string' || typeof row.name !== 'string' ||
              !['file','directory','symlink','special'].includes(row.kind) ||
              (path ? row.path.slice(0, row.path.lastIndexOf('/')) !== path : !(row.path === 'homeassistant' || /^addon_configs\/[^/]+$/.test(row.path))))) {
          throw Error('Invalid folder page. Retry loading this branch.');
        }
        if (!path && page === 0) this.treeInventory = value.inventory || {complete:false};
        const items = new Map((replacing ? [] : branch.items).map(item => [item.path, item]));
        for (const item of value.items) { items.set(item.path, item); if (item.encrypted || item.intended_encrypt || item.path==='homeassistant/.storage/core.config_entries') this.encryptedPaths.add(item.path); }
        this.treeBranches = new Map(this.treeBranches).set(path, {...branch, items:[...items.values()], size:value.size, pages:page + 1, loading:false, error:null, refreshFailed:false, stale:false});
      } catch (error) {
        if (current()) this.treeBranches = new Map(this.treeBranches).set(path, {...branch, items:branch.items.map(item => this.staleSizeRow(item)), loading:false, error:error.message, refreshFailed:replacing});
      } finally {
        if (current() && this.treeRead === controller) this.treeRead = null;
      }
    });
    branch.promise = promise;
    this.treeQueue = promise;
    return promise;
  }
  toggleTree(path, expanded) {
    this.treeExpanded = new Set(this.treeExpanded);
    if (expanded) { this.treeExpanded.add(path); this.restoreTreeBranch(path); }
    else this.treeExpanded.delete(path);
  }
  async restoreTreeBranch(path, refresh = false, cascade = true) {
    const epoch = this.treeEpoch;
    const before = this.treeBranches.get(path);
    const replacing = refresh || before?.stale || before?.refreshFailed;
    await this.loadBranch(path, false, refresh);
    while (epoch === this.treeEpoch && (path === '' || this.treeExpanded.has(path)) &&
        this.treeBranches.get(path)?.pages < (this.treeExtents.get(path) || 1) &&
        !this.treeBranches.get(path)?.error && this.treeBranches.get(path)?.pages * 50 < this.treeBranches.get(path)?.size) await this.loadBranch(path, true);
    if (epoch !== this.treeEpoch) return;
    const branch = this.treeBranches.get(path);
    if (branch?.error && replacing && before?.items.length) {
      this.treeBranches = new Map(this.treeBranches).set(path, {...before, loading:false, error:branch.error, stale:true, refreshFailed:true, items:before.items.map(item => this.staleTreeRow(item))});
    }
    if (branch && !branch.error && !branch.stale && branch.pages * 50 >= branch.size) this.pruneTreeBranch(path, branch);
    if (!cascade || !this.treeExpanded.has(path) || branch?.error) return;
    for (const item of this.treeBranches.get(path)?.items || []) {
      if (item.hasChildren && this.treeExpanded.has(item.path)) await this.restoreTreeBranch(item.path);
    }
  }
  pruneTreeBranch(path, branch) {
    const present = new Set(branch.items.filter(row => row.hasChildren).map(row => row.path));
    const candidates = new Set([...this.treeExpanded, ...this.treeExtents.keys(), ...this.treeBranches.keys()]);
    for (const candidate of candidates) {
      if (!candidate) continue;
      const parent = candidate === 'homeassistant' || /^addon_configs\/[^/]+$/.test(candidate) ? '' : candidate.slice(0,candidate.lastIndexOf('/'));
      if (parent !== path || present.has(candidate)) continue;
      this.treeExpanded = new Set([...this.treeExpanded].filter(item => item !== candidate && !item.startsWith(candidate + '/')));
      for (const item of this.treeExtents.keys()) if (item === candidate || item.startsWith(candidate + '/')) this.treeExtents.delete(item);
      this.treeBranches = new Map([...this.treeBranches].filter(([item]) => item !== candidate && !item.startsWith(candidate + '/')));
    }
  }
  treeFocus() {
    let active = globalThis.document?.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active;
  }
  async refreshTree() {
    if (this.treeRefreshing) return;
    const initialExpanded = new Set(this.treeExpanded);
    const expanded = new Set(initialExpanded);
    const extents = new Map(this.treeExtents);
    for (const [path, branch] of this.treeBranches) extents.set(path, Math.max(extents.get(path) || 1, branch.pages));
    const active = this.treeFocus();
    let focusControl = active;
    while (focusControl && !focusControl.dataset?.treeFocus) focusControl = focusControl.parentElement || focusControl.getRootNode?.().host;
    const focus = focusControl ? {path:focusControl.dataset.treeFocusPath ?? focusControl.dataset.treePath, control:focusControl.dataset.treeFocus} : null;
    let moved = false;
    const watch = event => { if (event.composedPath?.()[0] !== active) moved = true; };
    globalThis.document?.addEventListener('focusin', watch);
    this.resetTreeReads(); const epoch = this.treeEpoch;
    this.treeRefreshing = true;
    this.treeBranches = new Map([...this.treeBranches].map(([path, branch]) => [path, {...branch, stale:true, items:branch.items.map(item => this.staleTreeRow(item))}]));
    this.treeInventory = {complete:false}; this.treeExtents = extents;
    const reload = path => this.restoreTreeBranch(path, true, false);
    try {
      await reload('');
      if (this.treeBranches.get('')?.error) this.treeInventory = {complete:false};
      for (const path of [...expanded].sort((a,b) => a.split('/').length - b.split('/').length)) {
        if (epoch !== this.treeEpoch) return;
        if (this.treeBranches.get('')?.error) break;
        const parts = path.split('/');
        if (parts.slice(0,-1).some((part,index) => !(index === 0 && part === 'addon_configs') && !expanded.has(parts.slice(0,index+1).join('/')))) continue;
        if (!expanded.has(path) || [...this.treeBranches].some(([parent, branch]) => parent && path.startsWith(parent + '/') && branch.error)) continue;
        const row = [...this.treeBranches.values()].flatMap(branch => branch.items).find(item => item.path === path);
        if (row?.hasChildren) await reload(path);

      }
      if (epoch !== this.treeEpoch) return;
      for (const path of initialExpanded) if (!this.treeExpanded.has(path)) expanded.delete(path);
      for (const path of this.treeExpanded) if (!initialExpanded.has(path)) expanded.add(path);
      this.treeExpanded = expanded;
      await this.updateComplete;
      this.renderRoot?.querySelector('vaadin-grid')?.requestContentUpdate();
      await new Promise(resolve => (globalThis.requestAnimationFrame || (fn => fn()))(resolve));
      if (focus && !moved) {
        let path = focus.path;
        const controls = [...(this.renderRoot?.querySelectorAll('[data-tree-focus]') || [])].filter(el =>
          (!el.getClientRects || el.getClientRects().length > 0) && !el.closest?.('[hidden]') &&
          (!globalThis.getComputedStyle || globalThis.getComputedStyle(el).visibility !== 'hidden'));
        let target;
        while (typeof path === 'string' && !target) {
          target = controls.find(el => (el.dataset.treeFocusPath ?? el.dataset.treePath) === path && el.dataset.treeFocus === focus.control) || controls.find(el => (el.dataset.treeFocusPath ?? el.dataset.treePath) === path);
          path = path.includes('/') ? path.slice(0,path.lastIndexOf('/')) : null;
        }
        target?.focus();
      }
    } finally {
      globalThis.document?.removeEventListener('focusin', watch);
      if (epoch === this.treeEpoch) this.treeRefreshing = false;
    }
  }
  resetTreeReads() {
    this.treeEpoch++;
    this.treeRead?.abort();
    this.treeRead = null;
    this.treeQueue = Promise.resolve();
    this.treeRefreshing = false;
    this.treeBranches = new Map([...this.treeBranches].map(([path, branch]) => [path, branch.loading ? {...branch, loading:false, request:null, stale:true, items:branch.items.map(item => this.staleTreeRow(item)), error:'Read interrupted. Retry loading this branch.'} : branch]));
  }
  staleSizeRow(item) {
    return {...item, size_info:{bytes:null,status:'unavailable',reason:'Refresh required; previous size is stale'}};
  }
  staleTreeRow(item) {
    return {...this.staleSizeRow(item), tracking_eligible:false,tracking_reason:'Refresh required; previous tracking eligibility is stale',tracking_refused:Boolean(item.tracking_refused || ['ignored','unsafe','kind'].includes(item.encryption_code)), index:'Git index unavailable',tracked:null,ignored:null,ignore_source:null,ignore_code:null,ignore_reason:null,encryption_eligible:false,encryption_code:'unavailable',encryption_reason:'Refresh required; previous encryption eligibility is stale'};
  }
  treeSize(row) {
    if (row.kind === 'continuation') return '';
    const info = row.size_info;
    if (info?.status === 'not_applicable') return 'Not counted';
    if (!['complete','partial'].includes(info?.status) || !Number.isSafeInteger(info.bytes) || info.bytes < 0) return 'Size unavailable';
    let value = info.bytes, unit = 0;
    const units = ['B','KB','MB','GB'];
    while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
    return `${info.status === 'partial' ? 'Partial: ' : ''}${unit ? value.toFixed(1) : value} ${units[unit]}`;
  }
  treeSizeReason(row) {
    return typeof row.size_info?.reason === 'string' ? row.size_info.reason.slice(0,160) : 'Observed logical size unavailable';
  }
  treeDetails(row) {
    if (row.kind === 'continuation') return row.error || '';
    const details = [row.reason, row.index];
    if(row.kind==='file' && this.config?.exact_file_selection && row.eligible){
      const wanted=this.fileTrackSelected(row);
      if(wanted && row.tracked===false)details.push('Pending addition to Git');
      if(!wanted && row.tracked===true && (row.tracking_managed || (this.draft.file_exclude || []).includes(row.path)) && (this.dirty || this.config?.confirmed))details.push(this.localSelectionEnabled()?'Pending removal from Git after reviewed Apply Selection Changes':'Pending removal from Git after reviewed Commit');
    }
    const ignored = row.ignored===true;
    const trackingDisabled = ignored && row.tracked===false;
    const encryptionDisabled = row.encryption_eligible===false && row.encryption_code==='ignored';
    if (trackingDisabled || encryptionDisabled) {
      const origin = row.ignore_source==='gitignore' ? '.gitignore' : row.ignore_source==='info_exclude' ? 'Git info/exclude' : 'Git exclude policy';
      details.push(`${trackingDisabled && encryptionDisabled ? 'Encryption and tracking are' : trackingDisabled ? 'Tracking is' : 'Encryption is'} disabled by ${origin}`);
    }
    if(row.encryption_eligible===false && row.encryption_reason && !encryptionDisabled)details.push(row.encryption_reason);
    if(row.ignore_reason)details.push(`Ignore inspection unavailable: ${row.ignore_reason}`);
    if (row.kind === 'directory' && /^addon_configs\/[^/]+$/.test(row.path)) {
      details.push('App config folder');
      const inventory = this.treeInventory;
      const slug = row.path.split('/')[1];
      const app = inventory?.addons && Object.hasOwn(inventory.addons, slug) ? inventory.addons[slug] : null;
      if (!inventory?.complete) details.push('Installed App status unavailable');
      else if (!app) details.push('No matching installed App, possible leftover');
      else {
        details.push(app.name || slug, app.state === 'started' ? 'Running' : app.state === 'stopped' ? 'Stopped' : 'Status unavailable');
        if (app.repository) details.push(inventory.repositories && Object.hasOwn(inventory.repositories, app.repository) ? inventory.repositories[app.repository] : `Repository slug: ${app.repository}`);
      }
    }
    return details.filter(Boolean).join(' · ');
  }
  setDraftDirty(dirty) {
    this.dirty = dirty;
    this.draftChanged?.(dirty);
  }
  folderSelected(path, draft = this.draft) {
    let selected = false, specificity = -1;
    for (const [included, rules] of [[true, draft.include], [false, draft.exclude]]) {
      for (const rule of rules) if ((path === rule || path.startsWith(rule + '/')) && rule.length > specificity) {
        selected = included; specificity = rule.length;
      }
    }
    return selected;
  }
  fileSelected(path,draft=this.draft) {
    if((draft.file_include || []).includes(path))return true;
    if((draft.file_exclude || []).includes(path))return false;
    return this.folderSelected(path,draft);
  }
  fileTrackSelected(row) {
    if(!row.eligible || !this.fileSelected(row.path))return false;
    if((this.draft.file_include || []).includes(row.path))return true;
    // Unknown observation cannot erase desired selection or block Track-off.
    // A definite refusal never becomes selected merely through folder bulk.
    return !row.tracking_refused && !['ignored','unsafe','kind'].includes(row.encryption_code);
  }
  localSelectionEnabled() { return this.config?.selection_proposal===true; }
  selectionSourceReady() {
    return this.sourcePreparation==='ready' && this.config?.source_ready===true && this.sourcePreparedSource===this.config?.source;
  }
  invalidateSelectionSource(state='failed',message='') {
    this.sourcePreparationEpoch++;this.sourcePreparation=state;this.sourcePreparationError=message;
    this.localPlaintext?.clear();this.invalidateReview();
  }
  async prepareSelectionSource(approved=false) {
    if(this.sourcePreparationOwner || this.pending || this.blocked || this.encryptionOwner || this.config?.save_operation || this.config?.apply_operation || this.isConnected===false || !['connected','http'].includes(this.connection))return;
    if(!approved){const epoch=this.sourcePreparationEpoch;this.sourcePreparation='waiting';return this.guardVoluntaryAction({kind:'native_prepare'},()=>this.prepareSelectionSource(true),()=>epoch===this.sourcePreparationEpoch && !this.pending && !this.blocked);}
    const owner={epoch:++this.sourcePreparationEpoch};this.sourcePreparationOwner=owner;
    this.sourcePreparation='preparing';this.sourcePreparationError='';this.localPlaintext.clear();
    this.resetEncryptionContext();this.invalidateEncryptedViews();this.treeBranches=new Map();this.localTreeCache=null;
    const current=()=>this.sourcePreparationOwner===owner && owner.epoch===this.sourcePreparationEpoch && this.isConnected!==false && ['connected','http'].includes(this.connection);
    try {
      const value=await this.runCommand('native_prepare',{});
      if(!current())return;
      if(value?.native_result?.source_ready!==true)throw Error('Git source preparation is not confirmed. Wait for command recovery, then Refresh Git Source.');
      await this.updateComplete;
      const preparedSource=value.native_result.source;
      if(!current() || this.config?.source_ready!==true || this.config?.source!==preparedSource)throw Error('A newer Git source snapshot superseded preparation. Refresh Git Source.');
      this.sourcePreparedSource=preparedSource;
      await this.encryptionAction('status');
      if(!current())return;
      if(this.config?.source_ready!==true || this.config?.source!==preparedSource || this.encryptionStatus?.source!==preparedSource || this.encryptionStatus?.policy_complete!==true || !['loaded','empty'].includes(this.encryptionLoad))throw Error(this.encryptionError || 'Encryption status is unavailable. Retry Refresh Git Source.');
      this.validatePreservedSelection();if(this.localSelectionError)this.setDraftDirty(true);
      await this.refreshTree();
      if(!current())return;
      if(this.config?.source_ready!==true || this.config?.source!==preparedSource || this.encryptionStatus?.source!==preparedSource || this.encryptionStatus?.policy_complete!==true)throw Error('Git source changed while loading selection. Refresh Git Source.');
      this.sourcePreparation='ready';
    } catch(error) {
      if(current()){this.sourcePreparation='failed';this.sourcePreparationError=error.message || 'Source preparation failed. Retry Refresh Git Source.';this.invalidateReview();if(this.encryptionLoad==='idle')await this.encryptionAction('status');else if(this.encryptionLoad==='loading' && !this.encryptionOwner){this.encryptionLoad='error';this.encryptionError='Current key status unavailable. Retry loading keys.';}}
    } finally {
      if(this.sourcePreparationOwner===owner){this.sourcePreparationOwner=null;this.requestUpdate?.();}
    }
  }
  rebaseLocalSelection(baseline,status) {
    const old=this.localSelectionBaseline,draft=this.canonicalSelection(),fields=['include','exclude','file_include','file_exclude'];
    const next=this.canonicalSelection(baseline.selection),expectations=new Map(this.localTrackingExpectations);
    for(const field of fields){
      const prior=new Set(old.selection[field] || []),desired=new Set(draft[field] || []),fresh=new Set(next[field] || []);
      for(const path of prior)if(!desired.has(path)){fresh.delete(path);expectations.set(path,this.fileSelected(path,draft));}
      for(const path of desired)if(!prior.has(path)){fresh.add(path);expectations.set(path,this.fileSelected(path,draft));}
      next[field]=[...fresh].sort();
    }
    const published=new Map(old.encryption.map(row=>[row.path,row])),deltas=[];
    for(const [path,row] of this.localEncryption){const prior=published.get(path);if(Boolean(row.encrypted)!==Boolean(prior) || row.encrypted && row.key_id!==prior?.key_id)deltas.push([path,{...row}]);}
    for(const [path,wanted] of expectations)if(this.fileSelected(path,baseline.selection)===wanted)expectations.delete(path);
    this.adoptLocalSelection(baseline);this.localTrackingExpectations=expectations;this.draft=next;
    for(const [path,row] of deltas)this.localEncryption.set(path,row);
    this.encryptionStatus=status;this.validatePreservedSelection();
    const proposal=this.localSelectionProposal();
    this.setDraftDirty(JSON.stringify(this.canonicalSelection())!==JSON.stringify(baseline.selection) || proposal.encryption.some(row=>{const prior=baseline.encryption.find(item=>item.path===row.path);return this.fileSelected(row.path) && (row.encrypted!==Boolean(prior) || row.encrypted && row.key_id!==prior?.key_id);}) || Boolean(this.localSelectionError));
  }
  validatePreservedSelection() {
    const errors=[],draft=this.draft,keys=this.encryptionStatus?.keys || {};
    for(const [left,right] of [['include','exclude'],['file_include','file_exclude']])for(const path of draft[left] || [])if((draft[right] || []).includes(path))errors.push(`Conflicting tracking rules: ${path}.`);
    for(const [path,wanted] of this.localTrackingExpectations)if(this.fileSelected(path)!==wanted)errors.push(`Review the preserved tracking choice: ${path}.`);
    for(const [path,row] of this.localEncryption){
      const prior=this.localSelectionBaseline?.encryption.find(item=>item.path===path);
      const changed=Boolean(row.encrypted)!==Boolean(prior) || row.encrypted && row.key_id!==prior?.key_id;
      if(!changed)continue;
      if(!this.fileSelected(path))errors.push(`Select Track or revert the preserved encryption choice: ${path}.`);
      else if(row.encrypted && (!Object.hasOwn(keys,row.key_id) || row.key_id!==this.localSelectionBaseline.active_key))errors.push(`Select the current eligible Encryption Key for ${path}.`);
      const state=this.encryptionStatus?.files?.find(item=>item.path===path);
      if(state?.encryption_eligible===false)errors.push(`Review the unavailable preserved choice: ${path}.`);
      if(prior && !row.encrypted && !this.localPlaintext.has(path))errors.push(`A fresh plaintext WARNING acknowledgement is required for ${path}.`);
    }
    this.localSelectionError=errors.join(' ');
  }
  canonicalSelection(value=this.draft) {
    const result={version:1,include:[...(value?.include || [])].sort(),exclude:[...(value?.exclude || [])].sort()};
    const included=[...(value?.file_include || [])].sort(),excluded=[...(value?.file_exclude || [])].sort();
    if(included.length || excluded.length)Object.assign(result,{version:2,file_include:included,file_exclude:excluded});
    return result;
  }
  selectionChoices() {
    const published=new Set((this.localSelectionBaseline?.encryption || []).map(row=>row.path));
    return {selection:this.canonicalSelection(),encryption:[...this.localEncryption].filter(([path,row])=>published.has(path) || row.encrypted===true || this.fileSelected(path)).map(([path,row])=>({path,encrypted:row.encrypted===true,key_id:row.encrypted?row.key_id:null})).sort((a,b)=>a.path.localeCompare(b.path))};
  }
  captureSelectionIssue(context) {
    if(context.original?.purpose!=='selection' || !this.localSelectionBaseline || this.localSelectionBaseline.encryption.length>2000)return null;
    const proposal=this.localSelectionProposal(),review=context.original;
    if(!proposal || proposal.encryption.length>2000 || proposal.plaintext.length>2000 || (review.files || []).length>2000 || !Array.isArray(review.exclusions || []))return null;
    if(new TextEncoder().encode(JSON.stringify(review.exclusions || [])).length>64*1024*1024)return null;
    const scope=context.review?.scope_document ?? review.scope_document;
    if(scope!==undefined && (typeof scope!=='string' || new TextEncoder().encode(scope).length>1024*1024))return null;
    let selection;try{
      const value=scope===undefined?proposal.selection:JSON.parse(scope),fields=value?.version===1?['version','include','exclude']:value?.version===2?['version','include','exclude','file_include','file_exclude']:[];
      if(!fields.length || Object.keys(value).sort().join()!==[...fields].sort().join() || fields.filter(field=>field!=='version').some(field=>!Array.isArray(value[field]) || value[field].some(path=>typeof path!=='string')))return null;
      selection=this.canonicalSelection(value);
      if(new TextEncoder().encode(JSON.stringify(selection)).length>1024*1024)return null;
    }catch{return null;}
    if(((selection.file_include || []).length || (selection.file_exclude || []).length) && ['include','exclude','file_include','file_exclude'].reduce((count,field)=>count+(selection[field]?.length || 0),0)>2000)return null;
    const captured={baseline:structuredClone(this.localSelectionBaseline),choices:this.selectionChoices(),selection,
      desired:structuredClone(proposal.encryption),files:(review.files || []).map(row=>row.path),exclusions:[...(review.exclusions || [])],revision:this.localSelectionRevision,
      source:review.source,route:this.selectionRoute,backend:this.backendVersion,clientEpoch:this.selectionClientEpoch || 0};
    const freeze=value=>{if(value && typeof value==='object'){for(const item of Object.values(value))freeze(item);Object.freeze(value);}return value;};
    return {captured:freeze(captured),operationId:null,generation:null,consumed:false};
  }
  consumeSelectionIssue(issue,result) {
    if(!issue || issue!==this.localSelectionIssue || issue.consumed || (result?.published!==true && result?.selection_applied!==true) || typeof result.commit!=='string'
      || issue.captured.route!==this.selectionRoute || issue.captured.backend!==this.backendVersion || issue.captured.clientEpoch!==(this.selectionClientEpoch || 0) || this.isConnected===false || !['connected','http'].includes(this.connection))return false;
    issue.consumed=true;
    const captured=issue.captured,current=this.selectionChoices(),policy=new Map(captured.baseline.encryption.map(row=>[row.path,{...row}]));
    const desired=new Map(captured.desired.map(row=>[row.path,row]));
    for(const path of captured.files){const row=desired.get(path);if(row?.encrypted)policy.set(path,{...row});else policy.delete(path);}
    for(const path of captured.exclusions)policy.delete(path);
    const baseline={source:result.commit,selection:captured.selection,encryption:[...policy.values()].sort((a,b)=>a.path.localeCompare(b.path)),active_key:captured.baseline.active_key,key_generation:captured.baseline.key_generation};
    baseline.identity=JSON.stringify(baseline);
    // Compare newer explicit choices with the immutable issued choices. The
    // accepted policy is authoritative only for retiring this exact issue.
    this.localSelectionBaseline={...baseline,selection:captured.choices.selection,encryption:captured.choices.encryption.filter(row=>row.encrypted)};
    this.draft=current.selection;this.localEncryption=new Map(current.encryption.map(row=>[row.path,row]));this.localTrackingExpectations=new Map();
    this.localPlaintext.clear();this.rebaseLocalSelection(baseline,{...this.encryptionStatus,source:result.commit,files:baseline.encryption});
    this.localObservedBaseline=baseline;this.localAcceptedCommit=result.commit;this.localAcceptedRevision=captured.revision;
    return true;
  }
  observeLocalSelection(value) {
    if(!this.localSelectionEnabled() || value?.policy_complete!==true || value?.source!==this.config?.source || !Array.isArray(value.files) || !Number.isInteger(value.key_generation))return;
    this.encryptionStatus=value;
    const published=value.files.filter(row=>row.encrypted).map(row=>({path:row.path,encrypted:true,key_id:row.key_id})).sort((a,b)=>a.path.localeCompare(b.path));
    if(published.some(row=>typeof row.key_id!=='string'))return;
    const baseline={source:value.source,selection:this.canonicalSelection(this.config.selection),encryption:published,active_key:value.active ?? null,key_generation:value.key_generation};
    baseline.identity=JSON.stringify(baseline);this.localObservedBaseline=baseline;
    if(!this.localSelectionBaseline){this.adoptLocalSelection(baseline);this.localAcceptedCommit=null;}
    else if(this.localSelectionBaseline.identity!==baseline.identity)this.rebaseLocalSelection(baseline,value);
    if(this.localAcceptedCommit){this.localAcceptedCommit=null;this.localAcceptedRevision=undefined;}
  }
  adoptLocalSelection(baseline) {
    this.invalidateReview();
    this.localTrackingExpectations=new Map();this.localSelectionBaseline=structuredClone(baseline);this.draft=structuredClone(baseline.selection);
    this.localEncryption=new Map(baseline.encryption.map(row=>[row.path,{...row}]));this.localPlaintext=new Set();
    this.localSelectionError='';this.localSelectionRevision++;this.setDraftDirty(false);this.scopeDirty=false;
    this.saveReview=null;this.cancelSaveConfirmation();this.encryptionConfirm=null;
  }
  localEncrypted(path) { return this.fileSelected(path) && this.localEncryption.get(path)?.encrypted===true; }
  selectionEncryptionRows() {
    if(!this.localSelectionEnabled())return this.encryptionStatus?.files || [];
    const states=new Map((this.encryptionStatus?.files || []).map(row=>[row.path,row]));
    const paths=new Set([...(this.localSelectionBaseline?.encryption || []).map(row=>row.path),...this.localEncryption.keys(),...this.localPlaintext]);
    return [...paths].sort().map(path=>({...states.get(path),path,encrypted:Boolean(this.localSelectionBaseline?.encryption.some(row=>row.path===path))}));
  }
  localEncryptionLabel(row) {
    const published=this.localSelectionBaseline?.encryption.find(old=>old.path===row.path);
    if(!this.fileSelected(row.path))return published?'Encrypted in Git; Track not selected':this.localEncryption.get(row.path)?.encrypted?'Encrypt selected; Track not selected':'Unencrypted; Track not selected';
    if(this.localEncrypted(row.path))return published && published.key_id===this.localEncryption.get(row.path)?.key_id?'Encrypted':'Encrypt selected';
    return published?'Store unencrypted selected':this.localPlaintext.has(row.path)?'Plaintext warning acknowledged locally':'Unencrypted';
  }
  localSelectionProposal() {
    const baseline=this.localSelectionBaseline;if(!baseline)return null;
    const paths=new Set([...baseline.encryption.map(row=>row.path),...this.localEncryption.keys()]);
    const encryption=[...paths].sort().map(path=>{const row=this.localEncryption.get(path);const encrypted=this.fileSelected(path) && row?.encrypted===true;return {path,encrypted,key_id:encrypted?row.key_id:null};}).filter(row=>this.fileSelected(row.path) || baseline.encryption.some(old=>old.path===row.path));
    return {source:baseline.source,baseline_scope:baseline.selection,selection:this.canonicalSelection(),encryption,plaintext:[...this.localPlaintext].filter(path=>this.fileSelected(path)).sort(),active_key:baseline.active_key,key_generation:baseline.key_generation};
  }
  localSelectionChanged() {
    const baseline=this.localSelectionBaseline;
    this.localEncryption=new Map(this.localEncryption);this.localPlaintext=new Set(this.localPlaintext);this.localSelectionRevision++;
    const proposal=this.localSelectionProposal();
    const changed=Boolean(baseline && (JSON.stringify(this.canonicalSelection())!==JSON.stringify(baseline.selection) || this.localPlaintext.size || proposal.encryption.some(row=>{
      const published=baseline.encryption.find(old=>old.path===row.path);return this.fileSelected(row.path) && (row.encrypted!==Boolean(published) || row.encrypted && row.key_id!==published?.key_id);
    })));
    this.validatePreservedSelection();this.setDraftDirty(changed || Boolean(this.localSelectionError));this.invalidateResult();this.saveReview=null;this.cancelSaveConfirmation();this.encryptionFeedback=null;
  }
  discardUntrackedEncryption(changed,recursive=false) {
    const baseline=this.localSelectionBaseline;
    for(const [path] of this.localEncryption)if((path===changed || recursive && path.startsWith(changed+'/')) && !this.fileSelected(path)){
      const published=baseline?.encryption.find(row=>row.path===path);if(published)this.localEncryption.set(path,{...published});else this.localEncryption.delete(path);
      this.localPlaintext.delete(path);
    }
  }
  setLocalEncryption(path,enabled,confirmed=false) {
    if(this.mode==='structure' && !this.selectionSourceReady())return;
    if(!this.localSelectionBaseline || !this.fileSelected(path))return;
    this.localEncryption.set(path,{path,encrypted:enabled,key_id:enabled?this.localSelectionBaseline.active_key:null});
    if(confirmed)this.localPlaintext.add(path);else this.localPlaintext.delete(path);
    this.localSelectionChanged();
  }
  async reviewLocalSelection(approved=false) {
    if(this.selectionHardBlocked() || !this.dirty || this.localSelectionError || !this.localSelectionBaseline)return;
    const revision=this.localSelectionRevision,source=this.config?.source;
    if(!approved)return this.guardVoluntaryAction({kind:'encryption',action:'publish'},()=>this.reviewLocalSelection(true),()=>revision===this.localSelectionRevision && source===this.config?.source && !this.selectionHardBlocked());
    const proposal=structuredClone(this.localSelectionProposal());this.cancelSaveConfirmation();this.saveReview=null;this.saveMessage='';this.error='';this.parentsAck=false;this.pending=true;this.saveSubject='Apply reviewed selection changes';
    try {
      const value=await this.runCommand('native_review_save',{purpose:'selection',selected:[],subject:this.saveSubject,proposal});
      if(revision===this.localSelectionRevision && source===this.config?.source && value?.native_result?.purpose==='selection')this.saveReview=value.native_result;
    } catch(error){this.encryptionFeedback=error.encryptionFeedback || null;this.error=this.encryptionFeedback?'':error.message;this.applyEncryptionRefusal(this.encryptionFeedback);if(['source_changed','prepared_missing','source_unavailable'].includes(this.encryptionFeedback?.code))this.invalidateSelectionSource('failed',this.encryptionFeedback.message);}
    finally{this.pending=false;if(this.saveReview?.purpose==='selection'){await this.updateComplete;this.openSaveConfirmation();}}
  }
  async revertLocalSelection(approved=false) {
    if(!this.canRevertSelection())return;
    const revision=this.localSelectionRevision;
    if(!approved)return this.guardVoluntaryAction({kind:'selection-reset'},()=>this.revertLocalSelection(true),()=>revision===this.localSelectionRevision && this.canRevertSelection());
    const baseline=this.localObservedBaseline || this.localSelectionBaseline;if(!baseline)return;
    this.invalidateResult();this.adoptLocalSelection(baseline);this.error='';this.encryptionFeedback=null;this.selectionResetState='done';this.selectionResetError='';
  }
  confirmedTrack(path) { if(this.localSelectionEnabled())return Boolean(this.localSelectionBaseline && this.fileSelected(path));return !this.dirty && this.config?.confirmed===true && this.fileSelected(path,this.config.selection || {include:[],exclude:[]}); }
  toggleTrackingFile(path,checked,approved=false) {
    if(this.selectionResetLocked() || this.mode==='structure' && !this.selectionSourceReady())return;
    if(!this.config?.exact_file_selection)return;
    if(!approved){const state=this.discardStateIdentity();return this.guardVoluntaryAction({kind:'tracking',path,checked},()=>this.toggleTrackingFile(path,checked,true),()=>!this.pending && !this.blocked && state===this.discardStateIdentity());}
    this.clearSelectionResetNotice();
    this.localTrackingExpectations.delete(path);
    const draft={...this.draft,file_include:(this.draft.file_include || []).filter(rule=>rule!==path),file_exclude:(this.draft.file_exclude || []).filter(rule=>rule!==path)};
    if(this.folderSelected(path,draft)!==checked)draft[checked?'file_include':'file_exclude'].push(path);
    draft.file_include.sort();draft.file_exclude.sort();this.draft=draft;if(this.localSelectionEnabled()){this.discardUntrackedEncryption(path);this.localSelectionChanged();}else {this.setDraftDirty(true);this.invalidateResult();}
  }
  folderState(path) {
    const checked = this.folderSelected(path);
    const indeterminate = [...this.draft.include, ...this.draft.exclude,...(this.draft.file_include || []),...(this.draft.file_exclude || [])]
      .some(rule => rule.startsWith(path + '/') && this.fileSelected(rule) !== checked);
    return { checked, indeterminate };
  }
  toggleFolder(path, checked, approved=false) {
    if(this.selectionResetLocked() || this.mode==='structure' && !this.selectionSourceReady())return;
    if(!approved){const state=this.discardStateIdentity();return this.guardVoluntaryAction({kind:'tracking',path,checked},()=>this.toggleFolder(path,checked,true),()=>!this.pending && !this.blocked && state===this.discardStateIdentity());}
    this.clearSelectionResetNotice();
    for(const rule of this.localTrackingExpectations.keys())if(rule===path || rule.startsWith(path+'/'))this.localTrackingExpectations.delete(rule);
    const outside = rule => rule !== path && !rule.startsWith(path + '/');
    const draft = {include:this.draft.include.filter(outside), exclude:this.draft.exclude.filter(outside),...(this.config?.exact_file_selection?{file_include:(this.draft.file_include || []).filter(outside),file_exclude:(this.draft.file_exclude || []).filter(outside)}:{})};
    if (this.folderSelected(path, draft) !== checked) draft[checked ? 'include' : 'exclude'].push(path);
    draft.include.sort(); draft.exclude.sort();
    this.draft = draft;if(this.localSelectionEnabled()){this.discardUntrackedEncryption(path,true);this.localSelectionChanged();}else {this.setDraftDirty(true);this.invalidateResult();}
  }
  async act(command, payload = {}, approved=false) {
    if(command==='native_prepare')return this.prepareSelectionSource();
    if(command==='native_confirm_selection' && (this.selectionResetLocked() || !this.selectionSourceReady()))return;
    if (this.pending || this.blocked) return;
    if(!approved && ['native_preview','native_prepare','native_confirm_selection'].includes(command)){const source=this.config?.source,auth=this.encryptionEpoch,state=JSON.stringify([this.draft,this.config?.selection,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion]);const captured=Object.freeze({...payload});return this.guardVoluntaryAction({kind:command,direction:captured.direction},()=>this.act(command,captured,true),()=>!this.pending && !this.blocked && source===this.config?.source && auth===this.encryptionEpoch && state===JSON.stringify([this.draft,this.config?.selection,this.config?.prepared,this.config?.confirmed,this.config?.error,this.backendVersion]));}
    this.pending = true; this.invalidateResult(); this.error = ''; this.confirmOpen = false;
    const displayEpoch = this.displayEpoch;
    try {
      const value = await this.runCommand(command, command === 'native_confirm_selection' ? {include:this.draft.include,exclude:this.draft.exclude,...(this.config?.exact_file_selection?{file_include:this.draft.file_include || [],file_exclude:this.draft.file_exclude || []}:{})} : payload);
      if (value?.native_result && command === 'native_preview' && displayEpoch === this.displayEpoch && ['connected','http'].includes(this.connection)) this.result = value.native_result;
      if (command === 'native_confirm_selection') {this.setDraftDirty(false);this.clearSelectionResetNotice();}
    } catch (error) { this.error = error.message; }
    finally { this.pending = false; }
  }
  cancelSaveConfirmation(context) {
    if (arguments.length && context !== this.saveConfirmation) return;
    this.saveConfirmation = null; this.saveConfirmOpen = false;
  }
  saveSelectionIdentity() { if(this.saveReview?.purpose==='selection')return JSON.stringify([this.localSelectionRevision,this.localSelectionProposal()]);return this.saveReview?.purpose==='encryption'?JSON.stringify(this.encryptionStatus):this.candidateSelectionIdentity(); }
  saveConfigIdentity() { return JSON.stringify([this.config?.selection, this.config?.source, this.config?.prepared, this.config?.confirmed, this.config?.error, this.backendVersion]); }
  saveReady() { if(this.saveReview?.purpose==='selection')return !this.selectionHardBlocked() && !this.localSelectionError && this.saveReview.source===this.config?.source; if(this.mode==='structure' && this.saveReview?.purpose==='encryption')return this.selectionSourceReady() && !this.blocked && !this.pending && !this.encryptionOwner && ['connected','http'].includes(this.connection) && this.encryptionLoad==='loaded' && this.saveReview.source===this.config?.source && this.isConnected!==false;return !this.fileChoiceBlocked() && !this.dirty && !this.scopeDirty && this.config?.confirmed !== false && this.config?.prepared !== false && !this.config?.error && this.result?.intent !== 'apply' && this.isConnected !== false; }
  setSaveSubject(value) {
    if (this.saveSubject === value) return;
    this.saveSubject = value; this.saveReview = null; this.cancelSaveConfirmation();
  }
  setSaveAcknowledgement(kind, checked, checkbox) {
    if (kind !== 'parents') return;
    if (!this.saveReady() || !this.saveReview) {
      if (checkbox) checkbox.checked = this.parentsAck;
      return;
    }
    const management=['encryption','selection'].includes(this.saveReview.purpose);
    this.cancelSaveConfirmation(); this.parentsAck = Boolean(checked);
    if (checkbox) checkbox.checked = this.parentsAck;
    if(management)this.openSaveConfirmation();
  }
  openSaveConfirmation() {
    this.cancelSaveConfirmation();
    const review = this.saveReview;
    if (!this.saveReady() || !review?.review_id || !['encryption','selection'].includes(review.purpose) && review.parent_required && !this.parentsAck) return;
    const rows = values => Object.freeze((values || []).map(row => Object.freeze({path:row.path, patch:row.patch, action:row.action, encryption_source:row.encryption_source, tracking_added:row.tracking_added, key_id:row.key_id, previous_key_id:row.previous_key_id,
      metadata:JSON.stringify(row.metadata || {before:row.before,after:row.after,deleted:row.deleted})})));
    // Patch strings are immutable and shared. Never serialize or duplicate the potentially 64 MiB review.
    const snapshot = Object.freeze({review_id:review.review_id, source:review.source, branch:review.branch, subject:review.subject, purpose:review.purpose, scope_document:review.scope_document, scope_changed:Boolean(review.scope_changed),
      parent_required:Boolean(review.parent_required), ambiguous_preserved:Object.freeze([...(review.ambiguous_preserved || [])]), exclusions:Object.freeze([...(review.exclusions || [])]),
      files:rows(review.files), directories:rows(review.selected_directories), parents:rows(review.parent_changes)});
    this.saveConfirmation = Object.freeze({review:snapshot, original:review, result:this.result,
      epoch:this.displayEpoch, parentsAck:this.parentsAck, subject:this.saveSubject, selection:this.saveSelectionIdentity(), config:this.saveConfigIdentity()});
    this.saveConfirmOpen = true;
  }
  currentSaveConfirmation(context) {
    if (!context || context !== this.saveConfirmation || !this.saveConfirmOpen || !this.saveReady()) return false;
    const review = this.saveReview, captured = context.review;
    const rowsMatch = (rows, snapshots) => (rows || []).length === snapshots.length && snapshots.every((row,index) => {
      const current = rows[index];
      return current.path === row.path && current.patch === row.patch && current.action===row.action && current.encryption_source===row.encryption_source && current.tracking_added===row.tracking_added && current.key_id===row.key_id && current.previous_key_id===row.previous_key_id && JSON.stringify(current.metadata || {before:current.before,after:current.after,deleted:current.deleted}) === row.metadata;
    });
    return Boolean(context.original === review && captured.review_id === review?.review_id && captured.source === review.source && captured.branch === review.branch
      && captured.subject === review.subject && captured.purpose===review.purpose && captured.scope_document===review.scope_document && captured.scope_changed === Boolean(review.scope_changed) && captured.parent_required === Boolean(review.parent_required)
      && captured.ambiguous_preserved.length === (review.ambiguous_preserved || []).length && captured.ambiguous_preserved.every((path,index) => path === review.ambiguous_preserved[index])
      && captured.exclusions.length === (review.exclusions || []).length && captured.exclusions.every((path,index) => path === review.exclusions[index])
      && rowsMatch(review.files,captured.files) && rowsMatch(review.selected_directories,captured.directories) && rowsMatch(review.parent_changes,captured.parents)
      && context.result === this.result && context.epoch === this.displayEpoch && context.parentsAck === this.parentsAck
      && context.subject === this.saveSubject && context.selection === this.saveSelectionIdentity() && context.config === this.saveConfigIdentity()
      && (['encryption','selection'].includes(review.purpose) || !captured.parent_required || context.parentsAck));
  }
  nativeSaveMessage(value) {
    if (value?.native_result?.message) return value.native_result.message;
    const record = value?.command_record;
    const result = record?.result;
    if (record?.status === 'terminal') return `${result?.message || 'Recorded Save command completed.'}${result?.commit ? ` Commit ${result.commit}` : ''} No publication was repeated.`;
    return 'Save command is already accepted or its outcome is uncertain. Inspect publication status; no publication was repeated.';
  }
  async reviewEncryption(approved=false) {
    if(this.selectionHardBlocked() || this.encryptionIntentUncertain || this.encryptionLoad!=='loaded')return;
    const selected=(this.encryptionStatus?.files || []).filter(row=>row.encryption_pending).map(row=>row.path);
    if(!selected.length)return;
    const source=this.config?.source,auth=this.encryptionEpoch,status=JSON.stringify(this.encryptionStatus);
    if(!approved)return this.guardVoluntaryAction({kind:'encryption',action:'publish'},()=>this.reviewEncryption(true),()=>!this.pending && !this.blocked && source===this.config?.source && auth===this.encryptionEpoch && status===JSON.stringify(this.encryptionStatus));
    const attempt={};this.encryptionFeedbackAttempt=attempt;this.encryptionFeedback=null;
    this.cancelSaveConfirmation();this.saveReview=null;this.saveMessage='';this.parentsAck=false;this.pending=true;
    this.saveSubject='Apply reviewed encryption';
    try {
      const value=await this.runCommand('native_review_save',{purpose:'encryption',selected,subject:this.saveSubject});
      if(this.encryptionFeedbackAttempt===attempt && auth===this.encryptionEpoch && source===this.config?.source && status===JSON.stringify(this.encryptionStatus) && ['connected','http'].includes(this.connection))this.saveReview=value?.native_result?.purpose==='encryption'?value.native_result:null;
    } catch(error){if(this.encryptionFeedbackAttempt===attempt && auth===this.encryptionEpoch && source===this.config?.source){this.encryptionFeedback=error.encryptionFeedback || {phase:'pre_effect',message:'Encryption review was unavailable. No changes were published.'};this.applyEncryptionRefusal(this.encryptionFeedback);this.saveMessage='';}}
    finally {this.pending=false;if(this.saveReview?.purpose==='encryption'){await this.updateComplete;this.openSaveConfirmation();}}
  }
  applyEncryptionRefusal(feedback) {
    if(feedback?.eligibility===false || feedback?.phase!=='pre_effect' || !['ignored','policy_changed','policy_missing','unsafe','kind','unavailable','source_changed','budget','malformed','policy_race','policy_unreadable','git_failed'].includes(feedback.code)
      || typeof feedback.path!=='string' || typeof feedback.reason!=='string')return;
    const origins=new Map([['Ignored by .gitignore','gitignore'],['Ignored by Git info/exclude','info_exclude'],['Ignored by Git exclude policy','other']]);
    const origin=feedback.code==='ignored'?origins.get(feedback.reason):undefined;
    const fields={encryption_eligible:false,encryption_reason:feedback.reason,encryption_code:feedback.code,ignored:origin!==undefined,ignore_source:origin ?? null,ignore_code:null,ignore_reason:null};
    const retained=[...this.treeBranches.values()].flatMap(branch=>branch.items.filter(row=>row.path===feedback.path).map(row=>({...row,...fields})));
    this.syncEncryptionRows(retained,this.config?.source);
    if(this.encryptionStatus)this.encryptionStatus={...this.encryptionStatus,files:(this.encryptionStatus.files || []).map(row=>row.path===feedback.path?{...row,...fields}:row)};
  }
  publishEncryptionStatus(value) {
    if(value?.policy_complete!==true || !Array.isArray(value?.files) || value.source!==this.config?.source)return;
    this.observeLocalSelection(value);this.syncEncryptionRows(value.files,value.source,true);
    if(this.encryptionFeedback?.eligibility!==false && this.encryptionFeedback?.phase==='pre_effect' && this.encryptionFeedback.path && value.files.some(row=>row.path===this.encryptionFeedback.path && row.encryption_eligible===true))this.encryptionFeedback=null;
    globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-state',{detail:{source:value.source,rows:value.files,complete:true}}));
  }
  async reviewSave() {
    if (!this.saveReady()) return;
    this.cancelSaveConfirmation();
    const epoch = this.displayEpoch, result = this.result, selection=this.candidateSelectionIdentity();
    this.pending = true; this.saveReview = null; this.saveMessage = ''; this.error = '';
    this.parentsAck = false;
    try {
      const value = await this.runCommand('native_review_save', {selected:[...this.selectedFiles].filter(path => this.result.patches.some(row => row.path === path && row.eligible !== false && row.entry_kind !== 'directory')),selected_directories:[...this.selectedFiles].filter(path => this.result.patches.some(row => row.path === path && row.eligible !== false && row.entry_kind === 'directory')),subject:this.saveSubject,candidates:this.captureCandidates(),
        ...(this.result?.ticket ? {preview_ticket:this.result.ticket} : {})});
      if (selection && selection===this.candidateSelectionIdentity() && epoch === this.displayEpoch && result === this.result && ['connected','http'].includes(this.connection)) {
        this.saveReview = value?.native_result?.review_id ? value.native_result : null;
        if (!this.saveReview) this.saveMessage = 'Review is diagnostic only; request a fresh Review Save.';
      }
    } catch (error) { this.error = error.message; }
    finally { this.pending = false; }
  }
  async confirmSave(context, event) {
    if (event?.type !== 'confirm' || !this.currentSaveConfirmation(context) || ['encryption','selection'].includes(context.original?.purpose) && context.review.parent_required && !context.parentsAck) { this.cancelSaveConfirmation(context); return; }
    const management=['encryption','selection'].includes(context.original?.purpose),auth=this.encryptionEpoch,source=this.config?.source,attempt={};
    if(management){this.encryptionFeedbackAttempt=attempt;this.encryptionFeedback=null;}
    const processed=management?[]:[...this.selectedFiles].map(path=>this.nativeDraftKey(path));
    let selectionAccepted=false;const selectionRevision=this.localSelectionRevision;
    const issue=this.captureSelectionIssue(context);
    if(context.original?.purpose==='selection' && !issue){this.error='Reviewed selection metadata is invalid or exceeds its supported budget. Review the selection again.';return;}
    if(issue)this.localSelectionIssue=issue;
    const payload = {review_id:context.review.review_id, parents_ack:context.parentsAck, scope_ack:Boolean(context.review.scope_changed)};
    this.cancelSaveConfirmation(); this.pending = true; this.invalidateResult(); this.error = '';
    try {
      const value = await this.runCommand('native_save', payload,issue);
      if(!management || this.encryptionFeedbackAttempt===attempt)this.saveMessage = this.nativeSaveMessage(value);
      if(management && this.encryptionFeedbackAttempt===attempt)this.encryptionFeedback=value.encryption_feedback || {phase:value?.native_result?.published===true || value?.native_result?.selection_applied===true?'published':'unknown',message:value?.native_result?.published===true || value?.native_result?.selection_applied===true?value.native_result.message || 'Selection changes applied to Git.':'Publication outcome is unknown. Use [Inspect Save publication]; do not retry publication.'};
      if(context.original?.purpose==='selection' && (value?.native_result?.published===true || value?.native_result?.selection_applied===true)){selectionAccepted=true;this.consumeSelectionIssue(issue,value.native_result);}
      if(value?.native_result?.published===true)for(const path of processed)this.nativeDrafts.delete(path);
    } catch (error) { if(management){if(this.encryptionFeedbackAttempt===attempt && auth===this.encryptionEpoch && source===this.config?.source){this.encryptionFeedback=error.encryptionFeedback || {phase:'unknown',message:'Publication outcome is unknown. Use [Inspect Save publication]; do not retry publication.'};this.saveMessage='';}}else this.error = error.message; }
    finally { this.pending = false;if(management && ['connected','http'].includes(this.connection)){await this.updateComplete;if(selectionAccepted){this.invalidateSelectionSource('idle');this.requestUpdate?.();}else await this.encryptionAction('status');} }
  }
  async inspectSave() {
    const operation = this.config?.save_operation;
    if (this.pending || !operation || !operation.inspect_available || !['connected','http'].includes(this.connection)) return;
    const revision=this.localSelectionRevision,source=this.config?.source;
    let accepted=null;const issue=this.localSelectionIssue;
    this.pending = true; this.invalidateResult(); this.error = '';
    try {
      const value = await this.runCommand('native_inspect_save', {operation_id:operation.operation_id});
      this.saveMessage = this.nativeSaveMessage(value);
      if(this.localSelectionEnabled() && value?.ok!==false && (value?.native_result?.published===true || value?.native_result?.selection_applied===true) && typeof value.native_result.commit==='string'){accepted=value.native_result.commit;if(issue?.operationId===operation.operation_id)this.consumeSelectionIssue(issue,value.native_result);}
    } catch (error) { this.error = error.message; }
    finally { this.pending = false; }
    // Status has its own pending/operation guard. Release the completed
    // inspection before starting that separately owned authoritative read.
    if(!accepted)return;
    await this.updateComplete;
    const current=()=>this.isConnected!==false && ['connected','http'].includes(this.connection) && !this.pending
      && (!this.config?.save_operation || this.config.save_operation.operation_id===operation.operation_id)
      && [source,accepted].includes(this.config?.source);
    if(!current())return;
    this.localAcceptedCommit=accepted;this.localAcceptedRevision=revision;
    this.invalidateSelectionSource('idle');this.requestUpdate?.();
  }
  async loadHistory(offset=0) {
    if (this.blocked || this.pending || this.dirty || !this.config?.prepared || !['connected','http'].includes(this.connection)) return;
    const previous=this.history;
    this.invalidateResult(); const epoch=this.displayEpoch; this.pending=true; this.error='';
    try {
      const value=await this.runCommand('native_history',offset ? {offset,source:previous?.source,scope:previous?.scope} : {});
      if (epoch===this.displayEpoch && ['connected','http'].includes(this.connection)) this.history=value?.native_result || null;
    } catch(error) {this.error=error.message;} finally {this.pending=false;}
  }
  async chooseHistory(commit) {
    if (this.blocked || this.pending || !['connected','http'].includes(this.connection) || !this.history?.commits.some(row=>row.commit===commit)) return;
    this.applyReview=null;this.applyConfirmOpen=false;this.historyDiff=null;this.historySelected=new Set();
    const epoch=++this.displayEpoch;this.pending=true;this.error='';
    try {
      const value=await this.runCommand('native_history_diff',{commit});
      if (epoch===this.displayEpoch && ['connected','http'].includes(this.connection)) this.historyDiff=value?.native_result || null;
    } catch(error) {this.error=error.message;} finally {this.pending=false;}
  }
  toggleHistory(path,checked,checkbox) {
    if (this.blocked || this.pending || !['connected','http'].includes(this.connection) || !this.historyDiff?.paths.includes(path)) {if(checkbox)checkbox.checked=this.historySelected.has(path);return;}
    const selected=new Set(this.historySelected);if(checked)selected.add(path);else selected.delete(path);
    this.historySelected=selected;this.applyReview=null;this.applyConfirmOpen=false;
  }
  async reviewRestore() {
    if (this.blocked || this.pending || this.dirty || !this.historyDiff || !this.historySelected.size || !['connected','http'].includes(this.connection)) return;
    const epoch=this.displayEpoch,diff=this.historyDiff;this.applyReview=null;this.applyConfirmOpen=false;this.applyAck=false;this.applyParentsAck=false;this.applyBackupAck=false;this.pending=true;this.error='';
    try {
      const value=await this.runCommand('native_review_restore',{commit:diff.commit,selected:[...this.historySelected]});
      if(epoch===this.displayEpoch && diff===this.historyDiff && ['connected','http'].includes(this.connection))this.applyReview=value?.native_result?.review_id ? value.native_result : null;
    }catch(error){this.error=error.message;}finally{this.pending=false;}
  }
  historyTemplate(blocked) {
    return html`<vaadin-button theme="secondary" data-testid="native-history" ?disabled=${blocked || this.dirty || !this.config?.prepared} @click=${()=>this.loadHistory()}>Git History</vaadin-button>
      ${this.history ? html`<h3>Reachable Git history</h3><p>Prepared source: <code>${this.history.source}</code></p>
        ${this.history.commits.map(row=>html`<p><vaadin-button theme="secondary" ?disabled=${blocked} @click=${()=>this.chooseHistory(row.commit)}>${row.subject} — ${row.date}</vaadin-button> <code>${row.commit}</code></p>`)}
        ${this.history.next_offset!==null ? html`<vaadin-button theme="secondary" ?disabled=${blocked} @click=${()=>this.loadHistory(this.history.next_offset)}>Next history page</vaadin-button>`:html`<p>End of reachable history.</p>`}`:nothing}
      ${this.historyDiff ? html`<h3>Historical raw Git diff</h3><p>${this.historyDiff.semantics}: <code>${this.historyDiff.commit}</code></p><pre>${this.historyDiff.patch || 'No selected-scope content changes in this commit.'}</pre>
        <h4>Choose exact Restore files</h4><p>Restore replaces newer selected edits with this historical state. Files absent in the selected commit are deleted. Other files remain unchanged.</p>
        ${this.historyDiff.paths.map(path=>html`<p><vaadin-checkbox .label=${`Restore file: ${path}`} .checked=${this.historySelected.has(path)} ?disabled=${blocked} @change=${e=>this.toggleHistory(path,e.target.checked,e.target)}></vaadin-checkbox></p>`)}
        <vaadin-button theme="secondary" data-testid="native-review-restore" ?disabled=${blocked || !this.historySelected.size} @click=${()=>this.reviewRestore()}>Restore Preview</vaadin-button>`:nothing}`;
  }
  applyAttributesText(rows) {
    const mode = value => typeof value === 'number' ? value.toString(8).padStart(4,'0') : value;
    return JSON.stringify((rows || []).map(row => ({...row,current:row.current ? {...row.current,mode:mode(row.current.mode)} : null,
      changes:Object.fromEntries(Object.entries(row.changes || {}).map(([key,value]) => [key,key === 'mode' ? {before:mode(value.before),after:mode(value.after)} : value]))})),null,2);
  }
  setApplyAcknowledgement(property, checked, checkbox) {
    if (!['applyAck','applyParentsAck','applyBackupAck'].includes(property)) return;
    if (this.blocked || this.pending || this.scopeDirty || this.dirty || this.applyReview?.candidate_paths && this.applyCandidateIdentity!==this.candidateSelectionIdentity() || !this.applyReview || !['connected','http'].includes(this.connection) || (property === 'applyBackupAck' && !this.applyReview.backup_warning)) {
      if (checkbox) checkbox.checked = this[property];
      return;
    }
    this[property] = Boolean(checked);
    if (checkbox) checkbox.checked = this[property];
  }
  async reviewApply() {
    if (this.fileChoiceBlocked() || this.dirty || !this.selectedFiles.size) return;
    const epoch = this.displayEpoch, result = this.result, selection=this.candidateSelectionIdentity();
    this.pending = true; this.applyReview = null; this.applyAck = false; this.applyParentsAck = false; this.applyBackupAck = false; this.error = '';
    try {
      const value = await this.runCommand('native_review_apply', {selected:[...this.selectedFiles].filter(path => this.result.patches.some(row => row.path === path && row.eligible !== false && row.entry_kind !== 'directory')),selected_directories:[...this.selectedFiles].filter(path => this.result.patches.some(row => row.path === path && row.eligible !== false && row.entry_kind === 'directory')),candidates:this.captureCandidates(),
        ...(this.result?.ticket ? {preview_ticket:this.result.ticket} : {})});
      if (selection && selection===this.candidateSelectionIdentity() && epoch === this.displayEpoch && result === this.result && ['connected','http'].includes(this.connection)) {this.applyReview = value?.native_result?.review_id ? value.native_result : null;this.applyCandidateIdentity=selection;}
    } catch (error) { this.error = error.message; } finally { this.pending = false; }
  }
  async confirmApply() {
    if (this.blocked || this.pending || !this.applyReview || (this.applyReview.file_metadata_required && !this.applyAck) || (this.applyReview.parent_required && !this.applyParentsAck) || this.applyReview.backup_unavailable || (this.applyReview.backup_warning && !this.applyBackupAck) || !['connected','http'].includes(this.connection)) return;
    const processed=[...this.selectedFiles].map(path=>this.nativeDraftKey(path));
    const payload = {review_id:this.applyReview.review_id,metadata_ack:this.applyAck,backup_ack:this.applyBackupAck,parents_ack:this.applyParentsAck};
    this.pending = true; this.invalidateResult(); this.error = '';
    try { const value = await this.runCommand('native_apply',payload); if(value?.ok&&value.native_result)for(const path of processed)this.nativeDrafts.delete(path); this.applyMessage = value?.native_result?.message || value?.message || 'Apply command recorded; inspect recovery.'; }
    catch (error) { this.error = error.message; } finally { this.pending = false; }
  }
  recoveryActionCurrent(action) {
    const owner=this.config?.apply_operation?.operation_id || this.config?.apply_status?.command_id;
    return this.recoveryAction===action && this.isConnected!==false && (!owner || owner===action.ownerId);
  }
  rollbackUnconfirmed(operation) {
    return Boolean(this.rollbackReceipt && this.rollbackReceipt.ownerId===operation?.operation_id && !this.rollbackReceipt.settled);
  }
  showRollbackReceipt() {
    const receipt=this.rollbackReceipt, action=this.recoveryAction;
    if (!receipt || this.config?.apply_operation?.operation_id && this.config.apply_operation.operation_id!==receipt.ownerId) return;
    if (receipt.settled && action?.command==='native_rollback_apply' && action.ownerId===receipt.ownerId) {
      this.pending=false;
      if (this.recoveryError?.action===action && this.error===this.recoveryError.message) { this.error='';this.recoveryError=null; }
    }
  }
  storageConfirmationCurrent() {
    const context=this.storageConfirmation, operation=this.config?.apply_operation;
    return Boolean(context && operation?.storage && operation?.write_phase==='storage_awaiting_confirmation'
      && operation?.recovery_status?.confirmation_available && context.operationId===operation.operation_id
      && context.confirmationId===operation.storage_user_check?.confirmation_id && context.generation===operation.generation);
  }
  openStorageConfirmation() {
    const operation=this.config?.apply_operation;
    if(this.pending || !operation?.recovery_status?.confirmation_available || !operation.storage_user_check?.confirmation_id)return;
    this.storageConfirmation=Object.freeze({operationId:operation.operation_id,confirmationId:operation.storage_user_check.confirmation_id,generation:operation.generation});
    this.recoveryConfirm='native_leave_apply';
  }
  storageLifecycleConfirmationCurrent(command=this.recoveryConfirm) {
    const context=this.storageLifecycleConfirmation, operation=this.config?.apply_operation;
    const action=command==='native_stop_storage_core'?'stop':command==='native_start_storage_core'?'start':null;
    return Boolean(action && context && context.command===command && operation?.storage && operation.available
      && operation.recovery_status?.[action+'_available'] && context.operationId===operation.operation_id
      && context.generation===operation.generation && context.identity===operation.recovery_status?.[action+'_identity']);
  }
  openStorageLifecycleConfirmation(command) {
    const operation=this.config?.apply_operation, action=command==='native_stop_storage_core'?'stop':command==='native_start_storage_core'?'start':null;
    if(this.pending || !action || !operation?.available || !operation.recovery_status?.[action+'_available'] || !operation.recovery_status?.[action+'_identity'])return;
    this.storageLifecycleConfirmation=Object.freeze({command,operationId:operation.operation_id,generation:operation.generation,identity:operation.recovery_status[action+'_identity']});
    this.recoveryConfirm=command;
  }
  async resolveApply(command,confirmed=false) {
    if(!['native_inspect_apply','native_rollback_apply','native_leave_apply','native_verify_apply','native_reboot_host','native_stop_storage_core','native_start_storage_core'].includes(command))return;
    const operation = this.config?.apply_operation;
    if (this.pending || !operation?.available || !['connected','http'].includes(this.connection)) return;
    if(operation.storage && ['native_verify_apply','native_reboot_host'].includes(command))return;
    if(operation.storage && command==='native_leave_apply' && (!confirmed || !this.storageConfirmationCurrent()))return;
    if(['native_stop_storage_core','native_start_storage_core'].includes(command) && (!confirmed || !this.storageLifecycleConfirmationCurrent(command)))return;
    if(command==='native_reboot_host' && (this.rebootAttempted===operation.operation_id || !confirmed || !operation.recovery_status?.reboot_available || this.recoveryRemaining(operation)>0))return;
    if(command==='native_verify_apply' && (!confirmed || !operation.recovery_status?.verify_available))return;
    if(command==='native_rollback_apply' && (operation.recovery_status?.rollback_blocked || this.rollbackUnconfirmed(operation)))return;
    if(command==='native_reboot_host')this.rebootAttempted=operation.operation_id;
    const storageConfirmation=this.storageConfirmation,lifecycleConfirmation=this.storageLifecycleConfirmation;this.storageConfirmation=null;this.storageLifecycleConfirmation=null;
    const action={command,ownerId:operation.operation_id};this.recoveryAction=action;
    if(command==='native_rollback_apply')this.applyMessage='';
    this.recoveryConfirm=null;this.pending = true; this.invalidateResult(); this.error = '';
    try {
      const value = await this.runCommand(command,{operation_id:operation.operation_id,...(['native_stop_storage_core','native_start_storage_core'].includes(command)?{lifecycle_identity:lifecycleConfirmation.identity}:{}),...(operation.storage && command==='native_leave_apply'?{confirmation_id:storageConfirmation.confirmationId}:{}),...((['native_reboot_host','native_stop_storage_core','native_start_storage_core'].includes(command) || operation.storage && command==='native_leave_apply')?{confirmed:true}:{})});
      if (!this.recoveryActionCurrent(action) || value?.observerDetached) return;
      if (command!=='native_rollback_apply')
        this.applyMessage = [value?.native_result?.message || value?.message || 'Recovery command recorded',value?.native_result?.reason].filter(Boolean).join(' ');
      this.showRollbackReceipt();
    } catch (error) {
      if (!this.recoveryActionCurrent(action)) return;
      if (!(command==='native_rollback_apply' && this.rollbackReceipt?.settled && this.rollbackReceipt.ownerId===action.ownerId)) {
        this.error=error.message;this.recoveryError={action,message:error.message};
      }
    } finally { if(this.recoveryActionCurrent(action))this.pending = false; }
  }
  storageAttemptText(attempt) {
    return ({never_sent:'not sent',unknown:'unconfirmed',returned_success:'request completed',returned_error:'request returned an error'})[attempt?.outcome] || 'no recorded request';
  }
  storageRecoveryMessage(operation) {
    if(operation?.write_phase==='storage_rolled_back' && operation?.storage_rollback_receipt)
      return 'Storage Roll Back completed. Awaiting separate Start Core confirmation.';
    if(operation?.write_phase==='storage_awaiting_confirmation' && operation?.storage_user_check && operation?.recovery_status?.confirmation_available)
      return 'Core is ready. Check your changes, then Confirm Changes to discard the Snapshot.';
    if(Object.values(operation?.storage_lifecycle || {}).some(value=>value?.outcome==='unknown'))
      return 'A Core lifecycle request has an unconfirmed outcome. Recovery requests remain fenced until it is safely resolved.';
    if(operation?.write_phase==='storage_awaiting_confirmation' && operation?.storage_user_check)
      return 'Changes are waiting for confirmation. Technical readiness must be restored before confirming.';
    if(operation?.recovery_status?.stop_available)return 'Core did not reach verified readiness. Confirm Stop Core before Roll Back.';
    if(operation?.recovery_status?.start_available)return 'Storage is restored. Confirm Start Core separately.';
    return 'Inspect storage recovery status before continuing. Nothing repeats automatically.';
  }
  applyTemplate(blocked, showRecovery = true) {
    const review = this.applyReview, operation = showRecovery ? this.config?.apply_operation : null; const restore=review?.write_policy==='restore';
    return html`${showRecovery && this.rollbackReceipt ? html`<p role="status" aria-live="polite" data-testid="native-rollback-status" data-status=${this.rollbackReceipt.kind}>${this.rollbackReceipt.message}</p>` : nothing}${this.result && this.result.intent !== 'save' ? html`<div class="review-actions">${!review ? this.selectedCountTemplate() : nothing}<vaadin-button theme="secondary" data-testid="native-review-apply" ?disabled=${blocked || this.dirty || !this.selectedFiles.size} @click=${() => this.reviewApply()}>Apply</vaadin-button></div>` : nothing}
      ${review ? html`<h3>${restore ? 'Review exact historical Restore' : 'Review Apply to Home Assistant'}</h3>${restore ? html`<p>Historical target <code>${review.target_commit}</code></p>` : nothing}<p>${review.message}</p>${review.candidate_paths?.length?html`<p>Result syntax checked. Configuration and Core readiness are checked during Apply. Afterward, check your changes and confirm they work.</p>`:nothing}${(review.candidate_noops||[]).map(path=>html`<p>No content changes: ${path}</p>`)}${review.service_policy ? html`<p data-testid="native-apply-lifecycle">${review.storage ? (restore ? 'Stop Core, restore exact historical bytes and attributes, check configuration, then Start Core and verify readiness' : 'Stop Core, apply the exact reviewed .storage patch, check configuration, then start Core and verify readiness') : 'After validation: '+(review.service_policy.restart ? 'restart Core once and verify readiness' : 'use the reviewed reload policy')}. Recovery remains available if the outcome is uncertain.</p>` : nothing}<p>Source <code>${review.source}</code></p>${review.candidate_paths?.length ? nothing : html`<pre>${review.patch || 'Metadata only'}</pre>`}
        <pre>${this.applyAttributesText(review.attributes)}</pre><h4>Selected directory and required creation attributes</h4><pre>${this.applyAttributesText(restore ? review.parent_changes : review.parent_changes.filter(row => row.creation || row.selected_metadata))}</pre>
        ${review.parent_required || restore ? html`<vaadin-checkbox .label=${restore ? "Approve required historical parent attributes" : "Approve required new parent attributes"} .checked=${this.applyParentsAck} ?disabled=${blocked} @change=${event => this.setApplyAcknowledgement('applyParentsAck',event.target.checked,event.target)}></vaadin-checkbox>` : nothing}
        ${review.attributes.length || restore ? html`<vaadin-checkbox .label=${restore ? 'Approve all exact historical file UID, GID and full modes' : 'Approve displayed file attribute deltas and required creation attributes'} .checked=${this.applyAck} ?disabled=${blocked} @change=${event => this.setApplyAcknowledgement('applyAck',event.target.checked,event.target)}></vaadin-checkbox>` : nothing}
        <p>Backup admission: ${review.backup_status}</p>
        ${review.backup_warning ? html`<vaadin-button theme="secondary" ?disabled=${blocked||review.backup_unavailable||this.applyBackupAck} @click=${()=>this.setApplyAcknowledgement('applyBackupAck',true)}>Acknowledge</vaadin-button><span>${this.applyBackupAck?'Acknowledged for this Apply.':'A fresh backup is missing or stale for this Apply.'}</span>` : nothing}
        <div class="review-actions">${this.result && !restore ? this.selectedCountTemplate() : nothing}<vaadin-button theme="secondary" data-testid="native-confirm-apply" ?disabled=${blocked || (review.file_metadata_required && !this.applyAck) || (review.parent_required && !this.applyParentsAck) || review.backup_unavailable || (review.backup_warning && !this.applyBackupAck)} @click=${() => { if (!blocked && this.applyReview) this.applyConfirmOpen = true; }}>${restore ? 'Confirm exact Restore' : 'Confirm Apply'}</vaadin-button></div>
        <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${this.applyConfirmOpen} .header=${restore ? 'Replace selected files exactly?' : 'Apply reviewed patch?'} .confirmText=${restore ? 'Restore exact historical state' : 'Apply to Home Assistant'} cancel-button-visible @cancel=${() => { this.applyConfirmOpen = false; if(restore)this.chooseHistory(this.historyDiff?.commit); }} @confirm=${() => this.confirmApply()}><p>${restore ? 'Replace selected bytes, existence and required historical attributes. Newer selected edits are overwritten.' : 'Apply only this immutable patch and explicitly approved attributes.'} ${review.storage ? 'Core is stopped before the Snapshot is captured. Any selected change while stopping requires a new Review.' : 'A recovery point is captured first.'} ${!review.storage && review.service_policy?.restart ? 'Successful validation is followed by one Core restart; this replaces YAML and theme reloads.' : ''}</p></vaadin-confirm-dialog>` : nothing}
      ${operation ? html`<p role="status" data-testid="native-recovery-summary">${operation.storage ? this.storageRecoveryMessage(operation) : `Native ${operation.write_policy==='restore' ? 'exact Restore' : 'Apply'} ${operation.phase}. Recovery is explicit; nothing repeats on reload.`}</p>
        ${operation.storage ? html`<p>Whole .storage recovery. Roll Back rewinds ALL storage changes since the stopped Snapshot, including credentials and integration settings. Roll Back leaves Core stopped. Private copies can enter whole-config backups. Lifecycle requests never repeat automatically. Roll Back requires positively stopped Core and no pending Start; no automatic compensation. Stop: ${this.storageAttemptText(operation.storage_lifecycle?.stop)}. Start: ${this.storageAttemptText(operation.storage_lifecycle?.start)}. ${operation.recovery_status?.reason || ''}</p>`:nothing}
        ${operation.storage && operation.write_phase==='storage_awaiting_confirmation' && operation.storage_user_check ? html`<section class="storage-user-check" role="status" data-testid="storage-user-check"><h3>Check changes</h3><p>Check that your Home Assistant configuration and components work as intended. The private whole-storage Snapshot is retained until you confirm.</p><vaadin-button theme="warning" class="storage-confirm" data-testid="native-confirm-storage-changes" ?disabled=${this.pending || !operation.available || !operation.recovery_status?.confirmation_available || !['connected','http'].includes(this.connection)} @click=${()=>this.openStorageConfirmation()}>Confirm Changes</vaadin-button></section>`:nothing}
        ${operation.storage ? html`<p>Recovery attempts: ${Object.entries(operation.storage_lifecycle || {}).filter(([key,value])=>key.startsWith('recovery_') && value?.outcome).map(([key,value])=>`${key.replaceAll('_',' ')}: ${this.storageAttemptText(value)}`).join('; ') || 'no recorded request'}.</p>
          <vaadin-button theme="secondary" data-testid="native-stop-storage-core" ?disabled=${this.pending || !operation.available || !operation.recovery_status?.stop_available || !['connected','http'].includes(this.connection)} @click=${()=>this.openStorageLifecycleConfirmation('native_stop_storage_core')}>Stop Core</vaadin-button>
          <vaadin-button theme="secondary" data-testid="native-start-storage-core" ?disabled=${this.pending || !operation.available || !operation.recovery_status?.start_available || !['connected','http'].includes(this.connection)} @click=${()=>this.openStorageLifecycleConfirmation('native_start_storage_core')}>Start Core</vaadin-button>
          <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${['native_stop_storage_core','native_start_storage_core','native_storage_rollback','native_leave_apply'].includes(this.recoveryConfirm)} .header=${this.recoveryConfirm==='native_leave_apply'?'Confirm checked changes and discard Snapshot?':this.recoveryConfirm==='native_stop_storage_core'?'Stop Core for storage recovery?':this.recoveryConfirm==='native_start_storage_core'?'Start Core after Roll Back?':'Roll Back all Home Assistant storage?'} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null;this.storageConfirmation=null;this.storageLifecycleConfirmation=null;}} @confirm=${()=>this.resolveApply(this.recoveryConfirm==='native_storage_rollback'?'native_rollback_apply':this.recoveryConfirm,true)}><p>Operation ${operation.operation_id}. ${this.recoveryConfirm==='native_leave_apply'?'I checked that the Home Assistant configuration and components work as intended. Finish this operation and discard its private whole-storage Snapshot.':this.recoveryConfirm==='native_stop_storage_core'?'Send one non-forced Stop Core request. Roll Back remains a separate action.':this.recoveryConfirm==='native_start_storage_core'?'Check the exact restored receipt and configuration, then send one Start Core request. Core may migrate storage. Readiness is checked afterward.':'Rewind the entire .storage tree to the private stopped Snapshot, including credentials, settings and unselected changes. Core remains stopped. Private copies can enter whole-config backups.'} An unknown response never enables an automatic retry.</p></vaadin-confirm-dialog>`:nothing}
        <vaadin-button theme="secondary" data-testid="native-inspect-apply" ?disabled=${this.pending || !operation.available || !['connected','http'].includes(this.connection)} @click=${() => this.resolveApply('native_inspect_apply')}>${operation.write_policy==='restore' ? 'Inspect Restore' : 'Inspect Apply'}</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-rollback-apply" ?disabled=${this.pending || this.rollbackUnconfirmed(operation) || !operation.available || operation.recovery_status?.rollback_blocked || !['connected','http'].includes(this.connection)} @click=${() => {if(operation.storage)this.recoveryConfirm='native_storage_rollback';else this.resolveApply('native_rollback_apply');}}>Roll Back</vaadin-button>
        ${!operation.storage && operation.lifecycle && !['returned_success','returned_error','never_sent'].includes(operation.lifecycle.outcome) ? html`<p data-testid="native-calm-wait">Please allow Home Assistant time to recover. Last observed Core readiness: ${operation.recovery_status?.core || 'unknown'}. Elapsed: ${Math.max(0,300-this.recoveryRemaining(operation))} seconds of the original 300-second wait. Original deadline: ${this.recoveryDeadline(operation)}. No restart or reboot repeats automatically.</p><p>Restart response: ${operation.lifecycle.outcome}. The original request is never repeated. ${operation.recovery_status?.rollback_blocked ? 'Roll Back is blocked until a verified new host boot because the old restart could still execute.' : ''}</p>
          ${operation.recovery_status?.reboot ? html`<p>Host reboot attempt: ${operation.recovery_status.reboot.outcome}. This attempt is consumed and will not repeat. ${!operation.recovery_status.new_boot && !['returned_error','never_sent'].includes(operation.recovery_status.reboot.outcome) ? 'Core readiness cannot settle a possible host reboot; Verify waits for a positively new host boot.' : ''}</p>`:nothing}
          <vaadin-button theme="secondary" data-testid="native-verify-apply" ?disabled=${this.pending || !operation.available || !operation.recovery_status?.verify_available || !['connected','http'].includes(this.connection)} @click=${()=>{if(!this.pending && operation.available && operation.recovery_status?.verify_available)this.recoveryConfirm='native_verify_apply';}}>Verify Apply</vaadin-button>
          <vaadin-button theme="secondary" data-testid="native-reboot-host" ?disabled=${this.pending || this.rebootAttempted===operation.operation_id || !operation.available || !operation.recovery_status?.reboot_available || this.recoveryRemaining(operation)>0 || !['connected','http'].includes(this.connection)} @click=${()=>{if(!this.pending && operation.available && operation.recovery_status?.reboot_available && !this.recoveryRemaining(operation))this.recoveryConfirm='native_reboot_host';}}>${this.recoveryRemaining(operation)>0 ? `Reboot HA (${this.recoveryRemaining(operation)})` : 'Reboot HA'}</vaadin-button>
          <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${Boolean(this.recoveryConfirm)} .header=${this.recoveryConfirm==='native_reboot_host'?'Reboot Home Assistant host?':'Verify current Apply configuration?'} confirm-text="Confirm" cancel-button-visible @cancel=${()=>{this.recoveryConfirm=null;this.storageConfirmation=null;this.storageLifecycleConfirmation=null;}} @confirm=${()=>this.resolveApply(this.recoveryConfirm,true)}><p>${this.recoveryConfirm==='native_reboot_host'?'Send one non-forced host reboot request. This interrupts Home Assistant and the other Apps on this host. The original recovery point remains. A lost response never enables a retry.':'Verify current selected files, attributes, Home Assistant configuration and readiness. This does not prove the original restart outcome or count. A late same-boot restart cannot be ruled out.'}</p></vaadin-confirm-dialog>`:nothing}
        ${!operation.storage && !operation.app_service && (!operation.lifecycle || ['returned_success','returned_error','never_sent'].includes(operation.lifecycle.outcome)) ? html`<vaadin-button theme="secondary" data-testid="native-leave-apply" ?disabled=${this.pending || !operation.available || !['connected','http'].includes(this.connection)} @click=${() => this.resolveApply('native_leave_apply')}>Leave as Is</vaadin-button>` : nothing}` : nothing}
      ${this.applyMessage && this.applyMessage!==this.rollbackReceipt?.message ? html`<p role="status">${this.applyMessage}</p>` : nothing}`;
  }
  selectedCountTemplate() {
    const files = this.result?.patches || [];
    return html`<span role="status" data-testid="native-selected-count">Selected entries: ${[...this.selectedFiles].filter(path => files.some(row => row.path === path && row.eligible !== false)).length} / ${files.filter(row => row.eligible !== false).length}</span>`;
  }
  shortSource(source) { return String(source || '').slice(0, 12); }
  saveScopeTemplate(review, final = false) {
    if (!review?.scope_changed) return nothing;
    if(['encryption','selection'].includes(review.purpose))return html`<p>Publish reviewed tracking metadata and explicit encryption changes to Git. Plain tracked file contents are saved separately with [Commit].</p>${(review.exclusions || []).length?html`<h4>Stop tracking in Git</h4><ul>${review.exclusions.map(path=>html`<li><code>${path}</code></li>`)}</ul>`:nothing}`;
    const exclusions = review.exclusions || [];
    return exclusions.length ? html`<p>Stop tracking ${exclusions.length} ${exclusions.length === 1 ? 'file' : 'files'} in Git</p><vaadin-details><vaadin-details-summary slot="summary">Show files</vaadin-details-summary>${exclusions.map(path => html`<code class="folder-path">${path}</code>`)}</vaadin-details>`
      : final ? html`<p>Save the list of tracked folders to Git.</p>` : nothing;
  }
  saveTemplate(blocked) {
    const review = this.saveReview, context = this.saveConfirmation,management=['encryption','selection'].includes(review?.purpose);
    const directories = (review?.selected_directories || []).filter(row => this.rowMetadataText(row));
    const parents = (review?.parent_changes || []).filter(row => this.rowMetadataText(row));
    const exclusions = context?.review.exclusions || [];
    return html`${this.config?.save_operation ? html`<p role="status">${this.config.save_operation.phase === 'recovery_required' ? 'Native Save publication is fenced. Inspect checks evidence and never retries publication.' : 'Save is running. Other actions remain disabled.'}</p><vaadin-button theme="secondary" data-testid="native-inspect-save" ?disabled=${this.pending || !this.config.save_operation.inspect_available || !['connected','http'].includes(this.connection)} @click=${() => this.inspectSave()}>Inspect Save publication</vaadin-button>` : nothing}
      ${this.saveMessage ? html`<p role="status" data-testid="native-save-message">${this.saveMessage}</p>` : nothing}
      ${this.result && this.result.intent !== 'apply' ? html`<div class="save-footer">${!review ? this.selectedCountTemplate() : nothing}<label for="git-commit-title" @click=${() => this.renderRoot?.querySelector('#git-commit-title')?.focus()}>Git Commit Title</label><vaadin-text-field id="git-commit-title" .accessibleName=${'Git Commit Title'} .value=${this.saveSubject} ?disabled=${blocked} @value-changed=${event => this.setSaveSubject(event.detail.value)}></vaadin-text-field><div class="selection-action">
        <vaadin-button theme="secondary" data-testid="native-review-save" ?disabled=${blocked || this.dirty || this.scopeDirty} @click=${() => this.reviewSave()}>Commit</vaadin-button></div></div>` : nothing}
      ${review && !management ? html`<section data-testid="native-save-review"><h3>${management?'Review Encryption Publication':'Commit confirmation'}</h3>${(review.files||[]).some(file=>file.candidate)?html`<p>Result syntax checked; Home Assistant semantics are not validated by Commit.</p>`:nothing}${(review.files||[]).filter(file=>file.candidate?.noop).map(file=>html`<p>No content changes: ${file.path}</p>`)}<p>Source <code title=${review.source}>${this.shortSource(review.source)}</code>, branch <code>${review.branch}</code></p><p>Git Commit Title: ${review.subject}</p>
        ${management?html`<ul>${review.files.map(file=>html`<li><code>${file.path}</code>: ${file.action}; source: ${file.encryption_source}${file.tracking_added?'; add exact file tracking':''}</li>`)}</ul>`:nothing}
        ${(review.files || []).filter(file => file.patch || this.rowMetadataText(file.metadata)).map(file => html`<vaadin-details opened><vaadin-details-summary slot="summary">${file.path}</vaadin-details-summary>${this.rowMetadataText(file.metadata) ? html`<p>${this.rowMetadataText(file.metadata)}</p>` : nothing}${file.patch && !file.candidate ? html`<pre>${file.patch}</pre>` : nothing}</vaadin-details>`)}
        ${directories.length ? html`<h4>Selected folder properties</h4>${directories.map(row => html`<p><code>${row.path}</code>: ${this.rowMetadataText(row)}</p>`)}` : nothing}
        ${parents.length ? html`<h4>Parent folder properties</h4>${parents.map(row => html`<p><code>${row.path}</code>: ${this.rowMetadataText(row)}</p>`)}` : nothing}
        ${review.parent_required ? html`<vaadin-checkbox label="Include folder properties needed to restore these files" .checked=${this.parentsAck} ?disabled=${blocked} @change=${event => this.setSaveAcknowledgement('parents',event.target.checked,event.target)}></vaadin-checkbox>` : nothing}
        ${this.saveScopeTemplate(review)}
        ${(review.ambiguous_preserved || []).length ? html`<p>Unproven old ownership: these repository entries are preserved.</p>${review.ambiguous_preserved.map(path => html`<p><code>${path}</code></p>`)}` : nothing}
        <div class="review-actions">${management?nothing:this.selectedCountTemplate()}<vaadin-button theme="secondary" data-testid="native-confirm-save" ?disabled=${blocked || !management && (this.dirty || this.scopeDirty) || review.parent_required && !this.parentsAck} @click=${() => this.openSaveConfirmation()}>${management?'Confirm Encryption Publication':'Confirm Save to Git'}</vaadin-button></div>
      </section>` : nothing}
      <vaadin-confirm-dialog class=${management?'encryption-publication-dialog':''} confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" .opened=${Boolean(context) && this.saveConfirmOpen && !blocked} .accessibleDescriptionRef=${'native-save-confirmation-description'} header=${review?.purpose==='selection'?'Apply Reviewed Selection Changes?':management?'Publish Reviewed Encryption?':'Publish reviewed Save?'} .confirmText=${review?.purpose==='selection'?'Apply Selection Changes':management?'Apply Encryption':exclusions.length ? 'Stop tracking and save to Git' : 'Save to Git'} cancel-button-visible @confirm=${event => this.confirmSave(context, event)} @cancel=${() => this.cancelSaveConfirmation(context)} @opened-changed=${event => { if (!event.detail.value && this.saveConfirmation === context) this.cancelSaveConfirmation(); }}><p id="native-save-confirmation-description">${review?.purpose==='selection'?'Apply the reviewed tracking and encryption changes to':management?'Publish the reviewed encryption changes to':'Save the reviewed changes to'} <code>${context?.review.branch || ''}</code>?</p><p>${context?.review.subject || ''}</p>
        ${management?html`<section class="encryption-publication-review" aria-label="Reviewed Encryption Changes"><p>Source <code>${review.source}</code></p><ul>${review.files.map(file=>html`<li><code>${file.path}</code>: ${file.action}; source: ${file.encryption_source}${file.tracking_added?'; add exact file tracking':''}${file.key_id?html`<br>Key: <code>${file.key_id}</code>`:nothing}</li>`)}</ul>
        ${parents.length?html`<h4>Required Parent Properties</h4>${parents.map(row=>html`<p><code>${row.path}</code>: ${this.rowMetadataText(row)}</p>`)}`:nothing}
        ${review.parent_required?html`<vaadin-checkbox label="Include folder properties needed to restore these files" .checked=${this.parentsAck} ?disabled=${blocked} @change=${event=>this.setSaveAcknowledgement('parents',event.target.checked,event.target)}></vaadin-checkbox>`:nothing}</section><vaadin-button slot="confirm-button" theme="primary" ?disabled=${blocked || review.parent_required && !this.parentsAck}>${review?.purpose==='selection'?'Apply Selection Changes':'Apply Encryption'}</vaadin-button>`:nothing}
        ${context ? this.saveScopeTemplate(context.review, true) : nothing}<p>Live Home Assistant files remain unchanged.</p></vaadin-confirm-dialog>`;
  }
  treeName = (root, _column, {item}) => {
    if (item.kind === 'continuation') {
      renderLit(html`<vaadin-button theme="secondary small" data-tree-focus="more" data-tree-focus-path=${item.branch}
        ?disabled=${item.loading || this.blocked || this.pending || this.treeRefreshing}
        @click=${() => item.error && item.refreshFailed ? item.branch === '' ? this.refreshTree() : this.restoreTreeBranch(item.branch) : this.loadBranch(item.branch, true)}>${item.name}</vaadin-button>`, root);
      return;
    }
    const expanded = this.treeExpanded.has(item.path);
    renderLit(html`<div class="tree-name" data-tree-path=${item.path} style=${`--path-depth:${item.level || 0}`}>
      ${item.hasChildren ? html`<vaadin-button class="tree-disclosure" theme="icon tertiary"
        data-tree-focus-path=${item.path} data-tree-focus="disclosure"
        aria-label=${`${expanded ? 'Collapse' : 'Expand'} folder ${item.path}`} aria-expanded=${String(expanded)}
        @click=${() => this.toggleTree(item.path, !this.treeExpanded.has(item.path))}>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d=${expanded ? mdiChevronDown : mdiChevronRight}></path></svg>
      </vaadin-button>` : html`<span class="file-disclosure-space" aria-hidden="true"></span>`}
      <vaadin-button class="path-copy" theme="icon tertiary" data-tree-focus="copy" data-tree-focus-path=${item.path}
        aria-label=${`Copy full path ${item.path}`} title=${`Copy full path ${item.path}`} @click=${() => this.copyPath(item.path)}>${this.treeIcon(item)}</vaadin-button>
      <span class="tree-basename" title=${item.path}>${item.name}</span>
    </div>`, root);
  };
  encryptionIcon(row) {
    const opened = row.encrypted && row.decrypted;
    return html`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${opened ? 'Encrypted — decrypted' : 'Encrypted — locked'}
      data-encryption-icon=${opened ? 'mdi:file-lock-open-outline' : 'mdi:file-lock-outline'}>
      <title>${opened ? 'Encrypted — decrypted' : 'Encrypted — locked'}</title>
      <path d=${opened ? mdiFileLockOpenOutline : mdiFileLockOutline}></path></svg>`;
  }
  clearEncryptionInput() {
    clearTimeout(this.encryptionValidationTimer);this.encryptionInputEpoch++;
    for(const request of this.encryptionRequests || [])if(request.purpose==='validation')request.controller.abort();
    this.encryptionImport='';this.encryptionPaste='';this.encryptionFileName='';this.encryptionValidation=null;this.encryptionForm=false;
    for(const node of this.renderRoot?.querySelectorAll?.('[data-key-input]') || [])node.value='';
  }
  resetEncryptionContext(preserveInput=false) {
    this.encryptionEpoch++;for(const request of this.encryptionRequests || [])request.controller.abort();if(!preserveInput)this.clearEncryptionInput();this.encryptionStatus=null;this.encryptionLoad='idle';
    this.encryptionError='';this.encryptionNotice='';this.encryptionFeedback=null;this.encryptionFeedbackAttempt=null;this.encryptionManagementError='';this.encryptionIntentUncertain=false;this.encryptionAcknowledgedIntent=null;this.closeEncryptionHelp(false);
  }
  beginEncryptionWork() {
    if(this.encryptionOwner)return null;
    const owner={};owner.finished=new Promise(resolve=>{owner.finish=resolve;});this.encryptionOwner=owner;this.encryptionKeyBusy=true;
    this.dispatchEvent(new CustomEvent('encryption-busy',{bubbles:true,composed:true,detail:true}));return owner;
  }
  endEncryptionWork(owner) {
    if(this.encryptionOwner!==owner)return;
    this.encryptionOwner=null;this.encryptionKeyBusy=false;owner.finish();
    this.dispatchEvent(new CustomEvent('encryption-busy',{bubbles:true,composed:true,detail:false}));
    if(this.encryptionForm && this.encryptionValidation?.state==='waiting'){clearTimeout(this.encryptionValidationTimer);this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),Math.max(0,(this.encryptionValidationDue || 0)-performance.now()));}
  }
  editEncryptionInput(value, source='paste') {
    this.encryptionInputEpoch++;clearTimeout(this.encryptionValidationTimer);
    this.encryptionImport=value;this.encryptionPaste=source==='paste'?value:'';if(source==='paste')this.encryptionFileName='';
    if(new TextEncoder().encode(value).length>65536 || new TextEncoder().encode(JSON.stringify({identity:value})).length>131072){this.encryptionValidation={state:'invalid',message:'Invalid key format'};return;}
    this.encryptionValidation=value.trim()?{state:'waiting'}:null;
    this.encryptionValidationDue=performance.now()+400;
    if(value.trim())this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),400);
  }
  async readEncryptionFile(event) {
    const inputNode=event.target,file=inputNode?.files?.[0],epoch=this.encryptionEpoch;if(inputNode)inputNode.value='';
    this.editEncryptionInput('');const input=++this.encryptionInputEpoch;
    if(!file)return;
    if(file.size>65536){this.encryptionValidation={state:'invalid',message:'Invalid key format'};return;}
    try {
      let value;
      if(typeof file.arrayBuffer==='function'){const bytes=await file.arrayBuffer();try{value=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);}catch{if(epoch===this.encryptionEpoch && input===this.encryptionInputEpoch && this.encryptionForm)this.encryptionValidation={state:'invalid',message:'Invalid key format'};return;}}
      else value=await file.text();
      if(epoch===this.encryptionEpoch && input===this.encryptionInputEpoch && this.encryptionForm){this.encryptionFileName=file.name || 'Selected key file';this.editEncryptionInput(value,'file');}}
    catch {if(epoch===this.encryptionEpoch && input===this.encryptionInputEpoch)this.encryptionValidation={state:'error',message:'Key file unavailable. Choose the file again.'};}
    finally {if(inputNode)inputNode.value='';}
  }
  async encryptionRequest(path, options={}, kind='json', purpose='read') {
    const epoch=this.encryptionEpoch,controller=new AbortController(),request={controller,purpose};this.encryptionRequests.add(request);let timer;
    const cancelled=new Promise((_,reject)=>controller.signal.addEventListener('abort',()=>reject(Error('Encryption request cancelled. Refresh status before retrying an action.')),{once:true}));
    try {
      return await Promise.race([cancelled,(async()=>{const response=await fetch(new URL(path,baseUrl()),{...options,signal:controller.signal,cache:'no-store'});if([401,403].includes(response.status)){if(epoch===this.encryptionEpoch)globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock'));throw Error('Encryption authorization unavailable. Reopen Home Assistant or retry loading keys.');}const value=await response[kind]();return {response,value};})(),
        new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('Encryption request timed out. Refresh status before retrying an action.'));},40000);})]);
    }finally{clearTimeout(timer);this.encryptionRequests.delete(request);}
  }
  async queueKeyValidation() {
    if(!this.encryptionForm || !this.encryptionImport.trim() || this.encryptionOwner || this.encryptionValidation?.state==='invalid')return;
    if(this.blocked || this.pending || this.treeRead || this.treeRefreshing){clearTimeout(this.encryptionValidationTimer);this.encryptionValidationTimer=setTimeout(()=>this.queueKeyValidation(),400);return;}
    const epoch=this.encryptionEpoch,input=this.encryptionInputEpoch,identity=this.encryptionImport;
    const owner=this.beginEncryptionWork();if(!owner)return;
    this.encryptionValidation={state:'loading'};
    try {
      const {response,value}=await this.encryptionRequest('encryption/validate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identity})},'json','validation');
      if(epoch!==this.encryptionEpoch || input!==this.encryptionInputEpoch || !this.encryptionForm)return;
      if([401,403].includes(response.status)){globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock'));return;}
      if(!response.ok || !value.ok)throw Error('Key validation unavailable. Retry validation.');
      this.encryptionValidation=value.valid?{...value,state:'valid'}:{state:'invalid',message:'Invalid key format'};
    }catch {if(epoch===this.encryptionEpoch && input===this.encryptionInputEpoch && this.encryptionForm)this.encryptionValidation={state:'error',message:'Key validation unavailable. Retry validation.'};}
    finally {this.endEncryptionWork(owner);}
  }
  closeEncryptionHelp(restoreFocus=true) {
    const target=this.encryptionHelpTarget,wasOpen=this.encryptionHelpOpen;
    if(wasOpen || this.encryptionHelpState!=='idle')this.encryptionHelpEpoch++;
    this.encryptionHelpOpen=false;this.encryptionHelpText='';this.encryptionHelpState='idle';
    const popover=this.renderRoot?.querySelector?.('vaadin-popover.encryption-help-popover');
    if(popover){if(!restoreFocus)popover.target=null;popover.opened=false;}
    if(!restoreFocus)this.encryptionHelpTarget=null;
    const epoch=this.encryptionHelpEpoch;
    if(restoreFocus && wasOpen)queueMicrotask(()=>{
      if(epoch===this.encryptionHelpEpoch && !this.encryptionHelpOpen && this.isConnected && target?.isConnected && this.encryptionHelpTarget===target)target.focus();
    });
  }
  encryptionHelpContent() {
    if(this.encryptionHelpState==='loading')return html`<p role="status">Loading Help…</p>`;
    if(this.encryptionHelpState==='error')return html`<p role="alert">Help unavailable.</p><vaadin-button theme="secondary" @click=${()=>this.loadEncryptionHelp()}>Retry Help</vaadin-button>`;
    const blocks=this.encryptionHelpText.trim().split(/\n\s*\n/),headings=new Set(['Encryption Keys','New Commits','Apply Selected Encryption','Apply Selection Changes','Existing Git Files','New Files','Publication Recovery','Recovery Copies','Encrypted Files']);
    return blocks.map(block=>headings.has(block)?html`<h3>${block}</h3>`:html`<p>${block}</p>`);
  }
  encryptionHelpTemplate() {
    return html`<vaadin-popover id="encryption-help" class="encryption-help-popover" aria-label="Encryption Keys — Help" position="bottom-end" width="min(520px, calc(100vw - 24px))"
      .target=${this.encryptionHelpTarget || null} .trigger=${[]} .opened=${this.encryptionHelpOpen} autofocus
      @opened-changed=${event=>{if(event.target===event.currentTarget && !event.detail.value && this.encryptionHelpOpen)this.closeEncryptionHelp();}}>
      ${this.encryptionHelpOpen?html`<div class="encryption-help-panel"><div class="encryption-help-header"><h2>Encryption Keys — Help</h2><vaadin-button theme="secondary" aria-label="Close Encryption Keys Help" @click=${()=>this.closeEncryptionHelp()}>Close</vaadin-button></div><div class="encryption-help-body">${this.encryptionHelpContent()}</div></div>`:nothing}
    </vaadin-popover>`;
  }
  async toggleEncryptionHelp(event) {
    if(this.encryptionHelpOpen){this.closeEncryptionHelp();return;}
    if(event?.currentTarget)this.encryptionHelpTarget=event.currentTarget;
    this.encryptionHelpOpen=true;return this.loadEncryptionHelp();
  }
  async loadEncryptionHelp() {
    if(!this.encryptionHelpOpen)return;
    const request=++this.encryptionHelpEpoch;
    const epoch=this.encryptionEpoch;this.encryptionHelpState='loading';
    try {const {response,value:text}=await this.encryptionRequest('assets/encryption-help.txt',{},'text');if(!response.ok)throw Error();
      if(epoch===this.encryptionEpoch && request===this.encryptionHelpEpoch && this.encryptionHelpOpen){this.encryptionHelpText=text;this.encryptionHelpState='loaded';}}
    catch {if(epoch===this.encryptionEpoch && request===this.encryptionHelpEpoch && this.encryptionHelpOpen)this.encryptionHelpState='error';}
  }
  retainAcknowledgedEncryptionIntention() {
    const ack=this.encryptionAcknowledgedIntent;
    if(!ack || ack.source!==this.config?.source || ack.epoch!==this.encryptionEpoch)return;
    const previous=this.encryptionStatus || {},files=previous.files || [];
    const prior=ack.prior;
    const known={...prior,path:ack.path,intended_encrypt:ack.enabled,
      encryption_pending:ack.enabled?prior.encrypted?null:true:Boolean(prior.encrypted),
      intention_acknowledged:true,acknowledged_action:ack.enabled?'Encrypt Intention Accepted':prior.encrypted?'Unencrypted Intention Accepted':'Cancellation Accepted'};
    this.syncEncryptionRows([known],ack.source);
    this.encryptionStatus={...previous,status_unavailable:true,files:files.some(row=>row.path===ack.path)?files.map(row=>row.path===ack.path?known:row):[...files,known]};
    this.encryptionLoad=Object.keys(previous.keys || {}).length?'loaded':'empty';
    this.encryptionIntentUncertain=true;
    this.encryptionManagementError='Encryption change was accepted, but current status is unavailable. Reload encryption status before continuing.';
  }
  async encryptionAction(action, body, download=false, approved=false, manual=false) {
    const effect=['create','import','active','intention'].includes(action);
    if(this.pending || this.blocked || this.encryptionOwner || this.treeRead || this.treeRefreshing || [...this.treeBranches.values()].some(branch=>branch.loading) || effect && (!['loaded','empty'].includes(this.encryptionLoad) || this.encryptionIntentUncertain))return;
    const destructive=action==='create' || action==='intention' || action==='active' && body?.key_id!==this.encryptionStatus?.active
      || action==='import' && body?.active && this.encryptionValidation?.key_id!==this.encryptionStatus?.active;
    if(destructive && !approved){const auth=this.encryptionEpoch,input=this.encryptionInputEpoch,status=JSON.stringify(this.encryptionStatus),captured=Object.freeze({...body});return this.guardVoluntaryAction({kind:'encryption',action,path:captured.path,key_id:captured.key_id || this.encryptionValidation?.key_id},()=>this.encryptionAction(action,captured,download,true),()=>!this.pending && !this.blocked && auth===this.encryptionEpoch && status===JSON.stringify(this.encryptionStatus) && ['loaded','empty'].includes(this.encryptionLoad) && !this.encryptionOwner && !this.treeRead && !this.treeRefreshing && (action!=='import' || input===this.encryptionInputEpoch && captured.identity===this.encryptionImport));}
    const hadPreview=Boolean(this.result || this.previewEvidence?.());const hadReview=Boolean(this.saveReview || this.applyReview || this.nativeDrafts?.size);
    const owner=this.beginEncryptionWork();if(!owner)return;
    const priorRows=action==='intention'?[...this.treeBranches.values()].flatMap(branch=>branch.items.filter(row=>row.path===body?.path)):[];
    if(action==='intention'){this.encryptionManagementError='';this.syncEncryptionRows(priorRows.map(row=>({...row,intended_encrypt:body.enabled,encryption_pending:row.encrypted!==body.enabled})),this.config?.source);}
    const source=this.config?.source;
    let epoch=this.encryptionEpoch,input=this.encryptionInputEpoch,effectIssued=false,effectConfirmed=false,effectRefused=false;this.encryptionError='';
    if(action==='status' && !this.encryptionAcknowledgedIntent)this.encryptionLoad='loading';
    const current=()=>epoch===this.encryptionEpoch && source===this.config?.source && this.encryptionOwner===owner && this.isConnected!==false;
    try {
      effectIssued=effect;
      const {response,value}=await this.encryptionRequest(`encryption/${action}`,{method:body===undefined?'GET':'POST',headers:{'Accept':'application/json','Content-Type':'application/json',...(manual?{'X-HA-Ops-User-Action':'manual'}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})},download?'blob':'json');
      if(download && response.ok){const blob=value;if(!current())return;const url=URL.createObjectURL(blob);try{const link=document.createElement('a');link.href=url;link.download=`ha-ops-recovery-${body.key_id}.txt`;link.click();}finally{URL.revokeObjectURL(url);}return;}
      if(!current())return;
      if(!response.ok || !value.ok){effectRefused=effect && response.status===409 && value?.ok===false && typeof value.message==='string';if([401,403].includes(response.status))globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock'));throw Error(value.message || 'Encryption action unavailable');}
      effectConfirmed=effect;
      if(action==='status' && ['uncertain','error'].includes(this.selectionResetState)){if(!this.resetStatusValid(value))throw Error('Selection reset status is unavailable. Reload encryption status before continuing.');if(!this.finishSelectionReset(value)){this.selectionResetState='error';this.selectionResetError='Current encryption status loaded. Selection changes have not been reverted.';this.publishResetUncertainty(false);}}
      if(action==='status'){this.selectionResetAuthFailed=false;this.encryptionStatus=value;this.encryptionLoad=Object.keys(value.keys || {}).length?'loaded':'empty';this.encryptionIntentUncertain=false;this.encryptionAcknowledgedIntent=null;this.encryptionManagementError='';this.publishEncryptionStatus(value);}
      if(['create','import','intention','active'].includes(action) || action==='status' && Object.keys(value.keys || {}).length)this.dispatchEvent(new CustomEvent('encryption-enabled',{bubbles:true,composed:true}));
      const preserveForm=action==='import' && input!==this.encryptionInputEpoch;
      if(['create','import'].includes(action)){this.encryptionExport=value.key_id;if(!preserveForm)this.clearEncryptionInput();input=this.encryptionInputEpoch;}
      if(value.selection_changed || action==='intention'){
        globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock',{detail:{selectionChanged:true,origin:this,preserveForm,retainStatus:true}}));epoch=this.encryptionEpoch;input=this.encryptionInputEpoch;
        this.encryptionNotice=hadPreview?'Previous Preview was cleared. Run a new Preview.':hadReview?'Previous encryption review was cleared. Review the changes again.':value.plaintext_acknowledged?'Plaintext Commit was acknowledged for this session.':'';this.clearSelectionResetNotice();
      }
      if(action==='intention')this.encryptionAcknowledgedIntent={path:body.path,enabled:body.enabled,source,epoch,prior:(this.encryptionStatus?.files || []).find(row=>row.path===body.path) || priorRows[0] || {encrypted:false}};
      if(['create','import','active','intention'].includes(action)){
        const {response:status,value:keys}=await this.encryptionRequest('encryption/status');if(!current())return;
        if(!status.ok || !keys.ok)throw Error('Key status unavailable. Retry loading keys.');
        this.encryptionStatus=keys;this.encryptionLoad=Object.keys(keys.keys || {}).length?'loaded':'empty';if(action==='intention')this.encryptionAcknowledgedIntent=null;this.publishEncryptionStatus(keys);
      }
    }catch(error){if(current()){
      if((action==='intention' && effectConfirmed || action==='status') && this.encryptionAcknowledgedIntent){this.retainAcknowledgedEncryptionIntention();return;}
      if(action==='intention')this.syncEncryptionRows(priorRows,this.config?.source);
      if(action==='intention'){
        if(effectIssued && !effectConfirmed && !effectRefused){globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock',{detail:{selectionChanged:true,origin:this,retainStatus:true}}));epoch=this.encryptionEpoch;this.encryptionIntentUncertain=true;}
        this.encryptionManagementError=effectRefused?error.message:'Encryption change could not be confirmed. Reload encryption status before continuing.';return;
      }
      if(effectRefused){this.encryptionError=error.message;return;}
      if(effectIssued && !effectConfirmed){const preserveForm=action==='import' && input!==this.encryptionInputEpoch;globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock',{detail:{selectionChanged:true,origin:this,preserveForm}}));epoch=this.encryptionEpoch;this.encryptionStatus=null;this.encryptionLoad='uncertain';this.encryptionNotice='Key action outcome is unknown. Reload key status before another key action.';}
      else {this.encryptionLoad='error';this.encryptionStatus=null;}
      this.encryptionError=error.message;}}
    finally {this.endEncryptionWork(owner);}
  }
  resetStatusValid(value,source=this.config?.source) {
    return value?.ok===true && value.policy_complete===true && value.source===source && source===this.config?.source && Array.isArray(value.files) && value.files.length<=2000
      && value.files.every(row=>row && typeof row.path==='string' && typeof row.encrypted==='boolean' && typeof row.intended_encrypt==='boolean' && typeof row.encryption_pending==='boolean')
      && new Set(value.files.map(row=>row.path)).size===value.files.length
      && (this.encryptionStatus?.source!==source || (this.encryptionStatus.files || []).filter(row=>row.encrypted).every(row=>value.files.some(current=>current.path===row.path && current.encrypted)))
      && value.keys && typeof value.keys==='object' && !Array.isArray(value.keys);
  }
  resetStatusConfirmed(value,source=this.selectionResetSource) {
    return this.resetStatusValid(value,source) && value.selection_reset===true && value.plaintext_acknowledged===false && value.files.every(row=>!row.encryption_pending && row.intended_encrypt===Boolean(row.encrypted && this.fileSelected(row.path,this.config?.selection || {include:[],exclude:[]})));
  }
  publishResetUncertainty(value) { this.dispatchEvent?.(new CustomEvent('selection-reset-uncertain',{bubbles:true,composed:true,detail:value})); }
  finishSelectionReset(value) {
    if(!this.resetStatusConfirmed(value) || this.selectionResetDraftIdentity!==undefined && this.selectionResetDraftIdentity!==JSON.stringify(this.draft))return false;
    this.draft=structuredClone(this.config?.selection || {include:[],exclude:[]});this.setDraftDirty(false);this.scopeDirty=false;
    this.encryptionStatus=value;this.encryptionLoad=Object.keys(value.keys).length?'loaded':'empty';
    this.encryptionIntentUncertain=false;this.encryptionAcknowledgedIntent=null;this.encryptionManagementError='';this.encryptionError='';this.encryptionNotice='';this.encryptionFeedback=null;
    this.error='';this.confirmOpen=false;this.selectionResetState='done';this.selectionResetError='';this.publishEncryptionStatus(value);this.publishResetUncertainty(false);return true;
  }
  clearSelectionResetNotice() { if(this.selectionResetState!=='uncertain' && !this.encryptionIntentUncertain){this.selectionResetState='idle';this.selectionResetError='';} }
  selectionResetLocked() { return this.selectionResetState==='running' || Boolean(this.selectionResetSource && this.encryptionIntentUncertain); }
  selectionHardBlocked() {
    return this.mode==='structure' && !this.selectionSourceReady() || this.blocked || this.pending || this.encryptionOwner || this.treeRead || this.treeRefreshing || !['connected','http'].includes(this.connection) || this.isConnected===false;
  }
  canRevertSelection() {
    if(this.localSelectionEnabled())return !this.selectionHardBlocked() && Boolean(this.localSelectionBaseline && (this.dirty || this.localSelectionError || this.result || this.previewEvidence?.() || this.saveReview));
    return !this.selectionResetAuthFailed && !this.selectionHardBlocked() && Boolean(this.config?.source) && Boolean(this.dirty || this.scopeDirty || this.encryptionIntentUncertain
      || this.encryptionAcknowledgedIntent || this.encryptionStatus?.plaintext_acknowledged || this.encryptionStatus?.files?.some(row=>row.encryption_pending)
      || this.result || this.previewEvidence?.() || this.saveReview || this.applyReview || ['error','uncertain'].includes(this.selectionResetState));
  }
  async revertSelectionChanges(approved=false) {
    if(this.localSelectionEnabled())return this.revertLocalSelection(approved);
    if(!this.canRevertSelection())return;
    const source=this.config.source,auth=this.encryptionEpoch,selection=JSON.stringify(this.config.selection);
    if(!approved)return this.guardVoluntaryAction({kind:'selection-reset'},()=>this.revertSelectionChanges(true),()=>this.canRevertSelection() && source===this.config?.source && auth===this.encryptionEpoch && selection===JSON.stringify(this.config.selection));
    // Invalidate every existing request owner before issuing the reset. This
    // broadcasts the same source/auth epoch fence used by file intentions.
    globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock',{detail:{selectionChanged:true,origin:this,retainStatus:true}}));
    this.resetTreeReads();this.invalidateResult();this.confirmOpen=false;
    const epoch=this.encryptionEpoch,owner=this.beginEncryptionWork();if(!owner)return;
    this.selectionResetSource=source;this.selectionResetDraftIdentity=JSON.stringify(this.draft);this.selectionResetState='running';this.selectionResetError='';this.publishResetUncertainty(true);
    const current=()=>source===this.config?.source && epoch===this.encryptionEpoch && this.encryptionOwner===owner && this.isConnected!==false;
    const obsolete=()=>{if(this.encryptionOwner===owner && this.selectionResetSource===source && this.selectionResetState==='running'){this.selectionResetState='uncertain';this.selectionResetError='Selection reset context changed. Reload encryption status before continuing.';this.encryptionIntentUncertain=true;this.publishResetUncertainty(true);}};
    let rejected=false;
    try {
      const {response,value}=await this.encryptionRequest('encryption/reset',{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({expected_source:source})});
      if(!current()){obsolete();return;}
      if(response.status===401 || response.status===403){this.selectionResetAuthFailed=true;this.selectionResetState='error';this.selectionResetError=value?.message || 'Selection reset requires current administrator authorization. Reopen Home Assistant, then reload encryption status.';this.encryptionIntentUncertain=true;globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock'));this.publishResetUncertainty(true);return;}
      if(!response.ok || value?.ok!==true){rejected=[403,409].includes(response.status) && value?.ok===false;throw Error(value?.message || 'Selection reset was refused.');}
      if(value.reset!==true || value.source!==source)throw Error('Selection reset could not be confirmed.');
      const status=await this.encryptionRequest('encryption/status');if(!current()){obsolete();return;}
      if(!status.response.ok || !this.finishSelectionReset(status.value))throw Error('Selection reset could not be confirmed. Reload encryption status before continuing.');
    } catch(error) {
      if(!current()){obsolete();return;}
      this.selectionResetState=rejected?'error':'uncertain';this.selectionResetError=rejected?error.message:'Selection reset could not be confirmed. Reload encryption status before continuing.';
      this.encryptionIntentUncertain=!rejected;this.publishResetUncertainty(!rejected);
    } finally {this.endEncryptionWork(owner);}
  }
  selectionStatus() {
    if(this.localSelectionEnabled())return this.localSelectionError || (this.dirty?'Local selection changes. Apply to review the complete batch, or revert locally.':this.selectionResetState==='done'?'Local selection reverted. Git and Home Assistant files are unchanged.':'Selection matches the published baseline. Track and Encrypt edits stay local until Apply.');
    if(this.selectionResetState==='running')return 'Reverting selection changes…';
    if(this.selectionResetError)return this.selectionResetError;
    if(this.dirty)return 'Tracking selection changed. Confirm it, or revert to the confirmed selection.';
    if(this.encryptionStatus?.files?.some(row=>row.encryption_pending))return 'Encryption changes are pending. [Apply Selected Encryption] reviews and publishes them.';
    if(this.selectionResetState==='done')return 'Selection changes reverted. Git and Home Assistant files are unchanged.';
    return this.config?.confirmed?'Tracking selection confirmed. [Preview HA to Git] checks current files.':'Select files or folders, then [Confirm Selection Changes].';
  }
  usableEncryptionKey() {
    const active=this.encryptionStatus?.active,keys=this.encryptionStatus?.keys;
    return !this.directMode && ['connected','http'].includes(this.connection) && ['loaded','loading'].includes(this.encryptionLoad)
      && typeof active==='string' && active.length>0 && keys && Object.hasOwn(keys,active) && typeof keys[active]==='string' && /^age1pq1[023456789acdefghjklmnpqrstuvwxyz]{100,8192}$/.test(keys[active]);
  }
  rollbackApprovalCheckbox(event, state) {
    const requested=Boolean(event.target.checked);
    const host=event.currentTarget || event.composedPath?.().find(node=>node.localName==='vaadin-checkbox') || event.target;
    host.checked=Boolean(state.checked);host.indeterminate=Boolean(state.indeterminate);
    if(event.target!==host){event.target.checked=Boolean(state.checked);event.target.indeterminate=Boolean(state.indeterminate);}
    return requested;
  }
  encryptionCheckbox(row, blocked) {
    if (row.kind!=='file') return nothing;
    const busy=blocked || this.blocked || this.pending || this.encryptionKeyBusy || this.treeRefreshing || Boolean(this.treeRead) || this.encryptionIntentUncertain;
    const reason=!this.confirmedTrack(row.path)?(this.localSelectionEnabled()?'Select Track first.':'Select Track, then [Confirm Selection Changes].'):row.encryption_eligible===false?row.encryption_reason || 'Encryption unavailable':!row.eligible?'File unavailable':!this.usableEncryptionKey()?'Select an eligible Encryption Key.':this.encryptionIntentUncertain?'Reload encryption status before continuing.':busy?'Another operation is in progress.':'';
    this.encryptionReasonIds ||= new Map();if(!this.encryptionReasonIds.has(row.path))this.encryptionReasonIds.set(row.path,`${this.diffRegionPrefix}-encryption-${this.encryptionReasonIds.size}`);
    const reasonId=this.encryptionReasonIds.get(row.path);
    const plainChoice=row.path==='homeassistant/.storage/core.config_entries' && this.config?.credential_plaintext_available && this.confirmedTrack(row.path) && !row.encrypted;
    return html`${plainChoice?html`<vaadin-button theme="secondary small" data-testid="credential-plaintext" ?disabled=${busy} @click=${()=>{this.encryptionConfirm={path:row.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus),revision:this.localSelectionRevision,plaintextOnly:true};}}>Allow Plaintext Commit</vaadin-button>`:nothing}<span class="encryption-checkbox-reason" role="group" tabindex=${reason && !busy?'0':'-1'} aria-label=${`Encrypt file ${row.name}${reason?': '+reason:''}`} aria-describedby=${reason?reasonId:nothing}
      ${typeof ref==='undefined'?nothing:ref(node=>{const popover=node?.querySelector('vaadin-popover');if(popover)popover.target=node;})}>
      <vaadin-checkbox aria-label=${`Encrypt file ${row.name}`} data-encrypt-path=${row.path}
      .checked=${live((this.localSelectionEnabled()?this.localEncrypted(row.path):Boolean(row.intended_encrypt && this.fileSelected(row.path))))} ?disabled=${Boolean(reason)} aria-describedby=${reason?reasonId:nothing}
      @change=${event=>{
        const current=(this.localSelectionEnabled()?this.localEncrypted(row.path):Boolean(row.intended_encrypt && this.fileSelected(row.path))),requested=this.rollbackApprovalCheckbox(event,{checked:current,indeterminate:false});
        if(busy || !this.confirmedTrack(row.path) || row.encryption_eligible===false || !row.eligible || !this.usableEncryptionKey() || requested===current)return;
        if(this.localSelectionEnabled()){if(!requested && row.encrypted)this.encryptionConfirm={path:row.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus),revision:this.localSelectionRevision};else this.setLocalEncryption(row.path,requested);return;}
        if(!requested)this.encryptionConfirm={path:row.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus)};
        else this.encryptionAction('intention',{path:row.path,enabled:true,confirmed:false});
      }}></vaadin-checkbox><vaadin-popover role="tooltip" class="encryption-reason-popover" position="top" .trigger=${reason?['hover','focus']:[]} .hoverDelay=${0} .focusDelay=${0} .autofocus=${false} .modal=${false}><span id=${reasonId}>${reason}</span></vaadin-popover></span>`;
  }
  cancelUnencrypt(context) { if(context===this.encryptionConfirm)this.encryptionConfirm=null; }
  confirmUnencrypt(context) {
    if(!context || context!==this.encryptionConfirm)return;
    this.encryptionConfirm=null;
    if(context.source!==this.config?.source || context.auth!==this.encryptionEpoch || context.status!==JSON.stringify(this.encryptionStatus) || (!context.plaintextOnly && !this.usableEncryptionKey()) || !this.confirmedTrack(context.path))return;
    if(this.localSelectionEnabled()){if(context.revision!==undefined && context.revision!==this.localSelectionRevision)return;this.setLocalEncryption(context.path,false,true);return;}
    return this.encryptionAction('intention',{path:context.path,enabled:false,confirmed:true});
  }
  unencryptTemplate() {
    const context=this.encryptionConfirm;if(!context)return nothing;
    return repeat([context],value=>value,value=>html`<vaadin-confirm-dialog header="Store This File Without Encryption?" .opened=${true}
      confirm-theme="warning" cancel-theme="secondary" reject-theme="secondary" confirm-text="Store Unencrypted" cancel-button-visible
      @cancel=${()=>this.cancelUnencrypt(value)} @closed=${()=>this.cancelUnencrypt(value)} @confirm=${()=>this.confirmUnencrypt(value)}>
      WARNING: ${this.localSelectionEnabled()?'[Apply Selection Changes]':value.plaintextOnly?'[Commit]':'[Apply Encryption]'} will store this file without encryption. Anyone with access to the repository will be able to read it, and its content will remain in Git history.
    </vaadin-confirm-dialog>`);
  }
  encryptionTemplate(blocked) {
    const busy=blocked || this.encryptionKeyBusy || this.treeRefreshing || Boolean(this.treeRead),effectBlocked=busy || this.encryptionIntentUncertain || !['loaded','empty'].includes(this.encryptionLoad),validation=this.encryptionValidation;
    return html`<section class="configuration-card encryption-section" aria-labelledby="encryption-heading">
      <div class="encryption-heading"><h2 id="encryption-heading">Encryption Keys</h2>
        <vaadin-button theme="icon tertiary" aria-label="Help For Encryption Keys" aria-controls="encryption-help" aria-expanded=${String(this.encryptionHelpOpen)} @click=${event=>this.toggleEncryptionHelp(event)}><svg class="encryption-help-icon" viewBox="0 0 24 24" aria-hidden="true"><path d=${typeof mdiMessageQuestion==='undefined'?'':mdiMessageQuestion}></path></svg></vaadin-button></div>
      <div class="encryption-content">
        <p>Encrypt and decrypt selected files.</p>
        ${this.encryptionLoad==='loading'?html`<p role="status">Loading Encryption Keys…</p>`:this.encryptionLoad==='empty'?html`<p role="status">No Stored Keys</p>`:nothing}
        ${this.encryptionError?html`<p role="alert" class="error">${this.encryptionError}</p><vaadin-button theme="secondary" ?disabled=${busy} @click=${()=>this.encryptionAction('status',undefined,false,false,true)}>Retry Loading Keys</vaadin-button>`:nothing}
        <div class="actions"><vaadin-button theme="secondary" ?disabled=${effectBlocked} @click=${()=>this.encryptionAction('create',{})}>Create Key</vaadin-button>
        <vaadin-button theme="secondary" ?disabled=${busy} @click=${()=>{this.encryptionForm=true;}}>Use Custom Key</vaadin-button></div>
        ${this.encryptionForm?html`<div role="group" aria-label="Custom Key">
          <vaadin-text-area data-key-input label="Private Key" .value=${this.encryptionPaste} @value-changed=${event=>{if(event.detail.value!==this.encryptionPaste)this.editEncryptionInput(event.detail.value || '');}}></vaadin-text-area>
          ${this.encryptionFileName?html`<p>Selected Key File: ${this.encryptionFileName}. Private text is hidden.</p>`:nothing}
          <input data-key-input type="file" hidden @change=${event=>this.readEncryptionFile(event)}>
          <div class="actions"><vaadin-button theme="secondary" @click=${()=>this.renderRoot.querySelector('input[type=file]').click()}>Choose Key File</vaadin-button><vaadin-button theme="secondary" @click=${()=>this.clearEncryptionInput()}>Close Custom Key</vaadin-button></div>
          ${validation?html`<p role=${['invalid','error'].includes(validation.state)?'alert':'status'}>${validation.state==='waiting'?'Waiting To Validate…':validation.state==='loading'?'Validating Key…':validation.state==='valid'?validation.can_select?'Valid Key':'Valid Key. This key cannot be selected for new commits.':validation.message}</p>`:nothing}
          ${validation?.state==='error'?html`<vaadin-button theme="secondary" ?disabled=${busy} @click=${()=>this.queueKeyValidation()}>Retry Validation</vaadin-button>`:nothing}
          <vaadin-button theme="secondary" ?disabled=${effectBlocked || validation?.state!=='valid'} @click=${()=>{if(this.encryptionValidation?.state==='valid')this.encryptionAction('import',{identity:this.encryptionImport,active:Boolean(this.encryptionValidation.can_select)});}}>${validation?.can_select?'Import And Select Key':'Import Key'}</vaadin-button>
        </div>`:nothing}
        ${Object.entries(this.encryptionStatus?.keys || {}).map(([id,recipient])=>html`<div class="encryption-key-row"><code class="encryption-key-id">${id}</code><div class="actions">${this.encryptionStatus.active===id?html`<span>Selected Encryption Key</span>`:recipient.startsWith('age1pq1')?html`<vaadin-button theme="secondary" ?disabled=${effectBlocked} @click=${()=>this.encryptionAction('active',{key_id:id})}>Select Encryption Key</vaadin-button>`:nothing}<vaadin-button theme="secondary" ?disabled=${busy} @click=${()=>this.encryptionAction('export',{key_id:id},true)}>Download Recovery Key</vaadin-button></div></div>`)}
        ${this.encryptionHelpTemplate()}
      </div>
      ${this.unencryptTemplate()}</section>`;
  }
  treeIcon(row) {
    const folder = row.kind === 'directory';
    if (!folder && row.encrypted) return this.encryptionIcon(row);
    return html`<svg class="tree-icon" viewBox="0 0 24 24" role="img"
      aria-label=${folder ? 'Folder' : 'File'} data-tree-icon=${folder ? 'mdi:folder' : 'mdi:file-outline'}>
      <path d=${folder ? mdiFolder : mdiFileOutline}></path></svg>`;
  }
  treeCheckbox(row, blocked) {
    if (row.kind === 'continuation') return nothing;
    const folder = row.kind === 'directory';
    const supported=this.config?.exact_file_selection===true;
    const fileState = () => supported ? {checked:this.fileTrackSelected(row),indeterminate:false} : {checked:row.tracked===true,indeterminate:typeof row.tracked!=='boolean'};
    const fileBlocked=!supported || !row.eligible || (!fileState().checked && row.tracking_eligible!==true);
    const state = folder ? (row.eligible ? this.folderState(row.path) : {checked:false, indeterminate:false}) : fileState();
    return html`<vaadin-checkbox aria-label=${`Track ${folder ? 'folder' : 'file'} ${row.name}`} data-track-path=${row.path}
      data-tree-focus-path=${row.path} data-tree-focus="checkbox"
      .checked=${live(state.checked)} .indeterminate=${live(state.indeterminate)} ?disabled=${blocked || this.selectionResetLocked() || (folder ? !row.selectable : fileBlocked)}
      @change=${event => {
        const current=folder ? this.folderState(row.path) : fileState(),requested=this.rollbackApprovalCheckbox(event,current);
        if (this.blocked || this.pending || this.selectionResetLocked() || (folder ? !row.selectable : fileBlocked)) return;
        if(folder)this.toggleFolder(row.path,current.indeterminate || requested);else this.toggleTrackingFile(row.path,requested);
      }}></vaadin-checkbox>`;
  }
  folderSelectionLists() {
    return html`<div class="folder-selection-lists">
      ${[['Include', this.draft.include], ['Exclude', this.draft.exclude],...(this.config?.exact_file_selection?[['Exact Files Included',this.draft.file_include || []],['Exact Files Excluded',this.draft.file_exclude || []]]:[])].map(([heading, paths]) => html`<section>
        <h3>${heading}</h3>${paths.length ? paths.map(path => html`<code class="folder-path">${path}</code>`) : html`<p>(none)</p>`}
      </section>`)}
    </div>`;
  }
  structureTemplate(blocked) {
    const rootError = this.treeErrors.get('');
    return html`${this.encryptionTemplate(blocked)}<section class="configuration-card tracked-structure-section" aria-labelledby="tracked-structure-heading"><h2 id="tracked-structure-heading">Tracked Structure</h2>${this.copyStatusTemplate()}
      <div class="actions">
        <vaadin-button theme="secondary" data-testid="native-prepare" aria-describedby="native-source-policy-help" ?disabled=${blocked || this.pending || Boolean(this.sourcePreparationOwner) || Boolean(this.config?.save_operation || this.config?.apply_operation)} @click=${() => this.prepareSelectionSource()}>Refresh Git Source</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-refresh-tree" ?disabled=${blocked || this.treeRefreshing || !this.selectionSourceReady()} @click=${() => this.refreshTree()}>Refresh Tree</vaadin-button>
      </div>
      <p id="native-source-policy-help" class="source-policy-help">Refresh Git Source fetches the latest source and its .gitignore policy without writing live Home Assistant files. Ignore rules exclude new untracked additions; files already tracked stay tracked. If source and live ignore rules differ, Preview reports the policy discrepancy. Run Preview again after refreshing.</p>
      <p>Observed sizes include all regular files, including ignored files; 1 KB = 1,024 B. Links are not counted.</p>
      <p>Source: <code>${this.config?.source || 'Refresh Git Source required'}</code></p>
      ${rootError ? html`<p role="alert" class="error">${rootError}</p>` : nothing}
      ${this.selectionSourceReady()?html`<vaadin-grid id="native-folders" data-testid="native-folders" aria-label="Tracked folder structure"
        item-id-path="path" all-rows-visible .items=${this.visibleTreeRows()}>
        <vaadin-grid-column header="Name" flex-grow="1" width="110px"
          .renderer=${this.treeName}></vaadin-grid-column>
        <vaadin-grid-column header="Details" flex-grow="1" width="110px"
          ${columnBodyRenderer(row => html`<span class="muted tree-reason" data-reason-path=${row.path}>${this.treeDetails(row)}</span>`, [this.treeInventory,this.draft,this.dirty,this.localSelectionRevision])}></vaadin-grid-column>
        <vaadin-grid-column header="Size" flex-grow="0" width="90px"
          ${columnBodyRenderer(row => row.kind === 'continuation' ? nothing : html`<span class="tree-reason" data-size-path=${row.path}
            title=${this.treeSizeReason(row)} aria-label=${`${this.treeSize(row)}${this.treeSizeReason(row) ? ' · ' + this.treeSizeReason(row) : ''}`}>${this.treeSize(row)}</span>`, [])}></vaadin-grid-column>
        ${this.localSelectionEnabled() || this.usableEncryptionKey() || this.config?.credential_plaintext_available?html`<vaadin-grid-column header="Encrypt" flex-grow="0" width="85px"
          ${columnBodyRenderer(row => this.encryptionCheckbox(row, blocked), [blocked, this.encryptionStatus, this.encryptionLoad, this.encryptionKeyBusy,this.draft,this.dirty,this.config,this.localSelectionRevision])}></vaadin-grid-column>`:nothing}
        <vaadin-grid-column header="Track" flex-grow="0" width="75px"
          ${columnBodyRenderer(row => this.treeCheckbox(row, blocked), [blocked, this.draft,this.config,this.selectionResetState,this.encryptionIntentUncertain])}></vaadin-grid-column>
      </vaadin-grid>`:html`<p role=${this.sourcePreparation==='failed'?'alert':'status'} data-testid="source-readiness">${this.sourcePreparationError || (this.sourcePreparation==='preparing'?'Preparing current Git source…':'Refresh Git Source before editing selection.')}</p>`}
      <div class="tree-selection-footer" data-testid="tree-selection-footer"><section class="encrypted-files" aria-labelledby="encrypted-files-heading">
        ${this.encryptionFeedback?html`<p role=${['pre_effect','unknown','local_effect','published_recovery_required','rolled_back','not_published'].includes(this.encryptionFeedback.phase)?'alert':'status'} data-testid="encryption-publication-feedback">${['pre_effect','unknown','local_effect','published_recovery_required','rolled_back','not_published'].includes(this.encryptionFeedback.phase)?html`<ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge>`:nothing} ${this.encryptionFeedback.message}</p>`:nothing}
        ${this.encryptionNotice?html`<p role="status">${this.encryptionNotice}</p>`:nothing}
        ${this.encryptionManagementError?html`<p role="alert"><ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${this.encryptionManagementError}</p>`:nothing}<h3 id="encrypted-files-heading">Encrypted</h3>
        ${this.selectionEncryptionRows().length?html`<ul>${this.selectionEncryptionRows().map(row=>html`<li><code>${row.path}</code> — ${this.localSelectionEnabled()?this.localEncryptionLabel(row):row.intention_acknowledged?row.acknowledged_action+'; Status Unavailable':row.encryption_pending?row.intended_encrypt?'Encryption Pending':'Plaintext Pending':row.encrypted?'Encrypted':'Unencrypted'}${row.encryption_eligible===false?html` — ${row.encryption_reason}`:nothing}${this.localSelectionEnabled() && row.encrypted && !this.localEncrypted(row.path) && this.fileSelected(row.path) && !this.localPlaintext.has(row.path)?html` <vaadin-button theme="secondary small" ?disabled=${this.selectionHardBlocked()} @click=${()=>{this.encryptionConfirm={path:row.path,source:this.config?.source,auth:this.encryptionEpoch,status:JSON.stringify(this.encryptionStatus),revision:this.localSelectionRevision};}}>Review Plaintext Warning</vaadin-button>`:nothing}</li>`)}</ul>`:html`<p>No encrypted files.</p>`}
      </section>
      ${this.folderSelectionLists()}
      <p role=${this.selectionResetError?'alert':'status'} data-testid="selection-status">${this.selectionStatus()}</p>
      ${this.error || this.config?.error ? html`<p role="alert" class="error">${this.error || this.config.error}</p>` : nothing}
      </div>
      <div class="selection-actions">
        ${this.localSelectionEnabled()?html`<vaadin-button theme="primary" data-testid="apply-selection" ?disabled=${this.selectionHardBlocked() || !this.dirty || Boolean(this.localSelectionError) || !this.localSelectionBaseline} @click=${()=>this.reviewLocalSelection()}>Apply Selection Changes</vaadin-button><vaadin-button theme="secondary" data-testid="revert-selection" ?disabled=${!this.canRevertSelection()} @click=${()=>this.revertLocalSelection()}>Revert Selection Changes</vaadin-button>`:html`        <vaadin-button theme="secondary" data-testid="apply-encryption" ?disabled=${this.selectionHardBlocked() || this.dirty || this.scopeDirty || this.encryptionLoad!=='loaded' || this.encryptionIntentUncertain || !(this.encryptionStatus?.files || []).some(row=>row.encryption_pending)} @click=${()=>this.reviewEncryption()}>Apply Selected Encryption</vaadin-button>
        <vaadin-button theme="secondary" data-testid="revert-selection" ?disabled=${!this.canRevertSelection()} @click=${()=>this.revertSelectionChanges()}>Revert Selection Changes</vaadin-button>
        <vaadin-button theme="secondary" data-testid="native-confirm" ?disabled=${this.selectionHardBlocked() || this.encryptionIntentUncertain || (!this.dirty && this.config?.confirmed)} @click=${()=>{this.confirmOpen=true;}}>Confirm Selection Changes</vaadin-button>
        ${this.encryptionManagementError || this.selectionResetError || ['uncertain','error'].includes(this.selectionResetState)?html`<vaadin-button theme="secondary" data-testid="reload-selection-status" ?disabled=${this.selectionHardBlocked()} @click=${()=>this.encryptionAction('status',undefined,false,false,true)}>Reload Encryption Status</vaadin-button>`:nothing}`}
      </div>
      ${this.saveTemplate(this.blocked || this.pending)}
      ${this.localSelectionEnabled()?nothing:html`<vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary" class="folder-selection-dialog" .accessibleDescriptionRef=${'folder-selection-description'} .opened=${this.confirmOpen && !blocked} header="Confirm Tracking Selection" confirm-text="Confirm Selection Changes" cancel-button-visible @confirm=${() => this.act('native_confirm_selection')} @cancel=${() => {this.confirmOpen = false;}}>
        <div class="folder-selection-content" role="region" aria-label="Tracking selection paths" tabindex="0">${this.folderSelectionLists()}<p id="folder-selection-description">This stores tracking selection only. Git additions and removals require a reviewed [Commit]; live files are preserved.</p></div>
      </vaadin-confirm-dialog>`}</section>`;
  }
  render() {
    const blocked = this.blocked || this.pending || this.scopeDirty;
    if (this.mode === 'structure') return html`${this.discardTemplate()}${this.structureTemplate(this.blocked || this.pending)}`;
    if (this.mode === 'history') return nothing;
    const files = this.result?.patches || [];
    const diffFiles = files.filter(row => this.contentCapable(row));
    const expandable = diffFiles.length > 0 || this.changeTreeRows().some(node => node.children.size > 0);
    const allUnwrapped = diffFiles.length > 0 && diffFiles.every(row => this.unwrappedFiles.has(row.path));
    return html`${this.discardTemplate()}<div class="candidate-title"><h2>Changes</h2><span>${this.result?.intent==='apply'?'Git → HA':'HA → Git'}</span></div>
      ${this.pending && !this.result ? html`<p role="status">Working…</p>` : nothing}
      ${this.error ? html`<p role="alert" class="error">${this.error}</p>` : nothing}
      ${this.result ? html`<section data-testid="native-result">
        ${this.copyStatusTemplate()}
        ${files.length ? html`${this.fileRows()}` : html`<p>No confirmed changes found.</p>`}
      </section>` : nothing}
      ${this.saveTemplate(blocked)}${this.applyTemplate(blocked)}`;
  }
}
customElements.define('ha-ops-native-preview', HaOpsNativePreview);

let fixtureFilePreview=false;
class HaOpsApp extends LitElement {
  static properties = {
    selectionResetUncertain:{state:true}, encryptionBusy: {state:true},
    connection: { type: String },
    revision: { type: Number },
    state: { type: Object },
    view: { type: Object },
    confirmOpen: { type: Boolean },
    confirmMessage: { type: String },
    clientVersion: { type: String },
    backendVersion: { type: String },
    versionMismatchOpen: { type: Boolean },
    acceptedCommandId: { type: String },
    uncertainCommandId: { type: String },
    clientError: { type: String },
    rollbackReceipt: {attribute:false},
    scopeDirty: {state:true},
  };

  static styles = css`
    :host { display: contents; }
    vaadin-confirm-dialog.version-mismatch {
      --vaadin-confirm-dialog-width: min(420px, calc(100vw - 32px));
      --vaadin-confirm-dialog-max-width: calc(100vw - 32px);
    }
    vaadin-confirm-dialog.version-mismatch::part(backdrop) {
      background: rgba(0, 0, 0, 0.33);
    }
  `;

  constructor() {
    super();
    this.encryptionBusy=false;this.selectionResetUncertain=false;
    this.addEventListener?.('selection-reset-uncertain',event=>{this.selectionResetUncertain=Boolean(event.detail);});
    this.addEventListener?.('encryption-busy',event=>{this.encryptionBusy=Boolean(event.detail);});
    this.addEventListener?.('encryption-enabled',()=>{this.encryptionEnabled=true;});
    this.connection = "connecting";
    this.revision = 0;
    this.state = {};
    this.view = {};
    this.confirmOpen = false;
    this.confirmMessage = "";
    this.clientVersion = knownVersion(window.__HA_OPS_BOOT_VERSION__) ? String(window.__HA_OPS_BOOT_VERSION__) : null;
    this.backendVersion = this.clientVersion;
    this.acknowledgedBackendVersion = null;
    this.versionMismatchOpen = false;
    this.socket = null;
    this.pending = new Map();
    this.nextRequestId = 1;
    this.reconnectTimer = null;
    this.httpPollTimer = null;
    this.reconnectStableTimer = null;
    this.reconnectDelayMs = 1200;
    this.replayPending = true;
    this.queuedFrames = [];
    this.shouldReconnect = false;
    this.acceptedCommandId = null;
    this.uncertainCommandId = null;
    this.commandIntent = null;
    this.rollbackRequest = null;
    this.rollbackReceipt = null;
    this.clientError = "";
    this.cleanupCheck = null; this.cleanupOutcome = "";
  }

  connectedCallback() {
    super.connectedCallback();
    this.directMode = window.haOpsDirect === true;
    this.shouldReconnect = true;
    this.connect();
    if (window.__HA_OPS_ENABLE_TEST_HOOKS__ === true) window.__haOpsTestCloseWs = () => this.socket?.close();
  }

  disconnectedCallback() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.httpPollTimer) clearTimeout(this.httpPollTimer);
    if (this.reconnectStableTimer) clearTimeout(this.reconnectStableTimer);
    this.cancelCleanupScroll(); this.cleanupCheck = null; this.cleanupOutcome = "";
    this.shouldReconnect = false;
    this.httpReadEpoch=(this.httpReadEpoch || 0)+1;
    this.httpReadController?.abort();
    this.rollbackRequest?.resolveJournal?.({observerDetached:true});
    this.forgetCommandIntent();
    if (this.socket) this.socket.close();
    super.disconnectedCallback();
  }

  createRenderRoot() { return this; }

  updated() {
    this.reconcileCleanupCheck();
    if (!this.resizeObserver) this.observeLayout();
  }

  cleanupIdentity() {
    const s = this.state;
    return JSON.stringify([s.last_deleted_devices_fingerprint,s.last_deleted_devices_generated_at,s.last_deleted_devices_command_id]);
  }
  cancelCleanupScroll() { clearTimeout(this.cleanupScrollTimer); this.cleanupScrollTimer = null; }
  cleanupBusy() {
    return this.state.last_status === 'running' && ['deleted_devices_preview','deleted_devices_delete'].includes(this.state.last_action)
      || Object.values(this.state.command_records || {}).some(row => ['deleted_devices_preview','deleted_devices_delete'].includes(row.command) && ['accepted','running','failed_unknown'].includes(row.status));
  }
  cleanupCurrent(check) {
    return this.cleanupCheck === check && this.isConnected !== false && ['connected','http'].includes(this.connection)
      && !this.cleanupBusy() && !this.state.deleted_devices_pending_confirmation && check.identity === this.cleanupIdentity()
      && this.state.last_deleted_devices_command_id === check.id
      && this.state.command_records?.[check.id]?.status === 'terminal' && this.state.command_records[check.id].result?.ok === true;
  }
  reconcileCleanupCheck() {
    const check = this.cleanupCheck;
    if (!check) return;
    const record = this.state.command_records?.[check.id];
    const deletingCurrent = check.identity === this.cleanupIdentity() && (
      this.commandIntent?.command === 'deleted_devices_delete'
      || this.state.last_action === 'deleted_devices_delete' && this.cleanupBusy()
      || Object.values(this.state.command_records || {}).some(row => row.command === 'deleted_devices_delete'
        && ['accepted', 'running', 'failed_unknown'].includes(row.status))
    );
    if (check.identity && !this.cleanupCurrent(check) && !deletingCurrent) {
      this.cancelCleanupScroll(); this.cleanupCheck = null; this.cleanupOutcome = ''; this.requestUpdate(); return;
    }
    if (!record || record.command_id !== check.id || record.command !== 'deleted_devices_preview') return;
    if (record.status === 'failed_unknown' || record.status === 'terminal' && record.result?.ok !== true) {
      this.cancelCleanupScroll();
      if (this.cleanupOutcome !== 'Check failed. Run Check again.') { this.cleanupOutcome = 'Check failed. Run Check again.'; this.requestUpdate(); }
      check.failed = true; return;
    }
    if (record.status !== 'terminal' || check.failed) return;
    if (this.state.last_deleted_devices_command_id !== check.id || !this.state.last_deleted_devices_fingerprint || !this.state.last_deleted_devices_generated_at) {
      this.cancelCleanupScroll(); this.cleanupCheck = null; this.cleanupOutcome = ''; this.requestUpdate(); return;
    }
    const count = this.state.last_deleted_devices_count;
    if (!Number.isSafeInteger(count) || count < 0) return;
    check.identity = this.cleanupIdentity();
    const text = count ? 'See findings below…' : 'No deleted devices or entities found';
    if (this.cleanupOutcome !== text) { this.cleanupOutcome = text; this.requestUpdate(); }
    if (!count || check.scheduled || !this.cleanupCurrent(check)) return;
    check.scheduled = true;
    Promise.resolve(this.updateComplete).then(() => {
      if (!this.cleanupCurrent(check)) return;
      this.cleanupScrollTimer = setTimeout(() => {
        this.cleanupScrollTimer = null;
        if (!this.cleanupCurrent(check) || !this.state.last_deleted_devices_count) return;
        this.querySelector('[data-testid="deleted-devices-preview-section"]')?.scrollIntoView({block:'start',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      }, 500);
    });
  }
  actionButton(command, label, { disabled = false, confirm = "", payload = {}, theme = "secondary" } = {}) {
    return html`<vaadin-button theme=${theme} ?disabled=${disabled || Boolean(this.directMode && !DIRECT_RECOVERY.has(command))}
      @click=${() => this.issue(command, payload, confirm)}>${label}</vaadin-button>`;
  }

  issue(command, payload = {}, confirmation = "") {
    if (confirmation) {
      this.confirmCommand = { command, payload };
      this.confirmMessage = confirmation;
      this.confirmOpen = true;
      return;
    }
    const action = new URL(command.replaceAll("_", "-"), baseUrl()).href;
    this.dispatchCommand(command, action, payload).catch((error) => this.handleCommandError(error));
  }

  mutationBlocked() {
    return Boolean(this.commandIntent || this.acceptedCommandId || this.uncertainCommandId) || this.replayPending || !["connected", "http"].includes(this.connection)
      || this.isRunning() || Boolean(this.state.active_operation)
      || Boolean(this.state.deleted_devices_recovery_phase && this.state.deleted_devices_recovery_phase !== "none")
      || Boolean(this.state.docker_build_cache_prune_fence);
  }

  gitAccessBlocked() {
    return this.directMode || this.mutationBlocked() || Boolean(this.state.deleted_devices_pending_confirmation)
      || this.versionMismatchOpen;
  }

  renderGitAccess() {
    const access = this.view.git_access || {};
    const mode = access.mode || "none";
    const status = mode === "manual" ? "notice.git_auth_manual"
      : mode === "generated" ? "notice.git_auth_generated" : "notice.git_auth_no_key";
    const hint = !access.uses_ssh ? "notice.git_auth_non_ssh"
      : mode === "none" ? "notice.git_auth_ssh_hint" : "";
    return html`<section ?inert=${fixtureFilePreview} class="card wide" data-testid="git-access-section">
      <h2>${t("heading.git_access")}</h2>
      <p>${t(status)}</p>
      ${hint ? html`<p>${t(hint)}</p>` : nothing}
      <div class="actions"><div class="action-row">${this.actionButton("generate_key",
        t(mode === "generated" ? "action.regenerate_deploy_key" : "action.generate_deploy_key"),
        { disabled: this.gitAccessBlocked() })}</div></div>
      ${mode === "generated" ? html`<p>${t("notice.git_auth_generated_hint")}</p>
        <pre>${access.public_key || ""}</pre>` : nothing}
    </section>`;
  }

  guardNativeDiscard = (descriptor,perform,valid) => {
    const changes=this.querySelector('[data-testid="change-list"]');
    return changes ? changes.requestVoluntaryDiscard(descriptor,null,perform,valid) : valid()?perform():false;
  };

  runNative = async (command, payload, source,issue) => {
    const invalidating = ['native_prepare', 'native_confirm_selection', 'native_preview', 'native_review_save',
      'native_review_apply', 'native_history', 'native_history_diff', 'native_review_restore'];
    if (invalidating.includes(command)) {
      for (const panel of this.querySelectorAll('ha-ops-native-preview')) {
        if (panel.mode !== source) panel.invalidateReview();
      }
    }
    const value = await this.dispatchCommand(command, new URL(command.replaceAll("_", "-"), baseUrl()).href, payload,issue?intent=>{issue.operationId=intent.id;issue.generation=intent.generation;}:undefined);
    if (value?.view) this.applyBaseline(value);
    await this.updateComplete;
    return value;
  };

  startDirectionalPreview(direction) {
    const native = this.view.native;
    if (this.scopeDirty || this.selectionResetUncertain || !native?.prepared || !native?.confirmed || this.directMode
        || this.state.deleted_devices_pending_confirmation || this.mutationBlocked()) return;
    this.querySelector('[data-testid="change-list"]')?.act('native_preview', {direction});
  }

  nativeStorageRecoveryOwnsPanel() {
    const operation=this.state?.active_operation, native=this.view?.native?.apply_operation;
    return Boolean(operation?.command==='native_apply' && operation?.phase==='recovery_required'
      && native?.storage===true && native?.phase==='recovery_required' && native?.operation_id===operation.command_id);
  }

  render() {
    if (!Object.keys(this.view || {}).length) {
      return html`<main><section ?inert=${fixtureFilePreview} class="card wide" role="status"><h1>HA Ops</h1><p>${this.clientError || "Loading…"}</p></section></main>`;
    }
    const blocked = this.mutationBlocked();
    const pending = Boolean(this.state.deleted_devices_pending_confirmation);
    const controlsBlocked = blocked || pending || this.directMode || this.encryptionBusy;
    const status = pending ? "pending decision" : this.state.last_status || "idle";
    const displayedStatus = this.connection === "unknown" ? "unknown" : status === "success" ? TEXT.statusDone || "done" : status;
    const native = this.view.native;
    const previewWarning = [
      !native?.prepared ? 'Refresh Git Source.' : '',
      !native?.confirmed || this.scopeDirty ? 'Confirm Selection Changes in Tracked Structure.' : '',
      this.selectionResetUncertain?'Confirm the Revert outcome in Tracked Structure.':'',
    ].filter(Boolean).join(' ');
    const previewDisabled = controlsBlocked || Boolean(previewWarning);
    return html`
      <main>
        <div class="top-grid">
          <section ?inert=${fixtureFilePreview} class="card control-card">
            <div class="title-row"><h1>${t("title.site")}</h1><div class="header-badges">
              <ha-ops-status-badge .severity=${status} .label=${displayedStatus} data-status-code=${status} data-connection-state=${this.connection} data-testid="status-badge"></ha-ops-status-badge>
              <ha-ops-status-badge severity="version" .label=${this.backendVersion || ""} data-testid="version-badge"></ha-ops-status-badge>
            </div></div>
            <p>Review and publish selected changes with the native Git workflow.</p>
            <dl>
              <dt>${t("field.branch")}</dt><dd><code>${this.view.branch || ""}</code></dd>
              <dt>${t("field.auth_mode")}</dt><dd>${this.view.auth_mode || ""}</dd>
              <dt>${t("field.last_run")}</dt><dd>${this.view.display_times?.last_run_at || this.state.last_run_at || ""}</dd>
            </dl>
            <p id="client-status" class="client-status" role="status">${this.clientError}</p>
            <div class="actions">
              <section ?inert=${fixtureFilePreview} class="action-section"><h2>HA to Git</h2><div class="action-row">
                <vaadin-button theme="secondary" data-testid="native-preview-save" ?disabled=${previewDisabled}
                  aria-describedby=${previewWarning ? 'native-preview-warning' : nothing} @click=${() => this.startDirectionalPreview('save')}>Preview HA to Git</vaadin-button>
              </div></section>
              <section ?inert=${fixtureFilePreview} class="action-section"><h2>Git to HA</h2><div class="action-row">
                <vaadin-button theme="secondary" data-testid="native-preview-apply" ?disabled=${previewDisabled}
                  aria-describedby=${previewWarning ? 'native-preview-warning' : nothing} @click=${() => this.startDirectionalPreview('apply')}>Preview Git to HA</vaadin-button>
              </div></section>
              ${previewWarning ? html`<p id="native-preview-warning" data-testid="native-preview-warning" role="status">
                <ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${previewWarning}
              </p>` : nothing}
              <section ?inert=${fixtureFilePreview} class="action-section"><h2>${t("heading.disk_usage")}</h2><div class="action-row">
                ${this.actionButton("disk_usage", t("action.check_disk_usage"), { disabled: controlsBlocked })}
                ${this.actionButton("docker_build_cache_prune", t("action.clear_docker_build_cache"), {
                  disabled: controlsBlocked || !this.view.docker_build_cache?.available,
                  confirm: t("confirm.docker_build_cache_prune"),
                })}
              </div></section>
              ${!this.view.docker_build_cache?.available ? html`<p class="muted" role="status">${this.view.docker_build_cache?.reason || ""} ${this.view.docker_build_cache?.remedy || ""}</p>`
                : this.state.docker_build_cache_prune_fence ? html`<p class="muted" role="status">${t("docker_prune.disabled.fence")}</p>` : nothing}
              <section ?inert=${fixtureFilePreview} class="action-section"><h2>${t("heading.deleted_devices")}</h2>
                <p class="action-hint" data-testid="cleanup-records-help">Home Assistant keeps registry records of removed devices and entities. Check finds these records for review before cleanup.</p>
                <div class="action-row cleanup-check-row">
                ${this.actionButton("deleted_devices_preview", t("action.check_deleted_devices"), { disabled: controlsBlocked })}
                ${this.cleanupOutcome ? html`<span role="status" data-testid="cleanup-check-outcome">${this.cleanupOutcome}</span>` : nothing}
              </div></section>
              <section ?inert=${fixtureFilePreview} class="action-section"><h2>${t("heading.retained_devices")}</h2>
                <p class="action-hint" data-testid="retained-devices-help">MQTT can retain discovery messages for devices that are no longer present. Check finds these messages for review before cleanup.</p>
                <div class="action-row">
                ${this.actionButton("retained_devices_preview", t("action.check_retained_devices"), { disabled: controlsBlocked })}
              </div></section>
            </div>
          </section>
          <section ?inert=${fixtureFilePreview} class="card details-card"><div class="details-header"><h2>${t("heading.log")}</h2></div>
            <ha-ops-log .plainReport=${this.state.action_plain_report} .clearedPlainReports=${this.state.action_plain_cleared || []} .lineAction=${this.state.last_action} .actionEvents=${this.state.action_events || []} .historyEvicted=${this.state.action_events_evicted || 0} .stdoutDropped=${this.state.action_stdout_dropped || 0} .displayEpoch=${this.state.action_display_epoch || 0} .writeWarnings=${this.view.native_live_write_warnings || []} .journal=${native?.apply_operation?.journal || native?.apply_status?.journal || []}
              .operation=${native?.apply_operation} .applyOutcome=${native?.apply_status} .connection=${this.connection} .csrf=${this.directCsrf}
              .previewLog=${this.state.last_action === 'native_preview'}
              .lineContext=${JSON.stringify([this.state.last_action, this.state.last_run_at])} .lines=${[...(this.state.last_details || []),
                ...((this.state.last_message && this.state.last_details?.at(-1) !== this.state.last_message)
                  ? [this.state.last_message] : [])]} .status=${this.state.last_status || "idle"}></ha-ops-log>
          </section>
        </div>
        ${fixtureFilePreview ? html`<ha-ops-cm6-files .base=${baseUrl()}></ha-ops-cm6-files>` : html`<ha-ops-native-preview mode="changes" data-testid="change-list" .refreshState=${()=>this.loadHttpBaseline()}
          .rollbackReceipt=${this.rollbackReceipt} .backendVersion=${this.backendVersion} .config=${native}
          .guardDiscard=${this.guardNativeDiscard} .scopeDirty=${this.scopeDirty || this.selectionResetUncertain} .blocked=${controlsBlocked} .connection=${this.connection} .runCommand=${(command, payload) => this.runNative(command, payload, 'changes')}></ha-ops-native-preview>`}
        ${this.state.active_operation?.phase === "recovery_required" && !this.nativeStorageRecoveryOwnsPanel() ? html`
          <section ?inert=${fixtureFilePreview} class="card wide" role="alert" data-testid="operation-recovery">
            <h2>${t("heading.manual_recovery")}</h2>
            <p>${t("notice.operation_uncertain").replace("{command}", this.state.active_operation.command || "Operation")}</p>
            <p>${this.state.active_operation.evidence?.guidance || this.state.active_operation.message || t("notice.inspect_affected_state")}</p>
            ${this.state.active_operation.evidence?.kind ? html`<p>${t("recovery.observed_kind", { kind: this.state.active_operation.evidence.kind.replaceAll("_", " ") })}</p>` : nothing}
            ${Number.isInteger(this.state.active_operation.evidence?.observed_path_count) ? html`
              <p>${t("recovery.observed_paths", { count: this.state.active_operation.evidence.observed_path_count })}</p>` : nothing}
            ${typeof this.state.active_operation.evidence?.refs_match_pre === "boolean" ? html`
              <p>${t("recovery.pre_refs_match", { value: t(this.state.active_operation.evidence.refs_match_pre ? "text.yes" : "text.no") })}</p>` : nothing}
            ${this.state.active_operation.evidence?.optional_snapshot_recorded ? html`
              <p>${t("recovery.snapshot_available", { value: t(this.state.active_operation.evidence.optional_snapshot_available ? "text.yes" : "text.no") })}</p>` : nothing}
            ${this.state.active_operation.evidence?.affected_targets?.length ? html`
              <p>${t("label.affected_targets").replace("{targets}", this.state.active_operation.evidence.affected_targets.join(", "))}</p>` : nothing}
          </section>` : nothing}
        ${this.view.docker_prune_recovery && this.view.docker_prune_recovery.kind !== "idle" ? html`
          <section ?inert=${fixtureFilePreview} class="card wide" role="alert" data-testid="docker-prune-recovery">
            <h2>${t("heading.disk_usage")}</h2>
            <p>${this.view.docker_prune_recovery?.kind === "corrupt"
              ? t("message.docker_prune_ambiguity_corrupt")
              : this.view.docker_prune_recovery?.phase === "accepted"
                ? t("message.docker_prune_phase_accepted")
                : this.view.docker_prune_recovery?.phase === "dispatching"
                  ? t("message.docker_prune_phase_dispatching")
                  : t("message.docker_prune_ambiguity_valid")}</p>
            ${this.view.docker_prune_recovery?.phase === "resolution_required" ? this.actionButton(
              "docker_build_cache_prune_resolve", t("action.acknowledge_docker_prune"), {
                disabled: this.directMode || Boolean(this.acceptedCommandId || this.uncertainCommandId || this.replayPending)
                  || !["connected", "http"].includes(this.connection),
                payload: this.view.docker_prune_recovery.kind === "corrupt"
                  ? { mode: "corrupt", recovery_token: this.view.docker_prune_recovery.recovery_token }
                  : { mode: "operation", operation_id: this.view.docker_prune_recovery.operation_id },
              },
            ) : nothing}
          </section>` : nothing}
        <div ?inert=${fixtureFilePreview} id="reactive-previews" data-testid="reactive-previews">${this.previewTemplate()}</div>
        ${this.renderGitAccess()}
        <section ?inert=${fixtureFilePreview} class="card wide"><h2>Direct HTTPS recovery</h2>
          ${this.directMode ? html`<p>Recovery transport only. Normal Git and tool actions are disabled. Reload obtains a fresh protected session; commands never replay.</p>` : html`<p>${this.view.direct_access?.message || 'Previously authorized browsers can use configured HTTPS recovery while Core is unavailable.'}</p><vaadin-button theme="secondary" data-testid="direct-allow-browser" ?disabled=${!this.view.direct_access?.available || this.directBusy} @click=${this.allowDirectBrowser}>Allow this browser</vaadin-button>`}
        </section>
        ${!this.directMode ? html`<ha-ops-native-preview ?inert=${fixtureFilePreview} mode="structure" data-testid="tracked-structure"
          .guardDiscard=${this.guardNativeDiscard} .previewEvidence=${()=>Boolean(this.querySelector('[data-testid="change-list"]')?.result)} .backendVersion=${this.backendVersion} .config=${native} .blocked=${controlsBlocked}
          .draftChanged=${dirty => {this.scopeDirty = dirty;}}
          .connection=${this.connection} .selectionRoute=${JSON.stringify([this.view.branch,this.state.operation_generation,this.backendVersion])} .runCommand=${(command, payload,issue) => this.runNative(command, payload, 'structure',issue)}></ha-ops-native-preview>` : nothing}
      </main>
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary"
        .opened=${this.confirmOpen}
        .message=${this.confirmMessage}
        .confirmText=${TEXT.confirm}
        cancel-button-visible
        @confirm=${this.confirmMutation}
        @cancel=${() => { this.confirmOpen = false; this.confirmCommand = null; }}
      ></vaadin-confirm-dialog>
      <vaadin-confirm-dialog confirm-theme="primary" cancel-theme="secondary" reject-theme="secondary"
        class="version-mismatch"
        .opened=${this.versionMismatchOpen}
        .header=${TEXT.versionMismatchTitle || "New HA Ops Version Available"}
        .message=${this.versionMismatchMessage()}
        .confirmText=${TEXT.reloadHaOps || "Reload HA Ops"}
        reject-button-visible
        @confirm=${this.reloadHaOps}
        @cancel=${this.acknowledgeVersionMismatch}
      >
        <vaadin-button
          slot="reject-button"
          class="version-mismatch-ack"
          theme="secondary"
          @click=${this.acknowledgeVersionMismatch}
        >
          ${TEXT.acknowledgeRisksContinue || "Acknowledge Risks & Continue"}
        </vaadin-button>
      </vaadin-confirm-dialog>
    `;
  }

  observeLayout() {
    const controls = this.querySelector(".control-card");
    const details = this.querySelector(".details-card");
    if (!controls || !details) return;
    const sync = () => {
      const sameRow = Math.abs(controls.getBoundingClientRect().top - details.getBoundingClientRect().top) < 2;
      if (sameRow) details.style.setProperty("--details-card-height", `${controls.getBoundingClientRect().height}px`);
      else details.style.removeProperty("--details-card-height");
    };
    this.resizeObserver = new ResizeObserver(sync);
    this.resizeObserver.observe(controls);
    window.addEventListener("resize", sync);
    sync();
  }

  confirmMutation = () => {
    const command = this.confirmCommand;
    this.confirmOpen = false;
    this.confirmCommand = null;
    if (command) this.issue(command.command, command.payload);
  };

  async allowDirectBrowser() {
    this.directBusy = true; this.requestUpdate();
    // Open synchronously from this explicit gesture, outside the HA iframe.
    let target;
    try {
      target = window.open('about:blank', '_blank');
      if (!target) throw Error('Popup blocked');
      target.opener = null;
      const policy = target.document.createElement('meta'); policy.name='referrer'; policy.content='no-referrer'; target.document.head.append(policy);
    } catch (error) {
      if (target && !target.closed) target.close();
      this.clientError = 'Allow popups, then explicitly allow this browser again.'; this.directBusy=false; this.requestUpdate(); return;
    }
    try {
      const setup = await fetch(new URL('api/direct-access/setup', baseUrl()), {cache:'no-store'});
      const challenge = await setup.json(); if (!setup.ok || !challenge.ok) throw Error(challenge.message || 'HTTPS recovery unavailable.');
      const response = await fetch(new URL('api/direct-access/allow', baseUrl()), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nonce:challenge.nonce,address:challenge.origin})});
      const value = await response.json(); if (!response.ok || !value.ok) throw Error(value.message || 'Browser authorization refused.');
      if (target.closed) throw Error('The recovery window was closed; explicitly allow this browser again.');
      target.location.replace(value.url);
    } catch (error) { target.close(); this.clientError = error.message; }
    finally { this.directBusy = false; this.requestUpdate(); }
  }

  async dispatchCommand(command, action, payload = {},issued) {
    if (this.directMode && !DIRECT_RECOVERY.has(command)) throw new Error("Direct HTTPS permits existing recovery only.");
    // Fence synchronously, before a response or Lit's disabled rendering can arrive.
    if (this.commandIntent
      || (command === "generate_key" && this.gitAccessBlocked())) return;
    const envelope = {
      command_id: uuid(),
      command,
      generation: Number(this.state.operation_generation || 0),
      payload: structuredClone(payload),
    };
    const intent = { id: envelope.command_id, generation:envelope.generation, command, sent: false, recordSeen: false };
    if (command==='native_rollback_apply') {
      intent.ownerId=payload.operation_id;
      intent.journalPromise=new Promise(resolve=>{intent.resolveJournal=resolve;});
      this.rollbackRequest=intent;this.updateRollbackReceipt();
    }
    this.commandIntent = intent;
    if (command === "deleted_devices_preview") { this.cancelCleanupScroll(); this.cleanupCheck = {id:intent.id}; this.cleanupOutcome = ""; }
    if (command === "deleted_devices_delete") this.cancelCleanupScroll();
    this.requestUpdate();
    let rejected = false;
    try {
      issued?.(intent);
      const socket = this.socket;
      // Supervisor ingress limits WS messages to 16 MiB. Select HTTP before
      // sending large display commands; never replay a sent command.
      const largeDisplay = command === "native_prepare" || command === "native_preview" || command === "native_review_apply" || command === "native_review_save"
        || (command.startsWith("native_") && Boolean(this.encryptionEnabled || this.view?.native?.encryption_enabled));
      if (!largeDisplay && WS_COMMANDS.has(command) && socket && socket.readyState === window.WebSocket.OPEN && !this.replayPending) {
        const id = String(this.nextRequestId++);
        const result = new Promise((resolve, reject) => this.pending.set(id, { resolve, reject, sent: false, commandId: envelope.command_id }));
        const entry = this.pending.get(id);
        socket.send(JSON.stringify({ id, ...envelope }));
        intent.sent = true;
        entry.sent = true;
        const response = await this.waitForRollbackJournal(intent,result);
        if(response.observerDetached)return response;
        if(this.provenRollbackRefusal(intent,response,response.status))intent.definitiveRefusal=response.message;
        if (!response.ok) { rejected = true; const error=new Error(response.message || "Command rejected");error.encryptionFeedback=response.encryption_feedback;throw error; }
        if (this.commandIntent === intent) this.acceptedCommandId = envelope.command_id;
        this.reconcileAcceptedCommand();
        this.requestUpdate();
        if (TERMINAL_STATE_SYNC_COMMANDS.has(command)) await this.pollCommandState(envelope.command_id);
        return response;
      }
      if (!largeDisplay && WS_COMMANDS.has(command) && socket && socket.readyState !== window.WebSocket?.CLOSED) {
        throw new Error("Connection state is unknown; the command was not retried.");
      }
      intent.sent = true;
      let responseStatus;
      const transport = fetch(action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "fetch", ...(this.directMode ? {"X-CSRF-Token":this.directCsrf || ""} : {}) },
        body: JSON.stringify(envelope),
      }).then(async response=>{responseStatus=response.status;if([401,403].includes(response.status))globalThis.dispatchEvent?.(new CustomEvent('ha-ops-encryption-lock'));const value=await response.json();return response.ok ? value : {...value,ok:false};});
      const resultPayload = await this.waitForRollbackJournal(intent,transport);
      if(resultPayload.observerDetached)return resultPayload;
      if(this.provenRollbackRefusal(intent,resultPayload,responseStatus))intent.definitiveRefusal=resultPayload.message;
      if (!resultPayload.ok) { rejected = true; const error=new Error(resultPayload.message || "Command rejected");error.encryptionFeedback=resultPayload.encryption_feedback;throw error; }
      if (this.commandIntent === intent) this.acceptedCommandId = envelope.command_id;
      this.reconcileAcceptedCommand();
      this.requestUpdate();
      if (command!=='native_rollback_apply' && !resultPayload.journal_receipt) await this.pollHttpCommand(envelope.command_id);
      return resultPayload;
    } catch (error) {
      if (command === "deleted_devices_preview" && this.cleanupCheck?.id === intent.id) { this.cancelCleanupScroll(); this.cleanupCheck.failed = true; this.cleanupOutcome = "Check failed. Run Check again."; this.requestUpdate(); }
      const ownsIntent = this.commandIntent === intent;
      if (command==='native_rollback_apply' && intent.sent) {
        const receipt=nativeRollbackReceipt(this.state,this.view.native,intent);
        if (receipt?.settled) return this.rollbackJournalResult(receipt);
        intent.transportError=error.message;
        if (intent.definitiveRefusal && !Object.hasOwn(this.state.command_records || {},intent.id)) {
          const refused=this.updateRollbackReceipt();
          if (refused?.settled)return this.rollbackJournalResult(refused);
        }
        // A sent request remains fenced without exact terminal/refusal proof.
        // In particular, 5xx, malformed acknowledgements and contradictory
        // accepted/unknown records must never reach generic rejection cleanup.
        if(this.rollbackRequest===intent) {
          this.uncertainCommandId=intent.id;
          this.scheduleHttpPoll(0);
        }
        throw error;
      }
      if (!intent.sent || rejected) {
        if(!intent.sent && this.rollbackRequest===intent) {this.rollbackRequest=null;this.updateRollbackReceipt();}
        // A definitive refusal also settles exact fences retained after lifecycle cleanup.
        // The response cannot settle a newer intent or any authoritative operation gate.
        if (ownsIntent) this.commandIntent = null;
        if (this.acceptedCommandId === intent.id) this.acceptedCommandId = null;
        if (this.uncertainCommandId === intent.id) this.uncertainCommandId = null;
        this.reconcileAcceptedCommand();
        this.requestUpdate();
      } else if (ownsIntent) {
        this.uncertainCommandId = intent.id;
        this.reconcileAcceptedCommand();
        this.requestUpdate();
      }
      throw error;
    }
  }

  provenRollbackRefusal(intent,value,status) {
    if(intent.command!=='native_rollback_apply' || status!==409 || value?.status!==409 || value?.ok!==false || value.schema_version!==1
        || typeof value.message!=='string' || !value.message.trim())return false;
    const proof=value.unclaimed_rollback, state=value.state;
    return Boolean(proof && Object.keys(proof).sort().join(',')==='command,command_id,generation,operation_id,state_revision'
      && Number.isSafeInteger(proof.generation) && proof.generation>=0
      && proof.command==='native_rollback_apply' && proof.command_id===intent.id && proof.operation_id===intent.ownerId && proof.generation===intent.generation
      && Number.isSafeInteger(proof.state_revision) && proof.state_revision>=0 && proof.state_revision===state?.state_revision
      && state?.command_records && typeof state.command_records==='object' && !Array.isArray(state.command_records)
      && !Object.hasOwn(state.command_records,intent.id) && !Object.hasOwn(this.state.command_records || {},intent.id));
  }

  rollbackJournalResult(receipt) {
    return {ok:receipt.kind==='completed',message:receipt.message,native_result:{message:receipt.message},journal_receipt:receipt};
  }

  updateRollbackReceipt() {
    const request=this.rollbackRequest;
    this.rollbackReceipt=nativeRollbackReceipt(this.state,this.view.native,request);
    if (request?.definitiveRefusal && !Object.hasOwn(this.state.command_records || {},request.id) && this.rollbackReceipt?.kind==='unknown')
      this.rollbackReceipt={commandId:request.id,ownerId:request.ownerId,kind:'failed',message:request.definitiveRefusal,settled:true};
    const currentOwner=(this.state.active_operation?.command==='native_apply' ? this.state.active_operation.command_id : this.view.native?.apply_operation?.operation_id) || this.view.native?.apply_status?.command_id;
    if(request && currentOwner && currentOwner!==request.ownerId)request.superseded=true;
    const receipt=this.rollbackReceipt;
    if(request && receipt && !receipt.settled && Object.hasOwn(this.state.command_records || {},request.id)) {
      request.definitiveRefusal=null;request.observationSettled=false;
      if(request.sent && !request.superseded)this.acceptedCommandId=request.id;
    }
    if (request && receipt?.settled && receipt.commandId===request.id && receipt.ownerId===request.ownerId) {
      request.observationSettled=true;
      if (this.commandIntent===request)this.commandIntent=null;
      if(this.acceptedCommandId===request.id)this.acceptedCommandId=null;
      if(this.uncertainCommandId===request.id)this.uncertainCommandId=null;
      if(!this.httpAuthorizationFailed && (this.clientError===request.transportError || this.clientError===this.rollbackObservationError))this.clientError='';
      request.resolveJournal?.(this.rollbackJournalResult(receipt));
    }
    return receipt;
  }

  waitForRollbackJournal(intent,transport) {
    if (intent.command!=='native_rollback_apply') return transport;
    this.scheduleHttpPoll(0);
    return Promise.race([transport,intent.journalPromise]);
  }

  async pollHttpCommand(commandId) {
    await this.pollCommandState(commandId);
    if (!this.socket || this.socket.readyState !== window.WebSocket.OPEN) this.setConnection("http");
  }

  async pollCommandState(commandId, timeoutMs = 10000, intervalMs = 100) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const response = await fetch("api/v1/state");
      if (!response.ok) throw new Error("Could not refresh HA Ops state.");
      this.applyBaseline(await response.json());
      const status = this.state.command_records?.[commandId]?.status;
      if (status === "terminal") return;
      if (status === "failed_unknown") throw new Error("Command outcome is unknown.");
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
    throw new Error("Command did not finish before the HTTP fallback timeout.");
  }

  connect() {
    if (this.directMode) {
      this.socket = null;
      Promise.resolve(window.haOpsBootstrap).then(()=>this.loadHttpBaseline());
      return;
    }
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.setConnection("connecting");
    this.replayPending = true;
    if (typeof window.WebSocket !== "function") {
      this.socket = null;
      this.loadHttpBaseline();
      return;
    }
    const socket = new WebSocket(websocketUrl());
    this.socket = socket;
    socket.addEventListener("open", () => {
      this.setConnection("replaying");
      socket.send(JSON.stringify({ id: String(this.nextRequestId++), command: "replay" }));
    });
    socket.addEventListener("message", (event) => this.receive(JSON.parse(event.data)));
    socket.addEventListener("close", () => {
      if (!this.shouldReconnect) return;
      this.setConnection("reconnecting");
      if (this.reconnectStableTimer) clearTimeout(this.reconnectStableTimer);
      for (const pending of this.pending.values()) {
        if (pending.sent) this.uncertainCommandId = pending.commandId;
        pending.reject(new Error(pending.sent ? "Command outcome is unknown after disconnect." : "WebSocket unavailable."));
      }
      this.pending.clear();
      const delay = this.reconnectDelayMs;
      this.reconnectDelayMs = Math.min(this.reconnectDelayMs * 2, 30000);
      this.reconnectTimer = setTimeout(() => this.connect(), delay);
    });
  }

  async loadHttpBaseline() {
    if (this.httpReadPromise) return this.httpReadPromise;
    if (!this.shouldReconnect || this.httpAuthorizationFailed) return;
    const readEpoch=this.httpReadEpoch;
    const controller=new AbortController();this.httpReadController=controller;
    const connectedWs=!this.directMode && this.socket?.readyState===window.WebSocket.OPEN && this.connection==='connected' && !this.replayPending;
    const timer=setTimeout(()=>controller.abort(),5000);
    this.httpReadPromise=(async()=>{
      await Promise.resolve(); // Install the in-flight witness before any synchronous failure.
      try {
        if (this.directMode && !this.directCsrf) {
          const session=await fetch(new URL('api/session',baseUrl()),{cache:'no-store',signal:controller.signal});
          if ([401,403].includes(session.status)) {this.httpAuthorizationFailed=true;throw new Error('Authorization required. Allow this browser from Home Assistant again.');}
          if (!session.ok)throw new Error('Could not refresh the protected browser session.');
          const value=await session.json();
          if(typeof value.csrf!=='string' || !value.csrf)throw new Error('Protected browser session is unavailable.');
          if(!this.shouldReconnect || readEpoch!==this.httpReadEpoch)return;
          this.directCsrf=value.csrf;
        }
        const response=await fetch(new URL('api/v1/state',baseUrl()),{cache:'no-store',signal:controller.signal});
        if (response.status===401 || response.status===403) {
          this.httpAuthorizationFailed=true;
          throw new Error('Authorization required. Allow this browser from Home Assistant again.');
        }
        if (!response.ok)throw new Error('Could not refresh HA Ops state.');
        const snapshot=await response.json();
        if (!this.shouldReconnect || readEpoch!==this.httpReadEpoch)return;
        if (!this.applyBaseline(snapshot))return;
        if (this.directMode || !this.socket || this.socket.readyState!==window.WebSocket.OPEN) {
          this.replayPending=false;this.setConnection('http');
        }
      } catch(error) {
        if (!this.shouldReconnect || readEpoch!==this.httpReadEpoch)return;
        this.rollbackObservationError=error.message;
        if (connectedWs && this.socket?.readyState===window.WebSocket.OPEN && !this.httpAuthorizationFailed) {
          this.clientError=error.message;this.requestUpdate();
        } else this.markUnknown(error);
        if (this.rollbackReceipt && !this.rollbackReceipt.settled)
          this.rollbackReceipt={...this.rollbackReceipt,kind:'unknown',message:this.httpAuthorizationFailed ? error.message : 'Roll Back outcome is unconfirmed. Checking the stored outcome; the request is not repeated.'};
      } finally {
        clearTimeout(timer);if(this.httpReadController===controller)this.httpReadController=null;
        this.httpReadPromise=null;
        this.scheduleHttpPoll();
      }
    })();
    return this.httpReadPromise;
  }

  scheduleHttpPoll(delay=2000) {
    if (this.httpPollTimer)clearTimeout(this.httpPollTimer);
    this.httpPollTimer=null;
    if (!this.shouldReconnect || this.httpAuthorizationFailed)return;
    const rollbackPending=this.rollbackRequest && !this.rollbackRequest.observationSettled && !this.rollbackRequest.superseded;
    if (!this.directMode && this.socket?.readyState===window.WebSocket.OPEN && !rollbackPending)return;
    this.httpPollTimer=setTimeout(()=>{this.httpPollTimer=null;this.loadHttpBaseline();},delay);
  }

  receive(frame) {
    if (frame.type === "ready" || frame.type === "replay") {
      if (!this.applyBaseline(frame)) return;
      this.replayPending = false;
      this.setConnection("connected");
      if (this.reconnectStableTimer) clearTimeout(this.reconnectStableTimer);
      this.reconnectStableTimer = setTimeout(() => {
        this.reconnectDelayMs = 1200;
        this.reconnectStableTimer = null;
      }, 10000);
      for (const queued of this.queuedFrames.splice(0)) this.receive(queued);
      return;
    }
    if (this.replayPending && ["state_patch", "log_line", "command_status"].includes(frame.type)) {
      this.queuedFrames.push(frame);
      return;
    }
    if (frame.type === "state_patch") this.applyPatch(frame);
    if (frame.type === "state") this.applyBaseline(frame);
    if (frame.type === "result" && frame.id && this.pending.has(frame.id)) {
      const pending = this.pending.get(frame.id);
      this.pending.delete(frame.id);
      pending.resolve(frame);
    }
  }

  applyBaseline(frame) {
    if (!frame.state) return false;
    if (frame.schema_version !== 1) {
      this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));
      return false;
    }
    const incomingRevision = Number(frame.revision ?? frame.state_revision ?? frame.state.state_revision ?? 0);
    if (!Number.isSafeInteger(incomingRevision) || incomingRevision < 0) {
      this.markUnknown(new Error("Invalid HA Ops state revision; reload the page."));
      return false;
    }
    if (incomingRevision < this.revision) return false;
    TEXT = Object.fromEntries(Object.entries(TEXT_KEYS).map(([name, key]) => [name, frame.text?.[key] || key]));
    TEXT.catalog = frame.text || {};
    this.view = frame.view || {};
    if (!this.clientVersion && knownVersion(frame.backend_version)) this.clientVersion = String(frame.backend_version);
    this.observeBackendVersion(frame.backend_version);
    this.state = normalizePendingDeletedDevicesState(structuredClone(frame.state));
    if (!this.httpAuthorizationFailed && (!this.rollbackRequest || this.clientError===this.rollbackRequest.transportError || this.clientError===this.rollbackObservationError))this.clientError = "";
    this.reconcileAcceptedCommand();
    this.revision = incomingRevision;
    return true;
  }

  applyPatch(frame) {
    if (frame.schema_version !== 1) {
      this.markUnknown(new Error("Incompatible HA Ops response; reload the page."));
      return;
    }
    this.observeBackendVersion(frame.backend_version);
    const base = Number(frame.base_revision);
    const revision = Number(frame.revision);
    if (revision <= this.revision) return;
    // A full state frame can overtake the baseline installed by a large HTTP
    // command. Applying it directly preserves an in-progress Review on this tab.
    if (frame.state_complete === true) {
      this.applyBaseline({...frame, state:frame.patch});
      return;
    }
    if (base !== this.revision) {
      this.replayPending = true;
      this.setConnection("replaying");
      this.socket?.send(JSON.stringify({ id: String(this.nextRequestId++), command: "replay" }));
      return;
    }
    this.state = normalizePendingDeletedDevicesState({ ...this.state, ...(frame.patch || {}) });
    if (frame.view) this.view = frame.view;
    this.reconcileAcceptedCommand();
    if (frame.text) {
      TEXT = Object.fromEntries(Object.entries(TEXT_KEYS).map(([name, key]) => [name, frame.text[key] || key]));
      TEXT.catalog = frame.text;
    }
    this.revision = revision;
  }

  observeBackendVersion(version) {
    if (knownVersion(version) && knownVersion(this.backendVersion) && String(version) !== this.backendVersion) this.forgetCommandIntent();
    if (!knownVersion(version) || !knownVersion(this.clientVersion)) {
      this.backendVersion = knownVersion(version) ? String(version) : this.backendVersion;
      this.versionMismatchOpen = false;
      return;
    }
    const backendVersion = String(version);
    this.backendVersion = backendVersion;
    this.versionMismatchOpen = backendVersion !== this.clientVersion
      && this.acknowledgedBackendVersion !== backendVersion;
  }

  versionMismatchMessage() {
    const version = this.backendVersion || "";
    const template = TEXT.versionMismatchWarning
      || "A new HA Ops version {version} is available. Correct client operation is not guaranteed until you reload HA Ops.";
    return template.replaceAll("{version}", version);
  }

  reloadHaOps = () => {
    window.location.reload();
  };

  acknowledgeVersionMismatch = () => {
    if (knownVersion(this.backendVersion)) this.acknowledgedBackendVersion = String(this.backendVersion);
    this.versionMismatchOpen = false;
  };

  isRunning() {
    return this.state.last_status === "running" || Object.values(this.state.command_records || {})
      .some((record) => ["accepted", "running", "failed_unknown"].includes(record.status));
  }

  forgetCommandIntent() {
    if (this.commandIntent?.sent) this.acceptedCommandId = this.commandIntent.id;
    this.commandIntent = null;
  }

  previewEditBlocked() {
    return Boolean(this.commandIntent || this.acceptedCommandId || this.uncertainCommandId)
      || this.isRunning() || Boolean(this.state.active_operation)
      || Boolean(this.state.deleted_devices_recovery_phase && this.state.deleted_devices_recovery_phase !== "none")
      || Boolean(this.state.docker_build_cache_prune_fence);
  }

  reconcileAcceptedCommand() {
    this.updateRollbackReceipt();
    const rollbackId=this.rollbackRequest?.id;
    const intent = this.commandIntent;
    if (intent && intent.id!==rollbackId) {
      const record = this.state.command_records?.[intent.id];
      if ((record && record.command !== intent.command) || (!record && intent.recordSeen)) {
        this.forgetCommandIntent();
      } else if (record?.status === "terminal") {
        this.commandIntent = null;
      } else if (record) intent.recordSeen = true;
    }
    if (this.uncertainCommandId && this.uncertainCommandId!==rollbackId) {
      const record = this.state.command_records?.[this.uncertainCommandId];
      if (record?.status === "terminal") {
        this.uncertainCommandId = null;
        this.clientError = "";
      } else if (record?.status === "accepted" || record?.status === "running") {
        this.acceptedCommandId = this.uncertainCommandId;
      }
    }
    if (!this.acceptedCommandId || this.acceptedCommandId===rollbackId) return;
    const record = this.state.command_records?.[this.acceptedCommandId];
    if (record?.status === "terminal") this.acceptedCommandId = null;
  }

  previewTemplate() {
    const running = hasCommandInFlight(this.state, ["deleted_devices_preview", "retained_devices_preview", "deleted_devices_delete", "retained_devices_delete"]);
    return html`${this.renderDeletedPreview(running)}${this.renderRetainedPreview(running)}`;
  }

  renderDeletedPreview(cleanupRunning) {
    if (this.state.deleted_devices_pending_confirmation) {
      const entries = deletedEntriesLabel(this.state, "deleted_devices_pending");
      const pendingCount = Number(this.state.deleted_devices_pending_device_count || 0) + Number(this.state.deleted_devices_pending_entity_count || 0);
      const title = (TEXT.pendingDeletedDevicesTitle || "Pending {entries} cleanup").replace("{entries}", entries);
      const removedText = (TEXT.pendingDeletedDevicesRemoved || "- {entries} removed by this cleanup: {count}")
        .replace("{entries}", entries)
        .replace("{count}", String(pendingCount))
        .replace(/^\s*-\s*/, "");
      const pendingTree = this.state.deleted_devices_pending_tree;
      const pendingTreeError = this.state.deleted_devices_pending_tree_error || "";
      const unavailableTemplate = TEXT.pendingDiffUnavailable || "Pending diff unavailable: {error}";
      return html`
        <section class="card wide" data-testid="deleted-devices-preview-section">
          <h2>${title}</h2>
          <p>${this.state.last_message || TEXT.pendingDeletedDevicesMessage || "Deleted devices cleanup is waiting for your decision."}</p>
          <p>${removedText}</p>
          <p>${TEXT.deletedDevicesPendingNotice || "Confirm Changes keeps this cleanup. Revert Changes restores only entries removed by this cleanup."}</p>
          ${pendingTree ? renderDeletedDevicesTree(pendingTree, true) : html`<p>${unavailableTemplate.replace("{error}", pendingTreeError)}</p>`}
          <ha-ops-pending-raw-diff></ha-ops-pending-raw-diff>
          <div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("deleted_devices_confirm", TEXT.confirmChanges || "Confirm Changes", { disabled: this.directMode || this.mutationBlocked(), theme: "primary" })}
            ${this.actionButton("deleted_devices_revert", TEXT.revertDeletedDevices || "Revert Changes", { disabled: this.directMode || this.isRunning() })}
          </div></div>
        </section>
      `;
    }
    const rows = this.state.last_deleted_devices_rows || [];
    const tree = this.state.last_deleted_devices_tree;
    const count = Number(this.state.last_deleted_devices_count || 0);
    // A persisted check is historical evidence, not a fresh preview for this page.
    const visible = Boolean(this.cleanupCheck && !this.cleanupCheck.failed && (
      this.cleanupCheck.identity === this.cleanupIdentity()
      || cleanupRunning && this.state.last_action === "deleted_devices_preview"
    ));
    if (!visible) return nothing;
    const disabled = this.directMode || this.isRunning() || Boolean(this.state.deleted_devices_pending_confirmation) || !count || !this.state.last_deleted_devices_fingerprint;
    const entries = deletedEntriesLabel(this.state);
    const confirmMessage = TEXT.confirmDeletedDevicesDelete.replace("{entries}", entries);
    const refusal = this.state.deleted_devices_backup_refusal;
    const backupRefusal = refusal?.fingerprint === this.state.last_deleted_devices_fingerprint
      && refusal?.generated_at === this.state.last_deleted_devices_generated_at ? refusal : null;
    return html`
      <section class="card wide" data-testid="deleted-devices-preview-section">
        <h2>${TEXT.deletedDevicesPreview}</h2>
        <p>${TEXT.generatedAt} <span data-transient="deleted-devices-generated">${this.view.display_times?.last_deleted_devices_generated_at || this.state.last_deleted_devices_generated_at || ""}</span></p>
        <div data-transient="deleted-devices-preview">${this.cleanupBusy() ? html`<p role="status">Checking deleted entries…</p>` : this.state.last_deleted_devices_generated_at ? count ? tree ? renderDeletedDevicesTree(tree) : renderDeletedDevicesTable(rows) : html`<p>No deleted devices or entities found.</p>` : nothing}</div>
        ${count > 0 && this.state.last_deleted_devices_generated_at && this.state.last_deleted_devices_command_id && !this.cleanupBusy() && (!this.cleanupCheck || this.cleanupCheck.identity) ? html`<ha-ops-proposed-raw-diff .identity=${this.cleanupIdentity()}></ha-ops-proposed-raw-diff>` : nothing}
        ${backupRefusal ? html`<p role="alert" data-testid="deleted-devices-backup-warning"><ha-ops-status-badge severity="warning" label="Warning"></ha-ops-status-badge> ${backupRefusal.message} You can retry after creating a fresh system backup or explicitly proceed without one for this cleanup attempt.</p>` : nothing}
        ${count > 0 ? html`
          <div class="actions deletion-actions"><div class="action-row">
            ${backupRefusal ? this.actionButton("deleted_devices_delete", TEXT.acknowledgeBackup, {
              disabled, confirm: `${confirmMessage} No fresh system backup is available. Proceed without one for this cleanup attempt?`,
              payload: { backup_ack: true, refusal_id: backupRefusal.refusal_id, fingerprint: backupRefusal.fingerprint, generated_at: backupRefusal.generated_at }
            }) : nothing}
            ${this.actionButton("deleted_devices_delete", backupRefusal ? "Retry after backup" : TEXT.removeDeletedEntries, { disabled, confirm: confirmMessage, theme: "primary" })}
          </div></div>
        ` : nothing}
      </section>
    `;
  }

  renderRetainedPreview(cleanupRunning) {
    const rows = this.state.last_retained_devices_rows || [];
    const selected = rows.filter((row) => row.selected).map((row) => row.identity);
    const visible = Boolean(this.state.last_retained_devices_generated_at) || cleanupRunning && this.state.last_action === "retained_devices_preview";
    if (!visible) return nothing;
    const disabled = this.directMode || this.isRunning() || Boolean(this.state.deleted_devices_pending_confirmation) || !rows.length || !this.state.last_retained_devices_fingerprint;
    return html`
      <section class="card wide" data-testid="retained-devices-preview-section">
        <h2>${TEXT.retainedDevicesPreview}</h2>
        <p class="muted">${TEXT.retainedPreviewNotice}</p>
        <p class="muted">${TEXT.retainedDeleteNotice}</p>
        <p>${TEXT.generatedAt} <span data-transient="retained-devices-generated">${this.view.display_times?.last_retained_devices_generated_at || this.state.last_retained_devices_generated_at || ""}</span></p>
          <div data-transient="retained-devices-preview">${renderRetainedDevicesTable(rows, disabled, (identity, checked) => this.issue("select_retained_device", {
            retained_preview_fingerprint: this.state.last_retained_devices_fingerprint || "",
            retained_preview_generated_at: this.state.last_retained_devices_generated_at || "",
            identity, selected: checked,
          }))}</div>
          ${rows.length ? html`<div class="actions deletion-actions"><div class="action-row">
            ${this.actionButton("retained_devices_delete", TEXT.deleteRetainedDevices, {
              disabled: disabled || !selected.length,
              payload: {
                retained_preview_fingerprint: this.state.last_retained_devices_fingerprint || "",
                retained_preview_generated_at: this.state.last_retained_devices_generated_at || "",
                candidate: selected,
              },
              confirm: TEXT.confirmRetainedDevicesDelete, theme: "primary",
            })}
          </div></div>` : nothing}
      </section>
    `;
  }

  markUnknown(error) {
    this.setConnection("unknown");
    this.clientError = error.message;
    this.requestUpdate();
  }

  handleCommandError(error) {
    const message = error?.message || String(error);
    if (
      message.includes("unknown")
      || message.includes("Connection state")
      || message.includes("WebSocket unavailable")
      || message.includes("disconnect")
    ) {
      this.markUnknown(new Error(message));
      return;
    }
    this.clientError = message;
    this.updateStatusBadge();
  }

  setConnection(connection) {
    // Clear Save consent at the transport boundary even if Lit coalesces a reconnect.
    if (!['connected','http'].includes(connection)) {
      for (const panel of this.querySelectorAll?.('ha-ops-native-preview') || []) panel.cancelSaveConfirmation();
    }
    if (["connecting", "reconnecting", "unknown"].includes(connection)) this.forgetCommandIntent();
    if (connection !== "http" && this.httpPollTimer) {
      clearTimeout(this.httpPollTimer);
      this.httpPollTimer = null;
    }
    this.connection = connection;
    this.updateStatusBadge();
  }

  isDegradedConnection() {
    return ["reconnecting", "http", "unknown"].includes(this.connection);
  }

  updateStatusBadge() {
    this.requestUpdate();
  }
}
// Defer normal App startup only for the explicit, bounded fixture capability probe.
// A successful prototype never opens a native-workflow WebSocket.
if (!['#cm6-prototype','#file-preview'].includes(location.hash)) {
  customElements.define('ha-ops-app', HaOpsApp);
} else {
  const base = new URL(location.href);
  base.hash = ''; base.search = '';
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const requestedHash=location.hash;
  const controller = new AbortController();
  let timer;
  const load = async () => {
    const response = await fetch(new URL('__dev_harness__/cm6-snapshot?case=universal', base), {cache:'no-store',signal:controller.signal});
    if (!response.ok) throw Error('Fixture unavailable');
    const snapshot = await response.json();
    if (snapshot.capability !== 'cm6-fixture-v1') throw Error('Fixture unavailable');
    const module = await import(new URL('assets/cm6-prototype.js', base).href);
    return {module,snapshot};
  };
  Promise.race([load(), new Promise((_,reject) => {
    timer = setTimeout(() => {controller.abort();reject(Error('Fixture timeout'));},5000);
  })]).then(({module,snapshot}) => {if(location.hash!==requestedHash)throw Error('Fixture navigation changed');if(requestedHash==='#file-preview'){fixtureFilePreview=true;customElements.define('ha-ops-app',HaOpsApp);}else module.openPrototype(snapshot,base);})
    .catch(() => customElements.define('ha-ops-app',HaOpsApp))
    .finally(() => clearTimeout(timer));
}
