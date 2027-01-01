// Salesforce's query plan (query/?explain=) in plain words. Pure, unit-tested.
// Salesforce tries several plans and runs the one with the lowest relative
// cost; above 1 means that plan is worse than reading the whole table.
// https://developer.salesforce.com/docs/platform/api-rest/guide/resources-query-performance-feedback.html

// Above this many records, triggers refuse a query that is not selective.
const LARGE = 200000;
const n = v => Number(v || 0).toLocaleString("en-US");

const LEADS = {
  Index: fields => `Uses the index on ${fields}`,
  Sharing: () => "Starts from the sharing rules that decide which records you can see",
  TableScan: () => "Reads the whole table",
  Other: () => "Uses an internal shortcut of Salesforce"
};

// → {verdict: "good" | "ok" | "slow", title, text, plans: [{lead, type, fields,
//    cost, cardinality, records, object, best}], notes: [text]} or null.
export function readPlan(res) {
  const plans = ((res && res.plans) || []).map(p => ({
    type: p.leadingOperationType || "Other",
    fields: p.fields || [],
    cost: Number(p.relativeCost),
    cardinality: Number(p.cardinality || 0),
    records: Number(p.sobjectCardinality || 0),
    object: p.sobjectType || "",
    notes: p.notes || []
  })).sort((a, b) => a.cost - b.cost);
  if (!plans.length) return null;
  const lead = p => (LEADS[p.type] || LEADS.Other)(p.fields.join(", ") || "a field");
  const best = plans[0];
  // A small table is read whole at a cost below 1: that is not selective.
  const indexed = best.type !== "TableScan" && best.cost <= 1;
  const size = `${best.object} has about ${n(best.records)} record${best.records === 1 ? "" : "s"}`;
  const verdict = indexed ? "good" : best.records > LARGE ? "slow" : "ok";
  const text = {
    good: `${lead(best)}. Salesforce expects to read about ${n(best.cardinality)} of ${n(best.records)} ${best.object} records.`,
    ok: `${lead(best)}, and no index narrows it down. ${size}, so it still works, but it gets slower as the table grows.`,
    slow: `${lead(best)}, and no index narrows it down. ${size}: it can be slow or time out, and in a trigger Salesforce stops it above ${n(LARGE)} records.`
  }[verdict];
  const notes = new Map();
  for (const p of plans) for (const x of p.notes) {
    const on = (x.fields || []).join(", ");
    const line = `${on ? on + ": " : ""}${String(x.description || "").trim()}`;
    if (line) notes.set(line, line);
  }
  return {
    verdict, title: {good: "Selective", ok: "Not selective, fine at this size", slow: "Not selective"}[verdict], text,
    plans: plans.map((p, i) => ({type: p.type, lead: lead(p), fields: p.fields, cost: p.cost, cardinality: p.cardinality, records: p.records, object: p.object, best: i === 0})),
    notes: [...notes.values()]
  };
}

// The same as text, for the AI.
export function planText(plan) {
  return [`Verdict: ${plan.title}. ${plan.text}`, "Plans Salesforce compared (lowest cost is used):",
    ...plan.plans.map(p => `- ${p.type} on ${p.object}${p.fields.length ? ` (${p.fields.join(", ")})` : ""}: relative cost ${p.cost}, about ${p.cardinality} of ${p.records} records`),
    ...(plan.notes.length ? ["Notes:", ...plan.notes.map(x => `- ${x}`)] : [])].join("\n");
}
