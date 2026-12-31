// Undo in the Import tab: the imports that can be undone, and what undoing one
// would do before it does it. The logic is in shared/import-undo.js.
import {sfConn} from "../../inspector.js";
import {fmtDateTime, fmtNum} from "../shared/format.js";
import {undoRun} from "../shared/import-undo.js";
import {importRuns, importUndo, useUndoEntries} from "./import-state.js";

const h = React.createElement;
const OPS = {insert: "Insert", update: "Update", upsert: "Upsert"};
const titleOf = e => `${OPS[e.operation] || e.operation} ${e.object}`;
const count = (n, one, many) => `${fmtNum(n)} ${n === 1 ? one : many}`;

// Still being sent, or its records are still being read once more.
const isOpen = (entry, run) => entry.state !== "ready" && !!run && run.id === entry.id;

export function UndoCard({run, openId, onOpen}) {
  const entries = useUndoEntries();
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
          e.counts.restore ? `${count(e.counts.restore, "old copy", "old copies")} kept` : ""].filter(Boolean).join(" · ") || "Running…")),
      h("div", {className: "dm-btn-row"},
        h("button", {className: "btn btn-secondary btn-sm", disabled: importRuns.active() || isOpen(e, run) || openId === e.id, onClick: () => onOpen(e.id)}, "Undo…"),
        h("button", {className: "btn btn-secondary btn-sm", disabled: isOpen(e, run), title: "Delete this undo copy from the browser",
          onClick: () => { if (openId === e.id) onOpen(null); importUndo.forget(e.id); }}, "Forget"))))),
    h("div", {className: "sq3-card-sub"}, "The last 5 imports, for 7 days. The old values are kept in this browser, not encrypted."));
}

// "Undo this import…" under the result of the run that just ended.
export function UndoThisButton({run, openId, onOpen}) {
  const entry = useUndoEntries().find(e => e.id === run.id);
  if (!entry || openId === entry.id) return null;
  const waiting = isOpen(entry, run) && run.status !== "running";
  return h("button", {className: "btn btn-secondary btn-sm", disabled: waiting || importRuns.active(), onClick: () => onOpen(entry.id)},
    waiting ? "Preparing undo…" : "↩ Undo this import…");
}

export function UndoPlan({id, onClose}) {
  const [state, setState] = React.useState({busy: "Checking what changed…"});
  const [includeChanged, setIncludeChanged] = React.useState(false);
  const boxRef = React.useRef(null);

  const load = React.useCallback(() => importUndo.plan(id, {
    onProgress: (done, total) => setState(s => (s.plan ? s : {busy: `Checking what changed… ${fmtNum(done)}/${fmtNum(total)}`}))
  }), [id]);
  React.useEffect(() => {
    let stale = false;
    setIncludeChanged(false);
    setState({busy: "Checking what changed…"});
    if (boxRef.current) boxRef.current.scrollIntoView({block: "nearest"});
    load().then(plan => { if (!stale) setState({plan}); }, e => { if (!stale) setState({error: e.message}); });
    return () => { stale = true; };
  }, [load]);

  const {plan} = state;
  const left = plan ? plan.total - (includeChanged ? 0 : plan.changedSince) : 0;
  const host = sfConn.instanceHostname || "";
  const isProd = localStorage.getItem(host + "_isSandbox") === "false";

  // Time may have passed since the check: look once more before writing.
  const start = async () => {
    setState({plan, busy: "Checking once more…"});
    try {
      const fresh = await load();
      if (fresh.total !== plan.total || fresh.changedSince !== plan.changedSince) {
        setState({plan: fresh, note: "Some of these records changed while this was open. Check the numbers again."});
        return;
      }
      const spec = undoRun(fresh.entry, fresh, {includeChanged});
      if (!spec) { setState({plan: fresh}); return; }
      if (importRuns.start(spec)) onClose();
      else setState({plan: fresh, note: "Another import is still running. Wait for it to finish."});
    } catch (e) {
      setState({plan, note: `Could not check the records: ${e.message}. Nothing was changed.`});
    }
  };

  const chosen = list => list.filter(r => includeChanged || !r.changedSince).length;
  const removing = plan ? chosen(plan.remove) : 0;
  const restoring = plan ? chosen(plan.restore) : 0;
  const lines = plan && [
    removing > 0 && `${count(removing, "record", "records")} created by the import will be deleted (to the Recycle Bin).`,
    restoring > 0 && `${count(restoring, "record gets its", "records get their")} old values back, only in the fields the import changed.`,
    plan.already > 0 && `${count(plan.already, "record already has", "records already have")} the old values.`,
    plan.gone > 0 && `${count(plan.gone, "record is", "records are")} no longer there, or not visible to you.`
  ].filter(Boolean);

  return h("div", {className: "sq3-card dm-undo-plan", ref: boxRef, role: "region", "aria-label": "Undo an import", "data-testid": "dm-undo-plan"},
    h("div", {className: "insp-card-title"}, plan ? `Undo ${titleOf(plan.entry)}?` : "Undo an import"),
    state.error && h("div", {className: "insp-error"}, state.error),
    plan && h("div", {className: "insp-meta"}, [plan.entry.fileName, fmtDateTime(plan.entry.startedAt), host + (isProd ? " (production)" : "")].filter(Boolean).join(" · ")),
    plan && (plan.total ? null : h("div", {className: "insp-ok"}, "Nothing to undo: no record still has what this import wrote.")),
    lines && lines.length > 0 && h("ul", {className: "dm-undo-lines"}, lines.map(l => h("li", {key: l}, l))),
    plan && plan.entry.note && h("div", {className: "insp-warn"}, plan.entry.note),
    plan && plan.total > 0 && plan.uncertain && h("div", {className: "insp-warn"},
      "SaralForce could not read these records right after the import, so it can't tell whether someone changed them since. Later changes to the same fields would be lost."),
    plan && plan.changedSince > 0 && h("div", {className: "insp-warn"},
      h("div", null, `${count(plan.changedSince, "record was", "records were")} changed again after the import${includeChanged ? "" : " and will be left alone"}.`),
      h("label", {className: "sq3-check"},
        h("input", {type: "checkbox", checked: includeChanged, onChange: e => setIncludeChanged(e.target.checked)}),
        h("span", null, "Undo these too. The later changes are lost."))),
    plan && plan.restore.length > 0 && h("details", {className: "acc-section"},
      h("summary", null, "Values that go back"),
      h("div", {className: "insp-table-wrap"}, h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "Record"), h("th", null, "Field"), h("th", null, "Old value"))),
        h("tbody", null, plan.restore.slice(0, 50).flatMap(r => Object.entries(r.values).map(([f, v]) => h("tr", {key: r.id + f},
          h("td", null, r.id + (r.changedSince ? " (changed since)" : "")), h("td", null, f), h("td", null, v == null ? "(blank)" : String(v).slice(0, 80)))))))),
      plan.restore.length > 50 && h("div", {className: "insp-more"}, `Showing 50 of ${fmtNum(plan.restore.length)} records.`)),
    plan && plan.total > 0 && h("div", {className: "insp-meta"},
      "Your triggers, flows and validation rules run again. Emails already sent and records made by automation are not taken back."),
    state.note && h("div", {className: "insp-warn"}, state.note),
    state.busy && h("div", {className: "insp-status-info", role: "status"}, state.busy),
    h("div", {className: "dm-btn-row"},
      plan && plan.total > 0 && h("button", {className: "btn btn-danger btn-sm", disabled: !left || !!state.busy || importRuns.active(), onClick: start, "data-testid": "dm-undo-run"},
        `Undo ${count(left, "record", "records")}`),
      h("button", {className: "btn btn-secondary btn-sm", onClick: onClose}, plan && !plan.total ? "Close" : "Cancel")));
}
