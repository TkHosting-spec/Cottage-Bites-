import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOU'RE GETTING IN YOUR OWN WAY (Why You Keep Self-Sabotaging Yourself). Same series engine as You're Hiding Behind
 * Preparation / Stop Negotiating With Yourself: fixed editorial board (kinetic headline + status pill), a new visual every
 * ~1.5 s on the floor line, calm act-to-act camera glide, crown end card, Tk♛ watermark, edge stars, house palette.
 * The form follows the idea (wanting one direction, behaviour pulling the other):
 *  - SABOTAGE ACT: a goal is clear, but every visual shows the move away from it (U-turn, compass swinging to COMFORT,
 *    the decision hopping day to day, streak collapsing, the window closing while doubts pile up). Comfortable
 *    excuse cards slide in (directional blur, RGB ghosting, displacement, strip slicing) and park around the frame.
 *    Background chevrons stream BACKWARDS (down). The pill reads PULLED BACK 1 → 12 while PROGRESS stays at 0%.
 *  - RECOGNITION: the camera pulls out to reveal the same loop repeated; a scan line names THE PATTERN; a shockwave
 *    clears every excuse card.
 *  - DELIBERATE ACT: the loop snaps open, the tether is cut, the habit is named and interrupted, one step on purpose;
 *    the floor becomes a progress track, chevrons stream FORWARD (up), PROGRESS climbs to 100%.
 * No human figures.
 */
const TLD = TL as any;
export const SB_SECONDS: number = TLD.duration;
const BRAND: number = TLD.brand ?? TLD.duration;
const INTR: number[] = TLD.intr ?? [];
const W = 1080, H = 1920, CX = 540, SY = 1150;
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
// house palette of the series (identical to Who Owns Your First Hour? / Quieter / Autopilot)
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b2: '#1F4FB8', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', white: '#FFFFFF', cyan: '#D9E3F2'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const antic = (t: number, a: number, d = 0.55, pb = 0.12) => { const x = clamp((t - a) / d); if (x <= 0) return 0; if (x < 0.25) return -pb * Math.sin((x / 0.25) * Math.PI / 2); return lerp(-pb, 1, back((x - 0.25) / 0.75)); };
const lin = (x: number) => x;

type DP = {k: number; d: number};

const Lbl: React.FC<{x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, t, c = C.line, a = 'middle', o = 1, s = 22}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor={a} letterSpacing={s * 0.18} opacity={o}>{t}</text>
);
const Dot: React.FC<{x: number; y: number; r?: number; fill?: boolean; c?: string; o?: number; glow?: boolean}> = ({x, y, r = 34, fill, c = C.white, o = 1, glow}) => (
  <g opacity={o}>{glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#eiHalo)" />}<circle cx={x} cy={y} r={r} fill={fill ? c : 'none'} stroke={c} strokeWidth={5} /></g>
);
const Bell: React.FC<{x: number; y: number; s?: number; c?: string; r?: number}> = ({x, y, s = 1, c = C.white, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-22,16 h44 l-6,-9 v-19 a16,16 0 0 0 -32,0 v19 Z M-6,21 a6,6 0 0 0 12,0" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const Envl: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-15} width={44} height={30} rx={4} fill="none" stroke={c} strokeWidth={3.5} /><path d="M-22,-15 L0,3 L22,-15" fill="none" stroke={c} strokeWidth={3.5} /></g>
);
const Chat: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-20,-16 h40 a6,6 0 0 1 6,6 v18 a6,6 0 0 1 -6,6 h-22 l-12,10 v-10 h-6 a6,6 0 0 1 -6,-6 v-18 a6,6 0 0 1 6,-6 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const Icon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<Bell key="b" {...r} />, <Envl key="e" {...r} />, <Chat key="c" {...r} />][((n % 3) + 3) % 3];
/** a notification card centred on 0,0 */
const Notif: React.FC<{w?: number; title: string; sub?: string; ic?: number}> = ({w = 440, title, sub = 'now', ic = 0}) => (
  <g>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={22} fill={C.card} />
    <rect x={-w / 2 + 16} y={-30} width={60} height={60} rx={14} fill={C.b3} />
    <Icon n={ic} x={-w / 2 + 46} y={0} s={0.72} c="#fff" />
    <text x={-w / 2 + 94} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>{title}</text>
    <text x={-w / 2 + 94} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>{sub}</text>
  </g>
);
const Frame: React.FC<{y0?: number; y1?: number}> = ({y0 = SY - 230, y1 = SY + 200}) => (
  <rect x={CX - 380} y={y0} width={760} height={y1 - y0} rx={22} fill={C.navy} stroke={C.white} strokeWidth={4} />
);


/* ===================================================================== self-sabotage visual vocabulary */
const ClockI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={20} fill="none" stroke={c} strokeWidth={3.5} /><path d="M0,-11 V0 L8,6" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" /></g>
);
const MoonI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M6,-20 a20,20 0 1 0 14,26 a16,16 0 1 1 -14,-26 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const PlayI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-16} width={44} height={32} rx={7} fill="none" stroke={c} strokeWidth={3.5} /><path d="M-6,-8 L9,0 L-6,8 Z" fill={c} /></g>
);
const XIcon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<ClockI key="c" {...r} />, <MoonI key="m" {...r} />, <PlayI key="p" {...r} />][((n % 3) + 3) % 3];
/** an excuse card centred on 0,0 (the comfortable option that keeps winning) */
const PCard: React.FC<{w?: number; title: string; sub?: string; ic?: number}> = ({w = 440, title, sub = '', ic = 0}) => (
  <g>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={20} fill={C.card} />
    <rect x={-w / 2 + 16} y={-30} width={60} height={60} rx={14} fill={C.navy} />
    <XIcon n={ic} x={-w / 2 + 46} y={0} s={0.72} c="#fff" />
    <text x={-w / 2 + 94} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>{title}</text>
    <text x={-w / 2 + 94} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>{sub}</text>
  </g>
);
const Chk: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path d={`M${x - 24 * s},${y} l${18 * s},${20 * s} l${34 * s},${-40 * s}`} fill="none" stroke={c} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${100 * s * k} 999`} />
);
/** the goal: a glowing flag on a beacon */
const Goal: React.FC<{x: number; y: number; s?: number; lit?: number; label?: boolean}> = ({x, y, s = 1, lit = 1, label = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill="url(#eiHalo)" opacity={0.4 + 0.6 * lit} />
    <circle r={46} fill="none" stroke={C.glow} strokeWidth={3} opacity={0.5 + 0.5 * lit} />
    <circle r={26} fill={lit > 0.5 ? C.b3 : C.navy} stroke={C.white} strokeWidth={4} />
    <line x1={0} y1={-6} x2={0} y2={-74} stroke={C.white} strokeWidth={4} />
    <path d="M0,-74 L40,-62 L0,-50 Z" fill={C.white} />
    {label && <Lbl x={0} y={80} t="WHAT YOU WANT" c={C.glow} s={18} />}
  </g>
);
/** an arrowhead at (x,y) pointing at angle a (deg) */
const Head: React.FC<{x: number; y: number; a: number; c?: string; s?: number}> = ({x, y, a, c = C.white, s = 1}) => (
  <path d={`M${x},${y} l${-26 * s},${-17 * s} M${x},${y} l${-26 * s},${17 * s}`} transform={`rotate(${a} ${x} ${y})`} stroke={c} strokeWidth={6} strokeLinecap="round" fill="none" />
);
const Tile: React.FC<{x: number; y: number; w?: number; h?: number; t: string; sub?: string; hi?: boolean; dim?: boolean}> = ({x, y, w = 220, h = 120, t, sub, hi, dim}) => (
  <g transform={`translate(${x} ${y})`} opacity={dim ? 0.4 : 1}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={hi ? C.b3 : C.navy} stroke={hi ? C.glow : C.line} strokeWidth={4} />
    <text x={0} y={sub ? -4 : 9} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{t}</text>
    {sub && <text x={0} y={30} fontFamily={SANS} fontSize={17} fontWeight={700} fill={hi ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{sub}</text>}
  </g>
);

const D: Record<string, React.FC<DP>> = {
  // L1 · you know exactly what you want
  target: ({k, d}) => { const dr = p(k, d * 0.15, d * 0.75, inOut); const lit = p(k, d * 0.05, d * 0.3);
    const P0 = {x: CX - 300, y: SY + 220}, P1 = {x: CX + 260, y: SY - 170};
    return (
      <g>
        <Goal x={P1.x} y={P1.y} lit={lit} />
        <path d={`M${P0.x},${P0.y} Q${CX - 260},${SY - 160} ${P1.x - 60},${P1.y + 10}`} fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" pathLength={1} style={{strokeDasharray: `${dr} 1`}} />
        <path d={`M${P0.x},${P0.y} Q${CX - 260},${SY - 160} ${P1.x - 60},${P1.y + 10}`} fill="none" stroke={C.glow} strokeWidth={10} opacity={0.12} />
        <Dot x={P0.x} y={P0.y} r={22} fill c={C.white} glow />
        <Lbl x={P0.x} y={P0.y + 70} t="YOU" c={C.line} s={18} />
        <Lbl x={CX} y={SY + 300} t="DIRECTION: CLEAR" c={C.white} s={22} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  lockon: ({k, d}) => { const snap = p(k, d * 0.1, d * 0.45, back); const zoom = 1 + p(k, d * 0.4, d, inOut) * 0.12;
    const b = lerp(320, 130, snap);
    return (
      <g transform={`translate(${CX} ${SY}) scale(${zoom}) translate(${-CX} ${-SY})`}>
        {range(4).map((r) => <circle key={r} cx={CX} cy={SY} r={150 + r * 70} fill="none" stroke={C.glow} strokeWidth={2} opacity={(0.4 - r * 0.08) * (0.5 + 0.5 * Math.sin(k * 4 - r))} />)}
        <Goal x={CX} y={SY + 30} s={1.3} label={false} />
        {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => <path key={i} d={`M${CX + sx * b},${SY + sy * b - sy * 50} V${SY + sy * b} H${CX + sx * b - sx * 50}`} fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" />)}
        <Lbl x={CX} y={SY + 250} t="LOCKED ON" c={C.glow} s={24} o={snap} />
      </g>); },
  // L2 · so why do you keep walking the other way?
  uturn: ({k, d}) => { const q = p(k, d * 0.05, d * 0.95, inOut);
    const pts = range(41).map((i) => { const u = i / 40; const x = CX - 340 + u * 520 - Math.max(0, u - 0.55) * 1500 * (u - 0.55); const y = SY + 120 - Math.sin(Math.min(u, 0.75) / 0.75 * Math.PI) * 160 * (u > 0.55 ? 1.2 : 1); return {x, y}; });
    const n = Math.max(1, Math.floor(q * 40));
    const cur = pts[n];
    return (
      <g>
        <Goal x={CX + 300} y={SY - 120} s={0.85} />
        <polyline points={pts.slice(0, n + 1).map((v) => `${v.x},${v.y}`).join(' ')} fill="none" stroke={C.white} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
        {range(n).filter((i) => i % 4 === 0).map((i) => <circle key={i} cx={pts[i].x} cy={pts[i].y} r={5} fill={i > 22 ? C.grey : C.glow} />)}
        <Dot x={cur.x} y={cur.y} r={20} fill c={C.white} glow />
        <Lbl x={CX - 120} y={SY + 290} t="AWAY" c={C.grey} s={22} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  compass: ({k, d}) => { const a = k < d * 0.3 ? -40 + Math.sin(k * 30) * 3 : lerp(-40, 140, p(k, d * 0.3, d * 0.75, back)) + Math.sin(k * 20) * 2 * p(k, d * 0.7, d);
    return (
      <g>
        <circle cx={CX} cy={SY} r={230} fill={C.navy} stroke={C.white} strokeWidth={5} />
        <circle cx={CX} cy={SY} r={200} fill="none" stroke={C.dim} strokeWidth={2} />
        {range(36).map((i) => { const r = (i / 36) * Math.PI * 2; return <line key={i} x1={CX + Math.cos(r) * 186} y1={SY + Math.sin(r) * 186} x2={CX + Math.cos(r) * (i % 9 ? 196 : 174)} y2={SY + Math.sin(r) * (i % 9 ? 196 : 174)} stroke={C.line} strokeWidth={i % 9 ? 2 : 4} />; })}
        <Lbl x={CX + 125} y={SY - 140} t="GOAL" c={C.glow} s={20} />
        <Lbl x={CX - 140} y={SY + 165} t="COMFORT" c={C.grey} s={20} />
        <g transform={`rotate(${a} ${CX} ${SY})`}><path d={`M${CX - 14},${SY} L${CX},${SY - 170} L${CX + 14},${SY} Z`} fill={C.b3} /><path d={`M${CX - 14},${SY} L${CX},${SY + 120} L${CX + 14},${SY} Z`} fill={C.line} /></g>
        <circle cx={CX} cy={SY} r={14} fill="#fff" />
      </g>); },
  // L3 · you put off the decision, you avoid the hard task
  snooze: ({k, d}) => { const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const pos = Math.min(6, Math.floor(p(k, d * 0.08, d * 0.92, lin) * 7)); const sub = (p(k, d * 0.08, d * 0.92, lin) * 7) % 1; const hop = Math.sin(Math.min(1, sub / 0.35) * Math.PI);
    return (
      <g>
        {days.map((dd, i) => { const x = CX - 390 + i * 130; return <g key={dd}><rect x={x - 56} y={SY - 70} width={112} height={150} rx={14} fill={i < pos ? C.deep : C.navy} stroke={i < pos ? C.dim : C.line} strokeWidth={3} /><Lbl x={x} y={SY - 34} t={dd} c={i < pos ? C.grey : C.white} s={18} />{i < pos && <path d={`M${x - 26},${SY + 10} l52,40 M${x + 26},${SY + 10} l-52,40`} stroke={C.grey} strokeWidth={4} />}</g>; })}
        {(() => { const x = lerp(CX - 390 + pos * 130, CX - 390 + Math.min(6, pos + 1) * 130, clamp((sub - 0.6) / 0.4)); return <g transform={`translate(${x} ${SY - 150 - hop * 30})`}><rect x={-80} y={-30} width={160} height={60} rx={30} fill={C.b3} /><Lbl x={0} y={8} t="DECIDE" c="#fff" s={20} /></g>; })()}
        <Lbl x={CX} y={SY + 220} t={`POSTPONED ×${pos}`} c={C.glow} s={24} />
      </g>); },
  dodge: ({k, d}) => { const fall = p(k, d * 0.05, d * 0.45, (x) => x * x); const side = p(k, d * 0.35, d * 0.65, inOut);
    return (
      <g>
        <line x1={CX} y1={SY - 300} x2={CX} y2={SY + 240} stroke={C.dim} strokeWidth={3} strokeDasharray="14 14" />
        <g transform={`translate(${CX - 190} ${lerp(SY - 600, SY + 60, fall)})`}><rect x={-150} y={-120} width={300} height={240} rx={22} fill={C.card} /><text x={0} y={-6} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={3}>HARD TASK</text><text x={0} y={34} fontFamily={SANS} fontSize={18} fontWeight={700} fill={C.grey} textAnchor="middle" letterSpacing={3}>THE ONE THAT MATTERS</text></g>
        {['EMAIL', 'TIDY DESK', 'SCROLL'].map((l, i) => <Tile key={l} x={CX + 210} y={SY - 120 + i * 120} w={240} h={84} t={l} dim={false} />)}
        <Dot x={lerp(CX - 190, CX + 50, side)} y={SY + 220} r={22} fill c={C.white} glow />
        {side > 0.1 && side < 0.95 && range(4).map((i) => <line key={i} x1={lerp(CX - 190, CX + 50, side) - 40 - i * 26} y1={SY + 212 + i * 6 - 12} x2={lerp(CX - 190, CX + 50, side) - 70 - i * 26} y2={SY + 212 + i * 6 - 12} stroke={C.glow} strokeWidth={3} opacity={0.6 - i * 0.12} />)}
        <Lbl x={CX - 190} y={SY + 300} t="AVOIDED" c={C.grey} s={20} o={side} />
      </g>); },
  // L4 · you drop the routine the moment it gets difficult
  streak: ({k, d}) => { const fill = Math.min(6, Math.floor(p(k, 0, d * 0.55, lin) * 7)); const brk = p(k, d * 0.62, d * 0.8); const N = 10;
    const cnt = brk > 0.5 ? 0 : fill;
    return (
      <g>
        {range(N).map((i) => { const x = CX - 405 + i * 90; const on = i < fill; const fall = i < fill ? brk : 0; return <g key={i} transform={`translate(${x} ${SY + fall * (200 + hash(i) * 200)}) rotate(${fall * (hash(i * 3) - 0.5) * 120})`} opacity={1 - fall * 0.7}><rect x={-34} y={-34} width={68} height={68} rx={14} fill={on ? C.b3 : 'none'} stroke={on ? C.glow : C.dim} strokeWidth={4} />{on && <Chk x={0} y={4} s={0.6} c="#fff" />}</g>; })}
        {fill >= 6 && <g opacity={1 - brk}><rect x={CX - 405 + 6 * 90 - 34} y={SY - 34} width={68} height={68} rx={14} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="8 8" /><Lbl x={CX - 405 + 6 * 90} y={SY - 70} t="HARD DAY" c={C.line} s={16} /></g>}
        <text x={CX} y={SY - 140} fontFamily={SANS} fontSize={110} fontWeight={800} fill={brk > 0.5 ? C.grey : '#fff'} textAnchor="middle">{cnt}</text>
        <Lbl x={CX} y={SY + 150} t="DAY STREAK" c={C.glow} s={22} />
      </g>); },
  climb: ({k, d}) => { const up = p(k, d * 0.05, d * 0.55, inOut); const roll = p(k, d * 0.62, d * 0.95, (x) => x * x);
    const curve = (u: number) => ({x: CX - 380 + u * 760, y: SY + 220 - Math.pow(u, 2.6) * 480});
    const u = lerp(0, 0.72, up) * (1 - roll); const pt = curve(u);
    return (
      <g>
        <polyline points={range(50).map((i) => { const c = curve(i / 49); return `${c.x},${c.y}`; }).join(' ')} fill="none" stroke={C.white} strokeWidth={5} />
        <path d={`M${CX - 380},${SY + 220} ${range(50).map((i) => { const c = curve(i / 49); return `L${c.x},${c.y}`; }).join(' ')} L${CX + 380},${SY + 220} Z`} fill={C.navy} opacity={0.7} />
        <Dot x={pt.x} y={pt.y - 22} r={22} fill c={C.white} glow />
        {roll > 0 && roll < 1 && range(3).map((i) => <circle key={i} cx={pt.x + 30 + i * 22} cy={pt.y - 22 - i * 10} r={6 - i * 1.5} fill={C.glow} opacity={0.6 - i * 0.2} />)}
        <Lbl x={curve(0.72).x} y={curve(0.72).y - 70} t="IT GETS HARD" c={C.glow} s={20} o={p(k, d * 0.4, d * 0.55)} />
        <Lbl x={CX - 300} y={SY + 280} t="BACK TO START" c={C.grey} s={20} o={roll} />
      </g>); },
  // L5 · you overthink the opportunity until it's gone
  window: ({k, d}) => { const open = p(k, 0, d * 0.2), shut = p(k, d * 0.62, d * 0.85, inOut); const w = 260 * open * (1 - shut); const n = Math.floor(p(k, d * 0.1, d * 0.65, lin) * 9); const Q = ['WHAT IF?', 'NOT YET', 'BUT…', 'RESEARCH', 'RISKY?', 'LATER', 'MAYBE', 'TOO SOON', 'HMM'];
    return (
      <g>
        <rect x={CX + 80} y={SY - 230} width={280} height={420} rx={10} fill="none" stroke={C.line} strokeWidth={4} />
        <rect x={CX + 220 - w / 2} y={SY - 222} width={w} height={404} fill={C.b3} opacity={0.85} />
        <rect x={CX + 220 - w / 2} y={SY - 222} width={w} height={404} fill="url(#eiHalo)" />
        <Lbl x={CX + 220} y={SY + 240} t={shut > 0.9 ? 'CLOSED' : 'OPPORTUNITY'} c={shut > 0.9 ? C.grey : C.glow} s={20} />
        <Dot x={CX - 230} y={SY + 120} r={22} fill c={C.white} glow />
        {range(n).map((i) => { const a = antic(k - d * 0.1 - i * d * 0.06, 0, 0.3, 0.1); return <g key={i} transform={`translate(${CX - 230 + (hash(i * 3) - 0.5) * 300} ${SY - 40 - hash(i * 5) * 230}) scale(${clamp(a, 0, 1.1)})`}><rect x={-72} y={-24} width={144} height={48} rx={24} fill={C.navy} stroke={C.line} strokeWidth={2.5} /><Lbl x={0} y={7} t={Q[i]} c={C.white} s={15} /></g>; })}
      </g>); },
  analysis: ({k, d}) => { const g = p(k, 0, d * 0.85, lin); const fade = p(k, d * 0.45, d * 0.9);
    const pts = range(Math.floor(g * 160) + 2).map((i) => { const a = i * 0.47; const r = 40 + (i % 13) * 9 + Math.sin(i * 0.9) * 20; return `${CX - 120 + Math.cos(a) * r},${SY + Math.sin(a * 1.3) * r * 0.9}`; });
    return (
      <g>
        <polyline points={pts.join(' ')} fill="none" stroke={C.line} strokeWidth={2.5} opacity={0.85} strokeLinejoin="round" />
        <circle cx={CX - 120} cy={SY} r={18} fill="#fff" />
        <g opacity={1 - fade}><path d={`M${CX + 280},${SY - 200} l14,30 33,4 -24,22 7,33 -30,-17 -30,17 7,-33 -24,-22 33,-4 Z`} fill={C.b3} stroke={C.glow} strokeWidth={3} /><circle cx={CX + 280} cy={SY - 165} r={90} fill="url(#eiHalo)" /></g>
        <Lbl x={CX + 280} y={SY - 60} t={fade > 0.9 ? 'GONE' : 'THE CHANCE'} c={fade > 0.9 ? C.grey : C.glow} s={20} />
        <Lbl x={CX - 120} y={SY + 260} t={`THINKING${'.'.repeat(1 + (Math.floor(k * 4) % 3))}`} c={C.white} s={22} a="middle" />
      </g>); },
  // L6 · it isn't a lack of ability
  capacity: ({k, d}) => { const a = p(k, d * 0.05, d * 0.4, inOut), u = p(k, d * 0.35, d * 0.65, inOut);
    return (
      <g>
        {[['ABILITY', 1 * a, C.b3, '100%'], ['USED', 0.12 * u, C.grey, `${Math.round(12 * u)}%`]].map(([l, v, c, s], i) => { const y = SY - 120 + i * 200; return <g key={i}><Lbl x={CX - 380} y={y - 30} t={l as string} c={C.line} a="start" s={20} /><rect x={CX - 380} y={y} width={760} height={70} rx={35} fill={C.navy} stroke={C.dim} strokeWidth={3} /><rect x={CX - 380} y={y} width={760 * (v as number)} height={70} rx={35} fill={c as string} />{i === 0 && <rect x={CX - 380} y={y} width={760 * (v as number)} height={70} rx={35} fill="url(#eiScan)" />}<Lbl x={CX + 380} y={y - 30} t={s as string} c={i ? C.grey : C.glow} a="end" s={22} /></g>; })}
        <Lbl x={CX} y={SY + 260} t="THE GAP ISN'T TALENT" c={C.white} s={22} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  engine: ({k, d}) => { const strain = Math.sin(k * 26) * 6 * p(k, d * 0.2, d * 0.4); const pull = p(k, d * 0.15, d * 0.4);
    return (
      <g>
        {range(5).map((r) => <circle key={r} cx={CX + 120 + strain} cy={SY} r={70 + r * 34 + ((k * 60) % 34)} fill="none" stroke={C.glow} strokeWidth={2.5} opacity={0.5 - r * 0.09} />)}
        <circle cx={CX + 120 + strain} cy={SY} r={64} fill={C.b3} stroke="#fff" strokeWidth={4} />
        <Lbl x={CX + 120 + strain} y={SY + 8} t="YOU" c="#fff" s={22} />
        {range(7).map((i) => { const x = lerp(CX - 360, CX + 56 + strain, i / 6); return <ellipse key={i} cx={x} cy={SY + Math.sin(i * 1.3 + k * 8) * 3 * pull} rx={26} ry={14} fill="none" stroke={C.line} strokeWidth={5} transform={`rotate(${i % 2 ? 90 : 0} ${x} ${SY})`} />; })}
        <rect x={CX - 420} y={SY - 70} width={60} height={140} rx={10} fill={C.card} />
        <Lbl x={CX - 260} y={SY + 120} t="AN OLD HABIT" c={C.grey} s={18} />
        <Lbl x={CX + 120} y={SY - 220} t="FULL POWER" c={C.glow} s={20} o={pull} />
      </g>); },
  // L7 · comfort now, paid for later
  scale: ({k, d}) => { const tip = lerp(0, -16, p(k, d * 0.25, d * 0.6, back));
    return (
      <g>
        <path d={`M${CX - 50},${SY + 250} L${CX},${SY - 80} L${CX + 50},${SY + 250} Z`} fill={C.navy} stroke={C.line} strokeWidth={4} />
        <g transform={`rotate(${tip} ${CX} ${SY - 80})`}>
          <line x1={CX - 340} y1={SY - 80} x2={CX + 340} y2={SY - 80} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
          <g transform={`translate(${CX - 300} ${SY - 80}) rotate(${-tip})`}><line x1={0} y1={0} x2={0} y2={70} stroke={C.line} strokeWidth={3} /><rect x={-90} y={70} width={180} height={70} rx={35} fill={C.b3} /><Lbl x={0} y={114} t="COMFORT" c="#fff" s={18} /><Lbl x={0} y={175} t="NOW" c={C.glow} s={16} /></g>
          <g transform={`translate(${CX + 300} ${SY - 80}) rotate(${-tip})`}><line x1={0} y1={0} x2={0} y2={70} stroke={C.line} strokeWidth={3} /><rect x={-120} y={70} width={240} height={150} rx={18} fill={C.card} /><text x={0} y={140} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>WHAT YOU</text><text x={0} y={170} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>WANT</text><Lbl x={0} y={250} t="LATER" c={C.grey} s={16} /></g>
        </g>
      </g>); },
  receipt: ({k, d}) => { const pr = p(k, 0, d * 0.8, lin); const H2 = 520 * pr; const rows = [['Skipped workout', 'comfort'], ['"Tomorrow"', 'relief'], ['One more episode', 'ease'], ['Avoided the call', 'calm']];
    return (
      <g>
        <rect x={CX - 200} y={SY - 300} width={400} height={30} rx={8} fill={C.dim} />
        <clipPath id="sbRc"><rect x={CX - 190} y={SY - 280} width={380} height={H2} /></clipPath>
        <g clipPath="url(#sbRc)">
          <path d={`M${CX - 180},${SY - 280} V${SY + 230} ${range(12).map((i) => `l${15},14 l${15},-14`).join(' ')} V${SY - 280} Z`} fill={C.card} />
          <Lbl x={CX} y={SY - 225} t="RECEIPT" c={C.bg} s={22} />
          {rows.map(([a, b], i) => <g key={i}><text x={CX - 150} y={SY - 160 + i * 52} fontFamily={SANS} fontSize={21} fontWeight={700} fill={C.bg}>{a}</text><text x={CX + 150} y={SY - 160 + i * 52} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey} textAnchor="end">{b}</text></g>)}
          <line x1={CX - 150} y1={SY + 70} x2={CX + 150} y2={SY + 70} stroke={C.bg} strokeWidth={2} strokeDasharray="6 6" />
          <text x={CX - 150} y={SY + 120} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>TOTAL COST</text>
          <text x={CX + 150} y={SY + 160} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.b3} textAnchor="end">THE GOAL</text>
        </g>
      </g>); },
  // L8 · promise, break it, frustration, repeat
  cycle: ({k, d}) => { const N = ['PROMISE', 'BREAK IT', 'FRUSTRATION', 'REPEAT']; const sp = 1.6 + k * 1.4; const ph = (k * sp) % 4; const R = 210; const lap = 1 + Math.floor((k * sp) / 4) + 8;
    return (
      <g>
        <circle cx={CX} cy={SY} r={R} fill="none" stroke={C.dim} strokeWidth={4} />
        {range(14).map((i) => { const a = ((ph - i * 0.07) / 4) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={CX + Math.cos(a) * R} cy={SY + Math.sin(a) * R} r={14 - i * 0.8} fill={C.glow} opacity={1 - i / 14} />; })}
        {N.map((l, i) => { const a = (i / 4) * Math.PI * 2 - Math.PI / 2; const on = Math.floor(ph) === i; return <g key={l} transform={`translate(${CX + Math.cos(a) * R} ${SY + Math.sin(a) * R}) scale(${on ? 1.12 : 1})`}><rect x={-110} y={-30} width={220} height={60} rx={30} fill={on ? C.b3 : C.navy} stroke={on ? C.glow : C.line} strokeWidth={3} /><Lbl x={0} y={8} t={l} c="#fff" s={18} /></g>; })}
        <Lbl x={CX} y={SY + 10} t={`LAP ${lap}`} c={C.grey} s={26} />
      </g>); },
  tear: ({k, d}) => { const cyc = d / 2; const q = (k % cyc) / cyc; const n = Math.floor(k / cyc) + 1; const sign = p(q, 0.05, 0.4, lin); const rip = p(q, 0.55, 0.8, inOut);
    return (
      <g>
        {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * rip * 60} ${rip * 40}) rotate(${sd * rip * 10} ${CX} ${SY})`}>
          <clipPath id={`sbT${sd}`}><path d={sd < 0 ? `M${CX - 260},${SY - 190} H${CX + 10} L${CX - 20},${SY - 60} L${CX + 15},${SY + 40} L${CX - 10},${SY + 190} H${CX - 260} Z` : `M${CX + 260},${SY - 190} H${CX + 10} L${CX - 20},${SY - 60} L${CX + 15},${SY + 40} L${CX - 10},${SY + 190} H${CX + 260} Z`} /></clipPath>
          <g clipPath={`url(#sbT${sd})`}>
            <rect x={CX - 250} y={SY - 180} width={500} height={360} rx={14} fill={C.card} />
            <text x={CX} y={SY - 100} fontFamily={SANS} fontSize={30} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={4}>I PROMISE</text>
            <text x={CX} y={SY - 50} fontFamily={SANS} fontSize={20} fontWeight={600} fill={C.grey} textAnchor="middle">this time is different</text>
            <path d={`M${CX - 170},${SY + 80} c40,-50 70,40 110,0 s70,-40 110,0 s60,30 90,-10`} fill="none" stroke={C.b3} strokeWidth={5} strokeLinecap="round" pathLength={1} style={{strokeDasharray: `${sign} 1`}} />
            <line x1={CX - 180} y1={SY + 110} x2={CX + 180} y2={SY + 110} stroke={C.line} strokeWidth={2} />
          </g>
        </g>)}
        <Lbl x={CX} y={SY + 270} t={`PROMISE #${n + 11}`} c={C.glow} s={22} />
      </g>); },
  // L9 · until one day, you see the pattern (the recognition)
  reveal: ({k, d}) => { const pull = p(k, 0, d * 0.6, inOut); const z = lerp(3.2, 1, pull); const scan = p(k, d * 0.35, d * 0.85, inOut);
    const loops = range(9).map((i) => ({x: CX + ((i % 3) - 1) * 210, y: SY + (Math.floor(i / 3) - 1) * 170}));
    return (
      <g>
        <g transform={`translate(${CX} ${SY}) scale(${z}) translate(${-CX} ${-SY})`}>
          {loops.map((l, i) => <g key={i}><ellipse cx={l.x} cy={l.y} rx={80} ry={52} fill="none" stroke={i === 4 || scan > 0.5 ? C.glow : C.line} strokeWidth={3.5} strokeDasharray="16 10" strokeDashoffset={-k * 60} opacity={scan > 0 ? 0.5 + 0.5 * scan : 0.7} /><Head x={l.x + 80} y={l.y} a={90} c={scan > 0.5 ? C.glow : C.line} s={0.6} /></g>)}
        </g>
        {scan > 0 && scan < 1 && <rect x={CX - 460} y={lerp(SY - 300, SY + 300, scan) - 3} width={920} height={6} fill={C.glow} opacity={0.8} />}
        {scan > 0 && scan < 1 && <rect x={CX - 460} y={lerp(SY - 300, SY + 300, scan) - 80} width={920} height={80} fill="url(#sbScanV)" opacity={0.5} />}
        <Lbl x={CX} y={SY + 300} t="SAME LOOP. EVERY TIME." c={C.white} s={22} o={p(k, d * 0.75, d * 0.9)} />
      </g>); },
  trace: ({k, d}) => { const dr = p(k, 0, d * 0.6, inOut); const hl = p(k, d * 0.55, d * 0.8);
    const shapes = range(6).map((i) => `M${CX - 330},${SY + 140 + i * 6} C${CX - 150},${SY - 200 - i * 10} ${CX + 160},${SY - 210 + i * 8} ${CX + 260},${SY - 40} S${CX - 40},${SY + 160 - i * 6} ${CX - 320},${SY + 140 + i * 6}`);
    return (
      <g>
        {shapes.map((s, i) => <path key={i} d={s} fill="none" stroke={hl > 0.1 ? C.glow : C.line} strokeWidth={hl > 0.1 ? 3 : 2.5} opacity={0.35 + 0.1 * i} pathLength={1} style={{strokeDasharray: `${clamp(dr * 1.4 - i * 0.08)} 1`}} />)}
        {['MONDAY', 'LAST MONTH', 'JANUARY', 'TODAY'].map((l, i) => <Lbl key={l} x={CX - 320 + i * 200} y={SY - 260 + (i % 2) * 40} t={l} c={C.grey} s={16} o={p(k, d * 0.1 + i * 0.12, d * 0.3 + i * 0.12)} />)}
        <g opacity={hl}><rect x={CX - 170} y={SY + 210} width={340} height={64} rx={32} fill={C.b3} /><Lbl x={CX} y={SY + 250} t="THE PATTERN" c="#fff" s={24} /></g>
      </g>); },
  // L10 · a pattern you can see is a pattern you can break
  snap: ({k, d}) => { const crack = p(k, d * 0.25, d * 0.35, lin), op = p(k, d * 0.38, d * 0.8, back); const R = 190;
    return (
      <g>
        {op < 0.02 ? <g>
          <circle cx={CX} cy={SY} r={R} fill="none" stroke={C.white} strokeWidth={8} strokeDasharray="40 12" strokeDashoffset={-k * 160} />
          {crack > 0 && <path d={`M${CX + R - 20},${SY - 30} l40,18 -30,14 44,22`} stroke={C.glow} strokeWidth={5} fill="none" opacity={crack} />}
        </g> : <g>
          <path d={`M${lerp(CX + R, CX - 360, op)},${lerp(SY, SY + 120, op)} Q${CX - 80},${lerp(SY - R, SY + 40, op)} ${lerp(CX + R, CX + 360, op)},${lerp(SY, SY - 120, op)}`} fill="none" stroke={C.white} strokeWidth={8} strokeLinecap="round" />
          <Head x={lerp(CX + R, CX + 360, op)} y={lerp(SY, SY - 120, op)} a={-18 * op} c={C.white} s={1.3} />
        </g>}
        {op > 0 && op < 1 && range(28).map((i) => { const a = hash(i * 2) * Math.PI * 2, r = 30 + op * (240 + hash(i) * 200); return <rect key={i} x={CX + R + Math.cos(a) * r} y={SY + Math.sin(a) * r} width={10} height={4} fill={C.glow} opacity={1 - op} transform={`rotate(${a * 57} ${CX + R + Math.cos(a) * r} ${SY + Math.sin(a) * r})`} />; })}
        <Lbl x={CX} y={SY + 290} t="BROKEN OPEN" c={C.glow} s={24} o={op} />
      </g>); },
  cut: ({k, d}) => { const sn = p(k, d * 0.35, d * 0.42, lin); const go = p(k, d * 0.42, d * 0.95, back); const ox = lerp(CX - 40, CX + 330, go) + (sn < 1 ? Math.sin(k * 30) * 5 : 0);
    return (
      <g>
        <Goal x={CX + 360} y={SY - 170} s={0.8} lit={go} />
        <rect x={CX - 420} y={SY - 60} width={50} height={120} rx={10} fill={C.card} />
        {sn < 1 ? <path d={`M${CX - 370},${SY} C${CX - 250},${SY + 30} ${CX - 170},${SY - 30} ${ox - 24},${SY}`} fill="none" stroke={C.line} strokeWidth={6} strokeDasharray="14 8" /> : <g opacity={1 - go}><path d={`M${CX - 370},${SY} q60,${40 + go * 90} 110,${80 + go * 160}`} fill="none" stroke={C.line} strokeWidth={6} strokeDasharray="14 8" /><path d={`M${CX - 190},${SY} q60,${50 + go * 90} 90,${110 + go * 140}`} fill="none" stroke={C.line} strokeWidth={6} strokeDasharray="14 8" /></g>}
        {sn > 0 && sn < 1 && <circle cx={CX - 200} cy={SY} r={20 + sn * 60} fill="none" stroke={C.glow} strokeWidth={5} opacity={1 - sn} />}
        {go > 0 && range(5).map((i) => <line key={i} x1={ox - 40 - i * 30} y1={SY - 16 + i * 8} x2={ox - 90 - i * 40} y2={SY - 16 + i * 8} stroke={C.glow} strokeWidth={3} opacity={(1 - go) * 0.8} />)}
        <Dot x={ox} y={SY + lerp(0, -120, go) * Math.sin(go * Math.PI / 2)} r={24} fill c={C.white} glow />
        <Lbl x={CX - 200} y={SY + 130} t="CUT" c={C.glow} s={24} o={sn} />
      </g>); },
  // L11 · name it, interrupt it, one deliberate step
  label: ({k, d}) => { const st = p(k, d * 0.2, d * 0.45, back); const frz = p(k, d * 0.45, d * 0.6); const spin = k * (1 - frz) * 2.2;
    return (
      <g>
        <circle cx={CX} cy={SY} r={170} fill="none" stroke={frz > 0.5 ? C.grey : C.white} strokeWidth={6} strokeDasharray="34 12" strokeDashoffset={-spin * 120} />
        <Head x={CX + 170} y={SY + 4} a={90} c={frz > 0.5 ? C.grey : C.white} />
        <g transform={`translate(${CX + 40} ${SY - 210 + (1 - st) * -300}) rotate(${lerp(-30, -8, st)})`}><path d="M-150,-40 H120 L160,0 L120,40 H-150 Z" fill={C.b3} stroke={C.glow} strokeWidth={3} /><circle cx={118} cy={0} r={8} fill={C.bg} /><Lbl x={-20} y={9} t={'"I\'LL DO IT LATER"'} c="#fff" s={20} /></g>
        <Lbl x={CX} y={SY + 260} t="NAMED" c={C.glow} s={24} o={frz} />
      </g>); },
  stopblock: ({k, d}) => { const dr = p(k, d * 0.1, d * 0.35, (x) => x * x); const hit = k > d * 0.55; const run = hit ? 0.55 : k / d;
    const track = (u: number) => { const a = u * Math.PI * 2 * 1.6 - Math.PI / 2; return {x: CX + Math.cos(a) * 200, y: SY + Math.sin(a) * 200}; };
    const pu = Math.min(run, 0.55) / 0.55 * 0.75; const pos = track(pu);
    return (
      <g>
        <circle cx={CX} cy={SY} r={200} fill="none" stroke={C.dim} strokeWidth={6} />
        <g transform={`translate(${CX + 200} ${lerp(SY - 500, SY - 2, dr)})`}><rect x={-60} y={-24} width={120} height={48} rx={10} fill={C.card} /><Lbl x={0} y={8} t="STOP" c={C.bg} s={20} /></g>
        <Dot x={pos.x} y={pos.y} r={20} fill c={C.glow} glow />
        {hit && <circle cx={CX + 200} cy={SY} r={20 + p(k, d * 0.55, d * 0.8) * 120} fill="none" stroke={C.glow} strokeWidth={5} opacity={1 - p(k, d * 0.55, d * 0.8)} />}
        <Lbl x={CX} y={SY + 8} t={hit ? 'INTERRUPTED' : 'AUTOPILOT'} c={hit ? C.glow : C.grey} s={24} />
      </g>); },
  step: ({k, d}) => { const up = p(k, d * 0.2, d * 0.6, back);
    return (
      <g>
        <path d={`M${CX - 380},${SY + 200} H${CX - 20} V${SY + 20} H${CX + 380}`} fill="none" stroke={C.white} strokeWidth={6} strokeLinejoin="round" />
        <rect x={CX - 20} y={SY + 20} width={400} height={180} fill={C.navy} opacity={0.8} />
        <Dot x={lerp(CX - 150, CX + 160, up)} y={lerp(SY + 176, SY - 4, up) - Math.sin(up * Math.PI) * 120} r={24} fill c={C.white} glow />
        {up > 0.95 && <circle cx={CX + 160} cy={SY + 20} r={20 + p(k, d * 0.6, d * 0.9) * 140} fill="none" stroke={C.glow} strokeWidth={4} opacity={1 - p(k, d * 0.6, d * 0.9)} />}
        <Lbl x={CX + 180} y={SY + 120} t="STEP 1" c={C.glow} s={28} o={up} />
        <Lbl x={CX - 200} y={SY + 260} t="ON PURPOSE" c={C.white} s={20} o={up} />
      </g>); },
  // L12 · you can't build the life you want while repeating what holds you back
  build: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.85, lin) * 12); const fade = p(k, d * 0.1, d * 0.6);
    return (
      <g>
        <g opacity={1 - fade}><circle cx={CX - 260} cy={SY + 60} r={110} fill="none" stroke={C.grey} strokeWidth={5} strokeDasharray="22 10" strokeDashoffset={-k * 50} /><Lbl x={CX - 260} y={SY + 220} t="THE OLD LOOP" c={C.grey} s={18} /></g>
        {range(n).map((i) => { const a = antic(k - (i / 12) * d * 0.85, 0, 0.3, 0.1); const row = Math.floor(i / 3), col = i % 3; return <rect key={i} x={CX + 60 + col * 104} y={SY + 220 - (row + 1) * 74 - (1 - clamp(a)) * 60} width={96} height={66} rx={10} fill={i === n - 1 ? C.b3 : C.card} opacity={clamp(a * 2)} />; })}
        <Goal x={CX + 216} y={SY - 160} s={0.7} lit={p(k, d * 0.75, d * 0.95)} label={false} />
        <Lbl x={CX + 216} y={SY + 270} t="THE LIFE YOU WANT" c={C.glow} s={20} />
      </g>); },
  forward: ({k, d}) => { const q = p(k, d * 0.05, d * 0.8, inOut); const lit = p(k, d * 0.7, d * 0.9);
    return (
      <g>
        {range(9).map((i) => { const x = CX - 380 + ((i * 100 + k * 220) % 900); return <path key={i} d={`M${x},${SY + 100} l26,-26 l-26,-26`} fill="none" stroke={C.glow} strokeWidth={4} opacity={0.2 + 0.2 * Math.sin(i)} />; })}
        <line x1={CX - 360} y1={SY + 74} x2={lerp(CX - 360, CX + 250, q)} y2={SY + 74} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
        <Dot x={lerp(CX - 360, CX + 250, q)} y={SY + 74} r={22} fill c={C.white} glow />
        <Goal x={CX + 300} y={SY - 30} s={1.1} lit={lit} />
        {lit > 0 && <circle cx={CX + 300} cy={SY - 30} r={40 + lit * 200} fill="none" stroke={C.glow} strokeWidth={4} opacity={1 - lit} />}
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {target: 300, lockon: 300, uturn: 300, compass: 240, snooze: 240, dodge: 300, streak: 200, climb: 230, window: 300, analysis: 280,
  capacity: 290, engine: 230, scale: 270, receipt: 260, cycle: 260, tear: 290, reveal: 310, trace: 290, snap: 300, cut: 220, label: 270, stopblock: 230, step: 270, build: 290, forward: 230};

const BAN = [['Not today', 'start fresh tomorrow', 1], ['Just one more', 'episode · autoplay', 2], ['Snoozed', 'remind me later', 0], ['Too risky', 'wait for a sign', 0], ['Skip it', 'you deserve a rest', 1], ['Maybe later', 'not the right time', 0], ['Quick scroll', '5 minutes · 1 hour', 2], ['Tomorrow', 'definitely tomorrow', 1], ['Overthinking', 'what if it fails?', 0], ['Back to normal', 'routine paused', 1], ['Easier option', 'feels better now', 2]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.15, 0.3, 0.45, 0.55, 0.65, 0.75, 0.9, 1, 0.45, 0, 0, 0];

export const Sabotage: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L = lines[li], dm = demos[di];
  const SPACE = 1100, GL = 0.8, FY = 1500, Z = 1.2;
  const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const lineOf = (tt: number) => { let q = 0; while (q < lines.length - 1 && lines[q + 1].s <= tt) q++; return q; };
  const act = (q: number) => (q <= 7 ? 0 : q <= 8 ? 1 : 2);
  const ai = act(li);
  const actStart = lines[lines.findIndex((_, q) => act(q) === ai)].s;
  const gl = ai > 0 ? smooth(clamp((t - actStart + 0.05) / GL)) : 1;
  const camX = lerp((ai - 1) * SPACE, ai * SPACE, gl);
  const chaos = CHAOS[li] ?? 0;
  const focusOn = ai === 2 ? p(t, actStart, actStart + 0.9, inOut) : 0;
  // interruption impulse (0..1): sharp attack, quick decay
  let imp = 0, ii = -1;
  INTR.forEach((ti, i) => { const x = t - ti; if (x > -0.04 && x < 0.5) { const v = x < 0 ? (x + 0.04) / 0.04 : Math.exp(-x * 9); if (v > imp) { imp = v; ii = i; } } });
  if (ai === 2) imp = 0;
  const seed = Math.floor(t * 30);
  // act transitions: chaos → reveal = slice glitch burst; reveal → focus = focus pull (blur to sharp)
  const a1 = lines.findIndex((_, q) => act(q) === 1), a2 = lines.findIndex((_, q) => act(q) === 2);
  const burst = Math.max(0, 1 - Math.abs(t - lines[a1].s) / 0.22);
  const pull = t >= lines[a2].s - 0.3 && t < lines[a2].s + 0.6 ? (t < lines[a2].s ? (t - lines[a2].s + 0.3) / 0.3 : 1 - p(t, lines[a2].s, lines[a2].s + 0.6, inOut)) : 0;
  const frag = Math.max(imp * 0.9, burst);
  // headline: words rise in one after another (kinetic), RGB-split on interruptions
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.length)) * 0.66));
  let wi = 0;
  const headline = (fill2: string | null, dx: number, op: number) => (
    <g opacity={op * (1 - hout)} transform={`translate(${dx} 0)`}>
      {parts.map((ln, j) => (
        <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j === 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
          {(() => { let prev = 0; return ln.split(' ').map((w, q) => { const a = antic(t, L.s - 0.08 + (wi++) * 0.05, 0.36, 0.06); const off = (1 - clamp(a)) * 36; const dy = off - prev; prev = off; return <tspan key={q} dy={dy} opacity={clamp(a * 2.2)}>{w + (q < ln.split(' ').length - 1 ? ' ' : '')}</tspan>; }); })()}
        </text>
      ))}
    </g>
  );
  const nums = (q: number) => (lines[Math.max(0, q)].pill.match(/\d+/g) || ['0', '0']).map((v) => parseInt(v, 10));
  const pk = p(t, L.s, L.s + 0.7, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
  const prepN = Math.round(lerp(n0[0], n1[0], pk)), doneN = Math.round(lerp(n0[1], n1[1], pk));
  const pillHi = li >= 9;
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const stageCY = FY - 280 * Z;

  const renderDemo = (j: number) => {
    if (j < 0 || j >= demos.length) return null;
    const dj = demos[j], Dj = D[dj.id];
    if (!Dj) return null;
    const lj = act(lineOf(dj.s + 0.001));
    const sx = (lj * SPACE - camX) * Z;
    const kj = clamp(t - dj.s, 0, dj.d);
    let o = 1, sc = 1;
    if (j === di - 1) { if (lj === ai) { const x = clamp((t - dm.s) / 0.22); o = 1 - x; sc = 1 - 0.06 * x; } else if (Math.abs(sx) > W * 1.2) return null; }
    // entry transitions vary by act: chaos = glitch / slice / blur-smear; reveal = shard-in; focus = clean wipe / iris
    let fxX = 0, wipe = 1, iris = 1, blurX = 0, glitch = 0;
    if (j === di && di > 0) {
      const q = t - dm.s;
      const fx = lj === 0 ? ['glitch', 'blur', 'glitch', 'pop'][j % 4] : lj === 1 ? ['glitch', 'blur'][j % 2] : ['wipe', 'iris'][j % 2];
      const newAct = lj !== act(lineOf(demos[Math.max(0, di - 1)].s + 0.001));
      if (fx === 'pop' || newAct) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
      if (!newAct) {
        if (fx === 'glitch' && q < 0.26) { glitch = 1 - q / 0.26; fxX = Math.sin(q * 200) * 30 * glitch; o = Math.floor(q * 40) % 3 ? 1 : 0.35; }
        if (fx === 'wipe') wipe = p(t, dm.s, dm.s + 0.42, inOut);
        if (fx === 'iris') iris = p(t, dm.s, dm.s + 0.45, inOut);
        if (fx === 'blur') { const e = p(t, dm.s, dm.s + 0.32); fxX = (1 - e) * 280; blurX = (1 - e) * 30; o = clamp(e * 3); }
      }
    }
    const fo = FLOOR[dj.id] ?? 200;
    const bob = Math.sin(t * 1.4 + j) * 3;
    return (
      <g key={j} opacity={o} transform={`translate(${CX + sx + fxX} ${FY - fo * Z * sc + bob}) scale(${Z * sc}) translate(${-CX} ${-SY})`}>
        {wipe < 1 && <clipPath id={`ew${j}`}><rect x={CX - 700} y={-2000} width={1400 * wipe} height={5000} /></clipPath>}
        {iris < 1 && <clipPath id={`ei${j}`}><circle cx={CX} cy={SY} r={20 + 760 * iris} /></clipPath>}
        {blurX > 0.5 && <filter id={`eb${j}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blurX} 0`} /></filter>}
        {glitch > 0 && range(6).map((r) => <rect key={`gl${r}`} x={CX - 500} y={SY - 300 + hash(r + Math.floor(t * 30)) * 600} width={1000} height={4 + hash(r * 3) * 18} fill={r % 2 ? C.b3 : C.white} opacity={0.35 * glitch} />)}
        <polygon points={`${CX - 90},${-SY - 400} ${CX + 90},${-SY - 400} ${CX + 460},${SY + fo} ${CX - 460},${SY + fo}`} fill="url(#eiSpot)" />
        <ellipse cx={CX} cy={SY + fo} rx={300} ry={14} fill="#fff" opacity={0.06} />
        <g clipPath={wipe < 1 ? `url(#ew${j})` : iris < 1 ? `url(#ei${j})` : undefined}><g filter={blurX > 0.5 ? `url(#eb${j})` : 'url(#g2)'}><Dj k={kj} d={dj.d} /></g></g>
      </g>
    );
  };
  const stage = <g>{[di - 1, di].map(renderDemo)}</g>;
  const BANDS = 7;

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="eiHalo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="eiNeb" cx="50%" cy="45%" r="70%"><stop offset={0} stopColor="#171D29" stopOpacity={0.95} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <linearGradient id="eiSpot" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.1} /><stop offset={1} stopColor="#fff" stopOpacity={0.012} /></linearGradient>
          <linearGradient id="sbScanV" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.glow} stopOpacity={0} /><stop offset={1} stopColor={C.glow} stopOpacity={0.45} /></linearGradient>
          <linearGradient id="eiScan" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.glow} stopOpacity={0} /><stop offset={1} stopColor={C.glow} stopOpacity={0.35} /></linearGradient>
          <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          {frag > 0.03 && <filter id="eiDisp" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.003 0.09" numOctaves={2} seed={seed} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={frag * 110} xChannelSelector="R" yChannelSelector="G" /></filter>}
          {pull > 0.01 && <filter id="eiPull" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={pull * 16} /></filter>}
          <radialGradient id="eiVig" cx="50%" cy="50%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <radialGradient id="eiTunnelVig" cx="50%" cy="58%" r="60%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.55} /></radialGradient>
          {range(BANDS).map((b) => <clipPath key={b} id={`eiBand${b}`}><rect x={-200} y={(b * H) / BANDS} width={W + 400} height={H / BANDS + 1} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#eiNeb)" />
        {/* focus act: a quiet aligned dot grid behind everything */}
        {focusOn > 0 && <g opacity={0.22 * focusOn}>{range(14 * 24).map((i) => { const x = 40 + (i % 14) * 77, y = 60 + Math.floor(i / 14) * 80; return <circle key={i} cx={x} cy={y} r={1.6} fill={C.glow} />; })}</g>}
        {/* chaos act: drifting fragments multiply as focus drains */}
        {ai < 2 && range(Math.round(60 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
        {/* direction field: chevrons drift BACKWARDS (down) while sabotage wins, FORWARD (up) once the pattern is broken */}
        {(() => { const dir = ai === 2 ? -1 : 1; const amt = ai === 2 ? focusOn : ai === 1 ? 0.4 : 0.35 + 0.65 * chaos; return <g opacity={0.16 * amt}>{range(2).map((c) => range(9).map((r) => { const x = c ? W - 70 : 70; const y = (((r * 230 + dir * t * (ai === 2 ? 260 : 150)) % 2070) + 2070) % 2070 - 75; return <path key={`cv${c}${r}`} d={dir > 0 ? `M${x - 26},${y - 12} l26,24 l26,-24` : `M${x - 26},${y + 12} l26,-24 l26,24`} fill="none" stroke={ai === 2 ? C.glow : '#D9E3F2'} strokeWidth={5} strokeLinecap="round" />; }))}</g>; })()}
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} opacity={focusOn} />}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>
        {/* status pill: the FOCUS meter */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-290} y={-30} width={580} height={60} rx={30} fill={pillHi ? C.b3 : C.card} />
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 12)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`PULLED BACK ${prepN} · PROGRESS ${doneN}%`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

        {/* interruptions: notification cards that break into the composition */}
        {INTR.map((ti, i) => { const x = t - ti; const tT = lines[a1].s; const bl = clamp((t - tT) / 0.55); if (x < -0.1 || bl >= 1) return null;
          const fromL = i % 2 === 0, band = Math.floor(hash(i * 7) * 3); const y = [790, 1680, 880][band]; const xf = CX + (hash(i * 3) - 0.5) * 200; const inn = p(x, -0.1, 0.04, (q) => q * q * q); const pkd = p(x, 0.4, 0.85, inOut);
          const px = i < 12 ? (i % 2 ? W - 112 : 112) : 170 + ((i - 12) % 5) * 185, py = i < 12 ? 760 + Math.floor(i / 2) * 118 : 1620 + Math.floor((i - 12) / 5) * 105;
          let bx = lerp(lerp(fromL ? -400 : W + 400, xf, inn), px, pkd), by = lerp(y, py, pkd); const sc = lerp(1, 0.32, pkd); let rot = lerp((hash(i) - 0.5) * 6, (hash(i * 9) - 0.5) * 22, pkd);
          if (bl > 0) { const dx = bx - CX, dy = by - 1150, dl = Math.hypot(dx, dy) || 1; bx += (dx / dl) * 1300 * bl * bl; by += (dy / dl) * 1300 * bl * bl; rot += bl * 90 * (i % 2 ? 1 : -1); }
          const blur = Math.max((1 - inn) * 40, bl * 30); const bn = BAN[i % BAN.length]; const op = lerp(1, 0.5, pkd) * (1 - bl);
          return <g key={`in${i}`} opacity={op}>
            {blur > 0.5 && <filter id={`eiNB${i}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blur} ${bl > 0 ? blur * 0.4 : 0}`} /></filter>}
            <g filter={blur > 0.5 ? `url(#eiNB${i})` : undefined} transform={`translate(${bx} ${by}) rotate(${rot}) scale(${sc})`}>
              {pkd < 0.5 && <g opacity={0.5 * (1 - pkd * 2)}><rect x={-290} y={-46} width={560} height={92} rx={20} fill={C.b3} /><rect x={-270} y={-46} width={560} height={92} rx={20} fill={C.cyan} opacity={0.8} /></g>}
              <PCard w={560} title={bn[0]} sub={bn[1]} ic={bn[2]} />
            </g>
          </g>; })}
        {/* the turn: shockwave that clears the clutter */}
        {(() => { const e = (t - lines[a1].s) / 0.7; if (e < 0 || e > 1) return null; return <g>{[0, 0.12].map((dl) => { const q = clamp(e - dl); return <circle key={dl} cx={CX} cy={1150} r={40 + q * 1300} fill="none" stroke={C.glow} strokeWidth={10 * (1 - q)} opacity={1 - q} />; })}</g>; })()}
        {/* full-frame flash lines on a hit */}
        {imp > 0.25 && range(4).map((r) => <rect key={`fl${r}`} x={0} y={hash(r * 5 + seed) * H} width={W} height={2 + hash(r + seed) * 6} fill={r % 2 ? C.white : C.b3} opacity={0.25 * imp} />)}

        <rect width={W} height={H} fill="url(#eiVig)" />
        {focusOn > 0 && <rect width={W} height={H} fill="url(#eiTunnelVig)" opacity={focusOn * (1 - brand)} />}
        {brand > 0 && <rect width={W} height={H} fill={C.bg} opacity={brand} />}
        <g opacity={0.55 * (1 - brand)}><text x={128} y={168} fontFamily={SANS} fontSize={26} fontWeight={700} fill="#D9E3F2">Tk♛</text><text x={128} y={194} fontFamily={SANS} fontSize={13} fontWeight={600} fill="#8A96AD" letterSpacing={4}>MILLIONAIRE HABITS OS</text></g>
        <rect width={W} height={H} fill="#000" opacity={1 - clamp(t / 0.25)} />
      </svg>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 52, top: 128, width: 66, height: 66, objectFit: 'contain', opacity: 0.55 * (1 - brand)}} />
      {brand > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, BRAND + 0.2, BRAND + 1.0)}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, BRAND + 0.2, BRAND + 2)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
          <div style={{fontFamily: SANS, color: '#D9E3F2', fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
          <div style={{fontFamily: SANS, color: '#8A96AD', fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
