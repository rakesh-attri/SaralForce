// Agentforce agents of this org, read-only: the list, one version's files and
// what its user can access. Needs API 68 on the org's side (Winter '27).
import {queryAll} from "./query.js";
import {currentOrgConn, listMetadata, retrieve} from "./deploy-api.js";
import {bytesToText} from "../../core/zip.js";
import {escapeSoqlString} from "../../core/soql.js";
import {addShared, readAgent, readAgentVersion, readShared} from "../../core/agent-outline.js";

const DEF = "AiAgentDefinition";
const VER = "AiAgentDefinitionVersion";
const quoted = list => list.map(x => `'${escapeSoqlString(x)}'`).join(",");

// → rows {Id, name, versions: [n, newest first], LastModifiedDate}
export async function listAgents() {
  const rows = await listMetadata(currentOrgConn(), [{type: DEF}, {type: VER}]);
  if (rows.skipped.some(s => s.type === DEF)) {
    throw new Error("This org has no Agentforce agents in the Metadata API. Agentforce may be off here, or you may lack the permission to see metadata.");
  }
  const versions = new Map();
  for (const r of rows.filter(x => x.type === VER)) {
    const [name, n] = r.fullName.split("#");
    versions.set(name, [...(versions.get(name) || []), n].filter(Boolean));
  }
  return rows.filter(x => x.type === DEF).map(r => ({Id: r.fullName, name: r.fullName, LastModifiedDate: r.lastModifiedDate || "",
    LastModifiedBy: {Name: r.lastModifiedByName || ""}, versions: (versions.get(r.fullName) || []).sort((a, b) => b.localeCompare(a, undefined, {numeric: true}))}));
}

// Status of each version and the agent's user, from the agent's records. Not
// every org or user can read them: null then, which the screen says.
export async function agentRecords(name) {
  try {
    const [bot] = await queryAll(`SELECT Id, MasterLabel, BotUserId FROM BotDefinition WHERE DeveloperName = '${escapeSoqlString(name)}'`);
    if (!bot) return null;
    const versions = await queryAll(`SELECT VersionNumber, Status FROM BotVersion WHERE BotDefinitionId = '${bot.Id}'`).catch(() => []);
    return {label: bot.MasterLabel, userId: bot.BotUserId || "", status: Object.fromEntries(versions.map(v => [String(v.VersionNumber), v.Status]))};
  } catch (e) { return null; }
}

const texts = files => [...files].filter(([p]) => !/(^|\/)package\.xml$/.test(p)).map(([path, bytes]) => ({path, text: bytesToText(bytes)}));
const rootIs = (f, tag) => new RegExp(`<${tag}[\\s>]`).test(f.text.slice(0, 2000));

// → {agent, version, files: [{path, text}], messages} (version null: its file
// was not understood; the files are still there to read).
export async function loadAgent(name, n, {signal} = {}) {
  const conn = currentOrgConn();
  const first = await retrieve(conn, {[DEF]: [name], ...(n ? {[VER]: [`${name}#${n}`]} : {})}, {signal, timeoutMs: 180000});
  const files = texts(first.files);
  const defFile = files.find(f => rootIs(f, DEF));
  const verFile = files.find(f => rootIs(f, VER));
  let version = verFile ? readAgentVersion(verFile.text) : null;
  const messages = first.messages.map(m => m.problem);
  // Subagents and actions shared between agents are components of their own.
  const shared = new Map();
  for (let round = 0; version && version.missing.length && round < 2; round++) {
    const names = version.missing.filter(x => !shared.has(x));
    if (!names.length) break;
    const more = await retrieve(conn, {GenAiPlugin: names, GenAiFunction: names}, {signal, timeoutMs: 180000}).catch(() => null);
    if (!more) break;
    let found = 0;
    for (const f of texts(more.files)) {
      if (!/<GenAi(Plugin|Function)[\s>]/.test(f.text.slice(0, 2000))) { files.push(f); continue; }
      const s = readShared(f.text);
      const own = names.find(x => f.path.split(/[/.]/).includes(x));
      if (!s || !own) continue;
      files.push(f);
      found++;
      shared.set(own, {...s, name: s.name || own, label: s.label || own, aliases: [...new Set([...s.aliases, own])]});
    }
    version = addShared(readAgentVersion(verFile.text), shared);
    if (!found) break;
  }
  return {agent: defFile ? readAgent(defFile.text) : null, version, files, messages};
}

// What the agent's user can do: its permission sets, objects, and which of
// the Apex classes behind the actions it may run.
export async function agentUserAccess(userId, apexTargets) {
  const mine = `(SELECT PermissionSetId FROM PermissionSetAssignment WHERE AssigneeId = '${escapeSoqlString(userId)}')`;
  const classes = [...new Set(apexTargets.map(t => t.split(".")[0].replace(/^.*__/, "")).filter(x => /^\w+$/.test(x)))];
  const [[user], sets, objects, found] = await Promise.all([
    queryAll(`SELECT Id, Name, Username, IsActive, Profile.Name FROM User WHERE Id = '${escapeSoqlString(userId)}'`),
    queryAll(`SELECT PermissionSet.Label, PermissionSet.IsOwnedByProfile, PermissionSet.PermissionsModifyAllData, PermissionSet.PermissionsViewAllData FROM PermissionSetAssignment WHERE AssigneeId = '${escapeSoqlString(userId)}'`),
    queryAll(`SELECT SobjectType, PermissionsRead, PermissionsCreate, PermissionsEdit, PermissionsDelete, PermissionsViewAllRecords, PermissionsModifyAllRecords FROM ObjectPermissions WHERE ParentId IN ${mine}`),
    classes.length ? queryAll(`SELECT Id, Name FROM ApexClass WHERE Name IN (${quoted(classes)})`) : []
  ]);
  const runs = found.length ? await queryAll(`SELECT SetupEntityId FROM SetupEntityAccess WHERE SetupEntityType = 'ApexClass' AND SetupEntityId IN (${quoted(found.map(c => c.Id))}) AND ParentId IN ${mine}`) : [];
  const allowed = new Set(runs.map(r => String(r.SetupEntityId).slice(0, 15)));
  const byObject = new Map();
  for (const o of objects) {
    const cur = byObject.get(o.SobjectType) || {object: o.SobjectType};
    for (const [k, v] of Object.entries(o)) if (/^Permissions/.test(k)) cur[k] = cur[k] || v === true;
    byObject.set(o.SobjectType, cur);
  }
  const real = sets.map(s => s.PermissionSet).filter(Boolean);
  return {
    user: user || null, sets: real.filter(s => !s.IsOwnedByProfile).map(s => s.Label).sort(),
    all: {modify: real.some(s => s.PermissionsModifyAllData), view: real.some(s => s.PermissionsViewAllData)},
    objects: [...byObject.values()].sort((a, b) => a.object.localeCompare(b.object)),
    classes: Object.fromEntries(found.map(c => [c.Name, allowed.has(c.Id.slice(0, 15))]))
  };
}
