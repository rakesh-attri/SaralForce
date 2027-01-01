import {test} from "node:test";
import assert from "node:assert/strict";
import {addPoint, forecast, isDue, KEEP_MS, seriesOf, takeLimits, warnings} from "../../addon/core/limits-history.js";

const DAY = 86400e3;
const NOW = Date.parse("2027-01-31T00:00:00Z");
const line = f => Array.from({length: 20}, (_, i) => ({t: NOW - (19 - i) * DAY, used: f(i), max: 1000}));

test("only tracked limits are kept, as used and max", () => {
  assert.deepEqual(takeLimits({DailyApiRequests: {Max: 100, Remaining: 30}, DataStorageMB: {Max: 0, Remaining: 0}, Secret: {Max: 1, Remaining: 1}}), {DailyApiRequests: [70, 100]});
  assert.deepEqual(takeLimits(null), {});
});

test("a point every 6 hours, 90 days kept; a clock set back doesn't block it", () => {
  const p = [{t: NOW - KEEP_MS - 1, v: {}}, {t: NOW - 3600e3, v: {DailyApiRequests: [1, 2]}}];
  assert.equal(isDue([], NOW), true);
  assert.equal(isDue(p, NOW), false);
  assert.equal(isDue(p, NOW + 6 * 3600e3), true);
  assert.equal(isDue([{t: NOW + DAY, v: {}}], NOW), true);
  const next = addPoint(p, NOW, {DailyApiRequests: [2, 2]});
  assert.deepEqual(next.map(x => x.t), [NOW - 3600e3, NOW]);
  assert.equal(seriesOf(next, "DailyApiRequests")[1].used, 2);
});

test("a steady rise gets a date; noise, a fall, few points and far away do not", () => {
  const f = forecast(line(i => 500 + i * 10), NOW); // 690 now, 10 a day
  assert.ok(Math.abs((f.at - NOW) / DAY - 31) < 0.5);
  assert.equal(forecast(line(i => (i % 2 ? 900 : 100) + i), NOW), null);
  assert.equal(forecast(line(i => 900 - i), NOW), null);
  assert.equal(forecast(line(() => 500), NOW), null);
  assert.equal(forecast(line(i => 500 + i * 10).slice(-4), NOW), null);
  assert.equal(forecast(line(i => 100 + i), NOW), null);
  assert.equal(forecast(line(() => 1000), NOW), null);
});

test("warnings start at 80 percent, fullest first", () => {
  assert.deepEqual(warnings({DailyApiRequests: [80, 100], DataStorageMB: [95, 100], FileStorageMB: [79.9, 100]}).map(w => [w.key, w.pct]), [["DataStorageMB", 95], ["DailyApiRequests", 80]]);
});
