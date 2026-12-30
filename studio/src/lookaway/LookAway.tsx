/* YOU STOPPED LOOKING (@themhos short, money habits). Motion after the client's viral reference: one endless canvas, glowing
 * outline objects in the centre, a camera that glides between them in a different direction each time (with real motion blur
 * on the moves), slow push-ins inside a scene, objects that carry over into the next scene (coins fall into the next shot, the
 * number card slides into the next), counters that roll. In the house look: banner stars, house palette, Inter Tight, crown
 * shutdown at the end. Objects only. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LiveSky, SHUT, ShutdownOutro, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as I from './icons';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, ease, outBack, hsh} = I;
type G = I.G;

/* ---------------------------------------------------------------- timing (from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const NL = (TL as number[][]).length;
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); let n = Number(nth || 1); const i = W[l].findIndex((w) => norm(w[0]) === s && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(NL - 1) + 0.95;
export const LOOKAWAY_SECONDS = AT + SHUT.end;
const sm = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const env = (t: number, a: number, b: number, e = 0.3) => sm(t, a, a + e) * (1 - sm(t, b - e, b));

/* ---------------------------------------------------------------- camera: one glide, a new direction each scene */
type Cam = {x: number; y: number; z: number};
const P = {A: [0, 0], B: [1400, 0], C: [1400, 2200], D: [0, 2200], E: [-1400, 2200], F: [-1400, 0], G: [-1400, -2200], H: [0, -2200], I: [0, -4400]} as const;
/* per line: where the camera sits (x, y, zoom). Between groups it pans (right, down, left, left, up, up, right, up); inside a
 * group it pushes in slowly. */
const CK: [number, number, number][] = [
  [0, 0, 1], [0, 70, 1.3],
  [1400, 0, 1],
  [1400, 2200, 1],
  [0, 2200, 1], [50, 2240, 1.24],
  [-1400, 2200, 1],
  [-1400, 0, 1], [-1460, 40, 1.2],
  [-1400, -2200, 1],
  [0, -2200, 1], [0, -2120, 1.15],
  [-384, -4500, 2.4], [0, -4420, 0.92],
];
const SAME = (i: number) => i > 0 && (i === NL - 1 || Math.hypot(CK[i][0] - CK[i - 1][0], CK[i][1] - CK[i - 1][1]) < 500);
const cam = (t: number): Cam => {
  let x = CK[0][0], y = CK[0][1], z = CK[0][2];
  for (let i = 1; i < NL; i++) {
    let a = SAME(i) ? LS(i) - 0.35 : LE(i - 1) - 0.12, b = SAME(i) ? a + 1.5 : a + 0.9;
    if (i === NL - 1) { a = LS(NL - 2) + 0.5; b = LE(NL - 2) + 0.5; } // the scale reveal: from one week to all of them
    const u = sm(t, a, b);
    x = mix(x, CK[i][0], u); y = mix(y, CK[i][1], u); z = mix(z, CK[i][2], u);
  }
  // never static: a slow creep forward plus an organic float
  const creep = 1 + 0.035 * ((t % 1000) / 60);
  return {x: x + Math.sin(t * 0.41) * 14 + Math.sin(t * 1.07) * 4, y: y + Math.cos(t * 0.33) * 11, z: 1.12 * z * (1 + Math.sin(t * 0.27) * 0.008) * Math.min(creep, 1.04)};
};

/* ---------------------------------------------------------------- the scenes (world units; each group around its centre) */
const app = (t: number, a0: number, a1: number) => sm(t, a0, a1);
const grpA = (g: G, t: number) => {
  const [cx, cy] = P.A; const a = app(t, 0.0, 0.6) * (1 - sm(t, LE(1) + 0.6, LE(1) + 1.2)); if (a <= 0.003) return;
  const py = cy + 110;
  I.spot(g, cx, cy + 500, 760, a);
  I.phone(g, cx, py, 400, 780, a);
  // home screen: faint apps, the banking app lit, a badge that keeps counting up while it is ignored
  const home = 1 - sm(t, LS(1) - 0.2, LS(1) + 0.4);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = cx + (c - 1) * 110, y = py - 170 + r * 110;
    if (r === 0 && c === 1) continue;
    I.ink(g, a * 0.32 * home, 4); I.rr(g, x - 38, y - 38, 76, 76, 18); g.stroke();
  }
  const bx = cx, by = py - 170;
  I.ink(g, a * home, 5, true); I.rr(g, bx - 44, by - 44, 88, 88, 20); g.stroke(); I.bank(g, bx, by, 0.72, a * home, true);
  const n = 1 + (t > wd(0, 'still') ? 1 : 0) + (t > wd(0, 'open') ? 1 : 0) + (t > LE(0) ? 1 : 0);
  I.badge(g, bx + 44, by - 44, 22, String(n), a * home * sm(t, 0.5, 0.9));
  const ca = a * sm(t, 0.2, 0.7) * (1 - sm(t, LS(1) - 0.5, LS(1) - 0.1));
  I.label(g, 'Unopened', cx, cy - 540, ca, 28, true); I.txt(g, String(n), cx, cy - 440, 130, ca, {w: 300});
  I.label(g, 'Banking', bx, by + 70, a * home * 0.9, 22);
  // line 1: the balance, guessed: digits that never settle
  const gs = sm(t, LS(1) - 0.1, LS(1) + 0.5) * a;
  if (gs > 0.003) {
    I.label(g, 'Balance', cx, py - 120, gs, 24);
    const k = Math.floor(t / 0.075), d = (j: number) => String(Math.floor(hsh(k * 7.3 + j * 3.1) * 10));
    const s = `$${d(1)},${d(2)}${d(3)}${d(4)}`;
    g.save(); const see = sm(t, wd(1, 'see') - 0.1, wd(1, 'see') + 0.5); g.filter = `blur(${(3 + 5 * see).toFixed(1)}px)`;
    I.txt(g, s, cx, py - 40, 92, gs * (1 - 0.35 * see), {w: 600}); g.restore();
    I.eye(g, cx, py + 150, 0.9, mix(0.55, 0.06, sm(t, wd(1, 'see') - 0.2, wd(1, 'see') + 0.4)), gs, -0.6);
  }
};
const STACK_B = (k: number): [number, number] => [P.B[0], P.B[1] + 456 - k * 30];
const STACK_C = (k: number): [number, number] => [P.C[0] - 220, P.C[1] + 456 - k * 30];
const grpB = (g: G, t: number) => {
  const [cx, cy] = P.B; if (t < LE(1) - 0.6 || t > LE(3) + 1.5) return; const a = 1;
  I.spot(g, cx, cy + 500, 700, a);
  const paid = wd(2, 'paid');
  const v = 2400 * ease((t - paid + 0.1) / 0.9);
  I.label(g, 'Payday', cx, cy - 540, a * sm(t, LS(2) - 0.4, LS(2)), 28, true);
  I.txt(g, I.money(Math.round(v / 10) * 10), cx, cy - 440, 130, a * sm(t, LS(2) - 0.5, LS(2) - 0.1), {w: 600});
  I.rays(g, cx, cy - 440, 170, (t - paid - 0.85) / 0.7, a);
  // three days, lit one by one
  const dA = sm(t, wd(2, 'about') - 0.3, wd(2, 'about') + 0.2);
  I.label(g, 'Day', cx, cy - 210, a * dA, 24);
  for (let k = 0; k < 3; k++) {
    const lit = sm(t, wd(2, 'three') - 0.1 + k * 0.28, wd(2, 'three') + 0.15 + k * 0.28);
    I.dayTile(g, cx + (k - 1) * 170, cy - 100, 1, String(k + 1), a * dA, lit);
  }
  // the coins drop in on "paid" (they fall on into the next shot)
  const fall = t > LE(2) - 0.15;
  for (let k = 0; k < 10; k++) {
    if (fall) continue;
    const d = ease((t - paid - k * 0.07) / 0.35); if (d <= 0) continue;
    const [x, y] = STACK_B(k); I.coin(g, x, y - (1 - d) * 380, 92, a * d);
  }
  const rich = wd(2, 'rich');
  for (let k = 0; k < 5; k++) { const u = (t - rich - k * 0.09) / 0.9; if (u > 0 && u < 1 && !fall) I.star4(g, cx + (hsh(k) - 0.5) * 300, cy + 140 + hsh(k + 9) * 160 - u * 60, 14 + 10 * hsh(k + 3), Math.sin(u * Math.PI)); }
};
const grpC = (g: G, t: number) => {
  const [cx, cy] = P.C; if (t < LE(2) - 0.3 || t > LE(3) + 1.6) return; const a = 1;
  I.spot(g, cx - 220, cy + 500, 560, a); I.spot(g, cx + 200, cy + 500, 560, a * sm(t, wd(3, 'maths') - 0.6, wd(3, 'maths')));
  const tw = wd(3, 'twenty'), drain = ease((t - tw + 0.1) / 1.3);
  I.label(g, 'Day 20', cx, cy - 540, a * sm(t, LS(3) - 0.2, LS(3) + 0.2), 28, true);
  I.txt(g, I.money(Math.round(mix(2400, 43, drain))), cx, cy - 440, 130, a * sm(t, LS(3) - 0.3, LS(3) + 0.1), {w: 600});
  // the coins from payday fall down into this shot, then leave one by one as the balance drains
  const t0 = LE(2) - 0.15, keep = 10 - Math.round(9 * drain);
  for (let k = 0; k < 10; k++) {
    const u = ease((t - t0 - k * 0.045) / 0.85);
    const [xb, yb] = STACK_B(k), [xc, yc] = STACK_C(k);
    const out = k >= keep ? sm(t, tw + (9 - k) * 0.11, tw + (9 - k) * 0.11 + 0.25) : 0;
    I.coin(g, mix(xb, xc, u), mix(yb, yc, u) - out * 60, 92, a * (1 - out));
  }
  // the checkout: a basket and a receipt that keeps printing, the maths floating around it
  const ck = wd(3, 'checkout'), mt = wd(3, 'maths');
  const bA = sm(t, mt - 0.6, mt - 0.1);
  I.basket(g, cx + 200, cy + 408, 1.1, a * bA);
  const h = 340 * ease((t - mt + 0.2) / 1.2);
  if (h > 10) I.receipt(g, cx + 200, cy - 190, 220, h, a * bA);
  ['+', '−', '×', '='].forEach((s, k) => { const u = (t - mt - k * 0.16) / 1.6; if (u > 0) I.txt(g, s, cx + 200 + [-170, 160, -150, 170][k], cy - 120 + k * 90 - u * 30, 60, a * Math.min(1, u * 4) * (1 - sm(t, ck + 0.9, ck + 1.4)), {w: 300, blue: k === 3}); });
};
const CARD_D: [number, number] = [P.D[0] + 220, P.D[1] + 80];
const CARD_E: [number, number] = [P.E[0], P.E[1] - 20];
const numberCard = (g: G, x: number, y: number, a: number, dim: number, blur: number) => {
  I.ink(g, a, 6); I.rr(g, x - 160, y - 90, 320, 180, 28); I.fillDark(g, a); I.ink(g, a, 6); g.stroke();
  g.save(); if (blur > 0.05) g.filter = `blur(${(blur * 6).toFixed(1)}px)`;
  I.txt(g, '$43', x, y + 4, 96, a * (1 - 0.45 * dim), {w: 600}); g.restore();
};
const grpD = (g: G, t: number) => {
  const [cx, cy] = P.D; if (t < LE(3) - 0.4 || t > LE(5) + 1.4) return;
  // line 4: a wallet that is fine, a tick on "not bad"
  const wA = sm(t, LS(4) - 0.5, LS(4)) * (1 - sm(t, LS(5) - 0.3, LS(5) + 0.2));
  I.spot(g, cx, cy + 500, 760, sm(t, LS(4) - 0.6, LS(4)) * (1 - sm(t, LE(5) + 0.4, LE(5) + 1.2)));
  if (wA > 0.003) { I.wallet(g, cx, cy + 375, 1.45, wA); I.tick(g, cx, cy + 90, 1.4, (t - wd(4, 'not')) / 0.6, wA); }
  // line 5: an eye that looks away from the number
  const eA = sm(t, LS(5) - 0.2, LS(5) + 0.3) * (1 - sm(t, LE(5) + 0.2, LE(5) + 0.8));
  if (eA > 0.003) {
    const av = sm(t, wd(5, 'avoiding') - 0.1, wd(5, 'avoiding') + 0.5);
    I.eye(g, cx - 230, cy + 80, 1.4, mix(1, 0.7, av), eA, mix(0, -0.55, av));
  }
  if (t < LE(5) - 0.15) { const cA = sm(t, wd(5, 'number') - 0.3, wd(5, 'number') + 0.2); if (cA > 0.003) numberCard(g, CARD_D[0], CARD_D[1], cA, sm(t, wd(5, 'bad') - 0.2, wd(5, 'bad') + 0.4), sm(t, wd(5, 'bad') - 0.2, wd(5, 'bad') + 0.5)); }
};
const grpE = (g: G, t: number) => {
  const [cx, cy] = P.E; if (t < LE(5) - 0.3 || t > LE(6) + 1.5) return;
  // the number card slides over from the last shot into a dashed frame, a lock closes on "look"
  const t0 = LE(5) - 0.15, u = ease((t - t0) / 0.95);
  numberCard(g, mix(CARD_D[0], CARD_E[0], u), mix(CARD_D[1], CARD_E[1], u), 1, 1 - 0.4 * u, 1 - 0.6 * u);
  const fA = sm(t, LS(6) - 0.1, LS(6) + 0.4);
  I.spot(g, cx, cy + 500, 760, sm(t, LE(5) - 0.4, LE(5) + 0.4));
  if (fA > 0.003) { I.ink(g, fA * 0.7, 4); g.setLineDash([16, 14]); I.rr(g, cx - 230, cy - 160, 460, 280, 34); g.stroke(); g.setLineDash([]); }
  const lk = wd(6, 'look');
  I.lock(g, cx, cy - 230, 1.15, sm(t, lk - 0.15, lk + 0.25), fA, t > lk);
  // the change slider: the knob tries to move and springs back
  const ch = wd(6, 'change'), tr = t - ch;
  const push = tr > 0 ? Math.sin(Math.min(tr, 0.9) / 0.9 * Math.PI) * 46 * Math.exp(-tr * 0.6) : 0;
  const sA = sm(t, LS(6) + 0.1, LS(6) + 0.5);
  I.label(g, 'Change', cx, cy + 260, sA, 24);
  I.ink(g, sA * 0.4, 6); g.beginPath(); g.moveTo(cx - 200, cy + 330); g.lineTo(cx + 200, cy + 330); g.stroke();
  I.ink(g, sA, 6); g.beginPath(); g.moveTo(cx - 150, cy + 306); g.lineTo(cx - 150, cy + 354); g.stroke();
  I.ink(g, sA, 6, true); g.beginPath(); g.arc(cx - 190 + push, cy + 330, 22, 0, Math.PI * 2); I.fillDark(g, sA); I.ink(g, sA, 6, true); g.stroke();
};
const grpF = (g: G, t: number) => {
  const [cx, cy] = P.F; if (t < LE(6) - 0.3 || t > LE(8) + 1.5) return;
  const a = sm(t, LS(7) - 0.6, LS(7) - 0.1);
  const sh = sm(t, LS(8) - 0.3, LS(8) + 0.6);
  const x = cx - 150 * sh, s = mix(1.7, 1.35, sh), y = cy + 500 - 86 * s;
  I.spot(g, x, cy + 500, 700, a);
  I.cup(g, x, y, s, a, t);
  I.label(g, 'A coffee', cx, cy - 540, a, 28, true); I.txt(g, '$4.50', cx, cy - 440, 130, a, {w: 600});
  // "I'm not going to tell you to skip the coffee": the cross starts and takes itself back
  const sk = wd(7, 'skip'), cr = ease((t - sk + 0.1) / 0.45) * (1 - sm(t, LE(7) - 0.25, LE(7) + 0.25));
  I.cross(g, x, y, 3.2, cr, a * 0.9, 10);
  I.tick(g, cx + 230, y - 40, 1.6, (t - wd(8, 'never') + 0.1) / 0.7, a);
};
const SUB = [[-115, -150, '$9.99'], [115, -150, '$15.99'], [-115, 100, '$7.99'], [115, 100, '$11.99']] as const;
const grpG = (g: G, t: number) => {
  const [cx, cy] = P.G; if (t < LE(8) - 0.3 || t > LE(9) + 1.5) return;
  const f4 = wd(9, 'four');
  I.spot(g, cx, cy + 500, 760, sm(t, LE(8) - 0.3, LE(8) + 0.5));
  let total = 0;
  SUB.forEach(([dx, dy, pr], k) => {
    const t0 = f4 - 0.25 + k * 0.17, u = clamp((t - t0) / 0.55); if (u <= 0) return;
    const d = outBack(u), rot = (1 - ease(u)) * (k % 2 ? -0.9 : 0.8);
    I.subTile(g, cx + dx, cy + dy - (1 - d) * 900, 1, k, 1, rot);
    I.txt(g, pr, cx + dx, cy + dy + 108, 30, ease(u * 1.6 - 0.6), {w: 600});
    total += [9.99, 15.99, 7.99, 11.99][k] * ease(clamp((t - t0 - 0.3) / 0.5));
  });
  const cA = sm(t, f4 - 0.4, f4);
  I.label(g, 'Every month', cx, cy - 560, cA, 26, true);
  I.txt(g, I.money(total, 2), cx, cy - 460, 120, cA, {w: 600});
  // the card that gets declined
  const bl = wd(9, 'balance'), dc = wd(9, 'declined');
  const cu = ease((t - bl + 0.2) / 0.6);
  if (cu > 0) {
    const shake = t > dc ? Math.sin((t - dc) * 60) * 14 * Math.exp(-(t - dc) * 6) : 0;
    const x = cx + (1 - cu) * 700 + shake;
    I.bankCard(g, x, cy + 380, 380, cu);
    I.cross(g, x + 190, cy + 270, 0.9, (t - dc) / 0.35, cu, 10);
  }
};
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const TIMER: [number, number] = [P.H[0], P.H[1] + 100];
const grpH = (g: G, t: number) => {
  const [cx, cy] = P.H; if (t < LE(9) - 0.3 || t > LE(11) + 1.5) return;
  const rowA = sm(t, LS(10) - 0.6, LS(10)) * (1 - sm(t, LS(11) - 0.3, LS(11) + 0.3));
  I.spot(g, cx, cy + 500, 760, sm(t, LE(9) - 0.3, LE(9) + 0.5) * (1 - sm(t, LE(11) + 0.4, LE(11) + 1.2)));
  const wk = wd(10, 'week'), sd = wd(10, 'same'), fv = wd(10, 'five');
  DAYS.forEach((d, k) => { const u = sm(t, LS(10) - 0.6 + k * 0.05, LS(10) - 0.1 + k * 0.05); I.dayTile(g, cx + (k - 3) * 128, cy - 330, 0.95, d, rowA * u, k === 6 ? sm(t, wk - 0.1, wk + 0.3) : 0); });
  I.tick(g, cx + 3 * 128, cy - 200, 0.9, (t - sd + 0.05) / 0.5, rowA, false);
  // five minutes on a timer, which becomes the phone with the balance in plain sight
  const tA = sm(t, fv - 0.4, fv);
  const ph = sm(t, LS(11) - 0.3, LS(11) + 0.6);
  const [tx, ty] = TIMER;
  if (tA > 0.003) {
    const r = mix(150, 0, ph);
    if (r > 4) {
      I.ring(g, tx, ty, r, ease((t - fv) / 3.2), tA * (1 - ph));
      const left = Math.max(0, 300 - Math.floor(clamp((t - fv) / 3.2) * 300 * 0.06) * 1);
      I.txt(g, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, tx, ty, 64 * (1 - ph), tA * (1 - ph), {w: 300});
    }
  }
  if (ph > 0.003) {
    I.phone(g, tx, ty, mix(300, 420, ph), mix(300, 800, ph), ph);
    const sh = sm(t, LS(11) + 0.2, LS(11) + 0.7);
    I.eye(g, tx, ty - 250, 0.8, sh, sh);
    I.label(g, 'Balance', tx, ty - 60, sh, 24);
    I.txt(g, '$1,284', tx, ty + 30, 96, sh, {w: 600});
    I.tick(g, tx, ty + 210, 1.1, (t - wd(11, 'know') + 0.1) / 0.6, sh);
  }
};
const WEEKS = 52, COLS = 13;
const weekXY = (k: number): [number, number] => [P.I[0] + ((k % COLS) - (COLS - 1) / 2) * 64, P.I[1] - 100 + Math.floor(k / COLS) * 76];
const grpI = (g: G, t: number) => {
  const [cx, cy] = P.I; if (t < LE(11) - 0.3) return;
  const a = sm(t, LS(12) - 0.6, LS(12) - 0.1) * (1 - sm(t, AT - 0.4, AT + 0.4));
  I.spot(g, cx, cy + 500, 900, a);
  const fade = 1 - 0.8 * sm(t, LS(13) - 0.2, LS(13) + 0.5), cf = 1 - sm(t, LS(13) - 0.4, LS(13) + 0.1);
  const prog = clamp((t - LS(12) - 0.1) / (LE(12) - LS(12) + 0.2));
  const wk = Math.max(1, Math.min(WEEKS, Math.ceil(prog * WEEKS)));
  I.label(g, 'Weeks you looked', cx, cy - 560, a * cf, 26, true);
  I.txt(g, String(wk), cx, cy - 460, 130, a * cf, {w: 300});
  // one week, then the camera pulls back to all of them: a year of five-minute looks
  for (let k = 0; k < WEEKS; k++) {
    const [x, y] = weekXY(k), on = clamp(prog * WEEKS - k);
    I.dayTile(g, x, y, 0.5, '', a * fade * (0.3 + 0.7 * clamp(on * 3)), on > 0.5 ? 1 : 0);
    if (on > 0.5) I.tick(g, x, y, 0.5, 1, a * fade, false);
  }
  // line 13: the eye opens, and its pupil is the brand star
  const eA = sm(t, LS(13) - 0.2, LS(13) + 0.3) * (1 - sm(t, AT - 0.5, AT + 0.3));
  if (eA > 0.003) {
    const op = sm(t, LS(13), wd(13, 'looking') + 0.2);
    I.eye(g, cx, cy + 40, 1.7, op, eA, 0, sm(t, wd(13, 'away') - 0.2, wd(13, 'away') + 0.4));
  }
};
const GROUPS = [grpA, grpB, grpC, grpD, grpE, grpF, grpG, grpH, grpI];

/* ---------------------------------------------------------------- the world, with motion blur on fast camera moves */
const drawWorld = (g: G, t: number) => {
  const c = cam(t);
  g.setTransform(c.z, 0, 0, c.z, 540 - c.x * c.z, 960 - c.y * c.z);
  for (const f of GROUPS) { g.save(); f(g, t); g.restore(); I.noGlow(g); }
};
const World: React.FC<{t: number; ready: boolean}> = ({t, ready}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const off = useMemo(() => (typeof document === 'undefined' ? null : document.createElement('canvas')), []);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !ready || !off) return;
    const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    if (t >= AT + 0.5) return;
    const a = cam(t), b = cam(t + 1 / 60);
    const speed = Math.hypot((b.x - a.x) * a.z, (b.y - a.y) * a.z) + Math.abs(b.z - a.z) * 900;
    const n = Math.max(1, Math.min(7, Math.ceil(speed / 5)));
    if (n === 1) { drawWorld(g, t); return; }
    off.width = 1080; off.height = 1920; const o = off.getContext('2d')!;
    for (let k = 0; k < n; k++) {
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 1080, 1920);
      drawWorld(o, t - (k / n) * (1 / 60) * 1.6);
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 / (k + 1); g.drawImage(off, 0, 0); g.globalAlpha = 1;
    }
  }, [t, ready, off]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};

/* ---------------------------------------------------------------- headlines: say what the voice says, word by word */
type Cap = {l: number; rows: [string, string][][]; accent: string[]; out: number};
const CAPS: Cap[] = [
  {l: 1, rows: [[["You'd", "you'd"], ['rather', 'rather'], ['guess.', 'guess']]], accent: ['guess.'], out: LE(1) + 0.15},
  {l: 4, rows: [[["You're", "you're"], ['not', 'not'], ['bad', 'bad']], [['with', 'with'], ['money.', 'money']]], accent: ['money.'], out: LE(4) + 0.15},
  {l: 6, rows: [[['A', 'a'], ['number', 'number'], ['you', 'you#2']], [["won't", "won't"], ['look', 'look'], ['at.', 'at']]], accent: ['look'], out: LE(6) + 0.15},
  {l: 11, rows: [[['Just', 'just'], ['to', 'to'], ['know.', 'know']]], accent: ['know.'], out: LE(11) + 0.15},
  {l: 13, rows: [[['They', 'they'], ['stopped', 'stopped']], [['looking', 'looking'], ['away.', 'away']]], accent: ['away.'], out: AT - 0.3},
];
const Z = 104, FONT = `600 ${Z}px InterTightR`;
const Captions: React.FC<{t: number; ready: boolean}> = ({t, ready}) => {
  const laid = useMemo(() => (ready ? CAPS.map((cap) => cap.rows.flatMap((row, j) => {
    const sp = measure(' ', FONT), ww = row.map(([w]) => measure(w, FONT)), tot = ww.reduce((s, x) => s + x, 0) + sp * (row.length - 1);
    let x = 540 - tot / 2; const y = 300 + j * Z * 1.16;
    return row.map(([w, key], i) => { const o = {w, x: x + ww[i] / 2, y, at: wd(cap.l, key), acc: cap.accent.includes(w)}; x += ww[i] + sp; return o; });
  })) : []), [ready]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {laid.map((ws, ci) => {
        const o = sm(t, CAPS[ci].out, CAPS[ci].out + 0.45); if (o >= 1 || !ws.length || t < ws[0].at - 0.2) return null;
        return ws.map((w, i) => {
          const k = p(t, w.at - 0.08, w.at + 0.35, inOut); if (k <= 0) return null;
          return <text key={ci + '-' + i} x={w.x} y={w.y + (1 - k) * 18} textAnchor="middle" fontFamily="InterTightR" fontWeight={600} fontSize={Z} letterSpacing={-0.01 * Z}
            fill={w.acc ? C.glow : C.card} opacity={k * (1 - o)} style={{filter: `blur(${((1 - k) * 8 + o * 10).toFixed(2)}px) drop-shadow(0 0 18px rgba(${w.acc ? '57,125,255' : '141,181,255'},0.45))`}}>{w.w}</text>;
        });
      })}
    </svg>
  );
};

export const LookAway: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ready = useReelFonts();
  const tc = shutWarp(t, AT);
  const off = shutOff(t, AT);
  const skyCam = (tt: number) => { const c = cam(Math.min(tt, AT + 1)); return {x: c.x * 0.14, y: c.y * 0.14, z: (c.z - 1) * 0.35}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      <Captions t={t} ready={ready} />
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
