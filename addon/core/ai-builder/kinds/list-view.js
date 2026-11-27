// Kind: List view (Metadata API ListView, saved after a preview). The spec
// uses field API names; listViewXml turns them into the column tokens the
// Metadata API stores. Context = the object's fields (name, label, type,
// picklist values) and the list views it already has. No record data.
import {escXml} from "../../../builder/metadata-xml.js";

export const LIST_OPERATORS = ["equals", "notEqual", "lessThan", "greaterThan", "lessOrEqual", "greaterOrEqual",
  "contains", "notContain", "startsWith", "includes", "excludes"];
export const LIST_SCOPES = ["Everything", "Mine", "Team", "Queue"];

const str = v => (v == null ? "" : String(v));
export const listViewApiName = label => str(label).trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
  .replace(/^(\d)/, "LV_$1").slice(0, 40);

export function normalizeListViewSpec(spec) {
  const s = spec || {};
  const label = str(s.label || s.name).trim();
  const shared = s.sharedTo || {};
  return {
    object: str(s.object).trim(),
    label,
    name: str(s.name && s.label ? s.name : listViewApiName(label)).trim(),
    columns: (Array.isArray(s.columns) ? s.columns : []).map(str).filter(Boolean),
    filters: (Array.isArray(s.filters) ? s.filters : []).map(f => ({
      field: str(f && (f.field || f.column)), operator: str(f && (f.operator || f.operation)) || "equals", value: str(f && f.value)
    })).filter(f => f.field),
    filterLogic: str(s.filterLogic).trim(),
    scope: LIST_SCOPES.includes(s.scope) ? s.scope : s.scope ? str(s.scope) : "Everything",
    sharedTo: {
      everyone: shared.everyone !== false && !(shared.roles && shared.roles.length) && !(shared.groups && shared.groups.length),
      roles: (shared.roles || []).map(str).filter(Boolean),
      groups: (shared.groups || []).map(str).filter(Boolean)
    }
  };
}

// Field API name → ListView column / filter token. Custom fields keep their
// API name; standard ones follow Salesforce's OBJECT.FIELD tokens (best
// effort for the common fields; Salesforce rejects an unknown token on save
// and the error is shown).
const STD_TOKEN = {IsClosed: "CLOSED", IsWon: "WON", LastModifiedDate: "LAST_UPDATE", LastActivityDate: "LAST_ACTIVITY",
  CreatedDate: "CREATED_DATE", Id: "ID"};
const snake = n => n.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase();
export function listViewToken(object, field) {
  const obj = str(object);
  const f = str(field);
  if (/__c$/.test(f)) return f;
  const custom = /__c$/.test(obj);
  if (f === "Name") return custom ? "NAME" : `${obj.toUpperCase()}.NAME`;
  if (f === "OwnerId" || f === "Owner.Alias") return custom ? "OWNER.ALIAS" : "CORE.USERS.ALIAS";
  if (f === "AccountId" && !custom) return "ACCOUNT.NAME";
  if (custom) return STD_TOKEN[f] || snake(f);
  return `${obj.toUpperCase()}.${STD_TOKEN[f] || snake(f)}`;
}

export function listViewXml(spec) {
  const s = normalizeListViewSpec(spec);
  const tok = f => listViewToken(s.object, f);
  const share = s.sharedTo.everyone ? ["    <met:allInternalUsers></met:allInternalUsers>"]
    : [...s.sharedTo.groups.map(g => `    <met:group>${escXml(g)}</met:group>`), ...s.sharedTo.roles.map(r => `    <met:role>${escXml(r)}</met:role>`)];
  return [
    "<met:metadata xsi:type=\"met:ListView\">",
    `  <met:fullName>${escXml(`${s.object}.${s.name}`)}</met:fullName>`,
    s.filterLogic ? `  <met:booleanFilter>${escXml(s.filterLogic)}</met:booleanFilter>` : "",
    ...s.columns.map(c => `  <met:columns>${escXml(tok(c))}</met:columns>`),
    `  <met:filterScope>${escXml(s.scope)}</met:filterScope>`,
    ...s.filters.map(f => `  <met:filters><met:field>${escXml(tok(f.field))}</met:field><met:operation>${escXml(f.operator)}</met:operation>` +
      `<met:value>${escXml(f.value)}</met:value></met:filters>`),
    `  <met:label>${escXml(s.label)}</met:label>`,
    `  <met:sharedTo>\n${share.join("\n")}\n  </met:sharedTo>`,
    "</met:metadata>"
  ].filter(Boolean).join("\n");
}

// ── Live preview: the same filters as a SOQL query (first 10 rows) ────
const SOQL_OP = {equals: "=", notEqual: "!=", lessThan: "<", greaterThan: ">", lessOrEqual: "<=", greaterOrEqual: ">="};
const quote = v => `'${str(v).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
function soqlValue(field, raw) {
  const t = field ? field.type : "string";
  const v = str(raw).trim();
  if (t === "boolean") return /^(true|1|yes)$/i.test(v) ? "true" : "false";
  if (/^(int|double|currency|percent)$/.test(t)) return String(Number(v) || 0);
  if (/^(date|datetime)$/.test(t)) {
    if (/^(TODAY|YESTERDAY|TOMORROW|(THIS|LAST|NEXT)_(WEEK|MONTH|QUARTER|YEAR|FISCAL_QUARTER|FISCAL_YEAR)|(LAST|NEXT)_N_DAYS:\d+)$/i.test(v)) return v.toUpperCase();
    return t === "datetime" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T00:00:00Z` : v;
  }
  return quote(v);
}

export function listViewSoql(spec, ctx, {userId = "", limit = 10} = {}) {
  const s = normalizeListViewSpec(spec);
  const fields = (ctx && ctx.fields) || [];
  const byName = n => fields.find(f => f.name === n);
  // Lookups show the related record's name, like the list view itself.
  const cols = ["Id", ...s.columns.filter(c => c !== "Id").map(c => (byName(c) && byName(c).rel ? `${byName(c).rel}.Name` : c))];
  const where = s.filters.map(f => {
    const fd = byName(f.field);
    if (f.operator === "contains") return `${f.field} LIKE ${quote("%" + f.value + "%")}`;
    if (f.operator === "notContain") return `(NOT ${f.field} LIKE ${quote("%" + f.value + "%")})`;
    if (f.operator === "startsWith") return `${f.field} LIKE ${quote(f.value + "%")}`;
    if (f.operator === "includes" || f.operator === "excludes") {
      const list = f.value.split(",").map(x => quote(x.trim())).join(", ");
      return fd && fd.type === "multipicklist" ? `${f.field} ${f.operator.toUpperCase()} (${list})` : `${f.field} ${f.operator === "includes" ? "IN" : "NOT IN"} (${list})`;
    }
    if (f.operator === "equals" && f.value.includes(",") && fd && fd.type === "picklist") {
      return `${f.field} IN (${f.value.split(",").map(x => quote(x.trim())).join(", ")})`;
    }
    return `${f.field} ${SOQL_OP[f.operator] || "="} ${soqlValue(fd, f.value)}`;
  });
  let cond = where.join(" AND ");
  if (s.filterLogic && where.length) cond = s.filterLogic.replace(/\d+/g, n => where[Number(n) - 1] ? `(${where[Number(n) - 1]})` : n);
  const parts = [];
  if (cond) parts.push(`(${cond})`);
  if (s.scope === "Mine" && userId) parts.push(`OwnerId = ${quote(userId)}`);
  return `SELECT ${cols.join(", ")} FROM ${s.object}${parts.length ? " WHERE " + parts.join(" AND ") : ""} LIMIT ${limit}`;
}

export const listViewKind = {
  id: "listView",
  label: "List view",
  icon: "📋",
  area: "Views",
  saving: "preview",
  examples: ["A list view of my open opportunities closing this month", "Cases with high priority that are not closed, for the support team"],
  keywords: ["list view", "listview", "view of", "list of", "tab view"],
  related: [{kind: "report", label: "A report with the same filters"}],
  questions: [
    {id: "whose", text: "Whose records?", default: "Mine",
      options: [{value: "Mine", label: "My records"}, {value: "Everything", label: "All records"}, {value: "Team", label: "My team's"}]},
    {id: "visibility", text: "Who should see the list view?", default: "everyone",
      options: [{value: "everyone", label: "All internal users"}, {value: "role", label: "A role"}, {value: "group", label: "A public group"}]}
  ],

  prompt(ctx) {
    const c = ctx || {};
    const fields = (c.fields || []).map(f => `${f.name} | ${f.label} | ${f.type}${f.values && f.values.length ? " | values: " + f.values.join(", ") : ""}`).join("\n");
    return [
      "Kind: listView. Spec schema:",
      "{\"object\": API name, \"label\": string (max 40), \"name\": API name, \"columns\": [field API names, max 15],",
      " \"filters\": [{\"field\", \"operator\", \"value\"}], \"filterLogic\": \"\" or e.g. \"1 AND 2\",",
      " \"scope\": \"Everything\"|\"Mine\"|\"Team\"|\"Queue\",",
      " \"sharedTo\": {\"everyone\": true} or {\"everyone\": false, \"roles\": [role developer names], \"groups\": [group developer names]}}",
      `Operators: ${LIST_OPERATORS.join(", ")}. Dates may use TODAY, THIS_MONTH, LAST_N_DAYS:30 and the like.`,
      c.objects && c.objects.length ? `Objects that match: ${c.objects.map(o => `${o.name} (${o.label})`).join(", ")}.` : "",
      c.object ? `Fields of ${c.object} (name | label | type | values):\n${fields}` : "",
      c.existing && c.existing.length ? `List views that already exist (don't reuse the name): ${c.existing.join(", ")}.` : "",
      c.roles && c.roles.length ? `Roles (developer names): ${c.roles.map(r => r.devName).join(", ")}.` : "",
      c.groups && c.groups.length ? `Public groups (developer names): ${c.groups.map(g => g.devName).join(", ")}.` : ""
    ].filter(Boolean).join("\n");
  },

  contextKey(spec) { return spec && spec.object ? String(spec.object) : ""; },
  normalize: normalizeListViewSpec,

  validate(rawSpec, ctx) {
    const spec = normalizeListViewSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    const fields = c.fields || [];
    const known = fields.length > 0;
    const field = n => fields.find(f => f.name === n);
    if (!spec.object) errors.push("Pick the object.");
    else if (c.object && c.object !== spec.object) errors.push(`The fields loaded are for ${c.object}, not ${spec.object}.`);
    if (!spec.label) errors.push("The list view needs a label.");
    if (spec.label.length > 40) errors.push("List view labels are at most 40 characters.");
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(spec.name) || /__/.test(spec.name) || /_$/.test(spec.name)) {
      errors.push(`API name "${spec.name}" must start with a letter and use only letters, numbers and single underscores.`);
    }
    if ((c.existing || []).some(n => n.toLowerCase() === spec.name.toLowerCase())) errors.push(`${spec.object} already has a list view named "${spec.name}".`);
    if (!spec.columns.length) errors.push("Add at least one column.");
    if (spec.columns.length > 15) errors.push("At most 15 columns.");
    if (known) spec.columns.filter(n => !field(n)).forEach(n => errors.push(`${spec.object} has no field "${n}".`));
    spec.filters.forEach((f, i) => {
      const n = i + 1;
      if (!LIST_OPERATORS.includes(f.operator)) errors.push(`Filter ${n}: operator "${f.operator}" is not valid.`);
      const fd = field(f.field);
      if (!fd) { if (known) errors.push(`Filter ${n}: ${spec.object} has no field "${f.field}".`); return; }
      if (fd.filterable === false) errors.push(`Filter ${n}: "${f.field}" can't be filtered.`);
      if (/picklist/.test(fd.type) && fd.values && fd.values.length) {
        const bad = f.value.split(",").map(v => v.trim()).filter(v => v && !fd.values.includes(v));
        if (bad.length) errors.push(`Filter ${n}: ${bad.map(b => `"${b}"`).join(", ")} is not a value of ${f.field}.`);
      }
    });
    if (spec.filterLogic && (spec.filterLogic.match(/\d+/g) || []).map(Number).some(x => x < 1 || x > spec.filters.length)) {
      errors.push(`Filter logic "${spec.filterLogic}" names a filter that doesn't exist.`);
    }
    if (!LIST_SCOPES.includes(spec.scope)) errors.push(`Scope "${spec.scope}" must be one of ${LIST_SCOPES.join(", ")}.`);
    if (!spec.sharedTo.everyone) {
      spec.sharedTo.roles.filter(r => c.roles && !c.roles.some(x => x.devName === r)).forEach(r => errors.push(`No role with developer name "${r}".`));
      spec.sharedTo.groups.filter(g => c.groups && !c.groups.some(x => x.devName === g)).forEach(g => errors.push(`No public group with developer name "${g}".`));
    }
    if (spec.columns.some(n => !/__c$/.test(n)) && !/__c$/.test(spec.object)) {
      warnings.push("Standard field columns use Salesforce's own list view names; if one is refused on save, the error says which.");
    }
    return {spec, errors, warnings};
  },

  summary(spec, ctx) {
    const s = normalizeListViewSpec(spec);
    const fields = (ctx && ctx.fields) || [];
    const label = n => (fields.find(f => f.name === n) || {}).label || n;
    return [
      `A list view "${s.label}" on ${s.object}.`,
      `Columns: ${s.columns.map(label).join(", ")}.`,
      s.filters.length ? `Filters: ${s.filters.map(f => `${label(f.field)} ${f.operator} ${f.value}`).join("; ")}${s.filterLogic ? ` (${s.filterLogic})` : ""}.` : "No filters.",
      s.scope === "Mine" ? "Shows each person their own records." : `Records: ${s.scope === "Everything" ? "all" : s.scope.toLowerCase()}.`,
      s.sharedTo.everyone ? "Visible to all internal users." : `Visible to ${[...s.sharedTo.roles.map(r => "role " + r), ...s.sharedTo.groups.map(g => "group " + g)].join(", ")}.`
    ];
  }
};
