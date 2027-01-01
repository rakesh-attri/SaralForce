// Org Logins manager: list, add, edit, delete, PIN set-up / unlock / reset.
// Shared by the panel on Salesforce login pages (org-logins.html, compact) and
// the Options page's "Org Logins" tab. Passwords are encrypted by the service
// worker with a master PIN and never come back to these pages.
import {MAX_ORGS, MIN_PIN, MIN_UNLOCK_PIN, ENV_LABELS, validateOrg, pinError} from "../core/org-vault.js";
import {AUTO_LOCK_MINUTES, autoLockLabel} from "../core/auto-lock.js";
import {confirmDialog} from "./confirm.js";
import {typedConfirm} from "./confirm-typed.js";

const h = React.createElement;

export function sendOrgLogins(message, extra = {}) {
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

function Header({status, onLock, onClose}) {
  return h("div", {className: "ol-head"},
    h("div", null,
      h("div", {className: "ol-title"}, "Org Logins"),
      h("div", {className: "ol-sub"}, "SaralForce · saved on this computer only")),
    h("div", null,
      status && status.unlocked && h("button", {className: "ol-icon-btn", title: "Lock", "aria-label": "Lock", onClick: onLock}, "\u{1F512}"),
      onClose && h("button", {className: "ol-icon-btn", title: "Close", "aria-label": "Close", onClick: onClose}, "×")));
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
    const err = pinError(pin, setup ? MIN_PIN : MIN_UNLOCK_PIN) || (setup && pin !== pin2 ? "The two PINs do not match." : null);
    if (err) return setError(err);
    setBusy(true);
    const res = await sendOrgLogins(setup ? "orgVaultSetup" : "orgVaultUnlock", {pin});
    setBusy(false);
    if (!res.ok) return setError(res.error || "Could not unlock.");
    onDone(res);
  }

  return h("form", {className: "ol-center", onSubmit: submit},
    h("p", {className: "ol-hint"}, setup
      ? `Set a master PIN (at least ${MIN_PIN} characters). It encrypts your saved passwords, and the record data in sandbox backups and import undo copies.`
      : "Enter your master PIN to unlock your saved logins."),
    h("label", {className: "ol-field"}, h("span", null, setup ? "New PIN" : "PIN"),
      h("input", {className: "ol-input", type: "password", autoFocus: true, autoComplete: "off", value: pin, onChange: e => setPin(e.target.value)})),
    setup && h("label", {className: "ol-field"}, h("span", null, "Repeat PIN"),
      h("input", {className: "ol-input", type: "password", autoComplete: "off", value: pin2, onChange: e => setPin2(e.target.value)})),
    error && h("p", {className: "ol-error", role: "alert"}, error),
    h("button", {className: "ol-btn ol-btn-primary", type: "submit", disabled: busy, style: {width: "100%"}},
      busy ? "Working…" : setup ? "Set PIN" : "Unlock"),
    setup && h("p", {className: "ol-hint", style: {marginTop: "10px"}}, "There is no way to recover a forgotten PIN: you would re-enter your logins, and encrypted backups would be lost."),
    !setup && h("button", {className: "ol-btn ol-btn-link", type: "button", onClick: onReset, style: {marginTop: "8px"}}, "Forgot PIN?"));
}

function OrgForm({org, orgs, onSaved, onCancel}) {
  const editing = !!(org && org.id);
  const [form, setForm] = React.useState({
    id: org ? org.id : undefined, name: org ? org.name : "", env: org ? org.env : "production",
    customUrl: org ? org.customUrl : "", username: org ? org.username : "", password: "",
    credType: org ? (org.credType || "password") : "oauth",
  });
  const [show, setShow] = React.useState(false);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const set = (k, v) => setForm(f => ({...f, [k]: v}));

  // Editing: the first Show fetches the saved password into the box.
  async function toggleShow() {
    if (!show && editing && !form.password) {
      const res = await sendOrgLogins("orgVaultReveal", {id: form.id});
      if (!res.ok) return setError(res.error || "Could not show the password.");
      set("password", res.password);
    }
    setShow(s => !s);
  }

  async function submit(e) {
    e.preventDefault();
    const err = validateOrg(form, orgs, {requirePassword: !editing});
    if (err) return setError(err);
    setBusy(true);
    const res = await sendOrgLogins("orgVaultSave", {org: form});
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
    h("label", {className: "ol-field"}, h("span", null, "Sign-in method"),
      h("select", {className: "ol-select", value: form.credType, onChange: e => set("credType", e.target.value)},
        h("option", {value: "oauth"}, "Sign in with Salesforce (no passkey next time)"),
        h("option", {value: "password"}, "Save a password"))),
    form.credType === "oauth"
      ? h("p", {className: "ol-hint"}, editing
        ? "After saving, use Connect to sign in once. Later logins need no password or passkey."
        : "After adding, click Connect to sign in once. Later logins need no password or passkey.")
      : h("label", {className: "ol-field"}, h("span", null, "Password"),
        h("div", {className: "ol-pw"},
          h("input", {className: "ol-input", type: show ? "text" : "password", autoComplete: "new-password",
            placeholder: editing ? "Leave blank to keep the current one" : "", value: form.password, onChange: e => set("password", e.target.value)}),
          h("button", {type: "button", className: "ol-btn ol-btn-sm", onClick: toggleShow}, show ? "Hide" : "Show"))),
    error && h("p", {className: "ol-error", role: "alert"}, error),
    h("div", {className: "ol-actions"},
      h("button", {type: "button", className: "ol-btn", onClick: onCancel}, "Cancel"),
      h("span", {className: "ol-spacer"}),
      h("button", {type: "submit", className: "ol-btn ol-btn-primary", disabled: busy}, busy ? "Saving…" : editing ? "Save" : "Add org")));
}

function OrgCard({org, onLogin, onConnect, onEdit, onDelete, busy}) {
  // An OAuth org that has not been connected yet can only Connect.
  const needsConnect = org.credType === "oauth" && !org.connected;
  return h("div", {className: "ol-card"},
    h("div", {className: "ol-card-top"},
      h("span", {className: "ol-name", title: org.name}, org.name),
      h("span", {className: "ol-badge ol-badge-" + org.env}, ENV_LABELS[org.env] || org.env),
      org.connected && h("span", {className: "ol-chip-ok", title: "Connected — passkey not needed next time"}, "\u2713 Connected")),
    h("div", {className: "ol-user", title: org.username + " · " + org.loginUrl}, org.username),
    h("div", {className: "ol-actions"},
      needsConnect
        ? h("button", {className: "ol-btn ol-btn-primary ol-btn-sm", onClick: () => onConnect(org)}, "Connect")
        : [
          h("button", {key: "l", className: "ol-btn ol-btn-primary ol-btn-sm", disabled: busy, onClick: () => onLogin(org, false)}, "Login"),
          h("button", {key: "t", className: "ol-btn ol-btn-sm", disabled: busy, onClick: () => onLogin(org, true)}, "New tab"),
        ],
      h("span", {className: "ol-spacer"}),
      org.credType === "oauth" && org.connected && h("button", {className: "ol-btn ol-btn-link ol-btn-sm", onClick: () => onConnect(org)}, "Reconnect"),
      h("button", {className: "ol-btn ol-btn-link ol-btn-sm", onClick: () => onEdit(org)}, "Edit"),
      h("button", {className: "ol-btn ol-btn-link ol-btn-danger ol-btn-sm", onClick: () => onDelete(org)}, "Delete")));
}

// onClose: shows a close button (the login-page panel).
export function OrgLoginsManager({onClose = null} = {}) {
  const [status, setStatus] = React.useState(null);
  const [editing, setEditing] = React.useState(null); // null | {} (new) | org
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const refresh = async () => {
    const res = await sendOrgLogins("orgVaultStatus");
    if (res.ok) setStatus(res); else setError(res.error);
  };
  React.useEffect(() => { refresh(); }, []);

  const apply = res => {
    if (res.ok) { setStatus(res); setError(""); } else setError(res.error || "Something went wrong.");
  };

  function connect(org) {
    // The one-time sign-in runs in its own tab; it stores the token and offers
    // to open the org. Refresh when we come back so the card shows "Connected".
    window.open(chrome.runtime.getURL("org-login-oauth.html?connect=" + encodeURIComponent(org.id)), "_blank");
  }

  async function login(org, newTab) {
    setBusy(true);
    setError("");
    const res = await sendOrgLogins("orgLogin", {id: org.id, newTab});
    setBusy(false);
    if (!res.ok) {
      // Access expired or never connected: send the user through Connect again.
      if (res.reconnect) { connect(org); refresh(); return; }
      return setError(res.error || "Could not log in.");
    }
    if (newTab) refresh();
  }

  async function remove(org) {
    const ok = await confirmDialog({title: `Delete ${org.name}?`, message: "Its saved username and password are removed from this computer.", confirmLabel: "Delete", danger: true});
    if (ok) apply(await sendOrgLogins("orgVaultDelete", {id: org.id}));
  }

  async function reset() {
    const ok = await typedConfirm({title: "Reset Org Logins?", word: "RESET", confirmLabel: "Reset",
      message: "Without the PIN the saved passwords cannot be read. This deletes all saved logins so you can set a new PIN.\n\n" +
        "Record data encrypted with this PIN (sandbox backups, import undo copies) can't be opened any more either, unless you later restore an Org Logins backup that was exported with this PIN from SaralForce 2.5.0 or later. Older backups don't contain the key. If you may remember the PIN later, cancel and use Export backup in Settings first."});
    if (ok) apply(await sendOrgLogins("orgVaultReset"));
  }

  let body;
  if (!status) {
    body = error ? h("p", {className: "ol-error"}, error) : h("p", {className: "ol-hint"}, "Loading…");
  } else if (!status.setUp) {
    body = h(PinForm, {mode: "setup", onDone: apply});
  } else if (!status.unlocked) {
    body = [
      status.afterUpdate && h("p", {key: "u", className: "ol-hint", style: {textAlign: "center"}},
        "SaralForce was updated, so your saved logins are locked. They are all still here: enter your PIN to unlock them."),
      !status.afterUpdate && status.timedOut && h("p", {key: "t", className: "ol-hint", style: {textAlign: "center"}}, "Locked because it was not used for a while."),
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
        : status.orgs.map(o => h(OrgCard, {key: o.id, org: o, busy, onLogin: login, onConnect: connect, onEdit: setEditing, onDelete: remove})),
    ];
  }

  const full = status && status.orgs.length >= MAX_ORGS;
  return h("div", {className: "ol"},
    h(Header, {status, onClose, onLock: async () => apply(await sendOrgLogins("orgVaultLock"))}),
    h("div", {className: "ol-body"}, body),
    status && status.unlocked && !editing && h("div", {className: "ol-foot"},
      h("span", {className: "ol-sub"}, full ? `${MAX_ORGS} of ${MAX_ORGS} saved` : `${status.orgs.length} of ${MAX_ORGS} saved`),
      h("button", {className: "ol-btn ol-btn-primary", disabled: full, title: full ? "Delete an org to add another" : "",
        onClick: () => setEditing({})}, "+ Add org")));
}

// When Org Logins locks itself (Options page).
export function AutoLockSetting() {
  const [status, setStatus] = React.useState(null);
  const [error, setError] = React.useState("");
  React.useEffect(() => { sendOrgLogins("orgVaultStatus").then(setStatus); }, []);
  if (!status || !status.ok || !status.setUp) return null;
  const change = async minutes => {
    setError("");
    const res = await sendOrgLogins("orgVaultAutoLock", {minutes});
    if (res.ok) setStatus(res);
    else setError(/Locked/.test(res.error || "") ? "Unlock Org Logins above first, then change this." : res.error);
  };
  return h("div", {className: "ol-never"},
    h("label", {className: "ol-field"},
      h("span", null, "Lock Org Logins"),
      h("select", {className: "ol-select", value: status.autoLock, onChange: e => change(Number(e.target.value))},
        AUTO_LOCK_MINUTES.map(m => h("option", {key: m, value: m}, autoLockLabel(m))))),
    h("p", {className: "ol-hint"}, "Counted from the last time a login or an encrypted backup was opened. It always locks when the browser closes."),
    error && h("p", {className: "ol-error", role: "alert"}, error));
}

// Usernames the save prompt was told "Never" for, with a way to undo it.
export function NeverSaveList() {
  const [never, setNever] = React.useState(null);
  React.useEffect(() => { sendOrgLogins("orgNeverList").then(r => setNever(r.ok ? r.never : [])); }, []);
  if (!never || !never.length) return null;
  return h("div", {className: "ol-never"},
    h("div", {className: "ol-title", style: {fontSize: "13px", margin: "4px 0 6px"}}, "Never offer to save"),
    never.map(k => h("div", {key: k, className: "ol-card ol-card-top"},
      h("span", {className: "ol-name", title: k}, k),
      h("button", {className: "ol-btn ol-btn-link ol-btn-sm", onClick: async () => {
        const r = await sendOrgLogins("orgNeverRemove", {key: k});
        if (r.ok) setNever(r.never);
      }}, "Remove"))));
}

// Why an org may still ask for a passkey, and what its admin can change.
export function PasskeyHelp() {
  const link = (id, text) => h("a", {href: `https://help.salesforce.com/s/articleView?id=${id}&language=en_US&type=1`, target: "_blank", rel: "noopener"}, text);
  const rows = [
    ["Developer Edition, trial or scratch org", "Not enforced: username and password can be enough"],
    ["Paid org or sandbox", "A passkey, or a temporary code from another admin"],
    ["Paid org with the “phishing-resistant MFA” extension", "Another method too, such as an authenticator code"],
    ["Paid org with both MFA extensions, and org-wide MFA turned off", "Username and password only"],
  ];
  return h("details", {className: "ol-never ol-passkeys"},
    h("summary", {className: "ol-title"}, "Why does an org still ask for a passkey?"),
    h("p", {className: "ol-hint"}, "Since July 2026 Salesforce itself requires this check for admin-level users, after the password. No browser extension can skip the first sign-in. ",
      "SaralForce saves you repeating it: connect an org once (the single passkey), and after that it opens a session with a stored token \u2014 no password and no passkey \u2014 until you change your password or disconnect."),
    h("table", null,
      h("thead", null, h("tr", null, h("th", null, "Org"), h("th", null, "What an admin-level user needs"))),
      h("tbody", null, rows.map(([a, b]) => h("tr", {key: a}, h("td", null, a), h("td", null, b))))),
    h("p", {className: "ol-hint"}, "Salesforce's MFA extensions are temporary. An org admin asks for one in Setup → Release Updates → “Finish Preparing for Phishing-Resistant MFA Enforcement for Privileged Users”. ",
      "More from Salesforce: ", link("005321563", "who is affected"), " · ", link("005388907", "what each setting does"), "."));
}

// Backup / restore of the encrypted vault (passwords stay encrypted with the
// PIN). Covers uninstalling, reinstalling and moving to another computer.
export function OrgLoginsBackup() {
  const [pending, setPending] = React.useState(null); // parsed backup waiting for its PIN
  const [pin, setPin] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const [error, setError] = React.useState("");
  const fileRef = React.useRef(null);

  async function exportBackup() {
    setMsg(""); setError("");
    const res = await sendOrgLogins("orgVaultExport");
    if (!res.ok) return setError(res.error || "Could not export.");
    const blob = new Blob([JSON.stringify({saralforce: "org-logins", exported: new Date().toISOString(), vault: res.vault}, null, 2)],
      {type: "application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "saralforce-org-logins.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMsg(`Backup saved (${res.vault.orgs.length} login${res.vault.orgs.length === 1 ? "" : "s"}). Keep it with your PIN; the passwords in it are encrypted.`);
  }

  async function pickFile(e) {
    setMsg(""); setError("");
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const vault = data && data.vault ? data.vault : data;
      if (!vault || vault.v !== 1 || !Array.isArray(vault.orgs)) throw new Error();
      setPending(vault);
      setPin("");
    } catch (err) {
      setError("That file is not a SaralForce Org Logins backup.");
    }
  }

  async function restore(e) {
    e.preventDefault();
    const status = await sendOrgLogins("orgVaultStatus");
    if (status.ok && status.setUp && status.orgs.length) {
      const ok = await confirmDialog({title: "Replace your saved logins?", danger: true, confirmLabel: "Replace",
        message: `The ${status.orgs.length} saved login${status.orgs.length === 1 ? "" : "s"} on this computer will be replaced by the ${pending.orgs.length} in the backup.`});
      if (!ok) return;
    }
    const res = await sendOrgLogins("orgVaultImport", {vault: pending, pin});
    if (!res.ok) return setError(res.error || "Could not restore.");
    setPending(null);
    location.reload();
  }

  return h("div", {className: "ol-never"},
    h("div", {className: "ol-title", style: {fontSize: "13px", margin: "4px 0 6px"}}, "Backup and restore"),
    h("p", {className: "ol-hint"}, "Your saved logins stay through SaralForce updates (you just enter your PIN again). ",
      "They are removed if SaralForce is uninstalled, so keep a backup to restore them, or to move them to another computer."),
    h("div", {className: "ol-actions"},
      h("button", {type: "button", className: "ol-btn", onClick: exportBackup}, "Export backup"),
      h("button", {type: "button", className: "ol-btn", onClick: () => fileRef.current && fileRef.current.click()}, "Import backup…"),
      h("input", {ref: fileRef, type: "file", accept: "application/json,.json", style: {display: "none"}, onChange: pickFile})),
    pending && h("form", {onSubmit: restore, style: {marginTop: "10px"}},
      h("p", {className: "ol-hint"}, `Backup with ${pending.orgs.length} login${pending.orgs.length === 1 ? "" : "s"}. Enter the PIN that was set when it was made.`),
      h("div", {className: "ol-pw"},
        h("input", {className: "ol-input", type: "password", autoFocus: true, autoComplete: "off", placeholder: "Backup PIN",
          "aria-label": "Backup PIN", value: pin, onChange: ev => setPin(ev.target.value)}),
        h("button", {type: "submit", className: "ol-btn ol-btn-primary", disabled: !pin}, "Restore"),
        h("button", {type: "button", className: "ol-btn", onClick: () => setPending(null)}, "Cancel"))),
    msg && h("p", {className: "ol-hint", role: "status", style: {marginTop: "8px"}}, msg),
    error && h("p", {className: "ol-error", role: "alert", style: {marginTop: "8px"}}, error));
}
