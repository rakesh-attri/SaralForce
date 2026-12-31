import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  MAX_ORGS, ENVIRONMENTS, isLoginHost, validateCustomUrl, loginUrlOf, loginHostOf, validateOrg, pendingMatches, pendingGuides,
  createVault, unlockVault, saveOrg, deleteOrg, publicOrgs, decrypt, encrypt, pinError,
  envFromLoginHost, suggestOrgName, findSavedLogin, captureOffer, backfillFingerprints, neverKey,
  VAULT_KEY, loginStartUrl, isVaultShape, isLoginPath, landedSignedIn, sessionCandidates, MIN_UNLOCK_PIN, AUTOLOGIN_MARK, shouldDeclinePasskey,
  hasToken, storeToken, clearToken,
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
  assert.match(pinError("12345"), /at least 6/, "a new PIN");
  assert.equal(pinError("123456"), null);
  assert.equal(pinError("1234", MIN_UNLOCK_PIN), null, "a PIN set before still unlocks");
});

test("vault round trip, wrong PIN, edit and delete", async () => {
  const {vault, key} = await createVault("654321", IT);
  let v = await saveOrg(vault, key, base);
  v = await saveOrg(v, key, {name: "UAT", env: "sandbox", username: "admin@acme.com.uat", password: "uatpw"});
  assert.equal(v.orgs.length, 2);
  assert.ok(!JSON.stringify(v).includes("s3cret!"), "passwords are never stored in plain text");

  assert.equal(await unlockVault(v, "000000"), null);
  const k2 = await unlockVault(v, "654321");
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
  const {key} = await createVault("654321", IT);
  const blob = await encrypt(key, "pw");
  const bad = {...blob, ct: blob.ct.slice(0, -4) + (blob.ct.endsWith("AAAA") ? "BBBB" : "AAAA")};
  await assert.rejects(() => decrypt(key, bad));
});

test("cap enforced when saving", async () => {
  const {vault, key} = await createVault("654321", IT);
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
  const {vault, key} = await createVault("654321", IT);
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

test("the org's passkey page is guided, never given the login", () => {
  const p = {tabId: 7, host: "test.salesforce.com", expires: 2000};
  const url = "https://acme--devpro.sandbox.my.salesforce.com/_ui/identity/verification/method/UnifiedPasskeyVerificationUi/e?vcsrf=x";
  const at = {tabId: 7, frameId: 0, url, now: 1000};
  assert.ok(pendingGuides(p, at));
  assert.ok(!pendingMatches(p, at), "no credentials on the My Domain page");
  assert.ok(!pendingGuides(p, {...at, tabId: 8}));
  assert.ok(!pendingGuides(p, {...at, frameId: 2}));
  assert.ok(!pendingGuides(p, {...at, now: 3000}));
  assert.ok(!pendingGuides(null, at));
  assert.ok(!pendingGuides(p, {...at, url: "https://evil.example.com/_ui/identity/verification/e"}));
  assert.ok(!pendingGuides(p, {...at, url: "http://acme.my.salesforce.com/_ui/identity/verification/e"}));
  assert.ok(!pendingGuides(p, {...at, url: "https://acme.my.salesforce.com/home/home.jsp"}));
  const own = {...at, url: "https://test.salesforce.com/_ui/identity/verification/e"};
  assert.ok(pendingGuides(p, own) && !pendingMatches(p, own), "no credentials on the saved host's identity pages either");
});

test("a saved login is only given to login pages, never to pages of a signed-in org", () => {
  const p = {tabId: 7, host: "acme.my.salesforce.com", expires: 2000};
  const gets = path => pendingMatches(p, {tabId: 7, frameId: 0, url: "https://acme.my.salesforce.com" + path, now: 1000});
  for (const path of ["/", "/?type=twobox", "/?ec=302&startURL=%2Fhome", "/login.jsp", "/secur/login_portal.jsp"]) assert.ok(gets(path), path);
  for (const path of ["/home/home.jsp", "/005xx0000012345/e", "/apex/CustomerLogin", "/loginHistory", "/secur/frontdoor.jsp",
    "/_ui/system/security/ChangePassword", "/_ui/identity/verification/e"]) assert.ok(!gets(path), path);
  const skipped = path => landedSignedIn(p, {tabId: 7, frameId: 0, url: "https://acme.my.salesforce.com" + path});
  for (const path of ["/home/home.jsp", "/005xx0000012345/e"]) assert.ok(skipped(path), path);
  for (const path of ["/", "/?type=twobox", "/secur/frontdoor.jsp", "/_ui/identity/verification/e"]) assert.ok(!skipped(path), path);
  assert.ok(!landedSignedIn(p, {tabId: 8, frameId: 0, url: "https://acme.my.salesforce.com/home/home.jsp"}));
  assert.ok(isLoginPath("https://login.salesforce.com/anything"));
  assert.ok(!isLoginPath("not a url"));
});

test("which signed-in orgs could be a saved login", () => {
  const sessions = ["acme.my.salesforce.com", "acme--uat.sandbox.my.salesforce.com", "x.scratch.my.salesforce.com", "acme.lightning.force.com", "login.salesforce.com"].map(host => ({host}));
  assert.deepEqual(sessionCandidates({env: "production"}, sessions), ["acme.my.salesforce.com"]);
  assert.deepEqual(sessionCandidates({env: "sandbox"}, sessions), ["acme--uat.sandbox.my.salesforce.com", "x.scratch.my.salesforce.com"]);
  assert.deepEqual(sessionCandidates({env: "custom", customUrl: "https://acme.my.salesforce.com"}, sessions), ["acme.my.salesforce.com"]);
  assert.deepEqual(sessionCandidates({env: "custom", customUrl: "https://other.my.salesforce.com"}, sessions), []);
});

test("one login, whether typed on My Domain or on login/test.salesforce.com", () => {
  const at = host => ({username: "Admin@acme.com", host});
  const prod = [{id: "p", env: "production", username: "admin@acme.com"}];
  const sbx = [{id: "s", env: "sandbox", username: "admin@acme.com"}];
  const custom = [{id: "c", env: "custom", customUrl: "https://acme--uat.sandbox.my.salesforce.com", username: "admin@acme.com"}];
  assert.equal(findSavedLogin(prod, at("acme.my.salesforce.com")).id, "p");
  assert.equal(findSavedLogin(prod, at("acme--uat.sandbox.my.salesforce.com")), null);
  assert.equal(findSavedLogin(sbx, at("acme--uat.sandbox.my.salesforce.com")).id, "s");
  assert.equal(findSavedLogin(sbx, at("login.salesforce.com")), null);
  assert.equal(findSavedLogin(custom, at("test.salesforce.com")).id, "c");
  assert.equal(findSavedLogin(custom, at("other--uat.sandbox.my.salesforce.com")), null);
  assert.equal(findSavedLogin([...sbx, ...custom], at("acme--uat.sandbox.my.salesforce.com")).id, "c", "the exact address wins");
  assert.equal(findSavedLogin(prod, at("evil.example.com")), null);
});

test("one-click login starts on the page with username and password", () => {
  assert.equal(loginStartUrl({env: "production"}), "https://login.salesforce.com/?type=twobox");
  assert.equal(loginStartUrl({env: "sandbox"}), "https://test.salesforce.com/?type=twobox");
  assert.equal(loginStartUrl({env: "custom", customUrl: "orgfarm-x-dev-ed.develop.my.salesforce.com"}),
    "https://orgfarm-x-dev-ed.develop.my.salesforce.com/?type=twobox");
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

// ── OAuth orgs ───────────────────────────────────────────────────────────
test("an OAuth org is valid without a password", () => {
  const oauth = {name: "Acme", env: "production", username: "admin@acme.com", credType: "oauth"};
  assert.equal(validateOrg(oauth, []), null);
  // A password org still requires a password.
  assert.match(validateOrg({...oauth, credType: "password"}, []), /password/);
});

test("saveOrg creates an OAuth org with no stored credential, then storeToken connects it", async () => {
  const {vault, key} = await createVault("654321", IT);
  let v = await saveOrg(vault, key, {name: "Acme", env: "production", username: "admin@acme.com", credType: "oauth"});
  const org = v.orgs[0];
  assert.equal(org.credType, "oauth");
  assert.ok(!org.pw, "no password stored");
  assert.ok(!hasToken(org), "not connected yet");
  assert.ok(isVaultShape(v), "an unconnected OAuth org is a readable vault");

  let pub = publicOrgs(v)[0];
  assert.equal(pub.credType, "oauth");
  assert.equal(pub.connected, false);

  v = await storeToken(v, key, {id: org.id, refreshToken: "5Aep!refresh", instanceUrl: "https://acme.my.salesforce.com"});
  const connected = v.orgs[0];
  assert.ok(hasToken(connected));
  assert.equal(connected.instanceUrl, "https://acme.my.salesforce.com");
  assert.equal(await decrypt(key, connected.token), "5Aep!refresh", "refresh token round-trips encrypted");
  assert.ok(isVaultShape(v));

  pub = publicOrgs(v)[0];
  assert.equal(pub.connected, true);
});

test("clearToken drops a dead token and reverts to password only when one is saved", async () => {
  const {vault, key} = await createVault("654321", IT);
  // OAuth org with no password fallback → stays OAuth, needs reconnect.
  let v = await saveOrg(vault, key, {name: "NoPw", env: "production", username: "a@acme.com", credType: "oauth"});
  v = await storeToken(v, key, {id: v.orgs[0].id, refreshToken: "tok", instanceUrl: "https://a.my.salesforce.com"});
  v = clearToken(v, v.orgs[0].id);
  assert.ok(!hasToken(v.orgs[0]));
  assert.equal(v.orgs[0].credType, "oauth");
  assert.equal(v.orgs[0].instanceUrl, undefined);

  // OAuth org that also has a saved password → reverts to a password org.
  let v2 = await saveOrg(vault, key, {name: "WithPw", env: "production", username: "b@acme.com", credType: "oauth", password: "fallback"});
  v2 = await storeToken(v2, key, {id: v2.orgs[0].id, refreshToken: "tok2"});
  assert.ok(hasToken(v2.orgs[0]));
  v2 = clearToken(v2, v2.orgs[0].id);
  assert.ok(!hasToken(v2.orgs[0]));
  assert.equal(v2.orgs[0].credType, "password");
  assert.equal(await decrypt(key, v2.orgs[0].pw), "fallback");
});

test("isVaultShape accepts a mix of password and OAuth orgs but rejects a password org missing its pw", () => {
  const blob = {iv: "aXY=", ct: "Y3Q="};
  const good = {v: 1, salt: "s", check: blob, orgs: [
    {id: "1", name: "P", username: "a@b.c", pw: blob},
    {id: "2", name: "O", username: "d@e.f", credType: "oauth", token: blob},
    {id: "3", name: "Unconnected", username: "g@h.i", credType: "oauth"},
  ]};
  assert.ok(isVaultShape(good));
  const bad = {v: 1, salt: "s", check: blob, orgs: [{id: "1", name: "P", username: "a@b.c"}]};
  assert.ok(!isVaultShape(bad), "a non-OAuth org with no pw is not a readable vault");
});
