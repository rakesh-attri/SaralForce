// Knows whether the panel's org is production, and asks before a change there.
import {sfConn, apiVersion} from "../../inspector.js";
import {orgKindOf, ORG_KIND_FIELDS, ORG_KIND_LABEL} from "../../core/org-kind.js";
import {confirmDialog} from "../../ui/confirm.js";

const listeners = new Set();
const quiet = new Set(); // "host|action" the user doesn't want to be asked about
const open = new Set();
let asked = null; // {host, promise}: read once per panel

const hostOf = () => sfConn.instanceHostname || "";
const keyOf = host => `${host}_orgKind`;

// What was found last time, so the red bar is there at once. "" = not known yet.
export function knownOrgKind() {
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
      try { localStorage.setItem(keyOf(host), kind); } catch (e) { /* storage full: asked again next time */ }
      for (const fn of listeners) fn();
    } else if (asked === mine) asked = null;
    return kind || knownOrgKind();
  }
  return await asked.promise || knownOrgKind();
}

// For a production org: asks, and can be told not to ask again for the same
// kind of change until the panel closes. Any other org: true straight away.
export async function okInProduction(action, {title, message, confirmLabel}) {
  const host = hostOf();
  const kind = await orgKind();
  if (kind && kind !== "production") return true;
  const key = `${host}|${action}`;
  if (quiet.has(key)) return true;
  if (open.has(key)) return false; // a second click while the question is up
  open.add(key);
  let dontAsk = false;
  const ok = await confirmDialog({
    title, confirmLabel, danger: true,
    message: `${message}\n\n${kind ? `${host} is a production org.` : `SaralForce could not check whether ${host || "this org"} is a production org.`}`,
    check: "Don't ask again here until I close SaralForce",
    onCheck: on => { dontAsk = on; }
  });
  open.delete(key);
  if (ok && dontAsk) quiet.add(key);
  return ok;
}

export function useOrgKind() {
  const [kind, setKind] = React.useState(knownOrgKind);
  React.useEffect(() => {
    const update = () => setKind(knownOrgKind());
    listeners.add(update);
    const ask = () => orgKind().then(update);
    ask();
    window.addEventListener("sfoc-session-renewed", ask); // logged in again
    return () => { listeners.delete(update); window.removeEventListener("sfoc-session-renewed", ask); };
  }, []);
  return kind;
}

// The red line under the header of every tool and the AI builders.
export function ProductionBar() {
  const h = React.createElement;
  if (useOrgKind() !== "production") return null;
  return h("div", {className: "prod-bar", role: "note", "data-testid": "production-bar"},
    h("b", null, "Production"), h("span", null, `${hostOf()}: changes here are live`));
}
