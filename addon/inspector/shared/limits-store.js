// The history behind the trends in Org Info: one point per org at most every 6
// hours, taken while SaralForce is open. Numbers only, 90 days.
import {sf, sfConn} from "../../inspector.js";
import {addPoint, isDue, KEEP_MS, takeLimits} from "../../core/limits-history.js";

const PREFIX = "sfoc_limits:";
const INDEX = "sfoc_limits_orgs"; // {org Id: time of its last point}
const get = async key => (await new Promise(r => chrome.storage.local.get([key], r)) || {})[key];
const set = items => new Promise(r => chrome.storage.local.set(items, () => { void chrome.runtime.lastError; r(); }));
const orgId = () => String(sfConn.sessionId || "").split("!")[0].slice(0, 15);
const subs = new Set();

export const loadHistory = async () => (orgId() && await get(PREFIX + orgId())) || [];
export function onHistory(f) { subs.add(f); return () => { subs.delete(f); }; }

// limits: an answer someone just got anyway; otherwise asked for when due.
export async function recordLimits(limits = null, now = Date.now()) {
  const org = orgId();
  if (!org || !isDue(await loadHistory(), now)) return;
  const v = takeLimits(limits || await sf.limits());
  const points = await loadHistory(); // another tab may have added one meanwhile
  if (org !== orgId() || !isDue(points, now) || !Object.keys(v).length) return;
  const index = {...(await get(INDEX)), [org]: now};
  for (const [id, t] of Object.entries(index)) {
    if (now - t <= KEEP_MS) continue;
    delete index[id];
    chrome.storage.local.remove(PREFIX + id);
  }
  await set({[PREFIX + org]: addPoint(points, now, v), [INDEX]: index});
  subs.forEach(f => f());
}

export async function clearHistory() {
  await set({[PREFIX + orgId()]: []});
  subs.forEach(f => f());
}

// Runs for as long as the panel is open. → stop()
export function watchLimits() {
  const look = () => recordLimits().catch(() => {}); // no session, no permission: no point this time
  const first = setTimeout(look, 8000); // after the panel has loaded
  const timer = setInterval(look, 30 * 60000);
  return () => { clearTimeout(first); clearInterval(timer); };
}
