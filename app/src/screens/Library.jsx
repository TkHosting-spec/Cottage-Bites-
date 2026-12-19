import { useEffect, useState } from 'preact/hooks';
import { useStore, update } from '../store.js';
import { ARCHETYPES, FIGURES, CATS, RECOMMEND, LABEL, isFigure, mentorById, slugOf } from '../mentors.js';
import { isPro, useSession, approvedFigures, myFigureRequests, requestFigure, errText } from '../api.js';
import { Top, Section, Sheet, Icon, Orb, toast } from '../ui.jsx';

function Detail({ m, onClose }) {
  if (!m) return null;
  const fig = isFigure(m), locked = fig && !isPro();
  const choose = to => {
    if (locked) { location.hash = '#/plans'; return; }
    update(d => { d.mentorId = m.id; if (m.custom) d.customMentor = m; });
    toast(fig ? `Learning from ${m.name}.` : `${m.name} is your mentor.`); onClose(); location.hash = to;
  };
  return <Sheet open onClose={onClose} title={fig ? `Learn from ${m.name}` : m.name}>
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Orb m={m} size={64} />
      <div><div style={{ fontSize: 15, fontWeight: 600 }}>{m.tag || m.known}</div><div class="faint" style={{ fontSize: 13, marginTop: 4 }}>{m.style || 'Your mentor teaches their publicly known approach and applies it to your goal.'}</div></div>
    </div>
    {fig && <div class="label-note">{LABEL(m.name)}</div>}
    <div class="btns">
      <button class="btn secondary" onClick={() => choose('#/mentor')}>{locked ? 'Chat · Pro' : 'Chat'}</button>
      <button class="btn primary" onClick={() => choose(isPro() ? '#/call' : '#/plans')}><Icon n="mic" size={18} />Call{!isPro() && ' · Pro'}</button>
    </div>
    {locked && <p class="note">Learn from mode and voice calls are part of Proof Pro.</p>}
  </Sheet>;
}

export default function Library() {
  const s = useStore(), [q, setQ] = useState(''), [cat, setCat] = useState(null), [open, setOpen] = useState(null);
  const rec = mentorById(RECOMMEND[s.profile.category] || 'coach');
  const match = m => (!cat || m.cats.includes(cat)) && (!q || (m.name + ' ' + (m.tag || m.known)).toLowerCase().includes(q.toLowerCase()));
  const ses = useSession(), [sending, setSending] = useState(false);
  useEffect(() => {
    approvedFigures().then(r => update(d => { d.extraFigures = r.figures || []; })).catch(() => {});
    if (ses) myFigureRequests().then(r => update(d => { d.figReqs = r.requests || []; })).catch(() => {});
  }, [ses && ses.token]);
  const all = [...FIGURES, ...(s.extraFigures || []).filter(x => !FIGURES.some(f => f.name.toLowerCase() === x.name.toLowerCase()))];
  const arch = ARCHETYPES.filter(match), figs = all.filter(match);
  const name = q.trim().replace(/\s+/g, ' '), slug = slugOf(name);
  const exact = all.some(f => slugOf(f.name) === slug);
  const mine = (s.figReqs || []).find(r => r.slug === slug);
  const ask = async () => {
    if (!ses) { toast('Create a free account to send a request.'); location.hash = '#/settings'; return; }
    setSending(true);
    try { const r = await requestFigure(name); update(d => { d.figReqs = [r, ...(d.figReqs || []).filter(x => x.slug !== r.slug)]; }); toast(r.status === 'approved' ? `${r.name} is already in Learn from.` : `Request sent for ${r.name}.`); if (r.status === 'approved') approvedFigures().then(x => update(d => { d.extraFigures = x.figures || []; })).catch(() => {}); }
    catch (e) { toast(errText(e)); } finally { setSending(false); }
  };
  const STATUS = { pending: 'Request pending', approved: 'Added', declined: 'Not added' };
  return <div class="page">
    <Top back="mentor" title="Mentors" sub="Pick who coaches you. Switch any time." />
    <label class="card" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '4px 14px', borderRadius: 14 }}>
      <span class="faint"><Icon n="search" size={18} /></span>
      <input class="input" style={{ border: 0, background: 'none', padding: 0, boxShadow: 'none' }} aria-label="Search mentors" value={q} onInput={e => setQ(e.currentTarget.value)} placeholder="Search a mentor, a person or a goal" maxLength={60} />
    </label>
    <div class="chips scroll" style={{ marginTop: 12 }}>
      <button class={'chip' + (!cat ? ' on' : '')} onClick={() => setCat(null)}>All</button>
      {CATS.map(c => <button class={'chip' + (cat === c ? ' on' : '')} onClick={() => setCat(cat === c ? null : c)}>{c}</button>)}
    </div>

    {!q && !cat && <button class="mcard on" style={{ marginTop: 16, padding: 16 }} onClick={() => setOpen(rec)}>
      <div class="kicker accent">Best for your goal</div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 12 }}><Orb m={rec} size={54} /><div><b style={{ margin: 0, fontSize: 17 }}>{rec.name}</b><small>{rec.tag}</small></div></div>
    </button>}

    {arch.length > 0 && <Section title="Mentors">
      <div class="grid2">{arch.map(m => <button class={'mcard' + (s.mentorId === m.id ? ' on' : '')} onClick={() => setOpen(m)}><Orb m={m} size={44} /><b>{m.name}</b><small>{m.tag}</small></button>)}</div>
    </Section>}

    <Section title="Learn from" action={!isPro() && <span class="badge pro">Pro</span>}>
      <p class="note" style={{ margin: '0 4px 12px' }}>Your mentor teaches how well-known people approach work, money and craft, based on their public interviews and books, and applies it to your plan. It never pretends to be them.</p>
      <div class="card flush">
        {figs.map(m => <button class="li" onClick={() => setOpen(m)}><Orb m={m} size={40} /><span class="tx"><b>{m.name}</b><small>{m.known}</small></span>{s.mentorId === m.id ? <span class="badge up">Current</span> : <span class="chev"><Icon n="chevR" size={18} /></span>}</button>)}
        {name.length >= 3 && !exact && (mine
          ? <div class="li"><span class="ic"><Icon n="you" /></span><span class="tx"><b>{mine.name}</b><small>{mine.status === 'pending' ? 'Waiting for approval' : mine.status === 'declined' ? 'We couldn’t add this person.' : 'Added. Search again to open.'}</small></span><span class={'badge' + (mine.status === 'pending' ? ' pend' : '')}>{STATUS[mine.status]}</span></div>
          : <button class="li" disabled={sending} onClick={ask}><span class="ic"><Icon n="plus" /></span><span class="tx"><b>Request “{name}”</b><small>Not in the list yet. Ask us to add them.</small></span><span class="chev"><Icon n="chevR" size={18} /></span></button>)}
        {figs.length === 0 && name.length < 3 && <div class="li"><span class="tx"><small>Type a name to search, or request someone new.</small></span></div>}
      </div>
    </Section>
    {(s.figReqs || []).length > 0 && !q && <Section title="Your requests">
      <div class="card flush">{s.figReqs.slice(0, 10).map(r => {
        const f = r.status === 'approved' && all.find(x => slugOf(x.name) === r.slug);
        return <button class="li" disabled={!f} onClick={() => f && setOpen(f)}><span class="tx"><b>{r.name}</b></span><span class={'badge' + (r.status === 'pending' ? ' pend' : r.status === 'approved' ? ' up' : '')}>{STATUS[r.status]}</span></button>;
      })}</div>
    </Section>}
    <Detail m={open} onClose={() => setOpen(null)} />
  </div>;
}
