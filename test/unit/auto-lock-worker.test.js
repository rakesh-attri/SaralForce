// The real service worker: does an unlocked vault lock itself?
import {test, mock} from "node:test";
import assert from "node:assert/strict";

const event = () => ({addListener() {}});
const area = () => {
  const data = {};
  return {data,
    get(key, cb) { const keys = key == null ? Object.keys(data) : [].concat(key); queueMicrotask(() => cb(Object.fromEntries(keys.filter(k => k in data).map(k => [k, structuredClone(data[k])])))); },
    set(obj, cb) { Object.assign(data, structuredClone(obj)); queueMicrotask(cb); }, remove(key, cb) { for (const k of [].concat(key)) delete data[k]; queueMicrotask(cb); }};
};
const local = area();
const session = area();
let onMessage = null;
globalThis.chrome = {
  storage: {local, session}, cookies: {get: (d, cb) => cb(null), getAll: (d, cb) => cb([])},
  tabs: {onRemoved: event(), onUpdated: event(), onActivated: event(), query: (q, cb) => cb([])},
  runtime: {id: "ext", getURL: p => "chrome-extension://ext/" + p, getManifest: () => ({version: "0"}), onStartup: event(), onInstalled: event(),
    onMessage: {addListener: f => { onMessage = f; }}, setUninstallURL() {}},
  action: {onClicked: event(), setPopup() {}}
};
let now = Date.now();
mock.method(Date, "now", () => now);
await import("../../addon/background.js");
const send = (message, extra = {}) => new Promise(resolve => onMessage({message, ...extra}, {id: "ext", url: "chrome-extension://ext/options.html"}, resolve));
const minutes = n => { now += n * 60000; };

test("it locks after 30 minutes without use, and use starts the time again", async () => {
  assert.equal((await send("orgVaultSetup", {pin: "123456"})).unlocked, true);
  minutes(20);
  assert.equal((await send("orgVaultSave", {org: {name: "A", env: "production", username: "a@b.co", password: "x"}})).ok, true);
  minutes(20);
  assert.equal((await send("orgVaultStatus")).unlocked, true, "20 minutes after the last use");
  minutes(11);
  const s = await send("orgVaultStatus");
  assert.deepEqual([s.unlocked, s.timedOut, s.orgs.length], [false, true, 1]);
  assert.equal("sfoc_vault_key" in session.data, false, "the key is gone from memory");
  assert.match((await send("orgVaultSave", {org: {name: "B"}})).error, /Locked/);
});

test("an expired key is never used, even when no timer ran", async () => {
  await send("orgVaultUnlock", {pin: "123456"});
  minutes(31);
  const id = (await send("orgVaultStatus")).orgs[0].id;
  const r = await send("orgVaultReveal", {id});
  assert.deepEqual([r.ok, r.password], [false, undefined]);
});

test("looking at the status is not use", async () => {
  await send("orgVaultUnlock", {pin: "123456"});
  for (let i = 0; i < 3; i++) { minutes(11); await send("orgVaultStatus"); }
  assert.equal((await send("orgVaultStatus")).unlocked, false);
});

test("the time can be changed while unlocked only", async () => {
  assert.match((await send("orgVaultAutoLock", {minutes: 0})).error, /Locked/);
  await send("orgVaultUnlock", {pin: "123456"});
  assert.match((await send("orgVaultAutoLock", {minutes: 9999})).error, /listed/);
  assert.equal((await send("orgVaultAutoLock", {minutes: 0})).autoLock, 0);
  minutes(24 * 60);
  assert.equal((await send("orgVaultStatus")).unlocked, true);
  await send("orgVaultAutoLock", {minutes: 5});
  minutes(6);
  assert.equal((await send("orgVaultStatus")).unlocked, false);
});

test("record data: lockable while locked, openable after the PIN; only extension pages may ask", async () => {
  const info = await send("dataLockInfo");
  assert.deepEqual([info.ok, info.kind, info.unlocked], [true, "pin", false]);
  const {seal, open} = await import("../../addon/core/data-lock.js");
  const item = await seal(info, new TextEncoder().encode("x"));
  const no = await send("dataLockUnwrap", {sealed: [item.sealed]});
  assert.deepEqual([no.ok, no.code], [false, "LOCKED"]);
  await send("orgVaultUnlock", {pin: "123456"});
  const {keys} = await send("dataLockUnwrap", {sealed: [item.sealed]});
  assert.equal(new TextDecoder().decode(await open(keys[0], item.sealed, item.data)), "x");
  const page = await new Promise(resolve => onMessage({message: "dataLockUnwrap", sealed: [item.sealed]}, {id: "ext", url: "https://acme.my.salesforce.com/", tab: {id: 1}}, resolve));
  assert.deepEqual(page, {ok: false, error: "Not allowed"});
});
