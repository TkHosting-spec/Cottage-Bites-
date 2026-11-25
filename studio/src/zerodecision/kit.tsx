import React from 'react';
import {Front, LG, Person, POSE, RG, clamp, hash, range} from '../firsthour/lib';

/**
 * ZERO-DECISION LIVING — palette sampled from the guide PDF:
 * page white #FEFEFE, mint callouts #D5F4ED / #BCECE0 / #C0F0E4, aqua chart #95ECE6, cover wall teal #71B1B0 / #5D8890,
 * system green #25A587, heading navy #364272 / #394574, slate body #7F89A6, curtain butter #EBE4C8 → sunlight,
 * illustration deep navy #012F53 with coral + aqua (recovery loop), cream #FDF4E3 (energy-drain plate), fruit orange.
 * Typography: Unbounded (wide geometric headings) + Open Sans (body), as in the guide.
 */
export const C = {
  paper: '#FEFEFE', mint: '#D5F4ED', mint2: '#BCECE0', mint3: '#E6F8F3', aqua: '#95ECE6', aqua2: '#8AD2D4', aqua3: '#5FD6CF',
  teal: '#71B1B0', teal2: '#5D8890', teal3: '#3F7C80', tealD: '#1F5157', green: '#25A587', green2: '#1B8069',
  navy: '#364272', navy2: '#2B3563', ink: '#1C244A', slate: '#7F89A6', mist: '#CFD7DE',
  deep: '#012F53', deep2: '#02233F', abyss: '#01182C', coral: '#F2836B', coral2: '#E0604C', rose: '#F6B3A2',
  butter: '#F7DC96', butter2: '#EBE4C8', cream: '#FDF4E3', orange: '#F4A340', wood: '#D8A878', wood2: '#B9875A',
  sil: '#1E2752', silD: '#03111F', white: '#FFFFFF',
};
export const HEAD = 'Unbounded, sans-serif';
export const BODY = '"Open Sans", sans-serif';
export const W = 1080;
export const H = 1920;
export type Scene = (u: number, d: number, v: string) => React.ReactNode;
export {Person, Front, POSE, LG, RG, clamp, hash, range};

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; f?: 'h' | 'b'; children: React.ReactNode}> = ({x, y, s, w = 700, c = C.navy, a = 'middle', ls = 0, o = 1, f = 'h', children}) => (
  <text x={x} y={y} fontFamily={f === 'h' ? HEAD : BODY} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);

export const Fill: React.FC<{c: string}> = ({c}) => <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={c} />;

/** vertical gradient field */
export const Grad: React.FC<{id: string; stops: [number, string, number?][]}> = ({id, stops}) => (
  <>
    <defs><LG id={id} stops={stops} /></defs>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />
  </>
);

/** soft radial light pool */
export const Glow: React.FC<{id: string; x: number; y: number; r: number; c: string; o?: number; ry?: number}> = ({id, x, y, r, c, o = 1, ry}) => (
  <>
    <defs><RG id={id} stops={[[0, c, 0.85], [0.4, c, 0.32], [1, c, 0]]} /></defs>
    <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} opacity={o} />
  </>
);

/** colour worlds — each a lit environment, never a flat fill */
export const World: React.FC<{w: 'sun' | 'night' | 'paper' | 'cream' | 'dusk' | 'aqua' | 'mint' | 'slate'; id: string; lx?: number; ly?: number}> = ({w, id, lx = 760, ly = 520}) => {
  const S: Record<string, [number, string][]> = {
    sun: [[0, '#6FAFAE'], [0.55, '#7DBDBA'], [1, '#A9D8D2']],
    night: [[0, C.abyss], [0.6, C.deep2], [1, C.deep]],
    paper: [[0, '#FFFFFF'], [0.7, '#F3FBF8'], [1, C.mint]],
    cream: [[0, '#FFF9EE'], [1, '#F8E9CC']],
    dusk: [[0, '#0D2E38'], [0.55, C.tealD], [1, C.teal3]],
    aqua: [[0, '#C9F6F2'], [0.6, C.aqua], [1, '#6ADCD3']],
    mint: [[0, C.mint3], [1, C.mint2]],
    slate: [[0, '#1A2346'], [1, C.navy]],
  };
  const glow: Record<string, [string, number]> = {
    sun: [C.butter, 0.55], night: [C.aqua3, 0.22], paper: [C.aqua, 0.25], cream: [C.butter, 0.5], dusk: [C.butter, 0.35], aqua: ['#FFFFFF', 0.6], mint: ['#FFFFFF', 0.7], slate: [C.coral, 0.18],
  };
  return (
    <>
      <Grad id={`${id}W`} stops={S[w]} />
      <Glow id={`${id}G`} x={lx} y={ly} r={900} c={glow[w][0]} o={glow[w][1]} />
    </>
  );
};

/** drifting diagonal sunbeams (the cover's window light) */
export const Beams: React.FC<{u: number; o?: number; c?: string; n?: number; ang?: number}> = ({u, o = 0.35, c = '#FFF6D8', n = 4, ang = -32}) => (
  <g opacity={o} transform={`rotate(${ang} 540 960)`} style={{mixBlendMode: 'screen'}}>
    {range(n).map((i) => (
      <rect key={i} x={-300 + i * 330 + ((u * 40) % 330)} y={-800} width={90 + hash(i) * 120} height={3600} fill={c} opacity={0.35 + 0.4 * hash(i + 4)} />
    ))}
  </g>
);

/** dust motes in light */
export const Motes: React.FC<{u: number; c?: string; n?: number; o?: number}> = ({u, c = '#FFFFFF', n = 26, o = 0.6}) => (
  <g opacity={o}>
    {range(n).map((i) => (
      <circle key={i} cx={(hash(i) * W + u * 24 * (hash(i + 2) - 0.3) + W) % W} cy={(hash(i + 7) * H - u * 30 * hash(i + 3) + H) % H} r={2 + hash(i + 1) * 3} fill={c} opacity={0.3 + 0.5 * hash(i + 5)} />
    ))}
  </g>
);

// ------------------------------------------------------------------ props (the cover's furniture language)
export const Desk: React.FC<{x: number; y: number; w?: number; top?: string; leg?: string}> = ({x, y, w = 520, top = C.wood, leg = C.wood2}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={20} rx={4} fill={top} />
    <path d={`M${x - w / 2 + 50} ${y + 20} L${x - w / 2 + 10} ${y + 330} M${x - w / 2 + 50} ${y + 20} L${x - w / 2 + 100} ${y + 330} M${x + w / 2 - 50} ${y + 20} L${x + w / 2 - 10} ${y + 330} M${x + w / 2 - 50} ${y + 20} L${x + w / 2 - 100} ${y + 330}`} stroke={leg} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${x - w / 2 + 28} ${y + 200} L${x - w / 2 + 80} ${y + 200} M${x + w / 2 - 28} ${y + 200} L${x + w / 2 - 80} ${y + 200}`} stroke={leg} strokeWidth={6} />
  </g>
);
export const Plant: React.FC<{x: number; y: number; s?: number; sway?: number}> = ({x, y, s = 1, sway = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {range(7).map((i) => {
      const a = -70 + i * 23 + sway * (i % 2 ? 1 : -1);
      return <path key={i} d="M0 0 Q30 -90 6 -190 Q-26 -100 0 0Z" fill={i % 2 ? '#2F8A5E' : '#3FA06C'} transform={`rotate(${a})`} />;
    })}
    <path d="M-60 0 L60 0 L48 110 L-48 110Z" fill="#F4F6F5" />
    <path d="M-60 0 L60 0 L58 16 L-58 16Z" fill="#DDE3E1" />
  </g>
);
export const Lamp: React.FC<{x: number; y: number; on?: number}> = ({x, y, on = 1}) => (
  <g>
    {on > 0 && <path d={`M${x + 70} ${y - 190} L${x - 40} ${y + 10} L${x + 260} ${y + 10}Z`} fill={C.butter} opacity={0.22 * on} />}
    <path d={`M${x} ${y} L${x + 30} ${y - 120} L${x + 70} ${y - 190}`} stroke={C.ink} strokeWidth={7} fill="none" />
    <path d={`M${x + 40} ${y - 215} L${x + 110} ${y - 180} L${x + 88} ${y - 150} Z`} fill={C.ink} />
    <ellipse cx={x + 100} cy={y - 163} rx={10} ry={6} fill={C.orange} opacity={on} />
    <rect x={x - 30} y={y - 4} width={60} height={8} rx={3} fill={C.ink} />
  </g>
);
export const Laptop: React.FC<{x: number; y: number; s?: number; screen?: string; open?: number}> = ({x, y, s = 1, screen = C.mist, open = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`scale(1 ${Math.max(0.02, open)})`}>
      <rect x={-110} y={-150} width={220} height={150} rx={10} fill="#E9EEF0" />
      <rect x={-98} y={-140} width={196} height={124} rx={4} fill={screen} />
    </g>
    <path d="M-130 0 L130 0 L118 10 L-118 10Z" fill="#C9D1D6" />
  </g>
);
export const Phone: React.FC<{x: number; y: number; s?: number; lit?: number; rot?: number}> = ({x, y, s = 1, lit = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {lit > 0 && <ellipse cx={0} cy={0} rx={150} ry={150} fill={C.aqua} opacity={0.18 * lit} />}
    <rect x={-46} y={-90} width={92} height={180} rx={16} fill={C.ink} />
    <rect x={-40} y={-82} width={80} height={164} rx={11} fill={lit > 0 ? '#BFF5EF' : '#2A3560'} opacity={0.4 + 0.6 * lit} />
    {lit > 0 && <rect x={-30} y={-60} width={60} height={22} rx={6} fill={C.paper} opacity={lit} />}
  </g>
);
export const Clock: React.FC<{x: number; y: number; r: number; h: number; m: number; face?: string; ink?: string}> = ({x, y, r, h, m, face = C.paper, ink = C.navy}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={face} stroke={ink} strokeWidth={r * 0.07} />
    {range(12).map((i) => <line key={i} x1={0} y1={-r * 0.82} x2={0} y2={-r * (i % 3 ? 0.74 : 0.66)} stroke={ink} strokeWidth={r * 0.03} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.48} stroke={ink} strokeWidth={r * 0.07} strokeLinecap="round" transform={`rotate(${h * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.72} stroke={C.coral2} strokeWidth={r * 0.04} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={r * 0.06} fill={ink} />
  </g>
);
/** the guide's mint callout card */
export const Card: React.FC<{x: number; y: number; w: number; h: number; title?: string; sub?: string; fill?: string; edge?: string; tc?: string; ts?: number; o?: number}> = ({x, y, w, h, title, sub, fill = C.mint, edge = C.green, tc = C.navy, ts = 34, o = 1}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={fill} />
    <rect x={x} y={y} width={w} height={8} rx={3} fill={edge} />
    {title && <Tx x={x + 30} y={y + 30 + ts * 1.25} s={ts} w={700} c={tc} a="start">{title}</Tx>}
    {sub && <Tx x={x + 30} y={y + 40 + ts * 2.4} s={ts * 0.62} w={400} c={C.slate} a="start" f="b">{sub}</Tx>}
  </g>
);
/** a numbered badge (guide's green number disc) */
export const Num: React.FC<{x: number; y: number; n: string | number; r?: number; c?: string}> = ({x, y, n, r = 30, c = C.green}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c} />
    <Tx x={0} y={r * 0.36} s={r} w={700} c={C.paper}>{n}</Tx>
  </g>
);
export const Tick: React.FC<{x: number; y: number; s?: number; k: number; c?: string; w?: number}> = ({x, y, s = 1, k, c = C.green, w = 9}) => (
  <path d="M-30 0 L-8 22 L34 -24" transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k)} />
);
export const Cross: React.FC<{x: number; y: number; s?: number; k: number; c?: string}> = ({x, y, s = 1, k, c = C.coral2}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c} strokeWidth={9} strokeLinecap="round">
    <path d="M-24 -24 L24 24" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k * 2)} />
    <path d="M24 -24 L-24 24" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(k * 2 - 1)} />
  </g>
);
/** a question mark bubble (a pending decision) */
export const Q: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = C.coral, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={34} fill={c} />
    <path d="M-12 -10 Q-12 -24 0 -24 Q14 -24 14 -11 Q14 -2 3 3 Q0 5 0 12" stroke={C.paper} strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={22} r={4.5} fill={C.paper} />
  </g>
);
/** a simple shirt shape */
export const Shirt: React.FC<{x: number; y: number; s?: number; c: string}> = ({x, y, s = 1, c}) => (
  <path d="M-40 -60 L-14 -70 Q0 -56 14 -70 L40 -60 L66 -24 L46 -10 L36 -26 L36 70 L-36 70 L-36 -26 L-46 -10 L-66 -24Z" transform={`translate(${x} ${y}) scale(${s})`} fill={c} />
);
export const silOn = (light: boolean) => (light ? C.sil : C.silD);
void POSE;
