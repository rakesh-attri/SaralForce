// OmniStudio (standard runtime): which component types an org has, its Data
// Mappers (packaged ones included) and one or all of them read and parsed,
// and which Integration Procedures / OmniScripts call a mapper.
// Read-only: nothing here writes to an org or runs a component.
//
// Two ways in, best first:
//   1. Query OmniDataTransform / OmniDataTransformItem: every mapper, packaged
//      or built in the org, with its type, in two calls. Salesforce marks these
//      objects internal-use, so it is used only when the org allows the query,
//      and labelled "read from records".
//   2. The Metadata API (listMetadata / retrieve): the org's own mappers.
import {apiVersion} from "../../inspector.js";
import {describeMetadata, loadCatalog, listComponents, retrieve, queryAll} from "./deploy-api.js";
import {parseDataMapper, fromRecords, mapperType, referencesTo} from "../../core/omni-datamapper.js";
import {bytesToText} from "../../core/zip.js";

export const OMNI_TYPES = [
  {id: "datamappers", type: "OmniDataTransform", label: "Data Mappers"},
  {id: "procedures", type: "OmniIntegrationProcedure", label: "Integration Procedures"},
  {id: "omniscripts", type: "OmniScript", label: "OmniScripts"},
  {id: "flexcards", type: "OmniUiCard", label: "FlexCards"}
];

// Per org: {types: {OmniDataTransform: "supported" | "unavailable"}, error}.
const capCache = new Map();
export function omniCapability(org) {
  if (!org || !org.conn) return Promise.resolve({types: {}, error: "Not logged in to this org here."});
  if (!capCache.has(org.host)) {
    capCache.set(org.host, (async () => {
      const described = await describeMetadata(org.conn);
      const names = new Set(described.map(d => d.xmlName));
      await loadCatalog(org.conn);
      return {types: Object.fromEntries(OMNI_TYPES.map(t => [t.type, names.has(t.type) ? "supported" : "unavailable"])), error: ""};
    })().catch(e => {
      capCache.delete(org.host);
      const denied = /INSUFFICIENT_ACCESS|not authorized|API_DISABLED/i.test(e.message || "");
      return {types: {}, error: denied ? "Your user can't read metadata in this org (Modify Metadata or Author Apex is needed)." : e.message || String(e)};
    }));
  }
  return capCache.get(org.host);
}

// "GetInvoices_2" → {name: "GetInvoices", version: 2}.
export function splitUnique(fullName) {
  const m = /^(.*)_(\d+)$/.exec(fullName || "");
  return m ? {name: m[1], version: Number(m[2])} : {name: fullName || "", version: null};
}

const listCache = new Map();
// Components of one OmniStudio type through the Metadata API.
// includeManaged: packaged ones too (marked managed: true).
export async function listOmni(org, type, {fresh = false, includeManaged = false} = {}) {
  const key = `${org.host}|${type}|${includeManaged}`;
  if (!fresh && listCache.has(key)) return listCache.get(key);
  await loadCatalog(org.conn);
  const map = await listComponents(org.conn, [type], {includeManaged});
  if (map.skipped && map.skipped.includes(type)) throw new Error(`This org's Metadata API doesn't list ${type}.`);
  const rows = [...map.values()].map(r => ({...r, ...splitUnique(r.fullName)}))
    .sort((a, b) => a.name.localeCompare(b.name) || (b.version || 0) - (a.version || 0));
  listCache.set(key, rows);
  return rows;
}

// ── Query route ────────────────────────────────────────────────────────
const describeCache = new Map();
async function describeObject(org, name) {
  const key = `${org.host}|${name}`;
  if (!describeCache.has(key)) {
    describeCache.set(key, org.conn.client.request(`/services/data/v${apiVersion}/sobjects/${name}/describe`, {useCache: false})
      .catch(e => { describeCache.delete(key); throw e; }));
  }
  return describeCache.get(key);
}

// Every queryable, non-relationship field of an object (the whole row).
async function allFields(org, name) {
  const d = await describeObject(org, name);
  return d.fields.filter(f => !["base64", "address", "location"].includes(f.type)).map(f => f.name);
}

const recordsCache = new Map();
const key = org => org.host;
// {header: [OmniDataTransform rows], items: Map(mapperId → [item rows]), parentField}
async function allRecords(org, {fresh = false} = {}) {
  if (!fresh && recordsCache.has(key(org))) return recordsCache.get(key(org));
  const p = (async () => {
    const hf = await allFields(org, "OmniDataTransform");
    const header = await queryAll(org.conn, `SELECT ${hf.join(", ")}, LastModifiedBy.Name FROM OmniDataTransform ORDER BY Name`);
    const itemDescribe = await describeObject(org, "OmniDataTransformItem");
    const parent = itemDescribe.fields.find(f => f.type === "reference" && (f.referenceTo || []).includes("OmniDataTransform"));
    if (!parent) throw new Error("OmniDataTransformItem has no link to OmniDataTransform here.");
    const itf = await allFields(org, "OmniDataTransformItem");
    const items = await queryAll(org.conn, `SELECT ${itf.join(", ")} FROM OmniDataTransformItem`);
    const byParent = new Map();
    for (const it of items) {
      const id = it[parent.name];
      if (!byParent.has(id)) byParent.set(id, []);
      byParent.get(id).push(it);
    }
    return {header, items: byParent, parentField: parent.name};
  })();
  recordsCache.set(key(org), p);
  p.catch(() => recordsCache.delete(key(org)));
  return p;
}

// ── List: every Data Mapper with its type ─────────────────────────────
// Rows: {id, fullName, name, version, type, description, active, inputType,
// outputType, packaged, lastModifiedDate, lastModifiedByName}. rows.source is
// "records" (complete) or "metadata" (Metadata API; type known once opened).
export async function listDataMappers(org, {fresh = false} = {}) {
  try {
    const recs = await allRecords(org, {fresh});
    // The Metadata API's own list (unmanaged only) tells org-built from packaged.
    let own = null;
    try { own = new Set((await listOmni(org, "OmniDataTransform", {fresh})).map(r => r.fullName)); } catch (e) { own = null; }
    const rows = recs.header.map(r => {
      const version = r.VersionNumber == null ? null : Math.round(Number(r.VersionNumber));
      const fullName = r.UniqueName || `${r.Name}_${version || 1}`;
      return {
        id: r.Id, fullName, name: r.Name || fullName, version, type: mapperType(r.Type), description: r.Description || "",
        active: r.IsActive == null ? null : !!r.IsActive, inputType: r.InputType || "", outputType: r.OutputType || "",
        packaged: own ? !own.has(fullName) : !!r.NamespacePrefix, namespace: r.NamespacePrefix || "",
        items: (recs.items.get(r.Id) || []).length,
        lastModifiedDate: r.LastModifiedDate || "", lastModifiedByName: (r.LastModifiedBy && r.LastModifiedBy.Name) || ""
      };
    });
    rows.source = "records";
    return rows;
  } catch (e) {
    const rows = (await listOmni(org, "OmniDataTransform", {fresh, includeManaged: true}))
      .map(r => ({...r, type: "", description: "", active: null, packaged: !!r.managed}));
    rows.source = "metadata";
    rows.note = "Listed through the Metadata API: a type shows once a mapper is opened.";
    return rows;
  }
}

// ── One mapper ─────────────────────────────────────────────────────────
const mapperCache = new Map();
function pickXml(files, fullName) {
  for (const [path, bytes] of files) {
    if (!path.startsWith("omniDataTransforms/")) continue;
    const base = path.slice("omniDataTransforms/".length).replace(/\.rpt(-meta\.xml)?$/, "");
    if (!fullName || base === fullName) return bytesToText(bytes);
  }
  return null;
}

async function fromQuery(org, row) {
  const recs = await allRecords(org);
  const head = recs.header.find(h => h.Id === row.id) || recs.header.find(h => (h.UniqueName || "") === row.fullName);
  if (!head) throw new Error(`${row.fullName} isn't in this org's records.`);
  const items = recs.items.get(head.Id) || [];
  return {mapper: fromRecords(head, items), xml: null, records: {header: head, items}, at: Date.now(), host: org.host, fullName: row.fullName};
}

// One Data Mapper: {mapper, xml | null, records?, at, host, fullName}.
// The org's own: retrieved (the real file). Packaged, or when the Metadata
// API hands nothing over: read from records.
export async function getDataMapper(org, row, {fresh = false} = {}) {
  const fullName = typeof row === "string" ? row : row.fullName;
  const r = typeof row === "string" ? {fullName} : row;
  const k = `${org.host}|${fullName}`;
  if (!fresh && mapperCache.has(k)) return mapperCache.get(k);
  let out = null;
  let retrieveError = "";
  if (!r.packaged) {
    try {
      const {files, messages} = await retrieve(org.conn, {OmniDataTransform: [fullName]});
      const xml = pickXml(files, fullName);
      if (xml) out = {mapper: parseDataMapper(xml), xml, at: Date.now(), host: org.host, fullName};
      else retrieveError = (messages[0] && messages[0].problem) || "";
    } catch (e) { retrieveError = e.message || String(e); }
  }
  if (!out) {
    try { out = await fromQuery(org, r); } catch (e) {
      throw new Error(retrieveError || e.message || `Salesforce returned nothing for ${fullName}.`);
    }
  }
  mapperCache.set(k, out);
  return out;
}

// Every Data Mapper of an org (for search and "where used").
// Returns [{fullName, mapper} | {fullName, error}].
export async function getAllDataMappers(org, rows, {onStatus, signal} = {}) {
  if (rows.source === "records") {
    if (onStatus) onStatus(`Reading ${rows.length} Data Mappers…`);
    const out = [];
    for (const r of rows) {
      try { out.push(mapperCache.get(`${org.host}|${r.fullName}`) || await fromQuery(org, r)); } catch (e) { out.push({fullName: r.fullName, error: e.message}); }
    }
    return out;
  }
  const todo = rows.filter(r => !mapperCache.has(`${org.host}|${r.fullName}`));
  for (let i = 0; i < todo.length; i += 200) {
    const part = todo.slice(i, i + 200);
    if (onStatus) onStatus(`Reading Data Mappers ${i + 1}–${i + part.length} of ${todo.length}…`);
    const {files} = await retrieve(org.conn, {OmniDataTransform: part.map(r => r.fullName)}, {signal});
    for (const r of part) {
      const xml = pickXml(files, r.fullName);
      if (!xml) continue;
      try {
        mapperCache.set(`${org.host}|${r.fullName}`, {mapper: parseDataMapper(xml), xml, at: Date.now(), host: org.host, fullName: r.fullName});
      } catch (e) { /* listed but unreadable: reported below */ }
    }
  }
  return rows.map(r => mapperCache.get(`${org.host}|${r.fullName}`) || {fullName: r.fullName, error: "Couldn't be read"});
}

// ── Used by: Integration Procedures and OmniScripts that call a mapper ─
const procCache = new Map();
async function procFiles(org, {onStatus} = {}) {
  if (procCache.has(org.host)) return procCache.get(org.host);
  const p = (async () => {
    const out = {files: [], scanned: {}, skipped: []};
    for (const type of ["OmniIntegrationProcedure", "OmniScript"]) {
      let rows = [];
      try { rows = await listOmni(org, type, {includeManaged: true}); } catch (e) { out.skipped.push(type); continue; }
      out.scanned[type] = 0;
      for (let i = 0; i < rows.length; i += 200) {
        const part = rows.slice(i, i + 200);
        if (onStatus) onStatus(`Reading ${type === "OmniScript" ? "OmniScripts" : "Integration Procedures"} ${i + 1}–${i + part.length} of ${rows.length}…`);
        const {files} = await retrieve(org.conn, {[type]: part.map(r => r.fullName)});
        for (const [path, bytes] of files) {
          if (path === "package.xml") continue;
          const fullName = path.replace(/^[^/]+\//, "").replace(/\.(oip|os)(-meta\.xml)?$/, "");
          out.files.push({type, fullName, text: bytesToText(bytes)});
          out.scanned[type]++;
        }
      }
    }
    return out;
  })();
  procCache.set(org.host, p);
  p.catch(() => procCache.delete(org.host));
  return p;
}

// {refs: [{type, fullName, step, stepType}], scanned: {type: n}, skipped: [type]}
export async function usedBy(org, name, {onStatus, fresh = false} = {}) {
  if (fresh) procCache.delete(org.host);
  const {files, scanned, skipped} = await procFiles(org, {onStatus});
  return {refs: referencesTo(name, files), scanned, skipped};
}

// Parse a Data Mapper from the text SandShift already retrieved (no call).
export function dataMapperFromText(xml) {
  try { return parseDataMapper(xml); } catch (e) { return null; }
}

