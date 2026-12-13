// AI Flows ⇄ the org, with the user's own Salesforce session:
//   flowContext(text, objects)   fields of the objects a request is about (names,
//                                labels, types, allowed values; never record data)
//   validateInSalesforce(meta)   a validate-only Metadata API deploy (nothing saved)
//   saveFlow(meta)               Tooling API Flow create → a Draft version (301 id)
//   activateFlow / undoFlow      FlowDefinition activeVersionNumber, delete the version
import {sfConn, apiVersion} from "../../inspector.js";
import * as A from "./analytics-api.js";
import {currentOrgConn, startDeploy, waitForDeploy} from "./deploy-api.js";
import {allObjects, describeOf, rankObjects, trimByRelevance, orgUrl} from "./ai-builder-api.js";
import {flowToXml, flowPackageXml} from "../../core/ai-flows/flow-xml.js";
import {flowBuilderPath} from "../../core/ai-flows/compile.js";

const tooling = (path, opts = {}) => sfConn.rest(`/services/data/v${apiVersion}/tooling${path}`, {useCache: false, ...opts});
const toolingQuery = async q => (await tooling(`/query/?q=${encodeURIComponent(q)}`)).records || [];
const quote = v => `'${String(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

// One object's fields as the AI and the validator see them.
async function objectFields(name, text) {
  const d = await describeOf(name);
  const fields = (d.fields || []).filter(f => f.type !== "id" && f.type !== "base64" && f.type !== "address" && f.type !== "location")
    .map(f => ({name: f.name, label: f.type === "reference" ? String(f.label).replace(/ ID$/, "") : f.label, type: f.type,
      createable: f.createable !== false, updateable: f.updateable !== false,
      required: f.createable !== false && f.nillable === false && !f.defaultedOnCreate && f.type !== "boolean" && f.name !== "OwnerId",
      ...(f.picklistValues && f.picklistValues.length ? {values: f.picklistValues.filter(p => p.active !== false).slice(0, 25).map(p => p.value)} : {}),
      ...(f.type === "reference" && f.referenceTo && f.referenceTo[0] ? {ref: f.referenceTo[0]} : {})}));
  const required = fields.filter(f => f.required);
  return {label: d.label || name, fields: [...required, ...trimByRelevance(fields.filter(f => !f.required), text, f => `${f.label} ${f.name}`, 70)]};
}

// The org context for a request: the objects it names (and any given), their
// fields, custom notification types when it mentions notifications.
export async function flowContext(text, objects = []) {
  const all = await allObjects();
  const ranked = rankObjects(all, text, 6);
  const names = [...new Set([...objects.filter(Boolean), ...ranked.slice(0, 3).map(o => o.name)])].filter(n => all.some(o => o.name === n)).slice(0, 4);
  const ctx = {objects: {}, otherObjects: ranked.filter(o => !names.includes(o.name)).map(o => ({name: o.name, label: o.label})), notificationTypes: null};
  for (const n of names) {
    try { ctx.objects[n] = await objectFields(n, text); } catch (e) { /* skipped: the validator says so */ }
  }
  if (/notif/i.test(text)) {
    ctx.notificationTypes = (await A.soql("SELECT Id, DeveloperName, CustomNotifTypeName FROM CustomNotificationType ORDER BY DeveloperName LIMIT 200").catch(() => []))
      .map(r => ({id: r.Id, devName: r.DeveloperName, label: r.CustomNotifTypeName}));
  }
  return ctx;
}

// Every object a spec uses, so its fields are in the context.
export function objectsOfSpec(spec) {
  const s = spec || {};
  return [...new Set([s.start && s.start.object, ...(s.elements || []).map(e => e && e.object)].filter(Boolean))];
}

export async function flowExists(name) {
  const rows = await toolingQuery(`SELECT Id, ActiveVersionId, LatestVersionId FROM FlowDefinition WHERE DeveloperName = ${quote(name)} LIMIT 1`).catch(() => []);
  return rows[0] || null;
}

let sandboxFlag = null;
async function isSandbox() {
  if (sandboxFlag == null) sandboxFlag = A.soql("SELECT IsSandbox FROM Organization LIMIT 1").then(r => !!(r[0] && r[0].IsSandbox)).catch(() => false);
  return sandboxFlag;
}

// Validate-only deploy: {ok, problems: [text], status}. Nothing is saved.
export async function validateInSalesforce(meta, name, {onUpdate} = {}) {
  const conn = currentOrgConn();
  const entries = [["package.xml", flowPackageXml(name, apiVersion)], [`flows/${name}.flow`, flowToXml(meta)]];
  // Sandboxes skip Apex tests; production decides for itself.
  const id = await startDeploy(conn, entries, {checkOnly: true, testLevel: (await isSandbox()) ? "NoTestRun" : "Default"});
  const s = await waitForDeploy(conn, id, {onUpdate});
  const problems = [...(s.componentFailures || []).map(f => [f.problem, f.line ? `(line ${f.line})` : ""].filter(Boolean).join(" ")),
    ...(s.testFailures || []).map(t => `Test ${t.name || ""}.${t.methodName || ""}: ${t.message || ""}`)];
  if (!s.success && !problems.length) problems.push(s.errorMessage || `Salesforce answered ${s.status}.`);
  return {ok: !!s.success, problems, status: s.status, id};
}

// Save as a Draft version: {id (301), version, definitionId, url}.
// previousActive: the version that was active before this save, so Undo can put it back.
export async function saveFlow(meta, name) {
  const before = await flowExists(name);
  let previousActive = 0;
  if (before && before.ActiveVersionId) {
    const act = await toolingQuery(`SELECT VersionNumber FROM Flow WHERE Id = ${quote(before.ActiveVersionId)}`).catch(() => []);
    previousActive = (act[0] && act[0].VersionNumber) || 0;
  }
  const r = await tooling("/sobjects/Flow", {method: "POST", body: {FullName: name, Metadata: meta}});
  if (!r || !r.id) throw new Error("Salesforce did not return the new flow's Id.");
  const rows = await toolingQuery(`SELECT Id, VersionNumber, DefinitionId FROM Flow WHERE Id = ${quote(r.id)}`).catch(() => []);
  const row = rows[0] || {};
  return {id: r.id, version: row.VersionNumber || null, definitionId: row.DefinitionId || "", name, url: orgUrl(flowBuilderPath(r.id)), active: false, previousActive};
}

export async function activateFlow(saved) {
  if (!saved.definitionId || !saved.version) throw new Error("Couldn't read the flow's version, so it can't be activated here; activate it in Flow Builder.");
  try {
    await tooling(`/sobjects/FlowDefinition/${encodeURIComponent(saved.definitionId)}`, {method: "PATCH", body: {Metadata: {activeVersionNumber: saved.version}}});
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (/coverage|FlowTest|test/i.test(msg)) throw new Error(`Salesforce needs flow test coverage to activate this here (production). Activate it in Flow Builder, or add a flow test first. (${msg})`);
    throw e;
  }
  return {...saved, active: true};
}

// Undo: put back the version that was active before (or deactivate), then
// delete the version that was saved.
export async function undoFlow(saved) {
  if (saved.active && saved.definitionId) {
    await tooling(`/sobjects/FlowDefinition/${encodeURIComponent(saved.definitionId)}`, {method: "PATCH", body: {Metadata: {activeVersionNumber: saved.previousActive || 0}}});
  }
  await tooling(`/sobjects/Flow/${encodeURIComponent(saved.id)}`, {method: "DELETE", responseType: "text"});
}

// Flows that AI Flows can open: autolaunched (record-triggered, scheduled, plain).
export async function listFlows() {
  const rows = await A.soql("SELECT ApiName, Label, ProcessType, TriggerType, TriggerObjectOrEventLabel, IsActive, ActiveVersionId, LatestVersionId, LastModifiedDate "
    + "FROM FlowDefinitionView WHERE ProcessType = 'AutoLaunchedFlow' ORDER BY Label LIMIT 1000");
  return rows.map(r => ({apiName: r.ApiName, label: r.Label, trigger: r.TriggerType || "", object: r.TriggerObjectOrEventLabel || "", active: !!r.IsActive,
    versionId: r.ActiveVersionId || r.LatestVersionId, modified: r.LastModifiedDate}));
}

// One flow version's metadata: {meta, version, versionId}.
export async function loadFlowVersion(versionId) {
  const rows = await toolingQuery(`SELECT Id, VersionNumber, Status, Metadata FROM Flow WHERE Id = ${quote(versionId)}`);
  if (!rows[0] || !rows[0].Metadata) throw new Error("Salesforce didn't return that flow's metadata.");
  return {meta: rows[0].Metadata, version: rows[0].VersionNumber, versionId, status: rows[0].Status};
}
