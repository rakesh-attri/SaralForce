// The event stream outlives the Events tab, so it goes on while another tool
// is open. It ends with Stop, or when the panel closes.
import {sfConn} from "../../inspector.js";
import {NEW_ONLY, watchChannels} from "../../core/bayeux.js";
import {toRow} from "../../core/event-list.js";
import {streamPost} from "../shared/events-api.js";

const KEEP = 2000; // rows; the oldest go first
let state = {status: "off", why: "", channels: [], rows: [], notices: [], dropped: 0, places: {}};
let watcher = null;
let seq = 0;
const subs = new Set();
const set = p => { state = {...state, ...p}; subs.forEach(f => f()); };

export function useEvents() {
  const [, force] = React.useReducer(x => x + 1, 0);
  React.useEffect(() => { subs.add(force); force(); return () => { subs.delete(force); }; }, []);
  return state;
}

// places: {channel: replay Id to start after}
export function startWatching(places) {
  stopWatching();
  const mine = {};
  const now = f => (...a) => { if (watcher === mine) f(...a); };
  watcher = mine;
  set({status: "connecting", why: "", channels: Object.keys(places), notices: [], places});
  mine.client = watchChannels({
    post: streamPost, channels: places, renew: () => sfConn.renewSession(),
    onEvent: now(e => {
      const rows = [toRow(e, ++seq, Date.now()), ...state.rows];
      set({rows: rows.slice(0, KEEP), dropped: state.dropped + Math.max(0, rows.length - KEEP)});
    }),
    onState: now((status, why) => {
      if (status === "off") { set({places: mine.client ? mine.client.places() : places}); watcher = null; }
      set({status, why});
    }),
    onNotice: now(text => set({notices: [...state.notices, text].slice(-5)}))
  });
}

// Keeps its place: resume() brings what was sent meanwhile.
export function stopWatching() {
  const w = watcher;
  if (!w) return;
  w.client.stop();
}
export const resume = () => startWatching(state.places);
// Resuming only fills the gap when an event was seen before.
export const canFillGap = () => state.channels.length > 0 && Object.values(state.places).every(p => p !== NEW_ONLY);
export const clearRows = () => set({rows: [], dropped: 0, notices: []});

if (typeof window !== "undefined") window.addEventListener("pagehide", stopWatching);
