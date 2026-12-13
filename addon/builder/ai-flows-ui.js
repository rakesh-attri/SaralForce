// ⚡ AI Flows: describe a Flow in plain English → a plan to approve (with at
// most three questions) → the real Flow metadata, drawn as a diagram →
// validate in Salesforce (nothing saved) → save as a Draft → Open in Flow
// Builder, Activate, Undo. Modelled on Salesforce's own "Build flows with AI".
// The diagram is drawn from the compiled Flow metadata itself, so it shows
// exactly what Salesforce gets.
import {askAiJson, isAiConfigured, NO_LLM_CONFIG} from "../core/llm.js";
import {normalizeFlowSpec, validateFlowSpec, autoFixFlow, diffSpecs, addFaultHandling, ELEMENT_LABEL} from "../core/ai-flows/spec.js";
import {decompileFlow, mergeKept} from "../core/ai-flows/decompile.js";
import {compileFlow} from "../core/ai-flows/compile.js";
import {flowToXml} from "../core/ai-flows/flow-xml.js";
import {SAMPLES, TIPS, planSystem, planUser, specSystem, specUser, parsePlan, chatSystem, chatUser} from "../core/ai-flows/prompts.js";
import {orgUrl} from "../inspector/shared/ai-builder-api.js";
import {flowStory, simpleFlowDiagram} from "../core/flow-story.js";
import {flowDiagram} from "../core/org-guide.js";
import {flowSteps} from "../core/metadata.js";
import {apiVersion} from "../inspector.js";
import {flowContext, objectsOfSpec, flowExists, validateInSalesforce, saveFlow, activateFlow, undoFlow, listFlows, loadFlowVersion} from "../inspector/shared/ai-flows-api.js";
import {Diagram} from "../inspector/tabs/org-guide.js";
import {confirmDialog} from "../ui/confirm.js";
import {typedConfirm} from "../ui/confirm-typed.js";

const h = React.createElement;
const errText = e => (e && e.message === NO_LLM_CONFIG ? "AI isn't set up yet: add a provider and key in Settings."
  : e && e.name === "AbortError" ? "Stopped." : (e && e.message) || String(e));
const GUESS = "__guess__";

// ── Keeping the session (memory for this panel + localStorage per org) ──
const KEY = "sfoc_aflow_session";
const RECENT = "sfoc_aflow_recent";
const KEEP_MS = 24 * 3600e3;
const live = {};
const k = (base, host) => `${base}_${host || "default"}`;
function loadSession(host) {
  if (live[host]) return live[host];
  try {
    const raw = JSON.parse(localStorage.getItem(k(KEY, host)) || "null");
    if (raw && Date.now() - raw.at < KEEP_MS) {
      const s = raw.session;
      // Work that was cut off comes back as something to retry.
      if (s && /^(planning|building)$/.test(s.stage)) return {...s, stage: s.spec ? "flow" : s.plan ? "plan" : "error", error: s.spec || s.plan ? "" : "Stopped when you left. Start again."};
      return s;
    }
  } catch (e) { /* unreadable: start fresh */ }
  return null;
}
function keepSession(host, s) {
  live[host] = s;
  try {
    if (!s) localStorage.removeItem(k(KEY, host));
    else localStorage.setItem(k(KEY, host), JSON.stringify({at: Date.now(), session: {...s, sf: s.sf && s.sf.status === "running" ? null : s.sf}}));
  } catch (e) { /* storage full: memory still works */ }
}
const loadRecent = host => { try { return JSON.parse(localStorage.getItem(k(RECENT, host)) || "[]"); } catch (e) { return []; } };
function addRecent(host, item) {
  const list = [item, ...loadRecent(host).filter(x => x.id !== item.id)].slice(0, 10);
  try { localStorage.setItem(k(RECENT, host), JSON.stringify(list)); } catch (e) { /* ignore */ }
  return list;
}

// A step's settings in plain words, from the spec (what the user asked for).
const valText = v => (v && typeof v === "object" ? (v.ref ? "{" + v.ref + "}" : "") : String(v == null ? "" : v));
const condText = c => `${c.left || c.field} ${c.op} ${valText(c.value)}`;
export function stepSettings(e) {
  if (!e) return [];
  const out = [];
  const add = (k, v) => { if (v != null && v !== "" && !(Array.isArray(v) && !v.length)) out.push([k, v]); };
  add("Object", e.object);
  if (e.record) add("Records", e.record === "$Record" ? "The record that started the flow" : e.record);
  add("Filters", (e.filters || []).map(condText).join(" AND "));
  if (e.type === "getRecords") add("Gets", e.getFirst ? "Only the first record" : "All matching records");
  add("Fields set", Object.entries(e.fields || {}).map(([k, v]) => `${k} = ${valText(v)}`).join(" · "));
  add("Assigns", (e.items || []).map(a => `${a.to} ${a.op === "add" ? "+=" : "="} ${valText(a.value)}`).join(" · "));
  for (const o of e.outcomes || []) add(`If "${o.label}"`, o.conditions.map(condText).join(o.logic === "or" ? " OR " : " AND "));
  if (e.type === "loop") add("For each item in", e.collection);
  add("To", (e.to || []).map(valText).join(", "));
  add("Subject", e.subject);
  add(e.type === "postToChatter" ? "Post on" : "Target", valText(e.target));
  add("Message", e.message || e.body);
  add("Notification type", e.notificationType);
  add("Recipients", (e.recipients || []).map(valText).join(", "));
  add("Title", e.title);
  add("Flow", e.flow);
  return out;
}

// The spec inside an AI reply, or null when the reply carries none.
const specFrom = r => {
  const x = r && typeof r === "object" ? (r.spec && typeof r.spec === "object" ? r.spec : Array.isArray(r.elements) ? r : null) : null;
  return x && Array.isArray(x.elements) ? x : null;
};

const FixIt = ({onFix, busy}) => h("button", {type: "button", className: "aib-fix", disabled: busy, onClick: onFix, title: "Fix this problem"}, "🔧 Fix it");

// ── Plan card (like "Ask Flow AI Agent") ──────────────────────────────
function PlanCard({s, busy, actions}) {
  const [picked, setPicked] = React.useState(s.answers || {});
  const [change, setChange] = React.useState("");
  const [editing, setEditing] = React.useState(false);
  const p = s.plan || {};
  const pick = (id, v) => setPicked({...picked, [id]: v});
  return h("div", {className: "afl-card afl-plan"},
    h("div", {className: "afl-card-h"}, h("span", {className: "afl-bot", "aria-hidden": "true"}, "⚡"), "The plan"),
    h("p", null, h("b", null, p.title || "New flow"), p.trigger ? ` · ${p.trigger}` : ""),
    p.steps.length > 0 && h("ol", {className: "afl-plan-steps"}, p.steps.map((t, i) => h("li", {key: i}, t))),
    p.notes.length > 0 && h("ul", {className: "afl-plan-notes"}, p.notes.map((t, i) => h("li", {key: i}, t))),
    (s.questions || []).length > 0 && h("div", {className: "afl-questions"},
      s.questions.map(q => h("div", {key: q.id, className: "aib-q"},
        h("div", {className: "aib-q-t"}, q.text),
        h("div", {className: "aib-chips", role: "radiogroup", "aria-label": q.text},
          q.options.map(o => h("button", {key: o.value, type: "button", role: "radio", "aria-checked": picked[q.id] === o.value,
            className: "aib-chip" + (picked[q.id] === o.value ? " on" : ""), onClick: () => pick(q.id, o.value)}, o.label)),
          h("button", {type: "button", className: "aib-chip aib-chip-guess" + (picked[q.id] === GUESS ? " on" : ""), onClick: () => pick(q.id, GUESS)}, "Use your best guess"))))),
    editing
      ? h("div", {className: "aib-change"},
        h("input", {value: change, autoFocus: true, placeholder: "e.g. also skip leads whose company is blank", "aria-label": "Change the plan",
          onChange: e => setChange(e.target.value), onKeyDown: e => { if (e.key === "Enter" && change.trim()) { actions.editPlan(change); setChange(""); setEditing(false); } }}),
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy || !change.trim(), onClick: () => { actions.editPlan(change); setChange(""); setEditing(false); }}, "Update plan"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => setEditing(false)}, "Cancel"))
      : h("div", {className: "aib-actions"},
        h("button", {className: "btn btn-primary btn-sm", disabled: busy, onClick: () => actions.build(picked)}, "Create Flow"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => setEditing(true)}, "Edit Plan")));
}

// ── Chat about the flow: Plan (propose, then Apply) or Do (apply now) ──
function FlowChat({s, busy, actions}) {
  const [msg, setMsg] = React.useState("");
  const endRef = React.useRef(null);
  const chat = s.chat || [];
  const mode = s.mode || "plan";
  React.useEffect(() => { if (endRef.current && endRef.current.scrollIntoView) endRef.current.scrollIntoView({block: "nearest"}); }, [chat.length, busy]);
  const send = () => { if (msg.trim() && !busy) { actions.chat(msg); setMsg(""); } };
  return h("div", {className: "afl-chat"},
    h("div", {className: "afl-chat-h"},
      h("b", null, "✨ Chat about this flow"),
      h("div", {className: "afl-modes", role: "radiogroup", "aria-label": "Chat mode"},
        [["plan", "Plan first"], ["do", "Do it"]].map(([id, label]) => h("button", {key: id, type: "button", role: "radio", "aria-checked": mode === id,
          className: "afl-mode" + (mode === id ? " on" : ""), onClick: () => actions.setMode(id)}, label))),
      h("span", {className: "aib-meta"}, mode === "plan" ? "Proposes changes; you Apply them." : "Changes the flow right away.")),
    chat.length > 0 && h("div", {className: "afl-chat-list"},
      chat.map((m, i) => h("div", {key: i, className: "afl-msg afl-msg-" + m.role},
        h("div", {className: "afl-msg-t"}, m.text),
        m.changes && m.changes.length > 0 && h("ul", {className: "afl-changes"}, m.changes.map((c, j) => h("li", {key: j}, c))),
        m.status === "pending" && h("div", {className: "aib-actions"},
          h("button", {className: "btn btn-primary btn-sm", disabled: busy, onClick: () => actions.applyProposal(i)}, "Apply"),
          h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => actions.discardProposal(i)}, "Discard")),
        m.status === "applied" && h("div", {className: "afl-msg-s ok"}, "✓ Applied" + (m.left ? ` · ${m.left} problem${m.left === 1 ? "" : "s"} still to fix` : "")),
        m.status === "discarded" && h("div", {className: "afl-msg-s"}, "Discarded")))),
    busy && h("div", {className: "aib-meta aib-wait"}, h("span", {className: "aib-dot"}), "Thinking…"),
    h("div", {ref: endRef}),
    h("div", {className: "aib-change"},
      h("input", {value: msg, placeholder: mode === "plan" ? "Ask or describe a change, e.g. why can't I save? · also skip contacts without an email" : "Describe a change, e.g. add a fault path that emails the admin",
        "aria-label": "Message about this flow", onChange: e => setMsg(e.target.value), onKeyDown: e => { if (e.key === "Enter") send(); }}),
      h("button", {className: "btn btn-secondary btn-sm", disabled: busy || !msg.trim(), onClick: send}, "Send")));
}

// ── Pick an existing flow to change ───────────────────────────────────
function FlowPicker({busy, onPick}) {
  const [flows, setFlows] = React.useState(null);
  const [q, setQ] = React.useState("");
  const [err, setErr] = React.useState("");
  const load = () => { setErr(""); setFlows("loading"); listFlows().then(setFlows, e => { setErr(errText(e)); setFlows(null); }); };
  const list = Array.isArray(flows) ? flows.filter(f => !q.trim() || `${f.label} ${f.apiName} ${f.object}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 50) : [];
  const kind = f => (/^Record/.test(f.trigger) ? `Record-triggered${f.object ? " · " + f.object : ""}` : f.trigger === "Scheduled" ? "Scheduled" : "Autolaunched");
  return h("div", {className: "afl-pick"},
    h("div", {className: "afl-label"}, "Or change an existing flow"),
    !Array.isArray(flows)
      ? h("button", {type: "button", className: "btn btn-secondary btn-sm", disabled: busy || flows === "loading", onClick: load}, flows === "loading" ? "Loading flows…" : "Pick a flow…")
      : h("div", null,
        h("input", {className: "afl-pick-q", value: q, autoFocus: true, placeholder: `Search ${flows.length} flows…`, "aria-label": "Search flows", onChange: e => setQ(e.target.value)}),
        h("div", {className: "afl-pick-list", role: "list"}, list.length ? list.map(f => h("button", {key: f.apiName, type: "button", role: "listitem", className: "afl-pick-row", disabled: busy || !f.versionId,
          onClick: () => onPick(f)},
          h("b", null, f.label), h("span", {className: "aib-meta"}, `${f.apiName} · ${kind(f)}`), h("span", {className: "afl-pill" + (f.active ? " on" : "")}, f.active ? "Active" : "Inactive")))
          : h("div", {className: "aib-meta"}, "No flows match."))),
    h("div", {className: "aib-meta"}, "Record-triggered, scheduled and autolaunched flows. Saving adds a new Draft version; the active version keeps running."),
    err && h("div", {className: "aib-errors", role: "alert"}, err));
}

// ── Add fault handling (one click) ─────────────────────────────────────
function FaultTool({s, busy, actions}) {
  const [open, setOpen] = React.useState(false);
  const [to, setTo] = React.useState("");
  if (!open) return h("button", {type: "button", className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => setOpen(true),
    title: "Give every step that can fail a fault path"}, "🛡 Add fault handling");
  return h("div", {className: "afl-fault"},
    h("input", {value: to, placeholder: "Email to (blank: the running user)", "aria-label": "Email the error to", onChange: e => setTo(e.target.value)}),
    h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => { actions.addFault({mode: "email", to: to.trim()}); setOpen(false); }}, "Email the error"),
    s.spec.type === "record" && h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => { actions.addFault({mode: "error"}); setOpen(false); }}, "Stop the save with the error"),
    h("button", {className: "btn btn-secondary btn-sm", onClick: () => setOpen(false)}, "Cancel"));
}

// ── The flow: diagram + side panel ─────────────────────────────────────
function FlowView({s, busy, actions, sfHost}) {
  const meta = s.meta;
  const [simple, setSimple] = React.useState(false);
  const [tab, setTab] = React.useState("step");
  const [sel, setSel] = React.useState(null);
  const [editJson, setEditJson] = React.useState("");
  // Problems block saving: show them as soon as there are any.
  React.useEffect(() => { if (s.errors.length || (s.sf && s.sf.status === "fail")) setTab("problems"); }, [s.errors.length, s.sf && s.sf.status]);
  const graph = React.useMemo(() => (simple ? simpleFlowDiagram(meta) : flowDiagram(meta)), [meta, simple]);
  const steps = React.useMemo(() => flowSteps(meta), [meta]);
  const story = React.useMemo(() => flowStory(meta), [meta]);
  const xml = React.useMemo(() => flowToXml(meta), [meta]);
  const spec = s.spec;
  const selName = sel && sel.replace(/^f:/, "");
  const selStep = selName && steps.steps.find(x => x.name === selName);
  const selSpec = selName && spec.elements.find(e => e.id === selName);
  React.useEffect(() => { setEditJson(selSpec ? JSON.stringify(selSpec, null, 2) : ""); }, [selName, s.spec]);
  const problems = [...s.errors.map(t => ({t, kind: "error"})), ...((s.sf && s.sf.problems) || []).map(t => ({t, kind: "sf"}))];
  const saved = s.saved;
  const startLine = [...new Set(steps.start.details)].filter(d => !/^When a .* is (created|updated)$/i.test(d) || steps.start.details.length < 2).join(" · ");
  return h("div", {className: "afl-flow"},
    h("div", {className: "afl-flow-h"},
      h("div", null,
        h("div", {className: "afl-title"}, spec.label, h("span", {className: "afl-pill"}, saved ? (saved.active ? "Active" : "Draft · saved") : "Not saved")),
        h("div", {className: "aib-meta"}, `${spec.apiName} · ${story.kind ? story.kind.label : "Flow"}${startLine ? " · " + startLine : ""}`)),
      h("div", {className: "afl-flow-tools"},
        !saved && h(FaultTool, {s, busy, actions}),
        h("label", {className: "afl-toggle"}, h("input", {type: "checkbox", checked: simple, onChange: e => setSimple(e.target.checked)}), " Simple view"))),
    s.existing && h("div", {className: "aib-note afl-existing"}, `Changing ${s.existing.label} (version ${s.existing.version || "?"}${s.existing.active ? ", active" : ""}). Saving adds a new Draft version.`,
      s.kept && s.kept.labels.length > 0 ? ` ${s.kept.labels.length} step${s.kept.labels.length === 1 ? " is" : "s are"} kept exactly as they are: ${s.kept.labels.map(x => x.label).join(", ")}.` : ""),
    s.note && h("div", {className: "aib-note"}, "✨ " + s.note),
    h("div", {className: "afl-grid"},
      h("div", {className: "afl-canvas"},
        h(Diagram, {graph, title: spec.label, onNodeClick: id => { setSel(id); setTab("step"); }, linkable: id => !/^f:(start|end)$/.test(id), maxHeight: 560})),
      h("div", {className: "afl-side"},
        h("div", {className: "afl-tabs", role: "tablist"},
          [["step", "Step"], ["steps", "Steps"], ["problems", `Problems${problems.length ? " · " + problems.length : ""}`], ["xml", "Metadata"]].map(([id, label]) =>
            h("button", {key: id, role: "tab", "aria-selected": tab === id, className: "afl-tab" + (tab === id ? " on" : "") + (id === "problems" && problems.length ? " bad" : ""),
              onClick: () => setTab(id)}, label))),
        tab === "step" && (selStep
          ? h("div", {className: "afl-step"},
            h("div", {className: "afl-step-t"}, selStep.icon ? selStep.icon + " " : "", selStep.label),
            h("div", {className: "aib-meta"}, `${selStep.typeLabel} · ${selStep.name}`),
            selSpec ? h("dl", {className: "afl-dl"}, stepSettings(selSpec).flatMap(([k, v]) => [h("dt", {key: k + "t"}, k), h("dd", {key: k + "d"}, v)]))
              : h("div", null,
                s.kept && s.kept.ids[selName] && h("div", {className: "aib-meta afl-kept"}, "Kept as it is: SaralForce doesn't edit this kind of step. Change it in Flow Builder."),
                h("ul", {className: "afl-kv"}, selStep.details.map((d, i) => h("li", {key: i}, d)))),
            selStep.next.length > 0 && h("div", {className: "aib-meta"}, "Then: " + selStep.next.map(n => `${n.label ? n.label + " → " : ""}${n.target || "End"}`).join(" · ")),
            selSpec && !saved && h("details", {className: "aib-json"}, h("summary", null, "Edit this step"),
              h("textarea", {value: editJson, rows: 10, spellCheck: false, "aria-label": "Step settings", onChange: e => setEditJson(e.target.value)}),
              h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => actions.editStep(selName, editJson)}, "Apply")))
          : h("div", {className: "aib-meta"}, "Click a step in the diagram to see how it's set up.")),
        tab === "steps" && h("ol", {className: "afl-story"}, story.steps.map(st => h("li", {key: st.n}, st.icon ? st.icon + " " : "", st.text))),
        tab === "problems" && (problems.length
          ? h("ul", {className: "aib-errors afl-problems"}, problems.map((p, i) => h("li", {key: i, className: "aib-problem"},
            h("span", null, p.kind === "sf" ? "Salesforce: " + p.t : p.t), !saved && h(FixIt, {busy, onFix: () => actions.fix(p.t)}))))
          : h("div", {className: "aib-meta"}, s.sf && s.sf.status === "ok" ? "✓ Salesforce accepts this flow (validated, nothing saved)." : "No problems found here. Validate in Salesforce to be sure.")),
        tab === "xml" && h("div", null,
          h("button", {className: "btn btn-secondary btn-sm", onClick: () => navigator.clipboard && navigator.clipboard.writeText(xml)}, "Copy XML"),
          h("pre", {className: "afl-xml"}, xml)),
        s.warnings.length > 0 && h("ul", {className: "aib-warnings"}, s.warnings.map((w, i) => h("li", {key: i}, w))))),
    !saved && problems.length > 0 && h("div", {className: "aib-errors afl-blockers", role: "alert"},
      h("b", null, s.errors.length ? `Fix ${s.errors.length === 1 ? "this problem" : `these ${s.errors.length} problems`} before saving:` : "Salesforce rejected the validation:"),
      h("ul", null, problems.map((p, i) => h("li", {key: i, className: "aib-problem"},
        h("span", null, p.kind === "sf" ? "Salesforce: " + p.t : p.t), h(FixIt, {busy, onFix: () => actions.fix(p.t)}))))),
    !saved && h(FlowChat, {s, busy, actions}),
    !saved && h("div", {className: "aib-actions afl-actions"},
      h("button", {className: "btn btn-secondary btn-sm", disabled: busy || s.errors.length > 0, onClick: actions.validate,
        title: s.errors.length ? "Fix the problems first" : "A validate-only deploy: nothing is saved"},
        s.sf && s.sf.status === "running" ? "Validating…" : "Validate in Salesforce"),
      h("button", {className: "btn btn-primary btn-sm", disabled: busy || s.errors.length > 0, onClick: actions.save,
        title: s.errors.length ? "Fix the problems first" : "Saves it as a Draft (inactive); asks first"}, "Save to Salesforce"),
      s.sf && s.sf.status === "ok" && h("span", {className: "afl-ok"}, "✓ Validated")),
    saved && h("div", {className: "aib-result afl-result" + (saved.undone ? " undone" : "")},
      h("div", {className: "aib-result-t"}, saved.undone ? `Undone: version ${saved.version || ""} of ${saved.name} was deleted.`
        : `✓ Saved ${saved.name}${saved.version ? " version " + saved.version : ""} as ${saved.active ? "Active" : "a Draft (inactive)"}.`),
      !saved.undone && h("div", {className: "aib-actions"},
        h("a", {className: "btn btn-primary btn-sm", href: saved.url, target: "_blank", rel: "noopener noreferrer"}, "Open in Salesforce ↗"),
        !saved.active && h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: actions.activate}, "Activate"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: actions.undo}, "Undo"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: actions.reopen, title: "Keep changing it and save another version"}, "Change and save a new version"))),
    sfHost ? null : null);
}

// ── The tab ────────────────────────────────────────────────────────────
export function AiFlows({sfHost, onOpenSettings, initialRequest}) {
  const [s, setS] = React.useState(() => loadSession(sfHost));
  const [input, setInput] = React.useState(initialRequest || "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [recent, setRecent] = React.useState(() => loadRecent(sfHost));
  const ref = React.useRef(s);
  const ctxRef = React.useRef(null);
  const abort = React.useRef(null);
  const commit = next => { ref.current = next; setS(next); keepSession(sfHost, next); };
  const patch = p => commit({...ref.current, ...p});
  React.useEffect(() => () => { if (abort.current) abort.current.abort(); }, []);
  React.useEffect(() => { if (initialRequest) setInput(initialRequest); }, [initialRequest]);
  const aiReady = isAiConfigured();
  // fresh: a repair or a chat message always gets a new answer, never a reused one.
  const ask = (system, user, feature, fresh = false) => askAiJson({system, user, feature, fresh, signal: abort.current && abort.current.signal});
  // ai: the step needs the AI (plan, build, chat); saving, validating and
  // the direct fixes work without it.
  const run = async (fn, {ai = false} = {}) => {
    setError("");
    if (ai && !isAiConfigured()) { setError(errText(new Error(NO_LLM_CONFIG))); return; }
    abort.current = new AbortController();
    setBusy(true);
    try { await fn(); } catch (e) { setError(errText(e)); } finally { setBusy(false); abort.current = null; }
  };
  const ctxFor = async (text, objects) => {
    const want = [...new Set(objects.filter(Boolean))];
    const have = ctxRef.current;
    if (have && want.every(o => have.objects[o])) return have;
    ctxRef.current = await flowContext(text, want);
    return ctxRef.current;
  };
  // Spec → checked → compiled; one repair pass when the AI's spec has problems.
  const finish = async (spec, note, text, {repair = true} = {}) => {
    const kept = ref.current && ref.current.kept;
    const withKept = c => ({...c, kept: kept ? kept.ids : null});
    let ctx = await ctxFor(text, objectsOfSpec(spec));
    let v = validateFlowSpec(spec, withKept(ctx));
    if (v.errors.length && repair && isAiConfigured()) {
      const fixed = await ask(specSystem(ctx), specUser({spec: v.spec, errors: v.errors}), "AI Flows · repair", true);
      // Only a real spec replaces the flow; anything else keeps it (and its problems).
      const next = specFrom(fixed);
      if (next) {
        ctx = await ctxFor(text, objectsOfSpec(next));
        const again = validateFlowSpec(next, withKept(ctx));
        if (again.errors.length <= v.errors.length) v = again;
      }
    }
    const compiled = compileFlow(v.spec, {apiVersion, notificationTypes: ctx.notificationTypes || []});
    const meta = kept ? mergeKept(compiled, kept, ref.current.original) : compiled;
    patch({stage: "flow", spec: v.spec, meta, errors: v.errors, warnings: v.warnings, note, sf: null});
  };

  const start = text => run(async () => {
    const request = String(text || "").trim();
    if (!request) return;
    commit({id: "af" + Date.now().toString(36), request, stage: "planning", plan: null, questions: [], answers: {}, spec: null, meta: null, errors: [], warnings: [], sf: null, saved: null});
    const ctx = await ctxFor(request, []);
    const r = parsePlan(await ask(planSystem(ctx), planUser({request}), "AI Flows · plan"));
    patch({stage: "plan", plan: r.plan, questions: r.questions});
    setInput("");
  }, {ai: true});
  const actions = {
    editPlan: change => run(async () => {
      const cur = ref.current;
      const ctx = await ctxFor(cur.request, [cur.plan.object]);
      const r = parsePlan(await ask(planSystem(ctx), planUser({request: cur.request, plan: cur.plan, change}), "AI Flows · plan"));
      patch({plan: r.plan, questions: []});
    }, {ai: true}),
    build: picked => run(async () => {
      const cur = ref.current;
      const answers = {};
      for (const q of cur.questions || []) answers[q.id] = picked[q.id] && picked[q.id] !== GUESS ? picked[q.id] : q.default || GUESS;
      patch({stage: "building", answers});
      const ctx = await ctxFor(cur.request, [cur.plan.object]);
      const r = await ask(specSystem(ctx), specUser({request: cur.request, plan: cur.plan, answers}), "AI Flows · build");
      const spec = specFrom(r);
      if (!spec) {
        patch({stage: "plan"});
        throw new Error("The AI didn't send back a flow. Press Create Flow again, or Edit Plan to say it differently.");
      }
      await finish(spec, String(r.note || ""), cur.request);
    }, {ai: true}),
    // A chat message: the AI answers, and when it changes the flow the change
    // list is shown. Plan mode waits for Apply; Do mode (and Fix it) applies now.
    chat: (text, {apply = false} = {}) => run(async () => {
      const cur = ref.current;
      const history = (cur.chat || []).slice(-6).map(m => ({role: m.role, text: m.text}));
      patch({chat: [...(cur.chat || []), {role: "user", text}]});
      const ctx = await ctxFor(cur.request, objectsOfSpec(cur.spec));
      const r = await ask(chatSystem(ctx), chatUser({spec: cur.spec, message: text, history,
        problems: [...cur.errors, ...((cur.sf && cur.sf.problems) || [])], kept: cur.kept ? cur.kept.labels : []}), "AI Flows · chat", true);
      const next = specFrom(r);
      const changes = next ? diffSpecs(cur.spec, next) : [];
      const reply = String((r && (r.reply || r.note)) || "").trim();
      const say = m => patch({chat: [...(ref.current.chat || []), m]});
      if (!next || !changes.length) {
        say({role: "ai", text: reply || (next ? "That's already how the flow works, so nothing changed." : "I couldn't work out a change from that. Try saying which step or field to change.")});
        return;
      }
      if (apply || (ref.current.mode || "plan") === "do") {
        await finish(next, reply, cur.request);
        say({role: "ai", text: reply || "Done.", changes, status: "applied", left: ref.current.errors.length});
      } else {
        say({role: "ai", text: reply || "Here's what I'd change:", changes, proposal: next, status: "pending"});
      }
    }, {ai: true}),
    applyProposal: i => run(async () => {
      const cur = ref.current;
      const m = (cur.chat || [])[i];
      if (!m || !m.proposal) return;
      await finish(m.proposal, m.text, cur.request);
      patch({chat: ref.current.chat.map((x, j) => (j === i ? {...x, proposal: null, status: "applied", left: ref.current.errors.length} : x))});
    }),
    discardProposal: i => patch({chat: (ref.current.chat || []).map((x, j) => (j === i ? {...x, proposal: null, status: "discarded"} : x))}),
    setMode: mode => patch({mode}),
    // Fix it: the one clear fix right away; otherwise the AI fixes it (applied, not proposed).
    fix: problem => {
      const cur = ref.current;
      const auto = autoFixFlow(cur.spec, {...(ctxRef.current || {}), kept: cur.kept ? cur.kept.ids : null}, problem);
      if (auto) {
        return run(async () => {
          await finish(auto.spec, "Fixed: " + auto.note, cur.request);
          patch({chat: [...(ref.current.chat || []), {role: "ai", text: "Fixed: " + auto.note, changes: diffSpecs(cur.spec, ref.current.spec), status: "applied", left: ref.current.errors.length}]});
        });
      }
      return actions.chat(`Fix this problem and keep everything else the same: ${problem}`, {apply: true});
    },
    editStep: (id, json) => run(async () => {
      let el;
      try { el = JSON.parse(json); } catch (e) { throw new Error("That step isn't valid JSON yet."); }
      const cur = ref.current;
      const spec = normalizeFlowSpec({...cur.spec, elements: cur.spec.elements.map(e => (e.id === id ? {...el, id} : e))});
      await finish(spec, `Edited ${el.label || id}.`, cur.request);
    }),
    validate: () => run(async () => {
      const cur = ref.current;
      patch({sf: {status: "running", problems: []}});
      const r = await validateInSalesforce(cur.meta, cur.spec.apiName);
      patch({sf: {status: r.ok ? "ok" : "fail", problems: r.problems}});
    }),
    save: () => run(async () => {
      const cur = ref.current;
      const existing = await flowExists(cur.spec.apiName);
      const ok = await confirmDialog({title: `Save "${cur.spec.label}" to Salesforce?`,
        message: `${existing ? `A flow named ${cur.spec.apiName} already exists${existing.ActiveVersionId ? " and is active" : ""}: this adds a new version to it (the active version keeps running until you activate the new one). ` : ""}It is saved as a Draft (inactive), so nothing runs until you activate it.`,
        confirmLabel: "Save", danger: false});
      if (!ok) return;
      const saved = await saveFlow(cur.meta, cur.spec.apiName);
      patch({saved});
      setRecent(addRecent(sfHost, {id: saved.id, label: cur.spec.label, name: saved.name, url: saved.url, at: Date.now()}));
    }),
    activate: () => run(async () => {
      const cur = ref.current;
      const ok = await typedConfirm({title: `Activate ${cur.spec.label}?`, word: "ACTIVATE", confirmLabel: "Activate",
        message: "Once active it runs for every record or schedule it matches. Activating in production can need flow test coverage."});
      if (!ok) return;
      patch({saved: await activateFlow(cur.saved)});
    }),
    undo: () => run(async () => {
      const cur = ref.current;
      const ok = await confirmDialog({title: `Undo: delete version ${cur.saved.version || ""} of ${cur.saved.name}?`,
        message: cur.saved.active ? (cur.saved.previousActive ? `Version ${cur.saved.previousActive} is made active again, then this version is deleted.` : "It is deactivated first, then this version is deleted.") : "This version is deleted from Salesforce.", confirmLabel: "Delete it"});
      if (!ok) return;
      await undoFlow(cur.saved);
      patch({saved: {...cur.saved, undone: true}});
    }),
    reopen: () => patch({saved: null, sf: null}),
    // One click: a fault path on every step that can fail.
    addFault: opts => run(async () => {
      const cur = ref.current;
      const r = addFaultHandling(cur.spec, opts);
      if (!r.count) { patch({chat: [...(cur.chat || []), {role: "ai", text: "Every step that can fail already has a fault path."}]}); return; }
      await finish(r.spec, "", cur.request, {repair: false});
      const text = `Added a fault path to ${r.count} step${r.count === 1 ? "" : "s"}: ${opts.mode === "error" ? "the save stops with the error message" : "the error is emailed"}.`;
      patch({note: text, chat: [...(ref.current.chat || []), {role: "ai", text, changes: diffSpecs(cur.spec, ref.current.spec), status: "applied", left: ref.current.errors.length}]});
    })
  };
  // Open an existing flow: its metadata → the spec (steps SaralForce can't
  // describe are kept as they are), drawn and ready to change. No AI needed.
  const openFlow = async f => {
    setError("");
    setBusy(true);
    try {
      const v = await loadFlowVersion(f.versionId);
      const {spec, kept} = decompileFlow(v.meta, {apiName: f.apiName});
      commit({id: "af" + Date.now().toString(36), request: `Change the flow "${f.label}"`, stage: "flow", plan: null, questions: [], answers: {}, spec, meta: null,
        errors: [], warnings: [], sf: null, saved: null, kept, original: v.meta, existing: {apiName: f.apiName, label: f.label, version: v.version, active: f.active}});
      await finish(spec, "", spec.label, {repair: false});
    } catch (e) { setError(errText(e)); commit(null); } finally { setBusy(false); }
  };
  const reset = () => { if (abort.current) abort.current.abort(); commit(null); setError(""); };

  if (!s) {
    return h("div", {className: "aib afl"},
      h("div", {className: "aib-start"},
        h("h2", {className: "aib-title"}, "Build flows with AI"),
        h("p", {className: "aib-meta"}, "Describe the automation; I'll plan it, build the real Flow, show it, validate it and save it as a Draft you can open in Flow Builder. Effective instructions include:"),
        h("ul", {className: "afl-tips"}, TIPS.map(t => h("li", {key: t}, t))),
        h("div", {className: "afl-samples"}, SAMPLES.map(x => h("button", {key: x.title, type: "button", className: "afl-sample" + (input === x.text ? " on" : ""), onClick: () => setInput(x.text)},
          h("b", null, x.title), h("span", null, x.text)))),
        h("label", {className: "afl-label", htmlFor: "afl-input"}, "Instructions"),
        h("div", {className: "aib-ask"},
          h("textarea", {id: "afl-input", className: "aib-input", value: input, rows: 3, placeholder: "Describe your automation or pick a sample above…",
            onChange: e => setInput(e.target.value), onKeyDown: e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); start(input); } }}),
          h("button", {className: "btn btn-primary", disabled: !input.trim() || busy, onClick: () => start(input)}, busy ? "Working…" : "✨ Draft with AI")),
        h(FlowPicker, {busy, onPick: openFlow}),
        h("div", {className: "afl-sf-ai"},
          h("span", {className: "aib-meta"}, "Prefer Salesforce's own “Build flows with AI”? It runs in Flow Builder (it needs the Headless 360 MCP Server activated in Setup, and uses Flex Credits)."),
          h("button", {type: "button", className: "btn btn-secondary btn-sm", title: "Copies your instructions, then opens a new flow in Flow Builder: choose “Build flows with AI” and paste",
            onClick: () => {
              if (input.trim() && navigator.clipboard) navigator.clipboard.writeText(input.trim()).catch(() => {});
              window.open(orgUrl("/builder_platform_interaction/flowBuilder.app"), "_blank", "noopener");
            }}, input.trim() ? "Copy & open Salesforce's Flow AI ↗" : "Open Salesforce's Flow AI ↗")),
        !aiReady && h("div", {className: "aib-warn"}, "AI isn't set up yet. ", onOpenSettings && h("button", {className: "btn btn-secondary btn-sm", onClick: onOpenSettings}, "Open Settings")),
        error && h("div", {className: "aib-errors", role: "alert"}, error),
        h("div", {className: "aib-meta"}, "Flows are saved as Drafts; nothing runs until you activate one. Only object and field names go to the AI, never record data."),
        recent.length > 0 && h("div", {className: "aib-recent"}, h("div", {className: "aib-ex-area"}, "Recent flows"),
          recent.map(r => h("div", {key: r.id, className: "aib-recent-row"},
            h("span", {className: "aib-recent-req"}, r.label), h("a", {href: r.url, target: "_blank", rel: "noopener noreferrer"}, "Open in Salesforce ↗"),
            h("span", {className: "aib-meta"}, new Date(r.at).toLocaleDateString()))))));
  }
  return h("div", {className: "aib afl"},
    h("div", {className: "aib-top"},
      h("button", {className: "btn btn-secondary btn-sm", onClick: reset}, "← New flow"),
      busy && h("button", {className: "btn btn-secondary btn-sm", onClick: () => abort.current && abort.current.abort()}, "Stop")),
    h("div", {className: "aib-thread"},
      h("div", {className: "aib-msg aib-user"}, s.request),
      (s.stage === "planning" || s.stage === "building") && h("div", {className: "aib-msg aib-ai aib-meta"}, h("span", {className: "aib-dot"}),
        s.stage === "planning" ? "Reading your org and planning the flow…" : "Building the flow…"),
      s.plan && s.stage === "plan" && h(PlanCard, {key: JSON.stringify(s.plan), s, busy, actions}),
      s.stage === "flow" && s.meta && h(FlowView, {s, busy, actions, sfHost}),
      s.stage === "error" && h("div", {className: "aib-errors"}, s.error || "Something went wrong."),
      error && h("div", {className: "aib-errors", role: "alert"}, error)));
}

export {ELEMENT_LABEL};
