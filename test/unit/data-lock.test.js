import {test} from "node:test";
import assert from "node:assert/strict";
import {createVault, unlockVault, isVaultShape, decrypt} from "../../addon/core/org-vault.js";
import {dataLockService, mergeDataKeys, open, rewrap, seal, withDataKey, isSessionKid, LOCKED, LOST} from "../../addon/core/data-lock.js";
import {AUTO_LOCK_MINUTES, autoLockLabel, lockDue} from "../../addon/core/auto-lock.js";

const IT = 1000;
const bytes = t => new TextEncoder().encode(t);
const text = b => new TextDecoder().decode(b);
const SECRET = "Id,Email\n003,jane@acme.com";

async function pinVault(pin = "123456") {
  const {vault, key} = await createVault(pin, IT);
  return {vault: await withDataKey(vault, key), key};
}
// The worker with this vault; lock() and unlock() as the PIN would.
function worker({vault = null, key = null} = {}) {
  const s = {vault, key, session: null};
  const service = dataLockService({getVault: async () => s.vault, vaultKey: async () => s.key, session: {get: async () => s.session, set: async p => { s.session = p; }}});
  return {s, ...service, async read(item) { const {keys} = await service.unwrap({sealed: [item.sealed]}); return text(await open(keys[0], item.sealed, item.data)); }};
}

test("data can be locked while Org Logins is locked, and opened only with the PIN", async () => {
  const {vault, key} = await pinVault();
  assert.ok(isVaultShape(vault));
  const w = worker({vault});
  const info = await w.info();
  assert.deepEqual([info.kind, info.setUp, info.unlocked], ["pin", true, false]);
  const item = await seal(info, bytes(SECRET));
  assert.ok(!text(item.data).includes("jane") && !JSON.stringify([vault, item.sealed]).includes("jane"));
  await assert.rejects(() => w.read(item), e => e.code === LOCKED);
  w.s.key = key;
  assert.equal(await w.read(item), SECRET);
});

test("the private key is never handed out, and is stored only encrypted", async () => {
  const {vault, key} = await pinVault();
  const w = worker({vault, key});
  const priv = await decrypt(key, vault.dataKeys[0].priv);
  const item = await seal(await w.info(), bytes(SECRET));
  const out = JSON.stringify([await w.info(), await w.unwrap({sealed: [item.sealed]}), vault]);
  assert.ok(!out.includes(priv.slice(100, 160)));
  assert.equal(await unlockVault(vault, "000000"), null);
});

test("changed data is refused, not returned", async () => {
  const {vault, key} = await pinVault();
  const w = worker({vault, key});
  const item = await seal(await w.info(), bytes(SECRET));
  item.data[3] ^= 1;
  await assert.rejects(() => w.read(item));
});

test("without a PIN, data opens until the browser closes, and moves to the PIN later", async () => {
  const w = worker();
  const info = await w.info();
  assert.ok(info.kind === "session" && !info.setUp && isSessionKid(info.kid));
  const item = await seal(info, bytes(SECRET));
  assert.equal(await w.read(item), SECRET);
  const {vault, key} = await pinVault();
  const moved = {sealed: await rewrap(w.s.session.priv, item.sealed, vault.dataKeys[0]), data: item.data};
  Object.assign(w.s, {session: null, vault, key});
  assert.equal(await w.read(moved), SECRET);
  await assert.rejects(() => w.read(item), e => e.code === LOST && /browser was closed/.test(e.message));
});

test("after a reset the old data is lost, and says why; the matching logins backup brings it back", async () => {
  const old = await pinVault();
  const item = await seal(await worker(old).info(), bytes(SECRET));
  const now = await pinVault("654321");
  await assert.rejects(() => worker(now).read(item), e => e.code === LOST && /has been reset/.test(e.message));
  const merged = await mergeDataKeys(old.vault, old.key, now.vault, now.key);
  const w = worker({vault: merged, key: old.key});
  assert.equal(await w.read(item), SECRET);
  assert.equal((await w.info()).kid, now.vault.dataKeys[0].kid, "this computer's own key stays the current one");
  const later = await seal(await worker(now).info(), bytes("later"));
  assert.equal(await w.read(later), "later");
});

test("importing a logins backup never silently drops this computer's key", async () => {
  const [mine, other] = [await pinVault(), await pinVault("654321")];
  await assert.rejects(() => mergeDataKeys(other.vault, other.key, mine.vault, null), /Unlock Org Logins/);
  const same = await mergeDataKeys(mine.vault, mine.key, mine.vault, null);
  assert.equal(same.dataKeys.length, 1, "its own backup needs no unlocking");
  const plain = (await createVault("111111", IT));
  assert.deepEqual((await mergeDataKeys(plain.vault, plain.key, null, null)).dataKeys, []);
});

test("auto-lock: due after the chosen time, never by time when set to browser close, and not fooled by the clock", () => {
  const now = 1e12;
  assert.equal(lockDue(now - 29 * 60000, 30, now), 60000);
  assert.equal(lockDue(now - 30 * 60000, 30, now), 0);
  assert.equal(lockDue(0, 30, now), 0);
  assert.equal(lockDue(now + 3600e3, 30, now), 0, "a clock set back");
  assert.equal(lockDue(now - 1e9, 0, now), null);
  assert.deepEqual(AUTO_LOCK_MINUTES.map(autoLockLabel).slice(3), ["After 1 hour without use", "After 4 hours without use", "When the browser closes"]);
});
