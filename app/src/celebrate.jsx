// Achievement moments. One at a time, never stacked, always dismissible (Continue, Esc, or tapping outside).
// The emblem's metal says how rare it is; the words are written from this person's own record, never a stock line.
import { useEffect, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import { Icon, toast } from './ui.jsx';
import { haptic } from './fx.jsx';
import { addWin, getState, streaks, dk } from './store.js';
import { level, perfectDays, lessonsPassed, challengeCount, mentorMsgs } from './progress.js';
import { getSession, postWin, errText } from './api.js';

let push = null;
const queue = [];
export function celebrate(items) { if (!items || !items.length) return; queue.push(...items); push && push(); }

export function Medal({ icon = 'spark', size = 64, locked, n }) {
  return <span class={'medal' + (locked ? ' locked' : '')} style={{ width: size, height: size }}>
    <i class="rim" /><i class="face" />
    {n != null ? <b style={{ fontSize: size * .36 }}>{n}</b> : <Icon n={icon} size={Math.round(size * .4)} sw={1.9} />}
  </span>;
}


// ---------- prestige: the metal of the emblem
const TIERS = {
  milestone: { label: 'Milestone', hi: '#F4F7FC', mid: '#AEB9CB', lo: '#56617A', glow: '#8DB5FF' },
  rare:      { label: 'Rare', hi: '#D6E5FF', mid: '#5B95FF', lo: '#1A3C8C', glow: '#397DFF' },
  prestige:  { label: 'Prestige', hi: '#FFF2C9', mid: '#E6BA4F', lo: '#7E5A12', glow: '#E6BA4F' },
  legend:    { label: 'Legendary', hi: '#FFF7DE', mid: '#F0C866', lo: '#7A560F', glow: '#FFD772' }
};
const TIER_OF = { 'streak-7': 'rare', 'perfect-10': 'rare', 'chapter-1': 'rare', 'challenge-7': 'rare', 'mentor-10': 'rare', 'challenge-won': 'rare', 'roadmap': 'prestige',
  'streak-30': 'prestige', 'lessons-20': 'prestige', 'founding': 'prestige', 'streak-100': 'legend' };
const tierOf = c => TIERS[c.kind === 'level' ? (c.n >= 10 ? 'legend' : c.n >= 5 ? 'prestige' : 'rare') : TIER_OF[c.id] || 'milestone'];

// The emblem: a faceted metal medallion with an enamel centre, the crown's halo ring, faint orbit rings and the blue star.
export function Emblem({ c, size = 156, play = true }) {
  const t = tierOf(c), id = 'em' + Math.random().toString(36).slice(2, 7), R = 50, N = 16;
  const pt = (r, a) => [60 + r * Math.cos(a), 60 + r * Math.sin(a)];
  const poly = Array.from({ length: N }, (_, i) => pt(R, (i / N) * 2 * Math.PI - Math.PI / 2).join(',')).join(' ');
  const facets = Array.from({ length: N }, (_, i) => { const a = (i / N) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / N) * 2 * Math.PI - Math.PI / 2;
    return <polygon points={`60,60 ${pt(R, a).join(',')} ${pt(R, b).join(',')}`} fill={i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'} />; });
  return <span class={'emblem' + (play ? ' play' : '')} style={{ width: size, height: size, '--g': t.glow }} aria-hidden="true">
    <svg viewBox="0 0 120 120" width={size} height={size}>
      <defs>
        <linearGradient id={id + 'm'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color={t.hi} /><stop offset=".45" stop-color={t.mid} /><stop offset=".7" stop-color={t.lo} /><stop offset="1" stop-color={t.mid} /></linearGradient>
        <radialGradient id={id + 'e'} cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#22304A" /><stop offset=".6" stop-color="#111827" /><stop offset="1" stop-color="#090B10" /></radialGradient>
        <linearGradient id={id + 's'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0" /><stop offset=".5" stop-color="#fff" stop-opacity=".55" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
        <radialGradient id={id + 'k'} cx=".28" cy=".2" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".55" /><stop offset=".35" stop-color="#fff" stop-opacity=".08" /><stop offset=".7" stop-color="#000" stop-opacity=".12" /><stop offset="1" stop-color="#000" stop-opacity=".45" /></radialGradient>
        <clipPath id={id + 'c'}><polygon points={poly} /></clipPath>
      </defs>
      <g class="em-orbits" fill="none" stroke={t.glow} stroke-opacity=".22" stroke-width=".5">
        <ellipse cx="60" cy="60" rx="58" ry="20" transform="rotate(-18 60 60)" /><ellipse cx="60" cy="60" rx="58" ry="26" transform="rotate(24 60 60)" />
      </g>
      <circle class="em-halo" cx="60" cy="60" r="56" fill="none" stroke={`url(#${id}m)`} stroke-width="1.4" pathLength="100" />
      <g class="em-coin">
        <polygon points={poly} fill={`url(#${id}m)`} />
        <g clip-path={`url(#${id}c)`}>{facets}<rect x="0" y="0" width="120" height="120" fill={`url(#${id}k)`} /><rect class="em-sheen" x="-60" y="-20" width="40" height="160" fill={`url(#${id}s)`} transform="rotate(25 60 60)" /></g>
        <polygon points={poly} fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".6" />
        <circle cx="60" cy="60" r="38.5" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" />
        <circle cx="60" cy="60" r="37" fill={`url(#${id}e)`} stroke={`url(#${id}m)`} stroke-width="2" />
        <circle cx="60" cy="60" r="33.5" fill="none" stroke="rgba(255,255,255,.07)" stroke-width=".8" />
      </g>
      <path class="em-star" d="M60 0 L62.4 5.6 L68 8 L62.4 10.4 L60 16 L57.6 10.4 L52 8 L57.6 5.6 Z" fill="#8DB5FF" />
    </svg>
    <span class="em-face" style={{ color: t.hi }}>{c.kind === 'level' ? <b style={{ fontSize: size * .2 }}>{c.n}</b> : <Icon n={c.icon || 'spark'} size={Math.round(size * .2)} sw={1.7} />}</span>
  </span>;
}

// ---------- the personal story: what they did, why it matters, and the facts behind it
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
function story(c, s) {
  const floor = +((c.id || '').split('-')[1]) || 1;   // a badge only unlocks at its threshold, so never show less

  const pf = s.profile || {}, name = pf.name ? pf.name.split(' ')[0] : '', goal = pf.goal || pf.target90 || '';
  const g = goal ? `“${goal.length > 60 ? goal.slice(0, 58).trimEnd() + '…' : goal}”` : 'your goal';
  const st = streaks(s), cur = st.current > 0 ? `${st.current}-day streak` : null, daysIn = Math.max(1, Math.round((Date.now() - (s.createdAt || Date.now())) / 864e5) + 1);
  const hi = name ? `${name}, ` : '';
  const facts = [];
  const day = `Day ${daysIn} on Proof`;
  switch (c.id) {
    case 'day-one': return { did: 'You set your goal and built your plan.', msg: `${hi}most people never write down what they want. You did, and you turned it into a plan for ${g}. That’s the first 1%.`, facts: [goal && 'Goal set', (s.plan || []).filter(x => !x.archived).length && plural((s.plan || []).filter(x => !x.archived).length, 'daily action')].filter(Boolean) };
    case 'streak-3': case 'streak-7': case 'streak-30': case 'streak-100': {
      const n = +c.id.split('-')[1];
      const best = Math.max(st.best, n);
      return { did: `You showed up ${n} days in a row.`, msg: n >= 30 ? `${hi}${n} straight days. That isn’t motivation any more, it’s who you are now. Every one of them moved ${g} forward.` : `${hi}${n} days in a row you chose your plan over the easy option. That’s how ${g} gets built: on ordinary days.`, facts: [st.current > 0 && `${st.current}-day streak`, `Best: ${best} days`, day].filter(Boolean) };
    }
    case 'perfect-1': case 'perfect-10': { const n = Math.max(floor, perfectDays(s));
      return { did: n === 1 ? 'You finished everything on a day’s plan.' : `${n} days with the whole plan done.`, msg: `${hi}${n === 1 ? 'a full day of doing exactly what you said you’d do. Most plans stay plans. Yours didn’t.' : `${n} times you finished every single thing you planned. That’s proof you can trust yourself.`}`, facts: [plural(n, 'perfect day'), cur, day].filter(Boolean) }; }
    case 'first-lesson': case 'lessons-20': case 'chapter-1': { const n = Math.max(c.id === 'chapter-1' ? 4 : floor, lessonsPassed(s));
      return { did: c.id === 'chapter-1' ? 'You cleared every lesson in a chapter.' : n === 1 ? 'You passed your first lesson.' : `You passed ${n} lessons.`, msg: `${hi}what you learn here compounds. ${c.id === 'first-lesson' ? 'One lesson today is one less thing standing between you and ' + g + '.' : 'You’re building the know-how ' + g + ' needs, one lesson at a time.'}`, facts: [plural(n, 'lesson') + ' passed', cur].filter(Boolean) }; }
    case 'challenge-1': case 'challenge-7': { const n = Math.max(floor, challengeCount(s));
      return { did: n === 1 ? 'You finished a daily challenge.' : `You finished ${n} daily challenges.`, msg: `${hi}the challenge asked for something a little uncomfortable, and you did it anyway. That’s the muscle ${g} runs on.`, facts: [plural(n, 'challenge') + ' done', day] }; }
    case 'challenge-won': return { did: `You completed “${c.text}”.`, msg: `${hi}you committed to this and saw it through to the last day. Finishing what you start is rarer than starting, and it’s what moves ${g}.`, facts: [c.need && c.days ? `${c.need} of ${c.days} days` : 'Completed', day] };
    case 'mentor-10': { const n = Math.max(10, mentorMsgs(s));
      return { did: `You’ve sent your mentor ${n} messages.`, msg: `${hi}you’re thinking out loud about ${g} instead of keeping it in your head. Honest conversations are where the next step usually shows up.`, facts: [plural(n, 'message'), day] }; }
    case 'shared': return { did: 'You shared a win with the community.', msg: `${hi}saying your progress out loud makes it real, and it shows someone else what’s possible. That takes a bit of nerve.`, facts: [plural(Math.max(1, (s.wins || []).length), 'win') + ' recorded', day] };
    case 'founding': return { did: 'You’re one of the first 1,000 members.', msg: `${hi}you were here at the start. Thank you for building with us while it’s still early.`, facts: [day] };
    case 'stone': return { did: `You reached “${c.text}”.`, msg: `${hi}that’s a real step on the road to ${g}, not a feeling, a finished thing.${c.left ? ` ${plural(c.left, 'stepping stone')} to go.` : ''}`, facts: [c.left ? `${c.left} to go` : 'On your roadmap', cur].filter(Boolean) };
    case 'roadmap': return { did: `Every stepping stone toward ${g} is done.`, msg: `${hi}you laid out the road and walked all of it. Take a second with that before you set the next one.`, facts: [plural((s.milestones || []).length, 'stepping stone'), day] };
    case 'level': { const L = level(s);
      return { did: `You reached ${L.title} rank.`, msg: `${hi}every point here came from something you actually did: plans kept, lessons passed, challenges finished. Level ${c.n} is earned.`, facts: [`${L.xp.toLocaleString()} XP total`, cur].filter(Boolean) }; }
    default: return { did: c.text, msg: name ? `Well done, ${name}. That’s real progress toward ${g}.` : `That’s real progress toward ${g}.`, facts: [day] };
  }
}

// rolling number for the XP reward
function Count({ to, delay = 900 }) {
  const [v, setV] = useState(0);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    let raf, t0; const go = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 900); setV(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(go); };
    const id = setTimeout(() => raf = requestAnimationFrame(go), delay); return () => { clearTimeout(id); cancelAnimationFrame(raf); }; }, [to]);
  return <>{v}</>;
}

export function Celebrations() {
  const [cur, setCur] = useState(null), [out, setOut] = useState(false), [busy, setBusy] = useState(false), [left, setLeft] = useState(0), [nth, setNth] = useState(1);
  const cont = useRef(null), lv = useRef(null);
  useEffect(() => { push = () => { setCur(c => { if (c) { setLeft(queue.length); return c; } const n = queue.shift() || null; setLeft(queue.length); return n; }); }; push(); return () => { push = null; }; }, []);
  useEffect(() => { if (!cur) return; haptic(18); lv.current = level(getState()); setTimeout(() => cont.current && cont.current.focus({ preventScroll: true }), 60);
    const k = e => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [cur]);
  if (!cur) return null;
  const close = (to) => { setOut(true); setTimeout(() => { setOut(false); const n = queue.shift() || null; setLeft(queue.length); setNth(x => n ? x + 1 : 1); setCur(n); if (to) location.hash = to; }, 360); };
  const s = getState(), t = tierOf(cur), st = story(cur, s), L = lv.current || level(s);
  const xp = cur.xp || 0, before = Math.max(0, L.into - xp), crossed = xp > L.into;
  const line = cur.kind === 'level' ? `Reached Level ${cur.n} (${L.title}) on Proof.` : `Earned “${cur.title}” on Proof: ${st.did.replace(/\.$/, '').replace(/^You /, 'I ').replace(/^You’ve /, 'I’ve ').replace(/\byour\b/g, 'my')}.`;
  const share = async () => {
    if (!getSession()) { addWin(line, false); toast('Saved to your showcase. Create an account to share it.'); close(); return; }
    setBusy(true);
    try { await postWin(line); addWin(line, true); toast('Shared with the community.'); close(); } catch (e) { toast(errText(e)); } finally { setBusy(false); }
  };
  const sparks = Array.from({ length: 12 }, (_, i) => i);
  return createPortal(<div class={'celebrate cb2' + (out ? ' out' : '')} role="dialog" aria-modal="true" aria-labelledby="cb-title" aria-describedby="cb-msg" style={{ '--g': t.glow, '--hi': t.hi }} onClick={e => e.target === e.currentTarget && close()}>
    <div class="cb-card" key={cur.title + nth}>
      <div class="cb-top">
        <span class="cb-tier"><i />{t.label}</span>
        {(left > 0 || nth > 1) && <span class="cb-count">{nth} of {nth + left}</span>}
        <button class="cb-x" aria-label="Close" onClick={() => close()}><Icon n="x" size={18} /></button>
      </div>
      <div class="cb-stage">
        <span class="cb-pool" aria-hidden="true" />
        {sparks.map(i => <i class="cb-spark" aria-hidden="true" style={{ '--a': i * 30 + (i % 3) * 7 + 'deg', '--d': 92 + (i * 29 % 46) + 'px', animationDelay: .55 + (i % 6) * .07 + 's' }} />)}
        <Emblem c={cur} />
      </div>
      <div class="cb-kicker">{cur.kind === 'level' ? 'Level up' : 'Achievement unlocked'}</div>
      <h2 class="cb-title" id="cb-title">{cur.title}</h2>
      <p class="cb-did">{st.did}</p>
      <p class="cb-msg" id="cb-msg">{st.msg}</p>
      {st.facts.length > 0 && <div class="cb-facts" aria-label="What got you here">{st.facts.map(f => <span>{f}</span>)}</div>}
      {(xp > 0 || cur.kind === 'level') && <div class="cb-reward">
        {xp > 0 && <div class="cb-xp"><b>+<Count to={xp} /></b><small>XP</small></div>}
        <div class="cb-lv">
          <div class="cb-lv-row"><span>Level {L.n} · {L.title}</span><span>{L.toNext.toLocaleString()} XP to {L.n + 1}</span></div>
          <span class="cb-bar"><i style={{ '--from': (crossed ? 0 : before / L.span * 100) + '%', '--to': (L.into / L.span * 100) + '%' }} /></span>
        </div>
      </div>}
      <div class="cb-actions">
        <button ref={cont} class="btn primary" onClick={() => close()}>Continue</button>
        <button class="btn secondary" disabled={busy} onClick={share}>{busy ? <span class="spin" /> : <Icon n="social" size={18} />}Share</button>
      </div>
      <button class="cb-all" onClick={() => close('#/badges')}>View all achievements</button>
    </div>
  </div>, document.body);
}

// test hook (only when the tester sets localStorage 'proof.devtools'): window.__celebrate([...])
try { if (localStorage.getItem('proof.devtools')) window.__celebrate = celebrate; } catch {}
