import {askAi, askAiJson} from "../../core/llm.js";
import {PROMPT_SENSITIVE_TYPES} from "../../core/deploy.js";
import {ffDescribeObject, ffGetObjects} from "./describe.js";
import {pickObjectsForPrompt} from "../../core/soql-complete.js";
import {normalizeBundleReply, checkLwcBundle, bundleForPrompt, mergeRevision} from "../../core/lwc-ai.js";
import {pascalCase, LWC_TARGETS, validateName} from "../../core/metadata-templates.js";
import {normalizeCodeReply, checkCodeBundle, expectedPaths, AI_CODE_KINDS} from "../../core/code-ai.js";

const SOQL_FIX_SYSTEM =
  "You are a Salesforce SOQL expert helping a beginner. " +
  "Rules: SELECT-only queries. Never use SELECT *. Keep or add a LIMIT, " +
  "EXCEPT for aggregate queries (COUNT/SUM/AVG/MIN/MAX) without GROUP BY, which must never have LIMIT. " +
  "Relationship queries use __r with the relationship name, filters use __c field API names. " +
  "Reply with ONLY a JSON object: " +
  '{"explanation": "<plain simple words, 1-2 sentences, no jargon>", "fixedQuery": "<corrected SOQL, single line>"}';

const APEX_CHECK_SYSTEM =
  "You are a Salesforce Apex expert helping a beginner. Salesforce has just reported the error given for this " +
  "anonymous Apex; fix THAT error with the smallest possible change. " +
  "Rules: keep every statement, comment, record id and value the user wrote unless it is the direct cause of the error; " +
  "never delete or rewrite working code; never remove code because an object, field or class looks unfamiliar — " +
  "custom objects (__c), managed packages and industry clouds (Education Cloud AcademicOrder, Health Cloud, Financial " +
  "Services and so on) are valid in the user's org. If the error comes from data or org setup (a missing required field " +
  "value, a validation rule, a bad id, a permission) and not from the code, set ok to false, explain it, and leave fixedCode empty. " +
  "Typical code fixes: missing semicolons, unbalanced braces, wrong types, misspelled methods or variables, bad SOQL syntax. " +
  "Reply with ONLY a JSON object: " +
  '{"ok": true, "error": "", "line": null, "explanation": "", "fixedCode": ""} when the code is fine, ' +
  'or {"ok": false, "error": "<the compile error in plain words>", "line": <number or null>, ' +
  '"explanation": "<1-2 simple sentences a beginner understands>", "fixedCode": "<the FULL corrected code>"}';

// Ask the Options-configured LLM to fix a failing SOQL query.
// Returns {explanation, fixedQuery} — never runs anything itself.
async function suggestSoqlFix(failedQuery, sfError, {signal} = {}) {
  const fromMatch = /\bfrom\s+([a-zA-Z0-9_]+)/i.exec(String(failedQuery || ""));
  let schemaHint = "";
  if (fromMatch) {
    try {
      const d = await ffDescribeObject(fromMatch[1]);
      const names = (d.fields || []).slice(0, 80)
        .map(f => `${f.name} (${f.type})`).join(", ");
      schemaHint = `\nObject "${fromMatch[1]}" fields: ${names}`;
    } catch (e) {
      schemaHint = `\n(Object "${fromMatch[1]}" describe failed: ${e.message})`;
    }
  }
  const parsed = await askAiJson({
    feature: "Fix SOQL",
    system: SOQL_FIX_SYSTEM,
    user: `Failed SOQL: ${failedQuery}\nSalesforce error: ${sfError}${schemaHint}`,
    validate: o => (o.fixedQuery ? null : "The JSON has no fixedQuery."),
    signal
  });
  return {
    explanation: String(parsed.explanation || "Here is a corrected query."),
    fixedQuery: String(parsed.fixedQuery).trim()
  };
}

const SOQL_FROM_TEXT_SYSTEM =
  "You are a Salesforce SOQL expert. Turn the user's request into ONE valid SOQL query. " +
  "Rules: SELECT-only. Never use SELECT *. Use only objects and field API names from the schema given; " +
  "parent fields use the relationship name (Owner.Name, Account__r.Name), child sub-queries use the child relationship name. " +
  "Use date literals (TODAY, LAST_N_DAYS:30, THIS_YEAR) for relative dates. Add LIMIT 200 unless the user asks for a count or another limit; " +
  "aggregate queries without GROUP BY must never have LIMIT. " +
  "Reply with ONLY a JSON object: " +
  '{"query": "<SOQL, single line>", "explanation": "<one plain sentence describing what it returns>"}';

const SOQL_EXPLAIN_SYSTEM =
  "You are a Salesforce SOQL expert helping an admin. Explain what the query returns in plain words: " +
  "the object, the filters, sorting and limits, and any relationship or sub-query. " +
  "Mention anything that could make it slow or fail (non-selective filters on large objects, missing LIMIT). " +
  "Reply in at most 4 short sentences, no markdown, no code.";

function describeForPrompt(d) {
  const fields = (d.fields || []).slice(0, 150).map(f => {
    let s = `${f.name} (${f.type}`;
    if (f.type === "reference" && f.relationshipName) s += ` → ${(f.referenceTo || []).join("/")} via ${f.relationshipName}`;
    if (f.type === "picklist" && Array.isArray(f.picklistValues) && f.picklistValues.length) {
      s += ": " + f.picklistValues.filter(v => v.active !== false).slice(0, 15).map(v => v.value).join("|");
    }
    return s + ")";
  });
  const kids = (d.childRelationships || []).filter(r => r.relationshipName).slice(0, 30)
    .map(r => `${r.relationshipName} (${r.childSObject})`);
  return `Object ${d.name} fields: ${fields.join(", ")}` +
    (kids.length ? `\nChild relationships of ${d.name}: ${kids.join(", ")}` : "");
}

// Plain English → SOQL. Sends the schema of the objects the request most
// likely means (plus the editor's current FROM object) so the model uses
// real API names. Returns {query, explanation}; never runs anything.
async function soqlFromText(request, {currentObject, signal} = {}) {
  const text = String(request || "").trim();
  if (!text) throw new Error("Describe the records you want first.");
  let objects = [];
  try { objects = await ffGetObjects(); } catch (e) { /* schema hint only */ }
  const picked = pickObjectsForPrompt(text, objects, 2);
  if (currentObject && !picked.includes(currentObject) && picked.length < 2) picked.push(currentObject);
  const schema = [];
  for (const name of picked) {
    try { schema.push(describeForPrompt(await ffDescribeObject(name))); }
    catch (e) { /* skip objects we cannot describe */ }
  }
  const others = objects.filter(o => !picked.includes(o.name)).slice(0, 300).map(o => o.name);
  const parsed = await askAiJson({
    feature: "Write SOQL",
    system: SOQL_FROM_TEXT_SYSTEM,
    user: `Request: ${text}\n\n${schema.join("\n\n") || "(no schema matched)"}` +
      (others.length ? `\n\nOther queryable objects: ${others.join(", ")}` : ""),
    validate: o => (/^\s*select\b/i.test(String(o.query || "")) ? null : "The JSON has no SELECT query."),
    signal
  });
  return {
    query: String(parsed.query).trim(),
    explanation: String(parsed.explanation || "")
  };
}

// Plain-words explanation of a SOQL query.
function explainSoql(query, {signal} = {}) {
  const q = String(query || "").trim();
  if (!q) return Promise.reject(new Error("Enter a SOQL query first."));
  return askAi({system: SOQL_EXPLAIN_SYSTEM, user: q.slice(0, 8000), signal, feature: "Explain SOQL"});
}

const SOQL_PLAN_SYSTEM =
  "You are a Salesforce performance expert helping an admin. Given a SOQL query and Salesforce's own query plan, say how to make it faster. " +
  "Prefer a filter on a field that is indexed anyway (Id, Name, OwnerId, CreatedDate, SystemModstamp, RecordTypeId, lookups, external Ids, unique fields), " +
  "then an external Id or a custom index from Salesforce Support. An index only helps when the filter matches few records; " +
  "negative filters (!=, NOT IN), leading wildcards and comparing with null usually can't use one. If it is already selective, say so and suggest nothing. " +
  "Never invent fields. Reply in at most 5 short plain sentences; you may add one improved query on its own line. No markdown.";

// Advice on a query plan (see core/query-plan.js).
function adviseQueryPlan(query, plan, {signal} = {}) {
  return askAi({system: SOQL_PLAN_SYSTEM, user: `${String(query).slice(0, 8000)}\n\n${plan}`, signal, feature: "Query plan"});
}

const METADATA_EXPLAIN_SYSTEM =
  "You are a senior Salesforce developer explaining org metadata to an admin. Given one component " +
  "(an Apex class or trigger, a Flow outline, a validation rule, a Visualforce page or a Lightning component), " +
  "write these sections in CAPITALS: WHAT IT DOES, WHEN IT RUNS, DATA IT TOUCHES, RISKS. " +
  "Plain words, short bullet lines, no code blocks, no markdown tables. Say so when something is unclear from the source.";

const VALIDATION_RULE_SYSTEM =
  "You are a Salesforce admin expert writing validation rules. The formula must evaluate to TRUE when the record is INVALID " +
  "(that blocks the save). Use only field API names from the schema given; use ISPICKVAL/TEXT for picklists, ISBLANK for empty " +
  "checks, ISNEW/ISCHANGED/PRIORVALUE where the request implies create or change, $Profile.Name or $Permission for bypasses when asked. " +
  "Keep it as simple as possible. Reply with ONLY a JSON object: " +
  '{"ruleName": "<API name, letters digits underscores>", "formula": "<formula>", "errorMessage": "<message shown to the user>", ' +
  '"errorDisplayField": "<field API name to show the error on, or empty for top of page>", "description": "<one sentence>", ' +
  '"explanation": "<one plain sentence of when it blocks the save>"}';

// Plain English → validation rule for an object. Returns the parsed JSON.
async function validationRuleFromText(objectName, request, {current, signal} = {}) {
  const text = String(request || "").trim();
  if (!text) throw new Error("Describe what the rule should prevent.");
  let schema = "";
  try { schema = describeForPrompt(await ffDescribeObject(objectName)); }
  catch (e) { schema = `(Could not describe ${objectName}: ${e.message})`; }
  const parsed = await askAiJson({
    feature: "Validation rule",
    system: VALIDATION_RULE_SYSTEM,
    user: `Object: ${objectName}\nRequest: ${text}` + (current ? `\nCurrent formula (improve it): ${current}` : "") + `\n\n${schema}`,
    validate: o => (String(o.formula || "").trim() ? null : "The JSON has no formula."),
    signal
  });
  return {
    ruleName: String(parsed.ruleName || "").replace(/[^A-Za-z0-9_]/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, ""),
    formula: String(parsed.formula).trim(),
    errorMessage: String(parsed.errorMessage || ""),
    errorDisplayField: String(parsed.errorDisplayField || ""),
    description: String(parsed.description || ""),
    explanation: String(parsed.explanation || ""),
  };
}

// Mistakes models make that fail at compile time (seen in real deploys).
const APEX_PITFALLS =
  "Never invent methods: use only real Apex System, Database, Schema, Messaging, Security and Test APIs. " +
  "There is NO Test.getSentEmailMessages() and NO Messaging.getSentEmails(): to test email, call the code between Test.startTest() and " +
  "Test.stopTest() and assert Limits.getEmailInvocations() inside that block, or assert the email list your code builds. " +
  "Security.stripInaccessible(AccessType.READABLE, rows) returns an SObjectAccessDecision, so always add .getRecords() to get the list. " +
  "SOQL clause order is SELECT … FROM … WHERE … WITH USER_MODE GROUP BY … ORDER BY … LIMIT …: WITH comes right after WHERE, never after ORDER BY or LIMIT. " +
  "Only query fields listed in the schema given; if a field is not listed, leave it out. Owner on Case, Lead and objects owned by queues is " +
  "polymorphic: query Owner.Name and OwnerId only, then query User separately for e-mail or other user fields. " +
  "@AuraEnabled(cacheable=true) methods only read (no DML). Every test method asserts something. Use the API version given (56.0 or newer for WITH USER_MODE).";

const LWC_RULES =
  "LWC rules: the HTML root is <template>; the JS is `import { LightningElement, api, wire } from 'lwc'` and " +
  "`export default class <ClassName> extends LightningElement`. Prefer lightning base components (lightning-card, " +
  "lightning-datatable, lightning-record-form, lightning-input, lightning-button) and SLDS utility classes. On record pages " +
  "use `@api recordId` and `@api objectApiName`. Read single records with lightning/uiRecordApi (getRecord, getFieldValue) " +
  "and only add Apex when a query is needed. Apex classes are `public with sharing`, methods `@AuraEnabled(cacheable=true)` " +
  "for reads, use WITH USER_MODE in SOQL (never WITH SECURITY_ENFORCED, which current API versions reject), bind variables, and LIMIT. Import Apex as `import m from '@salesforce/apex/Class.method'`. " +
  "Show errors with lightning/platformShowToastEvent. No innerHTML, eval, <script>, external libraries or hard-coded ids. " +
  "CSS is scoped to the component (use :host). Use only field API names from the schema given. Toasts: import { ShowToastEvent } from 'lightning/platformShowToastEvent'. " + APEX_PITFALLS;

const LWC_FROM_TEXT_SYSTEM =
  "You are a senior Salesforce Lightning Web Components developer. Write ONE complete, deployable component from the request. " +
  LWC_RULES + " Reply with ONLY a JSON object: " +
  '{"label": "<master label>", "description": "<one sentence>", "targets": ["lightning__RecordPage", ...], ' +
  '"files": {"html": "<file>", "js": "<file>", "css": "<file or empty>"}, ' +
  '"apex": [{"name": "<ClassName>", "body": "<full class>"}] (or [] when no Apex is needed), ' +
  '"explanation": "<two plain sentences: what it shows and where to add it>"}';

const APEX_RULES =
  "Apex rules: classes are `with sharing` unless the request needs otherwise; bulkify (no SOQL or DML inside loops, work on " +
  "collections); use WITH USER_MODE in SOQL (never WITH SECURITY_ENFORCED, which current API versions reject) or Security.stripInaccessible for user-facing reads, bind variables, and LIMIT; " +
  "no hard-coded record ids; triggers stay thin and call a handler class; test classes use @IsTest, @TestSetup data, " +
  "Test.startTest/stopTest and real asserts with messages (aim for full coverage). Visualforce pages start with <apex:page> " +
  "and use lightningStylesheets=\"true\". Aura components start with <aura:component>; controller and helper JS files are " +
  "object literals wrapped in ({ ... }); @AuraEnabled methods are static. Use only field API names from the schema given. " + APEX_PITFALLS;

// What each kind is, for the "write it from a description" prompt.
const CODE_KIND_BRIEF = {
  apex: "an Apex class",
  triggers: "an Apex trigger, with a handler class that holds the logic",
  pages: "a Visualforce page (plus an Apex controller or extension only if the page needs one)",
  aura: "an Aura component (markup, controller JS, helper JS when useful, CSS when useful, and an Apex controller only if data needs a query)",
};

const CODE_FROM_TEXT_SYSTEM =
  "You are a senior Salesforce developer. Write ONE complete, deployable piece of metadata from the request. " + APEX_RULES +
  " Reply with ONLY a JSON object: " +
  '{"files": [{"path": "<one of the allowed paths>", "content": "<the full file>"}], ' +
  '"label": "<short label, or empty>", "description": "<one sentence>", ' +
  '"explanation": "<two plain sentences: what it does and how to use or test it>"}';

const DRAFT_REVISE_SYSTEM =
  "You are a senior Salesforce developer editing a draft before it is deployed. Apply the request (or fix the Salesforce " +
  "deploy error) with the smallest correct change and keep everything else as it is. " + APEX_RULES + " " + LWC_RULES +
  " Reply with ONLY a JSON object: " +
  '{"files": {"<path exactly as given>": "<the FULL new content of that file>"}, "explanation": "<one or two plain sentences>"} ' +
  "Include only files you changed. You may add an Apex class as classes/<Name>.cls or a missing css/svg file of the component.";

// Largest input the "return the full file" prompts accept; more is refused
// rather than cut, because a cut input comes back as if it were the whole file.
const MAX_DRAFT_CHARS = 60000;
const MAX_APEX_CHECK_CHARS = 12000;

async function schemaForRequest(object, request) {
  let names = object ? [object] : [];
  if (!names.length) {
    try { names = pickObjectsForPrompt(request, await ffGetObjects(), 2); } catch (e) { names = []; }
  }
  const parts = [];
  for (const n of names) {
    try { parts.push(describeForPrompt(await ffDescribeObject(n))); } catch (e) { /* schema is a hint only */ }
  }
  return parts.join("\n\n");
}

// Plain English → a whole LWC bundle (html/js/css + Apex when needed).
// Returns {files, label, description, targets, explanation}; files are
// draft files without the js-meta.xml. Never deploys anything.
async function lwcFromText(request, {name, label, object, apiVersion, targets, signal} = {}) {
  const ask = String(request || "").trim();
  if (!ask) throw new Error("Describe the component you want first.");
  if (!/^[a-z][A-Za-z0-9]*$/.test(name || "")) throw new Error("Enter a camelCase component name first, e.g. openCases.");
  const schema = await schemaForRequest(object, ask);
  let files = [];
  const parsed = await askAiJson({
    feature: "Build LWC",
    system: LWC_FROM_TEXT_SYSTEM,
    user: `Component folder name: ${name} (JS class ${pascalCase(name)})` +
      (label ? `\nLabel: ${label}` : "") + (object ? `\nMain object: ${object}` : "") +
      `\nAPI version: ${apiVersion || "latest"}` + (targets && targets.length ? `\nPreferred targets: ${targets.join(", ")}` : "") +
      `\nRequest: ${ask}` + (schema ? `\n\n${schema}` : ""),
    validate: o => {
      files = normalizeBundleReply(o, name);
      const problems = checkLwcBundle(files, name, {apiVersion});
      return problems.length ? "Fix these problems: " + problems.join(" ") : null;
    },
    signal
  });
  return {
    files,
    label: String(parsed.label || "").trim(),
    description: String(parsed.description || "").trim(),
    targets: (Array.isArray(parsed.targets) ? parsed.targets : []).filter(t => LWC_TARGETS.includes(t)),
    explanation: String(parsed.explanation || "").trim(),
  };
}

// Plain English → an Apex class, trigger, Visualforce page or Aura
// component (kind: apex | triggers | pages | aura). form gives name,
// object, label, events/template hints. Returns {files, label,
// description, explanation}; never deploys anything.
async function codeFromText(kind, request, form = {}, {signal} = {}) {
  const ask = String(request || "").trim();
  if (!ask) throw new Error("Describe what you want first.");
  if (!CODE_KIND_BRIEF[kind]) throw new Error("AI writing is not available for this kind.");
  const name = String(form.name || "").trim();
  const nameErr = validateName(name, {apex: "apex", triggers: "trigger", pages: "page", aura: "aura"}[kind]);
  if (nameErr) throw new Error("Enter a valid name first: " + nameErr);
  const object = kind === "pages" ? form.controller : form.object;
  const schema = await schemaForRequest(object, ask);
  let files = [];
  const hints = [
    `Kind: ${CODE_KIND_BRIEF[kind]}`,
    `Name: ${name}`,
    object ? `Object: ${object}` : "",
    kind === "triggers" && form.events && form.events.length ? `Preferred events: ${form.events.join(", ")}` : "",
    form.label ? `Label: ${form.label}` : "",
    `API version: ${form.apiVersion || "latest"}`,
    `Allowed paths:\n- ${expectedPaths(kind, name).join("\n- ")}`,
    `Request: ${ask}`,
  ].filter(Boolean).join("\n");
  const parsed = await askAiJson({
    feature: "Build code",
    system: CODE_FROM_TEXT_SYSTEM,
    user: hints + (schema ? `\n\n${schema}` : ""),
    validate: o => {
      files = normalizeCodeReply(kind, o, name);
      const problems = checkCodeBundle(kind, files, name, {object: kind === "triggers" ? object : null, apiVersion: form.apiVersion});
      return problems.length ? "Fix these problems: " + problems.join(" ") : null;
    },
    signal
  });
  return {
    files,
    label: String(parsed.label || "").trim(),
    description: String(parsed.description || "").trim(),
    explanation: String(parsed.explanation || "").trim(),
  };
}

// Change a draft from an instruction, or fix it from a deploy error.
// Returns {draft, changed: [paths], explanation}.
async function reviseDraftFromText(draft, instruction, {error, signal} = {}) {
  const ask = String(instruction || "").trim();
  if (!ask && !error) throw new Error("Describe the change first.");
  const editable = new Set(draft.files.filter(x => !x.generated && !x.readOnly).map(x => x.path));
  // Schema of the objects the code queries, so field errors can be fixed with real names.
  const used = new Set();
  for (const f of draft.files) for (const m of String(f.content || "").matchAll(/\bFROM\s+([A-Za-z][\w]*)/gi)) used.add(m[1]);
  if ((draft.form || {}).object) used.add(draft.form.object);
  const schemaParts = [];
  for (const n of [...used].slice(0, 3)) {
    try { schemaParts.push(describeForPrompt(await ffDescribeObject(n))); } catch (e) { /* not an object */ }
  }
  const schema = schemaParts.join("\n\n");
  // The model is asked for the full new content of each file, so it must see
  // all of it: a cut-off file would come back cut off and be saved that way.
  const current = bundleForPrompt(draft.files);
  if (current.length > MAX_DRAFT_CHARS) {
    throw new Error(`These files are too large for AI editing (${current.length.toLocaleString()} characters, the limit is ${MAX_DRAFT_CHARS.toLocaleString()}). Edit them by hand.`);
  }
  let merged = draft;
  let changed = [];
  const parsed = await askAiJson({
    feature: "Change draft",
    system: DRAFT_REVISE_SYSTEM,
    user: `Kind: ${draft.kind}\nName: ${draft.name}\nAPI version: ${(draft.form || {}).apiVersion || "latest"}\n` +
      (ask ? `Request: ${ask}\n` : "") + (error ? `Salesforce compile/deploy errors to fix (fix ALL of them):\n${error}\n` : "") +
      (schema ? `\n${schema}\n` : "") +
      `\nCurrent files:\n${current}`,
    validate: o => {
      const files = o && o.files && typeof o.files === "object" ? o.files : null;
      if (!files || !Object.keys(files).length) return "The JSON has no changed files.";
      merged = mergeRevision(draft, files);
      changed = merged.files.filter(x => {
        const before = draft.files.find(y => y.path === x.path);
        return !before || before.content !== x.content;
      }).map(x => x.path).filter(p => editable.has(p) || !draft.files.some(y => y.path === p));
      if (!changed.length) return "None of the returned files changed an editable file of this draft; use the exact paths given.";
      const ver = (draft.form || {}).apiVersion;
      const problems = draft.kind === "lwc" ? checkLwcBundle(merged.files, draft.name, {orgApex: draft.mode === "edit", apiVersion: ver})
        : AI_CODE_KINDS.includes(draft.kind)
        ? checkCodeBundle(draft.kind, merged.files, draft.name, {object: draft.kind === "triggers" ? (draft.form || {}).object : null, apiVersion: ver})
        : [];
      if (problems.length) return "The result still has problems: " + problems.join(" ");
      return null;
    },
    signal
  });
  return {draft: merged, changed, explanation: String(parsed.explanation || "").trim()};
}

// Plain-words explanation of one metadata component. Never changes anything.
function explainMetadata(kind, name, source, {signal} = {}) {
  const text = String(source || "").slice(0, 15000);
  if (!text.trim()) return Promise.reject(new Error("Nothing to explain: the source is empty."));
  return askAi({system: METADATA_EXPLAIN_SYSTEM, user: `${kind}: ${name}\n\n${text}`, signal, feature: `Explain ${kind}`});
}

const FLOW_FIX_SYSTEM =
  "You are a senior Salesforce admin helping a teammate repair a flow in Flow Builder. You get the flow's outline and the problems a " +
  "rule-based scanner found in it. For each problem, worst first, write: the element's name, then the exact steps in Flow Builder that fix it " +
  "in THIS flow (which element to add, move or change, what to connect, which variable or collection to use). Join problems that one change " +
  "solves. Start with a line THE PLAN that says the best order. If a finding is probably fine in this flow, say so and why. Plain words, " +
  "short numbered steps, no code, and never invent elements that are not in the outline.";

// Steps that repair what the Flow Scanner found. Never changes anything.
function suggestFlowFixes(name, outline, findings, {signal} = {}) {
  return askAi({system: FLOW_FIX_SYSTEM, user: `Flow: ${name}\n\n${String(outline || "").slice(0, 12000)}\n\nProblems found:\n${String(findings || "").slice(0, 4000)}`,
    signal, feature: "Flow Scanner fixes"});
}

const DATA_QUALITY_SYSTEM =
  "You are a Salesforce admin reviewing data quality for a teammate. From the field profile of a record sample, write " +
  "these sections in CAPITALS: OVERALL (one or two sentences), TOP PROBLEMS (most impactful first), QUICK WINS " +
  "(validation rules, required fields, picklist cleanup, duplicate rules, fields to retire — name the fields). Plain " +
  "words, short bullet lines. It is a sample, so say \"in this sample\" and do not overstate.";

// Plain-words review of a Data quality profile. Never changes anything.
function explainDataQuality(profileText, {signal} = {}) {
  return askAi({system: DATA_QUALITY_SYSTEM, user: String(profileText || "").slice(0, 14000), signal, feature: "Data quality review"});
}

const TEST_FAILURE_SYSTEM =
  "You are a senior Salesforce developer triaging a failing Apex test for a teammate. From the failure message, " +
  "stack trace and test source, write these sections in CAPITALS: WHY IT FAILED, WHERE (class, method and line), " +
  "HOW TO FIX. Say whether the bug is most likely in the test or in the code under test. Plain words, short bullet " +
  "lines, at most one short code snippet. Say so when the cause is unclear.";

// Plain-words triage of one failing test method. Never changes anything.
function explainTestFailure({className, method, message, stackTrace, testSource, codeSource}, {signal} = {}) {
  const parts = [`Test: ${className}.${method}`, `Failure: ${message || "(no message)"}`, `Stack trace:\n${stackTrace || "(none)"}`];
  if (testSource) parts.push(`Test method source:\n${String(testSource).slice(0, 6000)}`);
  if (codeSource) parts.push(`Code under test (where it failed):\n${String(codeSource).slice(0, 6000)}`);
  return askAi({system: TEST_FAILURE_SYSTEM, user: parts.join("\n\n"), signal, feature: "Explain test failure"});
}

// Ask the Options-configured LLM to review Apex for compile errors BEFORE a run
// (or after Salesforce rejects it). Never executes anything itself.
// Returns {ok, error, line, explanation, fixedCode}.
async function apexAiCheck(sourceCode, serverError, {signal} = {}) {
  const code = String(sourceCode || "");
  if (code.length > MAX_APEX_CHECK_CHARS) {
    throw new Error(`This code is too large for an AI fix (${code.length.toLocaleString()} characters, the limit is ${MAX_APEX_CHECK_CHARS.toLocaleString()}).`);
  }
  const parsed = await askAiJson({
    feature: "Apex check",
    system: APEX_CHECK_SYSTEM,
    user: serverError
      ? `Salesforce rejected this code with: ${serverError}\n\nApex code:\n${code}`
      : `Apex code:\n${code}`,
    validate: o => (typeof o.ok === "boolean" ? null : "The JSON has no boolean \"ok\"."),
    signal
  });
  return {
    ok: !!parsed.ok,
    error: String(parsed.error || ""),
    line: parsed.line || null,
    explanation: String(parsed.explanation || ""),
    fixedCode: String(parsed.fixedCode || "")
  };
}

// One shared call to the Options-configured LLM (log Quick Analysis, log
// chat, org audit). Throws "NO_LLM_CONFIG" when no provider is set up.
function logsAskLlm(systemPrompt, userText, {signal, feature = "Log analysis"} = {}) {
  return askAi({system: systemPrompt, user: userText, signal, feature});
}

const RELEASE_NOTES_SYSTEM =
  "You are a Salesforce release manager. From the metadata changes given, write short release notes for admins and business users. " +
  "Group by area (Data model, Automation, Code, UI, Security). One bullet per real change, in plain words; say what changed and why it matters. " +
  "Then a 'Watch out' section listing risks: deletes, profile or permission changes, flows that need activation, data that needs loading. " +
  "No code, no markdown tables, at most 25 bullets.";

const DEPLOY_FAILURE_SYSTEM =
  "You are a senior Salesforce developer fixing a failed deployment or validation. " +
  "For each problem give: what is wrong (plain words), the likely cause, and the exact fix (which component to add, change or remove; " +
  "which test to fix and how). Mention missing dependencies to add to the package. Order the fixes so the next validation passes. " +
  "Be concise: numbered list, no greetings.";

// Chat about a failed validation / deploy in SandShift. The facts below are
// how Salesforce and SandShift actually behave, so answers about "deploy
// order" or "a new package" are right for this tool.
const DEPLOY_CHAT_SYSTEM = [
  "You are a senior Salesforce release engineer helping someone fix a failed validation or deployment in SandShift (the release tool inside the SaralForce browser extension).",
  "The first message holds the facts about this deploy and its errors grouped by root cause; later messages are the user's questions. Answer the question asked, concretely, using the component names from the errors.",
  "",
  "How deploys work (rely on this; do not contradict it):",
  "- One package is deployed as one transaction (all or nothing). Salesforce orders the component types inside it itself, so dependencies that are in the SAME package resolve: you do not need a separate package or a manual order for them. The usual fix for a missing dependency is to add it to this package and validate again.",
  "- A separate, earlier deploy is only needed when: an item fails on its own and blocks the others (fix or deploy it first); an org feature, license or setting must be enabled first; or something must change in the target by hand first (a field type change, deleting or deactivating something). Say which of these applies, if any.",
  "- Deletes run after the deploy by default; SandShift's “Run deletes” option can run them before (destructiveChangesPre) when an item must be removed before the new version goes in.",
  "- Items that reference users, queues, groups or records by name (site admin, email senders, assignment rules) need values that exist in the target; sandbox usernames end with the sandbox name, so change them in the source or create them in the target.",
  "- Apex in production needs tests: with Default or Local tests every class and trigger needs 75% coverage overall; Specified tests needs coverage for each changed class. Validation without tests can't be quick deployed.",
  "- Named credentials need their external credential in the target or in the same package; principals, secrets and permission set access are set by hand after the deploy (SandShift Manual steps).",
  "- Apex that uses Page.Name needs that Visualforce page in the target or in the package.",
  "",
  "How to act in SandShift (name these steps):",
  "- Add a missing item: in Compare tick it (or press “＋ Add it to the deploy” on the error card), or in Package use Add by name; then Validate again.",
  "- If the item doesn't exist in the source org, it has to be created there first, or the component that refers to it removed from the package.",
  "- A separate first deploy: select only those items, Validate and Deploy, then deploy the rest. Pre-deployment hand steps go in Manual steps.",
  "",
  "Be brief and practical: short numbered steps, no greetings, no repeating the error list back. Use **bold** for component names and `code` for file paths or API names. If the facts are not enough to answer, say what to check."
].join("\n");

function chatDeployFailures({context, history, onChunk, signal}) {
  const messages = [{role: "system", content: DEPLOY_CHAT_SYSTEM}];
  history.forEach((m, i) => messages.push(i === 0 && m.role === "user"
    ? {role: "user", content: `${context}\n\nMy question: ${m.content}`} : {role: m.role, content: m.content}));
  return askAi({feature: "Deploy failure chat", messages, onChunk, signal});
}

// Types whose content is credentials or endpoints: only their names go to the AI.
// Kept as a second guard for text built elsewhere; changesForPrompt already
// leaves these out.
const SENSITIVE_TYPES = PROMPT_SENSITIVE_TYPES;

// changesText is core/deploy.js changesForPrompt output: "## STATUS Type Name"
// headings, each followed by that component's content. Drops the content
// under headings of sensitive types and keeps the heading.
function redactSensitiveChanges(changesText) {
  const out = [];
  let hidden = false;
  for (const line of String(changesText || "").split("\n")) {
    const m = /^## (NEW|CHANGED|DELETED|SAME) (\S+) /.exec(line);
    if (m) {
      hidden = SENSITIVE_TYPES.has(m[2]);
      out.push(line);
      if (hidden) out.push("(content not sent: this type can hold credentials or endpoints)");
    } else if (!hidden) out.push(line);
  }
  return out.join("\n");
}

// Plain release notes from a compare selection. What goes to the AI provider
// is real metadata content, not just names: for each component its name, then
// the changed lines (up to 15 added and 15 removed) or, when it is new, its
// first 600 characters. That can include custom metadata records, label text
// and other configuration. Sensitive types (SENSITIVE_TYPES) send names only.
function releaseNotesFromChanges(changesText, {source, target, signal} = {}) {
  return askAi({
    feature: "Release notes",
    system: RELEASE_NOTES_SYSTEM,
    user: `Release from ${source || "source org"} to ${target || "target org"}.

${redactSensitiveChanges(changesText)}`,
    signal
  });
}

// Fix plan for deploy errors and failing tests.
function explainDeployFailures(failuresText, {signal} = {}) {
  return askAi({feature: "Explain deploy failure", system: DEPLOY_FAILURE_SYSTEM, user: failuresText, signal});
}

const RUNBOOK_SYSTEM =
  "You are a Salesforce release manager writing the manual runbook for a deployment. " +
  "You get the steps SaralForce detected and the Setup audit trail of the source org. " +
  "Add only what a person must do by hand that is NOT already in the detected steps: settings changed in Setup (from the audit trail), " +
  "data to load, users to notify, things to check after the deploy. Order them as they should be done. " +
  'Reply with ONLY JSON: {"steps": [{"phase": "pre" | "post", "title": "<short imperative>", "detail": "<1-2 plain sentences>", "setupPath": "<optional /lightning/setup/... path>"}]}. At most 15 steps.';

// Extra manual steps for a release (detected steps + audit trail as text).
async function runbookFromSteps(text, {signal} = {}) {
  const parsed = await askAiJson({
    feature: "Release runbook",
    system: RUNBOOK_SYSTEM,
    user: text,
    validate: o => (Array.isArray(o.steps) ? null : "The JSON has no steps array."),
    signal
  });
  return parsed.steps;
}

const LOG_PROFILE_SYSTEM =
  "You are a senior Salesforce developer tuning Apex performance. You get a profile summary of one transaction " +
  "(hot spots, slowest methods, queries, DML, limits). Give the 3-6 changes that save the most time or limits, most important first: " +
  "what to change, where (method or line), and a short Apex pattern when it helps (bulkify, Map lookups, one DML on a list, selective filters, async). " +
  "Plain words, numbered list, no greetings.";

// Speed-up advice from a profile summary (core/log-profile.js profileForPrompt).
function explainLogProfile(summary, {signal} = {}) {
  return askAi({feature: "Log profile", system: LOG_PROFILE_SYSTEM, user: summary, signal});
}

const IMPACT_SYSTEM =
  "You are a senior Salesforce architect reviewing whether a component can be changed or deleted safely. " +
  "From the dependencies given, explain in plain words what would break, who would notice, and the safe order of changes " +
  "(for example: update the flow, deploy the Apex change, back up data, then delete the field). Numbered list, at most 8 points.";

// Risk summary for Impact analysis (names and counts only).
function explainImpact(summary, {signal} = {}) {
  return askAi({feature: "Impact analysis", system: IMPACT_SYSTEM, user: summary, signal});
}

// ── Org Guide ─────────────────────────────────────────────────────────
// Input is names, outlines and step summaries only: never record data and
// never whole code bodies (core/org-guide.js aiInputFor / businessPrompt).
const ORG_GUIDE_BUSINESS_SYSTEM =
  "You help a developer who just joined a company understand its Salesforce org (an Org Guide). From the facts given " +
  "(objects, how they link, and which automation runs on them) write a short onboarding overview with these sections in " +
  "CAPITALS on their own line: WHAT THIS BUSINESS DOES, MAIN AREAS, HOW A RECORD MOVES, WHERE TO START. Plain words, 2-5 short " +
  "bullets per section starting with \"- \", no code, no Markdown headings. " +
  "Only say what the facts support; say \"probably\" when you infer the business purpose from names.";

const ORG_GUIDE_ELI5_SYSTEM =
  "You explain Salesforce components for an Org Guide read by a brand-new developer. The user message lists components " +
  "separated by ---, each with an ID. For EVERY ID write: eli5 = 2-3 sentences explaining it as if to a 5-year-old, with an " +
  "everyday comparison (a mail sorter, a door guard, a recipe); plain = 2-3 sentences in plain business words saying what it " +
  "does and when it runs. No code. Reply with ONLY JSON: {\"items\":[{\"id\":\"<ID>\",\"eli5\":\"...\",\"plain\":\"...\"}]}.";

function orgGuideBusiness(facts, {signal} = {}) {
  return askAi({system: ORG_GUIDE_BUSINESS_SYSTEM, user: String(facts || "").slice(0, 12000), signal, feature: "Org Guide · business"});
}

// One batch → {id: {eli5, plain}} (ids not answered are simply missing).
async function orgGuideEli5(text, ids, {signal} = {}) {
  const reply = await askAiJson({
    system: ORG_GUIDE_ELI5_SYSTEM, user: String(text || "").slice(0, 16000), signal, feature: "Org Guide · ELI5",
    validate: o => (Array.isArray(o.items) && o.items.some(x => ids.includes(x && x.id)) ? null : "Expected {\"items\": [...]} with the given IDs.")
  });
  const out = {};
  for (const x of reply.items || []) {
    if (x && ids.includes(x.id)) out[x.id] = {eli5: String(x.eli5 || "").slice(0, 800), plain: String(x.plain || "").slice(0, 800)};
  }
  return out;
}

// Ask the org: a new team member's question, answered only from the
// handbook context (core/handbook-plus.js askContext) for that question.
const ASK_ORG_SYSTEM = [
  "You answer questions from a new team member about their company's Salesforce org (Ask the org, in an Org Handbook).",
  "Use ONLY the CONTEXT given with each question: flows, record stages, validation rules and triggers of this org. Do not invent components.",
  "Cite every flow, rule, trigger or process you rely on with its reference exactly as written in the context, in square brackets, e.g. [flow:case_route_vip].",
  "If the context doesn't answer the question, say so plainly and suggest where in the handbook to look. Plain words, short; bullets are fine; no code."
].join(" ");

// history: [{role: "user"|"assistant", content}]; the latest user turn gets its own context.
function askOrg({context, history, onChunk, signal}) {
  const messages = [{role: "system", content: ASK_ORG_SYSTEM}];
  history.forEach((m, i) => messages.push(i === history.length - 1 && m.role === "user"
    ? {role: "user", content: `CONTEXT\n${context}\n\nQUESTION: ${m.content}`} : {role: m.role, content: String(m.content).slice(0, 3000)}));
  return askAi({feature: "Org Handbook · Ask the org", messages, onChunk, signal});
}

export {askOrg, orgGuideBusiness, orgGuideEli5, suggestSoqlFix, soqlFromText, explainSoql, adviseQueryPlan, explainMetadata, suggestFlowFixes, explainDataQuality, validationRuleFromText, lwcFromText, codeFromText, reviseDraftFromText, explainTestFailure, apexAiCheck, logsAskLlm, releaseNotesFromChanges, explainDeployFailures, chatDeployFailures, runbookFromSteps, explainLogProfile, explainImpact};
