import {test} from "node:test";
import assert from "node:assert/strict";
import {
  routeByKeywords, parseRoute, routeRequest, routerPrompt, createPlan, nextStep, mergeQuestions, questionDefaults,
  buildStep, builderUser, understoodLine, GUESS, MAX_QUESTIONS
} from "../../addon/core/ai-builder/engine.js";
import {KINDS, kindById, examplesByArea} from "../../addon/core/ai-builder/kinds/index.js";
import {
  toReportMetadata, fromReportMetadata, normalizeReportSpec, columnsFromDescribe, durationsFromDescribe, scopesFromDescribe,
  dateColumnsFromDescribe, chartRowsFromRun, detailRowsFromRun, CHART_TYPE_MAP
} from "../../addon/core/ai-builder/report-spec.js";
import {listViewXml, listViewSoql, listViewToken} from "../../addon/core/ai-builder/kinds/list-view.js";
import {dashboardXml, dashboardPackageXml} from "../../addon/core/ai-builder/kinds/dashboard.js";
import {findShareTarget} from "../../addon/core/ai-builder/kinds/report-folder.js";

// ── Fixtures ──────────────────────────────────────────────────────────
const describe = {
  reportTypeMetadata: {
    categories: [{label: "Opportunity Information", columns: {
      OPPORTUNITY_NAME: {label: "Opportunity Name", dataType: "STRING_DATA", filterable: true},
      ACCOUNT_NAME: {label: "Account Name", dataType: "STRING_DATA", filterable: true},
      AMOUNT: {label: "Amount", dataType: "CURRENCY_DATA", filterable: true},
      CLOSE_DATE: {label: "Close Date", dataType: "DATE_DATA", filterable: true},
      STAGE_NAME: {label: "Stage", dataType: "PICKLIST_DATA", filterable: true,
        filterValues: ["Prospecting", "Closed Won", "Closed Lost"].map(v => ({name: v, label: v}))},
      CLOSED: {label: "Closed", dataType: "BOOLEAN_DATA", filterable: true, filterValues: [{name: "True"}, {name: "False"}]},
      DESCRIPTION: {label: "Description", dataType: "TEXTAREA_DATA", filterable: false}
    }}],
    scopeInfo: {values: [{value: "user"}, {value: "team"}, {value: "organization"}]},
    standardDateFilterDurationGroups: [{label: "Day", standardDateFilterDurations: [{value: "LAST_N_DAYS:30"}, {value: "LAST_N_DAYS:90"}, {value: "CUSTOM"}]},
      {label: "Quarter", standardDateFilterDurations: [{value: "THIS_QUARTER"}]}],
    standardDateFilterInfos: [{name: "CLOSE_DATE"}]
  }
};
const reportCtx = {
  key: "Opportunity", reportType: "Opportunity",
  reportTypes: [{type: "Opportunity", label: "Opportunities"}, {type: "CaseList", label: "Cases"}],
  columns: columnsFromDescribe(describe), durations: durationsFromDescribe(describe), scopes: scopesFromDescribe(describe),
  dateColumns: dateColumnsFromDescribe(describe), folders: [{id: "00l1", label: "Sales Reports", name: "Sales_Reports", type: "report"}]
};
const goodReport = {
  name: "My Recently Won Opportunities", reportType: "Opportunity", format: "SUMMARY",
  columns: ["OPPORTUNITY_NAME", "ACCOUNT_NAME", "AMOUNT", "CLOSE_DATE"],
  filters: [{column: "CLOSED", operator: "equals", value: "True"}, {column: "STAGE_NAME", operator: "equals", value: "Closed Won"}],
  filterLogic: "1 AND 2", scope: "user", dateFilter: {column: "CLOSE_DATE", duration: "LAST_N_DAYS:30"},
  groupings: [{column: "STAGE_NAME", sortOrder: "Asc"}], aggregates: ["RowCount", "s!AMOUNT"],
  chart: {type: "Bar", groupingColumn: "STAGE_NAME", summaryColumn: "s!AMOUNT", title: "By stage"}, folderId: "00l1"
};
const report = kindById("report");
const listView = kindById("listView");
const dashboard = kindById("dashboard");
const folder = kindById("reportFolder");

// ── Registry ──────────────────────────────────────────────────────────
test("registry: every kind has the same shape", () => {
  for (const k of KINDS) {
    for (const key of ["id", "label", "icon", "area", "saving"]) assert.ok(k[key], `${k.id}.${key}`);
    assert.ok(Array.isArray(k.examples) && k.examples.length, k.id + " examples");
    assert.ok(Array.isArray(k.keywords) && k.keywords.length, k.id + " keywords");
    for (const fn of ["prompt", "validate", "summary", "contextKey", "normalize"]) assert.equal(typeof k[fn], "function", `${k.id}.${fn}`);
    for (const q of k.questions) {
      assert.ok(q.id && q.text && q.options.length, `${k.id} question ${q.id}`);
      assert.ok(q.options.some(o => o.value === q.default), `${k.id}.${q.id} default is one of its options`);
    }
  }
  assert.equal(new Set(KINDS.map(k => k.id)).size, KINDS.length, "unique ids");
  assert.ok(examplesByArea().every(g => g.items.length > 0));
});

// ── Router and step plan ──────────────────────────────────────────────
test("router prompt lists only kind ids and examples", () => {
  const p = routerPrompt();
  for (const k of KINDS) assert.ok(p.includes(`- ${k.id}:`), k.id);
  assert.ok(p.length < 4000, "small and cheap");
});

test("routeByKeywords: the example request is a report", () => {
  const r = routeByKeywords("a report for my sales reps showing their recently closed opportunities");
  assert.deepEqual(r.steps.map(s => s.kind), ["report"]);
  assert.match(r.understood, /\*\*report\*\*/);
});

test("routeByKeywords: report + dashboard in build order; folder wins over report", () => {
  assert.deepEqual(routeByKeywords("a dashboard and a report of open cases").steps.map(s => s.kind), ["report", "dashboard"]);
  assert.deepEqual(routeByKeywords("a Sales Reps report folder shared with the Sales Rep role").steps.map(s => s.kind), ["reportFolder"]);
  assert.deepEqual(routeByKeywords("a list view of my open opportunities").steps.map(s => s.kind), ["listView"]);
  assert.deepEqual(routeByKeywords("write me a poem").steps, []);
});

test("parseRoute: unknown kinds dropped, keyword fallback, at most 5 steps", () => {
  const r = parseRoute({understood: "A **report**", steps: [{kind: "report", goal: "closed opps"}, {kind: "chatbot", goal: "x"}], unclear: ["a chatbot"]}, "req");
  assert.deepEqual(r.steps, [{kind: "report", goal: "closed opps"}]);
  assert.deepEqual(r.unclear, ["a chatbot"]);
  const fb = parseRoute({steps: [{kind: "nope"}]}, "a list view of open cases");
  assert.deepEqual(fb.steps.map(s => s.kind), ["listView"]);
  const many = parseRoute({steps: Array.from({length: 8}, () => ({kind: "report"}))}, "r");
  assert.equal(many.steps.length, 5);
  assert.equal(many.steps[0].goal, "r", "a missing goal falls back to the request");
});

test("routeRequest: asks the router once with the request", async () => {
  const calls = [];
  const ask = async (a) => { calls.push(a); return {understood: "A **report** + A **dashboard**", steps: [{kind: "report", goal: "g1"}, {kind: "dashboard", goal: "g2"}]}; };
  const r = await routeRequest("report and dashboard", {ask});
  assert.equal(calls.length, 1);
  assert.match(calls[0].user, /^Request: report and dashboard/);
  assert.deepEqual(r.steps.map(s => s.kind), ["report", "dashboard"]);
  await assert.rejects(routeRequest("  ", {ask}), /Describe/);
});

test("plan: steps start pending, nextStep skips finished ones", () => {
  const plan = createPlan({steps: [{kind: "report", goal: "a"}, {kind: "dashboard", goal: "b"}]});
  assert.equal(plan.length, 2);
  assert.ok(plan.every(s => s.status === "pending" && s.id));
  assert.notEqual(plan[0].id, plan[1].id);
  assert.equal(nextStep(plan), plan[0]);
  plan[0].status = "done";
  assert.equal(nextStep(plan), plan[1]);
  plan[1].status = "skipped";
  assert.equal(nextStep(plan), null);
  assert.equal(understoodLine([{kind: "report"}, {kind: "listView"}]), "A **report** + A **list view**");
});

// ── Questions ────────────────────────────────────────────────────────
test("mergeQuestions: at most 3, kind defaults fill gaps, answered ones dropped", () => {
  const qs = mergeQuestions(report, [
    {id: "timeframe", text: "How recent?"},
    {id: "won", text: "Closed Won only?", options: ["Closed Won", "All closed"]},
    {id: "audience", text: "Who sees it?"},
    {id: "chart", text: "Chart?"}
  ], {});
  assert.equal(qs.length, MAX_QUESTIONS);
  const tf = qs.find(q => q.id === "timeframe");
  assert.equal(tf.default, "LAST_N_DAYS:30", "kind default");
  assert.ok(tf.options.length >= 3, "kind options");
  assert.deepEqual(qs.find(q => q.id === "won").options[0], {value: "Closed Won", label: "Closed Won"});
  assert.equal(qs.find(q => q.id === "won").default, "Closed Won", "first option when no default");
  const left = mergeQuestions(report, [{id: "timeframe", text: "x"}, {id: "audience", text: "y"}], {timeframe: "THIS_YEAR"});
  assert.deepEqual(left.map(q => q.id), ["audience"]);
});

test("questionDefaults: best guess → the question's default (or GUESS for the AI)", () => {
  const qs = [{id: "a", default: "x"}, {id: "b", default: GUESS}, {id: "c", default: "z"}];
  assert.deepEqual(questionDefaults(qs, {a: GUESS, c: "picked"}), {a: "x", b: GUESS, c: "picked"});
});

test("builderUser: follow-ups send the spec, not the chat", () => {
  const u = builderUser({request: "long original request", spec: {name: "R"}, change: "last 90 days"});
  assert.match(u, /^Current spec: \{"name":"R"\}/);
  assert.match(u, /Change: last 90 days/);
  assert.ok(!u.includes("long original request"));
  const a = builderUser({request: "r", answers: {x: GUESS}});
  assert.match(a, /best guess/);
  assert.match(a, /Return the spec now/);
});

// ── buildStep: questions, spec, repair pass ───────────────────────────
test("buildStep: questions first, then a validated spec", async () => {
  const loadContext = async () => reportCtx;
  const ask1 = async () => ({questions: [{id: "timeframe", text: "How recent?"}]});
  const q = await buildStep({kind: report, request: "closed opps", goal: "closed opps", loadContext, ask: ask1});
  assert.equal(q.questions.length, 1);
  const ask2 = async ({user}) => { assert.match(user, /Answers:/); return {spec: goodReport, note: "ok"}; };
  const s = await buildStep({kind: report, request: "closed opps", goal: "closed opps", answers: {timeframe: "LAST_N_DAYS:30"}, loadContext, ask: ask2});
  assert.deepEqual(s.errors, []);
  assert.equal(s.spec.name, goodReport.name);
  assert.equal(s.note, "ok");
});

test("buildStep: one repair pass with the validator's errors", async () => {
  const replies = [{spec: {...goodReport, columns: ["OPPORTUNITY_NAME", "NOT_A_COLUMN"]}}, {spec: goodReport}];
  const seen = [];
  const ask = async (a) => { seen.push(a); return replies.shift(); };
  const s = await buildStep({kind: report, request: "r", goal: "r", answers: {a: 1}, loadContext: async () => reportCtx, ask});
  assert.equal(seen.length, 2);
  assert.match(seen[1].user, /NOT_A_COLUMN/);
  assert.match(seen[1].feature, /repair/);
  assert.deepEqual(s.errors, []);
});

test("buildStep: errors left after the repair pass are returned, not thrown", async () => {
  const bad = {spec: {...goodReport, scope: "galaxy"}};
  const s = await buildStep({kind: report, request: "r", goal: "r", answers: {a: 1}, loadContext: async () => reportCtx, ask: async () => bad});
  assert.ok(s.errors.some(e => /galaxy/.test(e)));
});

test("buildStep: a spec on another report type loads that context", async () => {
  const keys = [];
  const loadContext = async (key) => { keys.push(key); return {...reportCtx, key: key || "Opportunity"}; };
  await buildStep({kind: report, request: "r", goal: "r", answers: {a: 1}, loadContext, ask: async () => ({spec: {...goodReport, reportType: "CaseList"}})});
  assert.deepEqual(keys.slice(0, 2), ["", "CaseList"]);
});

test("buildStep: hand-off kinds need no AI call", async () => {
  const s = await buildStep({kind: kindById("query"), request: "accounts with no phone", goal: "accounts with no phone",
    loadContext: async () => { throw new Error("no"); }, ask: async () => { throw new Error("no"); }});
  assert.equal(s.handoff, true);
  assert.equal(s.spec.request, "accounts with no phone");
});

// ── validate: report ──────────────────────────────────────────────────
test("report validate: a good spec passes", () => {
  const v = report.validate(goodReport, reportCtx);
  assert.deepEqual(v.errors, []);
  assert.deepEqual(v.warnings, []);
});

test("report validate: names every problem", () => {
  const v = report.validate({
    name: "x".repeat(41), reportType: "Nope", format: "TABULAR", columns: ["AMOUNT", "BOGUS"],
    filters: [{column: "STAGE_NAME", operator: "is", value: "Won"}, {column: "DESCRIPTION", operator: "contains", value: "a"}],
    filterLogic: "1 AND 3", scope: "galaxy", dateFilter: {column: "AMOUNT", duration: "FOREVER"},
    groupings: [{column: "STAGE_NAME"}], aggregates: ["s!OPPORTUNITY_NAME", "q!AMOUNT"], chart: {type: "Spiral"}
  }, reportCtx);
  const all = v.errors.join("\n");
  for (const re of [/41 characters/, /Nope/, /BOGUS/, /operator "is"/, /"Won" is not a value/, /can't be filtered/, /names a filter/,
    /galaxy/, /Date filter column/, /FOREVER/, /TABULAR report can't have groupings/, /needs a number column/, /q!AMOUNT/, /Spiral/, /chart needs a SUMMARY/]) {
    assert.match(all, re);
  }
  assert.ok(v.warnings.some(w => /private/.test(w)), "no folder → private warning");
});

test("report validate: summary needs a grouping; chart grouping must exist; matrix needs across", () => {
  const errs = s => report.validate({...goodReport, ...s}, reportCtx).errors.join("\n");
  assert.match(errs({groupings: [], chart: null}), /needs at least one grouping/);
  assert.match(errs({chart: {type: "Bar", groupingColumn: "ACCOUNT_NAME"}}), /not one of the report's groupings/);
  assert.match(errs({chart: {type: "Pie", groupingColumn: "STAGE_NAME", summaryColumn: "a!AMOUNT"}}), /add it to aggregates/);
  assert.match(errs({format: "MATRIX"}), /needs a column grouping/);
  assert.match(errs({folderId: "00lXYZ"}), /not one you can save to/);
});

// ── validate: list view ───────────────────────────────────────────────
const lvCtx = {
  key: "Opportunity", object: "Opportunity",
  fields: [{name: "Name", label: "Opportunity Name", type: "string"}, {name: "Amount", label: "Amount", type: "currency"},
    {name: "StageName", label: "Stage", type: "picklist", values: ["Prospecting", "Closed Won"]}, {name: "IsClosed", label: "Closed", type: "boolean"},
    {name: "CloseDate", label: "Close Date", type: "date"}, {name: "Region__c", label: "Region", type: "string"}],
  existing: ["AllOpportunities"], roles: [{devName: "Sales_Rep"}], groups: [{devName: "Sales_Team"}]
};
const goodLv = {object: "Opportunity", label: "My Open Opportunities", columns: ["Name", "Amount", "StageName", "Region__c"],
  filters: [{field: "IsClosed", operator: "equals", value: "false"}, {field: "CloseDate", operator: "equals", value: "THIS_MONTH"}], scope: "Mine"};

test("list view validate: good spec passes; API name is derived from the label", () => {
  const v = listView.validate(goodLv, lvCtx);
  assert.deepEqual(v.errors, []);
  assert.equal(v.spec.name, "My_Open_Opportunities");
  assert.equal(v.spec.sharedTo.everyone, true);
});

test("list view validate: unknown fields, bad values, taken name, unknown role", () => {
  const v = listView.validate({...goodLv, name: "AllOpportunities", label: "All", columns: ["Name", "Nope__c"],
    filters: [{field: "StageName", operator: "equals", value: "Won"}, {field: "Ghost", operator: "between", value: "1"}],
    scope: "Galaxy", sharedTo: {everyone: false, roles: ["CEO"]}}, lvCtx);
  const all = v.errors.join("\n");
  for (const re of [/already has a list view/, /no field "Nope__c"/, /"Won" is not a value/, /no field "Ghost"/, /operator "between"/, /Galaxy/, /No role/]) assert.match(all, re);
});

test("list view: column tokens, XML and preview SOQL", () => {
  assert.equal(listViewToken("Opportunity", "Name"), "OPPORTUNITY.NAME");
  assert.equal(listViewToken("Opportunity", "CloseDate"), "OPPORTUNITY.CLOSE_DATE");
  assert.equal(listViewToken("Opportunity", "IsClosed"), "OPPORTUNITY.CLOSED");
  assert.equal(listViewToken("Opportunity", "AccountId"), "ACCOUNT.NAME");
  assert.equal(listViewToken("Opportunity", "OwnerId"), "CORE.USERS.ALIAS");
  assert.equal(listViewToken("Opportunity", "Region__c"), "Region__c");
  assert.equal(listViewToken("Invoice__c", "Name"), "NAME");
  assert.equal(listViewToken("Invoice__c", "OwnerId"), "OWNER.ALIAS");
  const xml = listViewXml({...goodLv, label: "A & B"});
  assert.match(xml, /<met:fullName>Opportunity\.A_B<\/met:fullName>/);
  assert.match(xml, /<met:label>A &amp; B<\/met:label>/);
  assert.match(xml, /<met:filters><met:field>OPPORTUNITY\.CLOSED<\/met:field><met:operation>equals<\/met:operation><met:value>false<\/met:value><\/met:filters>/);
  assert.match(xml, /<met:allInternalUsers><\/met:allInternalUsers>/);
  const shared = listViewXml({...goodLv, sharedTo: {everyone: false, roles: ["Sales_Rep"], groups: ["Sales_Team"]}});
  assert.match(shared, /<met:group>Sales_Team<\/met:group>/);
  assert.match(shared, /<met:role>Sales_Rep<\/met:role>/);
  assert.equal(listViewSoql(goodLv, lvCtx, {userId: "005X"}),
    "SELECT Id, Name, Amount, StageName, Region__c FROM Opportunity WHERE (IsClosed = false AND CloseDate = THIS_MONTH) AND OwnerId = '005X' LIMIT 10");
  assert.match(listViewSoql({...goodLv, columns: ["Name", "AccountId"]}, {fields: [...lvCtx.fields, {name: "AccountId", type: "reference", rel: "Account"}]}),
    /^SELECT Id, Name, Account\.Name FROM Opportunity/);
  assert.match(listViewSoql({...goodLv, filters: [{field: "Name", operator: "contains", value: "O'Neil"}], scope: "Everything"}, lvCtx),
    /WHERE \(Name LIKE '%O\\'Neil%'\) LIMIT 10$/);
});

// ── validate: dashboard ───────────────────────────────────────────────
const dashCtx = {
  reports: [{id: "00O1", name: "Pipeline by Stage", devName: "Pipeline_by_Stage", format: "SUMMARY", folderId: "00l1"},
    {id: "00O2", name: "All Opps", devName: "All_Opps", format: "TABULAR", folderId: "00l1"},
    {id: "00O3", name: "Mine", devName: "Mine", format: "SUMMARY", folderId: "", private: true}],
  folders: [{id: "00lD", label: "Sales Dashboards", name: "Sales_Dashboards"}]
};

test("dashboard validate: good spec passes; tabular, private and unknown reports are named", () => {
  const good = {title: "Sales", folderId: "00lD", components: [{report: "00O1", type: "Bar"}, {report: "Pipeline_by_Stage", type: "Metric"}]};
  assert.deepEqual(dashboard.validate(good, dashCtx).errors, []);
  const v = dashboard.validate({title: "", folderId: "", components: [{report: "00O2", type: "Bar"}, {report: "00O3", type: "Pie"},
    {report: "00O9", type: "Bar"}, {report: "00O1", type: "Hologram"}]}, dashCtx);
  const all = v.errors.join("\n");
  for (const re of [/needs a title/, /Pick a dashboard folder/, /tabular report/, /private reports/, /no report "00O9"/, /Hologram/]) assert.match(all, re);
  assert.match(dashboard.validate({title: "x", folderId: "00lD", components: []}, dashCtx).errors.join(), /at least one report/);
});

test("dashboard metadata: grid components reference Folder/Report", () => {
  const xml = dashboardXml({title: "Sales <Q1>", folderId: "00lD", runningUser: "viewer",
    components: [{report: "00O1", type: "Bar", title: "By stage"}, {report: "00O1", type: "Metric"}, {report: "00O1", type: "Table"}]},
  {"00O1": "Sales_Reports/Pipeline_by_Stage"});
  assert.match(xml, /<title>Sales &lt;Q1&gt;<\/title>/);
  assert.match(xml, /<dashboardType>LoggedInUser<\/dashboardType>/);
  assert.equal((xml.match(/<report>Sales_Reports\/Pipeline_by_Stage<\/report>/g) || []).length, 3);
  assert.match(xml, /<columnIndex>6<\/columnIndex>/, "second component on the right");
  assert.match(xml, /<rowIndex>8<\/rowIndex>/, "third component on row two");
  for (const req of ["backgroundEndColor", "backgroundStartColor", "textColor", "titleColor", "titleSize"]) assert.match(xml, new RegExp(`<${req}>`));
  assert.match(dashboardPackageXml("Sales_Dashboards/Sales", "68.0"), /<members>Sales_Dashboards\/Sales<\/members>[\s\S]*<version>68\.0<\/version>/);
});

// ── validate: report folder ───────────────────────────────────────────
test("report folder validate: shares resolve to roles and groups", () => {
  const ctx = {roles: [{id: "00E3", name: "Sales Rep", devName: "Sales_Rep"}], groups: [{id: "00G1", name: "Sales Team", devName: "Sales_Team"}],
    folders: [{name: "Sales_Reports", type: "report"}]};
  const good = {label: "Sales Rep Reports", shares: [{shareType: "role", target: "Sales Rep", accessType: "view"}, {shareType: "group", target: "Sales_Team", accessType: "edit"}]};
  const v = folder.validate(good, ctx);
  assert.deepEqual(v.errors, []);
  assert.equal(v.spec.name, "Sales_Rep_Reports");
  assert.equal(findShareTarget(v.spec.shares[0], ctx).id, "00E3");
  const bad = folder.validate({label: "Sales Reports", name: "Sales_Reports", shares: [{shareType: "role", target: "Pilots", accessType: "own"},
    {shareType: "team", target: "x"}]}, ctx);
  const all = bad.errors.join("\n");
  for (const re of [/already exists/, /no role called "Pilots"/, /access "own"/, /type "team"/]) assert.match(all, re);
  assert.ok(folder.validate({label: "Lonely"}, ctx).warnings.some(w => /only you/.test(w)));
});

test("hand-off kinds: validate needs a request", () => {
  for (const id of ["customObject", "validationRule", "apex", "trigger", "lwc", "query"]) {
    const k = kindById(id);
    assert.equal(k.saving, "handoff");
    assert.ok(k.target && (k.target.tab || k.target.mode), id);
    assert.deepEqual(k.validate({request: "x"}).errors, []);
    assert.equal(k.validate({request: " "}).errors.length, 1);
  }
});

// ── Report spec ⇄ reportMetadata ──────────────────────────────────────
test("toReportMetadata: REST shape (chart groupings / summaries, filters, date filter)", () => {
  const md = toReportMetadata(goodReport);
  assert.equal(md.reportType.type, "Opportunity");
  assert.equal(md.reportFormat, "SUMMARY");
  assert.deepEqual(md.detailColumns, goodReport.columns);
  assert.deepEqual(md.reportFilters[1], {column: "STAGE_NAME", operator: "equals", value: "Closed Won"});
  assert.equal(md.reportBooleanFilter, "1 AND 2");
  assert.equal(md.scope, "user");
  assert.deepEqual(md.standardDateFilter, {column: "CLOSE_DATE", durationValue: "LAST_N_DAYS:30", startDate: null, endDate: null});
  assert.deepEqual(md.groupingsDown, [{name: "STAGE_NAME", sortOrder: "Asc", dateGranularity: "None"}]);
  assert.equal(md.chart.chartType, CHART_TYPE_MAP.Bar);
  assert.deepEqual(md.chart.groupings, ["STAGE_NAME"]);
  assert.deepEqual(md.chart.summaries, ["s!AMOUNT"]);
  assert.equal(md.chart.groupingColumn, undefined, "no Metadata API chart keys");
  assert.equal(md.folderId, "00l1");
  const tab = toReportMetadata({name: "T", reportType: "Opportunity", columns: ["AMOUNT"], chart: {type: "Pie"}});
  assert.equal(tab.reportFormat, "TABULAR");
  assert.equal(tab.groupingsDown, undefined);
  assert.equal(tab.chart, undefined, "tabular reports carry no chart");
  assert.deepEqual(tab.aggregates, ["RowCount"]);
  assert.equal(tab.folderId, undefined, "no folder → private");
});

test("report spec ⇄ reportMetadata: round trip both ways", () => {
  const spec = normalizeReportSpec(goodReport);
  assert.deepEqual(fromReportMetadata(toReportMetadata(spec)), spec);
  const matrix = normalizeReportSpec({name: "M", reportType: "Opportunity", format: "MATRIX", columns: ["AMOUNT"],
    groupings: [{column: "STAGE_NAME", sortOrder: "Desc"}], groupingsAcross: [{column: "CLOSE_DATE", dateGranularity: "Month"}],
    aggregates: ["a!AMOUNT"], chart: {type: "ColumnStacked", groupingColumn: "STAGE_NAME", summaryColumn: "a!AMOUNT"}});
  assert.deepEqual(fromReportMetadata(toReportMetadata(matrix)), matrix);
  // Salesforce → spec → Salesforce keeps what the spec covers.
  const sf = {name: "From SF", reportType: {type: "Opportunity"}, reportFormat: "SUMMARY", detailColumns: ["AMOUNT"],
    reportFilters: [{column: "CLOSED", operator: "equals", value: "True"}], reportBooleanFilter: null, scope: "organization",
    standardDateFilter: {column: "CLOSE_DATE", durationValue: "THIS_QUARTER", startDate: "2026-10-01", endDate: "2026-12-31"},
    groupingsDown: [{name: "STAGE_NAME", sortOrder: "Asc", dateGranularity: "None"}], aggregates: ["RowCount"],
    chart: {chartType: "Donut", groupings: ["STAGE_NAME"], summaries: ["RowCount"], showChartValues: true, title: "x", hasLegend: true, summaryAxisLocations: ["Y"]},
    folderId: "005ME"};
  const back = toReportMetadata(fromReportMetadata(sf));
  for (const k of ["name", "reportType", "reportFormat", "detailColumns", "reportFilters", "scope", "groupingsDown", "aggregates"]) assert.deepEqual(back[k], sf[k], k);
  assert.deepEqual(back.standardDateFilter, sf.standardDateFilter);
  assert.equal(back.chart.chartType, "Donut");
  assert.equal(back.folderId, undefined, "a user Id folder is the private folder");
  // "All time" (CUSTOM with no dates) is no date filter.
  assert.equal(fromReportMetadata({...sf, standardDateFilter: {column: "CLOSE_DATE", durationValue: "CUSTOM", startDate: null, endDate: null}}).dateFilter, null);
});

test("describe helpers trim the context: labels, types, capped values; no data", () => {
  const cols = columnsFromDescribe(describe, {maxValues: 2});
  assert.deepEqual(cols.STAGE_NAME, {label: "Stage", type: "picklist", category: "Opportunity Information", filterable: true, values: ["Prospecting", "Closed Won"]});
  assert.equal(cols.AMOUNT.type, "currency");
  assert.deepEqual(durationsFromDescribe(describe), ["LAST_N_DAYS:30", "LAST_N_DAYS:90", "CUSTOM", "THIS_QUARTER"]);
  assert.deepEqual(scopesFromDescribe(describe), ["user", "team", "organization"]);
  assert.deepEqual(dateColumnsFromDescribe(describe), ["CLOSE_DATE"]);
  assert.ok(report.prompt(reportCtx).includes("STAGE_NAME | Stage | picklist | values: Prospecting, Closed Won, Closed Lost"));
});

test("run result → preview chart and rows", () => {
  const run = {groupingsDown: {groupings: [{key: "0", label: "Closed Won"}, {key: "1", label: "Closed Lost"}]},
    factMap: {"T!T": {aggregates: [{value: 3}], rows: []}, "0!T": {aggregates: [{value: 2}], rows: [{dataCells: [{label: "A"}]}, {dataCells: [{label: "B"}]}]},
      "1!T": {aggregates: [{value: 1}], rows: [{dataCells: [{label: "C"}]}]}}};
  assert.deepEqual(chartRowsFromRun(run), [{label: "Closed Won", value: 2}, {label: "Closed Lost", value: 1}]);
  assert.deepEqual(detailRowsFromRun(run), [["A"], ["B"], ["C"]]);
  assert.deepEqual(detailRowsFromRun(run, 2), [["A"], ["B"]]);
});

test("durationLabel and the chart's own aggregate", async () => {
  const {durationLabel} = await import("../../addon/core/ai-builder/report-spec.js");
  assert.equal(durationLabel("LAST_N_DAYS:30"), "last 30 days");
  assert.equal(durationLabel("THIS_FISCAL_QUARTER"), "this fiscal quarter");
  const run = {groupingsDown: {groupings: [{key: "0", label: "Won"}]}, factMap: {"0!T": {aggregates: [{value: 3}, {value: 201000}]}}};
  assert.deepEqual(chartRowsFromRun(run, 1), [{label: "Won", value: 201000}]);
});
