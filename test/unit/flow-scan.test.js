import {test} from "node:test";
import assert from "node:assert/strict";
import {scanFlow, idsIn, countIssues, issuesText, splitManaged, FLOW_RULES} from "../../addon/core/flow-scan.js";

const to = n => ({targetReference: n});
const rules = (meta, opts) => scanFlow(meta, opts).map(i => `${i.rule}:${i.element}`);
const filter = [{field: "Name", operator: "EqualTo", value: {stringValue: "x"}}];
const base = (first, more) => ({processType: "AutoLaunchedFlow", apiVersion: 68, start: {connector: to(first)}, ...more});

test("queries, saves and actions inside a loop are found, those after it are not", () => {
  const meta = base("L", {
    loops: [{name: "L", label: "Each case", nextValueConnector: to("Check"), noMoreValuesConnector: to("Save")}],
    decisions: [{name: "Check", rules: [{name: "r", connector: to("Get")}], defaultConnector: to("L")}],
    recordLookups: [{name: "Get", object: "Contact", filters: filter, connector: to("Mail"), faultConnector: to("Oops")}],
    actionCalls: [{name: "Mail", actionType: "emailSimple", connector: to("One"), faultConnector: to("Oops")}],
    recordUpdates: [{name: "One", inputReference: "rec", connector: to("L"), faultConnector: to("Oops")}, {name: "Save", inputReference: "all", faultConnector: to("Oops")}],
    recordCreates: [{name: "Oops", inputReference: "log"}]
  });
  assert.deepEqual(rules(meta), ["query-in-loop:Get", "dml-in-loop:One", "action-in-loop:Mail"]);
  assert.match(scanFlow(meta)[0].detail, /Each case/);
});

test("an element reached by leaving the loop runs once, so it is not in the loop", () => {
  const meta = base("L", {
    loops: [{name: "L", nextValueConnector: to("Found"), noMoreValuesConnector: to("End")}],
    decisions: [{name: "Found", rules: [{name: "r", connector: to("Use")}], defaultConnector: to("L")}],
    recordUpdates: [{name: "Use", inputReference: "rec", faultConnector: to("End")}],
    assignments: [{name: "End"}]
  });
  assert.deepEqual(rules(meta), []);
});

test("nested loops report an element once, for the inner loop", () => {
  const meta = base("A", {
    loops: [{name: "A", label: "Outer", nextValueConnector: to("B")}, {name: "B", label: "Inner", nextValueConnector: to("Get"), noMoreValuesConnector: to("A")}],
    recordLookups: [{name: "Get", filters: filter, connector: to("B"), faultConnector: to("X")}],
    assignments: [{name: "X"}]
  });
  const found = scanFlow(meta);
  assert.deepEqual(found.map(i => i.rule), ["query-in-loop"]);
  assert.match(found[0].detail, /Inner/);
});

test("fault paths: wanted where something can fail, not in error handling or on $Record before save", () => {
  const meta = base("Get", {
    recordLookups: [{name: "Get", filters: filter, connector: to("Act"), faultConnector: to("Log")}],
    actionCalls: [{name: "Act", actionType: "apex"}],
    recordCreates: [{name: "Log", inputReference: "log"}]
  });
  assert.deepEqual(rules(meta), ["no-fault-path:Act"]);
  const beforeSave = {processType: "AutoLaunchedFlow", start: {object: "Lead", triggerType: "RecordBeforeSave", connector: to("Set")},
    recordUpdates: [{name: "Set", inputReference: "$Record", inputAssignments: [{field: "Rating", value: {stringValue: "Hot"}}]}]};
  assert.deepEqual(rules(beforeSave), []);
  const after = {...beforeSave, start: {...beforeSave.start, triggerType: "RecordAfterSave"}};
  assert.deepEqual(rules(after), ["no-fault-path:Set", "same-record-update:Set"]);
});

test("scheduled paths count as reachable; loose elements do not", () => {
  const meta = {processType: "AutoLaunchedFlow", start: {connector: to("A"), scheduledPaths: [{name: "p", connector: to("B")}]},
    assignments: [{name: "A"}, {name: "B"}, {name: "C"}]};
  assert.deepEqual(rules(meta), ["unreachable:C"]);
});

test("reads and writes without conditions", () => {
  const f = to("Z");
  const meta = base("G", {
    recordLookups: [{name: "G", object: "Account", connector: to("U"), faultConnector: f}],
    recordUpdates: [{name: "U", object: "Account", connector: to("D"), faultConnector: f}],
    recordDeletes: [{name: "D", inputReference: "one", faultConnector: f}], assignments: [{name: "Z"}]
  });
  assert.deepEqual(rules(meta), ["unfiltered-write:U", "unfiltered-get:G"]);
});

test("hard-coded Ids are told from names that only look like one", () => {
  assert.deepEqual(idsIn("owner 005dN00000AKqG1QAL or 0015g00000XyZ12"), ["005dN00000AKqG1QAL", "0015g00000XyZ12"]);
  assert.deepEqual(idsIn("005dN00000AKqG1QAA"), [], "the checksum is wrong");
  assert.deepEqual(idsIn("001D000000IqhSLIAZ,001D000000IqhSL"), ["001D000000IqhSLIAZ", "001D000000IqhSL"]);
  for (const t of ["customerservice", "ServiceManagers", "abcdefghijklmno", "my_001D000000IqhSL_x", "123456789012345"]) assert.deepEqual(idsIn(t), [], t);
});

test("typed Ids and org addresses are found wherever they are, references are ignored", () => {
  const meta = base("Set", {
    assignments: [{name: "Set", assignmentItems: [{assignToReference: "x", value: {stringValue: "001D000000IqhSLIAZ"}}]}],
    formulas: [{name: "Link", expression: "\"https://acme.lightning.force.com/r/\" & {!x}"}],
    constants: [{name: "Rt", value: {stringValue: "001D000000IqhSLIAZ"}}],
    variables: [{name: "001D000000IqhSLIAZ", dataType: "String"}]
  });
  meta.start.filters = [{field: "OwnerId", operator: "EqualTo", value: {stringValue: "001D000000IqhSLIAZ"}}];
  assert.deepEqual(rules(meta).sort(), ["hardcoded-id:", "hardcoded-id:Rt", "hardcoded-id:Set", "hardcoded-url:Link"]);
});

test("flow settings: sharing, version, Process Builder", () => {
  const meta = {...base("A", {assignments: [{name: "A"}]}), runInMode: "SystemModeWithoutSharing", apiVersion: 50};
  assert.deepEqual(rules(meta, {latestApi: "68.0"}), ["no-sharing:", "old-api-version:"]);
  assert.deepEqual(rules({...meta, apiVersion: 57, runInMode: "DefaultMode"}, {latestApi: "68.0"}), []);
  assert.deepEqual(rules({processType: "Workflow", recordUpdates: [{name: "x"}]}), ["process-builder:"]);
  assert.deepEqual(scanFlow(null), []);
});

test("every rule says why it matters and how to fix it; findings come worst first", () => {
  for (const r of FLOW_RULES) assert.ok(r.why && r.fix && r.label && ["high", "medium", "low"].includes(r.severity), r.id);
  const issues = scanFlow({...base("U", {recordUpdates: [{name: "U", label: "Set all", object: "Account"}]}), apiVersion: 40}, {latestApi: "68.0"});
  assert.deepEqual(issues.map(i => i.severity), ["high", "medium", "low"]);
  assert.deepEqual(countIssues(issues), {high: 1, medium: 1, low: 1});
  assert.match(issuesText(issues), /^1\. \[high\] Update or Delete without conditions — "Set all"/);
});

test("installed packages' flows are counted, the org's own namespace is scanned", () => {
  const rows = [{Id: 1}, {Id: 2, NamespacePrefix: "ours"}, {Id: 3, NamespacePrefix: "pkg"}, {Id: 4, NamespacePrefix: "pkg"}];
  const s = splitManaged(rows, "ours");
  assert.deepEqual([s.own.map(r => r.Id), s.managed], [[1, 2], 2]);
  assert.deepEqual([splitManaged(rows).own.length, splitManaged(rows).managed], [1, 3]);
});

test("links to Salesforce's public sites are not org addresses", () => {
  const screen = t => scanFlow({start: {connector: to("a")}, screens: [{name: "a", fields: [{name: "f", fieldText: t}]}]}).map(i => i.detail);
  assert.deepEqual(screen("See https://help.salesforce.com/s/ or https://trailhead.salesforce.com, https://login.salesforce.com"), []);
  assert.deepEqual(screen("https://acme--uat.sandbox.lightning.force.com/r/1"), ["acme--uat.sandbox.lightning.force.com"]);
});

test("a kind of element newer than the scanner doesn't hide what comes after it", () => {
  const meta = base("New", {experiments: [{name: "New", paths: [{connector: to("A")}, {connector: to("L")}]}], assignments: [{name: "A"}],
    loops: [{name: "L", nextValueConnector: to("New2"), noMoreValuesConnector: to("A")}], futures: [{name: "New2", out: {connector: to("Get")}}],
    recordLookups: [{name: "Get", filters: filter, connector: to("L"), faultConnector: to("A")}]});
  assert.deepEqual(rules(meta), ["query-in-loop:Get"]);
});
