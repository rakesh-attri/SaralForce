// "Plan" in the SOQL tab: how Salesforce would run the query, without running it.
import {sfConn, apiVersion} from "../../inspector.js";
import {hasValidConfig} from "../../llm/llm-service.js";
import {planText, readPlan} from "../../core/query-plan.js";
import {adviseQueryPlan} from "../shared/ai.js";

const h = React.createElement;
const TONE = {good: "insp-ok", ok: "insp-status-info", slow: "insp-warn"};

export async function fetchPlan(query, {tooling = false} = {}) {
  const q = String(query || "").trim();
  if (!/^select\b/i.test(q)) throw new Error("Enter a SELECT query first");
  const res = await sfConn.rest(`/services/data/v${apiVersion}/${tooling ? "tooling/" : ""}query/?explain=${encodeURIComponent(q)}`, {useCache: false});
  const plan = readPlan(res);
  if (!plan) throw new Error("Salesforce gave no plan for this query");
  return plan;
}

// state: {query, busy} | {query, error} | {query, plan}. changed: the editor
// holds another query by now.
export function PlanCard({state, changed, recycle, onClose}) {
  const [ai, setAi] = React.useState({});
  const gone = React.useRef(null);
  React.useEffect(() => { setAi({}); const c = new AbortController(); gone.current = c; return () => c.abort(); }, [state]);
  const {plan} = state;
  const ask = async () => {
    const {signal} = gone.current;
    setAi({busy: true});
    try {
      const text = await adviseQueryPlan(state.query, planText(plan), {signal});
      if (!signal.aborted) setAi({text});
    } catch (e) { if (!signal.aborted) setAi({error: e.message}); }
  };
  return h("div", {className: "sq3-card soql-plan", role: "region", "aria-label": "Query plan", "data-testid": "soql-plan"},
    h("div", {className: "sq3-card-h"},
      h("span", {className: "sq3-card-t"}, plan ? `Query plan: ${plan.title}` : "Query plan"),
      h("button", {className: "field-action-btn soql-plan-x", onClick: onClose}, "Close")),
    state.busy && h("div", {className: "insp-meta", role: "status"}, "Asking Salesforce how it would run this query…"),
    state.error && h("div", {className: "insp-error"}, state.error),
    plan && h(React.Fragment, null,
      h("div", {className: TONE[plan.verdict]}, plan.text),
      changed && h("div", {className: "insp-meta"}, "The query in the editor has changed since. Press Plan again."),
      recycle && h("div", {className: "insp-meta"}, "Salesforce has no plan for Recycle Bin queries: this is the plan for live records."),
      h("div", {className: "insp-table-wrap"}, h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, ["Plan", "Relative cost", "Records read", "Records in the object"].map(t => h("th", {key: t}, t)))),
        h("tbody", null, plan.plans.map((p, i) => h("tr", {key: i},
          h("td", null, p.lead, p.best && h("b", null, " (used)")),
          h("td", {title: "Above 1: no better than reading the whole table"}, p.cost.toLocaleString()),
          h("td", null, p.cardinality.toLocaleString()), h("td", null, `${p.records.toLocaleString()} ${p.object}`)))))),
      plan.notes.length > 0 && h("div", null,
        h("div", {className: "insp-meta"}, "Why Salesforce could not use an index:"),
        h("ul", {className: "soql-plan-notes"}, plan.notes.map(x => h("li", {key: x}, x)))),
      h("div", {className: "insp-toolbar"},
        h("button", {className: "btn btn-secondary btn-sm", disabled: ai.busy || !hasValidConfig(), onClick: ask,
          title: hasValidConfig() ? "Suggests a better filter or an index" : "AI needs a provider and API key (Settings)"}, ai.busy ? "Thinking…" : "✨ How do I make it faster?")),
      ai.error && h("div", {className: "insp-error"}, "AI request failed: " + ai.error),
      ai.text && h("div", {className: "insp-fix"}, h("div", {className: "insp-fix-why", style: {whiteSpace: "pre-wrap"}}, ai.text))),
    h("div", {className: "insp-meta"}, "From Salesforce's query plan (Beta). The query itself is not run."));
}
