// Report spec ⇄ Analytics REST `reportMetadata`, both ways. Pure: no
// network, no React. The spec is the small, readable shape the AI writes
// and the Edit form changes; reportMetadata is what Salesforce reads
// (POST /analytics/reports, POST /analytics/reports/query).
//
// spec = {
//   name, description,
//   reportType: "Opportunity",
//   format: "TABULAR" | "SUMMARY" | "MATRIX",
//   columns: ["OPPORTUNITY_NAME", "AMOUNT"],        // detail columns
//   filters: [{column, operator, value}],
//   filterLogic: "1 AND (2 OR 3)" | "",
//   scope: "user" | "team" | "organization" | …,   // "My opportunities" = user
//   dateFilter: {column, duration, start, end} | null,
//   groupings: [{column, sortOrder, dateGranularity}],   // rows
//   groupingsAcross: [{column, sortOrder, dateGranularity}], // matrix columns
//   aggregates: ["RowCount", "s!AMOUNT"],
//   chart: {type, groupingColumn, summaryColumn, title, showValues} | null,
//   folderId: "00l…" | ""                         // "" = private reports
// }

export const REPORT_FORMATS = ["TABULAR", "SUMMARY", "MATRIX"];

// Filter operators the Analytics API accepts (reportFilters[].operator).
export const FILTER_OPERATORS = ["equals", "notEqual", "lessThan", "greaterThan", "lessOrEqual", "greaterOrEqual",
  "contains", "notContain", "startsWith", "includes", "excludes", "within"];

// Chart types in the spec (short names the AI and the Edit form use) and
// the chartType Salesforce stores. The REST guide shows only "Donut"; the
// rest follow the Metadata API report chart names (Phase 0 note: check
// them against a real org before release).
export const CHART_TYPE_MAP = {
  Bar: "HorizontalBar", BarGrouped: "HorizontalBarGrouped", BarStacked: "HorizontalBarStacked", BarStacked100: "HorizontalBarStackedTo100",
  Column: "VerticalColumn", ColumnGrouped: "VerticalColumnGrouped", ColumnStacked: "VerticalColumnStacked", ColumnStacked100: "VerticalColumnStackedTo100",
  Line: "Line", LineGrouped: "LineGrouped", LineCumulative: "LineCumulative", LineCumulativeGrouped: "LineCumulativeGrouped",
  Pie: "Pie", Donut: "Donut", Funnel: "Funnel", Scatter: "Scatter", ScatterGrouped: "ScatterGrouped"
};
export const CHART_TYPES = Object.keys(CHART_TYPE_MAP);
const CHART_FROM_SF = Object.fromEntries(Object.entries(CHART_TYPE_MAP).map(([k, v]) => [v, k]));
export const chartTypeFromSalesforce = t => CHART_FROM_SF[t] || (CHART_TYPE_MAP[t] ? t : String(t || ""));

export const SORT_ORDERS = ["Asc", "Desc"];
export const DATE_GRANULARITIES = ["None", "Day", "Week", "Month", "Quarter", "Year", "FiscalQuarter", "FiscalYear",
  "MonthInYear", "DayInMonth", "FiscalPeriod", "FiscalWeek"];

// Relative date ranges the AI may use when the report type's own list is
// not known (the describe call's standardDateFilterDurationGroups wins).
export const COMMON_DURATIONS = ["TODAY", "YESTERDAY", "THIS_WEEK", "LAST_WEEK", "THIS_MONTH", "LAST_MONTH",
  "THIS_QUARTER", "LAST_QUARTER", "THIS_YEAR", "LAST_YEAR", "THIS_FISCAL_QUARTER", "LAST_FISCAL_QUARTER",
  "THIS_FISCAL_YEAR", "LAST_FISCAL_YEAR", "LAST_N_DAYS:7", "LAST_N_DAYS:30", "LAST_N_DAYS:60", "LAST_N_DAYS:90",
  "LAST_N_DAYS:120", "NEXT_N_DAYS:30", "CUSTOM"];

const str = v => (v == null ? "" : String(v));
const arr = v => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);
const upperFormat = f => {
  const v = str(f).toUpperCase();
  return REPORT_FORMATS.includes(v) ? v : "TABULAR";
};
const grouping = g => {
  const o = typeof g === "string" ? {column: g} : (g || {});
  const out = {column: str(o.column || o.name), sortOrder: SORT_ORDERS.includes(o.sortOrder) ? o.sortOrder : "Asc"};
  if (o.dateGranularity && o.dateGranularity !== "None") out.dateGranularity = str(o.dateGranularity);
  return out;
};

// A spec with every key present and the right types. Safe on partial AI
// output; keeps unknown values as they are so validate can name them.
export function normalizeReportSpec(spec) {
  const s = spec || {};
  const dateFilter = s.dateFilter && (s.dateFilter.column || s.dateFilter.duration)
    ? {column: str(s.dateFilter.column), duration: str(s.dateFilter.duration || "CUSTOM"),
      start: str(s.dateFilter.start), end: str(s.dateFilter.end)}
    : null;
  const chart = s.chart && (s.chart.type || s.chart.chartType)
    ? {type: chartTypeFromSalesforce(s.chart.type || s.chart.chartType), groupingColumn: str(s.chart.groupingColumn),
      summaryColumn: str(s.chart.summaryColumn || "RowCount"), title: str(s.chart.title), showValues: s.chart.showValues !== false}
    : null;
  const groupings = arr(s.groupings).map(grouping).filter(g => g.column);
  const groupingsAcross = arr(s.groupingsAcross).map(grouping).filter(g => g.column);
  let format = upperFormat(s.format);
  // Groupings decide the format when the AI left it out.
  if (!s.format) format = groupingsAcross.length ? "MATRIX" : groupings.length ? "SUMMARY" : "TABULAR";
  return {
    name: str(s.name).trim(),
    description: str(s.description).trim(),
    reportType: str(s.reportType && s.reportType.type ? s.reportType.type : s.reportType).trim(),
    format,
    columns: arr(s.columns).map(str).filter(Boolean),
    filters: arr(s.filters).map(f => ({column: str(f && f.column), operator: str(f && f.operator) || "equals", value: str(f && f.value)}))
      .filter(f => f.column),
    filterLogic: str(s.filterLogic).trim(),
    scope: str(s.scope).trim(),
    dateFilter,
    groupings,
    groupingsAcross,
    aggregates: arr(s.aggregates).map(str).filter(Boolean),
    chart,
    folderId: str(s.folderId).trim()
  };
}

// spec → reportMetadata for create (POST /analytics/reports) and preview
// (POST /analytics/reports/query). Keys left empty are omitted, so
// Salesforce applies its own defaults.
export function toReportMetadata(spec) {
  const s = normalizeReportSpec(spec);
  // A grouped field can't also be a detail column ("You can't include
  // groupings in the selected columns list"): the grouping already shows it.
  const grouped = s.format === "TABULAR" ? new Set()
    : new Set([...s.groupings, ...(s.format === "MATRIX" ? s.groupingsAcross : [])].map(g => g.column));
  const md = {
    name: s.name,
    reportType: {type: s.reportType},
    reportFormat: s.format,
    detailColumns: s.columns.filter(c => !grouped.has(c))
  };
  if (s.description) md.description = s.description;
  if (s.filters.length) md.reportFilters = s.filters.map(f => ({column: f.column, operator: f.operator, value: f.value}));
  if (s.filterLogic) md.reportBooleanFilter = s.filterLogic;
  if (s.scope) md.scope = s.scope;
  if (s.dateFilter) {
    md.standardDateFilter = {column: s.dateFilter.column, durationValue: s.dateFilter.duration,
      startDate: s.dateFilter.start || null, endDate: s.dateFilter.end || null};
  }
  if (s.format !== "TABULAR") {
    md.groupingsDown = s.groupings.map(g => ({name: g.column, sortOrder: g.sortOrder, dateGranularity: g.dateGranularity || "None"}));
    if (s.format === "MATRIX") {
      md.groupingsAcross = s.groupingsAcross.map(g => ({name: g.column, sortOrder: g.sortOrder, dateGranularity: g.dateGranularity || "None"}));
    }
  }
  md.aggregates = s.aggregates.length ? s.aggregates.slice() : ["RowCount"];
  // REST chart shape (Phase 0): groupings[] and summaries[], not the
  // Metadata API's groupingColumn / summaryColumn.
  if (s.chart && s.format !== "TABULAR") {
    const groupBy = s.chart.groupingColumn || (s.groupings[0] && s.groupings[0].column) || "";
    md.chart = {chartType: CHART_TYPE_MAP[s.chart.type] || s.chart.type, groupings: groupBy ? [groupBy] : [],
      summaries: [s.chart.summaryColumn || "RowCount"], summaryAxisLocations: ["Y"], hasLegend: true,
      showChartValues: !!s.chart.showValues, title: s.chart.title || null};
  }
  if (s.folderId) md.folderId = s.folderId;
  return md;
}

// reportMetadata (from a describe or a saved report) → spec.
export function fromReportMetadata(md) {
  const m = md || {};
  const g = list => arr(list).map(x => grouping({column: x.name, sortOrder: x.sortOrder, dateGranularity: x.dateGranularity}));
  const sdf = m.standardDateFilter;
  const spec = {
    name: str(m.name),
    description: str(m.description),
    reportType: str(m.reportType && m.reportType.type),
    format: upperFormat(m.reportFormat),
    columns: arr(m.detailColumns).map(str),
    filters: arr(m.reportFilters).map(f => ({column: str(f.column), operator: str(f.operator), value: str(f.value)})),
    filterLogic: str(m.reportBooleanFilter),
    scope: str(m.scope),
    // "CUSTOM" with no dates is Salesforce's "All time": no date filter.
    dateFilter: sdf && sdf.column && !(sdf.durationValue === "CUSTOM" && !sdf.startDate && !sdf.endDate)
      ? {column: str(sdf.column), duration: str(sdf.durationValue), start: str(sdf.startDate), end: str(sdf.endDate)}
      : null,
    groupings: g(m.groupingsDown),
    groupingsAcross: g(m.groupingsAcross),
    aggregates: arr(m.aggregates).map(str),
    chart: m.chart && m.chart.chartType
      ? {type: chartTypeFromSalesforce(m.chart.chartType), groupingColumn: str(arr(m.chart.groupings)[0] || m.chart.groupingColumn),
        summaryColumn: str(arr(m.chart.summaries)[0] || m.chart.summaryColumn), title: str(m.chart.title), showValues: !!m.chart.showChartValues}
      : null,
    // A user Id (005…) is "My Personal Custom Reports": the private folder.
    folderId: /^005/.test(str(m.folderId)) ? "" : str(m.folderId)
  };
  return normalizeReportSpec({...spec, format: spec.format});
}

// ── Report type describe → a trimmed context for the AI ──────────────
// Only names, labels, types and allowed filter values (no record data).
// maxColumns keeps the prompt small; picklist values are capped too.
export function columnsFromDescribe(describe, {maxValues = 15} = {}) {
  const cats = (describe && describe.reportTypeMetadata && describe.reportTypeMetadata.categories) || [];
  const out = {};
  for (const cat of cats) {
    for (const [name, c] of Object.entries(cat.columns || {})) {
      out[name] = {
        label: str(c.label), type: str(c.dataType).replace(/_DATA$/, "").toLowerCase(), category: str(cat.label),
        filterable: c.filterable !== false,
        values: arr(c.filterValues).slice(0, maxValues).map(v => str(v.name != null ? v.name : v.label))
      };
    }
  }
  return out;
}

export function durationsFromDescribe(describe) {
  const groups = (describe && describe.reportTypeMetadata && describe.reportTypeMetadata.standardDateFilterDurationGroups) || [];
  const out = [];
  for (const g of groups) for (const d of arr(g.standardDateFilterDurations)) if (d && d.value) out.push(str(d.value));
  return out;
}

export function scopesFromDescribe(describe) {
  const info = describe && describe.reportTypeMetadata && describe.reportTypeMetadata.scopeInfo;
  return arr(info && info.values).map(v => str(v.value)).filter(Boolean);
}

export function dateColumnsFromDescribe(describe) {
  const meta = describe && describe.reportTypeMetadata;
  const std = arr(meta && meta.standardDateFilterInfos).map(x => str(x.name || x.column || x)).filter(Boolean);
  if (std.length) return std;
  const cols = columnsFromDescribe(describe);
  return Object.keys(cols).filter(k => /^date|datetime$/.test(cols[k].type));
}

// "LAST_N_DAYS:30" → "last 30 days", "THIS_FISCAL_QUARTER" → "this fiscal quarter".
export function durationLabel(d) {
  const v = str(d);
  const n = /^(LAST|NEXT)_N_(DAYS|WEEKS|MONTHS|QUARTERS|YEARS):(\d+)$/.exec(v);
  if (n) return `${n[1].toLowerCase()} ${n[3]} ${n[2].toLowerCase()}`;
  if (v === "CUSTOM") return "custom dates";
  return v.replace(/_/g, " ").toLowerCase();
}

// Summary rows for the preview chart from a run result (factMap): one
// {label, value} per first-level grouping; aggIndex picks the aggregate
// the chart shows (its position in reportMetadata.aggregates).
export function chartRowsFromRun(run, aggIndex = 0) {
  const groups = (run && run.groupingsDown && run.groupingsDown.groupings) || [];
  const fm = (run && run.factMap) || {};
  return groups.map(g => {
    const fact = fm[`${g.key}!T`];
    const agg = fact && fact.aggregates && (fact.aggregates[aggIndex] || fact.aggregates[0]);
    return {label: str(g.label), value: agg ? Number(agg.value) || 0 : 0};
  });
}

// Detail rows (labels only) from a run result, for the preview table.
export function detailRowsFromRun(run, limit = 10) {
  const fm = (run && run.factMap) || {};
  const rows = [];
  for (const key of Object.keys(fm)) {
    for (const r of arr(fm[key].rows)) {
      rows.push(arr(r.dataCells).map(c => str(c.label)));
      if (rows.length >= limit) return rows;
    }
  }
  return rows;
}
