// A lesson has 3 or 4 sections (Warm-up → Challenge), each a run of 12 questions that get harder as you go. 70% passes a section;
// pass every section and the next lesson unlocks. Written around your goal by the AI, so they need a connection.
// Finishing a section (pass or not) keeps today's streak.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, dk, streaks, finishLesson, saveLessonSet, learnerContext, getState } from '../store.js';
import { xpOf, level, levelAt } from '../progress.js';
import { CURRICULUM, TRACK, PER_LESSON, PASS, parseKey, offlineSet, nextLesson, lessonKey, sectionCount, sectionName, sectionsDone, nextSection } from '../drills.js';
import { getSession, fetchLesson, pushScore, errText } from '../api.js';
import { Icon, Star, goBack } from '../ui.jsx';
import { SecRing } from '../secring.jsx';
import { burst, haptic, Count } from '../fx.jsx';

const L = 'ABCD';
const qp = () => new URLSearchParams(location.hash.split('?')[1] || ''), readKey = () => qp().get('k');

export default function Lesson() {
  const s = useStore(), key = readKey(), p = parseKey(key), cat = p ? p.cat : (s.profile.category || 'other');
  const practice = !p, nSec = p ? sectionCount(p.l) : 1;
  const sec = p ? Math.max(0, Math.min(nSec - 1, qp().has('s') ? +qp().get('s') || 0 : nextSection((s.lessons || {})[key], p.l))) : 0, setKey = key + '#' + sec;
  const [qs, setQs] = useState(null), [i, setI] = useState(0), [pick, setPick] = useState(null), [right, setRight] = useState(0), [combo, setCombo] = useState(0), [result, setResult] = useState(null);
  const btns = useRef([]), close = goBack('goals?t=lessons');

  const [block, setBlock] = useState(null), [tries, setTries] = useState(0);
  useEffect(() => {
    setBlock(null); setQs(null);
    if (!navigator.onLine) return setBlock({ icon: 'wifi', title: 'You’re offline', text: 'Lessons need a connection. Reconnect and your lesson will load. Your streak only goes up when you finish a lesson.', retry: true });
    if (!getSession()) return setBlock({ icon: 'user', title: 'Create a free account', text: 'Lessons are written around your goal, so they need an account. It’s free.', href: '#/mentor', cta: 'Create account' });
    if (practice) { setQs(offlineSet(cat, dk(), s.seen)); return; }   // the whole path is finished: a review set from your track
    const cached = (s.sets || {})[setKey];
    if (cached && cached.length >= 10) { setQs(cached); return; }
    const [chT, ls] = CURRICULUM[p.cat][p.ch];
    fetchLesson({ category: p.cat, chapter: p.ch, lesson: p.l, chapterTitle: chT, lessonTitle: ls[p.l], section: sec, sections: nSec, sectionName: sectionName(p.l, sec), goal: s.profile.goal, about: learnerContext(s), recent: s.recentQ || [], count: PER_LESSON })
      .then(r => { saveLessonSet(setKey, r.questions); setQs(r.questions); })
      .catch(e => setBlock({ icon: 'alert', title: 'Couldn’t load this lesson', text: errText(e), retry: true }));
  }, [tries]);
  useEffect(() => { if (!block || !block.retry) return; const on = () => setTries(t => t + 1); addEventListener('online', on); return () => removeEventListener('online', on); }, [block]);

  if (block) return <div class="drill"><div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button></div>
    <div class="drill-load"><span class="spin-star" style={{ animation: 'none', opacity: .7 }}><Icon n={block.icon} size={30} /></span>
      <h2 class="title" style={{ fontSize: 22, margin: '6px 0 0' }}>{block.title}</h2><p class="muted" style={{ maxWidth: 300, textAlign: 'center', lineHeight: 1.45 }}>{block.text}</p>
      {block.retry ? <button class="btn primary" onClick={() => setTries(t => t + 1)}>Try again</button> : <a class="btn primary" href={block.href}>{block.cta}</a>}</div></div>;
  if (result) return <Result s={s} r={result} close={close} />;
  if (!qs) return <div class="drill"><div class="drill-load"><span class="spin-star"><Star size={34} fill="#8DB5FF" /></span><p class="muted">Writing {p ? `section ${sec + 1}` : 'this set'} around your goal…</p></div></div>;

  const doneSecs = p ? sectionsDone((s.lessons || {})[key], p.l) : [false];
  const q = qs[i], answered = pick != null, ok = answered && pick === q.a, last = i === qs.length - 1, real = !practice;
  const choose = n => {
    if (answered) return;
    setPick(n);
    if (n === q.a) { setRight(r => r + 1); setCombo(c => c + 1); haptic(14); burst(btns.current[n], 14); }
    else { setCombo(0); haptic([30, 40, 30]); }
  };
  const next = () => {
    if (!last) { setI(i + 1); setPick(null); return; }
    const passed = real && right / qs.length >= PASS, replay = real && !!doneSecs[sec], xp = replay || !real ? right * 2 : right * 10 + (passed ? 30 : 10);
    const was = (s.lessons || {})[key] || {}, after = doneSecs.map((x, j) => x || (j === sec && passed));
    const lessonDone = real && !was.passed && after.every(Boolean), chapterDone = lessonDone && p.l === 3;
    const xpBefore = xpOf(getState());
    finishLesson(real ? key : null, qs, right, xp, passed, real ? sec : null, nSec);   // any finished section keeps the streak
    pushScore(); haptic(24);
    const xpAfter = xpOf(getState()); setResult({ right, total: qs.length, xp: Math.max(0, xpAfter - xpBefore), replay, xpAfter, passed, real, chapterDone, lessonDone, p, sec, nSec, after, xpBefore });
  };

  return <div class="drill">
    <div class="drill-top">
      <button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button>
      <div class="pseg" role="progressbar" aria-valuemin="0" aria-valuemax={qs.length} aria-valuenow={i + (answered ? 1 : 0)}>
        <span class="pbar cur"><b style={{ width: (i + (answered ? 1 : 0)) / qs.length * 100 + '%' }} /></span>
      </div>
      <span class="streak-pill"><Star size={12} fill="#8DB5FF" />{streaks(s).current}</span>
    </div>
        <div class="drill-body" key={i}>
      <div class="kicker">{p ? `Section ${sec + 1} of ${nSec} · ${sectionName(p.l, sec)} · ` : ''}{combo >= 3 ? `${combo} in a row` : `${i + 1} of ${qs.length}`}</div>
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
      <button class="btn primary block" onClick={next}>{last ? (p ? `Finish section ${sec + 1}` : 'Finish') : 'Continue'}</button>
    </div>}
  </div>;
}

// level bar that fills from where you were to where you are now; a level-up shows the new level
function LevelBar({ from = 0, to = 0 }) {
  const a = levelAt(from), b = levelAt(to), up = b.n > a.n, [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 450); return () => clearTimeout(t); }, []);
  const f0 = up ? 0 : a.into / a.span, f1 = b.into / b.span;
  return <div class={'lvbar' + (up ? ' up' : '')}>
    <div class="lv-h"><b>{up ? `Level ${b.n} reached` : `Level ${b.n} · ${b.title}`}</b><small>{b.toNext} XP to level {b.n + 1}</small></div>
    <i class="lv-track"><em style={{ width: (go ? f1 : f0) * 100 + '%' }} /></i>
  </div>;
}
function Result({ s, r, close }) {
  const goal = (s.profile || {}).goal || (s.profile || {}).dream;
  const st = streaks(s), cat = r.p ? r.p.cat : (s.profile.category || 'other'), nx = nextLesson(cat, s.lessons || {});
  const today = (s.drills || {})[dk()] || {}, first = (today.lessons || 0) === 1;
  const week = Array.from({ length: 7 }, (_, n) => { const t = new Date(); t.setDate(t.getDate() - 6 + n); const k = dk(t); return { on: !!(s.drills || {})[k], l: t.toLocaleDateString(undefined, { weekday: 'narrow' }) }; });
  const head = r.chapterDone ? `Chapter ${r.p.ch + 1} complete` : r.lessonDone ? 'Lesson complete' : r.passed ? `Section ${r.sec + 1} passed` : r.real ? 'Almost. Try it again' : 'Review done';
  const nextSec = r.real ? r.after.indexOf(false) : -1;
  const sub = r.chapterDone ? (r.p.ch < 4 ? `Chapter ${r.p.ch + 2}: ${CURRICULUM[cat][r.p.ch + 1][0]} is unlocked. It’s a level harder.` : 'You finished the whole path. Replay any lesson to sharpen up.')
    : r.lessonDone ? 'Every section done. Next lesson unlocked. It’s a little harder.' : r.passed ? `${r.after.filter(Boolean).length} of ${r.nSec} sections done. The next one is harder.`
    : r.real ? `You need ${Math.ceil(r.total * PASS)} right to pass this section. Your streak still counts today.` : 'Your streak counts for today.';
  return <div class="drill result">
    <div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button></div>
    <div class="res-hero">
      <div class={'res-star' + (r.chapterDone ? ' big' : '')}><svg viewBox="0 0 24 24" width="120" height="120" aria-hidden="true"><defs><linearGradient id="rs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" /><stop offset=".5" stop-color="#8DB5FF" /><stop offset="1" stop-color="#397DFF" /></linearGradient></defs><path d="M12 1 Q13 11 23 12 Q13 13 12 23 Q11 13 1 12 Q11 11 12 1 Z" fill="url(#rs)" /></svg></div>
      <h1 class="title" style={{ fontSize: 30, marginTop: 6 }}>{head}</h1>
      {r.real && <SecRing n={r.nSec} done={r.after} cur={r.sec} size={62} />}
      <p class="muted" style={{ margin: '8px 0 0', fontSize: 15, lineHeight: 1.45 }}>{sub}</p>
    </div>
    <div class="stats" style={{ marginTop: 22 }}>
      <div class="stat"><b>{r.right}/{r.total}</b><span>Correct</span></div>
      <div class="stat"><b>+<Count v={r.xp} /></b><span>XP earned</span></div>
      <div class="stat"><b><Count v={st.current} /></b><span>Day streak</span></div>
    </div>
    <LevelBar from={r.xpBefore} to={r.xpAfter} />
    {r.replay && <p class="note" style={{ textAlign: 'center', marginTop: 8 }}>Replays earn practice XP. New sections earn the full amount.</p>}
    {!r.replay && r.xp === 0 && r.real && <p class="note" style={{ textAlign: 'center', marginTop: 8 }}>You’ve reached today’s lesson XP limit. Your streak still counts.</p>}
    {goal && r.passed && <p class="res-goal"><Icon n="target" size={15} />One step closer to: <b>{goal}</b></p>}
    <div class="week">{week.map(w => <div class={w.on ? 'on' : ''}><i>{w.on && <Star size={12} fill="#0B0E14" />}</i><span>{w.l}</span></div>)}</div>
    {first && <p class="note" style={{ textAlign: 'center', marginTop: 14 }}>{st.current > 1 ? `Day ${st.current}. Streak kept.` : 'Streak started. Finish a lesson tomorrow to keep it going.'}</p>}
    <div class="btns">
      {r.real && !r.passed ? <a class="btn secondary" href={`#/lesson?k=${lessonKey(r.p.cat, r.p.ch, r.p.l)}&s=${r.sec}&t=${Date.now()}`}>Try again</a>
 : null}
      <button class="btn primary" onClick={close}>Done</button>
    </div>
    {r.real && r.passed && nextSec >= 0 && <p class="note" style={{ textAlign: 'center', marginTop: 12 }}>Section {nextSec + 1}, {sectionName(r.p.l, nextSec)}, is waiting on your lessons page.</p>}
  </div>;
}
