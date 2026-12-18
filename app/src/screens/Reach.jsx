import { useEffect, useState } from 'preact/hooks';
import { useStore, urge, weakestHour, dk, parseDk } from '../store.js';
import { pushScore } from '../api.js';
import { Top, Section, toast } from '../ui.jsx';

const SECS = 90, R = 92, C = 2 * Math.PI * R;
export default function Reach() {
  const s = useStore();
  const [start] = useState(Date.now()), [now, setNow] = useState(Date.now()), [done, setDone] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const el = Math.min(SECS, (now - start) / 1000), left = Math.ceil(SECS - el);
  useEffect(() => { if (left <= 0 && !done) { setDone(true); urge('survived'); pushScore(); toast('Urge passed. +5 stars.'); } }, [left]);
  const finish = o => { if (!done) { urge(o); pushScore(); } history.length > 1 ? history.back() : (location.hash = '#/today'); };
  const survived = s.urges.filter(u => dk(new Date(u.ts)) === dk() && u.outcome === 'survived').length;
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dk(d); days.push([k, s.urges.filter(u => dk(new Date(u.ts)) === k && u.outcome === 'survived').length]); }
  const max = Math.max(1, ...days.map(d => d[1]));
  return <div class="page">
    <Top back="today" title="The Reach" sub="Reaching for your phone? Put it down and wait 90 seconds. The urge passes." />
    <div class="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '26px 18px' }}>
      <div style={{ position: 'relative', width: 212, height: 212, display: 'grid', placeItems: 'center' }}>
        <svg role="img" aria-label={`${left} seconds left`} width="212" height="212" viewBox="0 0 212 212" style={{ position: 'absolute', inset: 0, animation: 'breathe 8s ease-in-out infinite' }}>
          <circle cx="106" cy="106" r={R} fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" />
          <circle cx="106" cy="106" r={R} fill="none" stroke="#397DFF" stroke-width="6" stroke-linecap="round" stroke-dasharray={`${C * el / SECS} ${C}`} transform="rotate(-90 106 106)" style={{ filter: 'drop-shadow(0 0 6px #397DFF)', transition: 'stroke-dasharray .25s linear' }} />
        </svg>
        <div style={{ textAlign: 'center' }}><div class="big-num">{done ? 'Done' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</div>
          <div class="faint" style={{ fontSize: 14, marginTop: 8 }}>{done ? 'Back to it' : 'Breathe with the ring'}</div></div>
      </div>
      <div class="btns" style={{ width: '100%', marginTop: 22 }}><button class="btn primary" onClick={() => finish('survived')}>Back to work</button><button class="btn secondary" onClick={() => finish('gave_in')} disabled={done}>I gave in</button></div>
    </div>
    <Section title="This week">
      <div class="card" style={{ display: 'flex', gap: 22, alignItems: 'flex-end' }}>
        <div style={{ flexShrink: 0 }}>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{survived}</div><div class="faint" style={{ fontSize: 13 }}>urges passed today</div>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 12 }}>{weakestHour(s) || '–'}</div><div class="faint" style={{ fontSize: 13 }}>your weakest hour</div>
        </div>
        <div aria-hidden="true" style={{ flex: 1, display: 'flex', gap: 6, alignItems: 'flex-end', height: 96 }}>{days.map(([k, n], i) =>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <div style={{ width: '100%', height: Math.max(3, n / max * 70), borderRadius: 3, background: i === 6 ? '#397DFF' : 'rgba(233,238,246,.18)' }} />
            <span style={{ fontSize: 11, fontWeight: 600, color: i === 6 ? '#8DB5FF' : '#6B768C' }}>{'SMTWTFS'[parseDk(k).getDay()]}</span></div>)}</div>
      </div>
    </Section>
  </div>;
}
