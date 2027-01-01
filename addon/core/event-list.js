// What the Events tab shows, apart from the screen. Pure, unit-tested.

const STANDARD = /^(?!\w*ChangeEvent$)[A-Za-z]\w*Event(Stream)?$/;

// The channels an org offers, from the global describe. Platform events end in
// __e; change events in ChangeEvent (AccountChangeEvent, Invoice__ChangeEvent).
export function channelsOf(sobjects) {
  const list = (sobjects || []).filter(o => o && o.name);
  const events = list.filter(o => /__e$/.test(o.name)).map(o => ({channel: "/event/" + o.name, name: o.name, label: o.label || o.name, kind: "Platform event"}));
  const changes = list.filter(o => /ChangeEvent$/.test(o.name)).map(o => ({channel: "/data/" + o.name, name: o.name, label: o.label || o.name, kind: "Change event"}));
  // Salesforce's own, such as BatchApexErrorEvent. Objects with such a name that
  // can be queried (LoginEvent…) are stored records, not a stream.
  const standard = list.filter(o => STANDARD.test(o.name) && o.queryable === false).map(o => ({channel: "/event/" + o.name, name: o.name, label: o.label || o.name, kind: "Standard event"}));
  const by = (a, b) => a.label.localeCompare(b.label);
  return [...events.sort(by), ...standard.sort(by), {channel: "/data/ChangeEvents", name: "ChangeEvents", label: "All selected change events", kind: "Change event"}, ...changes.sort(by)];
}

// What someone typed → a channel, or "" when it can't be one.
export function toChannel(text) {
  const t = String(text || "").trim();
  if (/^\/(event|data|topic|u)\/[\w/]+$/.test(t)) return t;
  if (/^\w+__e$/.test(t) || STANDARD.test(t)) return "/event/" + t;
  if (/^\w*(ChangeEvents?|__chn)$/.test(t)) return "/data/" + t;
  return "";
}

// An event from the stream as a row. key: unique on this screen.
export function toRow({channel, replayId, data}, key, receivedAt) {
  const payload = data.payload || data.sobject || {};
  const head = payload.ChangeEventHeader;
  const made = payload.CreatedDate || (data.event && data.event.createdDate) || (head && head.commitTimestamp);
  const fields = Object.entries(payload).filter(([k, v]) => k !== "ChangeEventHeader" && k !== "CreatedDate" && k !== "CreatedById" && v != null);
  const say = v => (typeof v === "object" ? JSON.stringify(v) : String(v));
  return {
    key, channel, replayId, receivedAt, at: made ? new Date(made).getTime() : receivedAt, data,
    title: head ? `${head.changeType} ${head.entityName} ${(head.recordIds || []).join(", ")}` : channel.split("/").pop(),
    text: fields.slice(0, 6).map(([k, v]) => `${k}: ${say(v).slice(0, 80)}`).join(" · "),
    search: (channel + " " + JSON.stringify(data)).toLowerCase()
  };
}

// Adds an event to the list, newest first. → the same list when it is in it
// already (the same events can be asked for again).
export function addRow(rows, row) {
  if (row.replayId != null && rows.some(r => r.replayId === row.replayId && r.channel === row.channel)) return rows;
  const i = rows.findIndex(r => r.at <= row.at);
  return i < 0 ? [...rows, row] : [...rows.slice(0, i), row, ...rows.slice(i)];
}

export const matches = (row, term) => String(term || "").toLowerCase().split(/\s+/).filter(Boolean).every(w => row.search.includes(w));

// → {columns, rows} for a CSV: one column per payload field.
export function eventTable(rows) {
  const columns = ["Received", "Channel", "ReplayId"];
  const out = rows.map(r => {
    const line = {Received: new Date(r.receivedAt).toISOString(), Channel: r.channel, ReplayId: r.replayId == null ? "" : r.replayId};
    const walk = (o, path) => {
      for (const [k, v] of Object.entries(o || {})) {
        const name = path + k;
        if (v && typeof v === "object" && !Array.isArray(v)) { walk(v, name + "."); continue; }
        if (!columns.includes(name)) columns.push(name);
        line[name] = v == null ? "" : Array.isArray(v) ? v.map(x => (x && typeof x === "object" ? JSON.stringify(x) : x)).join("; ") : v;
      }
    };
    walk(r.data.payload || r.data.sobject, "");
    return line;
  });
  return {columns, rows: out};
}

// A first body for "Publish test event": every field that can be set.
export function sampleEvent(fields, now = Date.now()) {
  const out = {};
  for (const f of fields || []) {
    if (f.createable === false || !/__c$/.test(f.name)) continue;
    const type = String(f.type).toLowerCase();
    out[f.name] = type === "boolean" ? false : ["double", "int", "currency", "percent", "long"].includes(type) ? 1
      : type === "datetime" ? new Date(now).toISOString() : type === "date" ? new Date(now).toISOString().slice(0, 10) : "Test";
  }
  return out;
}
