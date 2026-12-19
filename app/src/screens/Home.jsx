// Home answers five questions at a glance, in this order: what am I building, how am I doing (streak, level, league),
// what do I do today, which challenge am I in, and what does my mentor think. Community sits last, compact.
import { useEffect, useRef, useState } from 'preact/hooks';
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
import { XmasCard } from '../xmas.jsx';
import { xmas, xmasGreeting } from '../season.js';

const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)); return m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };

// The hero: the life they're building. Their own goal written in word by word, the day count, a glowing path of
// their stepping stones climbing to the crown. Minimal on purpose: nothing competes with the goal. Only their own words.
function PathArt({ ms, pct }) {
  const ref = useRef(null), [pts, setPts] = useState([]), [len, setLen] = useState(0);
  const n = Math.min(ms.length, 6), list = ms.length ? ms.slice(0, 6) : [null, null, null], k = list.length;
  useEffect(() => { const el = ref.current; if (!el) return; const L = el.getTotalLength(); setLen(L);
    setPts(list.map((_, i) => { const q = el.getPointAtLength(L * (.12 + .7 * i / Math.max(1, k - 1))); return [q.x, q.y]; })); }, [k]);
  const at = ms.findIndex(m => !m.done), lit = len * (.12 + .7 * (at < 0 ? 1 : at / Math.max(1, k - 1)) + (at < 0 ? .18 : 0));
  return <svg class="h2-path" viewBox="0 0 340 120" aria-hidden="true">
    <defs><linearGradient id="h2g" x1="0" x2="1"><stop offset="0" stop-color="#397DFF" stop-opacity=".2" /><stop offset="1" stop-color="#CFE0FF" /></linearGradient>
      <radialGradient id="h2s"><stop offset="0" stop-color="#fff" /><stop offset=".35" stop-color="#8DB5FF" stop-opacity=".7" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></radialGradient></defs>
    <path class="h2-rail" d="M8 112 C 80 112, 110 84, 160 74 S 250 46, 300 22" />
    <path ref={ref} class="h2-lit" d="M8 112 C 80 112, 110 84, 160 74 S 250 46, 300 22" style={{ strokeDasharray: len || 1, strokeDashoffset: len ? len - (ms.length ? lit : 0) : 1 }} />
    <path class="h2-run" d="M8 112 C 80 112, 110 84, 160 74 S 250 46, 300 22" />
    {pts.map(([x, y], i) => { const m = list[i], done = m && m.done, here = i === at;
      return <g key={i} class={'h2-node' + (done ? ' done' : '') + (here ? ' here' : '') + (!m ? ' ghost' : '')} style={{ animationDelay: .5 + i * .12 + 's' }}>
        {here && <circle cx={x} cy={y} r="11" class="h2-pulse" />}
        <circle cx={x} cy={y} r={here ? 5.5 : 4} />
      </g>; })}
    <circle cx="306" cy="18" r="26" fill="url(#h2s)" class="h2-sun" />
    <image href="/icons/crown.png" x="291" y="2" width="30" height="30" class="h2-crown" style={{ opacity: .45 + .55 * pct / 100 }} />
  </svg>;
}
function Vision({ s, st }) {
  const pf = s.profile || {}, ms = s.milestones || [], done = ms.filter(m => m.done).length;
  if (!pf.dream && !pf.goal && !ms.length) return <a class="card hero2 empty" href="#/goals"><span class="h2-aura" aria-hidden="true" />
    <span class="kicker">The life you’re building</span><b class="h2-goal">Start with the life you want.</b>
    <small class="h2-dream">Write your goal and the stepping stones to it. Everything in Proof is built around it.</small>
    <span class="btn primary sm" style={{ marginTop: 16 }}>Set my goal <Icon n="chevR" size={15} /></span></a>;
  const pct = ms.length ? Math.round(done / ms.length * 100) : 0, day = Math.max(1, Math.floor((Date.now() - (s.createdAt || Date.now())) / 864e5) + 1);
  const goal = String(pf.goal || pf.dream || ''), words = goal.split(/\s+/).filter(Boolean);
  return <section class="card hero2" aria-label="The life you’re building">
    <span class="h2-aura" aria-hidden="true" /><span class="h2-sweep" aria-hidden="true" />
    <div class="h2-top">
      <a class={'h2-streak' + (st.current > 0 ? ' lit' : '')} href="#/goals?t=progress" aria-label={`${st.current} day streak`}>
        <span class="h2-sf"><i class="h2-orbit" /><StreakFig fig={figureOf(s)} n={st.current} lit={st.current > 0} size={22} /></span>
        <b><Count v={st.current} /></b><small>{st.current === 1 ? 'day' : 'days'}</small>
      </a>
      <a class="h2-map" href="#/goals">Roadmap <Icon n="chevR" size={13} /></a></div>
    <span class="kicker h2-k">The life you’re building</span>
    <div class="h2-day"><span class="h2-dl">Day</span><b><Count v={day} dur={1100} /></b><span class="h2-dof">of building it</span></div>
    <h2 class="h2-goal">{words.map((w, i) => <span key={i} style={{ animationDelay: .25 + i * .06 + 's' }}>{w} </span>)}</h2>
    {pf.dream && pf.goal && pf.dream !== pf.goal && <p class="h2-dream">“{pf.dream}”</p>}
    {pf.why && <p class="h2-why"><b>Why:</b> {pf.why}</p>}
    <PathArt ms={ms} pct={pct} />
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
    <AppBar kicker={xmas() ? xmasGreeting(xmas()) : greeting()} title={firstName(s.profile.name || (ses && ses.user.name)) || 'Welcome'}
      signedIn={!!ses} bell={newActivity(live)} name={ses ? ses.user.name : s.profile.name} />

    <VerifyBanner />
    <Vision s={s} st={st} />
    <XmasCard name={firstName(s.profile.name || (ses && ses.user.name))} />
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
