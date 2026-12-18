import { useStore, streaks, MILESTONES, dk, addDays, parseDk, weekStars, integrity } from '../store.js';
import { Top, Section, Row, Star, Icon } from '../ui.jsx';

export default function Streak() {
  const s = useStore(), st = streaks(s), today = dk(), integ = integrity(s).pct;
  const next = MILESTONES.find(m => m > st.current) || null;
  const start = addDays(today, -((parseDk(today).getDay() + 6) % 7) - 28), cells = [];
  for (let i = 0; i < 35; i++) { const k = addDays(start, i), l = s.log[k]; cells.push({ k, kept: l && Object.values(l).includes('kept'), today: k === today, future: k > today }); }
  return <div class="page">
    <Top back="today" title="Streak" sub="Days in a row where you kept at least one promise." />
    <div class="stats" style={{ marginTop: 0 }}>
      <div class="stat"><b>{st.current}</b><span>Current</span></div>
      <div class="stat"><b>{st.best}</b><span>Best</span></div>
      <div class="stat"><b>{integ == null ? '–' : integ + '%'}</b><span>Kept · 30 days</span></div>
    </div>
    <Section title="Last 5 weeks">
      <div class="card">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, marginBottom: 8 }}>{'MTWTFSS'.split('').map(d => <span class="faint" style={{ textAlign: 'center', fontSize: 12, fontWeight: 600 }}>{d}</span>)}</div>
        <div role="img" aria-label="Days with a kept promise over the last five weeks" style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8 }}>
          {cells.map(c => <div style={{ aspectRatio: '1', display: 'grid', placeItems: 'center', borderRadius: 10, background: c.kept ? 'rgba(57,125,255,.16)' : 'rgba(255,255,255,.03)', border: c.today ? '1.5px solid #397DFF' : '1px solid transparent', opacity: c.future ? .3 : 1 }}>
            {c.kept ? <Star size={16} fill="#8DB5FF" /> : <span class="faint" style={{ fontSize: 12 }}>{parseDk(c.k).getDate()}</span>}</div>)}
        </div>
      </div>
    </Section>
    <Section title="Milestones" action={next && <span class="faint" style={{ fontSize: 13 }}>{next - st.current} days to the next</span>}>
      <div class="card flush">
        {MILESTONES.map(m => <Row disabled chev={false} icon={st.best >= m ? 'check' : 'flame'} iconClass={st.best >= m ? '' : 'mute'} title={`${m} days`} value={st.best >= m ? 'Reached' : m === next ? 'Next' : null} />)}
      </div>
    </Section>
    <p class="note">{weekStars(s)} stars this week. Stars come from kept promises, closed days, paid time and urges you wait out.</p>
  </div>;
}
