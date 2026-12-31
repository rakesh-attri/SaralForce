// Mock sObject Collections and Bulk API 2.0 jobs for the Import and Export
// tabs. Slow on purpose, so a run is still going after changing tabs. A row
// whose Name contains one of these words shows how a problem is reported:
//   REJECT  Salesforce refuses that record
//   DROP    the connection breaks after the call was received
//   NOFILE  (Bulk) the failed-records file cannot be fetched
//   JOBFAIL (Bulk) the job ends as Failed
const CALL_MS = 700;
const JOB_MS = 8000;
const jobs = new Map();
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
  if (p === "/services/mock-import") { json(res, 200, received); return true; }
  if (/\/composite\/sobjects(\/|$)/.test(p) && req.method !== "GET") {
    body(req, text => {
      const records = req.method === "DELETE" ? (url.searchParams.get("ids") || "").split(",").map(Id => ({Id})) : JSON.parse(text).records;
      received.collections++;
      received.records += records.length;
      setTimeout(() => {
        if (records.some(r => /DROP/.test(r.Name || ""))) { req.socket.destroy(); return; }
        json(res, 200, records.map(r => /REJECT/.test(r.Name || "")
          ? {success: false, errors: [{statusCode: "FIELD_CUSTOM_VALIDATION_EXCEPTION", message: "Mock rule: this name is not allowed", fields: ["Name"]}]}
          : {id: r.Id || newId("001"), success: true, errors: []}));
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
      const limit = Number((/\bLIMIT\s+(\d+)/i.exec(job.query) || [])[1] || 12000);
      csv(res, '"Id","Name"\n' + Array.from({length: Math.min(limit, 12000)}, (_, i) => `"001${String(i).padStart(15, "0")}","Mock ${i + 1}"`).join("\n") + "\n");
    } else json(res, 200, {id, state: "JobComplete", query: job.query, numberRecordsProcessed: 12000});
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
