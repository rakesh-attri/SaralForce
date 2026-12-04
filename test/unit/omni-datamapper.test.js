import test from "node:test";
import assert from "node:assert/strict";
import {parseDataMapper, extractSteps, formulas, mappings, orderNote, summary, fieldRefs, healthChecks,
  diffDataMappers, mappingCsvRows, mapperType, decodeXml} from "../../addon/core/omni-datamapper.js";
import {dataMappers} from "../../scripts/mock-omni.js";

const demo = dataMappers("demo");
const uat = dataMappers("uat");
const P = n => parseDataMapper(demo[n]);
const U = n => parseDataMapper(uat[n]);

test("parse: header, row kinds, entities", () => {
  const m = P("GetStudentInvoices_2");
  assert.equal(m.name, "GetStudentInvoices");
  assert.equal(m.uniqueName, "GetStudentInvoices_2");
  assert.equal(m.type, "Extract");
  assert.equal(m.version, 2);
  assert.equal(m.active, true);
  assert.equal(m.rows.filter(r => r.kind === "extract").length, 3);
  assert.equal(m.rows.filter(r => r.kind === "mapping").length, 4);
  assert.equal(m.settings.fieldLevelSecurityEnabled, "true");
  assert.equal(decodeXml("&quot;Buyer&quot; &amp; &#65;"), "\"Buyer\" & A");
  assert.equal(mapperType("Turbo Extract"), "Turbo Extract");
  assert.equal(mapperType("turboextract"), "Turbo Extract");
  assert.throws(() => parseDataMapper("<Flow/>"), /not a Data Mapper/);
});

test("extract steps are grouped by step and variable, in configured order", () => {
  const steps = extractSteps(P("GetStudentInvoices_2"));
  assert.deepEqual(steps.map(s => [s.step, s.object, s.variable, s.filters.length]), [[1, "Account", "Account", 1], [2, "Invoice__c", "Invoice", 2]]);
  assert.equal(steps[1].filters[1].value, "\"Pending\"");
});

test("order: formulas by sequence, Load by creation order, others say retrieved", () => {
  const t = P("PaymentResponseTransform_1");
  assert.equal(formulas(t)[0].formulaResult, "statusCode");
  assert.match(orderNote(t), /Original order unavailable/);
  const l = P("SavePayment_1");
  assert.match(orderNote(l), /Configured order/);
  assert.deepEqual(mappings(l).map(r => r.outputObject), ["Payment__c", "Payment__c", "Payment__c", "Payment__c", "Invoice__c", "Invoice__c"]);
});

test("summary and field references", () => {
  assert.match(summary(P("GetStudentInvoices_2")), /Reads Account, Invoice__c in 2 steps/);
  assert.match(summary(P("PaymentResponseTransform_1")), /reads and writes no records/);
  assert.match(summary(P("SavePayment_1")), /Saves input data to Payment__c, Invoice__c/);
  const reads = fieldRefs(P("GetStudentInvoices_2")).map(r => `${r.object}.${r.field}:${r.mode}`);
  assert.ok(reads.includes("Account.Name:read"));
  assert.ok(reads.includes("Invoice__c.Amount__c:read"));
  assert.ok(reads.includes("Invoice__c.Status__c:read"));
  const writes = fieldRefs(P("SavePayment_1")).map(r => `${r.object}.${r.field}:${r.mode}`);
  assert.ok(writes.includes("Payment__c.Transaction_Id__c:write"));
  assert.deepEqual(fieldRefs(P("PaymentResponseTransform_1")), []);
});

test("health checks: duplicate target, Turbo candidate, always-creates", () => {
  const t = healthChecks(P("PaymentResponseTransform_1"));
  assert.ok(t.some(c => c.title === "Same target mapped more than once" && c.level === "review"));
  assert.ok(healthChecks(P("GetAccountBasics_1")).some(c => c.title === "Could be a Turbo Extract"));
  assert.ok(!healthChecks(P("GetStudentInvoices_2")).some(c => c.title === "Could be a Turbo Extract"));
  assert.ok(!healthChecks(P("SavePayment_1")).some(c => /always creates/.test(c.title)));
});

test("compare: matched by global key; changed, only left, order, header", () => {
  const d = diffDataMappers(P("PaymentResponseTransform_1"), U("PaymentResponseTransform_1"));
  const by = s => d.rows.filter(r => r.status === s);
  assert.equal(by("left").length, 1);
  assert.match(by("left")[0].label, /gateway_ref → gatewayReference/);
  const changed = by("changed").map(r => r.changes.map(c => c.field).join(","));
  assert.ok(changed.includes("Default"));
  assert.ok(changed.includes("Formula"));
  assert.equal(by("right").length, 0);
  assert.match(d.summary, /2 rows changed, 1 row only on the left/);
  const load = diffDataMappers(P("SavePayment_1"), U("SavePayment_1"));
  assert.equal(load.rows.filter(r => r.status === "order").length, 1);
  const ext = diffDataMappers(P("GetStudentInvoices_2"), U("GetStudentInvoices_2"));
  assert.equal(ext.header.length, 0);
  const vd = diffDataMappers(P("GetStudentInvoices_2"), {...U("GetStudentInvoices_2"), version: 3});
  assert.ok(vd.header.some(h => h.field === "Version" && h.minor));
  assert.equal(vd.stats.header, 0);
  assert.ok(ext.rows.some(r => r.status === "changed" && r.changes.some(c => c.field === "Filter")));
});

test("compare: rows with different keys match by content, ambiguous ones are flagged", () => {
  const a = P("GetAccountBasics_1");
  const b = parseDataMapper(dataMappers("demo").GetAccountBasics_1.replace(/GetAccountBasicsCustom/g, "OtherKey"));
  const d = diffDataMappers(a, b);
  assert.equal(d.stats.same, a.rows.length);
  assert.ok(d.rows.every(r => r.matchedBy === "content"));
  const dup = parseDataMapper(dataMappers("demo").GetAccountBasics_1.replace(/GetAccountBasicsCustom/g, "K"));
  dup.rows.push({...dup.rows[1], index: 99, key: "K99"});
  const d2 = diffDataMappers({...a, rows: a.rows.map(r => ({...r, key: "L" + r.index}))}, dup);
  assert.ok(d2.rows.some(r => r.status === "ambiguous"));
});

test("search: by object field, by path and by formula text", async () => {
  const {searchDataMappers} = await import("../../addon/core/omni-datamapper.js");
  const list = Object.entries(demo).map(([fullName, x]) => ({fullName, mapper: parseDataMapper(x)}));
  const field = searchDataMappers(list, "Account.Name");
  assert.deepEqual(field.map(r => r.name).sort(), ["GetAccountBasics", "GetStudentInvoices"]);
  assert.ok(field[0].matches.some(m => m.where === "Reads field"));
  const writes = searchDataMappers(list, "Payment__c.Amount__c");
  assert.equal(writes[0].name, "SavePayment");
  assert.equal(writes[0].matches[0].where, "Writes field");
  assert.equal(searchDataMappers(list, "upper(")[0].name, "PaymentResponseTransform");
  assert.deepEqual(searchDataMappers(list, "  "), []);
});

test("records give the same model as the metadata file", async () => {
  const {fromRecords} = await import("../../addon/core/omni-datamapper.js");
  const {dataMapperRecords, packagedMappers} = await import("../../scripts/mock-omni.js");
  const {header, items} = dataMapperRecords("demo");
  const h = header.find(x => x.Name === "GetStudentInvoices");
  const a = fromRecords(h, items.filter(i => i.OmniDataTransformationId === h.Id));
  assert.equal(a.source, "records");
  assert.equal(a.type, "Extract");
  assert.equal(a.active, true);
  const d = diffDataMappers(a, P("GetStudentInvoices_2"));
  assert.equal(d.summary, "No differences in the configuration.");
  const p = header.find(x => x.Name === "BillClctnGetContacts");
  assert.equal(fromRecords(p, items.filter(i => i.OmniDataTransformationId === p.Id)).type, "Turbo Extract");
  assert.ok(packagedMappers().BillClctnTransformPayment_1.includes("<active>false</active>"));
});

test("input/output tree from configured paths", async () => {
  const {ioTree} = await import("../../addon/core/omni-datamapper.js");
  const t = ioTree(P("GetStudentInvoices_2"));
  assert.deepEqual(t.input.children.map(n => n.name), ["AccountId"]);
  assert.ok(!ioTree(P("PaymentResponseTransform_1")).input.children.some(n => n.name === "statusCode"));
  const invoices = t.output.children.find(n => n.name === "Invoices");
  assert.deepEqual(invoices.children.map(n => n.name), ["AmountDue", "InvoiceNumber", "Status"]);
  assert.equal(invoices.children[0].path, "Invoices:AmountDue");
  const load = ioTree(P("SavePayment_1"));
  assert.deepEqual(load.output.children.map(n => n.name), ["Invoice__c", "Payment__c"]);
});

test("sample JSON check: present, not in sample, formula results skipped, unmapped expected", async () => {
  const {checkSample, pathInSample} = await import("../../addon/core/omni-datamapper.js");
  const r = checkSample(P("PaymentResponseTransform_1"), {transaction_id: "T1", payment_status: "OK"}, {transactionId: "", status: "", extra: {x: 1}});
  assert.deepEqual(r.missing.map(s => s.path), ["amount", "gateway_ref"]);
  assert.ok(!r.sources.some(s => s.path === "statusCode"));
  assert.deepEqual(r.unmapped, ["extra:x"]);
  assert.equal(pathInSample({a: [{b: 1}, {c: 2}]}, "a:c"), true);
  assert.equal(pathInSample({a: [{b: 1}]}, "a:c"), false);
  const ex = checkSample(P("GetStudentInvoices_2"), {AccountId: "001"});
  assert.deepEqual(ex.sources.map(s => [s.path, s.present]), [["AccountId", true]]);
});

test("used by: Integration Procedures and OmniScripts that name the mapper", async () => {
  const {referencesTo} = await import("../../addon/core/omni-datamapper.js");
  const {omniProcessFiles} = await import("../../scripts/mock-omni.js");
  const f = omniProcessFiles();
  const files = [
    {type: "OmniIntegrationProcedure", fullName: "Student_Payments_Procedure_1", text: Object.values(f.OmniIntegrationProcedure.Student_Payments_Procedure_1)[0]},
    {type: "OmniScript", fullName: "Payment_Student_English_1", text: Object.values(f.OmniScript.Payment_Student_English_1)[0]}
  ];
  assert.deepEqual(referencesTo("GetStudentInvoices", files).map(r => [r.type, r.step, r.stepType]),
    [["OmniIntegrationProcedure", "GetInvoices", "DataRaptor Extract Action"], ["OmniScript", "LoadInvoices", "DataRaptor Extract Action"]]);
  assert.deepEqual(referencesTo("SavePayment", files).map(r => r.step), ["SavePaymentStep"]);
  assert.deepEqual(referencesTo("Nothing", files), []);
});

test("CSV rows keep the configured order and global keys", () => {
  const rows = mappingCsvRows(P("SavePayment_1"));
  assert.equal(rows[0]["Global key"], "SavePaymentCustom1");
  assert.equal(rows[0].Target, "Payment__c.Transaction_Id__c");
  assert.equal(rows[0]["Upsert key"], "yes");
});

test("Data Mappers from several sources merge by name; package type names are understood", async () => {
  const {mergeMappers, sourcesNote, mapperType} = await import("../../addon/core/omni-datamapper.js");
  const {PACKAGE_BUNDLES} = await import("../../scripts/mock-omni.js");
  const base = [{name: "GetInvoices", version: 2}, {name: "GetInvoices", version: 1}, {name: "PaymentResponseTransform", version: 1}];
  const extra = [{name: "getinvoices"}, {name: "PSSExpCloudGetUserType", storedIn: "vlocity_ps__DRBundle__c"}, {name: "PSSExpCloudGetUserType"}, {name: ""}];
  const all = mergeMappers(base, extra);
  assert.deepEqual(all.map(r => `${r.name}${r.version ? " v" + r.version : ""}`), ["GetInvoices v2", "GetInvoices v1", "PaymentResponseTransform v1", "PSSExpCloudGetUserType"]);
  assert.equal(all.find(r => r.name === "PSSExpCloudGetUserType").storedIn, "vlocity_ps__DRBundle__c");
  assert.equal(sourcesNote([{source: "OmniDataTransform records", n: 5}, {source: "Tooling API", n: null}]), "Found in: OmniDataTransform records 5 · Tooling API (not available)");
  assert.equal(mapperType("Extract (JSON)"), "Extract");
  assert.equal(mapperType("Load (Object)"), "Load");
  assert.equal(mapperType("Turbo Extract"), "Turbo Extract");
  assert.equal(PACKAGE_BUNDLES.filter(b => mapperType(b.vlocity_ps__Type__c) === "Turbo Extract").length, 7);
});
