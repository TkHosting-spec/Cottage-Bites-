import { picOf } from './mentors.js';
import { avatarOf, parsePic } from './avatars.js';
import { useEffect, useRef, useState } from 'preact/hooks';
import { useCount, haptic } from './fx.jsx';
import { createPortal } from 'preact/compat';

export const STAR = 'M12 1 Q13 11 23 12 Q13 13 12 23 Q11 13 1 12 Q11 11 12 1 Z';
// A luminous star: soft halo, fine diffraction rays, a white-hot core fading into the brand blue.
let sid = 0;
export const Star = ({ size = 12, fill = '#397DFF', glow = true }) => {
  const id = useRef(null); if (!id.current) id.current = 'st' + (++sid);
  const g = id.current, lit = glow && size >= 10;
  return <svg class="lstar" width={size} height={size} viewBox="-6 -6 36 36" style={{ overflow: 'visible' }} aria-hidden="true">
    <defs>
      <radialGradient id={g + 'h'}><stop offset="0" stop-color={fill} stop-opacity=".55" /><stop offset=".35" stop-color={fill} stop-opacity=".16" /><stop offset="1" stop-color={fill} stop-opacity="0" /></radialGradient>
      <radialGradient id={g + 'c'}><stop offset="0" stop-color="#fff" /><stop offset=".22" stop-color="#EAF2FF" /><stop offset=".55" stop-color="#8DB5FF" /><stop offset="1" stop-color={fill} /></radialGradient>
      <linearGradient id={g + 'r'} x1="0" x2="1"><stop offset="0" stop-color="#8DB5FF" stop-opacity="0" /><stop offset=".5" stop-color="#fff" stop-opacity=".9" /><stop offset="1" stop-color="#8DB5FF" stop-opacity="0" /></linearGradient>
    </defs>
    {lit && <circle cx="12" cy="12" r="17" fill={`url(#${g}h)`} />}
    {lit && <g opacity=".7"><rect x="-5" y="11.7" width="34" height=".6" fill={`url(#${g}r)`} /><rect x="-5" y="11.7" width="34" height=".6" fill={`url(#${g}r)`} transform="rotate(90 12 12)" /></g>}
    <path d={STAR} fill={`url(#${g}c)`} />
    <circle cx="12" cy="12" r="1.6" fill="#fff" />
  </svg>;
};

const P = {
  wifi: 'M2 8.8a15 15 0 0 1 20 0M5.5 12.4a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18',
  alert: 'M12 3 2 20h20L12 3zM12 10v4M12 17h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  today: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  tools: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  league: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4h-4z',
  chat: 'M4 5h16v11H10l-6 4z',
  you: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z',
  chevR: 'M9 5l7 7-7 7', chevL: 'M15 5l-7 7 7 7',
  plus: 'M12 5v14M5 12h14',
  lock: 'M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  list: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  bill: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  rule: 'M12 3l7 4v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V7zM9 12l2 2 4-4',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  flame: 'M12 3c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z',
  chart: 'M5 20V11M12 20V5M19 20v-7M3 20h18',
  sunrise: 'M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M5 9l1.5 1.5M19 9l-1.5 1.5',
  box: 'M4 8h16v12H4zM3 4h18v4H3zM10 12h4',
  pie: 'M12 3v9h9A9 9 0 1 1 12 3zM15 3.5A9 9 0 0 1 20.5 9H15z',
  spark: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14a6 6 0 0 1 3.5 6',
  down: 'M12 4v11M7 10l5 5 5-5M5 20h14', up: 'M12 16V5M7 10l5-5 5 5M5 20h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  out: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  sync: 'M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  x: 'M6 6l12 12M18 6L6 18',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01',
  send: 'M4 12l16-8-6 16-2.5-6.5z',
  score: 'M4 20V11M10 20V5M16 20v-7M21 20H3',
  mentor: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  social: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  mic: 'M9 4a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  hang: 'M4 15c4-4 12-4 16 0l-2 3-3-1v-2.5c-2-.7-4-.7-6 0V17l-3 1z',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  speaker: 'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6',
  userPlus: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M19 8v6M16 11h6',
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',
  msg: 'M4 5h16v11H9l-5 4z',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  up2: 'M12 19V5M6 11l6-6 6 6',
  dn2: 'M12 5v14M6 13l6 6 6-6',
  cal: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8'
};
export const Icon = ({ n, size = 20, sw = 1.8 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={sw} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;

// ---------- navigation
let navCount = 0;
if (typeof window !== 'undefined') addEventListener('hashchange', () => navCount++);
export const goBack = parent => () => { if (navCount > 0 && history.length > 1) history.back(); else location.hash = '#/' + parent; };

// compact native-style bar for pushed screens: round back button, small title that fades in once the large title scrolls away
export const NavBar = ({ back, title }) => <div class="navbar">
  <button class="nb-back" onClick={goBack(back)} aria-label="Back"><Icon n="chevL" size={22} sw={2.1} /></button>
  <span class="nb-title" aria-hidden="true">{title}</span><span class="nb-end" />
</div>;
export function Top({ title, sub, back, action }) {
  return <>{back && <NavBar back={back} title={title} />}<header class={'top' + (back ? ' sub-page' : '')}>
    <div class="top-row"><div style={{ minWidth: 0 }}><h1 class="title">{title}</h1>{sub && <p class="desc">{sub}</p>}</div>{action}</div>
  </header></>;
}
export const Section = ({ title, action, children, style, id }) => <section class="sec2" style={style} id={id}>
  {(title || action) && <div class="sec-h"><h2>{title}</h2>{action}</div>}{children}</section>;

export function Row({ href, onClick, icon, iconClass = '', lead, title, sub, value, chev, cls = '', disabled, pressed, label }) {
  const inner = <>{lead}{icon && <span class={'ic ' + iconClass}><Icon n={icon} /></span>}
    <span class="tx"><b>{title}</b>{sub && <small>{sub}</small>}</span>
    {value != null && <span class="val">{value}</span>}
    {(chev ?? !!href) && <span class="chev"><Icon n="chevR" size={18} /></span>}</>;
  if (href) return <a class={'li ' + cls} href={href} aria-label={label}>{inner}</a>;
  return <button class={'li ' + cls} onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-label={label}>{inner}</button>;
}
export const Empty = ({ icon, title, text, children, row }) => row
  ? <div class="empty row"><div class="ic"><Icon n={icon} size={20} /></div><span class="tx"><b>{title}</b>{text && <p>{text}</p>}</span>{children}</div>
  : <div class="empty"><div class="ic"><Icon n={icon} size={24} /></div><b>{title}</b>{text && <p>{text}</p>}{children}</div>;

export function Ring({ value, total, size = 84 }) {
  const r = size / 2 - 6, c = 2 * Math.PI * r, f = total ? value / total : 0;
  return <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${value} of ${total} kept`} style={{ flexShrink: 0 }}>
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" stroke-width="7" />
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#397DFF" stroke-width="7" stroke-linecap="round" stroke-dasharray={`${c * f} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dasharray .5s ease', filter: f ? 'drop-shadow(0 0 6px rgba(57,125,255,.6))' : 'none' }} />
    {total > 0 && value === total ? <path d="M30 43l8 8 16-17" transform={`translate(${(size - 84) / 2} ${(size - 84) / 2})`} fill="none" stroke="#E9EEF6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
      : <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="#E9EEF6" font-size="20" font-weight="600">{total ? Math.round(f * 100) + '%' : '–'}</text>}
  </svg>;
}

const TABS = [['home', 'Home', 'home'], ['mentor', 'Mentor', 'spark'], ['challenges', 'Challenges', 'bolt'], ['community', 'Community', 'social']];
export function Nav({ tab, badges = {} }) {
  const i0 = TABS.findIndex(t => t[0] === tab);
  const lamp = useRef(null);
  // move the highlight the moment a tab is touched, before the new page renders
  const press = n => { if (lamp.current) lamp.current.style.setProperty('--i', n); };
  return <nav class="tabbar" aria-label="Main">{i0 >= 0 && <span ref={lamp} class="lamp" style={{ '--i': i0, '--n': TABS.length }} aria-hidden="true" />}{TABS.map(([k, l, i], n) =>
    <a href={'#/' + k} class={tab === k ? 'on' : ''} onPointerDown={() => press(n)} onPointerCancel={() => press(i0)} onClick={e => { if (location.hash.replace(/\?.*/, '') === '#/' + k) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } }} aria-current={tab === k ? 'page' : undefined} aria-label={badges[k] ? `${l}, ${badges[k]} new` : l}>
      <span class="tb-ic"><Icon n={i} size={23} sw={tab === k ? 2.1 : 1.7} />{badges[k] > 0 && <i class="tb-dot">{badges[k] > 9 ? '9+' : badges[k]}</i>}</span>{l}</a>)}</nav>;
}

// Top of every main tab: title on the left; activity bell and your profile on the right, in the same place everywhere.
// unread private messages, set by the app shell so every app bar can show it
let unreadN = 0; const unreadSubs = new Set();
export function setUnreadMsgs(n) { if (n === unreadN) return; unreadN = n; unreadSubs.forEach(f => f(n)); }
function useUnreadMsgs() { const [n, set] = useState(unreadN); useEffect(() => { unreadSubs.add(set); set(unreadN); return () => unreadSubs.delete(set); }, []); return n; }

export function AppBar({ title, kicker, sub, action, bell = 0, name, signedIn, back, noMsg }) {
  const msgs = useUnreadMsgs();
  return <>{back && <NavBar back={back} title={title} />}<header class={'appbar' + (back ? ' sub-page' : '')}>
    <div class="ab-row">
      <div class="ab-t">{kicker && <p class="ab-kicker">{kicker}</p>}<h1 class="title">{title}</h1>{sub && <p class="desc">{sub}</p>}</div>
      <div class="ab-act">{action}
        {signedIn && !noMsg && <a class="icon-btn ab-msg" href="#/messages" aria-label={msgs ? `Messages, ${msgs} unread` : 'Messages'}><Icon n="msg" size={19} />{msgs > 0 && <i class="tb-dot">{msgs > 9 ? '9+' : msgs}</i>}</a>}
        {signedIn && <a class="icon-btn ab-bell" href="#/activity" aria-label={bell ? `Activity, ${bell} new` : 'Activity'}><Icon n="bell" size={19} />{bell > 0 && <i class="tb-dot">{bell > 9 ? '9+' : bell}</i>}</a>}
        <a class="ab-me" href="#/profile" aria-label="Your profile"><Avatar name={name || 'You'} size={36} me /></a>
      </div>
    </div>
  </header></>;
}

export function Sheet({ open, onClose, children, title }) {
  const [out, setOut] = useState(false), sh = useRef(null), drag = useRef(null);
  const close = () => { if (out) return; setOut(true); setTimeout(() => { setOut(false); onClose(); }, 300); };
  useEffect(() => {
    if (!open) return;
    haptic(5);
    const k = e => e.key === 'Escape' && close();
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [open]);
  if (!open) return null;
  const down = e => { if (sh.current.scrollTop > 0) return; drag.current = { y: e.clientY, d: 0 }; sh.current.style.transition = 'none'; };
  const move = e => { const d = drag.current; if (!d) return; d.d = Math.max(0, e.clientY - d.y); sh.current.style.transform = `translateY(${d.d}px)`; };
  const up = () => { const d = drag.current; drag.current = null; if (!d) return; const el = sh.current;
    el.style.transition = 'transform .45s cubic-bezier(.34,1.56,.64,1)';
    if (d.d > 110) { el.style.transform = 'translateY(100%)'; el.style.transition = 'transform .3s ease'; setTimeout(onClose, 260); } else el.style.transform = ''; };
  return createPortal(<>
    <div class={'sheet-bg' + (out ? ' out' : '')} onClick={close} />
    <div ref={sh} class={'sheet' + (out ? ' out' : '')} role="dialog" aria-modal="true" aria-label={title}>
      <div class="grip" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); down(e); }} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      {title && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}><h2 class="sheet-t">{title}</h2><button class="icon-btn" style={{ width: 38, height: 38, borderRadius: 12 }} aria-label="Close" onClick={close}><Icon n="x" size={18} /></button></div>}
      {children}</div>
  </>, document.body);
}

let toastSet;
export function toast(msg) { toastSet && toastSet(msg); }
export function Toaster() {
  const [m, set] = useState(null);
  toastSet = set;
  useEffect(() => { if (!m) return; const t = setTimeout(() => set(null), 2800); return () => clearTimeout(t); }, [m]);
  return m ? <div class="toast" role="status" key={m}><Star size={14} fill="#8DB5FF" /><span>{m}</span></div> : null;
}

// Mentor avatars: archetypes are glowing orbs; Learn-from figures get a monogram tile (never a photo or likeness).
export function Orb({ m, size = 44, live }) {
  const pic = picOf(m);
  if (pic) return <span class="mono pic" style={{ width: size, height: size, borderRadius: size * .32 }} aria-hidden="true"><img src={pic} alt="" width={size} height={size} loading="lazy" decoding="async" /></span>;
  if (m && (m.id.startsWith('f-') || m.id.startsWith('c-')))
    return <span class={'mono ' + tileFor(m.id)} style={{ width: size, height: size, fontSize: size * .36, borderRadius: size * .32 }} aria-hidden="true">{m.name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span>;
  return <span class={'orb ' + ((m && m.orb) || '') + (live ? ' live' : '')} style={{ width: size, height: size }} aria-hidden="true"><i /></span>;
}
const tileFor = id => 't' + ([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 4);
export function Seg({ value, options, onChange, label }) {
  const i0 = Math.max(0, options.findIndex(o => o[0] === value));
  return <div class="seg" role="tablist" aria-label={label} style={{ '--n': options.length }}><span class="thumb" style={{ '--i': i0 }} aria-hidden="true" />{options.map(([k, l]) =>
    <button type="button" role="tab" aria-selected={value === k} class={value === k ? 'on' : ''} onClick={() => { haptic(5); onChange(k); }}>{l}</button>)}</div>;
}
export const Avatar = ({ name, size = 40, me, pic }) => {
  const { obj, fin } = parsePic(pic), a = avatarOf(obj), f = fin !== 'classic' ? ' fin fin-' + fin : '';
  if (a) return <span class={'av obj' + (a.lessons && !f ? ' earned' : '') + f + (me ? ' me' : '')} style={{ width: size, height: size }} aria-hidden="true">
    <svg viewBox="0 0 24 24" width={size * .54} height={size * .54} fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d={a.d} /></svg></span>;
  return <span class={'av' + f + (me ? ' me' : '')} style={{ width: size, height: size, fontSize: size * .36 }} aria-hidden="true"><b>{(name || '?').slice(0, 2).toUpperCase()}</b></span>;
};

// Proof score dial: a lit gradient arc with a spark at its tip, tick marks and a slow halo.
export function Dial({ value, size = 128 }) {
  const v = useCount(value ?? 0, 1400), f = Math.max(0, Math.min(1, (value || 0) / 100)), cx = size / 2, r = size / 2 - 10, c = 2 * Math.PI * r;
  const a = -Math.PI / 2 + f * 2 * Math.PI, tipx = cx + r * Math.cos(a), tipy = cx + r * Math.sin(a);
  const id = 'dg' + size;
  return <div class="dial" style={{ width: size, height: size }} role="img" aria-label={`Proof score ${value ?? 'none'}`}>
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EEF6" /><stop offset=".35" stop-color="#8DB5FF" /><stop offset="1" stop-color="#2F6BEB" /></linearGradient>
        <filter id={id + 'b'} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" /></filter></defs>
      <g class="halo"><circle cx={cx} cy={cx} r={r + 7} fill="none" stroke="rgba(141,181,255,.18)" stroke-width="1" stroke-dasharray="1 5" /></g>
      {Array.from({ length: 40 }, (_, i) => { const t = i / 40 * 2 * Math.PI - Math.PI / 2, on = i / 40 < f; return <line x1={cx + (r - 13) * Math.cos(t)} y1={cx + (r - 13) * Math.sin(t)} x2={cx + (r - 16) * Math.cos(t)} y2={cx + (r - 16) * Math.sin(t)} stroke={on ? 'rgba(141,181,255,.7)' : 'rgba(255,255,255,.1)'} stroke-width="1.4" stroke-linecap="round" />; })}
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(255,255,255,.06)" stroke-width="8" />
      {f > 0 && <circle class="arc" cx={cx} cy={cx} r={r} fill="none" stroke={`url(#${id})`} stroke-width="8" stroke-linecap="round" stroke-dasharray={c} stroke-dashoffset={c * (1 - f)} transform={`rotate(-90 ${cx} ${cx})`} filter={`url(#${id}b)`} opacity=".7" />}
      {f > 0 && <circle class="arc" cx={cx} cy={cx} r={r} fill="none" stroke={`url(#${id})`} stroke-width="8" stroke-linecap="round" stroke-dasharray={c} stroke-dashoffset={c * (1 - f)} transform={`rotate(-90 ${cx} ${cx})`} />}
      {f > 0 && <g style={{ transformOrigin: `${tipx}px ${tipy}px` }}><circle cx={tipx} cy={tipy} r="7" fill="rgba(141,181,255,.35)" filter={`url(#${id}b)`} /><circle cx={tipx} cy={tipy} r="3.2" fill="#fff" /></g>}
    </svg>
    <span class="num">{value == null ? '–' : v}{value != null && <small>%</small>}</span>
  </div>;
}

// Small inline spinner for buttons that are working ("Saving", "Sending").
export const Spin = () => <span class="spin" aria-hidden="true" />;

// The one button. Variants: primary | secondary | outline | ghost | danger; sizes: xs | sm | (default) | lg.
// onClick may return a promise: the button shows a spinner while it runs, ignores repeat taps, then briefly shows
// success (a tick and okText) or failure (shake, error text under it, tap again to retry). Loading is real work only.
export function Button({ variant = 'primary', size, block, icon, iconRight, onClick, href, children, label, type = 'button', disabled, busy, okText, errText: errMsg, confirm: ask, cls = '', ...rest }) {
  const [st, setSt] = useState(''), [msg, setMsg] = useState(''), lock = useRef(false), live = useRef(true);
  useEffect(() => () => { live.current = false; }, []);
  const loading = busy || st === 'busy';
  const run = async e => {
    if (lock.current || disabled || loading) { e && e.preventDefault(); return; }
    if (ask && !window.confirm(ask)) return;
    const r = onClick && onClick(e);
    if (!r || typeof r.then !== 'function') return;
    lock.current = true; setSt('busy'); setMsg('');
    try { await r; if (!live.current) return; haptic(10); setSt(okText ? 'ok' : ''); if (okText) setTimeout(() => live.current && setSt(''), 1600); }
    catch (x) { if (!live.current) return; haptic(30); setSt('err'); setMsg(errMsg || (x && x.message && !/^\w+$/.test(x.message) ? x.message : 'That didn’t work. Tap to try again.')); setTimeout(() => live.current && setSt(s => s === 'err' ? '' : s), 2400); }
    finally { lock.current = false; }
  };
  const c = ['btn', variant, size, block && 'block', st === 'ok' && 'is-ok', st === 'err' && 'is-err', cls].filter(Boolean).join(' ');
  const inner = <>{loading && <span class="b-spin"><Spin /></span>}
    <span class="b-lab" style={{ display: 'inline-flex', alignItems: 'center', gap: 'inherit' }}>{st === 'ok' ? <><Icon n="check" size={17} sw={2.6} />{okText}</> : st === 'err' ? <><Icon n="alert" size={17} />Try again</> : <>{icon && <Icon n={icon} size={18} />}{children}{iconRight && <Icon n={iconRight} size={16} />}</>}</span></>;
  const el = href && !disabled
    ? <a class={c} href={href} aria-label={label} onClick={onClick} {...rest}>{inner}</a>
    : <button class={c} type={type} disabled={disabled} aria-busy={loading ? 'true' : undefined} aria-label={label} onClick={type === 'submit' && !onClick ? undefined : run} {...rest}>{inner}</button>;
  return msg && st === 'err' ? <div style={{ display: block ? 'block' : 'inline-block' }}>{el}<span class="b-msg" role="alert">{msg}</span></div> : el;
}
// icon-only control: always has an accessible name
export const IconButton = ({ icon, label, onClick, href, size = 19, cls = '', ...rest }) => href
  ? <a class={'icon-btn ' + cls} href={href} aria-label={label} title={label} {...rest}><Icon n={icon} size={size} /></a>
  : <button type="button" class={'icon-btn ' + cls} aria-label={label} title={label} onClick={onClick} {...rest}><Icon n={icon} size={size} /></button>;
export const Fab = ({ icon = 'plus', label, onClick, href }) => href
  ? <a class="fab" href={href} aria-label={label}><Icon n={icon} size={24} sw={2.2} /></a>
  : <button type="button" class="fab" aria-label={label} onClick={onClick}><Icon n={icon} size={24} sw={2.2} /></button>;
