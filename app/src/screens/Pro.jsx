import { useEffect, useState } from 'preact/hooks';
import { useStore, update, uid, dk, addDays, patternReport, addWin, delWin, setFirstHour } from '../store.js';
import { useSession, isPro, checkout, partner, partnerInvite, partnerJoin, partnerLeave, errText } from '../api.js';
import { Top, Section, Row, Sheet, Empty, Icon, toast } from '../ui.jsx';

const money = n => (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

// ---------- Plans
export function Plans() {
  const ses = useSession();
  const [plan, setPlan] = useState('year'), [busy, setBusy] = useState(false);
  const go = async () => {
    if (!ses) { location.hash = '#/you'; toast('Create a free account first.'); return; }
    setBusy(true);
    try { const r = await checkout(plan); if (r.url) location.href = r.url; } catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  const P = { year: ['$39.99', 'per year', '$3.33 a month, two months free'], month: ['$4.99', 'per month', 'Cancel any time'] };
  const rows = [['Promises, The Bill, streaks', 1, 1, 1], ['Decide Once and The Reach', 1, 1, 1], ['Works offline', 1, 1, 1], ['Weekly leagues', 0, 1, 1], ['Worldwide chat', 0, 1, 1], ['Pattern report', 0, 0, 1], ['Sync and backup', 0, 0, 1], ['Partner', 0, 0, 1], ['4 money and focus tools', 0, 0, 1]];
  return <div class="page">
    <Top back="you" title="Kept Pro" sub="See when you break promises and why. Back up your record. Bring a partner." />
    <div class="seg" role="radiogroup" aria-label="Billing">
      {[['year', 'Yearly'], ['month', 'Monthly']].map(([k, l]) => <button role="radio" aria-checked={plan === k} class={plan === k ? 'on' : ''} onClick={() => setPlan(k)}>{l}</button>)}
    </div>
    <div class="card" style={{ marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}><span class="big-num">{P[plan][0]}</span><span class="muted">{P[plan][1]}</span></div>
      <p class="accent" style={{ margin: '8px 0 0', fontSize: 14 }}>{P[plan][2]}</p>
      <button class="btn primary block" style={{ marginTop: 18 }} disabled={busy} onClick={go}>{busy ? 'One moment…' : 'Start Pro'}</button>
    </div>
    <Section title="Compare">
      <div class="card flush">
        <div class="li" style={{ minHeight: 44 }}><span class="tx" /><span style={{ display: 'flex', gap: 4 }}>{['Free', 'Online', 'Pro'].map(h => <span class="faint" style={{ width: 46, textAlign: 'center', fontSize: 12, fontWeight: 600 }}>{h}</span>)}</span></div>
        {rows.map(([t, ...v]) => <div class="li" style={{ minHeight: 48 }}><span class="tx"><b style={{ fontSize: 15, fontWeight: 500 }}>{t}</b></span>
          <span style={{ display: 'flex', gap: 4 }}>{v.map((x, i) => <span style={{ width: 46, display: 'grid', placeItems: 'center', color: x ? (i === 2 ? '#5B96FF' : '#C9D1DE') : '#3A4459' }}>{x ? <Icon n="check" size={18} sw={2.4} /> : '–'}</span>)}</span></div>)}
      </div>
      <p class="note">Online is free: just create an account. Pro renews until you cancel. Your record stays yours if you stop.</p>
    </Section>
  </div>;
}

function Gate({ title, sub, children }) {
  return isPro() ? children : <div class="page"><Top back="tools" title={title} sub={sub} />
    <div class="card"><Empty icon="lock" title="Part of Kept Pro" text="Unlock this and five more tools."><a class="btn primary" href="#/plans">See Pro</a></Empty></div></div>;
}

// ---------- Pattern report
export function Report() {
  const s = useStore(), r = patternReport(s), max = Math.max(1, ...r.byDay);
  return <Gate title="Pattern report" sub="When you break promises most."><div class="page">
    <Top back="tools" title="Pattern report" sub="Your last 8 weeks, in one place." />
    <div class="card">
      <div class="kicker">Your weakest spot</div>
      <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>{r.worst ? `${r.worst.dayName}, ${r.worst.bucket}` : 'No pattern yet'}</div>
      <p class="body" style={{ marginTop: 6, fontSize: 14 }}>{r.worst ? `${r.worst.count} of your ${r.misses} skipped promises happened then. Move your hardest promise away from it, or make it smaller.` : 'Close a few days first. The report needs some history.'}</p>
    </div>
    <Section title="Skipped by day">
      <div class="card"><div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 120 }} role="img" aria-label="Skipped promises by weekday">
        {r.byDay.map((v, i) => <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ height: Math.max(3, 92 * v / max), borderRadius: 4, background: r.worst && r.worst.day === i ? '#397DFF' : 'rgba(233,238,246,.18)' }} />
          <div class="faint" style={{ fontSize: 12, fontWeight: 600, marginTop: 8 }}>{'MTWTFSS'[i]}</div></div>)}
      </div></div>
    </Section>
    <Section title="This month">
      <div class="stats" style={{ marginTop: 0 }}>
        <a class="stat" href="#/m/first-hour"><b>{r.firstHourPct == null ? '–' : r.firstHourPct + '%'}</b><span>First hours owned</span></a>
        <a class="stat" href="#/m/graveyard"><b>${money(r.graveyard)}</b><span>A month to cancel</span></a>
        <a class="stat" href="#/m/claps"><b>{r.wins}</b><span>Quiet wins</span></a>
      </div>
    </Section>
  </div></Gate>;
}

// ---------- First Hour
export function FirstHour() {
  const s = useStore(), k = dk(), plan = (s.shutdowns[addDays(k, -1)] || {}).firstHour || '', today = s.firstHour[k];
  const days = Array.from({ length: 14 }, (_, i) => s.firstHour[addDays(k, i - 13)]);
  return <Gate title="First Hour" sub="Own the first hour of your day."><div class="page">
    <Top back="tools" title="First Hour" sub="Plan it the night before. Own it in the morning." />
    <div class="card">
      <div class="kicker">Last night’s plan</div>
      <div style={{ fontSize: 20, fontWeight: 700, marginTop: 8 }}>{plan || 'No plan from last night'}</div>
      {today ? <p class="body" style={{ marginTop: 8 }}>{today.owned ? 'Owned. The hardest hour of the day is done.' : 'It got away. Plan a smaller one tonight.'}</p>
        : plan ? <div class="btns"><button class="btn primary" onClick={() => { setFirstHour(true, plan); toast('First hour owned. +10'); }}>I owned it</button><button class="btn secondary" onClick={() => setFirstHour(false, plan)}>It got away</button></div>
        : <a class="btn secondary block" style={{ marginTop: 14 }} href="#/shutdown">Plan it when you close the day</a>}
    </div>
    <Section title="Last 14 days">
      <div class="card"><div style={{ display: 'flex', gap: 5 }}>{days.map(d => <div style={{ flex: 1, height: 36, borderRadius: 5, background: !d ? 'rgba(233,238,246,.06)' : d.owned ? '#397DFF' : 'rgba(233,238,246,.22)' }} />)}</div>
        <p class="faint" style={{ fontSize: 13, margin: '10px 0 0' }}>Blue: owned · grey: got away</p></div>
    </Section>
  </div></Gate>;
}

// ---------- Graveyard
export function Graveyard() {
  const s = useStore();
  const [open, setOpen] = useState(false), [f, setF] = useState({ name: '', price: '', cycle: 'month' });
  const monthly = x => x.cycle === 'year' ? x.price / 12 : +x.price;
  const dead = s.subs.filter(x => !x.keep), kept = s.subs.filter(x => x.keep), m = dead.reduce((a, x) => a + monthly(x), 0);
  const add = e => { e.preventDefault(); const p = parseFloat(f.price); if (!f.name.trim() || !(p > 0)) return toast('Add a name and a price.'); update(d => { d.subs.push({ id: uid(), name: f.name.trim().slice(0, 40), price: p, cycle: f.cycle, keep: false }); }); setF({ name: '', price: '', cycle: 'month' }); setOpen(false); };
  return <Gate title="Subscription Graveyard" sub="Money you pay for and never use."><div class="page">
    <Top back="tools" title="Subscription Graveyard" sub="List what you pay for. Mark what you actually use. Cancel the rest."
      action={<button class="icon-btn" aria-label="Add subscription" onClick={() => setOpen(true)}><Icon n="plus" /></button>} />
    <div class="card">
      <div class="kicker">You could take back</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 8 }}><span class="big-num">${money(m * 12)}</span><span class="muted">a year</span></div>
      <p class="faint" style={{ margin: '6px 0 0', fontSize: 14 }}>${money(m)} a month across {dead.length} unused {dead.length === 1 ? 'subscription' : 'subscriptions'}</p>
    </div>
    <Section title="Not used">
      <div class="card flush">
        {dead.length === 0 ? <Empty icon="box" title="Nothing here yet" text="Add every subscription you pay for. Be honest."><button class="btn primary" onClick={() => setOpen(true)}>Add subscription</button></Empty>
          : dead.map(x => <div class="li"><span class="tx"><b>{x.name}</b><small>${money(x.price)} a {x.cycle}</small></span>
            <span style={{ display: 'flex', gap: 6 }}><button class="btn secondary sm" onClick={() => update(d => { d.subs.find(y => y.id === x.id).keep = true; })}>I use it</button>
              <button class="btn primary sm" onClick={() => { update(d => { d.subs = d.subs.filter(y => y.id !== x.id); }); toast(`Cancelled. $${money(monthly(x) * 12)} a year back.`); }}>Cancelled</button></span></div>)}
      </div>
    </Section>
    {kept.length > 0 && <Section title="Kept">
      <div class="card flush">{kept.map(x => <div class="li"><span class="tx"><b>{x.name}</b><small>${money(x.price)} a {x.cycle}</small></span><button class="btn secondary sm" onClick={() => update(d => { d.subs.find(y => y.id === x.id).keep = false; })}>Not really</button></div>)}</div>
    </Section>}
    <p class="note">A tally for you, not financial advice. Cancel with each provider directly.</p>
    <Sheet open={open} onClose={() => setOpen(false)} title="Add subscription"><form onSubmit={add}>
      <label class="field"><span>Name</span><input class="input" value={f.name} onInput={e => setF({ ...f, name: e.currentTarget.value })} placeholder="Streaming, app, gym…" /></label>
      <label class="field"><span>Price</span><input class="input" inputMode="decimal" value={f.price} onInput={e => setF({ ...f, price: e.currentTarget.value })} placeholder="9.99" /></label>
      <div class="field"><span>Billed</span><div class="seg">{[['month', 'Monthly'], ['year', 'Yearly']].map(([c, l]) => <button type="button" class={f.cycle === c ? 'on' : ''} onClick={() => setF({ ...f, cycle: c })}>{l}</button>)}</div></div>
      <div class="btns"><button class="btn primary">Add</button></div></form></Sheet>
  </div></Gate>;
}

// ---------- Raise Split
export function Raise() {
  const s = useStore(), { amount, lifestyle } = s.raise, set = (k, v) => update(d => { d.raise[k] = v; });
  const own = amount * (100 - lifestyle) / 100;
  return <Gate title="Raise Split" sub="Give every raise a job."><div class="page">
    <Top back="tools" title="Raise Split" sub="Decide where extra income goes before it arrives, so it doesn’t vanish into spending." />
    <div class="card">
      <label class="field" style={{ marginTop: 0 }}><span>Extra income each month</span><input class="input" inputMode="decimal" value={amount || ''} onInput={e => set('amount', Math.max(0, parseFloat(e.currentTarget.value) || 0))} placeholder="200" /></label>
      <label class="field"><span>To lifestyle: {lifestyle}%</span><input type="range" min="0" max="100" step="5" value={lifestyle} onInput={e => set('lifestyle', +e.currentTarget.value)} style={{ width: '100%', accentColor: '#397DFF' }} /></label>
      <div style={{ display: 'flex', height: 10, borderRadius: 5, overflow: 'hidden', marginTop: 14 }}><div style={{ width: lifestyle + '%', background: 'rgba(233,238,246,.25)' }} /><div style={{ flex: 1, background: '#397DFF' }} /></div>
    </div>
    <div class="stats two">
      <div class="stat"><b>{money(amount * lifestyle / 100)}</b><span>A month to spend</span></div>
      <div class="stat"><b class="accent">{money(own)}</b><span>A month you keep</span></div>
    </div>
    <p class="note">{amount ? `Kept for a year, that’s ${money(own * 12)} you own instead of spend. ` : ''}An illustration, not financial advice.</p>
  </div></Gate>;
}

// ---------- Nobody Claps
export function Claps() {
  const s = useStore(), [t, setT] = useState('');
  const add = e => { e.preventDefault(); const v = t.trim(); if (!v) return; addWin(v.slice(0, 200)); setT(''); toast('Logged. +3 stars'); };
  return <Gate title="Nobody Claps" sub="A private log of the quiet work."><div class="page">
    <Top back="tools" title="Nobody Claps" sub="Write down the work nobody saw today. Only you can see this. It never goes online." />
    <form onSubmit={add} class="card" style={{ display: 'flex', gap: 8, padding: 10 }}>
      <input class="input" aria-label="Quiet win" value={t} onInput={e => setT(e.currentTarget.value)} placeholder="Finished the boring part" />
      <button class="btn primary" style={{ flexShrink: 0 }} disabled={!t.trim()}>Add</button></form>
    <Section title={`${s.wins.length} quiet ${s.wins.length === 1 ? 'win' : 'wins'}`}>
      <div class="card flush">
        {s.wins.length === 0 ? <Empty icon="spark" title="Nothing logged yet" text="Small counts. Fixed a bug. Sent the email. Didn’t quit." />
          : s.wins.map(w => <div class="li"><span class="ic"><Icon n="spark" /></span><span class="tx"><b style={{ fontWeight: 500 }}>{w.text}</b><small>{new Date(w.ts).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}</small></span>
            <button class="icon-btn" style={{ width: 36, height: 36, borderRadius: 10 }} aria-label="Delete" onClick={() => delWin(w.id)}><Icon n="x" size={16} /></button></div>)}
      </div>
    </Section>
  </div></Gate>;
}

// ---------- Partner
export function Partner() {
  const ses = useSession();
  const [d, setD] = useState(null), [code, setCode] = useState(''), [err, setErr] = useState('');
  const load = () => partner().then(setD).catch(e => setErr(errText(e)));
  useEffect(() => { if (ses && isPro()) load(); }, [ses && ses.token]);
  if (!ses) return <div class="page"><Top back="tools" title="Partner" sub="One person who sees your day." />
    <div class="card"><Empty icon="users" title="Go online first" text="Create a free account, then get Pro to pair with a partner."><a class="btn primary" href="#/you">Go online</a></Empty></div></div>;
  return <Gate title="Partner" sub="One person who sees your day."><div class="page">
    <Top back="tools" title="Partner" sub="Your partner sees your streak and what you kept today. Nothing else. You see theirs." />
    {err && <div class="card alert"><p class="body">{err}</p></div>}
    {d && d.partner ? <>
      <div class="card hero"><div class="avatar">{d.partner.name[0].toUpperCase()}</div><div><div style={{ fontSize: 20, fontWeight: 700 }}>{d.partner.name}</div><div class="muted" style={{ fontSize: 14, marginTop: 4 }}>{d.partner.streak}-day streak · {d.partner.integrity}% kept</div></div></div>
      <Section title="Kept today"><div class="card flush">
        {d.partner.today && d.partner.today.kept && d.partner.today.kept.length ? d.partner.today.kept.map(t => <div class="li"><span class="ck on"><Icon n="check" size={16} sw={2.6} /></span><span class="tx"><b>{t}</b></span></div>)
          : <Empty icon="clock" title="Nothing kept yet today" />}</div></Section>
      <button class="btn secondary block cta" onClick={async () => { if (!confirm('Stop being partners?')) return; await partnerLeave(); load(); }}>Unpair</button>
    </> : <>
      <Section title="Invite someone" style={{ marginTop: 0 }}>
        <div class="card">{d && d.code ? <><div class="kicker">Your code</div><div style={{ fontSize: 36, fontWeight: 700, letterSpacing: '.12em', marginTop: 8 }}>{d.code}</div><p class="faint" style={{ fontSize: 14, margin: '6px 0 0' }}>Send it to them. They enter it below on their phone.</p></>
          : <button class="btn primary block" onClick={async () => { try { const r = await partnerInvite(); setD({ ...d, code: r.code }); } catch (e) { toast(errText(e)); } }}>Create my invite code</button>}</div>
      </Section>
      <Section title="Got a code?">
        <form class="card" style={{ display: 'flex', gap: 8, padding: 10 }} onSubmit={async e => { e.preventDefault(); try { await partnerJoin(code.trim()); toast('Paired.'); load(); } catch (er) { toast(errText(er)); } }}>
          <input class="input" aria-label="Partner code" value={code} onInput={e => setCode(e.currentTarget.value)} placeholder="Their code" autocapitalize="characters" /><button class="btn primary" style={{ flexShrink: 0 }}>Join</button></form>
      </Section>
    </>}
  </div></Gate>;
}
