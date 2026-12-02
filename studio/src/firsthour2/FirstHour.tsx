import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * WHO OWNS YOUR FIRST HOUR? (Morning Mastery; same engine as the Confidence Accelerator shorts) — rebuilt around the client's reference ("cheap vs expensive animation"):
 *  - a fixed editorial board: bold caps headline with ONE italic serif accent word, a status pill under it
 *    ("SELF-TRUST: LOW" → "HIGH", like the reference's "LOOKS: CHEAP" → "ALIVE"), and a demo stage below;
 *  - a NEW visual demo every ~1.5 s so something fresh is always arriving;
 *  - motion rules from the reference on every element: ease everything (start fast, finish slow),
 *    anticipate (pull back first), overshoot, then settle; tiny caps labels annotate the action.
 * Guide identity (Confidence Accelerator): deep navy, electric/chart blues, pale-blue cards, numbered badges,
 * glowing circuit nodes; brand stars at the edges. No human figures.
 */
const TLD = TL as any;
export const FH_SECONDS: number = TLD.duration;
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
const Clock: React.FC<{x: number; y: number; r: number; wedge: number; hand: number; blue?: boolean}> = ({x, y, r, wedge, hand, blue}) => {
  const a1 = -Math.PI / 2, a2 = a1 + wedge * Math.PI * 2 / 12 * 1;
  const big = wedge > 6 ? 1 : 0;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#0B0E14" stroke={C.white} strokeWidth={5} />
      {wedge > 0 && <path d={`M${x},${y} L${x + Math.cos(a1) * (r - 10)},${y + Math.sin(a1) * (r - 10)} A${r - 10},${r - 10} 0 ${big} 1 ${x + Math.cos(a2) * (r - 10)},${y + Math.sin(a2) * (r - 10)} Z`} fill={blue ? C.b3 : C.grey} opacity={0.85} />}
      {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * (r - 8)} y1={y + Math.sin(a) * (r - 8)} x2={x + Math.cos(a) * (r - 26)} y2={y + Math.sin(a) * (r - 26)} stroke={C.line} strokeWidth={3} />; })}
      <line x1={x} y1={y} x2={x + Math.sin(hand) * (r - 40)} y2={y - Math.cos(hand) * (r - 40)} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={10} fill={C.white} />
    </g>
  );
};
const Phone: React.FC<{x: number; y: number; s?: number; o?: number; children?: React.ReactNode}> = ({x, y, s = 1, o = 1, children}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><rect x={-110} y={-200} width={220} height={400} rx={30} fill="#0B0E14" stroke={C.white} strokeWidth={5} /><rect x={-30} y={-186} width={60} height={8} rx={4} fill={C.grey} />{children}</g>
);
const Bell: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22,16 h44 l-6,-9 v-19 a16,16 0 0 0 -32,0 v19 Z M-6,21 a6,6 0 0 0 12,0" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);

const D: Record<string, React.FC<DP>> = {
  // L1 · who owns your first hour?
  clock60: ({k, d}) => { const h = p(k, 0.1, d * 0.85, inOut); return (
    <g>
      {range(8).map((i) => <line key={i} x1={CX} y1={SY} x2={CX + Math.sin(h * Math.PI * 2 - i * 0.06) * 170} y2={SY - Math.cos(h * Math.PI * 2 - i * 0.06) * 170} stroke={C.glow} strokeWidth={4} opacity={0.25 - i * 0.03} />)}
      <Clock x={CX} y={SY} r={230} wedge={h * 12 * 0} hand={h * Math.PI * 2} />
      <path d={`M${CX},${SY} L${CX},${SY - 220} A220,220 0 ${h > 0.5 ? 1 : 0} 1 ${CX + Math.sin(h * Math.PI * 2) * 220},${SY - Math.cos(h * Math.PI * 2) * 220} Z`} fill={C.b3} opacity={0.35} />
      <Lbl x={CX} y={SY + 290} t={`${Math.round(h * 60)} MIN`} c={C.glow} s={28} />
    </g>); },
  tug: ({k}) => { const pull = Math.sin(k * 5) * 40; return (
    <g>
      <rect x={CX - 160 + pull} y={SY - 60} width={320} height={120} rx={20} fill="#E9EEF6" />
      <text x={CX + pull} y={SY + 18} fontFamily={SANS} fontSize={50} fontWeight={800} fill="#0B0E14" textAnchor="middle">6:00–7:00</text>
      <line x1={CX - 330} y1={SY} x2={CX - 160 + pull} y2={SY} stroke={C.line} strokeWidth={4} />
      <line x1={CX + 160 + pull} y1={SY} x2={CX + 330} y2={SY} stroke={C.line} strokeWidth={4} />
      <Bell x={CX - 360} y={SY} s={1.5} /><Phone x={CX + 370} y={SY} s={0.3} />
      <Lbl x={CX} y={SY + 140} t="EVERYONE WANTS IT" c={C.line} />
    </g>); },
  // L2 · alarm → scrolling
  alarm: ({k}) => { const sh = Math.sin(k * 60) * 6 * (k < 1.2 ? 1 : 0.3); return (
    <g transform={`translate(${sh} 0)`}>
      {range(3).map((i) => { const r = ((k * 300 + i * 120) % 360); return <circle key={i} cx={CX} cy={SY} r={120 + r} fill="none" stroke={C.glow} strokeWidth={4} opacity={(1 - r / 360) * 0.7} />; })}
      <Clock x={CX} y={SY} r={120} wedge={0} hand={-0.4} />
      <circle cx={CX - 90} cy={SY - 120} r={34} fill="none" stroke={C.white} strokeWidth={6} /><circle cx={CX + 90} cy={SY - 120} r={34} fill="none" stroke={C.white} strokeWidth={6} />
      <Lbl x={CX} y={SY + 200} t="06:30" c={C.white} s={34} />
    </g>); },
  scroll: ({k}) => (
    <g>
      <Phone x={CX} y={SY} s={1.15}>
        <clipPath id="fhsc"><rect x={-96} y={-170} width={192} height={350} rx={16} /></clipPath>
        <g clipPath="url(#fhsc)">{range(12).map((i) => { const y = ((i * 110 - k * 900) % 1320 + 1320) % 1320 - 260; return <g key={i}><rect x={-86} y={y} width={172} height={92} rx={12} fill={i % 3 ? '#1E2738' : C.b3} />{range(3).map((j) => <rect key={j} x={-70} y={y + 18 + j * 22} width={130 - j * 30} height={10} rx={5} fill={C.line} opacity={0.6} />)}</g>; })}</g>
        {range(5).map((i) => <line key={`b${i}`} x1={130} y1={-120 + i * 60} x2={190} y2={-120 + i * 60} stroke={C.grey} strokeWidth={4} strokeLinecap="round" />)}
      </Phone>
      <Lbl x={CX} y={SY + 290} t="EYES NOT EVEN OPEN" c={C.grey} />
    </g>
  ),
  // L3 · notifications
  stack: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.9, (x) => x) * 7); return (
    <g>
      {range(n).map((i) => { const a = antic(k - (i / 7) * d * 0.9, 0, 0.3, 0.1); return <g key={i} transform={`translate(0 ${(1 - clamp(a)) * -260})`} opacity={clamp(a * 2)}><rect x={CX - 280} y={SY - 230 + i * 70} width={560} height={60} rx={16} fill={i === n - 1 ? '#E9EEF6' : '#1E2738'} stroke={C.line} strokeWidth={1.5} /><text x={CX - 250} y={SY - 190 + i * 70} fontFamily={SANS} fontSize={24} fontWeight={800} fill={i === n - 1 ? '#0B0E14' : C.line}>{['NEW MESSAGE', 'BREAKING NEWS', '12 LIKES', 'REMINDER', 'EMAIL: URGENT', 'GROUP CHAT (34)', 'SALE ENDS TODAY'][i]}</text></g>; })}
      <g transform={`translate(${CX + 270} ${SY - 260})`}><circle r={40} fill={C.b3} /><text x={0} y={12} fontFamily={SANS} fontSize={34} fontWeight={800} fill="#fff" textAnchor="middle">{Math.round(p(k, 0, d * 0.9, (x) => x) * 47)}</text></g>
    </g>); },
  pings: ({k}) => (
    <g>
      <Dot x={CX} y={SY} r={50} fill c={C.b4} glow />
      {range(24).map((i) => { const age = k - i * 0.05; if (age < 0) return null; const a = hash(i) * Math.PI * 2, r = 110 + hash(i * 3) * 240; const s = antic(age, 0, 0.3, 0.2); return <g key={i} transform={`translate(${CX + Math.cos(a) * r} ${SY + Math.sin(a) * r * 0.8}) scale(${Math.max(0, s) * 0.8})`}><circle r={24} fill={i % 4 ? '#1E2738' : C.b3} stroke={C.line} strokeWidth={2} /><Bell x={0} y={-2} s={0.6} /></g>; })}
      <Lbl x={CX} y={SY + 330} t="EVERYTHING AT ONCE" />
    </g>
  ),
  // L4 · attention gone
  slices: ({k, d}) => { const taken = p(k, 0.05, d * 0.85, inOut) * 0.92; return (
    <g>
      {range(8).map((i) => { const a0 = (i / 8) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2, gone = (i + 1) / 8 <= taken + 0.01; const off = gone ? 120 * clamp((taken - i / 8) * 8) : 0, am = (a0 + a1) / 2; return <path key={i} d={`M${CX},${SY} L${CX + Math.cos(a0) * 200},${SY + Math.sin(a0) * 200} A200,200 0 0 1 ${CX + Math.cos(a1) * 200},${SY + Math.sin(a1) * 200} Z`} fill={gone ? '#1E2738' : C.b3} stroke={C.bg} strokeWidth={4} transform={`translate(${Math.cos(am) * off} ${Math.sin(am) * off})`} opacity={gone ? 0.6 : 1} />; })}
      <Lbl x={CX} y={SY + 300} t={`ATTENTION LEFT  ${Math.round((1 - taken) * 100)}%`} c={C.line} />
    </g>); },
  drain: ({k, d}) => { const v = 1 - p(k, 0, d * 0.85); const gl = Math.abs(Math.sin(k * 9)) > 0.85; return (
    <g transform={gl ? `translate(${Math.sin(k * 80) * 10} 0)` : undefined}>
      <rect x={CX - 220} y={SY - 90} width={440} height={180} rx={24} fill="#0B0E14" stroke={C.white} strokeWidth={5} /><rect x={CX + 220} y={SY - 30} width={24} height={60} rx={6} fill={C.white} />
      <rect x={CX - 204} y={SY - 74} width={408 * v} height={148} rx={14} fill={v < 0.25 ? C.grey : C.b3} />
      <Lbl x={CX} y={SY + 150} t={`FOCUS  ${Math.round(v * 100)}%  ·  07:04`} c={C.line} />
    </g>); },
  // L5 · reacting
  pinball: ({k}) => { const pts = [[CX - 300, SY - 160], [CX + 280, SY - 60], [CX - 200, SY + 120], [CX + 260, SY + 160], [CX - 300, SY - 160]]; const tt = (k * 1.6) % 4, i = Math.floor(tt), f = tt - i; const x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f); return (
    <g>
      {[['EMAIL', 0], ['TEXTS', 1], ['NEWS', 2], ['BOSS', 3]].map(([l, j]: any) => <g key={l}><circle cx={pts[j][0]} cy={pts[j][1]} r={54} fill="#0B0E14" stroke={C.line} strokeWidth={4} /><Lbl x={pts[j][0]} y={pts[j][1] + 8} t={l} c={C.white} s={20} /></g>)}
      {range(10).map((q) => { const t2 = Math.max(0, tt - q * 0.04), i2 = Math.floor(t2), f2 = t2 - i2; return <circle key={q} cx={lerp(pts[i2][0], pts[i2 + 1][0], f2)} cy={lerp(pts[i2][1], pts[i2 + 1][1], f2)} r={22 - q * 2} fill={C.b4} opacity={0.6 - q * 0.06} />; })}
      <Dot x={x} y={y} r={24} fill c={C.white} glow />
    </g>); },
  remote: ({k}) => (
    <g>
      <Dot x={CX + Math.sin(k * 7) * 40} y={SY + Math.cos(k * 5) * 20} r={50} fill c={C.grey} />
      {range(6).map((i) => { const a = (i / 6) * Math.PI * 2; return <g key={i}><line x1={CX + Math.cos(a) * 340} y1={SY + Math.sin(a) * 240} x2={CX + Math.cos(a) * 90} y2={SY + Math.sin(a) * 70} stroke={C.line} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-k * 120} /><path d={`M${CX + Math.cos(a) * 90},${SY + Math.sin(a) * 70} l${-Math.cos(a) * -18 - Math.sin(a) * 12},${-Math.sin(a) * -18 + Math.cos(a) * 12}`} stroke={C.line} strokeWidth={3} /></g>; })}
      <Lbl x={CX} y={SY + 320} t="PUSHED AROUND" c={C.grey} />
    </g>
  ),
  // L6 · reactive day
  dominoes: ({k, d}) => (
    <g>
      {range(7).map((i) => { const fall = p(k, 0.1 + i * (d * 0.1), 0.3 + i * (d * 0.1), (x) => x * x); const x = CX - 330 + i * 110; return <g key={i} transform={`rotate(${fall * 72} ${x + 30} ${SY + 120})`}><rect x={x} y={SY - 80} width={36} height={200} rx={6} fill={i === 0 ? C.b3 : '#1E2738'} stroke={C.line} strokeWidth={2} /></g>; })}
      {['7AM', '9AM', '11AM', '1PM', '3PM', '5PM', '9PM'].map((l, i) => <Lbl key={l} x={CX - 312 + i * 110} y={SY + 170} t={l} c={C.grey} s={16} />)}
    </g>
  ),
  daybar: ({k, d}) => { const v = p(k, 0.05, d * 0.85, inOut); return (
    <g>
      <rect x={CX - 380} y={SY - 40} width={760} height={80} rx={18} fill="#0B0E14" stroke={C.line} strokeWidth={3} />
      <rect x={CX - 372} y={SY - 32} width={744 * v} height={64} rx={12} fill="#2A3448" />
      {range(Math.floor(v * 16)).map((i) => <Bell key={i} x={CX - 350 + i * 46} y={SY} s={0.5} c={C.line} />)}
      <Lbl x={CX - 380} y={SY - 70} t="6AM" c={C.grey} a="start" /><Lbl x={CX + 380} y={SY - 70} t="10PM" c={C.grey} a="end" />
      <Lbl x={CX} y={SY + 110} t="REACTING ALL DAY" c={C.grey} />
    </g>); },
  // L7 · still yours (bold minimal)
  sunrise: ({k, d}) => { const r = p(k, 0, d * 0.9, inOut); return (
    <g>
      <circle cx={CX} cy={SY + 160 - r * 230} r={260} fill="url(#a3Halo)" opacity={0.8 * r} />
      <clipPath id="fhsr"><rect x={CX - 500} y={SY - 600} width={1000} height={760} /></clipPath>
      <g clipPath="url(#fhsr)"><circle cx={CX} cy={SY + 160 - r * 230} r={120} fill={C.glow} /></g>
      {range(9).map((i) => { const a = -Math.PI + (i / 8) * Math.PI; return <line key={i} x1={CX + Math.cos(a) * 160} y1={SY + 160 - r * 230 + Math.sin(a) * 160} x2={CX + Math.cos(a) * (190 + r * 60)} y2={SY + 160 - r * 230 + Math.sin(a) * (190 + r * 60)} stroke={C.glow} strokeWidth={4} opacity={r} />; })}
      <line x1={CX - 460} y1={SY + 160} x2={CX + 460} y2={SY + 160} stroke={C.white} strokeWidth={3} />
      <Lbl x={CX} y={SY + 220} t="06:00 · NO ONE ELSE IS AWAKE" c={C.glow} s={20} o={r} />
    </g>); },
  lock: ({k}) => { const c = p(k, 0.3, 0.6, back); return (
    <g>
      <rect x={CX - 170} y={SY - 40} width={340} height={210} rx={26} fill={C.b3} />
      <path d={`M${CX - 100},${SY - 40} V${SY - 120 - (1 - c) * 50} a100,100 0 0 1 200,0 V${SY - 40 - (1 - c) * 50}`} fill="none" stroke={C.white} strokeWidth={22} strokeLinecap="round" />
      <text x={CX} y={SY + 85} fontFamily={SANS} fontSize={54} fontWeight={800} fill="#fff" textAnchor="middle">YOURS</text>
    </g>); },
  // L8 · phone in another room
  doorway: ({k, d}) => { const m = p(k, 0.05, d * 0.5, inOut), sh = p(k, d * 0.5, d * 0.8, inOut); return (
    <g>
      <rect x={CX + 120} y={SY - 230} width={240} height={380} fill="#121826" stroke={C.white} strokeWidth={4} />
      <Phone x={lerp(CX - 260, CX + 240, m)} y={SY - 40} s={0.4} o={1 - sh} />
      <path d={`M${CX + 120},${SY - 230} L${CX + 120 + 240 * sh},${SY - 230 + 20 * sh} V${SY + 150 - 20 * sh} L${CX + 120},${SY + 150} Z`} fill="#0B0E14" stroke={C.white} strokeWidth={4} />
      <Lbl x={CX + 240} y={SY + 200} t="ANOTHER ROOM" c={C.glow} o={sh} />
    </g>); },
  vanish: ({k, d}) => { const z = p(k, 0, d * 0.9, inOut); const vy = SY - 260; return (
    <g>
      {range(9).map((i) => <line key={i} x1={CX} y1={vy} x2={CX - 480 + i * 120} y2={SY + 160} stroke={C.dim} strokeWidth={2} />)}
      <Phone x={CX} y={lerp(SY + 40, vy + 10, z)} s={lerp(0.9, 0.04, z)} o={1 - z * 0.7} />
      <circle cx={CX} cy={vy} r={6} fill={C.glow} opacity={z} />
      <Lbl x={CX} y={SY + 220} t="OUT OF REACH" c={C.line} />
    </g>); },
  // L9 · one priority
  funnel: ({k, d}) => { const m = p(k, 0.1, d * 0.8, inOut); return (
    <g>
      <path d={`M${CX - 300},${SY - 120} L${CX - 60},${SY + 60} V${SY + 140} M${CX + 300},${SY - 120} L${CX + 60},${SY + 60} V${SY + 140}`} fill="none" stroke={C.white} strokeWidth={5} />
      {range(8).map((i) => { const x0 = CX - 270 + (i % 4) * 180, y0 = SY - 260 - Math.floor(i / 4) * 70; const fall = clamp(m * 1.4 - i * 0.05); return <rect key={i} x={lerp(x0, CX - 50, fall) - 40} y={lerp(y0, SY + 40, fall) - 22} width={80} height={44} rx={8} fill="#1E2738" stroke={C.line} strokeWidth={2} opacity={1 - fall * 0.9} />; })}
      <g opacity={p(k, d * 0.6, d * 0.8)}><rect x={CX - 130} y={SY + 160} width={260} height={70} rx={16} fill={C.b3} /><text x={CX} y={SY + 206} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff" textAnchor="middle">THE ONE THING</text></g>
    </g>); },
  bullseye: ({k}) => { const a = antic(k, 0.2, 0.6, 0.18); return (
    <g>
      {[180, 130, 80, 30].map((r, i) => <circle key={r} cx={CX} cy={SY} r={r} fill={i === 3 ? C.b3 : 'none'} stroke={C.white} strokeWidth={4} />)}
      <g transform={`translate(${lerp(CX + 520, CX + 30, Math.max(0, a))} ${lerp(SY - 300, SY - 10, Math.max(0, a))})`}><line x1={0} y1={0} x2={150} y2={-90} stroke={C.white} strokeWidth={6} /><path d="M0,0 l26,-4 l-14,22 Z" fill={C.white} /></g>
      <Lbl x={CX} y={SY + 250} t="PRIORITY SET" c={C.glow} o={p(k, 0.8, 1.0)} />
    </g>); },
  // L10 · move, plan, think, then open the door
  trio: ({k, d}) => (
    <g>
      <line x1={CX - 330} y1={SY + 20} x2={CX + 330} y2={SY + 20} stroke={C.line} strokeWidth={3} />
      {['MOVE', 'PLAN', 'THINK'].map((l, i) => { const s = antic(k, 0.05 + i * d * 0.25, 0.4, 0.2); const x = CX - 280 + i * 280; return <g key={l} opacity={clamp(s * 2)}><circle cx={x} cy={SY + 20} r={44} fill={C.b3} stroke={C.white} strokeWidth={3} transform={`scale(1)`} /><text x={x} y={SY + 34} fontFamily={SANS} fontSize={38} fontWeight={800} fill="#fff" textAnchor="middle">{i + 1}</text><Lbl x={x} y={SY + 120} t={l} c={C.white} s={28} /></g>; })}
    </g>
  ),
  opendoor: ({k, d}) => { const o = p(k, d * 0.3, d * 0.8, inOut); return (
    <g>
      <polygon points={`${CX - 120},${SY - 220} ${CX + 120},${SY - 220} ${CX + 380},${SY + 160} ${CX - 380},${SY + 160}`} fill="#fff" opacity={0.1 * o} />
      <rect x={CX - 120} y={SY - 220} width={240} height={380} fill="#fff" opacity={0.12 + 0.6 * o} />
      <path d={`M${CX - 120},${SY - 220} L${CX - 120 + 240 * (1 - o * 0.8)},${SY - 220 + 24 * o} V${SY + 160 - 24 * o} L${CX - 120},${SY + 160} Z`} fill="#0B0E14" stroke={C.white} strokeWidth={4} />
      {range(5).map((i) => <Bell key={i} x={CX + 200 + (i % 2) * 70} y={SY - 160 + i * 60} s={0.7} c={C.line} />)}
      <Lbl x={CX} y={SY + 210} t="NOW THE WORLD CAN WAIT ITS TURN" c={C.glow} s={18} o={o} />
    </g>); },
  // L11 · intention, not reaction
  versus: ({k, d}) => { const w = p(k, d * 0.3, d * 0.8, inOut); const dx = lerp(0, 230, w); return (
    <g>
      <clipPath id="fhvL"><rect x={CX - 460} y={SY - 300} width={460 - dx} height={600} /></clipPath>
      <clipPath id="fhvR"><rect x={CX - dx} y={SY - 300} width={460 + dx} height={600} /></clipPath>
      <g clipPath="url(#fhvL)"><rect x={CX - 460} y={SY - 300} width={460} height={600} fill="#0B0E14" />{range(9).map((i) => <g key={i} transform={`translate(${CX - 230 + Math.sin(k * 20 + i) * 8 + (hash(i) - 0.5) * 300} ${SY - 200 + hash(i * 3) * 380})`}><Bell x={0} y={0} s={0.7} c={C.grey} /></g>)}<Lbl x={CX - 230} y={SY + 260} t="REACTION" c={C.grey} /></g>
      <g clipPath="url(#fhvR)"><rect x={CX - 460} y={SY - 300} width={920} height={600} fill="#121826" /><circle cx={CX + 230 - dx / 2} cy={SY} r={70} fill={C.glow} /><circle cx={CX + 230 - dx / 2} cy={SY} r={150} fill="url(#a3Halo)" /><Lbl x={CX + 230 - dx / 2} y={SY + 260} t="INTENTION" c={C.glow} /></g>
      <line x1={CX - dx} y1={SY - 300} x2={CX - dx} y2={SY + 300} stroke={C.white} strokeWidth={4} />
    </g>); },
  heading: ({k}) => { const a = lerp(-120, 0, antic(k, 0.1, 0.9, 0.18)); return (
    <g>
      <circle cx={CX} cy={SY} r={210} fill="#0B0E14" stroke={C.white} strokeWidth={5} />
      <text x={CX} y={SY - 140} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.white} textAnchor="middle">YOUR DAY</text>
      <g transform={`rotate(${a} ${CX} ${SY})`}><polygon points={`${CX},${SY - 170} ${CX + 20},${SY} ${CX},${SY + 30} ${CX - 20},${SY}`} fill={C.white} /><polygon points={`${CX},${SY + 150} ${CX + 15},${SY} ${CX - 15},${SY}`} fill={C.b2} /></g>
      <circle cx={CX} cy={SY} r={12} fill={C.b3} />
    </g>); },
  // L12 · if you don't control your morning…
  claim: ({k, d}) => { const h = p(k, 0.1, d * 0.6, inOut); return (
    <g>
      <Clock x={CX} y={SY} r={230} wedge={0} hand={h * Math.PI * 2} />
      <path d={`M${CX},${SY} L${CX},${SY - 220} A220,220 0 ${h > 0.5 ? 1 : 0} 1 ${CX + Math.sin(h * Math.PI * 2 - 0.0001) * 220},${SY - Math.cos(h * Math.PI * 2 - 0.0001) * 220} Z`} fill={C.b3} opacity={0.75} />
      {range(16).map((i) => { const ph = (k * 1.2 + hash(i)) % 1; return <circle key={i} cx={CX + Math.cos(i) * (240 + ph * 120)} cy={SY + Math.sin(i) * (240 + ph * 120)} r={3} fill={C.glow} opacity={h > 0.95 ? Math.sin(ph * Math.PI) : 0} />; })}
      <Lbl x={CX} y={SY + 290} t="YOUR FIRST HOUR" c={C.glow} s={26} o={p(k, d * 0.6, d * 0.8)} />
    </g>); },
  takeover: ({k, d}) => { const g = p(k, 0.1, d * 0.85, inOut); return (
    <g>
      {range(30).map((i) => { const x = CX - 400 + (i % 6) * 160, y = SY - 230 + Math.floor(i / 6) * 110; const on = hash(i * 7) < g; return <Bell key={i} x={x} y={y} s={0.75} c={on ? C.line : C.dim} />; })}
      <Lbl x={CX} y={SY + 330} t="SOMETHING ELSE WILL" c={C.grey} o={g} />
    </g>); },
};

/* where each demo's base sits (local y offset below its centre): placed on the floor line */
const FLOOR: Record<string, number> = {clock60: 300, tug: 140, alarm: 210, scroll: 310, stack: 230, pings: 330, slices: 310, drain: 160, pinball: 210, remote: 330,
  dominoes: 180, daybar: 120, sunrise: 165, lock: 170, doorway: 210, vanish: 230, funnel: 235, bullseye: 260, trio: 130, opendoor: 220, versus: 300, heading: 215,
  claim: 300, takeover: 340};

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });

export const FirstHour: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 5 ? 0 : q <= 6 ? 1 : 2);
  const ai = act(li);
  const actStart = lines[lines.findIndex((_, q) => act(q) === ai)].s;
  const gl = ai > 0 ? smooth(clamp((t - actStart + 0.05) / GL)) : 1;
  const camX = lerp((ai - 1) * SPACE, ai * SPACE, gl);
  // headline: two parts; *word* in italic serif
  const hk = antic(t, L.s - 0.08, 0.38, 0.05);
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.replace(/\*/g, '').length)) * 0.66));
  const pillLow = !L.pill.includes('YOURS');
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
