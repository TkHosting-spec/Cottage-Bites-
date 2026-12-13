/* AD: MILLIONAIRE HABITS OS, THE WHOLE STORE (Meta traffic ad, vertical). House standard: solid lit objects with the house glow on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * One connected story, each scene handing a light to the next: a phone feeding a tower of a hundred watched videos, and one more lands on
 * top; motivation, a candle that flares and gutters out, gives way to a system (gears that mesh and keep turning); one page written by the
 * light becomes the nine real guide pages; three paths of light carry them to where they lead (a bulb for how you think, a watch for how
 * you run your days, a house that builds and lights up for something of your own); plain steps, a real example playing, fluff blown away;
 * all nine pages gather into one, LEARN MORE. CTA matches the Meta button: "Click Learn More." */
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh} = D;
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); const alts = s.split('|'); let n = Number(nth || 1); const i = W[l].findIndex((w) => alts.includes(norm(w[0])) && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(5) + 0.95;
export const AD5_SECONDS = AT + SHUT.end;
export const T = {
  hundred: wd(0, 'hundred'), videos: wd(0, 'videos'), another: wd(0, 'another', 0.85),
  motivation: wd(1, 'motivation', 0.55), system: wd(1, 'system', 0.95),
  wrote: wd(2, 'wrote', 0.15), nine: wd(2, 'nine', 0.45), three: wd(2, 'three', 0.8), paths: wd(2, 'paths', 0.95),
  think: wd(3, 'think', 0.2), run: wd(3, 'run', 0.45), days: wd(3, 'days', 0.55), building: wd(3, 'building', 0.75), own: wd(3, 'own', 0.97),
  plain: wd(4, 'plain', 0.05), steps: wd(4, 'steps', 0.2), real: wd(4, 'real', 0.45), no: wd(4, 'no', 0.75), fluff: wd(4, 'fluff', 0.9),
  os: wd(5, 'os', 0.45), learn: wd(5, 'learn', 0.9),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const env = (t: number, a: number, b: number, e = 0.12) => sm(t, a, a + e) * (1 - sm(t, b - e, b));
const pulse = (t: number, at0: number, w: number) => Math.exp(-(((t - at0) / w) ** 2));
const spring = (t: number, at0: number, amp: number, f = 9, d = 5) => (t < at0 ? 0 : amp * Math.exp(-(t - at0) * d) * Math.sin((t - at0) * f));
const pop = (t: number, at0: number, d = 0.42) => p(t, at0, at0 + d, back);
/** a fall: 0 above, 1 landed */
const drop = (t: number, at0: number, d = 0.34) => { const u = clamp((t - at0) / d); return u < 1 ? u * u : 1; };


/* ---------------------------------------------------------------- camera: one continuous move (monotone cubic keys + organic float) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 4900, X4 = 6700, X5 = 8500, XEND = 9500;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 - 40, -480, -1120, 0], [LE(0) - 0.15, X0 + 10, -500, -1000, 0],
  [LE(0) + 0.85, X1, -480, -1060, 0], [LE(1) - 0.15, X1 + 10, -470, -980, 0],
  [LE(1) + 0.85, X2, -560, -1000, 0], [T.nine - 0.15, X2 + 5, -560, -980, 0], [T.three - 0.1, X2 + 10, -540, -1180, 0],
  [T.think - 0.2, X3 - 240, -520, -1130, 0], [T.run, X3, -510, -1100, 0], [T.building + 0.2, X3 + 220, -500, -1070, 0], [LE(3) - 0.15, X3 + 240, -500, -1020, 0],
  [LE(3) + 0.85, X4, -480, -1080, 0], [LE(4) - 0.15, X4 + 10, -470, -1010, 0],
  [LE(4) + 0.85, X5, -520, -1260, 0], [AT - 0.6, X5 + 10, -520, -1150, 0],
  [AT + 6.5, X5 + 10, -840, -1600, 0],
];
const KT = KEYS.map((k) => k[0]);
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length, d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], u = (x - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
  };
};
const CX = monotone(KT, KEYS.map((k) => k[1])), CY = monotone(KT, KEYS.map((k) => k[2])), CZ = monotone(KT, KEYS.map((k) => k[3])), CR = monotone(KT, KEYS.map((k) => k[4]));
const cam = (t: number): Cam => ({x: CX(t) + Math.sin(t * 0.37) * 13 + Math.sin(t * 0.83) * 4, y: CY(t) + Math.cos(t * 0.29) * 9, z: CZ(t) + Math.sin(t * 0.23) * 14, r: CR(t) + Math.sin(t * 0.21) * 0.004});
const proj = (c: Cam, X: number, Y: number, Z: number) => {
  const S = F / (Z - c.z), x = (X - c.x) * S, y = (Y - c.y) * S, cr = Math.cos(c.r), sr = Math.sin(c.r);
  return {x: 540 + x * cr - y * sr, y: 960 + x * sr + y * cr, S};
};
/** world plane at depth Z; R mirrors it about the floor (reflections). false when the plane is behind the lens */
const pl = (g: G, c: Cam, Z: number, R = false) => {
  if (Z - c.z < 40) return false;
  const S = F / (Z - c.z), cr = Math.cos(c.r), sr = Math.sin(c.r), f = R ? -1 : 1;
  const ox = -c.x * S, oy = -c.y * S;
  g.setTransform(S * cr, S * sr, -S * sr * f, S * cr * f, 540 + ox * cr - oy * sr, 960 + ox * sr + oy * cr);
  return true;
};
const scr = (g: G) => g.setTransform(1, 0, 0, 1, 0, 0);
/* ---------------------------------------------------------------- depth: R = reflections on the glossy stage, B = the back
 * layer (spotlights, cast shadows, objects far behind the floor line; slightly out of focus), F = the front layer (sharp). */
type Pass = 'R' | 'B' | 'F';
const ZB = 200;
const on = (P: Pass, z: number) => P === 'R' || (P === 'B') === (z >= ZB);
const at = (g: G, c: Cam, z: number, P: Pass) => pl(g, c, z, P === 'R');
const hz = K3.haze;
const spot = (g: G, c: Cam, t: number, x: number, z: number, pw: number, a: number, seed: number, h = -1600) => K3.spotP(g, c, t, x, h, z, x, z, pw, 0.8 * a, seed);
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on0: number) => (t < on0 ? 0 : t < on0 + 0.05 ? 1 : t < on0 + 0.1 ? 0.3 : sm(t, on0 + 0.1, on0 + 0.25));
const rise = (g: G, k: number, h: number, fn: () => void) => {
  if (k <= 0.003) return;
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5); g.clip(); g.translate(0, (1 - k) * h); fn(); g.restore();
};
/** grow upward from a base line (a pot being thrown, a sheet unfolding) */
const grow = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; g.save(); g.translate(x, y); g.scale(1, k); g.translate(-x, -y); fn(); g.restore(); };
/** a curve of light through world points, drawn in screen space (so it can cross depths) */
const ribbon = (g: G, c: Cam, pts: number[][], a: number, wide = 14, core = 3.2) => {
  if (a <= 0.003 || pts.length < 2) return;
  scr(g);
  g.beginPath();
  pts.forEach((q, i) => { const s = proj(c, q[0], q[1], q[2]); if (i) g.lineTo(s.x, s.y); else g.moveTo(s.x, s.y); });
  const S0 = proj(c, pts[0][0], pts[0][1], pts[0][2]).S;
  V.lighter(g, () => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = `rgba(57,125,255,${0.26 * a})`; g.lineWidth = wide * S0; g.stroke();
    g.strokeStyle = `rgba(214,228,255,${0.75 * a})`; g.lineWidth = core * S0; g.stroke(); g.lineCap = 'butt';
  });
};
const bez = (a: number[], b: number[], c2: number[], u: number) => [0, 1, 2].map((j) => (1 - u) * (1 - u) * a[j] + 2 * (1 - u) * u * b[j] + u * u * c2[j]);


/* ---------------------------------------------------------------- solid objects in true perspective (drawn in screen space from world corners) */
type Pt = {x: number; y: number; S: number};
const vis = (P: Pass, zc: number) => P === 'R' || (P === 'B') === (zc >= ZB);
const polyP = (g: G, pts: Pt[]) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); };
type BoxOpt = {top?: string; front?: string; side?: string; edge?: number; glow?: number; a?: number};
/** an axis-aligned block: x0..x1, yT (top, negative = up)..yB, z0 (front)..z1 (back). R mirrors it in the stage. */
const box = (g: G, c: Cam, P: Pass, x0: number, x1: number, yT: number, yB: number, z0: number, z1: number, L: number, o: BoxOpt = {}) => {
  if (z0 - c.z < 60 || L <= 0.003) return;
  const m = P === 'R', Y = (y: number) => (m ? -y : y), pt = (x: number, y: number, z: number) => proj(c, x, Y(y), z);
  scr(g); g.save(); g.globalAlpha = clamp(o.a ?? 1);
  const f = [pt(x0, yT, z0), pt(x1, yT, z0), pt(x1, yB, z0), pt(x0, yB, z0)];
  const edge = `rgba(201,209,222,${(o.edge ?? 0.5) * L})`;
  const face = (pts: Pt[], fill: string | CanvasGradient) => { polyP(g, pts); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); };
  if (c.x < x0) face([pt(x0, yT, z1), pt(x0, yT, z0), pt(x0, yB, z0), pt(x0, yB, z1)], o.side ?? D.col(D.K.grey, L * 0.75));
  if (c.x > x1) face([pt(x1, yT, z0), pt(x1, yT, z1), pt(x1, yB, z1), pt(x1, yB, z0)], o.side ?? D.col(D.K.dim, L));
  if (!m && c.y < yT) face([pt(x0, yT, z1), pt(x1, yT, z1), pt(x1, yT, z0), pt(x0, yT, z0)], o.top ?? D.col(D.K.grey, L));
  const gr = g.createLinearGradient(0, f[0].y, 0, f[3].y); gr.addColorStop(0, D.col(D.K.dim, L)); gr.addColorStop(1, D.col(D.K.deep, L * 0.9));
  face(f, o.front ?? gr);
  if (o.glow && o.glow > 0.01) V.lighter(g, () => { polyP(g, f); g.strokeStyle = `rgba(141,181,255,${0.9 * o.glow!})`; g.lineWidth = 3; g.stroke(); D.glowDot(g, (f[0].x + f[2].x) / 2, (f[0].y + f[2].y) / 2, Math.abs(f[1].x - f[0].x) * 1.2, 0.3 * o.glow!, '141,181,255'); });
  g.restore();
};
/** a point of light in world space */
const spark = (g: G, c: Cam, x: number, y: number, z: number, r: number, a: number) => { if (a <= 0.003) return; const q = proj(c, x, y, z); scr(g); V.lighter(g, () => { D.glowDot(g, q.x, q.y, r * 3 * q.S, 0.45 * a, '57,125,255'); D.glowDot(g, q.x, q.y, r * q.S, 0.95 * a, '214,228,255'); }); };

/* ---------------------------------------------------------------- lit objects: every hero object gets a soft halo behind it (the house glow) */
const halo = (g: G, x: number, y: number, r: number, a: number, rgb = '170,200,255') => { if (a > 0.003) V.lighter(g, () => D.glowDot(g, x, y, r, a, rgb)); };
/** draw fn on the plane at depth z when it belongs to this pass (R = mirrored in the stage) */
const onZ = (g: G, c: Cam, P: Pass, z: number, fn: () => void) => { if (!vis(P, z) || !at(g, c, z, P)) return; g.save(); fn(); g.restore(); };
const glints = (g: G, t: number, pts: number[][], k: number, seed: number) => pts.forEach((q, i) => D.glint(g, q[0], q[1], q[2] * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.7 + seed)), k * (0.6 + 0.4 * Math.sin(t * 3.1 + i * 2.3 + seed))));

/* ---------------------------------------------------------------- the guides' real pages (figure-free, one per guide; loaded once before the first frame)
 * paths: m = how you think, d = how you run your days, b = building something of your own */
const PAGES = ['m1', 'm2', 'm3', 'd1', 'd2', 'd3', 'b1', 'b2', 'b3'];
const IM: Record<string, HTMLImageElement> = {};
const useImgs = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('ad5 pages'));
  useEffect(() => {
    let n = 0;
    PAGES.forEach((k) => {
      const im = new Image();
      const done = () => { n += 1; if (n === PAGES.length) { setOk(true); continueRender(h); } };
      im.onload = () => { IM[k] = im; done(); }; im.onerror = done;
      im.src = staticFile(`ad5/pages/${k}.jpg`);
    });
  }, [h]);
  return ok;
};
const lacq = (g: G, x0: number, y0: number, x1: number, y1: number, lum: number) => {
  const lg = g.createLinearGradient(x0, y0, x1, y1);
  lg.addColorStop(0, D.col(D.K.line, lum)); lg.addColorStop(0.45, D.col(D.K.mid, lum * 0.9)); lg.addColorStop(1, D.col(D.K.grey, lum));
  return lg;
};
/** a page as a lit glass slab with thickness; blank > 0 shows it empty, write fills it with lines of light */
const pane = (g: G, im: HTMLImageElement | undefined, w: number, h: number, L: number, yaw: number, blank = 0, write = 0) => {
  g.transform(Math.cos(yaw), Math.sin(yaw) * 0.22, 0, 1, 0, 0);
  const th = 14 * Math.sign(yaw || 1);
  for (let d = 1; d <= 3; d++) { D.rrect(g, -w / 2 - th * d / 3, -h / 2 + 4 * d, w, h, 10); g.fillStyle = D.col(D.K.navy, 1); g.fill(); g.strokeStyle = D.col(D.K.dim, L, 0.9); g.lineWidth = 2; g.stroke(); }
  D.rrect(g, -w / 2, -h / 2, w, h, 10); g.save(); g.clip();
  if (im && blank < 0.999) g.drawImage(im, -w / 2, -h / 2, w, h); else { g.fillStyle = D.col(D.K.deep, 1); g.fillRect(-w / 2, -h / 2, w, h); }
  if (blank > 0.001) {
    g.fillStyle = `rgba(23,29,41,${blank})`; g.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 6; i++) {
      const k = clamp(write * 6 - i); if (k <= 0) break;
      const lw = (i === 0 ? 0.55 : 0.78 - 0.07 * (i % 3)) * w * k;
      g.fillStyle = i === 0 ? `rgba(141,181,255,${0.95 * blank})` : `rgba(201,209,222,${0.7 * blank})`;
      D.rrect(g, -w / 2 + w * 0.09, -h / 2 + h * (0.18 + i * 0.12), lw, i === 0 ? 14 : 8, 4); g.fill();
    }
  }
  g.fillStyle = `rgba(9,11,16,${1 - L})`; g.fillRect(-w / 2, -h / 2, w, h);
  const gl = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gl.addColorStop(0, `rgba(233,238,246,${0.12 * L})`); gl.addColorStop(0.35, 'rgba(233,238,246,0)'); g.fillStyle = gl; g.fillRect(-w / 2, -h / 2, w, h);
  g.restore();
  g.strokeStyle = `rgba(141,181,255,${0.55 * L})`; g.lineWidth = 2.5; D.rrect(g, -w / 2, -h / 2, w, h, 10); g.stroke();
};
/** a lit machine gear */
const gear = (g: G, x: number, y: number, r: number, n: number, rot: number, L: number, lit: number) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * D.TAU, s = D.TAU / n;
    const pts = [[a0, r * 0.84], [a0 + s * 0.12, r], [a0 + s * 0.42, r], [a0 + s * 0.54, r * 0.84]];
    pts.forEach(([a, rr], j) => { const px = Math.cos(a) * rr, py = Math.sin(a) * rr; if (i === 0 && j === 0) g.moveTo(px, py); else g.lineTo(px, py); });
  }
  g.closePath();
  g.fillStyle = lacq(g, -r, -r, r, r, L); g.fill();
  g.strokeStyle = D.col(D.K.card, L, 0.75); g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.62, 0, D.TAU); g.fillStyle = D.col(D.K.dim, L); g.fill();
  for (let i = 0; i < 5; i++) { const a = (i / 5) * D.TAU; g.beginPath(); g.arc(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, r * 0.11, 0, D.TAU); g.fillStyle = D.col(D.K.navy, 1); g.fill(); }
  g.beginPath(); g.arc(0, 0, r * 0.17, 0, D.TAU); g.fillStyle = lacq(g, -r * 0.2, -r * 0.2, r * 0.2, r * 0.2, L * 1.1); g.fill();
  if (lit > 0.003) { g.strokeStyle = `rgba(141,181,255,${0.85 * lit * L})`; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, r * 0.62, 0, D.TAU); g.stroke(); V.lighter(g, () => D.glowDot(g, 0, 0, r * 0.3, 0.5 * lit * L)); }
  g.restore();
};

/* ---------------------------------------------------------------- 0: a hundred videos about discipline, and now another one */
const PH0 = {x: X0 + 270, z: 90, w: 300, h: 600};
const TW = {x: X0 - 250, z: 430, w: 330};
const tileH = 9;
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt;
  const fill = Math.pow(sm(t, 0.35, T.videos + 0.4), 1.3), n = Math.round(4 + 92 * fill);
  const last = drop(t, T.another - 0.1, 0.45), wob = spring(t, T.another + 0.35, 0.05, 12, 4);
  if (P === 'B') { spot(g, c, t, TW.x, TW.z, 380, lt, 11, -1900); spot(g, c, t, PH0.x, PH0.z, 330, lt, 12, -1800); K3.pool(g, c, X0, 160, 640, 0.45 * lt, '170,200,255'); K3.cast(g, c, PH0.x, PH0.z + 10, 220, 260, 0.5 * lt); }
  // the tower: every video watched, stacked as a thin glowing slab
  onZ(g, c, P, TW.z, () => {
    const Lz = L * hz(TW.z);
    halo(g, TW.x, -n * tileH * 0.6, 300 + n * 3, 0.22 * Lz);
    g.save(); g.translate(TW.x, 0); g.rotate(wob * Math.min(1, n / 60)); g.translate(-TW.x, 0);
    const all = n + (last > 0 ? 1 : 0);
    for (let i = 0; i < all; i++) {
      const top = i === n, j = hsh(i * 1.37) - 0.5;
      const y = top ? mix(-1200, -(n + 1) * tileH, last) : -(i + 1) * tileH, x = TW.x + j * 26 + (top ? 0 : Math.sin(i * 0.7) * 4);
      const w = TW.w * (0.92 + 0.08 * hsh(i * 2.1)), blue = top ? 1 : (i % 11 === 0 ? 0.6 : 0);
      g.fillStyle = D.col(blue ? D.K.glow : D.K.line, Lz * (0.55 + 0.45 * ((i % 4) / 3)), top ? 1 : 0.9);
      D.rrect(g, x - w / 2, y, w, tileH - 1.6, 3); g.fill();
      if (i % 3 === 0 || top) { g.fillStyle = D.col(D.K.navy, 1, 0.9); g.beginPath(); g.moveTo(x - 6, y + 1.4); g.lineTo(x - 6, y + tileH - 3); g.lineTo(x + 5, y + tileH / 2 - 0.8); g.fill(); }
    }
    g.restore();
    if (last > 0) halo(g, TW.x, -(n + 1) * tileH, 160, 0.45 * Lz * pulse(t, T.another + 0.35, 0.4));
  });
  // the stream: each video leaves the phone and lands on the pile
  const sp = 0.16, fl = 0.62;
  for (let k = 0; k < 40; k++) {
    const t0 = 0.4 + k * sp; if (t0 > T.videos + 0.1) break;
    const u = clamp((t - t0) / fl); if (u <= 0 || u >= 1) continue;
    const z = mix(PH0.z, TW.z, u), x = mix(PH0.x, TW.x, u), y = mix(-PH0.h * 0.6, -n * tileH - 30, u) - Math.sin(u * Math.PI) * 260;
    onZ(g, c, P, z, () => { const s = mix(0.55, 1, u); g.fillStyle = D.col(D.K.card, L * hz(z), 0.9); D.rrect(g, x - TW.w * s / 2, y, TW.w * s, tileH * 2.2, 4); g.fill(); halo(g, x, y, 60, 0.25 * L); });
  }
  // the phone, front: the feed keeps scrolling
  onZ(g, c, P, PH0.z, () => {
    halo(g, PH0.x, -PH0.h * 0.55, 380, 0.3 * L);
    Pl.plinth(g, PH0.x, 0, 300, 70, L);
    D.phone(g, PH0.x, -70, PH0.w, PH0.h, L, (gg, w, h) => {
      const off = (t * 520) % 230;
      for (let i = -1; i < 5; i++) {
        const y = i * 230 - off + 30;
        gg.fillStyle = D.col(D.K.deep, 1); D.rrect(gg, 16, y, w - 32, 170, 14); gg.fill();
        gg.fillStyle = D.col(D.K.glow, L, 0.85); gg.beginPath(); gg.moveTo(w / 2 - 16, y + 62); gg.lineTo(w / 2 - 16, y + 108); gg.lineTo(w / 2 + 22, y + 85); gg.fill();
        gg.fillStyle = D.col(D.K.grey, L); D.rrect(gg, 16, y + 180, (w - 32) * 0.7, 12, 6); gg.fill();
      }
      const pl = pulse(t, T.another + 0.1, 0.35);
      if (pl > 0.01) { gg.fillStyle = `rgba(141,181,255,${0.25 * pl})`; gg.fillRect(0, 0, w, h); }
    });
    glints(g, t, [[PH0.x - 90, -PH0.h - 30, 22]], L * 0.8, 1);
  });
};

/* ---------------------------------------------------------------- 1: you don't need more motivation, you need a system */
const GR = [{dx: -150, y: -420, r: 230, n: 14, z: 140, ph: 0}, {dx: 200, y: -640, r: 150, n: 9, z: 160, ph: 0.17}, {dx: 250, y: -230, r: 110, n: 7, z: 120, ph: 0.3}];
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LE(0) + 0.05), L = lt, k = sm(t, LE(0) + 0.1, LE(0) + 0.8);
  const flare = sm(t, T.motivation - 0.35, T.motivation + 0.1), gutter = sm(t, T.motivation + 0.35, T.system - 0.2);
  const sys = sm(t, T.system - 0.75, T.system - 0.05), run = Math.max(0, t - (T.system - 0.3));
  const turn = run * 1.1 + run * run * 0.0;
  if (P === 'B') { spot(g, c, t, X1, 160, 520, lt * (0.4 + 0.6 * sys), 21, -1900); spot(g, c, t, X1 - 420, 40, 260, lt * (1 - 0.6 * gutter), 22, -1800); K3.pool(g, c, X1, 150, 600, (0.3 + 0.2 * sys) * lt, '170,200,255'); K3.cast(g, c, X1 - 420, 60, 160, 200, 0.5 * lt * k); }
  // motivation: a candle that flares, then gutters out
  onZ(g, c, P, 60, () => {
    rise(g, k, 700, () => {
      const fl = Math.max(0, (0.7 + 0.9 * flare) * (1 - gutter) + 0.06 * Math.sin(t * 23));
      halo(g, X1 - 420, -380, 260 + 260 * flare * (1 - gutter), (0.22 + 0.4 * flare) * L * (1 - 0.85 * gutter), '255,236,200');
      Pl.plinth(g, X1 - 420, 0, 240, 90, L);
      g.save(); g.translate(X1 - 420, -90); g.scale(1.5, 1.5); g.translate(-(X1 - 420), 90);
      Pl.candle(g, X1 - 420, -90, 70, mix(220, 120, gutter), L, gutter > 0.97 ? 0 : fl, t);
      g.restore();
      O.smoke(g, X1 - 420, -90 - 1.5 * mix(220, 120, gutter) - 40, sm(t, T.system - 0.6, T.system + 1.4), t, 3);
    });
  });
  // the system: gears that mesh and keep turning, with or without the mood
  GR.forEach((q, i) => onZ(g, c, P, q.z, () => {
    const a = sm(t, LE(0) + 0.3 + i * 0.15, LE(0) + 1.0 + i * 0.15); if (a <= 0.003) return;
    const wake = sm(t, T.system - 0.8 + i * 0.12, T.system - 0.1 + i * 0.12);
    const dir = i === 1 || i === 2 ? -1 : 1, ratio = GR[0].r / q.r;
    rise(g, a, 600, () => {
      if (i === 0) { halo(g, X1 + q.dx, q.y, 520, 0.28 * L * sys); g.fillStyle = lacq(g, X1 - 30, q.y, X1 + 30, 0, L * 0.8); g.fillRect(X1 + q.dx - 18, q.y, 36, -q.y); Pl.plinth(g, X1 + q.dx, 0, 240, 60, L); }
      gear(g, X1 + q.dx, q.y, q.r, q.n, dir * turn * (i === 0 ? 1 : ratio) + q.ph, L * hz(q.z) * mix(0.28, 1, wake), sys * (0.6 + 0.4 * Math.sin(t * 2 + i)));
    });
  }));
};

/* ---------------------------------------------------------------- 2: so I wrote mine down; nine short guides; three paths */
const GRID = (i: number) => { const col = Math.floor(i / 3), row = i % 3; return {x: X2 + (col - 1) * 420, y: -330 - row * 250, z: 110 + row * 190}; };
/** where each path leads (sc3): think, run your days, build something of your own */
const DEST = [{x: X3 - 430, z: 380}, {x: X3, z: 230}, {x: X3 + 430, z: 90}];
const PW = 380, PHh = 214;
const pagePos = (i: number, t: number) => {
  const col = Math.floor(i / 3), row = i % 3, gp = GRID(i);
  const cue = [T.think, T.run, T.building][col];
  const u = sm(t, cue - 0.55, cue + 0.45);
  const d = DEST[col];
  const ex = d.x + (row - 1) * 70, ey = -720 - row * 46, ez = d.z + 170 + row * 40;
  return {x: mix(gp.x, ex, u), y: mix(gp.y, ey, u) - Math.sin(u * Math.PI) * 220, z: mix(gp.z, ez, u), s: mix(1, 0.62, u), u, col, row};
};
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt * (1 - sm(t, LE(3) + 0.6, LE(3) + 1.6));
  const one = sm(t, T.wrote - 0.5, T.wrote + 0.1), write = sm(t, T.wrote, T.nine - 0.1), split = sm(t, T.nine - 0.1, T.nine + 0.7);
  if (P === 'B') { spot(g, c, t, X2, 280, 680, lt * (1 - sm(t, LE(2) + 0.4, LE(2) + 1.2)), 31, -2000); K3.pool(g, c, X2, 200, 720, 0.4 * lt * (1 - sm(t, LE(2) + 0.4, LE(2) + 1.2)), '170,200,255'); }
  // the three paths: lines of light along the floor, from each column to where it leads
  if (P === 'B') {
    const grow = sm(t, T.three - 0.2, T.paths + 0.5);
    [0, 1, 2].forEach((j) => {
      if (grow <= 0.003) return;
      const cue = [T.think, T.run, T.building][j], hot = 0.45 + 0.55 * sm(t, cue - 0.4, cue + 0.2);
      const A = [X2 + (j - 1) * 420, 0, 80], B = [DEST[j].x, 0, DEST[j].z], M = [(A[0] + B[0]) / 2 + (j - 1) * 120, 0, (A[2] + B[2]) / 2 + 160];
      const pts: number[][] = []; for (let s = 0; s <= 40 * grow; s++) pts.push(bez(A, M, B, s / 40));
      if (pts.length > 1) ribbon(g, c, pts, 0.6 * hot * L, 12, 2.8);
    });
  }
  // one page written by the light, then it becomes nine
  const items = PAGES.map((key, i) => ({key, i, ...pagePos(i, t)})).sort((a, b) => b.z - a.z);
  if (split < 0.999 && one > 0.003) onZ(g, c, P, 140, () => {
    rise(g, one, 800, () => {
      g.save(); g.translate(X2, -560); g.globalAlpha *= 1 - split; halo(g, 0, 0, 520, 0.3 * L); pane(g, undefined, PW * 1.7, PHh * 1.7, L, 0.08, 1, write); g.restore();
    });
  });
  items.forEach((q) => {
    if (split <= 0.003 || !vis(P, q.z) || !at(g, c, q.z, P)) return;
    const k = sm(t, T.nine - 0.1 + q.i * 0.05, T.nine + 0.5 + q.i * 0.05);
    const x = mix(X2, q.x, k), y = mix(-560, q.y, k), Lq = L * hz(q.z) * k;
    g.save(); g.translate(x, y + 14 * Math.sin(t * 0.9 + q.i)); g.scale(q.s, q.s);
    halo(g, 0, 0, PW * 0.7, (0.12 + 0.25 * Math.sin(Math.PI * q.u)) * Lq);
    pane(g, IM[q.key], PW, PHh, Lq, ((x - c.x) / 900) * 0.3 + 0.04 * Math.sin(t * 0.7 + q.i), 1 - sm(t, T.nine + 0.2 + q.i * 0.04, T.nine + 0.7 + q.i * 0.04), 1);
    g.restore();
  });
};

/* ---------------------------------------------------------------- 3: one for how you think, one for how you run your days, one for building something of your own */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.6 || t > LE(3) + 1.8) return;
  const lt = flick(t, LE(2) - 0.3), L = lt;
  const on = [T.think, T.run, T.building].map((cue) => sm(t, cue - 0.1, cue + 0.5));
  if (P === 'B') {
    DEST.forEach((d, j) => { spot(g, c, t, d.x, d.z, 300, lt * (0.35 + 0.65 * on[j]), 41 + j, -1900); K3.pool(g, c, d.x, d.z, 360, (0.2 + 0.3 * on[j]) * lt, '170,200,255'); });
    K3.cast(g, c, DEST[2].x, DEST[2].z + 10, 240, 160, 0.5 * lt);
  }
  // think: the bulb comes on
  onZ(g, c, P, DEST[0].z, () => { const Lz = L * hz(DEST[0].z); Pl.plinth(g, DEST[0].x, 0, 220, 110, Lz); V.bulb(g, DEST[0].x, -110, 1.55, Lz, on[0] * (1 + 0.1 * Math.sin(t * 3)), 0, t); });
  // your days: the watch keeps time
  onZ(g, c, P, DEST[1].z, () => { const Lz = L * hz(DEST[1].z); halo(g, DEST[1].x, -330, 300, 0.25 * on[1] * Lz); Pl.plinth(g, DEST[1].x, 0, 300, 90, Lz); D.watch(g, DEST[1].x, -90, 165, Lz, 7 + 10 * sm(t, T.run - 0.2, T.days + 0.8), on[1]); });
  // something of your own: the house builds, then lights up
  onZ(g, c, P, DEST[2].z, () => {
    const b = sm(t, T.building - 0.4, T.own - 0.1), win = sm(t, T.own - 0.2, T.own + 0.3);
    halo(g, DEST[2].x, -230, 340, (0.15 + 0.35 * win) * L);
    Pl.plinth(g, DEST[2].x, 0, 460, 60, L);
    grow(g, DEST[2].x, -60, b, () => D.house(g, DEST[2].x, -60, 390, L * (0.4 + 0.6 * b), win));
    glints(g, t, [[DEST[2].x + 120, -330, 22]], L * pulse(t, T.own + 0.3, 0.4), 5);
  });
};

/* ---------------------------------------------------------------- 4: plain steps, real examples, no fluff */
const STP = [{dx: -520, h: 90}, {dx: -370, h: 180}, {dx: -220, h: 270}];
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, k = sm(t, LS(4) - 0.3, LS(4) + 0.4);
  const play = sm(t, T.real - 0.2, T.real + 0.4), puff = pop(t, T.no - 0.2), blow = sm(t, T.fluff - 0.05, T.fluff + 1.1);
  if (P === 'B') { spot(g, c, t, X4 - 370, 140, 380, lt, 51, -1900); spot(g, c, t, X4 + 80, 380, 380, lt * (0.4 + 0.6 * play), 52, -1900); K3.pool(g, c, X4 - 100, 200, 700, 0.42 * lt, '170,200,255'); }
  // plain steps: three glass treads, each lighting as it's reached
  STP.forEach((s, i) => {
    const a = sm(t, T.plain - 0.3 + i * 0.16, T.plain + 0.05 + i * 0.16); if (a <= 0.003) return;
    const lit = sm(t, T.plain + i * 0.2, T.steps + 0.2 + i * 0.1);
    box(g, c, P, X4 + s.dx - 70, X4 + s.dx + 70, -s.h * a, 0, 90, 230, L, {glow: 0.35 + 0.5 * lit, edge: 0.9});
  });
  if (P === 'F' && t > T.plain && t < T.real + 0.6) {
    const u = clamp((t - T.plain) / (T.steps + 0.35 - T.plain)) * 2.99, i = Math.floor(u), f = u - i, s0 = STP[i], s1 = STP[Math.min(2, i + 1)];
    spark(g, c, X4 + mix(s0.dx, s1.dx, f), -mix(s0.h, s1.h, f) - 30 - Math.sin(f * Math.PI) * 70, 90, 14, lt * (1 - sm(t, T.real, T.real + 0.5)));
  }
  // real examples: a screen at the back plays one through
  onZ(g, c, P, 380, () => { rise(g, k, 900, () => { halo(g, X4 + 80, -560, 380, (0.15 + 0.3 * play) * L); V.screen(g, X4 + 80, 0, 520, 320, L * hz(380), sm(t, T.real, LE(4) + 1.2), play); }); });
  // no fluff: a soft cloud puffs up, then blows apart and is gone
  onZ(g, c, P, 70, () => {
    if (puff <= 0.003 || blow >= 0.999) return;
    const x = X4 + 420 + 420 * blow * blow;
    g.save(); g.globalAlpha *= 1 - blow; Pl.cloud(g, x, -420 - 80 * blow, 1.25 * puff * (1 + 0.4 * blow), 1, L); g.restore();
    for (let i = 0; i < 18; i++) { const h1 = hsh(i * 3.3), h2 = hsh(i * 7.1); const r = blow * (200 + 400 * h1); D.glowDot(g, x + Math.cos(h2 * 3 - 1.2) * r, -420 + Math.sin(h2 * 3 - 1.2) * r * 0.6, 10 + 10 * h1, 0.35 * L * Math.min(1, blow * (1 - blow) * 4), '201,209,222'); }
  });
};

/* ---------------------------------------------------------------- 5: Millionaire Habits OS: all nine pages fanned in depth, gathered into one */
const FAN9 = PAGES.map((_, i) => { const col = i % 3, row = Math.floor(i / 3); return {x: X5 + (col - 1) * 430 + (row - 1) * 30, y: -330 - row * 270, z: 160 + row * 200, r: (col - 1) * 0.04 * (row % 2 ? -1 : 1)}; });
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4) return;
  const lt = flick(t, LS(5) - 0.3), out = 1 - sm(t, AT - 0.4, AT + 0.5);
  const gather = sm(t, T.os - 0.1, T.learn - 0.1);
  if (P === 'B') { spot(g, c, t, X5, 260, 700, lt * out, 61, -2000); K3.pool(g, c, X5, 160, 760, 0.42 * lt * out, '170,200,255'); }
  const items = FAN9.map((f, i) => {
    const front = i === 0;
    const tx = X5 + (front ? 0 : (i - 4.5) * 16), ty = front ? -520 : -540 - (9 - i) * 9, tz = front ? -40 : 30 + i * 22;
    let x = f.x, y = f.y + 18 * Math.sin(t * 0.9 + i), z = f.z;
    x = mix(x, tx, gather); y = mix(y, ty, gather); z = mix(z, tz, gather);
    const r = mix(f.r + 0.03 * Math.sin(t * 0.6 + i * 1.7), 0, gather), s = front ? mix(1, 1.32, gather) : mix(1, 1.15, gather);
    const dim = front ? 1 : mix(1, 0.4, gather);
    const yaw = mix((x - X5) / 430 * -0.35 + 0.05 * Math.sin(t * 0.7 + i), front ? 0.08 : 0.2, gather);
    return {i, x, y, z, r, s, dim, yaw, k: sm(t, LS(5) - 0.6 + 0.06 * i, LS(5) - 0.05 + 0.06 * i)};
  }).sort((a, b) => b.z - a.z);
  items.forEach((q) => {
    if (!vis(P, q.z) || q.k <= 0.003 || !at(g, c, q.z, P)) return;
    const L = 0.97 * lt * hz(q.z) * q.dim * out;
    rise(g, q.k, 900, () => {
      g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.scale(q.s, q.s);
      halo(g, 0, 0, PW * 0.8, 0.2 * L * (q.i === 0 ? 1 + gather : 0.6));
      pane(g, IM[PAGES[q.i]], PW, PHh, L, q.yaw);
      g.restore();
    });
  });
  onZ(g, c, P, -40, () => { const a = sm(t, T.learn - 0.15, T.learn + 0.25) * lt * out; D.pill(g, X5, -250, 'LEARN MORE', a, pop(t, T.learn - 0.15), 30, true); });
};

/* ---------------------------------------------------------------- the thread: one light carries each scene into the next
 * (the last video becomes the candle's flame; the turning gear hands over the page; the lit house lays the first step;
 * the last of the fluff becomes the light on the guides) */
const HAND: [number, number[], number[]][] = [
  [0, [TW.x, -900, TW.z], [X1 - 420, -340, 60]],
  [1, [X1 - 150, -420, 140], [X2, -560, 300]],
  [3, [DEST[2].x, -300, DEST[2].z], [X4 - 520, -100, 160]],
  [4, [X4 + 420, -420, 70], [X5, -520, -40]],
];
const threads = (g: G, c: Cam, t: number, P: Pass) => {
  if (P !== 'F') return;
  HAND.forEach(([i, A, B]) => {
    const a0 = LE(i) - 0.25, a1 = LE(i) + 0.8;
    if (t < a0 || t > a1 + 0.3) return;
    const M = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 520, (A[2] + B[2]) / 2 - 80];
    const u = sm(t, a0, a1), pts: number[][] = [];
    for (let j = 0; j <= 14; j++) { const v = u - j * 0.035; if (v < 0) break; pts.push(bez(A, M, B, v)); }
    const fade = 1 - sm(t, a1, a1 + 0.3);
    if (pts.length > 1) ribbon(g, c, pts.reverse(), 0.7 * fade, 12, 3);
    const h = bez(A, M, B, u); spark(g, c, h[0], h[1], h[2], 16, fade * (0.6 + 0.4 * pulse(t, a1, 0.15)));
  });
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, threads];


const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, XEND, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.03, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.97, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, XEND + 900, 2.4);
  g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- the far layer: out-of-focus drafts drifting in the dark */
const DRAFTS = Array.from({length: 18}, (_, i) => {
  const h = (k: number) => hsh(i * 3.71 + k * 1.93 + 0.4);
  return {x: -1600 + ((XEND + 2600) * (i + 0.2 + 0.6 * h(1))) / 18, y: -380 - 1300 * h(2), z: 2400 + 1300 * h(3), w: 220 + 160 * h(4), a0: (h(5) - 0.5) * 1.2, sp: (h(6) - 0.5) * 0.3, seed: i, blue: h(7) > 0.75};
});
const farLayer = (g: G, c: Cam, t: number) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  DRAFTS.forEach((d) => {
    const q = proj(c, d.x, d.y, d.z); if (q.x < -300 || q.x > 1380) return;
    if (!pl(g, c, d.z)) return;
    const y = d.y - 30 * Math.sin(t * 0.21 + d.seed), ang = d.a0 + d.sp * t + 0.06 * Math.sin(t * 0.4 + d.seed);
    const w = d.w, h = w * 1.3;
    g.save(); g.translate(d.x, y); g.rotate(ang);
    const s2 = w * 0.6, o = s2 * 0.35;
    g.strokeStyle = d.blue ? `rgba(141,181,255,${0.18 * fa})` : `rgba(217,227,242,${0.11 * fa})`; g.lineWidth = 3; void o;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(0, -k * s2 * 0.16, s2 * 0.7, s2 * 0.2, 0, 0, D.TAU); g.stroke(); }
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(5) - 0.4, AT + 0.6, 0.5);

/* ---------------------------------------------------------------- render one instant of the world */
const drawPass = (g: G, t: number, c: Cam, P: 'B' | 'F') => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') K3.motes(g, c, t, -1200, XEND + 600, 0.8 * fa, 3);
  else floor(g, c, t);
  SCENES.forEach((s) => s(g, c, t, P));
  scr(g);
  if (P === 'F') K3.bokeh(g, c, t, -1300, XEND + 700, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  SCENES.forEach((s) => s(g, c, t, 'R'));
  scr(g);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, c, -900, XEND, 1 - sm(t, AT - 0.3, AT + 0.9));
  g.globalCompositeOperation = 'source-over';
};
const camSpeed = (t: number) => {
  const a = cam(t), b = cam(t - 1 / 60), Sa = F / -a.z, Sb = F / -b.z;
  return Math.hypot((a.x - b.x) * Sa, (a.y - b.y) * Sa) + (Math.abs(Sa - Sb) / Sa) * 900 + Math.abs(a.r - b.r) * 900;
};

const World: React.FC<{t: number; ready: boolean}> = ({t, ready}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const bufs = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const mk = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    return {acc: mk(1080, 1920), accB: mk(1080, 1920), accF: mk(1080, 1920), smpB: mk(1080, 1920), smpF: mk(1080, 1920), refl: mk(1080, 1920), half: mk(540, 960),
      far: mk(1080, 1920), farS: mk(270, 480), b1: mk(270, 480), b2: mk(135, 240)};
  }, []);
  useLayoutEffect(() => {
    const out = ref.current; if (!out || !bufs) return;
    const tw = Math.min(t, shutWarp(t, AT));
    const n = clamp(Math.round(camSpeed(t) / 5), 1, 7);
    const cx = (cv: HTMLCanvasElement) => { const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; return g; };
    const aB = cx(bufs.accB), aF = cx(bufs.accF), sB = cx(bufs.smpB), sF = cx(bufs.smpF), rf = cx(bufs.refl);
    aB.clearRect(0, 0, 1080, 1920); aF.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < n; i++) {
      const ti = n === 1 ? tw : tw - (1 / 60) * (i / (n - 1) - 0.5), c = cam(n === 1 ? t : t - (1 / 60) * (i / (n - 1) - 0.5));
      drawRefl(rf, ti, c); drawPass(sB, ti, c, 'B'); drawPass(sF, ti, c, 'F');
      if (n === 1) { aB.drawImage(bufs.refl, 0, 0); aB.drawImage(bufs.smpB, 0, 0); aF.drawImage(bufs.smpF, 0, 0); break; }
      sB.globalCompositeOperation = 'destination-over'; sB.drawImage(bufs.refl, 0, 0); sB.globalCompositeOperation = 'source-over';
      for (const [a, s2] of [[aB, bufs.smpB], [aF, bufs.smpF]] as const) { a.globalCompositeOperation = 'lighter'; a.globalAlpha = 1 / n; a.drawImage(s2, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; }
    }
    const hf = cx(bufs.half), acc = cx(bufs.acc), k = clamp(dofB(t));
    hf.clearRect(0, 0, 540, 960); hf.filter = 'blur(0.9px)'; hf.drawImage(bufs.accB, 0, 0, 540, 960); hf.filter = 'none';
    acc.clearRect(0, 0, 1080, 1920); acc.imageSmoothingQuality = 'high';
    acc.globalAlpha = k; acc.drawImage(bufs.half, 0, 0, 1080, 1920);
    acc.globalAlpha = 1 - k; acc.drawImage(bufs.accB, 0, 0); acc.globalAlpha = 1;
    acc.drawImage(bufs.accF, 0, 0);
    farLayer(cx(bufs.far), cam(t), tw);
    const b1 = cx(bufs.b1), b2 = cx(bufs.b2);
    b1.clearRect(0, 0, 270, 480); b1.filter = 'blur(3px)'; b1.drawImage(bufs.acc, 0, 0, 270, 480); b1.filter = 'none';
    b2.clearRect(0, 0, 135, 240); b2.filter = 'blur(5px)'; b2.drawImage(bufs.b1, 0, 0, 135, 240); b2.filter = 'none';
    const o = cx(out);
    const endFade = 1 - sm(t, AT - 0.55, AT + 0.45);
    o.clearRect(0, 0, 1080, 1920);
    K3.blurInto(o, bufs.far, bufs.farS, 2.2, endFade);
    o.globalAlpha = endFade; o.drawImage(bufs.acc, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.imageSmoothingQuality = 'high';
    o.globalAlpha = 0.5 * endFade; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.62 * endFade; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};


/* ---------------------------------------------------------------- headlines, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const line = (l: number, words: [string, string][]) => ({w: words.map((x) => x[0]), at: words.map((x) => wd(l, x[1]))});
const CAPS: Cap[] = [
  {lines: [line(0, [['A', 'a'], ['hundred', 'hundred'], ['videos.', 'videos']])], accent: ['hundred'], out: LE(0) + 0.15, y: 250, Z: 104},
  {lines: [line(1, [['You', 'you#2'], ['need', 'need#2'], ['a', 'a'], ['system.', 'system']])], accent: ['system.'], out: LE(1) + 0.15, y: 260, Z: 104},
  {lines: [line(2, [['Nine', 'nine'], ['guides.', 'guides']]), line(2, [['Three', 'three'], ['paths.', 'paths']])], accent: ['paths.'], out: LE(2) + 0.2, y: 230, Z: 104},
  {lines: [line(3, [['Think.', 'think'], ['Run.', 'run'], ['Build.', 'building']])], accent: ['Build.'], out: LE(3) + 0.15, y: 260, Z: 104},
  {lines: [line(4, [['No', 'no'], ['fluff.', 'fluff']])], accent: ['fluff.'], out: LE(4) + 0.15, y: 260, Z: 112},
  {lines: [line(5, [['Millionaire', 'millionaire']]), line(5, [['Habits', 'habits'], ['OS.', 'os']])], accent: ['OS.'], out: AT - 0.35, y: 240, Z: 108},
];
const FONT = (Z: number) => `600 ${Z}px InterTightR`;
type Laid = {cap: Cap; words: {w: string; x: number; y: number; at: number; acc: boolean}[]};
const layout = (cap: Cap): Laid => {
  const words: Laid['words'] = [];
  cap.lines.forEach((L, j) => {
    const sp = measure(' ', FONT(cap.Z)), ww = L.w.map((x) => measure(x, FONT(cap.Z)));
    const tot = ww.reduce((s, x) => s + x, 0) + sp * (L.w.length - 1);
    let x = 540 - tot / 2;
    const y = cap.y + j * cap.Z * 1.18 + (cap.split !== undefined && j >= cap.split ? cap.Z * 0.42 : 0);
    L.w.forEach((w, i) => { words.push({w, x: x + ww[i] / 2, y, at: L.at[i], acc: cap.accent.includes(w)}); x += ww[i] + sp; });
  });
  return {cap, words};
};
const Captions: React.FC<{t: number; laid: Laid[]}> = ({t, laid}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {laid.map((L, ci) => {
      const o = sm(t, L.cap.out, L.cap.out + 0.45);
      if (o >= 1 || t < L.words[0].at - 0.2) return null;
      return L.words.map((w, i) => {
        const k = p(t, w.at - 0.06, w.at + 0.42); if (k <= 0) return null;
        const gl = p(t, w.at, w.at + 0.9);
        const tx = (props: React.SVGProps<SVGTextElement>, key: string) => <text key={key} x={w.x} y={w.y} textAnchor="middle" fontFamily="InterTightR" fontWeight={600} fontSize={L.cap.Z} letterSpacing={-0.01 * L.cap.Z} {...props}>{w.w}</text>;
        return (
          <g key={ci + '-' + i} opacity={k * (1 - o)} style={{filter: k < 0.98 || o > 0.01 ? `blur(${(1 - k) * 9 + o * 12}px)` : undefined}}>
            {w.acc && tx({fill: C.b3, opacity: 0.55, style: {filter: `blur(${L.cap.Z * 0.18}px)`}}, 'g')}
            {gl < 1 && tx({fill: '#CFE0FF', opacity: 0.75 * (1 - gl), style: {filter: 'blur(8px)'}}, 'i')}
            {tx({fill: w.acc ? C.glow : C.card}, 't')}
          </g>
        );
      });
    })}
  </svg>
);
/** the light: writes each line word by word, and at the end leaves the guide for the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), X5, -520, -40);
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 + 140, cy = Math.min(s.y, STAR.y) - 200;
    const x = (1 - u) * (1 - u) * s.x + 2 * (1 - u) * u * cx + u * u * STAR.x, y = (1 - u) * (1 - u) * s.y + 2 * (1 - u) * u * cy + u * u * STAR.y;
    return {x, y, a: p(t, FLY0 - 0.35, FLY0) * (1 - p(t, FLY1, FLY1 + 0.25))};
  }
  for (const L of laid) {
    const w2 = L.words; const t0 = w2[0].at - 0.3, t1 = w2[w2.length - 1].at + 0.55;
    if (t < t0 || t > t1) continue;
    const a = p(t, t0, t0 + 0.25) * (1 - p(t, t1 - 0.3, t1));
    if (t <= w2[0].at) return {x: w2[0].x - 60, y: w2[0].y - L.cap.Z * 0.32, a};
    for (let i = 0; i < w2.length - 1; i++) if (t <= w2[i + 1].at) { const k = inOut(clamp((t - w2[i].at) / (w2[i + 1].at - w2[i].at))); return {x: mix(w2[i].x, w2[i + 1].x, k), y: mix(w2[i].y, w2[i + 1].y, k) - L.cap.Z * 0.32, a}; }
    const lw = w2[w2.length - 1]; return {x: lw.x + 60 * p(t, lw.at, t1), y: lw.y - L.cap.Z * 0.32, a};
  }
  return null;
};
export const Ad5: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const fontsOk = useReelFonts();
  const imgsOk = useImgs();
  const ready = fontsOk && imgsOk;
  const laid = useMemo(() => (ready ? CAPS.map(layout) : []), [ready]);
  const tc = shutWarp(t, AT);
  const off = shutOff(t, AT);
  const lt = laid.length ? lightAt(t, laid) : null;
  const trail = lt ? Array.from({length: 7}, (_, i) => lightAt(t - i * 0.022, laid)).filter((q): q is {x: number; y: number; a: number} => !!q).map((q) => ({x: q.x, y: q.y})) : [];
  const skyCam = (tt: number) => { const c = cam(Math.min(tt, AT + 2)); return {x: c.x * 0.16, y: c.y * 0.16, z: (c.z + 1000) * -0.00045}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="ad5" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
