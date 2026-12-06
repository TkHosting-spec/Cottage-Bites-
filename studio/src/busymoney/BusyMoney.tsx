import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * BE BUSY OR MAKE MONEY? (The Focus OS). Client: voice only (no background sound), about 60 s, motivational delivery,
 * ONE METAPHOR PER SHOT, visually rich, house palette (overrides the guide's colours).
 * Visual thread: a to-do list fills with ticks while the bank balance and the one big project stay still; then the noise falls away and one block grows.
 * The pill counts tasks done vs real progress; the margins mirror them: tasks (left, grey), progress (right, blue).
 */
const TLD = TL as any;
export const BUSYMONEY_SECONDS: number = TLD.duration;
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

/* ===================================================================== busy helpers */
/* one metaphor per shot: a to-do list that fills with ticks while the bank balance and the one big project stay
   still; attention splitting into beams; a thread cut by every ping; blueprints stacking while nothing gets built;
   then the noise falls away and one block grows. No concept words on screen. */
/* a to-do card centred on x,y: n rows, `done` rows ticked (fractional = the next one ticking) */
const Todo: React.FC<{x: number; y: number; n?: number; done: number; s?: number; o?: number; w?: number}> = ({x, y, n = 6, done, s = 1, o = 1, w = 560}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-w / 2} y={-n * 37 - 30} width={w} height={n * 74 + 60} rx={26} fill={C.navy} stroke="#fff" strokeWidth={4} />
    {range(n).map((i) => { const yy = -n * 37 + i * 74 + 30; const k = clamp(done - i); const lw = [300, 240, 330, 210, 280, 250, 310, 230][i % 8]; return (
      <g key={i}>
        <rect x={-w / 2 + 34} y={yy - 22} width={44} height={44} rx={10} fill={k >= 1 ? C.b3 : 'none'} stroke={k > 0 ? '#fff' : C.grey} strokeWidth={3} />
        {k > 0 && <Tick x={-w / 2 + 56} y={yy + 2} s={0.95} k={k} />}
        <rect x={-w / 2 + 104} y={yy - 7} width={lw} height={14} rx={7} fill={k >= 1 ? C.grey : C.line} opacity={k >= 1 ? 0.6 : 0.85} />
        {k > 0 && <line x1={-w / 2 + 96} y1={yy} x2={-w / 2 + 96 + (lw + 16) * k} y2={yy} stroke={C.glow} strokeWidth={3} />}
      </g>); })}
  </g>
);
/* a horizontal progress bar, f = 0..1 */
const PBar: React.FC<{x: number; y: number; w?: number; h?: number; f: number; o?: number; glow?: boolean}> = ({x, y, w = 700, h = 56, f, o = 1, glow}) => (
  <g opacity={o}>
    {glow && <ellipse cx={x - w / 2 + w * f} cy={y} rx={160} ry={90} fill="url(#eiHalo)" />}
    <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={C.bg} stroke={C.line} strokeWidth={3} />
    <rect x={x - w / 2 + 6} y={y - h / 2 + 6} width={Math.max(0, (w - 12) * f)} height={h - 12} rx={(h - 12) / 2} fill={C.b3} />
  </g>
);
/* a small task tile (message / folder / tab glyph) */
const Tile: React.FC<{x: number; y: number; i: number; s?: number; o?: number; lit?: boolean}> = ({x, y, i, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-40} y={-40} width={80} height={80} rx={18} fill={lit ? C.b3 : C.deep} stroke={lit ? '#fff' : C.line} strokeWidth={3} />
    {i % 4 === 0 && <Chat x={0} y={0} s={0.9} c="#fff" />}
    {i % 4 === 1 && <path d="M-24,-14 h16 l6,6 h26 v26 h-48 Z" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinejoin="round" />}
    {i % 4 === 2 && <Envl x={0} y={0} s={0.9} c="#fff" />}
    {i % 4 === 3 && <path d="M-12,-16 L16,0 L-12,16 Z" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinejoin="round" />}
  </g>
);
/* the one big project: a heavy block with its own bar */
const Block: React.FC<{x: number; y: number; f: number; s?: number; o?: number; lit?: number}> = ({x, y, f, s = 1, o = 1, lit = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 && <circle r={260} fill="url(#eiHalo)" opacity={lit} />}
    <rect x={-150} y={-150} width={300} height={300} rx={30} fill={C.deep} stroke="#fff" strokeWidth={5} />
    <rect x={-150} y={150 - 300 * f} width={300} height={300 * f} rx={f > 0.9 ? 30 : 6} fill={C.b3} opacity={0.9} />
    <rect x={-150} y={-150} width={300} height={300} rx={30} fill="none" stroke="#fff" strokeWidth={5} />
    <path d="M-60,-20 h120 M-60,20 h80" stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
  </g>
);

const PINS = [34, 12, 46, 22];
const steps = (x0: number, y0: number, h: number[], w = 34) => { let d = `M${x0},${y0}`; h.forEach((v, i) => { d += ` L${x0 + i * w},${y0 - v} L${x0 + (i + 1) * w},${y0 - v}`; }); return d + ` L${x0 + h.length * w},${y0}`; };
const Key: React.FC<{x: number; y: number; teeth: number[]; lit?: number; o?: number; s?: number}> = ({x, y, teeth, lit = 0, o = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 && <circle cx={-120} cy={0} r={140} fill="url(#eiHalo)" opacity={lit} />}
    <circle cx={-250} cy={0} r={46} fill="none" stroke="#fff" strokeWidth={8} />
    <circle cx={-250} cy={0} r={14} fill="none" stroke={C.grey} strokeWidth={4} />
    <rect x={-204} y={-4} width={204} height={26} rx={6} fill={lit > 0.5 ? C.b3 : C.deep} stroke="#fff" strokeWidth={4} />
    <path d={steps(-150, -4, teeth)} fill={lit > 0.5 ? C.b3 : C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const Lock: React.FC<{x: number; y: number; open?: number; lit?: number; o?: number; s?: number}> = ({x, y, open = 0, lit = 0, o = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit > 0 && <circle cx={0} cy={0} r={190} fill="url(#eiHalo)" opacity={lit} />}
    <path d={`M-62,${-90 - 50 * open} v-50 a62,62 0 0 1 124,0 v${50 + 40 * (1 - open)}`} fill="none" stroke={lit > 0.5 ? C.glow : C.line} strokeWidth={16} strokeLinecap="round" transform={`rotate(${-18 * open} -62 -90)`} />
    <rect x={-110} y={-90} width={220} height={190} rx={26} fill={C.navy} stroke={lit > 0.5 ? '#fff' : C.line} strokeWidth={5} />
    <path d={steps(-56, 30, PINS)} fill="none" stroke={lit > 0.5 ? C.glow : C.grey} strokeWidth={3} strokeDasharray="5 5" />
    <rect x={-110} y={26} width={196} height={30} rx={6} fill="#05070B" stroke={C.dim} strokeWidth={2} />
  </g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* the to-do list empties: every row ticks off */
  todo: ({k, d}) => <Todo x={CX} y={SY - 40} n={6} done={p(k, 0.1, d * 0.9, lin) * 6} s={1.1} />,
  /* the bank balance: the same number, a flat line */
  bank: ({k, d}) => { const u = p(k, 0.1, d * 0.9, lin); const N = 40; const pts = range(N + 1).map((i) => `${CX - 270 + (i / N) * 540 * u},${SY + 60 + Math.sin(i * 1.7) * 3}`).join(' '); return (
    <g>
      <rect x={CX - 320} y={SY - 270} width={640} height={460} rx={30} fill={C.navy} stroke="#fff" strokeWidth={4} />
      <rect x={CX - 280} y={SY - 230} width={180} height={18} rx={9} fill={C.grey} />
      <text x={CX} y={SY - 90} fontFamily={SANS} fontSize={110} fontWeight={800} fill="#fff" textAnchor="middle">£2,340</text>
      <line x1={CX - 270} y1={SY + 60} x2={CX + 270} y2={SY + 60} stroke={C.dim} strokeWidth={2} strokeDasharray="6 10" />
      <polyline points={pts} fill="none" stroke={C.glow} strokeWidth={5} strokeLinecap="round" />
      <circle cx={CX - 270 + 540 * u} cy={SY + 60} r={9} fill="#fff" />
      <rect x={CX - 280} y={SY + 120} width={560} height={2} fill={C.dim} />
    </g>); },
  /* messages answered: notifications land, tick, slide away */
  inbox: ({k}) => (
    <g>{range(4).map((j) => { const ph = (k * 0.9 + j / 4) % 1; const n = Math.floor(k * 0.9 + j / 4); const y = SY - 230 + j * 120; const x = CX + (ph > 0.75 ? (ph - 0.75) * 4 * 900 : 0); return (
      <g key={j} transform={`translate(${x} ${y})`} opacity={clamp(ph * 6) * (1 - clamp((ph - 0.85) * 6))}>
        <Notif w={560} title={['New message', 'Re: quick question', 'Reminder', 'New comment'][(n + j) % 4]} sub="answered" ic={(n + j) % 3} />
        <Tick x={225} y={0} s={1.1} k={p(ph, 0.35, 0.6)} c={C.b3} />
      </g>); })}</g>),
  /* another tutorial: browser tabs multiply until they're slivers */
  tabs: ({k, d}) => { const n = 2 + Math.floor(p(k, 0.1, d * 0.9, lin) * 22); const tw = 600 / n; return (
    <g>
      <rect x={CX - 320} y={SY - 260} width={640} height={460} rx={24} fill={C.navy} stroke="#fff" strokeWidth={4} />
      {range(n).map((i) => <rect key={i} x={CX - 300 + i * tw} y={SY - 244} width={tw - 4} height={34} rx={8} fill={i === n - 1 ? C.b3 : C.deep} stroke={C.line} strokeWidth={2} />)}
      <rect x={CX - 300} y={SY - 196} width={600} height={380} rx={12} fill={C.deep} />
      <circle cx={CX} cy={SY - 10} r={70} fill="none" stroke="#fff" strokeWidth={5} />
      <path d={`M${CX - 22},${SY - 46} L${CX + 34},${SY - 10} L${CX - 22},${SY + 26} Z`} fill="#fff" />
      <rect x={CX - 280} y={SY + 140} width={560} height={8} rx={4} fill={C.dim} />
      <rect x={CX - 280} y={SY + 140} width={560 * ((k * 0.7) % 1)} height={8} rx={4} fill={C.glow} />
    </g>); },
  /* the one project that matters: tasks swarm around it, its bar doesn't move */
  project: ({k}) => (
    <g>
      {range(10).map((i) => { const a = k * 1.4 + (i / 10) * Math.PI * 2; const r = 250 + Math.sin(k * 2 + i) * 24; return <Tile key={i} x={CX + Math.cos(a) * r} y={SY - 40 + Math.sin(a) * r * 0.85} i={i} s={0.72} />; })}
      <Block x={CX} y={SY - 40} f={0.02} s={0.7} />
    </g>),
  /* the schedule fills up around it; the block stays dark */
  crowd: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.9, lin) * 40); const cells = range(48).filter((i) => { const c = i % 8, r = Math.floor(i / 8); return !(c >= 2 && c <= 5 && r >= 1 && r <= 4); }); return (
    <g>
      {cells.slice(0, n).map((i, j) => <Tile key={i} x={CX - 322 + (i % 8) * 92} y={SY - 300 + Math.floor(i / 8) * 92} i={j} s={0.7} o={clamp((n - j) / 2)} />)}
      <Block x={CX} y={SY - 70} f={0.02} s={0.75} />
    </g>); },
  /* easy tasks: big ticks pop, one after another, a little burst each time */
  ticks: ({k}) => (
    <g>{range(3).map((i) => { const ph = clamp((k - 0.2 - i * 0.55) / 0.5); const x = CX - 220 + i * 220; return (
      <g key={i}>
        {ph > 0.6 && range(8).map((r) => { const a = (r / 8) * Math.PI * 2; const e = clamp((ph - 0.6) / 0.4); return <line key={r} x1={x + Math.cos(a) * (90 + e * 40)} y1={SY - 40 + Math.sin(a) * (90 + e * 40)} x2={x + Math.cos(a) * (110 + e * 70)} y2={SY - 40 + Math.sin(a) * (110 + e * 70)} stroke={C.glow} strokeWidth={4} strokeLinecap="round" opacity={1 - e} />; })}
        <rect x={x - 70} y={SY - 110} width={140} height={140} rx={26} fill={ph >= 1 ? C.b3 : C.navy} stroke="#fff" strokeWidth={5} />
        <Tick x={x} y={SY - 38} s={2.8} k={ph} />
      </g>); })}</g>),
  /* real work: the dot rolls up to the heavy block, then veers off to another small tick */
  heavy: ({k}) => { const ph = (k * 0.42) % 1; const toB = Math.sin(clamp(ph / 0.7) * Math.PI); const x = CX - 230 + toB * 220; const y = SY + 150 - (ph > 0.55 ? Math.sin(clamp((ph - 0.55) / 0.45) * Math.PI) * 140 : 0); return (
    <g>
      <line x1={CX - 340} y1={SY + 180} x2={CX + 340} y2={SY + 180} stroke={C.grey} strokeWidth={3} />
      <Block x={CX + 160} y={SY + 52} f={0.02} s={0.85} />
      {range(3).map((i) => <g key={i}><rect x={CX - 310 + i * 64} y={SY + 120} width={50} height={50} rx={10} fill={C.b3} stroke="#fff" strokeWidth={3} /><Tick x={CX - 285 + i * 64} y={SY + 147} s={0.8} /></g>)}
      <Orb x={x} y={y} r={30} />
    </g>); },
  /* every notification splits your focus: one beam becomes many thin ones */
  split: ({k, d}) => { const n = 1 + Math.floor(p(k, 0.2, d * 0.85, lin) * 7); return (
    <g>
      <Orb x={CX} y={SY + 170} r={34} />
      {range(n).map((i) => { const a = n === 1 ? -Math.PI / 2 : -Math.PI + 0.35 + (i / (n - 1)) * (Math.PI - 0.7); const x2 = CX + Math.cos(a) * 290, y2 = SY + 170 + Math.sin(a) * 380; return (
        <g key={i}>
          <line x1={CX} y1={SY + 170} x2={x2} y2={y2} stroke={C.glow} strokeWidth={Math.max(2, 22 / n)} opacity={0.8} />
          <g transform={`translate(${x2} ${y2})`}><circle r={34} fill={C.navy} stroke="#fff" strokeWidth={3} /><Icon n={i} x={0} y={0} s={0.8} c="#fff" /></g>
        </g>); })}
    </g>); },
  /* every switch costs you the thread: a line being drawn, cut by each ping, restarting lower */
  thread: ({k, d}) => { const cuts = [0.25, 0.45, 0.62, 0.8]; const u = p(k, 0.1, d * 0.95, lin); const segs: number[][] = []; let s0 = 0; cuts.forEach((c, i) => { if (u > s0) segs.push([s0, Math.min(u, c), i]); s0 = c + 0.03; }); if (u > s0) segs.push([s0, u, 4]); return (
    <g>
      {segs.map(([a, b, i]) => <line key={i} x1={CX - 300 + a * 600} y1={SY - 60 + i * 26} x2={CX - 300 + b * 600} y2={SY - 60 + i * 26} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
      {cuts.map((c, i) => u > c && <g key={i} opacity={1 - clamp((u - c) * 6)}><circle cx={CX - 300 + c * 600} cy={SY - 60 + i * 26} r={40} fill="url(#eiHalo)" /><g transform={`translate(${CX - 300 + c * 600} ${SY - 150})`}><circle r={30} fill={C.b3} stroke="#fff" strokeWidth={3} /><Bell x={0} y={0} s={0.8} c="#fff" /></g></g>)}
      <line x1={CX - 300} y1={SY + 180} x2={CX + 300} y2={SY + 180} stroke={C.dim} strokeWidth={3} strokeDasharray="8 10" />
    </g>); },
  /* planning feels like progress: blueprint sheets stack up, the plot beside them stays empty */
  plan: ({k, d}) => { const n = Math.floor(p(k, 0.1, d * 0.9, lin) * 9); return (
    <g>
      <line x1={CX - 420} y1={SY + 200} x2={CX + 420} y2={SY + 200} stroke={C.grey} strokeWidth={3} />
      {range(n).map((i) => <g key={i} transform={`translate(${CX - 150 + Math.sin(i * 2.1) * 10} ${SY + 180 - i * 30}) rotate(${Math.sin(i * 1.3) * 4})`}><rect x={-140} y={-14} width={280} height={26} rx={4} fill={C.navy} stroke={C.glow} strokeWidth={2} /><path d="M-115,0 h70 M-30,0 h100" stroke={C.glow} strokeWidth={2} opacity={0.6} /></g>)}
      <rect x={CX + 80} y={SY - 30} width={220} height={220} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="10 12" />
    </g>); },
  /* building is: bricks go down one by one and a wall rises */
  build: ({k, d}) => { const n = p(k, 0.1, d * 0.95, lin) * 20; return (
    <g>
      <line x1={CX - 420} y1={SY + 200} x2={CX + 420} y2={SY + 200} stroke={C.grey} strokeWidth={3} />
      {range(20).map((i) => { const r = Math.floor(i / 5), c = i % 5; const e = clamp(n - i); if (e <= 0) return null; const x = CX - 290 + c * 108 + (r % 2 ? 54 : 0), y = SY + 140 - r * 62 - (1 - back(e)) * 120; return <rect key={i} x={x} y={y} width={100} height={58} rx={8} fill={C.b3} stroke="#fff" strokeWidth={3} opacity={clamp(e * 3)} />; })}
    </g>); },
  /* focused work: the noise falls away and one block remains */
  clear: ({k, d}) => { const f = p(k, 0.2, d * 0.8, inOut); return (
    <g>
      {range(14).map((i) => { const a = (i / 14) * Math.PI * 2; return <Tile key={i} x={CX + Math.cos(a) * 280} y={SY - 40 + Math.sin(a) * 250 + f * f * 700} i={i} s={0.78} o={1 - f} />; })}
      <Block x={CX} y={SY - 40} f={0.08 + f * 0.12} s={0.9 + f * 0.15} lit={f * 0.8} />
    </g>); },
  /* moves you forward: the dot travels a straight line, markers pass, the trail fills */
  forward: ({k, d}) => { const u = p(k, 0.05, d * 0.95, inOut); return (
    <g>
      <line x1={CX - 300} y1={SY} x2={CX + 300} y2={SY} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
      <line x1={CX - 300} y1={SY} x2={CX - 300 + u * 600} y2={SY} stroke={C.b3} strokeWidth={10} strokeLinecap="round" />
      {range(5).map((i) => { const x = CX - 300 + (i + 1) * 120; const on = u * 600 >= (i + 1) * 120; return <circle key={i} cx={x} cy={SY} r={on ? 16 : 11} fill={on ? '#fff' : C.navy} stroke={on ? C.glow : C.grey} strokeWidth={3} />; })}
      <Orb x={CX - 300 + u * 600} y={SY} r={34} />
    </g>); },
  /* one hour on the product: a box assembles, panel by panel */
  product: ({k, d}) => { const e = (i: number) => p(k, 0.1 + i * d * 0.16, 0.45 + i * d * 0.16, back); return (
    <g transform={`translate(${CX} ${SY - 30})`}>
      <g opacity={clamp(e(0) * 2)} transform={`translate(0 ${(1 - e(0)) * 200})`}><path d="M-170,0 L0,90 L170,0 L0,-90 Z" fill={C.deep} stroke="#fff" strokeWidth={4} /></g>
      <g opacity={clamp(e(1) * 2)} transform={`translate(${-(1 - e(1)) * 220} 0)`}><path d="M-170,0 L0,90 L0,280 L-170,190 Z" fill={C.navy} stroke="#fff" strokeWidth={4} /></g>
      <g opacity={clamp(e(2) * 2)} transform={`translate(${(1 - e(2)) * 220} 0)`}><path d="M170,0 L0,90 L0,280 L170,190 Z" fill={C.b3} stroke="#fff" strokeWidth={4} /></g>
      <g opacity={clamp(e(3) * 2)} transform={`translate(0 ${-(1 - e(3)) * 200})`}><path d="M-170,-60 L0,30 L170,-60 L0,-150 Z" fill={C.dim} stroke="#fff" strokeWidth={4} transform="translate(0 -40)" /></g>
    </g>); },
  /* one hour on the skill: a key's teeth get cut, one by one, until it fits */
  skill: ({k, d}) => { const n = Math.floor(p(k, 0.1, d * 0.75, lin) * 5); const T = [30, 60, 20, 50, 40]; const fit = p(k, d * 0.75, d * 0.95, inOut); return (
    <g>
      <Key x={CX - 90} y={SY - 40} teeth={T.map((t, i) => (i < n ? t : 0))} s={1.0} lit={fit} />
      <Lock x={CX + 200} y={SY - 40} open={fit} lit={fit} s={0.8} />
    </g>); },
  /* one offer finished and sent: an envelope seals and flies off to a waiting inbox */
  offer: ({k, d}) => { const fly = p(k, d * 0.35, d * 0.9, inOut); const x = lerp(CX - 180, CX + 200, fly), y = SY - 40 - Math.sin(fly * Math.PI) * 180; return (
    <g>
      <g transform={`translate(${CX + 200} ${SY - 40})`}><circle r={95} fill="none" stroke={fly > 0.95 ? C.glow : C.line} strokeWidth={4} />{fly > 0.95 && <circle r={150} fill="url(#eiHalo)" />}</g>
      <g transform={`translate(${x} ${y}) rotate(${fly * 10})`}><Envl x={0} y={0} s={3.6 - fly * 1.4} c="#fff" /></g>
      <path d={`M${CX - 180},${SY - 40} Q${CX + 10},${SY - 300} ${CX + 200},${SY - 40}`} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="8 12" opacity={1 - fly} />
    </g>); },
  /* it won't pay you tomorrow: a jar fills one slow coin at a time */
  jar: ({k, d}) => { const n = p(k, 0.1, d * 0.95, lin) * 9; return (
    <g>
      <path d={`M${CX - 160},${SY - 220} V${SY + 160} a30,30 0 0 0 30,30 H${CX + 130} a30,30 0 0 0 30,-30 V${SY - 220}`} fill="none" stroke="#fff" strokeWidth={5} />
      <rect x={CX - 180} y={SY - 250} width={360} height={30} rx={10} fill={C.navy} stroke="#fff" strokeWidth={4} />
      {range(9).map((i) => { const e = clamp(n - i); if (e <= 0) return null; const ty = SY + 150 - Math.floor(i / 3) * 52; const y = lerp(SY - 360, ty, Math.min(1, e * 1.6)); return <Coin key={i} x={CX - 80 + (i % 3) * 80} y={y} r={24} />; })}
    </g>); },
  /* but it builds income over time: a long flat curve that finally lifts */
  curve: ({k, d}) => { const u = p(k, 0.05, d * 0.95, lin); const N = 60; const pts = range(Math.floor(N * u) + 1).map((i) => { const t = i / N; return [CX - 300 + t * 600, SY + 150 - Math.pow(t, 3.2) * 400]; }); const last = pts[pts.length - 1]; return (
    <g>
      <line x1={CX - 300} y1={SY + 150} x2={CX + 300} y2={SY + 150} stroke={C.dim} strokeWidth={3} />
      {range(7).map((i) => <line key={i} x1={CX - 300 + i * 100} y1={SY + 140} x2={CX - 300 + i * 100} y2={SY + 160} stroke={C.grey} strokeWidth={2} />)}
      <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={C.b3} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <Coin x={last[0]} y={last[1]} r={16} />
    </g>); },
  /* before your next task: tasks drop towards a gate; only one fits through */
  gate: ({k}) => (
    <g>
      <path d={`M${CX - 330},${SY + 40} H${CX - 60} M${CX + 60},${SY + 40} H${CX + 330}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      {range(6).map((i) => { const ph = (k * 0.6 + i / 6) % 1; const pass = i === 2; const x = pass ? CX : CX - 280 + i * 112; const y = SY - 320 + ph * (pass ? 560 : 330); return <g key={i} opacity={pass ? clamp((1 - ph) * 8) : clamp((1 - ph) * 5) * 0.8}><Tile x={x} y={pass ? y : Math.min(y, SY - 10)} i={i} s={0.7} lit={pass} /></g>; })}
      <circle cx={CX} cy={SY + 40} r={60} fill="url(#eiHalo)" opacity={0.6} />
    </g>),
  /* does this move me towards the result: an arrow flies into the centre of a target */
  aim: ({k, d}) => { const f = p(k, 0.15, d * 0.55, inOut); const x = lerp(CX - 110, CX + 110, f); return (
    <g>
      {[120, 80, 40].map((r, i) => <circle key={r} cx={CX + 160} cy={SY - 40} r={r} fill={i === 2 && f >= 1 ? C.b3 : 'none'} stroke="#fff" strokeWidth={4} />)}
      {f >= 1 && <circle cx={CX + 160} cy={SY - 40} r={190} fill="url(#eiHalo)" opacity={0.7} />}
      <g transform={`translate(${x} ${SY - 40})`}><line x1={-170} y1={0} x2={30} y2={0} stroke="#fff" strokeWidth={6} strokeLinecap="round" /><path d="M30,-16 L60,0 L30,16 Z" fill="#fff" /><path d="M-170,0 l-24,-18 M-170,0 l-24,18 M-146,0 l-24,-18 M-146,0 l-24,18" stroke={C.glow} strokeWidth={4} strokeLinecap="round" /></g>
    </g>); },
  /* the ending: back to the opening list (all ticked, small, fading) vs the progress bar filling to the end */
  final: ({k}) => { const f = p(k, 0.6, 4.2, inOut); return (
    <g>
      <Todo x={CX} y={SY - 150} n={6} done={6} s={0.62} o={1 - f * 0.65} />
      <PBar x={CX} y={SY + 170} w={600} h={60} f={0.03 + f * 0.97} glow />
    </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};
/* ===================================================================== board */
const ALT = "START COUNTING|PROGRESS.";
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS: number[] = [];

export const BusyMoney: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 5 ? 0 : q <= 8 ? 1 : 2);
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
  const fs = Math.min(68, 900 / (Math.max(...parts.map((x) => x.length)) * 0.66));
  let wi = 0;
  const headline = (fill2: string | null, dx: number, op: number) => (
    <g opacity={op * (1 - hout)} transform={`translate(${dx} 0)`}>
      {parts.map((ln, j) => (
        <text key={j} x={CX} y={500 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j >= 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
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
        {/* edge field: tasks on the left (grey), progress on the right (blue) */}
        {<g opacity={0.34 * (1 - brand)}>{[0, 1].map((j) => <g key={j}>{range(9).map((i) => { const y = H - 300 - i * 70; const x0 = j ? W - 46 : 46; const on = i < Math.min(9, j ? Math.round(doneN / 11) : Math.round(prepN / 6)); return <circle key={i} cx={x0} cy={y} r={on ? 10 : 7} fill={on ? (j ? C.b3 : C.grey) : 'none'} stroke={on ? (j ? C.glow : C.line) : C.dim} strokeWidth={1.6} />; })}</g>)}</g>}
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} opacity={focusOn} />}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>
        {/* Wealth Is Quieter HUD: two live counters (left grey, right blue) */}
        <g opacity={1 - brand}>
          <text x={300} y={250} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.line} textAnchor="middle" letterSpacing={6}>TASKS DONE</text>
          <text x={300} y={335} fontFamily={SANS} fontSize={76} fontWeight={800} fill={C.white} textAnchor="middle" filter="url(#g2S)">{`${prepN}`}</text>
          <text x={780} y={250} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.glow} textAnchor="middle" letterSpacing={6}>PROGRESS</text>
          <text x={780} y={335} fontFamily={SANS} fontSize={76} fontWeight={800} fill={pillHi ? C.glow : C.white} textAnchor="middle" filter="url(#g2S)">{`${doneN}%`}</text>
          <line x1={540} y1={215} x2={540} y2={345} stroke={C.dim} strokeWidth={2} />
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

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
