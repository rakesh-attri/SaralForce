import {test} from "node:test";
import assert from "node:assert/strict";
import {addRow, channelsOf, eventTable, matches, sampleEvent, toChannel, toRow} from "../../addon/core/event-list.js";

test("channels: platform events, change events, and what someone types", () => {
  const c = channelsOf([{name: "Account"}, {name: "Event"}, {name: "AccountChangeEvent", label: "Account Change Event"}, {name: "Order__e", label: "Order"}, {name: "Inv__ChangeEvent"}]);
  assert.deepEqual(c.map(x => x.channel), ["/event/Order__e", "/data/ChangeEvents", "/data/AccountChangeEvent", "/data/Inv__ChangeEvent"]);
  assert.deepEqual(["Order__e", "AccountChangeEvent", "ChangeEvents", "LoginEventStream", "Mine__chn", "/data/Mine__chn", "/topic/Push"].map(toChannel),
    ["/event/Order__e", "/data/AccountChangeEvent", "/data/ChangeEvents", "/event/LoginEventStream", "/data/Mine__chn", "/data/Mine__chn", "/topic/Push"]);
  assert.deepEqual(["Account", "/meta/connect", "", "a b__e"].map(toChannel), ["", "", "", ""]);
});

test("Salesforce's own events are offered and can be typed; stored ones and records are not", () => {
  const c = channelsOf([{name: "BatchApexErrorEvent", queryable: false}, {name: "LoginEvent", queryable: true}, {name: "Event", queryable: true}]);
  assert.deepEqual(c.map(x => x.channel), ["/event/BatchApexErrorEvent", "/data/ChangeEvents"]);
  assert.deepEqual(["BatchApexErrorEvent", "LoginEventStream", "Event", "AccountChangeEvent"].map(toChannel), ["/event/BatchApexErrorEvent", "/event/LoginEventStream", "", "/data/AccountChangeEvent"]);
});

test("the same event is listed once, and the list stays newest first", () => {
  const row = (replayId, at, channel = "/event/X__e") => ({replayId, at, channel});
  let rows = [row(5, 50)];
  for (const r of [row(3, 30), row(4, 40), row(5, 50), row(5, 50, "/event/Y__e"), row(null, 60), row(null, 60)]) rows = addRow(rows, r);
  assert.deepEqual(rows.map(r => r.replayId), [null, null, 5, 5, 4, 3]);
});

test("a change event says what changed; rows are found by any value", () => {
  const r = toRow({channel: "/data/AccountChangeEvent", replayId: 7, data: {payload: {ChangeEventHeader: {changeType: "UPDATE", entityName: "Account", recordIds: ["001A"], commitTimestamp: 1000}, Phone: "1", Fax: null}}}, 1, 5000);
  assert.deepEqual([r.title, r.text, r.at], ["UPDATE Account 001A", "Phone: 1", 1000]);
  assert.ok(matches(r, "001a update") && !matches(r, "delete") && matches(r, ""));
});

test("CSV has a column for every field of every event", () => {
  const row = (payload, n) => toRow({channel: "/event/X__e", replayId: n, data: {payload}}, n, 0);
  const t = eventTable([row({A__c: 1}, 1), row({B__c: {c: [1, 2]}}, 2)]);
  assert.deepEqual(t.columns, ["Received", "Channel", "ReplayId", "A__c", "B__c.c"]);
  assert.equal(t.rows[1]["B__c.c"], "1; 2");
});

test("a sample event fills the fields that can be set", () => {
  assert.deepEqual(sampleEvent([{name: "ReplayId", type: "string"}, {name: "N__c", type: "double"}, {name: "T__c", type: "string"}, {name: "B__c", type: "boolean"}, {name: "F__c", type: "string", createable: false}]), {N__c: 1, T__c: "Test", B__c: false});
});
