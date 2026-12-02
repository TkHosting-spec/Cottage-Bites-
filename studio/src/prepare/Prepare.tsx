import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOU'RE HIDING BEHIND PREPARATION (The Invisible Skill You're Missing). Same series engine as Stop Negotiating With
 * Yourself / Every Interruption Has a Price: fixed editorial board (kinetic headline + status pill), a new visual every
 * ~1.5 s on the floor line, calm act-to-act camera glide, crown end card, Tk♛ watermark, edge stars, house palette.
 * The form follows the idea:
 *  - PREPARATION ACT: saved notes, tutorials and bookmarks slide into the frame (directional blur, RGB ghosting,
 *    displacement, strip slicing) and then STAY, parked around the edges, so the frame fills up with clutter.
 *    The pill reads PREP 14 → 124 while DONE stays at 0.
 *  - THE TURN: the research → plan → organise loop is cut; every parked card is blasted out of frame by a shockwave.
 *  - EXECUTION ACT: no clutter. A focus pull into crisp line-art; the floor line becomes a progress track that fills
 *    with each finished piece, milestones lighting up; DONE climbs 1 → 6 and PREP reads 0.
 * No human figures.
 */
const TLD = TL as any;
export const HP_SECONDS: number = TLD.duration;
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

/* ===================================================================== demos (stage centred at CX, SY) */
const DocI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-16,-22 h22 l10,10 v34 h-32 Z M6,-22 v10 h10" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /><line x1={-9} y1={0} x2={9} y2={0} stroke={c} strokeWidth={3} /><line x1={-9} y1={9} x2={5} y2={9} stroke={c} strokeWidth={3} /></g>
);
const PlayI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-16} width={44} height={32} rx={7} fill="none" stroke={c} strokeWidth={3.5} /><path d="M-6,-8 L9,0 L-6,8 Z" fill={c} /></g>
);
const BookI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-13,-20 h26 v40 l-13,-10 l-13,10 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const PIcon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<DocI key="d" {...r} />, <PlayI key="p" {...r} />, <BookI key="b" {...r} />][((n % 3) + 3) % 3];
/** a preparation card centred on 0,0 (saved note / tutorial / bookmark) */
const PCard: React.FC<{w?: number; title: string; sub?: string; ic?: number}> = ({w = 440, title, sub = '', ic = 0}) => (
  <g>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={20} fill={C.card} />
    <rect x={-w / 2 + 16} y={-30} width={60} height={60} rx={14} fill={C.navy} />
    <PIcon n={ic} x={-w / 2 + 46} y={0} s={0.72} c="#fff" />
    <text x={-w / 2 + 94} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>{title}</text>
    <text x={-w / 2 + 94} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>{sub}</text>
  </g>
);
const Chk: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path d={`M${x - 24 * s},${y} l${18 * s},${20 * s} l${34 * s},${-40 * s}`} fill="none" stroke={c} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${100 * s * k} 999`} />
);
const Task: React.FC<{x: number; y: number; s?: number; dust?: number; lit?: boolean}> = ({x, y, s = 1, dust = 0, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-80} width={240} height={160} rx={20} fill={lit ? C.b3 : C.navy} stroke={C.white} strokeWidth={5} />
    <text x={0} y={-8} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={4}>THE WORK</text>
    <text x={0} y={30} fontFamily={SANS} fontSize={18} fontWeight={700} fill={lit ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{lit ? 'IN PROGRESS' : '0% · UNTOUCHED'}</text>
    {dust > 0 && range(24).map((i) => <circle key={i} cx={-110 + hash(i) * 220} cy={-78 + hash(i * 3) * 6 + (i % 3) * 3} r={1.5 + hash(i * 7) * 2} fill={C.line} opacity={dust * 0.6} />)}
  </g>
);

const D: Record<string, React.FC<DP>> = {
  // L1 · researching, planning, organising
  notes: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.9, lin) * 22); const L = ['IDEA', 'PLAN B', 'RESEARCH', 'TO-DO', 'LINKS', 'MAYBE', 'OUTLINE', 'NOTES', 'V2', 'TOOLS', 'GOALS'];
    return (
      <g>
        {range(n).map((i) => { const a = antic(k - (i / 22) * d * 0.9, 0, 0.3, 0.12); const x = CX - 330 + hash(i * 3) * 660, y = SY - 230 + hash(i * 5) * 420; return <g key={i} transform={`translate(${x} ${y}) rotate(${(hash(i * 7) - 0.5) * 24}) scale(${clamp(a, 0, 1.2)})`}><rect x={-75} y={-55} width={150} height={110} rx={8} fill={i % 4 ? C.card : C.b3} /><text x={0} y={8} fontFamily={SANS} fontSize={20} fontWeight={800} fill={i % 4 ? C.bg : '#fff'} textAnchor="middle">{L[i % L.length]}</text></g>; })}
        <Lbl x={CX + 400} y={SY + 280} t={`${n} NOTES`} c={C.glow} a="end" s={24} />
      </g>); },
  folders: ({k, d}) => { const g = p(k, 0, d * 0.9, lin) * 14;
    return (
      <g>
        {range(14).map((i) => { const lv = [0, 1, 2, 2, 1, 2, 3, 3, 2, 1, 2, 3, 3, 3][i]; const y = SY - 280 + i * 40; const o = clamp(g - i); if (o <= 0) return null; return <g key={i} opacity={o} transform={`translate(${(1 - o) * 40} 0)`}><path d={`M${CX - 340 + lv * 60},${y - 14} h22 l6,6 h28 v22 h-56 Z`} fill={lv === 0 ? C.b3 : 'none'} stroke={C.line} strokeWidth={2.5} /><text x={CX - 270 + lv * 60} y={y + 6} fontFamily={SANS} fontSize={20} fontWeight={700} fill={C.line}>{['PROJECT', 'Research', 'Sources', 'Old sources', 'Planning', 'Plan v3', 'Plan v3 FINAL', 'Plan v3 FINAL 2', 'Templates', 'Ideas', 'Someday', 'Maybe later', 'Archive', 'Archive (old)'][i]}</text></g>; })}
        <Lbl x={CX + 400} y={SY + 300} t="FILES: 214 · WORK: 0" c={C.glow} a="end" s={20} />
      </g>); },
  // L2 · one more tutorial
  playlist: ({k}) => { const sh = k * 1.8; const cur = Math.floor(sh);
    return (
      <g>
        {range(6).map((j) => { const i = cur + j - 1, rel = j - 1 - (sh - cur); const y = SY - 40 + rel * 130; const s = 1 - Math.abs(rel) * 0.12; return <g key={i} transform={`translate(${CX} ${y}) scale(${s})`} opacity={clamp(1 - Math.abs(rel) * 0.3)}><rect x={-320} y={-55} width={640} height={110} rx={18} fill={C.navy} stroke={rel > -0.5 && rel < 0.5 ? C.white : C.dim} strokeWidth={3} /><rect x={-300} y={-40} width={140} height={80} rx={10} fill={C.deep} /><PlayI x={-230} y={0} s={1.1} c={C.line} /><text x={-140} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.white}>{['How to start', 'Before you start', 'Start the right way', 'Ultimate guide', 'Do this first', 'Mistakes to avoid', 'Watch before starting'][((i % 7) + 7) % 7]}</text><text x={-140} y={26} fontFamily={SANS} fontSize={18} fontWeight={600} fill={C.grey}>{`Part ${((i % 9) + 9) % 9 + 1} · ${12 + (((i * 7) % 30) + 30) % 30} min`}</text></g>; })}
        <Lbl x={CX} y={SY - 230} t="AUTOPLAY · NEXT UP" c={C.glow} s={20} />
      </g>); },
  loading: ({k}) => { const cyc = (k * 1.25) % 1, n = Math.floor(k * 1.25) + 1;
    return (
      <g>
        <rect x={CX - 340} y={SY - 200} width={680} height={380} rx={20} fill={C.navy} stroke={C.white} strokeWidth={4} />
        <path d={`M${CX - 30},${SY - 50} L${CX + 40},${SY - 10} L${CX - 30},${SY + 30} Z`} fill={C.white} opacity={0.9} />
        <rect x={CX - 310} y={SY + 130} width={620} height={10} rx={5} fill={C.dim} /><rect x={CX - 310} y={SY + 130} width={620 * cyc} height={10} rx={5} fill={C.b3} />
        <Lbl x={CX - 310} y={SY + 110} t={`TUTORIAL ${n} OF ∞`} c={C.line} a="start" s={18} />
        {cyc > 0.88 && <g transform={`translate(${CX} ${SY - 10})`}><rect x={-200} y={-40} width={400} height={80} rx={18} fill={C.card} /><text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.bg} textAnchor="middle">UP NEXT IN 3…</text></g>}
        <Lbl x={CX} y={SY + 260} t="LEARNED · NOT DONE" c={C.grey} />
      </g>); },
  // L3 · it feels like progress
  treadmill: ({k}) => { const steps = Math.floor(k * 900);
    return (
      <g>
        <path d={`M${CX - 340},${SY + 120} H${CX + 340}`} stroke={C.white} strokeWidth={6} />
        {range(18).map((i) => { const x = CX - 340 + (((i * 40) - k * 600) % 720 + 720) % 720; return <line key={i} x1={x} y1={SY + 120} x2={x - 14} y2={SY + 150} stroke={C.line} strokeWidth={3} />; })}
        <circle cx={CX - 340} cy={SY + 135} r={18} fill="none" stroke={C.white} strokeWidth={4} /><circle cx={CX + 340} cy={SY + 135} r={18} fill="none" stroke={C.white} strokeWidth={4} />
        {range(6).map((j) => <circle key={j} cx={CX - j * 24} cy={SY + 70 - Math.abs(Math.sin((k - j * 0.03) * 14)) * 50} r={26 - j * 3} fill={C.glow} opacity={j ? 0.25 - j * 0.04 : 0} />)}
        <Dot x={CX} y={SY + 70 - Math.abs(Math.sin(k * 14)) * 50} r={26} fill c={C.white} glow />
        <Lbl x={CX - 340} y={SY - 140} t={`STEPS ${steps}`} c={C.white} a="start" s={26} /><Lbl x={CX + 340} y={SY - 140} t="DISTANCE 0 M" c={C.glow} a="end" s={26} />
      </g>); },
  busymeter: ({k, d}) => { const b = p(k, 0, d * 0.7, inOut); const gauge = (cx: number, v: number, l: string, c: string) => { const a = Math.PI + v * Math.PI; return <g><path d={`M${cx - 160},${SY + 40} A160,160 0 0 1 ${cx + 160},${SY + 40}`} fill="none" stroke={C.dim} strokeWidth={22} strokeLinecap="round" /><path d={`M${cx - 160},${SY + 40} A160,160 0 0 1 ${cx + Math.cos(a) * 160},${SY + 40 + Math.sin(a) * 160}`} fill="none" stroke={c} strokeWidth={22} strokeLinecap="round" opacity={v > 0.01 ? 1 : 0} /><line x1={cx} y1={SY + 40} x2={cx + Math.cos(a) * 120} y2={SY + 40 + Math.sin(a) * 120} stroke={C.white} strokeWidth={6} strokeLinecap="round" /><circle cx={cx} cy={SY + 40} r={12} fill={C.white} /><Lbl x={cx} y={SY + 120} t={l} c={C.line} s={22} /></g>; };
    return (
      <g>
        {gauge(CX - 200, b * 0.97 + Math.sin(k * 20) * 0.01, 'BUSY', C.b3)}
        {gauge(CX + 200, 0.002, 'MOVED', C.glow)}
        <Lbl x={CX} y={SY + 230} t="ACTIVITY ≠ PROGRESS" c={C.glow} s={26} o={p(k, d * 0.5, d * 0.8)} />
      </g>); },
  // L4 · the one task that matters hasn't been touched
  untouched: ({k}) => (
    <g>
      {range(3).map((r) => range(8).map((i) => { const a = (i / 8) * Math.PI * 2 + k * (1.2 - r * 0.3) * (r % 2 ? -1 : 1); const R = 230 + r * 80; const x = CX + Math.cos(a) * R * 1.2, y = SY + Math.sin(a) * R * 0.6; return <g key={`${r}${i}`} transform={`translate(${x} ${y})`}><rect x={-34} y={-24} width={68} height={48} rx={8} fill={C.deep} stroke={C.line} strokeWidth={2} /><PIcon n={i + r} x={0} y={0} s={0.6} c={C.line} /></g>; }))}
      <Task x={CX} y={SY} dust={1} />
    </g>
  ),
  spotlit: ({k, d}) => { const zoom = p(k, 0, d * 0.9, inOut);
    return (
      <g>
        <clipPath id="hpSp"><circle cx={CX} cy={SY} r={lerp(420, 170, zoom)} /></clipPath>
        <g opacity={0.45}>{range(40).map((i) => <g key={i} transform={`translate(${CX - 420 + (i % 8) * 120} ${SY - 260 + Math.floor(i / 8) * 130}) rotate(${(hash(i) - 0.5) * 20})`}><rect x={-50} y={-38} width={100} height={76} rx={8} fill={i % 5 ? C.navy : C.deep} stroke={C.dim} strokeWidth={2} /></g>)}</g>
        <rect x={CX - 480} y={SY - 320} width={960} height={640} fill={C.bg} opacity={0.6 * zoom} />
        <g clipPath="url(#hpSp)"><Task x={CX} y={SY} s={1.1} dust={1} /></g>
        <circle cx={CX} cy={SY} r={lerp(420, 170, zoom)} fill="none" stroke={C.glow} strokeWidth={3} opacity={zoom} />
        <Lbl x={CX} y={SY + 260} t="STILL HERE. STILL 0%." c={C.glow} o={p(k, d * 0.5, d * 0.85)} />
      </g>); },
  // L5 · because preparing is comfortable
  cocoon: ({k, d}) => { const n = p(k, 0, d * 0.9, lin) * 9;
    return (
      <g>
        {range(9).map((i) => { const o = clamp(n - i); if (o <= 0) return null; const r = 70 + i * 26; return <circle key={i} cx={CX} cy={SY} r={r} fill="none" stroke={i % 2 ? C.line : C.b3} strokeWidth={12} strokeDasharray={`${2 * Math.PI * r * o} 9999`} transform={`rotate(${-90 + i * 40 + k * 20 * (i % 2 ? 1 : -1)} ${CX} ${SY})`} opacity={0.85 - i * 0.05} />; })}
        <Dot x={CX} y={SY} r={30} fill c={C.white} glow />
        <Lbl x={CX} y={SY + 330} t="ONE MORE LAYER OF PLAN" c={C.line} s={20} />
      </g>); },
  bubble: ({k}) => { const br = 170 + Math.sin(k * 2.5) * 6;
    return (
      <g>
        {range(16).map((i) => { const a = (i / 16) * Math.PI * 2 + k * 0.3, r = 300 + Math.sin(k * 3 + i) * 20; const tip = [CX + Math.cos(a) * r, SY + Math.sin(a) * r * 0.75], b1 = [CX + Math.cos(a - 0.12) * (r + 70), SY + Math.sin(a - 0.12) * (r + 70) * 0.75], b2 = [CX + Math.cos(a + 0.12) * (r + 70), SY + Math.sin(a + 0.12) * (r + 70) * 0.75]; return <polygon key={i} points={`${tip.join(',')} ${b1.join(',')} ${b2.join(',')}`} fill={C.dim} stroke={C.grey} strokeWidth={2} />; })}
        <circle cx={CX} cy={SY} r={br} fill="url(#eiHalo)" /><circle cx={CX} cy={SY} r={br} fill="none" stroke={C.glow} strokeWidth={3} />
        <Dot x={CX} y={SY} r={26} fill c={C.white} />
        <Lbl x={CX} y={SY - 30 - br} t="SAFE" c={C.glow} s={20} />
        <Lbl x={CX} y={SY + 340} t="OUT THERE: THE REAL WORK" c={C.grey} s={20} />
      </g>); },
  // L6 · mistakes, rejection, the chance it fails
  ledge: ({k, d}) => { const ap = p(k, 0, d * 0.4, inOut), bk = p(k, d * 0.5, d * 0.8, inOut); const x = lerp(CX - 300, CX + 40, ap) - bk * 180;
    return (
      <g>
        <path d={`M${CX - 440},${SY + 60} H${CX + 90} V${SY + 320}`} fill="none" stroke={C.white} strokeWidth={5} />
        <rect x={CX - 440} y={SY + 60} width={530} height={260} fill={C.navy} opacity={0.6} />
        {range(5).map((i) => <line key={i} x1={CX + 130 + i * 50} y1={SY + 100 + i * 40} x2={CX + 400} y2={SY + 100 + i * 40} stroke={C.dim} strokeWidth={2} strokeDasharray="6 10" />)}
        {['MISTAKES', 'REJECTION', 'FAILURE'].map((l, i) => <Lbl key={l} x={CX + 300} y={SY + 140 + i * 70} t={l} c={C.grey} s={18} o={p(k, 0.2 + i * 0.12, 0.5 + i * 0.12)} />)}
        <Dot x={x} y={SY + 30} r={26} fill c={C.white} glow />
        <Lbl x={CX - 200} y={SY - 60} t="ONE STEP BACK" c={C.glow} s={22} o={bk} />
      </g>); },
  rejectx: ({k, d}) => (
    <g>
      {range(9).map((i) => { const t0 = i * (d * 0.09), e = k - t0; if (e < 0) return null; const s = antic(e, 0, 0.25, 0.2); const x = CX - 300 + (i % 3) * 300, y = SY - 200 + Math.floor(i / 3) * 190; return <g key={i} transform={`translate(${x} ${y}) rotate(${(hash(i) - 0.5) * 24}) scale(${clamp(s, 0, 1.3)})`}><rect x={-120} y={-60} width={240} height={120} rx={14} fill="none" stroke={i === 4 ? C.glow : C.line} strokeWidth={5} /><text x={0} y={12} fontFamily={SANS} fontSize={i === 4 ? 30 : 26} fontWeight={800} fill={i === 4 ? C.glow : C.line} textAnchor="middle" letterSpacing={3}>{['NO', 'REJECTED', 'TRY AGAIN', 'NOT YET', 'WHAT IF IT FAILS?', 'NO REPLY', 'TOO EARLY', 'NOPE', 'ERROR'][i]}</text></g>; })}
    </g>),
  // L7 · the plans get better, nothing ships
  blueprint: ({k, d}) => { const v = 1 + Math.floor(p(k, 0, d * 0.9, lin) * 13); const g = p(k, 0, d * 0.9, lin);
    return (
      <g>
        <rect x={CX - 360} y={SY - 250} width={720} height={460} rx={16} fill="#0D1A33" stroke={C.glow} strokeWidth={3} />
        {range(19).map((i) => <line key={`v${i}`} x1={CX - 360 + i * 40} y1={SY - 250} x2={CX - 360 + i * 40} y2={SY + 210} stroke={C.glow} strokeWidth={1} opacity={0.15} />)}
        {range(12).map((i) => <line key={`h${i}`} x1={CX - 360} y1={SY - 250 + i * 40} x2={CX + 360} y2={SY - 250 + i * 40} stroke={C.glow} strokeWidth={1} opacity={0.15} />)}
        {range(Math.floor(g * 26)).map((i) => { const x = CX - 320 + hash(i * 3) * 600, y = SY - 220 + hash(i * 5) * 380, w = 40 + hash(i * 7) * 160; return i % 3 === 0 ? <circle key={i} cx={x} cy={y} r={w / 4} fill="none" stroke={C.glow} strokeWidth={2} /> : <rect key={i} x={x - w / 2} y={y - 20} width={w} height={40 + hash(i) * 50} fill="none" stroke={C.glow} strokeWidth={2} strokeDasharray={i % 2 ? '8 6' : undefined} />; })}
        <Lbl x={CX + 340} y={SY - 270} t={`MASTER PLAN v${v}`} c={C.white} a="end" s={22} />
        <Lbl x={CX} y={SY + 270} t="BUILT: NOTHING" c={C.grey} />
      </g>); },
  outbox: ({k}) => (
    <g>
      <rect x={CX - 360} y={SY - 160} width={300} height={300} rx={20} fill={C.navy} stroke={C.white} strokeWidth={4} /><Lbl x={CX - 210} y={SY - 180} t="DRAFTS" c={C.line} />
      {range(7).map((i) => <rect key={i} x={CX - 330 + (i % 2) * 20} y={SY + 90 - i * 32} width={220} height={26} rx={6} fill={i % 3 ? C.deep : C.dim} stroke={C.line} strokeWidth={1.5} />)}
      <rect x={CX + 60} y={SY - 160} width={300} height={300} rx={20} fill="none" stroke={C.dim} strokeWidth={4} strokeDasharray="14 10" /><Lbl x={CX + 210} y={SY - 180} t="SHIPPED" c={C.grey} />
      <text x={CX + 210} y={SY + 40} fontFamily={SANS} fontSize={140} fontWeight={800} fill={C.dim} textAnchor="middle">0</text>
      {(() => { const ph = (k * 1.1) % 1; const x = lerp(CX - 210, CX + 20, inOut(clamp(ph * 2))) - (ph > 0.5 ? (ph - 0.5) * 2 * 230 : 0); return <rect x={x - 110} y={SY - 130} width={220} height={26} rx={6} fill={C.b3} />; })()}
      <Lbl x={CX} y={SY + 230} t="ALMOST READY. AGAIN." c={C.glow} s={22} />
    </g>),
  // L8 · getting ready isn't moving (the turn: the loop is cut)
  loopcut: ({k, d}) => { const cut = p(k, d * 0.42, d * 0.5, (x) => x), st = p(k, d * 0.5, d * 0.95, inOut); const R = 200, L3 = ['RESEARCH', 'PLAN', 'ORGANISE']; const spin = k * 2.4 * (1 - cut);
    return (
      <g>
        {st < 0.02 ? <g>
          <circle cx={CX} cy={SY} r={R} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="30 14" strokeDashoffset={-spin * 200} />
          {L3.map((l, i) => { const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + spin; return <g key={l} transform={`translate(${CX + Math.cos(a) * R} ${SY + Math.sin(a) * R})`}><rect x={-90} y={-28} width={180} height={56} rx={28} fill={C.navy} stroke={C.line} strokeWidth={3} /><Lbl x={0} y={8} t={l} c={C.white} s={18} /></g>; })}
        </g> : <g>
          <line x1={lerp(CX - R, CX - 400, st)} y1={SY} x2={lerp(CX + R, CX + 380, st)} y2={SY} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
          <path d={`M${lerp(CX + R, CX + 380, st)},${SY} l-30,-24 M${lerp(CX + R, CX + 380, st)},${SY} l-30,24`} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
          <Lbl x={CX} y={SY - 40} t="FORWARD" c={C.glow} s={30} o={st} />
        </g>}
        {cut > 0 && cut < 1 && <line x1={CX + 300} y1={SY - 300} x2={lerp(CX + 300, CX - 300, cut)} y2={lerp(SY - 300, SY + 300, cut)} stroke={C.glow} strokeWidth={6} />}
        {cut >= 1 && st < 0.6 && range(24).map((i) => { const a = hash(i) * Math.PI * 2, r = st * 500; return <circle key={i} cx={CX + Math.cos(a) * r} cy={SY + Math.sin(a) * r * 0.6} r={3} fill={C.glow} opacity={1 - st * 1.6} />; })}
      </g>); },
  splitready: ({k, d}) => { const w = p(k, d * 0.1, d * 0.5, inOut), mv = p(k, d * 0.45, d, inOut);
    return (
      <g>
        <clipPath id="hpL"><rect x={CX - 420} y={SY - 260} width={420 * (1 - w * 0.0) - 4} height={520} /></clipPath>
        <rect x={CX - 420} y={SY - 260} width={416} height={520} rx={18} fill={C.navy} stroke={C.dim} strokeWidth={2} />
        <rect x={CX + 4} y={SY - 260} width={416} height={520} rx={18} fill={C.deep} stroke={C.line} strokeWidth={2} />
        <g clipPath="url(#hpL)">{range(5).map((i) => <rect key={i} x={CX - 380} y={SY - 180 + i * 70} width={320 * (0.85 + Math.sin(k * 6 + i) * 0.1)} height={36} rx={10} fill={C.dim} />)}</g>
        <Lbl x={CX - 212} y={SY + 220} t="GETTING READY" c={C.grey} s={20} />
        <line x1={CX + 50} y1={SY + 150} x2={lerp(CX + 50, CX + 370, mv)} y2={lerp(SY + 150, SY - 180, mv)} stroke={C.glow} strokeWidth={6} strokeLinecap="round" />
        <Dot x={lerp(CX + 50, CX + 370, mv)} y={lerp(SY + 150, SY - 180, mv)} r={16} fill c={C.white} glow />
        <Lbl x={CX + 212} y={SY + 220} t="MOVING" c={C.glow} s={20} />
      </g>); },
  // L9 · close the tabs, pick the task, start it badly
  sweep: ({k, d}) => { const s = p(k, d * 0.15, d * 0.7, inOut);
    return (
      <g>
        {range(30).map((i) => { const x0 = CX - 360 + (i % 6) * 144, y0 = SY - 240 + Math.floor(i / 6) * 110; const del = (x0 - (CX - 360)) / 720 * 0.4; const e = clamp((s - del) / 0.6); return <g key={i} transform={`translate(${x0 + e * 900} ${y0 - e * 120}) rotate(${e * 60})`} opacity={1 - e}><rect x={-60} y={-40} width={120} height={80} rx={10} fill={C.deep} stroke={C.line} strokeWidth={2} /><PIcon n={i} x={0} y={0} s={0.7} c={C.line} /></g>; })}
        <line x1={lerp(CX - 460, CX + 520, s)} y1={SY - 300} x2={lerp(CX - 460, CX + 520, s)} y2={SY + 300} stroke={C.glow} strokeWidth={5} opacity={s > 0 && s < 1 ? 1 : 0} />
        <Lbl x={CX} y={SY + 320} t="CLEARED" c={C.glow} o={p(k, d * 0.7, d * 0.9)} />
      </g>); },
  pick: ({k, d}) => { const pk = p(k, d * 0.15, d * 0.65, inOut);
    return (
      <g>
        {range(7).map((i) => <rect key={i} x={CX - 250 + i * 8} y={SY - 30 + i * 14} width={300} height={180} rx={16} fill={C.navy} stroke={C.dim} strokeWidth={2} opacity={1 - pk * 0.6} />)}
        <Task x={lerp(CX - 50, CX, pk)} y={lerp(SY + 140, SY - 20, pk)} s={lerp(0.9, 1.4, pk)} lit={pk > 0.95} />
        <Lbl x={CX} y={SY + 290} t="THIS ONE" c={C.glow} o={pk} />
      </g>); },
  rough: ({k, d}) => { const dr = p(k, 0, d * 0.5, lin), cl = p(k, d * 0.5, d * 0.95, inOut);
    const pts = range(81).map((i) => { const u = i / 80; const x = CX - 340 + u * 680; const ideal = SY + 120 - u * 260 - Math.sin(u * Math.PI) * 40; const wob = (Math.sin(u * 47) * 26 + Math.sin(u * 23 + 1) * 18) * (1 - cl); return [x, ideal + wob]; }).filter((_, i) => i / 80 <= dr);
    return (
      <g>
        <rect x={CX - 380} y={SY - 230} width={760} height={420} rx={18} fill={C.card} />
        <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={C.bg} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={CX - 350} y={SY - 190} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.grey} letterSpacing={3}>{cl > 0.5 ? 'DRAFT 3' : 'DRAFT 1 · BAD'}</text>
        <Lbl x={CX} y={SY + 260} t="BAD FIRST. BETTER NEXT." c={C.glow} s={22} />
      </g>); },
  // L10 · ship something small today
  ship: ({k, d}) => { const mv = p(k, 0.1, d * 0.55, inOut), c = p(k, d * 0.55, d * 0.8, back);
    return (
      <g>
        <rect x={CX + 60} y={SY - 160} width={300} height={300} rx={20} fill={c > 0 ? C.deep : 'none'} stroke={c > 0 ? C.white : C.dim} strokeWidth={4} strokeDasharray={c > 0 ? undefined : '14 10'} /><Lbl x={CX + 210} y={SY - 180} t="SHIPPED" c={c > 0 ? C.glow : C.grey} />
        <text x={CX + 210} y={SY + 40} fontFamily={SANS} fontSize={140} fontWeight={800} fill={c > 0 ? C.white : C.dim} textAnchor="middle" transform={`translate(${CX + 210} ${SY}) scale(${0.8 + 0.2 * c}) translate(${-CX - 210} ${-SY})`}>{c > 0 ? 1 : 0}</text>
        {range(6).map((j) => <rect key={j} x={lerp(CX - 300, CX + 120, Math.max(0, mv - j * 0.03)) - 60} y={SY - 40} width={120} height={80} rx={12} fill={C.b3} opacity={j ? (0.25 - j * 0.04) * (mv < 1 ? 1 : 0) : 0} />)}
        <g transform={`translate(${lerp(CX - 300, CX + 120, mv) + (c > 0 ? 90 : 0) * 0} ${SY})`} opacity={c > 0.5 ? 0 : 1}><rect x={-60} y={-40} width={120} height={80} rx={12} fill={C.b3} stroke={C.white} strokeWidth={3} /><Lbl x={0} y={8} t="SMALL" c="#fff" s={18} /></g>
        <Lbl x={CX - 150} y={SY + 230} t="TODAY" c={C.glow} s={26} />
      </g>); },
  button: ({k, d}) => { const pr = p(k, 0.2, 0.32, (x) => x), rel = p(k, 0.32, 0.6, back); const down = pr * (1 - rel) * 16; const e = k - 0.32;
    return (
      <g>
        {e > 0 && range(3).map((i) => { const r = 130 + ((e * 520 + i * 110) % 330); return <circle key={i} cx={CX} cy={SY} r={r} fill="none" stroke={C.glow} strokeWidth={3} opacity={(1 - (r - 130) / 330) * 0.8} />; })}
        <ellipse cx={CX} cy={SY + 30} rx={210} ry={60} fill={C.navy} stroke={C.line} strokeWidth={3} />
        <g transform={`translate(0 ${down})`}><ellipse cx={CX} cy={SY + 10} rx={190} ry={55} fill={C.b2} /><ellipse cx={CX} cy={SY - 6} rx={190} ry={55} fill={C.b3} stroke={C.white} strokeWidth={4} /><text x={CX} y={SY + 8} fontFamily={SANS} fontSize={46} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={8}>SHIP</text></g>
        <Lbl x={CX} y={SY + 200} t="SENT" c={C.glow} s={26} o={p(k, 0.5, 0.8)} />
      </g>); },
  // L11 · results come from finished work, not more information
  versus: ({k, d}) => { const g = p(k, 0, d * 0.9, inOut);
    return (
      <g>
        <line x1={CX} y1={SY - 280} x2={CX} y2={SY + 240} stroke={C.dim} strokeWidth={2} />
        {range(Math.floor(g * 16)).map((i) => <rect key={i} x={CX - 340 + (hash(i) - 0.5) * 30} y={SY + 170 - i * 26} width={250} height={22} rx={5} fill={C.deep} stroke={C.grey} strokeWidth={1.5} transform={`rotate(${(hash(i * 3) - 0.5) * 8} ${CX - 215} ${SY + 180 - i * 26})`} />)}
        <line x1={CX - 400} y1={SY + 210} x2={CX - 40} y2={SY + 205} stroke={C.grey} strokeWidth={4} />
        {range(Math.floor(g * 6)).map((i) => <rect key={`w${i}`} x={CX + 60 + i * 55} y={SY + 190 - (i + 1) * 60} width={46} height={(i + 1) * 60} rx={6} fill={C.b3} stroke={C.white} strokeWidth={2} />)}
        <polyline points={range(Math.floor(g * 6)).map((i) => `${CX + 83 + i * 55},${SY + 175 - (i + 1) * 60}`).join(' ')} fill="none" stroke={C.glow} strokeWidth={4} />
        <Lbl x={CX - 215} y={SY + 260} t="INFORMATION" c={C.grey} s={20} /><Lbl x={CX + 215} y={SY + 260} t="FINISHED WORK" c={C.glow} s={20} />
      </g>); },
  bricks: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.9, lin) * 24);
    return (
      <g>
        {range(n).map((i) => { const r = Math.floor(i / 6), c = i % 6; const a = antic(k - (i / 24) * d * 0.9, 0, 0.3, 0.1); const x = CX - 300 + c * 110 + (r % 2) * 55 - 27, y = SY + 190 - r * 70; return <g key={i} transform={`translate(${x} ${y - (1 - clamp(a)) * 200})`} opacity={clamp(a * 2)}><rect x={-52} y={-30} width={104} height={60} rx={8} fill={i === n - 1 ? C.glow : C.b3} stroke={C.white} strokeWidth={2.5} /></g>; })}
        <Lbl x={CX} y={SY + 290} t={`${n} PIECES DONE`} c={C.glow} s={24} />
      </g>); },
  // L12 · you can't prepare your way into results
  stairs: ({k, d}) => { const n = p(k, 0, d * 0.85, lin) * 6; const st = Math.min(5, Math.floor(n)), f = n - st; const pos = (q: number) => [CX - 330 + q * 130, SY + 200 - q * 85];
    const cur = pos(st), nxt = pos(Math.min(5, st + 1)); const hop = st < 5 ? f : 0; const dx = lerp(cur[0], nxt[0], inOut(hop)), dy = lerp(cur[1], nxt[1], inOut(hop)) - Math.sin(hop * Math.PI) * 60;
    return (
      <g>
        {range(Math.min(6, st + 2)).map((q) => { const [x, y] = pos(q); const a = q <= st ? 1 : f; return <rect key={q} x={x - 65} y={y + 26} width={130 * a} height={SY + 260 - y - 26} fill={q <= st ? C.b3 : C.dim} stroke={C.white} strokeWidth={3} />; })}
        <Dot x={dx} y={dy} r={22} fill c={C.white} glow />
        <Lbl x={CX - 330} y={SY + 300} t="STEP BY STEP" c={C.line} s={20} a="start" />
      </g>); },
  result: ({k, d}) => { const g = p(k, 0.05, d * 0.7, inOut);
    const pts = range(41).map((i) => { const u = i / 40; return [CX - 380 + u * 760, SY + 200 - Math.pow(u, 1.7) * 420]; }).filter((_, i) => i / 40 <= g);
    const last = pts[pts.length - 1] ?? [CX - 380, SY + 200];
    return (
      <g>
        <line x1={CX - 380} y1={SY + 200} x2={CX + 380} y2={SY + 200} stroke={C.line} strokeWidth={3} /><line x1={CX - 380} y1={SY + 200} x2={CX - 380} y2={SY - 240} stroke={C.line} strokeWidth={3} />
        <polygon points={`${CX - 380},${SY + 200} ${pts.map((q) => q.join(',')).join(' ')} ${last[0]},${SY + 200}`} fill={C.b3} opacity={0.25} />
        <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={C.glow} strokeWidth={6} strokeLinecap="round" />
        <Dot x={last[0]} y={last[1]} r={14} fill c={C.white} glow />
        <Lbl x={CX - 360} y={SY - 250} t="RESULTS" c={C.white} a="start" s={22} />
        <Lbl x={CX} y={SY + 260} t="FROM WORK, NOT PREP" c={C.glow} s={22} o={p(k, d * 0.6, d * 0.85)} />
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {notes: 300, folders: 310, playlist: 330, loading: 280, treadmill: 170, busymeter: 250, untouched: 330, spotlit: 290, cocoon: 340, bubble: 350,
  ledge: 330, rejectx: 270, blueprint: 290, outbox: 250, loopcut: 240, splitready: 270, sweep: 330, pick: 310, rough: 280, ship: 250, button: 220,
  versus: 280, bricks: 300, stairs: 310, result: 280};

const BAN = [['Bookmark added', '10 tips to start', 2], ['Saved to notes', 'idea #48', 0], ['Watch later (+1)', 'Ultimate guide · 3h', 1], ['New template', 'planner_v7.pdf', 0], ['Course unlocked', 'Module 1 of 40', 1], ['Research.pdf', 'downloaded', 0], ['Plan v9', 'just a few tweaks', 0], ['Saved post', 'read later', 2], ['New tool found', 'compare 12 apps', 0], ['Podcast queued', 'ep. 214 · 2h', 1], ['Reading list +3', 'before you start', 2]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.2, 0.35, 0.5, 0.6, 0.7, 0.85, 1, 0.6, 0, 0, 0, 0];

export const Prepare: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 6 ? 0 : q <= 7 ? 1 : 2);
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
  const pillHi = li >= 8;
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
          <rect x={-210} y={-30} width={420} height={60} rx={30} fill={pillHi ? C.b3 : C.card} />
          {!pillHi && <rect x={-196} y={20} width={392 * clamp(prepN / 124)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`PREP ${prepN} · DONE ${doneN}`}</text>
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
