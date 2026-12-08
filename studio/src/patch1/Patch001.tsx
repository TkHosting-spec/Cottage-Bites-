import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * PATCH NOTES · BUG #001 "I'll start Monday" (series pilot, studio/docs/PATCH_NOTES_FORMAT.md). House chassis, house score,
 * ONE METAPHOR PER SHOT, no counter HUD. Rotation picks: Time · inner-voice quote · Race · lateral track · paper and ink · 1 year.
 * Hero metaphor: the progress bar that resets after one miss (broken) vs the one that resumes (patched, Electric Blue).
 */
const TLD = TL as any;
export const PATCH001_SECONDS: number = TLD.duration;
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

/* ===================================================================== boredom helpers */
/** you: a still glowing orb (no figures) */
const Orb: React.FC<{x: number; y: number; r?: number; o?: number; dim?: number; lbl?: boolean}> = ({x, y, r = 46, o = 1, dim = 0, lbl}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 2.6} fill="url(#eiHalo)" opacity={1 - dim * 0.8} /><circle cx={x} cy={y} r={r} fill={dim > 0.5 ? C.dim : C.b3} stroke="#fff" strokeWidth={4} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" opacity={0.45} />{lbl && <Lbl x={x} y={y + r + 40} t="YOU" c={C.glow} s={18} />}</g>
);
/** an abstract phone: rounded slab with a lit screen */
const Phone: React.FC<{x: number; y: number; s?: number; lit?: number; o?: number; rot?: number; feed?: number}> = ({x, y, s = 1, lit = 1, o = 1, rot = 0, feed = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {lit > 0 && <circle r={170} fill="url(#eiHalo)" opacity={lit * 0.8} />}
    <rect x={-80} y={-150} width={160} height={300} rx={26} fill={C.navy} stroke="#fff" strokeWidth={5} />
    <rect x={-68} y={-134} width={136} height={268} rx={16} fill={lit > 0.5 ? C.deep : C.bg} />
    <clipPath id="boScr"><rect x={-68} y={-134} width={136} height={268} rx={16} /></clipPath>
    {lit > 0 && <g clipPath="url(#boScr)" opacity={lit}>{range(9).map((i) => { const y = -134 + ((i * 46 - feed * 260) % 414 + 414) % 414 - 40; return <g key={i}><rect x={-58} y={y} width={116} height={38} rx={8} fill={i % 3 ? C.dim : C.b3} /><rect x={-50} y={y + 10} width={60 - (i % 3) * 12} height={6} rx={3} fill={C.line} opacity={0.8} /><rect x={-50} y={y + 22} width={40} height={5} rx={2.5} fill={C.grey} /></g>; })}</g>}
    <rect x={-22} y={-146} width={44} height={8} rx={4} fill={C.bg} />
  </g>
);
/** a neural node web: deterministic points, edges within reach */
const NODES = range(34).map((i) => ({x: CX + (hash(i * 3.1) - 0.5) * 820, y: SY - 70 + (hash(i * 7.7) - 0.5) * 520, r: 5 + hash(i * 1.9) * 9}));
const Web: React.FC<{g: number; k: number; hub?: boolean; o?: number}> = ({g, k, hub, o = 1}) => (
  <g opacity={o}>
    {NODES.map((a, i) => NODES.slice(i + 1).map((b, j) => { const dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd > 230) return null; const e = clamp(g * 1.6 - hash(i * 31 + j) * 0.6); if (e <= 0) return null; const mx = lerp(a.x, b.x, e), my = lerp(a.y, b.y, e); return <g key={`${i}-${j}`}><line x1={a.x} y1={a.y} x2={mx} y2={my} stroke={C.glow} strokeWidth={2} opacity={0.55} />{e < 1 && <circle cx={mx} cy={my} r={4} fill="#fff" />}{e >= 1 && <circle cx={lerp(a.x, b.x, (k * 0.6 + hash(i + j)) % 1)} cy={lerp(a.y, b.y, (k * 0.6 + hash(i + j)) % 1)} r={3} fill="#fff" opacity={0.8} />}</g>; }))}
    {NODES.map((a, i) => { const e = clamp(g * 2 - hash(i) * 0.8); return <g key={i} opacity={e}>{hub && i % 6 === 0 && <circle cx={a.x} cy={a.y} r={a.r * 5} fill="url(#eiHalo)" />}<circle cx={a.x} cy={a.y} r={a.r} fill={i % 6 === 0 ? C.b3 : C.deep} stroke={i % 6 === 0 ? '#fff' : C.glow} strokeWidth={3} /></g>; })}
  </g>
);
const FEED = [['New message', '2s ago', 2], ['12 new posts', 'just now', 0], ['Breaking', 'tap to read', 1], ['You were mentioned', 'now', 2], ['Watch next', 'autoplay 3…', 0], ['Trending', '+48 since', 1], ['Reminder', 'now', 0], ['New video', 'from a channel', 1]] as const;

/* ===================================================================== overload helpers */
/** the laptop: the task that is always waiting */
const Laptop: React.FC<{x?: number; y?: number; s?: number; open?: number; o?: number; children?: React.ReactNode}> = ({x = CX, y = SY, s = 1, open = 1, o = 1, children}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(0 40) scale(1 ${Math.max(0.02, open)}) translate(0 -40)`}>
      <rect x={-300} y={-330} width={600} height={370} rx={22} fill={C.navy} stroke="#fff" strokeWidth={5} />
      <rect x={-280} y={-310} width={560} height={330} rx={10} fill={C.deep} />
      {open > 0.6 && <g opacity={p(open, 0.6, 1)}>{children}</g>}
    </g>
    <path d="M-340,40 H340 L310,72 H-310 Z" fill={C.dim} stroke={C.line} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
/** a document line, typed up to fraction f */
const DocLines: React.FC<{f: number; n?: number; x0?: number; y0?: number}> = ({f, n = 6, x0 = -240, y0 = -210}) => (
  <g>{range(n).map((i) => { const w = [440, 400, 460, 300, 420, 360][i % 6]; const fi = clamp(f * n - i); return <rect key={i} x={x0} y={y0 + i * 34} width={w * fi} height={12} rx={6} fill={C.line} opacity={0.75} />; })}</g>
);
const Cursor: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#fff'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,0 L0,34 L9,26 L16,42 L23,39 L16,23 L28,23 Z" fill={c} stroke={C.bg} strokeWidth={2.5} strokeLinejoin="round" />
);
/** a small dark "open loop" card */
const Loop: React.FC<{x: number; y: number; t: string; s?: number; o?: number; rot?: number; lit?: boolean}> = ({x, y, t, s = 1, o = 1, rot = 0, lit}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-30} width={300} height={60} rx={14} fill={lit ? C.b3 : C.deep} stroke={lit ? '#fff' : C.dim} strokeWidth={3} />
    <circle cx={-118} cy={0} r={11} fill="none" stroke={lit ? '#fff' : C.glow} strokeWidth={3} strokeDasharray="44 26" />
    <text x={-94} y={8} fontFamily={SANS} fontSize={22} fontWeight={700} fill={lit ? '#fff' : C.line}>{t}</text>
  </g>
);
const LOOPS = ['Reply to that email', 'Pay the bill', 'The Tuesday thing', 'Rename folders?', 'Book the dentist', 'Charger… where?', 'Groceries', 'That idea from 2am', '23 tabs open', 'Call them back', 'Update the slides', 'Is it bin day?'];

/* ===================================================================== middle helpers */
/* a buyer: round node with a shopping-bag glyph */
const Buyer: React.FC<{x: number; y: number; s?: number; o?: number; lit?: boolean}> = ({x, y, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit && <circle r={62} fill="url(#eiHalo)" />}
    <circle r={28} fill={lit ? C.b3 : C.deep} stroke="#fff" strokeWidth={3.5} />
    <path d="M-11,-5 h22 l-3,16 h-16 Z M-6,-5 v-4 a6,6 0 0 1 12,0 v4" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" />
  </g>
);
/* a seller: rounded-square node with a price-tag glyph */
const Seller: React.FC<{x: number; y: number; s?: number; o?: number; lit?: boolean}> = ({x, y, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit && <circle r={62} fill="url(#eiHalo)" />}
    <rect x={-27} y={-27} width={54} height={54} rx={12} fill={lit ? C.b3 : C.deep} stroke="#fff" strokeWidth={3.5} />
    <path d="M-12,-12 h12 l13,13 l-12,12 l-13,-13 Z" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" /><circle cx={-6} cy={-6} r={2.6} fill="#fff" />
  </g>
);
/* the middle: a glowing hub, rings breathing out */
const Hub: React.FC<{x: number; y: number; s?: number; o?: number; k?: number; lab?: string}> = ({x, y, s = 1, o = 1, k = 0, lab}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={150} fill="url(#eiHalo)" />
    {[0, 0.5].map((ph) => { const q = (k * 0.7 + ph) % 1; return <circle key={ph} r={44 + q * 70} fill="none" stroke={C.glow} strokeWidth={3 * (1 - q)} opacity={1 - q} />; })}
    <circle r={44} fill={C.b3} stroke="#fff" strokeWidth={4} />
    <path d="M0,-20 L20,0 L0,20 L-20,0 Z" fill="#fff" />
    {lab && <text y={84} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={3.6}>{lab}</text>}
  </g>
);
/* a link that draws itself (g 0..1) and carries a moving dash */
const Link: React.FC<{x1: number; y1: number; x2: number; y2: number; g?: number; k?: number; o?: number; c?: string; w?: number}> = ({x1, y1, x2, y2, g = 1, k = 0, o = 1, c = C.glow, w = 3}) => {
  if (g <= 0) return null;
  const x = lerp(x1, x2, g), y = lerp(y1, y2, g);
  return <g opacity={o}><line x1={x1} y1={y1} x2={x} y2={y} stroke={c} strokeWidth={w} strokeOpacity={0.45} /><line x1={x1} y1={y1} x2={x} y2={y} stroke="#fff" strokeWidth={w * 0.8} strokeDasharray="4 22" strokeDashoffset={-k * 70} strokeLinecap="round" /></g>;
};
/* a token (coin) travelling along a path of points, u 0..1 */
const along = (pts: number[][], u: number) => { const n = pts.length - 1; const q = clamp(u) * n; const i = Math.min(n - 1, Math.floor(q)); const f = q - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; c?: string}> = ({x, y, r = 14, o = 1, c = C.glow}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 2} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth={2.5} /><circle cx={x} cy={y} r={r * 0.5} fill="none" stroke="#fff" strokeWidth={2} opacity={0.8} /></g>
);
const Car: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-150,10 v-34 q0,-14 14,-18 l40,-10 l44,-38 h108 l50,40 l38,8 q16,4 16,18 v34 Z" fill={C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-84,-52 l36,-30 h48 v30 Z M14,-52 v-30 h46 l38,30 Z" fill={C.navy} stroke={C.glow} strokeWidth={3} strokeLinejoin="round" />
    {[-92, 92].map((wx) => <g key={wx}><circle cx={wx} cy={12} r={28} fill={C.bg} stroke="#fff" strokeWidth={4} /><circle cx={wx} cy={12} r={10} fill={C.grey} /></g>)}
  </g>
);
const House: React.FC<{x: number; y: number; s?: number; o?: number; lit?: boolean}> = ({x, y, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-100,0 v-110 l100,-80 l100,80 v110 Z" fill={C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-24} y={-70} width={48} height={70} rx={4} fill={lit ? C.b3 : C.navy} stroke="#fff" strokeWidth={3} />
    {[-66, 66].map((wx) => <rect key={wx} x={wx - 18} y={-110} width={36} height={32} rx={3} fill={lit ? C.glow : C.navy} stroke="#fff" strokeWidth={3} opacity={0.9} />)}
  </g>
);
const Store: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-90} y={-120} width={180} height={120} fill={C.deep} stroke="#fff" strokeWidth={4} />
    <path d="M-104,-120 l14,-40 h180 l14,40 Z" fill={C.b3} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    {range(5).map((i) => <path key={i} d={`M${-104 + i * 41.6},-120 a20.8,16 0 0 0 41.6,0`} fill={i % 2 ? C.b3 : '#fff'} stroke="#fff" strokeWidth={2} />)}
    <rect x={-22} y={-70} width={44} height={70} fill={C.navy} stroke="#fff" strokeWidth={3} /><rect x={-74} y={-84} width={40} height={36} fill={C.navy} stroke={C.glow} strokeWidth={2.5} /><rect x={34} y={-84} width={40} height={36} fill={C.navy} stroke={C.glow} strokeWidth={2.5} />
  </g>
);
const Truck: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-110} y={-92} width={150} height={80} rx={6} fill={C.deep} stroke="#fff" strokeWidth={4} />
    <path d="M44,-12 v-58 h40 l26,30 v28 Z" fill={C.navy} stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><path d="M58,-62 h22 l16,20 h-38 Z" fill={C.glow} opacity={0.8} />
    {[-76, -30, 78].map((wx) => <circle key={wx} cx={wx} cy={-6} r={16} fill={C.bg} stroke="#fff" strokeWidth={3.5} />)}
  </g>
);
const Warehouse: React.FC<{x: number; y: number; s?: number; o?: number; stock?: number}> = ({x, y, s = 1, o = 1, stock = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-120,0 v-120 l120,-50 l120,50 v120 Z" fill={C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-70} y={-90} width={140} height={90} fill={C.navy} stroke="#fff" strokeWidth={3} />
    {range(Math.round(stock * 9)).map((i) => <rect key={i} x={-64 + (i % 3) * 44} y={-28 - Math.floor(i / 3) * 30} width={40} height={26} rx={3} fill={C.b3} stroke="#fff" strokeWidth={2} />)}
  </g>
);
const Tick: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-14,0 l10,10 l20,-24" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={56} strokeDashoffset={56 * (1 - clamp(k))} />
);
/* two clusters of nodes (buyers left, sellers right) used by several scenes */
const CL = range(7).map((i) => ({x: 200 + hash(i * 4.1) * 120, y: SY - 260 + i * 62 + (hash(i * 2.3) - 0.5) * 30}));
const CR = range(7).map((i) => ({x: W - 200 - hash(i * 5.3) * 120, y: SY - 260 + i * 62 + (hash(i * 3.7) - 0.5) * 30}));
const Clusters: React.FC<{k: number; lit?: number; dimR?: number}> = ({k, lit = 0, dimR = 0}) => (
  <g>
    {[CL, CR].map((P, side) => <g key={side}>
      {P.slice(1).map((q, i) => <line key={i} x1={P[i].x} y1={P[i].y} x2={q.x} y2={q.y} stroke={C.line} strokeWidth={2} strokeOpacity={0.3} />)}
      {P.map((q, i) => { const a = clamp((k - i * 0.05) * 4); return side ? <Seller key={i} x={q.x} y={q.y + Math.sin(k * 1.6 + i) * 4} s={0.62 * a} lit={hash(i + 9) < lit} o={1 - dimR * 0.5} /> : <Buyer key={i} x={q.x} y={q.y + Math.sin(k * 1.4 + i) * 4} s={0.62 * a} lit={hash(i + 3) < lit} />; })}
    </g>)}
  </g>
);
/* the final constellation around one centre */
const NET = range(26).map((i) => { const a = (i / 26) * Math.PI * 2 + hash(i) * 0.2; const r = 230 + hash(i * 3.3) * 170; return {x: CX + Math.cos(a) * r * 1.05, y: SY - 70 + Math.sin(a) * r * 0.8, buyer: i % 2 === 0}; });

/* ===================================================================== patch-notes bug-001 helpers */
/* PATCH NOTES · BUG #001 "I'll start Monday". Paper-and-ink objects: a wall calendar whose Mondays glow, a Sunday-night
   plan, an ink blot, a pen that won't touch a marked page, smudged pages, and the hero metaphor: a progress bar that RESETS
   to zero after one miss (broken) vs the same bar that RESUMES (patched, the only Electric Blue flood). No people. */
const BASE = SY + 250;
/** month grid, Mondays in column 0; mon = how strongly Mondays glow (1 = only Mondays lit, 0 = every day equal) */
const Cal: React.FC<{k: number; mon?: number; ring?: number; even?: number; o?: number}> = ({k, mon = 1, ring = 0, even = 0, o = 1}) => {
  const cw = 86, ch = 66, x0 = CX - cw * 3.5, y0 = SY - 190;
  return (
    <g opacity={o}>
      <rect x={x0 - 24} y={y0 - 100} width={cw * 7 + 48} height={ch * 5 + 130} rx={22} fill={C.deep} stroke={C.line} strokeWidth={3} />
      {[x0 + 60, x0 + cw * 7 - 60].map((x, i) => <g key={i}><rect x={x - 8} y={y0 - 122} width={16} height={46} rx={8} fill={C.line} /></g>)}
      {DAYS.map((dn, i) => <text key={dn} x={x0 + cw * (i + 0.5)} y={y0 - 34} fontFamily={SANS} fontSize={20} fontWeight={800} fill={i === 0 ? lerp(0, 1, mon) > 0.5 ? C.glow : C.line : C.grey} textAnchor="middle" letterSpacing={2}>{dn}</text>)}
      {range(35).map((q) => {
        const c = q % 7, r = Math.floor(q / 7), isMon = c === 0;
        const lit = isMon ? mon * (0.75 + 0.25 * Math.sin(k * 3 + r)) : even;
        const x = x0 + c * cw + 5, y = y0 + r * ch;
        return (
          <g key={q}>
            <rect x={x} y={y} width={cw - 10} height={ch - 10} rx={10} fill={lit > 0.05 ? C.b2 : C.navy} fillOpacity={lit > 0.05 ? 0.25 + 0.5 * lit : 1} stroke={lit > 0.05 ? C.glow : C.dim} strokeWidth={lit > 0.05 ? 2.5 : 2} />
            <text x={x + 12} y={y + 26} fontFamily={SANS} fontSize={18} fontWeight={700} fill={lit > 0.3 ? '#fff' : C.grey}>{q + 1}</text>
          </g>);
      })}
      {ring > 0 && <circle cx={x0 + cw * 0.5} cy={y0 + ch * 2 + (ch - 10) / 2} r={52} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray={`${ring * 330} 400`} strokeLinecap="round" transform={`rotate(-90 ${x0 + cw * 0.5} ${y0 + ch * 2 + (ch - 10) / 2})`} />}
    </g>);
};
/** a notebook page: ruled lines, a margin, up to five written plan rows */
const PLAN = ['6:00  RUN', '7:00  READ', '8:00  DEEP WORK', 'NO SUGAR', 'BED BY 10'];
const Sheet: React.FC<{x?: number; y?: number; rot?: number; s?: number; rows?: number; ticks?: number; blot?: number; smudge?: number; o?: number; glow?: number}> = ({x = CX, y = SY, rot = 0, s = 1, rows = 0, ticks = 0, blot = 0, smudge = -1, o = 1, glow = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {glow > 0 && <circle r={380} fill="url(#eiHalo)" opacity={glow} />}
    <rect x={-210} y={-270} width={420} height={540} rx={14} fill={C.card} />
    <line x1={-150} y1={-270} x2={-150} y2={270} stroke={C.glow} strokeWidth={2.5} opacity={0.7} />
    {range(9).map((i) => <line key={i} x1={-210} y1={-190 + i * 54} x2={210} y2={-190 + i * 54} stroke={C.line} strokeWidth={2} />)}
    {PLAN.map((t0, i) => { const w = clamp(rows - i); if (w <= 0) return null; return (
      <g key={i}>
        <clipPath id={`pl${i}`}><rect x={-140} y={-250 + i * 80} width={340 * w} height={70} /></clipPath>
        <text x={-130} y={-200 + i * 80} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.bg} clipPath={`url(#pl${i})`} letterSpacing={1}>{t0}</text>
        {ticks > i && <path d={`M146,${-214 + i * 80} l14,14 l26,-30`} fill="none" stroke={C.b3} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
      </g>); })}
    {blot > 0 && <g transform={`translate(-20 -212) scale(${blot})`}>
      <path d="M0,-58 C34,-60 62,-30 58,4 C70,30 40,62 6,56 C-30,70 -66,40 -58,6 C-72,-24 -40,-58 0,-58 Z" fill={C.bg} />
      {range(7).map((q) => <circle key={q} cx={Math.cos(q * 0.9) * (80 + hash(q) * 30)} cy={Math.sin(q * 0.9) * (70 + hash(q * 2) * 30)} r={5 + hash(q * 3) * 9} fill={C.bg} />)}
    </g>}
    {smudge >= 0 && <g transform={`translate(${(hash(smudge) - 0.5) * 240} ${(hash(smudge * 3.3) - 0.5) * 360}) rotate(${hash(smudge * 7) * 90})`}>
      <ellipse rx={42} ry={22} fill={C.grey} opacity={0.75} /><ellipse cx={30} cy={14} rx={14} ry={9} fill={C.grey} opacity={0.5} />
    </g>}
  </g>
);
/** a capped pen, nib down, pointing at (x, y) */
const Pen: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 20, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0,0 L-12,-40 L12,-40 Z" fill={C.line} />
    <rect x={-16} y={-300} width={32} height={262} rx={10} fill={C.deep} stroke="#fff" strokeWidth={3} />
    <rect x={-16} y={-300} width={32} height={70} rx={10} fill={C.grey} />
    <rect x={14} y={-290} width={8} height={90} rx={4} fill={C.line} />
  </g>
);
/** the day-progress bar: n pips; v = filled pips (fractional), miss = index of the missed pip (-1 none), blue = patched glow */
const Bar: React.FC<{y?: number; v: number; miss?: number; blue?: number; n?: number; w?: number; o?: number; sweep?: number}> = ({y = SY, v, miss = -1, blue = 0, n = 10, w = 640, o = 1, sweep = -1}) => {
  const x0 = CX - w / 2, pw = w / n;
  return (
    <g opacity={o}>
      <rect x={x0 - 18} y={y - 52} width={w + 36} height={104} rx={52} fill={C.navy} stroke={blue > 0.5 ? C.glow : C.line} strokeWidth={3} />
      {range(n).map((i) => { const f = clamp(v - i); const isMiss = i === miss; return (
        <g key={i}>
          <rect x={x0 + i * pw + 6} y={y - 32} width={pw - 12} height={64} rx={14} fill={C.dim} opacity={0.5} />
          {f > 0 && !isMiss && <rect x={x0 + i * pw + 6} y={y - 32} width={(pw - 12) * f} height={64} rx={14} fill={blue > 0 && i > miss && miss >= 0 ? C.b3 : blue > 0.5 ? C.b3 : C.line} />}
          {isMiss && v > i && <g><rect x={x0 + i * pw + 6} y={y - 32} width={pw - 12} height={64} rx={14} fill="none" stroke={C.grey} strokeWidth={3} strokeDasharray="6 6" /><path d={`M${x0 + i * pw + pw / 2 - 14},${y - 14} l28,28 M${x0 + i * pw + pw / 2 + 14},${y - 14} l-28,28`} stroke={C.grey} strokeWidth={5} strokeLinecap="round" /></g>}
        </g>); })}
      {blue > 0 && <rect x={x0 - 18} y={y - 52} width={w + 36} height={104} rx={52} fill="none" stroke={C.b3} strokeWidth={8} opacity={blue * 0.8} filter="url(#g2S)" />}
      {sweep >= 0 && sweep <= 1 && <rect x={x0 - 18 + (w + 36) * sweep - 60} y={y - 60} width={120} height={120} fill="url(#eiScan)" opacity={Math.sin(sweep * Math.PI)} />}
    </g>);
};
const DayNum: React.FC<{y: number; n: number; c?: string}> = ({y, n, c = '#fff'}) => (
  <g><text x={CX} y={y} fontFamily={SANS} fontSize={30} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={8}>DAY</text>
    <text x={CX} y={y + 110} fontFamily={SANS} fontSize={120} fontWeight={800} fill={c} textAnchor="middle" style={{fontVariantNumeric: 'tabular-nums'}}>{n}</text></g>
);
/** a row of day tiles (week strip) */
const Week: React.FC<{y?: number; lit?: (i: number) => number; x?: (i: number) => number; n?: number; o?: number; labels?: string[]}> = ({y = SY, lit = () => 0, x = (i) => CX + (i - 3) * 92, n = 7, o = 1, labels}) => (
  <g opacity={o}>{range(n).map((i) => { const l = lit(i); const lab = (labels ?? DAYS)[i % 7]; return (
    <g key={i} transform={`translate(${x(i)} ${y})`}>
      <rect x={-40} y={-56} width={80} height={112} rx={14} fill={l > 0 ? C.b2 : C.navy} fillOpacity={l > 0 ? 0.3 + 0.6 * l : 1} stroke={l > 0 ? C.glow : C.dim} strokeWidth={l > 0 ? 3 : 2} />
      <text x={0} y={-22} fontFamily={SANS} fontSize={18} fontWeight={800} fill={l > 0.3 ? '#fff' : C.grey} textAnchor="middle" letterSpacing={2}>{lab}</text>
    </g>); })}</g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* the wall calendar: only the Mondays glow, and a marker circles the next one */
  calendar: ({k}) => { const e = p(k, 0, 0.6, back); return (
    <g transform={`translate(${CX} ${SY}) scale(${0.85 + 0.15 * e}) translate(${-CX} ${-SY})`} opacity={clamp(e * 2)}><Cal k={k} ring={p(k, 0.5, 1.6, inOut)} /></g>); },
  /* tear-off pages: every page underneath says MON again */
  mondays: ({k, d}) => { const cyc = d / 3; const q = Math.floor(k / cyc), u = (k % cyc) / cyc; const lift = p(u, 0.45, 1, inOut); return (
    <g>
      {[2, 1].map((z) => <Page key={z} x={CX + z * 14} y={SY - 40 + z * 14} w={380} h={460} top="NEXT WEEK" big="MON" o={1 - z * 0.3} />)}
      <Page x={CX + lift * 120} y={SY - 40 - lift * 380} w={380} h={460} top="NEXT WEEK" big="MON" rot={lift * 28} o={1 - lift} glow={q % 2 === 0} />
    </g>); },
  /* Sunday night: the plan writes itself, neatly, line by line, under a crescent moon */
  plan: ({k, d}) => (
    <g>
      <g transform={`translate(${CX + 230} ${SY - 330})`}><circle r={70} fill="url(#eiHalo)" /><path d="M10,-40 A42,42 0 1 0 30,30 A34,34 0 1 1 10,-40 Z" fill={C.line} /></g>
      <text x={CX - 210} y={SY - 300} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.glow} letterSpacing={6}>SUNDAY · 21:00</text>
      <Sheet y={SY + 10} rows={p(k, 0.1, d * 0.85, lin) * 5} ticks={0} />
    </g>),
  /* Monday: one drop of ink lands on 6:00 RUN, spreads, and the whole page is torn off */
  blot: ({k, d}) => { const fall = p(k, 0.05, 0.55, Easing.in(Easing.quad)); const spread = p(k, 0.55, 1.0, back); const off = p(k, d * 0.62, d, inOut); return (
    <g>
      <Sheet y={SY + 10} rows={0} o={off} />
      <Sheet x={CX + off * 520} y={SY + 10 - off * 120} rot={off * 24} rows={5} blot={spread} o={1 - off * 0.8} />
      {fall < 1 && <ellipse cx={CX - 20} cy={lerp(SY - 600, SY - 202, fall)} rx={14} ry={22} fill={C.bg} stroke={C.line} strokeWidth={2} />}
    </g>); },
  /* by Wednesday the week slides past and the next Monday lights up */
  slide: ({k, d}) => { const u = p(k, 0.1, d * 0.9, inOut); const cur = u * 7; return (
    <g>
      <Week n={9} x={(i) => CX + (i - 1) * 104 - u * 520} labels={[...DAYS, 'MON', 'TUE']} lit={(i) => (i === 7 ? 0.5 + 0.5 * Math.sin(k * 4) : 0)} />
      {range(9).map((i) => (i < cur && i !== 7 ? <path key={i} d={`M${CX + (i - 1) * 104 - u * 520 - 18},${SY + 2} l36,36 M${CX + (i - 1) * 104 - u * 520 + 18},${SY + 2} l-36,36`} stroke={C.grey} strokeWidth={5} strokeLinecap="round" /> : null))}
      <circle cx={CX + (cur - 1) * 104 - u * 520} cy={SY - 110} r={12} fill="#fff" />
    </g>); },
  /* the pen hovers over a page with one mark on it, dips, and pulls back every time */
  pen: ({k}) => { const dip = 0.5 + 0.5 * Math.sin(k * 3.2 - 1.5); return (
    <g>
      <Sheet y={SY + 40} rows={0} smudge={3} s={0.9} />
      <Pen x={CX + 40} y={SY - 40 - 160 * (1 - dip) - 10} rot={22} />
    </g>); },
  /* the clean page: perfect, glowing, and drifting further out of reach */
  clean: ({k, d}) => { const up = p(k, 0, d, lin); return (
    <g>
      <polygon points={`${CX - 40},${SY - 700} ${CX + 40},${SY - 700} ${CX + 260},${SY + 250} ${CX - 260},${SY + 250}`} fill="url(#eiSpot)" />
      <Sheet y={SY - 120 - up * 160} s={0.62 - up * 0.12} rows={0} glow={0.8} />
      <Pen x={CX + 10} y={SY + 220} rot={0} s={0.8} />
    </g>); },
  /* life's pages: each one lands on the pile with a smudge already on it */
  smudged: ({k}) => (
    <g>{range(5).map((i) => { const a = p(k, 0.05 + i * 0.36, 0.45 + i * 0.36, Easing.out(Easing.quad)); if (a <= 0) return null; return (
      <Sheet key={i} x={CX + (hash(i * 5) - 0.5) * 60} y={lerp(SY - 900, SY - i * 10, a)} rot={(hash(i * 2) - 0.5) * 18 * a + (1 - a) * 30} s={0.78} smudge={i + 1} />); })}</g>),
  /* BROKEN: the bar fills four days, one miss, and it snaps back to zero; then again */
  reset: ({k, d}) => { const cyc = d / 2; const u = k % cyc; const fill = p(u, 0.05, cyc * 0.5, lin) * 4; const snap = p(u, cyc * 0.68, cyc * 0.82, inOut); const v = (fill + (fill >= 4 && u > cyc * 0.55 ? 1 : 0)) * (1 - snap); const n = Math.round(Math.min(4, fill) * (1 - snap)); return (
    <g>
      <DayNum y={SY - 260} n={n} />
      <Bar y={SY + 80} v={v} miss={u > cyc * 0.55 && snap < 0.99 ? 4 : -1} />
    </g>); },
  /* one missed Tuesday, and the rest of the week goes dark with it */
  week: ({k, d}) => { const miss = p(k, 0.1, 0.4); const dark = p(k, 0.5, d * 0.9, lin) * 6; return (
    <g>
      <Week lit={(i) => (i === 0 ? 1 : i === 1 ? 0 : i - 1 < dark ? 0 : 0.35)} />
      <path d={`M${CX - 3 * 92 + 92 - 18},${SY - 4} l36,36 M${CX - 3 * 92 + 92 + 18},${SY - 4} l-36,36`} stroke={C.grey} strokeWidth={6} strokeLinecap="round" opacity={miss} />
      {range(5).map((i) => (i < dark - 0.5 ? <rect key={i} x={CX + (i - 1) * 92 - 40} y={SY - 56} width={80} height={112} rx={14} fill={C.bg} opacity={0.6} /> : null))}
    </g>); },
  /* PATCH: a start pin drops straight into the middle of the week */
  middle: ({k}) => { const dr = p(k, 0.05, 0.5, back); return (
    <g>
      <Week lit={(i) => (i === 3 ? dr : 0)} />
      <g transform={`translate(${CX} ${lerp(SY - 600, SY - 110, dr)})`}><circle r={26} fill={C.b3} stroke="#fff" strokeWidth={4} /><line x1={0} y1={26} x2={0} y2={56} stroke="#fff" strokeWidth={5} /></g>
      {dr > 0.98 && <circle cx={CX} cy={SY} r={60 + (k - 0.5) * 300} fill="none" stroke={C.glow} strokeWidth={3} opacity={clamp(1 - (k - 0.5) * 1.5)} />}
    </g>); },
  /* Tuesday at four counts: the clock lands on 4:00 and a tick stamps it */
  clock4: ({k}) => { const m = lerp(0.25, 1, p(k, 0, 0.7, inOut)); return (
    <g>
      <Clock x={CX} y={SY - 60} r={230} m={m} h={lerp(3.25, 4, p(k, 0, 0.7, inOut)) / 12} trail={1 - p(k, 0.5, 0.9)} />
      <text x={CX} y={SY + 260} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={10}>TUE</text>
      {k > 0.75 && <Tick x={CX + 200} y={SY - 260} s={1.6} k={p(k, 0.75, 1.05)} c={C.glow} />}
    </g>); },
  /* half a workout counts: a dumbbell, a ring that fills to half, and it lights anyway */
  half: ({k}) => { const r = 230, f = p(k, 0.05, 0.75, inOut) * 0.5; const c = 2 * Math.PI * r; return (
    <g>
      <circle cx={CX} cy={SY - 40} r={r} fill="none" stroke={C.dim} strokeWidth={22} />
      <circle cx={CX} cy={SY - 40} r={r} fill="none" stroke={f >= 0.49 ? C.glow : C.line} strokeWidth={22} strokeLinecap="round" strokeDasharray={`${c * f} ${c}`} transform={`rotate(-90 ${CX} ${SY - 40})`} />
      <g transform={`translate(${CX} ${SY - 40}) rotate(-20)`}>
        <rect x={-120} y={-12} width={240} height={24} rx={12} fill={C.line} />
        {[-1, 1].map((sd) => <g key={sd}><rect x={sd * 100 - 22} y={-64} width={44} height={128} rx={12} fill={C.deep} stroke="#fff" strokeWidth={4} /><rect x={sd * 140 - 14} y={-44} width={28} height={88} rx={10} fill={C.deep} stroke="#fff" strokeWidth={4} /></g>)}
      </g>
    </g>); },
  /* one page counts: a book, a single page turns over and settles */
  onepage: ({k}) => { const tu = p(k, 0.1, 0.8, inOut); const sx = Math.cos(tu * Math.PI); return (
    <g>
      <path d={`M${CX},${SY - 160} L${CX - 320},${SY - 200} L${CX - 320},${SY + 140} L${CX},${SY + 180} Z`} fill={C.card} />
      <path d={`M${CX},${SY - 160} L${CX + 320},${SY - 200} L${CX + 320},${SY + 140} L${CX},${SY + 180} Z`} fill={C.card} />
      {range(6).map((i) => <g key={i}><line x1={CX - 280} y1={SY - 130 + i * 48} x2={CX - 40} y2={SY - 110 + i * 48} stroke={C.line} strokeWidth={6} /><line x1={CX + 40} y1={SY - 110 + i * 48} x2={CX + 280} y2={SY - 130 + i * 48} stroke={C.line} strokeWidth={6} /></g>)}
      <path d={`M${CX},${SY - 160} L${CX + 320 * sx},${SY - 200 - Math.sin(tu * Math.PI) * 60} L${CX + 320 * sx},${SY + 140 - Math.sin(tu * Math.PI) * 60} L${CX},${SY + 180} Z`} fill={sx > 0 ? '#fff' : C.card} stroke={C.line} strokeWidth={2} />
      <line x1={CX} y1={SY - 160} x2={CX} y2={SY + 180} stroke={C.grey} strokeWidth={4} />
      {k > 0.85 && <Tick x={CX} y={SY - 300} s={1.6} k={p(k, 0.85, 1.15)} c={C.glow} />}
    </g>); },
  /* PATCHED: same bar, same miss; it pauses, then a blue sweep and it carries on from where it was */
  resume: ({k, d}) => { const fill = p(k, 0.02, d * 0.3, lin) * 4; const go = p(k, d * 0.55, d * 0.95, lin); const v = k < d * 0.36 ? fill : 5 + go * 3; const blue = p(k, d * 0.5, d * 0.62); const n = k < d * 0.36 ? Math.round(fill) : 4 + Math.round(go * 3); return (
    <g>
      <circle cx={CX} cy={SY + 80} r={460} fill="url(#eiHalo)" opacity={blue * 0.7} />
      <DayNum y={SY - 260} n={n} c={blue > 0.5 ? C.glow : '#fff'} />
      <Bar y={SY + 80} v={v} miss={k > d * 0.36 ? 4 : -1} blue={blue} sweep={(k - d * 0.5) / (d * 0.3)} />
    </g>); },
  /* a year: RESTART keeps falling back to the start line; RESUME walks all 52 weeks */
  race: ({k, d}) => { const u = p(k, 0.1, d * 0.92, lin); const W0 = 640, x0 = CX - W0 / 2; const rs = (u * 3.2) % 1 * 0.28; return (
    <g>
      {range(53).map((i) => <line key={i} x1={x0 + (W0 * i) / 52} y1={SY - 230} x2={x0 + (W0 * i) / 52} y2={SY - (i % 13 ? 216 : 200)} stroke={i % 13 ? C.dim : C.line} strokeWidth={3} />)}
      <text x={x0} y={SY - 250} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.grey} letterSpacing={4}>WEEK 1</text>
      <text x={x0 + W0} y={SY - 250} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.grey} textAnchor="end" letterSpacing={4}>WEEK 52</text>
      {[0, 1].map((j) => { const y = SY - 110 + j * 200; const v = j ? u : rs; return (
        <g key={j}>
          <text x={x0} y={y - 46} fontFamily={SANS} fontSize={26} fontWeight={800} fill={j ? C.glow : C.grey} letterSpacing={6}>{j ? 'RESUME' : 'RESTART'}</text>
          <rect x={x0} y={y - 26} width={W0} height={52} rx={26} fill={C.navy} stroke={C.dim} strokeWidth={2} />
          <rect x={x0} y={y - 26} width={Math.max(52, W0 * v)} height={52} rx={26} fill={j ? C.b3 : C.grey} />
          {j === 1 && <circle cx={x0 + Math.max(26, W0 * v - 26)} cy={y} r={60} fill="url(#eiHalo)" />}
        </g>); })}
    </g>); },
  /* Monday's START button: lovely, glowing, and then it just becomes a day */
  button: ({k, d}) => { const off = p(k, d * 0.35, d * 0.9, inOut); return (
    <g>
      <circle cx={CX} cy={SY - 40} r={330} fill="url(#eiHalo)" opacity={1 - off} />
      <circle cx={CX} cy={SY - 40} r={220} fill={C.navy} stroke={C.dim} strokeWidth={6} />
      <circle cx={CX} cy={SY - 50} r={180} fill={off < 0.5 ? C.b3 : C.deep} fillOpacity={1 - off * 0.7} stroke="#fff" strokeOpacity={1 - off * 0.7} strokeWidth={5} />
      <text x={CX} y={SY - 70} fontFamily={SANS} fontSize={50} fontWeight={800} fill="#fff" fillOpacity={1 - off * 0.6} textAnchor="middle" letterSpacing={10}>START</text>
      <text x={CX} y={SY - 10} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.card} fillOpacity={1 - off * 0.6} textAnchor="middle" letterSpacing={8}>MON</text>
    </g>); },
  /* the calendar again: the Mondays dim to match the rest, and every day carries the same soft light */
  calm: ({k, d}) => { const u = p(k, 0.1, d * 0.8, inOut); return <Cal k={k} mon={1 - u * 0.65} even={u * 0.35} />; },
  /* Patch installed: the install bar completes, the tick lands; then the comment box opens for the next bug */
  installed: ({k}) => { const f = p(k, 0.05, 1.0, inOut); const ok = p(k, 1.0, 1.35, back); const box = p(k, 1.9, 2.4); const typed = 'MY BUG IS…'.slice(0, Math.floor(clamp((k - 2.4) / 1.2) * 10)); return (
    <g>
      <g opacity={1 - box * 0.85} transform={`translate(0 ${-box * 140})`}>
        <text x={CX - 300} y={SY - 160} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.glow} letterSpacing={6} style={{fontVariantNumeric: 'tabular-nums'}}>PATCH #001</text>
        <text x={CX + 300} y={SY - 160} fontFamily={SANS} fontSize={26} fontWeight={800} fill="#fff" textAnchor="end" style={{fontVariantNumeric: 'tabular-nums'}}>{`${Math.round(f * 100)}%`}</text>
        <rect x={CX - 300} y={SY - 130} width={600} height={40} rx={20} fill={C.navy} stroke={C.dim} strokeWidth={2} />
        <rect x={CX - 300} y={SY - 130} width={Math.max(40, 600 * f)} height={40} rx={20} fill={C.b3} />
        {ok > 0 && <g transform={`translate(${CX} ${SY + 40}) scale(${ok})`}><circle r={90} fill={C.b3} /><circle r={150} fill="url(#eiHalo)" /><path d="M-40,0 l28,28 l54,-58" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></g>}
      </g>
      {box > 0 && <g opacity={box} transform={`translate(0 ${(1 - box) * 60})`}>
        <path d={`M${CX - 300},${SY - 20} h600 a24,24 0 0 1 24,24 v130 a24,24 0 0 1 -24,24 h-460 l-50,46 v-46 h-90 a24,24 0 0 1 -24,-24 v-130 a24,24 0 0 1 24,-24 Z`} fill={C.deep} stroke={C.line} strokeWidth={3} />
        <text x={CX - 260} y={SY + 90} fontFamily={SANS} fontSize={48} fontWeight={800} fill="#fff" letterSpacing={2}>{typed}<tspan fill={C.glow} opacity={Math.floor(k * 2.5) % 2 ? 1 : 0}>|</tspan></text>
      </g>}
    </g>); },
};
/* where each demo base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {plan: 290, blot: 290, pen: 300, smudged: 280, onepage: 190};
/* ===================================================================== board */
const ALT = "TELL ME YOUR BUG.|BEST ONE GETS PATCHED NEXT.";
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS: number[] = [];

export const Patch001: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const SPLIT: number = TLD.split ?? 1e9;
  const L0 = lines[li], dm = demos[di];
  const last = li === lines.length - 1;
  const L = last && t >= SPLIT ? {...L0, s: SPLIT, head: ALT} : last ? {...L0, e: Math.min(L0.e, SPLIT)} : L0;
  const SPACE = 1100, GL = 0.8, FY = 1500, Z = 1.2;
  const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const lineOf = (tt: number) => { let q = 0; while (q < lines.length - 1 && lines[q + 1].s <= tt) q++; return q; };
  const act = (q: number) => (q <= 5 ? 0 : q <= 7 ? 1 : 2);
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
  const burst = 0;
  const pull = 0;
  const frag = Math.max(imp * 0.9, burst);
  // headline: words rise in one after another (kinetic), RGB-split on interruptions
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.length)) * 0.66));
  let wi = 0;
  const headline = (fill2: string | null, dx: number, op: number) => (
    <g opacity={op * (1 - hout)} transform={`translate(${dx} 0)`}>
      {parts.map((ln, j) => (
        <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j >= 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
          {(() => { let prev = 0; return ln.split(' ').map((w, q) => { const a = antic(t, L.s - 0.08 + (wi++) * 0.05, 0.36, 0.06); const off = (1 - clamp(a)) * 36; const dy = off - prev; prev = off; return <tspan key={q} dy={dy} opacity={clamp(a * 2.2)}>{w + (q < ln.split(' ').length - 1 ? ' ' : '')}</tspan>; }); })()}
        </text>
      ))}
    </g>
  );
  const nums = (q: number) => { const n = (lines[Math.max(0, q)].pill.match(/\d+/g) || ['0', '0']).map((v) => parseInt(v, 10)); return [n[0], n[n.length - 1]]; };
  const pk = p(t, L0.s, L0.s + 0.7, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
  const prepN = Math.round(lerp(n0[0], n1[0], pk)), doneN = Math.round(lerp(n0[1], n1[1], pk));
  const pillHi = ai === 2;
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
      const fx: string = 'blur'; // one calm transition everywhere: a smooth directional slide
      const newAct = lj !== act(lineOf(demos[Math.max(0, di - 1)].s + 0.001));
      if (fx === 'pop' || newAct) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
      if (!newAct) {
        if (fx === 'glitch' && q < 0.26) { glitch = 1 - q / 0.26; fxX = Math.sin(q * 200) * 30 * glitch; o = Math.floor(q * 40) % 3 ? 1 : 0.35; }
        if (fx === 'wipe') wipe = p(t, dm.s, dm.s + 0.42, inOut);
        if (fx === 'iris') iris = p(t, dm.s, dm.s + 0.45, inOut);
        if (fx === 'blur') { const e = p(t, dm.s, dm.s + 0.45); fxX = (1 - e) * 170; blurX = (1 - e) * 14; o = clamp(e * 3); }
      }
    }
    const fo = FLOOR[dj.id] ?? 250;
    const bob = Math.sin(t * 1.4 + j) * 3;
    return (
      <g key={j} opacity={o} transform={`translate(${CX + sx + fxX} ${FY - fo * Z * sc + bob}) scale(${Z * sc * 1.12}) translate(${-CX} ${-SY})`}>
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
        {ai < 2 && range(Math.round(22 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} opacity={focusOn} />}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>


        {/* series signature: the bug stamp, about 1.5 s at the open, then it dissolves (no persistent HUD) */}
        {t < 2.6 && <g opacity={p(t, 0.15, 0.5) * (1 - p(t, 1.9, 2.5, inOut))} transform={`translate(${CX} ${330 - 10 * p(t, 0.15, 0.6)})`}>
          <rect x={-118} y={-34} width={236} height={52} rx={26} fill="none" stroke={C.glow} strokeWidth={2} />
          <text x={0} y={2} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={6} style={{fontVariantNumeric: 'tabular-nums'}}>BUG #001</text>
        </g>}
        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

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
