import { useStore, update, todaysPromises, toggleKept, integrity, streaks, billSummary, fmtMin, dk, weekStars, PTS } from '../store.js';
import { pushScore } from '../api.js';
import { Top, Section, Row, Ring, Empty, Icon } from '../ui.jsx';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function Today() {
  const s = useStore(), k = dk(), now = new Date();
  const today = todaysPromises(s, k), log = s.log[k] || {};
  const kept = today.filter(p => log[p.id] === 'kept').length, open = today.filter(p => !log[p.id]).length;
  const integ = integrity(s), st = streaks(s), bill = billSummary(s);
  const closed = !!s.shutdowns[k], evening = now.getHours() >= 18;
  const tap = id => { toggleKept(id); pushScore(); if (navigator.vibrate) navigator.vibrate(8); };

  const headline = !today.length ? 'Nothing planned today' : kept === today.length ? 'Every promise kept' : `${open} still to keep`;
  const hint = !today.length ? 'Add a promise to start your record.'
    : kept === today.length ? (closed ? 'Day closed. See you tomorrow.' : 'Close the day tonight for +15 stars.')
    : !st.keptToday && st.current > 0 ? `Keep one to protect your ${st.current}-day streak.`
    : 'Tap a promise when it’s done. Skipped ones go to The Bill tonight.';

  return <div class="page">
    <Top title="Today" sub={`${DAYS[now.getDay()]} ${now.getDate()} ${MON[now.getMonth()]}`}
      action={<a class="tag" href="#/streak" aria-label={`Streak: ${st.current} days`}><Icon n="flame" size={17} />{st.current}</a>} />

    {!s.introDone && <div class="card alert" style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span class="kicker" style={{ color: '#8DB5FF' }}>How Kept works</span>
        <button class="icon-btn" style={{ width: 34, height: 34, borderRadius: 10 }} aria-label="Got it" onClick={() => update(d => { d.introDone = true; })}><Icon n="x" size={16} /></button></div>
      {[['check', 'Tick each promise when you keep it.'], ['bill', 'Skip one and its time goes on The Bill, with interest.'], ['flame', 'Keep one a day to grow your streak and climb the league.']].map(([i, t]) =>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 12 }}><span style={{ color: '#8DB5FF' }}><Icon n={i} size={18} /></span><span class="muted" style={{ fontSize: 15 }}>{t}</span></div>)}
    </div>}

    <div class="card hero">
      <Ring value={kept} total={today.length} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-.02em' }}>{headline}</div>
        <p class="body" style={{ marginTop: 6, fontSize: 14 }}>{hint}</p>
      </div>
    </div>
    <div class="stats">
      <a class="stat" href="#/streak"><b>{integ.pct == null ? '–' : integ.pct + '%'}</b><span>Kept · 30 days</span></a>
      <a class="stat" href="#/bill"><b class={bill.balance ? 'accent' : ''}>{fmtMin(bill.balance)}</b><span>On The Bill</span></a>
      <a class="stat" href="#/league"><b>{weekStars(s)}</b><span>Stars this week</span></a>
    </div>

    <Section title="Today’s promises" action={<a href="#/promises">Edit</a>}>
      <div class="card flush">
        {today.length === 0 ? <Empty icon="list" title="No promises today" text="Small and specific works best: “Read ten pages”, “No spending after ten”."><a class="btn primary" href="#/promises">Add a promise</a></Empty>
          : today.map(p => {
            const on = log[p.id] === 'kept', miss = log[p.id] === 'missed';
            return <button class={'li' + (on ? ' kept' : '')} onClick={() => !miss && !closed && tap(p.id)} aria-pressed={on} disabled={miss || closed}>
              <span class={'ck' + (on ? ' on' : miss ? ' miss' : '')}>{on && <Icon n="check" size={16} sw={2.6} />}</span>
              <span class="tx"><b>{p.title}</b><small>{miss ? `Skipped · ${p.cost} min on The Bill` : p.time ? `By ${p.time}` : 'Any time today'}</small></span>
              {on && <span class="val accent">+{PTS.keep}</span>}
            </button>;
          })}
      </div>
    </Section>

    <Section title="Next">
      <div class="card flush">
        <Row href="#/shutdown" icon="moon" title={closed ? 'Day closed' : 'Close the day'} sub={closed ? 'Tomorrow’s first hour is planned' : evening ? 'Ready when you are · 2 minutes · +15 stars' : 'Tonight · review and plan tomorrow'} />
        <Row href="#/reach" icon="phone" title="Reaching for your phone?" sub="Wait it out with a 90-second timer" />
        {bill.balance > 0 && <Row href="#/bill" icon="bill" title="Pay off The Bill" sub={`${fmtMin(bill.balance)} owed to future you`} />}
      </div>
    </Section>
  </div>;
}
