/**
 * THE PRICE OF LOOKING SUCCESSFUL (product: Millionaire Mindset: Build the Foundation of Your Success). Voiced short, reel style
 * (src/reel/HabitsReel1.tsx): the brand star is a light that writes every line as it is spoken, one continuous camera with
 * glides, a push-in cut and real motion blur, the banner's live sky edge to edge, the old posts' crown card at the end.
 * Type (client, 9 Dec 2026, "not those sassy ones"): Inter Tight upright, 600 headlines with Electric Blue accent words, 300 numbers.
 * One metaphor per shot, objects only (no people):
 *   coins stacking (getting richer) · a grand house front that turns out to be a flat board on two props (looking rich) ·
 *   income vs spending bars (the pay rise is gone) · a flat, a car, a watch with price tags · the same things on a stage under a
 *   spotlight, an audience of seats · the street's windows, a holiday photo's likes, the watch and the meeting · the seats go dark,
 *   every seat is paying off its own car · flat savings lines · the same pay, the same key for ten years, coins growing quietly ·
 *   the house front pressing the coins down (the pressure to prove you've made it) · it falls flat · wealth that isn't on show.
 * Sound: house score + SFX (tools/soundtrack_looking.py), voice Algenib at the house pace (tools/looking_pace.py).
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CrownOutro, LightSprite, LiveSky, MotionBlur, PERSP, Slot, clamp, easeIn, einv, expo, glideE, hash, inOut, kv, lerp, measure, p, qb, range, tiltCss, tiltPt, useReelFonts} from '../reel/kit';
import WORDS from './words.json';

const WD = WORDS as unknown as [string, number, number][][];
const ws = (li: number, wi: number) => WD[li][wi][1];
const we = (li: number, wi: number) => WD[li][wi][2];
export const LK = {end: 58.6, total: 61.8};
export const LOOKING_SECONDS = LK.total;

type Pt = {x: number; y: number};
const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const fH = (z: number) => `600 ${z}px InterTightR`;
const fThin = (z: number) => `300 ${z}px InterTightR`;
const outE = Easing.bezier(0.2, 0.7, 0.3, 1);
const back = Easing.bezier(0.34, 1.4, 0.64, 1);
const TX = '#F2F5FA', SUB = '#8A96AD';

/* stage origins in the world (top-left of a 1080 × 1920 frame); the camera travels between them */
const SA = {x: 0, y: 0}, SB = {x: 1300, y: 0}, SC = {x: 1300, y: 2100}, SD = {x: 0, y: 2100};
const E1 = {x: 1300, y: 6000}, E2 = {x: 2600, y: 6000}, E3 = {x: 3900, y: 6000}, E4 = {x: 3900, y: 8100}, SF = {x: 2600, y: 8100}, SG = {x: 1300, y: 8100};
const FLOOR = 1480;

const lay = (words: string[], font: string, cx: number) => {
  const sp = measure(' ', font); const w = words.map((x) => measure(x, font));
  const total = w.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const x: number[] = []; let acc = cx - total / 2;
  w.forEach((wi) => { x.push(acc); acc += wi + sp; });
  return {x, w, left: cx - total / 2, right: cx + total / 2};
};

/* ================================================================ camera */
type K = {t: number; x: number; y: number; z: number; b?: number; e?: (x: number) => number};
const CK: K[] = [
  {t: 0, x: 560, y: 900, z: 1.1, b: 5}, {t: 1.0, x: 545, y: 950, z: 1.03, b: 0, e: outE}, {t: 1.85, x: 540, y: 975, z: 1.02},
  {t: 2.45, x: SB.x + 540, y: 960, z: 1.0, e: glideE}, {t: 4.25, x: SB.x + 540, y: 1000, z: 1.05},
  {t: 4.85, x: SC.x + 540, y: SC.y + 960, z: 1.0, e: glideE}, {t: 7.8, x: SC.x + 540, y: SC.y + 985, z: 1.04},
  {t: 8.4, x: SD.x + 540, y: SD.y + 960, z: 1.0, e: glideE}, {t: 11.2, x: SD.x + 540, y: SD.y + 990, z: 1.04},
  {t: 12.5, x: SD.x + 540, y: SD.y + 1290, z: 0.62, e: Easing.bezier(0.45, 0, 0.2, 1)}, {t: 15.35, x: SD.x + 540, y: SD.y + 1270, z: 0.66},
  {t: 15.8, x: SD.x + 540, y: SD.y + 1150, z: 3.0, b: 18, e: Easing.bezier(0.6, 0, 0.95, 0.5)},
  {t: 15.8, x: E1.x + 540, y: E1.y + 1390, z: 2.7, b: 18}, {t: 16.45, x: E1.x + 540, y: E1.y + 960, z: 1.0, b: 0, e: Easing.bezier(0.1, 0.8, 0.25, 1)},
  {t: 17.95, x: E1.x + 540, y: E1.y + 975, z: 1.04}, {t: 18.45, x: E2.x + 540, y: E2.y + 960, z: 1.0, e: glideE},
  {t: 20.35, x: E2.x + 540, y: E2.y + 975, z: 1.04}, {t: 20.85, x: E3.x + 540, y: E3.y + 960, z: 1.0, e: glideE},
  {t: 22.6, x: E3.x + 540, y: E3.y + 985, z: 1.05}, {t: 23.3, x: E4.x + 540, y: E4.y + 960, z: 1.0, e: glideE},
  {t: 27.3, x: E4.x + 540, y: E4.y + 980, z: 1.04}, {t: 27.9, x: SF.x + 540, y: SF.y + 960, z: 1.0, e: glideE},
  {t: 32.1, x: SF.x + 540, y: SF.y + 980, z: 1.04}, {t: 32.7, x: SG.x + 540, y: SG.y + 960, z: 1.0, e: glideE},
  {t: 38.0, x: SG.x + 540, y: SG.y + 975, z: 1.03}, {t: 40.5, x: SG.x + 540, y: SG.y + 900, z: 1.0},
  {t: 44.3, x: SG.x + 540, y: SG.y + 880, z: 0.99}, {t: 46.7, x: SG.x + 540, y: SG.y + 840, z: 0.92},
  {t: 52.6, x: SG.x + 540, y: SG.y + 900, z: 0.95}, {t: 55.0, x: SG.x + 540, y: SG.y + 880, z: 1.0},
  {t: 56.0, x: SG.x + 540, y: SG.y + 660, z: 1.0}, {t: 58.1, x: SG.x + 540, y: SG.y + 620, z: 1.0},
];
const camBase = (t: number) => {
  const L = CK[CK.length - 1];
  let c = {x: L.x, y: L.y, z: L.z, b: L.b ?? 0};
  if (t <= CK[0].t) return {x: CK[0].x, y: CK[0].y, z: CK[0].z, b: CK[0].b ?? 0};
  for (let i = 1; i < CK.length; i++) {
    const k0 = CK[i - 1], k1 = CK[i];
    if (k1.t === k0.t || t >= k1.t) continue;
    const u = (k1.e || inOut)((t - k0.t) / (k1.t - k0.t));
    c = {x: lerp(k0.x, k1.x, u), y: lerp(k0.y, k1.y, u), z: lerp(k0.z, k1.z, u), b: lerp(k0.b ?? 0, k1.b ?? 0, u)};
    break;
  }
  return c;
};
const cam = (t: number) => {
  const c = camBase(t);
  const still = 1 - p(t, 57.6, 58.4);
  const sw = (a: number, b: number) => Math.sin(Math.PI * p(t, a, b, inOut));
  const r = (Math.sin(t * 0.29) * 0.3 + 1.2 * sw(1.85, 2.45) - 1.0 * sw(7.8, 8.4) + 1.1 * sw(17.95, 18.45) + 1.1 * sw(20.35, 20.85) - 1.0 * sw(27.3, 27.9) - 1.0 * sw(32.1, 32.7)) * still;
  return {x: c.x + (Math.sin(t * 0.53) * 7 + Math.sin(t * 0.21) * 5) * still, y: c.y + Math.cos(t * 0.41) * 6 * still, z: c.z, b: c.b, r};
};
/* the sky follows the camera (parallax), without the cut */
const skyCam = (t: number) => {
  const c = camBase(t);
  const jx = t >= 15.8 ? E1.x + 540 - (SD.x + 540) : 0, jy = t >= 15.8 ? E1.y + 1390 - (SD.y + 1150) : 0;
  return {x: (c.x - 540 - jx) * 0.15, y: (c.y - 960 - jy) * 0.12, z: (c.z - 1) * 0.35 + 0.3 * p(t, 15.3, 16.4, inOut)};
};
/** a screen position at time t → world */
const toWorld = (t: number, sx: number, sy: number) => { const c = camBase(t); return {x: c.x + (sx - 540) / c.z, y: c.y + (sy - 960) / c.z, z: c.z}; };

/* ================================================================ headlines (written by the light, word by word as spoken) */
type HL = {li: number; w0: number; w1: number; cap?: boolean};
type Head = {id: string; lines: HL[]; sy: number[]; ref: number; z?: number; accent: string[]; out: number; outDur?: number};
const HEADS: Head[] = [
  {id: 'h1', lines: [{li: 0, w0: 0, w1: 2}, {li: 0, w0: 3, w1: 4}], sy: [400, 505], ref: 0.6, accent: ['richer.'], out: 99},
  {id: 'h2', lines: [{li: 0, w0: 5, w1: 8}, {li: 0, w0: 9, w1: 13}], sy: [400, 505], ref: 3.0, accent: ['looking'], out: 99},
  {id: 'h3', lines: [{li: 1, w0: 0, w1: 4}], sy: [430], ref: 5.5, accent: ['rise.'], out: 6.05, outDur: 0.3},
  {id: 'h4', lines: [{li: 1, w0: 5, w1: 7}, {li: 1, w0: 8, w1: 9}], sy: [400, 505], ref: 7.0, accent: ['gone.'], out: 99},
  {id: 'h5', lines: [{li: 3, w0: 5, w1: 7, cap: true}, {li: 3, w0: 8, w1: 10}], sy: [330, 435], ref: 13.2, accent: [], out: 14.5, outDur: 0.3},
  {id: 'h6', lines: [{li: 3, w0: 11, w1: 14}], sy: [380], ref: 15.0, accent: ['audience.'], out: 99},
  {id: 'h7', lines: [{li: 4, w0: 0, w1: 3}, {li: 4, w0: 4, w1: 5}], sy: [400, 505], ref: 17.0, accent: ['neighbours.'], out: 99},
  {id: 'h8', lines: [{li: 4, w0: 6, w1: 9}, {li: 4, w0: 10, w1: 11}], sy: [400, 505], ref: 19.4, accent: ['photos.'], out: 99},
  {id: 'h9', lines: [{li: 4, w0: 12, w1: 15}, {li: 4, w0: 16, w1: 17}], sy: [400, 505], ref: 21.7, accent: ['meeting.'], out: 99},
  {id: 'h10', lines: [{li: 5, w0: 4, w1: 5}, {li: 5, w0: 6, w1: 6}], sy: [400, 505], ref: 24.5, accent: ['watching.'], out: 25.55, outDur: 0.3},
  {id: 'h11', lines: [{li: 5, w0: 7, w1: 10}, {li: 5, w0: 11, w1: 14}], sy: [400, 505], ref: 26.5, accent: ['car.'], out: 99},
  {id: 'h12', lines: [{li: 6, w0: 1, w1: 3, cap: true}, {li: 6, w0: 4, w1: 5}], sy: [400, 505], ref: 29.0, accent: ['move.'], out: 99},
  {id: 'h13', lines: [{li: 7, w0: 8, w1: 9, cap: true}], sy: [430], ref: 35.4, accent: ['upgrades.'], out: 36.05, outDur: 0.3},
  {id: 'h14', lines: [{li: 7, w0: 10, w1: 14}], sy: [430], ref: 37.0, accent: ['ten', 'years.'], out: 38.0, outDur: 0.3},
  {id: 'h15', lines: [{li: 7, w0: 15, w1: 17}, {li: 7, w0: 18, w1: 19}], sy: [400, 505], ref: 39.2, accent: ['growing'], out: 40.45, outDur: 0.3},
  {id: 'h16', lines: [{li: 8, w0: 0, w1: 1}, {li: 8, w0: 2, w1: 3}], sy: [400, 505], ref: 41.3, accent: [], out: 42.3, outDur: 0.3},
  {id: 'h17', lines: [{li: 8, w0: 4, w1: 6}, {li: 8, w0: 7, w1: 8}], sy: [400, 505], ref: 43.0, accent: ['works.'], out: 44.4, outDur: 0.4},
  {id: 'h18', lines: [{li: 9, w0: 10, w1: 13, cap: true}, {li: 9, w0: 14, w1: 17}], sy: [330, 435], ref: 50.5, accent: ['pressure'], out: 52.75, outDur: 0.3},
  {id: 'h19', lines: [{li: 10, w0: 1, w1: 4, cap: true}], sy: [380], ref: 54.0, accent: ['applause.'], out: 55.35, outDur: 0.3},
  {id: 'h20', lines: [{li: 11, w0: 0, w1: 2}, {li: 11, w0: 3, w1: 7}], sy: [400, 505], ref: 56.6, accent: ['seen.'], out: 58.2, outDur: 0.35},
];
const capWord = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/* ================================================================ the film's layout */
type LKey = {t: number; x: number; y: number; m?: 'lin' | 'ease' | 'arc' | 'in' | 'out'; h?: number};
const useFilm = (ready: boolean) => useMemo(() => {
  /* headlines in the world, sized for the camera at their reference time */
  const heads = HEADS.map((h) => {
    const c0 = toWorld(h.ref, 540, 960);
    let Z = (h.z ?? 92) / c0.z;
    const texts = h.lines.map((L) => WD[L.li].slice(L.w0, L.w1 + 1).map((x, i) => (i === 0 && L.cap ? capWord(x[0]) : x[0])));
    const maxW = 940 / c0.z;
    Z = Math.min(Z, ...texts.map((tx) => Z * maxW / measure(tx.join(' '), fH(Z))));
    const lines = h.lines.map((L, j) => {
      const b = toWorld(h.ref, 540, h.sy[j]);
      const Lw = lay(texts[j], fH(Z), c0.x);
      return {words: texts[j], times: range(L.w1 - L.w0 + 1).map((i) => ws(L.li, L.w0 + i)), end: we(L.li, L.w1), x: Lw.x, w: Lw.w, left: Lw.left, right: Lw.right, base: b.y, y: b.y - Z * 0.36};
    });
    return {...h, Z, lines};
  });
  const H = (id: string) => heads.find((h) => h.id === id)!;

  /* --- the light's journey: keys in world coordinates */
  const keys: LKey[] = [];
  const writeHead = (id: string, hopH = 120) => {
    const h = H(id);
    h.lines.forEach((L, j) => {
      L.times.forEach((tw, i) => keys.push({t: tw - 0.03, x: L.x[i] - h.Z * 0.12, y: L.y, m: i === 0 ? (j === 0 ? 'arc' : 'ease') : 'lin', h: j === 0 ? hopH : 40}));
      const next = h.lines[j + 1]?.times[0];
      keys.push({t: Math.min(L.end + 0.05, next !== undefined ? next - 0.12 : L.end + 0.05), x: L.right + h.Z * 0.15, y: L.y, m: 'lin'});
    });
  };
  const at = (t: number, o: Pt, x: number, y: number, m: LKey['m'] = 'ease', h = 0) => keys.push({t, x: o.x + x, y: o.y + y, m, h});

  /* A: coins */
  at(0, SA, -140, 260, 'lin');
  writeHead('h1', 60);
  at(1.75, SA, 540, 1060, 'arc', 160);
  /* B: the house front */
  writeHead('h2', 200);
  at(4.4, SB, 700, 1250, 'arc', 80);
  /* C: pay rise bars */
  writeHead('h3', 150);
  at(5.95, SC, 400, FLOOR - 720, 'arc', 120);
  writeHead('h4', 120);
  /* D: a flat, a car, a watch */
  const D = {xs: [190, 540, 890], cy: 1040, cap: 1340};
  const capt = [[0, 1], [2, 3], [4, 5]].map(([a, b], k) => {
    const words = [WD[2][a][0], WD[2][b][0]]; const L = lay(words, fH(54), D.xs[k]);
    return {words, times: [ws(2, a), ws(2, b)], end: we(2, b), x: L.x, left: L.left, right: L.right, base: D.cap, y: D.cap - 54 * 0.36};
  });
  capt.forEach((L, k) => {
    L.times.forEach((tw, i) => keys.push({t: tw - 0.03, x: SD.x + L.x[i] - 6, y: SD.y + L.y, m: i === 0 ? (k === 0 ? 'arc' : 'ease') : 'lin', h: 140}));
    keys.push({t: Math.min(L.end + 0.05, (capt[k + 1]?.times[0] ?? 99) - 0.15), x: SD.x + L.right + 8, y: SD.y + L.y, m: 'lin'});
  });
  /* the light becomes the spotlight's lamp */
  const lamp = {x: SD.x + 540, y: SD.y + 120};
  keys.push({t: 11.9, x: lamp.x, y: lamp.y, m: 'arc', h: 200});
  keys.push({t: 12.45, x: lamp.x, y: lamp.y, m: 'ease'});
  writeHead('h5', 60);
  writeHead('h6', 80);
  /* into the car → E1 */
  keys.push({t: 15.8, x: SD.x + 540, y: SD.y + 1150, m: 'in'});
  keys.push({t: 15.81, x: E1.x + 540, y: E1.y + 1390, m: 'lin'});
  writeHead('h7', 160);
  writeHead('h8', 150);
  writeHead('h9', 150);
  /* E4: seats */
  at(23.6, E4, 540, 820, 'arc', 160);
  writeHead('h10', 100);
  writeHead('h11', 100);
  /* F: the dashboard (tilted glass card) */
  const cardF = {x: 90, y: 680, w: 900, h: 900, rx: 7, ry: -8, rz: -0.6};
  const onF = (x: number, y: number) => { const q = tiltPt(cardF.x + x, cardF.y + y, cardF.x + cardF.w / 2, cardF.y + cardF.h / 2, cardF.rx, cardF.ry, cardF.rz); return {x: SF.x + q.x, y: SF.y + q.y}; };
  const rowsF = [{label: 'Savings', val: '£0', y: 70, word: 7}, {label: 'Investments', val: '£0', y: 350, word: 9}, {label: 'Payments', val: '−£1,240', y: 630, word: 11}].map((r) => ({...r, t: ws(6, r.word - 1), line: r.y + 190}));
  writeHead('h12', 120);
  const chartX0 = 60, chartX1 = 840;
  const payY = (u: number) => rowsF[2].line + Math.floor(u * 6) * 12 + (u * 6 - Math.floor(u * 6) > 0.85 ? (u * 6 - Math.floor(u * 6) - 0.85) / 0.15 * 12 : 0);
  [[29.62, 30.22, 0], [30.32, 30.95, 1], [31.15, 31.85, 2]].forEach(([a, b, r]) => {
    const s0 = onF(chartX0, rowsF[r].line);
    keys.push({t: a, x: s0.x, y: s0.y, m: 'arc', h: 60});
    range(8).forEach((j) => { const u = (j + 1) / 8; const q = onF(lerp(chartX0, chartX1, u), r === 2 ? payY(u) : rowsF[r].line); keys.push({t: lerp(a, b, u), x: q.x, y: q.y, m: 'lin'}); });
  });
  /* G: same pay, same key, coins */
  const payCards = [{x: 300, y: 1010}, {x: 780, y: 1010}];
  at(33.45, SG, payCards[0].x + 120, payCards[0].y + 40, 'arc', 160);
  at(34.15, SG, payCards[1].x + 120, payCards[1].y + 40, 'arc', 120);
  writeHead('h13', 140);
  writeHead('h14', 140);
  writeHead('h15', 140);
  writeHead('h16', 100);
  writeHead('h17', 100);
  at(45.2, SG, 860, 640, 'arc', 120);
  at(47.4, SG, 840, 760, 'ease');
  writeHead('h18', 120);
  writeHead('h19', 120);
  writeHead('h20', 120);
  const STAR = toWorld(58.5, 540, 775);
  keys.push({t: 58.5, x: STAR.x, y: STAR.y, m: 'in'});
  keys.sort((a, b) => a.t - b.t);

  const light = (t: number) => {
    if (t <= keys[0].t) return {x: keys[0].x, y: keys[0].y};
    for (let i = 1; i < keys.length; i++) {
      const k0 = keys[i - 1], k1 = keys[i];
      if (t > k1.t) continue;
      const u0 = k1.t === k0.t ? 1 : (t - k0.t) / (k1.t - k0.t);
      const m = k1.m || 'ease';
      if (m === 'lin') return {x: lerp(k0.x, k1.x, u0), y: lerp(k0.y, k1.y, u0) + Math.sin(t * 11) * 3};
      const u = m === 'in' ? easeIn(u0) : m === 'out' ? outE(u0) : inOut(u0);
      if (m === 'arc') return {x: qb(k0.x, (k0.x + k1.x) / 2, k1.x, u), y: qb(k0.y, Math.min(k0.y, k1.y) - (k1.h ?? 100), k1.y, u)};
      return {x: lerp(k0.x, k1.x, u), y: lerp(k0.y, k1.y, u)};
    }
    const L = keys[keys.length - 1];
    return {x: L.x, y: L.y};
  };
  const lightA = (t: number) => kv(t, [[0, 0], [0.1, 1], [58.45, 1], [58.62, 0]]);
  const lightS = (t: number) => kv(t, [[0, 1], [11.9, 1], [12.3, 1.5], [12.45, 1.2], [15.3, 1.2], [15.6, 1], [58.3, 1], [58.5, 0.85]]);

  return {heads, H, capt, D, lamp, cardF, onF, rowsF, chartX0, chartX1, payY, payCards, light, lightA, lightS, STAR};
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [ready]);
type Film = ReturnType<typeof useFilm>;

/* ================================================================ drawing helpers */
const svgAbs: React.CSSProperties = {position: 'absolute', left: 0, top: 0, overflow: 'visible'};
const glassBg = 'linear-gradient(160deg, rgba(31,39,56,.82), rgba(11,14,21,.88))';
const glass: React.CSSProperties = {position: 'absolute', borderRadius: 40, background: glassBg, border: '1.5px solid rgba(201,209,222,.14)', boxShadow: '0 50px 140px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.08)', boxSizing: 'border-box', overflow: 'hidden'};
const Tx: React.FC<{x: number; base: number; size: number; w?: number; color?: string; right?: boolean; center?: boolean; children: React.ReactNode; style?: React.CSSProperties}> = ({x, base, size, w = 400, color = TX, right, center, children, style}) => (
  <div style={{position: 'absolute', ...(right ? {right: x} : center ? {left: x - 500, width: 1000, textAlign: 'center'} : {left: x}), top: base - 0.863 * size, fontFamily: SANS, fontWeight: w, fontSize: size, lineHeight: `${size}px`, color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const reveal = (t: number, a: number, d = 0.5): React.CSSProperties => { const k = p(t, a, a + d); return {opacity: k, filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined, transform: `translateY(${(1 - k) * 12}px)`}; };
const fadeOut = (t: number, a: number, d = 0.4) => { const o = p(t, a, a + d, inOut); return {opacity: 1 - o, filter: o > 0.01 ? `blur(${o * 10}px)` : undefined}; };
/** a stroke drawn on (u 0..1) with a soft glow */
const Draw: React.FC<{d: string; u: number; w?: number; c?: string; o?: number; glow?: number; fill?: string}> = ({d, u, w = 4, c = C.line, o = 1, glow = 0.35, fill}) => u <= 0 ? null : (
  <>
    {fill && <path d={d} fill={fill} opacity={o * clamp((u - 0.7) / 0.3)} />}
    {glow > 0 && <path d={d} pathLength={1} fill="none" stroke={C.b3} strokeWidth={w * 3.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${u} 2`} opacity={glow * o} style={{filter: 'blur(6px)'}} />}
    <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${u} 2`} opacity={o} />
  </>
);

/* a headline: each word comes into focus as the light passes it */
const Headline: React.FC<{t: number; h: Film['heads'][number]}> = ({t, h}) => {
  const o = p(t, h.out, h.out + (h.outDur ?? 0.4), inOut);
  if (o >= 1 || t < h.lines[0].times[0] - 0.1) return null;
  return (
    <svg width={1} height={1} style={svgAbs}>
      {h.lines.map((L, j) => L.words.map((w, i) => {
        const tr = L.times[i];
        const k = p(t, tr - 0.05, tr + 0.45);
        if (k <= 0) return null;
        const g = p(t, tr, tr + 1.0);
        const acc = h.accent.includes(w);
        const T = (props: React.SVGProps<SVGTextElement>, key: string) => <text key={key} x={L.x[i]} y={L.base} fontFamily="InterTightR" fontWeight={600} fontSize={h.Z} letterSpacing={-0.01 * h.Z} {...props}>{w}</text>;
        return (
          <g key={j + '-' + i} opacity={k * (1 - o)} style={{filter: k < 0.98 || o > 0.01 ? `blur(${(1 - k) * 8 + o * 10}px)` : undefined}} transform={`translate(${(1 - k) * -8} 0)`}>
            {acc && T({fill: C.b3, opacity: 0.6, style: {filter: `blur(${h.Z * 0.17}px)`}}, 'g')}
            {g < 1 && T({fill: '#CFE0FF', opacity: 0.8 * (1 - g), style: {filter: 'blur(8px)'}}, 'i')}
            {T({fill: acc ? C.glow : TX}, 't')}
          </g>
        );
      }))}
    </svg>
  );
};

/* ---------------------------------------------------------------- coins */
const CN = {rx: 140, ry: 32, h: 21};
const squeezeE = Easing.bezier(0.4, 0, 0.3, 1);
const coinY = (base: number, j: number) => base - CN.h - CN.ry - j * CN.h;
const Coin: React.FC<{x: number; y: number; o?: number; hl?: number; sx?: number}> = ({x, y, o = 1, hl = 0, sx = 1}) => {
  const rx = CN.rx * sx, ry = CN.ry, h = CN.h;
  return (
    <g opacity={o}>
      <path d={`M${x - rx},${y} L${x - rx},${y + h} A${rx},${ry} 0 0 0 ${x + rx},${y + h} L${x + rx},${y} A${rx},${ry} 0 0 1 ${x - rx},${y} Z`} fill="url(#coinSide)" stroke="rgba(201,209,222,.32)" strokeWidth={1.4} />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#coinTop)" stroke={hl > 0.02 ? `rgba(141,181,255,${0.5 + 0.5 * hl})` : 'rgba(217,227,242,.5)'} strokeWidth={1.5 + 2 * hl} />
      <ellipse cx={x} cy={y} rx={rx * 0.7} ry={ry * 0.7} fill="none" stroke="rgba(141,181,255,.32)" strokeWidth={1.4} />
    </g>
  );
};
const CoinDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <linearGradient id="coinSide" x1="0" y1="0" x2="1" y2="0"><stop offset={0} stopColor="#2A3448" /><stop offset={0.42} stopColor="#5A6680" /><stop offset={0.6} stopColor="#3A4560" /><stop offset={1} stopColor="#171D29" /></linearGradient>
      <radialGradient id="coinTop" cx="0.4" cy="0.35" r="0.8"><stop offset={0} stopColor="#B9C6DC" /><stop offset={0.55} stopColor="#6B7891" /><stop offset={1} stopColor="#2A3448" /></radialGradient>
      <linearGradient id="facadeG" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#2B3650" stopOpacity={0.95} /><stop offset={1} stopColor="#121824" stopOpacity={0.96} /></linearGradient>
      <linearGradient id="winG" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#DCE8FF" /><stop offset={1} stopColor="#8DB5FF" /></linearGradient>
      <linearGradient id="barIn" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#2F4A7E" stopOpacity={0.95} /><stop offset={1} stopColor="#141C2C" stopOpacity={0.95} /></linearGradient>
      <linearGradient id="barOut" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#3A4458" stopOpacity={0.95} /><stop offset={1} stopColor="#151A25" stopOpacity={0.95} /></linearGradient>
      <linearGradient id="sunsetG" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#0B0E14" /><stop offset={0.62} stopColor="#1E3566" /><stop offset={1} stopColor="#397DFF" /></linearGradient>
    </defs>
  </svg>
);
/** a column of n coins (fractional: the next one is falling in); ejected coins fly out when it is squeezed */
const CoinColumn: React.FC<{t: number; x: number; base: number; n: number; drop?: number; ejectFrom?: number; ejectT?: (j: number) => number; glow?: number; sc?: number; dropIn?: boolean}> = ({t, x, base, n, drop = 260, ejectFrom, ejectT, glow = 0, sc = 1, dropIn = true}) => {
  const full = Math.floor(n), f = n - full;
  const out: React.ReactNode[] = [];
  for (let j = 0; j < full; j++) out.push(<Coin key={j} x={x} y={coinY(base, j)} hl={j === full - 1 ? glow : 0} />);
  if (!dropIn && f > 0.5) out.push(<Coin key="f" x={x} y={coinY(base, full)} />);
  if (dropIn && f > 0.001) { const k = expo(clamp(f * 1.6)); out.push(<Coin key="f" x={x} y={coinY(base, full) - (1 - k) * drop} o={clamp(f * 4)} hl={1 - k} />); }
  if (ejectFrom !== undefined && ejectT) for (let j = Math.ceil(n); j < ejectFrom; j++) {
    const te = ejectT(j); const dt = t - te; if (dt < 0 || dt > 1.4) continue;
    const side = hash(j * 7.1) > 0.5 ? 1 : -1, v = 520 + 380 * hash(j * 3.3);
    const yy = coinY(base, j) - 200 * dt + 1400 * dt * dt;
    out.push(<Coin key={'e' + j} x={x + side * v * dt} y={yy} o={1 - p(t, te + 0.7, te + 1.2)} sx={Math.max(0.15, Math.abs(Math.cos(dt * 5 + j)))} />);
  }
  return <svg width={1} height={1} style={svgAbs}><g transform={`translate(${x} ${base}) scale(${sc}) translate(${-x} ${-base})`}>{out}</g></svg>;
};
/** the top surface of a column (scaled) */
const colTop = (n: number, sc: number) => FLOOR - sc * (CN.h + CN.ry + (n - 1) * CN.h) - 4 * sc;

/* ---------------------------------------------------------------- the house front (a board: front face, back face with props) */
const FW = 700, FH = 760;
const facadeShape = `M20,250 L${FW / 2},96 L${FW - 20},250 L${FW - 20},${FH} L20,${FH} Z`;
const FacadeFront: React.FC<{t: number; sheen?: number; lit?: number}> = ({t, sheen = 0, lit = 1}) => {
  const cols = [120, 255, 445, 580];
  const s = ((t * 0.18) % 1.6) - 0.3;
  return (
    <svg width={FW} height={FH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs><clipPath id="fclip"><path d={facadeShape} /></clipPath></defs>
      <path d={facadeShape} fill="url(#facadeG)" stroke="rgba(217,227,242,.55)" strokeWidth={2.5} />
      <g fill="none" stroke="rgba(201,209,222,.55)" strokeWidth={2}>
        <path d={`M60,240 L${FW / 2},128 L${FW - 60},240 Z`} />
        <rect x={20} y={250} width={FW - 40} height={58} />
        <line x1={20} y1={276} x2={FW - 20} y2={276} opacity={0.5} />
        {cols.map((cx) => <g key={cx}><rect x={cx - 26} y={318} width={52} height={352} /><rect x={cx - 36} y={308} width={72} height={14} /><rect x={cx - 36} y={668} width={72} height={14} />{[-12, 0, 12].map((d) => <line key={d} x1={cx + d} y1={330} x2={cx + d} y2={660} opacity={0.35} />)}</g>)}
        <rect x={0} y={FH - 46} width={FW} height={46} /><rect x={-20} y={FH - 20} width={FW + 40} height={20} />
      </g>
      {/* windows and the door, glowing */}
      {[{x: 156, y: 380, w: 62, h: 120}, {x: 482, y: 380, w: 62, h: 120}].map((wd, i) => (
        <g key={i}>
          <rect x={wd.x - 10} y={wd.y - 10} width={wd.w + 20} height={wd.h + 20} fill={C.b3} opacity={0.25 * lit} style={{filter: 'blur(14px)'}} />
          <rect x={wd.x} y={wd.y} width={wd.w} height={wd.h} fill="url(#winG)" opacity={0.85 * lit} />
          <line x1={wd.x + wd.w / 2} y1={wd.y} x2={wd.x + wd.w / 2} y2={wd.y + wd.h} stroke="#171D29" strokeWidth={3} /><line x1={wd.x} y1={wd.y + wd.h / 2} x2={wd.x + wd.w} y2={wd.y + wd.h / 2} stroke="#171D29" strokeWidth={3} />
        </g>
      ))}
      <path d={`M300,${FH - 46} L300,520 A50,50 0 0 1 400,520 L400,${FH - 46} Z`} fill="url(#winG)" opacity={0.75 * lit} />
      <path d={`M300,${FH - 46} L300,520 A50,50 0 0 1 400,520 L400,${FH - 46}`} fill="none" stroke="rgba(217,227,242,.7)" strokeWidth={2.5} />
      {/* a moving sheen: the gloss */}
      <g clipPath="url(#fclip)"><rect x={s * FW - 120} y={-50} width={110} height={FH + 100} fill="#FFFFFF" opacity={0.06 + 0.12 * sheen} transform={`skewX(-20)`} /></g>
    </svg>
  );
};
const FacadeBack: React.FC = () => (
  <svg width={FW} height={FH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <path d={facadeShape} fill="#141922" stroke="rgba(201,209,222,.35)" strokeWidth={2} />
    <g stroke="rgba(201,209,222,.14)" strokeWidth={2}>{range(9).map((i) => <line key={i} x1={20} y1={290 + i * 52} x2={FW - 20} y2={290 + i * 52} />)}</g>
    <g stroke="rgba(201,209,222,.3)" strokeWidth={6}><line x1={FW * 0.22} y1={250} x2={FW * 0.22} y2={FH} /><line x1={FW * 0.78} y1={250} x2={FW * 0.78} y2={FH} /><line x1={60} y1={300} x2={FW - 60} y2={FH - 60} opacity={0.6} /></g>
  </svg>
);
/** project a point of the board (origin: bottom centre; y up negative; z toward the viewer) through rotateX(rx) rotateY(ry) */
const projF = (ox: number, oy: number, X: number, Y: number, Z: number, rx: number, ry: number, sc = 1) => {
  const d = Math.PI / 180; X *= sc; Y *= sc; Z *= sc;
  let c = Math.cos(ry * d), s = Math.sin(ry * d); [X, Z] = [X * c + Z * s, -X * s + Z * c];
  c = Math.cos(rx * d); s = Math.sin(rx * d); [Y, Z] = [Y * c - Z * s, Y * s + Z * c];
  const w = 1 - Z / PERSP; return {x: ox + X / w, y: oy + Y / w};
};
const Facade: React.FC<{t: number; cx: number; base: number; ry?: number; rx?: number; sc?: number; props?: boolean; o?: number; sheen?: number; lit?: number}> = ({t, cx, base, ry = 0, rx = 0, sc = 1, props = false, o = 1, sheen = 0, lit = 1}) => {
  const backFirst = Math.cos((ry * Math.PI) / 180) > 0;
  const prop = (sx: number) => { const a = projF(cx, base, sx * FW * 0.28, -FH * 0.62, -3, rx, ry, sc), b = projF(cx, base, sx * FW * 0.28, 0, -FH * 0.5, rx, ry, sc); return `M${a.x},${a.y} L${b.x},${b.y}`; };
  const Props = props ? (
    <svg width={1} height={1} style={svgAbs}><g stroke="#6B7891" strokeWidth={10 * sc} strokeLinecap="round"><path d={prop(-1)} /><path d={prop(1)} /></g></svg>
  ) : null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {backFirst && Props}
      <div style={{position: 'absolute', left: cx - FW / 2, top: base - FH, width: FW, height: FH, transformOrigin: `${FW / 2}px ${FH}px`, transform: `perspective(${PERSP}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`, transformStyle: 'preserve-3d'}}>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}><FacadeFront t={t} sheen={sheen} lit={lit} /></div>
        <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)'}}><FacadeBack /></div>
      </div>
      {!backFirst && Props}
    </div>
  );
};

/* ---------------------------------------------------------------- line-art objects (centred at 0,0) */
const ICON = {
  flat: {body: 'M-110,150 L-110,-150 L110,-150 L110,150 Z', roof: 'M-130,-150 L130,-150 M-80,-150 L-80,-185 L80,-185 L80,-150', door: 'M-28,150 L-28,90 L28,90 L28,150'},
  car: {body: 'M-160,34 L-160,4 Q-156,-18 -120,-24 L-70,-30 Q-38,-78 18,-80 L62,-80 Q100,-76 126,-32 L148,-26 Q162,-20 162,4 L162,34 Z', win: 'M-56,-30 Q-30,-66 14,-68 L14,-30 Z M30,-68 L58,-68 Q86,-64 104,-30 L30,-30 Z'},
  watch: {strap: 'M-52,-110 L-46,-210 L46,-210 L52,-110 M-52,110 L-46,210 L46,210 L52,110'},
};
const winsFlat = range(15).map((i) => ({x: -80 + (i % 3) * 58, y: -120 + Math.floor(i / 3) * 44}));
const Flat: React.FC<{u: number; lit: number; s?: number}> = ({u, lit, s = 1}) => (
  <g transform={`scale(${s})`}>
    <Draw d={ICON.flat.body} u={u} w={3.5} fill="rgba(23,29,41,.85)" />
    <Draw d={ICON.flat.roof} u={u} w={3} />
    <Draw d={ICON.flat.door} u={u} w={3} />
    {winsFlat.map((w, i) => { const k = clamp(lit * 15 - i); return <rect key={i} x={w.x} y={w.y} width={44} height={28} rx={3} fill={k > 0 ? `rgba(141,181,255,${0.25 + 0.6 * k})` : 'none'} stroke="rgba(201,209,222,.35)" strokeWidth={1.5} opacity={clamp((u - 0.5) * 3)} />; })}
  </g>
);
const Car: React.FC<{u: number; s?: number; lit?: number}> = ({u, s = 1, lit = 0}) => (
  <g transform={`scale(${s})`}>
    <Draw d={ICON.car.body} u={u} w={3.5} fill="rgba(23,29,41,.9)" />
    <Draw d={ICON.car.win} u={u} w={2.5} fill={`rgba(141,181,255,${0.18 + 0.3 * lit})`} />
    {[-96, 100].map((x) => <g key={x}><Draw d={`M${x - 30},36 A30,30 0 1 1 ${x + 30},36 A30,30 0 1 1 ${x - 30},36`} u={u} w={3.5} fill="#0B0E14" /><circle cx={x} cy={36} r={11} fill="none" stroke="rgba(201,209,222,.5)" strokeWidth={2} opacity={clamp((u - 0.6) * 3)} /></g>)}
    <circle cx={152} cy={-6} r={7} fill="#DCE8FF" opacity={clamp((u - 0.8) * 5) * (0.6 + 0.4 * lit)} />
  </g>
);
const Watch: React.FC<{u: number; t: number; s?: number; glint?: number}> = ({u, t, s = 1, glint = 0}) => {
  const hr = (t * 4) % 360, mn = (t * 48) % 360;
  return (
    <g transform={`scale(${s})`}>
      <Draw d={ICON.watch.strap} u={u} w={3} fill="rgba(23,29,41,.9)" />
      <Draw d="M-118,0 A118,118 0 1 1 118,0 A118,118 0 1 1 -118,0" u={u} w={4} fill="rgba(23,29,41,.95)" />
      <Draw d="M-98,0 A98,98 0 1 1 98,0 A98,98 0 1 1 -98,0" u={u} w={2} c="rgba(201,209,222,.6)" glow={0} />
      <rect x={116} y={-14} width={18} height={28} rx={4} fill="none" stroke={C.line} strokeWidth={3} opacity={clamp((u - 0.7) * 4)} />
      <g opacity={clamp((u - 0.6) * 3)}>
        {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; const r0 = i % 3 === 0 ? 76 : 84; return <line key={i} x1={Math.sin(a) * r0} y1={-Math.cos(a) * r0} x2={Math.sin(a) * 92} y2={-Math.cos(a) * 92} stroke={i % 3 === 0 ? TX : 'rgba(201,209,222,.6)'} strokeWidth={i % 3 === 0 ? 4 : 2} />; })}
        <line x1={0} y1={0} x2={0} y2={-52} stroke={TX} strokeWidth={6} strokeLinecap="round" transform={`rotate(${hr + 300})`} />
        <line x1={0} y1={0} x2={0} y2={-78} stroke={C.glow} strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${mn + 60})`} />
        <circle r={7} fill={C.glow} />
      </g>
      {glint > 0.01 && <g style={{mixBlendMode: 'screen'}}><clipPath id="wclip"><circle r={98} /></clipPath><rect x={-260 + glint * 520} y={-140} width={60} height={280} fill="#FFFFFF" opacity={0.35 * Math.sin(Math.PI * glint)} transform="skewX(-25)" clipPath="url(#wclip)" /></g>}
    </g>
  );
};
const Tag: React.FC<{x: number; y: number; text: string; k: number; t: number; ph?: number}> = ({x, y, text, k, t, ph = 0}) => {
  if (k <= 0) return null;
  const w = 40 + text.length * 19;
  const sw = Math.sin(t * 2.2 + ph) * 5 * k + (1 - k) * 30;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`} opacity={clamp(k * 2)}>
      <line x1={0} y1={-60} x2={0} y2={0} stroke="rgba(201,209,222,.55)" strokeWidth={2} />
      <path d={`M${-w / 2 + 16},0 L${w / 2},0 Q${w / 2 + 8},0 ${w / 2 + 8},8 L${w / 2 + 8},56 Q${w / 2 + 8},64 ${w / 2},64 L${-w / 2 + 16},64 L${-w / 2 - 6},32 Z`} fill="#E9EEF6" />
      <circle cx={-w / 2 + 10} cy={32} r={6} fill="#171D29" />
      <text x={6} y={44} textAnchor="middle" fontFamily="InterTightR" fontWeight={600} fontSize={30} fill="#0B0E14">{text}</text>
    </g>
  );
};
const Seat: React.FC<{x: number; y: number; s: number; lit: number; o?: number}> = ({x, y, s, lit, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0.01 && <ellipse cx={0} cy={-40} rx={80} ry={70} fill={C.b3} opacity={0.32 * lit} style={{filter: 'blur(18px)'}} />}
    <rect x={-46} y={-96} width={92} height={86} rx={22} fill={lit > 0.01 ? `rgba(57,125,255,${0.12 + 0.4 * lit})` : 'rgba(23,29,41,.9)'} stroke={lit > 0.01 ? `rgba(141,181,255,${0.4 + 0.5 * lit})` : 'rgba(201,209,222,.28)'} strokeWidth={3} />
    <rect x={-56} y={-14} width={112} height={30} rx={10} fill="rgba(23,29,41,.95)" stroke="rgba(201,209,222,.28)" strokeWidth={3} />
    <line x1={-40} y1={16} x2={-40} y2={48} stroke="rgba(201,209,222,.22)" strokeWidth={4} /><line x1={40} y1={16} x2={40} y2={48} stroke="rgba(201,209,222,.22)" strokeWidth={4} />
  </g>
);
const CarGlyph: React.FC<{x: number; y: number; s: number; c?: string}> = ({x, y, s, c = C.glow}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-16,6 L-16,0 Q-15,-3 -11,-4 L-7,-5 Q-4,-11 2,-11 L6,-11 Q10,-11 12,-5 L15,-4 Q17,-3 17,0 L17,6 Z" fill={c} />
);
/* seats: an audience block */
const seatRows = (y0: number, rows: number, dy: number, s0: number, ds: number, n0: number) => range(rows).flatMap((r) => { const s = s0 + r * ds, n = n0 + (r % 2); const gap = 150 * s; return range(n).map((i) => ({x: 540 + (i - (n - 1) / 2) * gap, y: y0 + r * dy, s, r, i})); });
const SEATS_D = seatRows(1820, 6, 175, 1.0, 0.1, 7);
const SEATS_E = seatRows(860, 5, 200, 0.72, 0.16, 5);

/* ================================================================ one rendered instant */
const Scene: React.FC<{t: number; m: Film}> = ({t, m}) => {
  const c = cam(t);
  const H = (id: string) => <Headline t={t} h={m.H(id)} />;
  const show = (a: number, b: number) => t > a && t < b;

  /* coins on stage A: one per word as the hook speaks */
  const nA = 4 + range(5).reduce((acc, i) => acc + clamp((t - ws(0, i)) / 0.35), 0) + 3 * p(t, 1.3, 1.9, inOut);
  /* the house front turns: a flat board on two props */
  const fRy = -132 * p(t, 3.3, 4.35, Easing.bezier(0.5, 0, 0.3, 1));
  /* pay rise */
  const inH = 520 + 170 * p(t, 5.6, 6.2, back), outH = 470 + 220 * p(t, 6.75, 7.5, inOut);
  const rise = p(t, 5.6, 6.2);
  /* D: objects */
  const uO = [0, 1, 2].map((k) => p(t, ws(2, 2 * k) - 0.25, ws(2, 2 * k) + 0.5, inOut));
  const pull = p(t, 11.2, 12.5, inOut);
  const seatLitD = (r: number, i: number) => p(t, 15.25 + r * 0.06 + hash(i + r * 9) * 0.12, 15.55 + r * 0.06 + hash(i + r * 9) * 0.12);
  /* G: column, the house front pressing, falling */
  const growG = 30 * p(t, 38.05, 40.4, Easing.bezier(0.3, 0, 0.4, 1)) + 4 * p(t, 40.4, 44.4, inOut);
  const squeeze = p(t, 48.7, 51.8, squeezeE);
  const spring = p(t, 54.65, 55.6, back);
  const nG = Math.max(0, growG - 22 * squeeze + 14 * spring);
  const fallX = 90 * p(t, 54.1, 54.58, easeIn);
  const fDrop = p(t, 44.75, 46.5, Easing.bezier(0.55, 0, 0.85, 0.35));
  const topG = colTop(nG, 1.15);

  return (
    <AbsoluteFill style={{filter: c.b > 0.2 ? `blur(${c.b}px)` : undefined}}>
      <CoinDefs />
      <AbsoluteFill style={{transformOrigin: '540px 960px', transform: `scale(${c.z}) rotate(${c.r}deg) translate(${540 - c.x}px, ${960 - c.y}px)`}}>

        {/* floor lines (each stage stands on one) */}
        {[SA, SB, SC, SD, E1, E2, E3, SF, SG].map((o, i) => (
          <div key={i} style={{position: 'absolute', left: o.x + 60, top: o.y + FLOOR, width: 960, height: 2, background: 'linear-gradient(90deg, rgba(201,209,222,0), rgba(201,209,222,.28) 30%, rgba(201,209,222,.28) 70%, rgba(201,209,222,0))'}} />
        ))}

        {/* ===== A: getting richer */}
        {show(-1, 2.7) && <div style={{position: 'absolute', left: SA.x, top: SA.y}}>
          <CoinColumn t={t} x={540} base={FLOOR} n={nA} glow={0.6} sc={1.5} />
        </div>}
        {show(-1, 2.6) && H('h1')}

        {/* ===== B: looking like it (the board turns) */}
        {show(1.6, 5.1) && <div style={{position: 'absolute', left: SB.x, top: SB.y}}>
          <div style={reveal(t, 1.9, 0.6)}><Facade t={t} cx={540} base={FLOOR} ry={fRy} props sheen={p(t, 2.6, 3.2)} /></div>
        </div>}
        {show(1.6, 5.1) && H('h2')}

        {/* ===== C: the pay rise is gone */}
        {show(4.2, 8.7) && <div style={{position: 'absolute', left: SC.x, top: SC.y}}>
          <svg width={1} height={1} style={svgAbs}>
            <rect x={300} y={FLOOR - inH} width={200} height={inH} rx={18} fill="url(#barIn)" stroke="rgba(141,181,255,.45)" strokeWidth={2} />
            <rect x={300} y={FLOOR - inH} width={200} height={170 * rise} rx={18} fill={C.b3} opacity={0.85} style={{filter: 'drop-shadow(0 0 22px rgba(57,125,255,.8))'}} />
            <rect x={580} y={FLOOR - outH} width={200} height={outH} rx={18} fill="url(#barOut)" stroke="rgba(201,209,222,.35)" strokeWidth={2} />
            <line x1={270} y1={FLOOR - inH} x2={810} y2={FLOOR - inH} stroke={C.glow} strokeWidth={2} strokeDasharray="8 10" opacity={0.7 * p(t, 7.3, 7.6)} />
          </svg>
          <Tx x={400} base={FLOOR + 62} size={36} w={500} color={SUB} center style={reveal(t, 4.75)}>Income</Tx>
          <Tx x={680} base={FLOOR + 62} size={36} w={500} color={SUB} center style={reveal(t, 4.85)}>Spending</Tx>
          <div style={{position: 'absolute', left: 100, width: 600, textAlign: 'center', top: FLOOR - inH - 130, fontFamily: SANS, fontWeight: 300, fontSize: 96, color: C.glow, textShadow: '0 0 30px rgba(57,125,255,.6)', whiteSpace: 'nowrap', ...reveal(t, 5.6, 0.4), ...(t > 7.3 ? {opacity: 1 - p(t, 7.35, 7.8, inOut), filter: `blur(${p(t, 7.35, 7.8) * 14}px)`, transform: `translateY(${-40 * p(t, 7.35, 7.8)}px)`} : {})}}>
            <Slot v={400 * p(t, 5.6, 6.3, outE)} max={400} prefix="+£" />
          </div>
        </div>}
        {show(4.2, 8.7) && <>{H('h3')}{H('h4')}</>}

        {/* ===== D: a flat, a car, a watch → on a stage, an audience */}
        {show(7.5, 16.0) && <div style={{position: 'absolute', left: SD.x, top: SD.y}}>
          {/* the stage and the seats appear as the camera pulls back */}
          <div style={{position: 'absolute', left: -200, top: FLOOR, width: 1480, height: 70, background: 'linear-gradient(180deg, rgba(43,54,80,.9), rgba(11,14,21,.9))', borderTop: '2px solid rgba(201,209,222,.4)', opacity: pull}} />
          <svg width={1} height={1} style={svgAbs}>
            {SEATS_D.map((s, i) => <Seat key={i} x={s.x} y={s.y} s={s.s} lit={seatLitD(s.r, s.i)} o={p(t, 11.6 + s.r * 0.05, 12.3 + s.r * 0.05)} />)}
            <g transform={`translate(${m.D.xs[0]} ${m.D.cy})`}><Flat u={uO[0]} lit={p(t, 8.5, 9.2)} s={1.12} /></g>
            <g transform={`translate(${m.D.xs[1]} ${m.D.cy + 110})`}><Car u={uO[1]} s={0.98} lit={p(t, 9.4, 9.8)} /></g>
            <g transform={`translate(${m.D.xs[2]} ${m.D.cy})`}><Watch u={uO[2]} t={t} s={0.95} /></g>
            <Tag x={m.D.xs[0] + 80} y={m.D.cy - 150} text="£1,450/mo" k={p(t, 8.75, 9.25, back)} t={t} />
            <Tag x={m.D.xs[1] + 60} y={m.D.cy + 10} text="£389/mo" k={p(t, 9.7, 10.2, back)} t={t} ph={1} />
            <Tag x={m.D.xs[2] + 50} y={m.D.cy - 150} text="£6,200" k={p(t, 10.7, 11.2, back)} t={t} ph={2} />
          </svg>
          {/* captions, written as spoken */}
          {m.capt.map((L, k) => (
            <svg key={k} width={1} height={1} style={svgAbs}>
              {L.words.map((w, i) => { const kk = p(t, L.times[i] - 0.05, L.times[i] + 0.45); if (kk <= 0) return null; const o = p(t, 11.3, 11.8, inOut); return (
                <text key={i} x={L.x[i]} y={L.base} fontFamily="InterTightR" fontWeight={600} fontSize={54} fill={TX} opacity={kk * (1 - o)} style={{filter: kk < 0.98 || o > 0.01 ? `blur(${(1 - kk) * 8 + o * 8}px)` : undefined}}>{w}</text>); })}
            </svg>
          ))}
        </div>}
        {show(11.0, 16.0) && <>{H('h5')}{H('h6')}</>}

        {/* ===== E1: the car is for the neighbours */}
        {show(15.7, 18.8) && <div style={{position: 'absolute', left: E1.x, top: E1.y}}>
          <svg width={1} height={1} style={svgAbs}>
            {[220, 540, 860].map((hx, i) => { const lit = p(t, ws(4, 5) + i * 0.16, ws(4, 5) + 0.3 + i * 0.16); return (
              <g key={i} transform={`translate(${hx} 0)`}>
                <path d="M-125,1240 L-125,1010 L0,900 L125,1010 L125,1240 Z" fill="rgba(23,29,41,.88)" stroke="rgba(201,209,222,.4)" strokeWidth={3} />
                {[-62, 62].map((wx) => <g key={wx}>
                  {lit > 0.01 && <rect x={wx - 40} y={1030} width={80} height={90} fill={C.b3} opacity={0.35 * lit} style={{filter: 'blur(16px)'}} />}
                  <rect x={wx - 26} y={1045} width={52} height={62} rx={4} fill={lit > 0.01 ? `rgba(220,232,255,${0.2 + 0.7 * lit})` : 'rgba(11,14,20,.9)'} stroke="rgba(201,209,222,.45)" strokeWidth={2.5} />
                </g>)}
                <rect x={-24} y={1160} width={48} height={80} fill="none" stroke="rgba(201,209,222,.4)" strokeWidth={2.5} />
              </g>); })}
            <line x1={60} y1={1240} x2={1020} y2={1240} stroke="rgba(201,209,222,.25)" strokeWidth={2} />
            <g transform={`translate(${540 + 30 * (1 - p(t, 15.9, 16.8, outE))} 1390)`}><Car u={1} s={1.55} lit={1} /></g>
          </svg>
        </div>}
        {show(15.7, 18.8) && H('h7')}

        {/* ===== E2: the holiday is for the photos */}
        {show(17.8, 21.2) && <div style={{position: 'absolute', left: E2.x, top: E2.y}}>
          <div style={{...glass, left: 250, top: 640, width: 580, height: 760, borderRadius: 44, ...reveal(t, 18.0, 0.6), transform: `${tiltCss(6 - 3 * p(t, 18, 20.5, inOut), -8 + 12 * p(t, 18, 20.5, inOut), -1.5)} translateY(${12 * (1 - p(t, 18, 18.6))}px)`}}>
            <svg width={580} height={760} style={{position: 'absolute', left: 0, top: 0}}>
              <defs><clipPath id="ph"><rect x={30} y={30} width={520} height={560} rx={26} /></clipPath></defs>
              <g clipPath="url(#ph)">
                <rect x={30} y={30} width={520} height={560} fill="url(#sunsetG)" />
                <circle cx={290} cy={400} r={92} fill="#DCE8FF" opacity={0.95} />
                <circle cx={290} cy={400} r={150} fill={C.b3} opacity={0.35} style={{filter: 'blur(30px)'}} />
                <rect x={30} y={400} width={520} height={190} fill="#0F1A30" />
                {range(9).map((i) => <line key={i} x1={150 + Math.sin(t * 1.5 + i) * 20 - i * 6} y1={420 + i * 18} x2={430 - Math.sin(t * 1.3 + i) * 20 + i * 6} y2={420 + i * 18} stroke="#8DB5FF" strokeWidth={3} opacity={0.5 - i * 0.045} strokeLinecap="round" />)}
                {[[170, 170], [215, 200], [380, 150]].map(([bx, by], i) => <path key={i} d={`M${bx - 16},${by} Q${bx - 8},${by - 8 + Math.sin(t * 6 + i) * 3} ${bx},${by} Q${bx + 8},${by - 8 + Math.sin(t * 6 + i) * 3} ${bx + 16},${by}`} fill="none" stroke="#0B0E14" strokeWidth={3} transform={`translate(${(t - 18) * 14} 0)`} />)}
              </g>
              <path transform="translate(70 668) scale(1.6)" d="M0,-6 C-4,-14 -16,-12 -16,-3 C-16,6 -6,11 0,17 C6,11 16,6 16,-3 C16,-12 4,-14 0,-6 Z" fill={p(t, ws(4, 11), ws(4, 11) + 0.2) > 0 ? C.b3 : 'none'} stroke={C.glow} strokeWidth={2} />
            </svg>
            <div style={{position: 'absolute', left: 120, top: 668 - 0.863 * 52 + 16, fontFamily: SANS, fontWeight: 600, fontSize: 52, color: TX, display: 'flex', alignItems: 'baseline', gap: 14}}>
              <Slot v={1284 * p(t, ws(4, 11) - 0.1, ws(4, 11) + 1.0, outE)} max={1284} /><span style={{fontWeight: 500, fontSize: 34, color: SUB}}>likes</span>
            </div>
          </div>
          {/* hearts floating up */}
          <svg width={1} height={1} style={svgAbs}>
            {range(12).map((i) => { const t0 = ws(4, 11) + i * 0.09; const k = t - t0; if (k < 0 || k > 1.6) return null; return <path key={i} transform={`translate(${330 + hash(i) * 120 + Math.sin(k * 4 + i) * 20} ${1300 - k * 420}) scale(${0.9 + hash(i * 2) * 0.6})`} d="M0,-6 C-4,-14 -16,-12 -16,-3 C-16,6 -6,11 0,17 C6,11 16,6 16,-3 C16,-12 4,-14 0,-6 Z" fill={C.b3} opacity={(1 - k / 1.6) * 0.9} />; })}
          </svg>
        </div>}
        {show(17.8, 21.2) && H('h8')}

        {/* ===== E3: the watch is for the meeting */}
        {show(20.2, 23.6) && <div style={{position: 'absolute', left: E3.x, top: E3.y}}>
          <svg width={1} height={1} style={svgAbs}><g transform="translate(540 1000)"><Watch u={1} t={t} s={1.75} glint={p(t, 21.0, 21.8, inOut)} /></g></svg>
          <div style={{...glass, left: 170, top: 1390, width: 740, height: 130, borderRadius: 30, ...reveal(t, ws(4, 17) - 0.35, 0.5), transform: `translateX(${80 * (1 - p(t, ws(4, 17) - 0.35, ws(4, 17) + 0.3, outE))}px)`}}>
            <div style={{position: 'absolute', left: 36, top: 41, width: 48, height: 48, borderRadius: 14, background: C.b3, boxShadow: '0 0 24px rgba(57,125,255,.6)'}} />
            <Tx x={110} base={84} size={40} w={600}>10:00</Tx>
            <Tx x={236} base={84} size={40} w={500} color={SUB}>Client meeting</Tx>
          </div>
        </div>}
        {show(20.2, 23.6) && H('h9')}

        {/* ===== E4: nobody is watching; every seat is paying for its own car */}
        {show(22.5, 28.2) && <div style={{position: 'absolute', left: E4.x, top: E4.y}}>
          <svg width={1} height={1} style={svgAbs}>
            {SEATS_E.map((s, i) => { const off = 24.55 + s.r * 0.12 + hash(i * 3.7) * 0.25; const lit = 1 - p(t, off, off + 0.25); const fl = t > off - 0.1 && t < off + 0.1 ? 0.5 + 0.5 * Math.sin(t * 90 + i) : 1; return <Seat key={i} x={s.x} y={s.y} s={s.s} lit={lit * fl} o={p(t, 22.8, 23.4)} />; })}
            {SEATS_E.map((s, i) => { if (hash(i * 9.7) < 0.38) return null; const tp = 25.95 + hash(i * 5.1) * 1.0; const k = p(t, tp, tp + 0.3, back); if (k <= 0) return null; const w = 190 * s.s, hh = 50 * s.s; return (
              <g key={'p' + i} transform={`translate(${s.x} ${s.y - 130 * s.s}) scale(${0.6 + 0.4 * k})`} opacity={clamp(k * 2)}>
                <rect x={-w / 2} y={-hh / 2} width={w} height={hh} rx={hh / 2} fill="rgba(31,39,56,.95)" stroke="rgba(141,181,255,.55)" strokeWidth={2} />
                <CarGlyph x={-w / 2 + 30 * s.s} y={2 * s.s} s={1.2 * s.s} />
                <text x={10 * s.s} y={9 * s.s} textAnchor="middle" fontFamily="InterTightR" fontWeight={600} fontSize={25 * s.s} fill={TX}>−£389</text>
              </g>); })}
          </svg>
        </div>}
        {show(22.5, 28.2) && <>{H('h10')}{H('h11')}</>}

        {/* ===== F: your real numbers don't move */}
        {show(27.0, 33.0) && <div style={{position: 'absolute', left: SF.x, top: SF.y}}>
          <div style={{...glass, left: m.cardF.x, top: m.cardF.y, width: m.cardF.w, height: m.cardF.h, ...reveal(t, 27.6, 0.6), transform: tiltCss(m.cardF.rx, m.cardF.ry, m.cardF.rz)}}>
            {m.rowsF.map((r, i) => (
              <div key={i}>
                {i > 0 && <div style={{position: 'absolute', left: 60, right: 60, top: r.y - 20, height: 1.5, background: 'rgba(201,209,222,.1)', opacity: p(t, 27.9, 28.4)}} />}
                <Tx x={60} base={r.y + 50} size={34} w={500} color={SUB} style={reveal(t, 27.95 + i * 0.14, 0.45)}>{r.label}</Tx>
                <svg width={900} height={900} style={{position: 'absolute', left: 0, top: 0}}><line x1={m.chartX0} y1={r.line} x2={m.chartX1} y2={r.line} stroke="rgba(201,209,222,.12)" strokeWidth={1.5} strokeDasharray="4 8" opacity={p(t, 28.1 + i * 0.14, 28.6 + i * 0.14)} /></svg>
                <Tx x={60} base={r.y + 110} size={84} w={300} color={i === 2 ? '#9AA6BC' : TX} right style={reveal(t, r.t - 0.1, 0.4)}>{r.val}</Tx>
              </div>
            ))}
            <svg width={m.cardF.w} height={m.cardF.h} style={{position: 'absolute', left: 0, top: 0}}>
              {[[29.62, 30.22, 0], [30.32, 30.95, 1], [31.15, 31.85, 2]].map(([a, b, r]) => { const u = p(t, a, b, (x) => x); if (u <= 0) return null; const pts = range(41).filter((j) => j / 40 <= u + 1e-6).map((j) => `${lerp(m.chartX0, m.chartX1, j / 40)},${r === 2 ? m.payY(j / 40) : m.rowsF[r].line}`); return (
                <polyline key={r} points={pts.join(' ')} fill="none" stroke={r === 2 ? '#6B7891' : C.b3} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" style={r === 2 ? undefined : {filter: 'drop-shadow(0 0 8px rgba(57,125,255,.7))'}} />); })}
            </svg>
          </div>
        </div>}
        {show(27.0, 33.0) && H('h12')}

        {/* ===== G: the same pay, the same key for ten years, coins growing quietly; then the pressure */}
        {show(31.8, 59) && <div style={{position: 'absolute', left: SG.x, top: SG.y, ...(t > 58.0 ? fadeOut(t, 58.05, 0.45) : {})}}>
          {t < 36.4 && m.payCards.map((pc, i) => { const a = 32.55 + i * 0.3; return (
            <div key={i} style={{...glass, left: pc.x - 220, top: pc.y - 140, width: 440, height: 280, borderRadius: 36, ...reveal(t, a, 0.55), ...(t > 35.8 ? fadeOut(t, 35.85 + i * 0.08, 0.4) : {})}}>
              <Tx x={40} base={80} size={30} w={500} color={SUB}>Monthly pay</Tx>
              <Tx x={40} base={200} size={96} w={300}>£2,800</Tx>
              <div style={{position: 'absolute', right: 34, top: 36, width: 44, height: 44, borderRadius: 22, border: `2.5px solid ${C.glow}`, opacity: p(t, 33.45 + i * 0.7, 33.7 + i * 0.7), background: `rgba(57,125,255,${0.8 * p(t, 33.45 + i * 0.7, 33.7 + i * 0.7)})`}} />
            </div>); })}
          {show(35.9, 38.4) && (
            <svg width={1} height={1} style={svgAbs}>
              <g transform="translate(540 1190)" opacity={1 - p(t, 37.9, 38.3, inOut)}>
                <Draw d="M-150,0 A60,60 0 1 1 -30,0 A60,60 0 1 1 -150,0 M-30,0 L170,0 L170,34 M120,0 L120,26 M80,0 L80,30" u={p(t, 35.95, 36.6, inOut)} w={5} />
                <Draw d="M-200,0 A110,110 0 1 1 -90,110" u={p(t, 36.1, 36.7, inOut)} w={3} c="rgba(201,209,222,.6)" glow={0.2} />
              </g>
            </svg>
          )}
          {show(35.9, 38.4) && <div style={{position: 'absolute', left: 140, width: 800, textAlign: 'center', top: 820, fontFamily: SANS, fontWeight: 300, fontSize: 170, color: TX, letterSpacing: '-0.02em', ...reveal(t, 36.2, 0.5), ...(t > 37.9 ? fadeOut(t, 37.9, 0.4) : {})}}>
            <Slot v={2026 + 10 * p(t, 36.95, 37.75, inOut)} max={2036} comma={false} />
          </div>}
          {/* the column */}
          {t > 37.9 && <CoinColumn t={t} x={540} base={FLOOR} n={nG} glow={0.5} sc={1.15} dropIn={!(t > 48.6 && t < 52.2)} ejectFrom={34} ejectT={(j) => 48.7 + 3.1 * einv(squeezeE, clamp((34 - j) / 22))} />}
          {/* the house front: lands on the coins, presses them down, then falls flat */}
          {t > 44.6 && t < 55.4 && (
            <Facade t={t} cx={540} base={lerp(-900, topG, fDrop)} rx={fallX} sc={0.62} o={1 - p(t, 54.7, 55.2)} sheen={squeeze} lit={0.7 + 0.3 * squeeze} />
          )}
        </div>}
        {show(31.8, 59) && <>{H('h13')}{H('h14')}{H('h15')}{H('h16')}{H('h17')}{H('h18')}{H('h19')}{H('h20')}</>}

      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* soft light, once per frame through the same camera (soft gradients must not be multi-sampled: they band) */
const GlowLayer: React.FC<{t: number; m: Film}> = ({t, m}) => {
  const c = cam(t);
  const cone = p(t, 11.95, 12.6) * (1 - p(t, 15.55, 15.8));
  const sweep = t > 23.6 && t < 25.6 ? p(t, 23.7, 25.4, inOut) : -1;
  const beamG = t > 40.6 && t < 43.0 ? p(t, 40.7, 42.9, inOut) : -1;
  return (
    <AbsoluteFill style={{filter: c.b > 0.2 ? `blur(${c.b}px)` : undefined, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <AbsoluteFill style={{transformOrigin: '540px 960px', transform: `scale(${c.z}) rotate(${c.r}deg) translate(${540 - c.x}px, ${960 - c.y}px)`}}>
        <svg width={1} height={1} style={svgAbs}>
          <defs>
            <linearGradient id="coneG" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.4} /><stop offset={1} stopColor="#397DFF" stopOpacity={0.04} /></linearGradient>
            <radialGradient id="poolG"><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.35} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></radialGradient>
          </defs>
          {cone > 0.01 && <g opacity={cone}>
            <path d={`M${m.lamp.x - 30},${m.lamp.y} L${m.lamp.x + 30},${m.lamp.y} L${SD.x + 1060},${SD.y + FLOOR} L${SD.x + 20},${SD.y + FLOOR} Z`} fill="url(#coneG)" style={{filter: 'blur(10px)'}} />
            <ellipse cx={SD.x + 540} cy={SD.y + FLOOR} rx={560} ry={70} fill="url(#poolG)" />
          </g>}
          {sweep >= 0 && <g opacity={Math.sin(Math.PI * sweep) * 0.9}>
            <path d={`M${E4.x + 540 - 20},${E4.y + 640} L${E4.x + 540 + 20},${E4.y + 640} L${E4.x + 180 + 720 * sweep + 160},${E4.y + 1700} L${E4.x + 180 + 720 * sweep - 160},${E4.y + 1700} Z`} fill="url(#coneG)" style={{filter: 'blur(12px)'}} />
          </g>}
          {beamG >= 0 && <g opacity={Math.sin(Math.PI * beamG) * 0.8}>
            <path d={`M${SG.x + 540 - 20},${SG.y + 300} L${SG.x + 540 + 20},${SG.y + 300} L${SG.x - 200 + 600 * beamG + 150},${SG.y + FLOOR} L${SG.x - 200 + 600 * beamG - 150},${SG.y + FLOOR} Z`} fill="url(#coneG)" style={{filter: 'blur(12px)'}} />
          </g>}
          {/* the coins' own quiet glow (G) */}
          {t > 38.2 && t < 58.6 && <ellipse cx={SG.x + 540} cy={SG.y + FLOOR - 300} rx={330} ry={520} fill="url(#poolG)" opacity={0.55 * p(t, 38.2, 40.0) * (1 - 0.5 * p(t, 48.7, 51.8)) * (1 - p(t, 58.0, 58.5))} />}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const LightLayer: React.FC<{t: number; m: Film}> = ({t, m}) => {
  const c = cam(t);
  const L = m.light(t);
  const trail = range(12).map((i) => m.light(t - i * 0.011));
  return (
    <AbsoluteFill style={{filter: c.b > 0.2 ? `blur(${c.b}px)` : undefined, pointerEvents: 'none'}}>
      <AbsoluteFill style={{transformOrigin: '540px 960px', transform: `scale(${c.z}) rotate(${c.r}deg) translate(${540 - c.x}px, ${960 - c.y}px)`}}>
        <LightSprite x={L.x} y={L.y} s={m.lightS(t) / Math.sqrt(c.z)} a={m.lightA(t)} trail={trail} id="main" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Looking: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const ready = useReelFonts();
  const m = useFilm(ready);

  /* motion blur only where the camera moves fast */
  const a = cam(t), b = cam(t - 1 / fps);
  const sp = Math.max(...[[540, 960], [60, 120], [1020, 1800]].map(([sx, sy]) => {
    const rr = (-a.r * Math.PI) / 180, dx = (sx - 540) / a.z, dy = (sy - 960) / a.z;
    const wx = a.x + dx * Math.cos(rr) - dy * Math.sin(rr), wy = a.y + dx * Math.sin(rr) + dy * Math.cos(rr);
    const r2 = (b.r * Math.PI) / 180, ux = (wx - b.x) * b.z, uy = (wy - b.y) * b.z;
    return Math.hypot(540 + ux * Math.cos(r2) - uy * Math.sin(r2) - sx, 960 + ux * Math.sin(r2) + uy * Math.cos(r2) - sy);
  }));
  const cut = Math.abs(t - 15.8) < 1 / fps;
  const samples = cut || sp < 1.5 ? 1 : Math.min(10, 2 + Math.ceil(sp / 6));
  const vx = Math.abs(a.x - b.x) * a.z, vy = Math.abs(a.y - b.y) * a.z, v = Math.hypot(vx, vy) || 1;
  const gap = samples > 1 ? Math.max(0, sp / (samples - 1) - 2) * 0.55 : 0;
  const dir: [number, number] = [(gap * vx) / v, (gap * vy) / v];

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={t} cam={skyCam} glow={{x: 540, y: 870, r: 560, a: 0.75 * p(t, LK.end, LK.end + 1)}} />
      <MotionBlur t={t} samples={samples} dir={dir}>{(tt) => <Scene t={tt} m={m} />}</MotionBlur>
      <GlowLayer t={t} m={m} />
      <LightLayer t={t} m={m} />
      <CrownOutro t={t} at={LK.end} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
