// Encrypts what was stored before encryption came (or before a PIN was set):
// record data of sandbox backups, and old values in undo copies. Run by the
// service worker whenever a PIN key is there; what is locked already is left.
import {isSessionKid, rewrap, seal} from "../../core/data-lock.js";
import {textToBytes} from "../../core/zip.js";
import {listBackups, loadStored, replaceStored} from "./release-store.js";
import {undoStore} from "./import-undo-store.js";

// lock: {kid, pub}; sessionPair: the key pair used while there was no PIN.
// → how many items were locked. One that fails is left for the next time.
export async function lockOldCopies(lock, sessionPair = null) {
  let n = 0;
  let failed = false;
  const relock = async item => {
    if (item.sealed) {
      if (!isSessionKid(item.sealed.kid) || !sessionPair || sessionPair.kid !== item.sealed.kid) return null;
      return {sealed: await rewrap(sessionPair.priv, item.sealed, lock), data: item.bytes};
    }
    return seal(lock, item.bytes);
  };
  const attempt = async f => { try { if (await f()) n++; } catch (e) { failed = true; console.warn("[SaralForce] Could not encrypt a stored copy:", e && e.message); } };
  for (const b of await listBackups()) for (const d of b.data || []) {
    if (d.blobId) await attempt(async () => {
      const item = await loadStored(d.blobId);
      const next = item && await relock(item);
      return next && replaceStored(d.blobId, next);
    });
  }
  for (const key of await undoStore.valueKeys()) await attempt(async () => {
    const row = await undoStore.getRow(key);
    const next = row && await relock(row.sealed ? {sealed: row.sealed, bytes: row.data} : {bytes: textToBytes(JSON.stringify(row.rows))});
    return next && undoStore.replaceRow(key, {run: row.run, kind: row.kind, ids: row.ids || row.rows.map(r => r[0]), ...next});
  });
  if (!failed) await undoStore.markKept();
  return n;
}
