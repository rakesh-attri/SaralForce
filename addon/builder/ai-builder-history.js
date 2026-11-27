// AI Builder "Recent builds", kept per org like the Object Builder's chat
// history (chat-history.js): the request, what was built and its links.
// Names and links only; no specs, answers or record data.
export const AIB_HISTORY_KEY = "sfoc_aib_history";
export const AIB_HISTORY_LIMIT = 20;

function readAll() {
  try {
    const all = JSON.parse(localStorage.getItem(AIB_HISTORY_KEY) || "{}");
    return all && typeof all === "object" && !Array.isArray(all) ? all : {};
  } catch (e) { return {}; }
}

export function loadBuilds(sfHost) {
  const list = readAll()[sfHost || "default"];
  return Array.isArray(list) ? list : [];
}

// entry: {id, at, request, items: [{kind, label, url, undone}]}
export function saveBuild(sfHost, entry, limit = AIB_HISTORY_LIMIT) {
  const all = readAll();
  const key = sfHost || "default";
  const list = (Array.isArray(all[key]) ? all[key] : []).filter(b => b.id !== entry.id);
  all[key] = [entry, ...list].slice(0, limit);
  try { localStorage.setItem(AIB_HISTORY_KEY, JSON.stringify(all)); } catch (e) { /* quota: history is optional */ }
  return all[key];
}

export function removeBuild(sfHost, id) {
  const all = readAll();
  const key = sfHost || "default";
  all[key] = (Array.isArray(all[key]) ? all[key] : []).filter(b => b.id !== id);
  try { localStorage.setItem(AIB_HISTORY_KEY, JSON.stringify(all)); } catch (e) { /* ignore */ }
  return all[key];
}
