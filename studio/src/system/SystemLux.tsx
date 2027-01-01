/* DESIGN YOUR LIFE LIKE A SYSTEM v2 (@themhos short). The house stage: lit objects on one glossy floor, banner stars,
 * the camera holds one position while objects swap in place and moves right only a few times; a new object beat
 * every ~2 s; headlines written by the light; the house voice and score. Objects only. */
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
const NL = 10;
const AT = LE(NL - 1) + 0.95;
export const SYSTEMLUX_SECONDS = AT + SHUT.end;
export const T = {
  open: wd(0, 'open', 0.05), laptop: wd(0, 'laptop', 0.15), eight: wd(0, 'eight', 0.25), twenty: wd(0, 'twenty', 0.55), minutes: wd(0, 'minutes', 0.65), deciding: wd(0, 'deciding', 0.75),
  half: wd(1, 'half', 0.2), decided: wd(1, 'decided', 0.6), tomorrow: wd(1, 'tomorrow', 0.85),
  business: wd(2, 'business', 0.3),
  monday: wd(3, 'monday', 0.4), tuesday: wd(3, 'tuesday', 0.55), wednesday: wd(3, 'wednesday', 0.7), thursday: wd(3, 'thursday', 0.85),
  decision: wd(4, 'decision', 0.5), sunday: wd(4, 'sunday', 0.9),
  payday: wd(5, 'payday', 0.6),
  bag: wd(6, 'bag', 0.1), phone: wd(6, 'phone', 0.4), drawer: wd(6, 'drawer', 0.6),
  solving: wd(7, 'solving', 0.6), twice: wd(7, 'twice', 0.95),
  over: wd(8, 'over', 0.4), system: wd(8, 'system', 0.7), less: wd(8, 'less', 0.85),
  build: wd(9, 'build', 0.55), easy: wd(9, 'easy', 0.95),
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
const MOVE: ('S' | 'R')[] = ['S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R'];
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

/* ---------------------------------------------------------------- DESIGN YOUR LIFE LIKE A SYSTEM scenes: lit objects, a new beat every ~2 s */
const win = (t: number, i: number) => t >= LS(i) - 1.4 && (i === NL - 1 || t <= LE(i) + 1.8);
const light = (g: G, c: Cam, t: number, P: Pass, i: number, L: number, pw = 360) => { if (P === 'B') { spot(g, c, t, XS[i], 140, pw, L, 11 + i * 7, -1900); K3.pool(g, c, XS[i], 140, 640, 0.45 * L, '170,200,255'); } };
const swapK = (t: number, at0: number, d = 0.5) => sm(t, at0 - d / 2, at0 + d / 2);
const leave = (g: G, k: number, fn: () => void, dy = 60) => { if (k >= 0.997) return; g.save(); g.globalAlpha *= 1 - k; g.translate(0, k * dy); fn(); g.restore(); };
const enter = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; const s = 0.55 + 0.45 * back(clamp(k)); g.save(); g.globalAlpha *= clamp(k * 1.7); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(); g.restore(); };
/** a dark glass card standing up, with a label; lit 0..1 turns it blue */
const glass = (g: G, x: number, y: number, w: number, h: number, L: number, lit: number, top = '', sub = '') => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - h / 2, w * 1.5, 0.3 * lit * L, BLUE));
  D.rrect(g, x - w / 2, y - h, w, h, 22);
  const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, D.col(D.K.deep, L)); gr.addColorStop(1, D.col(D.K.navy, L)); g.fillStyle = gr; g.fill();
  if (lit > 0.01) { g.save(); g.globalAlpha *= lit * 0.55; g.fillStyle = D.K.b3; g.fill(); g.restore(); }
  g.strokeStyle = lit > 0.5 ? `rgba(${BLUE},${0.9 * L})` : D.col(D.K.line, L, 0.35); g.lineWidth = 3; g.stroke();
  if (top) txt(g, top, x, y - h + h * 0.3, h * 0.16, D.col(D.K.card, L), 600);
  if (sub) txt(g, sub, x, y - h + h * 0.62, h * 0.1, lit > 0.5 ? D.col(D.K.card, L) : D.col(D.K.mid, L), 500);
};
const belt = (g: G, x: number, w: number, L: number, u: number) => {
  g.fillStyle = D.col(D.K.dim, L); D.rrect(g, x - w / 2, -70, w, 50, 25); g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 14; i++) { const px = x - w / 2 + 25 + (((i / 14) * (w - 50) + u * 60) % (w - 50)); g.fillStyle = D.col(D.K.grey, L); g.fillRect(px, -66, 4, 42); }
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2 + 40, -20, 24, 20); g.fillRect(x + w / 2 - 64, -20, 24, 20);
};
const parcel = (g: G, x: number, y: number, s: number, L: number, lit = 0) => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - 50 * s, 160 * s, 0.25 * lit * L, BLUE));
  D.rrect(g, x - 60 * s, y - 100 * s, 120 * s, 100 * s, 10 * s);
  const gr = g.createLinearGradient(0, y - 100 * s, 0, y); gr.addColorStop(0, D.col(D.K.card, L * 0.85)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.7 * L})`; g.fillRect(x - 8 * s, y - 100 * s, 16 * s, 100 * s);
};
const switchT = (g: G, x: number, y: number, s: number, on: number, L: number) => {
  D.rrect(g, x - 70 * s, y - 40 * s, 140 * s, 80 * s, 40 * s); g.fillStyle = on > 0.5 ? `rgba(57,125,255,${0.85 * L})` : D.col(D.K.dim, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3 * s; g.stroke();
  g.beginPath(); g.arc(x + mix(-30, 30, on) * s, y, 30 * s, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
};
const lock = (g: G, x: number, y: number, s: number, shut: number, L: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, -70 - 30 * (1 - shut), 46, Math.PI, 0); g.lineTo(46, -60 - 30 * (1 - shut)); g.moveTo(-46, -70 - 30 * (1 - shut)); g.lineTo(-46, -60); g.strokeStyle = D.col(D.K.line, L); g.lineWidth = 16; g.stroke();
  D.rrect(g, -70, -70, 140, 110, 18); const gr = g.createLinearGradient(0, -70, 0, 40); gr.addColorStop(0, D.col(D.K.card, L * 0.9)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(0, -22, 12, 0, Math.PI * 2); g.fillStyle = D.col(D.K.dim, L); g.fill();
  g.restore();
};
const jarS = (g: G, x: number, w: number, h: number, fill: number, L: number) => {
  const f = clamp(fill) * (h - 40);
  if (f > 1) { D.rrect(g, x - w / 2 + 14, -14 - f, w - 28, f, 16); const gr = g.createLinearGradient(0, -f, 0, 0); gr.addColorStop(0, D.col(D.K.glow, L)); gr.addColorStop(1, D.col(D.K.b3, L)); g.fillStyle = gr; g.globalAlpha *= 0.85; g.fill(); g.globalAlpha /= 0.85; }
  D.rrect(g, x - w / 2, -h, w, h, 30); g.strokeStyle = D.col(D.K.line, L, 0.7); g.lineWidth = 5; g.stroke();
  g.fillStyle = D.col(D.K.grey, L); D.rrect(g, x - w / 2 - 10, -h - 34, w + 20, 34, 10); g.fill();
};
const doorS = (g: G, x: number, w: number, h: number, open: number, L: number) => {
  V.lighter(g, () => D.glowDot(g, x, -h / 2, w * 0.9, 0.25 * open * L, '214,228,255'));
  g.fillStyle = `rgba(214,228,255,${0.18 * open * L})`; g.fillRect(x - w / 2, -h, w, h);
  g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 10; g.strokeRect(x - w / 2, -h, w, h);
  const pw = w * (1 - 0.75 * open); g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2 + 5, -h + 5, pw - 5, h - 5);
  g.beginPath(); g.arc(x - w / 2 + pw - 24, -h * 0.48, 9, 0, Math.PI * 2); g.fillStyle = D.col(D.K.line, L); g.fill();
};
const gymBag = (g: G, x: number, s: number, L: number) => {
  g.save(); g.translate(x, 0); g.scale(s, s);
  g.beginPath(); g.arc(0, -150, 70, Math.PI, 0); g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 12; g.stroke();
  D.rrect(g, -150, -150, 300, 150, 60); const gr = g.createLinearGradient(0, -150, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.3)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(-150, -90, 300, 14);
  g.restore();
};
const drawerS = (g: G, x: number, w: number, h: number, open: number, L: number) => {
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2, -h, w, h);
  g.strokeStyle = D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.strokeRect(x - w / 2, -h, w, h);
  const dy = -h * 0.55, dh = h * 0.4, out = open * 120;
  D.rrect(g, x - w / 2 + 16 + out * 0.15, dy - dh / 2 - out * 0.25, w - 32, dh, 8); g.fillStyle = D.col(D.K.grey, L); g.fill();
  g.fillStyle = D.col(D.K.line, L); g.fillRect(x - 40 + out * 0.15, dy - out * 0.25 - 6, 80, 12);
};
const stampS = (g: G, x: number, press: number, L: number) => {
  const y = -330 + 230 * press;
  g.fillStyle = D.col(D.K.line, L * 0.8); D.rrect(g, x - 40, y - 200, 80, 140, 30); g.fill();
  g.fillStyle = D.col(D.K.grey, L); g.fillRect(x - 100, y - 60, 200, 50);
  g.fillStyle = `rgba(57,125,255,${0.9 * L})`; g.fillRect(x - 90, y - 10, 180, 14);
};
const domino = (g: G, x: number, ang: number, L: number, lit = 0) => {
  g.save(); g.translate(x + 30, 0); g.rotate(ang); g.translate(-30, 0);
  D.rrect(g, -30, -220, 60, 220, 10); const gr = g.createLinearGradient(0, -220, 0, 0); gr.addColorStop(0, D.col(lit > 0.5 ? D.K.glow : D.K.card, L * 0.9)); gr.addColorStop(1, D.col(D.K.line, L * 0.55)); g.fillStyle = gr; g.fill();
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(-22, -112, 44, 5);
  g.restore();
};
const B = {
  spend: wd(0, 'spend', 0.4), how: wd(2, 'a#2|a', 0.2) - 0.15, so2: wd(2, 'so', 0.8) - 0.1,
  week: wd(3, 'monday', 0.4) - 0.35, building: wd(3, 'building', 0.2), debate: wd(4, 'debate', 0.2), the4: wd(4, 'the', 0.5) - 0.15,
  just7: wd(7, "you're#2", 0.5) - 0.15, whole: wd(7, 'whole', 0.3), relying: wd(9, 'relying', 0.2),
};
const LAB = ['PRODUCT', 'CONTENT', 'EMAILS', 'STORE'];
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: you open the laptop at 8 p.m. (the lid opens, 20:00) / and spend twenty minutes (the clock runs) / deciding what to work on (four options circle faster and faster)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05), lid = sm(t, T.open - 0.3, T.laptop + 0.4), opts = sm(t, B.spend - 0.2, B.spend + 0.5), clk = sm(t, T.twenty - 0.2, LE(0) - 0.2), sp = 1.2 + 2.6 * sm(t, T.deciding - 0.3, LE(0)); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      M.laptop(g, XS[i], 0, 1.0, lid, L, BRW, t);
      if (opts > 0.01) for (let j = 0; j < 4; j++) { const a = (t - B.spend) * sp + j * Math.PI / 2, x = XS[i] + Math.cos(a) * 330, y = -720 + Math.sin(a) * 90; g.save(); g.globalAlpha *= opts * (0.55 + 0.45 * (Math.sin(a) + 1) / 2); glass(g, x, y + 70, 220, 140, L, 0, LAB[j]); g.restore(); }
      if (P !== 'R') D.pill(g, XS[i], 80, clk > 0.01 ? `20:${String(Math.round(20 * clk)).padStart(2, '0')}` : '20:00', pop(t, T.eight - 0.3), 1.2, 32, true);
    }); },
  // 1: then it's half nine (21:30) / and you've decided (the lid closes) / tomorrow (the plan card slides away)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), shut = sm(t, T.decided - 0.4, T.decided + 0.3), away = sm(t, T.tomorrow - 0.1, T.tomorrow + 1.2); light(g, c, t, P, i, L * (1 - 0.3 * shut), 460);
    onZ(g, c, P, 140, () => {
      M.laptop(g, XS[i], 0, 1.0, 1 - shut, L, BRW, t);
      g.save(); g.globalAlpha *= pop(t, T.tomorrow - 0.4) * (1 - away); glass(g, XS[i] + 120 + away * 600, -560 - away * 120, 300, 170, L, 0.4, 'TOMORROW'); g.restore();
      if (P !== 'R') D.pill(g, XS[i], 80, '21:30', pop(t, T.half - 0.3), 1.2, 32, true);
    }); },
  // 2: here's how I see it (a magnifier turns to you) / a business doesn't reinvent its process (a conveyor runs the same way) / so why do you? (a book flips back to a blank page)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), k1 = swapK(t, B.how), k2 = swapK(t, B.so2), u = (t - B.how) * 1.2; light(g, c, t, P, i, L, 520);
    onZ(g, c, P, 140, () => {
      leave(g, k1, () => { Pl.plinth(g, XS[i], 0, 300, 110, L); Pl.magnifier(g, XS[i] - 20, -330, 150, 0.8 + 0.5 * Math.sin((t - LS(i)) * 1.6), L); });
      if (k1 > 0.003 && k2 < 0.997) leave(g, k2, () => enter(g, XS[i], 0, k1, () => { belt(g, XS[i], 900, L, u); for (let j = 0; j < 4; j++) { const px = XS[i] - 470 + (((j * 235) + u * 160) % 940), edge = Math.min(1, (px - (XS[i] - 470)) / 80, (XS[i] + 470 - px) / 80); g.save(); g.globalAlpha *= clamp(edge); parcel(g, px, -70, 1.1, L, 0.3); g.restore(); } }));
      enter(g, XS[i], 0, k2, () => O.book(g, XS[i], 0, 1.3, L, 0.3, ((t - B.so2) * 2.2) % 1));
    }); },
  // 3: someone building an online store (the shop front rises) / with a set week: Monday product, Tuesday content, Wednesday marketing, Thursday the store (the cards light one by one)
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), k = swapK(t, B.week), up = sm(t, B.building - 0.2, B.building + 1.0), fl = 0.5 * env(t, B.building + 1.0, B.week - 0.2, 0.3);
    const days = [T.monday, T.tuesday, T.wednesday, T.thursday], D4 = ['MON', 'TUE', 'WED', 'THU'], W4 = ['Product', 'Content', 'Marketing', 'Store']; light(g, c, t, P, i, L, 600);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => grow(g, XS[i], 0, up, () => D.facade(g, XS[i], 0, 520, 420, L, 0, fl)));
      for (let j = 0; j < 4; j++) { const x = XS[i] + (j - 1.5) * 240, lit = sm(t, days[j] - 0.2, days[j] + 0.2) * (1 - (j < 3 ? sm(t, days[j + 1] - 0.2, days[j + 1] + 0.2) * 0.6 : 0)); enter(g, x, 0, sm(t, B.week + j * 0.12, B.week + 0.5 + j * 0.12), () => glass(g, x, -lit * 60, 215, 300, L, lit, D4[j], t > days[j] - 0.1 ? W4[j] : '')); }
    }); },
  // 4: no debate at 8 p.m. (two bubbles argue, then vanish) / the decision was made on Sunday (a switch set, padlocked)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), k = swapK(t, B.the4), on = sm(t, T.decision - 0.3, T.decision + 0.1), lk = sm(t, T.sunday - 0.4, T.sunday); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { [-1, 1].forEach((sd, j) => { const a = pop(t, B.debate - 0.3 + j * 0.3); if (a > 0.01) { g.save(); g.globalAlpha *= clamp(a); M.bubble(g, XS[i] + sd * 150, -380 + j * 120 + Math.sin(t * 5 + j) * 8, 260, 110, L, sd, j, 1, t, 0, 1); g.restore(); } }); });
      enter(g, XS[i], 0, k, () => { halo(g, XS[i] - 120, -300, 260, 0.35 * on * L, BLUE); g.fillStyle = D.col(D.K.dim, L); D.rrect(g, XS[i] - 260, -420, 280, 420, 26); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.stroke(); switchT(g, XS[i] - 120, -260, 1.4, on, L); lock(g, XS[i] + 170, 0, 1.3, lk, L); if (P !== 'R') D.pill(g, XS[i] + 170, -330, 'SUN', pop(t, T.sunday - 0.3), 1.1, 30, true); });
    }); },
  // 5: same with money: the savings leave on payday, automatically (coins pay into a jar on their own)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), go = sm(t, T.payday - 0.3, T.payday), fill = sm(t, T.payday, LE(i) + 1.2); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      g.strokeStyle = D.col(D.K.grey, L); g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(XS[i] - 520, -820); g.lineTo(XS[i] - 120, -820); g.quadraticCurveTo(XS[i], -820, XS[i], -700); g.stroke(); g.lineCap = 'butt';
      if (go > 0.01) for (let j = 0; j < 4; j++) { const u = ((t - T.payday) * 1.3 + j / 4) % 1; if (t < T.payday + j * 0.19) continue; D.coin(g, XS[i], mix(-690, -40 - fill * 300, u), 46, 12, L, 0.6 * Math.sin(Math.PI * u)); }
      D.stack(g, XS[i], 0, 2 + Math.floor(11 * fill), 92, 20, L, 0.35);
      if (P !== 'R') D.pill(g, XS[i], 80, 'PAYDAY', pop(t, T.payday - 0.3), 1.1, 30, true);
    }); },
  // 6: gym bag by the door. phone in a drawer while you work.
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), kb = pop(t, T.bag - 0.3), op = sm(t, T.phone - 0.4, T.phone) * (1 - sm(t, T.drawer + 0.3, T.drawer + 0.8)), dP = sm(t, T.phone - 0.1, T.drawer + 0.3); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 300, () => doorS(g, XS[i] - 230, 340, 720, 0.6, L * 0.9));
    onZ(g, c, P, 140, () => {
      if (kb > 0.01) { g.save(); g.translate(XS[i] - 230, 0); g.scale(kb, kb); gymBag(g, 0, 0.8, L); g.restore(); }
      drawerS(g, XS[i] + 270, 300, 360, op, L);
      if (dP > 0.01 && dP < 0.99) { g.save(); g.globalAlpha *= 1 - sm(dP, 0.8, 1); D.phone(g, XS[i] + 280, mix(-700, -230, dP), 90, 170, L, (g2, w, h) => { g2.fillStyle = 'rgba(23,29,41,1)'; g2.fillRect(0, 0, w, h); }); g.restore(); }
    }); },
  // 7: you're not automating your whole life (a house whose lights switch on and off by themselves) / just not solving the same problem twice (solve it once, stamp it every time)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), k = swapK(t, B.just7), run = sm(t, T.solving - 0.4, T.solving), kk = Math.max(0, (t - T.solving + 0.4) * 1.4), ph = kk % 1, press = run > 0 ? Math.max(0, Math.sin(ph * Math.PI * 2 - 0.6)) ** 3 : 0; light(g, c, t, P, i, L, 480);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => D.house(g, XS[i], 0, 440, L, (Math.sin((t - LS(i)) * 9) > 0 ? 0.8 : 0.1) * sm(t, B.whole - 0.3, B.whole)));
      enter(g, XS[i], 0, k, () => {
        for (let j = -1; j < 4; j++) { const x = XS[i] - 600 + (j + ph * run) * 300 + 300, marked = x > XS[i] + 20; if (x < XS[i] - 560 || x > XS[i] + 560) continue; D.rrect(g, x - 110, -40, 220, 34, 6); g.fillStyle = D.col(D.K.card, L * 0.75); g.fill(); if (marked && run > 0.5) { g.fillStyle = `rgba(57,125,255,${0.85 * L})`; g.fillRect(x - 80, -30, 160, 12); } }
        stampS(g, XS[i], press * run, L);
        if (pulse(t, T.twice, 0.4) > 0.05) halo(g, XS[i], -60, 180, 0.4 * pulse(t, T.twice, 0.4) * L, BLUE);
      });
    }); },
  // 8: discipline asks you to make the right call over and over (twelve switches flicking) / a good system asks you less often (they become one)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), merge = sm(t, T.system - 0.3, T.less + 0.3); light(g, c, t, P, i, L, 560);
    onZ(g, c, P, 140, () => {
      for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
        const j = r * 4 + q, x0 = XS[i] + (q - 1.5) * 200, y0 = -180 - r * 170, x = mix(x0, XS[i], merge), y = mix(y0, -350, merge), a = pop(t, LS(i) - 0.2 + j * 0.08);
        const on = t > LS(i) + 0.6 ? (Math.sin(t * (4 + 0.6 * (t - LS(i))) + j * 1.7) > 0 ? 1 : 0) : 0;
        if (a <= 0.01) continue; g.save(); g.globalAlpha *= clamp(a) * (j === 5 ? 1 : 1 - merge); switchT(g, x, y, 0.9 + (j === 5 ? 0.8 * merge : 0), j === 5 && merge > 0.5 ? 1 : on * (1 - merge), L); g.restore();
      }
      halo(g, XS[i], -350, 260, 0.4 * merge * L, BLUE);
    }); },
  // 9: stop relying on perfect decisions (a die keeps rolling) / build a life where the good ones come easy (one push, and the dominoes run on their own)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7), t0 = T.build - 0.2, k = swapK(t, t0 - 0.2), rl = (t - LS(i)) * 5; light(g, c, t, P, i, L, 560);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => Pl.die(g, XS[i] + Math.sin(rl * 0.3) * 160, -110 - Math.abs(Math.sin(rl * 0.6)) * 160, 210, rl * 0.9, 1 + (Math.floor(rl * 0.6) % 6), L));
      enter(g, XS[i], 0, k, () => { for (let j = 0; j < 7; j++) { const x = XS[i] - 480 + j * 140, f = sm(t, t0 + j * 0.22, t0 + j * 0.22 + 0.32), last = j === 6; domino(g, x, last ? 0 : f * 1.0, L, last ? sm(t, T.easy - 0.4, T.easy) : f); } halo(g, XS[i] + 420, -110, 220, 0.45 * sm(t, T.easy - 0.4, T.easy + 0.6) * L, BLUE); });
    }); },
];
/* ---------------------------------------------------------------- LUX: the millionaire world behind the stage (client, 1 Jan 2027:
 * "premium, cinematic... luxury penthouses, city views at sunrise, sophisticated interiors"). House palette only; drawn on a far
 * depth plane so it parallaxes and sits soft behind the lit objects. dawn 0..1 runs across the film. */
const LX = (a: number) => Math.max(0, Math.min(1, a));
const hs = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a penthouse's floor-to-ceiling glass wall over the city, the sun coming up (x = centre, y = floor line) */
const skyline = (g: G, x: number, y: number, w: number, h: number, L: number, dawn: number, t: number) => {
  const l = x - w / 2, top = y - h, hz = y - h * 0.34, d = LX(dawn);
  g.save(); g.beginPath(); g.rect(l, top, w, h); g.clip();
  const sk = g.createLinearGradient(0, top, 0, hz);
  sk.addColorStop(0, `rgba(11,14,20,${0.95 * L})`);
  sk.addColorStop(0.55, `rgba(${23 + 20 * d},${29 + 40 * d},${41 + 80 * d},${0.9 * L})`);
  sk.addColorStop(1, `rgba(${57 + 84 * d},${125 + 56 * d},${255},${(0.35 + 0.5 * d) * L})`);
  g.fillStyle = sk; g.fillRect(l, top, w, hz - top + 2);
  // the sun: a pale disc rising behind the towers, a long soft bloom
  const sx = x + w * 0.12, sy = hz + 40 - 260 * d, sr = 46;
  const bl = g.createRadialGradient(sx, sy, 0, sx, sy, w * 0.55); bl.addColorStop(0, `rgba(141,181,255,${0.45 * d * L})`); bl.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = bl; g.fillRect(l, top, w, h);
  g.fillStyle = `rgba(233,238,246,${(0.25 + 0.7 * d) * L})`; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  // towers: two rows, the far row paler
  for (let row = 0; row < 2; row++) {
    const n = row ? 16 : 11, base = hz + (row ? 0 : 60), bw = w / n;
    for (let i = 0; i < n; i++) {
      const bh = (row ? 120 : 190) + hs(i * 7.3 + row * 19) * (row ? 200 : 330), bx = l + i * bw + hs(i + row * 3) * bw * 0.2, ww = bw * (0.7 + 0.25 * hs(i * 2.1 + row));
      g.fillStyle = row ? `rgba(${30 + 25 * d},${40 + 35 * d},${60 + 50 * d},${0.9 * L})` : `rgba(11,14,20,${L})`;
      g.fillRect(bx, base - bh, ww, bh + 400);
      if (!row) { g.fillStyle = `rgba(201,209,222,${0.18 * L})`; g.fillRect(bx, base - bh, 2, bh); }
      // lit windows: many before dawn, fewer as the sun comes up
      for (let k = 0; k < 10; k++) { const on = hs(i * 31 + k * 7 + row * 5); if (on > 0.35 + 0.5 * d) continue; const wx = bx + 6 + hs(k * 3.3 + i) * (ww - 14), wy = base - bh + 14 + hs(k * 5.1 + i * 2) * (bh - 30);
        g.fillStyle = `rgba(217,227,242,${(row ? 0.35 : 0.6) * L * (0.75 + 0.25 * Math.sin(t * 1.3 + k + i))})`; g.fillRect(wx, wy, 4, 5); }
    }
  }
  g.restore();
  // glass: faint reflections, mullions, the sill
  const gl = g.createLinearGradient(l, top, l + w, y); gl.addColorStop(0, 'rgba(233,238,246,0.05)'); gl.addColorStop(0.4, 'rgba(233,238,246,0)'); gl.addColorStop(0.62, 'rgba(233,238,246,0.04)'); gl.addColorStop(1, 'rgba(233,238,246,0)');
  g.fillStyle = gl; g.fillRect(l, top, w, h);
  g.strokeStyle = `rgba(201,209,222,${0.5 * L})`; g.lineWidth = 6;
  for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(l + (w * k) / 4, top); g.lineTo(l + (w * k) / 4, y); g.stroke(); }
  g.lineWidth = 10; g.strokeRect(l, top, w, h);
};
/** a private office at dawn: a long wall with three framed abstract prints and one tall slit of morning light */
const gallery = (g: G, x: number, y: number, w: number, L: number, dawn: number) => {
  const d = LX(dawn), h = 900, top = y - h;
  const sl = x - w * 0.42;
  const lg = g.createLinearGradient(sl - 40, 0, sl + 40, 0); lg.addColorStop(0, 'rgba(141,181,255,0)'); lg.addColorStop(0.5, `rgba(141,181,255,${(0.25 + 0.45 * d) * L})`); lg.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = lg; g.fillRect(sl - 40, top, 80, h);
  const fl = g.createLinearGradient(sl, y, sl + 700, y - 100); fl.addColorStop(0, `rgba(141,181,255,${0.18 * d * L})`); fl.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = fl; g.beginPath(); g.moveTo(sl - 30, y); g.lineTo(sl + 30, y); g.lineTo(sl + 800, y - 40); g.lineTo(sl + 600, y - 40); g.closePath(); g.fill();
  [-0.1, 0.18, 0.44].forEach((fx, k) => {
    const fw = [250, 180, 215][k], fh = [310, 230, 280][k], cx = x + w * fx, cy = top + 430 + k * 24;
    g.fillStyle = `rgba(23,29,41,${0.7 * L})`; g.fillRect(cx - fw / 2, cy, fw, fh);
    g.strokeStyle = `rgba(201,209,222,${0.4 * L})`; g.lineWidth = 6; g.strokeRect(cx - fw / 2, cy, fw, fh);
    g.strokeStyle = `rgba(141,181,255,${(0.2 + 0.35 * d) * L})`; g.lineWidth = 3; g.beginPath();
    for (let s = 0; s <= 24; s++) { const u = s / 24, px = cx - fw / 2 + 30 + u * (fw - 60), py = cy + fh * 0.65 - Math.pow(u, 1.6 + k * 0.4) * fh * 0.45 + Math.sin(u * 9 + k) * 6; s ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    const pl = g.createRadialGradient(cx, cy - 40, 0, cx, cy - 40, fw); pl.addColorStop(0, `rgba(141,181,255,${0.12 * L})`); pl.addColorStop(1, 'rgba(141,181,255,0)'); g.fillStyle = pl; g.fillRect(cx - fw, cy - 40 - fw, fw * 2, fw * 2);
  });
};
/** an architect's studio: a tall glass drafting wall; a system diagram draws itself across it as prog runs 0..1 */
const blueprint = (g: G, x: number, y: number, w: number, h: number, L: number, prog: number, t: number) => {
  const l = x - w / 2, top = y - h, pr = LX(prog);
  g.fillStyle = `rgba(11,14,20,${0.75 * L})`; g.fillRect(l, top, w, h);
  g.strokeStyle = `rgba(57,125,255,${0.1 * L})`; g.lineWidth = 1;
  for (let gx = l; gx <= l + w; gx += 48) { g.beginPath(); g.moveTo(gx, top); g.lineTo(gx, y); g.stroke(); }
  for (let gy = top; gy <= y; gy += 48) { g.beginPath(); g.moveTo(l, gy); g.lineTo(l + w, gy); g.stroke(); }
  const nodes = [[0.18, 0.25], [0.5, 0.18], [0.82, 0.28], [0.3, 0.55], [0.7, 0.52], [0.5, 0.8]];
  const edges = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 5], [4, 5], [3, 4]];
  edges.forEach(([a, b], k) => { const u = LX(pr * edges.length - k); if (u <= 0) return; const [ax, ay] = nodes[a], [bx, by] = nodes[b];
    g.strokeStyle = `rgba(141,181,255,${0.5 * L})`; g.lineWidth = 3; g.beginPath(); g.moveTo(l + ax * w, top + ay * h); g.lineTo(l + (ax + (bx - ax) * u) * w, top + (ay + (by - ay) * u) * h); g.stroke(); });
  nodes.forEach(([nx, ny], k) => { const u = LX(pr * 6 - k * 0.8); if (u <= 0) return; g.strokeStyle = `rgba(201,209,222,${0.65 * u * L})`; g.lineWidth = 3; g.strokeRect(l + nx * w - 44, top + ny * h - 28, 88, 56);
    g.fillStyle = `rgba(57,125,255,${0.25 * u * L * (0.8 + 0.2 * Math.sin(t * 2 + k))})`; g.fillRect(l + nx * w - 44, top + ny * h - 28, 88, 56); });
  g.strokeStyle = `rgba(201,209,222,${0.25 * L})`; g.lineWidth = 3; g.strokeRect(l, top, w, h);
};
const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) { onZ(g, c, P, 1100, () => { g.save(); g.translate(XS[i], 0); g.scale(1.7, 1.7); g.translate(-XS[i], 0); blueprint(g, XS[i], -60, 1250, 620, 0.85, Math.min(1, t / (AT - 2)), t); g.restore(); }); f(g, c, t, P); } });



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
  {lines: [line(1, [['Tomorrow.', 'tomorrow']])], accent: ['Tomorrow.'], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(2, [['So', 'so'], ['why', 'why']]), line(2, [['do', 'do'], ['you?', 'you']])], accent: ['you?'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(4, [['Made', 'made'], ['on', 'on']]), line(4, [['Sunday.', 'sunday']])], accent: ['Sunday.'], out: LE(4) + 0.15, y: 240, Z: 108},
  {lines: [line(7, [['The', 'the'], ['same', 'same']]), line(7, [['problem', 'problem'], ['twice.', 'twice']])], accent: ['twice.'], out: LE(7) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Good', 'good'], ['ones', 'ones']]), line(9, [['come', 'come'], ['easy.', 'easy']])], accent: ['easy.'], out: AT - 0.35, y: 240, Z: 108},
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
export const SystemLux: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62 + 0.55 * env(t, FLY0 - 0.4, FLY1 + 0.25, 0.3)} trail={trail} id="system2" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
