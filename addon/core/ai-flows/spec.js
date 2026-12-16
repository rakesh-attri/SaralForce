// AI Flows: the compact Flow spec the AI writes, cleaned up and checked
// against the org before anything is compiled or sent to Salesforce. Pure.
//
// Spec:
//   {label, apiName, description, type: "record" | "scheduled" | "autolaunched",
//    start: {object, when: create|update|createOrUpdate|delete, timing: before|after,
//            filters: [{field, op, value}], filterLogic, frequency: once|daily|weekly, startDate, startTime},
//    variables: [{name, type: String|Number|Boolean|Date|DateTime|Currency|SObject, object, collection}],
//    formulas: [{name, type: String|Number|Boolean|Date|DateTime|Currency, expression}],
//    first: element id, elements: [{id, type, label, next, fault, …config}]}
// Element types and their config:
//   getRecords {object, filters, getFirst (true), sortBy, sortOrder}
//   decision {outcomes: [{id, label, logic: and|or, conditions: [{left, op, value}], next}], defaultLabel, next (default path)}
//   assignment {items: [{to, op: set|add, value}]}
//   createRecords {object, fields: {Field: value}}
//   updateRecords {record: "$Record" | ref, object, filters, fields: {Field: value}}
//   deleteRecords {record | object + filters}
//   loop {collection, each (first element inside), next (after the loop)}
//   sendEmail {to: [value], subject, body}
//   postToChatter {target, message}
//   notification {notificationType, recipients: [value], title, body, target}
//   subflow {flow, inputs: {name: value}}
//   customError {message}
// A value is a literal (text, number, true/false) or {ref: "$Record.Field"};
// text may embed merge fields like "Hi {!$Record.Name}".
import {apiNameOf, API_NAME_RE} from "../ai-builder/kinds/people.js";

const str = v => (v == null ? "" : String(v));
const arr = v => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);

export const FLOW_TYPES = ["record", "scheduled", "autolaunched"];
export const ELEMENT_TYPES = ["getRecords", "decision", "assignment", "createRecords", "updateRecords", "deleteRecords", "loop",
  "sendEmail", "postToChatter", "notification", "subflow", "customError"];
export const ELEMENT_LABEL = {getRecords: "Get Records", decision: "Decision", assignment: "Assignment", createRecords: "Create Records",
  updateRecords: "Update Records", deleteRecords: "Delete Records", loop: "Loop", sendEmail: "Send Email", postToChatter: "Post to Chatter",
  notification: "Send Notification", subflow: "Subflow", customError: "Custom Error"};
export const OPS = {"=": "EqualTo", "!=": "NotEqualTo", ">": "GreaterThan", "<": "LessThan", ">=": "GreaterThanOrEqualTo", "<=": "LessThanOrEqualTo",
  contains: "Contains", startsWith: "StartsWith", endsWith: "EndsWith", isNull: "IsNull", isChanged: "IsChanged", wasSet: "WasSet"};
const OP_ALIASES = {equals: "=", eq: "=", EqualTo: "=", notEqual: "!=", ne: "!=", NotEqualTo: "!=", gt: ">", GreaterThan: ">", lt: "<", LessThan: "<",
  gte: ">=", GreaterThanOrEqualTo: ">=", lte: "<=", LessThanOrEqualTo: "<=", Contains: "contains", StartsWith: "startsWith", EndsWith: "endsWith",
  IsNull: "isNull", IsChanged: "isChanged", WasSet: "wasSet"};
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Condition logic: "and", "or", or custom like "1 AND (2 OR 3)" (numbers 1..count).
export function logicProblem(logic, count) {
  const l = str(logic).trim();
  if (!l || /^(and|or)$/i.test(l)) return "";
  if (!/^[\d\s()]+(?:\s*(?:AND|OR|NOT)\s*[\d\s()]+)*$/i.test(l.replace(/\bNOT\b/gi, " NOT "))) return `"${l}" isn't valid condition logic (use numbers with AND, OR, NOT and brackets).`;
  const nums = (l.match(/\d+/g) || []).map(Number);
  if (nums.some(n => n < 1 || n > count)) return `"${l}" uses a condition number that doesn't exist (there are ${count}).`;
  return "";
}
export const VAR_TYPES = ["String", "Number", "Boolean", "Date", "DateTime", "Currency", "SObject"];

const normOp = op => { const o = str(op).trim(); return OPS[o] ? o : OP_ALIASES[o] || o; };
const normValue = v => (v && typeof v === "object" && !Array.isArray(v) ? (v.ref != null ? {ref: str(v.ref).trim()} : {ref: ""}) : v);
const normCond = c => ({left: str(c && (c.left || c.field)).trim(), op: normOp(c && (c.op || c.operator)), value: normValue(c ? c.value : "")});
const normFilter = f => ({field: str(f && (f.field || f.left)).trim(), op: normOp(f && (f.op || f.operator)), value: normValue(f ? f.value : "")});
const idOf = (v, fallback) => apiNameOf(str(v) || fallback, 80) || fallback;

export function normalizeFlowSpec(spec) {
  const s = spec && typeof spec === "object" ? spec : {};
  const type = FLOW_TYPES.includes(s.type) ? s.type : s.start && s.start.object && s.start.when ? "record" : s.start && s.start.frequency ? "scheduled" : "autolaunched";
  const label = str(s.label).trim() || "New Flow";
  const st = s.start || {};
  const start = {
    object: str(st.object).trim(),
    when: ["create", "update", "createOrUpdate", "delete"].includes(st.when) ? st.when : type === "record" ? "createOrUpdate" : "",
    timing: st.timing === "before" ? "before" : "after",
    filters: arr(st.filters).map(normFilter).filter(f => f.field),
    filterLogic: str(st.filterLogic).trim() || "and",
    frequency: ["once", "daily", "weekly"].includes(st.frequency) ? st.frequency : type === "scheduled" ? "daily" : "",
    startDate: str(st.startDate).trim(),
    startTime: str(st.startTime).trim(),
    weekday: WEEKDAYS.find(d => d.toLowerCase() === str(st.weekday).trim().toLowerCase().slice(0, 3)) || ""
  };
  const ids = new Set();
  const uniq = id => { let n = id; for (let i = 2; ids.has(n); i++) n = `${id}_${i}`; ids.add(n); return n; };
  const elements = arr(s.elements).filter(e => e && typeof e === "object").map((e, i) => {
    const t = ELEMENT_TYPES.includes(e.type) ? e.type : str(e.type);
    const id = uniq(idOf(e.id || e.name, `${t || "Step"}_${i + 1}`));
    const out = {id, type: t, label: str(e.label).trim() || ELEMENT_LABEL[t] || id, next: str(e.next).trim(), fault: str(e.fault).trim()};
    if (t === "getRecords") Object.assign(out, {object: str(e.object).trim(), filters: arr(e.filters).map(normFilter).filter(f => f.field),
      getFirst: e.getFirst !== false, sortBy: str(e.sortBy).trim(), sortOrder: e.sortOrder === "Desc" ? "Desc" : "Asc"});
    if (t === "decision") Object.assign(out, {defaultLabel: str(e.defaultLabel).trim() || "Default Outcome",
      outcomes: arr(e.outcomes).filter(Boolean).map((o, j) => ({id: idOf(o.id || o.label, `${id}_Outcome_${j + 1}`), label: str(o.label).trim() || `Outcome ${j + 1}`,
        logic: str(o.logic).trim() || "and", conditions: arr(o.conditions).map(normCond).filter(c => c.left), next: str(o.next).trim()}))});
    if (t === "assignment") Object.assign(out, {items: arr(e.items).filter(Boolean).map(a => ({to: str(a.to).trim(), op: a.op === "add" ? "add" : "set", value: normValue(a.value)}))
      .filter(a => a.to)});
    if (t === "createRecords") Object.assign(out, {object: str(e.object).trim(), fields: e.fields && typeof e.fields === "object" ? {...e.fields} : {}});
    if (t === "updateRecords" || t === "deleteRecords") Object.assign(out, {record: str(e.record).trim(), object: str(e.object).trim(),
      filters: arr(e.filters).map(normFilter).filter(f => f.field), ...(t === "updateRecords" ? {fields: e.fields && typeof e.fields === "object" ? {...e.fields} : {}} : {})});
    if (t === "loop") Object.assign(out, {collection: str(e.collection).trim(), each: str(e.each).trim()});
    if (t === "sendEmail") Object.assign(out, {to: arr(e.to).map(normValue), subject: str(e.subject), body: str(e.body)});
    if (t === "postToChatter") Object.assign(out, {target: normValue(e.target), message: str(e.message)});
    if (t === "notification") Object.assign(out, {notificationType: str(e.notificationType).trim(), recipients: arr(e.recipients).map(normValue),
      title: str(e.title), body: str(e.body), target: normValue(e.target)});
    if (t === "subflow") Object.assign(out, {flow: str(e.flow).trim(), inputs: e.inputs && typeof e.inputs === "object" ? {...e.inputs} : {}});
    if (t === "customError") Object.assign(out, {message: str(e.message)});
    return out;
  });
  // Element ids the AI wrote differently ("Get Contacts") point at the cleaned id.
  const byLoose = new Map(elements.map(e => [e.id.toLowerCase(), e.id]));
  const fixRef = r => (r ? byLoose.get(apiNameOf(r, 80).toLowerCase()) || r : r);
  for (const e of elements) {
    e.next = fixRef(e.next); e.fault = fixRef(e.fault);
    if (e.type === "loop") e.each = fixRef(e.each);
    if (e.type === "decision") for (const o of e.outcomes) o.next = fixRef(o.next);
  }
  return {
    label,
    apiName: str(s.apiName).trim() || apiNameOf(label, 80) || "New_Flow",
    description: str(s.description).trim(),
    type,
    start,
    variables: arr(s.variables).filter(Boolean).map(v => ({name: idOf(v.name, "var"), type: VAR_TYPES.includes(v.type) ? v.type : "String",
      object: str(v.object).trim(), collection: !!v.collection})),
    formulas: arr(s.formulas).filter(f => f && f.expression).map(f => ({name: idOf(f.name, "formula"), type: VAR_TYPES.includes(f.type) && f.type !== "SObject" ? f.type : "String",
      expression: str(f.expression)})),
    first: fixRef(str(s.first).trim()) || (elements[0] ? elements[0].id : ""),
    elements
  };
}

// Every element's outgoing connections: [{target, label}].
export function nextsOf(e) {
  const out = [];
  if (e.type === "decision") {
    for (const o of e.outcomes) out.push({target: o.next, label: o.label});
    out.push({target: e.next, label: e.defaultLabel});
  } else if (e.type === "loop") {
    out.push({target: e.each, label: "For each"}, {target: e.next, label: "After last"});
  } else out.push({target: e.next, label: ""});
  if (e.fault) out.push({target: e.fault, label: "Fault"});
  return out.filter(x => x.target);
}

// References inside a value / text: "$Record.Field", "Get_Account.Name", "{!var}".
function refsIn(v) {
  if (v && typeof v === "object") return v.ref ? [v.ref] : [];
  return [...str(v).matchAll(/\{!([^}]+)\}/g)].map(m => m[1].trim());
}

// {spec, errors, warnings}. ctx: {objects: {Name: {fields: [{name, label, type, values, createable, updateable, required}]}}}
export function validateFlowSpec(raw, ctx = {}) {
  const spec = normalizeFlowSpec(raw);
  const errors = [];
  const warnings = [];
  const objects = (ctx && ctx.objects) || {};
  const objectKnown = name => !Object.keys(objects).length || !!objects[name];
  const fieldsOf = name => (objects[name] && objects[name].fields) || null;
  const field = (obj, f) => { const fs = fieldsOf(obj); return fs ? fs.find(x => x.name.toLowerCase() === str(f).toLowerCase()) : undefined; };
  const checkField = (obj, f, where, mode) => {
    const fs = fieldsOf(obj);
    if (!fs || str(f).toLowerCase() === "id") return;
    const fd = field(obj, f);
    if (!fd) { errors.push(`${where}: ${obj} has no field "${f}".`); return; }
    if (mode === "create" && fd.createable === false) errors.push(`${where}: ${obj}.${fd.name} can't be set when a record is created.`);
    if (mode === "update" && fd.updateable === false) errors.push(`${where}: ${obj}.${fd.name} can't be changed.`);
  };
  const checkPicklist = (obj, f, value, where) => {
    const fd = field(obj, f);
    if (fd && /picklist/.test(fd.type) && fd.values && fd.values.length && typeof value === "string" && !/\{!/.test(value) && value &&
      !fd.values.includes(value)) errors.push(`${where}: "${value}" is not a value of ${obj}.${fd.name} (${fd.values.slice(0, 12).join(", ")}).`);
  };

  if (!API_NAME_RE.test(spec.apiName)) errors.push(`API name "${spec.apiName}" must start with a letter and use only letters, numbers and single underscores.`);
  if ((ctx.existingFlows || []).some(n => n.toLowerCase() === spec.apiName.toLowerCase())) {
    warnings.push(`A flow named ${spec.apiName} already exists: saving adds a new version of it.`);
  }
  if (spec.type === "record") {
    if (!spec.start.object) errors.push("A record-triggered flow needs its object.");
    else if (!objectKnown(spec.start.object)) errors.push(`No object "${spec.start.object}" in this org.`);
    spec.start.filters.forEach((f, i) => {
      if (!OPS[f.op]) errors.push(`Start condition ${i + 1}: operator "${f.op}" isn't one of ${Object.keys(OPS).join(" ")}.`);
      checkField(spec.start.object, f.field, `Start condition ${i + 1}`);
      checkPicklist(spec.start.object, f.field, f.value, `Start condition ${i + 1}`);
      if (f.op === "isChanged" && spec.start.when === "delete") errors.push(`Start condition ${i + 1}: "is changed" can't be used when the flow runs on delete.`);
      if (f.op === "isChanged" && spec.start.when === "create") errors.push(`Start condition ${i + 1}: "is changed" can't be used when the flow runs on create only.`);
    });
  }
  if (spec.start.filters.length) { const lp = logicProblem(spec.start.filterLogic, spec.start.filters.length); if (lp) errors.push(`Start conditions: ${lp}`); }
  if (spec.type === "scheduled" && spec.start.frequency === "weekly" && !spec.start.weekday && !/^\d{4}-\d{2}-\d{2}$/.test(spec.start.startDate)) {
    warnings.push("Weekly schedule: no day given, so it runs on the day after it's saved.");
  }
  if (spec.type === "scheduled" && spec.start.startTime && !/^\d{2}:\d{2}(:\d{2})?/.test(spec.start.startTime)) {
    errors.push(`Start time "${spec.start.startTime}" must be like 10:00.`);
  }
  if (!spec.elements.length) errors.push("The flow has no steps.");
  // Steps of an existing flow kept as they are: {id: [ids they lead to]}.
  const keptIds = (ctx && ctx.kept) || {};
  const ids = new Set([...spec.elements.map(e => e.id), ...Object.keys(keptIds).filter(k => !k.startsWith("__"))]);
  const vars = new Set([...spec.variables.map(v => v.name), ...spec.formulas.map(f => f.name)]);
  // $Record: the triggering record, or each record a scheduled flow runs on.
  const hasRecord = spec.type === "record" || (spec.type === "scheduled" && !!spec.start.object);
  const before = spec.type === "record" && spec.start.timing === "before";
  const prior = spec.type === "record" && (spec.start.when === "update" || spec.start.when === "createOrUpdate");
  // Which element ids are references to records / collections.
  const okRef = ref => {
    const head = str(ref).split(".")[0];
    if (head === "$Record") return hasRecord;
    if (head === "$Record__Prior") return prior;
    if (/^\$(Flow|User|Api|Organization|Profile|UserRole|Setup|Label|Permission|System)$/.test(head)) return true;
    return ids.has(head) || vars.has(head) || spec.elements.some(e => e.type === "loop" && head === e.id);
  };
  const checkRefs = (v, where) => {
    for (const r of refsIn(v)) {
      if (!okRef(r)) errors.push(`${where}: "${r}" doesn't point to anything in this flow.`);
      const parts = r.split(".");
      if (parts[0] === "$Record" && parts.length === 2 && hasRecord) checkField(spec.start.object, parts[1], where);
    }
  };
  if (spec.first && !ids.has(spec.first)) errors.push(`The flow starts at "${spec.first}", which isn't a step.`);
  for (const e of spec.elements) {
    const at = `${e.label} (${e.id})`;
    if (!ELEMENT_TYPES.includes(e.type)) { errors.push(`${at}: "${e.type}" isn't a step type SaralForce builds (${ELEMENT_TYPES.join(", ")}).`); continue; }
    for (const x of nextsOf(e)) if (!ids.has(x.target)) errors.push(`${at}: goes to "${x.target}", which isn't a step.`);
    if (e.type === "getRecords") {
      if (!e.object) errors.push(`${at}: pick the object to get.`);
      else if (!objectKnown(e.object)) errors.push(`${at}: no object "${e.object}" in this org.`);
      e.filters.forEach((f, i) => { checkField(e.object, f.field, `${at} filter ${i + 1}`); checkPicklist(e.object, f.field, f.value, `${at} filter ${i + 1}`); checkRefs(f.value, `${at} filter ${i + 1}`); });
      if (e.object && !e.filters.length) warnings.push(`${at}: no filters, so it gets every ${e.object} record (Salesforce stops at 50,000).`);
    }
    if (e.type === "decision") {
      if (!e.outcomes.length) errors.push(`${at}: a decision needs at least one outcome.`);
      for (const o of e.outcomes) {
        if (!o.conditions.length) errors.push(`${at} → ${o.label}: add a condition.`);
        else { const lp = logicProblem(o.logic, o.conditions.length); if (lp) errors.push(`${at} → ${o.label}: ${lp}`); }
        o.conditions.forEach((c, i) => {
          if (!OPS[c.op]) errors.push(`${at} → ${o.label} condition ${i + 1}: operator "${c.op}" isn't valid.`);
          if (!okRef(c.left)) errors.push(`${at} → ${o.label} condition ${i + 1}: "${c.left}" doesn't point to anything in this flow.`);
          const [head, f, deeper] = c.left.split(".");
          if (head === "$Record" && f && !deeper) { checkField(spec.start.object, f, `${at} → ${o.label}`); checkPicklist(spec.start.object, f, c.value, `${at} → ${o.label}`); }
          if (c.op === "isChanged" && !prior) errors.push(`${at} → ${o.label}: "is changed" needs a flow that runs on update.`);
          checkRefs(c.value, `${at} → ${o.label}`);
        });
      }
    }
    if (e.type === "assignment") {
      if (!e.items.length) errors.push(`${at}: nothing is assigned.`);
      for (const a of e.items) {
        if (!okRef(a.to)) errors.push(`${at}: "${a.to}" doesn't point to anything in this flow.`);
        const [head, f, deeper] = a.to.split(".");
        if (head === "$Record" && f && !deeper) checkField(spec.start.object, f, at, "update");
        checkRefs(a.value, at);
      }
    }
    if (e.type === "createRecords") {
      if (!e.object) errors.push(`${at}: pick the object to create.`);
      else if (!objectKnown(e.object)) errors.push(`${at}: no object "${e.object}" in this org.`);
      for (const [f, v] of Object.entries(e.fields)) { checkField(e.object, f, at, "create"); checkPicklist(e.object, f, v, at); checkRefs(v, at); }
      const fs = fieldsOf(e.object);
      if (fs) fs.filter(f => f.required && !Object.keys(e.fields).some(k => k.toLowerCase() === f.name.toLowerCase()))
        .forEach(f => errors.push(`${at}: ${e.object}.${f.name} is required.`));
    }
    if (e.type === "updateRecords" || e.type === "deleteRecords") {
      if (!e.record && !e.object) errors.push(`${at}: say which records (the triggering record or an object with filters).`);
      if (e.record) checkRefs({ref: e.record}, at);
      const obj = e.record === "$Record" ? spec.start.object : e.object;
      if (e.type === "updateRecords") {
        if (!Object.keys(e.fields).length) errors.push(`${at}: no field is set.`);
        for (const [f, v] of Object.entries(e.fields)) { if (obj) { checkField(obj, f, at, "update"); checkPicklist(obj, f, v, at); } checkRefs(v, at); }
      }
      if (!e.record && e.object) e.filters.forEach((f, i) => { checkField(e.object, f.field, `${at} filter ${i + 1}`); checkPicklist(e.object, f.field, f.value, `${at} filter ${i + 1}`); checkRefs(f.value, `${at} filter ${i + 1}`); });
      if (e.type === "updateRecords" && e.record === "$Record" && !before && spec.type === "record") {
        warnings.push(`${at}: updating the triggering record after save makes Salesforce save it again (and run its automation again). A before-save flow does this faster.`);
      }
      if (e.object && !e.record && !e.filters.length) warnings.push(`${at}: no filters, so it changes every ${e.object} record.`);
      if (before && e.record === "$Record") errors.push(`${at}: in a before-save flow, change the triggering record with an Assignment, not ${e.type === "deleteRecords" ? "Delete" : "Update"} Records.`);
    }
    if (e.type === "loop") {
      if (!okRef(e.collection)) errors.push(`${at}: loops over "${e.collection}", which isn't a collection in this flow.`);
      if (!e.each) errors.push(`${at}: say which step runs for each item.`);
    }
    if (e.type === "sendEmail") {
      if (!e.to.length) errors.push(`${at}: who gets the email?`);
      if (!e.subject) errors.push(`${at}: the email needs a subject.`);
      e.to.forEach(v => checkRefs(v, at)); checkRefs(e.subject, at); checkRefs(e.body, at);
    }
    if (e.type === "postToChatter") { if (!e.message) errors.push(`${at}: the post needs a message.`); checkRefs(e.target, at); checkRefs(e.message, at); }
    if (e.type === "notification") {
      if (!e.notificationType) errors.push(`${at}: pick a custom notification type.`);
      else if (ctx.notificationTypes && !ctx.notificationTypes.some(n => n.devName === e.notificationType)) {
        errors.push(`${at}: no custom notification type "${e.notificationType}" (create one in Setup → Custom Notifications).`);
      }
      if (!e.recipients.length) errors.push(`${at}: who gets the notification?`);
    }
    if (e.type === "subflow" && !e.flow) errors.push(`${at}: pick the flow to call.`);
    if (e.type === "customError" && spec.type !== "record") errors.push(`${at}: a Custom Error only works in a record-triggered flow.`);
    if (e.type === "customError" && !e.message) errors.push(`${at}: the error needs a message.`);
    if (before && ["createRecords", "deleteRecords", "sendEmail", "postToChatter", "notification", "subflow"].includes(e.type)) {
      errors.push(`${at}: a before-save flow can only change the triggering record; use an after-save flow for ${ELEMENT_LABEL[e.type]}.`);
    }
  }
  // Reachable from the start; record changes inside a loop.
  const byId = new Map(spec.elements.map(e => [e.id, e]));
  const seen = new Set();
  const walk = id => {
    if (!id || seen.has(id)) return;
    if (keptIds[id]) { seen.add(id); keptIds[id].forEach(walk); return; }
    if (!byId.has(id)) return;
    seen.add(id); for (const x of nextsOf(byId.get(id))) walk(x.target);
  };
  walk(spec.first);
  (keptIds.__start_paths || []).forEach(walk);
  spec.elements.filter(e => !seen.has(e.id)).forEach(e => warnings.push(`${e.label} (${e.id}) is never reached from the start.`));
  for (const l of spec.elements.filter(e => e.type === "loop")) {
    const inside = new Set();
    const go = id => { if (!id || id === l.id || inside.has(id) || !byId.has(id)) return; inside.add(id); for (const x of nextsOf(byId.get(id))) go(x.target); };
    go(l.each);
    for (const id of inside) {
      const e = byId.get(id);
      if (["sendEmail", "postToChatter", "notification"].includes(e.type)) warnings.push(`${e.label} runs inside the loop ${l.label}: one per record, so a big list can hit email or API limits.`);
      if (["getRecords", "createRecords", "updateRecords", "deleteRecords"].includes(e.type)) warnings.push(`${e.label} runs inside the loop ${l.label}: fine for a few records, but it can hit Salesforce limits; collect records and save them once after the loop.`);
    }
  }
  return {spec, errors: [...new Set(errors)], warnings: [...new Set(warnings)]};
}

// "Fix it" without the AI for problems with one obvious fix; null otherwise.
export function autoFixFlow(raw, ctx, problem) {
  const r = directFix(raw, ctx, problem);
  // A fix that changes nothing isn't one: the AI gets the problem instead.
  return r && JSON.stringify(normalizeFlowSpec(r.spec)) !== JSON.stringify(normalizeFlowSpec(raw)) ? r : null;
}

function directFix(raw, ctx, problem) {
  const s = normalizeFlowSpec(raw);
  const p = str(problem);
  let m;
  const edit = (id, fn) => ({...s, elements: s.elements.map(e => (e.id === id ? fn({...e}) : e))});
  const idIn = text => (/\(([A-Za-z][\w]*)\)/.exec(text) || [])[1];
  if (/^API name/.test(p)) return {spec: {...s, apiName: apiNameOf(s.label, 80) || "New_Flow"}, note: `API name set to ${apiNameOf(s.label, 80) || "New_Flow"}.`};
  if ((m = /^The flow starts at "/.exec(p)) && s.elements[0]) return {spec: {...s, first: s.elements[0].id}, note: `The flow starts at ${s.elements[0].label}.`};
  if ((m = /goes to "([^"]+)", which isn't a step/.exec(p))) {
    const id = idIn(p);
    const bad = m[1];
    return {spec: {...s, elements: s.elements.map(e => {
      if (e.id !== id) return e;
      const x = {...e, next: e.next === bad ? "" : e.next, fault: e.fault === bad ? "" : e.fault};
      if (x.type === "decision") x.outcomes = x.outcomes.map(o => (o.next === bad ? {...o, next: ""} : o));
      if (x.type === "loop" && x.each === bad) x.each = "";
      return x;
    })}, note: `That path now ends the flow instead of going to "${bad}".`};
  }
  if ((m = /: (\w+) has no field "([^"]+)"/.exec(p))) {
    const [, obj, f] = m;
    const drop = fields => Object.fromEntries(Object.entries(fields).filter(([k]) => k.toLowerCase() !== f.toLowerCase()));
    if (/^Start condition/.test(p)) return {spec: {...s, start: {...s.start, filters: s.start.filters.filter(x => x.field !== f), filterLogic: "and"}}, note: `Removed the start condition on ${f}.`};
    const id = idIn(p);
    if (id) return {spec: edit(id, e => {
      if (e.fields) e.fields = drop(e.fields);
      if (e.filters) e.filters = e.filters.filter(x => x.field !== f);
      if (e.items) e.items = e.items.filter(a => a.to !== `$Record.${f}`);
      if (e.outcomes) e.outcomes = e.outcomes.map(o => ({...o, conditions: o.conditions.filter(c => c.left !== `$Record.${f}`)}));
      return e;
    }), note: `Removed ${obj}.${f}, which doesn't exist.`};
  }
  if ((m = /"([^"]+)" is not a value of (\w+)\.(\w+) \(([^)]*)\)/.exec(p))) {
    const [, bad, obj, f, list] = m;
    const vals = list.split(", ");
    const close = vals.find(v => v.toLowerCase() === bad.toLowerCase() || v.toLowerCase().startsWith(bad.toLowerCase()));
    if (close) {
      const swap = v => (v === bad ? close : v);
      return {spec: {...s, start: {...s.start, filters: s.start.filters.map(x => ({...x, value: swap(x.value)}))},
        elements: s.elements.map(e => ({...e, ...(e.fields ? {fields: Object.fromEntries(Object.entries(e.fields).map(([k, v]) => [k, swap(v)]))} : {}),
          ...(e.outcomes ? {outcomes: e.outcomes.map(o => ({...o, conditions: o.conditions.map(c => ({...c, value: swap(c.value)}))}))} : {})}))},
      note: `${obj}.${f} set to "${close}".`};
    }
  }
  if (/in a before-save flow, change the triggering record with an Assignment/.test(p)) {
    const id = idIn(p);
    const e = s.elements.find(x => x.id === id);
    if (e && e.type === "updateRecords") {
      return {spec: edit(id, x => ({id: x.id, type: "assignment", label: x.label, next: x.next, fault: "",
        items: Object.entries(x.fields).map(([f, v]) => ({to: `$Record.${f}`, op: "set", value: v}))})), note: "The update is now an Assignment on the triggering record (before-save)."};
    }
  }
  if (/a before-save flow can only change the triggering record/.test(p)) return {spec: {...s, start: {...s.start, timing: "after"}}, note: "The flow now runs after the record is saved."};
  if (/"is changed" can't be used when the flow runs on create only/.test(p)) return {spec: {...s, start: {...s.start, when: "createOrUpdate"}}, note: "The flow now runs when a record is created or updated."};
  if (/updating the triggering record after save/.test(p) && !s.elements.some(e => ["createRecords", "deleteRecords", "sendEmail", "postToChatter", "notification", "subflow", "getRecords", "loop"].includes(e.type))) {
    const before = {...s, start: {...s.start, timing: "before"}};
    return {spec: {...before, elements: before.elements.map(x => (x.type === "updateRecords" && x.record === "$Record"
      ? {id: x.id, type: "assignment", label: x.label, next: x.next, fault: "", items: Object.entries(x.fields).map(([f, v]) => ({to: `$Record.${f}`, op: "set", value: v}))} : x))},
    note: "The flow now runs before save and sets the fields with an Assignment."};
  }
  if (/a Custom Error only works in a record-triggered flow/.test(p)) {
    const id = idIn(p);
    return {spec: {...s, elements: s.elements.filter(e => e.id !== id).map(e => ({...e, next: e.next === id ? "" : e.next, fault: e.fault === id ? "" : e.fault,
      ...(e.outcomes ? {outcomes: e.outcomes.map(o => ({...o, next: o.next === id ? "" : o.next}))} : {})}))}, note: "Removed the Custom Error step."};
  }
  if (/isn't valid condition logic|uses a condition number that doesn't exist/.test(p)) {
    if (/^Start conditions/.test(p)) return {spec: {...s, start: {...s.start, filterLogic: "and"}}, note: "Start conditions now all have to match (AND)."};
    const id = idIn(p);
    if (id) return {spec: edit(id, e => ({...e, outcomes: (e.outcomes || []).map(o => (logicProblem(o.logic, o.conditions.length) ? {...o, logic: "and"} : o))})), note: "Conditions now all have to match (AND)."};
  }
  if (/is never reached from the start/.test(p)) {
    const id = idIn(p);
    return {spec: {...s, elements: s.elements.filter(e => e.id !== id)}, note: "Removed the step nothing leads to."};
  }
  return null;
}

// What changed between two specs, in plain lines (for Plan / Do replies).
export function diffSpecs(a, b) {
  const x = normalizeFlowSpec(a);
  const y = normalizeFlowSpec(b);
  const out = [];
  const same = (p, q) => JSON.stringify(p) === JSON.stringify(q);
  if (x.label !== y.label) out.push(`Renamed the flow to "${y.label}".`);
  if (x.type !== y.type) out.push(`Flow type: ${x.type} → ${y.type}.`);
  if (!same(x.start, y.start)) {
    const parts = [];
    if (x.start.object !== y.start.object) parts.push(`object ${y.start.object || "none"}`);
    if (x.start.when !== y.start.when) parts.push(`runs on ${y.start.when}`);
    if (x.start.timing !== y.start.timing) parts.push(`${y.start.timing} save`);
    if (!same(x.start.filters, y.start.filters)) parts.push(`conditions: ${y.start.filters.map(f => `${f.field} ${f.op} ${typeof f.value === "object" ? f.value.ref : f.value}`).join(" AND ") || "none"}`);
    if (x.start.frequency !== y.start.frequency || x.start.startTime !== y.start.startTime) parts.push(`schedule ${y.start.frequency} ${y.start.startTime}`.trim());
    out.push(`Start: ${parts.join("; ") || "changed"}.`);
  }
  const ax = new Map(x.elements.map(e => [e.id, e]));
  const by = new Map(y.elements.map(e => [e.id, e]));
  for (const e of y.elements) if (!ax.has(e.id)) out.push(`Added ${ELEMENT_LABEL[e.type] || e.type} "${e.label}".`);
  for (const e of x.elements) if (!by.has(e.id)) out.push(`Removed "${e.label}".`);
  for (const e of y.elements) {
    const old = ax.get(e.id);
    if (!old || same(old, e)) continue;
    const keys = [...new Set([...Object.keys(old), ...Object.keys(e)])].filter(k => !same(old[k], e[k]));
    out.push(`Changed "${e.label}" (${keys.join(", ")}).`);
  }
  if (!same(x.formulas, y.formulas)) out.push("Changed the formulas.");
  if (!same(x.variables, y.variables)) out.push("Changed the variables.");
  return out;
}

// Steps that can fail and take a fault path.
export const FAULTABLE = ["getRecords", "createRecords", "updateRecords", "deleteRecords", "sendEmail", "postToChatter", "notification", "subflow"];

// "Add fault handling": every step that can fail and has no fault path gets
// one, to a shared step that emails someone ({mode: "email", to}) or stops the
// save with the error ({mode: "error"}, record-triggered flows only).
// {spec, count} — count 0 when every step already had one.
export function addFaultHandling(raw, {mode = "email", to = ""} = {}) {
  const s = normalizeFlowSpec(raw);
  const faultTargets = new Set(s.elements.map(e => e.fault).filter(Boolean));
  const missing = s.elements.filter(e => FAULTABLE.includes(e.type) && !e.fault && !faultTargets.has(e.id));
  if (!missing.length) return {spec: s, count: 0};
  const taken = new Set(s.elements.map(e => e.id));
  let id = "Fault_Handler";
  for (let i = 2; taken.has(id); i++) id = `Fault_Handler_${i}`;
  const handler = mode === "error" && s.type === "record"
    ? {id, type: "customError", label: "Show the error", next: "", fault: "", message: "Something went wrong: {!$Flow.FaultMessage}"}
    : {id, type: "sendEmail", label: "Email the error", next: "", fault: "", to: [to || "{!$User.Email}"],
      subject: `Flow ${s.label} failed`, body: "The flow {!$Flow.InterviewGuid} failed:\n{!$Flow.FaultMessage}"};
  const ids = new Set(missing.map(e => e.id));
  return {spec: normalizeFlowSpec({...s, elements: [...s.elements.map(e => (ids.has(e.id) ? {...e, fault: id} : e)), handler]}), count: missing.length};
}
