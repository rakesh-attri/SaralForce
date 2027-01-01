// undelete() exists only in the SOAP API (partner), 200 Ids per call. Builds
// the request and reads the answer. Pure, unit-tested.
// https://developer.salesforce.com/docs/platform/api/guide/sforce-api-calls-undelete.html
import {isSfId} from "./sf-id.js";

const esc = s => String(s).replace(/[&<>]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"}[c]));
const unesc = s => String(s || "").replace(/&(lt|gt|quot|apos|amp|#\d+);/g, (m, e) => (
  e[0] === "#" ? String.fromCodePoint(Number(e.slice(1))) : {lt: "<", gt: ">", quot: "\"", apos: "'", amp: "&"}[e]));
const all = (xml, tag) => [...String(xml).matchAll(new RegExp(`<(?:\\w+:)?${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:\\w+:)?${tag}>`, "g"))].map(m => m[1]);
const one = (xml, tag) => unesc(all(xml, tag)[0]);

export function undeleteEnvelope(sessionId, ids, {allOrNone = false} = {}) {
  if (!ids.length || ids.length > 200) throw new Error("undelete takes 1 to 200 Ids");
  for (const id of ids) if (!isSfId(id)) throw new Error(`Not a record Id: ${id}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:partner.soap.sforce.com">
  <soapenv:Header>
    <urn:SessionHeader><urn:sessionId>${esc(sessionId)}</urn:sessionId></urn:SessionHeader>
    <urn:AllOrNoneHeader><urn:allOrNone>${!!allOrNone}</urn:allOrNone></urn:AllOrNoneHeader>
  </soapenv:Header>
  <soapenv:Body><urn:undelete>${ids.map(id => `<urn:ids>${id}</urn:ids>`).join("")}</urn:undelete></soapenv:Body>
</soapenv:Envelope>`;
}

// → [{id, success, errors: [{statusCode, message, fields}]}] in the order
// asked, like sObject Collections. A refused call throws with its code.
export function readUndelete(xml) {
  const fault = all(xml, "Fault")[0];
  if (fault != null) {
    const code = one(fault, "faultcode").replace(/^.*:/, "");
    throw Object.assign(new Error(one(fault, "faultstring") || code || "Salesforce refused the request"), {code: code || "FAULT"});
  }
  return all(xml, "result").map(r => ({
    id: one(r.replace(/<(?:\w+:)?errors[\s\S]*?<\/(?:\w+:)?errors>/g, ""), "id"),
    success: one(r, "success") === "true",
    errors: all(r, "errors").map(e => ({statusCode: one(e, "statusCode"), message: one(e, "message"), fields: all(e, "fields").map(unesc)}))
  }));
}
