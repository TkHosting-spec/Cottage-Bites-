// A lesson has 3 or 4 sections (Warm-up → Challenge), each a run of 12 questions that get harder as you go. 70% passes a section;
// pass every section and the next lesson unlocks. Written around your goal by the AI, so they need a connection.
// Finishing a section (pass or not) keeps today's streak.
import { useEffect, useRef, useState } from 'preact/hooks';
import { useStore, dk, streaks, finishLesson, saveLessonSet, learnerContext, getState, saveBrief, markBriefRead, noteConcepts, learnerPerf, skipSections } from '../store.js';
import { xpOf, level, levelAt } from '../progress.js';
import { CURRICULUM, TRACK, PER_LESSON, PASS, parseKey, offlineSet, nextLesson, lessonKey, sectionCount, sectionName, sectionsDone, nextSection, lessonFocus, lessonTitle } from '../drills.js';
import { getSession, fetchLesson, fetchBrief, pushScore, errText } from '../api.js';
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
  const btns = useRef([]), close = goBack('goals?t=lessons'), answers = useRef([]);
  const [brief, setBrief] = useState(null), [reading, setReading] = useState(false);

  const [block, setBlock] = useState(null), [tries, setTries] = useState(0);
  useEffect(() => {
    setBlock(null); setQs(null);
    if (!navigator.onLine) return setBlock({ icon: 'wifi', title: 'You’re offline', text: 'Lessons need a connection. Reconnect and your lesson will load. Your streak only goes up when you finish a lesson.', retry: true });
    if (!getSession()) return setBlock({ icon: 'user', title: 'Create a free account', text: 'Lessons are written around your goal, so they need an account. It’s free.', href: '#/mentor', cta: 'Create account' });
    if (practice) { setQs(offlineSet(cat, dk(), s.seen)); return; }   // the whole path is finished: a review set from your track
    const st = getState(), [chT, ls] = CURRICULUM[p.cat][p.ch];
    const base = { category: p.cat, chapter: p.ch, lesson: p.l, chapterTitle: chT, lessonTitle: ls[p.l], focus: lessonFocus(p.cat, p.ch, p.l), goal: st.profile.goal, about: learnerContext(st), ...learnerPerf(st, key) };
    const getQs = b => {
      const cached = (getState().sets || {})[setKey];
      if (cached && cached.length >= 8) { setQs(cached); return; }
      fetchLesson({ ...base, section: sec, sections: nSec, sectionName: sectionName(p.l, sec), recent: st.recentQ || [], count: PER_LESSON, taught: b ? taughtText(b) : '' })
        .then(r => { saveLessonSet(setKey, r.questions); setQs(r.questions); })
        .catch(e => { setReading(false); setBlock({ icon: 'alert', title: 'Couldn’t load this lesson', text: errText(e), retry: true }); });
    };
    const b0 = (st.briefs || {})[key];
    if (b0) { setBrief(b0); if (!b0.read) setReading(true); getQs(b0); return; }
    setReading(true);
    fetchBrief(base).then(r => { saveBrief(key, r.brief); setBrief(r.brief); getQs(r.brief); })
      .catch(e => { if (e && /limit|busy/.test(e.code || '')) { setReading(false); return setBlock({ icon: 'alert', title: 'Couldn’t load this lesson', text: errText(e), retry: true }); } setReading(false); getQs(null); });
  }, [tries]);
  useEffect(() => { if (!block || !block.retry) return; const on = () => setTries(t => t + 1); addEventListener('online', on); return () => removeEventListener('online', on); }, [block]);

  if (block) return <div class="drill"><div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button></div>
    <div class="drill-load"><span class="spin-star" style={{ animation: 'none', opacity: .7 }}><Icon n={block.icon} size={30} /></span>
      <h2 class="title" style={{ fontSize: 22, margin: '6px 0 0' }}>{block.title}</h2><p class="muted" style={{ maxWidth: 300, textAlign: 'center', lineHeight: 1.45 }}>{block.text}</p>
      {block.retry ? <button class="btn primary" onClick={() => setTries(t => t + 1)}>Try again</button> : <a class="btn primary" href={block.href}>{block.cta}</a>}</div></div>;
  if (result) return <Result s={s} r={result} close={close} />;
  if (reading) return brief ? <Brief b={brief} p={p} sec={sec} nSec={nSec} ready={!!qs} close={close} start={() => { markBriefRead(key); setReading(false); }} />
    : <div class="drill"><div class="drill-load"><span class="spin-star"><Star size={34} fill="#8DB5FF" /></span><p class="muted">Writing your lesson: {p ? lessonTitle(key) : ''}…</p><small class="muted" style={{ fontSize: 12.5 }}>Built around your goal, with a real framework and worked examples. This takes 30–40 seconds.</small></div></div>;
  if (!qs) return <div class="drill"><div class="drill-load"><span class="spin-star"><Star size={34} fill="#8DB5FF" /></span><p class="muted">Writing {p ? `section ${sec + 1}` : 'this set'} around your goal…</p></div></div>;

  const doneSecs = p ? sectionsDone((s.lessons || {})[key], p.l) : [false];
  const q = qs[i], answered = pick != null, ok = answered && pick === q.a, last = i === qs.length - 1, real = !practice;
  const prefetch = j => {
    const k2 = key + '#' + j, st = getState(); if ((st.sets || {})[k2]) return;
    const [chT, ls] = CURRICULUM[p.cat][p.ch];
    fetchLesson({ category: p.cat, chapter: p.ch, lesson: p.l, chapterTitle: chT, lessonTitle: ls[p.l], focus: lessonFocus(p.cat, p.ch, p.l), goal: st.profile.goal, about: learnerContext(st), ...learnerPerf(st, key),
      section: j, sections: nSec, sectionName: sectionName(p.l, j), recent: st.recentQ || [], count: PER_LESSON, taught: brief ? taughtText(brief) : '' }).then(r => saveLessonSet(k2, r.questions)).catch(() => {});
  };
  const choose = n => {
    if (answered) return;
    setPick(n);
    answers.current[i] = { c: q.concept, ok: n === q.a, q: q.q };
    if (n === q.a) { setRight(r => r + 1); setCombo(c => c + 1); haptic(14); burst(btns.current[n], 14); }
    else { setCombo(0); haptic([30, 40, 30]); }
  };
  const next = () => {
    if (!last) { setI(i + 1); setPick(null); return; }
    const passed = real && right / qs.length >= PASS, replay = real && !!doneSecs[sec], xp = replay || !real ? right * 2 : right * 10 + (passed ? 30 : 10);
    const was = (s.lessons || {})[key] || {}, after = doneSecs.map((x, j) => x || (j === sec && passed));
    const lessonDone = real && !was.passed && after.every(Boolean), chapterDone = lessonDone && p.l === 3;
    const xpBefore = xpOf(getState());
    finishLesson(real ? key : null, qs, right, xp, passed, real ? sec : null, nSec);
    const ans = answers.current.filter(Boolean); if (real) noteConcepts(key, ans);
    const missed = [...new Set(ans.filter(a => !a.ok && a.c).map(a => a.c))];   // any finished section keeps the streak
    pushScore(); haptic(24);
    if (real && passed && sec + 1 < nSec) prefetch(sec + 1);   // the next section is ready by the time they open it
    const xpAfter = xpOf(getState()); setResult({ right, total: qs.length, xp: Math.max(0, xpAfter - xpBefore), replay, xpAfter, passed, real, chapterDone, lessonDone, p, sec, nSec, after, xpBefore, missed, brief, key });
  };

  return <div class="drill">
    <div class="drill-top">
      <button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button>
      <div class="pseg" role="progressbar" aria-valuemin="0" aria-valuemax={qs.length} aria-valuenow={i + (answered ? 1 : 0)}>
        <span class="pbar cur"><b style={{ width: (i + (answered ? 1 : 0)) / qs.length * 100 + '%' }} /></span>
      </div>
      {brief && <button class="icon-btn" aria-label="Lesson notes" onClick={() => setReading(true)}><Icon n="doc" size={17} /></button>}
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
      {!ok && q.fb && q.fb[pick] && <p class="vd-miss">{q.fb[pick]}</p>}
      <p>{!ok && <b class="vd-right">Best answer: </b>}{q.why}</p>
      {q.concept && <small class="vd-tag">{q.concept}</small>}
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
    <Next r={r} close={close} />
  </div>;
}

// the lesson's key ideas, sent with each question request so the questions test what was taught
const taughtText = b => [b.framework && `${b.framework.name}: ${b.framework.steps.join(' / ')}`, ...(b.explain || []).map(x => x.h), ...(b.insights || []), ...(b.fails || []).map(f => 'Fails when: ' + f), ...(b.takeaways || [])].filter(Boolean).join('\n').slice(0, 2400);

// the written lesson: objectives, explanation, framework, example, limits, how to apply it, takeaways
function Brief({ b, p, sec, nSec, ready, start, close }) {
  return <div class="drill brief">
    <div class="drill-top"><button class="icon-btn" aria-label="Close" onClick={close}><Icon n="x" size={18} /></button><span class="br-kick">{p ? `Chapter ${p.ch + 1} · Lesson ${p.l + 1}` : 'Lesson'}</span></div>
    <article class="br-body">
      <h1 class="br-title">{b.title}</h1>
      {b.hook && <p class="br-hook">{b.hook}</p>}
      {b.objectives && b.objectives.length > 0 && <section class="br-card br-obj"><h2>You’ll be able to</h2><ul>{b.objectives.map(o => <li><Icon n="check" size={14} sw={2.4} />{o}</li>)}</ul></section>}
      {(b.explain || []).map(x => <section class="br-sec"><h2>{x.h}</h2><p>{x.p}</p></section>)}
      {b.insights && b.insights.length > 0 && <section class="br-card br-ins"><small>What most people miss</small><ul>{b.insights.map(t => <li>{t}</li>)}</ul></section>}
      {b.framework && <section class="br-card br-fw"><small>The framework</small><h2>{b.framework.name}</h2><ol>{b.framework.steps.map((t, n) => <li><i>{n + 1}</i><span>{t}</span></li>)}</ol></section>}
      {b.example && <section class="br-card br-ex"><small>{b.example.kind === 'documented' ? 'Example' : 'Worked example · hypothetical'}</small><h2>{b.example.title}</h2><p>{b.example.text}</p></section>}
      {b.fails && b.fails.length > 0 && <section class="br-sec br-fail"><h2>Where it breaks down</h2><ul>{b.fails.map(f => <li>{f}</li>)}</ul></section>}
      {b.apply && b.apply.length > 0 && <section class="br-sec br-apply"><h2>Apply it to your goal</h2><ol>{b.apply.map(f => <li>{f}</li>)}</ol></section>}
      {b.exercise && <section class="br-card br-exer"><small>Your exercise · 15–30 min</small><p>{b.exercise}</p></section>}
      {b.takeaways && b.takeaways.length > 0 && <section class="br-sec br-take"><h2>Key takeaways</h2><ul>{b.takeaways.map(f => <li>{f}</li>)}</ul></section>}
      {b.evidence && <p class="br-evi"><Icon n="info" size={14} />{b.evidence}</p>}
    </article>
    <div class="br-foot"><button class="btn primary block lg" disabled={!ready} aria-busy={!ready} onClick={start}>{ready ? `Test yourself · section ${sec + 1} of ${nSec}` : 'Preparing your questions…'}</button></div>
  </div>;
}

// what to do next, based on how this section went
function Next({ r, close }) {
  if (!r.real) return null;
  const score = r.total ? r.right / r.total : 0, cat = r.p.cat;
  const skip = r.sec === 0 && r.nSec > 2 && score >= 0.9 && !r.after.slice(1, -1).every(Boolean);
  const nx = r.lessonDone ? nextLesson(cat, (getState().lessons || {})) : null;
  return <div class="nx">
    {r.missed && r.missed.length > 0 && <section class="nx-card"><small>Review these</small><div class="nx-tags">{r.missed.slice(0, 6).map(m => <span>{m}</span>)}</div>
      <p>{r.passed ? 'You passed, but these tripped you up. They’ll come back in later sections from a new angle.' : 'Re-read the lesson notes on these, then try the section again.'}</p></section>}
    {skip && <section class="nx-card"><small>You know this already</small><p>{Math.round(score * 100)}% on the warm-up. Skip straight to the Challenge section (skipped sections earn no XP).</p>
      <a class="btn outline sm" href={`#/lesson?k=${r.key}&s=${r.nSec - 1}&t=${Date.now()}`} onClick={() => skipSections(r.key, r.nSec - 1)}>Skip to the Challenge</a></section>}
    {r.lessonDone && r.brief && r.brief.exercise && <section class="nx-card nx-ex"><small>Put it to work</small><p>{r.brief.exercise}</p></section>}
    {r.lessonDone && r.brief && r.brief.takeaways && <section class="nx-card"><small>Key takeaways</small><ul>{r.brief.takeaways.map(t => <li>{t}</li>)}</ul></section>}
    {nx && <a class="nx-next" href={`#/lesson?k=${lessonKey(cat, nx.ch, nx.l)}`}><small>Up next{score >= 0.9 ? ' · you’re ready for harder material' : ''}</small><b>{CURRICULUM[cat][nx.ch][1][nx.l]}</b><Icon n="chevR" size={16} /></a>}
  </div>;
}
