// OmniStudio (standard runtime) through the Metadata API: which component
// types an org has, its Data Mappers, and one or all of them retrieved and
// parsed. Read-only: nothing here writes to an org or runs a component.
import {describeMetadata, loadCatalog, listComponents, retrieve} from "./deploy-api.js";
import {parseDataMapper} from "../../core/omni-datamapper.js";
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
// Components of one OmniStudio type: [{fullName, name, version, id, lastModifiedDate, lastModifiedByName}].
export async function listOmni(org, type, {fresh = false} = {}) {
  const key = `${org.host}|${type}`;
  if (!fresh && listCache.has(key)) return listCache.get(key);
  await loadCatalog(org.conn);
  const map = await listComponents(org.conn, [type]);
  if (map.skipped && map.skipped.includes(type)) throw new Error(`This org's Metadata API doesn't list ${type}.`);
  const rows = [...map.values()].map(r => ({...r, ...splitUnique(r.fullName)}))
    .sort((a, b) => a.name.localeCompare(b.name) || (b.version || 0) - (a.version || 0));
  listCache.set(key, rows);
  return rows;
}

const mapperCache = new Map();
function pickXml(files, fullName) {
  for (const [path, bytes] of files) {
    if (!path.startsWith("omniDataTransforms/")) continue;
    const base = path.slice("omniDataTransforms/".length).replace(/\.rpt(-meta\.xml)?$/, "");
    if (!fullName || base === fullName) return bytesToText(bytes);
  }
  return null;
}

// One Data Mapper, retrieved and parsed: {mapper, xml, at, host}.
export async function getDataMapper(org, fullName, {fresh = false} = {}) {
  const key = `${org.host}|${fullName}`;
  if (!fresh && mapperCache.has(key)) return mapperCache.get(key);
  const {files, messages} = await retrieve(org.conn, {OmniDataTransform: [fullName]});
  const xml = pickXml(files, fullName);
  if (!xml) throw new Error((messages[0] && messages[0].problem) || `Salesforce returned no file for ${fullName}.`);
  const out = {mapper: parseDataMapper(xml), xml, at: Date.now(), host: org.host, fullName};
  mapperCache.set(key, out);
  return out;
}

// Every Data Mapper of an org, retrieved in one or a few calls (for search
// and "where used"). onStatus(text). Returns [{fullName, mapper} | {fullName, error}].
export async function getAllDataMappers(org, rows, {onStatus, signal} = {}) {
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

// Parse a Data Mapper from the text SandShift already retrieved (no call).
export function dataMapperFromText(xml) {
  try { return parseDataMapper(xml); } catch (e) { return null; }
}
