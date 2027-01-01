// Command palette (Ctrl+K): what can be jumped to, and which entries fit what
// was typed. Pure; ui/command-palette.js shows it.
//
// An entry: {id, group, icon, label, sub?, keywords?, go}. go says where to:
//   {tab, session: [[scope, key, value]…]}  an Inspector tool
//   {builder: "object" | "ai" | "flows"}    the AI builders
//   {url: "/lightning/…"}                   a page of this org, in a new tab
//   {options: ""}                           SaralForce's Settings
import {isSfId} from "./sf-id.js";

// Opens an object or record in the Records tool. The popup of the record looked
// at before is closed: it would cover the new one, and its fields are editable.
const inRecords = target => ({tab: "records", session: [["records", "detail", null], ["records", "openRecord", target]]});

const TOOL_WORDS = {
  records: "record inspector fields values view all data", soql: "query select workbench", apex: "anonymous execute code", export: "download csv excel bulk data loader",
  import: "csv load insert update upsert delete data loader undo", api: "rest request endpoint", logs: "debug log trace errors", users: "login as freeze reset password permission",
  coverage: "tests run apex 75%", access: "profiles permission sets compare sharing approvals", metadata: "apex triggers lwc flows code package.xml",
  org: "limits storage license edition audit", apptabs: "app navigation tabs lightning app", release: "compare deploy sandbox rollback release git"
};
const META_KINDS = [
  ["apex", "Apex classes", "code"], ["triggers", "Apex triggers", "code"], ["pages", "Visualforce pages", ""], ["lwc", "Lightning web components", "lwc javascript"],
  ["aura", "Aura components", ""], ["flows", "Flows and Flow Scanner", "flow scan check problems loops fault automation process builder"], ["rules", "Validation rules", "formula error"],
  ["cmdt", "Custom metadata types", "mdt records configuration"], ["agents", "Agents", "agentforce agent subagent topic action ai"], ["schema", "Schema", "fields data quality where used er diagram"], ["guide", "Org Handbook", "documentation guide"]
];

// tabs: the Inspector's tab registry.
export function toolEntries(tabs) {
  const has = id => tabs.some(t => t.id === id);
  return [
    ...tabs.map(t => ({id: "tool:" + t.id, group: "Tools", icon: /^[<>/\w]+$/.test(t.icon) ? "🧪" : t.icon, label: t.label, keywords: TOOL_WORDS[t.id] || "", go: {tab: t.id, session: []}})),
    ...(has("metadata") ? META_KINDS.map(([id, label, words]) => ({id: "meta:" + id, group: "Tools", icon: "🧩", label, sub: "Metadata", keywords: words,
      go: {tab: "metadata", session: [["metadata", "kind", id]]}})) : []),
    {id: "builder:object", group: "Tools", icon: "🧱", label: "AI Object Builder", keywords: "custom object fields create new", go: {builder: "object"}},
    {id: "builder:ai", group: "Tools", icon: "✨", label: "AI Admin", keywords: "report dashboard list view", go: {builder: "ai"}},
    {id: "builder:flows", group: "Tools", icon: "⚡", label: "AI Flows", keywords: "automation build flow", go: {builder: "flows"}},
    {id: "options", group: "Tools", icon: "⚙️", label: "SaralForce Settings", keywords: "options ai provider api key github", go: {options: ""}}
  ];
}

const setup = (page, label, keywords = "") => ({id: "setup:" + page, group: "Setup", icon: "🔧", label, sub: "Setup ↗", keywords, go: {url: `/lightning/setup/${page}/home`}});
export const SETUP_ENTRIES = [
  setup("SetupOneHome", "Setup Home"), setup("ObjectManager", "Object Manager", "objects fields layouts"),
  setup("ManageUsers", "Users", "people"), setup("EnhancedProfiles", "Profiles"), setup("PermSets", "Permission Sets"), setup("PermSetGroups", "Permission Set Groups"),
  setup("Roles", "Roles", "role hierarchy"), setup("PublicGroups", "Public Groups"), setup("Queues", "Queues"), setup("OrgLoginHistory", "Login History"),
  setup("SecuritySharing", "Sharing Settings", "org wide defaults owd rules"), setup("SecuritySession", "Session Settings", "timeout"), setup("SecurityPolicies", "Password Policies"),
  setup("NetworkAccess", "Network Access", "trusted ip ranges"), setup("SecurityEvents", "View Setup Audit Trail", "history who changed"), setup("HealthCheck", "Health Check", "security"),
  setup("SingleSignOn", "Single Sign-On Settings", "sso saml"), setup("OrgDomain", "My Domain"), setup("NamedCredential", "Named Credentials", "external integration"),
  setup("SecurityRemoteProxy", "Remote Site Settings", "callout"), setup("SecurityCspTrustedSite", "Trusted URLs", "csp"), setup("ConnectedApplication", "Manage Connected Apps", "oauth"),
  setup("ManageExternalClientApplication", "External Client App Manager", "oauth connected"), setup("NavigationMenus", "App Manager", "lightning apps connected app new"),
  setup("Flows", "Flows", "automation flow builder"), setup("Pausedflows", "Paused and Failed Flow Interviews"), setup("WorkflowSettings", "Process Automation Settings", "flow error email"),
  setup("ApprovalProcesses", "Approval Processes"), setup("ApexClasses", "Apex Classes"), setup("ApexTriggers", "Apex Triggers"), setup("AsyncApexJobs", "Apex Jobs", "batch queueable"),
  setup("ScheduledJobs", "Scheduled Jobs", "cron"), setup("ApexDebugLogs", "Debug Logs", "trace flags"), setup("LightningComponentBundles", "Lightning Components"), setup("ApexPages", "Visualforce Pages"),
  setup("StaticResources", "Static Resources"), setup("ExternalStrings", "Custom Labels", "translation"), setup("CustomMetadata", "Custom Metadata Types", "mdt"), setup("CustomSettings", "Custom Settings"),
  setup("CustomTabs", "Tabs"), setup("FlexiPageList", "Lightning App Builder", "pages"), setup("Picklists", "Picklist Value Sets", "global"), setup("DuplicateRules", "Duplicate Rules"), setup("MatchingRules", "Matching Rules"),
  setup("DeployStatus", "Deployment Status"), setup("DeploymentSettings", "Deployment Settings"), setup("OutboundChangeSet", "Outbound Change Sets"), setup("InboundChangeSet", "Inbound Change Sets"),
  setup("ImportedPackage", "Installed Packages", "managed appexchange"), setup("DataManagementCreateTestInstance", "Sandboxes", "refresh"), setup("ReleaseUpdates", "Release Updates", "critical"),
  setup("CompanyProfileInfo", "Company Information", "license organization id"), setup("BusinessHours", "Business Hours"), setup("Holiday", "Holidays"), setup("CompanyResourceDisk", "Storage Usage", "data file"),
  setup("AsyncApiJobStatus", "Bulk Data Load Jobs", "import"), setup("DataManagementExport", "Data Export", "weekly backup"), setup("DataManagementDataImporter", "Data Import Wizard"),
  setup("OrgEmailSettings", "Email Deliverability"), setup("OrgWideEmailAddresses", "Organization-Wide Addresses"), setup("CommunicationTemplatesEmail", "Classic Email Templates"), setup("EmailLogFiles", "Email Log Files"),
  setup("EventObjects", "Platform Events"), setup("CdcObjectEnablement", "Change Data Capture"), setup("SetupNetworks", "All Sites", "experience cloud community digital")
];

export function objectEntry(o) {
  return {id: "object:" + o.name, group: "Objects", icon: "🗄️", label: o.label || o.name, sub: o.name, keywords: o.name,
    go: inRecords({obj: o.name, id: null})};
}
// More ways into the object that fits best.
export function objectActions(o) {
  const name = o.label || o.name;
  return [
    {id: "query:" + o.name, group: "Objects", icon: "🔎", label: `Query ${name} in SOQL`, sub: o.name,
      go: {tab: "soql", session: [["soql", "query", `SELECT Id${/__mdt$/.test(o.name) ? ", DeveloperName" : ""} FROM ${o.name} LIMIT 50`]]}},
    {id: "manager:" + o.name, group: "Objects", icon: "🔧", label: `${name} in Object Manager`, sub: "Setup ↗", go: {url: `/lightning/setup/ObjectManager/${o.name}/Details/view`}}
  ];
}

export function recordEntries(id, {obj = null, label = "", sub = ""} = {}) {
  return [
    {id: "record:" + id, group: "Records", icon: "📄", label: label || `Open record ${id}`, sub: sub || "Salesforce ↗", go: {url: "/" + id}, transient: true},
    {id: "inspect:" + id, group: "Records", icon: "🗂️", label: label ? `${label}: all fields` : `Show every field of ${id}`, sub: "Records",
      go: inRecords({obj, id, allFields: true}), transient: true}
  ];
}

const norm = s => String(s || "").toLowerCase();

// How well an entry fits: 0 = not at all. All words must be found somewhere.
export function scoreEntry(entry, query) {
  const q = norm(query).trim();
  if (!q) return 0;
  const label = norm(entry.label);
  const words = q.split(/\s+/);
  const extra = `${norm(entry.sub)} ${norm(entry.keywords)}`;
  let score = 0;
  for (const w of words) {
    const starts = label.split(/[^\p{L}\p{N}%]+/u).some(x => x.startsWith(w));
    if (starts) score += 10;
    else if (label.includes(w)) score += 5;
    else if (extra.split(/[^\p{L}\p{N}_%]+/u).some(x => x.startsWith(w))) score += 3;
    else if (w.length > 2 && extra.includes(w)) score += 1;
    else return 0;
  }
  if (label === q || norm(entry.sub) === q) score += 100;
  else if (label.startsWith(q)) score += 30;
  return score + Math.max(0, 5 - label.length / 10);
}

const LIMITS = {Records: 12, Tools: 6, Objects: 8, Setup: 8};

// Entries for what was typed, best group first, in the order shown.
export function searchPalette(query, {tools = [], objects = [], found = [], recent = []} = {}) {
  const q = String(query || "").trim();
  if (!q) {
    const known = new Map([...tools, ...SETUP_ENTRIES, ...objects.map(objectEntry)].map(e => [e.id, e]));
    const last = recent.map(id => known.get(id)).filter(Boolean).slice(0, 6).map(e => ({...e, group: "Recent"}));
    const used = new Set(last.map(e => e.id));
    return [...last, ...tools.filter(e => !used.has(e.id))];
  }
  if (isSfId(q) && /\d/.test(q)) return recordEntries(q);
  const groups = new Map();
  const add = (e, s) => { if (s > 0) groups.set(e.group, [...(groups.get(e.group) || []), {e, s}]); };
  for (const e of [...tools, ...SETUP_ENTRIES]) add(e, scoreEntry(e, q));
  for (const o of objects) { const e = objectEntry(o); add(e, scoreEntry(e, q)); }
  const lists = [...groups].map(([name, list]) => {
    const sorted = list.sort((a, b) => b.s - a.s || a.e.label.localeCompare(b.e.label)).slice(0, LIMITS[name]);
    const entries = sorted.map(x => x.e);
    if (name === "Objects") {
      const best = objects.find(o => "object:" + o.name === entries[0].id);
      entries.splice(1, 0, ...objectActions(best));
    }
    return {name, best: sorted[0].s, entries};
  }).sort((a, b) => b.best - a.best);
  return [...lists.flatMap(l => l.entries), ...found];
}

// ── Records by name (SOSL) ──
const NAME_FIELDS = {Case: ["CaseNumber", "Subject"], Contract: ["ContractNumber"], Order: ["OrderNumber"], Solution: ["SolutionName"]};
const SEARCHED = ["Account", "Contact", "Lead", "Opportunity", "Case", "User"];

// SOSL's own characters are escaped, so any text can be looked for.
export const escapeSosl = text => String(text).replace(/[?&|!{}[\]()^~*:\\"'+-]/g, "\\$&");

// The search for `text` in this org, or "" when it is too short. extra: more
// objects to look in (recently used custom ones).
export function recordSearch(text, objectNames, extra = []) {
  const t = String(text || "").trim();
  if (t.replace(/[^\p{L}\p{N}]/gu, "").length < 2) return "";
  const have = new Set(objectNames);
  const list = [...new Set([...SEARCHED, ...extra.filter(n => /__c$/.test(n)).slice(0, 4)])].filter(n => have.has(n));
  if (!list.length) return "";
  return `FIND {${escapeSosl(t)}*} IN NAME FIELDS RETURNING ${list.map(n => `${n}(Id, ${(NAME_FIELDS[n] || ["Name"]).join(", ")} LIMIT 4)`).join(", ")}`;
}

// Runs the search. objects: [{name, searchable}]. Salesforce refuses the whole
// search when one object can't be searched, so those are left out, and after an
// error it is tried once more with the standard objects only.
export async function findRecords(search, text, objects, recentObjects = []) {
  const names = objects.filter(o => o.searchable !== false).map(o => o.name);
  const full = recordSearch(text, names, recentObjects);
  const plain = recordSearch(text, names);
  if (!full) return [];
  try {
    return searchResultEntries(await search(full));
  } catch (e) {
    if (!plain || plain === full || (e && e.name === "AbortError")) throw e;
    return searchResultEntries(await search(plain));
  }
}

export function searchResultEntries(res) {
  return ((res && res.searchRecords) || []).flatMap(r => {
    const obj = r.attributes && r.attributes.type;
    const label = (NAME_FIELDS[obj] || ["Name"]).map(f => r[f]).filter(Boolean).join(" · ") || r.Id;
    return [{id: "record:" + r.Id, group: "Records", icon: "📄", label, sub: `${obj} ↗`, go: {url: "/" + r.Id}, transient: true,
      inspect: inRecords({obj, id: r.Id, allFields: true})}];
  }).slice(0, LIMITS.Records);
}
