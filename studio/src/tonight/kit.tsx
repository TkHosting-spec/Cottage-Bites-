import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * WIN TOMORROW TONIGHT — Morning Mastery guide palette (sampled from the PDF, as in Win the First Hour):
 * charcoal #171516 page ground, crimson #790709 cards with #C0302B edge, coral #F05A5A / #F65F62 icon discs,
 * orange #FC9539, amber #FDCE5C / #FFC46B window light, cover sky navy #01031C → pink #FD2759 → magenta #FD0482. Barlow.
 * No human figures (project rule): the story is told through rooms, objects, light and time.
 */
export const C = {
  char: '#171516', char2: '#211E1F', char3: '#2B2627',
  crimson: '#790709', crimson2: '#9A1416', edge: '#C0302B', coral: '#F65F62', coral2: '#F05A5A',
  orange: '#FC9539', amber: '#FDCE5C', amber2: '#FFC46B', pink: '#FD2759', magenta: '#FD0482',
  navy: '#01031C', blue: '#063F84', plum: '#3A0E3E', steel: '#3A4A63', ice: '#A9C4F5',
  white: '#F5F1EC', paper: '#F3E7DA', mute: '#9C9592', dim: '#5A5455',
};
export const W = 1080;
export const H = 1920;
export const FONT = 'Barlow, Helvetica, Arial, sans-serif';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const snap = Easing.bezier(0.3, 1.45, 0.5, 1);
export const p = (k: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((k - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hx(a);
  const B = hx(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`;
};

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 600, c = C.white, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);

/** Guide card: crimson fill, red edge, soft shadow */
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string; o?: number; children?: React.ReactNode}> = ({x, y, w, h, r = 22, fill = C.crimson, stroke = C.edge, o = 1, children}) => (
  <g opacity={o}>
    <rect x={x + 6} y={y + 18} width={w - 12} height={h} rx={r} fill="#000" opacity={0.45} filter="url(#tnBlur)" />
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={3} />
    {children}
  </g>
);

/** Guide icon disc (coral) */
export const Disc: React.FC<{x: number; y: number; r?: number; children?: React.ReactNode; o?: number; fill?: string}> = ({x, y, r = 34, children, o = 1, fill = C.coral}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}><circle r={r} fill={fill} />{children}</g>
);

export const Defs: React.FC = () => (
  <defs>
    <filter id="tnBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
    <filter id="tnSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={36} /></filter>
    <radialGradient id="tnSun"><stop offset={0} stopColor="#FFF0C8" /><stop offset={0.35} stopColor={C.amber} /><stop offset={0.7} stopColor={C.orange} /><stop offset={1} stopColor={C.pink} /></radialGradient>
    <radialGradient id="tnGlow"><stop offset={0} stopColor={C.orange} stopOpacity={0.55} /><stop offset={1} stopColor={C.orange} stopOpacity={0} /></radialGradient>
    <radialGradient id="tnLamp"><stop offset={0} stopColor={C.amber2} stopOpacity={0.7} /><stop offset={1} stopColor={C.amber2} stopOpacity={0} /></radialGradient>
    <radialGradient id="tnScreen"><stop offset={0} stopColor={C.ice} stopOpacity={0.55} /><stop offset={1} stopColor={C.ice} stopOpacity={0} /></radialGradient>
    <radialGradient id="tnMoon"><stop offset={0} stopColor="#FFFFFF" /><stop offset={1} stopColor="#D9DDE8" /></radialGradient>
    <linearGradient id="tnCard" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.crimson2} /><stop offset={1} stopColor={C.crimson} /></linearGradient>
    <linearGradient id="tnWarm" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.amber} /><stop offset={0.5} stopColor={C.orange} /><stop offset={1} stopColor={C.pink} /></linearGradient>
    <linearGradient id="tnHead" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.char} stopOpacity={0.94} /><stop offset={0.6} stopColor={C.char} stopOpacity={0.7} /><stop offset={1} stopColor={C.char} stopOpacity={0} /></linearGradient>
  </defs>
);
