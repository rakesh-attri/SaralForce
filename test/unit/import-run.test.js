import {test} from "node:test";
import assert from "node:assert/strict";
import {createImportRuns, ffOutcomeUnknown, ffRunSummary} from "../../addon/inspector/shared/import-run.js";
import {ffDataResultFiles} from "../../addon/inspector/shared/import-map.js";
import {parseCsv} from "../../addon/core/csv.js";

const networkError = () => Object.assign(new Error("Network error, offline or timeout"), {name: "SalesforceRestError"});
const sfError = (status, code, message = "no") => Object.assign(new Error(`${code}: ${message}`), {status, code});
const tick = () => new Promise(r => setImmediate(r));
const until = async (fn) => { for (let i = 0; i < 200 && !fn(); i++) await tick(); assert.ok(fn(), "condition not reached"); };
const deferred = () => { const d = {}; d.promise = new Promise((res, rej) => { d.resolve = res; d.reject = rej; }); return d; };

// Journal kept in memory; adopt() hands out what a closed panel left behind.
function memoryJournal(left = []) {
  const saved = new Map(left.map(r => [r.id, JSON.stringify(r)]));
  return {
    saved,
    save: run => saved.set(run.id, JSON.stringify(run)),
    remove: id => saved.delete(id),
    adopt: async () => { const first = [...saved.values()][0]; return first ? JSON.parse(first) : null; }
  };
}

function makeStore(over = {}) {
  const finished = [];
  const journal = over.journal || memoryJournal();
  const runs = createImportRuns({
    collections: async (op, records) => records.map((r, i) => ({id: "001" + (r.Name || i), success: true, errors: []})),
    bulk: {},
    onFinish: (run, files) => finished.push({run, files}),
    ...over, journal
  });
  return {runs, journal, finished};
}

const spec = (n, extra = {}) => {
  const records = Array.from({length: n}, (_, i) => ({Name: "R" + i}));
  return {mode: "data", operation: "insert", object: "Account", externalId: "", batchSize: 2, allowPartial: true, lineEnding: "\n",
    fileName: "a.csv", headers: ["Name"], records, blocked: [], targets: ["Name"],
    rows: records.map((r, index) => ({index, body: {...r}, idVal: null, extVal: null, hasValue: true})), ...extra};
};

test("only an answer from Salesforce makes a failure certain", () => {
  assert.equal(ffOutcomeUnknown(networkError()), true);
  assert.equal(ffOutcomeUnknown(Object.assign(new Error("late"), {name: "TimeoutError"})), true);
  assert.equal(ffOutcomeUnknown(Object.assign(new Error("HTTP 504"), {status: 504})), true);
  assert.equal(ffOutcomeUnknown(Object.assign(new Error("web page"), {status: 200})), true);
  assert.equal(ffOutcomeUnknown(sfError(400, "INVALID_FIELD")), false);
  assert.equal(ffOutcomeUnknown(sfError(503, "SERVER_UNAVAILABLE")), false);
  assert.equal(ffOutcomeUnknown(Object.assign(new Error("HTTP 413"), {status: 413})), false);
});

test("a run continues with nobody watching and a second run is refused meanwhile", async () => {
  const gate = deferred();
  let calls = 0;
  const {runs, finished} = makeStore({collections: async (op, recs) => { calls++; await gate.promise; return recs.map(() => ({id: "001", success: true, errors: []})); }});
  const seen = [];
  const off = runs.subscribe(() => seen.push(runs.get().run.progress.done));
  assert.equal(runs.start(spec(5)), true);
  off(); // the tab was left
  assert.equal(runs.busy(), true);
  assert.equal(runs.start(spec(1)), false);
  gate.resolve();
  await until(() => !runs.busy());
  assert.equal(calls, 3);
  const {run, files} = runs.get();
  assert.equal(run.status, "done");
  assert.deepEqual([run.result.ok, run.result.failed, run.result.unknown, run.result.notSent, run.result.total], [5, 0, 0, 0, 5]);
  assert.equal(parseCsv(files.success).records.length, 5);
  assert.equal(finished.length, 1);
  assert.equal(ffRunSummary(run).kind, "ok");
});

test("a network error stops the run and reports its rows as unknown, not failed", async () => {
  let call = 0;
  const {runs} = makeStore({collections: async (op, recs) => {
    if (++call === 2) throw networkError();
    return recs.map(() => ({id: "001", success: true, errors: []}));
  }});
  runs.start(spec(6));
  await until(() => !runs.busy());
  const {run, files} = runs.get();
  assert.equal(call, 2, "nothing is sent after an unknown outcome");
  assert.deepEqual([run.result.ok, run.result.failed, run.result.unknown, run.result.notSent], [2, 0, 2, 2]);
  assert.deepEqual(parseCsv(files.unknown).records.map(r => r.Name), ["R2", "R3"]);
  assert.deepEqual(parseCsv(files.notSent).records.map(r => r.Name), ["R4", "R5"]);
  assert.equal(files.failed, "");
  const s = ffRunSummary(run);
  assert.equal(s.kind, "error");
  assert.match(s.details.join(" "), /check.*before/i);
});

test("an answer without one result per record is unknown too", async () => {
  const {runs} = makeStore({collections: async () => []});
  runs.start(spec(2));
  await until(() => !runs.busy());
  assert.equal(runs.get().run.result.unknown, 2);
});

test("a real rejection stays a failure and the run goes on", async () => {
  let call = 0;
  const {runs} = makeStore({collections: async (op, recs) => {
    if (++call === 1) throw sfError(400, "INVALID_FIELD", "No such column");
    return recs.map(r => r.Name === "R2" ? {success: false, errors: [{statusCode: "REQUIRED", message: "x"}]} : {id: "001", success: true, errors: []});
  }});
  runs.start(spec(4));
  await until(() => !runs.busy());
  const {run, files} = runs.get();
  assert.deepEqual([run.result.ok, run.result.failed, run.result.unknown], [1, 3, 0]);
  assert.match(parseCsv(files.failed).records[0].sf__Error, /INVALID_FIELD/);
  assert.equal(ffRunSummary(run).kind, "warn");
});

test("Stop takes effect between calls and the rest is listed as not sent", async () => {
  const gate = deferred();
  const {runs} = makeStore({collections: async (op, recs) => { await gate.promise; return recs.map(() => ({id: "1", success: true})); }});
  runs.start(spec(6));
  runs.stop();
  gate.resolve();
  await until(() => !runs.busy());
  const {run, files} = runs.get();
  assert.deepEqual([run.result.ok, run.result.notSent, run.result.stopReason], [2, 4, "user"]);
  assert.equal(parseCsv(files.notSent).records.length, 4);
});

test("partial success off: the run stops at the first failing call without inventing failures", async () => {
  const {runs} = makeStore({collections: async (op, recs) => recs.map(() => ({success: false, errors: [{statusCode: "X", message: "y"}]}))});
  runs.start(spec(6, {allowPartial: false}));
  await until(() => !runs.busy());
  const {result} = runs.get().run;
  assert.deepEqual([result.ok, result.failed, result.notSent, result.stopReason], [0, 2, 4, "partial"]);
});

test("rows blocked before sending are counted and listed with the reason", async () => {
  const s = spec(3);
  s.blocked = [{row: 3, index: 1, message: 'Amount__c: "12,5" is not a valid number'}];
  s.rows = s.rows.filter(r => r.index !== 1);
  const {runs} = makeStore();
  runs.start(s);
  await until(() => !runs.busy());
  const {run, files} = runs.get();
  assert.deepEqual([run.result.ok, run.result.failed, run.result.notSent, run.result.total], [2, 0, 1, 3]);
  assert.match(parseCsv(files.notSent).records[0].sf__Error, /12,5/);
  const text = ffRunSummary(run);
  assert.equal(text.kind, "warn");
  assert.match(text.details.join(" "), /row 3: Amount__c/);
});

test("a panel closed in the middle of a Data API run is reported honestly on return", async () => {
  const never = deferred();
  let call = 0;
  const first = makeStore({collections: async (op, recs) => { if (++call === 2) return never.promise; return recs.map((r, i) => (i ? {success: false, errors: [{message: "bad"}]} : {id: "001", success: true})); }});
  first.runs.start(spec(6));
  await until(() => call === 2);
  assert.equal(first.journal.saved.size, 1, "journalled before the call is sent");
  // The panel document is gone; a new one opens and finds the journal.
  const next = makeStore({journal: first.journal});
  await next.runs.resume();
  const {run} = next.runs.get();
  assert.equal(run.status, "interrupted");
  assert.deepEqual([run.result.ok, run.result.failed, run.result.unknown, run.result.notSent], [1, 1, 2, 2]);
  assert.equal(next.runs.busy(), false);
  const s = ffRunSummary(run);
  assert.equal(s.kind, "error");
  assert.match(s.details.join(" "), /rows 4.5/);
  assert.match(s.details.join(" "), /2 row\(s\) were not sent: everything after row 5/);
});

// ── Bulk API 2.0 ───────────────────────────────────────────────────────────
const bulkSpec = (n, extra) => spec(n, {mode: "bulk", ...extra});
function fakeBulk(over = {}) {
  const log = [];
  const job = {id: "750A", state: "JobComplete", numberRecordsProcessed: 3, numberRecordsFailed: 1};
  const bulk = {
    create: async () => { log.push("create"); return {id: "750A", state: "Open"}; },
    upload: async (id, csv) => { log.push("upload"); bulk.csv = csv; },
    close: async () => { log.push("close"); },
    status: async () => job,
    poll: async (id, onTick) => { log.push("poll " + id); onTick(job); return job; },
    results: async (id, kind) => ({
      successfulResults: '"sf__Id","Name"\n"1","R0"\n"2","R1"\n',
      failedResults: '"sf__Id","sf__Error","Name"\n"","BAD","R2"\n', unprocessedRecords: '"Name"\n'
    }[kind]),
    cancel: async () => { log.push("cancel"); },
    ...over
  };
  return {bulk, log, job};
}

test("Bulk: a failed-records file that cannot be fetched never reads as 0 failed", async () => {
  const {bulk} = fakeBulk();
  const good = bulk.results;
  let broken = true;
  bulk.results = async (id, kind) => { if (broken && kind === "failedResults") throw networkError(); return good(id, kind); };
  const {runs} = makeStore({bulk});
  runs.start(bulkSpec(3));
  await until(() => !runs.busy());
  let {run} = runs.get();
  assert.deepEqual([run.result.ok, run.result.failed], [2, 1]);
  assert.equal(run.result.fileErrors[0].key, "failed");
  const s = ffRunSummary(run);
  assert.equal(s.kind, "warn");
  assert.match(s.details.join(" "), /failed-records file could not be fetched/i);
  // Trying again gets the file.
  broken = false;
  await runs.refetchFiles();
  run = runs.get().run;
  assert.equal(run.result.fileErrors.length, 0);
  assert.match(runs.get().files.failed, /BAD/);
});

test("Bulk: without the file or the job's number, the failed count is unknown, not 0", async () => {
  const {bulk, job} = fakeBulk({results: async () => { throw networkError(); }});
  delete job.numberRecordsFailed;
  const {runs} = makeStore({bulk});
  runs.start(bulkSpec(3));
  await until(() => !runs.busy());
  const {run} = runs.get();
  assert.equal(run.result.failed, null);
  assert.notEqual(ffRunSummary(run).kind, "ok");
  assert.doesNotMatch(ffRunSummary(run).text, /\b0 failed/);
});

test("Bulk: a job that ends Failed still delivers its result files and counts", async () => {
  const {bulk, job} = fakeBulk();
  job.state = "Failed";
  job.errorMessage = "InvalidBatch : field not found";
  job.numberRecordsProcessed = 3;
  const {runs} = makeStore({bulk});
  runs.start(bulkSpec(5));
  await until(() => !runs.busy());
  const {run, files} = runs.get();
  assert.deepEqual([run.result.ok, run.result.failed], [2, 1]);
  assert.match(files.success, /R0/);
  const s = ffRunSummary(run);
  assert.equal(s.kind, "error");
  assert.match(s.details.join(" "), /InvalidBatch/);
});

test("Bulk: the job is followed again by its id after the panel was closed", async () => {
  const never = deferred();
  const a = fakeBulk({poll: () => never.promise});
  const first = makeStore({bulk: a.bulk});
  first.runs.start(bulkSpec(3));
  await until(() => first.runs.get().run.phase === "processing");
  const b = fakeBulk();
  const next = makeStore({bulk: b.bulk, journal: first.journal});
  await next.runs.resume();
  await until(() => !next.runs.busy());
  assert.deepEqual(b.log, ["poll 750A"], "no second job, no second upload");
  const {run} = next.runs.get();
  assert.equal(run.status, "done");
  assert.deepEqual([run.result.ok, run.result.failed, run.job.id], [2, 1, "750A"]);
});

test("Bulk: closed before the file was handed over means nothing was imported", async () => {
  const never = deferred();
  const a = fakeBulk({upload: () => never.promise});
  const first = makeStore({bulk: a.bulk});
  first.runs.start(bulkSpec(3));
  await until(() => first.runs.get().run.phase === "uploading");
  const b = fakeBulk({status: async () => ({id: "750A", state: "Open"})});
  const next = makeStore({bulk: b.bulk, journal: first.journal});
  await next.runs.resume();
  await until(() => !next.runs.busy());
  const {run} = next.runs.get();
  assert.equal(run.status, "interrupted");
  assert.match(ffRunSummary(run).details.join(" "), /nothing was imported/i);
  assert.deepEqual(b.log, []);
});

test("Bulk: an unanswered hand-over is checked with the job itself", async () => {
  const running = fakeBulk({close: async () => { throw networkError(); }});
  const one = makeStore({bulk: running.bulk});
  one.runs.start(bulkSpec(3));
  await until(() => !one.runs.busy());
  assert.equal(one.runs.get().run.status, "done");
  const open = fakeBulk({close: async () => { throw networkError(); }, status: async () => ({id: "750A", state: "Open"})});
  const two = makeStore({bulk: open.bulk});
  two.runs.start(bulkSpec(3));
  await until(() => !two.runs.busy());
  assert.equal(two.runs.get().run.status, "error");
  assert.match(ffRunSummary(two.runs.get().run).details.join(" "), /nothing was imported/i);
});

test("Bulk: losing contact keeps the job and blocks a second run until it is checked", async () => {
  const f = fakeBulk();
  const poll = f.bulk.poll;
  f.bulk.poll = async () => { throw networkError(); };
  const {runs, journal} = makeStore({bulk: f.bulk});
  runs.start(bulkSpec(3));
  await until(() => runs.get().run.status === "lost");
  assert.equal(runs.start(bulkSpec(1)), false);
  assert.equal(journal.saved.size, 1, "still resumable after closing the panel");
  f.bulk.poll = poll;
  runs.checkAgain();
  await until(() => runs.get().run.status === "done");
  assert.equal(f.log.filter(x => x === "create").length, 1);
});

test("finished runs leave the journal, and a result can be dismissed but a live run cannot", async () => {
  const gate = deferred();
  const {runs, journal} = makeStore({collections: async (op, r) => { await gate.promise; return r.map(() => ({id: "1", success: true})); }, settleMs: 0});
  runs.start(spec(2));
  runs.dismiss();
  assert.ok(runs.get().run);
  gate.resolve();
  await until(() => !runs.busy());
  await until(() => journal.saved.size === 0);
  runs.dismiss();
  assert.equal(runs.get().run, null);
});

test("result files list unknown and unsent rows in their own files", () => {
  const files = ffDataResultFiles({headers: ["N"], records: [{N: "a"}, {N: "=b"}], successes: [], failures: [], operation: "insert", lineEnding: "\n",
    unknown: [{row: 2, index: 0, message: "Network error"}], notSent: [{row: 3, index: 1, message: "Stopped"}]});
  assert.equal(files.unknown, "sf__Error,N\nNetwork error,a");
  assert.equal(files.notSent, "sf__Error,N\nStopped,'=b");
  assert.equal(files.failed, "");
});
