import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * PAY YOURSELF FIRST: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos (the client's 18 references): white line art on black, faint dot grid, vignette,
 * soft spotlight cones, objects on one ground line, small letter-spaced caps headline, rounded pill tags, scene changes
 * every ~2-3 s with one slide transition, a big letter-spaced closing line, MORE ON @THEMHOS end card.
 * Objects only (no figures), no top-right counter (the last two tryzon videos had one).
 * Story: one money jar, one pay day. It drains into rent, bills, food and nights out, so the savings jar at the end of
 * the queue never gets anything. Move the savings jar to the front, switch it to AUTO, and £50 a month becomes £600 a year.
 * Every action happens at the spoken word: event times per scene come from timeline.json (`ev`, seconds from scene start).
 */
const TLD = TL as any;
export const TRYZON3_SECONDS: number = TLD.duration;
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
const House: React.FC<{x: number; y?: number; s?: number; lit?: number; o?: number}> = ({x, y = GY, s = 1, lit = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 && <circle cx={0} cy={-100} r={170} fill="url(#halo)" opacity={lit} />}
    <path d="M-92,0 v-112 l92,-78 l92,78 v112 Z" fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-62} y={-94} width={34} height={30} rx={3} fill={lit > 0.5 ? WH : 'none'} stroke={WH} strokeWidth={3} />
    <rect x={28} y={-94} width={34} height={30} rx={3} fill={lit > 0.5 ? WH : 'none'} stroke={WH} strokeWidth={3} />
    <rect x={-18} y={-58} width={36} height={58} rx={3} fill="none" stroke={WH} strokeWidth={3} />
  </g>
);
const Bulb: React.FC<{x: number; y?: number; s?: number; lit?: number; o?: number}> = ({x, y = GY, s = 1, lit = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 && <circle cx={0} cy={-128} r={190} fill="url(#halo)" opacity={lit} />}
    <rect x={-40} y={-16} width={80} height={16} rx={5} fill={BG} stroke={WH} strokeWidth={4} />
    <rect x={-24} y={-52} width={48} height={36} rx={4} fill={BG} stroke={WH} strokeWidth={4} />
    <path d="M-24,-40 h48 M-24,-28 h48" stroke={WH} strokeWidth={2.5} />
    <path d="M-24,-52 C-24,-74 -58,-94 -58,-132 A58,58 0 1 1 58,-132 C58,-94 24,-74 24,-52 Z" fill={lit > 0.5 ? WH : BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
    {lit <= 0.5 && <path d="M-14,-56 v-46 l8,-16 l8,16 l8,-16 l8,16 v46" fill="none" stroke={G1} strokeWidth={3} strokeLinejoin="round" />}
  </g>
);
const Bag: React.FC<{x: number; y?: number; s?: number; lit?: number; o?: number}> = ({x, y = GY, s = 1, lit = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 && <circle cx={0} cy={-90} r={170} fill="url(#halo)" opacity={lit} />}
    <path d="M-30,-150 l-22,-62 M-2,-150 l10,-74 M22,-150 l30,-52" stroke={WH} strokeWidth={5} strokeLinecap="round" />
    <circle cx={8} cy={-228} r={10} fill={BG} stroke={WH} strokeWidth={3.5} /><ellipse cx={54} cy={-206} rx={16} ry={9} fill={BG} stroke={WH} strokeWidth={3.5} transform="rotate(-30 54 -206)" />
    <path d="M-74,0 l14,-152 h120 l14,152 Z" fill={lit > 0.5 ? WH : BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-30,-152 v-14 a30,22 0 0 1 60,0 v14" fill="none" stroke={WH} strokeWidth={4} />
    <path d="M-50,-110 h100" stroke={lit > 0.5 ? BG : G2} strokeWidth={3} />
  </g>
);
const Drink: React.FC<{x: number; y?: number; s?: number; lit?: number; o?: number; lvl?: number}> = ({x, y = GY, s = 1, lit = 0, o = 1, lvl = 0.9}) => {
  const L = clamp(lvl), ty = -114 - 78 * L, hw = 62 * L;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {lit > 0 && <circle cx={0} cy={-130} r={170} fill="url(#halo)" opacity={lit} />}
      {L > 0.01 && <path d={`M${-hw},${ty} h${hw * 2} L0,-114 Z`} fill={WH} opacity={0.88} />}
      <path d="M-76,-206 h152 l-76,92 Z" fill="none" stroke={WH} strokeWidth={4} strokeLinejoin="round" />
      <path d="M0,-114 v100 M-52,-2 h104" stroke={WH} strokeWidth={4} strokeLinecap="round" />
      <path d="M30,-250 l-34,82" stroke={WH} strokeWidth={3.5} strokeLinecap="round" /><circle cx={-4} cy={-172} r={11} fill={BG} stroke={WH} strokeWidth={3.5} />
    </g>
  );
};
const Padlock: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(k * 4)}>
    <path d={`M-18,${-4 - 22 * (1 - k)} v-16 a18,18 0 0 1 36,0 v${16 + 22 * (1 - k) * 0}`} transform={`translate(0 ${0})`} fill="none" stroke={WH} strokeWidth={6} />
    <rect x={-30} y={-6} width={60} height={46} rx={8} fill={WH} />
    <circle cx={0} cy={13} r={6} fill={BG} /><rect x={-2.5} y={14} width={5} height={14} rx={2} fill={BG} />
  </g>
);
/* the jar: glass outline, coin fill with a moving surface, optional glow and lock */
const Jar: React.FC<{id: string; x: number; y?: number; w?: number; h?: number; lvl: number; o?: number; t?: number; glow?: number; lock?: number; dim?: boolean; web?: number}> = ({id, x, y = GY, w = 200, h = 270, lvl, o = 1, t = 0, glow = 0, lock = 0, dim, web = 0}) => {
  const c = dim ? G2 : WH;
  const nw = w * 0.62, nh = 34, bt = y - h + nh;
  const iL = x - w / 2 + 10, iR = x + w / 2 - 10, iB = y - 10, iT = bt + 16;
  const L = clamp(lvl), fy = lerp(iB, iT, L);
  const pts = range(17).map((i) => `${lerp(iL, iR, i / 16)},${fy + Math.sin(t * 3.2 + i * 0.75) * (L > 0.01 && L < 0.99 ? 4 : 0)}`).join(' L');
  return (
    <g opacity={o}>
      {glow > 0 && <ellipse cx={x} cy={y - h * 0.5} rx={w * 1.25} ry={h * 0.95} fill="url(#halo)" opacity={glow} />}
      <defs><clipPath id={`jc-${id}`}><rect x={iL} y={iT - 12} width={iR - iL} height={iB - iT + 12} rx={28} /></clipPath></defs>
      <rect x={x - w / 2} y={bt} width={w} height={h - nh} rx={36} fill={BG} stroke={c} strokeWidth={4} />
      {L > 0.003 && <g clipPath={`url(#jc-${id})`}>
        <path d={`M${pts} L${iR},${iB + 30} L${iL},${iB + 30} Z`} fill={WH} opacity={0.88} />
        {range(18).map((j) => { const yy = iB - 12 - j * 21; if (yy < fy + 12) return null; return range(Math.ceil((iR - iL) / 28) + 1).map((i) => <circle key={`${j}-${i}`} cx={iL + 6 + i * 28 + (j % 2) * 14} cy={yy} r={12} fill="none" stroke={BG} strokeOpacity={0.26} strokeWidth={2} />); })}
      </g>}
      <rect x={x - nw / 2} y={y - h} width={nw} height={nh + 4} rx={8} fill={BG} stroke={c} strokeWidth={4} />
      <path d={`M${x - w / 2 + 24},${bt + 34} v${Math.max(10, h - nh - 90)}`} stroke={WH} strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />
      {web > 0 && <path opacity={web} d={`M${x + w / 2 - 6},${bt + 8} q-30,4 -46,34 M${x + w / 2 - 6},${bt + 8} q-12,26 -8,56 M${x + w / 2 - 6},${bt + 8} q-34,30 -40,44 M${x + w / 2 - 34},${bt + 14} q6,22 -6,34 M${x + w / 2 - 14},${bt + 40} q-20,0 -32,10`} fill="none" stroke={G1} strokeWidth={1.6} />}
      {lock > 0 && <Padlock x={x} y={y - h - 26} k={lock} />}
    </g>
  );
};
/* hollow pipe with a flowing core */
const Pipe: React.FC<{d: string; o?: number}> = ({d, o = 1}) => (
  <g opacity={o}><path d={d} fill="none" stroke={WH} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /><path d={d} fill="none" stroke={BG} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Flow: React.FC<{d: string; k: number; o: number}> = ({d, k, o}) => o <= 0 ? null : (
  <path d={d} fill="none" stroke={WH} strokeWidth={6} strokeDasharray="12 16" strokeDashoffset={-k * 150} opacity={o} strokeLinecap="round" strokeLinejoin="round" />
);
/* desk calendar page */
const Cal: React.FC<{x: number; y: number; s?: number; top: string; big: string; flip?: number; o?: number}> = ({x, y, s = 1, top, big, flip = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-110} y={-130} width={220} height={260} rx={14} fill={BG} stroke={WH} strokeWidth={4} />
    <rect x={-110} y={-130} width={220} height={58} rx={14} fill={WH} /><rect x={-110} y={-90} width={220} height={18} fill={WH} />
    <text x={0} y={-90} fontFamily={SANS} fontSize={26} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={6}>{top}</text>
    <text x={0} y={60} fontFamily={SANS} fontSize={100} fontWeight={800} fill={WH} textAnchor="middle">{big}</text>
    <circle cx={-60} cy={-130} r={9} fill={BG} stroke={WH} strokeWidth={3} /><circle cx={60} cy={-130} r={9} fill={BG} stroke={WH} strokeWidth={3} />
    {flip > 0.02 && flip < 0.98 && <g transform={`translate(0 -72) scale(1 ${1 - flip}) translate(0 72)`} opacity={1 - flip * 0.6}><rect x={-110} y={-72} width={220} height={202} rx={10} fill={BG} stroke={G2} strokeWidth={3} /></g>}
  </g>
);
/* phone showing the bank balance */
const Phone: React.FC<{x: number; y: number; s?: number; on?: number; amt?: string}> = ({x, y, s = 1, on = 1, amt = ''}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle r={220} fill="url(#halo)" opacity={on} />}
    <rect x={-90} y={-170} width={180} height={340} rx={28} fill={BG} stroke={WH} strokeWidth={4} />
    <rect x={-74} y={-146} width={148} height={286} rx={10} fill={WH} opacity={0.06 + 0.1 * on} />
    <rect x={-22} y={-160} width={44} height={7} rx={3.5} fill={G2} />
    <g opacity={on}>
      <text x={0} y={-60} fontFamily={SANS} fontSize={16} fontWeight={700} fill={G1} textAnchor="middle" letterSpacing={5}>BALANCE</text>
      <text x={0} y={0} fontFamily={SANS} fontSize={44} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">{amt}</text>
      <rect x={-50} y={50} width={100} height={6} rx={3} fill={G3} /><rect x={-50} y={74} width={70} height={6} rx={3} fill={G3} />
    </g>
  </g>
);
/* small things you can't remember buying */
const Cup: React.FC<{x: number; y?: number; s?: number; o?: number}> = ({x, y = GY, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-46,-150 h92 l-12,150 h-68 Z" fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" /><rect x={-54} y={-170} width={108} height={22} rx={6} fill={BG} stroke={WH} strokeWidth={4} /><path d="M-42,-100 h84" stroke={WH} strokeWidth={3} /><path d="M-10,-200 q10,-14 0,-26 M14,-196 q10,-14 0,-26" fill="none" stroke={G2} strokeWidth={3} strokeLinecap="round" /></g>
);
const Box: React.FC<{x: number; y?: number; s?: number; o?: number}> = ({x, y = GY, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-70,0 l-10,-110 h160 l-10,110 Z" fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" /><path d="M-80,-110 l20,-40 h120 l20,40" fill="none" stroke={WH} strokeWidth={4} strokeLinejoin="round" /><path d="M-30,-110 q30,-60 60,0" fill="none" stroke={WH} strokeWidth={3} /></g>
);
const Phones: React.FC<{x: number; y?: number; s?: number; o?: number}> = ({x, y = GY, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-70,-40 v-60 a70,70 0 0 1 140,0 v60" fill="none" stroke={WH} strokeWidth={8} strokeLinecap="round" /><rect x={-88} y={-70} width={34} height={70} rx={14} fill={BG} stroke={WH} strokeWidth={4} /><rect x={54} y={-70} width={34} height={70} rx={14} fill={BG} stroke={WH} strokeWidth={4} /></g>
);
const Receipt: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number; amt?: string}> = ({x, y, s = 1, o = 1, rot = 0, amt = '£12.99'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M-60,-80 h120 v150 l-15,-10 l-15,10 l-15,-10 l-15,10 l-15,-10 l-15,10 l-15,-10 l-15,10 Z" fill={BG} stroke={WH} strokeWidth={3} />
    {range(3).map((i) => <line key={i} x1={-40} y1={-50 + i * 24} x2={[30, 10, 20][i]} y2={-50 + i * 24} stroke={G2} strokeWidth={4} strokeLinecap="round" />)}
    <text x={0} y={48} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={2}>{amt}</text>
  </g>
);
/* the AUTO switch */
const Toggle: React.FC<{x: number; y: number; on: number; s?: number}> = ({x, y, on, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0 && <circle r={120} fill="url(#halo)" opacity={on} />}
    <rect x={-60} y={-30} width={120} height={60} rx={30} fill={on > 0.5 ? WH : BG} stroke={WH} strokeWidth={4} />
    <circle cx={lerp(-30, 30, on)} cy={0} r={22} fill={on > 0.5 ? BG : WH} />
  </g>
);
/* dust that a thing dissolves into */
const Dust: React.FC<{x: number; y: number; q: number; n?: number; seed?: number}> = ({x, y, q, n = 16, seed = 0}) => q <= 0 || q >= 1 ? null : (
  <g>{range(n).map((i) => { const a = hash(i + seed) * Math.PI * 2, r = 30 + hash(i + seed + 3) * 120; return <circle key={i} cx={x + Math.cos(a) * r * q} cy={y + Math.sin(a) * r * q * 0.6 - q * 120 * hash(i + seed + 7)} r={2 + hash(i + seed + 9) * 3} fill={WH} opacity={(1 - q) * 0.9} />; })}</g>
);

/* the five things in the queue: [x positions], drawn by kind */
const XS = [CX - 600, CX - 300, CX, CX + 300, CX + 600];
const Thing: React.FC<{kind: number; x: number; y?: number; s?: number; lit?: number; o?: number; t?: number; lvl?: number; id?: string; glow?: number; dim?: boolean}> = ({kind, x, y = GY, s = 0.82, lit = 0, o = 1, t = 0, lvl = 0, id = 'q', glow = 0, dim}) => {
  if (kind === 0) return <House x={x} y={y} s={s} lit={lit} o={o} />;
  if (kind === 1) return <Bulb x={x} y={y} s={s} lit={lit} o={o} />;
  if (kind === 2) return <Bag x={x} y={y} s={s} lit={lit} o={o} />;
  if (kind === 3) return <Drink x={x} y={y} s={s} lit={lit} o={o} lvl={lvl || 0.9} />;
  return <Jar id={id} x={x} y={y} w={150 * s / 0.82} h={200 * s / 0.82} lvl={lvl} t={t} o={o} glow={glow} dim={dim} />;
};
const TOPS = [-196, -196, -232, -256, -206]; // object heights at s=1 (badge placement)

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const D: Record<string, React.FC<DP>> = {
  /* payday: the calendar flips to the 25th and the phone lights up with the whole month's pay */
  payday: ({k, ev}) => { const a = E(ev, 0, 0.45); const up = p(k, a, a + 0.8, inOut); return (
    <g><Spot x={CX + 300} w={340} o={0.4 + 0.6 * p(k, a, a + 0.3)} />
      <Cal x={CX - 340} y={GY - 330} top="DEC" big={k < a + 0.17 ? '24' : '25'} flip={p(k, a - 0.05, a + 0.35, inOut)} />
      <Phone x={CX + 300} y={GY - 320} on={p(k, a, a + 0.35)} amt={`£${fmt(2000 * up)}`} />
      <Burst x={CX + 300} y={GY - 320} e={p(k, a + 0.1, a + 1.0, lin)} r={180} />
      <Pop x={CX + 300} y={GY - 560} text="+£2,000" k={k} at={a + 0.5} />
    </g>); },
  /* for three days you feel rich: the jar fills to the brim, three day tiles light up one after another */
  rich: ({k, d, ev}) => { const a = E(ev, 0, 0.5), r = E(ev, 1, d * 0.75); return (
    <g><Spot x={CX - 140} w={360} />
      <Rain x={CX - 140} w={110} k={k} n={9} y0={-40} y1={GY - 330} o={1 - p(k, 0.9, 1.3)} />
      <Jar id="rich" x={CX - 140} w={260} h={340} lvl={p(k, 0, 1.1, inOut) * 0.96} t={k} glow={0.5 + 0.5 * p(k, r, r + 0.4)} />
      {range(5).map((i) => { const q = (k * 0.7 + i / 5) % 1; const ang = i * 1.3; return <path key={i} transform={`translate(${CX - 140 + Math.cos(ang) * 210} ${GY - 230 + Math.sin(ang) * 150}) scale(${Math.sin(q * Math.PI) * 1.2})`} d="M0,-14 L3,-3 L14,0 L3,3 L0,14 L-3,3 L-14,0 L-3,-3 Z" fill={WH} />; })}
      {range(3).map((i) => { const e = p(k, a + i * 0.28, a + i * 0.28 + 0.35, back); const on = k > a + i * 0.28 + 0.15; return <g key={i} transform={`translate(${CX + 300 + i * 150} ${GY - 120}) scale(${e})`}>
        <rect x={-58} y={-70} width={116} height={140} rx={12} fill={on ? WH : BG} stroke={WH} strokeWidth={3.5} />
        <text y={-30} fontFamily={SANS} fontSize={16} fontWeight={800} fill={on ? BG : G1} textAnchor="middle" letterSpacing={4}>DAY</text>
        <text y={40} fontFamily={SANS} fontSize={60} fontWeight={800} fill={on ? BG : WH} textAnchor="middle">{i + 1}</text></g>; })}
      <Pop x={CX + 450} y={GY - 300} text="FEELS RICH" k={k} at={r} />
    </g>); },
  /* rent, bills, food shop, nights out: the jar drains through one pipe into each, one at a time, on the word */
  drain: ({k, d, ev}) => {
    const jx = CX - 610, py = GY - 430, sp = GY - 262;
    const ix = [CX - 250, CX + 40, CX + 330, CX + 610];
    const amts = ['−£900', '−£350', '−£400', '−£350'];
    const lv = [1, 0.55, 0.375, 0.175, 0.012];
    const t = [E(ev, 0, 0.3), E(ev, 1, d * 0.35), E(ev, 2, d * 0.55), E(ev, 3, d * 0.78)];
    let level = lv[0];
    t.forEach((ti, i) => { level = lerp(level, lv[i + 1], p(k, ti, ti + 0.6, inOut)); });
    const base = `M${jx},${GY - 320} V${py} H${ix[3]}`;
    return (
      <g>
        <Pipe d={base} />{ix.map((x, i) => <Pipe key={i} d={`M${x},${py} V${sp}`} />)}
        {ix.map((x, i) => <Flow key={i} d={`M${jx},${GY - 320} V${py} H${x} V${sp}`} k={k} o={p(k, t[i], t[i] + 0.2) * (1 - p(k, t[i] + 0.9, t[i] + 1.2))} />)}
        {ix.map((x, i) => { const q = clamp((k - t[i] - 0.05) / 0.3); return q > 0 && q < 1 ? <Coin key={i} x={x} y={lerp(sp + 10, GY - 150, q * q)} r={16} o={1 - q * 0.5} /> : null; })}
        <Jar id="drain" x={jx} w={220} h={320} lvl={level} t={k} glow={0.25} />
        {[House, Bulb, Bag].map((C, i) => <C key={i} x={ix[i]} s={0.78} lit={p(k, t[i] + 0.2, t[i] + 0.45)} />)}
        <Drink x={ix[3]} s={0.78} lit={p(k, t[3] + 0.2, t[3] + 0.45)} lvl={0.9 * p(k, t[3] + 0.1, t[3] + 0.6)} />
        {ix.map((x, i) => <Pop key={i} x={x} y={py - 70} text={amts[i]} k={k} at={t[i] + 0.05} s={18} />)}
      </g>);
  },
  /* whatever's left, you'll save: the near-empty jar, a long pipe to a little savings jar waiting at the end of the month */
  waitjar: ({k, d, ev}) => { const a = E(ev, 0, d * 0.4), b = E(ev, 1, d * 0.75); const drop = clamp((k - b) / 0.8); return (
    <g><Spot x={CX + 440} w={260} o={0.5 + 0.5 * p(k, b, b + 0.4)} />
      <Pipe d={`M${CX - 560},${GY - 300} V${GY - 420} H${CX + 440} V${GY - 262}`} />
      <Jar id="wj0" x={CX - 560} w={200} h={300} lvl={0.012} t={k} dim />
      <Cal x={CX - 60} y={GY - 160} s={0.62} top="DEC" big={k < a + 0.17 ? '30' : '31'} flip={p(k, a - 0.05, a + 0.35, inOut)} />
      <Jar id="wj1" x={CX + 440} w={170} h={220} lvl={0} t={k} glow={0.35 + 0.25 * Math.sin(k * 3)} />
      <circle cx={CX + 440} cy={GY - 262 + 10 + drop * 6} r={3 + 8 * drop} fill={WH} opacity={drop > 0 ? 1 : 0} />
      <Pop x={CX + 440} y={GY - 520} text="SAVINGS" k={k} at={b - 0.3} dark />
    </g>); },
  /* except there's never anything left: the one drop falls and vanishes before it lands; the months flip, the jar stays empty */
  nothing: ({k, d, ev}) => {
    const sx = CX + 160, sp = GY - 400; const fall = clamp((k - 0.15) / 0.55); const fy = lerp(sp + 22, GY - 230, fall * fall); const gone = p(k, 0.5, 0.75);
    const a = E(ev, 0, 0.5); const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY']; const u = p(k, a + 0.25, d * 0.98, lin); const mi = Math.min(4, Math.floor(u * 5)); const fq = (u * 5) % 1;
    return (
      <g><Spot x={sx} w={280} />
        <Pipe d={`M${sx - 700},${sp - 120} H${sx} V${sp}`} />
        {k < 0.75 && <circle cx={sx} cy={k < 0.15 ? sp + 12 : fy} r={11 * (1 - gone)} fill={WH} />}
        <Dust x={sx} y={GY - 300} q={p(k, 0.55, 1.4, lin)} n={12} seed={4} />
        <Jar id="nth" x={sx} w={200} h={260} lvl={0} t={k} web={p(k, d * 0.55, d * 0.9)} />
        <Pop x={sx} y={GY - 120} text="£0" k={k} at={a} dark s={24} />
        <Cal x={CX - 360} y={GY - 300} s={0.9} top="2027" big={months[mi]} flip={mi < 4 ? (fq > 0.7 ? (fq - 0.7) / 0.3 : 0) : 0} o={p(k, a + 0.3, a + 0.7)} />
      </g>);
  },
  /* not because you're bad with money: a tidy list, every bill ticked off on time */
  ledger: ({k, d, ev}) => { const a = E(ev, 0, 0.3); const items = [House, Bulb, Bag]; return (
    <g><Spot x={CX} w={420} />
      <rect x={CX - 270} y={GY - 520} width={540} height={450} rx={24} fill={BG} stroke={WH} strokeWidth={4} />
      <rect x={CX - 90} y={GY - 540} width={180} height={40} rx={12} fill={WH} />
      {range(4).map((i) => { const y = GY - 430 + i * 96; const e = p(k, a + i * 0.32, a + i * 0.32 + 0.35); return <g key={i}>
        <g transform={`translate(${CX - 196} ${y + 40}) scale(0.28) translate(${-CX + 196} ${-(y + 40)})`}>{i < 3 ? React.createElement(items[i], {x: CX - 196, y: y + 40, s: 1}) : <Drink x={CX - 196} y={y + 40} s={1} />}</g>
        <rect x={CX - 130} y={y - 6} width={[190, 150, 170, 130][i]} height={10} rx={5} fill={G2} />
        <rect x={CX + 150} y={y - 32} width={56} height={56} rx={10} fill={BG} stroke={WH} strokeWidth={3} />
        <Tick x={CX + 180} y={y + 2} e={e} s={0.9} />
        {i < 3 && <line x1={CX - 230} y1={y + 48} x2={CX + 230} y2={y + 48} stroke={G3} strokeWidth={2} />}
      </g>; })}
      <Pop x={CX + 460} y={GY - 430} text="ALL PAID" k={k} at={a + 1.4} />
    </g>); },
  /* it's the order, then everyone else first, you last: the five line up and get their numbers (savings is number five);
     then the pay comes in coin by coin, each takes its share in turn, and nothing reaches the jar */
  order: ({k, d, ev}) => {
    const a = E(ev, 0, 0.2), c0 = E(ev, 1, 1.0), a2 = E(ev, 2, c0 + 1.0), b = E(ev, 3, d * 0.85); const src = {x: CX - 700, y: GY - 560};
    const per = [6, 3, 3, 3]; const tot = 15; const dt = Math.min(0.17, (b - c0 - 0.6) / tot);
    const coins = range(tot).map((i) => { let n = i, tgt = 0; while (n >= per[tgt]) { n -= per[tgt]; tgt++; } return {t0: c0 + 0.1 + i * dt, tgt}; });
    const pipeIn = p(k, c0 - 0.4, c0);
    return (
      <g><Spot x={XS[4]} w={240} o={p(k, a + 0.6, a + 0.9)} />
        <g opacity={pipeIn}><Pipe d={`M${src.x},-60 V${src.y}`} /><Flow d={`M${src.x},-60 V${src.y}`} k={k} o={p(k, c0, c0 + 0.2) * (1 - p(k, b - 0.6, b - 0.2))} /></g>
        {coins.map((c, i) => { const q = clamp((k - c.t0) / 0.55); if (q <= 0 || q >= 1) return null; const tx = XS[c.tgt], ty = GY + TOPS[c.tgt] * 0.8 + 40; return <Coin key={i} x={lerp(src.x, tx, q)} y={lerp(src.y, ty, q) - Math.sin(q * Math.PI) * 160} r={18} />; })}
        {range(5).map((i) => { const hits = coins.filter((c) => c.tgt === i && k > c.t0 + 0.55).length; return <Thing key={i} kind={i} x={XS[i]} s={0.8} t={k} id="ord" lvl={0} lit={i < 4 ? clamp(hits / per[i]) : 0} dim={i === 4 && k < a + 0.6} />; })}
        {range(5).map((i) => <Badge key={i} x={XS[i]} y={GY + TOPS[i] * 0.8 - 56} n={i + 1} e={p(k, 0.05 + i * 0.1, 0.4 + i * 0.1, back)} hot={i === 4 && k > a + 0.6} ring={i === 4 ? clamp((k - a - 0.6) / 0.8) : 0} />)}
        <Pop x={(XS[1] + XS[2]) / 2} y={GY - 430} text="EVERYONE ELSE" k={k} at={a2} />
        <Pop x={XS[4]} y={GY - 430} text="YOU" k={k} at={b} dark s={24} />
      </g>);
  },
  /* so here's what I do: the savings jar jumps to the front of the queue, everything else shuffles back one */
  swap: ({k, ev}) => { const a = E(ev, 0, 0.4); const u = p(k, a, a + 1.1, inOut); return (
    <g><Spot x={lerp(XS[4], XS[0], u)} w={260} o={0.5 + 0.5 * u} />
      {range(4).map((i) => <Thing key={i} kind={i} x={lerp(XS[i], XS[i + 1], u)} s={0.8} />)}
      {range(4).map((i) => <Badge key={i} x={lerp(XS[i], XS[i + 1], u)} y={GY + TOPS[i] * 0.8 - 56} n={u > 0.5 ? i + 2 : i + 1} />)}
      <Thing kind={4} x={lerp(XS[4], XS[0], u)} y={GY - Math.sin(u * Math.PI) * 260} s={0.8} t={k} id="swp" lvl={0} glow={0.5 * u} />
      <Badge x={lerp(XS[4], XS[0], u)} y={GY - Math.sin(u * Math.PI) * 260 + TOPS[4] * 0.8 - 56} n={u > 0.5 ? 1 : 5} hot />
      <Pop x={XS[0]} y={GY - 430} text="SAVINGS FIRST" k={k} at={a + 1.0} dark />
    </g>); },
  /* the day my pay lands, a set amount moves to savings: the phone lights up, one slice flies straight into the jar */
  lands: ({k, d, ev}) => { const a = E(ev, 0, 0.9), b = E(ev, 1, d * 0.7); const jx = CX - 380, px = CX + 360; const q = clamp((k - b + 0.2) / 0.75); const fill = p(k, b + 0.5, b + 0.9); return (
    <g><Spot x={jx} w={280} /><Spot x={px} w={300} o={p(k, a, a + 0.3)} />
      <Cal x={CX - 10} y={GY - 72} s={0.55} top="DEC" big="25" o={p(k, 0.1, 0.5)} />
      <Phone x={px} y={GY - 320} on={p(k, a, a + 0.35)} amt={`£${fmt(2000 - 50 * fill)}`} />
      <Burst x={px} y={GY - 320} e={p(k, a + 0.1, a + 1.0, lin)} r={170} />
      {q > 0 && q < 1 && <Coin x={lerp(px - 40, jx, q)} y={lerp(GY - 360, GY - 250, q) - Math.sin(q * Math.PI) * 220} r={30} />}
      <Thing kind={4} x={jx} s={1.05} t={k} id="lnd" lvl={0.12 * fill} glow={0.35 + 0.45 * fill} />
      <Badge x={jx} y={GY + TOPS[4] * 1.05 - 56} n={1} hot />
      <Pop x={(jx + px) / 2} y={GY - 470} text="£50" k={k} at={b} s={24} />
    </g>); },
  /* automatically, before I can touch it: the AUTO switch flips, the first slice goes straight into the jar, and it locks */
  auto: ({k, d, ev}) => {
    const a = E(ev, 0, 0.2), b = E(ev, 1, d * 0.55); const on = p(k, a, a + 0.25, inOut);
    const jx = CX - 480, vx = CX + 280, vy = GY - 470, ox = CX + 610;
    const q = clamp((k - a - 0.25) / 0.6);
    return (
      <g><Spot x={jx} w={300} />
        <Pipe d={`M${vx},-40 V${vy - 60}`} />
        <Pipe d={`M${vx},${vy + 40} V${vy + 80} H${jx} V${GY - 300}`} /><Pipe d={`M${vx},${vy + 40} V${vy + 80} H${ox} V${GY - 190}`} o={0.7} />
        <Flow d={`M${vx},-40 V${vy - 60}`} k={k} o={1} />
        <Flow d={`M${vx},${vy + 80} H${jx} V${GY - 300}`} k={k} o={on * (1 - p(k, a + 1.4, a + 1.8))} />
        <Flow d={`M${vx},${vy + 80} H${ox} V${GY - 190}`} k={k} o={p(k, a + 1.2, a + 1.6)} />
        <rect x={vx - 110} y={vy - 60} width={220} height={100} rx={20} fill={BG} stroke={WH} strokeWidth={4} />
        <Toggle x={vx} y={vy - 10} on={on} s={0.9} />
        <Pop x={vx} y={vy - 120} text="AUTO" k={k} at={a + 0.15} />
        {q > 0 && q < 1 && <Coin x={jx} y={lerp(GY - 300, GY - 140, q * q)} r={22} />}
        <Jar id="aut" x={jx} w={210} h={280} lvl={0.28 * p(k, a + 0.5, a + 1.0)} t={k} glow={0.3 + 0.5 * on} lock={p(k, b, b + 0.45, back)} />
        {[House, Bulb, Bag].map((C, i) => <C key={i} x={ox - 180 + i * 120} s={0.45} o={0.75} />)}<Drink x={ox + 180} s={0.45} o={0.75} />
      </g>);
  },
  /* even fifty quid, every month, without deciding: the calendar turns by itself and a coin drops in each time */
  fifty: ({k, d, ev}) => {
    const a = E(ev, 0, 0.3), b = E(ev, 1, d * 0.4); const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
    const step = Math.max(0.42, (d - b - 0.3) / 5); const mi = Math.min(5, Math.max(0, Math.floor((k - b) / step) + 1));
    const drops = [a, ...range(5).map((i) => b + (i + 1) * step - 0.1)];
    const got = drops.filter((t) => k > t + 0.55).length;
    return (
      <g><Spot x={CX - 220} w={320} />
        {drops.map((t, i) => { const q = clamp((k - t) / 0.55); return q > 0 && q < 1 ? <Coin key={i} x={CX - 220} y={lerp(-40, GY - 160, q * q)} r={i === 0 ? 34 : 24} /> : null; })}
        <Jar id="fif" x={CX - 220} w={230} h={300} lvl={0.06 + got * 0.07} t={k} glow={0.4} lock={1} />
        <Pop x={CX - 470} y={GY - 360} text="£50" k={k} at={a + 0.2} s={24} />
        <Cal x={CX + 330} y={GY - 330} top="2027" big={months[k < b ? 0 : mi]} flip={k > b ? (((k - b) / step) % 1 < 0.3 ? ((k - b) / step % 1) / 0.3 : 0) : 0} o={p(k, 0.1, 0.5)} />
        <Toggle x={CX + 330} y={GY - 100} on={1} s={0.7} />
      </g>);
  },
  /* you don't miss it: everything still gets paid; nights out is a touch lower, that's all */
  notmiss: ({k, ev}) => { const a = E(ev, 0, 0.3); return (
    <g><Spot x={XS[0]} w={240} />
      <Thing kind={4} x={XS[0]} s={0.8} t={k} id="nm" lvl={0.42} glow={0.5} />
      <Badge x={XS[0]} y={GY + TOPS[4] * 0.8 - 56} n={1} hot />
      {range(4).map((i) => <Thing key={i} kind={i} x={XS[i + 1]} s={0.8} lit={0.6} lvl={i === 3 ? 0.9 : 0} />)}
      {range(4).map((i) => <Tick key={i} x={XS[i + 1]} y={GY + TOPS[i] * 0.8 - 50} e={p(k, a + i * 0.2, a + i * 0.2 + 0.3)} />)}
    </g>); },
  /* you just spend a bit less, without noticing: two glasses, almost the same; the lens finds the £50 */
  less: ({k, d, ev}) => { const a = E(ev, 0, 1.2), b = E(ev, 1, d * 0.9); const lx = lerp(CX - 520, CX + 210, p(k, 0.2, a + 0.2, inOut)); return (
    <g><Spot x={CX - 210} w={260} /><Spot x={CX + 210} w={260} />
      <Drink x={CX - 210} s={1.25} lvl={0.9} lit={0.25} />
      <Drink x={CX + 210} s={1.25} lvl={lerp(0.9, 0.84, p(k, a - 0.2, a + 0.4, inOut))} lit={0.25} />
      <g transform={`translate(${lx} ${GY - 330})`} opacity={p(k, 0.1, 0.4) * (1 - p(k, b + 0.2, b + 0.5))}>
        <circle r={86} fill="#fff" fillOpacity={0.05} stroke={WH} strokeWidth={6} /><path d="M60,60 L130,130" stroke={WH} strokeWidth={16} strokeLinecap="round" />
      </g>
      <Pop x={CX + 210} y={GY - 470} text="−£50" k={k} at={a + 0.3} s={18} dark />
      <Tick x={CX + 360} y={GY - 300} e={p(k, b, b + 0.35)} s={1.3} />
    </g>); },
  /* do that for a year: twelve months light up around the jar and it fills to £600 */
  year: ({k, d, ev}) => { const b = E(ev, 0, d * 0.75); const u = p(k, 0.15, b, lin); const n = Math.min(12, Math.floor(u * 12 + 0.001)); const jx = CX - 240; return (
    <g><Spot x={jx} w={360} />
      {range(12).map((i) => { const ang = Math.PI * (1.05 + i / 11 * 0.9); const on = i < n; return <circle key={i} cx={jx + Math.cos(ang) * 330} cy={GY - 230 + Math.sin(ang) * 330} r={on ? 14 : 9} fill={on ? WH : BG} stroke={WH} strokeWidth={3} />; })}
      {range(12).map((i) => { const t0 = 0.15 + (i / 12) * (b - 0.15); const q = clamp((k - t0) / 0.45); return q > 0 && q < 1 ? <Coin key={i} x={jx} y={lerp(GY - 520, GY - 200, q * q)} r={20} /> : null; })}
      <Jar id="yr" x={jx} w={270} h={350} lvl={0.06 + 0.86 * (n / 12)} t={k} glow={0.4 + 0.5 * p(k, b, b + 0.4)} lock={1} />
      <Burst x={jx} y={GY - 230} e={p(k, b, b + 0.9, lin)} r={200} />
      <text x={CX + 380} y={GY - 300} fontFamily={SANS} fontSize={120} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">{`£${fmt(50 * n)}`}</text>
      <Lbl x={CX + 380} y={GY - 230} s={22}>{`${n} MONTH${n === 1 ? '' : 'S'}`}</Lbl>
    </g>); },
  /* on things you can't even remember: a coffee, a takeaway, a gadget, a receipt; each fades to dust and a question mark */
  forgot: ({k, d}) => { const xs = [CX - 540, CX - 180, CX + 180, CX + 540]; return (
    <g><Spot x={CX} w={620} o={0.7} />
      {xs.map((x, i) => { const t0 = 0.25 + i * (d * 0.16); const f = p(k, t0, t0 + 0.6, inOut); const e = p(k, 0.05 + i * 0.1, 0.4 + i * 0.1, back); return <g key={i}>
        <g transform={`translate(${x} ${GY}) scale(${e}) translate(${-x} ${-GY})`} opacity={1 - f}>
          {i === 0 && <Cup x={x} s={0.9} />}{i === 1 && <Box x={x} s={0.95} />}{i === 2 && <Phones x={x} s={0.95} />}{i === 3 && <Receipt x={x} y={GY - 110} s={1.1} rot={-6} />}
        </g>
        <Dust x={x} y={GY - 110} q={p(k, t0 + 0.1, t0 + 1.0, lin)} n={18} seed={i * 11} />
        <text x={x} y={GY - 70} fontFamily={SANS} fontSize={96} fontWeight={800} fill={G2} textAnchor="middle" opacity={p(k, t0 + 0.5, t0 + 0.9)}>?</text>
      </g>; })}
    </g>); },
  /* you don't save what's left after spending: the old order one last time, the jar at the end gets nothing */
  flip: ({k, d}) => { const u = p(k, 0.1, d * 0.8, lin); return (
    <g>
      <Pipe d={`M${XS[0] - 260},${GY - 400} H${XS[4]} V${GY - 220}`} o={0.8} />
      <Flow d={`M${XS[0] - 260},${GY - 400} H${lerp(XS[0] - 260, XS[3] + 40, u)}`} k={k} o={1 - p(k, d * 0.75, d * 0.95)} />
      {range(5).map((i) => <Thing key={i} kind={i} x={XS[i]} s={0.8} t={k} id="flp" lvl={0} lit={i < 4 ? p(u, i / 4, i / 4 + 0.15) : 0} dim={i === 4} />)}
      <g opacity={p(k, d * 0.7, d * 0.9)} transform={`translate(${XS[4]} ${GY - 100})`}><path d="M-44,-44 L44,44 M44,-44 L-44,44" stroke={WH} strokeWidth={9} strokeLinecap="round" /></g>
    </g>); },
  /* you spend what's left after saving: the jar at the front, full and locked, the rest after it (sits under the closing line) */
  final: ({k}) => (
    <g><Spot x={XS[0]} w={260} />
      <Thing kind={4} x={XS[0]} s={0.8} t={k} id="fin" lvl={lerp(0.2, 0.9, p(k, 0.1, 2.2, inOut))} glow={0.8} />
      <Rain x={XS[0]} w={90} k={k} n={7} y0={-40} y1={GY - 170} o={1 - p(k, 2.2, 2.8)} />
      {range(4).map((i) => <Thing key={i} kind={i} x={XS[i + 1]} s={0.8} lit={0.4} lvl={0.8} />)}
      <Badge x={XS[0]} y={GY + TOPS[4] * 0.8 - 56} n={1} hot />
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "YOU SPEND WHAT'S LEFT|AFTER SAVING";
const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon3: React.FC<{audio?: string}> = ({audio}) => {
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
