import {test} from "node:test";
import assert from "node:assert/strict";
import {normalizeFlowSpec, validateFlowSpec, autoFixFlow, nextsOf, addFaultHandling} from "../../addon/core/ai-flows/spec.js";
import {compileFlow, flowBuilderPath, nextWeekday} from "../../addon/core/ai-flows/compile.js";
import {flowToXml, orderedKeys, flowPackageXml} from "../../addon/core/ai-flows/flow-xml.js";
import {parsePlan, specSystem, SAMPLES} from "../../addon/core/ai-flows/prompts.js";
import {flowDiagram} from "../../addon/core/org-guide.js";
import {flowSteps} from "../../addon/core/metadata.js";
import {addFlowDescribes, flowsLlm, SEEDED_FLOW} from "../../scripts/mock-flows.js";
import {decompileFlow, mergeKept} from "../../addon/core/ai-flows/decompile.js";

// Org context built from the mock org's describes.
const field = (name, type, label, extra = {}) => ({name, type, label: label || name, nillable: true, createable: true, updateable: true, picklistValues: [], ...extra});
const describes = {Account: {name: "Account", label: "Account", fields: [field("Id", "id"), field("Name", "string", "Account Name", {nillable: false}), field("Phone", "phone")]}};
addFlowDescribes(describes, field);
const ctxOf = names => ({objects: Object.fromEntries(names.map(n => [n, {label: n, fields: describes[n].fields.filter(f => f.type !== "id").map(f => ({
  name: f.name, label: f.label, type: f.type, createable: f.createable !== false, updateable: f.updateable !== false,
  required: f.createable !== false && f.nillable === false && !f.defaultedOnCreate && f.type !== "boolean" && f.name !== "OwnerId",
  values: (f.picklistValues || []).map(p => p.value)}))}])), notificationTypes: [{id: "0ML1", devName: "Escalation_Alert"}]});

const LEAD = {label: "New Web Lead Chatter Post", type: "record", start: {object: "Lead", when: "create", timing: "after", filters: [{field: "LeadSource", op: "=", value: "Web"}]},
  elements: [{id: "Post to Lead Owner", type: "postToChatter", target: {ref: "$Record.OwnerId"}, message: "New Web lead: {!$Record.LastName} from {!$Record.Company}."}]};

test("spec: cleaned up (ids, ops, references to renamed steps)", () => {
  const s = normalizeFlowSpec({label: "Route Cases", elements: [{id: "Check it", type: "decision", outcomes: [{label: "High", conditions: [{left: "$Record.Priority", operator: "equals", value: "High"}], next: "Set Owner"}]},
    {id: "Set Owner", type: "assignment", items: [{to: "$Record.OwnerId", value: {ref: "$User.Id"}}]}]});
  assert.equal(s.apiName, "Route_Cases");
  assert.equal(s.elements[0].id, "Check_it");
  assert.equal(s.first, "Check_it");
  assert.equal(s.elements[0].outcomes[0].conditions[0].op, "=");
  assert.equal(s.elements[0].outcomes[0].next, "Set_Owner");
  assert.deepEqual(nextsOf(s.elements[0]).map(x => x.label), ["High"], "no default path set: that outcome ends the flow");
});

test("validate: fields, picklists, references, before-save rules, reachability", () => {
  const ok = validateFlowSpec(LEAD, ctxOf(["Lead"]));
  assert.deepEqual(ok.errors, []);
  const bad = validateFlowSpec({...LEAD, start: {...LEAD.start, filters: [{field: "LeadSource", op: "=", value: "Webb"}, {field: "Colour__c", op: "=", value: "x"}]},
    elements: [{id: "A", type: "createRecords", object: "Contact", fields: {FirstName: "x"}, next: "Nope"}, {id: "Orphan", type: "customError", message: "m"}]}, ctxOf(["Lead", "Contact"]));
  assert.ok(bad.errors.some(e => /"Webb" is not a value of Lead\.LeadSource/.test(e)));
  assert.ok(bad.errors.some(e => /Lead has no field "Colour__c"/.test(e)));
  assert.ok(bad.errors.some(e => /Contact\.LastName is required/.test(e)));
  assert.ok(bad.errors.some(e => /goes to "Nope", which isn't a step/.test(e)));
  assert.ok(bad.warnings.some(w => /Orphan\) is never reached/.test(w)));
  const before = validateFlowSpec({label: "X", type: "record", start: {object: "Case", when: "create", timing: "before"},
    elements: [{id: "U", type: "updateRecords", record: "$Record", fields: {Priority: "Medium"}}, ]}, ctxOf(["Case"]));
  assert.ok(before.errors.some(e => /before-save flow, change the triggering record with an Assignment/.test(e)));
  const changed = validateFlowSpec({label: "X", type: "record", start: {object: "Account", when: "create", filters: [{field: "Phone", op: "isChanged", value: true}]},
    elements: [{id: "E", type: "customError", message: "m"}]}, ctxOf(["Account"]));
  assert.ok(changed.errors.some(e => /"is changed" can't be used/.test(e)));
  // Cross-object references aren't flagged as unknown fields.
  assert.deepEqual(validateFlowSpec({label: "E", type: "record", start: {object: "Contact", when: "create"},
    elements: [{id: "M", type: "sendEmail", to: [{ref: "$Record.Account.Owner.Email"}], subject: "s", body: "b"}]}, ctxOf(["Contact"])).errors, []);
});

test("Fix it: problems with one clear fix are fixed without the AI", () => {
  const ctx = ctxOf(["Lead", "Case", "Account"]);
  const fix = (spec, problem) => autoFixFlow(spec, ctx, problem);
  const webb = {...LEAD, start: {...LEAD.start, filters: [{field: "LeadSource", op: "=", value: "web"}]}};
  assert.equal(fix(webb, 'Start condition 1: "web" is not a value of Lead.LeadSource (Web, Phone Inquiry).').spec.start.filters[0].value, "Web");
  const before = {label: "X", type: "record", start: {object: "Case", when: "create", timing: "before"}, elements: [{id: "U", type: "updateRecords", label: "Upd", record: "$Record", fields: {Priority: "Medium"}}]};
  const asg = fix(before, "Upd (U): in a before-save flow, change the triggering record with an Assignment, not Update Records.").spec.elements[0];
  assert.equal(asg.type, "assignment");
  assert.deepEqual(asg.items, [{to: "$Record.Priority", op: "set", value: "Medium"}]);
  assert.equal(fix({...LEAD, start: {...LEAD.start, filters: [{field: "X__c", op: "=", value: 1}]}}, 'Start condition 1: Lead has no field "X__c".').spec.start.filters.length, 0);
  assert.equal(fix({...LEAD, start: {...LEAD.start, timing: "before"}}, "Post (Post_to_Lead_Owner): a before-save flow can only change the triggering record; use an after-save flow for Post to Chatter.").spec.start.timing, "after");
  assert.equal(fix(LEAD, "Post (Post_to_Lead_Owner): a before-save flow can only change the triggering record; use an after-save flow for Post to Chatter."), null, "already after-save: nothing to fix directly");
  assert.equal(fix({...LEAD, elements: [{...LEAD.elements[0], next: "Gone"}]}, 'Post (Post_to_Lead_Owner): goes to "Gone", which isn\'t a step.').spec.elements[0].next, "");
  assert.equal(fix(LEAD, "Something only the AI can sort out"), null);
});

test("compile: real Flow metadata for each start type and element", () => {
  const meta = compileFlow(LEAD, {apiVersion: "68.0", now: Date.UTC(2026, 11, 10)});
  assert.equal(meta.processType, "AutoLaunchedFlow");
  assert.equal(meta.status, "Draft");
  assert.deepEqual(meta.processMetadataValues.map(p => p.value.stringValue), ["LightningFlowBuilder", "AUTO_LAYOUT_CANVAS", "LightningFlowBuilder"]);
  assert.deepEqual({o: meta.start.object, r: meta.start.recordTriggerType, t: meta.start.triggerType, c: meta.start.connector.targetReference},
    {o: "Lead", r: "Create", t: "RecordAfterSave", c: "Post_to_Lead_Owner"});
  assert.deepEqual(meta.start.filters[0], {field: "LeadSource", operator: "EqualTo", value: {stringValue: "Web"}});
  const post = meta.actionCalls[0];
  assert.equal(post.actionType, "chatterPost");
  assert.equal(post.inputParameters[0].value.elementReference, meta.textTemplates[0].name);
  assert.match(meta.textTemplates[0].text, /\{!\$Record\.Company\}/);

  const sched = compileFlow({label: "Weekly", type: "scheduled", start: {object: "Opportunity", frequency: "weekly", startTime: "10:00"},
    formulas: [{name: "Ago", type: "Date", expression: "{!$Flow.CurrentDate} - 14"}],
    elements: [{id: "D", type: "decision", outcomes: [{id: "R", label: "Recent", conditions: [{left: "$Record.CreatedDate", op: ">=", value: {ref: "Ago"}}], next: "U"}]},
      {id: "U", type: "updateRecords", record: "$Record", fields: {NextStep: "Assign Executive Sponsor"}}]}, {now: Date.UTC(2026, 11, 10)});
  assert.deepEqual(sched.start.schedule, {frequency: "Weekly", startDate: "2026-12-11", startTime: "10:00:00.000Z"});
  assert.equal(sched.start.triggerType, "Scheduled");
  assert.equal(sched.decisions[0].rules[0].conditions[0].operator, "GreaterThanOrEqualTo");
  assert.equal(sched.decisions[0].rules[0].connector.targetReference, "U");
  assert.equal(sched.recordUpdates[0].inputReference, "$Record");
  assert.deepEqual(sched.formulas[0], {name: "Ago", dataType: "Date", expression: "{!$Flow.CurrentDate} - 14"});

  const all = compileFlow({label: "All", type: "autolaunched", elements: [
    {id: "G", type: "getRecords", object: "Contact", getFirst: false, filters: [{field: "AccountId", op: "=", value: "001x"}], next: "L"},
    {id: "L", type: "loop", collection: "G", each: "A", next: "C"},
    {id: "A", type: "assignment", items: [{to: "Ids", op: "add", value: {ref: "L.Id"}}], next: "L"},
    {id: "C", type: "createRecords", object: "Task", fields: {Subject: "Call"}, next: "N", fault: "E"},
    {id: "N", type: "notification", notificationType: "Escalation_Alert", recipients: [{ref: "$User.Id"}], title: "Hi", body: "b", next: "S"},
    {id: "S", type: "subflow", flow: "Other_Flow", inputs: {recordId: "x"}},
    {id: "E", type: "customError", message: "Failed"}], variables: [{name: "Ids", type: "String", collection: true}]},
  {notificationTypes: [{id: "0ML1", devName: "Escalation_Alert"}]});
  assert.equal(all.recordLookups[0].getFirstRecordOnly, false);
  assert.deepEqual([all.loops[0].nextValueConnector.targetReference, all.loops[0].noMoreValuesConnector.targetReference], ["A", "C"]);
  assert.equal(all.recordCreates[0].faultConnector.targetReference, "E");
  // The notification gets its recipients collection filled first.
  assert.equal(all.recordCreates[0].connector.targetReference, "N_SetRecipients");
  assert.equal(all.assignments.find(a => a.name === "N_SetRecipients").connector.targetReference, "N");
  assert.equal(all.actionCalls[0].inputParameters.find(p => p.name === "customNotifTypeId").value.stringValue, "0ML1");
  assert.equal(all.subflows[0].flowName, "Other_Flow");
  assert.equal(flowBuilderPath("301x"), "/builder_platform_interaction/flowBuilder.app?flowId=301x");
});

test("XML: the Flow schema's element order, decimal apiVersion, escaped text", () => {
  const xml = flowToXml(compileFlow(LEAD, {apiVersion: "68.0"}));
  const at = s => xml.indexOf(s);
  // Root alphabetical; elements: name, label, location, then their own fields A→Z.
  assert.ok(at("<actionCalls>") < at("<apiVersion>68.0</apiVersion>") && at("<apiVersion>") < at("<start>") && at("<start>") < at("<status>"));
  const call = xml.slice(at("<actionCalls>"), at("</actionCalls>"));
  assert.ok(call.indexOf("<name>") < call.indexOf("<label>") && call.indexOf("<label>") < call.indexOf("<locationX>") && call.indexOf("<locationY>") < call.indexOf("<actionName>"));
  const start = xml.slice(at("<start>"), at("</start>"));
  assert.ok(start.indexOf("<locationX>") < start.indexOf("<connector>") && start.indexOf("<filters>") < start.indexOf("<object>"));
  assert.deepEqual(orderedKeys({label: "L", name: "N", conditionLogic: "and", connector: {}}, "rules"), ["name", "conditionLogic", "connector", "label"]);
  assert.match(flowToXml({label: "A & <B>"}), /<label>A &amp; &lt;B&gt;<\/label>/);
  assert.match(flowPackageXml("My_Flow", "68.0"), /<members>My_Flow<\/members>\s*<name>Flow<\/name>/);
});

test("the preview diagram is drawn from the compiled metadata", () => {
  const ctx = ctxOf(["Contact"]);
  const spec = JSON.parse(flowsLlm(specSystem(ctx), `Request: ${SAMPLES[2].text}`)).spec;
  const meta = compileFlow(spec);
  const g = flowDiagram(meta);
  assert.equal(g.nodes[0].label, "Start");
  assert.ok(g.nodes.some(n => n.label === "Has an account?" && n.shape === "diamond"));
  assert.ok(g.nodes.some(n => n.label === "Email the Account Owner"));
  assert.ok(g.edges.some(e => /^Account found/.test(e.label || "")));
  assert.ok(g.nodes.some(n => n.id === "f:end"));
  assert.equal(flowSteps(meta).unreachable.length, 0);
});

test("the mock's Salesforce samples all compile with no problems", () => {
  for (const sample of SAMPLES.slice(0, 5)) {
    const r = JSON.parse(flowsLlm("You write the spec of ONE Salesforce Flow", `Request: ${sample.text}`));
    const objs = [...new Set([r.spec.start.object, ...r.spec.elements.map(e => e.object)].filter(Boolean))];
    const v = validateFlowSpec(r.spec, ctxOf(objs));
    assert.deepEqual(v.errors, [], sample.title);
    assert.ok(flowToXml(compileFlow(v.spec, {apiVersion: "68.0"})).includes("<processType>AutoLaunchedFlow</processType>"), sample.title);
  }
  const plan = parsePlan(JSON.parse(flowsLlm("You plan Salesforce Flows", `Request: ${SAMPLES[1].text}`)));
  assert.equal(plan.plan.title, "New Web Lead Chatter Post");
  assert.equal(plan.questions.length, 1);
});

test("chat: change lists, the chat prompt, and the mock's Plan / Do replies", async () => {
  const {diffSpecs} = await import("../../addon/core/ai-flows/spec.js");
  const {chatSystem, chatUser} = await import("../../addon/core/ai-flows/prompts.js");
  const a = {label: "X", type: "record", start: {object: "Contact", when: "create"}, elements: [{id: "M", type: "sendEmail", label: "Mail", to: ["a@b.c"], subject: "s", body: "b"}]};
  const b = {...a, start: {...a.start, filters: [{field: "Email", op: "isNull", value: false}]},
    elements: [{...a.elements[0], subject: "New", fault: "E"}, {id: "E", type: "customError", label: "Stop", message: "m"}]};
  const d = diffSpecs(a, b);
  assert.ok(d.some(x => /^Start: conditions: Email isNull false/.test(x)), d.join(" | "));
  assert.ok(d.includes('Added Custom Error "Stop".'));
  assert.ok(d.some(x => /^Changed "Mail" \(.*subject.*\)/.test(x) && /fault/.test(x)));
  assert.deepEqual(diffSpecs(a, a), []);
  const sys = chatSystem({objects: {}});
  assert.match(sys, /You are chatting with the person building this flow/);
  assert.match(sys, /"spec": the FULL updated spec/);
  const u = chatUser({spec: a, message: "why can't I save?", problems: ['Mail (M): Contact has no field "Colour__c".']});
  assert.match(u, /Problems SaralForce found/);
  const why = JSON.parse(flowsLlm(sys, u));
  assert.equal(why.spec, null);
  assert.match(why.reply, /Colour__c/);
  const change = JSON.parse(flowsLlm(sys, chatUser({spec: a, message: "only contacts with an email"})));
  assert.equal(change.spec.start.filters[0].field, "Email");
});

test("review fixes: weekday, delete prior, update filters, custom logic, new warnings", () => {
  const wed = Date.UTC(2026, 11, 10); // a Thursday
  assert.equal(nextWeekday("Wed", wed), "2026-12-16");
  const sched = {label: "Weekly", type: "scheduled", start: {frequency: "weekly", weekday: "wednesday", startTime: "10:00"},
    elements: [{id: "Get_All", type: "getRecords", object: "Account", getFirst: false}]};
  assert.equal(normalizeFlowSpec(sched).start.weekday, "Wed");
  assert.equal(compileFlow(sched, {now: wed}).start.schedule.startDate, "2026-12-16");
  assert.equal(compileFlow({...sched, start: {...sched.start, startDate: "2026-12-11"}}, {now: wed}).start.schedule.startDate, "2026-12-16");
  const v1 = validateFlowSpec(sched, ctxOf(["Account"]));
  assert.ok(v1.warnings.some(w => /no filters, so it gets every Account/.test(w)));

  const del = {label: "D", type: "record", start: {object: "Account", when: "delete"},
    elements: [{id: "D1", type: "decision", outcomes: [{id: "O1", label: "Was", conditions: [{left: "$Record__Prior.Name", op: "=", value: "x"}]}]}]};
  assert.ok(validateFlowSpec(del, ctxOf(["Account"])).errors.some(e => /\$Record__Prior/.test(e)));

  const upd = {label: "U", type: "autolaunched", elements: [{id: "U1", type: "updateRecords", object: "Account",
    filters: [{field: "Nope", op: "=", value: "1"}], fields: {Phone: "1"}}, {id: "E1", type: "customError", message: "no"}]};
  upd.elements[0].next = "E1";
  const v2 = validateFlowSpec(upd, ctxOf(["Account"]));
  assert.ok(v2.errors.some(e => /has no field "Nope"/.test(e)));
  const ce = v2.errors.find(e => /Custom Error only works/.test(e));
  assert.ok(ce);
  assert.ok(!autoFixFlow(upd, ctxOf(["Account"]), ce).spec.elements.some(e => e.id === "E1"));

  const logic = {label: "L", type: "record", start: {object: "Account", when: "update", filters: [{field: "Name", op: "=", value: "a"}, {field: "Phone", op: "isNull", value: false}], filterLogic: "1 OR 2"},
    elements: [{id: "D1", type: "decision", outcomes: [{id: "O1", label: "Big", logic: "1 AND 3", conditions: [{left: "$Record.Name", op: "=", value: "a"}, {left: "$Record.Phone", op: "isChanged", value: true}]}]}]};
  const m = compileFlow(logic);
  assert.equal(m.start.filterLogic, "1 OR 2");
  const v3 = validateFlowSpec(logic, ctxOf(["Account"]));
  const lp = v3.errors.find(e => /condition number that doesn't exist/.test(e));
  assert.ok(lp);
  assert.equal(autoFixFlow(logic, ctxOf(["Account"]), lp).spec.elements[0].outcomes[0].logic, "and");

  const self = {label: "S", type: "record", start: {object: "Account", when: "update", timing: "after"},
    elements: [{id: "Up", type: "updateRecords", record: "$Record", fields: {Phone: "1"}}]};
  const w = validateFlowSpec(self, ctxOf(["Account"])).warnings.find(x => /triggering record after save/.test(x));
  assert.ok(w);
  const fixed = autoFixFlow(self, ctxOf(["Account"]), w).spec;
  assert.equal(fixed.start.timing, "before");
  assert.equal(fixed.elements[0].type, "assignment");
});

test("edit an existing flow: metadata back to the spec, kept steps go back untouched", () => {
  // Every sample: compile → decompile → compile gives the same flow.
  for (const sample of SAMPLES.slice(0, 5)) {
    const r = JSON.parse(flowsLlm("You write the spec of ONE Salesforce Flow", `Request: ${sample.text}`));
    const meta = compileFlow(r.spec, {apiVersion: "68.0", now: 0});
    const back = decompileFlow(meta, {apiName: normalizeFlowSpec(r.spec).apiName});
    assert.deepEqual(back.kept.labels, [], sample.title);
    assert.deepEqual(compileFlow(back.spec, {apiVersion: "68.0", now: 0}), meta, sample.title);
  }
  const {spec, kept} = decompileFlow(SEEDED_FLOW, {apiName: "Case_Escalation_Alert"});
  assert.equal(spec.type, "record");
  assert.equal(spec.start.when, "update");
  assert.deepEqual(spec.elements.map(e => e.id), ["Get_Open_Cases", "Raise_Priority"]);
  assert.deepEqual(kept.labels.map(k => k.id), ["Sort_Cases"]);
  const v = validateFlowSpec(spec, {...ctxOf(["Case"]), kept: kept.ids});
  assert.deepEqual(v.errors, []);
  assert.ok(!v.warnings.some(w => /never reached/.test(w)));
  const merged = mergeKept(compileFlow(v.spec, {apiVersion: "68.0"}), kept, SEEDED_FLOW);
  assert.deepEqual(merged.collectionProcessors, SEEDED_FLOW.collectionProcessors);
  assert.equal(merged.recordLookups[0].connector.targetReference, "Sort_Cases");
  assert.ok(flowToXml(merged).includes("<collectionProcessors>"));
  assert.throws(() => decompileFlow({processType: "Flow"}), /Screen flows/);
});

test("add fault handling: one shared fault step for every step that can fail", () => {
  const r = addFaultHandling(LEAD, {mode: "email", to: "admin@example.com"});
  assert.ok(r.count >= 1);
  const handler = r.spec.elements.find(e => e.id === "Fault_Handler");
  assert.equal(handler.type, "sendEmail");
  assert.ok(r.spec.elements.filter(e => e.type === "postToChatter").every(e => e.fault === "Fault_Handler"));
  assert.equal(addFaultHandling(r.spec).count, 0);
  const err = addFaultHandling(LEAD, {mode: "error"}).spec.elements.find(e => e.id === "Fault_Handler");
  assert.equal(err.type, "customError");
  assert.deepEqual(validateFlowSpec(addFaultHandling(LEAD, {mode: "error"}).spec, ctxOf(["Lead"])).errors, []);
});
