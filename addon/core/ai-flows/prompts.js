// AI Flows: what the AI is asked, and the sample instructions on the start
// screen. Two steps, as in Salesforce's own Flow AI: a plan the user approves
// (with at most three questions), then the spec. Pure.
import {ELEMENT_TYPES} from "./spec.js";

const str = v => (v == null ? "" : String(v));

// Salesforce's four samples first, then a few more.
export const SAMPLES = [
  {title: "Update Related Records When a Record Changes", text: "Create a flow that starts when an account is updated and copies over the account's phone number to all the related contacts."},
  {title: "Send a Notification", text: "Create a flow that sends a Chatter post to the lead owner whenever a new lead is created with a Lead Source of Web. The post includes the lead's name and company."},
  {title: "Send an Email", text: "Create a flow that sends an email notification to the account owner any time a new contact is added to the account."},
  {title: "Update Records on a Schedule", text: "Create a flow that runs every Wednesday at 10:00 AM. The flow finds all opportunities that were created within the last 14 days and updates the Opportunity Next Step field to Assign Executive Sponsor."},
  {title: "Set Default Values Before Save", text: "When a case is created with no priority, set its priority to Medium before it is saved."},
  {title: "Stop Bad Data", text: "Stop users from closing an opportunity as Closed Won when the Amount is empty, with an error message."}
];

export const TIPS = ["When the flow starts, and on which object", "The actions you want the flow to take",
  "Object and field names for criteria and actions", "Criteria to identify specific records"];

// Org context as compact text: only names, labels, types and allowed values.
export function contextText(ctx) {
  const c = ctx || {};
  const lines = [];
  const objs = Object.entries(c.objects || {});
  if (objs.length) {
    for (const [name, o] of objs) {
      lines.push(`Fields of ${name} (${o.label || name}) — name | type | flags | values:`);
      for (const f of o.fields || []) {
        const flags = [f.required ? "required" : "", f.createable === false && f.updateable === false ? "read-only" : "", f.ref ? "lookup to " + f.ref : ""].filter(Boolean).join(",");
        lines.push(`  ${f.name} | ${f.type}${flags ? " | " + flags : ""}${f.values && f.values.length ? " | " + f.values.join(", ") : ""}`);
      }
    }
  }
  if (c.otherObjects && c.otherObjects.length) lines.push(`Other objects that may be meant: ${c.otherObjects.map(o => `${o.name} (${o.label})`).join(", ")}.`);
  if (c.notificationTypes && c.notificationTypes.length) lines.push(`Custom notification types (API names): ${c.notificationTypes.map(n => n.devName).join(", ")}.`);
  return lines.join("\n");
}

export function planSystem(ctx) {
  return [
    "You plan Salesforce Flows for SaralForce's AI Flows, like Salesforce's own Flow AI agent. Don't write metadata yet.",
    "Flow kinds: record-triggered (on create, update, create or update, or delete; before save for changing the same record fast, after save for everything else), scheduled, autolaunched.",
    `Steps you can use: ${ELEMENT_TYPES.join(", ")}.`,
    contextText(ctx),
    "Reply with JSON only: {\"plan\": {\"title\": flow label, \"kind\": \"record\"|\"scheduled\"|\"autolaunched\", \"object\": API name,",
    " \"trigger\": one line on when it runs, \"steps\": [one plain line per step, in order], \"notes\": [fault handling, limits, security, assumptions]},",
    " \"questions\": [{\"id\", \"text\", \"options\": [{\"value\", \"label\"}], \"default\"}]}",
    "Ask at most 3 questions, only what you can't guess sensibly (e.g. which field, who gets notified). Use the org's real field API names."
  ].filter(Boolean).join("\n");
}

export function planUser({request, answers, plan, change}) {
  const lines = [`Request: ${str(request).trim()}`];
  if (plan) lines.push(`Current plan: ${JSON.stringify(plan)}`);
  if (change) lines.push(`Change the plan: ${str(change).trim()}`, "Return the full updated plan; ask no more questions.");
  if (answers && Object.keys(answers).length) lines.push(`Answers: ${JSON.stringify(answers)}`, "Return the plan now; ask no more questions.");
  return lines.join("\n");
}

export function specSystem(ctx) {
  return [
    "You write the spec of ONE Salesforce Flow for SaralForce's AI Flows. SaralForce turns the spec into real Flow metadata.",
    "Spec (JSON): {\"label\", \"apiName\", \"description\", \"type\": \"record\"|\"scheduled\"|\"autolaunched\",",
    " \"start\": {\"object\", \"when\": \"create\"|\"update\"|\"createOrUpdate\"|\"delete\", \"timing\": \"before\"|\"after\", \"filters\": [{\"field\", \"op\", \"value\"}], \"filterLogic\": \"and\"|\"or\"|\"1 AND (2 OR 3)\",",
    "   \"frequency\": \"once\"|\"daily\"|\"weekly\" (scheduled), \"startDate\": \"YYYY-MM-DD\", \"startTime\": \"HH:MM\" (scheduled), \"weekday\": \"Mon\"|\"Tue\"|\"Wed\"|\"Thu\"|\"Fri\"|\"Sat\"|\"Sun\" (weekly)},",
    " \"variables\": [{\"name\", \"type\": \"String\"|\"Number\"|\"Boolean\"|\"Date\"|\"DateTime\"|\"Currency\"|\"SObject\", \"object\", \"collection\": true|false}],",
    " \"formulas\": [{\"name\", \"type\", \"expression\": e.g. \"{!$Flow.CurrentDate} - 14\"}] (use a formula's name like a variable),",
    " \"first\": id of the first step, \"elements\": [step, …]}",
    "Every step: {\"id\" (API name, letters/numbers/underscores), \"type\", \"label\", \"next\": id of the following step or \"\" to end, \"fault\": id on error or \"\"} plus:",
    "  getRecords {\"object\", \"filters\": [{\"field\", \"op\", \"value\"}], \"getFirst\": true|false, \"sortBy\", \"sortOrder\": \"Asc\"|\"Desc\"} — later steps use its id: \"Get_Account.Name\" (first record) or the id itself (a collection).",
    "  decision {\"outcomes\": [{\"id\", \"label\", \"logic\": \"and\"|\"or\"|\"1 AND (2 OR 3)\", \"conditions\": [{\"left\": \"$Record.Field\", \"op\", \"value\"}], \"next\"}], \"defaultLabel\", \"next\" (default path)}",
    "  assignment {\"items\": [{\"to\": \"$Record.Field\" or a variable, \"op\": \"set\"|\"add\", \"value\"}]}",
    "  createRecords {\"object\", \"fields\": {\"Field\": value}}",
    "  updateRecords {\"record\": \"$Record\" (the triggering record) | \"\", \"object\", \"filters\", \"fields\": {\"Field\": value}}",
    "  deleteRecords {\"record\" | \"object\" + \"filters\"}",
    "  loop {\"collection\": id of a getRecords with getFirst false, \"each\": first step inside the loop, \"next\": step after the loop} — use the loop id for the current item: \"Loop_Contacts.Phone\".",
    "  sendEmail {\"to\": [value], \"subject\", \"body\"}   postToChatter {\"target\": value (record or user Id), \"message\"}",
    "  notification {\"notificationType\": API name, \"recipients\": [value], \"title\", \"body\", \"target\": value}   subflow {\"flow\", \"inputs\": {}}   customError {\"message\"}",
    "op: = != > < >= <= contains startsWith endsWith isNull isChanged wasSet. A value is text, a number, true/false or {\"ref\": \"$Record.Field\"};",
    " text may include merge fields like \"New lead {!$Record.Name}\". For a relative date (\"in the last 14 days\") add a formula and compare to {\"ref\": formula name}.",
    "Rules: use only the fields listed below; $Record is the triggering record, $Record__Prior its old values (update only). In a before-save flow only Decision and Assignment",
    " (to $Record.Field) are allowed. Prefer updating related records with one updateRecords (object + filters) over a loop. Add a fault path only when asked.",
    contextText(ctx),
    "Reply with JSON only: {\"spec\": {…}, \"note\": \"one short line on what you assumed\"}"
  ].filter(Boolean).join("\n");
}

export function specUser({request, plan, answers, spec, change, errors}) {
  if (spec) {
    const lines = [`Current spec: ${JSON.stringify(spec)}`];
    if (change) lines.push(`Change: ${str(change).trim()}`);
    if (errors && errors.length) lines.push(`Salesforce would reject it:\n- ${errors.join("\n- ")}`, "Fix only these problems.");
    lines.push("Return the full updated spec.");
    return lines.join("\n");
  }
  return [`Request: ${str(request).trim()}`, plan ? `Approved plan: ${JSON.stringify(plan)}` : "",
    answers && Object.keys(answers).length ? `Answers: ${JSON.stringify(answers)}` : "", "Write the spec now."].filter(Boolean).join("\n");
}

// The plan reply cleaned up.
export function parsePlan(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const p = r.plan && typeof r.plan === "object" ? r.plan : {};
  const list = v => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
  return {
    plan: {title: str(p.title).trim(), kind: str(p.kind).trim(), object: str(p.object).trim(), trigger: str(p.trigger).trim(), steps: list(p.steps), notes: list(p.notes)},
    questions: (Array.isArray(r.questions) ? r.questions : []).filter(q => q && (q.text || q.id)).slice(0, 3).map(q => ({
      id: str(q.id || q.text).trim(), text: str(q.text || q.id).trim(),
      options: (Array.isArray(q.options) ? q.options : []).map(o => (typeof o === "string" ? {value: o, label: o} : {value: str(o.value != null ? o.value : o.label), label: str(o.label || o.value)}))
        .filter(o => o.value).slice(0, 5),
      default: str(q.default)
    }))
  };
}

// Chat about the flow being built (Plan / Do): the AI answers in words and,
// when the message asks for a change, returns the whole updated spec.
export function chatSystem(ctx) {
  return specSystem(ctx).replace(/Reply with JSON only:[^\n]*$/,
    "You are chatting with the person building this flow. Answer their message in plain words.\n" +
    "Reply with JSON only: {\"reply\": \"1-3 short sentences: the answer, or what you changed and why\",\n" +
    " \"spec\": the FULL updated spec when the message asks for a change (or a fix), otherwise null}");
}

export function chatUser({spec, message, problems = [], history = [], kept = []}) {
  return [`Current spec: ${JSON.stringify(spec)}`,
    kept.length ? `Steps kept as they are (not in the spec; you can't change them, but "next" can point to their id): ${kept.map(k => `${k.id} (${k.type}, "${k.label}")`).join(", ")}.` : "",
    problems.length ? `Problems SaralForce found (the flow can't be saved until they're fixed):\n- ${problems.join("\n- ")}` : "No problems found.",
    history.length ? `Earlier in this chat:\n${history.map(m => `${m.role === "user" ? "User" : "You"}: ${m.text}`).join("\n")}` : "",
    `Message: ${String(message || "").trim()}`].filter(Boolean).join("\n");
}
