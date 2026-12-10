// Metadata API zip → Salesforce DX source format, for every kind of type,
// checked against the layout source-deploy-retrieve (sf project) uses, and
// back again (Git → deploy).
import {test} from "node:test";
import assert from "node:assert/strict";
import {registerTypes, componentsFromZip} from "../../addon/core/deploy.js";
import {textToBytes, bytesToText} from "../../addon/core/zip.js";
import {toSourceFiles, sourceToMdapi, sourceProject, resourceExt} from "../../addon/core/source-format.js";

// The types as an org's describeMetadata reports them.
registerTypes([
  {xmlName: "Document", directoryName: "documents", metaFile: true, inFolder: true},
  {xmlName: "EmailTemplate", directoryName: "email", suffix: "email", metaFile: true, inFolder: true},
  {xmlName: "Report", directoryName: "reports", suffix: "report", metaFile: false, inFolder: true},
  {xmlName: "CustomObjectTranslation", directoryName: "objectTranslations", suffix: "objectTranslation", metaFile: false, inFolder: false},
  {xmlName: "Bot", directoryName: "bots", suffix: "bot", metaFile: false, inFolder: false, childXmlNames: ["BotVersion"]},
  {xmlName: "CaseSettings", directoryName: "settings", suffix: "settings", metaFile: false, inFolder: false},
  {xmlName: "GenAiFunction", directoryName: "genAiFunctions", metaFile: false, inFolder: false},
  {xmlName: "Workflow", directoryName: "workflows", suffix: "workflow", metaFile: false, inFolder: false, childXmlNames: ["WorkflowRule"]},
  {xmlName: "CustomLabels", directoryName: "labels", suffix: "labels", metaFile: false, inFolder: false, childXmlNames: ["CustomLabel"]},
  {xmlName: "GlobalValueSet", directoryName: "globalValueSets", suffix: "globalValueSet", metaFile: false, inFolder: false}
]);

const x = (root, inner = "") => `<?xml version="1.0" encoding="UTF-8"?>\n<${root} xmlns="http://soap.sforce.com/2006/04/metadata">${inner}</${root}>\n`;
const MDAPI = new Map(Object.entries({
  "classes/A.cls": "public class A {}", "classes/A.cls-meta.xml": x("ApexClass"),
  "permissionsets/NxtPay_Payment_Admin.permissionset": x("PermissionSet", "<label>Admin</label>"),
  "profiles/Admin.profile": x("Profile"),
  "permissionsetgroups/G.permissionsetgroup": x("PermissionSetGroup"),
  "customPermissions/C.customPermission": x("CustomPermission"),
  "layouts/Inv__c-Inv Layout.layout": x("Layout"),
  "flexipages/F.flexipage": x("FlexiPage"),
  "flows/Fl.flow": x("Flow"),
  "tabs/Inv__c.tab": x("CustomTab"),
  "applications/App.app": x("CustomApplication"),
  "quickActions/Account.Q.quickAction": x("QuickAction"),
  "objects/Inv__c.object": x("CustomObject", "<label>Inv</label><fields><fullName>Amt__c</fullName><type>Number</type></fields>" +
    "<validationRules><fullName>V</fullName></validationRules><recordTypes><fullName>RT</fullName></recordTypes><listViews><fullName>All</fullName></listViews>" +
    "<webLinks><fullName>W</fullName></webLinks><compactLayouts><fullName>C</fullName></compactLayouts><fieldSets><fullName>FS</fullName></fieldSets>" +
    "<businessProcesses><fullName>BP</fullName></businessProcesses>"),
  "customMetadata/T.R.md": x("CustomMetadata"),
  "staticresources/Logo.resource": "PNGDATA", "staticresources/Logo.resource-meta.xml": x("StaticResource", "<contentType>image/png</contentType>"),
  "staticresources/Lib.resource": "ZIPDATA", "staticresources/Lib.resource-meta.xml": x("StaticResource", "<contentType>application/zip</contentType>"),
  "documents/Docs-meta.xml": x("DocumentFolder"), "documents/Docs/Pic.png": "IMG", "documents/Docs/Pic.png-meta.xml": x("Document"),
  "email/Mail-meta.xml": x("EmailFolder"), "email/Mail/Hi.email": "Hello", "email/Mail/Hi.email-meta.xml": x("EmailTemplate"),
  "reports/Sales-meta.xml": x("ReportFolder"), "reports/Sales/R1.report": x("Report"),
  "settings/Case.settings": x("CaseSettings"),
  "objectTranslations/Inv__c-en_US.objectTranslation": x("CustomObjectTranslation", "<fields><name>Amt__c</name><label>Amount</label></fields>"),
  "bots/B.bot": x("Bot", "<botVersions><fullName>v1</fullName></botVersions><label>B</label>"),
  "workflows/Inv__c.workflow": x("Workflow", "<rules><fullName>R</fullName></rules>"),
  "labels/CustomLabels.labels": x("CustomLabels", "<labels><fullName>L1</fullName><value>x</value></labels>"),
  "globalValueSets/G.globalValueSet": x("GlobalValueSet"),
  "lwc/cmp/cmp.js": "x", "lwc/cmp/cmp.js-meta.xml": x("LightningComponentBundle"),
  "genAiFunctions/Fn/Fn.genAiFunction-meta.xml": x("GenAiFunction"), "genAiFunctions/Fn/input/schema.json": "{}"
}).map(([p, t]) => [p, textToBytes(t)]));

const EXPECTED = [
  "classes/A.cls", "classes/A.cls-meta.xml",
  "permissionsets/NxtPay_Payment_Admin.permissionset-meta.xml", "profiles/Admin.profile-meta.xml",
  "permissionsetgroups/G.permissionsetgroup-meta.xml", "customPermissions/C.customPermission-meta.xml",
  "layouts/Inv__c-Inv Layout.layout-meta.xml", "flexipages/F.flexipage-meta.xml", "flows/Fl.flow-meta.xml",
  "tabs/Inv__c.tab-meta.xml", "applications/App.app-meta.xml", "quickActions/Account.Q.quickAction-meta.xml",
  "objects/Inv__c/Inv__c.object-meta.xml", "objects/Inv__c/fields/Amt__c.field-meta.xml",
  "objects/Inv__c/validationRules/V.validationRule-meta.xml", "objects/Inv__c/recordTypes/RT.recordType-meta.xml",
  "objects/Inv__c/listViews/All.listView-meta.xml", "objects/Inv__c/webLinks/W.webLink-meta.xml",
  "objects/Inv__c/compactLayouts/C.compactLayout-meta.xml", "objects/Inv__c/fieldSets/FS.fieldSet-meta.xml",
  "objects/Inv__c/businessProcesses/BP.businessProcess-meta.xml",
  "customMetadata/T.R.md-meta.xml",
  "staticresources/Logo.png", "staticresources/Logo.resource-meta.xml", "staticresources/Lib.zip", "staticresources/Lib.resource-meta.xml",
  "documents/Docs.documentFolder-meta.xml", "documents/Docs/Pic.png", "documents/Docs/Pic.document-meta.xml",
  "email/Mail.emailFolder-meta.xml", "email/Mail/Hi.email", "email/Mail/Hi.email-meta.xml",
  "reports/Sales.reportFolder-meta.xml", "reports/Sales/R1.report-meta.xml",
  "settings/Case.settings-meta.xml",
  "objectTranslations/Inv__c-en_US/Inv__c-en_US.objectTranslation-meta.xml", "objectTranslations/Inv__c-en_US/Amt__c.fieldTranslation-meta.xml",
  "bots/B/B.bot-meta.xml", "bots/B/v1.botVersion-meta.xml",
  "workflows/Inv__c.workflow-meta.xml", "labels/CustomLabels.labels-meta.xml", "globalValueSets/G.globalValueSet-meta.xml",
  "lwc/cmp/cmp.js", "lwc/cmp/cmp.js-meta.xml",
  "genAiFunctions/Fn/Fn.genAiFunction-meta.xml", "genAiFunctions/Fn/input/schema.json"
];

test("every type gets its Salesforce DX source path (-meta.xml, split objects, folders)", () => {
  const src = toSourceFiles(componentsFromZip(MDAPI, bytesToText), "");
  assert.deepEqual([...src.keys()].sort(), [...EXPECTED].sort());
  const bv = String(src.get("bots/B/v1.botVersion-meta.xml"));
  assert.match(bv, /^<\?xml[^>]*\?>\n<BotVersion xmlns="http:\/\/soap\.sforce\.com\/2006\/04\/metadata"><fullName>v1<\/fullName><\/BotVersion>/);
  assert.match(String(src.get("objectTranslations/Inv__c-en_US/Amt__c.fieldTranslation-meta.xml")), /<CustomFieldTranslation [^>]*><name>Amt__c<\/name><label>Amount<\/label>/);
  assert.doesNotMatch(String(src.get("bots/B/B.bot-meta.xml")), /botVersions/);
});

test("back from source format: the same components, same content", () => {
  const src = toSourceFiles(componentsFromZip(MDAPI, bytesToText), "");
  const back = sourceToMdapi(new Map([...src].map(([p, v]) => [p, typeof v === "string" ? textToBytes(v) : v])), bytesToText);
  assert.deepEqual(back.skipped, []);
  const before = componentsFromZip(MDAPI, bytesToText);
  const after = componentsFromZip(new Map([...back].map(([p, v]) => [p, typeof v === "string" ? textToBytes(v) : v])), bytesToText);
  const flat = s => String(s).replace(/\s+/g, "");
  // Child elements come back in Salesforce's own (alphabetical) order.
  const sorted = s => flat(s).replace(/^(<\?xml[^>]*\?>)?<(\w+)[^>]*>(.*)<\/\2>$/, (m, h, root, inner) => inner.split(/(?=<\w)/).filter(Boolean).sort().join(""));
  assert.deepEqual([...after.keys()].sort(), [...before.keys()].sort());
  for (const [k, c] of before) {
    for (const [p, t] of Object.entries(c.files)) {
      assert.ok(after.get(k).files[p] != null, `${k}: ${p} is back`);
      assert.equal(sorted(after.get(k).files[p]), sorted(t), `${k}: ${p} content`);
    }
  }
});

test("Source zip: a DX project with sfdx-project.json and the package.xml", () => {
  const files = new Map([...MDAPI].map(([p, b]) => ["unpackaged/" + p, b]));
  files.set("unpackaged/package.xml", textToBytes("<Package/>"));
  const out = sourceProject(files, bytesToText, {packageXml: "<Package>pkg</Package>", apiVersion: "68.0"});
  assert.ok(out.has("force-app/main/default/permissionsets/NxtPay_Payment_Admin.permissionset-meta.xml"));
  assert.ok(out.has("force-app/main/default/objects/Inv__c/fields/Amt__c.field-meta.xml"));
  assert.ok(![...out.keys()].some(p => /unpackaged|\.permissionset$/.test(p)));
  assert.deepEqual(JSON.parse(out.get("sfdx-project.json")).packageDirectories, [{path: "force-app", default: true}]);
  assert.equal(JSON.parse(out.get("sfdx-project.json")).sourceApiVersion, "68.0");
  assert.equal(out.get("manifest/package.xml"), "<Package>pkg</Package>");
  assert.equal(resourceExt("<contentType>text/css</contentType>"), "css");
  assert.equal(resourceExt("<contentType>application/x-weird</contentType>"), "bin");
});
