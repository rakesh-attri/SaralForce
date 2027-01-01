import {test} from "node:test";
import assert from "node:assert/strict";
import {planText, readPlan} from "../../addon/core/query-plan.js";

const plan = (type, cost, records, extra = {}) => ({leadingOperationType: type, relativeCost: cost, cardinality: 10, sobjectCardinality: records, sobjectType: "Account", fields: [], notes: [], ...extra});

test("an index with a cost below 1 is selective, whatever order the plans come in", () => {
  const p = readPlan({plans: [plan("TableScan", 2.5, 900000), plan("Index", 0.2, 900000, {fields: ["CreatedDate"]})]});
  assert.equal(p.verdict, "good");
  assert.match(p.text, /index on CreatedDate.*about 10 of 900,000 Account/);
  assert.deepEqual(p.plans.map(x => [x.type, x.best]), [["Index", true], ["TableScan", false]]);
});

test("a table scan is never called selective, also when it costs less than 1", () => {
  assert.equal(readPlan({plans: [plan("TableScan", 0.4, 120)]}).verdict, "ok");
  assert.equal(readPlan({plans: [plan("TableScan", 0.4, 250000)]}).verdict, "slow");
  assert.equal(readPlan({plans: [plan("Index", 1.8, 5000000, {fields: ["Name"]})]}).verdict, "slow");
});

test("notes say why an index was not used, once each; no plans is null", () => {
  const note = {description: "Not considering filter for optimization because unindexed", fields: ["Industry"]};
  const p = readPlan({plans: [plan("TableScan", 1, 10, {notes: [note]}), plan("Other", 3, 10, {notes: [note]})]});
  assert.deepEqual(p.notes, ["Industry: Not considering filter for optimization because unindexed"]);
  assert.match(planText(p), /TableScan on Account: relative cost 1/);
  assert.equal(readPlan({plans: []}), null);
  assert.equal(readPlan(null), null);
});
