import {test, beforeEach} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {createMask} from "../../addon/core/ai-mask.js";
import {askAi, askAiJson, clearReusedAnswers} from "../../addon/core/llm.js";
import {aiUsageLog, clearAiUsageLog} from "../../addon/core/ai-usage.js";
import {initSettings, setSetting, _resetSettingsForTests} from "../../addon/core/storage.js";

const ID = "001D000000IqhSLIAZ";
const SID = "00D5g000000Demo!AQEAQFakeSessionIdForTests_1234567890.abcDEF";
const masked = t => createMask().mask(t);

test("emails, record Ids, org addresses, cards and phone numbers are hidden", () => {
  assert.equal(masked("Jane <jane.doe+x@acme.co.uk> owns " + ID + "."), "Jane <[EMAIL_1]> owns [ID_001_1].");
  assert.equal(masked("https://acme--uat.sandbox.my.salesforce.com/" + ID.slice(0, 15)), "https://[ORG_1]/[ID_001_1]");
  assert.equal(masked("card 4111 1111 1111 1111, 378282246310005"), "card [CARD_1], [CARD_2]");
  for (const p of ["+44 20 7946 0958", "+919876543210", "(415) 555-1212", "415-555-1212", "415.555.1212"]) assert.equal(masked(`call ${p} now`), "call [PHONE_1] now", p);
  assert.equal(masked('MobilePhone=9876543210, "Phone": "020 7946 0958"'), 'MobilePhone=[PHONE_1], "Phone": "[PHONE_2]"');
});

test("the same value gets the same placeholder, also in another message; the same text always looks the same", () => {
  const list = [{role: "system", content: "s"}, {role: "user", content: `a@b.co and c@d.co, ${ID}`}, {role: "assistant", content: "c@d.co again"}];
  const a = createMask().messages(list);
  assert.deepEqual(a.map(m => m.content), ["s", "[EMAIL_1] and [EMAIL_2], [ID_001_1]", "[EMAIL_2] again"]);
  assert.deepEqual(createMask().messages(list), a);
  assert.equal(list[1].content.includes("a@b.co"), true, "the caller's messages stay as they are");
});

test("code, logs and queries keep what is not personal", () => {
  for (const t of [
    "@AuraEnabled(cacheable=true) public static List<Account> get() { return [SELECT Id FROM Account LIMIT 200]; }",
    "10:15:30.0 (1234567890123456)|CUMULATIVE_LIMIT_USAGE|[12]|Number of SOQL queries: 101 out of 100",
    "String token = getToken(); Integer n = 1234567890; Decimal d = 1234.5678; password = userInput;",
    "customerservicemgr 2026-12-31T10:15:30.000+0000 v68.0 1-2-3 192.168.10.20",
    "See https://help.salesforce.com/s/articleView?id=1 and https://login.salesforce.com",
    "WHERE CreatedDate = LAST_N_DAYS:30 AND Amount > 1000000 [EMAIL] arr[10]"
  ]) assert.equal(masked(t), t);
});

test("anything that gives access is hidden", () => {
  const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abcdefghijklmnop";
  const text = `sid=${SID} Authorization: Bearer ${SID} jwt ${jwt} key sk-ant-api03-abcdefghijklmnop1234 ghp_abcdefghijklmnopqrstuvwxyz0123 String s = 'x'; password = 'hunter22'; grant?client_secret=abcd1234&x=1`;
  const m = createMask();
  const out = m.mask(text);
  for (const s of [SID, jwt, "sk-ant", "ghp_", "hunter22", "abcd1234"]) assert.ok(!out.includes(s), s);
  assert.ok(out.includes("password = '[SECRET_") && out.includes("&x=1"));
  assert.ok(!m.unmask(out).includes("hunter22"), "not shown again in an answer");
  assert.equal(m.unmask(out, {secrets: true}), text, "but changed code comes back whole");
});

test("answers get the real values back, also while they stream", () => {
  const m = createMask();
  m.mask(`a@b.co ${ID}`);
  assert.equal(m.unmask("Ask [EMAIL_1] about [ID_001_1], not [EMAIL_9]."), `Ask a@b.co about ${ID}, not [EMAIL_9].`);
  for (const [part, shown] of [["Ask [", "Ask "], ["Ask [EMA", "Ask "], ["Ask [EMAIL_1", "Ask "], ["Ask [EMAIL_1]", "Ask a@b.co"], ["list[0", "list[0"]]) assert.equal(m.unmaskPartial(part), shown, part);
});

test("a placeholder the user typed themself is not taken for a hidden value", () => {
  const m = createMask();
  const [out] = m.messages([{role: "user", content: "Keep [EMAIL_1]; write to a@b.co"}]);
  assert.equal(out.content, "Keep [EMAIL_1]; write to [EMAIL_2]");
  assert.equal(m.unmask(out.content), "Keep [EMAIL_1]; write to a@b.co");
});

test("large text is masked quickly", () => {
  const t = Date.now();
  masked(("10:15:30.0 (123456789)|USER_DEBUG|[12]|DEBUG|Contact " + ID + " a@b.co\n").repeat(4000));
  for (const s of ["1 ".repeat(60000), "a.".repeat(60000), "+1-".repeat(40000), "-".repeat(120000), "password=".repeat(15000)]) masked(s);
  assert.ok(Date.now() - t < 4000, `took ${Date.now() - t} ms`);
});

// ── through askAi ──
beforeEach(async () => {
  _resetSettingsForTests();
  delete globalThis.chrome;
  const m = new Map([["llmConfig", JSON.stringify({provider: "openai", apiKey: "k", model: "m"})]]);
  globalThis.localStorage = {getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)};
  await initSettings();
  clearReusedAnswers();
  clearAiUsageLog();
});
const provider = reply => {
  const sent = [];
  return {sent, name: "Test", sendMessage: async (list, key, model, onChunk) => { sent.push(list); const t = typeof reply === "function" ? reply(list) : reply; if (onChunk) onChunk(t); return t; }};
};

test("askAi sends placeholders, explains them, and answers with the real values", async () => {
  const p = provider("Call [EMAIL_1]");
  const chunks = [];
  assert.equal(await askAi({system: "Help.", user: "who is a@b.co?", provider: p, onChunk: t => chunks.push(t)}), "Call a@b.co");
  assert.deepEqual(chunks, ["Call a@b.co"]);
  assert.match(p.sent[0][0].content, /^Help\.[\s\S]*\[EMAIL_1\]/);
  assert.equal(p.sent[0][1].content, "who is [EMAIL_1]?");
  assert.ok(!JSON.stringify(aiUsageLog()).includes("a@b.co"), "the usage log shows what was really sent and received");
  await askAi({system: "Help.", user: "hello", provider: p});
  assert.equal(p.sent[1][0].content, "Help.", "nothing hidden, nothing to explain");
});

test("structured answers come back complete, secrets included, and a retry is masked too", async () => {
  let n = 0;
  const p = provider(() => (++n === 1 ? "not json [EMAIL_1]" : '{"code": "x = \'[SECRET_1]\'; // [EMAIL_1]"}'));
  const r = await askAiJson({system: "s", user: "password = 'hunter22' a@b.co", provider: p});
  assert.equal(r.code, "x = 'hunter22'; // a@b.co");
  assert.ok(!JSON.stringify(p.sent).match(/hunter22|a@b\.co/));
});

test("a hidden value with a backslash comes back exactly as it was, also after a retry", async () => {
  const code = String.raw`c.password = 'ab\\tcd99'; c.key = "x";`;
  let n = 0;
  const p = {name: "P", sendMessage: async list => {
    assert.ok(!JSON.stringify(list).includes("cd99"));
    const body = list.find(m => m.role === "user").content;
    return ++n === 1 ? "no json here " + body : JSON.stringify({files: {"a.cls": body}, list: [body]});
  }};
  const r = await askAiJson({user: code, provider: p});
  assert.equal(n, 2);
  assert.deepEqual(r, {files: {"a.cls": code}, list: [code]});
});

test("every kind of org address in the manifest is hidden, public sites are not", () => {
  const manifest = JSON.parse(fs.readFileSync(new URL("../../addon/manifest.json", import.meta.url), "utf8"));
  const hosts = [...manifest.host_permissions, ...manifest.content_scripts.flatMap(c => c.matches)].map(m => m.replace(/^https:\/\/|\/\*$/g, ""));
  for (const h of new Set(hosts)) {
    if (!h.startsWith("*.")) continue; // login and test
    const host = h === "*.salesforce.com" ? "acme--uat.sandbox.my.salesforce.com" : "acme--uat" + h.slice(1);
    assert.ok(!masked(`see https://${host}/x`).includes("acme"), host);
  }
  for (const h of ["acme.my.site.com", "acme--c.documentforce.com", "usa123.salesforce.com", "acme.secure.force.com"]) assert.equal(masked(h), "[ORG_1]", h);
  for (const h of ["developer.force.com", "www.salesforce.com", "help.salesforce.com", "login.salesforce.mil", "mysite.com", "notforce.com"]) assert.equal(masked(h), h);
});

test("it can be switched off, except for the public Free (test) services", async () => {
  setSetting("sfoc_ai_mask", false);
  const p = provider("ok");
  await askAi({user: "a@b.co", provider: p});
  assert.equal(p.sent[0][0].content, "a@b.co");
  setSetting("llmConfig", {provider: "free_test", model: "auto"});
  await askAi({user: "a@b.co", provider: p});
  assert.equal(p.sent[1].at(-1).content, "[EMAIL_1]");
});
