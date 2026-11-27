// AI Builder tab ("describe it, I'll build it"), next to the Object Builder.
// Start screen → what I understood → up to 3 questions → preview (live
// where safe) with Edit and Change with AI → Create (after a confirm) →
// result with Open ↗, Undo (this session) and Build something related.
// Nothing is created without a click; preview rows never go to the AI.
import {askAiJson, isAiConfigured, NO_LLM_CONFIG} from "../core/llm.js";
import {
  KINDS, kindById, routeRequest, createPlan, nextStep, buildStep, questionDefaults, revalidate, relatedRequest, GUESS
} from "../core/ai-builder/engine.js";
import {examplesByArea} from "../core/ai-builder/kinds/index.js";
import {COMMON_DURATIONS, CHART_TYPES, REPORT_FORMATS, durationLabel} from "../core/ai-builder/report-spec.js";
import {COMPONENT_TYPES} from "../core/ai-builder/kinds/dashboard.js";
import {LIST_SCOPES} from "../core/ai-builder/kinds/list-view.js";
import {AI_BUILDER_API, forgetAfterChange} from "../inspector/shared/ai-builder-api.js";
import {loadBuilds, saveBuild, removeBuild} from "./ai-builder-history.js";
import {restoreSession} from "./ai-builder-session.js";
import {confirmDialog} from "../ui/confirm.js";

const h = React.createElement;
const ask = ({system, user, signal, feature}) => askAiJson({system, user, signal, feature});
const errText = e => (e && e.message === NO_LLM_CONFIG ? "AI isn't set up yet: add a provider and key in Settings."
  : e && e.name === "AbortError" ? "Stopped." : (e && e.message) || String(e));

// "A **report** + **a dashboard**" → bold parts.
function Bold({text}) {
  return h(React.Fragment, null, String(text || "").split(/(\*\*[^*]+\*\*)/).map((p, i) =>
    /^\*\*[^*]+\*\*$/.test(p) ? h("b", {key: i}, p.slice(2, -2)) : p));
}

// ── Keeping the conversation ─────────────────────────────────────────
// Switching to the Object Builder or the Inspector unmounts this tab, and a
// page reload restarts the panel: the conversation is kept in memory for this
// panel and in localStorage per org for a day. Preview rows (record data)
// are never written to storage; they run again when you come back.
const SAVE_KEY = "sfoc_aib_session";
const KEEP_MS = 24 * 3600e3;
const live = {};
const saveKey = host => `${SAVE_KEY}_${host || "default"}`;
function persist(host, session, input) {
  live[host] = {session, input};
  try {
    if (!session && !input) localStorage.removeItem(saveKey(host));
    else {
      const light = session && {...session, plan: session.plan.map(st => ({...st, preview: null}))};
      localStorage.setItem(saveKey(host), JSON.stringify({at: Date.now(), session: light, input}));
    }
  } catch (e) { /* storage full or blocked: the in-memory copy still works */ }
}
function loadSaved(host) {
  if (live[host]) return restoreSession(live[host]);
  try {
    const raw = JSON.parse(localStorage.getItem(saveKey(host)) || "null");
    if (raw && Date.now() - raw.at < KEEP_MS) return restoreSession(raw);
  } catch (e) { /* unreadable: start fresh */ }
  return {session: null, input: ""};
}

// A small button next to a problem: fixes it at once when there is one
// obvious fix, otherwise asks the AI to.
function FixIt({onFix, busy}) {
  return h("button", {type: "button", className: "aib-fix", disabled: busy, onClick: onFix, title: "Fix this problem"}, "🔧 Fix it");
}

// "queue" or "public group" for the same kind, from its spec.
const nounOf = (kind, spec) => (kind.nounFor ? kind.nounFor(spec) : kind.noun || kind.label.toLowerCase());

const CHANGE_HINT = {report: "make it the last 90 days", dashboard: "use a donut for the first chart",
  listView: "add the Stage column", reportFolder: "let the Sales Manager role edit too",
  record: "set the industry to Technology", permissionSet: "make it read only", group: "add Anita Desai"};

const STATUS_LABEL = {pending: "Waiting", loading: "Thinking…", asking: "Needs answers", preview: "Preview", creating: "Creating…",
  done: "Created", skipped: "Skipped", handoff: "Hand-off", error: "Problem"};

// ── Questions ────────────────────────────────────────────────────────
function QuestionsCard({step, onSubmit, busy}) {
  const [picked, setPicked] = React.useState({});
  const pick = (id, v) => setPicked(p => ({...p, [id]: v}));
  return h("div", {className: "aib-card aib-questions"},
    h("div", {className: "aib-card-h"}, "A few questions first"),
    step.questions.map(q => h("div", {key: q.id, className: "aib-q"},
      h("div", {className: "aib-q-t"}, q.text),
      h("div", {className: "aib-chips", role: "radiogroup", "aria-label": q.text},
        q.options.map(o => h("button", {key: o.value, type: "button", role: "radio", "aria-checked": picked[q.id] === o.value,
          className: "aib-chip" + (picked[q.id] === o.value ? " on" : ""), onClick: () => pick(q.id, o.value)}, o.label)),
        h("button", {type: "button", role: "radio", "aria-checked": picked[q.id] === GUESS,
          className: "aib-chip aib-chip-guess" + (picked[q.id] === GUESS ? " on" : ""), onClick: () => pick(q.id, GUESS)}, "Use your best guess")))),
    h("div", {className: "aib-actions"},
      h("button", {className: "btn btn-primary btn-sm", disabled: busy, onClick: () => onSubmit(questionDefaults(step.questions, picked))}, "Continue"),
      h("span", {className: "aib-meta"}, "Anything you skip uses the best guess.")));
}

// ── Live preview: rows + a small bar chart ───────────────────────────
function LivePreview({preview, onFix, busy}) {
  if (!preview) return null;
  if (preview.loading) return h("div", {className: "aib-live aib-meta"}, "Running a preview (nothing is saved)…");
  if (preview.error) {
    return h("div", {className: "aib-live"}, h("div", {className: "aib-warn aib-problem"},
      h("span", null, "Preview failed: " + preview.error), onFix && h(FixIt, {busy, onFix: () => onFix("Preview failed: " + preview.error)})));
  }
  const d = preview.data;
  if (!d) return null;
  const max = Math.max(1, ...d.chart.map(c => c.value));
  return h("div", {className: "aib-live"},
    h("div", {className: "aib-live-h"}, d.title || "Live preview: your first rows", d.total ? h("span", {className: "aib-meta"}, ` · ${d.total}`) : null),
    d.chart.length > 0 && d.chartLabel && h("div", {className: "aib-meta"}, `Chart: ${d.chartLabel} by group`),
    d.chart.length > 0 && h("div", {className: "aib-bars", role: "img", "aria-label": "Preview chart"},
      d.chart.slice(0, 8).map((c, i) => h("div", {key: i, className: "aib-bar-row"},
        h("span", {className: "aib-bar-l", title: c.label}, c.label || "(blank)"),
        h("span", {className: "aib-bar"}, h("span", {className: "aib-bar-fill", style: {width: `${Math.round((c.value / max) * 100)}%`}})),
        h("span", {className: "aib-bar-v"}, c.value.toLocaleString())))),
    d.rows.length ? h("div", {className: "aib-table-wrap"}, h("table", {className: "aib-table"},
      h("thead", null, h("tr", null, d.headers.map((x, i) => h("th", {key: i}, x)))),
      h("tbody", null, d.rows.map((r, i) => h("tr", {key: i}, r.map((c, j) => h("td", {key: j}, c)))))))
      : h("div", {className: "aib-meta"}, "No rows match yet (it may still be right: the preview shows your own records)."),
    h("div", {className: "aib-meta"}, d.foot || "These rows stay on this screen; they are never sent to the AI."));
}

// ── Edit form (no AI) ─────────────────────────────────────────────────
function EditForm({step, onApply, onCancel}) {
  const [spec, setSpec] = React.useState(() => JSON.parse(JSON.stringify(step.spec)));
  const [json, setJson] = React.useState(() => JSON.stringify(step.spec, null, 2));
  const [jsonErr, setJsonErr] = React.useState("");
  const ctx = step.ctx || {};
  const set = (k, v) => { const next = {...spec, [k]: v}; setSpec(next); setJson(JSON.stringify(next, null, 2)); };
  const text = (k, label) => h("label", {className: "aib-f"}, h("span", null, label),
    h("input", {value: spec[k] || "", onChange: e => set(k, e.target.value)}));
  const select = (k, label, options) => h("label", {className: "aib-f"}, h("span", null, label),
    h("select", {value: spec[k] || "", onChange: e => set(k, e.target.value)},
      options.map(([v, l]) => h("option", {key: v, value: v}, l))));
  const list = (k, label) => h("label", {className: "aib-f aib-f-wide"}, h("span", null, label),
    h("input", {value: (spec[k] || []).join(", "), onChange: e => set(k, e.target.value.split(",").map(x => x.trim()).filter(Boolean))}));
  const folders = (type) => [["", type === "dashboard" ? "Pick a folder" : "Private (just me)"],
    ...(ctx.folders || []).filter(f => !f.type || f.type === type).map(f => [f.id, f.label])];
  let fields = null;
  if (step.kind === "report") {
    const durations = ctx.durations && ctx.durations.length ? ctx.durations : COMMON_DURATIONS;
    fields = [text("name", "Name"), select("format", "Format", REPORT_FORMATS.map(f => [f, f[0] + f.slice(1).toLowerCase()])),
      list("columns", "Columns"),
      h("label", {key: "df", className: "aib-f"}, h("span", null, "Date range"),
        h("select", {value: spec.dateFilter ? spec.dateFilter.duration : "", onChange: e => set("dateFilter", e.target.value
          ? {column: (spec.dateFilter && spec.dateFilter.column) || (ctx.dateColumns || [])[0] || "CLOSE_DATE", duration: e.target.value} : null)},
        h("option", {value: ""}, "All time"), durations.map(d => h("option", {key: d, value: d}, durationLabel(d))))),
      select("scope", "Whose records", (ctx.scopes && ctx.scopes.length ? ctx.scopes : ["user", "team", "organization"]).map(s => [s, s])),
      h("label", {key: "ch", className: "aib-f"}, h("span", null, "Chart"),
        h("select", {value: spec.chart ? spec.chart.type : "", onChange: e => set("chart", e.target.value ? {...(spec.chart || {}), type: e.target.value} : null)},
          h("option", {value: ""}, "No chart"), CHART_TYPES.map(c => h("option", {key: c, value: c}, c)))),
      select("folderId", "Folder", folders("report"))];
  } else if (step.kind === "dashboard") {
    fields = [text("title", "Title"), select("folderId", "Folder", folders("dashboard")),
      select("runningUser", "Whose data", [["me", "Mine"], ["viewer", "The viewer's own"]]),
      ...(spec.components || []).map((c, i) => h("label", {key: "c" + i, className: "aib-f"},
        h("span", null, `Component ${i + 1}`),
        h("select", {value: c.type, onChange: e => set("components", spec.components.map((x, j) => (j === i ? {...x, type: e.target.value} : x)))},
          COMPONENT_TYPES.map(t => h("option", {key: t, value: t}, t)))))];
  } else if (step.kind === "listView") {
    fields = [text("label", "Label"), text("name", "API name"), list("columns", "Columns (field API names)"),
      select("scope", "Whose records", LIST_SCOPES.map(s => [s, s]))];
  } else if (step.kind === "reportFolder") {
    fields = [text("label", "Label"), text("name", "API name"), select("type", "Holds", [["report", "Reports"], ["dashboard", "Dashboards"]])];
  }
  return h("div", {className: "aib-edit"},
    h("div", {className: "aib-form"}, fields),
    h("details", {className: "aib-json", open: !fields}, h("summary", null, "All settings (JSON)"),
      h("textarea", {value: json, rows: 10, spellCheck: false, "aria-label": "Spec JSON",
        onChange: e => {
          setJson(e.target.value);
          try { setSpec(JSON.parse(e.target.value)); setJsonErr(""); } catch (err) { setJsonErr("Not valid JSON yet."); }
        }}),
      jsonErr && h("div", {className: "aib-warn"}, jsonErr)),
    h("div", {className: "aib-actions"},
      h("button", {className: "btn btn-primary btn-sm", disabled: !!jsonErr, onClick: () => onApply(spec)}, "Apply changes"),
      h("button", {className: "btn btn-secondary btn-sm", onClick: onCancel}, "Cancel")));
}

// ── When nothing matched: what it can build, as requests to try ───────
function CanBuild({busy, onPick}) {
  return h("div", {className: "aib-canbuild"},
    h("div", {className: "aib-meta"}, "I can build: " + KINDS.filter(k => k.saving !== "handoff").map(k => k.label.toLowerCase()).join(", ") +
      "; and I hand custom objects, validation rules, Apex, triggers, Lightning components and SOQL to the builders that make them. Try one of these:"),
    h("div", {className: "aib-chips"}, examplesByArea(KINDS).flatMap(g => g.items.slice(0, 1)).map((x, i) => h("button", {
      key: i, type: "button", className: "aib-chip", disabled: busy, onClick: () => onPick(x.text)}, h("span", {"aria-hidden": "true"}, x.icon + " "), x.text))));
}

// ── One step of the plan ──────────────────────────────────────────────
function StepCard({step, index, total, busy, actions}) {
  const kind = kindById(step.kind);
  const [editing, setEditing] = React.useState(false);
  const [change, setChange] = React.useState("");
  const head = h("div", {className: "aib-step-h"},
    h("span", {className: "aib-step-ico", "aria-hidden": "true"}, kind.icon),
    h("span", {className: "aib-step-t"}, total > 1 ? `Step ${index + 1} of ${total}: ${kind.label}` : kind.label),
    h("span", {className: "aib-badge s-" + step.status}, STATUS_LABEL[step.status] || step.status));
  let body = null;
  if (step.status === "loading" || step.status === "creating") {
    body = h("div", {className: "aib-meta aib-wait"}, h("span", {className: "aib-dot"}), step.status === "creating" ? "Creating it in Salesforce…" : "Reading your org and planning it…");
  } else if (step.status === "asking") {
    body = h(QuestionsCard, {step, busy, onSubmit: answers => actions.answer(step, answers)});
  } else if (step.status === "handoff") {
    body = h("div", {className: "aib-card"},
      h("p", null, `This one is built by ${kind.where}. I'll open it with your request filled in.`),
      h("div", {className: "aib-actions"},
        h("button", {className: "btn btn-primary btn-sm", onClick: () => actions.handoff(step)}, `Open ${kind.where}`),
        total > 1 && h("button", {className: "btn btn-secondary btn-sm", onClick: () => actions.skip(step)}, "Skip")));
  } else if (step.status === "preview" || step.status === "done") {
    const done = step.status === "done";
    const lines = kind.summary(step.spec, step.ctx);
    body = h("div", {className: "aib-card aib-preview"},
      step.note && !done && h("div", {className: "aib-note"}, "✨ " + step.note),
      h("ul", {className: "aib-summary"}, lines.map((l, i) => h("li", {key: i}, l))),
      step.warnings.length > 0 && !done && h("ul", {className: "aib-warnings"}, step.warnings.map((w, i) => h("li", {key: i}, w))),
      step.errors.length > 0 && !done && h("div", {className: "aib-errors", role: "alert"},
        h("b", null, "Salesforce would reject this as it is:"),
        h("ul", null, step.errors.map((e, i) => h("li", {key: i, className: "aib-problem"}, h("span", null, e),
          h(FixIt, {busy, onFix: () => actions.fix(step, e)})))),
        h("div", {className: "aib-meta"}, "Fix it solves one problem; Edit and Change with AI work too.")),
      !done && editing && h(EditForm, {step, onCancel: () => setEditing(false), onApply: spec => { setEditing(false); actions.edit(step, spec); }}),
      !done && h(LivePreview, {preview: step.preview, busy, onFix: problem => actions.fix(step, problem)}),
      !done && !editing && h("div", {className: "aib-actions"},
        h("button", {className: "btn btn-primary btn-sm", disabled: busy || step.errors.length > 0, onClick: () => actions.create(step),
          title: step.errors.length ? "Fix the problems first" : "Asks you to confirm first"}, "Create"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => setEditing(true)}, "Edit"),
        total > 1 && h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => actions.skip(step)}, "Skip")),
      !done && !editing && h("div", {className: "aib-change"},
        h("input", {value: change, placeholder: `✨ Change with AI, e.g. ${CHANGE_HINT[step.kind] || "make the name shorter"}`, "aria-label": "Change with AI",
          onChange: e => setChange(e.target.value),
          onKeyDown: e => { if (e.key === "Enter" && change.trim() && !busy) { actions.change(step, change); setChange(""); } }}),
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy || !change.trim(),
          onClick: () => { actions.change(step, change); setChange(""); }}, "Change")),
      done && step.result && h(ResultCard, {step, kind, busy, actions}));
  } else if (step.status === "error") {
    body = h("div", {className: "aib-card"}, h("div", {className: "aib-errors", role: "alert"}, step.error),
      h("div", {className: "aib-actions"},
        h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => actions.retry(step)}, "Try again"),
        total > 1 && h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => actions.skip(step)}, "Skip")));
  } else if (step.status === "skipped") {
    body = h("div", {className: "aib-meta"}, "Skipped.");
  }
  return h("section", {className: "aib-step", "data-status": step.status, "aria-label": kind.label}, head, body);
}

function ResultCard({step, kind, busy, actions}) {
  const r = step.result;
  return h("div", {className: "aib-result" + (step.undone ? " undone" : "")},
    h("div", {className: "aib-result-t"}, step.undone ? `Undone: "${r.label}" was deleted.` : `✓ Created ${nounOf(kind, step.spec)} "${r.label}".`),
    !step.undone && h("div", {className: "aib-actions"},
      r.url && h("a", {className: "btn btn-primary btn-sm", href: r.url, target: "_blank", rel: "noopener noreferrer"}, "Open in Salesforce ↗"),
      h("button", {className: "btn btn-secondary btn-sm", disabled: busy, onClick: () => actions.undo(step)}, "Undo")),
    !step.undone && (kind.related || []).length > 0 && h("div", {className: "aib-related"},
      h("span", {className: "aib-meta"}, "Build something related:"),
      kind.related.map(rel => h("button", {key: rel.kind, className: "aib-chip", disabled: busy,
        onClick: () => actions.related(rel, r)}, rel.label))));
}

// ── The tab ───────────────────────────────────────────────────────────
export function AiBuilder({sfHost, onHandoff, onOpenSettings}) {
  const [restored] = React.useState(() => loadSaved(sfHost));
  const [input, setInput] = React.useState(restored.input);
  const [session, setSession] = React.useState(restored.session); // {id, request, turns, plan}
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [builds, setBuilds] = React.useState(() => loadBuilds(sfHost));
  const sessionRef = React.useRef(restored.session);
  const abortRef = React.useRef(null);
  const endRef = React.useRef(null);
  const aiReady = isAiConfigured();

  const commit = next => { sessionRef.current = next; setSession(next); };
  React.useEffect(() => { persist(sfHost, session, input); }, [session, input]);
  // Leaving mid-request stops it (it shows as stopped, with Try again);
  // previews that weren't kept run again on return.
  React.useEffect(() => {
    (restored.session ? restored.session.plan : [])
      .filter(st => st.status === "preview" && !st.errors.length && !st.preview)
      .forEach(st => { runPreview(st.id); });
    return () => { if (abortRef.current) abortRef.current.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const patchStep = (id, patch) => {
    const s = sessionRef.current;
    if (!s) return;
    commit({...s, plan: s.plan.map(x => (x.id === id ? {...x, ...(typeof patch === "function" ? patch(x) : patch)} : x))});
  };
  const stepOf = id => (sessionRef.current ? sessionRef.current.plan.find(x => x.id === id) : null);
  React.useEffect(() => { if (endRef.current && endRef.current.scrollIntoView) endRef.current.scrollIntoView({block: "end", behavior: "smooth"}); }, [session]);

  // What earlier steps built, so a later step can use it ("a dashboard from it").
  const builtSoFar = () => (sessionRef.current ? sessionRef.current.plan : [])
    .filter(x => x.status === "done" && x.result && !x.undone)
    .map(x => `${kindById(x.kind).label} "${x.result.label}" (id ${x.result.id})`);
  const turnOf = st => (sessionRef.current.turns.find(t => t.id === st.turnId) || sessionRef.current.turns[0]);
  const requestFor = st => {
    const built = builtSoFar();
    return turnOf(st).request + (built.length ? `\nAlready built in this plan: ${built.join("; ")}.` : "");
  };

  const runPreview = async id => {
    const st = stepOf(id);
    const api = AI_BUILDER_API[st.kind];
    if (!api || !api.preview || st.errors.length) { patchStep(id, {preview: null}); return; }
    patchStep(id, {preview: {loading: true}});
    try { patchStep(id, {preview: {data: await api.preview(st.spec, st.ctx)}}); }
    catch (e) { patchStep(id, {preview: {error: errText(e)}}); }
  };

  const runStep = async (id, opts = {}) => {
    const st = stepOf(id);
    if (!st) return;
    const kind = kindById(st.kind);
    if (kind.saving === "handoff") {
      // A one-step request hands over the user's own words; a plan step its goal.
      const solo = sessionRef.current.plan.filter(x => x.turnId === st.turnId).length === 1;
      patchStep(id, {status: "handoff", spec: {request: solo ? turnOf(st).request : st.goal}});
      return;
    }
    const api = AI_BUILDER_API[st.kind];
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    patchStep(id, {status: "loading", error: ""});
    try {
      const out = await buildStep({kind, request: requestFor(st), goal: st.goal, answers: opts.answers || (Object.keys(st.answers).length ? st.answers : undefined),
        spec: opts.change ? st.spec : undefined, change: opts.change, mustSpec: !!opts.mustSpec,
        loadContext: (key, info) => api.context(key, info), ask, signal: ctrl.signal});
      if (out.questions) {
        patchStep(id, {status: "asking", questions: out.questions, ctx: out.context});
      } else {
        patchStep(id, {status: "preview", spec: out.spec, errors: out.errors, warnings: out.warnings, note: out.note, ctx: out.context, preview: null});
        await runPreview(id);
      }
    } catch (e) {
      patchStep(id, {status: "error", error: errText(e)});
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  };

  const advance = async () => {
    const s = sessionRef.current;
    const next = s && nextStep(s.plan);
    if (next && next.status === "pending") await runStep(next.id);
  };

  // A new request starts a conversation; a follow-up ("Build something
  // related") adds a turn to it, so earlier results keep Open and Undo.
  const start = async (text, {followUp = false} = {}) => {
    const request = String(text || "").trim();
    if (!request || busy) return;
    setError("");
    if (!isAiConfigured()) { setError(errText(new Error(NO_LLM_CONFIG))); return; }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setBusy(true);
    const turn = {id: "t" + Date.now().toString(36), request, understood: "", unclear: [], routing: true};
    const base = followUp && sessionRef.current ? sessionRef.current : {id: "b" + Date.now().toString(36), request, turns: [], plan: []};
    commit({...base, turns: [...base.turns, turn]});
    const patchTurn = patch => commit({...sessionRef.current, turns: sessionRef.current.turns.map(t => (t.id === turn.id ? {...t, ...patch} : t))});
    let route;
    try { route = await routeRequest(request, {ask, signal: ctrl.signal}); }
    catch (e) {
      setError(errText(e));
      if (followUp) commit({...sessionRef.current, turns: sessionRef.current.turns.filter(t => t.id !== turn.id)});
      else commit(null);
      setBusy(false);
      return;
    }
    setBusy(false);
    patchTurn({routing: false, understood: route.understood, unclear: route.unclear});
    if (!route.steps.length) return;
    commit({...sessionRef.current, plan: [...sessionRef.current.plan, ...createPlan(route).map(st => ({...st, turnId: turn.id}))]});
    setInput("");
    await advance();
  };

  const record = () => {
    const s = sessionRef.current;
    const items = s.plan.filter(x => x.result).map(x => ({kind: x.kind, label: x.result.label, url: x.result.url, undone: !!x.undone}));
    if (items.length) setBuilds(saveBuild(sfHost, {id: s.id, at: Date.now(), request: s.request, items}));
  };

  const actions = {
    answer: async (step, answers) => { patchStep(step.id, {answers}); await runStep(step.id, {answers, mustSpec: true}); },
    retry: step => runStep(step.id),
    fix: async (step, problem) => {
      const kind = kindById(step.kind);
      const auto = kind.autoFix ? kind.autoFix(step.spec, step.ctx, problem) : null;
      if (auto) {
        await actions.edit(step, auto.spec);
        patchStep(step.id, {note: "Fixed: " + auto.note});
        return;
      }
      await runStep(step.id, {change: `Fix this problem and keep everything else the same: ${problem}`});
    },
    skip: async step => { patchStep(step.id, {status: "skipped"}); await advance(); },
    change: (step, text) => runStep(step.id, {change: text}),
    edit: async (step, spec) => {
      const kind = kindById(step.kind);
      let ctx = step.ctx;
      const key = kind.contextKey(spec);
      if (key && ctx && key !== ctx.key) {
        try { ctx = await AI_BUILDER_API[step.kind].context(key, {goal: step.goal, request: turnOf(step).request}); } catch (e) { /* keep */ }
      }
      const v = revalidate(kind, spec, ctx);
      patchStep(step.id, {spec: v.spec, errors: v.errors, warnings: v.warnings, ctx, note: "", preview: null});
      await runPreview(step.id);
    },
    create: async step => {
      const kind = kindById(step.kind);
      const ok = await confirmDialog({title: `Create this ${nounOf(kind, step.spec)}?`,
        message: kind.summary(step.spec, step.ctx).join("\n"), confirmLabel: "Create", danger: false});
      if (!ok) return;
      setBusy(true);
      patchStep(step.id, {status: "creating"});
      try {
        const result = await AI_BUILDER_API[step.kind].apply(step.spec, step.ctx);
        forgetAfterChange(step.kind);
        patchStep(step.id, {status: "done", result, undone: false});
        record();
      } catch (e) {
        patchStep(step.id, {status: "preview", errors: [errText(e)]});
      } finally { setBusy(false); }
      await advance();
    },
    undo: async step => {
      const kind = kindById(step.kind);
      const ok = await confirmDialog({title: `Undo: delete ${nounOf(kind, step.spec)} "${step.result.label}"?`,
        message: ["report", "dashboard", "record"].includes(step.kind) ? "It goes to the Recycle Bin." : "This deletes it from Salesforce.",
        confirmLabel: "Delete it"});
      if (!ok) return;
      setBusy(true);
      try {
        await AI_BUILDER_API[step.kind].undo(step.result);
        forgetAfterChange(step.kind);
        patchStep(step.id, {undone: true});
        record();
      } catch (e) {
        setError(`Could not undo: ${errText(e)}${step.kind === "reportFolder" ? " (a folder can only be deleted when it is empty)" : ""}`);
      } finally { setBusy(false); }
    },
    related: (rel, result) => start(relatedRequest(rel, result), {followUp: true}),
    handoff: async step => {
      const kind = kindById(step.kind);
      patchStep(step.id, {status: "done", result: null});
      if (onHandoff) await onHandoff(kind.target, step.spec.request || step.goal);
    }
  };

  const stop = () => { if (abortRef.current) abortRef.current.abort(); };
  const reset = () => { stop(); commit(null); setError(""); };

  // ── Start screen ────────────────────────────────────────────────────
  if (!session) {
    return h("div", {className: "aib"},
      h("div", {className: "aib-start"},
        h("h2", {className: "aib-title"}, "What do you want to build?"),
        h("p", {className: "aib-meta"}, "Describe it in plain words. I'll ask what I need, show a preview, and build it after you confirm."),
        h("div", {className: "aib-ask"},
          h("textarea", {className: "aib-input", value: input, rows: 3, autoFocus: true, "aria-label": "What do you want to build?",
            placeholder: "e.g. A report for my sales reps showing their recently closed opportunities",
            onChange: e => setInput(e.target.value),
            onKeyDown: e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); start(input); } }}),
          h("button", {className: "btn btn-primary", disabled: !input.trim() || busy, onClick: () => start(input)}, "Build")),
        !aiReady && h("div", {className: "aib-warn"}, "AI isn't set up yet. ",
          onOpenSettings && h("button", {className: "btn btn-secondary btn-sm", onClick: onOpenSettings}, "Open Settings")),
        error && h("div", {className: "aib-errors", role: "alert"}, error),
        h("div", {className: "aib-examples"},
          examplesByArea(KINDS).map(g => h("div", {key: g.area, className: "aib-ex-group"},
            h("div", {className: "aib-ex-area"}, g.area),
            h("div", {className: "aib-chips"}, g.items.map((x, i) => h("button", {key: i, type: "button", className: "aib-chip",
              onClick: () => setInput(x.text)}, h("span", {"aria-hidden": "true"}, x.icon + " "), x.text)))))),
        builds.length > 0 && h("div", {className: "aib-recent"},
          h("div", {className: "aib-ex-area"}, "Recent builds"),
          builds.slice(0, 8).map(b => h("div", {key: b.id, className: "aib-recent-row"},
            h("button", {type: "button", className: "aib-recent-req", title: "Use this request again", onClick: () => setInput(b.request)}, b.request),
            h("span", {className: "aib-recent-items"}, b.items.map((it, i) => it.url && !it.undone
              ? h("a", {key: i, href: it.url, target: "_blank", rel: "noopener noreferrer"}, `${kindById(it.kind)?.icon || ""} ${it.label} ↗`)
              : h("span", {key: i, className: "aib-meta"}, `${it.label}${it.undone ? " (undone)" : ""}`))),
            h("span", {className: "aib-meta"}, new Date(b.at).toLocaleDateString()),
            h("button", {type: "button", className: "aib-x", title: "Remove from the list", "aria-label": "Remove from the list",
              onClick: () => setBuilds(removeBuild(sfHost, b.id))}, "✕"))))));
  }

  // ── Conversation ────────────────────────────────────────────────────
  const plan = session.plan;
  return h("div", {className: "aib"},
    h("div", {className: "aib-top"},
      h("button", {className: "btn btn-secondary btn-sm", onClick: reset, disabled: false}, "← New request"),
      busy && h("button", {className: "btn btn-secondary btn-sm", onClick: stop}, "Stop")),
    h("div", {className: "aib-thread"},
      session.turns.map(turn => {
        const steps = plan.filter(st => st.turnId === turn.id);
        return h(React.Fragment, {key: turn.id},
          h("div", {className: "aib-msg aib-user"}, turn.request),
          turn.routing && h("div", {className: "aib-msg aib-ai aib-meta"}, h("span", {className: "aib-dot"}), "Reading your request…"),
          !turn.routing && h("div", {className: "aib-msg aib-ai"},
            steps.length ? h(React.Fragment, null, "I understood: ", h(Bold, {text: turn.understood})) : "I couldn't match that to something I can build yet.",
            turn.unclear.length > 0 && h("div", {className: "aib-meta"}, `Not covered here: ${turn.unclear.join("; ")}.`),
            !steps.length && h(CanBuild, {busy, onPick: text => start(text, {followUp: true})})),
          steps.length > 1 && h("ol", {className: "aib-plan", "aria-label": "Plan"}, steps.map(st => h("li", {key: st.id, className: "s-" + st.status},
            `${kindById(st.kind).icon} ${kindById(st.kind).label}`, h("span", {className: "aib-meta"}, ` · ${STATUS_LABEL[st.status]}`)))),
          steps.filter(st => st.status !== "pending").map(st => h(StepCard, {key: st.id, step: st, index: steps.indexOf(st), total: steps.length, busy, actions})));
      }),
      error && h("div", {className: "aib-errors", role: "alert"}, error),
      h("div", {ref: endRef})));
}
