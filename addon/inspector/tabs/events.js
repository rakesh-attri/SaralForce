// Events: watch platform events and change data capture live, and publish a
// test event. The stream is in events-state.js, the protocol in core/bayeux.js.
import {sfConn} from "../../inspector.js";
import {ALL_KEPT, NEW_ONLY} from "../../core/bayeux.js";
import {eventTable, matches, sampleEvent, toChannel} from "../../core/event-list.js";
import {eventAllowance, eventFields, listChannels, publishEvent} from "../shared/events-api.js";
import {toCsv, downloadText} from "../shared/csv.js";
import {fmtNum} from "../shared/format.js";
import {SearchSelect} from "../shared/combo.js";
import {EmptyState, FFBadge} from "../shared/ui.js";
import {useFfSession} from "../shared/session-state.js";
import {orgKind} from "../shared/production.js";
import {isLive} from "../../core/org-kind.js";
import {confirmDialog} from "../../ui/confirm.js";
import {canFillGap, clearRows, resume, startWatching, stopWatching, useEvents} from "./events-state.js";

const h = React.createElement;
const MAX_CHANNELS = 10;
const SHOWN = 200;
const STATUS = {off: ["off", "Not watching"], connecting: ["info", "Connecting…"], on: ["ok", "Watching"], waiting: ["warn", "Connection lost, trying again…"]};
const time = t => new Date(t).toLocaleTimeString(undefined, {hour: "2-digit", minute: "2-digit", second: "2-digit"});

export function EventsTab() {
  const s = useEvents();
  const [all, setAll] = React.useState(null);
  const [error, setError] = React.useState("");
  const [picked, setPicked] = useFfSession("events", "picked", []);
  const [from, setFrom] = useFfSession("events", "from", "new"); // new | all | id
  const [replayId, setReplayId] = useFfSession("events", "replayId", "");
  const [term, setTerm] = useFfSession("events", "term", "");
  const [open, setOpen] = React.useState(null);
  const [left, setLeft] = React.useState(null);
  const active = s.status !== "off";

  React.useEffect(() => {
    let gone = false;
    listChannels().then(l => { if (!gone) setAll(l); }, e => { if (!gone) { setAll([]); setError("Could not list the events of this org: " + e.message); } });
    return () => { gone = true; };
  }, []);
  // The allowance, when the tab opens and when watching stops.
  React.useEffect(() => {
    let gone = false;
    if (!active) eventAllowance().then(a => { if (!gone) setLeft(a); }, () => {});
    return () => { gone = true; };
  }, [active]);

  const labelOf = c => ((all || []).find(x => x.channel === c) || {}).label || c;
  const add = text => {
    const channel = toChannel(text);
    setError("");
    if (!channel) { if (text) setError(`“${text}” is not a channel. Use a platform event (Order__e), a change event (AccountChangeEvent) or a full channel such as /data/My__chn.`); return; }
    if (!picked.includes(channel)) setPicked([...picked, channel].slice(0, MAX_CHANNELS));
  };
  const start = () => {
    setError("");
    const id = Number(replayId);
    if (from === "id" && !(Number.isInteger(id) && id >= 0 && String(replayId).trim())) { setError("Enter the replay Id as a whole number."); return; }
    if (from === "id" && picked.length > 1) { setError("A replay Id belongs to one channel: pick only one."); return; }
    const place = from === "new" ? NEW_ONLY : from === "all" ? ALL_KEPT : id;
    startWatching(Object.fromEntries(picked.map(c => [c, place])));
  };
  const rows = s.rows.filter(r => matches(r, term));
  const exportCsv = () => { const t = eventTable(rows); downloadText(`events-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`, toCsv(t.columns, t.rows)); };
  const [tone, statusText] = STATUS[s.status];

  return h("div", {className: "insp-panel ev"},
    h("div", {className: "sq3-card"},
      h("div", {className: "sq3-card-h"}, h("span", {className: "sq3-card-ico", "aria-hidden": "true"}, "📡"), h("span", {className: "sq3-card-t"}, "Event monitor"),
        h("span", {className: "ev-status", role: "status", "data-testid": "ev-status"}, h(FFBadge, {kind: tone}, statusText))),
      h("div", {className: "sq3-card-sub"}, "Watch platform events and change data capture as they happen."),
      h("div", {className: "ev-pick"},
        h("div", {className: "ev-combo"}, h(SearchSelect, {value: "", allowFree: true, disabled: active || picked.length >= MAX_CHANNELS, ariaLabel: "Add an event", placeholder: all ? "Add an event or channel…" : "Loading events…",
          emptyText: "No such event. Press Enter to use it as a channel.",
          options: (all || []).filter(c => !picked.includes(c.channel)).map(c => ({value: c.channel, label: c.label, sub: c.channel, tag: c.kind, tagTone: c.kind === "Platform event" ? "violet" : "info"})), onChange: add})),
        h("label", {className: "insp-field ev-from"}, h("span", null, "Start with"),
          h("select", {value: from, disabled: active, onChange: e => setFrom(e.target.value)},
            h("option", {value: "new"}, "New events only"), h("option", {value: "all"}, "All that Salesforce still has (up to 72 hours)"), h("option", {value: "id"}, "Events after a replay Id"))),
        from === "id" && h("label", {className: "insp-field ev-id"}, h("span", null, "Replay Id"),
          h("input", {value: replayId, inputMode: "numeric", disabled: active, onChange: e => setReplayId(e.target.value)}))),
      picked.length > 0 && h("div", {className: "og-chips"}, picked.map(c => h("button", {key: c, type: "button", className: "og-chip live", disabled: active, title: active ? c : `Remove ${c}`,
        "aria-label": `Remove ${labelOf(c)}`, onClick: () => setPicked(picked.filter(x => x !== c))}, labelOf(c), active ? "" : " ✕"))),
      h("div", {className: "insp-toolbar"},
        active ? h("button", {className: "btn btn-danger btn-sm", onClick: stopWatching}, "⏸ Pause")
          : h("button", {className: "btn btn-primary btn-sm", disabled: !picked.length, onClick: start}, "▶ Watch"),
        !active && s.channels.length > 0 && canFillGap() && h("button", {className: "btn btn-secondary btn-sm", onClick: resume,
          title: "Goes on after the last event you saw, including those sent since"}, "Resume where I paused"),
        !active && s.channels.length > 0 && !s.why && !canFillGap() && h("span", {className: "insp-meta"}, "No event had come in yet, so there is no place to go on from: Watch starts with new events."),
        h(PublishButton, {channels: (all || []).filter(c => c.kind === "Platform event"), preferred: picked})),
      error && h("div", {className: "insp-error"}, error),
      s.why && s.status !== "on" && h("div", {className: s.status === "off" ? "insp-error" : "insp-warn"}, s.why),
      s.notices.map((n, i) => h("div", {key: i, className: "insp-warn"}, n)),
      h("div", {className: "insp-meta"}, "Every event delivered here counts toward your org's daily event allowance" +
        (left && left.length ? ` (${left.map(l => `${l.label}: ${fmtNum(l.used)} of ${fmtNum(l.max)}`).join(" · ")})` : "") +
        ". Watching goes on while you use other tools, and stops when SaralForce closes. Change events arrive only for objects selected in Setup → Change Data Capture.")),

    h("div", {className: "sq3-card"},
      h("div", {className: "sq3-card-h"}, h("span", {className: "sq3-card-t"}, `Events · ${fmtNum(s.rows.length)}`),
        h("input", {className: "soql-save-input ev-filter", value: term, placeholder: "Filter: field, value, record Id…", "aria-label": "Filter events", onChange: e => setTerm(e.target.value)}),
        h("button", {className: "btn btn-secondary btn-sm", disabled: !rows.length, onClick: exportCsv}, "⬇ CSV"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: !s.rows.length, onClick: clearRows}, "Clear")),
      s.dropped > 0 && h("div", {className: "insp-meta"}, `${fmtNum(s.dropped)} older events are no longer listed.`),
      !s.rows.length ? h(EmptyState, {art: "table", compact: true, title: active ? "Waiting for the first event" : "No events yet",
        text: active ? "They show here as soon as Salesforce sends one." : "Add an event, then press Watch."})
        : !rows.length ? h("div", {className: "insp-empty"}, "No event matches the filter.")
          : h("ul", {className: "ev-list", "data-testid": "ev-list"}, rows.slice(0, SHOWN).map(r => h("li", {key: r.key, className: "ev-row"},
            h("button", {type: "button", className: "ev-head", "aria-expanded": open === r.key, onClick: () => setOpen(open === r.key ? null : r.key)},
              h("span", {className: "ev-time"}, time(r.at)), h("b", null, r.title), h("span", {className: "ev-text"}, r.text),
              r.replayId != null && h("span", {className: "ev-replay"}, "#" + r.replayId)),
            open === r.key && h("pre", {className: "ev-json"}, JSON.stringify(r.data, null, 2))))),
      rows.length > SHOWN && h("div", {className: "insp-more"}, `Showing ${SHOWN} of ${fmtNum(rows.length)}. Filter, or download all as CSV.`)));
}

function PublishButton({channels, preferred}) {
  const [form, setForm] = React.useState(null); // {name, text}
  const [state, setState] = React.useState({});
  const pick = async name => {
    setForm({name, text: "{}"});
    setState({});
    try { const fields = await eventFields(name); setForm(f => (f && f.name === name ? {name, text: JSON.stringify(sampleEvent(fields), null, 2)} : f)); }
    catch (e) { setState({error: "Could not read its fields: " + e.message}); }
  };
  const toggle = () => {
    if (form) { setForm(null); return; }
    const first = channels.find(c => preferred.includes(c.channel)) || channels[0];
    if (first) pick(first.name);
  };
  const publish = async () => {
    let body;
    try { body = JSON.parse(form.text); } catch (e) { setState({error: "This is not valid JSON: " + e.message}); return; }
    if (!body || typeof body !== "object" || Array.isArray(body)) { setState({error: "Enter one event as a JSON object, e.g. {\"Status__c\": \"New\"}."}); return; }
    const prod = isLive(await orgKind());
    if (!await confirmDialog({title: `Publish ${form.name}?`, confirmLabel: "Publish", danger: prod,
      message: `It is sent for real in ${sfConn.instanceHostname}${prod ? " (production)" : ""}. Every trigger, flow and outside system that listens to this event reacts to it, and it can't be taken back.`})) return;
    setState({busy: true});
    try { const r = await publishEvent(form.name, body); setState({ok: `Published${r && r.id ? ` (${r.id})` : ""}.`}); }
    catch (e) { setState({error: "Not published: " + e.message}); }
  };
  return h(React.Fragment, null,
    h("button", {className: "btn btn-secondary btn-sm", disabled: !channels.length, "aria-expanded": !!form, onClick: toggle}, "Publish test event…"),
    form && h("div", {className: "ev-publish", role: "region", "aria-label": "Publish a test event"},
      h("label", {className: "insp-field"}, h("span", null, "Event"), h("select", {value: form.name, onChange: e => pick(e.target.value)}, channels.map(c => h("option", {key: c.name, value: c.name}, `${c.label} (${c.name})`)))),
      h("textarea", {className: "ev-body", rows: 7, spellCheck: false, value: form.text, "aria-label": "Event fields as JSON", onChange: e => setForm({...form, text: e.target.value})}),
      h("div", {className: "insp-toolbar"}, h("button", {className: "btn btn-primary btn-sm", disabled: state.busy, onClick: publish}, state.busy ? "Publishing…" : "Publish")),
      state.ok && h("div", {className: "insp-ok"}, state.ok),
      state.error && h("div", {className: "insp-error"}, state.error)));
}
