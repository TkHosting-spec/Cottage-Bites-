import { addToCalendar } from '../device.js';
import { track } from '../telemetry.js';
// Goals: everything about where you're going and how it's going.
// Roadmap (dream → 12 months → 90 days → this month, and dated stepping stones), Today (daily actions),
// Lessons (the skill path) and Progress (streak history, insights, league comparison, charts, growth timeline).
import { useEffect, useState } from 'preact/hooks';
import { useStore, update, uid, dk, addDays, parseDk, streaks, progressDay, weekPoints } from '../store.js';
import { insights, timeline } from '../progress.js';
import { useSession, saveMe, league } from '../api.js';
import { AppBar, Section, Seg, Sheet, Icon, Empty, toast } from '../ui.jsx';
import { useRemember, useLoad, SkelCard, ago } from '../kit.jsx';
import { useLive, newActivity } from '../live.js';
import { haptic, burst, Count } from '../fx.jsx';
import { celebrate } from '../celebrate.jsx';
import { Day, Month, Year } from './Score.jsx';
import Learn from './Learn.jsx';

const daysTo = due => Math.round((Date.parse(due + 'T12:00') - Date.parse(dk() + 'T12:00')) / 864e5);
const dueText = (due, done) => { if (!due) return ''; const n = daysTo(due), d = parseDk(due).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); return done ? d : n < 0 ? `${d} · ${-n}d overdue` : n === 0 ? `${d} · today` : `${d} · ${n}d left`; };

// ---------- the goal ladder: the user's own words, editable
function GoalSheet({ open, onClose }) {
  const s = useStore(), ses = useSession(), pf = s.profile || {};
  const [v, setV] = useState({});
  useEffect(() => { if (open) setV({ dream: pf.dream || '', goal: pf.goal || '', target90: pf.target90 || '', priority: pf.priority || '', why: pf.why || '' }); }, [open]);
  const save = () => {
    update(d => { Object.entries(v).forEach(([k, x]) => { d.profile[k] = x.trim(); }); });
    if (ses && v.goal.trim() !== (pf.goal || '')) saveMe({ goal: v.goal.trim() }).catch(() => {});
    toast('Goals saved.'); onClose();
  };
  const F = [['dream', 'Your dream', 'The life you’re building toward', 200], ['goal', '12-month goal', 'What you want done a year from now', 120], ['target90', '90-day target', 'The next big checkpoint', 120], ['priority', 'This month’s priority', 'One thing that matters most now', 120], ['why', 'Why it matters', 'Shown on your briefing and widgets', 200]];
  return <Sheet open={open} onClose={onClose} title="Edit your goals">
    {F.map(([k, l, ph, n]) => <label class="field"><span>{l}</span><input class="input" maxLength={n} value={v[k] || ''} placeholder={ph} onInput={e => setV({ ...v, [k]: e.currentTarget.value })} /></label>)}
    <button class="btn primary block" style={{ marginTop: 16 }} onClick={save}>Save</button>
  </Sheet>;
}

// ---------- one stepping stone: title, optional target date, done, order
function StoneSheet({ stone, onClose }) {
  const [t, setT] = useState(stone.title || ''), [due, setDue] = useState(stone.due || '');
  const isNew = !stone.id;
  const save = () => {
    const title = t.trim(); if (!title) return;
    update(d => { d.milestones = d.milestones || []; const x = d.milestones.find(m => m.id === stone.id);
      if (x) Object.assign(x, { title, due: due || '' }); else d.milestones.push({ id: uid(), title, due: due || '', done: false, doneAt: 0 }); });
    toast(isNew ? 'Stepping stone added.' : 'Saved.'); onClose();
  };
  const move = dir => update(d => { const a = d.milestones, i = a.findIndex(m => m.id === stone.id), j = i + dir; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; });
  return <Sheet open onClose={onClose} title={isNew ? 'New stepping stone' : 'Stepping stone'}>
    <label class="field"><span>What’s the milestone?</span><input class="input" autoFocus={isNew} maxLength={90} value={t} onInput={e => setT(e.currentTarget.value)} placeholder="e.g. First 10 customers" /></label>
    <label class="field"><span>Target date (optional)</span><input class="input" type="date" value={due} min={isNew ? dk() : undefined} onInput={e => setDue(e.currentTarget.value)} /></label>
    {!isNew && <div class="btns"><button class="btn secondary" onClick={() => move(-1)} aria-label="Move earlier"><Icon n="up2" size={17} />Earlier</button><button class="btn secondary" onClick={() => move(1)} aria-label="Move later"><Icon n="dn2" size={17} />Later</button></div>}
    {!isNew && stone.due && !stone.done && <button class="btn outline block" style={{ marginBottom: 10 }} onClick={() => addToCalendar({ title: 'Proof: ' + stone.title, date: stone.due, note: 'A stepping stone toward your goal in Proof.' })}><Icon n="cal" size={17} />Add deadline to calendar</button>}
    <div class="btns">
      {!isNew && <button class="btn danger" onClick={() => { if (!confirm('Delete this stepping stone?')) return; update(d => { d.milestones = d.milestones.filter(m => m.id !== stone.id); }); toast('Deleted.'); onClose(); }}>Delete</button>}
      <button class="btn primary" disabled={!t.trim()} onClick={save}>Save</button>
    </div>
  </Sheet>;
}

function Roadmap({ s }) {
  const pf = s.profile || {}, ms = s.milestones || [], done = ms.filter(m => m.done).length, next = ms.find(m => !m.done);
  const [goalOpen, setGoalOpen] = useState(false), [stone, setStone] = useState(null);
  const tick = (e, m) => {
    haptic(12); if (!m.done) burst(e.currentTarget, 12);
    update(d => { const x = d.milestones.find(y => y.id === m.id); x.done = !x.done; x.doneAt = x.done ? Date.now() : 0; if (x.done) track('stone_done'); });
    if (!m.done) { toast('Stepping stone reached.'); const left = ms.filter(x => !x.done).length - 1;
      setTimeout(() => celebrate([{ kind: 'badge', id: left ? 'stone' : 'roadmap', title: left ? 'Stepping stone reached' : 'Roadmap complete', text: m.title, icon: left ? 'target' : 'trophy', left }]), 350); }
  };
  const ladder = [['12 months', pf.goal], ['90 days', pf.target90], ['This month', pf.priority]].filter(x => x[1]);
  return <>
    <div class="card dream">
      <div class="vi-h"><span class="kicker">Your dream</span><button class="link-btn" style={{ marginTop: 0 }} onClick={() => setGoalOpen(true)}><Icon n="edit" size={14} />Edit</button></div>
      {pf.dream ? <p class="vi-dream">“{pf.dream}”</p> : <p class="body" style={{ margin: '8px 0 0' }}>Write the life you’re working toward. It shows on your briefing and your widgets.</p>}
      {pf.why && <p class="note" style={{ margin: '10px 0 0' }}>Why it matters: {pf.why}</p>}
    </div>
    {ladder.length > 0 ? <div class="ladder">{ladder.map(([l, g], i) => <div class="rung" style={{ animationDelay: i * .06 + 's' }}><small>{l}</small><b>{g}</b></div>)}</div>
      : <button class="card share-line" style={{ marginTop: 12 }} onClick={() => setGoalOpen(true)}><span>Add your 12-month goal and 90-day target</span><Icon n="plus" size={18} /></button>}

    <Section title="Stepping stones" action={<button aria-label="Add a stepping stone" onClick={() => setStone({})}><Icon n="plus" size={15} /> Add</button>}>
      {ms.length === 0 ? <div class="card"><Empty icon="flag" title="No stepping stones yet" text="Break your 90-day target into 3–6 milestones you can tick off. Give them dates if you want a countdown."><button class="btn primary sm" onClick={() => setStone({})}>Add the first one</button></Empty></div>
        : <>
          <div class="card journey" style={{ '--p': Math.round(done / ms.length * 100) }}>
            <span class="jr-ring" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" class="jr-bg" /><circle cx="32" cy="32" r="27" class="jr-fg" pathLength="100" style={{ strokeDasharray: `${Math.round(done / ms.length * 100)} 100` }} /></svg><b>{Math.round(done / ms.length * 100)}<small>%</small></b></span>
            <span class="tx"><small>{done} of {ms.length} stepping stones reached</small><b>{next ? next.title : 'Every stone reached'}</b><em>{next ? (dueText(next.due, false) ? 'Next · ' + dueText(next.due, false) : 'Your next stone') : 'Time to set the next 90 days'}</em></span>
          </div>
          <ol class="road">{ms.map((m, i) => { const late = !m.done && m.due && daysTo(m.due) < 0;
            return <li class={'stop' + (m.done ? ' done' : '') + (m === next ? ' next' : '') + (late ? ' late' : '')} style={{ animationDelay: i * .05 + 's' }}>
              <button class="stop-dot" onClick={e => tick(e, m)} aria-pressed={m.done} aria-label={m.done ? `Mark “${m.title}” not done` : `Mark “${m.title}” reached`}>{m.done ? <Icon n="check" size={15} sw={2.6} /> : i + 1}</button>
              <button class="stop-body" onClick={() => setStone(m)} aria-label={`Edit “${m.title}”`}>
                <b>{m.title}</b>{(m.due || m === next) && <small>{m === next && !m.done ? 'Next · ' : ''}{dueText(m.due, m.done) || (m === next ? 'No date set' : '')}</small>}
              </button>
            </li>; })}</ol>
        </>}
    </Section>
    <a class="row-link" href="#/story"><Icon n="heart" size={16} />Your full story and answers<Icon n="chevR" size={15} /></a>
    <GoalSheet open={goalOpen} onClose={() => setGoalOpen(false)} />
    {stone && <StoneSheet stone={stone} onClose={() => setStone(null)} />}
  </>;
}

function Today({ s }) {
  const [k, setK] = useState(dk()), isToday = k === dk();
  return <>
    <div class="daynav">
      <button class="icon-btn" aria-label="Previous day" onClick={() => setK(addDays(k, -1))}><Icon n="chevL" size={18} /></button>
      <b>{isToday ? 'Today' : parseDk(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</b>
      <button class="icon-btn" aria-label="Next day" disabled={isToday} onClick={() => !isToday && setK(addDays(k, 1))}><Icon n="chevR" size={18} /></button>
    </div>
    <Day s={s} k={k} />
    <p class="note" style={{ margin: '12px 4px 0' }}>Your streak goes up only when you finish a lesson (lessons need a connection). You can skip up to 4 days in a row; skip a 5th and it resets. Daily actions count toward your score.</p>
  </>;
}

// ---------- streak: current run, best, every day of progress over the last 12 weeks, and a gentle comeback
function StreakCard({ s }) {
  const st = streaks(s), today = dk(), wd = (new Date().getDay() + 6) % 7;
  const start = addDays(today, -(7 * 11 + wd));
  const cells = Array.from({ length: 84 }, (_, i) => { const k = addDays(start, i); return { k, on: k <= today && progressDay(s, k), future: k > today, today: k === today }; });
  return <div class="card streak-card">
    <div class="sc-top">
      <span class="sc-n"><b><Count v={st.current} /></b><small>day streak</small></span>
      <span class="sc-side"><span><b>{st.best}</b><small>best</small></span><span><b>{st.total}</b><small>days of progress</small></span></span>
    </div>
    <div class="heat" role="img" aria-label={`Days of progress over the last 12 weeks: ${cells.filter(c => c.on).length}`}>{cells.map(c => <i class={(c.on ? 'on' : '') + (c.today ? ' td' : '') + (c.future ? ' fu' : '')} title={c.k} />)}</div>
    <p class="sc-line">{st.today ? 'Today counts. Nice work.' : st.current ? `Finish a lesson today to make it ${st.current + 1}.${st.missed ? ` You’ve skipped ${st.missed} day${st.missed > 1 ? 's' : ''}; ${st.left ? `skip ${st.left > 1 ? `${st.left} more` : 'one more'} and it still holds, skip ${st.left + 1} and it resets.` : 'skip today and it resets.'}` : ''}` : st.lastRun ? `Your ${st.lastRun}-day run is still in your record. Today can start the next one.` : 'Finish one lesson section today to start your streak.'}</p>
  </div>;
}

function Compare({ ses, s }) {
  const { data } = useLoad(ses ? 'league' : '', () => league());
  if (!ses || !data || !data.rows.length) return null;
  const pts = data.rows.map(r => r.stars).sort((a, b) => a - b), med = pts[Math.floor(pts.length / 2)], mine = (data.rows.find(r => r.id === data.me) || {}).stars ?? weekPoints(s);
  const top = pts[pts.length - 1] || 1;
  return <Section title={`You vs your ${data.leagueName} league`}><div class="card cmp">
    {[['You', mine, 'me'], ['League median', med, ''], ['Top this week', top, 'top']].map(([l, v, c]) => <div class={'cmp-row ' + c}><span>{l}</span><span class="cmp-bar"><b style={{ width: Math.max(3, Math.round(v / Math.max(top, 1) * 100)) + '%' }} /></span><b>{v}</b></div>)}
    <p class="note" style={{ margin: '10px 0 0' }}>{mine >= med ? 'You’re ahead of half your league this week.' : `${med - mine + 1} points puts you above the median.`} Points come from your daily score and lessons.</p>
  </div></Section>;
}

function Progress({ s }) {
  const ses = useSession(), ins = insights(s), tl = timeline(s), [all, setAll] = useState(false);
  return <>
    <StreakCard s={s} />
    <Section title="Insights">
      {!ins.ready ? <div class="card"><p class="body">Log {ins.need} more {ins.need === 1 ? 'day' : 'days'} of your daily actions and insights about your patterns appear here.</p></div>
        : ins.items.length === 0 ? <div class="card"><p class="body">No strong patterns yet. Keep logging: insights show up when something in your week stands out.</p></div>
        : <div class="card flush">{ins.items.map(x => <a class="li" href={x.ask ? '#/mentor?q=' + encodeURIComponent(x.ask) : undefined}><span class="ic"><Icon n={x.icon} /></span><span class="tx"><b>{x.title}</b><small>{x.text}</small></span>{x.ask && <span class="chev"><Icon n="mentor" size={17} /></span>}</a>)}</div>}
    </Section>
    <Compare ses={ses} s={s} />
    <Section title="This month"><Month s={s} /></Section>
    <Section title="This year"><Year s={s} /></Section>
    <Section title="Growth timeline">
      <ol class="tline">{(all ? tl : tl.slice(0, 6)).map(e => <li><span class="tl-ic"><Icon n={e.icon} size={15} /></span><span class="tx"><b>{e.title}</b>{e.text && <small>{e.text}</small>}</span><time>{ago(e.ts)}</time></li>)}</ol>
      {tl.length > 6 && <button class="link-btn" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${tl.length}`}</button>}
    </Section>
  </>;
}

const TABS = [['roadmap', 'Roadmap'], ['today', 'Today'], ['lessons', 'Lessons'], ['progress', 'Progress']];
export default function Goals() {
  const s = useStore(), ses = useSession(), live = useLive();
  const q = new URLSearchParams(location.hash.split('?')[1] || '').get('t');
  const [tab, setTab] = useRemember('goals', 'roadmap');
  useEffect(() => { if (q && TABS.some(t => t[0] === q)) { setTab(q); history.replaceState(null, '', '#/goals'); } }, [q]);
  return <div class="page">
    <AppBar back="home" title="Goals" signedIn={!!ses} bell={newActivity(live)} name={ses ? ses.user.name : s.profile.name} />
    <Seg value={tab} onChange={setTab} label="Goals" options={TABS} />
    <div class="seg-body" key={tab}>{tab === 'roadmap' ? <Roadmap s={s} /> : tab === 'today' ? <Today s={s} /> : tab === 'lessons' ? <Learn embedded /> : <Progress s={s} />}</div>
  </div>;
}
