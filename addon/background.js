// Service worker: session pickup derived in part from Salesforce-Inspector-reloaded
// (https://github.com/tprouvot/Salesforce-Inspector-reloaded)
// MIT License, Copyright (c) 2023 Thomas Prouvot. See LICENSE.
import {sameOrgDomain, myDomainLabel} from "./core/sf-host.js";
import {
  VAULT_KEY, PENDING_TTL_MS, createVault, unlockVault, saveOrg, deleteOrg, publicOrgs, exportKey, importKey,
  decrypt, loginUrlOf, loginHostOf, pendingMatches, pinError,
  CAPTURE_TTL_MS, ENV_LABELS, envFromLoginHost, suggestOrgName, captureOffer, backfillFingerprints, neverKey,
} from "./core/org-vault.js";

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
const PENDING_LOGIN_KEY = "sfoc_pending_login";
const sessionStore = chrome.storage.session;

const storageGet = (area, key) => new Promise(resolve => area.get(key, items => {
  void chrome.runtime.lastError;
  resolve(items ? items[key] : undefined);
}));
const storageSet = (area, obj) => new Promise(resolve => area.set(obj, () => { void chrome.runtime.lastError; resolve(); }));
const storageRemove = (area, key) => new Promise(resolve => area.remove(key, () => { void chrome.runtime.lastError; resolve(); }));

async function loadVault() {
  return (await storageGet(chrome.storage.local, VAULT_KEY)) || null;
}

async function sessionKey() {
  if (!sessionStore) return null;
  const raw = await storageGet(sessionStore, VAULT_SESSION_KEY);
  if (!raw) return null;
  try { return await importKey(raw); } catch (e) { return null; }
}

async function vaultStatus() {
  const vault = await loadVault();
  const unlocked = !!vault && !!(await sessionKey());
  return {ok: true, setUp: !!vault, unlocked, orgs: publicOrgs(vault)};
}

async function requireUnlocked() {
  const vault = await loadVault();
  if (!vault) throw new Error("Set a PIN first.");
  const key = await sessionKey();
  if (!key) throw new Error("Locked. Enter your PIN.");
  return {vault, key};
}

// → {vault, key}; throws "Wrong PIN.". Also fingerprints orgs saved before
// the save prompt existed, so it can spot changed passwords while locked.
async function unlockWithPin(pin) {
  let vault = await loadVault();
  if (!vault) throw new Error("Set a PIN first.");
  const key = pinError(pin) ? null : await unlockVault(vault, pin);
  if (!key) throw new Error("Wrong PIN.");
  await storageSet(sessionStore, {[VAULT_SESSION_KEY]: await exportKey(key)});
  const filled = await backfillFingerprints(vault, key);
  if (filled) {
    vault = filled;
    await storageSet(chrome.storage.local, {[VAULT_KEY]: vault});
  }
  return {vault, key};
}

// ─── Save prompt: a login typed on a Salesforce login page ─────────────
// The content script reports the submitted form; once the tab lands in the
// org, it asks whether to show "Save / Update login?". The password waits in
// storage.session (memory only) for at most CAPTURE_TTL_MS.
const NEVER_KEY = "sfoc_org_logins_never";
const captureKey = tabId => "sfoc_capture_" + tabId;

async function recordCapture(request, sender) {
  if (!sessionStore || !sender.tab || sender.frameId !== 0) return;
  let host;
  try { host = new URL(sender.url).hostname.toLowerCase(); } catch (e) { return; }
  const where = envFromLoginHost(host);
  const username = String(request.username || "").trim();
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
      await storageSet(sessionStore, {[VAULT_SESSION_KEY]: await exportKey(key)});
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
    await storageSet(chrome.storage.local, {[VAULT_KEY]: vault});
    await storageSet(sessionStore, {[VAULT_SESSION_KEY]: await exportKey(key)});
    return vaultStatus();
  }
  case "orgVaultUnlock":
    await unlockWithPin(request.pin);
    return vaultStatus();
  case "orgVaultLock":
    await storageRemove(sessionStore, VAULT_SESSION_KEY);
    await storageRemove(sessionStore, PENDING_LOGIN_KEY);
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
    await storageRemove(sessionStore, PENDING_LOGIN_KEY);
    return vaultStatus();
  case "orgLogin": {
    const {vault, key} = await requireUnlocked();
    const org = (vault.orgs || []).find(o => o.id === request.id);
    if (!org) throw new Error("That org is no longer saved.");
    const url = loginUrlOf(org);
    if (!url) throw new Error("This org's login URL is not valid. Edit it.");
    const password = await decrypt(key, org.pw);
    const openIn = tabId => storageSet(sessionStore, {[PENDING_LOGIN_KEY]: {
      tabId, orgId: org.id, username: org.username, password, host: loginHostOf(org), expires: Date.now() + PENDING_TTL_MS,
    }});
    org.lastUsed = Date.now();
    await storageSet(chrome.storage.local, {[VAULT_KEY]: vault});
    // The panel iframe's tab is the login page it sits on.
    const tabId = sender.tab && sender.tab.id != null ? sender.tab.id : null;
    if (request.newTab || tabId == null) {
      const tab = await new Promise(resolve => chrome.tabs.create({url: "about:blank", active: true}, resolve));
      await openIn(tab.id);
      await new Promise(resolve => chrome.tabs.update(tab.id, {url}, () => { void chrome.runtime.lastError; resolve(); }));
    } else {
      await openIn(tabId);
      await new Promise(resolve => chrome.tabs.update(tabId, {url}, () => { void chrome.runtime.lastError; resolve(); }));
    }
    return {ok: true};
  }
  }
  return null;
}

// The content script on a login page asks once per load. Only the tab the
// login was started for, its top frame, on the org's own login host, in time.
async function takePendingLogin(sender) {
  if (!sessionStore || !sender || !sender.tab) return null;
  const pending = await storageGet(sessionStore, PENDING_LOGIN_KEY);
  if (!pendingMatches(pending, {tabId: sender.tab.id, frameId: sender.frameId, url: sender.url})) return null;
  await storageRemove(sessionStore, PENDING_LOGIN_KEY);
  return {username: pending.username, password: pending.password};
}

const VAULT_MESSAGES = new Set(["orgVaultStatus", "orgVaultSetup", "orgVaultUnlock", "orgVaultLock", "orgVaultSave",
  "orgVaultDelete", "orgVaultReset", "orgLogin"]);

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request && VAULT_MESSAGES.has(request.message)) {
    if (!isExtensionPage(sender)) {
      sendResponse({ok: false, error: "Not allowed"});
      return false;
    }
    handleVault(request, sender).then(sendResponse, err => sendResponse({ok: false, error: String(err && err.message || err)}));
    return true;
  }
  if (request && request.message === "orgLoginPending") {
    takePendingLogin(sender).then(sendResponse, () => sendResponse(null));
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
    handleCapture(request, sender).then(sendResponse, err => sendResponse({ok: false, error: String(err && err.message || err)}));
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
      (request.section === "features" ? "#features" : ""));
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
