/* DEPTH DEMO (not for posting): a visual test of space and dimension for the client. Music only, 24 s.
 * One wide, open stage that recedes far into the night: a path of silver coin stacks growing as they go back (compounding),
 * a glass monolith in its own light far behind them, distant pillars in the haze on the horizon, and plinths close to the lens
 * that sweep past out of focus. One key light from the upper left casts real shadows across the glossy floor; everything
 * reflects in it. The camera opens wide and high, cranes down and glides in low through the stacks (strong parallax between
 * the layers), rises and pulls back, then reveals the whole field. Our light travels the path and lights each stack. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, useReelFonts} from '../reel/kit';

export const DEPTH_SECONDS = 24;
type Cam = {x: number; y: number; z: number};
type G = CanvasRenderingContext2D;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const hsh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------------------------------------------------------------- camera: monotone cubic through keys, organic float */
const KEYS: [number, number, number, number][] = [
  [0, -400, -1050, -2600],    // wide and high: the whole field
  [5.0, -100, -520, -900],   // crane down, dolly in
  [9.5, 700, -330, 1500],      // low, gliding in among the stacks
  [13.5, 1700, -420, 3600],   // tracking past them (near stacks sweep by)
  [17.5, 2300, -1000, 2200],   // rise and pull back
  [24, 1500, -1500, -1600],    // the reveal
];
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length, d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  return (x: number) => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], u = (x - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
  };
};
const KT = KEYS.map((k) => k[0]);
const CXf = monotone(KT, KEYS.map((k) => k[1])), CYf = monotone(KT, KEYS.map((k) => k[2])), CZf = monotone(KT, KEYS.map((k) => k[3]));
const cam = (t: number): Cam => ({x: CXf(t) + Math.sin(t * 0.41) * 18, y: CYf(t) + Math.cos(t * 0.33) * 10, z: CZf(t) + Math.sin(t * 0.27) * 20});

/* ---------------------------------------------------------------- projection (horizon raised for an open view) */
const F = 1000, HZ = 760;
const P = (c: Cam, X: number, Y: number, Z: number) => { const dz = Z - c.z; const S = F / dz; return {x: 540 + (X - c.x) * S, y: HZ + (Y - c.y) * S, S, dz}; };
const FOG = (dz: number) => ss(1500, 16000, dz); // 0 near, 1 lost in the haze

/* ---------------------------------------------------------------- the world */
const STACKS = Array.from({length: 12}, (_, i) => ({x: -300 + i * 230 + (i % 2 ? 110 : -60), z: 500 + i * 820, n: Math.round(3 * Math.pow(1.26, i)), r: 170}));
const COIN = 36;
const MONO = {x: 3300, z: 11200, w: 700, d: 700, h: 3400};
const FAR = Array.from({length: 9}, (_, i) => ({x: -4200 + i * 1500 + (hsh(i) - 0.5) * 600, z: 14000 + hsh(i + 9) * 5000, w: 260 + hsh(i + 3) * 300, h: 1200 + hsh(i + 5) * 2600}));
const NEAR = [{x: -900, z: -1300, w: 340, h: 2600}, {x: 1100, z: -500, w: 260, h: 2600}, {x: -500, z: 1500, w: 300, h: 2600}, {x: 2500, z: 2600, w: 320, h: 2600}, {x: 900, z: 4200, w: 260, h: 2600}];
const LIGHT_SH = {dx: 0.55, dz: 0.95}; // shadow direction per unit of height (key light upper left, in front)
// the light's path along the stack tops, and when it reaches each stack
const LT0 = 2.2, LT1 = 19.5;
const lightIdx = (t: number) => clamp((t - LT0) / (LT1 - LT0)) * (STACKS.length - 1);

const mixC = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const BG = [9, 11, 16];

/** coin stack: a cylinder in true perspective, lit from the upper left */
const stack = (g: G, c: Cam, s: typeof STACKS[0], lit: number, refl: boolean) => {
  const h = s.n * COIN;
  const b = P(c, s.x, 0, s.z), tp = P(c, s.x, refl ? h : -h, s.z);
  if (b.dz < 60) return;
  const rx = s.r * b.S, fog = FOG(b.dz);
  const ryB = rx * Math.abs(0 - c.y) / b.dz, ryT = rx * Math.abs((refl ? h : -h) - c.y) / b.dz;
  const body = g.createLinearGradient(b.x - rx, 0, b.x + rx, 0);
  const hi = mixC([236, 242, 250], BG, fog * 0.85), mid = mixC([140, 151, 171], BG, fog * 0.85), lo = mixC([42, 52, 72], BG, fog * 0.9);
  body.addColorStop(0, rgba(hi, 1)); body.addColorStop(0.35, rgba(mid, 1)); body.addColorStop(1, rgba(lo, 1));
  g.fillStyle = body;
  if (refl) {
    // mirrored body under the floor: from the base line down to the mirrored top, fading away
    g.fillRect(b.x - rx, b.y, rx * 2, tp.y - b.y);
    g.beginPath(); g.ellipse(tp.x, tp.y, rx, Math.max(ryT, 0.5), 0, 0, Math.PI * 2); g.fill();
    return;
  }
  g.beginPath(); g.moveTo(b.x - rx, b.y); g.lineTo(tp.x - rx, tp.y); g.lineTo(tp.x + rx, tp.y); g.lineTo(b.x + rx, b.y);
  g.ellipse(b.x, b.y, rx, ryB, 0, 0, Math.PI); g.closePath(); g.fill();
  // coin edges
  g.strokeStyle = rgba(mixC([20, 26, 38], BG, fog), 0.55); g.lineWidth = Math.max(0.6, 1.4 * b.S);
  for (let k = 1; k < s.n; k++) {
    const yy = b.y + (tp.y - b.y) * (k / s.n), ry = ryB + (ryT - ryB) * (k / s.n);
    g.beginPath(); g.ellipse(b.x, yy, rx, ry, 0, 0, Math.PI); g.stroke();
  }
  // top face
  const top = g.createLinearGradient(tp.x - rx, tp.y - ryT, tp.x + rx, tp.y + ryT);
  top.addColorStop(0, rgba(mixC([250, 252, 255], BG, fog * 0.8), 1)); top.addColorStop(1, rgba(mixC([150, 162, 184], BG, fog * 0.8), 1));
  g.fillStyle = top; g.beginPath(); g.ellipse(tp.x, tp.y, rx, Math.max(ryT, 0.5), 0, 0, Math.PI * 2); g.fill();
  if (lit > 0.01 && !refl) {
    g.save(); g.globalCompositeOperation = 'lighter';
    const gl = g.createRadialGradient(tp.x, tp.y, 0, tp.x, tp.y, rx * 2.6);
    gl.addColorStop(0, `rgba(141,181,255,${0.55 * lit})`); gl.addColorStop(1, 'rgba(57,125,255,0)');
    g.fillStyle = gl; g.fillRect(tp.x - rx * 3, tp.y - rx * 3, rx * 6, rx * 6);
    g.strokeStyle = `rgba(141,181,255,${0.9 * lit})`; g.lineWidth = Math.max(1, 2.5 * b.S);
    g.beginPath(); g.ellipse(tp.x, tp.y, rx, Math.max(ryT, 0.5), 0, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
};

/** a box in true perspective (plinth, monolith, far pillar): visible faces only */
const box = (g: G, c: Cam, x: number, z: number, w: number, d: number, h: number, col: {front: number[]; side: number[]; top: number[]}, glow: number, refl: boolean) => {
  const sy = refl ? 1 : -1;
  const q = (X: number, Y: number, Z: number) => P(c, X, Y * sy, Z);
  const f0 = q(x, 0, z), f1 = q(x + w, 0, z), f2 = q(x + w, h, z), f3 = q(x, h, z);
  if (f0.dz < 60) return;
  const fog = FOG(f0.dz);
  const tint = (cl: number[]) => rgba(mixC(cl, BG, fog), 1);
  const poly = (pts: {x: number; y: number}[], fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p2, i) => (i ? g.lineTo(p2.x, p2.y) : g.moveTo(p2.x, p2.y))); g.closePath(); g.fill(); };
  if (c.x < x) { const b0 = q(x, 0, z + d), b3 = q(x, h, z + d); poly([f0, b0, b3, f3], tint(col.side)); }
  if (c.x > x + w) { const b1 = q(x + w, 0, z + d), b2 = q(x + w, h, z + d); poly([f1, b1, b2, f2], tint(col.side)); }
  if (!refl && c.y < -h) { const b2 = q(x + w, h, z + d), b3 = q(x, h, z + d); poly([f3, f2, b2, b3], tint(col.top)); }
  const fr = g.createLinearGradient(f0.x, f3.y, f1.x, f0.y);
  fr.addColorStop(0, tint(col.front.map((v) => Math.min(255, v + 30)))); fr.addColorStop(1, tint(col.front));
  poly([f0, f1, f2, f3], fr);
  if (glow > 0 && !refl) {
    g.save(); g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(141,181,255,${0.6 * glow * (1 - fog)})`; g.lineWidth = Math.max(1, 3 * f0.S);
    g.beginPath(); g.moveTo(f3.x, f3.y); g.lineTo(f2.x, f2.y); g.stroke();
    g.restore();
  }
};

/** shadow on the floor, cast away from the key light */
const shadow = (g: G, c: Cam, x: number, z: number, w: number, h: number, a: number) => {
  const p0 = P(c, x - w / 2, 0, z), p1 = P(c, x + w / 2, 0, z), p2 = P(c, x + w / 2 + h * LIGHT_SH.dx, 0, z + h * LIGHT_SH.dz), p3 = P(c, x - w / 2 + h * LIGHT_SH.dx * 0.7, 0, z + h * LIGHT_SH.dz);
  if (p0.dz < 60) return;
  g.save(); g.filter = `blur(${Math.max(2, 14 * p0.S)}px)`;
  g.fillStyle = `rgba(0,0,0,${a * (1 - FOG(p0.dz))})`;
  g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.lineTo(p3.x, p3.y); g.closePath(); g.fill();
  g.restore();
};

/** a pool of light on the floor */
const pool = (g: G, c: Cam, x: number, z: number, r: number, a: number, col = '141,181,255') => {
  const p0 = P(c, x, 0, z); if (p0.dz < 60) return;
  const rx = r * p0.S, ry = rx * Math.abs(c.y) / p0.dz;
  g.save(); g.globalCompositeOperation = 'lighter'; g.translate(p0.x, p0.y); g.scale(1, Math.max(ry / rx, 0.02));
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
};

/** spotlight cone from far above down onto a point */
const cone = (g: G, c: Cam, x: number, z: number, r: number, a: number) => {
  const top = P(c, x - 120, -5200, z + 200), b0 = P(c, x - r, 0, z), b1 = P(c, x + r, 0, z);
  if (b0.dz < 60) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(0, top.y, 0, b0.y); gr.addColorStop(0, 'rgba(217,227,242,0)'); gr.addColorStop(1, `rgba(217,227,242,${a})`);
  g.fillStyle = gr; g.filter = 'blur(10px)';
  g.beginPath(); g.moveTo(top.x - 10, top.y); g.lineTo(top.x + 30, top.y); g.lineTo(b1.x, b1.y); g.lineTo(b0.x, b0.y); g.closePath(); g.fill();
  g.restore();
};

const drawScene = (g: G, t: number, c: Cam) => {
  g.clearRect(0, 0, 1080, 1920);
  // floor: dark glossy stage receding to the horizon
  g.save(); g.beginPath(); g.rect(0, HZ, 1080, 1920 - HZ); g.clip();
  const flr = g.createLinearGradient(0, HZ, 0, 1920); flr.addColorStop(0, '#090B10'); flr.addColorStop(1, '#0E121A');
  g.fillStyle = flr; g.fillRect(0, HZ, 1080, 1920 - HZ);
  // key light falling across the stage from the upper left
  pool(g, c, 1200, 5200, 5200, 0.11, '217,227,242');
  pool(g, c, 700, 2600, 2600, 0.08, '141,181,255');
  // reflections in the glossy floor
  g.globalAlpha = 0.3;
  for (const f of FAR) box(g, c, f.x, f.z, f.w, f.w, f.h, {front: [30, 38, 54], side: [18, 23, 33], top: [40, 50, 70]}, 0, true);
  box(g, c, MONO.x, MONO.z, MONO.w, MONO.d, MONO.h, {front: [120, 140, 175], side: [70, 85, 110], top: [200, 210, 230]}, 1, true);
  for (const s of [...STACKS].sort((a, b) => b.z - a.z)) stack(g, c, s, 0, true);
  g.globalAlpha = 1;
  const gloss = g.createLinearGradient(0, HZ, 0, 1920); gloss.addColorStop(0, 'rgba(9,11,16,0.55)'); gloss.addColorStop(1, 'rgba(9,11,16,0.2)');
  g.fillStyle = gloss; g.fillRect(0, HZ, 1080, 1920 - HZ);
  // floor joints, receding: a cue of scale and distance
  g.strokeStyle = 'rgba(201,209,222,0.05)'; g.lineWidth = 1;
  for (let k = -12; k <= 14; k++) { const a = P(c, k * 600, 0, Math.max(c.z + 80, -4000)), b = P(c, k * 600, 0, 22000); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  for (let z = 0; z < 22000; z += 700) { const zz = z + Math.floor(c.z / 700) * 0; const a = P(c, -9000, 0, zz), b = P(c, 9000, 0, zz); if (a.dz < 80) continue; g.globalAlpha = 1 - FOG(a.dz); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  g.globalAlpha = 1;
  g.restore();
  // horizon haze line
  const hz = g.createLinearGradient(0, HZ - 120, 0, HZ + 60); hz.addColorStop(0, 'rgba(141,181,255,0)'); hz.addColorStop(0.7, 'rgba(141,181,255,0.07)'); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(0, HZ - 120, 1080, 180);
  // background: far pillars in the haze
  for (const f of [...FAR].sort((a, b) => b.z - a.z)) box(g, c, f.x, f.z, f.w, f.w, f.h, {front: [30, 38, 54], side: [18, 23, 33], top: [40, 50, 70]}, 0, false);
  // midground: the monolith in its own light
  cone(g, c, MONO.x + MONO.w / 2, MONO.z + MONO.d / 2, 700, 0.10);
  pool(g, c, MONO.x + MONO.w / 2, MONO.z + MONO.d / 2, 1100, 0.22, '217,227,242');
  shadow(g, c, MONO.x + MONO.w / 2, MONO.z + MONO.d, MONO.w, MONO.h, 0.8);
  box(g, c, MONO.x, MONO.z, MONO.w, MONO.d, MONO.h, {front: [120, 140, 175], side: [70, 85, 110], top: [200, 210, 230]}, 1, false);
  // the stack path: shadows and pools first, then the stacks far to near
  const li = lightIdx(t);
  for (const s of STACKS) { pool(g, c, s.x, s.z, 380, 0.07); shadow(g, c, s.x, s.z, s.r * 2, s.n * COIN, 0.75); }
  STACKS.map((s, i) => ({s, i})).sort((a, b) => b.s.z - a.s.z).forEach(({s, i}) => stack(g, c, s, clamp(1 - Math.abs(li - i) * 0.9) * 0.9 + (li > i ? 0.25 : 0), false));
};

/** foreground: plinths close to the lens, out of focus, sweeping past */
const foreground = (g: G, c: Cam) => {
  for (const n of NEAR) {
    const b = P(c, n.x, 0, n.z); if (b.dz < 80 || b.dz > 3200) continue;
    const tp = P(c, n.x, -n.h, n.z), w = n.w * b.S;
    if (b.x + w < -300 || b.x - w > 1380) continue;
    g.save(); g.filter = `blur(${clamp(26 - b.dz / 70, 8, 26)}px)`;
    const gr = g.createLinearGradient(b.x - w / 2, 0, b.x + w / 2, 0);
    gr.addColorStop(0, 'rgba(70,86,112,0.95)'); gr.addColorStop(0.3, 'rgba(23,29,41,0.97)'); gr.addColorStop(1, 'rgba(6,8,12,0.98)');
    g.fillStyle = gr; g.fillRect(b.x - w / 2, tp.y, w, b.y - tp.y);
    g.fillStyle = 'rgba(141,181,255,0.25)'; g.fillRect(b.x - w / 2, tp.y, Math.max(2, 5 * b.S), b.y - tp.y);
    g.fillStyle = 'rgba(217,227,242,0.35)'; g.fillRect(b.x - w / 2, tp.y, w, Math.max(2, 6 * b.S));
    // its reflection in the floor
    const rg = g.createLinearGradient(0, b.y, 0, b.y + (b.y - tp.y) * 0.5); rg.addColorStop(0, 'rgba(40,50,70,0.55)'); rg.addColorStop(1, 'rgba(40,50,70,0)');
    g.fillStyle = rg; g.fillRect(b.x - w / 2, b.y, w, (b.y - tp.y) * 0.5);
    g.restore();
  }
  // soft motes drifting between the layers
  for (let i = 0; i < 26; i++) {
    const X = -1500 + hsh(i) * 5000, Y = -200 - hsh(i + 40) * 1600, Z = -200 + hsh(i + 80) * 4200;
    const q = P(c, X, Y, Z); if (q.dz < 120 || q.dz > 5000) continue;
    const r = (14 + hsh(i + 5) * 20) * q.S;
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 3); gr.addColorStop(0, `rgba(141,181,255,${0.22 * (1 - FOG(q.dz))})`); gr.addColorStop(1, 'rgba(141,181,255,0)');
    g.fillStyle = gr; g.fillRect(q.x - r * 3, q.y - r * 3, r * 6, r * 6); g.restore();
  }
};

const World: React.FC<{t: number}> = ({t}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const bufs = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const mk = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    return {smp: mk(1080, 1920), acc: mk(1080, 1920), bl: mk(270, 480)};
  }, []);
  useLayoutEffect(() => {
    const out = ref.current; if (!out || !bufs) return;
    const o = out.getContext('2d')!, s = bufs.smp.getContext('2d')!, a = bufs.acc.getContext('2d')!;
    // motion blur: sub-frame samples across the shutter when the camera moves fast
    const c0 = cam(t), c1 = cam(t + 1 / 60), sp = Math.hypot(c1.x - c0.x, c1.y - c0.y, c1.z - c0.z);
    const n = clamp(Math.round(sp / 6), 1, 6);
    a.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < n; i++) {
      const ti = n === 1 ? t : t + (1 / 60) * (i / (n - 1) - 0.5);
      drawScene(s, ti, cam(ti));
      a.globalAlpha = 1 / n; a.globalCompositeOperation = n === 1 ? 'source-over' : 'lighter'; a.drawImage(bufs.smp, 0, 0);
    }
    a.globalAlpha = 1; a.globalCompositeOperation = 'source-over';
    o.clearRect(0, 0, 1080, 1920); o.drawImage(bufs.acc, 0, 0);
    // soft bloom
    const b = bufs.bl.getContext('2d')!; b.clearRect(0, 0, 270, 480); b.filter = 'blur(4px)'; b.drawImage(bufs.acc, 0, 0, 270, 480); b.filter = 'none';
    o.globalCompositeOperation = 'lighter'; o.globalAlpha = 0.28; o.drawImage(bufs.bl, 0, 0, 1080, 1920); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    foreground(o, cam(t));
    // dark corners
    const v = o.createRadialGradient(540, 900, 600, 540, 900, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)');
    o.fillStyle = v; o.fillRect(0, 0, 1080, 1920);
    const fade = ss(0, 0.8, t) * (1 - ss(DEPTH_SECONDS - 1.0, DEPTH_SECONDS, t));
    if (fade < 1) { o.fillStyle = `rgba(9,11,16,${1 - fade})`; o.fillRect(0, 0, 1080, 1920); }
  }, [t, bufs]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}} />;
};

export const DepthDemo: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  useReelFonts();
  const c = cam(t);
  // our light rides along the stack tops
  const li = lightIdx(t), i0 = Math.floor(li), i1 = Math.min(STACKS.length - 1, i0 + 1), u = li - i0;
  const at = (k: number) => { const A0 = STACKS[k]; return {x: A0.x, y: -A0.n * COIN - 90, z: A0.z}; };
  const p0 = at(i0), p1 = at(i1), hop = Math.sin(u * Math.PI) * 140;
  const LX = p0.x + (p1.x - p0.x) * u, LY = p0.y + (p1.y - p0.y) * u - hop, LZ = p0.z + (p1.z - p0.z) * u;
  const L = P(c, LX, LY, LZ);
  const la = ss(LT0 - 0.6, LT0, t) * (1 - ss(LT1 + 1.5, LT1 + 2.5, t)) * (L.dz > 100 ? 1 : 0);
  const trail = Array.from({length: 8}, (_, k) => {
    const tt = t - k * 0.04, l2 = lightIdx(tt), j0 = Math.floor(l2), j1 = Math.min(STACKS.length - 1, j0 + 1), v = l2 - j0, q0 = at(j0), q1 = at(j1), cc = cam(tt);
    const pp = P(cc, q0.x + (q1.x - q0.x) * v, q0.y + (q1.y - q0.y) * v - Math.sin(v * Math.PI) * 140, q0.z + (q1.z - q0.z) * v); return {x: pp.x, y: pp.y};
  });
  const skyCam = (tt: number) => { const k = cam(tt); return {x: k.x * 0.05, y: k.y * 0.05, z: (k.z + 1500) * -0.00012}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={t} cam={skyCam} />
      <World t={t} />
      {la > 0.01 && <LightSprite x={L.x} y={L.y} a={la} s={clamp(L.S * 1.3, 0.25, 1.1)} trail={trail} id="depth" />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
