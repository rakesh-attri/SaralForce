// Mock Streaming API (CometD) and publishing for the Events tab. Everything
// published is kept, so replay can be tried. "Denied__e" refuses a subscription.
const clients = new Map(); // clientId → {subs: Map(channel → last replayId sent)}
const kept = []; // {channel, replayId, payload}
let seq = 100;
let n = 0;
const put = (channel, payload) => kept.push({channel, replayId: ++seq, payload: {...payload, CreatedDate: new Date().toISOString(), CreatedById: "005dN00000AKqG1QAL"}});
put("/event/Order_Event__e", {Order_Number__c: "SO-1041", Status__c: "Shipped", Amount__c: 1250});
put("/event/Order_Event__e", {Order_Number__c: "SO-1042", Status__c: "Cancelled", Amount__c: 90});
put("/data/AccountChangeEvent", {ChangeEventHeader: {entityName: "Account", changeType: "UPDATE", recordIds: ["001dN00000Acme1QAL"], changedFields: ["Industry"], commitTimestamp: Date.now(), commitUser: "005dN00000AKqG1QAL"}, Industry: "Energy"});

export const eventObjects = [{name: "Order_Event__e", label: "Order Event", custom: true, queryable: false}, {name: "Denied__e", label: "Denied Event", custom: true, queryable: false}, {name: "BatchApexErrorEvent", label: "Batch Apex Error Event", custom: false, queryable: false},
  {name: "AccountChangeEvent", label: "Account Change Event", custom: false, queryable: false}];
export const eventDescribe = field => ({name: "Order_Event__e", label: "Order Event", labelPlural: "Order Events", custom: true, queryable: false, fields: [
  field("ReplayId", "string", "Replay ID"), field("Order_Number__c", "string", "Order Number", {custom: true}), field("Status__c", "string", "Status", {custom: true}), field("Amount__c", "currency", "Amount", {custom: true})]});

const read = (req, done) => { let raw = ""; req.on("data", c => { raw += c; }); req.on("end", () => { try { done(JSON.parse(raw || "null")); } catch { done(null); } }); };

export function eventsRest(req, res, url, json) {
  const p = url.pathname;
  const made = /\/sobjects\/(\w+__e)\/?$/.exec(p);
  if (made && req.method === "POST") {
    read(req, body => { put("/event/" + made[1], body); json(res, 201, {id: "e00000000000" + String(seq).padStart(3, "0"), success: true, errors: []}); });
    return true;
  }
  if (!p.startsWith("/cometd/")) return false;
  read(req, messages => {
    const m = [].concat(messages || [])[0] || {};
    const base = {channel: m.channel, id: m.id, clientId: m.clientId};
    if (m.channel === "/meta/handshake") {
      const clientId = "client" + ++n;
      clients.set(clientId, {subs: new Map()});
      return json(res, 200, [{...base, clientId, successful: true, version: "1.0", supportedConnectionTypes: ["long-polling"], ext: {replay: true}}]);
    }
    const c = clients.get(m.clientId);
    if (!c) return json(res, 200, [{...base, successful: false, error: "403::Unknown client", advice: {reconnect: "handshake", interval: 0}}]);
    if (m.channel === "/meta/subscribe") {
      if (/Denied/.test(m.subscription)) return json(res, 200, [{...base, subscription: m.subscription, successful: false, error: "403:denied_by_security_policy:You don't have access to this event"}]);
      const from = m.ext.replay[m.subscription];
      c.subs.set(m.subscription, from === -1 ? seq : from);
      return json(res, 200, [{...base, subscription: m.subscription, successful: true}]);
    }
    if (m.channel === "/meta/disconnect") { clients.delete(m.clientId); return json(res, 200, [{...base, successful: true}]); }
    const t0 = Date.now();
    const look = () => {
      const news = kept.filter(e => c.subs.has(e.channel) && e.replayId > c.subs.get(e.channel));
      if (!news.length && Date.now() - t0 < 5000 && !res.destroyed) { setTimeout(look, 100); return; }
      for (const e of news) c.subs.set(e.channel, e.replayId);
      if (!res.destroyed) json(res, 200, [...news.map(e => ({channel: e.channel, clientId: m.clientId, data: {schema: "mock", payload: e.payload, event: {replayId: e.replayId}}})),
        {...base, successful: true, advice: {reconnect: "retry", interval: 0, timeout: 110000}}]);
    };
    look();
    return undefined;
  });
  return true;
}
