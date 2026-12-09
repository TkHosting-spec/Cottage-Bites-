/* THE PRICE OF LOOKING SUCCESSFUL, v2 (client, 9 Dec 2026: "like Cryothum but unique with my designs", objects only,
 * no figures, the banner stars behind everything). One continuous camera glides through a dark world of solid, lit
 * objects standing on one floor line: a quiet coin stack vs a spotlit grand house front; the pay rise that drains into
 * a bigger flat, a newer car and a nicer watch on a stage; the empty seats; everyone's own car; the numbers that don't
 * move; the person who doesn't upgrade, whose money turns into coins; the house front pressing down on real wealth,
 * turning out to be a bare board, toppling when the spotlight goes off; the crown; the system powering down.
 * Five short lines of text, written by the light. Canvas renderer: floor reflections, bloom, real motion blur. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, expo, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from './draw';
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
export const LK2 = {at: AT, total: AT + SHUT.end};
export const LOOKING2_SECONDS = LK2.total;
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeIn3 = (x: number) => x * x * x;
const drainE = Easing.bezier(0.5, 0, 0.8, 0.6);
export const T = {
  rich: ws(0, 4), others: ws(0, 5), looking: ws(0, 10),
  pay: ws(1, 3), month: ws(1, 6), gone: ws(1, 9),
  flat: ws(2, 0), car: ws(2, 2), watch: ws(2, 4),
  look: ws(3, 0), who: ws(3, 5),
  neigh: ws(4, 1), photo: ws(4, 6), meet: ws(4, 10), meeting: ws(4, 15),
  funny: ws(5, 0), nobody: ws(5, 3), busy: ws(5, 5), paying: ws(5, 8),
  mean: ws(6, 0), numbers: ws(6, 2), matter: ws(6, 5), dont: ws(6, 6),
  now: ws(7, 0), earns: ws(7, 4), earn: ws(7, 7), and: ws(7, 8), upgrade: ws(7, 11), money: ws(7, 12), year: ws(7, 15),
  claps: ws(8, 0), works: ws(8, 9),
  some: ws(9, 0), pressure: ws(9, 11), prove: ws(9, 13), made: ws(9, 16),
  stop: ws(10, 1), applause: ws(10, 4),
  build: ws(11, 0), seen: ws(11, 7),
};

/* ---------------------------------------------------------------- camera: one continuous glide (monotone cubic per axis) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const KEYS: [number, number, number, number, number][] = [
  [0, 0, -262, -700, 0], [2.3, 30, -272, -760, 0], [3.05, 820, -300, -820, 0.004], [4.75, 845, -300, -880, 0],
  [5.55, 1700, -300, -860, -0.004], [7.75, 1740, -290, -800, 0],
  [8.6, 2680, -285, -820, 0.003], [9.8, 3080, -360, -820, 0], [11.05, 3480, -440, -840, -0.003], [12.1, 3430, -445, -900, 0],
  [13.55, 3100, -620, -1800, 0.006], [14.95, 3110, -640, -1900, 0.004],
  [15.65, 3080, -335, -760, 0], [17.1, 2700, -385, -760, 0.004], [18.0, 2725, -392, -772, 0.003], [18.85, 3540, -470, -780, -0.004], [20.15, 3500, -462, -860, 0],
  [21.35, 3150, -560, -1700, 0.004], [22.85, 3290, -565, -1650, 0.002], [23.95, 4760, -300, -1100, -0.004], [24.65, 4960, -302, -1150, 0],
  [25.7, 5800, -1360, -900, 0], [28.4, 5810, -1362, -860, 0], [29.85, 5820, -1364, -845, 0],
  [31.05, 7225, -300, -900, 0], [33.0, 7230, -302, -880, 0], [34.6, 7250, -330, -880, 0], [37.25, 7350, -520, -960, 0],
  [38.45, 7350, -485, -1350, 0], [40.4, 7352, -472, -1250, 0], [41.9, 7354, -480, -1150, 0],
  [43.4, 7350, -720, -1380, 0], [45.0, 7350, -570, -1200, 0], [47.4, 7350, -525, -1080, 0], [48.35, 7352, -522, -1062, 0],
  [49.7, 7510, -520, -1150, -0.02], [50.6, 7495, -512, -1150, -0.012],
  [51.5, 7400, -492, -1120, 0], [53.1, 7370, -470, -1200, 0],
  [54.2, 7350, -560, -1150, 0], [56.6, 7350, -625, -1050, 0], [57.6, 7350, -690, -1100, 0], [AT + 6.5, 7350, -740, -1190, 0],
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
/** the camera: the glide plus a slow organic float, so no shot is ever static */
const cam = (t: number): Cam => ({x: CX(t) + Math.sin(t * 0.37) * 7 + Math.sin(t * 0.83) * 3, y: CY(t) + Math.cos(t * 0.29) * 6, z: CZ(t) + Math.sin(t * 0.23) * 10, r: CR(t) + Math.sin(t * 0.21) * 0.004});
const proj = (c: Cam, X: number, Y: number, Z: number) => {
  const S = F / (Z - c.z), x = (X - c.x) * S, y = (Y - c.y) * S, cr = Math.cos(c.r), sr = Math.sin(c.r);
  return {x: 540 + x * cr - y * sr, y: 960 + x * sr + y * cr, S};
};
/** world plane at depth Z (local units = world units); R mirrors it about the floor (reflections) */
const plane = (g: G, c: Cam, Z: number, R = false) => {
  const S = F / (Z - c.z), cr = Math.cos(c.r), sr = Math.sin(c.r), f = R ? -1 : 1;
  const ox = -c.x * S, oy = -c.y * S;
  g.setTransform(S * cr, S * sr, -S * sr * f, S * cr * f, 540 + ox * cr - oy * sr, 960 + ox * sr + oy * cr);
};
/** a spotlight from a world source to a world pool (drawn in screen space) */
const spotW = (g: G, c: Cam, t: number, sx: number, sy: number, sz: number, px: number, py: number, pz: number, pw: number, a: number, seed: number) => {
  if (a <= 0.003) return;
  const s = proj(c, sx, sy, sz), q = proj(c, px, py, pz);
  g.setTransform(1, 0, 0, 1, 0, 0);
  D.spot(g, s.x, s.y, q.x, q.y, pw * q.S, a, t, seed, 30 * s.S);
};
const add = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };

/* ---------------------------------------------------------------- world layout */
const XA = 0, XF = 820, XB = 1700, XCAL = 1960;
const STEP = [{x0: 2500, x1: 2860, top: -20}, {x0: 2900, x1: 3260, top: -110}, {x0: 3300, x1: 3660, top: -220}];
const XFLAT = 2680, XCAR = 3080, XWATCH = 3480;
const HOUSES = [2840, 3080, 3320];
const STREET = [0, 1, 2, 3, 4, 5].map((i) => 4050 + i * 300);
const CH = {x: 5460, y: -1080, w: 680, h: 380};
const XU = 7100, XS = 7350; // "you", and "someone who doesn't upgrade" (whose bar becomes the stack)
const XCU = 6890, XCS = 7565; // their cars
const COIN_R = 95, COIN_TH = 22;
const FW = 520, FH = 560;

/* ---------------------------------------------------------------- object states over time */
const FLASHES = [0, 0.19, 0.36, 0.55, 0.77, 1.0, 1.24].map((d, i) => ({at: T.looking + d, x: XF + (hsh(i * 2.3) - 0.5) * 700, y: -110 - hsh(i * 5.7) * 520}));
const flick = (t: number, on: number) => (t < on ? 0 : t < on + 0.05 ? 1 : t < on + 0.1 ? 0.3 : sm(t, on + 0.1, on + 0.25));
const spotA = (t: number) => flick(t, T.others - 0.06);
const coinsA = (t: number) => 4 + [0.3, 0.75, 1.15, T.rich, 2.0, 2.4, 2.9, 3.4, 4.0, 4.6, 5.2].reduce((s, a) => s + lin(t, a, a + 0.32), 0);
const levelB = (t: number) => (0.32 + 0.5 * p(t, T.pay + 0.08, T.pay + 0.7)) * (1 - 0.95 * p(t, T.gone - 0.12, T.gone + 0.5, drainE));
const stepUp = (t: number, i: number) => p(t, 8.05 + 0.16 * i, 8.6 + 0.16 * i);
const powerDown = (t: number) => sm(t, T.nobody + 0.05, T.nobody + 0.75);
const spotItem = (t: number, i: number) => flick(t, [T.flat + 0.02, T.car + 0.05, T.watch + 0.02][i]) * (1 - 0.62 * powerDown(t)) * (1 - sm(t, 24.6, 25.3));
const seatsA = (t: number) => sm(t, 12.3, 13.15) * (1 - sm(t, 15.0, 15.4)) + sm(t, 20.45, 21.25) * (1 - sm(t, 22.9, 23.5));
/** the car's spotlight swings out over the empty seats on "who's it really for?" */
const sweep = (t: number) => {
  const a = sm(t, T.who - 0.1, T.who + 0.45), b = sm(t, T.who + 0.45, 14.85), bk = sm(t, 15.0, 15.45);
  let X = mix(XCAR, 2700, a), Y = mix(-110, 0, a), Z = mix(0, -560, a);
  X = mix(X, 3520, b);
  X = mix(X, XCAR, bk); Y = mix(Y, -110, bk); Z = mix(Z, 0, bk);
  return {X, Y, Z, on: a * (1 - bk)};
};
const winI = (t: number, i: number) => p(t, T.neigh + 0.25 + 0.2 * i, T.neigh + 0.45 + 0.2 * i) * (1 - p(t, T.nobody + 0.1 + 0.15 * i, T.nobody + 0.25 + 0.15 * i));
/* L8+: the two bars, the stack, the house front */
const barsIn = (t: number) => p(t, 30.35, 30.95);
const CYCLES = [35.0, 36.0, 37.0];
const levelU = (t: number) => {
  let v = 0.12 + 0.6 * p(t, T.earns - 0.05, T.earns + 0.55);
  v -= 0.57 * p(t, T.upgrade - 0.35, T.upgrade + 0.15, drainE);
  for (const c0 of CYCLES) v += 0.55 * p(t, c0, c0 + 0.5) - 0.55 * p(t, c0 + 0.62, c0 + 0.88, drainE);
  return clamp(v);
};
const levelS = (t: number) => 0.12 + 0.6 * p(t, T.earns - 0.05, T.earns + 0.55);
const stackN = (t: number) => 15.6 * p(t, T.money + 0.05, T.money + 0.75, Easing.bezier(0.3, 0, 0.6, 1)) + 15 * lin(t, T.money + 0.8, 37.2) + 3.4 * lin(t, T.build + 0.05, T.seen);
const uIn = (t: number) => barsIn(t) * (1 - sm(t, 37.6, 38.5));
const spring = (t: number, at: number, amp: number, f = 9, d = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * d) * Math.sin((t - at) * f));
const LAND = 44.92;
const squash = (t: number) => {
  let s = 1 - 0.2 * p(t, LAND, LAND + 0.18) + spring(t, LAND, 0.05, 22, 7);
  s -= 0.18 * p(t, T.pressure - 0.02, T.pressure + 0.5, inOut);
  s += 0.38 * p(t, T.applause + 0.02, T.applause + 0.4, back) - spring(t, T.applause + 0.4, 0.04, 16, 5);
  return clamp(s, 0.5, 1.1);
};
const stackTop = (t: number) => -Math.floor(stackN(t)) * COIN_TH * squash(t);
const glowS = (t: number) => {
  const up = sm(t, T.works - 1.2, T.works + 0.3);
  return up * (1 - 0.72 * p(t, LAND, LAND + 0.45)) + 0.72 * up * p(t, T.applause + 0.05, T.applause + 0.7);
};
const facadeY = (t: number) => {
  if (t < 43.0) return -2400;
  const top = stackTop(t);
  if (t < LAND) return mix(-2400, top, easeIn3(lin(t, 43.0, LAND)));
  return top + spring(t, LAND, -10, 26, 9);
};
const facadeRy = (t: number) => 2.6 * sm(t, T.prove + 0.05, T.prove + 1.3);
const TOP0 = T.stop + 0.45, TOP1 = T.applause + 0.25;
const toppleA = (t: number) => (Math.PI / 2) * easeIn3(lin(t, TOP0, TOP1)) * 1;
const spotFac = (t: number) => {
  let a = p(t, 43.0, 43.25);
  if (t > T.prove && t < T.prove + 1.3) a *= 0.75 + 0.25 * Math.sin((t - T.prove) * 31) * Math.sin((t - T.prove) * 7);
  if (t >= T.stop) a *= t < T.stop + 0.05 ? 0.3 : t < T.stop + 0.1 ? 0.8 : 0;
  return a;
};

/* ---------------------------------------------------------------- scenes (R = drawing the floor reflection) */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  plane(g, c, 0); g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, 8600, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.06, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.94, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, 9500, 2.4);
  const hz = g.createLinearGradient(0, 0, 0, 220); hz.addColorStop(0, 'rgba(141,181,255,0.05)'); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(-900, 0, 9500, 220); g.globalAlpha = 1;
};

const sceneA = (g: G, c: Cam, t: number, R: boolean) => {
  if (t > 6.4) return;
  const sa = spotA(t);
  if (!R) spotW(g, c, t, XF, -1600, 0, XF, 0, 0, 330, sa, 1);
  plane(g, c, 0, R);
  if (!R) { D.floorShadow(g, XA, 0, 150, 0.8); D.floorShadow(g, XF, 0, 300, 0.9); add(g, () => D.glowDot(g, XA, -140, 330, 0.12)); }
  D.stack(g, XA, 0, coinsA(t), 105, 22, 0.8, 0.2, 1, 1);
  const fl = FLASHES.reduce((s, f) => s + Math.max(0, 1 - Math.abs(t - f.at) / 0.12) * (t > f.at - 0.02 ? 1 : 0), 0);
  D.facade(g, XF, 0, 460, 520, 0.12 + 0.72 * sa, 0, clamp(fl));
  if (!R) for (const f of FLASHES) { const k = (t - f.at) / 0.3; if (k > 0 && k < 1) D.glint(g, f.x, f.y, 55 * (1 - k * 0.4), Math.sin(Math.PI * Math.min(1, k * 2.5)) * (1 - k)); }
};

const STREAM = [[XB + 70, -14], [2540, -14], [2540, -34], [XFLAT - 30, -34]];
const STREAM_L = STREAM.slice(1).map((q, i) => Math.hypot(q[0] - STREAM[i][0], q[1] - STREAM[i][1]));
const STREAM_T = STREAM_L.reduce((s, x) => s + x, 0);
const along = (d: number) => { let r = d; for (let i = 0; i < STREAM_L.length; i++) { if (r <= STREAM_L[i]) { const k = r / STREAM_L[i]; return [mix(STREAM[i][0], STREAM[i + 1][0], k), mix(STREAM[i][1], STREAM[i + 1][1], k)]; } r -= STREAM_L[i]; } return STREAM[STREAM.length - 1]; };
const sceneB = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 4.6 || t > 9.4) return;
  plane(g, c, 0, R);
  const a = p(t, 4.85, 5.45);
  if (!R) D.floorShadow(g, XB, 0, 130, a);
  D.bar(g, XB, -12 + (1 - a) * 60, 150, 560, levelB(t), 1, t, a);
  if (R) return;
  // the pay rise drops in
  if (t > T.pay - 0.25 && t < T.pay + 0.3) {
    const k = lin(t, T.pay - 0.25, T.pay + 0.1);
    alpha(g, 1 - lin(t, T.pay + 0.1, T.pay + 0.3), () => D.coin(g, XB, mix(-1050, -560, k * k), 52, 11, 1.1, 0.5));
  }
  if (t > T.pay + 0.08 && t < T.pay + 0.7) for (let i = 0; i < 5; i++) { const k = lin(t, T.pay + 0.08, T.pay + 0.6); D.glint(g, XB + (i - 2) * 26 * (0.5 + k), -560 - Math.sin(Math.PI * k) * (40 + 30 * hsh(i)), 14, (1 - k)); }
  const ps = p(t, T.pay + 0.12, T.pay + 0.5, back);
  D.pill(g, XB, -660, '+£400', ps * (1 - p(t, T.gone - 0.15, T.gone + 0.25)), ps * (1 - 0.3 * p(t, T.gone - 0.15, T.gone + 0.25)), 34, true);
  // a month goes by
  const ca = p(t, T.month - 0.4, T.month - 0.1) * (1 - p(t, 8.0, 8.35));
  if (ca > 0) { const u = lin(t, T.month - 0.05, T.gone - 0.15) * 29; alpha(g, ca, () => D.calendar(g, XCAL, -560 + (1 - ca) * 30, 150, 170, 1 + Math.floor(u), 1, u >= 29 ? 0 : u % 1)); }
  // ...and it's gone: drained into the lifestyle
  const head = sm(t, T.gone - 0.05, T.gone + 0.7) * STREAM_T, tail = sm(t, T.gone + 0.25, T.gone + 0.95) * STREAM_T;
  if (head > tail + 1) {
    const pts: number[][] = []; for (let d = tail; d <= head; d += 12) pts.push(along(d)); pts.push(along(head));
    add(g, () => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [w, col] of [[16, 'rgba(57,125,255,0.35)'], [7, 'rgba(141,181,255,0.9)'], [2.5, 'rgba(240,246,255,0.95)']] as [number, string][]) {
        g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke();
      }
      const h = along(head); D.glowDot(g, h[0], h[1], 60, 0.7);
    });
  }
};

const sceneStage = (g: G, c: Cam, t: number) => {
  if (t < 7.9 || t > 25.6) return;
  const pd = powerDown(t);
  // the neighbours' houses, behind
  const hA = p(t, 15.3, 15.75) * (1 - sm(t, 23.0, 23.6));
  if (hA > 0.003) {
    plane(g, c, 600);
    alpha(g, hA, () => {
      g.fillStyle = 'rgba(201,209,222,0.3)'; g.fillRect(2600, -161, 960, 2);
      HOUSES.forEach((x, i) => D.house(g, x, -160, 220, 0.8, winI(t, i)));
    });
  }
  // spotlights on the three things
  const sw = sweep(t);
  [XFLAT, XCAR, XWATCH].forEach((x, i) => {
    const top = STEP[i].top;
    if (i === 1 && sw.on > 0) spotW(g, c, t, x, -1750, 0, sw.X, sw.Y, sw.Z, 230, spotItem(t, i) * (1 + 0.3 * sw.on), 5);
    else spotW(g, c, t, x, -1750, 0, x, top, 0, 215, spotItem(t, i), 3 + i);
  });
  plane(g, c, 0);
  STEP.forEach((s, i) => { const u = stepUp(t, i); if (u > 0.002) D.block(g, s.x0, s.x1, mix(0, s.top, u) - (i === 0 ? 0 : 0), 0, 0.9); });
  const lumI = (i: number) => (0.42 + 0.62 * spotItem(t, i)) * (1 - 0.3 * pd);
  // bigger flat
  const fg = p(t, T.flat - 0.08, T.flat + 0.5, back);
  alpha(g, stepUp(t, 0), () => D.flat(g, XFLAT, STEP[0].top, mix(150, 230, fg), mix(210, 360, fg), lumI(0), lin(t, T.flat + 0.05, T.flat + 0.85) * (1 - 0.85 * pd)));
  // newer car (the old one slides away)
  if (t < T.car + 0.45) alpha(g, stepUp(t, 1) * (1 - lin(t, T.car - 0.02, T.car + 0.42)), () => D.car(g, XCAR + 240 * p(t, T.car - 0.05, T.car + 0.45, Easing.bezier(0.5, 0, 0.9, 0.6)), STEP[1].top, 1.2, 0.42));
  if (t > T.car - 0.1) alpha(g, lin(t, T.car - 0.1, T.car + 0.12), () => D.car(g, mix(XCAR - 280, XCAR, p(t, T.car - 0.05, T.car + 0.62)), STEP[1].top, 1.25, lumI(1), 1 - 0.75 * pd));
  // nicer watch (drops in, catches the light)
  if (t > T.watch - 0.2) {
    const hrs = mix(10.12 + (t - T.watch) * 0.01, 10.0, sm(t, T.meet + 0.1, T.meet + 0.85)) + (t > T.meet + 0.1 && t < T.meet + 0.85 ? Math.sin(Math.PI * lin(t, T.meet + 0.1, T.meet + 0.85)) * 8 : 0);
    const shine = Math.max(lin(t, T.watch + 0.35, T.watch + 1.0) * (t < T.watch + 1.0 ? 1 : 0), lin(t, T.meeting - 0.1, T.meeting + 0.55) * (t < T.meeting + 0.55 ? 1 : 0));
    alpha(g, lin(t, T.watch - 0.15, T.watch), () => D.watch(g, XWATCH, mix(-800, STEP[2].top, p(t, T.watch - 0.15, T.watch + 0.32, back)), 85, lumI(2), hrs, shine));
  }
  // price tags
  const tag = (x: number, y: number, txt: string, at: number) => { const s = p(t, at, at + 0.36, back); D.pill(g, x, y, txt, s * (1 - sm(t, 15.0, 15.4)), s, 30); };
  tag(XFLAT, STEP[0].top - 360 - 64, '£1,450 /mo', T.flat + 0.5);
  tag(XCAR, STEP[1].top - 175, '£389 /mo', T.car + 0.55);
  tag(XWATCH, STEP[2].top - 290, '£4,200', T.watch + 0.45);
  // the holiday photo
  const ph = p(t, T.photo - 0.25, T.photo + 0.25) * (1 - sm(t, 23.2, 23.7));
  if (ph > 0.003) alpha(g, ph, () => D.phone(g, XFLAT - 6, -40 + (1 - p(t, T.photo - 0.25, T.photo + 0.35)) * 180, 210, 410, 1 - 0.35 * pd, (sg, w, h) => {
    const sky = sg.createLinearGradient(0, 0, 0, h * 0.62); sky.addColorStop(0, '#0E1730'); sky.addColorStop(1, '#2B5FCC');
    sg.fillStyle = sky; sg.fillRect(0, 0, w, h * 0.62);
    D.glowDot(sg, w * 0.56, h * 0.4, w * 0.5, 0.6, '200,220,255'); sg.fillStyle = '#EAF1FF'; sg.beginPath(); sg.arc(w * 0.56, h * 0.42, w * 0.13, 0, D.TAU); sg.fill();
    sg.fillStyle = '#0B1B3D'; sg.fillRect(0, h * 0.5, w, h * 0.12);
    for (let i = 0; i < 6; i++) { sg.fillStyle = `rgba(200,220,255,${0.35 - i * 0.04})`; sg.fillRect(w * (0.32 + 0.04 * i - Math.sin(t * 2 + i) * 0.02), h * (0.52 + i * 0.018), w * (0.48 - 0.07 * i), 2); }
    sg.fillStyle = '#070B14'; sg.beginPath(); sg.moveTo(w * 0.12, h * 0.62); sg.quadraticCurveTo(w * 0.2, h * 0.4, w * 0.15, h * 0.24); sg.lineTo(w * 0.18, h * 0.24); sg.quadraticCurveTo(w * 0.24, h * 0.42, w * 0.17, h * 0.62); sg.fill();
    for (let k = 0; k < 5; k++) { const a = -2.6 + k * 0.55; sg.beginPath(); sg.moveTo(w * 0.165, h * 0.24); sg.quadraticCurveTo(w * 0.165 + Math.cos(a) * w * 0.2, h * 0.24 + Math.sin(a) * w * 0.12 - 8, w * 0.165 + Math.cos(a) * w * 0.3, h * 0.24 + Math.sin(a) * w * 0.05 + 14); sg.lineWidth = 6; sg.strokeStyle = '#070B14'; sg.stroke(); }
    sg.fillStyle = '#0B0E14'; sg.fillRect(0, h * 0.62, w, h * 0.38);
    const likes = Math.round(2431 * p(t, T.photo + 0.35, T.photo + 1.3, expo));
    D.heart(sg, w * 0.2, h * 0.76, 15 * (1 + 0.25 * Math.max(0, 1 - Math.abs(t - T.photo - 0.4) / 0.2)), K.glow);
    sg.fillStyle = K.card; sg.font = '600 34px InterTightR'; sg.textAlign = 'left'; sg.textBaseline = 'middle'; sg.fillText(likes.toLocaleString('en-GB'), w * 0.34, h * 0.765);
    sg.fillStyle = 'rgba(201,209,222,0.3)'; sg.fillRect(w * 0.12, h * 0.86, w * 0.76, 8); sg.fillRect(w * 0.12, h * 0.9, w * 0.5, 8);
    const fl = Math.max(0, 1 - Math.abs(t - T.photo - 0.18) / 0.12); if (fl > 0) { sg.fillStyle = `rgba(255,255,255,${0.85 * fl})`; sg.fillRect(0, 0, w, h); }
    const sl = sm(t, T.nobody + 0.45, T.nobody + 0.8); if (sl > 0) { sg.fillStyle = `rgba(5,7,11,${sl})`; sg.fillRect(0, 0, w, h); }
  }));
  // the meeting
  const mc = p(t, T.meet + 0.05, T.meet + 0.5) * (1 - sm(t, T.nobody + 0.1, T.nobody + 0.5));
  if (mc > 0.003) alpha(g, mc, () => {
    const x = XWATCH + 300 + (1 - mc) * 120, y = -610;
    D.rrect(g, x - 125, y - 55, 250, 110, 22); g.fillStyle = 'rgba(23,29,41,0.95)'; g.fill(); g.strokeStyle = 'rgba(201,209,222,0.75)'; g.lineWidth = 2; g.stroke();
    D.briefcase(g, x - 70, y + 2, 1.15, K.glow);
    g.fillStyle = K.card; g.font = '600 46px InterTightR'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('10:00', x - 30, y + 3);
  });
  // the seats nobody is in
  const sa = seatsA(t);
  if (sa > 0.003) {
    [-300, -480, -660, -840].forEach((Z, r) => {
      plane(g, c, Z);
      alpha(g, sa, () => {
        for (let X = 2540 + (r % 2) * 60; X <= 3680; X += 120) {
          const d = Math.hypot((X - sw.X) / 170, (Z - sw.Z) / 210), rim = sw.on * Math.exp(-d * d);
          D.seat(g, X, (1 - sa) * 140, 1.05, 0.6 * (1 - 0.45 * pd), rim);
        }
      });
    });
  }
};

const sceneStreet = (g: G, c: Cam, t: number) => {
  if (t < 22.3 || t > 26.4) return;
  plane(g, c, 180);
  STREET.forEach((x, i) => alpha(g, p(t, 22.5 + 0.07 * i, 23.0 + 0.07 * i), () => D.house(g, x, 0, 200, 0.72, 0.12)));
  plane(g, c, 0);
  STREET.forEach((x, i) => {
    alpha(g, p(t, 22.6 + 0.07 * i, 23.1 + 0.07 * i), () => { D.floorShadow(g, x + 20, 0, 110, 0.7); D.car(g, x + 20, 0, 0.72, 0.68); });
    const s = p(t, T.paying - 0.15 + 0.12 * i, T.paying + 0.2 + 0.12 * i, back);
    D.pill(g, x + 20, -150, '−£389', s, s, 28);
  });
};

const sceneChart = (g: G, c: Cam, t: number) => {
  if (t < 24.8 || t > 31.6) return;
  plane(g, c, 0);
  const out = sm(t, 29.8, 30.3), ax = sm(t, 25.3, 25.95) * (1 - out);
  if (ax > 0.003) {
    g.strokeStyle = `rgba(201,209,222,${0.65 * ax})`; g.lineWidth = 2.5; g.beginPath();
    g.moveTo(CH.x, CH.y - CH.h * ax); g.lineTo(CH.x, CH.y); g.lineTo(CH.x + CH.w * ax, CH.y); g.stroke();
    g.fillStyle = `rgba(201,209,222,${0.09 * ax})`; for (let i = 1; i <= 3; i++) g.fillRect(CH.x, CH.y - (CH.h * i) / 3.3, CH.w * ax, 1.5);
    g.fillStyle = `rgba(201,209,222,${0.5 * ax})`; for (let i = 1; i <= 7; i++) g.fillRect(CH.x + i * (CH.w / 8) - 1, CH.y, 2, 10 * ax);
  }
  const jit = t > T.dont && t < T.dont + 1.4 ? Math.sin((t - T.dont) * 40) * 16 * Math.exp(-(t - T.dont) * 3.5) : 0;
  [['SAVINGS', CH.x + 170, T.numbers], ['INVESTED', CH.x + 510, T.numbers + 0.3]].forEach(([lab, x, at], i) => {
    const a = p(t, (at as number) - 0.1, (at as number) + 0.35) * (1 - out); if (a <= 0.003) return;
    alpha(g, a, () => {
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillStyle = K.mid; g.font = '500 24px InterTightR'; (g as any).letterSpacing = '6px'; g.fillText(lab as string, (x as number) + 3, CH.y - CH.h - 150); (g as any).letterSpacing = '0px';
      g.fillStyle = K.card; g.font = '300 120px InterTightR'; g.fillText('£0', x as number, CH.y - CH.h - 20 + jit * (i ? -1 : 1) + (1 - a) * 20);
    });
  });
  // the line that matters, flat; then it falls to become the floor of the next idea
  const head = sm(t, 26.85, 28.25), k = sm(t, 29.85, 30.95), la = 1 - lin(t, 30.75, 31.1);
  if (head > 0.002 && la > 0.003) {
    const y = mix(CH.y - 24, 0, k), x0 = mix(CH.x, XU - 520, k), x1 = mix(CH.x + CH.w * head, XS + 520, k);
    add(g, () => {
      g.lineCap = 'round';
      for (const [w, cc] of [[14, `rgba(57,125,255,${0.3 * la})`], [5, `rgba(141,181,255,${0.95 * la})`], [2, `rgba(240,246,255,${la})`]] as [number, string][]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
      if (k < 0.5) D.glowDot(g, x1, y, 70 + 14 * Math.sin(t * 3), 0.85 * la * (1 - 2 * k));
    });
  }
};

const sceneEnd = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 29.9) return;
  const fade = 1 - sm(t, AT - 0.5, AT + 0.5);
  if (fade <= 0.003) return;
  const ry = facadeRy(t), fy = facadeY(t), sf = spotFac(t);
  if (!R) spotW(g, c, t, XS, -2900, 0, XS, 0, 0, 360, sf * fade, 9);
  plane(g, c, 0, R);
  alpha(g, fade, () => {
    const ui = uIn(t), bi = barsIn(t);
    // "you": earn it, upgrade, earn it, upgrade...
    if (ui > 0.003) alpha(g, ui, () => {
      if (!R) D.floorShadow(g, XU, 0, 120, 1);
      D.bar(g, XU, -12 + (1 - bi) * 60, 140, 480, levelU(t), 1, t, 1);
      const sh = [T.upgrade + 0.12, ...CYCLES.map((x) => x + 0.88)].reduce((s, a) => s + Math.max(0, 1 - Math.abs(t - a - 0.25) / 0.35) * (t > a ? 1 : 0), 0);
      if (!R) D.floorShadow(g, XCU, 0, 100, 1);
      D.car(g, XCU, -(sh > 0 ? Math.sin(Math.PI * clamp(sh)) * 10 : 0), 0.56, 0.6 + 0.4 * clamp(sh), clamp(sh));
      if (!R && sh > 0.05) D.glint(g, XCU + 55, -64, 40, clamp(sh));
      if (!R) D.floorShadow(g, XCS, 0, 100, 1);
      D.car(g, XCS, 0, 0.56, 0.45);
      const eq = p(t, T.earn - 0.05, T.earn + 0.3) * (1 - sm(t, T.money - 0.1, T.money + 0.3));
      if (!R && eq > 0.003) add(g, () => { g.fillStyle = `rgba(141,181,255,${eq})`; g.fillRect((XU + XS) / 2 - 34, -300, 68, 10); g.fillRect((XU + XS) / 2 - 34, -276, 68, 10); });
    });
    // "someone who doesn't upgrade": the same pay, kept, turns into coins
    const ba = bi * (1 - lin(t, T.money + 0.05, T.money + 0.9));
    if (ba > 0.003) D.bar(g, XS, -12 + (1 - bi) * 60, 140, 480, levelS(t) * (1 - lin(t, T.money + 0.05, T.money + 0.75)), 1, t, ba);
    const n = stackN(t), gl = glowS(t);
    if (n > 0.01) {
      const shadow = sm(t, 44.2, LAND) * (1 - sm(t, T.applause, T.applause + 0.4));
      if (!R) { D.floorShadow(g, XS, 0, 150, 1); if (gl > 0.003) add(g, () => { D.glowDot(g, XS, stackTop(t) * 0.5, 460, 0.26 * gl); D.glowDot(g, XS, 0, 300, 0.25 * gl); }); }
      D.stack(g, XS, 0, n, COIN_R, COIN_TH, (0.6 + 0.08 * gl) * (1 - 0.4 * shadow), 0.15 + 0.85 * gl, squash(t), 7, gl > 0.003 ? clamp(sm(t, T.works - 1.2, T.works + 0.3) * 1.2) : -1);
      const ya = p(t, T.money + 0.3, T.money + 0.6) * (1 - sm(t, 37.9, 38.4));
      if (!R && ya > 0.003) D.pill(g, XS, stackTop(t) - 80, String(2026 + Math.floor(10 * lin(t, T.money + 0.4, 37.1))), ya, ya, 32, true);
    }
    // coins squeezed out by the pressure
    for (const k of [-1, 1]) {
      const t0 = T.pressure + 0.1 + (k > 0 ? 0.12 : 0), u = lin(t, t0, t0 + 0.55);
      if (u <= 0 || t > 54.5) continue;
      const y0 = stackTop(t0) * 0.45;
      D.coin(g, XS + k * (COIN_R * 1.15 + 170 * u), mix(y0, 0, u * u), COIN_R * 0.95, COIN_TH * 0.9, 0.5 * (1 - lin(t, 53.8, 54.5)), 0.1);
    }
    // the house front: pressing down, a bare board, toppling when the light goes off
    if (t > 43.0 && t < 54.6) {
      const ang = toppleA(t), lum = (0.14 + 0.74 * sf) * (1 - 0.6 * lin(t, TOP1, TOP1 + 0.5)), fa = 1 - lin(t, 53.7, 54.5);
      const halfW = (FW / 2) * Math.abs(Math.cos(ry));
      alpha(g, fa, () => {
        if (ang <= 0) D.facade(g, XS, fy, FW, FH, lum, ry);
        else {
          const px = XS + halfW + 40 * lin(t, TOP0, TOP1), py = mix(fy, 0, easeIn3(lin(t, TOP0 + 0.35, TOP1)));
          g.save(); g.translate(px, py); g.rotate(ang); D.facade(g, -halfW, 0, FW, FH, lum, ry); g.restore();
        }
      });
      if (!R && t > TOP1 && t < TOP1 + 0.9) for (let i = 0; i < 26; i++) { // dust where it lands
        const u = lin(t, TOP1, TOP1 + 0.9), x = XS + halfW + 40 + hsh(i) * FH, y = -u * (20 + 70 * hsh(i * 3)) * (1 - u * 0.5);
        g.fillStyle = `rgba(201,209,222,${0.45 * (1 - u)})`; g.beginPath(); g.arc(x + (hsh(i * 7) - 0.5) * 60 * u, y, 2 + hsh(i * 5) * 3, 0, D.TAU); g.fill();
      }
    }
  });
};

/* ---------------------------------------------------------------- render one instant of the world */
const drawWorld = (g: G, t: number, c: Cam) => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
  floor(g, c, t);
  sceneA(g, c, t, false); sceneB(g, c, t, false); sceneStage(g, c, t); sceneStreet(g, c, t); sceneChart(g, c, t); sceneEnd(g, c, t, false);
  g.setTransform(1, 0, 0, 1, 0, 0);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
  sceneA(g, c, t, true); sceneB(g, c, t, true); sceneEnd(g, c, t, true);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = 'source-over';
};
/** camera speed in screen px per frame (decides the motion-blur samples) */
const camSpeed = (t: number) => {
  const a = cam(t), b = cam(t - 1 / 60), Sa = F / -a.z, Sb = F / -b.z;
  return Math.hypot((a.x - b.x) * Sa, (a.y - b.y) * Sa) + Math.abs(Sa - Sb) / Sa * 900 + Math.abs(a.r - b.r) * 900;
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
      const tgt = n === 1 ? acc : smp;
      if (n === 1) { acc.drawImage(bufs.refl, 0, 0); acc.drawImage(bufs.smp, 0, 0); break; }
      smp.globalCompositeOperation = 'destination-over'; smp.drawImage(bufs.refl, 0, 0); smp.globalCompositeOperation = 'source-over';
      acc.globalCompositeOperation = 'lighter'; acc.globalAlpha = 1 / n; acc.drawImage(tgt.canvas, 0, 0); acc.globalAlpha = 1; acc.globalCompositeOperation = 'source-over';
    }
    // bloom
    const b1 = bufs.b1.getContext('2d')!, b2 = bufs.b2.getContext('2d')!;
    b1.clearRect(0, 0, 270, 480); b1.filter = 'blur(3px)'; b1.drawImage(bufs.acc, 0, 0, 270, 480); b1.filter = 'none';
    b2.clearRect(0, 0, 135, 240); b2.filter = 'blur(5px)'; b2.drawImage(bufs.b1, 0, 0, 135, 240); b2.filter = 'none';
    const o = out.getContext('2d')!;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, 1080, 1920);
    o.drawImage(bufs.acc, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.imageSmoothingQuality = 'high';
    o.globalAlpha = 0.34; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.42; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};

/* ---------------------------------------------------------------- the five lines of text, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number};
const CAPS: Cap[] = [
  {lines: [{w: ['Getting', 'richer.'], at: [ws(0, 3), ws(0, 4)]}], accent: ['richer.'], out: ws(0, 5) - 0.15, y: 330, Z: 92},
  {lines: [{w: ['Looking', 'like', 'it.'], at: [ws(0, 10), ws(0, 11), ws(0, 12)]}], accent: ['Looking'], out: ws(1, 0) + 0.2, y: 330, Z: 92},
  {lines: [{w: ["Who's", 'it', 'really', 'for?'], at: [ws(3, 6), ws(3, 7), ws(3, 8), ws(3, 9)]}], accent: ['for?'], out: ws(4, 0) + 0.3, y: 300, Z: 86},
  {lines: [{w: ['Nobody', 'claps.'], at: [ws(8, 0), ws(8, 1)]}], accent: ['claps.'], out: ws(8, 4) - 0.1, y: 330, Z: 92},
  {lines: [{w: ['Build', 'wealth', 'that'], at: [ws(11, 0), ws(11, 1), ws(11, 2)]}, {w: ["doesn't", 'need', 'to', 'be', 'seen.'], at: [ws(11, 3), ws(11, 4), ws(11, 5), ws(11, 6), ws(11, 7)]}], accent: ['seen.'], out: AT - 0.35, y: 290, Z: 84},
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
/** the light: writes each line word by word; at the end it rises out of the coins and flies into the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const c0 = cam(FLY0), s = proj(c0, XS, stackTop(FLY0) - 40, 0);
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 + 220, cy = Math.min(s.y, STAR.y) - 260;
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

export const Looking2: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="l2" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
