// Org Logins panel: shown in an iframe on Salesforce login pages. Up to 5
// saved orgs; passwords are encrypted by the service worker with a master PIN
// and never come back to this page.
import {MAX_ORGS, MIN_PIN, ENV_LABELS, validateOrg, pinError} from "./core/org-vault.js";
import {confirmDialog} from "./ui/confirm.js";
import {typedConfirm} from "./ui/confirm-typed.js";

const h = React.createElement;

function send(message, extra = {}) {
  return new Promise(resolve => {
    try {
      chrome.runtime.sendMessage({message, ...extra}, res => {
        if (chrome.runtime.lastError) resolve({ok: false, error: "SaralForce was updated. Reload this page."});
        else resolve(res || {ok: false, error: "No answer from SaralForce."});
      });
    } catch (e) {
      resolve({ok: false, error: "SaralForce was updated. Reload this page."});
    }
  });
}

function closePanel() {
  // No data in the message; the content script checks it came from our origin.
  window.parent.postMessage({type: "sfoc-close-org-logins"}, "*");
}

function Header({status, onLock}) {
  return h("div", {className: "ol-head"},
    h("div", null,
      h("div", {className: "ol-title"}, "Org Logins"),
      h("div", {className: "ol-sub"}, "SaralForce · saved on this computer only")),
    h("div", null,
      status && status.unlocked && h("button", {className: "ol-icon-btn", title: "Lock", "aria-label": "Lock", onClick: onLock}, "\u{1F512}"),
      h("button", {className: "ol-icon-btn", title: "Close", "aria-label": "Close", onClick: closePanel}, "×")));
}

function PinForm({mode, onDone, onReset}) {
  const setup = mode === "setup";
  const [pin, setPin] = React.useState("");
  const [pin2, setPin2] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    const err = pinError(pin) || (setup && pin !== pin2 ? "The two PINs do not match." : null);
    if (err) return setError(err);
    setBusy(true);
    const res = await send(setup ? "orgVaultSetup" : "orgVaultUnlock", {pin});
    setBusy(false);
    if (!res.ok) return setError(res.error || "Could not unlock.");
    onDone(res);
  }

  return h("form", {className: "ol-center", onSubmit: submit},
    h("p", {className: "ol-hint"}, setup
      ? `Set a master PIN (at least ${MIN_PIN} characters). It encrypts your saved passwords. You enter it once per browser session.`
      : "Enter your master PIN to unlock your saved logins."),
    h("label", {className: "ol-field"}, h("span", null, setup ? "New PIN" : "PIN"),
      h("input", {className: "ol-input", type: "password", autoFocus: true, autoComplete: "off", value: pin, onChange: e => setPin(e.target.value)})),
    setup && h("label", {className: "ol-field"}, h("span", null, "Repeat PIN"),
      h("input", {className: "ol-input", type: "password", autoComplete: "off", value: pin2, onChange: e => setPin2(e.target.value)})),
    error && h("p", {className: "ol-error", role: "alert"}, error),
    h("button", {className: "ol-btn ol-btn-primary", type: "submit", disabled: busy, style: {width: "100%"}},
      busy ? "Working…" : setup ? "Set PIN" : "Unlock"),
    setup && h("p", {className: "ol-hint", style: {marginTop: "10px"}}, "There is no way to recover a forgotten PIN; you would re-enter your logins."),
    !setup && h("button", {className: "ol-btn ol-btn-link", type: "button", onClick: onReset, style: {marginTop: "8px"}}, "Forgot PIN?"));
}

function OrgForm({org, orgs, onSaved, onCancel}) {
  const editing = !!(org && org.id);
  const [form, setForm] = React.useState({
    id: org ? org.id : undefined, name: org ? org.name : "", env: org ? org.env : "production",
    customUrl: org ? org.customUrl : "", username: org ? org.username : "", password: "",
  });
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const set = (k, v) => setForm(f => ({...f, [k]: v}));

  async function submit(e) {
    e.preventDefault();
    const err = validateOrg(form, orgs, {requirePassword: !editing});
    if (err) return setError(err);
    setBusy(true);
    const res = await send("orgVaultSave", {org: form});
    setBusy(false);
    if (!res.ok) return setError(res.error || "Could not save.");
    onSaved(res);
  }

  return h("form", {onSubmit: submit},
    h("label", {className: "ol-field"}, h("span", null, "Org name"),
      h("input", {className: "ol-input", autoFocus: true, maxLength: 40, placeholder: "e.g. Acme UAT", value: form.name, onChange: e => set("name", e.target.value)})),
    h("label", {className: "ol-field"}, h("span", null, "Environment"),
      h("select", {className: "ol-select", value: form.env, onChange: e => set("env", e.target.value)},
        h("option", {value: "production"}, "Production (login.salesforce.com)"),
        h("option", {value: "sandbox"}, "Sandbox (test.salesforce.com)"),
        h("option", {value: "custom"}, "My Domain URL"))),
    form.env === "custom" && h("label", {className: "ol-field"}, h("span", null, "My Domain login URL"),
      h("input", {className: "ol-input", placeholder: "https://acme.my.salesforce.com", value: form.customUrl, onChange: e => set("customUrl", e.target.value)})),
    h("label", {className: "ol-field"}, h("span", null, "Username"),
      h("input", {className: "ol-input", autoComplete: "off", placeholder: "admin@acme.com.uat", value: form.username, onChange: e => set("username", e.target.value)})),
    h("label", {className: "ol-field"}, h("span", null, "Password"),
      h("div", {className: "ol-pw"},
        h("input", {className: "ol-input", type: show ? "text" : "password", autoComplete: "new-password",
          placeholder: editing ? "Leave blank to keep the current one" : "", value: form.password, onChange: e => set("password", e.target.value)}),
        h("button", {type: "button", className: "ol-btn ol-btn-sm", onClick: () => setShow(s => !s)}, show ? "Hide" : "Show"))),
    error && h("p", {className: "ol-error", role: "alert"}, error),
    h("div", {className: "ol-actions"},
      h("button", {type: "button", className: "ol-btn", onClick: onCancel}, "Cancel"),
      h("span", {className: "ol-spacer"}),
      h("button", {type: "submit", className: "ol-btn ol-btn-primary", disabled: busy}, busy ? "Saving…" : editing ? "Save" : "Add org")));
}

function OrgCard({org, onLogin, onEdit, onDelete, busy}) {
  return h("div", {className: "ol-card"},
    h("div", {className: "ol-card-top"},
      h("span", {className: "ol-name", title: org.name}, org.name),
      h("span", {className: "ol-badge ol-badge-" + org.env}, ENV_LABELS[org.env] || org.env)),
    h("div", {className: "ol-user", title: org.username + " · " + org.loginUrl}, org.username),
    h("div", {className: "ol-actions"},
      h("button", {className: "ol-btn ol-btn-primary ol-btn-sm", disabled: busy, onClick: () => onLogin(org, false)}, "Login"),
      h("button", {className: "ol-btn ol-btn-sm", disabled: busy, onClick: () => onLogin(org, true)}, "New tab"),
      h("span", {className: "ol-spacer"}),
      h("button", {className: "ol-btn ol-btn-link ol-btn-sm", onClick: () => onEdit(org)}, "Edit"),
      h("button", {className: "ol-btn ol-btn-link ol-btn-danger ol-btn-sm", onClick: () => onDelete(org)}, "Delete")));
}

function App() {
  const [status, setStatus] = React.useState(null);
  const [editing, setEditing] = React.useState(null); // null | {} (new) | org
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const refresh = async () => {
    const res = await send("orgVaultStatus");
    if (res.ok) setStatus(res); else setError(res.error);
  };
  React.useEffect(() => { refresh(); }, []);

  const apply = res => {
    if (res.ok) { setStatus(res); setError(""); } else setError(res.error || "Something went wrong.");
  };

  async function login(org, newTab) {
    setBusy(true);
    setError("");
    const res = await send("orgLogin", {id: org.id, newTab});
    setBusy(false);
    if (!res.ok) return setError(res.error || "Could not log in.");
    if (newTab) refresh();
  }

  async function remove(org) {
    const ok = await confirmDialog({title: `Delete ${org.name}?`, message: "Its saved username and password are removed from this computer.", confirmLabel: "Delete", danger: true});
    if (ok) apply(await send("orgVaultDelete", {id: org.id}));
  }

  async function reset() {
    const ok = await typedConfirm({title: "Reset Org Logins?", word: "RESET", confirmLabel: "Reset",
      message: "Without the PIN the saved passwords cannot be read. This deletes all saved logins so you can set a new PIN."});
    if (ok) apply(await send("orgVaultReset"));
  }

  let body;
  if (!status) {
    body = error ? h("p", {className: "ol-error"}, error) : h("p", {className: "ol-hint"}, "Loading…");
  } else if (!status.setUp) {
    body = h(PinForm, {mode: "setup", onDone: apply});
  } else if (!status.unlocked) {
    body = [
      status.orgs.length > 0 && h("p", {key: "n", className: "ol-hint", style: {textAlign: "center"}},
        `${status.orgs.length} saved org${status.orgs.length === 1 ? "" : "s"}: ${status.orgs.map(o => o.name).join(", ")}`),
      h(PinForm, {key: "f", mode: "unlock", onDone: apply, onReset: reset}),
    ];
  } else if (editing) {
    body = h(OrgForm, {org: editing.id ? editing : null, orgs: status.orgs,
      onSaved: res => { apply(res); setEditing(null); }, onCancel: () => setEditing(null)});
  } else {
    body = [
      error && h("p", {key: "e", className: "ol-error", role: "alert"}, error),
      status.orgs.length === 0
        ? h("div", {key: "empty", className: "ol-empty"}, "No saved orgs yet. Add up to ", MAX_ORGS, " for one-click login.")
        : status.orgs.map(o => h(OrgCard, {key: o.id, org: o, busy, onLogin: login, onEdit: setEditing, onDelete: remove})),
    ];
  }

  const full = status && status.orgs.length >= MAX_ORGS;
  return h("div", {className: "ol"},
    h(Header, {status, onLock: async () => apply(await send("orgVaultLock"))}),
    h("div", {className: "ol-body"}, body),
    status && status.unlocked && !editing && h("div", {className: "ol-foot"},
      h("span", {className: "ol-sub"}, full ? `${MAX_ORGS} of ${MAX_ORGS} saved` : `${status.orgs.length} of ${MAX_ORGS} saved`),
      h("button", {className: "ol-btn ol-btn-primary", disabled: full, title: full ? "Delete an org to add another" : "",
        onClick: () => setEditing({})}, "+ Add org")));
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
