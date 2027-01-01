// Knows whether the panel's org is production, and asks before a change there.
import {sfConn, apiVersion} from "../../inspector.js";
import {isLive, orgKindOf, ORG_KIND_FIELDS, ORG_KIND_LABEL} from "../../core/org-kind.js";
import {confirmDialog} from "../../ui/confirm.js";

const listeners = new Set();
const quiet = new Set(); // "host|action" the user doesn't want to be asked about
const open = new Set();
const found = new Map(); // host → kind, should the browser's storage be full
let asked = null; // {host, promise}: read once per panel

const hostOf = () => sfConn.instanceHostname || "";
const keyOf = host => `${host}_orgKind`;

// What was found last time, so the red bar is there at once. "" = not known yet.
export function knownOrgKind() {
  if (found.has(hostOf())) return found.get(hostOf());
  try {
    const kind = localStorage.getItem(keyOf(hostOf()));
    return ORG_KIND_LABEL[kind] ? kind : "";
  } catch (e) { return ""; }
}

// → the kind, or "" when Salesforce could not be asked and it was never known.
export async function orgKind() {
  const host = hostOf();
  if (!host || !sfConn.sessionId) return knownOrgKind();
  if (!asked || asked.host !== host) {
    const mine = {host, promise: sfConn.rest(`/services/data/v${apiVersion}/query/?q=${encodeURIComponent(`SELECT ${ORG_KIND_FIELDS} FROM Organization`)}`, {useCache: false})
      .then(res => orgKindOf(res && res.records && res.records[0]), () => "")};
    asked = mine;
    const kind = await mine.promise;
    if (kind) {
      found.set(host, kind);
      try { localStorage.setItem(keyOf(host), kind); } catch (e) { /* storage full: asked again next time */ }
      for (const fn of listeners) fn();
    } else if (asked === mine) asked = null;
    return kind || knownOrgKind();
  }
  return await asked.promise || knownOrgKind();
}

const liveText = (kind, host) => (kind === "production" ? `${host} is a production org.`
  : kind === "trial" ? `Salesforce lists ${host} as a trial org, because it has a trial end date. SaralForce treats it like production.`
    : `SaralForce could not check whether ${host || "this org"} is a production org.`);

// For a live org (see isLive): asks, and can be told not to ask again for the same
// kind of change until the panel closes. Any other org: true straight away.
export async function okInProduction(action, {title, message, confirmLabel}) {
  const host = hostOf();
  const kind = await orgKind();
  if (!isLive(kind)) return true;
  const key = `${host}|${action}`;
  if (quiet.has(key)) return true;
  if (open.has(key)) return false; // a second click while the question is up
  open.add(key);
  let dontAsk = false;
  const ok = await confirmDialog({
    title, confirmLabel, danger: true,
    message: `${message}\n\n${liveText(kind, host)}`,
    check: "Don't ask again here until I close SaralForce",
    onCheck: on => { dontAsk = on; }
  });
  open.delete(key);
  if (ok && dontAsk) quiet.add(key);
  return ok;
}

// null while it is not known yet, "" when the check failed.
export function useOrgKind() {
  const [kind, setKind] = React.useState(() => knownOrgKind() || null);
  React.useEffect(() => {
    let gone = false;
    const update = () => setKind(knownOrgKind());
    listeners.add(update);
    const ask = () => orgKind().then(k => { if (!gone) setKind(k); });
    ask();
    window.addEventListener("sfoc-session-renewed", ask); // logged in again
    return () => { gone = true; listeners.delete(update); window.removeEventListener("sfoc-session-renewed", ask); };
  }, []);
  return kind;
}

// The red line under the header of every tool and the AI builders.
export function ProductionBar() {
  const h = React.createElement;
  const kind = useOrgKind();
  if (kind === null || !isLive(kind)) return null;
  const host = hostOf();
  return h("div", {className: "prod-bar", role: "note", "data-testid": "production-bar"},
    h("b", null, kind === "production" ? "Production" : kind === "trial" ? "Production (trial end date set)" : "Maybe production"),
    h("span", null, kind ? `${host}: changes here are live` : `SaralForce could not check whether ${host || "this org"} is production`));
}
