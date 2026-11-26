// OmniStudio tab (standard runtime): Data Mapper Explorer with compare across
// orgs; Integration Procedures, OmniScripts and FlexCards show their counts
// until their explorers ship. Read-only: no component is run or changed.
import {safeCopyText} from "../../utils.js";
import {togglePackageMember} from "../../core/metadata.js";
import {extractSteps, formulas, mappings, orderNote, summary, counts, loadObjects, healthChecks, diffDataMappers,
  mappingCsvRows, diffCsvRows, rowLabel, searchDataMappers} from "../../core/omni-datamapper.js";
import {OMNI_TYPES, omniCapability, listOmni, getDataMapper, getAllDataMappers} from "../shared/omni-api.js";
import {toCsv, downloadText} from "../shared/csv.js";
import {useFfSession} from "../shared/session-state.js";
import {EmptyState} from "../shared/ui.js";
import {SearchSelect} from "../shared/combo.js";
import {useRelease, loadOrgs, orgByHost, fmtWhen} from "./release-state.js";
import {CardHead, orgOptions, OrgTag} from "./release-ui.js";

const h = React.createElement;

const VIEWS = [
  {id: "datamappers", label: "Data Mappers", icon: "🔀", hint: "Mappings, formulas, compare across orgs"},
  {id: "procedures", label: "Integration Procedures", icon: "⚙️", hint: "Coming next"},
  {id: "omniscripts", label: "OmniScripts", icon: "🧭", hint: "Coming next"},
  {id: "flexcards", label: "FlexCards", icon: "🃏", hint: "Coming next"}
];

const KIND_LABEL = {extract: "Extract step", formula: "Formula", mapping: "Mapping", relationship: "Relationship"};
const shownValue = v => (v === "" || v == null ? "not set" : String(v));
const csvName = s => String(s || "export").replace(/[^\w.-]+/g, "_");

function OmniStudioTab() {
  const [view, setView] = useFfSession("omni", "view", "datamappers");
  const [host, setHost] = useFfSession("omni", "host", "");
  const rel = useRelease();
  React.useEffect(() => { if (!rel.orgs && !rel.orgsBusy) loadOrgs(); }, []);
  const orgs = (rel.orgs || []).filter(o => !o.isGit);
  const org = orgByHost(host) && !orgByHost(host).isGit ? orgByHost(host) : orgs.find(o => o.isCurrent) || orgs[0] || null;
  const cur = VIEWS.find(v => v.id === view) || VIEWS[0];
  return h("div", {className: "insp-panel omni"},
    h("div", {className: "x-subnav", role: "tablist", "aria-label": "OmniStudio tools"},
      VIEWS.map(v => h("button", {key: v.id, role: "tab", "aria-selected": cur.id === v.id,
        className: "x-subnav-btn" + (cur.id === v.id ? " active" : ""), onClick: () => setView(v.id)},
      h("span", {className: "x-subnav-ico", "aria-hidden": "true"}, v.icon),
      h("span", {className: "x-subnav-tx"}, h("span", {className: "x-subnav-label"}, v.label), h("span", {className: "x-subnav-hint"}, v.hint))))),
    h("div", {className: "org-grid"},
      h("div", {className: "org-card org-card-wide"},
        h(CardHead, {icon: "🔀", title: "OmniStudio"},
          h("button", {className: "btn btn-secondary btn-sm", disabled: rel.orgsBusy, onClick: () => loadOrgs(true), title: "Re-read the orgs you're logged into"}, "↻")),
        h("div", {className: "omni-orgbar"},
          h("span", {className: "rel-org-l"}, "Org"),
          h(SearchSelect, {value: org ? org.host : "", options: orgOptions(orgs), onChange: setHost, ariaLabel: "Org", placeholder: rel.orgsBusy ? "Loading orgs…" : "Pick an org"}),
          h(OrgTag, {org})),
        rel.orgsError && h("div", {className: "insp-error"}, rel.orgsError),
        org && h(CapabilityBanner, {org}))),
    org && (cur.id === "datamappers" ? h(DataMappersView, {key: org.host, org, orgs}) : h(ComingNext, {key: org.host + cur.id, org, view: cur})));
}

// What this org has: standard OmniStudio types and their counts.
function CapabilityBanner({org}) {
  const [cap, setCap] = React.useState(null);
  React.useEffect(() => { let live = true; setCap(null); omniCapability(org).then(c => { if (live) setCap(c); }); return () => { live = false; }; }, [org.host]);
  if (!cap) return h("div", {className: "insp-meta"}, "Checking which OmniStudio components this org has…");
  if (cap.error) return h("div", {className: "insp-warn"}, cap.error);
  const has = OMNI_TYPES.filter(t => cap.types[t.type] === "supported");
  return has.length
    ? h("div", {className: "omni-cap"}, "Standard OmniStudio: ", has.map(t => h("span", {key: t.type, className: "omni-cap-pill"}, "✓ " + t.label)),
      h("span", {className: "insp-meta"}, " Read-only: nothing here runs or changes a component."))
    : h("div", {className: "insp-warn"}, "No standard OmniStudio components in this org's Metadata API. OmniStudio may be off, or it runs as the managed package (Vlocity), which SaralForce doesn't read yet.");
}

function ComingNext({org, view}) {
  const t = OMNI_TYPES.find(x => x.id === view.id);
  const [n, setN] = React.useState(null);
  React.useEffect(() => { listOmni(org, t.type).then(r => setN(r.length), () => setN(-1)); }, [org.host, t.type]);
  return h("div", {className: "org-grid"}, h("div", {className: "org-card org-card-wide"},
    h(EmptyState, {art: "table", title: `${view.label}: explorer coming next`,
      text: (n == null ? "Counting…" : n < 0 ? `This org's Metadata API doesn't list ${t.type}.` : `${n} in this org.`) +
        " For now, compare and deploy them as metadata in SandShift (preset “OmniStudio”)."})));
}

// ── Data Mappers ───────────────────────────────────────────────────────
function DataMappersView({org, orgs}) {
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [filter, setFilter] = useFfSession("omni", "dmFilter", "");
  const [sel, setSel] = useFfSession("omni", "dmSel", "");
  const [pkg, setPkg] = useFfSession("metadata", "pkg", {});
  const [search, setSearch] = React.useState("");
  const [found, setFound] = React.useState(null);
  const [status, setStatus] = React.useState("");
  const load = fresh => { setError(""); listOmni(org, "OmniDataTransform", {fresh}).then(setRows, e => { setRows([]); setError(e.message); }); };
  React.useEffect(() => { setRows(null); load(false); }, [org.host]);
  const f = filter.trim().toLowerCase();
  const shown = (rows || []).filter(r => !f || r.fullName.toLowerCase().includes(f));
  const row = (rows || []).find(r => r.fullName === sel) || null;
  const runSearch = async () => {
    if (!search.trim() || !rows) return;
    setFound(null);
    try {
      const all = await getAllDataMappers(org, rows, {onStatus: setStatus});
      setFound({query: search.trim(), results: searchDataMappers(all, search), scanned: all.filter(a => a.mapper).length, failed: all.filter(a => a.error).length});
    } catch (e) {
      setFound({query: search.trim(), error: e.message, results: []});
    } finally { setStatus(""); }
  };
  return h("div", {className: "omni-stack"},
    h("div", {className: "org-card omni-search"},
      h("div", {className: "omni-search-row"},
        h("input", {className: "soql-save-input", value: search, placeholder: "Search every Data Mapper: Account.Phone, a JSON path, a formula word, a filter value…",
          "aria-label": "Search every Data Mapper", onChange: e => setSearch(e.target.value), onKeyDown: e => { if (e.key === "Enter") runSearch(); }}),
        h("button", {className: "btn btn-primary btn-sm", disabled: !rows || !rows.length || !search.trim() || !!status, onClick: runSearch}, status ? "Searching…" : "Search all")),
      status && h("div", {className: "insp-status-info"}, status),
      found && h(SearchResults, {found, onOpen: n => { setSel(n); setFound(null); }})),
    h("div", {className: "usr-layout"},
      h("div", {className: "usr-side"},
        h("div", {className: "sq3-card md-side"},
          h("div", {className: "omni-side-h"}, h("strong", null, "Data Mappers"), rows && h("span", {className: "insp-meta"}, ` ${rows.length}`),
            h("button", {className: "btn btn-secondary btn-sm", onClick: () => load(true), title: "List again"}, "↻")),
          h("input", {className: "soql-save-input md-filter", value: filter, placeholder: "Filter by name…", "aria-label": "Filter Data Mappers", onChange: e => setFilter(e.target.value)}),
          error && h("div", {className: "insp-error"}, error),
          !rows && !error && h("div", {className: "insp-meta"}, "Loading…"),
          rows && !shown.length && !error && h("div", {className: "insp-meta md-empty"}, f ? "No matches." : "No Data Mappers in this org."),
          h("div", {className: "sq3-saved-list md-list"}, shown.slice(0, 400).map(r => h("div", {
            key: r.fullName, role: "button", tabIndex: 0, title: r.fullName,
            className: "sq3-saved-row md-row" + (r.fullName === sel ? " selected" : ""),
            onClick: () => setSel(r.fullName), onKeyDown: e => { if (e.key === "Enter") setSel(r.fullName); }
          },
            h("span", {className: "md-kind-tile sm t-flow", "aria-hidden": "true"}, "⇄"),
            h("span", {className: "sq3-saved-tx"},
              h("span", {className: "sq3-saved-label"}, r.name),
              h("span", {className: "sq3-saved-q"}, `v${r.version ?? "?"} · ${r.lastModifiedByName || "?"} · ${fmtWhen(r.lastModifiedDate)}`)),
            (pkg.OmniDataTransform || []).includes(r.fullName) && h("span", {className: "md-in-pkg", title: "In package.xml"}, "📦"),
            h("span", {className: "sq3-saved-chev", "aria-hidden": "true"}, "›")))))),
      h("div", {className: "usr-main"},
        row
          ? h(MapperDetail, {key: org.host + row.fullName, org, orgs, row, inPkg: (pkg.OmniDataTransform || []).includes(row.fullName),
            onTogglePkg: () => setPkg(p => togglePackageMember(p, "OmniDataTransform", row.fullName))})
          : h("div", {className: "sq3-card"}, h(EmptyState, {art: "table", title: "Pick a Data Mapper",
            text: "See its mappings side by side, its formulas, extract steps and settings, and compare it with the same one in another org."})))));
}

function SearchResults({found, onOpen}) {
  if (found.error) return h("div", {className: "insp-error"}, found.error);
  return h("div", {className: "omni-results"},
    h("div", {className: "insp-meta"}, `${found.results.length} Data Mapper(s) match “${found.query}” · ${found.scanned} scanned` +
      (found.failed ? ` · ${found.failed} couldn't be read` : "") + ". Integration Procedures, OmniScripts, Apex and dynamic paths aren't searched."),
    found.results.slice(0, 50).map(r => h("div", {key: r.fullName, className: "omni-result"},
      h("button", {className: "omni-link", onClick: () => onOpen(r.fullName)}, r.name), h("span", {className: "omni-pill"}, r.type),
      h("ul", null, r.matches.slice(0, 6).map((m, i) => h("li", {key: i}, h("span", {className: "insp-meta"}, m.where + ": "), m.text)),
        r.matches.length > 6 && h("li", {className: "insp-meta"}, `and ${r.matches.length - 6} more`)))));
}

const DETAIL_TABS = [["overview", "Overview"], ["mappings", "Mappings"], ["formulas", "Formulas"], ["settings", "Settings"], ["checks", "Checks"], ["raw", "Raw metadata"]];

function MapperDetail({org, orgs, row, inPkg, onTogglePkg}) {
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState("");
  const [tab, setTab] = useFfSession("omni", "dmTab", "overview");
  const [comparing, setComparing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const load = fresh => { setError(""); getDataMapper(org, row.fullName, {fresh}).then(setData, e => setError(e.message)); };
  React.useEffect(() => { setData(null); load(false); }, [row.fullName]);
  if (error) return h("div", {className: "sq3-card"}, h("div", {className: "insp-error"}, `Couldn't read ${row.fullName}: ${error}`), h("button", {className: "btn btn-secondary btn-sm", onClick: () => load(true)}, "Try again"));
  if (!data) return h("div", {className: "sq3-card"}, h("div", {className: "insp-status-info"}, `Retrieving ${row.fullName}…`));
  const m = data.mapper;
  const checks = healthChecks(m);
  const exportCsv = () => downloadText(`${csvName(m.uniqueName)}-mappings.csv`, toCsv(Object.keys(mappingCsvRows(m)[0] || {Kind: ""}), mappingCsvRows(m)));
  return h("div", {className: "sq3-card omni-detail"},
    h("div", {className: "omni-head"},
      h("div", null,
        h("div", {className: "omni-title"}, m.name, " ", h("span", {className: "omni-pill"}, m.type),
          m.version != null && h("span", {className: "omni-pill omni-pill-off"}, "v" + m.version),
          m.active != null && h("span", {className: "omni-pill " + (m.active ? "omni-pill-ok" : "omni-pill-off")}, m.active ? "Active" : "Inactive")),
        h("div", {className: "insp-meta"}, `${org.name} · retrieved ${new Date(data.at).toLocaleTimeString()} · modified ${fmtWhen(row.lastModifiedDate)} by ${row.lastModifiedByName || "?"}`)),
      h("div", {className: "omni-actions"},
        h("button", {className: "btn btn-primary btn-sm", onClick: () => setComparing(c => !c)}, comparing ? "Close compare" : "⚖️ Compare with another org"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: exportCsv}, "⬇ CSV"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: onTogglePkg}, inPkg ? "✓ In package.xml" : "＋ package.xml"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => { safeCopyText(m.uniqueName); setCopied(true); setTimeout(() => setCopied(false), 1200); }}, copied ? "Copied" : "Copy name"),
        h("a", {className: "btn btn-secondary btn-sm", href: `https://${org.host}/lightning/o/OmniDataTransform/home`, target: "_blank", rel: "noopener noreferrer"}, "Open in Salesforce ↗"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => load(true), title: "Retrieve again"}, "↻"))),
    comparing && h(CompareView, {left: {org, row, data}, orgs}),
    h("div", {className: "md-detail-tabs", role: "tablist"}, DETAIL_TABS.map(([id, label]) => h("button", {key: id, role: "tab", "aria-selected": tab === id,
      className: "insp-chip rel-chip" + (tab === id ? " on" : ""), onClick: () => setTab(id)},
    label, id === "checks" && checks.length ? ` · ${checks.length}` : ""))),
    tab === "overview" && h(Overview, {m, checks, onChecks: () => setTab("checks")}),
    tab === "mappings" && h(MappingTable, {m}),
    tab === "formulas" && h(FormulaTable, {m}),
    tab === "settings" && h(SettingsTable, {m}),
    tab === "checks" && h(ChecksList, {m, checks}),
    tab === "raw" && h(RawView, {xml: data.xml, name: m.uniqueName}));
}

function Overview({m, checks, onChecks}) {
  const c = counts(m);
  const tiles = [["Mappings", c.mappings], ["Formulas", c.formulas], m.type !== "Transform" && m.type !== "Load" && ["Extract steps", c.steps],
    m.type === "Load" && ["Objects", loadObjects(m).length], c.disabled > 0 && ["Disabled rows", c.disabled]].filter(Boolean);
  return h("div", {className: "omni-overview"},
    h("p", {className: "omni-summary"}, summary(m)),
    m.description && h("p", {className: "insp-meta"}, m.description),
    h("div", {className: "omni-tiles"}, tiles.map(([l, n]) => h("div", {key: l, className: "omni-tile"}, h("strong", null, n), h("span", null, l))),
      h("div", {className: "omni-tile"}, h("strong", null, `${m.inputType || "?"} → ${m.outputType || "?"}`), h("span", null, "Input → output"))),
    checks.length > 0 && h("button", {className: "omni-checks-link", onClick: onChecks}, `${checks.length} thing(s) to review →`),
    extractSteps(m).length > 0 && h(StepsTable, {m}),
    m.type === "Load" && h("div", null, h("h4", {className: "omni-h"}, "Objects saved, in configured order"),
      h("table", {className: "insp-table"}, h("thead", null, h("tr", null, h("th", null, "Order"), h("th", null, "Object"), h("th", null, "Fields"), h("th", null, "Matched on (upsert key)"))),
        h("tbody", null, loadObjects(m).map(o => h("tr", {key: o.object}, h("td", null, o.order ?? "—"), h("td", null, o.object), h("td", null, o.fields),
          h("td", null, o.upsertKeys.length ? o.upsertKeys.join(", ") : h("span", {className: "insp-meta"}, "none: creates records"))))))));
}

function StepsTable({m}) {
  return h("div", null, h("h4", {className: "omni-h"}, "Extract steps, in configured order"),
    h("table", {className: "insp-table"},
      h("thead", null, h("tr", null, h("th", null, "Step"), h("th", null, "Object"), h("th", null, "Saved as"), h("th", null, "Filters"))),
      h("tbody", null, extractSteps(m).map((s, i) => h("tr", {key: i},
        h("td", null, s.step ?? "—"), h("td", null, s.object), h("td", {className: "ff-mono"}, s.variable),
        h("td", null, s.filters.length ? s.filters.map((f, j) => h("div", {key: j, className: "ff-mono"}, `${f.field} ${f.op} ${f.value}`)) : h("span", {className: "insp-meta"}, "no filter")))))));
}

const SORTS = [["original", "Original order"], ["source", "Source A–Z"], ["target", "Target A–Z"], ["formula", "Formulas / defaults first"]];

function MappingTable({m}) {
  const [q, setQ] = React.useState("");
  const [sort, setSort] = React.useState("original");
  let list = mappings(m);
  const t = q.trim().toLowerCase();
  if (t) list = list.filter(r => [r.input, r.output, r.outputObject, r.defaultValue].some(v => String(v).toLowerCase().includes(t)));
  if (sort === "source") list = list.slice().sort((a, b) => a.input.localeCompare(b.input));
  if (sort === "target") list = list.slice().sort((a, b) => a.output.localeCompare(b.output));
  if (sort === "formula") list = list.slice().sort((a, b) => Number(!!b.defaultValue) - Number(!!a.defaultValue));
  return h("div", null,
    h("div", {className: "omni-tools"},
      h("input", {className: "soql-save-input", value: q, placeholder: "Search source, target, default…", onChange: e => setQ(e.target.value), "aria-label": "Search mappings"}),
      h("select", {className: "sbx-select", value: sort, onChange: e => setSort(e.target.value), "aria-label": "Sort"}, SORTS.map(([v, l]) => h("option", {key: v, value: v}, l)))),
    h("div", {className: "insp-meta"}, sort === "original" ? orderNote(m) : "Sorting changes this view only. Salesforce configuration is unchanged."),
    !list.length ? h("div", {className: "insp-meta"}, t ? "No matches." : "No mapping rows.") :
      h("div", {className: "insp-table-wrap"}, h("table", {className: "insp-table omni-map"},
        h("thead", null, h("tr", null, m.type === "Load" && h("th", null, "Order"), h("th", null, "Source / input"), h("th", {"aria-hidden": "true"}, ""), h("th", null, "Target / output"), h("th", null, "Default / format"), h("th", null, "Details"))),
        h("tbody", null, list.map(r => h("tr", {key: r.index, className: r.disabled ? "omni-disabled" : ""},
          m.type === "Load" && h("td", null, r.seq.creation ?? "—"),
          h("td", {className: "ff-mono"}, r.kind === "relationship" ? h("span", {className: "insp-meta"}, `Id of object #${r.seq.linked ?? "?"}`) : r.input || h("span", {className: "insp-meta"}, "Source not set")),
          h("td", {className: "omni-arrow", "aria-hidden": "true"}, "→"),
          h("td", {className: "ff-mono"}, (r.outputObject && r.outputObject !== "json" ? r.outputObject + "." : "") + r.output),
          h("td", null, [r.defaultValue && `Default: ${r.defaultValue}`, r.format && `Format: ${r.format}`].filter(Boolean).join(" · ") || "—"),
          h("td", {className: "insp-meta"}, [r.upsertKey && "Upsert key", r.requiredForUpsert && "Required for upsert", r.disabled && "Disabled", r.kind === "relationship" && `Link: ${r.linkedField}`].filter(Boolean).join(" · "))))))));
}

function FormulaTable({m}) {
  const list = formulas(m);
  if (!list.length) return h("div", {className: "insp-meta"}, m.type === "Turbo Extract" ? "Turbo Extracts don't use formulas." : "No formulas.");
  return h("div", null, h("div", {className: "insp-meta"}, "Configured order: Formula sequence."),
    h("table", {className: "insp-table"},
      h("thead", null, h("tr", null, h("th", null, "Order"), h("th", null, "Formula"), h("th", null, "Result path"), h("th", null, ""))),
      h("tbody", null, list.map(r => h("tr", {key: r.index, className: r.disabled ? "omni-disabled" : ""},
        h("td", null, r.seq.formula ?? "—"), h("td", {className: "ff-mono omni-formula"}, r.formula), h("td", {className: "ff-mono"}, r.formulaResult),
        h("td", null, h("button", {className: "btn btn-secondary btn-sm", onClick: () => safeCopyText(r.formula)}, "Copy")))))));
}

function SettingsTable({m}) {
  const entries = Object.entries(m.settings);
  return h("table", {className: "insp-table"},
    h("tbody", null,
      [["Input type", m.inputType], ["Output type", m.outputType], ["Unique name", m.uniqueName]].map(([k, v]) => h("tr", {key: k}, h("th", null, k), h("td", null, v || "—"))),
      entries.map(([k, v]) => h("tr", {key: k}, h("th", {className: "ff-mono"}, k), h("td", {className: "ff-mono"}, v === "" ? "—" : v)))));
}

function ChecksList({m, checks}) {
  if (!checks.length) return h("div", {className: "insp-status-ok"}, "Nothing to review in this configuration. These checks read the configuration only; runtime data can still behave differently.");
  return h("div", {className: "omni-checks"}, checks.map((c, i) => h("div", {key: i, className: "omni-check omni-check-" + c.level},
    h("strong", null, (c.level === "review" ? "Needs review · " : "Info · ") + c.title), h("div", null, c.detail),
    c.rows.length > 0 && h("ul", null, c.rows.slice(0, 8).map(ix => h("li", {key: ix, className: "ff-mono"}, rowLabel(m.rows[ix])))))));
}

function RawView({xml, name}) {
  return h("div", null,
    h("div", {className: "omni-tools"},
      h("button", {className: "btn btn-secondary btn-sm", onClick: () => safeCopyText(xml)}, "Copy"),
      h("button", {className: "btn btn-secondary btn-sm", onClick: () => downloadText(`${csvName(name)}.rpt-meta.xml`, xml, "application/xml")}, "⬇ Download")),
    h("pre", {className: "omni-raw"}, xml));
}

// ── Compare with another org ───────────────────────────────────────────
const RESULT = {changed: ["warn", "Changed"], order: ["info", "Order differs"], left: ["ok", "Only left"], right: ["err", "Only right"], ambiguous: ["warn", "Needs manual match"], same: ["off", "Same"]};
const FILTERS = [["diff", "Differences"], ["changed", "Changed"], ["left", "Only left"], ["right", "Only right"], ["order", "Order"], ["ambiguous", "Needs match"], ["all", "All rows"]];

function CompareView({left, orgs}) {
  const others = orgs.filter(o => o.host !== left.org.host);
  const [host, setHost] = useFfSession("omni", "cmpHost", "");
  const rightOrg = others.find(o => o.host === host) || others[0] || null;
  const [rows, setRows] = React.useState(null);
  const [pick, setPick] = React.useState("");
  const [right, setRight] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [filter, setFilter] = React.useState("diff");
  const [note, setNote] = React.useState("");
  React.useEffect(() => {
    setRows(null); setRight(null); setPick(""); setError(""); setNote("");
    if (rightOrg) listOmni(rightOrg, "OmniDataTransform").then(setRows, e => { setRows([]); setError(e.message); });
  }, [rightOrg && rightOrg.host]);
  const compare = async fullName => {
    setPick(fullName); setBusy(true); setError(""); setRight(null);
    try { setRight(await getDataMapper(rightOrg, fullName)); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  // Same as left: the exact unique name, else the same name when only one version exists there.
  const sameAsLeft = () => {
    const lm = left.data.mapper;
    const exact = rows.find(r => r.fullName === left.row.fullName);
    if (exact) { setNote(""); return compare(exact.fullName); }
    const byName = rows.filter(r => r.name === lm.name);
    if (byName.length === 1) { setNote(`No ${left.row.fullName} there: comparing with ${byName[0].fullName}, its only version of ${lm.name}.`); return compare(byName[0].fullName); }
    setNote(byName.length ? `${byName.length} versions of ${lm.name} there: pick one.` : `No Data Mapper named ${lm.name} in ${rightOrg.name}: pick one by hand.`);
    return null;
  };
  const diff = React.useMemo(() => (right ? diffDataMappers(left.data.mapper, right.mapper) : null), [right, left.data]);
  if (!others.length) return h("div", {className: "insp-warn"}, "Log in to another org in this browser (a sandbox or production), then press ↻ next to the org picker.");
  const shown = diff ? diff.rows.filter(r => filter === "all" ? true : filter === "diff" ? r.status !== "same" : r.status === filter) : [];
  return h("div", {className: "omni-compare"},
    h("div", {className: "omni-cmp-bar"},
      h("div", null, h("span", {className: "rel-org-l"}, "Compare with org"),
        h(SearchSelect, {value: rightOrg ? rightOrg.host : "", options: orgOptions(others), onChange: setHost, ariaLabel: "Compare with org"}), h(OrgTag, {org: rightOrg})),
      h("div", null, h("span", {className: "rel-org-l"}, "Data Mapper"),
        h(SearchSelect, {value: pick, options: (rows || []).map(r => ({value: r.fullName, label: r.name, sub: `v${r.version ?? "?"}`})),
          onChange: compare, ariaLabel: "Data Mapper in the other org", placeholder: rows ? "Pick one…" : "Loading…", disabled: !rows || busy})),
      h("button", {className: "btn btn-secondary btn-sm", disabled: !rows || busy, onClick: sameAsLeft}, "＋ Same as left")),
    note && h("div", {className: "insp-meta"}, note),
    error && h("div", {className: "insp-error"}, error),
    busy && h("div", {className: "insp-status-info"}, `Retrieving ${pick} from ${rightOrg.name}…`),
    diff && h("div", null,
      h("div", {className: "omni-cmp-sum " + (diff.rows.some(r => r.status !== "same") || diff.stats.header ? "warn" : "ok")}, diff.summary),
      h("div", {className: "insp-meta"}, `Left: ${left.org.name} · ${left.row.fullName} · retrieved ${new Date(left.data.at).toLocaleTimeString()}  |  Right: ${rightOrg.name} · ${pick} · retrieved ${new Date(right.at).toLocaleTimeString()}. Rows are matched by their global key, else by what they map. A difference is a fact about configuration, not a confirmed cause.`),
      diff.header.length > 0 && h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "Setting"), h("th", null, left.org.name), h("th", null, rightOrg.name))),
        h("tbody", null, diff.header.map(x => h("tr", {key: x.field}, h("td", {className: x.setting ? "ff-mono" : ""}, x.field), h("td", null, shownValue(x.left)), h("td", null, shownValue(x.right)))))),
      h("div", {className: "omni-tools"},
        FILTERS.map(([id, label]) => h("button", {key: id, className: "insp-chip rel-chip" + (filter === id ? " on" : ""), onClick: () => setFilter(id)},
          label, id !== "all" && id !== "diff" ? ` · ${diff.stats[id] || 0}` : "")),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => downloadText(`${csvName(left.data.mapper.name)}-compare.csv`, toCsv(["Result", "Kind", "Row", "Details"], diffCsvRows(diff)))}, "⬇ CSV")),
      !shown.length ? h("div", {className: "insp-meta"}, filter === "diff" ? "No row differences." : "Nothing in this filter.") :
        h("div", {className: "insp-table-wrap"}, h("table", {className: "insp-table"},
          h("thead", null, h("tr", null, h("th", null, "Result"), h("th", null, "Kind"), h("th", null, "Row"), h("th", null, "What differs"))),
          h("tbody", null, shown.map((r, i) => h("tr", {key: i},
            h("td", null, h("span", {className: "omni-res omni-res-" + RESULT[r.status][0]}, RESULT[r.status][1])),
            h("td", null, KIND_LABEL[r.kind] || r.kind),
            h("td", {className: "ff-mono"}, r.label),
            h("td", null, r.changes.length ? r.changes.map((c, j) => h("div", {key: j}, h("strong", null, c.field + ": "), h("span", {className: "ff-mono"}, `${shownValue(c.left)} → ${shownValue(c.right)}`)))
              : r.note || (r.status === "left" ? `Not in ${rightOrg.name}` : r.status === "right" ? `Not in ${left.org.name}` : "")))))))));
}

export {OmniStudioTab};
