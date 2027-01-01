// How an org's limits move over time: what to keep, and when one would run
// out at this pace. Numbers only. Pure, unit-tested.
const DAY = 86400e3;
export const KEEP_MS = 90 * DAY;
export const EVERY_MS = 6 * 3600e3;
export const WARN_AT = 80; // percent
const SOON_MS = 180 * DAY; // further away is not worth a date

// The limits worth a trend, by their names in /limits.
export const TRACKED = [
  {key: "DataStorageMB", label: "Data Storage", storage: true},
  {key: "FileStorageMB", label: "File Storage", storage: true},
  {key: "DailyApiRequests", label: "Daily API requests"},
  {key: "DailyAsyncApexExecutions", label: "Daily async Apex"},
  {key: "DailyBulkV2QueryJobs", label: "Daily Bulk 2.0 queries"},
  {key: "DailyStreamingApiEvents", label: "Daily Streaming events"},
  {key: "MassEmail", label: "Daily mass emails"},
  {key: "SingleEmail", label: "Daily single emails"}
];

// limits: the /limits answer → {key: [used, max]} of the tracked ones.
export function takeLimits(limits) {
  const out = {};
  for (const {key} of TRACKED) {
    const l = limits && limits[key];
    if (l && l.Max > 0 && typeof l.Remaining === "number") out[key] = [Math.max(0, l.Max - l.Remaining), l.Max];
  }
  return out;
}

export const isDue = (points, now) => !points.length || now - points[points.length - 1].t >= EVERY_MS || points[points.length - 1].t > now;

// points: [{t, v: {key: [used, max]}}], oldest first. → a new list.
export function addPoint(points, t, v) {
  const kept = points.filter(p => t - p.t <= KEEP_MS && p.t <= t);
  return Object.keys(v).length ? [...kept, {t, v}] : kept;
}

export const seriesOf = (points, key) => points.filter(p => p.v[key]).map(p => ({t: p.t, used: p.v[key][0], max: p.v[key][1]}));

// When does it reach its limit at this pace? A straight line through the last
// 30 days, and only when the points really follow it: daily limits go up and
// down by themselves. → {at} | null
export function forecast(series, now) {
  const last = series[series.length - 1];
  if (!last || last.used >= last.max) return null;
  const s = series.filter(p => now - p.t <= 30 * DAY && p.max === last.max);
  if (s.length < 6 || s[s.length - 1].t - s[0].t < 3 * DAY) return null;
  const mean = f => s.reduce((a, p) => a + f(p), 0) / s.length;
  const mt = mean(p => p.t);
  const mu = mean(p => p.used);
  const stt = mean(p => (p.t - mt) ** 2);
  const stu = mean(p => (p.t - mt) * (p.used - mu));
  const suu = mean(p => (p.used - mu) ** 2);
  if (stu <= 0 || stu * stu / (stt * suu) < 0.6) return null;
  const at = now + (last.max - last.used) / (stu / stt);
  return at - now <= SOON_MS ? {at} : null;
}

// What to warn about, the fullest first: [{key, label, pct}].
export function warnings(v) {
  return TRACKED.filter(t => v[t.key]).map(t => ({key: t.key, label: t.label, exact: v[t.key][0] * 100 / v[t.key][1]}))
    .filter(x => x.exact >= WARN_AT).sort((a, b) => b.exact - a.exact).map(({key, label, exact}) => ({key, label, pct: Math.round(exact)}));
}
