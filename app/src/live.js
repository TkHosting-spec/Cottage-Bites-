// Live counts for the tab bar and the bell: unread private messages and new activity.
// Polls quietly while the app is open and visible; nothing runs when signed out.
import { useEffect, useState } from 'preact/hooks';
import { getSession, inbox, activity } from './api.js';
import { readAt } from './kit.jsx';

let state = { threads: null, items: null, at: 0 }, timer = 0, running = false;
const subs = new Set();
const emit = () => subs.forEach(f => f(state));

export async function refreshLive() {
  if (!getSession() || (typeof document !== 'undefined' && document.hidden)) return;
  try {
    const [a, b] = await Promise.all([inbox(), activity()]);
    state = { threads: a.threads, league: a.league, items: b.items, at: Date.now() }; emit();
  } catch {}
}
function start() {
  if (running) return; running = true;
  refreshLive(); timer = setInterval(refreshLive, 45000);
  addEventListener('visibilitychange', () => { if (!document.hidden) refreshLive(); });
  addEventListener('proof-read', emit);
}
export const unreadMessages = s => (s.threads || []).filter(t => !t.lastMine && t.ts > readAt(t.room)).length;
export const newActivity = s => (s.items || []).filter(x => x.ts > readAt('activity')).length;

export function useLive() {
  const [s, setS] = useState(state);
  useEffect(() => { start(); subs.add(setS); setS(state); return () => subs.delete(setS); }, []);
  return s;
}
export const setLiveThreads = f => { state = { ...state, threads: f(state.threads || []) }; emit(); };

// installed app icon badge: unread messages + new activity (supported on installed PWAs)
export function syncAppBadge(n) { try { if ('setAppBadge' in navigator) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch {} }
