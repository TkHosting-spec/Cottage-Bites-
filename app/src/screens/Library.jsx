import { useState } from 'preact/hooks';
import { useStore, update } from '../store.js';
import { ARCHETYPES, FIGURES, CATS, RECOMMEND, LABEL, isFigure, customFigure, mentorById } from '../mentors.js';
import { isPro } from '../api.js';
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
  const arch = ARCHETYPES.filter(match), figs = FIGURES.filter(match);
  const exact = FIGURES.some(f => f.name.toLowerCase() === q.trim().toLowerCase());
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
        {q.trim().length >= 3 && !exact && <button class="li" onClick={() => setOpen(customFigure(q))}><span class="ic"><Icon n="search" /></span><span class="tx"><b>Learn from “{q.trim()}”</b><small>Any well-known public figure</small></span><span class="chev"><Icon n="chevR" size={18} /></span></button>}
        {figs.length === 0 && q.trim().length < 3 && <div class="li"><span class="tx"><small>Type a name to search anyone well known.</small></span></div>}
      </div>
    </Section>
    <Detail m={open} onClose={() => setOpen(null)} />
  </div>;
}
