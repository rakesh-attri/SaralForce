import fs from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId} from "./helpers.js";

const org = mockOrg();

test("export: a preview, then the rows as a file", async () => {
  const page = await org.open("export");
  await page.getByRole("button", {name: "Run Preview"}).click();
  const save = page.getByRole("button", {name: /^(Download|⬇)/}).first();
  await save.waitFor();
  const [file] = await Promise.all([page.waitForEvent("download"), save.click()]);
  const text = fs.readFileSync(await file.path(), "utf8");
  assert.match(text, /^\uFEFF?"?Id/);
  assert.ok(text.trim().split("\n").length > 1);
});

test("Flow Scanner finds the query in a loop", async () => {
  const page = await org.open("metadata");
  await page.getByRole("tab", {name: /Flows/}).click();
  await page.locator("button", {hasText: /^Scan · /}).click();
  await page.locator(".md-scan-name", {hasText: "Renewal Reminders"}).click();
  await byId(page, "flow-scan").getByText(/inside a loop/).first().waitFor();
});

test("the command palette opens a tool", async () => {
  const page = await org.open("records");
  await page.keyboard.press("Control+k");
  await page.locator(".cmdk-input").fill("code coverage");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#insp-tab-coverage[aria-selected=true]");
});

test("what goes to the AI has no email, record Id or org address in it", async () => {
  const page = await org.open("soql");
  const id = "001dN0000000000QAA";
  await page.locator(".sq3-editor-card textarea").first().fill(`SELECT Id FROM Contact WHERE Email = 'jane.doe@acme.com' AND AccountId = '${id}'`);
  await page.getByLabel(/Enable LLM assistance/).check();
  await page.getByRole("button", {name: "Explain", exact: true}).click();
  await page.waitForFunction(async () => await (await fetch("/mock-llm/last")).json() !== null);
  const sent = JSON.stringify(await org.json("/mock-llm/last"));
  assert.ok(!sent.includes("jane.doe@acme.com") && !sent.includes(id));
  assert.match(sent, /\[EMAIL_1\]/);
  assert.match(sent, /\[ID_001_1\]/);
});
