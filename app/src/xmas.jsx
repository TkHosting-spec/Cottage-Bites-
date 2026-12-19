// Christmas: soft silver snow behind everything, and a card on Home with a tree made of light, topped by the brand star.
import { useEffect, useRef, useState } from 'preact/hooks';
import { xmas } from './season.js';

// Falling snow with real depth: many tiny sharp flakes far away, fewer mid ones, and a handful of big soft
// out-of-focus flakes close to the glass. Near flakes fall faster (parallax), everything drifts with shared wind gusts
// and a slight tumble. Flakes are pre-rendered sprites (one per focus level) so it stays light on phones.
function sprite(r, blur) {
  const pad = Math.ceil(blur * 2 + 2), d = (r + pad) * 2, c = document.createElement('canvas'); c.width = c.height = d * 2;
  const g = c.getContext('2d'); g.scale(2, 2);
  const gr = g.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, r + blur);
  const core = blur < .6 ? .78 : Math.max(.08, .55 - blur * .05);
  gr.addColorStop(0, 'rgba(250,252,255,1)'); gr.addColorStop(core, 'rgba(242,246,252,.92)');
  gr.addColorStop(Math.min(.97, core + .2), 'rgba(226,234,246,.35)'); gr.addColorStop(1, 'rgba(220,230,245,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(d / 2, d / 2, r + blur, 0, 6.283); g.fill();
  return { c, d };
}
export function Snow() {
  const ref = useRef(null), on = !!xmas();
  useEffect(() => {
    if (!on) return; const c = ref.current, g = c.getContext('2d'); let W, H, raf, flakes = [], last = 0;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // depth layers: [share, radius range, focus blur, fall speed px/s, opacity]
    const LAYERS = [[.62, [.5, 1.1], 0, [16, 26], [.45, .75]], [.3, [1.2, 2.2], .5, [30, 46], [.55, .85]], [.08, [3.2, 6], 4.5, [62, 90], [.16, .3]]];
    const sprites = LAYERS.map(L => [0, 1, 2, 3].map(k => sprite(L[1][0] + (L[1][1] - L[1][0]) * k / 3, L[2])));
    const rnd = (a, b) => a + Math.random() * (b - a);
    const mk = any => { const r = Math.random(); let li = 0, acc = 0; for (let k = 0; k < LAYERS.length; k++) { acc += LAYERS[k][0]; if (r <= acc) { li = k; break; } }
      const L = LAYERS[li]; return { li, s: (Math.random() * 4) | 0, x: rnd(-20, W + 20), y: any ? rnd(-20, H) : rnd(-60, -10), v: rnd(...L[3]) * (calm ? .4 : 1), a: rnd(...L[4]), ph: rnd(0, 6.28), w: rnd(.6, 1.4) }; };
    const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
      const n = Math.round(Math.min(110, W * H / 4200)); flakes = Array.from({ length: n }, () => mk(true)); };
    const draw = t => {
      const dt = Math.min(.05, last ? (t - last) / 1000 : .016); last = t;
      const wind = (Math.sin(t / 7000) * .6 + Math.sin(t / 2300 + 1.3) * .25) * 14;   // slow gusts, shared by every flake
      g.clearRect(0, 0, W, H);
      for (const f of flakes) {
        const depth = .45 + f.li * .45;
        f.y += f.v * dt; f.x += (wind * depth + Math.sin(t / 1500 * f.w + f.ph) * 9 * depth) * dt;
        if (f.y > H + 20) Object.assign(f, mk(false)); if (f.x < -30) f.x = W + 25; else if (f.x > W + 30) f.x = -25;
        const sp = sprites[f.li][f.s]; g.globalAlpha = f.a; g.drawImage(sp.c, f.x - sp.d / 2, f.y - sp.d / 2, sp.d, sp.d);
      }
      g.globalAlpha = 1; raf = requestAnimationFrame(draw);
    };
    size(); addEventListener('resize', size); raf = requestAnimationFrame(draw);
    const vis = () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(draw); }; document.addEventListener('visibilitychange', vis);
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
