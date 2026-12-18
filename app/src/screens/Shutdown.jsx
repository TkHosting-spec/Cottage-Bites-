import { useState } from 'preact/hooks';
import { useStore, closeDay, todaysPromises, dk, integrity, PTS } from '../store.js';
import { pushScore } from '../api.js';
import { Head, H1, Sub, Sec } from '../ui.jsx';

export default function Shutdown() {
  const s = useStore(), k = dk(), log = s.log[k] || {};
  const today = todaysPromises(s, k);
  const keptList = today.filter(p => log[p.id] === 'kept').map(p => p.title);
  const open = today.filter(p => !log[p.id]).map(p => p.title);
  const done = s.shutdowns[k];
  const [first, setFirst] = useState(''), [off, setOff] = useState(false);
  const stars = s.events.filter(e => dk(new Date(e.ts)) === k).reduce((a, e) => a + e.pts, 0);

  if (off || done) return <div class="page" style={{ minHeight: '100dvh' }}>
    <Head right={<span>Shutdown</span>} />
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginTop: 80 }}>
      <svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true" style={{ animation: 'breathe 6s ease-in-out infinite' }}><path d="M12 1 Q13 11 23 12 Q13 13 12 23 Q11 13 1 12 Q11 11 12 1 Z" fill="#397DFF" style={{ filter: 'drop-shadow(0 0 10px #397DFF)' }} /></svg>
      <h1 class="t">Day <span class="b">closed.</span></h1>
      <p class="sub">{done && done.firstHour ? <>Tomorrow’s first hour goes to <b style={{ color: '#E9EEF6' }}>{done.firstHour}</b>.</> : 'Rest. The system is off until morning.'}</p>
      <div class="split" style={{ width: '100%', marginTop: 34, paddingTop: 18, borderTop: '1px solid var(--hair)', textAlign: 'left' }}>
        <div><div class="silver" style={{ fontSize: 44, lineHeight: .85, letterSpacing: '-.05em' }}>+{Math.max(0, stars)}</div><div class="cap">stars today</div></div><div class="vr" />
        <div><div class="silver" style={{ fontSize: 44, lineHeight: .85, letterSpacing: '-.05em' }}>{integrity(s).pct ?? '—'}{integrity(s).pct != null && '%'}</div><div class="cap">integrity</div></div>
      </div>
      <a class="pill line" href="#/sky" style={{ marginTop: 30 }}>Back to your sky</a>
    </div>
  </div>;

  return <div class="page">
    <Head right={<span>Shutdown</span>} />
    <H1>Close the <span class="b">day.</span></H1>
    <Sub>Three answers, then the system powers down until morning. +{PTS.shutdown} stars.</Sub>
    <Sec n="01" right="Tonight">Review</Sec>
    <div style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--hair2)' }}>
      <span class="lbl b" style={{ width: 20 }}>01</span>
      <span><span class="lbl" style={{ color: '#8D98AD', letterSpacing: '.16em' }}>What did you keep?</span>
        <span style={{ display: 'block', fontSize: 17, fontWeight: 600, letterSpacing: '-.02em', marginTop: 5 }}>{keptList.length ? keptList.join('. ') + '.' : 'Nothing yet. That’s honest.'}</span></span>
    </div>
    <div style={{ display: 'flex', gap: 16, padding: '14px 0', borderBottom: '1px solid var(--hair2)' }}>
      <span class="lbl b" style={{ width: 20 }}>02</span>
      <span><span class="lbl" style={{ color: '#8D98AD', letterSpacing: '.16em' }}>What goes to tomorrow?</span>
        <span style={{ display: 'block', fontSize: 17, fontWeight: 600, letterSpacing: '-.02em', marginTop: 5 }}>{open.length ? open.join('. ') + '. Charged to The Bill.' : 'Nothing. Clean day.'}</span></span>
    </div>
    <div style={{ display: 'flex', gap: 16, padding: '14px 0' }}>
      <span class="lbl b" style={{ width: 20 }}>03</span>
      <label style={{ flex: 1 }}><span class="lbl" style={{ color: '#8D98AD', letterSpacing: '.16em' }}>Tomorrow’s first hour goes to</span>
        <input class="input" style={{ marginTop: 10 }} maxLength={80} value={first} onInput={e => setFirst(e.currentTarget.value)} placeholder="Writing the product page" /></label>
    </div>
    <button class="pill light" style={{ width: '100%', marginTop: 18 }} onClick={() => { closeDay({ firstHour: first.trim() }); pushScore(true); setOff(true); }}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#07080C" stroke-width="2.2" stroke-linecap="round"><path d="M12 3v8" /><path d="M6.3 7a8 8 0 1 0 11.4 0" /></svg>Power down the day</button>
  </div>;
}
