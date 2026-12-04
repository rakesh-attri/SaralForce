import {test} from "node:test";
import assert from "node:assert/strict";
import {routeByKeywords} from "../../addon/core/ai-builder/engine.js";
import {kindById, KINDS} from "../../addon/core/ai-builder/kinds/index.js";
import {matchUser, matchUsers, apiNameOf, API_NAME_RE} from "../../addon/core/ai-builder/kinds/people.js";
import {coerceValue, isSfId} from "../../addon/core/ai-builder/kinds/record.js";
import {withNeeds} from "../../addon/core/ai-builder/kinds/permission-set.js";

const users = [
  {id: "005A", name: "Priya Nair", username: "priya@demo.saralforce", alias: "PNair", email: "priya@demo.example"},
  {id: "005B", name: "Anita Desai", username: "anita@demo.saralforce", alias: "ADesai", email: "anita@demo.example"},
  {id: "005C", name: "Priya Shah", username: "pshah@demo.saralforce", alias: "PShah", email: "pshah@demo.example"}
];

test("your request routes to the new Record kind", () => {
  assert.equal(routeByKeywords("create a new account with name Saralforce").steps[0].kind, "record");
  assert.equal(routeByKeywords("A queue called Tier 2 Support for cases").steps[0].kind, "group");
  assert.equal(routeByKeywords("a permission set to edit cases").steps[0].kind, "permissionSet");
  for (const id of ["record", "group", "permissionSet"]) {
    const k = kindById(id);
    for (const key of ["prompt", "validate", "summary", "autoFix", "contextKey", "normalize"]) assert.equal(typeof k[key], "function", `${id}.${key}`);
    assert.ok(k.examples.length >= 2 && k.keywords.length && k.area);
  }
  assert.equal(new Set(KINDS.map(k => k.id)).size, KINDS.length);
});

test("people are matched here by name, username, alias or email", () => {
  assert.equal(matchUser(users, "anita@demo.saralforce").user.id, "005B");
  assert.equal(matchUser(users, "adesai").user.id, "005B");
  assert.equal(matchUser(users, "Anita").user.id, "005B");
  assert.match(matchUser(users, "Priya").error, /matches 2 users/);
  assert.match(matchUser(users, "Nobody").error, /^No active user "Nobody"/);
  const m = matchUsers(users, ["Priya Nair", "PNair", "Ghost"]);
  assert.deepEqual(m.found.map(u => u.id), ["005A"]);
  assert.equal(m.errors.length, 1);
  assert.equal(apiNameOf("Tier 2 Support!"), "Tier_2_Support");
  assert.ok(API_NAME_RE.test("Tier_2_Support") && !API_NAME_RE.test("Bad__Name") && !API_NAME_RE.test("_x"));
});

test("record: required fields, types, picklists and lookups by name", () => {
  const k = kindById("record");
  const ctx = {object: "Account", fields: [
    {name: "Name", label: "Account Name", type: "string", required: true, length: 255},
    {name: "Industry", label: "Industry", type: "picklist", values: ["Technology", "Energy"], restricted: true},
    {name: "AnnualRevenue", label: "Annual Revenue", type: "currency"},
    {name: "ParentId", label: "Parent Account", type: "reference", ref: "Account"},
    {name: "Website", label: "Website", type: "url"}]};
  const ok = k.validate({object: "Account", records: [{Name: "Saralforce"}]}, ctx);
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(k.summary(ok.spec, ctx), ["A new Account record.", "Account Name: Saralforce"]);
  const bad = k.validate({object: "Account", fields: {Industry: "Tech", AnnualRevenue: "lots", Color__c: "red", ParentId: "Acme"}}, ctx);
  assert.ok(bad.errors.some(e => /Account Name \(Name\) is required/.test(e)));
  assert.ok(bad.errors.some(e => /"Tech" is not a value of Industry/.test(e)));
  assert.ok(bad.errors.some(e => /Annual Revenue must be a number/.test(e)));
  assert.ok(bad.errors.some(e => /no field "Color__c"/.test(e)));
  assert.ok(bad.warnings.some(w => /named "Acme" is looked up/.test(w)));
  // Fix it: the allowed value that reads the same; an unknown field left out.
  assert.equal(k.autoFix(bad.spec, ctx, '"Tech" is not a value of Industry (Technology, Energy).').spec.records[0].Industry, "Technology");
  assert.equal("Color__c" in k.autoFix(bad.spec, ctx, 'Account has no field "Color__c" that can be set.').spec.records[0], false);
  assert.equal(k.autoFix(bad.spec, ctx, "Account Name (Name) is required."), null);
  assert.equal(coerceValue({type: "currency"}, "$1,200"), 1200);
  assert.equal(coerceValue({type: "boolean"}, "yes"), true);
  assert.ok(isSfId("001dN0000000000000") && !isSfId("Acme"));
  assert.match(k.validate({object: "Account", records: Array(11).fill({Name: "x"})}, ctx).errors.join(" "), /At most 10 records/);
});

test("permission set: Salesforce's access rules, users matched, Fix it adds what is needed", () => {
  const k = kindById("permissionSet");
  const ctx = {allObjects: [{name: "Case"}, {name: "Account"}], existing: ["Support_Case_Access"], users,
    fieldsByObject: {Case: [{name: "Priority", readOnly: false}, {name: "CaseNumber", readOnly: true}]}};
  const spec = {label: "Support Case Access", objects: [{object: "Case", edit: true, delete: true}],
    fields: [{field: "Case.CaseNumber", edit: true}], assignTo: ["Priya Nair", "Ghost"]};
  const v = k.validate(spec, ctx);
  assert.ok(v.errors.some(e => e === "Case: Edit needs Read."));
  assert.ok(v.errors.some(e => /already exists/.test(e)));
  assert.ok(v.errors.some(e => /can't be edited/.test(e)));
  assert.ok(v.errors.some(e => /No active user "Ghost"/.test(e)));
  const fixed = k.autoFix(v.spec, ctx, "Case: Edit needs Read.").spec.objects[0];
  assert.equal(fixed.read && fixed.edit && fixed.delete, true);
  assert.equal(k.autoFix(v.spec, ctx, "A permission set named \"Support_Case_Access\" already exists.").spec.name, "Support_Case_Access_2");
  assert.deepEqual(k.autoFix(v.spec, ctx, 'No active user "Ghost".').spec.assignTo, ["Priya Nair"]);
  assert.deepEqual(withNeeds({modifyAll: true}), {modifyAll: true, read: true, edit: true, delete: true, viewAll: true});
  assert.match(k.summary({...spec, assignTo: ["Priya Nair"]}, ctx).join(" "), /Assigned to Priya Nair/);
});

test("group and queue: members, the objects a queue holds", () => {
  const k = kindById("group");
  const ctx = {users, groups: [{id: "00G1", devName: "Sales_Team"}], existing: [], queueObjects: ["Case", "Lead"]};
  const q = k.validate({type: "queue", label: "Tier 2 Support", members: ["Anita Desai"], objects: ["Case", "Invoice__c"]}, ctx);
  assert.equal(q.spec.type, "Queue");
  assert.equal(q.spec.name, "Tier_2_Support");
  assert.deepEqual(q.errors, ["A queue can't hold Invoice__c."]);
  assert.deepEqual(k.autoFix(q.spec, ctx, q.errors[0]).spec.objects, ["Case"]);
  const g = k.validate({label: "Sales Leaders", members: [], groups: ["Nope"]}, ctx);
  assert.equal(g.spec.type, "Regular");
  assert.deepEqual(g.errors, ['No public group "Nope".']);
  assert.match(k.validate({type: "Queue", label: "Empty"}, ctx).errors.join(" "), /needs at least one object/);
  assert.match(k.summary(q.spec, ctx).join(" "), /A queue "Tier 2 Support".*Members: Anita Desai/);
});
