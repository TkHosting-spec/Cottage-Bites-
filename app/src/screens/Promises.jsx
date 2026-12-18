import { useState } from 'preact/hooks';
import { useStore, update, uid } from '../store.js';
import { Head, H1, Sub, Sec, Sheet, toast } from '../ui.jsx';

const DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
export const IDEAS = [
  { title: 'Work on the product, one hour', time: '07:00', cost: 60 },
  { title: 'Read ten pages', time: '21:00', cost: 15 },
  { title: 'No spending after ten', time: '22:00', cost: 30 },
  { title: 'Train', time: '07:00', cost: 45, days: [1, 3, 5] },
  { title: 'Plan tomorrow’s first hour', time: '21:30', cost: 15 }
];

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
  const remove = () => { update(d => { d.promises.find(p => p.id === cur.id).archived = true; }); close(); toast('Removed. Your record keeps its history.'); };
  return <Sheet open={open} onClose={close} label="Promise">
    <form onSubmit={save}>
      <div class="lbl b">{cur.id ? 'Edit promise' : 'New promise'}</div>
      <label class="field"><span class="lbl">What will you do?</span><input class="input" value={cur.title} maxLength={60} onInput={e => set('title', e.currentTarget.value)} placeholder="Work on the product, one hour" autoFocus /></label>
      <label class="field"><span class="lbl">By what time</span><input class="input" type="time" value={cur.time} onInput={e => set('time', e.currentTarget.value)} /></label>
      <div class="field"><span class="lbl">Days</span><div class="chips">{DN.map((n, i) =>
        <button type="button" class={'chip' + (cur.days.includes(i) ? ' on' : '')} aria-pressed={cur.days.includes(i)} aria-label={['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i]}
          onClick={() => set('days', cur.days.includes(i) ? cur.days.filter(x => x !== i) : [...cur.days, i].sort())}>{n}</button>)}</div></div>
      <div class="field"><span class="lbl">If you skip it, The Bill charges</span><div class="chips">{[15, 30, 45, 60, 90].map(m =>
        <button type="button" class={'chip' + (+cur.cost === m ? ' on' : '')} aria-pressed={+cur.cost === m} onClick={() => set('cost', m)}>{m} min</button>)}</div></div>
      <div class="btns"><button class="pill light">{cur.id ? 'Save' : 'Add promise'}</button>{cur.id && <button type="button" class="pill line" onClick={remove}>Remove</button>}</div>
    </form>
  </Sheet>;
}

export default function Promises() {
  const s = useStore();
  const [open, setOpen] = useState(false), [edit, setEdit] = useState(null);
  const list = s.promises.filter(p => !p.archived);
  return <div class="page">
    <Head back="#/sky" />
    <H1>Your <span class="b">promises.</span></H1>
    <Sub>Small and specific beats big and vague. Each one you skip is charged to The Bill.</Sub>
    <Sec n="01" right={`${list.length} active`}>Promises</Sec>
    {list.map(p => <button class="row on" onClick={() => { setEdit(p); setOpen(true); }}>
      <span class="time">{p.time || '—'}</span>
      <span class="tt">{p.title}<small>{p.days.length === 7 ? 'Every day' : p.days.map(i => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i]).join(' ')} · skip costs {p.cost} min</small></span>
      <span class="st">Edit</span>
    </button>)}
    <div class="btns"><button class="pill light" onClick={() => { setEdit(null); setOpen(true); }}>Add a promise</button></div>
    <PromiseEditor open={open} edit={edit} onClose={() => { setOpen(false); setEdit(null); }} />
  </div>;
}
