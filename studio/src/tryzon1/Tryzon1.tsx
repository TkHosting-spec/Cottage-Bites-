import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * RICH PEOPLE BUY TIME: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Built to match the client's 18 reference videos: pure white line art on black, faint dot grid, vignette, soft spotlight
 * cones, glowing white figures on a ground line, small letter-spaced caps labels, rounded pill tags, a live counter
 * top-right, scene changes every ~2-3 s with smooth slides, and a big letter-spaced closing line.
 * Story: two people on the same salary; one buys things (and owes hours), one buys back time (and frees hours).
 */
const TLD = TL as any;
export const TRYZON1_SECONDS: number = TLD.duration;
const W = 1920, H = 1080, CX = 960, GY = 840;
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const WH = '#FFFFFF', G1 = '#BDBDBD', G2 = '#7A7A7A', G3 = '#3A3A3A', BG = '#030303';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const lin = (x: number) => x;
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
type DP = {k: number; d: number};

/* ------------------------------------------------------------------ atoms */
const Lbl: React.FC<{x: number; y: number; s?: number; o?: number; c?: string; children: React.ReactNode}> = ({x, y, s = 22, o = 1, c = G1, children}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={700} fill={c} textAnchor="middle" letterSpacing={s * 0.32} opacity={o}>{children}</text>
);
const Pill: React.FC<{x: number; y: number; text: string; o?: number; dark?: boolean; s?: number}> = ({x, y, text, o = 1, dark, s = 22}) => {
  const w = text.length * s * 0.72 + 44;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={dark ? BG : WH} stroke={WH} strokeWidth={2.5} />
      <text x={0} y={s * 0.36} fontFamily={SANS} fontSize={s} fontWeight={800} fill={dark ? WH : BG} textAnchor="middle" letterSpacing={s * 0.18}>{text}</text>
    </g>
  );
};
/* the figure: round head + rounded bust, white and glowing when lit, grey when not */
const Fig: React.FC<{x: number; y: number; s?: number; lit?: boolean; o?: number}> = ({x, y, s = 1, lit = true, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit && <circle cx={0} cy={-70} r={120} fill="url(#halo)" />}
    <circle cx={0} cy={-118} r={24} fill={lit ? WH : G2} />
    <path d="M-38,0 v-40 a38,38 0 0 1 76,0 v40 Z" fill={lit ? WH : G2} />
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 26, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={3} /><text x={x} y={y + r * 0.36} fontFamily={SANS} fontSize={r} fontWeight={800} fill={WH} textAnchor="middle">$</text></g>
);
const Stack: React.FC<{x: number; n: number; w?: number}> = ({x, n, w = 90}) => (
  <g>{range(n).map((i) => <g key={i}><rect x={x - w / 2} y={GY - 22 - i * 22} width={w} height={22} rx={8} fill={BG} stroke={WH} strokeWidth={2.5} /><line x1={x - w / 2 + 10} y1={GY - 11 - i * 22} x2={x + w / 2 - 10} y2={GY - 11 - i * 22} stroke={G3} strokeWidth={2} /></g>)}</g>
);
const Clock: React.FC<{x: number; y: number; r?: number; t: number; o?: number; glow?: boolean}> = ({x, y, r = 60, t, o = 1, glow}) => (
  <g opacity={o}>
    {glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#halo)" />}
    <circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={4} />
    {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * r * 0.8} y1={y + Math.sin(a) * r * 0.8} x2={x + Math.cos(a) * r * 0.9} y2={y + Math.sin(a) * r * 0.9} stroke={G1} strokeWidth={2} />; })}
    <line x1={x} y1={y} x2={x + Math.cos(t * 2 - 1.57) * r * 0.62} y2={y + Math.sin(t * 2 - 1.57) * r * 0.62} stroke={WH} strokeWidth={4} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.cos(t * 0.3 - 1.57) * r * 0.42} y2={y + Math.sin(t * 0.3 - 1.57) * r * 0.42} stroke={WH} strokeWidth={5} strokeLinecap="round" />
    <circle cx={x} cy={y} r={5} fill={WH} />
  </g>
);
const Receipt: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number; amt?: string}> = ({x, y, s = 1, o = 1, rot = 0, amt = '$89 / MO'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M-60,-80 h120 v150 l-15,-10 l-15,10 l-15,-10 l-15,10 l-15,-10 l-15,10 l-15,-10 l-15,10 Z" fill={BG} stroke={WH} strokeWidth={3} />
    {range(3).map((i) => <line key={i} x1={-40} y1={-50 + i * 24} x2={[30, 10, 20][i]} y2={-50 + i * 24} stroke={G2} strokeWidth={4} strokeLinecap="round" />)}
    <text x={0} y={48} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={2}>{amt}</text>
  </g>
);
const Car: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={3.5} strokeLinejoin="round">
    <path d="M-150,-30 v-30 q0,-14 16,-18 l52,-10 l40,-34 q8,-6 20,-6 h70 q14,0 24,10 l34,34 l42,8 q12,4 12,18 v28 Z" fill={BG} />
    <circle cx={-90} cy={-26} r={26} fill={BG} /><circle cx={90} cy={-26} r={26} fill={BG} /><path d="M-56,-90 l30,-28 h50 v28 Z M34,-90 v-28 h40 l28,28 Z" />
  </g>
);
const House: React.FC<{x: number; w: number; o?: number; lit?: boolean}> = ({x, w, o = 1, lit}) => (
  <g opacity={o}>
    <path d={`M${x - w / 2},${GY} v${-w * 0.55} l${w / 2},${-w * 0.4} l${w / 2},${w * 0.4} v${w * 0.55} Z`} fill={BG} stroke={WH} strokeWidth={3.5} strokeLinejoin="round" />
    {range(Math.max(1, Math.floor(w / 90))).map((i, _, a) => <rect key={i} x={x - w / 2 + (w / (a.length + 1)) * (i + 1) - 14} y={GY - w * 0.42} width={28} height={28} rx={3} fill={lit ? WH : 'none'} stroke={WH} strokeWidth={2.5} />)}
    <rect x={x - 18} y={GY - 60} width={36} height={60} rx={3} fill="none" stroke={WH} strokeWidth={2.5} />
  </g>
);
const Phone: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-55} y={-100} width={110} height={200} rx={18} fill={BG} stroke={WH} strokeWidth={4} />
    <rect x={-42} y={-80} width={84} height={150} rx={6} fill={WH} opacity={0.12} /><rect x={-16} y={-92} width={32} height={6} rx={3} fill={G2} />
  </g>
);
const Floor: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}><line x1={-200} y1={GY} x2={W + 200} y2={GY} stroke={WH} strokeOpacity={0.55} strokeWidth={2} />{range(30).map((i) => <circle key={i} cx={i * 70} cy={GY + 26} r={1.6} fill={G2} />)}</g>
);
const Spot: React.FC<{x: number; o?: number; w?: number}> = ({x, o = 1, w = 260}) => (
  <polygon points={`${x - 50},-20 ${x + 50},-20 ${x + w},${GY} ${x - w},${GY}`} fill="url(#cone)" opacity={o} />
);

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const L = CX - 380, R = CX + 380;
const D: Record<string, React.FC<DP>> = {
  /* same salary: two identical figures, the same pill above both */
  twin: ({k, d}) => { const e = p(k, 0.2, 1.0, back); return (
    <g><Spot x={L} /><Spot x={R} /><Fig x={L} y={GY} /><Fig x={R} y={GY} />
      <Pill x={L} y={GY - 230} text="$4,000 / MONTH" o={clamp(e * 2)} s={20} /><Pill x={R} y={GY - 230} text="$4,000 / MONTH" o={clamp(e * 2)} s={20} />
      <Lbl x={CX} y={GY - 90} s={40} c={G2} o={p(k, d * 0.4, d * 0.6)}>=</Lbl>
    </g>); },
  /* ten years later: the ground splits into two paths; one figure lifts into light, the other dims under a weight */
  fork: ({k, d}) => { const u = p(k, 0.1, d * 0.8, inOut); return (
    <g>
      <path d={`M${CX},${GY} L${CX - 600},${GY + 60 * u}`} stroke={WH} strokeOpacity={0.5} strokeWidth={2} /><path d={`M${CX},${GY} L${CX + 600},${GY - 160 * u}`} stroke={WH} strokeWidth={3} />
      <Spot x={R} o={u} /><Fig x={lerp(CX - 120, L, u)} y={GY + 40 * u} lit={false} /><Fig x={lerp(CX + 120, R, u)} y={GY - 105 * u} />
      <Lbl x={L} y={GY + 110} o={u}>EXHAUSTED</Lbl><Lbl x={R} y={GY - 60} o={u} c={WH}>FREE</Lbl>
      <Lbl x={CX} y={GY + 120} s={18} c={G2} o={u}>10 YEARS LATER</Lbl>
    </g>); },
  /* every pay rise: a car rolls in, the house widens */
  carflat: ({k, d}) => { const c = p(k, 0.1, d * 0.5, inOut), h = p(k, d * 0.35, d * 0.9, inOut); return (
    <g><Spot x={CX - 200} w={420} /><House x={CX + 330} w={lerp(180, 420, h)} /><Car x={lerp(-300, CX - 280, c)} />
      <Fig x={CX - 20} y={GY} /><Pill x={CX - 20} y={GY - 230} text="+ PAY RISE" o={p(k, 0, 0.4)} s={20} />
    </g>); },
  /* a newer phone, and it brings a bill */
  phone: ({k, d}) => { const e = p(k, 0.1, d * 0.5, back), b = p(k, d * 0.45, d * 0.85, back); return (
    <g><Spot x={CX} /><Fig x={CX - 220} y={GY} /><Phone x={CX + 60} y={GY - 260 + 40 * (1 - e)} s={1.2} o={clamp(e * 2)} />
      {range(6).map((i) => { const a = (i / 6) * Math.PI * 2 + k; return <line key={i} x1={CX + 60 + Math.cos(a) * 150} y1={GY - 260 + Math.sin(a) * 150} x2={CX + 60 + Math.cos(a) * 175} y2={GY - 260 + Math.sin(a) * 175} stroke={WH} strokeWidth={3} opacity={e * 0.7} />; })}
      <Receipt x={CX + 290} y={GY - 160} s={b} o={clamp(b * 2)} amt="$60 / MO" rot={8} />
    </g>); },
  /* every thing has a bill: receipts pile up and chain to the figure */
  bills: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.85, lin) * 7.99); const amts = ['$420 / MO', '$1,450 / MO', '$60 / MO', '$95 / MO', '$38 / MO', '$210 / MO', '$15 / MO', '$120 / MO']; return (
    <g><Spot x={CX - 330} /><Fig x={CX - 330} y={GY} />
      {range(n).map((i) => { const x = CX - 40 + (i % 4) * 150, y = GY - 420 + Math.floor(i / 4) * 230; return <g key={i}><line x1={CX - 300} y1={GY - 120} x2={x} y2={y + 60} stroke={G3} strokeWidth={2} strokeDasharray="6 8" /><Receipt x={x} y={y} s={0.85} rot={(hash(i) - 0.5) * 14} amt={amts[i]} /></g>; })}
    </g>); },
  /* the more they earn, the more hours they owe: a wheel that spins faster */
  wheel: ({k}) => { const a = k * (1.2 + k * 0.5); return (
    <g><Spot x={CX - 120} w={380} />
      <g transform={`translate(${CX - 120} ${GY - 300})`}>
        <circle r={290} fill="none" stroke={WH} strokeWidth={5} /><circle r={262} fill="none" stroke={WH} strokeWidth={2.5} />
        {range(48).map((i) => { const q = a + (i / 48) * Math.PI * 2; return <line key={i} x1={Math.cos(q) * 262} y1={Math.sin(q) * 262} x2={Math.cos(q) * 290} y2={Math.sin(q) * 290} stroke={G1} strokeWidth={2} />; })}
        {range(8).map((i) => { const q = a + (i / 8) * Math.PI * 2; return <line key={i} x1={0} y1={0} x2={Math.cos(q) * 262} y2={Math.sin(q) * 262} stroke={G2} strokeWidth={2} />; })}
        <Clock x={0} y={0} r={56} t={k * 6} />
      </g>
      <path d={`M${CX - 340},${GY} L${CX - 120},${GY - 300} L${CX + 100},${GY}`} fill="none" stroke={WH} strokeWidth={4} />
      <Fig x={CX - 120} y={GY - 22 + Math.abs(Math.sin(k * 9)) * -8} s={0.9} />
      <Lbl x={CX + 470} y={GY - 360} c={G1}>HOURS OWED</Lbl>
      <text x={CX + 470} y={GY - 270} fontFamily={SANS} fontSize={84} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">{Math.round(20 + k * 4)}</text>
      <Lbl x={CX + 470} y={GY - 225} s={16} c={G2}>PER WEEK</Lbl>
    </g>); },
  /* buy back time: a big hourglass whose sand flows back up */
  hourglass: ({k, d}) => { const u = p(k, 0.1, d * 0.95, lin); return (
    <g><Spot x={CX + 160} w={300} /><Fig x={CX - 260} y={GY} />
      <g transform={`translate(${CX + 160} ${GY - 300})`}>
        <circle r={260} fill="url(#halo)" opacity={0.5} />
        <path d="M-130,-240 h260 M-130,240 h260" stroke={WH} strokeWidth={8} strokeLinecap="round" />
        <path d="M-110,-240 C-110,-80 -16,-40 -16,0 C-16,40 -110,80 -110,240 M110,-240 C110,-80 16,-40 16,0 C16,40 110,80 110,240" fill="none" stroke={WH} strokeWidth={4} />
        <path d={`M${-100 + 70 * u},${-230 + 200 * (1 - u)} Q0,${-210 + 200 * (1 - u)} ${100 - 70 * u},${-230 + 200 * (1 - u)} L${30},-30 L-30,-30 Z`} fill={WH} opacity={0.9 * u} />
        <path d={`M-100,230 L100,230 L${30 + 70 * (1 - u)},${230 - 140 * (1 - u)} L${-30 - 70 * (1 - u)},${230 - 140 * (1 - u)} Z`} fill={WH} opacity={0.9 * (1 - u)} />
        {range(5).map((i) => { const q = (k * 1.5 + i / 5) % 1; return <circle key={i} cx={0} cy={60 - q * 120} r={3} fill={WH} />; })}
      </g>
    </g>); },
  /* pay for help: the jobs they hate slide away to a helper box */
  helper: ({k, d}) => { const jobs = ['CLEANING', 'ADMIN', 'ERRANDS']; return (
    <g><Spot x={CX - 300} /><Fig x={CX - 300} y={GY} />
      <rect x={CX + 230} y={GY - 260} width={260} height={260} rx={20} fill={BG} stroke={WH} strokeWidth={4} /><Lbl x={CX + 360} y={GY - 120} c={WH} s={26}>HELP</Lbl>
      {jobs.map((j, i) => { const e = p(k, 0.2 + i * d * 0.22, 0.8 + i * d * 0.22, inOut); return <g key={j} opacity={1 - clamp((e - 0.9) * 10)}><Pill x={lerp(CX - 150, CX + 360, e)} y={GY - 420 + i * 70 + e * 210} text={j} s={20} dark /></g>; })}
      <Clock x={CX - 300} y={GY - 300} r={46} t={k * 3} glow o={p(k, d * 0.5, d * 0.9)} />
    </g>); },
  /* automate the bills: receipts feed into a turning gear and come out ticked */
  gears: ({k}) => (
    <g><Spot x={CX} />
      {[[-110, 0, 110, 1], [80, -120, 80, -1.4]].map(([x, y, r, sp], gi) => <g key={gi} transform={`translate(${CX + x} ${GY - 330 + y}) rotate(${k * 60 * sp})`}>
        <circle r={r} fill={BG} stroke={WH} strokeWidth={4} /><circle r={r * 0.3} fill="none" stroke={WH} strokeWidth={3} />
        {range(10).map((i) => <rect key={i} x={-12} y={-r - 22} width={24} height={26} rx={4} fill={BG} stroke={WH} strokeWidth={3} transform={`rotate(${i * 36})`} />)}
      </g>)}
      {range(4).map((i) => { const q = (k * 0.45 + i / 4) % 1; const x = CX - 700 + q * 1400; const done = x > CX; return <g key={i} opacity={Math.sin(q * Math.PI)}><Receipt x={x} y={GY - 110} s={0.6} amt={done ? 'PAID' : 'DUE'} />{done && <path d={`M${x - 16},${GY - 168} l10,10 l20,-22`} fill="none" stroke={WH} strokeWidth={4} />}</g>; })}
    </g>),
  /* build one thing that earns while they sleep: a moon, a small machine dropping coins */
  machine: ({k}) => (
    <g><Spot x={CX + 100} w={320} />
      <path d={`M${CX - 380},${GY - 520} a50,50 0 1 0 60,60 a40,40 0 1 1 -60,-60 Z`} fill={WH} />
      {range(4).map((i) => <circle key={i} cx={CX - 520 + i * 260 + Math.sin(i * 3) * 60} cy={GY - 600 + hash(i) * 120} r={2.5} fill={WH} opacity={0.6 + 0.4 * Math.sin(k * 3 + i)} />)}
      <rect x={CX - 40} y={GY - 360} width={280} height={260} rx={22} fill={BG} stroke={WH} strokeWidth={4} />
      <rect x={CX} y={GY - 320} width={200} height={90} rx={10} fill={WH} opacity={0.12} />
      {range(3).map((i) => <circle key={i} cx={CX + 40 + i * 60} cy={GY - 180} r={14} fill="none" stroke={WH} strokeWidth={3} />)}
      <path d={`M${CX + 60},${GY - 100} h80 v26 h-80 Z`} fill={BG} stroke={WH} strokeWidth={3} />
      {range(5).map((i) => { const q = (k * 0.9 + i / 5) % 1; return <Coin key={i} x={CX + 100} y={GY - 70 + q * 70} r={16} o={1 - q} />; })}
      <Stack x={CX + 380} n={Math.min(12, 2 + Math.floor(k * 1.6))} />
      <Fig x={CX - 330} y={GY} s={0.9} o={0.9} />
      <Lbl x={CX - 330} y={GY - 230} s={22} c={G1}>Z z z</Lbl>
    </g>),
  /* at first it looks like they have less: car and house glowing on the left, one small clock on the right */
  compare: ({k}) => (
    <g><Spot x={L} w={340} /><Car x={L - 150} s={0.7} /><House x={L + 170} w={220} lit /><Fig x={L} y={GY} />
      <Fig x={R} y={GY} s={0.9} lit={false} /><Clock x={R + 150} y={GY - 120} r={40} t={k * 3} />
      <Pill x={L} y={GY - 360} text="LOOKS RICH" s={20} /><Pill x={R} y={GY - 360} text="LOOKS ORDINARY" s={20} dark />
    </g>),
  /* free hours go into skills, ideas and better decisions: a sapling grows three glowing nodes */
  tree: ({k, d}) => { const u = p(k, 0.1, d * 0.8, inOut); const nodes = [['SKILLS', -220, -420], ['IDEAS', 0, -520], ['DECISIONS', 220, -420]] as const; return (
    <g><Spot x={CX + 120} w={360} /><Fig x={CX - 380} y={GY} />
      <path d={`M${CX + 120},${GY} V${GY - 300 * u}`} stroke={WH} strokeWidth={6} />
      {nodes.map(([n, dx, dy], i) => { const e = p(k, d * (0.3 + i * 0.15), d * (0.55 + i * 0.15), back); return <g key={n}><path d={`M${CX + 120},${GY - 260} Q${CX + 120 + dx * 0.4},${GY + dy * 0.6} ${CX + 120 + dx},${GY + dy + 30}`} fill="none" stroke={WH} strokeWidth={3} opacity={e} /><circle cx={CX + 120 + dx} cy={GY + dy} r={34 * e} fill={WH} /><circle cx={CX + 120 + dx} cy={GY + dy} r={90} fill="url(#halo)" opacity={e} /><Lbl x={CX + 120 + dx} y={GY + dy + 70} o={e} c={WH}>{n}</Lbl></g>; })}
    </g>); },
  /* compound: a curve drawn dot by dot, slow then steep, the figure riding its tip */
  curve: ({k, d}) => { const u = p(k, 0.05, d * 0.95, lin); const f = (x: number) => GY - 40 - 520 * (Math.pow(2.7, 3.2 * x) - 1) / (Math.pow(2.7, 3.2) - 1); const X = (x: number) => CX - 620 + x * 1240; const pts = range(81).filter((i) => i / 80 <= u).map((i) => `${X(i / 80)},${f(i / 80)}`).join(' '); return (
    <g>
      <line x1={CX - 640} y1={GY - 40} x2={CX + 660} y2={GY - 40} stroke={G2} strokeWidth={2} /><line x1={CX - 620} y1={GY - 20} x2={CX - 620} y2={GY - 600} stroke={G2} strokeWidth={2} />
      <polyline points={pts} fill="none" stroke={WH} strokeWidth={5} strokeLinejoin="round" filter="url(#glow)" />
      {range(9).filter((i) => i / 8 <= u).map((i) => <circle key={i} cx={X(i / 8)} cy={f(i / 8)} r={8} fill={WH} />)}
      <Fig x={X(u)} y={f(u) - 6} s={0.6} />
    </g>); },
  /* money is stored time: a coin turns over and becomes a clock face */
  coinclock: ({k, d}) => { const u = p(k, d * 0.2, d * 0.6, inOut); const sx = Math.abs(Math.cos(u * Math.PI)); return (
    <g><Spot x={CX} w={320} />
      <g transform={`translate(${CX} ${GY - 330}) scale(${Math.max(0.04, sx)} 1) translate(${-CX} ${-(GY - 330)})`}>
        {u < 0.5 ? <Coin x={CX} y={GY - 330} r={170} /> : <Clock x={CX} y={GY - 330} r={170} t={k * 2} glow />}
      </g>
      <Lbl x={CX - 420} y={GY - 320} s={30} c={WH} o={1 - u}>$</Lbl><Lbl x={CX + 420} y={GY - 320} s={26} c={WH} o={u}>HOURS</Lbl>
    </g>); },
  /* spend it on things and it's gone: coins drop into a bag and the box says GONE */
  vanish: ({k, d}) => { const g = p(k, d * 0.6, d * 0.85, back); return (
    <g><Spot x={CX - 200} />
      <g transform={`translate(${CX - 200} ${GY})`}><path d="M-110,-230 h220 l26,230 h-272 Z" fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" /><path d="M-50,-230 v-40 a50,50 0 0 1 100,0 v40" fill="none" stroke={WH} strokeWidth={4} /></g>
      {range(5).map((i) => { const q = clamp((k - i * 0.25) / 0.7); return <Coin key={i} x={CX - 200 + (i - 2) * 30} y={lerp(GY - 620, GY - 150, ease(q))} r={22} o={q < 1 ? 1 : 0} />; })}
      <g opacity={clamp(g * 2)} transform={`translate(${CX + 300} ${GY - 300}) scale(${0.8 + 0.2 * g})`}><rect x={-150} y={-70} width={300} height={140} rx={10} fill={BG} stroke={WH} strokeWidth={3} /><text x={0} y={22} fontFamily={SANS} fontSize={64} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={10}>GONE</text></g>
    </g>); },
  /* spend it on time and it comes back bigger: one clock planted, a row of clocks grows taller */
  grow: ({k, d}) => { const n = Math.floor(p(k, 0.1, d * 0.9, lin) * 5.99); return (
    <g><Spot x={CX} w={560} />
      {range(n).map((i) => { const h = 80 + i * i * 22; const x = CX - 400 + i * 160; return <g key={i}><rect x={x - 40} y={GY - h} width={80} height={h} rx={10} fill={i === n - 1 ? WH : BG} stroke={WH} strokeWidth={3} /><Clock x={x} y={GY - h - 54} r={36} t={k * 3 + i} glow={i === n - 1} /></g>; })}
      <Fig x={CX + 520} y={GY} />
    </g>); },
  /* the ending: the wheel figure small and grey on the left; the free figure glowing on a high ledge on the right */
  final: ({k}) => { const e = p(k, 0.2, 2.5, inOut); return (
    <g>
      <g opacity={0.5}><circle cx={CX - 680} cy={GY - 150} r={150} fill="none" stroke={G2} strokeWidth={3} />{range(8).map((i) => { const q = k * 2 + (i / 8) * Math.PI * 2; return <line key={i} x1={CX - 680} y1={GY - 150} x2={CX - 680 + Math.cos(q) * 150} y2={GY - 150 + Math.sin(q) * 150} stroke={G3} strokeWidth={2} />; })}<Fig x={CX - 680} y={GY} s={0.6} lit={false} /></g>
      <Spot x={CX + 680} o={e} /><rect x={CX + 560} y={GY - 260 * e} width={240} height={260 * e} rx={8} fill={BG} stroke={WH} strokeWidth={3} /><Fig x={CX + 680} y={GY - 260 * e} s={0.9} />
      <Clock x={CX + 680} y={GY - 260 * e - 260} r={38} t={k * 2} glow o={e} />
    </g>); },
};

/* ------------------------------------------------------------------ main */
const ALT = 'HOW MUCH TIME|CAN IT SET FREE?';
const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon1: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  const SPLIT: number = TLD.split ?? 1e9;
  const BRAND: number = TLD.brand ?? TLD.duration;
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L0 = lines[li];
  const nums = (q: number) => { const n = (lines[Math.max(0, q)].pill.match(/\d+/g) || ['0', '0']).map((v) => parseInt(v, 10)); return [n[0], n[n.length - 1]]; };
  const pk = p(t, L0.s, L0.s + 0.8, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
  const owed = Math.round(lerp(n0[0], n1[0], pk)), free = Math.round(lerp(n0[1], n1[1], pk));
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const endTxt = p(t, SPLIT, SPLIT + 0.8);
  // camera: slow continuous drift + a gentle push; scenes slide in from the right (one transition style)
  const camX = Math.sin(t * 0.21) * 26, camS = 1.0 + 0.015 * Math.sin(t * 0.13);

  const scene = (j: number) => {
    if (j < 0 || j >= demos.length) return null;
    const dj = demos[j], Dj = D[dj.id];
    if (!Dj) return null;
    const kj = clamp(t - dj.s, 0, dj.d + 0.5);
    let x = 0, o = 1;
    if (j === di && di > 0) { const e = p(t, dj.s, dj.s + 0.55, inOut); x = (1 - e) * 420; o = clamp(e * 1.6); }
    if (j === di - 1) { const e = p(t, demos[di].s, demos[di].s + 0.55, inOut); x = -e * 420; o = 1 - clamp(e * 1.6); if (o <= 0) return null; }
    return <g key={j} opacity={o * (1 - endTxt * 0.55)} transform={`translate(${x} 0)`}><g filter="url(#glow)"><Dj k={kj} d={dj.d} /></g></g>;
  };
  const headO = p(t, L0.s, L0.s + 0.45) * (1 - p(t, L0.e - 0.2, L0.e)) * (1 - endTxt);
  const parts = ALT.split('|');

  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="halo"><stop offset={0} stopColor="#fff" stopOpacity={0.32} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
          <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.85} /></radialGradient>
          <linearGradient id="cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.13} /><stop offset={1} stopColor="#fff" stopOpacity={0.015} /></linearGradient>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={6} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <pattern id="dots" width={44} height={44} patternUnits="userSpaceOnUse"><circle cx={22} cy={22} r={1.3} fill="#fff" opacity={0.09} /></pattern>
        </defs>
        <rect width={W} height={H} fill="url(#dots)" />
        {STARS.map((s, i) => <circle key={i} cx={(s.x - t * 4 * (1 + (i % 3))) % W + (s.x - t * 4 * (1 + (i % 3)) < 0 ? W : 0)} cy={s.y} r={s.r} fill="#fff" opacity={0.18 + 0.25 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.ph))} />)}
        <g opacity={1 - brand} transform={`translate(${CX + camX} ${H / 2}) scale(${camS}) translate(${-CX} ${-H / 2})`}>
          <Floor />
          {[di - 1, di].map(scene)}
        </g>
        {/* scene label: small letter-spaced caps, top centre */}
        <g opacity={headO * (1 - brand)}><Lbl x={CX} y={150} s={24} c={WH}>{L0.head}</Lbl><line x1={CX - 30} y1={175} x2={CX + 30} y2={175} stroke={G2} strokeWidth={2} /></g>
        {/* live counter, top right */}
        <g opacity={(1 - brand) * (1 - endTxt) * p(t, 0.3, 1.0)}>
          <text x={1560} y={110} fontFamily={SANS} fontSize={20} fontWeight={700} fill={G1} letterSpacing={7}>FREE HOURS / WEEK</text>
          <text x={1560} y={190} fontFamily={SANS} fontSize={72} fontWeight={800} fill={WH} filter="url(#glow)">{free}</text>
          <text x={1560} y={232} fontFamily={SANS} fontSize={18} fontWeight={700} fill={G2} letterSpacing={5}>{`HOURS OWED  ${owed}`}</text>
          <rect x={1560} y={250} width={260} height={4} rx={2} fill={G3} /><rect x={1560} y={250} width={260 * clamp(free / 34)} height={4} rx={2} fill={WH} />
        </g>
        {/* closing line: big letter-spaced caps */}
        <g opacity={endTxt * (1 - brand)}>
          {parts.map((ln, j) => <text key={j} x={CX} y={H / 2 - 30 + j * 90} fontFamily={SANS} fontSize={66} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={14} filter="url(#glow)">{ln}</text>)}
        </g>
        {/* end card: promotes the main account */}
        <g opacity={brand}>
          <text x={CX} y={H / 2 - 40} fontFamily={SANS} fontSize={24} fontWeight={700} fill={G1} textAnchor="middle" letterSpacing={10}>MORE ON</text>
          <text x={CX} y={H / 2 + 50} fontFamily={SANS} fontSize={84} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={12} filter="url(#glow)">@THEMHOS</text>
          <line x1={CX - 60} y1={H / 2 + 100} x2={CX + 60} y2={H / 2 + 100} stroke={G2} strokeWidth={2} />
        </g>
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
