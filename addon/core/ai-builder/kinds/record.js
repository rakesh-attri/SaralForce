// Kind: Record ("create a new account called Saralforce", "add 3 contacts
// to Acme"). REST sObject create, all or nothing, with Undo. Context = the
// object's fields that can be set on create (name, label, type, required,
// allowed values, what a lookup points to). The values come from the user's
// own words; a lookup can name the related record ("Acme"), which is found
// here in the browser just before the preview and the save.
const str = v => (v == null ? "" : String(v));
export const MAX_RECORDS = 10;
const ID_RE = /^[a-zA-Z0-9]{15}([a-zA-Z0-9]{3})?$/;
export const isSfId = v => ID_RE.test(str(v).trim());

export function normalizeRecordSpec(spec) {
  const s = spec || {};
  const rows = Array.isArray(s.records) ? s.records : s.fields && typeof s.fields === "object" ? [s.fields] : [];
  return {
    object: str(s.object).trim(),
    records: rows.filter(r => r && typeof r === "object").map(r => {
      const out = {};
      for (const [k, v] of Object.entries(r)) if (k && k !== "attributes" && v != null && v !== "") out[k.trim()] = v;
      return out;
    })
  };
}

// The value Salesforce expects for a field type (numbers as numbers, booleans as booleans).
export function coerceValue(field, raw) {
  const t = field ? field.type : "string";
  if (t === "boolean") return raw === true || /^(true|yes|1|checked)$/i.test(str(raw).trim());
  if (/^(int|double|currency|percent)$/.test(t)) {
    const n = Number(str(raw).replace(/[,$€£₹%\s]/g, ""));
    return Number.isFinite(n) ? n : raw;
  }
  return typeof raw === "string" ? raw.trim() : raw;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/;

export const recordKind = {
  id: "record",
  label: "Record",
  noun: "record",
  icon: "🗂️",
  area: "Data",
  saving: "preview",
  examples: ["Create a new account with name Saralforce", "Add a contact Priya Nair at Acme Corporation with email priya@acme.com",
    "Create a high priority case for Acme: website login fails"],
  keywords: ["create a record", "new record", "create an account", "create account", "new account", "add an account",
    "create a contact", "new contact", "add a contact", "create a lead", "new lead", "add a lead", "create an opportunity",
    "new opportunity", "create a case", "new case", "log a case", "create a task", "new task", "add a task", "insert"],
  related: [{kind: "record", label: "Another record"}, {kind: "listView", label: "A list view of these records"}],
  questions: [],

  prompt(ctx) {
    const c = ctx || {};
    const fields = (c.fields || []).map(f => [f.name, f.label, f.type, f.required ? "required" : "",
      f.values && f.values.length ? "values: " + f.values.join(", ") : "", f.ref ? "lookup to " + f.ref : ""].filter(Boolean).join(" | ")).join("\n");
    return [
      "Kind: record. Spec schema:",
      `{"object": API name, "records": [{FieldApiName: value, …}]} - 1 to ${MAX_RECORDS} records.`,
      "Use only the fields listed. Take values from the request exactly; never invent data (no made-up phones, emails or amounts).",
      "Lookups: give the related record's name as the user wrote it (it is found by name) or its Id.",
      "Dates as YYYY-MM-DD, date-times as ISO 8601, numbers without symbols, checkboxes true/false.",
      "If a required field has no value in the request and no sensible default, ask for it.",
      c.objects && c.objects.length ? `Objects that match: ${c.objects.map(o => `${o.name} (${o.label})`).join(", ")}.` : "",
      c.object ? `Fields of ${c.object} that can be set (name | label | type | required | values | lookup):\n${fields}` : ""
    ].filter(Boolean).join("\n");
  },

  contextKey(spec) { return spec && spec.object ? String(spec.object) : ""; },
  normalize: normalizeRecordSpec,

  validate(rawSpec, ctx) {
    const spec = normalizeRecordSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    const fields = c.fields || [];
    const known = fields.length > 0;
    const field = n => fields.find(f => f.name === n) || fields.find(f => f.name.toLowerCase() === str(n).toLowerCase());
    if (!spec.object) errors.push("Pick the object.");
    else if (c.object && c.object !== spec.object) errors.push(`The fields loaded are for ${c.object}, not ${spec.object}.`);
    if (!spec.records.length) errors.push("Add at least one record.");
    if (spec.records.length > MAX_RECORDS) errors.push(`At most ${MAX_RECORDS} records at a time.`);
    const many = spec.records.length > 1;
    spec.records.forEach((r, i) => {
      const at = many ? `Record ${i + 1}: ` : "";
      if (known) {
        for (const k of Object.keys(r)) {
          const f = field(k);
          if (!f) { errors.push(`${at}${spec.object} has no field "${k}" that can be set.`); continue; }
          if (f.name !== k) { r[f.name] = r[k]; delete r[k]; }
          const v = r[f.name];
          if (/picklist/.test(f.type) && f.restricted && f.values && f.values.length) {
            const bad = str(v).split(";").map(x => x.trim()).filter(x => x && !f.values.includes(x));
            if (bad.length) errors.push(`${at}"${bad[0]}" is not a value of ${f.label} (${f.values.join(", ")}).`);
          }
          if (/^(int|double|currency|percent)$/.test(f.type) && !Number.isFinite(Number(coerceValue(f, v)))) errors.push(`${at}${f.label} must be a number.`);
          if (f.type === "date" && !DATE_RE.test(str(v))) errors.push(`${at}${f.label} must be a date as YYYY-MM-DD.`);
          if (f.type === "datetime" && !DATETIME_RE.test(str(v))) errors.push(`${at}${f.label} must be a date and time (ISO 8601).`);
          if (f.type === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(str(v))) errors.push(`${at}${f.label} "${v}" is not an email address.`);
          if (f.length && typeof v === "string" && v.length > f.length) errors.push(`${at}${f.label} is ${v.length} characters; at most ${f.length}.`);
          if (f.type === "reference" && !isSfId(v)) warnings.push(`${at}${f.label}: the ${f.ref || "record"} named "${v}" is looked up when you create it.`);
        }
        fields.filter(f => f.required && !Object.prototype.hasOwnProperty.call(r, f.name))
          .forEach(f => errors.push(`${at}${f.label} (${f.name}) is required.`));
      }
    });
    return {spec, errors, warnings};
  },

  // One obvious fix: drop a field that doesn't exist or a value Salesforce won't take.
  autoFix(rawSpec, ctx, problem) {
    const s = normalizeRecordSpec(rawSpec);
    const p = str(problem);
    let m;
    const fields = (ctx && ctx.fields) || [];
    const drop = name => ({...s, records: s.records.map(r => { const o = {...r}; delete o[name]; return o; })});
    if ((m = /has no field "([^"]+)"/.exec(p))) return {spec: drop(m[1]), note: `Left out ${m[1]}.`};
    if ((m = /"([^"]+)" is not a value of ([^(]+) \(/.exec(p))) {
      const f = fields.find(x => x.label === m[2].trim());
      if (f) {
        // The allowed value that reads the same, else leave the field out.
        const close = (f.values || []).find(v => v.toLowerCase() === m[1].toLowerCase() || v.toLowerCase().startsWith(m[1].toLowerCase()));
        if (close) return {spec: {...s, records: s.records.map(r => (r[f.name] === m[1] ? {...r, [f.name]: close} : r))}, note: `${f.label} set to "${close}".`};
        return {spec: drop(f.name), note: `Left out ${f.label}.`};
      }
    }
    if ((m = /^(?:Record \d+: )?(.+) is (\d+) characters; at most (\d+)\.$/.exec(p))) {
      const f = fields.find(x => x.label === m[1]);
      if (f) return {spec: {...s, records: s.records.map(r => (typeof r[f.name] === "string" ? {...r, [f.name]: r[f.name].slice(0, Number(m[3]))} : r))}, note: `Shortened ${f.label}.`};
    }
    if (/At most \d+ records/.test(p)) return {spec: {...s, records: s.records.slice(0, MAX_RECORDS)}, note: `Kept the first ${MAX_RECORDS} records.`};
    return null;
  },

  summary(spec, ctx) {
    const s = normalizeRecordSpec(spec);
    const fields = (ctx && ctx.fields) || [];
    const label = n => (fields.find(f => f.name === n) || {}).label || n;
    const line = r => Object.entries(r).map(([k, v]) => `${label(k)}: ${v}`).join(" · ");
    if (s.records.length === 1) return [`A new ${s.object} record.`, ...Object.entries(s.records[0]).map(([k, v]) => `${label(k)}: ${v}`)];
    return [`${s.records.length} new ${s.object} records.`, ...s.records.map((r, i) => `${i + 1}. ${line(r)}`)];
  }
};
