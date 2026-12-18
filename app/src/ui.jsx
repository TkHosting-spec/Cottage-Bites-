import { useEffect, useState } from 'preact/hooks';
import { useSession } from './api.js';

export const STAR = 'M12 1 Q13 11 23 12 Q13 13 12 23 Q11 13 1 12 Q11 11 12 1 Z';
export const Star = ({ size = 12, fill = '#397DFF' }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} fill={fill} /></svg>;

export function Head({ left = 'Millionaire Habits OS', right, back }) {
  const s = useSession();
  return <>
    <div class="head lbl">
      {back ? <a href={back} aria-label="Back">← Back</a> : <span>{left}</span>}
      {right !== undefined ? right : <a href="#/me" aria-label="Your account">{s ? s.user.name : 'Offline'} · Me</a>}
    </div>
    <div class="rule" />
  </>;
}
export const H1 = ({ children, sm }) => <h1 class={'t' + (sm ? ' sm' : '')}>{children}</h1>;
export const Sub = ({ children }) => <p class="sub">{children}</p>;
export const Sec = ({ n, children, right }) => <div class="sec"><span class="lbl"><span class="n">{n}</span>{children}</span>{right != null && <span class="r">{right}</span>}</div>;

const NAV = [['sky', 'Sky'], ['bill', 'Bill'], ['decide', 'Decide'], ['league', 'League'], ['chat', 'Chat']];
export function Nav({ route }) {
  return <nav class="nav" aria-label="Main"><div>{NAV.map(([k, l]) =>
    <a href={'#/' + k} class={route === k ? 'on' : ''} aria-current={route === k ? 'page' : undefined}>{l}<i /></a>)}</div></nav>;
}

export function Sheet({ open, onClose, children, label }) {
  useEffect(() => {
    if (!open) return;
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [open]);
  if (!open) return null;
  return <>
    <div class="sheet-bg" onClick={onClose} />
    <div class="sheet" role="dialog" aria-modal="true" aria-label={label}><div class="grip" />{children}</div>
  </>;
}

let toastSet;
export function toast(msg) { toastSet && toastSet(msg); }
export function Toaster() {
  const [m, set] = useState(null);
  toastSet = set;
  useEffect(() => { if (!m) return; const t = setTimeout(() => set(null), 2800); return () => clearTimeout(t); }, [m]);
  return m ? <div class="toast" role="status">{m}</div> : null;
}

export function Spark({ values, w = 112, h = 90 }) {
  return <div role="img" aria-label="Integrity over 30 days" style={{ width: w, height: h, display: 'flex', alignItems: 'flex-end', gap: '1.5px' }}>
    {values.map((v, i) => <div style={{ flex: 1, height: v == null ? 2 : Math.max(2, v * h), background: i === values.length - 1 ? '#397DFF' : v == null ? 'rgba(233,238,246,.08)' : 'rgba(233,238,246,.22)', boxShadow: i === values.length - 1 ? '0 0 10px #397DFF' : 'none' }} />)}
  </div>;
}

export function ProLock({ what }) {
  return <div style={{ marginTop: 28 }}>
    <p class="sub" style={{ color: '#C9D1DE' }}>{what} is part of <span class="b">Pro</span>.</p>
    <a class="pill light" style={{ marginTop: 16 }} href="#/plans">See Pro</a>
  </div>;
}
export const leagueBadge = (name) => <span class="badge">{name}</span>;
