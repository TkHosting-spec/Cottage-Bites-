// Streak and XP, each on its own screen: what you've done, exactly how it's counted, and what's next.
import { useState } from 'preact/hooks';
import { useStore, dk, streaks, progressDay, GRACE, LESSON_XP_DAY } from '../store.js';
import { level, xpHistory, STONE_XP } from '../progress.js';
import { StreakFig, figureOf } from '../streakfig.jsx';
import { Top, Section, Icon, Empty } from '../ui.jsx';
import { Count } from '../fx.jsx';

const MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365];

function Calendar({ s }) {
  const now = new Date(), [off, setOff] = useState(0);
  const m = new Date(now.getFullYear(), now.getMonth() + off, 1), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const lead = (m.getDay() + 6) % 7, today = dk(), cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= days; d++) cells.push(dk(new Date(m.getFullYear(), m.getMonth(), d)));
  const n = cells.filter(k => k && progressDay(s, k)).length;
  return <div class="card cal">
    <div class="cal-h">
      <button class="icon-btn" aria-label="Previous month" onClick={() => setOff(off - 1)}><Icon n="chevL" size={18} /></button>
      <div><b>{m.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b><small>{n} {n === 1 ? 'day' : 'days'} with a lesson</small></div>
      <button class="icon-btn" aria-label="Next month" disabled={off >= 0} onClick={() => setOff(off + 1)}><Icon n="chevR" size={18} /></button>
    </div>
    <div class="cal-g" role="grid">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span class="cal-w" key={'w' + i}>{d}</span>)}
      {cells.map((k, i) => !k ? <span key={i} /> : <span key={k} class={'cal-d' + (progressDay(s, k) ? ' on' : '') + (k === today ? ' now' : '') + (k > today ? ' fut' : '')}
        aria-label={`${k}${progressDay(s, k) ? ', lesson done' : ''}`}>{+k.slice(8)}</span>)}</div>
  </div>;
}

export function Streak() {
  const s = useStore(), st = streaks(s), next = MILESTONES.find(x => x > st.current) || null, prev = [...MILESTONES].reverse().find(x => x <= st.best);
  return <div class="page">
    <Top back="home" title="Streak" />
    <div class="card sk-hero">
      <span class={'sk-fig' + (st.today ? ' lit' : '')}><StreakFig fig={figureOf(s)} n={st.current} lit={st.current > 0} size={64} /></span>
      <b class="sk-n"><Count v={st.current} /></b><span class="sk-l">{st.current === 1 ? 'day streak' : 'day streak'}</span>
      <p class="sk-msg">{st.today ? 'Kept today. See you tomorrow.' : st.current ? (st.missed ? `You’ve missed ${st.missed} ${st.missed === 1 ? 'day' : 'days'}. Finish a lesson section to keep it; ${st.left} more ${st.left === 1 ? 'day' : 'days'} off and it resets.` : 'Finish one lesson section today to keep it.') : 'Finish one lesson section to start a streak.'}</p>
      {!st.today && <a class="btn primary block" href="#/goals?t=lessons">Do today’s lesson</a>}
      <div class="sk-row"><span><b>{st.best}</b><small>Best streak</small></span><span><b>{st.total}</b><small>Days learned</small></span><span><b>{GRACE}</b><small>Grace days</small></span></div>
    </div>
    <Section title="Activity"><Calendar s={s} /></Section>
    <Section title="Milestones">
      <div class="card sk-ms">{MILESTONES.map(x => <span key={x} class={'sk-m' + (st.best >= x ? ' got' : '') + (x === next ? ' next' : '')}>
        <i>{st.best >= x ? <Icon n="check" size={14} sw={2.6} /> : x}</i><small>{x} days</small></span>)}</div>
      {next && <p class="note">{next - st.current} more {next - st.current === 1 ? 'day' : 'days'} to the {next}-day milestone.{prev ? ` Best so far: ${prev}+ days.` : ''}</p>}
    </Section>
    <Section title="How it’s counted">
      <div class="card sk-rules">
        <p><Icon n="check" size={16} />A day counts when you <b>finish a lesson section</b>. Opening the app doesn’t count.</p>
        <p><Icon n="clock" size={16} />Life happens: you can miss up to <b>{GRACE} days in a row</b> and your streak waits. Miss a {GRACE + 1}th and it starts again from zero.</p>
        <p><Icon n="bell" size={16} />Want a nudge? Set your evening check-in in <a href="#/settings">Settings</a>.</p>
      </div>
    </Section>
  </div>;
}

export function Xp() {
  const s = useStore(), L = level(s), hist = xpHistory(s), [n, setN] = useState(25);
  const byDay = []; for (const h of hist.slice(0, n)) { const g = byDay[byDay.length - 1]; if (g && g.day === h.day) g.items.push(h); else byDay.push({ day: h.day, items: [h] }); }
  const fmt = k => !k ? 'Earlier' : k === dk() ? 'Today' : new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  return <div class="page">
    <Top back="home" title="XP & levels" />
    <div class="card xp-hero">
      <span class="xp-em" style={{ '--f': L.into / L.span }}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="xb" /><circle cx="50" cy="50" r="44" class="xf" pathLength="100" style={{ strokeDasharray: `${L.into / L.span * 100} 100` }} /></svg><b>{L.n}</b><small>Level</small></span>
      <div class="xp-t"><span class="kicker">{L.title}</span><b><Count v={L.xp} /> XP</b><small>{L.toNext} XP to level {L.n + 1}</small></div>
    </div>
    <Section title="How you earn XP">
      <div class="card flush xp-rules">
        {[['spark', 'New lesson section', '10 a right answer, +30 to pass'], ['spark', 'Replaying a section', '2 per right answer'], ['target', 'Reaching a stepping stone', `${STONE_XP} each`], ['bolt', 'Daily challenge', '25'], ['trophy', 'Finishing a challenge', 'Shown on each challenge'], ['check', 'Keeping your daily plan', 'Up to 50 a day'], ['trophy', 'Unlocking an achievement', '40']].map(([i, a, b]) =>
          <div class="li" key={a} style={{ cursor: 'default' }}><span class="ic"><Icon n={i} size={18} /></span><span class="tx"><b>{a}</b></span><span class="val">{b}</span></div>)}
      </div>
      <p class="note">Lessons earn up to {LESSON_XP_DAY} XP a day, so XP reflects real effort, not grinding. <a href="#/badges">See achievements</a></p>
    </Section>
    <Section title="History">
      {!hist.length ? <div class="card"><Empty row icon="spark" title="No XP yet" text="Finish your first lesson section to earn some." /></div>
        : <>{byDay.map(g => <div key={g.day} class="xp-day"><small>{fmt(g.day)}</small><div class="card flush">{g.items.map((h, i) =>
          <div class="li" key={i} style={{ cursor: 'default' }}><span class="ic"><Icon n={h.icon} size={17} /></span><span class="tx"><b>{h.what}</b></span><span class="val xp-plus">+{h.xp}</span></div>)}</div></div>)}
          {hist.length > n && <button class="btn ghost block" onClick={() => setN(n + 40)}>Show more</button>}</>}
    </Section>
  </div>;
}
