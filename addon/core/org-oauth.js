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
//   5. frontdoorUrl(..)     → open a UI session from an access token

import {toB64} from "./org-vault.js";

// ForceForge External Client App consumer key. MUST match DEFAULT_CLIENT_ID in
// addon/utils.js. Public PKCE client (no secret). The app needs the scopes
// below enabled and this extension's org-login-oauth.html as a callback URL.
export const DEFAULT_CLIENT_ID = "3MVG9GBhY6wQjl2vmOksB1OaNFVitli1nhCByqjDeRWX3GJoBjiJUwAOz1imu4KU6FpTorToreT2U9NJTuNyi";

// api: REST/Tooling. web: frontdoor.jsp session hand-off. refresh_token:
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

async function postToken(host, params, fetchImpl) {
  const res = await fetchImpl(`https://${host}/services/oauth2/token`, {
    method: "POST",
    headers: {"Content-Type": "application/x-www-form-urlencoded", Accept: "application/json"},
    body: new URLSearchParams(params).toString(),
    credentials: "omit", cache: "no-store",
  });
  // A proxy or login page answers with HTML, not JSON.
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) { /* not JSON */ }
  if (!res.ok || !data) {
    const err = new Error((data && (data.error_description || data.error)) || `Token request failed (HTTP ${res.status}).`);
    if (data && data.error) err.code = data.error; // e.g. invalid_grant, invalid_scope
    throw err;
  }
  return data;
}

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

// A UI session from an access token: the standard hand-off used by sfdx
// `org open` and Salesforce Inspector. No password, no passkey.
export function frontdoorUrl(instanceUrl, accessToken, retUrl = "/lightning/") {
  const u = new URL("/secur/frontdoor.jsp", instanceUrl);
  u.searchParams.set("sid", accessToken);
  if (retUrl) u.searchParams.set("retURL", retUrl);
  return u.href;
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
