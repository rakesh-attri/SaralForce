// Local UI preview: serves addon/ plus a mock Salesforce org so the panel can
// be opened and screenshotted without an extension install or a real org.
//
//   npm run dev        -> http://127.0.0.1:8321/smoke.html?host=127.0.0.1
//
// test/smoke.html fakes chrome.* and rewrites https://127.0.0.1/... API calls
// to this server. The panel iframe (object-creator.html) is served the same
// harness page so it gets the shim too. Dev-only: never shipped.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {accessTables, metadataTables, permissionSetDescribe, applyWhere} from "./mock-access-metadata.js";
import {Readable} from "node:stream";
import {releaseSoap, releaseRest, resetRelease} from "./mock-release.js";
import {sandboxRest, addSandboxChecklistMock} from "./mock-sandboxes.js";
import {omniRest} from "./mock-omni.js";
import {ORG2_SESSION as OMNI_ORG2} from "./mock-release.js";
import {addOrgGuideMock, orgGuideLlm, addOrgGuideDescribes, addOrgGuideApps, addOrgGuidePeople, askOrgLlm} from "./mock-org-guide.js";
import {mockGithub, githubState, resetGithub} from "./mock-github.js";
import {analyticsRest, analyticsSoap, analyticsLlm, analyticsState, resetAnalytics} from "./mock-analytics.js";
import {addFlowDescribes, flowsRest, flowsLlm} from "./mock-flows.js";
import {addCommunity} from "./mock-community.js";
import {importRest} from "./mock-import.js";
import {agentTables} from "./mock-agents.js";
import {eventsRest, eventObjects, eventDescribe} from "./mock-events.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const addonDir = path.join(root, "addon");
const harness = path.join(root, "test", "smoke.html");
const PORT = Number(process.env.PORT || 8321);

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".ico": "image/x-icon"
};

// ─── Mock org data ───────────────────────────────────────────────
const ORG_ID = "00D5g000000DemoAAA";
const ME = "005dN00000AKqG1QAL";
const now = Date.now();
const iso = (msAgo) => new Date(now - msAgo).toISOString().replace("Z", "+0000");

const users = [
  {Id: ME, Name: "Rakesh Sharma", Username: "rakesh@demo.saralforce", Email: "rakesh@demo.example", Alias: "RShar", IsActive: true, ProfileId: "00e000000000001AAA", Profile: {Name: "System Administrator"}, UserRoleId: "00E000000000001AAA", UserRole: {Name: "CEO"}, LastLoginDate: iso(3600e3), TimeZoneSidKey: "Asia/Kolkata", LanguageLocaleKey: "en_US", UserType: "Standard"},
  {Id: "005dN00000BQmH2RBM", Name: "Priya Nair", Username: "priya@demo.saralforce", Email: "priya@demo.example", Alias: "PNair", IsActive: true, ProfileId: "00e000000000002AAA", Profile: {Name: "Standard User"}, UserRoleId: "00E000000000002AAA", UserRole: {Name: "Sales Manager"}, LastLoginDate: iso(86400e3), UserType: "Standard"},
  {Id: "005dN00000CRnJ3SCN", Name: "Anita Desai", Username: "anita@demo.saralforce", Email: "anita@demo.example", Alias: "ADesai", IsActive: true, ProfileId: "00e000000000002AAA", Profile: {Name: "Standard User"}, UserRoleId: null, UserRole: null, LastLoginDate: iso(5 * 86400e3), UserType: "Standard"},
  {Id: "005dN00000DSkK4TDO", Name: "Vikram Rao", Username: "vikram@demo.saralforce", Email: "vikram@demo.example", Alias: "VRao", IsActive: false, ProfileId: "00e000000000003AAA", Profile: {Name: "Marketing User"}, UserRoleId: null, UserRole: null, LastLoginDate: null, UserType: "Standard"}
];
const accounts = ["Acme Corporation", "Globex Industries", "Initech", "Umbrella Health", "Stark Logistics", "Wayne Retail"].map((Name, i) => ({
  Id: `001dN0000${String(i).padStart(9, "0")}AAA`.slice(0, 18), Name, Industry: ["Manufacturing", "Energy", "Technology", "Healthcare", "Transportation", "Retail"][i],
  AnnualRevenue: (i + 2) * 1250000, Phone: `+91 98${i}00 1234${i}`, BillingCity: ["Jaipur", "Pune", "Bengaluru", "Mumbai", "Chennai", "Delhi"][i],
  OwnerId: ME, CreatedDate: iso((i + 1) * 86400e3 * 7), LastModifiedDate: iso((i + 1) * 3600e3)
}));
const profiles = [
  {Id: "00e000000000001AAA", Name: "System Administrator"}, {Id: "00e000000000002AAA", Name: "Standard User"},
  {Id: "00e000000000003AAA", Name: "Marketing User"}, {Id: "00e000000000004AAA", Name: "Read Only"}
];
const roles = [{Id: "00E000000000001AAA", Name: "CEO"}, {Id: "00E000000000002AAA", Name: "Sales Manager"}];
const apexClasses = ["PaymentGateway", "InvoiceService", "AccountTriggerHandler", "LeadRouter", "PaymentGatewayTest", "InvoiceServiceTest"]
  .map((Name, i) => ({Id: `01pdN00000000${i}0AAA`, Name, NamespacePrefix: null, ApiVersion: 67, Status: "Active", LengthWithoutComments: 800 + i * 140}));
const coverage = apexClasses.filter(c => !c.Name.endsWith("Test")).map((c, i) => ({
  Id: `715dN0000000${i}00AAA`, ApexClassOrTriggerId: c.Id, ApexClassOrTrigger: {Name: c.Name},
  NumLinesCovered: [92, 61, 40, 15][i], NumLinesUncovered: [8, 39, 60, 85][i], LastModifiedDate: iso(7200e3),
  Coverage: {coveredLines: [1, 3, 4, 5, 6, 11, 12], uncoveredLines: [7, 8]}
}));
// One mock test job: two classes, one failing method.
const TEST_JOB = "7070000000JOB01AAA";
const testQueue = [
  {Id: "709000000000001AAA", ParentJobId: TEST_JOB, ApexClassId: "01pdN0000000040AAA", ApexClass: {Name: "PaymentGatewayTest"}, Status: "Completed"},
  {Id: "709000000000002AAA", ParentJobId: TEST_JOB, ApexClassId: "01pdN0000000050AAA", ApexClass: {Name: "InvoiceServiceTest"}, Status: "Completed"}
];
const testResults = [
  {Id: "07M000000000001AAA", AsyncApexJobId: TEST_JOB, ApexClassId: "01pdN0000000040AAA", ApexClass: {Name: "PaymentGatewayTest"}, MethodName: "chargesCard", Outcome: "Pass", RunTime: 41},
  {Id: "07M000000000002AAA", AsyncApexJobId: TEST_JOB, ApexClassId: "01pdN0000000040AAA", ApexClass: {Name: "PaymentGatewayTest"}, MethodName: "refundsCard", Outcome: "Pass", RunTime: 37},
  {Id: "07M000000000003AAA", AsyncApexJobId: TEST_JOB, ApexClassId: "01pdN0000000050AAA", ApexClass: {Name: "InvoiceServiceTest"}, MethodName: "marksOverdue", Outcome: "Fail", RunTime: 58,
    Message: "System.AssertException: Assertion Failed: Expected: 1, Actual: 0", StackTrace: "Class.InvoiceService.markOverdue: line 7, column 1\nClass.InvoiceServiceTest.marksOverdue: line 9, column 1"},
  {Id: "07M000000000004AAA", AsyncApexJobId: TEST_JOB, ApexClassId: "01pdN0000000050AAA", ApexClass: {Name: "InvoiceServiceTest"}, MethodName: "skipsPaid", Outcome: "Pass", RunTime: 22}
];
const logs = [0, 1, 2, 3, 4].map(i => ({
  Id: `07LdN0000000${i}00AAA`, LogUserId: ME, LogUser: {Name: "Rakesh Sharma"}, Request: "API", Operation: ["/apex/execute", "Trigger", "Batch Apex", "VF Page", "API"][i],
  Application: "Unknown", Status: i === 1 ? "Attempt to de-reference a null object" : "Success", DurationMilliseconds: 120 + i * 37,
  LogLength: 4200 + i * 900, StartTime: iso((i + 1) * 900e3), Location: "Monitoring"
}));
const LOG_BODY = (() => {
  // A realistic transaction: a query and an update inside a loop (N+1),
  // a slow callout, limit usage, then the original NullPointerException.
  const t = (ms, rest) => `12:00:${String(Math.floor(ms / 1000)).padStart(2, "0")}.${ms % 1000} (${Math.round(ms * 1e6)})|${rest}`;
  const lines = ["68.0 APEX_CODE,FINE;APEX_PROFILING,INFO", t(0, "EXECUTION_STARTED"),
    t(1, "CODE_UNIT_STARTED|[EXTERNAL]|01pdN000000000AAA|PaymentGateway.run"),
    t(2, "USER_DEBUG|[12]|DEBUG|Charging invoice INV-0042"),
    t(3, "METHOD_ENTRY|[14]|01pdN000000000AAA|PaymentGateway.applyCredits(List<Invoice__c>)")];
  let ms = 4;
  for (let i = 0; i < 12; i++) {
    lines.push(t(ms, `SOQL_EXECUTE_BEGIN|[15]|Aggregations:0|SELECT Id, Balance__c FROM Account WHERE Id = :acctId`));
    lines.push(t(ms + 6, "SOQL_EXECUTE_END|[15]|Rows:1"));
    lines.push(t(ms + 7, "DML_BEGIN|[18]|Op:Update|Type:Account|Rows:1"));
    lines.push(t(ms + 19, "DML_END|[18]"));
    ms += 21;
  }
  lines.push(t(ms, "METHOD_EXIT|[14]|01pdN000000000AAA|PaymentGateway.applyCredits(List<Invoice__c>)"));
  lines.push(t(ms + 1, "METHOD_ENTRY|[20]|01pdN000000000AAA|PaymentGateway.charge()"));
  lines.push(t(ms + 2, "CALLOUT_REQUEST|[21]|System.HttpRequest[Endpoint=https://pay.example.com/charge, Method=POST]"));
  lines.push(t(ms + 2402, "CALLOUT_RESPONSE|[21]|System.HttpResponse[Status=OK, StatusCode=200]"));
  lines.push(t(ms + 2403, "METHOD_EXIT|[20]|01pdN000000000AAA|PaymentGateway.charge()"));
  lines.push(t(ms + 2404, "SOQL_EXECUTE_BEGIN|[15]|Aggregations:0|SELECT Id FROM Account LIMIT 1"));
  lines.push(t(ms + 2405, "SOQL_EXECUTE_END|[15]|Rows:1"));
  lines.push(t(ms + 2406, "EXCEPTION_THROWN|[22]|System.NullPointerException: Attempt to de-reference a null object"));
  lines.push(t(ms + 2407, "FATAL_ERROR|System.NullPointerException: Attempt to de-reference a null object"));
  lines.push(t(ms + 2408, "CUMULATIVE_LIMIT_USAGE"));
  lines.push(t(ms + 2408, "LIMIT_USAGE_FOR_NS|(default)|"));
  lines.push("  Number of SOQL queries: 13 out of 100");
  lines.push("  Number of DML statements: 12 out of 150");
  lines.push("  Maximum CPU time: 7420 out of 10000 ******* CLOSE TO LIMIT");
  lines.push("  Number of callouts: 1 out of 100");
  lines.push(t(ms + 2409, "CODE_UNIT_FINISHED|PaymentGateway.run"));
  lines.push(t(ms + 2410, "EXECUTION_FINISHED"));
  return lines.join("\n");
})();

const field = (name, type, label, extra = {}) => ({
  name, type, label: label || name.replace(/__c$/, "").replace(/_/g, " "), custom: name.endsWith("__c"), nillable: true,
  updateable: !["Id", "CreatedDate", "LastModifiedDate"].includes(name), createable: true, calculated: false,
  referenceTo: [], relationshipName: null, picklistValues: [], length: type === "string" ? 255 : 0, externalId: false, unique: false, ...extra
});
const describes = {
  PermissionSet: permissionSetDescribe,
  Feature_Flag__mdt: {name: "Feature_Flag__mdt", label: "Feature Flag", labelPlural: "Feature Flags", custom: true, queryable: true, fields: [
    field("Id", "id"), field("DeveloperName", "string", "Custom Metadata Record Name"), field("MasterLabel", "string", "Label"),
    field("Enabled__c", "boolean", "Enabled", {custom: true, nillable: false}), field("Rollout_Percent__c", "percent", "Rollout %", {custom: true}),
    field("Owner_Team__c", "picklist", "Owner Team", {custom: true, picklistValues: ["Sales", "Service", "Platform"].map(v => ({value: v, label: v, active: true}))})
  ]},
  Account: {name: "Account", label: "Account", labelPlural: "Accounts", keyPrefix: "001", custom: false, queryable: true, createable: true, updateable: true, fields: [
    field("Id", "id", "Account ID"), field("Name", "string", "Account Name", {nillable: false, nameField: true}), field("Industry", "picklist", "Industry", {picklistValues: ["Manufacturing", "Energy", "Technology", "Healthcare", "Retail"].map(v => ({value: v, label: v, active: true}))}),
    field("AnnualRevenue", "currency", "Annual Revenue"), field("Phone", "phone"), field("BillingCity", "string", "Billing City"),
    field("OwnerId", "reference", "Owner ID", {referenceTo: ["User"], relationshipName: "Owner"}), field("CreatedDate", "datetime", "Created Date"),
    field("LastModifiedDate", "datetime", "Last Modified Date"), field("SystemModstamp", "datetime", "System Modstamp", {createable: false, updateable: false}),
    field("ERP_Id__c", "string", "ERP Id", {externalId: true, unique: true, idLookup: true}), field("Customer_Tier__c", "picklist", "Customer Tier", {picklistValues: [{value: "Gold", label: "Gold", active: true}]})
  ], childRelationships: [{relationshipName: "Contacts", childSObject: "Contact", field: "AccountId"}, {relationshipName: "Opportunities", childSObject: "Opportunity", field: "AccountId"}, {relationshipName: "Histories", childSObject: "AccountHistory", field: "AccountId"}]},
  Invoice__c: {name: "Invoice__c", label: "Invoice", labelPlural: "Invoices", keyPrefix: "a01", custom: true, queryable: true, fields: [
    field("Id", "id", "Record ID"), field("Name", "string", "Invoice Number", {nameField: true, autoNumber: true}),
    field("Amount__c", "currency", "Amount", {custom: true}), field("Due_Date__c", "date", "Due Date", {custom: true}),
    field("Status__c", "picklist", "Status", {custom: true, picklistValues: ["Draft", "Sent", "Paid"].map(v => ({value: v, label: v, active: true}))}),
    field("Account__c", "reference", "Account", {custom: true, referenceTo: ["Account"], relationshipName: "Account__r", relationshipOrder: null})
  ]},
  User: {name: "User", label: "User", labelPlural: "Users", keyPrefix: "005", custom: false, queryable: true, fields: [
    field("Id", "id", "User ID"), field("Name", "string", "Full Name"), field("Username", "string", "Username", {idLookup: true}), field("Email", "email"), field("Alias", "string"),
    field("IsActive", "boolean", "Active"), field("ProfileId", "reference", "Profile ID", {referenceTo: ["Profile"], relationshipName: "Profile"}),
    field("UserRoleId", "reference", "Role ID", {referenceTo: ["UserRole"], relationshipName: "UserRole"}), field("LastLoginDate", "datetime", "Last Login")
  ]}
};
const sobjectList = ["Account", "Contact", "Opportunity", "Case", "Lead", "User", "Profile", "Support_Ticket__c", "Invoice__c", "Feature_Flag__mdt", "OmniDataMapperView"]
  .map(name => ({name, label: name.replace(/__c$/, "").replace(/_/g, " "), labelPlural: name.replace(/__c$/, "").replace(/_/g, " ") + "s", custom: name.endsWith("__c"), queryable: true, keyPrefix: describes[name]?.keyPrefix || null, layoutable: true, createable: true}));

// Large table for result paging and "Fetch more" (Salesforce pages by 2000).
const contacts = Array.from({length: 45000}, (_, i) => ({Id: "003" + String(i).padStart(12, "0") + "AAA", LastName: "Contact " + (i + 1), Name: "Contact " + (i + 1), Email: "c" + (i + 1) + "@demo.test",
  AccountId: i < 3 ? accounts[0].Id : null, CreatedDate: iso((i + 1) * 3600e3)}));
// Clone User: an Experience Cloud user, contact search, Contact create.
const communityRest = addCommunity({profiles, users, contacts, accounts});
// Field history of the first account.
const accountHistory = [
  {Id: "017000000000001AAA", AccountId: accounts[0].Id, Field: "Industry", OldValue: "Technology", NewValue: "Manufacturing", CreatedDate: iso(2 * 86400e3), CreatedBy: {Name: "Priya Nair"}},
  {Id: "017000000000002AAA", AccountId: accounts[0].Id, Field: "AnnualRevenue", OldValue: 2000000, NewValue: 2500000, CreatedDate: iso(5 * 86400e3), CreatedBy: {Name: "Rakesh Sharma"}},
  {Id: "017000000000003AAA", AccountId: accounts[0].Id, Field: "created", OldValue: null, NewValue: null, CreatedDate: iso(30 * 86400e3), CreatedBy: {Name: "Rakesh Sharma"}}
];
const PAGE = 2000;

const tables = {
  contact: contacts, accounthistory: accountHistory, opportunity: [], user: users, account: accounts, profile: profiles, userrole: roles, apexclass: apexClasses, apexcodecoverageaggregate: coverage, apexlog: logs, apextestqueueitem: testQueue, apextestresult: testResults,
  organization: [{Id: ORG_ID, Name: "SaralForce Demo Org", IsSandbox: true, InstanceName: "IND42", OrganizationType: "Developer Edition", TrialExpirationDate: null, LanguageLocaleKey: "en_US", TimeZoneSidKey: "Asia/Kolkata", CreatedDate: iso(400 * 86400e3)}],
  permissionset: [{Id: "0PS000000000001AAA", Name: "Sales_Ops", Label: "Sales Ops", IsOwnedByProfile: false, License: {Name: "Salesforce"}}, {Id: "0PS000000000002AAA", Name: "API_Access", Label: "API Access", IsOwnedByProfile: false}],
  loginhistory: [0, 1, 2].map(i => ({Id: `0Ya00000000000${i}AAA`, UserId: ME, LoginTime: iso((i + 1) * 3600e3), SourceIp: `203.0.113.${10 + i}`, Status: "Success", Application: "Browser", Browser: "Chrome", Platform: "Windows"})),
  setupaudittrail: [0, 1, 2].map(i => ({Id: `0Ym00000000000${i}AAA`, Action: ["createdCustomObject", "changedProfile", "permSetAssign"][i], Display: ["Created custom object: Support Ticket", "Changed profile Standard User", "Assigned permission set Sales Ops"][i], Section: "Customize", CreatedDate: iso((i + 1) * 7200e3), CreatedBy: {Name: "Rakesh Sharma"}})),
  customapplication: [{Id: "02u000000000001AAA", DeveloperName: "Sales", MasterLabel: "Sales", NavType: "Standard", UiType: "Lightning"}, {Id: "02u000000000002AAA", DeveloperName: "Service_Console", MasterLabel: "Service Console", NavType: "Console", UiType: "Lightning"}],
  entitydefinition: sobjectList.map(o => ({QualifiedApiName: o.name, Label: o.label, DurableId: o.name, KeyPrefix: o.keyPrefix})),
  feature_flag__mdt: [
    {Id: "m00dN0000000001AAA", DeveloperName: "Checkout_v2", MasterLabel: "Checkout v2", NamespacePrefix: null, Enabled__c: true, Rollout_Percent__c: 25, Owner_Team__c: "Sales"},
    {Id: "m00dN0000000002AAA", DeveloperName: "New_Case_Form", MasterLabel: "New Case Form", NamespacePrefix: null, Enabled__c: false, Rollout_Percent__c: 0, Owner_Team__c: "Service"}
  ],
  ...accessTables({users, profiles}),
  ...metadataTables(apexClasses)
};

addOrgGuideMock(tables);
addOrgGuideApps(tables);
addOrgGuidePeople(tables);
addSandboxChecklistMock(tables);
Object.assign(tables, agentTables(ME));
addOrgGuideDescribes(describes, field);
addFlowDescribes(describes, field);
describes.Order_Event__e = eventDescribe(field);

// Bundle files need ids so edits PATCH them in place.
let lastMemberBody = "";
for (const t of ["lightningcomponentresource", "auradefinition"]) {
  (tables[t] || []).forEach((r, i) => { if (!r.Id) r.Id = `0Rd${t === "auradefinition" ? "A" : "L"}N${String(i).padStart(10, "0")}AAA`; });
}

// Tab settings written through PermissionSetTabSetting (the profile metadata
// write deliberately does not touch these, like the org that prompted it).
const mockTabSettings = [];
// Like the real org: a tab created through the API only becomes available to
// users (normal-API TabDefinition, App Launcher) once it has been saved again.
const appliedTabs = new Set(["Invoice__c", "Support_Ticket__c", "Feature_Request__c"]);
const mockTabDesc = new Map();
function dynamicTable(obj, q, tooling) {
  if (obj === "tabdefinition") {
    return mockCustomTabs.filter(t => tooling || appliedTabs.has(t.fullName))
      .map(t => ({Name: t.fullName, SobjectName: t.fullName, Label: t.fullName.replace(/__c$/, "").replace(/_/g, " ")}))
      // The Org Handbook also reads standard tabs (its query asks for DurableId).
      .concat(/DurableId/.test(q) ? (tables.tabdefinition || []).filter(t => !mockCustomTabs.some(c => c.fullName === t.Name)) : []);
  }
  if (obj === "permissionsettabsetting") return mockTabSettings;
  // Org Handbook: active users per permission set (an aggregate query).
  if (obj === "permissionsetassignment" && /GROUP BY PermissionSetId/i.test(q)) {
    const counts = {};
    for (const a of tables.permissionsetassignment || []) if (a.Assignee && a.Assignee.IsActive) counts[a.PermissionSetId] = (counts[a.PermissionSetId] || 0) + 1;
    return Object.entries(counts).map(([PermissionSetId, n]) => ({PermissionSetId, n}));
  }
  if (obj === "layout") {
    // Two layouts per object, like an org with a profile-specific layout.
    const base = (/DeveloperName\s*=\s*'([^']+)'/i.exec(q) || [])[1];
    if (!base) return null;
    return [{Id: "00h000000000001AAA", Name: base.replace(/_/g, " ") + " Layout"}, {Id: "00h000000000002AAA", Name: "Rakesh Layout"}];
  }
  return null;
}

function soqlResult(q, tooling = false) {
  const from = /\bfrom\s+([A-Za-z0-9_]+)/i.exec(q);
  const obj = from ? from[1].toLowerCase() : "";
  const dyn = dynamicTable(obj, q, tooling);
  if (dyn) {
    const rows = obj === "layout" ? dyn : applyWhere(q, dyn);
    return soqlPage(q, rows, 0, from[1]);
  }
  if (/^\s*select\s+count\(\)/i.test(q)) {
    return {totalSize: applyWhere(q, tables[obj] || []).length, done: true, records: []};
  }
  const limit = /\blimit\s+(\d+)/i.exec(q);
  let records = applyWhere(q, tables[obj] || []);
  if (limit) records = records.slice(0, Number(limit[1]));
  return soqlPage(q, records, 0, from ? from[1] : "SObject");
}

function soqlPage(q, records, offset, type) {
  const page = records.slice(offset, offset + PAGE).map(r => ({attributes: {type}, ...r}));
  const more = offset + PAGE < records.length;
  return {totalSize: records.length, done: !more, records: page,
    ...(more ? {nextRecordsUrl: "/services/data/v68.0/query/mock-" + (offset + PAGE) + "?q=" + encodeURIComponent(q)} : {})};
}

function limitsBody() {
  const l = (Max, used) => ({Max, Remaining: Max - used});
  return {DailyApiRequests: l(15000, 1840), DataStorageMB: l(5, 2), FileStorageMB: l(20, 7), DailyAsyncApexExecutions: l(250000, 1200), DailyBulkV2QueryJobs: l(10000, 4), SingleEmail: l(5000, 12), DailyDeliveredPlatformEvents: l(25000, 310), HourlyPublishedPlatformEvents: l(250000, 42)};
}

function json(res, status, body) {
  res.writeHead(status, {"Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*"});
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function soapUserInfo(res) {
  res.writeHead(200, {"Content-Type": "text/xml; charset=utf-8"});
  res.end(`<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns="urn:partner.soap.sforce.com"><soapenv:Body><getUserInfoResponse><result><organizationId>${ORG_ID}</organizationId><organizationName>SaralForce Demo Org</organizationName><userFullName>Rakesh Sharma</userFullName><userId>${ME}</userId><userName>rakesh@demo.saralforce</userName><userTimeZone>Asia/Kolkata</userTimeZone></result></getUserInfoResponse></soapenv:Body></soapenv:Envelope>`);
}

// Apex SOAP executeAnonymous: a script containing "oops" fails to compile on
// its 2nd line; anything else succeeds and returns a log with limit usage.
function mockExecuteAnonymous(req, res) {
  let raw = "";
  req.on("data", c => { raw += c; });
  req.on("end", () => {
    const code = (/<apex:String>([\s\S]*?)<\/apex:String>/.exec(raw) || [])[1] || "";
    const wantsLog = /DebuggingHeader/.test(raw);
    const bad = /oops/.test(code);
    const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const log = [
      "68.0 APEX_CODE,DEBUG;APEX_PROFILING,INFO",
      "12:00:00.0 (100)|EXECUTION_STARTED",
      "12:00:00.0 (200)|USER_DEBUG|[1]|DEBUG|Hello from the mock org",
      "12:00:00.0 (300)|SOQL_EXECUTE_BEGIN|[2]|Aggregations:0|SELECT Id FROM Account",
      "12:00:00.0 (400)|LIMIT_USAGE_FOR_NS|(default)|",
      "  Number of SOQL queries: 1 out of 100",
      "  Number of query rows: 6 out of 50000",
      "  Number of DML statements: 0 out of 150",
      "  Maximum CPU time: 8200 out of 10000",
      "  Maximum heap size: 0 out of 6000000",
      "",
      "12:00:00.0 (500)|EXECUTION_FINISHED",
    ].join("\n");
    const result = bad
      ? "<column>9</column><compileProblem>Unexpected token &apos;oops&apos;.</compileProblem><compiled>false</compiled><exceptionMessage xsi:nil=\"true\"/><exceptionStackTrace xsi:nil=\"true\"/><line>2</line><success>false</success>"
      : "<column>-1</column><compileProblem xsi:nil=\"true\"/><compiled>true</compiled><exceptionMessage xsi:nil=\"true\"/><exceptionStackTrace xsi:nil=\"true\"/><line>-1</line><success>true</success>";
    res.writeHead(200, {"Content-Type": "text/xml; charset=utf-8", "Access-Control-Allow-Origin": "*"});
    res.end(`<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns="http://soap.sforce.com/2006/08/apex" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><soapenv:Header>${wantsLog && !bad ? `<DebuggingInfo><debugLog>${esc(log)}</debugLog></DebuggingInfo>` : ""}</soapenv:Header><soapenv:Body><executeAnonymousResponse><result>${result}</result></executeAnonymousResponse></soapenv:Body></soapenv:Envelope>`);
  });
}

// Metadata API: Lightning apps and their tabs (App Tab Manager), custom
// tabs, profiles; anything else answers like a successful create.
const mockApps = {
  standard__Sales: {label: "Sales", tabs: ["standard-home", "standard-Account", "standard-Contact", "standard-Opportunity", "Invoice__c"]},
  Service_Console: {label: "Service Console", tabs: ["standard-home", "standard-Case", "standard-Account"]}
};
const mockCustomTabs = [
  {fullName: "Invoice__c", createdDate: iso(400 * 86400e3)},
  {fullName: "Support_Ticket__c", createdDate: iso(3 * 86400e3)},
  {fullName: "Feature_Request__c", createdDate: iso(10 * 86400e3)}
];
function mockMetadataSoap(req, res) {
  let raw = "";
  req.on("data", c => { raw += c; });
  req.on("end", () => {
    const env = inner => '<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" ' +
      'xmlns="http://soap.sforce.com/2006/04/metadata" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><soapenv:Body>' + inner + "</soapenv:Body></soapenv:Envelope>";
    res.writeHead(200, {"Content-Type": "text/xml; charset=utf-8", "Access-Control-Allow-Origin": "*"});
    const type = (/<(?:met:)?type>([^<]+)</.exec(raw) || [])[1];
    if (/listMetadata/.test(raw)) {
      const rows = type === "CustomApplication" ? Object.keys(mockApps).map(fullName => ({fullName}))
        : type === "CustomTab" ? mockCustomTabs
        : type === "Profile" ? [{fullName: "Admin"}, {fullName: "Standard"}]
        : type === "PermissionSet" ? [{fullName: "Sales_Ops"}] : [];
      return res.end(env("<listMetadataResponse>" + rows.map((r, i) => `<result><fullName>${r.fullName}</fullName><id>01r00000000000${i}AAA</id><type>${type}</type>` +
        `<createdDate>${r.createdDate || iso(500 * 86400e3)}</createdDate></result>`).join("") + "</listMetadataResponse>"));
    }
    if (/readMetadata/.test(raw) && type === "CustomApplication") {
      const name = (/<(?:met:)?fullNames>([^<]+)</.exec(raw) || [])[1];
      const app = mockApps[name];
      return res.end(env("<readMetadataResponse><result>" + (app ? `<records xsi:type="CustomApplication"><fullName>${name}</fullName>` +
        `<label>${app.label}</label><navType>Standard</navType>${app.tabs.map(t => `<tabs>${t}</tabs>`).join("")}<uiType>Lightning</uiType></records>` : "") +
        "</result></readMetadataResponse>"));
    }
    if (/readMetadata/.test(raw) && (type === "Profile" || type === "PermissionSet")) {
      const names = [...raw.matchAll(/<(?:met:)?fullNames>([^<]+)</g)].map(m => m[1]);
      return res.end(env("<readMetadataResponse><result>" + names.map(n =>
        `<records xsi:type="${type}"><fullName>${n}</fullName><custom>false</custom></records>`).join("") + "</result></readMetadataResponse>"));
    }
    if (/readMetadata/.test(raw) && type === "CustomTab") {
      const name = (/<(?:met:)?fullNames>([^<]+)</.exec(raw) || [])[1];
      const known = mockCustomTabs.some(t => t.fullName === name);
      return res.end(env("<readMetadataResponse><result>" + (known ? `<records xsi:type="CustomTab"><fullName>${name}</fullName>` +
        "<customObject>true</customObject>" + (mockTabDesc.get(name) ? `<description>${mockTabDesc.get(name)}</description>` : "") + "<motif>Custom20: Airplane</motif></records>" : "") + "</result></readMetadataResponse>"));
    }
    if (/updateMetadata/.test(raw) && /met:CustomTab/.test(raw)) {
      const name = (/<(?:met:)?fullName>([^<]+)</.exec(raw) || [])[1];
      // Like the real org: an unchanged save does nothing; a real change
      // makes Salesforce apply the tab visibility.
      const desc = (/<(?:met:)?description>([^<]*)</.exec(raw) || [])[1] || "";
      if (mockTabDesc.has(name) && mockTabDesc.get(name) !== desc) appliedTabs.add(name);
      mockTabDesc.set(name, desc);
      return res.end(env(`<updateMetadataResponse><result><fullName>${name}</fullName><success>true</success></result></updateMetadataResponse>`));
    }
    if (/readMetadata/.test(raw) && type === "CustomField") {
      const name = (/<(?:met:)?fullNames>([^<]+)</.exec(raw) || [])[1] || "";
      const [obj, fld] = name.split(".");
      const d = (describes[obj] && describes[obj].fields || []).find(x => x.name === fld);
      if (!d) return res.end(env("<readMetadataResponse><result></result></readMetadataResponse>"));
      const picklist = d.type === "picklist" ? "<valueSet><restricted>true</restricted><valueSetDefinition><sorted>false</sorted>" +
        (d.picklistValues || []).map(v => `<value><fullName>${v.value}</fullName><default>false</default><label>${v.label || v.value}</label></value>`).join("") +
        "</valueSetDefinition></valueSet>" : "";
      const type = {picklist: "Picklist", currency: "Currency", date: "Date", reference: "Lookup"}[d.type] || "Text";
      return res.end(env(`<readMetadataResponse><result><records xsi:type="CustomField"><fullName>${name}</fullName><label>${d.label}</label>` +
        (type === "Text" ? "<length>255</length>" : "") + (type === "Currency" ? "<precision>18</precision><scale>2</scale>" : "") +
        `<required>false</required><type>${type}</type>${picklist}</records></result></readMetadataResponse>`));
    }
    if (/updateMetadata/.test(raw) && /met:CustomField/.test(raw)) {
      mockLastFieldUpdate = raw.slice(raw.indexOf("<met:metadata"), raw.indexOf("</met:metadata>") + 15);
      const name = (/<(?:met:)?fullName>([^<]+)</.exec(raw) || [])[1];
      return res.end(env(`<updateMetadataResponse><result><fullName>${name}</fullName><success>true</success></result></updateMetadataResponse>`));
    }
    if (/readMetadata/.test(raw) && type === "Layout") {
      const name = (/<(?:met:)?fullNames>([^<]+)</.exec(raw) || [])[1];
      return res.end(env("<readMetadataResponse><result><records xsi:type=\"Layout\"><fullName>" + name + "</fullName>" +
        "<layoutSections><customLabel>false</customLabel><detailHeading>false</detailHeading><editHeading>true</editHeading><label>Information</label>" +
        "<layoutColumns><layoutItems><behavior>Required</behavior><field>Name</field></layoutItems></layoutColumns>" +
        "<layoutColumns></layoutColumns><style>TwoColumnsTopToBottom</style></layoutSections></records></result></readMetadataResponse>"));
    }
    if (/readMetadata/.test(raw)) return res.end(env("<readMetadataResponse><result></result></readMetadataResponse>"));
    if (/updateMetadata/.test(raw) && !/CustomApplication/.test(raw)) {
      const name = (/<(?:met:)?fullName>([^<]+)</.exec(raw) || [])[1] || "Mock";
      return res.end(env(`<updateMetadataResponse><result><fullName>${name}</fullName><success>true</success></result></updateMetadataResponse>`));
    }
    if (/updateMetadata/.test(raw) && /CustomApplication/.test(raw)) {
      const name = (/<(?:met:)?fullName>([^<]+)</.exec(raw) || [])[1];
      if (mockApps[name]) mockApps[name].tabs = [...raw.matchAll(/<(?:met:)?tabs>([^<]+)</g)].map(m => m[1]);
      return res.end(env(`<updateMetadataResponse><result><fullName>${name}</fullName><success>true</success></result></updateMetadataResponse>`));
    }
    // Remember object tabs so /tabs (the App Launcher list) includes them.
    if (/met:CustomTab/.test(raw)) {
      const tab = (/<(?:met:)?fullName>([^<]+)</.exec(raw) || [])[1];
      if (tab && !mockCustomTabs.some(t => t.fullName === tab)) mockCustomTabs.push({fullName: tab, createdDate: iso(0)});
      if (tab) mockTabDesc.set(tab, (/<(?:met:)?description>([^<]*)</.exec(raw) || [])[1] || "");
    }
    return res.end(env("<createMetadataResponse><result><fullName>Mock__mdt</fullName><success>true</success></result></createMetadataResponse>"));
  });
  return undefined;
}

function api(req, res, url) {
  const p = url.pathname;
  if (req.method === "OPTIONS") {
    res.writeHead(204, {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*"});
    return res.end();
  }
  if (importRest(req, res, url, json)) return undefined;
  if (eventsRest(req, res, url, json)) return undefined;
  if (/\/tooling\/runTestsAsynchronous\/?$/.test(p) && req.method === "POST") return json(res, 200, TEST_JOB);
  if (p.startsWith("/services/Soap/s/") && req.method === "POST") return mockExecuteAnonymous(req, res);
  // AI Builder: Reports & Dashboards REST, Folders REST (before the other mocks).
  if (communityRest(req, res, url)) return undefined;
  if (flowsRest(req, res, url, json)) return undefined;
  if (analyticsRest(req, res, url, json)) return undefined;
  if (omniRest(req, res, url, json, {org2Session: OMNI_ORG2})) return undefined;
  if (sandboxRest(req, res, url, json, {soqlResult})) return undefined;
  if (releaseRest(req, res, url, json)) return undefined;
  if (p.startsWith("/services/Soap/m/") && req.method === "POST") {
    // Release Center calls (and the second mock org) first, then the rest.
    let raw = "";
    req.on("data", c => { raw += c; });
    req.on("end", async () => {
      if (await analyticsSoap(raw, res)) return;
      if (await releaseSoap(raw, res)) return;
      mockMetadataSoap(Readable.from([Buffer.from(raw)]), res);
    });
    return undefined;
  }
  if (/\/services\/data\/v[\d.]+\/tabs\/?$/.test(p)) {
    return json(res, 200, [{name: "standard-Account", sobjectName: "Account", label: "Accounts"},
      ...mockCustomTabs.map(t => ({name: t.fullName, sobjectName: t.fullName, label: t.fullName.replace(/__c$/, "").replace(/_/g, " "), custom: true}))]);
  }
  if (p.startsWith("/services/Soap/")) return soapUserInfo(res);
  if (/^\/services\/data\/?$/.test(p)) return json(res, 200, ["66.0", "67.0", "68.0"].map(version => ({version, url: `/services/data/v${version}`})));
  if (p === "/services/oauth2/userinfo") {
    return json(res, 200, {user_id: ME, organization_id: ORG_ID, name: "Rakesh Sharma", preferred_username: "rakesh@demo.saralforce", nickname: "rakesh"});
  }
  const cursor = /\/query\/mock-(\d+)$/.exec(p);
  if (cursor) {
    const q = url.searchParams.get("q") || "";
    const from = /\bfrom\s+([A-Za-z0-9_]+)/i.exec(q);
    const limit = /\blimit\s+(\d+)/i.exec(q);
    let records = applyWhere(q, tables[from ? from[1].toLowerCase() : ""] || []);
    if (limit) records = records.slice(0, Number(limit[1]));
    return json(res, 200, soqlPage(q, records, Number(cursor[1]), from ? from[1] : "SObject"));
  }
  // Query plan: Id, Name and CreatedDate have an index here.
  if (/\/query\/?$/.test(p) && url.searchParams.get("explain")) {
    const q = url.searchParams.get("explain");
    const sobjectType = (/\bfrom\s+(\w+)/i.exec(q) || [])[1] || "Account";
    const where = (/\bwhere\b([\s\S]*)/i.exec(q) || [])[1] || "";
    const field = (/\b(Id|Name|CreatedDate)\b/.exec(where) || [])[1];
    const other = (/\b(\w+)\s*(?:=|!=|LIKE|IN\b|<|>)/i.exec(where) || [])[1];
    const note = f => ({description: "Not considering filter for optimization because unindexed", fields: [f], tableEnumOrId: sobjectType});
    const scan = {cardinality: 41200, fields: [], leadingOperationType: "TableScan", notes: other && other !== field ? [note(other)] : [], relativeCost: field ? 2.63 : 1.34, sobjectCardinality: 412000, sobjectType};
    return json(res, 200, {sourceQuery: q, plans: field ? [{...scan, cardinality: 120, fields: [field], leadingOperationType: "Index", notes: [], relativeCost: 0.02}, scan] : [scan]});
  }
  // A misspelt field fails like Salesforce does (the SOQL ✨ fix demo).
  if (/\/(query|queryAll)\/?$/.test(p) && /\bNme\b/.test(url.searchParams.get("q") || "")) {
    return json(res, 400, [{errorCode: "INVALID_FIELD", message: "\nSELECT Id, Nme FROM Account LIMIT 50\n           ^\nERROR at Row:1:Column:12\nNo such column 'Nme' on entity 'Account'. If you are attempting to use a custom field, be sure to append the '__c' after the custom field name."}]);
  }
  if (/\/(query|queryAll)\/?$/.test(p)) return json(res, 200, soqlResult(url.searchParams.get("q") || "", p.includes("/tooling/")));
  // SOSL for the command palette: names that contain the searched text.
  if (/\/search\/?$/.test(p)) {
    const q = url.searchParams.get("q") || "";
    const text = ((/FIND \{(.*?)\*\}/.exec(q) || [])[1] || "").replace(/\\(.)/g, "$1").toLowerCase();
    const searchRecords = [["Account", "001dN00000Acme1QAL", "Acme Corporation"], ["Account", "001dN00000Glob2QAL", "Globex Energy"],
      ["Contact", "003dN00000Jane1QAL", "Jane Acme"], ["Opportunity", "006dN00000Acme9QAL", "Acme Renewal 2027"]]
      .filter(r => q.includes(r[0] + "(") && r[2].toLowerCase().includes(text)).map(([type, Id, Name]) => ({attributes: {type}, Id, Name}));
    return json(res, 200, {searchRecords});
  }
  if (/\/limits\/?$/.test(p)) return json(res, 200, limitsBody());
  if (/\/sobjects\/?$/.test(p)) return json(res, 200, {encoding: "UTF-8", maxBatchSize: 200, sobjects: [...sobjectList, ...eventObjects]});
  const describe = /\/sobjects\/([A-Za-z0-9_]+)\/describe\/?$/.exec(p);
  if (describe) {
    const d = describes[describe[1]] || {name: describe[1], label: describe[1], labelPlural: describe[1] + "s", custom: describe[1].endsWith("__c"), queryable: true, fields: [field("Id", "id"), field("Name", "string", "Name", {nameField: true})]};
    return json(res, 200, d);
  }
  if (/\/ApexLog\/[^/]+\/Body\/?$/.test(p)) {
    res.writeHead(200, {"Content-Type": "text/plain"});
    return res.end(LOG_BODY);
  }
  // Compile-and-save (MetadataContainer) for editing existing Apex/pages:
  // a member body containing "COMPILE_ERROR" fails like a real compile error.
  const sob = /\/tooling\/sobjects\/([A-Za-z]+)\/?([a-zA-Z0-9]{15,18})?\/?$/.exec(p);
  if (sob && req.method === "POST" && /^Apex(Class|Trigger|Page)Member$/.test(sob[1])) {
    let raw = "";
    req.on("data", c => { raw += c; });
    req.on("end", () => {
      try { lastMemberBody = String(JSON.parse(raw || "{}").Body || ""); } catch { lastMemberBody = ""; }
      json(res, 201, {id: "1drdN000000MEMAAA", success: true, errors: []});
    });
    return undefined;
  }
  if (sob && req.method === "GET" && sob[1] === "ContainerAsyncRequest") {
    const line = lastMemberBody.split("\n").findIndex(l => l.includes("COMPILE_ERROR")) + 1;
    return json(res, 200, line
      ? {Id: sob[2], State: "Failed", DeployDetails: {componentFailures: [{fileName: "classes/Demo.cls", lineNumber: line, columnNumber: 5,
        problem: "Variable does not exist: COMPILE_ERROR", problemType: "Error"}]}}
      : {Id: sob[2], State: "Completed"});
  }
  // Object Builder field access: permission set, object/field permissions,
  // assignment. Counted per type at /mock-perm.
  const tabSet = /\/data\/v[\d.]+\/sobjects\/PermissionSetTabSetting\/?([A-Za-z0-9]{15,18})?\/?$/.exec(p);
  if (tabSet && (req.method === "POST" || req.method === "PATCH")) {
    let raw = "";
    req.on("data", c => { raw += c; });
    req.on("end", () => {
      let body = {};
      try { body = JSON.parse(raw || "{}"); } catch { body = {}; }
      if (req.method === "PATCH") {
        const row = mockTabSettings.find(t => t.Id === tabSet[1]);
        if (row) Object.assign(row, body);
        res.writeHead(204, {"Access-Control-Allow-Origin": "*"});
        return res.end();
      }
      const row = {Id: "01P" + String(mockTabSettings.length + 1).padStart(12, "0") + "AAA", ...body};
      mockTabSettings.push(row);
      permPosts.PermissionSetTabSetting = (permPosts.PermissionSetTabSetting || 0) + 1;
      return json(res, 201, {id: row.Id, success: true, errors: []});
    });
    return undefined;
  }
  // Tooling creates with Salesforce's real rules: Apex rejects WITH
  // SECURITY_ENFORCED; a bundle's base file (.js / .cmp) must come first.
  const toolCreate = /\/tooling\/sobjects\/(ApexClass|ApexTrigger|ApexPage|LightningComponentBundle|LightningComponentResource|AuraDefinitionBundle|AuraDefinition)\/?$/.exec(p);
  if (toolCreate && req.method === "POST") {
    let raw = "";
    req.on("data", c => { raw += c; });
    req.on("end", () => {
      let body = {};
      try { body = JSON.parse(raw || "{}"); } catch { body = {}; }
      const type = toolCreate[1];
      const fail = (errorCode, message) => json(res, 400, [{errorCode, message, fields: []}]);
      const newId = prefix => prefix + String(++mockToolSeq).padStart(12, "0") + "AAA";
      if (/^Apex(Class|Trigger)$/.test(type) && /\bWITH\s+SECURITY_ENFORCED\b/i.test(body.Body || "")) {
        return fail("INVALID_FIELD_FOR_INSERT_UPDATE", "WITH SECURITY_ENFORCED is no longer supported, use WITH USER_MODE instead.");
      }
      if (type === "LightningComponentBundle" || type === "AuraDefinitionBundle") {
        const id = newId(type === "LightningComponentBundle" ? "0Rb" : "0Ab");
        mockBundles[id] = {name: body.FullName || body.DeveloperName, hasBase: false};
        return json(res, 201, {id, success: true, errors: []});
      }
      if (type === "LightningComponentResource") {
        const b = mockBundles[body.LightningComponentBundleId] || {name: "c", hasBase: true};
        const isBase = body.FilePath === `lwc/${b.name}/${b.name}.js`;
        if (!b.hasBase && !isBase) return fail("FIELD_INTEGRITY_EXCEPTION", `No base file for markup://c:${b.name}: Source [Source]`);
        if (isBase) b.hasBase = true;
        mockDeployLog.push(`${type} ${body.FilePath}`);
        return json(res, 201, {id: newId("0Rd"), success: true, errors: []});
      }
      if (type === "AuraDefinition") {
        const b = mockBundles[body.AuraDefinitionBundleId] || {name: "c", hasBase: true};
        const isBase = /^(COMPONENT|APPLICATION|EVENT|INTERFACE|TOKENS)$/.test(body.DefType || "");
        if (!b.hasBase && !isBase) return fail("FIELD_INTEGRITY_EXCEPTION", `No base file for markup://c:${b.name}: Source [Source]`);
        if (isBase) b.hasBase = true;
        mockDeployLog.push(`${type} ${body.DefType}`);
        return json(res, 201, {id: newId("0Ad"), success: true, errors: []});
      }
      mockDeployLog.push(`${type} ${body.Name || body.FullName || ""}`);
      return json(res, 201, {id: newId(type === "ApexClass" ? "01p" : type === "ApexTrigger" ? "01q" : "066"), success: true, errors: []});
    });
    return undefined;
  }
  const perm = /\/data\/v[\d.]+\/sobjects\/(PermissionSet|ObjectPermissions|FieldPermissions|PermissionSetAssignment)\/?$/.exec(p);
  if (perm && req.method === "POST") {
    permPosts[perm[1]] = (permPosts[perm[1]] || 0) + 1;
    return json(res, 201, {id: "0PS" + String(Object.values(permPosts).reduce((a, b) => a + b, 0)).padStart(12, "0") + "AAA", success: true, errors: []});
  }

  const record = /\/sobjects\/([A-Za-z0-9_]+)\/([a-zA-Z0-9]{15,18})\/?$/.exec(p);
  if (record && req.method === "GET") {
    const rows = tables[record[1].toLowerCase()] || [];
    return json(res, 200, rows.find(r => r.Id === record[2]) || {attributes: {type: record[1]}, Id: record[2], Name: "Demo record"});
  }
  // Show API Names on the harness's fake Order page (test/smoke.html): its
  // labels mapped to API names, as the UI API layout endpoint returns them.
  if (/\/ui-api\/layout\/Order\b/.test(p)) {
    const fields = [["Order Name", "Name"], ["Order Number", "OrderNumber"], ["Account Name", "AccountId"], ["Status", "Status"],
      ["Order Start Date", "EffectiveDate"], ["Order Amount", "TotalAmount"], ["Order Owner", "OwnerId"],
      ["Contract Number", "ContractId"], ["Bill To Contact", "BillToContactId"]];
    return json(res, 200, {sections: [{layoutRows: fields.map(([label, apiName]) =>
      ({layoutItems: [{label, layoutComponents: [{componentType: "Field", apiName, label}]}]}))}]});
  }
  if (p.includes("/ui-api/")) return json(res, 200, {fields: {}, layouts: {}, records: {}});
  if (req.method === "GET") return json(res, 200, {});
  // Writes succeed without changing anything.
  return json(res, req.method === "DELETE" ? 204 : 200, req.method === "DELETE" ? undefined : {id: "a00dN000000NEWAAA", success: true, errors: []});
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, {"Content-Type": "text/plain"});
      return res.end("Not found");
    }
    res.writeHead(200, {"Content-Type": MIME[path.extname(filePath)] || "application/octet-stream", "Cache-Control": "no-store"});
    res.end(data);
  });
}

// Canned OpenAI-compatible endpoint so AI features can be exercised without
// a real key: set provider "OpenAI Compatible", base URL
// http://127.0.0.1:<PORT>/mock-llm/v1 and any key.
let lastLlmRequest = null;
const permPosts = {};
const mockBundles = {};
const mockDeployLog = [];
let mockToolSeq = 0;
let mockLastFieldUpdate = "";
// Canned LWC bundle for "Build with AI" (valid enough to pass checkLwcBundle).
function mockLwcBundle(name) {
  const cls = name.charAt(0).toUpperCase() + name.slice(1);
  return JSON.stringify({
    label: "Open Cases", description: "Open cases of the account on its record page.", targets: ["lightning__RecordPage"],
    files: {
      html: `<template>\n    <lightning-card title="Open Cases" icon-name="standard:case">\n        <lightning-datatable key-field="Id" data={cases} columns={columns} hide-checkbox-column></lightning-datatable>\n    </lightning-card>\n</template>`,
      js: `import { LightningElement, api, wire } from 'lwc';\nimport getOpenCases from '@salesforce/apex/OpenCasesController.getOpenCases';\n\n` +
        `export default class ${cls} extends LightningElement {\n    @api recordId;\n    columns = [\n        { label: 'Case', fieldName: 'CaseNumber' },\n        { label: 'Subject', fieldName: 'Subject' }\n    ];\n` +
        `    cases = [];\n\n    @wire(getOpenCases, { accountId: '$recordId' })\n    wired({ data }) {\n        if (data) this.cases = data;\n    }\n}`,
      css: ":host {\n    display: block;\n}",
    },
    apex: [{name: "OpenCasesController", body: "public with sharing class OpenCasesController {\n    @AuraEnabled(cacheable=true)\n" +
      "    public static List<Case> getOpenCases(Id accountId) {\n        return [SELECT Id, CaseNumber, Subject FROM Case WHERE AccountId = :accountId AND IsClosed = false WITH USER_MODE LIMIT 50];\n    }\n}"}],
    explanation: "Shows the account's open cases in a table. Add it to an Account record page in Lightning App Builder.",
  });
}

// Canned Apex class / trigger / page / Aura reply for "Build with AI".
function mockCode(user) {
  const name = (/\nName: ([A-Za-z0-9_]+)/.exec("\n" + user) || [])[1] || "Demo";
  const object = (/\nObject: ([A-Za-z0-9_]+)/.exec("\n" + user) || [])[1] || "Account";
  const kind = (/^Kind: (.*)$/m.exec(user) || [])[1] || "";
  const files = /trigger/.test(kind) ? {
    [`triggers/${name}.trigger`]: `trigger ${name} on ${object} (before update) {\n    ${object}Escalation.run(Trigger.new, Trigger.oldMap);\n}`,
    [`classes/${object}Escalation.cls`]: `public with sharing class ${object}Escalation {\n    public static void run(List<${object}> rows, Map<Id, ${object}> oldMap) {\n        for (${object} r : rows) {\n            // Bulk-safe: no SOQL or DML in the loop.\n        }\n    }\n}`,
  } : /Visualforce/.test(kind) ? {
    [`pages/${name}.page`]: `<apex:page standardController="${object}" renderAs="pdf" lightningStylesheets="true">\n    <h1>{!${object}.Name}</h1>\n</apex:page>`,
  } : /Aura/.test(kind) ? {
    [`aura/${name}/${name}.cmp`]: `<aura:component implements="flexipage:availableForRecordHome,force:hasRecordId" access="global">\n    <lightning:card title="Contacts"><p class="slds-p-horizontal_small">{!v.recordId}</p></lightning:card>\n</aura:component>`,
    [`aura/${name}/${name}Controller.js`]: "({\n    init: function (component, event, helper) {\n    }\n})",
  } : {
    [`classes/${name}.cls`]: `public with sharing class ${name} {\n    public static Integer closeStale() {\n        List<Opportunity> rows = [SELECT Id FROM Opportunity WHERE IsClosed = false AND CreatedDate < LAST_N_DAYS:90 WITH USER_MODE LIMIT 200];\n        for (Opportunity o : rows) { o.StageName = 'Closed Lost'; }\n        update rows;\n        return rows.size();\n    }\n}`,
    [`classes/${name}Test.cls`]: `@IsTest\nprivate class ${name}Test {\n    @IsTest static void closesStale() {\n        Test.startTest();\n        Integer n = ${name}.closeStale();\n        Test.stopTest();\n        System.assert(n >= 0, 'Count should not be negative');\n    }\n}`,
  };
  return JSON.stringify({files: Object.entries(files).map(([path, content]) => ({path, content})), label: "",
    description: "Generated by the mock AI.", explanation: "Mock AI wrote this so the preview can show the flow. Review the files, then deploy."});
}

// Canned edit for "Ask AI to change" / "Fix with AI": restyle the CSS file.
function mockRevision(user) {
  const name = (/\nName: ([A-Za-z0-9_]+)/.exec("\n" + user) || [])[1] || "c";
  const fixing = /deploy error to fix/.test(user);
  // Code drafts: fix the file with the reported error (drop COMPILE_ERROR / Missing_Field__c lines), else the first.
  if (!/^Kind: lwc$/m.test(user)) {
    const blocks = [...user.matchAll(/=== ([^\n]+?) ===\n([\s\S]*?)(?=\n=== |$)/g)];
    const m = blocks.find(b => /COMPILE_ERROR|Missing_Field__c/.test(b[2])) || blocks[0];
    if (m && !/\.css$/.test(m[1])) {
      const fixed = m[2].split("\n").filter(l => !/COMPILE_ERROR|Missing_Field__c/.test(l)).join("\n");
      const content = fixed !== m[2] ? fixed : m[2].replace(/\{/, "{\n    // Reviewed by AI: null-safe and bulk-safe.");
      return JSON.stringify({files: {[m[1]]: content},
        explanation: fixed !== m[2] ? "Removed the line that referenced an undefined variable." : "Added a review note; the logic already looked bulk-safe."});
    }
  }
  const path = (/=== (lwc\/[^ ]+\.css) ===/.exec(user) || [])[1] || `lwc/${name}/${name}.css`;
  return JSON.stringify({files: {[path]: ":host {\n    display: block;\n}\n\nlightning-card {\n    --slds-c-card-spacing-block: 0.75rem;\n}"},
    explanation: fixing ? "Fixed the reported error by tidying the stylesheet." : "Tightened the card spacing in the stylesheet."});
}

// Object Builder: a plan using the newer field types; a refinement keeps the
// current plan (embedded in the user message) and adds a Priority picklist.
function mockObjectPlan(user, refine) {
  if (refine) {
    const m = /\{[\s\S]*\}/.exec(user);
    let plan = null;
    try { plan = m ? JSON.parse(m[0]) : null; } catch { plan = null; }
    if (plan && Array.isArray(plan.fields)) {
      plan.fields.push({label: "Priority", name: "Priority__c", type: "Picklist", values: ["Low", "Medium", "High"], description: "How urgent it is"});
      return JSON.stringify(plan);
    }
  }
  return JSON.stringify({
    object: {label: "Order", pluralLabel: "Orders", name: "Order__c", description: "Customer orders", enableHistory: true,
      nameField: {label: "Order Number", type: "AutoNumber", format: "ORD-{00000}"}, sharingModel: "ReadWrite"},
    fields: [
      {label: "Quantity", name: "Quantity__c", type: "Number", precision: 18, scale: 0, description: "Units ordered"},
      {label: "Unit Price", name: "Unit_Price__c", type: "Currency", precision: 18, scale: 2, description: "Price per unit"},
      {label: "Total", name: "Total__c", type: "Formula", returnType: "Currency", formula: "Quantity__c * Unit_Price__c", description: "Quantity × price"},
      {label: "Category", name: "Category__c", type: "Picklist", values: ["Hardware", "Software"], description: "What was ordered", trackHistory: true},
      {label: "Item", name: "Item__c", type: "Picklist", values: ["Laptop", "Phone", "License"], controllingField: "Category__c",
        dependencies: {Hardware: ["Laptop", "Phone"], Software: ["License"]}, description: "Item for the category"},
      {label: "Delivery Time", name: "Delivery_Time__c", type: "Time", description: "Preferred delivery time"}
    ],
    validationRules: [{name: "Quantity_Positive", formula: "Quantity__c <= 0", message: "Quantity must be at least 1", field: "Quantity__c"}],
    listViews: [{name: "All_Orders", label: "All Orders", columns: ["NAME", "Quantity__c", "Total__c"]}],
    compactLayout: {fields: ["Name", "Total__c", "Category__c"]}
  });
}

function mockLlm(req, res) {
  let raw = "";
  req.on("data", c => { raw += c; });
  req.on("end", () => {
    let body = {};
    try { body = JSON.parse(raw || "{}"); } catch { /* keep empty */ }
    lastLlmRequest = body;
    const system = String(((body.messages || [])[0] || {}).content || "");
    const msgs = body.messages || [];
    const user = String((msgs[msgs.length - 1] || {}).content || "");
    const aibReply = flowsLlm(system, user) ?? analyticsLlm(system, user);
    const guideReply = aibReply != null ? aibReply : askOrgLlm(system, user) != null ? askOrgLlm(system, user) : orgGuideLlm(system, user);
    const content = guideReply != null ? guideReply : /anonymous Apex; fix THAT error/.test(system)
      ? (() => {
        // Run Apex fix: drop the "oops" line Salesforce rejected; data errors get no code change.
        const code = user.split("Apex code:\n").slice(1).join("Apex code:\n");
        return /oops/.test(code)
          ? JSON.stringify({ok: false, error: "Unexpected token 'oops'", line: 2, explanation: "Line 2 has a stray word; removed it.",
            fixedCode: code.split("\n").filter(l => !l.includes("oops")).join("\n")})
          : JSON.stringify({ok: false, error: "Data problem", line: null, explanation: "This looks like a data or setup issue, not the code.", fixedCode: ""});
      })()
      : /fix a failed validation or deployment in SandShift/.test(system)
      ? (/separate deploy|same package/i.test(user)
        ? "You can fix this **in the same package**: Salesforce orders the types itself, so add the missing items and validate again.\n\n1. Add **InvoiceTax** (press “＋ Add it to the deploy”).\n2. Validate again.\n\nA separate first deploy is only needed if InvoiceTax fails on its own."
        : "**Root causes**\n\n1. **Missing Apex class InvoiceTax**: the LWC `invoiceCard` calls it.\n   - Fix: add it to this deploy and validate again.\n2. **User priya@demo.saralforce.dev doesn't exist**: change `siteAdmin` on **Customer_Portal1**.")
      : /repair a flow in Flow Builder/.test(system)
      ? "THE PLAN\nFix the loop first: it is what stops the flow on a large batch. Then add the fault path.\n\nGET AND UPDATE IN THE LOOP\n1. Before the loop, add a Get Records that gets all the contacts of these accounts at once.\n2. In the loop, replace \"Mark the contact\" with an Assignment that adds the contact to a collection variable.\n3. After the loop (After Last), add one Update Records that saves the collection.\n\nHARD-CODED OWNER ID\n1. Add a Get Records on Group where Developer Name is Renewals, and use its Id as the owner."
      : /writing the manual runbook/.test(system)
      ? JSON.stringify({steps: [
        {phase: "pre", title: "Tell finance users about the release window", detail: "Invoices can't be edited for 10 minutes while it deploys."},
        {phase: "post", title: "Check the Invoice tax rate setting", detail: "The audit trail shows the tax rate was changed by hand in the source.", setupPath: "/lightning/setup/CustomSettings/home"}
      ]})
      : /design custom objects|refine their custom object design/.test(system)
      ? mockObjectPlan(user, /refine their custom object design/.test(system))
      : /Write ONE complete, deployable piece of metadata/.test(system)
      ? mockCode(user)
      : /Write ONE complete, deployable component/.test(system)
      ? mockLwcBundle((/Component folder name: ([A-Za-z0-9]+)/.exec(user) || [])[1] || "openCases")
      : /editing a draft before it is deployed/.test(system)
      ? mockRevision(user)
      : /writing validation rules/.test(system)
      ? JSON.stringify({ruleName: "Close_Date_Not_Past", formula: "AND(\n  ISPICKVAL(Industry, \"Energy\"),\n  ISBLANK(Phone),\n  NOT($Permission.Bypass_Validation),\n  $Profile.Name <> \"System Administrator\"\n)",
        errorMessage: "Energy accounts need a phone number.", errorDisplayField: "Phone", description: "Phone required for energy accounts; admins can skip it.",
        explanation: "Blocks saving an Energy account with no phone, unless you are a System Administrator."})
      : /request into ONE valid SOQL/.test(system)
      ? JSON.stringify({query: "SELECT Id, Name, Industry FROM Account WHERE Industry = 'Energy' LIMIT 200", explanation: "Accounts in the Energy industry, up to 200."})
      : /rewrite the user's request for a Salesforce custom-object design assistant/.test(system)
      ? "Create a Support Ticket object to track customer issues for Accounts. Must-have fields: Subject (text), Description (long text), " +
        "Priority (picklist: Low, Medium, High, Critical), Status (picklist: New, In Progress, Waiting on Customer, Resolved), " +
        "SLA Due Date (date/time) and a lookup to Account and Contact. Nice to have: Resolution Notes and a formula flag for overdue tickets. " +
        "Expect about 2,000 tickets a month; agents own their tickets and managers see their team's."
      : /reviewing ONE Salesforce debug log/.test(system)
      ? "WHAT HAPPENED\nA trigger on Account called PaymentGateway.applyCredits, which ran a query and an update for each of 12 invoices, then stopped at line 22.\n\n" +
        "ERRORS\nSystem.NullPointerException: Attempt to de-reference a null object (PaymentGateway, line 22).\n\n" +
        "DEBUG HIGHLIGHTS\nThe same SELECT on Account ran 12 times from line 15, and Update Account ran 12 times from line 18. The callout to pay.example.com took 2.4 s.\n\n" +
        "NEXT STEP\nCheck the variable used on line 22 for null before using it, and move the query and update out of the loop."
      : /suggest|fix/i.test(system) && /fixedQuery/.test(system)
      ? JSON.stringify({explanation: "Account has no field called Nme: it is a typo for Name.", fixedQuery: "SELECT Id, Name FROM Account LIMIT 50"})
      : "Returns the Id and Name of up to 50 Account records. There is no filter, so any 50 accounts may come back.";
    // Token usage like a real endpoint (about 4 characters a token).
    const promptTokens = Math.round(JSON.stringify(body.messages || []).length / 4);
    const usage = {prompt_tokens: promptTokens, completion_tokens: Math.round(content.length / 4),
      total_tokens: promptTokens + Math.round(content.length / 4)};
    if (body.stream) {
      // Server-sent events in a few chunks, like a real streaming provider.
      res.writeHead(200, {"Content-Type": "text/event-stream", "Cache-Control": "no-cache", "Access-Control-Allow-Origin": "*"});
      for (let i = 0; i < content.length; i += 400) {
        res.write(`data: ${JSON.stringify({id: "mock", object: "chat.completion.chunk", choices: [{index: 0, delta: {content: content.slice(i, i + 400)}}]})}\n\n`);
      }
      res.write(`data: ${JSON.stringify({id: "mock", choices: [{index: 0, delta: {}, finish_reason: "stop"}], usage})}\n\n`);
      return res.end("data: [DONE]\n\n");
    }
    json(res, 200, {id: "mock", object: "chat.completion", choices: [{index: 0, message: {role: "assistant", content}, finish_reason: "stop"}], usage});
  });
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === "/mock-perm") return json(res, 200, permPosts);
  if (url.pathname === "/mock-release") {
    if (url.searchParams.get("reset")) { resetRelease(); resetGithub(); }
    return releaseRest(req, res, url, json);
  }
  if (url.pathname === "/mock-github-state") return json(res, 200, githubState());
  if (url.pathname === "/mock-analytics") {
    if (url.searchParams.get("reset")) resetAnalytics();
    return json(res, 200, analyticsState());
  }
  if (url.pathname.startsWith("/mock-github/")) return mockGithub(req, res, url, json);
  if (url.pathname === "/mock-deploy-log") return json(res, 200, {creates: mockDeployLog, lastFieldUpdate: mockLastFieldUpdate});
  if (url.pathname.startsWith("/services/") || url.pathname.startsWith("/cometd/")) return api(req, res, url);
  // GET /mock-org?production=1 turns the demo org into production (trial: one
  // with a trial end date, developer: a Developer Edition, 0 = back).
  if (url.pathname === "/mock-org") {
    const kind = url.searchParams.get("production");
    Object.assign(tables.organization[0], {IsSandbox: !kind || kind === "0", OrganizationType: kind === "1" || kind === "trial" ? "Enterprise Edition" : "Developer Edition",
      TrialExpirationDate: kind === "trial" ? new Date(Date.now() + 60 * 86400e3).toISOString().replace("Z", "+0000") : null});
    return json(res, 200, tables.organization[0]);
  }
  if (url.pathname === "/mock-llm/last") return json(res, 200, lastLlmRequest);
  if (url.pathname.startsWith("/mock-llm/")) {
    if (req.method === "OPTIONS") return api(req, res, url);
    return mockLlm(req, res);
  }
  // The harness stands in for both the Salesforce page and the panel page.
  // /lightning/r/<Object>/<Id>/view mimics a record page for record-aware
  // features such as Show API Names.
  if (url.pathname === "/" || url.pathname === "/smoke.html" || url.pathname === "/object-creator.html" ||
      url.pathname.startsWith("/lightning/")) {
    return serveFile(res, harness);
  }
  const filePath = path.normalize(path.join(addonDir, decodeURIComponent(url.pathname)));
  if (!filePath.startsWith(addonDir)) {
    res.writeHead(403);
    return res.end();
  }
  serveFile(res, filePath);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`SaralForce preview: http://127.0.0.1:${PORT}/smoke.html?host=127.0.0.1`);
});
