// Kind: Dashboard built from existing reports. Context = the reports you
// can use (name, format, folder) and the dashboard folders; no data.

export const COMPONENT_TYPES = ["Bar", "Column", "Line", "Pie", "Donut", "Funnel", "Table", "Metric", "Gauge"];
const str = v => (v == null ? "" : String(v));
export const dashboardApiName = title => str(title).trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
  .replace(/^(\d)/, "D_$1").slice(0, 80);

export function normalizeDashboardSpec(spec) {
  const s = spec || {};
  const title = str(s.title || s.name).trim();
  return {
    title,
    name: str(s.name && s.title ? s.name : dashboardApiName(title)).trim(),
    description: str(s.description).trim(),
    folderId: str(s.folderId).trim(),
    runningUser: s.runningUser === "viewer" ? "viewer" : "me",
    components: (Array.isArray(s.components) ? s.components : []).map(c => ({
      report: str(c && (c.report || c.reportId)).trim(),
      type: str(c && c.type) || "Bar",
      title: str(c && c.title).trim()
    })).filter(c => c.report)
  };
}

export function findReport(ref, ctx) {
  const t = str(ref).toLowerCase();
  return ((ctx && ctx.reports) || []).find(r => [r.id, r.devName, r.name].some(v => str(v).toLowerCase() === t)) || null;
}

export const dashboardKind = {
  id: "dashboard",
  label: "Dashboard",
  icon: "📈",
  area: "Reports",
  saving: "preview",
  examples: ["A sales dashboard from my closed opportunities report", "A dashboard of open cases by priority and by owner"],
  keywords: ["dashboard", "dashboards", "kpi", "metrics", "at a glance"],
  related: [{kind: "report", label: "Another report for this dashboard"}, {kind: "reportFolder", label: "Share the dashboard folder"}],
  questions: [
    {id: "viewAs", text: "Whose data should it show?", default: "me",
      options: [{value: "me", label: "Mine (everyone sees what I see)"}, {value: "viewer", label: "The viewer's own"}]},
    {id: "component", text: "How should each report look?", default: "Bar",
      options: [{value: "Bar", label: "Bar charts"}, {value: "Donut", label: "Donuts"}, {value: "Metric", label: "Big numbers"}, {value: "Table", label: "Tables"}]}
  ],

  prompt(ctx) {
    const c = ctx || {};
    return [
      "Kind: dashboard. Spec schema:",
      "{\"title\": string (max 80), \"name\": API name, \"description\": string, \"folderId\": one of the folders,",
      " \"runningUser\": \"me\"|\"viewer\", \"components\": [{\"report\": report id, \"type\": component type, \"title\": string}]}",
      `Component types: ${COMPONENT_TYPES.join(", ")}. At most 9 components; each report must be SUMMARY or MATRIX.`,
      `Reports (id | name | format | folder):\n${(c.reports || []).map(r => `${r.id} | ${r.name} | ${r.format} | ${r.private || !r.folderId ? "private" : r.folderName || r.folderId}`).join("\n") || "none"}`,
      `Dashboard folders (folderId): ${(c.folders || []).map(f => `${f.id} = ${f.label}`).join("; ") || "none"}.`
    ].join("\n");
  },

  contextKey() { return "dashboards"; },
  normalize: normalizeDashboardSpec,

  validate(rawSpec, ctx) {
    const spec = normalizeDashboardSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    if (!spec.title) errors.push("The dashboard needs a title.");
    if (spec.title.length > 80) errors.push("Dashboard titles are at most 80 characters.");
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(spec.name)) errors.push(`API name "${spec.name}" must start with a letter and use only letters, numbers and underscores.`);
    if (!spec.folderId) errors.push("Pick a dashboard folder: Salesforce can't save it to a private folder from here.");
    else if (c.folders && !c.folders.some(f => f.id === spec.folderId)) errors.push(`Folder ${spec.folderId} is not a dashboard folder you can save to.`);
    if (!spec.components.length) errors.push("Add at least one report.");
    if (spec.components.length > 9) errors.push("At most 9 components.");
    spec.components.forEach((comp, i) => {
      const n = i + 1;
      if (!COMPONENT_TYPES.includes(comp.type)) errors.push(`Component ${n}: type "${comp.type}" must be one of ${COMPONENT_TYPES.join(", ")}.`);
      const r = findReport(comp.report, c);
      if (!r) { if (c.reports) errors.push(`Component ${n}: no report "${comp.report}".`); return; }
      if (r.format && r.format.toUpperCase() === "TABULAR") errors.push(`Component ${n}: "${r.name}" is a tabular report; dashboards need a summary or matrix report.`);
      if (!r.folderId || r.private) errors.push(`Component ${n}: "${r.name}" is in your private reports; move it to a shared folder first.`);
    });
    if (spec.runningUser === "viewer") warnings.push("Showing each viewer their own data needs the \"Run as logged-in user\" permission in some orgs.");
    return {spec, errors, warnings};
  },

  summary(spec, ctx) {
    const s = normalizeDashboardSpec(spec);
    const folder = ((ctx && ctx.folders) || []).find(f => f.id === s.folderId);
    return [
      `A dashboard "${s.title}" with ${s.components.length} component${s.components.length === 1 ? "" : "s"}:`,
      ...s.components.map(comp => `${comp.type}: ${(findReport(comp.report, ctx) || {}).name || comp.report}${comp.title ? ` ("${comp.title}")` : ""}`),
      s.runningUser === "viewer" ? "Each viewer sees their own data." : "Everyone sees the data as you see it.",
      folder ? `Saved in the folder "${folder.label}".` : "No folder picked yet."
    ];
  }
};

// ── Dashboard metadata (REST can only clone dashboards, so a new one is
// deployed through the Metadata API). refs: report id → "Folder/ReportDev".
// Grid layout, two components per row. The colour fields are listed as
// required in the Metadata API guide.
const xmlEsc = v => str(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function dashboardXml(spec, refs) {
  const s = normalizeDashboardSpec(spec);
  const comps = s.components.map((c, i) => {
    const ref = refs[c.report] || c.report;
    return [
      "        <dashboardGridComponents>",
      "            <colSpan>6</colSpan>",
      `            <columnIndex>${(i % 2) * 6}</columnIndex>`,
      "            <dashboardComponent>",
      "                <autoselectColumnsFromReport>true</autoselectColumnsFromReport>",
      `                <componentType>${xmlEsc(c.type)}</componentType>`,
      "                <displayUnits>Auto</displayUnits>",
      c.title ? `                <header>${xmlEsc(c.title)}</header>` : "",
      `                <report>${xmlEsc(ref)}</report>`,
      "            </dashboardComponent>",
      `            <rowIndex>${Math.floor(i / 2) * 8}</rowIndex>`,
      "            <rowSpan>8</rowSpan>",
      "        </dashboardGridComponents>"
    ].filter(Boolean).join("\n");
  });
  return [
    "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
    "<Dashboard xmlns=\"http://soap.sforce.com/2006/04/metadata\">",
    "    <backgroundEndColor>#FFFFFF</backgroundEndColor>",
    "    <backgroundFadeDirection>Diagonal</backgroundFadeDirection>",
    "    <backgroundStartColor>#FFFFFF</backgroundStartColor>",
    "    <dashboardGridLayout>",
    ...comps,
    "        <numberOfColumns>12</numberOfColumns>",
    "        <rowHeight>36</rowHeight>",
    "    </dashboardGridLayout>",
    `    <dashboardType>${s.runningUser === "viewer" ? "LoggedInUser" : "SpecifiedUser"}</dashboardType>`,
    s.description ? `    <description>${xmlEsc(s.description)}</description>` : "",
    "    <isGridLayout>true</isGridLayout>",
    "    <textColor>#000000</textColor>",
    `    <title>${xmlEsc(s.title)}</title>`,
    "    <titleColor>#000000</titleColor>",
    "    <titleSize>12</titleSize>",
    "</Dashboard>"
  ].filter(Boolean).join("\n");
}

export function dashboardPackageXml(fullName, version) {
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<Package xmlns=\"http://soap.sforce.com/2006/04/metadata\">\n" +
    `    <types>\n        <members>${xmlEsc(fullName)}</members>\n        <name>Dashboard</name>\n    </types>\n` +
    `    <version>${xmlEsc(version)}</version>\n</Package>\n`;
}
