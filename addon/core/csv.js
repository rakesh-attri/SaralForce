// CSV parsing and writing shared by every tool (SOQL download, Export,
// Import, Records). Pure: no DOM or browser APIs, so it is unit-tested.

// Parses delimited text with quoted values, escaped quotes ("") and
// embedded delimiters/newlines. Returns {headers, records, duplicates}, or
// {headers: [], records: [], parseError} when a quoted value is never closed.
// Blank rows are skipped unless opts.keepBlankRows is set (Bulk query results,
// where a record whose selected fields are all null is a blank row); headers
// are trimmed.
// opts.strict (Import) also reports malformed rows in `problems`: [{row, kind,
// columns?}], row counted as a spreadsheet does (header = 1). kind "quote": a
// quote in the middle of an unquoted value (kept as text, so it can't swallow
// the rows after it) or text after a closing quote. kind "cells": more cells
// than the header has columns. Without it, malformed rows are read as before.
export function parseCsv(text, opts) {
  const o = opts || {};
  const delim = o.delimiter || ",";
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let quoted = false; // the current row has a quoted value (even an empty "")
  const strict = !!o.strict;
  const problems = [];
  let closed = false; // strict: the current value had quotes that are closed
  let badQuote = false; // strict: already reported for this row
  let openRow = 0; // row where the last quoted value starts
  const quoteProblem = () => {
    if (!badQuote) problems.push({row: rows.length + 1, kind: "quote"});
    badQuote = true;
  };
  const s = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; }
        else { inQuotes = false; closed = true; }
      } else field += c;
    } else if (c === '"' && strict && (closed || field.trim() !== "")) {
      quoteProblem();
      field += c;
    } else if (c === '"') {
      inQuotes = true;
      quoted = true;
      openRow = rows.length + 1;
    } else if (c === delim) {
      row.push(field);
      field = "";
      closed = false;
    } else if (c === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      quoted = false;
      closed = badQuote = false;
    } else {
      if (strict && closed && c !== " " && c !== "\t") quoteProblem();
      field += c;
    }
  }
  if (inQuotes) {
    return {headers: [], records: [], duplicates: [], parseError: `CSV parsing error: a quoted value that starts on row ${openRow} is never closed (missing ").`};
  }
  if (field.length || row.length || quoted) {
    row.push(field);
    rows.push(row);
  }
  if (!rows.length) return {headers: [], records: [], duplicates: []};
  // headers: false → the first row is data; columns are named Column1..N.
  const noHeaders = o.headers === false;
  const headers = noHeaders
    ? Array.from({length: Math.max(...rows.map(r => r.length))}, (_, i) => `Column${i + 1}`)
    : rows[0].map(x => String(x == null ? "" : x).trim());
  const seen = {};
  const duplicates = [];
  for (const hd of headers) {
    const k = hd.toLowerCase();
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] === 2) duplicates.push(hd);
  }
  const records = [];
  for (let i = noHeaders ? 0 : 1; i < rows.length; i++) {
    const r = rows[i];
    if (!o.keepBlankRows && r.every(c => String(c || "").trim() === "")) continue;
    if (strict && r.length > headers.length) problems.push({row: i + 1, kind: "cells", columns: headers.length});
    const obj = {};
    headers.forEach((hName, idx) => { obj[hName] = r[idx] ?? ""; });
    records.push(obj);
  }
  return strict ? {headers, records, duplicates, problems} : {headers, records, duplicates};
}

// Plain words for the strict-mode problems, with the row numbers ("" if none).
export function csvProblemText(problems) {
  const rowsOf = (kind) => (problems || []).filter(p => p.kind === kind).map(p => p.row);
  const list = (nums) => `Row${nums.length === 1 ? "" : "s"} ${nums.slice(0, 10).join(", ")}` +
    (nums.length > 10 ? ` and ${nums.length - 10} more` : "");
  const quote = rowsOf("quote");
  const cells = rowsOf("cells");
  const out = [];
  if (quote.length) {
    out.push(`${list(quote)}: a quote (") inside a value that is not quoted correctly. ` +
      'Put the whole value in quotes and double the quotes inside it, e.g. "5"" pipe".');
  }
  if (cells.length) {
    const columns = problems.find(p => p.kind === "cells").columns;
    out.push(`${list(cells)}: more cells than the header (${columns} column${columns === 1 ? "" : "s"}). ` +
      "A value that contains the delimiter must be in quotes; also check the Delimiter setting.");
  }
  return out.join(" ");
}

// Decodes the bytes of an uploaded CSV. UTF-8 is tried first (strictly);
// bytes that are not valid UTF-8 are read as Windows-1252, which is what
// Excel's plain "CSV" save produces. A UTF-16 byte-order mark (Excel's
// "Unicode Text") is honoured. Returns {text, encoding}.
export function decodeCsvBytes(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes[0] === 0xFF && bytes[1] === 0xFE) return {text: new TextDecoder("utf-16le").decode(bytes), encoding: "UTF-16"};
  if (bytes[0] === 0xFE && bytes[1] === 0xFF) return {text: new TextDecoder("utf-16be").decode(bytes), encoding: "UTF-16"};
  try {
    return {text: new TextDecoder("utf-8", {fatal: true}).decode(bytes), encoding: "UTF-8"};
  } catch (e) {
    return {text: new TextDecoder("windows-1252").decode(bytes), encoding: "Windows-1252"};
  }
}

const FORMULA_START = /^[=+\-@\t\r]/;
// A value that already looks guarded ('=x typed by a person) gets one more
// apostrophe, so taking one off always gives back the exact original.
const LOOKS_GUARDED = /^'+[=+\-@\t\r]/;
const PLAIN_NUMBER = /^[+-]?(\d+([.,]\d+)*|\.\d+)([eE][+-]?\d+)?%?$/;

// Spreadsheet apps run cells starting with = + - @ as formulas, so exported
// org data could execute in Excel. Such values get a leading apostrophe,
// except plain numbers like -42 or +3.5, which stay untouched.
export function guardFormula(s) {
  if (LOOKS_GUARDED.test(s)) return PLAIN_NUMBER.test(s.replace(/^'+/, "")) ? s : "'" + s;
  return FORMULA_START.test(s) && !PLAIN_NUMBER.test(s) ? "'" + s : s;
}

// Undoes guardFormula: takes one leading apostrophe off, only when the guard
// would have added it. Import uses it so an exported file round-trips.
export function unguardFormula(s) {
  if (typeof s !== "string" || s[0] !== "'") return s;
  const original = s.slice(1);
  return guardFormula(original) === s ? original : s;
}

// Serialises rows (objects keyed by column) as delimited text.
// opts: delimiter (","), quoting "minimal" | "all", headers (true),
// nullValue (""), lineEnding "\r\n" | "\n", guardFormulas (false).
export function toCsv(columns, rows, opts) {
  const o = opts || {};
  const delim = o.delimiter || ",";
  const quoteAll = o.quoting === "all";
  const nullValue = o.nullValue != null ? String(o.nullValue) : "";
  const esc = (v) => {
    if (v == null || v === "") return nullValue;
    let s = typeof v === "object" ? JSON.stringify(v) : String(v);
    if (o.guardFormulas) s = guardFormula(s);
    if (quoteAll || s.includes(delim) || /["\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [];
  if (o.headers !== false) lines.push(columns.map(c => esc(c)).join(delim));
  for (const row of rows) lines.push(columns.map(c => esc(row[c])).join(delim));
  return lines.join(o.lineEnding === "\n" ? "\n" : "\r\n");
}

// Single-value escape with the default options (comma, minimal quoting).
export function csvEscape(v) {
  return toCsv(["v"], [{v}], {headers: false});
}
