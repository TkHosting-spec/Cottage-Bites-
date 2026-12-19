import { useState } from 'preact/hooks';
import { useStore, dk, addDays, parseDk, planFor, fraction, setActual, fmtAmount, fmtTarget, dayScore, dayDone, monthSeries, yearSeries, avg, streaks, nudge, rangeTotals, keptPct, UNITS, fmtMin } from '../store.js';
import { mentorById } from '../mentors.js';
import { pushScore } from '../api.js';
import { Top, Section, Sheet, Icon, Orb, Seg, Empty, toast, Dial } from '../ui.jsx';
import { burst, haptic, Count } from '../fx.jsx';

function LogSheet({ item, k, onClose }) {
  const s = useStore(); const cur = item ? (s.log[k] || {})[item.id] || 0 : 0;
  const [v, setV] = useState(null);
  if (!item) return null;
  const val = v ?? cur, step = item.unit === 'min' ? 15 : item.unit === 'km' ? 1 : 1;
  const save = x => { setActual(item.id, Math.max(0, x), k); pushScore(); onClose(); if (x >= item.target) haptic(14); toast(x >= item.target ? 'Done. That’s proof.' : 'Logged.'); };
  return <Sheet open onClose={onClose} title={item.title}>
    <p class="muted" style={{ margin: '0 0 16px', fontSize: 14 }}>Planned: {fmtTarget(item)}</p>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
      <button class="icon-btn" aria-label="Less" onClick={() => setV(Math.max(0, val - step))}>–</button>
      <div style={{ minWidth: 140, textAlign: 'center' }}><div class="big-num" style={{ fontWeight: 300 }}>{item.unit === 'min' ? fmtMin(val) : val}</div><div class="faint" style={{ fontSize: 13, marginTop: 6 }}>{item.unit === 'min' ? 'time spent' : UNITS[item.unit] || ''}</div></div>
      <button class="icon-btn" aria-label="More" onClick={() => setV(val + step)}><Icon n="plus" /></button>
    </div>
    <div class="chips" style={{ justifyContent: 'center', marginTop: 18 }}>
      {[0.5, 1, 1.5].map(x => { const t = Math.round(item.target * x); return <button class={'chip' + (val === t ? ' on' : '')} onClick={() => setV(t)}>{item.unit === 'min' ? fmtMin(t) : t}{x === 1 ? ' · plan' : ''}</button>; })}
    </div>
    <div class="btns"><button class="btn secondary" onClick={() => save(0)}>Clear</button><button class="btn primary" onClick={() => save(val)}>Save</button></div>
  </Sheet>;
}

export function TodayPlan({ s, k = dk(), title }) {
  const items = planFor(s, k), l = s.log[k] || {};
  const [open, setOpen] = useState(null);
  const tap = (p, e) => { if (p.unit === 'done') { const on = fraction(p, l[p.id]) < 1; setActual(p.id, on ? 1 : 0, k); pushScore(); if (on) { haptic(14); burst(e.currentTarget.querySelector('.ck')); } } else setOpen(p); };
  return <>
    <Section title={title || (k === dk() ? 'Plan → Proof' : 'That day')} action={<a href="#/plan">Edit actions</a>}>
      {items.length === 0 ? <div class="card"><Empty icon="list" title="No actions for this day" text="Add the daily actions that move your goal forward. Then log what you actually did."><a class="btn primary sm" href="#/plan">Add a daily action</a></Empty></div>
        : <div class="card flush">{items.map(p => { const v = l[p.id] || 0, f = fraction(p, v);
          return <button class={'li' + (f >= 1 ? ' kept' : '')} onClick={e => tap(p, e)} aria-label={`${p.title}: ${fmtAmount(p, v)} of ${fmtTarget(p)}`}>
            <span class={'ck' + (f >= 1 ? ' on' : '')}>{f >= 1 ? <Icon n="check" size={16} sw={2.6} /> : f > 0 ? <span style={{ fontSize: 10, fontWeight: 700, color: '#8DB5FF' }}>{Math.round(f * 100)}</span> : null}</span>
            <span class="tx"><b>{p.title}</b><small>Planned {fmtTarget(p)}{p.unit !== 'done' ? ` · Did ${fmtAmount(p, v)}` : ''}</small></span>
            {p.unit !== 'done' && <span class="chev"><Icon n="plus" size={18} /></span>}
          </button>; })}</div>}
    </Section>
    <LogSheet item={open} k={k} onClose={() => setOpen(null)} />
  </>;
}

export function Day({ s, k }) {
  const sc = dayScore(s, k), dd = dayDone(s, k), st = streaks(s), m = mentorById(s.mentorId, s.customMentor);
  const isToday = k === dk();
  return <>
    <div class="card hero" style={{ gap: 20 }}>
      <Dial value={sc} />
      <div style={{ minWidth: 0 }}>
        <div class="kicker">Proof score</div>
        <div style={{ fontSize: 18, fontWeight: 600, marginTop: 8 }}>{dd.total ? `${dd.done} of ${dd.total} done` : 'Nothing planned'}</div>
        <div class="muted" style={{ fontSize: 14, marginTop: 4 }}>{st.current ? `${st.current}-day streak` : 'Finish a lesson section to start a streak'}</div>
      </div>
    </div>
    <TodayPlan s={s} k={k} />
    {isToday && <a class="card" href="#/mentor" style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14, textDecoration: 'none', color: 'inherit' }}>
      <Orb m={m} size={38} /><span style={{ fontSize: 14, lineHeight: 1.45, color: '#C9D1DE', flex: 1 }}>{nudge(s)}</span><span class="chev faint"><Icon n="chevR" size={18} /></span></a>}
  </>;
}

export function Month({ s }) {
  const now = new Date(), y = now.getFullYear(), mo = now.getMonth();
  const series = monthSeries(s, y, mo), last = monthSeries(s, mo ? y : y - 1, mo ? mo - 1 : 11);
  const a = avg(series), b = avg(last), today = now.getDate();
  const from = dk(new Date(y, mo, 1)), totals = rangeTotals(s, from, dk());
  return <>
    <div class="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><div class="kicker">Average score</div><div class="big-num" style={{ marginTop: 6 }}>{a == null ? '–' : <Count v={a} />}<span class="faint" style={{ fontSize: 20 }}>{a != null ? '%' : ''}</span></div></div>
        {a != null && b != null && <span class="tag">{a >= b ? '▲' : '▼'} {Math.abs(a - b)} vs last month</span>}
      </div>
      {a == null ? <p class="chart-empty">No scored days this month yet. Plan a day under Today and its score shows up here.</p> : <>
      <div class="bars" style={{ marginTop: 16 }} role="img" aria-label="Daily scores this month">
        {series.map((v, i) => <div class={i + 1 === today ? 'today' : ''} style={{ '--i': i }}><b style={{ height: (v || 0) + '%' }} /></div>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginTop: 6 }} class="faint"><span>1 {now.toLocaleString(undefined, { month: 'short' })}</span><span>Today</span></div></>}
    </div>
    <Section title="This month, planned vs done">
      {totals.length === 0 ? <div class="card"><p class="body">Log a few days and your totals show up here.</p></div>
        : <div class="card">{totals.map(({ p, planned, did }, i) => <div style={{ marginTop: i ? 16 : 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 8 }}><span>{p.title}</span><span class="accent">{p.unit === 'min' ? `${fmtMin(did)} / ${fmtMin(planned)}` : `${did} / ${planned}`}</span></div>
          <div class="bar"><b style={{ width: Math.min(100, planned ? 100 * did / planned : 0) + '%' }} /></div></div>)}</div>}
    </Section>
  </>;
}

export function Year({ s }) {
  const y = new Date().getFullYear(), series = yearSeries(s, y), a = avg(series), st = streaks(s);
  const M = 'JFMAMJJASOND';
  return <>
    <div class="card">
      <div class="kicker">{y} average</div>
      <div class="big-num" style={{ marginTop: 6 }}>{a == null ? '–' : <Count v={a} />}<span class="faint" style={{ fontSize: 20 }}>{a != null ? '%' : ''}</span></div>
      {a == null ? <p class="chart-empty">Your monthly averages build up here as you score days.</p> : <>
      <div class="bars" style={{ marginTop: 16, gap: 8 }} role="img" aria-label="Average score by month">
        {series.map((v, i) => <div class={i === new Date().getMonth() ? 'today' : ''} style={{ '--i': i * 2 }}><b style={{ height: (v || 0) + '%' }} /></div>)}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>{[...M].map(c => <span class="faint" style={{ flex: 1, textAlign: 'center', fontSize: 11, fontWeight: 600 }}>{c}</span>)}</div></>}
    </div>
    <div class="stats">
      <div class="stat"><b><Count v={st.best} /></b><span>Best streak</span></div>
      <div class="stat"><b>{Object.keys(s.log).filter(k => k.startsWith(String(y))).length}</b><span>Days logged</span></div>
      <div class="stat"><b>{keptPct(s, 365) ?? '–'}{keptPct(s, 365) != null ? '%' : ''}</b><span>Year kept</span></div>
    </div>
    {s.profile.goal && <div class="card" style={{ marginTop: 10 }}><div class="kicker">Your 12-month goal</div><p style={{ margin: '8px 0 0', fontSize: 17, fontWeight: 600 }}>{s.profile.goal}</p>{s.profile.why && <p class="note" style={{ margin: '6px 0 0' }}>Because: {s.profile.why}</p>}</div>}
  </>;
}

export default function Score() {
  const s = useStore(), [view, setView] = useState('day'), [k, setK] = useState(dk());
  const d = parseDk(k), isToday = k === dk();
  const title = view === 'day' ? (isToday ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'long' })) : view === 'month' ? new Date().toLocaleString(undefined, { month: 'long' }) : String(new Date().getFullYear());
  return <div class="page">
    <Top title={title} sub={view === 'day' ? d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : 'Your plan vs your proof'}
      action={view === 'day' && <div style={{ display: 'flex', gap: 6 }}>
        <button class="icon-btn" aria-label="Previous day" onClick={() => setK(addDays(k, -1))}><Icon n="chevL" size={18} /></button>
        <button class="icon-btn" aria-label="Next day" disabled={isToday} style={{ opacity: isToday ? .35 : 1 }} onClick={() => !isToday && setK(addDays(k, 1))}><Icon n="chevR" size={18} /></button></div>} />
    <Seg value={view} onChange={setView} label="Range" options={[['day', 'Day'], ['month', 'Month'], ['year', 'Year']]} />
    <div style={{ marginTop: 16 }}>{view === 'day' ? <Day s={s} k={k} /> : view === 'month' ? <Month s={s} /> : <Year s={s} />}</div>
  </div>;
}
