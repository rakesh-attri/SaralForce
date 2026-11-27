// Registry of AI Builder kinds. Each kind has the same shape, so a new kind
// is one module added here; the engine never names a kind itself.
//   id, label, icon, area, examples, keywords, saving ("preview" | "handoff")
//   questions: [{id, text, options: [{value, label}], default}]
//   prompt(ctx) → the spec schema and trimmed org context for the AI
//   contextKey(spec) → which context the spec needs (e.g. its report type)
//   normalize(spec), validate(spec, ctx) → {spec, errors, warnings}
//   summary(spec, ctx) → plain lines for the preview card
//   related: [{kind, label}] for "Build something related"
import {reportKind} from "./report.js";
import {reportFolderKind} from "./report-folder.js";
import {dashboardKind} from "./dashboard.js";
import {listViewKind} from "./list-view.js";
import {recordKind} from "./record.js";
import {groupKind} from "./group.js";
import {permissionSetKind} from "./permission-set.js";
import {HANDOFF_KINDS} from "./handoffs.js";

// Build order: a folder before the report saved in it, a report before its
// dashboard, a group before the permission set given to the same people.
export const KINDS = [reportFolderKind, reportKind, dashboardKind, listViewKind, recordKind, groupKind, permissionSetKind, ...HANDOFF_KINDS];

export function kindById(id) {
  return KINDS.find(k => k.id === id) || null;
}

// Start-screen example chips, grouped by area in a fixed order.
export const AREAS = ["Reports", "Views", "Data", "Access", "Fields", "Automation"];
export function examplesByArea(kinds = KINDS) {
  return AREAS.map(area => ({area, items: kinds.filter(k => k.area === area)
    .flatMap(k => k.examples.slice(0, 2).map(text => ({kind: k.id, icon: k.icon, text})))}))
    .filter(g => g.items.length);
}
