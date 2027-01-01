// Undo in the Import tab: the imports that can be undone, and what undoing one
// would do before it does it. The logic is in shared/import-undo.js.
import {sfConn} from "../../inspector.js";
import {fmtDateTime, fmtNum} from "../shared/format.js";
import {confirmUndo, heldBack} from "../shared/import-undo.js";
import {importRuns, importUndo, useUndoEntries} from "./import-state.js";
import {withPin} from "../../ui/pin-dialog.js";
import {useOrgKind} from "../shared/production.js";
import {isLive} from "../../core/org-kind.js";

const PIN_TEXT = "The old values this import replaced are encrypted. Enter your Org Logins PIN to see what undoing it would change.";

const h = React.createElement;
const OPS = {insert: "Insert", update: "Update", upsert: "Upsert", delete: "Delete"};
const titleOf = e => `${OPS[e.operation] || e.operation} ${e.object}`;
const count = (n, one, many) => `${fmtNum(n)} ${n === 1 ? one : many}`;

// Its import is still being sent from this panel. (One that runs in another
// tab is refused by importUndo itself, which can tell.)
const isOpen = (entry, run) => importRuns.active() && !!run && run.id === entry.id;

export function UndoCard({run, openId, onOpen}) {
  const entries = useUndoEntries();
  const [error, setError] = React.useState("");
  const forget = async e => {
    setError("");
    if (openId === e.id) onOpen(null);
    try { await importUndo.discard(e.id); } catch (err) { setError(err.message); }
  };
  if (!entries.length) return null;
  return h("div", {className: "sq3-card", "data-testid": "dm-undo-card"},
    h("div", {className: "sq3-card-h"},
      h("span", {className: "sq3-card-ico", "aria-hidden": "true"}, "↩"),
      h("span", {className: "sq3-card-t"}, "Undo an import")),
    h("ul", {className: "dm-undo-list"}, entries.map(e => h("li", {key: e.id},
      h("div", {className: "dm-undo-tx"},
        h("b", null, titleOf(e)),
        h("span", {className: "insp-meta"}, [e.fileName, fmtDateTime(e.startedAt)].filter(Boolean).join(" · ")),
        h("span", {className: "insp-meta"}, [
          e.counts.remove ? count(e.counts.remove, "record created", "records created") : "",
          e.counts.restore ? `${count(e.counts.restore, "old copy", "old copies")} kept` : "",
          e.counts.undelete ? count(e.counts.undelete, "record deleted", "records deleted") : ""].filter(Boolean).join(" · ") + (e.state === "ready" ? "" : " · not finished yet"))),
      h("div", {className: "dm-btn-row"},
        h("button", {className: "btn btn-secondary btn-sm", disabled: importRuns.active() || isOpen(e, run) || openId === e.id, onClick: () => { setError(""); onOpen(e.id); }}, "Undo…"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: isOpen(e, run), title: "Delete this undo copy from the browser",
          onClick: () => forget(e)}, "Forget"))))),
    error && h("div", {className: "insp-warn", role: "alert"}, error),
    h("div", {className: "sq3-card-sub"}, entries.some(e => e.sessionOnly)
      ? "The last 5 imports. Without a PIN, old values can only be undone until the browser closes. Set a PIN in Settings → Org Logins to keep them for 7 days."
      : "The last 5 imports, for 7 days. Old values are encrypted with your Org Logins PIN."));
}

// "Undo this import…" under the result of the run that just ended.
export function UndoThisButton({run, openId, onOpen}) {
  const entry = useUndoEntries().find(e => e.id === run.id);
  if (!entry || openId === entry.id) return null;
  const waiting = entry.state !== "ready";
  return h("button", {className: "btn btn-secondary btn-sm", disabled: importRuns.active(), onClick: () => onOpen(entry.id)},
    waiting ? "↩ Undo this import… (still reading its records)" : "↩ Undo this import…");
}

export function UndoPlan({id, onClose}) {
  const [state, setState] = React.useState({busy: "Checking what changed…"});
  const [includeChanged, setIncludeChanged] = React.useState(false);
  const boxRef = React.useRef(null);
  // Set by Cancel and by leaving the tab: an undo being checked must not start.
  const goneRef = React.useRef(false);
  React.useEffect(() => { goneRef.current = false; return () => { goneRef.current = true; }; }, []);
  const close = () => { goneRef.current = true; onClose(); };

  const load = React.useCallback(() => withPin(() => importUndo.plan(id, {
    onProgress: (done, total) => setState(s => (s.plan ? s : {busy: `Checking what changed… ${fmtNum(done)}/${fmtNum(total)}`}))
  }), PIN_TEXT), [id]);
  React.useEffect(() => {
    let stale = false;
    setIncludeChanged(false);
    setState({busy: "Checking what changed…"});
    if (boxRef.current) boxRef.current.scrollIntoView({block: "nearest"});
    load().then(plan => { if (stale) return; if (plan) setState({plan}); else close(); }, e => { if (!stale) setState({error: e.message}); });
    return () => { stale = true; };
  }, [load]);

  const {plan} = state;
  const held = plan ? plan.changedSince + plan.unsure : 0;
  const left = plan ? plan.total - (includeChanged ? 0 : held) : 0;
  const host = sfConn.instanceHostname || "";
  const kind = useOrgKind();
  const isProd = !!kind && isLive(kind);

  // Time may have passed since the check: look once more before writing.
  const start = async () => {
    setState({plan, busy: "Checking once more…"});
    try {
      const r = await confirmUndo({shown: plan, load, includeChanged, cancelled: () => goneRef.current, start: run => importRuns.start(run)});
      if (r.started) close();
      else if (!goneRef.current) setState(r.cancelled ? {plan} : {plan: r.plan, note: r.note});
    } catch (e) {
      if (!goneRef.current) setState({plan, note: `Could not check the records: ${e.message}. Nothing was changed.`});
    }
  };

  const chosen = list => list.filter(r => includeChanged || !heldBack(r)).length;
  const removing = plan ? chosen(plan.remove) : 0;
  const restoring = plan ? chosen(plan.restore) : 0;
  const undeleting = plan && plan.undelete ? plan.undelete.length : 0;
  const lines = plan && plan.undelete ? [
    undeleting > 0 && `${count(undeleting, "deleted record comes", "deleted records come")} back from the Recycle Bin, with the child records that were deleted along with ${undeleting === 1 ? "it" : "them"}.`,
    plan.already > 0 && `${count(plan.already, "record is", "records are")} back already.`,
    plan.gone > 0 && `${count(plan.gone, "record is", "records are")} no longer in the Recycle Bin, or not visible to you.`
  ].filter(Boolean) : plan && [
    removing > 0 && `${count(removing, "record", "records")} created by the import will be deleted (to the Recycle Bin).`,
    restoring > 0 && `${count(restoring, "record gets its", "records get their")} old values back, only in the fields the import changed.`,
    plan.already > 0 && `${count(plan.already, "record already has", "records already have")} the old values.`,
    plan.gone > 0 && `${count(plan.gone, "record is", "records are")} no longer there, or not visible to you.`
  ].filter(Boolean);

  return h("div", {className: "sq3-card dm-undo-plan", ref: boxRef, role: "region", "aria-label": "Undo an import", "data-testid": "dm-undo-plan"},
    h("div", {className: "insp-card-title"}, plan ? `Undo ${titleOf(plan.entry)}?` : "Undo an import"),
    state.error && h("div", {className: "insp-error"}, state.error),
    plan && h("div", {className: "insp-meta"}, [plan.entry.fileName, fmtDateTime(plan.entry.startedAt), host + (isProd ? " (production)" : "")].filter(Boolean).join(" · ")),
    plan && (plan.total ? null : h("div", {className: "insp-ok"}, plan.undelete ? "Nothing to undo: none of these records is in the Recycle Bin." : "Nothing to undo: no record still has what this import wrote.")),
    lines && lines.length > 0 && h("ul", {className: "dm-undo-lines"}, lines.map(l => h("li", {key: l}, l))),
    plan && plan.entry.note && h("div", {className: "insp-warn"}, plan.entry.note),
    plan && plan.total > 0 && plan.uncertain && h("div", {className: "insp-warn"},
      "SaralForce could not read these records right after the import, so it can't tell whether someone changed them since. Later changes to the same fields would be lost."),
    held > 0 && h("div", {className: "insp-warn"},
      plan.changedSince > 0 && h("div", null, `${count(plan.changedSince, "record was", "records were")} changed again after the import${includeChanged ? "" : " and will be left alone"}.`),
      plan.unsure > 0 && h("div", null, `${count(plan.unsure, "record", "records")} changed while the import ran, but Salesforce never confirmed that the import did it` +
        `${includeChanged ? "" : ", so they will be left alone"}. It may have been someone else.`),
      h("label", {className: "sq3-check"},
        h("input", {type: "checkbox", checked: includeChanged, onChange: e => setIncludeChanged(e.target.checked)}),
        h("span", null, "Undo these too. Changes made by others are lost."))),
    plan && plan.restore.length > 0 && h("details", {className: "acc-section"},
      h("summary", null, "Values that go back"),
      h("div", {className: "insp-table-wrap"}, h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "Record"), h("th", null, "Field"), h("th", null, "Old value"))),
        h("tbody", null, plan.restore.slice(0, 50).flatMap(r => Object.entries(r.values).map(([f, v]) => h("tr", {key: r.id + f},
          h("td", null, r.id + (r.changedSince ? " (changed since)" : r.unsure ? " (not confirmed)" : "")), h("td", null, f), h("td", null, v == null ? "(blank)" : String(v).slice(0, 80)))))))),
      plan.restore.length > 50 && h("div", {className: "insp-more"}, `Showing 50 of ${fmtNum(plan.restore.length)} records.`)),
    plan && plan.total > 0 && h("div", {className: "insp-meta"},
      "Your triggers, flows and validation rules run again. Emails already sent and records made by automation are not taken back."),
    state.note && h("div", {className: "insp-warn"}, state.note),
    state.busy && h("div", {className: "insp-status-info", role: "status"}, state.busy),
    h("div", {className: "dm-btn-row"},
      plan && plan.total > 0 && h("button", {className: "btn btn-danger btn-sm", disabled: !left || !!state.busy || importRuns.active(), onClick: start, "data-testid": "dm-undo-run"},
        `Undo ${count(left, "record", "records")}`),
      h("button", {className: "btn btn-secondary btn-sm", onClick: close}, plan && !plan.total ? "Close" : "Cancel")));
}
