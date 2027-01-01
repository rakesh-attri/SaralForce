// Reads an Agentforce agent from its metadata files. The element names have
// changed from release to release (GenAiPlannerBundle up to API 67, the
// <planner> inside AiAgentDefinitionVersion from 68), so this goes by what an
// element contains: an action has an <invocationTarget>, a subagent (topic) has
// or points to actions. Whatever fits neither is listed as unread, never
// guessed. Pure, unit-tested.

const unesc = s => s.replace(/&(lt|gt|quot|apos|amp|#\d+|#x[\da-f]+);/gi, (m, e) => (
  e[0] === "#" ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : {lt: "<", gt: ">", quot: "\"", apos: "'", amp: "&"}[e.toLowerCase()]));

// → {tag, children, text} of the root element, or null.
export function parseXml(xml) {
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([A-Za-z_][\w.:-]*)[^>]*?(\/?)>|([^<]+)/g;
  const top = {tag: "", children: [], text: ""};
  const stack = [top];
  let m;
  while ((m = re.exec(String(xml || "")))) {
    const cur = stack[stack.length - 1];
    if (m[1] != null) cur.text += m[1];
    else if (m[5] != null) cur.text += unesc(m[5]);
    else if (m[3]) {
      if (m[2]) { if (stack.length > 1) stack.pop(); continue; }
      const node = {tag: m[3].replace(/^.*:/, ""), children: [], text: ""};
      cur.children.push(node);
      if (!m[4]) stack.push(node);
    }
  }
  for (const n of walk(top)) if (n.children.length) n.text = ""; else n.text = n.text.trim();
  return top.children[0] || null;
}
function* walk(n) { yield n; for (const c of n.children) yield* walk(c); }

const child = (n, ...tags) => { for (const t of tags) { const c = n.children.find(x => x.tag === t && !x.children.length && x.text); if (c) return c.text; } return ""; };
const NAMES = ["localDeveloperName", "developerName", "fullName", "name"];
const nameOf = n => child(n, ...NAMES);
const isAction = n => !!child(n, "invocationTarget");
const isLink = n => /Links?$/i.test(n.tag) || (/^(genAiFunctions|genAiPlugins)$/.test(n.tag));

const TARGETS = [[/flow/i, "Flow"], [/apex/i, "Apex"], [/prompt/i, "Prompt template"]];
function readAction(n) {
  const type = child(n, "invocationTargetType");
  const known = TARGETS.find(([re]) => re.test(type));
  return {
    name: nameOf(n), aliases: [...new Set(NAMES.map(t => child(n, t)).filter(Boolean))],
    label: child(n, "masterLabel", "label") || nameOf(n), description: child(n, "description"),
    target: child(n, "invocationTarget"), targetType: type, targetLabel: known ? known[1] : type || "Unknown kind",
    asks: child(n, "isConfirmationRequired") === "true", shared: child(n, "source")
  };
}
const linkNames = n => [...walk(n)].filter(x => !x.children.length && x.text && /name$/i.test(x.tag)).map(x => x.text);

function readSubagent(n) {
  const own = n.children.filter(isAction).map(readAction);
  const links = n.children.filter(isLink).flatMap(linkNames);
  return {
    name: nameOf(n), aliases: NAMES.map(t => child(n, t)).filter(Boolean), label: child(n, "masterLabel", "label") || nameOf(n), description: child(n, "description"), scope: child(n, "scope"),
    instructions: n.children.filter(c => /instruction/i.test(c.tag)).map(c => (c.children.length ? child(c, "description", "instruction", "text") : c.text)).filter(Boolean),
    own, links, shared: child(n, "source")
  };
}

// A version's main file (AiAgentDefinitionVersion) or an older planner bundle.
// → {root, label, description, settings: [[tag, text]], messages, subagents:
//    [{…, actions}], actions (not tied to a subagent), missing: [names of
//    linked things that are in other files], unread: [tag]} or null.
export function readAgentVersion(xml) {
  const root = parseXml(xml);
  if (!root || !root.children.length) return null;
  const planner = root.children.find(c => c.tag === "planner") || (/Planner/.test(root.tag) ? root : null);
  const subagents = [];
  const actions = [];
  const loose = [];
  const unread = new Set();
  const look = (n, top) => {
    if (isAction(n)) { actions.push(readAction(n)); return; }
    if (isLink(n)) { loose.push(...linkNames(n)); return; }
    const acts = n.children.some(c => isAction(c) || isLink(c));
    if (nameOf(n) && (acts || /topic|subagent/i.test(n.tag))) { subagents.push(readSubagent(n)); return; }
    // Something that only wraps the above.
    if (n.children.some(c => c.children.length && (isAction(c) || (nameOf(c) && c.children.some(x => isAction(x) || isLink(x)))))) { n.children.filter(c => c.children.length).forEach(c => look(c, false)); return; }
    if (top) unread.add(n.tag);
  };
  const messages = [];
  for (const c of (planner || root).children) if (c.children.length) look(c, true);
  if (planner && planner !== root) {
    for (const c of root.children) {
      if (c === planner || !c.children.length) continue;
      if (/Message$/.test(c.tag)) messages.push([c.tag, child(c, "message", "text", "description") || [...walk(c)].filter(x => x.text).map(x => x.text).join(" ")]);
      else unread.add(c.tag);
    }
  }
  const settings = [];
  for (const c of root.children) {
    if (c.children.length || !c.text || ["fullName", "description", "label", "masterLabel"].includes(c.tag)) continue;
    if (/Message$/.test(c.tag)) messages.push([c.tag, c.text]); else settings.push([c.tag, c.text]);
  }
  // The same action name can be in several subagents: its own comes first, then
  // one kept outside them, then another subagent's if only one has that name.
  const named = (list, n) => list.filter(a => a.aliases.includes(n));
  const others = subagents.flatMap(s => s.own);
  const find = (s, n) => {
    const elsewhere = named(others, n);
    return named(s.own, n)[0] || named(actions, n)[0] || (elsewhere.length === 1 ? elsewhere[0] : null);
  };
  const used = new Set();
  const missing = new Set();
  for (const s of subagents) {
    const list = new Set(s.own);
    for (const n of s.links) { const a = find(s, n); if (a) list.add(a); else missing.add(n); }
    s.actions = [...list];
    s.open = s.links.filter(n => !find(s, n));
    s.actions.forEach(a => used.add(a));
  }
  const topics = new Set(subagents.flatMap(s => [s.name, ...s.aliases]));
  for (const n of loose) if (!named([...actions, ...others], n).length && !topics.has(n)) missing.add(n);
  return {root: root.tag, label: child(root, "label", "masterLabel"), description: child(root, "description"), settings, messages,
    subagents, actions: actions.filter(a => !used.has(a)), missing: [...missing], unread: [...unread]};
}

// A subagent or action kept in a file of its own (GenAiPlugin, GenAiFunction).
export function readShared(xml) {
  const root = parseXml(xml);
  if (!root) return null;
  return isAction(root) ? {kind: "action", ...readAction(root)} : {kind: "subagent", ...readSubagent(root)};
}

export function readAgent(xml) {
  const root = parseXml(xml);
  if (!root) return null;
  return {label: child(root, "label", "masterLabel"), description: child(root, "description"),
    settings: root.children.filter(c => !c.children.length && c.text && !["fullName", "description", "label", "masterLabel"].includes(c.tag)).map(c => [c.tag, c.text]),
    unread: [...new Set(root.children.filter(c => c.children.length).map(c => c.tag))]};
}

// Puts shared files into the outline: shared: Map(name → readShared result).
export function addShared(v, shared) {
  const take = n => { const s = shared.get(n); return s && s.kind === "action" ? s : null; };
  const subagents = v.subagents.map(s => {
    const file = [s.name, ...s.aliases, s.shared].map(n => shared.get(n)).find(x => x && x.kind === "subagent");
    const open = [...new Set([...s.open, ...(file && !s.actions.length ? file.links : [])])];
    return {...s, description: s.description || (file ? file.description : ""), scope: s.scope || (file ? file.scope : ""),
      instructions: s.instructions.length ? s.instructions : file ? file.instructions : [],
      actions: [...s.actions, ...open.map(take).filter(Boolean)], open: open.filter(n => !take(n))};
  });
  const have = new Set(subagents.flatMap(s => [s.name, ...s.aliases]));
  for (const n of v.missing) {
    const s = shared.get(n);
    if (s && s.kind === "subagent" && !have.has(s.name)) subagents.push({...s, actions: [...s.own, ...s.links.map(take).filter(Boolean)], open: s.links.filter(x => !take(x))});
  }
  const linked = new Set(subagents.flatMap(s => s.actions.flatMap(a => a.aliases)));
  const loose = v.missing.map(take).filter(a => a && !a.aliases.some(n => linked.has(n)));
  const known = n => shared.has(n);
  return {...v, subagents, actions: [...v.actions, ...loose], missing: [...new Set([...v.missing.filter(n => !known(n)), ...subagents.flatMap(s => s.open)])]};
}

// The outline as text, for ✨ Explain.
export function outlineText(name, agent, v) {
  const act = a => `  - ${a.label}: ${a.targetLabel} ${a.target}${a.asks ? " (asks before it runs)" : ""}${a.description ? `. ${a.description}` : ""}`;
  return [`Agentforce agent ${name}`, (agent && agent.description) || v.description || "",
    ...v.settings.map(([k, t]) => `${k}: ${t}`),
    ...v.subagents.flatMap(s => ["", `Subagent ${s.label}: ${s.description}`, s.scope && `Scope: ${s.scope}`, ...s.instructions.map(i => `Instruction: ${i}`), ...s.actions.map(act), ...s.open.map(n => `  - ${n} (could not be read)`)]),
    v.actions.length && "\nActions outside a subagent:", ...v.actions.map(act)].filter(x => x || x === "").join("\n");
}
