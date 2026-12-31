// A refreshed sandbox is a new org with a new id. Its earlier backups must
// still be found (proved by the refresh history), other orgs' must not.
import test from "node:test";
import assert from "node:assert/strict";
import "./fixtures/ui-stubs.js";
import {mergeSandboxes, backupOrigin} from "../../addon/core/sandboxes.js";
const {restoreData} = await import("../../addon/inspector/shared/sandbox-api.js");

const PROD = "acme.my.salesforce.com";
const [uat] = mergeSandboxes([{Id: "0GQ1", SandboxName: "UAT", LicenseType: "DEVELOPER"}], [
  {Id: "0GR1", SandboxInfoId: "0GQ1", Status: "Completed", StartDate: "2026-01-01T00:00:00Z", SandboxOrganization: "00D000000000OLD"},
  {Id: "0GR2", SandboxInfoId: "0GQ1", Status: "Completed", StartDate: "2026-06-01T00:00:00Z", SandboxOrganization: "00D000000000NEW"},
]);
const live = {host: "acme--uat.sandbox.my.salesforce.com", orgId: "00D000000000NEWEA2", isSandbox: true};
const old = {orgId: "00D000000000OLDEA2", orgHost: live.host, sandbox: "UAT", data: []};
const ctx = {row: uat, prodHost: PROD, org: live};

test("the refresh history keeps each copy's org id", () => {
  assert.deepEqual(uat.history.map(x => x.orgId), ["00D000000000NEW", "00D000000000OLD"]);
});

test("a backup from before the refresh belongs to the same sandbox", () => {
  assert.equal(backupOrigin(old, ctx), "earlier");
  assert.equal(backupOrigin({...old, orgId: "00D000000000NEW"}, ctx), "same");
  // Also while not logged in to the sandbox, and after a My Domain rename.
  assert.equal(backupOrigin(old, {...ctx, org: null}), "earlier");
  assert.equal(backupOrigin({...old, orgHost: "oldname--uat.sandbox.my.salesforce.com"}, ctx), "earlier");
});

test("without proof in the history the backup stays visible, unproven", () => {
  assert.equal(backupOrigin({...old, orgId: "00D000000000XXX"}, ctx), "unproven");
  assert.equal(backupOrigin({...old, orgId: "00D000000000XXX", orgHost: "acme--uat.my.salesforce.com"}, ctx), "unproven");
  assert.equal(backupOrigin(old, {...ctx, row: {...uat, process: null, history: []}}), "unproven");
});

test("other orgs' backups are rejected, whatever the sandbox is called", () => {
  assert.equal(backupOrigin({...old, orgId: "00D000000000BBB", orgHost: "clientb--uat.sandbox.my.salesforce.com"}, ctx), "");
  assert.equal(backupOrigin({...old, orgId: "00D000000000BBB", orgHost: "acme--qa.sandbox.my.salesforce.com", sandbox: "QA"}, ctx), "");
  assert.equal(backupOrigin({orgHost: "", sandbox: "UAT"}, ctx), "");
  assert.equal(backupOrigin(null, ctx), "");
  // The history proves the backup, but the org to restore into isn't this sandbox.
  const other = {host: "clientb--uat.sandbox.my.salesforce.com", orgId: "00D000000000BBBEA2", isSandbox: true};
  assert.equal(backupOrigin(old, {...ctx, org: other}), "");
});

test("restoreData: earlier copy yes, unproven only once confirmed, others never", async () => {
  assert.deepEqual(await restoreData(live, old, {row: uat, prodHost: PROD}), []);
  const unproven = {...old, orgId: "00D000000000XXX"};
  await assert.rejects(restoreData(live, unproven, {row: uat, prodHost: PROD}), /taken from/);
  assert.deepEqual(await restoreData(live, unproven, {row: uat, prodHost: PROD, originConfirmed: true}), []);
  const foreign = {...old, orgId: "00D000000000BBB", orgHost: "clientb--uat.sandbox.my.salesforce.com"};
  await assert.rejects(restoreData(live, foreign, {row: uat, prodHost: PROD, originConfirmed: true}), /taken from/);
  await assert.rejects(restoreData(live, old), /taken from/); // no history given: strict
});
