// Service worker: session pickup derived in part from Salesforce-Inspector-reloaded
// (https://github.com/tprouvot/Salesforce-Inspector-reloaded)
// MIT License, Copyright (c) 2023 Thomas Prouvot. See LICENSE.
import {sameOrgDomain, myDomainLabel} from "./core/sf-host.js";
import {
  VAULT_KEY, PENDING_TTL_MS, createVault, unlockVault, saveOrg, deleteOrg, publicOrgs, exportKey, importKey,
  decrypt, loginHostOf, pendingMatches, pendingGuides, pinError,
  CAPTURE_TTL_MS, ENV_LABELS, envFromLoginHost, suggestOrgName, captureOffer, backfillFingerprints, neverKey,
  loginStartUrl, isVaultShape, isIdentityPage, landedSignedIn, sessionCandidates, MIN_UNLOCK_PIN,
  hasToken, storeToken,
} from "./core/org-vault.js";
import {DEFAULT_CLIENT_ID as ORG_CLIENT_ID, renewOrgSession, singleAccessUrl} from "./core/org-oauth.js";

import {cleanUndoCopies} from "./inspector/shared/import-undo.js";
import {undoStore} from "./inspector/shared/import-undo-store.js";
import {lockOldCopies} from "./inspector/shared/lock-old-copies.js";
import {dataLockService, mergeDataKeys, withDataKey} from "./core/data-lock.js";
import {AUTO_LOCK_DEFAULT, AUTO_LOCK_MINUTES, lockDue} from "./core/auto-lock.js";

// Id of the reusable Inspector tab. The worker sleeps between events, so it is
// kept in storage (session where available) rather than in a variable.
const INSPECTOR_TAB_KEY = "sfoc_inspector_tab_id";
const tabStore = chrome.storage.session || chrome.storage.local;

function getInspectorTabId(cb) {
  tabStore.get(INSPECTOR_TAB_KEY, items => {
    void chrome.runtime.lastError;
    const id = items && items[INSPECTOR_TAB_KEY];
    cb(typeof id === "number" ? id : null);
  });
}

function setInspectorTabId(id) {
  const done = () => void chrome.runtime.lastError;
  if (id == null) tabStore.remove(INSPECTOR_TAB_KEY, done);
  else tabStore.set({[INSPECTOR_TAB_KEY]: id}, done);
}

const SESSION_COOKIE_DOMAINS = ["salesforce.com", "cloudforce.com", "salesforce.mil", "cloudforce.mil", "sfcrmproducts.cn", "force.com"];

// A host under one of the Salesforce session domains (or Defender for Cloud Apps' proxy of one).
function isSalesforceHost(host) {
  const h = String(host || "").toLowerCase().replace(/\.mcas\.ms$/, "");
  return /^[a-z0-9.-]+$/.test(h) && SESSION_COOKIE_DOMAINS.some(d => h === d || h.endsWith("." + d));
}

function isExtensionPage(sender) {
  return !!sender && sender.id === chrome.runtime.id &&
    typeof sender.url === "string" && sender.url.startsWith(chrome.runtime.getURL(""));
}

// Maps a Salesforce page URL to the API host of the same org's session: the
// first domain (in SESSION_COOKIE_DOMAINS order) holding a sid cookie for the
// page's org id. Falls back to the page's own host. Always answers once.
// Callback wrappers: promise-returning chrome.cookies needs a newer Chrome
// than minimum_chrome_version.
function getCookie(details) {
  return new Promise(resolve => chrome.cookies.get(details, cookie => resolve(cookie || null)));
}

function getAllCookies(details) {
  return new Promise(resolve => chrome.cookies.getAll(details, cookies => resolve(cookies || [])));
}

async function resolveSfHost(url, storeId) {
  const currentDomain = new URL(url).hostname;
  const cookie = await getCookie({url, name: "sid", storeId});
  if (!cookie || currentDomain.endsWith(".mcas.ms")) return currentDomain;
  const [orgId] = cookie.value.split("!");
  // The page's own sid can be planted by the page (document.cookie), so its
  // org id alone proves nothing: only follow it to a session domain of the
  // same My Domain as the page (acme.lightning.force.com → acme.my.salesforce.com).
  for (const domain of SESSION_COOKIE_DOMAINS) {
    const cookies = await getAllCookies({name: "sid", domain, secure: true, storeId});
    const sessionCookie = cookies.find(c => c.value.startsWith(orgId + "!") && c.domain != "help.salesforce.com" &&
      sameOrgDomain(currentDomain, c.domain));
    if (sessionCookie) return sessionCookie.domain.replace(/^\./, "");
  }
  return currentDomain;
}

async function listLoggedInOrgs(storeId) {
  const byOrg = new Map();
  for (const domain of SESSION_COOKIE_DOMAINS) {
    const cookies = await getAllCookies({name: "sid", domain, secure: true, storeId});
    for (const c of cookies) {
      const host = String(c.domain || "").replace(/^\./, "");
      if (!host || host === "help.salesforce.com" || /\.(visual|vf|content|documentforce)\./.test(host)) continue;
      const orgId = String(c.value || "").split("!")[0];
      if (!/^00D[a-zA-Z0-9]{12,15}$/.test(orgId)) continue;
      // Prefer the my.salesforce.com API host over lightning.force.com.
      const prev = byOrg.get(orgId);
      if (!prev || (/lightning\.force\./.test(prev) && !/lightning\.force\./.test(host))) byOrg.set(orgId, host);
    }
  }
  return [...byOrg.entries()].map(([orgId, host]) => ({orgId, host}));
}

// ─── Org Logins ────────────────────────────────────────────────────────
// The vault (encrypted passwords) is in storage.local. The unlocked AES key
// and the one-shot pending login live in storage.session: memory only,
// cleared when the browser closes, and not readable by content scripts.
const VAULT_SESSION_KEY = "sfoc_vault_key";
const PENDING_LOGIN = "sfoc_pending_login_"; // + tab id
const LOGIN_SENT = "sfoc_login_sent_"; // + tab id: password submitted there (no secrets)
const sessionStore = chrome.storage.session;

const storageGet = (area, key) => new Promise(resolve => area.get(key, items => {
  void chrome.runtime.lastError;
  resolve(items ? items[key] : undefined);
}));
const storageSet = (area, obj) => new Promise(resolve => area.set(obj, () => { void chrome.runtime.lastError; resolve(); }));
const storageRemove = (area, key) => new Promise(resolve => area.remove(key, () => { void chrome.runtime.lastError; resolve(); }));

// ─── Record data kept in this browser ──────────────────────────────────
// Encrypted with the PIN (core/data-lock.js). Without a PIN, with a key pair
// that lives in storage.session: gone when the browser closes.
const DATA_SESSION_KEY = "sfoc_data_session_key";
const dataLock = dataLockService({
  getVault: () => loadVault(),
  vaultKey: () => sessionKey(),
  session: {get: () => storageGet(sessionStore, DATA_SESSION_KEY), set: pair => storageSet(sessionStore, {[DATA_SESSION_KEY]: pair})}
});

// Undo copies hold old record values: they go after 7 days even if Import is
// never opened again, and at once when only the closed browser could open them.
// onStartup wakes the worker with the browser.
async function dropOldUndoCopies() {
  try {
    await cleanUndoCopies(undoStore, Date.now(), {browserRestarted: !(await storageGet(sessionStore, DATA_SESSION_KEY))});
  } catch (e) { /* storage blocked */ }
}
dropOldUndoCopies();
chrome.runtime.onStartup.addListener(dropOldUndoCopies);

// The first time there is a PIN key: lock what was stored without one.
let lockingOld = null;
async function lockStoredCopies() {
  if (lockingOld) return lockingOld;
  lockingOld = (async () => {
    const vault = await loadVault();
    const k = vault && vault.dataKeys && vault.dataKeys[0];
    if (k) await lockOldCopies({kid: k.kid, pub: k.pub}, await storageGet(sessionStore, DATA_SESSION_KEY));
  })().catch(e => console.warn("[SaralForce] Encrypting stored copies:", e && e.message)).finally(() => { lockingOld = null; });
  return lockingOld;
}

// Changes to the vault run one after another: each reads it, then writes it
// back whole, so two at once would lose one.
let vaultQueue = Promise.resolve();
function inVaultQueue(fn) {
  const run = vaultQueue.then(fn);
  vaultQueue = run.catch(() => {});
  return run;
}

// Per-tab entries that may hold a password, in memory only.
const TAB_SECRETS = [PENDING_LOGIN, LOGIN_SENT, "sfoc_capture_", "sfoc_typed_user_"];

// Removes entries past their time, plus those `also(key)` picks.
async function sweepTabSecrets(also = () => false) {
  if (!sessionStore) return;
  const all = await new Promise(resolve => sessionStore.get(null, items => { void chrome.runtime.lastError; resolve(items || {}); }));
  const gone = Object.keys(all).filter(k => TAB_SECRETS.some(p => k.startsWith(p)) &&
    (!(all[k] && all[k].expires > Date.now()) || also(k)));
  if (gone.length) await storageRemove(sessionStore, gone);
}
const forgetPendingLogins = () => sweepTabSecrets(k => k.startsWith(PENDING_LOGIN));

chrome.tabs.onRemoved.addListener(tabId => { sweepTabSecrets(k => TAB_SECRETS.some(p => k === p + tabId)); });
sweepTabSecrets();

// Saved logins live in storage.local, which the browser keeps across
// SaralForce updates (only the unlock key in storage.session resets, so the
// vault comes back locked, never lost). A value this code cannot read is left
// untouched and reported; only an explicit Reset ever removes it.
async function loadVault() {
  const raw = await storageGet(chrome.storage.local, VAULT_KEY);
  if (raw == null) return null;
  if (!isVaultShape(raw)) throw new Error("Your saved logins could not be read by this version of SaralForce. They were left untouched; restore a backup or contact support.");
  return raw;
}

// Version of SaralForce when the vault was last unlocked: a locked vault
// with an older one is "locked because SaralForce was updated".
const UNLOCKED_VERSION_KEY = "sfoc_vault_unlocked_version";
const currentVersion = () => chrome.runtime.getManifest().version;
const rememberUnlockedVersion = () => storageSet(chrome.storage.local, {[UNLOCKED_VERSION_KEY]: currentVersion()});

// ─── Auto-lock ─────────────────────────────────────────────────────────
// The unlocked key is thrown away after a time without use. That is checked
// whenever the key is asked for, so a late timer (the worker sleeps) never
// lets an expired key be used; the timer only removes it from memory sooner.
const AUTO_LOCK_KEY = "sfoc_vault_autolock"; // minutes, 0 = when the browser closes
const VAULT_USED_KEY = "sfoc_vault_used"; // {at, timedOut?}
const autoLockMinutes = async () => {
  const v = await storageGet(chrome.storage.local, AUTO_LOCK_KEY);
  return AUTO_LOCK_MINUTES.includes(v) ? v : AUTO_LOCK_DEFAULT;
};
const keepKey = async key => storageSet(sessionStore, {[VAULT_SESSION_KEY]: await exportKey(key), [VAULT_USED_KEY]: {at: Date.now()}});
let lockTimer = 0;
async function lockWhenDue() {
  clearTimeout(lockTimer);
  if (!sessionStore || !(await storageGet(sessionStore, VAULT_SESSION_KEY))) return;
  const used = await storageGet(sessionStore, VAULT_USED_KEY);
  const due = lockDue(used && used.at, await autoLockMinutes(), Date.now());
  if (due === 0) {
    await storageSet(sessionStore, {[VAULT_USED_KEY]: {at: 0, timedOut: true}});
    await storageRemove(sessionStore, VAULT_SESSION_KEY);
  } else if (due) {
    lockTimer = setTimeout(lockWhenDue, Math.min(due + 50, 2 ** 30));
    if (lockTimer && lockTimer.unref) lockTimer.unref(); // unit tests in node may end
  }
}
lockWhenDue();

// The unlocked key, or null. Does not count as use: see requireUnlocked.
async function sessionKey() {
  if (!sessionStore) return null;
  await lockWhenDue();
  const raw = await storageGet(sessionStore, VAULT_SESSION_KEY);
  if (!raw) return null;
  try { return await importKey(raw); } catch (e) { return null; }
}
const keyUsed = async () => { await storageSet(sessionStore, {[VAULT_USED_KEY]: {at: Date.now()}}); await lockWhenDue(); };

async function vaultStatus() {
  const vault = await loadVault();
  const unlocked = !!vault && !!(await sessionKey());
  const seen = vault && !unlocked ? await storageGet(chrome.storage.local, UNLOCKED_VERSION_KEY) : null;
  const afterUpdate = !!seen && seen !== currentVersion();
  const used = vault && !unlocked && sessionStore ? await storageGet(sessionStore, VAULT_USED_KEY) : null;
  return {ok: true, setUp: !!vault, unlocked, afterUpdate, timedOut: !!(used && used.timedOut), autoLock: await autoLockMinutes(), orgs: publicOrgs(vault)};
}

async function requireUnlocked() {
  const vault = await loadVault();
  if (!vault) throw new Error("Set a PIN first.");
  const key = await sessionKey();
  if (!key) throw new Error("Locked. Enter your PIN.");
  await keyUsed();
  return {vault, key};
}

// → {vault, key}; throws "Wrong PIN.". Also fingerprints orgs saved before
// the save prompt existed, so it can spot changed passwords while locked.
async function unlockWithPin(pin) {
  let vault = await loadVault();
  if (!vault) throw new Error("Set a PIN first.");
  const key = pinError(pin, MIN_UNLOCK_PIN) ? null : await unlockVault(vault, pin);
  if (!key) throw new Error("Wrong PIN.");
  await keepKey(key);
  await lockWhenDue();
  await rememberUnlockedVersion();
  const filled = await withDataKey((await backfillFingerprints(vault, key)) || vault, key);
  if (filled !== vault) {
    vault = filled;
    await storageSet(chrome.storage.local, {[VAULT_KEY]: vault});
  }
  lockStoredCopies();
  return {vault, key};
}

// ─── Save prompt: a login typed on a Salesforce login page ─────────────
// The content script reports the submitted form; once the tab lands in the
// org, it asks whether to show "Save / Update login?". The password waits in
// storage.session (memory only) for at most CAPTURE_TTL_MS.
const NEVER_KEY = "sfoc_org_logins_never";
const captureKey = tabId => "sfoc_capture_" + tabId;

const typedUserKey = tabId => "sfoc_typed_user_" + tabId;

async function recordTypedUsername(request, sender) {
  if (!sessionStore || !sender.tab || sender.frameId !== 0) return;
  let host;
  try { host = new URL(sender.url).hostname.toLowerCase(); } catch (e) { return; }
  const username = String(request.username || "").trim();
  if (!envFromLoginHost(host) || !username || username.length > 200) return;
  await storageSet(sessionStore, {[typedUserKey(sender.tab.id)]: {username, host, expires: Date.now() + CAPTURE_TTL_MS}});
}

async function recordCapture(request, sender) {
  if (!sessionStore || !sender.tab || sender.frameId !== 0) return;
  let host;
  try { host = new URL(sender.url).hostname.toLowerCase(); } catch (e) { return; }
  const where = envFromLoginHost(host);
  // Two-step page: the username was typed on the step before.
  let username = String(request.username || "").trim();
  if (!username) {
    const typed = await storageGet(sessionStore, typedUserKey(sender.tab.id));
    if (typed && typed.host === host && typed.expires > Date.now()) username = typed.username;
  }
  const password = String(request.password || "");
  if (!where || !username || !password || username.length > 200 || password.length > 500) return;
  await storageSet(sessionStore, {[captureKey(sender.tab.id)]: {
    username, password, host, ...where, expires: Date.now() + CAPTURE_TTL_MS,
  }});
}

async function currentCapture(tabId) {
  if (!sessionStore || tabId == null) return null;
  const c = await storageGet(sessionStore, captureKey(tabId));
  if (!c) return null;
  if (!(c.expires > Date.now())) {
    await storageRemove(sessionStore, captureKey(tabId));
    return null;
  }
  return c;
}

// → {show: boolean}. Asked by the content script on every top-frame load.
async function checkCapture(request, sender) {
  if (!sender.tab || sender.frameId !== 0) return {show: false};
  const tabId = sender.tab.id;
  const c = await currentCapture(tabId);
  if (!c) return {show: false};
  let url;
  try { url = new URL(sender.url); } catch (e) { return {show: false}; }
  // Back on a login form: the login failed (or was abandoned). Forget it.
  if (request.loginForm) {
    await storageRemove(sessionStore, captureKey(tabId));
    return {show: false};
  }
  // Still signing in (verification code, MFA, change password): wait.
  const host = url.hostname.toLowerCase();
  if (host === "login.salesforce.com" || host === "test.salesforce.com" ||
      /\/(_ui\/identity|secur|setup\/secur|_ui\/system\/security|identity)\b/i.test(url.pathname) ||
      /verification|ChangePassword/i.test(url.pathname)) {
    return {show: false};
  }
  const vault = await loadVault();
  const key = await sessionKey();
  const never = (await storageGet(chrome.storage.local, NEVER_KEY)) || [];
  const offer = await captureOffer(vault, c, {never, decryptSaved: async o => key ? decrypt(key, o.pw).catch(() => null) : null});
  if (!offer) {
    await storageRemove(sessionStore, captureKey(tabId));
    return {show: false};
  }
  await storageSet(sessionStore, {[captureKey(tabId)]: {...c, kind: offer.kind, orgId: offer.org ? offer.org.id : null}});
  return {show: true};
}

async function handleCapture(request, sender) {
  const tabId = sender.tab ? sender.tab.id : null;
  const c = await currentCapture(tabId);
  if (!c || !c.kind) throw new Error("Nothing to save any more.");
  const vault = await loadVault();
  switch (request.message) {
  case "orgCaptureInfo": {
    const org = c.orgId && vault ? vault.orgs.find(o => o.id === c.orgId) : null;
    return {
      ok: true, kind: c.kind, username: c.username, host: c.host, env: c.env, envLabel: ENV_LABELS[c.env],
      orgName: org ? org.name : "", suggestedName: suggestOrgName(c, vault ? vault.orgs : []),
      setUp: !!vault, unlocked: !!vault && !!(await sessionKey()),
    };
  }
  case "orgCaptureSave": {
    let v, key;
    if (!vault) {
      if (!sessionStore) throw new Error("This browser does not support session storage.");
      ({vault: v, key} = await createVault(request.pin));
      v = await withDataKey(v, key);
      await keepKey(key);
    } else {
      key = await sessionKey();
      v = vault;
      if (!key) ({vault: v, key} = await unlockWithPin(request.pin));
    }
    const prev = c.kind === "update" ? v.orgs.find(o => o.id === c.orgId) : null;
    const org = prev
      ? {id: prev.id, name: prev.name, env: prev.env, customUrl: prev.customUrl, username: prev.username, password: c.password}
      : {name: request.name, env: c.env, customUrl: c.customUrl, username: c.username, password: c.password};
    await storageSet(chrome.storage.local, {[VAULT_KEY]: await saveOrg(v, key, org)});
    lockStoredCopies();
    await storageRemove(sessionStore, captureKey(tabId));
    return {ok: true};
  }
  case "orgCaptureNever": {
    const never = (await storageGet(chrome.storage.local, NEVER_KEY)) || [];
    const k = neverKey(c);
    if (!never.includes(k)) await storageSet(chrome.storage.local, {[NEVER_KEY]: [...never, k].slice(-50)});
    await storageRemove(sessionStore, captureKey(tabId));
    return {ok: true};
  }
  case "orgCaptureDismiss":
    await storageRemove(sessionStore, captureKey(tabId));
    return {ok: true};
  }
  return null;
}

const CAPTURE_MESSAGES = new Set(["orgCaptureInfo", "orgCaptureSave", "orgCaptureNever", "orgCaptureDismiss"]);

async function handleVault(request, sender) {
  switch (request.message) {
  case "orgVaultStatus":
    return vaultStatus();
  case "orgVaultSetup": {
    if (await loadVault()) throw new Error("A PIN is already set.");
    if (!sessionStore) throw new Error("This browser does not support session storage.");
    const {vault, key} = await createVault(request.pin);
    await storageSet(chrome.storage.local, {[VAULT_KEY]: await withDataKey(vault, key)});
    await keepKey(key);
    await rememberUnlockedVersion();
    lockStoredCopies();
    return vaultStatus();
  }
  case "orgVaultAutoLock": {
    // Only while unlocked: a longer time makes a key that is in memory last longer.
    await requireUnlocked();
    if (!AUTO_LOCK_MINUTES.includes(request.minutes)) throw new Error("Pick one of the listed times.");
    await storageSet(chrome.storage.local, {[AUTO_LOCK_KEY]: request.minutes});
    return vaultStatus();
  }
  case "dataLockInfo":
    return dataLock.info();
  case "dataLockUnwrap": {
    const res = await dataLock.unwrap(request);
    if (await sessionKey()) await keyUsed();
    return res;
  }
  case "orgVaultUnlock":
    await unlockWithPin(request.pin);
    return vaultStatus();
  case "orgVaultLock":
    await storageRemove(sessionStore, VAULT_SESSION_KEY);
    await forgetPendingLogins();
    return vaultStatus();
  case "orgVaultSave": {
    const {vault, key} = await requireUnlocked();
    await storageSet(chrome.storage.local, {[VAULT_KEY]: await saveOrg(vault, key, request.org || {})});
    return vaultStatus();
  }
  case "orgVaultDelete": {
    const vault = await loadVault();
    if (vault) await storageSet(chrome.storage.local, {[VAULT_KEY]: deleteOrg(vault, request.id)});
    return vaultStatus();
  }
  case "orgVaultReset":
    await storageRemove(chrome.storage.local, VAULT_KEY);
    await storageRemove(sessionStore, VAULT_SESSION_KEY);
    await forgetPendingLogins();
    return vaultStatus();
  case "orgVaultReveal": {
    const {vault, key} = await requireUnlocked();
    const org = (vault.orgs || []).find(o => o.id === request.id);
    if (!org) throw new Error("That org is no longer saved.");
    return {ok: true, password: await decrypt(key, org.pw)};
  }
  case "orgVaultExport": {
    const vault = await loadVault();
    if (!vault) throw new Error("There are no saved logins to back up.");
    return {ok: true, vault};
  }
  case "orgVaultImport": {
    const incoming = request.vault;
    if (!isVaultShape(incoming)) throw new Error("That file is not a SaralForce Org Logins backup.");
    if (pinError(request.pin, MIN_UNLOCK_PIN)) throw new Error("Enter the PIN that was used when this backup was made.");
    const key = await unlockVault(incoming, request.pin);
    if (!key) throw new Error("Wrong PIN for this backup.");
    // This computer's encrypted backups must stay readable with the new PIN.
    const merged = await mergeDataKeys((await backfillFingerprints(incoming, key)) || incoming, key, await loadVault(), await sessionKey());
    await storageSet(chrome.storage.local, {[VAULT_KEY]: await withDataKey(merged, key)});
    await keepKey(key);
    await rememberUnlockedVersion();
    lockStoredCopies();
    return vaultStatus();
  }
  case "orgNeverList":
    return {ok: true, never: (await storageGet(chrome.storage.local, NEVER_KEY)) || []};
  case "orgNeverRemove": {
    const never = ((await storageGet(chrome.storage.local, NEVER_KEY)) || []).filter(k => k !== request.key);
    await storageSet(chrome.storage.local, {[NEVER_KEY]: never});
    return {ok: true, never};
  }
  case "orgOAuthBegin": {
    // The connect page asks where to send the user to sign in once.
    const {vault} = await requireUnlocked();
    const org = (vault.orgs || []).find(o => o.id === request.id);
    if (!org) throw new Error("That org is no longer saved.");
    const host = loginHostOf(org);
    if (!host) throw new Error("This org's login URL is not valid. Edit it.");
    return {ok: true, host, username: org.username, clientId: ORG_CLIENT_ID};
  }
  case "orgOAuthStore": {
    // The connect page returns the refresh token after the one-time sign-in.
    const {vault, key} = await requireUnlocked();
    const refreshToken = String(request.refreshToken || "");
    if (!refreshToken) throw new Error("No refresh token was returned. The connected app may be missing the offline-access (refresh_token) scope.");
    await storageSet(chrome.storage.local, {[VAULT_KEY]: await storeToken(vault, key, {
      id: request.id, refreshToken, instanceUrl: request.instanceUrl,
    })});
    return {ok: true};
  }
  case "orgLogin": {
    const {vault, key} = await requireUnlocked();
    const org = (vault.orgs || []).find(o => o.id === request.id);
    if (!org) throw new Error("That org is no longer saved.");

    // What to open, and (for a password login) the one-shot handoff per tab.
    let url = null;
    let pending = null;
    let reused = false;
    let viaToken = false;

    // 1. Already signed in as this user: open that session, no login at all.
    const live = await findLiveSession(org, sender.tab && sender.tab.cookieStoreId);
    if (live) {
      url = `https://${live}/`;
      reused = true;
    } else if (hasToken(org)) {
      // 2. OAuth refresh → a one-time sign-in link. No password, no passkey.
      try {
        const data = await inVaultQueue(() => renewSavedToken(org.id));
        if (data) {
          url = await singleAccessUrl({instanceUrl: data.instance_url || org.instanceUrl, accessToken: data.access_token});
          viaToken = true;
        }
      } catch (e) {
        throw new Error("Could not open the saved session: " + (e && e.message || e));
      }
      if (!url && !org.pw) return {ok: false, reconnect: true, orgId: org.id,
        error: "This org's saved access expired. Connect it again (one sign-in)."};
      // else fall through to the saved password.
    }

    // 3. Password login (the original flow), as a fallback.
    if (!url) {
      if (!org.pw) return {ok: false, reconnect: true, orgId: org.id,
        error: "Connect this org first, or add a password."};
      const loginUrl = loginStartUrl(org);
      if (!loginUrl) throw new Error("This org's login URL is not valid. Edit it.");
      url = loginUrl;
      pending = {orgId: org.id, orgName: org.name, username: org.username,
        password: await decrypt(key, org.pw), host: loginHostOf(org), expires: Date.now() + PENDING_TTL_MS};
    }

    const openIn = async tabId => {
      if (pending) await storageSet(sessionStore, {[PENDING_LOGIN + tabId]: {...pending, tabId}});
      else await storageRemove(sessionStore, [PENDING_LOGIN + tabId, LOGIN_SENT + tabId]);
    };
    await inVaultQueue(async () => {
      const now = await loadVault();
      const used = now && now.orgs.find(o => o.id === org.id);
      if (used) {
        used.lastUsed = Date.now();
        await storageSet(chrome.storage.local, {[VAULT_KEY]: now});
      }
    });
    // The panel iframe's tab is the login page it sits on; the toolbar popup
    // has no tab of its own and names the active tab for "this tab".
    const tabId = typeof request.tabId === "number" ? request.tabId
      : sender.tab && sender.tab.id != null ? sender.tab.id : null;
    if (request.newTab || tabId == null) {
      const tab = await new Promise(resolve => chrome.tabs.create({url: "about:blank", active: true}, resolve));
      await openIn(tab.id);
      await new Promise(resolve => chrome.tabs.update(tab.id, {url}, () => { void chrome.runtime.lastError; resolve(); }));
    } else {
      await openIn(tabId);
      await new Promise(resolve => chrome.tabs.update(tabId, {url}, () => { void chrome.runtime.lastError; resolve(); }));
    }
    return {ok: true, reused, viaToken};
  }
  }
  return null;
}

// Runs in the vault queue: a refresh token may work only once, so the next
// login must wait until its replacement is saved. → token answer, or null when
// Salesforce no longer accepts the saved token (it is then dropped).
async function renewSavedToken(orgId) {
  const {vault, key} = await requireUnlocked();
  const org = vault.orgs.find(o => o.id === orgId);
  if (!org) throw new Error("That org is no longer saved.");
  if (!hasToken(org)) return null;
  const host = org.instanceUrl ? new URL(org.instanceUrl).hostname : loginHostOf(org);
  const renewed = await renewOrgSession({vault, key, org, host, clientId: ORG_CLIENT_ID});
  if (renewed.vault) await storageSet(chrome.storage.local, {[VAULT_KEY]: renewed.vault});
  return renewed.data;
}

// The host where this saved user is signed in right now, or null. Each
// candidate org is asked who its own session belongs to; a session id is only
// ever sent to the org it came from.
async function findLiveSession(org, storeId) {
  const wanted = org.username.trim().toLowerCase();
  const hosts = sessionCandidates(org, await listLoggedInOrgs(storeId));
  const found = await Promise.all(hosts.map(async host => {
    try {
      const sid = await getCookie({url: `https://${host}/`, name: "sid", storeId});
      if (!sid) return null;
      const res = await fetch(`https://${host}/services/oauth2/userinfo`, {
        headers: {Accept: "application/json", Authorization: "Bearer " + sid.value},
        credentials: "omit", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return null;
      const who = await res.json();
      return String(who.preferred_username || "").trim().toLowerCase() === wanted ? host : null;
    } catch (e) {
      return null; // expired, blocked or slow: log in normally
    }
  }));
  return found.find(Boolean) || null;
}

// The content script on a login host asks once per load. Only the tab the
// login was started for, its top frame, on the org's own login page, in time.
async function takePendingLogin(sender) {
  if (!sessionStore || !sender || !sender.tab) return null;
  const tabId = sender.tab.id;
  const pendingKey = PENDING_LOGIN + tabId;
  const pending = await storageGet(sessionStore, pendingKey);
  const at = {tabId, frameId: sender.frameId, url: sender.url};
  if (!pending && sender.frameId === 0 && isIdentityPage(sender.url)) {
    // The password went in and Salesforce wants more: the page says so, and
    // leaves the check to the user.
    const sent = await storageGet(sessionStore, LOGIN_SENT + tabId);
    return sent && sent.expires > Date.now() ? {sent: true, orgName: sent.orgName} : null;
  }
  if (pendingGuides(pending, at)) {
    // Asked for a passkey first: say a login is under way, without credentials.
    const guides = (pending.guides || 0) + 1;
    if (guides > 3) { await storageRemove(sessionStore, pendingKey); return null; }
    await storageSet(sessionStore, {[pendingKey]: {...pending, guides}});
    return {guide: true, orgName: pending.orgName || "", host: pending.host};
  }
  if (landedSignedIn(pending, at)) {
    // Someone else's session (the saved user's would have been opened).
    await storageRemove(sessionStore, pendingKey);
    return {signedIn: true, orgName: pending.orgName || "", username: pending.username};
  }
  if (!pendingMatches(pending, at)) return null;
  // The two-step login page may reload between the username and password
  // steps, so the entry stays until the password is submitted
  // (orgLoginPendingDone) or it expires — but at most 3 page loads, so a
  // failing login is never retried in a loop.
  const takes = (pending.takes || 0) + 1;
  if (takes >= 3) await storageRemove(sessionStore, pendingKey);
  else await storageSet(sessionStore, {[pendingKey]: {...pending, takes}});
  return {username: pending.username, password: pending.password, orgName: pending.orgName || "", host: pending.host};
}

async function finishPendingLogin(request, sender) {
  if (!sessionStore || !sender || !sender.tab || sender.frameId !== 0) return;
  await storageRemove(sessionStore, PENDING_LOGIN + sender.tab.id);
  if (request.submitted) {
    await storageSet(sessionStore, {[LOGIN_SENT + sender.tab.id]: {
      orgName: String(request.orgName || "").slice(0, 40), expires: Date.now() + CAPTURE_TTL_MS,
    }});
  }
}

// ─── Toolbar icon: popup off Salesforce, sidebar on a signed-in org ────
// A tab on a Salesforce host with a session cookie keeps the icon's click
// (→ sidebar); everywhere else, login pages included, the icon opens the
// saved-logins popup.
const SF_PAGE_HOST = /\.(salesforce|force|cloudforce|visualforce|salesforce-setup|sfcrmapps|sfcrmproducts|salesforce-experience)\.(com|mil|cn)(\.mcas\.ms)?$/;

async function syncActionPopup(tabId, url) {
  if (tabId == null || !chrome.action || !chrome.action.setPopup) return;
  let popup = "popup.html";
  try {
    const u = new URL(url || "");
    const host = u.hostname.toLowerCase();
    if (u.protocol === "https:" && SF_PAGE_HOST.test(host) && host !== "login.salesforce.com" && host !== "test.salesforce.com") {
      const sid = await getCookie({url: u.origin, name: "sid"});
      if (sid) popup = "";
    }
  } catch (e) { /* not a web page: popup */ }
  chrome.action.setPopup({tabId, popup}, () => void chrome.runtime.lastError);
}

chrome.tabs.onUpdated.addListener((tabId, info, tab) => {
  if (info.url || info.status === "complete") syncActionPopup(tabId, tab && tab.url);
  if (info.status === "complete") sweepTabSecrets();
});
// Tabs already open when the extension starts or is updated.
function syncAllActionPopups() {
  chrome.tabs.query({}, tabs => (tabs || []).forEach(t => syncActionPopup(t.id, t.url)));
}
chrome.runtime.onStartup.addListener(syncAllActionPopups);
chrome.runtime.onInstalled.addListener(syncAllActionPopups);
chrome.tabs.onActivated.addListener(({tabId}) => {
  sweepTabSecrets();
  chrome.tabs.get(tabId, tab => {
    if (!chrome.runtime.lastError && tab) syncActionPopup(tabId, tab.url);
  });
});

const VAULT_MESSAGES = new Set(["orgVaultStatus", "orgVaultSetup", "orgVaultUnlock", "orgVaultLock", "orgVaultSave",
  "orgVaultDelete", "orgVaultReset", "orgLogin", "orgNeverList", "orgNeverRemove", "orgVaultReveal", "orgVaultExport",
  "orgVaultImport", "orgOAuthBegin", "orgOAuthStore", "orgVaultAutoLock", "dataLockInfo", "dataLockUnwrap"]);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request && VAULT_MESSAGES.has(request.message)) {
    if (!isExtensionPage(sender)) {
      sendResponse({ok: false, error: "Not allowed"});
      return false;
    }
    // A login may wait on the network; it queues only its own small write.
    const run = () => handleVault(request, sender);
    (request.message === "orgLogin" ? run() : inVaultQueue(run)).then(sendResponse, err => sendResponse({ok: false, code: err && err.code, error: String(err && err.message || err)}));
    return true;
  }
  if (request && request.message === "orgLoginPending") {
    takePendingLogin(sender).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (request && request.message === "orgLoginPendingDone") {
    finishPendingLogin(request, sender).then(() => sendResponse({ok: true}), () => sendResponse({ok: false}));
    return true;
  }
  if (request && request.message === "orgLoginUsername") {
    recordTypedUsername(request, sender).then(() => sendResponse({ok: true}), () => sendResponse({ok: false}));
    return true;
  }
  // From the content script: a login form was submitted / a page loaded.
  if (request && request.message === "orgLoginCaptured") {
    recordCapture(request, sender).then(() => sendResponse({ok: true}), () => sendResponse({ok: false}));
    return true;
  }
  if (request && request.message === "orgCaptureCheck") {
    checkCapture(request, sender).then(sendResponse, () => sendResponse({show: false}));
    return true;
  }
  // From the save prompt iframe (extension page) in that tab.
  if (request && CAPTURE_MESSAGES.has(request.message)) {
    if (!isExtensionPage(sender)) {
      sendResponse({ok: false, error: "Not allowed"});
      return false;
    }
    inVaultQueue(() => handleCapture(request, sender)).then(sendResponse, err => sendResponse({ok: false, error: String(err && err.message || err)}));
    return true;
  }
  // Cross-origin LLM call proxied through the service worker so it always
  // runs with host_permissions (options page / content script fetch can
  // throw a bare "Failed to fetch" when CORS or permissions aren't ready).
  if (request.message === "llmFetch") {
    // Only extension pages (panel, options) call AI providers; content
    // scripts running on Salesforce pages never need this proxy.
    if (!isExtensionPage(sender)) {
      sendResponse({ok: false, status: 0, error: "llmFetch is only available to extension pages"});
      return false;
    }
    fetch(request.url, {
      method: request.method || "POST",
      headers: request.headers || {},
      body: request.body
    }).then(async res => {
      const text = await res.text();
      sendResponse({ok: res.ok, status: res.status, text});
    }).catch(err => {
      sendResponse({ok: false, status: 0, error: String(err && err.message || err)});
    });
    return true;
  }
  // Release Center: every Salesforce org with a session in this browser,
  // one API host per org id. Only hosts and org ids leave this worker.
  if (request.message === "listOrgs") {
    if (!isExtensionPage(sender)) {
      sendResponse([]);
      return false;
    }
    listLoggedInOrgs(sender.tab && sender.tab.cookieStoreId).then(sendResponse, () => sendResponse([]));
    return true;
  }
  if (request.message == "getSfHost") {
    resolveSfHost(request.url, sender.tab && sender.tab.cookieStoreId).then(sendResponse, () => sendResponse(null));
    return true;
  }
  if (request.message == "getSession") {
    // Only a Salesforce host, asked by our panel or by our content script on a
    // Salesforce page of the same org.
    const sfHost = String(request.sfHost || "");
    const fromOurPage = isExtensionPage(sender);
    const fromSfPage = !!(sender && sender.tab && sender.url) && (() => {
      try { return sameOrgDomain(new URL(sender.url).hostname, sfHost); } catch (e) { return false; }
    })();
    if (!isSalesforceHost(sfHost) || !(fromOurPage || fromSfPage || (sender.tab && !myDomainLabel(sfHost)))) {
      sendResponse(null);
      return false;
    }
    chrome.cookies.get({url: "https://" + sfHost, name: "sid", storeId: sender.tab ? sender.tab.cookieStoreId : undefined}, sessionCookie => {
      void chrome.runtime.lastError;
      if (!sessionCookie) {
        sendResponse(null);
        return;
      }
      let session = {key: sessionCookie.value, hostname: sessionCookie.domain};
      sendResponse(session);
    });
    return true;
  } else if (request.message == "openOptions") {
    const url = chrome.runtime.getURL("options.html" + (request.host ? `?host=${encodeURIComponent(request.host)}` : "") +
      (["features", "logins"].includes(request.section) ? "#" + request.section : ""));
    chrome.tabs.create({url});
    sendResponse({ok: true, url});
    return true;
  } else if (request.message == "openInspectorTab") {
    const openerTabId = sender.tab && sender.tab.id != null ? sender.tab.id : null;
    // Record context carried from the opener page (absent when the sidebar
    // had no record context): the new tab has no content-script parent to
    // ask, so it arrives as openRecObj/openRecId URL params instead. Setup
    // and classic pages contribute an Id with no object name — the panel
    // resolves the object from the Id prefix.
    const recObj = request.rec && /^[A-Za-z0-9_]+$/.test(request.rec.obj || "")
      ? request.rec.obj : "";
    const recId = request.rec && /^[a-zA-Z0-9]{15,18}$/.test(request.rec.id || "")
      ? request.rec.id : "";
    let recSuffix = (recObj || recId)
      ? (recObj ? `&openRecObj=${encodeURIComponent(recObj)}` : "") +
        (recId ? `&openRecId=${encodeURIComponent(recId)}` : "")
      : "";
    // Metadata "Full screen": land on the Metadata tab with that item open.
    const md = request.md || null;
    if (md && /^[a-z]{2,20}$/.test(md.kind || "")) {
      recSuffix += `&openTab=metadata&mdKind=${encodeURIComponent(md.kind)}` +
        (/^[\w.:-]{1,120}$/.test(md.id || "") ? `&mdId=${encodeURIComponent(md.id)}` : "");
    }
    const openFresh = () => {
      let url = chrome.runtime.getURL("object-creator.html" + (request.host ? `?host=${encodeURIComponent(request.host)}` : ""));
      url += (url.includes("?") ? "&" : "?") + "view=inspector";
      url += recSuffix;
      if (openerTabId != null) url += `&fromTab=${openerTabId}`;
      const props = {url, active: true};
      if (openerTabId != null) props.openerTabId = openerTabId;
      chrome.tabs.create(props, (tab) => {
        if (tab && tab.id != null) setInspectorTabId(tab.id);
        sendResponse({ok: true});
      });
    };
    if (recSuffix) {
      // A record context always opens fresh so the previous tab keeps its
      // work; the new tab becomes the reused one from here on.
      openFresh();
      return true;
    }
    getInspectorTabId(tabId => {
      if (tabId == null) {
        openFresh();
        return;
      }
      chrome.tabs.get(tabId, tab => {
        // A stored id can outlive its tab: it must still be one of our pages.
        const ours = !chrome.runtime.lastError && tab &&
          (!tab.url || tab.url.startsWith(chrome.runtime.getURL("")));
        if (ours) {
          chrome.tabs.update(tabId, {active: true});
          sendResponse({ok: true, reused: true});
        } else {
          openFresh();
        }
      });
    });
    return true;
  }
  return false;
});

// Content scripts only receive messages via chrome.tabs.sendMessage — the
// runtime broadcast below never reached button.js.
function sendShortcut(command) {
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    const tab = tabs && tabs[0];
    if (tab && tab.id != null) {
      chrome.tabs.sendMessage(tab.id, {msg: "shortcut_pressed", command}, () => {
        void chrome.runtime.lastError; // tab has no content script — ignore
      });
    }
  });
}

chrome.action.onClicked.addListener(() => sendShortcut("open-object-creator"));

chrome.commands?.onCommand.addListener(sendShortcut);

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === "install") {
    chrome.tabs.create({
      url: "options.html"
    });
  }
});

// Farewell page on uninstall. Chrome only allows http(s) uninstall URLs,
// so addon/goodbye.html is hosted via GitHub Pages (repo Settings → Pages).
// Preview locally by opening addon/goodbye.html in the browser.
chrome.runtime.setUninstallURL("https://rakesh-attri.github.io/SaralForce/addon/goodbye.html");
