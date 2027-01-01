// Undo copies of imports, in this browser's IndexedDB (not encrypted): one
// entry per run, and its rows in batches so a 50,000-row copy is written and
// read in pieces.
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
  addRows: (id, kind, rows) => tx(["rows"], "readwrite", t => {
    for (let i = 0; i < rows.length; i += BATCH) t.objectStore("rows").add({run: id, kind, rows: rows.slice(i, i + BATCH)});
  }),
  // In the order they were added.
  async rows(id, kind) {
    const all = await tx(["rows"], "readonly", t => t.objectStore("rows").index("run").getAll(id));
    return all.filter(p => p.kind === kind).flatMap(p => p.rows);
  }
};
