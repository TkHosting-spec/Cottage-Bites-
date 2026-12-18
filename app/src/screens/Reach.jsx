import { useEffect, useState } from 'preact/hooks';
import { useStore, urge, weakestHour, dk, parseDk } from '../store.js';
import { pushScore } from '../api.js';
import { Head, H1, Sub, Sec, toast } from '../ui.jsx';

const SECS = 90, R = 96, C = 2 * Math.PI * R;
export default function Reach() {
  const s = useStore();
  const [start] = useState(Date.now()), [now, setNow] = useState(Date.now()), [done, setDone] = useState(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const el = Math.min(SECS, (now - start) / 1000), left = Math.ceil(SECS - el);
  useEffect(() => { if (left <= 0 && !done) { setDone(true); urge('survived'); pushScore(); toast('Urge survived. +5 stars.'); } }, [left]);
  const finish = o => { if (!done) { urge(o); pushScore(); } location.hash = '#/sky'; };
  const today = s.urges.filter(u => dk(new Date(u.ts)) === dk());
  const survived = today.filter(u => u.outcome === 'survived').length;
  const days = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dk(d); days.push([k, s.urges.filter(u => dk(new Date(u.ts)) === k && u.outcome === 'survived').length]); }
  const max = Math.max(1, ...days.map(d => d[1]));
  const hr = new Date();
  return <div class="page">
    <Head right={<span>{`The Reach · ${hr.getHours() % 12 || 12}:${String(hr.getMinutes()).padStart(2, '0')}${hr.getHours() < 12 ? 'am' : 'pm'}`}</span>} />
    <H1>Put it <span class="b">down.</span></H1>
    <Sub>You reached for your phone. Stay with the work for 90 seconds. The urge passes.</Sub>
    <div style={{ position: 'relative', height: 232, marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg role="img" aria-label={`${left} seconds left`} width="224" height="224" viewBox="0 0 224 224" style={{ position: 'absolute', animation: 'breathe 8s ease-in-out infinite' }}>
        <circle cx="112" cy="112" r={R} fill="none" stroke="rgba(255,255,255,0.1)" />
        <circle cx="112" cy="112" r={R + 12} fill="none" stroke="rgba(255,255,255,0.05)" />
        <circle cx="112" cy="112" r={R} fill="none" stroke="#397DFF" stroke-width="2" stroke-linecap="round" stroke-dasharray={`${C * el / SECS} ${C}`} transform="rotate(-90 112 112)" style={{ filter: 'drop-shadow(0 0 6px #397DFF)', transition: 'stroke-dasharray .25s linear' }} />
      </svg>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <span class="silver" style={{ fontSize: 64, lineHeight: .9, letterSpacing: '-.05em' }}>{done ? 'Done' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</span>
        <span class="lbl" style={{ color: '#8D98AD' }}>{done ? 'Back to it' : 'Breathe with the ring'}</span>
      </div>
    </div>
    <Sec n="01">Today</Sec>
    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', marginTop: 14 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flexShrink: 0 }}>
        <div><span class="silver" style={{ display: 'block', fontSize: 30, lineHeight: .9, letterSpacing: '-.04em' }}>{survived}</span><span class="cap">urges survived</span></div>
        <div><span class="silver" style={{ display: 'block', fontSize: 30, lineHeight: .9, letterSpacing: '-.04em' }}>{weakestHour(s) || '—'}</span><span class="cap">your weakest hour</span></div>
      </div>
      <div aria-hidden="true" style={{ flex: 1, display: 'flex', gap: 6, alignItems: 'flex-end', height: 64 }}>{days.map(([k, n], i) =>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ width: '100%', height: Math.max(2, n / max * 42), background: i === 6 ? '#397DFF' : 'rgba(233,238,246,.2)', boxShadow: i === 6 ? '0 0 12px rgba(57,125,255,.6)' : 'none' }} />
          <span style={{ fontSize: 10, fontWeight: 600, color: i === 6 ? '#5B96FF' : '#5C6780' }}>{'SMTWTFS'[parseDk(k).getDay()]}</span></div>)}</div>
    </div>
    <div class="btns"><button class="pill light" onClick={() => finish('survived')}>Back to work</button><button class="pill line" onClick={() => finish('gave_in')} disabled={done}>I gave in</button></div>
  </div>;
}
