// Brings records back from the Recycle Bin, and tells which ones are in it.
import {sfConn, apiVersion} from "../../inspector.js";
import {readUndelete, undeleteEnvelope} from "../../core/undelete.js";
import {queryAll} from "./query.js";

// Same shape as sf.collections, for the import engine. Nothing is sent twice
// except after "session expired", which Salesforce refuses before doing anything.
export async function undelete(ids, {allOrNone = false} = {}) {
  const call = async () => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 120000);
    try {
      const res = await fetch(`https://${sfConn.instanceHostname}/services/Soap/u/${apiVersion}`, {
        method: "POST", signal: ctl.signal, headers: {"Content-Type": "text/xml", SOAPAction: '""'},
        body: undeleteEnvelope(sfConn.sessionId, ids, {allOrNone})
      });
      return readUndelete(await res.text());
    } catch (e) {
      throw e.name === "AbortError" ? new Error("Salesforce did not answer within 2 minutes") : e;
    } finally { clearTimeout(timer); }
  };
  const used = sfConn.sessionId;
  try {
    return await call();
  } catch (e) {
    if (e.code !== "INVALID_SESSION_ID" || !(sfConn.sessionId !== used || await sfConn.renewSession())) throw e;
    return call();
  }
}

// → Map(first 15 characters → true: in the Recycle Bin, false: not deleted).
// One that is gone for good, or not visible, is missing.
export async function deletedState(object, ids, {signal, onProgress} = {}) {
  if (!/^\w+$/.test(object)) throw new Error("Not an object name: " + object);
  const out = new Map();
  for (let i = 0; i < ids.length; i += 200) {
    if (signal && signal.aborted) throw new Error("Stopped");
    const part = ids.slice(i, i + 200);
    for (const r of await queryAll(`SELECT Id, IsDeleted FROM ${object} WHERE Id IN (${part.map(id => `'${id}'`).join(",")})`, {allRows: true})) out.set(r.Id.slice(0, 15), !!r.IsDeleted);
    if (onProgress) onProgress(i + part.length, ids.length);
  }
  return out;
}

// A restore as a run for the import engine.
export function restoreRun(object, ids) {
  const records = ids.map(Id => ({Id}));
  return {mode: "data", operation: "undelete", object, externalId: "", batchSize: 200, allowPartial: true, lineEnding: "\r\n", fileName: "", headers: ["Id"],
    records, rows: records.map((r, index) => ({index, body: {}, idVal: r.Id, extVal: null, hasValue: true})), blocked: [], targets: []};
}
