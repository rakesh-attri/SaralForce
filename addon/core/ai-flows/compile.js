// AI Flows: spec → real Flow metadata (the JSON the Tooling API's Flow.Metadata
// takes and returns; flow-xml.js writes the same thing as Metadata API XML).
// Deterministic: the AI only writes the spec; every connector, text template,
// variable and Auto-Layout setting is made here. Pure.
import {normalizeFlowSpec, OPS, WEEKDAYS} from "./spec.js";

const str = v => (v == null ? "" : String(v));
const RECORD_TRIGGER = {create: "Create", update: "Update", createOrUpdate: "CreateAndUpdate", delete: "Delete"};
const SCHEDULE = {once: "Once", daily: "Daily", weekly: "Weekly"};
const logicOf = l => (/^(and|or)$/i.test(l) ? l.toLowerCase() : l);
// The first date (YYYY-MM-DD, UTC) after "now" that falls on the weekday.
export function nextWeekday(day, now = Date.now()) {
  const want = WEEKDAYS.indexOf(day);
  const d = new Date(now + 86400e3);
  while (want >= 0 && d.getUTCDay() !== want) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}
const VAR_DATATYPE = {String: "String", Number: "Number", Boolean: "Boolean", Date: "Date", DateTime: "DateTime", Currency: "Currency", SObject: "SObject"};

export function compileFlow(raw, {apiVersion = "", now = Date.now(), notificationTypes = []} = {}) {
  const spec = normalizeFlowSpec(raw);
  const meta = {
    label: spec.label,
    processType: "AutoLaunchedFlow",
    status: "Draft",
    interviewLabel: `${spec.label} {!$Flow.CurrentDateTime}`,
    processMetadataValues: [
      {name: "BuilderType", value: {stringValue: "LightningFlowBuilder"}},
      {name: "CanvasMode", value: {stringValue: "AUTO_LAYOUT_CANVAS"}},
      {name: "OriginBuilderType", value: {stringValue: "LightningFlowBuilder"}}
    ]
  };
  if (apiVersion) meta.apiVersion = Number(apiVersion);
  if (spec.description) meta.description = spec.description;
  const lists = {};
  const push = (key, el) => { (lists[key] = lists[key] || []).push(el); };
  const templates = [];
  const extraVars = [];

  // A value as Salesforce stores it. Text with merge fields becomes a text template.
  let tplN = 0;
  const value = (v, owner) => {
    if (v && typeof v === "object" && v.ref != null) return {elementReference: v.ref};
    if (typeof v === "boolean") return {booleanValue: v};
    if (typeof v === "number") return {numberValue: v};
    const s = str(v);
    const whole = /^\{!([^}]+)\}$/.exec(s.trim());
    if (whole) return {elementReference: whole[1].trim()};
    if (/\{![^}]+\}/.test(s)) {
      const name = `${owner}_Text${++tplN}`;
      templates.push({name, isViewedAsPlainText: true, text: s});
      return {elementReference: name};
    }
    return {stringValue: s};
  };
  const conn = target => (target ? {targetReference: target} : undefined);
  const node = (e, extra) => {
    const out = {name: e.id, label: e.label, locationX: 0, locationY: 0, ...extra};
    for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
    return out;
  };
  const filters = (list, owner) => list.map(f => ({field: f.field, operator: OPS[f.op] || "EqualTo",
    value: /^(isNull|isChanged|wasSet)$/.test(f.op) ? {booleanValue: f.value !== false && f.value !== "false"} : value(f.value, owner)}));
  const assignmentsOf = (fields, owner) => Object.entries(fields || {}).map(([field, v]) => ({field, value: value(v, owner)}));
  // A custom notification's recipients must be a text collection: one is made
  // (with an Assignment that fills it) right before the notification.
  const redirect = new Map(); // element id → id of the step that now comes first

  for (const e of spec.elements) {
    if (e.type === "getRecords") {
      push("recordLookups", node(e, {assignNullValuesIfNoRecordsFound: false, connector: conn(e.next), faultConnector: conn(e.fault),
        filterLogic: e.filters.length ? "and" : undefined, filters: e.filters.length ? filters(e.filters, e.id) : undefined,
        getFirstRecordOnly: e.getFirst, object: e.object, sortField: e.sortBy || undefined, sortOrder: e.sortBy ? e.sortOrder : undefined,
        storeOutputAutomatically: true}));
    } else if (e.type === "decision") {
      push("decisions", node(e, {defaultConnector: conn(e.next), defaultConnectorLabel: e.defaultLabel,
        rules: e.outcomes.map(o => ({name: o.id, conditionLogic: logicOf(o.logic || "and"),
          conditions: o.conditions.map(c => ({leftValueReference: c.left, operator: OPS[c.op] || "EqualTo",
            rightValue: /^(isNull|isChanged|wasSet)$/.test(c.op) ? {booleanValue: c.value !== false && c.value !== "false"} : value(c.value, e.id)})),
          connector: conn(o.next), label: o.label}))}));
    } else if (e.type === "assignment") {
      push("assignments", node(e, {assignmentItems: e.items.map(a => ({assignToReference: a.to, operator: a.op === "add" ? "Add" : "Assign", value: value(a.value, e.id)})),
        connector: conn(e.next)}));
    } else if (e.type === "createRecords") {
      push("recordCreates", node(e, {connector: conn(e.next), faultConnector: conn(e.fault), inputAssignments: assignmentsOf(e.fields, e.id),
        object: e.object, storeOutputAutomatically: true}));
    } else if (e.type === "updateRecords") {
      push("recordUpdates", node(e, {connector: conn(e.next), faultConnector: conn(e.fault),
        filterLogic: !e.record && e.filters.length ? "and" : undefined, filters: !e.record && e.filters.length ? filters(e.filters, e.id) : undefined,
        inputAssignments: assignmentsOf(e.fields, e.id), inputReference: e.record || undefined, object: e.record ? undefined : e.object}));
    } else if (e.type === "deleteRecords") {
      push("recordDeletes", node(e, {connector: conn(e.next), faultConnector: conn(e.fault),
        filterLogic: !e.record && e.filters.length ? "and" : undefined, filters: !e.record && e.filters.length ? filters(e.filters, e.id) : undefined,
        inputReference: e.record || undefined, object: e.record ? undefined : e.object}));
    } else if (e.type === "loop") {
      push("loops", node(e, {collectionReference: e.collection, iterationOrder: "Asc", nextValueConnector: conn(e.each), noMoreValuesConnector: conn(e.next)}));
    } else if (e.type === "sendEmail") {
      const to = e.to.map(v => (v && typeof v === "object" ? `{!${v.ref}}` : str(v))).join(",");
      push("actionCalls", node(e, {actionName: "emailSimple", actionType: "emailSimple", connector: conn(e.next), faultConnector: conn(e.fault),
        flowTransactionModel: "CurrentTransaction",
        inputParameters: [{name: "emailAddresses", value: value(to, e.id)}, {name: "emailSubject", value: value(e.subject, e.id)},
          {name: "emailBody", value: value(e.body, e.id)}],
        nameSegment: "emailSimple"}));
    } else if (e.type === "postToChatter") {
      push("actionCalls", node(e, {actionName: "chatterPost", actionType: "chatterPost", connector: conn(e.next), faultConnector: conn(e.fault),
        flowTransactionModel: "CurrentTransaction",
        inputParameters: [{name: "text", value: value(e.message, e.id)}, {name: "subjectNameOrId", value: value(e.target, e.id)}],
        nameSegment: "chatterPost"}));
    } else if (e.type === "notification") {
      const recVar = `${e.id}_Recipients`;
      extraVars.push({name: recVar, dataType: "String", isCollection: true, isInput: false, isOutput: false});
      const setId = `${e.id}_SetRecipients`;
      push("assignments", {name: setId, label: `Recipients for ${e.label}`, locationX: 0, locationY: 0,
        assignmentItems: e.recipients.map(r => ({assignToReference: recVar, operator: "Add", value: value(r, setId)})), connector: {targetReference: e.id}});
      redirect.set(e.id, setId);
      const type = notificationTypes.find(n => n.devName === e.notificationType);
      push("actionCalls", node(e, {actionName: "customNotificationAction", actionType: "customNotificationAction", connector: conn(e.next),
        faultConnector: conn(e.fault), flowTransactionModel: "CurrentTransaction",
        inputParameters: [{name: "customNotifTypeId", value: {stringValue: type ? type.id : e.notificationType}}, {name: "recipientIds", value: {elementReference: recVar}},
          {name: "title", value: value(e.title, e.id)}, {name: "body", value: value(e.body, e.id)},
          ...(e.target ? [{name: "targetId", value: value(e.target, e.id)}] : [])],
        nameSegment: "customNotificationAction"}));
    } else if (e.type === "subflow") {
      push("subflows", node(e, {connector: conn(e.next), faultConnector: conn(e.fault), flowName: e.flow,
        inputAssignments: Object.entries(e.inputs || {}).map(([name, v]) => ({name, value: value(v, e.id)}))}));
    } else if (e.type === "customError") {
      push("customErrors", node(e, {connector: conn(e.next), customErrorMessages: [{errorMessage: e.message, isFieldError: false}]}));
    }
  }
  // Paths into a notification go through its recipients Assignment first.
  if (redirect.size) {
    const fix = c => (c && redirect.has(c.targetReference) ? {targetReference: redirect.get(c.targetReference)} : c);
    for (const [key, list] of Object.entries(lists)) {
      for (const el of list) {
        if (key === "assignments" && [...redirect.values()].includes(el.name)) continue;
        for (const k of ["connector", "faultConnector", "defaultConnector", "nextValueConnector", "noMoreValuesConnector"]) if (el[k]) el[k] = fix(el[k]);
        if (el.rules) el.rules = el.rules.map(r => ({...r, connector: fix(r.connector)}));
      }
    }
  }
  const first = redirect.get(spec.first) || spec.first;

  // Start element.
  const start = {locationX: 50, locationY: 0};
  if (spec.type === "record") {
    Object.assign(start, {object: spec.start.object, recordTriggerType: RECORD_TRIGGER[spec.start.when] || "CreateAndUpdate",
      triggerType: spec.start.when === "delete" ? "RecordBeforeDelete" : spec.start.timing === "before" ? "RecordBeforeSave" : "RecordAfterSave"});
    if (spec.start.filters.length) {
      start.filterLogic = logicOf(spec.start.filterLogic);
      start.filters = filters(spec.start.filters, "Start");
    }
  } else if (spec.type === "scheduled") {
    const tomorrow = spec.start.frequency === "weekly" && spec.start.weekday ? nextWeekday(spec.start.weekday, now) : new Date(now + 86400e3).toISOString().slice(0, 10);
    const t = (/^(\d{2}):(\d{2})/.exec(spec.start.startTime) || [null, "02", "00"]);
    start.schedule = {frequency: SCHEDULE[spec.start.frequency] || "Daily", startDate: /^\d{4}-\d{2}-\d{2}$/.test(spec.start.startDate) && !(spec.start.weekday && WEEKDAYS[new Date(spec.start.startDate + "T00:00:00Z").getUTCDay()] !== spec.start.weekday) ? spec.start.startDate : tomorrow,
      startTime: `${t[1]}:${t[2]}:00.000Z`};
    start.triggerType = "Scheduled";
    if (spec.start.object) {
      start.object = spec.start.object;
      if (spec.start.filters.length) { start.filterLogic = logicOf(spec.start.filterLogic); start.filters = filters(spec.start.filters, "Start"); }
    }
  }
  if (first) start.connector = {targetReference: first};
  meta.start = start;

  for (const [k, list] of Object.entries(lists)) meta[k] = list;
  if (templates.length) meta.textTemplates = templates;
  const vars = [...spec.variables.map(v => ({name: v.name, dataType: VAR_DATATYPE[v.type] || "String", isCollection: v.collection, isInput: false, isOutput: false,
    ...(v.type === "SObject" && v.object ? {objectType: v.object} : {})})), ...extraVars];
  if (vars.length) meta.variables = vars;
  if (spec.formulas.length) meta.formulas = spec.formulas.map(f => ({name: f.name, dataType: VAR_DATATYPE[f.type] || "String", expression: f.expression}));
  return meta;
}

// The Flow Builder page for one flow version (301 id).
export const flowBuilderPath = versionId => `/builder_platform_interaction/flowBuilder.app?flowId=${encodeURIComponent(versionId)}`;
