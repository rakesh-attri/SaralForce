// OAuth (PKCE) for Org Logins: connect an org once, then open it with no
// password and no passkey. Salesforce enforces MFA only on the interactive
// sign-in; a refresh token exchanged afterwards starts a session without any
// prompt. Pure apart from WebCrypto and the injected fetch, so the worker, the
// connect page and the unit tests share it.
//
// The flow:
//   1. makePkce()           → {verifier, challenge}
//   2. buildAuthUrl(host..) → send the browser here; the user signs in once
//   3. exchangeCode(..)     → {access_token, refresh_token, instance_url, ...}
//   4. later: refreshSession(..) → {access_token, instance_url} (no prompt)
//   5. singleAccessUrl(..)  → a one-time link that opens a UI session

import {toB64, isLoginHost, decrypt, storeToken, clearToken} from "./org-vault.js";

// A stuck request must not hold up the vault queue the refresh runs in.
const REQUEST_TIMEOUT_MS = 20000;

// ForceForge External Client App consumer key. MUST match DEFAULT_CLIENT_ID in
// addon/utils.js. Public PKCE client (no secret). The app needs the scopes
// below enabled and this extension's org-login-oauth.html as a callback URL.
export const DEFAULT_CLIENT_ID = "3MVG9GBhY6wQjl2vmOksB1OaNFVitli1nhCByqjDeRWX3GJoBjiJUwAOz1imu4KU6FpTorToreT2U9NJTuNyi";

// api: REST/Tooling. web: singleaccess session hand-off. refresh_token:
// offline access, so later logins need no sign-in (and so no passkey).
export const OAUTH_SCOPE = "api web refresh_token";

function base64url(bytes) {
  return toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Local PKCE pair, so the connect flow needs no call to the org's
// /services/oauth2/pkce/generator endpoint.
export async function makePkce() {
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return {verifier, challenge: base64url(new Uint8Array(digest))};
}

export function buildAuthUrl(host, {clientId = DEFAULT_CLIENT_ID, redirectUri, codeChallenge, state} = {}) {
  const u = new URL(`https://${host}/services/oauth2/authorize`);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("client_id", clientId);
  u.searchParams.set("redirect_uri", redirectUri);
  u.searchParams.set("scope", OAUTH_SCOPE);
  u.searchParams.set("code_challenge", codeChallenge);
  u.searchParams.set("code_challenge_method", "S256");
  if (state) u.searchParams.set("state", state);
  return u.href;
}

async function postForm(url, params, what, fetchImpl, headers = {}) {
  const res = await fetchImpl(url, {
    method: "POST",
    headers: {"Content-Type": "application/x-www-form-urlencoded", Accept: "application/json", ...headers},
    body: new URLSearchParams(params).toString(),
    credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  // A proxy or login page answers with HTML, not JSON.
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* not JSON */ }
  if (!res.ok || !data) {
    const err = new Error((data && (data.error_description || data.error)) || `${what} failed (HTTP ${res.status}).`);
    if (data && data.error) err.code = data.error; // e.g. invalid_grant, invalid_scope
    throw err;
  }
  return data;
}

const postToken = (host, params, fetchImpl) =>
  postForm(`https://${host}/services/oauth2/token`, params, "Token request", fetchImpl);

export function exchangeCode({host, code, verifier, clientId = DEFAULT_CLIENT_ID, redirectUri, fetchImpl = fetch}) {
  return postToken(host, {
    grant_type: "authorization_code",
    code, client_id: clientId, redirect_uri: redirectUri, code_verifier: verifier,
  }, fetchImpl);
}

export function refreshSession({host, refreshToken, clientId = DEFAULT_CLIENT_ID, fetchImpl = fetch}) {
  return postToken(host, {
    grant_type: "refresh_token",
    refresh_token: refreshToken, client_id: clientId,
  }, fetchImpl);
}

// Refreshes a connected org's session. With refresh token rotation each token
// works once and the answer carries its replacement, so the caller must save
// the returned vault, and must not run two of these at the same time.
// → {vault, data}: vault is null when nothing changed; data is null when
// Salesforce no longer accepts the token (vault is then without it).
export async function renewOrgSession({vault, key, org, host, clientId = DEFAULT_CLIENT_ID, fetchImpl = fetch}) {
  const refreshToken = await decrypt(key, org.token);
  let data;
  try {
    data = await refreshSession({host, refreshToken, clientId, fetchImpl});
  } catch (e) {
    if (e && e.code === "invalid_grant") return {vault: clearToken(vault, org.id), data: null};
    throw e;
  }
  const next = data.refresh_token;
  return {data, vault: next && next !== refreshToken
    ? await storeToken(vault, key, {id: org.id, refreshToken: next, instanceUrl: data.instance_url}) : null};
}

// A link that opens a UI session: valid once, for a minute. The access token
// goes in a header, so it never reaches the address bar or browser history.
// path is relative, without a leading slash; only a My Domain host answers.
export async function singleAccessUrl({instanceUrl, accessToken, path = "lightning/", fetchImpl = fetch}) {
  const data = await postForm(new URL("/services/oauth2/singleaccess", instanceUrl).href, {redirect_uri: path},
    "Opening the session", fetchImpl, {Authorization: "Bearer " + accessToken});
  let link = null;
  try { link = new URL(data.frontdoor_uri); } catch (e) { /* missing or not a URL */ }
  if (!link || link.protocol !== "https:" || !isLoginHost(link.hostname)) throw new Error("Salesforce did not return a sign-in link.");
  return link.href;
}

// Who an access token belongs to (preferred_username), or null.
export async function tokenUsername(instanceUrl, accessToken, fetchImpl = fetch) {
  try {
    const res = await fetchImpl(new URL("/services/oauth2/userinfo", instanceUrl).href, {
      headers: {Accept: "application/json", Authorization: "Bearer " + accessToken},
      credentials: "omit", cache: "no-store",
    });
    if (!res.ok) return null;
    const who = await res.json();
    return String(who.preferred_username || "").trim() || null;
  } catch (e) {
    return null;
  }
}
