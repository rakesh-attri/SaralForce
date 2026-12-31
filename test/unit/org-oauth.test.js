import test from "node:test";
import assert from "node:assert/strict";
import {
  OAUTH_SCOPE, DEFAULT_CLIENT_ID, makePkce, buildAuthUrl, exchangeCode, refreshSession, singleAccessUrl, tokenUsername,
} from "../../addon/core/org-oauth.js";

test("buildAuthUrl carries the scopes, PKCE and state", () => {
  const url = new URL(buildAuthUrl("login.salesforce.com", {
    clientId: "CID", redirectUri: "chrome-extension://abc/org-login-oauth.html", codeChallenge: "CHAL", state: "NONCE",
  }));
  assert.equal(url.origin + url.pathname, "https://login.salesforce.com/services/oauth2/authorize");
  const p = url.searchParams;
  assert.equal(p.get("response_type"), "code");
  assert.equal(p.get("client_id"), "CID");
  assert.equal(p.get("redirect_uri"), "chrome-extension://abc/org-login-oauth.html");
  assert.equal(p.get("scope"), "api web refresh_token");
  assert.equal(p.get("code_challenge"), "CHAL");
  assert.equal(p.get("code_challenge_method"), "S256");
  assert.equal(p.get("state"), "NONCE");
});

test("OAUTH_SCOPE includes refresh_token (offline access) and web (singleaccess)", () => {
  assert.ok(OAUTH_SCOPE.split(" ").includes("refresh_token"));
  assert.ok(OAUTH_SCOPE.split(" ").includes("web"));
  assert.ok(OAUTH_SCOPE.split(" ").includes("api"));
});

test("buildAuthUrl defaults to the shipped client id", () => {
  const url = new URL(buildAuthUrl("test.salesforce.com", {redirectUri: "r", codeChallenge: "c"}));
  assert.equal(url.searchParams.get("client_id"), DEFAULT_CLIENT_ID);
});

test("makePkce challenge is the base64url SHA-256 of the verifier", async () => {
  const {verifier, challenge} = await makePkce();
  assert.match(verifier, /^[A-Za-z0-9_-]+$/, "verifier is base64url");
  assert.match(challenge, /^[A-Za-z0-9_-]+$/, "challenge is base64url");
  assert.ok(!challenge.includes("="), "no padding");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  const expect = Buffer.from(digest).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.equal(challenge, expect);
});

// A fake fetch that records the request and returns a canned JSON response.
function fakeFetch(status, body) {
  const calls = [];
  const impl = async (url, opts) => {
    calls.push({url, opts, params: new URLSearchParams(opts.body)});
    return {ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(body)};
  };
  return {impl, calls};
}

test("exchangeCode posts the authorization_code grant and returns the full body", async () => {
  const {impl, calls} = fakeFetch(200, {access_token: "AT", refresh_token: "RT", instance_url: "https://acme.my.salesforce.com"});
  const data = await exchangeCode({host: "login.salesforce.com", code: "CODE", verifier: "VER", clientId: "CID", redirectUri: "RURI", fetchImpl: impl});
  assert.equal(data.refresh_token, "RT");
  assert.equal(data.instance_url, "https://acme.my.salesforce.com");
  assert.equal(calls[0].url, "https://login.salesforce.com/services/oauth2/token");
  assert.equal(calls[0].params.get("grant_type"), "authorization_code");
  assert.equal(calls[0].params.get("code"), "CODE");
  assert.equal(calls[0].params.get("code_verifier"), "VER");
  assert.equal(calls[0].params.get("client_id"), "CID");
  assert.equal(calls[0].params.get("redirect_uri"), "RURI");
});

test("refreshSession posts the refresh_token grant", async () => {
  const {impl, calls} = fakeFetch(200, {access_token: "AT2", instance_url: "https://acme.my.salesforce.com"});
  const data = await refreshSession({host: "acme.my.salesforce.com", refreshToken: "RT", clientId: "CID", fetchImpl: impl});
  assert.equal(data.access_token, "AT2");
  assert.equal(calls[0].url, "https://acme.my.salesforce.com/services/oauth2/token");
  assert.equal(calls[0].params.get("grant_type"), "refresh_token");
  assert.equal(calls[0].params.get("refresh_token"), "RT");
  assert.ok(!calls[0].params.has("code"));
});

test("a token error surfaces the Salesforce code (e.g. invalid_grant)", async () => {
  const {impl} = fakeFetch(400, {error: "invalid_grant", error_description: "expired access/refresh token"});
  await assert.rejects(
    () => refreshSession({host: "acme.my.salesforce.com", refreshToken: "dead", fetchImpl: impl}),
    e => { assert.equal(e.code, "invalid_grant"); assert.match(e.message, /expired/); return true; });
});

test("a missing refresh token (scope not granted) is caught by the caller via the body", async () => {
  const {impl} = fakeFetch(200, {access_token: "AT", instance_url: "https://x.my.salesforce.com"});
  const data = await exchangeCode({host: "login.salesforce.com", code: "c", verifier: "v", redirectUri: "r", fetchImpl: impl});
  assert.equal(data.refresh_token, undefined, "no refresh_token when the app lacks the scope");
});

test("singleAccessUrl trades an access token for a one-time link", async () => {
  const link = "https://acme.my.salesforce.com/secur/frontdoor.jsp?otp=ONE";
  const {impl, calls} = fakeFetch(200, {frontdoor_uri: link});
  assert.equal(await singleAccessUrl({instanceUrl: "https://acme.my.salesforce.com", accessToken: "AT", fetchImpl: impl}), link);
  assert.equal(calls[0].url, "https://acme.my.salesforce.com/services/oauth2/singleaccess");
  assert.equal(calls[0].opts.headers.Authorization, "Bearer AT");
  assert.equal(calls[0].params.get("redirect_uri"), "lightning/");
  assert.ok(!calls[0].params.has("access_token"));
});

test("singleAccessUrl refuses a link that is not a Salesforce My Domain page", async () => {
  for (const uri of [undefined, "nope", "http://acme.my.salesforce.com/x", "https://evil.example.com/x"]) {
    const {impl} = fakeFetch(200, {frontdoor_uri: uri});
    await assert.rejects(() => singleAccessUrl({instanceUrl: "https://acme.my.salesforce.com", accessToken: "AT", fetchImpl: impl}), /sign-in link/);
  }
});

test("tokenUsername reads preferred_username, or null on failure", async () => {
  const ok = async () => ({ok: true, json: async () => ({preferred_username: "admin@acme.com"})});
  assert.equal(await tokenUsername("https://acme.my.salesforce.com", "AT", ok), "admin@acme.com");
  const bad = async () => ({ok: false, json: async () => ({})});
  assert.equal(await tokenUsername("https://acme.my.salesforce.com", "AT", bad), null);
  const threw = async () => { throw new Error("network"); };
  assert.equal(await tokenUsername("https://acme.my.salesforce.com", "AT", threw), null);
});
