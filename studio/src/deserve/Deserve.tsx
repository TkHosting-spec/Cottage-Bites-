/* WHEN SUCCESS MAKES YOU UNCOMFORTABLE (Cryothum-style standard: objects only, banner stars, one continuous camera).
 * A candle burns down for ages and becomes a trophy. Glass drops over it and lasers switch on, as if it were stolen.
 * A "well done" rosette bounces off the glass; dice roll a double six. Five stars light up, an hourglass flips, a
 * magnifying glass comes to check. A row of empty plinths waits to be filled. Your mate's identical trophy gets
 * confetti, fireworks and a meter in the red; yours gets confetti that freezes and falls, and a count that rolls back
 * to zero. Results rise on a card, but the mirror still shows the candle. Years of trophies fill a row behind it.
 * A rosette lands and stays. The card turns into written wins that hold off a doubt cloud. The mirror finally shows
 * the trophy; the light flies into the crown and the system powers down. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as E from './draw3';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh, K} = D;
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const ws = (l: number, w: number) => W[l][w][1] + VO;
const le = (l: number) => (TL as number[][])[l][1] + VO;
const AT = le(11) + 0.95; // the crown is whole: the shutdown begins its count
export const DESERVE_SECONDS = AT + SHUT.end;
export const T = {
  ages: ws(0, 5), finally: ws(0, 7), got0: ws(0, 8), it0: ws(0, 9),
  so1: ws(1, 0), feel: ws(1, 6), got1: ws(1, 10), away: ws(1, 11), something: ws(1, 13),
  someone: ws(2, 0), well2: ws(2, 2), done2: ws(2, 3), oh: ws(2, 6), i2: ws(2, 7), lucky: ws(2, 10),
  people: ws(3, 0), good: ws(3, 3), this3: ws(3, 5), think: ws(3, 8), give: ws(3, 9), month: ws(3, 12), theyll: ws(3, 13), out: ws(3, 16),
  so4: ws(4, 0), enjoying: ws(4, 3), already: ws(4, 6), working: ws(4, 7), prove: ws(4, 9), fluke: ws(4, 13),
  heres: ws(5, 0), me: ws(5, 3), if5: ws(5, 4), mate: ws(5, 7), did2: ws(5, 11), loudest: ws(5, 15), cheering: ws(5, 17),
  but: ws(6, 0), you6: ws(6, 3), suddenly: ws(6, 4), doesnt: ws(6, 6), count: ws(6, 7),
  results: ws(7, 1), moved: ws(7, 2), your7: ws(7, 3), picture: ws(7, 4), didnt: ws(7, 7),
  years: ws(8, 3), successful: ws(8, 5), and8: ws(8, 6), still: ws(8, 7), see: ws(8, 9), deserves: ws(8, 14), it8: ws(8, 15),
  so9: ws(9, 0), well9: ws(9, 5), done9: ws(9, 6), just9: ws(9, 7), thank: ws(9, 9), you9: ws(9, 10), stop: ws(9, 12), there: ws(9, 13),
  write: ws(10, 0), win: ws(10, 2), down: ws(10, 3), read: ws(10, 4), days: ws(10, 9), doubt: ws(10, 11),
  learn: ws(11, 0), recognise: ws(11, 2), person: ws(11, 4), achievements: ws(11, 6), proving: ws(11, 8), be: ws(11, 11),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeIn3 = (x: number) => x * x * x;
const easeOut3 = (x: number) => 1 - (1 - x) ** 3;

/* ---------------------------------------------------------------- camera: one continuous glide (monotone cubic per axis) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const KEYS: [number, number, number, number, number][] = [
  [0, 0, -385, -660, 0], [2.7, 0, -395, -575, 0], [3.55, 0, -405, -770, 0], [4.45, 10, -405, -950, 0], [7.3, 40, -412, -1010, 0.003],
  [8.6, 150, -400, -930, 0], [9.8, 175, -390, -905, 0], [10.95, -30, -372, -930, -0.002],
  [12.6, -70, -470, -1000, 0], [14.4, 70, -420, -910, 0], [16.1, 10, -405, -790, 0.002],
  [17.4, 130, -425, -990, 0], [20.5, 1100, -560, -1350, 0],
  [21.7, 1700, -480, -1250, 0], [23.3, 2400, -392, -905, 0], [25.4, 2410, -400, -865, 0], [27.4, 2430, -455, -1060, 0],
  [28.7, 2710, -432, -1260, 0], [29.85, 3030, -402, -950, 0], [31.95, 3050, -392, -825, 0],
  [32.95, 3700, -462, -905, 0], [33.85, 3730, -462, -885, 0], [35.15, 4480, -425, -1000, 0], [36.45, 4500, -422, -945, 0],
  [38.6, 5200, -800, -1950, 0], [40.2, 5250, -830, -2050, 0], [42.05, 4520, -432, -965, 0], [43.9, 4540, -424, -885, 0],
  [45.6, 4450, -422, -1000, 0], [48.0, 4420, -402, -885, 0], [49.75, 4432, -402, -855, 0],
  [50.75, 3700, -472, -885, 0], [53.5, 3712, -472, -825, 0],
  [54.75, 4560, -425, -960, 0], [58.1, 4565, -432, -765, 0], [AT + 6.5, 4570, -440, -725, 0],
];
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length, d: number[] = [], h: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); d.push((ys[i + 1] - ys[i]) / h[i]); }
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) continue;
    const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  return (t: number) => {
    if (t <= xs[0]) return ys[0];
    if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (t > xs[i + 1]) i++;
    const s = (t - xs[i]) / h[i], s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h[i] * m[i + 1];
  };
};
const KT = KEYS.map((k) => k[0]);
const CX = monotone(KT, KEYS.map((k) => k[1])), CY = monotone(KT, KEYS.map((k) => k[2])), CZ = monotone(KT, KEYS.map((k) => k[3])), CR = monotone(KT, KEYS.map((k) => k[4]));
const cam = (t: number): Cam => ({x: CX(t) + Math.sin(t * 0.37) * 7 + Math.sin(t * 0.83) * 3, y: CY(t) + Math.cos(t * 0.29) * 6, z: CZ(t) + Math.sin(t * 0.23) * 10, r: CR(t) + Math.sin(t * 0.21) * 0.004});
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
const spotW = (g: G, c: Cam, t: number, sx: number, sy: number, sz: number, px: number, py: number, pz: number, pw: number, a: number, seed: number) => {
  if (a <= 0.003 || pz - c.z < 40) return;
  const s = proj(c, sx, sy, sz), q = proj(c, px, py, pz);
  scr(g); D.spot(g, s.x, s.y, q.x, q.y, pw * q.S, a, t, seed, 30 * s.S);
};
const add = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on: number) => (t < on ? 0 : t < on + 0.05 ? 1 : t < on + 0.1 ? 0.3 : sm(t, on + 0.1, on + 0.25));
const spring = (t: number, at: number, amp: number, f = 9, d = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * d) * Math.sin((t - at) * f));
const pulse = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
const txt = (g: G, s: string, x: number, y: number, font: string, fill: string, spacing = 0, align: CanvasTextAlign = 'center') => {
  g.font = font; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle';
  (g as unknown as {letterSpacing: string}).letterSpacing = `${spacing}px`; g.fillText(s, x, y); (g as unknown as {letterSpacing: string}).letterSpacing = '0px';
};
/** something rising out of the floor: clip to above y = 0 and draw it lowered by (1 - k) * h */
const rise = (g: G, k: number, h: number, fn: () => void) => {
  if (k <= 0.003) return;
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5); g.clip(); g.translate(0, (1 - k) * h); fn(); g.restore();
};

/* ---------------------------------------------------------------- world layout */
const XA = 0, PW = 200, PH = 210;                  // your trophy (the first one)
const XLP = -340, XRP = 340, POSTH = 560;          // laser posts
const ZD = -140, DS = 74;                          // dice plane, die size
const ROW = Array.from({length: 9}, (_, k) => ({x: 420 + 330 * k, z: 260 + 560 * k, at: T.already + 0.02 + 0.19 * k}));
const XM8 = 2400, XY = 3050;                       // your mate's trophy, then yours
const XCH = 3700, CHY = -560, CHW = 380, CHH = 300; // results card
const XT3 = 4380, XMR = 4640, ZMR = 220, MRW = 300, MRH = 520; // the trophy in front of the mirror
const YROW = Array.from({length: 8}, (_, k) => ({x: 4980 + 300 * k, z: 640 + 520 * k, at: T.years - 0.05 + 0.26 * k}));

/* ---------------------------------------------------------------- S1: a candle burns for ages and becomes the trophy */
const MELT = (t: number) => 1 - (1 - lin(t, 0.35, T.finally)) ** 1.4;
const TROPHY_UP = T.got0 - 0.12;
const spotA = (t: number) => flick(t, T.got0 - 0.05) * (1 - 0.68 * sm(t, T.enjoying - 0.1, T.enjoying + 0.5)) * (1 - sm(t, 20.4, 21.4));
const sceneA = (g: G, c: Cam, t: number, R: boolean) => {
  if (t > 22.0) return;
  const sp = spotA(t);
  if (!R) spotW(g, c, t, XA, -1800, 0, XA, 0, 0, 230, sp, 1);
  if (!pl(g, c, 0, R)) return;
  if (!R) D.floorShadow(g, XA, 0, 200, 0.9);
  const lum = 0.42 + 0.5 * sp;
  const top = E.plinth(g, XA, 0, PW, PH, lum);
  // the candle
  const melt = MELT(t), out = sm(t, T.finally, T.got0 + 0.05);
  if (t < T.got0 + 0.6) {
    const h = mix(300, 22, melt), fl = (1 - out) * (0.9 + 0.1 * Math.sin(t * 13));
    alpha(g, 1 - sm(t, T.got0 - 0.1, T.got0 + 0.4), () => E.candle(g, XA, top, 72, h, 0.62 + 0.25 * (1 - out), fl, t));
    if (!R) add(g, () => D.glowDot(g, XA, top - h - 40, 420, 0.12 * (1 - out)));
  }
  // the trophy grows out of the stub
  const k = p(t, TROPHY_UP, TROPHY_UP + 0.55, back);
  if (k > 0.003) {
    g.save(); g.translate(XA, top); g.scale(mix(0.55, 1, clamp(k)), k);
    E.trophy(g, 0, 0, 1, lum + 0.08, 0, 0.15 * pulse(t, T.it0, 0.4));
    g.restore();
    if (!R && t < T.it0 + 0.8) D.glint(g, XA + 62, top - 296, 40, pulse(t, T.it0 + 0.05, 0.18));
  }
  if (R) return;
  // the days it took
  const dk = p(t, 0.4, 0.7) * (1 - sm(t, T.finally - 0.2, T.finally + 0.2));
  if (dk > 0.01) {
    const n = Math.round(1 + 1246 * easeIn3(lin(t, 0.55, T.finally - 0.25)) ** 0.6);
    D.pill(g, XA, top - 380, `DAY ${n.toLocaleString('en-GB')}`, dk, 0.9 + 0.1 * dk, 30, true);
  }
};
/** light gathering into the trophy as it forms */
const sparksA = (g: G, c: Cam, t: number) => {
  const u0 = T.finally - 0.05; if (t < u0 || t > u0 + 1.4) return;
  if (!pl(g, c, 0)) return;
  add(g, () => {
    for (let i = 0; i < 40; i++) {
      const u = clamp((t - u0 - hsh(i * 3.1) * 0.35) / 0.8); if (u <= 0 || u >= 1) continue;
      const a0 = hsh(i * 1.7) * Math.PI * 2, r0 = 90 + 260 * hsh(i * 5.3), e = inOut(u);
      const x = mix(XA + Math.cos(a0) * r0, XA + (hsh(i * 7.1) - 0.5) * 120, e), y = mix(-PH - 40 + Math.sin(a0) * r0 * 0.6, -PH - 120 - hsh(i * 2.9) * 180, e);
      D.glowDot(g, x, y, 18, 0.8 * Math.sin(Math.PI * u));
    }
  });
};

/* ---------------------------------------------------------------- S2: glass and lasers, as if it were stolen */
const CASE0 = T.so1 + 0.12, CASE1 = CASE0 + 0.38;
const caseY = (t: number) => (t < CASE1 ? -760 * (1 - easeIn3(lin(t, CASE0, CASE1))) : spring(t, CASE1, -10, 22, 9)) - 900 * easeIn3(lin(t, T.enjoying - 0.1, T.enjoying + 0.7));
const postK = (t: number) => sm(t, CASE1 + 0.05, CASE1 + 0.6) * (1 - sm(t, T.enjoying, T.enjoying + 0.7));
const BEAMS: [number, number][] = [[0, 1], [1, 0], [1, 2], [2, 1], [2, 3], [3, 2], [0, 0], [3, 3]];
const beamOn = (t: number, i: number) => flick(t, CASE1 + 0.55 + 0.1 * i) * (1 - sm(t, T.enjoying - 0.15, T.enjoying + 0.3)) * (0.78 + 0.22 * Math.sin(t * 11 + i * 2));
const sceneCase = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < CASE0 || t > T.enjoying + 1) return;
  if (!pl(g, c, 0, R)) return;
  const pk = postK(t);
  const nodes: number[][] = [];
  for (const [x, side] of [[XLP, 0], [XRP, 1]] as [number, number][]) {
    rise(g, pk, POSTH + 20, () => { nodes[side] = E.laserPost(g, x, 0, POSTH, 0.6, Math.max(...BEAMS.map((_, i) => beamOn(t, i)))); });
  }
  if (R) return;
  E.glassCase(g, XA, -PH + caseY(t), 270, 390, 1, 0.9);
  if (t > CASE1 - 0.02 && t < CASE1 + 0.5) D.glint(g, XA - 120, -PH - 380, 46, 1 - lin(t, CASE1, CASE1 + 0.5));
  if (pk > 0.5 && nodes[0] && nodes[1]) {
    const sweep = Math.sin(t * 1.3) * 26;
    BEAMS.forEach(([a, b], i) => {
      const on = beamOn(t, i) * (1 + 0.7 * pulse(t, T.got1 + 0.2, 0.35));
      E.beam(g, XLP, nodes[0][a] + sweep * (i % 2 ? 1 : -1) * 0.4, XRP, nodes[1][b] - sweep * 0.4, on);
    });
  }
};

/* ---------------------------------------------------------------- S3: the rosette bounces off; the dice */
const ROS_IN = T.someone + 0.02, ROS_AT = T.done2 + 0.25, BOUNCE = T.oh - 0.02;
const rosettePos = (t: number) => {
  if (t < BOUNCE) {
    const u = p(t, ROS_IN, ROS_AT, inOut), x0 = 760, y0 = -820, cx = 470, cy = -960, x1 = 200, y1 = -440;
    const x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1 + Math.sin(t * 3) * 6 * u;
    return {x, y, rot: (1 - u) * 1.4 + Math.sin(t * 2.2) * 0.06, s: 0.82, flat: 0};
  }
  const tb = t - BOUNCE, land = 0.62;
  if (tb < land) { const u = tb / land; return {x: 200 + 300 * u, y: -440 - 300 * u + 710 * u * u - 0, rot: 3.6 * tb, s: 0.82, flat: 0}; }
  return {x: 500 + 18 * easeOut3(clamp((tb - land) / 0.3)), y: -30 + spring(t, BOUNCE + land, -16, 18, 8), rot: 3.6 * land + 0.4 * easeOut3(clamp((tb - land) / 0.3)), s: 0.82, flat: clamp((tb - land) / 0.15)};
};
const sceneRosette = (g: G, c: Cam, t: number) => {
  if (t < ROS_IN || t > 18.2) return;
  if (!pl(g, c, 0)) return;
  const q = rosettePos(t), fade = 1 - sm(t, 17.0, 17.8), lum = 0.85 - 0.3 * q.flat;
  alpha(g, fade * p(t, ROS_IN, ROS_IN + 0.25), () => {
    if (q.flat > 0) { g.save(); g.translate(q.x, q.y); g.scale(1, mix(1, 0.32, q.flat)); E.rosette(g, 0, 0, q.s, q.rot, lum, 1); g.restore(); }
    else E.rosette(g, q.x, q.y, q.s, q.rot, lum, 1);
  });
  if (t > BOUNCE && t < BOUNCE + 0.4) D.glint(g, 140, -440, 40, 1 - lin(t, BOUNCE, BOUNCE + 0.4));
};
const DICE = [{x0: -900, x1: -300, d: 0}, {x0: -820, x1: -170, d: 0.09}];
const DICE0 = T.i2 - 0.05, DICE1 = T.lucky + 0.5;
const sceneDice = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < DICE0 || t > 18.0) return;
  const sp = flick(t, DICE1 - 0.05) * (1 - sm(t, 16.6, 17.4)) * 0.7;
  if (!R) spotW(g, c, t, -235, -1500, ZD, -235, 0, ZD, 170, sp, 2);
  if (!pl(g, c, ZD, R)) return;
  const fade = 1 - sm(t, 16.9, 17.7);
  DICE.forEach((dd, i) => {
    const u = easeOut3(lin(t, DICE0 + dd.d, DICE1 + dd.d)), x = mix(dd.x0, dd.x1, u);
    const ang = (x - dd.x1) / (DS / 2) * 0.62, hop = Math.abs(Math.sin(ang * 2)) * 16 * (1 - u);
    const face = u >= 1 ? 6 : [3, 5, 2, 4, 1, 6][Math.floor(Math.abs(ang) / (Math.PI / 2)) % 6];
    if (!R) D.floorShadow(g, x, 0, 60, 0.7 * fade);
    alpha(g, fade * p(t, DICE0 + dd.d, DICE0 + dd.d + 0.12), () => E.die(g, x, -DS / 2 - 4 - hop, DS, ang % (Math.PI / 2), face, 0.62 + 0.35 * sp + 0.1 * i));
  });
};

/* ---------------------------------------------------------------- S4: five stars, the hourglass, the magnifier */
const scenePraise = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < T.people - 0.3 || t > 18.0) return;
  if (!pl(g, c, 0, R)) return;
  const fade = 1 - sm(t, 16.6, 17.4);
  if (!R) {
    const s = p(t, T.people - 0.15, T.people + 0.3, back);
    alpha(g, fade, () => { g.save(); g.translate(-235, -880); g.scale(s, s); E.starCard(g, 0, 0, 340, 5 * lin(t, T.people + 0.25, T.this3 + 0.05), 0.9, clamp(s)); g.restore(); });
  }
  if (R) return;
  // the magnifying glass comes to check
  const M0 = T.theyll - 0.35, M1 = T.out + 0.15;
  if (t > M0) {
    const u = p(t, M0, M1, inOut), mx = mix(-720, 30, u) + Math.sin((t - M1) * 2.2) * 26 * clamp((t - M1) * 2), my = mix(-300, -400, u) + Math.cos((t - M1) * 1.7) * 10 * clamp((t - M1) * 2);
    alpha(g, fade * p(t, M0, M0 + 0.2), () => E.magnifier(g, mx, my, 74, 0.85, 0.9));
    if (t > M1 - 0.1 && t < M1 + 0.5) D.glint(g, mx - 30, my - 34, 30, pulse(t, M1 + 0.1, 0.15));
  }
};

/** the hourglass drops in (front, right), flips on "give it a month", the sand starts to run */
const XH = 330;
const sceneHourglass = (g: G, c: Cam, t: number, R: boolean) => {
  const H0 = T.think - 0.15, H1 = H0 + 0.4;
  if (t < H0 || t > 18.0) return;
  if (!pl(g, c, ZD, R)) return;
  const fade = 1 - sm(t, 16.6, 17.4);
  const cy = (t < H1 ? mix(-1000, -122, easeIn3(lin(t, H0, H1))) : -122 + spring(t, H1, -12, 20, 9)) - (t > T.give - 0.05 && t < T.give + 0.55 ? Math.sin(Math.PI * lin(t, T.give - 0.05, T.give + 0.55)) * 90 : 0);
  const ang = Math.PI * p(t, T.give - 0.05, T.give + 0.55, inOut);
  const run = lin(t, T.give + 0.55, 19.5) * 0.65, flipped = t > T.give + 0.3;
  if (!R) D.floorShadow(g, XH, 0, 110, 0.8 * fade);
  alpha(g, fade, () => E.hourglass(g, XH, cy, 0.92, ang, flipped ? 1 - run : 0, flipped ? run : 1, 0.82, t));
};

/* ---------------------------------------------------------------- S5: plinths waiting to be filled */
const sceneRow = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < ROW[0].at - 0.1 || t > 23.2) return;
  const fade = 1 - sm(t, 21.6, 23.0);
  for (let k = ROW.length - 1; k >= 0; k--) {
    const r = ROW[k], kk = p(t, r.at, r.at + 0.45, back), sp = flick(t, r.at + 0.25) * fade * 0.8;
    if (!R) spotW(g, c, t, r.x, -1500, r.z, r.x, 0, r.z, 150, sp, 10 + k);
    if (!pl(g, c, r.z, R)) continue;
    alpha(g, fade, () => rise(g, clamp(kk), 240, () => E.plinth(g, r.x, 0, 170, 210, 0.42 + 0.45 * sp)));
  }
};

/* ---------------------------------------------------------------- S6: your mate's trophy: everyone cheers */
const MATE_UP = T.mate - 0.08, LOUD = T.loudest - 0.06;
const spotM = (t: number) => flick(t, T.if5 - 0.1) * (1 - sm(t, 31.6, 32.6));
const cannonK = (t: number) => p(t, T.mate + 0.2, T.mate + 0.6, back);
const sceneMate = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 20.5 || t > 33.0) return;
  const sp = spotM(t), sway = Math.sin(t * 2.4) * 120 * sm(t, LOUD, LOUD + 0.4);
  if (!R) { spotW(g, c, t, XM8 + sway, -1800, 0, XM8, 0, 0, 240, sp, 20); spotW(g, c, t, XM8 - 600 - sway, -1700, 300, XM8, 0, 0, 200, 0.5 * sp * sm(t, LOUD, LOUD + 0.3), 21); spotW(g, c, t, XM8 + 600 + sway, -1700, 300, XM8, 0, 0, 200, 0.5 * sp * sm(t, LOUD, LOUD + 0.3), 22); }
  if (!pl(g, c, 0, R)) return;
  const lum = 0.42 + 0.5 * sp;
  if (!R) D.floorShadow(g, XM8, 0, 200, 0.9);
  const top = E.plinth(g, XM8, 0, PW, PH, lum);
  const k = p(t, MATE_UP, MATE_UP + 0.55, back);
  if (k > 0.003) { g.save(); g.translate(XM8, top); g.scale(mix(0.55, 1, clamp(k)), k); E.trophy(g, 0, 0, 1, lum + 0.1, 0, 0.35 * sm(t, LOUD, LOUD + 0.5)); g.restore(); }
  const ck = cannonK(t), kick = pulse(t, LOUD + 0.04, 0.06);
  for (const [x, a] of [[XM8 - 240, -0.38], [XM8 + 240, 0.38]] as [number, number][]) {
    if (ck > 0.01) { g.save(); g.translate(x, 0); g.scale(ck, ck); E.cannon(g, 0, 0, 1, a, 0.7 + 0.2 * sp, kick); g.restore(); }
  }
  // the meter: how loud you'd be
  const lvl = clamp(0.12 + 0.1 * Math.sin(t * 7) * (1 - sm(t, LOUD, LOUD + 0.2)) + 0.88 * sm(t, LOUD - 0.25, LOUD + 0.2) - 0.07 * Math.abs(Math.sin(t * 13)) * sm(t, LOUD, LOUD + 0.3) - 0.7 * sm(t, 28.6, 29.6));
  rise(g, p(t, T.if5, T.if5 + 0.5, back), 460, () => E.meter(g, XM8 - 365, 0, 420, lvl, 0.75));
};
const CONF = Array.from({length: 130}, (_, i) => {
  const side = i % 2, h = hsh(i * 3.3), h2 = hsh(i * 7.9);
  return {x0: XM8 + (side ? 240 : -240) + (side ? 1 : -1) * 50, y0: -150, vx: (side ? 1 : -1) * (60 + 820 * h) + (side ? -1 : 1) * 160, vy: -(850 + 1250 * h2), spin: (hsh(i * 2.1) - 0.5) * 18, c: [K.card, K.b3, K.glow, K.white][i % 4], d: hsh(i * 5.5) * 0.16};
});
const confetti = (g: G, c: Cam, t: number) => {
  if (t < LOUD || t > LOUD + 5) return;
  if (!pl(g, c, 0)) return;
  const kd = 2.4, gr = 1100;
  for (const q of CONF) {
    const tau = t - LOUD - q.d; if (tau <= 0) continue;
    const e = (1 - Math.exp(-kd * tau)) / kd;
    const x = q.x0 + q.vx * e + Math.sin(tau * 3 + q.spin) * 20 * clamp(tau - 0.6), y = q.y0 + (q.vy + gr / kd) * e - (gr / kd) * tau;
    if (y > -4) continue;
    const a = clamp(1 - (tau - 3.4) / 1.2), rot = q.spin * tau;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(Math.cos(tau * 6 + q.spin), 1);
    g.globalAlpha = a; g.fillStyle = q.c; g.fillRect(-12, -6, 24, 12); g.restore();
  }
  g.globalAlpha = 1;
};
const FW = [{t: T.loudest + 0.08, x: XM8 - 230, y: -1050}, {t: T.loudest + 0.42, x: XM8 + 250, y: -1150}, {t: T.cheering + 0.12, x: XM8 - 20, y: -1270}];
const fireworks = (g: G, c: Cam, t: number) => {
  if (!pl(g, c, 120)) return;
  add(g, () => {
    FW.forEach((f, j) => {
      const tau = t - f.t; if (tau < -0.35 || tau > 1.7) return;
      if (tau < 0) { const u = 1 + tau / 0.35; D.glowDot(g, f.x, mix(-300, f.y, u), 22, 0.8); return; } // the rocket going up
      const fl = pulse(tau, 0.02, 0.07);
      D.glowDot(g, f.x, f.y, 260, 0.35 * fl);
      for (let i = 0; i < 40; i++) {
        const a0 = (i / 40) * Math.PI * 2 + j, sp = 380 + 120 * hsh(i * 4.1 + j), e = (1 - Math.exp(-2.2 * tau)) / 2.2;
        const x = f.x + Math.cos(a0) * sp * e, y = f.y + Math.sin(a0) * sp * e + 160 * tau * tau;
        const e2 = (1 - Math.exp(-2.2 * Math.max(0, tau - 0.06))) / 2.2;
        const xp = f.x + Math.cos(a0) * sp * e2, yp = f.y + Math.sin(a0) * sp * e2 + 160 * (tau - 0.06) ** 2;
        const a = clamp(1 - tau / 1.6) ** 1.3;
        g.strokeStyle = i % 3 ? `rgba(141,181,255,${0.8 * a})` : `rgba(240,245,255,${0.9 * a})`; g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(xp, yp); g.lineTo(x, y); g.stroke();
      }
    });
  });
};

/* ---------------------------------------------------------------- S7: yours: the confetti freezes and falls; the count rolls back */
const spotY = (t: number) => flick(t, T.but - 0.05) * 0.62 * (1 - 0.75 * sm(t, T.count, T.count + 0.4)) * (1 - sm(t, 32.4, 33.2));
const CONFY = Array.from({length: 46}, (_, i) => ({x: XY + (hsh(i * 9.1) - 0.5) * 620, y0: -1250 - hsh(i * 2.7) * 320, v: 260 + 140 * hsh(i * 4.4), spin: (hsh(i * 6.6) - 0.5) * 10, c: [K.card, K.b3, K.glow, K.white][i % 4]}));
const sceneYours = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 26.0 || t > 33.4) return;
  const sp = spotY(t);
  if (!R) spotW(g, c, t, XY, -1800, 0, XY, 0, 0, 230, sp, 30);
  if (!pl(g, c, 0, R)) return;
  const lum = 0.4 + 0.5 * sp;
  if (!R) D.floorShadow(g, XY, 0, 200, 0.9);
  const top = E.plinth(g, XY, 0, PW, PH, lum);
  E.trophy(g, XY, top, 1, lum + 0.06, 0, 0);
  if (R) return;
  // the count on the plinth: 1, then 0
  const ck = p(t, T.but, T.but + 0.35, back) * (1 - sm(t, 32.5, 33.1));
  if (ck > 0.01) {
    const u = p(t, T.doesnt - 0.05, T.doesnt + 0.35, inOut);
    g.save(); g.translate(XY, -118); g.scale(ck, ck);
    D.rrect(g, -46, -40, 92, 80, 16); g.fillStyle = 'rgba(11,14,20,0.92)'; g.fill(); g.strokeStyle = u > 0.5 ? 'rgba(201,209,222,0.6)' : 'rgba(141,181,255,0.9)'; g.lineWidth = 2.5; g.stroke();
    g.save(); D.rrect(g, -46, -40, 92, 80, 16); g.clip();
    txt(g, '1', 0, -2 - 80 * u, '300 62px InterTightR', K.glow);
    txt(g, '0', 0, 78 - 80 * u, '300 62px InterTightR', K.card);
    g.restore(); g.restore();
  }
  // confetti that starts to fall for you, stops dead, then drops and goes dark
  const C0 = T.you6 - 0.1, FR = T.suddenly + 0.05, DROP = T.doesnt;
  if (t > C0 && t < DROP + 1.4) {
    for (const q of CONFY) {
      const tl = Math.min(t, FR) - C0, y1 = q.y0 + q.v * tl, extra = t > DROP ? 1300 * (t - DROP) ** 2 : 0, y = y1 + extra;
      if (y > -4) continue;
      const a = (1 - sm(t, DROP, DROP + 1.0)) * p(t, C0, C0 + 0.3), rot = q.spin * (Math.min(t, FR) - C0);
      g.save(); g.translate(q.x + Math.sin(tl * 2 + q.spin) * 14, y); g.rotate(rot); g.scale(Math.cos(tl * 5 + q.spin), 1);
      g.globalAlpha = a; g.fillStyle = t > FR ? D.col(q.c, mix(1, 0.45, sm(t, FR, DROP))) : q.c; g.fillRect(-9, -5, 18, 10); g.restore();
    }
    g.globalAlpha = 1;
  }
};

/* ---------------------------------------------------------------- S8 + S11: the results card (a rising line; later, written wins) */
const FLIP0 = T.write - 0.3, FLIP1 = T.write + 0.15;
const CLOUD0 = T.days - 0.75, CLOUD1 = T.days - 0.05;
const cardGlow = (t: number) => sm(t, T.doubt - 0.1, T.doubt + 0.3) * (1 - sm(t, 54.0, 54.8));
const sceneCard = (g: G, c: Cam, t: number) => {
  if (t < 31.6 || t > 55.5) return;
  if (!pl(g, c, 0)) return;
  const s = p(t, 32.0, 32.5, back);
  const lum = 0.9 - 0.25 * sm(t, 36.5, 37.5) + 0.25 * sm(t, 49.6, 50.3);
  // stand
  alpha(g, clamp(s), () => {
    g.fillStyle = D.col(K.grey, lum); g.fillRect(XCH - 4, CHY + CHH / 2, 8, -CHY - CHH / 2);
    g.fillStyle = D.col(K.deep, lum); D.rrect(g, XCH - 50, -14, 100, 14, 5); g.fill();
  });
  const f = p(t, FLIP0, FLIP1, inOut), sx = Math.abs(Math.cos(Math.PI * f));
  g.save(); g.translate(XCH, CHY); g.scale(sx * clamp(s), clamp(s)); g.translate(-XCH, -CHY);
  if (f < 0.5) E.chartCard(g, XCH, CHY, CHW, CHH, p(t, T.results - 0.1, T.moved + 0.5, inOut), lum, t);
  else E.winsCard(g, XCH, CHY, CHW, CHH, lin(t, T.win - 0.15, T.read - 0.05), lum, cardGlow(t));
  g.restore();
  // a doubt cloud drifts over; the written wins light up and push it away
  const ca = p(t, CLOUD0, CLOUD0 + 0.3) * (1 - sm(t, T.doubt + 0.2, T.doubt + 0.9));
  if (ca > 0.01) {
    const cx = mix(XCH + 760, XCH + 120, p(t, CLOUD0, CLOUD1, inOut)) + 520 * easeIn3(lin(t, T.doubt + 0.1, T.doubt + 0.9)), cy = CHY - 230 - 120 * lin(t, T.doubt + 0.1, T.doubt + 0.9);
    E.cloud(g, cx, cy, 1.15, ca * 0.95, 0.85);
  }
  const gl = cardGlow(t);
  if (gl > 0.01) add(g, () => {
    for (let i = 0; i < 10; i++) { // rays
      const a0 = -Math.PI / 2 + (i - 4.5) * 0.22, L = 340 * gl;
      g.strokeStyle = `rgba(141,181,255,${0.18 * gl})`; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.moveTo(XCH + Math.cos(a0) * 170, CHY + Math.sin(a0) * 120); g.lineTo(XCH + Math.cos(a0) * (170 + L), CHY + Math.sin(a0) * (120 + L)); g.stroke();
    }
  });
};

/* ---------------------------------------------------------------- S8-S12: the trophy in front of the mirror; the mirror still shows the candle */
const spot3 = (t: number) => flick(t, 34.05) * (0.75 + 0.25 * sm(t, T.thank, T.thank + 0.5)) * (1 - sm(t, AT - 0.6, AT + 0.3));
const ROS2_IN = T.well9 - 0.25, ROS2_AT = T.thank - 0.02;
const MORPH0 = T.recognise - 0.1, MORPH1 = T.achievements + 0.15;
const mirrorGlow = (t: number) => sm(t, T.proving - 0.3, T.be + 0.1) * (1 - sm(t, AT - 0.4, AT + 0.4));
/** what the mirror shows: the candle stub, until you recognise the trophy */
const reflection = (g: G, t: number, cx: number, cy: number, rx: number, ry: number, lit: number) => {
  const base = cy + ry * 0.7, m = p(t, MORPH0, MORPH1, inOut);
  g.fillStyle = D.col(K.mid, 0.5 * lit); D.rrect(g, cx - 92, base, 184, 14, 4); g.fill();
  g.fillStyle = D.col(K.dim, 0.55 * lit); g.fillRect(cx - 80, base + 14, 160, 80);
  if (m < 1) {
    const fl = (0.8 + 0.2 * Math.sin(t * 12)) * (1 - 0.6 * pulse(t, T.didnt + 0.1, 0.25)) * (1 - 0.5 * pulse(t, T.deserves + 0.2, 0.3));
    alpha(g, 1 - m, () => { g.save(); g.translate(cx, base); g.scale(0.95, 0.95 * (1 - 0.5 * m)); E.candle(g, 0, 0, 72, 46, 0.55 * lit + 0.1, fl * (0.4 + 0.6 * lit), t); g.restore(); });
  }
  if (m > 0) {
    g.save(); g.translate(cx, base); g.scale(0.56 * mix(0.6, 1, m), 0.56 * m);
    E.trophy(g, 0, 0, 1, 0.55 + 0.45 * lit, 0, 0.5 * mirrorGlow(t));
    E.rosette(g, 0, -60, 0.42, 0, 0.9, 0.6);
    g.restore();
    if (m > 0.9) D.glint(g, cx + 36, base - 166, 26, pulse(t, MORPH1 + 0.15, 0.2));
  }
};
const sceneMirror = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 31.8) return;
  const lit = 0.35 + 0.65 * sm(t, 33.9, 34.9);
  const sp = spot3(t);
  if (!R) spotW(g, c, t, XT3 - 60, -1800, 0, XT3, 0, 0, 220, sp * 0.85, 40);
  // the mirror stands behind, on its own plane
  if (pl(g, c, ZMR, R)) {
    if (!R) D.floorShadow(g, XMR, 0, 180, 0.8);
    alpha(g, 1 - sm(t, AT - 0.2, AT + 0.5), () => E.mirror(g, XMR, 0, MRW, MRH, 0.55 + 0.4 * lit, R ? undefined : (gg, cx, cy, rx, ry) => reflection(gg, t, cx, cy, rx, ry, lit), mirrorGlow(t)));
  }
  if (!pl(g, c, 0, R)) return;
  const lum = 0.42 + 0.48 * sp;
  if (!R) D.floorShadow(g, XT3, 0, 200, 0.9);
  const top = E.plinth(g, XT3, 0, PW, PH, lum);
  E.trophy(g, XT3, top, 1, lum + 0.06, 0, 0.25 * sm(t, T.thank, T.thank + 0.6));
  if (R) return;
  // the rosette comes back, and this time it stays
  if (t > ROS2_IN) {
    const u = p(t, ROS2_IN, ROS2_AT, inOut), x0 = 5150, y0 = -1050, cx = 4880, cy = -1250, x1 = XT3, y1 = -118;
    const x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    const rot = (1 - u) * 2.2 + spring(t, ROS2_AT, 0.16, 14, 6);
    E.rosette(g, x, y, 0.62, rot, 0.9 + 0.1 * pulse(t, ROS2_AT + 0.1, 0.3), 0.8);
    if (t > ROS2_AT) add(g, () => {
      const v = lin(t, ROS2_AT, ROS2_AT + 0.7); if (v >= 1) return;
      g.strokeStyle = `rgba(141,181,255,${0.7 * (1 - v)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(x1, y1, 50 + 110 * v, 50 + 110 * v, 0, 0, Math.PI * 2); g.stroke();
    });
  }
};
/** years of trophies, one more each year, behind the mirror */
const sceneYears = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < YROW[0].at - 0.1) return;
  const fade = (1 - 0.45 * sm(t, 41.0, 42.5)) * (1 - sm(t, AT - 0.5, AT + 0.3));
  for (let k = YROW.length - 1; k >= 0; k--) {
    const r = YROW[k], kk = p(t, r.at, r.at + 0.5, back), sp = flick(t, r.at + 0.12) * fade * 0.75;
    if (!R) spotW(g, c, t, r.x, -1500, r.z, r.x, 0, r.z, 140, sp, 50 + k);
    if (!pl(g, c, r.z, R)) continue;
    alpha(g, fade, () => rise(g, clamp(kk), 380, () => {
      const top = E.plinth(g, r.x, 0, 140, 150, 0.42 + 0.45 * sp);
      E.trophy(g, r.x, top, 0.62, 0.45 + 0.5 * sp, 0, 0);
    }));
    if (!R && t > r.at + 0.3 && t < r.at + 0.9) D.glint(g, r.x + 40, -150 - 185, 34, pulse(t, r.at + 0.45, 0.15));
  }
};

/* ---------------------------------------------------------------- the floor */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-1400, 0, 7800, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.05, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.95, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-1400, -1.2, 9200, 2.4);
  const hz = g.createLinearGradient(0, 0, 0, 220); hz.addColorStop(0, 'rgba(141,181,255,0.05)'); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(-1400, 0, 9200, 220); g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- render one instant of the world */
const drawWorld = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneYears(g, c, t, false); sceneRow(g, c, t, false); fireworks(g, c, t);
  floor(g, c, t);
  sceneMirror(g, c, t, false);
  sceneA(g, c, t, false); sceneCase(g, c, t, false); scenePraise(g, c, t, false); sceneRosette(g, c, t);
  sceneMate(g, c, t, false); sceneYours(g, c, t, false); sceneCard(g, c, t);
  sceneDice(g, c, t, false); sceneHourglass(g, c, t, false);
  sparksA(g, c, t); confetti(g, c, t);
  scr(g);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneYears(g, c, t, true); sceneRow(g, c, t, true); sceneMirror(g, c, t, true);
  sceneA(g, c, t, true); sceneCase(g, c, t, true); scenePraise(g, c, t, true); sceneMate(g, c, t, true); sceneYours(g, c, t, true); sceneDice(g, c, t, true); sceneHourglass(g, c, t, true);
  scr(g);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = 'source-over';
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
    return {acc: mk(1080, 1920), smp: mk(1080, 1920), refl: mk(1080, 1920), b1: mk(270, 480), b2: mk(135, 240)};
  }, []);
  useLayoutEffect(() => {
    const out = ref.current; if (!out || !bufs) return;
    const tw = Math.min(t, shutWarp(t, AT));
    const n = clamp(Math.round(camSpeed(t) / 5), 1, 7);
    const acc = bufs.acc.getContext('2d')!, smp = bufs.smp.getContext('2d')!, rf = bufs.refl.getContext('2d')!;
    acc.setTransform(1, 0, 0, 1, 0, 0); acc.globalCompositeOperation = 'source-over'; acc.globalAlpha = 1; acc.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < n; i++) {
      const ti = n === 1 ? tw : tw - (1 / 60) * (i / (n - 1) - 0.5), c = cam(n === 1 ? t : t - (1 / 60) * (i / (n - 1) - 0.5));
      drawRefl(rf, ti, c);
      drawWorld(smp, ti, c);
      if (n === 1) { acc.drawImage(bufs.refl, 0, 0); acc.drawImage(bufs.smp, 0, 0); break; }
      smp.globalCompositeOperation = 'destination-over'; smp.drawImage(bufs.refl, 0, 0); smp.globalCompositeOperation = 'source-over';
      acc.globalCompositeOperation = 'lighter'; acc.globalAlpha = 1 / n; acc.drawImage(bufs.smp, 0, 0); acc.globalAlpha = 1; acc.globalCompositeOperation = 'source-over';
    }
    const b1 = bufs.b1.getContext('2d')!, b2 = bufs.b2.getContext('2d')!;
    b1.clearRect(0, 0, 270, 480); b1.filter = 'blur(3px)'; b1.drawImage(bufs.acc, 0, 0, 270, 480); b1.filter = 'none';
    b2.clearRect(0, 0, 135, 240); b2.filter = 'blur(5px)'; b2.drawImage(bufs.b1, 0, 0, 135, 240); b2.filter = 'none';
    const o = out.getContext('2d')!;
    const endFade = 1 - sm(t, AT - 0.55, AT + 0.45);
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, 1080, 1920);
    o.globalAlpha = endFade; o.drawImage(bufs.acc, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.imageSmoothingQuality = 'high';
    o.globalAlpha = 0.34 * endFade; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.42 * endFade; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};

/* ---------------------------------------------------------------- five lines of text, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number};
const line = (l: number, a: number, words: string[]) => ({w: words, at: words.map((_, i) => ws(l, a + i))});
const CAPS: Cap[] = [
  {lines: [line(1, 7, ['Like', 'you', 'just', 'got', 'away']), line(1, 12, ['with', 'something.'])], accent: ['something.'], out: ws(2, 0) - 0.2, y: 300, Z: 84},
  {lines: [line(2, 7, ['“I', 'just', 'got', 'lucky.”'])], accent: ['lucky.”'], out: ws(3, 0) - 0.15, y: 310, Z: 90},
  {lines: [line(7, 0, ['Your', 'results', 'moved.']), line(7, 3, ['Your', 'picture', 'of', 'yourself']), line(7, 7, ['didn’t.'])], accent: ['didn’t.'], out: ws(8, 0) + 0.6, y: 268, Z: 74},
  {lines: [line(9, 7, ['Just', 'say', 'thank', 'you.']), line(9, 11, ['And', 'stop', 'there.'])], accent: ['thank', 'you.'], out: ws(10, 0) - 0.15, y: 300, Z: 84},
  {lines: [line(11, 0, ['Learn', 'to', 'recognise', 'the']), line(11, 4, ['person', 'your', 'achievements']), line(11, 7, ['are', 'proving', 'you', 'can', 'be.'])], accent: ['recognise'], out: AT - 0.35, y: 262, Z: 74},
];
const FONT = (Z: number) => `600 ${Z}px InterTightR`;
type Laid = {cap: Cap; words: {w: string; x: number; y: number; at: number; acc: boolean}[]};
const layout = (cap: Cap): Laid => {
  const words: Laid['words'] = [];
  cap.lines.forEach((L, j) => {
    const sp = measure(' ', FONT(cap.Z)), ww = L.w.map((x) => measure(x, FONT(cap.Z)));
    const tot = ww.reduce((s, x) => s + x, 0) + sp * (L.w.length - 1);
    let x = 540 - tot / 2;
    L.w.forEach((w, i) => { words.push({w, x: x + ww[i] / 2, y: cap.y + j * cap.Z * 1.18, at: L.at[i], acc: cap.accent.includes(w)}); x += ww[i] + sp; });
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
/** the light: writes each line word by word, writes the wins on the card, and at the end rises out of the mirror into the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const mirrorStar = (c: Cam) => { const base = -90 - MRH / 2 + (MRH / 2) * 0.7; return proj(c, XMR, base - 222 * 0.56, ZMR); };
const W0 = T.win - 0.15;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = mirrorStar(cam(FLY0));
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 - 160, cy = Math.min(s.y, STAR.y) - 220;
    const x = (1 - u) * (1 - u) * s.x + 2 * (1 - u) * u * cx + u * u * STAR.x, y = (1 - u) * (1 - u) * s.y + 2 * (1 - u) * u * cy + u * u * STAR.y;
    return {x, y, a: p(t, FLY0 - 0.35, FLY0) * (1 - p(t, FLY1, FLY1 + 0.25))};
  }
  // writing the wins: the light runs along each line on the card as it is drawn
  const w0 = W0, w1 = T.read - 0.05;
  if (t > w0 - 0.3 && t < w1 + 0.35) {
    const c = cam(t), rh = (CHH - 70) / 3, dur = (w1 - w0) / 3;
    const i = clamp(Math.floor((t - w0) / dur), 0, 2), u = clamp(((t - w0) / dur - i) * 1.4 - 0.2);
    const L = XCH - CHW / 2 + 44 + 34, lw = (CHW - 120) * [0.86, 0.64, 0.76][i];
    const q = proj(c, L + lw * u, CHY - CHH / 2 + 52 + rh * (i + 0.5), 0);
    return {x: q.x, y: q.y, a: p(t, w0 - 0.3, w0) * (1 - p(t, w1, w1 + 0.35))};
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

export const Deserve: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="ds" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
