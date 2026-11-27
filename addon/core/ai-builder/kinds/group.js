// Kind: Public group or queue. REST: Group (Type Regular or Queue),
// GroupMember for users and groups, QueueSobject for the objects a queue
// holds. All or nothing, with Undo (deleting the group removes its members).
import {matchUsers, apiNameOf, API_NAME_RE} from "./people.js";

const str = v => (v == null ? "" : String(v));
const list = v => (Array.isArray(v) ? v : v ? [v] : []).map(str).map(x => x.trim()).filter(Boolean);

export function normalizeGroupSpec(spec) {
  const s = spec || {};
  const type = /queue/i.test(str(s.type)) ? "Queue" : "Regular";
  const label = str(s.label || s.name).trim();
  return {
    type,
    label,
    name: str(s.name && s.label ? s.name : apiNameOf(label, 80)).trim(),
    members: list(s.members || s.users),
    groups: list(s.groups),
    objects: type === "Queue" ? list(s.objects || s.queueObjects) : [],
    email: type === "Queue" ? str(s.email).trim() : ""
  };
}

export const groupKind = {
  id: "group",
  label: "Public group or queue",
  noun: "group",
  nounFor: spec => (normalizeGroupSpec(spec).type === "Queue" ? "queue" : "public group"),
  icon: "👥",
  area: "Access",
  saving: "preview",
  examples: ["A queue called Tier 2 Support for cases, with Priya Nair and Anita Desai",
    "A public group Sales Leaders with Rakesh Sharma and Vikram Rao"],
  keywords: ["public group", "group of users", "queue", "create a group", "new group", "team group"],
  related: [{kind: "listView", label: "A list view of this queue's records"}, {kind: "permissionSet", label: "A permission set for these users"}],
  questions: [],

  prompt(ctx) {
    const c = ctx || {};
    return [
      "Kind: group. Spec schema:",
      "{\"type\": \"Regular\" (public group) | \"Queue\", \"label\": string (max 40), \"name\": API name,",
      " \"members\": [user names exactly as the user wrote them], \"groups\": [public group API names to nest],",
      " \"objects\": [object API names the queue holds] (Queue only), \"email\": \"\" (Queue only, optional)}",
      c.queueObjects && c.queueObjects.length ? `Objects a queue can hold: ${c.queueObjects.slice(0, 40).join(", ")}.` : "",
      c.groups && c.groups.length ? `Public groups (API names): ${c.groups.map(g => g.devName).slice(0, 60).join(", ")}.` : "",
      c.existing && c.existing.length ? `Group and queue API names already used: ${c.existing.slice(0, 60).join(", ")}.` : ""
    ].filter(Boolean).join("\n");
  },

  contextKey() { return ""; },
  normalize: normalizeGroupSpec,

  validate(rawSpec, ctx) {
    const spec = normalizeGroupSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    const what = spec.type === "Queue" ? "queue" : "group";
    if (!spec.label) errors.push(`The ${what} needs a label.`);
    if (spec.label.length > 40) errors.push(`${spec.type === "Queue" ? "Queue" : "Group"} labels are at most 40 characters.`);
    if (!API_NAME_RE.test(spec.name) || spec.name.length > 80) errors.push(`API name "${spec.name}" must start with a letter and use only letters, numbers and single underscores.`);
    if ((c.existing || []).some(n => n.toLowerCase() === spec.name.toLowerCase())) errors.push(`A group or queue named "${spec.name}" already exists.`);
    if (spec.type === "Queue") {
      if (!spec.objects.length) errors.push("A queue needs at least one object it holds (for example Case).");
      spec.objects.filter(o => c.queueObjects && c.queueObjects.length && !c.queueObjects.includes(o))
        .forEach(o => errors.push(`A queue can't hold ${o}.`));
      if (spec.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(spec.email)) errors.push(`"${spec.email}" is not an email address.`);
    }
    const m = matchUsers(c.users || [], spec.members);
    errors.push(...m.errors);
    spec.groups.filter(g => c.groups && !c.groups.some(x => x.devName === g)).forEach(g => errors.push(`No public group "${g}".`));
    if (!spec.members.length && !spec.groups.length) warnings.push(`The ${what} starts empty; add members later in Setup.`);
    return {spec, errors, warnings};
  },

  autoFix(rawSpec, ctx, problem) {
    const s = normalizeGroupSpec(rawSpec);
    const p = str(problem);
    let m;
    if ((m = /^No active user "([^"]+)"/.exec(p))) return {spec: {...s, members: s.members.filter(x => x !== m[1])}, note: `Left out "${m[1]}" (no such active user).`};
    if ((m = /^No public group "([^"]+)"/.exec(p))) return {spec: {...s, groups: s.groups.filter(x => x !== m[1])}, note: `Left out the group ${m[1]}.`};
    if ((m = /^A queue can't hold (\S+)\.$/.exec(p))) return {spec: {...s, objects: s.objects.filter(x => x !== m[1])}, note: `Left out ${m[1]}.`};
    if (/needs at least one object/.test(p)) return {spec: {...s, objects: ["Case"]}, note: "The queue holds Cases."};
    if (/labels are at most 40/.test(p)) return {spec: {...s, label: s.label.slice(0, 40).trim()}, note: "Shortened the label."};
    if (/already exists\.$/.test(p) || /^API name/.test(p)) {
      const taken = new Set(((ctx && ctx.existing) || []).map(n => n.toLowerCase()));
      const base = apiNameOf(s.label || s.name, 76) || "Group";
      let name = base;
      for (let i = 2; taken.has(name.toLowerCase()) && i < 50; i++) name = `${base}_${i}`;
      return {spec: {...s, name}, note: `API name set to ${name}.`};
    }
    if (/is not an email address/.test(p)) return {spec: {...s, email: ""}, note: "Removed the queue email."};
    return null;
  },

  summary(spec, ctx) {
    const s = normalizeGroupSpec(spec);
    const m = matchUsers((ctx && ctx.users) || [], s.members);
    const lines = [s.type === "Queue" ? `A queue "${s.label}" (${s.name}) for ${s.objects.join(", ") || "no objects yet"}.` : `A public group "${s.label}" (${s.name}).`];
    const who = [...(m.found.length ? m.found.map(u => u.name) : s.members), ...s.groups.map(g => `group ${g}`)];
    lines.push(who.length ? `Members: ${who.join(", ")}.` : "No members yet.");
    if (s.email) lines.push(`Queue email: ${s.email}.`);
    return lines;
  }
};
