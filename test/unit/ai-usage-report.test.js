import test from "node:test";
import assert from "node:assert/strict";
import {addToTotals, buildEntry, usageFromOpenAI, usageFromGemini, KEEP_DAYS, formatUsage} from "../../addon/core/ai-usage.js";
import {priceFor, costOf, formatCost, PRICES, PRICE_OVERRIDES_KEY} from "../../addon/core/ai-pricing.js";
import {usageReport} from "../../addon/core/ai-usage-report.js";
import {LLM_PROVIDERS} from "../../addon/llm/llm-service.js";

const at = (d, h = 10) => new Date(2026, 10, d, h, 0, 0).getTime();
const entry = (day, feature, provider, model, input, output, cached = 0) =>
  ({...buildEntry({feature, provider, model, usage: {input, output, reasoning: 0, cached}, messages: [], reply: ""}, at(day)), at: at(day)});

test("cached tokens are read from each provider's usage", () => {
  assert.equal(usageFromOpenAI({prompt_tokens: 100, completion_tokens: 5, prompt_tokens_details: {cached_tokens: 80}}).cached, 80);
  assert.equal(usageFromGemini({promptTokenCount: 100, candidatesTokenCount: 5, cachedContentTokenCount: 60}).cached, 60);
});

test("totals keep days, features and models, and drop days past the limit", () => {
  let t = null;
  t = addToTotals(t, entry(20, "Explain SOQL", "Anthropic Claude", "claude-sonnet-5-5", 1000, 200, 600));
  t = addToTotals(t, entry(20, "Log analysis", "Anthropic Claude", "claude-sonnet-5-5", 9000, 400));
  t = addToTotals(t, entry(21, "Log analysis", "OpenAI", "gpt-6.2-sol", 5000, 300));
  assert.deepEqual(Object.keys(t.days), ["2026-11-20", "2026-11-21"]);
  assert.equal(t.days["2026-11-20"].calls, 2);
  assert.equal(t.days["2026-11-20"].cached, 600);
  assert.equal(t.days["2026-11-20"].f["Log analysis"].tokens, 9400);
  assert.equal(t.days["2026-11-20"].m["Anthropic Claude|claude-sonnet-5-5"].input, 10000);
  assert.equal(t.all.calls, 3);
  let many = null;
  for (let i = 0; i < KEEP_DAYS + 5; i++) many = addToTotals(many, {...entry(1, "x", "OpenAI", "gpt-6-luna", 1, 1), at: at(1) + i * 86400e3});
  assert.equal(Object.keys(many.days).length, KEEP_DAYS);
  assert.equal(many.all.calls, KEEP_DAYS + 5);
});

test("a reused answer costs nothing and is counted as reused", () => {
  const e = buildEntry({feature: "Explain SOQL", messages: [{role: "user", content: "x".repeat(4000)}], reply: "ok", reused: true});
  assert.equal(e.total, 0);
  assert.equal(e.reused, true);
  assert.match(formatUsage(e), /reused/);
  const t = addToTotals(null, {...e, at: at(5)});
  assert.equal(t.days["2026-11-05"].reused, 1);
});

test("prices: per model, by date, overrides and OpenRouter ids", () => {
  assert.deepEqual(priceFor("claude-sonnet-5-5", "2026-11-27"), {in: 2, cached: 0.1, out: 10});
  assert.equal(priceFor("gemini-4-argon", "2026-11-30").in, 2);
  assert.equal(priceFor("gemini-4-argon", "2026-12-01").in, 4);
  assert.equal(priceFor("anthropic/claude-sonnet-5-5", "2026-11-27").out, 10);
  assert.equal(priceFor("anthropic/claude-sonnet-5.5", "2026-11-27").out, 10);
  assert.equal(priceFor("openai/gpt-6-luna", "2026-11-27").in, 0.1);
  assert.equal(priceFor("my-model", "2026-11-27"), null);
  assert.deepEqual(priceFor("my-model", "2026-11-27", {"my-model": {in: 1, out: 2}}), {in: 1, cached: 1, out: 2, custom: true});
  // 1M fresh input + 1M cached + 1M output at Sonnet 5.5 prices.
  assert.equal(costOf({input: 2e6, cached: 1e6, output: 1e6}, priceFor("claude-sonnet-5-5")), 2 + 0.1 + 10);
  assert.equal(formatCost(null), "no price");
  assert.equal(formatCost(0.00002), "<$0.0001");
  assert.equal(formatCost(1.234), "$1.23");
});

test("every curated model in the provider lists has a price", () => {
  for (const id of ["openai", "claude", "gemini"]) {
    for (const m of LLM_PROVIDERS[id].models) assert.ok(PRICES[m], `${id}: ${m} has no price in ai-pricing.js`);
  }
});

test("report: ranges, daily series, top features, models with cost, tips", () => {
  let t = null;
  for (let i = 0; i < 6; i++) t = addToTotals(t, entry(25, "Log analysis", "Anthropic Claude", "claude-opus-5-5", 14000, 600));
  t = addToTotals(t, entry(26, "Explain SOQL", "OpenAI", "gpt-6.2-sol", 800, 100));
  t = addToTotals(t, entry(26, "Explain SOQL", "Free (LLM7)", "auto", 800, 100));
  t = addToTotals(t, entry(26, "Explain SOQL", "OpenAI compatible", "local-llama", 800, 100));
  const r = usageReport(t, {now: at(26, 12)});
  assert.equal(r.today.calls, 3);
  assert.equal(r.d7.calls, 9);
  assert.equal(r.daily.length, 30);
  assert.equal(r.daily[29].day, "2026-11-26");
  assert.equal(r.byFeature[0].feature, "Log analysis");
  assert.ok(r.byFeature[0].share > 0.9);
  const opus = r.byModel.find(m => m.model === "claude-opus-5-5");
  assert.ok(Math.abs(opus.cost - 6 * (14000 * 4 + 600 * 20) / 1e6) < 1e-9);
  assert.equal(r.byModel.find(m => m.model === "auto").cost, 0);
  assert.equal(r.byModel.find(m => m.model === "local-llama").priced, false);
  assert.ok(r.d7.unpriced > 0);
  assert.ok(r.tips.some(x => x.id === "lean"));
  assert.ok(r.tips.some(x => x.id === "cache"));
  assert.ok(!usageReport(t, {now: at(26, 12), lean: true}).tips.some(x => x.id === "lean"));
});

test("today in the drawer header comes from the day record, whatever order entries were added", async () => {
  const {setSetting, _resetSettingsForTests} = await import("../../addon/core/storage.js");
  const {savedTotals, USAGE_TOTALS_KEY} = await import("../../addon/core/ai-usage.js");
  _resetSettingsForTests();
  let t = addToTotals(null, entry(26, "x", "OpenAI", "gpt-6-luna", 100, 20));
  t = addToTotals(t, entry(20, "x", "OpenAI", "gpt-6-luna", 5, 5)); // an older day added last
  setSetting(USAGE_TOTALS_KEY, t);
  assert.deepEqual(savedTotals(at(26, 15)).today, {calls: 1, total: 120});
  assert.deepEqual(savedTotals(at(27, 9)).today, {calls: 0, total: 0});
  _resetSettingsForTests();
});

test("every AI usage setting is a stored setting (or it is lost on reload)", async () => {
  const {SETTING_KEYS} = await import("../../addon/core/storage.js");
  const llm = await import("../../addon/core/llm.js");
  for (const k of [llm.AI_LEAN_KEY, llm.AI_REUSE_KEY, llm.AI_LIMIT_KEY, PRICE_OVERRIDES_KEY, "sfoc_showcase"]) {
    assert.ok(SETTING_KEYS.includes(k), `${k} is missing from SETTING_KEYS in core/storage.js`);
  }
});
