// Release history logic: versions, rollback plans, drift labels, sizes.
// Pure: storage lives in inspector/shared/release-store.js.
import {splitKey, compKey, TYPE_BY_NAME, UNDELETABLE_TYPES, classifyComponents} from "./deploy.js";

// Next version label for a target org: v1, v2… (real deploys only).
export function nextVersion(releases, targetHost) {
  const nums = releases.filter(r => r.targetHost === targetHost && r.kind !== "validation")
    .map(r => Number((/^v(\d+)$/.exec(r.version || "") || [])[1] || 0));
  return "v" + (Math.max(0, ...nums) + 1);
}

// What a rollback must do, from the release and the snapshot taken just
// before it. snapshotKeys: Set of keys with content in the snapshot;
// missing: keys that did not exist in the target before the release.
//  restore: put the old version back (changed or deleted by the release)
//  remove:  delete what the release added
//  unknown: no record of the old state (cannot be rolled back)
export function rollbackPlan(release, snapshotKeys, missing) {
  // Salesforce names are case-insensitive: match MyClass with myClass.
  const lower = new Map([...snapshotKeys].map(k => [k.toLowerCase(), k]));
  const real = k => lower.get(String(k).toLowerCase());
  const has = k => !!real(k);
  const wasMissing = new Set((missing || []).map(k => k.toLowerCase()));
  const restore = [];
  const remove = [];
  const unknown = [];
  for (const k of release.items || []) {
    if (has(k)) restore.push(real(k));
    // Settings and standard value sets can't be deleted; they are put back from the snapshot or left as they are.
    else if (wasMissing.has(k.toLowerCase()) && !UNDELETABLE_TYPES.has(splitKey(k).type)) remove.push(k);
    else unknown.push(k);
  }
  for (const k of release.deletes || []) {
    if (has(k)) restore.push(real(k));
    else unknown.push(k);
  }
  // Restoring an object restores its fields, rules, record types… too.
  for (const k of [...restore]) {
    const {type, fullName} = splitKey(k);
    if (type !== "CustomObject") continue;
    for (const s of snapshotKeys) {
      const p = splitKey(s);
      if (TYPE_BY_NAME[p.type] && TYPE_BY_NAME[p.type].parent === "CustomObject" && p.fullName.toLowerCase().startsWith(fullName.toLowerCase() + ".")) restore.push(s);
    }
  }
  // A field removed with its new object goes with the object.
  const removedObjects = new Set(remove.filter(k => k.startsWith("CustomObject:")).map(k => splitKey(k).fullName));
  const removeFinal = remove.filter(k => {
    const {type, fullName} = splitKey(k);
    return type === "CustomObject" || !removedObjects.has(fullName.split(".")[0]);
  });
  return {restore: [...new Set(restore)], remove: removeFinal, unknown};
}

// Drift: snapshot (then) as "source", live org (now) as "target".
export const DRIFT_LABELS = {
  new: {kind: "err", label: "Removed since"},
  deleted: {kind: "ok", label: "Added since"},
  changed: {kind: "warn", label: "Changed since"},
  same: {kind: "off", label: "Same"}
};

// ── What a snapshot holds ─────────────────────────────────────────────
const lc = k => String(k).toLowerCase();

// listed: listComponents result; comps: what the retrieve returned.
//  keys: everything that existed; notSaved: the part whose content didn't come
//  back; skippedTypes: types Salesforce couldn't list.
// Names that are only assumed (settings, standard value sets) exist when a
// retrieve returned them.
export function snapshotRecord(listed, comps) {
  const have = new Set([...comps.keys()].map(lc));
  const keys = [...listed.keys()].filter(k => have.has(lc(k)) || !(listed.get(k) || {}).synthetic);
  return {keys, notSaved: keys.filter(k => !have.has(lc(k))), skippedTypes: listed.skipped || []};
}

// What a snapshot can't speak for. Worked out from its keys and files, so
// snapshots saved before notSaved / skippedTypes were recorded work too.
//  gaps: keys that existed but have no saved content
//  skipped: types it doesn't cover
//  covers(type, fullName): is "not in the snapshot" proof that it didn't exist?
export function snapshotCoverage(snap, comps, {liveSkipped = []} = {}) {
  const have = new Set([...comps.keys()].map(lc));
  const missing = new Set((snap.missing || []).map(lc));
  const keys = snap.keys || [];
  const gaps = keys.filter(k => !have.has(lc(k)) && !missing.has(lc(k)));
  const skipped = new Set([...(snap.skippedTypes || []), ...liveSkipped]);
  // Older snapshots picked these types but had no way to list them.
  for (const t of snap.types || []) if (UNDELETABLE_TYPES.has(t) && !keys.some(k => splitKey(k).type === t)) skipped.add(t);
  const gapSet = new Set(gaps.map(lc));
  const covers = (type, fullName) => {
    if (skipped.has(type)) return false;
    if (fullName === "*") return !gaps.some(k => splitKey(k).type === type);
    if (gapSet.has(lc(compKey(type, fullName)))) return false;
    // A field of an object that wasn't saved: unknown too.
    const parent = (TYPE_BY_NAME[type] || {}).parent;
    return !(parent && gapSet.has(lc(compKey(parent, String(fullName).split(".")[0]))));
  };
  return {gaps, skipped, covers};
}

// Snapshot (then) against the org now. Only what the snapshot can speak for
// becomes a row; unsaved: [{key, now: still in the org?}] can't be compared.
export function driftRows(snap, then, now, {liveSkipped = []} = {}) {
  const {gaps, skipped, covers} = snapshotCoverage(snap, then, {liveSkipped});
  const byCase = new Map([...then.keys()].map(k => [lc(k), k]));
  const live = new Set([...now.keys()].map(lc));
  const ok = k => { const {type, fullName} = splitKey(k); return covers(type, fullName); };
  const thenIn = new Map([...then].filter(([k]) => !skipped.has(splitKey(k).type)));
  const nowIn = new Map([...now].filter(([k]) => byCase.has(lc(k)) ? thenIn.has(byCase.get(lc(k))) : ok(k)).map(([k, c]) => [byCase.get(lc(k)) || k, c]));
  return {
    rows: classifyComponents(thenIn, nowIn),
    unsaved: gaps.map(k => ({key: k, now: live.has(lc(k))})).filter(u => {
      const {type} = splitKey(u.key);
      // Older snapshots list every setting name, there or not.
      return !skipped.has(type) && (u.now || !UNDELETABLE_TYPES.has(type));
    }),
    skippedTypes: [...skipped].sort()
  };
}

// Restoring selected drift rows: put back removed / changed ones, delete added
// ones (never settings or standard value sets: Salesforce can't delete those).
export function restoreFromDrift(rows, selected) {
  const restore = [];
  const remove = [];
  for (const r of rows) {
    if (!selected.has(r.key)) continue;
    if (r.status === "deleted") { if (!UNDELETABLE_TYPES.has(splitKey(r.key).type)) remove.push(r.key); } else if (r.status !== "same") restore.push(r.key);
  }
  return {restore, remove};
}

// Small, storable deploy result (no stack traces beyond 2 KB).
export function trimSummary(s) {
  if (!s) return null;
  return {
    status: s.status, success: s.success, checkOnly: s.checkOnly,
    components: s.components, tests: s.tests, errorMessage: s.errorMessage || "",
    componentFailures: (s.componentFailures || []).slice(0, 50),
    testFailures: (s.testFailures || []).slice(0, 30).map(t => ({...t, stackTrace: String(t.stackTrace || "").slice(0, 2000)})),
    coverageWarnings: (s.coverageWarnings || []).slice(0, 30)
  };
}

export function formatBytes(n) {
  if (!n) return "0 KB";
  if (n < 1024 * 1024) return Math.max(1, Math.round(n / 1024)) + " KB";
  return (n / (1024 * 1024)).toFixed(1) + " MB";
}

// The newest release time from an org (for "Changed since last release").
export function lastReleaseAt(releases, sourceHost) {
  const own = releases.filter(r => r.sourceHost === sourceHost && r.kind !== "validation" && r.success);
  if (!own.length) return "";
  return own.map(r => r.at).sort().pop();
}

export function keyLabel(key) {
  const {type, fullName} = splitKey(key);
  return `${type} ${fullName}`;
}
