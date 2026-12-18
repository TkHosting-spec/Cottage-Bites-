import { useState } from 'preact/hooks';
import { update, uid } from '../store.js';
import { IDEAS } from './Promises.jsx';
import { Icon } from '../ui.jsx';

const Dots = ({ i }) => <div style={{ display: 'flex', gap: 6 }} aria-label={`Step ${i + 1} of 3`}>{[0, 1, 2].map(j => <span style={{ width: j === i ? 22 : 6, height: 6, borderRadius: 3, background: j === i ? '#397DFF' : 'rgba(255,255,255,.16)', transition: 'width .3s' }} />)}</div>;

export default function Onboard() {
  const [step, setStep] = useState(0), [pick, setPick] = useState([0, 1]), [own, setOwn] = useState('');
  const finish = () => {
    update(d => {
      pick.forEach(i => { const x = IDEAS[i]; d.promises.push({ id: uid(), title: x.title, time: x.time, days: x.days || [0, 1, 2, 3, 4, 5, 6], cost: x.cost, createdAt: Date.now() - 1 }); });
      if (own.trim()) d.promises.push({ id: uid(), title: own.trim().slice(0, 60), time: '', days: [0, 1, 2, 3, 4, 5, 6], cost: 30, createdAt: Date.now() - 1 });
      d.onboarded = true;
    });
    location.hash = '#/today';
  };
  const wrap = (body, foot) => <div class="page nonav enter" key={step} style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 44 }}>
      {step ? <button class="back" onClick={() => setStep(step - 1)}><Icon n="chevL" size={22} />Back</button> : <span />}
      <Dots i={step} />
    </div>
    {body}
    <div style={{ marginTop: 'auto', paddingTop: 28 }}>{foot}</div>
  </div>;

  if (step === 0) return wrap(<>
    <img src="/icons/crown.png" alt="" style={{ width: 64, height: 64, marginTop: 36 }} />
    <div class="kicker" style={{ marginTop: 22, color: '#8DB5FF' }}>Kept · by Millionaire Habits OS</div>
    <h1 class="title" style={{ fontSize: 40, marginTop: 10 }}>Keep the promises you make to yourself.</h1>
    <p class="body" style={{ fontSize: 17, marginTop: 14 }}>Kept is a daily tracker for people building a business, a career or a better routine, who are tired of starting strong and quitting by Wednesday.</p>
  </>, <button class="btn primary block" onClick={() => setStep(1)}>See how it works</button>);

  if (step === 1) return wrap(<>
    <h1 class="title" style={{ marginTop: 20 }}>How Kept works</h1>
    <p class="desc">Three steps. About a minute a day.</p>
    <div class="card flush" style={{ marginTop: 22 }}>
      {[['list', '1. Make small promises', 'Read ten pages. One hour on the business. No spending after 10pm.'],
        ['check', '2. Tick them when you keep them', 'Every kept promise earns stars and grows your streak.'],
        ['bill', '3. Skipping has a cost', 'A skipped promise puts its time on The Bill. You pay it back by doing the work.']].map(([i, t, d]) =>
        <div class="li" style={{ alignItems: 'flex-start' }}><span class="ic"><Icon n={i} /></span><span class="tx"><b>{t}</b><small style={{ fontSize: 14 }}>{d}</small></span></div>)}
    </div>
    <div class="card" style={{ marginTop: 12, display: 'flex', gap: 14, alignItems: 'center' }}>
      <span style={{ color: '#8DB5FF' }}><Icon n="globe" size={22} /></span>
      <p class="body" style={{ fontSize: 14 }}>Works offline with no account. Go online any time for weekly leagues and a worldwide chat.</p>
    </div>
  </>, <button class="btn primary block" onClick={() => setStep(2)}>Choose my promises</button>);

  return wrap(<>
    <h1 class="title" style={{ marginTop: 20 }}>Pick two or three</h1>
    <p class="desc">Small ones you can keep today. You can change them any time.</p>
    <div class="card flush" style={{ marginTop: 22 }}>
      {IDEAS.map((x, i) => {
        const on = pick.includes(i);
        return <button class={'li' + (on ? ' kept' : '')} aria-pressed={on} onClick={() => setPick(on ? pick.filter(j => j !== i) : [...pick, i])}>
          <span class={'ck' + (on ? ' on' : '')}>{on && <Icon n="check" size={16} sw={2.6} />}</span>
          <span class="tx"><b style={{ color: '#E9EEF6' }}>{x.title}</b><small>By {x.time}{x.days ? ' · Mon, Wed, Fri' : ' · every day'}</small></span></button>;
      })}
    </div>
    <label class="field"><span>Or write your own</span><input class="input" maxLength={60} value={own} onInput={e => setOwn(e.currentTarget.value)} placeholder="Call one customer" /></label>
  </>, <button class="btn primary block" disabled={!pick.length && !own.trim()} onClick={finish}>Start keeping them</button>);
}
