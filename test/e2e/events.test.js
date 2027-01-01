import fs from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg, byId} from "./helpers.js";

const org = mockOrg();
const publish = status => fetch(org.base() + "/services/data/v68.0/sobjects/Order_Event__e", {method: "POST", body: JSON.stringify({Order_Number__c: "SO-" + status, Status__c: status})});
async function pick(page, name) {
  await page.getByLabel("Add an event").fill(name);
  await page.getByRole("option", {name: new RegExp(name)}).first().click();
}

test("events show live; pausing keeps the place, resuming brings the ones in between", async () => {
  const page = await org.open("events");
  await pick(page, "Order Event");
  await page.getByRole("button", {name: "▶ Watch"}).click();
  await byId(page, "ev-status").getByText("Watching", {exact: true}).waitFor();
  const rows = byId(page, "ev-list").locator(".ev-row");
  await publish("Live");
  await rows.first().getByText("Status__c: Live").waitFor();
  assert.equal(await rows.count(), 1, "new events only");

  await page.getByRole("tab", {name: "Logs"}).click(); // goes on while another tool is open
  await publish("Elsewhere");
  await page.waitForTimeout(400);
  await page.getByRole("tab", {name: "Events"}).click();
  await rows.first().getByText("Status__c: Elsewhere").waitFor();

  await page.getByRole("button", {name: "⏸ Pause"}).click();
  await publish("Paused");
  await page.waitForTimeout(400);
  assert.equal(await rows.count(), 2);
  await page.getByRole("button", {name: "Resume where I paused"}).click();
  await rows.first().getByText("Status__c: Paused").waitFor();
  assert.equal(await rows.count(), 3);

  await page.getByLabel("Filter events").fill("elsewhere");
  assert.equal(await rows.count(), 1);
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", {name: "⬇ CSV"}).click()]);
  assert.match(fs.readFileSync(await file.path(), "utf8"), /Order_Number__c[\s\S]*SO-Elsewhere/);
});

test("a quiet event doesn't take Resume away; asking again lists nothing twice; a refused one is named", async () => {
  const page = await org.open("events");
  await pick(page, "Order Event");
  await pick(page, "Account Change Event");
  await pick(page, "Denied Event");
  await page.getByRole("button", {name: "▶ Watch"}).click();
  await page.getByText(/Not watching \/event\/Denied__e: You don't have access/).waitFor();
  const rows = byId(page, "ev-list").locator(".ev-row");
  await publish("Before");
  await rows.first().getByText("Status__c: Before").waitFor();
  await page.getByRole("button", {name: "⏸ Pause"}).click();
  await publish("Between");
  await page.getByRole("button", {name: "Resume where I paused"}).click();
  await rows.first().getByText("Status__c: Between").waitFor();
  await page.getByText(/No event had come in on \/data\/AccountChangeEvent before the pause/).waitFor();
  const all = async () => {
    await page.getByRole("button", {name: "⏸ Pause"}).click();
    await page.getByLabel("Start with").selectOption("all");
    await page.getByRole("button", {name: "▶ Watch"}).click();
    await page.getByText("UPDATE Account 001dN00000Acme1QAL").waitFor();
    await page.waitForTimeout(500);
    return rows.count();
  };
  assert.equal(await all(), await all());
});

test("watching goes on when another tool has already picked up the new session", async () => {
  const c = await org.context();
  let expire;
  const expired = new Promise(r => { expire = r; });
  let first = true;
  await c.route("**/cometd/**", async r => {
    if (!first || !/meta\/connect/.test(r.request().postData())) return r.continue();
    first = false;
    await expired;
    return r.fulfill({json: [{channel: "/meta/connect", successful: false, error: "401::Authentication invalid", advice: {reconnect: "none"}}]});
  });
  const page = await org.open("events", {context: c});
  await pick(page, "Order Event");
  await page.getByRole("button", {name: "▶ Watch"}).click();
  await byId(page, "ev-status").getByText("Watching", {exact: true}).waitFor();
  await page.evaluate(async () => { (await import("/inspector.js")).sfConn.sessionId = "FAKE_SESSION_NEW"; });
  expire();
  await page.getByText(/The connection was lost for a moment/).waitFor();
  await publish("AfterLogin");
  await byId(page, "ev-list").getByText("Status__c: AfterLogin").waitFor();
});

test("replay shows what Salesforce still has; a refused event says why", async () => {
  const page = await org.open("events");
  await pick(page, "Account Change Event");
  await page.getByLabel("Start with").selectOption("all");
  await page.getByRole("button", {name: "▶ Watch"}).click();
  const row = byId(page, "ev-list").locator(".ev-row").first();
  await row.getByText("UPDATE Account 001dN00000Acme1QAL").waitFor();
  await row.locator(".ev-head").click();
  await row.getByText('"changedFields"').waitFor();
  await page.getByRole("button", {name: "⏸ Pause"}).click();
  await pick(page, "Denied Event");
  await page.getByRole("button", {name: "▶ Watch"}).click();
  await page.getByText("/event/Denied__e: You don't have access to this event").waitFor();
  if (process.env.OUT) await page.screenshot({path: process.env.OUT + "/ev.png"});
});

test("publishing a test event asks first", async () => {
  const page = await org.open("events");
  let sent = 0;
  page.on("request", r => { if (r.method() === "POST" && /Order_Event__e$/.test(r.url())) sent++; });
  await page.getByRole("button", {name: "Publish test event…"}).click();
  await page.locator(".ev-publish select").selectOption("Order_Event__e");
  await page.waitForFunction(() => /Order_Number__c/.test(document.querySelector(".ev-body").value));
  await page.getByRole("button", {name: "Publish", exact: true}).click();
  await page.locator(".sf-confirm-dialog").getByRole("button", {name: "Cancel"}).click();
  assert.equal(sent, 0);
  await page.getByRole("button", {name: "Publish", exact: true}).click();
  await page.locator(".sf-confirm-dialog").getByRole("button", {name: "Publish"}).click();
  await page.getByText(/^Published \(/).waitFor();
  assert.equal(sent, 1);
});
