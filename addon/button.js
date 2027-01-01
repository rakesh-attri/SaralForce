(function() {
  "use strict";

  // Keep in sync with defaultApiVersion in inspector.js (checked by
  // test/unit/api-version.test.js). A content script cannot import modules.
  const API_VERSION = "68.0";

  // Messages to the panel iframe go only to the extension's own origin.
  const PANEL_ORIGIN = new URL(chrome.runtime.getURL(""), location.href).origin;

  let sfHost = null;
  let sidebarOpen = false;
  let sidebarContainer = null;
  let opening = false;     // getSession in flight for openSidebar
  let closeTimer = null;   // removes the sidebar after its slide-out

  // Host-page boot id: bumped once per host document load (top frame only)
  // and passed to the panel iframe. The panel stamps its minimize snapshot
  // with it and ignores snapshots from an older boot — so a host-page
  // reload always reopens on a fresh page instead of the pre-reload one.
  let hostBoot = null;
  if (window.top === window) {
    try {
      const n = parseInt(sessionStorage.getItem("sfoc_host_boot") || "0", 10) || 0;
      hostBoot = n + 1;
      sessionStorage.setItem("sfoc_host_boot", String(hostBoot));
    } catch (e) { hostBoot = null; }
  }

  function getHostFromUrl(url) {
    try {
      return new URL(url).hostname;
    } catch (e) {
      return null;
    }
  }

  // After the extension is updated or reloaded, content scripts in tabs that
  // were already open are orphaned: chrome.runtime.id is gone and sendMessage
  // throws. cb(response, failed): failed means the extension did not answer.
  const RELOAD_HINT = "SaralForce was updated or reloaded. Reload this page to keep using it.";

  function sendToExtension(msg, cb) {
    try {
      if (!chrome.runtime || !chrome.runtime.id) throw new Error("Extension context invalidated");
      chrome.runtime.sendMessage(msg, (response) => {
        const failed = !!chrome.runtime.lastError;
        if (cb) cb(response, failed);
      });
    } catch (e) {
      if (cb) cb(undefined, true);
    }
  }

  function init() {
    // One launcher per tab: Salesforce embeds same-site iframes (classic Setup
    // pages, Visualforce) that would each get their own button and sidebar.
    if (window.top !== window) return;
    if (document.getElementById("sf-object-creator-sidebar-host")) return;

    const currentUrl = window.location.href;
    sfHost = getHostFromUrl(currentUrl);

    if (!sfHost) return;

    fillPendingLogin();
    watchLoginForm();
    checkSaveOffer();

    sendToExtension({message: "getSfHost", url: currentUrl}, (response) => {
      if (response) {
        sfHost = response;
        createButton();
      }
    });
  }

  function createButton() {
    if (document.getElementById("sf-object-creator-btn")) return;

    const btn = document.createElement("div");
    btn.id = "sf-object-creator-btn";
    btn.style.cssText = `
      position: fixed;
      z-index: 2147483647;
      touch-action: none;
      user-select: none;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #032d60;
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 16px;
      font-weight: bold;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25);
      transition: all 0.2s ease;
      font-family: 'Salesforce Sans', Arial, sans-serif;
      opacity: 0.6;
    `;
    btn.innerHTML = `<svg width="26" height="26" viewBox="0 0 128 128" aria-hidden="true"><defs><linearGradient id="sfbTile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c2452"/><stop offset="1" stop-color="#0a0f26"/></linearGradient><linearGradient id="sfbCloud" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#ffd36e"/><stop offset="0.5" stop-color="#ff9a1f"/><stop offset="1" stop-color="#f05a0e"/></linearGradient><radialGradient id="sfbHalo" cx="0.5" cy="0.55" r="0.5"><stop offset="0" stop-color="#ff9a1f" stop-opacity="0.45"/><stop offset="1" stop-color="#ff9a1f" stop-opacity="0"/></radialGradient></defs><rect x="2" y="2" width="124" height="124" rx="28" fill="url(#sfbTile)"/><rect x="2.5" y="2.5" width="123" height="123" rx="27.5" fill="none" stroke="#ffffff" stroke-opacity="0.08"/><circle cx="64" cy="70" r="54" fill="url(#sfbHalo)"/><g transform="translate(0 -4)"><path d="M36 98 H94 A19 19 0 0 0 97.5 60.4 A30 30 0 0 0 40.6 56.6 A21 21 0 0 0 36 98 Z" fill="url(#sfbCloud)"/><path d="M43 64 A16 16 0 0 1 57 50" fill="none" stroke="#fff6dc" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke="#141a3c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M51 69 L41 78.5 L51 88"/><path d="M71 64 L61 93"/><path d="M81 69 L91 78.5 L81 88"/></g></g><path d="M101 14 Q103 25 112 27 Q103 29 101 40 Q99 29 90 27 Q99 25 101 14 Z" fill="#fff3c4"/></svg>`;
    btn.title = "SaralForce: click to open, drag to move, right-click to put it back";

    btn.addEventListener("mouseenter", () => {
      btn.style.opacity = "1";
      btn.style.transform = "scale(1.05)";
    });

    btn.addEventListener("mouseleave", () => {
      if (!sidebarOpen && !dragging) {
        btn.style.opacity = "0.6";
      }
      btn.style.transform = "scale(1)";
    });

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Only a real click opens the panel: a page script's btn.click() does not.
      if (!e.isTrusted) return;
      // The click that ends a drag only moves the button.
      if (justDragged) { justDragged = false; return; }
      toggleSidebar();
    });

    makeLauncherDraggable(btn);
    applyLauncherPos(btn, null);
    document.body.appendChild(btn);
    loadLauncherPos((pos) => {
      launcherPos = pos;
      applyLauncherPos(btn, pos);
      maybeShowLauncherTip(btn);
    });
  }

  // ─── Moving the launcher ───────────────────────────────────────────
  // Drag it anywhere (it may cover something on the page); right-click puts
  // it back. Saved for every Salesforce tab as a share of the free space, so
  // it lands in about the same place on another screen size.
  const LAUNCHER_POS_KEY = "sfoc_launcher_pos";
  const LAUNCHER_SIZE = 42;
  const LAUNCHER_MARGIN = 8;
  const DRAG_THRESHOLD = 4;
  let launcherPos = null; // {x, y} in 0..1, null = default spot
  let dragging = false;
  let justDragged = false;

  function freeSpace() {
    return {w: Math.max(1, window.innerWidth - LAUNCHER_SIZE), h: Math.max(1, window.innerHeight - LAUNCHER_SIZE)};
  }

  function clampPx(left, top) {
    const {w, h} = freeSpace();
    return {
      left: Math.min(Math.max(LAUNCHER_MARGIN, left), Math.max(LAUNCHER_MARGIN, w - LAUNCHER_MARGIN)),
      top: Math.min(Math.max(LAUNCHER_MARGIN, top), Math.max(LAUNCHER_MARGIN, h - LAUNCHER_MARGIN))
    };
  }

  // Default: 10px from the right edge, a little above the middle.
  function defaultPx() {
    return clampPx(window.innerWidth - 10 - LAUNCHER_SIZE, window.innerHeight / 2 - 144 - LAUNCHER_SIZE / 2);
  }

  function applyLauncherPos(btn, pos) {
    const {w, h} = freeSpace();
    const p = pos ? clampPx(pos.x * w, pos.y * h) : defaultPx();
    btn.style.left = p.left + "px";
    btn.style.top = p.top + "px";
  }

  function loadLauncherPos(cb) {
    try {
      chrome.storage.local.get(LAUNCHER_POS_KEY, (items) => {
        void chrome.runtime.lastError;
        const p = items && items[LAUNCHER_POS_KEY];
        cb(p && Number.isFinite(p.x) && Number.isFinite(p.y) ? p : null);
      });
    } catch (e) {
      cb(null);
    }
  }

  function saveLauncherPos(pos) {
    try {
      if (pos) chrome.storage.local.set({[LAUNCHER_POS_KEY]: pos});
      else chrome.storage.local.remove(LAUNCHER_POS_KEY);
    } catch (e) { /* extension reloaded: keep it for this page only */ }
  }

  function makeLauncherDraggable(btn) {
    let start = null;
    // Move / up are followed on the whole window from the press on: a quick
    // drag leaves the 42px button before the first move event arrives.
    const move = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
        dragging = true;
        btn.style.cursor = "grabbing";
        btn.style.opacity = "1";
        btn.style.transition = "opacity 0.2s ease, transform 0.2s ease";
        if (launcherTip) dismissLauncherTip();
      }
      e.preventDefault();
      const p = clampPx(start.left + dx, start.top + dy);
      btn.style.left = p.left + "px";
      btn.style.top = p.top + "px";
    };
    const end = (e) => {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", end, true);
      if (!dragging) return;
      dragging = false;
      justDragged = true;
      // The page under the drop point must not get this click.
      const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      window.addEventListener("click", eat, {capture: true, once: true});
      setTimeout(() => window.removeEventListener("click", eat, true), 300);
      btn.style.cursor = "pointer";
      btn.style.transition = "all 0.2s ease";
      if (!sidebarOpen && !btn.matches(":hover")) btn.style.opacity = "0.6";
      const {w, h} = freeSpace();
      const r = btn.getBoundingClientRect();
      launcherPos = {x: +(r.left / w).toFixed(4), y: +(r.top / h).toFixed(4)};
      saveLauncherPos(launcherPos);
      // Some browsers send no click after a captured drag: don't eat the next real one.
      setTimeout(() => { justDragged = false; }, 300);
    };
    btn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      const r = btn.getBoundingClientRect();
      start = {x: e.clientX, y: e.clientY, left: r.left, top: r.top, id: e.pointerId};
      justDragged = false;
      e.preventDefault(); // no text selection while dragging
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", end, true);
      window.addEventListener("pointercancel", end, true);
    });
    // Right-click: back to the default spot (a double-click would also open
    // and close the sidebar).
    btn.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      launcherPos = null;
      saveLauncherPos(null);
      applyLauncherPos(btn, null);
    });
    window.addEventListener("resize", () => {
      if (btn.isConnected && !dragging) applyLauncherPos(btn, launcherPos);
    });
  }

  // ─── First-run tip next to the launcher ────────────────────────────
  // Shown once per browser profile, top frame only, inside a Shadow DOM so
  // the Salesforce page's CSS can't touch it.
  const LAUNCHER_TIP_KEY = "sfoc_launcher_tip_seen";
  let launcherTip = null;

  function launcherTipSeen(cb) {
    try {
      chrome.storage.local.get(LAUNCHER_TIP_KEY, (items) => {
        void chrome.runtime.lastError;
        cb(!!(items && items[LAUNCHER_TIP_KEY]));
      });
    } catch (e) {
      cb(true); // storage unavailable: never nag
    }
  }

  function dismissLauncherTip() {
    if (launcherTip) {
      launcherTip.remove();
      launcherTip = null;
    }
    try { chrome.storage.local.set({[LAUNCHER_TIP_KEY]: true}); } catch (e) { /* ignore */ }
  }

  function maybeShowLauncherTip(btn) {
    if (window.top !== window) return;
    launcherTipSeen((seen) => {
      if (seen || launcherTip || sidebarOpen || !btn.isConnected) return;
      const host = document.createElement("div");
      host.id = "sf-object-creator-tip";
      const r = btn.getBoundingClientRect();
      // Beside the button, on whichever side has room for the 260px card.
      const side = r.left < 290 ? `left:${r.right + 12}px` : `right:${Math.max(8, window.innerWidth - r.left + 12)}px`;
      host.style.cssText = `position:fixed;z-index:2147483647;top:${Math.max(8, Math.min(window.innerHeight - 140, r.top + r.height / 2 - 52))}px;${side};`;
      const shadow = host.attachShadow({mode: "open"});
      const style = document.createElement("style");
      style.textContent = `
        .tip{box-sizing:border-box;width:260px;padding:12px 14px;background:#fff;color:#181818;border:1px solid #d8dde6;
          border-radius:8px;box-shadow:0 12px 32px rgba(0,0,0,.28);font:13px/1.45 "Salesforce Sans",Arial,sans-serif}
        .t{margin:0 0 4px;font-weight:700;font-size:14px}
        .b{margin:0 0 10px;color:#444b57}
        kbd{font:inherit;font-size:12px;padding:0 4px;border:1px solid #d8dde6;border-radius:3px;background:#f3f3f3}
        .row{display:flex;justify-content:flex-end}
        button{font:inherit;font-size:12px;font-weight:600;cursor:pointer;padding:5px 12px;border-radius:4px;
          border:1px solid #0176d3;background:#0176d3;color:#fff}
        button:focus-visible{outline:2px solid #1b96ff;outline-offset:2px}`;
      const tip = document.createElement("div");
      tip.className = "tip";
      tip.setAttribute("role", "dialog");
      tip.setAttribute("aria-label", "SaralForce tip");
      const title = document.createElement("p");
      title.className = "t";
      title.textContent = "SaralForce is here";
      const body = document.createElement("p");
      body.className = "b";
      body.append("Click this button to open your Salesforce toolkit, or press ");
      const kbd = document.createElement("kbd");
      kbd.textContent = "Ctrl+Shift+S";
      body.append(kbd, ".");
      const row = document.createElement("div");
      row.className = "row";
      const ok = document.createElement("button");
      ok.type = "button";
      ok.textContent = "Got it";
      ok.addEventListener("click", dismissLauncherTip);
      row.append(ok);
      tip.append(title, body, row);
      shadow.append(style, tip);
      document.body.appendChild(host);
      launcherTip = host;
    });
  }

  // ─── Org Logins (Salesforce login pages only) ──────────────────────
  // login.salesforce.com, test.salesforce.com or any My Domain (including
  // .sandbox., .develop., .scratch. …). Keep in sync with LOGIN_HOST in
  // core/org-vault.js (a content script cannot import it).
  const LOGIN_HOST_RE = /^(login|test)\.salesforce\.com$|^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.my\.(salesforce\.com|salesforce\.mil|sfcrmproducts\.cn)$/;

  function onLoginHost() {
    return LOGIN_HOST_RE.test(location.hostname.toLowerCase());
  }

  // The login page is served at "/" (or a login path); a signed-in Classic
  // page on the same My Domain host never is. Keep in sync with isLoginPath in
  // core/org-vault.js.
  function onLoginPath() {
    if (/^(login|test)\.salesforce\.com$/.test(location.hostname)) return !location.pathname.startsWith("/_ui/");
    return /^\/(?:$|(?:login|identitylogin)(?:[./]|$)|secur\/login)/i.test(location.pathname);
  }

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.display !== "none";
  }

  function buttonLabel(b) {
    return (b.textContent || b.value || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
  }

  // The login fields of both the classic form (#username, #password, #Login)
  // and the newer two-step page that Salesforce renders with components
  // (fields inside shadow roots, username first and password on a second step).
  function findLoginFields() {
    if (!document.body) return {};
    const els = deepElements(document.body);
    const inputs = els.filter(el => el.tagName === "INPUT" && !el.disabled && !el.readOnly && isVisible(el));
    const password = inputs.find(el => el.type === "password") || null;
    const username = inputs.find(el => !/^(password|hidden|checkbox|radio|submit|button)$/i.test(el.type) &&
      (/username/i.test(el.autocomplete || "") || el.type === "email" ||
       /user|email|login|identifier/i.test((el.name || "") + " " + (el.id || "")))) || null;
    const buttons = els.filter(el => (el.tagName === "BUTTON" || (el.tagName === "INPUT" && /^(submit|button)$/i.test(el.type))) &&
      !el.disabled && isVisible(el));
    const classic = document.getElementById("Login");
    const submit = (classic && isVisible(classic) ? classic : null) ||
      buttons.find(b => /^(log ?in|login|next|continue|sign in|log in to [a-z ]+)$/i.test(buttonLabel(b))) ||
      buttons.find(b => b.type === "submit" && !/forgot|cancel|back|sso|custom domain/i.test(buttonLabel(b))) || null;
    const otherUser = buttons.find(b => /different user ?name|another (account|user)|use a different|log in with a different/i.test(buttonLabel(b))) || null;
    // A passkey-first step: links or buttons that switch to the password.
    const passwordWay = els.find(el => (el.tagName === "A" || el.tagName === "BUTTON" || el.getAttribute("role") === "button") &&
      isVisible(el) && /use (your )?password|log ?in with (a |your )?password|password instead|other (options|ways)|try another way|sign in another way/i.test(buttonLabel(el))) || null;
    return {username, password, submit, otherUser, passwordWay};
  }

  // On a Salesforce login URL in the top frame, whether or not login fields are
  // showing. The "Welcome back!" account chooser is a login page with no fields,
  // so the SaralForce icon must open Org Logins there, not the sidebar.
  function onLoginUrl() {
    return window.top === window && onLoginHost() && onLoginPath();
  }

  // Set a value the way typing does, so the page's own scripts see it.
  function setFieldValue(el, value) {
    el.focus();
    const desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
    if (desc && desc.set) desc.set.call(el, value); else el.value = value;
    el.dispatchEvent(new Event("input", {bubbles: true, composed: true}));
    el.dispatchEvent(new Event("change", {bubbles: true, composed: true}));
    // Some pages only enable their button after a key is seen.
    el.dispatchEvent(new KeyboardEvent("keydown", {bubbles: true, composed: true, key: "Unidentified"}));
    el.dispatchEvent(new KeyboardEvent("keyup", {bubbles: true, composed: true, key: "Unidentified"}));
    el.dispatchEvent(new FocusEvent("blur", {composed: true}));
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));

  let orgLoginsEl = null;

  function closeOrgLogins() {
    if (orgLoginsEl) orgLoginsEl.remove();
    orgLoginsEl = null;
  }

  function toggleOrgLogins() {
    if (orgLoginsEl) { closeOrgLogins(); return; }
    if (launcherTip) dismissLauncherTip();
    const wrap = document.createElement("div");
    wrap.id = "sfoc-org-logins-host";
    wrap.style.cssText = `
      position: fixed;
      top: 16px;
      right: 16px;
      width: 360px;
      height: min(520px, calc(100vh - 32px));
      z-index: 2147483646;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      background: #0B0F19;
    `;
    const iframe = document.createElement("iframe");
    iframe.id = "sfoc-org-logins-iframe";
    iframe.title = "SaralForce Org Logins";
    iframe.style.cssText = "border:0;width:100%;height:100%;display:block;";
    iframe.src = chrome.runtime.getURL("org-logins.html");
    wrap.appendChild(iframe);
    document.body.appendChild(wrap);
    orgLoginsEl = wrap;
  }

  // A saved login started from the popup or panel: the worker hands the
  // credentials only to this tab's top frame on the org's own login host.
  // Works for the one-step form and the two-step (username, then password)
  // page; the worker forgets them once the password has been submitted.
  function fillPendingLogin() {
    if (window.top !== window || !onLoginHost()) return;
    sendToExtension({message: "orgLoginPending"}, (creds) => {
      if (creds && creds.guide) {
        autoFilledLogin = true;
        markAutoLogin(true);
        showLoginLoader(creds.orgName, creds.host);
        switchToPassword();
        return;
      }
      if (creds && creds.sent) {
        // That check is the user's: only explain it, touch nothing.
        showLoginNote(creds.orgName ? `Password sent to ${creds.orgName}` : "Password sent",
          "This org also asks for a passkey or code. Complete it here. While you stay signed in, SaralForce opens this org without logging in again.",
          "Why can't this be skipped?");
      } else if (creds && creds.signedIn) {
        showLoginNote("Already signed in as another user",
          `SaralForce did not log in as ${creds.username}. Log out of this org, then pick ${creds.orgName || "it"} again.`);
        return;
      }
      if (!creds || !creds.username || !creds.password) {
        // No SaralForce login for this page: never leave passkeys blocked.
        if (window.name === AUTOLOGIN_MARK) markAutoLogin(false);
        return;
      }
      autoFilledLogin = true; // our own login: no "Save this login?" for it
      markAutoLogin(true);
      showLoginLoader(creds.orgName, creds.host || location.hostname);
      runAutoLogin(creds);
    });
  }

  let loginCancelled = false;

  // Tells login-passkey.js (page world) to decline passkey prompts while
  // SaralForce logs in. window.name survives the username → password page.
  const AUTOLOGIN_MARK = "sfoc-autologin";
  function markAutoLogin(on) {
    try {
      if (on) {
        window.name = AUTOLOGIN_MARK;
        document.documentElement.setAttribute("data-sfoc-autologin", "1");
      } else {
        if (window.name === AUTOLOGIN_MARK) window.name = "";
        document.documentElement.removeAttribute("data-sfoc-autologin");
      }
    } catch (e) { /* ignore */ }
  }

  // → true once the worker has forgotten the credentials.
  // submitted: {orgName} when the password is about to go in, so a passkey page
  // that follows can be explained.
  function endAutoLogin(submitted) {
    markAutoLogin(false);
    return new Promise(resolve => {
      setTimeout(() => resolve(false), 3000);
      sendToExtension({message: "orgLoginPendingDone", submitted: !!submitted, orgName: submitted ? submitted.orgName : ""}, res => resolve(!!(res && res.ok)));
    });
  }

  // Click a page link or button. A "javascript:" link is blocked when a content
  // script clicks it, so login-passkey.js (page world) does the click; it
  // cancels the event to say it did.
  function clickInPage(el) {
    const unhandled = el.dispatchEvent(new CustomEvent("sfoc-login-click", {bubbles: true, composed: true, cancelable: true}));
    if (unhandled) el.click();
  }

  // The org's passkey page (on its My Domain, so without credentials): press
  // "Log in with a password". The login goes on at the page that opens.
  async function switchToPassword() {
    setLoaderStep("Switching to password…");
    const deadline = Date.now() + 10000;
    let clicked = false;
    while (Date.now() < deadline && !loginCancelled) {
      const way = clicked ? null : findLoginFields().passwordWay;
      if (way) {
        clickInPage(way);
        clicked = true;
      }
      await sleep(300);
    }
    if (loginCancelled) return;
    endAutoLogin();
    loaderFailed("Continue on this page.");
  }

  // A submit button that is still disabled right after filling: give the
  // page a moment, then submit the form itself.
  async function submitLogin(field) {
    const end = Date.now() + 2000;
    let g = findLoginFields();
    while (!g.submit && Date.now() < end) {
      await sleep(200);
      g = findLoginFields();
    }
    if (g.submit) { g.submit.click(); return; }
    const form = field.form || document.getElementById("login_form");
    if (form) form.requestSubmit();
  }

  // The message shown on the login page, or "".
  function loginErrorText() {
    const el = deepElements(document.body).find(e =>
      (e.id === "error" || (e.classList && (e.classList.contains("loginError") || e.classList.contains("error-message")))) &&
      isVisible(e) && (e.textContent || "").trim().length > 0);
    return el ? el.textContent.trim() : "";
  }

  async function runAutoLogin(creds) {
    const deadline = Date.now() + 20000;
    const startedAt = Date.now();
    let usernameSent = false;
    let pickerClicked = false;
    let passwordWayClicked = false;
    let hintShown = false;
    const rejected = "Salesforce didn't accept the login. Check the message on the page.";
    // The page can open with a message already on it ("Please enter your
    // password"), so only one that appears after we submit is an answer.
    let errorBefore = "";
    const newError = () => { const text = loginErrorText(); return !!text && text !== errorBefore; };
    while (Date.now() < deadline && !loginCancelled) {
      const f = findLoginFields();
      if (!f.password && usernameSent && newError()) {
        endAutoLogin();
        loaderFailed(rejected);
        return;
      }
      if (f.password) {
        setLoaderStep("Entering password…");
        if (f.username && f.username.value !== creds.username) setFieldValue(f.username, creds.username);
        setFieldValue(f.password, creds.password);
        await sleep(200);
        if (loginCancelled) return;
        // Forget the credentials before submitting: a wrong password is then
        // never sent twice, which could lock the account.
        const forgotten = await endAutoLogin({orgName: creds.orgName});
        if (loginCancelled) return;
        if (!forgotten) {
          loaderFailed("Something went wrong before logging in. Press Log In on the page, or try again.");
          return;
        }
        setLoaderStep("Opening your org…");
        errorBefore = loginErrorText();
        await submitLogin(f.password);
        // The page normally leaves now. Still here after a while: say so.
        const waitUntil = Date.now() + 15000;
        while (Date.now() < waitUntil && !loginCancelled) {
          await sleep(500);
          if (newError()) break;
        }
        if (!loginCancelled) loaderFailed(loginErrorText() ? rejected : "Couldn't finish logging in. Check the page.");
        return;
      }
      if (f.username && !usernameSent) {
        setLoaderStep("Entering username…");
        setFieldValue(f.username, creds.username);
        await sleep(200);
        if (loginCancelled) return;
        errorBefore = loginErrorText();
        await submitLogin(f.username);
        usernameSent = true;
        setLoaderStep("Waiting for the password page…");
      } else if (!f.username && f.otherUser && !pickerClicked) {
        // "Remembered users" list: switch to typing a username.
        clickInPage(f.otherUser);
        pickerClicked = true;
      } else if (f.passwordWay && !passwordWayClicked) {
        // Passkey-first step: pick the password instead.
        clickInPage(f.passwordWay);
        passwordWayClicked = true;
      }
      if (!hintShown && Date.now() - startedAt > 5000 && !f.password && (usernameSent || !f.username)) {
        setLoaderStep("If your browser asks for a passkey, choose Cancel — SaralForce will use your saved password.");
        hintShown = true;
      }
      await sleep(300);
    }
    if (!loginCancelled) {
      endAutoLogin();
      loaderFailed("Couldn't finish logging in. Check the page.");
    }
  }

  // ─── "Signing you in…" card ────────────────────────────────────────
  // Centered over the login page while SaralForce logs in. Built in a closed
  // shadow root so neither the page nor its styles can reach it. To use a
  // different mascot, change LOADER_MASCOT (and its manifest entry).
  const LOADER_MASCOT = "mascot-mini.webp";
  let loaderHost = null;
  let loaderRoot = null;

  const LOADER_CSS = `
    :host { all: initial; }
    .bk { position: fixed; inset: 0; z-index: 2147483647; display: flex; align-items: center; justify-content: center;
      background: rgba(11,15,25,.45); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
      font-family: "Salesforce Sans", system-ui, -apple-system, "Segoe UI", Arial, sans-serif; animation: fade .2s ease-out; }
    .card { position: relative; width: min(440px, calc(100vw - 32px)); box-sizing: border-box; padding: 34px 34px 26px;
      background: #fff; color: #16203a; border-radius: 18px; overflow: hidden; text-align: center;
      box-shadow: 0 24px 60px rgba(0,0,0,.35), 0 0 0 1px rgba(255,255,255,.4); }
    .card::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 5px;
      background: linear-gradient(90deg, #ffd36e, #ff9a1f 55%, #f05a0e); }
    .medal { position: relative; width: 150px; height: 150px; margin: 0 auto 14px; }
    .ring1, .ring2 { position: absolute; border-radius: 50%; }
    .ring1 { inset: 12px; border: 2px solid rgba(255,154,31,.55); }
    .ring2 { inset: 22px; border: 1px solid rgba(255,154,31,.25); background: radial-gradient(circle, #fff7ea 0%, #fff 70%); }
    .img { position: absolute; inset: 33px; width: 84px; height: 84px; border-radius: 50%; object-fit: cover;
      background: #eef2fb; box-shadow: 0 4px 14px rgba(3,45,96,.18); }
    .stars { position: absolute; inset: 0; animation: spin 2.4s linear infinite; }
    .star { position: absolute; left: 50%; top: 50%; width: 20px; height: 20px; margin: -10px 0 0 -10px; }
    .star i { display: block; font-style: normal; font-size: 19px; line-height: 20px; text-align: center;
      background: linear-gradient(135deg, #ffd36e, #ff9a1f); -webkit-background-clip: text; background-clip: text; color: transparent;
      filter: drop-shadow(0 0 4px rgba(255,150,20,.9)); animation: twinkle 1.2s ease-in-out infinite; }
    .brand { font-size: 12px; letter-spacing: .32em; font-weight: 700; color: #0b5cab; margin-bottom: 6px; }
    .brand b { color: #f05a0e; }
    h1 { margin: 0; font-size: 26px; line-height: 1.2; font-weight: 700; color: #111a33; }
    .to { margin-top: 4px; font-size: 14px; color: #4b5670; min-height: 18px; }
    .pill { display: inline-block; margin-top: 14px; padding: 6px 16px; border-radius: 999px; background: #eef5fd;
      color: #0b4a8f; font: 13px/1.4 ui-monospace, SFMono-Regular, Consolas, monospace; max-width: 100%; overflow: hidden;
      text-overflow: ellipsis; white-space: nowrap; box-sizing: border-box; }
    .step { margin-top: 12px; font-size: 12.5px; color: #5c6478; min-height: 17px; }
    .bar { position: relative; height: 4px; margin: 16px 8px 0; border-radius: 4px; background: #e6edf5; overflow: hidden; }
    .bar::after { content: ""; position: absolute; top: 0; bottom: 0; width: 35%; border-radius: 4px;
      background: linear-gradient(90deg, transparent, #ff9a1f, transparent); animation: slide 1.4s ease-in-out infinite; }
    .act { margin-top: 14px; }
    button { all: unset; cursor: pointer; font-size: 12.5px; color: #0b5cab; padding: 4px 8px; border-radius: 6px; }
    button:hover, button:focus-visible { background: #eef5fd; }
    .failed h1 { font-size: 20px; }
    .failed .bar, .failed .stars { display: none; }
    .failed .step { color: #b3261e; font-weight: 600; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes twinkle { 0%, 100% { opacity: .5; transform: scale(.75); } 50% { opacity: 1; transform: scale(1.15); } }
    @keyframes slide { 0% { left: -35%; } 100% { left: 100%; } }
    @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
    @media (prefers-color-scheme: dark) {
      .card { background: #121a2e; color: #e8ebf3; box-shadow: 0 24px 60px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.08); }
      h1 { color: #f3f5fa; } .to, .step { color: #a3acc2; } .brand { color: #5aa7ff; }
      .ring2 { background: radial-gradient(circle, #1d2640 0%, #121a2e 70%); }
      .pill { background: #1b2742; color: #9cc8ff; } .bar { background: #222d47; }
      button { color: #5aa7ff; } button:hover, button:focus-visible { background: #1b2742; }
    }
    @media (prefers-reduced-motion: reduce) {
      .stars { animation: none; } .bar::after { animation: none; left: 32%; }
      .star i { animation-duration: 2.4s; }
    }
  `;

  function showLoginLoader(orgName, host) {
    if (loaderHost || !document.body) return;
    loaderHost = document.createElement("div");
    loaderHost.id = "sfoc-login-loader";
    loaderRoot = loaderHost.attachShadow({mode: "closed"});
    const style = document.createElement("style");
    style.textContent = LOADER_CSS;
    const bk = document.createElement("div");
    bk.className = "bk";
    bk.setAttribute("role", "dialog");
    bk.setAttribute("aria-live", "polite");
    bk.setAttribute("aria-label", "SaralForce is signing you in");
    const stars = Array.from({length: 8}, (_, i) =>
      `<span class="star" style="transform: rotate(${i * 45}deg) translateY(-66px)"><i style="animation-delay:${(i * 0.15).toFixed(2)}s">✦</i></span>`).join("");
    bk.innerHTML = `
      <div class="card">
        <div class="medal">
          <div class="ring1"></div><div class="ring2"></div>
          <img class="img" alt="">
          <div class="stars">${stars}</div>
        </div>
        <div class="brand">SARAL<b>FORCE</b></div>
        <h1>Signing you in…</h1>
        <div class="to"></div>
        <div class="pill"></div>
        <div class="step">Getting ready…</div>
        <div class="bar"></div>
        <div class="act"><button type="button">Cancel</button></div>
      </div>`;
    bk.querySelector(".img").src = chrome.runtime.getURL(LOADER_MASCOT);
    // Org name and host are text, never markup.
    bk.querySelector(".to").textContent = orgName ? `to ${orgName}` : "";
    bk.querySelector(".pill").textContent = host || "";
    bk.querySelector("button").addEventListener("click", () => {
      if (!bk.querySelector(".card").classList.contains("failed")) {
        loginCancelled = true;
        endAutoLogin();
      }
      removeLoader();
    });
    loaderRoot.append(style, bk);
    document.documentElement.appendChild(loaderHost);
  }

  // A small closable note in the corner of the page, for a login that needs
  // the user. more: label of a link to the Org Logins help in Options.
  function showLoginNote(title, text, more) {
    if (document.getElementById("sfoc-login-note")) return;
    const host = document.createElement("div");
    host.id = "sfoc-login-note";
    const root = host.attachShadow({mode: "closed"});
    root.innerHTML = `
      <style>
        :host { all: initial; }
        .n { position: fixed; top: 16px; right: 16px; z-index: 2147483646; width: min(320px, calc(100vw - 32px)); box-sizing: border-box;
          padding: 14px 16px; border-radius: 12px; background: #fff; color: #16203a; box-shadow: 0 8px 32px rgba(0,0,0,.25);
          border-left: 4px solid #ff9a1f; font: 13px/1.45 "Salesforce Sans", system-ui, "Segoe UI", Arial, sans-serif; }
        b { display: block; font-size: 14px; margin: 0 24px 4px 0; }
        button { all: unset; cursor: pointer; color: #0b5cab; border-radius: 6px; }
        button:focus-visible { outline: 2px solid #0b5cab; }
        .x { position: absolute; top: 8px; right: 10px; padding: 2px 6px; font-size: 16px; color: #5c6478; }
        .w { margin-top: 8px; }
        @media (prefers-color-scheme: dark) { .n { background: #121a2e; color: #e8ebf3; } button { color: #5aa7ff; } .x { color: #a3acc2; } }
      </style>
      <div class="n" role="status">
        <button type="button" class="x" aria-label="Close">×</button>
        <b></b>
        <span></span>
        <div><button type="button" class="w" hidden></button></div>
      </div>`;
    // Org name and username are text, never markup.
    root.querySelector("b").textContent = title;
    root.querySelector("span").textContent = text;
    root.querySelector(".x").addEventListener("click", () => host.remove());
    const link = root.querySelector(".w");
    link.textContent = more || "";
    link.style.display = more ? "" : "none";
    link.addEventListener("click", () => sendToExtension({message: "openOptions", section: "logins"}));
    document.documentElement.appendChild(host);
  }

  function setLoaderStep(text) {
    const el = loaderRoot && loaderRoot.querySelector(".step");
    if (el) el.textContent = text;
  }

  function loaderFailed(text) {
    if (!loaderRoot) return;
    loaderRoot.querySelector(".card").classList.add("failed");
    loaderRoot.querySelector("h1").textContent = "Couldn't finish";
    setLoaderStep(text);
    loaderRoot.querySelector("button").textContent = "Close";
  }

  function removeLoader() {
    if (loaderHost) loaderHost.remove();
    loaderHost = null;
    loaderRoot = null;
  }

  window.addEventListener("message", (event) => {
    if (!event.data) return;
    if (event.data.type === "sfoc-close-org-logins") {
      const ifr = document.getElementById("sfoc-org-logins-iframe");
      if (ifr && event.source === ifr.contentWindow && event.origin === PANEL_ORIGIN) closeOrgLogins();
    } else if (event.data.type === "sfoc-close-org-save") {
      const ifr = document.getElementById("sfoc-org-save-iframe");
      if (ifr && event.source === ifr.contentWindow && event.origin === PANEL_ORIGIN) ifr.parentElement.remove();
    }
  });

  // ─── "Save this login?" (password-manager style) ───────────────────
  // On a login page, a typed username + password is handed to the worker
  // when the form is submitted. Once the tab lands in the org, the worker
  // says whether to offer Save (new) or Update (changed password).
  let autoFilledLogin = false;

  function watchLoginForm() {
    if (window.top !== window || !onLoginHost()) return;
    const onAttempt = (e) => {
      if (autoFilledLogin || !e.isTrusted || !onLoginPath()) return;
      if (e.type === "keydown" && e.key !== "Enter") return;
      const f = findLoginFields();
      if (e.type === "click" && !(f.submit && e.composedPath().includes(f.submit))) return;
      const username = f.username ? (f.username.value || "").trim() : "";
      const password = f.password ? f.password.value || "" : "";
      // Two-step page: the username goes first, the password on the next step.
      if (password) sendToExtension({message: "orgLoginCaptured", username, password});
      else if (username) sendToExtension({message: "orgLoginUsername", username});
    };
    document.addEventListener("click", onAttempt, true);
    document.addEventListener("keydown", onAttempt, true);
    document.addEventListener("submit", onAttempt, true);
  }

  function checkSaveOffer() {
    if (window.top !== window) return;
    // Back on a login page means the login did not go through (the fields
    // may not be drawn yet, so the address decides).
    sendToExtension({message: "orgCaptureCheck", loginForm: onLoginHost() && onLoginPath()}, (res) => {
      if (res && res.show) showSavePrompt();
    });
  }

  function showSavePrompt() {
    if (document.getElementById("sfoc-org-save-iframe") || !document.body) return;
    const wrap = document.createElement("div");
    wrap.id = "sfoc-org-save-host";
    wrap.style.cssText = `
      position: fixed;
      top: 16px;
      right: 16px;
      width: 340px;
      height: 250px;
      z-index: 2147483647;
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.3);
      background: #0B0F19;
    `;
    const iframe = document.createElement("iframe");
    iframe.id = "sfoc-org-save-iframe";
    iframe.title = "SaralForce: save this login?";
    iframe.style.cssText = "border:0;width:100%;height:100%;display:block;";
    iframe.src = chrome.runtime.getURL("org-save.html");
    wrap.appendChild(iframe);
    document.body.appendChild(wrap);
  }

  function toggleSidebar() {
    if (onLoginUrl()) {
      toggleOrgLogins();
      return;
    }
    if (sidebarOpen) {
      closeSidebar();
    } else {
      openSidebar();
    }
  }

  function openSidebar() {
    // A login URL never has a session; open Org Logins instead of alerting.
    if (onLoginUrl()) { toggleOrgLogins(); return; }
    if (sidebarOpen || opening || !sfHost) return;
    if (launcherTip) dismissLauncherTip();
    opening = true;

    sendToExtension({message: "getSession", sfHost}, (session, failed) => {
      opening = false;
      // A sidebar that is still sliding shut is removed now, so its timer
      // cannot take the new one with it.
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
        sidebarContainer?.remove();
        sidebarContainer = null;
      }
      if (failed) {
        alert(RELOAD_HINT);
        return;
      }
      if (!session) {
        alert("No active Salesforce session. Please log in first.");
        return;
      }
      lastSessionKey = session.key;

      sidebarContainer = document.createElement("div");
      sidebarContainer.id = "sf-object-creator-sidebar-host";
      sidebarContainer.style.cssText = `
        position: fixed;
        top: 0;
        right: 0;
        width: min(1024px, 75vw);
        height: 100vh;
        z-index: 2147483646;
        box-shadow: -4px 0 24px rgba(0,0,0,0.2);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform: translateX(100%);
        background: #0B0F19;
      `;

      const header = document.createElement("div");
      header.style.cssText = `
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 12px;
        background: rgba(11, 15, 25, 0.95);
        border-bottom: 1px solid rgba(255, 255, 255, 0.10);
        color: #fff;
        font-family: 'Salesforce Sans', Arial, sans-serif;
        font-size: 13px;
        font-weight: 600;
        cursor: move;
        user-select: none;
      `;
      header.innerHTML = `
        <span style="display:flex;align-items:center;gap:8px;">
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><defs><linearGradient id="sfhCloud" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#ffc24a"/><stop offset="1" stop-color="#f05a0e"/></linearGradient></defs><rect x="0" y="0" width="16" height="16" rx="3.5" fill="#141a3c"/><g transform="translate(0 -0.8)"><path d="M3 14 H12.5 A2.8 2.8 0 0 0 13 8.4 A4.6 4.6 0 0 0 4.3 7.6 A3.3 3.3 0 0 0 3 14 Z" fill="url(#sfhCloud)"/><path d="M6.6 9.4 L5 11 L6.6 12.6 M9.4 9.4 L11 11 L9.4 12.6" fill="none" stroke="#141a3c" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
          SaralForce
          <span style="font-weight:400;opacity:0.7;font-size:11px;">Admin &amp; Developer Toolkit</span>
        </span>
      `;

      const closeBtn = document.createElement("button");
      closeBtn.innerHTML = "\u00d7";
      closeBtn.style.cssText = `
        background: none;
        border: none;
        color: #fff;
        font-size: 20px;
        cursor: pointer;
        padding: 0 4px;
        line-height: 1;
        opacity: 0.8;
      `;
      closeBtn.addEventListener("click", closeSidebar);
      closeBtn.addEventListener("mouseenter", () => closeBtn.style.opacity = "1");
      closeBtn.addEventListener("mouseleave", () => closeBtn.style.opacity = "0.8");

      const settingsBtn = document.createElement("button");
      settingsBtn.innerHTML = "\u2699";
      settingsBtn.title = "LLM / Settings";
      settingsBtn.style.cssText = `
        background: none;
        border: none;
        color: #fff;
        font-size: 16px;
        cursor: pointer;
        padding: 0 6px;
        line-height: 1;
        opacity: 0.85;
        margin-right: 4px;
      `;
      settingsBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        sendToExtension({message: "openOptions", host: sfHost || ""}, (res, failed) => {
          if (failed) alert(RELOAD_HINT);
        });
      });
      settingsBtn.addEventListener("mouseenter", () => settingsBtn.style.opacity = "1");
      settingsBtn.addEventListener("mouseleave", () => settingsBtn.style.opacity = "0.85");

      const loadTimer = document.createElement("span");
      loadTimer.style.cssText = `
        color: #94a3b8;
        font-size: 11px;
        font-weight: 400;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        padding: 0 6px;
        cursor: default;
      `;
      const paintLoadTimer = () => {
        let ms = null;
        try {
          const nav = performance && performance.getEntriesByType &&
            performance.getEntriesByType("navigation")[0];
          if (nav && nav.loadEventEnd > 0) ms = Math.max(0, Math.round(nav.loadEventEnd - nav.startTime));
        } catch (e) { /* timing API unavailable — stays blank */ }
        if (ms == null) {
          loadTimer.textContent = "⏱ …";
          loadTimer.title = "Page load time (page still loading…)";
        } else {
          const s = Math.floor(ms / 1000);
          loadTimer.textContent = `⏱ ${s}s ${ms - s * 1000}ms`;
          loadTimer.title = `Page load: ${ms} ms (last full load)`;
        }
      };
      paintLoadTimer();
      try {
        if (document.readyState !== "complete") {
          window.addEventListener("load", paintLoadTimer, {once: true});
        }
      } catch (e) { /* ignore */ }

      const headerActions = document.createElement("span");
      headerActions.style.cssText = "display:flex;align-items:center;gap:2px;";
      headerActions.appendChild(settingsBtn);
      headerActions.appendChild(loadTimer);
      headerActions.appendChild(closeBtn);

      const userChip = document.createElement("span");
      userChip.style.cssText = [
        "display:flex", "align-items:center", "gap:8px",
        "background:#dcf5e3", "color:#14532d",
        "border:1px solid #b7e4c7", "border-radius:999px",
        "padding:3px 12px", "font-size:12px", "font-weight:600",
        "font-family:'Salesforce Sans',Arial,sans-serif",
        "max-width:340px", "margin:0 8px"
      ].join(";");
      const userChipLabel = document.createElement("span");
      userChipLabel.textContent = "…";
      userChipLabel.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
      userChip.appendChild(userChipLabel);
      header.appendChild(headerActions);
      header.insertBefore(userChip, headerActions);
      userChipEl = userChip;
      userChipLabelEl = userChipLabel;

      fetchUserCard(session.key).then((info) => {
        userInfoCache = info;
        paintUserChip(info, userChipLabel, userChip);
      }).catch(() => { userChip.style.display = "none"; });

      const iframe = document.createElement("iframe");
      iframe.id = "sf-object-creator-iframe";
      // Cross-origin embed: without an explicit allowlist the panel's
      // clipboard writes are blocked by Permissions Policy (Copy Id etc.).
      iframe.setAttribute("allow", "clipboard-read; clipboard-write");
      iframe.style.cssText = `
        width: 100%;
        height: calc(100vh - 40px);
        border: none;
        display: block;
      `;
      iframe.src = chrome.runtime.getURL(`object-creator.html?host=${encodeURIComponent(sfHost)}` +
        (hostBoot != null ? `&hostBoot=${hostBoot}` : ""));

      sidebarContainer.appendChild(header);
      sidebarContainer.appendChild(iframe);
      document.body.appendChild(sidebarContainer);

      // The panel looks the session up itself through the extension's
      // background worker; it is never written to this page's storage or
      // posted across frames.

      requestAnimationFrame(() => {
        sidebarContainer.style.transform = "translateX(0)";
      });

      sidebarOpen = true;
      document.getElementById("sf-object-creator-btn")?.style.setProperty("opacity", "1");
    });
  }

  // Set by the panel while closing it would cut off an import ("" = free).
  let panelBusy = "";

  function closeSidebar() {
    if (!sidebarContainer) return;
    if (panelBusy && !window.confirm(panelBusy)) return;
    panelBusy = "";
    closeUserPopup();
    userInfoCache = null;
    userChipEl = null;
    userChipLabelEl = null;
    // Ask iframe to save state before we destroy it
    const iframe = document.getElementById("sf-object-creator-iframe");
    if (iframe?.contentWindow) {
      iframe.contentWindow.postMessage({type: "sfoc-save-state"}, PANEL_ORIGIN);
    }
    sidebarContainer.style.transform = "translateX(100%)";
    const closing = sidebarContainer;
    closeTimer = setTimeout(() => {
      closeTimer = null;
      closing.remove();
      if (sidebarContainer === closing) sidebarContainer = null;
    }, 300);
    sidebarOpen = false;
    document.getElementById("sf-object-creator-btn")?.style.setProperty("opacity", "0.6");
  }

  // ─── Signed-in user chip + profile popup (sidebar header) ──────────
  // Shows "OrgName: Welcome Full Name" with an avatar; click opens a card
  // with username, user/org ids, instance URL and Prod/Sandbox tag.
  let userPopup = null;
  let userChipEl = null;
  let userChipLabelEl = null;
  let userInfoCache = null;
  let lastSessionKey = null;

  function closeUserPopup() {
    if (userPopup) userPopup.remove();
    userPopup = null;
    document.removeEventListener("mousedown", outsideUserPopup);
  }

  function outsideUserPopup(e) {
    if (userPopup && !userPopup.contains(e.target) &&
        (!userChipEl || !userChipEl.contains(e.target))) closeUserPopup();
  }

  function mergeUserInfo(old, incoming) {
    if (!incoming) return old;
    if (!old) return incoming;
    const out = {...old};
    for (const k of Object.keys(incoming)) {
      const v = incoming[k];
      if (k === "sandbox") {
        if (typeof out.sandbox !== "boolean" && typeof v === "boolean") out.sandbox = v;
        continue;
      }
      if ((v === "" || v == null || v === "—") ||
          (out[k] !== "" && out[k] != null && out[k] !== "—")) continue;
      out[k] = v;
    }
    return out;
  }

  function toggleUserCard() {
    if (userPopup) { closeUserPopup(); return; }
    if (!userInfoCache) {
      fetchUserCard(lastSessionKey).then((info) => {
        userInfoCache = info;
        if (userChipEl && userChipLabelEl) paintUserChip(userInfoCache, userChipLabelEl, userChipEl);
        openUserPopup();
      }).catch(() => openUserPopup());
      return;
    }
    openUserPopup();
  }

  // Same rule as isLive in core/org-kind.js, which a content script can't import.
  function orgTag(info) {
    if (!info || typeof info.sandbox !== "boolean") return "";
    return info.sandbox ? "Sandbox" : info.developer ? "Developer" : "Prod";
  }

  function paintUserChip(info, labelEl, chipEl) {
    const name = info && info.name && info.name !== "—" ? info.name : "";
    const org = info && info.orgName ? info.orgName : "";
    if (!name && !org) {
      chipEl.style.display = "none";
      return;
    }
    chipEl.style.display = "";
    const tag = orgTag(info);
    if (org && name) {
      labelEl.textContent = tag ? `${org} (${tag}) : Welcome ${name}` : `${org} : Welcome ${name}`;
    } else {
      labelEl.textContent = tag && org ? `${org} (${tag})` : (org || `Welcome ${name}`);
    }
  }

  function fetchUserCard(token) {
    const base = location.origin;
    const headers = {Accept: "application/json"};
    if (token) headers.Authorization = "Bearer " + token;
    const getJson = (url) => fetch(url, {headers}).then(async (res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        try { return await res.json(); } catch (e) { return null; }
      });
    const ui = getJson(base + "/services/oauth2/userinfo").catch(() => null);
    const orgQ = getJson(base + `/services/data/v${API_VERSION}/query?q=` +
      encodeURIComponent("SELECT Id,Name,IsSandbox,OrganizationType,InstanceName FROM Organization")).catch(() => null);
    return Promise.all([ui, orgQ]).then(([u, o]) => {
      const org = (o && o.records && o.records[0]) || {};
      return {
        name: (u && (u.name || u.nickname || u.preferred_username)) || "—",
        username: (u && u.preferred_username) || "",
        userId: (u && u.user_id) || "",
        orgName: org.Name || "",
        orgId: org.Id || (u && u.organization_id) || "",
        // Unknown when the Organization query failed: the panel fills it in.
        sandbox: typeof org.IsSandbox === "boolean" ? org.IsSandbox : undefined,
        developer: /developer edition/i.test(org.OrganizationType || "") || undefined,
        instanceUrl: base
      };
    });
  }

  function openUserPopup() {
    closeUserPopup();
    const info = userInfoCache;
    userPopup = document.createElement("div");
    userPopup.style.cssText = [
      "position:absolute", "top:46px", "right:12px", "width:300px",
      "background:#fff", "color:#0f172a", "border-radius:12px",
      "box-shadow:0 12px 32px rgba(2,16,44,.35)", "border:1px solid #e2e8f0",
      "font-family:'Salesforce Sans',Arial,sans-serif", "font-size:12px",
      "z-index:10", "padding:14px 16px", "line-height:1.5"
    ].join(";");
    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:flex-start;justify-content:space-between;gap:8px;";
    const title = document.createElement("div");
    title.style.cssText = "font-size:14px;font-weight:700;";
    title.textContent = info ? info.name : "Loading…";
    const x = document.createElement("button");
    x.textContent = "×";
    x.title = "Close";
    x.style.cssText = "background:none;border:none;font-size:18px;line-height:1;cursor:pointer;color:#64748b;padding:0 2px;";
    x.addEventListener("click", (e) => { e.stopPropagation(); closeUserPopup(); });
    head.appendChild(title);
    head.appendChild(x);
    userPopup.appendChild(head);
    const addRow = (label, value, bold) => {
      const row = document.createElement("div");
      if (bold) row.style.fontWeight = "700";
      else if (label) {
        const k = document.createElement("span");
        k.style.color = "#64748b";
        k.textContent = label + ": ";
        row.appendChild(k);
      }
      const v = document.createElement("span");
      v.textContent = value == null || value === "" ? "—" : String(value);
      row.appendChild(v);
      userPopup.appendChild(row);
    };
    if (!info) {
      addRow("", "Could not load user info.");
    } else {
      addRow("", info.username);
      addRow("User ID", info.userId);
      const tag = orgTag(info) && ` (${orgTag(info)})`;
      addRow("", `${info.orgName || "Org"}${tag}`, true);
      addRow("", info.instanceUrl);
      addRow("Org ID", info.orgId);
    }
    if (sidebarContainer) sidebarContainer.appendChild(userPopup);
    document.addEventListener("mousedown", outsideUserPopup);
  }

  // ─── API Names overlay: show field API names on the Salesforce page ──
  // The panel's "API Names" button postMessages here; we read the open
  // record via the UI API and drop a copyable chip under every field label.
  let apiNamesActive = false;
  let apiNamesBusy = false;

  function ensureApiNamesStyle() {
    if (document.getElementById("sfapi-style")) return;
    const style = document.createElement("style");
    style.id = "sfapi-style";
    style.textContent = `
      .sfapi-name-chip {
        display: inline-flex; align-items: center; gap: 4px;
        margin: 2px 0 6px; padding: 1px 7px;
        font-family: 'Salesforce Sans', Arial, sans-serif;
        font-size: 11px; line-height: 1.6; font-weight: 600;
        color: #0176d3; background: #eef4ff;
        border: 1px solid #d5e2f7; border-radius: 999px;
        cursor: pointer; user-select: none;
        transition: background .15s ease, border-color .15s ease, transform .15s ease;
      }
      .sfapi-name-chip:hover {
        background: #dbeafe; border-color: #93c5fd; transform: translateY(-1px);
      }
      .sfapi-name-chip::after {
        content: "\\29C9"; opacity: 0; font-size: 10px; transition: opacity .15s ease;
      }
      .sfapi-name-chip:hover::after { opacity: .85; }
      .sfapi-name-chip.sfapi-copied {
        color: #2e844a; background: #eafbea; border-color: #9fe0ad;
      }
      .sfapi-name-chip.sfapi-copied::after { content: none; }
      .sfapi-name-chip.sfapi-kind-chip {
        margin-left: 4px; cursor: default; font-weight: 700;
      }
      .sfapi-name-chip.sfapi-kind-chip::after { content: none; }
      .sfapi-name-chip.sfapi-kind-chip:hover { transform: none; }
      .sfapi-name-chip.sfapi-kind-custom,
      .sfapi-name-chip.sfapi-kind-custom:hover {
        color: #fff; background: #7c3aed; border-color: #6d28d9;
      }
      .sfapi-name-chip.sfapi-kind-standard,
      .sfapi-name-chip.sfapi-kind-standard:hover {
        color: #fff; background: #0f9488; border-color: #0d7f75;
      }
      .sfapi-toast {
        position: fixed; right: 18px; bottom: 18px; z-index: 2147483647;
        max-width: 400px;
        background: #032d60; color: #fff;
        font: 600 13px/1.45 'Salesforce Sans', Arial, sans-serif;
        padding: 10px 14px; border-radius: 10px;
        box-shadow: 0 8px 24px rgba(2, 16, 44, .35);
        animation: sfapi-toast-in .25s ease;
      }
      .sfapi-toast.sfapi-toast-err { background: #ba0517; }
      @keyframes sfapi-toast-in {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `;
    document.head.appendChild(style);
  }

  function apiNamesToast(text, isError) {
    ensureApiNamesStyle();
    let t = document.getElementById("sfapi-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "sfapi-toast";
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.className = isError ? "sfapi-toast sfapi-toast-err" : "sfapi-toast";
    t.style.display = "block";
    clearTimeout(apiNamesToast._h);
    apiNamesToast._h = setTimeout(() => { t.style.display = "none"; }, 4000);
  }

  // Deep query that pierces open shadow roots (Lightning renders fields in LWCs).
  function deepElements(root, out) {
    out = out || [];
    const nodes = root.querySelectorAll("*");
    for (const el of nodes) {
      out.push(el);
      if (el.shadowRoot) deepElements(el.shadowRoot, out);
    }
    return out;
  }

  function removeApiNameChips() {
    for (const el of deepElements(document.body)) {
      if (el.classList && el.classList.contains("sfapi-name-chip")) el.remove();
    }
  }

  function copyTextPlain(text) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0;pointer-events:none;";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    } catch (e) { /* best effort */ }
  }

  function copyApiText(api) {
    let p = Promise.resolve(false);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        p = navigator.clipboard.writeText(api).then(() => true).catch(() => false);
      }
    } catch (e) { p = Promise.resolve(false); }
    Promise.race([p, new Promise((r) => setTimeout(() => r(false), 400))])
      .then((ok) => { if (!ok) copyTextPlain(api); });
  }

  // Custom fields end in __c / __pc / __x etc. (also when namespaced); every
  // other API name is a standard field.
  function apiFieldKind(api) {
    return /__[A-Za-z]+$/.test(String(api || "")) ? "Custom" : "Standard";
  }

  function buildApiKindChip(api) {
    ensureApiNamesStyle();
    const kind = apiFieldKind(api);
    const chip = document.createElement("span");
    chip.className = "sfapi-name-chip sfapi-kind-chip sfapi-kind-" + kind.toLowerCase();
    chip.textContent = kind;
    chip.title = kind + " field";
    return chip;
  }

  function buildApiChip(api) {
    ensureApiNamesStyle();
    const chip = document.createElement("span");
    chip.className = "sfapi-name-chip";
    chip.textContent = api;
    chip.title = "Click to copy " + api;
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      copyApiText(api);
      chip.textContent = "\u2713 Copied";
      chip.classList.add("sfapi-copied");
      setTimeout(() => {
        chip.textContent = api;
        chip.classList.remove("sfapi-copied");
      }, 900);
    }, true);
    return chip;
  }

  // ─── Setup pages ────────────────────────────────────────────────────────
  // Setup record pages wrap their target in the `address` query param, e.g.
  //   /lightning/setup/ManageUsers/page?address=%2F005f6000008kWGP%3FisUserEntityOverride%3D1…
  // Decode the wrapped target (sometimes double-encoded: a URL inside the
  // address) and pull the object/record out of it. Object Manager pages
  // carry the object API name directly in the path instead.
  function parseSetupContext() {
    const path = location.pathname;
    if (path.indexOf("/lightning/setup/") !== 0) return null;

    // Object Manager detail page (field / layout / record type record):
    // /lightning/setup/ObjectManager/{Obj}/{Segment}/{15-18 id}/view
    const omRec = path.match(
      /^\/lightning\/setup\/ObjectManager\/[A-Za-z0-9_.]+\/[A-Za-z0-9]+\/([a-zA-Z0-9]{15,18})(?:\/|$)/);
    if (omRec) return {obj: null, id: omRec[1]};

    // Object Manager object page: object known, no record of its own (the
    // object name can never be 15-18 chars here — it is checked only when
    // the detail pattern above did not already match a real record Id).
    const omObj = path.match(/^\/lightning\/setup\/ObjectManager\/([A-Za-z0-9_.]+)(?:\/|$)/);
    if (omObj) return {obj: omObj[1], id: null};

    // Wrapped target: /lightning/setup/{SetupNode}/page?address=…
    let target = null;
    try { target = new URLSearchParams(location.search).get("address"); } catch (e) { target = null; }
    if (!target) return null;
    for (let i = 0; i < 2; i++) {
      let dec;
      try { dec = decodeURIComponent(target); } catch (e) { break; }
      if (dec === target) break;
      target = dec;
    }
    // /r/{Obj}/{id} (and the lightning/r + sObject spellings) inside the target.
    const lit = target.match(
      /\/(?:lightning\/r|sObject|r)\/([A-Za-z0-9_.]+)\/([a-zA-Z0-9]{15,18})(?:\/view)?/);
    if (lit) return {obj: lit[1], id: lit[2]};
    // Bare record URL — /{15-18 id} at the very start of the target …
    const bare = target.match(/^[=?/]+([a-zA-Z0-9]{15,18})(?=$|[/?&#])/);
    if (bare) return {obj: null, id: bare[1]};
    // … or behind a classic ?id= style parameter inside it.
    const byParam = target.match(/[?&#](?:id|recordId|cid)=([a-zA-Z0-9]{15,18})(?=$|[^a-zA-Z0-9])/);
    if (byParam) return {obj: null, id: byParam[1]};
    return null;
  }

  function getRecordInfo() {
    // Setup first: its URLs never match the patterns below, and the wrapped
    // target can itself be a normal record URL.
    const setup = parseSetupContext();
    if (setup) return setup;
    const parts = [location.pathname, location.hash.replace(/^#/, "")];
    for (const p of parts) {
      const m = p.match(/\/(?:r|sObject)\/([A-Za-z0-9_]+)\/([a-zA-Z0-9]{15,18})(?:\/|$)/);
      if (m) return {obj: m[1], id: m[2]};
      // Generic end-of-path fallback — only inside Salesforce UI paths
      // (Lightning, one.app, community /s/), so a home/setup/dashboard page
      // whose URL happens to end /Word/<15-18 chars> can never fake a
      // record context.
      const m2 = /^\/(?:lightning\/one|one|s)\//.test(p)
        ? p.match(/\/([A-Za-z0-9_]+)\/([a-zA-Z0-9]{15,18})(?:\/view)?\/?$/) : null;
      if (m2) return {obj: m2[1], id: m2[2]};
      // Object / list page (Records tab VIEW O): object known, no record.
      const m3 = p.match(/\/o\/([A-Za-z0-9_]+)\/(?:list|home)(?:\/|$)/);
      if (m3) return {obj: m3[1], id: null};
    }
    // Classic record page: the whole path is one record Id. The panel
    // resolves the object from the Id prefix (object unknown here).
    const classic = location.pathname.match(/^\/([a-zA-Z0-9]{15,18})\/?$/);
    if (classic) return {obj: null, id: classic[1]};
    const rid = new URLSearchParams(location.search).get("rid");
    if (rid && /^[a-zA-Z0-9]{15,18}$/.test(rid)) return {obj: null, id: rid};
    return null;
  }

  function sfFetchJson(url, token) {
    return fetch(url, {
      headers: {"Authorization": "Bearer " + token, "Accept": "application/json"}
    }).then(async (res) => {
      const text = await res.text().catch(() => "");
      let data = null;
      let parseErr = false;
      try { data = JSON.parse(text); } catch (e) { parseErr = true; }
      if (!res.ok) {
        const msg = (Array.isArray(data) && data[0] && data[0].message) ||
          (data && data.message) || (parseErr && text ? String(text).slice(0, 160) : "") ||
          ("HTTP " + res.status);
        throw new Error(msg);
      }
      return {data, parseErr, text};
    });
  }

  function labelMapFromRecord(data) {
    const m = new Map();
    const fields = (data && data.fields) || {};
    for (const api of Object.keys(fields)) {
      const f = fields[api];
      if (f && f.label && !m.has(f.label)) m.set(f.label, api);
    }
    return m;
  }

  function labelMapFromDescribe(desc) {
    const m = new Map();
    for (const f of ((desc && desc.fields) || [])) {
      if (f && f.label && f.name && !m.has(f.label)) m.set(f.label, f.name);
    }
    return m;
  }

  // UI API layout shape: sections[].layoutRows[].layoutItems[].layoutComponents[]
  // Each item carries the page label; each Field component carries apiName + field label.
  function labelMapFromSections(layout) {
    const m = new Map();
    for (const sec of ((layout && layout.sections) || [])) {
      for (const row of (sec.layoutRows || [])) {
        for (const item of (row.layoutItems || [])) {
          const comps = (item.layoutComponents || [])
            .filter(c => c && c.apiName && c.componentType === "Field");
          if (!comps.length) continue;
          if (item.label && !m.has(item.label)) {
            const match = comps.find(c => c.label === item.label);
            m.set(item.label, (match || comps[0]).apiName);
          }
          for (const c of comps) {
            if (c.label && !m.has(c.label)) m.set(c.label, c.apiName);
          }
        }
      }
    }
    return m;
  }

  function injectApiChips(labelMap) {
    removeApiNameChips();
    const SKIP = new Set(["SCRIPT", "STYLE", "SVG", "A", "BUTTON", "INPUT",
      "TEXTAREA", "SELECT", "OPTION", "IFRAME", "NOSCRIPT", "CODE", "PRE"]);
    let count = 0;
    for (const el of deepElements(document.body)) {
      if (SKIP.has(el.tagName)) continue;
      if (el.closest && el.closest("#sf-object-creator-sidebar-host, #sf-object-creator-btn, #sfapi-toast, .sfapi-name-chip")) continue;
      const text = (el.textContent || "").trim();
      if (!text || text.length > 60 || !labelMap.has(text)) continue;
      // Innermost matching element only — skip wrappers with same text child.
      let hasSameChild = false;
      for (const c of el.children || []) {
        if ((c.textContent || "").trim() === text) { hasSameChild = true; break; }
      }
      if (hasSameChild) continue;
      if (el.nextElementSibling && el.nextElementSibling.classList &&
          el.nextElementSibling.classList.contains("sfapi-name-chip")) continue;
      const api = labelMap.get(text);
      const nameChip = buildApiChip(api);
      el.insertAdjacentElement("afterend", nameChip);
      nameChip.insertAdjacentElement("afterend", buildApiKindChip(api));
      count++;
    }
    return count;
  }

  // Tells the panel whether API names are actually on screen, so its button
  // label always matches the page.
  // Replies to the panel window that asked (falls back to the sidebar iframe).
  let apiNamesRequester = null;

  function reportApiNamesState() {
    const ifr = document.getElementById("sf-object-creator-iframe");
    const target = apiNamesRequester || (ifr && ifr.contentWindow);
    if (!target) return;
    try {
      target.postMessage({type: "sfoc-api-names-state", on: apiNamesActive}, PANEL_ORIGIN);
    } catch (e) { /* panel closed */ }
  }

  function toggleApiNames() {
    if (apiNamesBusy) return;
    runApiNamesToggle();
    // Synchronous outcomes (hidden, not a record page) report right away;
    // async ones report when they finish (see the .then/.catch below).
    if (!apiNamesBusy) reportApiNamesState();
  }

  function runApiNamesToggle() {
    const existing = deepElements(document.body)
      .filter(el => el.classList && el.classList.contains("sfapi-name-chip"));
    if (apiNamesActive && existing.length) {
      existing.forEach(el => el.remove());
      apiNamesActive = false;
      apiNamesToast("API names hidden.");
      return;
    }
    // No chips on screen (never shown, or Salesforce re-rendered the page):
    // names are off until this attempt succeeds.
    apiNamesActive = false;
    const rec = getRecordInfo();
    if (!rec || !rec.id) {
      apiNamesToast("Open a Salesforce record page to show API names.", true);
      return;
    }
    apiNamesBusy = true;
    apiNamesToast("Loading API names\u2026");
    sendToExtension({message: "getSession", sfHost}, (session, failed) => {
      if (failed || !session || !session.key) {
        apiNamesBusy = false;
        apiNamesToast(failed ? RELOAD_HINT : "No active Salesforce session — log in first.", true);
        reportApiNamesState();
        return;
      }
      const token = session.key;
      const recordUrl = `${location.origin}/services/data/v${API_VERSION}/ui-api/records/${rec.id}?layoutTypes=Full`;
      let rawRecord = null;
      const describeMap = (obj) => sfFetchJson(
        `${location.origin}/services/data/v${API_VERSION}/sobjects/${obj}/describe`, token
      ).then((r) => labelMapFromDescribe(r.data));
      // Layout endpoint uses the same UI API auth path as the record call (REST
      // describe 401s on some orgs), so it is the primary fallback.
      const layoutMap = (obj, recordTypeId) => {
        const url = `${location.origin}/services/data/v${API_VERSION}/ui-api/layout/${obj}?layoutType=Full&mode=View` +
          (recordTypeId ? `&recordTypeId=${encodeURIComponent(recordTypeId)}` : "");
        return sfFetchJson(url, token).then((r) => labelMapFromSections(r.data));
      };
      const fallbackMap = (obj, recordTypeId) =>
        layoutMap(obj, recordTypeId).catch((e) => {
          console.warn("[SaralForce] API Names: UI API layout request failed.", e && e.message);
          return null;
        }).then((m) => {
          if (m && m.size) return m;
          console.warn("[SaralForce] API Names: layout had no fields; trying REST describe as last resort.");
          return describeMap(obj).catch((e) => {
            console.warn("[SaralForce] API Names: REST describe failed.", e && e.message);
            return new Map();
          });
        });
      sfFetchJson(recordUrl, token)
        .then((r) => {
          rawRecord = r.data;
          if (r.parseErr) {
            console.warn("[SaralForce] API Names: UI API response was not JSON.", (r.text || "").slice(0, 300));
          }
          let m = labelMapFromRecord(r.data);
          if (!m.size) m = labelMapFromSections(r.data && r.data.layout);
          if (m.size) return m;
          const obj = (r.data && r.data.apiName) || rec.obj;
          console.warn("[SaralForce] API Names: record response had no labels; fetching UI API layout.", r.data);
          if (!obj) return m;
          return fallbackMap(obj, (r.data && r.data.recordTypeId) || "");
        }, (err) => {
          if (!rec.obj) throw err;
          console.warn("[SaralForce] API Names: record request failed; using layout/describe.", err && err.message);
          return fallbackMap(rec.obj, "");
        })
        .then((labelMap) => {
          apiNamesBusy = false;
          if (!labelMap.size) {
            console.warn("[SaralForce] API Names: no label mappings available. UI API payload:", rawRecord);
            apiNamesToast("No fields found on this record layout.", true);
            return;
          }
          const count = injectApiChips(labelMap);
          if (count) {
            apiNamesActive = true;
            apiNamesToast(`\u2728 ${count} API name${count === 1 ? "" : "s"} shown — click any chip to copy.`);
          } else {
            apiNamesActive = false;
            apiNamesToast("No field labels matched on this page — scroll to the Details section and try again.", true);
          }
        })
        .catch(err => {
          apiNamesBusy = false;
          apiNamesActive = false;
          apiNamesToast("Could not load API names: " + err.message, true);
        })
        .then(reportApiNamesState);
    });
  }

  // The panel iframe (and the app when opened standalone) asks us to toggle.
  window.addEventListener("message", (event) => {
    if (!event.data || !event.data.type) return;
    const ifr = document.getElementById("sf-object-creator-iframe");
    // Only the panel iframe (extension origin) may drive the sidebar.
    const fromPanel = ifr && event.source === ifr.contentWindow && event.origin === PANEL_ORIGIN;
    if (!fromPanel) return;
    if (event.data.type === "sfoc-show-api-names") {
      apiNamesRequester = event.source;
      toggleApiNames();
    } else if (event.data.type === "sfoc-query-api-names") {
      // Re-check the page: chips vanish when Salesforce re-renders it.
      if (apiNamesActive && !deepElements(document.body).some(el => el.classList && el.classList.contains("sfapi-name-chip"))) {
        apiNamesActive = false;
      }
      try { event.source.postMessage({type: "sfoc-api-names-state", on: apiNamesActive}, PANEL_ORIGIN); } catch (e) { /* ignore */ }
    } else if (event.data.type === "sfoc-query-open-record") {
      try { event.source.postMessage({type: "sfoc-open-record", rec: getRecordInfo()}, PANEL_ORIGIN); } catch (e) { /* ignore */ }
    } else if (event.data.type === "sfoc-user-card") {
      userInfoCache = mergeUserInfo(userInfoCache, event.data.info || null);
      if (userChipEl && userChipLabelEl) {
        paintUserChip(userInfoCache, userChipLabelEl, userChipEl);
      }
    } else if (event.data.type === "sfoc-show-user-card") {
      toggleUserCard();
    } else if (event.data.type === "sfoc-busy") {
      panelBusy = typeof event.data.text === "string" ? event.data.text.slice(0, 400) : "";
    } else if (event.data.type === "sfoc-close-sidebar") {
      closeSidebar();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  chrome.runtime.onMessage.addListener((request) => {
    if (request.msg === "shortcut_pressed" && request.command === "open-object-creator") {
      if (window.top !== window) return;
      if (onLoginUrl()) {
        toggleOrgLogins();
      } else if (sidebarOpen) {
        closeSidebar();
      } else {
        openSidebar();
      }
    }
  });

})();
