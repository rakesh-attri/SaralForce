// AI usage: tokens, time, input and output of every AI request. The full text
// stays in memory for this panel session only; the token totals (numbers, no
// text) are saved so "today" and "all time" survive a reload.
import {getSetting, setSetting} from "./storage.js";

export const USAGE_TOTALS_KEY = "sfoc_ai_usage_totals";
export const USAGE_TOAST_KEY = "sfoc_ai_usage_toast";
export const USAGE_EVENT = "ff-ai-usage";
const RING = 50;

// ── Provider usage shapes → {input, output, reasoning} ─────────────────────

const n = v => (Number.isFinite(Number(v)) ? Number(v) : 0);

// OpenAI and OpenAI-compatible: usage.{prompt_tokens, completion_tokens}.
export function usageFromOpenAI(u) {
  if (!u || typeof u !== "object") return null;
  const input = n(u.prompt_tokens ?? u.input_tokens);
  const output = n(u.completion_tokens ?? u.output_tokens);
  const reasoning = n(u.completion_tokens_details && u.completion_tokens_details.reasoning_tokens);
  const cached = n((u.prompt_tokens_details && u.prompt_tokens_details.cached_tokens) ?? (u.input_tokens_details && u.input_tokens_details.cached_tokens));
  return input || output ? {input, output, reasoning, cached} : null;
}

// Claude: usage.{input_tokens, output_tokens} (+ cache reads count as input).
export function usageFromClaude(u) {
  if (!u || typeof u !== "object") return null;
  const input = n(u.input_tokens) + n(u.cache_read_input_tokens) + n(u.cache_creation_input_tokens);
  const output = n(u.output_tokens);
  return input || output ? {input, output, reasoning: 0, cached: n(u.cache_read_input_tokens)} : null;
}

// Gemini: usageMetadata.{promptTokenCount, candidatesTokenCount, thoughtsTokenCount}.
export function usageFromGemini(u) {
  if (!u || typeof u !== "object") return null;
  const input = n(u.promptTokenCount);
  const reasoning = n(u.thoughtsTokenCount);
  const output = n(u.candidatesTokenCount) + reasoning;
  return input || output ? {input, output, reasoning, cached: n(u.cachedContentTokenCount)} : null;
}

// Rough token count when the provider reports none: about 4 characters a token.
export function estimateTokens(text) {
  const s = String(text || "");
  return s ? Math.max(1, Math.round(s.length / 4)) : 0;
}

// ── One recorded call ───────────────────────────────────────────────────────

export function buildEntry({feature, provider, model, messages, reply, usage, ms, error, cancelled, reused}, at = Date.now(), id = at) {
  const inputText = (messages || []).map(m => m && m.content).join("\n");
  const estimated = !usage;
  // A reused answer (same request earlier in this session) cost nothing.
  const input = reused ? 0 : usage ? usage.input : estimateTokens(inputText);
  const output = reused ? 0 : usage ? usage.output : estimateTokens(reply);
  return {
    id, at,
    feature: feature || "AI request",
    provider: provider || "", model: model || "",
    input, output, reasoning: usage ? usage.reasoning || 0 : 0, cached: usage ? usage.cached || 0 : 0,
    total: input + output, estimated: estimated && !reused, reused: !!reused,
    ms: Math.max(0, Math.round(ms || 0)),
    status: cancelled ? "cancelled" : error ? "error" : "ok",
    error: error ? String(error).slice(0, 500) : null,
    messages: (messages || []).map(m => ({role: m.role, content: String(m.content || "")})),
    reply: String(reply || "")
  };
}

const fmt = v => Number(v || 0).toLocaleString("en-US");

// "Explain SOQL · 1,240 in · 380 out · 1,620 tokens · 2.3 s"
export function formatUsage(e) {
  const secs = e.ms >= 1000 ? `${(e.ms / 1000).toFixed(1)} s` : `${e.ms} ms`;
  const tokens = `${e.estimated ? "≈ " : ""}${fmt(e.input)} in · ${fmt(e.output)} out · ${fmt(e.total)} tokens`;
  if (e.reused) return `${e.feature} · reused an identical earlier answer · 0 tokens`;
  const tail = (e.cached ? ` · ${fmt(e.cached)} cached` : "") + (e.status === "error" ? " · failed" : e.status === "cancelled" ? " · cancelled" : "");
  return `${e.feature} · ${tokens} · ${secs}${tail}`;
}

// ── Session log (memory) + saved totals (numbers only) ─────────────────────

const log = [];
let seq = 0;

export function aiUsageLog() {
  return log.slice();
}

export function clearAiUsageLog() {
  log.length = 0;
  emit(null);
}

export function sessionTotals(list = log) {
  return list.reduce((t, e) => ({calls: t.calls + 1, input: t.input + e.input, output: t.output + e.output, total: t.total + e.total}),
    {calls: 0, input: 0, output: 0, total: 0});
}

// Local calendar day, so "today" turns over at the user's midnight, not UTC's.
export function dayKey(at) {
  const d = new Date(at);
  const p = v => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Saved totals (numbers only, never text):
//   {day, today: {calls, total}, all: {calls, total, input, output, cached, reused},
//    days: {"YYYY-MM-DD": {calls, input, output, cached, reused,
//           f: {feature: {calls, tokens}}, m: {"provider|model": {calls, input, output, cached}}}}}
// "days" keeps the last KEEP_DAYS days. Older saves ({day, today, all}) carry over.
export const KEEP_DAYS = 90;
const zero = () => ({calls: 0, input: 0, output: 0, cached: 0, reused: 0});
export function addToTotals(totals, entry) {
  const t = totals && typeof totals === "object" ? totals : {};
  const day = dayKey(entry.at);
  const today = t.day === day ? t.today || {calls: 0, total: 0} : {calls: 0, total: 0};
  const all = {...zero(), total: 0, ...(t.all || {})};
  const days = {...(t.days || {})};
  const d = {...zero(), f: {}, m: {}, ...(days[day] || {})};
  const add = (o, e) => ({calls: (o.calls || 0) + 1, input: (o.input || 0) + (e.input || 0), output: (o.output || 0) + (e.output || 0), cached: (o.cached || 0) + (e.cached || 0)});
  Object.assign(d, add(d, entry));
  if (entry.reused) d.reused = (d.reused || 0) + 1;
  const fk = entry.feature || "AI request";
  d.f = {...d.f, [fk]: {calls: ((d.f[fk] || {}).calls || 0) + 1, tokens: ((d.f[fk] || {}).tokens || 0) + (entry.total || 0)}};
  const mk = `${entry.provider || "?"}|${entry.model || "?"}`;
  if (!entry.reused) d.m = {...d.m, [mk]: add(d.m[mk] || {}, entry)};
  days[day] = d;
  const keys = Object.keys(days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete days[k];
  return {
    day,
    today: {calls: today.calls + 1, total: today.total + entry.total},
    all: {...add(all, entry), total: (all.total || 0) + (entry.total || 0), reused: (all.reused || 0) + (entry.reused ? 1 : 0)},
    days
  };
}

export function savedTotalsRaw() {
  return getSetting(USAGE_TOTALS_KEY, null) || {};
}

export function savedTotals(now = Date.now()) {
  const t = getSetting(USAGE_TOTALS_KEY, null) || {};
  const key = dayKey(now);
  const d = t.days && t.days[key];
  // The day record is the same source the Totals view uses; older saves only have `today`.
  const today = d ? {calls: d.calls || 0, total: (d.input || 0) + (d.output || 0)}
    : t.day === key ? t.today || {calls: 0, total: 0} : {calls: 0, total: 0};
  return {today, all: t.all || {calls: 0, total: 0}};
}

export function showUsageToast() {
  return getSetting(USAGE_TOAST_KEY, true) !== false;
}

export function setShowUsageToast(on) {
  setSetting(USAGE_TOAST_KEY, !!on);
}

function emit(entry) {
  try {
    if (typeof window !== "undefined" && window.dispatchEvent) {
      window.dispatchEvent(new CustomEvent(USAGE_EVENT, {detail: entry}));
    }
  } catch (e) { /* no window (tests) */ }
}

export function recordAiCall(call) {
  const at = Date.now();
  const entry = buildEntry(call, at, `${at}-${++seq}`);
  log.unshift(entry);
  if (log.length > RING) log.length = RING;
  try { setSetting(USAGE_TOTALS_KEY, addToTotals(getSetting(USAGE_TOTALS_KEY, null), entry)); } catch (e) { /* ignore */ }
  emit(entry);
  return entry;
}
