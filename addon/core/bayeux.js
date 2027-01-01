// A small long-polling client for Salesforce's Streaming API (CometD /
// Bayeux): one connection, several channels, and every gap filled by asking
// for what came after the last event seen. The network is passed in, so this
// is unit-tested. https://developer.salesforce.com/docs/platform/api-streaming
//
// post(messages, {signal}) → the answer's messages; throws an Error with
// .status when the request failed. Handlers: onEvent({channel, replayId, data}),
// onState(state, text): "connecting" | "on" | "waiting" (lost, trying again) |
// "off"; onNotice(text): something the user should know, watching goes on.
export const NEW_ONLY = -1;
export const ALL_KEPT = -2;

const MAX_WAIT = 30000;
const textOf = m => String(m.error || (m.ext && m.ext.sfdc && m.ext.sfdc.failureReason) || "refused").replace(/^\d{3}:[^:]*:/, "").trim();
const codeOf = m => Number((/^(\d{3}):/.exec(String(m.error || "")) || [])[1] || 0);

// channels: {channel: replayId to start after}
export function watchChannels({post, channels, onEvent, onState = () => {}, onNotice = () => {}, renew = async () => false,
  sleep = (ms, signal) => new Promise(r => { const t = setTimeout(r, ms); signal.addEventListener("abort", () => { clearTimeout(t); r(); }, {once: true}); })}) {
  const stopper = new AbortController();
  const {signal} = stopper;
  const last = {...channels}; // where to go on from after a gap
  let clientId = "";
  let seq = 0;
  let renewed = false;
  const id = () => String(++seq);

  const refused = text => Object.assign(new Error(text), {refused: true});
  const fatal = text => Object.assign(new Error(text), {fatal: true});
  const again = text => Object.assign(new Error(text), {handshake: true});

  function take(messages) {
    for (const m of messages) {
      if (!Object.hasOwn(last, m.channel) || !m.data) continue;
      const replayId = m.data.event && m.data.event.replayId;
      // Asking again after a gap can bring one twice.
      if (typeof replayId === "number") {
        if (last[m.channel] >= 0 && replayId <= last[m.channel]) continue;
        last[m.channel] = replayId;
      }
      onEvent({channel: m.channel, replayId: replayId == null ? null : replayId, data: m.data});
    }
  }

  async function send(messages) {
    const answer = [].concat(await post(messages, {signal}) || []);
    take(answer);
    return answer;
  }

  async function handshake() {
    clientId = "";
    const [m] = (await send([{channel: "/meta/handshake", version: "1.0", minimumVersion: "1.0", supportedConnectionTypes: ["long-polling"], ext: {replay: true}, id: id()}]))
      .filter(x => x.channel === "/meta/handshake");
    if (!m) throw new Error("Salesforce's answer was incomplete");
    if (!m.successful) throw codeOf(m) === 401 ? Object.assign(new Error(textOf(m)), {status: 401}) : m.advice && m.advice.reconnect === "none" ? fatal(textOf(m)) : new Error(textOf(m));
    clientId = m.clientId;
    for (const channel of Object.keys(last)) {
      try {
        await subscribe(channel);
      } catch (e) {
        if (!e.refused) throw e;
        // The others go on without it.
        delete last[channel];
        if (!Object.keys(last).length) throw fatal(e.message);
        onNotice(`Not watching ${e.message}`);
      }
    }
  }

  async function subscribe(channel, retry = true) {
    const [m] = (await send([{channel: "/meta/subscribe", clientId, subscription: channel, ext: {replay: {[channel]: last[channel]}}, id: id()}])).filter(x => x.channel === "/meta/subscribe");
    if (m && m.successful) return;
    if (!m) throw new Error("Salesforce's answer was incomplete");
    const why = textOf(m);
    const code = codeOf(m);
    if (code === 403 && /unknown client/i.test(m.error)) throw again(why);
    if (code === 401) throw Object.assign(new Error(why), {status: 401});
    if (code >= 500) throw new Error(why);
    // The place asked for is no longer kept (72 hours): go on with new events.
    if (retry && code === 400 && last[channel] !== NEW_ONLY && /replay/i.test(m.error)) {
      onNotice(`${channel}: events from replay Id ${last[channel]} on are no longer kept. Showing new ones only; some may be missing.`);
      last[channel] = NEW_ONLY;
      await subscribe(channel, false);
      return;
    }
    throw refused(`${channel}: ${why}`);
  }

  async function loop() {
    let wait = 0;
    let fresh = true;
    let wasOn = false;
    while (!signal.aborted) {
      try {
        if (!clientId) {
          onState(fresh ? "connecting" : "waiting", "");
          const blind = !wasOn ? [] : Object.keys(last).filter(c => last[c] === NEW_ONLY);
          await handshake();
          // Without an event to go on from, the gap can't be filled.
          if (blind.length) onNotice(`The connection was lost for a moment. Events sent in between on ${blind.join(", ")} are not shown.`);
          wasOn = true;
          onState("on", "");
        }
        const answer = await send([{channel: "/meta/connect", clientId, connectionType: "long-polling", id: id()}]);
        const m = answer.find(x => x.channel === "/meta/connect");
        if (m && !m.successful) {
          const advice = (m.advice && m.advice.reconnect) || "handshake";
          if (advice === "none" && codeOf(m) !== 401) throw fatal(textOf(m));
          throw codeOf(m) === 401 ? Object.assign(new Error(textOf(m)), {status: 401}) : again(textOf(m));
        }
        if (!m) throw new Error("Salesforce's answer was incomplete");
        fresh = renewed = false;
        wait = 0;
        if (m.advice && m.advice.interval > 0) await sleep(Math.min(m.advice.interval, MAX_WAIT), signal);
      } catch (e) {
        if (signal.aborted) break;
        if (e.fatal) { stop(e.message); return; }
        if (e.status === 401) {
          if (renewed || !await renew()) { stop("Your Salesforce session has expired. Log in again, then press Watch."); return; }
          renewed = true;
        } else if (e.status === 403 || e.status === 404) { stop(e.message); return; }
        // The server forgot us, or the line broke: start over, and ask for
        // everything after the last event seen.
        clientId = "";
        if (signal.aborted) break;
        wait = e.handshake ? Math.min(MAX_WAIT, wait * 2) : Math.min(MAX_WAIT, Math.max(1000, wait * 2));
        fresh = false;
        onState("waiting", e.message);
        if (wait) await sleep(wait, signal);
        if (e.handshake) wait = Math.max(wait, 500); // not twice in a row without a pause
      }
    }
  }

  function stop(why = "") {
    if (signal.aborted) return;
    const gone = clientId;
    stopper.abort();
    onState("off", why);
    if (gone) Promise.resolve(post([{channel: "/meta/disconnect", clientId: gone, id: id()}], {signal: new AbortController().signal})).catch(() => {});
  }

  const done = loop();
  return {stop: () => stop(), places: () => ({...last}), done};
}
