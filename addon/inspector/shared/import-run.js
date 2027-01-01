import {countCsvRecords} from "../../core/bulk.js";
import {parseCsv} from "../../core/csv.js";
import {ffBuildBulkCsv, ffCollectionsChunkSize, ffBuildCollectionsChunk, ffMapSaveResults, ffFailChunk, ffDataResultFiles} from "./import-map.js";

// The import run itself, away from the Import tab: only the open tab is
// mounted, so a run kept in the component would stop on every tab change.
// Everything it talks to (Salesforce, the journal) is passed in, so it is
// unit-tested. tabs/import-state.js wires the real ones.

const num = n => typeof n === "number" ? n.toLocaleString() : String(n);
const SAMPLE = 20;

// True when a failed write may still have been saved: the connection broke,
// timed out, or something between us and Salesforce answered for it. Only a
// Salesforce error code, or a request refused outright (4xx), is certain.
export function ffOutcomeUnknown(e) {
  if (e && e.code) return false;
  const status = e && e.status;
  return !(status >= 400 && status < 500 && status !== 408);
}

// One sObject Collections call per chunk, in order. allOrNone = !allowPartial:
// with partial success off, a call with a failure is rolled back as a whole and
// the run stops there; calls already completed stay saved. Stop takes effect
// between calls. A call whose outcome is unknown stops the run: never retried
// (the writes are not idempotent) and nothing more is sent on a broken line.
// spec.groups ([{operation, rows}], together spec.rows) sends rows with
// different operations in one run: an undo updates some and deletes others.
async function runDataImport(spec, {collections, signal, onSending, onAnswer}) {
  const {rows, externalId, allowPartial} = spec;
  const size = ffCollectionsChunkSize(spec.batchSize);
  const chunks = (spec.groups || [{operation: spec.operation, rows}]).flatMap(g =>
    Array.from({length: Math.ceil(g.rows.length / size)}, (_, i) => ({operation: g.operation, rows: g.rows.slice(i * size, (i + 1) * size)})));
  const out = {successes: [], failures: [], unknown: [], notSent: spec.blocked.slice(), stopReason: "", unknownMessage: ""};
  let at = 0;
  for (const {operation, rows: chunk} of chunks) {
    if (signal.aborted) { out.stopReason = "user"; break; }
    const {send, rejected} = ffBuildCollectionsChunk(chunk, operation, externalId, spec.related);
    const failures = rejected.map(r => ({...r, index: r.row - 2}));
    let successes = [];
    if (send.length) {
      onSending(send);
      try {
        const results = await collections(operation, send.map(s => s.record),
          {sobject: spec.object, externalIdField: externalId, allOrNone: !allowPartial});
        if (!Array.isArray(results) || results.length !== send.length) throw new Error("Salesforce's answer was incomplete");
        const mapped = ffMapSaveResults(send, results, operation);
        successes = mapped.successes;
        failures.push(...mapped.failures);
      } catch (e) {
        const list = ffFailChunk(send, e.message);
        if (ffOutcomeUnknown(e)) {
          out.unknown = list;
          out.unknownMessage = e.message;
          out.stopReason = "unknown";
        } else failures.push(...list); // the whole call was rejected
      }
    }
    out.successes.push(...successes);
    out.failures.push(...failures);
    at += chunk.length;
    onAnswer({done: at, lastRow: chunk[chunk.length - 1].index + 2, successes, failures});
    if (out.stopReason) break;
    if (!allowPartial && failures.length && at < rows.length) { out.stopReason = "partial"; break; }
  }
  for (const row of rows.slice(at)) out.notSent.push({row: row.index + 2, index: row.index, message: "Not sent: the import stopped before this row"});
  const byRow = (a, b) => a.row - b.row;
  out.failures.sort(byRow);
  out.notSent.sort(byRow);
  return out;
}

const BULK_FILES = [
  {key: "success", kind: "successfulResults", label: "successful-records"},
  {key: "failed", kind: "failedResults", label: "failed-records"},
  {key: "unprocessed", kind: "unprocessedRecords", label: "unprocessed-records"}
];

// Counts and result files of an ended job. A file that cannot be fetched is
// never read as "none": the job's own numbers are used and the file is named
// in fileErrors. A count nobody can tell is null.
async function bulkOutcome(job, sent, results) {
  const files = {};
  const errors = {};
  await Promise.all(BULK_FILES.map(async f => {
    try { files[f.key] = (await results(job.id, f.kind)) || ""; }
    catch (e) { errors[f.key] = e.message; }
  }));
  const count = key => key in files ? countCsvRecords(files[key]) : null;
  const processed = job.numberRecordsProcessed;
  const jobFailed = job.numberRecordsFailed;
  const failed = count("failed") == null ? (jobFailed == null ? null : jobFailed) : Math.max(count("failed"), jobFailed || 0);
  let ok = count("success");
  if (ok == null && processed != null && failed != null) ok = Math.max(0, processed - failed);
  let unprocessed = count("unprocessed");
  if (unprocessed == null && processed != null) unprocessed = Math.max(0, sent - processed);
  const counts = {success: ok, failed, unprocessed};
  return {
    files, ok, failed, unprocessed,
    // A file with nothing in it is not missed.
    fileErrors: BULK_FILES.filter(f => f.key in errors && counts[f.key] !== 0).map(f => ({key: f.key, label: f.label, message: errors[f.key]})),
    failureSample: files.failed ? parseCsv(files.failed).records.slice(0, 3).map(r => Object.values(r).join(", ").replace(/\s+/g, " ")) : []
  };
}

// deps: collections(operation, records, opts); bulk {create, upload, close,
// status, poll(id, onTick), results(id, kind), cancel}; journal {save, remove,
// adopt, release?}: what an unfinished run left behind, for when the panel is
// closed; onFinish(run, files) once per run; onFiles(run, files) when result
// files were fetched again; remember(run, files): the result to show after
// closing and reopening the panel; undo {before(run, spec, {signal,
// onProgress}), job(id, jobId), answered(run, successes), forget(id)}: keeps an
// undo copy (spec.undo).
export function createImportRuns({collections, bulk, journal, undo = null, onFinish = () => {}, onFiles = () => {}, remember = () => {}, settleMs = 2000}) {
  const state = {run: null, files: null};
  const subs = new Set();
  let stopper = null;
  let resuming = null;

  const notify = () => subs.forEach(f => f());
  const busy = () => !!state.run && state.run.status === "running";
  // "lost": the Bulk job goes on in Salesforce, so a second run must wait too.
  const active = () => busy() || (!!state.run && state.run.status === "lost");

  function patch(p) {
    state.run = {...state.run, ...p};
    if (active()) journal.save(state.run);
    notify();
  }

  function finish(p, files) {
    const run = state.run = {...state.run, inFlight: null, phase: "", ...p, finishedAt: Date.now()};
    state.files = files || null;
    stopper = null;
    // Kept a moment longer: if the panel is being closed right now, the next
    // one finds the result here.
    journal.save(run);
    const t = setTimeout(() => journal.remove(run.id), settleMs);
    if (t && t.unref) t.unref();
    remember(run, state.files);
    onFinish(run, state.files);
    notify();
  }

  const nothingImported = (status, error) => finish({status, error, nothing: true, result: null});

  // What is certain about a Data API run whose panel went away.
  const knownSoFar = (run) => {
    const unknown = run.inFlight ? run.inFlight.count : 0;
    const unknownRows = run.inFlight ? {from: run.inFlight.from, to: run.inFlight.to} : null;
    return {ok: run.ok, failed: run.failed, unknown, notSent: Math.max(0, run.total - run.ok - run.failed - unknown), total: run.total, unknownRows,
      lastRow: unknownRows ? unknownRows.to : run.lastRow || 1,
      created: run.operation === "upsert" ? run.created : null, failures: run.failures, stopReason: "", unknownMessage: ""};
  };

  async function runData(spec) {
    stopper = new AbortController();
    const r = await runDataImport(spec, {
      collections, signal: stopper.signal,
      // Journalled before the call: if the panel closes during it, exactly
      // these rows are the ones nobody knows about.
      onSending: send => patch({inFlight: {from: send[0].row.index + 2, to: send[send.length - 1].row.index + 2, count: send.length}}),
      onAnswer: ({done, lastRow, successes, failures}) => {
        if (state.run.undo) undo.answered(state.run, successes);
        patch({
          lastRow,
          progress: {done, total: spec.rows.length}, inFlight: null,
          ok: state.run.ok + successes.length, failed: state.run.failed + failures.length,
          created: state.run.created + successes.filter(s => s.created === true).length,
          failures: state.run.failures.concat(failures).slice(0, SAMPLE)
        });
      }
    });
    finish({
      status: "done",
      result: {ok: r.successes.length, failed: r.failures.length, unknown: r.unknown.length, notSent: r.notSent.length, total: state.run.total,
        created: spec.operation === "upsert" ? r.successes.filter(s => s.created === true).length : null,
        failures: r.failures.slice(0, SAMPLE), stopReason: r.stopReason, unknownMessage: r.unknownMessage}
    }, ffDataResultFiles({headers: spec.headers, records: spec.records, operation: spec.operation, lineEnding: spec.lineEnding,
      successes: r.successes, failures: r.failures, unknown: r.unknown, notSent: r.notSent}));
  }

  const jobPatch = (j) => ({job: {...state.run.job, state: j.state,
    processed: j.numberRecordsProcessed, failed: j.numberRecordsFailed,
    completedDate: ["JobComplete", "Failed", "Aborted"].includes(j.state) ? (j.systemModstamp || new Date().toISOString()) : undefined}});

  async function collect(job, extraFiles) {
    const o = await bulkOutcome(job, state.run.sent, bulk.results);
    return {
      result: {ok: o.ok, failed: o.failed, unprocessed: o.unprocessed, unknown: 0, notSent: state.run.blocked, total: state.run.total,
        fileErrors: o.fileErrors, failureSample: o.failureSample, failures: [], stopReason: "", created: null},
      files: {...extraFiles, ...o.files}
    };
  }

  // Watches the job (polling only; it runs in Salesforce) to its end.
  async function follow(extraFiles) {
    patch({status: "running", phase: "processing", error: ""});
    let job;
    try {
      job = await bulk.poll(state.run.job.id, j => patch(jobPatch(j)));
    } catch (e) {
      patch({status: "lost", error: e.message});
      return;
    }
    patch({...jobPatch(job), phase: "results"});
    const {result, files} = await collect(job, extraFiles);
    finish({status: job.state === "Failed" ? "error" : "done", error: job.state === "Failed" ? (job.errorMessage || "The Bulk job failed") : "", result}, files);
  }

  const openJobText = () => `Bulk job ${state.run.job.id} was created but never got to run. You can cancel it below.`;

  async function runBulk(spec) {
    const extraFiles = {notSent: ffDataResultFiles({headers: spec.headers, records: spec.records, lineEnding: spec.lineEnding, notSent: spec.blocked}).notSent};
    let job;
    try {
      job = await bulk.create({operation: spec.operation, object: spec.object,
        externalIdFieldName: spec.operation === "upsert" ? spec.externalId : null, lineEnding: spec.lineEnding});
    } catch (e) {
      nothingImported("error", `The Bulk job could not be created: ${e.message}`);
      return;
    }
    patch({job: {id: job.id, state: job.state, createdDate: job.createdDate || new Date().toISOString()}, phase: "uploading"});
    if (state.run.undo) {
      try {
        await undo.job(state.run.id, job.id);
      } catch (e) {
        nothingImported("error", `The undo copy could not be kept: ${e.message}. ${openJobText()}`);
        return;
      }
    }
    try {
      await bulk.upload(job.id, ffBuildBulkCsv(spec.rows, spec.targets, {operation: spec.operation, lineEnding: spec.lineEnding}));
    } catch (e) {
      nothingImported("error", `The file could not be uploaded: ${e.message}. ${openJobText()}`);
      return;
    }
    try {
      await bulk.close(job.id);
    } catch (e) {
      // The answer may be lost although the job started: ask the job.
      if (!await started(`The job could not be started: ${e.message}.`)) return;
    }
    await follow(extraFiles);
  }

  // False (and the run ended or "lost") unless the job left its upload state.
  async function started(why, status = "error") {
    let job;
    try {
      job = await bulk.status(state.run.job.id);
    } catch (e) {
      patch({status: "lost", error: e.message});
      return false;
    }
    if (job.state !== "Open") return true;
    nothingImported(status, `${why} ${openJobText()}`);
    return false;
  }

  // Copies the old values first. False (and nothing was sent) when it can't.
  async function keepUndo(spec) {
    const phase = state.run.phase;
    const stop = stopper = new AbortController();
    patch({phase: "copying"});
    try {
      await undo.before(state.run, spec, {signal: stop.signal, onProgress: (done, total) => patch({copied: {done, total}})});
    } catch (e) {
      nothingImported("error", stop.signal.aborted ? "Stopped while the undo copy was being made."
        : `The undo copy could not be made: ${e.message}. Untick "Keep an undo copy" to import without one.`);
      return false;
    }
    if (stop.signal.aborted) {
      undo.forget(state.run.id).catch(() => {});
      nothingImported("error", "Stopped before anything was sent.");
      return false;
    }
    stopper = null;
    patch({phase, undo: true});
    return true;
  }

  // spec: {mode, operation, object, externalId, batchSize, allowPartial,
  // lineEnding, fileName, headers, records, rows, blocked, targets, related?,
  // undo?, groups? + undoOf? (an undo of that run)}. The run
  // keeps its own copy of the setup: the form can change meanwhile.
  // False when a run is already active.
  function start(spec) {
    if (active()) return false;
    state.files = null;
    remember(null, null);
    state.run = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), startedAt: Date.now(), finishedAt: null,
      status: "running", phase: spec.mode === "bulk" ? "creating" : "sending", mode: spec.mode, operation: spec.operation, object: spec.object,
      fileName: spec.fileName || "", total: spec.rows.length + spec.blocked.length, sent: spec.rows.length,
      blocked: spec.blocked.length, blockedSample: spec.blocked.slice(0, 3).map(b => ({row: b.row, message: b.message})),
      progress: {done: 0, total: spec.rows.length}, ok: 0, failed: 0, created: 0, failures: [], inFlight: null, job: null, result: null, error: "",
      ...(spec.undoOf ? {undoOf: spec.undoOf, undoSkipped: spec.undoSkipped || 0} : {})
    };
    patch({});
    (async () => {
      if (undo && spec.undo && !await keepUndo(spec)) return;
      await (spec.mode === "bulk" ? runBulk(spec) : runData(spec));
    })().catch(e => {
      // Not expected; still never lose what is known.
      const bulkRun = state.run.mode === "bulk";
      if (bulkRun && state.run.job) patch({status: "lost", error: e.message});
      else finish({status: "error", error: e.message, result: bulkRun ? null : knownSoFar(state.run), nothing: bulkRun});
    });
    return true;
  }

  // Called when the Import tab opens. Picks up what a closed panel left: a Bulk
  // job is followed again by its id, a Data API run is reported as interrupted.
  // `last`: the finished run remembered from before the panel was closed.
  function resume(last) {
    if (state.run) return Promise.resolve();
    if (!resuming) resuming = pickUp(last).finally(() => { resuming = null; });
    return resuming;
  }

  async function pickUp(last) {
    let left = null;
    try { left = await journal.adopt(); } catch (e) { /* storage blocked: nothing to pick up */ }
    if (state.run) {
      if (left && journal.release) journal.release(left.id);
      return;
    }
    if (!left) {
      if (last && last.run) { state.run = last.run; state.files = last.files || null; notify(); }
      return;
    }
    state.run = left;
    if (left.status !== "running" && left.status !== "lost") { // ended while the panel was closing
      remember(left, null);
      journal.remove(left.id);
      notify();
    } else if (left.mode !== "bulk") {
      finish({status: "interrupted", result: knownSoFar(left)});
    } else if (!left.job) {
      nothingImported("interrupted", "The panel was closed before the Bulk job was created.");
    } else {
      state.run = {...left, status: "running"};
      notify();
      if (left.phase === "uploading" && !await started("The panel was closed before the whole file was handed to Salesforce.", "interrupted")) return;
      follow().catch(e => patch({status: "lost", error: e.message}));
    }
  }

  return {
    get: () => state,
    subscribe(f) { subs.add(f); return () => { subs.delete(f); }; },
    busy, active, start, resume,
    stop() { if (stopper) stopper.abort(); },
    checkAgain() {
      if (state.run && state.run.status === "lost") follow().catch(e => patch({status: "lost", error: e.message}));
    },
    // Aborts the job in Salesforce. A run that is watching it sees it end.
    async cancelJob() {
      const run = state.run;
      if (!run || !run.job) return;
      await bulk.cancel(run.job.id);
      if (state.run && state.run.id === run.id) {
        patch({job: {...state.run.job, state: "Aborted"}});
        if (!active()) remember(state.run, state.files);
      }
    },
    // Result files again (one failed to download, or the panel was reopened).
    async refetchFiles() {
      const run = state.run;
      if (!run || !run.job || active()) return;
      const job = await bulk.status(run.job.id);
      const {result, files} = await collect(job, state.files);
      if (state.run !== run) return;
      state.run = {...run, result};
      state.files = files;
      remember(state.run, files);
      onFiles(state.run, files);
      notify();
    },
    // Clears a finished result, or stops watching a job that can't be reached.
    dismiss() {
      if (!state.run || busy()) return;
      journal.remove(state.run.id);
      state.run = null;
      state.files = null;
      remember(null, null);
      notify();
    }
  };
}

const rowsText = ({from, to}) => from === to ? `Row ${from}` : `Rows ${from}–${to}`;
const CHECK_FIRST = "Salesforce may have saved them. Check these records in Salesforce before you import them again, or you may create duplicates.";

// What the screen says about a run: {kind: ok|warn|error, text, details}.
// Null while it is still running.
export function ffRunSummary(run) {
  if (!run || run.status === "running") return null;
  const jobText = run.job ? ` · job ${run.job.id}` : "";
  if (run.status === "lost") {
    return {kind: "warn", text: `Lost contact with Bulk job ${run.job.id}`, details: [run.error,
      "The job may still be running in Salesforce: do not import the file again. Check again here, or look under Setup → Bulk Data Load Jobs."]};
  }
  const undoing = !!run.undoOf;
  const restoring = run.operation === "undelete"; // from the Recycle Bin
  if (run.nothing || !run.result) {
    return undoing || restoring ? {kind: "error", text: `Not ${undoing ? "undone" : "restored"}: ${run.object}`, details: [run.error, "Nothing was changed."]}
      : {kind: "error", text: `Not imported: ${run.object}${jobText}`, details: [run.error, "Nothing was imported."]};
  }

  const r = run.result;
  const details = [];
  const interrupted = run.status === "interrupted";
  const parts = [
    `${undoing ? "Undone" : restoring ? "Restored" : "Imported"} ${r.ok == null ? "(number unknown)" : num(r.ok)}/${num(r.total)}`,
    r.failed == null ? "number of failed rows unknown" : `${num(r.failed)} failed`
  ];
  if (r.unknown) parts.push(`${num(r.unknown)} outcome unknown`);
  if (r.unprocessed) parts.push(`${num(r.unprocessed)} not processed`);
  if (r.notSent) parts.push(`${num(r.notSent)} not sent`);
  let text = (interrupted ? `${undoing ? "Undo" : restoring ? "Restore" : "Import"} interrupted. ` : "") + `${parts[0]} — ${parts.slice(1).join(" · ")}${jobText}`;
  if (r.created != null && r.ok != null) text += ` · ${num(r.created)} created, ${num(r.ok - r.created)} updated`;

  if (run.status === "error" && run.error) details.push(run.job ? `The Bulk job failed: ${run.error}` : run.error);
  if (run.job && run.job.state === "Aborted") details.push("The Bulk job was cancelled. Rows it had already processed stay changed.");
  if (undoing) {
    if (interrupted) details.push("The panel was closed during the undo, which stopped it.");
    if (r.stopReason === "user") details.push("Stopped by you.");
    if (r.unknown) details.push(`${num(r.unknown)} record(s) were sent, but the answer never arrived.`);
    if (run.undoSkipped) details.push(`${num(run.undoSkipped)} record(s) that changed after the import, or may have, were left as they are.`);
    if (r.failed || r.unknown || r.notSent) details.push("Undo the import again to finish: records already put back are skipped.");
  } else if (restoring) {
    if (interrupted) details.push("The panel was closed during the restore, which stopped it.");
    if (r.stopReason === "user") details.push("Stopped by you. Records already restored stay restored.");
    if (r.unknown) details.push(`${num(r.unknown)} record(s) were sent, but the answer never arrived. Restoring them again is safe: one that is back is reported as not in the Recycle Bin.`);
  } else if (interrupted) {
    details.push(`The panel was closed during this Data API import${run.fileName ? ` of ${run.fileName}` : ""}, which stopped it.`);
    if (r.unknown) details.push(`${num(r.unknown)} row(s) had been sent without an answer (${rowsText(r.unknownRows).toLowerCase()} of the file). ${CHECK_FIRST}`);
  } else if (r.unknown) {
    details.push(`${num(r.unknown)} row(s) were sent, but the answer never arrived (${r.unknownMessage}). ${CHECK_FIRST} The import stopped there.`);
  }
  if (r.stopReason === "user" && !undoing && !restoring) details.push("Stopped by you. Rows already sent stay changed.");
  if (r.stopReason === "partial") {
    details.push("Stopped early: Allow partial success is off, so the call that had a failure was rolled back and nothing after it was sent. " +
      "Calls completed before it stay saved.");
  }
  if (run.blocked) {
    details.push(`${num(run.blocked)} row(s) were held back — ${run.blockedSample.map(b => `row ${b.row}: ${b.message}`).join("; ")}` +
      (run.blocked > run.blockedSample.length ? "; …" : ""));
  }
  const stopped = (r.notSent || 0) - (run.blocked || 0);
  if (stopped > 0 && !undoing && !restoring) details.push(`${num(stopped)} row(s) were not sent${interrupted ? `: everything after row ${r.lastRow} of the file` : ""}.`);
  for (const f of r.fileErrors || []) details.push(`The ${f.label} file could not be fetched (${f.message}). The count comes from the job itself.`);
  if (r.failures && r.failures.length) details.push("First errors: " + r.failures.slice(0, 3).map(f => (undoing || restoring ? "" : `row ${f.row}: `) + f.message).join("; "));
  if (r.failureSample && r.failureSample.length) details.push("Failed rows: " + r.failureSample.slice(0, 2).join(" | "));

  const bad = interrupted || run.status === "error" || r.unknown > 0;
  const warn = r.failed !== 0 || r.ok == null || r.notSent > 0 || r.unprocessed > 0 || (r.fileErrors || []).length > 0 || (run.job && run.job.state === "Aborted");
  return {kind: bad ? "error" : warn ? "warn" : "ok", text, details};
}
