// Toolbar popup (off Salesforce and on login pages): saved org logins, one
// click to sign in. Signed-in Salesforce tabs keep the icon → sidebar
// (background.js switches the popup per tab).
import {sendOrgLogins} from "./ui/org-logins-ui.js";
import {ENV_LABELS, MAX_ORGS} from "./core/org-vault.js";

const h = React.createElement;

function openManager() {
  chrome.tabs.create({url: chrome.runtime.getURL("options.html#logins")});
  window.close();
}

function activeTabId() {
  return new Promise(resolve => chrome.tabs.query({active: true, currentWindow: true}, tabs => {
    void chrome.runtime.lastError;
    resolve(tabs && tabs[0] && tabs[0].id != null ? tabs[0].id : null);
  }));
}

function Unlock({onDone, afterUpdate, timedOut}) {
  const [pin, setPin] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const res = await sendOrgLogins("orgVaultUnlock", {pin});
    setBusy(false);
    if (!res.ok) return setError(res.error || "Could not unlock.");
    onDone(res);
  }
  return h("form", {onSubmit: submit},
    h("p", {className: "ol-hint"}, afterUpdate
      ? "SaralForce was updated, so your saved logins are locked. They are all still here: enter your PIN to unlock them."
      : (timedOut ? "Locked because it was not used for a while. " : "") + "Enter your SaralForce PIN to unlock your saved logins."),
    h("div", {className: "ol-pw"},
      h("input", {className: "ol-input", type: "password", autoFocus: true, autoComplete: "off", "aria-label": "PIN",
        placeholder: "PIN", value: pin, onChange: e => setPin(e.target.value)}),
      h("button", {className: "ol-btn ol-btn-primary", type: "submit", disabled: busy || !pin}, busy ? "…" : "Unlock")),
    error && h("p", {className: "ol-error", role: "alert", style: {marginTop: "8px"}}, error));
}

function App() {
  const [status, setStatus] = React.useState(null);
  const [query, setQuery] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    sendOrgLogins("orgVaultStatus").then(res => res.ok ? setStatus(res) : setError(res.error));
  }, []);

  async function login(org, here) {
    setBusy(true);
    setError("");
    const tabId = here ? await activeTabId() : null;
    const res = await sendOrgLogins("orgLogin", here && tabId != null ? {id: org.id, tabId} : {id: org.id, newTab: true});
    setBusy(false);
    if (!res.ok) {
      // Needs the one-time OAuth sign-in: open the connect page.
      if (res.reconnect) {
        chrome.tabs.create({url: chrome.runtime.getURL("org-login-oauth.html?connect=" + encodeURIComponent(org.id))});
        window.close();
        return;
      }
      return setError(res.error || "Could not log in.");
    }
    window.close();
  }

  let body;
  if (!status) {
    body = h("p", {className: error ? "ol-error" : "ol-hint"}, error || "Loading…");
  } else if (!status.setUp || status.orgs.length === 0) {
    body = h("div", {className: "ol-empty", style: {padding: "12px 4px"}},
      h("p", {style: {margin: "0 0 10px"}}, `Save up to ${MAX_ORGS} Salesforce logins (Production, Sandbox or My Domain) and sign in with one click.`),
      h("button", {className: "ol-btn ol-btn-primary", onClick: openManager}, status.setUp ? "+ Add a login" : "Set up Org Logins"));
  } else if (!status.unlocked) {
    body = h(Unlock, {onDone: setStatus, afterUpdate: status.afterUpdate, timedOut: status.timedOut});
  } else {
    const q = query.trim().toLowerCase();
    const orgs = [...status.orgs]
      .sort((a, b) => (b.lastUsed || 0) - (a.lastUsed || 0) || a.name.localeCompare(b.name))
      .filter(o => !q || o.name.toLowerCase().includes(q) || o.username.toLowerCase().includes(q));
    body = [
      status.orgs.length > 5 && h("input", {key: "q", className: "ol-input", autoFocus: true, placeholder: "Search logins",
        "aria-label": "Search logins", value: query, onChange: e => setQuery(e.target.value), style: {marginBottom: "8px"}}),
      error && h("p", {key: "e", className: "ol-error", role: "alert"}, error),
      ...orgs.map(o => h("div", {key: o.id, className: "ol-row", role: "button", tabIndex: 0,
        title: `Log in to ${o.name} in a new tab (${o.loginUrl})`,
        onClick: () => !busy && login(o, false),
        onKeyDown: e => { if (e.key === "Enter") login(o, false); }},
        h("div", {className: "ol-row-main"},
          h("div", {className: "ol-card-top"},
            h("span", {className: "ol-name"}, o.name),
            h("span", {className: "ol-badge ol-badge-" + o.env}, ENV_LABELS[o.env] || o.env)),
          h("div", {className: "ol-user"}, o.username)),
        h("button", {className: "ol-btn ol-btn-sm ol-this-tab", title: "Log in in this tab", "aria-label": `Log in to ${o.name} in this tab`,
          disabled: busy, onClick: e => { e.stopPropagation(); login(o, true); }}, "↪ This tab"))),
      orgs.length === 0 && h("p", {key: "none", className: "ol-hint"}, "No login matches."),
    ];
  }

  return h("div", {className: "ol"},
    h("div", {className: "ol-head"},
      h("div", null,
        h("div", {className: "ol-title"}, "Org Logins"),
        h("div", {className: "ol-sub"}, "SaralForce · click an org to log in")),
      h("div", null,
        status && status.unlocked && h("button", {className: "ol-icon-btn", title: "Lock", "aria-label": "Lock",
          onClick: async () => { const r = await sendOrgLogins("orgVaultLock"); if (r.ok) setStatus(r); }}, "\u{1F512}"),
        h("button", {className: "ol-icon-btn", title: "Manage logins", "aria-label": "Manage logins", onClick: openManager}, "⚙"))),
    h("div", {className: "ol-body"}, body),
    status && status.setUp && status.orgs.length > 0 && h("div", {className: "ol-foot"},
      h("span", {className: "ol-sub"}, `${status.orgs.length} of ${MAX_ORGS} saved`),
      h("button", {className: "ol-btn ol-btn-link", onClick: openManager}, "Manage logins")));
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
