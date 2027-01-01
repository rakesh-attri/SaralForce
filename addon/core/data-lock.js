// Locks record data kept in this browser (sandbox backups, undo copies of
// imports). Data is encrypted with a fresh AES key, and that key with a public
// RSA key, so anything can be locked at any time without a PIN. Opening needs
// the private key, which is encrypted with the Org Logins PIN (org-vault.js)
// and never leaves the service worker. Pure apart from WebCrypto.
//
// vault.dataKeys: [{kid, pub, priv: {iv, ct}}], the current one first. Older
// ones stay, so a restored logins backup can still open what it locked.
// Without a PIN there is a session key pair in memory only ("s-…"): what it
// locked can be opened until the browser closes.
// sealed: {kid, k, iv}: which key pair, the wrapped AES key, the IV.
import {decrypt, encrypt, fromB64, randomB64, toB64} from "./org-vault.js";

const RSA = {name: "RSA-OAEP", hash: "SHA-256"};
const AES = {name: "AES-GCM", length: 256};
export const isSessionKid = kid => String(kid || "").startsWith("s-");

async function keyPair(prefix) {
  const pair = await crypto.subtle.generateKey({...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1])}, true, ["wrapKey", "unwrapKey"]);
  return {
    kid: prefix + randomB64(9).replace(/[^a-zA-Z0-9]/g, "x"),
    pub: toB64(await crypto.subtle.exportKey("spki", pair.publicKey)),
    priv: toB64(await crypto.subtle.exportKey("pkcs8", pair.privateKey))
  };
}

export const newSessionKey = () => keyPair("s-");

export async function newDataKey(vaultKey) {
  const k = await keyPair("p-");
  return {...k, priv: await encrypt(vaultKey, k.priv)};
}

// The vault with a data key. → the same object when it has one.
export async function withDataKey(vault, vaultKey) {
  return vault.dataKeys && vault.dataKeys.length ? vault : {...vault, dataKeys: [await newDataKey(vaultKey)]};
}

// A logins backup (incoming) replaces the vault of this computer (current).
// This computer's keys stay and stay first, locked with the backup's PIN.
// currentKey: null when this vault is locked, which is only fine when the
// backup already has all its keys.
export async function mergeDataKeys(incoming, incomingKey, current, currentKey) {
  const theirs = incoming.dataKeys || [];
  const mine = [];
  for (const k of (current && current.dataKeys) || []) {
    const same = theirs.find(t => t.kid === k.kid);
    if (same) mine.push(same);
    else if (currentKey) mine.push({...k, priv: await encrypt(incomingKey, await decrypt(currentKey, k.priv))});
    else throw new Error("Unlock Org Logins with its current PIN first. Otherwise the encrypted backups on this computer could no longer be opened.");
  }
  return {...incoming, dataKeys: [...mine, ...theirs.filter(t => !mine.some(m => m.kid === t.kid))]};
}

export async function seal({kid, pub}, bytes) {
  const wrapping = await crypto.subtle.importKey("spki", fromB64(pub), RSA, false, ["wrapKey"]);
  const key = await crypto.subtle.generateKey(AES, true, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({name: "AES-GCM", iv}, key, bytes));
  return {sealed: {kid, k: toB64(await crypto.subtle.wrapKey("raw", key, wrapping, RSA)), iv: toB64(iv)}, data};
}

// The AES key of one sealed item (base64), from the private key (base64).
export async function unwrapItemKey(priv, sealed) {
  const own = await crypto.subtle.importKey("pkcs8", fromB64(priv), RSA, false, ["unwrapKey"]);
  const key = await crypto.subtle.unwrapKey("raw", fromB64(sealed.k), own, RSA, AES, true, ["decrypt"]);
  return toB64(await crypto.subtle.exportKey("raw", key));
}

// The same item, its key wrapped for another key pair. The data stays as it is.
export async function rewrap(priv, sealed, {kid, pub}) {
  const wrapping = await crypto.subtle.importKey("spki", fromB64(pub), RSA, false, ["wrapKey"]);
  const key = await crypto.subtle.importKey("raw", fromB64(await unwrapItemKey(priv, sealed)), AES, true, ["encrypt"]);
  return {...sealed, kid, k: toB64(await crypto.subtle.wrapKey("raw", key, wrapping, RSA))};
}

export async function open(itemKey, sealed, data) {
  const key = await crypto.subtle.importKey("raw", fromB64(itemKey), AES, false, ["decrypt"]);
  return new Uint8Array(await crypto.subtle.decrypt({name: "AES-GCM", iv: fromB64(sealed.iv)}, key, data));
}

const coded = (code, message) => Object.assign(new Error(message), {code});
export const LOCKED = "LOCKED"; // the PIN opens it
export const LOST = "LOST"; // nothing opens it any more

// What the service worker answers. getVault() → vault or null; vaultKey() →
// the unlocked key or null; session {get(), set(pair)}: the pair in memory.
export function dataLockService({getVault, vaultKey, session}) {
  async function sessionPair() {
    let pair = await session.get();
    if (!pair) await session.set(pair = await newSessionKey());
    return pair;
  }
  return {
    // The public key to lock with. kind "pin", or "session" when no PIN is set
    // (or the PIN was not entered since this feature came). setUp: a PIN exists.
    async info() {
      const vault = await getVault();
      const k = vault && vault.dataKeys && vault.dataKeys[0];
      const {kid, pub} = k || await sessionPair();
      return {ok: true, kind: k ? "pin" : "session", setUp: !!vault, unlocked: !!(await vaultKey()), kid, pub};
    },
    // {sealed: [..]} → {keys: [..]}, in order.
    async unwrap({sealed}) {
      const vault = await getVault();
      const keys = [];
      for (const s of sealed || []) {
        let priv;
        if (isSessionKid(s.kid)) {
          const pair = await session.get();
          if (!pair || pair.kid !== s.kid) throw coded(LOST, "This copy could only be opened until the browser was closed, because no PIN was set when it was made.");
          priv = pair.priv;
        } else {
          const k = ((vault && vault.dataKeys) || []).find(x => x.kid === s.kid);
          if (!k) throw coded(LOST, "This data was encrypted with a PIN that has been reset since. It can't be opened any more, unless you restore the Org Logins backup that goes with it.");
          const key = await vaultKey();
          if (!key) throw coded(LOCKED, "Enter your Org Logins PIN to open this data.");
          priv = await decrypt(key, k.priv);
        }
        keys.push(await unwrapItemKey(priv, s));
      }
      return {ok: true, keys};
    }
  };
}
