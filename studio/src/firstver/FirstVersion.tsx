/* THE FIRST VERSION IS SUPPOSED TO BE BAD (The Invisible Skill You're Missing). Cryothum-style standard with layered
 * depth: solid lit objects on one glossy stage, banner stars, one continuous camera with real motion blur, five short
 * lines written by the light. An idea as a light bulb that lights up, then gathers dust and a cobweb while eight months
 * of daylight sweep past. An empty gallery frame behind a velvet rope: "properly good, first time". A pegboard of tools
 * looked at and never taken down, a tutorial that loops, a logo drawn, wiped and drawn again; the idea shut in a drawer
 * with its light leaking out. Then the truth: a sheet folds into a paper plane that stalls and crashes. A lopsided pot on
 * the wheel, a tally counter at two (the second click is your own cursor), a video with one heart. A balance scale: the
 * messy version one outweighs the perfect plan, which weighs nothing. A blueprint unrolls, a glowing arrow of progress
 * rises off it and falls flat, a compass that can't settle. The idea comes out of the drawer into the light, a week
 * passes, people arrive: some get confused, most show what they want. A chisel strikes empty air over an empty plinth
 * until there is clay to carve. Version one crashes, gets fixed, flies further; by version ten it glides. A fresh sheet,
 * the next plane flies higher than all of them, and its light goes to the crown. Far behind: drafts drifting. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from './draw7';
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
export const FIRSTVER_SECONDS = AT + SHUT.end;
export const T = {
  that: ws(0, 0), idea: ws(0, 1), app: ws(0, 5), its: ws(0, 6), sitting: ws(0, 8), eight: ws(0, 11), months: ws(0, 12),
  because: ws(1, 0), good1: ws(1, 6), like: ws(1, 7), properly: ws(1, 8), good2: ws(1, 9), first1: ws(1, 10), time: ws(1, 11),
  so: ws(2, 0), research: ws(2, 2), tools: ws(2, 4), watch: ws(2, 5), another: ws(2, 6), tutorial: ws(2, 7), redo: ws(2, 8), logo: ws(2, 10), again: ws(2, 11),
  and3: ws(3, 0), never: ws(3, 2), leaves: ws(3, 3), laptop: ws(3, 5),
  heres: ws(4, 0), truth: ws(4, 2), the4: ws(4, 3), first4: ws(4, 4), version4: ws(4, 5), almost: ws(4, 7), anything4: ws(4, 8), is4: ws(4, 9), bad: ws(4, 10),
  first5a: ws(5, 0), product: ws(5, 1), clunky: ws(5, 2), first5b: ws(5, 3), offer: ws(5, 4), two: ws(5, 5), clicks: ws(5, 6), one5: ws(5, 7), you5: ws(5, 9), first5c: ws(5, 10), video: ws(5, 11), mum: ws(5, 13), likes: ws(5, 14),
  and6: ws(6, 0), honestly: ws(6, 1), id: ws(6, 2), messy: ws(6, 5), over: ws(6, 8), perfect: ws(6, 10), plan6: ws(6, 11), day: ws(6, 13),
  planning: ws(7, 0), feels: ws(7, 1), progress: ws(7, 3), but7: ws(7, 4), plan7: ws(7, 6), cant7: ws(7, 7), anything7: ws(7, 10),
  put: ws(8, 0), real: ws(8, 2), out8: ws(8, 4), within: ws(8, 6), week: ws(8, 8), know: ws(8, 10), confusing: ws(8, 12), what8: ws(8, 14), people: ws(8, 15), want: ws(8, 17),
  you9: ws(9, 0), improve: ws(9, 2), something9: ws(9, 3), that9: ws(9, 4), doesnt: ws(9, 5), exist: ws(9, 6),
  v1: ws(10, 0), gives: ws(10, 2), fix: ws(10, 6), v2: ws(10, 7), better10: ws(10, 9), by: ws(10, 10), ten: ws(10, 12), you10: ws(10, 13), doing: ws(10, 18),
  make: ws(11, 0), first11: ws(11, 2), version11: ws(11, 3), let: ws(11, 4), next: ws(11, 6), better: ws(11, 9),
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
const XB = 1700, XC = 3200, XD = 4600, XF = 7800, XG = 9300, XH = 10800, XI = 12300, XJ = 13500, XEND = 15400;
const KEYS: [number, number, number, number, number][] = [
  [0, -100, -330, -760, 0], [3.9, -110, -345, -700, 0], [6.1, 130, -600, -900, 0], [9.1, 160, -620, -860, 0],
  [10.0, 1400, -430, -780, 0], [11.4, 1720, -390, -800, 0], [12.85, 2060, -420, -860, 0], [14.35, 2110, -420, -830, 0],
  [15.05, 3215, -420, -870, 0], [16.9, 3230, -390, -810, 0],
  [17.75, 4560, -440, -900, 0], [19.2, 4580, -450, -900, 0], [21.9, 4680, -390, -860, 0],
  [22.55, 5590, -420, -790, 0], [23.6, 5610, -420, -770, 0], [24.4, 6090, -390, -770, 0], [26.4, 6110, -390, -760, 0], [27.0, 6390, -410, -800, 0], [28.8, 6410, -410, -790, 0],
  [29.6, XF, -480, -960, 0], [34.0, XF + 10, -470, -880, 0],
  [34.7, XG, -560, -780, 0], [38.4, XG + 10, -550, -730, 0],
  [38.95, XH - 180, -430, -860, 0], [39.8, XH + 60, -480, -960, 0], [43.4, XH + 90, -500, -900, 0],
  [44.15, XI, -600, -900, 0], [48.1, XI + 10, -580, -850, 0],
  [48.9, XJ + 150, -470, -920, 0], [50.6, XJ + 180, -460, -900, 0], [51.4, XJ + 280, -480, -1000, 0], [52.6, XJ + 450, -520, -1300, 0], [54.0, XJ + 650, -600, -1750, 0], [55.9, XJ + 670, -640, -1800, 0],
  [57.2, XJ + 660, -660, -1760, 0], [59.7, XJ + 750, -760, -1700, 0], [AT + 6.5, XJ + 750, -900, -1900, 0],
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

/* ---------------------------------------------------------------- A: the idea gathers dust; the empty frame waits (x = 0) */
const BULB = {x: -120, z: -150, s: 1.5};
const FRM = {x: 220, y: -1060, z: 750, w: 480, h: 580};
const STN = [{x: 20, z: 330}, {x: 460, z: 330}];
const bulbGlowA = (t: number) => 1.25 * flick(t, T.idea - 0.08) * (1 - 0.78 * sm(t, T.its, T.months + 0.3)) * (1 - 0.5 * sm(t, T.good1, T.properly));
const sceneA = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > 10.3) return;
  const lt = flick(t, 0.05);
  const gl = bulbGlowA(t), dust = 0.92 * sm(t, T.its - 0.1, T.months + 0.4);
  const fl = flick(t, T.good1 - 0.12), stn = sm(t, T.properly - 0.25, T.properly + 0.2);
  if (P === 'B') {
    spot(g, c, t, BULB.x, BULB.z + 60, 360, lt * (0.75 + 0.25 * gl), 11, -1700);
    K3.pool(g, c, BULB.x, BULB.z + 40, 420, 0.5 * gl, '170,200,255');
    K3.cast(g, c, BULB.x, BULB.z, 120 * BULB.s, 290 * BULB.s, 0.8 * lt);
    // eight months of daylight sweep across the floor behind it
    for (let k = 0; k < 8; k++) {
      const u = (t - (T.its + 0.02 + 0.215 * k)) / 0.5; if (u <= 0 || u >= 1) continue;
      K3.pool(g, c, mix(-760, 560, u), 420, 300, 0.32 * Math.sin(Math.PI * u), '205,218,240');
    }
    spot(g, c, t, FRM.x, FRM.z - 200, 420, fl * (1 + 0.25 * pulse(t, T.good2, 0.3)), 12, -1900);
    STN.forEach((s) => K3.cast(g, c, s.x, s.z, 80, 230 * stn, 0.5 * stn));
  }
  if (on(P, FRM.z) && at(g, c, FRM.z, P) && P !== 'R') alpha(g, sm(t, 4.4, 5.2), () => V.frame(g, FRM.x, FRM.y, FRM.w, FRM.h, 0.92 * hz(FRM.z) * (0.45 + 0.55 * fl), 0.6 * fl + 0.6 * pulse(t, T.good2 + 0.05, 0.35)));
  if (P === 'F' && at(g, c, FRM.z, P) && t > T.first1 - 0.1) { // the empty plaque catches the light: first time
    const gk = pulse(t, T.time + 0.05, 0.25);
    if (gk > 0.01) V.lighter(g, () => D.glowDot(g, FRM.x, FRM.y + FRM.h + 41, 110, 0.5 * gk, '220,232,255'));
  }
  // the velvet rope: it keeps the idea out
  STN.forEach((s) => { if (on(P, s.z) && at(g, c, s.z, P)) rise(g, stn, 280, () => V.stanchion(g, s.x, 0, 0.9 * hz(s.z))); });
  if (on(P, STN[0].z) && at(g, c, STN[0].z, P) && stn > 0.4) alpha(g, sm(t, T.properly, T.properly + 0.35), () => V.rope(g, STN[0].x, STN[1].x, -222, 70 + spring(t, T.properly + 0.1, 30, 8, 3), 0.95));
  if (on(P, BULB.z) && at(g, c, BULB.z, P)) {
    V.bulb(g, BULB.x, 0, BULB.s, 0.95 * lt, P === 'R' ? gl * 0.5 : gl, dust, t);
    if (P !== 'R') V.cobweb(g, BULB.x + 92, -505, 200, sm(t, T.its - 0.2, T.months + 0.25), 0.95, Math.sin(t * 1.3));
  }
  // dust settling through the light
  if (P === 'F' && at(g, c, BULB.z, P) && t > T.its - 0.3 && t < 9.5) {
    const a = sm(t, T.its - 0.3, T.its + 0.3) * (1 - sm(t, 8.6, 9.4));
    for (let i = 0; i < 16; i++) {
      const f = ((t - T.its) * (0.16 + 0.1 * hsh(i * 3.1)) + hsh(i * 7.7)) % 1;
      const x = BULB.x - 230 + 460 * hsh(i * 1.9) + 18 * Math.sin(t * 1.4 + i), y = -720 + 700 * f;
      g.fillStyle = D.col(D.K.line, 1, 0.5 * a * Math.sin(Math.PI * f)); g.beginPath(); g.arc(x, y, 2.2 + 1.6 * hsh(i * 4.4), 0, D.TAU); g.fill();
    }
  }
};

/* ---------------------------------------------------------------- B: research the tools, another tutorial, redo the logo (x = 1700) */
const PEG = {x: XB - 350, z: 600, w: 700, h: 460};
const SCR = {x: XB + 60, z: 250, w: 440, h: 290};
const EAS = {x: XB + 400, z: -150, s: 0.95};
const TOOL_T = Array.from({length: 6}, (_, i) => T.research - 0.12 + 0.105 * i);
const sceneB = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 8.9 || t > 15.4) return;
  const lt = flick(t, 9.55);
  const lit = TOOL_T.map((ti) => pulse(t, ti + 0.12, 0.2) * 1.0 + 0.25 * sm(t, ti, ti + 0.1) * (1 - sm(t, T.tools + 0.2, T.tools + 0.6)));
  const sOn = flick(t, T.watch - 0.4);
  const loopP = Math.max(0, t - T.watch), period = 0.52;
  const prog = t < T.watch ? 0 : t < T.redo - 0.1 ? (loopP / period) % 1 : 0.35;
  const loop = t < T.watch ? 0 : t < T.redo ? pulse((loopP % period) / period, 0.02, 0.12) + pulse((loopP % period) / period, 1, 0.12) : 0;
  const eOn = flick(t, T.redo - 0.45);
  const again = t >= T.again;
  const draw = again ? sm(t, T.again, T.again + 0.55) : sm(t, T.redo - 0.05, T.logo + 0.12);
  const wipe = again ? 0 : sm(t, T.logo + 0.16, T.again - 0.06);
  const ex = !again && t > T.logo + 0.1 && t < T.again ? wipe : -1;
  if (P === 'B') {
    spot(g, c, t, PEG.x, PEG.z - 100, 480, lt, 21, -1900);
    spot(g, c, t, SCR.x, SCR.z, 340, sOn, 22, -1700);
    spot(g, c, t, EAS.x, EAS.z, 320, eOn, 23, -1700);
    K3.cast(g, c, PEG.x, PEG.z, PEG.w, PEG.h + 160, 0.6 * lt);
    K3.cast(g, c, SCR.x, SCR.z, SCR.w, SCR.h + 70, 0.7 * sOn);
    K3.cast(g, c, EAS.x, EAS.z, 300 * EAS.s, 640 * EAS.s, 0.75 * eOn);
    if (sOn > 0) K3.pool(g, c, SCR.x, SCR.z - 60, 300, 0.25 * sOn, '141,181,255');
  }
  if (on(P, PEG.z) && at(g, c, PEG.z, P)) rise(g, sm(t, 9.5, 10.0), 700, () => V.pegboard(g, PEG.x, 0, PEG.w, PEG.h, 0.85 * hz(PEG.z) * lt, lit));
  if (on(P, SCR.z) && at(g, c, SCR.z, P)) rise(g, sm(t, T.watch - 0.5, T.watch - 0.1), 420, () => V.screen(g, SCR.x, 0, SCR.w, SCR.h, (0.92 - 0.25 * sm(t, T.redo, T.redo + 0.4)) * hz(SCR.z) * sOn + 0.05, prog, loop));
  if (on(P, EAS.z) && at(g, c, EAS.z, P)) rise(g, sm(t, T.redo - 0.5, T.redo - 0.1), 700, () => V.easel(g, EAS.x, 0, EAS.s, 0.92 * eOn + 0.04, draw, wipe, ex));
};

/* ---------------------------------------------------------------- C: shut in a drawer, the light leaking out (x = 3200) */
const DESK1 = {x: XC, z: 0, w: 640};
const DTOP = -330;
const DX1 = DESK1.x + DESK1.w * 0.12;
const LAND1 = T.and3 + 0.12;
/** the bulb inside an open drawer: it sinks out of sight as the drawer shuts */
const drawerBulb = (g: G, dx: number, o: number, gl: number, lum: number) => {
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5 + DTOP + 40); g.clip();
  V.bulb(g, dx, DTOP + 40 + (1 - o) * 175, 0.6, lum, gl, 0.2);
  g.restore();
};
const sceneC = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 13.9 || t > 18.0) return;
  const lt = flick(t, 14.55);
  const open = sm(t, 14.35, 14.75) * (1 - sm(t, T.never - 0.02, T.never + 0.3));
  const shut = sm(t, T.never + 0.2, T.never + 0.32);
  const leak = shut * (1 - 0.6 * sm(t, T.laptop, T.laptop + 0.7)) + 0.6 * pulse(t, T.never + 0.32, 0.1);
  const gl = 1.1 * sm(t, LAND1 - 0.05, LAND1 + 0.05);
  if (P === 'B') {
    spot(g, c, t, DESK1.x, DESK1.z, 520, lt * (1 - 0.4 * shut), 31, -1750);
    K3.cast(g, c, DESK1.x, DESK1.z, DESK1.w, 330, 0.8 * lt);
    if (t < LAND1) K3.floatShadow(g, c, DX1, mix(-1000, DTOP, drop(t, T.and3 - 0.22, 0.34)), DESK1.z, 120, 0.6);
    K3.pool(g, c, DX1, DESK1.z - 40, 320, 0.3 * leak + 0.3 * gl * (1 - shut), '141,181,255');
  }
  if (on(P, DESK1.z) && at(g, c, DESK1.z, P)) {
    rise(g, sm(t, 14.0, 14.45), 420, () => V.desk(g, DESK1.x, 0, DESK1.w, 0.95 * lt, open, P === 'R' ? 0 : leak, t > LAND1 ? () => drawerBulb(g, DX1, open, gl, 0.95) : undefined));
    // the idea drops in
    if (t > T.and3 - 0.4 && t < LAND1 + 0.02) {
      const k = drop(t, T.and3 - 0.22, 0.34);
      alpha(g, sm(t, T.and3 - 0.4, T.and3 - 0.25), () => V.bulb(g, DX1, mix(-1100, DTOP + 40, k), 0.6, 0.95, 0.9, 0.2));
    }
  }
};

/* ---------------------------------------------------------------- D: the truth: a paper plane that stalls and crashes (x = 4600) */
const PS = 1.3;
const PK: [number, number, number, number][] = [ // t, x, y, ang
  [0, XD - 180, -430, -0.06], [T.first4 - 0.05, XD - 180, -430, -0.06], [T.first4 + 0.45, XD - 40, -590, -0.32], [T.almost - 0.05, XD + 90, -640, 0.02],
  [T.anything4 + 0.05, XD + 170, -560, 0.55], [T.is4 + 0.05, XD + 200, -470, 0.25], [T.bad - 0.12, XD + 270, -60, 1.05], [T.bad + 0.02, XD + 285, -34, 0.12], [40, XD + 290, -34, 0.1],
];
const PKT = PK.map((k) => k[0]);
const PX = monotone(PKT, PK.map((k) => k[1])), PY = monotone(PKT, PK.map((k) => k[2])), PA = monotone(PKT, PK.map((k) => k[3]));
const sceneD = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 16.6 || t > 23.0) return;
  const lt = flick(t, 17.3);
  const fold = sm(t, T.heres - 0.05, T.truth + 0.45);
  const bob = t < T.first4 ? Math.sin(t * 3.1) * 10 * sm(t, 17.4, 17.9) : 0;
  const x = PX(t), y = PY(t) + bob, ang = PA(t) + (t > T.almost && t < T.bad - 0.1 ? 0.12 * Math.sin((t - T.almost) * 14) : 0);
  const crash = sm(t, T.bad - 0.04, T.bad + 0.2), hit = pulse(t, T.bad, 0.12);
  if (P === 'B') {
    spot(g, c, t, XD - 120, 0, 380, lt * (1 - 0.5 * sm(t, T.first4, T.first4 + 0.6)), 41, -1700);
    spot(g, c, t, XD + 285, 0, 300, flick(t, T.bad - 0.02) * 0.9, 42, -1700);
    K3.floatShadow(g, c, x, y, 0, 220 * PS, 0.75 * lt);
    if (hit > 0.01) K3.pool(g, c, XD + 285, 0, 360, 0.5 * hit, '190,210,250');
  }
  if (on(P, 0) && at(g, c, 0, P)) {
    const glow = 0.8 * (1 - fold) * sm(t, 17.3, 17.6) + 0.35 * env(t, T.first4 - 0.2, T.almost, 0.2);
    // a flat sheet first: drawn face-on while it folds
    alpha(g, sm(t, 17.2, 17.5), () => V.plane(g, x, y, PS, ang - (1 - fold) * 0.0, 0.95 * lt, fold, crash * 0.85, 7, glow));
  }
  // dust puff where it lands
  if (P === 'F' && t > T.bad - 0.02 && t < T.bad + 1.0 && at(g, c, 0, P)) {
    const u = (t - T.bad) / 1.0;
    for (let i = 0; i < 9; i++) {
      const a = (i / 8) * Math.PI, r = 30 + 160 * Math.sqrt(Math.max(0, u));
      g.fillStyle = D.col(D.K.line, 1, 0.3 * (1 - u)); g.beginPath(); g.arc(XD + 285 + Math.cos(a) * r * (i % 2 ? 1 : -1), -8 - Math.sin(a) * r * 0.3, 4 + 3 * hsh(i), 0, D.TAU); g.fill();
    }
  }
};

/* ---------------------------------------------------------------- E: first product, first offer, first video (x = 5600-6500) */
const WHL = {x: 5560, z: -100, s: 1.0};
const TAL = {x: 6120, z: 240, s: 1.35};
const PLY = {x: 6480, z: 450, w: 520, h: 420};
const plungerTip = () => ({x: TAL.x + 81 * TAL.s, y: -262 * TAL.s});
const cursorAt = (t: number) => {
  const tip = plungerTip(), u = sm(t, T.offer - 0.1, T.clicks - 0.14);
  const x = mix(TAL.x + 460, tip.x + 4, u), y = mix(-760, tip.y - 6, u) - 90 * Math.sin(Math.PI * u);
  const pr = pulse(t, T.clicks, 0.06);
  return {x, y: y + 14 * pr, press: pr + 0.6 * pulse(t, T.you5 + 0.05, 0.14), a: sm(t, T.offer - 0.15, T.offer + 0.1)};
};
const sceneE = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 21.5 || t > 30.2) return;
  const lW = flick(t, 22.0), lT = flick(t, T.first5b - 0.25), lP = flick(t, T.first5c - 0.3);
  const thrown = sm(t, T.first5a - 0.05, T.product + 0.3);
  const lop = mix(0.14, 0.9, sm(t, T.clunky - 0.08, T.clunky + 0.2));
  const wob = spring(t, T.clunky, 1.2, 10, 2.6) + (t > T.clunky ? 0.15 * Math.sin(t * 3) * sm(t, T.clunky, T.clunky + 0.5) : 0);
  const spin = 9 * t - 6 * Math.max(0, t - T.clunky) * sm(t, T.clunky, T.clunky + 1.2);
  const n = sm(t, T.two - 0.02, T.two + 0.12) + sm(t, T.clicks - 0.02, T.clicks + 0.12);
  const press = Math.max(pulse(t, T.two, 0.06), pulse(t, T.clicks, 0.06));
  const likes = sm(t, T.likes - 0.03, T.likes + 0.08);
  if (P === 'B') {
    spot(g, c, t, WHL.x, WHL.z, 340, lW, 51, -1650);
    spot(g, c, t, TAL.x + 30, TAL.z, 300, lT, 52, -1650);
    spot(g, c, t, PLY.x, PLY.z, 360, lP, 53, -1700);
    K3.cast(g, c, WHL.x, WHL.z, 320, 200 + 250 * thrown, 0.75 * lW);
    K3.cast(g, c, TAL.x, TAL.z, 220 * TAL.s, 260 * TAL.s, 0.7 * lT);
    K3.cast(g, c, PLY.x, PLY.z, PLY.w, PLY.h, 0.65 * lP);
    if (likes > 0) K3.pool(g, c, PLY.x, PLY.z - 40, 280, 0.35 * likes * (1 - 0.5 * sm(t, T.likes + 0.4, T.likes + 1.2)), '141,181,255');
  }
  if (on(P, WHL.z) && at(g, c, WHL.z, P)) rise(g, sm(t, 21.7, 22.15), 360, () => {
    V.wheel(g, WHL.x, 0, WHL.s, 0.92 * lW, spin);
    grow(g, WHL.x, V.WHEEL_TOP * WHL.s, thrown, () => V.pot(g, WHL.x, V.WHEEL_TOP * WHL.s + 4, WHL.s, 0.95 * lW, lop, wob, 3.3, 0));
  });
  if (on(P, TAL.z) && at(g, c, TAL.z, P)) {
    rise(g, sm(t, T.first5b - 0.35, T.first5b + 0.05), 420, () => V.tally(g, TAL.x, 0, TAL.s, 0.92 * hz(TAL.z) * lT, n, press));
    if (P !== 'R') { const cu = cursorAt(t); if (cu.a > 0.003) alpha(g, cu.a, () => V.cursor(g, cu.x, cu.y + spring(t, T.you5, -10, 16, 6), 1.25, 0.98, cu.press)); }
  }
  if (on(P, PLY.z) && at(g, c, PLY.z, P)) {
    rise(g, sm(t, T.first5c - 0.4, T.first5c), 480, () => V.player(g, PLY.x, 0, PLY.w, PLY.h, 0.9 * hz(PLY.z) * lP, likes));
    // one heart floats up: your mum
    if (P !== 'R' && t > T.likes && t < T.likes + 1.3) {
      const u = (t - T.likes) / 1.3;
      alpha(g, Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - u), () => D.heart(g, PLY.x - 40 + 14 * Math.sin(u * 7), -44 - 210 * u, 17 + 12 * u, D.col(D.K.b3, 1)));
    }
  }
};

/* ---------------------------------------------------------------- F: messy version one outweighs the perfect plan (x = 7800) */
const SC = {x: XF, z: 100, s: 1.1};
const tiltAt = (t: number) => -0.24 * sm(t, T.messy + 0.05, T.messy + 0.45) + spring(t, T.messy + 0.1, -0.07, 7, 3) + spring(t, T.plan6 + 0.12, 0.025, 10, 4);
const sceneF = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 28.6 || t > 35.0) return;
  const lt = flick(t, 29.25);
  const tilt = tiltAt(t), pans = V.scalePans(SC.x, 0, SC.s, tilt);
  const mk = drop(t, T.messy - 0.24, 0.32), rk = drop(t, T.perfect - 0.12, 0.3);
  const glowM = sm(t, T.over, T.over + 0.4) * (0.6 + 0.4 * pulse(t, T.day + 0.1, 0.3));
  if (P === 'B') {
    spot(g, c, t, SC.x, SC.z, 520, lt, 61, -1850);
    K3.cast(g, c, SC.x, SC.z, 500 * SC.s, 560 * SC.s, 0.75 * lt);
    if (glowM > 0.01) K3.pool(g, c, pans[0][0], SC.z - 30, 260, 0.4 * glowM, '141,181,255');
  }
  if (!on(P, SC.z) || !at(g, c, SC.z, P)) return;
  rise(g, sm(t, 29.2, 29.7), 700, () => V.scale(g, SC.x, 0, SC.s, tilt, 0.94 * lt));
  // version one, crumpled, lands on the left pan
  if (t > T.messy - 0.3) {
    const py = pans[0][1] - 14 * SC.s - 34;
    V.plane(g, pans[0][0], mix(-1300, py, mk) + spring(t, T.messy + 0.08, -10, 18, 8), 1.0, 0.08, 0.96 * lt, 1, 0.75, 11, glowM);
    if (P === 'F') D.pill(g, pans[0][0], py - 120, 'v1', sm(t, T.messy + 0.2, T.messy + 0.5) * (1 - sm(t, 34.0, 34.5)), 0.9 + 0.1 * pop(t, T.messy + 0.2), 34, true);
  }
  // the perfect plan lands on the right: the scale barely notices
  if (t > T.perfect - 0.2) V.roll(g, pans[1][0], mix(-1300, pans[1][1] - 12 * SC.s, rk), 300, 32, 0.95 * lt);
};

/* ---------------------------------------------------------------- G: the blueprint unrolls; progress that's only drawn (x = 9300) */
const BP = {x0: XG - 330, x1: XG + 330, z0: -20, z1: 1050};
const bpEdge = (t: number) => mix(BP.z0, BP.z1, sm(t, T.planning - 0.05, T.progress - 0.1));
const ARROW: number[][] = [[XG - 260, 0, 30], [XG - 160, 0, 200], [XG - 40, -70, 380], [XG + 70, -200, 560], [XG + 170, -380, 730], [XG + 250, -560, 880]];
const CMP = {x: XG + 170, z: 120, r: 150};
const sceneG = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 33.6 || t > 39.4) return;
  const lt = flick(t, 34.2);
  const zb = bpEdge(t);
  const fall = drop(t, T.planning - 0.42, 0.34);
  const grow0 = sm(t, T.feels - 0.1, T.progress + 0.35), flat = sm(t, T.but7 - 0.05, T.but7 + 0.55);
  const spin = t < T.but7 ? 0.3 * Math.sin(t * 2.2) : 0.3 * Math.sin(T.but7 * 2.2) + 14 * sm(t, T.but7, T.anything7 + 0.6) + 1.2 * Math.sin(t * 5.3) * sm(t, T.but7, T.but7 + 0.4);
  if (P === 'B') {
    spot(g, c, t, XG, 380, 560, lt, 71, -1850);
    K3.cast(g, c, CMP.x, CMP.z, CMP.r * 2, 60, 0.6 * sm(t, T.plan7 - 0.4, T.plan7));
  }
  if (P === 'F') {
    // the sheet, flat on the floor, drawn in screen space
    if (zb > BP.z0 + 2) {
      scr(g);
      const q = [[BP.x0, BP.z0], [BP.x1, BP.z0], [BP.x1, zb], [BP.x0, zb]].map(([x, z]) => proj(c, x, 0, z));
      const g0 = proj(c, XG, 0, BP.z0), g1 = proj(c, XG, 0, zb), gm = proj(c, XG, 0, Math.min(zb, BP.z0 + 240));
      // a dark navy sheet that fades in from the near edge (nothing bright reaches the bottom of the frame)
      const fm = clamp((gm.y - g0.y) / Math.min(-1, g1.y - g0.y), 0, 0.98);
      const lg = g.createLinearGradient(0, g0.y, 0, g1.y);
      lg.addColorStop(0, D.col(D.K.deep, lt, 0, 0.25)); lg.addColorStop(fm, D.col(D.K.deep, lt, 0.9, 0.25)); lg.addColorStop(1, D.col(D.K.deep, 0.85 * lt, 0.9, 0.2));
      g.fillStyle = lg; g.beginPath(); q.forEach((s, i) => (i ? g.lineTo(s.x, s.y) : g.moveTo(s.x, s.y))); g.closePath(); g.fill();
      g.save(); g.clip(); const gr = g.createLinearGradient(0, g0.y, 0, g1.y); gr.addColorStop(0, 'rgba(141,181,255,0)'); gr.addColorStop(fm, `rgba(141,181,255,${0.11 * lt})`); gr.addColorStop(1, `rgba(141,181,255,${0.09 * lt})`); g.strokeStyle = gr; g.lineWidth = 1.4;
      for (let x = BP.x0 + 80; x < BP.x1; x += 80) { const a = proj(c, x, 0, BP.z0), b = proj(c, x, 0, zb); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      for (let z = BP.z0 + 90; z < zb; z += 90) { const a = proj(c, BP.x0, 0, z), b = proj(c, BP.x1, 0, z); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      g.restore();
      // only the far edge and the sides get a fine rim, fading out towards the camera
      const rim = g.createLinearGradient(0, g0.y, 0, g1.y); rim.addColorStop(0, 'rgba(217,227,242,0)'); rim.addColorStop(fm, `rgba(217,227,242,${0.22 * lt})`); rim.addColorStop(1, `rgba(217,227,242,${0.26 * lt})`);
      g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.moveTo(q[1].x, q[1].y); g.lineTo(q[2].x, q[2].y); g.lineTo(q[3].x, q[3].y); g.lineTo(q[0].x, q[0].y); g.stroke();
    }
    // the roll: drops, then rolls away as it unrolls
    if (t > T.planning - 0.45 && at(g, c, zb, P)) V.roll(g, XG, mix(-760, 0, fall), 680, 40, 0.75 * lt);
  }
  // the arrow of progress rises off the paper, then falls flat: it was only ever drawn
  if (P === 'F' && grow0 > 0.003) {
    const pts = ARROW.map((q) => [q[0], q[1] * (1 - flat), q[2]]);
    const n = Math.max(2, Math.ceil(pts.length * grow0));
    const cut = pts.slice(0, n);
    const a = 1 - 0.6 * flat;
    ribbon(g, c, cut, a, 22, 5);
    const e = cut[cut.length - 1], e0 = cut[cut.length - 2];
    const s1 = proj(c, e[0], e[1], e[2]), s0 = proj(c, e0[0], e0[1], e0[2]);
    const ang = Math.atan2(s1.y - s0.y, s1.x - s0.x), L = 46 * s1.S;
    scr(g); V.lighter(g, () => {
      g.fillStyle = `rgba(214,228,255,${0.85 * a})`; g.beginPath(); g.moveTo(s1.x + Math.cos(ang) * L, s1.y + Math.sin(ang) * L);
      g.lineTo(s1.x + Math.cos(ang + 2.4) * L, s1.y + Math.sin(ang + 2.4) * L); g.lineTo(s1.x + Math.cos(ang - 2.4) * L, s1.y + Math.sin(ang - 2.4) * L); g.closePath(); g.fill();
    });
    // milestone dots along it
    cut.forEach((q, i) => { if (i === 0 || i === cut.length - 1) return; const s = proj(c, q[0], q[1], q[2]); V.lighter(g, () => D.glowDot(g, s.x, s.y, 30 * s.S, 0.8 * a, '214,228,255')); });
  }
  if (on(P, CMP.z) && at(g, c, CMP.z, P)) rise(g, sm(t, T.plan7 - 0.4, T.plan7 - 0.05), 200, () => V.compass(g, CMP.x, 0, CMP.r, 0.62 * lt, -1.2 + spin));
};

/* ---------------------------------------------------------------- H: out of the drawer, into the light; a week of people (x = 10800) */
const DESK2 = {x: XH - 120, z: 60, w: 460};
const DX2 = DESK2.x + DESK2.w * 0.12;
const OUT = {x: XH + 200, z: 220, s: 1.4};
const BC = {x: OUT.x, y: -205 * OUT.s, z: OUT.z};
const outBulb = (t: number) => {
  const u = sm(t, T.real - 0.05, T.out8 + 0.25);
  const a = [DX2, DTOP + 40 - 175 * 0.6, DESK2.z], b = [mix(DX2, OUT.x, 0.5), -760, mix(DESK2.z, OUT.z, 0.5)], c2 = [OUT.x, 0, OUT.z];
  const q = bez(a, b, c2, u);
  return {x: q[0], y: q[1], z: q[2], s: mix(0.6, OUT.s, u), u};
};
const WEEK = Array.from({length: 7}, (_, i) => { const a = Math.PI * (0.92 - 0.84 * (i / 6)); return {x: OUT.x + 360 * Math.cos(a), z: OUT.z - 210 * Math.sin(a) + 20, at: T.within - 0.05 + ((T.week + 0.3 - T.within) * i) / 6}; });
const NMOTE = 34;
const MOTES = Array.from({length: NMOTE}, (_, i) => {
  const h = (k: number) => hsh(i * 6.13 + k * 2.37 + 0.71);
  const side = i % 2 ? 1 : -1;
  const hov = Math.PI * (0.1 + 0.8 * h(4));
  return {sx: OUT.x + side * (500 + 600 * h(1)), sy: -180 - 760 * h(2), sz: OUT.z + 200 + 1200 * h(3), confused: i % 3 === 0, hx: OUT.x + Math.cos(hov) * (260 + 160 * h(5)) * (h(6) > 0.5 ? 1 : -1), hy: -150 - 520 * h(7), hz: OUT.z + 160 * (h(8) - 0.3), d: 0.45 * h(9)};
});
const moteAt = (t: number, m: typeof MOTES[0], i: number) => {
  const a0 = sm(t, T.know - 0.35 + m.d, T.know + m.d);
  if (a0 <= 0.003) return null;
  const u = sm(t, T.know - 0.35 + m.d, T.confusing + 0.25 + m.d * 0.5);
  let x = mix(m.sx, m.hx, u), y = mix(m.sy, m.hy, u), z = mix(m.sz, m.hz, u);
  x += 10 * Math.sin(t * 2.3 + i); y += 8 * Math.cos(t * 2.9 + i * 1.7);
  let a = a0, hot = 0;
  if (m.confused) {
    const st = sm(t, T.confusing - 0.05, T.confusing + 0.6), go = sm(t, T.what8 - 0.5, T.want + 0.3);
    x += st * 16 * Math.sin(t * 19 + i); y += st * 10 * Math.cos(t * 23 + i);
    x = mix(x, m.sx, go * 0.6); y = mix(y, m.sy, go * 0.6); z = mix(z, m.sz, go * 0.6);
    a *= (1 - 0.55 * st) * (1 - go);
  } else {
    const v = sm(t, T.what8 - 0.1 + m.d * 0.6, T.want + 0.1 + m.d * 0.4);
    const tgt = [BC.x + 70 + 20 * Math.sin(i), BC.y + 40 * Math.cos(i * 1.3), BC.z - 40];
    x = mix(x, tgt[0], v); y = mix(y, tgt[1], v); z = mix(z, tgt[2], v);
    hot = v; a *= 1 - 0.85 * sm(v, 0.85, 1);
  }
  return {x, y, z, a, hot};
};
const sceneH = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 37.9 || t > 44.4) return;
  const lt = flick(t, 38.5);
  const open = sm(t, T.put - 0.35, T.put + 0.05);
  const ob = outBulb(t);
  const landed = sm(t, T.out8 + 0.2, T.out8 + 0.3);
  const fed = sm(t, T.what8, T.want + 0.5);
  const gl = 0.9 + 0.4 * fed + 0.3 * pulse(t, T.out8 + 0.25, 0.15);
  if (P === 'B') {
    spot(g, c, t, DESK2.x, DESK2.z, 420, lt * (1 - 0.5 * landed), 81, -1700);
    spot(g, c, t, OUT.x, OUT.z, 460, flick(t, T.out8 + 0.22) * (1 + 0.2 * fed), 82, -1900);
    K3.cast(g, c, DESK2.x, DESK2.z, DESK2.w, 330, 0.7 * lt);
    K3.floatShadow(g, c, ob.x, ob.y, ob.z, 140 * ob.s, 0.6 * (1 - landed) * sm(t, T.real, T.real + 0.2));
    if (landed > 0) { K3.cast(g, c, OUT.x, OUT.z, 120 * OUT.s, 290 * OUT.s, 0.7 * landed); K3.pool(g, c, OUT.x, OUT.z, 420, (0.35 + 0.35 * fed) * landed, '170,200,255'); }
    WEEK.forEach((w) => { const k = sm(t, w.at, w.at + 0.12); if (k > 0) K3.pool(g, c, w.x, w.z, 80, 0.6 * k * (1 - 0.4 * fed), '205,220,250'); });
  }
  if (on(P, DESK2.z) && at(g, c, DESK2.z, P)) rise(g, sm(t, 38.1, 38.55), 420, () => V.desk(g, DESK2.x, 0, DESK2.w, 0.92 * lt, open, 0, t < T.real ? () => drawerBulb(g, DX2, open, 0.6 + 0.4 * open, 0.95) : undefined));
  if (t >= T.real && on(P, ob.z) && at(g, c, ob.z, P)) V.bulb(g, ob.x, ob.y, ob.s, 0.97, P === 'R' ? gl * 0.5 : gl, 0.2 * (1 - ob.u));
  // a week: seven small lights on the floor, one by one
  if (P === 'F') WEEK.forEach((w) => {
    const k = sm(t, w.at, w.at + 0.12); if (k <= 0.003 || !at(g, c, w.z, P)) return;
    g.fillStyle = D.col(D.K.card, 1, 0.85 * k * (1 - 0.4 * fed)); g.beginPath(); g.ellipse(w.x, -2, 22, 7, 0, 0, D.TAU); g.fill();
    V.lighter(g, () => D.glowDot(g, w.x, -4, 60, 0.4 * k * (1 - 0.4 * fed)));
  });
  // people arrive: some get confused and drift off; most show what they want
  if (P === 'F') {
    scr(g);
    MOTES.forEach((m, i) => {
      const s = moteAt(t, m, i); if (!s || s.a <= 0.003) return;
      const q = proj(c, s.x, s.y, s.z);
      const cGrey = m.confused && t > T.confusing;
      V.lighter(g, () => {
        D.glowDot(g, q.x, q.y, (34 + 20 * s.hot) * q.S, (cGrey ? 0.25 : 0.5) * s.a, cGrey ? '138,150,173' : '141,181,255');
        D.glowDot(g, q.x, q.y, 9 * q.S, 0.95 * s.a, cGrey ? '160,170,190' : '230,238,255');
      });
    });
  }
};

/* ---------------------------------------------------------------- I: a chisel can't carve air; then there is clay (x = 12300) */
const PL = {x: XI, z: 100, w: 240, h: 360};
const PTOP = -PL.h;
const AIR = [T.improve, T.something9, T.that9 + 0.05];
const CARVE = [48.0 - 0.25, 48.0 + 0.05, 48.0 + 0.35].map((x) => x - 0.0);
const CLAY_AT = T.exist + 0.28;
const strikeK = (t: number, ts: number[]) => Math.max(0, ...ts.map((s) => (t < s - 0.18 ? 0 : t < s ? sm(t, s - 0.18, s) : 1 - sm(t, s, s + 0.22))));
const sceneI = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 43.2 || t > 49.4) return;
  const lt = flick(t, 43.85);
  const tools = sm(t, 44.0, 44.35);
  const clayK = drop(t, CLAY_AT - 0.3, 0.3);
  const carving = t > CLAY_AT + 0.1;
  const sk = carving ? strikeK(t, CARVE) : strikeK(t, AIR);
  const puzzled = env(t, T.doesnt - 0.05, CLAY_AT - 0.1, 0.2);
  const tipX = PL.x - 30 + (carving ? -40 : 0), tipY = (carving ? PTOP - 150 : PTOP - 80) + sk * (carving ? 34 : 50) + 10 * Math.sin(t * 2.2) * (1 - sk);
  const cang = 0.28 + (carving ? 0.2 : 0) + 0.18 * puzzled * Math.sin((t - T.doesnt) * 7);
  const top = {x: tipX + 230 * Math.sin(cang), y: tipY - 230 * Math.cos(cang)};
  const carve = carving ? 0.25 * CARVE.filter((s) => t > s).length + 0.05 : 0;
  if (P === 'B') {
    spot(g, c, t, PL.x, PL.z, 360, lt, 91, -1800);
    K3.cast(g, c, PL.x, PL.z, PL.w + 40, PL.h + (t > CLAY_AT ? 190 : 0), 0.75 * lt);
    K3.floatShadow(g, c, tipX + 60, tipY - 100, PL.z, 200, 0.4 * tools);
    if (t > CLAY_AT - 0.05) K3.pool(g, c, PL.x, PL.z, 300, 0.45 * pulse(t, CLAY_AT, 0.14), '200,214,240');
  }
  if (!on(P, PL.z) || !at(g, c, PL.z, P)) return;
  rise(g, sm(t, 43.7, 44.15), 420, () => V.plinth(g, PL.x, 0, PL.w, PL.h, 0.94 * lt));
  if (t > CLAY_AT - 0.35) V.clay(g, PL.x, mix(-1300, PTOP, clayK) + spring(t, CLAY_AT, -6, 20, 9), 170, 190, 0.7 * lt, carve);
  if (tools > 0.003 && P !== 'R') alpha(g, tools, () => {
    V.chisel(g, tipX, tipY, cang, 1.0, 0.96);
    const ma = -Math.PI / 2 + 0.75 * (1 - sk), hx = top.x + (1 - sk) * 110, hy = top.y - 66 - (1 - sk) * 150;
    V.mallet(g, hx, hy, ma, 0.95, 0.96);
  });
  if (P === 'F') {
    // a whiff of air where it struck nothing
    AIR.forEach((s) => {
      const u = (t - s) / 0.4; if (u <= 0 || u >= 1 || carving) return;
      g.strokeStyle = D.col(D.K.line, 1, 0.55 * (1 - u)); g.lineWidth = 3; g.lineCap = 'round';
      for (const k of [-1, 1]) { g.beginPath(); g.arc(tipX + k * (30 + 60 * u), tipY + 10, 26 + 30 * u, k > 0 ? -0.6 : Math.PI - 0.9, k > 0 ? 0.9 : Math.PI + 0.6); g.stroke(); }
      g.lineCap = 'butt';
    });
    // chips off the clay
    CARVE.forEach((s, j) => {
      const u = (t - s) / 0.7; if (!carving || u <= 0 || u >= 1) return;
      for (let i = 0; i < 6; i++) {
        const vx = (hsh(j * 9 + i) - 0.7) * 520, vy = -260 - 260 * hsh(j * 5 + i * 3);
        const x = tipX + vx * u, y = tipY + vy * u + 900 * u * u;
        if (y > -4) continue;
        g.fillStyle = D.col(D.K.mid, 0.95, 1 - u); g.save(); g.translate(x, y); g.rotate(u * 9 + i); g.fillRect(-6, -4, 12, 8); g.restore();
      }
    });
  }
};

/* ---------------------------------------------------------------- J: version one, fixed, version two... version ten (x = 13500) */
const L0 = {x: XJ, y: -420};
type Fl = {t0: number; d: number; peak: number; dur: number; z: number; crash: number};
const FLS: Fl[] = [
  {t0: T.v1 + 0.05, d: 290, peak: 60, dur: 0.82, z: 0, crash: 0.38},
  {t0: T.v2 - 0.02, d: 430, peak: 170, dur: 1.0, z: 0, crash: 0},
  ...Array.from({length: 7}, (_, k) => ({t0: T.by - 0.05 + 0.2 * k, d: 530 + 100 * k, peak: 190 + 34 * k, dur: 0.95 + 0.07 * k, z: [120, -80, 220, -40, 160, -110, 60][k], crash: 0})),
  {t0: T.you10 - 0.08, d: 1300, peak: 520, dur: 1.8, z: 0, crash: 0},
];
const LAND_Y = -30 * 1.2;
const flPos = (f: Fl, u: number) => { const e = 1 - Math.pow(1 - u, 1.5); return [L0.x + f.d * e, mix(L0.y, LAND_Y, Math.pow(u, 1.4)) - f.peak * 4 * u * (1 - u)]; };
const flState = (f: Fl, t: number) => {
  const u = clamp((t - f.t0) / f.dur), [x, y] = flPos(f, u);
  if (u >= 1) return {x, y: LAND_Y, ang: f.crash ? 0.2 : 0.05, u};
  const [x2, y2] = flPos(f, Math.min(1, u + 0.02));
  return {x, y, ang: t < f.t0 ? -0.08 : Math.atan2(y2 - y, x2 - x + 1e-6) * 0.85, u};
};
/** v1 is one plane: crash, lifted back and fixed, relaunched as v2 */
const v1State = (t: number) => {
  const a = flState(FLS[0], t), land = FLS[0].t0 + FLS[0].dur;
  if (t < T.gives) return {...a, crumple: a.u >= 1 ? FLS[0].crash : 0};
  if (t < FLS[1].t0) {
    const u = sm(t, T.gives, T.fix - 0.08);
    const q = bez([a.x, LAND_Y, 0], [mix(a.x, L0.x, 0.5), -620, 0], [L0.x, L0.y, 0], u);
    return {x: q[0], y: q[1] + (u >= 1 ? Math.sin(t * 3) * 6 : 0), ang: mix(0.2, -0.08, u), u: 0, crumple: FLS[0].crash * (1 - sm(t, T.fix - 0.08, T.fix + 0.12))};
  }
  void land;
  return {...flState(FLS[1], t), crumple: 0};
};
const sceneJ = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 47.6) return;
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  const lt = flick(t, 48.2) * fa;
  if (P === 'B') {
    spot(g, c, t, L0.x + 120, 0, 420, lt, 101, -1800);
    spot(g, c, t, L0.x + 700, 300, 900, flick(t, T.by - 0.2) * 0.5 * fa, 102, -2200);
  }
  // landing marks: each attempt lands further and leaves a light on the floor
  const marks: {x: number; z: number; a: number; k: number}[] = [];
  FLS.forEach((f, i) => {
    if (i === 0) return;
    const land = f.t0 + f.dur; if (t < land) return;
    marks.push({x: L0.x + f.d, z: f.z, a: sm(t, land, land + 0.2) * fa, k: i});
  });
  if (P === 'B') marks.forEach((m) => K3.pool(g, c, m.x, m.z, 120 + 12 * m.k, (0.2 + 0.05 * m.k) * m.a, '141,181,255'));
  const drawPlane = (x: number, y: number, z: number, ang: number, crumple: number, foldK: number, glow: number, seed: number, rest = 0) => {
    if (!on(P, z) || !at(g, c, z, P)) return;
    V.plane(g, x, y, 1.2, ang, (0.96 - 0.26 * rest) * fa, foldK, crumple, seed, glow);
  };
  // v1 / v2
  if (t > FLS[0].t0 - 0.4) {
    const s = v1State(t), fk = sm(t, FLS[0].t0 - 0.4, FLS[0].t0 - 0.12);
    if (P === 'B') K3.floatShadow(g, c, s.x, s.y, 0, 230, 0.6 * fa);
    drawPlane(s.x, s.y, 0, s.ang, s.crumple, fk, 0.5 * pulse(t, T.fix + 0.05, 0.2) + 0.2 * env(t, FLS[1].t0, FLS[1].t0 + FLS[1].dur, 0.2), 21);
    if (P === 'F' && at(g, c, 0, P)) {
      const gl = pulse(t, T.fix + 0.05, 0.16);
      if (gl > 0.01) V.lighter(g, () => { D.glowDot(g, s.x, s.y, 140, 0.45 * gl, '220,232,255'); D.glowDot(g, s.x + 30, s.y - 10, 30, 0.9 * gl, '240,246,255'); });
      const la = FLS[0].t0 + FLS[0].dur;
      D.pill(g, L0.x + FLS[0].d, -150, 'v1', env(t, la + 0.05, T.fix, 0.2) * fa, 1, 40, false);
      const l2 = FLS[1].t0 + FLS[1].dur;
      D.pill(g, L0.x + FLS[1].d, -160, 'v2', env(t, l2 + 0.05, T.by + 0.5, 0.2) * fa, 1, 44, true);
    }
  }
  // v3 .. v10
  FLS.slice(2).forEach((f, j) => {
    if (t < f.t0 - 0.3) return;
    const s = flState(f, t), fk = sm(t, f.t0 - 0.3, f.t0 - 0.06), last = j === FLS.length - 3;
    if (P === 'B') K3.floatShadow(g, c, s.x, s.y, f.z, 230, 0.5 * fa);
    drawPlane(s.x, s.y, f.z, s.ang, 0, fk, last ? 0.6 * env(t, f.t0, f.t0 + f.dur + 0.6, 0.3) : 0, 31 + j, sm(t, f.t0 + f.dur, f.t0 + f.dur + 0.5));
    if (last && P === 'F' && at(g, c, f.z, P)) D.pill(g, L0.x + f.d, -190, 'v10', env(t, f.t0 + f.dur, T.let, 0.25) * fa, 1, 62, true);
  });
};

/* ---------------------------------------------------------------- K: a fresh sheet; the next one flies higher (x = 14000) */
const KP0 = [XJ + 520, -640, -400], KP1 = [XJ + 950, -780, -150], KP2 = [XJ + 1180, -1360, 300];
const kPlane = (t: number) => {
  const u = sm(t, T.let - 0.05, T.better + 0.35), q = bez(KP0, KP1, KP2, u);
  const drift = Math.max(0, t - T.better - 0.35);
  const qa = bez(KP0, KP1, KP2, Math.min(1, u + 0.02));
  const ang = u > 0 && u < 1 ? Math.atan2(qa[1] - q[1], qa[0] - q[0] + 1e-6) * 0.8 : u >= 1 ? -0.55 : -0.06;
  return {x: q[0] + drift * 120, y: q[1] - drift * 110 + (u <= 0 ? Math.sin(t * 2.6) * 10 : 0), z: q[2] + drift * 80, ang};
};
const sceneK = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 56.0) return;
  const fa = 1 - sm(t, FLY0 - 0.1, FLY0 + 0.35);
  if (fa <= 0.003) return;
  const fold = sm(t, T.make - 0.1, T.version11 + 0.15), k = kPlane(t);
  const glow = (0.7 * (1 - fold) + 0.3 + 0.6 * sm(t, T.next, T.better + 0.2)) * sm(t, 56.0, 56.4);
  if (P === 'B') K3.floatShadow(g, c, k.x, k.y, k.z, 260, 0.5 * fa * (1 - sm(t, T.let, T.let + 0.8)));
  if (on(P, k.z) && at(g, c, k.z, P)) alpha(g, sm(t, 56.0, 56.35) * fa, () => V.plane(g, k.x, k.y, 1.4, k.ang, 1.0, fold, 0, 51, P === 'R' ? glow * 0.4 : glow));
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
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 1 - 0.6 * env(t, 4.9, 9.3, 0.4) - 0.45 * env(t, 26.7, 28.9, 0.3) - 0.7 * env(t, 51.2, AT, 0.6);

/* ---------------------------------------------------------------- render one instant of the world */
const SCENES = [sceneA, sceneB, sceneC, sceneD, sceneE, sceneF, sceneG, sceneH, sceneI, sceneJ, sceneK];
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
const line = (l: number, a: number, words: string[]) => ({w: words, at: words.map((_, i) => ws(l, a + i))});
const CAPS: Cap[] = [
  {lines: [line(0, 11, ['Eight', 'months.'])], accent: ['months.'], out: T.like - 0.15, y: 300, Z: 110},
  {lines: [{w: ['The', 'first', 'version'], at: [T.the4, T.first4, T.version4]}, {w: ['is', 'bad.'], at: [T.is4, T.bad]}], accent: ['bad.'], out: T.first5a - 0.2, y: 280, Z: 96},
  {lines: [line(7, 5, ['A', 'plan', "can't", 'tell']), line(7, 9, ['you', 'anything.'])], accent: ['anything.'], out: T.put - 0.25, y: 280, Z: 92},
  {lines: [line(9, 0, ['You', "can't", 'improve']), line(9, 3, ['something', 'that']), line(9, 5, ["doesn't", 'exist.'])], accent: ['exist.'], out: T.v1 - 0.45, y: 260, Z: 84},
  {lines: [line(11, 0, ['Make', 'the', 'first', 'version.']), line(11, 4, ['Let', 'the', 'next', 'one']), line(11, 8, ['be', 'better.'])], accent: ['better.'], out: AT - 0.35, y: 250, Z: 72, split: 1},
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
    const k = kPlane(FLY0), s = proj(cam(FLY0), k.x + 60, k.y - 10, k.z);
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

export const FirstVersion: React.FC<{audio?: string}> = ({audio}) => {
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
