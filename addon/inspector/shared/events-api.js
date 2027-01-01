// The Streaming API (CometD) for the Events tab, and publishing a test event.
// Salesforce recommends the Pub/Sub API for new work, but that is gRPC, which
// a browser can't call directly (see AGENTS.md).
import {sf, sfConn, apiVersion} from "../../inspector.js";
import {channelsOf} from "../../core/event-list.js";
import {ffDescribeObject} from "./describe.js";

// A connect call is held open by Salesforce for up to 110 seconds.
const HOLD_MS = 130000;

// One stream's connection: renew() also counts as done when another tool has
// already picked up a new session since the last call was sent.
export function streamConnection() {
  let used = "";
  return {
    post: (messages, opts) => { used = sfConn.sessionId; return streamPost(messages, opts); },
    renew: async () => sfConn.sessionId !== used || sfConn.renewSession()
  };
}

async function streamPost(messages, {signal}) {
  const ctl = new AbortController();
  const stop = () => ctl.abort();
  const timer = setTimeout(stop, HOLD_MS);
  if (signal.aborted) stop();
  signal.addEventListener("abort", stop, {once: true});
  try {
    const res = await fetch(`https://${sfConn.instanceHostname}/cometd/${apiVersion}`, {
      method: "POST", signal: ctl.signal, body: JSON.stringify(messages),
      // Its cookies keep a connection on the same server.
      credentials: "include",
      headers: {"Content-Type": "application/json", Authorization: "Bearer " + sfConn.sessionId}
    });
    const text = await res.text();
    let answer = null;
    try { answer = JSON.parse(text); } catch (e) { /* an error page */ }
    if (Array.isArray(answer) && (res.ok || answer.some(m => m && m.channel))) return answer;
    throw Object.assign(new Error(`Salesforce answered HTTP ${res.status}${text && text.length < 200 ? `: ${text}` : ""}`), {status: res.status});
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}

export async function listChannels() {
  const res = await sfConn.rest(`/services/data/v${apiVersion}/sobjects/`, {useCache: false});
  return channelsOf(res.sobjects);
}

export const eventFields = async name => (await ffDescribeObject(name)).fields || [];

export const publishEvent = (name, body) => sfConn.rest(`/services/data/v${apiVersion}/sobjects/${encodeURIComponent(name)}`, {method: "POST", body, useCache: false});

// What is left of the org's event allowance, by Salesforce's own names.
const ALLOWANCES = [["DailyDeliveredPlatformEvents", "Delivered in 24 hours"], ["DailyStreamingApiEvents", "Streaming events in 24 hours"],
  ["HourlyPublishedPlatformEvents", "Published this hour"]];
export async function eventAllowance() {
  const l = await sf.limits();
  return ALLOWANCES.filter(([k]) => l[k] && l[k].Max > 0).map(([k, label]) => ({label, used: l[k].Max - l[k].Remaining, max: l[k].Max}));
}
