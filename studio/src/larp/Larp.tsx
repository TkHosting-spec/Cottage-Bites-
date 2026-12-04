import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * LARP IT TILL YOU MAKE IT (Millionaire Mindset: Build the Foundation of Your Success). Same series engine as The Internet
 * Rewards Value / You're Getting In Your Own Way: fixed editorial board (kinetic headline + status pill), a new visual every
 * ~1.5 s on the floor line, calm act-to-act camera glide, crown end card, Tk♛ watermark, edge stars, house palette.
 * The form follows the argument (performed image → built substance):
 *  - IMAGE ACT: a grand facade that turns out to be cardboard, a stage prop, a rented car, a lifestyle bigger than the
 *    balance, a post performed for watching eyes, image vs reality, their highlights vs your whole story, a magnifying lens.
 *    Performative-success posts slide in and park around the frame; camera flashes pop at the edges. Pill: IMAGE high.
 *  - THE TURN: the future self's standards travel back to today; a shockwave clears every post.
 *  - SUBSTANCE ACT: deliberate decisions, kept promises, self-perception, identity votes, evidence, self-efficacy, the honest
 *    caveat (skill, effort and time still do the work; results lag), aligned direction, then a real foundation and a built
 *    structure. The edges stack quiet bricks, the floor becomes a progress track, SUBSTANCE climbs.
 * No human figures.
 */
const TLD = TL as any;
export const LP_SECONDS: number = TLD.duration;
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


/* ===================================================================== image vs substance vocabulary */
const HeartI: React.FC<{x: number; y: number; s?: number; c?: string; fill?: boolean}> = ({x, y, s = 1, c = C.white, fill}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0,16 C-26,-2 -22,-22 -10,-22 C-4,-22 0,-17 0,-13 C0,-17 4,-22 10,-22 C22,-22 26,-2 0,16 Z" fill={fill ? c : 'none'} stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const EyeI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24,0 Q0,-22 24,0 Q0,22 -24,0 Z" fill="none" stroke={c} strokeWidth={3.5} /><circle r={7} fill={c} /></g>
);
const CamI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24,-12 h12 l5,-8 h14 l5,8 h12 v28 h-48 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /><circle cy={2} r={8} fill="none" stroke={c} strokeWidth={3.5} /></g>
);
const XIcon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<HeartI key="h" {...r} />, <EyeI key="e" {...r} />, <CamI key="c" {...r} />][((n % 3) + 3) % 3];
/** a performative-success post centred on 0,0 */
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
const Coin: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><circle r={30} fill={C.b3} stroke={C.glow} strokeWidth={4} /><circle r={21} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} /><text y={11} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff" textAnchor="middle">£</text></g>
);
const Tile: React.FC<{x: number; y: number; w?: number; h?: number; t: string; sub?: string; hi?: boolean; o?: number}> = ({x, y, w = 220, h = 120, t, sub, hi, o = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={hi ? C.b3 : C.navy} stroke={hi ? C.glow : C.line} strokeWidth={4} />
    <text x={0} y={sub ? -4 : 9} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{t}</text>
    {sub && <text x={0} y={30} fontFamily={SANS} fontSize={17} fontWeight={700} fill={hi ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{sub}</text>}
  </g>
);
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
const Big: React.FC<{x: number; y: number; t: string; s?: number; c?: string; o?: number}> = ({x, y, t, s = 96, c = '#fff', o = 1}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor="middle" opacity={o} letterSpacing={-1}>{t}</text>
);
const Spark: React.FC<{x: number; y: number; r: number; c?: string; o?: number}> = ({x, y, r, c = '#fff', o = 1}) => (
  <path d={`M${x},${y - r} L${x + r * 0.22},${y - r * 0.22} L${x + r},${y} L${x + r * 0.22},${y + r * 0.22} L${x},${y + r} L${x - r * 0.22},${y + r * 0.22} L${x - r},${y} L${x - r * 0.22},${y - r * 0.22} Z`} fill={c} opacity={o} />
);
const gearD = (r: number, n: number) => { const pts: string[] = []; const st = (Math.PI * 2) / n; const R = r * 1.2; for (let i = 0; i < n; i++) { const a = i * st; ([[r, a], [R, a + st * 0.14], [R, a + st * 0.46], [r, a + st * 0.6]] as [number, number][]).forEach(([rr, aa]) => pts.push(`${(Math.cos(aa) * rr).toFixed(1)},${(Math.sin(aa) * rr).toFixed(1)}`)); } return 'M' + pts.join(' L') + ' Z'; };
const CAR = 'M-330,40 L-322,2 Q-302,-28 -232,-40 L-140,-50 Q-80,-110 20,-112 L110,-110 Q190,-100 250,-48 L312,-36 Q340,-28 340,0 L336,40 Z';
/* the facade: a grand front, drawn flat (reused by the foundation scene) */
const Facade: React.FC<{lit?: number}> = ({lit = 1}) => (
  <g>
    <path d={`M${CX - 310},${SY - 160} L${CX},${SY - 290} L${CX + 310},${SY - 160} Z`} fill={C.navy} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    <text x={CX} y={SY - 182} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={8}>SUCCESS</text>
    <rect x={CX - 290} y={SY - 160} width={580} height={22} fill={C.card} />
    <rect x={CX - 290} y={SY - 138} width={580} height={380} fill={C.deep} stroke="#fff" strokeWidth={4} />
    {range(5).map((i) => <rect key={i} x={CX - 262 + i * 122} y={SY - 130} width={34} height={366} fill={C.card} opacity={0.92} />)}
    {range(4).map((i) => range(2).map((r) => <rect key={`${i}${r}`} x={CX - 210 + i * 122} y={SY - 90 + r * 150} width={56} height={92} rx={6} fill={C.b3} opacity={0.35 + 0.55 * lit * hash(i * 3 + r)} />))}
    <rect x={CX - 310} y={SY + 242} width={620} height={18} fill={C.card} />
  </g>
);

const D: Record<string, React.FC<DP>> = {
  // L1 · larp it till you make it
  facade: ({k, d}) => { const turn = p(k, d * 0.38, d * 0.82, inOut); const sx = lerp(1, 0.12, turn); const ex = CX - turn * 150 + 300 * sx;
    return (
      <g>
        {range(10).map((i) => <Spark key={i} x={CX + (hash(i * 3) - 0.5) * 760} y={SY - 300 + hash(i * 5) * 420} r={(8 + hash(i) * 14) * (0.4 + 0.6 * Math.abs(Math.sin(k * 3 + i)))} c={i % 3 ? '#fff' : C.glow} o={0.8 * (1 - turn)} />)}
        <g opacity={turn}>
          <line x1={ex} y1={SY - 120} x2={ex + 330 * turn} y2={SY + 258} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
          <line x1={ex} y1={SY + 60} x2={ex + 190 * turn} y2={SY + 258} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
          <line x1={ex} y1={SY - 280} x2={ex} y2={SY + 258} stroke="#fff" strokeWidth={10} />
          <Lbl x={ex + 210} y={SY + 120} t="CARDBOARD" c={C.grey} s={18} a="start" />
        </g>
        <g transform={`translate(${CX - turn * 150} 0) scale(${sx} 1) translate(${-CX} 0)`}><Facade /></g>
        <Lbl x={CX} y={SY + 330} t={turn < 0.5 ? 'IMPRESSIVE FROM THE FRONT' : 'ZERO DEPTH BEHIND IT'} c={turn < 0.5 ? C.line : C.glow} s={22} />
      </g>); },
  stage: ({k, d}) => { const op = p(k, d * 0.05, d * 0.5, inOut); const wob = Math.sin(k * 5) * 7; const cw = 380 * (1 - op * 0.82);
    return (
      <g>
        <polygon points={`${CX - 30},${SY - 330} ${CX + 30},${SY - 330} ${CX + 230},${SY + 210} ${CX - 230},${SY + 210}`} fill="#fff" opacity={0.08 * op} />
        <ellipse cx={CX} cy={SY + 212} rx={230} ry={18} fill="#fff" opacity={0.12 * op} />
        <g transform={`rotate(${wob} ${CX} ${SY + 200})`} opacity={op}>
          <line x1={CX} y1={SY - 40} x2={CX} y2={SY + 200} stroke={C.line} strokeWidth={8} />
          <rect x={CX - 170} y={SY - 150} width={340} height={120} rx={10} fill={C.card} />
          <text x={CX} y={SY - 74} fontFamily={SANS} fontSize={46} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={4}>RICH</text>
          <Lbl x={CX + 150} y={SY - 40} t="PROP" c={C.grey} s={14} a="end" />
        </g>
        <rect x={CX - 400} y={SY + 210} width={800} height={30} fill={C.deep} stroke={C.line} strokeWidth={3} />
        {[-1, 1].map((sd) => <g key={sd}><rect x={sd < 0 ? CX - 400 : CX + 400 - cw} y={SY - 300} width={cw} height={510} fill={C.b2} opacity={0.9} />{range(6).map((i) => <line key={i} x1={sd < 0 ? CX - 400 + (i + 0.5) * cw / 6 : CX + 400 - (i + 0.5) * cw / 6} y1={SY - 300} x2={sd < 0 ? CX - 400 + (i + 0.5) * cw / 6 : CX + 400 - (i + 0.5) * cw / 6} y2={SY + 210} stroke={C.b3} strokeWidth={3} />)}</g>)}
        <rect x={CX - 420} y={SY - 330} width={840} height={50} rx={8} fill={C.b3} />
        <Lbl x={CX} y={SY + 320} t="LIVE ACTION ROLE PLAY" c={C.glow} s={22} o={p(k, d * 0.45, d * 0.7)} />
      </g>); },
  // L2 · not the rented car, not the lifestyle you can't afford
  rented: ({k, d}) => { const sw = Math.sin(k * 5) * 22 * Math.exp(-k * 0.8); const gl = ((k * 0.9) % 1.2) - 0.1; const tag = p(k, d * 0.25, d * 0.5, back);
    return (
      <g>
        <clipPath id="lpCar"><path d={CAR} transform={`translate(${CX} ${SY + 60})`} /></clipPath>
        <g transform={`translate(${CX} ${SY + 60})`}>
          <path d={CAR} fill={C.deep} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
          <path d="M-120,-52 Q-70,-98 15,-100 L95,-98 Q150,-90 200,-50 Z" fill={C.navy} stroke={C.line} strokeWidth={3} />
          <line x1={-330} y1={0} x2={336} y2={0} stroke={C.b3} strokeWidth={4} />
          {[-200, 220].map((wx) => <g key={wx}><circle cx={wx} cy={40} r={52} fill={C.bg} stroke="#fff" strokeWidth={5} /><circle cx={wx} cy={40} r={22} fill="none" stroke={C.glow} strokeWidth={4} /></g>)}
        </g>
        <g clipPath="url(#lpCar)"><rect x={CX - 400 + gl * 900} y={SY - 100} width={60} height={260} fill="#fff" opacity={0.35} transform={`skewX(-25)`} /></g>
        <g transform={`translate(${CX + 70} ${SY - 50}) rotate(${sw}) scale(${tag})`}>
          <line x1={0} y1={0} x2={0} y2={70} stroke={C.line} strokeWidth={3} />
          <rect x={-90} y={70} width={180} height={96} rx={12} fill={C.card} />
          <circle cx={0} cy={86} r={6} fill={C.bg} />
          <text x={0} y={124} fontFamily={SANS} fontSize={30} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={3}>RENTED</text>
          <text x={0} y={152} fontFamily={SANS} fontSize={18} fontWeight={700} fill={C.grey} textAnchor="middle" letterSpacing={3}>RETURN IN 24H</text>
        </g>
        {range(6).map((i) => <Spark key={i} x={CX - 300 + i * 120} y={SY - 90 + hash(i) * 60} r={10 + 8 * Math.abs(Math.sin(k * 4 + i))} c={C.glow} o={0.7} />)}
        <Lbl x={CX} y={SY + 300} t="BORROWED SHINE" c={C.line} s={22} />
      </g>); },
  afford: ({k, d}) => { const a = p(k, 0, d * 0.3, back), b = p(k, d * 0.2, d * 0.45, back), r = p(k, d * 0.5, d * 0.8); const bal = lerp(620, -4180, r);
    return (
      <g>
        <g transform={`translate(${CX - 190} ${SY - 150}) scale(${a})`}><rect x={-170} y={-90} width={340} height={180} rx={22} fill={C.card} /><Lbl x={0} y={-36} t="LIFESTYLE" c={C.grey} s={18} /><text y={42} fontFamily={SANS} fontSize={64} fontWeight={800} fill={C.bg} textAnchor="middle">£4,800</text></g>
        <g transform={`translate(${CX + 190} ${SY - 150}) scale(${b})`}><rect x={-170} y={-90} width={340} height={180} rx={22} fill={C.navy} stroke={C.line} strokeWidth={4} /><Lbl x={0} y={-36} t="BALANCE" c={C.grey} s={18} /><text y={42} fontFamily={SANS} fontSize={64} fontWeight={800} fill="#fff" textAnchor="middle">£620</text></g>
        <line x1={CX - 340} y1={SY + 120} x2={CX + 340} y2={SY + 120} stroke={C.line} strokeWidth={3} strokeDasharray="10 10" />
        <Lbl x={CX + 350} y={SY + 112} t="£0" c={C.grey} s={16} a="start" />
        <rect x={CX - 60} y={bal >= 0 ? SY + 120 - bal * 0.12 : SY + 120} width={120} height={Math.abs(bal) * 0.035 + 4} rx={8} fill={bal >= 0 ? C.b3 : C.grey} />
        <Big x={CX} y={SY + 300} t={`${bal < 0 ? '−' : ''}£${fmt(Math.abs(bal))}`} s={70} c={bal < 0 ? C.line : '#fff'} />
      </g>); },
  // L3 · looking successful is a performance for other people
  audience: ({k, d}) => { const N = 12; const leave = p(k, d * 0.55, d * 0.9, lin); const show = Math.round(N * p(k, 0, d * 0.35, lin) * (1 - leave)); const watch = Math.round(2400 * show / N);
    return (
      <g>
        <circle cx={CX} cy={SY - 30} r={260} fill="url(#eiHalo)" opacity={show / N} />
        <rect x={CX - 170} y={SY - 230} width={340} height={400} rx={24} fill={C.card} opacity={0.35 + 0.65 * show / N} />
        <rect x={CX - 150} y={SY - 210} width={300} height={250} rx={14} fill={show > 0 ? C.b3 : C.dim} />
        <CamI x={CX} y={SY - 85} s={2} c="#fff" />
        <rect x={CX - 150} y={SY + 66} width={200} height={18} rx={9} fill={C.grey} />
        <HeartI x={CX - 128} y={SY + 128} s={0.9} c={C.b3} fill />
        <text x={CX - 98} y={SY + 138} fontFamily={SANS} fontSize={28} fontWeight={800} fill={C.bg}>{fmt(watch * 0.4)}</text>
        {range(N).map((i) => { const an = (i / N) * Math.PI * 2 - Math.PI / 2; const on = i < show; return on ? <EyeI key={i} x={CX + Math.cos(an) * 360} y={SY - 30 + Math.sin(an) * 290} s={1.1} c={i % 3 ? '#fff' : C.glow} /> : null; })}
        <Lbl x={CX} y={SY + 330} t={`WATCHING ${fmt(watch)}`} c={show ? C.glow : C.grey} s={22} />
      </g>); },
  filter: ({k, d}) => { const dv = CX + Math.sin(k * 2.4 + 1.2) * 250;
    return (
      <g>
        <clipPath id="lpFL"><rect x={CX - 300} y={SY - 230} width={Math.max(0, dv - (CX - 300))} height={460} /></clipPath>
        <clipPath id="lpFR"><rect x={dv} y={SY - 230} width={Math.max(0, CX + 300 - dv)} height={460} /></clipPath>
        <g clipPath="url(#lpFL)">
          <rect x={CX - 300} y={SY - 230} width={600} height={460} rx={26} fill={C.b3} />
          {range(14).map((i) => <Spark key={i} x={CX - 270 + hash(i * 3) * 540} y={SY - 200 + hash(i * 7) * 400} r={8 + hash(i) * 14} o={0.8} />)}
          <Big x={CX} y={SY - 10} t="£48K / MO" s={78} />
          <Lbl x={CX} y={SY + 60} t="LIVING THE DREAM" c="#fff" s={22} />
        </g>
        <g clipPath="url(#lpFR)">
          <rect x={CX - 300} y={SY - 230} width={600} height={460} rx={26} fill={C.navy} stroke={C.line} strokeWidth={4} />
          <Big x={CX} y={SY - 10} t="£1.9K / MO" s={78} c={C.line} />
          <Lbl x={CX} y={SY + 60} t="RENT DUE FRIDAY" c={C.grey} s={22} />
        </g>
        <line x1={dv} y1={SY - 260} x2={dv} y2={SY + 260} stroke="#fff" strokeWidth={5} />
        <circle cx={dv} cy={SY} r={22} fill="#fff" />
        <Lbl x={CX - 160} y={SY - 270} t="IMAGE" c={C.glow} s={20} /><Lbl x={CX + 160} y={SY - 270} t="REALITY" c={C.line} s={20} />
        <Lbl x={CX} y={SY + 320} t="FILTERED FOR AN AUDIENCE" c={C.line} s={20} />
      </g>); },
  // L4 · comparing yourself to their highlights distorts the picture
  highlights: ({k, d}) => { const rv = p(k, d * 0.45, d * 0.85, inOut); const NB = 22; const PEAK = [3, 8, 14, 19];
    return (
      <g>
        <Lbl x={CX - 380} y={SY - 270} t="THEIR FEED" c={C.glow} s={18} a="start" />
        {range(NB).map((i) => { const pk = PEAK.includes(i); const h = pk ? 150 + hash(i) * 50 : 30 + hash(i * 7) * 70; const x = CX - 370 + i * 34; const a = pk ? p(k, i * 0.012 * d, d * 0.2 + i * 0.012 * d, back) : rv; return <rect key={i} x={x} y={SY - 60 - h * a} width={24} height={h * a} rx={5} fill={pk ? C.b3 : C.grey} opacity={pk ? 1 : 0.8} />; })}
        {PEAK.map((i) => <Spark key={i} x={CX - 358 + i * 34} y={SY - 250} r={12} c="#fff" o={0.8 * (1 - rv)} />)}
        <line x1={CX - 380} y1={SY - 60} x2={CX + 380} y2={SY - 60} stroke={C.line} strokeWidth={2} />
        <Lbl x={CX - 380} y={SY + 20} t="YOUR WHOLE STORY" c={C.line} s={18} a="start" />
        {range(NB).map((i) => { const h = 30 + hash(i * 11 + 4) * 120; const a = p(k, d * 0.1 + i * 0.01 * d, d * 0.35 + i * 0.01 * d); return <rect key={i} x={CX - 370 + i * 34} y={SY + 200 - h * a} width={24} height={h * a} rx={5} fill={C.line} opacity={0.75} />; })}
        <line x1={CX - 380} y1={SY + 200} x2={CX + 380} y2={SY + 200} stroke={C.line} strokeWidth={2} />
        <Lbl x={CX} y={SY + 300} t={rv < 0.5 ? 'THEIR BEST 4 MOMENTS' : 'THEY HAVE A WHOLE STORY TOO'} c={rv < 0.5 ? C.glow : '#fff'} s={22} />
      </g>); },
  lens: ({k, d}) => { const on = p(k, 0, d * 0.25, back) * (1 - p(k, d * 0.62, d * 0.88, inOut)); const off = p(k, d * 0.62, d * 0.88, inOut); const hThem = lerp(200, 420, on);
    const lx = lerp(CX + 160, CX + 520, off), ly = SY + 10;
    return (
      <g>
        <rect x={CX - 230} y={SY + 220 - 200} width={140} height={200} rx={10} fill={C.line} />
        <rect x={CX + 90} y={SY + 220 - hThem} width={140} height={hThem} rx={10} fill={C.b3} />
        <line x1={CX - 340} y1={SY + 220} x2={CX + 340} y2={SY + 220} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX - 160} y={SY + 262} t="YOU" c={C.line} s={20} /><Lbl x={CX + 160} y={SY + 262} t="THEM" c={C.glow} s={20} />
        <g opacity={1 - off * 0.9} transform={`translate(${lx} ${ly})`}><circle r={150} fill={C.glow} opacity={0.08} /><circle r={150} fill="none" stroke="#fff" strokeWidth={8} /><line x1={106} y1={106} x2={200} y2={200} stroke="#fff" strokeWidth={22} strokeLinecap="round" /></g>
        <Lbl x={CX} y={SY - 300} t={off < 0.5 ? 'MAGNIFIED' : 'SAME HEIGHT. DIFFERENT LENS.'} c={off < 0.5 ? C.grey : '#fff'} s={22} />
      </g>); },
  // L5 · THE TURN: borrow your future self's standards
  future: ({k, d}) => { const W2 = ['STANDARDS', 'DECISIONS', 'DISCIPLINE']; const P0 = [CX - 250, SY + 170], P1 = [CX + 220, SY - 190], PC = [CX + 260, SY + 160];
    const bez = (q: number) => [ (1 - q) * (1 - q) * P1[0] + 2 * (1 - q) * q * PC[0] + q * q * P0[0], (1 - q) * (1 - q) * P1[1] + 2 * (1 - q) * q * PC[1] + q * q * P0[1] ];
    const arrived = W2.filter((_, i) => k > d * (0.2 + i * 0.22) + d * 0.3).length;
    return (
      <g>
        <path d={`M${P1[0]},${P1[1]} Q${PC[0]},${PC[1]} ${P0[0]},${P0[1]}`} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" opacity={0.7} />
        <circle cx={P1[0]} cy={P1[1]} r={200} fill="url(#eiHalo)" />
        <circle cx={P1[0]} cy={P1[1]} r={88} fill={C.b3} stroke="#fff" strokeWidth={5} />
        <circle cx={P1[0]} cy={P1[1]} r={118 + Math.sin(k * 3) * 6} fill="none" stroke={C.glow} strokeWidth={2} opacity={0.6} />
        <Lbl x={P1[0]} y={P1[1] + 150} t="FUTURE YOU" c={C.glow} s={20} />
        <circle cx={P0[0]} cy={P0[1]} r={50 + arrived * 8} fill={arrived ? C.b3 : C.navy} stroke={arrived ? '#fff' : C.grey} strokeWidth={4} opacity={0.5 + arrived * 0.17} />
        <circle cx={P0[0]} cy={P0[1]} r={(50 + arrived * 8) * 2.2} fill="url(#eiHalo)" opacity={arrived / 3} />
        <Lbl x={P0[0]} y={P0[1] + 110} t="TODAY" c={C.line} s={20} />
        {W2.map((w, i) => { const q = p(k, d * (0.2 + i * 0.22), d * (0.5 + i * 0.22), inOut); if (q <= 0 || q >= 1) return null; const [x, y] = bez(q); return <g key={w} transform={`translate(${x} ${y})`}><rect x={-110} y={-26} width={220} height={52} rx={26} fill={C.card} /><text y={9} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={3}>{w}</text></g>; })}
      </g>); },
  borrow: ({k, d}) => { const R = ['I PAY MYSELF FIRST', 'I KEEP MY WORD', 'I DECIDE ON PURPOSE'];
    return (
      <g>
        <Lbl x={CX} y={SY - 290} t="BORROWED STANDARDS" c={C.glow} s={20} />
        <rect x={CX - 310} y={SY - 250} width={620} height={490} rx={26} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="14 10" />
        {R.map((r, i) => { const a = p(k, d * (0.05 + i * 0.2), d * (0.32 + i * 0.2), ease); const ck = p(k, d * (0.3 + i * 0.2), d * (0.42 + i * 0.2)); const y = SY - 150 + i * 150; return <g key={r} transform={`translate(${(1 - a) * 700} 0)`} opacity={clamp(a * 2)}><rect x={CX - 280} y={y - 52} width={560} height={104} rx={20} fill={ck > 0.5 ? C.b3 : C.card} /><text x={CX - 240} y={y + 10} fontFamily={SANS} fontSize={28} fontWeight={800} fill={ck > 0.5 ? '#fff' : C.bg} letterSpacing={2}>{r}</text><Chk x={CX + 220} y={y + 4} s={0.7} k={ck} c={ck > 0.5 ? '#fff' : C.b3} /></g>; })}
        <Lbl x={CX} y={SY + 300} t="PRACTISED TODAY" c={C.line} s={20} o={p(k, d * 0.7, d * 0.85)} />
      </g>); },
  // L6 · want to be good with money? one deliberate decision today
  decision: ({k, d}) => { const sel = p(k, d * 0.15, d * 0.3, inOut) - p(k, d * 0.3, d * 0.4, inOut) * 0.0; const hes = Math.sin(clamp(k / (d * 0.45)) * Math.PI * 2) * 60 * (1 - p(k, d * 0.3, d * 0.5)); const rx = lerp(CX - 180, CX + 180, p(k, d * 0.3, d * 0.52, inOut)) + hes * (1 - sel * 0.3); const pick = p(k, d * 0.52, d * 0.6); const row = p(k, d * 0.6, d * 0.85, ease);
    return (
      <g>
        <Tile x={CX - 180} y={SY - 120} w={300} h={130} t="IMPRESS" sub="SPEND TO BE SEEN" o={1 - pick * 0.5} />
        <Tile x={CX + 180} y={SY - 120} w={300} h={130} t="BUILD" sub="DECIDE ON PURPOSE" hi={pick > 0.5} />
        <rect x={rx - 162} y={SY - 197} width={324} height={154} rx={26} fill="none" stroke="#fff" strokeWidth={5} opacity={0.9} />
        {pick > 0 && <circle cx={CX + 180} cy={SY - 120} r={160 + pick * 60} fill="none" stroke={C.glow} strokeWidth={3} opacity={1 - pick} />}
        <g opacity={row} transform={`translate(0 ${(1 - row) * 30})`}>
          <rect x={CX - 330} y={SY + 60} width={660} height={110} rx={18} fill={C.navy} stroke={C.line} strokeWidth={3} />
          <Lbl x={CX - 300} y={SY + 106} t="TODAY" c={C.grey} s={16} a="start" />
          <text x={CX - 300} y={SY + 148} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff">£50 → INVESTED</text>
          <Chk x={CX + 270} y={SY + 115} s={0.8} k={row} c={C.glow} />
        </g>
        <Lbl x={CX} y={SY + 300} t="ONE DELIBERATE DECISION" c={C.glow} s={22} o={row} />
      </g>); },
  jars: ({k, d}) => { const J = [['NEEDS', 0.5], ['BUILD', 0.85], ['LIFE', 0.35]] as const;
    return (
      <g>
        <Coin x={CX} y={SY - 260} s={1.6 * (1 - p(k, d * 0.15, d * 0.3))} />
        {J.map(([n, lv], i) => { const x = CX - 250 + i * 250; const drop = p(k, d * (0.18 + i * 0.12), d * (0.4 + i * 0.12), (q) => q * q); const fill = lv * p(k, d * (0.35 + i * 0.12), d * (0.8 + i * 0.05)); return <g key={n}>
          {drop > 0 && drop < 1 && <Coin x={lerp(CX, x, drop)} y={lerp(SY - 260, SY - 20, drop)} s={0.9} />}
          <rect x={x - 85} y={SY + 220 - 220 * fill} width={170} height={220 * fill} rx={10} fill={i === 1 ? C.b3 : C.dim} />
          <path d={`M${x - 90},${SY - 40} v250 a12,12 0 0 0 12,12 h156 a12,12 0 0 0 12,-12 v-250`} fill="none" stroke="#fff" strokeWidth={5} />
          <rect x={x - 100} y={SY - 56} width={200} height={20} rx={8} fill={C.line} />
          <Lbl x={x} y={SY + 290} t={n} c={i === 1 ? C.glow : C.line} s={20} />
        </g>; })}
      </g>); },
  // L7 · want to be disciplined? keep one promise to yourself
  promise: ({k, d}) => { const ck = p(k, d * 0.3, d * 0.5); const st = p(k, d * 0.5, d * 0.62, back);
    return (
      <g>
        <rect x={CX - 300} y={SY - 230} width={600} height={400} rx={28} fill={C.card} />
        <Lbl x={CX - 260} y={SY - 170} t="A PROMISE TO MYSELF" c={C.grey} s={18} a="start" />
        <rect x={CX - 260} y={SY - 110} width={90} height={90} rx={18} fill={ck > 0.05 ? C.b3 : 'none'} stroke={C.b3} strokeWidth={6} />
        <Chk x={CX - 214} y={SY - 66} s={0.9} k={ck} />
        <text x={CX - 145} y={SY - 76} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.bg}>WALK 20 MIN</text>
        <text x={CX - 145} y={SY - 38} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.grey}>06:30 · RAIN OR NOT</text>
        <g transform={`translate(${CX + 150} ${SY + 70}) rotate(-10) scale(${st})`}><rect x={-120} y={-40} width={240} height={80} rx={12} fill="none" stroke={C.b3} strokeWidth={6} /><text y={14} fontFamily={SANS} fontSize={40} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={6}>KEPT</text></g>
        <Lbl x={CX - 260} y={SY + 130} t="WATCHING: 0" c={C.grey} s={18} a="start" />
        <Lbl x={CX} y={SY + 300} t="NOBODY NEEDS TO SEE IT" c={C.line} s={22} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  week: ({k, d}) => { const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']; const n = Math.min(7, Math.floor(p(k, d * 0.05, d * 0.75, lin) * 7.999));
    return (
      <g>
        {DAYS.map((dd, i) => { const x = CX - 345 + i * 115; const on = i < n; const e = clamp((p(k, d * 0.05, d * 0.75, lin) * 7.999 - i) * 2); return <g key={i}>
          {i > 0 && <line x1={x - 115 + 44} y1={SY - 40} x2={x - 44} y2={SY - 40} stroke={on ? C.glow : C.dim} strokeWidth={4} />}
          <circle cx={x} cy={SY - 40} r={44} fill={on ? C.b3 : C.navy} stroke={on ? '#fff' : C.grey} strokeWidth={4} />
          {on ? <Chk x={x} y={SY - 38} s={0.6} k={e} /> : null}
          <Lbl x={x} y={SY + 50} t={dd} c={on ? '#fff' : C.grey} s={20} />
        </g>; })}
        <Big x={CX} y={SY + 200} t={`${n} / 7`} s={84} />
        <Lbl x={CX} y={SY + 300} t="APPLAUSE: 0 · KEPT ANYWAY" c={C.glow} s={20} />
      </g>); },
  // L8 · we judge who we are partly by watching what we do (self-perception)
  observe: ({k, d}) => { const R = ['KEPT MY WORD', 'SAVED ON PURPOSE', 'TRAINED · 30 MIN', 'READ 20 PAGES']; const scan = p(k, d * 0.15, d * 0.7, lin); const con = p(k, d * 0.7, d * 0.85);
    return (
      <g>
        <EyeI x={CX} y={SY - 290} s={2.2} c={C.glow} />
        <path d={`M${CX - 30},${SY - 262} L${CX - 330},${SY - 200} L${CX + 330},${SY - 200} L${CX + 30},${SY - 262} Z`} fill={C.glow} opacity={0.08} />
        {R.map((r, i) => { const a = p(k, i * d * 0.08, i * d * 0.08 + d * 0.2); const y = SY - 150 + i * 92; const read = scan * 4 > i + 0.5; return <g key={r} opacity={a} transform={`translate(${(1 - a) * -60} 0)`}><rect x={CX - 300} y={y - 36} width={600} height={72} rx={14} fill={read ? C.deep : C.navy} stroke={read ? C.glow : C.dim} strokeWidth={3} /><Chk x={CX - 250} y={y + 2} s={0.5} c={C.glow} /><text x={CX - 200} y={y + 10} fontFamily={SANS} fontSize={26} fontWeight={800} fill="#fff" letterSpacing={2}>{r}</text></g>; })}
        {scan > 0 && scan < 1 && <rect x={CX - 320} y={SY - 190 + scan * 370} width={640} height={6} fill={C.glow} opacity={0.8} />}
        <g opacity={con}><rect x={CX - 330} y={SY + 220} width={660} height={86} rx={43} fill={C.b3} /><text x={CX} y={SY + 273} fontFamily={SANS} fontSize={26} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={2}>SO I'M SOMEONE WHO FOLLOWS THROUGH</text></g>
      </g>); },
  identity: ({k, d}) => { const T3 = ['TRYING', 'PRACTISING', 'RELIABLE']; const v = Math.floor(p(k, d * 0.05, d * 0.8, lin) * 12); const st = Math.min(2, Math.floor(v / 4.5));
    return (
      <g>
        {range(12).map((i) => { const t0 = d * 0.05 + (i / 12) * d * 0.75; const q = p(k, t0 - d * 0.12, t0, (x) => x * x); if (q <= 0 || q >= 1) return null; const an = hash(i * 3) * Math.PI * 2; const x = CX + Math.cos(an) * 440 * (1 - q), y = SY - 40 + Math.sin(an) * 340 * (1 - q); return <g key={i} transform={`translate(${x} ${y})`}><rect x={-30} y={-20} width={60} height={40} rx={10} fill={C.glow} /><text y={8} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.bg} textAnchor="middle">+1</text></g>; })}
        <circle cx={CX} cy={SY - 40} r={180 + st * 30} fill="url(#eiHalo)" opacity={0.4 + st * 0.3} />
        <rect x={CX - 260} y={SY - 130} width={520} height={180} rx={30} fill={st === 2 ? C.b3 : C.navy} stroke={st ? '#fff' : C.line} strokeWidth={5} />
        <Lbl x={CX} y={SY - 76} t="I AM" c={st === 2 ? '#fff' : C.grey} s={20} />
        <text x={CX} y={SY + 8} fontFamily={SANS} fontSize={56} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={2}>{T3[st]}</text>
        <Lbl x={CX} y={SY + 160} t={`VOTES CAST: ${v}`} c={C.glow} s={22} />
        <Lbl x={CX} y={SY + 300} t="IDENTITY FOLLOWS ACTION" c={C.line} s={20} />
      </g>); },
  // L9 · every repeated action becomes evidence that you can
  evidence: ({k, d}) => { const n = Math.floor(p(k, d * 0.05, d * 0.85, (x) => x) * 30);
    return (
      <g>
        <path d={`M${CX - 170},${SY - 200} v400 a24,24 0 0 0 24,24 h292 a24,24 0 0 0 24,-24 v-400`} fill={C.navy} stroke="#fff" strokeWidth={6} />
        <rect x={CX - 190} y={SY - 226} width={380} height={28} rx={10} fill={C.line} />
        {range(n).map((i) => { const c = i % 5, r = Math.floor(i / 5); const born = d * 0.05 + (i / 30) * d * 0.8; const q = p(k, born, born + 0.22, (x) => x * x); return <g key={i} transform={`translate(${CX - 120 + c * 60} ${lerp(SY - 300, SY + 190 - r * 62, q)})`}><circle r={26} fill={C.b3} stroke={C.glow} strokeWidth={3} /><Chk x={1} y={1} s={0.36} /></g>; })}
        <Lbl x={CX} y={SY + 300} t={`EVIDENCE · ${n}`} c={C.glow} s={22} />
      </g>); },
  efficacy: ({k, d}) => { const S = 6; const g = p(k, d * 0.05, d * 0.85, lin) * S; const st = Math.min(S - 1, Math.floor(g)); const pct = Math.round(lerp(14, 76, g / S));
    return (
      <g>
        {range(S).map((i) => { const x = CX - 330 + i * 110, h = 60 + i * 60; const on = i <= st; return <rect key={i} x={x} y={SY + 220 - h} width={100} height={h} rx={10} fill={on ? (i === st ? C.b3 : C.deep) : C.navy} stroke={on ? C.glow : C.dim} strokeWidth={3} />; })}
        {(() => { const q = g - st; const x = CX - 280 + st * 110 + clamp(q * 3 - 2) * 110 * (st < S - 1 ? 1 : 0); const y = SY + 220 - (60 + st * 60) - 30 - Math.sin(clamp(q * 3 - 2) * Math.PI) * 50; return <g><circle cx={x} cy={y} r={60} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={22} fill="#fff" /></g>; })()}
        <Lbl x={CX - 330} y={SY - 230} t="SELF-EFFICACY" c={C.grey} s={18} a="start" />
        <Big x={CX - 150} y={SY - 160} t={`I CAN · ${pct}%`} s={64} c="#fff" />
        <Lbl x={CX} y={SY + 300} t="BELIEF, EARNED ONE STEP AT A TIME" c={C.glow} s={20} />
      </g>); },
  // L10 · it won't replace skill, effort, or time
  gears: ({k, d}) => { const join = p(k, d * 0.45, d * 0.6, inOut); const a = k * 90; const G = [['HABITS', CX, SY - 30, 70, true], ['SKILL', CX - 150, SY - 130, 110, false], ['EFFORT', CX + 140, SY - 126, 100, false], ['TIME', CX, SY + 160, 120, false]] as const;
    return (
      <g>
        {G.map(([n, x, y, r, hb], i) => { const rot = hb ? a : -a * (70 / r) * join + (i * 9); const lit = hb || join > 0.5; return <g key={n} transform={`translate(${x} ${y})`}>
          <path d={gearD(r, Math.round(r / 11))} transform={`rotate(${rot})`} fill={hb ? C.b3 : lit ? C.deep : C.navy} stroke={lit ? '#fff' : C.grey} strokeWidth={4} strokeLinejoin="round" />
          <circle r={r * 0.32} fill={C.bg} stroke={lit ? C.glow : C.grey} strokeWidth={3} />
          <text y={hb ? -r * 0.45 : 8} dy={hb ? 0 : 0} fontFamily={SANS} fontSize={hb ? 16 : 22} fontWeight={800} fill={lit ? '#fff' : C.grey} textAnchor="middle" letterSpacing={2} transform={hb ? `translate(0 ${r * 0.45 + 6})` : undefined}>{n}</text>
        </g>; })}
        <Lbl x={CX} y={SY + 330} t={join < 0.5 ? 'HABITS ALONE: SPINNING' : 'SKILL · EFFORT · TIME STILL DO THE WORK'} c={join < 0.5 ? C.grey : C.glow} s={20} />
      </g>); },
  curve: ({k, d}) => { const g = p(k, d * 0.05, d * 0.9, lin); const N = 60; const pts = range(N + 1).filter((i) => i / N <= g).map((i) => { const x = i / N; return `${CX - 330 + x * 660},${SY + 200 - Math.pow(x, 3.2) * 400}`; }).join(' ');
    const M = [['WEEK 1', 0.12], ['MONTH 6', 0.5], ['YEAR 3', 0.92]] as const;
    return (
      <g>
        <line x1={CX - 340} y1={SY + 200} x2={CX + 350} y2={SY + 200} stroke={C.line} strokeWidth={3} />
        <line x1={CX - 340} y1={SY + 200} x2={CX - 340} y2={SY - 230} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX + 350} y={SY + 240} t="TIME" c={C.grey} s={16} a="end" /><Lbl x={CX - 320} y={SY - 210} t="RESULTS" c={C.grey} s={16} a="start" />
        {pts && <polyline points={pts} fill="none" stroke={C.b3} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
        {pts && <polyline points={pts} fill="none" stroke={C.glow} strokeWidth={2.5} />}
        {M.map(([l, x]) => g >= x ? <g key={l}><circle cx={CX - 330 + x * 660} cy={SY + 200 - Math.pow(x, 3.2) * 400} r={10} fill="#fff" /><Lbl x={CX - 330 + x * 660} y={SY + 200 - Math.pow(x, 3.2) * 400 - 26} t={l} c={C.line} s={16} /></g> : null)}
        <Lbl x={CX} y={SY + 310} t="RESULTS LAG. BEHAVIOUR LEADS." c="#fff" s={22} />
      </g>); },
  // L11 · but it points all three in the right direction
  aim: ({k, d}) => { const al = p(k, d * 0.2, d * 0.65, back); const A3 = [['SKILL', -150, 70], ['EFFORT', 0, -60], ['TIME', 150, 130]] as const;
    return (
      <g>
        {[90, 60, 30].map((r, i) => <circle key={r} cx={CX + 300} cy={SY - 20} r={r} fill={i === 2 ? C.b3 : 'none'} stroke={i === 2 ? '#fff' : C.line} strokeWidth={4} />)}
        <circle cx={CX + 300} cy={SY - 20} r={160} fill="url(#eiHalo)" opacity={al} />
        {A3.map(([n, dy, ang], i) => { const y = SY - 20 + dy; const rot = lerp(ang, Math.atan2(-dy * 0.6, 500) * 180 / Math.PI, al); return <g key={n} transform={`translate(${CX - 260} ${y}) rotate(${rot})`}>
          <line x1={0} y1={0} x2={330 + al * 60} y2={0} stroke={al > 0.9 ? C.glow : '#fff'} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${330 + al * 60},0 l-30,-18 M${330 + al * 60},0 l-30,18`} stroke={al > 0.9 ? C.glow : '#fff'} strokeWidth={8} strokeLinecap="round" fill="none" />
          <text x={-20} y={9} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.line} textAnchor="end" letterSpacing={3}>{n}</text>
        </g>; })}
        <Lbl x={CX} y={SY + 300} t={al < 0.5 ? 'SCATTERED' : 'POINTED THE SAME WAY'} c={al < 0.5 ? C.grey : C.glow} s={22} />
      </g>); },
  compass: ({k, d}) => { const ang = Math.sin(k * 6) * 120 * Math.exp(-k * 2.2);
    return (
      <g>
        <circle cx={CX} cy={SY - 20} r={250} fill="url(#eiHalo)" opacity={0.6} />
        <circle cx={CX} cy={SY - 20} r={230} fill={C.navy} stroke="#fff" strokeWidth={6} />
        {range(36).map((i) => { const a = (i / 36) * Math.PI * 2; const L2 = i % 9 === 0 ? 30 : 14; return <line key={i} x1={CX + Math.cos(a) * (220 - L2)} y1={SY - 20 + Math.sin(a) * (220 - L2)} x2={CX + Math.cos(a) * 220} y2={SY - 20 + Math.sin(a) * 220} stroke={i % 9 === 0 ? '#fff' : C.grey} strokeWidth={3} />; })}
        <g transform={`rotate(${ang} ${CX} ${SY - 20})`}><path d={`M${CX},${SY - 200} L${CX + 26},${SY - 20} L${CX - 26},${SY - 20} Z`} fill={C.b3} stroke={C.glow} strokeWidth={3} /><path d={`M${CX},${SY + 160} L${CX + 26},${SY - 20} L${CX - 26},${SY - 20} Z`} fill={C.dim} /><circle cx={CX} cy={SY - 20} r={16} fill="#fff" /></g>
        <Lbl x={CX} y={SY - 270} t="WHO YOU'RE BECOMING" c={C.glow} s={20} />
        <Lbl x={CX} y={SY + 300} t="DIRECTION OVER DISPLAY" c="#fff" s={22} o={p(k, d * 0.5, d * 0.7)} />
      </g>); },
  // L12 · don't pretend to have the results; practise the behaviours that create them
  foundation: ({k, d}) => { const fall = p(k, 0, d * 0.35, (x) => x * x); const B = ['STANDARDS', 'DECISIONS', 'PROMISES', 'REPETITION', 'SKILL', 'TIME']; const ROWS = 5;
    return (
      <g>
        <g opacity={1 - fall} transform={`translate(${CX} ${SY + 260}) scale(1 ${1 - fall * 0.9}) translate(${-CX} ${-SY - 260})`}><g opacity={0.5}><Facade lit={0.2} /></g></g>
        {range(ROWS).map((r) => range(r % 2 ? 5 : 4).map((c) => { const i = r * 5 + c; const t0 = d * 0.2 + i * d * 0.026; const q = p(k, t0, t0 + 0.28, back); const bw = 150; const x = CX - (r % 2 ? 375 : 300) + c * bw; const y = SY + 240 - (r + 1) * 70; return <g key={`${r}${c}`} opacity={clamp(q * 2)} transform={`translate(0 ${(1 - clamp(q)) * -90})`}><rect x={x + 4} y={y + 4} width={bw - 8} height={62} rx={8} fill={(r + c) % 3 === 0 ? C.b3 : C.deep} stroke={C.glow} strokeWidth={3} />{r % 2 === 0 && c < 4 && (r * 2 + c) % 3 === 0 && <text x={x + bw / 2} y={y + 44} fontFamily={SANS} fontSize={16} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={2}>{B[(r + c) % B.length]}</text>}</g>; }))}
        <rect x={CX - 400} y={SY + 240} width={800} height={14} fill={C.line} />
        <Lbl x={CX} y={SY + 320} t="SUBSTANCE, LAID DAILY" c={C.glow} s={22} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  built: ({k, d}) => { const rise = p(k, 0, d * 0.5, inOut); const FL = 4;
    return (
      <g>
        <circle cx={CX} cy={SY} r={300} fill="url(#eiHalo)" opacity={0.5 + 0.5 * rise} />
        {range(3).map((r) => <rect key={r} x={CX - 380 + (r % 2) * 20} y={SY + 240 - (r + 1) * 40} width={760 - (r % 2) * 40} height={36} rx={6} fill={C.deep} stroke={C.glow} strokeWidth={2} />)}
        <clipPath id="lpBuilt"><rect x={CX - 400} y={SY + 120 - 300 * rise} width={800} height={300 * rise + 2} /></clipPath>
        <g clipPath="url(#lpBuilt)">
          <rect x={CX - 170} y={SY - 180} width={340} height={300} fill={C.navy} stroke="#fff" strokeWidth={6} />
          {range(FL).map((f) => range(3).map((c) => { const on = p(k, d * (0.35 + f * 0.07), d * (0.45 + f * 0.07)); return <rect key={`${f}${c}`} x={CX - 130 + c * 95} y={SY + 60 - f * 72} width={70} height={46} rx={6} fill={C.b3} opacity={0.15 + 0.85 * on} />; }))}
        </g>
        <Lbl x={CX} y={SY + 320} t="BUILT. NOT PERFORMED." c="#fff" s={24} o={p(k, d * 0.55, d * 0.75)} />
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {facade: 340, stage: 330, rented: 310, afford: 310, audience: 340, filter: 330, highlights: 310, lens: 280,
  future: 300, borrow: 310, decision: 310, jars: 300, promise: 310, week: 310, observe: 320, identity: 310, evidence: 310, efficacy: 310, gears: 340, curve: 320, aim: 310, compass: 310, foundation: 330, built: 330};

const BAN = [['Just picked up the new car', 'leased · 48 months', 2], ['Rooftop dinner, again', '1.2K likes', 0], ['Designer haul', 'paid on credit', 0], ['First class, as usual', 'upgraded with points', 1], ['Living my best life', 'posted 7× today', 2], ['Watch of the week', 'rented for the shoot', 1], ['Villa weekend', 'split six ways', 0], ['Hustle never sleeps', '£0 earned', 2], ['Rich mindset only', 'sponsored', 1], ['Boss moves', 'filtered', 0], ['New office tour', 'day pass', 2]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.5, 0.7, 0.85, 1, 0.35, 0, 0, 0, 0, 0, 0, 0];

export const Larp: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 3 ? 0 : q <= 4 ? 1 : 2);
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
  const pillHi = li >= 5;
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
        {/* edge field: camera flashes pop at the margins while the image is performed; quiet bricks stack up the edges once substance is being built */}
        {ai < 2 && <g opacity={(0.4 + 0.6 * chaos) * (ai === 1 ? 0.4 : 1)}>{range(12).map((i) => { const sp = 0.55 + hash(i * 2) * 0.4; const ph = t * sp + hash(i); const cyc = Math.floor(ph), q = ph - cyc; if (q > 0.16) return null; const side = (i + cyc) % 2; const x = side ? W - 60 - hash(i * 3 + cyc * 5) * 80 : 60 + hash(i * 3 + cyc * 5) * 80, y = 280 + hash(i * 5 + cyc * 7) * 1450; const e2 = q / 0.16; return <g key={`cf${i}`} opacity={(1 - e2) * 0.75}><circle cx={x} cy={y} r={10 + e2 * 46} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={4 + e2 * 10} fill="#fff" /><line x1={x - 30 - e2 * 30} y1={y} x2={x + 30 + e2 * 30} y2={y} stroke="#D9E3F2" strokeWidth={2} /><line x1={x} y1={y - 30 - e2 * 30} x2={x} y2={y + 30 + e2 * 30} stroke="#D9E3F2" strokeWidth={2} /></g>; })}</g>}
        {ai === 2 && (() => { const a2s0 = lines[a2].s; const n = Math.floor(clamp(t - a2s0, 0, 99) * 3.2); return <g opacity={0.3 * focusOn}>{range(Math.min(n, 120)).map((i) => { const side = i % 2, row = Math.floor(i / 4), col = Math.floor(i / 2) % 2; const born = a2s0 + i / 3.2; const q = clamp((t - born) / 0.35); const x = side ? W - 40 - (col + 1) * 52 + (row % 2) * 26 : 40 + col * 52 - (row % 2) * 26, y = H - 70 - row * 30; return <rect key={`bk${i}`} x={x} y={y - (1 - q) * 30} width={48} height={26} rx={4} fill={(i * 7) % 5 === 0 ? C.b3 : 'none'} stroke="#D9E3F2" strokeWidth={1.5} opacity={q} />; })}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 100)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`IMAGE ${prepN}% · SUBSTANCE ${doneN}%`}</text>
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
