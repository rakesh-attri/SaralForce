// Two Agentforce agents for Metadata → Agents. The element names inside
// <planner> are the mock's best guess: Salesforce's schema could not be read
// when this was written, and core/agent-outline.js does not depend on them.
const xml = (root, body) => `<?xml version="1.0" encoding="UTF-8"?>\n<${root} xmlns="http://soap.sforce.com/2006/04/metadata">\n${body}\n</${root}>\n`;
const action = (name, label, type, target, description, asks = false) => `        <actions>
            <localDeveloperName>${name}</localDeveloperName>
            <masterLabel>${label}</masterLabel>
            <description>${description}</description>
            <invocationTarget>${target}</invocationTarget>
            <invocationTargetType>${type}</invocationTargetType>
            <isConfirmationRequired>${asks}</isConfirmationRequired>
        </actions>`;
const sub = (name, label, description, scope, instructions, links) => `        <subagents>
            <localDeveloperName>${name}</localDeveloperName>
            <masterLabel>${label}</masterLabel>
            <description>${description}</description>
            <scope>${scope}</scope>
${instructions.map(i => `            <instructions>\n                <description>${i}</description>\n            </instructions>`).join("\n")}
${links.map(l => `            <actionLinks>\n                <localDeveloperName>${l}</localDeveloperName>\n            </actionLinks>`).join("\n")}
        </subagents>`;
const version = (subs, actions) => xml("AiAgentDefinitionVersion", `    <company>Acme Corporation</company>
    <role>Helps customers with invoices and orders</role>
    <welcomeMessage>Hi! I can help with invoices and orders.</welcomeMessage>
    <conversationVariables>
        <developerName>Contact_Id</developerName>
        <dataType>Text</dataType>
    </conversationVariables>
    <planner>
${subs}
${actions}
    </planner>`);

export function agentFiles(comp, day) {
  const invoices = sub("Invoice_Help", "Invoice help", "Answers questions about a customer&apos;s invoices.", "Only invoices of the customer who is asking.",
    ["Ask for the invoice number first.", "Never show another customer&apos;s invoice."], ["Find_Invoice", "Summarize_Invoice"]);
  const refunds = sub("Refunds", "Refunds", "Starts a refund for a paid invoice.", "Refunds up to 500.", ["Always confirm the amount."], ["Start_Refund", "Shared_Notify_Owner"]);
  const acts = [action("Find_Invoice", "Find invoice", "flow", "Find_Invoice_By_Number", "Looks up an invoice by its number."),
    action("Summarize_Invoice", "Summarize invoice", "generatePromptResponse", "Invoice_Summary", "Writes a short summary of an invoice."),
    action("Start_Refund", "Start refund", "apex", "InvoiceService", "Creates the refund record.", true)].join("\n");
  const def = (label, text) => xml("AiAgentDefinition", `    <agentType>ServiceAgent</agentType>\n    <description>${text}</description>\n    <label>${label}</label>`);
  return {
    AiAgentDefinition: {
      Billing_Assistant: comp("Priya Nair", 1 * day, {"aiAgents/Billing_Assistant.aiAgentDefinition": def("Billing Assistant", "Helps customers with invoices and refunds.")}),
      HR_Helper: comp("Shivam Ojha", 9 * day, {"aiAgents/HR_Helper.aiAgentDefinition": def("HR Helper", "Answers employees&apos; questions.")})
    },
    AiAgentDefinitionVersion: {
      "Billing_Assistant#1": comp("Priya Nair", 20 * day, {"aiAgentDefinitionVersions/Billing_Assistant#1/Billing_Assistant#1.aiAgentDefinitionVersion": version(invoices, acts.split("\n        <actions>")[0])}),
      "Billing_Assistant#2": comp("Priya Nair", 1 * day, {"aiAgentDefinitionVersions/Billing_Assistant#2/Billing_Assistant#2.aiAgentDefinitionVersion": version(invoices + "\n" + refunds, acts)}),
      "HR_Helper#1": comp("Shivam Ojha", 9 * day, {"aiAgentDefinitionVersions/HR_Helper#1/HR_Helper#1.aiAgentDefinitionVersion": xml("AiAgentDefinitionVersion", "    <somethingNew>\n        <inside>x</inside>\n    </somethingNew>")})
    },
    GenAiPlugin: {},
    GenAiFunction: {
      Shared_Notify_Owner: comp("Priya Nair", 30 * day, {"genAiFunctions/Shared_Notify_Owner/Shared_Notify_Owner.genAiFunction": xml("GenAiFunction",
        "    <description>Tells the account owner.</description>\n    <invocationTarget>InvoiceReminderJob</invocationTarget>\n    <invocationTargetType>apex</invocationTargetType>\n    <masterLabel>Notify owner</masterLabel>")})
    }
  };
}

export const agentTables = me => ({
  botdefinition: [{Id: "0Xx000000000001AAA", DeveloperName: "Billing_Assistant", MasterLabel: "Billing Assistant", BotUserId: me}, {Id: "0Xx000000000002AAA", DeveloperName: "HR_Helper", MasterLabel: "HR Helper", BotUserId: null}],
  botversion: [{BotDefinitionId: "0Xx000000000001AAA", VersionNumber: 1, Status: "Inactive"}, {BotDefinitionId: "0Xx000000000001AAA", VersionNumber: 2, Status: "Active"}, {BotDefinitionId: "0Xx000000000002AAA", VersionNumber: 1, Status: "Active"}]
});
