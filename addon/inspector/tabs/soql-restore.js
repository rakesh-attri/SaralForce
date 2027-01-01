// "Restore selected" for a SOQL result that was read with Recycle Bin on. The
// work is an import run, so progress, Stop and result files are the same.
import {sfConn} from "../../inspector.js";
import {isSfId} from "../../core/sf-id.js";
import {confirmDialog} from "../../ui/confirm.js";
import {ffRunSummary} from "../shared/import-run.js";
import {goToTool} from "../shared/go-to-tool.js";
import {orgKind} from "../shared/production.js";
import {isLive} from "../../core/org-kind.js";
import {deletedState, restoreRun} from "../shared/undelete.js";
import {importRuns, useImportRun} from "./import-state.js";

const h = React.createElement;
const some = (n, word = "record") => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

// rows: the selected result rows; object: what the query reads from.
export function RestoreSelected({object, rows, hasId}) {
  const {run} = useImportRun();
  const [state, setState] = React.useState({});
  const mine = run && run.operation === "undelete" ? run : null;
  const summary = mine && ffRunSummary(mine);

  const restore = async () => {
    setState({busy: "Checking the Recycle Bin…"});
    try {
      const ids = [...new Map(rows.map(r => String(r.Id || "")).filter(isSfId).map(id => [id.slice(0, 15), id])).values()];
      const inBin = await deletedState(object, ids);
      const go = ids.filter(id => inBin.get(id.slice(0, 15)));
      const skip = ids.length - go.length;
      if (!go.length) { setState({note: "None of the selected records is in the Recycle Bin."}); return; }
      setState({});
      const prod = isLive(await orgKind());
      const ok = await confirmDialog({title: `Restore ${some(go.length, `${object} record`)}?`, confirmLabel: "Restore", danger: prod,
        message: `They come back from the Recycle Bin in ${sfConn.instanceHostname}${prod ? " (production)" : ""}, with the child records that were deleted along with them. Triggers that run on undelete will run.` +
          (skip ? `\n\n${some(skip)} you selected ${skip === 1 ? "is" : "are"} not in the Recycle Bin and will be skipped.` : "")});
      if (ok && !importRuns.start(restoreRun(object, go))) setState({note: "An import is still running. Wait for it to finish, then restore."});
    } catch (e) { setState({error: `Could not check the Recycle Bin: ${e.message}`}); }
  };

  return h("div", {className: "soql-restore", "data-testid": "soql-restore"},
    h("div", {className: "insp-toolbar"},
      h("button", {className: "btn btn-primary btn-sm", disabled: !rows.length || !!state.busy || importRuns.active(), onClick: restore},
        rows.length ? `Restore ${rows.length.toLocaleString()} selected` : "Restore selected"),
      h("span", {className: "insp-meta"}, !hasId ? "Add Id to the query to restore records from here." : rows.length ? "" : "Tick the deleted records you want back.")),
    state.busy && h("div", {className: "insp-meta", role: "status"}, state.busy),
    state.error && h("div", {className: "insp-error"}, state.error),
    state.note && h("div", {className: "insp-warn"}, state.note),
    mine && mine.status === "running" && h("div", {className: "insp-toolbar", role: "status"},
      h("span", {className: "insp-meta"}, `Restoring… ${mine.progress.done.toLocaleString()} of ${mine.progress.total.toLocaleString()}. Keep this page open.`),
      h("button", {className: "btn btn-secondary btn-sm", onClick: () => importRuns.stop()}, "Stop")),
    summary && h("div", {className: summary.kind === "ok" ? "insp-ok" : summary.kind === "warn" ? "insp-warn" : "insp-error", role: "status"},
      h("div", null, `${summary.text}. Run the query again to see the Recycle Bin as it is now.`), summary.details.map((d, i) => h("div", {key: i}, d)),
      h("button", {className: "field-action-btn", onClick: () => goToTool("import")}, "Result files")));
}
