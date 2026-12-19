import { track, reportError } from './telemetry.js';
// App infrastructure shared by every screen: skeleton loaders, load/error states, an error boundary,
// the offline banner, saved drafts and remembered navigation, optimistic updates with rollback, and read markers.
import { Component } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon, Sheet, toast } from './ui.jsx';
import { errText, useHealth, pingServer } from './api.js';

// ---------- safe storage (private windows and full disks throw)
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const put = (k, v) => { try { v === undefined ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ---------- skeleton loaders: placeholders shaped like the content that is coming
export const Skel = ({ w = '100%', h = 12, r = 6, style }) => <span class="skel" style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
export const SkelRow = ({ avatar = true }) => <div class="skel-row" aria-hidden="true">
  {avatar && <Skel w={38} h={38} r={19} />}
  <span class="skel-tx"><Skel w="46%" h={12} /><Skel w="72%" h={10} /></span>
</div>;
export const SkelList = ({ n = 4, avatar = true, label = 'Loading' }) => <div class="card flush skel-card" role="status" aria-label={label}>
  {Array.from({ length: n }, () => <SkelRow avatar={avatar} />)}
</div>;
export const SkelCard = ({ lines = 3, h, label = 'Loading' }) => <div class="card skel-card" role="status" aria-label={label} style={h ? { minHeight: h } : null}>
  <Skel w="34%" h={11} /><div style={{ height: 14 }} />
  {Array.from({ length: lines }, (_, i) => <Skel w={i === lines - 1 ? '58%' : '100%'} h={11} style={{ marginTop: i ? 10 : 0 }} />)}
</div>;
export const SkelPosts = ({ n = 3 }) => <div class="card flush skel-card" role="status" aria-label="Loading posts">
  {Array.from({ length: n }, () => <div class="post"><SkelRow /><Skel h={54} r={12} style={{ marginTop: 12 }} /></div>)}
</div>;

// ---------- error state with a way out
export function ErrorState({ error, onRetry, compact }) {
  const offline = error && error.code === 'offline';
  return <div class={'card errstate' + (compact ? ' compact' : '')} role="alert">
    <span class="es-ic"><Icon n={offline ? 'globe' : 'x'} size={20} /></span>
    <span class="tx"><b>{offline ? 'You’re offline' : 'Couldn’t load this'}</b><small>{offline ? 'Connect to the internet and try again. Everything on this phone still works.' : errText(error)}</small></span>
    {onRetry && <button class="btn sm secondary" onClick={onRetry}>Try again</button>}
  </div>;
}

// ---------- data loading: cached per key (instant on revisit), refreshed in the background, standard states
const cache = new Map();
export function useLoad(key, fn, deps = []) {
  const [st, setSt] = useState(() => ({ data: cache.get(key), error: null, loading: !cache.has(key) }));
  const alive = useRef(true), seq = useRef(0);
  const run = async () => {
    const n = ++seq.current;
    setSt(o => ({ ...o, loading: o.data === undefined, error: null }));
    try { const d = await fn(); if (!alive.current || n !== seq.current) return; cache.set(key, d); setSt({ data: d, error: null, loading: false }); }
    catch (e) { if (!alive.current || n !== seq.current) return; setSt(o => ({ ...o, error: e, loading: false })); }
  };
  useEffect(() => { alive.current = true; if (key) run(); return () => { alive.current = false; }; }, [key, ...deps]);
  const setData = f => setSt(o => { const d = typeof f === 'function' ? f(o.data) : f; cache.set(key, d); return { ...o, data: d }; });
  return { ...st, reload: run, setData };
}
export const dropCache = prefix => { for (const k of [...cache.keys()]) if (k.startsWith(prefix)) cache.delete(k); };

// ---------- optimistic updates: change the screen now, undo it if the server says no
export async function optimistic(apply, request, rollback, { error = true } = {}) {
  apply();
  try { return await request(); }
  catch (e) { rollback(e); if (error) toast(errText(e)); throw e; }
}

// ---------- drafts: unfinished text survives leaving the screen, closing the app or losing signal
export function useDraft(key, initial = '') {
  const k = 'proof.draft.' + key;
  const [v, setV] = useState(() => get(k, initial));
  const t = useRef(0);
  const set = x => { setV(x); clearTimeout(t.current); t.current = setTimeout(() => put(k, x ? x : undefined), 250); };
  const clear = () => { clearTimeout(t.current); setV(initial); put(k, undefined); };
  return [v, set, clear];
}

// ---------- remembered navigation: which segment/tab you were on inside a screen
export function useRemember(key, initial) {
  const k = 'proof.nav.' + key;
  const [v, setV] = useState(() => get(k, initial));
  return [v, x => { setV(x); put(k, x); }];
}

// ---------- read markers for conversations and the activity bell
export const readAt = room => get('proof.read', {})[room] || 0;
export const markRead = (room, ts = Date.now()) => { const r = get('proof.read', {}); r[room] = Math.max(r[room] || 0, ts); put('proof.read', r); dispatchEvent(new Event('proof-read')); };
export function useReadTick() { const [, b] = useState(0); useEffect(() => { const f = () => b(x => x + 1); addEventListener('proof-read', f); return () => removeEventListener('proof-read', f); }, []); }

// ---------- connection status
export function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
  useEffect(() => { const a = () => setOn(true), b = () => setOn(false); addEventListener('online', a); addEventListener('offline', b); return () => { removeEventListener('online', a); removeEventListener('offline', b); }; }, []);
  return on;
}
// Instead of "Oops, something went wrong": a calm strip that opens a status sheet saying the data is safe,
// what still works, what is limited, and when we check again. It rechecks by itself so nobody has to keep refreshing.
const WORKS = ['Your daily actions and checking them off', 'Goals, roadmap and stepping stones', 'Lessons, streak and progress', 'Your mentor’s built-in guidance'];
const LIMITED = ['Community feed, leagues and people', 'Messages and requests', 'Full AI mentor replies', 'Backup and sync to your account'];
const EVERY = 15;
export function NetBanner() {
  const on = useOnline(), h = useHealth(), bad = !on || h.down;
  const [back, setBack] = useState(false), [open, setOpen] = useState(false), [left, setLeft] = useState(EVERY), [busy, setBusy] = useState(false);
  const was = useRef(bad);
  useEffect(() => {
    if (!bad && was.current) { setBack(true); setOpen(false); const t = setTimeout(() => setBack(false), 2600); was.current = bad; return () => clearTimeout(t); }
    was.current = bad;
  }, [bad]);
  const check = async () => { if (busy) return; setBusy(true); if (navigator.onLine !== false) await pingServer(); setBusy(false); setLeft(EVERY); };
  useEffect(() => {
    if (!bad) return;
    setLeft(EVERY);
    const t = setInterval(() => setLeft(n => { if (n <= 1) { check(); return EVERY; } return n - 1; }), 1000);
    return () => clearInterval(t);
  }, [bad]);
  if (!bad && !back) return null;
  if (!bad) return <div class="netbar ok" role="status"><Icon n="check" size={15} />Back online. Syncing your changes.</div>;
  const title = on ? 'Proof is having trouble' : 'You’re offline';
  return <>
    <button class="netbar" onClick={() => setOpen(true)} aria-haspopup="dialog">
      <span class="nb-dot" aria-hidden="true" />{title}<span class="nb-sub">· Your work is safe</span><span class="nb-more">Details</span>
    </button>
    <Sheet open={open} onClose={() => setOpen(false)} title={on ? 'Server status' : 'Connection status'}>
      <div class="status">
        <div class="st-head"><span class="st-ring"><Icon n={on ? 'shield' : 'globe'} size={22} /></span>
          <div><b>{on ? 'Our servers are having issues' : 'This phone is offline'}</b>
            <p>{on ? 'It’s on our side, not yours. We’re checking again automatically.' : 'Proof keeps working. Everything syncs when you’re back online.'}</p></div></div>
        <div class="st-card">
          <div class="st-row"><Icon n="shield" size={17} /><div><b>Your data is safe</b><p>Everything you do is saved on this phone first.</p></div></div>
          <div class="st-row"><Icon n="check" size={17} /><div><b>Automatic sync</b><p>Your changes sync by themselves when the connection returns.</p></div></div>
        </div>
        <p class="st-lab">What still works</p>
        <ul class="st-list ok">{WORKS.map(t => <li key={t}><Icon n="check" size={15} />{t}</li>)}</ul>
        <p class="st-lab">Temporarily limited</p>
        <ul class="st-list lim">{LIMITED.map(t => <li key={t}><span class="st-warn" aria-hidden="true">!</span>{t}</li>)}</ul>
        <div class="st-foot"><span aria-live="polite">{busy ? 'Checking…' : `Rechecking in ${left}s`}</span>
          <button class="btn xs secondary" onClick={check} disabled={busy}>Check now</button></div>
      </div>
    </Sheet>
  </>;
}

// ---------- error boundary: one broken screen never takes down the app
export class Boundary extends Component {
  constructor() { super(); this.state = { err: null }; }
  componentDidCatch(err) { console.error('[proof] screen error', err); track('screen_error'); reportError(err && err.message, 'screen:' + location.hash.split('?')[0]); this.setState({ err }); }
  render() {
    if (!this.state.err) return this.props.children;
    return <div class="page"><div class="card errstate big" role="alert">
      <span class="es-ic"><Icon n="x" size={22} /></span>
      <span class="tx"><b>Something went wrong on this screen</b><small>Your data is safe. It’s saved on this phone{this.props.signedIn ? ' and in your account' : ''}.</small></span>
      <div class="btns" style={{ width: '100%' }}>
        <button class="btn secondary" onClick={() => { this.setState({ err: null }); location.hash = '#/home'; }}>Go home</button>
        <button class="btn primary" onClick={() => this.setState({ err: null })}>Try again</button>
      </div>
    </div></div>;
  }
}

// ---------- relative time, used across lists
export const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : m < 10080 ? `${Math.floor(m / 1440)}d` : new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
