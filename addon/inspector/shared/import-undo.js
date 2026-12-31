// Undo an import. Before anything is sent, the old values of the records it
// will change are copied; the Ids it creates are noted as they come back; and
// when it ends the same records are read once more. Undo then puts back only
// what the import changed and deletes only what it created, and a record that
// was changed again after the import is recognised by comparing values read the
// same way from the same API: no clocks, no formats to guess.
// Salesforce and storage are passed in, so this is unit-tested;
// tabs/import-state.js wires the real ones.
import {escapeSoqlString} from "../../core/soql.js";
import {parseCsv} from "../../core/csv.js";
import {isSfId} from "../../core/sf-id.js";

// Rows an undo copy is kept for. An upsert is matched by query, 200 at a time.
export const UNDO_LIMITS = {insert: 50000, update: 50000, upsert: 10000};
export const UNDO_KEEP_RUNS = 5; // per org
export const UNDO_KEEP_MS = 7 * 86400e3;

const READ_SIZE = 2000; // sObject Collections retrieve
const id15 = id => String(id || "").slice(0, 15);
const uniqueIds = ids => [...new Map(ids.filter(isSfId).map(id => [id15(id), id])).values()];

// Why no undo copy can be kept for this import, or "".
export function undoUnavailable(operation, rowCount) {
  const max = UNDO_LIMITS[operation];
  if (!max) return "Deletes have no undo here: restore the records from the Recycle Bin.";
  return rowCount > max ? `More than ${max.toLocaleString()} rows: no undo copy is kept.` : "";
}

// What to copy: the fields this import sets, as fields of the record itself (a
// related external Id sets its lookup). stamp tells whether a created record
// was edited later.
export function undoSpec({targets, fields, externalId, operation}) {
  const byName = new Map((fields || []).map(f => [f.name, f]));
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

// What undoing does, given the values before the import, right after it, and
// now. before / after: Map(id15 → {Id, field…}); created: Ids; stamps: Map(id15
// → stamp right after the import) or null when that was never read; now: Map
// (id15 → {…, [stamp]}), without the records that are gone.
export function planUndo({fields, stamp, before, after, created, stamps, now}) {
  const plan = {restore: [], remove: [], gone: 0, already: 0, untouched: 0};
  for (const [key, old] of before) {
    const cur = now.get(key);
    const then = after ? after.get(key) : null;
    // Never read after the import: the values now are the best there is.
    const written = then || cur;
    if (!cur) { plan.gone++; continue; }
    const changed = fields.filter(f => !equal(old[f], written[f]));
    if (!changed.length) { plan.untouched++; continue; }
    const back = changed.filter(f => !equal(old[f], cur[f]));
    if (!back.length) { plan.already++; continue; }
    plan.restore.push({
      id: old.Id,
      values: Object.fromEntries(back.map(f => [f, old[f] == null ? null : old[f]])),
      changedSince: back.some(f => !equal(written[f], cur[f]))
    });
  }
  for (const id of created) {
    const cur = now.get(id15(id));
    if (!cur) { plan.gone++; continue; }
    const s = stamps && stamps.get(id15(id));
    plan.remove.push({id, changedSince: !!(stamp && s && !equal(s, cur[stamp]))});
  }
  plan.changedSince = [...plan.restore, ...plan.remove].filter(r => r.changedSince).length;
  plan.total = plan.restore.length + plan.remove.length;
  return plan;
}

// The plan as a run for the import engine: values are put back first, then
// created records are deleted. null when nothing is left to do.
export function undoRun(entry, plan, {includeChanged = false} = {}) {
  const pick = list => list.filter(r => includeChanged || !r.changedSince);
  const restore = pick(plan.restore);
  const remove = pick(plan.remove);
  if (!restore.length && !remove.length) return null;
  const records = [];
  const row = (id, what, body) => {
    records.push({Id: id, Undo: what});
    return {index: records.length - 1, body, idVal: id, extVal: null, hasValue: true};
  };
  const groups = [
    {operation: "update", rows: restore.map(r => row(r.id, "Old values put back", r.values))},
    {operation: "delete", rows: remove.map(r => row(r.id, "Created record deleted", {}))}
  ].filter(g => g.rows.length);
  return {
    mode: "data", operation: "undo", undoOf: entry.id, undoSkipped: plan.total - records.length,
    object: entry.object, externalId: "", batchSize: 200, allowPartial: true, lineEnding: "\r\n",
    fileName: entry.fileName || "", headers: ["Id", "Undo"], records, rows: groups.flatMap(g => g.rows), blocked: [], groups, targets: []
  };
}

// retrieve(object, ids, fields) → records or null each, in any order;
// query(soql) → records. store: {put(entry), list(), remove(id),
// addRows(id, kind, rows), rows(id, kind)}. org(): {id, host} of the open org.
export function createImportUndo({retrieve, query, store, org, now = () => Date.now()}) {
  let entries = [];
  let loaded = null;
  const subs = new Set();
  const writes = new Map(); // run id → last write of its created Ids
  const notify = () => subs.forEach(f => f());

  const ours = e => e.org === org().id && e.host === org().host;

  async function refresh() {
    const all = await store.list();
    const expired = all.filter(e => now() - e.startedAt > UNDO_KEEP_MS);
    const mine = all.filter(e => ours(e) && !expired.includes(e)).sort((a, b) => b.startedAt - a.startedAt);
    for (const e of [...expired, ...mine.slice(UNDO_KEEP_RUNS)]) await store.remove(e.id);
    entries = mine.slice(0, UNDO_KEEP_RUNS);
    notify();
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

  async function setEntry(e) {
    await store.put(e);
    entries = [e, ...entries.filter(x => x.id !== e.id)].sort((a, b) => b.startedAt - a.startedAt);
    notify();
  }

  // Copies the old values. Throws when it can't: then nothing may be sent.
  async function before(run, spec, {signal, onProgress} = {}) {
    const u = spec.undo;
    const entry = {id: run.id, org: org().id, host: org().host, object: run.object, operation: run.operation, fileName: run.fileName,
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
      if (old.size) await store.addRows(run.id, "before", [...old.values()].map(r => slim(r, u.fields)));
    } catch (e) {
      await store.remove(run.id).catch(() => {});
      throw e;
    }
    await setEntry(entry);
  }

  // Ids just created. Written as they come, so they survive a closed panel.
  function created(runId, ids) {
    if (!ids.length) return;
    const prev = writes.get(runId) || Promise.resolve();
    writes.set(runId, prev.then(() => store.addRows(runId, "created", ids.map(id => [id]))).catch(() => { writes.set(runId + "!", true); }));
  }

  // The import ended: note what it created (Bulk: from the result file) and
  // read its records as it left them.
  async function after(run, files) {
    const entry = entries.find(e => e.id === run.id) || (await store.list()).find(e => e.id === run.id);
    if (!entry) return;
    if (run.nothing) { await forget(run.id); return; }
    await (writes.get(run.id) || Promise.resolve());
    const lost = writes.has(run.id + "!");
    writes.delete(run.id);
    writes.delete(run.id + "!");
    let ids = (await store.rows(run.id, "created")).map(a => a[0]);
    let note = lost ? "Some created records could not be noted (the browser's storage is full), so an undo will not delete them." : "";
    if (run.mode === "bulk" && entry.operation !== "update") {
      if (files && files.success != null) {
        const known = new Set(ids.map(id15));
        const more = parseCsv(files.success).records
          .filter(r => entry.operation === "insert" || String(r.sf__Created).toLowerCase() === "true")
          .map(r => r.sf__Id).filter(id => isSfId(id) && !known.has(id15(id)));
        if (more.length) await store.addRows(run.id, "created", more.map(id => [id]));
        ids = ids.concat(more);
      } else note = "The list of created records could not be fetched. Get result files first, then undo.";
    }
    const r = run.result || {};
    if (r.unknown && entry.operation !== "update") note = `${r.unknown} row(s) had no answer from Salesforce. If they were created, an undo can't find them.`;
    const old = wide(await store.rows(run.id, "before"), entry.fields);
    if (!old.size && !ids.length && !note) { await forget(run.id); return; }
    const next = {...entry, state: "ready", finishedAt: run.finishedAt || now(), counts: {restore: old.size, remove: ids.length}, note,
      // Read later than the import's end: edits made in between can't be told apart.
      late: run.status === "interrupted"};
    // Again (its result files were fetched later): only what is new is read. The
    // first copy must stay, or edits made since would look like the import's.
    const again = entry.state === "ready";
    if (!again || ids.length !== entry.counts.remove) {
      try {
        const noted = new Set((await store.rows(run.id, "stamps")).map(a => id15(a[0])));
        const seen = again ? new Map() : await read(entry.object, [...old.values()].map(o => o.Id), ["Id", ...entry.fields]);
        const stamps = entry.stamp ? await read(entry.object, ids.filter(id => !noted.has(id15(id))), ["Id", entry.stamp]) : new Map();
        await store.addRows(run.id, "after", [...seen.values()].map(x => slim(x, entry.fields)));
        await store.addRows(run.id, "stamps", [...stamps.values()].map(x => [x.Id, x[entry.stamp]]));
        if (!again) next.compared = true;
      } catch (e) {
        if (!again) next.compared = false;
      }
    }
    await setEntry(next);
  }

  async function plan(id, opts) {
    const entry = entries.find(e => e.id === id);
    if (!entry) throw new Error("This undo copy is no longer kept.");
    if (!ours(entry)) throw new Error("This import was made in another org.");
    const beforeRows = wide(await store.rows(id, "before"), entry.fields);
    const createdIds = (await store.rows(id, "created")).map(a => a[0]);
    const afterRows = entry.compared ? wide(await store.rows(id, "after"), entry.fields) : null;
    const stamps = entry.compared ? new Map((await store.rows(id, "stamps")).map(a => [id15(a[0]), a[1]])) : null;
    const cur = await read(entry.object, [...beforeRows.values()].map(o => o.Id), ["Id", ...entry.fields], opts);
    const made = await read(entry.object, createdIds, ["Id", ...(entry.stamp ? [entry.stamp] : [])], opts);
    for (const [k, r] of made) if (!cur.has(k)) cur.set(k, r);
    return {entry, ...planUndo({fields: entry.fields, stamp: entry.stamp, before: beforeRows, after: afterRows, created: createdIds, stamps, now: cur}),
      uncertain: !entry.compared || !!entry.late};
  }

  async function forget(id) {
    await store.remove(id);
    entries = entries.filter(e => e.id !== id);
    notify();
  }

  // An undo that finished with nothing left over needs its copy no more.
  async function undone(run) {
    const r = run.result;
    if (r && !r.failed && !r.unknown && !r.notSent && !run.undoSkipped && run.status === "done") await forget(run.undoOf);
  }

  return {
    get: () => entries,
    subscribe(f) { subs.add(f); return () => { subs.delete(f); }; },
    load() {
      if (!loaded) loaded = refresh().catch(() => { loaded = null; });
      return loaded;
    },
    before, created, after, plan, forget, undone
  };
}
