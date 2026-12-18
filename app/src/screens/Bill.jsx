import { useEffect, useState } from 'preact/hooks';
import { useStore, billSummary, fmtMin, pay, DAY, INTEREST, INTEREST_CAP_DAYS } from '../store.js';
import { pushScore } from '../api.js';
import { Head, H1, Sub, Sec, Sheet, toast } from '../ui.jsx';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function Chart({ s }) {
  // balance at the end of each of the last 7 days (principal charged minus paid, before interest)
  const W = 342, H = 74, pts = [];
  for (let i = 6; i >= 0; i--) {
    const t = Date.now() - i * DAY;
    const charged = s.bill.filter(x => x.ts <= t).reduce((a, x) => a + x.minutes, 0);
    const paid = s.payments.filter(x => x.ts <= t).reduce((a, x) => a + x.minutes, 0);
    pts.push(Math.max(0, charged - paid));
  }
  const max = Math.max(60, ...pts);
  const xy = pts.map((v, i) => [i / 6 * (W - 40), H - 6 - v / max * (H - 16)]);
  const line = xy.map(p => p.map(n => n.toFixed(0)).join(',')).join(' ');
  const [ex, ey] = xy[6];
  return <svg role="img" aria-label="Bill balance over the last seven days" width="100%" viewBox={`0 0 ${W} ${H + 18}`} style={{ display: 'block', marginTop: 16, overflow: 'visible' }}>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#397DFF" stop-opacity=".28" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></linearGradient></defs>
    <line x1="0" y1={H} x2={W} y2={H} stroke="rgba(255,255,255,.1)" />
    <polygon points={`0,${H} ${line} ${ex},${H}`} fill="url(#lg)" />
    <polyline class="draw" points={line} fill="none" stroke="#8DB5FF" stroke-width="1.6" />
    <circle class="pulse" cx={ex} cy={ey} r="7" fill="#397DFF" opacity=".35" /><circle cx={ex} cy={ey} r="3" fill="#E9EEF6" />
    <text x="0" y={H + 14} fill="#5C6780" font-size="9" font-weight="600" letter-spacing="2">7 DAYS AGO</text>
    <text x={ex} y={H + 14} fill="#8DB5FF" font-size="9" font-weight="600" letter-spacing="2" text-anchor="middle">TODAY</text>
  </svg>;
}

export default function Bill() {
  const s = useStore(), b = billSummary(s);
  const [open, setOpen] = useState(false), [mins, setMins] = useState(60), [timer, setTimer] = useState(null);
  const open_ = s.bill.filter(x => x.remaining > 0).sort((a, c) => c.ts - a.ts).slice(0, 8);
  const doPay = m => { pay(m); pushScore(); setOpen(false); toast(`Paid ${fmtMin(m)}. The Bill is smaller.`); };
  const start = () => { setTimer({ start: Date.now(), mins }); setOpen(false); };
  return <div class="page">
    <Head right={<span>Statement</span>} />
    <H1>The Bill. <span class="b">With interest.</span></H1>
    <Sub>Every promise you skip is charged to your future self. Unpaid time grows {INTEREST * 100}% a day for up to {INTEREST_CAP_DAYS} days.</Sub>
    <div class="lbl b" style={{ marginTop: 24 }}>Balance owed</div>
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginTop: 8, flexWrap: 'wrap' }}>
      <span class="silver" style={{ fontSize: 70, lineHeight: .82, letterSpacing: '-.06em', whiteSpace: 'nowrap' }}>{fmtMin(b.balance)}</span>
      <span class="note" style={{ marginBottom: 4 }}>{b.interest > 0 ? `incl. ${fmtMin(b.interest)} interest` : 'no interest yet'}</span>
    </div>
    <Chart s={s} />
    <Sec n="01" right={`+${fmtMin(b.addedWeek)} · −${fmtMin(b.paidWeek)} this week`}>Charges</Sec>
    {open_.length === 0 && <p class="sub">Nothing owed. Keep it that way.</p>}
    {open_.map(x => { const d = new Date(x.ts); return <div class="row" style={{ cursor: 'default' }}>
      <span class="time lbl" style={{ letterSpacing: '.1em' }}>{`${d.getDate()} ${MON[d.getMonth()]}`}</span>
      <span class="tt">{x.title}</span>
      <span class="tab" style={{ fontWeight: 600 }}>{fmtMin(x.remaining)}</span>
    </div>; })}
    {timer ? <PayTimer t={timer} onDone={m => { setTimer(null); m > 0 && doPay(m); }} /> :
      <div class="btns"><button class="pill light" disabled={!b.balance} onClick={() => setOpen(true)}>Pay it off</button></div>}
    <Sheet open={open} onClose={() => setOpen(false)} label="Pay the bill">
      <div class="lbl b">Make a payment</div>
      <p class="sub" style={{ color: '#C9D1DE' }}>Do the work now. Start a timer, or log time you already put in today.</p>
      <div class="field"><span class="lbl">How long</span><div class="chips">{[15, 30, 60, 90].map(m => <button class={'chip' + (mins === m ? ' on' : '')} aria-pressed={mins === m} onClick={() => setMins(m)}>{m} min</button>)}</div></div>
      <div class="btns"><button class="pill light" onClick={start}>Start timer</button><button class="pill line" onClick={() => doPay(mins)}>I already did it</button></div>
    </Sheet>
  </div>;
}

function PayTimer({ t, onDone }) {
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, []);
  const left = Math.max(0, t.mins * 60 - Math.floor((Date.now() - t.start) / 1000));
  const done = Math.floor((Date.now() - t.start) / 60000);
  useEffect(() => { if (left === 0) onDone(t.mins); }, [left === 0]);
  return <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--hair)' }}>
    <div class="lbl b">Paying it off</div>
    <div class="silver" style={{ fontSize: 56, letterSpacing: '-.05em', marginTop: 6 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</div>
    <div class="btns"><button class="pill line" onClick={() => onDone(done)}>Stop · log {done} min</button></div>
  </div>;
}
