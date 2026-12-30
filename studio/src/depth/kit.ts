/* DEPTH KIT (client, 9 Dec 2026: "depth, layering & visual composition"). Flat 2D shapes, arranged in depth: the
 * videos stay graphic motion design (no 3D models or 3D sets) but stop looking like a sheet of paper.
 *   - stage(): a glossy floor that recedes in perspective behind (and in front of) the floor line
 *   - spotP(): the stage spotlight with a pool that lies flat on that floor (perspective-correct ellipse)
 *   - cast() / floatShadow(): soft shadows from one directional key light (upper left, in front), so they fall back
 *     and to the right; a floating object's shadow moves away from it the higher it floats
 *   - bokeh(): out-of-focus motes between the lens and the scene: the strongest parallax in the frame
 *   - haze(): atmospheric perspective: far planes lose contrast toward the night
 *   - blurInto(): depth of field for a far layer (downsample + blur + upsample)
 * Same camera model as the Cryothum-style compositions: F = 1000, world y negative is up, the floor is y = 0. */
import * as D from '../looking2/draw';

const {clamp, mix, hsh} = D;
type G = D.G;
export type Cam = {x: number; y: number; z: number; r: number; px?: number; py?: number};
export const F = 1000;
const TAU = Math.PI * 2;
const ss = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };

export const proj = (c: Cam, X: number, Y: number, Z: number) => {
  const S = F / Math.max(1, Z - c.z), x = (X - c.x) * S, y = (Y - c.y) * S, cr = Math.cos(c.r), sr = Math.sin(c.r);
  return {x: 540 + (c.px ?? 0) + x * cr - y * sr, y: 960 + (c.py ?? 0) + x * sr + y * cr, S};
};
const scrT = (g: G) => g.setTransform(1, 0, 0, 1, 0, 0);

/** the key light: shadows fall this far back (dz) and right (dx) per unit of height */
export const KEY = {dx: 0.42, dz: 0.9};

/** a glossy stage floor that recedes in perspective: darker and denser near the floor line, fading to the horizon.
 * Translucent, so the banner stars still show through it. */
export const stage = (g: G, c: Cam, x0: number, x1: number, a: number, zNear = -420, zFar = 3800) => {
  if (a <= 0.003) return;
  const zn = Math.max(zNear, c.z + 90);
  const n0 = proj(c, x0, 0, zn), n1 = proj(c, x1, 0, zn), m0 = proj(c, x0, 0, 0), f0 = proj(c, x0, 0, zFar), f1 = proj(c, x1, 0, zFar);
  g.save(); scrT(g);
  const span = Math.max(1, n0.y - f0.y), k0 = clamp((n0.y - m0.y) / span);
  const gr = g.createLinearGradient(0, n0.y, 0, f0.y);
  gr.addColorStop(0, 'rgba(23,29,41,0)');
  gr.addColorStop(clamp(k0 * 0.55), `rgba(20,25,36,${0.22 * a})`);
  gr.addColorStop(k0, `rgba(23,29,41,${0.5 * a})`);
  gr.addColorStop(clamp(k0 + (1 - k0) * 0.45), `rgba(15,19,28,${0.3 * a})`);
  gr.addColorStop(1, 'rgba(11,14,20,0)');
  g.beginPath(); g.moveTo(n0.x, n0.y); g.lineTo(n1.x, n1.y); g.lineTo(f1.x, f1.y); g.lineTo(f0.x, f0.y); g.closePath();
  g.fillStyle = gr; g.fill();
  // where the floor fades into the night: a thin cool haze on the horizon
  const hy = f0.y, hz = g.createLinearGradient(0, hy - 70, 0, hy + 110);
  hz.addColorStop(0, 'rgba(141,181,255,0)'); hz.addColorStop(0.45, `rgba(141,181,255,${0.05 * a})`); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(0, hy - 70, 1080, 180);
  g.restore();
};

/** an ellipse lying flat on the floor at (x, z), radius r in world units, filled by `paint(rx)` in local space */
const onFloor = (g: G, c: Cam, x: number, z: number, r: number, paint: (rx: number) => void) => {
  if (z - c.z < 90) return;
  const p0 = proj(c, x, 0, z), pn = proj(c, x, 0, Math.max(c.z + 80, z - r)), pf = proj(c, x, 0, z + r);
  const rx = r * p0.S, ry = Math.max(0.5, (pn.y - pf.y) / 2), cy = (pn.y + pf.y) / 2;
  g.save(); scrT(g); g.translate(p0.x, cy); g.rotate(c.r); g.scale(1, ry / rx); paint(rx); g.restore();
};

/** a pool of light on the floor */
export const pool = (g: G, c: Cam, x: number, z: number, r: number, a: number, rgb = '200,216,245') => {
  if (a <= 0.003) return;
  onFloor(g, c, x, z, r, (rx) => {
    const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    rg.addColorStop(0, `rgba(${rgb},${0.34 * a})`); rg.addColorStop(0.5, `rgba(${rgb},${0.13 * a})`); rg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill();
    g.globalCompositeOperation = prev;
  });
};

/** a thin ring of light lying flat on the floor (a soft ripple), radius r in world units */
export const ring = (g: G, c: Cam, x: number, z: number, r: number, a: number, w = 5) => {
  if (a <= 0.003 || r <= 1) return;
  onFloor(g, c, x, z, r, (rx) => {
    const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(141,181,255,${0.5 * a})`; g.lineWidth = w * 3; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.stroke();
    g.strokeStyle = `rgba(220,232,255,${0.8 * a})`; g.lineWidth = w; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.stroke();
    g.globalCompositeOperation = prev;
  });
};

/** the stage spotlight: a soft cone from (sx, sy, sz) down to a pool lying flat on the floor at (px, pz) */
export const spotP = (g: G, c: Cam, t: number, sx: number, sy: number, sz: number, px: number, pz: number, pw: number, a: number, seed = 0) => {
  if (a <= 0.003 || pz - c.z < 90) return;
  const s = proj(c, sx, sy, sz), q = proj(c, px, 0, pz), tw = 30 * s.S, w = pw * q.S;
  g.save(); scrT(g);
  const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const f = 1 - k * 0.28, al = a * [0.07, 0.07, 0.09][k];
    const lg = g.createLinearGradient(s.x, s.y, q.x, q.y); lg.addColorStop(0, `rgba(200,216,245,${al * 0.2})`); lg.addColorStop(0.7, `rgba(200,216,245,${al * 0.75})`); lg.addColorStop(0.92, `rgba(215,228,250,${al * 0.8})`); lg.addColorStop(1, `rgba(215,228,250,${al * 0.35})`);
    g.fillStyle = lg; g.beginPath(); g.moveTo(s.x - tw * f, s.y); g.lineTo(s.x + tw * f, s.y); g.lineTo(q.x + w * f, q.y); g.lineTo(q.x - w * f, q.y); g.closePath(); g.fill();
  }
  for (let i = 0; i < 22; i++) { // dust in the beam
    const u = (hsh(i * 1.3 + seed) + t * (0.02 + 0.03 * hsh(i * 2.1 + seed))) % 1, v = hsh(i * 4.7 + seed) * 2 - 1;
    const yy = mix(s.y, q.y, 0.15 + 0.8 * u), half = mix(tw, w, (yy - s.y) / (q.y - s.y || 1));
    const xx = mix(s.x, q.x, (yy - s.y) / (q.y - s.y || 1)) + v * half * 0.8 + Math.sin(t * 0.7 + i) * 4;
    g.fillStyle = `rgba(230,238,255,${a * 0.5 * Math.sin(Math.PI * u) * (0.4 + 0.6 * hsh(i * 9 + seed))})`; g.beginPath(); g.arc(xx, yy, 1 + hsh(i * 11 + seed) * 1.6, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = prev; g.restore();
  pool(g, c, px, pz, pw * 0.95, a * 0.62);
};

/** the soft shadow a standing object (base width w, height h) casts on the floor from the key light */
export const cast = (g: G, c: Cam, x: number, z: number, w: number, h: number, a: number) => {
  if (a <= 0.003 || z - c.z < 90) return;
  const L = h, hw = w / 2;
  const P = [[x - hw, z], [x + hw, z], [x + hw * 0.7 + L * KEY.dx, z + L * KEY.dz], [x - hw * 0.7 + L * KEY.dx, z + L * KEY.dz]].map(([X, Z]) => proj(c, X, 0, Z));
  const b = proj(c, x, 0, z), tip = proj(c, x + L * KEY.dx, 0, z + L * KEY.dz);
  g.save(); scrT(g);
  g.filter = `blur(${Math.max(2, 10 * b.S).toFixed(1)}px)`;
  const gr = g.createLinearGradient(b.x, b.y, tip.x, tip.y);
  gr.addColorStop(0, `rgba(2,3,6,${0.6 * a})`); gr.addColorStop(0.6, `rgba(2,3,6,${0.22 * a})`); gr.addColorStop(1, 'rgba(2,3,6,0)');
  g.fillStyle = gr; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); g.fill();
  g.restore();
};

/** the shadow under something floating at height -y: it drifts back/right and softens as the object rises */
export const floatShadow = (g: G, c: Cam, x: number, y: number, z: number, w: number, a: number) => {
  const hgt = Math.max(0, -y), k = clamp(1 - hgt / 1700);
  if (a * k <= 0.003) return;
  const sx = x + hgt * KEY.dx * 0.55, sz = z + hgt * KEY.dz * 0.55, r = w * 0.55 + hgt * 0.1;
  onFloor(g, c, sx, sz, r, (rx) => {
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    rg.addColorStop(0, `rgba(2,3,6,${0.42 * a * k})`); rg.addColorStop(0.6, `rgba(2,3,6,${0.14 * a * k})`); rg.addColorStop(1, 'rgba(2,3,6,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill();
  });
};

/** atmospheric perspective: how much a plane at depth z keeps of its light (1 at the floor line, less far back) */
export const haze = (z: number) => 1 - 0.38 * ss(-200, 1200, z);

/** soft out-of-focus motes between the lens and the scene (absolute depths, so dollies and pans both reveal them) */
export const bokeh = (g: G, c: Cam, t: number, xMin: number, xMax: number, a: number, seed = 1) => {
  if (a <= 0.003) return;
  const N = Math.ceil((xMax - xMin) / 115);
  g.save(); scrT(g);
  const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) {
    const h = (k: number) => hsh(i * 13.7 + seed * 101.3 + k * 7.1);
    const Z = -760 + 420 * h(1);
    const d = Z - c.z; if (d < 110) continue;
    const X = xMin + (xMax - xMin) * h(2) + Math.sin(t * 0.13 + i) * 36;
    const Y = -1350 + 1650 * h(3) + Math.cos(t * 0.11 + i * 1.7) * 28 - t * 5 * (h(4) - 0.3);
    const p = proj(c, X, Y, Z), R = (16 + 42 * h(5)) * p.S;
    if (p.x < -R || p.x > 1080 + R || p.y < -R || p.y > 1920 + R) continue;
    const al = a * (0.045 + 0.065 * h(6)) * ss(110, 240, d) * (1 - ss(720, 1050, d));
    if (al <= 0.002) continue;
    const warm = h(7) > 0.7;
    const rgb = warm ? '233,238,246' : '141,181,255';
    const rg = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
    rg.addColorStop(0, `rgba(${rgb},${al})`); rg.addColorStop(0.62, `rgba(${rgb},${al * 0.75})`); rg.addColorStop(0.85, `rgba(${rgb},${al * 0.3})`); rg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = rg; g.beginPath(); g.arc(p.x, p.y, R, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = prev; g.restore();
};

/** fine dust hanging in the air at many depths between the objects: tiny, sharp-ish, parallaxing */
export const motes = (g: G, c: Cam, t: number, xMin: number, xMax: number, a: number, seed = 2) => {
  if (a <= 0.003) return;
  const N = Math.ceil((xMax - xMin) / 60);
  g.save(); scrT(g);
  for (let i = 0; i < N; i++) {
    const h = (k: number) => hsh(i * 9.3 + seed * 57.1 + k * 3.7);
    const Z = -250 + 2300 * h(1);
    const d = Z - c.z; if (d < 150) continue;
    const X = xMin + (xMax - xMin) * h(2) + Math.sin(t * 0.21 + i) * 18;
    const Y = -1500 + 1480 * h(3) - ((t * 9 * (0.3 + h(4))) % 300);
    const p = proj(c, X, Y, Z);
    if (p.x < 0 || p.x > 1080 || p.y < 0 || p.y > 1920) continue;
    const al = a * (0.18 + 0.3 * h(5)) * (0.6 + 0.4 * Math.sin(t * (1 + h(6)) + i)) * haze(Z);
    g.fillStyle = `rgba(217,227,242,${al})`; g.beginPath(); g.arc(p.x, p.y, Math.max(0.6, 2.2 * p.S), 0, TAU); g.fill();
  }
  g.restore();
};

/** depth of field: copy `src` into `dst` through a small blurred buffer (a far layer, out of focus) */
export const blurInto = (dst: G, src: HTMLCanvasElement, small: HTMLCanvasElement, px: number, alpha = 1) => {
  const s = small.getContext('2d')!;
  s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, small.width, small.height);
  s.filter = `blur(${px}px)`; s.drawImage(src, 0, 0, small.width, small.height); s.filter = 'none';
  dst.save(); dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = alpha; dst.imageSmoothingQuality = 'high';
  dst.drawImage(small, 0, 0, 1080, 1920); dst.restore();
};

/** a dark glass panel (far-layer architecture): translucent navy face, a soft top highlight, no outline */
export const glassPanel = (g: G, x: number, y: number, w: number, h: number, a: number, lit = 0) => {
  if (a <= 0.003) return;
  const r = Math.min(28, w * 0.08);
  const fg = g.createLinearGradient(0, y, 0, y + h);
  fg.addColorStop(0, `rgba(42,52,72,${0.55 * a})`); fg.addColorStop(1, `rgba(16,20,30,${0.4 * a})`);
  D.rrect(g, x - w / 2, y, w, h, r); g.fillStyle = fg; g.fill();
  const hg = g.createLinearGradient(0, y, 0, y + h * 0.22);
  hg.addColorStop(0, `rgba(201,209,222,${0.16 * a})`); hg.addColorStop(1, 'rgba(201,209,222,0)');
  D.rrect(g, x - w / 2 + 4, y + 3, w - 8, h * 0.22, r); g.fillStyle = hg; g.fill();
  if (lit > 0.003) {
    const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    D.glowDot(g, x, y + h * 0.45, Math.max(w, h) * 0.6, 0.08 * lit * a);
    g.globalCompositeOperation = prev;
  }
};
