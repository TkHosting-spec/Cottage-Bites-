// Learn: a path of 5 chapters × 4 lessons for the user's track. Each lesson has 3–4 sections of 12 questions, shown as a
// segmented ring around it. Lessons unlock in order and get harder.
import { useEffect, useRef } from 'preact/hooks';
import { useStore, update, streaks, dk, focusAreas } from '../store.js';
import { CURRICULUM, TRACK, lessonKey, nextLesson, sectionCount, sectionsDone, nextSection, lessonTitle, parseKey } from '../drills.js';
import { SecRing } from '../secring.jsx';
import { Top, Icon, Star } from '../ui.jsx';
import { useOnline } from '../kit.jsx';

const SWAY = [0, 62, 0, -62];

export default function Learn({ embedded }) {
  const s = useStore(), cat = s.track || s.profile.category || 'other', done = s.lessons || {}, nx = nextLesson(cat, done);
  const st = streaks(s), today = (s.drills || {})[dk()], cur = useRef(null), online = useOnline();
  useEffect(() => { const el = cur.current; if (el && el.getBoundingClientRect().bottom > innerHeight - 110) el.scrollIntoView({ block: 'center' }); }, [cat]);
  const total = 20, passed = Object.keys(done).filter(k => k.startsWith(cat + ':') && done[k].passed).length;
  return <div class={embedded ? '' : 'page'}>
    {!embedded && <Top back="goals" title="Lessons" sub={s.profile.goal ? `Lessons built around “${s.profile.goal}”.` : 'Short lessons that get harder as you level up.'}
      action={<span class={'streak-pill big' + (today ? ' lit' : '')} title="Day streak"><Star size={15} fill={today ? '#0B0E14' : '#8DB5FF'} />{st.current}</span>} />}
    <div class="chips scroll" role="tablist" aria-label="Track">{Object.keys(CURRICULUM).map(k =>
      <button role="tab" aria-selected={k === cat} class={'chip' + (k === cat ? ' on' : '')} onClick={() => update(d => { d.track = k; })}>{TRACK[k]}</button>)}</div>
    <a class={'card drill-card' + (today ? ' done' : '')} href={nx ? `#/lesson?k=${lessonKey(cat, nx.ch, nx.l)}` : '#/lesson'} style={{ marginTop: 16 }}>
      <span class="ds"><Star size={24} fill="#fff" /></span>
      <span style={{ flex: 1, minWidth: 0 }}><b>{today ? 'Lesson done today' : 'Today’s lesson'}</b>
        <small>{nx ? `Next: ${CURRICULUM[cat][nx.ch][1][nx.l]} · section ${nextSection(done[lessonKey(cat, nx.ch, nx.l)], nx.l) + 1} of ${sectionCount(nx.l)}` : 'Path complete. Tap for a practice set.'}</small></span>
      <Icon n="chevR" size={18} />
    </a>
    {focusAreas(s).length > 0 && <section class="card fa-card"><small>Your focus areas</small><p>Concepts you’ve missed more than you’ve got right. Replay the lesson to close the gap.</p>
      <div class="fa-list">{focusAreas(s).map(f => { const k = parseKey(f.from); return <a class="fa-row" href={k ? `#/lesson?k=${f.from}&s=0&t=${Date.now()}` : '#/goals?t=lessons'}><b>{f.name}</b><small>{k ? lessonTitle(f.from) : ''}</small><Icon n="chevR" size={15} /></a>; })}</div></section>}
    <div class="path-meta"><span>{TRACK[cat]} path</span><span>{passed} of {total} lessons</span></div>
    <div class="pbar" style={{ margin: '0 4px 8px' }}><b style={{ width: passed / total * 100 + '%' }} /></div>
    {CURRICULUM[cat].map(([title, lessons], ch) => {
      const open = !nx || ch <= nx.ch, chPassed = lessons.filter((_, l) => (done[lessonKey(cat, ch, l)] || {}).passed).length;
      return <section class={'chapter' + (open ? '' : ' locked')}>
        <div class="ch-head">
          <div><div class="kicker">Chapter {ch + 1} · Level {ch + 1}</div><h2>{title}</h2></div>
          {open ? <span class="ch-count">{chPassed}/4</span> : <span class="ch-lock"><Icon n="lock" size={16} /></span>}
        </div>
        {!open && <div class="ch-locked"><p class="ch-note">Finish chapter {ch} to unlock. It’s a level harder.</p>
          <ol class="ch-list">{lessons.map((name, l) => <li key={l}><span>{l + 1}</span>{name}</li>)}</ol></div>}
        {open && <div class="nodes">{lessons.map((name, l) => {
          const k = lessonKey(cat, ch, l), d = done[k] || {}, isCur = nx && nx.ch === ch && nx.l === l, can = d.passed || isCur;
          const cls = d.passed ? 'done' : isCur ? 'cur' : 'lock';
          const sd = sectionsDone(d, l), nd = sd.filter(Boolean).length, ns = sectionCount(l);
          const inner = <><span class="node-btn"><SecRing n={ns} done={sd} cur={isCur ? nextSection(d, l) : -1} size={isCur ? 106 : 92} sw={isCur ? 4.5 : 3.5} cls={cls} />
              {d.passed ? <Star size={26} fill="#0B0E14" /> : isCur ? <Star size={26} fill="#fff" /> : <Icon n="lock" size={20} />}</span>
            <span class="node-t">{name}<small>{d.passed ? 'All sections done' : `${nd} of ${ns} sections`}</small></span>{isCur && <span class="node-tip">{nd ? `Section ${nd + 1}` : 'Start'}</span>}</>;
          return can ? <a ref={isCur ? cur : null} class={'node ' + cls} style={{ '--x': SWAY[l] + 'px', animationDelay: l * .06 + 's' }} href={`#/lesson?k=${k}`} aria-label={`Lesson ${l + 1}: ${name}`}>{inner}</a>
            : <div class={'node ' + cls} style={{ '--x': SWAY[l] + 'px' }} aria-label={`Lesson ${l + 1}: ${name}, locked`}>{inner}</div>;
        })}</div>}
      </section>;
    })}
    {!online && <p class="note" style={{ marginTop: 20, textAlign: 'center' }}>You’re offline. Lessons need a connection, and only a finished lesson keeps your streak.</p>}
  </div>;
}
