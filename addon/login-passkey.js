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
  const marked = () => window.name === MARK ||
    (document.documentElement && document.documentElement.getAttribute("data-sfoc-autologin") === "1");

  // button.js asks for a click on "Log in with a password": a "javascript:"
  // link only works when clicked from the page's own world.
  document.addEventListener("sfoc-login-click", e => {
    const el = e.composedPath()[0];
    if (!marked() || !(el instanceof HTMLElement)) return;
    e.preventDefault();
    el.click();
  });

  const creds = navigator.credentials;
  if (!creds || typeof creds.get !== "function") return;
  const original = creds.get.bind(creds);

  // The mark arrives a moment after the page loads; wait briefly, but only
  // then: a passkey you ask for later goes straight to the browser.
  const loadedAt = performance.now();
  async function markedSoon(ms) {
    const end = Date.now() + ms;
    while (!marked() && Date.now() < end) await new Promise(r => setTimeout(r, 50));
    return marked();
  }

  creds.get = async function get(options) {
    if (!(options && options.publicKey)) return original(options);
    if (marked() || (performance.now() - loadedAt < 5000 && await markedSoon(1500))) {
      throw new DOMException("The operation either timed out or was not allowed.", "NotAllowedError");
    }
    return original(options);
  };
})();
