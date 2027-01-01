# SaralForce 2.0 — Feature Guide

A complete, tool-by-tool reference of everything SaralForce can do: what you can **see**,
what you can **change**, how to do it, and where the limits are.

> **Legend**
> 👁 = read-only (looks, never changes the org) · ✏️ = changes data or setup in the org ·
> ✨ = uses AI (needs your own provider key in Settings) · 🔒 = asks for confirmation first

---

## Contents

1. [Getting around](#1-getting-around)
2. [AI Object Builder](#2-ai-object-builder)
3. [Records](#3-records)
4. [SOQL](#4-soql)
5. [Run Apex](#5-run-apex)
6. [Export](#6-export)
7. [Import](#7-import)
8. [Logs](#8-logs-debug-logs)
9. [API Explorer](#9-api-explorer)
10. [Code Coverage](#10-code-coverage)
11. [Users](#11-users)
12. [Access](#12-access) — Compare · Sharing settings · Risky access · Approvals
13. [Metadata](#13-metadata) — Apex · Triggers · Visualforce · LWC · Aura · Flows · Validation Rules · Custom Metadata · Schema · Org Handbook · New · package.xml
14. [OmniStudio](#14-omnistudio-) — Data Mappers (explore, check, compare across orgs, search) · more coming
15. [Org Info](#15-org-info)
16. [App Tab Manager](#16-app-tab-manager)
17. [SandShift (release center)](#17-sandshift-release-center) — Compare orgs · Changes · Package · Deploy · Manual steps · History · Impact · Sandbox Studio · GitHub
18. [Settings & AI providers](#18-settings--ai-providers)
19. [Safety, privacy and limits](#19-safety-privacy-and-limits)
20. [Quick "can I…?" answers](#20-quick-can-i-answers)

---

## 1. Getting around

| Feature | What it does |
|---|---|
| **Launcher button** | A floating SaralForce button on every Salesforce page opens the side panel. A one-time tip points it out on your first visit. **Drag it** anywhere if it covers something on the page: it stays there on every Salesforce tab, and **right-click** puts it back on the right edge. |
| **Two-row tool bar** | Top row = Records, SOQL, Run-Apex, Export, Import, API Explorer, Logs, Users, Code Coverage. Bottom row = Access, Metadata, OmniStudio, Org Info, App Tab Manager, SandShift. Each row stays on one line; tabs tighten as the panel narrows. A glass divider separates them; nothing scrolls sideways. |
| **Header buttons** | **AI Object Builder ⇄ Inspector** switch · **Show / Hide API Names** · 🔍 **Jump to anything** · **Theme** (System → Light → Dark) · **?** Help menu · user initials. |
| **Jump to anything** (Ctrl+K, ⌘K on a Mac) | With the panel in focus, type a few letters to open a **tool** (or a kind of metadata, or an AI builder), an **object** (in Records, as a SOQL query, or in Object Manager), a **record** found by name (accounts, contacts, leads, opportunities, cases, users and your recent custom objects), or one of about 60 **Setup pages**. Paste a record Id to open that record; **Shift+Enter** on a record shows all its fields. Empty, it lists what you used last. |
| **Show API Names** 👁 | Adds each field's API name next to its label on the Salesforce record page behind the panel. The button changes to *Hide API Names* only once names are actually showing. |
| **Help menu (?)** | Take the tour · Tour this tool · What's new · Open Settings · **Help** (opens the GitHub issues page). |
| **Guided tours** | Welcome tour on first open (tools don't pop up their own tips; use **? → Tour this tool**), an Object Builder tour, a Settings tour after install, and a "What's new" card after each update. Replay any time from **?**. |
| **Remembers your place** | The last tool, your queries, filters and results are kept when you close and reopen the panel. |
| **Messages come to you** | When an action finishes with a success, warning or error message (e.g. *trace flag created*, an import error), the panel scrolls to it and flashes it once. |
| **Empty panes** | Blank areas (Users before you pick a user, Access Compare and Risky access, Approvals with nothing pending, Run-Apex before a run, API Explorer before you send a request, Logs before you load any and its AI pane, the Export preview, App Tab Manager before you pick an app) show a small original illustration with the SaralForce wolf (a 5 KB image) and what to do next. |
| **Progress comes to you** | When you start something with a progress bar (deploy, validation, compare, import, coverage run), the panel scrolls to the bar so you can watch it. |
| **Theme** | Follows your device's light/dark setting by default; the header button overrides it. |

---

## 2. AI Object Builder ✨

Design a custom object by describing it in plain English, then deploy it.

| You can | Details |
|---|---|
| Describe an object | e.g. *"support tickets linked to accounts, with priority and status"*. The AI proposes label, API name, every field, data types, required flags, picklist values and Lookup / Master-Detail relationships. |
| **23 field types** | Text, Text Area (plain, long, **rich**), Number, Currency, Percent, Date, Date/Time, **Time**, Checkbox, Picklist, Multi-Select Picklist, Email, Phone, URL, Lookup, Master-Detail, **Formula**, **Roll-Up Summary**, **Auto Number**, **Geolocation** and **Text (Encrypted)**. Picklists can use a **global value set** or depend on a **controlling field**. |
| ✨ **Enhance Prompt** | Turns a one-liner into a full design brief (purpose, fields, volumes, relationships, security). **Accept** or **Discard**. |
| ✨ **Ask AI** (in Plan) | "add a resolution notes field", "make Priority required", "add a rule that Due Date can't be in the past" — the plan updates; nothing is deployed. |
| **Plan mode** | Edit object label, API name, sharing model and every field inline. **⚙** on a field opens its details: length, decimals, picklist values and default, global value set, controlling field with a **dependency matrix**, related object and delete behaviour, formula and return type, roll-up operation, auto-number format, help text and **track history**. |
| **Object settings** | Track field history, reports, activities, search, Chatter feed; **validation rules**, **list views** and a **compact layout** — all created with the object. |
| **Field access** | Who gets read/edit on the new fields: **My profile** (also gets Read/Create/Edit on the object, so its tab shows in your App Launcher), the **tab visibility profiles**, or a **new permission set** (object + field access, assigned to you). Formula, roll-up and auto-number fields get read-only access. |
| ✎ **Edit an existing object** | Search your custom objects by label or API name and load one. Add fields, rules and list views beside its fields, and edit the existing fields too: label, description, help text, required, length / decimals, and new picklist values (saved to the field on deploy; API name and type stay; removing picklist values is done in Setup). |
| **Undo / Redo** | ↶ Undo and ↷ Redo every plan change, AI changes included (Ctrl+Z / Ctrl+Y outside text boxes). |
| **Show in app** | Deployment Targets → pick a Lightning app; the new tab is added to its navigation bar (like Setup's "Add to Custom Apps"). Remembered for next time. |
| **Your access & App Launcher check** | After deploy, SaralForce reads what Salesforce actually applies for you (tab exists, tab setting on your profile / permission sets, object access, the App Launcher list, the app) and repairs it — adding the tab setting on your profile, or an "<Object> Access" permission set — and saves the tab again with a real change (like Setup → Tabs → Edit → Save), because Salesforce only applies API-written tab visibility to the App Launcher when the tab is saved. If it still is not there, **Save in Setup ↗** opens that tab's edit page — click Save, then **Check again**; then shows a ✓/✕ checklist with **Fix it**, **Check again** and **Copy details**. |
| **Build mode** ✏️ | Locks the plan and deploys: creates the object, the fields (controlling picklists before dependents, roll-ups last), field access, every page layout of the object, validation rules, list views, compact layout and the tab. |
| Chat history | Earlier designs are saved; reopen or start new. |
| Hand-off | After deploy, jump to **App Tab Manager** to put the new tab into an app. |

---

### AI Admin ✨

A tab next to the Object Builder (**Builder** → **✨ AI Admin**). Describe what you want in plain words.

| Step | Details |
|---|---|
| Understand | It names what it understood ("A report"); several things in one request become steps you create or skip one by one. |
| Questions | At most a few at a time, with quick answers and **Use your best guess** (anything skipped uses it). |
| Kinds | **Report** (type, format, columns, filters, scope, date range, grouping, chart, folder), **report folder & sharing**, **dashboard** from reports, **list view**, **record** (one to 10 records of any object: "create a new account with name Saralforce"; lookups named by the related record's name), **permission set** (object and field access, assigned to users; Salesforce's access rules checked first), **public group or queue** (members, nested groups, the objects a queue holds). Custom object, validation rule, Apex, trigger, LWC and SOQL requests open the builder that already does them, with the request filled in. |
| Preview | A plain summary, **Edit** and **Change with AI**; a report runs once without saving and shows its first rows. Record data from previews never goes to the AI. |
| People | Users named in a request ("assign it to Priya") are matched in your browser by name, username, alias or email; the user list is never sent to the AI. |
| Nothing matched | It says which parts it can't build yet and offers example requests to try with one click. |
| Create | Only after you confirm; all or nothing (a step that fails removes what it already made); then **Open ↗**, **Undo** (while the panel is open) and **Build something related**. Recent builds are listed on the start screen. |

### ⚡ AI Flows ✨

A Builder tab (**Builder** → **⚡ AI Flows**) that turns plain English into a real Salesforce Flow.

| Step | Details |
|---|---|
| Describe | Instructions or a sample card (Salesforce's four plus before-save defaults and stop bad data). AI Admin hands flow requests here. |
| Plan | Title, when it runs, each step, notes (fault handling, limits); up to three questions with quick answers; **Create Flow** or **Edit Plan** (type a change). |
| Build | The AI writes a compact spec; SaralForce compiles it into Flow metadata (connectors, text templates for merge fields, formulas, Auto-Layout). Grounded on the objects' fields and picklist values; no record data. |
| See | A diagram drawn from that metadata (simple or technical view, zoom, fit); click a step for its settings; **Steps** in plain words; **Metadata** shows the Flow XML. |
| Check | Fields, picklist values, required fields on create, references ($Record, $Record__Prior, steps, variables, formulas), before-save rules, unreachable steps, record changes inside loops. **Fix it** fixes clear problems directly, otherwise with the AI. **Validate in Salesforce**: a validate-only Metadata API deploy (sandboxes skip Apex tests). |
| Chat | **✨ Chat about this flow** in two modes: **Plan first** (the reply lists the changes, then **Apply** or **Discard**) and **Do it** (applied at once, with the list of what changed). Questions such as "why can't I save?" get an answer. Problems that block saving are listed above the chat with **Fix it**. |
| Salesforce's own Flow AI | **Open Salesforce's Flow AI ↗** copies the instructions and opens a new flow in Flow Builder, where "Build flows with AI" runs (it needs the Headless 360 MCP Server activated in Setup and uses Flex Credits). |
| Save | Tooling API, as a Draft (inactive); a flow with the same API name gets a new version. Then **Open in Salesforce** (Flow Builder, that version), **Activate** (typed confirm), **Undo** (deletes the version), or change it and save another version. |

Kept per org for a day, like AI Admin. **Change an existing flow:** Pick a flow… opens a record-triggered, scheduled or autolaunched flow, draws it and lets you chat about it; steps AI Flows can't describe exactly are kept untouched, and saving adds a new Draft version (Undo puts the previously active version back). **🛡 Add fault handling** gives every step that can fail a fault path that emails the error or stops the save. Later: screen flows; an optional Salesforce Headless 360 MCP engine later (it needs an External Client App and OAuth in each org).

## 3. Records

Open the record (or list) you are looking at in Salesforce, inside the panel.

| You can | Details |
|---|---|
| 👁 View a record | Detects the record on the current Salesforce page automatically (record Id, object, fields with label, API name, type and value). |
| ↻ **Reload page** | Moved to another record in Salesforce while the panel was open? The button turns blue (*The Salesforce page changed*); click it — or **Refresh** — to load the page you are on now. |
| 👁 Load any object | **Load Object** by API name to see its details: total records, last updated, fields (Standard / Custom). **Refresh** reloads. |
| Quick Overview | Key facts of the record or object at a glance. |
| ✏️ Edit fields in place | Click a value (**Click to edit**), change it, **Save**; unsaved changes are marked. |
| 👁 Show All Data | Every field of the record in a popup (Esc to close), including fields not on the layout; editable there too. |
| 👁 **Related** | Parent records (lookups, with names) and every child list with a record count; expand a list to see the newest 50 and click one to open it. **‹ Back** returns along the trail (e.g. *Account › Contact*). |
| 👁 **History** | Field history as a timeline (who changed what, old → new), when history tracking is on for the object. |
| Export Records | Download the record's fields as CSV. |
| Tooling API | Toggle to open setup records (e.g. a CustomField, Layout, Flow) that only the Tooling API serves — tried automatically when the standard API can't. |
| Open in Salesforce ↗ | Jump to the record in a new tab. |

---

## 4. SOQL

A query workbench with an editor, field explorer and results grid.

| You can | Details |
|---|---|
| Write & run | Syntax-highlighted editor with line numbers. **Ctrl+Enter** runs, **Ctrl+/** formats. |
| **Autocomplete** | Suggestions as you type: objects after `FROM`, fields, relationship paths (`Owner.Profile.Name`, up to 5 levels), child relationships inside sub-queries, `FIELDS(ALL)`, `COUNT()` and clause keywords. Arrow keys move, **Enter/Tab** accepts, **Esc** closes. |
| Field explorer | Fields of the `FROM` object grouped by Standard / Custom / Relationships / Picklist / Formula. Click to insert. **Ctrl+Space** inserts every field. |
| Tooling API / Recycle Bin | Toggles: query setup objects, or include deleted rows (`queryAll`). |
| ✏️ **Restore from the Recycle Bin** | With Recycle Bin on, tick deleted rows and press **Restore selected** (the query needs `Id`). SaralForce checks which ones are still in the Recycle Bin, asks, and restores them with SOAP `undelete()`, 200 per call, with progress, **Stop** and result files. Child records deleted along with them come back too. |
| **Plan** | Asks Salesforce how it would run the query, without running it (query plan, a Salesforce Beta): whether it is selective, which index leads, what each plan costs, and why other filters could not use an index. ✨ **How do I make it faster?** suggests a better filter or an index. |
| Results | Sort by any column, search inside results, tick rows, **Download** CSV (ticked rows or all). |
| **Paging** | 300 rows per page with Prev/Next; every fetched row is reachable. |
| **Fetch more rows** | When a query returns more than 20,000 rows, continue from where it stopped (honest "x of y" totals). |
| Show All Data | Click an **Id** to open the full record; ✏️ edit and save from there. |
| History & Saved | Last 20 queries; save queries with a label. |
| ✨ **Write SOQL** | (When *Enable LLM assistance* is ticked) describe what you want — the AI writes a query using your org's real fields and picklist values. **Use & Run**, **Use query** or **Dismiss**. |
| ✨ **Explain** | Plain-words explanation of the query in the editor. |
| ✨ **Suggested fix** | When a query fails, the AI explains the error and proposes a corrected query (**Apply & Run**). |

---

## 5. Run Apex

| You can | Details |
|---|---|
| ✏️ Execute anonymous Apex | Terminal-style editor; **Ctrl+Enter** to run (a second press while running is ignored). **Tab / Shift+Tab** indent and un-indent. |
| Execute Highlighted | Run only the selected lines; error line numbers still point at the right line in the editor. |
| One call, exact log | Runs through the Apex API and gets that run's own debug log back — no trace flag, no guessing which log is yours. Falls back to the REST API when the org blocks it. |
| Log level & timeout | Choose before running. |
| Quick Templates · Saved · Recent scripts | Reuse code. |
| Execution Results | Debug log with event filters, Debug-only view, raw trace, **Download Log**. **Go to line N** jumps to a compile or runtime error. |
| **Limits** | CPU time, SOQL queries, DML, heap and the other governor limits the run used, as bars (amber/red when close). |
| ✨ **Use AI** | Checks code for compile errors before running; shows a suggested fix (**Apply & Run**) or **Run anyway**. |

---

## 6. Export

| You can | Details |
|---|---|
| Build the query | Object picker, Field Explorer (Standard / Custom / Relationship / Formula), editor with autocomplete, **Validate**, **Format Query**, query examples. |
| Preview | **Run Preview** pages through real results with sorting; **Load more from server**. |
| Choose the API | **Data API** (synchronous) or **Bulk API 2.0** for very large exports (job tracking, **Cancel Job**). |
| Row limit | **Data API**: the Row limit setting is added as `LIMIT` when the query runs. **Bulk API 2.0**: no automatic limit, the job returns every row. A `LIMIT` you type yourself is kept in both. The line under the editor says which applies. |
| Output | CSV, Excel or JSON. CSV options: delimiter (comma, semicolon, tab, pipe), line endings, UTF-8 / UTF-8 with BOM (Excel), quoting, date format. |
| Spreadsheet safety | Cells starting with `= + - @` get a leading apostrophe so spreadsheets don't run them as formulas. **Import** takes exactly that apostrophe off again, so an exported file can be imported back unchanged. |
| Save Export · history | Saved exports and recent runs per org. |

---

## 7. Import

| You can | Details |
|---|---|
| ✏️ Operations | **Insert, Update, Upsert, Delete** 🔒 (deletes always confirm). |
| Load a CSV | Drag & drop, choose a file, or paste. CSV settings (delimiter, line endings). A malformed file (a stray quote inside an unquoted value, or a row with more cells than the header) is not loaded; the row numbers are shown. |
| Field mapping | Auto-suggested, editable, **saveable templates**; External ID for upserts. The import does not start while a column is mapped to an unknown field or two columns are mapped to one field; the columns are named. |
| Lookups by external Id | **Find by** on a mapped lookup: match the parent by an external Id (or another field Salesforce can find records by) instead of its Salesforce Id, e.g. Contacts to Accounts by ERP number. A column headed `Account.ERP_Id__c` maps itself. Salesforce finds the parent, in both the Data API and Bulk API; a value it can't find fails that row. Lookups that can point at several objects are written `Lead:Who.Ref__c`. |
| Numbers | `1234.56` or `1,234.56`. A comma is only accepted as a thousands separator: rows with `12,5` or `1.234,56` are a **Validate Data** error and are never sent, even without validating. |
| **Validate Data** | Checks the file before sending; **Download error CSV**. |
| Duplicate check | Optional run before importing. |
| Engines | **Data API** — sObject Collections, up to 200 records per call (live progress, **Stop**). **Bulk API 2.0** — ingest job with live tracking and **Cancel Job**. |
| Runs in the background | An import goes on while you use other SaralForce tools; its progress and results are there when you come back. One import at a time. |
| Closing the panel | A **Bulk** job runs in Salesforce: close the panel, open Import again later in this browser and it is followed again by its job id. A **Data API** import (and a Bulk upload) needs the panel open: you are warned before closing, and on return Import says what was saved, which rows have an unknown outcome and what was not sent. |
| Result files | Success / Failed / Unprocessed files pulled from Salesforce (also when a job ends as Failed), with real record Ids for upserts, plus **records not sent**. If a file cannot be fetched, the counts come from the job and **Get result files** tries again. |
| **Outcome unknown** | If the connection breaks or times out during a Data API call, Salesforce may have saved those rows. They are not called failed: the import stops, and they are listed in their own file so you can check them in Salesforce before importing again. |
| ✏️ **Undo an import** | **Keep an undo copy** (on by default) copies the old values of the records an insert, update or upsert will change, before anything is sent; if that fails, nothing is imported. **Undo…** shows what it would do first: created records are deleted (to the Recycle Bin), changed records get their old values back in the fields the import changed. Only rows Salesforce confirmed as saved count as the import's. Records changed again since, and records that changed without that confirmation (the connection broke), are left alone unless you tick them. An import that is still running, here or in another tab, can't be undone; one whose panel was closed is finished from its Bulk job or its notes first. The last 5 imports per org, for 7 days, up to 50,000 rows (upsert: 10,000), kept in this browser. Old values are encrypted with your **Org Logins PIN**: importing never asks for it, undoing does. Without a PIN an import can be undone until the browser closes. **Forget** deletes a copy. Triggers and flows run again on undo; emails and records made by automation are not taken back. Undoing a **delete** brings the records that are still in the Recycle Bin back. Hard deletes can't be undone. |

---

## 8. Logs (Debug logs)

| You can | Details |
|---|---|
| ✏️ Trace flags | Create / manage trace flags for a **user** or an **Apex class** for a chosen window. |
| 👁 Load logs | Recent `ApexLog` rows; view, **Download**. |
| Search | Search across every loaded log body. |
| ✏️ Delete 🔒 | Single or **Delete All Logs**. |
| ✨ **AI Quick Analysis** | One click per log: *What happened*, *Errors*, *Debug highlights*, *Next step*. Cached per log; **Re-run** for a fresh answer. |
| ✨ **Ask AI About This Log** | A chat about one log. |

---

### 8.1 Profile a log ⏱ ✨

Open a log and switch **Lines → ⏱ Profile**:

| You get | Details |
|---|---|
| Summary | Total time, CPU, SOQL, DML, callouts, method calls. |
| Hot spots | The same query or DML repeated in a loop (with line and method), very large queries, slow callouts, limits over 70%, errors. |
| Timeline | Code units, methods, queries, DML and callouts as bars on one time scale. |
| Slowest methods | By own time or total time, with call counts. |
| Queries / DML / Callouts | Times run, rows, time and line. |
| ✨ How to speed this up | AI suggestions from the summary (the raw log is never sent). |

The log needs timing events: Apex Code at FINE or Apex Profiling at INFO.

### 8.2 Event monitor 📡

The **Events** tab shows platform events and change data capture live.

| You can | Details |
|---|---|
| 👁 Watch | Add up to 10 platform events (your own, or Salesforce's such as `BatchApexErrorEvent`), change events or channels (pick from the list or type one, e.g. `/data/My__chn`), then **Watch**. One that Salesforce refuses is named; the others go on. It goes on while you use other tools and stops when SaralForce closes. |
| Start with | New events only, all that Salesforce still has (up to 72 hours), or events after a replay Id. |
| Pause · Resume | **Resume where I paused** also brings the events sent in between, for every event you had already received one of; for the others it says that it can't. After a lost connection this happens by itself; where a gap can't be filled, it says so. |
| Filter · CSV | Search any field or value; open an event for its full JSON; download the listed events. The newest 2,000 are listed. |
| ✏️ Publish test event | Prefilled from the event's fields. Always asks first: triggers, flows and outside systems react to it for real. |

Every delivered event counts toward the org's daily event allowance, which the tab shows. Change events
arrive only for objects selected in Setup → Change Data Capture. Uses the Streaming API (CometD).

## 9. API Explorer

Call any Salesforce REST or SOAP API with your current session.

| You can | Details |
|---|---|
| 👁 / ✏️ REST & Composite | GET, POST, PATCH, PUT, DELETE 🔒 to any path; JSON body with **Format**. Presets for org, data, composite, Tooling and Apex REST calls (API version filled in). |
| SOAP | Partner, Metadata and Apex APIs with a ready envelope; your session is added only when sending. |
| Response | Status, time, size, body and headers; **Copy** or **Download**. Paths inside a JSON response are links — click to GET them. |
| History | The last 30 calls, per org. |

---

## 10. Code Coverage

| You can | Details |
|---|---|
| 👁 Coverage per class/trigger | Covered vs. uncovered lines and %, summary, filter test classes, search. |
| 👁 **Lines** | The class or trigger source with covered lines green and uncovered lines red; **First uncovered line** jumps there. |
| ✏️ Run tests | **Run All Tests** or **Run specific test class**. Live progress per class, **Abort** 🔒, then passed / failed / skipped per method. |
| Failures | Message and stack trace for each failing method, failures first. |
| ✨ **Explain failure** | Why the test failed, where, and how to fix it — using the test method and the code under test. |

---

## 11. Users

Search, inspect and manage users.

### 11.1 Find users

| You can | Details |
|---|---|
| **Live search** | Type a name, username, email or alias — the list narrows on every keystroke and the whole org is searched after a short pause. **Esc** clears. |
| Filters | By **Profile** and **Role**. Paged list with Active / Inactive badges. |

### 11.2 Inspect a user (detail sub-tabs) 👁

| Sub-tab | Shows |
|---|---|
| **Details** | User information, account & login, recent **login IP**, Is Active, **Is Frozen**. |
| **Permission Sets** | Every directly assigned permission set and permission set group (labelled *Set* / *Group*). |
| **Access Check** | *Why does this user have access?* — see 11.4. |
| **Groups** | Public groups and queues the user belongs to. |
| **Profiles** / **Roles** | The profile and role (with Ids). |
| **Settings** | Language, time zone, locale, email encoding, active flag. |

### 11.3 Change a user ✏️

| Action | Details |
|---|---|
| **Assign** a permission set or group | Pick from the dropdown on **Permission Sets** → **Assign**. Already-assigned ones are hidden. |
| **Remove** a permission set or group 🔒 | **×** next to it; asks first, takes effect immediately. |
| **Login As** | Opens Salesforce logged in as that user (needs "Login as any user" enabled in the org). |
| **Login to Experience Site** | For community users, when live sites exist. |
| **Freeze / Unfreeze** 🔒 | Blocks or restores login. You cannot freeze yourself. |
| **Reset Password** 🔒 | Sends Salesforce's password-reset email. |
| **Enable Logs** | 30-minute debug trace for the user. |
| **Clone User** | Wizard: choose what to copy (profile, role, permission sets **and permission set groups**, public groups/queues), enter the new user's details, confirm, create. |
| Copy Id · View in Salesforce | Quick links. |

### 11.4 Access Check — "why can this user see it?" 👁

Pick what to check, type it, **Check**:

| Check | Answers | Example |
|---|---|---|
| **Object** | Read / Create / Edit / Delete / View All / Modify All — and **which** profile, permission set or group grants each. | `Account` |
| **Field** | Read / Edit and the sources. | `Account.AnnualRevenue` |
| **System permission** | Whether the user has it and from where. | `PermissionsModifyAllData` |

It looks at the user's profile **plus** every permission set and permission set group
they hold, shows the **effective** result (✓ / ✗ per permission) and lists each source.

> **Note** — Users lets you *check* object, field and system permissions and *change*
> which permission sets / groups a user has. Editing the object or field permissions
> **inside** a profile or permission set is done in Salesforce Setup (use **Access →
> Compare** to see exactly what each one grants).

---

## 12. Access

A small menu at the top: **Compare · Sharing settings · Risky access · Approvals**.

### 12.1 Compare 👁

| You can | Details |
|---|---|
| What you compare | Chips above both sides: **Profiles & permission sets** · **Users** · **Roles & groups**. Both sides use the same kind; switching asks first because it clears the picks. |
| Users (effective access) | Each user's access combined from their profile, permission sets and permission set groups (granted if any of them grants it), plus **General** rows: profile, role, user license, active. A **Where it comes from** column says which profile or permission set grants each difference ("Modify All Data: from Profile: System Administrator"). **＋ Same as left** finds the same person in the other org by e-mail, or by username without the sandbox suffix. |
| Roles & groups | Roles, public groups and queues. **Settings** (role: reports to, opportunity / case / contact access for account owners; group: include bosses; queue: e-mail), **Members** (users by username without the sandbox suffix, groups, roles, roles & subordinates; for a role, its users) and **Queue objects**. **＋ Same as left** matches by API name. |
| Sharing rules | Each org's criteria, owner, territory and guest sharing rules (read with the Metadata API), when the two sides are in different orgs. One row per rule ("Criteria · Status equals Open → Role & subordinates Sales_Manager · Read/Write"); **What differs** says which org lacks it, or only the part that changed ("Demo: Read Only · UAT: Read/Write"). |
| Two sides | **Compare** (left) and **With** (right), each with its own **org** (this one or any org you're logged into in this browser), search and picked items; up to 5 in all, any mix of **profiles**, **permission sets** and **permission set groups**. **＋ Same as left** picks the left side's items, found by name, in the right side's org: the quickest way to put a sandbox profile next to production's. |
| What to compare | Chips to turn sections on or off: **General** (user license, kind) · **System permissions** · **Object permissions** · **Field permissions** (Read / Edit per field) · **Tab settings** · **Assigned apps** · **Apex class access** · **Visualforce page access** · **Custom permissions** · **Connected app access** · **Flow access** · **Sharing defaults** (each org's internal / external org-wide defaults per object, when the two sides are in different orgs). Sections with no differences are listed on one line. |
| Only differences | Hide rows where all items agree (on by default). |
| Readable differences | A summary line ("4 differences: 2 system permissions, 2 object permissions"), a **What differs** column in plain words ("Create, Edit, Delete: only in Production", "No access in UAT"), object access as Read / Create / Edit / Delete / View All / Modify All labels with the ones that differ in green, Yes / No for system permissions and apps, "Not set" for tabs. Columns are named by org when the same item is compared across orgs (with Sandbox / Production when two org names look alike). The CSV includes What differs. |
| Filter | Find a permission or object by name. |
| Download CSV | The whole matrix. |

### 12.2 Sharing settings 👁

Setup's **Sharing Settings** page in two orgs side by side (a sandbox against production, say), section by section, with **What differs** in the last column.

| You can | Details |
|---|---|
| Two orgs | **From org** and **Compare with org**: this org or any org you're logged into in this browser. |
| What to compare | **Org-wide defaults** (default internal and external access per object, as on the Setup page) · **Other settings** (external sharing model, manager groups, standard report visibility, portal / site user visibility, secure guest record access and every other Sharing setting, new ones included) · **Sharing rules** (owner, criteria, guest and territory, under their object) · **Sharing sets** (which Experience Cloud profiles reach which records, per object) · **Restriction & scoping rules**. Rules and sets are read with one Metadata API retrieve per org. |
| Page by page | **Manage sharing settings for**: all objects or one object, like the Setup dropdown; objects that differ are tagged, and ◀ ▶ step through them. |
| Readable differences | A summary line ("8 differences: 3 org-wide defaults, 1 other setting, 2 sharing rules…") and, per row, "Internal: Private → Public Read Only", "On → Off", "Only in Production" or only the part of a rule that changed ("Read Only → Read/Write"). **Only differences** and a filter; **Download CSV**. |
| Not compared | "Grant access using hierarchies": Salesforce doesn't expose it through any API (it is always on for standard objects). |

### 12.3 Risky access 👁 ✨

| You can | Details |
|---|---|
| **Run check** | Finds **active** users holding powerful permissions: Modify All Data, View All Data, Manage Users, Author Apex, Customize Application, Manage Profiles & Permission Sets, Assign Permission Sets, Reset Passwords, View Setup, Export Reports. |
| Per permission | How many users hold it and which profiles / permission sets grant it. |
| Per user | Users ranked by how many risky permissions they hold, and via what. |
| ✨ **Summarize with AI** | A short report: summary, highest risks, who to review, next steps. |

### 12.4 Approvals ✏️

| You can | Details |
|---|---|
| Status banner | *"No pending approvals — you're all caught up!"* or *"N approvals waiting for you"*. |
| **Assigned to me** | Your inbox — items assigned to you **and** to queues/groups you belong to. Shows record (link ↗), object, approval process, who submitted, days waiting. |
| **All pending in org** | Every pending request and its current approver (admin view). |
| **Submitted by me** | Your recent submissions with status (Pending / Approved / Rejected). |
| **Approve / Reject** 🔒 | With an optional comment; asks first. |
| **Submit for approval** | Search your *recently viewed* records (or paste a record Id), add a comment, **Submit**. **Open Full Page ↗** opens the record. |
| Refresh · **Open Inbox ↗** | Reload, or open Salesforce's approval list. |

---

## 13. Metadata

Browse, understand, create and change org metadata. Pick a kind from the chips at the
top (each shows a count); **＋ New …** on the right creates one of that kind.

### 13.1 Common to every kind

| You can | Details |
|---|---|
| Search the list | Filter by name or details. Drafts (not yet deployed) appear on top with a **NEW** badge. |
| **Overview** 👁 | A readable summary built from the source (details per kind below). |
| **Source** 👁 | The code with line numbers and highlighting. |
| ✨ **Explain** | Plain-words report: what it does, when it runs, data it touches, risks. |
| **Open in Setup ↗** | Jump to the item in Salesforce Setup (Flow Builder for flows). |
| **＋ package.xml** | Add to the package.xml basket (see 13.12). |
| Copy source | To the clipboard. |
| **⛶ Full screen ↗** | Opens the inspector in its **own browser tab**, straight on this item (same tool, kind and selection), so code and details get the whole screen. Also on drafts in the draft editor. |

### 13.2 Apex classes 👁

**Overview**: access, **sharing mode** (warns when missing), virtual/abstract, test class,
annotations (e.g. `@RestResource`), extends / implements · counters: methods, fields,
**SOQL**, **DML**, callouts, `@AuraEnabled`, invocable, test methods · **method table**
(name, parameters, return type, access, annotations) — **click a method to jump to its
line** · fields & properties · inner classes.

### 13.3 Triggers 👁

**Overview**: the object · all 7 events with the ones it runs on highlighted · handler
classes it calls · trigger context it uses (`Trigger.new`, `oldMap`…) · counters, with a
warning when SOQL/DML sits directly in the trigger.

### 13.4 Visualforce pages 👁

**Overview**: standard controller / controller / extensions, render-as (e.g. PDF),
Lightning stylesheets · components used (with counts) · merge fields shown.

### 13.5 Lightning Web Components (LWC) 👁

**Overview**: where it can be used (**exposed in builders**, targets such as RecordPage,
AppPage, Community), API version, description · **public properties** (`@api`) · **data**
(Apex methods imported, `@wire` adapters) · child components used · behaviour (events
fired, navigation, toasts, Lightning modules).
**Bundle** tab: file tree (html, js, helpers, css, svg, js-meta.xml) with the code beside
it. Long file names wrap; the part that differs is in bold.

### 13.6 Aura components 👁

**Overview**: interfaces implemented, Apex controller · **attributes** table (name, type,
default) · handlers and registered events · controller actions · child components.
**Bundle** tab: component, controller, helper, renderer, style, design, docs, svg.

### 13.7 Flows 👁

| You can | Details |
|---|---|
| **Steps** | **Start** card (what starts it: object, created/updated/deleted, before/after save, entry conditions, schedule) then every element **in order**, numbered, with plain-words details (what it reads, sets, updates, which action) and **where each decision branch goes**. Unconnected elements listed separately. |
| Versions | Switch between versions (active one marked ●). |
| Outline · Metadata JSON | A text outline, or the raw flow metadata. |
| 🔍 **Flow Scanner** | **Scan** checks every active flow (or all) with fixed rules, no AI: Get Records, saves, actions or subflows inside a loop, updates or deletes without conditions, Get Records without conditions, no fault path, hard-coded record Ids and org addresses, running without sharing, a second save of the record that started the flow, Process Builder processes, old API versions, elements that never run. Worst first, filter by problem, **Download CSV**. One API call per flow. Flows from installed packages are counted but not scanned (only their publisher can change them); your own namespace's flows are. Flows that can't be read are listed as not checked. It goes on while you use other tools. |
| **Check** (per flow) | The same findings for one flow and version, with why each matters and how to fix it. ✨ **How to fix these** sends the flow's outline and the findings to your AI provider and returns the steps for that flow. Nothing is changed. |

### 13.8 Validation rules ✏️ ✨

| You can | Details |
|---|---|
| 👁 Read it | **Blocks the save when this is TRUE** — highlighted formula, the **fields** it uses (with labels; unknown names flagged) and **functions**. **What the user sees** — a preview of the Salesforce error ("We hit a snag…") and which field it shows on. **About** — description and status. |
| **Enable / disable** | The **Active** switch turns the rule on or off immediately. |
| **Edit rule** | Change formula, error message, error field (dropdown of the object's fields) and description → **Save rule**. |
| ✨ **Use AI** | Describe the rule or the change (*"close date can't be in the past when stage is Closed Won"*, *"let admins skip it"*). The AI writes the formula, message, error field and description from the object's real fields and explains when it blocks the save. Review, then save. |
| Managed rules | Rules from managed packages show 🔒 and can't be changed (Salesforce rule). |

### 13.9 Custom Metadata Types ✏️

| You can | Details |
|---|---|
| 👁 Browse types | Every `__mdt` type in the org. |
| 👁 **Records** | All records with **every field value** (like Setup → *Manage Records*), searchable. |
| 👁 **Fields** | Field API name, label, type, required. |
| ✏️ **Edit records in place** | **✎ Edit records** turns the table into an editable grid — change labels, tick/untick checkboxes (e.g. turn a feature flag's `Enabled` on or off), pick picklist values, type numbers/text/dates. Changed cells are highlighted; **✓ Save** writes all changed records at once. |
| ✏️ **＋ New record** | Form built from the type's fields: label, record name (auto-filled), every value, *Protected* option. |
| ✏️ **Delete record** 🔒 | 🗑 on the row; asks first. |
| ✏️ **New Metadata Type** | Label (API name and plural fill in automatically), visibility (Public / Protected / Package-protected), description and **fields** (Text, Checkbox, Number, Percent, Date, Date/Time, Email, Phone, URL, Text Area, Long Text Area; required). |
| Export | **Download CSV** of records · **Copy SOQL** · add the **type** or **single records** to package.xml. |
| Managed records | Records from managed packages are locked 🔒. |

> Custom metadata has no on/off switch of its own — "enabling" usually means changing a
> record's value (for example a checkbox field), which the editable grid does.

### 13.10 Agents (Agentforce) 👁 ✨

| You can | Details |
|---|---|
| List | Every Agentforce agent of the org with its versions; the active version opens first (●). |
| Agent | Its subagents (topics) with scope and instructions, the actions of each, and the flow, Apex class or prompt template behind every action. Actions shared between agents are looked up too. |
| Access | The user the agent runs as, its permission sets and object permissions, a warning for Modify / View All Data, and Apex actions that user is not allowed to run. |
| Raw metadata | The files as Salesforce returns them. Anything SaralForce doesn't recognise is named and left for you to read here, never guessed. |

Read-only. Needs API 68 (Winter '27) in the org; older agents that were not upgraded are not listed.

### 13.11 Schema (any object) 👁

| You can | Details |
|---|---|
| Fields table | API name, label, type, details (length, precision, required, unique, external Id, lookup target, **formula**, **picklist values**); filter. |
| **Access** (per field) | Which profiles / permission sets can read or edit it. |
| **Where used** (custom fields) | Components that reference it (Apex, layouts, flows…). |
| **Relationships** | Diagram: lookups on the left, child objects on the right; click a box to open that object. |
| **Data quality** | Profiles the newest 200 / 1,000 / 2,000 records: fill rate per field, distinct and most common values, extreme numbers, inactive picklist values and likely duplicates (same name, email, phone…), with a quality score. ✨ **AI review** turns it into top problems and quick wins. One query; nothing is changed. |
| Export | **Download schema JSON**, **Copy SOQL** (all fields), **Open in Object Manager ↗**, add the object to package.xml. |

### 13.12 Create new metadata — **＋ New** ✏️ ✨

Every form validates names before anything is sent. **Create** opens the generated files in
the **draft editor** (nothing is saved to the org yet); **✓ Deploy** creates it in the org.

| Kind | Options | Templates |
|---|---|---|
| **Apex class** | Name, template, API version | Empty, Service, Batch, Queueable, Schedulable, Invocable (for Flow), REST resource, LWC/Aura controller, Test class |
| **Trigger** | Name, object, events (before/after insert/update/delete/undelete), API version | Optional **handler class** (one handler per object, created with it) |
| **Visualforce page** | Name, label, optional standard controller, API version | SLDS-styled page |
| **LWC** | Component name (camelCase), master label, **isExposed**, CSS file, SVG icon, **targets** (searchable multi-select), API version (latest read from your org), description, object & fields for data templates | **Basic card** · **Record details** (record view form) · **Record form** (create/edit with save toasts) · **Data table with search** (also creates the Apex **controller and test class**) · **Quick action** |
| ✨ **Build with AI** | For **LWC, Aura, Apex classes, triggers and Visualforce pages**: describe what you need in plain English; the AI writes the files (and any Apex a component needs) using the chosen object's real fields, checks them, and opens them in the draft editor. | — |
| **Aura component** | Name, label, implements (searchable), API version, style file, object & fields | Basic card · Record details · Quick action · Data table (Apex controller + test) |
| **Flow** | API name, label, type (Autolaunched, **Record-triggered** with object / when / before-or-after save, Screen, Scheduled), description | Saved as a **draft** version to finish in Flow Builder |
| **Validation rule** | Object, name, formula, message, error field, active, description | ✨ **Use AI** writes the rule |
| **Custom Metadata Type** | See 12.9 | — |

**Draft editor**

| You can | Details |
|---|---|
| Edit files | File tree with type icons and a NEW badge; highlighted editor; Tab inserts spaces; changed files marked ●. |
| Drafts are kept | Saved in this browser until deployed or discarded ("Draft saved locally"). |
| ✨ **Ask AI to change** | Describe a change in plain English (e.g. *"add a search box above the table"*); the AI edits the draft's files. |
| **Known-mistake check** | Before anything is sent, Apex and LWC files are checked for mistakes that never compile: methods that don't exist (e.g. Test.getSentEmailMessages), `Security.stripInaccessible` used without `.getRecords()`, `WITH USER_MODE` in the wrong place or on an old API version, DML in cacheable methods, tests without asserts, missing toast imports. The AI's own drafts must pass it too. |
| **Check compile** | Salesforce compiles every file of the draft together (Apex class + its test, trigger + handler, LWC/Aura + Apex controller) as a check-only deploy. Nothing is saved; each error shows its file and line. In production the draft's own test classes run too. |
| ✨ **Fix with AI** | Appears after a failed check or deploy: sends **all** the errors (with lines) and the schema of the objects used to the AI, applies its fix and **checks again automatically**. |
| **Undo AI change** | Puts the draft back as it was before the last AI edit. |
| **✓ Deploy** | Apex classes, triggers, Visualforce, LWC and Aura go as **one Metadata API package**: everything is saved, or nothing is (no half-created class, test or bundle). Production runs the draft's test classes. Flows, validation rules and custom metadata types are created as before. |
| **Discard** | Throws the draft away. |

> In **production**, Apex deploys run tests: include a test class in the draft (the AI writes one)
> so only that test runs; otherwise all local tests run.

### 13.13 package.xml basket

Add any class, trigger, page, component, flow, rule, object, custom metadata type or single
custom metadata record with **＋ package.xml**. The bar at the top shows the count;
**Download package.xml** (sorted, de-duplicated, your API version) or **Clear**.

### 13.14 Org Handbook 👁 ✨

For someone who just joined: what the business does, how its records move through their stages, and every flow explained step by step with a simple diagram. **Build the handbook** reads the org once (read-only, Cancel stops it); it is then **kept in this browser** per org, so it opens straight away next time, even after a reload, with its ELI5 notes; **↻ Refresh** reads the org again. **⬇ HTML** downloads the whole handbook as one page (every process table and every flow's simple diagram, story and ELI5; share it or print it to PDF); **⬇ Markdown** does the same with Mermaid diagrams for a wiki or Git.

| Tab | What you get |
|---|---|
| 🏠 **Handbook** | ✅ **My onboarding**: a checklist for this org (learn its main processes, read its key flows, try its screen flows in a sandbox, learn the words, ask a question, see what changed) with a progress bar; items tick themselves when you open them and are kept in this browser per org. Then counts; ✨ **How the business works** (optional AI summary from app, object, stage and flow names, 1 request, you confirm); **🚀 Start here**, a reading order for day one (the busiest process, its key flows, screen flows to try in a sandbox, the Apex everything uses); **🏢 Departments**: each app with the records its team works on; **🔄 Business processes**: the records with the most automation and their stages (New → Working → Closed); **📖 Glossary**: those records' stages, options and record types. Everything links to its page. |
| ⇢ **Flows** | Every active flow, grouped by the record it runs on (or by kind: screen flows, scheduled, platform events, called by other automation), each with a one-line summary in plain words ("When a Case is created or updated: finds the Account linked to this Case, checks "Gold customer?", updates this Case…"). Search by name, object or what it does. Open one for: when it starts; a **Simple diagram** (plain labels and icons, field updates in a row folded into one box, outcomes on the arrows, 🖐 where a person does something, failures in red) or the **Detailed** flowchart; **the story, step by step** (numbered, with "Gold → step 3, Other tiers → step 4", "if it fails → step 5"); what it is **used by** and **uses** (flows and Apex, clickable); ✨ **Explain it simply** (ELI5, 1 AI request); **Open in Flow Builder**; **Copy the story**. ✨ **Explain all flows simply** writes an ELI5 note for every flow in a few batched AI requests (you confirm; only the flows' stories are sent) and shows it under each flow's summary. |
| 🔄 **Business processes** | **The life of a record**: its stage values across (from the Status / Stage picklist), and down when the automation runs (Before save · Checks · After save · Later / scheduled), with each flow, trigger and validation rule in the stage where it acts (from its entry conditions, decisions or ISPICKVAL formula) and "set by …" where a flow moves the record to a stage. Plus the flows on that record and its words (stages, options, record types); 👥 **Who works on it**: the profiles and permission sets that can see it, what they can do (Read, Create, Edit, Delete, View all, Modify all) and how many active people have each; 🧩 **What people see on its page**: each Lightning record page by area (header, main, sidebar…), standard parts in words ("Highlights: the key fields and the main buttons", "Path: the stage bar"), and the org's own components and flows on the page as links. |
| 💬 **Ask the org** | Ask in plain words ("What happens when a case is escalated?", "Why can't I save a Case?", "Which flows send emails?"); suggested questions come from this org. The answer is written only from the handbook parts that match the question (record stages, flow stories, validation rules, triggers) and links every flow, rule and process it relies on; **See also** lists what matched. One AI request per question, no record data or code sent. Without AI you still get the matching parts. |
| 🆕 **What's new** | Flows, triggers, Apex, LWC, Aura and validation rules created or changed in the last 7 / 30 / 90 days or **since I joined** (pick the date once), by day, with who changed them, **New** / **Changed**, and each flow's summary; click to open it. |
| 🛠 **Technical map** | For developers: one business area (or the whole org) component by component, as below. |

**Technical map** details:

| You can | Details |
|---|---|
| Pick a scope | **One business area**: an object such as Case, Opportunity or Invoice__c, and everything that runs around it (its triggers, record-triggered flows and validation rules, the Apex they call, subflows and Apex actions, and the LWC / Aura that use that Apex, two steps out). **Whole org overview**: the busiest objects (triggers, flows, rules per object) with **Open guide →**, and a business map. |
| Read the org | Non-managed Apex classes and triggers, active flows (their full definition), LWC, Aura, validation rules (formulas for the area's object), object relationships and Salesforce's dependency data. Read-only; Cancel stops it. Large orgs: the first 200 active flows. |
| **The big picture** | A system map: the record being saved → triggers, flows and rules → the classes they call → the objects they read and change. Click a box to jump to its section. |
| One section per component | In the order Salesforce runs a save: before-save flows, before triggers, validation rules, after triggers, after-save flows, then Apex classes, other flows and components. Each has: **Flow** diagram (flows as a real flowchart: decisions as diamonds with their branch conditions, loops, fault paths in red, subflow and Apex steps linking to their own sections; code as who calls it → it → what it calls and touches), **What this shows** in plain words (no AI needed), **Related flows and components** with why they're related, **ELI5**, and **Good to know** (no fault path, without sharing, callouts, logic in a trigger body, several triggers on one object, steps never reached). |
| ✨ AI notes | Optional: a **How the business works** summary and an **ELI5** note per component, in a few batched requests (you confirm first). Only names, outlines and step summaries are sent: no record data, no full code. |
| Diagrams | Zoom, **Fit**, drag to pan, legend, light and dark. Drawn by SaralForce itself (no library, nothing loaded from the internet). |
| Export | **Download HTML** (one self-contained page with the diagrams, ready to share or print to PDF), **Download Markdown** (Mermaid diagrams that render on GitHub, Azure DevOps and Notion), **Copy** the whole guide or one section. |

---

## 14. OmniStudio 👁

A tab of its own (next to Metadata) for **standard OmniStudio** (the Salesforce-native runtime). Read-only: it never runs or changes a component. **Not released yet:** the tab is hidden; developers can turn it on with `localStorage.setItem("sfoc_omni_preview", "1")` in the panel, then reopen it.

The Data Mapper list is gathered from every place a mapper can be kept: OmniDataTransform records, the same object through the Tooling API, a package's own Data Mapper object (for example the managed package's DRBundle__c, where Industries content such as Public Sector or Education Cloud mappers can live) and the Metadata API. Rows merge by name, and **Found in:** under the title shows how many each place gave. A mapper kept only in a package's own object is listed with its type and description; its mappings open for standard OmniStudio Data Mappers only.

| You can | Details |
|---|---|
| Pick an org | Any org you're logged into in this browser. A banner shows which OmniStudio types its Metadata API offers (Data Mappers, Integration Procedures, OmniScripts, FlexCards); if none, it says OmniStudio may be off or on the managed package. |
| **All Data Mappers** | Every Data Mapper (DataRaptor), **packaged ones included** (for example the ones Education Cloud ships), read from the org's OmniDataTransform records; if the org won't allow that query, from the Metadata API. A table like Salesforce's list: name, **type**, description, version and active, **Source** (This org / Package), changed by and when. Type chips with counts (Extract · Turbo Extract · Transform · Load), Built here / From a package, **Active only**, sort by name, type or recently changed, and a filter. Click a row: the mapper opens at full width; **‹ All Data Mappers** goes back. |
| Open a mapper | The org's own mapper is retrieved (the real file); a packaged one is **read from records** (labelled; read-only: clone it in Salesforce to change it). **Overview** (a one-line summary, counts, input → output, Extract steps with object, variable and filters in configured order, Load objects in creation order with their upsert keys); **Mappings** (source → target side by side, default and format, upsert / disabled flags; a Load is grouped by target object in its configured order, other types say "Original order unavailable: showing the order Salesforce returned"; search and view-only sorts); **Formulas** (formula order; none for a Turbo Extract); **Input / output tree** (built from the configured paths; click a node to see the rows that use it); **Sample JSON**; **Used by**; **Checks**; **Settings**; **Raw** (the file, or the records). **⬇ CSV**, **＋ package.xml**, **Copy name**, **Open in Salesforce ↗**. Long paths wrap; wide tables scroll inside their card. |
| **Sample JSON** | Paste an input (and optionally an expected output): each configured source path says **present** or **Not in this sample** (through lists too), and expected output paths with no mapping are listed. An Extract reads records, so only filter values taken from the input are checked; formula results aren't expected in the input. Stays in this browser. |
| **Used by** | Integration Procedures and OmniScripts whose steps call this mapper (their "bundle" setting), with the step name and type. Says what was scanned, and that dynamic references, Apex and FlexCards aren't seen, so "not found" doesn't prove it's unused. |
| Checks | Read from the configuration only, labelled **Needs review** or **Info** with the rows involved: the same target mapped twice, mapping rows with no source or default, disabled rows, an Extract that reads one object with no formulas (could be a Turbo Extract), a Load object with no upsert key or Id (always creates). |
| **Compare** | With another org or **another version in this org**. Pick the mapper, or **＋ Same as left** (the exact unique name; else the same name when only one version exists there; otherwise you pick) / **＋ Other version**. Rows are matched by their **global key** (kept when a mapper is deployed), else by what they map; two possible matches are shown as **Needs manual match**, never guessed. Results: Changed, Only left, Only right, Order differs, Needs manual match, plus settings that differ (a setting only one way of reading reports isn't counted), a plain summary, both read times, filters and **⬇ CSV**. A difference is a fact about configuration, not a confirmed cause. |
| **Search every Data Mapper** | One box for an object field (`Account.Phone`: which mappers read or write it), a JSON path, a formula word or a filter value, packaged mappers included. Says how many were scanned and what isn't searched. |
| Elsewhere | **SandShift → Compare**: a Data Mapper row opens on the same changes in words (target now → incoming), with **Show XML lines** for the raw diff. **Metadata → Schema → Fields → Where used** is on every field (standard fields say Salesforce's dependency data covers custom fields only) and offers **Search Data Mappers too**. |
| Coming next | Integration Procedures, OmniScripts and FlexCards show their count in the org; until their explorers ship, compare and deploy them in SandShift (preset "OmniStudio"). |

---

## 15. Org Info 👁

| You can | Details |
|---|---|
| Organization | Name, instance, edition, sandbox/production, customizable objects. |
| Org Limits | Data/file storage and daily API requests as bars; other limits listed. |
| **Limits over time** | Storage, API, async Apex, Bulk, streaming and email use as small charts (or a table), with a warning from 80% and the date a limit would be reached at this pace, when the trend is steady. One point every 6 hours at most, only while SaralForce is open, 90 days per org; **Clear** deletes them. |
| Permission Sets | Counts (total, licensed, groups) and a searchable list. |
| Setup Audit Trail | Newest 200 setup changes, searchable, copy a row. |
| Apex Jobs · Login History | Recent async jobs and logins with status. |
| ✨ **AI Org Hygiene Audit** | Read-only facts (profiles, inactive users, storage, API) → an AI report of risks and next steps. |

---

## 16. App Tab Manager ✏️

| You can | Details |
|---|---|
| 1 · Choose an app | One searchable picker (type the app name or developer name); shows Standard/Custom, the developer name and the tab count. Two apps with the same name? Pin the exact one by its App Manager URL or Id. **Open app ↗** previews it. |
| 2 · Tabs on the app | Search the org's tabs (or type any API name, e.g. `standard-Account`) and **+ Add tab**; tick **Make visible to me** to also set Default On on your profile. Newly created tabs are suggested. The table lists every tab with type and your visibility: **↑ ↓** reorder, **Access**, **✕** remove (asks first). |
| 3 · Who can see a tab | Pick a tab, choose **Default On / Default Off / Hidden**, then the **profiles** and **permission sets** — or **Just make it visible to me** (verified and repaired). **Check access** shows why a tab is or isn't in your App Launcher, with **Fix it**. |
| From the Object Builder | A newly created object's tab arrives ready to add. |

---

## 17. SandShift (release center) ✏️ ✨

Move changes between any two orgs you're logged into in this browser (sandbox → UAT → production, or back). No extra login: open the other org in another tab, then press ↻.

| You can | Details |
|---|---|
| Comparison filter | Like Gearset's: **Compare all** (default), standard filters (Default comparison, Basic, Profiles & permission sets, Picklists, and each type group) with type counts, and **your own saved filters** (＋ New filter, Edit / Delete), kept in this browser. |
| Date range | **Changed All time / Today / 7 days / 30 days**, or **from … to …** dates (org time zone). Items with no usable date (some types list none, or 1970) are always compared. Changes has the same from / to. |
| Rules per rule | Matching, assignment, auto-response and escalation rules are listed, compared and deployed **one rule at a time** (MatchingRule Account.TestRule1), like workflow and sharing rules, so a changed rule is never hidden behind its file's date. Deprecated types (FlowDefinition…) are left out. |
| Setup labels | Renamed items keep their API name in Salesforce (a duplicate rule created as TestRule and renamed TestRule2 is still `Account.TestRule`). Compare shows the **label** under the API name when they differ, and search finds either. "1 Jan 1970" dates (types with no real date) are hidden. |
| Ask for manual steps | **Next: validate & deploy →** in Compare (or the first **Validate** / **Deploy now** of a package) asks once per selection for your own steps **before** / **after** the deploy, next to the ones SaralForce found. **No steps** goes straight on. They go to Manual steps; pre-deploy ones are checked again before Deploy. "Don't ask me again" turns the question off. |
| Last run | A finished validation or deploy belongs to the selection it ran for: pick something else and it becomes a one-line "Last run" note (Show / Dismiss / History) instead of looking like this selection's result. |
| Deploy errors by root cause | A failed validation or deploy shows **N errors · M root causes** instead of a flat list. Rows with the same cause are one card (100 "Unable to find Apex action class 'X'" rows on one LWC → **Missing Apex class X · 100 errors**), with the category (missing dependency, missing user or record, Apex compile, org feature, can't change in place, access or lock, name conflict, package), the affected components, **Why** and **Fix**. A failure caused by another failed item (a permission set group whose permission set failed) is folded under it. When the missing item is in the source, **＋ Add it to the deploy** ticks it, then **Validate again**. **Show all errors** keeps the full text (no more "…"), with a filter, **Copy summary** and **Export CSV**. **Explain failures** sends the grouped summary to the AI. |
| Ask AI about failures | **✨ Explain failures / ask AI** (or **✨ Ask AI** on an error card) opens a chat about this run. The AI gets the target, run type, test level, what was sent (counts by type), what SaralForce can add, and the errors grouped by root cause, plus how Salesforce deploys work (one package is one transaction ordered by Salesforce, so missing dependencies go in the same package; when a separate first deploy really is needed). Ask follow-ups such as "same package or a separate deploy?"; answers show bold, code and lists. **Stop**, **Clear**, **Copy** per answer. No file contents are sent. The full error list has a **Fix** column next to each problem. |
| Find unused fields & objects | Impact → **Find unused**: for the custom fields of an object, or every custom object, checks Salesforce's dependency data, the code of Apex classes, triggers and Visualforce pages, and how many records hold a value. Each gets **Unused** (nothing uses it, no data), **Nothing uses it, has data**, **Couldn't fully check** (never called unused) or **Used**, with created and last-modified dates. Click a "used by" count for the full impact analysis; tick unused ones to **Add to the delete list**; **Export CSV**. Reports, list views, email templates and integrations aren't in the dependency data, so check those before deleting. |
| Compare runs | One compare at a time, even if you switch to another sub-tab and back; **Cancel** stops it and a cancelled run never replaces the results. Types an org could not list are named in Compare and in Deploy (they are left out, not "deleted"). |
| Git source notes | Compare from GitHub warns when GitHub cut the branch listing short, lists object subfolders it left out, and honours the repository's root **.forceignore** (gitignore rules). |
| AI release notes | The tooltip says what goes to your AI provider: each component's name and type plus up to 15 added / 15 removed lines (or the first 600 characters of a new one); named credentials, connected apps, certificates and similar types are never sent. |
| Export results | **⬇ Export results** downloads what's shown (status, in target, type, name, who and when in each org) as CSV. **Changed in source** sorts newest first. |
| Compare orgs | Pick **Source** and **Target**; SandShift compares **every metadata type** both orgs have (the describeMetadata list: all deployable Metadata API types; see docs/metadata-coverage-api68.csv). Results work like Gearset's: tabs **All differences / New / Changed / Only in target / No difference**, filters for **metadata type** and **changed by**, plus search. Each row's **In target** column says what the deploy does there: ＋ Will be added, ✎ Will be modified, − Will be deleted, or nothing if not ticked. It also shows who changed the item and when, in each org. Profiles retrieved in several parts are pieced together, so their permissions compare in full. Optional "only changed since" date. Salesforce can't list **standard value sets** (Lead Source, Industry, Case Status…), so every documented one is asked for by name. |
| See the diff | Click a row for a side-by-side line diff (target now vs incoming). |
| Reverse deployment | **⇄** swaps source and target, e.g. bring a production hotfix back to a sandbox. |
| Dependency check | Warns when your selection needs something the target doesn't have (new object for a field, fields on a layout or permission set, objects and classes used by Apex, MetadataComponentDependency). **Add missing** selects them. |
| Deletes | Tick an "Only in target" item to delete it in the target (destructiveChangesPost.xml). |
| ✨ Release notes | AI writes plain release notes from the selected changes (names and short diffs only). |
| Changes | Everything changed in an org since Today / 7 days / 30 days / Last release / a date (in the org user's time zone), across every metadata type, with a **Status** of New, Updated or Deleted, filtered by status, metadata type and person, plus the Setup audit trail. Profile and permission set edits are also picked up from their record dates and from audit trail lines ("Changed profile X: …"), which listMetadata often misses. Deletes come from source tracking (sandboxes) and the audit trail. **Add to package** puts deleted items on the delete list. |
| Rollback source | A rollback deploys the **rollback point** (the org as it was just before the release) back into that same org. So the target is locked to the org the release went to, and the source shows the saved copy instead of an org. To bring production changes back to a sandbox, run a reverse deployment instead: Compare with ⇄. |
| Package | The same basket as Metadata → ＋ package.xml. Add by name, paste or **upload** a package.xml or destructiveChanges.xml (⬆ Upload file… or drop the file on the box; it is shown first so you can check it), download package.xml / destructiveChanges.xml, a **Source zip (SFDX)** (a Salesforce DX project: force-app/main/default with -meta.xml files, objects split into fields and other parts, object translations and bots split into folders, static resources under their real extension, plus sfdx-project.json and manifest/package.xml) or a **Metadata zip** (as the Metadata API returns it). |
| Validate | Check-only deploy with live progress, component errors (line and problem), failing tests with stack traces, and coverage under 75%. Test level: Default, No tests (sandboxes only), Specified tests (**Suggest tests** finds tests that use the changed Apex), Local tests, All tests. |
| Quick deploy | After a passing validation, release in seconds without re-running tests. When no tests ran, **Deploy validated package** sends the exact validated files instead. Both say how many components they deploy and delete before you confirm. |
| Deploy now | Sandboxes only, after a confirm. **Cancel** stops a running deploy. |
| ✨ Explain failures | AI turns the errors and failing tests into an ordered fix plan. |
| Manual steps | A runbook of what a deploy doesn't do, detected from what you deploy. **SaralForce does it** (after a confirm, against the target): re-save new tabs so they show in the App Launcher, activate flows, copy permission set (group) assignments and public group / queue members by username (sandbox suffix ignored), copy custom setting values, schedule Apex jobs with the source's timing, run your post-deploy Apex script. **By hand, with the Setup link**: back up data before deletes, org features the code needs (multi-currency, person accounts…), Lightning page activation, sharing recalculation, secrets and certificates, org-wide email, email deliverability. Mark done or skip; progress is saved with the release. |
| ✨ Write the runbook | AI adds the hand steps from the source's Setup audit trail since the last release. **Download checklist** gives a Markdown list for your change ticket. |
| History | Every validation and deploy, with a version per target org (v1, v2…), who/what/when, items, test results, ids and release notes. Filter by org; **Download** a release as a zip and **Import** it in another browser. |
| Rollback point | Before every real deploy (Deploy now, Quick deploy, rollback, restore) the target's own copy of what will change is saved, and new items are noted as "did not exist". |
| Roll back | Puts back what the target had before a release and deletes what it added. It opens on the Deploy step so you validate first. |
| Snapshots | **Take snapshot** saves a point-in-time copy of an org's metadata. **Compare with now** shows drift (changed, added or removed since); **Restore picked** puts the snapshot version back. Components Salesforce listed but didn't return are named when you take the snapshot; they can't be compared or restored later, and a restore never deletes them (snapshots saved by older versions included). |
| Last release | Changes → **Last release** lists what changed in an org since your last release from it. |
| Impact | Pick an org, type and name (fields, objects, Apex, triggers, pages, LWC, Aura, flows, labels, static resources, validation rules, layouts). Shows what uses it and what it uses (Salesforce's dependency data), code that names it, how many records have data, and active flows. Verdict: ✓ No references · ⚠ Used in N places · ⛔ Not safe to delete yet. **Add to delete list** puts it in Package → deletes. ✨ **Risk summary** explains what breaks and the safe order. From Compare, **Check impact of delete** on an "Only in target" item. |
| GitHub (optional) | Connect a repository in Settings (fine-grained token, branch, folder). **Commit to GitHub** on a release or snapshot writes the files in Salesforce DX source format (objects split into fields, rules…). The branch shows up as a **Source** in Compare and Deploy, so you can compare Git with an org and deploy from Git. |
| Problem checks | Before a deploy: API version newer than the target, new fields nobody can see, field type changes, deleting active flows or fields with data, deploy-and-delete conflicts, queries/DML inside loops, hard-coded record Ids, Apex to production without tests, profiles, package size limits. |
| Overwrite check | Before a real deploy, quick deploy, rollback or restore, SaralForce lists target components someone changed after your compare / release and asks before overwriting them. The time counts from when the compare **started**, also for a quick deploy or a validated package, so edits made while you compared or validated are caught (a package without a compare counts from the start of its validation). |
| Release name / ticket | Shown in History, Git commits and pull requests; who deployed is recorded too. |
| Deletes | Run after the deploy (usual) or before it. |
| Include permissions | Compare offers the permission sets and profiles that grant access to what you picked. Profiles are deployed with access lines for the deployed components only. |
| Drafts | Save a compare selection or package and load it later (Package → Drafts). |
| Deploy to another org | History → a release → the exact deployed package to the next org (UAT → production). **Compare again** re-runs a release's items between any two orgs. |
| Partial rollback | Tick which items to restore or remove before rolling back. |
| Progress and minimize | Compare shows a percentage and elapsed time; both orgs are retrieved at the same time. Minimize / maximize keeps the SandShift tab, compare results, selection and a running deploy (it resumes watching). If the panel closes while a deploy is being sent, SaralForce says the outcome is unknown and points to the org's deployment list. A deploy queued behind another one says so, with **Check status** and a link to Deployment Status. Rollbacks show **Validate (RB)** / **Deploy now (RB)**. |
| Check status | A deploy SaralForce lost track of (closed screen, network) stays in History; **Check status** reads its result and it can still be rolled back. |
| All deployments in an org | Salesforce's own deployment list (change sets, CLI, other tools, SaralForce) for any logged-in org. |
| Pull requests | History → **Open pull request** commits a release to a release/… branch and opens a PR. Deletes are removed from Git; snapshot commits mirror the org. Any branch can be the source. |
| Exact deploys | Only the fields, rules and parts you ticked are sent; an object file is rebuilt from the selected parts. **Download zip** shows exactly what will be sent. |

History and snapshots live in this browser (IndexedDB); nothing is uploaded. Clearing site data removes them, so download releases you want to keep.

Before you deploy, the checks call out profiles (they overwrite), flows (arrive inactive in production unless set otherwise), Apex still using `WITH SECURITY_ENFORCED`, and deletes.

### 17.1 Sandbox Studio 🏖️ ✏️

Sandbox manager, run from **production** (sign in to it in this browser as an admin; pick it under *Production org*). Uses the Tooling API (SandboxInfo / SandboxProcess).

| You can | Details |
|---|---|
| See them all | Stats (total, Developer, Developer Pro, Partial Copy, Full Copy, processing; click to filter), a table with license, status (with a copy-progress bar), last refresh, age (amber after 30 days, red after 90), description and login URL. Search, type and status filters, **Columns**, **Export CSV**, URL style (**Domain** `mydomain--name.sandbox.my.salesforce.com` or test.salesforce.com). Running copies are re-read every 30 seconds and you're told when one is ready or waiting for activation. Deleted ones show under the *Deleted* filter. |
| Stale sandboxes | A banner for sandboxes not refreshed in 30+ days, with **Refresh all stale (Developer)** (type REFRESH to confirm). |
| Select several | **Copy URLs**, **Export selected**, **Refresh selected**, **Compare (2)** (opens SandShift Compare with both sandboxes; you must be logged in to them here). |
| ＋ New sandbox | Name (1–10 letters and digits, checked as you type), type, description, template Id (Partial / Full), object history and Chatter (Full), **post-copy Apex class** (classes that implement SandboxPostCopy), **activation group** (who can log in), **auto-activate** (off by default so a refresh can still be discarded). |
| ⧉ Clone | A new sandbox copied from an existing one (its metadata and data). |
| ↻ Refresh | The same settings, prefilled; warns when Salesforce's interval (Developer / Developer Pro 1 day, Partial 5, Full 29) hasn't passed; **💾 Back up first** (metadata and the objects you pick, when you're logged in to the sandbox); **type the sandbox name** to confirm. |
| Activate / Discard | When a refresh is *Pending activation*: **Activate** (the previous copy is deleted) or **Discard the refresh** (type the name; the previous copy stays: the real undo of a refresh). |
| 🗑 Delete | Type the sandbox name to confirm. |
| Details | Click a name: settings, refresh history (every SandboxProcess), when the next refresh is allowed, its org Id. |
| 💾 Backups | Metadata snapshot (Apex, components, flows, objects, security) and data of the objects you pick (Bulk API), kept in this browser with storage use shown. Record data is encrypted with your **Org Logins PIN** (the first backup asks you to set one): backing up never asks for it, restoring and downloading do. Older backups are encrypted once you have a PIN. A forgotten PIN can't be recovered, and the record data is lost with it. **Restore metadata** opens Deploy with a restore plan (validate, then deploy); **Restore data** inserts the records again, parents first, with lookups between restored objects pointed at the new records (createable fields; up to 50,000 rows per object; files, attachments and history aren't restored). Download each object's CSV. A refresh gives the sandbox a new org Id: backups from before it are still listed and can be restored when production's refresh history shows that org was this sandbox. If the history doesn't show it, the backup says where it came from and you type the sandbox's name before restoring. |
| ✅ Post-refresh steps | Run inside the refreshed sandbox (log in to it here), with a progress bar kept per sandbox. **Email deliverability**: open Setup → Deliverability and **Check** whether this sandbox may send email (no email is sent; Salesforce has no API to change it). **".invalid" emails**: list active users and fix the ones you pick. **Scheduled jobs**: list, pause (abort) the picked ones, or re-create production's Apex schedules. **Flows that reach the outside world**: active flows with email alerts, email, callouts or Apex actions, deactivate the picked ones. **Integrations**: named credentials and remote sites with production-looking endpoints flagged (with Setup links), and custom setting values containing the production domain, replaced with the sandbox's address for the picked ones (My Domain login, Lightning, sites, files and Visualforce hosts; values with no such address are listed to change by hand and never reported as updated). **Who can log in**: freeze everyone outside a public group (type FREEZE). **Restore my backup**, and **your own steps**. Nothing changes without a click and a confirmation. |

## 18. Settings & AI providers

| Setting | Details |
|---|---|
| **What can SaralForce do?** | The **Explore features** page of Settings, next to the **Settings** page (Settings opens on it right after install; the panel's **?** → **What can SaralForce do?** opens it too). Pick who you are — **Admin**, **Developer**, **Release manager**, **Business analyst** — or search **I want to…** ("compare two profiles", "find unused fields"). Each tile opens a spotlight: a screenshot where each of its three how-to steps has a number on the control it talks about, and the step you point at (or the next one, every few seconds) is boxed and the rest dimmed, and **Try it in your org ↗** when Settings was opened from the panel (it opens SaralForce on that tool). Explored features get a ✓ and a ring counts them. **Set up AI in 4 steps** starts the AI setup tour. |
| Providers | **Free (test)**, **OpenAI**, **Anthropic Claude**, **Google Gemini**, **OpenRouter**, any **OpenAI-compatible** endpoint. |
| **Free (test)** | Try the ✨ features with no key and no model to pick. Requests go to free public OpenAI-compatible endpoints — **LLM7** (`api.llm7.io`), then **Pollinations** (`text.pollinations.ai`), then **Cehpoint** (`ai-api.cehpoint.co.in`) — and move to the next one automatically when one errors, times out or hits its rate limit (a failing endpoint rests for a minute; the one that last worked goes first). It never switches after a reply has started streaming, after a cancel, or when a reply was cut off. **Save settings** asks for access to all three hosts at once; **Test connection** tries each and shows which answered and how fast. The AI usage note names the endpoint that answered. For testing only: these are third-party services, so prompts (SOQL, metadata, log excerpts) go to them — use your own key for real org data. |
| AI is optional | The Settings page opens with a note: every core tool works with just your Salesforce login; AI only adds the ✨ helpers. The AI assistant card shows **Ready** or **Not set up**. |
| Key & model | Pick a provider tile, paste your API key (**Get a key ↗** links to the provider), pick a model; **Refresh list** loads the models your key can use. **Save settings**, **Test connection**, **Remove key**. |
| Without a key | Everything except ✨ features works. |
| **AI usage** | After every ✨ request a small note fades in for a few seconds (hover keeps it) with the tokens used — input, output, cached, total — and the time. Click it, or **?** → **AI usage**, for every call of this session with the exact input (system and user messages) and output, copyable. The text is kept only until the panel is closed. Turn the note off in Settings → Preferences. Tokens marked ≈ are estimated when a provider reports none. |
| **AI usage & cost** | Settings card (also **?** → **AI usage** → **Totals & cost**): tokens and an estimated cost for today, 7 days, 30 days and all time; average tokens per request and the share of input read from the provider's cache; a 30-day bar chart (hover a day, or open it as a table); where the tokens go by feature; a by-model table (calls, input, cached, output, cost); and **Ways to save** tips from your own numbers (for example: one feature uses most tokens → Lean mode; a cheaper model of the same provider would cost a fraction). Day-by-day numbers are kept for 90 days; only numbers are saved, never what was sent. |
| Cost estimate | From each provider's list price per million tokens (input, cached input, output; dated price changes included), checked on the date shown on the card. Free (test) is free; models with no published price show "no price" until you set **Your price for <model>** (empty fields keep the list price). |
| **Hide personal data** | On by default (always on for Free (test)). Emails, phone numbers, card numbers, record Ids, your org's address, and passwords and tokens become placeholders such as `[EMAIL_1]` before anything is sent; the same value gets the same placeholder, so the AI can still tell records apart. The real values are put back in the answer on your computer (passwords and tokens only in code you then use, never in an explanation). Names and free text can't be recognised reliably and are still sent. **? → AI usage** shows exactly what was sent. |
| Token savers | **Prompt caching** is automatic: long Claude instructions are marked for Claude's cache (repeats cost a tenth); OpenAI and Gemini cache repeated prompt starts themselves. **Reuse identical answers** (on by default): the exact same request in the same panel within 30 minutes shows the earlier answer for 0 tokens. **Lean mode** (off by default): shorter context (debug-log excerpts halved) and shorter answers. **Ask before big requests**: over the limit you set (default 20,000 input tokens; 0 = never) SaralForce shows the size and estimated cost and waits for **Send**. |
| Preferences | Success celebration animation; open the Inspector in a new tab (switch). |
| Tours | Each tour shows automatically only once; replay any of them from **?**. |

---

## 19. Safety, privacy and limits

- **Your data stays yours** — no accounts, analytics or tracking. Org data goes to your AI
  provider **only** when you press an ✨ button, and then only what that feature needs: your text
  plus schema, log excerpts, error messages or metadata summaries depending on the feature.
  **Free (test)** sends it to public third-party services, so use your own key for real org data.
  **Hide personal data** replaces emails, phone numbers, Ids, org addresses and secrets first
  (names and free text are not recognised).
- **Where things are kept** — AI keys and the GitHub token are stored in this browser's extension
  storage. SandShift history and metadata snapshots are kept unencrypted in this browser's IndexedDB
  until you delete them; storage use is shown. The record data of Sandbox Studio backups and the old
  values kept for undoing an import are encrypted with your Org Logins PIN.
- **Org Logins lock themselves** 30 minutes after the last use (Settings → Org Logins: 5, 15, 30 or
  60 minutes, 4 hours, or when the browser closes).
- **Same-org panel** — the panel only opens inside a page of the org it works with: a page of
  another org (or a page that fakes a session cookie) can't embed it, and the launcher ignores
  clicks made by page scripts.
- **Confirmations** before destructive or account-level actions: removing permission
  sets, freezing users, resetting passwords, approving/rejecting, deleting records,
  logs or custom metadata, import deletes, job cancels.
- **AI never acts on its own** — every AI result (queries, fixes, formulas, components) is
  shown first; you choose to run, save or deploy.
- **Managed package items** (namespaced rules, records, components) are read-only.
- **Your Salesforce permissions apply** — SaralForce works with your own session; if you
  can't do something in Salesforce, you can't do it here either.
- **Production orgs** — a red **Production** bar shows on every tool and the AI builders. Inserts,
  Run Apex, record edits, API Explorer writes, metadata saves, App Tab Manager changes and Object
  Builder deploys ask first; tick **Don't ask again here until I close SaralForce** to work without
  the question. Developer Edition orgs are not treated as production; an org with a trial
  end date, or one SaralForce could not check, is, and the bar says so. Apex classes/triggers can't
  be created directly there (Salesforce rule).

---

## 20. Quick "can I…?" answers

| Question | Answer |
|---|---|
| See what object permissions a user has? | **Yes** — Users → user → **Access Check** → Object. Shows each permission and where it comes from. |
| See field-level access for a user? | **Yes** — Access Check → Field (`Object.Field`). |
| See who can read/edit a field (all profiles)? | **Yes** — Metadata → Schema → field → **Access**. |
| Change a user's permissions? | **Yes**, by **assigning / removing permission sets and groups** (Users → Permission Sets). Editing a profile's object permissions is done in Setup. |
| Compare two profiles? | **Yes** — Access → **Compare** (up to 5, only differences), in one org or across orgs (sandbox vs production). |
| Find over-privileged users? | **Yes** — Access → **Risky access**. |
| Approve or reject requests? | **Yes** — Access → **Approvals**. |
| Turn a validation rule on/off? | **Yes** — Metadata → Validation Rules → **Active** switch. |
| Write a validation rule without knowing formulas? | **Yes** — ✨ **Use AI** (in Edit rule or New). |
| Edit custom metadata records? | **Yes** — Metadata → Custom Metadata → **✎ Edit records** (inline, save all). |
| Create a custom metadata type? | **Yes** — Custom Metadata → **＋ New Metadata Type**, with fields. |
| Understand what a flow does? | **Yes** — Metadata → Flows → **Steps** (or ✨ Explain). |
| Create an LWC? | **Yes** — from 5 real templates or ✨ **Build with AI**; edit, then deploy. |
| Build a package.xml? | **Yes** — **＋ package.xml** on any item, then **Download**. |
| Get deleted records back? | **Yes** — SOQL with **Recycle Bin** on → tick them → **Restore selected**; or Import → **Undo an import** for a delete you ran here. |
| See why a query is slow? | **Yes** — SOQL → **Plan**. |
| Watch platform events live? | **Yes** — **Events**. |
| See what an Agentforce agent can do? | **Yes** — Metadata → **Agents**. |
| Query more than 20,000 rows? | **Yes** — SOQL → **Fetch more rows**, or Export with **Bulk API 2.0**. |
| Use it without an AI key? | **Yes** — only the ✨ features need one. |
| Add fields to an object that already exists? | **Yes** — AI Object Builder → **✎ Edit an existing object**. |
| Create formula, roll-up or dependent picklist fields? | **Yes** — Object Builder → Plan → field **⚙** details. |
| Give a team access to a new object? | **Yes** — Object Builder → Field access → **New permission set** (then assign it in Setup). |
| See why a test failed? | **Yes** — Code Coverage → run tests → failure → ✨ **Explain failure**. |
| See which lines a test does not cover? | **Yes** — Code Coverage → **Lines**. |
| Call a REST or SOAP API directly? | **Yes** — **API Explorer**. |
| Find empty fields and duplicates? | **Yes** — Metadata → Schema → **Data quality**. |
| Walk from an account to its contacts? | **Yes** — Records → Show All Data → **Related**. |
