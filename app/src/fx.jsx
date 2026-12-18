// Motion + atmosphere layer: living sky, count-up numbers, spark bursts, haptics, pointer light.
import { useEffect, useRef, useState } from 'preact/hooks';

const reduce = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const haptic = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

// ---------- the sky: a cinematic night sky rendered on canvas
// Stars are pre-rendered sprites (hot white core, coloured corona, soft halo, diffraction rays),
// tinted by real star temperatures. Behind them: a procedural nebula with dust lanes and a dense star band.
const TEMPS = [[155, 176, 255], [170, 191, 255], [202, 215, 255], [228, 234, 255], [248, 247, 255], [255, 244, 234], [255, 228, 196], [255, 210, 161]];
const TEMP_W = [6, 10, 18, 22, 20, 12, 7, 5];
function pickTemp(r) { let t = r() * TEMP_W.reduce((a, b) => a + b), i = 0; while ((t -= TEMP_W[i]) > 0) i++; return i; }

function sprite(px, [r, g, b], rays) {
  const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), m = px / 2;
  x.globalCompositeOperation = 'lighter';
  // wide halo (exponential falloff reads as real light, not a disc)
  let gr = x.createRadialGradient(m, m, 0, m, m, m);
  gr.addColorStop(0, `rgba(${r},${g},${b},.55)`); gr.addColorStop(.08, `rgba(${r},${g},${b},.28)`); gr.addColorStop(.22, `rgba(${r},${g},${b},.08)`); gr.addColorStop(.5, `rgba(${r},${g},${b},.02)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, px, px);
  if (rays) {
    // diffraction rays: the brand's four-point star, long and fine, plus faint diagonal secondaries
    const ray = (ang, len, w, a) => {
      x.save(); x.translate(m, m); x.rotate(ang);
      const lg = x.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(.42, `rgba(${r},${g},${b},${a * .35})`); lg.addColorStop(.5, `rgba(255,255,255,${a})`); lg.addColorStop(.58, `rgba(${r},${g},${b},${a * .35})`); lg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = lg; x.beginPath(); x.moveTo(-len, 0); x.quadraticCurveTo(0, -w, len, 0); x.quadraticCurveTo(0, w, -len, 0); x.fill(); x.restore();
    };
    ray(0, m * .98, px * .022, .9); ray(Math.PI / 2, m * .98, px * .022, .9);
    ray(Math.PI / 4, m * .42, px * .012, .28); ray(-Math.PI / 4, m * .42, px * .012, .28);
  }
  // coloured corona and white-hot core
  gr = x.createRadialGradient(m, m, 0, m, m, px * .09);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.95)'); gr.addColorStop(.6, `rgba(${r},${g},${b},.7)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.beginPath(); x.arc(m, m, px * .09, 0, 6.283); x.fill();
  return c;
}

// value noise + fbm for the nebula (rendered once, small, then scaled up smoothly)
function nebula(w, h, seed) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  const P = new Uint8Array(512); let s = seed; for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const hsh = (i, j) => P[P[i & 255] + (j & 255)] / 255, sm = t => t * t * (3 - 2 * t);
  const vn = (X, Y) => { const i = Math.floor(X), j = Math.floor(Y), fx = sm(X - i), fy = sm(Y - j);
    const a = hsh(i, j), b = hsh(i + 1, j), cc = hsh(i, j + 1), e = hsh(i + 1, j + 1); return a + (b - a) * fx + (cc - a) * fy + (a - b - cc + e) * fx * fy; };
  const fbm = (X, Y, o) => { let v = 0, a = .5, f = 1; for (let k = 0; k < o; k++) { v += a * vn(X * f, Y * f); f *= 2.03; a *= .5; } return v; };
  for (let y = 0; y < h; y++) for (let X = 0; X < w; X++) {
    const u = X / w, v = y / h;
    // diagonal band from top-right to lower-left, warped by noise so it never looks drawn
    const wx = fbm(u * 3, v * 3, 3) - .5, wy = fbm(u * 3 + 7, v * 3 + 3, 3) - .5;
    const band = Math.exp(-Math.pow((u + v * 1.6 - 1.32 + wx * .4) / .34, 2));
    const gas = Math.pow(fbm(u * 4 + wx * 1.6, v * 4 + wy * 1.6, 6), 2.2) * 2.4;
    const dust = Math.pow(Math.max(0, fbm(u * 7 + 11, v * 7 - 5, 5) - .42), 1.4) * 3.2;  // dark lanes
    const glow = Math.max(0, band * gas * 1.05 + gas * .2 - dust * band * 1.1);
    const hot = Math.pow(Math.max(0, fbm(u * 9 + 3, v * 9 + 9, 4) - .5), 2) * band * 3;   // bright knots
    const k = (y * w + X) * 4;
    // colour ramp: ink navy → deep indigo blue → Electric Blue → ice glow → white
    d[k] = Math.min(255, 6 + glow * 40 + hot * 190);
    d[k + 1] = Math.min(255, 9 + glow * 78 + hot * 215);
    d[k + 2] = Math.min(255, 18 + glow * 190 + hot * 255);
    d[k + 3] = 255;
  }
  x.putImageData(im, 0, 0); return c;
}

export function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, c = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, tx = 0, ty = 0, px = 0, py = 0, shoot = null, nextShoot = 5000, neb = null;
    const stars = [], rnd = (() => { let s = 20261218; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
    const SPR = { far: [], mid: [], hero: [] };
    TEMPS.forEach(t => { SPR.far.push(sprite(32, t, false)); SPR.mid.push(sprite(64, t, false)); SPR.hero.push(sprite(256, t, true)); });
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      if (!neb) neb = nebula(220, 440, 7);
      stars.length = 0;
      const area = W * H, n = Math.round(Math.min(520, area / 1500));
      for (let i = 0; i < n; i++) {
        const z = rnd() < .78 ? 0 : 1;
        // half of the faint stars crowd into the nebula band, like a real galactic plane
        let x = rnd(), y = rnd();
        if (z === 0 && rnd() < .5) { const t = rnd(); x = 1 - t + (rnd() - .5) * .3; y = (t * .62 + .1) * 1.6 / 1.6 + (rnd() - .5) * .25; }
        stars.push({ x: x * W, y: y * H * 1.5, z, t: pickTemp(rnd), s: z ? 10 + rnd() * 10 : 4 + rnd() * 5, ph: rnd() * 6.28, sp: .5 + rnd() * 2.2 });
      }
      // a handful of bright hero stars with rays, kept toward the edges and corners
      const heroes = Math.max(5, Math.round(W / 70));
      for (let i = 0; i < heroes; i++) {
        let x = rnd(); x = x < .5 ? x * .3 : 1 - (1 - x) * .3;
        stars.push({ x: x * W, y: rnd() * H * 1.5, z: 2, t: pickTemp(rnd), s: 46 + rnd() * 56, ph: rnd() * 6.28, sp: .3 + rnd() * .6 });
      }
    };
    const onTilt = e => { if (e.gamma != null) { tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 40) / 40)); } };
    const onMove = e => { tx = (e.clientX / W - .5) * 2; ty = (e.clientY / H - .5) * 2; };
    const draw = t => {
      const dt = Math.min(64, t - last || 16); last = t;
      px += (tx - px) * .04; py += (ty - py) * .04;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#05070C'; c.fillRect(0, 0, W, H);
      const sy = scrollY;
      // nebula: slow parallax, slight breathing
      const nh = H * 1.35, nw = W * 1.25, ny = -((sy * .05) % (nh * .3)) - H * .12 + py * 6, nx = -W * .12 + px * 8;
      c.globalAlpha = .9 + .1 * Math.sin(t / 7000); c.imageSmoothingQuality = 'high';
      c.drawImage(neb, nx, ny, nw, nh); c.globalAlpha = 1;
      // atmospheric light fields
      c.globalCompositeOperation = 'lighter';
      let rg = c.createRadialGradient(W * .86, H * .08, 0, W * .86, H * .08, W * .9);
      rg.addColorStop(0, 'rgba(57,125,255,.18)'); rg.addColorStop(.4, 'rgba(57,125,255,.05)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      rg = c.createRadialGradient(W * .1, H * .86, 0, W * .1, H * .86, W * .8);
      rg.addColorStop(0, 'rgba(141,181,255,.08)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
      // stars, additive so overlapping light blooms naturally
      for (const s of stars) {
        const depth = [.1, .25, .5][s.z];
        s.y -= dt * .0012 * (s.z + 1);
        if (s.y < -60) s.y += H * 1.5;
        let y = (s.y - sy * depth) % (H * 1.5); if (y < -60) y += H * 1.5;
        if (y > H + 60) continue;
        const x = s.x + px * depth * 16; y += py * depth * 12;
        // scintillation: brightness flickers faster for faint stars, slow breathing for heroes
        const tw = s.z === 2 ? .82 + .18 * Math.sin(t / 1000 * s.sp + s.ph) : .45 + .55 * Math.pow(Math.sin(t / 1000 * s.sp + s.ph) * .5 + .5, 1.6);
        const img = (s.z === 0 ? SPR.far : s.z === 1 ? SPR.mid : SPR.hero)[s.t], sz = s.s * (s.z === 2 ? .92 + .08 * tw : 1);
        c.globalAlpha = s.z === 0 ? .55 * tw : s.z === 1 ? .8 * tw : tw;
        c.drawImage(img, x - sz / 2, y - sz / 2, sz, sz);
      }
      c.globalAlpha = 1;
      // shooting star: a glowing head with a long cooling trail, top edges only
      nextShoot -= dt;
      if (!shoot && nextShoot < 0) { const left = Math.random() < .5; shoot = { x: left ? -30 : W + 30, y: H * (.03 + Math.random() * .16), vx: (left ? 1 : -1) * (.6 + Math.random() * .3), vy: .18 + Math.random() * .08, life: 0 }; nextShoot = 8000 + Math.random() * 9000; }
      if (shoot) {
        shoot.life += dt; shoot.x += shoot.vx * dt; shoot.y += shoot.vy * dt;
        const k = Math.hypot(shoot.vx, shoot.vy), L = 140, ex = shoot.x - shoot.vx / k * L, ey = shoot.y - shoot.vy / k * L, fade = Math.min(1, (1400 - shoot.life) / 400);
        const lg = c.createLinearGradient(shoot.x, shoot.y, ex, ey);
        lg.addColorStop(0, `rgba(255,255,255,${.95 * fade})`); lg.addColorStop(.15, `rgba(170,200,255,${.6 * fade})`); lg.addColorStop(1, 'rgba(57,125,255,0)');
        c.strokeStyle = lg; c.lineCap = 'round'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(shoot.x, shoot.y); c.lineTo(ex, ey); c.stroke();
        c.globalAlpha = fade; c.drawImage(SPR.mid[3], shoot.x - 14, shoot.y - 14, 28, 28); c.globalAlpha = 1;
        if (shoot.life > 1400) shoot = null;
      }
      // deep vignette keeps the edges rich and the centre readable
      c.globalCompositeOperation = 'source-over';
      const v = c.createRadialGradient(W / 2, H * .45, Math.min(W, H) * .3, W / 2, H * .45, Math.max(W, H) * .85);
      v.addColorStop(0, 'rgba(2,3,6,0)'); v.addColorStop(1, 'rgba(2,3,6,.6)');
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
