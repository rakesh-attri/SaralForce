// One Agentforce agent in the Metadata tab: its versions, subagents, actions,
// what is behind each action, and what the agent's user can access. Read-only.
import {outlineText} from "../../core/agent-outline.js";
import {agentRecords, agentUserAccess, loadAgent} from "../shared/agents-api.js";
import {FFBadge} from "../shared/ui.js";

const h = React.createElement;
const FLAGS = [["PermissionsRead", "Read"], ["PermissionsCreate", "Create"], ["PermissionsEdit", "Edit"], ["PermissionsDelete", "Delete"], ["PermissionsViewAllRecords", "View all"], ["PermissionsModifyAllRecords", "Modify all"]];
const classOf = a => (a.targetLabel === "Apex" ? a.target.split(".")[0].replace(/^.*__/, "") : "");

function Action({a, access}) {
  const cls = classOf(a);
  const can = cls && access && access.classes ? access.classes[cls] : undefined;
  return h("li", {className: "ag-action"},
    h("div", null, h("b", null, a.label), " ", h(FFBadge, {kind: a.targetLabel === a.targetType || !a.targetType ? "off" : "info"}, a.targetLabel), " ", h("code", null, a.target),
      a.asks && h(FFBadge, {kind: "ok"}, "Asks before it runs"),
      can === false && !access.all.modify && h(FFBadge, {kind: "err"}, "The agent's user can't run this class")),
    a.description && h("div", {className: "insp-meta"}, a.description));
}

function Settings({rows}) {
  return rows.length ? h("dl", {className: "org-dl"}, rows.map(([k, v], i) => h("div", {key: i, className: "org-dl-row"}, h("dt", null, k), h("dd", null, v)))) : null;
}

function Access({records, access, error}) {
  if (!records) return h("div", {className: "insp-meta"}, "Could not read which user this agent runs as. Look in Setup → Agentforce Agents.");
  if (!records.userId) return h("div", {className: "insp-meta"}, "No agent user is recorded for this agent. Agents for employees work as the person who talks to them, with that person's access.");
  if (error) return h("div", {className: "insp-error"}, "Could not read the access of the agent's user: " + error);
  if (!access) return h("div", {className: "insp-meta"}, "Reading the access of the agent's user…");
  return h("div", {"data-testid": "ag-access"},
    access.user && h("div", null, h("b", null, access.user.Name), ` · ${access.user.Username} · profile ${(access.user.Profile && access.user.Profile.Name) || "?"}`, !access.user.IsActive && h(FFBadge, {kind: "err"}, "Inactive user")),
    (access.all.modify || access.all.view) && h("div", {className: "insp-warn"}, `⚠ This user has ${access.all.modify ? "Modify All Data" : "View All Data"}: the agent can ${access.all.modify ? "change" : "see"} every record in the org.`),
    h("div", {className: "insp-meta"}, access.sets.length ? `Permission sets: ${access.sets.join(", ")}` : "No permission sets."),
    access.objects.length ? h("div", {className: "insp-table-wrap ag-objects"}, h("table", {className: "insp-table"},
      h("thead", null, h("tr", null, h("th", null, "Object"), FLAGS.map(([k, l]) => h("th", {key: k}, l)))),
      h("tbody", null, access.objects.map(o => h("tr", {key: o.object}, h("td", null, o.object), FLAGS.map(([k, l]) => h("td", {key: k, title: l}, o[k] ? "✓" : ""))))))) : h("div", {className: "insp-meta"}, "No object permissions."));
}

export function AgentView({row, onSource}) {
  const [n, setN] = React.useState(row.versions[0] || "");
  const [st, setSt] = React.useState({});
  const [records, setRecords] = React.useState(undefined);
  const [access, setAccess] = React.useState({});
  const [view, setView] = React.useState("outline");

  // Which version is live; that one opens first.
  React.useEffect(() => {
    let gone = false;
    agentRecords(row.name).then(r => {
      if (gone) return;
      setRecords(r);
      const live = r && row.versions.find(v => r.status[v] === "Active");
      if (live) setN(live);
    });
    return () => { gone = true; };
  }, [row.name]);

  React.useEffect(() => {
    if (records === undefined) return undefined; // not twice for two versions
    const ctl = new AbortController();
    setSt({});
    onSource(null);
    loadAgent(row.name, n, {signal: ctl.signal}).then(data => {
      if (ctl.signal.aborted) return;
      setSt({data});
      onSource(data.version ? outlineText(row.name, data.agent, data.version) : data.files.map(f => `// ${f.path}\n${f.text}`).join("\n\n"));
    }, e => { if (!ctl.signal.aborted) setSt({error: e.message}); });
    return () => ctl.abort();
  }, [row.name, n, records === undefined]);

  const {data} = st;
  const v = data && data.version;
  const actions = v ? [...v.actions, ...v.subagents.flatMap(s => s.actions)] : [];
  const userId = records && records.userId;
  React.useEffect(() => {
    if (!userId || !data) return undefined;
    let gone = false;
    setAccess({});
    agentUserAccess(userId, actions.filter(classOf).map(a => a.target)).then(a => { if (!gone) setAccess({data: a}); }, e => { if (!gone) setAccess({error: e.message}); });
    return () => { gone = true; };
  }, [userId, data]);

  const count = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  return h("div", {className: "ag", "data-testid": "agent-view"},
    row.versions.length > 0 && h("div", {className: "md-versions"}, h("span", {className: "insp-meta"}, "Version"),
      row.versions.map(x => h("button", {key: x, className: "sq3-pill" + (x === n ? " active" : ""), title: (records && records.status[x]) || "", onClick: () => setN(x)}, `v${x}`, records && records.status[x] === "Active" ? " ●" : ""))),
    st.error && h("div", {className: "insp-error"}, "Could not read this agent: " + st.error),
    !data && !st.error && h("div", {className: "insp-meta", role: "status"}, "Reading the agent from Salesforce. This takes a few seconds…"),
    data && data.messages.map(m => h("div", {key: m, className: "insp-warn"}, m)),
    data && h("div", {className: "sq3-pills md-views", role: "tablist"}, [["outline", "Agent"], ["access", "Access"], ["raw", `Raw metadata · ${data.files.length}`]].map(([id, label]) =>
      h("button", {key: id, role: "tab", "aria-selected": view === id, className: "sq3-pill" + (view === id ? " active" : ""), onClick: () => setView(id)}, label))),
    data && view === "raw" && (data.files.length ? data.files.map(f => h("details", {key: f.path, className: "acc-section", open: data.files.length === 1}, h("summary", null, f.path), h("pre", {className: "ev-json"}, f.text)))
      : h("div", {className: "insp-meta"}, "Salesforce returned no files for this agent.")),
    data && view === "access" && h(Access, {records, access: access.data, error: access.error}),
    data && view === "outline" && (!v ? h("div", {className: "insp-warn"}, n ? "SaralForce could not read this version's file. Open Raw metadata to see it." : "This agent has no version yet.")
      : h(React.Fragment, null,
        (v.description || (data.agent && data.agent.description)) && h("div", null, v.description || data.agent.description),
        h("div", {className: "insp-meta"}, `${count(v.subagents.length, "subagent (topic)", "subagents (topics)")} · ${count(new Set(actions).size, "action", "actions")}`),
        v.subagents.map(s => h("section", {key: s.name, className: "ag-sub"},
          h("h4", null, s.label),
          s.description && h("div", null, s.description),
          s.scope && h("div", {className: "insp-meta"}, "Scope: " + s.scope),
          s.instructions.length > 0 && h("details", {className: "acc-section"}, h("summary", null, `Instructions (${s.instructions.length})`), h("ol", {className: "ag-instr"}, s.instructions.map((t, i) => h("li", {key: i}, t)))),
          s.actions.length ? h("ul", {className: "ag-actions"}, s.actions.map(a => h(Action, {key: a.name + a.target, a, access: access.data}))) : !s.open.length && h("div", {className: "insp-meta"}, "No actions: it only talks."),
          s.open.length > 0 && h("div", {className: "insp-meta"}, `Uses ${s.open.join(", ")}: not in this agent's files and not found as shared components (they may be Salesforce's own standard actions).`))),
        v.actions.length > 0 && h("section", {className: "ag-sub"}, h("h4", null, "Actions not tied to a subagent"), h("ul", {className: "ag-actions"}, v.actions.map(a => h(Action, {key: a.name + a.target, a, access: access.data})))),
        v.messages.length > 0 && h("section", {className: "ag-sub"}, h("h4", null, "Messages"), h(Settings, {rows: v.messages})),
        h("details", {className: "acc-section"}, h("summary", null, "Settings"), h(Settings, {rows: [...(data.agent ? data.agent.settings : []), ...v.settings]})),
        (v.unread.length > 0 || (data.agent && data.agent.unread.length > 0)) && h("div", {className: "insp-meta"}, `Not shown here: ${[...v.unread, ...(data.agent ? data.agent.unread : [])].join(", ")}. See Raw metadata.`))));
}
