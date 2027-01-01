import {test} from "node:test";
import assert from "node:assert/strict";
import {mockOrg} from "./helpers.js";

const org = mockOrg({setup: "/mock-release?reset=1"});
const classesInUat = async () => (await org.json("/mock-release")).target.ApexClass;

// Dialogs on the way (no manual steps, deploy, and so on) until `done` shows.
async function agreeUntil(page, done) {
  const yes = page.locator("button", {hasText: /^No steps/}).or(page.locator(".sf-confirm-dialog .sf-confirm-btn").last());
  for (let i = 0; i < 80; i++) {
    if (await done.count()) return;
    if (await yes.count()) await yes.first().click().catch(() => {});
    await page.waitForTimeout(250);
  }
  await done.waitFor({timeout: 1000});
}

test("a class is compared, deployed to UAT and rolled back", async () => {
  assert.ok(!(await classesInUat()).includes("InvoiceTax"));
  const page = await org.open("release");
  await page.getByLabel("Target org").first().click();
  await page.getByRole("option", {name: /UAT/}).first().click();
  await page.locator("button", {hasText: /^Compare$/}).last().click();
  await page.getByLabel("Deploy InvoiceTax", {exact: true}).check();
  await page.getByRole("button", {name: /Next: validate & deploy/}).click();
  const now = page.getByRole("button", {name: "Deploy now", exact: true});
  await agreeUntil(page, now);
  await now.click();
  await agreeUntil(page, page.getByText(/✓ Deployed to/));
  assert.ok((await classesInUat()).includes("InvoiceTax"));

  await page.getByRole("tab", {name: /Versions, rollback/}).click();
  const rollBack = page.getByRole("button", {name: "Roll back…"});
  if (!await rollBack.count()) await page.locator(".rel-hist-row, .rel-row").first().click();
  await rollBack.click();
  await page.getByRole("button", {name: "Prepare rollback →"}).click();
  const back = page.getByRole("button", {name: "Deploy now (RB)"});
  await agreeUntil(page, back);
  await back.click();
  await agreeUntil(page, page.getByText(/✓ Deployed to/));
  assert.ok(!(await classesInUat()).includes("InvoiceTax"), "the rollback deleted what the deploy added");
});
