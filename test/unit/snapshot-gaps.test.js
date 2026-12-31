// A component a snapshot listed but couldn't save existed: it is never
// "added since", so a restore must never delete it.
import {test} from "node:test";
import assert from "node:assert/strict";
import {snapshotRecord, snapshotCoverage, driftRows, restoreFromDrift, rollbackPlan} from "../../addon/core/release-history.js";
import {splitKey} from "../../addon/core/deploy.js";

const comps = obj => new Map(Object.entries(obj).map(([k, text]) => [k, {...splitKey(k), files: text ? {f: text} : {}, raw: {}}]));
const rowsOf = d => Object.fromEntries(d.rows.map(r => [r.key, r.status]));

test("listed but not retrieved is recorded as not saved, never as added since", () => {
  const listed = new Map([["ApexClass:A", {}], ["ApexClass:Lost", {}], ["Settings:Case", {synthetic: true}], ["Settings:Nope", {synthetic: true}]]);
  listed.skipped = ["Flow"];
  const then = comps({"ApexClass:A": "a", "Settings:Case": "s"});
  const rec = snapshotRecord(listed, then);
  // Assumed names (Settings, standard value sets) only count when they came back.
  assert.deepEqual(rec, {keys: ["ApexClass:A", "ApexClass:Lost", "Settings:Case"], notSaved: ["ApexClass:Lost"], skippedTypes: ["Flow"]});

  const now = comps({"ApexClass:A": "a2", "ApexClass:Lost": "x", "ApexClass:New": "n", "Settings:Case": "s", "Flow:F": "f"});
  const d = driftRows({...rec, types: ["ApexClass", "Settings", "Flow"]}, then, now);
  assert.deepEqual(rowsOf(d), {"ApexClass:A": "changed", "ApexClass:New": "deleted", "Settings:Case": "same"});
  assert.deepEqual(d.unsaved, [{key: "ApexClass:Lost", now: true}]);
  assert.deepEqual(d.skippedTypes, ["Flow"]);
  assert.deepEqual(restoreFromDrift(d.rows, new Set(["ApexClass:Lost", "ApexClass:New", "Flow:F"])), {restore: [], remove: ["ApexClass:New"]});
});

test("old snapshots (keys only) are protected the same way", () => {
  const then = comps({"ApexClass:A": "a"});
  const snap = {types: ["ApexClass", "CustomObject", "StandardValueSet"], missing: [], keys: ["ApexClass:A", "ApexClass:Lost", "ApexClass:Gone", "CustomObject:Inv__c"]};
  const now = comps({"ApexClass:A": "a", "ApexClass:lost": "x", "CustomObject:Inv__c": "o", "CustomField:Inv__c.Amt__c": "f", "StandardValueSet:LeadSource": "v"});
  const d = driftRows(snap, then, now);
  assert.deepEqual(rowsOf(d), {"ApexClass:A": "same"}); // names ignore case; an unsaved object's fields go with it
  assert.deepEqual(d.unsaved, [{key: "ApexClass:Lost", now: true}, {key: "ApexClass:Gone", now: false}, {key: "CustomObject:Inv__c", now: true}]);
  assert.deepEqual(d.skippedTypes, ["StandardValueSet"]); // could not be listed before 2.4.9
});

test("a rollback point still knows what did not exist before the release", () => {
  const snap = {keys: ["ApexClass:A", "ApexClass:Added", "ApexClass:Lost"], missing: ["ApexClass:Added"]};
  const d = driftRows(snap, comps({"ApexClass:A": "a"}), comps({"ApexClass:A": "b", "ApexClass:Added": "x", "ApexClass:Lost": "y"}));
  assert.deepEqual(rowsOf(d), {"ApexClass:A": "changed", "ApexClass:Added": "deleted"});
  assert.deepEqual(d.unsaved.map(u => u.key), ["ApexClass:Lost"]);
});

test("a type the org can't list now is left out, and a different case is the same component", () => {
  const then = comps({"ApexClass:MyClass": "a", "Flow:F": "f"});
  const d = driftRows({types: ["ApexClass", "Flow"], keys: [...then.keys()]}, then, comps({"ApexClass:myClass": "a"}), {liveSkipped: ["Flow"]});
  assert.deepEqual(rowsOf(d), {"ApexClass:MyClass": "same"});
  assert.deepEqual(d.skippedTypes, ["Flow"]);
});

test("a snapshot commit keeps Git files the snapshot can't speak for", () => {
  const c = snapshotCoverage({types: ["ApexClass", "CustomLabel", "StandardValueSet"], keys: ["ApexClass:Lost", "CustomLabel:L"]}, comps({}));
  assert.equal(c.covers("ApexClass", "Lost"), false);
  assert.equal(c.covers("ApexClass", "Other"), true);
  assert.equal(c.covers("CustomLabel", "*"), false);
  assert.equal(c.covers("StandardValueSet", "LeadSource"), false);
});

test("settings and standard value sets are never deleted", () => {
  const rows = [{key: "StandardValueSet:LeadSource", status: "deleted"}, {key: "Settings:Case", status: "deleted"}];
  assert.deepEqual(restoreFromDrift(rows, new Set(rows.map(r => r.key))).remove, []);
  assert.deepEqual(rollbackPlan({items: ["StandardValueSet:LeadSource"], deletes: []}, new Set(), ["StandardValueSet:LeadSource"]).remove, []);
});
