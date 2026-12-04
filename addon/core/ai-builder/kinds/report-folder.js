// Kind: Report (or dashboard) folder and who it is shared with (Folders
// REST: /folders and /folders/{id}/shares). Context = roles, public groups
// and the folders that already exist (names only).

export const SHARE_TYPES = ["role", "roleAndSubordinates", "group", "user"];
export const ACCESS_TYPES = ["view", "edit", "manage"];

const str = v => (v == null ? "" : String(v));
export const folderApiName = label => str(label).trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
  .replace(/^(\d)/, "F_$1").slice(0, 80) || "";

export function normalizeFolderSpec(spec) {
  const s = spec || {};
  const label = str(s.label || s.name).trim();
  return {
    label,
    name: str(s.name && s.label ? s.name : folderApiName(label)).trim(),
    type: s.type === "dashboard" ? "dashboard" : "report",
    shares: (Array.isArray(s.shares) ? s.shares : []).map(x => ({
      shareType: str(x && x.shareType) || "role",
      target: str(x && (x.target || x.name)).trim(),
      accessType: str(x && x.accessType).toLowerCase() || "view"
    })).filter(x => x.target)
  };
}

// The share target as a record: role / group by name or developer name.
export function findShareTarget(share, ctx) {
  const c = ctx || {};
  const t = share.target.toLowerCase();
  const pool = /^role/.test(share.shareType) ? c.roles : share.shareType === "group" ? c.groups : c.users;
  return (pool || []).find(r => [r.name, r.devName, r.id].some(v => str(v).toLowerCase() === t)) || null;
}

export const reportFolderKind = {
  id: "reportFolder",
  label: "Report folder & sharing",
  noun: "report folder",
  icon: "🗂️",
  area: "Reports",
  saving: "preview",
  examples: ["A Sales Reps report folder shared with the Sales Rep role", "Share a dashboards folder with the Leadership group"],
  keywords: ["folder", "share", "sharing", "shared with", "give access"],
  related: [{kind: "report", label: "A report in this folder"}, {kind: "dashboard", label: "A dashboard in this folder"}],
  questions: [
    {id: "audience", text: "Who should see the folder?", default: "role",
      options: [{value: "role", label: "A role"}, {value: "roleAndSubordinates", label: "A role and the roles below it"}, {value: "group", label: "A public group"}]},
    {id: "access", text: "What can they do?", default: "view",
      options: [{value: "view", label: "View"}, {value: "edit", label: "Edit"}, {value: "manage", label: "Manage"}]}
  ],

  prompt(ctx) {
    const c = ctx || {};
    return [
      "Kind: reportFolder. Spec schema:",
      "{\"label\": string, \"name\": API name (letters, numbers, underscores), \"type\": \"report\"|\"dashboard\",",
      " \"shares\": [{\"shareType\": \"role\"|\"roleAndSubordinates\"|\"group\"|\"user\", \"target\": role or group name, \"accessType\": \"view\"|\"edit\"|\"manage\"}]}",
      `Roles: ${(c.roles || []).map(r => r.name).join(", ") || "none"}.`,
      `Public groups: ${(c.groups || []).map(g => g.name).join(", ") || "none"}.`,
      `Folders that already exist (don't reuse the name): ${(c.folders || []).map(f => f.label).join(", ") || "none"}.`
    ].join("\n");
  },

  contextKey() { return "folders"; },
  normalize: normalizeFolderSpec,

  validate(rawSpec, ctx) {
    const spec = normalizeFolderSpec(rawSpec);
    const c = ctx || {};
    const errors = [];
    const warnings = [];
    if (!spec.label) errors.push("The folder needs a label.");
    if (spec.label.length > 40) errors.push("Folder labels are at most 40 characters.");
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(spec.name) || /__/.test(spec.name) || /_$/.test(spec.name)) {
      errors.push(`Folder API name "${spec.name}" must start with a letter and use only letters, numbers and single underscores.`);
    }
    if ((c.folders || []).some(f => str(f.name).toLowerCase() === spec.name.toLowerCase() && (!f.type || f.type === spec.type))) {
      errors.push(`A ${spec.type} folder named "${spec.name}" already exists.`);
    }
    spec.shares.forEach((s, i) => {
      if (!SHARE_TYPES.includes(s.shareType)) errors.push(`Share ${i + 1}: type "${s.shareType}" must be one of ${SHARE_TYPES.join(", ")}.`);
      if (!ACCESS_TYPES.includes(s.accessType)) errors.push(`Share ${i + 1}: access "${s.accessType}" must be view, edit or manage.`);
      if (SHARE_TYPES.includes(s.shareType) && (c.roles || c.groups) && !findShareTarget(s, c)) {
        errors.push(`Share ${i + 1}: no ${s.shareType === "group" ? "public group" : s.shareType === "user" ? "user" : "role"} called "${s.target}".`);
      }
    });
    if (!spec.shares.length) warnings.push("Not shared with anyone yet: only you and admins see it.");
    return {spec, errors, warnings};
  },

  summary(spec, ctx) {
    const s = normalizeFolderSpec(spec);
    const who = s.shares.map(x => `${x.shareType === "group" ? "group" : x.shareType === "roleAndSubordinates" ? "role (and below)" : x.shareType} ${x.target} (${x.accessType})`);
    return [
      `A ${s.type} folder "${s.label}" (${s.name}).`,
      who.length ? `Shared with ${who.join(", ")}.` : "Not shared with anyone yet."
    ];
  }
};
