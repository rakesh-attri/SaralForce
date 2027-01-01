// What only the installed extension can show: its service worker, real
// extension storage and IndexedDB.
import {test} from "node:test";
import assert from "node:assert/strict";
import {realExtension} from "./helpers.js";

const SECRET = "jane.doe@acme.com";

test("old backups and undo copies are encrypted once a PIN is set, and open with it", async t => {
  const ext = await realExtension();
  if (!ext) { t.skip("this browser doesn't load unpacked extensions"); return; }
  try {
    const page = await ext.context.newPage();
    await page.goto(`chrome-extension://${ext.id}/options.html`);
    // Stored by 2.4.9: nothing encrypted.
    await page.evaluate(async secret => {
      const R = await import("/inspector/shared/release-store.js");
      const text = new TextEncoder().encode(`Id,Email\n003000000000001,${secret}`);
      await R.saveBytes("bakdata-old", text);
      await R.saveBackup({id: "bak-old", sandbox: "Dev", orgHost: "h", data: [{object: "Contact", blobId: "bakdata-old", rows: 1, fields: ["Id", "Email"], refs: []}], size: 1});
      const U = await import("/inspector/shared/import-undo-store.js");
      await U.undoStore.put({id: "old", org: "1", host: "h", startedAt: Date.now(), fields: ["Email"]});
      await new Promise((resolve, reject) => {
        const q = indexedDB.open("saralforce-import-undo", 1);
        q.onsuccess = () => { const tx = q.result.transaction("rows", "readwrite"); tx.objectStore("rows").add({run: "old", kind: "before", rows: [["003000000000001", secret]]}); tx.oncomplete = () => { q.result.close(); resolve(); }; tx.onerror = reject; };
      });
    }, SECRET);
    // Everything stored, as text.
    const dump = () => page.evaluate(async () => {
      let out = JSON.stringify(await chrome.storage.local.get(null));
      for (const {name} of await indexedDB.databases()) {
        const db = await new Promise(r => { const q = indexedDB.open(name); q.onsuccess = () => r(q.result); });
        for (const s of db.objectStoreNames) {
          const all = await new Promise(r => { const q = db.transaction(s).objectStore(s).getAll(); q.onsuccess = () => r(q.result); });
          for (const row of all) {
            out += JSON.stringify(row);
            for (const v of Object.values(row)) {
              if (v instanceof Blob) out += await v.text();
              if (v instanceof Uint8Array) out += new TextDecoder().decode(v);
            }
          }
        }
        db.close();
      }
      return out;
    });
    const send = (message, extra) => page.evaluate(([m, e]) => new Promise(r => chrome.runtime.sendMessage({message: m, ...e}, r)), [message, extra || {}]);
    assert.ok((await dump()).includes(SECRET));
    assert.equal((await send("orgVaultSetup", {pin: "123456"})).ok, true);
    for (let i = 0; i < 40 && (await dump()).includes(SECRET); i++) await page.waitForTimeout(250);
    assert.ok(!(await dump()).includes(SECRET), "nothing readable is left in browser storage");

    const read = () => page.evaluate(async () => {
      const {backupRows} = await import("/inspector/shared/sandbox-api.js");
      const {undoStore} = await import("/inspector/shared/import-undo-store.js");
      try { return {backup: await backupRows({object: "Contact", blobId: "bakdata-old"}), undo: await undoStore.rows("old", "before"), ids: await undoStore.ids("old", "before")}; }
      catch (e) { return {code: e.code, ids: await undoStore.ids("old", "before")}; }
    });
    assert.deepEqual(await read(), {backup: [{Id: "003000000000001", Email: SECRET}], undo: [["003000000000001", SECRET]], ids: ["003000000000001"]});
    await send("orgVaultLock");
    assert.deepEqual(await read(), {code: "LOCKED", ids: ["003000000000001"]});
    assert.equal((await send("orgVaultUnlock", {pin: "000000"})).error, "Wrong PIN.");
    await send("orgVaultUnlock", {pin: "123456"});
    assert.equal((await read()).backup[0].Email, SECRET);
    await send("orgVaultReset");
    assert.equal((await read()).code, "LOST");
  } finally { await ext.close(); }
});

test("without a PIN an undo copy is encrypted too, and moves to the PIN when one is set", async t => {
  const ext = await realExtension();
  if (!ext) { t.skip("this browser doesn't load unpacked extensions"); return; }
  try {
    const page = await ext.context.newPage();
    await page.goto(`chrome-extension://${ext.id}/options.html`);
    const run = f => page.evaluate(f);
    const first = await run(async () => {
      const {undoStore} = await import("/inspector/shared/import-undo-store.js");
      const r = await undoStore.addRows("n", "before", [["003000000000001", "x"]]);
      await undoStore.put({id: "n", org: "1", host: "h", startedAt: Date.now(), sessionOnly: r.sessionOnly});
      return {...r, rows: await undoStore.rows("n", "before")};
    });
    assert.deepEqual(first, {sessionOnly: true, rows: [["003000000000001", "x"]]});
    await page.evaluate(() => new Promise(r => chrome.runtime.sendMessage({message: "orgVaultSetup", pin: "123456"}, r)));
    const kept = async () => run(async () => (await (await import("/inspector/shared/import-undo-store.js")).undoStore.list())[0].sessionOnly);
    for (let i = 0; i < 40 && await kept(); i++) await page.waitForTimeout(250);
    assert.equal(await kept(), false);
    // A PIN set while the import still runs: its entry is written once more with the old mark.
    await run(async () => { const {undoStore} = await import("/inspector/shared/import-undo-store.js"); await undoStore.put({...(await undoStore.list())[0], sessionOnly: true}); });
    await page.evaluate(() => chrome.storage.session.remove("sfoc_data_session_key")); // as if the browser had been closed
    await run(async () => { const U = await import("/inspector/shared/import-undo.js"); await U.cleanUndoCopies((await import("/inspector/shared/import-undo-store.js")).undoStore, Date.now(), {browserRestarted: true}); });
    assert.deepEqual(await run(async () => (await import("/inspector/shared/import-undo-store.js")).undoStore.rows("n", "before")), [["003000000000001", "x"]]);
  } finally { await ext.close(); }
});
