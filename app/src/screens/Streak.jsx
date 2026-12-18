import { useStore, streaks, MILESTONES, dk, addDays, weekStars } from '../store.js';
import { Head, H1, Sub, Sec, Star } from '../ui.jsx';

export default function Streak() {
  const s = useStore(), st = streaks(s), today = dk();
  const next = MILESTONES.find(m => m > st.current) || null;
  const cells = [];
  for (let i = 34; i >= 0; i--) { const k = addDays(today, -i), l = s.log[k]; cells.push({ k, kept: l && Object.values(l).includes('kept'), today: i === 0 }); }
  return <div class="page">
    <Head back="#/sky" right={<span>Streak</span>} />
    <H1>{st.current} {st.current === 1 ? 'day.' : 'days.'} <span class="b">{st.keptToday ? 'Today counts.' : 'Keep one today.'}</span></H1>
    <Sub>A day counts when you keep at least one promise. Miss a day and the streak starts again. Your best stays on the record.</Sub>
    <div class="split" style={{ marginTop: 24 }}>
      <div><div class="silver big">{st.best}</div><div class="cap">best streak</div></div><div class="vr" />
      <div><div class="silver big">{weekStars(s)}</div><div class="cap">stars this week</div></div>
    </div>
    <Sec n="01" right="Last 5 weeks">Record</Sec>
    <div role="img" aria-label="Days with a kept promise over the last five weeks" style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 10, marginTop: 16 }}>
      {cells.map(c => <div style={{ aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', border: c.today ? '1px solid #397DFF' : '1px solid transparent', borderRadius: 8 }}>
        {c.kept ? <Star size={18} fill="#E9EEF6" /> : <span style={{ width: 4, height: 4, borderRadius: 2, background: '#2A3448' }} />}</div>)}
    </div>
    <Sec n="02" right={next ? `${next - st.current} to go` : 'All reached'}>Milestones</Sec>
    {MILESTONES.map(m => <div class={'row' + (st.best >= m ? ' on' : '')} style={{ cursor: 'default', minHeight: 48 }}>
      <span class="tt">{m} days</span><span class="st">{st.best >= m ? <><Star />Reached</> : m === next ? 'Next' : ''}</span></div>)}
  </div>;
}
