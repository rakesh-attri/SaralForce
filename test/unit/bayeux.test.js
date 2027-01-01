import {test} from "node:test";
import assert from "node:assert/strict";
import {ALL_KEPT, NEW_ONLY, watchChannels} from "../../addon/core/bayeux.js";

const X = "/event/Order_Event__e";
// A Streaming API that keeps events 1, 2, 3… and answers what a test scripts.
function server({script = [], kept = []} = {}) {
  const s = {log: [], clients: 0, kept: [...kept], sent: new Map(), subs: new Map()};
  s.post = async (messages, {signal}) => {
    const m = messages[0];
    s.log.push(m);
    const next = script.findIndex(x => x.on === m.channel);
    if (next >= 0) {
      const [step] = script.splice(next, 1);
      if (step.fail) throw Object.assign(new Error(step.fail), {status: step.status});
      if (step.answer) return [{channel: m.channel, successful: false, ...step.answer}];
    }
    if (m.channel === "/meta/handshake") return [{channel: m.channel, successful: true, clientId: "c" + ++s.clients}];
    if (m.channel === "/meta/subscribe") { s.subs.set(m.clientId, m.ext.replay[m.subscription]); return [{channel: m.channel, successful: true}]; }
    if (m.channel === "/meta/disconnect") return [{channel: m.channel, successful: true}];
    await new Promise(r => setTimeout(r, 1));
    if (signal.aborted) throw new Error("aborted");
    const from = s.subs.get(m.clientId);
    const news = s.kept.filter(n => (from === NEW_ONLY ? n > 2 : n > from));
    if (news.length) s.subs.set(m.clientId, Math.max(...news));
    return [...news.map(n => ({channel: X, data: {event: {replayId: n}, payload: {N: n}}})), {channel: "/meta/connect", successful: true, advice: {reconnect: "retry", interval: 0}}];
  };
  return s;
}
async function watch(s, {channels = {[X]: NEW_ONLY}, until, renew} = {}) {
  const got = [], states = [], notices = [], slept = [];
  const w = watchChannels({post: s.post, channels, renew, sleep: async ms => { slept.push(ms); },
    onEvent: e => got.push(e.replayId), onState: (...x) => states.push(x), onNotice: t => notices.push(t)});
  for (let i = 0; i < 500 && !until({got, states}); i++) await new Promise(r => setTimeout(r, 2));
  w.stop();
  await w.done;
  return {got, states, notices, slept, places: w.places()};
}

test("new events only, or everything kept, and a polite goodbye", async () => {
  const s = server({kept: [1, 2, 3]});
  const r = await watch(s, {until: x => x.got.length});
  assert.deepEqual(r.got, [3]);
  assert.deepEqual(r.states.map(x => x[0]), ["connecting", "on", "off"]);
  assert.equal(s.log.at(-1).channel, "/meta/disconnect");
  assert.deepEqual((await watch(server({kept: [1, 2, 3]}), {channels: {[X]: ALL_KEPT}, until: x => x.got.length})).got, [1, 2, 3]);
});

test("after a lost client it subscribes again from the last event: nothing missed, nothing twice", async () => {
  const s = server({kept: [3]});
  const r = await (async () => {
    setTimeout(() => { s.kept.push(4); }, 15);
    const real = s.post;
    let broke = false;
    s.post = async (m, o) => {
      if (!broke && m[0].channel === "/meta/connect" && s.subs.get(m[0].clientId) === 3) { broke = true; return [{channel: "/meta/connect", successful: false, error: "403::Unknown client", advice: {reconnect: "handshake"}}]; }
      return real(m, o);
    };
    return watch(s, {until: x => x.got.length === 2});
  })();
  assert.deepEqual(r.got, [3, 4]);
  assert.equal(s.subs.get("c2") >= 3, true);
  assert.equal(r.places[X], 4);
});

test("a broken line is tried again with growing pauses", async () => {
  const s = server({kept: [3], script: [1, 2, 3].map(() => ({on: "/meta/connect", fail: "Failed to fetch"}))});
  const r = await watch(s, {until: x => x.got.length});
  assert.deepEqual(r.got, [3]);
  assert.deepEqual(r.slept.slice(0, 3), [1000, 2000, 4000]);
  assert.ok(r.states.some(x => x[0] === "waiting" && /Failed to fetch/.test(x[1])));
});

test("a channel that is refused stops with Salesforce's reason", async () => {
  const s = server({script: [{on: "/meta/subscribe", answer: {error: "403:denied_by_security_policy:create_denied"}}]});
  const r = await watch(s, {until: x => x.states.some(y => y[0] === "off")});
  assert.deepEqual(r.states.at(-1), ["off", `${X}: create_denied`]);
});

test("one refused channel doesn't stop the others", async () => {
  const s = server({kept: [3]});
  const real = s.post;
  s.post = async (m, o) => (m[0].channel === "/meta/subscribe" && /Denied/.test(m[0].subscription)
    ? [{channel: "/meta/subscribe", successful: false, error: "403:x:no access"}] : real(m, o));
  const r = await watch(s, {channels: {"/event/Denied__e": NEW_ONLY, [X]: NEW_ONLY}, until: x => x.got.length});
  assert.deepEqual(r.got, [3]);
  assert.deepEqual(r.notices, ["Not watching /event/Denied__e: no access"]);
  assert.deepEqual(Object.keys(r.places), [X]);
});

test("a busy server or an expired session while subscribing is not a refusal", async () => {
  const s = server({kept: [3], script: [{on: "/meta/subscribe", answer: {error: "503::busy"}}, {on: "/meta/subscribe", answer: {error: "401::Authentication invalid"}}]});
  const r = await watch(s, {until: x => x.got.length, renew: async () => true});
  assert.deepEqual([r.got, r.notices], [[3], []]);
});

test("a place that is no longer kept goes on with new events and says so", async () => {
  const s = server({kept: [3], script: [{on: "/meta/subscribe", answer: {error: "400::The replayId {1} you provided was invalid."}}]});
  const r = await watch(s, {channels: {[X]: 1}, until: x => x.got.length});
  assert.deepEqual(r.got, [3]);
  assert.match(r.notices[0], /no longer kept/);
});

test("an expired session is renewed once; still expired stops", async () => {
  const expired = () => ({on: "/meta/connect", answer: {error: "401::Authentication invalid", advice: {reconnect: "none"}}});
  const ok = await watch(server({kept: [3], script: [expired()]}), {until: x => x.got.length, renew: async () => true});
  assert.deepEqual(ok.got, [3]);
  const no = await watch(server({script: [expired(), expired()]}), {until: x => x.states.some(y => y[0] === "off"), renew: async () => true});
  assert.match(no.states.at(-1)[1], /session has expired/);
});
