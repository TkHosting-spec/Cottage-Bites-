import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOU'RE PRACTISING THE LIFE YOU'LL EVENTUALLY LIVE (Daily Habits & Routines). Same series engine as Larp It Till You Make
 * It / The Internet Rewards Value: fixed editorial board (kinetic headline + status pill), a new visual every ~1.5 s on the
 * floor line, calm act-to-act camera glide, crown end card, Tk♛ watermark, edge stars, house palette.
 * Repetition is the visual language: loops, takes, worn paths, grooves, stacked days, strands, tallies, a year of squares.
 *  - AVOIDANCE ACT: the same day on repeat, the same script every take, a detour around the hard task wearing deeper, the
 *    decision moved day after day, a habit loop going automatic. Avoidance prompts (snooze, remind me tomorrow…) slide in
 *    and park around the frame; film strips of the same frame scroll the edges. Pill: DAY climbs, SELF-TRUST sinks.
 *  - THE TURN: the old script flips, the day counter rewinds to DAY 1, a shockwave clears every prompt.
 *  - PRACTICE ACT: small deliberate reps, reinforcement (a thread becoming a cable), self-perception, self-trust as a
 *    bridge of kept promises, environment design, the honest caveat (circumstances, resources, opportunities), diverging
 *    trajectories, a year of rehearsals and a corridor of days. Tally marks accumulate at the edges; SELF-TRUST climbs.
 * No human figures.
 */
const TLD = TL as any;
export const RH_SECONDS: number = TLD.duration;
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


/* ===================================================================== rehearsal vocabulary */
const ClockI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle r={20} fill="none" stroke={c} strokeWidth={3.5} /><path d="M0,-11 V0 L8,6" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" /></g>
);
const LoopI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-16,4 A16,16 0 0 1 12,-11 M16,-4 A16,16 0 0 1 -12,11" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" /><path d="M6,-18 L13,-11 L5,-5 M-6,18 L-13,11 L-5,5" fill="none" stroke={c} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const PauseI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-12} y={-16} width={8} height={32} rx={2} fill={c} /><rect x={4} y={-16} width={8} height={32} rx={2} fill={c} /></g>
);
const XIcon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<ClockI key="c" {...r} />, <LoopI key="l" {...r} />, <PauseI key="p" {...r} />][((n % 3) + 3) % 3];
/** an avoidance prompt centred on 0,0 */
const PCard: React.FC<{w?: number; title: string; sub?: string; ic?: number}> = ({w = 440, title, sub = '', ic = 0}) => (
  <g>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={20} fill={C.card} />
    <rect x={-w / 2 + 16} y={-30} width={60} height={60} rx={14} fill={C.b3} />
    <XIcon n={ic} x={-w / 2 + 46} y={0} s={0.72} c="#fff" />
    <text x={-w / 2 + 94} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>{title}</text>
    <text x={-w / 2 + 94} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>{sub}</text>
  </g>
);
const Chk: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path d={`M${x - 24 * s},${y} l${18 * s},${20 * s} l${34 * s},${-40 * s}`} fill="none" stroke={c} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${100 * s * k} 999`} />
);
const Tile: React.FC<{x: number; y: number; w?: number; h?: number; t: string; sub?: string; hi?: boolean; o?: number}> = ({x, y, w = 220, h = 120, t, sub, hi, o = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={hi ? C.b3 : C.navy} stroke={hi ? C.glow : C.line} strokeWidth={4} />
    <text x={0} y={sub ? -4 : 9} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{t}</text>
    {sub && <text x={0} y={30} fontFamily={SANS} fontSize={17} fontWeight={700} fill={hi ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{sub}</text>}
  </g>
);
const Big: React.FC<{x: number; y: number; t: string; s?: number; c?: string; o?: number}> = ({x, y, t, s = 96, c = '#fff', o = 1}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor="middle" opacity={o} letterSpacing={-1}>{t}</text>
);
const pad2 = (n: number) => String(Math.floor(n)).padStart(2, '0');

const D: Record<string, React.FC<DP>> = {
  // L1 · you're practising the life you'll eventually live
  loop: ({k, d}) => { const sp = 1.2 + k * 2.2; const ang = k * sp * Math.PI * 2 * 0.55; const laps = Math.floor(ang / (Math.PI * 2)); const R = 230;
    return (
      <g>
        <circle cx={CX} cy={SY} r={R + 40} fill="url(#eiHalo)" opacity={0.5} />
        {range(24).map((i) => { const a = (i / 24) * Math.PI * 2 - Math.PI / 2; return <line key={i} x1={CX + Math.cos(a) * (R - 18)} y1={SY + Math.sin(a) * (R - 18)} x2={CX + Math.cos(a) * R} y2={SY + Math.sin(a) * R} stroke={i % 6 ? C.grey : '#fff'} strokeWidth={i % 6 ? 3 : 5} />; })}
        {range(Math.min(laps, 14)).map((l) => <circle key={l} cx={CX} cy={SY} r={R + 16 + l * 7} fill="none" stroke={C.glow} strokeWidth={2} opacity={0.5 - l * 0.03} />)}
        {range(16).map((q) => { const a = ang - q * 0.07 - Math.PI / 2; return <circle key={q} cx={CX + Math.cos(a) * R} cy={SY + Math.sin(a) * R} r={14 - q * 0.8} fill={q ? C.b3 : '#fff'} opacity={1 - q / 16} />; })}
        <Lbl x={CX} y={SY - 40} t="DAY" c={C.grey} s={20} />
        <Big x={CX} y={SY + 50} t={`${laps + 1}`} s={110} />
        <Lbl x={CX} y={SY + 330} t="THE SAME DAY, ON REPEAT" c={C.line} s={22} />
      </g>); },
  script: ({k, d}) => { const take = 1 + Math.floor(p(k, 0, d * 0.9, lin) * 46); const L3 = ['07:00  ALARM. SNOOZE.', '07:20  PHONE. SCROLL.', '09:00  BIG TASK. LATER.']; const cl = (k * 2.6) % 1;
    return (
      <g>
        <rect x={CX - 280} y={SY - 200} width={560} height={420} rx={14} fill={C.card} />
        <Lbl x={CX - 240} y={SY - 150} t="SCENE 1 · A NORMAL DAY" c={C.grey} s={18} a="start" />
        {L3.map((l, i) => { const ch = Math.floor(clamp((k - i * d * 0.12) / (d * 0.2)) * l.length); return <text key={i} x={CX - 240} y={SY - 70 + i * 70} fontFamily="'Courier New', monospace" fontSize={30} fontWeight={700} fill={C.bg}>{l.slice(0, ch)}</text>; })}
        <g transform={`translate(${CX + 150} ${SY - 270})`}>
          <rect x={-150} y={0} width={300} height={110} rx={10} fill={C.navy} stroke="#fff" strokeWidth={4} />
          <g transform={`rotate(${-18 * (1 - Math.min(1, cl * 5))} -150 0)`}><rect x={-150} y={-36} width={300} height={34} rx={6} fill="#fff" />{range(6).map((i) => <path key={i} d={`M${-140 + i * 50},-36 l24,0 l-14,34 l-24,0 Z`} fill={C.bg} />)}</g>
          <Lbl x={-130} y={42} t="TAKE" c={C.grey} s={16} a="start" />
          <text x={130} y={88} fontFamily={SANS} fontSize={56} fontWeight={800} fill="#fff" textAnchor="end">{take}</text>
        </g>
        <Lbl x={CX} y={SY + 310} t="SAME SCRIPT. EVERY TAKE." c={C.glow} s={22} />
      </g>); },
  // L2 · every morning, every task, every choice is a rehearsal
  morning: ({k, d}) => { const B = [['WAKE', 0, 0.1], ['PHONE', 0.1, 0.42], ['COFFEE', 0.42, 0.58], ['EMAIL', 0.58, 0.82], ['START', 0.82, 1]] as const; const rows = Math.min(7, 1 + Math.floor(p(k, 0, d * 0.75, lin) * 7)); const DY = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    return (
      <g>
        {range(rows).map((r) => { const e = clamp((p(k, 0, d * 0.75, lin) * 7 - r) * 3); const y = SY - 230 + r * 64; return <g key={r} opacity={e} transform={`translate(${(1 - e) * 80} 0)`}>
          <Lbl x={CX - 340} y={y + 34} t={DY[r]} c={C.grey} s={16} a="start" />
          {B.map(([n, a, b], i) => <g key={n}><rect x={CX - 270 + a * 600 + 3} y={y} width={(b - a) * 600 - 6} height={50} rx={8} fill={n === 'PHONE' ? C.b3 : i % 2 ? C.dim : C.deep} stroke={C.line} strokeOpacity={0.3} />{r === 0 && <Lbl x={CX - 270 + (a + b) * 300} y={y - 12} t={n} c={C.line} s={13} />}</g>)}
        </g>; })}
        <Lbl x={CX} y={SY + 310} t="SEVEN DAYS. ONE SHAPE." c={C.glow} s={22} o={p(k, d * 0.7, d * 0.85)} />
      </g>); },
  rehearsal: ({k, d}) => { const M = [[CX - 260, SY + 120], [CX - 80, SY - 140], [CX + 150, SY + 60], [CX + 270, SY - 160]]; const lp = k * 1.6; const laps = Math.floor(lp); const q = lp % 1; const seg = Math.min(2, Math.floor(q * 3)); const sq = q * 3 - seg; const a = M[seg], b = M[seg + 1];
    return (
      <g>
        <polygon points={`${CX - 40},${SY - 340} ${CX + 40},${SY - 340} ${CX + 380},${SY + 230} ${CX - 380},${SY + 230}`} fill="#fff" opacity={0.05} />
        <polyline points={M.map((m) => m.join(',')).join(' ')} fill="none" stroke={C.glow} strokeWidth={4 + laps * 4} opacity={0.15 + laps * 0.12} strokeLinejoin="round" />
        {M.map(([x, y], i) => <g key={i}><path d={`M${x - 22},${y - 22} L${x + 22},${y + 22} M${x + 22},${y - 22} L${x - 22},${y + 22}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" /><Lbl x={x} y={y + 52} t={`MARK ${i + 1}`} c={C.grey} s={14} /></g>)}
        <circle cx={lerp(a[0], b[0], inOut(sq))} cy={lerp(a[1], b[1], inOut(sq))} r={50} fill="url(#eiHalo)" />
        <circle cx={lerp(a[0], b[0], inOut(sq))} cy={lerp(a[1], b[1], inOut(sq))} r={18} fill="#fff" />
        <Lbl x={CX} y={SY + 310} t={`RUN-THROUGH ${laps + 1} · THE PATH WEARS IN`} c={C.line} s={20} />
      </g>); },
  // L3 · avoid the difficult task often enough and you practise avoidance
  avoid: ({k, d}) => { const per = 0.62; const n = Math.floor(k / per); const q = (k % per) / per;
    const path = (dep: number) => `M${CX - 360},${SY + 60} C${CX - 180},${SY + 60} ${CX - 170},${SY + 60 + dep} ${CX},${SY + 60 + dep} S${CX + 180},${SY + 60} ${CX + 360},${SY + 60}`;
    const dep = 230; const x = lerp(CX - 360, CX + 360, q); const ny = SY + 60 + dep * Math.exp(-Math.pow((x - CX) / 150, 2));
    return (
      <g>
        {range(Math.min(n + 1, 8)).map((i) => <path key={i} d={path(dep - i * 2)} fill="none" stroke={C.glow} strokeWidth={2 + i * 1.4} opacity={0.12 + i * 0.07} />)}
        <rect x={CX - 120} y={SY - 160} width={240} height={200} rx={18} fill={C.navy} stroke="#fff" strokeWidth={5} />
        <Lbl x={CX} y={SY - 70} t="THE HARD" c="#fff" s={24} /><Lbl x={CX} y={SY - 36} t="TASK" c="#fff" s={24} />
        <circle cx={x} cy={ny} r={18} fill="#fff" />
        <circle cx={x} cy={ny} r={44} fill="url(#eiHalo)" />
        <Lbl x={CX} y={SY + 330} t={`DETOURS TAKEN: ${n + 1}`} c={C.glow} s={22} />
      </g>); },
  groove: ({k, d}) => { const depth = p(k, 0, d * 0.9, lin); const NL = 13;
    return (
      <g>
        {range(NL).map((i) => { const y0 = SY - 220 + i * 38; const w = 300 + i * 30; const dd = depth * (40 + i * 7); const pts = range(41).map((j) => { const u = j / 40 - 0.5; return `${CX + u * w * 2},${y0 + dd * Math.exp(-u * u * 40)}`; }).join(' '); return <polyline key={i} points={pts} fill="none" stroke={i % 3 ? C.dim : C.line} strokeWidth={2.5} opacity={0.5 + i * 0.03} />; })}
        {range(10).map((i) => { const q = ((k * 0.8 + i * 0.1) % 1); const y = SY - 220 + q * 12 * 38; const ii = q * 12; return <circle key={i} cx={CX + Math.sin(i * 3 + k * 2) * 30 * (1 - depth)} cy={y + depth * (40 + ii * 7)} r={7} fill={C.glow} />; })}
        <Lbl x={CX} y={SY + 330} t="EASIEST PATH, WORN DEEPER" c={C.line} s={22} />
      </g>); },
  // L4 · postpone the important decision: practising hesitation
  postpone: ({k, d}) => { const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const mv = Math.floor(p(k, d * 0.05, d * 0.9, lin) * 9); const q = p(k % (d * 0.85 / 9), 0, 0.12); const col = mv % 7;
    return (
      <g>
        {DAYS.map((dd, i) => <g key={i}><rect x={CX - 357 + i * 102} y={SY - 160} width={96} height={300} rx={10} fill={C.navy} stroke={C.dim} strokeWidth={3} /><Lbl x={CX - 309 + i * 102} y={SY - 120} t={dd} c={C.grey} s={16} /></g>)}
        {range(mv).map((i) => <path key={i} d={`M${CX - 309 + (i % 7) * 102},${SY + 110} q51,-40 102,0`} fill="none" stroke={C.glow} strokeWidth={2} opacity={0.5} transform={`translate(0 ${-Math.floor(i / 7) * 14})`} />)}
        <g transform={`translate(${CX - 309 + col * 102 + (1 - q) * -40} ${SY - 10})`}><rect x={-52} y={-60} width={104} height={120} rx={12} fill={C.card} /><text y={-14} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.bg} textAnchor="middle">THE BIG</text><text y={14} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.bg} textAnchor="middle">DECISION</text><text y={44} fontFamily={SANS} fontSize={15} fontWeight={700} fill={C.b3} textAnchor="middle">{`MOVED ×${mv}`}</text></g>
        <Lbl x={CX} y={SY + 310} t="NEXT WEEK. AGAIN." c={C.line} s={22} />
      </g>); },
  hover: ({k, d}) => { const sec = k * 7.3; const N = 80; const pts = range(N).map((i) => { const tt = k - i * 0.012; const x = CX + Math.sin(tt * 9) * 120; return `${x},${SY + 40 + i * 2.2}`; }).join(' '); const dx = CX + Math.sin(k * 9) * 120;
    return (
      <g>
        <path d={`M${CX},${SY + 230} V${SY + 40} L${CX - 280},${SY - 240} M${CX},${SY + 40} L${CX + 280},${SY - 240}`} fill="none" stroke={C.line} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />
        <Tile x={CX - 300} y={SY - 270} w={200} h={70} t="OPTION A" /><Tile x={CX + 300} y={SY - 270} w={200} h={70} t="OPTION B" />
        <polyline points={pts} fill="none" stroke={C.glow} strokeWidth={3} opacity={0.6} />
        <circle cx={dx} cy={SY + 40} r={46} fill="url(#eiHalo)" /><circle cx={dx} cy={SY + 40} r={18} fill="#fff" />
        <Lbl x={CX} y={SY + 320} t={`UNDECIDED 00:${pad2(sec / 60 * 60 % 60)}:${pad2((sec * 60) % 60)}`} c={C.glow} s={22} />
      </g>); },
  // L5 · repeat it enough and it becomes automatic
  autopilot: ({k, d}) => { const sp = 0.8 + k * 1.8; const ph = k * sp; const eff = Math.round(lerp(100, 6, p(k, 0, d * 0.9, lin))); const S3 = [['CUE', -Math.PI / 2], ['ROUTINE', Math.PI / 6], ['REWARD', (5 * Math.PI) / 6]] as const; const R = 190;
    return (
      <g>
        <circle cx={CX} cy={SY - 40} r={R} fill="none" stroke={C.dim} strokeWidth={6} />
        {range(14).map((q) => { const a = ph * Math.PI * 2 * 0.5 - q * 0.09 - Math.PI / 2; return <circle key={q} cx={CX + Math.cos(a) * R} cy={SY - 40 + Math.sin(a) * R} r={12 - q * 0.7} fill={C.glow} opacity={1 - q / 14} />; })}
        {S3.map(([n, a]) => <g key={n}><circle cx={CX + Math.cos(a) * R} cy={SY - 40 + Math.sin(a) * R} r={58} fill={C.b3} stroke="#fff" strokeWidth={4} /><text x={CX + Math.cos(a) * R} y={SY - 33 + Math.sin(a) * R} fontFamily={SANS} fontSize={n.length > 4 ? 18 : 22} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={1}>{n}</text></g>)}
        <Lbl x={CX - 300} y={SY + 240} t="CONSCIOUS EFFORT" c={C.grey} s={16} a="start" />
        <rect x={CX - 300} y={SY + 256} width={600} height={16} rx={8} fill={C.dim} /><rect x={CX - 300} y={SY + 256} width={6 * eff} height={16} rx={8} fill={C.line} />
        <Lbl x={CX + 300} y={SY + 240} t={`${eff}%`} c="#fff" s={18} a="end" />
        <Lbl x={CX} y={SY + 330} t="AUTOMATIC" c={C.glow} s={22} o={p(k, d * 0.7, d * 0.85)} />
      </g>); },
  wiring: ({k, d}) => { const NN = range(22).map((i) => ({x: CX - 340 + hash(i * 3) * 680, y: SY - 240 + hash(i * 7) * 460})); const PATH = [0, 5, 9, 13, 17, 20]; const g = p(k, 0, d * 0.85, lin);
    return (
      <g>
        {NN.map((a, i) => NN.slice(i + 1).map((b, j) => Math.hypot(a.x - b.x, a.y - b.y) < 200 ? <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.line} strokeWidth={1.5} opacity={0.3 * (1 - g * 0.7)} /> : null))}
        {PATH.slice(1).map((pi, i) => { const a = NN[PATH[i]], b = NN[pi]; return <g key={pi}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.b3} strokeWidth={3 + g * 12} strokeLinecap="round" /><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.glow} strokeWidth={2} /></g>; })}
        {range(4).map((q) => { const u = ((k * (1 + g * 2) + q * 0.25) % 1) * (PATH.length - 1); const si = Math.floor(u), f2 = u - si; const a = NN[PATH[si]], b = NN[PATH[si + 1]]; return <circle key={q} cx={lerp(a.x, b.x, f2)} cy={lerp(a.y, b.y, f2)} r={9} fill="#fff" />; })}
        {NN.map((n, i) => <circle key={i} cx={n.x} cy={n.y} r={PATH.includes(i) ? 14 : 7} fill={PATH.includes(i) ? '#fff' : C.grey} />)}
        <Lbl x={CX} y={SY + 330} t="THE BRAIN STOPS ASKING" c={C.line} s={22} />
      </g>); },
  // L6 · THE TURN: now flip the rehearsal
  flip: ({k, d}) => { const f = p(k, d * 0.25, d * 0.6, inOut); const sx = Math.abs(Math.cos(f * Math.PI)); const back2 = f > 0.5; const A3 = back2 ? ['START', 'DECIDE', 'LEARN'] : ['AVOID', 'DELAY', 'SCROLL'];
    return (
      <g>
        <circle cx={CX} cy={SY} r={330} fill="url(#eiHalo)" opacity={back2 ? 0.9 : 0.2} />
        <g transform={`translate(${CX} ${SY}) scale(${Math.max(0.02, sx)} 1)`}>
          <rect x={-280} y={-240} width={560} height={480} rx={30} fill={back2 ? C.b3 : C.navy} stroke="#fff" strokeWidth={5} />
          {A3.map((w, i) => <text key={w} y={-90 + i * 110} fontFamily={SANS} fontSize={72} fontWeight={800} fill={back2 ? '#fff' : C.line} textAnchor="middle" letterSpacing={4}>{w}</text>)}
        </g>
        <Lbl x={CX} y={SY + 320} t={back2 ? 'NEW SCRIPT' : 'OLD SCRIPT'} c={back2 ? C.glow : C.grey} s={22} />
      </g>); },
  rewind: ({k, d}) => { const r = p(k, 0, d * 0.8, inOut); const day = Math.round(lerp(365, 1, r)); const R = 230; const ang = -r * Math.PI * 2 * 6;
    return (
      <g>
        {range(24).map((i) => { const a = (i / 24) * Math.PI * 2 - Math.PI / 2; return <line key={i} x1={CX + Math.cos(a) * (R - 18)} y1={SY + Math.sin(a) * (R - 18)} x2={CX + Math.cos(a) * R} y2={SY + Math.sin(a) * R} stroke={i % 6 ? C.grey : '#fff'} strokeWidth={i % 6 ? 3 : 5} />; })}
        {range(20).map((q) => { const a = ang + q * 0.06 - Math.PI / 2; return <circle key={q} cx={CX + Math.cos(a) * R} cy={SY + Math.sin(a) * R} r={14 - q * 0.6} fill={q ? C.glow : '#fff'} opacity={(1 - q / 20) * (0.4 + 0.6 * Math.sin(r * Math.PI))} />; })}
        <path d={`M${CX - 70},${SY - 120} l-50,30 l50,30 Z M${CX - 10},${SY - 120} l-50,30 l50,30 Z`} fill={C.glow} opacity={1 - p(k, d * 0.7, d * 0.85)} />
        <Lbl x={CX} y={SY - 30} t="DAY" c={C.grey} s={20} />
        <Big x={CX} y={SY + 70} t={`${day}`} s={110} c={day === 1 ? C.glow : '#fff'} />
        <Lbl x={CX} y={SY + 330} t="REWRITE THE SCRIPT" c="#fff" s={22} o={p(k, d * 0.7, d * 0.85)} />
      </g>); },
  // L7 · twenty minutes of learning, one commitment kept, the hard thing done first
  triad: ({k, d}) => { const T3 = [['20 MIN', 'LEARNING'], ['1 PROMISE', 'KEPT'], ['HARD THING', 'FIRST']]; const rows = 1 + Math.floor(p(k, d * 0.45, d * 0.9, lin) * 5);
    return (
      <g>
        {T3.map(([a, b], i) => { const e = p(k, d * (0.03 + i * 0.12), d * (0.2 + i * 0.12), back); const ck = p(k, d * (0.15 + i * 0.12), d * (0.28 + i * 0.12)); return <g key={a} transform={`translate(${CX - 240 + i * 240} ${SY - 170}) scale(${e})`}><rect x={-110} y={-80} width={220} height={160} rx={20} fill={ck > 0.5 ? C.b3 : C.navy} stroke={C.glow} strokeWidth={3} /><text y={-16} fontFamily={SANS} fontSize={26} fontWeight={800} fill="#fff" textAnchor="middle">{a}</text><text y={16} fontFamily={SANS} fontSize={17} fontWeight={700} fill={ck > 0.5 ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{b}</text><Chk x={0} y={52} s={0.5} k={ck} /></g>; })}
        {range(rows - 1).map((r) => range(3).map((i) => <rect key={`${r}${i}`} x={CX - 340 + i * 240} y={SY - 40 + r * 52} width={200} height={40} rx={10} fill={C.b3} opacity={0.75 - r * 0.1} />))}
        <Lbl x={CX} y={SY + 320} t="SMALL. DAILY. ON PURPOSE." c={C.glow} s={22} />
      </g>); },
  firstthing: ({k, d}) => { const sw = p(k, d * 0.25, d * 0.6, inOut); const B = [['EMAIL', 1.2], ['MEETINGS', 2.4], ['ADMIN', 1.4], ['HARD THING', 2.0]] as const; const tot = 7; const sc = 640 / tot;
    const order = sw > 0.5 ? [3, 0, 1, 2] : [0, 1, 2, 3]; let acc = 0; const pos: number[] = []; order.forEach((oi) => { pos[oi] = acc; acc += B[oi][1]; });
    const pos0: number[] = []; let a0 = 0; [0, 1, 2, 3].forEach((oi) => { pos0[oi] = a0; a0 += B[oi][1]; }); const pos1: number[] = []; let a1 = 0; [3, 0, 1, 2].forEach((oi) => { pos1[oi] = a1; a1 += B[oi][1]; });
    return (
      <g>
        {['08:00', '11:00', '14:00', '17:00'].map((tt, i) => <Lbl key={tt} x={CX - 320 + i * 213} y={SY - 100} t={tt} c={C.grey} s={15} />)}
        <line x1={CX - 330} y1={SY - 80} x2={CX + 330} y2={SY - 80} stroke={C.line} strokeWidth={2} />
        {B.map(([n, w], i) => { const x = CX - 320 + lerp(pos0[i], pos1[i], sw) * sc; const hard = i === 3; const lift = hard ? Math.sin(sw * Math.PI) * -120 : 0; return <g key={n} transform={`translate(0 ${lift})`}><rect x={x + 3} y={SY - 50} width={w * sc - 6} height={110} rx={14} fill={hard ? C.b3 : C.navy} stroke={hard ? '#fff' : C.dim} strokeWidth={3} /><text x={x + w * sc / 2} y={SY + 12} fontFamily={SANS} fontSize={hard ? 20 : 17} fontWeight={800} fill={hard ? '#fff' : C.line} textAnchor="middle">{n}</text></g>; })}
        <Lbl x={CX} y={SY + 200} t={sw > 0.5 ? 'DONE BEFORE THE DAY ARGUES BACK' : 'LEFT FOR "LATER"'} c={sw > 0.5 ? C.glow : C.grey} s={22} />
      </g>); },
  // L8 · each repeat gets reinforced, and quietly tells you who you are
  strands: ({k, d}) => { const n = 1 + Math.floor(p(k, 0, d * 0.85, lin) * 18);
    return (
      <g>
        {range(n).map((i) => { const ph = i * 0.7; const amp = 6 + n * 1.6; const pts = range(41).map((j) => { const x = CX - 360 + j * 18; return `${x},${SY - 20 + Math.sin(j * 0.45 + ph + k * 2) * amp * (0.4 + 0.6 * hash(i))}`; }).join(' '); return <polyline key={i} points={pts} fill="none" stroke={i === n - 1 ? '#fff' : i % 3 ? C.b3 : C.glow} strokeWidth={i === n - 1 ? 5 : 3} opacity={0.85} />; })}
        <Lbl x={CX - 360} y={SY - 150} t="ONE REPEAT" c={C.grey} s={16} a="start" o={n < 4 ? 1 : 0.3} />
        <Big x={CX} y={SY + 160} t={`×${n}`} s={80} c={C.glow} />
        <Lbl x={CX} y={SY + 310} t="A THREAD BECOMES A CABLE" c="#fff" s={22} />
      </g>); },
  mirror: ({k, d}) => { const W3 = ['…HOPES TO CHANGE', '…IS TRYING', '…SHOWS UP']; const st = Math.min(2, Math.floor(p(k, d * 0.1, d * 0.8, lin) * 3)); const tl = Math.floor(p(k, d * 0.05, d * 0.85, lin) * 20);
    return (
      <g>
        <rect x={CX - 300} y={SY - 230} width={600} height={300} rx={30} fill={C.navy} stroke={st === 2 ? '#fff' : C.line} strokeWidth={5} />
        <rect x={CX - 300} y={SY - 230} width={600} height={300} rx={30} fill={C.b3} opacity={st * 0.45} />
        <Lbl x={CX} y={SY - 150} t="I'M SOMEONE WHO" c={st === 2 ? '#fff' : C.grey} s={22} />
        <text x={CX} y={SY - 40} fontFamily={SANS} fontSize={54} fontWeight={800} fill="#fff" textAnchor="middle">{W3[st]}</text>
        {range(tl).map((i) => { const g5 = Math.floor(i / 5), r = i % 5; const x = CX - 250 + g5 * 130 + r * 20; return r === 4 ? <line key={i} x1={x - 86} y1={SY + 180} x2={x + 4} y2={SY + 120} stroke={C.glow} strokeWidth={5} strokeLinecap="round" /> : <line key={i} x1={x} y1={SY + 110} x2={x} y2={SY + 190} stroke="#fff" strokeWidth={5} strokeLinecap="round" />; })}
        <Lbl x={CX} y={SY + 300} t="YOU READ YOUR OWN EVIDENCE" c={C.glow} s={22} />
      </g>); },
  // L9 · keep your word to yourself long enough and you start to trust yourself
  promises: ({k, d}) => { const R = ['READ 20 PAGES', 'NO PHONE TILL 9', 'TRAIN AT 7', 'SAVE £20']; const tr = Math.round(lerp(41, 78, p(k, d * 0.1, d * 0.85)));
    return (
      <g>
        <Lbl x={CX - 120} y={SY - 230} t="SAID" c={C.grey} s={18} /><Lbl x={CX + 220} y={SY - 230} t="DID" c={C.grey} s={18} />
        {R.map((r, i) => { const a = p(k, d * (0.05 + i * 0.15), d * (0.2 + i * 0.15)); const ck = p(k, d * (0.15 + i * 0.15), d * (0.27 + i * 0.15)); const y = SY - 170 + i * 90; return <g key={r} opacity={a}><rect x={CX - 330} y={y - 34} width={430} height={68} rx={14} fill={C.navy} stroke={C.dim} strokeWidth={3} /><text x={CX - 300} y={y + 10} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" letterSpacing={2}>{r}</text><line x1={CX + 110} y1={y} x2={CX + 110 + 60 * ck} y2={y} stroke={C.glow} strokeWidth={3} strokeDasharray="6 6" /><rect x={CX + 180} y={y - 34} width={80} height={68} rx={14} fill={ck > 0.5 ? C.b3 : C.navy} stroke={C.glow} strokeWidth={3} /><Chk x={CX + 220} y={y + 2} s={0.5} k={ck} /></g>; })}
        <Lbl x={CX - 330} y={SY + 220} t="SELF-TRUST" c={C.grey} s={16} a="start" />
        <rect x={CX - 330} y={SY + 236} width={660} height={18} rx={9} fill={C.dim} /><rect x={CX - 330} y={SY + 236} width={6.6 * tr} height={18} rx={9} fill={C.b3} />
        <Lbl x={CX + 330} y={SY + 220} t={`${tr}%`} c="#fff" s={18} a="end" />
      </g>); },
  bridge: ({k, d}) => { const NP = 12; const n = Math.floor(p(k, d * 0.02, d * 0.7, lin) * NP); const cross = p(k, d * 0.72, d * 0.95, inOut);
    return (
      <g>
        <path d={`M${CX - 420},${SY - 20} H${CX - 300} V${SY + 260} H${CX - 420} Z M${CX + 420},${SY - 20} H${CX + 300} V${SY + 260} H${CX + 420} Z`} fill={C.deep} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX} y={SY + 200} t="THE GAP BETWEEN SAYING AND DOING" c={C.grey} s={16} />
        <path d={`M${CX - 300},${SY - 20} Q${CX},${SY + 50} ${CX + 300},${SY - 20}`} fill="none" stroke={C.line} strokeWidth={2} opacity={n >= NP ? 1 : 0.3} />
        {range(n).map((i) => { const u = (i + 0.5) / NP; const x = CX - 300 + u * 600; const y = SY - 20 + Math.sin(u * Math.PI) * 35; return <rect key={i} x={x - 22} y={y - 10} width={44} height={20} rx={4} fill={C.b3} stroke={C.glow} strokeWidth={2} />; })}
        {cross > 0 && (() => { const x = lerp(CX - 360, CX + 360, cross); const y = (Math.abs(x - CX) < 300 ? SY - 20 + Math.sin(((x - CX + 300) / 600) * Math.PI) * 35 : SY - 20) - 34; return <g><circle cx={x} cy={y} r={44} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={16} fill="#fff" /></g>; })()}
        <Lbl x={CX} y={SY - 160} t={`PROMISES KEPT: ${n}`} c={C.glow} s={22} />
        <Lbl x={CX} y={SY + 320} t="SELF-TRUST, PLANK BY PLANK" c="#fff" s={22} />
      </g>); },
  // L10 · your surroundings write part of the script
  environment: ({k, d}) => { const mv = p(k, d * 0.2, d * 0.65, inOut);
    const I3 = [['PHONE', [CX - 150, SY - 60], [CX + 250, SY - 180]], ['BOOK', [CX + 250, SY + 140], [CX - 150, SY - 60]], ['SHOES', [CX + 250, SY - 180], [CX - 250, SY + 150]]] as const;
    return (
      <g>
        <rect x={CX - 360} y={SY - 260} width={720} height={500} rx={10} fill="none" stroke="#fff" strokeWidth={6} />
        <line x1={CX + 120} y1={SY - 260} x2={CX + 120} y2={SY + 20} stroke="#fff" strokeWidth={6} />
        <rect x={CX - 260} y={SY - 120} width={220} height={120} rx={8} fill={C.deep} stroke={C.dim} strokeWidth={3} /><Lbl x={CX - 150} y={SY + 26} t="DESK" c={C.grey} s={14} />
        <Lbl x={CX + 240} y={SY - 230} t="OTHER ROOM" c={C.grey} s={14} /><Lbl x={CX - 250} y={SY + 220} t="DOOR" c={C.grey} s={14} />
        <rect x={CX - 330} y={SY + 236} width={160} height={8} fill={C.bg} />
        {I3.map(([n, a, b], i) => { const x = lerp(a[0], b[0], mv), y = lerp(a[1], b[1], mv); return <g key={n}><line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke={C.glow} strokeWidth={2} strokeDasharray="6 8" opacity={0.6} /><rect x={x - 70} y={y - 30} width={140} height={60} rx={12} fill={n === 'PHONE' ? C.navy : C.b3} stroke="#fff" strokeWidth={3} /><Lbl x={x} y={y + 8} t={n} c="#fff" s={18} /></g>; })}
        <Lbl x={CX} y={SY + 320} t="MAKE THE RIGHT ACTION THE EASY ONE" c={C.glow} s={20} o={p(k, d * 0.55, d * 0.75)} />
      </g>); },
  friction: ({k, d}) => { const sw = p(k, d * 0.3, d * 0.6, inOut); const steps = (a: number, b: number) => Math.round(lerp(a, b, sw));
    const R2 = [['SCROLL', steps(1, 5), false], ['READ', steps(5, 1), true]] as const;
    return (
      <g>
        <Lbl x={CX} y={SY - 250} t="STEPS TO START" c={C.grey} s={18} />
        {R2.map(([n, s2, good], i) => { const y = SY - 150 + i * 190; return <g key={n}><text x={CX - 330} y={y + 12} fontFamily={SANS} fontSize={36} fontWeight={800} fill={good ? C.glow : C.line}>{n}</text>{range(5).map((j) => <rect key={j} x={CX - 60 + j * 80} y={y - 34} width={66} height={68} rx={12} fill={j < s2 ? (good ? C.b3 : C.dim) : 'none'} stroke={j < s2 ? '#fff' : C.dim} strokeWidth={3} opacity={j < s2 ? 1 : 0.4} />)}<Lbl x={CX + 360} y={y + 60} t={`${s2} ${s2 === 1 ? 'STEP' : 'STEPS'}`} c={C.grey} s={15} a="end" /></g>; })}
        <Lbl x={CX} y={SY + 320} t="DESIGN THE DEFAULT" c="#fff" s={22} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  // L11 · habits won't decide everything: circumstances, resources, opportunities
  factors: ({k, d}) => { const F = [['CIRCUMSTANCES', 0.3, C.dim], ['RESOURCES', 0.25, C.deep], ['OPPORTUNITIES', 0.22, C.grey], ['HABITS', 0.23, C.b3]] as const; const g = p(k, 0, d * 0.6, inOut); let acc = -Math.PI / 2; const R = 200;
    return (
      <g>
        {F.map(([n, v, c], i) => { const a0 = acc, a1 = acc + v * Math.PI * 2 * g; acc += v * Math.PI * 2; const am = (a0 + a1) / 2; const big = a1 - a0 > Math.PI ? 1 : 0; const pop = n === 'HABITS' ? p(k, d * 0.6, d * 0.75, back) * 20 : 0; const ox = Math.cos(am) * pop, oy = Math.sin(am) * pop;
          return <g key={n} transform={`translate(${ox} ${oy})`}><path d={`M${CX},${SY - 40} L${CX + Math.cos(a0) * R},${SY - 40 + Math.sin(a0) * R} A${R},${R} 0 ${big} 1 ${CX + Math.cos(a1) * R},${SY - 40 + Math.sin(a1) * R} Z`} fill={c} stroke={C.bg} strokeWidth={6} />{g > 0.9 && <Lbl x={CX + Math.cos(am) * (R + 80) * (Math.abs(Math.cos(am)) > 0.3 ? 1.1 : 1)} y={SY - 34 + Math.sin(am) * (R + 50)} t={n} c={n === 'HABITS' ? C.glow : C.line} s={17} />}</g>; })}
        <circle cx={CX} cy={SY - 40} r={80} fill={C.bg} />
        <Lbl x={CX} y={SY + 320} t="ONE INFLUENCE. NOT THE ONLY ONE." c="#fff" s={22} />
      </g>); },
  terrain: ({k, d}) => { const g = p(k, d * 0.05, d * 0.9, lin); const N = 70; const hill = (x: number) => Math.sin(x * 9) * 40 + Math.sin(x * 23 + 1) * 18;
    const ground = range(N + 1).map((i) => { const x = i / N; return `${CX - 360 + x * 720},${SY + 200 - hill(x) * 0.6}`; }).join(' ');
    const path = range(N + 1).filter((i) => i / N <= g).map((i) => { const x = i / N; return `${CX - 360 + x * 720},${SY + 120 - x * 300 - hill(x)}`; }).join(' ');
    return (
      <g>
        <polyline points={`${CX - 360},${SY + 260} ${ground} ${CX + 360},${SY + 260}`} fill={C.deep} stroke={C.line} strokeWidth={3} />
        {path && <polyline points={path} fill="none" stroke={C.b3} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
        {path && <polyline points={path} fill="none" stroke={C.glow} strokeWidth={2.5} />}
        <line x1={CX - 360} y1={SY + 120} x2={CX + 360} y2={SY - 180} stroke="#fff" strokeWidth={2} strokeDasharray="8 10" opacity={0.4} />
        <Lbl x={CX + 360} y={SY - 200} t="DIRECTION" c={C.grey} s={15} a="end" />
        <Lbl x={CX} y={SY + 320} t="UNEVEN GROUND. SAME DIRECTION." c="#fff" s={22} />
      </g>); },
  // L12 · but habits decide which direction you're practising in
  trajectories: ({k, d}) => { const g = p(k, d * 0.05, d * 0.85, lin); const N = 60; const day = Math.round(g * 365);
    const line = (sgn: number) => range(N + 1).filter((i) => i / N <= g).map((i) => { const x = i / N; return `${CX - 340 + x * 680},${SY + 20 - sgn * (Math.pow(1.01, x * 365) - 1) * 9}`; }).join(' ');
    return (
      <g>
        <line x1={CX - 340} y1={SY + 20} x2={CX + 340} y2={SY + 20} stroke={C.dim} strokeWidth={2} strokeDasharray="6 8" />
        <polyline points={line(-1)} fill="none" stroke={C.grey} strokeWidth={6} strokeLinecap="round" />
        <polyline points={line(1)} fill="none" stroke={C.b3} strokeWidth={8} strokeLinecap="round" />
        <polyline points={line(1)} fill="none" stroke={C.glow} strokeWidth={2.5} />
        <circle cx={CX - 340} cy={SY + 20} r={12} fill="#fff" />
        {g > 0.85 && <g><Lbl x={CX + 340} y={SY - 300} t="PRACTISING GROWTH" c={C.glow} s={16} a="end" /><Lbl x={CX + 340} y={SY + 290} t="PRACTISING AVOIDANCE" c={C.grey} s={16} a="end" /></g>}
        <Lbl x={CX - 330} y={SY - 300} t={`DAY ${day}`} c="#fff" s={22} a="start" />
        <Lbl x={CX - 330} y={SY - 268} t="SAME START. 1% APART." c={C.grey} s={14} a="start" />
      </g>); },
  vector: ({k, d}) => { const N = 16; const n = Math.floor(p(k, 0, d * 0.65, lin) * N); const sum = p(k, d * 0.68, d * 0.88, inOut); let x = CX - 330, y = SY + 220; const segs: [number, number, number, number][] = [];
    for (let i = 0; i < N; i++) { const a = -0.42 + (hash(i * 3) - 0.5) * 1.3; const L2 = 42; const nx = x + Math.cos(a) * L2, ny = y + Math.sin(a) * L2 * 0.9 - 4; segs.push([x, y, nx, ny]); x = nx; y = ny; }
    const [ex, ey] = [segs[N - 1][2], segs[N - 1][3]];
    return (
      <g>
        {segs.slice(0, n).map(([a, b, c2, d2], i) => <g key={i} opacity={1 - sum * 0.6}><line x1={a} y1={b} x2={c2} y2={d2} stroke={i % 3 ? C.line : C.glow} strokeWidth={5} strokeLinecap="round" /><circle cx={c2} cy={d2} r={6} fill="#fff" /></g>)}
        {sum > 0 && <g><line x1={CX - 330} y1={SY + 220} x2={lerp(CX - 330, ex, sum)} y2={lerp(SY + 220, ey, sum)} stroke={C.b3} strokeWidth={16} strokeLinecap="round" /><line x1={CX - 330} y1={SY + 220} x2={lerp(CX - 330, ex, sum)} y2={lerp(SY + 220, ey, sum)} stroke={C.glow} strokeWidth={4} /></g>}
        <circle cx={CX - 330} cy={SY + 220} r={12} fill="#fff" />
        <Lbl x={CX} y={SY + 320} t={sum > 0.5 ? 'ORDINARY DAYS, ONE DIRECTION' : `DECISION ${n}`} c={sum > 0.5 ? C.glow : C.line} s={22} />
      </g>); },
  days: ({k, d}) => { const n = 1 + Math.floor(p(k, 0, d * 0.85, lin) * 11); const IC = ['WAKE', 'PHONE', 'LATER'];
    return (
      <g>
        {range(n).map((i) => { const z = n - 1 - i; const s = 1 - z * 0.07; const y = SY - 20 - z * 22; const o = clamp(1 - z * 0.1); const e = i === n - 1 ? clamp((p(k, 0, d * 0.85, lin) * 11 - (n - 1)) * 4) : 1; return <g key={i} opacity={o * e} transform={`translate(${CX} ${y + (1 - e) * 120}) scale(${s})`}><rect x={-270} y={-120} width={540} height={240} rx={24} fill={i === n - 1 ? C.card : C.navy} stroke={C.line} strokeWidth={3} /><Lbl x={-230} y={-70} t={`DAY ${i + 1}`} c={i === n - 1 ? C.grey : C.dim} s={18} a="start" />{IC.map((w, j) => <g key={w}><rect x={-230 + j * 160} y={-30} width={140} height={100} rx={14} fill={j === 1 ? C.b3 : i === n - 1 ? C.line : C.deep} /><text x={-160 + j * 160} y={28} fontFamily={SANS} fontSize={20} fontWeight={800} fill={j === 1 ? '#fff' : C.bg} textAnchor="middle">{w}</text></g>)}</g>; })}
        <Lbl x={CX} y={SY + 320} t="REHEARSED, NOT DECIDED" c={C.glow} s={22} />
      </g>); },
  cue: ({k, d}) => { const per = Math.max(0.28, 0.9 - k * 0.25); const ph = (k % per) / per; const n = Math.floor(k / per) + 1; const rt = Math.max(0.2, 3.2 - n * 0.4);
    return (
      <g>
        <g transform={`translate(${CX - 230} ${SY - 40})`}><circle r={110} fill={C.navy} stroke="#fff" strokeWidth={5} /><circle r={110 + ph * 60} fill="none" stroke={C.glow} strokeWidth={4} opacity={1 - ph} /><text y={10} fontFamily={SANS} fontSize={34} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>CUE</text></g>
        <line x1={CX - 110} y1={SY - 40} x2={CX - 110 + 220 * clamp(ph * 3)} y2={SY - 40} stroke={C.glow} strokeWidth={8} strokeLinecap="round" />
        <g transform={`translate(${CX + 230} ${SY - 40})`}><circle r={110} fill={ph > 0.33 ? C.b3 : C.navy} stroke="#fff" strokeWidth={5} /><text y={10} fontFamily={SANS} fontSize={28} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={2}>ACTION</text></g>
        <Lbl x={CX} y={SY + 150} t={`THINKING TIME: ${rt.toFixed(1)} S`} c={C.line} s={22} />
        <Lbl x={CX} y={SY + 320} t="NO DECISION REQUIRED" c={C.glow} s={22} />
      </g>); },
  split: ({k, d}) => { const S2 = [['PRACTISING AVOIDANCE', ['SNOOZE', 'SCROLL', 'LATER'], false], ['PRACTISING GROWTH', ['WAKE', 'READ', 'START'], true]] as const; const wp = p(k, 0, d * 0.3, inOut);
    return (
      <g>
        <line x1={CX} y1={SY - 280} x2={CX} y2={SY - 280 + 560 * wp} stroke="#fff" strokeWidth={4} />
        {S2.map(([h, it, good], i) => { const cx = CX + (i ? 200 : -200); const a = k * (good ? 2.4 : 1.4); return <g key={h} opacity={wp}>
          <Lbl x={cx} y={SY - 230} t={h} c={good ? C.glow : C.grey} s={16} />
          <circle cx={cx} cy={SY} r={140} fill="none" stroke={good ? C.b3 : C.dim} strokeWidth={6} strokeDasharray="20 14" transform={`rotate(${a * 40} ${cx} ${SY})`} />
          {it.map((w, j) => { const an = a + (j / 3) * Math.PI * 2; return <g key={w} transform={`translate(${cx + Math.cos(an) * 140} ${SY + Math.sin(an) * 140})`}><rect x={-62} y={-24} width={124} height={48} rx={24} fill={good ? C.b3 : C.navy} stroke={good ? '#fff' : C.grey} strokeWidth={3} /><text y={8} fontFamily={SANS} fontSize={18} fontWeight={800} fill="#fff" textAnchor="middle">{w}</text></g>; })}
        </g>; })}
        <Lbl x={CX} y={SY + 320} t="SAME LOOP. DIFFERENT SCRIPT." c="#fff" s={22} />
      </g>); },
  skill: ({k, d}) => { const g = p(k, d * 0.05, d * 0.85, lin); const N = 40; const reps = Math.round(g * 50);
    return (
      <g>
        <line x1={CX - 330} y1={SY + 200} x2={CX + 340} y2={SY + 200} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX + 340} y={SY + 240} t="REPS" c={C.grey} s={16} a="end" /><Lbl x={CX - 320} y={SY - 220} t="FLUENCY" c={C.grey} s={16} a="start" />
        {range(N).filter((i) => i / N <= g).map((i) => { const x = i / N; const y = (1 - Math.exp(-x * 4)) * 360 + (hash(i) - 0.5) * 60 * (1 - x); return <rect key={i} x={CX - 320 + x * 650} y={SY + 200 - y} width={12} height={y} rx={4} fill={i % 5 ? C.b3 : C.glow} opacity={0.5 + x * 0.5} />; })}
        <Lbl x={CX - 200} y={SY + 140} t="CLUMSY" c={C.grey} s={16} o={g > 0.1 ? 1 : 0} />
        <Lbl x={CX + 240} y={SY - 220} t="FLUENT" c={C.glow} s={18} o={p(k, d * 0.7, d * 0.85)} />
        <Lbl x={CX} y={SY + 300} t={`REP ${reps}`} c="#fff" s={24} />
      </g>); },
  tilt: ({k, d}) => { const tl = p(k, d * 0.1, d * 0.45, inOut); const ang = lerp(8, -8, tl); const per = 0.7; const q = (k % per) / per;
    return (
      <g>
        <g transform={`rotate(${ang} ${CX} ${SY})`}>
          <rect x={CX - 340} y={SY - 10} width={680} height={20} rx={10} fill={C.line} />
          <rect x={CX - 340} y={SY - 90} width={170} height={80} rx={12} fill={C.navy} stroke={C.grey} strokeWidth={3} /><Lbl x={CX - 255} y={SY - 42} t="SCROLL" c={C.grey} s={18} />
          <rect x={CX + 170} y={SY - 90} width={170} height={80} rx={12} fill={C.b3} stroke="#fff" strokeWidth={3} /><Lbl x={CX + 255} y={SY - 42} t="READ" c="#fff" s={18} />
          <circle cx={CX + (ang < 0 ? 1 : -1) * q * 150} cy={SY - 32} r={22} fill="#fff" />
        </g>
        <path d={`M${CX - 60},${SY + 150} L${CX},${SY + 30} L${CX + 60},${SY + 150} Z`} fill={C.deep} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX} y={SY + 200} t={tl > 0.5 ? 'BOOK ON THE PILLOW · PHONE IN THE KITCHEN' : 'PHONE ON THE PILLOW'} c={C.grey} s={16} />
        <Lbl x={CX} y={SY + 320} t="THE SETUP TILTS THE CHOICE" c={C.glow} s={22} />
      </g>); },
  starts: ({k, d}) => { const g = p(k, d * 0.1, d * 0.85, inOut); const T3 = [['START A', 0.05], ['START B', 0.3], ['START C', 0.55]] as const;
    return (
      <g>
        {T3.map(([n, s0], i) => { const y = SY - 160 + i * 150; const x0 = CX - 300 + s0 * 600; const x1 = x0 + g * 0.35 * 600; return <g key={n}><line x1={CX - 300} y1={y} x2={CX + 330} y2={y} stroke={C.dim} strokeWidth={4} strokeLinecap="round" /><rect x={x0 - 3} y={y - 26} width={6} height={52} fill={C.grey} /><line x1={x0} y1={y} x2={x1} y2={y} stroke={C.b3} strokeWidth={10} strokeLinecap="round" /><circle cx={x1} cy={y} r={16} fill="#fff" /><Lbl x={CX - 330} y={y + 7} t={n} c={C.grey} s={14} a="end" /></g>; })}
        <Lbl x={CX} y={SY + 300} t="DIFFERENT STARTS. HABITS STILL MOVE YOU." c="#fff" s={20} />
      </g>); },
  pattern: ({k, d}) => { const N = 28; const n = Math.floor(p(k, 0, d * 0.6, lin) * N); const lift = p(k, d * 0.6, d * 0.9, inOut);
    return (
      <g>
        {range(n).map((i) => { const col = Math.floor(i / 4), r = i % 4; const st = col; const x = CX - 330 + col * 95 + r * 0; const y = SY + 220 - st * 62 - r * 0; const sx = lerp(CX - 330 + (i % 7) * 95, x, lift), sy = lerp(SY + 220 - Math.floor(i / 7) * 62, y - r * 14, lift); return <rect key={i} x={sx} y={sy - 50} width={82} height={50} rx={8} fill={i === n - 1 ? '#fff' : (i % 4 === 0 ? C.b3 : C.deep)} stroke={C.glow} strokeWidth={2} />; })}
        <Lbl x={CX} y={SY + 320} t={lift > 0.5 ? 'A PATTERN BECOMES A PATH' : 'ONE DAY AT A TIME'} c={lift > 0.5 ? C.glow : C.line} s={22} />
      </g>); },
  // L13 · every day, you're rehearsing your future
  year: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.8, (x) => x * x * 0.4 + x * 0.6) * 364); const glow = p(k, d * 0.8, d * 0.95);
    return (
      <g>
        {range(364).map((i) => { const c2 = Math.floor(i / 7), r = i % 7; const on = i < n; const lvl = on ? 0.35 + 0.65 * clamp(c2 / 52 + hash(i) * 0.3) : 0; return <rect key={i} x={CX - 370 + c2 * 14.3} y={SY - 70 + r * 20} width={11} height={16} rx={2.5} fill={on ? C.b3 : C.dim} opacity={on ? lvl : 0.5} />; })}
        <rect x={CX - 380} y={SY - 90} width={760} height={180} rx={14} fill="none" stroke={C.glow} strokeWidth={3} opacity={glow} />
        <Big x={CX} y={SY + 200} t={`${n + 1 > 364 ? 365 : n + 1}`} s={90} c="#fff" />
        <Lbl x={CX} y={SY + 245} t="REHEARSALS" c={C.grey} s={18} />
        <Lbl x={CX} y={SY + 320} t="ONE YEAR, PRACTISED" c={C.glow} s={22} />
      </g>); },
  corridor: ({k, d}) => { const fly = k * 1.4; const NF = 14;
    return (
      <g>
        <circle cx={CX} cy={SY - 30} r={200} fill="url(#eiHalo)" opacity={0.4 + p(k, 0, d) * 0.6} />
        {range(NF).map((i) => { const zz = ((i - fly) % NF + NF) % NF + 0.6; const s = 1 / zz * 1.4; const w = 440 * s, h = 500 * s; const o = clamp((NF - zz) / 4) * clamp((zz - 1.3) * 2); return <rect key={i} x={CX - w / 2} y={SY - 30 - h / 2} width={w} height={h} rx={20 * s} fill="none" stroke={i % 4 ? C.line : C.glow} strokeWidth={Math.max(1, 5 * s)} opacity={o} />; })}
        <circle cx={CX} cy={SY - 30} r={14} fill="#fff" />
        <Lbl x={CX} y={SY + 320} t="TODAY → THE FUTURE YOU'RE PRACTISING" c="#fff" s={20} />
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {loop: 340, script: 320, morning: 320, rehearsal: 320, avoid: 340, groove: 340, postpone: 320, hover: 330, autopilot: 340, wiring: 340,
  flip: 330, rewind: 340, triad: 330, firstthing: 220, strands: 320, mirror: 310, promises: 280, bridge: 330, environment: 330, friction: 330, factors: 330, terrain: 330, trajectories: 310, vector: 330, year: 330, corridor: 330, days: 320, cue: 320, split: 330, skill: 320, tilt: 320, starts: 300, pattern: 330};

const BAN = [['Snooze', '5 more minutes', 0], ['Remind me tomorrow', 'task postponed', 1], ['Skip today?', 'start fresh Monday', 2], ['Next episode in 5s', 'autoplay on', 0], ['Decide next week', 'moved again', 1], ['Workout skipped', '3rd time this week', 2], ['Later', 'added to someday', 1], ['Course paused', '14 lessons unread', 2], ['Still scrolling', '47 min', 0], ['Big decision', 'rescheduled ×6', 1], ['Not today', 'streak lost', 2]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.5, 0.65, 0.8, 0.95, 1, 0.35, 0, 0, 0, 0, 0, 0, 0];

export const Rehearse: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 4 ? 0 : q <= 5 ? 1 : 2);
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
  const pillHi = li >= 6;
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
        {/* edge field: film strips of the same frame scroll the margins while avoidance is rehearsed; tally marks accumulate at the edges once the new practice starts */}
        {ai < 2 && <g opacity={0.26 * (0.4 + 0.6 * chaos) * (ai === 1 ? 0.4 : 1)}>{[0, 1].map((side) => { const x0 = side ? W - 118 : 30; const off = ((t * (side ? 90 : -90)) % 140 + 140) % 140; return <g key={`fs${side}`}><rect x={x0} y={-20} width={88} height={H + 40} fill="none" stroke="#D9E3F2" strokeWidth={2} />{range(16).map((i) => { const y = -140 + i * 140 + off; return <g key={i}><rect x={x0 + 18} y={y + 14} width={52} height={104} rx={4} fill="none" stroke="#D9E3F2" strokeWidth={1.5} /><circle cx={x0 + 44} cy={y + 66} r={12} fill={i % 4 ? 'none' : C.b3} stroke="#D9E3F2" strokeWidth={1.5} /><rect x={x0 + 4} y={y + 30} width={8} height={12} rx={2} fill="#D9E3F2" /><rect x={x0 + 76} y={y + 30} width={8} height={12} rx={2} fill="#D9E3F2" /><rect x={x0 + 4} y={y + 90} width={8} height={12} rx={2} fill="#D9E3F2" /><rect x={x0 + 76} y={y + 90} width={8} height={12} rx={2} fill="#D9E3F2" /></g>; })}</g>; })}</g>}
        {ai === 2 && (() => { const a2s0 = lines[a2].s; const n = Math.floor(clamp(t - a2s0, 0, 99) * 3.4); return <g opacity={0.34 * focusOn}>{range(Math.min(n, 140)).map((i) => { const side = i % 2, k2 = Math.floor(i / 2); const grp = Math.floor(k2 / 5), r = k2 % 5; const row = Math.floor(grp / 2), col = grp % 2; const born = a2s0 + i / 3.4; const q = clamp((t - born) / 0.25); const gx = side ? W - 150 + col * 62 : 40 + col * 62, gy = H - 110 - row * 66; return r === 4 ? <line key={`tl${i}`} x1={gx - 6} y1={gy + 40} x2={lerp(gx - 6, gx + 48, q)} y2={lerp(gy + 40, gy + 4, q)} stroke={C.glow} strokeWidth={3} strokeLinecap="round" /> : <line key={`tl${i}`} x1={gx + r * 12} y1={gy + 46} x2={gx + r * 12} y2={gy + 46 - 46 * q} stroke="#D9E3F2" strokeWidth={3} strokeLinecap="round" />; })}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 365)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`DAY ${prepN} · SELF-TRUST ${doneN}%`}</text>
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
