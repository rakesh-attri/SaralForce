import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId} from "./helpers.js";

const org = mockOrg();

test("an agent: live version, subagents, what is behind each action, and its user's access", async () => {
  const page = await org.open("metadata");
  await page.getByRole("tab", {name: /Agents/}).click();
  await page.locator(".md-row", {hasText: "Billing_Assistant"}).click();
  const view = byId(page, "agent-view");
  await view.getByText("2 subagents (topics) · 4 actions").waitFor({timeout: 20000});
  const sub = name => view.locator(".ag-sub", {has: page.locator("h4", {hasText: name})});
  assert.match(await sub("Invoice help").innerText(), /Find invoice\s+Flow\s+Find_Invoice_By_Number[\s\S]*Prompt template\s+Invoice_Summary/);
  // An action shared between agents comes from a file of its own.
  assert.match(await sub("Refunds").innerText(), /Asks before it runs[\s\S]*Notify owner\s+Apex\s+InvoiceReminderJob/);
  await view.getByText("Not shown here: conversationVariables. See Raw metadata.").waitFor();
  if (process.env.OUT) await page.screenshot({path: process.env.OUT + "/ag.png"});
  await view.getByRole("tab", {name: "Access"}).click();
  await byId(page, "ag-access").getByText("Permission sets:").waitFor();
  await view.getByRole("tab", {name: /Raw metadata/}).click();
  assert.equal(await view.locator("details").count(), 3);
  // An older version reads on its own.
  await view.getByRole("button", {name: "v1"}).click();
  await view.getByRole("tab", {name: "Agent", exact: true}).click({timeout: 20000});
  await view.getByText("1 subagent (topic) · 1 action").waitFor();
});

test("a version that can't be interpreted is shown raw, not guessed", async () => {
  const page = await org.open("metadata");
  await page.getByRole("tab", {name: /Agents/}).click();
  await page.locator(".md-row", {hasText: "HR_Helper"}).click();
  const view = byId(page, "agent-view");
  await view.getByText("0 subagents (topics) · 0 actions").waitFor({timeout: 20000});
  await view.getByText("Not shown here: somethingNew. See Raw metadata.").waitFor();
  await view.getByRole("tab", {name: "Access"}).click();
  await view.getByText("No agent user is recorded").waitFor();
});
