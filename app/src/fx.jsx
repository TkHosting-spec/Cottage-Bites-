// Motion + atmosphere layer: living sky, count-up numbers, spark bursts, haptics, pointer light.
import { useEffect, useRef, useState } from 'preact/hooks';

const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const haptic = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

// Four-point brand star as a canvas path (same shape as the crown's star).
function starPath(c, x, y, r) {
  const k = r * .16;
  c.beginPath(); c.moveTo(x, y - r);
  c.quadraticCurveTo(x + k, y - k, x + r, y); c.quadraticCurveTo(x + k, y + k, x, y + r);
  c.quadraticCurveTo(x - k, y + k, x - r, y); c.quadraticCurveTo(x - k, y - k, x, y - r); c.fill();
}

// Fixed, full-screen sky behind every screen: three depth layers of stars with scroll + tilt parallax,
// slow drift, twinkle, two drifting light fields and a rare shooting star near the edges.
export function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, tx = 0, ty = 0, px = 0, py = 0, shoot = null, nextShoot = 6000;
    const stars = [];
    const seed = n => { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
    const rnd = seed(20261218);
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      stars.length = 0;
      const n = Math.round(Math.min(220, W * H / 3400));
      for (let i = 0; i < n; i++) {
        const z = rnd() < .62 ? 0 : rnd() < .8 ? 1 : 2; // far, mid, near
        // weight stars toward the edges so the centre stays calm for content
        let x = rnd(); if (rnd() < .55) x = x < .5 ? x * .36 : 1 - (1 - x) * .36;
        stars.push({ x: x * W, y: rnd() * H * 1.6, z, r: [.55, .95, 1.5][z] * (.7 + rnd() * .6), ph: rnd() * 6.28, sp: .4 + rnd() * 1.4, brand: z === 2 && rnd() < .5 });
      }
    };
    const onTilt = e => { if (e.gamma != null) { tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 40) / 40)); } };
    const onMove = e => { tx = (e.clientX / W - .5) * 2; ty = (e.clientY / H - .5) * 2; };
    const draw = t => {
      const dt = Math.min(64, t - last || 16); last = t;
      px += (tx - px) * .04; py += (ty - py) * .04;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0B0E14'); g.addColorStop(1, '#07090D');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // drifting light fields
      const a1x = W * (.85 + .08 * Math.sin(t / 9000)), a1y = H * (.06 + .05 * Math.cos(t / 11000));
      let rg = c.createRadialGradient(a1x, a1y, 0, a1x, a1y, W * .9);
      rg.addColorStop(0, 'rgba(57,125,255,.16)'); rg.addColorStop(.45, 'rgba(57,125,255,.05)'); rg.addColorStop(1, 'rgba(57,125,255,0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      const a2x = W * (.1 + .07 * Math.cos(t / 13000)), a2y = H * (.78 + .05 * Math.sin(t / 10000));
      rg = c.createRadialGradient(a2x, a2y, 0, a2x, a2y, W * .8);
      rg.addColorStop(0, 'rgba(141,181,255,.07)'); rg.addColorStop(1, 'rgba(141,181,255,0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      const sy = scrollY;
      for (const s of stars) {
        const depth = [.12, .3, .6][s.z];
        s.y -= dt * .0016 * (s.z + 1);  // slow forward drift
        if (s.y < -20) s.y += H * 1.6;
        let y = (s.y - sy * depth) % (H * 1.6); if (y < -10) y += H * 1.6;
        if (y > H + 10) continue;
        const x = s.x + px * depth * 14; y += py * depth * 10;
        const tw = .55 + .45 * Math.sin(t / 1000 * s.sp + s.ph);
        const a = [.35, .55, .85][s.z] * tw;
        if (s.brand) {
          c.fillStyle = `rgba(141,181,255,${a * .25})`; c.beginPath(); c.arc(x, y, s.r * 3.2, 0, 6.28); c.fill();
          c.fillStyle = `rgba(217,227,242,${a})`; starPath(c, x, y, s.r * 2.6);
        } else { c.fillStyle = `rgba(217,227,242,${a})`; c.beginPath(); c.arc(x, y, s.r, 0, 6.28); c.fill(); }
      }
      // rare shooting star, top edges only
      nextShoot -= dt;
      if (!shoot && nextShoot < 0) { const left = Math.random() < .5; shoot = { x: left ? -20 : W + 20, y: H * (.04 + Math.random() * .18), vx: (left ? 1 : -1) * (.55 + Math.random() * .25), vy: .16, life: 0 }; nextShoot = 9000 + Math.random() * 9000; }
      if (shoot) {
        shoot.life += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
        const L = 90, k = Math.hypot(shoot.vx, shoot.vy), ex = shoot.x - shoot.vx / k * L, ey = shoot.y - shoot.vy / k * L;
        const lg = c.createLinearGradient(shoot.x, shoot.y, ex, ey); lg.addColorStop(0, 'rgba(233,238,246,.9)'); lg.addColorStop(1, 'rgba(141,181,255,0)');
        c.strokeStyle = lg; c.lineWidth = 1.2; c.beginPath(); c.moveTo(shoot.x, shoot.y); c.lineTo(ex, ey); c.stroke();
        if (shoot.life > 1400) shoot = null;
      }
      // dark corners keep the edges deep
      const v = c.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .35, W / 2, H * .45, Math.max(W, H) * .85);
      v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
      c.fillStyle = v; c.fillRect(0, 0, W, H);
      if (!reduce()) raf = requestAnimationFrame(draw);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) raf = requestAnimationFrame(draw); };
    size(); raf = requestAnimationFrame(draw);
    addEventListener('resize', size); addEventListener('deviceorientation', onTilt); addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', vis);
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('deviceorientation', onTilt); removeEventListener('pointermove', onMove); document.removeEventListener('visibilitychange', vis); };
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
