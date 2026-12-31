import {test} from "node:test";
import assert from "node:assert/strict";
import {escapeSosl, recordSearch, scoreEntry, searchPalette, searchResultEntries, SETUP_ENTRIES, toolEntries} from "../../addon/core/palette.js";

const tabs = [{id: "records", label: "Records", icon: "🗂️"}, {id: "soql", label: "SOQL", icon: "🗄️"}, {id: "import", label: "Import", icon: "📥"},
  {id: "coverage", label: "Code Coverage", icon: "</>"}, {id: "metadata", label: "Metadata", icon: "🧩"}, {id: "release", label: "SandShift", icon: "🚀"}];
const tools = toolEntries(tabs);
const objects = [{name: "Account", label: "Account"}, {name: "AccountTeamMember", label: "Account Team Member"}, {name: "Invoice__c", label: "Invoice"}, {name: "Case", label: "Case"}];
const find = (q, more) => searchPalette(q, {tools, objects, ...more});
const first = q => find(q)[0].label;

test("typing finds the tool, object or Setup page people mean", () => {
  assert.equal(first("soql"), "SOQL");
  assert.equal(first("deploy sandbox"), "SandShift");
  assert.equal(first("flow scan"), "Flows and Flow Scanner");
  assert.equal(first("permission set groups"), "Permission Set Groups");
  assert.equal(first("audit trail"), "View Setup Audit Trail");
  assert.equal(first("owd"), "Sharing Settings");
  assert.equal(first("invoice__c"), "Invoice");
  assert.equal(first("75%"), "Code Coverage");
  assert.equal(find("zzzqqq").length, 0);
});

test("the best object comes with more ways in, and its name goes into the query as it is", () => {
  const list = find("account");
  const names = list.filter(e => e.group === "Objects").map(e => e.label);
  assert.deepEqual(names, ["Account", "Query Account in SOQL", "Account in Object Manager", "Account Team Member"]);
  const query = list.find(e => e.id === "query:Account");
  assert.deepEqual(query.go, {tab: "soql", session: [["soql", "query", "SELECT Id FROM Account LIMIT 50"]]});
  assert.deepEqual(list.find(e => e.id === "object:Account").go.session, [["records", "openRecord", {obj: "Account", id: null}]]);
});

test("a pasted Id opens that record", () => {
  const list = find("001dN00000Acme1QAL");
  assert.deepEqual(list.map(e => e.go), [{url: "/001dN00000Acme1QAL"}, {tab: "records", session: [["records", "openRecord", {obj: null, id: "001dN00000Acme1QAL"}]]}]);
  assert.ok(find("customerservice").every(e => !e.transient), "15 letters are not an Id");
});

test("nothing typed: what was used last, then every tool", () => {
  const list = find("", {recent: ["setup:Flows", "gone:1", "tool:soql", "object:Case"]});
  assert.deepEqual(list.slice(0, 3).map(e => [e.group, e.label]), [["Recent", "Flows"], ["Recent", "SOQL"], ["Recent", "Case"]]);
  assert.equal(list.filter(e => e.label === "SOQL").length, 1);
  assert.equal(list.length, 2 + tools.length);
});

test("entries are well formed and unique; Setup pages are plain paths", () => {
  const all = [...tools, ...SETUP_ENTRIES];
  assert.equal(new Set(all.map(e => e.id)).size, all.length);
  for (const e of all) assert.ok(e.label && e.icon && e.group && e.go, e.id);
  for (const e of SETUP_ENTRIES) assert.match(e.go.url, /^\/lightning\/setup\/[A-Za-z]+\/home$/);
  assert.ok(scoreEntry(tools[1], "so") > scoreEntry(tools[1], "query"));
});

test("record search escapes SOSL and only looks in objects the org has", () => {
  assert.equal(escapeSosl("AT&T (US) - O'Neil"), "AT\\&T \\(US\\) \\- O\\'Neil");
  assert.equal(recordSearch("acme}", ["Account", "Case", "Invoice__c"], ["Invoice__c", "Gone__c", "Account"]),
    "FIND {acme\\}*} IN NAME FIELDS RETURNING Account(Id, Name LIMIT 4), Case(Id, CaseNumber, Subject LIMIT 4), Invoice__c(Id, Name LIMIT 4)");
  assert.equal(recordSearch("a", ["Account"]), "");
  assert.equal(recordSearch("--", ["Account"]), "");
  assert.equal(recordSearch("acme", []), "");
});

test("found records open in Salesforce, or with all their fields", () => {
  const [e] = searchResultEntries({searchRecords: [{attributes: {type: "Case"}, Id: "500000000000001AAA", CaseNumber: "0001", Subject: "Help"}]});
  assert.deepEqual([e.label, e.go.url, e.inspect.session[0][2]], ["0001 · Help", "/500000000000001AAA", {obj: "Case", id: "500000000000001AAA"}]);
  assert.deepEqual(searchResultEntries(null), []);
  assert.equal(find("help", {found: [e]}).at(-1), e);
});
