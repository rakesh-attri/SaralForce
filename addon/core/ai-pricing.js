// Estimated AI cost: provider list prices in US dollars per million tokens.
// Checked against each provider's pricing page on PRICES_CHECKED; keep in step
// with the model lists in llm/llm-service.js (AGENTS.md). Pure, unit-tested.
//
//   in      input tokens (not cached)
//   cached  input tokens read from the provider's cache
//   out     output tokens (thinking tokens included)
// A list of entries with `until` (last day, YYYY-MM-DD) covers a price that
// changes on a date; the entry without `until` applies after.
// Sources: docs.anthropic.com/en/docs/about-claude/pricing,
// developers.openai.com/api/docs/pricing, ai.google.dev/gemini-api/docs/pricing.
export const PRICES_CHECKED = "2026-11-27";
// Your own prices, set in Settings → AI usage & cost: {model: {in, cached, out}}.
export const PRICE_OVERRIDES_KEY = "sfoc_ai_price_overrides";

export const PRICES = {
  // Anthropic (checked again on 2026-12-31)
  "claude-fable-5-2": {in: 8, cached: 0.2, out: 40},
  "claude-opus-5-6": {in: 4, cached: 0.2, out: 20},
  "claude-sonnet-5-6": {in: 2, cached: 0.1, out: 10},
  "claude-opus-5-5": {in: 4, cached: 0.2, out: 20},
  "claude-sonnet-5-5": {in: 2, cached: 0.1, out: 10},
  "claude-haiku-5-5": {in: 0.1, cached: 0.01, out: 0.5, note: "prompts up to 100,000 tokens"},
  "claude-fable-5-1": {in: 10, cached: 0.25, out: 50},
  "claude-sonnet-5": {in: 2, cached: 0.2, out: 10},
  "claude-opus-5": {in: 5, cached: 0.5, out: 25},
  "claude-opus-4-8": {in: 5, cached: 0.5, out: 25},
  "claude-haiku-4-5": {in: 1, cached: 0.1, out: 5},
  // OpenAI (standard tier)
  "gpt-6.2-astra": {in: 8, cached: 0.4, out: 40},
  "gpt-6.2-sol": {in: 2, cached: 0.1, out: 10},
  "gpt-6.1-sol": {in: 2, cached: 0.1, out: 10},
  "gpt-6.1-terra": {in: 1, cached: 0.05, out: 5},
  "gpt-6-astra": {in: 10, cached: 1, out: 50},
  "gpt-6-sol": {in: 2, cached: 0.2, out: 10},
  "gpt-6-luna": {in: 0.1, cached: 0.01, out: 0.5},
  "gpt-5.6-sol": {in: 4, cached: 0.4, out: 20},
  "gpt-5.6-terra": {in: 2, cached: 0.2, out: 12},
  "gpt-5.6-luna": {in: 0.2, cached: 0.02, out: 1.2},
  "gpt-5.5": {in: 5, cached: 0.5, out: 30, note: "under 272K context"},
  "gpt-5.5-pro": {in: 30, cached: 30, out: 180, note: "under 272K context"},
  "gpt-5.4": {in: 2.5, cached: 0.25, out: 15, note: "under 272K context"},
  "gpt-5.4-mini": {in: 0.75, cached: 0.075, out: 4.5},
  // Google (paid tier)
  "gemini-4-carbon": [{until: "2026-11-30", in: 2, cached: 0.1, out: 10}, {in: 4, cached: 0.2, out: 20}],
  "gemini-4-argon": [{until: "2026-11-30", in: 2, cached: 0.1, out: 10}, {in: 4, cached: 0.2, out: 20}],
  "gemini-4-neon": {in: 3, cached: 0.15, out: 15},
  "gemini-4-hydrogen": {in: 1.5, cached: 0.075, out: 7.5},
  "gemini-3.8-flash": [{until: "2026-12-31", in: 0.75, cached: 0.075, out: 3.75}, {in: 1.5, cached: 0.15, out: 7.5}],
  "gemini-3.6-flash": [{until: "2026-12-31", in: 0.75, cached: 0.075, out: 3.75}, {in: 1.5, cached: 0.15, out: 7.5}],
  "gemini-3.5-flash-lite": {in: 0.3, cached: 0.03, out: 2.5},
  "gemini-3.1-pro-preview": {in: 2, cached: 0.2, out: 12, note: "prompts up to 200K tokens"},
  "gemini-3.1-flash-lite": {in: 0.25, cached: 0.025, out: 1.5}
};

// OpenRouter ids look like "anthropic/claude-sonnet-5-5": priced as the model itself.
const bare = model => String(model || "").toLowerCase().replace(/^[a-z0-9-]+\//, "").replace(/:.*$/, "");

// The price that applied on `day` (YYYY-MM-DD), or null when unknown.
// overrides: {model: {in, cached, out}} set in Settings (they win).
export function priceFor(model, day, overrides = {}) {
  const id = bare(model);
  const own = overrides && (overrides[model] || overrides[id]);
  if (own && [own.in, own.out].every(v => Number.isFinite(Number(v)))) {
    return {in: Number(own.in), cached: Number.isFinite(Number(own.cached)) ? Number(own.cached) : Number(own.in), out: Number(own.out), custom: true};
  }
  // OpenRouter writes Claude versions with dots (claude-sonnet-5.5).
  const p = PRICES[id] || PRICES[id.replace(/^(claude-[a-z]+-\d+)\.(\d+)$/, "$1-$2")];
  if (!p) return null;
  if (!Array.isArray(p)) return p;
  return p.find(e => e.until && String(day || "") <= e.until) || p.find(e => !e.until) || p[p.length - 1];
}

// US dollars for {input, output, cached} tokens (input includes cached).
export function costOf(tokens, price) {
  if (!price || !tokens) return null;
  const cached = Math.min(Number(tokens.cached) || 0, Number(tokens.input) || 0);
  const fresh = (Number(tokens.input) || 0) - cached;
  return (fresh * price.in + cached * price.cached + (Number(tokens.output) || 0) * price.out) / 1e6;
}

// "$0.0042", "$1.27", "<$0.0001"; null → "no price".
export function formatCost(usd) {
  if (usd == null) return "no price";
  if (usd === 0) return "$0";
  if (usd < 0.0001) return "<$0.0001";
  return "$" + (usd < 0.01 ? usd.toFixed(4) : usd < 1 ? usd.toFixed(3) : usd.toFixed(2));
}
