// Runs in the page (main world) on Salesforce login hosts only, before the
// page's own scripts. While SaralForce is filling in a saved login, a passkey
// request (WebAuthn navigator.credentials.get) is declined with the same error
// as pressing Cancel, so Salesforce shows the password step instead of the
// browser's passkey dialog. Logins you do yourself are untouched.
//
// SaralForce marks its login with window.name = "sfoc-autologin" (kept across
// the username → password page) and data-sfoc-autologin="1" on <html>.
// Keep in sync with shouldDeclinePasskey in core/org-vault.js.
(function() {
  "use strict";
  const MARK = "sfoc-autologin";
  const creds = navigator.credentials;
  if (!creds || typeof creds.get !== "function") return;
  const original = creds.get.bind(creds);

  const marked = () => window.name === MARK ||
    (document.documentElement && document.documentElement.getAttribute("data-sfoc-autologin") === "1");

  // On the first login page the mark arrives a moment after load; wait briefly.
  async function markedSoon(ms) {
    const end = Date.now() + ms;
    while (!marked() && Date.now() < end) await new Promise(r => setTimeout(r, 50));
    return marked();
  }

  creds.get = async function get(options) {
    if (!(options && options.publicKey)) return original(options);
    if (marked() || await markedSoon(1500)) {
      throw new DOMException("The operation either timed out or was not allowed.", "NotAllowedError");
    }
    return original(options);
  };
})();
