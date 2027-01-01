// Flow Scanner in the Metadata tab: the Check view of one flow, and a scan of
// every flow. The rules are in core/flow-scan.js.
import {apiVersion} from "../../inspector.js";
import {countIssues, issuesText, scanFlow, splitManaged} from "../../core/flow-scan.js";
import {downloadText, toCsv} from "../shared/csv.js";
import {queryAll} from "../shared/query.js";
import {suggestFlowFixes} from "../shared/ai.js";
import {FFBadge} from "../shared/ui.js";

const h = React.createElement;
const SEVERITY = {high: {label: "High", kind: "err"}, medium: {label: "Medium", kind: "warn"}, low: {label: "Low", kind: "info"}};
const LEVELS = ["high", "medium", "low"];

export const flowIssues = meta => scanFlow(meta, {latestApi: apiVersion});

function IssueList({issues}) {
  return h("ul", {className: "md-scan-issues"}, issues.map((i, n) => h("li", {key: n, className: "md-scan-issue " + i.severity},
    h("div", {className: "md-scan-issue-h"},
      h(FFBadge, {kind: SEVERITY[i.severity].kind}, SEVERITY[i.severity].label),
      h("b", null, i.label), i.elementLabel && h("span", null, i.elementLabel)),
    i.detail && h("div", {className: "md-scan-detail"}, i.detail),
    h("div", null, i.why),
    h("div", null, h("b", null, "Fix: "), i.fix))));
}

// ai: from useAiExplain; outline: the flow as text.
export function FlowCheck({name, issues, outline, ai}) {
  if (!issues.length) return h("div", {className: "insp-ok"}, "No problems found by the Flow Scanner.");
  return h("div", {className: "md-scan"},
    h("div", {className: "md-actions"},
      h("button", {className: "btn btn-primary btn-sm", disabled: ai.busy, onClick: () => ai.runWith(() => suggestFlowFixes(name, outline, issuesText(issues))),
        title: "Sends the flow's outline and these findings to your AI provider"}, ai.busy ? "Working…" : "✨ How to fix these")),
    ai.view,
    h(IssueList, {issues}),
    h("div", {className: "insp-meta"}, "Found by fixed rules, without AI. A finding can be fine in your flow: check before you change it."));
}

// ── Scan of every flow. Kept outside the component, so it goes on while
// another tool is open and its result is there on return. ──
const PARALLEL = 4;
let scan = null; // {rows: [{row, issues}], failed: [{row, message}], done, total, status: running | done | stopped}
let ticket = 0;
const subs = new Set();
const update = next => { scan = next; subs.forEach(f => f()); };

async function runScan(kind, rows) {
  const mine = ++ticket;
  const queue = rows.slice();
  update({rows: [], failed: [], done: 0, total: rows.length, status: "running"});
  const work = async () => {
    while (queue.length && mine === ticket) {
      const row = queue.shift();
      let found = null;
      let message = "";
      try {
        const meta = await kind.meta(row);
        if (meta) found = {row, issues: flowIssues(meta)};
        else message = "Salesforce doesn't show its content (a managed package?)";
      } catch (e) { message = e.message; }
      if (mine !== ticket) return;
      update({...scan, done: scan.done + 1, rows: found ? [...scan.rows, found] : scan.rows, failed: found ? scan.failed : [...scan.failed, {row, message}]});
    }
  };
  await Promise.all(Array.from({length: PARALLEL}, work));
  if (mine === ticket) update({...scan, status: "done"});
}
function stopScan() {
  ticket++;
  if (scan) update({...scan, status: "stopped"});
}

function useScan() {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => { subs.add(force); return () => { subs.delete(force); }; }, []);
  return scan;
}

const weight = c => c.high * 10000 + c.medium * 100 + c.low;

// rows: the flow list; onOpen(row) opens one on its Check view.
export function FlowScanAll({kind, rows, onOpen}) {
  const s = useScan();
  const [activeOnly, setActiveOnly] = React.useState(true);
  const [rule, setRule] = React.useState("");
  const [open, setOpen] = React.useState(null);
  const [orgNamespace, setOrgNamespace] = React.useState("");
  const hasNamespaced = rows.some(r => r.NamespacePrefix);
  React.useEffect(() => {
    if (!hasNamespaced) return undefined;
    let stale = false;
    queryAll("SELECT NamespacePrefix FROM Organization").then(r => { if (!stale && r[0]) setOrgNamespace(r[0].NamespacePrefix || ""); }).catch(() => {});
    return () => { stale = true; };
  }, [hasNamespaced]);
  const {own, managed} = splitManaged(rows, orgNamespace);
  const target = own.filter(r => !activeOnly || r.ActiveVersionId);
  const running = s && s.status === "running";

  const listed = (s ? s.rows : []).map(x => ({...x, count: countIssues(x.issues)}));
  const all = listed.flatMap(x => x.issues);
  const totals = countIssues(all);
  const byRule = new Map();
  for (const i of all) byRule.set(i.rule, {label: i.label, n: ((byRule.get(i.rule) || {}).n || 0) + 1, severity: i.severity});
  const shown = listed.filter(x => (rule ? x.issues.some(i => i.rule === rule) : x.issues.length))
    .sort((a, b) => weight(b.count) - weight(a.count) || kind.name(a.row).localeCompare(kind.name(b.row)));

  const exportCsv = () => downloadText("flow-scan.csv", toCsv(["Flow", "Severity", "Problem", "Element", "Detail", "Why it matters", "How to fix it"],
    listed.flatMap(x => x.issues.map(i => ({Flow: kind.name(x.row), Severity: SEVERITY[i.severity].label, Problem: i.label, Element: i.elementLabel, Detail: i.detail,
      "Why it matters": i.why, "How to fix it": i.fix})))));

  return h("div", {className: "sq3-card md-scan", "data-testid": "flow-scan"},
    h("div", {className: "md-detail-head"},
      h("span", {className: "md-kind-tile t-flow", "aria-hidden": "true"}, "🔍"),
      h("div", {className: "md-detail-tx"},
        h("div", {className: "md-detail-name"}, "Flow Scanner"),
        h("div", {className: "sq3-card-sub"}, "Finds queries and saves in loops, missing fault paths, hard-coded Ids, old versions and more. Nothing is changed."))),
    h("div", {className: "md-actions"},
      h("button", {className: "btn btn-primary btn-sm", disabled: running || !target.length, title: "Reads each flow with one API call", onClick: () => { setRule(""); setOpen(null); runScan(kind, target); }},
        running ? `Scanning… ${s.done}/${s.total}` : `${s ? "Scan again" : "Scan"} · ${target.length} flow${target.length === 1 ? "" : "s"}`),
      running && h("button", {className: "btn btn-secondary btn-sm", onClick: stopScan}, "Stop"),
      h("label", {className: "sq3-check"},
        h("input", {type: "checkbox", checked: activeOnly, disabled: running, onChange: e => setActiveOnly(e.target.checked)}),
        h("span", null, "Active flows only")),
      all.length > 0 && !running && h("button", {className: "btn btn-secondary btn-sm", onClick: exportCsv}, "Download CSV")),
    managed > 0 && h("div", {className: "insp-meta"}, `${managed} flow${managed === 1 ? "" : "s"} from installed packages ${managed === 1 ? "is" : "are"} not scanned: only their publisher can change them.`),
    !s && h("div", {className: "insp-meta"}, "Or pick a flow on the left to see what starts it and each step it runs, in order. Its Check view shows its own problems."),
    s && s.status !== "running" && !s.rows.length && h("div", {className: "insp-warn", role: "status"}, s.status === "stopped" ? "Stopped before any flow was checked." : "No flow could be checked."),
    s && s.status !== "running" && s.rows.length > 0 && h("div", {className: all.length || s.failed.length || s.status === "stopped" ? "insp-meta" : "insp-ok", role: "status"},
      `${s.status === "stopped" ? "Stopped. " : ""}${s.rows.length} of ${s.total} flow${s.total === 1 ? "" : "s"} checked: ` +
      (all.length ? LEVELS.map(l => `${totals[l]} ${SEVERITY[l].label.toLowerCase()}`).join(" · ") : "no problems found.")),
    byRule.size > 0 && h("div", {className: "sq3-pills"},
      h("button", {className: "sq3-pill" + (rule ? "" : " active"), "aria-pressed": !rule, onClick: () => setRule("")}, "All"),
      [...byRule].sort((a, b) => LEVELS.indexOf(a[1].severity) - LEVELS.indexOf(b[1].severity) || b[1].n - a[1].n).map(([id, r]) =>
        h("button", {key: id, className: "sq3-pill" + (rule === id ? " active" : ""), "aria-pressed": rule === id, onClick: () => setRule(rule === id ? "" : id)}, `${r.label} · ${r.n}`))),
    shown.length > 0 && h("ul", {className: "md-scan-list"}, shown.map(x => h("li", {key: x.row.Id},
      h("div", {className: "md-scan-row"},
        h("button", {className: "md-scan-name", "aria-expanded": open === x.row.Id, onClick: () => setOpen(open === x.row.Id ? null : x.row.Id)},
          (open === x.row.Id ? "▾ " : "▸ ") + (x.row.MasterLabel || kind.name(x.row))),
        LEVELS.filter(l => x.count[l]).map(l => h(FFBadge, {key: l, kind: SEVERITY[l].kind}, `${x.count[l]} ${SEVERITY[l].label.toLowerCase()}`)),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => onOpen(x.row)}, "Open")),
      open === x.row.Id && h(IssueList, {issues: rule ? x.issues.filter(i => i.rule === rule) : x.issues})))),
    s && s.failed.length > 0 && h("details", {className: "acc-section"},
      h("summary", null, `Not checked (${s.failed.length})`),
      h("ul", null, s.failed.map(f => h("li", {key: f.row.Id}, `${kind.name(f.row)}: ${f.message}`)))));
}
