// AI Builder engine: "describe it, I'll build it". Pure apart from the
// `ask` and `loadContext` functions the caller passes in, so it runs (and is
// tested) without a browser, an org or an AI provider.
//
//   ask({system, user, signal, feature}) → Promise<object>   (askAiJson)
//   loadContext(key, {goal, request}) → Promise<ctx>         (ai-builder-api.js)
//
// Turn loop:
//   1. routeRequest: a small router prompt (only the kind list) returns
//      {understood, steps: [{kind, goal}], unclear}.
//   2. buildStep, per step: context → builder prompt → {questions} or
//      {spec} → validate → one repair pass → preview.
// Token-lean: the router sees only kind ids and examples; each builder sees
// only its trimmed context; a change sends the spec, never the chat.
import {KINDS, kindById} from "./kinds/index.js";

export const MAX_QUESTIONS = 3;
export const GUESS = "__guess__";
const str = v => (v == null ? "" : String(v));

// ── 1. Router ─────────────────────────────────────────────────────────
export function routerPrompt(kinds = KINDS) {
  return [
    "You route Salesforce build requests for SaralForce's AI Builder.",
    "Kinds you can build (id: label; example):",
    ...kinds.map(k => `- ${k.id}: ${k.label}; e.g. "${k.examples[0]}"`),
    "Split the request into steps, one per thing to build, in the order they must be built (a report before a dashboard that uses it, a folder before the report saved in it).",
    "Reply with JSON only: {\"understood\": one short line naming what will be built,",
    " \"steps\": [{\"kind\": one of the ids above, \"goal\": what this step builds, in the user's words}],",
    " \"unclear\": [parts of the request none of the kinds can build]}"
  ].join("\n");
}

const norm = t => ` ${str(t).toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;

// Offline router: keyword scores. Used when the AI's reply names no known
// kind, and by the unit tests. Several kinds can match ("report and a
// dashboard"); they come back in registry order (build order).
export function routeByKeywords(request, kinds = KINDS) {
  const text = norm(request);
  const scored = kinds.map(k => ({k, score: k.keywords.reduce((n, w) => n + (text.includes(norm(w)) ? norm(w).length : 0), 0)}))
    .filter(x => x.score > 0);
  if (!scored.length) return {understood: "", steps: [], unclear: [str(request)]};
  const best = Math.max(...scored.map(x => x.score));
  // Keep every kind clearly named, not weak side matches ("show me" in a list view request).
  const picked = scored.filter(x => x.score >= best / 2);
  const steps = picked.map(x => ({kind: x.k.id, goal: str(request).trim()}));
  return {understood: understoodLine(steps, kinds), steps, unclear: []};
}

// Cleans the router reply: known kinds only, at most 5 steps, a goal each.
export function parseRoute(raw, request, kinds = KINDS) {
  const r = raw && typeof raw === "object" ? raw : {};
  const steps = (Array.isArray(r.steps) ? r.steps : [])
    .map(s => ({kind: str(s && s.kind).trim(), goal: str(s && s.goal).trim() || str(request).trim()}))
    .filter(s => kinds.some(k => k.id === s.kind))
    .slice(0, 5);
  const unclear = (Array.isArray(r.unclear) ? r.unclear : []).map(str).filter(Boolean);
  if (!steps.length) {
    const kw = routeByKeywords(request, kinds);
    return {...kw, unclear: kw.steps.length ? unclear : kw.unclear};
  }
  return {understood: str(r.understood).trim() || understoodLine(steps, kinds), steps, unclear};
}

export async function routeRequest(request, {ask, signal, kinds = KINDS} = {}) {
  const text = str(request).trim();
  if (!text) throw new Error("Describe what you want to build first.");
  const raw = await ask({system: routerPrompt(kinds), user: `Request: ${text}`, signal, feature: "AI Builder · plan"});
  return parseRoute(raw, text, kinds);
}

// "A **report** + **a dashboard**" for the "What I understood" line.
export function understoodLine(steps, kinds = KINDS) {
  return steps.map(s => {
    const k = kinds.find(x => x.id === s.kind);
    return `A **${k ? k.label.toLowerCase() : s.kind}**`;
  }).join(" + ");
}

// ── 2. The plan: steps with their own state ───────────────────────────
let seq = 0;
export function createPlan(route) {
  return (route.steps || []).map(s => ({id: `s${Date.now().toString(36)}${++seq}`, kind: s.kind, goal: s.goal,
    status: "pending", answers: {}, questions: null, spec: null, errors: [], warnings: [], result: null}));
}

// First step that still needs work (not done, skipped or handed off).
export function nextStep(plan) {
  return (plan || []).find(s => !["done", "skipped", "handoff"].includes(s.status)) || null;
}

// ── 3. Questions ──────────────────────────────────────────────────────
// The AI's questions merged with the kind's own (same id → the kind's
// options and default fill gaps), unanswered only, at most 3.
export function mergeQuestions(kind, aiQuestions, answers = {}) {
  const list = Array.isArray(aiQuestions) ? aiQuestions : [];
  const out = [];
  for (const q of list) {
    if (!q) continue;
    const id = str(q.id || q.text).trim();
    if (!id || Object.prototype.hasOwnProperty.call(answers, id) || out.some(x => x.id === id)) continue;
    const known = ((kind && kind.questions) || []).find(x => x.id === id);
    const options = (Array.isArray(q.options) && q.options.length ? q.options : known ? known.options : [])
      .map(o => (typeof o === "string" ? {value: o, label: o} : {value: str(o.value != null ? o.value : o.label), label: str(o.label || o.value)}))
      .filter(o => o.value)
      .slice(0, 5);
    out.push({id, text: str(q.text || (known && known.text) || id), options,
      default: str(q.default != null && q.default !== "" ? q.default : known ? known.default : (options[0] && options[0].value) || GUESS)});
    if (out.length >= MAX_QUESTIONS) break;
  }
  return out;
}

// Answers with "Use your best guess" resolved to each question's default
// (or left to the AI as GUESS when there is none).
export function questionDefaults(questions, answers = {}) {
  const out = {...answers};
  for (const q of questions || []) {
    if (!Object.prototype.hasOwnProperty.call(out, q.id) || out[q.id] === GUESS || out[q.id] === "") {
      out[q.id] = q.default && q.default !== GUESS ? q.default : GUESS;
    }
  }
  return out;
}

// ── 4. The builder prompt ─────────────────────────────────────────────
export function builderSystem(kind, ctx) {
  const ids = (kind.questions || []).map(q => q.id).join(", ");
  return [
    `You build ONE Salesforce ${kind.label.toLowerCase()} for SaralForce's AI Builder.`,
    kind.prompt(ctx),
    "Reply with JSON only, one of:",
    `{"questions": [{"id", "text", "options": [{"value", "label"}], "default"}]} - at most ${MAX_QUESTIONS}, only what you can't guess sensibly${ids ? `; use these ids when they fit: ${ids}` : ""};`,
    "{\"spec\": {…}, \"note\": \"one short line on what you assumed\"}."
  ].join("\n");
}

export function builderUser({request, goal, answers, spec, change, mustSpec} = {}) {
  const lines = [];
  if (spec) {
    lines.push(`Current spec: ${JSON.stringify(spec)}`);
    if (change) lines.push(`Change: ${str(change).trim()}`);
    lines.push("Return the full updated spec; do not ask questions.");
    return lines.join("\n");
  }
  lines.push(`Request: ${str(request).trim()}`);
  if (goal && str(goal).trim() !== str(request).trim()) lines.push(`This step: ${str(goal).trim()}`);
  const a = answers && Object.keys(answers).length ? answers : null;
  if (a) {
    lines.push(`Answers: ${JSON.stringify(a)}`);
    if (Object.values(a).includes(GUESS)) lines.push(`Use your best guess for anything marked ${GUESS}.`);
  }
  if (mustSpec || a) lines.push("Return the spec now; do not ask more questions.");
  return lines.join("\n");
}

export function repairUser(spec, errors) {
  return [`Current spec: ${JSON.stringify(spec)}`,
    `Salesforce would reject it:\n- ${errors.join("\n- ")}`,
    "Fix only these problems and return the full spec; do not ask questions."].join("\n");
}

const specOf = reply => (reply && typeof reply === "object" ? (reply.spec && typeof reply.spec === "object" ? reply.spec : reply) : {});

// One step: questions, or a validated spec (after at most one repair pass).
// Returns {questions} or {spec, errors, warnings, note, context}.
export async function buildStep({kind, request, goal, answers, spec: current, change, loadContext, ask, signal, mustSpec = false}) {
  if (!kind) throw new Error("Unknown kind");
  if (kind.saving === "handoff") {
    const v = kind.validate({request: goal || request});
    return {spec: v.spec, errors: v.errors, warnings: v.warnings, note: "", context: null, handoff: true};
  }
  const feature = `AI Builder · ${kind.label}`;
  let ctx = await loadContext(current ? kind.contextKey(current) : "", {goal, request});
  const firstUser = builderUser({request, goal, answers, spec: current, change, mustSpec});
  const reply = await ask({system: builderSystem(kind, ctx), user: firstUser, signal, feature});
  const asking = reply && Array.isArray(reply.questions) && reply.questions.length && !reply.spec;
  if (asking && !current && !mustSpec && !(answers && Object.keys(answers).length)) {
    const questions = mergeQuestions(kind, reply.questions, answers || {});
    if (questions.length) return {questions, context: ctx};
  }
  if (asking) {
    // Asked again after answering: ask once more for the spec itself.
    const again = await ask({system: builderSystem(kind, ctx),
      user: builderUser({request, goal, answers: questionDefaults(mergeQuestions(kind, reply.questions, {}), answers || {}), mustSpec: true}), signal, feature});
    return finish(again);
  }
  return finish(reply);

  async function finish(r) {
    let spec = specOf(r);
    const note = str(r && r.note);
    ctx = await contextFor(spec, ctx);
    let v = kind.validate(spec, ctx);
    if (v.errors.length) {
      const fixed = await ask({system: builderSystem(kind, ctx), user: repairUser(v.spec, v.errors), signal, feature: feature + " · repair"});
      spec = specOf(fixed);
      ctx = await contextFor(spec, ctx);
      v = kind.validate(spec, ctx);
    }
    return {spec: v.spec, errors: v.errors, warnings: v.warnings, note, context: ctx};
  }

  // A spec on another report type / object needs that one's context.
  async function contextFor(spec, have) {
    const key = kind.contextKey(spec);
    if (!key || (have && have.key === key)) return have;
    try { return await loadContext(key, {goal, request}); } catch (e) { return have; }
  }
}

// A step's spec checked again after the Edit form changed it (no AI).
export function revalidate(kind, spec, ctx) {
  return kind.validate(spec, ctx);
}

// "Build something related": the follow-up request text for a kind, with
// the new item named so the next step can use it.
export function relatedRequest(rel, result) {
  const name = result && (result.label || result.name) ? ` "${result.label || result.name}"` : "";
  if (rel.kind === "dashboard") return `A dashboard from the report${name}`;
  if (rel.kind === "reportFolder") return `Share the folder of${name || " it"} with my team`;
  if (rel.kind === "report") return `${rel.label}${name ? ` (related to${name})` : ""}`;
  return rel.label;
}

export {KINDS, kindById};
