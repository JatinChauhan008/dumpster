import { useSyncExternalStore } from "react";
import { SITE } from "../subjects.js";

// How many people have the site open right now, from still_here() in supabase-live.sql.
// null until it is known, and whenever it can't be reached.
let live = null;
const listeners = new Set();
const setLive = (n) => { live = n; listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const useLive = () => useSyncExternalStore(subscribe, () => live, () => null);

// Below this the number is left out, as "1 studying now" looks empty.
export const LIVE_FROM = 5;

// A random id for this tab, forgotten when the tab closes. Your local copy sends none, so it isn't counted.
function tabId() {
  if (location.protocol !== "https:") return null;
  try { return sessionStorage.tab ||= crypto.randomUUID(); } catch { return null; }
}

// Asks once a minute while the tab is showing. Returns a function that stops it.
export function startLive() {
  const { url, key } = SITE.upload || {};
  if (!url || !key) return;
  let last = 0, missing = false;
  const ask = async () => {
    if (missing || document.hidden || Date.now() - last < 30000) return;
    last = Date.now();
    try {
      const res = await fetch(`${url}/rest/v1/rpc/still_here`, {
        method: "POST", headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify({ tab: tabId() }),
      });
      missing = res.status === 404; // supabase-live.sql hasn't been run
      const n = res.ok ? await res.json() : null;
      setLive(Number.isInteger(n) ? n : null);
    } catch { setLive(null); }
  };
  ask();
  const timer = setInterval(ask, 60000);
  document.addEventListener("visibilitychange", ask);
  return () => { clearInterval(timer); document.removeEventListener("visibilitychange", ask); };
}
