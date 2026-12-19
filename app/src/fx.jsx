// Motion + atmosphere layer: living sky, count-up numbers, spark bursts, haptics, pointer light.
import { useEffect, useRef, useState } from 'preact/hooks';

const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// only after the person has touched the page (browsers block it otherwise and log an error)
export const haptic = (ms = 8) => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch {} };

// ---------- the sky: the Millionaire Habits OS profile banner, alive
// Reference: studio/brand/reference/banner-current.png. A deep navy-black night with soft cloud haze and
// dark corners. Background photo: public/sky/night.jpg (client's deep-blue gradient, replaced 19 Dec 2026; no stars of its own, so all stars are drawn here and drift), with a field of
// tiny, crisp Silver #D9E3F2 pinpoint stars, most faint, a few bright. No nebula, no coloured stars:
// the only blue is the glow around the crown. Alive: slow drift, gentle twinkle, depth parallax, a rare shooting star.
function dotSprite(px) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'), m = px / 2;
  const rg = g.createRadialGradient(m, m, 0, m, m, m);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.28, 'rgba(240,245,252,.9)'); rg.addColorStop(.5, 'rgba(217,227,242,.12)'); rg.addColorStop(1, 'rgba(217,227,242,0)');
  g.fillStyle = rg; g.fillRect(0, 0, px, px); return c;
}
let BG = null;
const bgImage = () => { if (!BG) { BG = new Image(); BG.src = '/sky/night.jpg?v=4'; } return BG; };

export function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, tx = 0, ty = 0, px = 0, py = 0, shoot = null, nextShoot = 6000, base = null, field = [];
    const live = [], DOT = dotSprite(16), img = bgImage();
    const rnd = (() => { let s = 20261122; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const paintBase = () => {   // background, cover-fit, painted once per size
      base = document.createElement('canvas'); base.width = Math.round(W * dpr); base.height = Math.round(H * dpr); const b = base.getContext('2d');
      b.fillStyle = '#00001A'; b.fillRect(0, 0, base.width, base.height);
      if (img.complete && img.naturalWidth) { const k = Math.max(base.width / img.naturalWidth, base.height / img.naturalHeight) * 1.04, w = img.naturalWidth * k, h = img.naturalHeight * k; b.drawImage(img, (base.width - w) / 2, (base.height - h) / 2, w, h); }
    };
    // the dense faint field lives in two pre-drawn layers (far and mid depth); bright stars are drawn live so they can twinkle
    const paintField = () => {
      field = [[.03, .05], [.07, .035]].map(([depth, share]) => {   // far and mid star layers, moving at different speeds
        const L = document.createElement('canvas'); L.width = Math.round(W * dpr); L.height = Math.round(H * 1.5 * dpr); const g = L.getContext('2d');
        const n = Math.round(W * H / 430 * share);
        for (let i = 0; i < n; i++) {
          const x = rnd() * L.width, y = rnd() * L.height, m = Math.pow(rnd(), 3), r = (.28 + m * .35) * dpr;
          g.globalAlpha = .22 + m * .45; g.fillStyle = m > .5 ? '#FFFFFF' : '#D9E3F2';
          g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
        }
        return { L, depth };
      });
      live.length = 0;
      const n = Math.round(W * H / 5200);   // nearer, brighter stars that twinkle and drift upward with parallax
      for (let i = 0; i < n; i++) { const m = Math.pow(rnd(), 2.4); live.push({ x: rnd() * W, y: rnd() * H * 1.5, r: .6 + m * .8, L: .35 + m * .5, ph: rnd() * 6.28, sp: .35 + rnd() * .8, tw: .45 + rnd() * .45, dz: 1.2 + m * 2.4 }); }   // nearer (brighter) stars drift faster: parallax
    };
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px'; paintBase(); paintField(); };
    img.addEventListener('load', paintBase);
    const onTilt = e => { if (e.gamma != null) { tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 40) / 40)); } };
    const onMove = e => { tx = (e.clientX / W - .5) * 2; ty = (e.clientY / H - .5) * 2; };
    let drift = 0;
    const still = reduce();   // reduced motion: the photo stays put
    const draw = t => {
      const dt = Math.min(64, t - last || 16); last = t; drift += dt * (still ? .004 : .011);
      px += (tx - px) * .04; py += (ty - py) * .04;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      // the photo is always moving: a slow glide and breathing zoom (about 20 s a cycle; gentler with reduced motion), overscanned so no edge shows
      {
        const g = still ? .35 : 1, k = 1.1 + .03 * g * Math.sin(t / 19000), mx = (k - 1) / 2;
        const ox = (Math.sin(t / 23000) * .7 * g + px * .2) * mx * cv.width, oy = (Math.cos(t / 29000) * .7 * g + py * .2) * mx * cv.height;
        c.setTransform(k, 0, 0, k, cv.width * (1 - k) / 2 + ox, cv.height * (1 - k) / 2 + oy);
        c.drawImage(base, 0, 0);
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
      const sy = scrollY;
      c.globalCompositeOperation = 'lighter';
      for (const { L, depth } of field) {   // wrap each layer vertically as it drifts upward
        const span = L.height, off = ((drift * depth * 10 + sy * depth) * dpr) % span, ox = px * depth * 18 * dpr, oy = py * depth * 12 * dpr;
        c.drawImage(L, ox, -off + oy); c.drawImage(L, ox, span - off + oy);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const span = H * 1.5;
      for (const s of live) {
        let y = (s.y - drift * s.dz - sy * .26) % span; if (y < -10) y += span;
        if (y > H + 10) continue;
        const x = s.x + px * 5 + Math.sin(t / 9000 + s.ph) * 6, a = s.L * (1 - s.tw + s.tw * (.5 + .5 * Math.sin(t / 1000 * s.sp + s.ph)));
        c.globalAlpha = a; c.drawImage(DOT, x - s.r * 2, y + py * 3 - s.r * 2, s.r * 4, s.r * 4);
      }
      c.globalAlpha = 1;
      nextShoot -= dt;   // a rare shooting star, high up near the edges
      if (!still && !shoot && nextShoot < 0) { const left = Math.random() < .5; shoot = { x: left ? -20 : W + 20, y: H * (.04 + Math.random() * .14), vx: (left ? 1 : -1) * (.55 + Math.random() * .25), vy: .16 + Math.random() * .06, life: 0 }; nextShoot = 14000 + Math.random() * 16000; }
      if (shoot) {
        shoot.life += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
        const k = Math.hypot(shoot.vx, shoot.vy), Ln = 100, ex = shoot.x - shoot.vx / k * Ln, ey = shoot.y - shoot.vy / k * Ln, fade = Math.max(0, Math.min(1, (1300 - shoot.life) / 400));
        const lg = c.createLinearGradient(shoot.x, shoot.y, ex, ey);
        lg.addColorStop(0, `rgba(255,255,255,${.4 * fade})`); lg.addColorStop(.25, `rgba(217,227,242,${.16 * fade})`); lg.addColorStop(1, 'rgba(217,227,242,0)');
        c.strokeStyle = lg; c.lineCap = 'round'; c.lineWidth = 1; c.beginPath(); c.moveTo(shoot.x, shoot.y); c.lineTo(ex, ey); c.stroke();
        if (shoot.life > 1300) shoot = null;
      }
      raf = requestAnimationFrame(draw);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(draw); };
    size(); raf = requestAnimationFrame(draw);
    addEventListener('resize', size); addEventListener('deviceorientation', onTilt); addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); img.removeEventListener('load', paintBase); removeEventListener('resize', size); removeEventListener('deviceorientation', onTilt); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', vis); };
  }, []);
  return <canvas ref={ref} class="sky" aria-hidden="true" />;
}

// Number that glides to its new value.
export function useCount(target, dur = 900) {
  const [v, set] = useState(reduce() || target == null ? target : 0);
  const from = useRef(v);
  useEffect(() => {
    if (target == null || reduce()) { set(target); return; }
    const a = from.current || 0, t0 = performance.now(); let raf;
    const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(2, -10 * p);
      const x = a + (target - a) * (p >= 1 ? 1 : e); set(Math.round(x)); from.current = x;
      if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}
export const Count = ({ v, dur }) => { const x = useCount(v, dur); return <>{x ?? '–'}</>; };

// Sparks of light from an element (used when something gets done).
export function burst(el, n = 12) {
  if (!el || reduce()) return;
  const r = el.getBoundingClientRect(), box = document.createElement('div');
  box.className = 'burst'; box.style.left = r.left + r.width / 2 + 'px'; box.style.top = r.top + r.height / 2 + 'px';
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), a = (i / n) * 6.283 + Math.random() * .4, d = 26 + Math.random() * 22;
    s.style.setProperty('--x', Math.cos(a) * d + 'px'); s.style.setProperty('--y', Math.sin(a) * d + 'px');
    s.style.animationDelay = Math.random() * 60 + 'ms'; if (i % 3 === 0) s.className = 'st';
    box.appendChild(s);
  }
  const ring = document.createElement('b'); box.appendChild(ring);
  document.body.appendChild(box); setTimeout(() => box.remove(), 900);
}

// Soft light that follows the finger/pointer across glass surfaces.
export function installPointerLight() {
  const set = e => {
    const el = e.target.closest && e.target.closest('.card,.mcard,.btn,.stat,.li,.chip,.opt');
    if (!el) return; const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
  };
  addEventListener('pointermove', set, { passive: true }); addEventListener('pointerdown', set, { passive: true });
  addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button,a,.li')) haptic(6); }, { passive: true });
}
