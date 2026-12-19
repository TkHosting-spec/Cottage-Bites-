// The journey: stepping stones as a winding path you move along. Reached stones are lit, the current one glows
// and says what to do, the one after is open, the rest wait (dimmed, never hidden). It ends at the 12-month goal.
import { useEffect, useRef, useState } from 'preact/hooks';
import { Icon } from './ui.jsx';

const OFF = [0, .55, .8, .55, 0, -.55, -.8, -.55];   // sideways swing as a share of the half-width
const ROW = 104;
export function Journey({ ms, goal, onTick, onOpen, dueText }) {
  const box = useRef(null), [w, setW] = useState(340);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect(); }, []);
  const cur = ms.findIndex(m => !m.done), half = Math.min(120, w / 2 - 70);
  const pts = [...ms, null].map((_, i) => [w / 2 + OFF[i % OFF.length] * half, 40 + i * ROW]);
  const d = pts.map(([x, y], i) => i ? `C ${pts[i - 1][0]} ${pts[i - 1][1] + ROW / 2}, ${x} ${y - ROW / 2}, ${x} ${y}` : `M ${x} ${y}`).join(' ');
  const litTo = cur < 0 ? pts.length - 1 : cur, lit = pts.slice(0, litTo + 1).map(([x, y], i) => i ? `C ${pts[i - 1][0]} ${pts[i - 1][1] + ROW / 2}, ${x} ${y - ROW / 2}, ${x} ${y}` : `M ${x} ${y}`).join(' ');
  const H = 40 + ms.length * ROW + 70;
  return <div class="jy" ref={box} style={{ height: H }}>
    <svg class="jy-svg" width={w} height={H} aria-hidden="true">
      <path d={d} class="jy-rail" /><path d={lit} class="jy-lit" pathLength="1" />
    </svg>
    {ms.map((m, i) => { const st = m.done ? 'done' : i === cur ? 'cur' : i === cur + 1 ? 'open' : 'wait', [x, y] = pts[i], right = x <= w / 2;
      return <div key={m.id} class={'jy-n ' + st} style={{ left: x, top: y, animationDelay: i * .06 + 's' }}>
        <button class="jy-dot" onClick={e => (st === 'done' || st === 'cur') ? onTick(e, m) : onOpen(m)}
          aria-label={st === 'done' ? `Reached: ${m.title}. Tap to undo` : st === 'cur' ? `Current stepping stone: ${m.title}. Tap when reached` : `Upcoming: ${m.title}`}>
          {st === 'done' ? <Icon n="check" size={20} sw={2.6} /> : st === 'wait' ? <Icon n="lock" size={16} /> : <b>{i + 1}</b>}
          {st === 'cur' && <i class="jy-pulse" />}
        </button>
        <button class={'jy-lab ' + (right ? 'r' : 'l')} style={{ width: Math.min(220, (right ? w - x : x) - (st === 'cur' ? 52 : 46)) }} onClick={() => onOpen(m)}>
          {st === 'cur' && <em>Now</em>}<b>{m.title}</b>{(m.due || st === 'cur') && <small>{dueText(m.due, m.done) || 'Tap the circle when you reach it'}</small>}
        </button>
      </div>; })}
    <div class={'jy-n goal' + (cur < 0 ? ' won' : '')} style={{ left: pts[ms.length][0], top: pts[ms.length][1] }}>
      <span class="jy-crown"><img src="/icons/crown.png" alt="" /></span>
      <span class={'jy-lab ' + (pts[ms.length][0] <= w / 2 ? 'r' : 'l')} style={{ width: Math.min(220, (pts[ms.length][0] <= w / 2 ? w - pts[ms.length][0] : pts[ms.length][0]) - 52) }}><em>{cur < 0 ? 'Reached' : 'The goal'}</em><b>{goal || 'Your 12-month goal'}</b></span>
    </div>
  </div>;
}
