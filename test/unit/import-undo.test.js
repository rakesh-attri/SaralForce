import {test} from "node:test";
import assert from "node:assert/strict";
import {createImportUndo, planUndo, undoRun, undoSpec, undoUnavailable, upsertQueries, UNDO_KEEP_MS} from "../../addon/inspector/shared/import-undo.js";
import {createImportRuns, ffRunSummary} from "../../addon/inspector/shared/import-run.js";
import {isSfId, isCheckedId, idChecksum} from "../../addon/core/sf-id.js";

const id18 = n => { const s = "001" + String(n).padStart(12, "0"); return s + idChecksum(s); };

function memoryStore() {
  const entries = new Map();
  const rows = [];
  return {
    entries, rows: async (id, kind) => rows.filter(r => r.id === id && r.kind === kind).flatMap(r => r.rows),
    ids: async (id, kind) => rows.filter(r => r.id === id && r.kind === kind).flatMap(r => r.rows.map(a => a[0])),
    put: async e => { entries.set(e.id, JSON.parse(JSON.stringify(e))); },
    list: async () => [...entries.values()],
    remove: async id => { entries.delete(id); for (let i = rows.length - 1; i >= 0; i--) if (rows[i].id === id) rows.splice(i, 1); },
    addRows: async (id, kind, list) => { rows.push({id, kind, rows: list}); }
  };
}

// A tiny Salesforce: records by Id, a stamp that moves with every write.
function fakeOrg(records = {}) {
  let clock = 0;
  let seq = 900;
  const db = new Map(Object.entries(records).map(([id, r]) => [id, {Id: id, SystemModstamp: ++clock, ...r}]));
  const org = {
    db, writes: [], bin: new Map(),
    edit: (id, v) => Object.assign(db.get(id), v, {SystemModstamp: ++clock}),
    retrieve: async (object, ids, fields) => ids.map(id => (db.has(id) ? Object.fromEntries(fields.map(f => [f, db.get(id)[f] ?? null])) : null)),
    query: async soql => {
      const [, field, list] = /WHERE (\w+) IN \((.*)\)$/.exec(soql);
      const want = list.split(",").map(v => v.replace(/^'|'$/g, ""));
      return [...db.values()].filter(r => want.includes(String(r[field]))).map(r => ({...r}));
    },
    collections: async (op, recs, {externalIdField} = {}) => {
      org.writes.push([op, recs.length]);
      return recs.map(r => {
        if (op === "undelete") {
          if (!org.bin.has(r)) return {id: r, success: false, errors: [{statusCode: "UNDELETE_FAILED", message: "entity is not in the recycle bin"}]};
          db.set(r, org.bin.get(r)); org.bin.delete(r);
          return {id: r, success: true, errors: []};
        }
        if (op === "delete" && db.has(r)) org.bin.set(r, db.get(r));
        if (op === "delete") return db.delete(r) ? {id: r, success: true, errors: []} : {id: r, success: false, errors: [{statusCode: "ENTITY_IS_DELETED", message: "gone"}]};
        const found = op === "update" ? db.get(r.Id) : op === "upsert" ? [...db.values()].find(x => x[externalIdField] === r[externalIdField]) : null;
        if (found) { org.edit(found.Id, r); return {id: found.Id, success: true, created: false, errors: []}; }
        const id = id18(++seq);
        db.set(id, {...r, Id: id, SystemModstamp: ++clock});
        return {id, success: true, created: true, errors: []};
      });
    }
  };
  return org;
}

const settle = async () => { for (let i = 0; i < 60; i++) await new Promise(r => setImmediate(r)); };

function setup(org, {store = memoryStore(), orgId = "00D1", bulk = {}} = {}) {
  const deleted = async (object, ids) => new Map(ids.filter(id => org.db.has(id) || org.bin.has(id)).map(id => [id.slice(0, 15), org.bin.has(id)]));
  const undo = createImportUndo({retrieve: org.retrieve, query: org.query, deleted, store, org: () => ({id: orgId, host: "acme"})});
  const jobs = [];
  const runs = createImportRuns({
    collections: org.collections, bulk, undo, journal: {save() {}, remove() {}, adopt: async () => null},
    onFiles: (run, files) => jobs.push(undo.after(run, files)),
    onFinish: (run, files) => { if (run.undoOf) jobs.push(undo.undone(run)); else if (run.undo) jobs.push(undo.after(run, files)); }
  });
  const go = async spec => { assert.equal(runs.start(spec), true); await settle(); await Promise.all(jobs); return runs.get().run; };
  return {undo, runs, store, go};
}

const importSpec = (operation, records, {fields = ["Name"], externalId = "", ...more} = {}) => ({
  mode: "data", operation, object: "Account", externalId, batchSize: 2, allowPartial: true, lineEnding: "\n", fileName: "a.csv",
  headers: Object.keys(records[0]), records, blocked: [], targets: Object.keys(records[0]),
  rows: records.map((r, index) => ({index, body: {...r}, idVal: r.Id || null, extVal: r[externalId] || null, hasValue: true})),
  undo: {fields, stamp: "SystemModstamp", externalType: "string"}, ...more
});
const [A, B] = [id18(1), id18(2)];

test("Ids: length and checksum", () => {
  assert.ok(isSfId("001000000000001") && isSfId(A) && !isSfId("0010000000000012") && !isSfId(""));
  assert.equal(idChecksum("001D000000IqhSL"), "IAZ", "the documented example");
  assert.ok(isCheckedId("001D000000IqhSLIAZ") && !isCheckedId("001D000000IqhSLIAA") && !isCheckedId("customerservicemgr"));
});

test("undoing an update puts back the old values, and only those the import changed", async () => {
  const org = fakeOrg({[A]: {Name: "Old A", Phone: "1"}, [B]: {Name: "Same", Phone: null}});
  const t = setup(org);
  await t.go(importSpec("update", [{Id: A, Name: "New A", Phone: "1"}, {Id: B, Name: "Same", Phone: "9"}], {fields: ["Name", "Phone"]}));
  assert.equal(org.db.get(A).Name, "New A");
  const [entry] = t.undo.get();
  assert.deepEqual(entry.counts, {restore: 2, remove: 0});
  const plan = await t.undo.plan(entry.id);
  assert.deepEqual(plan.restore.map(r => r.values), [{Name: "Old A"}, {Phone: null}]);
  assert.equal(plan.changedSince, 0);
  const run = await t.go(undoRun(entry, plan));
  assert.deepEqual([org.db.get(A).Name, org.db.get(B).Phone], ["Old A", null]);
  assert.match(ffRunSummary(run).text, /^Undone 2\/2/);
  assert.equal(t.undo.get().length, 0, "nothing left over: the copy is dropped");
  assert.equal(t.store.entries.size, 0);
});

test("a record edited after the import is left alone unless asked for", async () => {
  const org = fakeOrg({[A]: {Name: "Old A"}, [B]: {Name: "Old B"}});
  const t = setup(org);
  await t.go(importSpec("update", [{Id: A, Name: "New A"}, {Id: B, Name: "New B"}]));
  org.edit(A, {Name: "Edited by a colleague"});
  const [entry] = t.undo.get();
  const plan = await t.undo.plan(entry.id);
  assert.equal(plan.changedSince, 1);
  const run = await t.go(undoRun(entry, plan));
  assert.deepEqual([org.db.get(A).Name, org.db.get(B).Name], ["Edited by a colleague", "Old B"]);
  assert.match(ffRunSummary(run).details.join(" "), /1 record\(s\) that changed after the import, or may have, were left/);
  assert.equal(t.undo.get().length, 1, "kept, so the rest can still be undone");
  const rest = await t.undo.plan(entry.id);
  assert.deepEqual([rest.already, rest.total, undoRun(entry, rest)], [1, 1, null]);
  await t.go(undoRun(entry, rest, {includeChanged: true}));
  assert.equal(org.db.get(A).Name, "Old A");
});

test("undoing an insert deletes exactly the records it created", async () => {
  const org = fakeOrg({[A]: {Name: "Was here"}});
  const t = setup(org);
  await t.go(importSpec("insert", [{Name: "N1"}, {Name: "N2"}, {Name: "N3"}]));
  assert.equal(org.db.size, 4);
  const made = [...org.db.values()].filter(r => /^N/.test(r.Name));
  org.db.delete(made[0].Id);
  org.edit(made[1].Id, {Phone: "5"});
  const [entry] = t.undo.get();
  const plan = await t.undo.plan(entry.id);
  assert.deepEqual([plan.remove.length, plan.gone, plan.changedSince], [2, 1, 1]);
  await t.go(undoRun(entry, plan, {includeChanged: true}));
  assert.deepEqual([...org.db.keys()], [A]);
});

test("undoing an upsert restores what matched and deletes what it created", async () => {
  const org = fakeOrg({[A]: {Ext__c: "E1", Name: "Old"}, [B]: {Ext__c: "E9", Name: "Not in the file"}});
  const t = setup(org);
  await t.go(importSpec("upsert", [{Ext__c: "E1", Name: "New"}, {Ext__c: "E2", Name: "Made"}], {externalId: "Ext__c"}));
  const [entry] = t.undo.get();
  assert.deepEqual(entry.counts, {restore: 1, remove: 1});
  org.writes.length = 0;
  await t.go(undoRun(entry, await t.undo.plan(entry.id)));
  assert.deepEqual(org.writes, [["update", 1], ["delete", 1]]);
  assert.deepEqual([...org.db.values()].map(r => r.Name), ["Old", "Not in the file"]);
});

test("when the copy can't be made nothing is sent", async () => {
  const org = fakeOrg({[A]: {Name: "Old"}});
  org.retrieve = async () => { throw new Error("INVALID_FIELD: no access"); };
  const t = setup(org);
  const run = await t.go(importSpec("update", [{Id: A, Name: "New"}]));
  assert.equal(org.writes.length, 0);
  assert.match(ffRunSummary(run).details[0], /undo copy could not be made: INVALID_FIELD.*Untick/);
  assert.equal(t.store.entries.size, 0);
});

test("Bulk: created records come from the result file, also when it arrives later", async () => {
  const org = fakeOrg();
  const [x, y] = [id18(50), id18(51)];
  let fail = true;
  const bulk = {
    create: async () => ({id: "750", state: "Open"}), upload: async () => { for (const id of [x, y]) org.db.set(id, {Id: id, SystemModstamp: 1}); }, close: async () => {},
    status: async () => ({id: "750", state: "JobComplete", numberRecordsProcessed: 2, numberRecordsFailed: 0}),
    poll: async () => ({id: "750", state: "JobComplete", numberRecordsProcessed: 2, numberRecordsFailed: 0}),
    results: async (id, kind) => {
      if (kind !== "successfulResults") return "Name\n";
      if (fail) throw new Error("late");
      return `sf__Id,sf__Created,Name\n${x},true,N1\n${y},true,N2\n`;
    }
  };
  const t = setup(org, {bulk});
  await t.go(importSpec("insert", [{Name: "N1"}, {Name: "N2"}], {mode: "bulk"}));
  assert.match(t.undo.get()[0].note, /Get result files first/);
  fail = false;
  await t.runs.refetchFiles();
  await settle();
  const [entry] = t.undo.get();
  assert.deepEqual([entry.counts.remove, entry.note], [2, ""]);
  assert.deepEqual((await t.undo.plan(entry.id)).remove.map(r => r.id), [x, y]);
});

test("rows with no answer are named, since a created record can't be found again", async () => {
  const org = fakeOrg();
  let call = 0;
  const real = org.collections;
  org.collections = async (...a) => { if (++call === 2) throw Object.assign(new Error("offline"), {name: "SalesforceRestError"}); return real(...a); };
  const t = setup(org);
  await t.go(importSpec("insert", [{Name: "N1"}, {Name: "N2"}, {Name: "N3"}]));
  const [entry] = t.undo.get();
  assert.equal(entry.counts.remove, 2);
  assert.match(entry.note, /1 row\(s\) had no answer/);
});

test("copies belong to one org, are limited to five and expire", async () => {
  const org = fakeOrg();
  const store = memoryStore();
  const entry = (id, more) => ({id, org: "00D1", host: "acme", object: "Account", operation: "insert", startedAt: Date.now() - Number(id), fields: [], counts: {}, ...more});
  for (const e of [entry("1"), entry("2"), entry("3"), entry("4"), entry("5"), entry("6"), entry("7", {org: "00D2"}), entry("8", {startedAt: Date.now() - UNDO_KEEP_MS - 1})]) await store.put(e);
  const t = setup(org, {store});
  await t.undo.load();
  assert.deepEqual(t.undo.get().map(e => e.id), ["1", "2", "3", "4", "5"]);
  assert.deepEqual([...store.entries.keys()], ["1", "2", "3", "4", "5", "7"], "another org's copy stays, the old one goes");
  await assert.rejects(() => t.undo.plan("7"), /another org/);
  await assert.rejects(() => t.undo.plan("8"), /no longer kept/);
});

test("without the second reading, the plan says nothing about later edits", () => {
  const before = new Map([["a", {Id: "a", Name: "Old"}]]);
  const plan = planUndo({fields: ["Name"], stamp: "", before, after: null, saved: new Set(["a"]), created: [], stamps: null, now: new Map([["a", {Id: "a", Name: "X"}]])});
  assert.deepEqual([plan.restore[0].values, plan.changedSince], [{Name: "Old"}, 0]);
});

test("what is copied: fields the import can change; a related external Id means its lookup", () => {
  const fields = [{name: "Id"}, {name: "Name", type: "string"}, {name: "Total__c", calculated: true, updateable: false}, {name: "Ext__c", type: "double"},
    {name: "Account.Ref__c", updateable: true, related: {lookup: "AccountId"}}, {name: "SystemModstamp", updateable: false}];
  const s = undoSpec({targets: ["Id", "Name", "Total__c", "Ext__c", "Account.Ref__c"], fields, externalId: "Ext__c", operation: "upsert"});
  assert.deepEqual(s, {fields: ["Name", "AccountId"], stamp: "SystemModstamp", externalType: "double"});
  assert.equal(undoUnavailable("update", 10), "");
  assert.match(undoUnavailable("hardDelete", 1), /Recycle Bin/);
  assert.match(undoUnavailable("upsert", 10001), /no undo copy/);
});

test("upsert queries are quoted, deduplicated and kept short", () => {
  assert.deepEqual(upsertQueries("Account", ["Name"], "Ext__c", "string", ["O'Hara", "O'Hara", "b"]),
    ["SELECT Id, Name FROM Account WHERE Ext__c IN ('O\\'Hara','b')"]);
  assert.deepEqual(upsertQueries("Account", [], "No__c", "double", ["1", "2"]), ["SELECT Id FROM Account WHERE No__c IN (1,2)"]);
  const many = upsertQueries("Account", [], "Ext__c", "string", Array.from({length: 450}, (_, i) => "K" + i));
  assert.equal(many.length, 3);
  assert.ok(upsertQueries("Account", [], "Ext__c", "string", Array.from({length: 50}, (_, i) => "é".repeat(100) + i)).every(q => encodeURIComponent(q).length < 8000));
});

test("undoing a delete brings back only what it deleted and is still in the Recycle Bin", async () => {
  const [C, D] = [id18(3), id18(4)];
  const org = fakeOrg({[A]: {Name: "A"}, [B]: {Name: "B"}, [C]: {Name: "C"}});
  const t = setup(org);
  // D was not there: Salesforce says so, and it is not ours to bring back.
  await t.go(importSpec("delete", [A, B, C, D].map(Id => ({Id})), {fields: []}));
  assert.equal(org.db.size, 0);
  const [entry] = t.undo.get();
  assert.deepEqual(entry.counts, {restore: 0, remove: 0, undelete: 3});
  org.bin.delete(C); // emptied from the Recycle Bin
  const plan = await t.undo.plan(entry.id);
  assert.deepEqual([plan.undelete.map(r => r.id), plan.gone, plan.total], [[A, B], 1, 2]);
  const run = await t.go(undoRun(entry, plan));
  assert.deepEqual([...org.db.keys()], [A, B]);
  assert.match(ffRunSummary(run).text, /^Undone 2\/2/);
  assert.equal(t.undo.get().length, 0);
});

test("a hard delete has no undo; a delete without Ids saved keeps nothing", async () => {
  assert.match(undoUnavailable("hardDelete", 1), /can't be undone/);
  assert.equal(undoUnavailable("delete", 1), "");
  const t = setup(fakeOrg());
  await t.go(importSpec("delete", [{Id: A}], {fields: []}));
  assert.equal(t.undo.get().length, 0);
});

test("a Bulk delete is undone from its result file", async () => {
  const org = fakeOrg({[A]: {Name: "A"}, [B]: {Name: "B"}});
  const bulk = {
    create: async () => ({id: "750", state: "Open"}), upload: async () => {}, close: async () => {}, status: async () => ({state: "JobComplete"}),
    poll: async () => { await org.collections("delete", [A, B]); return {id: "750", state: "JobComplete", numberRecordsProcessed: 2, numberRecordsFailed: 0}; },
    results: async (id, kind) => (kind === "successfulResults" ? `sf__Id,sf__Created,Id\n${A},false,${A}\n${B},false,${B}\n` : "Id\n")
  };
  const t = setup(org, {bulk});
  await t.go(importSpec("delete", [{Id: A}, {Id: B}], {mode: "bulk", fields: []}));
  const [entry] = t.undo.get();
  assert.deepEqual([entry.counts.undelete, entry.note], [2, ""]);
  await t.go(undoRun(entry, await t.undo.plan(entry.id)));
  assert.equal(org.db.size, 2);
});
