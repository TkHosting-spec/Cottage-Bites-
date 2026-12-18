import { useState } from 'preact/hooks';
import { useStore, update, uid } from '../store.js';
import { Top, Section, Row, Sheet, Empty, Icon, toast } from '../ui.jsx';

const DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], DL = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const IDEAS = [
  { title: 'Work on my business, one hour', time: '07:00', cost: 60 },
  { title: 'Read ten pages', time: '21:00', cost: 15 },
  { title: 'No spending after 10pm', time: '22:00', cost: 30 },
  { title: 'Train', time: '07:00', cost: 45, days: [1, 3, 5] },
  { title: 'Plan tomorrow’s first hour', time: '21:30', cost: 15 }
];
export const daysText = d => d.length === 7 ? 'Every day' : d.join() === '1,2,3,4,5' ? 'Weekdays' : d.map(i => DL[i]).join(', ');

export function PromiseEditor({ open, onClose, edit }) {
  const [f, setF] = useState(null);
  const cur = f || edit || { title: '', time: '', days: [0, 1, 2, 3, 4, 5, 6], cost: 30 };
  const set = (k, v) => setF({ ...cur, [k]: v });
  const close = () => { setF(null); onClose(); };
  const save = e => {
    e.preventDefault();
    const title = cur.title.trim(); if (!title) return toast('Give it a name.');
    if (!cur.days.length) return toast('Pick at least one day.');
    update(d => {
      if (cur.id) Object.assign(d.promises.find(p => p.id === cur.id), { title, time: cur.time, days: cur.days, cost: +cur.cost });
      else d.promises.push({ id: uid(), title, time: cur.time, days: cur.days, cost: +cur.cost, createdAt: Date.now() - 1 });
    });
    close(); toast(cur.id ? 'Saved.' : 'Promise added.');
  };
  const remove = () => { update(d => { d.promises.find(p => p.id === cur.id).archived = true; }); close(); toast('Removed. Your history stays.'); };
  return <Sheet open={open} onClose={close} title={cur.id ? 'Edit promise' : 'New promise'}>
    <form onSubmit={save}>
      <label class="field"><span>What will you do?</span><input class="input" value={cur.title} maxLength={60} onInput={e => set('title', e.currentTarget.value)} placeholder="Read ten pages" /></label>
      <label class="field"><span>By what time? (optional)</span><input class="input" type="time" value={cur.time} onInput={e => set('time', e.currentTarget.value)} /></label>
      <div class="field"><span>Which days?</span><div class="chips">{DN.map((n, i) =>
        <button type="button" class={'chip' + (cur.days.includes(i) ? ' on' : '')} aria-pressed={cur.days.includes(i)} aria-label={DL[i]}
          onClick={() => set('days', cur.days.includes(i) ? cur.days.filter(x => x !== i) : [...cur.days, i].sort())}>{n}</button>)}</div></div>
      <div class="field"><span>If you skip it, add this to The Bill</span><div class="chips">{[15, 30, 45, 60, 90].map(m =>
        <button type="button" class={'chip' + (+cur.cost === m ? ' on' : '')} aria-pressed={+cur.cost === m} onClick={() => set('cost', m)}>{m} min</button>)}</div></div>
      <div class="btns"><button class="btn primary">{cur.id ? 'Save' : 'Add promise'}</button>{cur.id && <button type="button" class="btn secondary" onClick={remove}>Remove</button>}</div>
    </form>
  </Sheet>;
}

export default function Promises() {
  const s = useStore();
  const [open, setOpen] = useState(false), [edit, setEdit] = useState(null);
  const list = s.promises.filter(p => !p.archived).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const add = () => { setEdit(null); setOpen(true); };
  return <div class="page">
    <Top back="today" title="Promises" sub="What you’ve committed to. Tap one to change it."
      action={<button class="icon-btn" aria-label="Add a promise" onClick={add}><Icon n="plus" /></button>} />
    <Section title={`${list.length} active`}>
      <div class="card flush">
        {list.length === 0 ? <Empty icon="list" title="No promises yet" text="Start with two small ones you can keep today."><button class="btn primary" onClick={add}>Add a promise</button></Empty>
          : list.map(p => <Row onClick={() => { setEdit(p); setOpen(true); }} chev icon="clock" iconClass="mute" title={p.title} sub={`${p.time ? 'By ' + p.time : 'Any time'} · ${daysText(p.days)} · skip costs ${p.cost} min`} />)}
      </div>
    </Section>
    {list.length > 0 && <button class="btn primary block cta" onClick={add}>Add a promise</button>}
    <PromiseEditor open={open} edit={edit} onClose={() => { setOpen(false); setEdit(null); }} />
  </div>;
}
