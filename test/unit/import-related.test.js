import {test} from "node:test";
import assert from "node:assert/strict";
import {parseRelatedKey, resolveRelatedKey, relatedField, relatedTargets, expandRelated, matchFields, selfMapping} from "../../addon/inspector/shared/import-related.js";
import {ffValidateImport, ffMappingProblems, ffPrepareRows, ffBuildCollectionsChunk, ffBuildBulkCsv} from "../../addon/inspector/shared/import-map.js";

const fields = [
  {name: "Id", type: "id"},
  {name: "LastName", type: "string", nillable: false, createable: true},
  {name: "AccountId", label: "Account ID", type: "reference", relationshipName: "Account", referenceTo: ["Account"], nillable: true},
  {name: "Project__c", label: "Project", type: "reference", relationshipName: "Project__r", referenceTo: ["Project__c"], nillable: false, createable: true},
  {name: "WhoId", label: "Name", type: "reference", relationshipName: "Who", referenceTo: ["Contact", "Lead"], nillable: true}
];
const accountFields = [{name: "Id", type: "id", idLookup: true}, {name: "Name", type: "string"}, {name: "ERP_Id__c", label: "ERP Id", type: "string", externalId: true},
  {name: "Legacy_No__c", type: "double", externalId: true}];
const field = (key, parentFields) => relatedField(resolveRelatedKey(key, fields), parentFields).field;
const byErp = field("Account.ERP_Id__c", accountFields);
const byCode = field("Project__r.Code__c", [{name: "Code__c", label: "Code", type: "string", externalId: true}]);
const byLead = field("Lead:Who.Ext__c", [{name: "Ext__c", type: "string", externalId: true}]);

test("keys are read as Bulk API heads them, and only for real lookups", () => {
  assert.deepEqual(parseRelatedKey("Lead:Who.Ext__c"), {parent: "Lead", relationship: "Who", field: "Ext__c"});
  for (const k of ["AccountId", "Account.", "a.b.c", ""]) assert.equal(parseRelatedKey(k), null, k);
  assert.match(resolveRelatedKey("Nope.Ext__c", fields).problem, /no lookup named/);
  assert.match(resolveRelatedKey("Who.Ext__c", fields).problem, /Contact:Who\.Ext__c/);
  assert.match(resolveRelatedKey("User:Who.Ext__c", fields).problem, /cannot point at User/);
  assert.equal(field("account.erp_id__c", accountFields).name, "Account.ERP_Id__c", "written the way Salesforce names it");
  assert.equal(byLead.name, "Lead:Who.Ext__c");
});

test("only fields Salesforce can find a record by are accepted", () => {
  assert.deepEqual(matchFields(accountFields).map(f => f.name), ["ERP_Id__c", "Legacy_No__c"]);
  assert.match(relatedField(resolveRelatedKey("Account.Name", fields), accountFields).problem, /not an external Id/);
  assert.match(relatedField(resolveRelatedKey("Account.Nope", fields), accountFields).problem, /no field/);
});

test("REST nests the parent, with its type only where the lookup needs it", () => {
  const related = relatedTargets(["LastName", byErp.name, byLead.name], [...fields, byErp, byLead]);
  const body = {LastName: "Doe", [byErp.name]: "A1", [byLead.name]: "L1"};
  assert.deepEqual(expandRelated(body, related),
    {LastName: "Doe", Account: {ERP_Id__c: "A1"}, Who: {attributes: {type: "Lead"}, Ext__c: "L1"}});
  const {send} = ffBuildCollectionsChunk([{index: 0, body, idVal: "003"}], "update", "", related);
  assert.deepEqual(send[0].record.Account, {ERP_Id__c: "A1"});
  assert.equal(send[0].record.Id, "003");
});

test("Bulk API gets the key as the column header", () => {
  const rows = [{index: 0, body: {LastName: "Doe", [byErp.name]: "A,1"}}];
  assert.equal(ffBuildBulkCsv(rows, ["LastName", byErp.name], {operation: "insert", lineEnding: "\n"}), 'LastName,Account.ERP_Id__c\nDoe,"A,1"');
});

const setup = (fieldMap, records, more = {}) => ({headers: Object.keys(fieldMap), records, fieldMap, fields: [...fields, byErp, byCode], operation: "insert", ...more});

test("a related column fills a required lookup, and must have a value then", () => {
  const map = {N: "LastName", P: byCode.name};
  assert.equal(ffValidateImport(setup(map, [{N: "Doe", P: "X1"}])).hardErrors, 0);
  assert.equal(ffValidateImport(setup(map, [{N: "Doe", P: ""}])).errorRows, 1);
  assert.ok(ffValidateImport(setup({N: "LastName"}, [{N: "Doe"}])).issues.some(i => i.field === "Project__c"));
});

test("the lookup's Id and its related external Id can't both be mapped", () => {
  const map = {N: "LastName", P: byCode.name, A: "AccountId", E: byErp.name};
  assert.match(ffMappingProblems(setup(map, [])).join(" "), /"A", "E" are all mapped to AccountId/);
  assert.ok(ffValidateImport(setup(map, [])).issues.some(i => i.field === "AccountId" && i.severity === "error"));
});

test("a blank related cell clears the lookup through REST and is held back for Bulk", () => {
  const opts = {...setup({N: "LastName", E: byErp.name}, [{N: "Doe", E: ""}]), ignoreBlanks: false, autoTrim: true};
  assert.deepEqual(ffPrepareRows({...opts, mode: "data"}).rows[0].body, {LastName: "Doe", AccountId: null});
  assert.match(ffPrepareRows({...opts, mode: "bulk"}).blocked[0].message, /can't clear AccountId/);
  assert.deepEqual(ffPrepareRows({...opts, ignoreBlanks: true, mode: "bulk"}).rows[0].body, {LastName: "Doe"});
});

test("a numeric external Id is checked and normalised like any number", () => {
  const byNo = field("Account.Legacy_No__c", accountFields);
  const opts = {headers: ["E"], records: [{E: "1,200"}, {E: "12,5"}], fieldMap: {E: byNo.name}, fields: [...fields, byNo], operation: "update"};
  const p = ffPrepareRows({...opts, ignoreBlanks: true, mode: "data"});
  assert.equal(p.rows[0].body[byNo.name], "1200");
  assert.equal(p.blocked.length, 1);
});

test("a related header maps itself once per file, never after the user cleared it", () => {
  const headers = ["LastName", "Account.ERP_Id__c"];
  assert.deepEqual(selfMapping(headers, {LastName: "LastName", "Account.ERP_Id__c": ""}, true), ["Account.ERP_Id__c"]);
  assert.deepEqual(selfMapping(headers, {"Account.ERP_Id__c": "AccountId"}, true), [], "the user's own choice stays");
  assert.deepEqual(selfMapping(headers, {"Account.ERP_Id__c": ""}, false), []);
});
