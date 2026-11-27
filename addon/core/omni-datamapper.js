// OmniStudio Data Mappers (standard runtime, Metadata API type
// OmniDataTransform): read one retrieved file into a readable model, compare
// two of them, find what may need review and which object fields they touch.
// Pure: no DOM, no chrome, so it is unit-tested with `node --test`.
//
// Format (as retrieved): <OmniDataTransform> with header fields (name,
// uniqueName, type, inputType, outputType, versionNumber, active, ...) and one
// flat <omniDataTransformItem> per row. A row is one of:
//   extract step  inputObjectName + filter (inputFieldName, filterOperator,
//                 filterValue); outputFieldName is the step's variable,
//                 inputObjectQuerySequence its step number
//   formula       formulaExpression → formulaResultPath, formulaSequence
//   relationship  (Load) linkedFieldName: this object's field takes the Id of
//                 the object created at linkedObjectSequence
//   mapping       inputFieldName → outputFieldName (on outputObjectName: "json"
//                 for JSON output, an SObject for a Load), outputCreationSequence
// Every row has a globalKey that stays the same when it is deployed to
// another org: rows are matched across orgs by it.

const ENTITIES = {lt: "<", gt: ">", amp: "&", quot: "\"", apos: "'"};
export const decodeXml = s => String(s).replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi, (m, e) =>
  e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e.toLowerCase()]);

// Leaf <tag>text</tag> pairs of a flat block (repeated tags keep the last).
function flatFields(block) {
  const out = {};
  const re = /<([A-Za-z_][\w]*)(?:\s[^>]*)?>([^<]*)<\/\1>/g;
  let m;
  while ((m = re.exec(block))) out[m[1]] = decodeXml(m[2]);
  return out;
}

const num = v => (v === undefined || v === "" ? null : Number(v));
const yes = v => String(v).toLowerCase() === "true";

export const MAPPER_TYPES = ["Extract", "Turbo Extract", "Transform", "Load"];

export function mapperType(raw) {
  const t = String(raw || "");
  if (/turbo/i.test(t)) return "Turbo Extract";
  // The managed package's names: "Extract (JSON)", "Load (Object)", "Transform (JSON)".
  const base = t.replace(/\s*\(.*\)\s*$/, "");
  return MAPPER_TYPES.find(x => x.toLowerCase() === base.toLowerCase()) || t || "Unknown";
}

// Header fields shown on the overview; everything else stays in settings.
const HEADER = ["name", "uniqueName", "type", "description", "inputType", "outputType", "versionNumber", "active", "namespace"];

export function parseDataMapper(xml) {
  const text = String(xml || "");
  if (!/<OmniDataTransform[\s>]/.test(text)) throw new Error("This is not a Data Mapper (OmniDataTransform) file.");
  const items = [];
  const itemRe = /<omniDataTransformItem>([\s\S]*?)<\/omniDataTransformItem>/g;
  let m;
  while ((m = itemRe.exec(text))) items.push(flatFields(m[1]));
  return buildModel(flatFields(text.replace(itemRe, "")), items, "metadata");
}

function buildModel(head, items, source) {
  const settings = Object.fromEntries(Object.entries(head).filter(([k]) => !HEADER.includes(k)).sort(([a], [b]) => a.localeCompare(b)));
  const rows = items.map((f, i) => normalizeItem(f, i));
  return {
    name: head.name || "", uniqueName: head.uniqueName || head.name || "", type: mapperType(head.type),
    description: head.description || "", inputType: head.inputType || "", outputType: head.outputType || "",
    version: num(head.versionNumber), active: head.active === undefined ? null : yes(head.active),
    settings, rows, source
  };
}

// The same model from query records (OmniDataTransform + its
// OmniDataTransformItem rows), for mappers the Metadata API won't hand over
// (packaged ones). A record field is the XML tag with a capital first letter;
// booleans carry an "Is" prefix (IsActive ↔ active, IsDisabled ↔ disabled).
const SKIP_FIELDS = new Set(["attributes", "Id", "OwnerId", "CreatedById", "CreatedDate", "LastModifiedById", "LastModifiedDate",
  "SystemModstamp", "IsDeleted", "LastViewedDate", "LastReferencedDate", "LastModifiedBy", "CreatedBy"]);
export function recordToTags(rec) {
  const out = {};
  for (const [k, v] of Object.entries(rec || {})) {
    if (SKIP_FIELDS.has(k) || k.startsWith("_") || v === null || v === undefined || typeof v === "object" || /Id$/.test(k)) continue;
    const base = /^Is[A-Z]/.test(k) ? k.slice(2) : k;
    out[base[0].toLowerCase() + base.slice(1)] = typeof v === "number" ? String(v) : String(v);
  }
  return out;
}

export function fromRecords(header, items) {
  return buildModel(recordToTags(header), (items || []).map(recordToTags), "records");
}

function rowKind(f) {
  if (f.formulaExpression !== undefined || f.outputObjectName === "Formula") return "formula";
  if (f.inputObjectName) return "extract";
  if (f.linkedFieldName && !f.inputFieldName) return "relationship";
  return "mapping";
}

function normalizeItem(f, index) {
  return {
    index, kind: rowKind(f), key: f.globalKey || "", disabled: yes(f.disabled),
    input: f.inputFieldName || "", output: f.outputFieldName || "", outputObject: f.outputObjectName || "",
    inputObject: f.inputObjectName || "",
    filter: f.filterOperator ? {op: f.filterOperator, value: f.filterValue || "", group: num(f.filterGroup)} : null,
    formula: f.formulaExpression || "", formulaResult: f.formulaResultPath || "",
    defaultValue: f.defaultValue || "", format: f.outputFieldFormat || "", linkedField: f.linkedFieldName || "",
    upsertKey: yes(f.upsertKey), requiredForUpsert: yes(f.requiredForUpsert),
    seq: {step: num(f.inputObjectQuerySequence), formula: num(f.formulaSequence), creation: num(f.outputCreationSequence), linked: num(f.linkedObjectSequence)},
    raw: f
  };
}

// ── Readable sections ──────────────────────────────────────────────────
// Extract steps, grouped by step number and variable, in configured order.
export function extractSteps(m) {
  const steps = new Map();
  for (const r of m.rows.filter(x => x.kind === "extract")) {
    const id = `${r.seq.step ?? ""}|${r.output}`;
    if (!steps.has(id)) steps.set(id, {step: r.seq.step, object: r.inputObject, variable: r.output, filters: [], rows: []});
    const s = steps.get(id);
    s.rows.push(r);
    if (r.filter) s.filters.push({field: r.input, op: r.filter.op, value: r.filter.value, group: r.filter.group});
  }
  return [...steps.values()].sort((a, b) => (a.step ?? 1e9) - (b.step ?? 1e9) || a.variable.localeCompare(b.variable));
}

export function formulas(m) {
  return m.rows.filter(r => r.kind === "formula").sort((a, b) => (a.seq.formula ?? 1e9) - (b.seq.formula ?? 1e9) || a.index - b.index);
}

// Mapping rows. A Load has a configured order per target object
// (outputCreationSequence); other types have none, so rows keep the order
// Salesforce returned them in.
export function mappings(m) {
  const list = m.rows.filter(r => r.kind === "mapping" || r.kind === "relationship");
  if (m.type === "Load") return list.slice().sort((a, b) => (a.seq.creation ?? 1e9) - (b.seq.creation ?? 1e9) || a.index - b.index);
  return list;
}

export const orderNote = m => (m.type === "Load"
  ? "Configured order: by target object (Output creation sequence)."
  : "Original order unavailable for mapping rows: showing the order Salesforce returned.");

export function counts(m) {
  const by = k => m.rows.filter(r => r.kind === k).length;
  return {mappings: by("mapping"), formulas: by("formula"), steps: extractSteps(m).length, relationships: by("relationship"),
    disabled: m.rows.filter(r => r.disabled).length,
    objects: new Set([...extractSteps(m).map(s => s.object), ...(m.type === "Load" ? m.rows.filter(r => r.kind !== "formula").map(r => r.outputObject) : [])].filter(Boolean)).size};
}

// Load target objects, in creation order.
export function loadObjects(m) {
  if (m.type !== "Load") return [];
  const by = new Map();
  for (const r of m.rows.filter(x => x.kind !== "formula" && x.outputObject && x.outputObject !== "json")) {
    if (!by.has(r.outputObject)) by.set(r.outputObject, {object: r.outputObject, order: r.seq.creation, fields: 0, upsertKeys: []});
    const o = by.get(r.outputObject);
    o.fields++;
    if (r.upsertKey) o.upsertKeys.push(r.output);
  }
  return [...by.values()].sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
}

// A one-line plain summary of what the mapper does.
export function summary(m) {
  const c = counts(m);
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (m.type === "Load") {
    const objs = loadObjects(m).map(o => o.object);
    return `Saves input data to ${objs.length ? objs.join(", ") : "Salesforce records"} with ${plural(c.mappings, "field mapping")}${c.formulas ? ` and ${plural(c.formulas, "formula")}` : ""}.`;
  }
  if (m.type === "Transform") return `Reshapes ${m.inputType || "input"} into ${m.outputType || "output"} with ${plural(c.mappings, "mapping")}${c.formulas ? ` and ${plural(c.formulas, "formula")}` : ""}; it reads and writes no records.`;
  const objs = [...new Set(extractSteps(m).map(s => s.object))];
  return `Reads ${objs.length ? objs.join(", ") : "Salesforce data"} in ${plural(c.steps, "step")} and maps ${plural(c.mappings, "field")} into ${m.outputType || "the output"}.`;
}

// ── Object fields a mapper reads or writes (for "where used") ──────────
export function fieldRefs(m) {
  const refs = new Map();
  const add = (object, field, mode, row) => {
    if (!object || !field || object === "json" || object === "Formula") return;
    const k = `${object}.${field}|${mode}`;
    if (!refs.has(k)) refs.set(k, {object, field, mode, rows: []});
    refs.get(k).rows.push(row.key || `row ${row.index + 1}`);
  };
  const vars = new Map(extractSteps(m).map(s => [s.variable, s.object]));
  for (const r of m.rows) {
    if (r.kind === "extract") add(r.inputObject, r.input, "read", r);
    else if (r.kind === "mapping" && (m.type === "Extract" || m.type === "Turbo Extract")) {
      const [v, ...rest] = r.input.split(":");
      if (rest.length === 1 && vars.has(v)) add(vars.get(v), rest[0], "read", r);
      else if (m.type === "Turbo Extract" && !r.input.includes(":") && vars.size === 1) add([...vars.values()][0], r.input.split(".")[0], "read", r);
    } else if ((r.kind === "mapping" || r.kind === "relationship") && m.type === "Load") add(r.outputObject, r.output, "write", r);
  }
  return [...refs.values()].sort((a, b) => `${a.object}.${a.field}`.localeCompare(`${b.object}.${b.field}`));
}

// ── Checks: evidence-based; "error" only for a clear contradiction ─────
export function healthChecks(m) {
  const out = [];
  const live = m.rows.filter(r => !r.disabled);
  const targets = new Map();
  for (const r of live.filter(x => x.kind === "mapping")) {
    const t = `${m.type === "Load" ? r.outputObject + "." : ""}${r.output}`;
    if (!r.output) continue;
    targets.set(t, [...(targets.get(t) || []), r]);
  }
  for (const [t, rows] of targets) {
    if (rows.length > 1) out.push({level: "review", title: "Same target mapped more than once",
      detail: `${rows.length} rows write ${t}. Which value wins depends on processing order: check this is intended.`, rows: rows.map(r => r.index)});
  }
  const noSource = live.filter(r => r.kind === "mapping" && !r.input && !r.defaultValue && !r.formula);
  if (noSource.length) out.push({level: "info", title: "Source not set", detail: `${noSource.length} mapping row(s) have no input path and no default. They may be filled by a formula or constant elsewhere.`, rows: noSource.map(r => r.index)});
  const disabled = m.rows.filter(r => r.disabled);
  if (disabled.length) out.push({level: "info", title: "Disabled rows", detail: `${disabled.length} row(s) are disabled and are not used at run time.`, rows: disabled.map(r => r.index)});
  const steps = extractSteps(m);
  if (m.type === "Extract" && steps.length === 1 && !formulas(m).length) {
    out.push({level: "info", title: "Could be a Turbo Extract", detail: `It reads one object (${steps[0].object}) and uses no formulas, which a Turbo Extract handles faster. Check the other options it uses first.`, rows: []});
  }
  if (m.type === "Load") {
    for (const o of loadObjects(m)) {
      if (!o.upsertKeys.length && live.some(r => r.outputObject === o.object && r.output === "Id")) continue;
      if (!o.upsertKeys.length) out.push({level: "info", title: `${o.object}: always creates`, detail: `No upsert key and no Id mapped for ${o.object}, so each run creates new records.`, rows: []});
    }
  }
  return out;
}

// ── Compare two mappers (left / right) ─────────────────────────────────
const ROW_FIELDS = [
  ["input", "Source / input"], ["output", "Target / output"], ["outputObject", "Output object"], ["inputObject", "Object"],
  ["formula", "Formula"], ["formulaResult", "Formula result"], ["defaultValue", "Default"], ["format", "Format"],
  ["linkedField", "Linked field"], ["upsertKey", "Upsert key"], ["requiredForUpsert", "Required for upsert"], ["disabled", "Disabled"]
];
const filterText = f => (f ? `${f.op} ${f.value}${f.group ? ` (group ${f.group})` : ""}` : "");

// What a row is, independent of its globalKey: used when keys differ.
function signature(r) {
  if (r.kind === "formula") return `formula|${r.formulaResult}`;
  if (r.kind === "extract") return `extract|${r.output}|${r.inputObject}|${r.input}`;
  if (r.kind === "relationship") return `rel|${r.outputObject}|${r.output}`;
  return `map|${r.outputObject}|${r.output}|${r.input}`;
}

export function rowLabel(r) {
  if (r.kind === "formula") return `Formula → ${r.formulaResult || "(no result path)"}`;
  if (r.kind === "extract") return `Step ${r.seq.step ?? "?"}: ${r.inputObject}.${r.input} ${filterText(r.filter)}`.trim();
  if (r.kind === "relationship") return `${r.outputObject}.${r.output} ← link`;
  return `${r.input || "(no source)"} → ${r.outputObject && r.outputObject !== "json" ? r.outputObject + "." : ""}${r.output}`;
}

function rowChanges(a, b) {
  const changes = [];
  for (const [k, label] of ROW_FIELDS) if (String(a[k]) !== String(b[k])) changes.push({field: label, left: a[k], right: b[k]});
  if (filterText(a.filter) !== filterText(b.filter)) changes.push({field: "Filter", left: filterText(a.filter), right: filterText(b.filter)});
  const order = [];
  for (const [k, label] of [["step", "Step"], ["formula", "Formula order"], ["creation", "Creation order"], ["linked", "Linked object"]]) {
    if ((a.seq[k] ?? null) !== (b.seq[k] ?? null)) order.push({field: label, left: a.seq[k], right: b.seq[k], order: true});
  }
  return [...changes, ...order];
}

export function diffDataMappers(left, right) {
  const header = [];
  for (const [k, label] of [["type", "Type"], ["inputType", "Input type"], ["outputType", "Output type"], ["description", "Description"], ["active", "Active"], ["version", "Version"]]) {
    if (String(left[k] ?? "") !== String(right[k] ?? "")) header.push({field: label, left: left[k], right: right[k], minor: k === "version"});
  }
  // Read two ways (metadata file vs records), a setting only one way reports is not a difference.
  const both = left.source && right.source && left.source !== right.source;
  const keys = new Set([...Object.keys(left.settings), ...Object.keys(right.settings)]);
  const same = (a, b) => (a ?? "") === (b ?? "") || (a !== undefined && b !== undefined && a !== "" && b !== "" && !isNaN(a) && !isNaN(b) && Number(a) === Number(b));
  for (const k of [...keys].sort()) {
    if (both && (!(k in left.settings) || !(k in right.settings))) continue;
    if (!same(left.settings[k], right.settings[k])) header.push({field: k, left: left.settings[k], right: right.settings[k], setting: true});
  }

  const rows = [];
  const usedR = new Set();
  const byKeyR = new Map(right.rows.filter(r => r.key).map(r => [r.key, r]));
  const pending = [];
  for (const a of left.rows) {
    const b = a.key && byKeyR.get(a.key);
    if (b && !usedR.has(b.index)) {
      usedR.add(b.index);
      const ch = rowChanges(a, b);
      rows.push({status: ch.some(c => !c.order) ? "changed" : ch.length ? "order" : "same", kind: a.kind, label: rowLabel(a), left: a, right: b, changes: ch, matchedBy: "key"});
    } else pending.push(a);
  }
  // Keys differ (built separately in each org): match by what the row is,
  // but only when exactly one row on each side has that signature.
  const sigCount = (list, s) => list.filter(r => signature(r) === s).length;
  const restR = () => right.rows.filter(r => !usedR.has(r.index));
  for (const a of pending) {
    const s = signature(a);
    const candidates = restR().filter(r => signature(r) === s);
    if (candidates.length === 1 && sigCount(pending, s) === 1) {
      const b = candidates[0];
      usedR.add(b.index);
      const ch = rowChanges(a, b);
      rows.push({status: ch.some(c => !c.order) ? "changed" : ch.length ? "order" : "same", kind: a.kind, label: rowLabel(a), left: a, right: b, changes: ch, matchedBy: "content"});
    } else if (candidates.length > 1) {
      rows.push({status: "ambiguous", kind: a.kind, label: rowLabel(a), left: a, right: null, changes: [], note: `${candidates.length} possible matches on the right: review by hand.`});
    } else rows.push({status: "left", kind: a.kind, label: rowLabel(a), left: a, right: null, changes: []});
  }
  for (const b of restR()) rows.push({status: "right", kind: b.kind, label: rowLabel(b), left: null, right: b, changes: []});

  const n = s => rows.filter(r => r.status === s).length;
  const stats = {same: n("same"), changed: n("changed"), order: n("order"), left: n("left"), right: n("right"), ambiguous: n("ambiguous"), header: header.filter(h => !h.minor).length};
  return {header, rows, stats, summary: diffSummary(stats)};
}

function diffSummary(s) {
  const parts = [];
  const p = (n, one, many) => n && parts.push(`${n} ${n === 1 ? one : many}`);
  p(s.changed, "row changed", "rows changed");
  p(s.left, "row only on the left", "rows only on the left");
  p(s.right, "row only on the right", "rows only on the right");
  p(s.order, "row in a different order", "rows in a different order");
  p(s.ambiguous, "row needs a manual match", "rows need a manual match");
  p(s.header, "setting differs", "settings differ");
  return parts.length ? `${parts.length === 1 && /^1 /.test(parts[0]) ? "One difference" : "Differences"}: ${parts.join(", ")}.` : "No differences in the configuration.";
}

// ── Search across many mappers ──────────────────────────────────────────
// query: any text (a path, a formula word, a filter value) or Object.Field,
// which also matches the fields a mapper reads or writes. Case-insensitive.
export function searchDataMappers(list, query) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];
  const out = [];
  for (const {fullName, mapper} of list) {
    if (!mapper) continue;
    const matches = [];
    if (mapper.name.toLowerCase().includes(q)) matches.push({where: "Name", text: mapper.name});
    for (const ref of fieldRefs(mapper)) {
      if (`${ref.object}.${ref.field}`.toLowerCase() === q || (q.includes(".") && `${ref.object}.${ref.field}`.toLowerCase().includes(q))) {
        matches.push({where: ref.mode === "write" ? "Writes field" : "Reads field", text: `${ref.object}.${ref.field}`});
      }
    }
    for (const r of mapper.rows) {
      const hay = [["Source", r.input], ["Target", r.output], ["Formula", r.formula], ["Formula result", r.formulaResult],
        ["Filter", r.filter ? r.filter.value : ""], ["Default", r.defaultValue], ["Object", r.inputObject || (r.outputObject !== "json" && r.outputObject !== "Formula" ? r.outputObject : "")]];
      const hit = hay.find(([, v]) => v && String(v).toLowerCase().includes(q));
      if (hit) matches.push({where: hit[0], text: rowLabel(r)});
    }
    if (matches.length) out.push({fullName, name: mapper.name, type: mapper.type, matches});
  }
  return out;
}

// ── Input / output trees from the configured paths ─────────────────────
// Node: {name, path, children: [...], rows: [row index]}. Paths use ":"
// (OmniStudio); a Load's output is Object.Field.
function addPath(root, parts, rowIndex) {
  let node = root;
  const walked = [];
  for (const p of parts) {
    walked.push(p);
    let next = node.children.find(c => c.name === p);
    if (!next) { next = {name: p, path: walked.join(":"), children: [], rows: []}; node.children.push(next); }
    node = next;
  }
  if (!node.rows.includes(rowIndex)) node.rows.push(rowIndex);
}

export function ioTree(m) {
  const input = {name: "Input", path: "", children: [], rows: []};
  const output = {name: "Output", path: "", children: [], rows: []};
  const vars = new Set(extractSteps(m).map(st => st.variable));
  // An Extract's mapping sources are its steps' records, not input paths.
  const isExtract = m.type === "Extract" || m.type === "Turbo Extract";
  // Formula results are made inside the mapper, not read from the input.
  const made = new Set(m.rows.filter(x => x.kind === "formula").map(x => x.formulaResult));
  for (const r of m.rows) {
    if (r.disabled) continue;
    if (r.kind === "formula") {
      if (r.formulaResult) addPath(output, r.formulaResult.split(":"), r.index);
      continue;
    }
    if (r.kind === "extract") {
      // A filter value read from the input (not a literal, not an earlier step's record).
      const v = r.filter ? r.filter.value : "";
      if (v && !/^["'d-]/.test(v) && !/^(true|false|null)$/i.test(v) && !vars.has(v.split(":")[0])) addPath(input, v.split(":"), r.index);
      continue;
    }
    if (r.input && !isExtract && !made.has(r.input)) addPath(input, r.input.split(":"), r.index);
    if (r.output) addPath(output, m.type === "Load" && r.outputObject && r.outputObject !== "json" ? [r.outputObject, r.output] : r.output.split(":"), r.index);
  }
  const sortTree = n => { n.children.sort((a, b) => a.name.localeCompare(b.name)); n.children.forEach(sortTree); return n; };
  return {input: sortTree(input), output: sortTree(output)};
}

// ── Check paths against a pasted sample (all local) ────────────────────
// A path is present when every step exists; through a list, in any item.
export function pathInSample(sample, path) {
  let level = [sample];
  for (const part of String(path).split(":")) {
    const next = [];
    for (const v of level) {
      const items = Array.isArray(v) ? v : [v];
      for (const it of items) if (it && typeof it === "object" && !Array.isArray(it) && Object.prototype.hasOwnProperty.call(it, part)) next.push(it[part]);
    }
    if (!next.length) return false;
    level = next;
  }
  return true;
}

function leafPaths(v, prefix = []) {
  if (Array.isArray(v)) return v.length ? leafPaths(v[0], prefix) : (prefix.length ? [prefix.join(":")] : []);
  if (v && typeof v === "object") {
    const keys = Object.keys(v);
    if (!keys.length) return prefix.length ? [prefix.join(":")] : [];
    return keys.flatMap(k => leafPaths(v[k], [...prefix, k]));
  }
  return prefix.length ? [prefix.join(":")] : [];
}

// input / expected: parsed JSON (or undefined). Extracts read records, not
// the input JSON: only their input-path filter values are checked.
export function checkSample(m, input, expected) {
  const sources = [];
  if (input !== undefined) {
    const isExtract = m.type === "Extract" || m.type === "Turbo Extract";
    const vars = new Set(extractSteps(m).map(s => s.variable));
    // A formula's result is made inside the mapper, not read from the input.
    const formulaResults = new Set(formulas(m).map(x => x.formulaResult));
    for (const r of m.rows.filter(x => !x.disabled)) {
      let path = "";
      if (isExtract && r.kind === "extract" && r.filter) {
        // A filter value is an input path unless it is a literal or an earlier step's record.
        const v = r.filter.value;
        if (v && !/^["'\d-]/.test(v) && !/^(true|false|null)$/i.test(v) && !vars.has(v.split(":")[0])) path = v;
      } else if (!isExtract && r.kind === "mapping" && !formulaResults.has(r.input)) path = r.input;
      if (path) sources.push({row: r.index, label: rowLabel(r), path, present: pathInSample(input, path)});
    }
  }
  let unmapped = [];
  if (expected !== undefined) {
    const configured = new Set(m.rows.filter(r => !r.disabled).flatMap(r => [r.output, r.formulaResult]).filter(Boolean).map(p => p.toLowerCase()));
    unmapped = leafPaths(expected).filter(p => !configured.has(p.toLowerCase()) &&
      ![...configured].some(c => p.toLowerCase().startsWith(c + ":")));
  }
  return {sources, missing: sources.filter(s => !s.present), unmapped};
}

// ── Who calls a Data Mapper: Integration Procedures and OmniScripts ────
// files: [{type, fullName, text}] (retrieved OmniIntegrationProcedure /
// OmniScript files). A step names the mapper in its propertySetConfig JSON
// ("bundle": "<Data Mapper name>"). Returns [{type, fullName, step, stepType}].
export function referencesTo(name, files) {
  const out = [];
  const want = String(name || "");
  for (const f of files || []) {
    const text = String(f.text || "");
    const re = /<propertySetConfig>([\s\S]*?)<\/propertySetConfig>/g;
    let m;
    while ((m = re.exec(text))) {
      let cfg;
      try { cfg = JSON.parse(decodeXml(m[1])); } catch (e) { continue; }
      if (!cfg || cfg.bundle !== want) continue;
      // Tags are sorted: this element's name and type come just before / after.
      const before = text.slice(0, m.index);
      const nameM = before.match(/<name>([^<]*)<\/name>(?![\s\S]*<name>)/);
      const typeM = /<type>([^<]*)<\/type>/.exec(text.slice(m.index));
      out.push({type: f.type, fullName: f.fullName, step: nameM ? decodeXml(nameM[1]) : "", stepType: typeM ? decodeXml(typeM[1]) : ""});
    }
  }
  return out;
}

// ── CSV rows (the caller adds the formula guard) ───────────────────────
export function mappingCsvRows(m) {
  return m.rows.map(r => ({
    Kind: r.kind, Order: r.kind === "extract" ? r.seq.step : r.kind === "formula" ? r.seq.formula : m.type === "Load" ? r.seq.creation : "",
    Source: r.kind === "formula" ? r.formula : r.kind === "extract" ? `${r.inputObject}.${r.input}` : r.input,
    Target: r.kind === "formula" ? r.formulaResult : `${r.outputObject && r.outputObject !== "json" && r.kind !== "extract" ? r.outputObject + "." : ""}${r.output}`,
    Filter: filterText(r.filter), Default: r.defaultValue, "Upsert key": r.upsertKey ? "yes" : "", Disabled: r.disabled ? "yes" : "", "Global key": r.key
  }));
}

export function diffCsvRows(d) {
  return d.rows.filter(r => r.status !== "same").map(r => ({
    Result: {changed: "Changed", order: "Order differs", left: "Only left", right: "Only right", ambiguous: "Needs manual match"}[r.status] || r.status,
    Kind: r.kind, Row: r.label,
    Details: r.changes.map(c => `${c.field}: ${c.left === "" || c.left == null ? "not set" : c.left} → ${c.right === "" || c.right == null ? "not set" : c.right}`).join("; ") || r.note || ""
  }));
}

// ── One list from several sources (OmniDataTransform records, the Tooling
// API, a package's own object, the Metadata API): merged by name.
const nameKey = r => String(r.name || r.fullName || "").toLowerCase();

// Rows from the other sources that the first list doesn't have yet.
export function mergeMappers(base, extra) {
  const have = new Set(base.map(nameKey));
  const added = [];
  for (const r of extra) {
    const k = nameKey(r);
    if (!k || have.has(k)) continue;
    have.add(k);
    added.push(r);
  }
  return [...base, ...added].sort((a, b) => String(a.name).localeCompare(String(b.name)) || (b.version || 0) - (a.version || 0));
}

export const sourcesNote = counts => "Found in: " + counts.map(c => `${c.source} ${c.n != null ? c.n
  : c.error ? `(not available: ${String(c.error).replace(/\s+/g, " ").slice(0, 140)})` : "(not available)"}`).join(" · ");
