/* MULTITASKING IS A TERRIBLE FLEX (Focus OS), Cryothum-style standard: solid lit objects on one floor line, banner
 * stars, one continuous camera with real motion blur, five short lines written by the light, nothing else in words.
 * A laptop opens and its tabs multiply to twelve; three chats, an email and a half-finished jigsaw arrive around it.
 * The camera is dragged from the chat to a ringing bell and back to the tab, whose page goes blank. By six the light
 * has dimmed, the lid sags, and the light's own path scribbles over everything. An empty DONE tray. Attention as a
 * ball of light that leaves a piece of itself behind at every switch. Ten tubes, every one half full. A two-minute
 * reply that feels good. Then the light, tethered to everything, held still: pick the jigsaw, the other tethers snap,
 * the phone slides off into the dark, a kitchen timer, the missing pieces fly in, and the DONE tray finally holds
 * something. The light rises out of the finished jigsaw into the crown and the system powers down. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as E from './draw5';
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
export const MULTITASK_SECONDS = AT + SHUT.end;
export const T = {
  right: ws(0, 0), twelve: ws(0, 5), open0: ws(0, 7),
  three: ws(1, 0), chats: ws(1, 1), email: ws(1, 3), half: ws(1, 6), monday: ws(1, 11),
  you2: ws(2, 0), answer: ws(2, 1), message: ws(2, 3), check: ws(2, 4), notification: ws(2, 6), jump: ws(2, 7), tab: ws(2, 11), and2: ws(2, 12), forget: ws(2, 13), it2: ws(2, 17),
  by: ws(3, 0), oclock: ws(3, 2), youre: ws(3, 3), exhausted: ws(3, 4), you3: ws(3, 5), busy: ws(3, 7), day3: ws(3, 9),
  so4: ws(4, 0), what: ws(4, 1), finish4: ws(4, 5),
  heres: ws(5, 0), hearing: ws(5, 5), every: ws(5, 6), switch5: ws(5, 9), part: ws(5, 10), last: ws(5, 17), thing5: ws(5, 18),
  so6: ws(6, 0), spend: ws(6, 2), doing: ws(6, 5), ten: ws(6, 6), halfway: ws(6, 8), and6: ws(6, 9), nothing: ws(6, 10), way: ws(6, 13),
  and7: ws(7, 0), i7: ws(7, 2), too: ws(7, 5), replying: ws(7, 6), two: ws(7, 8), minutes: ws(7, 9), feels: ws(7, 10), good: ws(7, 11), it7: ws(7, 12), important: ws(7, 14),
  but8: ws(8, 0), needed: ws(8, 2), everywhere: ws(8, 3), making: ws(8, 9), progress: ws(8, 10), nowhere: ws(8, 11),
  pick: ws(9, 0), thing9: ws(9, 2), close: ws(9, 3), tabs9: ws(9, 6), phone: ws(9, 7), room: ws(9, 10), one9: ws(9, 11), hour: ws(9, 12),
  nobody: ws(10, 0), claps: ws(10, 1), but10: ws(10, 2), end10: ws(10, 5), somethings: ws(10, 8), finished: ws(10, 10),
  stop: ws(11, 0), handle: ws(11, 6), start: ws(11, 7), finish11: ws(11, 12),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const env = (t: number, a: number, b: number, e = 0.12) => sm(t, a, a + e) * (1 - sm(t, b - e, b));
const pulse = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
const spring = (t: number, at: number, amp: number, f = 9, d = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * d) * Math.sin((t - at) * f));

/* ---------------------------------------------------------------- camera: one continuous move (monotone cubic keys + organic float) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const XA = 0, XB = 1500, XC = 2900, XD = 4300, XE = 5700, XF = 7200;
const KEYS: [number, number, number, number, number][] = [
  [0, 0, -420, -820, 0], [2.7, 0, -450, -900, 0], [3.5, 25, -520, -1080, 0], [6.7, 30, -530, -1060, 0],
  [7.7, 15, -580, -1050, 0], [8.9, 45, -620, -1050, 0.003], [10.3, 30, -470, -1000, 0], [12.4, 30, -460, -1000, 0],
  [14.6, 30, -500, -1090, 0], [16.75, 30, -540, -1150, 0],
  [17.45, XB, -380, -900, 0], [19.6, XB, -360, -820, 0],
  [20.45, XC, -520, -1080, 0], [25.05, XC, -540, -1000, 0],
  [25.95, XD, -380, -1150, 0], [28.95, XD, -400, -1080, 0],
  [29.95, XE + 20, -390, -800, 0], [35.1, XE + 30, -370, -760, 0],
  [36.1, XF, -480, -1300, 0], [41.4, XF, -470, -1250, 0], [42.7, XF - 50, -460, -1200, 0], [46.1, XF + 50, -460, -1250, 0],
  [47.7, XF - 190, -280, -860, 0], [51.3, XF - 190, -160, -680, 0], [53.0, XF - 330, -480, -1000, 0], [56.6, XF - 330, -540, -1080, 0],
  [AT + 6.5, XF - 330, -700, -1380, 0],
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
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on: number) => (t < on ? 0 : t < on + 0.05 ? 1 : t < on + 0.1 ? 0.3 : sm(t, on + 0.1, on + 0.25));
/** something rising out of the floor: clip to above y = 0 and draw it lowered by (1 - k) * h */
const rise = (g: G, k: number, h: number, fn: () => void) => {
  if (k <= 0.003) return;
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5); g.clip(); g.translate(0, (1 - k) * h); fn(); g.restore();
};

const pop = (t: number, at: number, d = 0.42) => p(t, at, at + d, back);
const scaled = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };

/* ---------------------------------------------------------------- A: the laptop and everything around it (x = 0) */
const NT = 12;
const tabT = (i: number) => T.right + 0.5 + (T.twelve - T.right - 0.5) * (i / (NT - 1)) ** 0.8;
const moodA = (t: number) => 1 - 0.38 * sm(t, T.by - 0.1, T.oclock + 0.3);
const B1 = {x: -320, y: -590, w: 220, h: 88}, B2 = {x: -280, y: -730, w: 190, h: 80}, B3 = {x: -340, y: -860, w: 170, h: 74};
const ENV = {x: 320, y: -700, w: 160}, BELL = {x: 330, y: -990}, PZ = {x: 395, s: 0.5}, REP = {x: -20, y: -470, w: 210, h: 82};
const FILLED = [0, 1, 4, 5, 8, 9], MISSING = [2, 3, 6, 7, 10, 11];
const PIECES0: E.Piece[] = Array.from({length: 12}, (_, i) => ({k: FILLED.includes(i) ? 1 : 0, dx: 0, dy: 0, rot: 0}));
const droop = (t: number) => sm(t, T.youre - 0.1, T.exhausted + 0.5);
const bellAng = (t: number) => (t < T.check - 0.05 ? 0 : 0.5 * Math.exp(-(t - T.check) * 1.5) * Math.sin((t - T.check) * 11));
const SCRIB = [[0, -200], [B1.x, B1.y], [ENV.x, ENV.y], [B3.x, B3.y], [0, -250], [BELL.x, BELL.y + 70], [B2.x, B2.y], [PZ.x, -130], [REP.x, REP.y], [ENV.x, ENV.y + 20],
  [0, -170], [B1.x + 20, B1.y], [BELL.x, BELL.y + 80], [PZ.x, -110], [B3.x, B3.y + 10], [-20, -230], [ENV.x - 10, ENV.y]];
/** Catmull-Rom samples through SCRIB: the light's path is one smooth, continuous stroke */
const SPL: number[][] = (() => {
  const P = SCRIB.map(([x, y]) => [30 + (x - 30) * 0.78, -470 + (y + 470) * 0.78]), out: number[][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c2 = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const u = k / 24, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (-a[j] + c2[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c2[j] - d[j]) * u2 + (-a[j] + 3 * b[j] - 3 * c2[j] + d[j]) * u3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
})();
const sceneA = (g: G, c: Cam, t: number, R: boolean) => {
  if (t > 18.4) return;
  const mood = moodA(t), dr = droop(t);
  if (!R) {
    spotW(g, c, t, XA, -1600, 0, XA, 0, 0, 330, flick(t, 0.05) * mood, 31);
    spotW(g, c, t, PZ.x, -1500, 0, PZ.x, 0, 0, 130, flick(t, T.half - 0.12) * mood, 32);
  }
  if (!pl(g, c, 0, R)) return;
  const lid = 0.04 + 0.96 * sm(t, 0.1, 0.95) * (1 - 0.42 * sm(t, T.youre - 0.05, T.exhausted + 0.45));
  const tabs = Array.from({length: NT}, (_, i) => p(t, tabT(i), tabT(i) + 0.2, back));
  const active = t < T.jump + 0.25 ? Math.max(0, tabs.filter((v) => v > 0.5).length - 1) : 4;
  const flash = tabs.map((_, i) => (i === 4 ? pulse(t, T.tab, 0.25) : 0));
  const content = 1 - sm(t, T.forget, T.it2 - 0.2);
  if (!R) D.floorShadow(g, XA, 0, 300, 0.8);
  E.laptop(g, XA, 0, 0.88, lid, mood, {tabs, active, content, cursor: sm(t, T.forget + 0.4, T.it2) * (1 - sm(t, T.by, T.youre)), flash}, t);
  rise(g, sm(t, T.half - 0.12, T.half + 0.4), 360, () => E.puzzle(g, PZ.x, 0, PZ.s, mood * (1 - 0.2 * dr), PIECES0, 0));
  if (R) return;
  const bl = mood * (1 - 0.25 * dr), dy = 46 * dr;
  const typing = t < T.answer + 0.1 ? 1 : 0;
  scaled(g, B1.x, B1.y + dy, pop(t, T.three - 0.08), () => E.bubble(g, B1.x, B1.y + dy, B1.w, B1.h, bl * (1 + 0.15 * pulse(t, T.answer, 0.2)), 1, 0, typing, t));
  scaled(g, B2.x, B2.y + dy, pop(t, T.three + 0.08), () => E.bubble(g, B2.x, B2.y + dy, B2.w, B2.h, bl, 1, 0, 0, t));
  scaled(g, B3.x, B3.y + dy, pop(t, T.chats - 0.02), () => E.bubble(g, B3.x, B3.y + dy, B3.w, B3.h, bl, 1, 0, 0, t, 0, 1));
  scaled(g, REP.x, REP.y + dy, pop(t, T.answer + 0.12), () => E.bubble(g, REP.x, REP.y + dy, REP.w, REP.h, bl, -1, 1, 0, t, sm(t, T.message + 0.1, T.message + 0.3)));
  scaled(g, ENV.x, ENV.y + dy, pop(t, T.email - 0.1), () => E.envelope(g, ENV.x, ENV.y + dy, ENV.w, bl, pop(t, T.email + 0.15, 0.3)));
  // the bell drops in and rings
  if (t > T.check - 0.4) {
    const by = BELL.y - 420 * (1 - sm(t, T.check - 0.4, T.check - 0.02)) + dy;
    alpha(g, sm(t, T.check - 0.4, T.check - 0.2), () => E.bell(g, BELL.x, by, 0.9, bl, bellAng(t), pop(t, T.notification, 0.3)));
  }
  D.pill(g, PZ.x, -235, 'MONDAY', env(t, T.monday - 0.1, T.you2 + 0.3, 0.2), 0.9 + 0.1 * pop(t, T.monday - 0.1), 26);
  D.pill(g, XA, -585, '18:00', env(t, T.by + 0.05, T.you3 - 0.1, 0.25), 1, 30, true);
  // busy all day: the light's own path, scribbled over everything
  const sk = sm(t, T.busy - 0.45, T.day3 + 0.25), sa = 1 - sm(t, T.day3 + 0.1, T.day3 + 0.5);
  if (sk > 0.003 && sa > 0.003) {
    const N = SCRIB.length, nPts = Math.max(2, Math.floor(SPL.length * sk));
    g.beginPath(); g.moveTo(SPL[0][0], SPL[0][1]);
    for (let i = 1; i < nPts; i++) g.lineTo(SPL[i][0], SPL[i][1]);
    void N;
    const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(57,125,255,${0.24 * sa})`; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = `rgba(210,226,255,${0.68 * sa})`; g.lineWidth = 3; g.stroke(); g.lineCap = 'butt';
    g.globalCompositeOperation = o;
  }
};

/* ---------------------------------------------------------------- B: the DONE tray, empty (x = 1500) */
const sceneB = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 16.6 || t > 21.4) return;
  if (!R) spotW(g, c, t, XB, -1500, 0, XB, 0, 0, 240, flick(t, 17.0), 41);
  if (!pl(g, c, 0, R)) return;
  rise(g, sm(t, 16.9, 17.4), 160, () => E.tray(g, XB, 0, 380, 1));
  if (R) return;
  for (let i = 0; i < 18; i++) {
    const u = (hsh(i * 3.3) + t * 0.035 * (0.5 + hsh(i))) % 1;
    const x = XB + (hsh(i * 7.1) - 0.5) * 360 * (0.35 + 0.65 * u), y = -30 - u * 760;
    D.glowDot(g, x, y, 5 + 5 * hsh(i * 1.7), 0.55 * Math.sin(Math.PI * u) * flick(t, 17.0), '210,226,255');
  }
};

/* ---------------------------------------------------------------- C: attention leaves a piece of itself at every switch (x = 2900) */
const CARDS: {k: E.Kind; x: number; y: number}[] = [
  {k: 'tab', x: XC - 330, y: -470}, {k: 'chat', x: XC - 110, y: -610}, {k: 'mail', x: XC + 110, y: -610}, {k: 'bell', x: XC + 330, y: -470},
];
const ORB_C = {x: XC, y: -230};
const HOPS = [0, 1, 2, 3, 1].map((to, i) => ({at: T.every - 0.05 + i * 0.44, to}));
const OPOS = [ORB_C, ...HOPS.map((h) => ({x: CARDS[h.to].x, y: CARDS[h.to].y + 8}))];
const ORAD = [70, 70, 56, 45, 36, 29];
const orbC = (t: number) => {
  let i = -1; while (i + 1 < HOPS.length && t >= HOPS[i + 1].at) i++;
  if (i < 0) return {x: ORB_C.x, y: ORB_C.y, r: ORAD[0]};
  const u = sm(t, HOPS[i].at, HOPS[i].at + 0.32), a = OPOS[i], b = OPOS[i + 1];
  return {x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - 110 * Math.sin(Math.PI * u), r: mix(ORAD[i], ORAD[i + 1], sm(u, 0, 0.35))};
};
const sceneC = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 19.4 || t > 26.3) return;
  if (!R) spotW(g, c, t, XC, -1700, 0, XC, 0, 0, 470, flick(t, 20.0) * (1 - 0.3 * sm(t, T.part, T.thing5)), 42);
  if (!pl(g, c, 0, R) || R) return;
  const o = orbC(t), oa = sm(t, T.heres + 0.2, T.heres + 0.7);
  CARDS.forEach((cd, i) => {
    const near = Math.max(0, 1 - Math.hypot(o.x - cd.x, o.y - cd.y) / 120);
    scaled(g, cd.x, cd.y, pop(t, T.heres - 0.15 + i * 0.1, 0.5), () => E.card(g, cd.x, cd.y, 1.08, cd.k, 0.95, near));
  });
  // the pieces left behind
  HOPS.forEach((h, i) => {
    if (i === 0 || t < h.at) return;
    const from = OPOS[i], k = sm(t, h.at, h.at + 0.2);
    E.orb(g, from.x - 52, from.y + 40, 15 * k, 0.9 * (0.75 + 0.25 * Math.sin(t * 5 + i)), t);
  });
  E.orb(g, o.x, o.y, o.r * (0.3 + 0.7 * oa), oa, t);
};

/* ---------------------------------------------------------------- D: ten tubes, every one half full (x = 4300) */
const NTB = 10, FULL_Y = -282;
const sceneD = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 24.9 || t > 30.8) return;
  if (!R) spotW(g, c, t, XD, -1700, 0, XD, 0, 0, 560, flick(t, 25.3), 51);
  if (!pl(g, c, 0, R)) return;
  for (let i = 0; i < NTB; i++) {
    const x = XD + (i - 4.5) * 86, k = sm(t, 25.3 + 0.035 * i, 25.75 + 0.035 * i);
    const lvl = (0.44 + 0.12 * hsh(i * 2.1)) * sm(t, T.spend + 0.05 + 0.13 * i, T.spend + 0.6 + 0.13 * i);
    rise(g, k, 320, () => E.tube(g, x, 0, 60, 300, lvl, 0.95, t, i, 0));
  }
  if (R) return;
  const la = sm(t, T.and6 - 0.05, T.nothing + 0.25);
  if (la > 0.003) {
    g.setLineDash([16, 12]); g.strokeStyle = `rgba(141,181,255,${0.75 * la})`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(XD - 450, FULL_Y); g.lineTo(XD + 450, FULL_Y); g.stroke(); g.setLineDash([]);
    const sx = mix(XD - 450, XD + 450, sm(t, T.nothing - 0.1, T.way + 0.2)), sa = env(t, T.nothing - 0.1, T.way + 0.35, 0.15);
    const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    D.glowDot(g, sx, FULL_Y, 90, 0.7 * sa); D.glowDot(g, sx, FULL_Y, 24, 0.9 * sa, '230,240,255');
    g.globalCompositeOperation = o;
  }
};

/* ---------------------------------------------------------------- E: the two-minute reply (x = 5700) */
const INC = {x: XE - 130, y: -600, w: 300, h: 108}, SW = {x: XE + 190, y: -150, r: 135}, REP2 = {x: XE - 110, y: -390, w: 270, h: 96};
const sceneE = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 28.9 || t > 36.6) return;
  if (!R) spotW(g, c, t, XE + 30, -1600, 0, XE + 30, 0, 0, 400, flick(t, 29.4) * (1 + 0.25 * sm(t, T.important - 0.3, T.important + 0.3)), 61);
  if (!pl(g, c, 0, R)) return;
  const el = 118 * sm(t, T.replying - 0.05, T.minutes + 0.3), lab = `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')}`;
  if (t > T.i7 - 0.4) {
    const sy = SW.y - 420 * (1 - sm(t, T.i7 - 0.4, T.i7 - 0.03)) + spring(t, T.i7 - 0.03, -12, 16, 7);
    if (!R) D.floorShadow(g, SW.x, 0, 150, 0.7 * sm(t, T.i7 - 0.2, T.i7));
    alpha(g, sm(t, T.i7 - 0.4, T.i7 - 0.25), () => E.stopwatch(g, SW.x, sy, SW.r, 0.95, (el % 60) / 60, lab, sm(t, T.replying, T.two)));
  }
  if (R) return;
  scaled(g, INC.x, INC.y, pop(t, T.and7 - 0.12), () => E.bubble(g, INC.x, INC.y, INC.w, INC.h, 0.95, -1, 0, t < T.too ? 1 : 0, t));
  const send = sm(t, T.feels - 0.18, T.feels + 0.12), imp = sm(t, T.important - 0.3, T.important + 0.3);
  if (send > 0.003) {
    const y = mix(REP2.y + 260, REP2.y, send) - 10 * imp, k = (0.6 + 0.4 * send) * (1 + 0.1 * imp);
    if (imp > 0.01) { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; D.glowDot(g, REP2.x, y, 260, 0.35 * imp); g.globalCompositeOperation = o; }
    alpha(g, send, () => scaled(g, REP2.x, y, k, () => E.bubble(g, REP2.x, y, REP2.w, REP2.h, 1, 1, 1, 0, t, sm(t, T.good - 0.15, T.good + 0.05))));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4, r = 150 + 50 * sm(t, T.good, T.good + 0.5);
      D.glint(g, REP2.x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 16, env(t, T.good - 0.05, T.good + 0.7, 0.15) * (0.6 + 0.4 * hsh(i)));
    }
  }
};

/* ---------------------------------------------------------------- F: the light, tethered to everything (x = 7200) */
const ORB_F = {x: XF, y: -470};
const FOBJ: {k: E.Kind; x: number; y: number; snap: number}[] = [
  {k: 'tab', x: XF - 300, y: -860, snap: T.close + 0.02}, {k: 'chat', x: XF + 300, y: -860, snap: T.close + 0.28},
  {k: 'mail', x: XF - 450, y: -540, snap: T.close + 0.52}, {k: 'bell', x: XF + 450, y: -540, snap: T.tabs9 - 0.02},
];
const PHONE = {x: XF + 330, w: 124, h: 250, snap: T.phone + 0.02};
const PZF = {x: XF - 330, s: 0.7, ay: -129};
const TMR = {x: XF - 30, r: 100};
const PIECE_IN = MISSING.map((_, k) => T.nobody + 0.62 + 0.36 * k);
const ANCH = [...FOBJ.map((o) => ({x: o.x, y: o.y})), {x: PHONE.x, y: -PHONE.h * 0.55}, {x: PZF.x, y: PZF.ay}];
const TUG = ANCH.map((_, k) => T.needed - 0.08 + 0.22 * k);
const phoneX = (t: number) => PHONE.x + 950 * p(t, PHONE.snap + 0.12, T.room + 0.35, (u: number) => u * u * u);
const orbF = (t: number) => {
  let x = ORB_F.x, y = ORB_F.y;
  ANCH.forEach((a, k) => { const s = spring(t, TUG[k], 1, 13, 5); const d = Math.hypot(a.x - x, a.y - y); x += ((a.x - ORB_F.x) / d) * 70 * s; y += ((a.y - ORB_F.y) / d) * 70 * s; });
  const held = 1 - sm(t, T.close, T.tabs9 + 0.3);
  x += Math.sin(t * 31) * 3 * held; y += Math.cos(t * 27) * 3 * held;
  const go = sm(t, T.nobody + 0.1, T.nobody + 0.75);
  return {x: mix(x, PZF.x, go), y: mix(y, PZF.ay, go), r: mix(60, 30, go)};
};
const sceneF = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 34.8) return;
  const pickK = sm(t, T.pick, T.thing9);
  if (!R) {
    spotW(g, c, t, XF, -1800, 0, XF, 0, 0, 470, flick(t, 35.5) * (1 - 0.35 * pickK), 71);
    spotW(g, c, t, PZF.x, -1600, 0, PZF.x, 0, 0, 230, flick(t, 35.7) * (0.7 + 0.2 * pickK + 0.12 * sm(t, T.somethings, T.finished)), 72);
    spotW(g, c, t, PHONE.x, -1600, 0, PHONE.x, 0, 0, 120, flick(t, 35.8) * (1 - sm(t, T.phone + 0.3, T.room)), 73);
  }
  if (!pl(g, c, 0, R)) return;
  const o = orbF(t), complete = sm(t, T.somethings, T.finished + 0.1);
  // the jigsaw: half done, then the missing pieces fly in; then the DONE tray rises around it
  const pieces: E.Piece[] = PIECES0.map((pc, i) => {
    const m = MISSING.indexOf(i); if (m < 0) return pc;
    const at = PIECE_IN[m], u = sm(t, at - 0.42, at);
    const fake = i === 2 ? env(t, T.making - 0.1, T.nowhere + 0.15, 0.2) * (1 - u) : 0;
    const fdy = 170 - 120 * sm(t, T.making - 0.1, T.progress + 0.15) + 120 * sm(t, T.progress + 0.15, T.nowhere + 0.1);
    if (u > 0.003) return {k: u, dx: (hsh(i * 3.7) - 0.5) * 260 * (1 - u), dy: -240 * (1 - u), rot: (hsh(i) - 0.5) * 1.6 * (1 - u)};
    return {k: fake, dx: 0, dy: fdy, rot: 0};
  });
  const pzLum = 0.8 + 0.06 * pickK + 0.06 * complete;
  const drawPz = () => E.puzzle(g, PZF.x, 0, PZF.s, pzLum, pieces, 0.4 * pickK * (1 - complete) + 0.55 * complete);
  const trayK = sm(t, T.finished + 0.25, T.finished + 0.8);
  if (trayK > 0.003) rise(g, trayK, 160, () => E.tray(g, PZF.x, 0, 470, 1, drawPz, sm(t, T.stop - 0.1, T.stop + 0.4)));
  else rise(g, sm(t, 35.4, 35.9), 360, drawPz);
  // the phone, sliding off into another room
  rise(g, sm(t, 35.5, 36.0), 300, () => D.phone(g, phoneX(t), 0, PHONE.w, PHONE.h, 0.95 * (1 - 0.5 * sm(t, PHONE.snap, T.room)), (gg, w, h) => {
    gg.fillStyle = 'rgba(23,29,41,1)'; gg.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { gg.fillStyle = 'rgba(57,125,255,0.85)'; D.rrect(gg, 10, 26 + i * 52, w - 20, 40, 10); gg.fill(); gg.fillStyle = 'rgba(233,238,246,0.8)'; D.rrect(gg, 20, 38 + i * 52, w * 0.5, 7, 3.5); gg.fill(); }
  }));
  // the kitchen timer: one hour
  if (t > T.one9 - 0.3) {
    const ty = -520 * (1 - sm(t, T.one9 - 0.3, T.one9)) + spring(t, T.one9, -14, 16, 7);
    const rem = 1 - sm(t, T.nobody, T.end10 + 0.35);
    alpha(g, 1 - sm(t, T.finished + 0.3, T.finished + 0.9), () => { g.save(); g.translate(0, ty); E.timer(g, TMR.x, 0, TMR.r, 0.95, rem, pulse(t, T.end10 + 0.4, 0.3)); g.restore(); });
  }
  if (R) return;
  // the cards that pull, and their tethers
  FOBJ.forEach((ob, k) => {
    const sn = sm(t, ob.snap, ob.snap + 0.5), dropK = sm(t, ob.snap + 0.05, ob.snap + 0.75);
    scaled(g, ob.x, ob.y, pop(t, 35.45 + 0.08 * k, 0.5), () => alpha(g, 1 - dropK, () => E.card(g, ob.x, ob.y + 150 * dropK, 0.9, ob.k, 0.95 * (1 - 0.4 * sn), pulse(t, TUG[k] + 0.05, 0.18))));
  });
  const ext = sm(t, 35.9, 36.5), fl = pulse(t, T.nowhere + 0.05, 0.2), oa = sm(t, 35.6, 36.0) * (1 - sm(t, FLY0 - 0.25, FLY0 + 0.05));
  ANCH.forEach((a, k) => {
    const isPz = k === ANCH.length - 1, snapT = k < FOBJ.length ? FOBJ[k].snap : k === FOBJ.length ? PHONE.snap : 1e9;
    const sn = sm(t, snapT, snapT + 0.5);
    if (sn >= 0.999) return;
    const ax = k === FOBJ.length ? phoneX(t) : a.x, ay = a.y;
    const ex = mix(o.x, ax, ext), ey = mix(o.y, ay, ext);
    const aa = (isPz ? 0.7 + 0.6 * pickK : 0.7 * (1 - 0.4 * pickK)) * (1 + 0.6 * fl + 0.5 * pulse(t, TUG[k] + 0.05, 0.18)) * (isPz ? 1 - sm(t, T.nobody + 0.5, T.nobody + 0.8) : 1);
    E.tether(g, o.x, o.y, ex, ey, aa, isPz ? 10 : 30 * (1 - pulse(t, TUG[k] + 0.05, 0.2)), sn, t, k * 2.3);
  });
  E.orb(g, o.x, o.y, o.r * (0.3 + 0.7 * oa), oa, t);
};

/* ---------------------------------------------------------------- the floor */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, 8300, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.04, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.96, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, 9200, 2.4);
  const hz = g.createLinearGradient(0, 0, 0, 220); hz.addColorStop(0, 'rgba(141,181,255,0.05)'); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(-900, 0, 9200, 220); g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- render one instant of the world */
const drawWorld = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  floor(g, c, t);
  sceneA(g, c, t, false); sceneB(g, c, t, false); sceneC(g, c, t, false); sceneD(g, c, t, false); sceneE(g, c, t, false); sceneF(g, c, t, false);
  scr(g);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneA(g, c, t, true); sceneB(g, c, t, true); sceneC(g, c, t, true); sceneD(g, c, t, true); sceneE(g, c, t, true); sceneF(g, c, t, true);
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
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const line = (l: number, a: number, words: string[]) => ({w: words, at: words.map((_, i) => ws(l, a + i))});
const CAPS: Cap[] = [
  {lines: [line(0, 5, ['Twelve', 'tabs', 'open.'])], accent: ['Twelve'], out: T.half - 0.35, y: 300, Z: 92},
  {lines: [line(4, 1, ['What', 'did', 'you']), line(4, 4, ['actually', 'finish?'])], accent: ['finish?'], out: T.heres - 0.3, y: 290, Z: 88},
  {lines: [line(6, 6, ['Ten', 'things', 'halfway.']), line(6, 10, ['Nothing', 'all', 'the', 'way.'])], accent: ['halfway.'], out: T.and7 - 0.3, y: 290, Z: 84},
  {lines: [line(8, 2, ['Needed', 'everywhere.']), line(8, 10, ['Progress', 'nowhere.'])], accent: ['nowhere.'], out: T.pick - 0.3, y: 290, Z: 88},
  {lines: [line(11, 0, ['Stop', 'proving', 'how', 'much']), line(11, 4, ['you', 'can', 'handle.']), line(11, 7, ['Start', 'proving', 'what']), line(11, 10, ['you', 'can', 'finish.'])], accent: ['finish.'], out: AT - 0.35, y: 246, Z: 74, split: 2},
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
/** the light: writes each line word by word, and at the end rises out of the finished jigsaw into the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), PZF.x, PZF.ay, 0);
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 + 180, cy = Math.min(s.y, STAR.y) - 200;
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

export const Multitask: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="mt" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
