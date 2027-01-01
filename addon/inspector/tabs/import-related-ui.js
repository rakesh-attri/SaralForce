// "Find by" in the Import field mapping: fill a lookup from the parent's
// external Id instead of its Salesforce Id. The logic is in
// shared/import-related.js.
import {ffDescribeObject} from "../shared/describe.js";
import {isLookup, isRelatedKey, matchFields, relatedField, relatedKey, resolveRelatedKey} from "../shared/import-related.js";

const h = React.createElement;
const MAX_PARENTS = 8; // an Activity can point at dozens of objects

// Checks the related targets of a mapping against their parent objects.
// Returns {fields, problems: {key: text}, renamed: {key: name as Salesforce writes it}}.
export async function loadRelated(keys, objectFields) {
  const out = {fields: [], problems: {}, renamed: {}};
  for (const key of new Set(keys.filter(isRelatedKey))) {
    const target = resolveRelatedKey(key, objectFields);
    let r = target;
    if (!target.problem) {
      try { r = relatedField(target, (await ffDescribeObject(target.parent)).fields); }
      catch (e) { r = {problem: `${target.parent} could not be read: ${e.message}`}; }
    }
    if (r.problem) { out.problems[key] = r.problem; continue; }
    if (r.field.name !== key) out.renamed[key] = r.field.name;
    if (!out.fields.some(f => f.name === r.field.name)) out.fields.push(r.field);
  }
  return out;
}

// The lookup a mapped target sets, or null.
export function lookupOf(target, objectFields) {
  if (isRelatedKey(target)) return resolveRelatedKey(target, objectFields).lookup || null;
  const f = objectFields.find(x => x.name === target);
  return isLookup(f) ? f : null;
}

export function MatchBy({lookup, column, value, onChange}) {
  const [parents, setParents] = React.useState(null);
  React.useEffect(() => {
    let stale = false;
    setParents(null);
    Promise.all(lookup.referenceTo.slice(0, MAX_PARENTS).map(parent => ffDescribeObject(parent)
      .then(d => ({parent, fields: matchFields(d.fields)}), () => ({parent, fields: []}))))
      .then(list => { if (!stale) setParents(list.filter(p => p.fields.length)); });
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookup.name, lookup.referenceTo.join()]);
  const options = (parents || []).flatMap(p => p.fields.map(f => ({
    key: relatedKey(lookup, p.parent, f.name), label: `${p.parent}: ${f.label || f.name} (${f.name})`
  })));
  // Typed by hand and still being checked: keep it selected.
  if (isRelatedKey(value) && !options.some(o => o.key === value)) options.unshift({key: value, label: value});
  if (!options.length) return null;
  return h("label", {className: "dm-match", title: "What the values in this column are. With an external Id, Salesforce finds the parent record itself."},
    h("span", null, "Find by"),
    h("select", {value, "aria-label": `Find the ${lookup.label || lookup.name} of column ${column} by`, onChange: e => onChange(e.target.value)},
      h("option", {value: lookup.name}, "Salesforce Id"),
      options.map(o => h("option", {key: o.key, value: o.key}, o.label))));
}
