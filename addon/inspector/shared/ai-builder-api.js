// AI Builder ⇄ the org, per kind:
//   context(key, {goal, request}) → trimmed context for the AI (names,
//     labels, types and allowed values only; never record data)
//   preview(spec, ctx) → a live preview where it is safe (rows stay here)
//   apply(spec, ctx) → creates it: {kind, id, name, label, url, …}
//   undo(result) → deletes what apply created (this session)
import {sfConn, apiVersion} from "../../inspector.js";
import * as A from "./analytics-api.js";
import {currentOrgConn, startDeploy, waitForDeploy} from "./deploy-api.js";
import {metadataCreate, metaSoapRequest} from "../../builder/metadata-soap.js";
import {
  toReportMetadata, columnsFromDescribe, durationsFromDescribe, scopesFromDescribe, dateColumnsFromDescribe,
  chartRowsFromRun, detailRowsFromRun, normalizeReportSpec
} from "../../core/ai-builder/report-spec.js";
import {normalizeFolderSpec, findShareTarget} from "../../core/ai-builder/kinds/report-folder.js";
import {normalizeDashboardSpec, findReport, dashboardXml, dashboardPackageXml} from "../../core/ai-builder/kinds/dashboard.js";
import {normalizeListViewSpec, listViewXml, listViewSoql} from "../../core/ai-builder/kinds/list-view.js";

const cache = new Map();
const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn().catch(e => { cache.delete(key); throw e; }));
  return cache.get(key);
};
export function clearAiBuilderCache() { cache.clear(); }

const words = t => String(t || "").toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2)
  .map(w => w.replace(/(ies)$/, "y").replace(/s$/, ""));
const score = (text, label) => {
  const want = new Set(words(text));
  return words(label).reduce((n, w) => n + (want.has(w) ? 1 : 0), 0);
};
const host = () => String(sfConn.instanceHostname || "").replace(/\.my\.salesforce\.com$/, ".lightning.force.com");
export const orgUrl = path => `https://${host()}${path}`;
const soapCtx = () => ({conn: {instanceHostname: sfConn.instanceHostname, sessionId: sfConn.sessionId}, apiVersion,
  delay: ms => new Promise(r => setTimeout(r, ms))});

// Keep the most relevant entries (words of the request first), capped.
function trimByRelevance(entries, text, label, max) {
  if (entries.length <= max) return entries;
  return entries.map((e, i) => ({e, i, s: score(text, label(e))}))
    .sort((a, b) => b.s - a.s || a.i - b.i).slice(0, max).sort((a, b) => a.i - b.i).map(x => x.e);
}

// ── Report ────────────────────────────────────────────────────────────
async function reportContext(key, {goal, request} = {}) {
  const text = `${request || ""} ${goal || ""}`;
  const types = await once("reportTypes", A.listReportTypes);
  const ranked = types.map(t => ({t, s: score(text, `${t.label} ${t.type}`)})).sort((a, b) => b.s - a.s);
  const candidates = ranked.filter(x => x.s > 0).slice(0, 8).map(x => x.t);
  const type = key || (candidates[0] && candidates[0].type) || (types.find(t => t.type === "Opportunity") || types[0] || {}).type || "";
  const describe = type ? await once("rt:" + type, () => A.describeReportType(type)) : null;
  const allCols = columnsFromDescribe(describe);
  const kept = trimByRelevance(Object.entries(allCols), text, ([k, v]) => `${v.label} ${k}`, 90);
  const folders = await once("folders:report", () => A.listFolders("report")).catch(() => []);
  const list = candidates.some(t => t.type === type) ? candidates : [...types.filter(t => t.type === type), ...candidates].slice(0, 8);
  return {key: type, reportType: type, reportTypes: list, allReportTypes: types, columns: Object.fromEntries(kept),
    durations: durationsFromDescribe(describe), scopes: scopesFromDescribe(describe), dateColumns: dateColumnsFromDescribe(describe), folders};
}

// "Sum of Amount" / "Record count" for the preview chart caption.
function chartLabelFor(chart, ctx) {
  if (!chart) return "";
  const m = /^([samx])!(.+)$/.exec(chart.summaryColumn || "");
  if (!m) return "Record count";
  const col = ctx && ctx.columns && ctx.columns[m[2]];
  return `${{s: "Sum", a: "Average", m: "Smallest", x: "Largest"}[m[1]]} of ${(col && col.label) || m[2]}`;
}

async function reportPreview(spec, ctx) {
  const md = toReportMetadata(spec);
  const run = await A.runUnsavedReport(md);
  const s = normalizeReportSpec(spec);
  // The chart shows the aggregate the spec's chart sums (else the first).
  const aggIndex = Math.max(0, md.aggregates.indexOf((s.chart && s.chart.summaryColumn) || "RowCount"));
  const info = (run && run.reportExtendedMetadata && run.reportExtendedMetadata.detailColumnInfo) || {};
  const total = run && run.factMap && run.factMap["T!T"] && run.factMap["T!T"].aggregates && run.factMap["T!T"].aggregates[0];
  return {
    headers: s.columns.map(c => (info[c] && info[c].label) || c),
    rows: detailRowsFromRun(run, 10),
    chart: s.format === "TABULAR" ? [] : chartRowsFromRun(run, aggIndex),
    chartLabel: chartLabelFor(s.chart, ctx),
    total: total ? `${total.label} records in all` : "",
    allData: run ? run.allData !== false : true
  };
}

async function reportApply(spec) {
  const r = await A.createReport(toReportMetadata(spec));
  cache.delete("reports");
  return {kind: "report", id: r.id, name: r.name, label: r.name, url: orgUrl(`/lightning/r/Report/${r.id}/view`)};
}

// ── Report folder & sharing ───────────────────────────────────────────
async function folderContext() {
  const [roles, groups, reportFolders, dashFolders] = await Promise.all([
    once("roles", A.listRoles).catch(() => []), once("groups", A.listPublicGroups).catch(() => []),
    once("folders:report", () => A.listFolders("report")).catch(() => []),
    once("folders:dashboard", () => A.listFolders("dashboard")).catch(() => [])]);
  return {key: "folders", roles, groups, folders: [...reportFolders, ...dashFolders]};
}

async function folderApply(rawSpec, ctx) {
  const spec = normalizeFolderSpec(rawSpec);
  const folder = await A.createFolder({label: spec.label, name: spec.name, type: spec.type});
  cache.delete("folders:" + spec.type);
  const shares = spec.shares.map(s => {
    const target = findShareTarget(s, ctx);
    if (!target) throw new Error(`No ${s.shareType} called "${s.target}".`);
    return {accessType: s.accessType, shareType: s.shareType, shareWithId: target.id};
  });
  if (shares.length) {
    try { await A.addFolderShares(folder.id, shares); }
    catch (e) {
      // Nothing half-done: the folder goes again when sharing fails.
      await A.deleteFolder(folder.id).catch(() => {});
      throw new Error(`The folder could not be shared (${e.message}), so it was not kept.`);
    }
  }
  return {kind: "reportFolder", id: folder.id, name: folder.name, label: folder.label, folderType: spec.type,
    url: orgUrl(`/lightning/o/${spec.type === "dashboard" ? "Dashboard" : "Report"}/home`)};
}

// ── Dashboard ─────────────────────────────────────────────────────────
async function dashboardContext() {
  const [reports, folders] = await Promise.all([
    once("reports", () => A.listReports()), once("folders:dashboard", () => A.listFolders("dashboard")).catch(() => [])]);
  return {key: "dashboards", reports, folders};
}

async function uniqueDashboardName(name) {
  // Deploying the name of a deleted dashboard restores the old one, so a
  // taken name gets a number.
  for (let i = 1; i < 20; i++) {
    const n = i === 1 ? name : `${name}_${i}`;
    if (!(await A.dashboardIdByName(n))) return n;
  }
  return `${name}_${Date.now().toString(36)}`;
}

async function dashboardApply(rawSpec, ctx) {
  const spec = normalizeDashboardSpec(rawSpec);
  const reports = spec.components.map(c => findReport(c.report, ctx));
  if (reports.some(r => !r)) throw new Error("A report on the dashboard is no longer in the list. Refresh and try again.");
  const devNames = await A.folderDevNames([spec.folderId, ...reports.map(r => r.folderId)]);
  const folderDev = devNames[spec.folderId];
  if (!folderDev) throw new Error("Could not read the dashboard folder's API name.");
  const refs = {};
  spec.components.forEach((c, i) => { refs[c.report] = `${devNames[reports[i].folderId]}/${reports[i].devName}`; });
  const name = await uniqueDashboardName(spec.name);
  const fullName = `${folderDev}/${name}`;
  const conn = currentOrgConn();
  const id = await startDeploy(conn, [["package.xml", dashboardPackageXml(fullName, apiVersion)],
    [`dashboards/${fullName}.dashboard`, dashboardXml(spec, refs)]], {checkOnly: false});
  const summary = await waitForDeploy(conn, id);
  if (!summary.success) {
    const why = (summary.componentFailures || []).map(f => f.problem).filter(Boolean).join(" ") || summary.errorMessage || summary.status;
    throw new Error(`Salesforce did not save the dashboard: ${why}`);
  }
  const dashId = await A.dashboardIdByName(name);
  return {kind: "dashboard", id: dashId, name, label: spec.title,
    url: dashId ? orgUrl(`/lightning/r/Dashboard/${dashId}/view`) : orgUrl("/lightning/o/Dashboard/home")};
}

// ── List view ─────────────────────────────────────────────────────────
async function listViewContext(key, {goal, request} = {}) {
  const text = `${request || ""} ${goal || ""}`;
  const all = await once("sobjects", async () => {
    const r = await sfConn.rest(`/services/data/v${apiVersion}/sobjects/`, {useCache: false});
    return (r.sobjects || []).filter(o => o.queryable && o.layoutable !== false && o.createable !== false)
      .map(o => ({name: o.name, label: o.label, plural: o.labelPlural || o.label}));
  });
  const ranked = all.map(o => ({o, s: score(text, `${o.label} ${o.plural} ${o.name}`)})).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  const object = key || (ranked[0] && ranked[0].o.name) || "";
  const ctx = {key: object, object, objects: ranked.slice(0, 6).map(x => x.o), fields: [], existing: []};
  if (!object) return ctx;
  const d = await once("describe:" + object, () => sfConn.rest(`/services/data/v${apiVersion}/sobjects/${encodeURIComponent(object)}/describe`, {useCache: false}));
  const fields = (d.fields || []).map(f => ({name: f.name, label: f.type === "reference" ? String(f.label).replace(/ ID$/, "") : f.label,
    type: f.type, filterable: f.filterable !== false, ...(f.type === "reference" && f.relationshipName ? {rel: f.relationshipName} : {}),
    values: (f.picklistValues || []).filter(p => p.active !== false).slice(0, 15).map(p => p.value)}));
  ctx.fields = trimByRelevance(fields, text, f => `${f.label} ${f.name}`, 80);
  const [existing, roles, groups, me] = await Promise.all([
    A.soql(`SELECT DeveloperName FROM ListView WHERE SobjectType = '${object.replace(/'/g, "")}' LIMIT 500`).then(r => r.map(x => x.DeveloperName)).catch(() => []),
    once("roles", A.listRoles).catch(() => []), once("groups", A.listPublicGroups).catch(() => []),
    once("me", () => sfConn.rest("/services/oauth2/userinfo", {useCache: false})).catch(() => null)]);
  return {...ctx, existing, roles, groups, userId: (me && me.user_id) || ""};
}

async function listViewPreview(spec, ctx) {
  const s = normalizeListViewSpec(spec);
  const rows = await A.soql(listViewSoql(s, ctx, {userId: ctx && ctx.userId}));
  const label = n => ((ctx && ctx.fields) || []).find(f => f.name === n)?.label || n;
  const rel = n => (((ctx && ctx.fields) || []).find(f => f.name === n) || {}).rel;
  const cell = v => (v == null ? "" : typeof v === "object" ? (v.Name || "") : String(v));
  return {headers: s.columns.map(label), rows: rows.map(r => s.columns.map(c => cell(rel(c) ? r[rel(c)] : r[c]))), chart: [], total: rows.length >= 10 ? "first 10 rows" : `${rows.length} rows`};
}

async function listViewApply(rawSpec) {
  const spec = normalizeListViewSpec(rawSpec);
  await metadataCreate(soapCtx(), listViewXml(spec));
  cache.delete("lv:" + spec.object);
  const rows = await A.soql(`SELECT Id FROM ListView WHERE SobjectType = '${spec.object}' AND DeveloperName = '${spec.name}' LIMIT 1`).catch(() => []);
  const id = rows[0] ? rows[0].Id : "";
  return {kind: "listView", id, name: spec.name, label: spec.label, object: spec.object,
    url: orgUrl(`/lightning/o/${encodeURIComponent(spec.object)}/list?filterName=${encodeURIComponent(id || spec.name)}`)};
}

async function listViewUndo(result) {
  await metaSoapRequest(soapCtx(), "deleteMetadata",
    `<met:type>ListView</met:type><met:fullNames>${result.object}.${result.name}</met:fullNames>`);
}

// ── Registry ──────────────────────────────────────────────────────────
export const AI_BUILDER_API = {
  report: {context: reportContext, preview: reportPreview, apply: reportApply, undo: r => A.deleteReport(r.id)},
  reportFolder: {context: folderContext, preview: null, apply: folderApply, undo: r => A.deleteFolder(r.id)},
  dashboard: {context: dashboardContext, preview: null, apply: dashboardApply,
    undo: async r => { await A.deleteDashboard(r.id || await A.dashboardIdByName(r.name)); cache.delete("reports"); }},
  listView: {context: listViewContext, preview: listViewPreview, apply: listViewApply, undo: listViewUndo}
};

// Forget cached lists a new item changes (after create / undo).
export function forgetAfterChange(kind) {
  if (kind === "report") cache.delete("reports");
  if (kind === "reportFolder") { cache.delete("folders:report"); cache.delete("folders:dashboard"); }
}
