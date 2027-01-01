import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId, loadCsv, enterPin} from "./helpers.js";

const org = mockOrg();
const IDS = [1, 2, 3].map(n => `00100000000000${n}AAA`);
const saved = async id => (await org.json("/services/mock-import")).saved.find(r => r.Id === id);

async function updateThree(page) {
  await loadCsv(page, "Account", "Id,Name\n" + IDS.map((id, i) => `${id},New ${i}`).join("\n"), {operation: "update"});
  await byId(page, "dm-import-run").click();
  await page.getByRole("button", {name: "↩ Undo this import…", exact: true}).click({timeout: 30000});
}

test("an insert is imported, then undone: the new records are deleted", async () => {
  const page = await org.open("import");
  await loadCsv(page, "Account", "Name\nAlpha\nBeta\nREJECT me", {operation: "insert"});
  await byId(page, "dm-import-run").click();
  await byId(page, "dm-import-result").waitFor({timeout: 30000});
  assert.match(await byId(page, "dm-import-result").innerText(), /2[\s\S]*1/);
  const made = (await org.json("/services/mock-import")).saved.map(r => r.Name);
  assert.ok(made.includes("Alpha") && made.includes("Beta"));
  await page.getByRole("button", {name: "↩ Undo this import…", exact: true}).click();
  const plan = byId(page, "dm-undo-plan");
  await plan.getByText("2 records created by the import will be deleted").waitFor();
  await byId(page, "dm-undo-run").click();
  await page.waitForFunction(async () => !(await (await fetch("/services/mock-import")).json()).saved.some(r => r.Name === "Alpha"));
});

test("without a PIN an update can be undone straight away", async () => {
  const page = await org.open("import");
  await updateThree(page);
  await byId(page, "dm-undo-plan").getByText("3 records get their old values back").waitFor();
  assert.equal(await byId(page, "pin-dialog").count(), 0);
  await byId(page, "dm-undo-card").getByText("until the browser closes").waitFor();
  await byId(page, "dm-undo-run").click();
  await page.waitForFunction(async id => (await (await fetch("/services/mock-import")).json()).saved.find(r => r.Id === id)?.Name === "Old Name", IDS[0]);
});

test("with a locked PIN an update runs without asking, and undoing it asks", async () => {
  await org.json("/services/mock-import?reset=1");
  const page = await org.open("import");
  await page.evaluate(() => new Promise(r => chrome.runtime.sendMessage({message: "orgVaultSetup", pin: "123456"}, r)));
  await page.evaluate(() => new Promise(r => chrome.runtime.sendMessage({message: "orgVaultLock"}, r)));
  await updateThree(page);
  assert.equal((await saved(IDS[0])).Name, "New 0");
  await enterPin(page, "999999");
  await byId(page, "pin-dialog").getByText("Wrong PIN.").waitFor();
  await enterPin(page, "123456");
  await byId(page, "dm-undo-plan").getByText("3 records get their old values back").waitFor();
  await byId(page, "dm-undo-card").getByText("encrypted with your Org Logins PIN").waitFor();
  // Cancelling the PIN leaves everything as it is.
  await page.getByRole("button", {name: "Cancel", exact: true}).click();
  await page.evaluate(() => new Promise(r => chrome.runtime.sendMessage({message: "orgVaultLock"}, r)));
  await page.getByRole("button", {name: "↩ Undo this import…", exact: true}).click();
  await byId(page, "pin-dialog").getByRole("button", {name: "Cancel"}).click();
  await byId(page, "dm-undo-plan").waitFor({state: "detached"});
  assert.equal((await saved(IDS[0])).Name, "New 0");
});
