// What kind of org this is, from its Organization record. Developer Edition
// and trial orgs also have IsSandbox = false, but nobody's business runs in
// them, so they are never called production. Pure, unit-tested.
export const ORG_KIND_FIELDS = "IsSandbox, OrganizationType, TrialExpirationDate";
export const ORG_KIND_LABEL = {production: "Production", sandbox: "Sandbox", developer: "Developer org", trial: "Trial org"};

// → "production" | "sandbox" | "developer" | "trial", or "" when the record
// does not say (callers then treat it like production).
export function orgKindOf(org, now = Date.now()) {
  if (!org || typeof org.IsSandbox !== "boolean") return "";
  if (org.IsSandbox) return "sandbox";
  if (/developer edition/i.test(org.OrganizationType || "")) return "developer";
  // A date in the past: the trial was bought and the field was left behind.
  const ends = org.TrialExpirationDate ? Date.parse(String(org.TrialExpirationDate).replace(/\+0000$/, "Z")) : NaN;
  return ends > now ? "trial" : "production";
}
