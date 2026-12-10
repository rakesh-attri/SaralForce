// Hand-off kinds: requests an existing SaralForce builder already covers.
// The AI Builder doesn't write a spec for these; it opens that builder with
// the request filled in. validate only checks there is something to send.

const str = v => (v == null ? "" : String(v));

function handoffKind({id, label, icon, area, keywords, examples, target, where}) {
  return {
    id, label, icon, area, keywords, examples, target, where,
    saving: "handoff",
    questions: [],
    related: [],
    prompt() { return ""; },
    contextKey() { return ""; },
    normalize: spec => ({request: str(spec && spec.request).trim(), object: str(spec && spec.object).trim()}),
    validate(spec) {
      const s = {request: str(spec && spec.request).trim(), object: str(spec && spec.object).trim()};
      return {spec: s, errors: s.request ? [] : ["Describe what you want first."], warnings: []};
    },
    summary(spec) { return [`Opens ${where} with your request: "${str(spec && spec.request)}".`]; }
  };
}

export const HANDOFF_KINDS = [
  handoffKind({id: "customObject", label: "Custom object", icon: "🧱", area: "Fields", where: "the Object Builder",
    target: {mode: "builder"},
    keywords: ["custom object", "new object", "object to track", "fields for", "object with"],
    examples: ["An object to track equipment loans, with a lookup to Contact"]}),
  handoffKind({id: "validationRule", label: "Validation rule", icon: "✅", area: "Fields", where: "Metadata → New Validation Rule (AI)",
    target: {tab: "metadata", metaKind: "rules"},
    keywords: ["validation rule", "prevent saving", "block save", "required when", "must not be"],
    examples: ["Stop saving an opportunity as Closed Won without an amount"]}),
  handoffKind({id: "apex", label: "Apex class", icon: "</>", area: "Automation", where: "Metadata → New Apex Class (AI)",
    target: {tab: "metadata", metaKind: "apex"},
    keywords: ["apex class", "apex", "batch job", "schedulable", "service class"],
    examples: ["A nightly batch that closes opportunities older than a year"]}),
  handoffKind({id: "flow", label: "Flow", icon: "⚡", area: "Automation", where: "⚡ AI Flows",
    target: {mode: "flows"},
    keywords: ["flow", "automation", "automate", "automatically", "record-triggered", "scheduled flow", "chatter post", "send an email when"],
    examples: ["A flow that posts to Chatter when a Web lead is created"]}),
  handoffKind({id: "trigger", label: "Apex trigger", icon: "⚡", area: "Automation", where: "Metadata → New Apex Trigger (AI)",
    target: {tab: "metadata", metaKind: "triggers"},
    keywords: ["trigger", "when a record is", "on insert", "on update"],
    examples: ["When a case is set to High priority, assign it to the Escalations queue"]}),
  handoffKind({id: "lwc", label: "Lightning web component", icon: "🧩", area: "Automation", where: "Metadata → New LWC (AI)",
    target: {tab: "metadata", metaKind: "lwc"},
    keywords: ["lwc", "lightning web component", "component", "card on the"],
    examples: ["A card on the Account page listing open cases"]}),
  handoffKind({id: "query", label: "SOQL query", icon: "🗄️", area: "Data", where: "the SOQL tab",
    target: {tab: "soql"},
    keywords: ["soql", "query", "find records", "list all", "how many"],
    examples: ["Find accounts in the Energy industry with no phone"]})
];
