// Achievements: your level and every medal, earned or still ahead.
import { useStore } from '../store.js';
import { BADGES, badgeProgress, level } from '../progress.js';
import { Top, Section } from '../ui.jsx';
import { Medal } from '../celebrate.jsx';

export default function Badges() {
  const s = useStore(), L = level(s), got = s.badges || {};
  const earned = BADGES.filter(b => got[b[0]]), ahead = BADGES.filter(b => !got[b[0]]);
  const tile = (b, on) => { const p = badgeProgress(s, b);
    return <div class={'btile' + (on ? ' on' : '')}>
      <Medal id={b[0]} icon={b[3]} size={64} locked={!on} />
      <b>{b[1]}</b><small>{on ? new Date(got[b[0]]).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : b[2]}</small>
      {!on && p.goal > 1 && <span class="pbar thin"><b style={{ width: p.f * 100 + '%' }} /></span>}
    </div>; };
  return <div class="page">
    <Top title="Achievements" sub={`${earned.length} of ${BADGES.length} earned`} back="profile" />
    <div class="card level static">
      <Medal n={L.n} size={64} />
      <span class="tx"><b>Level {L.n} · {L.title}</b><small>{L.xp.toLocaleString()} XP · {L.toNext.toLocaleString()} to level {L.n + 1}</small>
        <span class="pbar" style={{ marginTop: 10 }}><b style={{ width: Math.round(L.into / L.span * 100) + '%' }} /></span></span>
    </div>
    <p class="note" style={{ margin: '12px 4px 0' }}>XP comes from lessons, kept plans, daily challenges and achievements.</p>
    {earned.length > 0 && <Section title="Earned"><div class="bgrid">{earned.map(b => tile(b, true))}</div></Section>}
    <Section title="Ahead"><div class="bgrid">{ahead.map(b => tile(b, false))}</div></Section>
  </div>;
}
