// Reports and Dashboards REST API and Folders REST API on the current org.
// Calls and shapes checked against the Analytics REST guide and REST API
// guide for API 68.0 (AI Builder Phase 0):
//   GET    /analytics/reportTypes                 report types by category
//   GET    /analytics/reportTypes/{type}          describe: columns, date ranges, scopes
//   POST   /analytics/reports                     create {reportMetadata}
//   DELETE /analytics/reports/{id}                204, to the Recycle Bin
//   POST   /analytics/reports/query               run unsaved {reportMetadata}
//   DELETE /analytics/dashboards/{id}             204 (no REST create: dashboards
//                                                  are deployed as metadata)
//   GET/POST/DELETE /folders, /folders/{id}/shares, /folders/{id}/share-recipients
import {sfConn, apiVersion} from "../../inspector.js";

const base = () => `/services/data/v${apiVersion}`;
const enc = encodeURIComponent;

export async function soql(q) {
  const r = await sfConn.rest(`${base()}/query/?q=${enc(q)}`, {useCache: false});
  return r.records || [];
}

// ── Report types ──────────────────────────────────────────────────────
// Flat list [{type, label, category, description}], hidden ones left out.
// The guide's table calls the inner list "report-types" while its example
// says "reportTypes": read both.
export async function listReportTypes() {
  const cats = await sfConn.rest(`${base()}/analytics/reportTypes`);
  const out = [];
  for (const c of Array.isArray(cats) ? cats : []) {
    for (const t of c.reportTypes || c["report-types"] || []) {
      if (t && t.type && !t.isHidden) out.push({type: t.type, label: t.label || t.type, category: c.label || "", description: t.description || ""});
    }
  }
  return out;
}

export function describeReportType(type) {
  return sfConn.rest(`${base()}/analytics/reportTypes/${enc(type)}`);
}

// ── Reports ───────────────────────────────────────────────────────────
// Runs the metadata once without saving it (live preview). The rows stay
// in the panel and never go to the AI.
export function runUnsavedReport(reportMetadata, {signal} = {}) {
  return sfConn.rest(`${base()}/analytics/reports/query`, {method: "POST", body: {reportMetadata}, useCache: false, signal});
}

// → {id, name, folderId, reportMetadata}
export async function createReport(reportMetadata) {
  const r = await sfConn.rest(`${base()}/analytics/reports`, {method: "POST", body: {reportMetadata}, useCache: false});
  const md = (r && r.reportMetadata) || {};
  if (!md.id) throw new Error("Salesforce did not return the new report's Id.");
  return {id: md.id, name: md.name || reportMetadata.name, developerName: md.developerName || "", folderId: md.folderId || "", reportMetadata: md};
}

export async function deleteReport(id) {
  await sfConn.rest(`${base()}/analytics/reports/${enc(id)}`, {method: "DELETE", responseType: "text", useCache: false});
}

// Reports you can build a dashboard from: name, format and folder.
export async function listReports({limit = 200} = {}) {
  const rows = await soql(`SELECT Id, Name, DeveloperName, Format, OwnerId, FolderName FROM Report ORDER BY LastModifiedDate DESC LIMIT ${limit}`);
  return rows.map(r => ({id: r.Id, name: r.Name, devName: r.DeveloperName, format: r.Format || "",
    folderId: r.OwnerId && !/^005/.test(r.OwnerId) ? r.OwnerId : "", folderName: r.FolderName || "",
    private: !r.OwnerId || /^005/.test(r.OwnerId)}));
}

// ── Dashboards ────────────────────────────────────────────────────────
export async function deleteDashboard(id) {
  await sfConn.rest(`${base()}/analytics/dashboards/${enc(id)}`, {method: "DELETE", responseType: "text", useCache: false});
}

export async function dashboardIdByName(devName) {
  const rows = await soql(`SELECT Id FROM Dashboard WHERE DeveloperName = '${String(devName).replace(/'/g, "\\'")}' ORDER BY CreatedDate DESC LIMIT 1`);
  return rows[0] ? rows[0].Id : "";
}

// ── Folders ───────────────────────────────────────────────────────────
// type: "report" | "dashboard". The REST list pages 10 at a time by
// default; follow nextPageUrl for up to 5 pages of 100.
export async function listFolders(type = "report") {
  const out = [];
  let url = `${base()}/folders?type=${enc(type)}&pageSize=100`;
  for (let i = 0; url && i < 5; i++) {
    const r = await sfConn.rest(url, {useCache: false});
    for (const f of (r && r.folders) || []) {
      out.push({id: f.id, label: f.label || f.name, name: f.name, type});
    }
    url = r && r.nextPageUrl ? r.nextPageUrl : "";
  }
  return out;
}

// Developer names of folders by Id (dashboard metadata names reports as
// "FolderDevName/ReportDevName").
export async function folderDevNames(ids) {
  const list = [...new Set((ids || []).filter(Boolean))];
  if (!list.length) return {};
  const rows = await soql(`SELECT Id, DeveloperName FROM Folder WHERE Id IN (${list.map(i => `'${i}'`).join(", ")})`);
  return Object.fromEntries(rows.map(r => [r.Id, r.DeveloperName]));
}

// → {id, label, name, type}
export async function createFolder({label, name, type = "report"}) {
  const r = await sfConn.rest(`${base()}/folders`, {method: "POST", body: {label, name, type}, useCache: false});
  if (!r || !r.id) throw new Error("Salesforce did not return the new folder's Id.");
  return {id: r.id, label: r.label || label, name: r.name || name, type};
}

export async function deleteFolder(id) {
  await sfConn.rest(`${base()}/folders/${enc(id)}`, {method: "DELETE", responseType: "text", useCache: false});
}

// shares: [{accessType: "view"|"edit"|"manage", shareType: "role"|"group"|…, shareWithId}]
// POST adds to the existing shares (PUT would replace them).
export function addFolderShares(id, shares) {
  return sfConn.rest(`${base()}/folders/${enc(id)}/shares`, {method: "POST", body: {shares}, useCache: false});
}

export function folderShareRecipients(id, shareType, searchTerm = "") {
  return sfConn.rest(`${base()}/folders/${enc(id)}/share-recipients?shareType=${enc(shareType)}&searchTerm=${enc(searchTerm)}&limit=50`, {useCache: false});
}

// ── Who to share with (names only) ────────────────────────────────────
export async function listRoles() {
  const rows = await soql("SELECT Id, Name, DeveloperName FROM UserRole ORDER BY Name LIMIT 500");
  return rows.map(r => ({id: r.Id, name: r.Name, devName: r.DeveloperName}));
}

export async function listPublicGroups() {
  const rows = await soql("SELECT Id, Name, DeveloperName FROM Group WHERE Type = 'Regular' ORDER BY Name LIMIT 500");
  return rows.map(r => ({id: r.Id, name: r.Name, devName: r.DeveloperName}));
}
