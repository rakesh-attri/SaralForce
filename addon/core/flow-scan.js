// Flow Scanner: known problems in a flow's metadata (Tooling API
// Flow.Metadata), found by rules, not by AI. Pure, unit-tested.
import {looksLikeId} from "./sf-id.js";
import {ORG_HOST} from "./sf-host.js";

// severity: high (breaks or damages data under load), medium (fails badly, or
// works only in this org), low (worth tidying).
export const FLOW_RULES = [
  {id: "query-in-loop", severity: "high", label: "Get Records inside a loop",
    why: "It runs one query per item. Salesforce stops the whole transaction after 100 queries.",
    fix: "Get all the records once before the loop, then use a Decision or a Collection Filter to find the right one."},
  {id: "dml-in-loop", severity: "high", label: "Create, Update or Delete inside a loop",
    why: "It saves one record per item. Salesforce stops the whole transaction after 150 saves.",
    fix: "In the loop, only add the record to a collection with an Assignment. Save the collection once after the loop."},
  {id: "action-in-loop", severity: "medium", label: "Action or subflow inside a loop",
    why: "It runs once per item, so any query, save, email or callout in it is repeated up to the limits.",
    fix: "Collect the items in the loop and call the action or subflow once after it with the collection, if it accepts one."},
  {id: "unfiltered-write", severity: "high", label: "Update or Delete without conditions",
    why: "It changes every record of the object that the flow can see.",
    fix: "Add conditions, or point the element at the record or collection you mean."},
  {id: "unfiltered-get", severity: "medium", label: "Get Records without conditions",
    why: "It reads records of the whole object: slow, and it can pick the wrong one.",
    fix: "Add conditions that find just the records you need."},
  {id: "no-fault-path", severity: "medium", label: "No fault path",
    why: "If this element fails, the user sees a technical error, or a background flow stops with only an email to the admin.",
    fix: "Add a fault path that shows a clear message, or logs the error and tells someone."},
  {id: "hardcoded-id", severity: "medium", label: "Hard-coded record Id",
    why: "Ids differ between sandboxes and production, so the flow breaks or uses the wrong record after a deploy.",
    fix: "Look the record up by its name or developer name, or keep the Id in custom metadata or a custom label."},
  {id: "hardcoded-url", severity: "low", label: "Hard-coded org address",
    why: "The link keeps pointing at this org after a deploy to another one.",
    fix: "Build it from {!$Api.Enterprise_Server_URL_…} or a relative link, or keep it in custom metadata."},
  {id: "no-sharing", severity: "medium", label: "Runs without sharing",
    why: "The flow reads and changes records whatever the user's own access is.",
    fix: "Use this only where it is needed; otherwise run in system context with sharing, or in user context."},
  {id: "same-record-update", severity: "low", label: "Updates the record that started it, after the save",
    why: "It saves the record a second time, so its automation runs again. Before-save flows do this up to ten times faster.",
    fix: "If the flow only sets fields on this record, use a before-save flow (Fast Field Updates)."},
  {id: "process-builder", severity: "medium", label: "Process Builder process",
    why: "Salesforce ended support for Process Builder on 31 December 2025.",
    fix: "Rebuild it as a flow; Setup → Migrate to Flow does much of the work."},
  {id: "old-api-version", severity: "low", label: "Old API version",
    why: "The flow runs with older rules and misses later fixes.",
    fix: "Set the newest API version in the flow's version properties, then test it."},
  {id: "unreachable", severity: "low", label: "Element that never runs",
    why: "Nothing leads to it, so it only confuses the next person.",
    fix: "Connect it, or delete it."}
];
const RULES = new Map(FLOW_RULES.map(r => [r.id, r]));
const ORDER = {high: 0, medium: 1, low: 2};

const asList = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const ELEMENTS = ["screens", "decisions", "assignments", "loops", "recordLookups", "recordCreates", "recordUpdates", "recordDeletes", "recordRollbacks",
  "actionCalls", "apexPluginCalls", "subflows", "collectionProcessors", "transforms", "waits", "customErrors", "steps", "orchestratedStages"];
const WRITES = new Set(["recordCreates", "recordUpdates", "recordDeletes"]);
const CAN_FAIL = new Set(["recordLookups", "recordCreates", "recordUpdates", "recordDeletes", "actionCalls", "apexPluginCalls"]);
// Versions this far behind are reported: three releases a year, so four years.
export const OLD_VERSIONS = 12;

const targetOf = c => (c && c.targetReference) || "";

// Where an element can go next, fault path included.
function nextOf(e) {
  return [e.connector, e.defaultConnector, e.nextValueConnector, e.noMoreValuesConnector, e.faultConnector,
    ...asList(e.rules).map(r => r.connector), ...asList(e.waitEvents).map(w => w.connector)].map(targetOf).filter(Boolean);
}

// Every connector anywhere in an element of an unknown kind.
function targetsIn(value, out = []) {
  if (Array.isArray(value)) value.forEach(v => targetsIn(v, out));
  else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "targetReference" && typeof v === "string" && v) out.push(v);
      else targetsIn(v, out);
    }
  }
  return out;
}

function reach(starts, next, stopAt) {
  const seen = new Set();
  const queue = starts.filter(Boolean);
  while (queue.length) {
    const n = queue.pop();
    if (n === stopAt || seen.has(n)) continue;
    seen.add(n);
    queue.push(...(next.get(n) || []));
  }
  return seen;
}

// Elements that run once per item: reached from "for each item" and able to
// come back to the loop. An element after a way out of the loop runs only once.
function insideLoop(loop, next) {
  const from = reach([targetOf(loop.nextValueConnector)], next, loop.name);
  return new Set([...from].filter(n => {
    const onward = reach(next.get(n) || [], next, loop.name);
    return [n, ...onward].some(x => (next.get(x) || []).includes(loop.name));
  }));
}

export function idsIn(text) {
  return [...new Set((String(text).match(/(?<![\w.])[a-zA-Z0-9]{15}(?:[a-zA-Z0-9]{3})?(?![\w.])/g) || []).filter(looksLikeId))];
}

// Every text a flow author typed, with the element it belongs to. Names and
// references are not typed values.
const REFERENCE_KEYS = new Set(["name", "elementReference", "targetReference", "assignToReference", "leftValueReference", "collectionReference", "inputReference",
  "apiName", "label", "flowName", "actionName", "object", "field", "queriedFields", "processMetadataValues"]);
function typedTexts(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach(v => typedTexts(v, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) if (!REFERENCE_KEYS.has(k)) typedTexts(v, out);
  return out;
}

// → [{rule, severity, label, why, fix, element, elementLabel, detail}], worst
// first. latestApi: the newest API version ("68.0").
export function scanFlow(meta, {latestApi = ""} = {}) {
  const m = meta || {};
  const issues = [];
  const add = (id, e, detail = "") => {
    const {severity, label, why, fix} = RULES.get(id);
    issues.push({rule: id, severity, label, why, fix, element: e ? e.name || "" : "", elementLabel: e ? e.label || e.name || "" : "", detail});
  };
  if (m.processType === "Workflow" || m.processType === "InvocableProcess") {
    add("process-builder", null);
    return issues; // its generated elements are not the author's
  }

  const type = new Map();
  const byName = new Map();
  const next = new Map();
  for (const t of ELEMENTS) for (const e of asList(m[t])) {
    type.set(e.name, t);
    byName.set(e.name, e);
    next.set(e.name, nextOf(e));
  }
  // Kinds of element newer than this list: only where they lead is known, so
  // what comes after them still counts as reached.
  for (const [k, v] of Object.entries(m)) {
    if (ELEMENTS.includes(k) || k === "start") continue;
    for (const e of asList(v)) {
      if (!e || typeof e !== "object" || !e.name || byName.has(e.name)) continue;
      const to = targetsIn(e);
      if (to.length) next.set(e.name, to);
    }
  }
  const start = m.start || {};
  const starts = [targetOf(start.connector), m.startElementReference, ...asList(start.scheduledPaths).map(p => targetOf(p.connector))].filter(Boolean);
  const live = reach(starts, next);

  // Loops: an element in nested loops is reported once, for the inner loop.
  const loops = asList(m.loops).map(l => ({loop: l, inside: insideLoop(l, next)})).sort((a, b) => a.inside.size - b.inside.size);
  const told = new Set();
  for (const {loop, inside} of loops) {
    if (!live.has(loop.name)) continue;
    for (const n of inside) {
      const t = type.get(n);
      const rule = t === "recordLookups" ? "query-in-loop" : WRITES.has(t) ? "dml-in-loop" : ["actionCalls", "apexPluginCalls", "subflows"].includes(t) ? "action-in-loop" : "";
      if (!rule || told.has(n)) continue;
      told.add(n);
      add(rule, byName.get(n), `In the loop "${loop.label || loop.name}"`);
    }
  }

  const beforeSave = start.triggerType === "RecordBeforeSave";
  // What runs only after something already failed needs no fault path itself.
  const normal = new Map([...next].map(([n, list]) => [n, list.filter(x => x !== targetOf((byName.get(n) || {}).faultConnector))]));
  const normalPath = reach(starts, normal);
  for (const [name, e] of byName) {
    const t = type.get(name);
    if (!live.has(name)) { add("unreachable", e); continue; }
    const hasFilter = asList(e.filters).length > 0;
    const onRecord = !!e.inputReference;
    if (t === "recordLookups" && !hasFilter) add("unfiltered-get", e, e.object ? `Object: ${e.object}` : "");
    if ((t === "recordUpdates" || t === "recordDeletes") && !hasFilter && !onRecord) add("unfiltered-write", e, e.object ? `Object: ${e.object}` : "");
    // Setting fields on $Record before the save can't fail on its own.
    const setsOwnFields = beforeSave && t === "recordUpdates" && e.inputReference === "$Record";
    if (CAN_FAIL.has(t) && !targetOf(e.faultConnector) && normalPath.has(name) && !setsOwnFields) add("no-fault-path", e);
    if (t === "recordUpdates" && start.triggerType === "RecordAfterSave" && e.inputReference === "$Record") add("same-record-update", e);
  }

  // Typed values anywhere: elements, start conditions, formulas, templates, constants.
  const places = [...byName.values(), {name: "", label: "Start", filters: start.filters, filterFormula: start.filterFormula},
    ...["formulas", "textTemplates", "constants", "variables", "choices", "dynamicChoiceSets"].flatMap(k => asList(m[k]))];
  for (const e of places) {
    const texts = typedTexts(e);
    const ids = [...new Set(texts.flatMap(idsIn))];
    if (ids.length) add("hardcoded-id", e, ids.slice(0, 3).join(", ") + (ids.length > 3 ? ` and ${ids.length - 3} more` : ""));
    const url = texts.flatMap(t => t.match(ORG_HOST) || [])[0];
    if (url) add("hardcoded-url", e, url);
  }

  if (m.runInMode === "SystemModeWithoutSharing") add("no-sharing", null);
  const latest = parseInt(latestApi, 10);
  const own = parseInt(m.apiVersion, 10);
  if (latest && own && latest - own >= OLD_VERSIONS) add("old-api-version", null, `Version ${own}; the newest is ${latest}`);

  return issues.map((x, i) => ({x, i})).sort((a, b) => ORDER[a.x.severity] - ORDER[b.x.severity] || a.i - b.i).map(o => o.x);
}

// Flows of installed packages can't be changed here, so they are not scanned.
// orgNamespace: a packaging org's own prefix, whose flows are the team's own.
export function splitManaged(rows, orgNamespace = "") {
  const own = rows.filter(r => !r.NamespacePrefix || r.NamespacePrefix === orgNamespace);
  return {own, managed: rows.length - own.length};
}

export function countIssues(issues) {
  const c = {high: 0, medium: 0, low: 0};
  for (const i of issues) c[i.severity]++;
  return c;
}

// For the AI: the findings as plain lines.
export function issuesText(issues) {
  return issues.map((i, n) => `${n + 1}. [${i.severity}] ${i.label}${i.elementLabel ? ` — "${i.elementLabel}"` : ""}${i.detail ? ` (${i.detail})` : ""}`).join("\n");
}
