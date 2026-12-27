import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  MAX_ORGS, ENVIRONMENTS, isLoginHost, validateCustomUrl, loginUrlOf, loginHostOf, validateOrg, pendingMatches,
  createVault, unlockVault, saveOrg, deleteOrg, publicOrgs, decrypt, encrypt, pinError,
  envFromLoginHost, suggestOrgName, findSavedLogin, captureOffer, backfillFingerprints, neverKey,
  VAULT_KEY, loginStartUrl, isVaultShape, AUTOLOGIN_MARK, shouldDeclinePasskey,
} from "../../addon/core/org-vault.js";

// Low iteration count keeps the tests fast; the real vault uses PBKDF2_ITERATIONS.
const IT = 1000;
const base = {name: "Acme Prod", env: "production", username: "admin@acme.com", password: "s3cret!"};

test("login URLs for prod, sandbox and My Domain", () => {
  assert.equal(loginUrlOf({env: "production"}), ENVIRONMENTS.production);
  assert.equal(loginUrlOf({env: "sandbox"}), "https://test.salesforce.com");
  assert.equal(loginUrlOf({env: "custom", customUrl: "acme.my.salesforce.com/"}), "https://acme.my.salesforce.com");
  assert.equal(loginHostOf({env: "custom", customUrl: "https://acme--uat.sandbox.my.salesforce.com/path"}), "acme--uat.sandbox.my.salesforce.com");
  assert.equal(loginUrlOf({env: "custom", customUrl: "https://evil.example.com"}), null);
});

test("custom URL validation", () => {
  assert.equal(validateCustomUrl("https://acme.my.salesforce.com").url, "https://acme.my.salesforce.com");
  assert.match(validateCustomUrl("http://acme.my.salesforce.com").error, /https/);
  assert.match(validateCustomUrl("https://acme.my.salesforce.com.evil.com").error, /My Domain/);
  assert.match(validateCustomUrl("https://acme.lightning.force.com").error, /My Domain/);
  assert.match(validateCustomUrl("https://acme.my.salesforce.com:8443").error, /plain/);
  assert.match(validateCustomUrl("").error, /Enter/);
  assert.ok(isLoginHost("login.salesforce.com"));
  assert.ok(isLoginHost("acme.my.salesforce.mil"));
  assert.ok(!isLoginHost("salesforce.com"));
  assert.ok(isLoginHost("orgfarm-a89f3929ac-dev-ed.develop.my.salesforce.com"));
  assert.ok(isLoginHost("acme--uat.sandbox.my.salesforce.com"));
  assert.ok(isLoginHost("x.scratch.my.salesforce.com"));
  assert.ok(!isLoginHost("x.my.salesforce.com.evil.com"));
  assert.ok(!isLoginHost("x.lightning.force.com"));
  assert.ok(!isLoginHost("my.salesforce.com"));
});

test("org validation: names, cap, username", () => {
  assert.equal(validateOrg(base, []), null);
  assert.match(validateOrg({...base, name: " "}, []), /name/);
  assert.match(validateOrg({...base, username: "admin"}, []), /email/);
  assert.match(validateOrg({...base, password: ""}, []), /password/);
  assert.match(validateOrg({...base, env: "custom", customUrl: "https://x.com"}, []), /My Domain/);
  const saved = [{id: "a", name: "acme prod"}];
  assert.match(validateOrg(base, saved), /already saved/);
  assert.equal(validateOrg({...base, id: "a"}, saved), null, "editing keeps its own name");
  const full = Array.from({length: MAX_ORGS}, (_, i) => ({id: "o" + i, name: "Org " + i}));
  assert.match(validateOrg({...base, name: "Sixth"}, full), /up to 10/);
});

test("pending login only for the same tab, top frame, host and in time", () => {
  const p = {tabId: 7, host: "test.salesforce.com", expires: 2000};
  assert.ok(pendingMatches(p, {tabId: 7, frameId: 0, url: "https://test.salesforce.com/?x=1", now: 1000}));
  assert.ok(!pendingMatches(p, {tabId: 8, frameId: 0, url: "https://test.salesforce.com/", now: 1000}));
  assert.ok(!pendingMatches(p, {tabId: 7, frameId: 3, url: "https://test.salesforce.com/", now: 1000}));
  assert.ok(!pendingMatches(p, {tabId: 7, frameId: 0, url: "https://login.salesforce.com/", now: 1000}));
  assert.ok(!pendingMatches(p, {tabId: 7, frameId: 0, url: "https://test.salesforce.com/", now: 3000}));
  assert.ok(!pendingMatches(null, {tabId: 7, frameId: 0, url: "https://test.salesforce.com/", now: 1000}));
});

test("PIN rules", () => {
  assert.match(pinError("12"), /at least/);
  assert.equal(pinError("1234"), null);
});

test("vault round trip, wrong PIN, edit and delete", async () => {
  const {vault, key} = await createVault("4321", IT);
  let v = await saveOrg(vault, key, base);
  v = await saveOrg(v, key, {name: "UAT", env: "sandbox", username: "admin@acme.com.uat", password: "uatpw"});
  assert.equal(v.orgs.length, 2);
  assert.ok(!JSON.stringify(v).includes("s3cret!"), "passwords are never stored in plain text");

  assert.equal(await unlockVault(v, "0000"), null);
  const k2 = await unlockVault(v, "4321");
  assert.ok(k2);
  assert.equal(await decrypt(k2, v.orgs[0].pw), "s3cret!");

  // Edit without a password keeps the old one.
  const id = v.orgs[0].id;
  v = await saveOrg(v, k2, {id, name: "Acme Production", env: "custom", customUrl: "acme.my.salesforce.com", username: "admin@acme.com"});
  assert.equal(v.orgs[0].name, "Acme Production");
  assert.equal(v.orgs[0].customUrl, "https://acme.my.salesforce.com");
  assert.equal(await decrypt(k2, v.orgs[0].pw), "s3cret!");

  const pub = publicOrgs(v);
  assert.equal(pub[0].loginUrl, "https://acme.my.salesforce.com");
  assert.ok(!("pw" in pub[0]));

  v = deleteOrg(v, id);
  assert.deepEqual(v.orgs.map(o => o.name), ["UAT"]);
});

test("tampered ciphertext fails to decrypt", async () => {
  const {key} = await createVault("4321", IT);
  const blob = await encrypt(key, "pw");
  const bad = {...blob, ct: blob.ct.slice(0, -4) + (blob.ct.endsWith("AAAA") ? "BBBB" : "AAAA")};
  await assert.rejects(() => decrypt(key, bad));
});

test("cap enforced when saving", async () => {
  const {vault, key} = await createVault("4321", IT);
  let v = vault;
  for (let i = 0; i < MAX_ORGS; i++) v = await saveOrg(v, key, {...base, name: "Org " + i});
  await assert.rejects(() => saveOrg(v, key, {...base, name: "Org 11"}), /up to 10/);
});

test("captured login: environment from the login host", () => {
  assert.deepEqual(envFromLoginHost("login.salesforce.com"), {env: "production", customUrl: ""});
  assert.deepEqual(envFromLoginHost("test.salesforce.com"), {env: "sandbox", customUrl: ""});
  assert.deepEqual(envFromLoginHost("acme--uat.sandbox.my.salesforce.com"), {env: "custom", customUrl: "https://acme--uat.sandbox.my.salesforce.com"});
  assert.equal(envFromLoginHost("acme.lightning.force.com"), null);
  assert.equal(envFromLoginHost("orgfarm-x-dev-ed.develop.my.salesforce.com").env, "custom");
  assert.equal(envFromLoginHost("example.com"), null);
});

test("captured login: suggested names are unique", () => {
  assert.equal(suggestOrgName({username: "admin@acme.com", env: "production"}), "Acme");
  assert.equal(suggestOrgName({username: "admin@acme.com.uat", env: "sandbox"}), "Acme uat");
  assert.equal(suggestOrgName({username: "a@b.com", env: "custom", customUrl: "https://acme--dev.sandbox.my.salesforce.com"}), "Acme dev");
  assert.equal(suggestOrgName({username: "a@b.com", env: "custom", customUrl: "https://orgfarm-a89f-dev-ed.develop.my.salesforce.com"}), "Orgfarm-a89f-dev-ed");
  assert.equal(suggestOrgName({username: "admin@acme.com", env: "production"}, [{name: "Acme"}, {name: "acme 2"}]), "Acme 3");
});

test("captured login: save, update, same, never, full", async () => {
  const {vault, key} = await createVault("4321", IT);
  let v = await saveOrg(vault, key, base);
  const cap = {username: "Admin@acme.com ", password: "s3cret!", host: "login.salesforce.com"};
  assert.ok(v.orgs[0].pwHash && v.orgs[0].pwSalt);
  assert.equal(findSavedLogin(v.orgs, cap).id, v.orgs[0].id);
  assert.equal(await captureOffer(v, cap), null, "same password: nothing to ask");
  const upd = await captureOffer(v, {...cap, password: "new!"});
  assert.equal(upd.kind, "update");
  assert.equal(upd.org.id, v.orgs[0].id);
  assert.deepEqual(await captureOffer(v, {...cap, host: "test.salesforce.com"}), {kind: "save"}, "same user on another host is a new login");
  assert.equal(await captureOffer(v, {...cap, password: "new!"}, {never: [neverKey(cap)]}), null);

  // Orgs saved before fingerprints: compare by decrypting when unlocked, else skip.
  const old = {...v, orgs: v.orgs.map(o => ({...o, pwHash: undefined, pwSalt: undefined}))};
  assert.equal(await captureOffer(old, {...cap, password: "new!"}), null, "locked and no fingerprint: unknown");
  assert.equal((await captureOffer(old, {...cap, password: "new!"}, {decryptSaved: o => decrypt(key, o.pw)})).kind, "update");
  const filled = await backfillFingerprints(old, key);
  assert.ok(filled.orgs[0].pwHash);
  assert.equal(await backfillFingerprints(filled, key), null, "nothing left to fill");

  for (let i = 0; i < MAX_ORGS - 1; i++) v = await saveOrg(v, key, {...base, name: "Org " + i});
  assert.equal(await captureOffer(v, {...cap, username: "new@acme.com"}), null, "list full: no save offer");
});

test("one-click login starts on the username form", () => {
  assert.equal(loginStartUrl({env: "production"}), "https://login.salesforce.com/?login=1");
  assert.equal(loginStartUrl({env: "sandbox"}), "https://test.salesforce.com/?login=1");
  assert.equal(loginStartUrl({env: "custom", customUrl: "orgfarm-x-dev-ed.develop.my.salesforce.com"}),
    "https://orgfarm-x-dev-ed.develop.my.salesforce.com/?login=1");
  assert.equal(loginStartUrl({env: "custom", customUrl: "https://evil.example.com"}), null);
});

// Saved logins must survive SaralForce updates: a vault written by v2.4.6
// (frozen below) has to stay readable by every later version, under the same
// storage key. If this fails, the change would orphan users' saved logins.
test("vaults saved by earlier versions still unlock and decrypt", async () => {
  assert.equal(VAULT_KEY, "sfoc_org_logins");
  const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/org-vault-v1.json", import.meta.url), "utf8"));
  assert.ok(isVaultShape(fixture));
  assert.equal(await unlockVault(fixture, "0000"), null);
  const key = await unlockVault(fixture, "2468");
  assert.ok(key);
  const pw = {};
  for (const o of fixture.orgs) pw[o.name] = await decrypt(key, o.pw);
  assert.deepEqual(pw, {"Fixture Prod": "prod-pw-1", "Fixture UAT": "uat-pw-2", "Fixture Dev": "dev-pw-3"});
  assert.deepEqual(publicOrgs(fixture).map(o => o.loginUrl),
    ["https://login.salesforce.com", "https://test.salesforce.com", "https://fixture-dev-ed.develop.my.salesforce.com"]);
});

test("vault shape check", () => {
  assert.ok(!isVaultShape(null));
  assert.ok(!isVaultShape({v: 2}));
  assert.ok(!isVaultShape({v: 1, salt: "a", check: {iv: "a", ct: "b"}, orgs: [{id: "x"}]}));
  assert.ok(isVaultShape({v: 1, salt: "a", check: {iv: "a", ct: "b"}, orgs: []}));
});

test("passkey prompts are declined only during a SaralForce login", () => {
  const webauthn = {publicKey: {challenge: new Uint8Array(8)}};
  assert.equal(AUTOLOGIN_MARK, "sfoc-autologin");
  assert.ok(shouldDeclinePasskey(webauthn, {windowName: "sfoc-autologin"}));
  assert.ok(shouldDeclinePasskey(webauthn, {attr: "1"}));
  assert.ok(!shouldDeclinePasskey(webauthn, {windowName: ""}), "your own login: passkeys work");
  assert.ok(!shouldDeclinePasskey(webauthn, {windowName: "something-else", attr: null}));
  assert.ok(!shouldDeclinePasskey({password: true}, {windowName: "sfoc-autologin"}), "non-WebAuthn calls pass through");
  assert.ok(!shouldDeclinePasskey(undefined, {attr: "1"}));
});
