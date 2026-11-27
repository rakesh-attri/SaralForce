// Kind: Permission set (object and field access, then assignments). REST:
// PermissionSet, ObjectPermissions, FieldPermissions and
// PermissionSetAssignment records; all or nothing, with Undo. Salesforce's
// access rules are checked before saving (Edit needs Read, Modify All needs
// View All…) and "Fix it" adds what a permission needs.
import {matchUsers, apiNameOf, API_NAME_RE} from "./people.js";

const str = v => (v == null ? "" : String(v));
const bool = v => v === true || /^(true|yes|1)$/i.test(str(v));
export const OBJECT_PERMS = ["read", "create", "edit", "delete", "viewAll", "modifyAll"];
const PERM_LABEL = {read: "Read", create: "Create", edit: "Edit", delete: "Delete", viewAll: "View All", modifyAll: "Modify All"};
// What each permission needs (Salesforce refuses the save otherwise).
const NEEDS = {create: ["read"], edit: ["read"], delete: ["read", "edit"], viewAll: ["read"], modifyAll: ["read", "edit", "delete", "viewAll"]};

export function normalizePermSetSpec(spec) {
  const s = spec || {};
  const label = str(s.label || s.name).trim();
  return {
    label,
    name: str(s.name && s.label ? s.name : apiNameOf(label, 80)).trim(),
    description: str(s.description).trim(),
    objects: (Array.isArray(s.objects) ? s.objects : []).filter(Boolean).map(o => {
      const out = {object: str(o.object || o.name).trim()};
      for (const p of OBJECT_PERMS) out[p] = bool(o[p]);
      return out;
    }).filter(o => o.object),
    fields: (Array.isArray(s.fields) ? s.fields : []).filter(Boolean).map(f => ({field: str(f.field || f.name).trim(), read: bool(f.read) || bool(f.edit), edit: bool(f.edit)}))
      .filter(f => f.field),
    assignTo: (Array.isArray(s.assignTo) ? s.assignTo : s.assignTo ? [s.assignTo] : []).map(str).map(x => x.trim()).filter(Boolean)
  };
}

// Everything a set of object permissions needs, added.
export function withNeeds(o) {
  const out = {...o};
  let changed = true;
  while (changed) {
    changed = false;
    for (const [p, needs] of Object.entries(NEEDS)) {
      if (out[p]) for (const n of needs) if (!out[n]) { out[n] = true; changed = true; }
    }
  }
  return out;
}

export const permissionSetKind = {
  id: "permissionSet",
  label: "Permission set",
  noun: "permission set",
  icon: "🔐",
  area: "Access",
  saving: "preview",
  examples: ["A permission set that lets support agents read and edit cases, assigned to Priya Nair",
    "Read-only access to Invoices for the finance team"],
  keywords: ["permission set", "permissionset", "give access", "grant access", "access to", "read only access", "edit access", "assign permission"],
  related: [{kind: "group", label: "A public group for these users"}],
  questions: [
    {id: "level", text: "How much access?", default: "edit",
      options: [{value: "read", label: "Read only"}, {value: "edit", label: "Read, create and edit"}, {value: "full", label: "Also delete"}]}
  ],

  prompt(ctx) {
    const c = ctx || {};
    const fieldLines = Object.entries(c.fieldsByObject || {}).map(([o, fs]) => `${o}: ${fs.map(f => f.name).join(", ")}`).join("\n");
    return [
      "Kind: permissionSet. Spec schema:",
      "{\"label\": string (max 80), \"name\": API name, \"description\": string,",
      " \"objects\": [{\"object\": API name, \"read\", \"create\", \"edit\", \"delete\", \"viewAll\", \"modifyAll\": true|false}],",
      " \"fields\": [{\"field\": \"Object.Field\", \"read\": true, \"edit\": true|false}] (custom and optional standard fields only),",
      " \"assignTo\": [user names exactly as the user wrote them]}",
      "Grant only what the request asks for. Edit needs Read; Delete needs Edit; View All / Modify All only when asked.",
      c.objects && c.objects.length ? `Objects that match (API name | label): ${c.objects.map(o => `${o.name} | ${o.label}`).join("; ")}.` : "",
      fieldLines ? `Fields that can get field access:\n${fieldLines}` : "",
      c.existing && c.existing.length ? `Permission set API names already used: ${c.existing.slice(0, 60).join(", ")}.` : ""
    ].filter(Boolean).join("\n");
  },

  // The objects the spec names decide which fields are loaded.
  contextKey(spec) {
    const objs = normalizePermSetSpec(spec).objects.map(o => o.object).sort();
    return objs.length ? "perm:" + objs.join(",") : "";
  },
  normalize: normalizePermSetSpec,

  validate(rawSpec, ctx) {
    const spec = normalizePermSetSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    if (!spec.label) errors.push("The permission set needs a label.");
    if (spec.label.length > 80) errors.push("Permission set labels are at most 80 characters.");
    if (!API_NAME_RE.test(spec.name)) errors.push(`API name "${spec.name}" must start with a letter and use only letters, numbers and single underscores.`);
    if ((c.existing || []).some(n => n.toLowerCase() === spec.name.toLowerCase())) errors.push(`A permission set named "${spec.name}" already exists.`);
    if (!spec.objects.length && !spec.fields.length) errors.push("Give access to at least one object or field.");
    const knownObjects = c.allObjects || [];
    for (const o of spec.objects) {
      if (knownObjects.length && !knownObjects.some(x => x.name === o.object)) { errors.push(`No object "${o.object}".`); continue; }
      if (!OBJECT_PERMS.some(p => o[p])) errors.push(`${o.object}: no permission is turned on.`);
      for (const [p, needs] of Object.entries(NEEDS)) {
        if (o[p]) for (const n of needs) if (!o[n]) errors.push(`${o.object}: ${PERM_LABEL[p]} needs ${PERM_LABEL[n]}.`);
      }
      if (o.modifyAll || o.viewAll) warnings.push(`${o.object}: ${o.modifyAll ? "Modify All" : "View All"} gives access to every record, whoever owns it.`);
    }
    const fieldsByObject = c.fieldsByObject || {};
    for (const f of spec.fields) {
      const [obj, name] = f.field.split(".");
      if (!obj || !name) { errors.push(`Field "${f.field}" must be written Object.Field.`); continue; }
      const list = fieldsByObject[obj];
      if (list && !list.some(x => x.name === name)) errors.push(`Field "${f.field}" can't get field access (it doesn't exist or is always visible).`);
      if (f.edit && list && list.some(x => x.name === name && x.readOnly)) errors.push(`Field "${f.field}" can't be edited (formula or system field).`);
      if (!spec.objects.some(o => o.object === obj && o.read)) warnings.push(`Field access on ${f.field} only shows once users can also read ${obj}.`);
    }
    if (spec.assignTo.length) {
      const m = matchUsers(c.users || [], spec.assignTo);
      errors.push(...m.errors);
    }
    return {spec, errors, warnings};
  },

  autoFix(rawSpec, ctx, problem) {
    const s = normalizePermSetSpec(rawSpec);
    const p = str(problem);
    let m;
    if (/needs (Read|Edit|Delete|View All)\.$/.test(p) || / no permission is turned on/.test(p)) {
      return {spec: {...s, objects: s.objects.map(o => (OBJECT_PERMS.some(x => o[x]) ? withNeeds(o) : {...o, read: true}))}, note: "Added the permissions they need (for example Read for Edit)."};
    }
    if ((m = /^No object "([^"]+)"/.exec(p))) return {spec: {...s, objects: s.objects.filter(o => o.object !== m[1])}, note: `Left out ${m[1]}.`};
    if ((m = /^Field "([^"]+)" can't get field access/.exec(p)) || (m = /^Field "([^"]+)" must be written/.exec(p))) {
      return {spec: {...s, fields: s.fields.filter(f => f.field !== m[1])}, note: `Left out ${m[1]}.`};
    }
    if ((m = /^Field "([^"]+)" can't be edited/.exec(p))) return {spec: {...s, fields: s.fields.map(f => (f.field === m[1] ? {...f, edit: false} : f))}, note: `${m[1]} is read only.`};
    if ((m = /^No active user "([^"]+)"/.exec(p))) return {spec: {...s, assignTo: s.assignTo.filter(x => x !== m[1])}, note: `Not assigned to "${m[1]}" (no such active user).`};
    if (/already exists\.$/.test(p) || /^API name/.test(p)) {
      const taken = new Set(((ctx && ctx.existing) || []).map(n => n.toLowerCase()));
      const base = apiNameOf(s.label || s.name, 76) || "Permission_Set";
      let name = base;
      for (let i = 2; taken.has(name.toLowerCase()) && i < 50; i++) name = `${base}_${i}`;
      return {spec: {...s, name}, note: `API name set to ${name}.`};
    }
    if (/labels are at most 80/.test(p)) return {spec: {...s, label: s.label.slice(0, 80).trim()}, note: "Shortened the label."};
    return null;
  },

  summary(spec, ctx) {
    const s = normalizePermSetSpec(spec);
    const users = (ctx && ctx.users) || [];
    const lines = [`A permission set "${s.label}" (${s.name}).`];
    for (const o of s.objects) lines.push(`${o.object}: ${OBJECT_PERMS.filter(p => o[p]).map(p => PERM_LABEL[p]).join(", ") || "nothing"}.`);
    if (s.fields.length) lines.push(`Fields: ${s.fields.map(f => `${f.field} (${f.edit ? "edit" : "read"})`).join(", ")}.`);
    if (s.assignTo.length) {
      const m = matchUsers(users, s.assignTo);
      lines.push(`Assigned to ${m.found.length ? m.found.map(u => u.name).join(", ") : s.assignTo.join(", ")}.`);
    } else lines.push("Not assigned to anyone yet.");
    return lines;
  }
};
