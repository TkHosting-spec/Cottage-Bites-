/* CHOOSE YOUR CIRCLE CAREFULLY (@themhos short, Millionaire Mindset). Cryothum-style standard: solid lit objects on one glossy
 * stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only:
 * glass beads on stands stand in for the people around you, a small star for you. A paper plane crumpling inside a grey ring; three
 * beads and their quote bubbles; a door closing while the star shrinks; a ring of beads around a plinth where clay is being shaped;
 * a lit ring passing light ribbons between beads; telescopes tilting up; tethers that do not have to pull; an hourglass and a ballot
 * box taking only some cards; a mirror slowly turning grey; a lit ring rising with the star. */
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
const AT = LE(9) + 0.95;
export const CIRCLE2_SECONDS = AT + SHUT.end;
export const T = {
  wrong: wd(0, 'wrong', 0.15), idea: wd(0, 'idea', 0.45), turn: wd(0, 'turn', 0.8), joke: wd(0, 'joke', 0.95),
  who: wd(1, 'who', 0.1), just: wd(1, 'just', 0.45), here: wd(1, 'here', 0.8),
  stop: wd(2, 'stop', 0.25), goals: wd(2, 'goals', 0.45), shrinking: wd(2, 'shrinking', 0.9), them: wd(2, 'them', 0.97),
  people: wd(3, 'people', 0.3), shape: wd(3, 'shape', 0.5), normal: wd(3, 'normal', 0.95),
  opposite: wd(4, 'opposite', 0.1), talk: wd(4, 'talk', 0.35), learned: wd(4, 'learned', 0.65), seriously: wd(4, 'seriously', 0.95),
  aiming: wd(5, 'aiming', 0.15), higher: wd(5, 'higher', 0.25), what: wd(5, 'what', 0.8), do5: wd(5, 'do', 0.95),
  everyone: wd(6, 'everyone', 0.65), want6: wd(6, 'want', 0.8),
  time: wd(7, 'time', 0.5), opinion: wd(7, 'opinion', 0.85),
  notice: wd(8, 'notice', 0.6), normal8: wd(8, 'normal', 0.9),
  choose: wd(9, 'choose', 0.15), standards: wd(9, 'standards', 0.7), yours: wd(9, 'yours', 0.97),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const env = (t: number, a: number, b: number, e = 0.12) => sm(t, a, a + e) * (1 - sm(t, b - e, b));
const pulse = (t: number, at0: number, w: number) => Math.exp(-(((t - at0) / w) ** 2));
const spring = (t: number, at0: number, amp: number, f = 9, d = 5) => (t < at0 ? 0 : amp * Math.exp(-(t - at0) * d) * Math.sin((t - at0) * f));
const pop = (t: number, at0: number, d = 0.42) => p(t, at0, at0 + d, back);
/** a fall: 0 above, 1 landed */
const drop = (t: number, at0: number, d = 0.34) => { const u = clamp((t - at0) / d); return u < 1 ? u * u : 1; };


/* ---------------------------------------------------------------- camera: one continuous move (monotone cubic keys + organic float) */
type Cam = {x: number; y: number; z: number; r: number; px?: number; py?: number};
const F = 1000;
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, X6 = 10800, X7 = 12600, X8 = 14400, X9 = 16200, XEND = 17200;
const XS = [X0, X1, X2, X3, X4, X5, X6, X7, X8, X9];
/** depth of each stage: the path runs diagonally back into the night */
const ZST = XS.map((_, i) => i * 1500);
/* each line: the camera arcs round its scene from one side to the other (lateral sweep, crane and forward drift, with a pan
 * that keeps the scene framed, so near and far layers swing past in opposite directions). Between lines it keeps going the
 * same way and flies forward onto the next scene: it never stops and never backs away. */
const KEYS: [number, number, number, number, number][] = (() => {
  const k: [number, number, number, number, number][] = [];
  const start = (l: number) => (l ? LE(l - 1) + 0.5 : 0), end = (l: number) => (l < 9 ? LE(l) + 0.5 : AT + 6.5);
  for (let l = 0; l < 10; l++) {
    const a = start(l), b = end(l), sw = l % 2 ? -1 : 1, X = XS[l], Z = ZST[l];
    const n = 4;
    for (let q = 0; q <= n; q++) {
      const u = q / n, tt = mix(a, b, u);
      if (l === 9 && tt > AT - 0.2) break;
      const dx = sw * mix(-620, 620, u);                    // the arc: from one side to the other
      const dz = mix(-1250, -880, u) + 120 * Math.sin(u * Math.PI); // forward the whole time, closest at the middle
      const dy = -330 - 200 * Math.sin(u * Math.PI + (l % 3) * 0.8); // crane rising and dipping
      k.push([tt, X + dx, dy, Z + dz, 0.012 * sw * Math.cos(u * Math.PI)]);
    }
  }
  k.push([AT + 0.4, X9 + 700, -520, ZST[9] - 800, 0]);
  k.push([AT + 6.5, X9 + 900, -820, ZST[9] - 600, 0]);
  return k.sort((p1, p2) => p1[0] - p2[0]).filter((v, i2, arr) => i2 === 0 || v[0] - arr[i2 - 1][0] > 0.05);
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
const camRaw = (t: number) => ({x: CX(t) + Math.sin(t * 0.37) * 13 + Math.sin(t * 0.83) * 4, y: CY(t) + Math.cos(t * 0.29) * 9, z: CZ(t) + Math.sin(t * 0.23) * 14, r: CR(t) + Math.sin(t * 0.21) * 0.004});
/** where the camera looks: the scene of the current line, handed on smoothly to the next while flying over */
const aimAt = (t: number) => {
  let l = 0; for (let i = 0; i < 9; i++) if (t > LE(i) + 0.5) l = i + 1;
  const h = l < 9 ? sm(t, LE(l) - 0.1, LE(l) + 0.9) : 0, n = Math.min(9, l + 1);
  return {x: mix(XS[l], XS[n], h), y: -300, z: mix(ZST[l], ZST[n], h) + 140};
};
const cam = (t: number): Cam => {
  const c = camRaw(t), a = aimAt(t), S = F / Math.max(300, a.z - c.z);
  return {...c, px: -(a.x - c.x) * S * 0.82, py: -(a.y - c.y) * S * 0.25};
};
const proj = (c: Cam, X: number, Y: number, Z: number) => {
  const S = F / (Z - c.z), x = (X - c.x) * S, y = (Y - c.y) * S, cr = Math.cos(c.r), sr = Math.sin(c.r);
  return {x: 540 + (c.px ?? 0) + x * cr - y * sr, y: 960 + (c.py ?? 0) + x * sr + y * cr, S};
};
/** world plane at depth Z; R mirrors it about the floor (reflections). false when the plane is behind the lens */
const pl = (g: G, c: Cam, Z: number, R = false) => {
  if (Z - c.z < 40) return false;
  const S = F / (Z - c.z), cr = Math.cos(c.r), sr = Math.sin(c.r), f = R ? -1 : 1;
  const ox = -c.x * S, oy = -c.y * S;
  g.setTransform(S * cr, S * sr, -S * sr * f, S * cr * f, 540 + (c.px ?? 0) + ox * cr - oy * sr, 960 + (c.py ?? 0) + ox * sr + oy * cr);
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
const spot = (g: G, c: Cam, t: number, x: number, z: number, pw: number, a: number, seed: number, h = -1600) => K3.spotP(g, c, t, x, h, z, x, z, pw, 0.42 * a, seed);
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
/** a falling coin (world plane): from y0 to the floor with a small bounce */
const fallCoin = (g: G, x: number, y0: number, y1: number, u: number, r: number, L: number) => { if (u <= 0 || u >= 1.4) return; const k = clamp(u); const y = mix(y0, y1, k * k) - (u > 1 ? Math.sin((u - 1) * Math.PI * 2.5) * 14 * (1.4 - u) : 0); D.coin(g, x, y, r, r * 0.26, L, 0.2); };

/* ---------------------------------------------------------------- shared props */
const BLUE = '141,181,255';
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 500) => { g.font = `${w} ${size}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
/** a solid glass sphere on a small round stand (one of the circle); lit 0..1 turns it Electric Blue, glow 0..1 lights it from inside */
const bead = (g: G, x: number, y: number, r: number, L: number, lit = 0, glow = 0) => {
  if (Math.abs(y) < 1) D.floorShadow(g, x + r * 0.9, 2, r * 2.1, 0.8 * L);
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
    const z = 140 + Math.sin(a) * 260, bx = x + Math.cos(a) * rx;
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

/* ---------------------------------------------------------------- 0: tell the wrong people your business idea... and watch it turn into a joke (the plane crumples) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), fly = sm(t, 0.1, T.idea + 0.2), crum = sm(t, T.turn - 0.2, T.joke + 0.3);
  if (P === 'B') { spot(g, c, t, X0, 140, 620, L, 11, -1900); K3.pool(g, c, X0, 140, 700, 0.45 * L, '170,200,255'); }
  ring(g, c, P, X0, 5, 520, L * 0.85, 0.3 + t * 0.05, () => 0, (i) => sm(t, T.wrong - 0.4 + i * 0.1, T.wrong + i * 0.1));
  onZ(g, c, P, 140, () => {
    // the idea flies in, lit, then crumples into a ball and drops
    const x = mix(X0 - 700, X0, fly), y = mix(-700, -420, fly) + Math.sin(fly * Math.PI) * -80 + crum * 360;
    V.plane(g, x, y, 1.1, mix(0.25, 0, fly) + crum * 1.2, L, 1, crum, 3, 0.8 * (1 - crum));
  });
};

/* ---------------------------------------------------------------- 1: "who do you think you are?" "just get a normal job." "here we go again." */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7);
  if (P === 'B') { spot(g, c, t, X1, 140, 620, L, 21, -1900); K3.pool(g, c, X1, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 260, () => { bead(g, X1 - 380, 0, 52, L * 0.85); bead(g, X1, 0, 52, L * 0.85); bead(g, X1 + 380, 0, 52, L * 0.85); });
  onZ(g, c, P, 140, () => {
    say(g, X1 - 300, -560, 560, 'Who do you think you are?', L, pop(t, T.who - 0.3), -1);
    say(g, X1 + 120, -400, 460, 'Get a normal job.', L, pop(t, T.just - 0.3), 1);
    say(g, X1 - 40, -760, 440, 'Here we go again.', L, pop(t, T.here - 0.3), -1);
  });
};

/* ---------------------------------------------------------------- 2: after a while you stop sharing your goals. then you start shrinking them (a door shuts; the star shrinks) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), shut = sm(t, T.stop - 0.2, T.goals + 0.3), shrink = sm(t, T.shrinking - 0.3, T.them + 0.6);
  if (P === 'B') { spot(g, c, t, X2 - 260, 140, 380, L * (1 - 0.5 * shut), 31, -1900); spot(g, c, t, X2 + 300, 140, 380, L, 32, -1900); K3.pool(g, c, X2, 140, 720, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    R.door(g, X2 - 260, 0, 300, 560, L, 1 - shut, (1 - shut) * 0.8);
    const s = mix(1.6, 0.45, shrink);
    you(g, X2 + 300, 0, s, L, 1 - 0.4 * shrink);
  });
};

/* ---------------------------------------------------------------- 3: here's how I see it. the people around you shape what feels normal (the circle turns; the clay in the middle takes its shape) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), shape = sm(t, T.shape - 0.2, T.normal + 0.3);
  if (P === 'B') { spot(g, c, t, X3, 140, 560, L, 41, -1900); K3.pool(g, c, X3, 140, 720, 0.45 * L, '170,200,255'); }
  ring(g, c, P, X3, 7, 520, L * 0.85, t * 0.25, () => 0, (i) => sm(t, T.people - 0.6 + i * 0.08, T.people - 0.2 + i * 0.08));
  onZ(g, c, P, 140, () => {
    Pl.plinth(g, X3, 0, 260, 140, L);
    V.clay(g, X3, -140, 220, 220, L, shape);
  });
};

/* ---------------------------------------------------------------- 4: picture the opposite. people who talk about ideas, share what they've learned, take their goals seriously (the circle lights; sparks pass between them) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), n = 6, spin = 0.4 + t * 0.12, lit = (i: number) => sm(t, T.opposite - 0.3 + i * 0.12, T.opposite + i * 0.12);
  if (P === 'B') { spot(g, c, t, X4, 140, 600, L, 51, -1900); K3.pool(g, c, X4, 140, 760, 0.5 * L, '141,181,255'); }
  ring(g, c, P, X4, n, 520, L, spin, lit, () => 1);
  onZ(g, c, P, 140, () => { you(g, X4, 0, 1.1, L, 0.7 + 0.3 * sm(t, T.seriously - 0.3, T.seriously + 0.4)); });
  if (P === 'F') {
    // ideas and lessons passing round the circle
    const act = sm(t, T.talk - 0.3, T.talk), pos = (i: number) => { const a = spin + (i / n) * Math.PI * 2; return [X4 + Math.cos(a) * 520, -88, 140 + Math.sin(a) * 260]; };
    for (let i = 0; i < n; i++) {
      const at0 = mix(T.talk, T.learned + 0.4, i / n), k = clamp((t - at0) / 0.7);
      if (k <= 0 || act <= 0) continue;
      const a = pos(i), b = pos((i + 2) % n), m = [(a[0] + b[0]) / 2, -260, (a[2] + b[2]) / 2];
      ribbon(g, c, [a, bez(a, m, b, Math.min(0.99, k))], 0.55 * L * (1 - sm(t, at0 + 0.9, at0 + 1.4)), 9, 2.2);
    }
  }
};

/* ---------------------------------------------------------------- 5: suddenly, aiming higher isn't weird. it's just... what you do (telescopes tilt up together) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), aim = sm(t, T.aiming - 0.2, T.higher + 0.4), you5 = sm(t, T.what - 0.3, T.do5 + 0.2);
  if (P === 'B') { spot(g, c, t, X5, 140, 600, L, 61, -1900); K3.pool(g, c, X5, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 300, () => { O.telescope(g, X5 - 460, 0, 0.75, mix(-0.2, -0.95, aim), L * 0.85, aim * 0.6); O.telescope(g, X5 + 460, 0, 0.75, mix(-0.2, -0.9, aim), L * 0.85, aim * 0.6); });
  onZ(g, c, P, 140, () => { O.telescope(g, X5, 0, 1.0, mix(-0.2, -0.95, Math.max(aim * 0.5, you5)), L, you5); });
  if (P === 'F' && aim > 0.3) spark(g, c, X5 + 120, -1120, 160, 30, L * aim);
};

/* ---------------------------------------------------------------- 6: that doesn't mean ditching your old friends. not everyone has to want what you want (the tethers stay) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), drift = sm(t, T.everyone - 0.3, T.want6 + 0.5);
  if (P === 'B') { spot(g, c, t, X6, 140, 620, L, 71, -1900); K3.pool(g, c, X6, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const xs = [-470, -240, 260, 480];
    xs.forEach((dx, i) => {
      const x = X6 + dx * (1 + 0.15 * drift), y = 0;
      M.tether(g, X6, -170, x, y - 88, 0.75 * L, 60 + 30 * Math.sin(t * 1.2 + i), 0, t, i);
      bead(g, x, y, 44, L * 0.85);
    });
    you(g, X6, 0, 1.0, L);
  });
};

/* ---------------------------------------------------------------- 7: it means choosing who gets your time most days, and whose opinion gets a vote (an hourglass; a ballot box takes two blue cards, a grey one bounces off) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), tm = pop(t, T.time - 0.35), vote = pop(t, T.opinion - 0.35);
  if (P === 'B') { spot(g, c, t, X7 - 360, 140, 360, L, 81, -1900); spot(g, c, t, X7 + 340, 140, 380, L, 82, -1900); K3.pool(g, c, X7, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    if (tm > 0.01) { g.save(); g.translate(X7 - 360, 0); g.scale(tm, tm); const run = clamp((t - T.time) / 3.2); Pl.hourglass(g, 0, -240, 1.25, 0, 1 - run, run, L, t); g.restore(); }
    if (vote > 0.01) {
      g.save(); g.globalAlpha *= vote; ballot(g, X7 + 340, L); g.restore();
      for (let i = 0; i < 3; i++) {
        const at0 = T.opinion + 0.3 + i * 0.45, k = clamp((t - at0) / 0.55); if (k <= 0) continue;
        const bad = i === 1, x = X7 + 340 + (bad ? mix(-60, -330, sm(k, 0.6, 1)) : 0), y = bad ? mix(-700, -300, Math.min(1, k * 1.6)) + sm(k, 0.6, 1) * 300 : mix(-700, -265, k);
        if (!bad && k >= 1) continue;
        g.save(); g.translate(x, y); g.rotate(bad ? sm(k, 0.6, 1) * -1.2 : 0); D.rrect(g, -60, -80, 120, 80, 8); g.fillStyle = bad ? D.col(D.K.grey, L) : `rgba(57,125,255,${0.9 * L})`; g.fill(); g.restore();
      }
    }
  });
};

/* ---------------------------------------------------------------- 8: you don't have to become your circle. but notice what it's making normal for you (a mirror shows the ring's tint creeping in) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), notice = sm(t, T.notice - 0.3, T.normal8 + 0.4);
  if (P === 'B') { spot(g, c, t, X8, 140, 560, L, 91, -1900); K3.pool(g, c, X8, 140, 700, 0.45 * L, '170,200,255'); }
  ring(g, c, P, X8, 6, 560, L * 0.8, 1.2 + t * 0.08, () => 0, () => 1, 40);
  onZ(g, c, P, 140, () => {
    Pl.mirror(g, X8, 0, 300, 520, L, (g2, cx, cy, rx, ry) => {
      // the reflection: you, with the circle's grey creeping in from the edges
      const gr = g2.createRadialGradient(cx, cy, rx * 0.2, cx, cy, rx * 1.1); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(74,86,112,${0.85 * notice})`);
      halo(g2, cx, cy, rx * 0.8, 0.4 * (1 - 0.5 * notice) * L, BLUE); O.star4(g2, cx, cy, rx * 0.35, D.col(D.K.card, L * (1 - 0.4 * notice)));
      g2.fillStyle = gr; g2.beginPath(); g2.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g2.fill();
    }, 0.3);
  });
};

/* ---------------------------------------------------------------- 9: so choose your circle carefully... its standards can become yours (a lit circle; everyone rises together) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), choose = (i: number) => sm(t, T.choose - 0.2 + i * 0.12, T.choose + 0.1 + i * 0.12), rise = sm(t, T.standards - 0.3, T.yours + 0.5);
  if (P === 'B') { spot(g, c, t, X9, 140, 600, L, 101, -1900); K3.pool(g, c, X9, 140, 760, 0.5 * L, '141,181,255'); }
  const n = 7, spin = t * 0.15;
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * Math.PI * 2, k = choose(i), z = 140 + Math.sin(a) * 260, bx = X9 + Math.cos(a) * 500;
    if (k <= 0.01) continue;
    onZ(g, c, P, z, () => { g.save(); g.globalAlpha *= k; g.translate(0, -rise * 160); bead(g, bx, 0, 44, L, 1, 1); g.restore(); });
  }
  onZ(g, c, P, 140, () => {
    g.save(); g.translate(0, -rise * 160);
    // the bar everyone stands on, raised
    if (rise > 0.01) { D.rrect(g, X9 - 560, 0, 1120, 26, 10); g.fillStyle = `rgba(57,125,255,${0.5 * rise * L})`; g.fill(); }
    you(g, X9, 0, 1.2, L, 0.8 + 0.2 * rise);
    g.restore();
  });
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9];


const ss = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const stageAt = (t: number) => { let k = 0; for (let l = 0; l < 10; l++) if (t >= (l ? LE(l - 1) + 0.35 : 0)) k = l; return k; };
const PATH = XS.map((x, i) => [x, ZST[i] + 140]);
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  scr(g);
  const pts: number[][] = [[XS[0] - 2400, ZST[0] + 140 - 2000]];
  PATH.forEach((q) => pts.push(q)); pts.push([XS[9] + 2400, ZST[9] + 140 + 2000]);
  // sample the path finely so it bends with perspective; fade with distance
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < 24; k++) {
      const u0 = k / 24, u1 = (k + 1) / 24;
      const ax = mix(pts[i][0], pts[i + 1][0], u0), az = mix(pts[i][1], pts[i + 1][1], u0), bx = mix(pts[i][0], pts[i + 1][0], u1), bz = mix(pts[i][1], pts[i + 1][1], u1);
      if (az - c.z < 120 || bz - c.z < 120) continue;
      const A = proj(c, ax, 0, az), B = proj(c, bx, 0, bz), d = az - c.z;
      g.strokeStyle = `rgba(201,209,222,${0.32 * fa * (1 - ss(1200, 9000, d))})`; g.lineWidth = Math.max(0.8, 2.4 * A.S);
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
    }
  }
};
/* ---------------------------------------------------------------- the crowd: glass beads standing at every depth around the path (the
 * people around you); near ones sharp in the back layer, far ones soft in the far layer, all on the glossy floor with reflections */
const CROWD = (() => {
  const out: {x: number; z: number; r: number; lit: boolean}[] = [];
  for (let i = 0; i < 160; i++) {
    const h = (k: number) => hsh(i * 5.31 + k * 2.17 + 0.9);
    const x = -2600 + (XEND + 5200) * h(1), z = -400 + (ZST[9] + 7000) * h(2);
    const clear = XS.every((sx, j) => Math.hypot((x - sx) * 0.8, z - ZST[j] - 140) > 1100);
    if (clear) out.push({x, z, r: 40 + 16 * h(3), lit: h(4) > 0.86});
  }
  return out.sort((a, b) => b.z - a.z);
})();
const crowd = (g: G, c: Cam, t: number, refl: boolean, far = false) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  for (const b of CROWD) {
    const dz = b.z - c.z; if (dz < 500) continue;
    if (far !== dz > 3600) continue;
    const q = proj(c, b.x, 0, b.z); if (q.x < -200 || q.x > 1280) continue;
    if (!pl(g, c, b.z, refl)) continue;
    const L = 0.75 * fa * (1 - ss(2500, 14000, dz));
    bead(g, b.x, 0, b.r, L, b.lit ? 1 : 0, b.lit ? 0.6 : 0);
  }
  scr(g);
};
/* ---------------------------------------------------------------- the far layer: out-of-focus glass beads drifting in the dark */
const DRAFTS = Array.from({length: 18}, (_, i) => {
  const h = (k: number) => hsh(i * 3.71 + k * 1.93 + 0.4);
  return {x: -1600 + ((XEND + 2600) * (i + 0.2 + 0.6 * h(1))) / 18, y: -380 - 1300 * h(2), z: 2400 + 1300 * h(3), w: 220 + 160 * h(4), a0: (h(5) - 0.5) * 1.2, sp: (h(6) - 0.5) * 0.3, seed: i, blue: h(7) > 0.75};
});
const COLS = Array.from({length: 26}, (_, i) => ({x: -3500 + i * 900 + (hsh(i * 1.7) - 0.5) * 500, z: 9000 + hsh(i * 2.9) * 9000, w: 220 + hsh(i * 4.1) * 260, h: 1400 + hsh(i * 6.3) * 3200}));
const farLayer = (g: G, c: Cam, t: number) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  // horizon haze
  const hy = proj(c, c.x, 0, c.z + 1e6).y, hg = g.createLinearGradient(0, hy - 160, 0, hy + 80);
  hg.addColorStop(0, 'rgba(141,181,255,0)'); hg.addColorStop(0.75, `rgba(141,181,255,${0.08 * fa})`); hg.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hg; g.fillRect(0, hy - 160, 1080, 240);
  for (const k of [...COLS].sort((a, b) => b.z - a.z)) {
    const dz = k.z + c.z * 0 - c.z; if (dz < 3000) continue;
    const A = proj(c, k.x, -k.h, k.z), B = proj(c, k.x + k.w, 0, k.z); if (B.x < -50 || A.x > 1130) continue;
    const fog = ss(4000, 22000, dz), gr = g.createLinearGradient(A.x, 0, B.x, 0);
    gr.addColorStop(0, `rgba(${Math.round(mix(60, 14, fog))},${Math.round(mix(74, 18, fog))},${Math.round(mix(100, 26, fog))},${fa})`); gr.addColorStop(1, `rgba(16,20,30,${fa})`);
    g.fillStyle = gr; g.fillRect(A.x, A.y, B.x - A.x, B.y - A.y);
    g.fillStyle = `rgba(23,29,41,${0.35 * fa * (1 - fog)})`; g.fillRect(A.x, B.y, B.x - A.x, (B.y - A.y) * 0.3);
  }
  crowd(g, c, t, true, true);
  crowd(g, c, t, false, true);
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(6) - 0.4, LE(6) + 0.6, 0.5);

/* ---------------------------------------------------------------- render one instant of the world */
const drawPass = (g: G, t: number, c: Cam, P: 'B' | 'F') => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') K3.motes(g, {...c, z: c.z - c.x * (1500 / 1800)}, t, -1200, XEND + 600, 0.8 * fa, 3);
  else floor(g, c, t);
  if (P === 'B') crowd(g, c, t, false);
  SCENES.forEach((s, i) => s(g, {...c, z: c.z - ZST[i]}, t, P));
  scr(g);
  if (P === 'F') K3.bokeh(g, {...c, z: c.z - c.x * (1500 / 1800)}, t, -1300, XEND + 700, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  crowd(g, c, t, true);
  SCENES.forEach((s, i) => s(g, {...c, z: c.z - ZST[i]}, t, 'R'));
  scr(g);
  const fy = proj(c, c.x, 0, ZST[stageAt(t)] + 140).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, c, -3000, XEND + 3000, 1 - sm(t, AT - 0.3, AT + 0.9), -1500, ZST[9] + 9000);
  g.globalCompositeOperation = 'source-over';
};
const camSpeed = (t: number) => {
  const a = cam(t), b = cam(t - 1 / 60), zc = ZST[stageAt(t)] + 140, Sa = F / Math.max(300, zc - a.z), Sb = F / Math.max(300, zc - b.z);
  return Math.hypot((a.x - b.x) * Sa, (a.y - b.y) * Sa) + (Math.abs(Sa - Sb) / Sa) * 900 + Math.abs(a.r - b.r) * 900;
};


/* ---------------------------------------------------------------- foreground: objects close to the lens, out of focus, that sweep past on every move */
const FG = XS.flatMap((x, i) => [-1, 1].map((sd) => ({x: x + sd * (210 + 40 * hsh(i * 3.1 + sd)), z: ZST[i] - 600 + 80 * hsh(i * 7.7 + sd), r: 62 + 18 * hsh(i * 2.3 + sd), lit: hsh(i * 9.1 + sd) > 0.7})));
const foreground = (g: G, c: Cam, t: number) => {
  scr(g);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  for (const f of FG) {
    const dz = f.z - c.z; if (dz < 90 || dz > 1400) continue;
    const q = proj(c, f.x, 0, f.z); if (q.x < -400 || q.x > 1480) continue;
    if (!pl(g, c, f.z)) continue;
    g.save(); g.filter = `blur(${clamp(30 - dz / 40, 7, 24)}px)`;
    const edge = ss(170, 360, Math.abs(q.x - 540));  // keep the centre clear for the subject
    if (edge > 0.01) bead(g, f.x, 0, f.r, 0.9 * fa * edge, f.lit ? 1 : 0, f.lit ? 0.8 : 0.2);
    g.restore();
  }
  scr(g);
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
    o.globalAlpha = 0.3 * endFade; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.34 * endFade; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    foreground(o, cam(t), tw);
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};


/* ---------------------------------------------------------------- headlines, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const line = (l: number, words: [string, string][]) => ({w: words.map((x) => x[0]), at: words.map((x) => wd(l, x[1]))});
const CAPS: Cap[] = [
  {lines: [line(0, [['Tell', 'tell'], ['the', 'the'], ['wrong', 'wrong']]), line(0, [['people.', 'people']])], accent: ['wrong'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(3, [['They', 'they'], ['shape', 'shape#2']]), line(3, [['what', 'what'], ['feels', 'feels'], ['normal.', 'normal']])], accent: ['normal.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [["It's", "it's"], ['just', 'just']]), line(5, [['what', 'what'], ['you', 'you'], ['do.', 'do']])], accent: ['do.'], out: LE(5) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Notice', 'notice'], ['what', 'what']]), line(8, [["it's", "it's"], ['making', 'making'], ['normal.', 'normal']])], accent: ['normal.'], out: LE(8) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Choose', 'choose'], ['your', 'your']]), line(9, [['circle', 'circle'], ['carefully.', 'carefully']])], accent: ['carefully.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(Math.min(t, FLY0)), X9, -364, ZST[9] + 140);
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
export const CircleV2: React.FC<{audio?: string}> = ({audio}) => {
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
  const skyCam = (tt: number) => { const c = cam(Math.min(tt, AT + 2)); return {x: c.x * 0.1, y: c.y * 0.16, z: (c.z + 1000) * -0.000035}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62 + 0.55 * env(t, FLY0 - 0.4, FLY1 + 0.25, 0.3)} trail={trail} id="circle" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
