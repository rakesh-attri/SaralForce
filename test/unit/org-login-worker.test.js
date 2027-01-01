// Runs the real service worker (addon/background.js) against a fake chrome.*
// to check what a one-click login does with Salesforce's OAuth tokens.
import test from "node:test";
import assert from "node:assert/strict";
import {createVault, saveOrg, storeToken, exportKey, decrypt, VAULT_KEY} from "../../addon/core/org-vault.js";

const HOST = "acme.my.salesforce.com";
const event = () => ({addListener() {}});

function area() {
  const data = {};
  return {
    data,
    get(key, cb) {
      const keys = key == null ? Object.keys(data) : [].concat(key);
      setTimeout(() => cb(Object.fromEntries(keys.filter(k => k in data).map(k => [k, structuredClone(data[k])]))), 0);
    },
    set(obj, cb) { Object.assign(data, structuredClone(obj)); setTimeout(cb, 0); },
    remove(key, cb) { for (const k of [].concat(key)) delete data[k]; setTimeout(cb, 0); },
  };
}

const local = area();
const session = area();
const opened = [];
let onMessage = null;
globalThis.chrome = {
  storage: {local, session},
  cookies: {get: (d, cb) => cb(null), getAll: (d, cb) => cb([])},
  tabs: {
    onRemoved: event(), onUpdated: event(), onActivated: event(),
    query: (q, cb) => cb([]),
    update: (id, props, cb) => { opened.push(props.url); cb(); },
  },
  runtime: {
    id: "ext", lastError: undefined, getURL: p => "chrome-extension://ext/" + p, getManifest: () => ({version: "0"}),
    onStartup: event(), onInstalled: event(), onMessage: {addListener: fn => { onMessage = fn; }}, setUninstallURL() {},
  },
  action: {onClicked: event(), setPopup() {}},
};
await import("../../addon/background.js");

const send = msg => new Promise(resolve => onMessage(msg, {id: "ext", url: "chrome-extension://ext/popup.html"}, resolve));

// A Salesforce that rotates: each refresh token works once.
function rotatingSalesforce(first) {
  let valid = first;
  let n = 1;
  const sf = {refreshes: 0, singleAccess: []};
  globalThis.fetch = async (url, opts = {}) => {
    const reply = (status, body) => ({ok: status < 300, status, text: async () => JSON.stringify(body), json: async () => body});
    const u = new URL(url);
    assert.equal(u.hostname, HOST);
    const params = new URLSearchParams(opts.body);
    if (u.pathname === "/services/oauth2/token") {
      sf.refreshes++;
      const used = params.get("refresh_token");
      await new Promise(r => setTimeout(r, 5));
      if (used !== valid) return reply(400, {error: "invalid_grant", error_description: "expired access/refresh token"});
      valid = "RT" + (++n);
      return reply(200, {access_token: "AT" + n, refresh_token: valid, instance_url: "https://" + HOST});
    }
    if (u.pathname === "/services/oauth2/singleaccess") {
      sf.singleAccess.push(opts);
      return reply(200, {frontdoor_uri: `https://${HOST}/secur/frontdoor.jsp?otp=ONE${n}`});
    }
    return reply(404, {});
  };
  return sf;
}

async function connectedOrg() {
  const {vault, key} = await createVault("123456", 1000);
  let v = await saveOrg(vault, key, {name: "Acme", env: "custom", customUrl: "https://" + HOST, username: "a@acme.com", credType: "oauth"});
  const id = v.orgs[0].id;
  v = await storeToken(v, key, {id, refreshToken: "RT1", instanceUrl: "https://" + HOST});
  local.data[VAULT_KEY] = v;
  session.data.sfoc_vault_key = await exportKey(key);
  session.data.sfoc_vault_used = {at: Date.now()};
  opened.length = 0;
  return {id, key, token: () => decrypt(key, local.data[VAULT_KEY].orgs[0].token)};
}

test("a rotated refresh token is saved, so the next login still works", async () => {
  const org = await connectedOrg();
  const sf = rotatingSalesforce("RT1");
  assert.deepEqual(await send({message: "orgLogin", id: org.id, tabId: 7}), {ok: true, reused: false, viaToken: true});
  assert.equal(await org.token(), "RT2");
  assert.equal((await send({message: "orgLogin", id: org.id, tabId: 7})).viaToken, true);
  assert.equal(await org.token(), "RT3");
  assert.equal(sf.refreshes, 2);
});

test("two logins at once never send the same refresh token twice", async () => {
  const org = await connectedOrg();
  rotatingSalesforce("RT1");
  const both = await Promise.all([1, 2].map(tabId => send({message: "orgLogin", id: org.id, tabId})));
  assert.deepEqual(both.map(r => r.viaToken), [true, true]);
  assert.equal(await org.token(), "RT3");
});

test("the opened address holds a one-time link, never the access token", async () => {
  const org = await connectedOrg();
  const sf = rotatingSalesforce("RT1");
  await send({message: "orgLogin", id: org.id, tabId: 7});
  assert.deepEqual(opened, [`https://${HOST}/secur/frontdoor.jsp?otp=ONE2`]);
  assert.equal(sf.singleAccess[0].headers.Authorization, "Bearer AT2");
});

test("a revoked token is dropped and the user is asked to connect again", async () => {
  const org = await connectedOrg();
  rotatingSalesforce("SOMETHING-ELSE");
  const res = await send({message: "orgLogin", id: org.id, tabId: 7});
  assert.equal(res.ok, false);
  assert.equal(res.reconnect, true);
  assert.equal(local.data[VAULT_KEY].orgs[0].token, undefined);
  assert.deepEqual(opened, []);
});
