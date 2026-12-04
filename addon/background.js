// Service worker: session pickup derived in part from Salesforce-Inspector-reloaded
// (https://github.com/tprouvot/Salesforce-Inspector-reloaded)
// MIT License, Copyright (c) 2023 Thomas Prouvot. See LICENSE.
import {sameOrgDomain, myDomainLabel} from "./core/sf-host.js";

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

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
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
