import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * CUSTOMERS NEVER ASK FOR YOUR DIPLOMA: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos: white line art on black, faint dot grid, vignette, soft spotlight cones, objects on one
 * ground line, small letter-spaced caps headline, rounded pill tags, one slide transition, a big letter-spaced closing line,
 * MORE ON @THEMHOS end card. The glowing figure appears in a few scenes.
 * New props: a spreadsheet card, a framed certificate, a name plate that grows letters, a locked SELL button, three tick cards
 * (problem, fix, price), a study planner, a sheet of written steps, a stack of books, a USE IT tool card, a box with one small
 * problem, dollar coins.
 * Story: nobody buying a budget spreadsheet asks about a finance degree; they ask if it fixes their problem. People think they
 * need letters after their name; buyers look at problem, fix, price. Someone sorted their money into a spreadsheet; a student's
 * planner; steps written for the next beginner. A certificate on its own helps no one; people pay for what they can use. The first
 * online dollar: one small problem solved for one person.
 */
const TLD = TL as any;
export const TRYZON8_SECONDS: number = TLD.duration;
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
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
type DP = {k: number; d: number; ev: number[]};
const E = (ev: number[], i: number, dflt: number) => (ev && ev[i] !== undefined ? ev[i] : dflt);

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
/* a tag that pops in (and can leave) */
const Pop: React.FC<{x: number; y: number; text: string; k: number; at: number; out?: number; dark?: boolean; s?: number}> = ({x, y, text, k, at, out = 1e9, dark, s = 20}) => {
  const e = p(k, at, at + 0.35, back) * (1 - p(k, out, out + 0.3));
  return e <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${e}) translate(${-x} ${-y})`}><Pill x={x} y={y} text={text} s={s} dark={dark} /></g>;
};
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 26, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={3} /><text x={x} y={y + r * 0.36} fontFamily={SANS} fontSize={r} fontWeight={800} fill={WH} textAnchor="middle">£</text></g>
);
const Floor: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}><line x1={-200} y1={GY} x2={W + 200} y2={GY} stroke={WH} strokeOpacity={0.55} strokeWidth={2} />{range(30).map((i) => <circle key={i} cx={i * 70} cy={GY + 26} r={1.6} fill={G2} />)}</g>
);
const Spot: React.FC<{x: number; o?: number; w?: number}> = ({x, o = 1, w = 260}) => (
  <polygon points={`${x - 50},-20 ${x + 50},-20 ${x + w},${GY} ${x - w},${GY}`} fill="url(#cone)" opacity={o} />
);
const Burst: React.FC<{x: number; y: number; e: number; r?: number}> = ({x, y, e, r = 160}) => e <= 0 || e >= 1 ? null : (
  <g opacity={Math.sin(e * Math.PI)}>
    <circle cx={x} cy={y} r={r * (0.6 + e)} fill="url(#halo)" />
    {range(14).map((i) => { const a = (i / 14) * Math.PI * 2; const r0 = r * (0.4 + e * 0.6), r1 = r0 + 30; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={WH} strokeWidth={3} strokeLinecap="round" />; })}
  </g>
);
/* coins raining into a spot */
const Rain: React.FC<{x: number; w: number; k: number; n?: number; y0?: number; y1?: number; o?: number}> = ({x, w, k, n = 10, y0 = 60, y1 = GY - 40, o = 1}) => (
  <g opacity={o}>{range(n).map((i) => { const q = (k * (0.6 + hash(i) * 0.5) + hash(i + 5)) % 1; return <Coin key={i} x={x - w / 2 + hash(i + 9) * w} y={lerp(y0, y1, q * q)} r={12 + hash(i + 2) * 8} o={Math.sin(q * Math.PI)} />; })}</g>
);
/* a tick that draws itself */
const Tick: React.FC<{x: number; y: number; e: number; s?: number}> = ({x, y, e, s = 1}) => e <= 0 ? null : (
  <path d={`M${x - 18 * s},${y} l${12 * s},${13 * s} l${26 * s},${-30 * s}`} fill="none" stroke={WH} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70 * s} strokeDashoffset={70 * s * (1 - e)} />
);
/* number badge */
const Badge: React.FC<{x: number; y: number; n: number | string; e?: number; hot?: boolean; ring?: number}> = ({x, y, n, e = 1, hot, ring = 0}) => e <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    {ring > 0 && ring < 1 && <circle r={26 + ring * 40} fill="none" stroke={WH} strokeWidth={3} opacity={1 - ring} />}
    <circle r={26} fill={hot ? WH : BG} stroke={WH} strokeWidth={3} />
    <text y={10} fontFamily={SANS} fontSize={28} fontWeight={800} fill={hot ? BG : WH} textAnchor="middle">{n}</text>
  </g>
);

/* ------------------------------------------------------------------ objects (stand on GY unless given y; white line art) */
const SW = 4;
/* a spreadsheet card on a stand: grid, a header row, a little total */
const Sheet: React.FC<{x: number; y?: number; s?: number; o?: number; fill?: number; glow?: number}> = ({x, y = GY, s = 1, o = 1, fill = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={SW}>
    {glow > 0 && <circle cx={0} cy={-200} r={240} fill="url(#halo)" stroke="none" opacity={glow} />}
    <path d="M-20,0 L-34,-60 M20,0 L34,-60 M-60,0 h120" strokeLinecap="round" />
    <rect x={-170} y={-330} width={340} height={270} rx={14} fill={BG} />
    <rect x={-170} y={-330} width={340} height={46} rx={14} fill={WH} stroke="none" opacity={0.9} />
    {range(4).map((r) => <line key={r} x1={-170} y1={-284 + (r + 1) * 45} x2={170} y2={-284 + (r + 1) * 45} strokeWidth={2} opacity={0.6} />)}
    {range(2).map((c2) => <line key={c2} x1={-170 + (c2 + 1) * 113} y1={-284} x2={-170 + (c2 + 1) * 113} y2={-60} strokeWidth={2} opacity={0.6} />)}
    {range(5).map((r) => <rect key={r} x={66} y={-278 + r * 45} width={90 * clamp(fill * 5 - r)} height={30} rx={6} fill={WH} stroke="none" opacity={0.5} />)}
  </g>
);
/* a framed certificate with a ribbon seal (y = bottom of the frame) */
const Cert: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number}> = ({x, y, s = 1, o = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={SW}>
    <rect x={-150} y={-210} width={300} height={210} rx={6} fill={BG} />
    <rect x={-132} y={-192} width={264} height={174} rx={4} strokeWidth={2} opacity={0.6} />
    <text x={0} y={-140} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={5}>CERTIFICATE</text>
    {[-104, -82].map((yy, i) => <line key={i} x1={-90 + i * 20} y1={yy} x2={90 - i * 20} y2={yy} strokeWidth={3} opacity={0.6} />)}
    <circle cx={88} cy={-44} r={22} fill={BG} /><path d="M78,-26 l-8,30 l14,-8 l10,10 l2,-30" strokeWidth={3} strokeLinejoin="round" />
  </g>
);
/* a name plate: YOUR NAME and the letters that pile on after it */
const Plate: React.FC<{x: number; y: number; n: number; o?: number}> = ({x, y, n, o = 1}) => {
  const L = ['BSc', 'MBA', 'PhD', 'CPA'];
  const k = clamp(n);
  const w = 340 + 4 * 112 * k;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-60} width={w} height={120} rx={18} fill={BG} stroke={WH} strokeWidth={SW} />
      <text x={-w / 2 + 40} y={14} fontFamily={SANS} fontSize={40} fontWeight={800} fill={WH} letterSpacing={6}>YOUR NAME</text>
      {L.map((l, i) => { const q = clamp(n * 4 - i); return q <= 0 ? null : <text key={i} x={-w / 2 + 380 + i * 112} y={14 - (1 - q) * 40} opacity={q} fontFamily={SANS} fontSize={34} fontWeight={700} fill={G1}>{l}</text>; })}
    </g>
  );
};
/* a SELL button, with a padlock that can close over it */
const SellBtn: React.FC<{x: number; y: number; lock: number; o?: number; lit?: number}> = ({x, y, lock, o = 1, lit = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {lit > 0 && <circle r={160} fill="url(#halo)" opacity={lit} />}
    <rect x={-130} y={-44} width={260} height={88} rx={44} fill={lit > 0.5 ? WH : BG} stroke={WH} strokeWidth={SW} />
    <text y={13} fontFamily={SANS} fontSize={34} fontWeight={800} fill={lit > 0.5 ? BG : WH} textAnchor="middle" letterSpacing={8}>SELL</text>
    {lock > 0 && <g transform={`translate(120 -40) scale(${lock})`} fill="none" stroke={WH} strokeWidth={SW}><rect x={-26} y={-10} width={52} height={42} rx={8} fill={BG} /><path d={`M-16,-10 v-${14 + 10 * (1 - lock)} a16,16 0 0 1 32,0 v14`} /></g>}
  </g>
);
/* a labelled card that ticks itself */
const Check: React.FC<{x: number; y: number; text: string; e: number; tick: number}> = ({x, y, text, e, tick}) => e <= 0 ? null : (
  <g opacity={e} transform={`translate(${x} ${y + (1 - e) * 40})`}>
    <rect x={-150} y={-150} width={300} height={150} rx={18} fill={BG} stroke={WH} strokeWidth={SW} />
    <text x={0} y={-40} fontFamily={SANS} fontSize={26} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={6}>{text}</text>
    <Tick x={0} y={-90} e={tick} s={1.2} />
  </g>
);
/* a study planner: a week grid with ticks */
const Planner: React.FC<{x: number; s?: number; o?: number; ticks?: number}> = ({x, s = 1, o = 1, ticks = 0}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={SW}>
    <rect x={-160} y={-300} width={320} height={300} rx={14} fill={BG} />
    {range(7).map((i) => <circle key={i} cx={-130 + i * 43} cy={-300} r={7} fill={BG} />)}
    <text x={0} y={-252} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={6}>STUDY PLAN</text>
    {range(4).map((r) => <g key={r}><rect x={-130} y={-222 + r * 52} width={34} height={34} rx={6} strokeWidth={3} /><line x1={-80} y1={-205 + r * 52} x2={120} y2={-205 + r * 52} strokeWidth={3} opacity={0.55} />{ticks * 4 > r && <Tick x={-113} y={-202 + r * 52} e={clamp(ticks * 4 - r)} s={0.55} />}</g>)}
  </g>
);
/* written steps: a sheet with 1, 2, 3 (handed on) */
const Steps: React.FC<{x: number; y: number; s?: number; o?: number; k?: number; rot?: number}> = ({x, y, s = 1, o = 1, k = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={SW}>
    <path d="M-100,-260 h150 l50,50 v210 h-200 Z" fill={BG} strokeLinejoin="round" /><path d="M50,-260 v50 h50" strokeLinejoin="round" />
    {range(3).map((i) => { const q = clamp(k * 3 - i); return q <= 0 ? null : <g key={i} opacity={q}><circle cx={-62} cy={-180 + i * 62} r={20} /><text x={-62} y={-172 + i * 62} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} stroke="none" textAnchor="middle">{i + 1}</text><line x1={-30} y1={-180 + i * 62} x2={-30 + 100 * q} y2={-180 + i * 62} strokeWidth={3} opacity={0.6} /></g>; })}
  </g>
);
/* a stack of books (everything you know) */
const Books: React.FC<{x: number; n: number; o?: number; dim?: number}> = ({x, n, o = 1, dim = 0}) => (
  <g opacity={o * (1 - 0.6 * dim)} fill={BG} stroke={dim > 0.5 ? G2 : WH} strokeWidth={SW}>
    {range(Math.ceil(n)).map((i) => { const q = clamp(n - i), w = 240 - (hash(i) * 60), dx = (hash(i + 4) - 0.5) * 40; return q <= 0 ? null : <g key={i} opacity={q}><rect x={x - w / 2 + dx} y={GY - (i + 1) * 46} width={w} height={42} rx={6} /><line x1={x - w / 2 + dx + 24} y1={GY - (i + 1) * 46 + 4} x2={x - w / 2 + dx + 24} y2={GY - i * 46 - 6} strokeWidth={2.5} /></g>; })}
  </g>
);
/* a small tool card: the one thing someone can use */
const Tool: React.FC<{x: number; y: number; s?: number; o?: number; glow?: number}> = ({x, y, s = 1, o = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={SW}>
    {glow > 0 && <circle cx={0} cy={-90} r={200} fill="url(#halo)" stroke="none" opacity={glow} />}
    <rect x={-100} y={-180} width={200} height={180} rx={20} fill={BG} />
    <path d="M-40,-60 l28,-60 l14,30 l40,-20 l-28,60 l-14,-30 Z" strokeLinejoin="round" />
    <text x={0} y={-24} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={5}>USE IT</text>
  </g>
);
/* a dollar coin */
const Dollar: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 26, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={3} /><text x={x} y={y + r * 0.36} fontFamily={SANS} fontSize={r} fontWeight={800} fill={WH} textAnchor="middle">$</text></g>
);
/* a small box: one small problem */
const Box: React.FC<{x: number; y: number; s?: number; o?: number; open?: number}> = ({x, y, s = 1, o = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-80} y={-120} width={160} height={120} rx={6} />
    <path d={`M-80,-120 L${-80 - 40 * open},${-150 - 20 * open} M80,-120 L${80 + 40 * open},${-150 - 20 * open}`} />
    <text x={0} y={-48} fontFamily={SANS} fontSize={44} fontWeight={800} fill={WH} stroke="none" textAnchor="middle">?</text>
  </g>
);
/* a thought bubble */
const Think: React.FC<{x: number; y: number; e: number; text: string}> = ({x, y, e, text}) => e <= 0 ? null : (
  <g opacity={e} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * e})`} fill={BG} stroke={WH} strokeWidth={SW}>
    <circle cx={-60} cy={110} r={10} /><circle cx={-34} cy={80} r={16} />
    <rect x={-230} y={-60} width={460} height={110} rx={55} />
    <text x={0} y={8} fontFamily={SANS} fontSize={26} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={4}>{text}</text>
  </g>
);
const Cross: React.FC<{x: number; y: number; e: number; r?: number}> = ({x, y, e, r = 90}) => e <= 0 ? null : (
  <g stroke={WH} strokeWidth={8} strokeLinecap="round"><line x1={x - r} y1={y - r} x2={x - r + 2 * r * clamp(e * 2)} y2={y - r + 2 * r * clamp(e * 2)} />{e > 0.5 && <line x1={x + r} y1={y - r} x2={x + r - 2 * r * clamp(e * 2 - 1)} y2={y - r + 2 * r * clamp(e * 2 - 1)} />}</g>
);
/* something falling: from y0 to rest at y1 with a little bounce, starting at t0 */
const fall = (k: number, t0: number, y0: number, y1: number, dur = 0.55) => {
  if (k < t0) return y0;
  const q = clamp((k - t0) / dur);
  const b = k > t0 + dur ? Math.abs(Math.sin((k - t0 - dur) * 14)) * Math.exp(-(k - t0 - dur) * 7) * 22 : 0;
  return lerp(y0, y1, q * q) - b;
};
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

const D: Record<string, React.FC<DP>> = {
  /* nobody buying a budget spreadsheet asks about a finance degree */
  sheet: ({k, d, ev}) => { const sp = E(ev, 0, d * 0.3), fi = E(ev, 1, d * 0.6), dg = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX - 220} w={330} /><Spot x={CX + 360} w={220} />
      <Sheet x={CX - 220} o={p(k, 0, 0.5)} fill={p(k, 0.2, sp + 0.6)} glow={p(k, sp - 0.2, sp + 0.3)} />
      <Pop x={CX - 220} y={GY - 400} text="BUDGET SPREADSHEET" k={k} at={sp} dark s={20} />
      <Fig x={lerp(CX + 900, CX + 360, p(k, 0.1, 1.2, ease))} y={GY} pose={k < 1.2 ? 'walk' : 'think'} k={k} flip />
      <g opacity={p(k, fi - 0.3, fi)}><Cert x={CX + 360} y={GY - 300 - Math.sin(k * 1.5) * 8} s={0.6} /></g>
      <Cross x={CX + 360} y={GY - 360} e={p(k, dg, dg + 0.4, lin)} r={70} />
    </g>); },
  /* they ask one thing: will this fix my problem? */
  ask: ({k, d, ev}) => { const o1 = E(ev, 0, d * 0.25), fx = E(ev, 1, d * 0.65); return (
    <g><Spot x={CX + 160} w={300} />
      <Fig x={CX + 160} y={GY} pose="think" k={k} o={p(k, 0, 0.4)} />
      <Think x={CX - 40} y={GY - 420} e={p(k, o1, o1 + 0.4, back)} text={k < fx ? 'ONE THING…' : 'WILL THIS FIX IT?'} />
      <Box x={CX - 360} y={GY} o={p(k, 0.2, 0.6)} />
    </g>); },
  /* letters after your name before you can sell anything */
  letters: ({k, d, ev}) => { const lt = E(ev, 0, d * 0.3), nm = E(ev, 1, d * 0.5), sl = E(ev, 2, d * 0.8); return (
    <g><Spot x={CX} w={520} />
      <Plate x={CX} y={GY - 420} n={p(k, lt - 0.2, nm + 0.8, lin)} o={p(k, 0, 0.4)} />
      <SellBtn x={CX} y={GY - 160} lock={p(k, sl - 0.1, sl + 0.3, back)} o={p(k, 0.3, 0.7)} />
    </g>); },
  /* what a buyer actually looks at: the problem, the fix, the price */
  buyer: ({k, d, ev}) => { const w = E(ev, 0, d * 0.2), pb = E(ev, 1, d * 0.5), fx = E(ev, 2, d * 0.7), pr = E(ev, 3, d * 0.9); return (
    <g><Spot x={CX - 380} w={200} /><Spot x={CX} w={200} /><Spot x={CX + 380} w={200} />
      <Check x={CX - 380} y={GY - 40} text="PROBLEM" e={p(k, pb - 0.3, pb)} tick={p(k, pb + 0.1, pb + 0.5)} />
      <Check x={CX} y={GY - 40} text="FIX" e={p(k, fx - 0.3, fx)} tick={p(k, fx + 0.1, fx + 0.5)} />
      <Check x={CX + 380} y={GY - 40} text="PRICE" e={p(k, pr - 0.3, pr)} tick={p(k, pr + 0.1, pr + 0.5)} />
      <g opacity={0.35 * p(k, w - 0.3, w)}><Cert x={CX + 720} y={GY} s={0.5} /></g>
      <Fig x={CX - 760} y={GY} pose="point" k={k} o={p(k, w - 0.3, w + 0.2)} />
    </g>); },
  /* someone who sorted their own money and turned it into a simple spreadsheet */
  money: ({k, d, ev}) => { const so = E(ev, 0, d * 0.3), mo = E(ev, 1, d * 0.5), sp = E(ev, 2, d * 0.85); const tidy = p(k, so, mo + 0.6, inOut); const toSheet = p(k, sp - 0.4, sp + 0.3, inOut); return (
    <g><Spot x={CX - 120} w={380} />
      {range(9).map((i) => { const x0 = CX - 420 + hash(i) * 480, y0 = GY - 30 - hash(i + 3) * 260; const x1 = CX - 260 + (i % 3) * 70, y1 = GY - 30 - Math.floor(i / 3) * 56; return <Dollar key={i} x={lerp(lerp(x0, x1, tidy), CX + 260, toSheet)} y={lerp(lerp(y0, y1, tidy), GY - 220, toSheet)} r={24} o={(1 - toSheet) * p(k, 0, 0.4)} />; })}
      <Sheet x={CX + 260} s={0.8} o={toSheet} fill={toSheet} glow={toSheet * 0.6} />
      <Fig x={CX - 560} y={GY} pose={k > sp + 0.3 ? 'cheer' : 'stand'} k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* a student's study planner; someone who wrote a process down for the next beginner */
  planner: ({k, d, ev}) => { const st = E(ev, 0, d * 0.1), pl = E(ev, 1, d * 0.25), wk = E(ev, 2, d * 0.4), wr = E(ev, 3, d * 0.75), bg = E(ev, 4, d * 0.92); const hand = p(k, bg - 0.3, bg + 0.6, inOut); return (
    <g><Spot x={CX - 420} w={260} /><Spot x={CX + 300} w={340} />
      <Planner x={CX - 420} o={p(k, st - 0.2, pl)} ticks={p(k, pl, wk + 0.5, lin)} />
      <Steps x={lerp(CX + 200, CX + 470, hand)} y={GY - 40 - Math.sin(hand * Math.PI) * 80} s={0.9} k={p(k, wr - 0.2, wr + 0.8, lin)} o={p(k, wr - 0.6, wr - 0.2)} />
      <Fig x={CX - 110} y={GY} pose="point" k={k} o={p(k, wr - 0.8, wr - 0.3)} />
      <Fig x={CX + 680} y={GY} s={0.8} pose={k > bg + 0.5 ? 'cheer' : 'stand'} k={k} flip o={p(k, bg - 0.4, bg)} />
      <Pop x={CX + 680} y={GY - 260} text="NEXT BEGINNER" k={k} at={bg} dark s={18} />
    </g>); },
  /* knowing your stuff matters; a certificate on its own doesn't help anyone */
  alone: ({k, d, ev}) => { const kn = E(ev, 0, d * 0.15), ce = E(ev, 1, d * 0.55), an = E(ev, 2, d * 0.9); return (
    <g><Spot x={CX - 360} w={260} /><Spot x={CX + 300} w={300} o={0.6} />
      <Books x={CX - 360} n={p(k, kn - 0.2, kn + 0.6, lin) * 5} />
      <g opacity={p(k, ce - 0.3, ce)}><Cert x={CX + 300} y={GY - 260} s={0.9} /><line x1={CX + 300} y1={GY - 260} x2={CX + 300} y2={GY} stroke={G2} strokeWidth={3} /></g>
      <Pop x={CX + 300} y={GY - 540} text="HELPED: 0" k={k} at={an} dark s={22} />
    </g>); },
  /* they don't pay for everything you know; they pay for what they can use */
  use: ({k, d, ev}) => { const ev0 = E(ev, 0, d * 0.25), py = E(ev, 1, d * 0.6), us = E(ev, 2, d * 0.95); const flow = p(k, py, us + 0.5, lin); return (
    <g><Spot x={CX - 360} w={300} o={1 - 0.5 * p(k, py - 0.3, py)} /><Spot x={CX + 320} w={260} />
      <Books x={CX - 360} n={8} dim={p(k, py - 0.3, py + 0.2)} o={p(k, 0, 0.4)} />
      <Pop x={CX - 360} y={GY - 440} text="EVERYTHING YOU KNOW" k={k} at={ev0} out={py + 0.2} dark s={18} />
      <Tool x={CX + 320} y={GY} o={p(k, py - 0.4, py)} glow={p(k, py, py + 0.5)} />
      {range(5).map((i) => { const q = clamp(flow * 2.4 - i * 0.3); return q <= 0 || q >= 1 ? null : <Dollar key={i} x={lerp(CX + 760, CX + 360, q)} y={GY - 230 - Math.sin(q * Math.PI) * 140} r={22} />; })}
      <Fig x={CX + 760} y={GY} pose="stand" k={k} flip o={p(k, py - 0.3, py)} />
    </g>); },
  /* your first online dollar: one small problem, solved for one person */
  dollar: ({k, d, ev}) => { const fd = E(ev, 0, d * 0.2), sm = E(ev, 1, d * 0.55), sv = E(ev, 2, d * 0.75), pe = E(ev, 3, d * 0.95); const give = p(k, sv, pe, inOut); return (
    <g><Spot x={CX} w={420} />
      <g opacity={1 - p(k, sv + 0.2, sv + 0.5)}><Box x={CX - 160} y={GY} o={p(k, sm - 0.3, sm)} open={p(k, sv - 0.2, sv + 0.3)} /></g>
      <Burst x={CX - 160} y={GY - 120} e={p(k, sv, sv + 0.6, lin)} r={120} />
      <Tool x={lerp(CX - 160, CX + 260, give)} y={GY} s={0.75} o={p(k, sv, sv + 0.3)} glow={0.6} />
      <Fig x={CX + 460} y={GY} pose={k > pe + 0.2 ? 'cheer' : 'stand'} k={k} flip o={p(k, pe - 0.6, pe - 0.2)} />
      <g opacity={p(k, pe + 0.2, pe + 0.5)} transform={`translate(0 ${-p(k, pe + 0.2, pe + 1.2) * 60})`}><Dollar x={CX + 120} y={GY - 360} r={46} /></g>
      <Pop x={CX - 160} y={GY - 260} text="FIRST $1" k={k} at={fd} out={sm - 0.2} s={26} />
    </g>); },
  /* stop waiting for a qualification to give you permission (under the closing line) */
  final: ({k}) => (
    <g><Spot x={CX} w={360} />
      <g transform={`translate(0 ${(1 - p(k, 0, 0.6)) * 80})`} opacity={p(k, 0, 0.5)}><SellBtn x={CX} y={GY - 120} lock={0} lit={p(k, 0.6, 1.2)} /></g>
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "STOP WAITING FOR PERMISSION.|CREATE VALUE.";

const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon8: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string}[];
  const demos = TLD.demos as {s: number; d: number; id: string; ev?: number[]}[];
  const SPLIT: number = TLD.split ?? 1e9;
  const SPLIT2: number = (TLD as {split2?: number}).split2 ?? SPLIT;
  const BRAND: number = TLD.brand ?? TLD.duration;
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L0 = lines[li];
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const endTxt = p(t, SPLIT, SPLIT + 0.8);
  // camera: slow continuous drift + a gentle push; scenes slide in from the right (one transition style)
  const camX = Math.sin(t * 0.21) * 26, camS = 1.0 + 0.015 * Math.sin(t * 0.13);

  const scene = (j: number) => {
    if (j < 0 || j >= demos.length) return null;
    const dj = demos[j], Dj = D[dj.id];
    if (!Dj) return null;
    const kj = clamp(t - dj.s, 0, dj.d + 0.6);
    let x = 0, o = 1;
    if (j === di && di > 0) { const e = p(t, dj.s, dj.s + 0.55, inOut); x = (1 - e) * 420; o = clamp(e * 1.6); }
    if (j === di - 1) { const e = p(t, demos[di].s, demos[di].s + 0.55, inOut); x = -e * 420; o = 1 - clamp(e * 2.2); if (o <= 0) return null; }
    const push = 1.04 + 0.06 * clamp(kj / Math.max(1, dj.d));
    return <g key={j} opacity={o * (1 - endTxt * 0.6)} transform={`translate(${x} 0) translate(${CX} ${GY}) scale(${push}) translate(${-CX} ${-GY})`}><g filter="url(#glow)"><Dj k={kj} d={dj.d} ev={dj.ev || []} /></g></g>;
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
          <clipPath id="gnd"><rect x={-400} y={-400} width={W + 800} height={GY + 400} /></clipPath>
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
        {/* closing line: big letter-spaced caps */}
        <g opacity={endTxt * (1 - brand)}>
          {parts.map((ln, j) => <text key={j} opacity={j === 0 ? 1 : p(t, SPLIT2, SPLIT2 + 0.5)} x={CX} y={H / 2 - 60 + j * 90} fontFamily={SANS} fontSize={66} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={14} filter="url(#glow)">{ln}</text>)}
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
