// Post-refresh: custom setting values that still point at production.
import test from "node:test";
import assert from "node:assert/strict";
import "./fixtures/ui-stubs.js";
import {toSandboxHosts} from "../../addon/core/sandboxes.js";
const {prodUrlSettings, replaceSettingValues} = await import("../../addon/inspector/shared/sandbox-api.js");

const PROD = "acme.my.salesforce.com";
const SBX = "acme--uat.sandbox.my.salesforce.com";
const swap = v => toSandboxHosts(v, PROD, SBX);

test("every Salesforce host of the production domain moves to the sandbox", () => {
  assert.equal(swap("https://acme.my.salesforce.com/x"), "https://acme--uat.sandbox.my.salesforce.com/x");
  assert.equal(swap("https://ACME.lightning.force.com/lightning/page/home"), "https://acme--uat.sandbox.lightning.force.com/lightning/page/home");
  assert.equal(swap("https://acme.my.site.com/help"), "https://acme--uat.sandbox.my.site.com/help");
  assert.equal(swap("https://acme.my.salesforce-sites.com"), "https://acme--uat.sandbox.my.salesforce-sites.com");
  assert.equal(swap("https://acme--c.vf.force.com/apex/P"), "https://acme--uat--c.sandbox.vf.force.com/apex/P");
  assert.equal(swap("https://acme.my.salesforce.com,https://acme.lightning.force.com"),
    "https://acme--uat.sandbox.my.salesforce.com,https://acme--uat.sandbox.lightning.force.com");
  assert.equal(swap("/login?u=https%3A%2F%2Facme.lightning.force.com"), "/login?u=https%3A%2F%2Facme--uat.sandbox.lightning.force.com");
});

test("hosts that aren't production's Salesforce hosts stay as they are", () => {
  for (const v of ["https://www.acme.com", "https://notacme.my.salesforce.com", "https://acme--qa.sandbox.lightning.force.com",
    "https://acme.my.salesforce.com.evil.example", "https://acme--uat.sandbox.my.salesforce.com", "support@acme.com", ""]) assert.equal(swap(v), v);
});

test("values are found by any of those hosts, and only changed ones count as updated", async () => {
  const sent = [];
  const rows = [{Id: "a1", Name: "Org", Url__c: "https://acme.lightning.force.com/x"}, {Id: "a2", Name: "Web", Url__c: "https://www.acme.com"},
    {Id: "a3", Name: "VF", Url__c: "https://acme--c.vf.force.com/apex/P"}, {Id: "a4", Name: "Sbx", Url__c: "https://acme--uat.sandbox.my.salesforce.com"}];
  const org = {host: SBX, conn: {client: {
    request: async (path, opts = {}) => {
      if (opts.method === "PATCH") { sent.push([path.split("/").pop(), opts.body]); return null; }
      return /describe$/.test(path) ? {fields: [{name: "Url__c", type: "url", updateable: true}]} : {sobjects: [{name: "Cfg__c", label: "Cfg", customSetting: true}]};
    },
    queryAll: async () => ({records: rows})
  }}};
  const found = await prodUrlSettings(org, PROD, SBX);
  assert.deepEqual(found.map(f => [f.id, f.fixable]), [["a1", true], ["a2", false], ["a3", true]]);
  const log = await replaceSettingValues(org, found, SBX, PROD);
  assert.deepEqual(sent, [["a1", {Url__c: "https://acme--uat.sandbox.lightning.force.com/x"}], ["a3", {Url__c: "https://acme--uat--c.sandbox.vf.force.com/apex/P"}]]);
  assert.deepEqual(log.map(x => [x.id, x.ok, !!x.unchanged]), [["a1", true, false], ["a2", false, true], ["a3", true, false]]);
});
