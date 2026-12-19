import { useState } from 'preact/hooks';
import { useStore, update, uid, UNITS, fmtTarget } from '../store.js';
import { pushScore } from '../api.js';
import { Top, Section, Row, Sheet, Empty, Icon, toast } from '../ui.jsx';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const UNIT_LABEL = { done: 'Just do it', min: 'Minutes', pages: 'Pages', times: 'Times', reps: 'Reps', km: 'km', posts: 'Posts', calls: 'Calls' };
const daysText = d => d.length === 7 ? 'Every day' : d.join() === '1,2,3,4,5' ? 'Weekdays' : d.join() === '0,6' ? 'Weekends' : d.map(i => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]).join(', ');

function Editor({ item, onClose }) {
  const [t, setT] = useState(item.title || ''), [unit, setUnit] = useState(item.unit || 'min'), [target, setTarget] = useState(item.target || 30), [days, setDays] = useState(item.days || [0, 1, 2, 3, 4, 5, 6]);
  const save = () => {
    const title = t.trim(); if (!title) return;
    update(d => {
      const x = d.plan.find(p => p.id === item.id);
      const v = { title, unit, target: unit === 'done' ? 1 : Math.max(1, +target || 1), days: [...days].sort() };
      if (x) Object.assign(x, v); else d.plan.push({ id: uid(), ...v, createdAt: Date.now(), archived: false });
    });
    pushScore(); toast(item.id ? 'Plan updated.' : 'Added to your plan.'); onClose();
  };
  return <Sheet open onClose={onClose} title={item.id ? 'Edit plan item' : 'Add to plan'}>
    <label class="field" style={{ marginTop: 6 }}><span>What will you do?</span><input class="input" autoFocus maxLength={60} value={t} onInput={e => setT(e.currentTarget.value)} placeholder="e.g. Work on my store" /></label>
    <div class="field"><span>Measure it in</span><div class="chips">{Object.keys(UNITS).map(u => <button type="button" class={'chip' + (unit === u ? ' on' : '')} onClick={() => setUnit(u)}>{UNIT_LABEL[u]}</button>)}</div></div>
    {unit !== 'done' && <label class="field"><span>Daily target ({UNIT_LABEL[unit].toLowerCase()})</span><input class="input" type="number" inputMode="numeric" min="1" value={target} onInput={e => setTarget(e.currentTarget.value)} /></label>}
    <div class="field"><span>On these days</span><div class="chips">{DAYS.map((l, i) => <button type="button" aria-pressed={days.includes(i)} class={'chip' + (days.includes(i) ? ' on' : '')} onClick={() => setDays(ds => ds.includes(i) ? (ds.length > 1 ? ds.filter(x => x !== i) : ds) : [...ds, i])}>{l}</button>)}</div></div>
    <div class="btns">
      {item.id && <button class="btn secondary" onClick={() => { update(d => { const x = d.plan.find(p => p.id === item.id); if (x) x.archived = true; }); toast('Removed from your plan. Past days keep their score.'); onClose(); }}>Remove</button>}
      <button class="btn primary" disabled={!t.trim()} onClick={save}>Save</button>
    </div>
  </Sheet>;
}

export default function Plan() {
  const s = useStore(), [edit, setEdit] = useState(null);
  const items = s.plan.filter(p => !p.archived);
  return <div class="page">
    <Top back="goals" title="Your daily actions" sub="What you intend to do. Your score is how much of it you actually did."
      action={<button class="icon-btn" aria-label="Add to plan" onClick={() => setEdit({})}><Icon n="plus" /></button>} />
    {items.length === 0 ? <div class="card"><Empty icon="list" title="Your plan is empty" text="Add two or three things that move your goal forward."><button class="btn primary sm" onClick={() => setEdit({})}>Add the first one</button></Empty></div>
      : <div class="card flush">{items.map(p => <Row onClick={() => setEdit(p)} icon="list" title={p.title} sub={`${fmtTarget(p)} · ${daysText(p.days)}`} chev />)}</div>}
    <Section title="Tips"><div class="card"><p class="body">Keep it to 3–5 things. A smaller plan you finish beats a big one you skip. Your mentor can see this plan and will call out what keeps slipping.</p></div></Section>
    {edit && <Editor item={edit} onClose={() => setEdit(null)} />}
  </div>;
}
