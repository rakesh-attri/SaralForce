// Kind: Report (Analytics REST). Context = matching report types plus the
// chosen type's columns, date ranges and scopes. No record data.
import {
  normalizeReportSpec, FILTER_OPERATORS, CHART_TYPES, COMMON_DURATIONS, REPORT_FORMATS, durationLabel
} from "../report-spec.js";

const NAME_MAX = 40;

export const reportKind = {
  id: "report",
  label: "Report",
  icon: "📊",
  area: "Reports",
  saving: "preview",
  examples: [
    "A report for my sales reps showing their recently closed opportunities",
    "Open cases by priority for my team",
    "Leads created this month by source, as a pie chart"
  ],
  keywords: ["report", "reports", "summary of", "show me", "count of", "by stage", "grouped by", "breakdown", "chart"],
  related: [
    {kind: "dashboard", label: "A dashboard from this report"},
    {kind: "reportFolder", label: "Share its folder with a team"}
  ],
  questions: [
    {id: "audience", text: "Who should see it?", default: "me",
      options: [{value: "me", label: "Just me"}, {value: "role", label: "A role (e.g. Sales Rep)"}, {value: "everyone", label: "Everyone"}]},
    {id: "timeframe", text: "Which time range?", default: "LAST_N_DAYS:30",
      options: [{value: "LAST_N_DAYS:30", label: "Last 30 days"}, {value: "THIS_QUARTER", label: "This quarter"},
        {value: "THIS_YEAR", label: "This year"}, {value: "ALL", label: "All time"}]},
    {id: "scope", text: "Whose records?", default: "user",
      options: [{value: "user", label: "Each person sees their own"}, {value: "team", label: "My team's"}, {value: "organization", label: "All records"}]},
    {id: "chart", text: "Add a chart?", default: "Bar",
      options: [{value: "Bar", label: "Bar"}, {value: "Donut", label: "Donut"}, {value: "none", label: "No chart"}]}
  ],

  // The JSON the AI must return.
  prompt(ctx) {
    const c = ctx || {};
    const types = (c.reportTypes || []).map(t => `${t.type} (${t.label})`).join("; ");
    const cols = Object.entries(c.columns || {}).map(([k, v]) =>
      `${k} | ${v.label} | ${v.type}${v.values && v.values.length ? " | values: " + v.values.join(", ") : ""}`).join("\n");
    return [
      "Kind: report. Spec schema:",
      "{\"name\": string (max 40 chars), \"description\": string, \"reportType\": one of the report types,",
      " \"format\": \"TABULAR\"|\"SUMMARY\"|\"MATRIX\", \"columns\": [column names], ",
      " \"filters\": [{\"column\", \"operator\", \"value\"}], \"filterLogic\": \"\" or e.g. \"1 AND 2\",",
      " \"scope\": one of the scopes, \"dateFilter\": {\"column\", \"duration\"} or null,",
      " \"groupings\": [{\"column\", \"sortOrder\": \"Asc\"|\"Desc\"}], \"groupingsAcross\": [] (MATRIX only),",
      " \"aggregates\": [\"RowCount\" or \"s!COLUMN\" (sum) / \"a!COLUMN\" (average)],",
      " \"chart\": {\"type\", \"groupingColumn\", \"summaryColumn\", \"title\"} or null, \"folderId\": \"\"}",
      `Operators: ${FILTER_OPERATORS.join(", ")}. Chart types: ${CHART_TYPES.join(", ")}.`,
      `Date ranges: ${(c.durations && c.durations.length ? c.durations : COMMON_DURATIONS).join(", ")}.`,
      `Scopes: ${(c.scopes && c.scopes.length ? c.scopes : ["user", "team", "organization"]).join(", ")} (user = "My …", each person sees their own).`,
      `Folders (folderId): ${(c.folders || []).map(f => `${f.id} = ${f.label}`).join("; ") || "none; use \"\" (private)"}.`,
      types ? `Report types that match: ${types}.` : "",
      c.reportType ? `Columns of ${c.reportType} (name | label | type | filter values):\n${cols}` : "",
      "Use only these column names. A chart needs SUMMARY or MATRIX with at least one grouping."
    ].filter(Boolean).join("\n");
  },

  // Which context a spec needs: the report type's describe.
  contextKey(spec) {
    return spec && spec.reportType ? String(spec.reportType.type || spec.reportType) : "";
  },

  normalize: normalizeReportSpec,

  validate(rawSpec, ctx) {
    const spec = normalizeReportSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    const cols = c.columns || {};
    const known = Object.keys(cols).length > 0;
    const has = name => !known || Object.prototype.hasOwnProperty.call(cols, name);

    if (!spec.name) errors.push("The report needs a name.");
    else if (spec.name.length > NAME_MAX) errors.push(`The name is ${spec.name.length} characters; Salesforce allows ${NAME_MAX}.`);
    if (!spec.reportType) errors.push("Pick a report type.");
    else if (c.reportTypes && c.reportTypes.length && !c.reportTypes.some(t => t.type === spec.reportType)) {
      errors.push(`Report type "${spec.reportType}" is not in this org's list: ${c.reportTypes.slice(0, 8).map(t => t.type).join(", ")}.`);
    }
    if (!REPORT_FORMATS.includes(spec.format)) errors.push(`Format must be one of ${REPORT_FORMATS.join(", ")}.`);
    if (!spec.columns.length) errors.push("Add at least one column.");
    spec.columns.filter(x => !has(x)).forEach(x => errors.push(`Column "${x}" is not in report type ${spec.reportType}.`));

    spec.filters.forEach((f, i) => {
      const n = i + 1;
      if (!has(f.column)) { errors.push(`Filter ${n}: column "${f.column}" is not in report type ${spec.reportType}.`); return; }
      if (!FILTER_OPERATORS.includes(f.operator)) errors.push(`Filter ${n}: operator "${f.operator}" is not valid. Use one of ${FILTER_OPERATORS.join(", ")}.`);
      const col = cols[f.column];
      if (col && col.filterable === false) errors.push(`Filter ${n}: column "${f.column}" can't be filtered.`);
      if (col && col.values && col.values.length && col.type === "picklist") {
        const bad = f.value.split(",").map(v => v.trim()).filter(v => v && !col.values.includes(v));
        if (bad.length) errors.push(`Filter ${n}: ${bad.map(b => `"${b}"`).join(", ")} is not a value of ${f.column} (${col.values.join(", ")}).`);
      }
    });
    if (spec.filterLogic) {
      const nums = (spec.filterLogic.match(/\d+/g) || []).map(Number);
      if (nums.some(x => x < 1 || x > spec.filters.length)) errors.push(`Filter logic "${spec.filterLogic}" names a filter that doesn't exist.`);
      if (!/^[\d\s()]*$/.test(spec.filterLogic.replace(/\b(AND|OR|NOT)\b/gi, " "))) errors.push("Filter logic may use only numbers, AND, OR, NOT and brackets.");
    }
    if (spec.scope && c.scopes && c.scopes.length && !c.scopes.includes(spec.scope)) {
      errors.push(`Scope "${spec.scope}" is not available; use one of ${c.scopes.join(", ")}.`);
    }
    if (spec.dateFilter) {
      if (c.dateColumns && c.dateColumns.length && !c.dateColumns.includes(spec.dateFilter.column)) {
        errors.push(`Date filter column "${spec.dateFilter.column}" must be one of ${c.dateColumns.join(", ")}.`);
      } else if (!has(spec.dateFilter.column)) errors.push(`Date filter column "${spec.dateFilter.column}" is not in this report type.`);
      const durations = c.durations && c.durations.length ? c.durations : COMMON_DURATIONS;
      if (!durations.includes(spec.dateFilter.duration)) errors.push(`Date range "${spec.dateFilter.duration}" is not valid.`);
      if (spec.dateFilter.duration === "CUSTOM" && !spec.dateFilter.start && !spec.dateFilter.end) {
        warnings.push("The date range is custom with no dates, so it covers all time.");
      }
    }
    if (spec.format === "TABULAR" && spec.groupings.length) errors.push("A TABULAR report can't have groupings; use SUMMARY.");
    if (spec.format !== "TABULAR" && !spec.groupings.length) errors.push(`A ${spec.format} report needs at least one grouping.`);
    if (spec.groupings.length > 3) errors.push("At most 3 row groupings.");
    if (spec.format === "MATRIX" && !spec.groupingsAcross.length) errors.push("A MATRIX report needs a column grouping.");
    if (spec.format !== "MATRIX" && spec.groupingsAcross.length) errors.push("Column groupings need the MATRIX format.");
    if (spec.groupingsAcross.length > 2) errors.push("At most 2 column groupings.");
    [...spec.groupings, ...spec.groupingsAcross].filter(g => !has(g.column))
      .forEach(g => errors.push(`Grouping "${g.column}" is not in this report type.`));
    spec.aggregates.forEach(a => {
      if (a === "RowCount") return;
      const m = /^([samx])!(.+)$/.exec(a);
      if (!m) errors.push(`Summary "${a}" must be RowCount or s!/a!/m!/x! plus a column.`);
      else if (!has(m[2])) errors.push(`Summary "${a}" names an unknown column.`);
      else if (cols[m[2]] && !/currency|double|int|percent|number/.test(cols[m[2]].type)) errors.push(`Summary "${a}" needs a number column.`);
    });
    if (spec.chart) {
      if (!CHART_TYPES.includes(spec.chart.type)) errors.push(`Chart type "${spec.chart.type}" is not valid. Use one of ${CHART_TYPES.slice(0, 8).join(", ")}…`);
      if (spec.format === "TABULAR") errors.push("A chart needs a SUMMARY or MATRIX report.");
      if (spec.chart.groupingColumn && !spec.groupings.concat(spec.groupingsAcross).some(g => g.column === spec.chart.groupingColumn)) {
        errors.push(`The chart groups by "${spec.chart.groupingColumn}", which is not one of the report's groupings.`);
      }
      if (spec.chart.summaryColumn && spec.chart.summaryColumn !== "RowCount" && !spec.aggregates.includes(spec.chart.summaryColumn)) {
        errors.push(`The chart sums "${spec.chart.summaryColumn}"; add it to aggregates first.`);
      }
    }
    if (spec.folderId && c.folders && c.folders.length && !c.folders.some(f => f.id === spec.folderId)) {
      errors.push(`Folder ${spec.folderId} is not one you can save to.`);
    }
    if (!spec.folderId) warnings.push("No folder picked: it is saved in your private reports, so only you see it.");
    return {spec, errors, warnings};
  },

  // "Fix it" without the AI: a fixed spec and what changed, for the problems
  // with one obvious fix (validate's errors and Salesforce's own messages).
  // null when there isn't one; the AI gets the problem instead.
  autoFix(rawSpec, ctx, problem) {
    const s = normalizeReportSpec(rawSpec);
    const c = ctx || {};
    const p = String(problem || "");
    const cols = c.columns || {};
    const known = Object.keys(cols).length > 0;
    const grouped = () => new Set([...s.groupings, ...s.groupingsAcross].map(g => g.column));
    let m;
    if (/groupings in the selected columns/i.test(p)) {
      const g = grouped();
      return {spec: {...s, columns: s.columns.filter(x => !g.has(x))}, note: "Took the grouped field out of the columns (the grouping shows it)."};
    }
    if (/name is \d+ characters/i.test(p) || /name.*(too long|exceeds|maximum)/i.test(p)) {
      // Cut at a whole word when there is one to cut at.
      const cut = s.name.slice(0, NAME_MAX);
      const name = (/\S/.test(s.name.charAt(NAME_MAX)) && cut.includes(" ") ? cut.slice(0, cut.lastIndexOf(" ")) : cut).trim();
      return {spec: {...s, name}, note: `Shortened the name to "${name}".`};
    }
    if (/TABULAR report can't have groupings/.test(p)) return {spec: {...s, format: "SUMMARY"}, note: "Changed the format to Summary."};
    if (/MATRIX report needs a column grouping/.test(p)) return {spec: {...s, format: "SUMMARY", groupingsAcross: []}, note: "Changed the format to Summary."};
    if (/Column groupings need the MATRIX format/.test(p)) return {spec: {...s, format: "MATRIX"}, note: "Changed the format to Matrix."};
    if ((m = /A (SUMMARY|MATRIX) report needs at least one grouping/.exec(p))) {
      const first = s.columns.find(x => !cols[x] || cols[x].groupable !== false);
      if (first) return {spec: {...s, groupings: [{column: first, sortOrder: "Asc"}]}, note: `Grouped it by ${(cols[first] && cols[first].label) || first}.`};
      return {spec: {...s, format: "TABULAR", chart: null}, note: "Made it a Tabular report (no groupings, no chart)."};
    }
    if (/A chart needs a SUMMARY or MATRIX report/.test(p)) return {spec: {...s, chart: null}, note: "Removed the chart (a Tabular report can't have one)."};
    if (/The chart groups by/.test(p) && s.groupings[0]) return {spec: {...s, chart: {...s.chart, groupingColumn: s.groupings[0].column}}, note: "The chart now uses the report's grouping."};
    if ((m = /The chart sums "([^"]+)"/.exec(p))) return {spec: {...s, aggregates: [...s.aggregates, m[1]]}, note: "Added that total to the report."};
    if ((m = /^Column "([^"]+)" is not in report type/.exec(p)) && known) return {spec: {...s, columns: s.columns.filter(x => x !== m[1])}, note: `Removed the column ${m[1]}.`};
    if ((m = /^Filter (\d+): column "[^"]+" is not in report type/.exec(p))) {
      const i = Number(m[1]) - 1;
      return {spec: {...s, filters: s.filters.filter((f, j) => j !== i), filterLogic: ""}, note: `Removed filter ${m[1]}.`};
    }
    if (/^Scope "/.test(p) && c.scopes && c.scopes.length) return {spec: {...s, scope: c.scopes[0]}, note: `Records: ${c.scopes[0]}.`};
    if (/^Folder .* is not one you can save to/.test(p)) return {spec: {...s, folderId: ""}, note: "Saved in your private reports instead."};
    if (/^Filter logic/.test(p)) return {spec: {...s, filterLogic: ""}, note: "Removed the filter logic (all filters apply)."};
    if (/^Date filter column/.test(p) && c.dateColumns && c.dateColumns.length) {
      return {spec: {...s, dateFilter: {...s.dateFilter, column: c.dateColumns[0]}}, note: `The date range now uses ${c.dateColumns[0]}.`};
    }
    return null;
  },

  // Plain words for the preview card.
  summary(spec, ctx) {
    const s = normalizeReportSpec(spec);
    const c = ctx || {};
    const label = name => (c.columns && c.columns[name] && c.columns[name].label) || name;
    const folder = (c.folders || []).find(f => f.id === s.folderId);
    const lines = [
      `A ${s.format.toLowerCase()} report "${s.name}" on ${(c.reportTypes || []).find(t => t.type === s.reportType)?.label || s.reportType}.`,
      `Columns: ${s.columns.map(label).join(", ")}.`
    ];
    if (s.filters.length) lines.push(`Filters: ${s.filters.map(f => `${label(f.column)} ${f.operator} ${f.value}`).join("; ")}${s.filterLogic ? ` (${s.filterLogic})` : ""}.`);
    if (s.dateFilter) lines.push(`Dates: ${label(s.dateFilter.column)}, ${durationLabel(s.dateFilter.duration)}.`);
    if (s.scope) lines.push(s.scope === "user" ? "Each person sees only their own records." : `Records: ${s.scope}.`);
    if (s.groupings.length) lines.push(`Grouped by ${s.groupings.map(g => label(g.column)).join(", then ")}.`);
    if (s.chart) lines.push(`${s.chart.type} chart.`);
    lines.push(folder ? `Saved in the folder "${folder.label}".` : "Saved in your private reports.");
    return lines;
  }
};
