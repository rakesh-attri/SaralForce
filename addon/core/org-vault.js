// Org Logins vault: up to MAX_ORGS saved Salesforce logins whose passwords are
// encrypted with a master PIN (PBKDF2 → AES-GCM). Pure apart from WebCrypto,
// so the service worker and the unit tests share it.
//
// Stored shape (chrome.storage.local, VAULT_KEY):
//   {v: 1, salt, check: {iv, ct}, orgs: [{id, name, env, customUrl, username, credType, lastUsed, ...cred}]}
// A "password" org has pw: {iv, ct} (+ pwSalt/pwHash). An "oauth" org has an
// encrypted refresh token token: {iv, ct} plus instanceUrl, once connected.
// Usernames stay readable so the list shows while locked; only secrets are encrypted.

export const VAULT_KEY = "sfoc_org_logins";
export const MAX_ORGS = 10;
export const MIN_PIN = 6;
// PINs set before the minimum was raised still unlock their vault or backup.
export const MIN_UNLOCK_PIN = 4;
export const PBKDF2_ITERATIONS = 600000;
export const ENVIRONMENTS = {
  production: "https://login.salesforce.com",
  sandbox: "https://test.salesforce.com",
};
export const ENV_LABELS = {production: "Production", sandbox: "Sandbox", custom: "My Domain"};
const CHECK_TEXT = "saralforce-org-vault";

// Hosts a saved login may point at: the two generic login hosts, or a My Domain.
// Any My Domain, including .sandbox., .develop., .scratch., .demo., .patch. and similar.
const LOGIN_HOST = /^(login|test)\.salesforce\.com$|^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.my\.(salesforce\.com|salesforce\.mil|sfcrmproducts\.cn)$/;

export function isLoginHost(host) {
  return LOGIN_HOST.test(String(host || "").toLowerCase());
}

const GENERIC_LOGIN_HOST = /^(login|test)\.salesforce\.com$/;

// Is this address a login page, not a page of a signed-in org on the same
// My Domain host? Saved logins are only ever typed into login pages. Keep in
// sync with onLoginPath in button.js.
export function isLoginPath(url) {
  let u;
  try { u = new URL(url); } catch (e) { return false; }
  if (GENERIC_LOGIN_HOST.test(u.hostname.toLowerCase())) return !u.pathname.startsWith("/_ui/");
  return /^\/(?:$|(?:login|identitylogin)(?:[./]|$)|secur\/login)/i.test(u.pathname);
}

// Sandbox and scratch orgs log in through test.salesforce.com, all others
// through login.salesforce.com. Usernames are unique within each of the two.
export function isSandboxHost(host) {
  const h = String(host || "").toLowerCase();
  return h === "test.salesforce.com" || /--|\.(sandbox|scratch)\./.test(h);
}

// → {url} with the normalised origin, or {error}.
export function validateCustomUrl(raw) {
  let text = String(raw || "").trim();
  if (!text) return {error: "Enter the My Domain login URL."};
  if (!/^[a-z]+:\/\//i.test(text)) text = "https://" + text;
  let u;
  try { u = new URL(text); } catch (e) { return {error: "That is not a valid URL."}; }
  if (u.protocol !== "https:") return {error: "The URL must start with https://"};
  if (u.port || u.username || u.password) return {error: "Use the plain My Domain URL, e.g. https://acme.my.salesforce.com"};
  if (!isLoginHost(u.hostname)) return {error: "Use a Salesforce My Domain URL, e.g. https://acme.my.salesforce.com"};
  return {url: u.origin};
}

export function loginUrlOf(org) {
  if (!org) return null;
  if (org.env === "custom") {
    const r = validateCustomUrl(org.customUrl);
    return r.url || null;
  }
  return ENVIRONMENTS[org.env] || null;
}

// Where a one-click login starts: the page with username and password together,
// the one Salesforce's own "Log in with a password" link opens. Asking for the
// username alone lets an org answer with its passkey page before the password.
// Never add ?un=: it puts the username in the URL and history.
export function loginStartUrl(org) {
  const url = loginUrlOf(org);
  if (!url) return null;
  const u = new URL(url);
  u.searchParams.set("type", "twobox");
  return u.href;
}

export function loginHostOf(org) {
  const url = loginUrlOf(org);
  return url ? new URL(url).hostname : null;
}

// Checks a new or edited org against the saved list. `existing` is the vault's
// orgs; `org.id` set means an edit. → error text or null.
export function validateOrg(org, existing = [], {requirePassword = true} = {}) {
  const name = String(org.name || "").trim();
  if (!name) return "Give the org a name.";
  if (name.length > 40) return "Keep the name under 40 characters.";
  const others = existing.filter(o => o.id !== org.id);
  if (!org.id && existing.length >= MAX_ORGS) return `You can save up to ${MAX_ORGS} orgs. Delete one first.`;
  if (others.some(o => o.name.trim().toLowerCase() === name.toLowerCase())) return `An org named "${name}" is already saved.`;
  if (!["production", "sandbox", "custom"].includes(org.env)) return "Pick Production, Sandbox or My Domain.";
  if (org.env === "custom") {
    const r = validateCustomUrl(org.customUrl);
    if (r.error) return r.error;
  }
  const username = String(org.username || "").trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(username)) return "The username looks like an email, e.g. admin@acme.com.uat";
  // OAuth orgs carry no password; the refresh token is stored after connecting.
  if (requirePassword && org.credType !== "oauth" && !org.password) return "Enter the password.";
  return null;
}

// ── Pending login ──────────────────────────────────────────────────────
// One-shot handoff from the worker to the content script on the login page.
export const PENDING_TTL_MS = 60000;

export function pendingMatches(pending, {tabId, frameId, url, now = Date.now()}) {
  if (!pending || pending.tabId !== tabId || frameId !== 0) return false;
  if (!(pending.expires > now)) return false;
  let host;
  try { host = new URL(url).hostname.toLowerCase(); } catch (e) { return false; }
  return host === pending.host && isLoginPath(url);
}

// A Salesforce identity check (passkey, code …), on any login host.
export function isIdentityPage(url) {
  let u;
  try { u = new URL(url); } catch (e) { return false; }
  return u.protocol === "https:" && isLoginHost(u.hostname) && u.pathname.startsWith("/_ui/identity/");
}

// After the username, Salesforce may ask for a passkey, usually on the org's
// My Domain. An identity page never gets the credentials; SaralForce may only
// press "Log in with a password" on it, which leads back to the login page.
export function pendingGuides(pending, {tabId, frameId, url, now = Date.now()}) {
  if (!pending || pending.tabId !== tabId || frameId !== 0) return false;
  if (!(pending.expires > now)) return false;
  return isIdentityPage(url);
}

// ── Crypto ─────────────────────────────────────────────────────────────
const enc = new TextEncoder();
const dec = new TextDecoder();

export function toB64(bytes) {
  let s = "";
  const a = new Uint8Array(bytes);
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s);
}

export function fromB64(text) {
  const s = atob(String(text || ""));
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a;
}

export function randomB64(n) {
  return toB64(crypto.getRandomValues(new Uint8Array(n)));
}

export async function deriveKey(pin, saltB64, iterations = PBKDF2_ITERATIONS) {
  const base = await crypto.subtle.importKey("raw", enc.encode(String(pin)), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    {name: "PBKDF2", hash: "SHA-256", salt: fromB64(saltB64), iterations},
    base, {name: "AES-GCM", length: 256}, true, ["encrypt", "decrypt"]);
}

export async function exportKey(key) {
  return toB64(await crypto.subtle.exportKey("raw", key));
}

export async function importKey(rawB64) {
  return crypto.subtle.importKey("raw", fromB64(rawB64), {name: "AES-GCM"}, true, ["encrypt", "decrypt"]);
}

export async function encrypt(key, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name: "AES-GCM", iv}, key, enc.encode(String(text)));
  return {iv: toB64(iv), ct: toB64(ct)};
}

// Throws when the key is wrong or the blob was tampered with.
export async function decrypt(key, blob) {
  const pt = await crypto.subtle.decrypt({name: "AES-GCM", iv: fromB64(blob.iv)}, key, fromB64(blob.ct));
  return dec.decode(pt);
}

export function pinError(pin, min = MIN_PIN) {
  return String(pin || "").length < min ? `The PIN needs at least ${min} characters.` : null;
}

// New, empty vault for this PIN. → {vault, key}
export async function createVault(pin, iterations = PBKDF2_ITERATIONS) {
  const err = pinError(pin);
  if (err) throw new Error(err);
  const salt = randomB64(16);
  const key = await deriveKey(pin, salt, iterations);
  return {vault: {v: 1, salt, iterations, check: await encrypt(key, CHECK_TEXT), orgs: []}, key};
}

// → key when the PIN is right, null when it is wrong.
export async function unlockVault(vault, pin) {
  if (!vault || !vault.salt || !vault.check) return null;
  const key = await deriveKey(pin, vault.salt, vault.iterations || PBKDF2_ITERATIONS);
  try {
    return (await decrypt(key, vault.check)) === CHECK_TEXT ? key : null;
  } catch (e) {
    return null;
  }
}

// The org list without password blobs, for the UI.
// A stored vault this code can read. Anything else is kept untouched (never
// treated as "not set up"), so a bad read can't lead to a new PIN set-up
// overwriting saved logins.
export function isVaultShape(v) {
  const blob = b => !!b && typeof b.iv === "string" && typeof b.ct === "string";
  // A password org has an encrypted pw. An OAuth org may have no credential yet
  // (added but not connected) or an encrypted refresh token.
  return !!v && typeof v === "object" && v.v === 1 && typeof v.salt === "string" && blob(v.check) &&
    Array.isArray(v.orgs) && v.orgs.every(o => o && typeof o.id === "string" && typeof o.name === "string" &&
      typeof o.username === "string" && (o.credType === "oauth" || blob(o.pw)));
}

// True once an org has a stored (encrypted) OAuth refresh token.
export function hasToken(org) {
  return !!(org && org.token && typeof org.token.iv === "string" && typeof org.token.ct === "string");
}

export function publicOrgs(vault) {
  return ((vault && vault.orgs) || []).map(o => ({
    id: o.id, name: o.name, env: o.env, customUrl: o.customUrl || "", username: o.username,
    loginUrl: loginUrlOf(o), lastUsed: o.lastUsed || 0,
    credType: o.credType === "oauth" ? "oauth" : "password", connected: hasToken(o),
  }));
}

// Adds or updates an org (password re-encrypted only when a new one is given).
// → new vault; throws with the validation message.
export async function saveOrg(vault, key, org) {
  const orgs = vault.orgs || [];
  const prev = org.id ? orgs.find(o => o.id === org.id) : null;
  if (org.id && !prev) throw new Error("That org is no longer saved.");
  const credType = org.credType === "oauth" ? "oauth" : "password";
  const err = validateOrg({...org, credType}, orgs, {requirePassword: !prev});
  if (err) throw new Error(err);
  const next = {
    id: prev ? prev.id : randomB64(9).replace(/[^a-zA-Z0-9]/g, "x"),
    name: String(org.name).trim(),
    env: org.env,
    customUrl: org.env === "custom" ? validateCustomUrl(org.customUrl).url : "",
    username: String(org.username).trim(),
    credType,
    lastUsed: prev ? prev.lastUsed || 0 : 0,
  };
  // Keep any stored OAuth token across an edit.
  if (prev && hasToken(prev)) { next.token = prev.token; next.instanceUrl = prev.instanceUrl; next.authAt = prev.authAt; }
  // A password is kept as a fallback even for OAuth orgs, if one is supplied or
  // already stored. OAuth orgs with no password simply have none of these.
  if (org.password) Object.assign(next, {pw: await encrypt(key, org.password)}, await fingerprintFields(org.password));
  else if (prev && prev.pw) { next.pw = prev.pw; next.pwSalt = prev.pwSalt; next.pwHash = prev.pwHash; }
  return {...vault, orgs: prev ? orgs.map(o => o.id === prev.id ? next : o) : [...orgs, next]};
}

export function deleteOrg(vault, id) {
  return {...vault, orgs: (vault.orgs || []).filter(o => o.id !== id)};
}

// Stores an encrypted refresh token and the instance URL on an org. → new vault.
export async function storeToken(vault, key, {id, refreshToken, instanceUrl}) {
  const orgs = (vault && vault.orgs) || [];
  const org = orgs.find(o => o.id === id);
  if (!org) throw new Error("That org is no longer saved.");
  const token = await encrypt(key, String(refreshToken));
  const next = {...org, credType: "oauth", token, instanceUrl: instanceUrl || org.instanceUrl || "", authAt: Date.now()};
  return {...vault, orgs: orgs.map(o => o.id === id ? next : o)};
}

// Drops a dead token (password changed / revoked). Reverts to a password org
// when a password is still saved, otherwise stays OAuth and needs reconnecting.
export function clearToken(vault, id) {
  return {...vault, orgs: ((vault && vault.orgs) || []).map(o => {
    if (o.id !== id) return o;
    const n = {...o};
    delete n.token; delete n.instanceUrl; delete n.authAt;
    n.credType = n.pw ? "password" : "oauth";
    return n;
  })};
}

// ── Save prompt (password-manager style) ───────────────────────────────
// A salted, slow fingerprint of each saved password lets the worker tell
// "same / changed" while the vault is locked, without decrypting anything.
export const FINGERPRINT_ITERATIONS = 100000;
export const CAPTURE_TTL_MS = 5 * 60000;

export async function passwordFingerprint(password, saltB64) {
  const base = await crypto.subtle.importKey("raw", enc.encode(String(password)), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {name: "PBKDF2", hash: "SHA-256", salt: fromB64(saltB64), iterations: FINGERPRINT_ITERATIONS}, base, 256);
  return toB64(bits);
}

async function fingerprintFields(password) {
  const pwSalt = randomB64(16);
  return {pwSalt, pwHash: await passwordFingerprint(password, pwSalt)};
}

// Adds fingerprints to orgs saved before they existed (needs the key).
export async function backfillFingerprints(vault, key) {
  let changed = false;
  const orgs = [];
  for (const o of vault.orgs || []) {
    if (o.pwHash || !o.pw) { orgs.push(o); continue; }
    try {
      orgs.push({...o, ...(await fingerprintFields(await decrypt(key, o.pw)))});
      changed = true;
    } catch (e) {
      orgs.push(o);
    }
  }
  return changed ? {...vault, orgs} : null;
}

// Where a login form was submitted → the saved-org environment, or null for
// a host we would not save (not a Salesforce login host).
export function envFromLoginHost(host) {
  const h = String(host || "").toLowerCase();
  if (h === "login.salesforce.com") return {env: "production", customUrl: ""};
  if (h === "test.salesforce.com") return {env: "sandbox", customUrl: ""};
  if (isLoginHost(h)) return {env: "custom", customUrl: "https://" + h};
  return null;
}

// The saved org for this username on this login host, if any. A user of an org
// can log in on its My Domain or on login/test.salesforce.com: same login.
export function findSavedLogin(orgs, {username, host}) {
  const u = String(username || "").trim().toLowerCase();
  const h = String(host || "").toLowerCase();
  const mine = (orgs || []).filter(o => o.username.trim().toLowerCase() === u);
  return mine.find(o => loginHostOf(o) === h) || mine.find(o => {
    const saved = loginHostOf(o) || "";
    return (GENERIC_LOGIN_HOST.test(saved) || GENERIC_LOGIN_HOST.test(h)) && isLoginHost(h) && isSandboxHost(saved) === isSandboxHost(h);
  }) || null;
}

// The login page was skipped: the tab is on an ordinary page of a signed-in
// org instead. (/secur/ and /_ui/ pages can still be part of a login.)
export function landedSignedIn(pending, {tabId, frameId, url}) {
  if (!pending || pending.tabId !== tabId || frameId !== 0) return false;
  let u;
  try { u = new URL(url); } catch (e) { return false; }
  if (u.protocol !== "https:" || GENERIC_LOGIN_HOST.test(u.hostname)) return false;
  return !isLoginPath(url) && !/^\/(secur|_ui)\//.test(u.pathname);
}

// The signed-in hosts ([{orgId, host}]) that could be this saved org. Who is
// signed in there still has to be checked.
export function sessionCandidates(org, sessions) {
  const saved = loginHostOf(org);
  if (!saved) return [];
  return (sessions || []).map(s => s.host).filter(host => isLoginHost(host) && !GENERIC_LOGIN_HOST.test(host) &&
    (GENERIC_LOGIN_HOST.test(saved) ? isSandboxHost(host) === isSandboxHost(saved) : host === saved));
}

// A unique default name for a newly captured login.
export function suggestOrgName({username, env, customUrl}, orgs = []) {
  let base;
  if (env === "custom") {
    base = new URL(customUrl).hostname.split(".")[0].replace(/--/g, " ");
  } else {
    const domain = String(username || "").split("@")[1] || "";
    base = domain.split(".")[0] || "Org";
    if (env === "sandbox") {
      const sbx = domain.split(".").pop();
      base += sbx && sbx !== domain.split(".")[0] && !/^(com|org|net|io)$/i.test(sbx) ? " " + sbx : " sandbox";
    }
  }
  base = base.charAt(0).toUpperCase() + base.slice(1);
  base = base.slice(0, 36);
  const taken = new Set(orgs.map(o => o.name.trim().toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let i = 2; ; i++) if (!taken.has(`${base} ${i}`.toLowerCase())) return `${base} ${i}`;
}

// What to offer for a captured login: "save", "update" (with the org), or null
// (same password, unknown, refused with "Never", or the list is full).
// `decryptSaved(org)` returns the saved password when the vault is unlocked, else null.
export async function captureOffer(vault, capture, {never = [], decryptSaved = async () => null} = {}) {
  const orgs = (vault && vault.orgs) || [];
  if (never.includes(neverKey(capture))) return null;
  const org = findSavedLogin(orgs, capture);
  if (!org) return orgs.length >= MAX_ORGS ? null : {kind: "save"};
  let same = null;
  if (org.pwHash && org.pwSalt) same = (await passwordFingerprint(capture.password, org.pwSalt)) === org.pwHash;
  else {
    const saved = await decryptSaved(org);
    if (saved != null) same = saved === capture.password;
  }
  return same === false ? {kind: "update", org} : null;
}

export function neverKey({username, host}) {
  return `${String(username).trim().toLowerCase()}@${String(host).toLowerCase()}`;
}

// ── Passkey prompt during a SaralForce login ───────────────────────────
// Salesforce's password step may first ask the browser for a passkey, which
// opens a native dialog SaralForce can't answer. While SaralForce is logging
// in, that request is declined (like pressing Cancel) so the page falls back
// to the password. Kept in sync with addon/login-passkey.js, which runs in the
// page and cannot import.
export const AUTOLOGIN_MARK = "sfoc-autologin";

export function shouldDeclinePasskey(options, {windowName = "", attr = null} = {}) {
  const webauthn = !!(options && options.publicKey);
  return webauthn && (windowName === AUTOLOGIN_MARK || attr === "1");
}
