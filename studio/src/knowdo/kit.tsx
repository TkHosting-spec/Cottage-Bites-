import React from 'react';
import {Front, LG, Person, POSE, RG, clamp, hash, range} from '../firsthour/lib';
import {H, Scene, W} from '../shorts/Engine';

/**
 * THE INVISIBLE SKILL YOU'RE MISSING — palette sampled from the guide PDF:
 * ink page #0A0909 / #120D0D, crimson cards #460A09 / #541010 / #671E35, card rule red #C8202A, cover sun #F0303A,
 * cover sky scarlet #E3283A → #8E1B2A, mountain navy #1B1E33 / slate #3A4466 / snow #C9CFE0, mauve haze #7D5068,
 * warm grey body #908383. Typography: wide heavy geometric heading (Unbounded) + DM Sans body, as in the guide.
 */
export const C = {
  ink: '#0A0909', ink2: '#120D0D', ink3: '#1C1414', crim: '#460A09', crim2: '#541010', crim3: '#671E35', red: '#C8202A', red2: '#E3283A', sun: '#F0303A',
  scar: '#B81E2A', navy: '#1B1E33', navy2: '#262A45', slate: '#3A4466', slate2: '#56618A', snow: '#C9CFE0', snow2: '#E6E9F2', mauve: '#7D5068', mauve2: '#A06A86',
  grey: '#908383', grey2: '#5E5555', paper: '#F4EEEE', white: '#FFFFFF', gold: '#E8A25C', sil: '#060506', silN: '#0D0F1E', wood: '#7A4A3A', wood2: '#5A3328',
};
export const HEAD = 'Unbounded, sans-serif';
export const BODY = '"DM Sans", sans-serif';
export {Person, Front, POSE, LG, RG, clamp, hash, range, W, H};
export type {Scene};

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; f?: 'h' | 'b'; children: React.ReactNode}> = ({x, y, s, w = 800, c = C.paper, a = 'middle', ls = 0, o = 1, f = 'h', children}) => (
  <text x={x} y={y} fontFamily={f === 'h' ? HEAD : BODY} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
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
type WN = 'redsun' | 'ink' | 'crimson' | 'slate' | 'mauve' | 'ember' | 'snow' | 'dawn';
/** colour worlds drawn from the guide's imagery */
export const World: React.FC<{w: WN; id: string; lx?: number; ly?: number}> = ({w, id, lx = 540, ly = 700}) => {
  const S: Record<WN, [number, string][]> = {
    redsun: [[0, '#7E1424'], [0.45, C.red2], [0.75, '#F2545E'], [1, '#F7A0A0']],
    ink: [[0, '#070606'], [1, C.ink3]],
    crimson: [[0, '#1A0606'], [0.6, C.crim], [1, C.crim3]],
    slate: [[0, '#0E1020'], [0.6, C.navy2], [1, C.slate]],
    mauve: [[0, '#1C0E16'], [0.6, '#3E2030'], [1, C.mauve]],
    ember: [[0, '#0B0808'], [0.75, '#1E0D0D'], [1, '#3A0E10']],
    snow: [[0, '#F3F4F9'], [0.6, C.snow], [1, '#9AA3C2']],
    dawn: [[0, C.navy], [0.5, '#5A2A48'], [0.8, '#D2454F'], [1, '#F08A7A']],
  };
  const G: Record<WN, [string, number]> = {
    redsun: ['#FFD0C0', 0.35], ink: [C.red, 0.18], crimson: [C.red2, 0.3], slate: [C.snow, 0.18], mauve: [C.mauve2, 0.35], ember: [C.red, 0.28], snow: ['#FFFFFF', 0.6], dawn: ['#FFB0A0', 0.35],
  };
  return (
    <>
      <Grad id={`${id}W`} stops={S[w]} />
      <Glow id={`${id}G`} x={lx} y={ly} r={900} c={G[w][0]} o={G[w][1]} />
    </>
  );
};
/** jagged mountain range (deterministic) */
export const Range: React.FC<{seed: number; y: number; amp: number; fill: string; dx?: number; n?: number; snow?: string}> = ({seed, y, amp, fill, dx = 0, n = 9, snow}) => {
  const pts = range(n + 1).map((i) => [-300 + (i / n) * (W + 600) + dx, y - amp * (0.3 + 0.7 * hash(seed + i * 3))]);
  const d = `M-400 ${H + 400} L` + pts.map(([x, yy], i) => (i ? `${x - 40} ${yy + amp * 0.25 * hash(seed + i)} L${x} ${yy}` : `${x} ${yy}`)).join(' L') + ` L${W + 400} ${H + 400}Z`;
  return (
    <g>
      <path d={d} fill={fill} />
      {snow && pts.map(([x, yy], i) => hash(seed + i * 3) > 0.6 && <path key={i} d={`M${x} ${yy} L${x + 44} ${yy + 60} L${x + 12} ${yy + 48} L${x - 20} ${yy + 70} L${x - 40} ${yy + 52}Z`} fill={snow} opacity={0.8} />)}
    </g>
  );
};
/** the cover: red sun, peak, lone figure */
export const Cover: React.FC<{u: number; sunY?: number; fig?: boolean; id: string}> = ({u, sunY = 640, fig = true, id}) => (
  <g>
    <World w="redsun" id={id} lx={540} ly={sunY} />
    {range(4).map((i) => <path key={i} d={`M${-200 + ((i * 400 + u * 30) % 1600)} ${280 + i * 90} q160 -40 320 0 q-60 30 -320 0Z`} fill="#7E1424" opacity={0.55} />)}
    <circle cx={540} cy={sunY} r={250} fill={C.sun} />
    <Range seed={11} y={1180} amp={420} fill={C.slate} snow={C.snow} />
    <Range seed={23} y={1400} amp={360} fill={C.navy2} />
    <path d="M330 1920 L640 980 L700 1000 L1100 1920Z" fill={C.navy} />
    <path d="M640 980 L560 1200 L610 1180 L540 1420 L620 1300 L600 1500" stroke={C.red} strokeWidth={6} fill="none" opacity={0.6} />
    {fig && <Person x={668} y={918} s={0.55} pose={{...POSE.stand, a1: 160, e1: 10}} fill={C.sil} />}
    <path d="M-200 1700 Q300 1600 700 1720 Q1000 1800 1300 1700 L1300 2100 L-200 2100Z" fill="#E86A7A" opacity={0.25} />
  </g>
);
/** a book (spine view) */
export const Book: React.FC<{x: number; y: number; w: number; h: number; c: string; rot?: number}> = ({x, y, w, h, c, rot = 0}) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h})`}>
    <rect x={x} y={y} width={w} height={h} rx={3} fill={c} />
    <rect x={x + 4} y={y + h * 0.15} width={w - 8} height={4} fill={C.paper} opacity={0.35} />
    <rect x={x + 4} y={y + h * 0.8} width={w - 8} height={4} fill={C.paper} opacity={0.35} />
  </g>
);
export const BOOKC = [C.crim2, C.slate, C.mauve, C.red, C.navy2, C.crim3, C.grey2, C.scar];
/** guide card: crimson panel with red top rule */
export const Card: React.FC<{x: number; y: number; w: number; h: number; title?: string; sub?: string; ts?: number; o?: number; fill?: string}> = ({x, y, w, h, title, sub, ts = 34, o = 1, fill = C.crim}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={6} fill={fill} />
    <rect x={x} y={y} width={w} height={6} fill={C.red} />
    {title && <Tx x={x + 28} y={y + 26 + ts * 1.3} s={ts} c={C.paper} a="start">{title}</Tx>}
    {sub && <Tx x={x + 28} y={y + 38 + ts * 2.5} s={ts * 0.62} w={400} c={C.grey} a="start" f="b">{sub}</Tx>}
  </g>
);
export const Tick: React.FC<{x: number; y: number; s?: number; k: number; c?: string; w?: number}> = ({x, y, s = 1, k, c = C.red2, w = 9}) => (
  <path d="M-30 0 L-8 22 L34 -24" transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k)} />
);
export const Motes: React.FC<{u: number; c?: string; n?: number; o?: number}> = ({u, c = '#FFD8D0', n = 24, o = 0.5}) => (
  <g opacity={o}>
    {range(n).map((i) => <circle key={i} cx={(hash(i) * W + u * 20 * (hash(i + 2) - 0.3) + W) % W} cy={(hash(i + 7) * H - u * 26 * hash(i + 3) + H) % H} r={2 + hash(i + 1) * 3} fill={c} opacity={0.3 + 0.5 * hash(i + 5)} />)}
  </g>
);
/** a lit screen */
export const Screen: React.FC<{x: number; y: number; w: number; h: number; c?: string; glow?: number; children?: React.ReactNode}> = ({x, y, w, h, c = '#1A0E10', glow = 0.5, children}) => (
  <g>
    <rect x={x - 30} y={y - 30} width={w + 60} height={h + 60} rx={30} fill={C.red} opacity={0.12 * glow} />
    <rect x={x} y={y} width={w} height={h} rx={16} fill={c} stroke="#2A1A1C" strokeWidth={8} />
    {children}
  </g>
);
export const Play: React.FC<{x: number; y: number; r: number; c?: string}> = ({x, y, r, c = C.red}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c} />
    <path d={`M${-r * 0.3} ${-r * 0.42} L${r * 0.48} 0 L${-r * 0.3} ${r * 0.42}Z`} fill={C.paper} />
  </g>
);
