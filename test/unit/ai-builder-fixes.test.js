import {test} from "node:test";
import assert from "node:assert/strict";
import {toReportMetadata} from "../../addon/core/ai-builder/report-spec.js";
import {kindById} from "../../addon/core/ai-builder/kinds/index.js";
import {restoreSession} from "../../addon/builder/ai-builder-session.js";

const report = {
  name: "Closed Opportunities by Rep (90 Days)", reportType: "Opportunity", format: "SUMMARY",
  columns: ["FULL_NAME", "OPPORTUNITY_NAME", "AMOUNT", "CLOSE_DATE", "STAGE_NAME"],
  groupings: [{column: "FULL_NAME", sortOrder: "Asc"}], chart: {type: "Bar"}
};

test("a grouped field is not sent again as a detail column", () => {
  const md = toReportMetadata(report);
  assert.deepEqual(md.detailColumns, ["OPPORTUNITY_NAME", "AMOUNT", "CLOSE_DATE", "STAGE_NAME"]);
  assert.equal(md.groupingsDown[0].name, "FULL_NAME");
  // A tabular report keeps every column.
  assert.equal(toReportMetadata({...report, format: "TABULAR", groupings: [], chart: null}).detailColumns.length, 5);
});

test("Fix it: report problems with one obvious fix are fixed without the AI", () => {
  const k = kindById("report");
  const ctx = {columns: {FULL_NAME: {label: "Opportunity Owner"}, AMOUNT: {label: "Amount", type: "currency"}}, scopes: ["user", "organization"], dateColumns: ["CLOSE_DATE"]};
  const fix = (spec, problem) => k.autoFix(spec, ctx, problem);
  assert.deepEqual(fix(report, "Preview failed: BAD_REQUEST: You can't include groupings in the selected columns list: FULL_NAME.").spec.columns,
    ["OPPORTUNITY_NAME", "AMOUNT", "CLOSE_DATE", "STAGE_NAME"]);
  assert.equal(fix({...report, name: "x".repeat(55)}, "The name is 55 characters; Salesforce allows 40.").spec.name.length, 40);
  assert.equal(fix({...report, name: "Closed Opportunities by Sales Rep over the Last Ninety Days"}, "The name is 59 characters; Salesforce allows 40.").spec.name, "Closed Opportunities by Sales Rep over");
  assert.equal(fix({...report, format: "TABULAR"}, "A TABULAR report can't have groupings; use SUMMARY.").spec.format, "SUMMARY");
  assert.equal(fix({...report, chart: {type: "Bar", summaryColumn: "s!AMOUNT"}}, 'The chart sums "s!AMOUNT"; add it to aggregates first.').spec.aggregates.includes("s!AMOUNT"), true);
  assert.equal(fix(report, 'Column "NOPE" is not in report type Opportunity.').spec.columns.includes("NOPE"), false);
  assert.equal(fix({...report, scope: "team"}, 'Scope "team" is not available; use one of user, organization.').spec.scope, "user");
  assert.equal(fix({...report, folderId: "00lX"}, "Folder 00lX is not one you can save to.").spec.folderId, "");
  assert.equal(fix(report, "Something only the AI can sort out"), null);
  for (const r of [fix(report, "Folder 00lX is not one you can save to.")]) assert.ok(r.note);
});

test("a saved conversation comes back; work cut off is marked to retry", () => {
  const saved = {input: "", session: {id: "b1", request: "r", turns: [{id: "t1", request: "r", routing: false}, {id: "t2", request: "a dashboard", routing: true}],
    plan: [{id: "s1", turnId: "t1", status: "loading", errors: []}, {id: "s2", turnId: "t1", status: "preview", errors: [], preview: {loading: true}},
      {id: "s3", turnId: "t1", status: "creating", errors: []}, {id: "s4", turnId: "t2", status: "pending", errors: []}]}};
  const {session, input} = restoreSession(saved);
  assert.equal(input, "a dashboard");
  assert.deepEqual(session.turns.map(t => t.id), ["t1"]);
  assert.deepEqual(session.plan.map(st => st.status), ["error", "preview", "error"]);
  assert.equal(session.plan[1].preview, null);
  assert.match(session.plan[2].error, /check Salesforce/);
  // Only a request still being read: back to the start screen with it typed in.
  const only = restoreSession({session: {turns: [{id: "t", request: "a list view", routing: true}], plan: []}});
  assert.deepEqual(only, {session: null, input: "a list view"});
  assert.deepEqual(restoreSession(null), {session: null, input: ""});
});
