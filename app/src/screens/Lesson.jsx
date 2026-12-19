// A lesson: 12 questions that get harder as you go, in 3 or 4 parts (Warm-up → Challenge) with a short break between. 70% passes and unlocks the next lesson.
// Lessons are written around your goal by the AI, so they need a connection. Finishing one (pass or not) keeps today's streak; passing unlocks the next.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, dk, streaks, finishLesson, saveLessonSet, learnerContext } from '../store.js';
import { CURRICULUM, TRACK, PER_LESSON, PASS, parseKey, offlineSet, nextLesson, lessonKey } from '../drills.js';
import { getSession, fetchLesson, pushScore, errText } from '../api.js';
import { Icon, Star, goBack } from '../ui.jsx';
import { burst, haptic, Count } from '../fx.jsx';

const L = 'ABCD';
// Split a lesson into parts. Earlier lessons in a chapter: 3 parts; later ones: 4. Questions are already easiest-first.
const PART_NAMES = { 3: ['Warm-up', 'Apply it', 'Challenge'], 4: ['Warm-up', 'Build', 'Apply it', 'Challenge'] };
function partsOf(n, lesson) {
  const k = Math.min(n, lesson >= 2 ? 4 : 3), out = [];
  for (let j = 0; j < k; j++) out.push({ name: PART_NAMES[k] ? PART_NAMES[k][j] : `Part ${j + 1}`, from: Math.round(j * n / k), to: Math.round((j + 1) * n / k) });
  return out;
}
const readKey = () => new URLSearchParams(location.hash.split('?')[1] || '').get('k');

export default function Lesson() {
  const s = useStore(), key = readKey(), p = parseKey(key), cat = p ? p.cat : (s.profile.category || 'other');
  const practice = !p;
  const [qs, setQs] = useState(null), [i, setI] = useState(0), [pick, setPick] = useState(null), [right, setRight] = useState(0), [combo, setCombo] = useState(0), [result, setResult] = useState(null), [brk, setBrk] = useState(null), [partRight, setPartRight] = useState(0);
  const btns = useRef([]), close = goBack('goals?t=lessons');

  const [block, setBlock] = useState(null), [tries, setTries] = useState(0);
  useEffect(() => {
    setBlock(null); setQs(null);
    if (!navigator.onLine) return setBlock({ icon: 'wifi', title: 'You’re offline', text: 'Lessons need a connection. Reconnect and your lesson will load. Your streak only goes up when you finish a lesson.', retry: true });
    if (!getSession()) return setBlock({ icon: 'user', title: 'Create a free account', text: 'Lessons are written around your goal, so they need an account. It’s free.', href: '#/mentor', cta: 'Create account' });
    if (practice) { setQs(offlineSet(cat, dk(), s.seen)); return; }   // the whole path is finished: a review set from your track
    const cached = (s.sets || {})[key];
    if (cached && cached.length >= 10) { setQs(cached); return; }
    const [chT, ls] = CURRICULUM[p.cat][p.ch];
    fetchLesson({ category: p.cat, chapter: p.ch, lesson: p.l, chapterTitle: chT, lessonTitle: ls[p.l], goal: s.profile.goal, about: learnerContext(s), recent: s.recentQ || [], count: PER_LESSON })
      .then(r => { saveLessonSet(key, r.questions); setQs(r.questions); })
      .catch(e => setBlock({ icon: 'alert', title: 'Couldn’t load this lesson', text: errText(e), retry: true }));
  }, [tries]);
  useEffect(() => { if (!block || !block.retry) return; const on = () => setTries(t => t + 1); addEventListener('online', on); return () => removeEventListener('online', on); }, [block]);

  if (block) return <div class="drill"><div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button></div>
    <div class="drill-load"><span class="spin-star" style={{ animation: 'none', opacity: .7 }}><Icon n={block.icon} size={30} /></span>
      <h2 class="title" style={{ fontSize: 22, margin: '6px 0 0' }}>{block.title}</h2><p class="muted" style={{ maxWidth: 300, textAlign: 'center', lineHeight: 1.45 }}>{block.text}</p>
      {block.retry ? <button class="btn primary" onClick={() => setTries(t => t + 1)}>Try again</button> : <a class="btn primary" href={block.href}>{block.cta}</a>}</div></div>;
  if (result) return <Result s={s} r={result} close={close} />;
  if (!qs) return <div class="drill"><div class="drill-load"><span class="spin-star"><Star size={34} fill="#8DB5FF" /></span><p class="muted">Writing this lesson around your goal…</p></div></div>;

  const parts = partsOf(qs.length, p ? p.l : 0), pi = parts.findIndex(x => i >= x.from && i < x.to), part = parts[pi];
  if (brk) return <PartBreak parts={parts} b={brk} close={close} go={() => { setBrk(null); setI(i + 1); setPick(null); setPartRight(0); }} />;
  const q = qs[i], answered = pick != null, ok = answered && pick === q.a, last = i === qs.length - 1, real = !practice;
  const choose = n => {
    if (answered) return;
    setPick(n);
    if (n === q.a) { setRight(r => r + 1); setPartRight(r => r + 1); setCombo(c => c + 1); haptic(14); burst(btns.current[n], 14); }
    else { setCombo(0); haptic([30, 40, 30]); }
  };
  const next = () => {
    if (!last && i + 1 === part.to) { haptic(18); setBrk({ done: pi, right: partRight, total: part.to - part.from }); return; }
    if (!last) { setI(i + 1); setPick(null); return; }
    const passed = real && right / qs.length >= PASS, xp = right * 10 + (passed ? 30 : 10);
    const chapterDone = passed && p.l === 3 && !((s.lessons || {})[key] || {}).passed;
    finishLesson(real ? key : null, qs, right, xp, passed);   // any finished lesson keeps the streak pushScore(); haptic(24);
    setResult({ right, total: qs.length, xp, passed, real, chapterDone, p });
  };

  return <div class="drill">
    <div class="drill-top">
      <button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button>
      <div class="pseg" role="progressbar" aria-valuemin="0" aria-valuemax={qs.length} aria-valuenow={i + (answered ? 1 : 0)}>
        {parts.map((x, j) => { const got = Math.max(0, Math.min(x.to - x.from, i + (answered ? 1 : 0) - x.from));
          return <span class={'pbar' + (j === pi ? ' cur' : '')} key={j}><b style={{ width: got / (x.to - x.from) * 100 + '%' }} /></span>; })}
      </div>
      <span class="streak-pill"><Star size={12} fill="#8DB5FF" />{streaks(s).current}</span>
    </div>
        <div class="drill-body" key={i}>
      <div class="kicker">Part {pi + 1} of {parts.length} · {part.name} · {combo >= 3 ? `${combo} in a row` : `${i - part.from + 1} of ${part.to - part.from}`}</div>
      <h1 class="drill-q">{q.q}</h1>
      <div class="opts" role="radiogroup">
        {q.opts.map((o, n) => <button ref={el => (btns.current[n] = el)} role="radio" aria-checked={pick === n} disabled={answered && n !== pick && n !== q.a}
          class={'ans' + (answered ? (n === q.a ? ' right' : n === pick ? ' wrong' : ' dim') : '')} style={{ animationDelay: .12 + n * .06 + 's' }} onClick={() => choose(n)}>
          <span class="key">{answered && n === q.a ? <Icon n="check" size={15} sw={2.6} /> : answered && n === pick ? <Icon n="x" size={14} sw={2.6} /> : L[n]}</span><span>{o}</span></button>)}
      </div>
    </div>
    {answered && <div class={'verdict' + (ok ? ' ok' : '')} role="status">
      <b>{ok ? <><Star size={14} fill="#8DB5FF" /> Correct · +10</> : 'Not quite'}</b>
      <p>{q.why}</p>
      <button class="btn primary block" onClick={next}>{last ? 'Finish lesson' : i + 1 === part.to ? `Finish part ${pi + 1}` : 'Continue'}</button>
    </div>}
  </div>;
}

function PartBreak({ parts, b, go, close }) {
  const nx = parts[b.done + 1], perfect = b.right === b.total;
  return <div class="drill">
    <div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button>
      <div class="pseg">{parts.map((x, j) => <span class="pbar" key={j}><b style={{ width: j <= b.done ? '100%' : '0%' }} /></span>)}</div></div>
    <div class="part-brk">
      <div class="pb-steps">{parts.map((x, j) => <span class={j <= b.done ? 'done' : j === b.done + 1 ? 'next' : ''} key={j}><i>{j <= b.done ? <Icon n="check" size={14} sw={2.6} /> : j + 1}</i><small>{x.name}</small></span>)}</div>
      <div class="kicker">Part {b.done + 1} done</div>
      <h1 class="pb-h">{perfect ? 'Perfect part.' : b.right >= b.total / 2 ? 'Nice work.' : 'Keep going.'}</h1>
      <p class="pb-score"><b>{b.right}</b>/{b.total} right</p>
      <p class="muted pb-next">Next: <b>{nx.name}</b> · {nx.to - nx.from} questions{b.done + 1 === parts.length - 1 ? ', the hardest ones' : ''}</p>
      <button class="btn primary block" onClick={go}>Start part {b.done + 2}</button>
    </div>
  </div>;
}

function Result({ s, r, close }) {
  const st = streaks(s), cat = r.p ? r.p.cat : (s.profile.category || 'other'), nx = nextLesson(cat, s.lessons || {});
  const today = (s.drills || {})[dk()] || {}, first = (today.lessons || 0) === 1;
  const week = Array.from({ length: 7 }, (_, n) => { const t = new Date(); t.setDate(t.getDate() - 6 + n); const k = dk(t); return { on: !!(s.drills || {})[k], l: t.toLocaleDateString(undefined, { weekday: 'narrow' }) }; });
  const head = r.chapterDone ? `Chapter ${r.p.ch + 1} complete` : r.passed ? 'Lesson passed' : r.real ? 'Almost. Try it again' : 'Review done';
  const sub = r.chapterDone ? (r.p.ch < 4 ? `Chapter ${r.p.ch + 2}: ${CURRICULUM[cat][r.p.ch + 1][0]} is unlocked. It’s a level harder.` : 'You finished the whole path. Replay any lesson to sharpen up.')
    : r.passed ? 'Next lesson unlocked. It’s a little harder.' : r.real ? `You need ${Math.ceil(r.total * PASS)} right to pass. Your streak still counts today.` : 'Your streak counts for today.';
  return <div class="drill result">
    <div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button></div>
    <div class="res-hero">
      <div class={'res-star' + (r.chapterDone ? ' big' : '')}><svg viewBox="0 0 24 24" width="120" height="120" aria-hidden="true"><defs><linearGradient id="rs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" /><stop offset=".5" stop-color="#8DB5FF" /><stop offset="1" stop-color="#397DFF" /></linearGradient></defs><path d="M12 1 Q13 11 23 12 Q13 13 12 23 Q11 13 1 12 Q11 11 12 1 Z" fill="url(#rs)" /></svg></div>
      <h1 class="title" style={{ fontSize: 30, marginTop: 6 }}>{head}</h1>
      <p class="muted" style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.45 }}>{sub}</p>
    </div>
    <div class="stats" style={{ marginTop: 22 }}>
      <div class="stat"><b>{r.right}/{r.total}</b><span>Correct</span></div>
      <div class="stat"><b>+<Count v={r.xp} /></b><span>League points</span></div>
      <div class="stat"><b><Count v={st.current} /></b><span>Day streak</span></div>
    </div>
    <div class="week">{week.map(w => <div class={w.on ? 'on' : ''}><i>{w.on && <Star size={12} fill="#0B0E14" />}</i><span>{w.l}</span></div>)}</div>
    {first && <p class="note" style={{ textAlign: 'center', marginTop: 14 }}>{st.current > 1 ? `Day ${st.current}. Streak kept.` : 'Streak started. Finish a lesson tomorrow to keep it going.'}</p>}
    <div class="btns">
      {r.real && !r.passed ? <a class="btn secondary" href={`#/lesson?k=${lessonKey(r.p.cat, r.p.ch, r.p.l)}&t=${Date.now()}`}>Try again</a>
        : nx ? <a class="btn secondary" href={`#/lesson?k=${lessonKey(cat, nx.ch, nx.l)}`}>Next lesson</a> : null}
      <button class="btn primary" onClick={close}>Done</button>
    </div>
  </div>;
}
