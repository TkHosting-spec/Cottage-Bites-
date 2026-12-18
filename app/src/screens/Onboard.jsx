import { useState } from 'preact/hooks';
import { update, uid } from '../store.js';
import { IDEAS } from './Promises.jsx';

export default function Onboard() {
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState([0, 1]);
  const [own, setOwn] = useState('');
  const finish = () => {
    update(d => {
      pick.forEach(i => { const x = IDEAS[i]; d.promises.push({ id: uid(), title: x.title, time: x.time, days: x.days || [0, 1, 2, 3, 4, 5, 6], cost: x.cost, createdAt: Date.now() - 1 }); });
      if (own.trim()) d.promises.push({ id: uid(), title: own.trim().slice(0, 60), time: '', days: [0, 1, 2, 3, 4, 5, 6], cost: 30, createdAt: Date.now() - 1 });
      d.onboarded = true;
    });
    location.hash = '#/sky';
  };
  if (step === 0) return <div class="page bare" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <div class="head lbl"><span>Millionaire Habits OS</span><span>No. 001</span></div>
    <div class="rule" />
    <img src="/icons/crown.png" alt="" style={{ width: 72, height: 72, marginTop: 48 }} />
    <h1 class="t" style={{ fontSize: 44 }}>Keep the promises you make <span class="b">to yourself.</span></h1>
    <p class="sub" style={{ fontSize: 17 }}>Set a few small promises. Tap them when you keep them. Skip one and it’s charged to your future self, with interest.</p>
    <div style={{ marginTop: 'auto', paddingTop: 40 }}>
      <p class="note">Works offline. Your record stays on this phone until you choose to go online.</p>
      <button class="pill light" style={{ width: '100%', marginTop: 14 }} onClick={() => setStep(1)}>Start my record</button>
    </div>
  </div>;
  return <div class="page bare">
    <div class="head lbl"><button onClick={() => setStep(0)}>← Back</button><span>Step 1 of 1</span></div>
    <div class="rule" />
    <h1 class="t sm">Pick two or three. <span class="b">Small ones.</span></h1>
    <p class="sub">You can change these any time.</p>
    <div class="sec"><span class="lbl"><span class="n">01</span>Suggestions</span><span class="r">{pick.length} picked</span></div>
    {IDEAS.map((x, i) => {
      const on = pick.includes(i);
      return <button class={'row' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setPick(on ? pick.filter(j => j !== i) : [...pick, i])}>
        <span class="time">{x.time}</span><span class="tt">{x.title}</span><span class="st">{on ? 'Added' : 'Add'}</span>
      </button>;
    })}
    <label class="field"><span class="lbl">Or write your own</span><input class="input" maxLength={60} value={own} onInput={e => setOwn(e.currentTarget.value)} placeholder="Call one customer" /></label>
    <button class="pill light" style={{ width: '100%', marginTop: 24 }} disabled={!pick.length && !own.trim()} onClick={finish}>Done</button>
  </div>;
}
