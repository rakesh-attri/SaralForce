// Quick deploy overwrite baseline, what an interrupted deploy says, and the
// validated package's dialog.
import {test} from "node:test";
import assert from "node:assert/strict";
import "./fixtures/ui-stubs.js";
import {validationFrom, overwriteBaseline, interruptedDeploy, packageText} from "../../addon/core/deploy.js";
import {overwriteRisks} from "../../addon/core/analyzers.js";

const COMPARED = "2026-12-01T10:00:00.000Z";
const summary = {tests: {total: 3}};
const deploy = {id: "0Af1", targetHost: "uat", startedAt: Date.parse("2026-12-01T10:20:00Z"), since: COMPARED, items: 2, info: {items: ["ApexClass:A"], deletes: []}, entries: [], level: "RunLocalTests"};

test("a validation keeps the compare-time baseline, so earlier edits still warn", () => {
  const v = validationFrom(deploy, summary, Date.parse("2026-12-01T10:40:00Z"));
  assert.equal(v.since, COMPARED);
  assert.equal(v.noTests, false);
  const listed = new Map([["ApexClass:A", {lastModifiedDate: "2026-12-01T10:30:00Z", lastModifiedByName: "Priya"}]]); // while validating
  assert.deepEqual(overwriteRisks(["ApexClass:A"], listed, overwriteBaseline(v)).map(r => r.by), ["Priya"]);
});

test("without a compare the baseline is when the validation started; old validations use their own time", () => {
  assert.equal(validationFrom({...deploy, since: ""}, summary).since, "2026-12-01T10:20:00.000Z");
  assert.equal(overwriteBaseline({at: Date.parse(COMPARED)}), COMPARED);
});

test("compares are stamped when they start", async () => {
  const {stampCompare} = await import("../../addon/inspector/tabs/release-compare.js");
  let started = 0;
  const cmp = await stampCompare(async () => { started = Date.now(); await new Promise(r => setTimeout(r, 40)); return {rows: []}; });
  assert.ok(Date.parse(cmp.at) <= started, "stamped before the work, not after");
  assert.deepEqual(cmp.rows, []);
});

test("closed while sending: the outcome is unknown; closed earlier: nothing was deployed", () => {
  const sent = interruptedDeploy({label: "Deploy", sending: true});
  assert.equal(sent.finished, true);
  assert.equal(sent.unknownOutcome, true);
  assert.match(sent.error, /can't tell whether Salesforce received it/);
  assert.match(sent.error, /Deployment Status/);
  assert.doesNotMatch(sent.error, /Nothing was deployed/);
  const early = interruptedDeploy({label: "Deploy"});
  assert.match(early.error, /Nothing was deployed; run it again/);
  assert.ok(!early.unknownOutcome);
  const running = {id: "0Af1"};
  assert.equal(interruptedDeploy(running), running);
});

test("the validated package says what it deletes", () => {
  assert.equal(packageText({items: 3, info: {deletes: ["ApexClass:X", "Flow:Y"]}}), "3 item(s), and delete 2 component(s)");
  assert.equal(packageText({items: 3, info: {deletes: []}}), "3 item(s)");
  assert.equal(packageText({items: 3}), "3 item(s)");
});
