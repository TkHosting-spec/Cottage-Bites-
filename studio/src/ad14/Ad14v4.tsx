/* AD 14: ONE-ON-ONE CALL (Confidence Accelerator, $10) (@themhos ad). First-video look on the house engine: one big lit object per line on the glossy stage,
 * banner stars, one continuous camera that travels a different way each time, headlines written by the light, the house voice,
 * the light flying into the crown and the crown ching on the end card. Objects only. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';

import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
import * as E from '../monday/draw4';
import * as M from '../multitask/draw5';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh} = D;
const BRW = {tabs: [0], active: 0, content: 1, cursor: 0};
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); const alts = s.split('|'); let n = Number(nth || 1); const i = W[l].findIndex((w) => alts.includes(norm(w[0])) && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const NL = 16;
const AT = LE(NL - 1) + 0.95;
export const AD14V4_SECONDS = AT + SHUT.end;
export const T = {
  frustrating: wd(0, 'frustrating', 0.8), almost1: wd(1, 'almost', 0.6), things: wd(1, 'things', 0.95),
  started: wd(2, 'started', 0.4), business: wd(2, 'business', 0.8), sent: wd(3, 'sent', 0.4), application: wd(3, 'application', 0.8),
  had: wd(4, 'had', 0.3), conversation: wd(4, 'conversation', 0.85), pattern: wd(6, 'pattern', 0.9), change: wd(8, 'change', 0.85),
  sit: wd(9, 'sit', 0.15), one: wd(9, 'one', 0.35), recycled: wd(10, 'recycled', 0.75), three: wd(11, 'three', 0.75),
  ten: wd(12, 'ten', 0.7), something: wd(13, 'something', 0.3), building: wd(13, 'building', 0.95),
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
const MOVE: ('S' | 'R')[] = ['S', 'S', 'S', 'R', 'S', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R', 'S'];
/* the original house stage: the camera holds one position while the objects change in place (S), and moves right
 * only a few times in the whole video (R). Only a gentle float while a line plays; no depth moves. */
const POS = (() => { const out = [[0, 0]]; MOVE.forEach((m) => { const [x, z] = out[out.length - 1]; out.push(m === 'R' ? [x + 1800, z] : [x, z]); }); return out; })();
const XS = POS.map((q) => q[0]), ZST = POS.map((q) => q[1]);
const XMIN = Math.min(...XS) - 2600, XEND = Math.max(...XS) + 2600;
const X9 = XS[NL - 1];
/** objects that share a position swap in place: the outgoing one fades as the next fades in */
const same = (a: number, b: number) => XS[a] === XS[b] && ZST[a] === ZST[b];
const sceneA = (t: number, i: number) => (i > 0 && same(i - 1, i) ? sm(t, LE(i - 1) - 0.05, LE(i - 1) + 0.35) : 1) * (i < NL - 1 && same(i, i + 1) ? 1 - sm(t, LE(i) - 0.1, LE(i) + 0.3) : 1);
const FLOAT: [number, number, number][] = [[0, 0, 60], [-25, -15, 30], [0, -30, 40], [25, -10, 30], [10, 20, 45]];
const KEYS: [number, number, number, number, number][] = (() => {
  const k: [number, number, number, number, number][] = [[0, XS[0] - 30, -480, -1060, 0]];
  for (let l = 0; l < NL; l++) {
    const x = XS[l], f = FLOAT[l % FLOAT.length], y0 = l % 2 ? -470 : -490, z0 = -1040;
    if (l > 0 && MOVE[l - 1] === 'R') k.push([Math.min(LE(l - 1) + 0.85, LE(l) - 0.45), x, y0, z0, 0]);
    if (l < NL - 1) k.push([Math.max(k[k.length - 1][0] + 0.3, LE(l) - 0.15), x + f[0], y0 + f[1], z0 + f[2], 0]);
  }
  k.push([Math.max(AT - 0.6, k[k.length - 1][0] + 0.3), X9 + 20, -500, -1000, 0]);
  k.push([AT + 6.5, X9 + 20, -820, -1600, 0]);
  return k;
})();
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
const zAim = (t: number) => { let z = ZST[0]; for (let l = 0; l < NL - 1; l++) z = mix(z, ZST[l + 1], p(t, LE(l) - 0.1, LE(l) + 0.85, inOut)); return z; };
const sh = (c: Cam, t: number): Cam => ({...c, z: c.z - zAim(t)});
/** hero scale per scene (first-video look: big, bright objects); rings shrink their radius so they still fit the frame */
const KS = XS.map(() => 1.2);
let curX = 0, curK = 1;
const ringK = () => Math.min(1, 440 / (520 * curK));
const on = (P: Pass, z: number) => P === 'R' || (P === 'B') === (z >= ZB);
const at = (g: G, c: Cam, z: number, P: Pass) => pl(g, c, z, P === 'R');
const hz = K3.haze;
const spot = (g: G, c: Cam, t: number, x0: number, z: number, pw: number, a: number, seed: number, h = -1600) => { const x = curX + (x0 - curX) * curK; K3.spotP(g, c, t, x, h, z, x, z, Math.min(pw, 420) * 0.85, 0.8 * a, seed); };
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
const onZ = (g: G, c: Cam, P: Pass, z: number, fn: () => void) => { if (!vis(P, z) || !at(g, c, z, P)) return; g.save(); g.translate(curX, 0); g.scale(curK, curK); g.translate(-curX, 0); fn(); g.restore(); };
const glints = (g: G, t: number, pts: number[][], k: number, seed: number) => pts.forEach((q, i) => D.glint(g, q[0], q[1], q[2] * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.7 + seed)), k * (0.6 + 0.4 * Math.sin(t * 3.1 + i * 2.3 + seed))));
/** a falling coin (world plane): from y0 to the floor with a small bounce */
const fallCoin = (g: G, x: number, y0: number, y1: number, u: number, r: number, L: number) => { if (u <= 0 || u >= 1.4) return; const k = clamp(u); const y = mix(y0, y1, k * k) - (u > 1 ? Math.sin((u - 1) * Math.PI * 2.5) * 14 * (1.4 - u) : 0); D.coin(g, x, y, r, r * 0.26, L, 0.2); };

/* ---------------------------------------------------------------- shared props */
const BLUE = '141,181,255';
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 500) => { g.font = `${w} ${size}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
/** a solid glass sphere on a small round stand (one of the circle); lit 0..1 turns it Electric Blue, glow 0..1 lights it from inside */
const bead = (g: G, x: number, y: number, r: number, L: number, lit = 0, glow = 0) => {
  g.fillStyle = D.col(D.K.dim, L * 1.2); g.beginPath(); g.ellipse(x, y - 6, r * 0.8, r * 0.18, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(x - r * 0.12, y - r * 0.9, r * 0.24, r * 0.86);
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, x, y - r * 1.9, r * 3, 0.32 * glow * L, BLUE));
  const cy = y - r * 1.9, gr = g.createRadialGradient(x - r * 0.35, cy - r * 0.4, r * 0.1, x, cy, r);
  if (lit > 0.5) { gr.addColorStop(0, D.col(D.K.card, L)); gr.addColorStop(0.5, `rgba(141,181,255,${L})`); gr.addColorStop(1, `rgba(57,125,255,${L})`); }
  else { gr.addColorStop(0, D.col(D.K.line, L * 0.9)); gr.addColorStop(0.6, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.dim, L)); }
  g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  g.beginPath(); g.ellipse(x - r * 0.35, cy - r * 0.45, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2); g.fillStyle = `rgba(255,255,255,${0.35 * L})`; g.fill();
};
/** you: a small four-point star on a stand */
const you = (g: G, x: number, y: number, s: number, L: number, a = 1) => {
  g.fillStyle = D.col(D.K.dim, L * 1.2); D.rrect(g, x - 50 * s, y - 16 * s, 100 * s, 16 * s, 6 * s); g.fill(); g.fillRect(x - 6 * s, y - 120 * s, 12 * s, 110 * s);
  halo(g, x, y - 170 * s, 160 * s, 0.45 * a * L, BLUE); O.star4(g, x, y - 170 * s, 60 * s, D.col(D.K.card, L * a));
};
/** a ring of beads around (x, 0): n beads, radius rx, each drawn at its own depth so the ring has real perspective */
const ring = (g: G, c: Cam, P: Pass, x: number, n: number, rx: number, L: number, spin: number, litOf: (i: number) => number, appear: (i: number) => number, r = 46) => {
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * Math.PI * 2, k = appear(i);
    if (k <= 0.01) continue;
    const z = 140 + Math.sin(a) * 260, bx = x + Math.cos(a) * rx * ringK();
    onZ(g, c, P, z, () => { g.save(); g.globalAlpha *= k; bead(g, bx, 0, r, L, litOf(i), litOf(i)); g.restore(); });
  }
};
/** a speech bubble with words */
const say = (g: G, x: number, y: number, w: number, s: string, L: number, k: number, side = 1) => {
  if (k <= 0.01) return;
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(0.7 + 0.3 * clamp(k), 0.7 + 0.3 * clamp(k));
  M.bubble(g, 0, 0, w, 120, L * 0.9, side, 0, 0, 0, 0, 0);
  txt(g, s, 0, 0, 40, D.col(D.K.navy, 1), 600);
  g.restore();
};
/** a ballot box with a slot */
const ballot = (g: G, x: number, L: number) => {
  D.rrect(g, x - 160, -260, 320, 260, 18); const gr = g.createLinearGradient(0, -260, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.2)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = D.col(D.K.navy, L * 1.4); D.rrect(g, x - 90, -270, 180, 20, 8); g.fill();
  g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(x - 160, -140, 320, 10);
};

/* ---------------------------------------------------------------- AD 14 scenes: lit objects on the stage, a new beat every ~2 s */
const win = (t: number, i: number) => t >= LS(i) - 1.4 && (i === NL - 1 || t <= LE(i) + 1.8);
const light = (g: G, c: Cam, t: number, P: Pass, i: number, L: number, pw = 360) => { if (P === 'B') { spot(g, c, t, XS[i], 140, pw, L, 11 + i * 7, -1900); K3.pool(g, c, XS[i], 140, 640, 0.45 * L, '170,200,255'); } };
const PAGES = [{label: 'BUSY'}, {label: 'SOON'}, {label: 'LATER'}, {label: 'NEXT'}];
/** a beat change: 0 before `at`, 1 after (half a second, eased) */
const swapK = (t: number, at0: number, d = 0.5) => sm(t, at0 - d / 2, at0 + d / 2);
/** the outgoing object of a beat: fades and sinks a little */
const leave = (g: G, k: number, fn: () => void, dy = 60) => { if (k >= 0.997) return; g.save(); g.globalAlpha *= 1 - k; g.translate(0, k * dy); fn(); g.restore(); };
/** the incoming object of a beat: grows from its base point with a small overshoot */
const enter = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; const s = 0.55 + 0.45 * back(clamp(k)); g.save(); g.globalAlpha *= clamp(k * 1.7); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(); g.restore(); };
const B = {
  person: wd(1, 'person', 0) - 0.15, almost: wd(1, 'almost', 0.2), things: wd(1, 'things', 0.8),
  motivational: wd(8, 'motivational', 0.2), change8: wd(8, 'change', 0.2),
  figure: wd(9, 'figure', 0) - 0.15, where: wd(9, 'where', 0.3), real: wd(9, 'real', 0.6),
  speech: wd(10, 'speech', 0.3), no2: wd(10, 'no#2', 0) - 0.1, advice: wd(10, 'advice', 0.8),
  challenge: wd(11, 'challenge', 0), thinking: wd(11, 'thinking', 0.4), find: wd(11, 'find', 0) - 0.15,
  life: wd(7, 'life', 0) - 0.25, preparing: wd(7, 'preparing', 0.5),
  theres: wd(13, "there's", 0) - 0.1, help: wd(13, 'help', 0) - 0.1,
  none: wd(14, 'none', 0), follow: wd(14, 'followthrough', 0.7),
};
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: you know what's frustrating? (a lamp flicks on over a notebook of plans)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 360, 150, L); R.notebook(g, XS[i] - 20, -150, 240, L, 1); R.lamp(g, XS[i] + 150, -150, 0.9, L, sm(t, T.frustrating - 0.3, T.frustrating)); }); },
  // 1: watching yourself become the person (a mirror: the star forms inside) / who always almost does things (a door opens a crack, swings back shut)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), k = swapK(t, B.person), id = sm(t, LS(i) + 0.2, B.person - 0.2);
    const op = 0.3 * sm(t, B.person + 0.2, B.person + 0.8) * (1 - sm(t, B.almost, B.things)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => Pl.mirror(g, XS[i], 0, 300, 470, L, (g2, cx, cy, rx) => { halo(g2, cx, cy, rx, 0.6 * id * L, BLUE); O.star4(g2, cx, cy, rx * 0.45 * (0.5 + 0.5 * id), D.col(D.K.card, L * (0.4 + 0.6 * id))); }, 0.3 * id));
      enter(g, XS[i], 0, k, () => R.door(g, XS[i], 0, 300, 560, L, op, op * 3));
    }); },
  // 2: almost started the business (the shop lights flicker on, then off)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), fl = env(t, T.started - 0.1, T.business + 0.3, 0.15) * (0.6 + 0.4 * Math.sin(t * 40)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { D.facade(g, XS[i], 0, 520, 420, L, 0, fl); }); },
  // 3: almost sent the application (an envelope lowers to the tray and stops short)
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), dn = sm(t, T.sent - 0.3, T.application) * (1 - 0.5 * sm(t, T.application + 0.2, T.application + 0.8)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { M.tray(g, XS[i], 0, 360, L); M.envelope(g, XS[i], mix(-560, -200, dn), 280, L, 0); }); },
  // 4: almost had the difficult conversation (typing dots on a phone, then nothing)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), ty = env(t, T.had - 0.2, T.conversation + 0.1, 0.15); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { D.phone(g, XS[i], 0, 250, 500, L); if (ty > 0.01) { g.save(); g.globalAlpha *= ty; M.bubble(g, XS[i] + 40, -330, 230, 90, L, 1, 0, 1, t, 0, 1); g.restore(); } }); },
  // 5: every delay has a reasonable explanation (the calendar keeps flipping; the torn pages pile up beside it)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), u = clamp((t - LS(i)) / Math.max(0.6, LE(i) - LS(i))) * 3, k = Math.min(3, Math.floor(u)); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { E.tearCal(g, XS[i] - 70, -260, 300, 360, PAGES[k], L, u - k, PAGES[Math.min(3, k + 1)]); E.pagePile(g, XS[i] + 230, 0, Math.min(3, u), 170, L); }); },
  // 6: look at the bigger picture: a pattern (tiles keep appearing in a row, then all turn the same way)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), pt = sm(t, T.pattern - 0.4, T.pattern + 0.4); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { for (let k = 0; k < 6; k++) { const a = pop(t, LS(i) + 0.1 + k * 0.32); enter(g, XS[i] + (k - 2.5) * 125, -80, a, () => O.tile(g, XS[i] + (k - 2.5) * 125, -80, 0.72, 0.42, L * (0.8 + 0.2 * pt), 0, pt)); } }); },
  // 7: very good at preparing (the pile of plans grows fast) / for a life you're not actually living (a house, its windows dark)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), n = 2 + 12 * sm(t, LS(i), B.life), k = swapK(t, B.life), wl = 0.6 * env(t, B.life + 0.3, B.life + 0.9, 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { Pl.plinth(g, XS[i], 0, 360, 120, L); for (let j = 0; j < Math.floor(n); j++) R.notebook(g, XS[i] + (D.hsh(j * 2.3) - 0.5) * 30, -120 - j * 26, 250, L * (0.75 + 0.25 * (j % 2)), 1); });
      enter(g, XS[i], 0, k, () => D.house(g, XS[i], 0, 430, L, wl));
    }); },
  // 8: another motivational video (more players pop up behind) / won't change that (they all switch off)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), off = sm(t, B.change8 - 0.2, B.change8 + 0.4); light(g, c, t, P, i, L * (1 - 0.5 * off), 420);
    onZ(g, c, P, 330, () => { [-1, 1].forEach((sd, j) => { const a = pop(t, B.motivational + j * 0.35); enter(g, XS[i] + sd * 300, 0, a, () => V.player(g, XS[i] + sd * 300, 0, 230, 400, L * 0.8 * (1 - 0.6 * off), 1 - off)); }); });
    onZ(g, c, P, 140, () => { V.player(g, XS[i], 0, 300, 520, L * (1 - 0.6 * off), 1 - off); }); },
  // 9: sit down with you, one on one (two chairs face each other) / figure out why you keep stopping where things get real (a puzzle fills, the last piece hovers)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7), cl = sm(t, T.sit - 0.3, T.one + 0.3), k = swapK(t, B.figure); light(g, c, t, P, i, L, 420);
    const pcs = Array.from({length: 12}, (_, j) => {
      if (j < 9) { const t0 = B.figure + 0.2 + j * ((B.where - B.figure - 0.4) / 9), u = sm(t, t0, t0 + 0.4); return {k: t >= t0 ? 1 : 0, dx: (1 - u) * (D.hsh(j + 1) - 0.5) * 520, dy: -(1 - u) * (260 + 200 * D.hsh(j + 4)), rot: (1 - u) * (D.hsh(j + 7) - 0.5) * 2.4}; }
      if (j === 9) return {k: sm(t, B.where - 0.2, B.where + 0.2), dx: 0, dy: -120 + Math.sin(t * 3) * 14, rot: 0.14 * Math.sin(t * 2.1)};
      return {k: 0, dx: 0, dy: 0, rot: 0};
    });
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { O.chair(g, XS[i] - mix(300, 190, cl), 0, 0.85, L); g.save(); g.translate(XS[i] + mix(300, 190, cl), 0); g.scale(-1, 1); O.chair(g, 0, 0, 0.85, L); g.restore(); });
      enter(g, XS[i], 0, k, () => M.puzzle(g, XS[i], 0, 1.1, L, pcs, 0.35 * pulse(t, B.real, 0.4)));
    }); },
  // 10: no rehearsed speech (the megaphone tips over) / no recycled advice (a printer prints the same page, then stops)
  (g, c, t, P) => { const i = 10, L = flick(t, LS(i) - 0.7), tip = sm(t, B.speech - 0.3, B.speech + 0.4), k = swapK(t, B.no2), stop = sm(t, B.advice - 0.1, B.advice + 0.3);
    const cyc = ((t - B.no2) * 1.6) % 1, len = (t < B.advice ? cyc : 1) * 200; light(g, c, t, P, i, L * (1 - 0.3 * stop));
    onZ(g, c, P, 140, () => {
      leave(g, k, () => R.megaphone(g, XS[i], -60 + 40 * tip, 1.3, L * (1 - 0.5 * tip), -0.25 + tip * 1.3));
      enter(g, XS[i], 0, k, () => { R.paper(g, XS[i], -170, 200, len, L * (1 - 0.4 * stop)); R.printer(g, XS[i], 0, L * (1 - 0.35 * stop), (1 - stop) * (0.5 + 0.5 * Math.sin(t * 12))); });
    }); },
  // 11: challenge the thinking behind it (a dusty bulb clears and lights) / find your next three moves (three tiles light one after another)
  (g, c, t, P) => { const i = 11, L = flick(t, LS(i) - 0.7), k = swapK(t, B.find), gl = sm(t, B.thinking - 0.3, B.thinking + 0.4), du = 1 - sm(t, B.challenge, B.thinking + 0.2); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => V.bulb(g, XS[i], 0, 1.25, L, gl, du, t));
      for (let j = 0; j < 3; j++) { const on = sm(t, T.three - 0.2 + j * 0.28, T.three + 0.1 + j * 0.28); enter(g, XS[i] + (j - 1) * 200, -80, sm(t, B.find + j * 0.15, B.find + 0.5 + j * 0.15), () => O.tile(g, XS[i] + (j - 1) * 200, -80 - 40 * on, 1.05, 1 - on, L, on, on)); }
    }); },
  // 12: just ten dollars (coins drop onto a stack, then the price)
  (g, c, t, P) => { const i = 12, L = flick(t, LS(i) - 0.7), k = pop(t, T.ten - 0.2), n = 1 + Math.floor(5 * sm(t, LS(i) - 0.3, T.ten)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { D.stack(g, XS[i] - 160, 0, n, 70, 18, L, 0.3); if (k > 0.01) D.pill(g, XS[i] + 110, -260, '$10', k, 3.2 * k, 44, true); }); },
  // 13: at the end (an hourglass runs out) / something else I want to offer you (a glowing box) / to help you keep building (bricks stack up beside it)
  (g, c, t, P) => { const i = 13, L = flick(t, LS(i) - 0.7), k = swapK(t, B.theres), u = sm(t, LS(i) - 0.3, B.theres), gl = sm(t, T.something - 0.2, T.building + 0.3), mv = sm(t, B.help - 0.2, B.help + 0.4); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => Pl.hourglass(g, XS[i], -190, 1.25, 0, 1 - u, u, L, t));
      enter(g, XS[i] - 150 * mv, 0, k, () => { if (gl > 0.01) halo(g, XS[i] - 150 * mv, -170, 260, 0.5 * gl * L, BLUE); R.cube(g, XS[i] - 150 * mv, -150, 220, L, gl, 1); });
      for (let j = 0; j < 6; j++) { const r = Math.floor(j / 2), bx = XS[i] + 150 + (j % 2) * 120 + (r % 2) * 30, d = drop(t, B.help + 0.1 + j * 0.22); if (t > B.help + 0.1 + j * 0.22) O.brick(g, bx, -r * 62 - (1 - d) * 500, 112, 58, L, j === 5 ? sm(t, LE(i) - 0.5, LE(i)) : 0, clamp(d * 3)); }
    }); },
  // 14: all the potential (a full meter beside the rocket) / none of the follow-through (it drains; the rocket only sputters, then lifts)
  (g, c, t, P) => { const i = 14, L = flick(t, LS(i) - 0.7), lift = sm(t, LE(i) - 0.2, LE(i) + 1.6), lv = 1 - sm(t, B.none, B.follow); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { Pl.meter(g, XS[i] + 230, 0, 400, lv, L, 14); R.rocket(g, XS[i] - 90, -lift * 260, 1.15, L, 0.4 + 0.6 * lift, 0.4 + 0.6 * lift); }); },
  // 15: click see details (a lit button)
  (g, c, t, P) => { const i = 15, L = flick(t, LS(i) - 0.7), k = pop(t, LS(i)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { if (k > 0.01) D.pill(g, XS[i], -280, 'See details', k, 2.8 * k, 40, true); }); },
];
const third = (i: number, k: number, extra = 0) => LS(i) + ((LE(i) + extra - LS(i)) / 3) * k;
const EV: number[][] = [
  [LS(0) + 0.1, T.frustrating], [LS(1), B.person, B.almost], [T.started], [T.application], [T.conversation],
  [LS(5), third(5, 1), third(5, 2)], [LS(6) + 0.2, T.pattern], [LS(7), B.life], [LS(8), B.motivational, B.change8],
  [LS(9), T.one, B.figure, B.real], [B.speech, B.no2, B.advice], [LS(11), B.thinking, B.find, T.three], [T.ten],
  [LS(13), B.theres, B.help], [LS(14), B.none, LE(14)], [LS(15) + 0.1],
];
/* ---------------------------------------------------------------- dazzle: little moments of light on every scene
 * at every beat (EV): a burst of tiny four-point stars and a soft flash, a ripple of light across the stage floor,
 * a light sweep across the new object, and now and then a comet behind the scene. Always: glints that twinkle on and
 * off around the object, and fine dust rising in the spotlight. */
const easeO = (u: number) => 1 - (1 - u) * (1 - u);
const dazzle = (g: G, c: Cam, t: number, P: Pass, i: number) => {
  const x = XS[i], ev = EV[i] || [];
  if (P === 'B') onZ(g, c, P, 230, () => V.lighter(g, () => {
    for (let k = 0; k < 16; k++) { const h1 = hsh(i * 13 + k * 3.7), h2 = hsh(i * 7 + k * 5.1), y = -(((t - LS(i)) * (30 + 40 * h2) + h1 * 900) % 900), a = 0.3 * Math.sin(Math.PI * (-y / 900)) * (0.5 + 0.5 * Math.sin(t * 2 + k)); if (a > 0.01) D.glowDot(g, x + (h1 - 0.5) * 340 * (0.6 + 0.4 * (-y / 900)), y, 7 + 5 * h2, a, '200,220,255'); }
    ev.forEach((e, j) => { const u = (t - e) / 1.15; if (u <= 0 || u >= 1) return; const rx = 120 + 560 * easeO(u); g.beginPath(); g.ellipse(x, 0, rx, rx * 0.09, 0, 0, Math.PI * 2); g.strokeStyle = `rgba(141,181,255,${0.55 * (1 - u) * (1 - u)})`; g.lineWidth = 3.5; g.stroke(); });
    ev.forEach((e, j) => { if ((i + j) % 3) return; const u = (t - e - 0.25) / 0.8; if (u <= 0 || u >= 1) return; const sd = (i + j) % 2 ? 1 : -1, x0 = x - sd * 1100, y0 = -1500, x1 = x + sd * 1100, y1 = -950, hx = mix(x0, x1, easeO(u)), hy = mix(y0, y1, easeO(u)), tx = mix(x0, x1, Math.max(0, easeO(u) - 0.22)), ty = mix(y0, y1, Math.max(0, easeO(u) - 0.22));
      const gr = g.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(141,181,255,0)'); gr.addColorStop(1, `rgba(220,232,255,${0.8 * Math.sin(Math.PI * u)})`); g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke(); g.lineCap = 'butt'; D.glowDot(g, hx, hy, 40, 0.5 * Math.sin(Math.PI * u), '200,220,255'); });
  }));
  if (P === 'F') onZ(g, c, P, 120, () => {
    for (let j = 0; j < 5; j++) { const a = Math.pow(Math.max(0, Math.sin(t * (1.3 + 0.3 * j) + j * 2.1 + i * 1.3)), 8); if (a > 0.02) D.glint(g, x + (hsh(i * 7 + j * 3.3) - 0.5) * 460, -60 - hsh(i * 3 + j * 5.7) * 440, 24 + 10 * hsh(j + i), 0.9 * a); }
    ev.forEach((e, j) => {
      const u = (t - e) / 0.95; if (u <= 0 || u >= 1) return;
      V.lighter(g, () => D.glowDot(g, x, -230, 300, 0.22 * (1 - u) * (1 - u), '170,200,255'));
      for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2 + hsh(e * 10 + k) * 0.5, d = (70 + 330 * hsh(k * 2.3 + j)) * easeO(u); D.glint(g, x + Math.cos(an) * d, -230 + Math.sin(an) * d * 0.8 - 50 * u, (16 + 10 * hsh(k + 4)) * (1 - 0.6 * u), Math.pow(1 - u, 1.4)); }
      const s = (t - e - 0.1) / 0.75; if (s > 0 && s < 1) V.lighter(g, () => { const bx = x - 420 + 840 * easeO(s), gr = g.createLinearGradient(bx - 70, 0, bx + 70, 0); gr.addColorStop(0, 'rgba(200,220,255,0)'); gr.addColorStop(0.5, `rgba(200,220,255,${0.13 * Math.sin(Math.PI * s)})`); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.save(); g.transform(1, 0, -0.35, 1, 0, 0); g.fillStyle = gr; g.fillRect(bx - 70 - 210, -600, 140, 600); g.restore(); });
    });
  });
};
const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) { f(g, c, t, P); dazzle(g, c, t, P, i); } });



/** the floor line: one per depth that is on screen (scenes that share a depth share it) */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  const depths = Array.from(new Set(ZST));
  for (const z of depths) {
    let a = 0;
    ZST.forEach((zz, i) => { if (zz === z) a = Math.max(a, i === 0 ? 1 - sm(t, LE(0) + 1.2, LE(0) + 1.8) : sm(t, LS(i) - 1.4, LS(i) - 0.6) * (i === NL - 1 ? 1 : 1 - sm(t, LE(i) + 1.2, LE(i) + 1.8))); });
    if (a <= 0.003 || !pl(g, {...c, z: c.z - z}, 0)) continue;
    g.globalAlpha = fa * a;
    const lg = g.createLinearGradient(XMIN, 0, XEND, 0);
    lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.08, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.92, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
    g.fillStyle = lg; g.fillRect(XMIN, -1.2, XEND + 3500, 2.4);
  }
  g.globalAlpha = 1; scr(g);
};

/* ---------------------------------------------------------------- the far layer: out-of-focus glass beads drifting in the dark */
const DRAFTS = Array.from({length: 18}, (_, i) => {
  const h = (k: number) => hsh(i * 3.71 + k * 1.93 + 0.4);
  return {x: -4000 + ((XEND + 5000) * (i + 0.2 + 0.6 * h(1))) / 18, y: -380 - 1300 * h(2), z: 2400 + 1300 * h(3), w: 220 + 160 * h(4), a0: (h(5) - 0.5) * 1.2, sp: (h(6) - 0.5) * 0.3, seed: i, blue: h(7) > 0.75};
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
    // far glass beads drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.32 : 0.16) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.globalAlpha = 1;
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(6) - 0.4, LE(6) + 0.6, 0.5);

/* ---------------------------------------------------------------- render one instant of the world */
const drawPass = (g: G, t: number, c: Cam, P: 'B' | 'F') => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') K3.motes(g, sh(c, t), t, XMIN, XEND + 600, 0.8 * fa, 3);
  else floor(g, c, t);
  SCENES.forEach((s, i) => { if (i && ZST[i] > ZST[i - 1] && t < LE(i - 1) + 0.05) return; curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, P); g.globalAlpha = 1; } }); curX = 0; curK = 1;
  scr(g);
  if (P === 'F') K3.bokeh(g, sh(c, t), t, XMIN, XEND + 700, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  SCENES.forEach((s, i) => { if (i && ZST[i] > ZST[i - 1] && t < LE(i - 1) + 0.05) return; curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, 'R'); g.globalAlpha = 1; } }); curX = 0; curK = 1;
  scr(g);
  const fy = proj(sh(c, t), c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, sh(c, t), XMIN, XEND, 1 - sm(t, AT - 0.3, AT + 0.9));
  g.globalCompositeOperation = 'source-over';
};
const camSpeed = (t: number) => {
  const a = sh(cam(t), t), b = sh(cam(t - 1 / 60), t - 1 / 60), Sa = F / Math.max(300, -a.z), Sb = F / Math.max(300, -b.z);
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
    farLayer(cx(bufs.far), sh(cam(t), t), tw);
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
  {lines: [line(1, [['Always', 'always'], ['almost.', 'almost']])], accent: ['almost.'], out: LE(1) + 0.15, y: 240, Z: 112},
  {lines: [line(7, [['Preparing', 'preparing'], ['for', 'for'], ['a', 'a']]), line(7, [['life', 'life'], ["you're", "you're#2"], ['not', 'not'], ['living.', 'living']])], accent: ['living.'], out: LE(7) + 0.15, y: 240, Z: 96},
  {lines: [line(9, [['One', 'one'], ['on', 'on'], ['one.', 'one#2']])], accent: ['one.'], out: LE(9) + 0.15, y: 240, Z: 112},
  {lines: [line(11, [['Your', 'your'], ['next', 'next']]), line(11, [['three', 'three'], ['moves.', 'moves']])], accent: ['moves.'], out: LE(11) + 0.15, y: 240, Z: 108},
  {lines: [line(12, [['Just', 'just'], ['$10.', 'ten']])], accent: ['$10.'], out: LE(12) + 0.15, y: 240, Z: 120},
  {lines: [line(15, [['Click', 'click'], ['See', 'see']]), line(15, [['Details.', 'details']])], accent: ['Details.'], out: AT - 0.35, y: 240, Z: 112},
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
    const s = {x: 540, y: 1080};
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
export const Ad14v4: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const fontsOk = useReelFonts();
  const ready = fontsOk;
  const laid = useMemo(() => (ready ? CAPS.map(layout) : []), [ready]);
  const tc = shutWarp(t, AT);
  const off = shutOff(t, AT);
  const lt = laid.length ? lightAt(t, laid) : null;
  const trail = lt ? Array.from({length: 7}, (_, i) => lightAt(t - i * 0.022, laid)).filter((q): q is {x: number; y: number; a: number} => !!q).map((q) => ({x: q.x, y: q.y})) : [];
  const skyCam = (tt: number) => { const t2 = Math.min(tt, AT + 2), c = cam(t2), za = zAim(t2); return {x: c.x * 0.16, y: c.y * 0.16, z: (c.z - za + 1000) * -0.00045 - za * 0.00003}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62 + 0.55 * env(t, FLY0 - 0.4, FLY1 + 0.25, 0.3)} trail={trail} id="ad14" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
