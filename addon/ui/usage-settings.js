// Settings → AI usage & cost: the token dashboard plus the token savers
// (Lean mode, reuse identical answers, a limit for big requests) and your own
// price for a model when the list price doesn't apply to you.
import {UsageDashboard, PRICE_OVERRIDES_KEY} from "./usage-dashboard.js";
import {AI_LEAN_KEY, AI_MASK_KEY, AI_REUSE_KEY, AI_LIMIT_KEY, DEFAULT_BIG_LIMIT, aiLean, aiBigLimit} from "../core/llm.js";
import {getSetting, setSetting} from "../core/storage.js";
import {priceFor} from "../core/ai-pricing.js";
import {USAGE_EVENT} from "../core/ai-usage.js";
import {getSavedConfig} from "../llm/llm-service.js";

const h = React.createElement;
const today = () => new Date().toISOString().slice(0, 10);

function Switch({id, checked, onChange, disabled = false}) {
  return h("label", {className: "opt-switch"},
    h("input", {id, type: "checkbox", role: "switch", checked, disabled, onChange: e => onChange(e.target.checked)}),
    h("span", {className: "opt-switch-track", "aria-hidden": "true"}));
}

function PriceOverride({model}) {
  const [all, setAll] = React.useState(() => getSetting(PRICE_OVERRIDES_KEY, {}) || {});
  const own = all[model] || {};
  const list = priceFor(model, today(), {});
  const [draft, setDraft] = React.useState({in: own.in ?? "", cached: own.cached ?? "", out: own.out ?? ""});
  const [saved, setSaved] = React.useState(false);
  const save = () => {
    const next = {...all};
    // An empty field keeps the list price; all empty (or nothing to fall back on) removes yours.
    const pick = k => (draft[k] !== "" ? Number(draft[k]) : list ? list[k] : NaN);
    const mine = {in: pick("in"), cached: pick("cached"), out: pick("out")};
    if (!Number.isFinite(mine.cached)) mine.cached = mine.in;
    const allEmpty = ["in", "cached", "out"].every(k => draft[k] === "");
    if (allEmpty || !Number.isFinite(mine.in) || !Number.isFinite(mine.out)) delete next[model];
    else next[model] = mine;
    setSetting(PRICE_OVERRIDES_KEY, next);
    setAll(next);
    window.dispatchEvent(new CustomEvent(USAGE_EVENT)); // costs above use the new price
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };
  const field = (k, label) => h("label", {className: "opt-price-f"}, h("span", null, label),
    h("input", {className: "opt-input", type: "number", min: 0, step: "0.001", value: draft[k], placeholder: list ? String(list[k]) : "—",
      onChange: e => setDraft({...draft, [k]: e.target.value}), "aria-label": `${label} per million tokens for ${model}`}));
  return h("div", {className: "opt-pref opt-pref-col"},
    h("div", {className: "opt-pref-t"},
      h("label", null, `Your price for ${model}`),
      h("p", {className: "opt-help"}, list
        ? `List price: $${list.in} in · $${list.cached} cached · $${list.out} out per million tokens. Set your own if you have a discount; leave empty to use the list price.`
        : "No published price for this model: set one to see cost estimates.")),
    h("div", {className: "opt-price"}, field("in", "Input $"), field("cached", "Cached $"), field("out", "Output $"),
      h("button", {className: "opt-btn opt-btn-secondary", onClick: save}, saved ? "✓ Saved" : "Save price")));
}

export function AiUsageCard() {
  const cfg = getSavedConfig() || {};
  const model = cfg.model || "";
  const [lean, setLean] = React.useState(aiLean());
  const [reuse, setReuse] = React.useState(getSetting(AI_REUSE_KEY, true) !== false);
  const [limit, setLimit] = React.useState(aiBigLimit());
  const [mask, setMask] = React.useState(getSetting(AI_MASK_KEY, true) !== false);
  const free = cfg.provider === "free_test";
  return h("section", {className: "opt-card", id: "ai-usage"},
    h("div", {className: "opt-card-h"},
      h("div", null,
        h("h2", null, "AI usage & cost"),
        h("p", null, "Tokens used by the ✨ features, an estimated cost, and ways to spend less."))),
    h(UsageDashboard, null),
    h("div", {className: "opt-pref"},
      h("div", {className: "opt-pref-t"},
        h("label", {htmlFor: "aiMask"}, "Hide personal data"),
        h("p", {className: "opt-help"}, "Emails, phone numbers, card numbers, record Ids, your org's address, and passwords or tokens are replaced by placeholders such as [EMAIL_1] before anything is sent. " +
          "The real values are put back in the answer on this computer. Names and free text can't be recognised reliably, so they are still sent." +
          (free ? " Always on for Free (test)." : ""))),
      h(Switch, {id: "aiMask", checked: mask || free, disabled: free, onChange: v => { setSetting(AI_MASK_KEY, v); setMask(v); }})),
    h("div", {className: "opt-pref"},
      h("div", {className: "opt-pref-t"},
        h("label", {htmlFor: "aiLean"}, "Lean mode"),
        h("p", {className: "opt-help"}, "Sends shorter context (debug log excerpts are halved) and asks for shorter answers. Cheaper and faster; answers can miss detail on very long logs.")),
      h(Switch, {id: "aiLean", checked: lean, onChange: v => { setSetting(AI_LEAN_KEY, v); setLean(v); }})),
    h("div", {className: "opt-pref"},
      h("div", {className: "opt-pref-t"},
        h("label", {htmlFor: "aiReuse"}, "Reuse identical answers"),
        h("p", {className: "opt-help"}, "The exact same request again in the same panel session (within 30 minutes) shows the earlier answer instead of a new AI call. Kept in memory only.")),
      h(Switch, {id: "aiReuse", checked: reuse, onChange: v => { setSetting(AI_REUSE_KEY, v); setReuse(v); }})),
    h("div", {className: "opt-pref"},
      h("div", {className: "opt-pref-t"},
        h("label", {htmlFor: "aiLimit"}, "Ask before big requests"),
        h("p", {className: "opt-help"}, `SaralForce asks first when a request would send more input tokens than this. 0 never asks. Default ${DEFAULT_BIG_LIMIT.toLocaleString("en-US")}.`)),
      h("input", {id: "aiLimit", className: "opt-input opt-limit-input", type: "number", min: 0, step: 1000, value: limit,
        onChange: e => { const v = Math.max(0, Number(e.target.value) || 0); setLimit(v); setSetting(AI_LIMIT_KEY, v); }})),
    model && cfg.provider !== "free_test" && h(PriceOverride, {key: model, model}),
    h("p", {className: "opt-help"}, "Prompt caching is on automatically: Claude gets long, repeated instructions marked for its cache (a tenth of the input price on repeats); OpenAI and Gemini cache repeated prompt starts by themselves."));
}
