// Undo copies of imports, in this browser's IndexedDB: one entry per run, and
// its rows in batches so a 50,000-row copy is written and read in pieces. Rows
// with record values ("before", "after") are encrypted (data-lock.js); their
// Ids, and everything else, are not.
import {isSessionKid} from "../../core/data-lock.js";
import {lockJson, unlockJsonAll} from "./data-lock.js";

const WITH_VALUES = new Set(["before", "after"]);
const DB = "saralforce-import-undo";
const BATCH = 5000;
let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("This browser blocks storage for SaralForce")); return; }
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("entries", {keyPath: "id"});
      req.result.createObjectStore("rows", {autoIncrement: true}).createIndex("run", "run");
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Could not open the undo storage"));
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

async function tx(stores, mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const out = fn(t);
    t.oncomplete = () => resolve(out && "result" in out ? out.result : undefined);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error("The browser's storage is full or blocked"));
  });
}

export const undoStore = {
  put: entry => tx(["entries"], "readwrite", t => t.objectStore("entries").put(entry)),
  list: () => tx(["entries"], "readonly", t => t.objectStore("entries").getAll()),
  remove: id => tx(["entries", "rows"], "readwrite", t => {
    t.objectStore("entries").delete(id);
    const rows = t.objectStore("rows");
    const req = rows.index("run").getAllKeys(id);
    req.onsuccess = () => req.result.forEach(k => rows.delete(k));
  }),
  // rows: [[Id, value…]…]. → {sessionOnly}: locked with a key that is gone when
  // the browser closes, because no PIN is set.
  async addRows(id, kind, rows) {
    const parts = [];
    for (let i = 0; i < rows.length; i += BATCH) {
      const part = rows.slice(i, i + BATCH);
      parts.push(WITH_VALUES.has(kind) ? {run: id, kind, ids: part.map(r => r[0]), ...(await lockJson(part))} : {run: id, kind, rows: part});
    }
    await tx(["rows"], "readwrite", t => { for (const p of parts) t.objectStore("rows").add(p); });
    return {sessionOnly: parts.some(p => p.sealed && isSessionKid(p.sealed.kid))};
  },
  // In the order they were added. Locked ones need the PIN (error code LOCKED).
  async rows(id, kind) {
    const parts = await partsOf(id, kind);
    const opened = await unlockJsonAll(parts.filter(p => p.sealed));
    return parts.flatMap(p => (p.sealed ? opened.shift() : p.rows));
  },
  // Their Ids only: never needs the PIN.
  ids: async (id, kind) => (await partsOf(id, kind)).flatMap(p => p.ids || p.rows.map(r => r[0])),

  // Does reading this copy need a key that was only in memory?
  needsOldSession: async id => (await partsOf(id, "before")).some(p => p.sealed && isSessionKid(p.sealed.kid)),

  // ── for lock-old-copies.js ──
  async valueKeys() {
    const out = [];
    await tx(["rows"], "readonly", t => {
      const r = t.objectStore("rows").openCursor();
      r.onsuccess = () => { const c = r.result; if (c) { if (WITH_VALUES.has(c.value.kind)) out.push(c.primaryKey); c.continue(); } };
    });
    return out;
  },
  getRow: key => tx(["rows"], "readonly", t => t.objectStore("rows").get(key)),
  async replaceRow(key, row) {
    let done = false;
    await tx(["rows"], "readwrite", t => {
      const s = t.objectStore("rows");
      const r = s.getKey(key);
      r.onsuccess = () => { if (r.result !== undefined) { done = true; s.put(row, key); } };
    });
    return done;
  },
  // No copy depends on the browser staying open any more.
  markKept: () => tx(["entries"], "readwrite", t => {
    const r = t.objectStore("entries").openCursor();
    r.onsuccess = () => { const c = r.result; if (c) { if (c.value.sessionOnly) c.update({...c.value, sessionOnly: false}); c.continue(); } };
  })
};

async function partsOf(id, kind) {
  const all = await tx(["rows"], "readonly", t => t.objectStore("rows").index("run").getAll(id));
  return all.filter(p => p.kind === kind);
}
