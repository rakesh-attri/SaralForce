// Mock OmniStudio Data Mappers (OmniDataTransform, standard runtime) for the
// dev server and the unit tests. Same shape as a real retrieve: one flat
// <omniDataTransformItem> per row with a globalKey. The demo org and UAT
// differ on purpose (a changed formula, a row only in one org, a duplicate
// target) so Compare has something to show.

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function item(name, f) {
  const fields = {disabled: "false", filterGroup: "0.0", inputObjectQuerySequence: "0.0", linkedObjectSequence: "0.0", name,
    outputCreationSequence: "0.0", outputObjectName: "json", requiredForUpsert: "false", upsertKey: "false", ...f};
  return "    <omniDataTransformItem>\n" + Object.keys(fields).sort().map(k => `        <${k}>${esc(fields[k])}</${k}>`).join("\n") + "\n    </omniDataTransformItem>";
}

export function dataMapperXml({name, version = 1, type, inputType = "JSON", outputType = "JSON", description = "", active = true, items}) {
  const head = {active: String(active), description, inputType, name, outputType, type,
    uniqueName: `${name}_${version}`, versionNumber: `${version}.0`, assignmentRulesUsed: "false", fieldLevelSecurityEnabled: "true",
    rollbackOnError: "false", nullInputsIncludedInOutput: "false", processSuperBulk: "false", responseCacheTtlMinutes: "0.0"};
  if (!description) delete head.description;
  return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<OmniDataTransform xmlns=\"http://soap.sforce.com/2006/04/metadata\">\n" +
    Object.keys(head).sort().map(k => `    <${k}>${esc(head[k])}</${k}>`).join("\n") + "\n" +
    items.map(f => item(name, f)).join("\n") + "\n</OmniDataTransform>\n";
}

const map = (key, input, output, extra = {}) => ({globalKey: key, inputFieldName: input, outputFieldName: output, outputCreationSequence: "1.0", ...extra});
const step = (key, seq, object, variable, field, op, value) => ({globalKey: key, inputObjectName: object, inputObjectQuerySequence: `${seq}.0`,
  outputFieldName: variable, inputFieldName: field, filterOperator: op, filterValue: value});
const formula = (key, seq, expr, result) => ({globalKey: key, formulaExpression: expr, formulaResultPath: result, formulaSequence: `${seq}.0`,
  outputFieldName: "Formula", outputObjectName: "Formula"});
const load = (key, seq, object, input, field, extra = {}) => ({globalKey: key, inputFieldName: input, outputObjectName: object, outputFieldName: field, outputCreationSequence: `${seq}.0`, ...extra});

// org: "demo" (127.0.0.1, the newer copy) or "uat" (localhost).
export function dataMappers(org) {
  const uat = org === "uat";
  return {
    GetStudentInvoices_2: dataMapperXml({name: "GetStudentInvoices", version: 2, type: "Extract", description: "Pending invoices of a student account",
      items: [
        step("GetStudentInvoicesCustom1001", 1, "Account", "Account", "Id", "=", "AccountId"),
        step("GetStudentInvoicesCustom1002", 2, "Invoice__c", "Invoice", "Account__c", "=", "Account:Id"),
        step("GetStudentInvoicesCustom1003", 2, "Invoice__c", "Invoice", "Status__c", "=", uat ? "\"Open\"" : "\"Pending\""),
        map("GetStudentInvoicesCustom2001", "Account:Name", "StudentName"),
        map("GetStudentInvoicesCustom2002", "Invoice:Name", "Invoices:InvoiceNumber"),
        map("GetStudentInvoicesCustom2003", "Invoice:Amount__c", uat ? "Invoices:Total" : "Invoices:AmountDue"),
        map("GetStudentInvoicesCustom2004", "Invoice:Status__c", "Invoices:Status")
      ]}),
    PaymentResponseTransform_1: dataMapperXml({name: "PaymentResponseTransform", type: "Transform", description: "Payment gateway response → Salesforce shape",
      items: [
        map("PaymentResponseTransformCustom1", "transaction_id", "transactionId"),
        map("PaymentResponseTransformCustom2", "payment_status", "status", uat ? {} : {defaultValue: "Pending"}),
        map("PaymentResponseTransformCustom3", "amount", "paymentAmount"),
        ...(uat ? [] : [map("PaymentResponseTransformCustom4", "gateway_ref", "gatewayReference")]),
        formula("PaymentResponseTransformCustom5", 1, uat ? "payment_status" : "UPPER(payment_status)", "statusCode"),
        // A second row writing "status": the duplicate-target check.
        map("PaymentResponseTransformCustom6", "statusCode", "status")
      ]}),
    SavePayment_1: dataMapperXml({name: "SavePayment", type: "Load", outputType: "SObject", description: "Saves a payment against its invoice",
      items: [
        load("SavePaymentCustom1", 1, "Payment__c", "transactionId", "Transaction_Id__c", {upsertKey: "true"}),
        load("SavePaymentCustom2", 1, "Payment__c", "paymentAmount", "Amount__c"),
        load("SavePaymentCustom3", 1, "Payment__c", "status", "Status__c"),
        load("SavePaymentCustom4", 1, "Payment__c", "invoiceId", "Invoice__c"),
        load("SavePaymentCustom5", 2, "Invoice__c", "invoiceId", "Id", {upsertKey: "true"}),
        load("SavePaymentCustom6", uat ? 1 : 2, "Invoice__c", "status", "Status__c")
      ]}),
    GetAccountBasics_1: dataMapperXml({name: "GetAccountBasics", type: "Extract",
      items: [
        step("GetAccountBasicsCustom1", 1, "Account", "Account", "Id", "=", "AccountId"),
        map("GetAccountBasicsCustom2", "Account:Name", "Name"),
        map("GetAccountBasicsCustom3", "Account:Phone", "Phone"),
        map("GetAccountBasicsCustom4", "Account:Industry", "Industry")
      ]})
  };
}

// Retrieve-zip entries: "omniDataTransforms/<fullName>.rpt" (the org's own
// mappers; packaged ones are never handed over by the Metadata API).
export function dataMapperFiles(org) {
  return Object.fromEntries(Object.entries(dataMappers(org)).map(([n, x]) => [n, {[`omniDataTransforms/${n}.rpt`]: x}]));
}

// Shipped by a Salesforce package: visible to SOQL, not to retrieve.
export function packagedMappers() {
  return {
    BillClctnGetContacts_1: dataMapperXml({name: "BillClctnGetContacts", type: "Turbo Extract", description: "Gets the billing contacts of an account",
      items: [
        step("BillClctnGetContactsCustom1", 1, "Contact", "Contact", "AccountId", "=", "AccountId"),
        map("BillClctnGetContactsCustom2", "Contact:Name", "Contacts:Name"),
        map("BillClctnGetContactsCustom3", "Contact:Email", "Contacts:Email")
      ]}),
    BillClctnTransformPayment_1: dataMapperXml({name: "BillClctnTransformPayment", type: "Transform", active: false, description: "Transforms the payment gateway payload",
      items: [map("BillClctnTransformPaymentCustom1", "payload:amount", "amount"), map("BillClctnTransformPaymentCustom2", "payload:ref", "reference")]})
  };
}

// Every mapper of an org as query records: {header: OmniDataTransform rows,
// items: OmniDataTransformItem rows}. Tags become fields with a capital first
// letter; booleans get an "Is" prefix (as in the real objects).
const BOOL_TAGS = new Set(["active", "disabled", "upsertKey", "requiredForUpsert", "assignmentRulesUsed", "fieldLevelSecurityEnabled",
  "rollbackOnError", "nullInputsIncludedInOutput", "processSuperBulk"]);
const tagField = t => (BOOL_TAGS.has(t) ? "Is" : "") + t[0].toUpperCase() + t.slice(1);
const unesc = s => s.replace(/&quot;/g, "\"").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
function flat(block) {
  const out = {};
  for (const m of block.matchAll(/<(\w+)>([^<]*)<\/\1>/g)) {
    const v = unesc(m[2]);
    out[tagField(m[1])] = BOOL_TAGS.has(m[1]) ? v === "true" : /^-?\d+\.\d+$/.test(v) ? Number(v) : v;
  }
  return out;
}
export function dataMapperRecords(org) {
  const all = {...dataMappers(org), ...(org === "demo" ? packagedMappers() : {})};
  const header = [];
  const items = [];
  let n = 0;
  for (const [fullName, xml] of Object.entries(all)) {
    const id = `0jI00000000${String(++n).padStart(4, "0")}AAA`;
    const packaged = /^BillClctn/.test(fullName);
    const head = flat(xml.replace(/<omniDataTransformItem>[\s\S]*?<\/omniDataTransformItem>/g, ""));
    header.push({attributes: {type: "OmniDataTransform"}, Id: id, ...head, NamespacePrefix: null, IsManagedUsingStdDesigner: true,
      LastModifiedDate: new Date(Date.now() - n * 86400e3).toISOString(), LastModifiedBy: {Name: packaged ? "Salesforce" : "Shivam Ojha"}, _packaged: packaged});
    for (const m of xml.matchAll(/<omniDataTransformItem>([\s\S]*?)<\/omniDataTransformItem>/g)) {
      items.push({attributes: {type: "OmniDataTransformItem"}, Id: `0jJ${String(items.length).padStart(12, "0")}`, OmniDataTransformationId: id, ...flat(m[1])});
    }
  }
  return {header, items};
}

// An Integration Procedure and an OmniScript that call GetStudentInvoices.
const procElement = (name, type, cfg, seq) => "    <omniProcessElements>\n" +
  `        <isActive>true</isActive>\n        <level>0.0</level>\n        <name>${name}</name>\n        <omniProcessVersionNumber>0.0</omniProcessVersionNumber>\n` +
  `        <propertySetConfig>${esc(JSON.stringify(cfg))}</propertySetConfig>\n        <sequenceNumber>${seq}.0</sequenceNumber>\n        <type>${type}</type>\n    </omniProcessElements>`;
export function omniProcessFiles() {
  const ip = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<OmniIntegrationProcedure xmlns=\"http://soap.sforce.com/2006/04/metadata\">\n" +
    "    <isActive>true</isActive>\n    <isIntegrationProcedure>true</isIntegrationProcedure>\n    <language>Procedure</language>\n    <name>GetStudentPayments</name>\n" +
    procElement("GetInvoices", "DataRaptor Extract Action", {bundle: "GetStudentInvoices", executionConditionalFormula: ""}, 1) + "\n" +
    procElement("ShapeResponse", "DataRaptor Transform Action", {bundle: "PaymentResponseTransform"}, 2) + "\n" +
    "    <subType>Payments</subType>\n    <type>Student</type>\n    <uniqueName>Student_Payments_Procedure_1</uniqueName>\n    <versionNumber>1.0</versionNumber>\n</OmniIntegrationProcedure>\n";
  const os = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<OmniScript xmlns=\"http://soap.sforce.com/2006/04/metadata\">\n" +
    "    <isActive>true</isActive>\n    <isIntegrationProcedure>false</isIntegrationProcedure>\n    <language>English</language>\n    <name>StudentPayment</name>\n" +
    procElement("LoadInvoices", "DataRaptor Extract Action", {bundle: "GetStudentInvoices"}, 1) + "\n" +
    procElement("SavePaymentStep", "DataRaptor Post Action", {bundle: "SavePayment"}, 2) + "\n" +
    "    <subType>Student</subType>\n    <type>Payment</type>\n    <uniqueName>Payment_Student_English_1</uniqueName>\n    <versionNumber>1.0</versionNumber>\n</OmniScript>\n";
  return {
    OmniIntegrationProcedure: {Student_Payments_Procedure_1: {"omniIntegrationProcedures/Student_Payments_Procedure_1.oip": ip}},
    OmniScript: {Payment_Student_English_1: {"omniScripts/Payment_Student_English_1.os": os}}
  };
}

// REST for the two query objects, per org (UAT is told apart by its session).
// A package that keeps its own Data Mappers in vlocity_ps__DRBundle__c (the
// demo org only): the OmniDataTransform query doesn't return these.
export const PACKAGE_BUNDLES = ["PSSExpCloudGetUserType", "PSSExpCloudGetPersonAccount", "PSSExpCloudGetComplaintName", "PSSDRGetCaseDetails",
  "EDUStuSuccessGetCarePlans", "EDUStuSuccessGetCarePlansByFilter", "EDUSchedulerGetWorkType", "MentoringGetProviderOfferings"]
  .map((Name, i) => ({Id: "a0Z" + String(i + 1).padStart(12, "0") + "AAA", Name, vlocity_ps__Type__c: i === 3 ? "Extract (JSON)" : "Turbo Extract",
    vlocity_ps__Description__c: i % 3 ? "Gets " + Name.replace(/^[A-Z]+(Cloud)?Get/, "").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase() : "",
    vlocity_ps__IsActive__c: true, LastModifiedDate: "2026-11-20T10:00:00.000Z"}));

// A Data Mapper view like the one a customer org showed (OmniDataMapperView):
// no Name field (DeveloperName instead), no LastModifiedDate, and ORDER BY
// refused, so a reader has to use the fields its describe lists.
const VIEW_FIELDS = ["Id", "DeveloperName", "MasterLabel", "Type", "Description", "IsActive", "VersionNumber"];
const VIEW_ROWS = PACKAGE_BUNDLES.map(b => ({Id: b.Id.replace(/^a0Z/, "0jX"), DeveloperName: b.Name, MasterLabel: b.Name,
  Type: b.vlocity_ps__Type__c.replace(/ \(JSON\)$/, ""), Description: b.vlocity_ps__Description__c, IsActive: true, VersionNumber: 1}));

export function omniRest(req, res, url, json, {org2Session}) {
  const isOrg2 = String(req.headers.authorization || "").includes(org2Session);
  if (!isOrg2 && /\/sobjects\/OmniDataMapperView\/describe\/?$/.test(url.pathname)) {
    json(res, 200, {name: "OmniDataMapperView", label: "Data Mapper", queryable: true,
      fields: VIEW_FIELDS.map(name => ({name, type: name === "IsActive" ? "boolean" : "string", nameField: name === "DeveloperName"}))});
    return true;
  }
  const vq = url.searchParams.get("q") || "";
  if (/\/(query|queryAll)\/?$/.test(url.pathname) && /\bfrom\s+OmniDataMapperView\b/i.test(vq)) {
    const bad = ((/^select\s+(.*?)\s+from/i.exec(vq) || [])[1] || "").split(",").map(x => x.trim()).find(x => !VIEW_FIELDS.includes(x));
    if (bad || /order\s+by/i.test(vq)) {
      json(res, 400, [{errorCode: "INVALID_FIELD", message: bad ? `No such column '${bad}' on entity 'OmniDataMapperView'.` : "ORDER BY is not supported on OmniDataMapperView."}]);
      return true;
    }
    json(res, 200, {totalSize: isOrg2 ? 0 : VIEW_ROWS.length, done: true, records: isOrg2 ? [] : VIEW_ROWS});
    return true;
  }
  if (!isOrg2 && /\/sobjects\/vlocity_ps__DRBundle__c\/describe\/?$/.test(url.pathname)) {
    json(res, 200, {name: "vlocity_ps__DRBundle__c", label: "DataRaptor Interface", queryable: true,
      fields: ["Id", "Name", "vlocity_ps__Type__c", "vlocity_ps__Description__c", "vlocity_ps__IsActive__c", "LastModifiedDate"].map(name => ({name, type: "string"}))});
    return true;
  }
  if (/\/(query|queryAll)\/?$/.test(url.pathname) && /\bfrom\s+vlocity_ps__DRBundle__c\b/i.test(url.searchParams.get("q") || "")) {
    const rows = isOrg2 ? [] : PACKAGE_BUNDLES;
    json(res, 200, {totalSize: rows.length, done: true, records: rows});
    return true;
  }
  const data = () => dataMapperRecords(isOrg2 ? "uat" : "demo");
  const describe = /\/sobjects\/(OmniDataTransform|OmniDataTransformItem)\/describe\/?$/.exec(url.pathname);
  if (describe) {
    const {header, items} = data();
    const sample = describe[1] === "OmniDataTransform" ? header : items;
    const names = new Set(sample.flatMap(r => Object.keys(r)).filter(k => k !== "attributes" && k !== "LastModifiedBy" && !k.startsWith("_")));
    const fields = [...names].map(n => ({name: n, type: n === "OmniDataTransformationId" ? "reference" : "string",
      referenceTo: n === "OmniDataTransformationId" ? ["OmniDataTransform"] : []}));
    fields.push({name: "LastModifiedById", type: "reference", referenceTo: ["User"], relationshipName: "LastModifiedBy"});
    json(res, 200, {name: describe[1], label: describe[1], queryable: true, fields});
    return true;
  }
  const q = url.searchParams.get("q") || "";
  const from = /\bfrom\s+(OmniDataTransformItem|OmniDataTransform)\b/i.exec(q);
  if (!/\/(query|queryAll)\/?$/.test(url.pathname) || !from) return false;
  const {header, items} = data();
  let rows = /item$/i.test(from[1]) ? items : header;
  const eq = /WHERE\s+(\w+)\s*=\s*'([^']*)'/i.exec(q);
  if (eq) rows = rows.filter(r => String(r[eq[1]]) === eq[2]);
  const inList = /WHERE\s+(\w+)\s+IN\s*\(([^)]*)\)/i.exec(q);
  if (inList) { const vals = inList[2].split(",").map(s => s.trim().replace(/^'|'$/g, "")); rows = rows.filter(r => vals.includes(String(r[inList[1]]))); }
  json(res, 200, {totalSize: rows.length, done: true, records: rows.map(r => Object.fromEntries(Object.entries(r).filter(([k]) => !k.startsWith("_"))))});
  return true;
}
