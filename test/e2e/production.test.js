import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId, loadCsv} from "./helpers.js";

const org = mockOrg({setup: "/mock-org?production=1"});
const bar = page => byId(page, "production-bar");
const dialog = page => page.locator(".sf-confirm-dialog");

test("the red bar is on every tool and the AI builders, and not in a sandbox", async () => {
  const page = await org.open("soql");
  await bar(page).getByText("127.0.0.1: changes here are live").waitFor();
  await page.getByRole("tab", {name: "Logs"}).click();
  assert.equal(await bar(page).count(), 1);
  await page.getByRole("button", {name: "← AI Object Builder"}).click();
  await page.locator(".aib-tabs").waitFor();
  assert.equal(await bar(page).count(), 1);
  await org.json("/mock-org?production=0");
  await page.reload(); // remembered as production until Salesforce answers
  await page.locator(".app-header").waitFor();
  await bar(page).waitFor({state: "detached"});
  await org.json("/mock-org?production=1");
});

test("an org with a trial end date gets the bar and the questions too; a Developer Edition doesn't", async () => {
  await org.json("/mock-org?production=trial");
  const page = await org.open("import");
  await bar(page).getByText("127.0.0.1: changes here are live").waitFor();
  await loadCsv(page, "Account", "Name\nX", {operation: "insert"});
  await byId(page, "dm-import-run").click();
  await dialog(page).getByText(/Salesforce lists 127.0.0.1 as a trial org/).waitFor();
  await org.json("/mock-org?production=developer");
  const dev = await org.open("soql");
  await dev.waitForFunction(() => localStorage.getItem("127.0.0.1_orgKind") === "developer");
  assert.equal(await bar(dev).count(), 0);
  await org.json("/mock-org?production=1");
});

test("when the org can't be checked the bar says so, and says production once it can be remembered only in memory", async () => {
  const c = await org.context();
  const check = u => /IsSandbox.*FROM.*Organization/i.test(decodeURIComponent(u.href));
  await c.route(check, r => r.fulfill({status: 400, contentType: "application/json", body: JSON.stringify([{errorCode: "INVALID_FIELD", message: "x"}])}));
  const page = await org.open("soql", {context: c});
  await bar(page).getByText(/could not check whether 127.0.0.1 is production/).waitFor();
  await c.unroute(check);
  // The browser's storage is full: the kind can't be kept there.
  await c.addInitScript(() => { const set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/_orgKind$/.test(k)) throw new Error("full"); return set.call(this, k, v); }; });
  const full = await org.open("soql", {context: c});
  await bar(full).getByText("127.0.0.1: changes here are live").waitFor();
});

test("an insert in production asks; Cancel sends nothing", async () => {
  const page = await org.open("import");
  await loadCsv(page, "Account", "Name\nAsked", {operation: "insert"});
  await byId(page, "dm-import-run").click();
  await dialog(page).getByText("127.0.0.1 is a production org.").waitFor();
  await dialog(page).getByRole("button", {name: "Cancel"}).click();
  await page.waitForTimeout(500);
  assert.equal((await org.json("/services/mock-import")).records, 0);
  await byId(page, "dm-import-run").click();
  await dialog(page).getByRole("button", {name: "Insert"}).click();
  await byId(page, "dm-import-result").waitFor();
  assert.equal((await org.json("/services/mock-import")).records, 1);
});

test("an update asks too when the org can't be checked", async () => {
  const c = await org.context();
  await c.route(u => /IsSandbox.*FROM.*Organization/i.test(decodeURIComponent(u.href)),
    r => r.fulfill({status: 400, contentType: "application/json", body: JSON.stringify([{errorCode: "INVALID_FIELD", message: "x"}])}));
  const page = await org.open("import", {context: c});
  await loadCsv(page, "Account", "Id,Name\n001000000000001AAA,X", {operation: "update"});
  const before = (await org.json("/services/mock-import")).records;
  await byId(page, "dm-import-run").click();
  await dialog(page).getByText(/could not check whether this is a production org/).waitFor();
  await dialog(page).getByRole("button", {name: "Cancel"}).click();
  assert.equal((await org.json("/services/mock-import")).records, before);
});

test("Run Apex asks each time, until told not to ask again", async () => {
  const page = await org.open("apex");
  const code = page.getByPlaceholder(/Enter Apex Code/);
  let runs = 0;
  page.on("request", r => { if (/\/Soap\/s\/|executeAnonymous/.test(r.url())) runs++; });
  await code.fill("System.debug(1);");
  await code.press("Control+Enter");
  await dialog(page).getByText("Run this Apex in production?").waitFor();
  await page.keyboard.press("Escape");
  assert.equal(runs, 0);
  await code.press("Control+Enter");
  await dialog(page).getByText("Don't ask again here").click();
  await dialog(page).getByRole("button", {name: "Run", exact: true}).click();
  await page.waitForTimeout(1500);
  const once = runs;
  assert.ok(once > 0);
  await code.press("Control+Enter");
  await page.waitForTimeout(1500);
  assert.equal(await dialog(page).count(), 0);
  assert.ok(runs > once);
});

test("API Explorer asks before a write, not before a read", async () => {
  const page = await org.open("api");
  const send = page.getByRole("button", {name: /^Send/}).first();
  await send.click();
  await page.waitForTimeout(800);
  assert.equal(await dialog(page).count(), 0);
  await page.getByText("Create Account", {exact: true}).click();
  await page.waitForTimeout(300);
  if (!await dialog(page).count()) await send.click();
  await dialog(page).getByText("Send this request to production?").waitFor();
});

test("saving a record edit asks; Cancel keeps the edit and saves nothing", async () => {
  const page = await org.open("records", {params: "&openRecObj=Account&openRecId=001dN0000000000000"});
  let saves = 0;
  page.on("request", r => { if (r.method() === "PATCH") saves++; });
  await page.locator("button.rec-obj-showall").click();
  await page.getByTitle("Edit Name", {exact: true}).click();
  await page.locator(".insp-edit-input").first().fill("Changed by a test");
  await page.getByRole("button", {name: /^Save/}).first().click();
  await dialog(page).getByText("Save to production?").waitFor();
  await dialog(page).getByRole("button", {name: "Cancel"}).click();
  await page.waitForTimeout(300);
  assert.equal(saves, 0);
  assert.ok(await page.getByRole("button", {name: /^Save/}).first().isEnabled());
});
