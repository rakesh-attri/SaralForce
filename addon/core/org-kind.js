// What kind of org this is, from its Organization record. Developer Edition
// orgs also have IsSandbox = false, but are not production. Pure, unit-tested.
export const ORG_KIND_FIELDS = "IsSandbox, OrganizationType, TrialExpirationDate";
export const ORG_KIND_LABEL = {production: "Production", sandbox: "Sandbox", developer: "Developer org", trial: "Trial org"};

// Should changes be treated as live? A trial end date doesn't prove that nobody
// works in the org (companies have it on orgs they use), and not knowing ("")
// proves nothing either: both count. Only a sandbox or Developer Edition doesn't.
export const isLive = kind => kind !== "sandbox" && kind !== "developer";

// → "production" | "sandbox" | "developer" | "trial", or "" when the record
// does not say. See isLive for what that means.
export function orgKindOf(org, now = Date.now()) {
  if (!org || typeof org.IsSandbox !== "boolean") return "";
  if (org.IsSandbox) return "sandbox";
  if (/developer edition/i.test(org.OrganizationType || "")) return "developer";
  // A date in the past: the trial was bought and the field was left behind.
  const ends = org.TrialExpirationDate ? Date.parse(String(org.TrialExpirationDate).replace(/\+0000$/, "Z")) : NaN;
  return ends > now ? "trial" : "production";
}
