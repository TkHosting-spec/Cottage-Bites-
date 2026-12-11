/* A PATTERN IS NOT A PERSONALITY (Why You Keep Self-Sabotaging Yourself). Cryothum-style standard with layered depth: solid
 * lit objects on one glossy stage, banner stars, one continuous camera with real motion blur, five short lines written by
 * the light. A record on repeat: a pattern. A label maker prints three things you say about yourself and they stick to a
 * jar. A ball runs the same groove until it is a trench; the abandoned project, the midnight order and the promise you
 * broke (a wax seal that snaps) drop onto the pile. A light points at the pile; clear tape wraps the labels until they
 * look permanent. Then the whole sheet of labels peels off in one piece: the jar was never marked. A ball loops a circuit;
 * you notice, say it out loud, flip the switch and it rolls onto a new line. The needle lifts from the worn record and
 * lands on a blank one: a new groove draws itself in blue, and its light goes to the crown. Far behind: drafts drifting. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as O from './draw9';
import * as K3 from '../depth/kit';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh, TAU} = D;
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
const idx = (l: number, word: string, occ = 1) => {
  let c = 0;
  for (let i = 0; i < W[l].length; i++) if (norm(W[l][i][0]) === norm(word) && ++c === occ) return i;
  throw new Error(`word "${word}" not found in line ${l}`);
};
const ws = (l: number, w: number) => W[l][w][1] + VO;
const wd = (l: number, word: string, occ = 1) => ws(l, idx(l, word, occ));
const ls = (l: number) => (TL as number[][])[l][0] + VO;
const le = (l: number) => (TL as number[][])[l][1] + VO;
const AT = le(10) + 0.8; // the record is whole: the shutdown begins its count
export const SELFPATTERN_SECONDS = AT + SHUT.end;
export const T = {
  said: wd(0, 'said'), thats: wd(0, 'thats'), am: wd(0, 'am'),
  disc: wd(1, 'disciplined'), money: wd(1, 'money'), anything: wd(1, 'anything'),
  years: wd(2, 'years'), who2: wd(2, 'who'), habit: wd(3, 'habit'),
  say4: wd(4, 'say'), are4: wd(4, 'are'), aband: wd(4, 'abandoned'), midnight: wd(4, 'midnight'), promise: wd(4, 'promise'), tues: wd(4, 'tuesday'), all4: wd(4, 'all'), pile4: wd(4, 'pile'),
  point: wd(5, 'point'), pile5: wd(5, 'pile'), see: wd(5, 'see'), told: wd(5, 'told'),
  ive: wd(6, 'ive'), brill: wd(6, 'brilliant'), excuse: wd(6, 'excuse'),
  pattern: wd(7, 'pattern'), do7: wd(7, 'do'), are7: wd(7, 'are'),
  notice: wd(8, 'notice'), out8: wd(8, 'out'), putting: wd(8, 'puttingoff'), flipping: wd(8, 'flipping'), switch8: wd(8, 'switch'),
  explain: wd(9, 'explain'), habits: wd(9, 'habits'), vote: wd(9, 'vote'), become: wd(9, 'become'),
  stop: wd(10, 'stop'), change: wd(10, 'change'),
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

/* ---------------------------------------------------------------- the world: one stage, nine stops (x = where each one stands) */
const XA = 0, XB = 1500, XC = 3000, XD = 4500, XE = 6000, XG = 7500, XH = 9500, XEND = 11200;
const KEYS: [number, number, number, number, number][] = [
  [0, -110, -300, -740, 0], [ls(1) - 0.3, -50, -300, -700, 0],
  [ls(1) + 0.55, XB + 20, -330, -800, 0], [ls(2) - 0.55, XB + 50, -325, -770, 0],
  [ls(2) + 0.3, XC + 20, -320, -840, 0], [T.are4 + 0.4, XC + 150, -330, -800, 0],
  [T.aband - 0.9, XD, -330, -830, 0], [T.point + 0.1, XD + 30, -335, -800, 0],
  [T.see - 0.4, XE - 10, -400, -720, 0], [ls(7) - 0.2, XE + 20, -395, -700, 0],
  [T.do7 + 0.5, XE, -380, -640, 0], [ls(8) - 0.1, XE + 10, -380, -650, 0],
  [ls(8) + 0.55, XG + 20, -300, -880, 0], [T.flipping + 0.45, XG + 170, -300, -850, 0],
  [T.switch8 + 0.9, XG + 880, -310, -850, 0],
  [ls(9) + 0.4, XH, -300, -740, 0], [ls(10) - 0.3, XH, -300, -720, 0],
  [ls(10) + 0.9, XH + 10, -320, -760, 0], [AT - 0.5, XH, -350, -900, 0], [AT + 6.5, XH + 20, -700, -1900, 0],
];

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
const KT = KEYS.map((k) => k[0]);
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

const obj = (g: G, c: Cam, z: number, P: Pass, fn: () => void) => { if (on(P, z) && at(g, c, z, P)) fn(); };

/* ---------------------------------------------------------------- A: a record on repeat (x = 0) */
const sceneA = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > ls(1) + 1.8) return;
  const lt = flick(t, 0.05), spin = 0.55 * t, ring = 0.5 + 0.5 * Math.sin(spin * TAU);
  if (P === 'B') {
    spot(g, c, t, XA, 250, 430, lt, 11, -1800);
    K3.pool(g, c, XA, 60, 440, 0.55 * lt, '170,200,255');
    K3.cast(g, c, XA, 0, 540, 250, 0.8 * lt);
  }
  obj(g, c, 0, P, () => rise(g, sm(t, 0, 0.55), 520, () => O.deck(g, XA, 0, 0.9, 0.95 * lt * hz(0), {spin, arm: sm(t, 0.35, 1.0), glow: 0.6, groove: 0.3 + 0.35 * ring})));
};

/* ---------------------------------------------------------------- B: three things you say about yourself, printed and stuck on (x = 1500) */
const BJ = XB + 170, BM = XB - 250;
const LAB = [
  {txt: 'NOT DISCIPLINED', t: T.disc, y: -100, rot: -0.05},
  {txt: 'BAD WITH MONEY', t: T.money, y: -185, rot: 0.04},
  {txt: 'NEVER FINISH', t: T.anything, y: -270, rot: -0.03},
];
const labelsAt = (t: number): O.JLabel[] => LAB.map((L) => ({txt: L.txt, rot: L.rot, y: L.y, k: p(t, L.t - 0.05, L.t + 0.3, back)}));
const LABS_ON: O.JLabel[] = LAB.map((L) => ({txt: L.txt, rot: L.rot, y: L.y, k: 1}));
const sceneB = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < ls(1) - 1.4 || t > ls(2) + 1.0) return;
  const lt = flick(t, ls(1) - 1.0), rs = sm(t, ls(1) - 1.0, ls(1) - 0.4);
  const outs = LAB.map((L) => sm(t, L.t - 0.6, L.t - 0.12) * (1 - sm(t, L.t - 0.08, L.t + 0.18)));
  const cur = Math.max(0, LAB.findIndex((L) => t < L.t + 0.2)), curI = LAB.findIndex((L) => t < L.t + 0.2) < 0 ? 2 : cur;
  const frac = sm(t, LAB[curI].t - 0.6, LAB[curI].t - 0.15);
  const typed = LAB[curI].txt.slice(0, Math.ceil(LAB[curI].txt.length * frac));
  const last = LAB.reduce((m, L) => Math.max(m, pulse(t, L.t + 0.1, 0.3)), 0);
  if (P === 'B') {
    spot(g, c, t, BJ, 260, 360, lt, 21, -1800); spot(g, c, t, BM, 200, 320, lt * 0.8, 22, -1700);
    K3.cast(g, c, BJ, 0, 330, 440, 0.8 * lt); K3.cast(g, c, BM, 0, 360, 150, 0.7 * lt);
    K3.pool(g, c, BJ, 60, 360, 0.45 * lt, '170,200,255');
  }
  obj(g, c, 0, P, () => {
    rise(g, rs, 520, () => O.jar(g, BJ, 0, 1.0, 0.95 * lt * hz(0), {glow: 0.25 + 0.6 * last, labels: labelsAt(t)}));
    rise(g, rs, 400, () => O.labelMaker(g, BM, 0, 0.9, 0.95 * lt * hz(0), 0.5 + 0.5 * Math.max(...outs), Math.max(...outs), typed));
  });
  if (P === 'F' && at(g, c, 0, P)) LAB.forEach((L) => { const k = pulse(t, L.t + 0.14, 0.16); if (k > 0.01) D.glint(g, BJ + 90, L.y * 1.0 - 10, 46, 0.85 * k); });
};

/* ---------------------------------------------------------------- C: years of the same groove (x = 3000) */
const sceneC = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < ls(2) - 1.0 || t > T.aband - 0.45) return;
  const lt = flick(t, ls(2) - 0.8), tt = Math.max(0, t - ls(2) + 0.6), grow2 = sm(t, T.say4, T.are4 + 0.3), fo = 1 - sm(t, T.aband - 0.85, T.aband - 0.45);
  const u = 0.5 - 0.5 * Math.cos(tt * 0.9 * Math.PI);
  const depth = 0.06 + 0.94 * sm(t, ls(2), T.are4);
  const glow = (0.3 + 0.7 * pulse(t, T.habit + 0.1, 0.5) + 0.5 * grow2) * fo;
  if (P === 'B') {
    spot(g, c, t, XC, 220, 420, lt, 31, -1800);
    K3.cast(g, c, XC, 0, 760, 240, 0.8 * lt); K3.pool(g, c, XC, 60, 440, 0.45 * lt, '170,200,255');
    K3.cast(g, c, XC + 380, 520, 240 + 160 * grow2, 330 + 220 * grow2, 0.5 * lt * fo);
  }
  obj(g, c, 0, P, () => rise(g, sm(t, ls(2) - 1.0, ls(2) - 0.4), 400, () => { g.globalAlpha *= fo; O.groove(g, XC - 30, 0, 740, 0.95 * lt * hz(0), depth, u, glow); }));
  // behind it: the jar with its labels: the identity it keeps getting blamed on
  obj(g, c, 520, P, () => rise(g, sm(t, ls(2) - 0.6, ls(2) + 0.1), 600, () => { g.globalAlpha *= fo; O.jar(g, mix(XC + 400, XC + 330, grow2), 0, mix(0.8, 1.45, grow2), (0.8 + 0.2 * grow2) * lt * hz(520), {glow: 0.2 + 0.7 * pulse(t, T.who2 + 0.15, 0.45) + 0.9 * grow2, labels: LABS_ON, seal: grow2}); }));
};

/* ---------------------------------------------------------------- D: the abandoned project, the midnight order, the promise you broke (x = 4500) */
const ITEMS = [{k: 'bird', x: XD - 200, t: T.aband - 0.3}, {k: 'parcel', x: XD + 200, t: T.midnight - 0.3}, {k: 'seal', x: XD, t: T.promise - 0.3}];
const sceneD = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < T.aband - 1.0 || t > T.see + 0.8) return;
  const lt = flick(t, T.aband - 0.9), fo = 1 - sm(t, T.see - 0.25, T.see + 0.35);
  const land = ITEMS.map((it) => sm(t, it.t + 0.34, it.t + 0.6));
  const n = 0.3 * land[0] + 0.3 * land[1] + 0.25 * land[2] + 0.15 * sm(t, T.all4, T.pile4 + 0.3);
  const crack = sm(t, T.tues - 0.05, T.tues + 0.25), glowP = pulse(t, T.pile4 + 0.1, 0.5) + 0.35 * sm(t, T.pile5 - 0.3, T.pile5 + 0.3) * fo;
  if (P === 'B') {
    spot(g, c, t, XD, 300, 480, lt * fo, 41, -1900);
    K3.cast(g, c, XD, 260, 620, 200 + 190 * n, 0.8 * lt * fo * n);
    ITEMS.forEach((it, i) => { if (i < 2) K3.cast(g, c, it.x, 0, 200, 150, 0.7 * land[i] * fo); K3.pool(g, c, it.x, 40, 170, 0.5 * pulse(t, it.t + 0.4, 0.14), '170,200,255'); });
  }
  obj(g, c, 260, P, () => { O.heap(g, XD, 0, 640, 1.25 * hz(260) * lt * fo, n); if (glowP > 0.01) V.lighter(g, () => D.glowDot(g, XD, -110, 330, 0.3 * glowP * fo)); });
  obj(g, c, 0, P, () => {
    ITEMS.forEach((it, i) => {
      if (t < it.t) return;
      const u = drop(t, it.t, 0.38), dy = -(1 - u) * 1500, sq = 1 - 0.1 * pulse(t, it.t + 0.4, 0.07);
      g.save(); g.translate(0, dy); g.globalAlpha *= fo;
      if (i === 0) O.birdhouse(g, it.x, 0, 0.95 * sq, 0.95 * lt * hz(0));
      if (i === 1) O.parcel(g, it.x, 0, 0.95 * sq, 0.95 * lt * hz(0));
      if (i === 2) O.seal(g, it.x, -150, 1.0, 0.95 * lt * hz(0), crack);
      g.restore();
    });
  });
  // a light points at the pile: "you point at the pile"
  if (P === 'F') {
    const u = sm(t, T.point - 0.1, T.pile5 + 0.1), a = u * (1 - sm(t, T.see - 0.25, T.see + 0.2));
    if (a > 0.01) { const pts = Array.from({length: 18}, (_, i) => bez([XD - 760, -1250, 0], [XD - 360, -1500, 0], [XD - 40, -440, 160], (i / 17) * u)); ribbon(g, c, pts, a, 16, 3.6); }
  }
};

/* ---------------------------------------------------------------- E+F: tape over the labels until they look permanent; then the whole sheet peels off (x = 6000) */
const sceneE = (g: G, c: Cam, t: number, P: Pass) => {
  const t0 = T.see - 0.95, t1 = ls(8) + 0.8;
  if (t < t0 || t > t1) return;
  const lt = flick(t, t0 + 0.05), rs = sm(t, t0 + 0.05, t0 + 0.6);
  const tape = sm(t, T.see, T.see + 0.4) + sm(t, T.told, T.told + 0.4) + sm(t, T.ive, T.ive + 0.35) + sm(t, T.brill, T.brill + 0.35);
  const peel = sm(t, T.do7 - 0.05, T.do7 + 1.35), seal = sm(t, T.excuse, T.excuse + 0.5) * (1 - sm(t, T.do7, T.do7 + 0.6));
  const glow = 0.2 + 0.9 * sm(t, T.are7, T.are7 + 0.7) + 0.4 * pulse(t, T.excuse + 0.2, 0.4);
  if (P === 'B') { spot(g, c, t, XE, 240, 380, lt, 51, -1800); K3.pool(g, c, XE, 60, 380, 0.5 * lt, '170,200,255'); K3.cast(g, c, XE, 0, 350, 480, 0.8 * lt); }
  obj(g, c, 0, P, () => rise(g, rs, 560, () => O.jar(g, XE, 0, 1.15, 0.95 * lt * hz(0), {glow, labels: LABS_ON, tape, peel, seal})));
  if (P === 'F' && at(g, c, 0, P)) { // glints as each layer of tape seals
    [T.see, T.told, T.ive, T.brill].forEach((tk, i) => { const k = pulse(t, tk + 0.3, 0.16); if (k > 0.01) D.glint(g, XE + (i % 2 ? 80 : -80), -300 + i * 52, 44, 0.9 * k); });
  }
};

/* ---------------------------------------------------------------- G: a ball runs the same loop; notice it, say it, flip the switch (x = 7500) */
const SP = 1.45, GT0 = ls(8) - 0.3, FLIP = T.flipping + 0.05;
const MJ = Math.ceil((SP * (FLIP + 0.3 - GT0) + Math.PI) / TAU), TJ = GT0 + (MJ * TAU - Math.PI) / SP;
const ballG = (t: number) => {
  const cy = O.TR.cy - 26;
  if (t < TJ) { const th = SP * (t - GT0) + Math.PI; return {x: XG + O.TR.rx * Math.cos(th), y: cy + O.TR.ry * Math.sin(th)}; }
  const d = t - TJ; return {x: XG + O.TR.rx + 120 * d + 330 * d * d, y: cy};
};
const sceneG = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < ls(8) - 1.4 || t > ls(9) + 1.4) return;
  const lt = flick(t, ls(8) - 1.0), rs = sm(t, ls(8) - 1.1, ls(8) - 0.4);
  const gl = sm(t, T.notice, T.notice + 0.4) * (1 - 0.5 * sm(t, FLIP, FLIP + 0.5)), br = sm(t, FLIP - 0.05, FLIP + 0.95), fl = sm(t, FLIP, FLIP + 0.3);
  if (P === 'B') { spot(g, c, t, XG + 120, 250, 560, lt, 61, -1800); K3.pool(g, c, XG + 160, 60, 560, 0.4 * lt, '170,200,255'); K3.cast(g, c, XG, 0, 800, 200, 0.7 * lt); }
  obj(g, c, 0, P, () => {
    rise(g, rs, 400, () => O.track(g, XG, 0, 0.95 * lt * hz(0), br));
    rise(g, rs, 400, () => O.lever(g, XG + O.TR.rx + 70, 0, 0.9, 0.95 * lt * hz(0), fl, 0.8 * sm(t, T.switch8 - 0.5, T.switch8) + 0.5 * pulse(t, FLIP, 0.4)));
    if (P !== 'R') {
      const b = ballG(t);
      V.lighter(g, () => { [T.out8, T.putting].forEach((ta) => { const k = (t - ta) / 0.95; if (k > 0 && k < 1) { D.glowDot(g, b.x, b.y, 10, 0.0); g.beginPath(); g.ellipse(b.x, b.y + 22, 40 + 220 * k, 16 + 90 * k, 0, 0, TAU); g.strokeStyle = `rgba(141,181,255,${0.6 * (1 - k)})`; g.lineWidth = 5 * (1 - k) + 1.5; g.stroke(); } }); });
      O.ball(g, b.x, b.y, 24, 0.98 * lt * hz(0), gl + 0.3 * sm(t, FLIP + 0.2, TJ + 0.6));
    }
  });
};

/* ---------------------------------------------------------------- H: the needle lifts off the worn record and lands on a blank one (x = 9500) */
const kRec = () => ({x: XH - 36, y: -135, z: 0});
const sceneH = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < ls(9) - 1.3) return;
  const lt = flick(t, ls(9) - 0.9), rs = sm(t, ls(9) - 1.2, ls(9) - 0.55);
  const swap = sm(t, T.become - 0.3, T.become + 0.12);
  const arm = clamp(1 - sm(t, T.vote - 0.25, T.vote + 0.55) + sm(t, T.become + 0.4, T.become + 1.0));
  const groove = 0.95 * sm(t, T.explain - 0.2, T.habits + 0.3) * (1 - sm(t, T.vote - 0.1, T.vote + 0.45)) * (1 - swap);
  const spiral = sm(t, T.become + 0.35, le(10) - 0.35), label = sm(t, T.change - 0.3, T.change + 0.5);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') { spot(g, c, t, XH, 250, 440, lt, 71, -1800); K3.pool(g, c, XH, 60, 460, 0.55 * lt * fa, '170,200,255'); K3.cast(g, c, XH, 0, 540, 250, 0.8 * lt * fa); }
  obj(g, c, 0, P, () => rise(g, rs, 520, () => O.deck(g, XH, 0, 0.9, 0.95 * lt * hz(0), {spin: 0.55 * t, arm, glow: 0.5 + 0.7 * spiral, groove, blank: swap, spiral, label})));
  if (P === 'F' && at(g, c, 0, P)) { const k = pulse(t, T.become - 0.02, 0.18); if (k > 0.01) D.glint(g, XH - 36, -135, 110, 0.95 * k); }
};

/* ---------------------------------------------------------------- the floor line (the stage lip) */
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

/** how far out of focus the back layer is (1 = fully soft): sharper as the last record comes up */
const dofB = (t: number) => 0.78 - 0.4 * env(t, ls(10) - 0.6, AT, 0.5) - 0.25 * env(t, T.do7 - 0.5, T.do7 + 2.2, 0.4);
const SCENES = [sceneA, sceneB, sceneC, sceneD, sceneE, sceneG, sceneH];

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


/* ---------------------------------------------------------------- five lines of text, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const cw = (l: number, i0: number, words: string[]) => ({w: words, at: words.map((_, i) => ws(l, i0 + i))});
const I4 = idx(4, 'all');
const CAPS: Cap[] = [
  {lines: [cw(0, 6, ["That's", 'just']), cw(0, 8, ['how', 'I', 'am.'])], accent: ['am.'], out: ls(1) - 0.2, y: 300, Z: 104},
  {lines: [cw(4, I4, ['All', 'of', 'it']), cw(4, I4 + 3, ['goes', 'on', 'the', 'pile.'])], accent: ['pile.'], out: T.point - 0.3, y: 290, Z: 96},
  {lines: [cw(7, 1, ['A', 'pattern', 'is']), cw(7, 4, ['something', 'you', 'do.'])], accent: ['do.'], out: ls(8) - 0.15, y: 290, Z: 96},
  {lines: [cw(9, 6, ['It', "doesn't"]), cw(9, 8, ['get', 'a', 'vote.'])], accent: ['vote.'], out: ls(10) - 0.15, y: 290, Z: 100},
  {lines: [cw(10, 0, ['Stop', 'calling', 'it']), cw(10, 3, ['who', 'you', 'are,']), cw(10, 6, ['when', "it's", 'something']), cw(10, 9, ['you', 'can', 'change.'])], accent: ['change.'], out: AT - 0.35, y: 240, Z: 72},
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
/** the light: writes each line word by word, and at the end leaves the plane that flew highest, for the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const k = kRec(), s = proj(cam(FLY0), k.x, k.y, k.z);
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

export const SelfPattern: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ready = useReelFonts();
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
