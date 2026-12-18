import { useState } from 'preact/hooks';
import { useStore, closeDay, todaysPromises, dk, integrity, PTS } from '../store.js';
import { pushScore } from '../api.js';
import { Top, Icon } from '../ui.jsx';

const Step = ({ n, title, children }) => <div class="card" style={{ display: 'flex', gap: 14 }}>
  <span style={{ width: 28, height: 28, borderRadius: 9, background: 'rgba(57,125,255,.15)', color: '#8DB5FF', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0 }}>{n}</span>
  <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 14, fontWeight: 600, color: '#A3AEC2' }}>{title}</div><div style={{ marginTop: 6 }}>{children}</div></div></div>;

export default function Shutdown() {
  const s = useStore(), k = dk(), log = s.log[k] || {};
  const today = todaysPromises(s, k);
  const keptList = today.filter(p => log[p.id] === 'kept').map(p => p.title), open = today.filter(p => !log[p.id]);
  const done = s.shutdowns[k];
  const [first, setFirst] = useState('');
  const stars = s.events.filter(e => dk(new Date(e.ts)) === k).reduce((a, e) => a + e.pts, 0);
  const integ = integrity(s).pct;

  if (done) return <div class="page">
    <Top back="today" title="Day closed" sub="Done for today. Rest." />
    <div class="card" style={{ textAlign: 'center', padding: '28px 20px' }}>
      <svg width="56" height="56" viewBox="0 0 24 24" aria-hidden="true" style={{ animation: 'breathe 6s ease-in-out infinite' }}><path d="M12 1 Q13 11 23 12 Q13 13 12 23 Q11 13 1 12 Q11 11 12 1 Z" fill="#397DFF" style={{ filter: 'drop-shadow(0 0 10px #397DFF)' }} /></svg>
      <p class="body" style={{ marginTop: 14 }}>{done.firstHour ? <>Tomorrow’s first hour goes to <b style={{ color: '#E9EEF6' }}>{done.firstHour}</b>.</> : 'See you in the morning.'}</p>
    </div>
    <div class="stats two"><div class="stat"><b>+{Math.max(0, stars)}</b><span>Stars today</span></div><div class="stat"><b>{integ == null ? '–' : integ + '%'}</b><span>Kept · 30 days</span></div></div>
    <a class="btn secondary block cta" href="#/today">Back to Today</a>
  </div>;

  return <div class="page">
    <Top back="today" title="Close the day" sub={`Three quick steps, then you’re done for today. +${PTS.shutdown} stars.`} />
    <Step n="1" title="What you kept"><div style={{ fontSize: 16, fontWeight: 600 }}>{keptList.length ? keptList.join(' · ') : 'Nothing yet. That’s honest.'}</div></Step>
    <Step n="2" title="Going to The Bill"><div style={{ fontSize: 16, fontWeight: 600 }}>{open.length ? open.map(p => `${p.title} (${p.cost} min)`).join(' · ') : 'Nothing. Clean day.'}</div></Step>
    <Step n="3" title="Tomorrow’s first hour goes to"><input class="input" maxLength={80} value={first} onInput={e => setFirst(e.currentTarget.value)} placeholder="Writing the product page" aria-label="Tomorrow’s first hour" /></Step>
    <button class="btn primary block cta" onClick={() => { closeDay({ firstHour: first.trim() }); pushScore(true); }}><Icon n="moon" size={18} />Close the day</button>
  </div>;
}
