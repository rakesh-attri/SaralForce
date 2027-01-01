import {toCsv} from "../../core/csv.js";
import {expandRelated} from "./import-related.js";

// Pure module (no React/DOM/chrome/session at import time) so it is
// unit-tested with node --test. These two mirror record-links.js and
// format.js, which pull in the live session.
function ffIsSfId(value) {
  const v = String(value || "").trim();
  return /^[a-zA-Z0-9]{15}$/.test(v) || /^[a-zA-Z0-9]{18}$/.test(v);
}
function fmtNum(n) {
  return typeof n === "number" ? n.toLocaleString() : String(n);
}

// ── Import mapping + validation ────────────────────────────────────────────
// Suggest header → field mappings by exact API name first, then by label
// (case/punctuation-insensitive). Each field is consumed at most once.
function ffSuggestFieldMap(headers, fields) {
  const byName = {};
  const byLabel = {};
  for (const f of fields || []) {
    if (!f || !f.name) continue;
    byName[String(f.name).toLowerCase()] = f.name;
    if (f.label) byLabel[String(f.label).toLowerCase().replace(/[^a-z0-9]/g, "")] = f.name;
  }
  const map = {};
  const used = new Set();
  for (const hd of headers || []) {
    const low = String(hd || "").trim().toLowerCase();
    let hit = byName[low] || byLabel[low.replace(/[^a-z0-9]/g, "")] || "";
    if (hit && used.has(hit)) hit = "";
    if (hit) used.add(hit);
    map[hd] = hit;
  }
  return map;
}

const FF_BOOL_TRUE = /^(true|1|yes|y|on)$/i;
const FF_BOOL_FALSE = /^(false|0|no|n|off)$/i;
const FF_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FF_DATETIME_RE = /^\d{4}-\d{2}-\d{2}[T ]\d{1,2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/;

const FF_NUMBER_TYPES = ["int", "double", "currency", "percent"];
const FF_PLAIN_NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
// Thousands separators only in their proper place. "0,123" and "12,5" are
// decimal commas: dropping the comma would change the value.
const FF_GROUPED_NUMBER = /^[+-]?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/;

// The number as Salesforce accepts it, or null when it is not a valid one.
function ffPlainNumber(value) {
  const v = String(value == null ? "" : value).trim();
  if (FF_PLAIN_NUMBER.test(v)) return v;
  return FF_GROUPED_NUMBER.test(v) ? v.replace(/,/g, "") : null;
}

// Rewrites a cell into the form Salesforce accepts, for exactly the lenient
// spellings ffValidateImport lets through: yes/y/on/1 and no/n/off/0 become
// true/false, thousands separators are dropped from numbers, and a datetime
// written "2026-01-31 9:00" becomes "2026-01-31T09:00:00". A time zone is
// never added or changed. Anything else is returned untouched.
function ffNormalizeImportValue(value, type) {
  const v = String(value == null ? "" : value).trim();
  const t = String(type || "").toLowerCase();
  if (t === "boolean") {
    if (FF_BOOL_TRUE.test(v)) return "true";
    if (FF_BOOL_FALSE.test(v)) return "false";
  } else if (FF_NUMBER_TYPES.includes(t)) {
    if (FF_GROUPED_NUMBER.test(v)) return ffPlainNumber(v);
  } else if (t === "datetime") {
    const m = /^(\d{4}-\d{2}-\d{2})[T ](\d{1,2}):(\d{2})(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/.exec(v);
    if (m) return `${m[1]}T${m[2].padStart(2, "0")}:${m[3]}${m[4] || ":00"}${m[5] || ""}${m[6] || ""}`;
  }
  return value;
}

// The field a mapped target really sets: a related external Id sets its lookup.
const ffSetsField = f => (f ? (f.related ? f.related.lookup : f.name) : "");

// Mapping mistakes that would lose data without a word: a column mapped to a
// field the object does not have, two columns mapped to one field, and a
// mapped header that appears twice in the file (its columns share one value).
// Only columns of the loaded file count. Returns messages naming the columns.
function ffMappingProblems({headers, fieldMap, fields}) {
  const known = new Map((fields || []).filter(f => f && f.name).map(f => [f.name, f]));
  const out = [];
  const byField = {};
  for (const hd of new Set(headers || [])) {
    const fa = (fieldMap || {})[hd];
    if (!fa) continue;
    if (!known.has(fa)) out.push(`Column "${hd}" is mapped to "${fa}", which is not a field on this object.`);
    const times = headers.filter(x => x === hd).length;
    if (times > 1) out.push(`Header "${hd}" is used by ${times} columns in the CSV. Rename them so each has its own name.`);
    const sets = ffSetsField(known.get(fa)) || fa;
    (byField[sets] = byField[sets] || []).push(hd);
  }
  for (const [fa, cols] of Object.entries(byField)) {
    if (cols.length > 1) out.push(`Columns ${cols.map(c => `"${c}"`).join(", ")} are all mapped to ${fa}. Map only one of them.`);
  }
  return out;
}

// CSV records → rows ready to send: {index, body, idVal, extVal, hasValue}.
// A row whose number can't be read safely (12,5 or 1.234,56) is never sent:
// it comes back in `blocked` as {row, index, message} instead. mode: "data" or
// "bulk" (a Bulk file has no way to clear a lookup in a related column).
function ffPrepareRows({records, fieldMap, fields, operation, externalId, autoTrim, ignoreBlanks, mode}) {
  const typeOf = {};
  const relatedOf = {};
  for (const f of fields || []) {
    if (!f || !f.name) continue;
    typeOf[f.name] = String(f.type || "").toLowerCase();
    if (f.related) relatedOf[f.name] = f.related;
  }
  const active = Object.entries(fieldMap || {}).filter(([, fa]) => fa && fa in typeOf);
  const rows = [];
  const blocked = [];
  (records || []).forEach((rec, index) => {
    const body = {};
    const bad = [];
    let hasValue = false;
    let idVal = null;
    let extVal = null;
    for (const [col, fa] of active) {
      let v = rec[col];
      if (v == null) continue;
      v = String(v);
      if (autoTrim) v = v.trim();
      if (v === "" && ignoreBlanks) continue;
      hasValue = true;
      if (v === "") {
        const rel = relatedOf[fa];
        if (rel && mode === "bulk") bad.push(`${fa} is blank: Bulk API can't clear ${rel.lookup} this way. Tick Ignore blank fields or use the Data API`);
        else body[rel ? rel.lookup : fa] = null; // explicit blank (clears the field on update)
        continue;
      }
      if (FF_NUMBER_TYPES.includes(typeOf[fa]) && v.trim() !== "" && ffPlainNumber(v) == null) {
        bad.push(`${fa}: "${v.trim()}" is not a valid number`);
        continue;
      }
      // Send what Validate Data accepts in the form Salesforce accepts
      // (yes → true, 1,234.56 → 1234.56, "2026-01-31 10:00" → ISO).
      v = ffNormalizeImportValue(v, typeOf[fa]);
      if (fa === "Id") idVal = v;
      if (fa === externalId) extVal = v;
      body[fa] = v;
    }
    if (bad.length) blocked.push({row: index + 2, index, message: bad.join("; ")});
    else if (hasValue || operation === "delete" || operation === "hardDelete") rows.push({index, body, idVal, extVal, hasValue});
  });
  return {rows, blocked};
}

// Bulk API 2.0 ingest CSV for prepared rows: one header line of target field
// API names, RFC-4180 quoting. Delete and Hard Delete jobs take the Id column
// only (rows without an Id are left out). For the other operations a cell
// explicitly blanked (body value null, "Ignore blank fields" off) is written
// as #N/A, which is how Bulk API sets a field to null; an empty cell would be
// ignored.
function ffBuildBulkCsv(rows, targets, opts) {
  const o = opts || {};
  const isDelete = o.operation === "delete" || o.operation === "hardDelete";
  const esc = (v) => {
    if (v == null) return "";
    const s = String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const eol = o.lineEnding === "\n" ? "\n" : "\r\n";
  if (isDelete) {
    return ["Id"].concat((rows || []).filter(r => r.idVal).map(r => esc(r.idVal))).join(eol);
  }
  const lines = [targets.map(esc).join(",")];
  for (const row of rows || []) {
    lines.push(targets.map(t => (row.body[t] === null && t !== "Id" ? "#N/A" : esc(row.body[t]))).join(","));
  }
  return lines.join(eol);
}

// Client-side import validation. Preliminary by design — only Salesforce
// can enforce server-side validation, automation and duplicate rules.
// Returns {issues, rowSeverity, okRows, warnRows, errorRows, hardErrors}.
function ffValidateImport(opts) {
  const headers = opts.headers || [];
  const records = opts.records || [];
  // A loaded template can map columns this file does not have: ignore those.
  const inFile = new Set(headers);
  const fieldMap = Object.fromEntries(Object.entries(opts.fieldMap || {}).filter(([hd]) => inFile.has(hd)));
  const fields = opts.fields || [];
  const operation = opts.operation || "insert";
  const externalId = opts.externalId || "";
  const issues = [];
  const fieldByName = {};
  for (const f of fields) if (f && f.name) fieldByName[f.name] = f;

  // Duplicate CSV headers.
  const seen = {};
  for (const hd of headers) {
    const k = String(hd).toLowerCase();
    seen[k] = (seen[k] || 0) + 1;
  }
  for (const [k, n] of Object.entries(seen)) {
    if (n > 1) issues.push({row: 0, field: k, severity: "error",
      problem: `Duplicate CSV header appears ${n} times`,
      suggestion: "Rename the duplicate column in your CSV"});
  }

  // Duplicate target fields.
  const targets = {};
  for (const [hd, fa] of Object.entries(fieldMap)) {
    if (!fa) continue;
    const sets = ffSetsField(fieldByName[fa]) || fa;
    (targets[sets] = targets[sets] || []).push(hd);
  }
  for (const [fa, cols] of Object.entries(targets)) {
    if (cols.length > 1) issues.push({row: 0, field: fa, severity: "error",
      problem: `Mapped from ${cols.length} CSV columns (${cols.join(", ")})`,
      suggestion: "Map only one column to each Salesforce field"});
  }

  // Unknown fields.
  for (const [hd, fa] of Object.entries(fieldMap)) {
    if (fa && !fieldByName[fa]) issues.push({row: 0, field: fa, severity: "error",
      problem: `"${fa}" (mapped from "${hd}") is not a field on this object`,
      suggestion: "Pick a field from the dropdown"});
  }

  // Operation-specific configuration.
  if (operation === "upsert" && !externalId) {
    issues.push({row: 0, field: "(upsert)", severity: "error",
      problem: "Upsert requires an External ID field",
      suggestion: "Choose the External ID field in Import Setup"});
  }
  const idMapped = Object.values(fieldMap).some(fa => fa === "Id");
  if ((operation === "update" || operation === "delete" || operation === "hardDelete") && !idMapped) {
    issues.push({row: 0, field: "Id", severity: "error",
      problem: `${operation === "update" ? "Update" : operation === "delete" ? "Delete" : "Hard Delete"} requires an Id column mapped to Id`,
      suggestion: "Map a CSV column containing Salesforce record IDs to Id"});
  }

  // Required fields (createable, not nillable, no default) for row-creating
  // ops. A field that cannot be set on create is never required (Account.Name
  // in person-account orgs). Upsert may only update existing rows, so there a
  // missing required field is a warning, not an error.
  const isRequired = f => (f.related ? f.related.required : f.createable !== false && f.nillable === false && f.defaultedOnCreate !== true);
  const requiredSeverity = operation === "upsert" ? "warn" : "error";
  if (operation === "insert" || operation === "upsert") {
    const mappedTargets = new Set(Object.values(fieldMap).filter(Boolean).map(fa => ffSetsField(fieldByName[fa]) || fa));
    for (const f of fields) {
      if (!f || !f.name || f.name === "Id" || f.related) continue;
      if (isRequired(f) && !mappedTargets.has(f.name)) {
        issues.push({row: 0, field: f.name, severity: requiredSeverity,
          problem: `Required field ${f.name} is not mapped` +
            (operation === "upsert" ? " (needed for rows that are created)" : ""),
          suggestion: `Map a CSV column to ${f.label || f.name}`});
      }
    }
  }

  // Per-row checks.
  const rowSeverity = {};
  const mark = (idx, sev) => {
    if (sev === "error") rowSeverity[idx] = "error";
    else if (sev === "warn" && rowSeverity[idx] !== "error") rowSeverity[idx] = "warn";
    else if (!rowSeverity[idx]) rowSeverity[idx] = "ok";
  };
  records.forEach((rec, idx) => {
    const rowNo = idx + 2; // 1-based + header row
    for (const [hd, fa] of Object.entries(fieldMap)) {
      if (!fa || !fieldByName[fa]) continue;
      const f = fieldByName[fa];
      const raw = rec[hd];
      if (raw == null || String(raw).trim() === "") {
        if (isRequired(f) && (operation === "insert" || operation === "upsert")) {
          issues.push({row: rowNo, field: fa, severity: requiredSeverity,
            problem: "Required field is blank", suggestion: `Provide a value for ${fa}`});
          mark(idx, requiredSeverity);
        }
        continue;
      }
      const v = String(raw).trim();
      const t = String(f.type || "").toLowerCase();
      const err = (problem, suggestion) => {
        issues.push({row: rowNo, field: fa, severity: "error", problem, suggestion});
        mark(idx, "error");
      };
      if (t === "boolean" && !FF_BOOL_TRUE.test(v) && !FF_BOOL_FALSE.test(v)) {
        err(`"${v}" is not a valid boolean`, "Use true/false (or 1/0)");
      } else if (FF_NUMBER_TYPES.includes(t) && ffPlainNumber(v) == null) {
        err(`"${v}" is not a valid number`, v.includes(",")
          ? "Use a point for decimals, e.g. 1234.56 (a comma only separates thousands: 1,234.56). This row will not be sent"
          : "Use a plain number, e.g. 1234.56. This row will not be sent");
      } else if (t === "date" && !FF_DATE_RE.test(v)) {
        err(`"${v}" is not a valid date`, "Use YYYY-MM-DD");
      } else if (t === "datetime" && !FF_DATETIME_RE.test(v)) {
        err(`"${v}" is not a valid datetime`, "Use ISO 8601, e.g. 2026-01-31T10:00:00Z");
      } else if ((t === "picklist" || t === "multipicklist") && f.picklistValues &&
          f.picklistValues.length &&
          !f.picklistValues.some(pl => String(pl.value) === v)) {
        issues.push({row: rowNo, field: fa, severity: "warn",
          problem: `"${v}" is not an active picklist value`,
          suggestion: "Salesforce will reject restricted picklists; check the field setup"});
        mark(idx, "warn");
      } else if (fa === "Id" && !ffIsSfId(v)) {
        err(`"${v}" is not a valid Salesforce Id`, "Ids are 15 or 18 characters, e.g. 001...");
      }
    }
    mark(idx, rowSeverity[idx] || "ok");
  });

  // Record-count guidance.
  if (records.length > 100000) {
    issues.push({row: 0, field: "(file)", severity: "warn",
      problem: `${fmtNum(records.length)} rows is very large for in-browser processing`,
      suggestion: "Split the file or use Bulk API 2.0"});
  }

  let okRows = 0, warnRows = 0, errorRows = 0;
  for (let i = 0; i < records.length; i++) {
    const s = rowSeverity[i];
    if (s === "error") errorRows++;
    else if (s === "warn") warnRows++;
    else okRows++;
  }
  const hardErrors = issues.filter(x => x.severity === "error").length;
  return {issues, rowSeverity, okRows, warnRows, errorRows, hardErrors};
}

// ── Data API import via sObject Collections ────────────────────────────────
// Prepared rows look like {index, body, idVal, extVal} (see prepareRows in
// tabs/import.js). Spreadsheet row number = index + 2 (header is row 1).
const ffImportRowNum = (row) => row.index + 2;

// Records per Collections call: 1..200, default 200.
function ffCollectionsChunkSize(value) {
  const n = parseInt(value, 10);
  return Math.max(1, Math.min(Number.isFinite(n) && n > 0 ? n : 200, 200));
}

// Builds the Collections payload for one chunk of rows. Rows that cannot be
// sent (missing Id / external ID value) are rejected with the same messages
// the old per-row REST code produced. Returns {send: [{row, record}], rejected:
// [{row, message}]} where record is a field map (insert/update/upsert) or an
// Id string (delete). related: see relatedTargets in import-related.js.
function ffBuildCollectionsChunk(rows, operation, externalId, related) {
  const send = [];
  const rejected = [];
  for (const row of rows || []) {
    const fail = (message) => rejected.push({row: ffImportRowNum(row), message});
    if (operation === "insert") {
      send.push({row, record: expandRelated(row.body, related)});
    } else if (operation === "update") {
      if (!row.idVal) { fail("Missing Id"); continue; }
      send.push({row, record: Object.assign(expandRelated(row.body, related), {Id: row.idVal})});
    } else if (operation === "upsert") {
      if (!externalId) { fail("External ID field not selected"); continue; }
      if (!row.extVal) { fail(`Missing value for External ID ${externalId}`); continue; }
      send.push({row, record: Object.assign(expandRelated(row.body, related), {[externalId]: row.extVal})});
    } else if (operation === "delete" || operation === "undelete") {
      if (!row.idVal) { fail("Missing Id"); continue; }
      send.push({row, record: row.idVal});
    } else {
      fail("Hard Delete requires Bulk API 2.0");
    }
  }
  return {send, rejected};
}

// "STATUS_CODE: message [Field1, Field2]" per error, one per line (same
// format the REST client uses for request errors).
function ffFormatSaveErrors(errors) {
  const lines = (errors || []).filter(Boolean).map(e => {
    const code = e.statusCode || e.errorCode;
    const fields = e.fields && e.fields.length ? ` [${e.fields.join(", ")}]` : "";
    return `${code ? code + ": " : ""}${e.message || ""}${fields}`;
  });
  return lines.join("\n") || "Unknown error";
}

// Maps SaveResults (input order) back to their source rows.
// Returns {successes: [{row, index, id, created?}], failures: [{row, index, message}]}.
// created is only set for upsert, where Salesforce reports it.
function ffMapSaveResults(send, results, operation) {
  const successes = [];
  const failures = [];
  (send || []).forEach((item, i) => {
    const r = results ? results[i] : null;
    const row = ffImportRowNum(item.row);
    const index = item.row.index;
    if (!r) {
      failures.push({row, index, message: "No result returned by Salesforce for this record"});
    } else if (r.success) {
      const s = {row, index, id: r.id || (typeof item.record === "string" ? item.record : "") || ""};
      if (operation === "upsert" && typeof r.created === "boolean") s.created = r.created;
      successes.push(s);
    } else {
      failures.push({row, index, message: ffFormatSaveErrors(r.errors)});
    }
  });
  return {successes, failures};
}

// Marks every sent row of a chunk as failed (the whole Collections call was
// rejected, e.g. network error or an invalid field in the payload).
function ffFailChunk(send, message) {
  return (send || []).map(item => ({row: ffImportRowNum(item.row), index: item.row.index, message}));
}

// Result files for a Data API run, shaped like the Bulk 2.0 ones: the source
// CSV columns prefixed with sf__Id (+ sf__Created for upsert) or sf__Error.
// unknown (sent, but Salesforce's answer never arrived) and notSent rows get
// files of their own: neither is a failure.
function ffDataResultFiles({headers, records, successes, failures, unknown, notSent, operation, lineEnding}) {
  const opts = {delimiter: ",", lineEnding, guardFormulas: true};
  const pick = (index) => (index != null && records && records[index]) || {};
  const okCols = ["sf__Id"].concat(operation === "upsert" ? ["sf__Created"] : [], headers || []);
  const okRows = (successes || []).map(s => Object.assign({}, pick(s.index), {
    sf__Id: s.id || "",
    sf__Created: s.created == null ? "" : String(s.created)
  }));
  const errCols = ["sf__Error"].concat(headers || []);
  const errFile = (list) => list && list.length
    ? toCsv(errCols, list.map(f => Object.assign({}, pick(f.index), {sf__Error: f.message})), opts) : "";
  const files = {
    success: okRows.length ? toCsv(okCols, okRows, opts) : "",
    failed: errFile(failures)
  };
  if (unknown) files.unknown = errFile(unknown);
  if (notSent) files.notSent = errFile(notSent);
  return files;
}

export {ffSuggestFieldMap, ffValidateImport, ffNormalizeImportValue, ffMappingProblems, ffPrepareRows, ffBuildBulkCsv, ffCollectionsChunkSize, ffBuildCollectionsChunk,
  ffFormatSaveErrors, ffMapSaveResults, ffFailChunk, ffDataResultFiles};
