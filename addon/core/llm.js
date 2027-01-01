// One entry point for every AI feature (SOQL fix, Apex check, log analysis,
// org audit, object builder). Reads the configured provider, sends the
// request, supports cancellation, and parses JSON replies with one repair
// attempt. Pure apart from the provider modules it calls.
import {getSavedConfig, hasValidConfig, getLLMProvider} from "../llm/llm-service.js";
import {parseJSONFromText} from "./object-builder-rules.js";
import {recordAiCall, estimateTokens} from "./ai-usage.js";
import {getSetting} from "./storage.js";
import {createMask, MASK_NOTE} from "./ai-mask.js";

// Token savers, set in Settings → AI usage:
//   lean   shorter context (log excerpts halved) and shorter answers
//   reuse  the same request in this panel session returns the earlier answer
//   limit  ask before sending a request above this many input tokens (0 = never)
export const AI_LEAN_KEY = "sfoc_ai_lean";
export const AI_REUSE_KEY = "sfoc_ai_reuse";
export const AI_LIMIT_KEY = "sfoc_ai_big_limit";
// Hide personal data (emails, phone numbers, record Ids…) in requests: on
// unless switched off, and always for the public Free (test) services.
export const AI_MASK_KEY = "sfoc_ai_mask";
export const aiMasks = provider => provider === "free_test" || getSetting(AI_MASK_KEY, true) !== false;
export const DEFAULT_BIG_LIMIT = 20000;
export const aiLean = () => getSetting(AI_LEAN_KEY, false) === true;
const aiReuse = () => getSetting(AI_REUSE_KEY, true) !== false;
export const aiBigLimit = () => { const v = Number(getSetting(AI_LIMIT_KEY, DEFAULT_BIG_LIMIT)); return Number.isFinite(v) && v >= 0 ? v : DEFAULT_BIG_LIMIT; };
// A context budget, halved in Lean mode.
export const aiBudget = chars => (aiLean() ? Math.round(chars / 2) : chars);
const LEAN_NOTE = "\n\nKeep the answer as short as it can be while still complete.";

// Answers by exact request, for this panel session only (memory, never saved).
const answers = new Map();
const REUSE_MS = 30 * 60e3;
// The panel registers a confirm dialog here: ({tokens, feature, model}) → Promise<boolean>.
let bigGuard = null;
export function setLargeRequestGuard(fn) { bigGuard = typeof fn === "function" ? fn : null; }
export function clearReusedAnswers() { answers.clear(); }

// Thrown (as message) when no provider is configured; callers already check
// for this exact string to show the "Set up AI" hint.
export const NO_LLM_CONFIG = "NO_LLM_CONFIG";

export function isAiConfigured() {
  return hasValidConfig();
}

function abortError() {
  const err = new Error("The AI request was cancelled");
  err.name = "AbortError";
  return err;
}

// Resolves with the provider's reply text. messages: [{role, content}], or
// pass system + user. onChunk(fullTextSoFar) streams when the provider can.
// feature names the call in the AI usage log (tokens, time, input, output).
// fresh: skip the reused answer and always ask the AI again.
export async function askAi(request) {
  const {text, mask} = await send(request);
  return mask ? mask.unmask(text) : text;
}

// → {text: the answer as it came, mask: what puts the hidden values back (null
// when nothing is hidden)}
async function send({system, user, messages, onChunk, signal, provider: providerOverride, feature, fresh = false} = {}) {
  const config = getSavedConfig();
  if (!config || !hasValidConfig()) throw new Error(NO_LLM_CONFIG);
  let list = messages ? messages.map(m => ({...m})) : [];
  if (!messages) {
    if (system) list.push({role: "system", content: system});
    list.push({role: "user", content: String(user || "")});
  }
  const instruct = note => {
    const sys = list.find(m => m.role === "system");
    if (sys) sys.content = String(sys.content || "") + note;
    else list.unshift({role: "system", content: note.trim()});
  };
  if (aiLean() && !providerOverride) instruct(LEAN_NOTE);
  // From here on `list` is what leaves this computer, and what the usage log
  // shows; answers are kept as they came and made readable per request.
  let mask = null;
  if (aiMasks(config.provider)) {
    mask = createMask();
    list = mask.messages(list);
    if (mask.count) instruct(MASK_NOTE);
  }
  if (signal && signal.aborted) throw abortError();
  const provider = providerOverride || getLLMProvider(config.provider);
  const key = providerOverride ? "" : JSON.stringify([config.provider, config.model, config.baseUrl || "", list]);
  const saved = key && aiReuse() && !fresh ? answers.get(key) : null;
  if (saved && Date.now() - saved.at < REUSE_MS) {
    recordAiCall({feature, provider: saved.provider, model: config.model, messages: list, reply: saved.text, ms: 0, reused: true});
    if (onChunk) onChunk(mask ? mask.unmask(saved.text) : saved.text);
    return {text: saved.text, mask};
  }
  const limit = aiBigLimit();
  if (bigGuard && limit > 0 && !providerOverride) {
    const tokens = estimateTokens(list.map(m => m.content).join("\n"));
    if (tokens > limit && !(await bigGuard({tokens, feature: feature || "AI request", model: config.model, provider: config.provider}))) throw abortError();
  }
  let usage = null;
  let streamed = "";
  const started = Date.now();
  const record = (extra) => recordAiCall({
    feature, provider: provider.name || config.provider, model: config.model, messages: list, usage,
    ms: Date.now() - started, ...extra
  });
  const call = provider.sendMessage(list, config.apiKey, config.model,
    onChunk ? (t) => { streamed = t; onChunk(mask ? mask.unmaskPartial(t) : t); } : null, config.baseUrl,
    {signal, onUsage: (u) => { if (u) usage = u; }});
  let raw;
  try {
    // Providers that cannot abort their transport still stop the caller here.
    raw = await (signal ? Promise.race([call, new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(abortError()), {once: true});
    })]) : call);
  } catch (e) {
    const cancelled = e && e.name === "AbortError";
    record({reply: streamed, error: cancelled ? null : (e && e.message) || String(e), cancelled});
    throw e;
  }
  const text = String(raw || "").trim();
  if (!text) {
    record({reply: "", error: "The AI returned an empty reply"});
    throw new Error("The AI returned an empty reply");
  }
  record({reply: text});
  if (key) {
    answers.set(key, {text, at: Date.now(), provider: provider.name || config.provider});
    if (answers.size > 60) answers.delete(answers.keys().next().value);
  }
  return {text, mask};
}

// Like askAi but returns a parsed JSON object. When the reply is not valid
// JSON (or validate(obj) returns an error string), asks once more with the
// problem spelled out before giving up.
export async function askAiJson({system, user, validate, signal, provider, feature, fresh = false} = {}) {
  const parse = ({text, mask}) => { const o = parseJSONFromText(text); return o && mask ? mask.unmaskData(o) : o; };
  const first = await send({system, user, signal, provider, feature, fresh});
  let parsed = parse(first);
  let problem = parsed ? (validate ? validate(parsed) : null) : "The reply was not valid JSON.";
  if (!problem) return parsed;

  const retry = await send({
    messages: [
      ...(system ? [{role: "system", content: system}] : []),
      {role: "user", content: String(user || "")},
      {role: "assistant", content: first.mask ? first.mask.unmask(first.text, {secrets: true}) : first.text},
      {role: "user", content: `${problem} Reply again with ONLY the JSON object, no other text.`}
    ],
    signal,
    provider,
    feature: `${feature || "AI request"} · retry`
  });
  parsed = parse(retry);
  problem = parsed ? (validate ? validate(parsed) : null) : "The reply was not valid JSON.";
  if (problem) {
    throw new Error("The AI did not return a usable answer (" + problem + "). Raw reply: " + retry.text.slice(0, 300));
  }
  return parsed;
}

const LOG_SIGNAL = /FATAL_ERROR|EXCEPTION_THROWN|System\.\w*Exception|VALIDATION_FAIL|FLOW_ELEMENT_ERROR|DML_EXCEPTION|LIMIT_USAGE_FOR_NS|USER_DEBUG/;
const LOG_ERROR = /FATAL_ERROR|EXCEPTION_THROWN|System\.\w*Exception|VALIDATION_FAIL|FLOW_ELEMENT_ERROR|DML_EXCEPTION/;

// Fits a debug log into maxChars for the AI without losing what matters:
// the head (context), every error/exception window (±context lines, errors
// first, then USER_DEBUG lines), and the tail (how it ended). Omitted spans
// are marked so the model knows the excerpt is partial.
export function excerptLog(body, maxChars = 12000, {context = 6} = {}) {
  maxChars = aiBudget(maxChars);
  const text = String(body || "");
  if (text.length <= maxChars) return text;
  const lines = text.split("\n");
  const keep = new Set();
  const budget = {used: 0};
  const take = (i) => {
    if (i < 0 || i >= lines.length || keep.has(i)) return true;
    const cost = lines[i].length + 1;
    if (budget.used + cost > maxChars * 0.92) return false;
    keep.add(i);
    budget.used += cost;
    return true;
  };

  const headLines = Math.min(40, lines.length);
  for (let i = 0; i < headLines && budget.used < maxChars * 0.15; i++) take(i);
  const tailStart = Math.max(headLines, lines.length - 40);
  for (let i = lines.length - 1; i >= tailStart && budget.used < maxChars * 0.3; i--) take(i);

  const errors = [];
  const debugs = [];
  lines.forEach((l, i) => {
    if (LOG_ERROR.test(l)) errors.push(i);
    else if (LOG_SIGNAL.test(l)) debugs.push(i);
  });
  outer:
  for (const group of [errors, debugs]) {
    for (const i of group) {
      const span = group === errors ? context : 1;
      for (let j = i - span; j <= i + span; j++) {
        if (!take(j)) break outer;
      }
    }
  }

  const out = [];
  let skipped = 0;
  for (let i = 0; i < lines.length; i++) {
    if (keep.has(i)) {
      if (skipped) out.push(`... [${skipped} line${skipped === 1 ? "" : "s"} omitted] ...`);
      skipped = 0;
      out.push(lines[i]);
    } else {
      skipped++;
    }
  }
  if (skipped) out.push(`... [${skipped} line${skipped === 1 ? "" : "s"} omitted] ...`);
  return out.join("\n");
}
