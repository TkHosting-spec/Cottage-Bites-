/* AUTOMATE THE ORDINARY (Zero-Decision Living). Cryothum-style standard with layered depth: solid lit objects on one
 * glossy stage, banner stars, one continuous camera with real motion blur, five short lines written by the light.
 * A wardrobe rail that recedes into the dark, every shirt considered, and the same blue shirt picked again and again
 * until the folds stack up. Three identical bowls. Trainers and a coin flipped over "today or tomorrow?" that lands on
 * its edge. Willpower as a box of matches: every small choice strikes one, and by nine the box rattles empty. A gavel
 * (morning you) that can't make the call: it droops, the duvet puffs, and it goes back to bed. Night falls in the
 * window, the moon rises and evening you strikes once. Clothes on the chair, three breakfasts on a turntable, trainers
 * slotting into Monday, Wednesday and Friday and a padlock closing. Tomorrow's first task written on a card, the lamp
 * dims. One big switch, flipped twice, gets its blue lock. A cloud of switches flickering until only three remain,
 * and their light flows on into a book, a build and a telescope aimed at a star. The light leaves the star for the
 * crown and the system powers down. Far behind: out-of-focus windows of a city that keeps re-deciding, then settles. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as O from './draw6';
import * as K3 from '../depth/kit';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh} = D;
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const ws = (l: number, w: number) => W[l][w][1] + VO;
const le = (l: number) => (TL as number[][])[l][1] + VO;
const AT = le(11) + 0.95; // the crown is whole: the shutdown begins its count
export const ORDINARY_SECONDS = AT + SHUT.end;
export const T = {
  this0: ws(0, 0), wardrobe: ws(0, 6), deciding: ws(0, 7), wear: ws(0, 10), over: ws(0, 11), three: ws(0, 12), hundred: ws(0, 13), times: ws(0, 14),
  and1: ws(1, 0), most: ws(1, 1), days: ws(1, 2), you1: ws(1, 3), picked: ws(1, 4), same1: ws(1, 6), thing1: ws(1, 7),
  same2: ws(2, 0), breakfast: ws(2, 2), same2b: ws(2, 3), do2: ws(2, 5), train: ws(2, 7), today: ws(2, 8), or2: ws(2, 9), tomorrow: ws(2, 10),
  none: ws(3, 0), hard: ws(3, 3), but3: ws(3, 4), adds: ws(3, 6), up3: ws(3, 7), and3: ws(3, 8), nine: ws(3, 10), oclock: ws(3, 11), youre: ws(3, 12), running: ws(3, 14), empty: ws(3, 16),
  and4: ws(4, 0), honestly: ws(4, 1), morning: ws(4, 2), worst: ws(4, 6), make: ws(4, 9), calls: ws(4, 11), tired: ws(4, 12), warm: ws(4, 13), still: ws(4, 14), bed4: ws(4, 16),
  so5: ws(5, 0), evening: ws(5, 2), decide5: ws(5, 4),
  clothes: ws(6, 0), chair: ws(6, 3), before6: ws(6, 6), three6: ws(6, 7), breakfasts: ws(6, 8), on6: ws(6, 9), rotation: ws(6, 10), gym: ws(6, 11), monday: ws(6, 12), wednesday: ws(6, 13), friday: ws(6, 14), already6: ws(6, 15), booked: ws(6, 16), not6: ws(6, 17), debate: ws(6, 20),
  tomorrows: ws(7, 0), task: ws(7, 2), written: ws(7, 3), down7: ws(7, 4), before7: ws(7, 5), sleep: ws(7, 7),
  my: ws(8, 0), decide8: ws(8, 4), more: ws(8, 6), twice: ws(8, 8), week: ws(8, 10), it8: ws(8, 11), default: ws(8, 14),
  the9: ws(9, 0), better: ws(9, 5), deciding9: ws(9, 7), its: ws(9, 8), less: ws(9, 11), decide9: ws(9, 13),
  then: ws(10, 0), energy: ws(10, 2), goes: ws(10, 3), matters: ws(10, 6), skill: ws(10, 8), project: ws(10, 10), thing10: ws(10, 12), want: ws(10, 15),
  design: ws(11, 0), once: ws(11, 3), stop: ws(11, 4), day: ws(11, 9),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const env = (t: number, a: number, b: number, e = 0.12) => sm(t, a, a + e) * (1 - sm(t, b - e, b));
const pulse = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
const spring = (t: number, at: number, amp: number, f = 9, d = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * d) * Math.sin((t - at) * f));
const pop = (t: number, at0: number, d = 0.42) => p(t, at0, at0 + d, back);
/** a fall with a small bounce: 0 above, 1 landed */
const drop = (t: number, at0: number, d = 0.34) => { const u = clamp((t - at0) / d); return u < 1 ? u * u : 1; };

/* ---------------------------------------------------------------- camera: one continuous move (monotone cubic keys + organic float) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const XA = 0, XB = 1500, XC = 3000, XD = 4500, XF = 6200, XG = 7900, XH = 9300, XI = 10700, XJ = 12300;
const KEYS: [number, number, number, number, number][] = [
  [0, -40, -520, -960, 0], [3.6, -20, -540, -905, 0], [5.8, -5, -525, -890, 0], [6.4, 10, -450, -930, 0], [8.35, -10, -440, -950, 0],
  [9.0, XB - 10, -310, -830, 0], [10.3, XB, -320, -840, 0], [12.05, XB + 40, -340, -860, 0],
  [12.7, XC - 30, -310, -830, 0], [16.0, XC - 10, -320, -820, 0], [18.05, XC - 70, -290, -760, 0],
  [18.85, XD + 30, -320, -830, 0], [21.5, XD + 20, -320, -810, 0], [25.6, XD + 30, -300, -770, 0], [26.5, XD + 10, -360, -860, 0], [28.25, XD - 30, -330, -830, 0],
  [28.95, XF - 400, -330, -820, 0], [30.5, XF - 390, -330, -800, 0], [31.05, XF + 60, -330, -760, 0], [32.55, XF + 70, -330, -740, 0],
  [33.2, XF + 520, -280, -830, 0], [36.8, XF + 520, -280, -790, 0],
  [37.45, XG - 40, -330, -720, 0], [39.75, XG - 40, -320, -690, 0],
  [40.4, XH, -420, -980, 0], [43.75, XH, -440, -920, 0],
  [44.4, XI, -470, -960, 0], [46.5, XI + 10, -480, -940, 0], [48.7, XI + 30, -470, -900, 0],
  [49.9, XJ - 20, -440, -1020, 0], [52.3, XJ - 120, -400, -930, 0], [53.35, XJ + 90, -410, -940, 0], [54.65, XJ + 45, -470, -1040, 0], [56.6, XJ + 45, -490, -1090, 0],
  [62.2, XJ + 30, -520, -1200, 0], [AT + 6.5, XJ + 30, -650, -1420, 0],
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
const spot = (g: G, c: Cam, t: number, x: number, z: number, pw: number, a: number, seed: number, h = -1600) => K3.spotP(g, c, t, x, h, z, x, z, pw, a, seed);
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on0: number) => (t < on0 ? 0 : t < on0 + 0.05 ? 1 : t < on0 + 0.1 ? 0.3 : sm(t, on0 + 0.1, on0 + 0.25));
const rise = (g: G, k: number, h: number, fn: () => void) => {
  if (k <= 0.003) return;
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5); g.clip(); g.translate(0, (1 - k) * h); fn(); g.restore();
};
const scaled = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };
/** a curve of light through world points, drawn in screen space (so it can cross depths) */
const ribbon = (g: G, c: Cam, pts: number[][], a: number, wide = 14, core = 3.2) => {
  if (a <= 0.003 || pts.length < 2) return;
  scr(g);
  g.beginPath();
  pts.forEach((q, i) => { const s = proj(c, q[0], q[1], q[2]); if (i) g.lineTo(s.x, s.y); else g.moveTo(s.x, s.y); });
  const S0 = proj(c, pts[0][0], pts[0][1], pts[0][2]).S;
  O.lighter(g, () => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = `rgba(57,125,255,${0.26 * a})`; g.lineWidth = wide * S0; g.stroke();
    g.strokeStyle = `rgba(214,228,255,${0.75 * a})`; g.lineWidth = core * S0; g.stroke(); g.lineCap = 'butt';
  });
};
const qpts = (a: number[], b: number[], lift: number, k: number, n = 36) => {
  const m = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - lift, (a[2] + b[2]) / 2];
  return Array.from({length: n + 1}, (_, i) => { const u = (k * i) / n; return [0, 1, 2].map((j) => (1 - u) * (1 - u) * a[j] + 2 * (1 - u) * u * m[j] + u * u * b[j]); });
};

/* ---------------------------------------------------------------- A: the wardrobe rail, receding into the dark (x = 0) */
const RAIL = {x0: -140, z0: -220, x1: 500, z1: 1500, y: -760};
const NS = 9;
const TONES: O.Tone[] = [
  {body: '#397DFF', lum: 0.62, blue: 0},
  {body: '#C9D1DE', lum: 0.56, blue: 0}, {body: '#4A5670', lum: 0.95, blue: 0}, {body: '#8A96AD', lum: 0.62, blue: 0}, {body: '#2A3448', lum: 1.0, blue: 0.1},
  {body: '#C9D1DE', lum: 0.5, blue: 0.1}, {body: '#4A5670', lum: 0.88, blue: 0.15}, {body: '#8A96AD', lum: 0.58, blue: 0}, {body: '#2A3448', lum: 0.95, blue: 0},
];
const BLUE: O.Tone = TONES[0];
const railAt = (u: number) => ({x: mix(RAIL.x0, RAIL.x1, u), z: mix(RAIL.z0, RAIL.z1, u)});
/** the browse: each hanger in turn is considered; then for "three hundred times" waves run up and down the rail */
const browseT = (i: number) => T.wardrobe - 0.15 + (T.over - T.wardrobe - 0.1) * (i / (NS - 1));
const swingA = (t: number, i: number) => {
  const b = 0.28 * spring(t, browseT(i), 1, 11, 4.2);
  const w = sm(t, T.over - 0.1, T.three) * (1 - sm(t, T.times + 0.3, T.times + 1.1));
  const f = 6 + 9 * sm(t, T.over, T.times);
  return b + w * 0.13 * Math.sin(t * f - i * 0.9);
};
const STACK = {x: 20, z: -330, w: 250};
const FOLD_T = [T.most - 0.05, T.days - 0.02, T.days + 0.3, T.you1 - 0.05];
const LIFT0 = T.picked - 0.05, LIFT1 = T.thing1 + 0.02;
const sceneA = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > 9.6) return;
  const lt = flick(t, 0.05);
  const fh = STACK.w * 0.17;
  if (P === 'B') {
    spot(g, c, t, 60, 300, 520, lt, 11, -1800);
    spot(g, c, t, STACK.x, STACK.z + 40, 190, flick(t, FOLD_T[0] - 0.1) * 0.8, 12, -1500);
    for (let i = NS - 1; i >= 0; i--) { const r = railAt((i + 0.5) / NS); K3.floatShadow(g, c, r.x, RAIL.y + 200, r.z, 240, 0.7 * lt); }
    K3.cast(g, c, RAIL.x0, RAIL.z0, 40, 760, 0.5 * lt);
    const nf = FOLD_T.filter((f) => t > f + 0.3).length + (t > LIFT1 ? 1 : 0);
    if (nf) K3.cast(g, c, STACK.x, STACK.z, STACK.w, fh * nf, 0.7);
  }
  // the rail: back post, shirts back to front (each on its own depth plane), the bar, front post
  if (on(P, RAIL.z1) && at(g, c, RAIL.z1, P)) O.post(g, RAIL.x1, 0, -RAIL.y, 0.8 * hz(RAIL.z1) * lt);
  for (let i = NS - 1; i >= 0; i--) {
    const u = (i + 0.5) / NS, r = railAt(u);
    if (!on(P, r.z) || !at(g, c, r.z, P)) continue;
    const ga = i === 0 ? 1 - sm(t, LIFT0, LIFT0 + 0.15) : 1;
    if (ga <= 0.003) continue;
    const near = i === 0 ? sm(t, T.and1, T.picked) : 0;
    alpha(g, ga, () => O.shirt(g, r.x, RAIL.y - 6 * pulse(t, browseT(i), 0.14), 1, (0.92 + 0.1 * near) * hz(r.z) * lt, TONES[i], swingA(t, i), 0.5 * near));
  }
  if (P !== 'R') {
    // the bar crosses every depth: drawn in screen space between the two posts
    scr(g);
    const a0 = proj(c, RAIL.x0, RAIL.y, RAIL.z0), a1 = proj(c, RAIL.x1, RAIL.y, RAIL.z1);
    if (P === 'F' && a0.S > 0) {
      const lg = g.createLinearGradient(a0.x, a0.y, a1.x, a1.y);
      lg.addColorStop(0, D.col(D.K.white, 0.9 * lt)); lg.addColorStop(1, D.col(D.K.grey, 0.7 * lt));
      g.strokeStyle = lg; g.lineCap = 'round';
      g.lineWidth = 10 * a0.S; g.beginPath(); g.moveTo(a0.x, a0.y); g.lineTo(a1.x, a1.y); g.stroke(); g.lineCap = 'butt';
    }
  }
  if (on(P, RAIL.z0) && at(g, c, RAIL.z0, P)) O.post(g, RAIL.x0, 0, -RAIL.y, 0.95 * lt);
  // the pile of the same blue shirt
  if (on(P, STACK.z) && at(g, c, STACK.z, P)) {
    const landed = FOLD_T.filter((f) => t > f + 0.3).length, picked = t > LIFT1;
    FOLD_T.forEach((f, k) => {
      const d = drop(t, f); if (t < f) return;
      const yb = -k * fh - (1 - d) * 520 + spring(t, f + 0.34, -10, 20, 9);
      O.folded(g, STACK.x + (k % 2 ? 5 : -4), yb, STACK.w, 0.95, BLUE, 'shirt', !picked && (k === landed - 1 || t < f + 0.3));
    });
    // the picked shirt, folded onto the top
    if (t > LIFT1 - 0.12) alpha(g, sm(t, LIFT1 - 0.12, LIFT1 + 0.02), () => O.folded(g, STACK.x, -4 * fh + spring(t, LIFT1, -8, 20, 9), STACK.w, 1.05, BLUE, 'shirt', true));
  }
  // the picked shirt leaves the rail and flies down to the pile
  if (P === 'F' && t > LIFT0 && t < LIFT1 + 0.05) {
    const u = sm(t, LIFT0, LIFT1), r = railAt(0.5 / NS);
    const z = mix(r.z, STACK.z, u);
    if (at(g, c, z, P)) alpha(g, 1 - sm(t, LIFT1 - 0.15, LIFT1), () => O.shirt(g, mix(r.x, STACK.x, u), mix(RAIL.y, -4 * fh - 380, u) - 120 * Math.sin(Math.PI * u), mix(1, 0.85, u), 1.05, BLUE, -0.25 * Math.sin(Math.PI * u), 1 - u));
  }
};

/* ---------------------------------------------------------------- B: the same bowl, and a coin flipped over the gym (x = 1500) */
const BOWLS = [{x: XB - 170, z: -110, at: T.breakfast - 0.12}, {x: XB + 60, z: 300, at: T.breakfast + 0.12}, {x: XB + 270, z: 700, at: T.breakfast + 0.36}];
const TR = [{x: XB - 120, z: -40, at: T.same2b - 0.05}, {x: XB + 60, z: 60, at: T.same2b + 0.12}];
const COIN = {x: XB + 240, z: -70, r: 56, t0: T.do2 - 0.05, t1: T.tomorrow + 0.06};
const coinState = (t: number) => {
  if (t < COIN.t0) return {y: -COIN.r, tumble: 0, wob: 0, a: sm(t, COIN.t0 - 0.6, COIN.t0 - 0.3)};
  if (t < COIN.t1) { const u = (t - COIN.t0) / (COIN.t1 - COIN.t0); return {y: -COIN.r - 640 * 4 * u * (1 - u), tumble: 9 * Math.PI * (1 - (1 - u) * (1 - u)), wob: 0, a: 1}; }
  const s = t - COIN.t1;
  return {y: -COIN.r - Math.abs(spring(t, COIN.t1, 40, 14, 7)), tumble: 9 * Math.PI, wob: 0.62 * sm(t, COIN.t1, COIN.t1 + 0.5) + 0.45 * Math.exp(-s * 0.9) * Math.sin(s * 8.5) + 0.1 * Math.sin(s * 2.2), a: 1};
};
const sceneB = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 7.9 || t > 13.4) return;
  const lt = flick(t, 8.55), dimB = 1 - 0.35 * sm(t, T.same2b - 0.1, T.same2b + 0.4);
  if (P === 'B') {
    spot(g, c, t, XB - 20, 160, 470, lt, 21, -1750);
    BOWLS.forEach((b) => { const k = pop(t, b.at); K3.cast(g, c, b.x, b.z, 230 * 0.95, 110 * k, 0.6 * k); });
    TR.forEach((r) => { const k = drop(t, r.at); K3.cast(g, c, r.x, r.z, 300, 150 * k, 0.6 * k); });
    const cs = coinState(t); K3.floatShadow(g, c, COIN.x, cs.y, COIN.z, COIN.r * 1.6, 0.8 * cs.a);
  }
  for (let i = BOWLS.length - 1; i >= 0; i--) {
    const b = BOWLS[i]; if (!on(P, b.z) || !at(g, c, b.z, P)) continue;
    const k = pop(t, b.at); if (k <= 0.003) continue;
    scaled(g, b.x, 0, k, () => O.bowl(g, b.x, 0, 0.95, 0.74 * hz(b.z) * dimB * lt, 1));
  }
  for (let i = TR.length - 1; i >= 0; i--) {
    const r = TR[i]; if (!on(P, r.z) || !at(g, c, r.z, P) || t < r.at) continue;
    const d = drop(t, r.at, 0.3);
    O.trainer(g, r.x, -(1 - d) * 420 + spring(t, r.at + 0.3, -8, 22, 10), 0.92, 0.85 * hz(r.z) * lt, 1);
  }
  if (on(P, COIN.z) && at(g, c, COIN.z, P)) {
    const cs = coinState(t);
    if (cs.a > 0.003) alpha(g, cs.a, () => O.coin(g, COIN.x, cs.y, COIN.r, cs.tumble, cs.wob, 0.82 * lt));
  }
};

/* ---------------------------------------------------------------- C: every small choice strikes a match (x = 3000) */
const BOX = {x: XC - 190, z: 40, w: 230, h: 330};
const NM = 10;
const STRIKE = [T.hard - 0.02, T.but3 + 0.02, 14.32, 14.62, 14.9, 15.18, 15.45, 15.72, 15.99, 16.26];
const BURN = (i: number) => (i === 0 ? 1.15 : 0.62);
const MH = Array.from({length: NM}, (_, i) => ({hx: BOX.x + 175 + 30 * i, hy: -430 - 24 * (i % 3), hz: -60 + 50 * (i % 4), fx: XC - 110 + 50 * i + 30 * hsh(i * 3.1), fz: -170 + 90 * ((i * 7) % 5), fa: (hsh(i * 9.7) - 0.5) * 0.8 + (i % 2 ? 1.45 : -1.45)}));
const headX = (i: number) => BOX.x - BOX.w / 2 + 34 + ((BOX.w - 68) * (i + 0.5)) / NM;
const matchState = (t: number, i: number) => {
  const s = STRIKE[i], m = MH[i], top = -BOX.h - BOX.h * 0.62 - 14;
  if (t < s - 0.18) return null;
  const u = sm(t, s - 0.18, s + 0.02), bEnd = s + 0.04 + BURN(i), fall = sm(t, bEnd + 0.2, bEnd + 0.6);
  const lit = t < s ? 0 : t < s + 0.06 ? 1.3 : t < bEnd ? 1 : 1 - sm(t, bEnd, bEnd + 0.16);
  const x = mix(mix(headX(i), m.hx, u), m.fx, fall), z = mix(mix(BOX.z - 10, m.hz, u), m.fz, fall);
  const y = mix(mix(top + 40, m.hy, u), -5, fall * fall), ang = mix(mix(0, (i % 2 ? 0.18 : -0.18), u), m.fa, fall);
  return {x, y, z, ang, lit, burnt: sm(t, s + 0.1, bEnd), smoke: (t - bEnd) / 0.9, len: 112, fall};
};
const sceneC = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 11.7 || t > 19.2) return;
  const lt = flick(t, 12.2) * (1 - 0.45 * sm(t, T.running, T.empty + 0.3));
  const tray = sm(t, T.none - 0.3, T.none + 0.1);
  const heads = Array.from({length: NM}, (_, i) => 1 - sm(t, STRIKE[i] - 0.2, STRIKE[i] - 0.12));
  const shake = t > T.empty - 0.05 ? 7 * Math.exp(-(t - T.empty) * 5) * Math.sin((t - T.empty) * 48) : 0;
  if (P === 'B') {
    spot(g, c, t, XC - 40, 120, 440, lt, 31, -1700);
    K3.cast(g, c, BOX.x, BOX.z, BOX.w, BOX.h + tray * 200, 0.8);
    // every flame lights the floor around it
    for (let i = 0; i < NM; i++) {
      const m = matchState(t, i); if (!m || m.lit <= 0.01) continue;
      K3.pool(g, c, m.x, m.z, 200, 0.42 * m.lit, '190,210,250');
      K3.floatShadow(g, c, m.x, m.y, m.z, 30, 0.5);
    }
  }
  if (on(P, BOX.z) && at(g, c, BOX.z, P)) rise(g, sm(t, 12.0, 12.5), 400, () => O.matchbox(g, BOX.x + shake, 0, BOX.w, BOX.h, 0.95 * lt + 0.05, tray, heads));
  // matches: back to front by depth
  const ms = Array.from({length: NM}, (_, i) => ({i, m: matchState(t, i)})).filter((q) => q.m).sort((a, b) => b.m!.z - a.m!.z);
  ms.forEach(({i, m}) => {
    if (!m || !on(P, m.z) || !at(g, c, m.z, P)) return;
    O.match(g, m.x, m.y, m.len, m.ang, P === 'R' ? m.lit * 0.6 : m.lit, m.burnt, t, i);
    if (P === 'F') { const tip = {x: m.x + Math.sin(m.ang) * (m.len + 6), y: m.y - Math.cos(m.ang) * (m.len + 6)}; O.smoke(g, tip.x, tip.y, m.smoke, t, i); }
  });
  if (P === 'F' && at(g, c, BOX.z, P)) D.pill(g, XC + 90, -760, '09:00', env(t, T.nine - 0.05, T.empty + 0.4, 0.22), 0.94 + 0.06 * pop(t, T.nine - 0.05), 32, true);
};

/* ---------------------------------------------------------------- D/E: morning you can't make the call; evening you can (x = 4500) */
const BED = {x: XD + 60, z: 170, w: 760};
const BL = BED.x - BED.w / 2;
const WIN = {x: XD - 100, y: -560, w: 360, h: 430, z: 1000};
const BLK = {x: XD - 220, z: -40, r: 104};
type Gv = {x: number; y: number; z: number; ang: number; inBed: boolean; shine: number};
const GK: [number, number, number, number, number][] = [ // t, x, y, z, ang
  [0, BL + 300, -276, BED.z, -1.5708], [T.morning - 0.1, BL + 300, -276, BED.z, -1.5708], [T.morning + 0.75, XD - 60, -470, 100, -0.38],
  [T.worst, XD - 120, -450, 60, -0.2], [T.make, XD - 230, -330, 0, 0.25], [T.calls + 0.3, XD - 210, -390, 10, 0.05],
  [T.tired - 0.05, XD - 200, -380, 20, 0.0], [T.tired + 0.55, XD - 170, -330, 40, 0.95], [T.warm + 0.5, XD - 10, -360, 120, 0.4],
  [T.still - 0.05, BL + 170, -330, BED.z, -1.2], [T.bed4 + 0.25, BL + 150, -292, BED.z, -1.5708], [T.so5 + 0.2, BL + 150, -292, BED.z, -1.5708],
  [T.so5 + 0.8, XD - 120, -470, 60, 0.3], [T.decide5 - 0.32, BLK.x + 20, -330, BLK.z, 0.42], [T.decide5, BLK.x, -84, BLK.z, 0.58],
  [T.decide5 + 0.45, BLK.x + 10, -250, BLK.z, 0.4], [30, BLK.x + 10, -270, BLK.z, 0.38],
];
const GT = GK.map((k) => k[0]);
const GX = monotone(GT, GK.map((k) => k[1])), GY = monotone(GT, GK.map((k) => k[2])), GZ = monotone(GT, GK.map((k) => k[3])), GA = monotone(GT, GK.map((k) => k[4]));
const gavelAt = (t: number): Gv => {
  const sway = (t > T.morning + 0.6 && t < T.still) ? Math.sin(t * 2.3) * (t > T.tired ? 22 : 12) : 0;
  const bob = (t > T.make && t < T.tired) ? Math.sin(t * 7.5) * 14 : 0;
  const strike = t < T.decide5 + 0.02 && t > T.decide5 - 0.32;
  return {x: GX(t), y: GY(t) + (strike ? 0 : bob) + 0.0 * sway, z: GZ(t), ang: GA(t) + (strike ? 0 : sway * 0.006), inBed: t > T.still + 0.15 && t < T.so5 + 0.45, shine: sm(t, T.so5 + 0.5, T.evening) * (1 - 0.4 * sm(t, T.decide5 + 0.5, 29))};
};
const night = (t: number) => sm(t, T.so5 - 0.1, T.evening + 0.1);
const sceneD = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 17.9 || t > 29.4) return;
  const n = night(t), lt = flick(t, 18.45);
  const bedL = (0.95 - 0.28 * n) * lt, puff = sm(t, T.warm - 0.1, T.warm + 0.5) * (1 - sm(t, T.so5, T.so5 + 0.6));
  const gv = gavelAt(t);
  const hit = pulse(t, T.decide5 + 0.04, 0.12);
  if (P === 'B') {
    spot(g, c, t, BED.x - 40, BED.z, 470, lt * (1 - 0.55 * n), 41, -1700);
    spot(g, c, t, BLK.x, BLK.z, 200, flick(t, T.so5 + 0.4) * (0.7 + 0.5 * hit), 42, -1500);
    K3.pool(g, c, WIN.x, 420, 420, 0.45 * (1 - n) * lt, '200,214,236');
    K3.cast(g, c, BED.x, BED.z, BED.w * 0.9, 380, 0.75 * lt);
    K3.cast(g, c, BLK.x, BLK.z, BLK.r * 2, 40, 0.6 * flick(t, T.so5 + 0.4));
    if (!gv.inBed) K3.floatShadow(g, c, gv.x, gv.y + 80, gv.z, 180, 0.8);
    for (let k = 0; k < 3; k++) { const u = (t - T.decide5 - 0.02 - k * 0.12) / 1.1; if (u > 0 && u < 1) K3.ring(g, c, BLK.x, BLK.z, 60 + 520 * u, (1 - u) * 0.75, 4); }
  }
  if (on(P, WIN.z) && at(g, c, WIN.z, P)) O.windowPane(g, WIN.x, WIN.y, WIN.w, WIN.h, 0.9 * hz(WIN.z) * lt, n, sm(t, T.so5 + 0.15, T.decide5 + 0.3), t);
  const drawG = () => O.gavel(g, gv.x, gv.y, 1.12, gv.ang, (0.95 - 0.15 * sm(t, T.tired, T.tired + 0.4) * (1 - n)) * lt, gv.shine + 0.6 * hit);
  if (on(P, BED.z) && at(g, c, BED.z, P)) {
    O.bed(g, BED.x, 0, BED.w, bedL, puff, gv.inBed ? drawG : undefined);
    if (!gv.inBed && Math.abs(gv.z - BED.z) < 1) drawG();
  }
  if (on(P, BLK.z) && at(g, c, BLK.z, P)) rise(g, sm(t, T.and4 - 0.2, T.and4 + 0.3), 90, () => O.block(g, BLK.x, 0, BLK.r, 0.95 * lt, hit + 0.3 * sm(t, T.decide5, T.decide5 + 0.2) * (1 - sm(t, T.decide5 + 0.3, 29))));
  if (!gv.inBed && Math.abs(gv.z - BED.z) >= 1 && on(P, gv.z) && at(g, c, gv.z, P)) drawG();
};

/* ---------------------------------------------------------------- F: decided the night before (x = 6200) */
const CH = {x: XF - 420, z: -80, s: 0.95};
const LS = {x: XF + 60, z: 150, r: 230};
const RK = {x: XF + 520, z: -40, w: 700};
const DAY_T = [T.monday, -1, T.wednesday, -1, T.friday, -1, -1];
const sceneF = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 27.9 || t > 38.0) return;
  const lt = flick(t, 28.55);
  const seatY = O.SEAT_Y * CH.s;
  const lsK = sm(t, T.three6 - 0.45, T.three6 + 0.05);
  const rot = (2 * Math.PI / 3) * (sm(t, T.on6 - 0.12, T.on6 + 0.18) + sm(t, T.rotation - 0.05, T.rotation + 0.3)) + 0.35 * Math.max(0, t - T.rotation - 0.3);
  const booked = DAY_T.map((d) => (d < 0 ? 0 : sm(t, d - 0.18, d + 0.12)));
  const glow = DAY_T.map((d) => (d < 0 ? 0 : sm(t, d, d + 0.25) * (0.75 + 0.25 * env(t, T.already6, T.booked + 0.5, 0.2))));
  const lock = sm(t, T.debate - 0.15, T.debate + 0.05);
  if (P === 'B') {
    spot(g, c, t, CH.x + 20, CH.z, 300, lt, 51, -1650);
    spot(g, c, t, LS.x, LS.z, 300, flick(t, T.three6 - 0.4), 52, -1700);
    spot(g, c, t, RK.x, RK.z + 40, 400, flick(t, T.gym - 0.1), 53, -1700);
    K3.cast(g, c, CH.x, CH.z, 300 * CH.s, 560 * CH.s, 0.75 * lt);
    K3.cast(g, c, LS.x, LS.z, LS.r * 1.6, 400 * lsK, 0.7 * lsK);
    K3.cast(g, c, RK.x, RK.z, RK.w, 230, 0.75 * flick(t, T.gym - 0.1));
  }
  if (on(P, LS.z) && at(g, c, LS.z, P)) rise(g, lsK, 420, () => O.lazySusan(g, LS.x, 0, LS.r, rot, 0.95 * hz(LS.z), pulse(t, T.on6 + 0.1, 0.2) + pulse(t, T.rotation + 0.2, 0.2), 330));
  if (on(P, CH.z) && at(g, c, CH.z, P)) {
    O.chair(g, CH.x, 0, CH.s, 0.95 * lt);
    const fw = 230, fh = fw * 0.17;
    const k1 = drop(t, T.chair - 0.12), k2 = drop(t, T.before6 - 0.1);
    if (t > T.chair - 0.12) O.folded(g, CH.x, seatY - (1 - k1) * 520 + spring(t, T.chair + 0.22, -6, 22, 10), fw, 0.9, {body: '#4A5670', lum: 0.5, blue: 0.15}, 'trousers', t < T.before6 + 0.2);
    if (t > T.before6 - 0.1) O.folded(g, CH.x + 4, seatY - fh - (1 - k2) * 520 + spring(t, T.before6 + 0.24, -6, 22, 10), fw * 0.92, 1.0, BLUE, 'shirt', true);
  }
  if (on(P, RK.z) && at(g, c, RK.z, P)) rise(g, sm(t, T.gym - 0.3, T.gym + 0.15), 260, () => O.shoeRack(g, RK.x, 0, RK.w, 0.95 * lt, booked, lock, glow));
};

/* ---------------------------------------------------------------- G: tomorrow's first task, written down (x = 7900) */
const NS2 = {x: XG - 40, z: 40, w: 300, h: 330};
const sceneG = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 36.3 || t > 41.0) return;
  const lt = flick(t, 36.95), lamp = 1 - 0.85 * sm(t, T.sleep - 0.05, T.sleep + 0.25);
  const card = pop(t, T.tomorrows - 0.05, 0.45), ink = sm(t, T.written - 0.05, T.before7 + 0.15);
  const top = -NS2.h;
  if (P === 'B') {
    spot(g, c, t, NS2.x, NS2.z, 280, lt * (0.55 + 0.45 * lamp), 61, -1600);
    K3.pool(g, c, NS2.x + 120, NS2.z, 260, 0.8 * lamp * lt, '220,230,250');
    K3.cast(g, c, NS2.x, NS2.z, NS2.w, NS2.h + 150, 0.75 * lt);
  }
  if (!on(P, NS2.z) || !at(g, c, NS2.z, P)) return;
  rise(g, sm(t, 36.5, 37.0), 360, () => {
    O.nightstand(g, NS2.x, 0, NS2.w, NS2.h, 0.92 * lt);
    O.domeLamp(g, NS2.x + 85, top, 0.62, 0.8 * lt, lamp * lt);
    if (card > 0.003) { g.save(); g.translate(NS2.x - 45, top); g.scale(1, card); g.translate(-(NS2.x - 45), -top); O.tentCard(g, NS2.x - 45, top, 200, 140, 0.5 * lt, ink, pulse(t, T.before7 + 0.1, 0.3)); g.restore(); }
  });
  // the nib of light writing it
  if (P === 'F' && ink > 0.01 && ink < 0.99) {
    const x = NS2.x - 45 - 100 + 76 + (200 - 110) * ink, y = top - 140 + 140 * 0.38 + 16;
    O.lighter(g, () => D.glowDot(g, x, y, 40, 0.9, '214,228,255'));
  }
};

/* ---------------------------------------------------------------- H: decide it twice and it gets a default (x = 9300) */
const TG = {x: XH, z: 0, s: 1.15};
const TGB = [{x: XH - 430, z: 650, s: 0.9, lock: T.default + 0.25}, {x: XH + 440, z: 900, s: 0.9, lock: T.default + 0.45}];
const flipAt = (t: number) => {
  const a = p(t, T.decide8 - 0.06, T.decide8 + 0.16, back), b = p(t, T.twice - 0.06, T.twice + 0.16, back);
  return 1 - 2 * a + 2 * b;
};
const sceneH = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 39.4 || t > 44.9) return;
  const lt = flick(t, 39.95), k = sm(t, T.my - 0.25, T.my + 0.25), lock = sm(t, T.it8 + 0.05, T.default + 0.08);
  const pips = [sm(t, T.decide8 + 0.05, T.decide8 + 0.2), sm(t, T.twice + 0.05, T.twice + 0.2)];
  if (P === 'B') {
    spot(g, c, t, TG.x, TG.z, 340, lt * (1 + 0.25 * lock), 71, -1700);
    K3.cast(g, c, TG.x, TG.z, 300 * TG.s, 420 * TG.s * k, 0.8 * k);
    TGB.forEach((b) => K3.cast(g, c, b.x, b.z, 300 * b.s, 420 * b.s * k, 0.5 * k));
  }
  TGB.forEach((b) => {
    if (!on(P, b.z) || !at(g, c, b.z, P)) return;
    rise(g, k, 520, () => O.toggle(g, b.x, 0, b.s, 1, 0.8 * hz(b.z) * lt, [0, 0], sm(t, b.lock, b.lock + 0.3)));
  });
  if (on(P, TG.z) && at(g, c, TG.z, P)) rise(g, k, 520, () => O.toggle(g, TG.x, 0, TG.s, flipAt(t), 0.97 * lt, pips, lock));
};

/* ---------------------------------------------------------------- I: a cloud of everyday switches; only three remain (x = 10700) */
const NTL = 18;
const TL3 = Array.from({length: NTL}, (_, i) => {
  const h = (k: number) => hsh(i * 5.13 + k * 2.71 + 0.3);
  const z = -80 + 1500 * ((i * 7) % NTL) / (NTL - 1);
  return {x: XI + (h(1) - 0.5) * 2 * (300 + 0.42 * z), y: -280 - 620 * h(2) - 0.12 * z, z, flips: [0, 1, 2, 3].map((k) => 44.2 + 2.4 * hsh(i * 3.7 + k * 1.31)).sort(), keep: false};
});
[[XI - 250, -330, -60], [XI + 10, -560, 40], [XI + 270, -360, -20]].forEach(([x, y, z], k) => { const tl = TL3[[0, 6, 13][k]]; tl.x = x; tl.y = y; tl.z = z; tl.keep = true; });
const sinkT = (tl: typeof TL3[0]) => T.its + 0.95 * (1 - clamp((tl.z + 80) / 1580));
const tileState = (t: number, tl: typeof TL3[0]) => {
  const nOn = tl.flips.filter((ft) => t > ft).length;
  const last = tl.flips.filter((ft) => t > ft).pop();
  const f = nOn % 2 ? -1 : 1;
  const u = last ? p(t, last, last + 0.12, back) : 1;
  const fl = last ? (nOn % 2 ? 1 - 2 * u : -1 + 2 * u) : 1;
  return {flip: fl, onK: last ? pulse(t, last + 0.05, 0.12) : 0, f};
};
const sceneI = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 43.3 || t > 50.6) return;
  const lt = flick(t, 43.95);
  const order = TL3.slice().sort((a, b) => b.z - a.z);
  if (P === 'B') {
    spot(g, c, t, XI, 300, 560, lt * (1 - 0.3 * sm(t, T.its, T.decide9)), 81, -1800);
    TL3.forEach((tl) => { const s = sm(t, sinkT(tl), sinkT(tl) + 0.45); if (!tl.keep && s >= 1) return; K3.floatShadow(g, c, tl.x, tl.y + (tl.keep ? 0 : s * 300), tl.z, 120, 0.6 * (tl.keep ? 1 : 1 - s) * pop(t, 43.9 + 0.03 * ((tl.z + 80) / 90))); });
  }
  order.forEach((tl) => {
    if (!on(P, tl.z) || !at(g, c, tl.z, P)) return;
    const k = pop(t, 43.9 + 0.025 * ((1500 - tl.z) / 90)), s = tl.keep ? 0 : sm(t, sinkT(tl), sinkT(tl) + 0.45);
    if (k <= 0.003 || s >= 0.999) return;
    const st = tileState(t, tl), lock = tl.keep ? sm(t, T.decide9 - 0.15, T.decide9 + 0.1) : 0;
    const flip = tl.keep ? mix(st.flip, 1, lock) : mix(st.flip, -1, s);
    alpha(g, 1 - s, () => scaled(g, tl.x, tl.y, k, () => O.tile(g, tl.x, tl.y + s * 300, 1.3, flip, (0.92 - 0.3 * s) * hz(tl.z) * lt, Math.max(st.onK, tl.keep ? lock : 0), lock)));
  });
  // the three defaults release their light: it flows on into the next scene
  if (P === 'F' && t > T.decide9 + 0.2) {
    const k = sm(t, T.decide9 + 0.25, 49.9), fa = 1 - sm(t, 50.1, 50.6);
    TL3.filter((tl) => tl.keep).forEach((tl, j) => ribbon(g, c, qpts([tl.x, tl.y - 60, tl.z], [KNOT.x, KNOT.y, KNOT.z], 220 + 60 * j, k), fa * 0.9, 12, 3));
  }
};

/* ---------------------------------------------------------------- J/K: the energy goes where it matters (x = 12300) */
const KNOT = {x: XJ + 10, y: -640, z: 40};
const BOOK = {x: XJ - 200, z: -60, s: 0.78};
const BR = {x: XJ + 250, z: 220};
const BRICKS = [[-112, 0], [0, 0], [112, 0], [-56, -84], [56, -84], [0, -168]].map(([dx, dy], i) => ({dx, dy, at: T.project + 0.18 + 0.1 * i}));
const SCOPE = {x: XJ + 40, z: 520, s: 0.95, ang: -0.62};
const STARW = {x: XJ + 700, y: -930, z: 900};
const sceneJ = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 48.4) return;
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  const lt = flick(t, 49.6) * fa;
  const knotA = sm(t, 49.4, T.energy + 0.2) * (1 - sm(t, T.want + 0.4, T.want + 1.4) * 0.6) * fa;
  const bookL = sm(t, T.skill + 0.1, T.skill + 0.45), turn = p(t, T.skill + 0.25, T.skill + 1.0, inOut);
  const scopeL = sm(t, T.thing10 + 0.35, T.thing10 + 0.75), starL = sm(t, T.want - 0.15, T.want + 0.25);
  if (P === 'B') {
    spot(g, c, t, XJ - 20, 120, 600, lt, 91, -1850);
    K3.cast(g, c, BOOK.x, BOOK.z, 440 * BOOK.s, 300 * BOOK.s, 0.7 * lt);
    K3.cast(g, c, BR.x, BR.z, 340, 260 * sm(t, T.project, T.project + 0.8), 0.7 * lt);
    K3.cast(g, c, SCOPE.x, SCOPE.z, 300 * SCOPE.s, 420 * SCOPE.s, 0.6 * lt);
    K3.pool(g, c, BOOK.x, BOOK.z, 300, 0.7 * bookL * fa);
    K3.pool(g, c, BR.x, BR.z, 300, 0.6 * sm(t, T.project + 0.4, T.project + 0.9) * fa);
    K3.pool(g, c, SCOPE.x, SCOPE.z, 300, 0.6 * scopeL * fa);
  }
  // the star the telescope is aimed at (far, in the back layer)
  if (P === 'B' && at(g, c, STARW.z, P)) {
    const tw = 0.55 + 0.45 * Math.sin(t * 2.1), a = (0.35 + 0.65 * starL) * fa * (1 - sm(t, FLY0 - 0.05, FLY0 + 0.25));
    if (a > 0.003 && t > 49.0) O.lighter(g, () => { D.glowDot(g, STARW.x, STARW.y, 120 + 260 * starL, (0.25 + 0.35 * starL) * a); O.star4(g, STARW.x, STARW.y, 26 + 30 * starL + 4 * tw, `rgba(240,246,255,${a})`); });
  }
  if (on(P, SCOPE.z) && at(g, c, SCOPE.z, P)) rise(g, sm(t, 49.5, 50.0), 500, () => O.telescope(g, SCOPE.x, 0, SCOPE.s, SCOPE.ang, 0.9 * hz(SCOPE.z) * lt, scopeL * fa));
  if (on(P, BR.z) && at(g, c, BR.z, P)) {
    BRICKS.forEach((b) => {
      if (t < b.at - 0.3) return;
      const u = sm(t, b.at - 0.3, b.at + 0.05);
      O.brick(g, BR.x + b.dx - (1 - u) * 260, b.dy - (1 - u) * 340, 104, 80, 0.9 * hz(BR.z) * lt, sm(t, b.at, b.at + 0.4) * fa, u);
    });
  }
  if (on(P, BOOK.z) && at(g, c, BOOK.z, P)) rise(g, sm(t, 49.6, 50.1), 300, () => O.book(g, BOOK.x, 0, BOOK.s, 0.9 * lt, bookL * fa, turn));
  if (P !== 'F') return;
  // the knot of saved energy, and the streams it sends
  if (knotA > 0.003 && at(g, c, KNOT.z, P)) {
    const br = 1 + 0.12 * Math.sin(t * 5) + 0.25 * pulse(t, T.matters, 0.3);
    O.lighter(g, () => { D.glowDot(g, KNOT.x, KNOT.y, 170 * br, 0.5 * knotA); D.glowDot(g, KNOT.x, KNOT.y, 46 * br, 0.9 * knotA, '230,238,255'); });
    O.star4(g, KNOT.x, KNOT.y, 22 * br, `rgba(244,248,255,${0.9 * knotA})`);
  }
  const K0 = [KNOT.x, KNOT.y, KNOT.z];
  const sA = (a0: number, a1: number) => sm(t, a0, a1) * (1 - sm(t, T.want + 0.6, T.want + 1.6)) * fa;
  ribbon(g, c, qpts(K0, [BOOK.x + 10, -230 * BOOK.s - 60, BOOK.z], 120, sm(t, T.skill - 0.1, T.skill + 0.3)), sA(T.skill - 0.15, T.skill));
  ribbon(g, c, qpts(K0, [BR.x, -200, BR.z], 140, sm(t, T.project - 0.1, T.project + 0.3)), sA(T.project - 0.15, T.project));
  const lens = (() => { const ca = Math.cos(SCOPE.ang), sa = Math.sin(SCOPE.ang); return [SCOPE.x + SCOPE.s * 232 * ca, -SCOPE.s * (330 + 14) + SCOPE.s * 232 * sa, SCOPE.z]; })();
  const eye = (() => { const ca = Math.cos(SCOPE.ang), sa = Math.sin(SCOPE.ang); return [SCOPE.x - SCOPE.s * 200 * ca, -SCOPE.s * (330 + 14) - SCOPE.s * 200 * sa, SCOPE.z]; })();
  ribbon(g, c, qpts(K0, eye, 100, sm(t, T.thing10 - 0.1, T.thing10 + 0.35)), sA(T.thing10 - 0.15, T.thing10));
  // the telescope finds the star: a fine beam from the lens
  const bk = sm(t, T.thing10 + 0.6, T.want), ba = bk * (1 - sm(t, FLY0 - 0.2, FLY0 + 0.2)) * fa;
  if (ba > 0.003) ribbon(g, c, Array.from({length: 2}, (_, i) => (i ? [mix(lens[0], STARW.x, bk), mix(lens[1], STARW.y, bk), mix(lens[2], STARW.z, bk)] : lens)), 0.6 * ba, 8, 1.6);
};

/* ---------------------------------------------------------------- the floor line (the stage lip) */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, XJ + 900, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.03, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.97, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, XJ + 1800, 2.4);
  g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- the far layer: out-of-focus windows of a distant city that
 * keeps switching its lights (everyone re-deciding); after "default" they calm, after "less to decide" they hold still */
const BLD = Array.from({length: 22}, (_, i) => {
  const h = (k: number) => hsh(i * 4.17 + k * 1.37 + 0.9);
  return {x: -1700 + ((XJ + 3400) * (i + 0.2 + 0.6 * h(1))) / 22, z: 2300 + 1100 * h(2), w: 260 + 240 * h(3), h: 560 + 620 * h(4), cols: 3 + Math.floor(h(5) * 3), rows: 6 + Math.floor(h(6) * 6), seed: i};
});
const winOn = (t: number, b: number, k: number) => {
  const calm = sm(t, T.default, T.decide9 + 0.3), base = hsh(b * 13.1 + k * 3.3) > 0.55;
  const rate = mix(0.55, 0.02, calm);
  const ph = Math.floor((t * rate + hsh(b * 7.7 + k * 1.9)) % 1e4);
  const flick2 = hsh(ph * 1.7 + b * 3.1 + k * 0.7) > 0.5;
  return calm >= 1 ? base : (hsh(b + k * 2.3) < 0.4 ? flick2 : base);
};
const farLayer = (g: G, c: Cam, t: number) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  BLD.forEach((b) => {
    const q = proj(c, b.x, -b.h / 2, b.z); if (q.x < -300 || q.x > 1380) return;
    if (!pl(g, c, b.z)) return;
    const lum = fa * 0.85;
    K3.glassPanel(g, b.x, -b.h, b.w, b.h, 0.5 * lum, 0);
    const cw = b.w / b.cols, rh = (b.h - 60) / b.rows;
    for (let r = 0; r < b.rows; r++) for (let k = 0; k < b.cols; k++) {
      const onK = winOn(t, b.seed, r * 7 + k);
      const x = b.x - b.w / 2 + cw * (k + 0.5), y = -b.h + 40 + rh * (r + 0.5);
      g.fillStyle = onK ? (hsh(b.seed + r + k * 5) > 0.7 ? `rgba(141,181,255,${0.36 * lum})` : `rgba(217,227,242,${0.28 * lum})`) : `rgba(42,52,72,${0.32 * lum})`;
      g.fillRect(x - cw * 0.28, y - rh * 0.3, cw * 0.56, rh * 0.6);
    }
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the moon and to the telescope */
const dofB = (t: number) => 1 - 0.55 * env(t, T.so5 - 0.2, 28.3, 0.4) - 0.75 * env(t, T.thing10 - 0.3, AT, 0.6);

/* ---------------------------------------------------------------- render one instant of the world */
const drawPass = (g: G, t: number, c: Cam, P: 'B' | 'F') => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') K3.motes(g, c, t, -1200, XJ + 1200, 0.8 * fa, 3);
  else floor(g, c, t);
  sceneA(g, c, t, P); sceneB(g, c, t, P); sceneC(g, c, t, P); sceneD(g, c, t, P); sceneF(g, c, t, P); sceneG(g, c, t, P); sceneH(g, c, t, P); sceneI(g, c, t, P); sceneJ(g, c, t, P);
  scr(g);
  if (P === 'F') K3.bokeh(g, c, t, -1300, XJ + 1300, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneA(g, c, t, 'R'); sceneB(g, c, t, 'R'); sceneC(g, c, t, 'R'); sceneD(g, c, t, 'R'); sceneF(g, c, t, 'R'); sceneG(g, c, t, 'R'); sceneH(g, c, t, 'R'); sceneI(g, c, t, 'R'); sceneJ(g, c, t, 'R');
  scr(g);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, c, -900, XJ + 900, 1 - sm(t, AT - 0.3, AT + 0.9));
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
const line = (l: number, a: number, words: string[]) => ({w: words, at: words.map((_, i) => ws(l, a + i))});
const CAPS: Cap[] = [
  {lines: [{w: ['Over', '300', 'times.'], at: [T.over, T.three, T.times]}], accent: ['300'], out: T.picked - 0.3, y: 300, Z: 96},
  {lines: [line(5, 1, ['Let', 'evening', 'you', 'decide.'])], accent: ['evening'], out: T.clothes - 0.35, y: 300, Z: 86},
  {lines: [line(8, 6, ['More', 'than', 'twice', 'a', 'week?']), line(8, 11, ['It', 'gets', 'a', 'default.'])], accent: ['default.'], out: T.the9 - 0.25, y: 290, Z: 80},
  {lines: [line(9, 11, ['Less', 'to', 'decide.'])], accent: ['Less'], out: T.then - 0.1, y: 300, Z: 92},
  {lines: [line(11, 0, ['Design', 'your', 'routine', 'once.']), line(11, 4, ['Stop', 'negotiating']), line(11, 6, ['with', 'it', 'every', 'day.'])], accent: ['once.'], out: AT - 0.35, y: 250, Z: 72, split: 1},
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
/** the light: writes each line word by word, and at the end leaves the star the telescope found, for the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), STARW.x, STARW.y, STARW.z);
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 - 160, cy = Math.min(s.y, STAR.y) - 220;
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

export const Ordinary: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="od" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

