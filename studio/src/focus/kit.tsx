import React from 'react';
import {Glow, LG} from '../firsthour/lib';

/**
 * THE FOCUS OS — palette sampled from the guide PDF:
 * indigo-black #090A20 page ground, #151333 panels, deep violet #28106D / #1A0B45, violet #6640A6, lilac #6F5093
 * (target illustration), plum cards #532B49, pink link accent #C76BB0, lavender headings #DCD3F5, peach sunset #F4C2A4.
 */
export const C = {
  bg: '#090A20', bg2: '#0F1030', bg3: '#151333', ind: '#1A0B45', deep: '#28106D', vio: '#6640A6', vio2: '#8A5CD6', lil: '#6F5093',
  lav: '#B9A6E0', head: '#DCD3F5', pink: '#C76BB0', pink2: '#E58AC0', plum: '#532B49', plum2: '#6A3A5E', white: '#FDF8FE',
  peach: '#F4C2A4', sil: '#05051A', dim: '#3A3766', mute: '#8C86B0', hot: '#E0457B',
};
export const FONT = '"Plus Jakarta Sans", sans-serif';
export const GRAD_CSS = `linear-gradient(100deg, ${C.head} 0%, ${C.pink2} 55%, ${C.pink} 100%)`;
export const W = 1080;
export const H = 1920;

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 700, c = C.head, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);
export const Bg: React.FC<{c: string}> = ({c}) => <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={c} />;
export const Sky: React.FC<{id: string; stops: [number, string, number?][]; h?: number}> = ({id, stops, h = H}) => (
  <>
    <defs><LG id={id} stops={stops} /></defs>
    <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={`url(#${id})`} />
  </>
);
export const NIGHT: [number, string][] = [[0, C.bg], [0.5, C.ind], [0.8, C.deep], [1, C.vio]];
export {Glow};

/** guide-style plum card */
export const Card: React.FC<{x: number; y: number; w: number; h: number; title?: string; sub?: string; o?: number; outline?: boolean}> = ({x, y, w, h, title, sub, o = 1, outline}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={outline ? 'none' : C.plum} stroke={outline ? C.lav : 'none'} strokeWidth={3} />
    {title && <Tx x={x + 34} y={y + 64} s={38} w={700} c={C.white} a="start">{title}</Tx>}
    {sub && <Tx x={x + 34} y={y + 112} s={26} w={500} c={C.lav} a="start">{sub}</Tx>}
  </g>
);

export const Badge: React.FC<{x: number; y: number; n: string | number; k?: number; r?: number}> = ({x, y, n, k = 1, r = 30}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={r} fill={C.hot} stroke={C.bg} strokeWidth={5} />
    <Tx x={0} y={r * 0.34} s={r * 0.9} w={800} c={C.white}>{n}</Tx>
  </g>
);
