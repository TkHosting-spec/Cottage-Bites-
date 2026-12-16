import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * COST PER USE: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos: white line art on black, faint dot grid, vignette, soft spotlight cones, objects on one
 * ground line, small letter-spaced caps headline, rounded pill tags, one slide transition, a big letter-spaced closing line,
 * MORE ON @THEMHOS end card. Objects only (no figures, no hands), no counter at the top.
 * New props this time: coats on a rail, price tags on strings, a torn zip and ripped lining, a calendar sheet, a wardrobe whose
 * door shuts, a grid of wear-dots, boots, a mattress, a pan and a balance scale.
 * Story: a 200 pound coat and a 30 pound coat. The cheap one falls apart in a winter and you buy another and another. The good
 * one worn 300 times is about 67p a wear; the cheap one worn 8 times is nearly 4 pounds. Ask what it costs per use: price divided
 * by uses. The things you use every day deserve the budget.
 */
const TLD = TL as any;
export const TRYZON6_SECONDS: number = TLD.duration;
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
/* a coat on a hanger. (x, y) = top of the hook; the coat hangs below (about 400 tall at s=1).
   torn 0..1 opens the zip and rips the lining along the hem; fine adds double stitching (the good coat) */
const Coat: React.FC<{x: number; y: number; s?: number; torn?: number; fine?: boolean; o?: number; rot?: number; glow?: number}> = ({x, y, s = 1, torn = 0, fine, o = 1, rot = 0, glow = 0}) => {
  const open = torn * 34;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} 0 0) scale(${s})`} opacity={o}>
      {glow > 0 && <ellipse cx={0} cy={210} rx={260} ry={260} fill="url(#halo)" opacity={glow} />}
      <path d="M0,40 V20 a14,14 0 1 1 14,-14" fill="none" stroke={WH} strokeWidth={5} strokeLinecap="round" />
      <path d="M0,40 L-104,70 H104 Z" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      {/* sleeves */}
      <path d="M-96,76 L-150,350 L-118,358 L-92,190" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      <path d="M96,76 L150,350 L118,358 L92,190" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      {/* body */}
      <path d={`M-96,76 Q0,58 96,76 L112,${torn > 0.5 ? 392 : 384} H-112 Z`} fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      {/* collar */}
      <path d="M-40,66 L-52,112 L0,140 L52,112 L40,66" fill="none" stroke={WH} strokeWidth={4.5} strokeLinejoin="round" strokeLinecap="round" />
      {/* zip: closed teeth, or split apart from the bottom */}
      {open < 2 ? <path d="M0,140 V384" stroke={G1} strokeWidth={6} strokeDasharray="3 6" /> : (
        <g>
          <path d={`M0,140 V${384 - 200 * torn}`} stroke={G1} strokeWidth={6} strokeDasharray="3 6" />
          <path d={`M0,${384 - 200 * torn} Q${-open},${384 - 100 * torn} ${-open * 1.2},384`} fill="none" stroke={G1} strokeWidth={6} strokeDasharray="3 6" />
          <path d={`M0,${384 - 200 * torn} Q${open},${384 - 100 * torn} ${open * 1.2},384`} fill="none" stroke={G1} strokeWidth={6} strokeDasharray="3 6" />
        </g>
      )}
      <circle cx={0} cy={150} r={7} fill={BG} stroke={WH} strokeWidth={3.5} />
      {/* pockets */}
      <path d="M-86,290 H-34 M34,290 H86" stroke={G2} strokeWidth={4} strokeLinecap="round" />
      {fine && <g stroke={G1} strokeWidth={2.5} fill="none" opacity={0.8}><path d="M-104,372 H104" strokeDasharray="7 7" /><path d="M-100,86 L-140,330 M100,86 L140,330" strokeDasharray="7 7" /><path d="M-78,268 H-42 M42,268 H78" /></g>}
      {/* ripped lining: a jagged hem and loose threads */}
      {torn > 0 && (
        <g opacity={clamp(torn * 2)}>
          <path d={`M-112,384 ${range(8).map((i) => `L${-112 + (i + 0.5) * 28},${384 + (i % 2 ? 18 : 40) * torn} L${-112 + (i + 1) * 28},384`).join(' ')}`} fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
          {range(5).map((i) => <path key={i} d={`M${-70 + i * 36},${392} q${(i % 2 ? 10 : -10) * torn},${28 * torn} ${(i % 2 ? -6 : 8) * torn},${58 * torn}`} fill="none" stroke={G1} strokeWidth={3} strokeLinecap="round" />)}
        </g>
      )}
    </g>
  );
};
/* a price tag on a string; (x, y) = where the string is tied */
const PTag: React.FC<{x: number; y: number; text: string; e?: number; rot?: number; strike?: number; hot?: boolean; s?: number}> = ({x, y, text, e = 1, rot = 8, strike = 0, hot, s = 1}) => e <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot * (1 - 0.3 * Math.sin(e * 3))}) scale(${e * s})`}>
    <path d="M0,0 V26" stroke={G1} strokeWidth={3} />
    <path d="M-52,30 H52 V104 H-52 Z M-52,30" fill={hot ? WH : BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-52,50 L-32,30 M52,50 L32,30" stroke={hot ? WH : WH} strokeWidth={4} />
    <circle cx={0} cy={44} r={6} fill={hot ? BG : BG} stroke={hot ? BG : WH} strokeWidth={3} />
    <text x={0} y={92} fontFamily={SANS} fontSize={36} fontWeight={800} fill={hot ? BG : WH} textAnchor="middle">{text}</text>
    {strike > 0 && <path d={`M-62,${104 - 80 * strike} L${-62 + 124 * strike},${104 - 80 * strike + 0}`} stroke={WH} strokeWidth={0} />}
    {strike > 0 && <path d={`M-60,98 L${-60 + 120 * strike},34`} stroke={WH} strokeWidth={7} strokeLinecap="round" />}
  </g>
);
/* a clothes rail: two uprights on the floor and a rod at y = rodY */
const Rail: React.FC<{x0: number; x1: number; rodY: number; o?: number}> = ({x0, x1, rodY, o = 1}) => (
  <g opacity={o}>
    <line x1={x0} y1={rodY} x2={x1} y2={rodY} stroke={WH} strokeWidth={9} strokeLinecap="round" />
    {[x0, x1].map((xx) => <g key={xx}><line x1={xx} y1={rodY} x2={xx} y2={GY} stroke={WH} strokeWidth={7} /><path d={`M${xx - 56},${GY} H${xx + 56}`} stroke={WH} strokeWidth={7} strokeLinecap="round" /></g>)}
  </g>
);
/* a wall calendar sheet with a custom label */
const Cal2: React.FC<{x: number; y: number; head: string; big: string; o?: number; flip?: number}> = ({x, y, head, big, o = 1, flip = 0}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <g transform={`scale(1 ${1 - flip})`}>
      <rect x={-130} y={-170} width={260} height={230} rx={14} fill={BG} stroke={WH} strokeWidth={5} />
      <rect x={-130} y={-170} width={260} height={56} rx={14} fill={WH} />
      <text x={0} y={-130} fontFamily={SANS} fontSize={24} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={8}>{head}</text>
      <text x={0} y={10} fontFamily={SANS} fontSize={92} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={6}>{big}</text>
    </g>
    {[-70, 70].map((dx) => <rect key={dx} x={dx - 8} y={-192} width={16} height={44} rx={8} fill={BG} stroke={WH} strokeWidth={4} />)}
  </g>
);
/* a wardrobe, door swinging shut (shut 0 = open, 1 = closed) with a coat hanging inside */
const Wardrobe: React.FC<{x: number; shut: number; o?: number}> = ({x, shut, o = 1}) => (
  <g opacity={o}>
    <rect x={x - 150} y={GY - 560} width={300} height={560} rx={12} fill={BG} stroke={WH} strokeWidth={6} />
    <path d={`M${x - 150},${GY - 500} H${x + 150}`} stroke={G2} strokeWidth={3} />
    <g opacity={1 - shut * 0.0}><path d={`M${x - 126},${GY - 470} H${x + 126}`} stroke={WH} strokeWidth={6} strokeLinecap="round" /></g>
    <g transform={`translate(${x} ${GY - 468}) scale(0.7)`}><Coat x={0} y={0} torn={1} /></g>
    {/* door: hinged on the left, scaleX shrinks while open */}
    <g transform={`translate(${x - 150} 0) scale(${0.12 + 0.88 * shut} 1)`}>
      <rect x={0} y={GY - 560} width={300} height={560} rx={12} fill={BG} stroke={WH} strokeWidth={6} />
      <rect x={30} y={GY - 520} width={240} height={220} rx={8} fill="none" stroke={G2} strokeWidth={3} />
      <rect x={30} y={GY - 270} width={240} height={220} rx={8} fill="none" stroke={G2} strokeWidth={3} />
      <circle cx={262} cy={GY - 280} r={9} fill={WH} />
    </g>
  </g>
);
/* a grid of little dots that fill up to n (each is one wear) */
const DotGrid: React.FC<{x: number; y: number; cols: number; rows: number; n: number; gap: number; r: number}> = ({x, y, cols, rows, n, gap, r}) => (
  <g>{range(cols * rows).map((i) => { const c = i % cols, rw = Math.floor(i / cols); const on = i < n; const cx = x + c * gap, cy = y + rw * gap; const fresh = on && i >= n - 3; return <circle key={i} cx={cx} cy={cy} r={fresh ? r * 1.5 : r} fill={on ? WH : 'none'} stroke={on ? WH : G3} strokeWidth={on ? 0 : 2} opacity={on ? 1 : 0.7} />; })}</g>
);
/* a boot, a mattress, a pan */
const Boot: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <ellipse cx={20} cy={-100} rx={200} ry={170} fill="url(#halo)" opacity={glow} />}
    <rect x={-96} y={-16} width={246} height={16} rx={8} fill={BG} stroke={WH} strokeWidth={5} />
    <path d="M-78,-16 V-200 H34 V-92 Q34,-60 86,-52 Q146,-42 150,-16 Z" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-78,-200 H34 V-176 H-78 Z" fill="none" stroke={G1} strokeWidth={4} />
    {range(4).map((i) => <path key={i} d={`M-64,${-160 + i * 26} L18,${-150 + i * 26}`} stroke={G1} strokeWidth={4} strokeLinecap="round" />)}
    <path d="M44,-70 Q96,-66 132,-32" fill="none" stroke={G2} strokeWidth={3} strokeDasharray="6 6" />
  </g>
);
const Mattress: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <ellipse cx={0} cy={-70} rx={300} ry={130} fill="url(#halo)" opacity={glow} />}
    {[-190, 190].map((dx) => <rect key={dx} x={dx - 10} y={-52} width={20} height={52} fill={BG} stroke={WH} strokeWidth={4} />)}
    <rect x={-230} y={-60} width={460} height={14} rx={7} fill={BG} stroke={WH} strokeWidth={4} />
    <rect x={-220} y={-136} width={440} height={76} rx={20} fill={BG} stroke={WH} strokeWidth={5} />
    {range(7).map((i) => <path key={i} d={`M${-180 + i * 60},-126 V-70`} stroke={G2} strokeWidth={3} strokeDasharray="6 6" />)}
    <rect x={-150} y={-166} width={120} height={34} rx={16} fill={BG} stroke={WH} strokeWidth={4} />
  </g>
);
const Pan: React.FC<{x: number; y: number; s?: number; glow?: number; steam?: number}> = ({x, y, s = 1, glow = 0, steam = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <ellipse cx={60} cy={-50} rx={280} ry={140} fill="url(#halo)" opacity={glow} />}
    <path d="M-126,-84 H126 V-18 Q126,0 108,0 H-108 Q-126,0 -126,-18 Z" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
    <rect x={126} y={-70} width={190} height={24} rx={12} fill={BG} stroke={WH} strokeWidth={5} />
    <circle cx={296} cy={-58} r={5} fill={WH} />
    {steam > 0 && [-60, 0, 60].map((dx, i) => <path key={i} d={`M${dx},-100 q${14 * Math.sin(steam * 5 + i)},-30 0,-60 q${-14 * Math.sin(steam * 5 + i)},-30 0,-60`} fill="none" stroke={G1} strokeWidth={4} strokeLinecap="round" opacity={0.7} />)}
  </g>
);
/* a balance scale: ang in degrees (positive = right side down); left/right contents hang from the pans */
const Scale: React.FC<{x: number; ang: number; left: React.ReactNode; right: React.ReactNode}> = ({x, ang, left, right}) => {
  const top = GY - 470, L = 400, a = (ang * Math.PI) / 180;
  const lx = x - L * Math.cos(a), ly = top - L * Math.sin(a), rx = x + L * Math.cos(a), ry = top + L * Math.sin(a);
  const pan = (px: number, py: number, kids: React.ReactNode) => (
    <g>
      <path d={`M${px},${py} L${px - 120},${py + 170} M${px},${py} L${px + 120},${py + 170}`} stroke={G1} strokeWidth={3} />
      <path d={`M${px - 140},${py + 170} H${px + 140} Q${px + 120},${py + 220} ${px},${py + 220} Q${px - 120},${py + 220} ${px - 140},${py + 170} Z`} fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      <g transform={`translate(${px} ${py})`}>{kids}</g>
    </g>
  );
  return (
    <g>
      <path d={`M${x - 80},${GY} L${x},${top} L${x + 80},${GY} Z`} fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={WH} strokeWidth={9} strokeLinecap="round" />
      <circle cx={x} cy={top} r={14} fill={WH} />
      {pan(lx, ly, left)}{pan(rx, ry, right)}
    </g>
  );
};

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const Hang: React.FC<{x: number; y: number}> = ({x, y}) => <line x1={x} y1={-60} x2={x} y2={y} stroke={G2} strokeWidth={3} />;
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
  /* two coats: one costs two hundred pounds, the other thirty */
  coats: ({k, d, ev}) => { const a = E(ev, 0, d * 0.35), b = E(ev, 1, d * 0.7); const drop = (i: number) => p(k, 0.1 + i * 0.3, 0.9 + i * 0.3, back); const sw = (i: number) => Math.sin(k * 2.2 + i * 1.7) * 2.2 * Math.exp(-Math.max(0, k - 0.6 - i * 0.3) * 0.5); return (
    <g><Spot x={CX - 290} w={300} /><Spot x={CX + 290} w={300} />
      <Rail x0={CX - 560} x1={CX + 560} rodY={GY - 470} o={p(k, 0, 0.5)} />
      <g transform={`translate(0 ${(1 - drop(0)) * -300})`}><Coat x={CX - 290} y={GY - 470} fine rot={sw(0)} glow={0.5 * p(k, a, a + 0.5)} /></g>
      <g transform={`translate(0 ${(1 - drop(1)) * -300})`}><Coat x={CX + 290} y={GY - 470} rot={sw(1)} glow={0.5 * p(k, b, b + 0.5)} /></g>
      <PTag x={CX - 290 + 150} y={GY - 470 + 358} text="£200" e={p(k, a, a + 0.45, back)} hot s={0.9} />
      <PTag x={CX + 290 + 150} y={GY - 470 + 358} text="£30" e={p(k, b, b + 0.45, back)} rot={-8} s={0.9} />
      <Fig x={CX + 700} y={GY} s={1.1} pose="think" k={k} flip o={p(k, 0.6, 1.2)} />
    </g>); },
  /* the cheap one feels like the smart move: a sixth of the price */
  sixth: ({k, d, ev}) => { const a = E(ev, 0, d * 0.2), b = E(ev, 1, d * 0.5), c = E(ev, 2, d * 0.8); const g = p(k, c, c + 0.9, ease); return (
    <g><Spot x={CX - 380} w={300} /><Spot x={CX + 330} w={300} o={p(k, c - 0.2, c + 0.4)} />
      <Hang x={CX - 380} y={GY - 470} />
      <Coat x={CX - 380} y={GY - 470} glow={0.55 * p(k, a, a + 0.5)} rot={Math.sin(k * 2) * 1.5} />
      <Pop x={CX - 380} y={GY - 530 - 140} text="THE SMART MOVE?" k={k} at={b} dark s={22} />
      <Tick x={CX - 380 + 220} y={GY - 560} e={p(k, b + 0.5, b + 0.9)} s={1.6} />
      {/* bars: £200 tall, £30 a sixth of it */}
      <g opacity={p(k, c - 0.3, c + 0.1)}>
        <rect x={CX + 190} y={GY - 460 * g} width={120} height={460 * g} fill={BG} stroke={WH} strokeWidth={5} />
        <rect x={CX + 350} y={GY - 460 * g / 6} width={120} height={460 * g / 6} fill={WH} />
        <Lbl x={CX + 250} y={GY + 62} s={22} c={WH}>£200</Lbl><Lbl x={CX + 410} y={GY + 62} s={22} c={WH}>£30</Lbl>
        <ellipse cx={CX + 330} cy={GY + 4} rx={220} ry={14} fill="url(#halo)" opacity={0.5} />
      </g>
      <Pop x={CX + 410} y={GY - 160} text="1/6" k={k} at={c + 0.8} dark s={26} />
    </g>); },
  /* then winter happens: the zip goes, the lining rips, by February it's at the back of the wardrobe */
  tear: ({k, d, ev}) => { const w = E(ev, 0, 0.3), z = E(ev, 1, d * 0.3), l = E(ev, 2, d * 0.5), fb = E(ev, 3, d * 0.65), wd = E(ev, 4, d * 0.85); const torn = Math.max(p(k, z, z + 0.8) * 0.6, p(k, l, l + 0.7)); const snow = p(k, w, w + 0.4) * (1 - p(k, fb, fb + 0.6)); return (
    <g><Spot x={CX - 480} w={300} /><Spot x={CX + 480} w={260} o={p(k, wd - 0.5, wd)} />
      <g opacity={0.9}>{range(26).map((i) => { const q = (k * 0.35 * (0.7 + hash(i) * 0.6) + hash(i + 4)) % 1; return <circle key={i} cx={(CX - 860 + hash(i + 2) * 1720) + Math.sin(k * 2 + i) * 24} cy={lerp(60, GY - 20, q)} r={2.5 + hash(i + 9) * 3} fill={WH} opacity={snow * Math.sin(q * Math.PI)} />; })}</g>
      <Hang x={CX - 480} y={GY - 470} />
      <Coat x={CX - 480} y={GY - 470} s={0.92} torn={torn} rot={Math.sin(k * 2.6) * 1.5} />
      <Pop x={CX - 480} y={GY - 600} text="WINTER" k={k} at={w} s={20} out={fb} />
      <Pop x={CX - 480} y={GY - 40 - 0} text="ZIP GONE" k={k} at={z + 0.2} dark s={18} out={fb} />
      <Cal2 x={CX - 20} y={GY - 300} head="WINTER" big="FEB" o={p(k, fb - 0.2, fb + 0.3)} flip={0} />
      <Wardrobe x={CX + 480} shut={p(k, wd, wd + 0.9, inOut)} o={p(k, fb, fb + 0.4)} />
    </g>); },
  /* so you buy another, and another: that's the thing about cheap, you keep paying for it */
  pile: ({k, d, ev}) => { const a = E(ev, 0, d * 0.2), b = E(ev, 1, d * 0.4), c = E(ev, 2, d * 0.75); const at = [0.1, a, b, b + 0.4, b + 0.8]; const xs = [-420, -210, 0, 210, 420]; const n = at.filter((t) => k >= t).length; return (
    <g><Spot x={CX} w={520} />
      <Rail x0={CX - 600} x1={CX + 600} rodY={GY - 470} />
      {xs.map((dx, i) => { const e = p(k, at[i], at[i] + 0.5, back); return e <= 0 ? null : <g key={i} transform={`translate(0 ${(1 - e) * -160})`} opacity={clamp(e * 2)}><Coat x={CX + dx} y={GY - 470} s={0.62} torn={0.7} rot={Math.sin(k * 2 + i) * 1.2} /><PTag x={CX + dx + 92} y={GY - 470 + 222} text="£30" e={p(k, at[i] + 0.2, at[i] + 0.6, back)} s={0.6} rot={-6} /></g>; })}
      <text x={CX} y={GY - 36} fontFamily={SANS} fontSize={110} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, 0.4, 0.8)}>{`£${30 * Math.max(1, n)}`}</text>
      <Fig x={CX + 730} y={GY} s={1.05} pose={k >= c ? 'tired' : 'stand'} k={k} flip lit={k < c} o={p(k, 0.2, 0.7)} />
    </g>); },
  /* the £200 coat, worn 300 times: about 67p a go */
  wear300: ({k, d, ev}) => { const a = E(ev, 0, 0.4), t3 = E(ev, 1, d * 0.45), s7 = E(ev, 2, d * 0.8); const n = 300 * p(k, t3 - 0.3, s7 - 0.1, inOut); return (
    <g><Spot x={CX - 520} w={300} />
      <Hang x={CX - 560} y={GY - 470} />
      <Coat x={CX - 560} y={GY - 470} fine glow={0.5 * p(k, a, a + 0.5)} rot={Math.sin(k * 2) * 1.4} />
      <PTag x={CX - 560 + 150} y={GY - 470 + 358} text="£200" hot rot={8} />
      <g opacity={p(k, t3 - 0.4, t3)}><DotGrid x={CX - 150} y={GY - 590} cols={30} rows={10} n={n} gap={22} r={5} /></g>
      <text x={CX + 170} y={GY - 310} fontFamily={SANS} fontSize={60} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={6} opacity={p(k, t3 + 0.4, t3 + 0.8)}>£200 ÷ 300</text>
      <text x={CX + 170} y={GY - 90} fontFamily={SANS} fontSize={190} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, s7, s7 + 0.35)} transform={`translate(${CX + 170} ${GY - 90}) scale(${0.7 + 0.3 * p(k, s7, s7 + 0.5, back)}) translate(${-(CX + 170)} ${-(GY - 90)})`}>67p</text>
      <Lbl x={CX + 170} y={GY - 22} s={22} o={p(k, s7 + 0.3, s7 + 0.7)}>A WEAR</Lbl>
    </g>); },
  /* the £30 coat, worn eight times: nearly four pounds a go */
  wear8: ({k, d, ev}) => { const a = E(ev, 0, d * 0.2), f = E(ev, 1, d * 0.65); const n = 8 * p(k, a, a + 1.6, lin); return (
    <g><Spot x={CX - 520} w={300} />
      <Hang x={CX - 560} y={GY - 470} />
      <Coat x={CX - 560} y={GY - 470} torn={0.5} rot={Math.sin(k * 2) * 1.4} />
      <PTag x={CX - 560 + 150} y={GY - 470 + 358} text="£30" rot={-8} />
      <g opacity={p(k, a - 0.3, a + 0.1)}><DotGrid x={CX - 150} y={GY - 520} cols={8} rows={1} n={n} gap={70} r={20} /></g>
      <text x={CX + 90} y={GY - 360} fontFamily={SANS} fontSize={64} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={6} opacity={p(k, a + 1.4, a + 1.9)}>£30 ÷ 8</text>
      <text x={CX + 90} y={GY - 130} fontFamily={SANS} fontSize={190} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, f, f + 0.35)} transform={`translate(${CX + 90} ${GY - 130}) scale(${0.7 + 0.3 * p(k, f, f + 0.5, back)}) translate(${-(CX + 90)} ${-(GY - 130)})`}>£3.75</text>
      <Lbl x={CX + 90} y={GY - 60} s={22} o={p(k, f + 0.3, f + 0.7)}>A WEAR</Lbl>
      <Pop x={CX + 560} y={GY - 130} text="VS 67p" k={k} at={f + 1.0} dark s={22} />
    </g>); },
  /* so before I buy anything big, I ask one thing: what does it cost every time I use it? */
  question: ({k, d, ev}) => { const bg = E(ev, 0, d * 0.15), ak = E(ev, 1, d * 0.3), c = E(ev, 2, d * 0.55), e1 = E(ev, 3, d * 0.75), u = E(ev, 4, d * 0.9); const n = 10 * p(k, e1, e1 + 1.0, lin); const pulse = p(k, c, c + 0.3) * (1 - p(k, c + 0.5, c + 1.2)); return (
    <g><Spot x={CX} w={560} />
      <g transform={`translate(0 ${(1 - p(k, bg - 0.2, bg + 0.4, back)) * 60})`} opacity={p(k, bg - 0.2, bg + 0.2)}>
        <ellipse cx={CX - 560} cy={GY - 470} rx={200} ry={200} fill="url(#halo)" opacity={0.3 + 0.6 * pulse} />
        <PTag x={CX - 560} y={GY - 600} text="PRICE" s={1.7 + 0.15 * pulse} rot={0} e={1} />
      </g>
      <text x={CX - 250} y={GY - 360} fontFamily={SANS} fontSize={150} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, e1 - 0.2, e1 + 0.2)}>÷</text>
      <g opacity={p(k, e1 - 0.2, e1 + 0.2)}><DotGrid x={CX - 80} y={GY - 430} cols={5} rows={2} n={n} gap={64} r={18} /><Lbl x={CX + 48} y={GY - 250} s={22}>EVERY USE</Lbl></g>
      <text x={CX + 330} y={GY - 360} fontFamily={SANS} fontSize={150} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, u - 0.2, u + 0.2)}>=</text>
      {/* the question waits on the right until the answer arrives */}
      <g opacity={p(k, ak - 0.1, ak + 0.3) * (1 - p(k, u, u + 0.2))}><circle cx={CX + 590} cy={GY - 360} r={150} fill="none" stroke={WH} strokeWidth={5} strokeDasharray="14 12" transform={`rotate(${k * 20} ${CX + 590} ${GY - 360})`} /><text x={CX + 590} y={GY - 310} fontFamily={SANS} fontSize={150} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">?</text></g>
      <Burst x={CX + 590} y={GY - 360} e={p(k, u, u + 0.8, lin)} r={150} />
      <g transform={`translate(${CX + 590} ${GY - 360}) scale(${p(k, u, u + 0.5, back)})`} opacity={p(k, u, u + 0.2)}><circle r={150} fill={WH} /><text y={-6} fontFamily={SANS} fontSize={52} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={4}>PER</text><text y={52} fontFamily={SANS} fontSize={52} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={4}>USE</text></g>
    </g>); },
  /* price, divided by uses: boots, a mattress, a decent pan deserve the budget */
  daily: ({k, d, ev}) => { const dv = E(ev, 0, 0.3), bo = E(ev, 1, d * 0.3), ma = E(ev, 2, d * 0.5), pa = E(ev, 3, d * 0.65), bu = E(ev, 4, d * 0.9); const lit = (t: number) => p(k, t - 0.1, t + 0.4) * (1 - 0.0); return (
    <g><Spot x={CX - 540} w={240} o={p(k, bo - 0.2, bo + 0.3)} /><Spot x={CX - 20} w={300} o={p(k, ma - 0.2, ma + 0.3)} /><Spot x={CX + 520} w={260} o={p(k, pa - 0.2, pa + 0.3)} />
      <g opacity={p(k, 0.1, 0.5)}>
        <Boot x={CX - 600} y={GY} s={1.25} glow={0.5 * lit(bo)} />
        <Mattress x={CX - 20} y={GY} s={0.95} glow={0.5 * lit(ma)} />
        <Pan x={CX + 380} y={GY} s={0.85} glow={0.5 * lit(pa)} steam={Math.max(0, k - pa)} />
      </g>
      <Pop x={CX - 500} y={GY - 290} text="BOOTS" k={k} at={bo} s={20} /><Pop x={CX - 20} y={GY - 270} text="MATTRESS" k={k} at={ma} s={20} /><Pop x={CX + 500} y={GY - 230} text="PAN" k={k} at={pa} s={20} />
      <Rain x={CX} w={1100} k={Math.max(0, k - bu) * 0.5} n={14} y0={GY - 500} y1={GY - 60} o={p(k, bu, bu + 0.4)} />
      <Pop x={CX} y={GY - 450} text="GIVE THEM THE BUDGET" k={k} at={bu + 0.1} dark s={24} />
    </g>); },
  /* cheap isn't always cheap, and expensive isn't always expensive */
  scale: ({k, d, ev}) => { const a = E(ev, 0, d * 0.25), b = E(ev, 1, d * 0.62); const ang = lerp(0, 13, p(k, a - 0.2, a + 0.9, back)) + lerp(0, -26, p(k, b, b + 1.0, back)); const per = k >= b + 0.45; const hl = (k: number) => 0; return (
    <g><Spot x={CX} w={620} />
      <Scale x={CX} ang={ang}
        left={<g><Coat x={0} y={22} s={0.38} torn={0.5} /><PTag x={0} y={214} text={per ? '£3.75' : '£30'} s={0.9} rot={0} /></g> as any}
        right={<g><Coat x={0} y={22} s={0.38} fine /><PTag x={0} y={214} text={per ? '67p' : '£200'} s={0.9} rot={0} hot /></g> as any} />
      <Pop x={CX} y={GY + 70} text={per ? 'PER USE' : 'PRICE'} k={k} at={a} dark s={26} />
    </g>); },
  /* don't ask what it costs: ask what it costs per use (under the closing line) */
  final: ({k}) => (
    <g><Spot x={CX} w={380} />
      <Hang x={CX - 780} y={GY - 470} />
      <Coat x={CX - 780} y={GY - 470} s={0.55} fine glow={0.4} rot={Math.sin(k * 2) * 1.2} />
      <Fig x={CX - 580} y={GY} s={1.0} pose="point" k={k} o={p(k, 0.2, 0.7)} />
      <PTag x={CX + 720} y={GY - 600} text="÷ USES" s={1.1} e={p(k, 0.2, 0.8, back)} rot={-6} hot />
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "DON'T ASK WHAT IT COSTS.|ASK WHAT IT COSTS PER USE.";

const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon6: React.FC<{audio?: string}> = ({audio}) => {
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
