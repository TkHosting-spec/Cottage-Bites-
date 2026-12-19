// Christmas: soft silver snow behind everything, and a card on Home with a tree made of light, topped by the brand star.
import { useEffect, useRef, useState } from 'preact/hooks';
import { xmas } from './season.js';

export function Snow() {
  const ref = useRef(null), on = !!xmas();
  useEffect(() => {
    if (!on) return; const c = ref.current, g = c.getContext('2d'); let W, H, raf, flakes = [];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
      const n = Math.round(Math.min(70, W * H / 9000)); flakes = Array.from({ length: n }, () => mk(true)); };
    const mk = any => { const z = Math.random(); return { x: Math.random() * W, y: any ? Math.random() * H : -10, z, r: .6 + z * 2.1, v: (.12 + z * .45) * (calm ? .4 : 1), ph: Math.random() * 6.28, a: .35 + z * .5 }; };
    const draw = t => {
      g.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.v; f.x += Math.sin(t / 2400 + f.ph) * .25 * (.4 + f.z);
        if (f.y > H + 10) Object.assign(f, mk(false)); if (f.x < -10) f.x = W + 10; if (f.x > W + 10) f.x = -10;
        const gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.4);
        gr.addColorStop(0, `rgba(233,240,252,${f.a})`); gr.addColorStop(.45, `rgba(190,212,255,${f.a * .45})`); gr.addColorStop(1, 'rgba(141,181,255,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, f.r * 2.4, 0, 6.283); g.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    size(); addEventListener('resize', size); raf = requestAnimationFrame(draw);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(draw); }; document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('visibilitychange', vis); };
  }, [on]);
  return on ? <canvas ref={ref} class="snow" aria-hidden="true" /> : null;
}

const LIGHTS = [[50, 30, 'b'], [42, 46, 'g'], [60, 50, 's'], [36, 64, 's'], [55, 68, 'b'], [66, 76, 'g'], [30, 84, 'g'], [46, 88, 's'], [62, 94, 'b'], [24, 100, 'b'], [74, 100, 's']];
export function XmasTree({ size = 96 }) {
  return <svg class="xt" width={size} height={size * 1.15} viewBox="0 0 100 115" aria-hidden="true">
    <defs><linearGradient id="xtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE0FF" /><stop offset="1" stop-color="#397DFF" stop-opacity=".5" /></linearGradient>
      <radialGradient id="xts"><stop offset="0" stop-color="#fff" /><stop offset=".4" stop-color="#F6DB92" stop-opacity=".7" /><stop offset="1" stop-color="#E6BA4F" stop-opacity="0" /></radialGradient></defs>
    <path class="xt-line" d="M50 20 L28 52 L40 52 L20 80 L36 80 L14 106 L86 106 L64 80 L80 80 L60 52 L72 52 Z" />
    <path class="xt-garland" d="M38 46 Q52 54 62 48 M30 70 Q50 80 70 70 M22 94 Q50 106 78 94" />
    <rect x="45" y="106" width="10" height="7" rx="1.5" class="xt-trunk" />
    {LIGHTS.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r="2.1" class={'xt-l ' + c} style={{ animationDelay: (i * .37) % 2.4 + 's' }} />)}
    <circle cx="50" cy="14" r="13" fill="url(#xts)" class="xt-glow" />
    <path d="M50 3 Q51 13 61 14 Q51 15 50 25 Q49 15 39 14 Q49 13 50 3 Z" fill="#fff" class="xt-star" />
  </svg>;
}

const LINES = {
  day: n => `Merry Christmas${n ? `, ${n}` : ''}. Rest today if you need to. Your streak’s grace days have you covered, and the work will be here tomorrow.`,
  eve: n => `Christmas Eve${n ? `, ${n}` : ''}. Look how far you’ve come this year. Enjoy tonight with the people who matter.`,
  boxing: n => `Hope Christmas was good${n ? `, ${n}` : ''}. One small step today and the year ends the way you want it.`,
  count: (n, d) => `${d} ${d === 1 ? 'day' : 'days'} to Christmas. Finish the year strong${n ? `, ${n}` : ''}. One lesson a day until then.`
};
export function XmasCard({ name }) {
  const x = xmas(), key = 'proof.xmas.' + (x ? x.d : ''), [hid, setHid] = useState(() => { try { return localStorage.getItem(key) === '1'; } catch { return false; } });
  if (!x || hid) return null;
  const text = x.day ? LINES.day(name) : x.eve ? LINES.eve(name) : x.boxing ? LINES.boxing(name) : LINES.count(name, x.to);
  const hide = () => { try { localStorage.setItem(key, '1'); } catch {} setHid(true); };
  return <section class="card xmas-card" aria-label="Christmas">
    <XmasTree size={78} />
    <div class="xc-tx"><span class="kicker">{x.day ? 'Merry Christmas' : x.eve ? 'Christmas Eve' : x.boxing ? 'Boxing Day' : 'Christmas is coming'}</span><p>{text}</p></div>
    <button class="xc-x" onClick={hide} aria-label="Hide for today">×</button>
  </section>;
}
