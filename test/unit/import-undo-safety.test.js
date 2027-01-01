// Undo when things don't go to plan: cancelled, closed, two tabs, rows that
// were never saved, and copies nobody cleans up by hand.
import {test} from "node:test";
import assert from "node:assert/strict";
import {createImportUndo, undoRun, confirmUndo, surplusCopies, cleanUndoCopies, UNDO_KEEP_MS} from "../../addon/inspector/shared/import-undo.js";
import {createImportRuns, ffRunSummary} from "../../addon/inspector/shared/import-run.js";

const [A, B, C] = ["001000000000001", "001000000000002", "001000000000003"];
const settle = async () => { for (let i = 0; i < 80; i++) await new Promise(r => setImmediate(r)); };
const ok = id => ({id, success: true, errors: []});
const no = {success: false, errors: [{statusCode: "RULE", message: "no"}]};

function memoryStore() {
  const entries = new Map();
  let rows = [];
  return {entries,
    put: async e => { entries.set(e.id, structuredClone(e)); }, list: async () => structuredClone([...entries.values()]),
    remove: async id => { entries.delete(id); rows = rows.filter(r => r.id !== id); },
    addRows: async (id, kind, list) => { rows.push({id, kind, list}); },
    ids: async (id, kind) => rows.filter(r => r.id === id && r.kind === kind).flatMap(r => r.list.map(a => a[0])),
    rows: async (id, kind) => rows.filter(r => r.id === id && r.kind === kind).flatMap(r => r.list)};
}

// One panel: its own engine and undo, on a store and an org it may share.
function panel({db, store, collections, bulk = {}, bulkJob, isLive, left = null}) {
  const jobs = [];
  const undo = createImportUndo({store, bulkJob, isLive: isLive || (async id => { const r = runs.get().run; return !!r && r.id === id && runs.active(); }),
    retrieve: async (o, ids, f) => ids.map(id => (db[id] ? Object.fromEntries(f.map(k => [k, k === "Id" ? id : db[id][k] ?? null])) : null)),
    query: async () => [], org: () => ({id: "00D1", host: "acme"})});
  const journal = {last: null, save: r => { journal.last = structuredClone(r); }, remove() {}, adopt: async () => left};
  const runs = createImportRuns({undo, bulk, journal, collections,
    onFiles: (r, f) => jobs.push(undo.after(r, f)),
    onFinish: (r, f) => { if (r.undoOf) jobs.push(undo.undone(r)); else if (r.undo) jobs.push(undo.after(r, f)); }});
  return {undo, runs, journal, async go(spec) { assert.ok(runs.start(spec)); await settle(); await Promise.all(jobs); return runs.get().run; }};
}
const spec = (operation, records, more = {}) => ({mode: "data", operation, object: "Account", externalId: "", batchSize: 1, allowPartial: true, lineEnding: "\n", fileName: "a.csv",
  headers: ["Name"], records, blocked: [], targets: ["Name"], rows: records.map((r, index) => ({index, body: {...r}, idVal: r.Id || null, extVal: null, hasValue: true})),
  undo: {fields: ["Name"], stamp: "SystemModstamp", externalType: ""}, ...more});
const write = (db, recs) => recs.map(r => { db[r.Id].Name = r.Name; return ok(r.Id); });

test("a row the import failed on is never touched, even when it changed meanwhile", async () => {
  const db = {[A]: {Name: "a"}, [B]: {Name: "b"}};
  const p = panel({db, store: memoryStore(), collections: async (op, recs) => {
    if (recs[0].Id === B) { db[B].Name = "a colleague's edit"; return [no]; }
    return write(db, recs);
  }});
  await p.go(spec("update", [{Id: A, Name: "A2"}, {Id: B, Name: "B2"}]));
  const plan = await p.undo.plan(p.undo.get()[0].id);
  assert.deepEqual(plan.restore.map(r => r.id), [A]);
  await p.go(undoRun(plan.entry, plan, {includeChanged: true}));
  assert.deepEqual([db[A].Name, db[B].Name], ["a", "a colleague's edit"]);
});

test("an update that saved nothing leaves nothing to undo", async () => {
  const p = panel({db: {[A]: {Name: "a"}}, store: memoryStore(), collections: async () => [no]});
  await p.go(spec("update", [{Id: A, Name: "A2"}]));
  assert.equal(p.undo.get().length, 0);
});

test("rows with no answer are shown as unsure and only undone when asked", async () => {
  const db = {[A]: {Name: "a"}, [B]: {Name: "b"}, [C]: {Name: "c"}};
  let call = 0;
  const p = panel({db, store: memoryStore(), collections: async (op, recs) => {
    const res = write(db, recs);
    if (++call === 2) throw Object.assign(new Error("offline"), {name: "SalesforceRestError"});
    return res;
  }});
  await p.go(spec("update", [{Id: A, Name: "A2"}, {Id: B, Name: "B2"}, {Id: C, Name: "C2"}]));
  const plan = await p.undo.plan(p.undo.get()[0].id);
  assert.deepEqual(plan.restore.map(r => [r.id, !!r.unsure]), [[A, false], [B, true]]);
  assert.deepEqual([plan.unsure, plan.changedSince, plan.total], [1, 0, 2]);
  assert.deepEqual(undoRun(plan.entry, plan).records.map(r => r.Id), [A]);
  assert.deepEqual(undoRun(plan.entry, plan, {includeChanged: true}).records.map(r => r.Id), [A, B]);
});

const bulkOf = (db, file, {state = "JobComplete"} = {}) => ({
  create: async () => ({id: "750", state: "Open"}), upload: async () => {}, close: async () => {}, status: async () => ({id: "750", state}),
  poll: async () => ({id: "750", state, numberRecordsProcessed: 1, numberRecordsFailed: 0}), results: async (id, kind) => (kind === "successfulResults" ? file : "")
});

test("Bulk update: only the rows in the result file are undone", async () => {
  const db = {[A]: {Name: "a"}, [B]: {Name: "b"}};
  const bulk = bulkOf(db, `sf__Id,sf__Created,Name\n${A},false,A2\n`);
  bulk.close = async () => { db[A].Name = "A2"; db[B].Name = "a colleague's edit"; };
  const p = panel({db, store: memoryStore(), bulk});
  await p.go(spec("update", [{Id: A, Name: "A2"}, {Id: B, Name: "B2"}], {mode: "bulk"}));
  assert.deepEqual((await p.undo.plan(p.undo.get()[0].id)).restore.map(r => r.id), [A]);
});

test("a copy left unfinished by a closed panel is finished by the next one", async () => {
  const store = memoryStore();
  const db = {[A]: {SystemModstamp: 1}};
  const first = panel({db, store, bulk: bulkOf(db, `sf__Id,sf__Created\n${A},true\n`)});
  first.undo.after = async () => {}; // closed before it could finish
  await first.go(spec("insert", [{Name: "n"}], {mode: "bulk"}));
  assert.equal([...store.entries.values()][0].state, "running");
  assert.equal([...store.entries.values()][0].job, "750");

  const next = panel({db, store, left: first.journal.last, bulkJob: async () => ({state: "JobComplete", success: `sf__Id,sf__Created\n${A},true\n`})});
  await next.runs.resume();
  await next.undo.load();
  await settle();
  const [entry] = next.undo.get();
  assert.deepEqual([entry.state, entry.counts.remove], ["ready", 1]);
  const plan = await next.undo.plan(entry.id);
  assert.deepEqual([plan.remove.map(r => r.id), plan.uncertain], [[A], true]);
});

test("a Bulk job still running in Salesforce can't be undone yet; one that never ran has nothing to undo", async () => {
  for (const [state, expect] of [["InProgress", /still running in Salesforce/], ["Open", /no longer kept/]]) {
    const store = memoryStore();
    const first = panel({db: {}, store, bulk: bulkOf({}, "")});
    first.undo.after = async () => {};
    await first.go(spec("insert", [{Name: "n"}], {mode: "bulk"}));
    const next = panel({db: {}, store, bulkJob: async () => ({state})});
    await next.undo.load();
    await assert.rejects(() => next.undo.plan([...store.entries.keys()][0] || "gone"), expect, state);
  }
});

test("when the Bulk result can't be fetched, the plan says so instead of 'nothing to undo'", async () => {
  const store = memoryStore();
  const first = panel({db: {}, store, bulk: bulkOf({}, "")});
  first.undo.after = async () => {};
  await first.go(spec("insert", [{Name: "n"}], {mode: "bulk"}));
  const next = panel({db: {}, store, bulkJob: async () => { throw new Error("offline"); }});
  await next.undo.load();
  await assert.rejects(() => next.undo.plan(next.undo.get()[0].id), /offline/);
});

test("an import running in another tab can be neither undone nor forgotten", async () => {
  const store = memoryStore();
  const db = {[A]: {Name: "a"}, [B]: {Name: "b"}};
  let release;
  const gate = new Promise(r => { release = r; });
  let call = 0;
  const one = panel({db, store, collections: async (op, recs) => { const r = write(db, recs); if (++call === 2) await gate; return r; }});
  const done = one.go(spec("update", [{Id: A, Name: "A2"}, {Id: B, Name: "B2"}]));
  await settle();
  const two = panel({db, store, collections: async () => assert.fail("nothing may be written"), isLive: async () => one.runs.active()});
  await two.undo.load();
  const id = two.undo.get()[0].id;
  await assert.rejects(() => two.undo.plan(id), /still running/);
  await assert.rejects(() => two.undo.discard(id), /still running/);
  release();
  await done;
  await settle();
  assert.equal((await two.undo.plan(id)).total, 2, "once it has ended it can be undone from either tab");
});

test("Cancel during the last check stops the undo", async () => {
  const db = {[A]: {Name: "a"}};
  const p = panel({db, store: memoryStore(), collections: async (op, recs) => write(db, recs)});
  await p.go(spec("update", [{Id: A, Name: "A2"}]));
  const id = p.undo.get()[0].id;
  const shown = await p.undo.plan(id);
  let gone = false;
  const started = [];
  const args = {shown, includeChanged: false, load: () => p.undo.plan(id), cancelled: () => gone, start: s => { started.push(s); return true; }};
  const pending = confirmUndo(args);
  gone = true;
  assert.deepEqual(await pending, {cancelled: true});
  assert.equal(started.length, 0);
  gone = false;
  assert.equal((await confirmUndo(args)).started, true);
  db[A].Name = "edited while the plan was open";
  const again = await confirmUndo(args);
  assert.match(again.note, /changed while this was open/);
  assert.equal(started.length, 1);
});

test("old and surplus copies go for every org, also without opening Import", async () => {
  const now = 1e12;
  const e = (id, org, age) => ({id, org, host: org, startedAt: now - age});
  const list = [...[1, 2, 3, 4, 5, 6, 7].map(n => e("a" + n, "A", n)), e("b1", "B", 1), e("b2", "B", UNDO_KEEP_MS + 1)];
  assert.deepEqual(surplusCopies(list, now).sort(), ["a6", "a7", "b2"]);
  const store = memoryStore();
  for (const x of list) await store.put(x);
  await cleanUndoCopies(store, now);
  assert.deepEqual([...store.entries.keys()], ["a1", "a2", "a3", "a4", "a5", "b1"]);
});

test("a sixth import in one sitting drops the oldest copy at once", async () => {
  const db = {};
  let n = 0;
  const p = panel({db, store: memoryStore(), collections: async (op, recs) => recs.map(() => { const id = "00100000000001" + n++; db[id] = {SystemModstamp: 1}; return ok(id); })});
  for (let i = 0; i < 6; i++) { await p.go(spec("insert", [{Name: "n" + i}])); await new Promise(r => setTimeout(r, 2)); }
  assert.equal(p.undo.get().length, 5);
});

test("the result of an undo names what was left alone", () => {
  const run = {status: "done", undoOf: "x", undoSkipped: 2, object: "Account", result: {ok: 1, failed: 0, unknown: 0, notSent: 0, total: 1}};
  assert.match(ffRunSummary(run).details.join(" "), /2 record\(s\) that changed after the import, or may have, were left/);
});

test("after a browser restart only copies nobody can open any more are removed", async () => {
  const now = Date.now();
  const entries = [{id: "gone", sessionOnly: true}, {id: "pin", sessionOnly: false}, {id: "pin-set-meanwhile", sessionOnly: true}]
    .map(e => ({...e, org: "1", startedAt: now}));
  const removed = [];
  const store = {list: async () => entries, remove: async id => { removed.push(id); }, needsOldSession: async id => id === "gone"};
  await cleanUndoCopies(store, now);
  assert.deepEqual(removed, []);
  await cleanUndoCopies(store, now, {browserRestarted: true});
  assert.deepEqual(removed, ["gone"]);
});
