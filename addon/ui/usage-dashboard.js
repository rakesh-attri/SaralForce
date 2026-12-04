// Token usage and estimated cost: tiles, a daily chart, top features, models
// and tips. Shared by Settings and the panel's AI usage drawer. Reads only the
// saved numbers (no text). Brings its own small stylesheet.
import {savedTotalsRaw, USAGE_EVENT} from "../core/ai-usage.js";
import {usageReport} from "../core/ai-usage-report.js";
import {formatCost, PRICES_CHECKED, PRICE_OVERRIDES_KEY} from "../core/ai-pricing.js";
import {getSetting} from "../core/storage.js";
import {aiLean} from "../core/llm.js";

const h = React.createElement;
export {PRICE_OVERRIDES_KEY};
const fmt = v => Number(v || 0).toLocaleString("en-US");
const short = v => (v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + "M" : v >= 1e3 ? (v / 1e3).toFixed(v >= 1e4 ? 0 : 1) + "k" : String(v));
const calls = n => `${fmt(n)} call${n === 1 ? "" : "s"}`;
const pct = v => `${Math.round((v || 0) * 100)}%`;

const CSS = `
.ud{display:flex;flex-direction:column;gap:14px;font-size:13px;color:inherit}
.ud-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.ud-tile{border:1px solid rgba(120,130,150,.25);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.ud-tile b{font-size:18px}
.ud-tile small{font-size:11px;text-transform:uppercase;letter-spacing:.04em;opacity:.7;font-weight:700}
.ud-tile span{font-size:12px;opacity:.85}
.ud-h{font-weight:700;font-size:13px;margin:0}
.ud-chart{position:relative}
.ud-chart svg{display:block;width:100%;height:150px;overflow:visible}
.ud-bar{fill:#2f6fbf}
.ud-hit{fill:transparent;cursor:default}
.ud-hit:hover+.ud-bar,.ud-col.on .ud-bar{fill:#1f5aa0}
.ud-axis{stroke:rgba(120,130,150,.35);stroke-width:1}
.ud-lbl{font-size:10px;fill:currentColor;opacity:.65}
.ud-tip{position:absolute;pointer-events:none;background:#1b1f27;color:#fff;border-radius:6px;padding:6px 8px;font-size:12px;white-space:nowrap;transform:translate(-50%,-100%);margin-top:-6px;z-index:2}
.ud-list{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.ud-row{display:grid;grid-template-columns:minmax(120px,1.2fr) 2fr 12.5em;gap:10px;align-items:center}
.ud-track{height:8px;border-radius:4px;background:rgba(120,130,150,.18);overflow:hidden}
.ud-fill{height:100%;border-radius:4px;background:#2f6fbf}
.ud-num{font-variant-numeric:tabular-nums;font-size:12px;opacity:.85;text-align:right;white-space:nowrap}
.ud-table{width:100%;border-collapse:collapse;font-size:12px}
.ud-table th,.ud-table td{text-align:left;padding:5px 6px;border-bottom:1px solid rgba(120,130,150,.2)}
.ud-table td.n,.ud-table th.n{text-align:right;font-variant-numeric:tabular-nums}
.ud-tips{display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none}
.ud-tips li{padding:8px 10px;border-radius:8px;background:rgba(47,111,191,.08)}
.ud-note{font-size:11.5px;opacity:.7}
.ud-empty{opacity:.75}
html.dark .ud-bar,[data-theme="dark"] .ud-bar,html.dark .ud-fill,[data-theme="dark"] .ud-fill{fill:#4f8fd6;background:#4f8fd6}
html.dark .ud-tips li,[data-theme="dark"] .ud-tips li{background:rgba(79,143,214,.14)}
`;
function ensureStyle() {
  if (typeof document === "undefined" || document.getElementById("ud-style")) return;
  const s = document.createElement("style");
  s.id = "ud-style";
  s.textContent = CSS;
  document.head.appendChild(s);
}

// One series (tokens per day): single hue, no legend, hover tooltip, table view below.
function DailyChart({daily}) {
  const [hover, setHover] = React.useState(null);
  const max = Math.max(1, ...daily.map(d => d.tokens));
  const W = 600;
  const H = 130;
  const gap = 2;
  const bw = W / daily.length - gap;
  const y = v => H - (v / max) * (H - 4);
  const label = d => new Date(d.day + "T12:00:00").toLocaleDateString(undefined, {day: "numeric", month: "short"});
  const tip = hover != null ? daily[hover] : null;
  return h("div", {className: "ud-chart"},
    h("svg", {viewBox: `0 0 ${W} ${H + 18}`, preserveAspectRatio: "none", role: "img", "aria-label": "Tokens per day, last 30 days"},
      h("line", {className: "ud-axis", x1: 0, x2: W, y1: H + 0.5, y2: H + 0.5}),
      daily.map((d, i) => {
        const x = i * (bw + gap);
        const top = y(d.tokens);
        const r = Math.min(4, bw / 2, H - top);
        const path = d.tokens > 0
          ? `M${x},${H} L${x},${top + r} Q${x},${top} ${x + r},${top} L${x + bw - r},${top} Q${x + bw},${top} ${x + bw},${top + r} L${x + bw},${H} Z`
          : "";
        return h("g", {key: d.day, className: "ud-col" + (hover === i ? " on" : ""), onMouseEnter: () => setHover(i), onMouseLeave: () => setHover(null)},
          h("rect", {className: "ud-hit", x: x - gap / 2, y: 0, width: bw + gap, height: H}),
          path && h("path", {className: "ud-bar", d: path}));
      }),
      [0, 14, daily.length - 1].map(i => h("text", {key: i, className: "ud-lbl", x: i * (bw + gap) + bw / 2, y: H + 14, textAnchor: i === 0 ? "start" : i === daily.length - 1 ? "end" : "middle"}, label(daily[i])))),
    tip && h("div", {className: "ud-tip", style: {left: `${((hover + 0.5) / daily.length) * 100}%`, top: `${(y(tip.tokens) / (H + 18)) * 100}%`}},
      `${label(tip)} · ${fmt(tip.tokens)} tokens · ${tip.calls} call${tip.calls === 1 ? "" : "s"} · ${formatCost(tip.cost)}`));
}

export function UsageDashboard({compact = false}) {
  const [, tick] = React.useState(0);
  React.useEffect(() => {
    ensureStyle();
    const on = () => tick(t => t + 1);
    window.addEventListener(USAGE_EVENT, on);
    return () => window.removeEventListener(USAGE_EVENT, on);
  }, []);
  ensureStyle();
  const overrides = getSetting(PRICE_OVERRIDES_KEY, {}) || {};
  const r = usageReport(savedTotalsRaw(), {overrides, lean: aiLean()});
  const costText = range => (range.unpriced && !range.cost ? "no price" : formatCost(range.cost) + (range.unpriced ? " +" : ""));
  if (!r.d90.calls && !r.all.calls) return h("div", {className: "ud"}, h("div", {className: "ud-empty"}, "No AI requests yet. Use any ✨ feature and your totals appear here."));
  return h("div", {className: "ud"},
    h("div", {className: "ud-tiles"},
      [["Today", r.today], ["Last 7 days", r.d7], ["Last 30 days", r.d30]].map(([l, x]) => h("div", {key: l, className: "ud-tile"},
        h("small", null, l), h("b", null, short(x.tokens)), h("span", null, `${calls(x.calls)} · ${costText(x)}`))),
      h("div", {className: "ud-tile"}, h("small", null, "All time"), h("b", null, short(r.all.tokens)), h("span", null, calls(r.all.calls))),
      h("div", {className: "ud-tile"}, h("small", null, "Per request"), h("b", null, short(r.avgPerCall)), h("span", null, `avg · ${pct(r.cacheShare)} of input cached`))),
    h("div", null, h("p", {className: "ud-h"}, "Tokens per day"), h(DailyChart, {daily: r.daily})),
    r.tips.length > 0 && h("div", null, h("p", {className: "ud-h"}, "Ways to save"), h("ul", {className: "ud-tips"}, r.tips.map(t => h("li", {key: t.id}, t.text)))),
    r.byFeature.length > 0 && h("div", null, h("p", {className: "ud-h"}, "Where the tokens go (30 days)"),
      h("ul", {className: "ud-list"}, r.byFeature.slice(0, compact ? 5 : 8).map(f => h("li", {key: f.feature, className: "ud-row"},
        h("span", null, f.feature),
        h("div", {className: "ud-track", title: pct(f.share)}, h("div", {className: "ud-fill", style: {width: pct(f.share)}})),
        h("span", {className: "ud-num"}, `${short(f.tokens)} · ${pct(f.share)} · ${short(f.avg)}/call`))))),
    !compact && r.byModel.length > 0 && h("div", null, h("p", {className: "ud-h"}, "By model (30 days)"),
      h("table", {className: "ud-table"},
        h("thead", null, h("tr", null, h("th", null, "Model"), h("th", {className: "n"}, "Calls"), h("th", {className: "n"}, "Input"), h("th", {className: "n"}, "Cached"), h("th", {className: "n"}, "Output"), h("th", {className: "n"}, "Est. cost"))),
        h("tbody", null, r.byModel.map(m => h("tr", {key: m.provider + m.model},
          h("td", null, `${m.model} `, h("span", {className: "ud-note"}, m.provider)), h("td", {className: "n"}, fmt(m.calls)),
          h("td", {className: "n"}, short(m.input)), h("td", {className: "n"}, short(m.cached)), h("td", {className: "n"}, short(m.output)),
          h("td", {className: "n"}, /^Free/.test(m.provider) ? "free" : m.priced ? formatCost(m.cost) : "no price")))))),
    h("details", null, h("summary", {className: "ud-note"}, "Daily numbers as a table"),
      h("table", {className: "ud-table"}, h("thead", null, h("tr", null, h("th", null, "Day"), h("th", {className: "n"}, "Calls"), h("th", {className: "n"}, "Tokens"), h("th", {className: "n"}, "Est. cost"))),
        h("tbody", null, r.daily.filter(d => d.calls).reverse().map(d => h("tr", {key: d.day}, h("td", null, d.day), h("td", {className: "n"}, d.calls), h("td", {className: "n"}, fmt(d.tokens)), h("td", {className: "n"}, formatCost(d.cost))))))),
    h("div", {className: "ud-note"}, `Costs are estimates from each provider's list prices (checked ${PRICES_CHECKED}); your bill can differ (discounts, taxes, long-prompt rates). Day-by-day numbers cover the last 90 days. Only numbers are saved, never what was sent.`));
}
