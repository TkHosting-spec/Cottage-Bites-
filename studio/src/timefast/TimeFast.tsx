import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * WHY TIME FEELS FASTER AS YOU GET OLDER (Morning Mastery). Same series engine as the board shorts (kinetic headline +
 * status pill, a new visual every ~2 s on the floor line, one gliding camera between act stages, crown end card, Tk♛
 * watermark, edge stars, house palette), with the CLEAN LOOK of the first two shorts (Who Owns Your First Hour?, Why You
 * Never Feel Good Enough): dark obsidian frame, no parked cards or bright clutter at the edges, only faint time rulers.
 * Time is the main character: calendars, clocks, hourglass, timelines. No human figures.
 *  - THE MYSTERY: an endless summer calendar, a clock accelerating with age, the hourglass, calendar pages tearing faster,
 *    a year dissolving, proportional theory (1/5 at five, 1/50 at fifty, the year shrinking inside a growing life line).
 *  - THE TURN: proportion stamped HYPOTHESIS; the memory archive opens.
 *  - MEMORY: firsts, novelty exploding into detail, rich memories filling the archive, routine days blending into one blur,
 *    experiencing vs remembering (two timelines, two clocks), the holiday-week effect, attention as a lens, a tape of gaps,
 *    the clock that never changed, breaking the pattern, the year expanding again.
 * Science framing: proportional theory is presented as a hypothesis; memory/novelty, routine, attention and retrospective
 * vs prospective timing as the stronger explanation, hedged ("tend to", "may"). No invented studies or statistics.
 */
const TLD = TL as any;
export const TF_SECONDS: number = TLD.duration;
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


/* ===================================================================== time helpers */
const Clock: React.FC<{x: number; y: number; r: number; m: number; h?: number; c?: string; o?: number; trail?: number}> = ({x, y, r, m, h, c = C.white, o = 1, trail = 0}) => {
  const hh = h ?? m / 12;
  const ang = (v: number) => v * Math.PI * 2;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * 1.5} fill="url(#eiHalo)" opacity={0.5} />
      <circle cx={x} cy={y} r={r} fill={C.navy} stroke={c} strokeWidth={5} />
      {range(12).map((i) => <line key={i} x1={x + Math.sin(ang(i / 12)) * r * 0.82} y1={y - Math.cos(ang(i / 12)) * r * 0.82} x2={x + Math.sin(ang(i / 12)) * r * (i % 3 ? 0.9 : 0.74)} y2={y - Math.cos(ang(i / 12)) * r * (i % 3 ? 0.9 : 0.74)} stroke={i % 3 ? C.grey : C.line} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" />)}
      {trail > 0 && range(10).map((i) => { const a = ang(m) - i * 0.07 * trail; return <line key={`t${i}`} x1={x} y1={y} x2={x + Math.sin(a) * r * 0.78} y2={y - Math.cos(a) * r * 0.78} stroke={C.glow} strokeWidth={5} opacity={(0.3 - i * 0.03) * Math.abs(trail)} />; })}
      <line x1={x} y1={y} x2={x + Math.sin(ang(hh)) * r * 0.5} y2={y - Math.cos(ang(hh)) * r * 0.5} stroke={C.line} strokeWidth={9} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin(ang(m)) * r * 0.78} y2={y - Math.cos(ang(m)) * r * 0.78} stroke={C.b3} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill="#fff" />
    </g>
  );
};
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
/** calendar page: blue header band, big numeral */
const Page: React.FC<{x: number; y: number; w?: number; h?: number; top: string; big: string; dark?: boolean; o?: number; rot?: number; glow?: boolean}> = ({x, y, w = 150, h = 180, top, big, dark, o = 1, rot = 0, glow}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow && <circle r={w * 0.9} fill="url(#eiHalo)" />}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={dark ? C.deep : C.card} stroke={dark ? C.dim : C.line} strokeWidth={3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.26} rx={14} fill={dark ? C.dim : C.b3} />
    <rect x={-w / 2} y={-h / 2 + h * 0.16} width={w} height={h * 0.1} fill={dark ? C.dim : C.b3} />
    <text x={0} y={-h / 2 + h * 0.19} fontFamily={SANS} fontSize={h * 0.12} fontWeight={800} fill={dark ? C.grey : '#fff'} textAnchor="middle" letterSpacing={3}>{top}</text>
    <text x={0} y={h * 0.3} fontFamily={SANS} fontSize={h * 0.4} fontWeight={800} fill={dark ? C.grey : C.bg} textAnchor="middle">{big}</text>
  </g>
);
/** tiny distinct glyphs for distinct moments (abstract only) */
const Glyph: React.FC<{x: number; y: number; i: number; s?: number; c?: string; o?: number}> = ({x, y, i, s = 1, c = C.white, o = 1}) => {
  const g = i % 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={c} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      {g === 0 && <><circle r={12} /><g>{range(8).map((q) => <line key={q} x1={Math.cos(q * 0.785) * 18} y1={Math.sin(q * 0.785) * 18} x2={Math.cos(q * 0.785) * 24} y2={Math.sin(q * 0.785) * 24} />)}</g></>}
      {g === 1 && <path d="M-24,14 L-6,-14 L4,2 L12,-8 L26,14 Z" />}
      {g === 2 && <path d="M-26,0 Q-13,-14 0,0 T26,0 M-26,12 Q-13,-2 0,12 T26,12" />}
      {g === 3 && <path d="M0,-22 L6,-6 L22,-6 L9,4 L14,20 L0,10 L-14,20 L-9,4 L-22,-6 L-6,-6 Z" />}
      {g === 4 && <><path d="M-20,16 Q0,-30 20,16" /><circle cx={0} cy={-4} r={4} fill={c} /></>}
      {g === 5 && <><rect x={-18} y={-18} width={36} height={36} rx={6} transform="rotate(45)" /><circle r={5} fill={c} /></>}
      {g === 6 && <path d="M-22,-16 L22,-16 L0,20 Z" />}
    </g>
  );
};
/** a single dull repeated day: identical grey bars */
const SameDay: React.FC<{x: number; y: number; w?: number; h?: number; o?: number; lab?: string}> = ({x, y, w = 110, h = 140, o = 1, lab}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={C.deep} stroke={C.dim} strokeWidth={3} />
    {range(3).map((j) => <rect key={j} x={-w / 2 + 16} y={-h / 2 + 34 + j * 26} width={w - 32 - j * 14} height={9} rx={4.5} fill={C.grey} />)}
    {lab && <text x={0} y={-h / 2 + 22} fontFamily={SANS} fontSize={15} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={3}>{lab}</text>}
  </g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* an endless childhood-summer calendar: days drift by slowly, the count never seems to end */
  summer: ({k}) => { const off = k * 70; const n = Math.floor(off / 170); return (
    <g>
      <clipPath id="tfSum"><rect x={CX - 410} y={SY - 300} width={820} height={420} /></clipPath>
      <g clipPath="url(#tfSum)">{range(9).map((q) => { const i = n + q - 3; const x = CX - 520 + q * 170 - (off % 170); const fade = 1 - Math.min(1, Math.abs(x - CX) / 420); return <g key={i}><Page x={x} y={SY - 90} top="JUL" big={`${((i % 31) + 31) % 31 + 1}`} o={0.25 + 0.75 * fade} glow={Math.abs(x - CX) < 85} /><Glyph x={x} y={SY + 50} i={0} s={0.9} c={C.glow} o={fade} /></g>; })}</g>
      <line x1={CX - 410} y1={SY + 120} x2={CX + 410} y2={SY + 120} stroke={C.dim} strokeWidth={3} strokeDasharray="4 14" />
      <Lbl x={CX} y={SY + 220} t="SUMMER · DAY" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 290} t={`${n + 1} OF ∞`} c={C.glow} s={44} o={clamp(k * 2)} />
    </g>); },
  /* the same clock, its hands accelerating as the years tick up */
  clockfast: ({k, d}) => { const sp = k * k * 1.1; const age = Math.round(lerp(8, 48, clamp(k / d))); return (
    <g>
      <Clock x={CX} y={SY - 60} r={220} m={sp} h={sp / 12} trail={clamp(k / d * 1.4)} />
      <Lbl x={CX} y={SY + 250} t="SAME CLOCK" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t={`AGE ${age}`} c={C.glow} s={40} />
    </g>); },
  /* an hourglass whose grains fall faster and faster */
  why: ({k, d}) => { const e = clamp(k / d); const lvl = e * e; return (
    <g>
      <g fill="none" stroke={C.line} strokeWidth={5}><path d={`M${CX - 150},${SY - 280} H${CX + 150} M${CX - 150},${SY + 160} H${CX + 150}`} strokeWidth={8} strokeLinecap="round" /><path d={`M${CX - 120},${SY - 280} C${CX - 120},${SY - 120} ${CX - 14},${SY - 90} ${CX - 14},${SY - 60} C${CX - 14},${SY - 30} ${CX - 120},${SY} ${CX - 120},${SY + 160} M${CX + 120},${SY - 280} C${CX + 120},${SY - 120} ${CX + 14},${SY - 90} ${CX + 14},${SY - 60} C${CX + 14},${SY - 30} ${CX + 120},${SY} ${CX + 120},${SY + 160}`} /></g>
      <clipPath id="tfHgT"><path d={`M${CX - 116},${SY - 276} H${CX + 116} C${CX + 116},${SY - 120} ${CX + 12},${SY - 90} ${CX + 12},${SY - 60} H${CX - 12} C${CX - 12},${SY - 90} ${CX - 116},${SY - 120} ${CX - 116},${SY - 276} Z`} /></clipPath>
      <rect x={CX - 130} y={lerp(SY - 230, SY - 60, lvl)} width={260} height={300} fill={C.b3} clipPath="url(#tfHgT)" />
      <path d={`M${CX - 116},${SY + 156} Q${CX},${lerp(SY + 156, SY + 20, lvl)} ${CX + 116},${SY + 156} Z`} fill={C.b3} />
      {range(14).map((i) => { const ph = ((k * (1.2 + e * 5) + i / 14) % 1); return <circle key={i} cx={CX + Math.sin(i * 3) * 2} cy={SY - 60 + ph * 200} r={3.5} fill={C.glow} opacity={0.4 + 0.6 * e} />; })}
      <Lbl x={CX} y={SY + 250} t="WHERE DID" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 305} t="THE YEARS GO?" c={C.glow} s={34} />
    </g>); },
  /* accelerating calendar pages: each tear comes sooner than the last */
  calpages: ({k}) => { const n = k * k * 3.2; const i = Math.floor(n), fr = n - i; const yr = 2000 + Math.floor(i / 12); return (
    <g>
      {range(4).map((q) => <rect key={q} x={CX - 170 + q * 5} y={SY - 230 + q * 6} width={340} height={400} rx={18} fill={C.deep} stroke={C.dim} strokeWidth={3} />)}
      <Page x={CX} y={SY - 30} w={340} h={400} top={`${yr + Math.floor((i + 1) / 12) - Math.floor(i / 12)}`} big={MON[(i + 1) % 12]} />
      <g transform={`translate(${CX + fr * 420} ${SY - 30 - fr * 260 + fr * fr * 380}) rotate(${fr * 70})`} opacity={1 - fr}><Page x={0} y={0} w={340} h={400} top={`${yr}`} big={MON[i % 12]} /></g>
      <Lbl x={CX} y={SY + 300} t={`${Math.max(1, Math.round(n * 2.2))} PAGES / SEC`} c={C.glow} s={30} />
    </g>); },
  /* whole years disappearing: 12 month blocks dissolve left to right */
  vanish: ({k, d}) => { const e = p(k, 0.2, d * 0.95, lin); return (
    <g>
      <Lbl x={CX} y={SY - 190} t="ONE YEAR" c={C.line} s={26} />
      {range(12).map((m) => { const x = CX - 420 + m * 70 + 35; const g = clamp((e * 13 - m) / 1.2); return <g key={m}>
        <rect x={x - 30} y={SY - 140} width={60} height={200} rx={10} fill={C.b3} opacity={1 - g} />
        <text x={x} y={SY + 100} fontFamily={SANS} fontSize={16} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={2} opacity={1 - g * 0.7}>{MON[m]}</text>
        {g > 0 && g < 1 && range(10).map((q) => <rect key={q} x={x - 26 + hash(q * 3 + m) * 52 + g * 60 * (hash(q + m) - 0.2)} y={SY - 140 + hash(q * 7 + m) * 200 - g * 120 * hash(q * 2 + m)} width={7} height={7} fill={C.glow} opacity={1 - g} />)}
      </g>; })}
      <Lbl x={CX} y={SY + 290} t="GONE" c={C.glow} s={46} o={p(k, d * 0.6, d * 0.9)} />
    </g>); },
  /* proportion: at five, a year is one fifth of a life */
  fifth: ({k}) => { const w = p(k, 0.15, 0.9, back); const a = (Math.PI * 2 / 5) * w; return (
    <g>
      <circle cx={CX} cy={SY - 60} r={230} fill={C.deep} stroke={C.line} strokeWidth={4} />
      {range(5).map((i) => <line key={i} x1={CX} y1={SY - 60} x2={CX + Math.sin(i * 1.2566) * 230} y2={SY - 60 - Math.cos(i * 1.2566) * 230} stroke={C.dim} strokeWidth={3} />)}
      <circle cx={CX} cy={SY - 60} r={300} fill="url(#eiHalo)" opacity={0.6 * w} />
      <path d={`M${CX},${SY - 60} L${CX},${SY - 290} A230,230 0 0 1 ${CX + Math.sin(a) * 230},${SY - 60 - Math.cos(a) * 230} Z`} fill={C.b3} stroke="#fff" strokeWidth={4} />
      <Lbl x={CX} y={SY + 250} t="AGE 5" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="1 YEAR = 1/5 OF LIFE" c={C.glow} s={34} o={clamp(k * 2.5)} />
    </g>); },
  /* at fifty, it is a sliver */
  fiftieth: ({k}) => { const w = p(k, 0.1, 0.8); const a = Math.PI * 2 * lerp(0.2, 0.02, w); return (
    <g>
      <circle cx={CX} cy={SY - 60} r={230} fill={C.deep} stroke={C.line} strokeWidth={4} />
      {range(50).map((i) => <line key={i} x1={CX + Math.sin(i * 0.12566) * 200} y1={SY - 60 - Math.cos(i * 0.12566) * 200} x2={CX + Math.sin(i * 0.12566) * 228} y2={SY - 60 - Math.cos(i * 0.12566) * 228} stroke={C.dim} strokeWidth={2} />)}
      <path d={`M${CX},${SY - 60} L${CX},${SY - 290} A230,230 0 0 1 ${CX + Math.sin(a) * 230},${SY - 60 - Math.cos(a) * 230} Z`} fill={C.b3} stroke="#fff" strokeWidth={4} />
      <Lbl x={CX} y={SY + 250} t="AGE 50" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="1 YEAR = 1/50" c={C.glow} s={34} />
    </g>); },
  /* the life timeline grows; the one-year segment shrinks inside it */
  lifeline: ({k, d}) => { const e = p(k, 0.1, d * 0.9, inOut); const age = lerp(5, 50, e); const yw = 860 / age; return (
    <g>
      <rect x={CX - 430} y={SY - 70} width={860} height={40} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} />
      {range(Math.floor(age)).map((i) => <line key={i} x1={CX - 430 + i * (860 / age)} y1={SY - 66} x2={CX - 430 + i * (860 / age)} y2={SY - 34} stroke={C.dim} strokeWidth={2} />)}
      <rect x={CX + 430 - yw} y={SY - 70} width={yw} height={40} rx={Math.min(20, yw / 2)} fill={C.b3} stroke="#fff" strokeWidth={3} />
      <circle cx={CX + 430 - yw / 2} cy={SY - 50} r={70} fill="url(#eiHalo)" />
      <line x1={CX + 430 - yw / 2} y1={SY - 24} x2={CX + 430 - yw / 2} y2={SY + 40} stroke={C.glow} strokeWidth={3} />
      <Lbl x={Math.min(CX + 360, CX + 430 - yw / 2)} y={SY + 80} t="THIS YEAR" c={C.glow} s={22} />
      <Lbl x={CX - 430} y={SY - 110} t="BIRTH" c={C.grey} a="start" s={20} />
      <Lbl x={CX} y={SY + 250} t="LIFE SO FAR" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t={`AGE ${Math.round(age)}`} c={C.glow} s={40} />
    </g>); },
  /* the turn: proportion is stamped as only a hypothesis */
  theory: ({k}) => { const s = antic(k, 0.35, 0.45, 0.1); return (
    <g>
      <g opacity={0.5}><circle cx={CX} cy={SY - 60} r={200} fill={C.deep} stroke={C.grey} strokeWidth={4} /><path d={`M${CX},${SY - 60} L${CX},${SY - 260} A200,200 0 0 1 ${CX + Math.sin(1.2566) * 200},${SY - 60 - Math.cos(1.2566) * 200} Z`} fill={C.grey} /></g>
      <g transform={`translate(${CX} ${SY - 60}) rotate(-12) scale(${lerp(2.2, 1, clamp(s))})`} opacity={clamp(s * 3)}>
        <rect x={-250} y={-58} width={500} height={116} rx={16} fill="none" stroke={C.glow} strokeWidth={8} />
        <text x={0} y={20} fontFamily={SANS} fontSize={60} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={8}>HYPOTHESIS</text>
      </g>
      <Lbl x={CX} y={SY + 250} t="ONE POSSIBLE" c={C.line} s={26} o={p(k, 0.7, 1)} />
      <Lbl x={CX} y={SY + 305} t="EXPLANATION" c={C.line} s={26} o={p(k, 0.7, 1)} />
    </g>); },
  /* the memory archive opens: drawers of moments */
  archive: ({k}) => { const op = p(k, 0.1, 0.9, inOut); return (
    <g>
      <rect x={CX - 380} y={SY - 300} width={760} height={460} rx={22} fill={C.navy} stroke={C.line} strokeWidth={4} />
      {range(20).map((i) => { const x = CX - 350 + (i % 5) * 142, y = SY - 270 + Math.floor(i / 5) * 106; const lit = hash(i * 5) > 0.45; const pull = lit ? p(k, 0.4 + hash(i) * 0.6, 0.9 + hash(i) * 0.6) * 18 : 0; return <g key={i} transform={`translate(0 ${pull})`}><rect x={x} y={y} width={126} height={90} rx={10} fill={lit ? C.deep : C.bg} stroke={lit ? C.glow : C.dim} strokeWidth={3} /><rect x={x + 43} y={y + 40} width={40} height={10} rx={5} fill={lit ? C.glow : C.dim} />{lit && <circle cx={x + 63} cy={y + 45} r={50} fill="url(#eiHalo)" opacity={0.6 * op} />}</g>; })}
      <Lbl x={CX} y={SY + 250} t="THE CLUE:" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="MEMORY" c={C.glow} s={46} />
    </g>); },
  /* firsts burst in around a glowing centre */
  firsts: ({k}) => { const F = ['FIRST TRIP', 'FIRST FRIEND', 'FIRST SNOW', 'FIRST SWIM', 'FIRST DAY', 'FIRST BIKE']; return (
    <g>
      <circle cx={CX} cy={SY - 60} r={60} fill={C.b3} stroke="#fff" strokeWidth={4} /><circle cx={CX} cy={SY - 60} r={160} fill="url(#eiHalo)" />
      {F.map((f, i) => { const a = antic(k, 0.1 + i * 0.22, 0.42, 0.08); const ang = -Math.PI / 2 + i * (Math.PI * 2 / 6); const x = CX + Math.cos(ang) * 290 * clamp(a + 0.2), y = SY - 60 + Math.sin(ang) * 220 * clamp(a + 0.2); const ring = clamp((k - 0.1 - i * 0.22) / 0.5); return <g key={i} opacity={clamp(a * 3)}>
        {ring > 0 && ring < 1 && <circle cx={x} cy={y} r={30 + ring * 90} fill="none" stroke={C.glow} strokeWidth={3} opacity={1 - ring} />}
        <line x1={CX} y1={SY - 60} x2={x} y2={y} stroke={C.dim} strokeWidth={2} />
        <rect x={x - 105} y={y - 26} width={210} height={52} rx={26} fill={C.card} /><text x={x} y={y + 8} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>{f}</text>
      </g>; })}
      <Lbl x={CX} y={SY + 300} t="ALMOST EVERYTHING IS NEW" c={C.glow} s={26} />
    </g>); },
  /* novelty exploding into detail */
  burst: ({k, d}) => { const e = p(k, 0.25, d * 0.85); return (
    <g>
      {range(46).map((i) => { const a = hash(i * 3.7) * Math.PI * 2, r = (60 + hash(i * 1.3) * 300) * e; const x = CX + Math.cos(a) * r * 1.2, y = SY - 60 + Math.sin(a) * r * 0.8; return <g key={i}>{i > 0 && <line x1={x} y1={y} x2={CX + Math.cos(hash((i - 1) * 3.7) * 6.28) * (60 + hash((i - 1) * 1.3) * 300) * e * 1.2} y2={SY - 60 + Math.sin(hash((i - 1) * 3.7) * 6.28) * (60 + hash((i - 1) * 1.3) * 300) * e * 0.8} stroke={C.dim} strokeWidth={1.5} opacity={e} />}<Glyph x={x} y={y} i={i} s={0.5 + hash(i) * 0.5} c={i % 4 ? C.line : C.glow} o={e} /></g>; })}
      <circle cx={CX} cy={SY - 60} r={lerp(46, 10, e)} fill="#fff" opacity={1 - e * 0.6} />
      <circle cx={CX} cy={SY - 60} r={40 + e * 400} fill="none" stroke={C.glow} strokeWidth={6 * (1 - e)} opacity={1 - e} />
      <Lbl x={CX} y={SY + 300} t="NEW = MORE DETAIL" c={C.glow} s={30} o={p(k, 0.5, 0.9)} />
    </g>); },
  /* one memory filling with detail: place, colour, sound, feeling */
  detail: ({k}) => { const T = [['PLACE', -1, -1], ['COLOUR', 1, -1], ['SOUND', -1, 1], ['FEELING', 1, 1]] as const; return (
    <g>
      <rect x={CX - 230} y={SY - 250} width={460} height={340} rx={20} fill={C.deep} stroke="#fff" strokeWidth={4} />
      <clipPath id="tfDet"><rect x={CX - 226} y={SY - 246} width={452} height={332} rx={18} /></clipPath>
      <g clipPath="url(#tfDet)">
        <path d={`M${CX - 230},${SY} L${CX - 90},${SY - 120} L${CX},${SY - 40} L${CX + 80},${SY - 100} L${CX + 230},${SY}`} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray={600} strokeDashoffset={600 * (1 - p(k, 0.1, 0.6))} />
        <circle cx={CX + 130} cy={SY - 170} r={34 * p(k, 0.3, 0.7, back)} fill={C.glow} />
        {range(6).map((i) => <path key={i} d={`M${CX - 230 + i * 30 - 300 + p(k, 0.5, 1.4, lin) * 300},${SY + 40 + (i % 3) * 14} q20,-12 40,0 t40,0`} fill="none" stroke={C.b3} strokeWidth={3} opacity={p(k, 0.5, 0.8)} />)}
        {range(20).map((i) => <circle key={`s${i}`} cx={CX - 220 + hash(i * 3) * 440} cy={SY - 240 + hash(i * 5) * 120} r={2} fill="#fff" opacity={p(k, 0.6 + hash(i) * 0.6, 1.2 + hash(i) * 0.6)} />)}
      </g>
      {T.map(([t2, sx, sy], i) => { const a = antic(k, 0.35 + i * 0.18, 0.4, 0.06); return <g key={t2} opacity={clamp(a * 3)}><line x1={CX + sx * 200} y1={SY - 80 + sy * 140} x2={CX + sx * 310} y2={SY - 80 + sy * 190} stroke={C.glow} strokeWidth={2} /><rect x={CX + sx * 330 - 70} y={SY - 80 + sy * 190 - 22} width={140} height={44} rx={22} fill={C.card} /><text x={CX + sx * 330} y={SY - 80 + sy * 190 + 7} fontFamily={SANS} fontSize={17} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>{t2}</text></g>; })}
      <Lbl x={CX} y={SY + 300} t="STORED IN RICH DETAIL" c={C.glow} s={28} />
    </g>); },
  /* the archive fills fast */
  drawers: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.9, lin) * 30); return (
    <g>
      {range(30).map((i) => { const x = CX - 395 + (i % 6) * 135, y = SY - 280 + Math.floor(i / 6) * 96; const on = i < n; return <g key={i}><rect x={x} y={y} width={115} height={80} rx={10} fill={on ? C.deep : C.bg} stroke={on ? C.glow : C.dim} strokeWidth={3} />{on && <Glyph x={x + 57} y={y + 40} i={i * 3} s={0.75} c={i % 3 ? C.line : C.glow} />}</g>; })}
      <Lbl x={CX} y={SY + 250} t={`MEMORIES STORED ${n * 17}`} c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="LOOKING BACK, IT FEELS LONG" c={C.glow} s={26} />
    </g>); },
  /* a long reel of distinct frames stretching out */
  reel: ({k, d}) => { const e = p(k, 0.1, d * 0.9, inOut); const n = 14; const span = lerp(300, 1400, e); return (
    <g>
      <clipPath id="tfReel"><rect x={CX - 420} y={SY - 260} width={840} height={400} /></clipPath>
      <g clipPath="url(#tfReel)">
        <rect x={CX - span / 2 - 20} y={SY - 160} width={span + 40} height={190} fill={C.navy} stroke={C.line} strokeWidth={3} />
        {range(n).map((i) => { const x = CX - span / 2 + (i + 0.5) * (span / n); const fw = span / n - 12; return <g key={i}><rect x={x - fw / 2} y={SY - 130} width={fw} height={130} rx={6} fill={C.deep} stroke={i % 3 ? C.dim : C.glow} strokeWidth={2} /><Glyph x={x} y={SY - 65} i={i} s={Math.min(1, fw / 70)} c={i % 3 ? C.line : C.glow} /></g>; })}
        {range(40).map((i) => <rect key={`h${i}`} x={CX - span / 2 + i * (span / 40)} y={SY - 152} width={10} height={10} rx={2} fill={C.dim} />)}
      </g>
      <line x1={CX - span / 2} y1={SY + 70} x2={CX + span / 2} y2={SY + 70} stroke={C.glow} strokeWidth={3} />
      <Lbl x={CX} y={SY + 250} t="MORE MOMENTS KEPT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="= A LONGER STRETCH" c={C.glow} s={32} />
    </g>); },
  /* days blending into one another: seven identical days slide together into one blur */
  blend: ({k, d}) => { const e = p(k, 0.3, d * 0.85, inOut); return (
    <g>
      {range(7).map((i) => { const x = lerp(CX - 390 + i * 130, CX, e); return <g key={i} filter={e > 0.1 ? 'url(#tfSoft)' : undefined}><SameDay x={x} y={SY - 60} lab={DAYS[i]} o={lerp(1, 0.35, e)} /></g>; })}
      <SameDay x={CX} y={SY - 60} w={lerp(110, 170, e)} h={lerp(140, 200, e)} o={e} lab="SAME" />
      <Lbl x={CX} y={SY + 250} t="ROUTINE" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="7 DAYS · 1 BLUR" c={C.glow} s={34} o={p(k, d * 0.5, d * 0.85)} />
    </g>); },
  /* a routine month: identical squares, only two moments stand out */
  stack: ({k}) => (
    <g>
      {range(35).map((i) => { const x = CX - 395 + (i % 7) * 115, y = SY - 290 + Math.floor(i / 7) * 92; const a = p(k, i * 0.012, 0.3 + i * 0.012); const lit = i === 11 || i === 26; const g = lit ? p(k, 0.7 + (i === 26 ? 0.3 : 0), 1.1 + (i === 26 ? 0.3 : 0), back) : 0; return <g key={i} opacity={a}><rect x={x} y={y} width={100} height={76} rx={10} fill={lit && g > 0 ? C.b3 : C.deep} stroke={lit && g > 0 ? '#fff' : C.dim} strokeWidth={3} />{lit && g > 0 && <><circle cx={x + 50} cy={y + 38} r={70 * g} fill="url(#eiHalo)" /><Glyph x={x + 50} y={y + 38} i={i} s={0.8 * g} c="#fff" /></>}{!lit && <rect x={x + 22} y={y + 34} width={56} height={8} rx={4} fill={C.dim} />}</g>; })}
      <Lbl x={CX} y={SY + 250} t="35 DAYS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="FEW DISTINCT MEMORIES" c={C.glow} s={28} />
    </g>),
  /* routine loop: laps go up, new memories stay at zero */
  fade: ({k}) => { const lap = k * 0.9; const a = lap * Math.PI * 2; return (
    <g>
      <ellipse cx={CX} cy={SY - 60} rx={330} ry={180} fill="none" stroke={C.dim} strokeWidth={14} />
      <ellipse cx={CX} cy={SY - 60} rx={330} ry={180} fill="none" stroke={C.grey} strokeWidth={3} strokeDasharray="10 16" />
      {range(8).map((i) => { const b = a - i * 0.09; return <circle key={i} cx={CX + Math.sin(b) * 330} cy={SY - 60 - Math.cos(b) * 180} r={22 - i * 2} fill={C.line} opacity={0.6 - i * 0.07} />; })}
      <circle cx={CX + Math.sin(a) * 330} cy={SY - 60 - Math.cos(a) * 180} r={24} fill="#fff" />
      <Lbl x={CX} y={SY - 80} t={`LAP ${Math.floor(lap * 7) + 1}`} c={C.line} s={34} />
      <Lbl x={CX} y={SY - 30} t="SAME ROUTE" c={C.grey} s={20} />
      <Lbl x={CX} y={SY + 250} t="NEW MEMORIES" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="0" c={C.glow} s={46} />
    </g>); },
  /* two timelines: time as lived and time as remembered */
  twolines: ({k, d}) => { const e = p(k, 0.1, d * 0.95, lin); const blocks = [0.04, 0.1, 0.34, 0.4, 0.46, 0.7, 0.9]; return (
    <g>
      <Lbl x={CX - 420} y={SY - 210} t="EXPERIENCING" c={C.line} a="start" s={22} />
      <rect x={CX - 420} y={SY - 180} width={840} height={30} rx={15} fill={C.deep} stroke={C.dim} strokeWidth={3} />
      <rect x={CX - 420} y={SY - 180} width={840 * e} height={30} rx={15} fill={C.b3} />
      <circle cx={CX - 420 + 840 * e} cy={SY - 165} r={20} fill="#fff" /><circle cx={CX - 420 + 840 * e} cy={SY - 165} r={60} fill="url(#eiHalo)" />
      <Lbl x={CX - 420} y={SY - 30} t="REMEMBERING" c={C.line} a="start" s={22} />
      <rect x={CX - 420} y={SY} width={840} height={30} rx={15} fill={C.bg} stroke={C.dim} strokeWidth={3} />
      {blocks.map((b, i) => { const on = e > b + 0.02; return on ? <g key={i}><rect x={CX - 420 + 840 * b - 22} y={SY - 8} width={44} height={46} rx={8} fill={C.card} /><Glyph x={CX - 420 + 840 * b} y={SY + 15} i={i} s={0.55} c={C.bg} /></g> : null; })}
      <Lbl x={CX} y={SY + 250} t="TWO DIFFERENT CLOCKS" c={C.glow} s={28} />
    </g>); },
  /* the same hour on two clocks */
  twoclocks: ({k}) => (
    <g>
      <Clock x={CX - 215} y={SY - 70} r={165} m={k * 1.6} trail={0.8} />
      <Clock x={CX + 215} y={SY - 70} r={165} m={k * 0.35} c={C.glow} />
      <Lbl x={CX - 215} y={SY + 160} t="IN THE MOMENT" c={C.line} s={22} />
      <Lbl x={CX + 215} y={SY + 160} t="LOOKING BACK" c={C.glow} s={22} />
      <Lbl x={CX} y={SY + 300} t="LIVED ≠ REMEMBERED" c={C.glow} s={30} />
    </g>),
  /* a novel week: the playhead races through, then the memory unfolds long */
  novelweek: ({k, d}) => { const run = p(k, 0, d * 0.4, lin); const unf = p(k, d * 0.42, d * 0.95, inOut); return (
    <g>
      <Lbl x={CX - 420} y={SY - 230} t="IN THE MOMENT" c={C.line} a="start" s={22} />
      <rect x={CX - 420} y={SY - 200} width={840} height={24} rx={12} fill={C.deep} />
      <rect x={CX - 420} y={SY - 200} width={840 * run} height={24} rx={12} fill={C.b3} />
      {run > 0 && run < 1 && range(6).map((i) => <line key={i} x1={CX - 420 + 840 * run - i * 40} y1={SY - 188} x2={CX - 420 + 840 * run - i * 40 - 60} y2={SY - 188} stroke="#fff" strokeWidth={3} opacity={0.5 - i * 0.08} />)}
      <Lbl x={CX + 420} y={SY - 230} t="FLEW BY" c={C.glow} a="end" s={22} o={run >= 1 ? 1 : 0} />
      <Lbl x={CX - 420} y={SY - 60} t="IN HINDSIGHT" c={C.line} a="start" s={22} o={unf > 0 ? 1 : 0} />
      {range(7).map((i) => { const x = CX - 400 + lerp(0, i * 128 + 50, unf); return <g key={i} opacity={unf > 0 ? 1 : 0}><Page x={x + 0} y={SY + 50} w={110} h={130} top={DAYS[i]} big="" o={unf} glow={i % 2 === 0} /><Glyph x={x} y={SY + 66} i={i} s={0.8} c={C.b3} o={unf} /></g>; })}
      <Lbl x={CX} y={SY + 300} t="FEELS LONG" c={C.glow} s={32} o={unf} />
    </g>); },
  /* a holiday week: every day different */
  hindsight: ({k}) => (
    <g>
      {range(7).map((i) => { const a = antic(k, 0.05 + i * 0.1, 0.42, 0.06); const ang = (i - 3) * 13; const x = CX + Math.sin(ang * Math.PI / 180) * 520, y = SY + 260 - Math.cos(ang * Math.PI / 180) * 460; return <g key={i} opacity={clamp(a * 3)} transform={`translate(0 ${(1 - clamp(a)) * 80})`}><Page x={x} y={y} w={120} h={150} top={DAYS[i]} big="" rot={ang} glow /><Glyph x={x} y={y + 18} i={i} s={0.9} c={C.b3} /></g>; })}
      <Lbl x={CX} y={SY + 250} t="EVERY DAY" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="DIFFERENT" c={C.glow} s={40} />
    </g>),
  /* a dull week drags: the second hand crawls */
  dullweek: ({k}) => { const tick = Math.floor(k * 1.5) + p(k * 1.5 % 1, 0.85, 1, back); return (
    <g>
      <Clock x={CX} y={SY - 60} r={230} m={tick / 60} h={0.36} c={C.grey} />
      <Lbl x={CX} y={SY + 250} t="IN THE MOMENT" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="IT DRAGS" c={C.glow} s={40} />
    </g>); },
  /* in hindsight: seven grey days compress into a sliver */
  shrinkweek: ({k, d}) => { const e = p(k, 0.35, d * 0.85, inOut); return (
    <g>
      {range(7).map((i) => { const x = CX + lerp(-390 + i * 130, (i - 3) * 2, e); return <SameDay key={i} x={x} y={SY - 60} w={lerp(110, 8, e)} h={lerp(140, 160, e)} lab={e < 0.3 ? DAYS[i] : undefined} o={lerp(1, 0.8, e)} />; })}
      <Lbl x={CX} y={SY + 250} t="IN HINDSIGHT" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="ALMOST NOTHING" c={C.glow} s={36} o={p(k, d * 0.55, d * 0.9)} />
    </g>); },
  /* attention: a lens sweeps a field of faint moments; what it touches is kept */
  lens: ({k, d}) => { const lx = CX + Math.sin(k / d * Math.PI * 1.6 - 0.8) * 300, ly = SY - 80 + Math.sin(k * 2.1) * 60; return (
    <g>
      {range(40).map((i) => { const x = CX - 420 + (i % 10) * 93, y = SY - 260 + Math.floor(i / 10) * 100; const seen = Math.hypot(x - lx, y - ly) < 120; const tSeen = hash(i * 9); return <g key={i}>{seen ? <><circle cx={x} cy={y} r={40} fill="url(#eiHalo)" /><Glyph x={x} y={y} i={i} s={0.6} c="#fff" /></> : <circle cx={x} cy={y} r={4 + tSeen * 2} fill={C.dim} />}</g>; })}
      <circle cx={lx} cy={ly} r={120} fill="none" stroke={C.glow} strokeWidth={5} />
      <circle cx={lx} cy={ly} r={128} fill="none" stroke={C.glow} strokeWidth={1.5} opacity={0.5} />
      <Lbl x={CX} y={SY + 250} t="ATTENTION" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="WHAT YOU NOTICE, YOU KEEP" c={C.glow} s={26} />
    </g>); },
  /* without attention, moments fall straight through */
  sieve: ({k}) => (
    <g>
      <line x1={CX - 400} y1={SY} x2={CX + 400} y2={SY} stroke={C.line} strokeWidth={4} strokeDasharray="40 50" />
      {range(26).map((i) => { const ph = (k * 0.7 + hash(i * 4)) % 1; const x = CX - 380 + hash(i * 7) * 760; const caught = i % 6 === 0; const y = caught ? Math.min(SY - 18, SY - 300 + ph * 600) : SY - 300 + ph * 600; return <g key={i} opacity={caught ? 1 : 1 - clamp((y - SY) / 220)}><Glyph x={x} y={y} i={i} s={0.55} c={caught ? C.glow : C.grey} /></g>; })}
      <Lbl x={CX} y={SY + 250} t="THE LESS YOU NOTICE" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="THE LESS YOU KEEP" c={C.glow} s={34} />
    </g>),
  /* a memory tape with more and more gaps */
  tape: ({k, d}) => { const e = p(k, 0.2, d * 0.9, lin); return (
    <g>
      <rect x={CX - 440} y={SY - 160} width={880} height={130} rx={12} fill={C.navy} stroke={C.line} strokeWidth={3} />
      {range(16).map((i) => { const gone = hash(i * 13) < e * 0.85; const x = CX - 430 + i * 54.4; return <g key={i}><rect x={x + 4} y={SY - 145} width={46} height={100} rx={6} fill={gone ? C.bg : C.deep} stroke={gone ? C.dim : C.glow} strokeWidth={2} strokeDasharray={gone ? '5 6' : undefined} />{!gone && <Glyph x={x + 27} y={SY - 95} i={i} s={0.5} c={C.line} />}</g>; })}
      <Lbl x={CX} y={SY + 250} t="TIME ISN'T SPEEDING UP" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="LESS OF IT IS KEPT" c={C.glow} s={32} />
    </g>); },
  /* the clock itself never changed */
  notfaster: ({k}) => { const s = Math.floor(k * 4) + p((k * 4) % 1, 0, 0.25, back); return (
    <g>
      <Clock x={CX} y={SY - 60} r={230} m={s / 60} h={0.1} />
      <Lbl x={CX} y={SY + 250} t="SAME 60 SECONDS" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="EVERY MINUTE" c={C.glow} s={36} />
    </g>); },
  /* break the pattern: grey identical days, one by one becoming distinct */
  breakgrid: ({k}) => (
    <g>
      {range(28).map((i) => { const x = CX - 395 + (i % 7) * 115, y = SY - 270 + Math.floor(i / 7) * 110; const lit = hash(i * 3.3) > 0.55; const g = lit ? p(k, 0.2 + hash(i) * 1.2, 0.55 + hash(i) * 1.2, back) : 0; return <g key={i}><rect x={x} y={y} width={100} height={90} rx={10} fill={g > 0.3 ? C.b3 : C.deep} stroke={g > 0.3 ? '#fff' : C.dim} strokeWidth={3} />{g > 0 ? <><circle cx={x + 50} cy={y + 45} r={60 * g} fill="url(#eiHalo)" /><Glyph x={x + 50} y={y + 45} i={i} s={0.75 * clamp(g)} c="#fff" /></> : <rect x={x + 22} y={y + 40} width={56} height={8} rx={4} fill={C.dim} />}</g>; })}
      <Lbl x={CX} y={SY + 250} t="BREAK THE PATTERN" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="NOTICE MORE" c={C.glow} s={36} />
    </g>),
  /* the year expands again, full of distinct moments */
  longyear: ({k, d}) => { const e = p(k, 0.1, d * 0.8, inOut); return (
    <g>
      <circle cx={CX} cy={SY - 70} r={lerp(80, 320, e)} fill="url(#eiHalo)" opacity={0.7} />
      {range(12).map((m) => { const a = -Math.PI / 2 + m * (Math.PI / 6); const r = lerp(40, 250, e); const x = CX + Math.cos(a) * r, y = SY - 70 + Math.sin(a) * r * 0.85; return <g key={m}><line x1={CX} y1={SY - 70} x2={x} y2={y} stroke={C.dim} strokeWidth={2} /><circle cx={x} cy={y} r={lerp(8, 34, e)} fill={C.deep} stroke={m % 3 ? C.glow : '#fff'} strokeWidth={3} /><Glyph x={x} y={y} i={m * 2} s={0.55 * e} c={C.glow} o={e} /><text x={x} y={y + 56} fontFamily={SANS} fontSize={15} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={2} opacity={e}>{MON[m]}</text></g>; })}
      <circle cx={CX} cy={SY - 70} r={36} fill={C.b3} stroke="#fff" strokeWidth={4} />
      <Lbl x={CX} y={SY + 300} t="DAYS WORTH REMEMBERING" c={C.glow} s={30} o={p(k, d * 0.4, d * 0.8)} />
    </g>); },

  /* proportion as bars: five chunks vs fifty slivers */
  bars: ({k}) => { const e = p(k, 0.1, 0.9); return (
    <g>
      <Lbl x={CX - 420} y={SY - 190} t="AGE 5" c={C.line} a="start" s={24} />
      {range(5).map((i) => <rect key={i} x={CX - 420 + i * 170} y={SY - 160} width={160} height={90} rx={10} fill={i === 4 ? C.b3 : C.deep} stroke={i === 4 ? '#fff' : C.dim} strokeWidth={3} opacity={clamp(e * 5 - i * 0.6)} />)}
      <Lbl x={CX - 420} y={SY + 10} t="AGE 50" c={C.line} a="start" s={24} />
      {range(50).map((i) => <rect key={i} x={CX - 420 + i * 17} y={SY + 40} width={13} height={90} rx={3} fill={i === 49 ? C.b3 : C.deep} stroke={i === 49 ? '#fff' : C.dim} strokeWidth={1.5} opacity={clamp(e * 3 - i * 0.04)} />)}
      <Lbl x={CX} y={SY + 300} t="THE SAME YEAR, SMALLER" c={C.glow} s={28} o={p(k, 0.6, 1)} />
    </g>); },
  /* the clock rewinds: look back instead */
  rewind: ({k}) => { const m = -k * k * 1.4; return (
    <g>
      <Clock x={CX} y={SY - 60} r={220} m={m} h={m / 12} trail={-0.9} />
      <path d={`M${CX - 270},${SY - 160} A290,290 0 0 0 ${CX - 270},${SY + 40}`} fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray="6 10" />
      <path d={`M${CX - 290},${SY - 140} L${CX - 270},${SY - 172} L${CX - 244},${SY - 146}`} fill="none" stroke={C.glow} strokeWidth={4} strokeLinecap="round" />
      <Lbl x={CX} y={SY + 250} t="DON'T TIME IT." c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="LOOK BACK AT IT" c={C.glow} s={34} />
    </g>); },
  /* childhood: every cell a different glyph */
  novel: ({k}) => (
    <g>
      {range(28).map((i) => { const x = CX - 395 + (i % 7) * 115, y = SY - 270 + Math.floor(i / 7) * 110; const a = antic(k, 0.05 + i * 0.045, 0.35, 0.06); return <g key={i} opacity={clamp(a * 3)}><rect x={x} y={y} width={100} height={90} rx={10} fill={C.deep} stroke={i % 3 ? C.glow : '#fff'} strokeWidth={3} /><Glyph x={x + 50} y={y + 45} i={i * 5 + (i >> 2)} s={0.8 * clamp(a + 0.2)} c={i % 4 ? C.line : C.glow} /></g>; })}
      <Lbl x={CX} y={SY + 250} t="DAY AFTER DAY" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="SOMETHING NEW" c={C.glow} s={36} />
    </g>),
  /* a new week flies: the clock races */
  flyclock: ({k}) => (
    <g>
      <Clock x={CX} y={SY - 60} r={220} m={k * 2.2} h={k * 2.2 / 12} trail={1} />
      <Lbl x={CX} y={SY + 250} t="BUSY, NEW, ABSORBING" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="IT FLIES BY" c={C.glow} s={38} />
    </g>),
  /* a dull week: a progress bar that barely creeps */
  drip: ({k, d}) => { const e = 0.08 + 0.06 * (k / d); return (
    <g>
      <rect x={CX - 400} y={SY - 110} width={800} height={60} rx={30} fill={C.deep} stroke={C.dim} strokeWidth={3} />
      <rect x={CX - 394} y={SY - 104} width={788 * e} height={48} rx={24} fill={C.grey} />
      <Lbl x={CX} y={SY - 160} t="MONDAY · 2:14 PM" c={C.grey} s={24} />
      {range(3).map((i) => <circle key={i} cx={CX - 24 + i * 24} cy={SY + 30} r={7} fill={C.line} opacity={0.25 + 0.75 * clamp(Math.sin(k * 4 - i * 0.8))} />)}
      <Lbl x={CX} y={SY + 250} t="DULL, REPEATED" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="EVERY HOUR CRAWLS" c={C.glow} s={34} />
    </g>); },
  /* prospective vs retrospective: the two ways we judge time */
  retro: ({k}) => { const a = antic(k, 0.05, 0.4, 0.06), b = antic(k, 0.4, 0.4, 0.06); return (
    <g>
      <g opacity={clamp(a * 3)} transform={`translate(0 ${(1 - clamp(a)) * 40})`}><rect x={CX - 420} y={SY - 270} width={400} height={330} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} /><Clock x={CX - 220} y={SY - 140} r={80} m={k * 0.4} c={C.line} /><Lbl x={CX - 220} y={SY - 10} t="PROSPECTIVE" c="#fff" s={22} /><Lbl x={CX - 220} y={SY + 28} t="WATCHING IT PASS" c={C.grey} s={16} /></g>
      <g opacity={clamp(b * 3)} transform={`translate(0 ${(1 - clamp(b)) * 40})`}><rect x={CX + 20} y={SY - 270} width={400} height={330} rx={20} fill={C.deep} stroke={C.glow} strokeWidth={3} />{range(6).map((i) => <g key={i}><rect x={CX + 60 + (i % 3) * 110} y={SY - 230 + Math.floor(i / 3) * 90} width={90} height={74} rx={8} fill={C.card} /><Glyph x={CX + 105 + (i % 3) * 110} y={SY - 193 + Math.floor(i / 3) * 90} i={i} s={0.6} c={C.bg} /></g>)}<Lbl x={CX + 220} y={SY - 10} t="RETROSPECTIVE" c={C.glow} s={22} /><Lbl x={CX + 220} y={SY + 28} t="LOOKING BACK" c={C.grey} s={16} /></g>
      <Lbl x={CX} y={SY + 300} t="TWO WAYS TO MEASURE TIME" c={C.glow} s={26} />
    </g>); },
  /* the archive, mostly empty */
  emptyarchive: ({k}) => (
    <g>
      <rect x={CX - 380} y={SY - 300} width={760} height={460} rx={22} fill={C.navy} stroke={C.grey} strokeWidth={4} />
      {range(20).map((i) => { const x = CX - 350 + (i % 5) * 142, y = SY - 270 + Math.floor(i / 5) * 106; const lit = i === 3 || i === 16; const dim = 1 - p(k, 0.2 + hash(i) * 0.8, 0.6 + hash(i) * 0.8) * (lit ? 0 : 0.7); return <g key={i} opacity={dim}><rect x={x} y={y} width={126} height={90} rx={10} fill={lit ? C.deep : C.bg} stroke={lit ? C.glow : C.dim} strokeWidth={3} strokeDasharray={lit ? undefined : '6 8'} />{lit && <Glyph x={x + 63} y={y + 45} i={i} s={0.7} c={C.glow} />}</g>; })}
      <Lbl x={CX} y={SY + 250} t="A YEAR OF REPEATS" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="LEAVES LITTLE BEHIND" c={C.glow} s={32} />
    </g>),
  /* the loop breaks: the dot leaves the track for a new route */
  newroute: ({k, d}) => { const e = p(k, d * 0.3, d * 0.9, inOut); const a = Math.min(k, d * 0.3) * 4; const bx = CX + Math.sin(a) * 300, by = SY - 60 - Math.cos(a) * 160; const tx = lerp(bx, CX + 380, e), ty = lerp(by, SY - 260, e) - Math.sin(e * Math.PI) * 120; return (
    <g>
      <ellipse cx={CX} cy={SY - 60} rx={300} ry={160} fill="none" stroke={C.dim} strokeWidth={12} opacity={1 - e * 0.6} />
      <path d={`M${bx},${by} Q${(bx + CX + 380) / 2},${Math.min(by, SY - 260) - 240} ${CX + 380},${SY - 260}`} fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray="8 10" opacity={e > 0 ? 1 : 0} />
      {e > 0 && range(5).map((i) => <circle key={i} cx={lerp(bx, CX + 380, Math.max(0, e - i * 0.04))} cy={lerp(by, SY - 260, Math.max(0, e - i * 0.04)) - Math.sin(Math.max(0, e - i * 0.04) * Math.PI) * 120} r={18 - i * 3} fill={C.glow} opacity={0.5 - i * 0.08} />)}
      <circle cx={tx} cy={ty} r={24} fill="#fff" /><circle cx={tx} cy={ty} r={70} fill="url(#eiHalo)" />
      {e > 0.9 && <Glyph x={CX + 380} y={SY - 330} i={3} s={1.1} c={C.glow} o={(e - 0.9) * 10} />}
      <Lbl x={CX} y={SY + 250} t="TAKE A NEW ROUTE" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="MAKE IT MEMORABLE" c={C.glow} s={34} />
    </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS: number[] = [];

export const TimeFast: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 2 ? 0 : q <= 3 ? 1 : 2);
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
  const pillHi = ai === 2 && prepN >= 150;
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
    const fo = FLOOR[dj.id] ?? 330;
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
          <filter id="tfSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3 0" /></filter>
          <radialGradient id="eiTunnelVig" cx="50%" cy="58%" r="60%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.55} /></radialGradient>
          {range(BANDS).map((b) => <clipPath key={b} id={`eiBand${b}`}><rect x={-200} y={(b * H) / BANDS} width={W + 400} height={H / BANDS + 1} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#eiNeb)" />
        {/* focus act: a quiet aligned dot grid behind everything */}
        {focusOn > 0 && <g opacity={0.1 * focusOn}>{range(14 * 24).map((i) => { const x = 40 + (i % 14) * 77, y = 60 + Math.floor(i / 14) * 80; return <circle key={i} cx={x} cy={y} r={1.6} fill={C.glow} />; })}</g>}
        {/* chaos act: drifting fragments multiply as focus drains */}
        {ai < 2 && range(Math.round(60 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
        {/* edge field: faint time rulers at both margins; they scroll ever faster through the mystery, then slow to a calm, readable pace */}
        {(() => { const T1 = lines[a1].s, T2 = lines[a2].s; const spd = (u: number) => (u < T1 ? 40 + 260 * (u / T1) ** 2 : u < T2 ? 300 : 30 + 270 * Math.exp(-(u - T2) / 0.9)); let off = 0; const N = 80; for (let q = 0; q < N; q++) off += spd(((q + 0.5) / N) * t) * (t / N); return <g opacity={0.22 * (1 - brand)}>{[44, W - 44].map((x0, j) => <g key={j}>{range(44).map((i) => { const y = ((i * 46 + off * (j ? 1 : -1)) % (H + 46) + H + 46) % (H + 46) - 23; const big = i % 5 === 0; return <line key={i} x1={x0 + (big ? 16 : 7) * (j ? 1 : -1)} y1={y} x2={x0} y2={y} stroke={big ? C.glow : C.line} strokeWidth={big ? 2.4 : 1.4} />; })}<line x1={x0} y1={0} x2={x0} y2={H} stroke={C.line} strokeWidth={1} opacity={0.6} /></g>)}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(ai < 2 ? prepN / 50 : prepN / 365)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{ai < 2 ? `AGE ${prepN} · A YEAR = ${doneN}% OF LIFE` : `DISTINCT DAYS ${prepN} / 365`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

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
