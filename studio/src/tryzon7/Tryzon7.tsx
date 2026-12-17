import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * SOMEWHERE TO LAND: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos: white line art on black, faint dot grid, vignette, soft spotlight cones, objects on one
 * ground line, small letter-spaced caps headline, rounded pill tags, one slide transition, a big letter-spaced closing line,
 * MORE ON @THEMHOS end card. The glowing figure from Tryzon 2 appears in a few scenes (client asked for it on Tryzon 6).
 * New props this time: a car with a noise, a bank card and reader, a boiler, a wedding invite, a phone that cracks, a coin stack
 * for next month's money, and a jar: the pot for surprises that fills week by week and catches what falls.
 * Story: a 300 pound repair with nothing set aside goes on the card; then the boiler, a wedding, a cracked phone; each lands on
 * next month's money, which was already spoken for. A pot only for surprises, 20 pounds a week, about a thousand a year. Now
 * the car noise is just annoying. Most money stress is a small problem with nowhere to land.
 */
const TLD = TL as any;
export const TRYZON7_SECONDS: number = TLD.duration;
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
/* a small hatchback, side view; wheels sit on the floor */
const Car: React.FC<{x: number; s?: number; o?: number; shake?: number; glow?: number}> = ({x, s = 1, o = 1, shake = 0, glow = 0}) => (
  <g transform={`translate(${x + shake} ${GY}) scale(${s})`} opacity={o}>
    {glow > 0 && <ellipse cx={0} cy={-100} rx={300} ry={170} fill="url(#halo)" opacity={glow} />}
    <path d="M-215,-42 L-215,-96 Q-212,-112 -190,-114 L-128,-120 L-80,-172 Q-72,-180 -58,-180 L72,-180 Q88,-180 98,-170 L146,-120 L192,-112 Q216,-106 216,-86 L216,-42 Z" fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-66,-166 L-104,-124 L-6,-124 L-6,-166 Z M10,-166 L10,-124 L124,-124 L88,-162 Q83,-166 72,-166 Z" fill="none" stroke={WH} strokeWidth={3} strokeLinejoin="round" />
    <line x1={2} y1={-120} x2={2} y2={-50} stroke={WH} strokeWidth={2.5} opacity={0.6} />
    <rect x={196} y={-104} width={16} height={14} rx={4} fill={WH} />
    <rect x={-215} y={-100} width={10} height={14} rx={3} fill={G2} />
    {[-128, 128].map((wx) => <g key={wx}><circle cx={wx} cy={-40} r={40} fill={BG} stroke={WH} strokeWidth={SW} /><circle cx={wx} cy={-40} r={15} fill="none" stroke={WH} strokeWidth={3} /></g>)}
  </g>
);
/* the noise: three jagged lines that buzz above the bonnet */
const Noise: React.FC<{x: number; y: number; e: number; k: number}> = ({x, y, e, k}) => e <= 0 ? null : (
  <g opacity={e} transform={`translate(${x} ${y})`}>
    {[-40, 0, 40].map((dx, i) => { const j = Math.sin(k * 30 + i * 2) * 5; return <path key={i} d={`M${dx - 14},${-10 * i} l8,-16 l8,14 l8,-16 l8,14`} fill="none" stroke={WH} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" transform={`translate(0 ${j - 30 - Math.abs(dx) * 0.3}) rotate(${dx * 0.4})`} />; })}
  </g>
);
/* a bank card */
const BankCard: React.FC<{x: number; y: number; s?: number; rot?: number; o?: number}> = ({x, y, s = 1, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-150} y={-95} width={300} height={190} rx={20} fill={BG} stroke={WH} strokeWidth={SW} />
    <rect x={-118} y={-46} width={50} height={38} rx={7} fill="none" stroke={WH} strokeWidth={3} />
    <line x1={-118} y1={-27} x2={-68} y2={-27} stroke={WH} strokeWidth={2} />
    <text x={-118} y={40} fontFamily={SANS} fontSize={26} fontWeight={700} fill={G1} letterSpacing={6}>•••• •••• 4821</text>
    <circle cx={92} cy={58} r={16} fill="none" stroke={WH} strokeWidth={3} /><circle cx={114} cy={58} r={16} fill="none" stroke={WH} strokeWidth={3} />
  </g>
);
/* a card reader on the floor */
const Reader: React.FC<{x: number; o?: number; lit?: number}> = ({x, o = 1, lit = 0}) => (
  <g transform={`translate(${x} ${GY})`} opacity={o}>
    <rect x={-80} y={-250} width={160} height={250} rx={22} fill={BG} stroke={WH} strokeWidth={SW} />
    <rect x={-56} y={-224} width={112} height={70} rx={8} fill={lit > 0 ? WH : 'none'} fillOpacity={lit * 0.9} stroke={WH} strokeWidth={3} />
    {range(9).map((i) => <rect key={i} x={-50 + (i % 3) * 38} y={-130 + Math.floor(i / 3) * 36} width={24} height={22} rx={5} fill="none" stroke={WH} strokeWidth={2.5} />)}
  </g>
);
/* boiler: (x, y) = bottom centre */
const Boiler: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-85} y={-230} width={170} height={210} rx={14} fill={BG} stroke={WH} strokeWidth={SW} />
    <circle cx={-36} cy={-170} r={18} fill="none" stroke={WH} strokeWidth={3} /><line x1={-36} y1={-170} x2={-26} y2={-182} stroke={WH} strokeWidth={3} strokeLinecap="round" />
    <rect x={10} y={-184} width={50} height={30} rx={5} fill="none" stroke={WH} strokeWidth={3} />
    <path d="M-20,-80 q10,-26 20,-40 q10,14 20,40 a20,20 0 0 1 -40,0Z" fill="none" stroke={WH} strokeWidth={3} />
    {[-50, -15, 20, 55].map((px) => <line key={px} x1={px} y1={-20} x2={px} y2={0} stroke={WH} strokeWidth={4} />)}
  </g>
);
/* wedding invite: (x, y) = centre */
const Invite: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number}> = ({x, y, s = 1, o = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-120} y={-80} width={240} height={160} rx={10} fill={BG} stroke={WH} strokeWidth={SW} />
    <path d="M-120,-80 L0,10 L120,-80" fill="none" stroke={WH} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={0} cy={10} r={24} fill={WH} />
    <path d="M0,22 l-11,-11 a6.5,6.5 0 0 1 11,-8 a6.5,6.5 0 0 1 11,8Z" fill={BG} />
  </g>
);
/* phone: (x, y) = centre; crack 0..1 draws the break across the glass */
const Phone: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number; crack?: number}> = ({x, y, s = 1, o = 1, rot = 0, crack = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-62} y={-118} width={124} height={236} rx={20} fill={BG} stroke={WH} strokeWidth={SW} />
    <rect x={-50} y={-98} width={100} height={190} rx={8} fill="none" stroke={WH} strokeWidth={2} opacity={0.6} />
    <line x1={-14} y1={-108} x2={14} y2={-108} stroke={WH} strokeWidth={3} strokeLinecap="round" />
    {crack > 0 && <path d="M-50,-40 L-18,-22 L-28,8 L6,20 L-4,52 L30,70 M-18,-22 L20,-50 L50,-44 M6,20 L50,10" fill="none" stroke={WH} strokeWidth={3} strokeLinejoin="round" strokeDasharray={420} strokeDashoffset={420 * (1 - crack)} />}
  </g>
);
/* a coin stack (next month's money); n coins from the floor up */
const Stack: React.FC<{x: number; n: number; w?: number; o?: number; lift?: (i: number) => number}> = ({x, n, w = 150, o = 1, lift}) => (
  <g opacity={o}>{range(Math.max(0, Math.ceil(n))).map((i) => { const dy = lift ? lift(i) : 0; return (
    <g key={i} opacity={i < Math.floor(n) ? 1 : n - Math.floor(n)} transform={`translate(0 ${dy})`}>
      <rect x={x - w / 2} y={GY - 22 - i * 22} width={w} height={22} rx={11} fill={BG} stroke={WH} strokeWidth={3} />
      <line x1={x - w / 2 + 16} y1={GY - 11 - i * 22} x2={x + w / 2 - 16} y2={GY - 11 - i * 22} stroke={WH} strokeWidth={1.5} opacity={0.35} />
    </g>); })}</g>
);
/* the pot for surprises: a jar on the floor; fill 0..1 raises the coins inside; empty = dashed outline */
const Pot: React.FC<{x: number; s?: number; fill?: number; o?: number; glow?: number; label?: number; empty?: boolean}> = ({x, s = 1, fill = 0, o = 1, glow = 0, label = 0, empty}) => {
  const top = -300, lv = lerp(-12, -250, clamp(fill));
  return (
    <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o}>
      {glow > 0 && <ellipse cx={0} cy={-150} rx={260} ry={240} fill="url(#halo)" opacity={glow} />}
      <defs><clipPath id={`pj${Math.round(x)}`}><path d="M-120,-250 Q-130,-230 -130,-200 L-130,-24 Q-130,0 -106,0 L106,0 Q130,0 130,-24 L130,-200 Q130,-230 120,-250 Z" /></clipPath></defs>
      {fill > 0 && <g clipPath={`url(#pj${Math.round(x)})`}>
        <rect x={-140} y={lv} width={280} height={-lv + 4} fill={WH} opacity={0.12} />
        {range(Math.ceil((-lv) / 26)).map((r) => range(5).map((c) => <ellipse key={r + '-' + c} cx={-104 + c * 52 + (r % 2) * 26} cy={-14 - r * 26} rx={24} ry={10} fill={BG} stroke={WH} strokeWidth={2.5} />))}
      </g>}
      <path d="M-120,-250 Q-130,-230 -130,-200 L-130,-24 Q-130,0 -106,0 L106,0 Q130,0 130,-24 L130,-200 Q130,-230 120,-250 Z" fill="none" stroke={WH} strokeWidth={SW} strokeDasharray={empty ? '16 12' : undefined} />
      <rect x={-140} y={top} width={280} height={50} rx={12} fill={BG} stroke={WH} strokeWidth={SW} strokeDasharray={empty ? '16 12' : undefined} />
      <rect x={-40} y={top + 18} width={80} height={10} rx={5} fill={WH} opacity={empty ? 0.3 : 0.9} />
      {label > 0 && <g opacity={label} transform={`translate(0 -140) scale(${0.8 + 0.2 * label})`}>
        <rect x={-104} y={-24} width={208} height={48} rx={24} fill={WH} />
        <text y={9} fontFamily={SANS} fontSize={22} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={4}>SURPRISES</text>
      </g>}
    </g>
  );
};
/* small icons that get crossed out */
const Suitcase: React.FC<{x: number; y: number; x0?: number}> = ({x, y, x0 = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={-50} width={140} height={100} rx={14} fill={BG} stroke={WH} strokeWidth={SW} />
    <path d="M-28,-50 v-18 a8,8 0 0 1 8,-8 h40 a8,8 0 0 1 8,8 v18" fill="none" stroke={WH} strokeWidth={SW} />
    <line x1={-70} y1={0} x2={70} y2={0} stroke={WH} strokeWidth={2.5} opacity={0.6} />
    <Cross e={x0} />
  </g>
);
const Gift: React.FC<{x: number; y: number; x0?: number}> = ({x, y, x0 = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-62} y={-40} width={124} height={92} rx={8} fill={BG} stroke={WH} strokeWidth={SW} />
    <rect x={-72} y={-62} width={144} height={26} rx={6} fill={BG} stroke={WH} strokeWidth={SW} />
    <line x1={0} y1={-62} x2={0} y2={52} stroke={WH} strokeWidth={SW} />
    <path d="M0,-62 q-30,-34 -40,-10 q-4,12 40,10 q44,2 40,-10 q-10,-24 -40,10" fill="none" stroke={WH} strokeWidth={3} />
    <Cross e={x0} />
  </g>
);
const Cross: React.FC<{e: number}> = ({e}) => e <= 0 ? null : (
  <g stroke={WH} strokeWidth={8} strokeLinecap="round">
    <line x1={-80} y1={-80} x2={-80 + 160 * clamp(e * 2)} y2={-80 + 160 * clamp(e * 2)} />
    {e > 0.5 && <line x1={80} y1={-80} x2={80 - 160 * clamp(e * 2 - 1)} y2={-80 + 160 * clamp(e * 2 - 1)} />}
  </g>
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
  /* your car makes a noise; the mechanic says three hundred pounds */
  car: ({k, d, ev}) => { const n = E(ev, 0, 0.6), m = E(ev, 1, d * 0.45), t3 = E(ev, 2, d * 0.7); const drive = p(k, 0, 1.0, ease); const buzz = p(k, n, n + 0.2) * (1 - p(k, m + 0.2, m + 0.6)); return (
    <g><Spot x={CX - 120} w={420} />
      <Car x={lerp(CX - 900, CX - 160, drive)} shake={buzz * Math.sin(k * 60) * 3} />
      <Noise x={CX - 160 + 170} y={GY - 200} e={buzz} k={k} />
      <Fig x={CX + 330} y={GY} pose="think" k={k} flip o={p(k, 0.5, 1.0)} />
      <Pop x={CX - 160} y={GY - 300} text="£300" k={k} at={t3} s={34} />
    </g>); },
  /* nothing set aside, so it goes on the card */
  card: ({k, d, ev}) => { const a = E(ev, 0, d * 0.35), c = E(ev, 1, d * 0.75); const sw = p(k, c, c + 0.5, inOut); const lit = p(k, c + 0.4, c + 0.55) * (1 - p(k, c + 0.9, c + 1.4)); return (
    <g><Spot x={CX - 330} w={260} /><Spot x={CX + 300} w={260} />
      <Pot x={CX - 330} empty o={p(k, a - 0.2, a + 0.3)} />
      <Pop x={CX - 330} y={GY - 360} text="£0 SET ASIDE" k={k} at={a + 0.25} dark s={22} />
      <Reader x={CX + 380} lit={lit} o={p(k, 0, 0.4)} />
      <BankCard x={lerp(CX + 900, CX + 240, p(k, c - 0.6, c - 0.05, ease))} y={lerp(GY - 420, GY - 300, sw)} rot={lerp(-12, 0, sw)} s={0.85} o={p(k, c - 0.6, c - 0.3)} />
      <Pop x={CX + 380} y={GY - 320} text="−£300" k={k} at={c + 0.45} s={28} />
    </g>); },
  /* then the boiler, then a wedding, then the phone cracks on a Tuesday */
  then: ({k, d, ev}) => { const b = E(ev, 0, 0.3), w = E(ev, 1, d * 0.35), ph = E(ev, 2, d * 0.65), cr = E(ev, 3, d * 0.85); return (
    <g><Spot x={CX - 480} w={220} /><Spot x={CX} w={220} /><Spot x={CX + 480} w={220} />
      <g opacity={p(k, b - 0.1, b)}><Boiler x={CX - 480} y={fall(k, b - 0.05, GY - 800, GY, 0.45)} /></g>
      <g opacity={p(k, w - 0.1, w)}><Invite x={CX} y={fall(k, w - 0.05, GY - 900, GY - 80, 0.5)} rot={k > w + 0.45 ? 0 : 14} /></g>
      <g opacity={p(k, ph - 0.1, ph)}><Phone x={CX + 480} y={fall(k, ph - 0.05, GY - 900, GY - 118, 0.45)} crack={p(k, cr, cr + 0.35, lin)} /></g>
      <Burst x={CX + 480} y={GY - 140} e={p(k, cr, cr + 0.6, lin)} r={120} />
      <Pop x={CX - 480} y={GY - 300} text="BOILER" k={k} at={b + 0.4} dark s={20} />
      <Pop x={CX} y={GY - 230} text="WEDDING" k={k} at={w + 0.45} dark s={20} />
      <Pop x={CX + 480} y={GY - 300} text="TUESDAY" k={k} at={cr + 0.2} dark s={20} />
    </g>); },
  /* none of them are big, but each one lands on next month's money */
  lands: ({k, d, ev}) => { const a = E(ev, 0, 0.2), e1 = E(ev, 1, d * 0.45), nx = E(ev, 2, d * 0.7); const hits = [e1, e1 + 0.45, e1 + 0.9]; const n = 14 - hits.reduce((m, h) => m + 2 * p(k, h + 0.05, h + 0.4), 0); return (
    <g><Spot x={CX - 80} w={300} />
      <Stack x={CX - 80} n={Math.max(7, n)} w={190} o={p(k, 0, 0.4)} />
      {hits.map((h, i) => { const y = fall(k, h - 0.4, GY - 900, GY - 22 - Math.max(7, n) * 22 - 50, 0.4); const o = p(k, h - 0.45, h - 0.35) * (1 - p(k, h + 0.3, h + 0.6)); return o <= 0 ? null : <g key={i} opacity={o}>{i === 0 ? <Boiler x={CX - 80} y={y + 50} s={0.35} /> : i === 1 ? <Invite x={CX - 80} y={y + 20} s={0.4} /> : <Phone x={CX - 80} y={y + 10} s={0.4} crack={1} />}</g>; })}
      {hits.map((h, i) => <Burst key={i} x={CX - 80} y={GY - 22 - Math.max(7, n) * 22} e={p(k, h, h + 0.5, lin)} r={110} />)}
      {range(3).map((i) => { const h = hits[i]; const q = clamp((k - h) / 0.9); return q <= 0 || q >= 1 ? null : <Coin key={i} x={CX - 80 + (i - 1) * 60 + q * (i - 1) * 180} y={GY - 300 - Math.sin(q * Math.PI) * 120 + q * 280} r={20} o={1 - q * 0.4} />; })}
      <Pop x={CX - 80} y={GY - 450} text="NEXT MONTH" k={k} at={nx} s={26} />
      <Fig x={CX + 420} y={GY} pose={k > e1 + 0.5 ? 'tired' : 'stand'} lit={k < e1 + 0.5} k={k} flip o={p(k, 0.2, 0.6)} />
    </g>); },
  /* and next month's money was already spoken for */
  spoken: ({k, d, ev}) => { const a = E(ev, 0, 0.2), b = E(ev, 1, d * 0.4), c = E(ev, 2, d * 0.7); const tags = [{t: 'RENT', at: b, x: -260}, {t: 'FOOD', at: b + 0.4, x: 0}, {t: 'BILLS', at: c, x: 260}]; return (
    <g><Spot x={CX} w={520} />
      {tags.map((tg, i) => <g key={i}><Stack x={CX + tg.x} n={[9, 6, 7][i]} w={170} o={p(k, 0, 0.4)} /><Pop x={CX + tg.x} y={GY - [9, 6, 7][i] * 22 - 70} text={tg.t} k={k} at={tg.at} dark s={22} /></g>)}
    </g>); },
  /* a pot that's only for surprises; not holidays, not Christmas */
  pot: ({k, d, ev}) => { const a = E(ev, 0, 0.8), s1 = E(ev, 1, d * 0.3), h = E(ev, 2, d * 0.5), x = E(ev, 3, d * 0.65), s2 = E(ev, 4, d * 0.85); const pe = p(k, a - 0.1, a + 0.45, back); return (
    <g><Spot x={CX} w={320} />
      <g transform={`translate(${CX} ${GY}) scale(${pe}) translate(${-CX} ${-GY})`}><Pot x={CX} label={p(k, s1, s1 + 0.4)} glow={0.5 * p(k, s2, s2 + 0.5)} /></g>
      <g opacity={p(k, h - 0.15, h + 0.15) * (1 - p(k, s2, s2 + 0.4))}><Suitcase x={CX - 470} y={GY - 160} x0={p(k, h + 0.2, h + 0.6, lin)} /></g>
      <g opacity={p(k, x - 0.15, x + 0.15) * (1 - p(k, s2, s2 + 0.4))}><Gift x={CX + 470} y={GY - 160} x0={p(k, x + 0.2, x + 0.6, lin)} /></g>
      <Burst x={CX} y={GY - 160} e={p(k, s2, s2 + 0.8, lin)} r={200} />
    </g>); },
  /* twenty pounds a week; after a year, about a thousand */
  weekly: ({k, d, ev}) => { const tw = E(ev, 0, 0.5), wk = E(ev, 1, d * 0.3), yr = E(ev, 2, d * 0.55), th = E(ev, 3, d * 0.8); const fillK = p(k, wk, th, inOut); const total = 20 + 1020 * fillK; const weeks = Math.round(1 + 51 * fillK); return (
    <g><Spot x={CX - 300} w={320} />
      <Pot x={CX - 300} fill={0.05 + 0.85 * fillK} label={1} glow={0.4 * p(k, th, th + 0.5)} />
      <Rain x={CX - 300} w={160} k={Math.max(0, k - tw) * 0.8} n={8} y0={160} y1={GY - 280} o={p(k, tw, tw + 0.3) * (1 - p(k, th, th + 0.4))} />
      <text x={CX + 330} y={GY - 300} fontFamily={SANS} fontSize={180} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, tw, tw + 0.3)}>£{fmt(total)}</text>
      <Lbl x={CX + 330} y={GY - 200} s={24} o={p(k, wk, wk + 0.4)}>{`WEEK ${weeks}`}</Lbl>
      <Pop x={CX + 330} y={GY - 110} text="ONE YEAR" k={k} at={yr} s={22} />
    </g>); },
  /* now when the car makes that noise, it's annoying; that's all */
  calm: ({k, d, ev}) => { const n = E(ev, 0, 0.6), an = E(ev, 1, d * 0.5), al = E(ev, 2, d * 0.8); const buzz = p(k, n, n + 0.2) * (1 - p(k, an + 0.4, an + 0.8)); const hop = clamp((k - an) / 0.8); return (
    <g><Spot x={CX - 360} w={300} /><Spot x={CX + 300} w={300} />
      <Car x={CX - 380} s={0.9} shake={buzz * Math.sin(k * 60) * 3} />
      <Noise x={CX - 380 + 150} y={GY - 180} e={buzz} k={k} />
      <Pot x={CX + 300} s={0.85} fill={lerp(0.9, 0.62, p(k, an, an + 0.8))} label={1} />
      {hop > 0 && hop < 1 && range(3).map((i) => { const q = clamp(hop * 1.3 - i * 0.15); return q <= 0 || q >= 1 ? null : <Coin key={i} x={lerp(CX + 300, CX - 300, q)} y={GY - 300 - Math.sin(q * Math.PI) * 220} r={22} />; })}
      <Pop x={CX - 380} y={GY - 300} text="£300 · PAID" k={k} at={an + 0.7} s={26} />
      <Fig x={CX + 680} y={GY} pose={k > al ? 'cheer' : 'stand'} k={k} flip o={p(k, 0.3, 0.7)} />
    </g>); },
  /* most money stress isn't a big problem; it's a small one with nowhere to land */
  land: ({k, d, ev}) => { const bg = E(ev, 0, d * 0.25), sm = E(ev, 1, d * 0.5), nw = E(ev, 2, d * 0.75); const potIn = p(k, nw, nw + 0.45, ease); const y2 = k < nw + 0.1 ? fall(k, sm, GY - 900, GY - 60, 0.5) : lerp(GY - 60, GY - 330, p(k, nw, nw + 0.4, back)); return (
    <g><Spot x={CX - 400} w={260} /><Spot x={CX + 400} w={260} />
      <g opacity={p(k, bg - 0.2, bg)}><Phone x={CX - 400} y={fall(k, bg - 0.3, GY - 900, GY - 118, 0.45)} crack={p(k, bg + 0.15, bg + 0.5, lin)} /></g>
      <Burst x={CX - 400} y={GY - 40} e={p(k, bg + 0.15, bg + 0.75, lin)} r={150} />
      <Pop x={CX - 400} y={GY - 320} text="NOWHERE TO LAND" k={k} at={nw - 0.1} dark s={22} />
      <g opacity={p(k, sm - 0.1, sm)}><Phone x={CX + 400} y={k < sm ? GY - 900 : y2} s={0.5} /></g>
      <g transform={`translate(${lerp(1300, 0, potIn)} 0)`}><Pot x={CX + 400} s={0.9} fill={0.6} label={1} glow={0.5 * p(k, nw + 0.3, nw + 0.8)} /></g>
    </g>); },
  /* give your surprises somewhere to land (under the closing line) */
  final: ({k}) => (
    <g><Spot x={CX} w={380} />
      <g transform={`translate(0 ${(1 - p(k, 0, 0.6)) * 80})`} opacity={p(k, 0, 0.5)}><Pot x={CX} s={0.7} fill={0.6} label={1} glow={0.6} /></g>
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "GIVE YOUR SURPRISES|SOMEWHERE TO LAND.";

const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon7: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string}[];
  const demos = TLD.demos as {s: number; d: number; id: string; ev?: number[]}[];
  const SPLIT: number = TLD.split ?? 1e9;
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
          {parts.map((ln, j) => <text key={j} x={CX} y={H / 2 - 60 + j * 90} fontFamily={SANS} fontSize={66} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={14} filter="url(#glow)">{ln}</text>)}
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
