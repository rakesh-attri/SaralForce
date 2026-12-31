// Org Logins — connect with OAuth. Opened in its own tab as
//   org-login-oauth.html?connect=<orgId>
// It sends the user to Salesforce to sign in once (the only time a passkey is
// needed), then Salesforce redirects back here with ?code=&state=. We exchange
// the code for a refresh token and hand it to the worker to store, encrypted.
// After that, logging in needs no password and no passkey.
import {makePkce, buildAuthUrl, exchangeCode, tokenUsername, DEFAULT_CLIENT_ID} from "./core/org-oauth.js";

const h = React.createElement;
const PKCE_KEY = "sfoc_oauth_"; // + nonce, in chrome.storage.session (memory only)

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

const ses = {
  get: k => new Promise(r => chrome.storage.session.get(k, i => { void chrome.runtime.lastError; r(i ? i[k] : undefined); })),
  set: o => new Promise(r => chrome.storage.session.set(o, () => { void chrome.runtime.lastError; r(); })),
  remove: k => new Promise(r => chrome.storage.session.remove(k, () => { void chrome.runtime.lastError; r(); })),
};

const redirectUri = () => chrome.runtime.getURL("org-login-oauth.html");

async function startConnect(orgId) {
  const begin = await send("orgOAuthBegin", {id: orgId});
  if (!begin.ok) throw new Error(begin.error || "Unlock SaralForce, then try Connect again.");
  const {verifier, challenge} = await makePkce();
  const nonce = crypto.randomUUID();
  await ses.set({[PKCE_KEY + nonce]: {orgId, host: begin.host, username: begin.username, verifier, ts: Date.now()}});
  location.assign(buildAuthUrl(begin.host, {
    clientId: begin.clientId || DEFAULT_CLIENT_ID, redirectUri: redirectUri(), codeChallenge: challenge, state: nonce,
  }));
}

async function finishConnect(code, nonce) {
  const key = PKCE_KEY + nonce;
  const saved = await ses.get(key);
  if (!saved) throw new Error("This sign-in took too long or was already used. Start again from Org Logins.");
  await ses.remove(key);
  const data = await exchangeCode({host: saved.host, code, verifier: saved.verifier, redirectUri: redirectUri()});
  if (!data.refresh_token) {
    throw new Error("Salesforce did not return a refresh token. The SaralForce connected app is missing the " +
      "\u201cPerform requests at any time (refresh_token, offline access)\u201d scope.");
  }
  const instanceUrl = data.instance_url;
  const who = await tokenUsername(instanceUrl, data.access_token);
  if (who && saved.username && who.toLowerCase() !== String(saved.username).trim().toLowerCase()) {
    throw Object.assign(
      new Error(`You signed in as ${who}, but this org is saved for ${saved.username}. Connect again and sign in as ${saved.username}.`),
      {wrongUser: true, orgId: saved.orgId});
  }
  const store = await send("orgOAuthStore", {id: saved.orgId, refreshToken: data.refresh_token, instanceUrl});
  if (!store.ok) throw new Error(store.error || "Could not save the connection.");
  return {orgId: saved.orgId, username: saved.username || who || ""};
}

function Card({title, children}) {
  return h("div", {className: "ol-page-wrap", style: {maxWidth: 440, margin: "48px auto", padding: "0 16px"}},
    h("div", {className: "ol-card", style: {display: "block", padding: 20}},
      h("div", {className: "ol-title", style: {marginBottom: 10}}, title),
      children));
}

function App() {
  const [st, setSt] = React.useState({phase: "working", msg: "Connecting\u2026"});
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const p = new URLSearchParams(location.search);
      const error = p.get("error");
      const code = p.get("code");
      const stateNonce = p.get("state");
      const connect = p.get("connect");
      try {
        if (error) { setSt({phase: "error", msg: p.get("error_description") || error}); return; }
        if (code && stateNonce) {
          const res = await finishConnect(code, stateNonce);
          setSt({phase: "done", ...res});
        } else if (connect) {
          setSt({phase: "working", msg: "Opening the Salesforce sign-in\u2026"});
          await startConnect(connect); // navigates away
        } else {
          setSt({phase: "error", msg: "Open this from the Connect button in Org Logins."});
        }
      } catch (e) {
        setSt({phase: e && e.wrongUser ? "retry" : "error", msg: (e && e.message) || String(e), orgId: e && e.orgId});
      }
    })();
  }, []);

  async function openOrg() {
    setBusy(true);
    const res = await send("orgLogin", {id: st.orgId}); // navigates this tab to the org
    if (!res.ok) { setBusy(false); setSt({phase: "error", msg: res.error || "Could not open the org."}); }
  }

  if (st.phase === "working") {
    return h(Card, {title: "SaralForce"}, h("p", {className: "ol-hint"}, st.msg));
  }
  if (st.phase === "done") {
    return h(Card, {title: "\u2713 Connected \u2014 passkey not needed next time"},
      h("p", {className: "ol-hint"},
        st.username ? h("b", null, st.username) : null,
        st.username ? " is connected. " : "",
        "From now on, SaralForce opens this org with no password and no passkey, until you change your password or disconnect."),
      h("div", {style: {display: "flex", gap: 8, marginTop: 14}},
        h("button", {className: "ol-btn ol-btn-primary", disabled: busy, onClick: openOrg}, busy ? "Opening\u2026" : "Open this org"),
        h("button", {className: "ol-btn", onClick: () => window.close()}, "Close")));
  }
  if (st.phase === "retry") {
    return h(Card, {title: "Signed in as the wrong user"},
      h("p", {className: "ol-error"}, st.msg),
      h("div", {style: {display: "flex", gap: 8, marginTop: 14}},
        st.orgId ? h("button", {className: "ol-btn ol-btn-primary", onClick: () => location.assign("org-login-oauth.html?connect=" + encodeURIComponent(st.orgId))}, "Try again") : null,
        h("button", {className: "ol-btn", onClick: () => window.close()}, "Close")));
  }
  return h(Card, {title: "Could not connect"},
    h("p", {className: "ol-error"}, st.msg),
    h("p", {className: "ol-hint"}, "You can still log in with a saved password instead."),
    h("div", {style: {marginTop: 14}},
      h("button", {className: "ol-btn", onClick: () => window.close()}, "Close")));
}

ReactDOM.createRoot(document.getElementById("root")).render(h(App));
