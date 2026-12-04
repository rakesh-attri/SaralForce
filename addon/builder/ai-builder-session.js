// AI Builder: bringing a saved conversation back (pure, unit-tested). The
// UI keeps it in memory and in localStorage; this turns what was saved into
// a conversation that can carry on.

// What was there before, with work that was cut off marked so it can be retried.
export function restoreSession(saved) {
  if (!saved || !saved.session) return {session: null, input: (saved && saved.input) || ""};
  const s = saved.session;
  const cut = s.turns.filter(t => t.routing);
  const turns = s.turns.filter(t => !t.routing);
  const input = (saved.input || "") || (cut[0] ? cut[0].request : "");
  if (!turns.length) return {session: null, input};
  const plan = s.plan.filter(st => turns.some(t => t.id === st.turnId)).map(st =>
    st.status === "loading" ? {...st, status: "error", error: "This step stopped when you left. Try again to continue."}
      : st.status === "creating" ? {...st, status: "error", error: "You left while it was being created: check Salesforce before trying again."}
        : st.preview && st.preview.loading ? {...st, preview: null} : st);
  return {session: {...s, turns, plan}, input};
}
