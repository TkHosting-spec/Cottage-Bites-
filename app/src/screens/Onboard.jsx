// First open: the mentor gets to know you, then builds your first plan.
// Online, the AI runs the conversation and picks each question from your last answer.
// Offline (or if the AI is unavailable), a shorter scripted interview that still branches on your goal.
import { useEffect, useRef, useState } from 'preact/hooks';
import { update, STARTERS, UNITS, fmtTarget, uid } from '../store.js';
import { ARCHETYPES, RECOMMEND } from '../mentors.js';
import { interview, ERR } from '../api.js';
import { Orb, Icon } from '../ui.jsx';

const CATS = [['money', 'Make money online'], ['business', 'Grow my business'], ['fitness', 'Get in shape'], ['skill', 'Learn a skill'], ['creative', 'Build an audience']];
// scripted fallback: the follow-ups change with the goal, so nobody gets a one-size-fits-all form
const BY = {
  money: { doing: ['Nothing yet', 'Watching videos about it', 'I’ve tried, no sales yet', 'Making some, want more'], blocker: ['I don’t know what to sell', 'No time after work', 'Scared nobody buys', 'My phone'] },
  business: { doing: ['Just an idea so far', 'Running it part-time', 'Full-time, stuck', 'Growing, want faster'], blocker: ['Not enough customers', 'Doing everything myself', 'No clear plan', 'Cash flow'] },
  fitness: { doing: ['Nothing right now', 'Training on and off', '2–3 times a week', 'Every day, no progress'], blocker: ['No time', 'Food', 'I quit after a week', 'Don’t know what to do'] },
  skill: { doing: ['Haven’t started', 'Watching tutorials', 'Practising sometimes', 'Daily, but slowly'], blocker: ['No time', 'I get bored', 'Don’t know where to start', 'My phone'] },
  creative: { doing: ['Haven’t posted yet', 'Posting now and then', 'Posting often, no growth', 'Growing slowly'], blocker: ['Don’t know what to post', 'Scared of judgement', 'Inconsistent', 'Editing takes forever'] },
  other: { doing: ['Nothing yet', 'A few hours a week', 'Something every day', 'I keep starting and stopping'], blocker: ['My phone', 'No time', 'I don’t know where to start', 'I lose motivation'] }
};
const Q = [
  { k: 'name', q: 'First, what should I call you?', ph: 'Your first name' },
  { k: 'goal', q: n => `Good to meet you, ${n}. What do you want to be true 12 months from now? Be specific. A number helps.`, ph: 'e.g. Make $1,000 a month from my own store', opts: () => CATS.map(c => c[1]) },
  { k: 'doing', q: a => `“${a.goal}”. Honest answer: what are you actually doing about that right now?`, ph: 'What you really do each week', opts: a => BY[a.category].doing },
  { k: 'blocker', q: () => 'And what usually gets in the way?', ph: 'Be honest', opts: a => BY[a.category].blocker },
  { k: 'why', q: () => 'Last one. Why does this matter to you?', ph: 'The real reason', opts: () => ['Freedom from my 9–5', 'Look after my family', 'Prove it to myself'] }
];
const ACK = { doing: { 'Nothing yet': 'Good. Starting from zero means every day you log is progress.', 'I keep starting and stopping': 'That’s the most common one. A scoreboard fixes it, because you can see the gap.' }, blocker: { 'My phone': 'Noted. We’ll plan around it, not pretend it isn’t there.', 'No time': 'Then the plan has to be small. Small and done beats big and skipped.', 'No time after work': 'Then the plan has to fit the time you do have.' } };
const catOf = goal => { const g = goal.toLowerCase(); const hit = CATS.find(c => c[1] === goal); if (hit) return hit[0];
  if (/\$|£|€|money|income|sell|store|online/.test(g)) return 'money'; if (/business|client|customer|agency/.test(g)) return 'business';
  if (/fit|gym|weight|run|muscle|health/.test(g)) return 'fitness'; if (/follow|audience|content|youtube|tiktok|music|art/.test(g)) return 'creative'; if (/learn|skill|code|language|study/.test(g)) return 'skill'; return 'other'; };
const askText = (q, a) => typeof q.q === 'function' ? q.q(q.k === 'goal' ? a.name : a) : q.q;

export default function Onboard() {
  const [step, setStep] = useState(-1), [ans, setAns] = useState({}), [text, setText] = useState(''), [chat, setChat] = useState([]), [typing, setTyping] = useState(false), [picks, setPicks] = useState(null);
  // ai: null = not tried, { msgs, options, progress } while the AI leads, false = scripted
  const [ai, setAi] = useState(null);
  const end = useRef(null);
  useEffect(() => { end.current && end.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [chat.length, typing, picks, ai && ai.options]);

  const say = (t, delay = 650) => new Promise(r => { setTyping(true); setTimeout(() => { setTyping(false); setChat(c => [...c, { role: 'ai', t }]); r(); }, delay); });
  const ask = async (i, a) => { await say(askText(Q[i], a)); setStep(i); };
  const start = async () => { setStep(0); await say('Hi. I’m your mentor in Proof. Before I build anything, I want to understand what you’re after and what you’re doing about it right now.', 400); await ask(0, {}); };

  const toPicks = (plan, cat) => (plan && plan.length ? plan.map(p => [p.title, p.target, p.unit]) : STARTERS[cat]).map(([title, target, unit]) => ({ id: uid(), title, target, unit, on: true }));

  // one AI turn; on any failure, carry on with the scripted questions from the goal onwards
  const aiTurn = async (msgs, a) => {
    setTyping(true);
    try {
      const r = await interview(msgs);
      setTyping(false);
      const next = [...msgs, { role: 'assistant', text: r.reply }];
      setChat(c => [...c, { role: 'ai', t: r.reply }]);
      if (r.done) {
        const cat = r.profile.category;
        setAns({ ...a, ...r.profile, name: a.name, category: cat });
        setPicks(toPicks(r.plan, cat)); setAi({ msgs: next, options: [], progress: 100 });
      } else setAi({ msgs: next, options: r.options || [], progress: r.progress, profile: r.profile });
    } catch (e) {
      setTyping(false); setAi(false);
      const known = ai && ai.profile && ai.profile.goal;
      if (e.code && e.code !== 'offline' && e.code !== 'ai_not_configured') await say(ERR[e.code] || 'I lost the connection for a second. Let’s keep going here.', 300);
      if (known) { const b = { ...a, goal: ai.profile.goal, category: ai.profile.category || catOf(ai.profile.goal) }; setAns(b); return ask(2, b); }
      return ask(1, a);
    }
  };

  const answer = async v => {
    v = v.trim(); if (!v || typing) return;
    setText(''); setChat(c => [...c, { role: 'me', t: v }]);
    if (ai) { const msgs = [...ai.msgs, { role: 'user', text: v.slice(0, 400) }]; setAi({ ...ai, msgs, options: [] }); return aiTurn(msgs, ans); }
    const k = Q[step].k, a = { ...ans, [k]: k === 'name' ? v.slice(0, 30) : v.slice(0, 160) };
    if (k === 'goal') a.category = catOf(v);
    setAns(a); setStep(-2);
    if (k === 'name' && ai === null && navigator.onLine !== false) return aiTurn([{ role: 'user', text: `My name is ${a.name}.` }], a);
    const ack = ACK[k] && ACK[k][v]; if (ack) await say(ack, 600);
    if (step + 1 < Q.length) return ask(step + 1, a);
    await say(`Here’s my read: you want “${a.goal}”, and the thing that trips you up is “${a.blocker}”. So the plan starts small. Keep what fits, drop the rest. You can change it any time.`, 900);
    setPicks(toPicks(null, a.category));
  };

  const finish = () => {
    const cat = ans.category, mentor = RECOMMEND[cat] || 'coach';
    update(d => {
      d.profile = { name: ans.name, goal: ans.goal, why: ans.why || '', doing: ans.doing || '', blocker: ans.blocker || '', interests: ans.interests || '', category: cat };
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

  const cur = ai ? { ph: 'Type your answer', opts: () => ai.options } : step >= 0 ? Q[step] : null;
  const progress = picks ? 100 : ai ? ai.progress : Math.max(0, step) / Q.length * 100;
  const opts = cur && cur.opts && !typing && !picks ? cur.opts(ans) || [] : [];
  return <div class="page nonav" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}><span class="kicker">Getting to know you</span><span class="kicker accent">{picks ? 'Your plan' : ai ? `${Math.round(progress)}% understood` : `${Math.max(1, step + 1)} / ${Q.length}`}</span></div>
    <div class="bar" style={{ margin: '12px 0 20px' }}><b style={{ width: progress + '%' }} /></div>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}><Orb m={ARCHETYPES[0]} size={42} live={typing} /><div><b style={{ fontSize: 15 }}>Your mentor</b><div class="faint" style={{ fontSize: 13 }}>{typing ? 'Typing…' : 'Listening'}</div></div></div>
    <div style={{ flex: 1 }} aria-live="polite">
      {chat.map(m => <div class={'bub ' + (m.role === 'ai' ? 'ai' : 'me')}>{m.t}</div>)}
      {typing && <div class="bub ai"><span class="typing"><i /><i /><i /></span></div>}
      {opts.length > 0 && <div style={{ marginTop: 4 }}>{opts.map(o => <button class="opt" onClick={() => answer(o)}>{o}</button>)}</div>}
      {picks && <div class="card flush" style={{ marginTop: 6 }}>
        {picks.map(p => <button class="li" onClick={() => setPicks(ps => ps.map(x => x.id === p.id ? { ...x, on: !x.on } : x))} aria-pressed={p.on}>
          <span class={'ck' + (p.on ? ' on' : '')}>{p.on && <Icon n="check" size={16} sw={2.6} />}</span>
          <span class="tx"><b>{p.title}</b><small>Every day · {fmtTarget(p)}</small></span></button>)}
      </div>}
      <div ref={end} />
    </div>
    {picks ? <button class="btn primary block" style={{ marginTop: 18 }} disabled={!picks.some(p => p.on)} onClick={finish}>Start keeping score</button>
      : cur && !(step === -2 && !ai && typing) && <form class="composer" onSubmit={e => { e.preventDefault(); answer(text); }} style={{ display: 'flex', gap: 8, paddingTop: 14, position: 'sticky', bottom: 0, background: 'var(--bg)', paddingBottom: 'calc(10px + var(--safe-b))' }}>
        <input class="input" autoFocus aria-label="Your answer" value={text} onInput={e => setText(e.currentTarget.value)} placeholder={cur.ph} maxLength={ai ? 400 : 160} />
        <button class="btn primary" style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label="Send" disabled={!text.trim() || typing}><Icon n="send" /></button>
      </form>}
  </div>;
}
