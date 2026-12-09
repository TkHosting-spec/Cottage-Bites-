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
/* ---------------------------------------------------------------- depth: three passes per instant. R = reflections on the
 * glossy stage, B = the back layer (spotlights, cast shadows, objects far behind the floor line; drawn slightly out of
 * focus), F = the front layer (the floor line, everything near, sharp). Objects stand at staggered depths. */
type Pass = 'R' | 'B' | 'F';
const ZB = 200;
const on = (P: Pass, z: number) => P === 'R' || (P === 'B') === (z >= ZB);
const at = (g: G, c: Cam, z: number, P: Pass) => pl(g, c, z, P === 'R');
const hz = K3.haze;
const spot = (g: G, c: Cam, t: number, x: number, z: number, pw: number, a: number, seed: number, h = -1600) => K3.spotP(g, c, t, x, h, z, x, z, pw, a, seed);
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on0: number) => (t < on0 ? 0 : t < on0 + 0.05 ? 1 : t < on0 + 0.1 ? 0.3 : sm(t, on0 + 0.1, on0 + 0.25));
/** something rising out of the floor: clip to above y = 0 and draw it lowered by (1 - k) * h */
const rise = (g: G, k: number, h: number, fn: () => void) => {
  if (k <= 0.003) return;
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5); g.clip(); g.translate(0, (1 - k) * h); fn(); g.restore();
};

const pop = (t: number, at0: number, d = 0.42) => p(t, at0, at0 + d, back);
const scaled = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };

/* ---------------------------------------------------------------- A: the laptop and everything around it (x = 0) */
const NT = 12;
const tabT = (i: number) => T.right + 0.5 + (T.twelve - T.right - 0.5) * (i / (NT - 1)) ** 0.8;
const moodA = (t: number) => 1 - 0.38 * sm(t, T.by - 0.1, T.oclock + 0.3);
// chats float in front (left), the email and the bell hang further back (right), the jigsaw stands behind the laptop
const B1 = {x: -205, y: -570, z: -180, w: 220, h: 88}, B2 = {x: -170, y: -690, z: -180, w: 190, h: 80}, B3 = {x: -225, y: -800, z: -180, w: 170, h: 74};
const ENV = {x: 380, y: -700, z: 170, w: 160}, BELL = {x: 395, y: -960, z: 170}, PZ = {x: 500, z: 360, s: 0.62}, REP = {x: -20, y: -470, z: -90, w: 210, h: 82};
const FILLED = [0, 1, 4, 5, 8, 9], MISSING = [2, 3, 6, 7, 10, 11];
const PIECES0: E.Piece[] = Array.from({length: 12}, (_, i) => ({k: FILLED.includes(i) ? 1 : 0, dx: 0, dy: 0, rot: 0}));
const droop = (t: number) => sm(t, T.youre - 0.1, T.exhausted + 0.5);
const bellAng = (t: number) => (t < T.check - 0.05 ? 0 : 0.5 * Math.exp(-(t - T.check) * 1.5) * Math.sin((t - T.check) * 11));
const SCRIB: number[][] = [[0, -200, 0], [B1.x, B1.y, B1.z], [ENV.x, ENV.y, ENV.z], [B3.x, B3.y, B3.z], [0, -250, 0], [BELL.x, BELL.y + 70, BELL.z], [B2.x, B2.y, B2.z], [PZ.x, -130, PZ.z], [REP.x, REP.y, REP.z], [ENV.x, ENV.y + 20, ENV.z],
  [0, -170, 0], [B1.x + 20, B1.y, B1.z], [BELL.x, BELL.y + 80, BELL.z], [PZ.x, -110, PZ.z], [B3.x, B3.y + 10, B3.z], [-20, -230, 0], [ENV.x - 10, ENV.y, ENV.z]];
/** Catmull-Rom samples through SCRIB in 3D: the light's path is one smooth stroke that weaves between the layers */
const SPL: number[][] = (() => {
  const P = SCRIB.map(([x, y, z]) => [30 + (x - 30) * 0.86, -470 + (y + 470) * 0.86, z]), out: number[][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c2 = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const u = k / 24, u2 = u * u, u3 = u2 * u;
      out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (-a[j] + c2[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c2[j] - d[j]) * u2 + (-a[j] + 3 * b[j] - 3 * c2[j] + d[j]) * u3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
})();
const sceneA = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > 18.4) return;
  const mood = moodA(t), dr = droop(t);
  const lid = 0.04 + 0.96 * sm(t, 0.1, 0.95) * (1 - 0.42 * sm(t, T.youre - 0.05, T.exhausted + 0.45));
  const pzK = sm(t, T.half - 0.12, T.half + 0.4);
  const bl = mood * (1 - 0.25 * dr), dy = 46 * dr;
  const kB = [pop(t, T.three - 0.08), pop(t, T.three + 0.08), pop(t, T.chats - 0.02)], kR = pop(t, T.answer + 0.12), kE = pop(t, T.email - 0.1);
  const bellIn = sm(t, T.check - 0.4, T.check - 0.02), bellY = BELL.y - 420 * (1 - bellIn) + dy;
  if (P === 'B') {
    spot(g, c, t, XA, 0, 330, flick(t, 0.05) * mood, 31);
    spot(g, c, t, PZ.x, PZ.z, 150, flick(t, T.half - 0.12) * mood, 32);
    K3.cast(g, c, XA, 0, 563, 347 * (0.08 + 0.92 * lid), 0.8);
    K3.cast(g, c, PZ.x, PZ.z, 372 * PZ.s, 328 * PZ.s * pzK, 0.7 * pzK);
    [B1, B2, B3].forEach((b, i) => K3.floatShadow(g, c, b.x, b.y + dy, b.z, b.w, 0.9 * kB[i] * bl));
    K3.floatShadow(g, c, REP.x, REP.y + dy, REP.z, REP.w, 0.9 * kR * bl);
    K3.floatShadow(g, c, ENV.x, ENV.y + dy, ENV.z, ENV.w, 0.9 * kE * bl);
    K3.floatShadow(g, c, BELL.x, bellY + 60, BELL.z, 120, 0.9 * bellIn * bl);
    if (at(g, c, 0, P)) D.floorShadow(g, XA, 0, 300, 0.8);
    if (at(g, c, PZ.z, P)) D.floorShadow(g, PZ.x, 0, 120, 0.7 * pzK);
  }
  // back to front: the jigsaw behind, then the email and the bell, the laptop, the reply, the chats in front
  if (on(P, PZ.z) && at(g, c, PZ.z, P)) rise(g, pzK, 360, () => E.puzzle(g, PZ.x, 0, PZ.s, mood * (1 - 0.2 * dr) * hz(PZ.z), PIECES0, 0));
  if (P === 'F' && at(g, c, ENV.z, P)) {
    const l = 0.84 * bl * hz(ENV.z);
    scaled(g, ENV.x, ENV.y + dy, kE, () => E.envelope(g, ENV.x, ENV.y + dy, ENV.w, l, pop(t, T.email + 0.15, 0.3)));
    if (t > T.check - 0.4) alpha(g, sm(t, T.check - 0.4, T.check - 0.2), () => E.bell(g, BELL.x, bellY, 0.9, l, bellAng(t), pop(t, T.notification, 0.3)));
  }
  if (on(P, 0) && at(g, c, 0, P)) {
    const tabs = Array.from({length: NT}, (_, i) => p(t, tabT(i), tabT(i) + 0.2, back));
    const active = t < T.jump + 0.25 ? Math.max(0, tabs.filter((v) => v > 0.5).length - 1) : 4;
    const flash = tabs.map((_, i) => (i === 4 ? pulse(t, T.tab, 0.25) : 0));
    const content = 1 - sm(t, T.forget, T.it2 - 0.2);
    E.laptop(g, XA, 0, 0.88, lid, mood, {tabs, active, content, cursor: sm(t, T.forget + 0.4, T.it2) * (1 - sm(t, T.by, T.youre)), flash}, t);
  }
  if (P !== 'F') return;
  if (at(g, c, REP.z, P)) scaled(g, REP.x, REP.y + dy, kR, () => E.bubble(g, REP.x, REP.y + dy, REP.w, REP.h, bl, -1, 1, 0, t, sm(t, T.message + 0.1, T.message + 0.3)));
  if (at(g, c, B1.z, P)) {
    const typing = t < T.answer + 0.1 ? 1 : 0;
    scaled(g, B3.x, B3.y + dy, kB[2], () => E.bubble(g, B3.x, B3.y + dy, B3.w, B3.h, bl, 1, 0, 0, t, 0, 1));
    scaled(g, B2.x, B2.y + dy, kB[1], () => E.bubble(g, B2.x, B2.y + dy, B2.w, B2.h, bl, 1, 0, 0, t));
    scaled(g, B1.x, B1.y + dy, kB[0], () => E.bubble(g, B1.x, B1.y + dy, B1.w, B1.h, bl * (1 + 0.15 * pulse(t, T.answer, 0.2)), 1, 0, typing, t));
  }
  if (at(g, c, PZ.z, P)) D.pill(g, PZ.x, -262, 'MONDAY', env(t, T.monday - 0.1, T.you2 + 0.3, 0.2), 0.9 + 0.1 * pop(t, T.monday - 0.1), 30);
  if (at(g, c, 0, P)) D.pill(g, XA, -440, '18:00', env(t, T.by + 0.05, T.you3 - 0.1, 0.25), 1, 30, true);
  // busy all day: the light's own path, scribbled through every layer
  const sk = sm(t, T.busy - 0.45, T.day3 + 0.25), sa = 1 - sm(t, T.day3 + 0.1, T.day3 + 0.5);
  if (sk > 0.003 && sa > 0.003) {
    scr(g);
    const S0 = proj(c, 0, 0, 0).S, nPts = Math.max(2, Math.floor(SPL.length * sk));
    g.beginPath();
    for (let i = 0; i < nPts; i++) { const q = proj(c, SPL[i][0], SPL[i][1], SPL[i][2]); if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
    const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(57,125,255,${0.24 * sa})`; g.lineWidth = 12 * S0; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
    g.strokeStyle = `rgba(210,226,255,${0.68 * sa})`; g.lineWidth = 3 * S0; g.stroke(); g.lineCap = 'butt';
    g.globalCompositeOperation = o;
  }
};

/* ---------------------------------------------------------------- B: the DONE tray, empty (x = 1500); dust at every depth */
const sceneB = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 16.6 || t > 21.4) return;
  const k = sm(t, 16.9, 17.4), lt = flick(t, 17.0);
  if (P === 'B') {
    spot(g, c, t, XB, 0, 240, lt, 41);
    K3.cast(g, c, XB, 0, 380, 140 * k, 0.75 * k);
    if (at(g, c, 0, P)) D.floorShadow(g, XB, 0, 220, 0.7 * k);
  }
  if (on(P, 0) && at(g, c, 0, P)) rise(g, k, 160, () => E.tray(g, XB, 0, 380, 1));
  if (P === 'R') return;
  for (let i = 0; i < 26; i++) {
    const z = -320 + 900 * hsh(i * 5.9);
    if (!on(P, z) || !at(g, c, z, P)) continue;
    const u = (hsh(i * 3.3) + t * 0.035 * (0.5 + hsh(i))) % 1;
    const x = XB + (hsh(i * 7.1) - 0.5) * 520 * (0.35 + 0.65 * u), y = -30 - u * 760;
    D.glowDot(g, x, y, 5 + 5 * hsh(i * 1.7), 0.55 * Math.sin(Math.PI * u) * lt * hz(z), '210,226,255');
  }
};

/* ---------------------------------------------------------------- C: attention leaves a piece of itself at every switch (x = 2900) */
const CARDS: {k: E.Kind; x: number; y: number; z: number}[] = [
  {k: 'tab', x: XC - 270, y: -470, z: -160}, {k: 'chat', x: XC - 190, y: -560, z: 260}, {k: 'mail', x: XC + 190, y: -560, z: 260}, {k: 'bell', x: XC + 270, y: -470, z: -160},
];
const ORB_C = {x: XC, y: -230, z: 0};
const HOPS = [0, 1, 2, 3, 1].map((to, i) => ({at: T.every - 0.05 + i * 0.44, to}));
const OPOS = [ORB_C, ...HOPS.map((h) => ({x: CARDS[h.to].x, y: CARDS[h.to].y + 8, z: CARDS[h.to].z - 40}))];
const ORAD = [70, 70, 56, 45, 36, 29];
const orbC = (t: number) => {
  let i = -1; while (i + 1 < HOPS.length && t >= HOPS[i + 1].at) i++;
  if (i < 0) return {x: ORB_C.x, y: ORB_C.y, z: ORB_C.z, r: ORAD[0]};
  const u = sm(t, HOPS[i].at, HOPS[i].at + 0.32), a = OPOS[i], b = OPOS[i + 1];
  return {x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) - 110 * Math.sin(Math.PI * u), z: mix(a.z, b.z, u) - 120 * Math.sin(Math.PI * u), r: mix(ORAD[i], ORAD[i + 1], sm(u, 0, 0.35))};
};
const sceneC = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 19.4 || t > 26.3 || P === 'R') return;
  const o = orbC(t), oa = sm(t, T.heres + 0.2, T.heres + 0.7);
  const kC = CARDS.map((_, i) => pop(t, T.heres - 0.15 + i * 0.1, 0.5));
  if (P === 'B') {
    spot(g, c, t, XC, 60, 470, flick(t, 20.0) * (1 - 0.3 * sm(t, T.part, T.thing5)), 42, -1700);
    CARDS.forEach((cd, i) => K3.floatShadow(g, c, cd.x, cd.y, cd.z, 190, 0.85 * kC[i]));
    K3.floatShadow(g, c, o.x, o.y, o.z, o.r * 2, 0.7 * oa);
  }
  // back to front: the far pair, the pieces left there, then the near pair
  const order = CARDS.map((cd, i) => ({cd, i})).sort((a, b) => b.cd.z - a.cd.z);
  order.forEach(({cd, i}) => {
    if (!on(P, cd.z) || !at(g, c, cd.z, P)) return;
    const near = Math.max(0, 1 - Math.hypot(o.x - cd.x, o.y - cd.y) / 120) * (Math.abs(o.z - cd.z) < 160 ? 1 : 0);
    scaled(g, cd.x, cd.y, kC[i], () => E.card(g, cd.x, cd.y, 1.08, cd.k, 0.95 * hz(cd.z), near));
    // the pieces of attention left behind at this card
    HOPS.forEach((h, j) => {
      if (j === 0 || t < h.at) return;
      const from = OPOS[j]; if (Math.abs(from.x - cd.x) > 1 || Math.abs(from.z - (cd.z - 40)) > 1) return;
      E.orb(g, from.x - 52, from.y + 40, 15 * sm(t, h.at, h.at + 0.2), 0.9 * (0.75 + 0.25 * Math.sin(t * 5 + j)), t);
    });
  });
  if (P === 'F' && at(g, c, o.z, P)) E.orb(g, o.x, o.y, o.r * (0.3 + 0.7 * oa), oa, t);
};

/* ---------------------------------------------------------------- D: ten tubes, every one half full, in a row that recedes (x = 4300) */
const NTB = 10, FULL_Y = -282;
const TB = Array.from({length: NTB}, (_, i) => ({x: XD - 315 + 90 * i, z: -100 + 100 * i}));
const tbAt = (s: number) => ({x: XD - 315 + 90 * s, z: -100 + 100 * s});
const sceneD = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 24.9 || t > 30.8) return;
  const kT = TB.map((_, i) => sm(t, 25.3 + 0.035 * i, 25.75 + 0.035 * i));
  if (P === 'B') {
    spot(g, c, t, XD + 90, 380, 560, flick(t, 25.3), 51, -1800);
    TB.forEach((b, i) => K3.cast(g, c, b.x, b.z, 74, 300 * kT[i], 0.7 * kT[i]));
  }
  for (let i = NTB - 1; i >= 0; i--) {
    const b = TB[i];
    if (!on(P, b.z) || !at(g, c, b.z, P)) continue;
    if (P === 'B') D.floorShadow(g, b.x, 0, 60, 0.6 * kT[i]);
    const lvl = (0.44 + 0.12 * hsh(i * 2.1)) * sm(t, T.spend + 0.05 + 0.13 * i, T.spend + 0.6 + 0.13 * i);
    rise(g, kT[i], 320, () => E.tube(g, b.x, 0, 60, 300, lvl, 0.95 * hz(b.z), t, i, 0));
  }
  if (P !== 'F') return;
  // where "full" would be: one dashed line that runs back through every tube top
  const la = sm(t, T.and6 - 0.05, T.nothing + 0.25);
  if (la > 0.003) {
    scr(g);
    const a0 = tbAt(-0.7), a1 = tbAt(9.7), q0 = proj(c, a0.x, FULL_Y, a0.z), q1 = proj(c, a1.x, FULL_Y, a1.z);
    g.setLineDash([16, 12]); g.strokeStyle = `rgba(141,181,255,${0.75 * la})`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(q0.x, q0.y); g.lineTo(q1.x, q1.y); g.stroke(); g.setLineDash([]);
    const s = tbAt(mix(-0.7, 9.7, sm(t, T.nothing - 0.1, T.way + 0.2))), sa = env(t, T.nothing - 0.1, T.way + 0.35, 0.15);
    const q = proj(c, s.x, FULL_Y, s.z);
    const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
    D.glowDot(g, q.x, q.y, 90 * q.S, 0.7 * sa); D.glowDot(g, q.x, q.y, 24 * q.S, 0.9 * sa, '230,240,255');
    g.globalCompositeOperation = o;
  }
};

/* ---------------------------------------------------------------- E: the two-minute reply (x = 5700): message behind, stopwatch mid, reply in front */
const INC = {x: XE - 130, y: -600, z: 180, w: 300, h: 108}, SW = {x: XE + 190, y: -150, z: 40, r: 135}, REP2 = {x: XE - 40, y: -470, z: -100, w: 270, h: 96};
const sceneE = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 28.9 || t > 36.6) return;
  const el = 118 * sm(t, T.replying - 0.05, T.minutes + 0.3), lab = `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')}`;
  const swIn = sm(t, T.i7 - 0.4, T.i7 - 0.03), sy = SW.y - 420 * (1 - swIn) + spring(t, T.i7 - 0.03, -12, 16, 7);
  const kI = pop(t, T.and7 - 0.12), send = sm(t, T.feels - 0.18, T.feels + 0.12), imp = sm(t, T.important - 0.3, T.important + 0.3);
  const ry = mix(REP2.y + 260, REP2.y, send) - 10 * imp;
  if (P === 'B') {
    spot(g, c, t, XE + 30, 60, 400, flick(t, 29.4) * (1 + 0.25 * imp), 61);
    K3.cast(g, c, SW.x, SW.z, 2 * SW.r, (2 * SW.r + 52) * swIn, 0.75 * swIn);
    if (at(g, c, SW.z, P)) D.floorShadow(g, SW.x, 0, 150, 0.7 * sm(t, T.i7 - 0.2, T.i7));
    K3.floatShadow(g, c, INC.x, INC.y, INC.z, INC.w, 0.85 * kI);
    K3.floatShadow(g, c, REP2.x, ry, REP2.z, REP2.w, 0.85 * send);
  }
  if (P === 'F' && at(g, c, INC.z, P)) scaled(g, INC.x, INC.y, kI, () => E.bubble(g, INC.x, INC.y, INC.w, INC.h, 0.95 * hz(INC.z), -1, 0, t < T.too ? 1 : 0, t));
  if (t > T.i7 - 0.4 && on(P, SW.z) && at(g, c, SW.z, P)) alpha(g, sm(t, T.i7 - 0.4, T.i7 - 0.25), () => E.stopwatch(g, SW.x, sy, SW.r, 0.95, (el % 60) / 60, lab, sm(t, T.replying, T.two)));
  if (P !== 'F' || send <= 0.003 || !at(g, c, REP2.z, P)) return;
  const k = (0.6 + 0.4 * send) * (1 + 0.1 * imp);
  if (imp > 0.01) { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; D.glowDot(g, REP2.x, ry, 260, 0.35 * imp); g.globalCompositeOperation = o; }
  alpha(g, send, () => scaled(g, REP2.x, ry, k, () => E.bubble(g, REP2.x, ry, REP2.w, REP2.h, 1, 1, 1, 0, t, sm(t, T.good - 0.15, T.good + 0.05))));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4, r = 150 + 50 * sm(t, T.good, T.good + 0.5);
    D.glint(g, REP2.x + Math.cos(a) * r, ry + Math.sin(a) * r * 0.6, 16, env(t, T.good - 0.05, T.good + 0.7, 0.15) * (0.6 + 0.4 * hsh(i)));
  }
};

/* ---------------------------------------------------------------- F: the light, tethered to everything (x = 7200) */
const ORB_F = {x: XF, y: -470, z: 0};
const FOBJ: {k: E.Kind; x: number; y: number; z: number; snap: number}[] = [
  {k: 'tab', x: XF - 300, y: -860, z: 320, snap: T.close + 0.02}, {k: 'chat', x: XF + 300, y: -860, z: 320, snap: T.close + 0.28},
  {k: 'mail', x: XF - 380, y: -540, z: -200, snap: T.close + 0.52}, {k: 'bell', x: XF + 380, y: -540, z: -200, snap: T.tabs9 - 0.02},
];
const PHONE = {x: XF + 330, z: 150, w: 124, h: 250, snap: T.phone + 0.02};
const PZF = {x: XF - 330, z: -40, s: 0.7, ay: -129};
const TMR = {x: XF - 30, z: 0, r: 100};
const PIECE_IN = MISSING.map((_, k) => T.nobody + 0.62 + 0.36 * k);
const ANCH = [...FOBJ.map((o) => ({x: o.x, y: o.y, z: o.z})), {x: PHONE.x, y: -PHONE.h * 0.55, z: PHONE.z}, {x: PZF.x, y: PZF.ay, z: PZF.z}];
const TUG = ANCH.map((_, k) => T.needed - 0.08 + 0.22 * k);
const phoneX = (t: number) => PHONE.x + 950 * p(t, PHONE.snap + 0.12, T.room + 0.35, (u: number) => u * u * u);
const orbF = (t: number) => {
  let x = ORB_F.x, y = ORB_F.y;
  ANCH.forEach((a, k) => { const s = spring(t, TUG[k], 1, 13, 5); const d = Math.hypot(a.x - x, a.y - y); x += ((a.x - ORB_F.x) / d) * 70 * s; y += ((a.y - ORB_F.y) / d) * 70 * s; });
  const held = 1 - sm(t, T.close, T.tabs9 + 0.3);
  x += Math.sin(t * 31) * 3 * held; y += Math.cos(t * 27) * 3 * held;
  const go = sm(t, T.nobody + 0.1, T.nobody + 0.75);
  return {x: mix(x, PZF.x, go), y: mix(y, PZF.ay, go), z: mix(ORB_F.z, PZF.z - 30, go), r: mix(60, 30, go)};
};
const sceneF = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < 34.8) return;
  const pickK = sm(t, T.pick, T.thing9), o = orbF(t), complete = sm(t, T.somethings, T.finished + 0.1);
  const pzIn = sm(t, 35.4, 35.9), phIn = sm(t, 35.5, 36.0), trayK = sm(t, T.finished + 0.25, T.finished + 0.8);
  const tmrIn = sm(t, T.one9 - 0.3, T.one9), tmrA = 1 - sm(t, T.finished + 0.3, T.finished + 0.9);
  const oa = sm(t, 35.6, 36.0) * (1 - sm(t, FLY0 - 0.25, FLY0 + 0.05));
  const kF = FOBJ.map((ob, k) => pop(t, 35.45 + 0.08 * k, 0.5) * (1 - sm(t, ob.snap + 0.05, ob.snap + 0.75)));
  if (P === 'B') {
    spot(g, c, t, XF, 60, 470, flick(t, 35.5) * (1 - 0.35 * pickK), 71, -1800);
    spot(g, c, t, PZF.x, PZF.z, 230, flick(t, 35.7) * (0.7 + 0.2 * pickK + 0.12 * sm(t, T.somethings, T.finished)), 72);
    spot(g, c, t, PHONE.x, PHONE.z, 120, flick(t, 35.8) * (1 - sm(t, T.phone + 0.3, T.room)), 73);
    K3.cast(g, c, PZF.x, PZF.z, Math.max(372 * PZF.s, 470 * trayK), 328 * PZF.s * pzIn, 0.75 * pzIn);
    K3.cast(g, c, phoneX(t), PHONE.z, PHONE.w, PHONE.h * phIn, 0.7 * phIn * (1 - sm(t, PHONE.snap, T.room)));
    K3.cast(g, c, TMR.x, TMR.z, 2 * TMR.r, 2 * TMR.r * tmrIn, 0.7 * tmrIn * tmrA);
    FOBJ.forEach((ob, k) => K3.floatShadow(g, c, ob.x, ob.y, ob.z, 170, 0.85 * kF[k]));
    K3.floatShadow(g, c, o.x, o.y, o.z, o.r * 2, 0.7 * oa);
    if (at(g, c, PZF.z, P)) D.floorShadow(g, PZF.x, 0, 170, 0.7 * pzIn);
  }
  // the far pair of cards (they pull from behind)
  const card = (k: number) => {
    const ob = FOBJ[k], sn = sm(t, ob.snap, ob.snap + 0.5), dropK = sm(t, ob.snap + 0.05, ob.snap + 0.75);
    scaled(g, ob.x, ob.y, pop(t, 35.45 + 0.08 * k, 0.5), () => alpha(g, 1 - dropK, () => E.card(g, ob.x, ob.y + 150 * dropK, 0.9, ob.k, 0.95 * (1 - 0.4 * sn) * hz(ob.z), pulse(t, TUG[k] + 0.05, 0.18))));
  };
  if (P === 'B') [0, 1].forEach((k) => { if (at(g, c, FOBJ[k].z, P)) card(k); });
  // the phone, sliding off into another room
  if (on(P, PHONE.z) && at(g, c, PHONE.z, P)) rise(g, phIn, 300, () => D.phone(g, phoneX(t), 0, PHONE.w, PHONE.h, 0.95 * (1 - 0.5 * sm(t, PHONE.snap, T.room)), (gg, w, h) => {
    gg.fillStyle = 'rgba(23,29,41,1)'; gg.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { gg.fillStyle = 'rgba(57,125,255,0.85)'; D.rrect(gg, 10, 26 + i * 52, w - 20, 40, 10); gg.fill(); gg.fillStyle = 'rgba(233,238,246,0.8)'; D.rrect(gg, 20, 38 + i * 52, w * 0.5, 7, 3.5); gg.fill(); }
  }));
  // the kitchen timer: one hour
  if (t > T.one9 - 0.3 && on(P, TMR.z) && at(g, c, TMR.z, P)) {
    const ty = -520 * (1 - tmrIn) + spring(t, T.one9, -14, 16, 7), rem = 1 - sm(t, T.nobody, T.end10 + 0.35);
    alpha(g, tmrA, () => { g.save(); g.translate(0, ty); E.timer(g, TMR.x, 0, TMR.r, 0.95, rem, pulse(t, T.end10 + 0.4, 0.3)); g.restore(); });
  }
  // the jigsaw: half done, then the missing pieces fly in; then the DONE tray rises around it
  if (on(P, PZF.z) && at(g, c, PZF.z, P)) {
    const pieces: E.Piece[] = PIECES0.map((pc, i) => {
      const m = MISSING.indexOf(i); if (m < 0) return pc;
      const at0 = PIECE_IN[m], u = sm(t, at0 - 0.42, at0);
      const fake = i === 2 ? env(t, T.making - 0.1, T.nowhere + 0.15, 0.2) * (1 - u) : 0;
      const fdy = 170 - 120 * sm(t, T.making - 0.1, T.progress + 0.15) + 120 * sm(t, T.progress + 0.15, T.nowhere + 0.1);
      if (u > 0.003) return {k: u, dx: (hsh(i * 3.7) - 0.5) * 260 * (1 - u), dy: -240 * (1 - u), rot: (hsh(i) - 0.5) * 1.6 * (1 - u)};
      return {k: fake, dx: 0, dy: fdy, rot: 0};
    });
    const pzLum = 0.8 + 0.06 * pickK + 0.06 * complete;
    const drawPz = () => E.puzzle(g, PZF.x, 0, PZF.s, pzLum, pieces, 0.4 * pickK * (1 - complete) + 0.55 * complete);
    if (trayK > 0.003) rise(g, trayK, 160, () => E.tray(g, PZF.x, 0, 470, 1, drawPz, sm(t, T.stop - 0.1, T.stop + 0.4)));
    else rise(g, pzIn, 360, drawPz);
  }
  if (P !== 'F') return;
  // the near pair of cards
  [2, 3].forEach((k) => { if (at(g, c, FOBJ[k].z, P)) card(k); });
  // the tethers: drawn between the projected ends, so they run back into the depth of the scene
  const ext = sm(t, 35.9, 36.5), fl = pulse(t, T.nowhere + 0.05, 0.2);
  const qo = proj(c, o.x, o.y, o.z), So = qo.S;
  g.setTransform(So, 0, 0, So, 0, 0);
  ANCH.forEach((a, k) => {
    const isPz = k === ANCH.length - 1, snapT = k < FOBJ.length ? FOBJ[k].snap : k === FOBJ.length ? PHONE.snap : 1e9;
    const sn = sm(t, snapT, snapT + 0.5);
    if (sn >= 0.999) return;
    const qa = proj(c, k === FOBJ.length ? phoneX(t) : a.x, a.y, a.z);
    const ex = mix(qo.x, qa.x, ext), ey = mix(qo.y, qa.y, ext);
    const aa = (isPz ? 0.7 + 0.6 * pickK : 0.7 * (1 - 0.4 * pickK)) * (1 + 0.6 * fl + 0.5 * pulse(t, TUG[k] + 0.05, 0.18)) * (isPz ? 1 - sm(t, T.nobody + 0.5, T.nobody + 0.8) : 1);
    E.tether(g, qo.x / So, qo.y / So, ex / So, ey / So, aa, isPz ? 10 : 30 * (1 - pulse(t, TUG[k] + 0.05, 0.2)), sn, t, k * 2.3);
  });
  if (at(g, c, o.z, P)) E.orb(g, o.x, o.y, o.r * (0.3 + 0.7 * oa), oa, t);
};

/* ---------------------------------------------------------------- the floor line (the stage lip) */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, 8300, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.04, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.96, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, 9200, 2.4);
  g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- the far layer: out-of-focus notification windows deep behind
 * the stage (parallax ~0.3x). When the light picks one thing they go quiet one by one. */
const FAR = Array.from({length: 34}, (_, i) => {
  const h = (k: number) => hsh(i * 7.31 + k * 1.93 + 0.5);
  return {x: -1500 + (10300 * (i + 0.15 + 0.7 * h(1))) / 34, y: -330 - 1150 * h(2), z: 1900 + 1300 * h(3), w: 160 + 180 * h(4), h: 90 + 120 * h(5), badge: h(6) > 0.4, ph: h(7), off: h(8)};
});
const farLayer = (g: G, c: Cam, t: number) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  FAR.forEach((f) => {
    const q = proj(c, f.x, f.y, f.z); if (q.x < -260 || q.x > 1340) return;
    if (!pl(g, c, f.z)) return;
    const quiet = sm(t, T.close + 2.6 * f.off, T.close + 2.6 * f.off + 0.5);
    const y = f.y + Math.sin(t * 0.3 + f.ph * 6) * 22, lum = fa * hz(f.z) * (1 - 0.45 * quiet);
    K3.glassPanel(g, f.x, y, f.w, f.h, 0.9 * lum, 0);
    if (f.badge) {
      const b = lum * (1 - quiet) * (0.65 + 0.35 * Math.sin(t * 1.4 + f.ph * 9));
      const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
      D.glowDot(g, f.x + f.w / 2 - 20, y + 20, 46, 0.5 * b, '57,125,255');
      g.globalCompositeOperation = o;
      g.fillStyle = `rgba(57,125,255,${0.9 * b})`; g.beginPath(); g.arc(f.x + f.w / 2 - 20, y + 20, 11, 0, Math.PI * 2); g.fill();
    }
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the jigsaw when it arrives */
const dofB = (t: number) => 1 - 0.8 * env(t, T.half - 0.3, T.you2 + 0.3, 0.35) - 0.4 * env(t, 19.8, 25.4, 0.5);

/* ---------------------------------------------------------------- render one instant of the world */
const drawPass = (g: G, t: number, c: Cam, P: 'B' | 'F') => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') K3.motes(g, c, t, -1200, 8600, 0.8 * fa, 3);
  else floor(g, c, t);
  sceneA(g, c, t, P); sceneB(g, c, t, P); sceneC(g, c, t, P); sceneD(g, c, t, P); sceneE(g, c, t, P); sceneF(g, c, t, P);
  scr(g);
  if (P === 'F') K3.bokeh(g, c, t, -1300, 8700, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneA(g, c, t, 'R'); sceneB(g, c, t, 'R'); sceneC(g, c, t, 'R'); sceneD(g, c, t, 'R'); sceneE(g, c, t, 'R'); sceneF(g, c, t, 'R');
  scr(g);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  // the glossy stage under the reflections
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, c, -900, 8300, 1 - sm(t, AT - 0.3, AT + 0.9));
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
    // depth of field: the back layer through a soft half-res pass, the front layer sharp on top
    const hf = cx(bufs.half), acc = cx(bufs.acc), k = clamp(dofB(t));
    hf.clearRect(0, 0, 540, 960); hf.filter = 'blur(0.9px)'; hf.drawImage(bufs.accB, 0, 0, 540, 960); hf.filter = 'none';
    acc.clearRect(0, 0, 1080, 1920); acc.imageSmoothingQuality = 'high';
    acc.globalAlpha = k; acc.drawImage(bufs.half, 0, 0, 1080, 1920);
    acc.globalAlpha = 1 - k; acc.drawImage(bufs.accB, 0, 0); acc.globalAlpha = 1;
    acc.drawImage(bufs.accF, 0, 0);
    // the far layer, deep and out of focus
    farLayer(cx(bufs.far), cam(t), tw);
    const b1 = cx(bufs.b1), b2 = cx(bufs.b2);
    b1.clearRect(0, 0, 270, 480); b1.filter = 'blur(3px)'; b1.drawImage(bufs.acc, 0, 0, 270, 480); b1.filter = 'none';
    b2.clearRect(0, 0, 135, 240); b2.filter = 'blur(5px)'; b2.drawImage(bufs.b1, 0, 0, 135, 240); b2.filter = 'none';
    const o = cx(out);
    const endFade = 1 - sm(t, AT - 0.55, AT + 0.45);
    o.clearRect(0, 0, 1080, 1920);
    K3.blurInto(o, bufs.far, bufs.farS, 1.6, endFade);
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
    const s = proj(cam(FLY0), PZF.x, PZF.ay, PZF.z);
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
