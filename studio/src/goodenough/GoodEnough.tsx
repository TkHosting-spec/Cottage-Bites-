import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * WHY YOU NEVER FEEL GOOD ENOUGH (built on the Approval Trap v3 engine) — rebuilt around the client's reference ("cheap vs expensive animation"):
 *  - a fixed editorial board: bold caps headline with ONE italic serif accent word, a status pill under it
 *    ("SELF-TRUST: LOW" → "HIGH", like the reference's "LOOKS: CHEAP" → "ALIVE"), and a demo stage below;
 *  - a NEW visual demo every ~1.5 s so something fresh is always arriving;
 *  - motion rules from the reference on every element: ease everything (start fast, finish slow),
 *    anticipate (pull back first), overshoot, then settle; tiny caps labels annotate the action.
 * Guide identity (Confidence Accelerator): deep navy, electric/chart blues, pale-blue cards, numbered badges,
 * glowing circuit nodes; brand stars at the edges. No human figures.
 */
const TLD = TL as any;
export const GE_SECONDS: number = TLD.duration;
const BRAND: number = TLD.brand ?? TLD.duration;
const W = 1080, H = 1920, CX = 540, SY = 1150; // demo stage centre
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const SERIF = '"BodoniIt", "Prata", Georgia, serif';
// house palette of the Wealth Is Quieter / Autopilot shorts: obsidian, white glow line-art, silver, Electric Blue
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b2: '#1F4FB8', b3: '#397DFF', b4: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', white: '#FFFFFF'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1); // start fast, finish slow
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1); // overshoot then land
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** anticipate → overshoot → settle: pulls back by `pb` first, overshoots, lands at 1 */
const antic = (t: number, a: number, d = 0.55, pb = 0.12) => { const x = clamp((t - a) / d); if (x <= 0) return 0; if (x < 0.25) return -pb * Math.sin((x / 0.25) * Math.PI / 2); return lerp(-pb, 1, back((x - 0.25) / 0.75)); };

type DP = {k: number; d: number}; // local seconds, demo length

const Lbl: React.FC<{x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, t, c = C.line, a = 'middle', o = 1, s = 22}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor={a} letterSpacing={s * 0.18} opacity={o}>{t}</text>
);
const Dot: React.FC<{x: number; y: number; r?: number; fill?: boolean; c?: string; o?: number; glow?: boolean}> = ({x, y, r = 34, fill, c = C.white, o = 1, glow}) => (
  <g opacity={o}>{glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#a3Halo)" />}<circle cx={x} cy={y} r={r} fill={fill ? c : 'none'} stroke={c} strokeWidth={5} /></g>
);
const Card: React.FC<{x: number; y: number; w: number; h: number; dark?: boolean; o?: number; children?: React.ReactNode}> = ({x, y, w, h, dark, o = 1, children}) => (
  <g opacity={o}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill={dark ? C.navy : C.card} stroke={C.line} strokeWidth={3} />{children}</g>
);
const Thumb: React.FC<{x: number; y: number; s?: number; c?: string; down?: boolean}> = ({x, y, s = 1, c = C.white, down}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${down ? 180 : 0})`}><path d="M-14,2 H-6 V18 H-14 Z M-6,4 L2,-12 Q8,-14 7,-6 L5,2 H15 Q19,3 18,8 L15,16 Q14,18 10,18 H-6" fill="none" stroke={c} strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" /></g>
);
const Eye: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = C.white, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-22,0 Q0,-17 22,0 Q0,17 -22,0 Z" fill="none" stroke={c} strokeWidth={3.2} /><circle r={6} fill={c} /></g>
);
const Meter: React.FC<{v: number; label: string; y?: number; c?: string}> = ({v, label, y = SY + 230, c = C.b3}) => (
  <g>
    <rect x={CX - 330} y={y - 26} width={660} height={52} rx={26} fill="#04102E" stroke={C.line} strokeWidth={3} />
    <rect x={CX - 324} y={y - 20} width={648 * clamp(v)} height={40} rx={20} fill={c} />
    <Lbl x={CX} y={y + 80} t={`${label}  ${Math.round(v * 100)}%`} c={C.card} s={24} />
  </g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  // L1 · why do you never feel good enough?
  target: ({k, d}) => { const v = Math.min(0.95, p(k, 0, d * 0.55) * 0.95); const jump = p(k, d * 0.55, d * 0.75, back); const tx = lerp(0.8, 1.35, jump); const gl = k > d * 0.55 && k < d * 0.7; return (
    <g transform={gl ? `translate(${Math.sin(k * 90) * 8} 0)` : undefined}>
      <rect x={CX - 330} y={SY - 26} width={660} height={52} rx={26} fill="#0B0E14" stroke={C.line} strokeWidth={3} />
      <rect x={CX - 324} y={SY - 20} width={648 * v} height={40} rx={20} fill={C.b3} />
      <line x1={CX - 330 + 660 * Math.min(tx, 1.05)} y1={SY - 80} x2={CX - 330 + 660 * Math.min(tx, 1.05)} y2={SY + 80} stroke={C.white} strokeWidth={5} strokeDasharray="10 8" />
      <Lbl x={CX - 330 + 660 * Math.min(tx, 1.05)} y={SY - 100} t="GOOD ENOUGH" c={C.white} />
      <Lbl x={CX} y={SY + 100} t={jump > 0.5 ? 'THE LINE MOVED AGAIN' : `${Math.round(v * 100)}%`} c={jump > 0.5 ? C.glow : C.line} />
    </g>); },
  glitchme: ({k}) => { const g = Math.abs(Math.sin(k * 7)) > 0.8 ? 1 : 0.25; return (
    <g>
      <Dot x={CX - 14 * g} y={SY} r={70} c="#FF4D6D" o={0.5 * g} />
      <Dot x={CX + 14 * g} y={SY} r={70} c="#3DDBFF" o={0.5 * g} />
      <Dot x={CX} y={SY} r={70} fill c={C.b4} glow />
      {range(7).map((i) => <rect key={i} x={CX - 160} y={SY - 90 + ((i * 37 + k * 300) % 180)} width={320} height={3 + (i % 3) * 3} fill={C.white} opacity={0.12 * g} />)}
      <Lbl x={CX} y={SY + 140} t="NOT ENOUGH?" c={C.line} />
    </g>); },
  // L2 · growing / moving forward
  bars: ({k, d}) => (
    <g>
      {range(6).map((i) => { const h = 50 + i * 42, kk = antic(k, 0.05 + i * (d * 0.1), 0.35, 0.1); return <rect key={i} x={CX - 300 + i * 105} y={SY + 120 - h * Math.max(0, kk)} width={80} height={h * Math.max(0, kk)} rx={10} fill={i === 5 ? C.b3 : '#1E2738'} stroke={C.line} strokeWidth={2} />; })}
      {range(16).map((i) => { const ph = (k * 1.2 + hash(i)) % 1; return <circle key={i} cx={CX + 225 + Math.sin(i) * 40} cy={SY - 120 - ph * 160} r={3} fill={C.glow} opacity={Math.sin(ph * Math.PI)} />; })}
      <Lbl x={CX} y={SY + 175} t="+ PROGRESS" c={C.glow} />
    </g>
  ),
  trail: ({k, d}) => { const x = lerp(CX - 330, CX + 300, p(k, 0, d * 0.9, inOut)); return (
    <g>
      {[0, 1, 2, 3].map((i) => <g key={i}><line x1={CX - 330 + i * 210} y1={SY + 20} x2={CX - 330 + i * 210} y2={SY + 50} stroke={C.line} strokeWidth={3} /><Lbl x={CX - 330 + i * 210} y={SY + 90} t={['DAY 1', 'WEEK 4', 'MONTH 3', 'NOW'][i]} c={x >= CX - 330 + i * 210 ? C.glow : C.grey} s={18} /></g>)}
      {range(10).map((i) => <circle key={i} cx={x - i * 22} cy={SY - 18} r={24 - i * 2} fill={C.b4} opacity={0.5 - i * 0.05} />)}
      <Dot x={x} y={SY - 18} r={26} fill c={C.white} glow />
    </g>); },
  // L3 · their highlight reel
  phone: ({k}) => (
    <g>
      <rect x={CX - 150} y={SY - 270} width={300} height={540} rx={40} fill="#0B0E14" stroke={C.white} strokeWidth={5} />
      <clipPath id="geph"><rect x={CX - 130} y={SY - 230} width={260} height={460} rx={20} /></clipPath>
      <g clipPath="url(#geph)">{range(10).map((i) => { const y = SY - 230 + ((i * 150 - k * 520) % 1500 + 1500) % 1500 - 150; return <g key={i}><rect x={CX - 115} y={y} width={230} height={130} rx={14} fill={i % 2 ? C.b3 : '#1E2738'} stroke={C.line} strokeWidth={2} /><text x={CX} y={y + 82} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.white} textAnchor="middle">{['★', '🏆', '+£', '✓', '♛'][i % 5] === '🏆' ? 'WIN' : ['★', 'WIN', '+£', '✓', '★'][i % 5]}</text></g>; })}</g>
      {range(4).map((i) => <line key={i} x1={CX + 180} y1={SY - 120 + i * 70} x2={CX + 260} y2={SY - 120 + i * 70} stroke={C.grey} strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}
      <Lbl x={CX} y={SY + 330} t="ENDLESS SCROLL" />
    </g>
  ),
  reel: ({k}) => (
    <g>
      <clipPath id="gerl"><rect x={CX - 460} y={SY - 140} width={920} height={280} /></clipPath>
      <g clipPath="url(#gerl)">
        <rect x={CX - 460} y={SY - 130} width={920} height={260} fill="#0B0E14" />
        {range(14).map((i) => { const x = ((i * 220 - k * 1400) % 3080 + 3080) % 3080 - 600; return <g key={i}><rect x={x} y={SY - 90} width={190} height={180} rx={10} fill={i % 3 ? '#1E2738' : C.b3} stroke={C.line} strokeWidth={2} /><text x={x + 95} y={SY + 22} fontFamily={SANS} fontSize={52} fontWeight={800} fill={C.white} textAnchor="middle">{['★', 'WIN', '1ST', '+10K'][i % 4]}</text></g>; })}
        {range(12).map((i) => <rect key={`s${i}`} x={CX - 460 + i * 80} y={SY - 128} width={30} height={14} rx={3} fill={C.grey} opacity={0.6} />)}
        {range(6).map((i) => <line key={`b${i}`} x1={CX - 460} y1={SY - 70 + i * 28} x2={CX + 460} y2={SY - 70 + i * 28} stroke={C.white} strokeWidth={2} opacity={0.06} />)}
      </g>
      <Lbl x={CX} y={SY + 200} t="HIGHLIGHTS ONLY" c={C.line} />
    </g>
  ),
  // L4 · their wins / confidence
  trophies: ({k}) => (
    <g>
      {range(3).map((i) => { const s = antic(k, 0.05 + i * 0.15, 0.4, 0.2); const x = CX - 260 + i * 260; return <g key={i} transform={`translate(${x} ${SY}) scale(${Math.max(0, s)})`}><path d="M-50,-90 H50 V-40 Q50,10 0,20 Q-50,10 -50,-40 Z M-50,-70 Q-90,-70 -80,-35 Q-70,-15 -48,-20 M50,-70 Q90,-70 80,-35 Q70,-15 48,-20 M0,20 V60 M-40,80 H40 V60 H-40 Z" fill="none" stroke={C.white} strokeWidth={5} strokeLinejoin="round" /></g>; })}
      {range(30).map((i) => { const age = k - 0.3; if (age < 0) return null; const a = hash(i) * Math.PI * 2, v = 200 + hash(i * 3) * 300; return <rect key={i} x={CX + Math.cos(a) * v * age} y={SY - 80 + Math.sin(a) * v * age + age * age * 400} width={10} height={16} fill={i % 3 ? C.glow : C.white} transform={`rotate(${age * 400 + i * 30} ${CX + Math.cos(a) * v * age} ${SY - 80 + Math.sin(a) * v * age + age * age * 400})`} opacity={clamp(1.3 - age)} />; })}
      <Lbl x={CX} y={SY + 140} t="THEIR WINS" />
    </g>
  ),
  split: ({k}) => { const w = p(k, 0, 0.4, inOut); return (
    <g>
      <clipPath id="gesL"><rect x={CX - 460} y={SY - 300} width={460 * w} height={600} /></clipPath>
      <clipPath id="gesR"><rect x={CX + 460 - 460 * w} y={SY - 300} width={460 * w} height={600} /></clipPath>
      <g clipPath="url(#gesL)"><rect x={CX - 460} y={SY - 300} width={460} height={600} fill="#0B0E14" /><Dot x={CX - 230} y={SY + 60} r={34} fill c={C.grey} /><Lbl x={CX - 230} y={SY + 150} t="YOU" c={C.grey} /></g>
      <g clipPath="url(#gesR)"><rect x={CX} y={SY - 300} width={460} height={600} fill="#121826" /><polygon points={`${CX + 190},${SY - 300} ${CX + 270},${SY - 300} ${CX + 380},${SY + 110} ${CX + 80},${SY + 110}`} fill="url(#a3Spot)" /><Dot x={CX + 230} y={SY} r={80} fill c={C.b4} glow /><Lbl x={CX + 230} y={SY + 150} t="THEM" c={C.glow} /></g>
      <line x1={CX} y1={SY - 300} x2={CX} y2={SY + 300} stroke={C.white} strokeWidth={4} opacity={w} />
    </g>); },
  // L5 · progress feels like nothing
  dwarf: ({k}) => { const s = p(k, 0.15, 0.7, inOut); return (
    <g>
      {range(6).map((i) => { const h = (50 + i * 30) * lerp(1, 0.35, s); return <rect key={i} x={CX - 380 + i * 40} y={SY + 120 - h} width={30} height={h} rx={6} fill="#1E2738" stroke={C.line} strokeWidth={2} />; })}
      <rect x={CX + 60} y={SY + 120 - 520 * s} width={220} height={520 * s} rx={16} fill={C.b3} />
      <Lbl x={CX - 280} y={SY + 175} t="YOURS" c={C.grey} /><Lbl x={CX + 170} y={SY + 175} t="THEIRS" c={C.glow} />
    </g>); },
  dust: ({k, d}) => { const dis = p(k, d * 0.45, d * 1.05); return (
    <g>
      <text x={CX} y={SY + 30} fontFamily={SANS} fontSize={120} fontWeight={800} fill={C.white} textAnchor="middle" opacity={1 - dis}>+12 WINS</text>
      {range(70).map((i) => { const x0 = CX - 300 + hash(i) * 600, y0 = SY - 40 + hash(i * 3) * 90; const a = dis * (0.6 + hash(i * 5)); return <rect key={i} x={x0 + a * 260 * (0.5 + hash(i * 7))} y={y0 - a * 220 * hash(i * 9) + a * a * 60} width={6} height={6} fill={C.white} opacity={dis > 0 ? clamp(1.2 - a) : 0} />; })}
      <Lbl x={CX} y={SY + 140} t="FORGOTTEN" c={C.grey} o={dis} />
    </g>); },
  // L6 · chapter 1 vs chapter 20
  books: ({k}) => { const n = Math.round(lerp(1, 20, p(k, 0.1, 0.9))); return (
    <g>
      <rect x={CX - 260} y={SY - 40} width={60} height={160} rx={6} fill={C.b3} stroke={C.white} strokeWidth={3} />
      <Lbl x={CX - 230} y={SY + 175} t="CH. 1" c={C.glow} />
      {range(n).map((i) => <rect key={i} x={CX + 60 + (i % 10) * 26} y={SY + 120 - 160 - Math.floor(i / 10) * 0} width={22} height={160} rx={4} fill={i % 2 ? '#1E2738' : '#2A3448'} stroke={C.line} strokeWidth={1.5} transform={i >= 10 ? `translate(0 -170)` : undefined} />)}
      <Lbl x={CX + 190} y={SY + 175} t={`CH. ${n}`} c={C.grey} />
      <text x={CX - 60} y={SY + 60} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.grey} textAnchor="middle">VS</text>
    </g>); },
  offsets: ({k}) => { const m = p(k, 0.05, 0.7, inOut); return (
    <g>
      <clipPath id="geof"><rect x={CX - 420} y={SY - 140} width={840 * m} height={280} /></clipPath>
      <g clipPath="url(#geof)">
        <line x1={CX - 400} y1={SY - 50} x2={CX + 400} y2={SY - 50} stroke={C.grey} strokeWidth={14} strokeLinecap="round" />
        <Lbl x={CX - 400} y={SY - 80} t="THEM · STARTED 10 YEARS AGO" c={C.grey} a="start" s={24} />
        <line x1={CX + 260} y1={SY + 70} x2={CX + 400} y2={SY + 70} stroke={C.b3} strokeWidth={14} strokeLinecap="round" />
        <Lbl x={CX + 400} y={SY + 115} t="YOU · STARTED THIS YEAR" c={C.glow} a="end" s={24} />
      </g>
    </g>); },
  // L7 · questioning potential
  qrain: ({k}) => (
    <g>
      {range(22).map((i) => { const ph = (k * 0.9 + hash(i)) % 1; const x = CX - 300 + hash(i * 3) * 600; return <text key={i} x={x} y={SY - 300 + ph * 380} fontFamily={SANS} fontSize={34 + hash(i) * 30} fontWeight={800} fill={C.grey} textAnchor="middle" opacity={Math.sin(ph * Math.PI)}>?</text>; })}
      <Dot x={CX} y={SY + 60} r={44} fill c={C.b4} o={0.8} />
    </g>
  ),
  ceiling: ({k, d}) => { const y = lerp(SY - 300, SY - 40, p(k, 0.05, d * 0.85, inOut)); return (
    <g>
      <rect x={CX - 340} y={y - 16} width={680} height={16} fill={C.grey} />
      {range(8).map((i) => <line key={i} x1={CX - 320 + i * 90} y1={y - 16} x2={CX - 290 + i * 90} y2={y - 60} stroke={C.grey} strokeWidth={3} />)}
      <Dot x={CX} y={SY + 50} r={44} fill c={C.b4} glow />
      <Lbl x={CX + 360} y={y - 30} t="LIMIT?" c={C.grey} a="end" />
    </g>); },
  // L8 · results, not journey
  hidden: ({k}) => { const r = p(k, 0.25, 0.85, inOut); const path = `M${CX - 360},${SY + 330} L${CX - 260},${SY + 200} L${CX - 200},${SY + 300} L${CX - 100},${SY + 150} L${CX - 20},${SY + 260} L${CX + 60},${SY + 110} L${CX + 120},${SY + 200} L${CX + 220},${SY + 60} L${CX + 260},${SY + 90}`; return (
    <g>
      <line x1={CX - 400} y1={SY + 40} x2={CX + 400} y2={SY + 40} stroke={C.white} strokeWidth={3} />
      <line x1={CX + 260} y1={SY + 40} x2={CX + 260} y2={SY - 60} stroke={C.white} strokeWidth={5} /><path d={`M${CX + 260},${SY - 60} l50,16 l-50,16 Z`} fill={C.white} />
      <Lbl x={CX + 260} y={SY - 90} t="WHAT YOU SEE" c={C.white} />
      <clipPath id="gehd"><rect x={CX - 420} y={SY + 44} width={840} height={400 * r} /></clipPath>
      <g clipPath="url(#gehd)"><path d={path} fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray="10 8" /><Lbl x={CX - 120} y={SY + 380} t="YEARS · FAILURES · PRACTICE" c={C.glow} s={18} /></g>
    </g>); },
  cardflip: ({k, d}) => { const fl = p(k, d * 0.3, d * 0.6, inOut); const sx = Math.abs(Math.cos(fl * Math.PI)); const backSide = fl > 0.5; return (
    <g transform={`translate(${CX} ${SY}) scale(${Math.max(0.03, sx)} 1)`}>
      <rect x={-260} y={-160} width={520} height={320} rx={22} fill={backSide ? '#0B0E14' : C.b3} stroke={C.white} strokeWidth={4} />
      {!backSide ? <text x={0} y={30} fontFamily={SANS} fontSize={90} fontWeight={800} fill={C.white} textAnchor="middle">SUCCESS</text>
        : <g>{['1,000 HOURS', '200 REJECTIONS', '5 YEARS'].map((l, i) => <text key={l} x={0} y={-50 + i * 70} fontFamily={SANS} fontSize={38} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={3}>{l}</text>)}</g>}
    </g>); },
  // L9 · different race
  lanes: ({k}) => (
    <g>
      {range(5).map((i) => { const y = SY - 200 + i * 90, len = 300 + hash(i * 5) * 400, x0 = CX - 400 + hash(i) * 200, ph = ((k * (0.3 + hash(i * 3) * 0.4)) % 1); const x = x0 + ph * len, me = i === 2; return <g key={i}><line x1={x0} y1={y} x2={x0 + len} y2={y} stroke={me ? C.b3 : C.dim} strokeWidth={4} /><line x1={x0 + len} y1={y - 22} x2={x0 + len} y2={y + 22} stroke={me ? C.white : C.grey} strokeWidth={3} />{range(6).map((j) => <circle key={j} cx={x - j * 14} cy={y} r={14 - j * 2} fill={me ? C.b4 : C.grey} opacity={0.6 - j * 0.09} />)}<Dot x={x} y={y} r={16} fill c={me ? C.white : C.grey} /></g>; })}
      <Lbl x={CX} y={SY + 290} t="DIFFERENT START · DIFFERENT FINISH" c={C.line} s={18} />
    </g>
  ),
  clocks: ({k}) => (
    <g>
      {range(4).map((i) => { const x = CX - 330 + i * 220, a = (k * (40 + i * 30) + i * 70) % 360, me = i === 1; return <g key={i}><circle cx={x} cy={SY} r={80} fill="#0B0E14" stroke={me ? C.b3 : C.line} strokeWidth={4} />{range(12).map((j) => <line key={j} x1={x + Math.cos(j * Math.PI / 6) * 66} y1={SY + Math.sin(j * Math.PI / 6) * 66} x2={x + Math.cos(j * Math.PI / 6) * 74} y2={SY + Math.sin(j * Math.PI / 6) * 74} stroke={C.line} strokeWidth={2} />)}<line x1={x} y1={SY} x2={x + Math.sin(a * Math.PI / 180) * 56} y2={SY - Math.cos(a * Math.PI / 180) * 56} stroke={me ? C.glow : C.white} strokeWidth={5} strokeLinecap="round" /><Lbl x={x} y={SY + 130} t={me ? 'YOURS' : ''} c={C.glow} s={18} /></g>; })}
      <Lbl x={CX} y={SY + 200} t="EVERYONE'S TIMELINE IS DIFFERENT" c={C.line} s={18} />
    </g>
  ),
  // L10 · look back
  rewind: ({k, d}) => { const r = 1 - p(k, 0.05, d * 0.8, inOut); const vhs = r > 0.1 && r < 0.95; return (
    <g transform={vhs ? `translate(${Math.sin(k * 60) * 3} 0)` : undefined}>
      <path d={`M${CX - 340},${SY + 60} C${CX - 200},${SY + 40} ${CX - 60},${SY - 20} ${CX + 80},${SY - 60} S${CX + 280},${SY - 160} ${CX + 340},${SY - 180}`} pathLength={1} strokeDasharray={`${r} 1`} fill="none" stroke={C.glow} strokeWidth={5} />
      <Dot x={CX - 340} y={SY + 60} r={16} fill c={C.white} />
      <Lbl x={CX - 340} y={SY + 110} t="DAY 1" c={C.white} />
      <text x={CX + 260} y={SY + 90} fontFamily={SANS} fontSize={60} fontWeight={800} fill={C.white} opacity={0.8}>◀◀</text>
      {vhs && range(4).map((i) => <rect key={i} x={CX - 420} y={SY - 200 + ((i * 97 + k * 500) % 400)} width={840} height={4} fill={C.white} opacity={0.15} />)}
    </g>); },
  thennow: ({k}) => { const sw = p(k, 0.1, 0.6, inOut); return (
    <g>
      <line x1={lerp(CX - 420, CX, sw)} y1={SY - 260} x2={lerp(CX - 420, CX, sw)} y2={SY + 200} stroke={C.white} strokeWidth={4} />
      <Dot x={CX - 220} y={SY + 60} r={24} fill c={C.grey} /><Lbl x={CX - 220} y={SY + 140} t="THEN" c={C.grey} />
      <g opacity={sw}><Dot x={CX + 220} y={SY} r={lerp(24, 80, sw)} fill c={C.b4} glow /><Lbl x={CX + 220} y={SY + 140} t="NOW" c={C.glow} /></g>
    </g>); },
  // L11 · yesterday's you
  ruler: ({k, d}) => { const e = p(k, 0.1, d * 0.75, inOut); return (
    <g>
      <Dot x={CX - 300} y={SY - 20} r={36} fill c={C.grey} o={0.7} /><Lbl x={CX - 300} y={SY + 70} t="YESTERDAY" c={C.grey} s={18} />
      <rect x={CX - 260} y={SY - 40} width={520 * e} height={40} fill="#E9EEF6" />
      {range(Math.floor(e * 26)).map((i) => <line key={i} x1={CX - 255 + i * 20} y1={SY - 40} x2={CX - 255 + i * 20} y2={SY - 40 + (i % 5 ? 12 : 24)} stroke="#0B0E14" strokeWidth={2} />)}
      <Dot x={CX + 300} y={SY - 20} r={44} fill c={C.b4} glow o={e} /><Lbl x={CX + 300} y={SY + 70} t="TODAY" c={C.glow} s={18} o={e} />
      <Lbl x={CX} y={SY + 140} t={`+${Math.round(e * 1)}%`} c={C.glow} s={30} o={e} />
    </g>); },
  ghosts: ({k}) => (
    <g>
      {range(6).map((i) => { const o = p(k, i * 0.1, i * 0.1 + 0.3); const x = CX - 300 + i * 120, r = 20 + i * 9; return <Dot key={i} x={x} y={SY + 60 - r} r={r} fill={i === 5} c={i === 5 ? C.b4 : C.line} o={o * (i === 5 ? 1 : 0.2 + i * 0.1)} glow={i === 5} />; })}
      <Lbl x={CX} y={SY + 150} t="YOU · OVER TIME" c={C.glow} />
    </g>
  ),
  // L12 · comparison makes you forget
  fadeothers: ({k}) => (
    <g>
      {range(6).map((i) => { const a = (i / 6) * Math.PI * 2; return <Dot key={i} x={CX + Math.cos(a) * 300} y={SY + Math.sin(a) * 200} r={40} fill c={C.grey} o={1 - p(k, 0.1 + i * 0.08, 0.5 + i * 0.08)} />; })}
      <Dot x={CX} y={SY} r={lerp(40, 70, p(k, 0.4, 0.9, back))} fill c={C.b4} glow />
    </g>
  ),
  mychart: ({k, d}) => { const g = p(k, 0.05, d * 0.7, inOut); return (
    <g>
      <line x1={CX - 380} y1={SY + 160} x2={CX + 380} y2={SY + 160} stroke={C.line} strokeWidth={3} />
      <path d={`M${CX - 360},${SY + 140} C${CX - 200},${SY + 120} ${CX - 60},${SY + 60} ${CX + 60},${SY - 20} S${CX + 260},${SY - 180} ${CX + 340},${SY - 230}`} pathLength={1} strokeDasharray={`${g} 1`} fill="none" stroke={C.glow} strokeWidth={8} strokeLinecap="round" />
      {g > 0.98 && <Dot x={CX + 340} y={SY - 230} r={26} fill c={C.white} glow />}
      {range(18).map((i) => { const ph = (k * 1.4 + hash(i)) % 1; return <circle key={i} cx={CX + 340 + Math.cos(i) * 60 * ph} cy={SY - 230 - ph * 120} r={3} fill={C.glow} opacity={g > 0.9 ? Math.sin(ph * Math.PI) : 0} />; })}
      <Lbl x={CX} y={SY + 220} t="YOUR PROGRESS" c={C.glow} />
    </g>); },
};

/* where each demo's base sits (local y offset below its centre): placed on the floor line */
const FLOOR: Record<string, number> = {target: 110, glitchme: 160, bars: 120, trail: 100, phone: 340, reel: 210, trophies: 150, split: 300, dwarf: 120, dust: 150,
  books: 120, offsets: 130, qrain: 104, ceiling: 94, hidden: 450, cardflip: 165, lanes: 300, clocks: 210, rewind: 110, thennow: 200, ruler: 150, ghosts: 160,
  fadeothers: 240, mychart: 230};

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });

export const GoodEnough: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  // current line + demo
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L = lines[li], dm = demos[di];
  // calm house movement: the camera only travels when the LINE changes (a short, gentle glide to the next
  // stage); demos within a line swap in place. Everything rests on the floor line; a barely-there float.
  const SPACE = 1100, GL = 0.8, FY = 1500, Z = 1.2;
  const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const lineOf = (tt: number) => { let q = 0; while (q < lines.length - 1 && lines[q + 1].s <= tt) q++; return q; };
  const act = (q: number) => (q <= 6 ? 0 : q <= 8 ? 1 : 2);
  const ai = act(li);
  const actStart = lines[lines.findIndex((_, q) => act(q) === ai)].s;
  const gl = ai > 0 ? smooth(clamp((t - actStart + 0.05) / GL)) : 1;
  const camX = lerp((ai - 1) * SPACE, ai * SPACE, gl);
  // headline: two parts; *word* in italic serif
  const hk = antic(t, L.s - 0.08, 0.38, 0.05);
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.replace(/\*/g, '').length)) * 0.66));
  const pillLow = !L.pill.includes('SEEN') && !L.pill.includes('REAL');
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <style>{`@font-face{font-family:"BodoniIt";font-style:italic;src:url(${staticFile('fonts-editorial/bodoni-moda-latin-500-italic.woff2')}) format("woff2");}`}</style>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="a3Halo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="a3Neb" cx="50%" cy="45%" r="70%"><stop offset={0} stopColor="#171D29" stopOpacity={0.95} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <linearGradient id="a3Spot" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.1} /><stop offset={1} stopColor="#fff" stopOpacity={0.012} /></linearGradient>
          <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="a3Vig" cx="50%" cy="50%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <linearGradient id="a3Cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.22} /><stop offset={1} stopColor="#fff" stopOpacity={0.02} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#a3Neb)" />
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} />
        {range(3).map((q) => { const T0 = 6 + q * 11, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline (house style: white line, light-blue line, soft glow) */}
        <g opacity={clamp(hk * 2) * (1 - hout)} transform={`translate(0 ${(1 - clamp(hk)) * 24})`}>
          {parts.map((ln, j) => (
            <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={j === 1 ? C.glow : C.white} textAnchor="middle" letterSpacing={1} filter="url(#g2S)">{ln.replace(/\*([^*]+)\*/g, (_m: string, w: string) => w.toUpperCase())}</text>
          ))}
        </g>
        {/* status pill */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-200} y={-30} width={400} height={60} rx={30} fill={pillLow ? '#E9EEF6' : C.b3} />
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillLow ? '#0B0E14' : '#fff'} textAnchor="middle" letterSpacing={4}>{L.pill}</text>
        </g>
        {/* demo */}
        {[di - 1, di].map((j) => {
          if (j < 0 || j >= demos.length) return null;
          const dj = demos[j], Dj = D[dj.id];
          if (!Dj) return null;
          const lj = act(lineOf(dj.s + 0.001));
          const sx = (lj * SPACE - camX) * Z;
          const kj = clamp(t - dj.s, 0, dj.d);
          // within a line: previous demo fades/settles out, new one pops in with a small overshoot
          let o = 1, sc = 1;
          if (j === di - 1) { if (lj === ai) { const x = clamp((t - dm.s) / 0.22); o = 1 - x; sc = 1 - 0.06 * x; } else if (Math.abs(sx) > W * 1.2) return null; }
          // varied 2D entry transitions (pattern interrupts): pop / glitch / wipe / flip / blur
          let fxX = 0, fxSX = 1, wipe = 1, blurX = 0, glitch = 0;
          if (j === di && di > 0) {
            const q = t - dm.s, fx = (dj as any).fx ?? 'pop';
            if (fx === 'pop' || lj !== act(lineOf(demos[Math.max(0, di - 1)].s + 0.001))) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
            if (fx === 'glitch' && q < 0.24) { glitch = 1 - q / 0.24; fxX = Math.sin(q * 200) * 26 * glitch; o = Math.floor(q * 40) % 3 ? 1 : 0.35; }
            if (fx === 'wipe') wipe = p(t, dm.s, dm.s + 0.38, inOut);
            if (fx === 'flip') fxSX = Math.max(0.02, p(t, dm.s, dm.s + 0.36, back));
            if (fx === 'blur') { const e = p(t, dm.s, dm.s + 0.32); fxX = (1 - e) * 260; blurX = (1 - e) * 26; o = clamp(e * 3); }
          }
          const fo = FLOOR[dj.id] ?? 120;
          const bob = Math.sin(t * 1.4 + j) * 3;
          return (
            <g key={j} opacity={o} transform={`translate(${CX + sx + fxX} ${FY - fo * Z * sc + bob}) scale(${Z * sc * fxSX} ${Z * sc}) translate(${-CX} ${-SY})`}>
              {wipe < 1 && <clipPath id={`gw${j}`}><rect x={CX - 700} y={-2000} width={1400 * wipe} height={5000} /></clipPath>}
              {blurX > 0.5 && <filter id={`gb${j}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blurX} 0`} /></filter>}
              {glitch > 0 && range(5).map((r) => <rect key={`gl${r}`} x={CX - 500} y={SY - 300 + hash(r + Math.floor(t * 30)) * 600} width={1000} height={4 + hash(r * 3) * 18} fill={r % 2 ? C.b3 : C.white} opacity={0.35 * glitch} />)}
              <polygon points={`${CX - 90},${-SY - 400} ${CX + 90},${-SY - 400} ${CX + 460},${SY + fo} ${CX - 460},${SY + fo}`} fill="url(#a3Spot)" />
              <ellipse cx={CX} cy={SY + fo} rx={300} ry={14} fill="#fff" opacity={0.06} />
              <g clipPath={wipe < 1 ? `url(#gw${j})` : undefined}><g filter={blurX > 0.5 ? `url(#gb${j})` : 'url(#g2)'}><Dj k={kj} d={dj.d} /></g></g>
            </g>
          );
        })}
        <rect width={W} height={H} fill="url(#a3Vig)" />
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
