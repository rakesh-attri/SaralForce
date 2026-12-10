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
import {normalizeRecordSpec, coerceValue, isSfId} from "../../core/ai-builder/kinds/record.js";
import {normalizePermSetSpec} from "../../core/ai-builder/kinds/permission-set.js";
import {normalizeGroupSpec} from "../../core/ai-builder/kinds/group.js";
import {matchUsers} from "../../core/ai-builder/kinds/people.js";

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
export function trimByRelevance(entries, text, label, max) {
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

// ── Shared: objects, users, record writes ─────────────────────────────
const rest = (path, opts = {}) => sfConn.rest(`/services/data/v${apiVersion}${path}`, {useCache: false, ...opts});
const createRow = async (object, body) => {
  const r = await rest(`/sobjects/${encodeURIComponent(object)}`, {method: "POST", body});
  if (!r || !r.id) throw new Error(`Salesforce did not return the new ${object}'s Id.`);
  return r.id;
};
const deleteRow = (object, id) => rest(`/sobjects/${encodeURIComponent(object)}/${encodeURIComponent(id)}`, {method: "DELETE", responseType: "text"});
export const allObjects = () => once("sobjects", async () => {
  const r = await rest("/sobjects/");
  return (r.sobjects || []).filter(o => o.queryable && o.layoutable !== false && o.createable !== false)
    .map(o => ({name: o.name, label: o.label, plural: o.labelPlural || o.label}));
});
export const describeOf = object => once("describe:" + object, () => rest(`/sobjects/${encodeURIComponent(object)}/describe`));
export const rankObjects = (all, text, max = 6) => all.map(o => ({o, s: score(text, `${o.label} ${o.plural} ${o.name}`)}))
  .filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, max).map(x => x.o);
// Active users, kept here: names are matched in the browser, never sent to the AI.
const activeUsers = () => once("users", async () => (await A.soql(
  "SELECT Id, Name, Username, Alias, Email FROM User WHERE IsActive = true AND UserType = 'Standard' ORDER BY Name LIMIT 2000"))
  .map(u => ({id: u.Id, name: u.Name, username: u.Username, alias: u.Alias, email: u.Email})));
const quoteSoql = v => `'${String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

// ── Record ────────────────────────────────────────────────────────────
async function recordContext(key, {goal, request} = {}) {
  const text = `${request || ""} ${goal || ""}`;
  const all = await allObjects();
  const ranked = rankObjects(all, text);
  const object = key || (ranked[0] && ranked[0].name) || "";
  const ctx = {key: object, object, objects: ranked, fields: []};
  if (!object) return ctx;
  const d = await describeOf(object);
  const settable = (d.fields || []).filter(f => f.createable !== false && !f.calculated && !f.autoNumber && f.type !== "id" &&
    !/^(CreatedDate|CreatedById|LastModifiedDate|LastModifiedById|SystemModstamp|IsDeleted)$/.test(f.name));
  const fields = settable.map(f => ({name: f.name, label: f.type === "reference" ? String(f.label).replace(/ ID$/, "") : f.label, type: f.type,
    required: f.nillable === false && !f.defaultedOnCreate && f.type !== "boolean" && f.name !== "OwnerId",
    ...(f.picklistValues && f.picklistValues.length ? {values: f.picklistValues.filter(p => p.active !== false).slice(0, 25).map(p => p.value), restricted: !!f.restrictedPicklist} : {}),
    ...(f.type === "reference" && f.referenceTo && f.referenceTo[0] ? {ref: f.referenceTo[0]} : {}),
    ...(f.length ? {length: f.length} : {})}));
  const required = fields.filter(f => f.required);
  ctx.fields = [...required, ...trimByRelevance(fields.filter(f => !f.required), text, f => `${f.label} ${f.name}`, 70)];
  return ctx;
}

// Lookups named by the user ("Acme") become Ids; numbers and checkboxes get their types.
async function resolvedRecords(spec, ctx) {
  const s = normalizeRecordSpec(spec);
  const fields = (ctx && ctx.fields) || [];
  const found = {};
  const out = [];
  for (const r of s.records) {
    const row = {};
    for (const [k, v] of Object.entries(r)) {
      const f = fields.find(x => x.name === k);
      if (f && f.type === "reference" && !isSfId(v)) {
        const target = f.ref || "Account";
        const cacheKey = `${target}:${v}`;
        if (!found[cacheKey]) {
          const nameField = target === "Case" ? "CaseNumber" : "Name";
          const rows = await A.soql(`SELECT Id FROM ${target} WHERE ${nameField} = ${quoteSoql(v)} LIMIT 2`);
          if (!rows.length) throw new Error(`No ${target} named "${v}" for ${f.label}.`);
          if (rows.length > 1) throw new Error(`More than one ${target} is named "${v}"; give ${f.label} as an Id.`);
          found[cacheKey] = rows[0].Id;
        }
        row[k] = found[cacheKey];
      } else row[k] = coerceValue(f, v);
    }
    out.push(row);
  }
  return {object: s.object, records: out};
}

async function recordPreview(spec, ctx) {
  const {records} = await resolvedRecords(spec, ctx);
  const fields = (ctx && ctx.fields) || [];
  const label = n => (fields.find(f => f.name === n) || {}).label || n;
  const cols = [...new Set(records.flatMap(r => Object.keys(r)))];
  return {title: "Checked: what will be saved", headers: cols.map(label), rows: records.map(r => cols.map(c => String(r[c] ?? ""))), chart: [],
    total: records.length > 1 ? `${records.length} records` : "", foot: "Lookups are found by name in your org; nothing here is sent to the AI."};
}

async function recordApply(spec, ctx) {
  const {object, records} = await resolvedRecords(spec, ctx);
  const ids = [];
  try {
    for (const r of records) ids.push(await createRow(object, r));
  } catch (e) {
    // All or nothing: records already made go again.
    await Promise.all(ids.map(id => deleteRow(object, id).catch(() => {})));
    throw new Error(`${e.message}${ids.length ? ` (the ${ids.length} record(s) already made were removed)` : ""}`);
  }
  const first = normalizeRecordSpec(spec).records[0] || {};
  const name = first.Name || [first.FirstName, first.LastName].filter(Boolean).join(" ") || first.Subject || first.Title || "";
  return {kind: "record", id: ids[0], ids, object, name,
    label: ids.length > 1 ? `${ids.length} ${object} records` : name || `${object} ${ids[0]}`,
    url: ids.length > 1 ? orgUrl(`/lightning/o/${encodeURIComponent(object)}/list`) : orgUrl(`/lightning/r/${encodeURIComponent(object)}/${ids[0]}/view`)};
}

async function recordUndo(result) {
  for (const id of result.ids || [result.id]) await deleteRow(result.object, id);
}

// ── Permission set ────────────────────────────────────────────────────
async function permSetContext(key, {goal, request} = {}) {
  const text = `${request || ""} ${goal || ""}`;
  const [all, users, existing] = await Promise.all([allObjects(), activeUsers().catch(() => []),
    once("permsets", () => A.soql("SELECT Name FROM PermissionSet WHERE IsOwnedByProfile = false LIMIT 2000").then(r => r.map(x => x.Name))).catch(() => [])]);
  const named = String(key || "").replace(/^perm:/, "").split(",").filter(Boolean);
  const objects = [...all.filter(o => named.includes(o.name)), ...rankObjects(all, text, 12).filter(o => !named.includes(o.name))].slice(0, 14);
  const fieldsByObject = {};
  for (const o of named.slice(0, 6)) {
    try {
      const d = await describeOf(o);
      fieldsByObject[o] = (d.fields || []).filter(f => (f.permissionable !== undefined ? f.permissionable : (f.nillable && f.type !== "id")))
        .slice(0, 80).map(f => ({name: f.name, readOnly: !!f.calculated || f.updateable === false}));
    } catch (e) { /* unknown object: validate says so */ }
  }
  return {key: key || "perm:", objects, allObjects: all, fieldsByObject, users, existing};
}

async function permSetApply(rawSpec, ctx) {
  const spec = normalizePermSetSpec(rawSpec);
  const assignees = matchUsers((ctx && ctx.users) || [], spec.assignTo);
  if (assignees.errors.length) throw new Error(assignees.errors.join(" "));
  const psId = await createRow("PermissionSet", {Name: spec.name, Label: spec.label, Description: spec.description || null});
  const assignmentIds = [];
  try {
    for (const o of spec.objects) {
      await createRow("ObjectPermissions", {ParentId: psId, SobjectType: o.object, PermissionsRead: o.read, PermissionsCreate: o.create,
        PermissionsEdit: o.edit, PermissionsDelete: o.delete, PermissionsViewAllRecords: o.viewAll, PermissionsModifyAllRecords: o.modifyAll});
    }
    for (const f of spec.fields) {
      await createRow("FieldPermissions", {ParentId: psId, SobjectType: f.field.split(".")[0], Field: f.field, PermissionsRead: f.read, PermissionsEdit: f.edit});
    }
    for (const u of assignees.found) assignmentIds.push(await createRow("PermissionSetAssignment", {AssigneeId: u.id, PermissionSetId: psId}));
  } catch (e) {
    for (const id of assignmentIds) await deleteRow("PermissionSetAssignment", id).catch(() => {});
    await deleteRow("PermissionSet", psId).catch(() => {});
    throw new Error(`${e.message} (the permission set was not kept)`);
  }
  cache.delete("permsets");
  return {kind: "permissionSet", id: psId, name: spec.name, label: spec.label, assignmentIds,
    url: orgUrl(`/lightning/setup/PermSets/page?address=${encodeURIComponent("/" + psId)}`)};
}

async function permSetUndo(result) {
  for (const id of result.assignmentIds || []) await deleteRow("PermissionSetAssignment", id);
  await deleteRow("PermissionSet", result.id);
  cache.delete("permsets");
}

// ── Public group or queue ─────────────────────────────────────────────
async function groupContext() {
  const [users, groups, existing, queueObjects] = await Promise.all([
    activeUsers().catch(() => []), once("groups", A.listPublicGroups).catch(() => []),
    once("groupNames", () => A.soql("SELECT DeveloperName FROM Group WHERE Type IN ('Regular', 'Queue') LIMIT 5000").then(r => r.map(x => x.DeveloperName))).catch(() => []),
    once("queueObjects", async () => {
      const d = await describeOf("QueueSobject");
      const f = (d.fields || []).find(x => x.name === "SobjectType");
      const vals = ((f && f.picklistValues) || []).filter(p => p.active !== false).map(p => p.value);
      return vals.length ? vals : ["Case", "Lead"];
    }).catch(() => ["Case", "Lead"])]);
  return {key: "groups", users, groups, existing, queueObjects};
}

async function groupApply(rawSpec, ctx) {
  const spec = normalizeGroupSpec(rawSpec);
  const members = matchUsers((ctx && ctx.users) || [], spec.members);
  if (members.errors.length) throw new Error(members.errors.join(" "));
  const nested = spec.groups.map(g => ((ctx && ctx.groups) || []).find(x => x.devName === g)).filter(Boolean);
  const id = await createRow("Group", {Name: spec.label, DeveloperName: spec.name, Type: spec.type,
    ...(spec.type === "Queue" ? {Email: spec.email || null, DoesSendEmailToMembers: false} : {})});
  try {
    for (const o of spec.objects) await createRow("QueueSobject", {QueueId: id, SobjectType: o});
    for (const m of [...members.found, ...nested]) await createRow("GroupMember", {GroupId: id, UserOrGroupId: m.id});
  } catch (e) {
    await deleteRow("Group", id).catch(() => {});
    throw new Error(`${e.message} (the ${spec.type === "Queue" ? "queue" : "group"} was not kept)`);
  }
  cache.delete("groupNames");
  cache.delete("groups");
  return {kind: "group", id, name: spec.name, label: spec.label, groupType: spec.type,
    url: orgUrl(spec.type === "Queue" ? "/lightning/setup/Queues/home" : "/lightning/setup/PublicGroups/home")};
}

async function groupUndo(result) {
  await deleteRow("Group", result.id);
  cache.delete("groupNames");
  cache.delete("groups");
}

// ── Registry ──────────────────────────────────────────────────────────
export const AI_BUILDER_API = {
  report: {context: reportContext, preview: reportPreview, apply: reportApply, undo: r => A.deleteReport(r.id)},
  reportFolder: {context: folderContext, preview: null, apply: folderApply, undo: r => A.deleteFolder(r.id)},
  dashboard: {context: dashboardContext, preview: null, apply: dashboardApply,
    undo: async r => { await A.deleteDashboard(r.id || await A.dashboardIdByName(r.name)); cache.delete("reports"); }},
  listView: {context: listViewContext, preview: listViewPreview, apply: listViewApply, undo: listViewUndo},
  record: {context: recordContext, preview: recordPreview, apply: recordApply, undo: recordUndo},
  permissionSet: {context: permSetContext, preview: null, apply: permSetApply, undo: permSetUndo},
  group: {context: groupContext, preview: null, apply: groupApply, undo: groupUndo}
};

// Forget cached lists a new item changes (after create / undo).
export function forgetAfterChange(kind) {
  if (kind === "report") cache.delete("reports");
  if (kind === "reportFolder") { cache.delete("folders:report"); cache.delete("folders:dashboard"); }
}
