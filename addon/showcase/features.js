// "What can SaralForce do?" — the feature gallery on the Settings page.
// One entry per feature. Pure data, shared with scripts/readme-screenshots.js
// (`--showcase`), which captures `shot`, measures each step's `at` on the real
// page and writes the dots' positions to shots.js. So a renamed button only
// costs its dot, never the step.
//
//   at: a CSS selector (starts with # . [ or a tag name) or the visible text of a button,
//       tab or link on the screenshot. Omit when there is nothing to point at.
//   tab: Inspector tab id the "Try it" button opens; "builder" opens the
//        AI Object Builder; "settings" stays on this page.
//   personas: admin, dev, release, ba (business analyst / PM).

export const PERSONAS = [
  {id: "all", label: "Everything", icon: "🧭"},
  {id: "admin", label: "Admin", icon: "🛠️"},
  {id: "dev", label: "Developer", icon: "💻"},
  {id: "release", label: "Release manager", icon: "🚀"},
  {id: "ba", label: "Business analyst", icon: "📋"}
];

// Inspector tab names, for "open the … tab" when no org is known.
export const TAB_LABELS = {records: "Records", soql: "SOQL", apex: "Run-Apex", export: "Export", import: "Import", api: "API Explorer",
  logs: "Logs", users: "Users", coverage: "Code Coverage", access: "Access", metadata: "Metadata", org: "Org Info",
  apptabs: "App Tab Manager", release: "SandShift", omni: "OmniStudio"};

export const CHAPTERS = [
  {id: "data", label: "Data", icon: "🗂️"},
  {id: "code", label: "Code & debug", icon: "💻"},
  {id: "access", label: "Users & access", icon: "🛡️"},
  {id: "org", label: "Org & configuration", icon: "🧩"},
  {id: "release", label: "Release & sandboxes", icon: "🚀"},
  {id: "ai", label: "AI helpers", icon: "✨"}
];

export const FEATURES = [
  // ── Data ──
  {id: "records", shot: "records", chapter: "data", tab: "records", personas: ["admin", "dev", "ba"],
    title: "Record inspector", promise: "Every field of any record — API names, values, edit in place.",
    keywords: "record field value edit api name inspect view all fields",
    steps: [{t: "Open the Records tab (or open SaralForce on a record page: it loads that record).", at: "#insp-tab-records"},
      {t: "The object loads with its fields, record count and last change.", at: ".rec-quick-h"},
      {t: "Open any record for every field and its API name, or Export Records.", at: "Export Records"}]},
  {id: "show-all", shot: "records-show-all", chapter: "data", tab: "records", personas: ["admin", "dev", "ba"],
    title: "Show All Data", promise: "Every field of the record you're on — API name, type and value — editable in place, with related records and history.",
    keywords: "show all data record fields values edit inline related history field history",
    steps: [{t: "On a record page, Show All Data lists every field with its API name and type.", at: "th"},
      {t: "Search any field by API name, label or value.", at: "input[placeholder^='Search fields']"},
      {t: "Click a value to edit it; Related and History show child records and field changes.", at: "Related"}]},
  {id: "api-names", shot: "api-names", chapter: "data", tab: "records", personas: ["admin", "dev", "ba"],
    title: "Show API Names", promise: "The API name next to every field label, right on the Salesforce page.",
    keywords: "api names field labels record page chips show api names",
    steps: [{t: "Open a record page in Salesforce and the SaralForce panel.", at: ".fr-title"},
      {t: "Click Show API Names in the panel's header (again to hide them).", at: "Hide API Names"},
      {t: "Every field label on the page gets its API name.", at: ".sfapi-name-chip"}]},
  {id: "soql", shot: "soql", chapter: "data", tab: "soql", personas: ["dev", "admin", "ba"],
    title: "SOQL editor", promise: "Autocomplete, saved queries and results you can edit, sort and export.",
    keywords: "query soql select where autocomplete results csv excel",
    steps: [{t: "In the SOQL tab, write a query: fields and objects autocomplete as you type.", at: ".sq3-editor-card"},
      {t: "Run it (Ctrl+Enter).", at: "Run SOQL"},
      {t: "Sort, filter, edit cells or download the rows.", at: "table.insp-table"}]},
  {id: "soql-ai", shot: "soql-ai-fix", chapter: "data", tab: "soql", personas: ["admin", "ba", "dev"], ai: true,
    title: "SOQL from plain words", promise: "Describe the data you want; ✨ writes the query or fixes a broken one.",
    keywords: "ai natural language write query fix error explain soql",
    steps: [{t: "In the SOQL tab, run a query: a mistake comes with a ✨ fix.", at: "textarea.insp-soql"},
      {t: "Apply & Run uses the fixed query.", at: "Apply & Run"},
      {t: "A small note shows the tokens each ✨ request used.", at: ".aiu-toast"}]},
  {id: "export", shot: "export", chapter: "data", tab: "export", personas: ["admin", "ba"],
    title: "Data export", promise: "Any object to CSV or Excel, with filters and a preview first.",
    keywords: "export csv excel download data backup bulk",
    steps: [{t: "Open the Export tab.", at: "#insp-tab-export"},
      {t: "Pick the object, fields and filters.", at: "Run Preview"},
      {t: "Check the preview, then download CSV or Excel.", at: "Download CSV"}]},
  {id: "import", shot: "import", chapter: "data", tab: "import", personas: ["admin"],
    title: "Data import", promise: "Insert, update, upsert or delete from CSV with auto-mapped columns.",
    keywords: "import csv load insert update upsert delete data loader mapping",
    steps: [{t: "Open the Import tab.", at: "#insp-tab-import"},
      {t: "Paste or drop a CSV and pick the object.", at: "Load pasted CSV"},
      {t: "Auto-suggest maps the columns; check them and run.", at: "Auto-suggest"}]},
  {id: "api", shot: "api-explorer", chapter: "data", tab: "api", personas: ["dev"],
    title: "API Explorer", promise: "Call any REST endpoint of your org with your session — no Postman setup.",
    keywords: "rest api request endpoint describe call http json",
    steps: [{t: "Open the API Explorer tab.", at: "#insp-tab-api"},
      {t: "Pick a ready-made request or type a path.", at: "Describe Account"},
      {t: "Send it and browse the JSON.", at: "Send"}]},

  // ── Code & debug ──
  {id: "apex", shot: "apex", chapter: "code", tab: "apex", personas: ["dev"],
    title: "Run Apex", promise: "Anonymous Apex with its own debug log and the limits it used.",
    keywords: "anonymous apex execute run code debug limits cpu",
    steps: [{t: "Open the Run-Apex tab.", at: "#insp-tab-apex"},
      {t: "Write or paste Apex and execute it.", at: "Execute"},
      {t: "Read that run's log; Limits shows CPU, SOQL, DML and heap.", at: "button.apex-result-tab"}]},
  {id: "logs", shot: "logs-ai", chapter: "code", tab: "logs", personas: ["dev", "admin"], ai: true,
    title: "Debug logs, explained", promise: "Load logs and let ✨ say what went wrong and where.",
    keywords: "debug log error exception analyze explain why failed flow trigger",
    steps: [{t: "Open the Logs tab and load the recent logs.", at: "Load logs"},
      {t: "Analyze one: errors, slow parts and the likely cause.", at: "✓ Analyzed"},
      {t: "Ask follow-up questions about that log.", at: "input[placeholder^='Type your question']"}]},
  {id: "logs-profile", shot: "logs-profile", chapter: "code", tab: "logs", personas: ["dev"],
    title: "Log profiler", promise: "Where the time went: a timeline of code units, SOQL and DML.",
    keywords: "performance slow cpu timeline profile log governor",
    steps: [{t: "View a log, then switch to Profile.", at: "⏱ Profile"},
      {t: "See where the time went: code units, SOQL and DML.", at: ".lp-row"},
      {t: "✨ How to speed this up suggests fixes.", at: "✨ How to speed this up"}]},
  {id: "coverage", shot: "coverage", chapter: "code", tab: "coverage", personas: ["dev", "release"],
    title: "Code coverage & tests", promise: "Org-wide coverage, run tests live, ✨ explain failures.",
    keywords: "test class coverage run tests 75% failures deploy",
    steps: [{t: "Open the Code Coverage tab.", at: "#insp-tab-coverage"},
      {t: "See coverage per class and trigger, and the org total.", at: "table.covdash-table"},
      {t: "Run all tests, one class, or one row, and watch them live.", at: "▶ Run All Tests"}]},
  {id: "md-apex", shot: "metadata-apex", chapter: "code", tab: "metadata", personas: ["dev"],
    title: "Edit Apex in the browser", promise: "Open, edit, validate and deploy Apex without an IDE.",
    keywords: "apex class trigger edit code deploy metadata ide",
    steps: [{t: "Open the Metadata tab.", at: "#insp-tab-metadata"},
      {t: "Pick a class or trigger.", at: ".md-row"},
      {t: "Edit, then validate and deploy.", at: "✏️ Edit"}]},
  {id: "md-new", shot: "metadata-new", chapter: "code", tab: "metadata", personas: ["dev"], ai: true,
    title: "New code with AI", promise: "Describe a class, trigger or LWC; ✨ drafts it with a test.",
    keywords: "generate apex class trigger lwc test ai new create",
    steps: [{t: "Open the Metadata tab and click ＋ New.", at: "＋ New"},
      {t: "Name it and describe what it should do.", at: "input[placeholder^='e.g. Service that closes']"},
      {t: "Review the draft, then validate and deploy.", at: "✓ Deploy"}]},
  {id: "md-lwc", shot: "metadata-lwc", chapter: "code", tab: "metadata", personas: ["dev"],
    title: "Lightning components", promise: "Browse and edit LWC bundles file by file.",
    keywords: "lwc lightning web component javascript html bundle",
    steps: [{t: "Open the Metadata tab.", at: "#insp-tab-metadata"},
      {t: "Switch to LWC.", at: "LWC"},
      {t: "Open a bundle and edit its files.", at: "Bundle ·"}]},

  // ── Users & access ──
  {id: "users", shot: "users", chapter: "access", tab: "users", personas: ["admin"],
    title: "Users", promise: "Find anyone, see their profile, roles and permission sets, log in as them.",
    keywords: "user login as freeze reset password profile role permission set license",
    steps: [{t: "Open the Users tab.", at: "#insp-tab-users"},
      {t: "Search and pick a user.", at: ".usr-row"},
      {t: "See their access and log in as them in one click.", at: "Login As"}]},
  {id: "user-actions", shot: "users-actions", chapter: "access", tab: "users", personas: ["admin"],
    title: "User quick actions", promise: "Clone a user, freeze or unfreeze them, reset a password, or log in as them.",
    keywords: "clone user freeze unfreeze reset password login as deactivate quick actions",
    steps: [{t: "Open the Users tab and pick a user.", at: ".usr-row"},
      {t: "Clone User starts a new user from this one.", at: "Clone User"},
      {t: "Freeze, unfreeze or reset a password; each asks before it changes anything.", at: "Freeze User"}]},
  {id: "access-check", shot: "users-access-check", chapter: "access", tab: "users", personas: ["admin", "ba"],
    title: "Why can't they see it?", promise: "Check one user's access to an object and its fields, and where it comes from.",
    keywords: "access check field level security why cannot see object permission",
    steps: [{t: "Open the Users tab and pick the user.", at: "#insp-tab-users"},
      {t: "Open Access Check.", at: "Access Check"},
      {t: "Type the object: every field's access and its source.", at: "Check"}]},
  {id: "access-compare", shot: "access-compare", chapter: "access", tab: "access", personas: ["admin", "ba"],
    title: "Compare profiles & permission sets", promise: "Two profiles or permission sets side by side, differences only.",
    keywords: "compare profile permission set difference object field permissions",
    steps: [{t: "Open the Access tab.", at: "#insp-tab-access"},
      {t: "Pick the profiles or permission sets on each side.", at: "input[placeholder^='Search profiles']"},
      {t: "Compare: only the differences, ready to download.", at: "Compare"}]},
  {id: "access-risky", shot: "access-risky", chapter: "access", tab: "access", personas: ["admin"],
    title: "Risky access", promise: "Who has Modify All Data, View All, API access and other powerful rights.",
    keywords: "security audit risky modify all data view all admin permissions",
    steps: [{t: "Open the Access tab.", at: "#insp-tab-access"},
      {t: "Open Risky access.", at: "🛡️ Risky access"},
      {t: "Run the check: each powerful permission and who has it.", at: "Run check"}]},
  {id: "access-sharing", shot: "access-sharing", chapter: "access", tab: "access", personas: ["admin", "release"],
    title: "Sharing settings across orgs", promise: "Org-wide defaults and sharing rules compared between two orgs.",
    keywords: "sharing rules owd org wide defaults compare sandbox production",
    steps: [{t: "Open the Access tab.", at: "#insp-tab-access"},
      {t: "Open Sharing settings.", at: "Sharing settings"},
      {t: "Pick the second org and compare.", at: "Compare with org"}]},
  {id: "access-approvals", shot: "access-approvals", chapter: "access", tab: "access", personas: ["admin", "ba"],
    title: "Approval processes", promise: "Every approval process with its steps and approvers.",
    keywords: "approval process steps approvers workflow",
    steps: [{t: "Open the Access tab, then Approvals.", at: "✅ Approvals"},
      {t: "See what's waiting for you, or everything pending in the org.", at: "Assigned to me"},
      {t: "Approve or reject with a comment, or submit a record.", at: "Approve"}]},

  // ── Org & configuration ──
  {id: "schema", shot: "metadata-schema", chapter: "org", tab: "metadata", personas: ["admin", "ba", "dev"],
    title: "Schema, data quality & Where used", promise: "Every field, how full it is, and what uses it before you change it.",
    keywords: "schema fields data quality fill rate where used dependencies unused fields data dictionary",
    steps: [{t: "Open the Metadata tab, then Schema, and pick an object.", at: "▦ Schema"},
      {t: "Fields, relationships and data quality for that object.", at: "Data quality"},
      {t: "See how often each field is filled, and which look unused.", at: "table.insp-table"}]},
  {id: "flows", shot: "metadata-flow", chapter: "org", tab: "metadata", personas: ["admin", "ba"], ai: true,
    title: "Flows, explained", promise: "Read any flow as steps, its versions, and ✨ a plain-words summary.",
    keywords: "flow automation process builder explain versions what does it do why fail",
    steps: [{t: "Open the Metadata tab.", at: "#insp-tab-metadata"},
      {t: "Switch to Flows and pick one.", at: "Flows"},
      {t: "Read its steps or ask ✨ to explain it.", at: "✨ Explain"}]},
  {id: "validation", shot: "metadata-validation", chapter: "org", tab: "metadata", personas: ["admin"], ai: true,
    title: "Validation rules", promise: "All rules in one place; ✨ writes a new one from a sentence.",
    keywords: "validation rule formula error message ai",
    steps: [{t: "Open the Metadata tab.", at: "#insp-tab-metadata"},
      {t: "Switch to Validation Rules.", at: "Validation Rules"},
      {t: "Edit one, or describe a new rule for ✨ to write.", at: "＋ New Rule"}]},
  {id: "cmdt", shot: "metadata-cmdt", chapter: "org", tab: "metadata", personas: ["admin", "dev"],
    title: "Custom metadata & settings", promise: "Edit custom metadata records like a spreadsheet.",
    keywords: "custom metadata type records custom settings configuration",
    steps: [{t: "Open the Metadata tab.", at: "#insp-tab-metadata"},
      {t: "Switch to Custom Metadata.", at: "Custom Metadata"},
      {t: "Pick a type and edit its records.", at: "✎ Edit records"}]},
  {id: "org-info", shot: "org-info", chapter: "org", tab: "org", personas: ["admin", "release"],
    title: "Org Info & limits", promise: "Edition, storage, API calls and every limit, at a glance.",
    keywords: "org limits storage api calls edition instance release health",
    steps: [{t: "Open the Org Info tab.", at: "#insp-tab-org"},
      {t: "The org's name, instance, edition and environment.", at: ".org-dl-row"},
      {t: "Permission sets and recent setup changes, searchable.", at: "input.perm-search"}]},
  {id: "app-tabs", shot: "app-tabs", chapter: "org", tab: "apptabs", personas: ["admin"],
    title: "App Tab Manager", promise: "Add or remove tabs in apps and decide who sees them.",
    keywords: "app tabs navigation lightning app visibility profile",
    steps: [{t: "Open the App Tab Manager tab.", at: "#insp-tab-apptabs"},
      {t: "Pick the app.", at: "input.ff-combo-input"},
      {t: "Add tabs, reorder them and choose who can see each one.", at: "+ Add tab"}]},
  {id: "handbook", shot: "org-handbook", chapter: "org", tab: "metadata", personas: ["ba", "admin"],
    title: "Org Handbook", promise: "A readable guide to your org: objects, automation and how they connect.",
    keywords: "documentation handbook org overview business analyst onboarding pdf",
    steps: [{t: "Open the Metadata tab, then Org Handbook.", at: "📘 Org Handbook"},
      {t: "Build it (✨ business summary optional); download it as HTML or Markdown.", at: "⬇ HTML"},
      {t: "Read it by topic: flows, business processes, Ask the org, what's new.", at: "button.og-tab"}]},

  // ── Release & sandboxes ──
  {id: "compare", shot: "sandshift-compare", chapter: "release", tab: "release", personas: ["release", "dev", "admin"],
    title: "SandShift: compare orgs", promise: "Every difference between two orgs, component by component.",
    keywords: "compare orgs sandbox production diff metadata changes",
    steps: [{t: "Open the SandShift tab.", at: "#insp-tab-release"},
      {t: "Pick the source and target orgs.", at: "input.ff-combo-input"},
      {t: "Compare: every difference, ready to tick and deploy.", at: "table.insp-table"}]},
  {id: "deploy", shot: "sandshift-deploy", chapter: "release", tab: "release", personas: ["release"],
    title: "SandShift: validate & deploy", promise: "Pick differences, validate, deploy — with a rollback point.",
    keywords: "deploy release change set validate rollback production",
    steps: [{t: "Tick the differences in Compare; they land here.", at: "summary"},
      {t: "Pick how tests run.", at: "label.rel-level"},
      {t: "Validate, then Deploy now; a rollback point is saved first.", at: "Validate"}]},
  {id: "history", shot: "sandshift-history", chapter: "release", tab: "release", personas: ["release"],
    title: "Versions & rollback", promise: "Every release kept; roll back one in a click.",
    keywords: "history versions rollback undo release snapshot",
    steps: [{t: "Open SandShift, then History.", at: "🗂️ History"},
      {t: "Pick the org and load its releases.", at: "Load"},
      {t: "Open a release to see it or roll it back; Import brings one in.", at: "Import"}]},
  {id: "impact", shot: "sandshift-impact", chapter: "release", tab: "release", personas: ["release", "ba", "admin"],
    title: "Safe to change?", promise: "Everything a field or class change would affect, before you make it.",
    keywords: "impact analysis dependencies where used safe to delete change",
    steps: [{t: "Open SandShift, then Safe to change.", at: "Safe to change"},
      {t: "Name the component.", at: "[aria-label='Component name']"},
      {t: "Check impact: who uses it and the risk.", at: "Check impact"}]},
  {id: "manual", shot: "sandshift-manual", chapter: "release", tab: "release", personas: ["release", "ba"],
    title: "Manual steps runbook", promise: "What a deploy can't do, written as a checklist for go-live.",
    keywords: "manual steps runbook checklist go live deployment",
    steps: [{t: "Compare orgs in SandShift and tick the changes.", at: "#insp-tab-release"},
      {t: "Open the manual steps.", at: "What a deploy can"},
      {t: "Export the checklist for the release.", at: "Download checklist"}]},
  {id: "sandboxes", shot: "sandbox-studio", chapter: "release", tab: "release", personas: ["release", "admin"],
    title: "Sandbox Studio", promise: "Every sandbox, refreshes, backups and post-refresh steps.",
    keywords: "sandbox refresh create backup post refresh steps email deliverability",
    steps: [{t: "Open SandShift, then Sandbox Studio.", at: "Sandbox Studio"},
      {t: "Refresh the list: every sandbox by type and status.", at: "↻ Refresh list"},
      {t: "Open a sandbox: history, backups and next refresh.", at: ".sbx-name"}]},

  // ── AI helpers ──
  {id: "builder", shot: "builder-plan", chapter: "ai", tab: "builder", personas: ["admin", "ba"], ai: true,
    title: "AI Object Builder", promise: "Describe what you track; ✨ designs the object and fields, you deploy it.",
    keywords: "create custom object fields ai design builder data model",
    steps: [{t: "Open the AI Object Builder and describe what you want to track.", at: "Object Preview"},
      {t: "Change anything in the plan, or ask ✨ to update it.", at: "Update plan"},
      {t: "Switch to Build to deploy it to your org.", at: "Build"}]},
  {id: "ai-flows", shot: "ai-flows", chapter: "ai", tab: "flows", personas: ["admin", "ba", "dev"], ai: true,
    title: "AI Flows", promise: "Describe an automation; ✨ plans it, builds the real Flow, draws it, validates it and saves it to open in Flow Builder.",
    keywords: "flow automation build flow ai record-triggered scheduled flow builder chatter email notification",
    steps: [{t: "Open the Builder, then ⚡ AI Flows, and describe the automation (or pick a sample).", at: "AI Flows"},
      {t: "The flow is drawn from its real Flow metadata: click a step to see how it's set up.", at: ".afl-canvas"},
      {t: "Validate in Salesforce, save it as a Draft, then Open in Salesforce.", at: "Save to Salesforce"}]},
  {id: "ai-builder", shot: "ai-builder", chapter: "ai", tab: "builder", personas: ["admin", "ba"], ai: true,
    title: "AI Builder", promise: "Describe a report, dashboard or list view in plain words; ✨ asks a few questions, previews it and builds it.",
    keywords: "ai builder report dashboard list view folder create build describe plain words",
    steps: [{t: "Open the Builder, then the ✨ AI Builder tab, and describe what you want.", at: "AI Builder"},
      {t: "Answer a few questions, or let it use its best guess.", at: ".aib-questions"},
      {t: "Check the preview, then create it; Undo removes it again.", at: "Continue"}]},
  {id: "usage", shot: "settings-usage", chapter: "ai", tab: "settings", personas: ["admin", "dev", "release", "ba"], ai: true,
    title: "AI usage & cost", promise: "Tokens and estimated cost per day, feature and model, and ways to spend less.",
    keywords: "tokens cost usage spend budget lean mode cache price",
    steps: [{t: "Settings → AI usage & cost: tokens and estimated cost by day.", at: ".ud-tiles"},
      {t: "See which features use the most tokens.", at: ".ud-list"},
      {t: "Each model's calls, cached input and cost; Lean mode and a limit for big requests are just below.", at: ".ud-table"}]},
  {id: "launcher", shot: "launcher", chapter: "ai", tab: "settings", personas: ["admin", "dev", "release", "ba"],
    title: "Open it anywhere", promise: "The SaralForce button on every Salesforce page, or Ctrl+Shift+S.",
    keywords: "open launcher button shortcut side panel ctrl shift s",
    steps: [{t: "Open any Salesforce page you're logged in to.", at: "#sf-record"},
      {t: "Click the SaralForce button, or press Ctrl+Shift+S.", at: "#sf-launch"},
      {t: "The panel opens beside the page; ⤢ opens it in its own tab.", at: "#sf-panel"}]}
];

// Built but not released yet (the OmniStudio tab is hidden): kept for when it ships.
export const UNRELEASED_FEATURES = [
  {id: "omni", shot: "omnistudio", chapter: "org", tab: "omni", personas: ["dev", "admin", "ba"],
    title: "OmniStudio Data Mappers", promise: "Every Data Mapper with type, version and source; search inside all of them at once.",
    keywords: "omnistudio data mapper dataraptor extract transform load integration procedure omniscript",
    steps: [{t: "Open the OmniStudio tab.", at: "#insp-tab-omni"},
      {t: "Search every Data Mapper for a field, JSON path or formula word.", at: "input[placeholder^='Search every Data Mapper']"},
      {t: "Filter by type, then open one for its mappings, formulas and Used by.", at: "All types"}]},
  {id: "omni-compare", shot: "omnistudio-datamappers", chapter: "org", tab: "omni", personas: ["dev", "release"],
    title: "Compare a Data Mapper across orgs", promise: "The same Data Mapper in two orgs side by side, with every difference marked.",
    keywords: "omnistudio data mapper compare orgs sandbox production difference",
    steps: [{t: "Open a Data Mapper in the OmniStudio tab.", at: ".omni-detail"},
      {t: "Compare it with the same one in another org.", at: "Compare"},
      {t: "Differences in mappings, formulas and settings are marked.", at: "Same as left"}]}
];

// "I want to…" search: every word of the query must appear in the feature's
// text; titles and promises count more than keywords.
export function searchFeatures(query, list = FEATURES) {
  const words = String(query || "").toLowerCase().split(/[^a-z0-9✨]+/).filter(w => w.length > 1 && !STOP.has(w));
  if (!words.length) return list;
  const scored = [];
  for (const f of list) {
    const head = `${f.title} ${f.promise}`.toLowerCase();
    const body = `${f.keywords} ${f.steps.map(s => s.t).join(" ")}`.toLowerCase();
    let score = 0;
    let all = true;
    for (const w of words) {
      const stem = w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w;
      if (head.includes(stem)) score += 3;
      else if (body.includes(stem)) score += 1;
      else all = false;
    }
    if (score) scored.push({f, score: score + (all ? 10 : 0)});
  }
  return scored.sort((a, b) => b.score - a.score).map(x => x.f);
}
const STOP = new Set(["i", "want", "to", "the", "a", "an", "my", "me", "of", "for", "and", "or", "in", "on", "how", "do", "can", "is", "it", "see", "what", "who", "with", "from", "into"]);

export function forPersona(persona, list = FEATURES) {
  return persona && persona !== "all" ? list.filter(f => f.personas.includes(persona)) : list;
}
