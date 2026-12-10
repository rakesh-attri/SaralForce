// "What can SaralForce do?" — the feature gallery, its own page of Settings
// ("Explore features"). Not a step-by-step tour: pick who you are, search for
// what you want to do, open any feature for a screenshot where each "how to"
// step lights up the control it talks about, and jump straight to it in your
// org. Explored features get a ✓.
import {FEATURES, PERSONAS, CHAPTERS, TAB_LABELS, searchFeatures, forPersona} from "../showcase/features.js";
import {SHOT_SPOTS} from "../showcase/shots.js";
import {getSetting, setSetting} from "../core/storage.js";

const h = React.createElement;
export const SHOWCASE_KEY = "sfoc_showcase";
export const FEATURE_COUNT = FEATURES.length;
const IDEAS = ["compare two profiles", "find unused fields", "deploy to production", "why did my flow fail",
  "export data to Excel", "who has Modify All Data", "log in as a user", "AI cost"];
const reduceMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

function loadState() {
  const s = getSetting(SHOWCASE_KEY, null) || {};
  return {...s, persona: s.persona || "all", seen: s.seen && typeof s.seen === "object" ? s.seen : {}};
}

function Ring({done, total}) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const share = total ? done / total : 0;
  return h("div", {className: "sc-ring", role: "img", "aria-label": `${done} of ${total} features explored`},
    h("svg", {viewBox: "0 0 56 56", width: 56, height: 56},
      h("circle", {cx: 28, cy: 28, r, className: "sc-ring-bg"}),
      h("circle", {cx: 28, cy: 28, r, className: "sc-ring-fg", strokeDasharray: `${c * share} ${c}`, transform: "rotate(-90 28 28)"})),
    h("div", {className: "sc-ring-t"}, h("b", null, done), h("span", null, `of ${total}`)));
}

function Tile({f, seen, onOpen}) {
  return h("button", {className: "sc-tile" + (seen ? " seen" : ""), onClick: () => onOpen(f.id), "aria-label": `${f.title}: ${f.promise}${seen ? " (explored)" : ""}`},
    h("div", {className: "sc-thumb"},
      h("img", {src: `showcase/img/${f.id}.webp`, alt: "", loading: "lazy", decoding: "async"}),
      f.ai && h("span", {className: "sc-ai", title: "Uses AI (optional)"}, "✨"),
      seen && h("span", {className: "sc-seen", "aria-hidden": "true"}, "✓")),
    h("div", {className: "sc-tile-b"},
      h("b", null, f.title),
      h("span", null, f.promise)));
}

function tryUrl(f, host) {
  if (!host || f.tab === "settings") return null;
  const q = `host=${encodeURIComponent(host)}`;
  if (f.tab === "builder" || f.tab === "flows") return `object-creator.html?${q}&view=builder${f.id === "ai-builder" ? "&builderTab=ai" : f.tab === "flows" ? "&builderTab=flows" : ""}`;
  return `object-creator.html?${q}&view=inspector&openTab=${encodeURIComponent(f.tab)}`;
}

// A spot is [x, y, w, h] in % of the picture (older files: [x, y]).
const box = s => (s && s.length >= 4 ? s : s ? [s[0] - 1.5, s[1] - 2, 3, 4] : null);

function Spotlight({f, list, host, onNav, onClose, onShowSetting}) {
  const spots = (SHOT_SPOTS[f.id] || []).map(box);
  const [active, setActive] = React.useState(0);
  const [paused, setPaused] = React.useState(reduceMotion());
  const closeRef = React.useRef(null);
  const i = Math.max(0, list.findIndex(x => x.id === f.id));
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  React.useEffect(() => { setActive(0); }, [f.id]);
  // The steps light up one after another until you point at one.
  React.useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setActive(a => (a + 1) % f.steps.length), 2600);
    return () => clearInterval(t);
  }, [paused, f.id, f.steps.length]);
  // Keys use the latest handlers; focus moves in once and goes back on close.
  const keys = React.useRef(null);
  keys.current = e => {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowRight") onNav(next.id);
    else if (e.key === "ArrowLeft") onNav(prev.id);
  };
  React.useEffect(() => {
    const prevFocus = document.activeElement;
    if (closeRef.current) closeRef.current.focus();
    const key = e => keys.current(e);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
  }, []);
  const point = n => { setPaused(true); setActive(n); };
  const url = tryUrl(f, host);
  const where = f.tab === "builder" ? "the AI Object Builder" : TAB_LABELS[f.tab] ? `the ${TAB_LABELS[f.tab]} tab` : "this page";
  const settingTarget = f.steps.map(s => s.at).find(a => a && /^[#.[]/.test(a));
  const chapter = CHAPTERS.find(c => c.id === f.chapter);
  const hl = spots[active];
  return h("div", {className: "sc-modal", onClick: e => { if (e.target === e.currentTarget) onClose(); }},
    h("div", {className: "sc-spot", role: "dialog", "aria-modal": "true", "aria-labelledby": "sc-spot-h"},
      h("div", {className: "sc-shot"},
        h("img", {src: `showcase/img/${f.id}.webp`, alt: `${f.title} in SaralForce`}),
        // The lit step: a box around its control, the rest of the picture dimmed.
        hl && h("div", {className: "sc-hl", style: {left: `${hl[0]}%`, top: `${hl[1]}%`, width: `${hl[2]}%`, height: `${hl[3]}%`}}),
        f.steps.map((s, n) => spots[n] && h("button", {
          key: n, className: "sc-dot" + (active === n ? " on" : ""), style: {left: `${spots[n][0]}%`, top: `${spots[n][1]}%`},
          onMouseEnter: () => point(n), onFocus: () => point(n), onClick: () => point(n), "aria-label": `Step ${n + 1}: ${s.t}`
        }, n + 1))),
      h("div", {className: "sc-side"},
        h("div", {className: "sc-side-top"},
          h("span", {className: "sc-chap"}, chapter ? chapter.label : ""),
          h("button", {ref: closeRef, className: "sc-x", onClick: onClose, "aria-label": "Close"}, "×")),
        h("h3", {id: "sc-spot-h"}, f.ai ? `${f.title} ✨` : f.title),
        h("p", {className: "sc-promise"}, f.promise),
        h("ol", {className: "sc-steps"}, f.steps.map((s, n) => h("li", {
          key: n, className: active === n ? "on" : "", onMouseEnter: () => point(n), onClick: () => point(n)
        }, h("span", {className: "sc-n"}, n + 1), h("span", null, s.t)))),
        f.ai && h("p", {className: "sc-note"}, "✨ needs an AI provider (Settings — Free (test) needs no key). Everything else works with just your Salesforce login."),
        h("div", {className: "sc-actions"},
          url ? h("a", {className: "opt-btn opt-btn-primary", href: url, target: "_blank", rel: "noopener"}, "Try it in your org ↗")
            : f.tab === "settings" && settingTarget && onShowSetting
              ? h("button", {className: "opt-btn opt-btn-primary", onClick: () => { onClose(); onShowSetting(settingTarget); }}, "Show me in Settings")
              : null,
          !url && f.tab !== "settings" && h("p", {className: "sc-how"},
            `Open any Salesforce page, click the SaralForce button (or press Ctrl+Shift+S), then open ${where}.`)),
        h("div", {className: "sc-nav"},
          h("button", {className: "sc-navb", onClick: () => onNav(prev.id)}, "← ", prev.title),
          h("span", {className: "sc-count"}, `${i + 1} / ${list.length}`),
          h("button", {className: "sc-navb", onClick: () => onNav(next.id)}, next.title, " →")))));
}

export function Showcase({host, onSetupAi, onShowSetting}) {
  const [st, setSt] = React.useState(loadState);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(null);
  const save = patch => setSt(s => {
    const n = {...s, ...(typeof patch === "function" ? patch(s) : patch)};
    setSetting(SHOWCASE_KEY, n);
    return n;
  });
  const total = FEATURES.length;
  const seenCount = FEATURES.filter(f => st.seen[f.id]).length;
  const openFeature = id => {
    setOpen(id);
    save(s => (s.seen[id] ? {} : {seen: {...s.seen, [id]: 1}}));
  };
  const list = query.trim() ? searchFeatures(query, forPersona(st.persona)) : forPersona(st.persona);
  const current = open && FEATURES.find(f => f.id === open);
  const done = seenCount === total;

  return h("section", {className: "sc", id: "features", "aria-label": "What can SaralForce do?"},
    h("div", {className: "sc-head"},
      h("div", {className: "sc-controls"},
        h("div", {className: "sc-personas", role: "radiogroup", "aria-label": "Show features for"},
          h("span", {className: "sc-lbl"}, "I'm"),
          PERSONAS.map(p => h("button", {
            key: p.id, role: "radio", "aria-checked": st.persona === p.id, className: "sc-chip" + (st.persona === p.id ? " on" : ""),
            onClick: () => save({persona: p.id})
          }, h("span", {"aria-hidden": "true"}, p.icon), " ", p.id === "all" ? "Show everything" : `a${/^[AEIOU]/.test(p.label) ? "n" : ""} ${p.label.toLowerCase()}`))),
        h("label", {className: "sc-search"},
          h("span", {className: "sc-lbl"}, "I want to…"),
          h("input", {type: "search", value: query, placeholder: "e.g. compare two profiles", onChange: e => setQuery(e.target.value), "aria-label": "I want to… (search features)"})),
        !query && h("div", {className: "sc-ideas"}, IDEAS.map(t => h("button", {key: t, className: "sc-idea", onClick: () => setQuery(t)}, t)))),
      h(Ring, {done: seenCount, total})),
    done && h("div", {className: "sc-done", role: "status"}, "🎉 You've explored every feature. You know SaralForce better than most!"),
    query.trim()
      ? h("div", null,
        h("p", {className: "sc-results", role: "status"}, list.length ? `${list.length} match${list.length === 1 ? "" : "es"} for “${query.trim()}”` : `Nothing matches “${query.trim()}” yet — try other words.`),
        h("div", {className: "sc-grid"}, list.map(f => h(Tile, {key: f.id, f, seen: !!st.seen[f.id], onOpen: openFeature}))))
      : CHAPTERS.map(c => {
        const items = list.filter(f => f.chapter === c.id);
        if (!items.length) return null;
        return h("div", {key: c.id, className: "sc-chapter", "data-chapter": c.id},
          h("h3", null, h("span", {className: "sc-chap-ico", "aria-hidden": "true"}, c.icon), c.label,
            h("span", {className: "sc-chap-n"}, `${items.filter(f => st.seen[f.id]).length} of ${items.length} explored`)),
          h("div", {className: "sc-grid"}, items.map(f => h(Tile, {key: f.id, f, seen: !!st.seen[f.id], onOpen: openFeature}))));
      }),
    h("div", {className: "sc-foot"},
      h("span", null, "Every tool works with just your Salesforce login; ✨ AI helpers are optional."),
      onSetupAi && h("button", {className: "sc-link", onClick: onSetupAi}, "Set up AI in 4 steps →")),
    current && h(Spotlight, {f: current, list: list.length ? list : FEATURES, host, onNav: openFeature, onClose: () => setOpen(null), onShowSetting}));
}
