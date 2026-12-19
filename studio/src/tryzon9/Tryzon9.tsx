import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * EVERY PRICE HAS A SECOND TAG: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos: white line art on black, faint dot grid, vignette, soft spotlight cones, objects on one
 * ground line, small letter-spaced caps headline, rounded pill tags, one slide transition, a big letter-spaced closing line,
 * MORE ON @THEMHOS end card. The glowing figure appears in a few scenes.
 * New props: a price tag that flips over to show hours, a trainer, a clock that sweeps hours, a takeaway bag, a timer, a phone,
 * working-day blocks, a calculator, a mattress, a course laptop, calendar pages, a forgettable gift, a balance scale, hour blocks.
 * Story: trainers cost £60, at £12 an hour that's five hours of your life; we see a number, not the time; every price has a second
 * tag, hours; a takeaway is three hours gone in twenty minutes; a phone is two working weeks; divide the price by what you take
 * home an hour; some things pass, others don't; you don't have to stop spending, just know what you're trading.
 */
const TLD = TL as any;
export const TRYZON9_SECONDS: number = TLD.duration;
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
/* a price tag on a string; `flip` 0..1 turns it over to show the back (hours) */
const Tag: React.FC<{x: number; y: number; front: string; backTxt?: string; flip?: number; s?: number; o?: number; swing?: number; hot?: boolean}> = ({x, y, front, backTxt = '', flip = 0, s = 1, o = 1, swing = 0, hot}) => {
  const sx = Math.cos(flip * Math.PI);
  const showBack = flip > 0.5;
  const txt = showBack ? backTxt : front;
  const lit = hot && showBack;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
      <path d="M0,-70 C-10,-40 10,-30 0,-4" fill="none" stroke={G1} strokeWidth={3} />
      <g transform={`scale(${Math.max(0.04, Math.abs(sx))} 1)`}>
        {lit && <circle cx={0} cy={70} r={190} fill="url(#halo)" />}
        <path d="M-120,10 L-80,-20 H120 V140 H-80 L-120,110 Z" fill={lit ? WH : BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
        <circle cx={-84} cy={60} r={10} fill={BG} stroke={WH} strokeWidth={3} />
        <text x={28} y={78} fontFamily={SANS} fontSize={txt.length > 5 ? 30 : txt.length > 3 ? 38 : 50} fontWeight={800} fill={lit ? BG : WH} textAnchor="middle" letterSpacing={3}>{txt}</text>
      </g>
    </g>
  );
};
/* a trainer, side view */
const Shoe: React.FC<{x: number; y?: number; s?: number; o?: number}> = ({x, y = GY, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-180,0 H180 C200,0 200,-40 170,-50 L60,-80 L10,-150 H-120 C-150,-150 -170,-120 -175,-80 Z" />
    <path d="M-180,-24 H190" fill="none" strokeWidth={3} />
    {[0, 1, 2].map((i) => <line key={i} x1={-40 + i * 30} y1={-140 + i * 16} x2={-10 + i * 30} y2={-120 + i * 16} strokeWidth={3} />)}
    <path d="M-120,-60 C-60,-70 20,-56 90,-62" fill="none" strokeWidth={3} opacity={0.6} />
  </g>
);
/* a clock face; `h` hours swept (0..12) as a filled wedge */
const Clock: React.FC<{x: number; y: number; r?: number; h: number; o?: number; spin?: number}> = ({x, y, r = 90, h, o = 1, spin = 0}) => {
  const a = (clamp(h / 12) * 360 - 90) * Math.PI / 180;
  const large = h > 6 ? 1 : 0;
  const ha = (spin * 360 - 90) * Math.PI / 180;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <circle r={r} fill={BG} stroke={WH} strokeWidth={SW} />
      {h > 0.02 && (h >= 11.98 ? <circle r={r - 12} fill={WH} opacity={0.35} /> : <path d={`M0,0 L0,${-(r - 12)} A${r - 12},${r - 12} 0 ${large} 1 ${Math.cos(a) * (r - 12)},${Math.sin(a) * (r - 12)} Z`} fill={WH} opacity={0.35} />)}
      {range(12).map((i) => { const b = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.cos(b) * (r - 10)} y1={Math.sin(b) * (r - 10)} x2={Math.cos(b) * (r - 2)} y2={Math.sin(b) * (r - 2)} stroke={WH} strokeWidth={3} />; })}
      <line x1={0} y1={0} x2={Math.cos(a) * (r * 0.6)} y2={Math.sin(a) * (r * 0.6)} stroke={WH} strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={0} x2={Math.cos(ha) * (r * 0.8)} y2={Math.sin(ha) * (r * 0.8)} stroke={G1} strokeWidth={3} strokeLinecap="round" />
      <circle r={7} fill={WH} />
    </g>
  );
};
/* a takeaway bag with handles; `empty` 0..1 crumples it */
const Bag: React.FC<{x: number; s?: number; o?: number; empty?: number}> = ({x, s = 1, o = 1, empty = 0}) => {
  const hgt = 230 * (1 - 0.55 * empty);
  return (
    <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
      <path d={`M-110,0 L-125,${-hgt} H125 L110,0 Z`} />
      <path d={`M-60,${-hgt} C-60,${-hgt - 70} 60,${-hgt - 70} 60,${-hgt}`} fill="none" />
      {empty < 0.5 && range(3).map((i) => <path key={i} d={`M${-30 + i * 30},${-hgt - 20} c-10,-20 10,-30 0,-50`} fill="none" stroke={G1} strokeWidth={3} opacity={0.7} />)}
      <rect x={-50} y={-hgt * 0.6} width={100} height={46} rx={23} fill={BG} strokeWidth={3} />
      <text x={0} y={-hgt * 0.6 + 31} fontFamily={SANS} fontSize={20} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={4}>FOOD</text>
    </g>
  );
};
/* a small timer badge */
const Timer: React.FC<{x: number; y: number; k: number; label: string; o?: number}> = ({x, y, k, label, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <circle r={52} fill={BG} stroke={WH} strokeWidth={SW} />
    <circle r={40} fill="none" stroke={WH} strokeWidth={8} strokeDasharray={251} strokeDashoffset={251 * (1 - clamp(k))} transform="rotate(-90)" opacity={0.7} />
    <rect x={-10} y={-66} width={20} height={12} rx={3} fill={WH} />
    <text y={92} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{label}</text>
  </g>
);
/* a phone on a stand */
const Phone: React.FC<{x: number; s?: number; o?: number; glow?: number}> = ({x, s = 1, o = 1, glow = 0}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW}>
    {glow > 0 && <circle cx={0} cy={-200} r={220} fill="url(#halo)" stroke="none" opacity={glow} />}
    <path d="M-50,0 h100 M-20,0 L-30,-40 M20,0 L30,-40" fill="none" strokeLinecap="round" />
    <rect x={-95} y={-390} width={190} height={350} rx={30} />
    <rect x={-78} y={-370} width={156} height={300} rx={16} strokeWidth={2} opacity={0.6} />
    <line x1={-24} y1={-58} x2={24} y2={-58} strokeWidth={4} strokeLinecap="round" />
  </g>
);
/* working days: rows of day blocks that fill one by one; n = blocks filled */
const Days: React.FC<{x: number; y: number; n: number; total?: number; o?: number}> = ({x, y, n, total = 10, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {range(total).map((i) => { const r = Math.floor(i / 5), c = i % 5, q = clamp(n - i); return (
      <g key={i} transform={`translate(${(c - 2) * 86} ${r * 86})`}>
        <rect x={-36} y={-36} width={72} height={72} rx={12} fill={BG} stroke={WH} strokeWidth={3} opacity={0.6 + 0.4 * q} />
        {q > 0 && <rect x={-36} y={36 - 72 * q} width={72} height={72 * q} rx={12} fill={WH} opacity={0.75} />}
        <text y={10} fontFamily={SANS} fontSize={22} fontWeight={800} fill={q > 0.6 ? BG : G1} textAnchor="middle">{['M', 'T', 'W', 'T', 'F'][c]}</text>
      </g>); })}
  </g>
);
/* a calculator showing a sum that types itself */
const Calc: React.FC<{x: number; s?: number; o?: number; txt: string; k: number; res?: string; rk?: number}> = ({x, s = 1, o = 1, txt, k, res = '', rk = 0}) => {
  const shown = txt.slice(0, Math.floor(clamp(k) * txt.length));
  return (
    <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW}>
      {rk > 0 && <circle cx={0} cy={-260} r={260} fill="url(#halo)" stroke="none" opacity={rk} />}
      <rect x={-190} y={-470} width={380} height={470} rx={34} />
      <rect x={-160} y={-440} width={320} height={110} rx={14} strokeWidth={3} />
      <text x={145} y={rk > 0.5 ? -400 : -370} fontFamily={SANS} fontSize={rk > 0.5 ? 26 : 40} fontWeight={700} fill={G1} stroke="none" textAnchor="end">{shown}</text>
      {rk > 0.5 && <text x={145} y={-350} fontFamily={SANS} fontSize={50} fontWeight={800} fill={WH} stroke="none" textAnchor="end">{res}</text>}
      {range(12).map((i) => <rect key={i} x={-150 + (i % 4) * 78} y={-300 + Math.floor(i / 4) * 92} width={62} height={72} rx={14} strokeWidth={3} opacity={0.7} />)}
    </g>
  );
};
/* a mattress (soft rounded slab on short legs) */
const Mattress: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-170,0 v-24 M170,0 v-24" />
    <rect x={-200} y={-130} width={400} height={106} rx={40} />
    {range(5).map((i) => <circle key={i} cx={-140 + i * 70} cy={-77} r={5} fill={WH} stroke="none" opacity={0.6} />)}
    <rect x={-170} y={-170} width={120} height={46} rx={22} />
  </g>
);
/* a course: a laptop with a play button */
const Course: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-200,0 H200 L170,-26 H-170 Z" />
    <rect x={-150} y={-230} width={300} height={200} rx={14} />
    <path d="M-20,-170 L36,-130 L-20,-90 Z" fill={WH} stroke="none" />
  </g>
);
/* a calendar page (day name, big) */
const Page: React.FC<{x: number; y: number; day: string; s?: number; o?: number; rot?: number; dim?: boolean}> = ({x, y, day, s = 1, o = 1, rot = 0, dim}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o} fill={BG} stroke={dim ? G2 : WH} strokeWidth={SW}>
    <rect x={-120} y={-280} width={240} height={280} rx={18} />
    <rect x={-120} y={-280} width={240} height={70} rx={18} fill={dim ? G3 : WH} />
    {[-70, 70].map((cx) => <circle key={cx} cx={cx} cy={-280} r={10} fill={BG} />)}
    <text x={0} y={-120} fontFamily={SANS} fontSize={64} fontWeight={800} fill={dim ? G2 : WH} stroke="none" textAnchor="middle" letterSpacing={6}>{day}</text>
  </g>
);
/* a gadget nobody remembers: a small box with a bow */
const Gift: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-80} y={-130} width={160} height={130} rx={8} /><line x1={0} y1={-130} x2={0} y2={0} />
    <path d="M0,-130 C-40,-180 -70,-140 0,-130 C70,-140 40,-180 0,-130" fill="none" />
  </g>
);
/* a balance scale; tilt -1..1 (positive = right side down) */
const Scale: React.FC<{x: number; tilt: number; o?: number; left: React.ReactNode; right: React.ReactNode}> = ({x, tilt, o = 1, left, right}) => {
  const a = tilt * 12, rad = a * Math.PI / 180, L = 300;
  const ly = -Math.sin(rad) * L, ry = Math.sin(rad) * L;
  return (
    <g opacity={o} transform={`translate(${x} ${GY})`} stroke={WH} strokeWidth={SW} fill="none" strokeLinecap="round">
      <path d="M-80,0 h160 M0,0 V-420" />
      <circle cx={0} cy={-430} r={14} fill={BG} />
      <line x1={-Math.cos(rad) * L} y1={-430 + ly} x2={Math.cos(rad) * L} y2={-430 + ry} />
      {[[-Math.cos(rad) * L, -430 + ly, left], [Math.cos(rad) * L, -430 + ry, right]].map(([px, py, ch], i) => (
        <g key={i} transform={`translate(${px} ${py})`}>
          <path d="M0,0 L-90,150 M0,0 L90,150" strokeWidth={2.5} opacity={0.7} />
          <path d="M-110,150 H110 C100,180 -100,180 -110,150 Z" fill={BG} />
          <g transform="translate(0 150)">{ch as React.ReactNode}</g>
        </g>
      ))}
    </g>
  );
};
const HourBlock: React.FC<{n: number}> = ({n}) => (
  <g>{range(n).map((i) => <g key={i} transform={`translate(${(i % 3 - 1) * 56} ${-28 - Math.floor(i / 3) * 52})`}><rect x={-24} y={-22} width={48} height={44} rx={8} fill={BG} stroke={WH} strokeWidth={3} /><text y={8} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} stroke="none" textAnchor="middle">1h</text></g>)}</g>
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

/* something falling: from y0 to rest at y1 with a little bounce, starting at t0 */
const fall = (k: number, t0: number, y0: number, y1: number, dur = 0.55) => {
  if (k < t0) return y0;
  const q = clamp((k - t0) / dur);
  const b = k > t0 + dur ? Math.abs(Math.sin((k - t0 - dur) * 14)) * Math.exp(-(k - t0 - dur) * 7) * 22 : 0;
  return lerp(y0, y1, q * q) - b;
};
const Cross: React.FC<{x: number; y: number; e: number; r?: number}> = ({x, y, e, r = 90}) => e <= 0 ? null : (
  <g stroke={WH} strokeWidth={8} strokeLinecap="round"><line x1={x - r} y1={y - r} x2={x - r + 2 * r * clamp(e * 2)} y2={y - r + 2 * r * clamp(e * 2)} />{e > 0.5 && <line x1={x + r} y1={y - r} x2={x + r - 2 * r * clamp(e * 2 - 1)} y2={y - r + 2 * r * clamp(e * 2 - 1)} />}</g>
);
const sway = (k: number, a = 4) => Math.sin(k * 2.2) * a;

const D: Record<string, React.FC<DP>> = {
  /* trainers cost sixty pounds; at twelve an hour, that's five hours of your life */
  shoe: ({k, d, ev}) => { const sx = E(ev, 0, d * 0.2), tw = E(ev, 1, d * 0.5), fv = E(ev, 2, d * 0.8); return (
    <g><Spot x={CX - 200} w={360} /><Spot x={CX + 420} w={220} o={p(k, tw - 0.3, tw)} />
      <Shoe x={CX - 200} y={fall(k, 0.1, GY - 300, GY)} o={p(k, 0, 0.3)} />
      <Tag x={CX + 40} y={GY - 330} front="£60" backTxt="5 HRS" flip={p(k, fv - 0.3, fv + 0.2, inOut)} o={p(k, sx - 0.3, sx)} swing={sway(k)} hot />
      <Pop x={CX + 420} y={GY - 360} text="£12 / HOUR" k={k} at={tw} dark s={20} />
      <Clock x={CX + 420} y={GY - 180} r={80} h={5 * p(k, fv, fv + 1.2, inOut)} spin={k * 0.5} o={p(k, tw - 0.2, tw + 0.2)} />
      <Fig x={lerp(CX - 900, CX - 560, p(k, 0, 1.0))} y={GY} pose={k < 1.0 ? 'walk' : k > fv + 0.4 ? 'think' : 'stand'} k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* we see a number, not the time behind it */
  number: ({k, d, ev}) => { const nb = E(ev, 0, d * 0.1), nm = E(ev, 1, d * 0.55), tm = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX} w={440} />
      <Clock x={CX + 80} y={GY - 380} r={170} h={12 * p(k, tm - 0.3, tm + 0.8)} spin={k * 0.3} o={0.25 + 0.75 * p(k, tm - 0.3, tm + 0.2)} />
      <Tag x={CX - 60} y={GY - 320} front="£" flip={0} s={1.2} o={p(k, nb, nb + 0.4)} swing={sway(k)} />
      <Pop x={CX - 60} y={GY - 450} text="A NUMBER" k={k} at={nm} out={tm} dark s={22} />
      <Pop x={CX + 80} y={GY - 600} text="THE TIME BEHIND IT" k={k} at={tm} dark s={20} />
      <Fig x={CX - 560} y={GY} pose="think" k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* every price has a second tag: hours */
  second: ({k, d, ev}) => { const sc = E(ev, 0, d * 0.4), hr = E(ev, 1, d * 0.8); const sep = p(k, sc - 0.2, sc + 0.5, inOut); return (
    <g><Spot x={CX - 160} w={260} /><Spot x={CX + 200} w={260} o={sep} />
      <Tag x={CX - 40 - sep * 140} y={GY - 330} front="PRICE" s={1} swing={sway(k)} o={p(k, 0, 0.3)} />
      <Tag x={CX - 40 + sep * 220} y={GY - 300 + (1 - sep) * 30} front="HOURS" s={1} swing={-sway(k, 5)} o={sep} hot={false} />
      <Burst x={CX + 200} y={GY - 230} e={p(k, hr, hr + 0.6, lin)} r={150} />
      <g opacity={p(k, hr, hr + 0.3)}><Lbl x={CX + 200} y={GY - 60} s={20}>THE SECOND TAG</Lbl></g>
    </g>); },
  /* a forty-pound takeaway: over three hours of work, gone in twenty minutes */
  takeaway: ({k, d, ev}) => { const ta = E(ev, 0, d * 0.1), th = E(ev, 1, d * 0.4), gn = E(ev, 2, d * 0.7), tw = E(ev, 3, d * 0.85); return (
    <g><Spot x={CX - 300} w={300} /><Spot x={CX + 380} w={260} />
      <Bag x={CX - 300} o={p(k, ta - 0.3, ta)} empty={p(k, gn + 0.2, tw + 0.8, inOut)} />
      <Tag x={CX - 60} y={GY - 390} front="£40" backTxt="3+ HRS" flip={p(k, th - 0.3, th + 0.2, inOut)} s={0.85} swing={sway(k)} o={p(k, ta, ta + 0.3)} hot />
      <Days x={CX + 380} y={GY - 300} n={p(k, th, th + 1, lin) * 3.3} total={5} o={p(k, th - 0.3, th) * (1 - p(k, gn - 0.2, gn + 0.1))} />
      <Timer x={CX + 380} y={GY - 180} k={p(k, gn, tw + 0.6, lin)} label="20 MIN" o={p(k, gn - 0.1, gn + 0.2)} />
    </g>); },
  /* a thousand-pound phone: more than two working weeks */
  phone: ({k, d, ev}) => { const ph = E(ev, 0, d * 0.15), wk = E(ev, 1, d * 0.6); return (
    <g><Spot x={CX - 420} w={260} /><Spot x={CX + 260} w={460} o={p(k, wk - 0.6, wk)} />
      <Phone x={CX - 420} o={p(k, 0, 0.3)} glow={0.5} s={0.9} />
      <Tag x={CX - 200} y={GY - 430} front="£1,000" s={0.8} swing={sway(k)} o={p(k, ph - 0.2, ph + 0.2)} />
      <Days x={CX + 260} y={GY - 340} n={p(k, wk - 0.6, wk + 1.2, lin) * 10.4} total={10} o={p(k, wk - 0.9, wk - 0.5)} />
      <Pop x={CX + 260} y={GY - 460} text="2 WORKING WEEKS" k={k} at={wk + 0.6} dark s={20} />
    </g>); },
  /* before I buy anything, I divide the price by what I take home an hour */
  divide: ({k, d, ev}) => { const st = E(ev, 0, d * 0.1), by = E(ev, 1, d * 0.4), dv = E(ev, 2, d * 0.6), hm = E(ev, 3, d * 0.85); return (
    <g><Spot x={CX + 160} w={360} />
      <Calc x={CX + 160} s={0.95} o={p(k, st - 0.2, st + 0.2)} txt="£60 / £12" k={p(k, dv - 0.2, hm + 0.3, lin)} res="= 5 HRS" rk={p(k, hm + 0.3, hm + 0.7)} />
      <Fig x={CX - 300} y={GY} pose={k > dv - 0.3 ? 'point' : 'think'} k={k} o={p(k, 0, 0.4)} />
      <Tag x={CX - 600} y={GY - 360} front="£?" s={0.7} swing={sway(k)} o={p(k, by - 0.2, by + 0.2)} />
    </g>); },
  /* some things pass easily: a good mattress, a course that pays me back */
  pass: ({k, d, ev}) => { const ps = E(ev, 0, d * 0.15), mt = E(ev, 1, d * 0.4), co = E(ev, 2, d * 0.7); return (
    <g><Spot x={CX - 320} w={320} /><Spot x={CX + 340} w={300} o={p(k, co - 0.3, co)} />
      <Mattress x={CX - 320} o={p(k, mt - 0.4, mt)} />
      <Tick x={CX - 320} y={GY - 300} e={p(k, mt + 0.3, mt + 0.7)} s={1.6} />
      <Course x={CX + 340} o={p(k, co - 0.4, co)} />
      <Tick x={CX + 340} y={GY - 330} e={p(k, co + 0.4, co + 0.8)} s={1.6} />
      <Pop x={CX} y={GY - 520} text="WORTH THE HOURS" k={k} at={ps} dark s={20} />
    </g>); },
  /* others don't: not a whole Saturday for something I'll forget by Monday */
  saturday: ({k, d, ev}) => { const ot = E(ev, 0, d * 0.1), sa = E(ev, 1, d * 0.45), fg = E(ev, 2, d * 0.75), mo = E(ev, 3, d * 0.92); const fade = p(k, fg, mo + 0.3); return (
    <g><Spot x={CX - 320} w={300} /><Spot x={CX + 340} w={260} />
      <Page x={CX - 320} y={GY} day="SAT" o={p(k, sa - 0.4, sa)} />
      <Clock x={CX - 320} y={GY - 400} r={70} h={8 * p(k, sa, sa + 1.0, inOut)} spin={k * 0.6} o={p(k, sa - 0.1, sa + 0.2)} />
      <Gift x={CX + 340} s={1.1} o={p(k, ot - 0.3, ot) * (1 - 0.7 * fade)} />
      <Cross x={CX + 340} y={GY - 80} e={p(k, fg - 0.1, fg + 0.5, lin)} r={95} />
      <Page x={CX + 640} y={GY} day="MON" s={0.6} dim o={p(k, mo - 0.3, mo)} rot={6} />
    </g>); },
  /* you don't have to stop spending, just know what you're trading */
  trade: ({k, d, ev}) => { const sp = E(ev, 1, d * 0.35), tr = E(ev, 2, d * 0.85); const bal = p(k, tr - 0.4, tr + 0.8, inOut); const hrs = Math.round(p(k, sp, tr, lin) * 5); return (
    <g><Spot x={CX} w={520} />
      <Scale x={CX} o={p(k, 0, 0.4)} tilt={lerp(-0.8, 0, bal) + Math.sin(k * 3) * 0.03 * (1 - bal)}
        left={<Shoe x={0} y={0} s={0.42} />} right={<HourBlock n={hrs} />} />
      <Pop x={CX} y={GY - 600} text="KNOW THE TRADE" k={k} at={tr} dark s={22} />
    </g>); },
  /* every price has a second tag, and it's measured in hours (under the closing line) */
  final: ({k}) => (
    <g><Spot x={CX} w={320} />
      <Tag x={CX} y={GY - 170 + (1 - p(k, 0, 0.8)) * 60} front="£" backTxt="HOURS" flip={p(k, 1.2, 1.8, inOut)} s={0.8} swing={sway(k, 6)} o={p(k, 0, 0.5)} hot />
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "EVERY PRICE HAS A SECOND TAG.|IT'S MEASURED IN HOURS.";

const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon9: React.FC<{audio?: string}> = ({audio}) => {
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
          {parts.map((ln, j) => <text key={j} opacity={j === 0 ? 1 : p(t, SPLIT2, SPLIT2 + 0.5)} x={CX} y={H / 2 - 60 + j * 90} fontFamily={SANS} fontSize={60} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={12} filter="url(#glow)">{ln}</text>)}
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
