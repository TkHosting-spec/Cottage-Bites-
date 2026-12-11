/* AD: MAKE YOUR FIRST ONLINE DOLLAR (TikTok + Meta). Same Cryothum-style standard as the shorts: solid lit objects on one glossy
 * stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm voice. Calendar pages
 * tear away over a coin gathering dust; a stair with its first step missing (it drops in and the light climbs); an idea bulb,
 * a laptop that writes and a shop that opens; a phone that plays a short video; five stones lit in order; the guide's cover
 * floats above a coin stack ("$1", "LINK BELOW"); the light goes to the crown and the system shuts down. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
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
const wd = (l: number, s: string, frac = 0.5) => { const i = W[l].findIndex((w) => norm(w[0]) === s); return i >= 0 ? W[l][i][1] + VO : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(5) + 0.95;
export const AD1_SECONDS = AT + SHUT.end;
export const T = {
  the: wd(1, 'the'), first: wd(1, 'first', 0.8), step: wd(1, 'step', 0.9),
  idea: wd(2, 'idea'), pick: wd(2, 'pick'), build: wd(2, 'build'), ai: wd(2, 'ai'), put: wd(2, 'put'), store: wd(2, 'store'),
  video: wd(3, 'video'), claude: wd(3, 'claude'),
  steps: wd(4, 'steps'), in: wd(4, 'in'), order: wd(4, 'order'),
  make: wd(5, 'make'), your: wd(5, 'your'), first5: wd(5, 'first'), online: wd(5, 'online'), dollar: wd(5, 'dollar'), below: wd(5, 'below', 0.9),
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
const X0 = 0, X1 = 1600, X2 = 3500, X3 = 5200, X4 = 6700, X5 = 8300, XEND = 9800;
const A = [LE(0) - 0.45, LE(1) - 0.4, LE(2) - 0.4, LE(3) - 0.35, LE(4) - 0.35];
const KEYS: [number, number, number, number, number][] = [
  [0, X0 + 120, -440, -980, 0], [A[0], X0 + 150, -445, -940, 0],
  [A[0] + 1.0, X1 - 40, -500, -1060, 0], [A[1], X1 - 30, -500, -1040, 0],
  [A[1] + 1.0, X2, -420, -1110, 0], [A[2], X2 + 10, -420, -1090, 0],
  [A[2] + 1.0, X3, -390, -900, 0], [A[3], X3 + 10, -395, -880, 0],
  [A[3] + 1.0, X4, -420, -1060, 0], [A[4], X4 + 10, -420, -1040, 0],
  [A[4] + 1.1, X5 - 130, -470, -1120, 0], [AT - 0.6, X5 - 130, -480, -1200, 0],
  [AT + 6.5, X5 - 130, -820, -1700, 0],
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

/* ---------------------------------------------------------------- 0: the wait (calendar pages tear away, a coin gathers dust) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.7) return;
  const lt = flick(t, 0.1);
  const prog = sm(t, 0.45, LE(0) - 0.15), dn = prog * 29.99, day = 1 + Math.floor(dn), fr = dn % 1, flip = fr < 0.4 ? fr / 0.4 : 0;
  if (P === 'B') {
    spot(g, c, t, X0, 60, 380, lt, 31, -1750);
    K3.pool(g, c, X0, 40, 430, 0.5 * lt, '170,200,255');
    K3.cast(g, c, X0, 0, 150, 430, 0.7 * lt);
    K3.cast(g, c, X0 + 330, -80, 130, 60, 0.6 * lt);
  }
  if (on(P, 0) && at(g, c, 0, P)) {
    const L = 0.95 * lt * hz(0);
    g.strokeStyle = D.col(D.K.mid, L); g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(X0 - 90, -240); g.lineTo(X0 - 170, 0); g.moveTo(X0 + 90, -240); g.lineTo(X0 + 170, 0); g.stroke(); g.lineCap = 'butt';
    D.calendar(g, X0, -430, 370, 410, day, L, flip);
    if (P !== 'R') V.cobweb(g, X0 + 150, -595, 190, sm(t, 1.4, LE(0)), 0.95 * lt, Math.sin(t * 1.3));
  }
  if (on(P, -120) && at(g, c, -120, P)) {
    const L = 0.95 * lt;
    if (P !== 'R') D.floorShadow(g, X0 + 340, 0, 150, 0.5 * lt);
    D.coin(g, X0 + 340, 0, 125, 28, L, 0, true);
    if (P !== 'R') { g.fillStyle = `rgba(120,132,155,${0.5 * sm(t, 0.8, LE(0)) * lt})`; g.beginPath(); g.ellipse(X0 + 340, -28 - 125 * 0.3 + 4, 118, 125 * 0.27, 0, 0, D.TAU); g.fill(); }
  }
  if (P === 'F' && at(g, c, 0, P) && t < LE(0) + 1.2) {
    const a = sm(t, 0.6, 1.2) * (1 - sm(t, LE(0), LE(0) + 1.2));
    for (let i = 0; i < 14; i++) { const f = ((t - 0.5) * (0.18 + 0.1 * hsh(i * 3.1)) + hsh(i * 7.7)) % 1; g.fillStyle = D.col(D.K.line, 1, 0.5 * a * Math.sin(Math.PI * f)); g.beginPath(); g.arc(X0 - 280 + 700 * hsh(i * 1.9) + 16 * Math.sin(t * 1.4 + i), -820 + 780 * f, 2.2 + 1.6 * hsh(i * 4.4), 0, D.TAU); g.fill(); }
  }
};

/* ---------------------------------------------------------------- 1: nobody gave you the first step (a stair with its first step missing) */
const ST = Array.from({length: 4}, (_, i) => ({x0: X1 - 440 + i * 220, top: -(i + 1) * 150}));
const orbAt = (t: number) => {
  const t0 = T.first + 0.45, hop = 0.34;
  const base = {x: X1 - 540, y: -34};
  if (t < t0) return {...base, y: base.y - 10 * Math.abs(Math.sin(t * 2.6))};
  const k = Math.min(4, (t - t0) / hop), i = Math.floor(k), u = k - i;
  const from = i === 0 ? base : {x: ST[i - 1].x0 + 110, y: ST[i - 1].top - 38};
  const to = i < 4 ? {x: ST[i].x0 + 110, y: ST[i].top - 38} : {x: ST[3].x0 + 110, y: ST[3].top - 38};
  if (i >= 4) return {x: to.x, y: to.y - 3 * Math.sin(t * 5)};
  return {x: mix(from.x, to.x, u), y: mix(from.y, to.y, u) - 120 * Math.sin(Math.PI * u)};
};
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.5 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35);
  const land = drop(t, T.first - 0.3, 0.3), landed = t > T.first - 0.3;
  if (P === 'B') {
    spot(g, c, t, X1 - 100, 60, 480, lt, 32, -1800);
    K3.pool(g, c, X1 - 100, 40, 520, 0.5 * lt, '170,200,255');
    ST.forEach((s, i) => K3.cast(g, c, s.x0 + 110, 0, 220, -s.top * 0.85, 0.35 * lt * (i === 0 ? land : 1)));
  }
  if (on(P, 0) && at(g, c, 0, P)) {
    ST.forEach((s, i) => {
      const k = i === 0 ? land : sm(t, LS(1) + 0.05 + 0.12 * i, LS(1) + 0.4 + 0.12 * i);
      if (k <= 0.003) return;
      const off = i === 0 ? -(1 - land) * 900 : 0;
      g.save(); g.translate(0, off);
      if (i === 0 || P !== 'R') rise(g, i === 0 ? 1 : k, 420, () => D.block(g, s.x0, s.x0 + 218, s.top, 0, 0.95 * hz(0) * lt));
      g.restore();
    });
    if (P !== 'R' && landed) { const k = pulse(t, T.first - 0.3 + 0.05, 0.22); if (k > 0.01) V.lighter(g, () => D.glowDot(g, ST[0].x0 + 109, ST[0].top, 150, 0.6 * k, '170,205,255')); }
    const o = orbAt(t);
    const oa = lt * (P === 'R' ? 0.6 : 1);
    V.lighter(g, () => { D.glowDot(g, o.x, o.y, 90, 0.55 * oa, '141,181,255'); D.glowDot(g, o.x, o.y, 26, 0.95 * oa, '230,240,255'); });
    if (P !== 'R') { g.fillStyle = D.col(D.K.card, 1, oa); V.star4(g, o.x, o.y, 22); g.fill(); }
  }
};

/* ---------------------------------------------------------------- 2: idea, AI, store (a bulb, a laptop that writes, a shop that opens) */
const BX = X2 - 370, LX = X2, SX = X2 + 370;
const laptop = (g: G, x: number, lum: number, typed: number, glow: number, t: number) => {
  g.save(); g.translate(x, 0);
  const sg = g.createLinearGradient(-190, 0, 190, 0); sg.addColorStop(0, D.col(D.K.dim, lum)); sg.addColorStop(0.5, D.col(D.K.line, lum * 0.9)); sg.addColorStop(1, D.col(D.K.dim, lum));
  g.fillStyle = sg; g.beginPath(); g.moveTo(-210, 0); g.lineTo(210, 0); g.lineTo(190, -22); g.lineTo(-190, -22); g.closePath(); g.fill();
  D.rrect(g, -170, -352, 340, 330, 16); g.fillStyle = D.col(D.K.deep, lum); g.fill(); g.strokeStyle = D.col(D.K.line, lum, 0.85); g.lineWidth = 3; g.stroke();
  D.rrect(g, -152, -334, 304, 294, 8); g.fillStyle = D.col(D.K.navy, 1); g.fill();
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, 0, -190, 260, 0.34 * glow, '141,181,255'));
  const rows = [0.8, 0.55, 0.7, 0.45, 0.62];
  rows.forEach((w, i) => {
    const k = clamp(typed * rows.length - i); if (k <= 0) return;
    g.fillStyle = i === 0 ? D.col(D.K.glow, 1, 0.95) : D.col(D.K.line, 1, 0.8); D.rrect(g, -128, -300 + i * 44, 256 * w * k, 14, 7); g.fill();
  });
  const ci = Math.min(rows.length - 1, Math.floor(typed * rows.length));
  if (typed > 0.01 && typed < 0.995) { const w = rows[ci], k = clamp(typed * rows.length - ci); g.fillStyle = D.col(D.K.card, 1, 0.9 * (0.5 + 0.5 * Math.sin(t * 14))); g.fillRect(-128 + 256 * w * k + 6, -304 + ci * 44, 5, 22); }
  g.restore();
};
const shop = (g: G, x: number, lum: number, open: number, t: number) => {
  g.save(); g.translate(x, 0);
  const bg = g.createLinearGradient(0, -300, 0, 0); bg.addColorStop(0, D.col(D.K.dim, lum)); bg.addColorStop(1, D.col(D.K.deep, lum * 0.85));
  g.fillStyle = bg; g.fillRect(-170, -300, 340, 300);
  g.fillStyle = D.col(D.K.line, lum, 0.9); g.fillRect(-170, -300, 340, 3);
  const sw = 340 / 7;
  for (let i = 0; i < 7; i++) { const k = clamp(open * 3 - i * 0.18); if (k <= 0) continue; g.fillStyle = i % 2 ? D.col(D.K.card, lum, 0.95) : D.col(D.K.b3, lum, 0.95); g.beginPath(); g.moveTo(-170 + i * sw, -300); g.lineTo(-170 + (i + 1) * sw, -300); g.lineTo(-170 + (i + 1) * sw + 8, -300 + 78 * k); g.lineTo(-170 + i * sw - 8, -300 + 78 * k); g.closePath(); g.fill(); }
  const lit = open;
  D.rrect(g, -52, -176, 104, 176, 8); g.fillStyle = D.col(D.K.navy, 1); g.fill();
  if (lit > 0.01) { V.lighter(g, () => { D.glowDot(g, 0, -90, 190, 0.4 * lit, '141,181,255'); }); D.rrect(g, -44, -168, 88, 168, 6); g.fillStyle = `rgba(190,214,255,${0.55 * lit})`; g.fill(); }
  [-118, 118].forEach((wx) => { D.rrect(g, wx - 36, -190, 72, 100, 6); g.fillStyle = lit > 0 ? `rgba(190,214,255,${0.18 + 0.4 * lit})` : D.col(D.K.navy, 1); g.fill(); g.strokeStyle = D.col(D.K.line, lum, 0.6); g.lineWidth = 2; g.stroke(); });
  g.restore();
};
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.2 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.3);
  const bOn = flick(t, T.pick - 0.15), lOn = sm(t, T.build - 0.1, T.build + 0.35), sOn = sm(t, T.put - 0.1, T.put + 0.5);
  if (P === 'B') {
    spot(g, c, t, BX, 0, 380, bOn * lt, 33, -1750); spot(g, c, t, LX, -60, 420, lt * lOn, 34, -1750); spot(g, c, t, SX, 80, 420, lt * sOn, 35, -1750);
    K3.pool(g, c, BX, 40, 400, 0.5 * bOn, '170,200,255'); K3.pool(g, c, LX, -40, 440, 0.45 * lOn, '170,200,255'); K3.pool(g, c, SX, 80, 440, 0.45 * sOn, '170,200,255');
    K3.cast(g, c, BX, 40, 130, 320, 0.7 * bOn); K3.cast(g, c, LX, -40, 360, 360, 0.6 * lOn); K3.cast(g, c, SX, 80, 340, 300, 0.6 * sOn);
  }
  const rs = (a: number) => rise(g, a, 420, () => undefined);
  void rs;
  if (on(P, 40) && at(g, c, 40, P)) rise(g, sm(t, LE(1), LE(1) + 0.35), 460, () => V.bulb(g, BX, 0, 1.12, 0.95 * hz(40) * bOn, (P === 'R' ? 0.5 : 1) * bOn * (1 + 0.15 * pulse(t, T.pick + 0.2, 0.3)), 0, t));
  if (on(P, -40) && at(g, c, -40, P)) rise(g, sm(t, LE(1) + 0.05, LE(1) + 0.4), 460, () => laptop(g, LX, 0.95 * hz(-40) * Math.max(0.35, lOn), sm(t, T.build + 0.05, T.build + 0.95), lOn, t));
  if (on(P, 80) && at(g, c, 80, P)) rise(g, sm(t, LE(1) + 0.1, LE(1) + 0.45), 460, () => shop(g, SX, 0.95 * hz(80) * Math.max(0.35, sOn), sOn, t));
  if (P === 'F') {
    ribbon(g, c, [[BX + 90, -230, 0], [BX + 230, -420, 0], [LX - 130, -250, 0]], sm(t, T.build - 0.35, T.build) * (1 - sm(t, T.build + 0.6, T.build + 1.1)), 12, 3);
    ribbon(g, c, [[LX + 130, -250, 0], [LX + 280, -420, 0], [SX - 140, -250, 0]], sm(t, T.put - 0.35, T.put) * (1 - sm(t, T.put + 0.6, T.put + 1.1)), 12, 3);
  }
};

/* ---------------------------------------------------------------- 3: the short video (a phone that plays) */
const phoneScreen = (t: number) => (g: G, w: number, h: number) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#0F1626'); bg.addColorStop(1, '#090B10'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const p0 = sm(t, T.video - 0.2, LE(3));
  V.lighter(g, () => D.glowDot(g, w / 2, h * 0.38, w * 0.7, 0.35 * (0.5 + 0.5 * Math.sin(t * 2.2)), '141,181,255'));
  g.fillStyle = 'rgba(217,227,242,0.95)'; g.beginPath(); g.moveTo(w * 0.4, h * 0.3); g.lineTo(w * 0.64, h * 0.38); g.lineTo(w * 0.4, h * 0.46); g.closePath(); g.fill();
  for (let i = 0; i < 7; i++) { const bh = h * (0.06 + 0.1 * Math.abs(Math.sin(t * 3 + i * 1.3)) * p0); g.fillStyle = i % 3 === 0 ? 'rgba(141,181,255,0.95)' : 'rgba(201,209,222,0.7)'; D.rrect(g, w * 0.14 + i * w * 0.11, h * 0.72 - bh, w * 0.07, bh, 6); g.fill(); }
  g.fillStyle = 'rgba(74,86,112,0.9)'; D.rrect(g, w * 0.12, h * 0.82, w * 0.76, 8, 4); g.fill();
  g.fillStyle = 'rgba(141,181,255,1)'; D.rrect(g, w * 0.12, h * 0.82, w * 0.76 * p0, 8, 4); g.fill();
};
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.3 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.3), k = sm(t, LE(2) - 0.1, LE(2) + 0.45);
  if (P === 'B') { spot(g, c, t, X3, 0, 380, lt, 36, -1750); K3.pool(g, c, X3, 0, 420, 0.5 * lt, '170,200,255'); K3.cast(g, c, X3, 0, 330, 640, 0.6 * lt); }
  if (on(P, 0) && at(g, c, 0, P)) {
    rise(g, k, 700, () => {
      const L = 0.95 * hz(0) * lt, y = -22 + 6 * Math.sin(t * 1.4);
      D.phone(g, X3, y, 330, 640, L, phoneScreen(t));
    });
    if (P === 'F') D.pill(g, X3 + 270, -700 + 8 * Math.sin(t * 1.7), 'CLAUDE CODE', sm(t, T.claude - 0.1, T.claude + 0.3), pop(t, T.claude - 0.1), 32, true);
  }
};

/* ---------------------------------------------------------------- 4: no fluff, the steps in order (five stones light up one by one) */
const TILE = Array.from({length: 5}, (_, i) => ({x: X4 - 360 + i * 180, z: 120 - Math.abs(i - 2) * 90}));
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.2 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.3);
  const t0 = LS(4) + 0.55, step = (LE(4) - t0 - 0.3) / 4;
  const lit = TILE.map((_, i) => sm(t, t0 + i * step - 0.05, t0 + i * step + 0.25));
  if (P === 'B') TILE.forEach((s, i) => { spot(g, c, t, s.x, s.z, 200, lt * (0.4 + 0.6 * lit[i]), 41 + i, -1650); K3.pool(g, c, s.x, s.z, 230, 0.35 * lt * (0.3 + lit[i]), '170,200,255'); K3.cast(g, c, s.x, s.z, 150, 200, 0.5 * lt); });
  TILE.forEach((s, i) => {
    if (!on(P, s.z) || !at(g, c, s.z, P)) return;
    const k = sm(t, LE(3) - 0.05 + 0.08 * i, LE(3) + 0.35 + 0.08 * i); if (k <= 0.003) return;
    rise(g, k, 380, () => {
      const L = 0.95 * hz(s.z) * lt * (0.55 + 0.45 * lit[i]);
      D.rrect(g, s.x - 70, -220, 140, 220, 20); g.fillStyle = D.col(D.K.deep, L); g.fill();
      g.strokeStyle = lit[i] > 0.05 ? `rgba(141,181,255,${0.35 + 0.65 * lit[i]})` : D.col(D.K.line, L, 0.7); g.lineWidth = 3 + 2 * lit[i]; g.stroke();
      g.fillStyle = D.col(D.K.card, L, 0.95); g.font = `300 ${100}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), s.x, -108);
      if (lit[i] > 0.02 && P !== 'R') V.lighter(g, () => D.glowDot(g, s.x, -110, 210, 0.38 * lit[i] * (1 - 0.5 * sm(t, t0 + (i + 1) * step, t0 + (i + 1) * step + 0.5)), '141,181,255'));
    });
  });
  if (P === 'F') {
    const pts = TILE.map((s) => [s.x, -250, s.z]);
    TILE.slice(0, 4).forEach((s, i) => ribbon(g, c, [[s.x + 70, -250, s.z], [(s.x + TILE[i + 1].x) / 2, -340, (s.z + TILE[i + 1].z) / 2], [TILE[i + 1].x - 70, -250, TILE[i + 1].z]], lit[i + 1] * 0.7 * (1 - sm(t, LE(4) + 0.5, LE(4) + 1.1)), 10, 2.6));
    void pts;
  }
};

/* ---------------------------------------------------------------- 5: the guide (the cover floats above a coin that turns into a stack) */
const CV = {x: X5 - 40, w: 520, h: 600};
/** the guide as an object: a dark brand cover with the title (drawn, so nothing outside the house look) */
const guideCover = (g: G, w: number, h: number, t: number) => {
  const bg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); bg.addColorStop(0, '#1A2336'); bg.addColorStop(1, '#0B0E14');
  D.rrect(g, -w / 2, -h / 2, w, h, 22); g.fillStyle = bg; g.fill(); g.strokeStyle = 'rgba(201,209,222,0.85)'; g.lineWidth = 3; g.stroke();
  g.save(); D.rrect(g, -w / 2, -h / 2, w, h, 22); g.clip();
  V.lighter(g, () => D.glowDot(g, w * 0.22, -h * 0.32, w * 0.8, 0.28, '141,181,255'));
  g.restore();
  g.fillStyle = 'rgba(217,227,242,0.95)'; V.star4(g, w * 0.3, -h * 0.34, 34 + 3 * Math.sin(t * 3)); g.fill();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(141,181,255,0.95)'; g.font = '600 24px InterTightR'; g.fillText('MILLIONAIRE HABITS OS', -w / 2 + 44, -h / 2 + 70);
  g.fillStyle = 'rgba(233,238,246,1)'; g.font = '600 66px InterTightR';
  ['MAKE YOUR', 'FIRST', 'ONLINE'].forEach((x, i) => g.fillText(x, -w / 2 + 44, -h * 0.05 + i * 72));
  g.fillStyle = 'rgba(141,181,255,1)'; g.fillText('DOLLAR', -w / 2 + 44, -h * 0.05 + 3 * 72);
  g.fillStyle = 'rgba(74,86,112,1)'; D.rrect(g, -w / 2 + 44, h / 2 - 70, w * 0.5, 6, 3); g.fill();
};
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.2) return;
  const lt = flick(t, LS(5) - 0.3), k = sm(t, LE(4) - 0.1, LE(4) + 0.5);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.5);
  if (P === 'B') { spot(g, c, t, CV.x, 0, 440, lt, 51, -1800); K3.pool(g, c, CV.x, 0, 520, 0.55 * lt, '170,200,255'); K3.cast(g, c, CV.x, 0, CV.w * 0.9, 120, 0.5 * lt); }
  if (on(P, 0) && at(g, c, 0, P)) {
    const bob = 10 * Math.sin(t * 1.3);
    // the coin stack: one dollar at a time
    const n = 1 + 4 * sm(t, T.dollar - 0.15, T.below + 0.3);
    if (P !== 'R') D.floorShadow(g, CV.x + 400, 0, 130, 0.5 * lt * k);
    rise(g, k, 300, () => D.stack(g, CV.x + 400, 0, n, 110, 24, 0.95 * lt, 0.35 * sm(t, T.dollar, T.dollar + 0.6), 1, 5, -1));
    g.save(); g.translate(CV.x - 130, -400 + bob);
    const rot = -0.05 + 0.025 * Math.sin(t * 0.9);
    g.rotate(rot); g.globalAlpha = k * lt * fa;
    guideCover(g, CV.w, CV.h, t);
    g.globalAlpha = 1; g.restore();
    if (P === 'F') V.lighter(g, () => D.glowDot(g, CV.x - 130, -400 + bob, 420, 0.16 * lt * k * fa, '141,181,255'));
    if (P === 'F') { D.pill(g, CV.x + 400, -250 - 40 * sm(t, T.dollar, T.dollar + 0.5), '$1', sm(t, T.dollar - 0.1, T.dollar + 0.25) * fa, pop(t, T.dollar - 0.1), 40, true); }
    if (P === 'F') D.pill(g, CV.x - 130, -50, 'LINK BELOW', sm(t, T.below - 0.15, T.below + 0.25) * fa, pop(t, T.below - 0.15), 32, false);
  }
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5];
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
    g.fillStyle = d.blue ? `rgba(141,181,255,${0.07 * fa})` : `rgba(217,227,242,${0.05 * fa})`; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = `rgba(42,52,72,${0.15 * fa})`;
    for (let k = 0; k < 5; k++) g.fillRect(-w / 2 + w * 0.12, -h / 2 + h * (0.16 + 0.14 * k), w * (k % 2 ? 0.5 : 0.72), h * 0.035);
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.75 - 0.45 * env(t, LS(5), AT, 0.5);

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
    o.globalAlpha = 0.34 * endFade; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.42 * endFade; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};


/* ---------------------------------------------------------------- headlines, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const line = (l: number, words: [string, string][]) => ({w: words.map((x) => x[0]), at: words.map((x) => wd(l, x[1]))});
const CAPS: Cap[] = [
  {lines: [line(1, [['The', 'the'], ['first', 'first'], ['step.', 'step']])], accent: ['step.'], out: LE(1) + 0.2, y: 300, Z: 100},
  {lines: [line(2, [['Idea.', 'idea']]), line(2, [['AI.', 'ai']]), line(2, [['Store.', 'store']])], accent: ['Store.'], out: LE(2) + 0.1, y: 270, Z: 104},
  {lines: [line(4, [['Steps,', 'steps'], ['in', 'in'], ['order.', 'order']])], accent: ['order.'], out: LE(4) + 0.4, y: 300, Z: 100},
  {lines: [line(5, [['Make', 'make'], ['your', 'your'], ['first', 'first']]), line(5, [['online', 'online'], ['dollar.', 'dollar']])], accent: ['dollar.'], out: AT - 0.35, y: 260, Z: 92},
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
    const s = proj(cam(FLY0), CV.x - 130, -400, 0);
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
export const Ad1: React.FC<{audio?: string}> = ({audio}) => {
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
  const skyCam = (tt: number) => { const c = cam(Math.min(tt, AT + 2)); return {x: c.x * 0.16, y: c.y * 0.16, z: (c.z + 1000) * -0.00045}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="fv" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
