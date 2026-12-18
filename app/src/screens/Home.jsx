// Home: the daily front door. Who you are today (level, streak), what your mentor noticed,
// today's three moves, your plan, the shared challenge, your league race and what the community is doing right now.
import { useEffect, useState } from 'preact/hooks';
import { useStore, update, dk, dayScore, dayDone, streaks, LEAGUES, weekPoints } from '../store.js';
import { closerDays, level, mentorNote, greeting, todaysChallenge, challengeDone, markChallenge, nextBadge, lastWeek, collect } from '../progress.js';
import { nextLesson, lessonKey, CURRICULUM } from '../drills.js';
import { useSession, pulse, league, challengeDoneApi, respect, pushScore } from '../api.js';
import { Section, Icon, Orb, Star, Avatar, toast } from '../ui.jsx';
import { Count, haptic, burst } from '../fx.jsx';
import { Medal, celebrate } from '../celebrate.jsx';
import { TodayPlan } from './Score.jsx';
import { VerifyBanner } from './Auth.jsx';

const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };

// Their vision, from the discovery: dream, 12-month goal, 90-day target, stepping stones, and advice drawn from
// the strengths and obstacles they named. Only shows what they actually shared.
function Vision({ s }) {
  const pf = s.profile || {}, ms = s.milestones || [], done = ms.filter(m => m.done).length;
  const next = ms.find(m => !m.done);
  if (!pf.dream && !pf.goal && !ms.length) return null;
  const tick = (e, m) => { haptic(12); if (!m.done) burst(e.currentTarget, 12); update(d => { const x = d.milestones.find(y => y.id === m.id); x.done = !x.done; x.doneAt = x.done ? Date.now() : 0; });
    if (!m.done) { toast('Stepping stone reached.'); setTimeout(() => celebrate([{ kind: 'badge', title: 'Stepping stone reached', text: `“${m.title}”. One step closer to “${pf.target90 || pf.goal || 'your goal'}”.`, icon: 'trophy' }]), 400); } };
  return <div class="card vision">
    <div class="vi-h"><span class="kicker">Your vision</span><a class="link-btn" href="#/story" style={{ marginTop: 0 }}>My story <Icon n="chevR" size={14} /></a></div>
    {pf.dream && <p class="vi-dream">“{pf.dream}”</p>}
    <div class="vi-goals">
      {pf.goal && <span><small>12 months</small><b>{pf.goal}</b></span>}
      {pf.target90 && <span><small>90 days</small><b>{pf.target90}</b></span>}
      {pf.priority && <span><small>This month</small><b>{pf.priority}</b></span>}
    </div>
    {ms.length > 0 && <div class="vi-stones">
      <div class="vi-sh"><small>Stepping stones</small><small>{done} of {ms.length}</small></div>
      <span class="pbar"><b style={{ width: Math.round(done / ms.length * 100) + '%' }} /></span>
      {ms.map(m => <button class={'vi-stone' + (m.done ? ' done' : '') + (m === next ? ' next' : '')} onClick={e => tick(e, m)} aria-pressed={m.done}>
        <span class={'ck' + (m.done ? ' on' : '')}>{m.done && <Icon n="check" size={13} sw={2.6} />}</span><span>{m.title}</span>{m === next && <em>Next</em>}</button>)}
    </div>}
    {(pf.strengths || pf.blocker || pf.fears) && <div class="vi-tips">
      {pf.strengths && <p><b>Your edge</b>You said you’re good at “{pf.strengths}”. Lean on it: it’s the fastest way through “{next ? next.title : pf.goal || 'today'}”.</p>}
      {(pf.blocker || pf.fears) && <p><b>Watch for</b>“{pf.blocker || pf.fears}”. When it shows up, shrink the task instead of skipping it.</p>}
    </div>}
  </div>;
}

function Recap({ s }) {
  const w = lastWeek(s), key = 'recap:' + w.from;
  if (!w.any || (s.seenRecap || '') === key) return null;
  return <div class="card recap">
    <div class="kicker">Your week in proof</div>
    <div class="recap-row">
      <span><b><Count v={w.kept} /></b><small>days kept</small></span>
      <span><b><Count v={w.perfect} /></b><small>perfect days</small></span>
      <span><b><Count v={w.lessons} /></b><small>lessons</small></span>
      <span><b>{w.avg == null ? '–' : <><Count v={w.avg} />%</>}</b><small>average</small></span>
    </div>
    <p class="recap-line">{w.perfect >= 3 ? 'That’s a strong week. Do it again and it becomes normal.' : w.kept >= 4 ? 'More days kept than missed. Push one more this week.' : 'A fresh week starts now. One kept day at a time.'}</p>
    <button class="link-btn" onClick={() => update(d => { d.seenRecap = key; })}>Start this week</button>
  </div>;
}

function Race({ ses }) {
  const [d, setD] = useState(null);
  useEffect(() => { if (!ses) return; league().then(setD).catch(() => {}); }, [ses && ses.token]);
  if (!ses) return <a class="card race" href="#/leagues">
    <span class="race-ic"><Icon n="trophy" size={22} /></span>
    <span class="tx"><b>Join this week’s league</b><small>30 people at your level, worldwide. Top 7 move up on Monday.</small></span>
    <Icon n="chevR" size={18} />
  </a>;
  if (!d) return <div class="card race skeleton" />;
  const rows = d.rows, i = rows.findIndex(r => r.id === d.me), me = rows[i], above = rows[i - 1], promote = d.promote || 0;
  const line = i === 0 ? `You lead ${d.leagueName}. Hold it until Monday.` : above ? `${above.stars - me.stars + 1} points to pass ${above.name}` : '';
  return <a class="card race" href="#/leagues">
    <span class="race-pos"><small>#</small>{i + 1}</span>
    <span class="tx"><b>{d.leagueName} league · {me ? me.stars : 0} pts</b><small>{line}{promote && i >= promote ? ` · ${rows[promote - 1].stars - (me ? me.stars : 0) + 1} to the promotion zone` : promote && i < promote ? ' · in the promotion zone' : ''}</small></span>
    <span class="race-faces">{rows.slice(Math.max(0, i - 2), i + 1).map(r => <Avatar name={r.name} size={26} me={r.id === d.me} />)}</span>
  </a>;
}

function Pulse({ ses }) {
  const [p, setP] = useState(null), [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => !document.hidden && pulse().then(r => alive && setP(r)).catch(() => {});
    load(); const t = setInterval(() => { load(); setTick(x => x + 1); }, 45000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  if (!p) return <div class="card pulse"><div class="pulse-h"><span class="live-dot" />Live in the community</div><p class="faint" style={{ margin: '12px 0 0', fontSize: 14 }}>Connect to the internet to see who’s working right now.</p></div>;
  const give = async (e, x) => { if (!ses) { location.hash = '#/social'; return; } try { const r = await respect(x.id); haptic(10); if (r.mine) burst(e.currentTarget); setP(o => ({ ...o, recent: o.recent.map(y => y.id === x.id ? { ...y, respects: y.respects + (r.mine ? 1 : -1), mine: r.mine } : y) })); } catch {} };
  return <div class="card pulse">
    <div class="pulse-h"><span class="live-dot" />Live in the community<span class="faint" style={{ marginLeft: 'auto', fontWeight: 500 }}>{p.members.toLocaleString()} members</span></div>
    <div class="pulse-stats">
      <span><b><Count v={p.active} /></b><small>active today</small></span>
      <span><b><Count v={p.challenge} /></b><small>did the challenge</small></span>
      <span><b><Count v={p.wins} /></b><small>wins shared</small></span>
    </div>
    {p.recent.length > 0 && <div class="pulse-feed">{p.recent.slice(0, 3).map((x, i) =>
      <div class="pf-row" key={x.id} style={{ animationDelay: i * .08 + 's' }}>
        <Avatar name={x.name} size={34} />
        <span class="tx"><b>{x.name}<span class="faint"> · {LEAGUES[x.league]}{x.streak ? ` · ${x.streak}-day streak` : ''}</span></b><small>{x.text}</small></span>
        <button class={'respect' + (x.mine ? ' on' : '')} onClick={e => give(e, x)} aria-label="Give respect"><Star size={13} fill={x.mine ? '#fff' : '#8DB5FF'} glow={false} />{x.respects || ''}</button>
      </div>)}</div>}
    {p.members < 1000 && <p class="pulse-note">Proof is new. {ses ? `You’re member #${ses.user.id.toLocaleString()}, one of the founding thousand.` : 'The first 1,000 members get the Founding member badge.'}</p>}
    <a class="link-btn" href="#/social">Open the community <Icon n="chevR" size={15} /></a>
  </div>;
}

function Challenge({ s, ses }) {
  const c = todaysChallenge(), done = challengeDone(s), [count, setCount] = useState(null);
  const finish = async e => {
    if (done) return; haptic(16); burst(e.currentTarget, 16); markChallenge(); pushScore();
    if (ses) challengeDoneApi().then(r => setCount(r.count)).catch(() => {});
    setTimeout(() => celebrate(collect()), 500);
    toast('Challenge done. +25 XP');
  };
  return <div class={'card challenge' + (done ? ' done' : '')}>
    <div class="kicker">Today’s challenge · worldwide</div>
    <h3>{c.title}</h3>
    <p>{c.why}</p>
    <div class="ch-foot">
      <span class="faint">{count != null ? `You and ${Math.max(0, count - 1)} others today` : '+25 XP · resets at midnight UTC'}</span>
      <button class={'btn sm ' + (done ? 'secondary' : 'primary')} onClick={finish} disabled={done}>{done ? <><Icon n="check" size={16} sw={2.4} />Done</> : 'I did it'}</button>
    </div>
  </div>;
}

export default function Home() {
  const s = useStore(), ses = useSession(), st = streaks(s), L = level(s), note = mentorNote(s);
  const cat = s.track || s.profile.category || 'other', nx = nextLesson(cat, s.lessons || {}), lessonToday = !!(s.drills || {})[dk()];
  const dd = dayDone(s, dk()), sc = dayScore(s, dk()), nb = nextBadge(s), chal = challengeDone(s);
  const moves = [
    { done: lessonToday, href: nx ? `#/lesson?k=${lessonKey(cat, nx.ch, nx.l)}` : '#/lesson', icon: 'spark', t: 'Lesson', sub: lessonToday ? 'Streak kept' : nx ? CURRICULUM[cat][nx.ch][1][nx.l] : 'Practice set' },
    { done: dd.total > 0 && dd.done >= dd.total, href: '#/score', icon: 'score', t: 'Plan', sub: dd.total ? `${dd.done} of ${dd.total} done` : 'Add today’s plan' },
    { done: chal, href: '#challenge', icon: 'bolt', t: 'Challenge', sub: chal ? 'Done today' : 'One small push' }
  ];
  const doneN = moves.filter(m => m.done).length;
  const ask = q => { location.hash = '#/mentor?q=' + encodeURIComponent(q); };
  useEffect(() => { const t = setTimeout(() => celebrate(collect()), 700); return () => clearTimeout(t); }, []);
  return <div class="page home">
    <header class="home-top">
      <div style={{ minWidth: 0 }}>
        <div class="home-date">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <h1 class="home-hi">{greeting(s.profile.name)}</h1>
        <div class="home-one"><span class="one-dots">{moves.map(m => <i class={m.done ? 'on' : ''} />)}</span>{doneN === 3 ? 'Today’s 1% is done.' : `Today’s 1%: ${doneN} of 3 moves`}<span class="faint"> · {closerDays(s)} {closerDays(s) === 1 ? 'day' : 'days'} closer so far</span></div>
      </div>
      <a class={'streak-pill big' + (lessonToday ? ' lit' : '')} href="#/learn" aria-label={`${st.current}-day streak`}><Star size={15} fill={lessonToday ? '#0B0E14' : '#8DB5FF'} />{st.current}</a>
    </header>

    <VerifyBanner />

    <Vision s={s} />

    <a class="card level" href="#/badges">
      <Medal n={L.n} size={54} />
      <span class="tx"><b>Level {L.n} · {L.title}</b><small>{L.toNext.toLocaleString()} XP to level {L.n + 1}</small>
        <span class="pbar" style={{ marginTop: 10 }}><b style={{ width: Math.round(L.into / L.span * 100) + '%' }} /></span></span>
      <Icon n="chevR" size={18} />
    </a>

    <Recap s={s} />

    <div class="card mnote">
      <div class="mnote-h"><Orb m={note.m} size={36} /><span><b>{note.m.name}</b><small>noticed this today</small></span></div>
      <p>{note.text}</p>
      <div class="chips">{note.asks.map(q => <button class="chip" onClick={() => ask(q)}>{q}</button>)}</div>
    </div>

    <Section title="Today’s 1%" action={<span class="faint" style={{ fontSize: 13 }}>{doneN} of 3</span>}>
      <div class="moves">{moves.map((m, i) => <a class={'move' + (m.done ? ' done' : '')} href={m.href} style={{ animationDelay: i * .07 + 's' }}
        onClick={e => { if (m.href === '#challenge') { e.preventDefault(); document.querySelector('.challenge')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }}>
        <span class="mv-ic">{m.done ? <Icon n="check" size={20} sw={2.4} /> : <Icon n={m.icon} size={20} />}</span>
        <b>{m.t}</b><small>{m.sub}</small></a>)}</div>
    </Section>

    <TodayPlan s={s} title={sc != null ? `Plan → Proof · ${sc}%` : 'Plan → Proof'} />

    <Section title="Challenge"><Challenge s={s} ses={ses} /></Section>

    <Section title="This week" action={<a href="#/leagues">Leagues</a>}>
      <Race ses={ses} />
      {!ses && <p class="note" style={{ margin: '10px 4px 0' }}>You have {weekPoints(s)} points this week on this phone.</p>}
    </Section>

    <Section title="Community"><Pulse ses={ses} /></Section>

    {nb && <Section title="Next achievement" action={<a href="#/badges">All</a>}>
      <a class="card nextb" href="#/badges">
        <Medal icon={nb.b[3]} size={48} locked />
        <span class="tx"><b>{nb.b[1]}</b><small>{nb.b[2]}</small><span class="pbar" style={{ marginTop: 10 }}><b style={{ width: Math.round(nb.f * 100) + '%' }} /></span></span>
        <span class="faint" style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{nb.v}/{nb.goal}</span>
      </a>
    </Section>}
  </div>;
}
