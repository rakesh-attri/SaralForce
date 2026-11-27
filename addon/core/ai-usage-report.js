// The token dashboard: totals, a daily series, top features, models with
// estimated cost, and plain tips from the saved numbers (no text is ever
// stored). Pure, unit-tested.
import {priceFor, costOf, PRICES} from "./ai-pricing.js";
import {dayKey} from "./ai-usage.js";

const DAY = 86400e3;
const tokensOf = d => (d.input || 0) + (d.output || 0);

function dayCost(day, d, overrides) {
  let cost = 0;
  let priced = 0;
  let unpriced = 0;
  for (const [mk, v] of Object.entries(d.m || {})) {
    const [provider, model] = mk.split("|");
    if (provider === "Free (test)" || /^Free/.test(provider)) { priced += tokensOf(v); continue; }
    const c = costOf(v, priceFor(model, day, overrides));
    if (c == null) unpriced += tokensOf(v); else { cost += c; priced += tokensOf(v); }
  }
  return {cost, priced, unpriced};
}

// totals: the saved object from ai-usage.js. now: Date.now(). overrides: Settings prices.
export function usageReport(totals, {now = Date.now(), overrides = {}, lean = false} = {}) {
  const t = totals || {};
  const days = t.days || {};
  const keys = Object.keys(days).sort();
  const since = n => dayKey(now - (n - 1) * DAY);
  const range = n => {
    const out = {calls: 0, tokens: 0, input: 0, output: 0, cached: 0, cost: 0, unpriced: 0, reused: 0};
    for (const k of keys) {
      if (n && k < since(n)) continue;
      const d = days[k];
      const c = dayCost(k, d, overrides);
      out.calls += d.calls || 0; out.tokens += tokensOf(d); out.input += d.input || 0; out.output += d.output || 0;
      out.cached += d.cached || 0; out.cost += c.cost; out.unpriced += c.unpriced; out.reused += d.reused || 0;
    }
    return out;
  };
  const today = range(1);
  const d7 = range(7);
  const d30 = range(30);
  const d90 = range(0);
  const all = {calls: (t.all && t.all.calls) || d90.calls, tokens: (t.all && t.all.total) || d90.tokens};

  const daily = [];
  for (let i = 29; i >= 0; i--) {
    const k = dayKey(now - i * DAY);
    const d = days[k];
    daily.push({day: k, calls: d ? d.calls || 0 : 0, tokens: d ? tokensOf(d) : 0, cost: d ? dayCost(k, d, overrides).cost : 0});
  }

  const feat = new Map();
  const models = new Map();
  for (const k of keys.filter(x => x >= since(30))) {
    const d = days[k];
    for (const [f, v] of Object.entries(d.f || {})) {
      const o = feat.get(f) || {feature: f, calls: 0, tokens: 0};
      o.calls += v.calls || 0; o.tokens += v.tokens || 0;
      feat.set(f, o);
    }
    for (const [mk, v] of Object.entries(d.m || {})) {
      const [provider, model] = mk.split("|");
      const o = models.get(mk) || {provider, model, calls: 0, input: 0, output: 0, cached: 0, cost: 0, priced: true};
      o.calls += v.calls || 0; o.input += v.input || 0; o.output += v.output || 0; o.cached += v.cached || 0;
      const free = /^Free/.test(provider);
      const c = free ? 0 : costOf(v, priceFor(model, k, overrides));
      if (c == null) o.priced = false; else o.cost += c;
      models.set(mk, o);
    }
  }
  const byFeature = [...feat.values()].sort((a, b) => b.tokens - a.tokens).map(f => ({...f, share: d30.tokens ? f.tokens / d30.tokens : 0, avg: f.calls ? Math.round(f.tokens / f.calls) : 0}));
  const byModel = [...models.values()].sort((a, b) => b.cost - a.cost || (b.input + b.output) - (a.input + a.output));
  const avgPerCall = d30.calls ? Math.round(d30.tokens / d30.calls) : 0;
  const cacheShare = d30.input ? d30.cached / d30.input : 0;
  return {today, d7, d30, d90, all, daily, byFeature, byModel, avgPerCall, cacheShare, tips: tips({byFeature, byModel, d30, cacheShare, lean})};
}

// Cheaper sibling per provider, for the "switch model" tip.
const CHEAPER = {claude: "claude-haiku-5-5", openai: "gpt-6-luna", gemini: "gemini-4-hydrogen"};
const providerKey = (provider, model) => /claude/i.test(provider + model) ? "claude" : /gpt|openai/i.test(provider + model) ? "openai" : /gemini/i.test(provider + model) ? "gemini" : "";

function tips({byFeature, byModel, d30, cacheShare, lean}) {
  const out = [];
  const top = byFeature[0];
  if (top && top.share >= 0.4 && top.avg >= 8000 && !lean) {
    out.push({id: "lean", text: `${top.feature} uses ${Math.round(top.share * 100)}% of your tokens at about ${top.avg.toLocaleString("en-US")} per call. Lean mode sends shorter context and asks for shorter answers.`});
  }
  const claude = byModel.filter(m => providerKey(m.provider, m.model) === "claude");
  if (claude.reduce((s, m) => s + m.calls, 0) >= 5 && cacheShare < 0.05) {
    out.push({id: "cache", text: "Almost nothing was read from Claude's cache yet. SaralForce now marks long, repeated instructions for caching, which costs a tenth of normal input on repeat calls."});
  }
  const big = byModel[0];
  if (big && big.cost > 0.5) {
    const pk = providerKey(big.provider, big.model);
    const alt = CHEAPER[pk];
    const altPrice = alt && PRICES[alt];
    const p = alt && altPrice && !Array.isArray(altPrice) ? altPrice : null;
    if (p && alt !== big.model) {
      const altCost = costOf(big, p);
      if (altCost != null && altCost < big.cost * 0.6) {
        out.push({id: "model", text: `${big.model} cost about $${big.cost.toFixed(2)} in 30 days. The same calls on ${alt} would be about $${altCost.toFixed(2)}: fine for explaining, fixing SOQL and summaries; keep the bigger model for code.`});
      }
    }
  }
  if (d30.reused) out.push({id: "reused", text: `${d30.reused} identical request(s) reused an earlier answer instead of a new AI call.`});
  return out;
}
