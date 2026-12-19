// Home answers five questions at a glance, in this order: what am I building, how am I doing (streak, level, league),
// what do I do today, which challenge am I in, and what does my mentor think. Community sits last, compact.
import { useEffect, useState } from 'preact/hooks';
import { useStore, update, dk, dayScore, dayDone, streaks, LEAGUES, weekPoints } from '../store.js';
import { closerDays, level, mentorNote, greeting, todaysChallenge, challengeDone, markChallenge, nextBadge, lastWeek, collect, insights, reminders } from '../progress.js';
import { nextLesson, lessonKey, CURRICULUM } from '../drills.js';
import { useSession, pulse, league, challengeDoneApi, respect, pushScore } from '../api.js';
import { Section, Icon, Orb, Star, Avatar, AppBar, toast } from '../ui.jsx';
import { useLive, newActivity } from '../live.js';
import { Count, haptic, burst } from '../fx.jsx';
import { Medal, celebrate } from '../celebrate.jsx';
import { TodayPlan } from './Score.jsx';
import { ChallengeCard, DailyAction } from './Challenges.jsx';
import { StreakFig, figureOf } from '../streakfig.jsx';
import { featured, activeList, weekly } from '../challenges.js';
import { LeagueBadge, leagueStyle } from '../leagues.jsx';
import { VerifyBanner } from './Auth.jsx';

const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };

// Their vision, from the discovery: dream, 12-month goal, 90-day target, stepping stones, and advice drawn from
// the strengths and obstacles they named. Only shows what they actually shared.
function Vision({ s }) {
  const pf = s.profile || {}, ms = s.milestones || [], done = ms.filter(m => m.done).length, next = ms.find(m => !m.done);
  if (!pf.dream && !pf.goal && !ms.length) return <a class="card vision empty-v" href="#/goals"><span class="kicker">Your goals</span><b>Set the goal this app is built around</b><small>Add your 12-month goal and the stepping stones to get there.</small></a>;
  const tick = (e, m) => { haptic(12); burst(e.currentTarget, 12); update(d => { const x = d.milestones.find(y => y.id === m.id); x.done = true; x.doneAt = Date.now(); });
    toast('Stepping stone reached.'); setTimeout(() => celebrate([{ kind: 'badge', id: 'stone', title: 'Stepping stone reached', text: m.title, icon: 'target' }]), 400); };
  const days = next && next.due ? Math.round((Date.parse(next.due + 'T12:00') - Date.parse(dk() + 'T12:00')) / 864e5) : null;
  const pct = ms.length ? Math.round(done / ms.length * 100) : 0, day = Math.max(1, Math.floor((Date.now() - (s.createdAt || Date.now())) / 864e5) + 1);
  const R = 30, C = 2 * Math.PI * R;
  return <section class="card vision future" aria-label="The life you’re building">
    <span class="fu-glow" aria-hidden="true" />
    <div class="vi-h"><span class="kicker">The life you’re building</span><a class="link-btn" href="#/goals" style={{ marginTop: 0 }}>Roadmap <Icon n="chevR" size={14} /></a></div>
    <div class="fu-main">
      <div class="fu-tx">
        <p class="vi-goal">{pf.goal || pf.dream}</p>
        {pf.goal && pf.dream && pf.dream !== pf.goal && <p class="fu-dream">{pf.dream}</p>}
        <span class="fu-day">Day {day} of building it</span>
      </div>
      {ms.length > 0 && <div class="fu-ring" role="img" aria-label={`${pct}% of stepping stones reached`}>
        <svg viewBox="0 0 72 72"><circle cx="36" cy="36" r={R} class="tr" /><circle cx="36" cy="36" r={R} class="pg" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - pct / 100) }} /></svg>
        <b>{pct}<small>%</small></b>
      </div>}
    </div>
    {ms.length > 0 && <div class="vi-sh"><small>{done} of {ms.length} stepping stones</small>{days != null && <small class={days < 0 ? 'warn' : ''}>{days < 0 ? `${-days}d overdue` : days === 0 ? 'Due today' : `${days}d left`}</small>}</div>}
    {next && <button class="vi-stone next" onClick={e => tick(e, next)}><span class="ck" /><span>{next.title}</span><em>Next</em></button>}
  </section>;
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

function Pulse({ ses }) {
  const [p, setP] = useState(null), [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => !document.hidden && pulse().then(r => alive && setP(r)).catch(() => {});
    load(); const t = setInterval(() => { load(); setTick(x => x + 1); }, 45000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  if (!p) return <div class="card pulse-card"><div class="pulse-h"><span class="live-dot" />Live in the community</div><p class="faint" style={{ margin: '12px 0 0', fontSize: 14 }}>Connect to the internet to see who’s working right now.</p></div>;
  const give = async (e, x) => { if (!ses) { location.hash = '#/community'; return; } try { const r = await respect(x.id); haptic(10); if (r.mine) burst(e.currentTarget); setP(o => ({ ...o, recent: o.recent.map(y => y.id === x.id ? { ...y, respects: y.respects + (r.mine ? 1 : -1), mine: r.mine } : y) })); } catch {} };
  return <div class="card pulse-card">
    <div class="pulse-h"><span class="live-dot" />Live in the community<span class="faint" style={{ marginLeft: 'auto', fontWeight: 500 }}>{p.members.toLocaleString()} members</span></div>
    <div class="pulse-stats">
      <span><b><Count v={p.active} /></b><small>active today</small></span>
      <span><b><Count v={p.challenge} /></b><small>did the challenge</small></span>
      <span><b><Count v={p.wins} /></b><small>wins shared</small></span>
    </div>
    {p.recent.length > 0 && <div class="pulse-feed">{p.recent.slice(0, 3).map((x, i) =>
      <div class="pf-row" key={x.id} style={{ animationDelay: i * .08 + 's' }}>
        <Avatar name={x.name} pic={x.avatar} size={34} />
        <span class="tx"><b>{x.name}<span class="faint"> · {LEAGUES[x.league]}{x.streak ? ` · ${x.streak}-day streak` : ''}</span></b><small>{x.text}</small></span>
        <button class={'respect' + (x.mine ? ' on' : '')} onClick={e => give(e, x)} aria-label="Give respect"><Star size={13} fill={x.mine ? '#fff' : '#8DB5FF'} glow={false} />{x.respects || ''}</button>
      </div>)}</div>}
    {p.members < 1000 && <p class="pulse-note">Proof is new. {ses ? `You’re member #${ses.user.id.toLocaleString()}, one of the founding thousand.` : 'The first 1,000 members get the Founding member badge.'}</p>}
    <a class="link-btn" href="#/community">Open the community <Icon n="chevR" size={15} /></a>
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

// streak, level and league side by side: the three numbers that say "how am I doing"
function Status({ s, ses, st }) {
  const L = level(s), lg = ses ? ses.user.league || 0 : null, ls = lg != null ? leagueStyle(lg) : null;
  return <div class="hstats">
    <a class={'hs streak' + (st.today ? ' lit' : '')} href="#/goals?t=progress"><span class="hs-ic sf"><StreakFig fig={figureOf(s)} n={st.current} lit={st.current > 0} size={19} /></span><b>{st.current}</b><small>{st.current === 1 ? 'day streak' : 'day streak'}</small></a>
    <a class="hs lvl" href="#/badges"><span class="hs-ic"><Icon n="spark" size={17} /></span><b>{L.n}</b><small>Level · {L.title}</small><i class="hs-bar"><em style={{ width: Math.round(L.into / L.span * 100) + '%' }} /></i></a>
    <a class="hs lg" href={ses ? '#/league' : '#/community'} style={ls ? { '--lg': ls.mid } : null}>{lg != null ? <LeagueBadge l={lg} size={26} /> : <span class="hs-ic"><Icon n="trophy" size={17} /></span>}
      <b class="hs-name">{lg != null ? LEAGUES[lg] : 'League'}</b><small>{lg != null ? 'This week' : 'Join to race'}</small></a>
  </div>;
}

function HomeChallenges({ s, ses }) {
  const f = featured(s), n = activeList(s).length, w = weekly(s);
  const card = f.kind === 'daily'
    ? { title: f.title, why: f.why, icon: 'bolt', tag: 'Today · worldwide', xp: 25, got: f.got, target: 1 }
    : { title: f.title, why: f.why, icon: f.icon, tag: `Yours · ${f.left} ${f.left === 1 ? 'day' : 'days'} left`, xp: f.xp, got: f.got, target: f.target };
  return <Section title="Challenges" action={<a href="#/challenges">See all</a>}>
    <ChallengeCard big c={card} action={f.kind === 'daily' ? <DailyAction s={s} ses={ses} small /> : <a class="btn sm secondary" href="#/challenges">Details</a>} />
    <div class="hc-row">
      <a class="hc" href="#/challenges?s=active"><b>{n}</b><small>{n === 1 ? 'active' : 'active'}</small></a>
      <a class="hc" href="#/challenges?s=community"><b>{w.got}/{w.target}</b><small>this week</small></a>
      <a class="hc" href="#/challenges?s=foryou"><Icon n="plus" size={16} /><small>Start one</small></a>
    </div>
  </Section>;
}

const firstName = n => String(n || '').trim().split(/\s+/)[0].slice(0, 20);

export default function Home() {
  const s = useStore(), ses = useSession(), live = useLive(), st = streaks(s), note = mentorNote(s), ins = insights(s), rem = reminders(s);
  const cat = s.track || s.profile.category || 'other', nx = nextLesson(cat, s.lessons || {}), lessonToday = (((s.drills || {})[dk()] || {}).lessons || 0) > 0;
  const dd = dayDone(s, dk());
  const ask = q => { location.hash = '#/mentor?q=' + encodeURIComponent(q); };
  useEffect(() => { const t = setTimeout(() => celebrate(collect()), 700); return () => clearTimeout(t); }, []);
  const top = ins.ready && ins.items[0], q = (top && top.ask) || note.asks[0];
  return <div class="page home">
    <AppBar kicker={greeting()} title={firstName(s.profile.name || (ses && ses.user.name)) || 'Welcome'}
      signedIn={!!ses} bell={newActivity(live)} name={ses ? ses.user.name : s.profile.name} />

    <VerifyBanner />
    <Vision s={s} />
    <Status s={s} ses={ses} st={st} />
    {rem.length > 0 && <div class="reminders" role="list">{rem.slice(0, 2).map(r => <a role="listitem" class="rem" href={r.href}><Icon n={r.icon} size={16} /><span>{r.text}</span><Icon n="chevR" size={15} /></a>)}</div>}

    <TodayPlan s={s} title={`Today · ${dd.total ? `${dd.done} of ${dd.total} done` : 'your actions'}`} compact />

    <HomeChallenges s={s} ses={ses} />

    <Section title="Your mentor">
      <div class="card mbar">
        <a class="mbar-main" href="#/mentor"><Orb m={note.m} size={40} /><span class="tx"><b>{note.m.name}</b><small>{top ? top.title : note.text}</small></span><Icon n="chevR" size={18} /></a>
        {q && <button class="chip mbar-q" onClick={() => ask(q)}>{q}</button>}
      </div>
    </Section>

    <a class={'card lrow' + (lessonToday ? ' done' : '')} href={nx ? `#/lesson?k=${lessonKey(cat, nx.ch, nx.l)}` : '#/lesson'}>
      <span class="lr-ic">{lessonToday ? <Icon n="check" size={18} sw={2.4} /> : <Icon n="spark" size={18} />}</span>
      <span class="tx"><small>{lessonToday ? 'Lesson done today' : 'Today’s lesson'}</small><b>{nx ? CURRICULUM[cat][nx.ch][1][nx.l] : 'Review set'}</b></span>
      <Icon n="chevR" size={18} />
    </a>

    <Recap s={s} />

    <Section title="Community" action={<a href="#/community">Open</a>}><Pulse ses={ses} /></Section>
  </div>;
}
