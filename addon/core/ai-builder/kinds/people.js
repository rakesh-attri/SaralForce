// Who a request names ("assign it to Priya", "add rakesh@acme.com"), found
// among the org's active users here in the browser. User lists never go to
// the AI: it writes the names as the user typed them, and they are matched
// locally by full name, username, alias or email.
const str = v => (v == null ? "" : String(v));
const low = v => str(v).trim().toLowerCase();

// {user} when exactly one active user matches, else {error}.
export function matchUser(users, name) {
  const want = low(name);
  if (!want) return {error: "An empty user name."};
  const list = users || [];
  const exact = list.filter(u => [u.username, u.email, u.alias, u.name].some(v => low(v) === want));
  if (exact.length === 1) return {user: exact[0]};
  if (exact.length > 1) return {error: `"${name}" matches ${exact.length} users; use the username.`};
  // "Priya" for "Priya Nair": a first or last name on its own.
  const part = list.filter(u => low(u.name).split(/\s+/).includes(want));
  if (part.length === 1) return {user: part[0]};
  if (part.length > 1) return {error: `"${name}" matches ${part.length} users; use the full name or username.`};
  return {error: `No active user "${name}".`};
}

// Every name resolved, or the problems (one line each).
export function matchUsers(users, names) {
  const found = [];
  const errors = [];
  for (const n of names || []) {
    const m = matchUser(users, n);
    if (m.user) { if (!found.some(u => u.id === m.user.id)) found.push(m.user); }
    else errors.push(m.error);
  }
  return {found, errors};
}

// A Salesforce API name from a label: letters, numbers, single underscores.
export const apiNameOf = (label, max = 40) => str(label).trim().replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
  .replace(/_+/g, "_").replace(/^(\d)/, "X$1").slice(0, max).replace(/_+$/, "");
export const API_NAME_RE = /^[A-Za-z](?!.*__)[A-Za-z0-9_]*[A-Za-z0-9]$|^[A-Za-z]$/;
