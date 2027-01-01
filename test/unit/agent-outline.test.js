import {test} from "node:test";
import assert from "node:assert/strict";
import {addShared, outlineText, parseXml, readAgent, readAgentVersion, readShared} from "../../addon/core/agent-outline.js";

const V68 = `<?xml version="1.0" encoding="UTF-8"?><!-- x --><AiAgentDefinitionVersion xmlns="http://soap.sforce.com/2006/04/metadata">
  <company>Acme &amp; Co</company><welcomeMessage><message>Hi!</message></welcomeMessage>
  <conversationVariables><developerName>Case_Id</developerName><dataType>Text</dataType></conversationVariables>
  <planner>
    <actions><localDeveloperName>FetchPolicy</localDeveloperName><masterLabel>Fetch policy</masterLabel><invocationTarget>Get_Policy</invocationTarget><invocationTargetType>flow</invocationTargetType><isConfirmationRequired>true</isConfirmationRequired></actions>
    <actions><localDeveloperName>Spare</localDeveloperName><invocationTarget>x</invocationTarget><invocationTargetType>somethingNew</invocationTargetType></actions>
    <subagents><localDeveloperName>PolicyLookup</localDeveloperName><description>Finds policies</description><scope>Policies only</scope>
      <instructions><description>Ask for the number &lt;first&gt;</description></instructions>
      <actionLinks><localDeveloperName>FetchPolicy</localDeveloperName></actionLinks><actionLinks><localDeveloperName>Shared_Refund</localDeveloperName></actionLinks></subagents>
    <mystery><a>1</a></mystery>
  </planner></AiAgentDefinitionVersion>`;

test("API 68: subagents find their actions by name; the rest is said, not guessed", () => {
  const v = readAgentVersion(V68);
  assert.equal(v.settings[0][1], "Acme & Co");
  assert.deepEqual(v.messages, [["welcomeMessage", "Hi!"]]);
  const [s] = v.subagents;
  assert.equal(v.subagents.length, 1);
  assert.deepEqual([s.name, s.scope, s.instructions], ["PolicyLookup", "Policies only", ["Ask for the number <first>"]]);
  assert.deepEqual(s.actions.map(a => [a.label, a.targetLabel, a.target, a.asks]), [["Fetch policy", "Flow", "Get_Policy", true]]);
  assert.deepEqual(v.actions.map(a => [a.name, a.targetLabel]), [["Spare", "somethingNew"]]);
  assert.deepEqual(v.missing, ["Shared_Refund"]);
  assert.deepEqual(v.unread.sort(), ["conversationVariables", "mystery"]);
});

test("the older planner bundle reads the same way, with actions inside the topic", () => {
  const v = readAgentVersion(`<GenAiPlannerBundle><masterLabel>Old</masterLabel>
    <localTopicLinks><genAiPluginName>Orders_16jX</genAiPluginName></localTopicLinks>
    <localTopics><fullName>Orders_16jX</fullName><developerName>Orders_16jX</developerName><localDeveloperName>Orders</localDeveloperName>
      <localActionLinks><functionName>Find_179x</functionName></localActionLinks>
      <localActions><fullName>Find_179x</fullName><localDeveloperName>Find</localDeveloperName><invocationTarget>OrderFinder</invocationTarget><invocationTargetType>apex</invocationTargetType></localActions></localTopics></GenAiPlannerBundle>`);
  assert.deepEqual(v.subagents.map(s => [s.name, s.actions.map(a => a.target), s.open]), [["Orders", ["OrderFinder"], []]]);
  assert.deepEqual([v.actions, v.missing], [[], []]);
});

test("shared subagents and actions come from their own files", () => {
  const shared = new Map([["Shared_Refund", readShared("<GenAiFunction><masterLabel>Refund</masterLabel><invocationTarget>RefundService</invocationTarget><invocationTargetType>apex</invocationTargetType></GenAiFunction>")]]);
  const v = addShared(readAgentVersion(V68), shared);
  assert.deepEqual(v.subagents[0].actions.map(a => a.target), ["Get_Policy", "RefundService"]);
  assert.deepEqual(v.missing, []);
  assert.match(outlineText("Claims", null, v), /Subagent PolicyLookup[\s\S]*Refund: Apex RefundService/);
  // Still unknown: kept as a name.
  assert.deepEqual(addShared(readAgentVersion(V68), new Map()).missing, ["Shared_Refund"]);
});

test("two subagents with the same action name keep their own", () => {
  const sub = (n, target, links = ["Find"]) => `<subagents><localDeveloperName>${n}</localDeveloperName>${links.map(l => `<actionLinks><localDeveloperName>${l}</localDeveloperName></actionLinks>`).join("")}` +
    `${target ? `<actions><localDeveloperName>Find</localDeveloperName><invocationTarget>${target}</invocationTarget><invocationTargetType>flow</invocationTargetType></actions>` : ""}</subagents>`;
  const read = body => readAgentVersion(`<AiAgentDefinitionVersion><planner>${body}</planner></AiAgentDefinitionVersion>`);
  const of = v => v.subagents.map(s => [s.name, s.actions.map(a => a.target), s.open]);
  assert.deepEqual(of(read(sub("One", "Flow_One") + sub("Two", "Flow_Two"))), [["One", ["Flow_One"], []], ["Two", ["Flow_Two"], []]]);
  // A third that only points to the name: which one is meant can't be told.
  assert.deepEqual(of(read(sub("One", "Flow_One") + sub("Two", "Flow_Two") + sub("Three", ""))).at(-1), ["Three", [], ["Find"]]);
  assert.deepEqual(of(read(sub("One", "Flow_One") + sub("Three", ""))).at(-1), ["Three", ["Flow_One"], []]);
});

test("broken or unexpected files don't throw", () => {
  assert.equal(readAgentVersion(""), null);
  assert.equal(readAgentVersion("<x/>"), null);
  assert.equal(parseXml("no xml"), null);
  assert.deepEqual(readAgentVersion("<A><b>1</b></A>").subagents, []);
  assert.deepEqual(readAgent("<AiAgentDefinition><agentType>Service</agentType><vars><x>1</x></vars></AiAgentDefinition>"), {label: "", description: "", settings: [["agentType", "Service"]], unread: ["vars"]});
});
