// "Save / Update login?" prompt: shown in an iframe after you sign in on a
// Salesforce login page, like a browser password manager. The password stays
// in the service worker; this page only sees the username.
import {MIN_PIN, pinError} from "./core/org-vault.js";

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

function close() {
  window.parent.postMessage({type: "sfoc-close-org-save"}, "*");
}

function App() {
  const [info, setInfo] = React.useState(null);
  const [name, setName] = React.useState("");
  const [pin, setPin] = React.useState("");
  const [pin2, setPin2] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    send("orgCaptureInfo").then(res => {
      if (!res.ok) { close(); return; }
      setInfo(res);
      setName(res.suggestedName || "");
    });
  }, []);

  async function save(e) {
    e.preventDefault();
    setError("");
    if (!info.setUp) {
      const err = pinError(pin) || (pin !== pin2 ? "The two PINs do not match." : null);
      if (err) return setError(err);
    } else if (!info.unlocked && !pin) {
      return setError("Enter your SaralForce PIN.");
    }
    setBusy(true);
    const res = await send("orgCaptureSave", {name, pin});
    setBusy(false);
    if (!res.ok) return setError(res.error || "Could not save.");
    setDone(true);
    setTimeout(close, 1200);
  }

  async function later(kind) {
    await send(kind);
    close();
  }

  if (!info) return null;
  const update = info.kind === "update";
  if (done) {
    return h("div", {className: "ol"}, h("div", {className: "ol-body"},
      h("p", {className: "ol-title", style: {margin: "8px 0"}}, update ? "Password updated" : "Login saved"),
      h("p", {className: "ol-hint"}, "Use it from the SaralForce launcher on any Salesforce login page.")));
  }

  return h("form", {className: "ol", onSubmit: save},
    h("div", {className: "ol-head"},
      h("div", null,
        h("div", {className: "ol-title"}, update ? "Update saved password?" : "Save this login?"),
        h("div", {className: "ol-sub"}, "SaralForce Org Logins")),
      h("button", {type: "button", className: "ol-icon-btn", title: "Not now", "aria-label": "Close", onClick: () => later("orgCaptureDismiss")}, "×")),
    h("div", {className: "ol-body"},
      h("p", {className: "ol-hint"},
        h("b", null, info.username), " · ", info.envLabel, info.env === "custom" ? ` (${info.host})` : "",
        update ? h(React.Fragment, null, h("br"), "Saved as ", h("b", null, info.orgName), " with a different password.") : null),
      !update && h("label", {className: "ol-field"}, h("span", null, "Org name"),
        h("input", {className: "ol-input", maxLength: 40, value: name, onChange: e => setName(e.target.value)})),
      !info.setUp && h(React.Fragment, null,
        h("p", {className: "ol-hint"}, `Set a master PIN (at least ${MIN_PIN} characters) to encrypt your saved passwords.`),
        h("div", {className: "ol-pw"},
          h("input", {className: "ol-input", type: "password", autoComplete: "off", placeholder: "New PIN", "aria-label": "New PIN", value: pin, onChange: e => setPin(e.target.value)}),
          h("input", {className: "ol-input", type: "password", autoComplete: "off", placeholder: "Repeat PIN", "aria-label": "Repeat PIN", value: pin2, onChange: e => setPin2(e.target.value)}))),
      info.setUp && !info.unlocked && h("label", {className: "ol-field"}, h("span", null, "SaralForce PIN"),
        h("input", {className: "ol-input", type: "password", autoComplete: "off", value: pin, onChange: e => setPin(e.target.value)})),
      error && h("p", {className: "ol-error", role: "alert", style: {marginTop: "8px"}}, error)),
    h("div", {className: "ol-foot"},
      h("button", {type: "button", className: "ol-btn ol-btn-link", onClick: () => later("orgCaptureNever")}, update ? "Never for this user" : "Never"),
      h("span", {style: {flex: 1}}),
      h("button", {type: "button", className: "ol-btn", onClick: () => later("orgCaptureDismiss")}, "Not now"),
      h("button", {type: "submit", className: "ol-btn ol-btn-primary", disabled: busy}, busy ? "Saving…" : update ? "Update" : "Save")));
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
