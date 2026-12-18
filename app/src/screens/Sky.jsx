import { useStore, todaysPromises, toggleKept, integrity, integritySeries, streaks, billSummary, fmtMin, dk, weekStars } from '../store.js';
import { pushScore } from '../api.js';
import { Head, Sec, Star, Spark } from '../ui.jsx';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function Sky() {
  const s = useStore(), k = dk(), now = new Date();
  const today = todaysPromises(s, k), log = s.log[k] || {};
  const kept = today.filter(p => log[p.id] === 'kept').length;
  const integ = integrity(s), st = streaks(s), bill = billSummary(s);
  const closed = !!s.shutdowns[k];
  const evening = now.getHours() >= 18;
  const line = integ.pct == null
    ? <>Keep your first promise. <span class="b">The record starts today.</span></>
    : <>You kept {integ.kept} of {integ.total} promises. <span class="b">{integ.pct >= 80 ? 'Keep the run going.' : integ.pct >= 50 ? 'Close the gap this week.' : 'Start with one you can keep.'}</span></>;
  const tap = id => { toggleKept(id); pushScore(); if (navigator.vibrate) navigator.vibrate(8); };

  return <div class="page">
    <Head right={<a href="#/me">{`${DAYS[now.getDay()]} · ${now.getDate()} ${MON[now.getMonth()]}`}</a>} />
    <div class="lbl b" style={{ marginTop: 26 }}>Integrity · last 30 days</div>
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 8 }}>
      <span class="silver" style={{ fontSize: 132, lineHeight: .8, letterSpacing: '-.07em', marginLeft: -4 }}>
        {integ.pct == null ? '—' : integ.pct}{integ.pct != null && <span style={{ fontSize: 36, letterSpacing: '-.02em', verticalAlign: 'top', lineHeight: 1.3 }}>%</span>}
      </span>
      <Spark values={integritySeries(s)} />
    </div>
    <p style={{ margin: '22px 0 0', fontSize: 25, fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.03em' }}>{line}</p>

    <a href="#/streak" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, padding: '14px 0', borderTop: '1px solid var(--hair)', borderBottom: '1px solid var(--hair)', textDecoration: 'none', color: 'inherit' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Star size={16} fill={st.keptToday ? '#397DFF' : '#4A5670'} /><span class="lbl">Streak</span></span>
      <span><span class="silver" style={{ fontSize: 24, letterSpacing: '-.03em' }}>{st.current} {st.current === 1 ? 'day' : 'days'}</span><span class="note" style={{ marginLeft: 10 }}>{weekStars(s)} stars this week</span></span>
    </a>

    <Sec n="01" right={today.length ? `${kept} of ${today.length} kept` : null}>Today</Sec>
    <div>
      {today.length === 0 && <p class="sub">Nothing scheduled today. <a href="#/promises">Add a promise</a>.</p>}
      {today.map(p => {
        const on = log[p.id] === 'kept', miss = log[p.id] === 'missed';
        return <button class={'row' + (on ? ' on' : '')} onClick={() => !miss && !closed && tap(p.id)} aria-pressed={on} disabled={miss || closed}>
          <span class="time">{p.time || '—'}</span>
          <span class="tt">{p.title}</span>
          <span class="st">{on ? <><Star />Kept</> : miss ? 'Sent to Bill' : 'Tap when done'}</span>
        </button>;
      })}
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
      <a class="link" href="#/promises">Edit promises</a>
      <a class="link" href="#/reach">Reaching for your phone?</a>
    </div>

    <a href="#/bill" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, padding: '14px 0', borderTop: '1px solid var(--hair)', textDecoration: 'none', color: 'inherit' }}>
      <span class="lbl"><span class="b" style={{ marginRight: 10 }}>02</span>Owed to future you</span>
      <span class="silver" style={{ fontSize: 24, letterSpacing: '-.03em' }}>{fmtMin(bill.balance)}</span>
    </a>
    <a href={closed ? '#/shutdown' : '#/shutdown'} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderTop: '1px solid var(--hair)', textDecoration: 'none', color: 'inherit' }}>
      <span class="lbl"><span class="b" style={{ marginRight: 10 }}>03</span>{closed ? 'Day closed' : 'Close the day'}</span>
      <span class="note" style={{ color: evening && !closed ? '#8DB5FF' : undefined }}>{closed ? 'See you tomorrow' : evening ? 'Ready when you are →' : 'Tonight →'}</span>
    </a>
    <a href="#/modules" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderTop: '1px solid var(--hair)', textDecoration: 'none', color: 'inherit' }}>
      <span class="lbl"><span class="b" style={{ marginRight: 10 }}>04</span>Pro modules & report</span>
      <span class="note">→</span>
    </a>
  </div>;
}
