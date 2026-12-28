import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("button.js API_VERSION matches inspector.js defaultApiVersion", () => {
  const inspectorVersion = read("../../addon/inspector.js").match(/defaultApiVersion = "([\d.]+)"/)[1];
  const buttonVersion = read("../../addon/button.js").match(/const API_VERSION = "([\d.]+)"/)[1];
  assert.equal(buttonVersion, inspectorVersion);
});

test("button.js has no hardcoded REST API versions", () => {
  assert.doesNotMatch(read("../../addon/button.js"), /\/services\/data\/v\d+\.\d+\//);
});

test("manifest only exposes the panel and save-login pages and, to login hosts, the Org Logins pages and loader mascot", () => {
  const manifest = JSON.parse(read("../../addon/manifest.json"));
  assert.deepEqual(manifest.web_accessible_resources.map(r => r.resources).flat(),
    ["object-creator.html", "org-save.html", "org-logins.html", "org-login-oauth.html", "mascot-mini.webp"]);
  const logins = manifest.web_accessible_resources.find(r => r.resources.includes("org-logins.html"));
  // The OAuth redirect page is exposed only to login hosts, like the panel.
  assert.deepEqual(logins.resources, ["org-logins.html", "org-login-oauth.html", "mascot-mini.webp"]);
  for (const m of logins.matches) {
    assert.match(m, /^https:\/\/(login\.salesforce\.com|test\.salesforce\.com|\*\.my\.(salesforce\.com|salesforce\.mil|sfcrmproducts\.cn))\/\*$/);
  }
});

test("passkey guard runs in the page only on Salesforce login hosts, before page scripts", () => {
  const manifest = JSON.parse(read("../../addon/manifest.json"));
  assert.ok(Number(manifest.minimum_chrome_version) >= 111, "main-world content scripts need Chrome 111+");
  const main = manifest.content_scripts.filter(c => c.world === "MAIN");
  assert.equal(main.length, 1);
  assert.deepEqual(main[0].js, ["login-passkey.js"]);
  assert.equal(main[0].run_at, "document_start");
  assert.equal(main[0].all_frames, false);
  for (const m of main[0].matches) {
    assert.match(m, /^https:\/\/(login\.salesforce\.com|test\.salesforce\.com|\*\.my\.(salesforce\.com|salesforce\.mil|sfcrmproducts\.cn))\/\*$/);
  }
  // The page-world script stays tiny and touches no extension APIs.
  const src = read("../../addon/login-passkey.js");
  assert.doesNotMatch(src, /chrome\.|fetch\(|XMLHttpRequest|postMessage/);
  assert.match(src, /const MARK = "sfoc-autologin"/);
});
