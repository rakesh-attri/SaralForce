// Import runs outlive the Import tab. This module lives as long as the panel's
// page, so a run continues while other tools are open and its progress and
// results are there on return (same idea as release-state.js). The logic is in
// shared/import-run.js; here it meets Salesforce, storage and the panel.
import {sf, sfConn} from "../../inspector.js";
import {postToParent} from "../../core/messaging.js";
import {createImportRuns} from "../shared/import-run.js";
import {createImportUndo} from "../shared/import-undo.js";
import {undoStore} from "../shared/import-undo-store.js";
import {queryAll} from "../shared/query.js";
import {deletedState, undelete} from "../shared/undelete.js";
import {ffBulkIngestCreate, ffBulkIngestUpload, ffBulkIngestClose, ffBulkIngestStatus, ffBulkIngestResults, ffBulkJobCancel, ffBulkPoll} from "../shared/bulk-api.js";
import {ffLoadJson, ffSaveJson, ffGetSession, ffSetSession} from "../shared/session-state.js";

// ── Journal: the unfinished run, in case the panel is closed ──
// Counters, the job id and the first error messages, never the rows; removed
// when the run ends. Each run holds a Web Lock
// while its panel is open, so a second Salesforce tab does not take a run that
// is still going for one that was cut off.
const PREFIX = "ff_import_run:";
const keyOf = id => `${PREFIX}${id}@${sfConn.instanceHostname || "default"}`;
const held = new Map(); // run id → release()

function hold(id) {
  if (held.has(id) || !globalThis.navigator || !navigator.locks) return Promise.resolve(true);
  return new Promise(resolve => {
    navigator.locks.request(PREFIX + id, {ifAvailable: true}, lock => {
      if (!lock) { resolve(false); return undefined; }
      return new Promise(release => { held.set(id, release); resolve(true); });
    }).catch(() => resolve(true));
  });
}

function release(id) {
  const free = held.get(id);
  held.delete(id);
  if (free) free();
}

const journal = {
  save(run) {
    hold(run.id);
    try { localStorage.setItem(keyOf(run.id), JSON.stringify(run)); } catch (e) { /* storage full or blocked */ }
  },
  remove(id) {
    try { localStorage.removeItem(keyOf(id)); } catch (e) { /* storage blocked */ }
    release(id);
  },
  release,
  async adopt() {
    const host = "@" + (sfConn.instanceHostname || "default");
    const left = Object.keys(localStorage).filter(k => k.startsWith(PREFIX) && k.endsWith(host)).map(k => {
      try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; }
    }).filter(r => r && r.id).sort((a, b) => b.startedAt - a.startedAt);
    for (const run of left) if (await hold(run.id)) return run;
    return null;
  }
};

// Is this run still going, here or in another Salesforce tab? Each panel holds
// its run's lock until the run has ended.
async function runIsLive(id) {
  const {run} = importRuns.get();
  if (run && run.id === id) return importRuns.active();
  if (!globalThis.navigator || !navigator.locks) return false;
  return (await navigator.locks.query()).held.some(l => l.name === PREFIX + id);
}

// ── Undo copies ──
// The org's Id is the first part of the session Id: a refreshed sandbox keeps
// its address but is another org, and its copies must not be mixed up.
export const importUndo = createImportUndo({
  retrieve: (object, ids, fields) => sf.retrieve(object, ids, fields),
  query: soql => queryAll(soql),
  deleted: deletedState,
  store: undoStore,
  isLive: runIsLive,
  // One tab at a time finishes a copy; the other one is told to wait.
  exclusive: (id, f) => (globalThis.navigator && navigator.locks
    ? navigator.locks.request("ff_import_undo:" + id, {ifAvailable: true}, lock => (lock ? f() : undefined)) : f()),
  async bulkJob(id) {
    const {state} = await ffBulkIngestStatus(id);
    const ended = ["JobComplete", "Failed", "Aborted"].includes(state);
    return {state, success: ended ? (await ffBulkIngestResults(id, "successfulResults")) || "" : null};
  },
  org: () => ({id: String(sfConn.sessionId || "").split("!")[0].slice(0, 15), host: sfConn.instanceHostname || ""})
});

export const importRuns = createImportRuns({
  undo: importUndo,
  collections: (operation, records, opts) => (operation === "undelete" ? undelete(records, opts) : sf.collections(operation, records, opts)),
  bulk: {
    create: ffBulkIngestCreate,
    upload: ffBulkIngestUpload,
    close: ffBulkIngestClose,
    status: ffBulkIngestStatus,
    results: ffBulkIngestResults,
    cancel: id => ffBulkJobCancel(id, "ingest"),
    poll: (id, onTick) => ffBulkPoll(ffBulkIngestStatus, id, {onTick})
  },
  journal,
  // Kept with the panel's other state, so minimize / maximize brings it back.
  remember(run, files) {
    ffSetSession("import", "lastRun", run);
    ffSetSession("import", "runFiles", files);
  },
  onFiles(run, files) {
    if (run.undo) importUndo.after(run, files).catch(() => {});
  },
  onFinish(run, files) {
    if (run.undoOf) importUndo.undone(run).catch(() => {});
    else if (run.undo) importUndo.after(run, files).catch(() => {});
    const r = run.result || {ok: 0, failed: 0};
    const entry = {objectApi: run.object, operation: run.operation, apiMode: run.mode, rows: run.total, total: run.total, ts: Date.now(),
      ok: r.ok, failed: r.failed, unknown: r.unknown || 0, notSent: run.nothing ? run.total : r.notSent || 0,
      ...(run.status === "interrupted" ? {interrupted: true} : {}), ...(run.job ? {jobId: run.job.id} : {})};
    ffSaveJson("ff_import_history", [entry, ...ffLoadJson("ff_import_history", [])].slice(0, 15));
  }
});

// ── Closing the panel stops a Data API run (and a Bulk upload) ──
// Once a Bulk job runs in Salesforce the panel may be closed.
export function importNeedsPanel(run) {
  return !!run && run.status === "running" && (run.mode !== "bulk" || ["copying", "creating", "uploading"].includes(run.phase));
}
const CLOSE_WARNING = "An import is still being sent to Salesforce. Closing SaralForce or leaving this page stops it part-way: rows already sent stay changed.\n\nClose anyway?";
const onLeave = e => { e.preventDefault(); e.returnValue = CLOSE_WARNING; };
let warning = false;
importRuns.subscribe(() => {
  const need = importNeedsPanel(importRuns.get().run);
  if (need === warning || typeof window === "undefined") return;
  warning = need;
  if (need) window.addEventListener("beforeunload", onLeave);
  else window.removeEventListener("beforeunload", onLeave);
  // Removing the sidebar raises no beforeunload: button.js asks instead.
  postToParent({type: "sfoc-busy", text: need ? CLOSE_WARNING : ""});
});

export function useImportRun() {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => {
    const off = importRuns.subscribe(force);
    importRuns.resume({run: ffGetSession("import", "lastRun"), files: ffGetSession("import", "runFiles")});
    force(); // anything that changed between render and subscribe
    return off;
  }, []);
  return importRuns.get();
}

// The imports of this org that can be undone, newest first.
export function useUndoEntries() {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => {
    const off = importUndo.subscribe(force);
    importUndo.load();
    return off;
  }, []);
  return importUndo.get();
}
