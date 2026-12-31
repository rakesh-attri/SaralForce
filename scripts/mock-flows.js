// Mock org for ⚡ AI Flows: Lead / Contact / Opportunity / Case fields, the
// Tooling API Flow create (Draft version), version and definition queries,
// activation and delete, custom notification types, and deterministic AI
// replies for the plan and the spec of Salesforce's four sample instructions.
const flows = new Map(); // version id → {name, label, version, definitionId, active, meta}
let seq = 0;
// An existing active flow to open and change: a record-triggered Case flow
// with a step AI Flows keeps as it is (a collection sort).
export const SEEDED_FLOW = {
  label: "Case Escalation Alert", processType: "AutoLaunchedFlow", status: "Active", apiVersion: 68,
  processMetadataValues: [{name: "CanvasMode", value: {stringValue: "AUTO_LAYOUT_CANVAS"}}],
  start: {locationX: 50, locationY: 0, object: "Case", recordTriggerType: "Update", triggerType: "RecordAfterSave", filterLogic: "and",
    filters: [{field: "Status", operator: "EqualTo", value: {stringValue: "Escalated"}}], connector: {targetReference: "Get_Open_Cases"}},
  recordLookups: [{name: "Get_Open_Cases", label: "Get Open Cases", locationX: 0, locationY: 0, object: "Case", getFirstRecordOnly: false, storeOutputAutomatically: true,
    assignNullValuesIfNoRecordsFound: false, filterLogic: "and", filters: [{field: "AccountId", operator: "EqualTo", value: {elementReference: "$Record.AccountId"}}],
    connector: {targetReference: "Sort_Cases"}}],
  collectionProcessors: [{name: "Sort_Cases", label: "Sort Cases", locationX: 0, locationY: 0, collectionProcessorType: "SortCollectionProcessor",
    collectionReference: "Get_Open_Cases", sortOptions: [{sortField: "Priority", sortOrder: "Asc"}], connector: {targetReference: "Raise_Priority"}}],
  recordUpdates: [{name: "Raise_Priority", label: "Raise Priority", locationX: 0, locationY: 0, inputReference: "$Record",
    inputAssignments: [{field: "Priority", value: {stringValue: "High"}}]}]
};
flows.set("301dN0000AF0000AAA", {name: "Case_Escalation_Alert", label: SEEDED_FLOW.label, version: 1, definitionId: "300dN0000AF0000AAA", active: true, meta: SEEDED_FLOW});

export function addFlowDescribes(describes, field) {
  const pick = values => ({picklistValues: values.map(v => ({value: v, label: v, active: true}))});
  const owner = field("OwnerId", "reference", "Owner ID", {referenceTo: ["User", "Group"], relationshipName: "Owner"});
  const add = (name, label, fields) => {
    const d = describes[name] || {name, label, labelPlural: label + "s", custom: false, queryable: true, createable: true, updateable: true, fields: [field("Id", "id")]};
    for (const f of fields) if (!d.fields.some(x => x.name === f.name)) d.fields.push(f);
    describes[name] = d;
  };
  add("Lead", "Lead", [field("LastName", "string", "Last Name", {nillable: false}), field("FirstName", "string", "First Name"),
    field("Name", "string", "Full Name", {createable: false, updateable: false}), field("Company", "string", "Company", {nillable: false}),
    field("LeadSource", "picklist", "Lead Source", pick(["Web", "Phone Inquiry", "Partner Referral", "Purchased List", "Other"])),
    field("Status", "picklist", "Lead Status", {...pick(["Open - Not Contacted", "Working - Contacted", "Closed - Converted", "Closed - Not Converted"]), defaultedOnCreate: true, nillable: false}),
    field("Email", "email", "Email"), owner]);
  add("Contact", "Contact", [field("LastName", "string", "Last Name", {nillable: false}), field("FirstName", "string", "First Name"),
    field("AccountId", "reference", "Account ID", {referenceTo: ["Account"], relationshipName: "Account"}), field("Phone", "phone", "Business Phone"),
    field("Email", "email", "Email"), owner]);
  add("Opportunity", "Opportunity", [field("Name", "string", "Opportunity Name", {nillable: false}),
    field("StageName", "picklist", "Stage", {...pick(["Prospecting", "Qualification", "Proposal/Price Quote", "Closed Won", "Closed Lost"]), nillable: false}),
    field("CloseDate", "date", "Close Date", {nillable: false}), field("Amount", "currency", "Amount"), field("NextStep", "string", "Next Step"),
    field("CreatedDate", "datetime", "Created Date", {createable: false, updateable: false}),
    field("AccountId", "reference", "Account ID", {referenceTo: ["Account"], relationshipName: "Account"}), owner]);
  add("Case", "Case", [field("Subject", "string", "Subject"), field("Priority", "picklist", "Priority", pick(["High", "Medium", "Low"])),
    field("Status", "picklist", "Status", {...pick(["New", "Working", "Escalated", "Closed"]), defaultedOnCreate: true, nillable: false}),
    field("AccountId", "reference", "Account ID", {referenceTo: ["Account"], relationshipName: "Account"}), owner]);
}

// REST: true when handled.
export function flowsRest(req, res, url, json) {
  const p = url.pathname;
  const q = url.searchParams.get("q") || "";
  if (/\/tooling\/sobjects\/Flow\/?$/.test(p) && req.method === "POST") {
    let body = "";
    req.on("data", c => { body += c; });
    req.on("end", () => {
      let b = {};
      try { b = JSON.parse(body || "{}"); } catch { /* empty */ }
      const name = String(b.FullName || "Flow");
      const prior = [...flows.values()].filter(f => f.name === name);
      const id = "301dN0000AF" + String(++seq).padStart(4, "0") + "AAA";
      const definitionId = prior[0] ? prior[0].definitionId : "300dN0000AF" + String(seq).padStart(4, "0") + "AAA";
      flows.set(id, {name, label: (b.Metadata && b.Metadata.label) || name, version: prior.length + 1, definitionId, active: false, meta: b.Metadata || null});
      json(res, 201, {id, success: true, errors: []});
    });
    return true;
  }
  const del = /\/tooling\/sobjects\/Flow\/([A-Za-z0-9]{15,18})\/?$/.exec(p);
  if (del && req.method === "DELETE") { flows.delete(del[1]); res.writeHead(204); res.end(); return true; }
  const def = /\/tooling\/sobjects\/FlowDefinition\/([A-Za-z0-9]{15,18})\/?$/.exec(p);
  if (def && req.method === "PATCH") {
    let body = "";
    req.on("data", c => { body += c; });
    req.on("end", () => {
      let n = 0;
      try { n = JSON.parse(body || "{}").Metadata.activeVersionNumber; } catch { /* 0 */ }
      for (const f of flows.values()) if (f.definitionId === def[1]) f.active = f.version === n;
      res.writeHead(204); res.end();
    });
    return true;
  }
  if (!/\/query\/?$/.test(p)) return false;
  let m;
  if ((m = /FROM Flow WHERE Id = '([^']+)'/i.exec(q)) && flows.has(m[1])) { // others: the Metadata tab's mock flows
    const f = flows.get(m[1]);
    json(res, 200, {totalSize: f ? 1 : 0, done: true, records: f ? [{Id: m[1], VersionNumber: f.version, DefinitionId: f.definitionId, Status: f.active ? "Active" : "Draft", Metadata: f.meta}] : []});
    return true;
  }
  if ((m = /FROM FlowDefinition WHERE DeveloperName = '([^']+)'/i.exec(q)) && /\/tooling\//.test(p)) {
    const list = [...flows.entries()].filter(([, f]) => f.name === m[1]);
    const rec = list.length ? [{Id: list[0][1].definitionId, LatestVersionId: list[list.length - 1][0], ActiveVersionId: (list.find(([, f]) => f.active) || [])[0] || null}] : [];
    json(res, 200, {totalSize: rec.length, done: true, records: rec});
    return true;
  }
  if (/FROM FlowDefinitionView/i.test(q)) {
    const byName = new Map();
    for (const [id, f] of flows) {
      const d = byName.get(f.name) || {ApiName: f.name, Label: f.label || f.name, ProcessType: "AutoLaunchedFlow", IsActive: false, ActiveVersionId: null, LatestVersionId: id, _v: 0,
        TriggerType: f.meta && f.meta.start ? f.meta.start.triggerType || null : null, TriggerObjectOrEventLabel: f.meta && f.meta.start ? f.meta.start.object || null : null};
      if (f.version > d._v) { d._v = f.version; d.LatestVersionId = id; }
      if (f.active) { d.IsActive = true; d.ActiveVersionId = id; }
      byName.set(f.name, d);
    }
    const records = [...byName.values()].map(r => { const out = {...r}; delete out._v; return out; });
    json(res, 200, {totalSize: records.length, done: true, records});
    return true;
  }
  if (/FROM CustomNotificationType/i.test(q)) {
    json(res, 200, {totalSize: 1, done: true, records: [{Id: "0MLdN0000000001AAA", DeveloperName: "Escalation_Alert", CustomNotifTypeName: "Escalation Alert"}]});
    return true;
  }
  return false;
}

// ── Deterministic AI for the samples ──────────────────────────────────
const pick = (re, text) => (re.exec(text) || [])[1] || "";
const nextWednesday = () => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + ((3 - d.getUTCDay() + 7) % 7 || 7));
  return d.toISOString().slice(0, 10);
};
function sampleOf(req) {
  const r = req.toLowerCase();
  if (/phone/.test(r) && /contact/.test(r)) return "phone";
  if (/chatter/.test(r) || (/lead/.test(r) && /web/.test(r))) return "chatter";
  if (/email/.test(r) && /contact/.test(r)) return "email";
  if (/wednesday|every week|schedule/.test(r) && /opportunit/.test(r)) return "schedule";
  if (/priority/.test(r) && /case/.test(r)) return "priority";
  return "chatter";
}
const PLANS = {
  phone: {title: "Copy Account Phone to Contacts", kind: "record", object: "Account", trigger: "after an account is updated and its phone changed",
    steps: ["Update Records: every contact of the account gets the account's phone"], notes: ["One update for all contacts, no loop", "Runs in system context"]},
  chatter: {title: "New Web Lead Chatter Post", kind: "record", object: "Lead", trigger: "after a lead is created with Lead Source = Web",
    steps: ["Post to Chatter on the lead owner's feed: \"New Web lead: {Name} from {Company}.\""], notes: ["If the owner is a queue the post may not be delivered", "Fault handling is not added"]},
  email: {title: "Email Account Owner on New Contact", kind: "record", object: "Contact", trigger: "after a contact is created",
    steps: ["Decision: does the contact have an account?", "Send Email to the account owner with the contact's name"], notes: ["Contacts without an account are skipped"]},
  schedule: {title: "Weekly Next Step for New Opportunities", kind: "scheduled", object: "Opportunity", trigger: "every Wednesday at 10:00",
    steps: ["Decision: created in the last 14 days?", "Update the opportunity's Next Step to \"Assign Executive Sponsor\""], notes: ["A formula works out the date 14 days ago"]},
  priority: {title: "Default Case Priority", kind: "record", object: "Case", trigger: "before a case is saved, when it's created",
    steps: ["Decision: is Priority empty?", "Assignment: Priority = Medium"], notes: ["Before-save: fast, no extra DML"]}
};
const SPECS = {
  phone: {label: "Copy Account Phone to Contacts", type: "record", start: {object: "Account", when: "update", timing: "after", filters: [{field: "Phone", op: "isChanged", value: true}]},
    elements: [{id: "Update_Contacts", type: "updateRecords", label: "Update Contact Phones", object: "Contact",
      filters: [{field: "AccountId", op: "=", value: {ref: "$Record.Id"}}], fields: {Phone: {ref: "$Record.Phone"}}}]},
  chatter: {label: "New Web Lead Chatter Post", type: "record", start: {object: "Lead", when: "create", timing: "after", filters: [{field: "LeadSource", op: "=", value: "Web"}]},
    elements: [{id: "Post_to_Lead_Owner", type: "postToChatter", label: "Post to Lead Owner", target: {ref: "$Record.OwnerId"},
      message: "New Web lead: {!$Record.FirstName} {!$Record.LastName} from {!$Record.Company}."}]},
  email: {label: "Email Account Owner on New Contact", type: "record", start: {object: "Contact", when: "create", timing: "after"},
    elements: [{id: "Has_Account", type: "decision", label: "Has an account?", defaultLabel: "No account",
      outcomes: [{id: "Account_Found", label: "Account found", conditions: [{left: "$Record.AccountId", op: "isNull", value: false}], next: "Email_Owner"}]},
    {id: "Email_Owner", type: "sendEmail", label: "Email the Account Owner", to: [{ref: "$Record.Account.Owner.Email"}],
      subject: "New contact on {!$Record.Account.Name}", body: "{!$Record.FirstName} {!$Record.LastName} was added to {!$Record.Account.Name}."}]},
  schedule: {label: "Weekly Next Step for New Opportunities", type: "scheduled",
    start: {object: "Opportunity", frequency: "weekly", startDate: nextWednesday(), startTime: "10:00"},
    formulas: [{name: "Fourteen_Days_Ago", type: "Date", expression: "{!$Flow.CurrentDate} - 14"}],
    elements: [{id: "Created_Recently", type: "decision", label: "Created in the last 14 days?", defaultLabel: "Older",
      outcomes: [{id: "Recent", label: "Recent", conditions: [{left: "$Record.CreatedDate", op: ">=", value: {ref: "Fourteen_Days_Ago"}}], next: "Set_Next_Step"}]},
    {id: "Set_Next_Step", type: "updateRecords", label: "Set Next Step", record: "$Record", fields: {NextStep: "Assign Executive Sponsor"}}]},
  priority: {label: "Default Case Priority", type: "record", start: {object: "Case", when: "create", timing: "before"},
    elements: [{id: "No_Priority", type: "decision", label: "Priority empty?", defaultLabel: "Has priority",
      outcomes: [{id: "Empty", label: "Empty", conditions: [{left: "$Record.Priority", op: "isNull", value: true}], next: "Set_Medium"}]},
    {id: "Set_Medium", type: "assignment", label: "Set Priority to Medium", items: [{to: "$Record.Priority", op: "set", value: "Medium"}]}]}
};

export function flowsLlm(system, user) {
  if (/You plan Salesforce Flows/.test(system)) {
    const req = pick(/^Request: ([^\n]*)/m, user);
    const s = sampleOf(req);
    const plan = JSON.parse(pick(/^Current plan: (.*)$/m, user) || "null") || PLANS[s];
    const change = pick(/^Change the plan: (.*)$/m, user);
    if (change) plan.steps = [...plan.steps, `Also: ${change}`];
    const answered = /^Answers: /m.test(user) || change;
    const questions = !answered && s === "chatter"
      ? [{id: "fault", text: "Add a fault path that emails the admin if the post fails?", options: [{value: "no", label: "No"}, {value: "yes", label: "Yes"}], default: "no"}]
      : [];
    return JSON.stringify({plan, questions});
  }
  // Chat (Plan / Do): answer, and change the spec when asked.
  if (/You are chatting with the person building this flow/.test(system)) {
    const cur = JSON.parse(pick(/^Current spec: (.*)$/m, user) || "null");
    const msg = pick(/^Message: (.*)$/m, user);
    const problems = (/Problems SaralForce found[^\n]*\n([\s\S]*?)\n(?:Earlier|Message:)/.exec(user) || [])[1] || "";
    if (/why|what|explain|\?$/i.test(msg) && !/fix this problem/i.test(msg)) {
      return JSON.stringify({reply: problems ? `It can't be saved yet because: ${problems.replace(/^- /gm, "").split("\n")[0]} Use Fix it, or ask me to change it.`
        : "It has no problems: Validate in Salesforce, then Save.", spec: null});
    }
    const next = JSON.parse(JSON.stringify(cur));
    if (/fix this problem/i.test(msg)) {
      // Drop every use of a field the validator says doesn't exist.
      const unknown = [...msg.matchAll(/has no field "([^"]+)"/g)].map(x => x[1]);
      const clean = v => (typeof v === "string" ? unknown.reduce((t, fl) => t.split(`{!$Record.${fl}}`).join("").replace(/\s{2,}/g, " ").trim(), v) : v);
      if (next.start) next.start.filters = (next.start.filters || []).filter(fl => !unknown.includes(fl.field));
      for (const e of next.elements) for (const k of Object.keys(e)) e[k] = clean(e[k]);
    } else if (/fault/i.test(msg) && next.elements[0]) {
      const last = next.elements[next.elements.length - 1];
      next.elements.push({id: "Email_Admin", type: "sendEmail", label: "Email the Admin", to: ["admin@example.com"], subject: "Flow failed", body: "{!$Flow.FaultMessage}"});
      last.fault = "Email_Admin";
    } else if (/with an email|without an email|email is not blank/i.test(msg) && next.start) {
      next.start.filters = [...(next.start.filters || []), {field: "Email", op: "isNull", value: false}];
    } else if (/company/i.test(msg) && next.start) {
      next.start.filters = [...(next.start.filters || []), {field: "Company", op: "isNull", value: false}];
    } else return JSON.stringify({reply: "Tell me which step or field to change.", spec: null});
    return JSON.stringify({reply: `Done as asked: ${msg}`, spec: next});
  }
  if (/You write the spec of ONE Salesforce Flow/.test(system)) {
    const cur = JSON.parse(pick(/^Current spec: (.*)$/m, user) || "null");
    if (cur) {
      const change = pick(/^Change: (.*)$/m, user);
      const next = JSON.parse(JSON.stringify(cur));
      if (/company is blank|skip/i.test(change) && next.start) next.start.filters = [...(next.start.filters || []), {field: "Company", op: "isNull", value: false}];
      // Repair: drop what the validator named as unknown.
      const unknown = [...user.matchAll(/has no field "([^"]+)"/g)].map(x => x[1]);
      if (unknown.length && next.start) next.start.filters = (next.start.filters || []).filter(f => !unknown.includes(f.field));
      return JSON.stringify({spec: next, note: change ? `Changed: ${change}` : "Fixed the problems Salesforce would reject."});
    }
    const s = sampleOf(pick(/^Request: ([^\n]*)/m, user));
    return JSON.stringify({spec: SPECS[s], note: PLANS[s].notes[0]});
  }
  return null;
}

export function resetFlows() { flows.clear(); seq = 0; }
