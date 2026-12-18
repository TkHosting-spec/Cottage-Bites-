import { useEffect, useState } from 'preact/hooks';
import { useStore, billSummary, fmtMin, pay, DAY, INTEREST, INTEREST_CAP_DAYS } from '../store.js';
import { pushScore } from '../api.js';
import { Top, Section, Row, Sheet, Empty, toast } from '../ui.jsx';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function Chart({ s }) {
  const W = 300, H = 64, pts = [];
  for (let i = 6; i >= 0; i--) {
    const t = Date.now() - i * DAY;
    const charged = s.bill.filter(x => x.ts <= t).reduce((a, x) => a + x.minutes, 0);
    const paid = s.payments.filter(x => x.ts <= t).reduce((a, x) => a + x.minutes, 0);
    pts.push(Math.max(0, charged - paid));
  }
  const max = Math.max(60, ...pts), xy = pts.map((v, i) => [i / 6 * W, H - 4 - v / max * (H - 12)]);
  const line = xy.map(p => p.map(n => n.toFixed(0)).join(',')).join(' '), [ex, ey] = xy[6];
  return <svg role="img" aria-label="Balance over the last seven days" width="100%" viewBox={`-4 0 ${W + 8} ${H + 18}`} style={{ display: 'block', marginTop: 16, overflow: 'visible' }}>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#397DFF" stop-opacity=".28" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></linearGradient></defs>
    <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,.08)" />
    <polygon points={`0,${H} ${line} ${ex},${H}`} fill="url(#lg)" />
    <polyline class="draw" points={line} fill="none" stroke="#8DB5FF" stroke-width="1.8" />
    <circle class="pulse" cx={ex} cy={ey} r="7" fill="#397DFF" opacity=".35" /><circle cx={ex} cy={ey} r="3" fill="#E9EEF6" />
    <text x="0" y={H + 15} fill="#6B768C" font-size="11">7 days ago</text>
    <text x={W} y={H + 15} fill="#8DB5FF" font-size="11" text-anchor="end">Today</text>
  </svg>;
}

export default function Bill() {
  const s = useStore(), b = billSummary(s);
  const [open, setOpen] = useState(false), [mins, setMins] = useState(30), [timer, setTimer] = useState(null);
  const charges = s.bill.filter(x => x.remaining > 0).sort((a, c) => c.ts - a.ts).slice(0, 10);
  const doPay = m => { pay(m); pushScore(); setOpen(false); toast(`Paid ${fmtMin(m)}. The Bill is smaller.`); };
  return <div class="page">
    <Top back="tools" title="The Bill" sub="Time you owe yourself for promises you skipped." />
    <div class="card">
      <div class="kicker">Balance owed</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
        <span class="big-num">{fmtMin(b.balance)}</span>
        <span class="faint" style={{ fontSize: 14 }}>{b.interest > 0 ? `includes ${fmtMin(b.interest)} interest` : 'no interest yet'}</span>
      </div>
      <Chart s={s} />
    </div>
    {timer ? <PayTimer t={timer} onDone={m => { setTimer(null); m > 0 && doPay(m); }} />
      : b.balance > 0 && <button class="btn primary block cta" onClick={() => setOpen(true)}>Pay it off</button>}

    <Section title="Charges" action={<span class="faint" style={{ fontSize: 13 }}>+{fmtMin(b.addedWeek)} / −{fmtMin(b.paidWeek)} this week</span>}>
      <div class="card flush">
        {charges.length === 0 ? <Empty icon="check" title="You owe nothing" text="Keep your promises and it stays that way." />
          : charges.map(x => { const d = new Date(x.ts); return <Row lead={<span class="ic num" style={{ width: 44, fontSize: 13 }}>{d.getDate()} {MON[d.getMonth()]}</span>} title={x.title.replace(/^Skipped: /, '')} sub="Skipped" value={fmtMin(x.remaining)} chev={false} disabled />; })}
      </div>
    </Section>
    <Section title="How it works">
      <div class="card"><p class="body">Each skipped promise adds its time here. Unpaid time grows {INTEREST * 100}% a day, for up to {INTEREST_CAP_DAYS} days. Pay it back by doing focused work: start a timer, or log time you already put in.</p></div>
    </Section>

    <Sheet open={open} onClose={() => setOpen(false)} title="Pay it off">
      <p class="body" style={{ marginTop: 4 }}>Do the work now. Start a timer, or log time you already put in today.</p>
      <div class="field"><span>How long?</span><div class="chips">{[15, 30, 60, 90].map(m => <button class={'chip' + (mins === m ? ' on' : '')} aria-pressed={mins === m} onClick={() => setMins(m)}>{m} min</button>)}</div></div>
      <div class="btns"><button class="btn primary" onClick={() => { setTimer({ start: Date.now(), mins }); setOpen(false); }}>Start timer</button><button class="btn secondary" onClick={() => doPay(mins)}>I already did it</button></div>
    </Sheet>
  </div>;
}

function PayTimer({ t, onDone }) {
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, []);
  const left = Math.max(0, t.mins * 60 - Math.floor((Date.now() - t.start) / 1000)), done = Math.floor((Date.now() - t.start) / 60000);
  useEffect(() => { if (left === 0) onDone(t.mins); }, [left === 0]);
  return <div class="card alert" style={{ marginTop: 12, textAlign: 'center' }}>
    <div class="kicker" style={{ color: '#8DB5FF' }}>Paying it off</div>
    <div class="big-num" style={{ marginTop: 8 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
    <button class="btn secondary block" style={{ marginTop: 16 }} onClick={() => onDone(done)}>Stop and log {done} min</button>
  </div>;
}
