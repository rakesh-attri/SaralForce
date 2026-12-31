import {test} from "node:test";
import assert from "node:assert/strict";
import {DEFAULT_EXPORT_QUERY, ffObjectQuery, ffRunnableQuery, ffLimitNote} from "../../addon/inspector/shared/export-query.js";

test("a Bulk job never carries an automatic LIMIT", () => {
  assert.doesNotMatch(DEFAULT_EXPORT_QUERY, /limit/i);
  const built = ffObjectQuery({object: "Account", fields: "Id, Name", where: "Industry = 'Tech'"});
  assert.equal(built, "SELECT Id, Name FROM Account WHERE Industry = 'Tech'");
  for (const q of [DEFAULT_EXPORT_QUERY, built]) assert.equal(ffRunnableQuery(q, {apiMode: "bulk", limit: 10000}), q);
});

test("the Data API still gets the row limit when it runs", () => {
  assert.equal(ffRunnableQuery(DEFAULT_EXPORT_QUERY, {apiMode: "data", limit: 500}), DEFAULT_EXPORT_QUERY + " LIMIT 500");
  assert.equal(ffRunnableQuery(DEFAULT_EXPORT_QUERY, {apiMode: "data", limit: ""}), DEFAULT_EXPORT_QUERY + " LIMIT 10000");
});

test("a limit the user typed stays in both modes and is shown", () => {
  const q = "SELECT Id FROM Account LIMIT 50";
  assert.equal(ffRunnableQuery(q, {apiMode: "bulk", limit: 10000}), q);
  assert.equal(ffRunnableQuery(q, {apiMode: "data", limit: 10000}), q);
  assert.equal(ffObjectQuery({object: "Account", fields: "Id", where: "Name != null LIMIT 50"}), "SELECT Id FROM Account WHERE Name != null LIMIT 50");
  assert.match(ffLimitNote(q, {apiMode: "bulk", limit: 10000}), /LIMIT 50\b/);
});

test("the limit note says what the run will really return", () => {
  assert.match(ffLimitNote(DEFAULT_EXPORT_QUERY, {apiMode: "bulk", limit: 10000}), /every row/i);
  assert.match(ffLimitNote(DEFAULT_EXPORT_QUERY, {apiMode: "data", limit: 500}), /LIMIT 500/);
  // A limit inside a sub-query or a text value is not the query's limit.
  assert.match(ffLimitNote("SELECT Id, (SELECT Id FROM Contacts LIMIT 5) FROM Account", {apiMode: "bulk"}), /every row/i);
  assert.match(ffLimitNote("SELECT Id FROM Account WHERE Name = 'LIMIT 5'", {apiMode: "bulk"}), /every row/i);
  assert.equal(ffLimitNote("", {apiMode: "bulk"}), "");
  assert.equal(ffLimitNote("SELECT COUNT(Id) FROM Account", {apiMode: "data", limit: 5}), "");
});
