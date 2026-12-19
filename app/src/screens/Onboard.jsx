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
const CH = { dream: 'Your ambition', now: 'Where you are', obstacles: 'What’s in the way', drive: 'You', commitment: 'One year from now' };
const CH_KEYS = Object.keys(CH);
const CH_INTRO = {};
const STAGES = ['Just getting started', 'Have a plan, no action yet', 'Making progress', 'Progress, but stuck', 'Already working seriously'];
const OBSTACLES = ['Money or resources', 'Knowledge or skills', 'Fear of failure', 'Procrastination', 'Lack of direction', 'Lack of confidence'];
const LEARN = ['Step by step', 'Practical challenges', 'Detailed lessons', 'Talking it through', 'A mix'];
const TIMES = ['10–15 minutes', '30 minutes', '1 hour', '2+ hours', 'Depends on the day'];
// a vague or unsure ambition gets one gentle follow-up; a clear one doesn't
const UNSURE = /not sure|don.?t know|no idea|unsure|idk/i;
const vague = g => !g || /not sure|don.?t know|no idea|unsure|idk|anything|everything|^success|^rich|^better/i.test(g) || g.trim().split(/\s+/).length < 3;
const FOLLOW = {
  money: ['What would you sell, or what are you selling now?', 'Not sure yet', 'A digital product', 'A service'],
  business: ['What’s the business, and do you have customers yet?', 'Just an idea', 'A few customers', 'Steady customers'],
  fitness: ['What do you train for, and where are you starting from?', 'Starting from zero', 'Training on and off', 'Training seriously'],
  skill: ['Which skill, and what would you use it for?', 'For a new job', 'For my own project', 'Just for me'],
  creative: ['Which platform, and what do you make?', 'TikTok', 'YouTube', 'Instagram'],
  other: ['That’s okay. What do you enjoy, or what do people come to you for?']
};
const Q = [
  { k: 'name', c: 'dream', q: 'What should I call you?', ph: 'Your first name', noSkip: true },
  { k: 'goal', c: 'dream', q: n => `Good to meet you, ${n}. So tell me: what’s the thing you most want to achieve or become? Big or small, it’s yours.`, ph: 'In your own words', opts: () => CATS.map(c => c[1]) },
  { k: 'work', c: 'dream', when: a => vague(a.goal) || CATS.some(c => c[1] === a.goal), q: a => (FOLLOW[a.category || 'other'] || FOLLOW.other)[0], ph: 'A little more detail', opts: a => (FOLLOW[a.category || 'other'] || FOLLOW.other).slice(1) },
  { k: 'why', c: 'dream', q: () => 'Why does that matter to you? What would change in your life if you got there?', ph: 'The real reason', opts: () => ['Freedom', 'Look after my family', 'Prove it to myself'] },
  { k: 'stage', c: 'now', q: () => 'Where are you with it right now? No wrong answer, it just tells me where to start.', ph: 'Where you are', opts: () => STAGES },
  { k: 'blocker', c: 'obstacles', q: () => 'What’s the biggest thing standing in your way? Pick one or say it your way.', ph: 'Say it your way', opts: () => OBSTACLES },
  { k: 'change', c: 'obstacles', q: () => 'If you could change one thing about yourself to make this easier, what would it be?', ph: 'One thing', opts: () => ['Be more consistent', 'Be more confident', 'Stop overthinking'] },
  { k: 'routine', c: 'now', q: () => 'What does a normal day look like for you?', ph: 'Work, study, family…', opts: () => ['Full-time job', 'Student', 'Busy with family', 'Self-employed'] },
  { k: 'strengths', c: 'drive', q: () => 'What are you naturally good at? The thing people come to you for.', ph: 'Your strengths' },
  { k: 'learn', c: 'drive', q: () => 'How do you like to learn new things?', ph: 'How you learn best', opts: () => LEARN },
  { k: 'time', c: 'now', q: () => 'Honestly, how much time can you give this on a normal day?', ph: 'e.g. 45 minutes', opts: () => TIMES },
  { k: 'vision', c: 'commitment', q: () => 'Last one. Picture a year from today. What would make you proud to look back on?', ph: 'One year from now' }
];
const BELIEFS = {
  money: ['I’m not a sales person', 'It’s too saturated now', 'I need money to make money', 'Nobody would buy from me'],
  business: ['I have to do it all myself', 'I’m too small to compete', 'I’m not a natural leader', 'It’s too risky to grow'],
  fitness: ['I don’t have the genes', 'I always quit', 'I’m too busy to train', 'It’s too late for me'],
  skill: ['I’m not smart enough', 'I’m too old to learn this', 'I need to be good first', 'I don’t have the talent'],
  creative: ['Nobody wants to hear from me', 'I’m not creative enough', 'It’s too late to start', 'People will judge me'],
  other: ['I’m not that type of person', 'It’s too late for me', 'I need more time first', 'I always give up']
};
const ACK = {
  why: { _: v => `“${v}”. That’s the reason I’ll hold onto for the days it feels hard.` },
  stage: { 'Just getting started': 'Good. Starting from zero means every small step counts.', 'Have a plan, no action yet': 'Then we’ll turn the plan into one small action a day.', 'Progress, but stuck': 'Stuck usually means the next step isn’t clear yet. We’ll fix that.', _: 'Good, that tells me where to start.' },
  blocker: { 'Fear of failure': 'That’s honest. Fear doesn’t have to go first. We’ll make the steps small enough to take anyway.', 'Procrastination': 'Then the steps have to be small enough that starting is easy.', 'Lack of direction': 'Then step one is a clear direction. We’ll find it together.', 'Lack of confidence': 'Confidence follows evidence. We’ll build you some, one day at a time.', _: 'Noted. We’ll plan around it, not pretend it isn’t there.' },
  learn: { _: 'Got it. I’ll teach you that way.' },
  time: { '10–15 minutes': 'Then we keep it small. Small and done beats big and skipped.', 'Depends on the day': 'Then we plan for the busy days, and the good days are a bonus.', _: 'Good. I’ll fit the plan to that.' }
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
const lower = t => { t = String(t).trim().replace(/[.!]+$/, ''); return /^I\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); };
const LEARN_SAY = { 'Step by step': 'step by step', 'Practical challenges': 'by doing', 'Detailed lessons': 'from detailed lessons', 'Talking it through': 'by talking it through', 'A mix': 'with a mix' };
const askText = (q, a) => typeof q.q === 'function' ? q.q(q.k === 'goal' ? a.name : a) : q.q;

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
  const nextIdx = (a, sk) => Q.findIndex(q => !(q.k in a) && !sk.includes(q.k) && !(q.k === 'goal' && a.goal) && (!q.when || q.when(a)) && !(q.when && sk.includes('goal')));
  const ask = async (i, a, prev) => {
    if (i < 0) return wrapScripted(a);
    const q = Q[i];
        await say(askText(q, a)); lastStep.current = i; setStep(i);
  };
  const start = async () => {
    setStep(0);
    await say('Hi there! I’m your personal Mentor. I’m here to help you turn that dream of yours into something real. We’ll take it one step at a time, and I’ll be with you along the way.', 500);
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

  const toPicks = (plan, cat, time) => {
    const cap = { '10–15 minutes': 15, '30 minutes': 30, '1 hour': 60 }[time];
    const rows = (plan && plan.length ? plan.map(p => [p.title, p.target, p.unit]) : STARTERS[cat]).map(([title, target, unit]) => ({ id: uid(), title, target: !plan && cap && unit === 'min' ? Math.min(target, Math.max(5, Math.round(cap * .6 / 5) * 5)) : target, unit, on: true }));
    if (!plan && cap && cap <= 15) rows.forEach((r, i) => { if (i >= 2) r.on = false; });
    return rows;
  };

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
      // the conversation simply carries on with the built-in questions; no error talk in the middle of getting to know someone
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
    else { let ack = ACK[k] && (ACK[k][v] || ACK[k]._); if (typeof ack === 'function') ack = ack(v.length > 70 ? v.slice(0, 67).trimEnd() + '…' : v); if (ack) await say(ack, 600); }
    const i = nextIdx(a, sk);
    return ask(i, a, q);
  };

  const wrapScripted = async a => {
    const q2 = t => `“${String(t).trim().replace(/[.!]+$/, '')}”`;
    await say(`Thank you${a.name ? ', ' + a.name : ''}. I’ve got a clear picture${a.goal && !UNSURE.test(a.goal) ? `: you want ${q2(a.goal)}` : ''}${a.why ? `, and it matters because of ${q2(a.why)}` : ''}. We won’t change everything overnight. We’ll get 1% closer every day. Here’s a daily plan to start with. Keep what fits.`, 900);
    const cat = a.category || 'other';
    setStones([...STONES[cat].slice(0, 4), ...(a.vision ? [a.vision.slice(0, 90)] : [])].slice(0, 5));
    setPicks(toPicks(null, cat, a.time));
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
      const unsure = !ans.goal || UNSURE.test(ans.goal), goal = unsure ? (ans.vision || ans.dream || 'Find my direction') : ans.goal;
      d.profile = { ...clean(ans), name: ans.name || '', goal: goal.slice(0, 120), category: cat };
      d.milestones = stones.map(t => ({ id: uid(), title: t, done: false }));
      d.plan = picks.filter(p => p.on).map(p => ({ id: p.id, title: p.title, target: p.unit === 'done' ? 1 : p.target, unit: p.unit, days: [0, 1, 2, 3, 4, 5, 6], createdAt: Date.now(), archived: false }));
      d.mentorId = mentor; d.onboarded = true; track('onboard_done'); d.discoveredAt = Date.now();
      const g = unsure ? '' : goal, nm = ans.name || 'Right';
      const qt = t => `“${String(t).trim().replace(/[.!]+$/, '')}”`;
      const lines = [`${nm}, I’ve got you.${g ? ` We’re working toward ${qt(g)}.` : ` We’ll find your direction together${ans.work ? `, starting from ${qt(ans.work)}` : ans.strengths ? `, starting from what you’re good at: ${qt(ans.strengths)}` : ''}.`}${ans.why ? ` You told me why it matters: ${qt(ans.why)}. I’ll remind you of that on the hard days.` : ''}`,
        ans.blocker ? `You said ${qt(ans.blocker)} gets in the way, so the steps stay small enough to take anyway.` : 'The steps stay small enough to take on your busiest day.',
        LEARN_SAY[ans.learn] ? `You learn best ${LEARN_SAY[ans.learn]}, so that’s how I’ll teach.` : '',
        'Today’s job is one small move. What’s on your mind about it?'].filter(Boolean);
      d.threads[mentor] = [{ role: 'assistant', text: lines.join(' '), ts: Date.now() }];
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

  if (portrait) return <Summary ans={ans} setAns={setAns} stones={stones} first={picks.find(p => p.on)} onDone={finish} onBack={() => setPortrait(false)} />;

  const cur = ai ? { ph: 'Type your answer', opts: () => ai.options } : step >= 0 ? Q[step] : null;
  const answered = Object.keys(clean(ans)).length + skipped.length;
  const progress = picks ? 100 : ai ? ai.progress : Math.min(100, Math.round(answered / (Q.length - 1) * 100));
  const chapter = picks ? 'commitment' : ai ? ai.chapter || 'dream' : (Q[step >= 0 ? step : lastStep.current] || Q[0]).c;
  const ci = CH_KEYS.indexOf(chapter);
  const opts = cur && cur.opts && !typing && !picks ? cur.opts(ans) || [] : [];
  const canWrap = !picks && !typing && (ai ? ai.progress >= 45 : answered >= 6);
  const canSkip = cur && !picks && !(cur.noSkip) && !(ai && ai.msgs.length < 2);
  return <div class="page nonav" style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
    <div class="disc-top">
      <span class="kicker">{picks ? 'Your plan' : `Getting to know you · ${CH[chapter]}`}</span>
      {!picks && <button class="link-btn disc-save" onClick={() => setPaused(true)}>Save & finish later</button>}
    </div>
    <div class="disc-chapters" aria-label={`${progress}% understood`}>{CH_KEYS.map((k, n) => <i class={n < ci ? 'done' : n === ci ? 'on' : ''}><b style={{ width: n < ci ? '100%' : n === ci ? (picks ? 100 : Math.max(8, Math.min(100, (progress - n * 20) * 5))) + '%' : 0 }} /></i>)}</div>
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '18px 0 12px' }}><Orb m={ARCHETYPES[0]} size={42} live={typing} /><div><b style={{ fontSize: 15 }}>Your Mentor</b><div class="faint" style={{ fontSize: 13 }}>{typing ? 'Typing…' : 'Listening'}</div></div></div>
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

// ---------- the discovery summary: what the Mentor understood, in their words. Tap anything to correct it.
const SUM = [['name', 'What I call you'], ['goal', 'What you want'], ['work', 'More about it'], ['why', 'Why it matters'], ['stage', 'Where you are'], ['blocker', 'What’s in the way'],
  ['change', 'What you want to change'], ['strengths', 'Your strengths'], ['routine', 'Your normal day'], ['time', 'Time each day'], ['learn', 'How you learn'], ['vision', 'A year from now']];
function Summary({ ans, setAns, stones, first, onDone, onBack }) {
  const [edit, setEdit] = useState(null), [t, setT] = useState('');
  const open = k => { setEdit(k); setT(ans[k] || ''); };
  const save = e => { e.preventDefault(); const v = t.trim(); setAns(a => { const b = { ...a }; if (v) b[edit] = v.slice(0, edit === 'name' ? 30 : 200); else if (edit !== 'name') delete b[edit]; if (edit === 'goal' && v) b.category = catOf(v); return b; }); setEdit(null); };
  const rows = SUM.filter(([k]) => ans[k] || ['goal', 'why', 'vision'].includes(k));
  return <div class="page nonav portrait-page">
    <div class="kicker">What I understood</div>
    <h1 class="pt-h">{ans.name ? `Here’s you, ${ans.name}.` : 'Here’s what you told me.'}</h1>
    <p class="pt-note" style={{ marginTop: 0 }}>Did I get it right? Tap anything to correct it.</p>
    <div class="card pt-card">
      {rows.map(([k, label], n) => edit === k
        ? <form class="pt-row pt-edit" onSubmit={save}><small>{label}</small>
          <textarea class="input" rows={2} autoFocus value={t} maxLength={k === 'name' ? 30 : 200} onInput={e => setT(e.currentTarget.value)} placeholder="In your own words" />
          <div class="pt-act"><button class="btn sm primary">Save</button><button type="button" class="btn sm secondary" onClick={() => setEdit(null)}>Cancel</button></div></form>
        : <button class="pt-row pt-tap" style={{ animationDelay: .1 + n * .06 + 's' }} onClick={() => open(k)} aria-label={`Change ${label}`}>
          <small>{label}</small>{ans[k] ? <b>{ans[k]}</b> : <b class="faint">Not shared · add</b>}<Icon n="edit" size={14} /></button>)}
    </div>
    {stones.length > 0 && <div class="card pt-card">
      <small class="pt-lbl">Your stepping stones</small>
      {stones.map((t, n) => <div class="pt-stone" style={{ animationDelay: .3 + n * .1 + 's' }}><span>{n + 1}</span><b>{t}</b></div>)}
    </div>}
    {first && <div class="card pt-card"><div class="pt-first"><span class="pt-one">1%</span><span><small>Your first 1% today</small><b>{first.title}</b></span></div></div>}
    <p class="pt-note">Your home screen, lessons, challenges and Mentor are built from this. You can change it any time in You → My story.</p>
    <button class="btn primary block" disabled={!!edit} onClick={onDone}>That’s me. Let’s start</button>
    <button class="link-btn" style={{ alignSelf: 'center' }} onClick={onBack}>Change my daily plan</button>
  </div>;
}
