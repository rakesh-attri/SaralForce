// Jump to an Inspector tool from outside it (the command palette), handing it
// session values such as the object to open.
import {ffGetSession, ffLoadJson, ffSaveJson, ffSetSession} from "./session-state.js";

const subs = new Set();

// f(tabId, fresh) while the Inspector is on screen.
export function onGoToTool(f) {
  subs.add(f);
  return () => { subs.delete(f); };
}

// session: [[scope, key, value]…]. A query being replaced goes to the SOQL
// history first, so nothing typed is lost.
export function goToTool(tab, session = []) {
  for (const [scope, key, value] of session) {
    if (scope === "soql" && key === "query") keepQuery(ffGetSession("soql", "query"), value);
    ffSetSession(scope, key, value);
  }
  ffSetSession("inspector", "tab", tab);
  subs.forEach(f => f(tab, session.length > 0));
}

function keepQuery(old, next) {
  const q = String(old || "").trim();
  if (!q || q === next) return;
  const list = ffLoadJson("ff_soql_history", []);
  if (!list.some(x => x.q === q)) ffSaveJson("ff_soql_history", [{q, ts: Date.now()}, ...list].slice(0, 20));
}
