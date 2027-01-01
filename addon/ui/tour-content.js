// Tour scripts and release notes. Targets use data-tour attributes (or the
// Inspector tab ids), so tours survive styling changes.

const tabStep = (id, title, body) => ({target: `#insp-tab-${id}`, title, body, placement: "bottom"});

export const PANEL_TOUR = {
  id: "panel",
  steps: [
    {title: "Welcome to SaralForce", body: "Your Salesforce toolkit lives in this panel: an AI object builder plus inspector tools for data, code and admin work. This quick tour shows you around. It takes under a minute."},
    {target: "[data-tour=inspector-tabs]", title: "Your tools", body: "Each tab is a tool: Records, SOQL, Run Apex, Export, Import, Users, Access, Metadata, Logs, Events, Org info, App tabs and Code coverage. Click any tab to switch.", placement: "bottom"},
    tabStep("records", "Records", "Shows the record or list you have open in Salesforce: every field, related lookups, and edit in place."),
    tabStep("soql", "SOQL", "Write and run queries with a field explorer and history. If a query fails, AI can explain the error and suggest a fix."),
    tabStep("logs", "Debug logs", "Load debug logs for any user and get a plain-English AI summary of what happened and what went wrong."),
    {target: "[data-tour=builder-btn]", title: "AI Object Builder", body: "Describe the data you want to track in plain English, and the AI drafts a complete custom object with fields that you review and deploy.", placement: "bottom"},
    {target: "[data-tour=palette]", title: "Jump anywhere", body: "Press Ctrl+K (⌘K on a Mac) and type a few letters to open any tool, object, record or Setup page. Paste a record Id to open that record.", placement: "bottom"},
    {target: "[data-tour=api-names]", title: "Show API names", body: "Adds field API names next to the labels on the Salesforce page behind this panel. Click again to hide them.", placement: "bottom"},
    {target: "[data-tour=help]", title: "Help is always here", body: "Replay this tour, get a quick tour of the tool you're on, or see what's new. AI features need your own API key, which you can add in Settings.", placement: "bottom"}
  ]
};

export const BUILDER_TOUR = {
  id: "builder",
  steps: [
    {target: "[data-tour=chat-input]", title: "Describe your object", body: "Say what you want to track, for example \"support tickets linked to accounts, with priority and status\". The AI proposes the object and its fields.", placement: "top"},
    {target: "[data-tour=enhance]", title: "Enhance prompt", body: "Turns a rough one-liner into a detailed design brief before you send it. You can accept or discard the result.", placement: "top"},
    {target: "[data-tour=history]", title: "Your chats", body: "Earlier designs are saved here, so you can come back to one later. New starts a fresh design.", placement: "bottom"},
    {target: "[data-tour=inspector-btn]", title: "Back to the tools", body: "Switch to the inspector tools at any time.", placement: "bottom"}
  ]
};

const TAB_TOURS = {
  records: ["Records", "Open any record or list view in Salesforce and it loads here. Use View, Read-only or Edit mode, and export the fields to CSV."],
  soql: ["SOQL", "Type a query and suggestions appear (Tab or Enter accepts), or add fields from the explorer, then press Ctrl+Enter to run. Turn on Tooling API for setup objects, or Recycle Bin for deleted rows, which you can restore. Plan says whether the query is selective. Click an Id in the results to see the whole record."],
  apex: ["Run Apex", "Run anonymous Apex and read the debug log right below. Select a few lines and use Execute Highlighted to run only those. Limits shows the CPU, queries and DML the run used. Your code runs exactly as written; with Use AI on, the AI only suggests a fix when Salesforce reports an error, and you choose whether to apply it."],
  export: ["Export", "Build a query or pick an object, preview the rows, then download CSV, Excel or JSON. Bulk API handles very large exports."],
  import: ["Import", "Drop in a CSV, map columns to fields, and validate before you run. A lookup can be matched by the parent's external Id (Find by). Deletes always ask for confirmation, result files show every success and failure, and Undo an import takes an import back: for 7 days with an Org Logins PIN, until the browser closes without one."],
  users: ["Users", "Type to search users as you go. Inspect and assign permission sets, check why a user can see an object or field, log in as a user, or clone one with the same access. Reset, freeze and removals ask before they run."],
  access: ["Access", "Compare up to five profiles or permission sets side by side, audit who holds powerful permissions such as Modify All Data, and work your approval inbox: approve, reject or submit records."],
  metadata: ["Metadata", "Browse Apex, triggers, pages, components, flows, validation rules, custom metadata and Agentforce agents, read their source, and ask AI to explain them. Under Flows, the Flow Scanner checks every flow for common problems. Schema shows an object's fields, relationships, field access and data quality. Use New to start an Apex class, trigger, page, LWC, Aura component, flow or validation rule from a working template (or describe it and let AI write it), edit it, ask AI for changes, then deploy. Edit opens an existing component the same way and saves it back (Apex classes and triggers: sandboxes and developer orgs only). Add items to a package.xml."],
  api: ["API Explorer", "Send REST, Composite or SOAP requests to this org with your session. Pick a quick request on the left, click any API path in a response to open it, and find past requests in History."],
  logs: ["Debug logs", "Turn on logging for a user, load recent logs, and use AI Quick Analysis for a plain-English summary. Ask AI lets you ask questions about one log. Open a log and switch to ⏱ Profile to see where the time went."],
  events: ["Events", "Add platform events or change events, then press Watch to see them live. Pause keeps your place, and Resume brings what was sent in between. Delivered events count toward your org's daily allowance."],
  org: ["Org info", "Storage, API limits and how they move over time, recent setup changes and login history at a glance, plus an optional AI hygiene check."],
  apptabs: ["App tabs", "Pick an app, add a tab from one search box, reorder or remove tabs, and choose which profiles or permission sets can see each tab."],
  release: ["SandShift", "SandShift compares any two orgs you're logged into in this browser and shows what is new, changed or only in the target, with side-by-side diffs. ⇄ swaps them for a reverse deployment. Pick items (Add missing fills in what they depend on), then Validate, Quick deploy or Deploy now. Changes lists what changed since a date; Package builds package.xml and deletes. Manual steps runs what a deploy can't (flow activation, assignments, scheduled jobs) and links the rest. History keeps every release with a rollback point, plus snapshots to spot drift. Impact tells you what uses a component before you change or delete it."],
  coverage: ["Code coverage", "Coverage per Apex class, with a filter for test classes. Lines shows which lines are covered. Run tests to see live progress and each failure, and ask AI to explain a failing test."]
};

export function tabTour(tabId) {
  const t = TAB_TOURS[tabId];
  if (!t) return null;
  return {
    id: `tab:${tabId}`,
    steps: [
      {target: `#insp-tab-${tabId}`, title: t[0], body: t[1], placement: "bottom"}
    ]
  };
}

export const SETTINGS_TOUR = {
  id: "settings",
  steps: [
    {title: "Welcome to SaralForce", body: "Thanks for installing. Most tools work right away with your Salesforce login. AI features are optional and use your own API key. Here's how to set them up."},
    {target: "#provider", title: "Pick an AI provider", body: "OpenAI, Anthropic Claude, Google Gemini, OpenRouter, or any OpenAI-compatible endpoint.", placement: "bottom"},
    {target: "#apiKey", title: "Add your API key", body: "Your key stays in your browser and is sent only to the provider you choose.", placement: "bottom"},
    {target: "#model", title: "Choose a model", body: "Pick a suggestion or type any model ID. Refresh list loads the models your key can use.", placement: "bottom"},
    {target: "[data-tour=settings-actions]", title: "Save and test", body: "Save Settings asks for permission to reach the provider. Then use Test Connection to check it works.", placement: "top"},
    {title: "You're ready", body: "Open any Salesforce page and click the SaralForce button on the right edge, or press Ctrl+Shift+S."}
  ]
};

// Highlights per release, shown once after an update (newest first).
export const RELEASE_NOTES = [
  {
    version: "2.6.0",
    title: "What's new in SaralForce 2.6.0",
    items: [
      "📡 Events, a new tab: watch platform events and change data capture live, pause and resume without gaps, replay the last 72 hours, filter, download as CSV, and publish a test event.",
      "🤖 Metadata → Agents: every Agentforce agent with its versions, subagents and actions, the flow, Apex or prompt behind each action, and what the agent's user can access.",
      "♻️ Get deleted records back: in SOQL turn on Recycle Bin, tick the rows and press Restore selected. Undo an import now also covers deletes.",
      "🔎 SOQL → Plan tells you whether a query is selective, which index leads and why others weren't used. Org Info shows your limits over time, with a warning from 80%."
    ]
  },
  {
    version: "2.5.0",
    title: "What's new in SaralForce 2.5.0",
    items: [
      "🙈 Personal data stays out of AI requests: emails, phone numbers, card numbers, record Ids, your org's address and secrets are replaced by placeholders, and put back in the answer on your computer. Names and free text can't be recognised, so they are still sent. Switch: Settings → AI usage & cost → Hide personal data.",
      "🔒 The records in sandbox backups and undo copies are now encrypted with your Org Logins PIN. Backing up and importing never ask for it; restoring, downloading and undoing do. No PIN yet? Undo works until the browser closes, and the first backup asks you to set one.",
      "⏱️ Org Logins lock themselves 30 minutes after the last use. Choose another time in Settings → Org Logins.",
      "🟥 A red bar shows when you work in production, and SaralForce asks before inserts, Run Apex, record edits, API writes and metadata saves there. Developer and trial orgs are not called production."
    ]
  },
  {
    version: "2.4.9",
    title: "What's new in SaralForce 2.4.9",
    items: [
      "↩ Undo an import: after an insert, update or upsert, one click puts the old values back and deletes the records it created. Records someone changed since are left alone unless you say otherwise. Kept for 7 days in this browser.",
      "🔍 Flow Scanner (Metadata → Flows): checks every flow for queries and saves in loops, missing fault paths, hard-coded Ids, old versions and more, says how to fix each one, and ✨ writes the steps for your flow.",
      "⌨️ Press Ctrl+K (⌘K on a Mac) in the panel to jump to any tool, object, record or Setup page.",
      "Import lookups by external Id: match Contacts to Accounts by your ERP number instead of a Salesforce Id. Pick it under Find by in the field mapping."
    ]
  },
  {
    version: "2.4.8",
    title: "What's new in SaralForce 2.4.8",
    items: [
      "🔑 Org Logins can sign in with Salesforce so you don't repeat the passkey: connect an org once, and after that SaralForce opens it with a stored token — no password and no passkey — until you change your password or disconnect. Choose the sign-in method per org; saved passwords still work.",
      "No more \"No active Salesforce session\" pop-up on a login page — the SaralForce icon opens Org Logins there, including on the \"Welcome back\" account chooser."
    ]
  },
  {
    version: "2.4.7",
    title: "What's new in SaralForce 2.4.7",
    items: [
      "🔑 Org Logins: save up to 10 Salesforce logins (Production, Sandbox or My Domain) on this computer, encrypted with your PIN, and log in with one click from the toolbar icon. Manage them in Options → Org Logins.",
      "When you type a login on a Salesforce login page, SaralForce offers to save it, or to update a changed password.",
      "If you're already signed in to an org, clicking it opens that session. Salesforce can still ask for a passkey or code after the password.",
      "Export and import an encrypted backup of your saved logins."
    ]
  },
  {
    version: "2.4.6",
    title: "What's new in SaralForce 2.4.6",
    items: [
      "Clone User handles Experience Cloud users: pick the new user's Contact (contacts that already have a user are marked) or create a new Contact on the same Account. The role comes from the Contact's Account."
    ]
  },
  {
    version: "2.4.5",
    title: "What's new in SaralForce 2.4.5",
    items: [
      "⚡ AI Flows (Builder → AI Flows): describe an automation in plain English; it plans it, builds a real Salesforce Flow, draws it, validates it and saves it as a Draft you open in Flow Builder. Chat to change it in Plan or Do mode, with Fix it next to every problem.",
      "Change an existing flow: Pick a flow… opens a record-triggered, scheduled or autolaunched flow; steps it can't describe are kept untouched, and saving adds a new Draft version.",
      "🛡 Add fault handling gives every step that can fail a fault path in one click; Undo now makes the previously active version active again.",
      "The AI Builder tab is now ✨ AI Admin."
    ]
  },
  {
    version: "2.4.4",
    title: "What's new in SaralForce 2.4.4",
    items: [
      "SandShift → Package: Source zip (SFDX) now downloads a real Salesforce DX project: force-app with -meta.xml files (permission sets, profiles, layouts, flows and more), objects split into fields, plus sfdx-project.json and manifest/package.xml. Metadata zip keeps the Metadata API format.",
      "Git commits and source zips handle static resources, documents, object translations and bots the way Salesforce DX does."
    ]
  },
  {
    version: "2.4.3",
    title: "What's new in SaralForce 2.4.3",
    items: [
      "AI Builder builds more: records of any object (\"create a new account with name Saralforce\"), permission sets with assignments, and public groups or queues. When a request doesn't match, it suggests requests to try.",
      "The AI Builder has the mascot background, like the Object Builder chat.",
      "Sandbox Studio: login URLs always use your org's My Domain (the URL style switch is gone).",
      "Smaller download: lighter pictures in Explore features and a lighter background image."
    ]
  },
  {
    version: "2.4.2",
    title: "What's new in SaralForce 2.4.2",
    items: [
      "AI Builder (Builder → ✨ AI Builder): describe a report, dashboard, list view, report folder, record, permission set, public group or queue in plain words; it asks a few questions, previews it and builds it after you confirm. Your conversation is kept when you switch tabs or reload, and a Fix it button sits next to every problem.",
      "AI usage & cost (Settings): tokens and an estimated cost per day, feature and model, plus Lean mode, reuse of identical answers and a heads-up before big requests.",
      "Explore features (Settings): every tool with a picture, how-to steps and Try it, by role or by what you want to do. Also from ? → What can SaralForce do?"
    ]
  },
  {
    version: "2.4.1",
    title: "What's new in SaralForce 2.4.1",
    items: [
      "SOQL tab redesign: Query Tools sit under the editor, the editor wraps long queries and grows as you type, History and Saved Queries are list pickers, and results use the full width so more columns fit.",
      "Show API Names now adds a Custom or Standard chip next to each API name.",
      "Smaller fixes and polish."
    ]
  },
  {
    version: "2.4.0",
    title: "What's new in SaralForce 2.4.0",
    items: [
      "Sandbox Studio (SandShift): create, refresh, activate and delete sandboxes, back up before a refresh and restore after, and walk through the post-refresh steps.",
      "Org Handbook (Metadata): an onboarding view of any org, with every flow explained step by step and a simple diagram. Export it as HTML or Markdown.",
      "Free (test) AI: try the ✨ features with no API key (for testing only).",
      "Saved AI settings now apply to open panels straight away, no reload needed.",
      "Security fixes: the panel only opens inside pages of its own org, and sandbox, backup and release actions always target the exact org."
    ]
  },
  {
    version: "2.3.3",
    title: "What's new in SaralForce 2.3.3",
    items: [
      "Move the SaralForce button: drag it anywhere if it covers something on the page. Right-click puts it back.",
      "Code Coverage: a row's Run button now runs the tests that cover that class, and Run All Tests asks first (with a clear warning in production).",
      "Object Builder: Cancel always stops a deploy, and editing an existing object no longer changes its tab visibility.",
      "Access compare: clearer columns for production vs sandbox, warnings when data is cut off, and no false differences when an org can't be read.",
      "Many smaller fixes from a full review, and a new headline: Build, Inspect & Deploy Salesforce."
    ]
  },
  {
    version: "2.3.2",
    title: "What's new in SaralForce 2.3.2",
    items: [
      "Access → Sharing settings: compare Setup's Sharing Settings page between two orgs (org-wide defaults, other settings, sharing rules, sharing sets, restriction rules), object by object.",
      "Access → Compare: pick a side per org (sandbox vs production), and compare users' effective access or roles & groups, with plain-words differences.",
      "SandShift → Impact → Find unused: custom fields and objects nothing uses, ready for the delete list.",
      "SandShift: ask AI why a deploy failed, and upload a package.xml.",
      "The wolf joins empty screens, progress bars scroll into view, Code Coverage sits next to Users, no more pop-up tips per tab, and dark-mode dropdown fixes."
    ]
  },
  {
    version: "2.3.1",
    title: "What's new in SaralForce 2.3.1",
    items: [
      "The Release tab is now called SandShift.",
      "Session expired? SaralForce picks up your new login by itself, or shows Reconnect and Log in buttons. Nothing you were working on is lost.",
      "AI-written Apex, triggers, LWC and Aura are checked and compiled before they deploy. If a check looks wrong, you can let Salesforce decide.",
      "SandShift: Deploy opens on the screen you came from, clearer “What to deploy” choices, a green progress bar, and deploys keep running after you minimize.",
      "Plain-language error messages in Records, and bigger sub-tab icons."
    ]
  },
  {
    version: "2.3.0",
    title: "What's new in SaralForce 2.3",
    items: [
      "New SandShift tab (releases): compare any two orgs you're logged into, see side-by-side diffs, add missing dependencies, then Validate and Quick deploy (forward or reverse).",
      "Every deploy gets a version and a rollback point; History can roll it back, take snapshots and show drift.",
      "Manual steps: SaralForce activates flows, copies permission set assignments, group members and custom settings, schedules Apex jobs, and links the rest to Setup.",
      "Impact: see what uses a field, class or flow before you change or delete it.",
      "Optional GitHub: commit releases and snapshots, and deploy from a branch (Settings → GitHub).",
      "Logs → Profile: where the time went, queries and DML in loops, limits. Plus deploy fixes for Apex (WITH USER_MODE) and LWC."
    ]
  },
  {
    version: "2.2.0",
    title: "What's new in SaralForce 2.2",
    items: [
      "New objects now show up in the App Launcher: the builder checks your access, fixes it, and shows a checklist with Fix it.",
      "Show in app: add the new tab to a Lightning app's nav bar; new fields go on every page layout.",
      "Field suggestions while you type formulas, rules and list views, with missing fields caught before deploy.",
      "See AI usage: a short note shows the tokens after each ✨ request; ? → AI usage shows the exact input and output.",
      "Redesigned Settings (AI is optional) and a simpler App Tab Manager."
    ]
  },
  {
    version: "2.1.0",
    title: "What's new in SaralForce 2.1",
    items: [
      "Object Builder 2.0: formula, roll-up, auto number, geolocation, time, rich text and encrypted fields; dependent picklists; validation rules, list views and compact layouts; edit existing objects; field access for profiles or a new permission set.",
      "Run Apex returns the exact debug log of each run, with a Limits view and Go to line for errors.",
      "Test runner: live progress, failures with stack traces, AI explanations, and covered / uncovered lines.",
      "New API Explorer for REST, Composite, Tooling and SOAP calls.",
      "Show All Data: related records and field history. Records follows the Salesforce page with Reload page.",
      "Metadata → Schema → Data quality: fill rates, outliers and duplicates, with an AI review. Messages now scroll into view."
    ]
  },
  {
    version: "2.0.0",
    title: "SaralForce 2.0",
    items: [
      "New Metadata tab: readable overviews of Apex, triggers, pages, LWC and Aura bundles, flows, validation rules and custom metadata, plus New from real templates.",
      "Validation rules: edit in place, switch on or off, and let AI write the formula.",
      "New Access tab: compare profiles and permission sets, audit risky access, and approve or reject requests.",
      "SOQL autocomplete as you type, plain English to SOQL, and paging through every fetched row.",
      "Users: live search, assign or remove permission sets, and a 'why can this user see it?' check.",
      "Flows now read step by step, and tools are grouped in two rows."
    ]
  },
  {
    version: "1.7.0",
    title: "What's new in SaralForce",
    items: [
      "Guided tours: use the ? button to replay them any time.",
      "The panel now follows your device's light or dark theme.",
      "Bulk API imports fixed, and Data API imports send 200 records per call.",
      "AI providers updated for the latest models, with a model list loaded from your key.",
      "Safer by default: confirmations before resets, deletes and aborts."
    ]
  }
];

export function releaseNotesTour(notes) {
  return {
    id: "whats-new",
    steps: notes.map(n => ({
      title: `${n.title} (${n.version})`,
      body: n.items.map(i => `• ${i}`).join("\n")
    }))
  };
}
