// Mock Reports & Dashboards REST, Folders REST and the AI Builder's
// metadata calls (Dashboard deploy, ListView create/delete) for the dev
// server. Hooked in before the other mocks. State lives in memory; reload
// with GET /mock-analytics?reset=1. Dev-only: never shipped.
import {readZip, base64ToBytes, bytesToText} from "../addon/core/zip.js";

const ME = "005dN00000AKqG1QAL";
const day = 86400e3;
const isoDate = ms => new Date(ms).toISOString().slice(0, 10);

// A few opportunities, all owned by "me" (the preview shows your own rows).
const OPPS = [
  ["Acme renewal", "Acme Corporation", 48000, 3, "Closed Won"],
  ["Globex expansion", "Globex Industries", 125000, 8, "Closed Won"],
  ["Initech pilot", "Initech", 12000, 12, "Closed Lost"],
  ["Umbrella phase 2", "Umbrella Health", 76000, 19, "Closed Won"],
  ["Stark fleet", "Stark Logistics", 210000, 26, "Closed Lost"],
  ["Wayne POS", "Wayne Retail", 33000, 41, "Closed Won"],
  ["Acme add-on", "Acme Corporation", 9000, 75, "Closed Won"],
  ["Globex support", "Globex Industries", 18000, -10, "Negotiation"],
  ["Initech rollout", "Initech", 64000, -25, "Proposal"]
].map(([name, account, amount, daysAgo, stage], i) => ({
  Id: "006" + String(i + 1).padStart(12, "0") + "AAA", Name: name, Account: {Name: account}, AccountId: "001" + String(i).padStart(12, "0") + "AAA",
  Amount: amount, CloseDate: isoDate(Date.now() - daysAgo * day), StageName: stage, IsClosed: /^Closed/.test(stage), IsWon: stage === "Closed Won",
  OwnerId: ME, Type: i % 2 ? "Existing Business" : "New Business", LeadSource: ["Web", "Partner", "Phone Inquiry"][i % 3]
}));
const STAGES = ["Prospecting", "Qualification", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];

const COLS = {
  OPPORTUNITY_NAME: {label: "Opportunity Name", dataType: "STRING_DATA", get: o => o.Name},
  ACCOUNT_NAME: {label: "Account Name", dataType: "STRING_DATA", get: o => o.Account.Name},
  AMOUNT: {label: "Amount", dataType: "CURRENCY_DATA", get: o => o.Amount, fmt: v => "USD " + v.toLocaleString("en-US")},
  CLOSE_DATE: {label: "Close Date", dataType: "DATE_DATA", get: o => o.CloseDate},
  STAGE_NAME: {label: "Stage", dataType: "PICKLIST_DATA", get: o => o.StageName, values: STAGES},
  CLOSED: {label: "Closed", dataType: "BOOLEAN_DATA", get: o => o.IsClosed, values: ["True", "False"]},
  WON: {label: "Won", dataType: "BOOLEAN_DATA", get: o => o.IsWon, values: ["True", "False"]},
  FULL_NAME: {label: "Opportunity Owner", dataType: "STRING_DATA", get: () => "Rakesh Sharma"},
  TYPE: {label: "Type", dataType: "PICKLIST_DATA", get: o => o.Type, values: ["New Business", "Existing Business"]},
  LEAD_SOURCE: {label: "Lead Source", dataType: "PICKLIST_DATA", get: o => o.LeadSource, values: ["Web", "Partner", "Phone Inquiry"]},
  PROBABILITY: {label: "Probability (%)", dataType: "PERCENT_DATA", get: o => (o.IsWon ? 100 : o.IsClosed ? 0 : 60)},
  CREATED_DATE: {label: "Created Date", dataType: "DATETIME_DATA", get: o => o.CloseDate}
};

const DURATIONS = [
  {label: "Calendar Quarter", standardDateFilterDurations: [["THIS_QUARTER", "Current CQ"], ["LAST_QUARTER", "Previous CQ"]]},
  {label: "Calendar Year", standardDateFilterDurations: [["THIS_YEAR", "Current CY"], ["LAST_YEAR", "Previous CY"]]},
  {label: "Calendar Month", standardDateFilterDurations: [["THIS_MONTH", "This Month"], ["LAST_MONTH", "Last Month"]]},
  {label: "Day", standardDateFilterDurations: [["TODAY", "Today"], ["LAST_N_DAYS:7", "Last 7 Days"], ["LAST_N_DAYS:30", "Last 30 Days"],
    ["LAST_N_DAYS:60", "Last 60 Days"], ["LAST_N_DAYS:90", "Last 90 Days"], ["LAST_N_DAYS:120", "Last 120 Days"], ["CUSTOM", "Custom"]]}
].map(g => ({label: g.label, standardDateFilterDurations: g.standardDateFilterDurations.map(([value, label]) => ({value, label, startDate: null, endDate: null}))}));

const describeOpportunityReport = () => ({
  reportMetadata: {name: "Opportunities", reportType: {type: "Opportunity", label: "Opportunities"}, reportFormat: "TABULAR",
    detailColumns: ["OPPORTUNITY_NAME", "ACCOUNT_NAME", "AMOUNT", "CLOSE_DATE", "STAGE_NAME"], scope: "organization"},
  reportTypeMetadata: {
    categories: [
      {label: "Opportunity Information", columns: Object.fromEntries(Object.entries(COLS).map(([k, c]) => [k,
        {label: c.label, dataType: c.dataType, filterable: true, filterValues: (c.values || []).map(v => ({name: v, label: v}))}]))}
    ],
    scopeInfo: {defaultValue: "organization", values: [{value: "user", label: "My opportunities", allowsDivision: false},
      {value: "team", label: "My team's opportunities", allowsDivision: false}, {value: "organization", label: "All opportunities", allowsDivision: true}]},
    standardDateFilterDurationGroups: DURATIONS,
    standardDateFilterInfos: [{name: "CLOSE_DATE", label: "Close Date"}, {name: "CREATED_DATE", label: "Created Date"}],
    standardFilterInfos: {}
  },
  reportExtendedMetadata: {detailColumnInfo: Object.fromEntries(Object.entries(COLS).map(([k, c]) => [k, {label: c.label, dataType: c.dataType}]))}
});

// ── State ─────────────────────────────────────────────────────────────
let seq = 0;
const id = (prefix) => prefix + String(++seq).padStart(12, "0") + "AAA";
let state;
export function resetAnalytics() {
  seq = 0;
  state = {
    folders: [
      {id: "00l000000000SR1AAA", label: "Sales Reports", name: "Sales_Reports", type: "report"},
      {id: "00l000000000SD1AAA", label: "Sales Dashboards", name: "Sales_Dashboards", type: "dashboard"}
    ],
    shares: {},
    reports: [{id: "00O000000000PS1AAA", name: "Pipeline by Stage", developerName: "Pipeline_by_Stage", folderId: "00l000000000SR1AAA", reportFormat: "SUMMARY",
      reportMetadata: {name: "Pipeline by Stage", reportFormat: "SUMMARY", reportType: {type: "Opportunity"}, detailColumns: ["OPPORTUNITY_NAME", "AMOUNT"],
        groupingsDown: [{name: "STAGE_NAME", sortOrder: "Asc", dateGranularity: "None"}], aggregates: ["RowCount", "s!AMOUNT"]}}],
    dashboards: [],
    listViews: [{object: "Opportunity", name: "AllOpportunities", label: "All Opportunities", id: "00B000000000AL1AAA"}],
    deploys: new Map(),
    log: []
  };
}
resetAnalytics();
export const analyticsState = () => ({folders: state.folders, shares: state.shares, reports: state.reports.map(r => ({id: r.id, name: r.name, folderId: r.folderId})),
  dashboards: state.dashboards, listViews: state.listViews, log: state.log});

const ROLES = [{Id: "00E000000000001AAA", Name: "CEO", DeveloperName: "CEO"}, {Id: "00E000000000002AAA", Name: "Sales Manager", DeveloperName: "Sales_Manager"},
  {Id: "00E000000000003AAA", Name: "Sales Rep", DeveloperName: "Sales_Rep"}];
const GROUPS = [{Id: "00G000000000001AAA", Name: "Sales Team", DeveloperName: "Sales_Team"}, {Id: "00G000000000002AAA", Name: "Leadership", DeveloperName: "Leadership"}];

const OPP_DESCRIBE = (() => {
  const f = (name, type, label, extra = {}) => ({name, type, label, filterable: true, nillable: true, custom: false, updateable: true, createable: true,
    referenceTo: [], relationshipName: null, picklistValues: [], ...extra});
  return {name: "Opportunity", label: "Opportunity", labelPlural: "Opportunities", keyPrefix: "006", custom: false, queryable: true, createable: true, layoutable: true,
    fields: [f("Id", "id", "Opportunity ID"), f("Name", "string", "Opportunity Name", {nameField: true}),
      f("AccountId", "reference", "Account ID", {referenceTo: ["Account"], relationshipName: "Account"}), f("Amount", "currency", "Amount"),
      f("CloseDate", "date", "Close Date"), f("StageName", "picklist", "Stage", {picklistValues: STAGES.map(v => ({value: v, label: v, active: true}))}),
      f("IsClosed", "boolean", "Closed"), f("IsWon", "boolean", "Won"), f("OwnerId", "reference", "Owner ID", {referenceTo: ["User"], relationshipName: "Owner"}),
      f("Type", "picklist", "Opportunity Type", {picklistValues: ["New Business", "Existing Business"].map(v => ({value: v, label: v, active: true}))}),
      f("LeadSource", "picklist", "Lead Source", {picklistValues: ["Web", "Partner", "Phone Inquiry"].map(v => ({value: v, label: v, active: true}))}),
      f("NextStep", "string", "Next Step"), f("CreatedDate", "datetime", "Created Date", {createable: false, updateable: false})]};
})();

// ── Running a report (good enough for a preview) ──────────────────────
function matches(o, md) {
  for (const f of md.reportFilters || []) {
    const c = COLS[f.column];
    if (!c) continue;
    const v = String(c.get(o)).toLowerCase();
    const want = String(f.value).split(",").map(x => x.trim().toLowerCase());
    if (f.operator === "equals" && !want.includes(v)) return false;
    if (f.operator === "notEqual" && want.includes(v)) return false;
    if (f.operator === "contains" && !v.includes(want[0])) return false;
  }
  const sdf = md.standardDateFilter;
  const m = sdf && /^LAST_N_DAYS:(\d+)$/.exec(sdf.durationValue || "");
  if (m) {
    const d = Date.parse(o.CloseDate);
    if (d < Date.now() - Number(m[1]) * day || d > Date.now()) return false;
  }
  if (sdf && sdf.durationValue === "THIS_QUARTER") {
    const now = new Date();
    const q0 = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1).getTime();
    const d = Date.parse(o.CloseDate);
    if (d < q0 || d > q0 + 93 * day) return false;
  }
  return true;
}

function cell(col, o) {
  const c = COLS[col];
  if (!c) return {label: "", value: null};
  const v = c.get(o);
  return {label: c.fmt ? c.fmt(v) : String(v), value: v};
}

function aggValue(agg, rows) {
  if (agg === "RowCount") return {label: String(rows.length), value: rows.length};
  const m = /^[sa]!(.+)$/.exec(agg);
  const c = m && COLS[m[1]];
  if (!c) return {label: "", value: null};
  const sum = rows.reduce((n, o) => n + (Number(c.get(o)) || 0), 0);
  const v = agg.startsWith("a!") && rows.length ? sum / rows.length : sum;
  return {label: c.fmt ? c.fmt(v) : String(v), value: v};
}

function runReport(md) {
  const rows = OPPS.filter(o => matches(o, md));
  const aggs = md.aggregates && md.aggregates.length ? md.aggregates : ["RowCount"];
  const detail = r => ({dataCells: (md.detailColumns || []).map(c => cell(c, r))});
  const factMap = {"T!T": {aggregates: aggs.map(a => aggValue(a, rows)), rows: []}};
  const groupings = [];
  const g = (md.groupingsDown || [])[0];
  if (md.reportFormat !== "TABULAR" && g && COLS[g.name]) {
    const keys = [...new Set(rows.map(o => String(COLS[g.name].get(o))))].sort();
    keys.forEach((k, i) => {
      const inG = rows.filter(o => String(COLS[g.name].get(o)) === k);
      groupings.push({key: String(i), label: k, value: k, groupings: []});
      factMap[`${i}!T`] = {aggregates: aggs.map(a => aggValue(a, inG)), rows: inG.map(detail)};
    });
  } else {
    factMap["T!T"].rows = rows.map(detail);
  }
  return {attributes: {type: "Report"}, allData: true, factMap, groupingsDown: {groupings}, groupingsAcross: {groupings: []},
    reportMetadata: md, reportExtendedMetadata: describeOpportunityReport().reportExtendedMetadata};
}

// ── SOQL the AI Builder sends ─────────────────────────────────────────
function soql(q) {
  if (/FROM Report\b/i.test(q)) {
    return state.reports.map(r => {
      const f = state.folders.find(x => x.id === r.folderId);
      return {Id: r.id, Name: r.name, DeveloperName: r.developerName, Format: r.reportFormat, OwnerId: r.folderId || ME, FolderName: f ? f.label : "Private Reports"};
    });
  }
  if (/FROM Folder WHERE Id IN/i.test(q)) {
    const ids = [...q.matchAll(/'([^']+)'/g)].map(m => m[1]);
    return state.folders.filter(f => ids.includes(f.id)).map(f => ({Id: f.id, DeveloperName: f.name}));
  }
  if (/FROM Dashboard WHERE DeveloperName/i.test(q)) {
    const name = (/DeveloperName = '([^']+)'/.exec(q) || [])[1];
    return state.dashboards.filter(d => d.name === name).map(d => ({Id: d.id}));
  }
  if (/FROM ListView WHERE SobjectType/i.test(q)) {
    const obj = (/SobjectType = '([^']+)'/.exec(q) || [])[1];
    const name = (/DeveloperName = '([^']+)'/.exec(q) || [])[1];
    return state.listViews.filter(v => v.object === obj && (!name || v.name === name)).map(v => ({Id: v.id, DeveloperName: v.name}));
  }
  if (/^SELECT Id, Name, DeveloperName FROM UserRole ORDER BY Name/i.test(q)) return ROLES;
  if (/FROM Group WHERE Type = 'Regular' ORDER BY Name/i.test(q)) return GROUPS;
  if (/FROM Opportunity\b/i.test(q)) {
    let rows = OPPS.slice();
    if (/IsClosed = false/i.test(q)) rows = rows.filter(o => !o.IsClosed);
    if (/IsClosed = true/i.test(q)) rows = rows.filter(o => o.IsClosed);
    const lim = Number((/LIMIT (\d+)/i.exec(q) || [])[1] || 200);
    return rows.slice(0, lim).map(o => ({attributes: {type: "Opportunity"}, ...o, Account: {attributes: {type: "Account"}, Name: o.Account.Name}}));
  }
  return null;
}

function readBody(req) {
  return new Promise(resolve => {
    let raw = "";
    req.on("data", c => { raw += c; });
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { resolve({}); } });
  });
}

// REST. Returns true when the request was answered here.
export function analyticsRest(req, res, url, json) {
  const p = url.pathname;
  const m = /^\/services\/data\/v[\d.]+(\/.*)$/.exec(p);
  if (!m) return false;
  const rest = m[1].replace(/\/$/, "");
  const method = req.method;
  const noContent = () => { res.writeHead(204, {"Access-Control-Allow-Origin": "*"}); res.end(); };

  if (/^\/(query|queryAll)$/.test(rest)) {
    const rows = soql(url.searchParams.get("q") || "");
    if (!rows) return false;
    json(res, 200, {totalSize: rows.length, done: true, records: rows});
    return true;
  }
  if (rest === "/sobjects/Opportunity/describe") { json(res, 200, OPP_DESCRIBE); return true; }
  if (rest === "/analytics/reportTypes" && method === "GET") {
    json(res, 200, [
      {label: "Opportunities", reportTypes: [
        {type: "Opportunity", label: "Opportunities", description: "Opportunities with their accounts", isHidden: false, describeUrl: `${p}/Opportunity`},
        {type: "OpportunityHistory", label: "Opportunity History", isHidden: false, describeUrl: `${p}/OpportunityHistory`}]},
      {label: "Customer Support Reports", reportTypes: [{type: "CaseList", label: "Cases", isHidden: false, describeUrl: `${p}/CaseList`}]},
      {label: "Accounts & Contacts", reportTypes: [{type: "AccountList", label: "Accounts", isHidden: false, describeUrl: `${p}/AccountList`},
        {type: "HiddenOld", label: "Old type", isHidden: true}]}
    ]);
    return true;
  }
  const rt = /^\/analytics\/reportTypes\/([^/]+)$/.exec(rest);
  if (rt && method === "GET") {
    if (rt[1] !== "Opportunity") json(res, 404, [{errorCode: "NOT_FOUND", message: "The mock only describes Opportunity."}]);
    else json(res, 200, describeOpportunityReport());
    return true;
  }
  if (rest === "/analytics/reports/query" && method === "POST") {
    readBody(req).then(b => {
      const md = b.reportMetadata || {};
      if (!md.reportType || md.reportType.type !== "Opportunity") return json(res, 400, [{errorCode: "BAD_REQUEST", message: "The mock runs Opportunity reports only."}]);
      state.log.push({call: "query", name: md.name});
      json(res, 200, runReport(md));
    });
    return true;
  }
  if (rest === "/analytics/reports" && method === "POST") {
    readBody(req).then(b => {
      const md = b.reportMetadata || {};
      if (!md.name) return json(res, 400, [{errorCode: "BAD_REQUEST", message: "Report name is required."}]);
      const rid = id("00O");
      const dev = md.name.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
      const report = {id: rid, name: md.name, developerName: dev, folderId: md.folderId || "", reportFormat: md.reportFormat || "TABULAR",
        reportMetadata: {...md, id: rid, developerName: dev, folderId: md.folderId || ME}};
      state.reports.push(report);
      state.log.push({call: "createReport", id: rid, name: md.name});
      json(res, 200, {reportMetadata: report.reportMetadata, reportTypeMetadata: {}, reportExtendedMetadata: {}});
    });
    return true;
  }
  const rep = /^\/analytics\/reports\/([^/]+)$/.exec(rest);
  if (rep && method === "DELETE") {
    const before = state.reports.length;
    state.reports = state.reports.filter(r => r.id !== rep[1]);
    state.log.push({call: "deleteReport", id: rep[1]});
    if (state.reports.length === before) json(res, 404, [{errorCode: "NOT_FOUND", message: "No such report."}]);
    else noContent();
    return true;
  }
  const dash = /^\/analytics\/dashboards\/([^/]+)$/.exec(rest);
  if (dash && method === "DELETE") {
    state.dashboards = state.dashboards.filter(d => d.id !== dash[1]);
    state.log.push({call: "deleteDashboard", id: dash[1]});
    noContent();
    return true;
  }
  if (rest === "/folders" && method === "GET") {
    const type = url.searchParams.get("type") || "report";
    const folders = state.folders.filter(f => f.type === type).map(f => ({id: f.id, label: f.label, name: f.name, type: f.type}));
    json(res, 200, {folders, totalSize: folders.length, nextPageUrl: null});
    return true;
  }
  if (rest === "/folders" && method === "POST") {
    readBody(req).then(b => {
      if (state.folders.some(f => f.name === b.name && f.type === b.type)) return json(res, 400, [{errorCode: "DUPLICATE_DEVELOPER_NAME", message: "That folder name is taken."}]);
      const f = {id: id("00l"), label: b.label, name: b.name, type: b.type || "report"};
      state.folders.push(f);
      state.log.push({call: "createFolder", id: f.id, name: f.name});
      json(res, 200, {...f, sharesUrl: `${p}/${f.id}/shares`, supportedShareTypes: ["user", "group", "role", "roleandsubordinates"]});
    });
    return true;
  }
  const fol = /^\/folders\/([^/]+)(\/shares|\/share-recipients)?$/.exec(rest);
  if (fol && !fol[2] && method === "DELETE") {
    if (state.reports.some(r => r.folderId === fol[1]) || state.dashboards.some(d => d.folderId === fol[1])) {
      json(res, 400, [{errorCode: "FOLDER_NOT_EMPTY", message: "Folder is not empty."}]);
      return true;
    }
    state.folders = state.folders.filter(f => f.id !== fol[1]);
    delete state.shares[fol[1]];
    state.log.push({call: "deleteFolder", id: fol[1]});
    noContent();
    return true;
  }
  if (fol && fol[2] === "/shares") {
    if (method === "GET") { json(res, 200, {shares: state.shares[fol[1]] || []}); return true; }
    readBody(req).then(b => {
      const add = (b.shares || []).map(s => {
        const who = [...ROLES, ...GROUPS].find(x => x.Id === s.shareWithId);
        return {shareId: id("004"), accessType: s.accessType, shareType: s.shareType, sharedWithId: s.shareWithId, sharedWithLabel: who ? who.Name : s.shareWithId};
      });
      state.shares[fol[1]] = method === "PUT" ? add : [...(state.shares[fol[1]] || []), ...add];
      state.log.push({call: "shareFolder", id: fol[1], shares: add.length});
      json(res, 200, {shares: state.shares[fol[1]]});
    });
    return true;
  }
  if (fol && fol[2] === "/share-recipients") {
    const type = url.searchParams.get("shareType") || "role";
    const pool = type === "group" ? GROUPS : ROLES;
    json(res, 200, {shareRecipients: pool.map(r => ({shareWithId: r.Id, shareWithLabel: r.Name, shareType: type}))});
    return true;
  }
  return false;
}

// SOAP: Dashboard deploys and ListView create / delete. Returns true when answered.
const env = inner => '<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" ' +
  'xmlns="http://soap.sforce.com/2006/04/metadata"><soapenv:Body>' + inner + "</soapenv:Body></soapenv:Envelope>";
const tag = (raw, name) => (new RegExp(`<(?:met:)?${name}>([^<]*)</`).exec(raw) || [])[1] || "";

export async function analyticsSoap(raw, res) {
  const send = xml => { res.writeHead(200, {"Content-Type": "text/xml; charset=utf-8", "Access-Control-Allow-Origin": "*"}); res.end(xml); };
  if (/<met:deploy>/.test(raw)) {
    const files = await readZip(base64ToBytes(tag(raw, "ZipFile")));
    const paths = [...files.keys()].filter(k => k.startsWith("dashboards/"));
    if (!paths.length) return false;
    const did = id("0Af");
    const xml = bytesToText(files.get(paths[0]));
    const [folderDev, name] = paths[0].replace(/^dashboards\//, "").replace(/\.dashboard$/, "").split("/");
    const refs = [...xml.matchAll(/<report>([^<]+)<\/report>/g)].map(m => m[1]);
    const missing = refs.find(r => {
      const [fd, rd] = r.split("/");
      const f = state.folders.find(x => x.name === fd);
      return !f || !state.reports.some(x => x.folderId === f.id && x.developerName === rd);
    });
    state.deploys.set(did, {calls: 0, folderDev, name, title: tag(xml, "title"), missing});
    send(env(`<deployResponse><result><done>false</done><id>${did}</id><state>Queued</state></result></deployResponse>`));
    return true;
  }
  if (/<met:checkDeployStatus>/.test(raw)) {
    const d = state.deploys.get(tag(raw, "asyncProcessId"));
    if (!d) return false;
    d.calls++;
    const done = d.calls >= 2;
    const ok = !d.missing;
    if (done && ok && !d.applied) {
      d.applied = true;
      const folder = state.folders.find(f => f.name === d.folderDev);
      state.dashboards.push({id: id("01Z"), name: d.name, title: d.title, folderId: folder ? folder.id : ""});
      state.log.push({call: "deployDashboard", name: d.name});
    }
    const fail = done && !ok ? `<componentFailures><componentType>Dashboard</componentType><fullName>${d.folderDev}/${d.name}</fullName><problem>Invalid report: ${d.missing}</problem><problemType>Error</problemType></componentFailures>` : "";
    send(env(`<checkDeployStatusResponse><result><checkOnly>false</checkOnly><details>${fail}</details><done>${done}</done><id>${tag(raw, "asyncProcessId")}</id>` +
      `<numberComponentErrors>${done && !ok ? 1 : 0}</numberComponentErrors><numberComponentsDeployed>${done && ok ? 1 : 0}</numberComponentsDeployed><numberComponentsTotal>1</numberComponentsTotal>` +
      `<numberTestErrors>0</numberTestErrors><numberTestsCompleted>0</numberTestsCompleted><numberTestsTotal>0</numberTestsTotal>` +
      `<status>${done ? (ok ? "Succeeded" : "Failed") : "InProgress"}</status><success>${done && ok}</success></result></checkDeployStatusResponse>`));
    return true;
  }
  if (/<met:createMetadata>/.test(raw) && /met:ListView/.test(raw)) {
    const full = tag(raw, "fullName");
    const [object, name] = full.split(".");
    if (state.listViews.some(v => v.object === object && v.name === name)) {
      send(env(`<createMetadataResponse><result><errors><message>There is already a list view named ${name}.</message><statusCode>DUPLICATE_DEVELOPER_NAME</statusCode></errors><fullName>${full}</fullName><success>false</success></result></createMetadataResponse>`));
      return true;
    }
    state.listViews.push({object, name, label: tag(raw, "label"), id: id("00B")});
    state.log.push({call: "createListView", fullName: full});
    send(env(`<createMetadataResponse><result><fullName>${full}</fullName><success>true</success></result></createMetadataResponse>`));
    return true;
  }
  if (/<met:deleteMetadata>/.test(raw) && /<met:type>ListView</.test(raw)) {
    const full = tag(raw, "fullNames");
    const [object, name] = full.split(".");
    state.listViews = state.listViews.filter(v => !(v.object === object && v.name === name));
    state.log.push({call: "deleteListView", fullName: full});
    send(env(`<deleteMetadataResponse><result><fullName>${full}</fullName><success>true</success></result></deleteMetadataResponse>`));
    return true;
  }
  return false;
}

// ── Fake AI replies for the AI Builder (deterministic) ───────────────
const pick = (re, text) => (re.exec(text) || [])[1] || "";
function answersOf(user) {
  try { return JSON.parse(pick(/^Answers: (.*)$/m, user) || "{}"); } catch { return {}; }
}
function currentSpec(user) {
  try { return JSON.parse(pick(/^Current spec: (.*)$/m, user) || "null"); } catch { return null; }
}

export function analyticsLlm(system, user) {
  if (/You route Salesforce build requests/.test(system)) {
    const req = pick(/^Request: ([\s\S]*)$/m, user).toLowerCase();
    const steps = [];
    if (/folder|share it with|shared with/.test(req)) steps.push({kind: "reportFolder", goal: "A folder for the reports, shared with the team"});
    if (/list view/.test(req)) steps.push({kind: "listView", goal: req});
    else if (/report/.test(req) && !/^a dashboard from/.test(req)) steps.push({kind: "report", goal: req});
    if (/dashboard/.test(req)) steps.push({kind: "dashboard", goal: "A dashboard from the report"});
    if (/validation rule|prevent saving/.test(req)) steps.push({kind: "validationRule", goal: req});
    if (/soql|query/.test(req)) steps.push({kind: "query", goal: req});
    if (/custom object|new object/.test(req)) steps.push({kind: "customObject", goal: req});
    if (/\b(create|add|new|insert)\b.*\b(account|contact|lead|case|task|opportunity|record)s?\b/.test(req) && !/report|list view|object/.test(req)) steps.push({kind: "record", goal: req});
    if (/permission set|give access|grant access/.test(req)) steps.push({kind: "permissionSet", goal: req});
    if (/queue|public group/.test(req)) steps.push({kind: "group", goal: req});
    // Nothing it can build: no steps, like the real router.
    if (!steps.length) return JSON.stringify({understood: "", steps: [], unclear: [req]});
    const names = {record: "record", permissionSet: "permission set", group: req.includes("queue") ? "queue" : "public group", report: "report", reportFolder: "report folder", dashboard: "dashboard", listView: "list view", validationRule: "validation rule", query: "SOQL query", customObject: "custom object"};
    return JSON.stringify({understood: steps.map(s => `A **${names[s.kind]}**`).join(" + "), steps, unclear: []});
  }
  const kind = pick(/^Kind: (\w+)\./m, system);
  const cur = currentSpec(user);
  if (kind === "report") {
    if (cur) {
      const change = pick(/^Change: (.*)$/m, user);
      const next = {...cur};
      const days = /(\d+)\s*days/.exec(change);
      if (days && next.dateFilter) next.dateFilter = {...next.dateFilter, duration: `LAST_N_DAYS:${days[1]}`};
      if (/pie|donut/i.test(change)) next.chart = {...(next.chart || {}), type: "Donut"};
      // Repair pass: drop anything the validator named.
      if (/would reject it/.test(user)) next.columns = (next.columns || []).filter(c => COLS[c]);
      return JSON.stringify({spec: next, note: change ? `Changed: ${change}` : "Fixed the problems Salesforce would reject."});
    }
    const a = answersOf(user);
    if (!Object.keys(a).length) {
      return JSON.stringify({questions: [
        {id: "won", text: "Closed Won only, or all closed?", options: [{value: "won", label: "Closed Won only"}, {value: "all", label: "All closed"}], default: "won"},
        {id: "timeframe", text: "Recently = the last 30 days?", options: [{value: "LAST_N_DAYS:30", label: "Last 30 days"}, {value: "LAST_N_DAYS:90", label: "Last 90 days"}, {value: "THIS_QUARTER", label: "This quarter"}], default: "LAST_N_DAYS:30"},
        {id: "audience", text: "Who should see it?", options: [{value: "role", label: "Role Sales Rep (Sales Reports folder)"}, {value: "me", label: "Just me"}], default: "me"}
      ]});
    }
    const folder = pick(/Folders \(folderId\): (00l\w+) = /, system);
    const won = a.won !== "all";
    const duration = /^(LAST_N_DAYS:\d+|THIS_QUARTER|THIS_YEAR)$/.test(a.timeframe || "") ? a.timeframe : "LAST_N_DAYS:30";
    return JSON.stringify({note: "Each rep sees their own opportunities (scope: user), grouped by stage.", spec: {
      name: won ? "My Recently Won Opportunities" : "My Recently Closed Opportunities",
      description: "Closed opportunities for each sales rep", reportType: "Opportunity", format: "SUMMARY",
      columns: ["OPPORTUNITY_NAME", "ACCOUNT_NAME", "AMOUNT", "CLOSE_DATE"],
      filters: [{column: "CLOSED", operator: "equals", value: "True"}, ...(won ? [{column: "WON", operator: "equals", value: "True"}] : [])],
      scope: "user", dateFilter: {column: "CLOSE_DATE", duration},
      groupings: [{column: "STAGE_NAME", sortOrder: "Asc"}], aggregates: ["RowCount", "s!AMOUNT"],
      chart: {type: "Bar", groupingColumn: "STAGE_NAME", summaryColumn: "s!AMOUNT", title: "Amount by stage"},
      folderId: a.audience === "role" && folder ? folder : ""}});
  }
  if (kind === "dashboard") {
    if (cur) return JSON.stringify({spec: cur, note: "Kept the dashboard as it was."});
    const lines = [...system.matchAll(/^(00O\w+) \| ([^|]+) \| (\w+) \| (.+)$/gm)].map(m => ({id: m[1], name: m[2].trim(), format: m[3], folder: m[4].trim()}));
    const ok = lines.filter(l => l.format !== "TABULAR" && l.folder !== "private");
    const built = pick(/Report "([^"]+)" \(id (00O\w+)\)/, user);
    const named = ok.find(l => user.includes(l.name)) || ok.find(l => l.name === built);
    const r = named || ok[0];
    const folder = pick(/Dashboard folders \(folderId\): (00l\w+) = /, system);
    return JSON.stringify({note: `Built from "${r ? r.name : "?"}".`, spec: {title: "Sales Performance", description: "Closed business at a glance",
      folderId: folder, runningUser: "me", components: r ? [{report: r.id, type: "Bar", title: "Amount by stage"}, {report: r.id, type: "Metric", title: "Total"}] : []}});
  }
  if (kind === "listView") {
    if (cur) return JSON.stringify({spec: cur, note: "No change needed."});
    const a = answersOf(user);
    if (!Object.keys(a).length) {
      return JSON.stringify({questions: [{id: "whose", text: "Whose opportunities?", options: [{value: "Mine", label: "My opportunities"}, {value: "Everything", label: "All opportunities"}], default: "Mine"}]});
    }
    return JSON.stringify({note: "Open opportunities, newest close date first.", spec: {object: "Opportunity", label: "My Open Opportunities", name: "My_Open_Opportunities",
      columns: ["Name", "AccountId", "Amount", "CloseDate", "StageName"], filters: [{field: "IsClosed", operator: "equals", value: "false"}],
      scope: a.whose === "Everything" ? "Everything" : "Mine", sharedTo: {everyone: true}}});
  }
  if (kind === "record") {
    if (cur) return JSON.stringify({spec: cur, note: "No change needed."});
    const req = pick(/^Request: ([\s\S]*?)$/m, user);
    const name = (/(?:name|named|called)\s+["“]?([^"”,.]+)/i.exec(req) || [])[1] || "Saralforce";
    if (/contact/i.test(req)) {
      const [first, ...rest] = name.trim().split(/\s+/);
      return JSON.stringify({note: "A contact with the name you gave.", spec: {object: "Contact", records: [{FirstName: rest.length ? first : "", LastName: rest.length ? rest.join(" ") : first}]}});
    }
    return JSON.stringify({note: "Only the name you gave; nothing else was made up.", spec: {object: "Account", records: [{Name: name.trim()}]}});
  }
  if (kind === "permissionSet") {
    if (cur) return JSON.stringify({spec: cur, note: "No change needed."});
    return JSON.stringify({note: "Read and edit, no delete.", spec: {label: "Support Case Access", name: "Support_Case_Access",
      description: "Read and edit cases", objects: [{object: "Case", read: true, create: true, edit: true}], fields: [], assignTo: ["Priya Nair"]}});
  }
  if (kind === "group") {
    if (cur) return JSON.stringify({spec: cur, note: "No change needed."});
    const req = pick(/^Request: ([\s\S]*?)$/m, user);
    const queue = /queue/i.test(req);
    return JSON.stringify({note: queue ? "A queue for cases." : "A public group.", spec: queue
      ? {type: "Queue", label: "Tier 2 Support", name: "Tier_2_Support", members: ["Priya Nair", "Anita Desai"], objects: ["Case"]}
      : {type: "Regular", label: "Sales Leaders", name: "Sales_Leaders", members: ["Rakesh Sharma", "Vikram Rao"]}});
  }
  if (kind === "reportFolder") {
    return JSON.stringify({spec: cur || {label: "Sales Rep Reports", name: "Sales_Rep_Reports", type: "report",
      shares: [{shareType: "role", target: "Sales Rep", accessType: "view"}]}, note: "Shared read-only with the Sales Rep role."});
  }
  return null;
}
