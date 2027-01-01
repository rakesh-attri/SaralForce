// Asks for the Org Logins PIN where it is needed: to open encrypted record
// data, or to set a PIN before the first backup. Same look as confirmDialog.
import {MIN_PIN, MIN_UNLOCK_PIN, pinError} from "../core/org-vault.js";
import {LOCKED} from "../core/data-lock.js";
import {ensureStyle} from "./confirm.js";
import {sendOrgLogins} from "./org-logins-ui.js";

const h = React.createElement;

function PinModal({setup, title, message, onClose}) {
  const [pin, setPin] = React.useState("");
  const [again, setAgain] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => { if (ref.current) ref.current.focus(); }, []);
  const submit = async e => {
    e.preventDefault();
    const problem = pinError(pin, setup ? MIN_PIN : MIN_UNLOCK_PIN) || (setup && pin !== again ? "The two PINs do not match." : "");
    if (problem) { setError(problem); return; }
    setBusy(true);
    setError("");
    const res = await sendOrgLogins(setup ? "orgVaultSetup" : "orgVaultUnlock", {pin});
    if (res.ok) { onClose(true); return; }
    setBusy(false);
    setError(res.error || "That did not work.");
  };
  const box = (label, value, set, first) => h("label", {style: {display: "block", fontSize: "13px", margin: "6px 0"}}, label,
    h("input", {ref: first ? ref : undefined, type: "password", autoComplete: "off", value, onChange: e => set(e.target.value),
      style: {display: "block", width: "100%", boxSizing: "border-box", marginTop: "4px", padding: "7px 9px", font: "inherit", borderRadius: "6px", border: "1px solid #c9ced8"}}));
  return h("div", {className: "sf-confirm-overlay", onMouseDown: e => { if (e.target === e.currentTarget) onClose(false); }},
    h("form", {className: "sf-confirm-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "sf-pin-title", onSubmit: submit, "data-testid": "pin-dialog",
      onKeyDown: e => { e.stopPropagation(); if (e.key === "Escape") onClose(false); }},
      h("h2", {id: "sf-pin-title", className: "sf-confirm-title"}, title),
      h("p", {className: "sf-confirm-message"}, message),
      box(setup ? "New PIN" : "PIN", pin, setPin, true),
      setup && box("Repeat PIN", again, setAgain),
      error && h("p", {role: "alert", style: {color: "var(--sfc-danger)", fontSize: "13px", margin: "6px 0"}}, error),
      h("div", {className: "sf-confirm-actions", style: {marginTop: "14px"}},
        h("button", {type: "button", className: "sf-confirm-btn", onClick: () => onClose(false)}, "Cancel"),
        h("button", {type: "submit", className: "sf-confirm-btn sf-confirm-btn-primary", disabled: busy}, busy ? "Working…" : setup ? "Set PIN" : "Unlock"))));
}

// → true once it is unlocked (or set), false when the user cancelled.
export function askPin({setup = false, title, message}) {
  ensureStyle();
  const container = document.createElement("div");
  document.body.appendChild(container);
  const before = document.activeElement;
  const root = ReactDOM.createRoot(container);
  return new Promise(resolve => {
    const onClose = ok => {
      root.unmount();
      container.remove();
      if (before && typeof before.focus === "function" && document.contains(before)) before.focus();
      resolve(ok);
    };
    root.render(h(PinModal, {setup, title, message, onClose}));
  });
}

// Runs f; when it needs the PIN, asks for it and runs f once more.
// → f's result, or undefined when the user cancelled.
export async function withPin(f, message) {
  try {
    return await f();
  } catch (e) {
    if (!e || e.code !== LOCKED) throw e;
    if (!await askPin({title: "Enter your PIN", message})) return undefined;
    return f();
  }
}

// Before the first backup: makes sure there is a PIN to encrypt it with.
// → false when the user cancelled.
export async function needPinToStore(info, what) {
  if (info.kind === "pin") return true;
  return info.setUp
    ? askPin({title: "Enter your PIN once", message: `${what} is encrypted with your Org Logins PIN. SaralForce needs it once to set that up; later backups won't ask.`})
    : askPin({setup: true, title: "Set a PIN first", message: `${what} can hold customer data, so it is encrypted with a PIN (at least ${MIN_PIN} characters). You need it to restore or download the backup; it also protects Org Logins.\n\nA forgotten PIN can't be recovered: the backup would be lost.`});
}
