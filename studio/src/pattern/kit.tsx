import React from 'react';
import {Front, LG, Person, POSE, RG, clamp, hash, range} from '../firsthour/lib';
import {H, Scene, W} from '../shorts/Engine';

/**
 * WHY YOU KEEP SELF-SABOTAGING YOURSELF — palette sampled from the guide PDF:
 * charcoal page #191717 / #181616, panel #242323, card #2B2A2A, borders #4E4C4C, body grey #828282 / #979699,
 * headings #E8E7E6 / #F1F1F1, cover mist #DCDCDF → mountain greys #A7A8AD / #6E6F75 / #3E4048, peak #111318,
 * blue-grey #292C35, and the one warm note: the cover's sunset sun #FFE58A → #F7A440 → #E8713A.
 * Typography: Inter (titles) + wide expanded grotesk chapter heads (Archivo, stretch 125%), as in the guide.
 */
export const C = {
  char: '#191717', char2: '#211F1F', panel: '#242323', card: '#2B2A2A', edge: '#4E4C4C', grey: '#828282', grey2: '#979699', light: '#E8E7E6', white: '#F1F1F1',
  mist: '#DCDCDF', m1: '#A7A8AD', m2: '#6E6F75', m3: '#3E4048', peak: '#111318', blue: '#292C35', blue2: '#3A4050', steel: '#5A6272',
  sun1: '#FFE58A', sun2: '#F7A440', sun3: '#E8713A', ember: '#B9532A', sil: '#0C0B0C',
};
export const TITLE = 'Inter, sans-serif';
export const WIDE = 'Archivo, sans-serif';
export {Person, Front, POSE, LG, RG, clamp, hash, range, W, H};
export type {Scene};

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; f?: 'w' | 't'; children: React.ReactNode}> = ({x, y, s, w = 600, c = C.light, a = 'middle', ls = 0, o = 1, f = 'w', children}) => (
  <text x={x} y={y} fontFamily={f === 'w' ? WIDE : TITLE} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o} style={f === 'w' ? {fontStretch: '125%'} : undefined}>{children}</text>
);
export const Grad: React.FC<{id: string; stops: [number, string, number?][]}> = ({id, stops}) => (
  <>
    <defs><LG id={id} stops={stops} /></defs>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />
  </>
);
export const Glow: React.FC<{id: string; x: number; y: number; r: number; c: string; o?: number; ry?: number}> = ({id, x, y, r, c, o = 1, ry}) => (
  <>
    <defs><RG id={id} stops={[[0, c, 0.85], [0.4, c, 0.3], [1, c, 0]]} /></defs>
    <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} opacity={o} />
  </>
);
type WN = 'mist' | 'char' | 'night' | 'fog' | 'dusk' | 'ember' | 'steel' | 'dawn';
export const World: React.FC<{w: WN; id: string; lx?: number; ly?: number}> = ({w, id, lx = 540, ly = 700}) => {
  const S: Record<WN, [number, string][]> = {
    mist: [[0, '#F2F2F4'], [0.55, C.mist], [1, C.m1]],
    char: [[0, '#121010'], [1, C.panel]],
    night: [[0, '#0C0D12'], [0.6, C.blue], [1, C.blue2]],
    fog: [[0, '#8F939C'], [0.5, '#B4B7BE'], [1, '#6E727C']],
    dusk: [[0, '#2A2C36'], [0.55, '#5A5560'], [0.85, '#C77A55'], [1, '#F2A86A']],
    ember: [[0, '#0E0C0C'], [0.7, '#1E1817'], [1, '#3A2218']],
    steel: [[0, '#1A1D24'], [0.6, C.m3], [1, C.steel]],
    dawn: [[0, '#4A4E5A'], [0.5, '#9A9DA6'], [0.8, '#E8C9A0'], [1, '#FFE2B0']],
  };
  const G: Record<WN, [string, number]> = {
    mist: ['#FFFFFF', 0.6], char: [C.sun2, 0.12], night: ['#AEB6C8', 0.15], fog: ['#FFFFFF', 0.3], dusk: [C.sun1, 0.4], ember: [C.sun3, 0.3], steel: ['#C8CFDC', 0.2], dawn: [C.sun1, 0.5],
  };
  return (
    <>
      <Grad id={`${id}W`} stops={S[w]} />
      <Glow id={`${id}G`} x={lx} y={ly} r={900} c={G[w][0]} o={G[w][1]} />
    </>
  );
};
export const Range: React.FC<{seed: number; y: number; amp: number; fill: string; dx?: number; n?: number}> = ({seed, y, amp, fill, dx = 0, n = 9}) => {
  const pts = range(n + 1).map((i) => [-300 + (i / n) * (W + 600) + dx, y - amp * (0.3 + 0.7 * hash(seed + i * 3))]);
  const d = `M-400 ${H + 400} L` + pts.map(([x, yy], i) => (i ? `${x - 40} ${yy + amp * 0.25 * hash(seed + i)} L${x} ${yy}` : `${x} ${yy}`)).join(' L') + ` L${W + 400} ${H + 400}Z`;
  return <path d={d} fill={fill} />;
};
/** the cover: layered grey ranges in mist, the sunset sun, the lone figure on the dark peak */
export const Cover: React.FC<{u: number; sunY?: number; fig?: boolean; id: string; sunK?: number}> = ({u, sunY = 980, fig = true, id, sunK = 1}) => (
  <g>
    <World w="mist" id={id} lx={540} ly={sunY} />
    <defs><LG id={`${id}S`} stops={[[0, C.sun1], [0.55, C.sun2], [1, C.sun3]]} /></defs>
    <Range seed={3} y={780} amp={300} fill={C.m1} dx={-u * 10} />
    <circle cx={540} cy={sunY} r={190 * sunK} fill={`url(#${id}S)`} />
    <Range seed={9} y={1080} amp={360} fill={C.m2} dx={-u * 20} />
    <rect x={-400} y={1000} width={W + 800} height={160} fill="#E9E9EC" opacity={0.35} />
    <Range seed={17} y={1340} amp={340} fill={C.m3} dx={-u * 30} />
    <path d="M260 1920 L520 1180 L600 1170 L900 1920Z" fill={C.peak} />
    {fig && <Person x={556} y={1078} s={0.62} pose={POSE.stand} fill={C.sil} />}
  </g>
);
/** guide card: dark panel, thin border, wide heading */
export const Card: React.FC<{x: number; y: number; w: number; h: number; title?: string; sub?: string; ts?: number; o?: number; fill?: string}> = ({x, y, w, h, title, sub, ts = 32, o = 1, fill = C.card}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={C.edge} strokeWidth={2} />
    {title && <Tx x={x + 28} y={y + 24 + ts * 1.3} s={ts} c={C.light} a="start">{title}</Tx>}
    {sub && <Tx x={x + 28} y={y + 36 + ts * 2.5} s={ts * 0.62} w={400} c={C.grey} a="start" f="t">{sub}</Tx>}
  </g>
);
export const Tick: React.FC<{x: number; y: number; s?: number; k: number; c?: string; w?: number}> = ({x, y, s = 1, k, c = C.sun2, w = 9}) => (
  <path d="M-30 0 L-8 22 L34 -24" transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k)} />
);
export const Motes: React.FC<{u: number; c?: string; n?: number; o?: number}> = ({u, c = '#FFFFFF', n = 24, o = 0.4}) => (
  <g opacity={o}>
    {range(n).map((i) => <circle key={i} cx={(hash(i) * W + u * 20 * (hash(i + 2) - 0.3) + W) % W} cy={(hash(i + 7) * H - u * 26 * hash(i + 3) + H) % H} r={2 + hash(i + 1) * 3} fill={c} opacity={0.3 + 0.5 * hash(i + 5)} />)}
  </g>
);
