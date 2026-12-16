// AI Flows: an existing Flow's metadata (Tooling Flow.Metadata) back into the
// compact spec, so it can be shown, chatted about and saved as a new version.
// Steps the spec can't describe exactly are kept as they are ("kept"): they are
// drawn, can be pointed to, and go back into the metadata untouched. Pure.
//
// decompileFlow(meta, {apiName}) → {spec, kept: {lists: {key: [element]}, ids: {id: [targets]}, labels: [{id, type, label}], start, top}}
// mergeKept(compiled, kept, original) → the compiled metadata with the kept steps,
//   the original's other top-level parts and canvas positions put back.
import {OPS, normalizeFlowSpec} from "./spec.js";

const str = v => (v == null ? "" : String(v));
const arr = v => (Array.isArray(v) ? v : v == null ? [] : [v]);
const OP_BACK = Object.fromEntries(Object.entries(OPS).map(([k, v]) => [v, k]));
const TRIGGER_BACK = {Create: "create", Update: "update", CreateAndUpdate: "createOrUpdate", Delete: "delete"};
const ELEMENT_KEYS = ["recordLookups", "decisions", "assignments", "recordCreates", "recordUpdates", "recordDeletes", "loops", "actionCalls",
  "subflows", "customErrors", "screens", "waits", "collectionProcessors", "transforms", "orchestratedStages", "steps", "apexPluginCalls", "recordRollbacks"];
// Top-level parts compileFlow writes itself; everything else is copied back from the original.
const GENERATED = new Set([...ELEMENT_KEYS, "label", "processType", "status", "interviewLabel", "processMetadataValues", "apiVersion", "description",
  "start", "textTemplates", "variables", "formulas", "fullName"]);

export class UnsupportedFlowError extends Error {}

const target = c => (c && c.targetReference ? c.targetReference : "");
const connectorKeys = ["connector", "faultConnector", "defaultConnector", "nextValueConnector", "noMoreValuesConnector"];
function targetsOf(el) {
  const out = connectorKeys.map(k => target(el[k]));
  for (const r of arr(el.rules)) out.push(target(r.connector));
  for (const r of arr(el.waitEvents)) out.push(target(r.connector));
  if (el.scheduledPaths) for (const p of arr(el.scheduledPaths)) out.push(target(p.connector));
  return out.filter(Boolean);
}

export function decompileFlow(meta, {apiName = ""} = {}) {
  const m = meta || {};
  if (m.processType && m.processType !== "AutoLaunchedFlow") {
    throw new UnsupportedFlowError(m.processType === "Flow" ? "Screen flows can't be edited here yet." : `${m.processType} flows can't be edited here yet.`);
  }
  const st = m.start || {};
  if (st.triggerType && !/^(RecordBeforeSave|RecordAfterSave|RecordBeforeDelete|Scheduled)$/.test(st.triggerType)) {
    throw new UnsupportedFlowError(`Flows started by ${st.triggerType} can't be edited here yet.`);
  }
  const templates = new Map(arr(m.textTemplates).map(t => [t.name, str(t.text)]));
  const usedTemplates = new Set();
  // A stored value as the spec writes it; text templates come back as their text.
  const val = v => {
    if (!v || typeof v !== "object") return "";
    if (v.elementReference != null) {
      if (templates.has(v.elementReference)) { usedTemplates.add(v.elementReference); return templates.get(v.elementReference); }
      return {ref: v.elementReference};
    }
    if (v.booleanValue != null) return v.booleanValue === true || v.booleanValue === "true";
    if (v.numberValue != null) return Number(v.numberValue);
    for (const k of ["stringValue", "dateValue", "dateTimeValue"]) if (v[k] != null) return str(v[k]);
    return "";
  };
  const plainOk = v => !v || typeof v !== "object" || ["elementReference", "booleanValue", "numberValue", "stringValue", "dateValue", "dateTimeValue"].some(k => v[k] != null);
  const cond = (left, operator, value) => {
    const op = OP_BACK[operator];
    if (!op || !plainOk(value)) return null;
    return {left, op, value: /^(isNull|isChanged|wasSet)$/.test(op) ? val(value) !== false : val(value)};
  };
  const filtersOf = list => {
    const out = arr(list).map(f => cond(f.field, f.operator, f.value));
    return out.some(x => !x) ? null : out.map(c => ({field: c.left, op: c.op, value: c.value}));
  };
  const fieldsOf = list => {
    const out = {};
    for (const a of arr(list)) { if (!plainOk(a.value)) return null; out[a.field] = val(a.value); }
    return out;
  };
  const logic = l => str(l || "and");
  const base = (el, type) => ({id: el.name, type, label: str(el.label) || el.name, next: target(el.connector), fault: target(el.faultConnector)});
  const params = el => Object.fromEntries(arr(el.inputParameters).map(p => [p.name, p.value]));

  const elements = [];
  const kept = {lists: {}, ids: {}, labels: [], start: {}, top: {}};
  const keep = (key, el) => {
    (kept.lists[key] = kept.lists[key] || []).push(el);
    kept.ids[el.name] = targetsOf(el);
    kept.labels.push({id: el.name, type: key, label: str(el.label) || el.name});
  };
  const one = (key, el) => {
    if (key === "recordLookups") {
      const filters = filtersOf(el.filters);
      if (!filters || !el.storeOutputAutomatically || el.outputReference || el.outputAssignments || (el.queriedFields && arr(el.queriedFields).length)) return null;
      return {...base(el, "getRecords"), object: el.object, filters, getFirst: el.getFirstRecordOnly !== false && el.getFirstRecordOnly !== "false",
        sortBy: str(el.sortField), sortOrder: el.sortOrder === "Desc" ? "Desc" : "Asc"};
    }
    if (key === "decisions") {
      const outcomes = arr(el.rules).map(r => {
        const conditions = arr(r.conditions).map(c => cond(c.leftValueReference, c.operator, c.rightValue));
        return conditions.some(c => !c) ? null : {id: r.name, label: str(r.label) || r.name, logic: logic(r.conditionLogic), conditions, next: target(r.connector)};
      });
      if (outcomes.some(o => !o)) return null;
      return {...base(el, "decision"), next: target(el.defaultConnector), defaultLabel: str(el.defaultConnectorLabel) || "Default Outcome", outcomes};
    }
    if (key === "assignments") {
      const items = arr(el.assignmentItems).map(a => (/^(Assign|Add)$/.test(a.operator) && plainOk(a.value) ? {to: a.assignToReference, op: a.operator === "Add" ? "add" : "set", value: val(a.value)} : null));
      return items.some(x => !x) ? null : {...base(el, "assignment"), items};
    }
    if (key === "recordCreates") {
      const fields = fieldsOf(el.inputAssignments);
      if (el.inputReference || !fields || el.assignRecordIdToReference) return null;
      return {...base(el, "createRecords"), object: el.object, fields};
    }
    if (key === "recordUpdates" || key === "recordDeletes") {
      const filters = el.inputReference ? [] : filtersOf(el.filters);
      const fields = key === "recordUpdates" ? fieldsOf(el.inputAssignments) : {};
      if (!filters || !fields) return null;
      return {...base(el, key === "recordUpdates" ? "updateRecords" : "deleteRecords"), record: str(el.inputReference), object: el.inputReference ? "" : str(el.object), filters,
        ...(key === "recordUpdates" ? {fields} : {})};
    }
    if (key === "loops") {
      if (el.assignNextValueToReference || (el.iterationOrder && el.iterationOrder !== "Asc")) return null;
      return {id: el.name, type: "loop", label: str(el.label) || el.name, collection: el.collectionReference, each: target(el.nextValueConnector), next: target(el.noMoreValuesConnector), fault: ""};
    }
    if (key === "actionCalls") {
      const p = params(el);
      const names = Object.keys(p).sort().join(",");
      if (el.actionType === "emailSimple" && names === "emailAddresses,emailBody,emailSubject" && plainOk(p.emailAddresses)) {
        const to = val(p.emailAddresses);
        return {...base(el, "sendEmail"), to: typeof to === "string" ? to.split(",").map(s => s.trim()).filter(Boolean).map(s => (/^\{!([^}]+)\}$/.test(s) ? {ref: /^\{!([^}]+)\}$/.exec(s)[1]} : s)) : [to],
          subject: str(val(p.emailSubject)), body: str(val(p.emailBody))};
      }
      if (el.actionType === "chatterPost" && names === "subjectNameOrId,text") return {...base(el, "postToChatter"), target: val(p.subjectNameOrId), message: str(val(p.text))};
      return null;
    }
    if (key === "subflows") {
      const inputs = {};
      for (const a of arr(el.inputAssignments)) { if (!plainOk(a.value)) return null; inputs[a.name] = val(a.value); }
      if (el.outputAssignments || el.storeOutputAutomatically) return null;
      return {...base(el, "subflow"), flow: el.flowName, inputs};
    }
    if (key === "customErrors") {
      const msgs = arr(el.customErrorMessages);
      if (msgs.length !== 1 || msgs[0].isFieldError === true || msgs[0].isFieldError === "true") return null;
      return {...base(el, "customError"), message: str(msgs[0].errorMessage)};
    }
    return null;
  };
  for (const key of ELEMENT_KEYS) {
    for (const el of arr(m[key])) {
      const e = one(key, el);
      if (e) elements.push(e); else keep(key, el);
    }
  }

  // Start.
  let type = "autolaunched";
  const start = {};
  if (/^Record/.test(st.triggerType || "")) {
    type = "record";
    Object.assign(start, {object: st.object, when: TRIGGER_BACK[st.recordTriggerType] || "createOrUpdate", timing: st.triggerType === "RecordBeforeSave" ? "before" : "after"});
  } else if (st.triggerType === "Scheduled") {
    type = "scheduled";
    const sc = st.schedule || {};
    const t = /^(\d{2}):(\d{2})/.exec(str(sc.startTime));
    Object.assign(start, {object: str(st.object), frequency: str(sc.frequency).toLowerCase() || "daily", startDate: str(sc.startDate), startTime: t ? `${t[1]}:${t[2]}` : ""});
  }
  if (st.filters) {
    const f = filtersOf(st.filters);
    if (f) { start.filters = f; start.filterLogic = logic(st.filterLogic); } else { kept.start.filters = st.filters; kept.start.filterLogic = st.filterLogic; }
  }
  if (st.filterFormula) kept.start.filterFormula = st.filterFormula;
  for (const k of ["scheduledPaths", "doesRequireRecordChangedToMeetCriteria", "triggerOrder", "flowRunAsUser"]) if (st[k] != null) kept.start[k] = st[k];
  if (st.scheduledPaths) kept.ids.__start_paths = arr(st.scheduledPaths).map(p => target(p.connector)).filter(Boolean);

  for (const [k, v] of Object.entries(m)) if (!GENERATED.has(k)) kept.top[k] = v;
  // Text templates the spec didn't take in (kept steps may still use them).
  const other = arr(m.textTemplates).filter(t => !usedTemplates.has(t.name) || Object.values(kept.lists).some(list => JSON.stringify(list).includes(t.name)));
  if (other.length) kept.top.textTemplates = other;
  // Variables used by kept steps keep all their settings (input / output, defaults).
  kept.top.variablesRaw = arr(m.variables);

  const spec = normalizeFlowSpec({
    label: str(m.label), apiName, description: str(m.description), type, start,
    variables: arr(m.variables).map(v => ({name: v.name, type: v.dataType, object: v.objectType, collection: v.isCollection === true || v.isCollection === "true"})),
    formulas: arr(m.formulas).map(f => ({name: f.name, type: f.dataType, expression: f.expression})),
    first: target(st.connector) || m.startElementReference || "",
    elements
  });
  // normalizeFlowSpec falls back to the first step; a flow that starts on a kept step keeps that.
  spec.first = target(st.connector) || m.startElementReference || spec.first;
  return {spec, kept};
}

// Ids a validator should accept as steps (kept steps and where they lead).
export function keptIds(kept) {
  return kept && kept.ids ? kept.ids : {};
}

export function mergeKept(compiled, kept, original) {
  if (!kept) return compiled;
  const out = {...compiled};
  for (const [key, list] of Object.entries(kept.lists || {})) out[key] = [...(out[key] || []), ...list];
  out.start = {...out.start, ...(kept.start || {})};
  if (!out.start.connector && original && original.start && original.start.connector) out.start.connector = original.start.connector;
  const {variablesRaw, textTemplates, ...top} = kept.top || {};
  Object.assign(out, top);
  if (textTemplates) {
    const have = new Set((out.textTemplates || []).map(t => t.name));
    out.textTemplates = [...(out.textTemplates || []), ...textTemplates.filter(t => !have.has(t.name))];
  }
  // Variables: the original's settings win (input / output, default values).
  if (variablesRaw && variablesRaw.length) {
    const raw = new Map(variablesRaw.map(v => [v.name, v]));
    out.variables = (out.variables || []).map(v => raw.get(v.name) || v);
  }
  if (original) {
    // The original's canvas (Auto-Layout or free-form) and positions.
    if (original.processMetadataValues) out.processMetadataValues = original.processMetadataValues;
    const pos = new Map();
    for (const key of ELEMENT_KEYS) for (const el of arr(original[key])) pos.set(el.name, [el.locationX, el.locationY]);
    for (const key of ELEMENT_KEYS) {
      if (!out[key]) continue;
      out[key] = out[key].map(el => (pos.has(el.name) ? {...el, locationX: pos.get(el.name)[0], locationY: pos.get(el.name)[1]} : el));
    }
    if (original.start) out.start = {...out.start, locationX: original.start.locationX, locationY: original.start.locationY};
    if (original.interviewLabel) out.interviewLabel = original.interviewLabel;
  }
  return out;
}
