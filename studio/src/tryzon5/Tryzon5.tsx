import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * GIVE IT TWO DAYS: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos: white line art on black, faint dot grid, vignette, soft spotlight cones, objects on one
 * ground line, small letter-spaced caps headline, rounded pill tags, one slide transition, a big letter-spaced closing line,
 * MORE ON @THEMHOS end card. Objects only (no figures, no hands), no counter at the top.
 * New props this time (not the tap / gravestones / tickets / stamp / scissors / bell / money box of the last one): a phone on a
 * bedside table under a moon, a shopping basket, a "buy" button, a parcel, a wall calendar page, a stopwatch, a barrier gate,
 * a notepad list, an hourglass, a coin jar and a pause symbol.
 * Story: late-night scrolling, something in the basket; it's on sale, one tap, here tomorrow; by Thursday it's forgotten. It is a
 * timing problem: decided in ten seconds. The rule: unplanned things go on a list with date and price, wait two days, buy if you
 * still want it. Most of the list stops mattering; the urge fades, the money stays. Add up what you didn't buy. It's a pause.
 */
const TLD = TL as any;
export const TRYZON5_SECONDS: number = TLD.duration;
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

/* ------------------------------------------------------------------ objects (stand on y; drawn white line art) */
/* a phone lying/standing: screen glow, a basket icon with a badge; q scrolls the feed */
const Phone: React.FC<{x: number; y: number; s?: number; q?: number; glow?: number; badge?: number; dim?: number; btn?: number; o?: number}> = ({x, y, s = 1, q = 0, glow = 0, badge = 0, dim = 0, btn = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {glow > 0 && <ellipse cx={0} cy={0} rx={300} ry={330} fill="url(#halo)" opacity={glow * (1 - dim)} />}
    <rect x={-120} y={-230} width={240} height={460} rx={34} fill={BG} stroke={WH} strokeWidth={5} />
    <rect x={-102} y={-200} width={204} height={400} rx={16} fill="none" stroke={G2} strokeWidth={2.5} opacity={1 - dim * 0.7} />
    <rect x={-30} y={-218} width={60} height={9} rx={4.5} fill={G2} />
    <clipPath id="scr"><rect x={-102} y={-200} width={204} height={330} /></clipPath>
    <g clipPath="url(#scr)" opacity={(1 - dim) * 0.9}>
      {range(9).map((i) => { const yy = -190 + i * 92 - ((q * 900) % 92) - Math.floor(q * 900 / 92) * 0; return <g key={i} transform={`translate(0 ${yy - (q * 900) % 92 * 0})`}><rect x={-86} y={0} width={70} height={70} rx={10} fill="none" stroke={G1} strokeWidth={3} /><rect x={-4} y={10} width={86} height={10} rx={5} fill={G2} /><rect x={-4} y={32} width={56} height={10} rx={5} fill={G3} /><text x={-4} y={64} fontFamily={SANS} fontSize={16} fontWeight={800} fill={G1}>{['£24', '£39', '£12', '£58', '£19', '£31', '£44', '£16', '£27'][(i + Math.floor(q * 9.8)) % 9]}</text></g>; })}
    </g>
    {btn > 0 && <g opacity={btn * (1 - dim)}><rect x={-86} y={140} width={172} height={50} rx={25} fill={WH} /><text x={0} y={174} fontFamily={SANS} fontSize={22} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={4}>BUY NOW</text></g>}
    {btn <= 0 && <g opacity={1 - dim}><Basket x={0} y={176} s={0.32} /></g>}
    {badge > 0 && <Badge x={34} y={140} n={1} e={badge} hot />}
  </g>
);
/* a shopping basket: wire body, handle arc; its rim centre is at (x, y - 120 s) */
const Basket: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-150,-120 A150,150 0 0 1 150,-120" fill="none" stroke={WH} strokeWidth={10} strokeLinecap="round" />
    <path d="M-170,-120 H170 L140,0 H-140 Z" fill={BG} stroke={WH} strokeWidth={10} strokeLinejoin="round" />
    {range(5).map((i) => <path key={i} d={`M${-110 + i * 55},-104 L${-96 + i * 48},-16`} stroke={G1} strokeWidth={6} strokeLinecap="round" />)}
    <path d="M-160,-70 H160" stroke={G2} strokeWidth={5} />
  </g>
);
/* the night: a crescent moon and a few stars */
const Moon: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={70} fill={WH} /><circle cx={x + 32} cy={y - 18} r={62} fill={BG} /><circle cx={x} cy={y} r={160} fill="url(#halo)" opacity={0.5} /></g>
);
/* a bedside table with a lamp that is off */
const Table: React.FC<{x: number; w?: number}> = ({x, w = 520}) => (
  <g><rect x={x - w / 2} y={GY - 230} width={w} height={26} rx={8} fill={BG} stroke={WH} strokeWidth={4.5} /><rect x={x - w / 2 + 30} y={GY - 204} width={w - 60} height={204} fill={BG} stroke={WH} strokeWidth={4} /><path d={`M${x - w / 2 + 30},${GY - 110} H${x + w / 2 - 30}`} stroke={G2} strokeWidth={3} /><circle cx={x} cy={GY - 150} r={7} fill={WH} /><circle cx={x} cy={GY - 60} r={7} fill={WH} /></g>
);
/* a parcel box; open = flaps lifting */
const Parcel: React.FC<{x: number; y: number; s?: number; o?: number; open?: number; rot?: number}> = ({x, y, s = 1, o = 1, open = 0, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-130} y={-200} width={260} height={200} rx={10} fill={BG} stroke={WH} strokeWidth={5} />
    <path d="M-30,-200 V-120 H30 V-200" fill="none" stroke={G1} strokeWidth={4} />
    <path d={`M-130,-200 L${-130 - 40 * open},${-200 - 70 * open} M130,-200 L${130 + 40 * open},${-200 - 70 * open}`} stroke={WH} strokeWidth={5} strokeLinecap="round" />
    <rect x={40} y={-70} width={70} height={44} rx={5} fill="none" stroke={G2} strokeWidth={3} /><path d="M50,-56 H96 M50,-42 H84" stroke={G2} strokeWidth={3} />
  </g>
);
/* a wall calendar page: rings, month strip, big day name */
const CalPage: React.FC<{x: number; y: number; day: string; o?: number; flip?: number}> = ({x, y, day, o = 1, flip = 0}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <g transform={`scale(1 ${1 - flip})`}><rect x={-150} y={-190} width={300} height={260} rx={14} fill={BG} stroke={WH} strokeWidth={5} />
      <rect x={-150} y={-190} width={300} height={64} rx={14} fill={WH} /><text x={0} y={-146} fontFamily={SANS} fontSize={26} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={8}>THIS WEEK</text>
      <text x={0} y={10} fontFamily={SANS} fontSize={96} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={6}>{day}</text></g>
    {[-80, 80].map((dx) => <rect key={dx} x={dx - 8} y={-214} width={16} height={46} rx={8} fill={BG} stroke={WH} strokeWidth={4} />)}
  </g>
);
/* a stopwatch: q = sweep 0..1 of the face; num shown inside */
const Stopwatch: React.FC<{x: number; y: number; q: number; num: string; s?: number}> = ({x, y, q, num, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-24} y={-252} width={48} height={36} rx={8} fill={BG} stroke={WH} strokeWidth={5} /><path d="M120,-170 l30,-30" stroke={WH} strokeWidth={10} strokeLinecap="round" />
    <circle r={210} fill={BG} stroke={WH} strokeWidth={7} />
    {range(60).map((i) => <line key={i} x1={0} y1={-190} x2={0} y2={i % 5 ? -180 : -166} stroke={i % 5 ? G2 : WH} strokeWidth={i % 5 ? 2 : 4} transform={`rotate(${i * 6})`} />)}
    <path d={`M0,0 L0,-160 A160,160 0 ${q > 0.5 ? 1 : 0} 1 ${160 * Math.sin(q * Math.PI * 2)},${-160 * Math.cos(q * Math.PI * 2)} Z`} fill={WH} opacity={0.16} />
    <g transform={`rotate(${q * 360})`}><path d="M0,24 V-172" stroke={WH} strokeWidth={6} strokeLinecap="round" /></g>
    <circle r={12} fill={WH} />
    <text y={92} fontFamily={SANS} fontSize={54} fontWeight={800} fill={WH} textAnchor="middle">{num}</text>
  </g>
);
/* a barrier gate: two posts and an arm that drops (shut 0 up .. 1 down) */
const Gate: React.FC<{x: number; shut: number}> = ({x, shut}) => (
  <g>
    <rect x={x - 26} y={GY - 300} width={52} height={300} rx={10} fill={BG} stroke={WH} strokeWidth={5} />
    <circle cx={x} cy={GY - 250} r={14} fill={WH} />
    <g transform={`rotate(${-80 * (1 - shut)} ${x} ${GY - 250})`}>
      <rect x={x} y={GY - 266} width={560} height={32} rx={16} fill={BG} stroke={WH} strokeWidth={5} />
      {range(5).map((i) => <path key={i} d={`M${x + 70 + i * 100},${GY - 266} l30,32`} stroke={WH} strokeWidth={10} />)}
    </g>
    <rect x={x + 540} y={GY - 120} width={36} height={120} rx={8} fill={BG} stroke={WH} strokeWidth={4} />
  </g>
);
/* a notepad: spiral rings, rows written by q (0..rows) */
const Notepad: React.FC<{x: number; y: number; rows: [string, string, string][]; q: number; strike?: number[]; hl?: number[]; w?: number}> = ({x, y, rows, q, strike = [], hl = [], w = 760}) => {
  const rh = 72, h = 120 + rows.length * rh;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={14} fill={BG} stroke={WH} strokeWidth={5} />
      {range(9).map((i) => <circle key={i} cx={-w / 2 + 70 + i * ((w - 140) / 8)} cy={-h} r={12} fill={BG} stroke={WH} strokeWidth={4} />)}
      <text x={-w / 2 + 50} y={-h + 70} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} letterSpacing={6}>WAIT LIST</text>
      {rows.map((r, i) => { const e = clamp(q - i); if (e <= 0) return null; const yy = -h + 100 + i * rh + 40; const sk = strike[i] ?? 0; const hv = hl[i] ?? 0; return (
        <g key={i} opacity={e * (1 - sk * 0.55)}>
          {hv > 0 && <rect x={-w / 2 + 34} y={yy - 40} width={(w - 68) * hv} height={56} rx={10} fill={WH} opacity={0.16} />}
          <path d={`M${-w / 2 + 40},${yy + 22} H${w / 2 - 40}`} stroke={G3} strokeWidth={2} />
          <text x={-w / 2 + 50} y={yy} fontFamily={SANS} fontSize={28} fontWeight={700} fill={G1} letterSpacing={2}>{r[0]}</text>
          <text x={-w / 2 + 240} y={yy} fontFamily={SANS} fontSize={30} fontWeight={800} fill={WH} letterSpacing={2}>{r[1]}</text>
          <text x={w / 2 - 50} y={yy} fontFamily={SANS} fontSize={30} fontWeight={800} fill={WH} textAnchor="end">{r[2]}</text>
          {sk > 0 && <path d={`M${-w / 2 + 40},${yy - 10} H${-w / 2 + 40 + (w - 80) * sk}`} stroke={WH} strokeWidth={5} strokeLinecap="round" />}
        </g>); })}
    </g>
  );
};
/* an hourglass that turns (flip 0..1 = one half-turn) with sand fraction q (top -> bottom) */
const Hourglass: React.FC<{x: number; y: number; q: number; flip?: number; s?: number}> = ({x, y, q, flip = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${flip * 180}) scale(${s})`}>
    <rect x={-130} y={-230} width={260} height={28} rx={10} fill={BG} stroke={WH} strokeWidth={5} /><rect x={-130} y={202} width={260} height={28} rx={10} fill={BG} stroke={WH} strokeWidth={5} />
    <path d="M-100,-200 C-100,-60 -14,-30 -14,0 C-14,30 -100,60 -100,200 H100 C100,60 14,30 14,0 C14,-30 100,-60 100,-200 Z" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
    <clipPath id="hgt"><path d="M-92,-196 C-92,-60 -10,-30 -10,0 H10 C10,-30 92,-60 92,-196 Z" /></clipPath>
    <clipPath id="hgb"><path d="M-10,0 C-10,30 -92,60 -92,196 H92 C92,60 10,30 10,0 Z" /></clipPath>
    <g clipPath="url(#hgt)"><rect x={-100} y={-196 + 196 * q} width={200} height={200} fill={WH} opacity={0.85} /></g>
    <g clipPath="url(#hgb)"><path d={`M-100,196 L-100,${196 - 150 * q} L0,${196 - 190 * q} L100,${196 - 150 * q} L100,196 Z`} fill={WH} opacity={0.85} /></g>
    {q > 0.02 && q < 0.98 && <path d="M0,0 V150" stroke={WH} strokeWidth={3} strokeDasharray="4 6" strokeDashoffset={-q * 400} />}
    {[-122, 122].map((dx) => <rect key={dx} x={dx - 7} y={-206} width={14} height={412} rx={7} fill={BG} stroke={WH} strokeWidth={3.5} />)}
  </g>
);
/* a glass jar that fills with coins (n shown) */
const Jar: React.FC<{x: number; n: number; glow?: number}> = ({x, n, glow = 0}) => (
  <g>
    {glow > 0 && <ellipse cx={x} cy={GY - 170} rx={260} ry={240} fill="url(#halo)" opacity={glow} />}
    {range(Math.floor(n)).map((i) => <Coin key={i} x={x - 90 + (i % 5) * 45 + (Math.floor(i / 5) % 2) * 22} y={GY - 28 - Math.floor(i / 5) * 36} r={20} />)}
    <path d={`M${x - 140},${GY - 330} V${GY - 24} Q${x - 140},${GY} ${x - 116},${GY} H${x + 116} Q${x + 140},${GY} ${x + 140},${GY - 24} V${GY - 330}`} fill="none" stroke={WH} strokeWidth={6} strokeLinejoin="round" />
    <rect x={x - 156} y={GY - 362} width={312} height={34} rx={10} fill={BG} stroke={WH} strokeWidth={5} />
    <path d={`M${x - 116},${GY - 300} V${GY - 120}`} stroke={WH} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
  </g>
);
/* dust that a thing dissolves into */
const Dust: React.FC<{x: number; y: number; q: number; n?: number; seed?: number}> = ({x, y, q, n = 16, seed = 0}) => q <= 0 || q >= 1 ? null : (
  <g>{range(n).map((i) => { const a = hash(i + seed) * Math.PI * 2, r = 30 + hash(i + seed + 3) * 120; return <circle key={i} cx={x + Math.cos(a) * r * q} cy={y + Math.sin(a) * r * q * 0.6 - q * 120 * hash(i + seed + 7)} r={2 + hash(i + seed + 9) * 3} fill={WH} opacity={(1 - q) * 0.9} />; })}</g>
);
/* two pause bars */
const Pause: React.FC<{x: number; y: number; e: number}> = ({x, y, e}) => e <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    <circle r={300} fill="url(#halo)" opacity={0.7} />
    <circle r={210} fill="none" stroke={WH} strokeWidth={6} />
    {[-58, 58].map((dx) => <rect key={dx} x={dx - 30} y={-100} width={60} height={200} rx={16} fill={WH} />)}
  </g>
);

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const LIST: [string, string, string][] = [['MON', 'TRAINERS', '£64'], ['MON', 'LAMP', '£38'], ['TUE', 'HOODIE', '£45'], ['WED', 'GADGET', '£29']];
const D: Record<string, React.FC<DP>> = {
  /* it's late, you're scrolling, something's already in your basket */
  late: ({k, d, ev}) => { const a = E(ev, 0, 0.5), b = E(ev, 1, d * 0.45), c = E(ev, 2, d * 0.8); return (
    <g><Moon x={CX + 560} y={210} o={p(k, 0, 0.8)} />
      <Spot x={CX - 60} w={300} o={0.5} />
      <Table x={CX - 60} />
      <Phone x={CX - 60} y={GY - 425} s={0.8} q={p(k, b, d + 0.6, lin) * 1.5} glow={p(k, a, a + 0.6)} badge={p(k, c, c + 0.4, back)} />
      <text x={CX - 520} y={GY - 360} fontFamily={SANS} fontSize={96} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, a, a + 0.5)}>{k < a + 1.2 ? '23:47' : '23:48'}</text>
      <Lbl x={CX - 520} y={GY - 300} s={20} o={p(k, a + 0.2, a + 0.6)}>STILL SCROLLING</Lbl>
      <Pop x={CX + 240} y={GY - 560} text="IN YOUR BASKET" k={k} at={c + 0.2} dark s={20} />
    </g>); },
  /* you don't need it. but: on sale, one tap, here tomorrow */
  excuses: ({k, d, ev}) => { const a = E(ev, 0, d * 0.35), b = E(ev, 1, d * 0.55), c = E(ev, 2, d * 0.8); const pulse = 0.5 + 0.5 * Math.sin(k * 6); return (
    <g><Spot x={CX} w={360} />
      <Phone x={CX} y={GY - 300} s={1.1} btn={p(k, 0.1, 0.5)} glow={0.6 + 0.3 * pulse} />
      <Pop x={CX - 430} y={GY - 520} text="−30% TONIGHT" k={k} at={a} s={22} />
      <Pop x={CX + 430} y={GY - 400} text="ONE TAP" k={k} at={b} s={22} />
      <Pop x={CX - 400} y={GY - 200} text="HERE TOMORROW" k={k} at={c} s={22} />
      <Pop x={CX + 380} y={GY - 680} text="NEED IT?" k={k} at={0.3} dark s={18} />
    </g>); },
  /* so you buy it, and by Thursday you've forgotten why */
  parcel: ({k, d, ev}) => { const a = E(ev, 0, 0.3), th = E(ev, 1, d * 0.5), f = E(ev, 2, d * 0.8); const drop = p(k, a + 0.2, a + 0.8, Easing.bezier(0.5, 0, 0.75, 0)); const land = k > a + 0.8; return (
    <g><Spot x={CX - 300} w={300} />
      <Burst x={CX - 300} y={GY - 300} e={p(k, a, a + 0.8, lin)} r={140} />
      <Parcel x={CX - 300} y={lerp(-200, GY, drop) + (land ? Math.sin((k - a - 0.8) * 14) * 8 * Math.exp(-(k - a - 0.8) * 5) : 0)} o={p(k, a + 0.1, a + 0.3)} />
      <CalPage x={CX + 380} y={GY - 330} day="THU" o={p(k, th - 0.3, th + 0.2)} />
      <text x={CX - 300} y={GY - 300} fontFamily={SANS} fontSize={120} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, f - 0.3, f + 0.1)}>?</text>
      <Dust x={CX - 300} y={GY - 120} q={p(k, f + 0.2, f + 1.6, lin)} n={14} seed={4} />
    </g>); },
  /* not a money problem, a timing problem: decided in about ten seconds */
  timer: ({k, d, ev}) => { const a = E(ev, 0, 0.3), b = E(ev, 1, d * 0.4), c = E(ev, 2, d * 0.75); const q = p(k, b, c + 0.6, lin); return (
    <g><Spot x={CX} w={420} />
      <g opacity={1 - p(k, b - 0.2, b + 0.3)}><Coin x={CX - 420} y={GY - 380} r={70} /><path d={`M${CX - 500},${GY - 460} L${CX - 340},${GY - 300}`} stroke={WH} strokeWidth={10} strokeLinecap="round" strokeDasharray={240} strokeDashoffset={240 * (1 - p(k, a + 0.2, a + 0.6))} /></g>
      <g transform={`translate(0 ${(1 - p(k, b - 0.3, b + 0.3, back)) * 80})`} opacity={p(k, b - 0.3, b + 0.1)}><Stopwatch x={CX} y={GY - 300} q={q * (10 / 60)} num={`0:${String(Math.min(10, Math.floor(q * 10.99))).padStart(2, '0')}`} /></g>
      <Pop x={CX + 420} y={GY - 520} text="10 SECONDS" k={k} at={c + 0.1} dark s={24} />
    </g>); },
  /* if it wasn't planned, I don't buy it the day I see it: the gate drops in front of the basket */
  gate: ({k, d, ev}) => { const a = E(ev, 0, d * 0.45), b = E(ev, 1, d * 0.75); const roll = p(k, 0.1, a, inOut); return (
    <g><Spot x={CX} w={480} />
      <Basket x={lerp(CX - 760, CX - 380, roll)} y={GY} s={0.9} />
      <Gate x={CX - 180} shut={p(k, a, a + 0.6, back)} />
      <Pop x={CX + 130} y={GY - 360} text="NOT TODAY" k={k} at={b} dark s={26} />
      <Pop x={CX - 380} y={GY - 330} text="UNPLANNED" k={k} at={0.4} s={18} />
    </g>); },
  /* it goes on a list instead: the date, the price */
  list: ({k, d, ev}) => { const a = E(ev, 0, 0.4), b = E(ev, 1, d * 0.55), c = E(ev, 2, d * 0.75); const rows = clamp((k - a) / 0.55, 0, 4); return (
    <g><Spot x={CX} w={480} />
      <g transform={`translate(0 ${(1 - p(k, 0, 0.6, ease)) * 300})`}><Notepad x={CX} y={GY - 20} rows={LIST} q={rows} hl={[p(k, b, b + 0.4) * 0.22, 0, 0, 0]} /></g>
      <Pop x={CX - 260} y={GY - 560} text="DATE" k={k} at={b} s={20} />
      <Pop x={CX + 280} y={GY - 560} text="PRICE" k={k} at={c} s={20} />
    </g>); },
  /* then I wait two days; if I still want it, I buy it; no guilt */
  wait: ({k, d, ev}) => { const a = E(ev, 0, 0.3), two = E(ev, 1, d * 0.3), st = E(ev, 2, d * 0.6), ng = E(ev, 3, d * 0.85); const f1 = p(k, two + 0.45, two + 0.85, inOut); const sand = k < two + 0.45 ? p(k, a - 0.6, two + 0.45, lin) : p(k, two + 0.85, st + 1.2, lin); return (
    <g><Spot x={CX - 260} w={340} />
      <Hourglass x={CX - 260} y={GY - 260} q={sand} flip={f1} s={0.95} />
      <Lbl x={CX - 260} y={GY - 560} s={26} c={WH} o={p(k, two, two + 0.4)}>{k < two + 0.85 ? 'DAY 1' : 'DAY 2'}</Lbl>
      <g opacity={p(k, st - 0.2, st + 0.3)}><Parcel x={CX + 330} y={GY} s={0.9} /></g>
      <Tick x={CX + 330} y={GY - 260} e={p(k, st + 0.4, st + 0.8)} s={2} />
      <Pop x={CX + 330} y={GY - 420} text="STILL WANT IT? BUY IT." k={k} at={st + 0.3} s={20} />
      <Pop x={CX + 330} y={GY - 530} text="NO GUILT" k={k} at={ng} dark s={22} />
    </g>); },
  /* most of the list stops mattering: the urge fades, the money stays */
  fade: ({k, d, ev}) => { const a = E(ev, 0, d * 0.3), u = E(ev, 1, d * 0.6), m = E(ev, 2, d * 0.85); const strikes = [0, 1, 2, 3].map((i) => i === 1 ? 0 : p(k, a + i * 0.35, a + i * 0.35 + 0.45, inOut)); return (
    <g><Spot x={CX - 300} w={380} /><Spot x={CX + 520} w={260} o={p(k, u, u + 0.4)} />
      <g transform={`translate(${CX - 300} ${GY - 20}) scale(0.8) translate(${-(CX - 300)} ${-(GY - 20)})`}><Notepad x={CX - 300} y={GY - 20} rows={LIST} q={4} strike={strikes} /></g>
      <Jar x={CX + 520} n={Math.min(15, 15 * p(k, u, m + 0.6, lin))} glow={0.3 + 0.4 * p(k, m, m + 0.6)} />
      {range(3).map((i) => { const t0 = u + i * 0.4, q = clamp((k - t0) / 0.6); return q > 0 && q < 1 ? <Coin key={i} x={lerp(CX - 120, CX + 520, q)} y={lerp(GY - 300 + i * 80, GY - 300, q) - Math.sin(q * Math.PI) * 160} r={22} /> : null; })}
      <Pop x={CX + 520} y={GY - 450} text="MONEY STAYS" k={k} at={m + 0.1} dark s={22} />
    </g>); },
  /* try it for a month: write down everything you didn't buy, add it up */
  tally: ({k, d, ev}) => { const a = E(ev, 0, d * 0.25), b = E(ev, 1, d * 0.5), c = E(ev, 2, d * 0.8); const items = [64, 45, 29, 52, 24]; const nOn = clamp((k - b + 0.3) / 0.24, 0, items.length); const total = items.slice(0, Math.floor(nOn)).reduce((x, y) => x + y, 0); const add = p(k, c - 0.25, c + 0.35, inOut); return (
    <g><Spot x={CX - 300} w={340} /><Spot x={CX + 380} w={300} o={p(k, c, c + 0.4)} />
      <g opacity={p(k, 0, 0.5)}><CalPage x={CX - 620} y={GY - 450} day="30" /><Lbl x={CX - 620} y={GY - 200} s={18} o={p(k, a, a + 0.4)}>DAYS</Lbl></g>
      {items.map((v, i) => { const e = clamp(nOn - i); if (e <= 0) return null; const y = GY - 520 + i * 92; return (
        <g key={i} opacity={e} transform={`translate(${(1 - e) * 60 + add * (CX + 380 - (CX - 220)) * 0.0} 0)`}>
          <rect x={CX - 400} y={y - 36} width={360} height={70} rx={14} fill={BG} stroke={WH} strokeWidth={4} opacity={1 - add * 0.5} />
          <text x={CX - 370} y={y + 10} fontFamily={SANS} fontSize={22} fontWeight={700} fill={G1} letterSpacing={4}>DIDN'T BUY</text>
          <text x={CX - 70} y={y + 12} fontFamily={SANS} fontSize={32} fontWeight={800} fill={WH} textAnchor="end">{`£${v}`}</text>
        </g>); })}
      <path d={`M${CX - 20},${GY - 300} H${CX + 140}`} stroke={WH} strokeWidth={6} strokeLinecap="round" opacity={add} /><path d={`M${CX + 110},${GY - 326} l34,26 l-34,26`} fill="none" stroke={WH} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={add} />
      <text x={CX + 380} y={GY - 270} fontFamily={SANS} fontSize={140} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={add}>{`£${fmt(lerp(0, total, add))}`}</text>
      <Lbl x={CX + 380} y={GY - 200} s={22} o={add}>KEPT THIS MONTH</Lbl>
    </g>); },
  /* it's not a sacrifice, it's just a pause */
  pause: ({k, d, ev}) => { const a = E(ev, 0, d * 0.3), b = E(ev, 1, d * 0.7); return (
    <g><Spot x={CX} w={420} />
      <g opacity={1 - p(k, b - 0.3, b)}><Pop x={CX} y={GY - 420} text="SACRIFICE" k={k} at={a} s={26} /><path d={`M${CX - 160},${GY - 420} H${CX + 160}`} stroke={WH} strokeWidth={7} strokeLinecap="round" strokeDasharray={320} strokeDashoffset={320 * (1 - p(k, a + 0.5, a + 0.9))} /></g>
      <Pause x={CX} y={GY - 330} e={p(k, b - 0.1, b + 0.5, back)} />
    </g>); },
  /* don't decide with your thumb, give it two days: the phone sleeps beside a turning hourglass (under the closing line) */
  final: ({k}) => (
    <g><Spot x={CX} w={380} /><Moon x={CX + 640} y={200} o={0.6} />
      <Phone x={CX - 780} y={GY - 150} s={0.48} dim={p(k, 0.2, 1.2, inOut)} glow={0.5} />
      <Hourglass x={CX + 780} y={GY - 150} q={p(k, 0.3, 4.0, lin)} s={0.48} />
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "DON'T DECIDE WITH YOUR THUMB.|GIVE IT TWO DAYS.";
const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon5: React.FC<{audio?: string}> = ({audio}) => {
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
