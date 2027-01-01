// Mock sObject Collections and Bulk API 2.0 jobs for the Import and Export
// tabs. Slow on purpose, so a run is still going after changing tabs. A row
// whose Name contains one of these words shows how a problem is reported:
//   REJECT  Salesforce refuses that record
//   DROP    the connection breaks after the call was received
//   NOFILE  (Bulk) the failed-records file cannot be fetched
//   JOBFAIL (Bulk) the job ends as Failed
// The browser tests set MOCK_FAST=1: same answers, sooner.
const FAST = process.env.MOCK_FAST === "1";
const CALL_MS = FAST ? 60 : 700;
const JOB_MS = FAST ? 800 : 8000;
const QUERY_ROWS = FAST ? 600 : 12000;
const jobs = new Map();
// Records written here, by Id, so an undo can be tried: a record never seen
// before reads as "Old <field>". GET /services/mock-import?edit=<Id> changes one, ?reset=1 forgets all.
const saved = new Map();
// Deleted records, still in the Recycle Bin.
const bin = new Map();
function fillBin() {
  bin.clear();
  for (const [i, Name] of ["Northwind Traders", "Umbrella Retail", "Stark Industries"].entries()) bin.set(`00100000000BIN${i}AAA`, {Id: `00100000000BIN${i}AAA`, Name, Industry: ["Retail", "Retail", "Energy"][i]});
}
fillBin();
let stamp = 0;
const nextStamp = () => new Date(Date.UTC(2026, 11, 31, 10, 0, ++stamp)).toISOString().replace("Z", "+0000");
function recordOf(id) {
  if (!saved.has(id)) saved.set(id, {Id: id, SystemModstamp: nextStamp()});
  return saved.get(id);
}
function write(id, values) {
  const {attributes, ...rest} = values;
  void attributes;
  // A parent found by its external Id sets the lookup: {Account: {ERP_Id__c: "A1"}}.
  for (const [k, v] of Object.entries(rest)) {
    if (!v || typeof v !== "object") continue;
    delete rest[k];
    rest[k.endsWith("__r") ? k.replace(/r$/, "c") : k + "Id"] = `found by ${Object.values(v).pop()}`;
  }
  Object.assign(recordOf(id), rest, {Id: id, SystemModstamp: nextStamp()});
}
const received = {collections: 0, records: 0, jobs: 0}; // GET /services/mock-import
let seq = 0;
const newId = prefix => prefix + String(++seq).padStart(15, "0");

function body(req, done) {
  const chunks = [];
  req.on("data", c => chunks.push(c));
  req.on("end", () => done(Buffer.concat(chunks).toString("utf8")));
}

function csv(res, text) {
  res.writeHead(200, {"Content-Type": "text/csv", "Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "*"});
  res.end(text);
}

function jobState(job) {
  if (!job.closedAt) return {id: job.id, object: job.object, operation: job.operation, state: job.state};
  const share = Math.min(1, (Date.now() - job.closedAt) / JOB_MS);
  const ended = share === 1;
  const processed = Math.floor(job.rows.length * share);
  const state = job.state === "Aborted" ? "Aborted" : !ended ? "InProgress" : /JOBFAIL/.test(job.rows.join()) ? "Failed" : "JobComplete";
  return {id: job.id, object: job.object, operation: job.operation, state, numberRecordsProcessed: processed,
    numberRecordsFailed: job.rows.slice(0, processed).filter(r => /REJECT/.test(r)).length,
    ...(state === "Failed" ? {errorMessage: "InvalidBatch : mock failure"} : {})};
}

// True when the request was one of ours.
export function importRest(req, res, url, json) {
  const p = url.pathname;
  if (p === "/services/mock-import") {
    if (url.searchParams.get("reset")) { saved.clear(); fillBin(); }
    const edit = url.searchParams.get("edit");
    if (edit) write(edit, {Name: "Edited later", Industry: "Edited later"});
    json(res, 200, {...received, saved: [...saved.values()].filter(Boolean), bin: [...bin.keys()]});
    return true;
  }
  const soql = url.searchParams.get("q") || "";
  if (/\/queryAll\/?$/.test(p) && /\bFROM Account\b/i.test(soql)) {
    const ids = (/Id IN \(([^)]*)\)/i.exec(soql) || [])[1];
    const rows = ids == null ? [...bin.values()].map(r => ({...r, IsDeleted: true}))
      : ids.split(",").map(s => s.replace(/'/g, "")).filter(id => bin.has(id) || saved.get(id)).map(Id => ({Id, IsDeleted: bin.has(Id)}));
    json(res, 200, {totalSize: rows.length, done: true, records: rows.map(r => ({attributes: {type: "Account"}, ...r}))});
    return true;
  }
  if (p.startsWith("/services/Soap/u/") && req.method === "POST") {
    body(req, text => {
      if (!/<urn:undelete>/.test(text)) { res.writeHead(500, {"Content-Type": "text/xml"}); res.end("<Fault><faultcode>sf:UNKNOWN</faultcode><faultstring>not in the mock</faultstring></Fault>"); return; }
      const ids = [...text.matchAll(/<urn:ids>(\w+)<\/urn:ids>/g)].map(m => m[1]);
      setTimeout(() => {
        res.writeHead(200, {"Content-Type": "text/xml", "Access-Control-Allow-Origin": "*"});
        res.end(`<soapenv:Envelope><soapenv:Body><undeleteResponse>${ids.map(id => {
          if (!bin.has(id)) return "<result><errors><message>entity is not in the recycle bin</message><statusCode>UNDELETE_FAILED</statusCode></errors><id></id><success>false</success></result>";
          saved.set(id, bin.get(id));
          bin.delete(id);
          return `<result><id>${id}</id><success>true</success></result>`;
        }).join("")}</undeleteResponse></soapenv:Body></soapenv:Envelope>`);
      }, CALL_MS);
    });
    return true;
  }
  const read = /\/composite\/sobjects\/(\w+)\/?$/.exec(p);
  if (read && req.method === "POST") {
    body(req, text => {
      const {ids, fields} = JSON.parse(text);
      json(res, 200, ids.map(id => (recordOf(id) === null ? null : {attributes: {type: read[1]},
        ...Object.fromEntries(fields.map(f => [f, f in saved.get(id) ? saved.get(id)[f] : `Old ${f}`]))})));
    });
    return true;
  }
  if (/\/composite\/sobjects(\/|$)/.test(p) && req.method !== "GET") {
    body(req, text => {
      const records = req.method === "DELETE" ? (url.searchParams.get("ids") || "").split(",").map(Id => ({Id})) : JSON.parse(text).records;
      received.collections++;
      received.records += records.length;
      setTimeout(() => {
        if (records.some(r => /DROP/.test(r.Name || ""))) { req.socket.destroy(); return; }
        json(res, 200, records.map(r => {
          if (/REJECT/.test(r.Name || "")) return {success: false, errors: [{statusCode: "FIELD_CUSTOM_VALIDATION_EXCEPTION", message: "Mock rule: this name is not allowed", fields: ["Name"]}]};
          const id = r.Id || newId("001");
          if (req.method === "DELETE") { bin.set(id, saved.get(id) || {Id: id, Name: "Deleted here"}); saved.set(id, null); }
          else write(id, r);
          return {id, success: true, errors: []};
        }));
      }, CALL_MS);
    });
    return true;
  }
  const m = /\/jobs\/(ingest|query)(?:\/([A-Za-z0-9]+))?(?:\/(\w+))?\/?$/.exec(p);
  if (!m) return false;
  const [, kind, id, part] = m;
  if (!id) {
    body(req, text => {
      const spec = JSON.parse(text || "{}");
      const job = {...spec, id: newId("750"), state: kind === "query" ? "InProgress" : "Open", rows: []};
      jobs.set(job.id, job);
      received.jobs++;
      json(res, 200, {id: job.id, state: job.state, operation: spec.operation, object: spec.object, createdDate: new Date().toISOString()});
    });
    return true;
  }
  const job = jobs.get(id);
  if (!job) { json(res, 404, [{errorCode: "NOT_FOUND", message: "No such job"}]); return true; }
  if (kind === "query") {
    if (part === "results") {
      const limit = Number((/\bLIMIT\s+(\d+)/i.exec(job.query) || [])[1] || QUERY_ROWS);
      csv(res, '"Id","Name"\n' + Array.from({length: Math.min(limit, QUERY_ROWS)}, (_, i) => `"001${String(i).padStart(15, "0")}","Mock ${i + 1}"`).join("\n") + "\n");
    } else json(res, 200, {id, state: "JobComplete", query: job.query, numberRecordsProcessed: QUERY_ROWS});
    return true;
  }
  if (part === "batches") {
    body(req, text => {
      const lines = text.split(/\r?\n/).filter(Boolean);
      job.header = lines[0];
      job.rows = lines.slice(1);
      setTimeout(() => { res.writeHead(201, {"Access-Control-Allow-Origin": "*"}); res.end(); }, CALL_MS);
    });
    return true;
  }
  if (part) {
    const failed = job.rows.filter(r => /REJECT/.test(r));
    if (part === "failedResults") {
      if (job.rows.some(r => /NOFILE/.test(r))) { req.socket.destroy(); return true; }
      csv(res, `"sf__Id","sf__Error",${job.header}\n` + failed.map(r => `"","MOCK_RULE:not allowed",${r}\n`).join(""));
    } else if (part === "successfulResults") {
      csv(res, `"sf__Id","sf__Created",${job.header}\n` + job.rows.filter(r => !failed.includes(r)).map(r => `"${newId("001")}","true",${r}\n`).join(""));
    } else csv(res, `${job.header}\n`);
    return true;
  }
  if (req.method === "PATCH") {
    body(req, text => {
      const {state} = JSON.parse(text);
      if (state === "UploadComplete") job.closedAt = Date.now();
      job.state = state;
      json(res, 200, jobState(job));
    });
    return true;
  }
  json(res, 200, jobState(job));
  return true;
}
