/* MONDAY DOESN'T CREATE MOMENTUM (Cryothum-style standard: objects only, banner stars, one continuous camera).
 * Sunday night: a tear-off calendar, then the plan arrives as three objects: an alarm set for 06:00, a dumbbell,
 * a phone that turns its back. The pages flip through the week: Monday everything rings and lifts, Wednesday the
 * alarm shakes and is snoozed, Thursday the dumbbell slides far away, Friday the phone turns back and last
 * Friday's page lines up exactly. Sunday: everything rewinds and the plan starts again. A pile of torn-off Mondays
 * grows. The calendar resets to Monday; the objects snap straight back. A new balloon (Monday) sags by Wednesday.
 * A week wheel: one big MON block gives it a shove that dies away; small daily blocks (the boring Thursday, the
 * tired Friday, the rainy day, a tiny dumbbell) keep pushing until every day is lit and the wheel has momentum.
 * The light rises from its hub into the crown and the system powers down. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as E from './draw4';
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
export const MONDAY_SECONDS = AT + SHUT.end;
export const T = {
  sunday: ws(0, 0), night: ws(0, 1), plan0: ws(0, 5),
  up: ws(1, 0), six: ws(1, 2), gym: ws(1, 3), no: ws(1, 6), scrolling: ws(1, 8), bed: ws(1, 10), this1: ws(1, 11), week: ws(1, 14),
  monday: ws(2, 0), unstoppable: ws(2, 2), tuesday: ws(2, 3), still: ws(2, 4),
  wednesday: ws(3, 0), alarm: ws(3, 2), louder: ws(3, 4), thursday: ws(3, 5), gyms: ws(3, 7), very: ws(3, 9), away: ws(3, 11),
  friday: ws(4, 1), exactly: ws(4, 3), lastFri: ws(4, 8), and4: ws(4, 9), sunday4: ws(4, 11), you4: ws(4, 13), again: ws(4, 17),
  ive: ws(5, 0), admit: ws(5, 9),
  heres: ws(6, 0), the6: ws(6, 5), calendar: ws(6, 6), resets: ws(6, 7), your6: ws(6, 8), habits: ws(6, 9), dont: ws(6, 10),
  monday7: ws(7, 0), new7: ws(7, 3), and7: ws(7, 4), runs: ws(7, 7), wednesday7: ws(7, 11),
  a8: ws(8, 0), fresh: ws(8, 1), powerful: ws(8, 4), but: ws(8, 5), carrying: ws(8, 12), nothing: ws(8, 15), new8: ws(8, 17),
  boring: ws(9, 1), thursday9: ws(9, 2), tired: ws(9, 4), friday9: ws(9, 5), the9: ws(9, 6), want: ws(9, 11),
  so: ws(10, 0), stop: ws(10, 1), start10: ws(10, 7), small: ws(10, 10), worst: ws(10, 16), and10: ws(10, 18), day10: ws(10, 23),
  monday11: ws(11, 0), momentum: ws(11, 11),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const env = (t: number, a: number, b: number, e = 0.12) => sm(t, a, a + e) * (1 - sm(t, b - e, b));
const pulse = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
const spring = (t: number, at: number, amp: number, f = 9, d = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * d) * Math.sin((t - at) * f));

/* ---------------------------------------------------------------- camera: one continuous move (monotone cubic keys + organic float) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const KEYS: [number, number, number, number, number][] = [
  [0, 0, -665, -620, 0], [1.5, 0, -655, -680, 0], [3.0, -40, -470, -960, 0], [4.6, 30, -440, -1030, 0], [6.0, 0, -430, -1080, 0],
  [7.0, 0, -440, -1040, 0], [9.5, 20, -440, -1000, 0], [10.7, -60, -400, -950, 0], [12.5, -80, -390, -920, 0],
  [13.5, -30, -420, -960, 0], [16.0, 20, -450, -1060, 0], [17.6, 40, -430, -990, 0], [19.4, 0, -440, -1060, 0],
  [21.0, 0, -460, -1100, 0], [22.55, 0, -450, -1080, 0],
  [23.7, 1120, -560, -1180, 0], [26.1, 1150, -700, -1300, 0],
  [27.5, 30, -450, -1060, 0], [29.5, 0, -440, -1020, 0], [31.05, 0, -440, -1060, 0],
  [32.2, -1150, -480, -960, 0], [34.9, -1150, -400, -880, 0],
  [36.2, -2480, -420, -1050, 0], [37.4, -2500, -430, -1010, 0], [40.5, -2500, -450, -1090, 0], [44.5, -2510, -430, -980, 0],
  [46.0, -2530, -420, -1000, 0], [50.9, -2500, -440, -980, 0], [52.6, -2600, -500, -1060, 0], [54.6, -2600, -370, -900, 0],
  [57.3, -2560, -400, -960, 0], [59.6, -2500, -470, -1180, 0], [61.6, -2500, -520, -1300, 0], [62.9, -2500, -900, -1420, 0], [AT + 6.5, -2500, -1000, -1480, 0],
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

/* ---------------------------------------------------------------- the week (x = 0) */
const CAL = {x: 0, y: -700, w: 330, h: 300};
const XA = -300, XK = 0, XP = 300;
type Ev = {t: number; label: string; blue?: number; moon?: number; d?: number};
const PAGES: Ev[] = [
  {t: -1, label: 'SUN', moon: 1},
  {t: T.monday - 0.25, label: 'MON', blue: 1}, {t: T.tuesday - 0.2, label: 'TUE'}, {t: T.wednesday - 0.2, label: 'WED'},
  {t: T.thursday - 0.2, label: 'THU'}, {t: T.friday - 0.2, label: 'FRI'},
  {t: T.and4 - 0.15, label: 'SAT', d: 0.24}, {t: T.sunday4 - 0.16, label: 'SUN', moon: 1, d: 0.24},
  {t: T.calendar - 0.05, label: 'MON', blue: 1},
];
const pageAt = (t: number) => {
  let i = 0; while (i + 1 < PAGES.length && t >= PAGES[i + 1].t) i++;
  const nx = PAGES[i + 1], d = nx ? nx.d || 0.32 : 1;
  const flip = nx && t > nx.t - d ? clamp((t - (nx.t - d)) / d) : 0;
  return {cur: PAGES[i], next: nx, flip};
};
const ALARM_EV: [number, string][] = [[-1, '06:00'], [T.louder + 0.45, '06:45'], [T.friday, '07:30'], [T.you4 + 0.02, '06:00'], [T.habits + 0.01, '07:30']];
const alarmDigits = (t: number) => {
  let i = 0; while (i + 1 < ALARM_EV.length && t >= ALARM_EV[i + 1][0] - 0.28) i++;
  const nx = ALARM_EV[i + 1];
  // rolling: the next value scrolls up into place over 0.28 s
  if (nx && t >= nx[0] - 0.28 && t < nx[0]) return {d: ALARM_EV[i][1], roll: inOut(lin(t, nx[0] - 0.28, nx[0])), n: nx[1]};
  const j = nx && t >= nx[0] ? i + 1 : i;
  return {d: ALARM_EV[j][1], roll: 0, n: ''};
};
const ringA = (t: number) => 0.65 * env(t, T.monday + 0.05, T.monday + 0.95) + 0.4 * env(t, T.tuesday + 0.03, T.tuesday + 0.62) + env(t, T.alarm - 0.05, T.louder + 0.45);
const shakeA = (t: number) => env(t, T.alarm - 0.05, T.louder + 0.45) * (0.55 + 0.45 * sm(t, T.alarm, T.louder));
const kZ = (t: number) => 1150 * (sm(t, T.gyms - 0.05, T.away + 0.35) - sm(t, T.you4 - 0.05, T.again + 0.05) + sm(t, T.habits - 0.06, T.habits + 0.55));
const kLift = (t: number) => {
  const rep = (a: number, d: number, h: number) => Math.sin(Math.PI * lin(t, a, a + d)) ** 2 * h;
  const drop = t < T.gym + 0.05 ? -240 * (1 - lin(t, T.gym - 0.22, T.gym + 0.05) ** 2) : spring(t, T.gym + 0.05, -26, 16, 7);
  return drop - rep(T.unstoppable - 0.1, 0.55, 120) - rep(T.unstoppable + 0.5, 0.55, 120) - rep(T.tuesday + 0.12, 0.6, 80);
};
const pTurn = (t: number) => Math.PI * (sm(t, T.bed - 0.02, T.bed + 0.34) - sm(t, T.exactly - 0.05, T.exactly + 0.3) + sm(t, T.you4 + 0.12, T.you4 + 0.47) - sm(t, T.habits, T.habits + 0.35));
/** the mood: dim on Friday and after the snap back */
const moodS1 = (t: number) => 1 - 0.3 * sm(t, T.friday - 0.2, T.friday + 0.4) * (1 - sm(t, T.you4 - 0.1, T.again)) - 0.3 * sm(t, T.habits, T.habits + 0.4);
const sceneWeek = (g: G, c: Cam, t: number, R: boolean) => {
  if (t > 33.2) return;
  const mood = moodS1(t), kz = kZ(t);
  const aK = p(t, T.up - 0.15, T.up + 0.35, back), pK = p(t, T.no - 0.12, T.no + 0.38, back), kIn = t > T.gym - 0.22 && t < T.habits + 0.75, kA = sm(t, T.gym - 0.22, T.gym - 0.1) * (1 - sm(t, T.habits + 0.25, T.habits + 0.7));
  if (!R) {
    spotW(g, c, t, XA, -1500, 0, XA, 0, 0, 150, flick(t, T.up - 0.05) * mood, 1);
    spotW(g, c, t, XK, -1500, kz, XK, 0, kz, 140, flick(t, T.gym - 0.05) * mood * (1 - 0.45 * clamp(kz / 1150)), 2);
    spotW(g, c, t, XP, -1500, 0, XP, 0, 0, 140, flick(t, T.no - 0.05) * mood, 3);
  }
  // a lit track on the floor from the front edge out to the dumbbell, so the distance reads as distance
  if (!R && kIn && kz > 20) {
    const ta = kA * mood * clamp(kz / 260), hw = 130;
    const q = [proj(c, XK - hw, 0, 0), proj(c, XK + hw, 0, 0), proj(c, XK + hw, 0, kz), proj(c, XK - hw, 0, kz)];
    scr(g); g.save(); g.globalAlpha = ta;
    const tg = g.createLinearGradient(0, q[0].y, 0, q[3].y);
    tg.addColorStop(0, 'rgba(57,125,255,0.16)'); tg.addColorStop(1, 'rgba(57,125,255,0.03)');
    g.beginPath(); g.moveTo(q[0].x, q[0].y); for (const v of q.slice(1)) g.lineTo(v.x, v.y); g.closePath(); g.fillStyle = tg; g.fill();
    g.strokeStyle = 'rgba(201,209,222,0.4)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(q[0].x, q[0].y); g.lineTo(q[3].x, q[3].y); g.moveTo(q[1].x, q[1].y); g.lineTo(q[2].x, q[2].y); g.stroke();
    g.fillStyle = 'rgba(141,181,255,0.55)';
    for (let z = 40; z < kz - 60; z += 150) {
      const m0 = proj(c, XK, 0, z), m1 = proj(c, XK, 0, z + 70);
      g.beginPath(); g.moveTo(m0.x - 4 * m0.S, m0.y); g.lineTo(m0.x + 4 * m0.S, m0.y); g.lineTo(m1.x + 4 * m1.S, m1.y); g.lineTo(m1.x - 4 * m1.S, m1.y); g.closePath(); g.fill();
    }
    g.restore();
  }
  const drawK = () => {
    if (!kIn || !pl(g, c, kz, R)) return;
    const lift = kLift(t);
    if (!R || lift > -60) D.floorShadow(g, XK, 0, 110 * (1 + lift / 700), R ? 0 : 0.8);
    alpha(g, kA, () => E.dumbbell(g, XK, lift, 0.8, mood * (1 - 0.25 * clamp(kz / 1150)), 0.9 * pulse(t, T.unstoppable + 0.25, 0.18)));
  };
  if (kz > 30) drawK();
  // the calendar floats above
  if (!R) {
    if (!pl(g, c, 0)) return;
    const cy = CAL.y + Math.sin(t * 0.9) * 6, a = sm(t, 0, 0.6);
    const {cur, next, flip} = pageAt(t);
    const glow = 0.6 * env(t, T.this1 - 0.1, T.week + 0.7, 0.2) + pulse(t, T.lastFri + 0.02, 0.16) + 0.9 * pulse(t, T.resets + 0.12, 0.3);
    alpha(g, a, () => {
      D.glowDot(g, CAL.x, cy, 360, 0.1 + 0.08 * glow);
      E.tearCal(g, CAL.x, cy, CAL.w, CAL.h, cur, 0.95 * Math.max(0.8, mood), flip, next, clamp(glow));
      const ga = sm(t, T.lastFri - 0.95, T.lastFri - 0.65) * (1 - sm(t, T.lastFri + 0.35, T.lastFri + 0.9));
      E.ghostPage(g, mix(CAL.x - 340, CAL.x, inOut(lin(t, T.lastFri - 0.95, T.lastFri))), cy, CAL.w, CAL.h, 'FRI', ga * 0.8);
    });
  }
  if (!pl(g, c, 0, R)) return;
  const ad = alarmDigits(t);
  rise(g, aK, 200, () => E.alarm(g, XA, 0, 1, ad.d, mood, R ? 0 : ringA(t), shakeA(t), t, ad.roll, ad.n));
  rise(g, pK, 320, () => E.phoneStand(g, XP, 0, 0.95, pTurn(t), mood, 1, t));
  if (kz <= 30) drawK();
};

/* ---------------------------------------------------------------- the pile of torn-off Mondays (x = 1150) */
const XPILE = 1150, NPAGES = 24, PW = 210, P0 = T.ive - 0.15, P1 = T.admit + 0.25, AIR = 1.0;
const landT = (i: number) => P0 + (P1 - P0) * (i / NPAGES) ** 0.8;
const scenePile = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < P0 - 1.9 || t > 33) return;
  if (!R) spotW(g, c, t, XPILE, -1600, 0, XPILE, 0, 0, 190, flick(t, P0 - 0.5), 9);
  if (!pl(g, c, 0, R)) return;
  let n = 0; while (n < NPAGES && landT(n + 1) <= t) n++;
  const top = E.pagePile(g, XPILE, 0, n, PW, 0.95);
  if (R) return;
  // pages in the air, fluttering down onto the pile
  for (let i = n + 1; i <= NPAGES; i++) {
    const air = AIR + 0.75 * hsh(i * 2.7), lt = landT(i), u = lin(t, lt - air, lt); if (u <= 0) continue;
    const y0 = -1250 - 520 * hsh(i * 4.1), ty = top - 11 - PW * 0.36, y = mix(y0, ty, u ** 1.35);
    const x0 = (hsh(i * 7.3) - 0.5) * 640, sw = 70 + 60 * hsh(i * 1.9), lock = sm(u, 0.55, 1);
    const x = XPILE + mix(x0 + Math.sin(u * 6.5 + i * 2.3) * sw, (hsh(i * 3.1) - 0.5) * 24, lock);
    E.tornPage(g, x, y, PW, 'MON', 0.95, (1 - lock) * Math.sin(u * 7 + i * 1.7) * 0.75 + (hsh(i * 5.3) - 0.5) * 0.07 * lock, sm(u, 0, 0.12));
  }
};

/* ---------------------------------------------------------------- the balloon (x = -1150) */
const XB = -1150;
const balloonK = (t: number) => 0.06 + 0.94 * sm(t, T.monday7 - 0.35, T.new7 + 0.05) - 0.84 * sm(t, T.runs - 0.05, T.wednesday7 + 0.45);
const sceneBalloon = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 30.6 || t > 37) return;
  const a = sm(t, 30.7, 31.2), k = balloonK(t);
  if (!R) spotW(g, c, t, XB, -1600, 0, XB, 0, 0, 170, flick(t, T.monday7 - 0.45) * (0.65 + 0.35 * k), 11);
  if (!pl(g, c, 0, R)) return;
  const tag = t < T.and7 + 0.3 ? 'MON' : t < T.wednesday7 - 0.05 ? 'TUE' : 'WED';
  alpha(g, a, () => E.balloon(g, XB, 0, k, 1, t, tag, R ? 0 : 1, R ? 0 : pulse(t, T.new7 + 0.12, 0.16)));
};

/* ---------------------------------------------------------------- the week wheel (x = -2500) */
const XW = -2500, AY = -330, RW = 250;
type Blk = {label: string; s: number; hit: number; dur: number; seg: number; lum: number; wet?: [number, number]; out?: number};
const BLOCKS: Blk[] = [
  {label: 'MON', s: 1.36, hit: T.powerful - 0.02, dur: 0.75, seg: 0, lum: 1, out: T.but + 0.3},
  {label: 'TUE', s: 1, hit: T.carrying + 0.05, dur: 0.6, seg: 1, lum: 0.95},
  {label: 'WED', s: 1, hit: T.nothing + 0.05, dur: 0.6, seg: 2, lum: 0.95},
  {label: 'THU', s: 1, hit: T.thursday9 + 0.12, dur: 0.85, seg: 3, lum: 0.78},
  {label: 'FRI', s: 1, hit: T.friday9 + 0.12, dur: 0.95, seg: 4, lum: 0.72},
  {label: 'SAT', s: 1, hit: T.want + 0.02, dur: 1.4, seg: 5, lum: 0.66, wet: [T.the9 - 0.15, T.want + 0.6]},
];
const KB_HIT = T.day10, KB_DROP = T.small + 0.05;
const contact = (h: number) => Math.sqrt(Math.max(0, RW * RW - (-AY - h) ** 2)); // how far left of the axle a block of height h touches the rim
const HITS = [...BLOCKS.map((b) => b.hit), KB_HIT];
const omega = (t: number) => {
  let w = 6.5 * (t >= HITS[0] ? Math.exp(-(t - HITS[0]) / 1.25) * sm(t, HITS[0], HITS[0] + 0.06) : 0);
  for (let i = 1; i < HITS.length; i++) if (t >= HITS[i]) w += 1.05 * Math.exp(-(t - HITS[i]) / 9) * sm(t, HITS[i], HITS[i] + 0.08);
  return w + 4.2 * sm(t, T.monday11 - 0.2, T.momentum + 0.4);
};
const TH0 = 34, TDT = 1 / 240, THN = Math.ceil((AT + 9 - TH0) / TDT);
const THETA = (() => { const a = new Float64Array(THN + 1); for (let i = 1; i <= THN; i++) a[i] = a[i - 1] + omega(TH0 + (i - 0.5) * TDT) * TDT; return a; })();
const theta = (t: number) => { const f = clamp((t - TH0) / TDT, 0, THN), i = Math.floor(f); return i >= THN ? THETA[THN] : mix(THETA[i], THETA[i + 1], f - i); };
const segLit = (t: number) => {
  const L = [0, 0, 0, 0, 0, 0, 0];
  BLOCKS.forEach((b) => { L[b.seg] = sm(t, b.hit, b.hit + 0.15); });
  L[0] = sm(t, BLOCKS[0].hit, BLOCKS[0].hit + 0.1) * (1 - 0.88 * sm(t, T.but - 0.5, T.but + 2.2)) + 0.88 * sm(t, T.monday11 - 0.05, T.monday11 + 0.5);
  L[6] = sm(t, KB_HIT, KB_HIT + 0.15);
  return L;
};
const blockX = (b: Blk, t: number) => {
  const xc = XW - contact(110 * b.s) - 55 * b.s, u = lin(t, b.hit - b.dur, b.hit);
  return t < b.hit ? mix(xc - 760, xc, u ** 1.7) : xc + spring(t, b.hit, -16, 18, 7);
};
const kbX = (t: number) => {
  const x0 = XW - 330, xc = XW - contact(88);
  return t < KB_HIT ? mix(x0, xc, lin(t, T.and10, KB_HIT) ** 1.6) : xc + spring(t, KB_HIT, -12, 18, 7) - 14 * sm(t, KB_HIT, KB_HIT + 0.4);
};
const sceneWheel = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 34.6) return;
  const fin = sm(t, T.monday11 - 0.2, T.momentum + 0.3);
  if (!R) {
    spotW(g, c, t, XW, -1700, 0, XW, 0, 0, 300, flick(t, 35.4) * (0.8 + 0.2 * fin), 21);
    // the next fresh start: a Monday page waiting up there, then let go
    const pa = sm(t, T.so - 0.25, T.so + 0.15) * (1 - sm(t, T.start10 + 0.3, T.start10 + 1.0));
    if (pa > 0.003 && pl(g, c, -60)) {
      const fall = sm(t, T.start10 - 0.05, T.start10 + 1.0), gl = 1 - sm(t, T.stop - 0.05, T.stop + 0.5);
      const px = XW - 330 - 160 * fall, py = -1000 + Math.sin(t * 1.4) * 10 + 520 * fall * fall;
      D.glowDot(g, px, py, 260, 0.35 * gl * pa);
      E.tornPage(g, px, py, 220, 'MON', 0.85 + 0.3 * gl, -0.05 + Math.sin(t * 1.1) * 0.03 - 1.1 * fall, pa);
    }
  }
  if (!pl(g, c, 0, R)) return;
  const ang = -theta(t), w = omega(t), lit = segLit(t);
  const glow = clamp(0.2 * sm(t, 46, 51) + 0.8 * fin + 0.45 * Math.max(...HITS.map((h) => pulse(t, h + 0.05, 0.12))));
  E.wheelStand(g, XW, AY, RW, 0.95);
  E.wheel(g, XW, AY, RW, ang, 0.95, lit, -w, R ? 0 : glow);
  // the blocks that push it
  for (const b of BLOCKS) {
    if (t < b.hit - b.dur - 0.05) continue;
    const out = b.out ?? b.hit + 0.55, k = 1 - sm(t, out, out + 0.6);
    if (k <= 0.003) continue;
    const x = blockX(b, t), wet = b.wet ? env(t, b.wet[0], b.wet[1], 0.3) : 0;
    rise(g, k, 160 * b.s, () => E.dayBlock(g, x, 0, b.s, b.label, b.lum, sm(t, b.hit, b.hit + 0.15), R ? 0 : wet, t));
    if (!R) E.sparks(g, XW - contact(110 * b.s), -110 * b.s, lin(t, b.hit, b.hit + 0.6), b.seg * 3.7, b.s);
  }
  // the tiny dumbbell: small enough for the worst day
  if (t > KB_DROP - 0.35) {
    const y = t < KB_DROP ? -620 * (1 - lin(t, KB_DROP - 0.35, KB_DROP) ** 2) : spring(t, KB_DROP, -18, 16, 7);
    const x = kbX(t);
    if (!R) E.rain(g, x, -560, -96, 170, env(t, T.worst - 0.15, KB_HIT + 0.5, 0.3), t);
    E.dumbbell(g, x, y, 0.42, 0.95, 0);
    if (!R) E.sparks(g, XW - contact(88), -88, lin(t, KB_HIT, KB_HIT + 0.6), 31, 0.8);
  }
};

/* ---------------------------------------------------------------- the floor */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-3500, 0, 1800, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.05, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.95, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-3500, -1.2, 5300, 2.4);
  const hz = g.createLinearGradient(0, 0, 0, 220); hz.addColorStop(0, 'rgba(141,181,255,0.05)'); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(-3500, 0, 5300, 220); g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- render one instant of the world */
const drawWorld = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  floor(g, c, t);
  sceneWeek(g, c, t, false); scenePile(g, c, t, false); sceneBalloon(g, c, t, false); sceneWheel(g, c, t, false);
  scr(g);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneWeek(g, c, t, true); scenePile(g, c, t, true); sceneBalloon(g, c, t, true); sceneWheel(g, c, t, true);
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
  {lines: [line(1, 11, ['This', 'is', 'the', 'week.'])], accent: ['week.'], out: T.monday + 0.4, y: 300, Z: 92},
  {lines: [line(6, 5, ['The', 'calendar', 'resets.']), line(6, 8, ['Your', 'habits', 'don’t.'])], accent: ['don’t.'], out: ws(7, 0) - 0.3, y: 290, Z: 80},
  {lines: [line(8, 12, ['Carrying', 'on', 'when']), line(8, 15, ['nothing', 'feels', 'new.'])], accent: ['Carrying', 'on'], out: ws(9, 0) - 0.25, y: 290, Z: 84},
  {lines: [line(10, 10, ['Small', 'enough', 'to', 'do']), line(10, 14, ['on', 'your', 'worst', 'day.'])], accent: ['worst', 'day.'], out: ws(11, 0) - 0.3, y: 290, Z: 84},
  {lines: [line(11, 0, ['Monday', 'can', 'give', 'you']), line(11, 4, ['a', 'start.']), line(11, 6, ['Only', 'consistency', 'can']), line(11, 9, ['give', 'you', 'momentum.'])], accent: ['momentum.'], out: AT - 0.35, y: 246, Z: 74, split: 2},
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
/** the light: writes each line word by word, and at the end rises out of the wheel's hub into the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), XW, AY, 0);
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

export const Monday: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="mn" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
