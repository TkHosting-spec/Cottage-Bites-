import { track } from '../telemetry.js';
// First open: a short discovery conversation (about 7 questions) before anything else. The guide learns your dreams, where you are,
// what gets in the way, what drives you and what you'll commit to, then builds your plan from your own words.
// Online, the AI runs the conversation and picks each question from your last answer; offline (or if the AI is
// unavailable), a scripted version with the same five chapters. Every question can be skipped, and the whole
// thing is saved on the phone after each answer so it can be finished later.
import { useEffect, useRef, useState } from 'preact/hooks';
import { update, getState, STARTERS, UNITS, fmtTarget, uid } from '../store.js';
import { ARCHETYPES, RECOMMEND } from '../mentors.js';
import { interview, ERR, useSession } from '../api.js';
import { AuthGate } from './Auth.jsx';
import { Orb, Icon } from '../ui.jsx';
import { celebrate } from '../celebrate.jsx';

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
// The scripted discovery (used offline or when the AI is unavailable): five chapters, every question skippable.
const CH = { dream: 'Your dream', now: 'Where you are', obstacles: 'What gets in the way', drive: 'What drives you', commitment: 'Your commitment' };
const CH_KEYS = Object.keys(CH);
const CH_INTRO = {
  dream: 'Let’s start with the big picture.',
  now: 'Now, where you are today. No judgement, just the honest starting point.',
  obstacles: 'Let’s talk about what gets in the way. Skip anything you’d rather not answer.',
  drive: 'Now the good part: what you’re good at and what drives you.',
  commitment: 'Last part. Let’s make it concrete.'
};
const Q = [
  { k: 'name', c: 'dream', q: 'First, what should I call you?', ph: 'Your first name', noSkip: true },
  { k: 'dream', c: 'dream', q: n => `Good to meet you, ${n}. If nothing held you back, what would your life look like five years from now?`, ph: 'Describe it in your own words' },
  { k: 'goal', c: 'dream', q: () => 'Now bring it closer. What do you want to be true 12 months from now? Be specific. A number helps.', ph: 'e.g. Make $1,000 a month from my own store', opts: () => CATS.map(c => c[1]) },
  { k: 'money', c: 'dream', q: () => 'Money-wise, what would you want? An amount a month, savings, being debt-free…', ph: 'Your money goal', opts: () => ['Replace my salary', 'An extra $1,000 a month', 'Get out of debt'] },
  { k: 'lifestyle', c: 'dream', q: () => 'And day to day, what would your ideal week look like?', ph: 'Your ideal week', opts: () => ['Work from anywhere', 'More time with family', 'Travel more'] },
  { k: 'change', c: 'now', q: () => 'What’s the one thing about your life right now you most want to change?', ph: 'Be honest' },
  { k: 'doing', c: 'now', q: a => a.goal ? `“${a.goal}”. What are you actually doing about it right now?` : 'What are you actually doing about it right now?', ph: 'What you really do each week', opts: a => BY[a.category || 'other'].doing },
  { k: 'tried', c: 'now', q: () => 'Have you tried before? What happened?', ph: 'What you tried and how it went', opts: () => ['This is my first real try', 'Started, then stopped', 'Some progress, then stalled'] },
  { k: 'routine', c: 'now', q: () => 'What does a normal day look like for you?', ph: 'Work, study, family…', opts: () => ['Full-time job', 'Student', 'Busy with family', 'Self-employed'] },
  { k: 'time', c: 'now', q: () => 'Realistically, how much time can you give this on a normal day?', ph: 'e.g. 45 minutes', opts: () => ['15 minutes', '30–60 minutes', '1–2 hours', 'More than 2 hours'] },
  { k: 'blocker', c: 'obstacles', q: () => 'What usually gets in the way?', ph: 'Be honest', opts: a => BY[a.category || 'other'].blocker },
  { k: 'fears', c: 'obstacles', q: () => 'What’s your biggest fear or doubt about going for it?', ph: 'Your fear, in your words', opts: () => ['That I’ll fail', 'What people will think', 'Wasting time and money'] },
  { k: 'belief', c: 'obstacles', q: () => 'Which of these sounds most like the voice in your head about it?', ph: 'The belief, in your words', opts: a => BELIEFS[a.category] || BELIEFS.other },
  { k: 'strengths', c: 'drive', q: () => 'What are you naturally good at? What do people come to you for?', ph: 'Your strengths' },
  { k: 'interests', c: 'drive', q: () => 'What could you talk about for hours?', ph: 'Your interests and passions' },
  { k: 'motivators', c: 'drive', q: () => 'Who or what drives you? A person, a moment, a reason.', ph: 'What drives you', opts: () => ['My family', 'Proving people wrong', 'Freedom'] },
  { k: 'why', c: 'drive', q: () => 'Why does this goal really matter to you?', ph: 'The real reason', opts: () => ['Freedom from my 9–5', 'Look after my family', 'Prove it to myself'] },
  { k: 'sacrifice', c: 'commitment', q: () => 'What are you willing to give up or change to make room for this?', ph: 'What you’ll trade for it', opts: () => ['Less scrolling', 'Less TV and gaming', 'Waking up earlier'] },
  { k: 'target90', c: 'commitment', q: () => 'What would real progress look like 90 days from now?', ph: 'Your 90-day target' },
  { k: 'priority', c: 'commitment', q: () => 'Last one. If you could only focus on one thing this month, what would it be?', ph: 'Your one priority' }
];
// the short path: seven essentials (testers found 20 questions too many)
const KEEP = ['name', 'goal', 'why', 'doing', 'time', 'blocker', 'target90'];
Q.splice(0, Q.length, ...KEEP.map(k => Q.find(q => q.k === k)));
Q.find(q => q.k === 'why').c = 'dream';
Q.find(q => q.k === 'target90').q = () => 'Last one. What would real progress look like 90 days from now?';
const BELIEFS = {
  money: ['I’m not a sales person', 'It’s too saturated now', 'I need money to make money', 'Nobody would buy from me'],
  business: ['I have to do it all myself', 'I’m too small to compete', 'I’m not a natural leader', 'It’s too risky to grow'],
  fitness: ['I don’t have the genes', 'I always quit', 'I’m too busy to train', 'It’s too late for me'],
  skill: ['I’m not smart enough', 'I’m too old to learn this', 'I need to be good first', 'I don’t have the talent'],
  creative: ['Nobody wants to hear from me', 'I’m not creative enough', 'It’s too late to start', 'People will judge me'],
  other: ['I’m not that type of person', 'It’s too late for me', 'I need more time first', 'I always give up']
};
const ACK = {
  belief: { _: 'Thank you. We won’t argue with that belief. We’ll test it, one small action at a time, and let your record answer it.' },
  doing: { 'Nothing yet': 'Good. Starting from zero means every day you log is progress.', 'I keep starting and stopping': 'That’s the most common one. A scoreboard helps, because you can see the gap.' },
  blocker: { 'My phone': 'Noted. We’ll plan around it, not pretend it isn’t there.', 'No time': 'Then the plan has to be small. Small and done beats big and skipped.', 'No time after work': 'Then the plan has to fit the time you do have.' },
  fears: { _: 'That’s an honest answer. Fear doesn’t have to go away first. We’ll make the steps small enough to take anyway.' },
  tried: { 'Started, then stopped': 'Then this time we’ll build it so stopping for a day doesn’t mean stopping.' }
};
const SKIPPED = ['No problem, we’ll skip that.', 'That’s fine. Moving on.', 'Sure, let’s leave that one.'];
// suggested stepping stones for the scripted path; the last one is their own 90-day target when they gave one
const STONES = {
  money: ['Choose one thing to sell', 'Build it and put it online', 'Show it to your first 20 people', 'Make your first sale'],
  business: ['Write down this month’s numbers', 'Pick one way to find customers', 'Contact 50 potential customers', 'Land 5 new customers'],
  fitness: ['Train 3 times in one week', 'Four weeks without missing a session', 'Beat one personal best'],
  skill: ['Finish one beginner project', 'Practise 20 days in a month', 'Make something you can show people'],
  creative: ['Post 7 days in a row', 'Publish 30 pieces', 'Reach your first 100 followers'],
  other: ['Keep your plan for 7 days', 'Keep it for 30 days', 'Finish one clear milestone']
};
const catOf = goal => { const g = goal.toLowerCase(); const hit = CATS.find(c => c[1] === goal); if (hit) return hit[0];
  if (/\$|£|€|money|income|sell|store|online/.test(g)) return 'money'; if (/business|client|customer|agency/.test(g)) return 'business';
  if (/fit|gym|weight|run|muscle|health/.test(g)) return 'fitness'; if (/follow|audience|content|youtube|tiktok|music|art/.test(g)) return 'creative'; if (/learn|skill|code|language|study/.test(g)) return 'skill'; return 'other'; };
const askText = (q, a) => typeof q.q === 'function' ? q.q(q.k === 'dream' ? a.name : a) : q.q;

// the discovery is saved on this phone after every answer, so it can be finished later
const DRAFT = 'proof.discovery';
const loadDraft = () => { try { const d = JSON.parse(localStorage.getItem(DRAFT)); return d && d.v === 1 ? d : null; } catch { return null; } };
const saveDraft = d => { try { localStorage.setItem(DRAFT, JSON.stringify({ v: 1, savedAt: Date.now(), ...d })); } catch {} };
export const clearDraft = () => { try { localStorage.removeItem(DRAFT); } catch {} };
const clean = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => typeof v === 'string' && v.trim()));

export default function Onboard() {
  const draft = useRef(loadDraft()).current;
  const [step, setStep] = useState(draft ? draft.step : -1), [ans, setAns] = useState(draft ? draft.ans : {}), [text, setText] = useState(''), [chat, setChat] = useState(draft ? draft.chat : []), [typing, setTyping] = useState(false), [picks, setPicks] = useState(draft && draft.picks || null);
  // ai: null = not tried, { msgs, options, progress, chapter, profile } while the AI leads, false = scripted
  const [ai, setAi] = useState(draft ? draft.ai : null), [portrait, setPortrait] = useState(false), [paused, setPaused] = useState(false);
  const [stones, setStones] = useState(draft && draft.stones || []), [skipped, setSkipped] = useState(draft && draft.skipped || []);
  const end = useRef(null), resumed = useRef(false), ses = useSession();
  const [gate, setGate] = useState(false);
  useEffect(() => { end.current && end.current.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [chat.length, typing, picks, ai && ai.options]);
  useEffect(() => { if (step !== -1) saveDraft({ step: step === -2 ? lastStep.current : step, ans, chat: chat.slice(-80), ai, picks, stones, skipped }); }, [step, ans, chat, ai, picks, stones, skipped]);
  const lastStep = useRef(draft ? draft.step : 0);

  const say = (t, delay = 650) => new Promise(r => { setTyping(true); setTimeout(() => { setTyping(false); setChat(c => [...c, { role: 'ai', t }]); r(); }, delay); });
  // the next scripted question that hasn't been answered or skipped yet
  const nextIdx = (a, sk) => Q.findIndex(q => !(q.k in a) && !sk.includes(q.k) && !(q.k === 'goal' && a.goal));
  const ask = async (i, a, prev) => {
    if (i < 0) return wrapScripted(a);
    const q = Q[i];
    if (q.k !== 'name' && (!prev || prev.c !== q.c)) await say(CH_INTRO[q.c], 500);
    await say(askText(q, a)); lastStep.current = i; setStep(i);
  };
  const start = async () => {
    setStep(0);
    await say('Hi. I’m your guide in Proof. Before I build anything, I want to really understand you: what you dream about, where you are now, what gets in the way and what drives you. Take your time. Everything else in the app is built from this.', 400);
    await ask(0, {});
  };
  // pick up where they left off
  useEffect(() => {
    if (!draft || resumed.current || step === -1) return; resumed.current = true;
    (async () => {
      await say(`Welcome back${draft.ans.name ? ', ' + draft.ans.name : ''}. Your answers were saved. Let’s pick up where we left off.`, 500);
      if (draft.picks) return;
      if (draft.ai) return;
      const i = nextIdx(draft.ans, draft.skipped || []); await ask(i, draft.ans, Q[i]);
    })();
  }, []);

  const toPicks = (plan, cat) => (plan && plan.length ? plan.map(p => [p.title, p.target, p.unit]) : STARTERS[cat]).map(([title, target, unit]) => ({ id: uid(), title, target, unit, on: true }));

  // one AI turn; on any failure, carry on with the scripted questions that are still open
  const aiTurn = async (msgs, a, finishNow = false) => {
    setTyping(true);
    const known = { ...clean(ai && ai.profile), ...clean(a) };
    try {
      const r = await interview(msgs, known, finishNow);
      setTyping(false);
      const next = [...msgs, { role: 'assistant', text: r.reply }];
      setChat(c => [...c, { role: 'ai', t: r.reply }]);
      if (r.done) {
        const cat = r.profile.category, b = { ...clean(r.profile), name: a.name || r.profile.name, category: cat };
        setAns(b); setStones(r.milestones || []);
        setPicks(toPicks(r.plan, cat)); setAi({ msgs: next, options: [], progress: 100, chapter: 'commitment', profile: r.profile });
      } else setAi({ msgs: next, options: r.options || [], progress: r.progress, chapter: r.chapter, profile: r.profile });
    } catch (e) {
      setTyping(false); setAi(false);
      if (e.code && e.code !== 'offline' && !/^ai_(not_configured|key_rejected|no_credit)$/.test(e.code)) await say(ERR[e.code] || 'I lost the connection for a second. Let’s keep going here.', 300);
      const b = { ...known }; if (b.goal && !b.category) b.category = catOf(b.goal);
      setAns(b);
      const i = nextIdx(b, skipped); return ask(i, b, i >= 0 ? Q[i] : null);
    }
  };

  const answer = async (v, skip = false) => {
    v = (v || '').trim(); if ((!v && !skip) || typing) return;
    setText(''); setChat(c => [...c, { role: 'me', t: skip ? 'Skip this one' : v, skip }]);
    if (ai) { const msgs = [...ai.msgs, { role: 'user', text: skip ? 'I’d rather skip this question.' : v.slice(0, 600) }]; setAi({ ...ai, msgs, options: [] }); return aiTurn(msgs, ans); }
    const q = Q[step], k = q.k;
    let a = ans, sk = skipped;
    if (skip) { sk = [...skipped, k]; setSkipped(sk); }
    else { a = { ...ans, [k]: k === 'name' ? v.slice(0, 30) : v.slice(0, 200) }; if (k === 'goal') a.category = catOf(v); setAns(a); }
    setStep(-2);
    if (k === 'name' && ai === null && navigator.onLine !== false) return aiTurn([{ role: 'user', text: `My name is ${a.name}.` }], a);
    if (skip) await say(SKIPPED[sk.length % SKIPPED.length], 450);
    else { const ack = ACK[k] && (ACK[k][v] || ACK[k]._); if (ack) await say(ack, 600); }
    const i = nextIdx(a, sk);
    return ask(i, a, q);
  };

  const wrapScripted = async a => {
    const parts = [a.dream && `you dream of “${a.dream}”`, a.goal && `this year you want “${a.goal}”`, a.blocker && `what trips you up is “${a.blocker}”`, a.belief && `part of you believes “${a.belief}”`].filter(Boolean);
    await say(`Thank you${a.name ? ', ' + a.name : ''}. Here’s what I heard: ${parts.length ? parts.join(', ') + '.' : 'you’d rather keep most of it to yourself for now, and that’s fine.'} We’re not changing all of it overnight. We’re getting 1% closer every day. Here’s your plan. Keep what fits, drop the rest.`, 900);
    const cat = a.category || 'other';
    setStones([...STONES[cat], ...(a.target90 ? [a.target90] : [])].slice(0, 5));
    setPicks(toPicks(null, cat));
  };
  // build the plan now with what they've shared so far
  const wrapNow = () => {
    if (typing) return;
    if (ai) { const msgs = [...ai.msgs, { role: 'user', text: 'I’d like to finish here and see my plan.' }]; setChat(c => [...c, { role: 'me', t: 'Build my plan with what I’ve shared' }]); setAi({ ...ai, msgs, options: [] }); return aiTurn(msgs, ans, true); }
    setChat(c => [...c, { role: 'me', t: 'Build my plan with what I’ve shared' }]); setStep(-2); wrapScripted(ans);
  };

  const finish = () => {
    const cat = ans.category || 'other', mentor = RECOMMEND[cat] || 'coach';
    update(d => {
      d.profile = { ...clean(ans), name: ans.name || '', goal: ans.goal || ans.dream || 'Get 1% closer every day', category: cat };
      d.milestones = stones.map(t => ({ id: uid(), title: t, done: false }));
      d.plan = picks.filter(p => p.on).map(p => ({ id: p.id, title: p.title, target: p.unit === 'done' ? 1 : p.target, unit: p.unit, days: [0, 1, 2, 3, 4, 5, 6], createdAt: Date.now(), archived: false }));
      d.mentorId = mentor; d.onboarded = true; track('onboard_done'); d.discoveredAt = Date.now();
      const g = ans.goal || ans.dream;
      d.threads[mentor] = [{ role: 'assistant', text: `${ans.name || 'Right'}, here’s how we’ll do this. We’re not changing your whole life overnight. We’re getting you 1% closer${g ? ` to “${g}”` : ''} every day.${ans.belief ? ` And we’ll test “${ans.belief}” against what you actually do.` : ''} Today’s 1% is “${(picks.find(p => p.on) || {}).title || 'one small step'}”. When will you do it?`, ts: Date.now() }];
    });
    clearDraft();
    location.hash = '#/home';
    setTimeout(() => celebrate([{ kind: 'badge', id: 'day-one', title: 'Day one', text: 'Your first 1% starts now. One small move today is enough.', icon: 'spark' }]), 900);
  };

  // an account comes first, so the discovery is saved to the person, not just this phone
  const begin = () => { if (!ses && !localStorage.getItem('proof.localOnly')) setGate(true); else start(); };
  if (gate && !ses) return <AuthGate onDone={() => { setGate(false); if (!getState().onboarded) start(); }} onOffline={() => { try { localStorage.setItem('proof.localOnly', '1'); } catch {} setGate(false); start(); }} />;
  if (step === -1) return <PromiseIntro onStart={begin} onLogin={() => { location.hash = '#/login'; setGate(true); }} signedIn={!!ses} />;

  if (paused) return <div class="page nonav paused-page">
    <span class="fi big"><Icon n="lock" size={26} /></span>
    <h1 class="pt-h" style={{ textAlign: 'center' }}>Saved. Finish whenever you’re ready.</h1>
    <p class="pt-note" style={{ textAlign: 'center' }}>Your answers stay on this phone. Close the app any time; next time you open it, we’ll pick up exactly where you left off.</p>
    <button class="btn primary block" onClick={() => setPaused(false)}>Keep going now</button>
  </div>;

  if (portrait) {
    const first = picks.find(p => p.on);
    const rows = [['Your dream', ans.dream], ['In 12 months', ans.goal], ['In 90 days', ans.target90], ['Where you are', ans.doing || ans.change], ['The belief we’ll test', ans.belief], ['Why it matters', ans.why]].filter(r => r[1]);
    return <div class="page nonav portrait-page">
      <div class="kicker">Your story, in your words</div>
      <h1 class="pt-h">{ans.name ? `${ans.name}, this is day one.` : 'This is day one.'}</h1>
      {rows.length > 0 && <div class="card pt-card">
        {rows.map(([k, v], n) => <div class="pt-row" style={{ animationDelay: .15 + n * .1 + 's' }}><small>{k}</small><b>{v}</b></div>)}
      </div>}
      {stones.length > 0 && <div class="card pt-card">
        <small class="pt-lbl">Your stepping stones</small>
        {stones.map((t, n) => <div class="pt-stone" style={{ animationDelay: .3 + n * .1 + 's' }}><span>{n + 1}</span><b>{t}</b></div>)}
      </div>}
      {first && <div class="card pt-card"><div class="pt-first"><span class="pt-one">1%</span><span><small>Your first 1% today</small><b>{first.title}</b></span></div></div>}
      <p class="pt-note">You don’t have to become that person today. Just 1% closer. You can read, change or delete any of this in You → My story.</p>
      <button class="btn primary block" onClick={finish}>Take my first step</button>
      <button class="link-btn" style={{ alignSelf: 'center' }} onClick={() => setPortrait(false)}>Change my plan</button>
    </div>;
  }

  const cur = ai ? { ph: 'Type your answer', opts: () => ai.options } : step >= 0 ? Q[step] : null;
  const answered = Object.keys(clean(ans)).length + skipped.length;
  const progress = picks ? 100 : ai ? ai.progress : Math.round(answered / Q.length * 100);
  const chapter = picks ? 'commitment' : ai ? ai.chapter || 'dream' : (Q[step >= 0 ? step : lastStep.current] || Q[0]).c;
  const ci = CH_KEYS.indexOf(chapter);
  const opts = cur && cur.opts && !typing && !picks ? cur.opts(ans) || [] : [];
  const canWrap = !picks && !typing && (ai ? ai.progress >= 35 : answered >= 8);
  const canSkip = cur && !picks && !(cur.noSkip) && !(ai && ai.msgs.length < 2);
  return <div class="page nonav" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <div class="disc-top">
      <span class="kicker">{picks ? 'Your plan' : `Chapter ${ci + 1} of 5 · ${CH[chapter]}`}</span>
      {!picks && <button class="link-btn disc-save" onClick={() => setPaused(true)}>Save & finish later</button>}
    </div>
    <div class="disc-chapters" aria-label={`${progress}% understood`}>{CH_KEYS.map((k, n) => <i class={n < ci ? 'done' : n === ci ? 'on' : ''}><b style={{ width: n < ci ? '100%' : n === ci ? (picks ? 100 : Math.max(8, Math.min(100, (progress - n * 20) * 5))) + '%' : 0 }} /></i>)}</div>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '18px 0 12px' }}><Orb m={ARCHETYPES[0]} size={42} live={typing} /><div><b style={{ fontSize: 15 }}>Your guide</b><div class="faint" style={{ fontSize: 13 }}>{typing ? 'Typing…' : 'Listening'}</div></div></div>
    <p class="disc-privacy"><Icon n="lock" size={14} /> Your answers stay on this phone. Skip anything you’d rather not share, and change or delete it any time.</p>
    <div style={{ flex: 1 }} aria-live="polite">
      {chat.map(m => <div class={'bub ' + (m.role === 'ai' ? 'ai' : 'me') + (m.skip ? ' skip' : '')}>{m.t}</div>)}
      {typing && <div class="bub ai"><span class="typing"><i /><i /><i /></span></div>}
      {opts.length > 0 && <div style={{ marginTop: 4 }}>{opts.map(o => <button class="opt" onClick={() => answer(o)}>{o}</button>)}</div>}
      {picks && <div class="card flush" style={{ marginTop: 6 }}>
        {picks.map(p => <button class="li" onClick={() => setPicks(ps => ps.map(x => x.id === p.id ? { ...x, on: !x.on } : x))} aria-pressed={p.on}>
          <span class={'ck' + (p.on ? ' on' : '')}>{p.on && <Icon n="check" size={16} sw={2.6} />}</span>
          <span class="tx"><b>{p.title}</b><small>Every day · {fmtTarget(p)}</small></span></button>)}
      </div>}
      <div ref={end} />
    </div>
    {picks ? <button class="btn primary block" style={{ marginTop: 18 }} disabled={!picks.some(p => p.on)} onClick={() => setPortrait(true)}>This is my plan</button>
      : cur && !(step === -2 && !ai && typing) && <div class="composer-wrap">
        {(canSkip || canWrap) && <div class="disc-actions">
          {canSkip && <button class="chip-btn" disabled={typing} onClick={() => answer('', true)}>Skip this one</button>}
          {canWrap && <button class="chip-btn" onClick={wrapNow}>Build my plan with what I’ve shared</button>}
        </div>}
        <form class="composer" onSubmit={e => { e.preventDefault(); answer(text); }} style={{ display: 'flex', gap: 8 }}>
          <input class="input" autoFocus aria-label="Your answer" value={text} onInput={e => setText(e.currentTarget.value)} placeholder={cur.ph} maxLength={ai ? 600 : 200} />
          <button style={{ width: 52, padding: 0, flexShrink: 0 }} aria-label="Send" disabled={typing} aria-disabled={!text.trim()} class={"btn primary" + (text.trim() ? "" : " idle")}><Icon n="send" /></button>
        </form>
      </div>}
  </div>;
}

// ---------- the promise: three short screens before the guide starts talking
const BELIEF_LINES = ['I’m not the type of person who…', 'It’s too late for me.', 'I need more time first.'];
function PromiseIntro({ onStart, onLogin, signedIn }) {
  const [i, setI] = useState(0), [dir, setDir] = useState(1);
  const go = n => { setDir(n > i ? 1 : -1); setI(n); };
  useEffect(() => { const f = e => { if (e.key === 'ArrowRight' || e.key === 'Enter') i < 2 ? go(i + 1) : onStart(); if (e.key === 'ArrowLeft' && i) go(i - 1); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  const sw = useRef(null);
  const panels = [
    <>
      <div class="pr-grid" aria-hidden="true">{Array.from({ length: 100 }, (_, n) => <i class={n === 0 ? 'on' : ''} style={{ animationDelay: n * 6 + 'ms' }} />)}</div>
      <div class="pr-kick">The Proof promise</div>
      <h1 class="pr-h">You don’t have to change your whole life overnight.</h1>
      <p class="pr-p">Just become <b class="accent">1% closer</b> to the person you want to be. Today. Then again tomorrow.</p>
    </>,
    <>
      <div class="pr-beliefs" aria-hidden="true">{BELIEF_LINES.map((t, n) => <span style={{ animationDelay: .3 + n * .5 + 's' }}><s style={{ animationDelay: 1 + n * .5 + 's' }}>{t}</s></span>)}<em style={{ animationDelay: 2.7 + 's' }}>Let’s test that.</em></div>
      <div class="pr-kick">Change what you believe is possible</div>
      <h1 class="pr-h">Most goals don’t stall on information. They stall on a belief.</h1>
      <p class="pr-p">Your guide helps you spot the one holding you back, then test it with small actions you can see, instead of arguing with it.</p>
    </>,
    <>
      <div class="pr-steps">
        {[['mentor', 'A guide that learns you', 'Your ambitions, what you’re doing now, what gets in the way and what you believe.'], ['spark', 'One small move a day', 'A short lesson, your plan, and a challenge the whole community does.'], ['score', 'Proof you can see', 'Scores, streaks and levels, with people worldwide doing the same.']].map(([ic, t, d], n) =>
          <div class="pr-step" style={{ animationDelay: .15 + n * .14 + 's' }}><span class="fi"><Icon n={ic} /></span><span><b>{t}</b><small>{d}</small></span></div>)}
      </div>
      <div class="pr-kick">How you’ll get there</div>
      <h1 class="pr-h">Your goal, broken into today.</h1>
      <p class="pr-p">No overnight promises. Just steady, measurable progress you can look back on.</p>
    </>
  ];
  const touch = { onPointerDown: e => { sw.current = e.clientX; }, onPointerUp: e => { const d = e.clientX - (sw.current ?? e.clientX); sw.current = null; if (d < -50 && i < 2) go(i + 1); if (d > 50 && i > 0) go(i - 1); } };
  return <div class="page nonav promise" {...touch}>
    <header class="pr-brand"><span class="op-crown sm"><i class="orbit o1" /><img src="/icons/crown.png" alt="" /></span><span class="op-div" /><span class="op-word"><b>PROOF</b><small>MILLIONAIRE HABITS OS</small></span></header>
    <section class={'pr-panel ' + (dir > 0 ? 'fwd' : 'back')} key={i} aria-live="polite">{panels[i]}</section>
    <footer class="pr-foot">
      <div class="pr-dots" role="tablist" aria-label="Intro">{[0, 1, 2].map(n => <button role="tab" aria-selected={n === i} aria-label={`Screen ${n + 1}`} class={n === i ? 'on' : ''} onClick={() => go(n)} />)}</div>
      {i < 2 ? <button class="btn primary block" onClick={() => go(i + 1)}>Continue</button> : <button class="btn primary block" onClick={onStart}>Meet your guide</button>}
      <p class="note" style={{ textAlign: 'center', margin: '12px 0 0' }}>{i < 2 ? <button class="link-btn" style={{ marginTop: 0, color: 'var(--text3)', fontWeight: 500 }} onClick={onStart}>Skip</button> : 'Take your time. Save and finish later whenever you like.'}</p>
      {!signedIn && <p class="note" style={{ textAlign: 'center', margin: '6px 0 0' }}><button class="link-btn" style={{ marginTop: 0 }} onClick={onLogin}>I already have an account</button></p>}
    </footer>
  </div>;
}
