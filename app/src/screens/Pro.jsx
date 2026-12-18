import { useEffect, useState } from 'preact/hooks';
import { useStore, update, uid, dk, addDays, patternReport, addWin, delWin, setFirstHour } from '../store.js';
import { useSession, isPro, checkout, partner, partnerInvite, partnerJoin, partnerLeave, errText } from '../api.js';
import { Head, H1, Sub, Sec, Star, ProLock, Sheet, toast } from '../ui.jsx';

const money = n => (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

// ---------- Plans
export function Plans() {
  const ses = useSession();
  const [plan, setPlan] = useState('year'), [busy, setBusy] = useState(false);
  const go = async () => {
    if (!ses) { location.hash = '#/me'; toast('Go online first. It takes ten seconds.'); return; }
    setBusy(true);
    try { const r = await checkout(plan); if (r.url) location.href = r.url; }
    catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  const P = { year: { price: '$39.99', per: 'per year', note: '$3.33 a month · two months free' }, month: { price: '$4.99', per: 'per month', note: 'Cancel any time' } };
  return <div class="page">
    <Head back="#/me" right={<span>Pro</span>} />
    <H1>See your pattern. <span class="b">Then break it.</span></H1>
    <Sub>The free app keeps your promises. Pro tells you when and why you break them, backs everything up, and puts someone beside you.</Sub>
    <div class="chips" role="radiogroup" aria-label="Billing" style={{ marginTop: 26 }}>
      {['year', 'month'].map(k => <button role="radio" aria-checked={plan === k} class={'chip' + (plan === k ? ' on' : '')} onClick={() => setPlan(k)}>{k === 'year' ? 'Yearly' : 'Monthly'}</button>)}
    </div>
    <div style={{ marginTop: 22, display: 'flex', alignItems: 'baseline', gap: 12 }}>
      <span class="silver" style={{ fontSize: 64, fontWeight: 300, letterSpacing: '-.05em' }}>{P[plan].price}</span><span class="cap">{P[plan].per}</span>
    </div>
    <p class="note b">{P[plan].note}</p>
    <Sec n="01">Included</Sec>
    {[['Pattern report', 'The day and hour you break promises most, every week.'], ['Sync and backup', 'Your record on every device. Lose the phone, keep the history.'], ['Accountability partner', 'One person sees your day. You see theirs.'], ['First Hour', 'Plan the first hour tonight. Own it tomorrow.'], ['Subscription Graveyard', 'What you pay for and never use, added up.'], ['Raise Split', 'Decide where a raise goes before it arrives.'], ['Nobody Claps', 'A private record of the work nobody sees.']].map(([t, d]) =>
      <div class="row" style={{ cursor: 'default' }}><Star size={10} /><span class="tt">{t}<small>{d}</small></span></div>)}
    <button class="pill light" style={{ width: '100%', marginTop: 28 }} disabled={busy} onClick={go}>{busy ? 'One moment' : `Start Pro · ${P[plan].price}`}</button>
    <p class="note" style={{ marginTop: 12 }}>Renews automatically until you cancel. Everything you made stays yours if you stop.</p>
  </div>;
}

// ---------- Modules hub
export function Modules() {
  const pro = isPro();
  const M = [['#/pro/report', 'Pattern report', 'When you break promises'], ['#/m/first-hour', 'First Hour', 'Own the morning before it starts'], ['#/m/graveyard', 'Subscription Graveyard', 'Money leaking every month'], ['#/m/raise', 'Raise Split', 'Give every raise a job'], ['#/m/claps', 'Nobody Claps', 'The work nobody sees'], ['#/partner', 'Partner', 'One person beside you']];
  return <div class="page">
    <Head back="#/sky" right={<span>{pro ? 'Pro' : 'Pro modules'}</span>} />
    <H1>Pro <span class="b">modules.</span></H1>
    <Sub>{pro ? 'Everything here works offline. Sync keeps it on every device.' : 'Unlock all six with Pro. Your free modules stay free.'}</Sub>
    <Sec n="01" right={pro ? 'Unlocked' : 'Locked'}>Modules</Sec>
    {M.map(([h, t, d], i) => <a class="row" href={pro ? h : '#/plans'}><span class="time">{String(i + 1).padStart(2, '0')}</span><span class="tt">{t}<small>{d}</small></span><span class="st">{pro ? '→' : 'Pro'}</span></a>)}
    {!pro && <a class="pill light" style={{ marginTop: 24 }} href="#/plans">See Pro</a>}
  </div>;
}

function Gate({ what, children }) { return isPro() ? children : <div class="page"><Head back="#/modules" right={<span>Pro</span>} /><H1>{what}.</H1><ProLock what={what} /></div>; }

// ---------- Pattern report
export function Report() {
  const s = useStore(); const r = patternReport(s);
  const max = Math.max(1, ...r.byDay);
  return <Gate what="The pattern report"><div class="page">
    <Head back="#/modules" right={<span>Last 8 weeks</span>} />
    {r.worst ? <H1>{r.worst.dayName}, <span class="b">{r.worst.bucket}.</span></H1> : <H1>No pattern <span class="b">yet.</span></H1>}
    <Sub>{r.worst ? `That’s when you break promises most: ${r.worst.count} of your ${r.misses} misses. Put your easiest promise there, or move the hard one.` : 'Close a few days first. The report needs misses to find a pattern.'}</Sub>
    <Sec n="01" right={`${r.misses} misses`}>By day</Sec>
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 120, marginTop: 18 }} role="img" aria-label="Misses by weekday">
      {r.byDay.map((v, i) => <div style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ height: Math.max(3, 96 * v / max), background: r.worst && r.worst.day === i ? '#397DFF' : 'rgba(233,238,246,.22)', boxShadow: r.worst && r.worst.day === i ? '0 0 14px rgba(57,125,255,.7)' : 'none', borderRadius: 2 }} />
        <div class="lbl" style={{ fontSize: 9, marginTop: 8 }}>{'MTWTFSS'[i]}</div></div>)}
    </div>
    <Sec n="02">This month</Sec>
    <div class="split" style={{ marginTop: 16 }}>
      <div><div class="silver" style={{ fontSize: 34 }}>{r.firstHourPct == null ? '–' : r.firstHourPct + '%'}</div><div class="cap">first hours owned</div></div><div class="vr" />
      <div><div class="silver" style={{ fontSize: 34 }}>${money(r.graveyard)}</div><div class="cap">a month to cancel</div></div><div class="vr" />
      <div><div class="silver" style={{ fontSize: 34 }}>{r.wins}</div><div class="cap">quiet wins</div></div>
    </div>
  </div></Gate>;
}

// ---------- First Hour
export function FirstHour() {
  const s = useStore(); const k = dk(), y = addDays(k, -1);
  const plan = (s.shutdowns[y] && s.shutdowns[y].firstHour) || '';
  const today = s.firstHour[k];
  const days = Array.from({ length: 14 }, (_, i) => s.firstHour[addDays(k, i - 13)]);
  return <Gate what="First Hour"><div class="page">
    <Head back="#/modules" right={<span>First Hour</span>} />
    <H1>{plan ? <>Last night you said: <span class="b">{plan}</span></> : <>No plan from <span class="b">last night.</span></>}</H1>
    <Sub>{plan ? 'Did the first hour go to that?' : 'Tonight, close the day and write what your first hour is for.'}</Sub>
    {today ? <p class="sub" style={{ color: '#C9D1DE', marginTop: 22 }}>{today.owned ? 'Owned. That’s the hardest hour of the day done.' : 'It got away. Write a smaller one tonight.'}</p>
      : <div class="btns"><button class="pill light" onClick={() => { setFirstHour(true, plan); toast('First hour owned. +10'); }}>I owned it</button><button class="pill line" onClick={() => setFirstHour(false, plan)}>It got away</button></div>}
    <Sec n="01" right="14 days">Record</Sec>
    <div style={{ display: 'flex', gap: 6, marginTop: 16 }}>{days.map(d => <div style={{ flex: 1, height: 34, borderRadius: 3, background: !d ? 'rgba(233,238,246,.06)' : d.owned ? '#397DFF' : 'rgba(233,238,246,.22)', boxShadow: d && d.owned ? '0 0 10px rgba(57,125,255,.5)' : 'none' }} />)}</div>
    <a class="pill line" style={{ marginTop: 26 }} href="#/shutdown">Plan tomorrow’s</a>
  </div></Gate>;
}

// ---------- Graveyard
export function Graveyard() {
  const s = useStore();
  const [open, setOpen] = useState(false), [f, setF] = useState({ name: '', price: '', cycle: 'month' });
  const monthly = x => x.cycle === 'year' ? x.price / 12 : +x.price;
  const dead = s.subs.filter(x => !x.keep), kept = s.subs.filter(x => x.keep);
  const m = dead.reduce((a, x) => a + monthly(x), 0);
  const add = e => { e.preventDefault(); const p = parseFloat(f.price); if (!f.name.trim() || !(p > 0)) return; update(d => { d.subs.push({ id: uid(), name: f.name.trim().slice(0, 40), price: p, cycle: f.cycle, keep: false }); }); setF({ name: '', price: '', cycle: 'month' }); setOpen(false); };
  return <Gate what="Subscription Graveyard"><div class="page">
    <Head back="#/modules" right={<span>Graveyard</span>} />
    <H1>${money(m)} a month. <span class="b">${money(m * 12)} a year.</span></H1>
    <Sub>Everything you pay for and don’t use. Mark the ones you actually use as kept. The rest is money you can take back today.</Sub>
    <Sec n="01" right={`${dead.length}`}>Not used</Sec>
    {dead.length === 0 && <p class="sub">Add every subscription you pay for. Be honest.</p>}
    {dead.map(x => <div class="row" style={{ cursor: 'default' }}><span class="tt">{x.name}<small>${money(x.price)} a {x.cycle}</small></span>
      <span class="st" style={{ gap: 8 }}><button class="pill line sm" onClick={() => update(d => { d.subs.find(y => y.id === x.id).keep = true; })}>I use it</button>
        <button class="pill line sm" aria-label={`Cancelled ${x.name}`} onClick={() => { update(d => { d.subs = d.subs.filter(y => y.id !== x.id); }); toast(`Cancelled. $${money(monthly(x) * 12)} a year back.`); }}>Cancelled</button></span></div>)}
    {kept.length > 0 && <><Sec n="02" right={`${kept.length}`}>Kept</Sec>
      {kept.map(x => <div class="row" style={{ cursor: 'default', opacity: .6 }}><span class="tt">{x.name}<small>${money(x.price)} a {x.cycle}</small></span><button class="pill line sm" onClick={() => update(d => { d.subs.find(y => y.id === x.id).keep = false; })}>Not really</button></div>)}</>}
    <button class="pill light" style={{ marginTop: 24 }} onClick={() => setOpen(true)}>Add subscription</button>
    <p class="note" style={{ marginTop: 14 }}>A tally for you, not financial advice. Cancel with the provider itself.</p>
    <Sheet open={open} onClose={() => setOpen(false)} label="Add subscription"><form onSubmit={add}>
      <label class="field"><span class="lbl">Name</span><input class="input" value={f.name} onInput={e => setF({ ...f, name: e.currentTarget.value })} placeholder="Streaming, app, gym…" /></label>
      <label class="field"><span class="lbl">Price</span><input class="input" inputMode="decimal" value={f.price} onInput={e => setF({ ...f, price: e.currentTarget.value })} placeholder="9.99" /></label>
      <div class="chips" style={{ marginTop: 14 }}>{['month', 'year'].map(c => <button type="button" class={'chip' + (f.cycle === c ? ' on' : '')} onClick={() => setF({ ...f, cycle: c })}>{c === 'month' ? 'Monthly' : 'Yearly'}</button>)}</div>
      <button class="pill light" style={{ width: '100%', marginTop: 20 }}>Add</button></form></Sheet>
  </div></Gate>;
}

// ---------- Raise Split
export function Raise() {
  const s = useStore(); const { amount, lifestyle } = s.raise;
  const set = (k, v) => update(d => { d.raise[k] = v; });
  const rest = 100 - lifestyle, own = amount * rest / 100;
  return <Gate what="Raise Split"><div class="page">
    <Head back="#/modules" right={<span>Raise Split</span>} />
    <H1>Give the raise <span class="b">a job</span> before it arrives.</H1>
    <Sub>Earning more changes your income. Where it goes changes your future. Decide the split once, today.</Sub>
    <label class="field"><span class="lbl">Extra each month</span><input class="input" inputMode="decimal" value={amount || ''} onInput={e => set('amount', Math.max(0, parseFloat(e.currentTarget.value) || 0))} placeholder="200" /></label>
    <label class="field"><span class="lbl">To lifestyle · {lifestyle}%</span><input type="range" min="0" max="100" step="5" value={lifestyle} onInput={e => set('lifestyle', +e.currentTarget.value)} style={{ width: '100%', accentColor: '#397DFF' }} /></label>
    <div style={{ display: 'flex', height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 18 }}><div style={{ width: lifestyle + '%', background: 'rgba(233,238,246,.25)' }} /><div style={{ flex: 1, background: '#397DFF', boxShadow: '0 0 12px #397DFF' }} /></div>
    <div class="split" style={{ marginTop: 22 }}>
      <div><div class="silver" style={{ fontSize: 34 }}>{money(amount * lifestyle / 100)}</div><div class="cap">a month to spend</div></div><div class="vr" />
      <div><div class="silver b" style={{ fontSize: 34 }}>{money(own)}</div><div class="cap">a month you keep</div></div>
    </div>
    <p class="sub" style={{ color: '#C9D1DE', marginTop: 22 }}>{amount ? `Kept for a year, that’s ${money(own * 12)} you own instead of spend.` : 'Type the raise, even an imagined one.'}</p>
    <p class="note">An illustration, not financial advice.</p>
  </div></Gate>;
}

// ---------- Nobody Claps
export function Claps() {
  const s = useStore(); const [t, setT] = useState('');
  const add = e => { e.preventDefault(); const v = t.trim(); if (!v) return; addWin(v.slice(0, 200)); setT(''); toast('On the record. +3'); };
  return <Gate what="Nobody Claps"><div class="page">
    <Head back="#/modules" right={<span>{s.wins.length} wins</span>} />
    <H1>The work <span class="b">nobody saw.</span></H1>
    <Sub>Write down what you did today that nobody will notice. This record is only for you. It never goes online.</Sub>
    <form onSubmit={add} style={{ display: 'flex', gap: 8, marginTop: 22 }}><input class="input" aria-label="Quiet win" value={t} onInput={e => setT(e.currentTarget.value)} placeholder="Finished the boring part" /><button class="pill light" style={{ height: 50 }} disabled={!t.trim()}>Add</button></form>
    <Sec n="01">Record</Sec>
    {s.wins.map(w => <div class="row" style={{ cursor: 'default' }}><Star size={10} /><span class="tt">{w.text}<small>{new Date(w.ts).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</small></span><button class="link" aria-label="Delete" onClick={() => delWin(w.id)}>×</button></div>)}
  </div></Gate>;
}

// ---------- Partner
export function Partner() {
  const ses = useSession();
  const [d, setD] = useState(null), [code, setCode] = useState(''), [err, setErr] = useState('');
  const load = () => partner().then(setD).catch(e => setErr(errText(e)));
  useEffect(() => { if (ses && isPro()) load(); }, [ses && ses.token]);
  if (!ses) return <div class="page"><Head back="#/modules" right={<span>Partner</span>} /><H1>One person <span class="b">beside you.</span></H1><Sub>Go online and get Pro to pair with a partner.</Sub><a class="pill light" style={{ marginTop: 20 }} href="#/me">Go online</a></div>;
  return <Gate what="Accountability partner"><div class="page">
    <Head back="#/modules" right={<span>Partner</span>} />
    {err && <p class="sub" role="alert">{err}</p>}
    {d && d.partner ? <>
      <H1>{d.partner.name}. <span class="b">{d.partner.streak} day streak.</span></H1>
      <Sub>{d.partner.integrity}% integrity over 30 days.</Sub>
      <Sec n="01">Their today</Sec>
      {d.partner.today && d.partner.today.kept && d.partner.today.kept.length ? d.partner.today.kept.map(t => <div class="row on" style={{ cursor: 'default' }}><Star size={10} /><span class="tt">{t}</span></div>) : <p class="sub">Nothing kept yet today.</p>}
      <button class="pill line" style={{ marginTop: 26 }} onClick={async () => { if (!confirm('Stop being partners?')) return; await partnerLeave(); load(); }}>Unpair</button>
    </> : <>
      <H1>One person <span class="b">beside you.</span></H1>
      <Sub>Your partner sees your streak and what you kept today. Nothing else. You see theirs.</Sub>
      <Sec n="01">Invite</Sec>
      {d && d.code ? <p class="silver" style={{ fontSize: 44, letterSpacing: '.12em', margin: '14px 0 0' }}>{d.code}</p> : <button class="pill light" style={{ marginTop: 14 }} onClick={async () => { try { const r = await partnerInvite(); setD({ ...d, code: r.code }); } catch (e) { toast(errText(e)); } }}>Make my code</button>}
      <Sec n="02">Join</Sec>
      <form style={{ display: 'flex', gap: 8, marginTop: 14 }} onSubmit={async e => { e.preventDefault(); try { await partnerJoin(code.trim()); toast('Paired.'); load(); } catch (er) { toast(errText(er)); } }}>
        <input class="input" aria-label="Partner code" value={code} onInput={e => setCode(e.currentTarget.value)} placeholder="Their code" autocapitalize="characters" /><button class="pill light" style={{ height: 50 }}>Join</button></form>
    </>}
  </div></Gate>;
}
