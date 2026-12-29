// Shared by the player pages and the runner page.
// Messages go through Supabase, and also directly between tabs in the same browser
// (so the game can still be tested or run with no internet).
const SUPABASE_URL = "https://xmvowgpzifkcgogsntze.supabase.co";
const SUPABASE_KEY = "sb_publishable_upWbRwWvKd-_I4YF1jU--A_2qkSHBed"; // public key, safe to publish
const ROOM = new URLSearchParams(location.search).get("room") || "nye-game";

// onRepeat(id) is called when an already handled message arrives again.
function connectRoom(onMessage, onStatus, onRepeat = () => {}) {
  const seen = new Set();
  const receive = m => {
    if (!m || !m.id) return;
    if (seen.has(m.id)) return onRepeat(m.id);
    seen.add(m.id);
    onMessage(m.type, m.data || {}, m.id);
  };

  let local = null;
  try {
    local = new BroadcastChannel(ROOM);
    local.onmessage = e => receive(e.data);
  } catch {}

  let client = null, channel = null, joined = false, attempt = 0, retry = null;
  try { client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } }); } catch {}

  function join() {
    if (!client) return onStatus(false);
    clearTimeout(retry);
    const mine = ++attempt;
    if (channel) client.removeChannel(channel);
    channel = client.channel(ROOM);
    channel
      .on("broadcast", { event: "msg" }, ({ payload }) => receive(payload))
      .subscribe(status => {
        if (mine !== attempt) return; // an older connection closing
        joined = status === "SUBSCRIBED";
        onStatus(joined);
        if (!joined) retry = setTimeout(join, 3000);
      });
  }
  join();
  addEventListener("online", join);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !joined) join(); // phone was unlocked
  });

  return function send(type, data = {}, id = Math.random().toString(36).slice(2) + Date.now()) {
    const m = { id, type, data };
    seen.add(m.id);
    if (local) local.postMessage(m);
    if (joined) channel.send({ type: "broadcast", event: "msg", payload: m });
    return m.id;
  };
}
