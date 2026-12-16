// Org Logins vault: up to MAX_ORGS saved Salesforce logins whose passwords are
// encrypted with a master PIN (PBKDF2 → AES-GCM). Pure apart from WebCrypto,
// so the service worker and the unit tests share it.
//
// Stored shape (chrome.storage.local, VAULT_KEY):
//   {v: 1, salt, check: {iv, ct}, orgs: [{id, name, env, customUrl, username, pw: {iv, ct}, lastUsed}]}
// Usernames stay readable so the list shows while locked; only passwords are encrypted.

export const VAULT_KEY = "sfoc_org_logins";
export const MAX_ORGS = 5;
export const MIN_PIN = 4;
export const PBKDF2_ITERATIONS = 600000;
export const ENVIRONMENTS = {
  production: "https://login.salesforce.com",
  sandbox: "https://test.salesforce.com",
};
export const ENV_LABELS = {production: "Production", sandbox: "Sandbox", custom: "My Domain"};
const CHECK_TEXT = "saralforce-org-vault";

// Hosts a saved login may point at: the two generic login hosts, or a My Domain.
const LOGIN_HOST = /^(login|test)\.salesforce\.com$|^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:--[a-z0-9]+)*(?:\.sandbox)?\.my\.(salesforce\.com|salesforce\.mil|sfcrmproducts\.cn)$/;

export function isLoginHost(host) {
  return LOGIN_HOST.test(String(host || "").toLowerCase());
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
  if (requirePassword && !org.password) return "Enter the password.";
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
  return host === pending.host;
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

export function pinError(pin) {
  return String(pin || "").length < MIN_PIN ? `The PIN needs at least ${MIN_PIN} characters.` : null;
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
export function publicOrgs(vault) {
  return ((vault && vault.orgs) || []).map(o => ({
    id: o.id, name: o.name, env: o.env, customUrl: o.customUrl || "", username: o.username,
    loginUrl: loginUrlOf(o), lastUsed: o.lastUsed || 0,
  }));
}

// Adds or updates an org (password re-encrypted only when a new one is given).
// → new vault; throws with the validation message.
export async function saveOrg(vault, key, org) {
  const orgs = vault.orgs || [];
  const prev = org.id ? orgs.find(o => o.id === org.id) : null;
  if (org.id && !prev) throw new Error("That org is no longer saved.");
  const err = validateOrg(org, orgs, {requirePassword: !prev});
  if (err) throw new Error(err);
  const next = {
    id: prev ? prev.id : randomB64(9).replace(/[^a-zA-Z0-9]/g, "x"),
    name: String(org.name).trim(),
    env: org.env,
    customUrl: org.env === "custom" ? validateCustomUrl(org.customUrl).url : "",
    username: String(org.username).trim(),
    pw: org.password ? await encrypt(key, org.password) : prev.pw,
    lastUsed: prev ? prev.lastUsed || 0 : 0,
  };
  return {...vault, orgs: prev ? orgs.map(o => o.id === prev.id ? next : o) : [...orgs, next]};
}

export function deleteOrg(vault, id) {
  return {...vault, orgs: (vault.orgs || []).filter(o => o.id !== id)};
}
