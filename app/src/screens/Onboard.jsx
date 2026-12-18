// First open: the mentor interviews you, then builds your first plan. Works offline.
import { useEffect, useRef, useState } from 'preact/hooks';
import { update, STARTERS, UNITS, fmtTarget, uid } from '../store.js';
import { ARCHETYPES, RECOMMEND } from '../mentors.js';
import { Orb, Icon } from '../ui.jsx';

const CATS = [['money', 'Make money online'], ['business', 'Grow my business'], ['fitness', 'Get in shape'], ['skill', 'Learn a skill'], ['creative', 'Build an audience']];
const Q = [
  { k: 'name', q: 'First, what should I call you?', ph: 'Your first name' },
  { k: 'goal', q: n => `Good to meet you, ${n}. Where do you want to be 12 months from now? Be specific. A number helps.`, ph: 'e.g. Make $1,000 a month from my own store', opts: CATS.map(c => c[1]) },
  { k: 'why', q: 'Why does that matter to you?', ph: 'The real reason', opts: ['Freedom from my 9–5', 'Look after my family', 'Prove it to myself', 'I want more from life'] },
  { k: 'doing', q: 'Honest answer: what are you actually doing about it each week right now?', ph: 'What you really do', opts: ['Nothing yet', 'A few hours', 'Something every day', 'I keep starting and stopping'] },
  { k: 'blocker', q: 'What usually gets in the way?', ph: 'Be honest', opts: ['My phone', 'No time', 'I don’t know where to start', 'I lose motivation'] }
];
const ACK = { doing: { 'Nothing yet': 'Good. Starting from zero means every day you log is progress.', 'I keep starting and stopping': 'That’s the most common one. A scoreboard fixes it, because you can see the gap.' }, blocker: { 'My phone': 'Noted. We’ll plan around it, not pretend it isn’t there.', 'No time': 'Then the plan has to be small. Small and done beats big and skipped.' } };
const catOf = goal => { const g = goal.toLowerCase(); const hit = CATS.find(c => c[1] === goal); if (hit) return hit[0];
  if (/\$|£|€|money|income|sell|store|online/.test(g)) return 'money'; if (/business|client|customer|agency/.test(g)) return 'business';
  if (/fit|gym|weight|run|muscle|health/.test(g)) return 'fitness'; if (/follow|audience|content|youtube|tiktok|music|art/.test(g)) return 'creative'; if (/learn|skill|code|language|study/.test(g)) return 'skill'; return 'other'; };

export default function Onboard() {
  const [step, setStep] = useState(-1), [ans, setAns] = useState({}), [text, setText] = useState(''), [chat, setChat] = useState([]), [typing, setTyping] = useState(false), [picks, setPicks] = useState(null);
  const end = useRef(null);
  useEffect(() => { end.current && end.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [chat.length, typing, picks]);

  const say = (t, delay = 650) => new Promise(r => { setTyping(true); setTimeout(() => { setTyping(false); setChat(c => [...c, { role: 'ai', t }]); r(); }, delay); });
  const ask = async (i, a) => { const q = Q[i].q; await say(typeof q === 'function' ? q(a.name) : q); setStep(i); };
  const start = async () => { setStep(0); await say('Hi. I’m your mentor in Proof. I’ll learn what you want, then keep score of what you actually do about it. Five quick questions.', 400); await ask(0, {}); };

  const answer = async v => {
    v = v.trim(); if (!v || typing) return;
    const k = Q[step].k, a = { ...ans, [k]: k === 'name' ? v.slice(0, 30) : v.slice(0, 160) };
    setAns(a); setText(''); setChat(c => [...c, { role: 'me', t: v }]); setStep(-2);
    const ack = ACK[k] && ACK[k][v]; if (ack) await say(ack, 600);
    if (step + 1 < Q.length) return ask(step + 1, a);
    const cat = catOf(a.goal);
    await say(`Here’s my read: you want “${a.goal}”. Below is a starting daily plan for that. Keep what fits, drop the rest. You can change it any time.`, 900);
    setPicks(STARTERS[cat].map(([title, target, unit]) => ({ id: uid(), title, target, unit, on: true })));
    setAns({ ...a, category: cat });
  };

  const finish = () => {
    const cat = ans.category, mentor = RECOMMEND[cat] || 'coach';
    update(d => {
      d.profile = { name: ans.name, goal: ans.goal, why: ans.why, doing: ans.doing, blocker: ans.blocker, category: cat };
      d.plan = picks.filter(p => p.on).map(p => ({ id: p.id, title: p.title, target: p.unit === 'done' ? 1 : p.target, unit: p.unit, days: [0, 1, 2, 3, 4, 5, 6], createdAt: Date.now(), archived: false }));
      d.mentorId = mentor; d.onboarded = true;
      d.threads[mentor] = [{ role: 'assistant', text: `${ans.name}, your plan is set. Do one lesson a day on the Learn tab to keep your streak, log what you actually do on the Score tab, and talk to me here whenever you’re stuck. What’s the first thing you’ll do today?`, ts: Date.now() }];
    });
    location.hash = '#/learn';
  };

  if (step === -1) return <div class="page nonav" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
    <div style={{ textAlign: 'center' }}>
      <div class="crown-hero"><img src="/icons/crown.png" alt="" /></div>
      <h1 class="title wordmark" style={{ marginTop: 14 }}>Proof</h1>
      <p class="faint" style={{ margin: '6px 0 0', fontSize: 13, letterSpacing: '.12em', textTransform: 'uppercase' }}>by Millionaire Habits OS</p>
    </div>
    <div class="card" style={{ marginTop: 34 }}>
      <p class="words" style={{ margin: 0, fontSize: 21, fontWeight: 600, lineHeight: 1.32, letterSpacing: '-.02em' }}>{'Anyone can say what they want.'.split(' ').map((w, i) => <span style={{ animationDelay: .2 + i * .04 + 's' }}>{w}&nbsp;</span>)}<span class="accent">{'Proof keeps score of what you actually do.'.split(' ').map((w, i) => <span style={{ animationDelay: .45 + i * .04 + 's' }}>{w}&nbsp;</span>)}</span></p>
      {[['mentor', 'An AI mentor that learns your goal and checks in on you'], ['score', 'A daily, monthly and yearly scoreboard: planned vs done'], ['league', 'Worldwide leagues with people chasing the same things']].map(([i, t], n) =>
        <div class="feat reveal" style={{ animationDelay: .75 + n * .1 + 's' }}><span class="fi"><Icon n={i} /></span><span class="muted" style={{ fontSize: 15, lineHeight: 1.4 }}>{t}</span></div>)}
    </div>
    <button class="btn primary block" style={{ marginTop: 22 }} onClick={start}>Start the 2-minute interview</button>
    <p class="note" style={{ textAlign: 'center' }}>Works offline. No account needed to start.</p>
  </div>;

  const cur = step >= 0 ? Q[step] : null;
  const progress = picks ? 100 : Math.max(0, step) / Q.length * 100;
  return <div class="page nonav" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}><span class="kicker">Getting to know you</span><span class="kicker accent">{picks ? 'Your plan' : `${Math.max(1, step + 1)} / ${Q.length}`}</span></div>
    <div class="bar" style={{ margin: '12px 0 20px' }}><b style={{ width: progress + '%' }} /></div>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}><Orb m={ARCHETYPES[0]} size={42} live={typing} /><div><b style={{ fontSize: 15 }}>Your mentor</b><div class="faint" style={{ fontSize: 13 }}>{typing ? 'Typing…' : 'Listening'}</div></div></div>
    <div style={{ flex: 1 }} aria-live="polite">
      {chat.map(m => <div class={'bub ' + (m.role === 'ai' ? 'ai' : 'me')}>{m.t}</div>)}
      {typing && <div class="bub ai"><span class="typing"><i /><i /><i /></span></div>}
      {cur && cur.opts && step >= 0 && !typing && <div style={{ marginTop: 4 }}>{cur.opts.map(o => <button class="opt" onClick={() => answer(o)}>{o}</button>)}</div>}
      {picks && <div class="card flush" style={{ marginTop: 6 }}>
        {picks.map(p => <button class="li" onClick={() => setPicks(ps => ps.map(x => x.id === p.id ? { ...x, on: !x.on } : x))} aria-pressed={p.on}>
          <span class={'ck' + (p.on ? ' on' : '')}>{p.on && <Icon n="check" size={16} sw={2.6} />}</span>
          <span class="tx"><b>{p.title}</b><small>Every day · {fmtTarget(p)}</small></span></button>)}
      </div>}
      <div ref={end} />
    </div>
    {picks ? <button class="btn primary block" style={{ marginTop: 18 }} disabled={!picks.some(p => p.on)} onClick={finish}>Start keeping score</button>
      : cur && <form class="composer" onSubmit={e => { e.preventDefault(); answer(text); }} style={{ display: 'flex', gap: 8, paddingTop: 14, position: 'sticky', bottom: 0, background: 'var(--bg)', paddingBottom: 'calc(10px + var(--safe-b))' }}>
        <input class="input" autoFocus aria-label="Your answer" value={text} onInput={e => setText(e.currentTarget.value)} placeholder={cur.ph} maxLength={160} />
        <button class="btn primary" style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label="Send" disabled={!text.trim() || typing}><Icon n="send" /></button>
      </form>}
  </div>;
}
