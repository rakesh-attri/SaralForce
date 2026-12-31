// Command palette: Ctrl+K (or ⌘K, or the 🔍 button) jumps to any tool, object,
// record or Setup page. What fits is decided in core/palette.js; `onGo(go)`
// does the jump.
import {sf} from "../inspector.js";
import {recordSearch, searchPalette, searchResultEntries, toolEntries} from "../core/palette.js";
import {isSfId} from "../core/sf-id.js";
import {ffGetObjects} from "../inspector/shared/describe.js";
import {ffLoadJson, ffSaveJson} from "../inspector/shared/session-state.js";

const h = React.createElement;
const RECENT_KEY = "ff_palette_recent"; // tools, objects and Setup pages; never records
const OPEN_EVENT = "sfoc-open-palette";
const SEARCH_DELAY = 300;
const isMac = /Mac|iPhone|iPad/.test((globalThis.navigator && navigator.platform) || "");
export const PALETTE_KEYS = isMac ? "⌘K" : "Ctrl+K";
export const openPalette = () => window.dispatchEvent(new Event(OPEN_EVENT));

export function CommandPalette({tabs, onGo}) {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const onKey = e => {
      if (!(isMac ? e.metaKey : e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "k") return;
      e.preventDefault(); // the browser's own Ctrl+K goes to the address bar
      setOpen(o => !o);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener(OPEN_EVENT, onOpen); };
  }, []);
  return open ? h(Palette, {tabs, onGo, onClose: () => setOpen(false)}) : null;
}

function Palette({tabs, onGo, onClose}) {
  const [query, setQuery] = React.useState("");
  const [objects, setObjects] = React.useState([]);
  const [found, setFound] = React.useState({query: "", entries: [], busy: false});
  const [at, setAt] = React.useState(0);
  const recent = React.useMemo(() => ffLoadJson(RECENT_KEY, []), []);
  const tools = React.useMemo(() => toolEntries(tabs), [tabs]);
  const inputRef = React.useRef(null);
  const listRef = React.useRef(null);

  // Focus in, and back to where it was afterwards.
  React.useEffect(() => {
    const before = document.activeElement;
    if (inputRef.current) inputRef.current.focus();
    return () => { if (before && typeof before.focus === "function" && document.contains(before)) before.focus(); };
  }, []);
  React.useEffect(() => {
    let stale = false;
    ffGetObjects().then(list => { if (!stale) setObjects(list); }).catch(() => {});
    return () => { stale = true; };
  }, []);

  // Records by name, once typing pauses.
  const text = query.trim();
  React.useEffect(() => {
    const sosl = isSfId(text) ? "" : recordSearch(text, objects.map(o => o.name), ffLoadJson("ff_recent_objects", []));
    if (!sosl) { setFound({query: text, entries: [], busy: false}); return undefined; }
    const stop = new AbortController();
    setFound(f => ({...f, busy: true}));
    const timer = setTimeout(() => {
      sf.search(sosl, {signal: stop.signal})
        .then(res => { if (!stop.signal.aborted) setFound({query: text, entries: searchResultEntries(res), busy: false}); })
        // No search is not worth an error here: tools, objects and Setup still work.
        .catch(() => { if (!stop.signal.aborted) setFound({query: text, entries: [], busy: false}); });
    }, SEARCH_DELAY);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [text, objects]);

  const entries = React.useMemo(() => searchPalette(text, {tools, objects, recent, found: found.query === text ? found.entries : []}),
    [text, tools, objects, recent, found]);
  React.useEffect(() => { setAt(0); }, [text]);
  const active = Math.min(at, Math.max(0, entries.length - 1));
  React.useEffect(() => {
    const el = listRef.current && listRef.current.querySelector("[aria-selected=true]");
    if (el) el.scrollIntoView({block: "nearest"});
  }, [active, entries]);

  const pick = (entry, allFields) => {
    if (!entry) return;
    if (!entry.transient) ffSaveJson(RECENT_KEY, [entry.id, ...recent.filter(id => id !== entry.id)].slice(0, 12));
    onClose();
    onGo(allFields && entry.inspect ? entry.inspect : entry.go);
  };

  const onKeyDown = e => {
    const move = {ArrowDown: 1, ArrowUp: -1}[e.key];
    if (move) { e.preventDefault(); if (entries.length) setAt((active + move + entries.length) % entries.length); }
    else if (e.key === "Enter") { e.preventDefault(); pick(entries[active], e.shiftKey); }
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onClose(); }
    else if (e.key === "Tab") e.preventDefault(); // the list is reached with the arrow keys
  };

  return h("div", {className: "cmdk-overlay", onMouseDown: e => { if (e.target === e.currentTarget) onClose(); }},
    h("div", {className: "cmdk", role: "dialog", "aria-modal": "true", "aria-label": "Jump to anything"},
      h("input", {
        ref: inputRef, className: "cmdk-input", value: query, spellCheck: false, autoComplete: "off",
        placeholder: "Jump to a tool, object, record, Id or Setup page…",
        role: "combobox", "aria-expanded": true, "aria-controls": "cmdk-list", "aria-autocomplete": "list",
        "aria-activedescendant": entries.length ? "cmdk-" + active : undefined,
        onChange: e => setQuery(e.target.value), onKeyDown
      }),
      h("div", {className: "cmdk-list", id: "cmdk-list", role: "listbox", ref: listRef, "aria-label": "Results"},
        entries.map((e, i) => [
          (i === 0 || entries[i - 1].group !== e.group) && h("div", {key: "g" + i, className: "cmdk-group", role: "presentation"}, e.group),
          h("div", {
            key: e.group + e.id, id: "cmdk-" + i, role: "option", "aria-selected": i === active, className: "cmdk-item" + (i === active ? " on" : ""),
            onMouseMove: () => { if (i !== active) setAt(i); }, onClick: ev => pick(e, ev.shiftKey)
          },
            h("span", {className: "cmdk-ico", "aria-hidden": "true"}, e.icon),
            h("span", {className: "cmdk-label"}, e.label),
            e.sub && h("span", {className: "cmdk-sub"}, e.sub))
        ]),
        !entries.length && h("div", {className: "cmdk-empty"}, found.busy ? "Searching…" : "Nothing found.")),
      h("div", {className: "cmdk-foot", role: "status"},
        found.busy ? "Searching records…" : "↑↓ choose · Enter open · Shift+Enter on a record: all its fields · Esc close")));
}
