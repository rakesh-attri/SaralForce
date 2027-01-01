// Undo an import. Before anything is sent, the old values of the records it
// will change are copied; the Ids it saves and creates are noted as they come
// back; and when it ends the same records are read once more. Undo then puts
// back only what the import changed and deletes only what it created, and a
// record that was changed again after the import is recognised by comparing
// values read the same way from the same API: no clocks, no formats to guess.
// Salesforce and storage are passed in, so this is unit-tested;
// tabs/import-state.js wires the real ones.
import {escapeSoqlString} from "../../core/soql.js";
import {parseCsv} from "../../core/csv.js";
import {isSfId} from "../../core/sf-id.js";

// Rows an undo copy is kept for. An upsert is matched by query, 200 at a time.
export const UNDO_LIMITS = {insert: 50000, update: 50000, upsert: 10000, delete: 50000};
export const UNDO_KEEP_RUNS = 5; // per org
export const UNDO_KEEP_MS = 7 * 86400e3;

const READ_SIZE = 2000; // sObject Collections retrieve
const id15 = id => String(id || "").slice(0, 15);
const uniqueIds = ids => [...new Map(ids.filter(isSfId).map(id => [id15(id), id])).values()];

// Why no undo copy can be kept for this import, or "".
export function undoUnavailable(operation, rowCount) {
  const max = UNDO_LIMITS[operation];
  if (!max) return "Hard Delete skips the Recycle Bin: it can't be undone.";
  return rowCount > max ? `More than ${max.toLocaleString()} rows: no undo copy is kept.` : "";
}

// What to copy: the fields this import sets, as fields of the record itself (a
// related external Id sets its lookup). stamp tells whether a created record
// was edited later.
export function undoSpec({targets, fields, externalId, operation}) {
  const byName = new Map((fields || []).map(f => [f.name, f]));
  // A delete needs no copy: the Recycle Bin has the records.
  if (operation === "delete") return {fields: [], stamp: "", externalType: ""};
  const copy = new Set();
  for (const t of targets || []) {
    const f = byName.get(t);
    if (!f || f.updateable === false || f.calculated) continue;
    const name = f.related ? f.related.lookup : f.name;
    if (name !== "Id" && !(operation === "upsert" && name === externalId)) copy.add(name);
  }
  const ext = byName.get(externalId);
  return {
    fields: [...copy],
    stamp: ["SystemModstamp", "LastModifiedDate"].find(n => byName.has(n)) || "",
    externalType: ext ? String(ext.type).toLowerCase() : ""
  };
}

const NUMERIC = new Set(["int", "double", "currency", "percent", "long"]);

// Queries that find the records an upsert will match, short enough for a URL.
export function upsertQueries(object, fields, externalId, externalType, values, {max = 200, chars = 6000} = {}) {
  const quote = v => (NUMERIC.has(externalType) ? v : `'${escapeSoqlString(v)}'`);
  const out = [];
  let list = [];
  let length = 0;
  const flush = () => {
    if (list.length) out.push(`SELECT Id${fields.map(f => ", " + f).join("")} FROM ${object} WHERE ${externalId} IN (${list.join(",")})`);
    list = [];
    length = 0;
  };
  for (const v of new Set(values)) {
    const q = quote(v);
    const n = encodeURIComponent(q).length + 3;
    if (list.length >= max || length + n > chars) flush();
    list.push(q);
    length += n;
  }
  flush();
  return out;
}

const equal = (a, b) => JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b);

// Which copies to delete: older than UNDO_KEEP_MS, or beyond the newest
// UNDO_KEEP_RUNS of their org. Returns Ids.
export function surplusCopies(entries, now = Date.now()) {
  const kept = new Map();
  return [...entries].sort((a, b) => b.startedAt - a.startedAt).filter(e => {
    const org = `${e.org}@${e.host}`;
    const n = (kept.get(org) || 0) + 1;
    if (now - e.startedAt > UNDO_KEEP_MS || n > UNDO_KEEP_RUNS) return true;
    kept.set(org, n);
    return false;
  }).map(e => e.id);
}

// For every org, whichever is open. Also run by the service worker, so the
// copies go in time when Import is never opened again. browserRestarted: also
// those whose key was only in memory; nothing can open them now.
export async function cleanUndoCopies(store, now = Date.now(), {browserRestarted = false} = {}) {
  const all = await store.list();
  const gone = new Set(surplusCopies(all, now));
  // The mark can be out of date (a PIN was set while the import ran), so the
  // rows themselves decide.
  if (browserRestarted) for (const e of all) if (e.sessionOnly && await store.needsOldSession(e.id)) gone.add(e.id);
  for (const id of gone) await store.remove(id);
}

// What undoing does, given the values before the import, right after it, and
// now. before / after: Map(id15 → {Id, field…}); created: Ids; stamps: Map(id15
// → stamp right after the import) or null when that was never read; now: Map
// (id15 → {…, [stamp]}), without the records that are gone. saved: Set(id15)
// Salesforce confirmed. A record it did not confirm is not the import's to
// undo; with unsure (some rows never got an answer) it may be, so it is listed
// but marked.
export function planUndo({fields, stamp, before, after, saved, unsure = false, created, stamps, now}) {
  const plan = {restore: [], remove: [], gone: 0, already: 0, untouched: 0};
  for (const [key, old] of before) {
    const confirmed = saved.has(key);
    if (!confirmed && !unsure) continue;
    const cur = now.get(key);
    const then = after ? after.get(key) : null;
    // Never read after the import: the values now are the best there is.
    const written = then || cur;
    if (!cur) { if (confirmed) plan.gone++; continue; }
    const changed = fields.filter(f => !equal(old[f], written[f]));
    if (!changed.length) { plan.untouched++; continue; }
    const back = changed.filter(f => !equal(old[f], cur[f]));
    if (!back.length) { plan.already++; continue; }
    const changedSince = back.some(f => !equal(written[f], cur[f]));
    plan.restore.push({
      id: old.Id,
      values: Object.fromEntries(back.map(f => [f, old[f] == null ? null : old[f]])),
      changedSince, ...(confirmed ? {} : {unsure: true})
    });
  }
  for (const id of created) {
    const cur = now.get(id15(id));
    if (!cur) { plan.gone++; continue; }
    const s = stamps && stamps.get(id15(id));
    plan.remove.push({id, changedSince: !!(stamp && s && !equal(s, cur[stamp]))});
  }
  const all = [...plan.restore, ...plan.remove];
  plan.changedSince = all.filter(r => r.changedSince).length;
  plan.unsure = all.filter(r => r.unsure && !r.changedSince).length;
  plan.total = all.length;
  return plan;
}

// The same for a delete: what is still in the Recycle Bin comes back.
// state: see deletedState in undelete.js.
export function planUndelete(ids, state) {
  const plan = {restore: [], remove: [], undelete: [], gone: 0, already: 0, untouched: 0, changedSince: 0, unsure: 0};
  for (const id of ids) {
    const inBin = state.get(id15(id));
    if (inBin) plan.undelete.push({id});
    else if (inBin === false) plan.already++;
    else plan.gone++;
  }
  plan.total = plan.undelete.length;
  return plan;
}

// Left alone unless the user asks for it.
export const heldBack = r => !!(r.changedSince || r.unsure);

// The plan as a run for the import engine: values are put back first, then
// created records are deleted. null when nothing is left to do.
export function undoRun(entry, plan, {includeChanged = false} = {}) {
  const pick = list => list.filter(r => includeChanged || !heldBack(r));
  const restore = pick(plan.restore);
  const remove = pick(plan.remove);
  const undelete = plan.undelete || [];
  if (!restore.length && !remove.length && !undelete.length) return null;
  const records = [];
  const row = (id, what, body) => {
    records.push({Id: id, Undo: what});
    return {index: records.length - 1, body, idVal: id, extVal: null, hasValue: true};
  };
  const groups = [
    {operation: "update", rows: restore.map(r => row(r.id, "Old values put back", r.values))},
    {operation: "delete", rows: remove.map(r => row(r.id, "Created record deleted", {}))},
    {operation: "undelete", rows: undelete.map(r => row(r.id, "Deleted record restored", {}))}
  ].filter(g => g.rows.length);
  return {
    mode: "data", operation: "undo", undoOf: entry.id, undoSkipped: plan.total - records.length,
    object: entry.object, externalId: "", batchSize: 200, allowPartial: true, lineEnding: "\r\n",
    fileName: entry.fileName || "", headers: ["Id", "Undo"], records, rows: groups.flatMap(g => g.rows), blocked: [], groups, targets: []
  };
}

// The user said yes to the plan `shown`. Time has passed, so it is made once
// more (load) and must still be the same. cancelled() is asked last, right
// before start(run): closing the plan during the check stops the undo.
// → {cancelled} | {started} | {plan, note?}
export async function confirmUndo({shown, load, includeChanged, cancelled, start}) {
  const sign = p => JSON.stringify([...p.restore, ...p.remove, ...(p.undelete || [])].map(r => [r.id, heldBack(r), r.values]));
  const fresh = await load(); // undefined: the PIN was asked for and not given
  if (!fresh || cancelled()) return {cancelled: true};
  if (sign(fresh) !== sign(shown)) return {plan: fresh, note: "Some of these records changed while this was open. Check the numbers again."};
  const run = undoRun(fresh.entry, fresh, {includeChanged});
  if (!run) return {plan: fresh};
  return start(run) ? {started: true} : {plan: fresh, note: "Another import is still running. Wait for it to finish."};
}

const STILL_RUNNING = "This import is still running, here or in another Salesforce tab. Wait until it has ended.";

// retrieve(object, ids, fields) → records or null each, in any order;
// query(soql) → records. deleted(object, ids) → what is in the Recycle Bin. store: {put(entry), list(), remove(id),
// addRows(id, kind, rows) → {sessionOnly}, rows(id, kind), ids(id, kind)}; rows
// with record values may need the PIN to read back, their Ids never do. org(): {id, host} of the open org.
// isLive(id): is that run still going, here or in another tab? exclusive(id,
// f): runs f unless another tab is already finishing that copy. bulkJob(id) →
// {state, success?}: a Bulk job and, once it ended, its successful-records file.
export function createImportUndo({retrieve, query, deleted = async () => new Map(), store, org, isLive = async () => false, exclusive = (id, f) => f(), bulkJob, now = () => Date.now()}) {
  let entries = [];
  let version = 0; // of `entries`, so a slow re-read never brings back old ones
  const subs = new Set();
  const writes = new Map(); // run id → {last: promise, failed: bool}, notes being written
  const working = new Map(); // run id → promise, copies being finished here
  const notify = () => subs.forEach(f => f());
  const ours = e => e.org === org().id && e.host === org().host;
  const find = async id => (await store.list()).find(e => e.id === id);

  async function refresh() {
    await cleanUndoCopies(store, now());
    for (let i = 0; i < 3; i++) {
      const at = version;
      const list = (await store.list()).filter(ours).sort((a, b) => b.startedAt - a.startedAt);
      if (at !== version) continue;
      entries = list;
      notify();
      return;
    }
  }

  async function read(object, ids, fields, {signal, onProgress} = {}) {
    const found = new Map();
    for (let i = 0; i < ids.length; i += READ_SIZE) {
      if (signal && signal.aborted) throw new Error("Stopped");
      const part = ids.slice(i, i + READ_SIZE);
      for (const r of (await retrieve(object, part, fields)) || []) if (r && r.Id) found.set(id15(r.Id), r);
      if (onProgress) onProgress(Math.min(i + part.length, ids.length), ids.length);
    }
    return found;
  }

  const slim = (r, fields) => [r.Id, ...fields.map(f => (r[f] === undefined ? null : r[f]))];
  const wide = (rows, fields) => new Map(rows.map(a => [id15(a[0]), Object.fromEntries([["Id", a[0]], ...fields.map((f, i) => [f, a[i + 1]])])]));
  const idsOf = (id, kind) => store.ids(id, kind);

  async function setEntry(e) {
    await store.put(e);
    version++;
    entries = [e, ...entries.filter(x => x.id !== e.id)].sort((a, b) => b.startedAt - a.startedAt);
    notify();
  }

  // Copies the old values. Throws when it can't: then nothing may be sent.
  async function before(run, spec, {signal, onProgress} = {}) {
    const u = spec.undo;
    const entry = {id: run.id, org: org().id, host: org().host, object: run.object, operation: run.operation, mode: run.mode, fileName: run.fileName,
      startedAt: run.startedAt, total: run.total, fields: u.fields, stamp: u.stamp, state: "running", counts: {restore: 0, remove: 0}};
    try {
      let old = new Map();
      if (run.operation === "update" || (run.operation === "upsert" && spec.externalId === "Id")) {
        old = await read(run.object, uniqueIds(spec.rows.map(r => r.idVal)), ["Id", ...u.fields], {signal, onProgress});
      } else if (run.operation === "upsert") {
        const queries = upsertQueries(run.object, u.fields, spec.externalId, u.externalType, spec.rows.map(r => r.extVal).filter(Boolean));
        for (let i = 0; i < queries.length; i++) {
          if (signal && signal.aborted) throw new Error("Stopped");
          for (const r of await query(queries[i])) old.set(id15(r.Id), r);
          if (onProgress) onProgress(i + 1, queries.length);
        }
      }
      entry.counts.restore = old.size;
      await store.put(entry);
      if (old.size) {
        const {sessionOnly} = (await store.addRows(run.id, "before", [...old.values()].map(r => slim(r, u.fields)))) || {};
        if (sessionOnly) entry.sessionOnly = true;
      }
    } catch (e) {
      await store.remove(run.id).catch(() => {});
      throw e;
    }
    await setEntry(entry);
    await refresh().catch(() => {}); // makes room: the oldest copy goes now, not next time
  }

  // The Bulk job that does the work. Noted before the file is handed over, so
  // the copy can be finished later from the job alone. Throws when it can't.
  async function job(runId, jobId) {
    const entry = await find(runId);
    if (!entry) throw new Error("the copy is gone");
    await setEntry({...entry, job: jobId});
  }

  // Rows Salesforce just confirmed ({id, created?}). Written as they come, so
  // they survive a closed panel.
  function answered(run, successes) {
    const made = s => run.operation === "insert" || s.created === true;
    const w = writes.get(run.id) || {last: Promise.resolve(), failed: false};
    writes.set(run.id, w);
    for (const [kind, list] of [["created", successes.filter(made)], ["saved", successes.filter(s => !made(s))]]) {
      if (list.length) w.last = w.last.then(() => store.addRows(run.id, kind, list.map(s => [s.id]))).catch(() => { w.failed = true; });
    }
  }

  // One finisher per copy at a time, in this tab and across tabs.
  function work(id, f) {
    const p = (working.get(id) || Promise.resolve()).then(() => exclusive(id, f));
    const mine = p.catch(() => {}).then(() => { if (working.get(id) === mine) working.delete(id); });
    working.set(id, mine);
    return p;
  }

  // Notes what the import saved and created (Bulk: from the result file) and
  // reads its records as it left them. unknown: rows without an answer, null
  // when nobody can tell. late: read some time after the import's end.
  async function complete(entry, {success, unknown, late, finishedAt}) {
    const w = writes.get(entry.id);
    if (w) await w.last;
    writes.delete(entry.id);
    const notes = [];
    if (w && w.failed) notes.push("Not every saved record could be noted (the browser's storage is full), so the undo may be incomplete.");
    const created = await idsOf(entry.id, "created");
    const saved = await idsOf(entry.id, "saved");
    const bulk = entry.mode === "bulk";
    if (bulk && success != null) {
      const known = new Set([...created, ...saved].map(id15));
      const more = parseCsv(success).records.filter(r => isSfId(r.sf__Id) && !known.has(id15(r.sf__Id)));
      for (const [kind, list, test] of [["created", created, true], ["saved", saved, false]]) {
        const ids = more.filter(r => (entry.operation === "insert" || String(r.sf__Created).toLowerCase() === "true") === test).map(r => r.sf__Id);
        if (ids.length) await store.addRows(entry.id, kind, ids.map(id => [id]));
        list.push(...ids);
      }
    } else if (bulk) notes.push("The list of saved records could not be fetched, so this undo is incomplete. Get result files first, then undo.");
    const deleting = entry.operation === "delete";
    if (deleting) {
      if (unknown !== 0) notes.push(`${unknown ? `${unknown} row(s) had no answer from Salesforce` : "This delete was cut off"}. Records it deleted without an answer are not listed here: look in the Recycle Bin.`);
    } else if (unknown && entry.operation !== "update") notes.push(`${unknown} row(s) had no answer from Salesforce. If they were created, an undo can't find them.`);
    else if (unknown == null && entry.operation !== "update") notes.push("This import was cut off. Records created by the last rows sent may be missing here.");

    const old = [...new Map((await idsOf(entry.id, "before")).map(id => [id15(id), id])).values()];
    const unsure = unknown !== 0 || (bulk && success == null) || !!(w && w.failed);
    const savedSet = new Set(saved.map(id15));
    const mine = old.filter(id => unsure || savedSet.has(id15(id)));
    if (!mine.length && !created.length && !notes.length && !(deleting && saved.length)) { await forget(entry.id); return; }

    // Again (its result files were fetched later): only what is new is read. The
    // first copy must stay, or edits made since would look like the import's.
    const again = entry.state === "ready";
    const next = {...entry, state: "ready", finishedAt: entry.finishedAt || finishedAt || now(), counts: {restore: mine.length, remove: created.length, ...(deleting ? {undelete: saved.length} : {})},
      note: notes.join(" "), unsure, late: again ? entry.late : !!late};
    try {
      const seenIds = new Set((await idsOf(entry.id, "after")).map(id15));
      const stamped = new Set((await idsOf(entry.id, "stamps")).map(id15));
      const seen = again && entry.compared ? new Map() : await read(entry.object, mine.filter(id => !seenIds.has(id15(id))), ["Id", ...entry.fields]);
      const stamps = entry.stamp ? await read(entry.object, created.filter(id => !stamped.has(id15(id))), ["Id", entry.stamp]) : new Map();
      await store.addRows(entry.id, "after", [...seen.values()].map(x => slim(x, entry.fields)));
      await store.addRows(entry.id, "stamps", [...stamps.values()].map(x => [x.Id, x[entry.stamp]]));
      if (!again) next.compared = true;
    } catch (e) {
      if (!again) next.compared = false;
    }
    await setEntry(next);
  }

  // The import ended in this panel.
  const after = (run, files) => work(run.id, async () => {
    const entry = await find(run.id);
    if (!entry) return;
    if (run.nothing) { await forget(run.id); return; }
    await complete(entry, {success: files ? files.success : null, unknown: (run.result || {}).unknown || 0, late: run.status === "interrupted", finishedAt: run.finishedAt});
  });

  // Finishes a copy whose panel was closed (or that lost its Bulk job) before
  // it could. Throws, in words for the user, when that isn't possible yet.
  // → the entry, or undefined when there is nothing to undo.
  async function settle(id) {
    if (working.has(id)) await working.get(id);
    const entry = await find(id);
    if (!entry || entry.state === "ready") return entry;
    if (await isLive(id)) throw new Error(STILL_RUNNING);
    await work(id, async () => {
      const e = await find(id);
      if (!e || e.state === "ready") return;
      let success = null;
      if (e.mode === "bulk") {
        const j = e.job ? await bulkJob(e.job) : {state: "Open"};
        if (j.state === "Open") { await forget(id); return; } // the file was never handed over
        if (!["JobComplete", "Failed", "Aborted"].includes(j.state)) throw new Error("The Bulk job is still running in Salesforce. Undo the import when it has ended.");
        success = j.success;
      }
      await complete(e, {success, unknown: e.mode === "bulk" ? 0 : null, late: true});
    });
    const done = await find(id);
    if (done && done.state !== "ready") throw new Error("Another Salesforce tab is still finishing this import. Try again in a moment.");
    return done;
  }

  async function plan(id, opts) {
    const kept = await find(id);
    if (kept && !ours(kept)) throw new Error("This import was made in another org.");
    const entry = await settle(id);
    if (!entry) throw new Error("This undo copy is no longer kept: there is nothing to undo.");
    if (entry.operation === "delete") {
      const ids = uniqueIds(await idsOf(id, "saved"));
      return {entry, ...planUndelete(ids, await deleted(entry.object, ids, opts)), uncertain: false};
    }
    const beforeRows = wide(await store.rows(id, "before"), entry.fields);
    const createdIds = await idsOf(id, "created");
    const saved = new Set((await idsOf(id, "saved")).map(id15));
    const afterRows = entry.compared ? wide(await store.rows(id, "after"), entry.fields) : null;
    const stamps = entry.compared ? new Map((await store.rows(id, "stamps")).map(a => [id15(a[0]), a[1]])) : null;
    const cur = await read(entry.object, [...beforeRows].filter(([k]) => entry.unsure || saved.has(k)).map(([, o]) => o.Id), ["Id", ...entry.fields], opts);
    const made = await read(entry.object, createdIds, ["Id", ...(entry.stamp ? [entry.stamp] : [])], opts);
    for (const [k, r] of made) if (!cur.has(k)) cur.set(k, r);
    return {entry, ...planUndo({fields: entry.fields, stamp: entry.stamp, before: beforeRows, after: afterRows, saved, unsure: entry.unsure, created: createdIds, stamps, now: cur}),
      uncertain: !entry.compared || !!entry.late};
  }

  async function forget(id) {
    await store.remove(id);
    version++;
    entries = entries.filter(e => e.id !== id);
    notify();
  }

  // The user's Forget: not while the import still writes to its copy.
  async function discard(id) {
    if (working.has(id) || await isLive(id)) throw new Error(STILL_RUNNING);
    await forget(id);
  }

  // An undo that finished with nothing left over needs its copy no more.
  async function undone(run) {
    const r = run.result;
    if (r && !r.failed && !r.unknown && !r.notSent && !run.undoSkipped && run.status === "done") await forget(run.undoOf);
  }

  return {
    get: () => entries,
    subscribe(f) { subs.add(f); return () => { subs.delete(f); }; },
    // Each time Import is opened: another tab may have changed the list. Copies
    // nobody finished are finished now; when that fails, Undo… says why.
    async load() {
      try {
        await refresh();
        await Promise.all(entries.filter(e => e.state !== "ready").map(e => settle(e.id).catch(() => {})));
      } catch (e) { /* storage blocked: no undo here */ }
    },
    before, job, answered, after, plan, forget, discard, undone
  };
}
