// My story: everything the user shared in their discovery, in their own words, grouped by chapter.
// Every answer can be changed or deleted here; the dashboard, reminders and the guide all read from it.
import { useState } from 'preact/hooks';
import { useStore, update, uid } from '../store.js';
import { Top, Icon, toast } from '../ui.jsx';
import { clearDraft } from './Onboard.jsx';

export const STORY = [
  ['Your ambition', [['goal', 'What you want'], ['dream', 'The bigger picture'], ['vision', 'A year from now'], ['money', 'Money'], ['work', 'Work'], ['personal', 'Personal'], ['lifestyle', 'Your ideal week']]],
  ['Where you are', [['stage', 'How far along you are'], ['change', 'What you want to change'], ['doing', 'What you’re doing now'], ['tried', 'What you’ve tried'], ['routine', 'Your normal day'], ['time', 'Time you have each day']]],
  ['What gets in the way', [['blocker', 'What gets in the way'], ['fears', 'Fears and doubts'], ['belief', 'The belief we’re testing']]],
  ['What drives you', [['strengths', 'Your strengths'], ['learn', 'How you like to learn'], ['interests', 'Your interests'], ['motivators', 'What drives you'], ['why', 'Why it matters']]],
  ['Your commitment', [['sacrifice', 'What you’ll give up'], ['target90', 'In 90 days'], ['priority', 'Your one priority']]]
];

function Field({ k, label, v }) {
  const [edit, setEdit] = useState(false), [t, setT] = useState(v || '');
  const save = e => { e.preventDefault(); update(d => { d.profile[k] = t.trim().slice(0, 200); }); setEdit(false); toast('Saved.'); };
  if (edit) return <form class="st-row" onSubmit={save}>
    <small>{label}</small>
    <textarea class="input" rows={2} value={t} maxLength={200} autoFocus onInput={e => setT(e.currentTarget.value)} placeholder="In your own words" />
    <div class="st-act"><button class="btn sm primary">Save</button><button type="button" class="btn sm secondary" onClick={() => { setT(v || ''); setEdit(false); }}>Cancel</button></div>
  </form>;
  if (!v) return <div class="st-row empty"><small>{label}</small>
    <button class="link-btn" onClick={() => setEdit(true)}><Icon n="plus" size={14} />Add</button></div>;
  return <div class="st-row">
    <small>{label}</small>
    {v ? <p>{v}</p> : <p class="faint">Not shared</p>}
    <div class="st-act">
      <button class="link-btn" onClick={() => setEdit(true)}><Icon n="edit" size={14} />{v ? 'Edit' : 'Add'}</button>
      {v && <button class="link-btn danger" onClick={() => { if (confirm(`Delete “${label}”?`)) update(d => { d.profile[k] = ''; }); }}><Icon n="trash" size={14} />Delete</button>}
    </div>
  </div>;
}

export default function Story() {
  const s = useStore(), pf = s.profile || {}, ms = s.milestones || [];
  const [stone, setStone] = useState('');
  const addStone = e => { e.preventDefault(); const t = stone.trim(); if (!t) return; update(d => { (d.milestones = d.milestones || []).push({ id: uid(), title: t.slice(0, 90), done: false }); }); setStone(''); };
  return <div class="page">
    <Top title="My story" back="profile" />
    <p class="note" style={{ margin: '0 4px 18px' }}><Icon n="lock" size={14} /> Your story stays on this phone{s.syncedAt ? ' and in your private account' : ''}. Your guide, dashboard and daily reminders are built only from what’s here.</p>
    {STORY.map(([ch, fields]) => <section class="card st-ch">
      <div class="kicker">{ch}</div>
      {fields.map(([k, label]) => <Field k={k} label={label} v={pf[k]} key={k + (pf[k] || '')} />)}
    </section>)}
    <section class="card st-ch">
      <div class="kicker">Your stepping stones</div>
      {ms.map(m => <div class="st-stone"><span class={'ck' + (m.done ? ' on' : '')}>{m.done && <Icon n="check" size={14} sw={2.6} />}</span><b>{m.title}</b>
        <button class="icon-btn" aria-label={`Delete ${m.title}`} onClick={() => update(d => { d.milestones = d.milestones.filter(x => x.id !== m.id); })}><Icon n="x" size={16} /></button></div>)}
      <form class="st-add" onSubmit={addStone}><input class="input" value={stone} maxLength={90} onInput={e => setStone(e.currentTarget.value)} placeholder="Add a stepping stone" /><button class="btn sm primary" disabled={!stone.trim()}>Add</button></form>
    </section>
    <button class="btn secondary block" style={{ marginTop: 8 }} onClick={() => { if (confirm('Go through the discovery again? Your record and logged days stay; your plan will be rebuilt from your new answers.')) { clearDraft(); update(d => { d.onboarded = false; }); location.hash = '#/'; } }}>Redo my discovery</button>
    <button class="btn block danger-btn" style={{ marginTop: 10 }} onClick={() => { if (confirm('Delete everything in your story? Your plan and record stay.')) update(d => { STORY.forEach(([, f]) => f.forEach(([k]) => { d.profile[k] = ''; })); d.milestones = []; }); }}>Delete my story</button>
  </div>;
}
