import fs from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId, enterPin} from "./helpers.js";

const org = mockOrg();
const lock = page => page.evaluate(() => new Promise(r => chrome.runtime.sendMessage({message: "orgVaultLock"}, r)));

test("a backup asks for a PIN once, and for the PIN again to restore or download", async () => {
  const page = await org.open("release");
  await page.getByRole("tab", {name: /Sandbox Studio/}).click();
  await page.locator(".sbx-name", {hasText: /^Dev$/}).click();
  await page.locator(".sbx-drawer-row").getByRole("button", {name: /Backups/}).click();
  const box = page.locator(".sbx-backups");
  await box.locator(".sq3-check input").first().uncheck();
  const chip = box.locator(".og-chip").first();
  const label = await chip.innerText();
  await chip.click();
  const backUp = box.getByRole("button", {name: "💾 Back up now"});

  await backUp.click(); // no PIN yet: cancelling makes no backup
  await byId(page, "pin-dialog").getByText("Set a PIN first").waitFor();
  await byId(page, "pin-dialog").getByRole("button", {name: "Cancel"}).click();
  assert.equal(await box.locator(".sbx-backup").count(), 0);
  await backUp.click();
  await enterPin(page, "123456", {again: true});
  await box.getByText("Backup saved in this browser.").waitFor();

  await lock(page);
  await backUp.click(); // locked: still no question
  await page.waitForFunction(() => document.querySelectorAll(".sbx-backup").length === 2);
  assert.equal(await byId(page, "pin-dialog").count(), 0);

  const first = box.locator(".sbx-backup").first();
  await first.getByRole("button", {name: /\.csv$/}).click();
  const download = page.waitForEvent("download");
  await enterPin(page, "123456");
  const csv = fs.readFileSync(await (await download).path(), "utf8");
  assert.match(csv, /^\uFEFF?"?Id/);

  await lock(page);
  await first.getByRole("button", {name: "↩ Restore data"}).click();
  await page.locator(".sf-confirm-btn-danger").click();
  await enterPin(page, "123456");
  await box.getByText(/: 600 restored/).waitFor();
  assert.ok(label);
});
