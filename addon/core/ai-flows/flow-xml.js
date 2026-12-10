// Flow metadata (JSON) → Metadata API XML (flows/<Name>.flow), for a
// validate-only deploy. The Metadata API is strict about element order
// ("Element … invalid at this location in type Flow"), so each object is
// written in the Flow schema's order:
//   - inherited fields first: processMetadataValues (every Flow base
//     element), description and name (Flow elements), then label, locationX,
//     locationY (elements drawn on the canvas, and the start);
//   - then the type's own fields in alphabetical order, as Salesforce writes them.
// The Flow itself (the root) is plain alphabetical order. Pure.
const NODE_LISTS = new Set(["actionCalls", "assignments", "collectionProcessors", "customErrors", "decisions", "loops", "recordCreates",
  "recordDeletes", "recordLookups", "recordRollbacks", "recordUpdates", "screens", "subflows", "transforms", "waits", "orchestratedStages", "steps"]);
const ELEMENT_LISTS = new Set([...NODE_LISTS, "textTemplates", "variables", "formulas", "constants", "choices", "dynamicChoiceSets", "stages", "rules",
  "outcomes", "waitEvents", "scheduledPaths"]);

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The order keys of one object are written in, given the list (or key) it sits in.
export function orderedKeys(obj, container) {
  const keys = Object.keys(obj).filter(k => obj[k] !== undefined && obj[k] !== null);
  if (container === "") return keys.sort(); // the Flow root
  const first = ["processMetadataValues"];
  if (ELEMENT_LISTS.has(container)) first.push("description", "name");
  if (NODE_LISTS.has(container) || container === "start") first.push("label", "locationX", "locationY");
  const head = first.filter(k => keys.includes(k));
  return [...head, ...keys.filter(k => !head.includes(k)).sort()];
}

function writeValue(key, v, container, indent, out) {
  if (Array.isArray(v)) { for (const item of v) writeValue(key, item, key, indent, out); return; }
  const pad = "    ".repeat(indent);
  if (v && typeof v === "object") {
    const keys = orderedKeys(v, Array.isArray(v) ? container : key);
    out.push(`${pad}<${key}>`);
    for (const k of keys) writeValue(k, v[k], key, indent + 1, out);
    out.push(`${pad}</${key}>`);
    return;
  }
  // apiVersion is a decimal in the schema: 68 → 68.0.
  const text = key === "apiVersion" && Number.isInteger(Number(v)) ? Number(v).toFixed(1) : v;
  out.push(`${pad}<${key}>${esc(text)}</${key}>`);
}

export function flowToXml(meta) {
  const out = ['<?xml version="1.0" encoding="UTF-8"?>', '<Flow xmlns="http://soap.sforce.com/2006/04/metadata">'];
  for (const k of orderedKeys(meta || {}, "")) writeValue(k, meta[k], "", 1, out);
  out.push("</Flow>", "");
  return out.join("\n");
}

// package.xml for one flow (validate-only deploy).
export function flowPackageXml(name, apiVersion) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n` +
    `    <types>\n        <members>${esc(name)}</members>\n        <name>Flow</name>\n    </types>\n    <version>${esc(apiVersion)}</version>\n</Package>\n`;
}
