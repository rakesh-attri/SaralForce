// Import by a related record's external Id: a lookup is filled from a value the
// file already has ("ACME-1") instead of the parent's Salesforce Id. Salesforce
// finds the parent itself, so nothing is looked up or guessed here. Pure.
//
// A mapping target is written the way Bulk API 2.0 heads such a column:
//   Account.External_Id__c          RelationshipName.Field
//   Lead:Who.External_Id__c         ObjectType:RelationshipName.Field, when the
//                                   lookup can point at more than one object

const KEY = /^(?:([A-Za-z]\w*):)?([A-Za-z]\w*)\.([A-Za-z]\w*)$/;
const same = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();

export function parseRelatedKey(key) {
  const m = KEY.exec(String(key || "").trim());
  return m ? {parent: m[1] || "", relationship: m[2], field: m[3]} : null;
}

export const isRelatedKey = key => !!parseRelatedKey(key);

// Lookups of the object that can be filled this way.
export function isLookup(f) {
  return !!f && String(f.type).toLowerCase() === "reference" && !!f.relationshipName && (f.referenceTo || []).length > 0;
}

export const relatedKey = (lookup, parent, field) =>
  `${lookup.referenceTo.length > 1 ? parent + ":" : ""}${lookup.relationshipName}.${field}`;

// Fields of the parent Salesforce can find a record by.
export const matchFields = parentFields =>
  (parentFields || []).filter(f => f && f.name !== "Id" && (f.externalId || f.idLookup));

// Which lookup and parent object a key means: {lookup, parent, field} or
// {problem}. A key without its object type is accepted while only one is possible.
export function resolveRelatedKey(key, fields) {
  const k = parseRelatedKey(key);
  if (!k) return {problem: `"${key}" is not a related field`};
  const lookup = (fields || []).find(f => isLookup(f) && same(f.relationshipName, k.relationship));
  if (!lookup) return {problem: `This object has no lookup named "${k.relationship}"`};
  if (k.parent) {
    const parent = lookup.referenceTo.find(p => same(p, k.parent));
    return parent ? {lookup, parent, field: k.field} : {problem: `${lookup.name} cannot point at ${k.parent}`};
  }
  if (lookup.referenceTo.length > 1) {
    return {problem: `${lookup.name} can point at ${lookup.referenceTo.slice(0, 4).join(", ")}. Write the object first, e.g. ${lookup.referenceTo[0]}:${lookup.relationshipName}.${k.field}`};
  }
  return {lookup, parent: lookup.referenceTo[0], field: k.field};
}

// The related field as one more field of the object, so mapping, validation
// and sending treat it like the others. {field} or {problem}.
export function relatedField({lookup, parent, field}, parentFields) {
  const f = (parentFields || []).find(x => same(x.name, field));
  if (!f) return {problem: `${parent} has no field "${field}"`};
  if (!matchFields([f]).length) return {problem: `${parent}.${f.name} is not an external Id, so Salesforce can't find records by it`};
  return {field: {
    name: relatedKey(lookup, parent, f.name), label: `${lookup.label || lookup.name}, by ${f.label || f.name}`, type: f.type,
    custom: !!f.custom, calculated: false, nillable: true, picklistValues: [],
    createable: lookup.createable !== false, updateable: lookup.updateable !== false, defaultedOnCreate: !!lookup.defaultedOnCreate,
    externalId: false, idLookup: false,
    related: {lookup: lookup.name, relationship: lookup.relationshipName, field: f.name, parent, typed: lookup.referenceTo.length > 1,
      required: lookup.nillable === false && lookup.createable !== false && !lookup.defaultedOnCreate}
  }};
}

// Columns that may still map themselves (a header such as Account.ERP_Id__c).
// pending: set by loading a file, and over once they were mapped or the user
// had their say. So a column the user cleared is never mapped again.
export const selfMapping = (headers, fieldMap, pending) => (pending ? (headers || []).filter(c => isRelatedKey(c) && !(fieldMap || {})[c]) : []);

// {key: related} of the related targets in use, for expandRelated.
export function relatedTargets(targets, fields) {
  const out = {};
  for (const f of fields || []) if (f && f.related && (targets || []).includes(f.name)) out[f.name] = f.related;
  return out;
}

// REST wants the parent nested under the relationship name:
// {"Account.Ext__c": "A1"} → {Account: {Ext__c: "A1"}}. The object type is
// added only where the lookup can point at several.
export function expandRelated(body, related) {
  if (!related || !Object.keys(related).length) return Object.assign({}, body);
  const out = {};
  for (const [k, v] of Object.entries(body)) {
    const r = related[k];
    if (!r) out[k] = v;
    else out[r.relationship] = Object.assign(r.typed ? {attributes: {type: r.parent}} : {}, {[r.field]: v});
  }
  return out;
}
