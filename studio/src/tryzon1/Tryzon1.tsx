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

/* the figure: round head + rounded bust with arms; poses act out each beat (stand, cheer, point, tired, walk, sit) */
type Pose = 'stand' | 'cheer' | 'point' | 'tired' | 'walk' | 'sit' | 'think';
const Fig: React.FC<{x: number; y: number; s?: number; lit?: boolean; o?: number; pose?: Pose; k?: number; flip?: boolean}> = ({x, y, s = 1, lit = true, o = 1, pose = 'stand', k = 0, flip}) => {
  const c = lit ? WH : G2;
  const sl = pose === 'tired' ? 14 : 0; // slump
  const bob = pose === 'walk' ? Math.abs(Math.sin(k * 9)) * -8 : pose === 'cheer' ? Math.abs(Math.sin(k * 6)) * -10 : 0;
  const arm = (d: string) => <path d={d} fill="none" stroke={c} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />;
  const sw = Math.sin(k * 9) * 16;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      {lit && <circle cx={0} cy={-80} r={130} fill="url(#halo)" />}
      {pose === 'sit' && <path d="M-70,-4 h140 M-60,-4 v-50 M60,-4 v4" stroke={c} strokeWidth={4} fill="none" />}
      {pose === 'cheer' && <>{arm(`M-26,-58 L-58,-112 L-66,-150`)}{arm(`M26,-58 L58,-112 L66,-150`)}</>}
      {pose === 'point' && <>{arm(`M26,-60 L80,-78 L118,-84`)}{arm(`M-26,-56 L-34,-16`)}</>}
      {pose === 'tired' && <>{arm(`M-30,-46 L-40,-6`)}{arm(`M30,-46 L40,-6`)}</>}
      {pose === 'walk' && <>{arm(`M-24,-56 L${-30 - sw},-14`)}{arm(`M24,-56 L${30 + sw},-14`)}<path d={`M-14,-4 L${-14 + sw},18 M14,-4 L${14 - sw},18`} stroke={c} strokeWidth={13} strokeLinecap="round" /></>}
      {pose === 'think' && <>{arm(`M26,-58 L44,-92 L16,-112`)}</>}
      <circle cx={0 + sl * 0.6} cy={-118 + sl} r={24} fill={c} />
      <path d={pose === 'walk' ? 'M-34,-4 v-38 a34,34 0 0 1 68,0 v38 Z' : 'M-38,0 v-40 a38,38 0 0 1 76,0 v40 Z'} fill={c} />
    </g>
  );
};
/* thought bubble with a mini scene inside */
const Bubble: React.FC<{x: number; y: number; w?: number; h?: number; o?: number; children?: React.ReactNode}> = ({x, y, w = 260, h = 170, o = 1, children}) => o <= 0 ? null : (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * o})`}>
    <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} fill={BG} stroke={WH} strokeWidth={3} />
    {[[-w * 0.3, -h * 0.38, 36], [w * 0.1, -h * 0.48, 44], [w * 0.36, -h * 0.25, 32]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={BG} stroke={WH} strokeWidth={3} />)}
    <ellipse cx={0} cy={0} rx={w / 2 - 3} ry={h / 2 - 3} fill={BG} />
    <circle cx={-w * 0.32} cy={h * 0.58} r={10} fill={BG} stroke={WH} strokeWidth={3} /><circle cx={-w * 0.4} cy={h * 0.78} r={6} fill={BG} stroke={WH} strokeWidth={3} />
    {children}
  </g>
);
/* radial glow burst */
const Burst: React.FC<{x: number; y: number; e: number; r?: number}> = ({x, y, e, r = 160}) => e <= 0 || e >= 1 ? null : (
  <g opacity={Math.sin(e * Math.PI)}>
    <circle cx={x} cy={y} r={r * (0.6 + e)} fill="url(#halo)" />
    {range(14).map((i) => { const a = (i / 14) * Math.PI * 2; const r0 = r * (0.4 + e * 0.6), r1 = r0 + 30; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={WH} strokeWidth={3} strokeLinecap="round" />; })}
  </g>
);
/* coins raining from above */
const Rain: React.FC<{x: number; w: number; k: number; n?: number; y0?: number; y1?: number; o?: number}> = ({x, w, k, n = 10, y0 = 60, y1 = GY - 40, o = 1}) => (
  <g opacity={o}>{range(n).map((i) => { const q = (k * (0.6 + hash(i) * 0.5) + hash(i + 5)) % 1; return <Coin key={i} x={x - w / 2 + hash(i + 9) * w} y={lerp(y0, y1, q)} r={12 + hash(i + 2) * 8} o={Math.sin(q * Math.PI)} />; })}</g>
);
/* a tag that pops in */
const Pop: React.FC<{x: number; y: number; text: string; k: number; at: number; dark?: boolean; s?: number}> = ({x, y, text, k, at, dark, s = 20}) => { const e = p(k, at, at + 0.35, back); return e <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${e}) translate(${-x} ${-y})`}><Pill x={x} y={y} text={text} s={s} dark={dark} /></g>; };
/* little icons for bubbles */
const IcoCar: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 0.4}) => <g transform={`translate(${x} ${y - GY * s}) scale(${s})`}><Car x={0} /></g>;
const Bed: React.FC<{x: number; s?: number}> = ({x, s = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} fill="none" stroke={WH} strokeWidth={4} strokeLinejoin="round">
    <path d="M-170,0 v-150 M-170,-60 h340 v60 M-150,-60 v-30 h300 v30" fill={BG} /><rect x={-150} y={-110} width={80} height={36} rx={14} fill={BG} />
  </g>
);

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const L = CX - 380, R = CX + 380;
const D: Record<string, React.FC<DP>> = {
  /* same salary: two figures, payslips drop on both at once, coins rain on both, then each dreams of something different */
  twin: ({k, d}) => { const e = p(k, 0.15, 0.8, back); const b = p(k, d * 0.55, d * 0.8, back); return (
    <g><Spot x={L} /><Spot x={R} />
      <Rain x={L} w={260} k={k} n={7} y0={140} y1={GY - 260} o={p(k, 0.3, 1)} /><Rain x={R} w={260} k={k + 0.4} n={7} y0={140} y1={GY - 260} o={p(k, 0.3, 1)} />
      <Fig x={L} y={GY} pose={k > 0.8 ? 'cheer' : 'stand'} k={k} /><Fig x={R} y={GY} pose={k > 0.8 ? 'cheer' : 'stand'} k={k + 1} flip />
      <Pill x={L} y={GY - 250} text="$4,000 / MONTH" o={clamp(e * 2)} s={20} /><Pill x={R} y={GY - 250} text="$4,000 / MONTH" o={clamp(e * 2)} s={20} />
      <text x={CX} y={GY - 110} fontFamily={SANS} fontSize={80} fontWeight={800} fill={WH} textAnchor="middle" opacity={p(k, 0.6, 1)}>=</text>
      <Bubble x={L + 160} y={GY - 420} o={b} w={220} h={140}><IcoCar x={0} y={30} s={0.5} /></Bubble>
      <Bubble x={R - 160} y={GY - 420} o={b} w={220} h={140}><Clock x={0} y={0} r={40} t={k * 3} /></Bubble>
    </g>); },
  /* ten years later: the year markers race along the ground, the paths split; one slumps, one cheers in the light */
  fork: ({k, d}) => { const u = p(k, 0.1, d * 0.75, inOut); const yr = 2025 + Math.round(10 * u); return (
    <g>
      {range(11).map((i) => <g key={i} opacity={0.6}><line x1={CX - 500 + i * 100 - u * 300} y1={GY + 10} x2={CX - 500 + i * 100 - u * 300} y2={GY + 24} stroke={G2} strokeWidth={2} /></g>)}
      <Pill x={CX} y={GY + 70} text={`YEAR ${yr}`} s={18} dark />
      <path d={`M${CX},${GY} L${CX - 600},${GY + 60 * u}`} stroke={WH} strokeOpacity={0.5} strokeWidth={2} /><path d={`M${CX},${GY} L${CX + 600},${GY - 160 * u}`} stroke={WH} strokeWidth={3} />
      <Spot x={R} o={u} /><Burst x={R} y={GY - 230} e={p(k, d * 0.7, d * 1.0, lin)} />
      {range(Math.floor(u * 6)).map((i) => <Receipt key={i} x={L - 90 + i * 36} y={GY - 280 + (i % 2) * 30} s={0.4} rot={(hash(i) - 0.5) * 30} amt="" />)}
      <Fig x={lerp(CX - 120, L, u)} y={GY + 40 * u} lit={false} pose={u > 0.6 ? 'tired' : 'walk'} k={k} /><Fig x={lerp(CX + 120, R, u)} y={GY - 105 * u} pose={u > 0.7 ? 'cheer' : 'walk'} k={k} />
      <Lbl x={L} y={GY + 130} o={u}>EXHAUSTED</Lbl><Lbl x={R} y={GY - 40} o={u} c={WH}>FREE</Lbl>
    </g>); },
  /* every pay rise: the figure cheers, a car slides in with speed lines, the house balloons, tags pop */
  carflat: ({k, d}) => { const c = p(k, 0.5, d * 0.55, inOut), h = p(k, d * 0.45, d * 0.95, inOut); return (
    <g><Spot x={CX - 120} w={460} /><Burst x={CX - 80} y={GY - 200} e={p(k, 0.05, 0.8, lin)} />
      <House x={CX + 360} w={lerp(160, 440, h)} lit={h > 0.5} />
      {c < 1 && range(5).map((i) => <line key={i} x1={lerp(-300, CX - 340, c) - 220 - i * 20} y1={GY - 40 - i * 16} x2={lerp(-300, CX - 340, c) - 140 - i * 20} y2={GY - 40 - i * 16} stroke={WH} strokeWidth={3} opacity={0.6} />)}
      <Car x={lerp(-300, CX - 400, c)} />
      <Fig x={CX - 80} y={GY} pose="cheer" k={k} />
      <Pop x={CX - 80} y={GY - 300} text="+ PAY RISE" k={k} at={0.1} />
      <Pop x={CX - 400} y={GY - 200} text="NEW CAR" k={k} at={d * 0.55} dark /><Pop x={CX + 360} y={GY - 420} text="BIGGER FLAT" k={k} at={d * 0.8} dark />
    </g>); },
  /* a newer phone: it rises glowing, notifications stack, then a monthly bill clips on */
  phone: ({k, d}) => { const e = p(k, 0.1, d * 0.4, back), b = p(k, d * 0.55, d * 0.85, back); return (
    <g><Spot x={CX + 40} /><Fig x={CX - 260} y={GY} pose="point" k={k} />
      <Burst x={CX + 60} y={GY - 300} e={p(k, 0.2, 1.0, lin)} r={200} />
      <Phone x={CX + 60} y={GY - 300 + 60 * (1 - e)} s={1.5} o={clamp(e * 2)} />
      {range(3).map((i) => { const q = p(k, d * (0.3 + i * 0.12), d * (0.4 + i * 0.12), back); return <g key={i} opacity={q} transform={`translate(${CX + 60} ${GY - 400 + i * 70}) scale(${q})`}><rect x={-60} y={-22} width={120} height={44} rx={10} fill={WH} /><circle cx={-38} cy={0} r={10} fill={BG} /><rect x={-20} y={-6} width={60} height={12} rx={6} fill={G2} /></g>; })}
      <Receipt x={CX + 330} y={GY - 200} s={b * 1.2} o={clamp(b * 2)} amt="$60 / MO" rot={8} />
      {b > 0 && <path d={`M${CX + 130},${GY - 260} Q${CX + 230},${GY - 330} ${CX + 290},${GY - 260}`} fill="none" stroke={WH} strokeWidth={3} strokeDasharray="8 8" opacity={b} />}
    </g>); },
  /* every thing has a bill: receipts rain down and chain to the figure, who sinks; the monthly total climbs */
  bills: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.8, lin) * 7.99); const amts = ['$420', '$1,450', '$60', '$95', '$38', '$210', '$15', '$120']; const tot = [0, 420, 1870, 1930, 2025, 2063, 2273, 2288, 2408][n]; return (
    <g><Spot x={CX - 360} /><Fig x={CX - 360} y={GY} pose={n > 4 ? 'tired' : 'stand'} k={k} />
      {range(n).map((i) => { const x = CX - 60 + (i % 4) * 160, y = GY - 470 + Math.floor(i / 4) * 230; const dr = p(k, i * (d * 0.8 / 8), i * (d * 0.8 / 8) + 0.3, back); return <g key={i}><line x1={CX - 330} y1={GY - 110} x2={x} y2={y + 70} stroke={G3} strokeWidth={2} strokeDasharray="6 8" /><Receipt x={x} y={y - 60 * (1 - dr)} s={0.9} rot={(hash(i) - 0.5) * 14} amt={amts[i] + ' / MO'} o={dr} /></g>; })}
      <Lbl x={CX - 360} y={GY - 330} s={18} c={G1}>MONTHLY BILLS</Lbl>
      <text x={CX - 360} y={GY - 260} fontFamily={SANS} fontSize={56} fontWeight={800} fill={WH} textAnchor="middle">{'$' + tot.toLocaleString('en-US')}</text>
    </g>); },
  /* the more they earn, the more hours they owe: the figure runs inside a wheel that keeps speeding up */
  wheel: ({k}) => { const a = k * (1.2 + k * 0.6); return (
    <g><Spot x={CX - 120} w={380} />
      <g transform={`translate(${CX - 120} ${GY - 290})`}>
        <circle r={280} fill="none" stroke={WH} strokeWidth={5} /><circle r={254} fill="none" stroke={WH} strokeWidth={2.5} />
        {range(48).map((i) => { const q = a + (i / 48) * Math.PI * 2; return <line key={i} x1={Math.cos(q) * 254} y1={Math.sin(q) * 254} x2={Math.cos(q) * 280} y2={Math.sin(q) * 280} stroke={G1} strokeWidth={2} />; })}
        {range(8).map((i) => { const q = a + (i / 8) * Math.PI * 2; return <line key={i} x1={0} y1={0} x2={Math.cos(q) * 254} y2={Math.sin(q) * 254} stroke={G2} strokeWidth={2} />; })}
        <Clock x={0} y={0} r={54} t={k * 6} />
      </g>
      <path d={`M${CX - 330},${GY} L${CX - 120},${GY - 290} L${CX + 90},${GY}`} fill="none" stroke={WH} strokeWidth={4} />
      {range(4).map((i) => <line key={i} x1={CX - 260 - i * 30} y1={GY - 60 - i * 26} x2={CX - 200 - i * 30} y2={GY - 60 - i * 26} stroke={WH} strokeWidth={3} opacity={0.5 + 0.5 * Math.sin(k * 12 + i)} />)}
      <Fig x={CX - 120} y={GY - 36} s={0.9} pose="walk" k={k * (1.4 + k * 0.4)} />
      {range(3).map((i) => { const q = (k * 1.5 + i / 3) % 1; return <path key={i} d={`M${CX - 60 + i * 20},${GY - 190 + q * 40} q6,10 0,14 q-6,-4 0,-14 Z`} fill={WH} opacity={1 - q} />; })}
      <Lbl x={CX + 480} y={GY - 380} c={G1}>HOURS OWED</Lbl>
      <text x={CX + 480} y={GY - 280} fontFamily={SANS} fontSize={96} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">{Math.round(20 + k * 4)}</text>
      <Lbl x={CX + 480} y={GY - 230} s={16} c={G2}>PER WEEK</Lbl>
      <Pop x={CX + 480} y={GY - 160} text="MORE INCOME" k={k} at={0.6} dark /><Pop x={CX + 480} y={GY - 100} text="MORE BILLS" k={k} at={1.4} dark />
    </g>); },
  /* buy back time: the figure points, the hourglass flips and its sand flows back up; little clocks fly to the figure */
  hourglass: ({k, d}) => { const fl = p(k, 0.2, 0.9, inOut); const u = p(k, 0.9, d * 0.95, lin); return (
    <g><Spot x={CX + 160} w={320} /><Fig x={CX - 300} y={GY} pose="point" k={k} />
      <g transform={`translate(${CX + 160} ${GY - 300}) rotate(${180 * fl})`}>
        <circle r={260} fill="url(#halo)" opacity={0.5} />
        <path d="M-130,-240 h260 M-130,240 h260" stroke={WH} strokeWidth={8} strokeLinecap="round" />
        <path d="M-110,-240 C-110,-80 -16,-40 -16,0 C-16,40 -110,80 -110,240 M110,-240 C110,-80 16,-40 16,0 C16,40 110,80 110,240" fill="none" stroke={WH} strokeWidth={4} />
        <path d={`M-100,230 L100,230 L${30 + 70 * u},${230 - 140 * u} L${-30 - 70 * u},${230 - 140 * u} Z`} fill={WH} opacity={0.9 * (1 - u * 0.9)} />
        <path d={`M-100,-230 L100,-230 L${30 + 70 * u},${-230 + 140 * u} L${-30 - 70 * u},${-230 + 140 * u} Z`} fill={WH} opacity={0.9 * u} />
        {range(6).map((i) => { const q = (k * 1.6 + i / 6) % 1; return <circle key={i} cx={0} cy={-60 + q * 120} r={3} fill={WH} opacity={fl} />; })}
      </g>
      {range(4).map((i) => { const q = clamp((k - 1.2 - i * 0.5) / 1.0); return q > 0 && q < 1 ? <Clock key={i} x={lerp(CX + 160, CX - 300, ease(q))} y={lerp(GY - 300, GY - 260, q) - Math.sin(q * Math.PI) * 140} r={22} t={k * 4} o={Math.sin(q * Math.PI)} /> : null; })}
      <Pop x={CX + 160} y={GY - 600} text="BUY BACK TIME" k={k} at={0.5} />
    </g>); },
  /* pay for help: the hated jobs fly from the figure to a helper box; the figure relaxes, a clock glows */
  helper: ({k, d}) => { const jobs = ['CLEANING', 'ADMIN', 'ERRANDS', 'LAUNDRY']; const done = p(k, d * 0.85, d, inOut); return (
    <g><Spot x={CX - 300} /><Fig x={CX - 300} y={GY} pose={done > 0.2 ? 'cheer' : 'tired'} k={k} />
      <rect x={CX + 220} y={GY - 280} width={300} height={280} rx={22} fill={BG} stroke={WH} strokeWidth={4} transform={`rotate(${Math.sin(k * 20) * 1.2} ${CX + 370} ${GY})`} />
      <Lbl x={CX + 370} y={GY - 130} c={WH} s={28}>HELP</Lbl>
      {jobs.map((j, i) => { const e = p(k, 0.1 + i * d * 0.18, 0.7 + i * d * 0.18, inOut); return <g key={j} opacity={1 - clamp((e - 0.9) * 10)}><Pill x={lerp(CX - 300, CX + 370, e)} y={GY - 420 + i * 60 - Math.sin(e * Math.PI) * 120 + e * 260} text={j} s={20} dark /></g>; })}
      <Clock x={CX - 300} y={GY - 320} r={50} t={k * 3} glow o={p(k, d * 0.5, d * 0.9)} />
    </g>); },
  /* automate the bills: bills ride a conveyor through turning gears and come out PAID with a tick */
  gears: ({k}) => (
    <g><Spot x={CX} w={360} />
      {[[-110, 0, 120, 1], [100, -130, 85, -1.4], [-260, -150, 60, -2]].map(([x, y, r, sp], gi) => <g key={gi} transform={`translate(${CX + x} ${GY - 360 + y}) rotate(${k * 60 * sp})`}>
        <circle r={r} fill={BG} stroke={WH} strokeWidth={4} /><circle r={r * 0.3} fill="none" stroke={WH} strokeWidth={3} />
        {range(10).map((i) => <rect key={i} x={-12} y={-r - 22} width={24} height={26} rx={4} fill={BG} stroke={WH} strokeWidth={3} transform={`rotate(${i * 36})`} />)}
      </g>)}
      <rect x={CX - 700} y={GY - 40} width={1400} height={22} rx={11} fill="none" stroke={WH} strokeWidth={3} />
      {range(14).map((i) => <circle key={i} cx={CX - 690 + ((i * 100 + k * 120) % 1400)} cy={GY - 29} r={5} fill={G2} />)}
      {range(5).map((i) => { const q = (k * 0.4 + i / 5) % 1; const x = CX - 700 + q * 1400; const ok = x > CX; return <g key={i} opacity={Math.sin(q * Math.PI)}><Receipt x={x} y={GY - 140} s={0.7} amt={ok ? 'PAID' : 'DUE'} />{ok && <path d={`M${x - 18},${GY - 210} l12,12 l24,-26`} fill="none" stroke={WH} strokeWidth={5} />}</g>; })}
      <Pop x={CX + 420} y={GY - 520} text="AUTOPAY ON" k={k} at={0.4} />
    </g>),
  /* earns while they sleep: night sky, the figure asleep in bed, a small machine dropping coins onto a growing stack */
  machine: ({k}) => (
    <g>
      <path d={`M${CX - 520},${GY - 620} a56,56 0 1 0 66,66 a44,44 0 1 1 -66,-66 Z`} fill={WH} />
      {range(16).map((i) => <circle key={i} cx={CX - 760 + hash(i) * 1500} cy={GY - 700 + hash(i + 4) * 260} r={1.5 + hash(i + 8) * 2} fill={WH} opacity={0.3 + 0.7 * (0.5 + 0.5 * Math.sin(k * 3 + i))} />)}
      <Bed x={CX - 420} />
      <g transform={`translate(${CX - 470} ${GY - 92}) rotate(-90)`}><circle cx={0} cy={0} r={22} fill={WH} /></g>
      <path d={`M${CX - 440},${GY - 70} h150 q20,0 20,-20 v-10 h-170 Z`} fill={WH} />
      {range(3).map((i) => { const q = (k * 0.7 + i / 3) % 1; return <text key={i} x={CX - 460 + q * 60} y={GY - 140 - q * 120} fontFamily={SANS} fontSize={20 + q * 20} fontWeight={800} fill={WH} opacity={1 - q}>z</text>; })}
      <Spot x={CX + 160} w={340} />
      <rect x={CX + 20} y={GY - 380} width={300} height={280} rx={22} fill={BG} stroke={WH} strokeWidth={4} />
      <rect x={CX + 60} y={GY - 340} width={220} height={90} rx={10} fill={WH} opacity={0.15 + 0.1 * Math.sin(k * 6)} />
      {range(3).map((i) => <circle key={i} cx={CX + 100 + i * 70} cy={GY - 190} r={16} fill={(Math.floor(k * 3) % 3) === i ? WH : 'none'} stroke={WH} strokeWidth={3} />)}
      <path d={`M${CX + 130},${GY - 100} h80 v26 h-80 Z`} fill={BG} stroke={WH} strokeWidth={3} />
      {range(5).map((i) => { const q = (k * 1.1 + i / 5) % 1; return <Coin key={i} x={CX + 170 + q * 220} y={GY - 70 - Math.sin(q * Math.PI) * 90 + q * 40} r={16} o={1 - q * 0.6} />; })}
      <Stack x={CX + 450} n={Math.min(14, 2 + Math.floor(k * 2))} />
      <Pop x={CX + 170} y={GY - 450} text="WHILE YOU SLEEP" k={k} at={0.5} />
    </g>),
  /* at first it looks like they have less: sparkle, car and house on the left; one small clock on the right */
  compare: ({k}) => (
    <g><Spot x={L} w={360} /><Car x={L - 170} s={0.75} /><House x={L + 190} w={240} lit /><Fig x={L} y={GY} pose="cheer" k={k} />
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2 + k; const q = (k * 1.3 + i / 8) % 1; return <path key={i} d={`M${L + Math.cos(a) * 240},${GY - 220 + Math.sin(a) * 150} m0,-12 l3,9 l9,3 l-9,3 l-3,9 l-3,-9 l-9,-3 l9,-3 Z`} fill={WH} opacity={Math.sin(q * Math.PI)} />; })}
      <Fig x={R} y={GY} s={0.9} lit={false} k={k} /><Clock x={R + 150} y={GY - 120} r={44} t={k * 3} />
      <Pop x={L} y={GY - 400} text="LOOKS RICH" k={k} at={0.2} /><Pop x={R} y={GY - 400} text="LOOKS ORDINARY" k={k} at={0.7} dark />
    </g>),
  /* free hours become skills, ideas and decisions: a sapling grows three glowing nodes with icons */
  tree: ({k, d}) => { const u = p(k, 0.1, d * 0.7, inOut); const nodes = [['SKILLS', -240, -420], ['IDEAS', 0, -540], ['DECISIONS', 240, -420]] as const; return (
    <g><Spot x={CX + 120} w={420} /><Fig x={CX - 420} y={GY} pose="point" k={k} />
      {range(5).map((i) => { const q = clamp((k - i * 0.35) / 1.0); return q > 0 && q < 1 ? <Clock key={i} x={lerp(CX - 380, CX + 120, q)} y={GY - 120 - Math.sin(q * Math.PI) * 120} r={16} t={k * 4} o={Math.sin(q * Math.PI)} /> : null; })}
      <path d={`M${CX + 120},${GY} V${GY - 300 * u}`} stroke={WH} strokeWidth={7} />
      {nodes.map(([n, dx, dy], i) => { const e = p(k, d * (0.3 + i * 0.15), d * (0.55 + i * 0.15), back); const x = CX + 120 + dx, y = GY + dy; return <g key={n}>
        <path d={`M${CX + 120},${GY - 260} Q${CX + 120 + dx * 0.4},${GY + dy * 0.6} ${x},${y + 50}`} fill="none" stroke={WH} strokeWidth={3} opacity={e} />
        <circle cx={x} cy={y} r={110} fill="url(#halo)" opacity={e} /><circle cx={x} cy={y} r={50 * e} fill={BG} stroke={WH} strokeWidth={4} />
        {e > 0.5 && i === 0 && <path d={`M${x - 24},${y - 14} h20 q4,0 4,4 v26 q-4,-4 -8,-4 h-16 Z M${x + 24},${y - 14} h-20 q-4,0 -4,4 v26 q4,-4 8,-4 h16 Z`} fill="none" stroke={WH} strokeWidth={3} />}
        {e > 0.5 && i === 1 && <path d={`M${x},${y - 26} a18,18 0 0 1 10,33 v8 h-20 v-8 a18,18 0 0 1 10,-33 Z M${x - 8},${y + 22} h16`} fill="none" stroke={WH} strokeWidth={3} />}
        {e > 0.5 && i === 2 && <path d={`M${x - 18},${y} l12,12 l24,-26`} fill="none" stroke={WH} strokeWidth={5} />}
        <Lbl x={x} y={y + 85} o={e} c={WH}>{n}</Lbl></g>; })}
    </g>); },
  /* compound: a mountain path climbed with footsteps, slow at first then steep, a flag at the top */
  curve: ({k, d}) => { const u = p(k, 0.05, d * 0.95, lin); const f = (x: number) => GY - 20 - 430 * (Math.pow(2.7, 3.2 * x) - 1) / (Math.pow(2.7, 3.2) - 1); const X = (x: number) => CX - 640 + x * 1220; const pts = range(81).filter((i) => i / 80 <= u).map((i) => `${X(i / 80)},${f(i / 80)}`).join(' '); const all = range(81).map((i) => `${X(i / 80)},${f(i / 80)}`).join(' '); return (
    <g>
      <polyline points={all} fill="none" stroke={G3} strokeWidth={3} strokeDasharray="8 10" />
      <polyline points={pts} fill="none" stroke={WH} strokeWidth={6} strokeLinejoin="round" filter="url(#glow)" />
      {range(24).filter((i) => i / 24 < u).map((i) => <ellipse key={i} cx={X(i / 24) + (i % 2 ? 8 : -8)} cy={f(i / 24) + 14} rx={7} ry={4} fill={G1} />)}
      <path d={`M${X(1)},${f(1)} v-90 l60,22 l-60,22`} fill={u > 0.95 ? WH : 'none'} stroke={WH} strokeWidth={3} />
      <Fig x={X(u)} y={f(u) - 4} s={0.6} pose={u > 0.95 ? 'cheer' : 'walk'} k={k} />
      <Pop x={X(0.15)} y={f(0.15) - 120} text="SLOWLY" k={k} at={0.3} dark /><Pop x={X(0.85)} y={f(0.85) - 140} text="ALL AT ONCE" k={k} at={d * 0.75} />
    </g>); },
  /* money is stored time: a big coin spins and becomes a clock in a burst of light */
  coinclock: ({k, d}) => { const u = p(k, d * 0.25, d * 0.65, inOut); const sx = Math.abs(Math.cos(u * Math.PI)); return (
    <g><Spot x={CX} w={360} /><Burst x={CX} y={GY - 330} e={p(k, d * 0.45, d * 0.95, lin)} r={240} />
      <g transform={`translate(${CX} ${GY - 330}) scale(${Math.max(0.04, sx)} 1) translate(${-CX} ${-(GY - 330)})`}>
        {u < 0.5 ? <Coin x={CX} y={GY - 330} r={180} /> : <Clock x={CX} y={GY - 330} r={180} t={k * 2} glow />}
      </g>
      {range(6).map((i) => { const a = k * 1.2 + (i / 6) * Math.PI * 2; return <Coin key={i} x={CX + Math.cos(a) * 330} y={GY - 330 + Math.sin(a) * 200} r={18} o={1 - u} />; })}
      <Fig x={CX - 520} y={GY} pose="think" k={k} /><Pop x={CX + 460} y={GY - 520} text="STORED TIME" k={k} at={d * 0.6} />
    </g>); },
  /* spend it on things and it's gone: coins pour into a bag and dissolve; GONE stamps on */
  vanish: ({k, d}) => { const g = p(k, d * 0.6, d * 0.8, back); return (
    <g><Spot x={CX - 200} />
      <g transform={`translate(${CX - 200} ${GY})`}><path d="M-120,-250 h240 l26,250 h-292 Z" fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" /><path d="M-54,-250 v-44 a54,54 0 0 1 108,0 v44" fill="none" stroke={WH} strokeWidth={4} /></g>
      {range(8).map((i) => { const q = clamp((k - i * 0.18) / 0.6); return q < 1 ? <Coin key={i} x={CX - 200 + (hash(i) - 0.5) * 120} y={lerp(GY - 680, GY - 180, ease(q))} r={22} /> : null; })}
      {range(20).map((i) => { const q = clamp((k - d * 0.5) / 1.2); return <circle key={i} cx={CX - 200 + (hash(i) - 0.5) * 300 * q} cy={GY - 200 - hash(i + 3) * 300 * q} r={3} fill={WH} opacity={(1 - q) * (q > 0 ? 1 : 0)} />; })}
      <g opacity={clamp(g * 2)} transform={`translate(${CX + 300} ${GY - 320}) scale(${0.8 + 0.2 * g}) rotate(${-6 * g})`}><rect x={-170} y={-80} width={340} height={160} rx={10} fill={BG} stroke={WH} strokeWidth={4} /><text x={0} y={26} fontFamily={SANS} fontSize={76} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={12}>GONE</text></g>
    </g>); },
  /* spend it on time and it comes back bigger: clocks stack into rising columns, coins rain, the figure cheers */
  grow: ({k, d}) => { const n = 1 + Math.floor(p(k, 0.05, d * 0.8, lin) * 5); return (
    <g><Spot x={CX - 60} w={620} /><Rain x={CX - 80} w={900} k={k} n={12} o={p(k, d * 0.4, d * 0.8)} />
      {range(n).map((i) => { const h = 80 + i * i * 24; const x = CX - 460 + i * 170; const e = p(k, i * (d * 0.8 / 5), i * (d * 0.8 / 5) + 0.4, back); return <g key={i}><rect x={x - 44} y={GY - h * e} width={88} height={h * e} rx={10} fill={i === n - 1 ? WH : BG} stroke={WH} strokeWidth={3} /><Clock x={x} y={GY - h * e - 58} r={38} t={k * 3 + i} glow={i === n - 1} o={e} /></g>; })}
      <Fig x={CX + 560} y={GY} pose="cheer" k={k} />
      <Pop x={CX + 560} y={GY - 320} text="COMES BACK BIGGER" k={k} at={d * 0.5} />
    </g>); },
  /* the ending: the wheel figure small and grey on the left; the free figure cheering on a high ledge in the light */
  final: ({k}) => { const e = p(k, 0.2, 2.5, inOut); return (
    <g>
      <g opacity={0.5}><circle cx={CX - 680} cy={GY - 150} r={150} fill="none" stroke={G2} strokeWidth={3} />{range(8).map((i) => { const q = k * 2 + (i / 8) * Math.PI * 2; return <line key={i} x1={CX - 680} y1={GY - 150} x2={CX - 680 + Math.cos(q) * 150} y2={GY - 150 + Math.sin(q) * 150} stroke={G3} strokeWidth={2} />; })}<Fig x={CX - 680} y={GY} s={0.6} lit={false} pose="walk" k={k} /></g>
      <Spot x={CX + 540} o={e} /><rect x={CX + 420} y={GY - 260 * e} width={240} height={260 * e} rx={8} fill={BG} stroke={WH} strokeWidth={3} /><Fig x={CX + 540} y={GY - 260 * e} s={0.9} pose={e > 0.8 ? 'cheer' : 'stand'} k={k} />
      <Clock x={CX + 540} y={GY - 260 * e - 230} r={38} t={k * 2} glow o={e} />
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
    const push = 1.04 + 0.06 * clamp(kj / Math.max(1, dj.d));
    return <g key={j} opacity={o * (1 - endTxt * 0.55)} transform={`translate(${x} 0) translate(${CX} ${GY}) scale(${push}) translate(${-CX} ${-GY})`}><g filter="url(#glow)"><Dj k={kj} d={dj.d} /></g></g>;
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
        <g opacity={(1 - brand) * (1 - endTxt) * p(t, 0.3, 1.0) * (li === lines.length - 1 ? 1 - p(t, L0.s, L0.s + 0.5) : 1)}>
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
