import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId, loadCsv} from "./helpers.js";

const org = mockOrg();
const mock = () => org.json("/services/mock-import");
const typeQuery = (page, q) => page.locator(".sq3-editor-card textarea.insp-soql").fill(q);

test("Plan says in words whether a query is selective, without running it", async () => {
  const page = await org.open("soql");
  await typeQuery(page, "SELECT Id FROM Account WHERE Industry = 'Energy'");
  await page.getByRole("button", {name: "Plan", exact: true}).click();
  const card = byId(page, "soql-plan");
  await card.getByText("Query plan: Not selective").waitFor();
  await card.getByText("Industry: Not considering filter for optimization because unindexed").waitFor();
  assert.equal(await page.locator(".sq3-results-card").count(), 0);
  await typeQuery(page, "SELECT Id FROM Account WHERE CreatedDate = TODAY");
  await card.getByText("has changed since").waitFor();
  await page.getByRole("button", {name: "Plan", exact: true}).click();
  await card.getByText("Query plan: Selective").waitFor();
  await card.getByRole("button", {name: "✨ How do I make it faster?"}).click();
  await card.locator(".insp-fix").waitFor();
  if (process.env.OUT) await page.screenshot({path: process.env.OUT + "/plan.png"});
});

test("deleted records are restored from the Recycle Bin", async () => {
  const page = await org.open("soql");
  await page.getByLabel(/Recycle Bin/).first().check({force: true});
  await typeQuery(page, "SELECT Id, Name, IsDeleted FROM Account WHERE IsDeleted = true");
  await page.getByRole("button", {name: /Run SOQL/}).click();
  const box = byId(page, "soql-restore");
  await box.waitFor();
  assert.ok(await box.getByRole("button", {name: "Restore selected"}).isDisabled());
  const ticks = page.locator(".soql-results-table tbody input[type=checkbox]");
  await ticks.nth(0).check();
  await ticks.nth(1).check();
  await box.getByRole("button", {name: "Restore 2 selected"}).click();
  await page.locator(".sf-confirm-dialog").getByText("Restore 2 Account records?").waitFor();
  await page.locator(".sf-confirm-dialog").getByRole("button", {name: "Restore"}).click();
  await box.getByText(/Restored 2\/2/).waitFor();
  if (process.env.OUT) await page.screenshot({path: process.env.OUT + "/restore.png"});
  assert.equal((await mock()).bin.length, 1);
  // The same two again: they are live now.
  await box.getByRole("button", {name: "Restore 2 selected"}).click();
  await box.getByText("None of the selected records is in the Recycle Bin.").waitFor();
  await box.getByRole("button", {name: "Result files"}).click();
  await byId(page, "dm-import-result").getByText(/Restored 2\/2/).waitFor();
});

test("undoing a delete brings the records back", async () => {
  const page = await org.open("import");
  await loadCsv(page, "Account", "Id\n001000000000041AAA\n001000000000042AAA", {operation: "delete"});
  await byId(page, "dm-import-run").click();
  await page.locator(".sf-confirm-dialog").getByText(/You can undo it here for 7 days/).waitFor();
  await page.locator(".sf-confirm-btn-danger").click();
  await page.getByRole("button", {name: "↩ Undo this import…", exact: true}).click({timeout: 30000});
  await byId(page, "dm-undo-plan").getByText(/2 deleted records come back from the Recycle Bin/).waitFor();
  await byId(page, "dm-undo-run").click();
  await byId(page, "dm-import-result").getByText(/Undone 2\/2/).waitFor();
  assert.ok((await mock()).saved.some(r => r.Id === "001000000000041AAA"));
});

test("Org Info shows limits over time, a date when one runs out, and a warning", async () => {
  const day = 86400e3;
  const now = Date.now();
  const history = age => JSON.stringify(Array.from({length: 40}, (_, i) => ({t: now - (39 - i) * day - age,
    v: {DataStorageMB: [3200 + i * 25, 5000], DailyApiRequests: [3000 + (i * 7919) % 5000, 15000]}})));
  const count = p => p.evaluate(() => JSON.parse(localStorage.getItem("chrome.storage:sfoc_limits:FAKE_SESSION")).length);
  const page = await org.open("org", {storage: {"chrome.storage:sfoc_limits:FAKE_SESSION": history(3600e3)}});
  const card = byId(page, "limits-trend");
  await card.scrollIntoViewIfNeeded();
  await card.getByText("Daily API requests").waitFor();
  await card.getByText("Nearly used up: Data Storage 84%.").waitFor();
  assert.equal(await card.getByText(/Full around .* at this pace/).count(), 1, "the steady one, not the noisy one");
  assert.equal(await count(page), 40, "the last point is not 6 hours old yet");
  const later = await org.open("org", {storage: {"chrome.storage:sfoc_limits:FAKE_SESSION": history(7 * 3600e3)}});
  await byId(later, "limits-trend").waitFor();
  await later.waitForFunction(() => JSON.parse(localStorage.getItem("chrome.storage:sfoc_limits:FAKE_SESSION")).length === 41);
  await later.close();
  if (process.env.OUT) { await card.locator(".lt-plot").first().hover(); await card.screenshot({path: process.env.OUT + "/limits.png"}); }
  await card.getByRole("button", {name: "Show as table"}).click();
  await card.locator("tbody tr").first().waitFor();
  await card.getByRole("button", {name: "Clear"}).click();
  await page.locator(".sf-confirm-btn-danger").click();
  await card.waitFor({state: "detached"});
});
