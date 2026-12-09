/* THE PRICE OF LOOKING SUCCESSFUL, v2 (client standard, 9 Dec 2026): visual storytelling first, motion second to none,
 * text only when necessary. One continuous camera through a dark world of light-thread sculptures that pour, flow,
 * collapse and grow into each other: coins and a grand house front that turns out to be a flat board; the pay rise
 * that drains straight into a bigger flat, a newer car and a nicer watch on a stage; the empty seats; everyone's
 * own car; the flat line that doesn't move; the line that starts to compound; the house front pressing down on real
 * wealth and blowing away; the crown; the system powering down. Four short lines of text, written by the light. */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, inOut, kv, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import {Cam, CamKey, Part, Poly, Proj, State, V3, build, clamp, circleXZ, hsh, makeCam, mix, project, silk} from './engine';
import * as F from './forms';
import {Draw, Threads} from './Threads';
import TL from './timeline_lines.json';
import WD from './words.json';

/* ---------------------------------------------------------------- timing (all from the voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const ws = (l: number, w: number) => W[l][w][1] + VO;
const ls = (l: number) => (TL as number[][])[l][0] + VO, le = (l: number) => (TL as number[][])[l][1] + VO;
const AT = le(11) + 0.95; // the crown is whole: the shutdown begins its count
export const LK2 = {at: AT, total: AT + SHUT.end};
export const LOOKING2_SECONDS = LK2.total;

/* ---------------------------------------------------------------- world */
const X2 = 1500, XS = 3300, XT = XS - 700, XW = XS + 690, XG = 5850, LY = -560;
const T = {
  pay: ws(1, 3) - 0.1, gone: ws(1, 8) - 0.15, car: ws(2, 2) - 0.55, watch: ws(2, 4) - 0.5, look: ws(3, 0) - 0.15,
  neigh: ws(4, 1) - 0.6, photo: ws(4, 6) - 0.55, meet: ws(4, 11) - 0.5, nobody: ws(5, 3), park: ws(5, 5) - 0.3,
  flat: ws(6, 0) - 0.3, curve: ws(7, 0) + 0.1, upg: ws(7, 10) - 0.7, grow: ws(7, 12) - 0.45, claps: ws(8, 0) - 0.6, works: ws(8, 6),
  press0: ws(9, 0) - 0.35, pressure: ws(9, 11), release: ws(10, 0) - 0.2, crown: le(11) - 0.75,
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
/* shared transforms (one function per object, so an object that persists never moves between formations) */
const xfCoins = (t: number) => ({x: 0, ry: t * 0.16});
const xfFacade = (t: number) => ({x: X2, b: 1 - 0.75 * sm(t, T.pay - 0.2, T.pay + 0.6)});
const xfBar = (t: number) => ({x: X2, b: 1 - 0.6 * sm(t, T.gone, T.gone + 0.8)});
const stageDim = (t: number) => 1 - 0.55 * sm(t, T.park - 0.4, T.park + 0.6);
const xfTower = (t: number) => ({x: XT, b: stageDim(t)});
const xfCar = (t: number) => ({x: XS, ry: 0.1 * Math.sin(t * 0.3), b: stageDim(t)});
const watchY = (t: number) => -370 * sm(t, T.meet + 0.1, T.meet + 1.0);
const xfWatch = (t: number) => ({x: XW, y: watchY(t) + Math.sin(t * 1.1) * 6, ry: 0.42 * Math.sin(t * 0.55), b: stageDim(t)});
const xfSeats = (t: number) => ({x: XS, b: (1 - 0.62 * sm(t, T.nobody - 0.1, T.nobody + 0.9))});
const xfHouses = (t: number) => ({x: XS, z: 1000});
const xfCase = (t: number) => ({x: XW, z: -40, b: stageDim(t)});
const towerSy = (t: number) => 1 - 0.42 * sm(t, T.pressure + 0.55, T.pressure + 2.1) + 0.42 * p(t, T.release + 0.35, T.release + 1.4, Easing.bezier(0.3, 1.25, 0.5, 1));
const xfGrow = (t: number) => ({x: XG, sy: towerSy(t), b: 1 + 0.45 * sm(t, T.works - 0.1, T.works + 0.9)});
const facadeY = (t: number) => { const top = -20 * 28; if (t < T.pressure - 0.1) return -1550; if (t < T.pressure + 0.55) return mix(-1550, top - 4, silk(clamp((t - T.pressure + 0.1) / 0.65))); return top * towerSy(t) - 4; };
const xfBig = (t: number) => ({x: XG, y: facadeY(t), s: 1.3});
const xfMini = (t: number) => ({x: XG - 820, z: 260});
const xfEmpty = (t: number) => ({x: XG - 120, z: -1150});
const CROWN_S = 1.15, CROWN_TOP = -1420;
const xfCrown = (t: number) => ({x: XG, b: 1 - sm(t, AT - 0.35, AT + 0.55)});

/* ---------------------------------------------------------------- formations */
const seed: Poly[] = Array.from({length: 6}, (_, i) => circleXZ(0, -i * 7, 0, 4 + i * 3, {b: 1.3, c: i % 2}, 12));
const SEEDY = (t: number) => -1150 - 900 * (1 - p(t, 0, 0.42, Easing.bezier(0.3, 0, 0.6, 1)));
const fSeed = build({center: [0, -900, 0], slots: [{polys: seed, xf: (t) => ({y: SEEDY(t)})}], dust: 0.6});
const coins: Part = {polys: F.coinStack(7, 190, 34, {ticks: 12}), xf: xfCoins};
const facadeP: Part = {polys: F.facade(ws(0, 10) - 0.1), xf: xfFacade};
const fCoins = build({center: [0, -700, 0], slots: [coins], dust: 0.8});
const fHook = build({center: [700, -650, 0], slots: [coins, facadeP]});
const barP: Part = {polys: F.payBar(T.pay), xf: xfBar};
const fBar = build({center: [X2, -650, 0], slots: [{polys: F.payFill(T.pay), xf: (t) => ({x: X2})}, barP]});
const towerP: Part = {polys: F.tower(), xf: xfTower};
const fTower = build({center: [XT + 300, -650, 0], slots: [towerP, barP], spacing: 7});
const carP: Part = {polys: F.car(), xf: xfCar};
const watchP: Part = {polys: F.watch(), xf: xfWatch};
const fCar = build({center: [XS, -600, 0], slots: [towerP, carP], spacing: 7});
const fWatch = build({center: [XS + 300, -600, 0], slots: [towerP, carP, watchP], spacing: 7});
const seatsP: Part = {polys: [...F.seatRows(2, 6, -1150, 360, 280, {b: 0.62}), {...circleXZ(0, 0, 0, 1150, {b: 0.22}, 80), dens: 0.5}], xf: xfSeats};
const fStage = build({center: [XS, -600, -400], slots: [towerP, carP, watchP, seatsP], spacing: 7});
const housesP: Part = {polys: F.houses((i) => T.neigh + 0.85 + i * 0.13), xf: xfHouses};
const fNeigh = build({center: [XS, -600, 300], slots: [towerP, carP, watchP, seatsP, housesP], spacing: 7});
const phoneP: Part = {polys: F.phone(ws(4, 9) - 0.05), xf: xfTower};
const fPhoto = build({center: [XT, -600, 0], slots: [phoneP, carP, watchP, seatsP, null], spacing: 7});
const caseP: Part = {polys: F.briefcase(), xf: xfCase};
const fMeet = build({center: [XW, -600, 0], slots: [phoneP, carP, watchP, seatsP, caseP], spacing: 7});
const parkP: Part = {polys: F.parking(3, 5, -1050, 330, 340), xf: (t) => ({x: XS})};
const fPark = build({center: [XS, -400, -1300], slots: [phoneP, carP, watchP, parkP, caseP], spacing: 7});
/* the flat line, in pieces so its parts can become what comes next */
const lineA: Part = {polys: [F.flatLine(1200, 3000, LY)[0]], xf: () => ({})};
const lineB: Part = {polys: [F.flatLine(3000, 4300, LY)[0]], xf: () => ({})};
const gridP: Part = {polys: F.flatLine(1200, 5600, LY).slice(1, 4), xf: () => ({})}; // the two receding lines + guide
const lineD: Part = {polys: [F.flatLine(4300, 5600, LY)[0]], xf: () => ({})};
const ticksP: Part = {polys: F.flatLine(1200, 5600, LY).slice(4), xf: () => ({})};
const fFlat = build({center: [3600, -600, 0], slots: [lineA, lineB, gridP, lineD, ticksP]});
const curveP: Part = {polys: [F.curve(4300, 4300, 5520, LY, 1000)[1]], xf: () => ({})};
const fCurve = build({center: [4600, -800, 0], slots: [lineA, lineB, gridP, curveP, ticksP]});
const miniP: Part = {polys: F.car(0.55, true, {b: 0.9}), xf: xfMini};
const fUpg = build({center: [5000, -700, 0], slots: [lineA, lineB, gridP, curveP, miniP]});
const growP: Part = {polys: F.coinStack(20, 135, 28, {on: (j) => T.grow + 0.25 + j * 0.135, src: () => [5520 - XG, LY - 1000, 0], b: 0.95, sil: true}), xf: xfGrow};
const fGrow = build({center: [5400, -700, 0], slots: [growP, lineB, gridP, curveP, miniP]});
const emptyP: Part = {polys: F.seatRows(2, 4, 0, 330, 300, {b: 0.45}), xf: xfEmpty};
const fClaps = build({center: [XG, -600, -500], slots: [growP, emptyP, gridP, curveP, miniP]});
const bigP: Part = {polys: F.facade(), xf: xfBig};
const fPress = build({center: [XG, -900, 0], slots: [growP, emptyP, bigP, curveP, miniP]});
const ejectP: Part = {polys: Array.from({length: 12}, (_, i) => { const sgn = i % 2 ? 1 : -1, d = 330 + hsh(i * 3.1) * 520, z = (hsh(i * 5.3) - 0.5) * 500; return circleXZ(sgn * d, -6, z, 70 + hsh(i) * 40, {b: 0.85, on: T.pressure + 0.75 + i * 0.1, dOn: 0.75, b0: 0, src: [0, -260, 0]}, 22); }), xf: (t) => ({x: XG})};
const fSqueeze = build({center: [XG, -700, 0], slots: [growP, ejectP, bigP, curveP, miniP]});
const fRelease = build({center: [XG + 1400, -1200, 0], slots: [growP, null, null, curveP, miniP]});
const [cOuter, cBand, cHalo, cJewel] = F.crown(CROWN_S, CROWN_TOP);
const fCrown = build({center: [XG, -900, 0], slots: [{polys: cOuter, xf: xfCrown}, {polys: cBand, xf: xfCrown}, {polys: cHalo, xf: xfCrown}, {polys: cJewel, xf: xfCrown}, null], dust: 0.7});

const STATES: State[] = [
  {t: -1, f: fSeed},
  {t: 0.42, f: fCoins, dur: 1.45, style: 'pour', sweep: 'y', spread: 0.55, amp: 420},
  {t: ws(0, 5) - 0.45, f: fHook, dur: 1.5, style: 'gather', sweep: '-y', spread: 0.5, amp: 300},
  {t: T.pay - 0.55, f: fBar, dur: 1.35, style: 'pour', sweep: 'y', spread: 0.45, amp: 520},
  {t: T.gone, f: fTower, dur: 1.42, style: 'pour', sweep: 'y', spread: 0.5, amp: 620},
  {t: T.car, f: fCar, dur: 1.25, style: 'flow', sweep: 'x', spread: 0.4, amp: 340},
  {t: T.watch, f: fWatch, dur: 1.2, style: 'gather', sweep: 'radial', spread: 0.45, amp: 300},
  {t: T.look, f: fStage, dur: 1.6, style: 'gather', sweep: '-y', spread: 0.5, amp: 260},
  {t: T.neigh, f: fNeigh, dur: 1.15, style: 'gather', sweep: 'y', spread: 0.45, amp: 240},
  {t: T.photo, f: fPhoto, dur: 1.15, style: 'unravel', sweep: 'index', spread: 0.6, amp: 200},
  {t: T.meet, f: fMeet, dur: 1.1, style: 'gather', sweep: 'y', spread: 0.45, amp: 220},
  {t: T.park, f: fPark, dur: 1.3, style: 'flow', sweep: 'x', spread: 0.45, amp: 300},
  {t: T.flat, f: fFlat, dur: 1.9, style: 'collapse', sweep: 'x', spread: 0.5, amp: 200},
  {t: T.curve, f: fCurve, dur: 1.7, style: 'unravel', sweep: 'x', spread: 0.6, amp: 120},
  {t: T.upg, f: fUpg, dur: 1.2, style: 'gather', sweep: 'y', spread: 0.45, amp: 260},
  {t: T.grow, f: fGrow, dur: 1.0, style: 'flow', sweep: 'x', spread: 0.3, amp: 300},
  {t: T.claps, f: fClaps, dur: 1.2, style: 'gather', sweep: 'y', spread: 0.45, amp: 240},
  {t: T.press0, f: fPress, dur: 1.6, style: 'lift', sweep: '-y', spread: 0.45, amp: 420},
  {t: T.pressure + 0.2, f: fSqueeze, dur: 0.9, style: 'flow', sweep: 'random', spread: 0.3, amp: 120},
  {t: T.release, f: fRelease, dur: 1.7, style: 'wind', sweep: '-x', spread: 0.5, amp: 900},
  {t: T.crown, f: fCrown, dur: 1.6, style: 'lift', sweep: 'y', spread: 0.45, amp: 380},
];

/* ---------------------------------------------------------------- camera: one continuous move */
const R = 0; // the line and everything after it read left to right: yaw stays near 0
const KEYS: CamKey[] = [
  [0, {x: 0, y: -980, z: 0, yaw: -0.4, pitch: 0.02, dist: 1750, ap: 26}],
  [1.75, {x: 0, y: -380, yaw: 0.06, pitch: 0.3, dist: 1500}],
  [ws(0, 5) - 0.2, {x: 260, y: -430, yaw: 0.12, pitch: 0.22, dist: 1620}],
  [ws(0, 5) + 1.0, {x: X2, y: -470, yaw: -0.02, pitch: 0.07, dist: 2000}],
  [ws(0, 10) - 0.1, {x: X2, y: -470, yaw: 0.06, pitch: 0.07, dist: 2000}],
  [ls(1) + 0.05, {x: X2, y: -450, yaw: 1.22, pitch: 0.12, dist: 2050}],
  [T.pay + 0.7, {x: X2, y: -540, yaw: 0.22, pitch: 0.06, dist: 2050}],
  [T.gone + 0.2, {x: X2 + 60, y: -570, yaw: 0.0, pitch: 0.04, dist: 2080}],
  [ws(2, 1), {x: XT, y: -570, yaw: -0.16, pitch: 0.06, dist: 2180}],
  [ws(2, 3) + 0.1, {x: XS, y: -250, yaw: 0.22, pitch: 0.1, dist: 1560}],
  [ws(2, 5) + 0.15, {x: XW, y: -540, yaw: -0.12, pitch: 0.05, dist: 1560}],
  [ws(3, 3), {x: XS, y: -600, z: -320, yaw: 0, pitch: 0.14, dist: 3300, ap: 34}],
  [ls(4) - 0.3, {x: XS, y: -560, z: -200, yaw: 0.05, pitch: 0.11, dist: 3000}],
  [ws(4, 4), {x: XS, y: -360, z: 320, yaw: 0.3, pitch: 0.08, dist: 2150}],
  [ws(4, 9), {x: XT, y: -570, z: 0, yaw: -0.18, pitch: 0.04, dist: 1760}],
  [ws(4, 15), {x: XW, y: -420, yaw: 0.16, pitch: 0.06, dist: 1850}],
  [ls(5) + 0.25, {x: XS + 300, y: -400, z: -700, yaw: 0.36, pitch: 0.06, dist: 2300}],
  [ws(5, 4) + 0.2, {x: XS, y: -380, z: -1000, yaw: -0.24, pitch: 0.05, dist: 1500, ap: 46}],
  [le(5), {x: XS, y: -200, z: -1380, yaw: 0.14, pitch: 0.85, dist: 2600, ap: 34}],
  [ws(6, 2), {x: 3500, y: LY, z: 300, yaw: R - 0.12, pitch: 0.24, dist: 2300, ap: 30}],
  [ls(7) - 0.1, {x: 4300, y: LY, z: 300, yaw: R + 0.1, pitch: 0.2, dist: 2100}],
  [ws(7, 9), {x: 4950, y: -920, z: 100, yaw: R + 0.1, pitch: 0.1, dist: 2550}],
  [ws(7, 14), {x: 5420, y: -760, z: 0, yaw: R - 0.1, pitch: 0.16, dist: 2750}],
  [ls(8), {x: 5800, y: -460, yaw: R - 0.05, pitch: 0.2, dist: 2250}],
  [ws(8, 3), {x: 5760, y: -420, z: -520, yaw: R + 0.16, pitch: 0.06, dist: 2250, ap: 58}],
  [le(8), {x: XG, y: -380, z: -200, yaw: R + 0.05, pitch: 0.07, dist: 1850}],
  [ws(9, 4), {x: XG, y: -1250, z: 0, yaw: R, pitch: 0.1, dist: 3550, ap: 34}],
  [T.pressure, {x: XG, y: -1050, yaw: R - 0.08, pitch: 0.12, dist: 3200}],
  [le(9), {x: XG, y: -500, yaw: R + 0.06, pitch: 0.18, dist: 2500}],
  [le(10), {x: XG, y: -480, yaw: R, pitch: 0.2, dist: 2250}],
  [ws(11, 3), {x: XG, y: -600, yaw: R - 0.03, pitch: 0.14, dist: 2350}],
  [AT, {x: XG, y: -1043, yaw: R, pitch: 0, dist: 2100, ap: 26}],
  [AT + 8, {x: XG, y: -1043, yaw: R, pitch: 0, dist: 2050}],
];
const camRaw = makeCam(KEYS);
/** the scene clock slows to a standstill in the shutdown */
const clock = (t: number) => shutWarp(t, AT);
const cam = (t: number): Cam => camRaw(clock(t));
const skyCam = (t: number) => { const c = camRaw(t); return {x: c.x * 0.16 + (c.yaw % R) * 650, y: c.y * 0.2 + c.pitch * 1100, z: (2100 - c.dist) / 2600}; };

/* ---------------------------------------------------------------- overlays drawn in the same projection */
const spot = (t: number) => 0.85 * sm(t, ws(3, 2), ws(3, 2) + 0.7) * (1 - sm(t, ws(4, 0), ws(4, 3))) + 0.6 * sm(t, ls(5) + 0.2, ls(5) + 0.9) * (1 - sm(t, T.park, T.park + 0.8));
const under: Draw = (g, c, t) => {
  const pr: Proj = {sx: 0, sy: 0, depth: 1, ok: true};
  /* the floor line through the subject, fading at both ends */
  const tz = c.z, a: Proj = {...pr}, b: Proj = {...pr};
  project(c, c.x - 3600, 0, tz, a); project(c, c.x + 3600, 0, tz, b);
  if (a.ok && b.ok) {
    const lg = g.createLinearGradient(a.sx, a.sy, b.sx, b.sy);
    lg.addColorStop(0, 'rgba(141,181,255,0)'); lg.addColorStop(0.5, `rgba(141,181,255,${0.2 * (1 - shutOff(t, AT))})`); lg.addColorStop(1, 'rgba(141,181,255,0)');
    g.strokeStyle = lg; g.lineWidth = 1.4; g.beginPath(); g.moveTo(a.sx, a.sy); g.lineTo(b.sx, b.sy); g.stroke();
  }
  /* the spotlight on the stage: a soft cone and its pool */
  const I = spot(t);
  if (I > 0.01) {
    const apex: Proj = {...pr}; project(c, XS, -2500, -250, apex);
    const ring: [number, number][] = [];
    for (let i = 0; i < 48; i++) { const an = (i / 48) * Math.PI * 2; const q: Proj = {...pr}; project(c, XS + Math.cos(an) * 1000, 0, Math.sin(an) * 430, q); if (q.ok) ring.push([q.sx, q.sy]); }
    if (apex.ok && ring.length > 10) {
      let li = 0, ri = 0; ring.forEach(([x], i) => { if (x < ring[li][0]) li = i; if (x > ring[ri][0]) ri = i; });
      const cy = ring.reduce((s, r) => s + r[1], 0) / ring.length;
      const lg = g.createLinearGradient(apex.sx, apex.sy, apex.sx, cy);
      lg.addColorStop(0, `rgba(141,181,255,${0.0})`); lg.addColorStop(0.25, `rgba(141,181,255,${0.07 * I})`); lg.addColorStop(1, `rgba(141,181,255,${0.13 * I})`);
      g.fillStyle = lg; g.beginPath(); g.moveTo(apex.sx, apex.sy); g.lineTo(ring[li][0], ring[li][1]);
      const lower = ring.filter((r) => r[1] >= cy - 2).sort((m, n) => m[0] - n[0]); lower.forEach(([x, y]) => g.lineTo(x, y));
      g.lineTo(ring[ri][0], ring[ri][1]); g.closePath(); g.fill();
      const cx = ring.reduce((s, r) => s + r[0], 0) / ring.length, rx = (ring[ri][0] - ring[li][0]) / 2;
      const ry = Math.max(8, (Math.max(...ring.map((r) => r[1])) - Math.min(...ring.map((r) => r[1]))) / 2);
      g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, `rgba(141,181,255,${0.2 * I})`); rg.addColorStop(1, 'rgba(141,181,255,0)');
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
    }
  }
};
const flare = (g: CanvasRenderingContext2D, x: number, y: number, s: number, a: number) => {
  if (a < 0.01) return;
  const rg = g.createRadialGradient(x, y, 0, x, y, 70 * s); rg.addColorStop(0, `rgba(235,242,255,${0.9 * a})`); rg.addColorStop(0.2, `rgba(141,181,255,${0.35 * a})`); rg.addColorStop(1, 'rgba(57,125,255,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(x, y, 70 * s, 0, Math.PI * 2); g.fill();
  g.fillStyle = `rgba(238,244,255,${a})`;
  for (const [dx, dy] of [[1, 0], [0, 1]]) { g.beginPath(); g.moveTo(x - dx * 90 * s, y - dy * 90 * s); g.lineTo(x + dy * 2.4 * s, y + dx * 2.4 * s); g.lineTo(x + dx * 90 * s, y + dy * 90 * s); g.lineTo(x - dy * 2.4 * s, y - dx * 2.4 * s); g.closePath(); g.fill(); }
};
const over: Draw = (g, c, t) => {
  const pr: Proj = {sx: 0, sy: 0, depth: 1, ok: true};
  /* the watch catches the light on "meeting" */
  const gl = Math.sin(Math.PI * clamp((t - ws(4, 15) - 0.05) / 0.7));
  if (gl > 0) { project(c, XW + 118, -560 + watchY(t) - 118, -30, pr); if (pr.ok) flare(g, pr.sx, pr.sy, 0.7 + 0.5 * gl, gl * 0.9); }
  /* a pulse of light travels along the flat line, and nothing rises */
  const u = (t - ws(6, 7) + 0.2) / 2.6;
  if (u > 0 && u < 1) { project(c, mix(3000, 5200, silk(u)), LY, 0, pr); if (pr.ok) flare(g, pr.sx, pr.sy, 0.32, Math.sin(Math.PI * u) * 0.8); }
};

/* ---------------------------------------------------------------- the four lines of text, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number};
const wsx = (l: number, i: number) => ws(l, i);
const CAPS: Cap[] = [
  {lines: [{w: ['Getting', 'richer.'], at: [wsx(0, 3), wsx(0, 4)]}], accent: ['richer.'], out: wsx(0, 5) - 0.15, y: 300, Z: 84},
  {lines: [{w: ['Looking', 'like', 'it.'], at: [wsx(0, 10), wsx(0, 11), wsx(0, 12)]}], accent: ['Looking'], out: ls(1) + 0.25, y: 300, Z: 84},
  {lines: [{w: ["Who's", 'it', 'really', 'for?'], at: [wsx(3, 6), wsx(3, 7), wsx(3, 8), wsx(3, 9)]}], accent: ['for?'], out: ls(4) + 0.35, y: 300, Z: 80},
  {lines: [{w: ['Nobody', 'claps.'], at: [wsx(8, 0), wsx(8, 1)]}], accent: ['claps.'], out: ws(8, 2) + 0.3, y: 300, Z: 84},
  {lines: [{w: ['Build', 'wealth', 'that'], at: [wsx(11, 0), wsx(11, 1), wsx(11, 2)]}, {w: ["doesn't", 'need', 'to', 'be', 'seen.'], at: [wsx(11, 3), wsx(11, 4), wsx(11, 5), wsx(11, 6), wsx(11, 7)]}], accent: ['seen.'], out: AT - 0.2, y: 270, Z: 80},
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
/** the light: falls in as the seed, writes each line word by word, and at the end flies into the crown's star */
const lightAt = (t: number, laid: Laid[], c: Cam): {x: number; y: number; a: number} | null => {
  const pr: Proj = {sx: 0, sy: 0, depth: 1, ok: true};
  if (t < 0.62) { project(c, 0, SEEDY(t), 0, pr); return {x: pr.sx, y: pr.sy, a: 1 - p(t, 0.42, 0.62)}; }
  for (const L of laid) {
    const ws2 = L.words; const t0 = ws2[0].at - 0.3, t1 = ws2[ws2.length - 1].at + 0.55;
    if (t < t0 || t > t1) continue;
    const a = p(t, t0, t0 + 0.25) * (1 - p(t, t1 - 0.3, t1));
    if (t <= ws2[0].at) return {x: ws2[0].x - 60, y: ws2[0].y - L.cap.Z * 0.32, a};
    for (let i = 0; i < ws2.length - 1; i++) if (t <= ws2[i + 1].at) { const k = inOut(clamp((t - ws2[i].at) / (ws2[i + 1].at - ws2[i].at))); return {x: mix(ws2[i].x, ws2[i + 1].x, k), y: mix(ws2[i].y, ws2[i + 1].y, k) - L.cap.Z * 0.32, a}; }
    const lw = ws2[ws2.length - 1]; return {x: lw.x + 60 * p(t, lw.at, t1), y: lw.y - L.cap.Z * 0.32, a};
  }
  return null;
};

/* ---------------------------------------------------------------- the crown's screen box at the end (image = threads) */
const crownBox = () => {
  const c = cam(AT + 0.01), size = F.CROWN.size * CROWN_S;
  const a: Proj = {sx: 0, sy: 0, depth: 1, ok: true}; project(c, XG, CROWN_TOP + size / 2, 0, a);
  return {cx: a.sx, cy: a.sy, size: (size * c.F) / a.depth};
};

export const Looking2: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ready = useReelFonts();
  const laid = useMemo(() => (ready ? CAPS.map(layout) : []), [ready]);
  const box = useMemo(crownBox, []);
  const tc = clock(t);
  const off = shutOff(t, AT);
  const c = cam(t);
  const lt = laid.length ? lightAt(t, laid, c) : null;
  const trail = lt ? Array.from({length: 7}, (_, i) => lightAt(t - i * 0.022, laid, cam(t - i * 0.022))).filter((q): q is {x: number; y: number; a: number} => !!q).map((q) => ({x: q.x, y: q.y})) : [];
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={(tt) => skyCam(tt)} off={off} />
      <Threads t={tc} tPrev={clock(t - 1 / 120)} states={STATES} cam={camRaw} power={1 - 0.85 * off} refl={0.2} under={under} over={over} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="l2" />}
      <ShutdownOutro t={t} at={AT} cx={box.cx} cy={box.cy} size={box.size} fadeIn={0.7} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
