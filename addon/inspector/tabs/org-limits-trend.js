// Limits over time (Org Info): one small line per limit, as a share of its
// maximum, with the 80% mark, and a date when it is on course to run out.
import {forecast, seriesOf, TRACKED, WARN_AT, warnings} from "../../core/limits-history.js";
import {clearHistory, loadHistory, onHistory, recordLimits} from "../shared/limits-store.js";
import {confirmDialog} from "../../ui/confirm.js";

const h = React.createElement;
const pctOf = p => Math.min(100, p.used * 100 / p.max);
const day = t => new Date(t).toLocaleDateString(undefined, {day: "numeric", month: "short", year: "numeric"});
const when = t => new Date(t).toLocaleString(undefined, {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"});
const amount = (n, storage) => `${Math.round(n).toLocaleString()}${storage ? " MB" : ""}`;

function Spark({series, label, storage}) {
  const [at, setAt] = React.useState(null);
  const from = series[0].t;
  const span = Math.max(1, series[series.length - 1].t - from);
  const x = p => (p.t - from) * 100 / span;
  const near = e => {
    const box = e.currentTarget.getBoundingClientRect();
    const want = (e.clientX - box.left) * 100 / box.width;
    setAt(series.reduce((a, p, i) => (Math.abs(x(p) - want) < Math.abs(x(series[a]) - want) ? i : a), 0));
  };
  const p = at == null ? null : series[at];
  return h("div", {className: "lt-plot", role: "img", "aria-label": `${label}: from ${Math.round(pctOf(series[0]))}% on ${day(from)} to ${Math.round(pctOf(series[series.length - 1]))}% now`,
    onMouseMove: near, onMouseLeave: () => setAt(null)},
    h("svg", {viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true"},
      h("line", {x1: 0, x2: 100, y1: 100 - WARN_AT, y2: 100 - WARN_AT, className: "lt-mark"}),
      h("line", {x1: 0, x2: 100, y1: 100, y2: 100, className: "lt-base"}),
      h("polyline", {className: "lt-line", points: series.map(q => `${x(q).toFixed(2)},${(100 - pctOf(q)).toFixed(2)}`).join(" ")})),
    p && h("div", {className: "lt-cross", style: {left: `${x(p)}%`}}),
    p && h("div", {className: "lt-dot", style: {left: `${x(p)}%`, top: `${100 - pctOf(p)}%`}}),
    p && h("div", {className: "lt-tip", style: {left: `${x(p)}%`, transform: `translateX(-${x(p)}%)`}},
      h("b", null, `${Math.round(pctOf(p))}%`), ` ${amount(p.used, storage)} of ${amount(p.max, storage)}`, h("div", null, when(p.t))));
}

// limits: what Org Info just read, so opening it costs no extra call.
export function LimitsTrendCard({limits}) {
  const [points, setPoints] = React.useState([]);
  const [table, setTable] = React.useState(false);
  React.useEffect(() => {
    let gone = false;
    const load = () => loadHistory().then(p => { if (!gone) setPoints(p); });
    const off = onHistory(load);
    load().then(() => recordLimits(limits)).catch(() => {});
    return () => { gone = true; off(); };
  }, [limits]);
  const last = points[points.length - 1];
  if (!last) return null;
  const full = warnings(last.v);
  const rows = TRACKED.map(t => ({...t, series: seriesOf(points, t.key)})).filter(r => r.series.length);
  const clear = async () => {
    if (await confirmDialog({title: "Clear the limits history of this org?", message: "The trends start again from now.", confirmLabel: "Clear", danger: true})) await clearHistory();
  };
  return h("div", {className: "org-card org-card-wide", "data-testid": "limits-trend"},
    h("div", {className: "org-card-h"},
      h("span", {className: "org-card-ico"}, "📊"),
      h("span", {className: "org-card-t"}, "Limits over time"),
      points.length > 1 && h("button", {className: "field-action-btn lt-btn", onClick: () => setTable(!table)}, table ? "Show as charts" : "Show as table"),
      h("button", {className: "field-action-btn lt-btn", onClick: clear}, "Clear")),
    full.length > 0 && h("div", {className: "insp-warn", role: "alert"}, "⚠ Nearly used up: ", full.map(w => `${w.label} ${w.pct}%`).join(", "), "."),
    points.length < 2 ? h("div", {className: "insp-meta"}, "First numbers saved. A new point is added every 6 hours while SaralForce is open; the trend shows from the second one.")
      : table ? h("div", {className: "insp-table-wrap"}, h("table", {className: "insp-table"},
        h("thead", null, h("tr", null, h("th", null, "When"), rows.map(r => h("th", {key: r.key}, r.label)))),
        h("tbody", null, [...points].reverse().slice(0, 100).map(p => h("tr", {key: p.t}, h("td", null, when(p.t)),
          rows.map(r => h("td", {key: r.key}, p.v[r.key] ? `${amount(p.v[r.key][0], r.storage)} (${Math.round(p.v[r.key][0] * 100 / p.v[r.key][1])}%)` : "")))))))
        : h("div", {className: "lt-grid"}, rows.filter(r => r.series.length > 1).map(r => {
          const now = r.series[r.series.length - 1];
          const f = forecast(r.series, Date.now());
          return h("div", {key: r.key, className: "lt-item"},
            h("div", {className: "lt-head"}, h("span", null, r.label), h("b", null, `${Math.round(pctOf(now))}%`)),
            h(Spark, {series: r.series, label: r.label, storage: r.storage}),
            h("div", {className: "lt-foot"}, h("span", null, day(r.series[0].t)), h("span", null, "now")),
            f && h("div", {className: "lt-when"}, `⚠ Full around ${day(f.at)} at this pace`));
        })),
    h("div", {className: "insp-meta"}, "Share of each limit that is used; the dashed line is 80%. Kept in this browser for 90 days, numbers only."));
}
