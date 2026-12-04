// OmniStudio tab (standard runtime): Data Mapper Explorer with compare across
// orgs and versions; Integration Procedures, OmniScripts and FlexCards show
// their counts until their explorers ship. Read-only: no component is run or
// changed.
import {safeCopyText} from "../../utils.js";
import {togglePackageMember} from "../../core/metadata.js";
import {extractSteps, formulas, mappings, orderNote, summary, counts, loadObjects, healthChecks, diffDataMappers,
  mappingCsvRows, diffCsvRows, rowLabel, searchDataMappers, ioTree, checkSample, MAPPER_TYPES} from "../../core/omni-datamapper.js";
import {OMNI_TYPES, omniCapability, listOmni, listDataMappers, getDataMapper, getAllDataMappers, usedBy} from "../shared/omni-api.js";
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
const Wrap = (...kids) => h("div", {className: "insp-table-wrap omni-wrap"}, ...kids);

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
    h("div", {className: "org-card org-card-wide omni-orgcard"},
      h(CardHead, {icon: "🔀", title: "OmniStudio"},
        h("button", {className: "btn btn-secondary btn-sm", disabled: rel.orgsBusy, onClick: () => loadOrgs(true), title: "Re-read the orgs you're logged into"}, "↻")),
      h("div", {className: "omni-orgbar"},
        h("span", {className: "rel-org-l"}, "Org"),
        h(SearchSelect, {value: org ? org.host : "", options: orgOptions(orgs), onChange: setHost, ariaLabel: "Org", placeholder: rel.orgsBusy ? "Loading orgs…" : "Pick an org"}),
        h(OrgTag, {org})),
      rel.orgsError && h("div", {className: "insp-error"}, rel.orgsError),
      org && h(CapabilityBanner, {org})),
    org && (cur.id === "datamappers" ? h(DataMappersView, {key: org.host, org, orgs}) : h(ComingNext, {key: org.host + cur.id, org, view: cur})));
}

// What this org has: standard OmniStudio types.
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
  React.useEffect(() => { listOmni(org, t.type, {includeManaged: true}).then(r => setN(r.length), () => setN(-1)); }, [org.host, t.type]);
  return h("div", {className: "org-card org-card-wide omni-gap"},
    h(EmptyState, {art: "table", title: `${view.label}: explorer coming next`,
      text: (n == null ? "Counting…" : n < 0 ? `This org's Metadata API doesn't list ${t.type}.` : `${n} in this org.`) +
        " For now, compare and deploy them as metadata in SandShift (preset “OmniStudio”)."}));
}

// ── Data Mappers: list ─────────────────────────────────────────────────
const LIST_SORTS = {name: (a, b) => a.name.localeCompare(b.name) || (b.version || 0) - (a.version || 0),
  type: (a, b) => (a.type || "~").localeCompare(b.type || "~") || a.name.localeCompare(b.name),
  modified: (a, b) => String(b.lastModifiedDate).localeCompare(String(a.lastModifiedDate))};

function DataMappersView({org, orgs}) {
  const [rows, setRows] = React.useState(null);
  const [error, setError] = React.useState("");
  const [filter, setFilter] = useFfSession("omni", "dmFilter", "");
  const [typeF, setTypeF] = useFfSession("omni", "dmType", "");
  const [srcF, setSrcF] = useFfSession("omni", "dmSource", "");
  const [activeOnly, setActiveOnly] = useFfSession("omni", "dmActive", false);
  const [sort, setSort] = useFfSession("omni", "dmSort", "name");
  const [sel, setSel] = useFfSession("omni", "dmSel", "");
  const [pkg, setPkg] = useFfSession("metadata", "pkg", {});
  const [search, setSearch] = React.useState("");
  const [found, setFound] = React.useState(null);
  const [status, setStatus] = React.useState("");
  const load = fresh => { setError(""); listDataMappers(org, {fresh}).then(setRows, e => { setRows([]); setError(e.message); }); };
  React.useEffect(() => { setRows(null); load(false); }, [org.host]);
  const row = (rows || []).find(r => r.fullName === sel) || null;
  const f = filter.trim().toLowerCase();
  const shown = (rows || []).filter(r => (!f || `${r.name} ${r.description}`.toLowerCase().includes(f)) &&
    (!typeF || r.type === typeF) && (!srcF || (srcF === "package") === !!r.packaged) && (!activeOnly || r.active !== false))
    .sort(LIST_SORTS[sort] || LIST_SORTS.name);
  const typeCount = t => (rows || []).filter(r => r.type === t).length;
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
  if (row) {
    return h("div", {className: "omni-stack"},
      h("button", {className: "btn btn-secondary btn-sm omni-back", onClick: () => setSel("")}, `‹ All Data Mappers (${rows.length})`),
      h(MapperDetail, {key: org.host + row.fullName, org, orgs, row, rows, inPkg: (pkg.OmniDataTransform || []).includes(row.fullName),
        onTogglePkg: () => setPkg(p => togglePackageMember(p, "OmniDataTransform", row.fullName))}));
  }
  return h("div", {className: "omni-stack"},
    h("div", {className: "org-card omni-search"},
      h("div", {className: "omni-search-row"},
        h("input", {className: "soql-save-input", value: search, placeholder: "Search every Data Mapper: Account.Phone, a JSON path, a formula word, a filter value…",
          "aria-label": "Search every Data Mapper", onChange: e => setSearch(e.target.value), onKeyDown: e => { if (e.key === "Enter") runSearch(); }}),
        h("button", {className: "btn btn-primary btn-sm", disabled: !rows || !rows.length || !search.trim() || !!status, onClick: runSearch}, status ? "Searching…" : "Search all")),
      status && h("div", {className: "insp-status-info"}, status),
      found && h(SearchResults, {found, onOpen: n => { setSel(n); setFound(null); }})),
    h("div", {className: "org-card omni-list"},
      h("div", {className: "omni-list-h"},
        h("strong", null, "Data Mappers"), rows && h("span", {className: "insp-meta"}, ` ${shown.length} of ${rows.length}`),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => load(true), title: "List again"}, "↻")),
      rows && rows.note && h("div", {className: "insp-meta"}, rows.note),
      rows && rows.length > 0 && h("div", {className: "omni-filters"},
        h("input", {className: "soql-save-input", value: filter, placeholder: "Filter by name or description…", "aria-label": "Filter Data Mappers", onChange: e => setFilter(e.target.value)}),
        h("div", {className: "omni-chips"},
          h("button", {className: "insp-chip rel-chip" + (!typeF ? " on" : ""), onClick: () => setTypeF("")}, `All types · ${rows.length}`),
          MAPPER_TYPES.filter(t => typeCount(t)).map(t => h("button", {key: t, className: "insp-chip rel-chip" + (typeF === t ? " on" : ""), onClick: () => setTypeF(typeF === t ? "" : t)}, `${t} · ${typeCount(t)}`))),
        h("div", {className: "omni-chips"},
          h("select", {className: "sbx-select", value: srcF, onChange: e => setSrcF(e.target.value), "aria-label": "Source"},
            h("option", {value: ""}, "Built here and packaged"), h("option", {value: "org"}, "Built in this org"), h("option", {value: "package"}, "From a package")),
          h("select", {className: "sbx-select", value: sort, onChange: e => setSort(e.target.value), "aria-label": "Sort"},
            h("option", {value: "name"}, "Sort: name"), h("option", {value: "type"}, "Sort: type"), h("option", {value: "modified"}, "Sort: recently changed")),
          h("label", {className: "sq3-check"}, h("input", {type: "checkbox", checked: activeOnly, onChange: e => setActiveOnly(e.target.checked)}), " Active only"))),
      error && h("div", {className: "insp-error"}, error),
      !rows && !error && h("div", {className: "insp-meta"}, "Loading…"),
      rows && !shown.length && !error && h("div", {className: "insp-meta"}, rows.length ? "No matches." : "No Data Mappers in this org."),
      shown.length > 0 && Wrap(h("table", {className: "insp-table omni-list-table"},
        h("thead", null, h("tr", null, h("th", null, "Name"), h("th", null, "Type"), h("th", null, "Description"), h("th", null, "Version"), h("th", null, "Source"), h("th", null, "Changed"))),
        h("tbody", null, shown.slice(0, 500).map(r => h("tr", {key: r.fullName, className: "omni-list-row", tabIndex: 0, title: r.fullName,
          onClick: () => setSel(r.fullName), onKeyDown: e => { if (e.key === "Enter") setSel(r.fullName); }},
        h("td", null, h("span", {className: "omni-link"}, r.name), (pkg.OmniDataTransform || []).includes(r.fullName) && h("span", {className: "md-in-pkg", title: "In package.xml"}, " 📦")),
        h("td", null, r.type ? h("span", {className: "omni-pill"}, r.type) : h("span", {className: "insp-meta"}, "—")),
        h("td", {className: "omni-desc"}, r.description || h("span", {className: "insp-meta"}, "—")),
        h("td", null, `v${r.version ?? "?"}`, r.active === true ? h("span", {className: "omni-pill omni-pill-ok"}, " Active") : r.active === false ? h("span", {className: "omni-pill omni-pill-off"}, " Inactive") : null),
        h("td", null, r.packaged ? h("span", {className: "omni-pill omni-pill-off", title: r.namespace ? `Namespace ${r.namespace}` : "Installed with a package"}, "Package") : "This org"),
        h("td", {className: "insp-meta"}, `${fmtWhen(r.lastModifiedDate)}${r.lastModifiedByName ? " · " + r.lastModifiedByName : ""}`)))))),
      shown.length > 500 && h("div", {className: "insp-meta"}, `Showing 500 of ${shown.length}; filter to narrow.`)));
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

// ── Data Mappers: one mapper ───────────────────────────────────────────
const DETAIL_TABS = [["overview", "Overview"], ["mappings", "Mappings"], ["formulas", "Formulas"], ["tree", "Input / output tree"],
  ["sample", "Sample JSON"], ["usedby", "Used by"], ["checks", "Checks"], ["settings", "Settings"], ["raw", "Raw"]];

function MapperDetail({org, orgs, row, rows, inPkg, onTogglePkg}) {
  const [data, setData] = React.useState(null);
  const [error, setError] = React.useState("");
  const [openUrl, setOpenUrl] = React.useState("");
  const [tab, setTab] = useFfSession("omni", "dmTab", "overview");
  const [comparing, setComparing] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const load = fresh => { setError(""); setOpenUrl(""); getDataMapper(org, row, {fresh}).then(setData, e => { setError(e.message); setOpenUrl(e.openUrl || ""); }); };
  React.useEffect(() => { setData(null); load(false); }, [row.fullName]);
  if (error) {
    return h("div", {className: "org-card"}, h("div", {className: "insp-error"}, `Couldn't read ${row.fullName}: ${error}`),
      h("div", {className: "omni-actions"},
        openUrl && h("a", {className: "btn btn-primary btn-sm", href: openUrl, target: "_blank", rel: "noopener noreferrer"}, "Open in Salesforce ↗"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => load(true)}, "Try again")));
  }
  if (!data) return h("div", {className: "org-card"}, h("div", {className: "insp-status-info"}, `Reading ${row.fullName}…`));
  const m = data.mapper;
  const checks = healthChecks(m);
  const tabs = DETAIL_TABS.filter(([id]) => !(id === "formulas" && m.type === "Turbo Extract"));
  const exportCsv = () => downloadText(`${csvName(m.uniqueName)}-mappings.csv`, toCsv(Object.keys(mappingCsvRows(m)[0] || {Kind: ""}), mappingCsvRows(m)));
  return h("div", {className: "org-card omni-detail"},
    h("div", {className: "omni-head"},
      h("div", {className: "omni-head-t"},
        h("div", {className: "omni-title"}, h("span", {className: "omni-title-n"}, m.name || row.name), h("span", {className: "omni-pill"}, m.type),
          m.version != null && h("span", {className: "omni-pill omni-pill-off"}, "v" + m.version),
          m.active != null && h("span", {className: "omni-pill " + (m.active ? "omni-pill-ok" : "omni-pill-off")}, m.active ? "Active" : "Inactive"),
          row.packaged && h("span", {className: "omni-pill omni-pill-off"}, "From a package")),
        h("div", {className: "insp-meta"}, `${org.name} · ${data.xml ? "retrieved" : "read from records"} ${new Date(data.at).toLocaleTimeString()}` +
          (row.lastModifiedDate ? ` · changed ${fmtWhen(row.lastModifiedDate)}${row.lastModifiedByName ? " by " + row.lastModifiedByName : ""}` : ""))),
      h("div", {className: "omni-actions"},
        h("button", {className: "btn btn-primary btn-sm", onClick: () => setComparing(c => !c)}, comparing ? "Close compare" : "⚖️ Compare"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: exportCsv}, "⬇ CSV"),
        !row.packaged && h("button", {className: "btn btn-secondary btn-sm", onClick: onTogglePkg}, inPkg ? "✓ In package.xml" : "＋ package.xml"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => { safeCopyText(m.uniqueName || row.fullName); setCopied(true); setTimeout(() => setCopied(false), 1200); }}, copied ? "Copied" : "Copy name"),
        h("a", {className: "btn btn-secondary btn-sm", href: `https://${org.host}/lightning/o/OmniDataTransform/home`, target: "_blank", rel: "noopener noreferrer"}, "Open in Salesforce ↗"),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => load(true), title: "Read again"}, "↻"))),
    row.packaged && h("div", {className: "insp-meta omni-note"}, "From a Salesforce package: read-only here. Clone it in Salesforce to change it."),
    !data.xml && h("div", {className: "insp-meta omni-note"}, "Read from the org's OmniDataTransform records (the Metadata API didn't hand this one over)."),
    comparing && h(CompareView, {left: {org, row, data}, orgs, rows}),
    h("div", {className: "md-detail-tabs", role: "tablist"}, tabs.map(([id, label]) => h("button", {key: id, role: "tab", "aria-selected": tab === id,
      className: "insp-chip rel-chip" + (tab === id ? " on" : ""), onClick: () => setTab(id)},
    label, id === "checks" && checks.length ? ` · ${checks.length}` : ""))),
    tab === "overview" && h(Overview, {m, checks, onChecks: () => setTab("checks")}),
    tab === "mappings" && h(MappingTable, {m}),
    tab === "formulas" && h(FormulaTable, {m}),
    tab === "tree" && h(TreeView, {m}),
    tab === "sample" && h(SampleCheck, {m}),
    tab === "usedby" && h(UsedByView, {org, m, row}),
    tab === "checks" && h(ChecksList, {m, checks}),
    tab === "settings" && h(SettingsTable, {m}),
    tab === "raw" && h(RawView, {data, name: m.uniqueName || row.fullName}));
}

function Overview({m, checks, onChecks}) {
  const c = counts(m);
  const tiles = [["Mappings", c.mappings], m.type !== "Turbo Extract" && ["Formulas", c.formulas], (m.type === "Extract" || m.type === "Turbo Extract") && ["Extract steps", c.steps],
    m.type === "Load" && ["Objects", loadObjects(m).length], c.disabled > 0 && ["Disabled rows", c.disabled]].filter(Boolean);
  return h("div", {className: "omni-overview"},
    h("p", {className: "omni-summary"}, summary(m)),
    m.description && h("p", {className: "insp-meta"}, m.description),
    h("div", {className: "omni-tiles"}, tiles.map(([l, n]) => h("div", {key: l, className: "omni-tile"}, h("strong", null, n), h("span", null, l))),
      h("div", {className: "omni-tile"}, h("strong", null, `${m.inputType || "?"} → ${m.outputType || "?"}`), h("span", null, "Input → output"))),
    checks.length > 0 && h("button", {className: "omni-checks-link", onClick: onChecks}, `${checks.length} thing(s) to review →`),
    extractSteps(m).length > 0 && h(StepsTable, {m}),
    m.type === "Load" && h("div", null, h("h4", {className: "omni-h"}, "Objects saved, in configured order"),
      Wrap(h("table", {className: "insp-table"}, h("thead", null, h("tr", null, h("th", null, "Order"), h("th", null, "Object"), h("th", null, "Fields"), h("th", null, "Matched on (upsert key)"))),
        h("tbody", null, loadObjects(m).map(o => h("tr", {key: o.object}, h("td", null, o.order ?? "—"), h("td", null, o.object), h("td", null, o.fields),
          h("td", null, o.upsertKeys.length ? o.upsertKeys.join(", ") : h("span", {className: "insp-meta"}, "none: creates records")))))))));
}

function StepsTable({m}) {
  return h("div", null, h("h4", {className: "omni-h"}, "Extract steps, in configured order"),
    Wrap(h("table", {className: "insp-table"},
      h("thead", null, h("tr", null, h("th", null, "Step"), h("th", null, "Object"), h("th", null, "Saved as"), h("th", null, "Filters"))),
      h("tbody", null, extractSteps(m).map((s, i) => h("tr", {key: i},
        h("td", null, s.step ?? "—"), h("td", null, s.object), h("td", {className: "ff-mono"}, s.variable),
        h("td", null, s.filters.length ? s.filters.map((f, j) => h("div", {key: j, className: "ff-mono"}, `${f.field} ${f.op} ${f.value}`)) : h("span", {className: "insp-meta"}, "no filter"))))))));
}

const SORTS = [["original", "Original order"], ["source", "Source A–Z"], ["target", "Target A–Z"], ["formula", "Defaults first"]];

function MappingTable({m, highlight}) {
  const [q, setQ] = React.useState("");
  const [sort, setSort] = React.useState("original");
  let list = mappings(m);
  const t = q.trim().toLowerCase();
  if (t) list = list.filter(r => [r.input, r.output, r.outputObject, r.defaultValue].some(v => String(v).toLowerCase().includes(t)));
  if (sort === "source") list = list.slice().sort((a, b) => a.input.localeCompare(b.input));
  if (sort === "target") list = list.slice().sort((a, b) => a.output.localeCompare(b.output));
  if (sort === "formula") list = list.slice().sort((a, b) => Number(!!b.defaultValue) - Number(!!a.defaultValue));
  const groupByObject = m.type === "Load" && sort === "original";
  let lastObj = null;
  return h("div", null,
    h("div", {className: "omni-tools"},
      h("input", {className: "soql-save-input", value: q, placeholder: "Search source, target, default…", onChange: e => setQ(e.target.value), "aria-label": "Search mappings"}),
      h("select", {className: "sbx-select", value: sort, onChange: e => setSort(e.target.value), "aria-label": "Sort"}, SORTS.map(([v, l]) => h("option", {key: v, value: v}, l)))),
    h("div", {className: "insp-meta"}, sort === "original" ? orderNote(m) : "Sorting changes this view only. Salesforce configuration is unchanged."),
    !list.length ? h("div", {className: "insp-meta"}, t ? "No matches." : "No mapping rows.") :
      Wrap(h("table", {className: "insp-table omni-map"},
        h("thead", null, h("tr", null, m.type === "Load" && h("th", null, "Order"), h("th", null, "Source / input"), h("th", {"aria-hidden": "true"}, ""), h("th", null, "Target / output"), h("th", null, "Default / format"), h("th", null, "Details"))),
        h("tbody", null, list.flatMap(r => {
          const head = groupByObject && r.outputObject !== lastObj
            ? [h("tr", {key: "g" + r.index, className: "omni-group"}, h("td", {colSpan: 6}, `${r.outputObject} · creation order ${r.seq.creation ?? "—"}`))] : [];
          lastObj = r.outputObject;
          return [...head, h("tr", {key: r.index, className: (r.disabled ? "omni-disabled " : "") + (highlight && highlight.includes(r.index) ? "omni-hl" : "")},
            m.type === "Load" && h("td", null, r.seq.creation ?? "—"),
            h("td", {className: "ff-mono"}, r.kind === "relationship" ? h("span", {className: "insp-meta"}, `Id of object #${r.seq.linked ?? "?"}`) : r.input || h("span", {className: "insp-meta"}, "Source not set")),
            h("td", {className: "omni-arrow", "aria-hidden": "true"}, "→"),
            h("td", {className: "ff-mono"}, (r.outputObject && r.outputObject !== "json" ? r.outputObject + "." : "") + r.output),
            h("td", null, [r.defaultValue && `Default: ${r.defaultValue}`, r.format && `Format: ${r.format}`].filter(Boolean).join(" · ") || "—"),
            h("td", {className: "insp-meta"}, [r.upsertKey && "Upsert key", r.requiredForUpsert && "Required for upsert", r.disabled && "Disabled", r.kind === "relationship" && `Link: ${r.linkedField}`].filter(Boolean).join(" · ")))];
        })))));
}

function FormulaTable({m}) {
  const list = formulas(m);
  if (!list.length) return h("div", {className: "insp-meta"}, "No formulas.");
  return h("div", null, h("div", {className: "insp-meta"}, "Configured order: Formula sequence."),
    Wrap(h("table", {className: "insp-table"},
      h("thead", null, h("tr", null, h("th", null, "Order"), h("th", null, "Formula"), h("th", null, "Result path"), h("th", null, ""))),
      h("tbody", null, list.map(r => h("tr", {key: r.index, className: r.disabled ? "omni-disabled" : ""},
        h("td", null, r.seq.formula ?? "—"), h("td", {className: "ff-mono omni-formula"}, r.formula), h("td", {className: "ff-mono"}, r.formulaResult),
        h("td", null, h("button", {className: "btn btn-secondary btn-sm", onClick: () => safeCopyText(r.formula)}, "Copy"))))))));
}

// ── Input / output tree ────────────────────────────────────────────────
function TreeNode({node, depth, sel, onSel}) {
  const [open, setOpen] = React.useState(depth < 2);
  const has = node.children.length > 0;
  return h("li", null,
    h("div", {className: "omni-node" + (sel === node.path && node.path ? " on" : "")},
      has ? h("button", {className: "omni-tw", onClick: () => setOpen(o => !o), "aria-label": open ? "Collapse" : "Expand"}, open ? "▾" : "▸") : h("span", {className: "omni-tw"}),
      h("button", {className: "omni-node-n", onClick: () => onSel(node), title: node.path}, node.name),
      node.rows.length > 0 && h("span", {className: "insp-meta"}, ` ${node.rows.length} row(s)`)),
    has && open && h("ul", null, node.children.map(c => h(TreeNode, {key: c.path, node: c, depth: depth + 1, sel, onSel}))));
}

function collectRows(n) { return [...n.rows, ...n.children.flatMap(collectRows)]; }

function TreeView({m}) {
  const tree = React.useMemo(() => ioTree(m), [m]);
  const [sel, setSel] = React.useState(null);
  const onSel = n => setSel(sel && sel.path === n.path ? null : n);
  const rows = sel ? [...new Set(collectRows(sel))] : [];
  return h("div", null,
    h("div", {className: "insp-meta"}, "Tree generated from configured mapping paths. Unmapped fields may not appear. Click a node to see the rows that use it."),
    h("div", {className: "omni-trees"},
      [["Input", tree.input], ["Output", tree.output]].map(([label, t]) => h("div", {key: label, className: "omni-tree"},
        h("strong", null, label),
        t.children.length ? h("ul", null, t.children.map(c => h(TreeNode, {key: c.path, node: c, depth: 0, sel: sel && sel.path, onSel})))
          : h("div", {className: "insp-meta"}, "No paths.")))),
    sel && h("div", null, h("h4", {className: "omni-h"}, `${sel.path}: ${rows.length} row(s)`),
      h("ul", {className: "omni-sel-rows"}, rows.map(ix => h("li", {key: ix, className: "ff-mono"}, rowLabel(m.rows[ix]))))));
}

// ── Sample JSON (all local) ────────────────────────────────────────────
function SampleCheck({m}) {
  const [input, setInput] = React.useState("");
  const [expected, setExpected] = React.useState("");
  const [res, setRes] = React.useState(null);
  const run = () => {
    const parse = (t, label) => { if (!t.trim()) return undefined; try { return JSON.parse(t); } catch (e) { throw new Error(`${label} isn't valid JSON: ${e.message}`); } };
    try { setRes(checkSample(m, parse(input, "Input"), parse(expected, "Expected output"))); } catch (e) { setRes({error: e.message}); }
  };
  const isExtract = m.type === "Extract" || m.type === "Turbo Extract";
  return h("div", null,
    h("div", {className: "insp-meta"}, "Paste a sample to check paths. It stays in this browser: nothing is sent to Salesforce or an AI." +
      (isExtract ? " An Extract reads records, so only filter values taken from the input are checked." : "")),
    h("div", {className: "omni-samples"},
      h("label", null, h("span", {className: "rel-org-l"}, "Input JSON"), h("textarea", {className: "omni-json", value: input, onChange: e => setInput(e.target.value), placeholder: "{\"transaction_id\": \"TXN123\"}", spellCheck: false})),
      h("label", null, h("span", {className: "rel-org-l"}, "Expected output (optional)"), h("textarea", {className: "omni-json", value: expected, onChange: e => setExpected(e.target.value), placeholder: "{\"transactionId\": \"TXN123\"}", spellCheck: false}))),
    h("button", {className: "btn btn-primary btn-sm", disabled: !input.trim() && !expected.trim(), onClick: run}, "Check"),
    res && res.error && h("div", {className: "insp-error"}, res.error),
    res && !res.error && h("div", {className: "omni-sample-res"},
      input.trim() && h("div", {className: res.missing.length ? "insp-warn" : "insp-status-ok"},
        res.sources.length ? `${res.sources.length - res.missing.length} of ${res.sources.length} configured source path(s) are in this sample.` : "No input paths to check for this mapper."),
      res.sources.length > 0 && Wrap(h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "Source path"), h("th", null, "In this sample"), h("th", null, "Row"))),
        h("tbody", null, res.sources.map((s, i) => h("tr", {key: i}, h("td", {className: "ff-mono"}, s.path),
          h("td", null, s.present ? "✓ present" : h("span", {className: "omni-res omni-res-warn"}, "Not in this sample")), h("td", {className: "ff-mono"}, s.label)))))),
      expected.trim() && h("div", {className: res.unmapped.length ? "insp-warn" : "insp-status-ok"},
        res.unmapped.length ? `${res.unmapped.length} expected output path(s) have no mapping: ${res.unmapped.join(", ")}` : "Every expected output path has a mapping or formula.")));
}

// ── Used by ────────────────────────────────────────────────────────────
function UsedByView({org, m}) {
  const [state, setState] = React.useState(null);
  const run = fresh => {
    setState({busy: "Listing Integration Procedures and OmniScripts…"});
    usedBy(org, m.name, {fresh, onStatus: s => setState({busy: s})}).then(r => setState(r), e => setState({error: e.message}));
  };
  React.useEffect(() => { run(false); }, [m.name]);
  if (!state || state.busy) return h("div", {className: "insp-status-info"}, (state && state.busy) || "Starting…");
  if (state.error) return h("div", {className: "insp-error"}, state.error);
  const scope = Object.entries(state.scanned).map(([t, n]) => `${n} ${t === "OmniScript" ? "OmniScript" : "Integration Procedure"}${n === 1 ? "" : "s"}`).join(", ");
  return h("div", null,
    h("div", {className: "insp-meta"}, `Scanned ${scope || "nothing"}${state.skipped.length ? ` (couldn't list ${state.skipped.join(", ")})` : ""}. ` +
      "Dynamic references (a name built at run time), Apex and FlexCards aren't seen, so “not found” doesn't prove it's unused.",
    " ", h("button", {className: "btn btn-secondary btn-sm", onClick: () => run(true)}, "↻ Scan again")),
    !state.refs.length ? h("div", {className: "insp-status-ok"}, `No Integration Procedure or OmniScript names ${m.name} in the scanned components.`) :
      Wrap(h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "Component"), h("th", null, "Kind"), h("th", null, "Step"), h("th", null, "Step type"))),
        h("tbody", null, state.refs.map((r, i) => h("tr", {key: i}, h("td", {className: "ff-mono"}, r.fullName),
          h("td", null, r.type === "OmniScript" ? "OmniScript" : "Integration Procedure"), h("td", null, r.step), h("td", {className: "insp-meta"}, r.stepType)))))));
}

function SettingsTable({m}) {
  const entries = Object.entries(m.settings);
  return Wrap(h("table", {className: "insp-table"},
    h("tbody", null,
      [["Input type", m.inputType], ["Output type", m.outputType], ["Unique name", m.uniqueName]].map(([k, v]) => h("tr", {key: k}, h("th", null, k), h("td", null, v || "—"))),
      entries.map(([k, v]) => h("tr", {key: k}, h("th", {className: "ff-mono"}, k), h("td", {className: "ff-mono"}, v === "" ? "—" : v))))));
}

function ChecksList({m, checks}) {
  if (!checks.length) return h("div", {className: "insp-status-ok"}, "Nothing to review in this configuration. These checks read the configuration only; runtime data can still behave differently.");
  return h("div", {className: "omni-checks"}, checks.map((c, i) => h("div", {key: i, className: "omni-check omni-check-" + c.level},
    h("strong", null, (c.level === "review" ? "Needs review · " : "Info · ") + c.title), h("div", null, c.detail),
    c.rows.length > 0 && h("ul", null, c.rows.slice(0, 8).map(ix => h("li", {key: ix, className: "ff-mono"}, rowLabel(m.rows[ix])))))));
}

function RawView({data, name}) {
  const text = data.xml || JSON.stringify(data.records, null, 2);
  const file = data.xml ? `${csvName(name)}.rpt-meta.xml` : `${csvName(name)}-records.json`;
  return h("div", null,
    h("div", {className: "omni-tools"},
      h("span", {className: "insp-meta"}, data.xml ? "Metadata API file" : "OmniDataTransform + OmniDataTransformItem records"),
      h("button", {className: "btn btn-secondary btn-sm", onClick: () => safeCopyText(text)}, "Copy"),
      h("button", {className: "btn btn-secondary btn-sm", onClick: () => downloadText(file, text, data.xml ? "application/xml" : "application/json")}, "⬇ Download")),
    h("pre", {className: "omni-raw"}, text));
}

// ── Compare with another org or version ────────────────────────────────
const RESULT = {changed: ["warn", "Changed"], order: ["info", "Order differs"], left: ["ok", "Only left"], right: ["err", "Only right"], ambiguous: ["warn", "Needs manual match"], same: ["off", "Same"]};
const FILTERS = [["diff", "Differences"], ["changed", "Changed"], ["left", "Only left"], ["right", "Only right"], ["order", "Order"], ["ambiguous", "Needs match"], ["all", "All rows"]];

function CompareView({left, orgs, rows: leftRows}) {
  const others = orgs.filter(o => o.host !== left.org.host);
  const [host, setHost] = useFfSession("omni", "cmpHost", "");
  // This org too: compare two versions of the same mapper.
  const choices = [left.org, ...others];
  const rightOrg = choices.find(o => o.host === host) || others[0] || left.org;
  const sameOrg = rightOrg.host === left.org.host;
  const [rows, setRows] = React.useState(null);
  const [pick, setPick] = React.useState("");
  const [right, setRight] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [filter, setFilter] = React.useState("diff");
  const [note, setNote] = React.useState("");
  React.useEffect(() => {
    setRows(null); setRight(null); setPick(""); setError(""); setNote("");
    if (sameOrg) setRows(leftRows.filter(r => r.fullName !== left.row.fullName));
    else listDataMappers(rightOrg).then(setRows, e => { setRows([]); setError(e.message); });
  }, [rightOrg.host]);
  const compare = async fullName => {
    const r = (rows || []).find(x => x.fullName === fullName) || {fullName};
    setPick(fullName); setBusy(true); setError(""); setRight(null);
    try { setRight(await getDataMapper(rightOrg, r)); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  // Same as left: the exact unique name, else the same name when only one version exists there.
  const sameAsLeft = () => {
    const lm = left.data.mapper;
    const name = lm.name || left.row.name;
    if (!sameOrg) {
      const exact = rows.find(r => r.fullName === left.row.fullName);
      if (exact) { setNote(""); return compare(exact.fullName); }
    }
    const byName = rows.filter(r => r.name === name);
    if (byName.length === 1) { setNote(sameOrg ? `Comparing with ${byName[0].fullName}, the other version here.` : `No ${left.row.fullName} there: comparing with ${byName[0].fullName}, its only version of ${name}.`); return compare(byName[0].fullName); }
    setNote(byName.length ? `${byName.length} versions of ${name} there: pick one.` : sameOrg ? `No other version of ${name} in this org.` : `No Data Mapper named ${name} in ${rightOrg.name}: pick one by hand.`);
    return null;
  };
  const diff = React.useMemo(() => (right ? diffDataMappers(left.data.mapper, right.mapper) : null), [right, left.data]);
  const shown = diff ? diff.rows.filter(r => filter === "all" ? true : filter === "diff" ? r.status !== "same" : r.status === filter) : [];
  const leftName = sameOrg ? left.row.fullName : left.org.name;
  const rightName = sameOrg ? pick : rightOrg.name;
  return h("div", {className: "omni-compare"},
    h("div", {className: "omni-cmp-bar"},
      h("div", null, h("span", {className: "rel-org-l"}, "Compare with"),
        h(SearchSelect, {value: rightOrg.host, options: orgOptions(choices).map(o => (o.value === left.org.host ? {...o, label: o.label + " (another version)"} : o)), onChange: setHost, ariaLabel: "Compare with org"}),
        h(OrgTag, {org: rightOrg})),
      h("div", null, h("span", {className: "rel-org-l"}, "Data Mapper"),
        h(SearchSelect, {value: pick, options: (rows || []).map(r => ({value: r.fullName, label: r.name, sub: `v${r.version ?? "?"}${r.active ? " · active" : ""}`})),
          onChange: compare, ariaLabel: "Data Mapper to compare with", placeholder: rows ? "Pick one…" : "Loading…", disabled: !rows || busy})),
      h("button", {className: "btn btn-secondary btn-sm", disabled: !rows || busy, onClick: sameAsLeft}, sameOrg ? "＋ Other version" : "＋ Same as left")),
    note && h("div", {className: "insp-meta"}, note),
    error && h("div", {className: "insp-error"}, error),
    busy && h("div", {className: "insp-status-info"}, `Reading ${pick} from ${rightOrg.name}…`),
    diff && h("div", null,
      h("div", {className: "omni-cmp-sum " + (diff.rows.some(r => r.status !== "same") || diff.stats.header ? "warn" : "ok")}, diff.summary),
      h("div", {className: "insp-meta"}, `Left: ${left.org.name} · ${left.row.fullName} · read ${new Date(left.data.at).toLocaleTimeString()}  |  Right: ${rightOrg.name} · ${pick} · read ${new Date(right.at).toLocaleTimeString()}. Rows are matched by their global key, else by what they map. A difference is a fact about configuration, not a confirmed cause.`),
      diff.header.length > 0 && Wrap(h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "Setting"), h("th", null, leftName), h("th", null, rightName))),
        h("tbody", null, diff.header.map(x => h("tr", {key: x.field}, h("td", {className: x.setting ? "ff-mono" : ""}, x.field), h("td", null, shownValue(x.left)), h("td", null, shownValue(x.right))))))),
      h("div", {className: "omni-tools"},
        FILTERS.map(([id, label]) => h("button", {key: id, className: "insp-chip rel-chip" + (filter === id ? " on" : ""), onClick: () => setFilter(id)},
          label, id !== "all" && id !== "diff" ? ` · ${diff.stats[id] || 0}` : "")),
        h("button", {className: "btn btn-secondary btn-sm", onClick: () => downloadText(`${csvName(left.data.mapper.name)}-compare.csv`, toCsv(["Result", "Kind", "Row", "Details"], diffCsvRows(diff)))}, "⬇ CSV")),
      !shown.length ? h("div", {className: "insp-meta"}, filter === "diff" ? "No row differences." : "Nothing in this filter.") :
        Wrap(h("table", {className: "insp-table"},
          h("thead", null, h("tr", null, h("th", null, "Result"), h("th", null, "Kind"), h("th", null, "Row"), h("th", null, "What differs"))),
          h("tbody", null, shown.map((r, i) => h("tr", {key: i},
            h("td", null, h("span", {className: "omni-res omni-res-" + RESULT[r.status][0]}, RESULT[r.status][1])),
            h("td", null, KIND_LABEL[r.kind] || r.kind),
            h("td", {className: "ff-mono"}, r.label),
            h("td", null, r.changes.length ? r.changes.map((c, j) => h("div", {key: j}, h("strong", null, c.field + ": "), h("span", {className: "ff-mono"}, `${shownValue(c.left)} → ${shownValue(c.right)}`)))
              : r.note || (r.status === "left" ? `Not in ${rightName}` : r.status === "right" ? `Not in ${leftName}` : "")))))))));
}

export {OmniStudioTab};
