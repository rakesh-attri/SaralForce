// Extension settings (AI provider config, model cache, preferences) kept in
// chrome.storage.local, shared by every extension page and kept in sync when
// another page (e.g. Settings) saves. Reads are synchronous from an in-memory
// cache, so each page awaits initSettings() once before rendering.
//
// Values that older versions stored in the extension's localStorage are
// moved here on first run and then removed from localStorage.

export const SETTING_KEYS = ["llmConfig", "llmModelCache", "sfoc_celebrate", "sfoc_open_inspector_tab", "sfoc_tours",
  "sfoc_ai_usage_totals", "sfoc_ai_usage_toast", "githubConfig",
  // AI usage & cost (Settings): token savers and your own prices.
  "sfoc_ai_lean", "sfoc_ai_reuse", "sfoc_ai_mask", "sfoc_ai_big_limit", "sfoc_ai_price_overrides",
  // Feature gallery on Settings: persona, explored features, collapsed.
  "sfoc_showcase"];

const cache = new Map();
let ready = false;
let initPromise = null;
const listeners = new Set();

// fn(changedKeys) runs when another page (Settings, another tab) saved a
// setting, after the cache holds the new value. Returns an unsubscribe.
export function onSettingsChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function notify(keys) {
  if (!keys.length) return;
  for (const fn of Array.from(listeners)) {
    try { fn(keys); } catch (e) { console.warn("[SaralForce] settings listener failed:", e); }
  }
}

// True inside the extension (chrome.storage.local is available).
function hasChromeStorage() {
  return typeof chrome !== "undefined" && !!chrome.storage && !!chrome.storage.local &&
    typeof chrome.storage.local.get === "function";
}

function legacyStore() {
  try {
    return typeof globalThis.localStorage !== "undefined" ? globalThis.localStorage : null;
  } catch (e) {
    return null; // storage disabled
  }
}

// localStorage held JSON for objects and plain strings for the rest.
function parseLegacy(raw) {
  try {
    return JSON.parse(raw);
  } catch (e) {
    return raw;
  }
}

function readLegacy(key) {
  const ls = legacyStore();
  const raw = ls ? ls.getItem(key) : null;
  return raw == null ? undefined : parseLegacy(raw);
}

export function initSettings() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    if (!hasChromeStorage()) {
      // Dev harness / unit tests: no chrome.storage, keep using localStorage.
      for (const key of SETTING_KEYS) {
        const v = readLegacy(key);
        if (v !== undefined) cache.set(key, v);
      }
      // Another tab of the harness saved: same live update as the extension.
      if (typeof window !== "undefined" && window.addEventListener) {
        window.addEventListener("storage", (e) => {
          if (!e || !SETTING_KEYS.includes(e.key)) return;
          if (e.newValue == null) cache.delete(e.key);
          else cache.set(e.key, parseLegacy(e.newValue));
          notify([e.key]);
        });
      }
      ready = true;
      return;
    }
    const stored = await new Promise(resolve => chrome.storage.local.get(SETTING_KEYS, items => resolve(items || {})));
    const migrate = {};
    for (const key of SETTING_KEYS) {
      if (stored[key] !== undefined) {
        cache.set(key, stored[key]);
      } else {
        const legacy = readLegacy(key);
        if (legacy !== undefined) {
          cache.set(key, legacy);
          migrate[key] = legacy;
        }
      }
    }
    if (Object.keys(migrate).length) {
      await new Promise(resolve => chrome.storage.local.set(migrate, resolve));
      const ls = legacyStore();
      if (ls) for (const key of Object.keys(migrate)) ls.removeItem(key);
    }
    if (chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return;
        const changed = [];
        for (const [key, change] of Object.entries(changes)) {
          if (!SETTING_KEYS.includes(key)) continue;
          if (change.newValue === undefined) cache.delete(key);
          else cache.set(key, change.newValue);
          changed.push(key);
        }
        notify(changed);
      });
    }
    ready = true;
  })();
  return initPromise;
}

export function getSetting(key, fallback) {
  if (cache.has(key)) return cache.get(key);
  // Before init finishes (or if a page forgot to await it) fall back to a
  // value not yet migrated, rather than reporting "not configured".
  if (!ready) {
    const legacy = readLegacy(key);
    if (legacy !== undefined) return legacy;
  }
  return fallback;
}

// Applies at once in memory. Resolves true once saved, false when the write
// failed (quota, extension reloaded): the value then lasts this session only.
export function setSetting(key, value) {
  cache.set(key, value);
  const failed = (err) => {
    console.warn(`[SaralForce] Could not save setting "${key}":`, (err && err.message) || err);
    return false;
  };
  if (hasChromeStorage()) {
    return new Promise(resolve => {
      try {
        chrome.storage.local.set({[key]: value}, () => {
          const err = chrome.runtime && chrome.runtime.lastError;
          resolve(err ? failed(err) : true);
        });
      } catch (e) {
        resolve(failed(e));
      }
    });
  }
  const ls = legacyStore();
  if (ls) {
    try {
      ls.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    } catch (e) {
      return Promise.resolve(failed(e));
    }
  }
  return Promise.resolve(true);
}

// Test hook: forget cached state so initSettings() runs again.
export function _resetSettingsForTests() {
  cache.clear();
  listeners.clear();
  ready = false;
  initPromise = null;
}
