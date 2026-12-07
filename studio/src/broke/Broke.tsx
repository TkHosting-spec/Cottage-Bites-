import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOU'RE PRACTISING BEING BROKE (Daily Habits & Routines). Client: house score, inspirational but natural read, about 70 s,
 * ONE METAPHOR PER SHOT, Wealth Is Quieter counter HUD, house palette (overrides the guide's colours). Numbers illustrative.
 * Visual thread: the summit you want vs the loop you run; ends with the day-dots leaving the loop and climbing to the flag.
 */
const TLD = TL as any;
export const BROKE_SECONDS: number = TLD.duration;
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

/* ===================================================================== practising-broke helpers */
/* one metaphor per shot: the summit you say you want vs the loop you actually run; a phone that plays money advice nobody uses,
   progress bars that all stall at 20%, a bag that drops and a balance that falls, the heavy task that slides to tomorrow;
   then the alternative as practical actions: a skill bar that fills 20 minutes at a time into steps, a box that gets finished and
   shipped, coins sorted into jars, and the day-dots that finally climb toward the summit. All numbers illustrative. No people. */
const BASE = SY + 200;
const Bar: React.FC<{x: number; y: number; w?: number; v: number; o?: number; lit?: boolean; stall?: boolean}> = ({x, y, w = 420, v, o = 1, lit, stall}) => (
  <g opacity={o}>
    <rect x={x - w / 2} y={y - 18} width={w} height={36} rx={18} fill={C.navy} stroke={C.line} strokeWidth={3} />
    <rect x={x - w / 2 + 5} y={y - 13} width={Math.max(0, (w - 10) * v)} height={26} rx={13} fill={lit ? C.b3 : C.grey} />
    {stall && <text x={x + w / 2 + 22} y={y + 10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.grey}>{Math.round(v * 100)}%</text>}
  </g>
);
const Jar: React.FC<{x: number; y: number; v: number; s?: number; lbl?: string; o?: number}> = ({x, y, v, s = 1, lbl, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-56} y={-150} width={112} height={18} rx={6} fill={C.line} />
    <path d="M-50,-130 v110 a20,20 0 0 0 20,20 h60 a20,20 0 0 0 20,-20 v-110" fill={C.navy} stroke="#fff" strokeWidth={4} />
    <rect x={-44} y={-6 - 118 * v} width={88} height={118 * v} rx={10} fill={C.b3} opacity={0.9} />
    {lbl && <text x={0} y={50} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4}>{lbl}</text>}
  </g>
);
const Box: React.FC<{x: number; y: number; lid: number; s?: number}> = ({x, y, lid, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-90} width={220} height={150} rx={10} fill={C.navy} stroke="#fff" strokeWidth={5} />
    <path d="M-30,-90 v150 M30,-90 v150" stroke={C.dim} strokeWidth={4} />
    <g transform={`translate(-110 -90) rotate(${-110 * (1 - lid)})`}><rect x={0} y={-12} width={110} height={14} rx={5} fill={C.line} /></g>
    <g transform={`translate(110 -90) rotate(${110 * (1 - lid)})`}><rect x={-110} y={-12} width={110} height={14} rx={5} fill={C.line} /></g>
  </g>
);
const Peak: React.FC<{o?: number; glow?: number}> = ({o = 1, glow = 1}) => (
  <g opacity={o}>
    <circle cx={CX} cy={SY - 260} r={220} fill="url(#eiHalo)" opacity={glow} />
    <path d={`M${CX - 300},${BASE} L${CX - 40},${SY - 230} L${CX},${SY - 270} L${CX + 50},${SY - 220} L${CX + 300},${BASE} Z`} fill={C.deep} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
    <path d={`M${CX},${SY - 270} v-90`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    <path d={`M${CX},${SY - 360} l70,22 l-70,22 Z`} fill={C.b3} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* the ambition: a glowing summit with a flag rises into view */
  summit: ({k, d}) => { const e = p(k, 0.05, d * 0.7, inOut); return (
    <g transform={`translate(0 ${120 * (1 - e)})`}><Peak o={e} glow={0.5 + 0.4 * Math.sin(k * 3)} />
    </g>); },
  /* the habits rehearse the opposite: day-dots set off, then curl back into a loop at the bottom, away from the peak */
  away: ({k, d}) => { const u = p(k, 0.05, d * 0.95, lin); return (
    <g>
      <Peak o={0.35} glow={0.2} />
      <ellipse cx={CX} cy={BASE - 40} rx={230} ry={60} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="8 12" />
      {range(9).map((i) => { const a = u * Math.PI * 4 - i * 0.35; return <circle key={i} cx={CX + Math.cos(a) * 230} cy={BASE - 40 + Math.sin(a) * 60} r={16 - i} fill={i === 0 ? C.glow : C.grey} opacity={clamp(u * 10 - i * 0.4)} />; })}
    </g>); },
  /* every day is a rehearsal: calendar pages flip, the same mark each day */
  calendar: ({k, d}) => { const n = Math.floor(p(k, 0.1, d * 0.95, lin) * 6.99); return (
    <g transform={`translate(${CX} ${SY}) scale(1.3) translate(${-CX} ${-SY})`}>{range(n + 1).map((i) => { const r = i === n ? p(k, 0.1 + (i / 7) * d * 0.85, 0.1 + ((i + 0.6) / 7) * d * 0.85, back) : 1; return (
      <g key={i} transform={`translate(${CX - 270 + (i % 4) * 180} ${SY - 200 + Math.floor(i / 4) * 230}) scale(${r})`}>
        <rect x={-75} y={-90} width={150} height={180} rx={14} fill={C.card} />
        <rect x={-75} y={-90} width={150} height={44} rx={14} fill={C.grey} />
        <text x={0} y={-58} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{DAYS[i % 7]}</text>
        <path d="M-30,10 l60,40 M30,10 l-60,40" stroke={C.grey} strokeWidth={10} strokeLinecap="round" />
      </g>); })}</g>); },
  /* practising very consistently: one dot runs laps of a track; the lap counter keeps ticking */
  loop: ({k}) => { const a = k * 2.6; const laps = Math.floor(k * 2.6 / (Math.PI * 2)) + 247; return (
    <g>
      <ellipse cx={CX} cy={SY} rx={260} ry={170} fill="none" stroke={C.dim} strokeWidth={22} />
      <ellipse cx={CX} cy={SY} rx={260} ry={170} fill="none" stroke={C.grey} strokeWidth={3} strokeDasharray="10 14" />
      {range(6).map((i) => <circle key={i} cx={CX + Math.cos(a - i * 0.12) * 260} cy={SY + Math.sin(a - i * 0.12) * 170} r={22 - i * 3} fill={C.glow} opacity={1 - i * 0.15} />)}
      <text x={CX} y={SY + 20} fontFamily={SANS} fontSize={84} fontWeight={800} fill="#fff" textAnchor="middle">{laps}</text>
      <text x={CX} y={SY + 64} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={5}>LAPS</text>
    </g>); },
  /* an hour of money advice: a phone, videos scroll past, the watch-time bar fills to 60:00 */
  advice: ({k, d}) => { const u = p(k, 0.05, d * 0.95, lin); const m = Math.floor(u * 60); return (
    <g>
      <rect x={CX - 170} y={SY - 330} width={340} height={600} rx={44} fill={C.navy} stroke="#fff" strokeWidth={5} />
      <defs><clipPath id="brClip"><rect x={CX - 150} y={SY - 300} width={300} height={580} rx={24} /></clipPath></defs>
      <g clipPath="url(#brClip)">{range(6).map((i) => { const y = SY - 300 + i * 200 - ((k * 260) % 200); return (
        <g key={i}><rect x={CX - 140} y={y} width={280} height={160} rx={16} fill={C.deep} /><path d={`M${CX - 16},${y + 56} l40,24 l-40,24 Z`} fill={C.glow} /><text x={CX - 120} y={y + 40} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.line}>£</text></g>); })}</g>
      <rect x={CX - 140} y={SY + 300} width={280} height={14} rx={7} fill={C.dim} />
      <rect x={CX - 140} y={SY + 300} width={280 * u} height={14} rx={7} fill={C.b3} />
      <text x={CX} y={SY + 360} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff" textAnchor="middle">{`${m}:00`}</text>
    </g>); },
  /* never used: notes stack up on a shelf, untouched, a layer of dust settles */
  shelf: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.6, lin) * 7.99); const dust = p(k, d * 0.55, d * 0.95, inOut); return (
    <g>
      <rect x={CX - 280} y={SY + 160} width={560} height={16} rx={6} fill={C.line} />
      {range(n).map((i) => <g key={i}><rect x={CX - 200} y={SY + 160 - (i + 1) * 46} width={400 - (i % 3) * 30} height={40} rx={6} fill={i % 2 ? C.deep : C.navy} stroke={C.line} strokeWidth={3} /><rect x={CX - 170} y={SY + 160 - (i + 1) * 46 + 16} width={120} height={8} rx={4} fill={C.grey} /></g>)}
      <rect x={CX - 210} y={SY + 160 - n * 46 - 14} width={420} height={14} rx={7} fill={C.grey} opacity={dust * 0.8} />
      {range(14).map((i) => { const q = (k * 0.3 + hash(i)) % 1; return <circle key={i} cx={CX - 250 + hash(i + 9) * 500} cy={SY - 300 + q * 420} r={3} fill={C.line} opacity={dust * Math.sin(q * Math.PI) * 0.7} />; })}
    </g>); },
  /* a new project every month: progress bars start one after another, each stalls around 20% */
  bars: ({k, d}) => (
    <g>{range(6).map((i) => { const s = 0.05 + i * d * 0.14; const v = p(k, s, s + 0.6, inOut) * (0.14 + hash(i) * 0.12); return (
      <g key={i} opacity={clamp((k - s) * 5)}>
        <text x={CX - 290} y={SY - 250 + i * 90 + 9} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} letterSpacing={3}>{MON[i]}</text>
        <Bar x={CX + 40} y={SY - 250 + i * 90} w={420} v={v} stall />
      </g>); })}</g>),
  /* finished: none. a row of folders, each opened, none closed; a counter reads 0 */
  folders: ({k, d}) => { const e = p(k, 0.1, d * 0.5, back); return (
    <g transform={`translate(${CX} ${SY}) scale(1.2) translate(${-CX} ${-SY})`}>
      {range(6).map((i) => { const x = CX - 250 + (i % 3) * 250, y = SY - 120 + Math.floor(i / 3) * 200; return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(hash(i) - 0.5) * 10})`} opacity={clamp(e * 2 - i * 0.15)}>
          <path d="M-80,-50 h60 l14,-16 h86 v126 h-160 Z" fill={C.navy} stroke={C.line} strokeWidth={4} strokeLinejoin="round" />
          <path d="M-90,-20 h180 l-14,90 h-152 Z" fill={C.deep} stroke="#fff" strokeWidth={3} strokeLinejoin="round" transform={`rotate(${-12} -90 -20)`} />
        </g>); })}
      <text x={CX} y={SY + 300} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={6}>FINISHED: 0</text>
    </g>); },
  /* buy something to feel better: a bag drops in with a little burst of sparkle */
  bag: ({k, d}) => { const e = p(k, 0.05, d * 0.5, back); const sp = p(k, d * 0.35, d * 0.9, ease); return (
    <g>
      <g transform={`translate(${CX} ${lerp(SY - 500, SY + 40, e)}) scale(2.6)`}><path d="M-34,-20 h68 l8,62 h-84 Z" fill={C.navy} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" /><path d="M-16,-20 v-10 a16,16 0 0 1 32,0 v10" fill="none" stroke="#fff" strokeWidth={2.5} /></g>
      {range(10).map((i) => { const a = (i / 10) * Math.PI * 2; return <circle key={i} cx={CX + Math.cos(a) * (60 + 200 * sp)} cy={SY + 40 + Math.sin(a) * (60 + 160 * sp)} r={8} fill={C.glow} opacity={sp > 0 ? 1 - sp : 0} />; })}
    </g>); },
  /* then check your balance and feel worse: a balance card ticks down */
  balance: ({k, d}) => { const u = p(k, 0.1, d * 0.8, inOut); const v = Math.round(lerp(412, 87, u)); return (
    <g>
      <rect x={CX - 260} y={SY - 170} width={520} height={300} rx={30} fill={C.deep} stroke={C.line} strokeWidth={3} />
      <text x={CX - 210} y={SY - 100} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.line} letterSpacing={5}>BALANCE</text>
      <text x={CX - 210} y={SY + 10} fontFamily={SANS} fontSize={96} fontWeight={800} fill="#fff">{`£${v}`}</text>
      <path d={`M${CX + 160},${SY - 60} v${60 + 40 * u} m-26,-26 l26,26 l26,-26`} fill="none" stroke={C.grey} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={u} />
      <rect x={CX - 210} y={SY + 60} width={420} height={10} rx={5} fill={C.dim} /><rect x={CX - 210} y={SY + 60} width={420 * (1 - u * 0.8)} height={10} rx={5} fill={C.grey} />
    </g>); },
  /* skip the hard task: a heavy block on today's list slides off to tomorrow, again and again */
  skip: ({k}) => { const c = (k * 0.7) % 1; const sl = p(c, 0.35, 0.85, inOut); return (
    <g>
      {[0, 1].map((j) => <g key={j}><rect x={CX - 300 + j * 330} y={SY - 230} width={270} height={420} rx={20} fill={j ? C.navy : C.deep} stroke={C.line} strokeWidth={3} /><text x={CX - 165 + j * 330} y={SY - 180} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4}>{j ? 'TOMORROW' : 'TODAY'}</text></g>)}
      <g transform={`translate(${lerp(CX - 165, CX + 165, sl)} ${SY - 40 - Math.sin(sl * Math.PI) * 60})`}>
        <path d="M-60,40 l14,-80 h92 l14,80 Z" fill={C.grey} stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><circle cx={0} cy={-52} r={14} fill="none" stroke="#fff" strokeWidth={4} />
        <text x={0} y={22} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle">HARD</text>
      </g>
    </g>); },
  /* and call it a busy week: dozens of tiny ticks fill the list; the heavy one is still waiting */
  busy: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.9, lin) * 24); return (
    <g>
      {range(24).map((i) => { const x = CX - 250 + (i % 6) * 100, y = SY - 230 + Math.floor(i / 6) * 90; return (
        <g key={i}><rect x={x - 28} y={y - 28} width={56} height={56} rx={12} fill={C.navy} stroke={C.dim} strokeWidth={3} />{i < n && <path d={`M${x - 14},${y} l10,12 l20,-24`} fill="none" stroke={C.glow} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}</g>); })}
      <g transform={`translate(${CX} ${SY + 240})`}><path d="M-60,40 l14,-80 h92 l14,80 Z" fill={C.grey} stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><circle cx={0} cy={-52} r={14} fill="none" stroke="#fff" strokeWidth={4} /><text x={0} y={22} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle">HARD</text></g>
    </g>); },
  /* I've done all of it: the phone, the bag, the stalled bar and the heavy block drift into one gentle orbit */
  same: ({k, d}) => { const e = p(k, 0.05, d * 0.6, inOut); return (
    <g>
      <circle cx={CX} cy={SY} r={250} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="6 12" />
      {range(4).map((i) => { const a = k * 0.6 + (i / 4) * Math.PI * 2; const x = CX + Math.cos(a) * 250 * e, y = SY + Math.sin(a) * 250 * e; return (
        <g key={i} transform={`translate(${x} ${y})`}>
          {i === 0 && <g><rect x={-34} y={-58} width={68} height={116} rx={14} fill={C.navy} stroke="#fff" strokeWidth={4} /><rect x={-24} y={-44} width={48} height={70} rx={6} fill={C.b3} opacity={0.6} /></g>}
          {i === 1 && <g transform="scale(1.4)"><path d="M-34,-20 h68 l8,62 h-84 Z" fill={C.navy} stroke="#fff" strokeWidth={3} /><path d="M-16,-20 v-10 a16,16 0 0 1 32,0 v10" fill="none" stroke="#fff" strokeWidth={3} /></g>}
          {i === 2 && <g><rect x={-80} y={-16} width={160} height={32} rx={16} fill={C.navy} stroke={C.line} strokeWidth={3} /><rect x={-75} y={-11} width={30} height={22} rx={11} fill={C.grey} /></g>}
          {i === 3 && <path d="M-50,34 l12,-68 h76 l12,68 Z" fill={C.grey} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />}
        </g>); })}
      <Orb x={CX} y={SY} r={40} />
    </g>); },
  /* not everyone starts equal: three tracks with staggered start lines; each dot still moves forward */
  starts: ({k, d}) => { const u = p(k, d * 0.3, d * 0.95, inOut); return (
    <g>{range(3).map((i) => { const y = SY - 180 + i * 180, s0 = CX - 280 + i * 120; return (
      <g key={i}>
        <line x1={CX - 300} y1={y} x2={CX + 300} y2={y} stroke={C.dim} strokeWidth={4} />
        <line x1={s0} y1={y - 40} x2={s0} y2={y + 40} stroke={C.line} strokeWidth={5} />
        <circle cx={s0 + (CX + 260 - s0) * u * (0.5 + i * 0.1)} cy={y} r={20} fill={i === 1 ? C.b3 : C.glow} stroke="#fff" strokeWidth={3} />
      </g>); })}</g>); },
  /* twenty minutes a day on a real skill: a timer ring fills, and each full ring lands as a bright block */
  skill: ({k, d}) => { const c = (k / (d * 0.3)); const fr = c % 1; const n = Math.min(4, Math.floor(c)); return (
    <g>
      <circle cx={CX} cy={SY - 120} r={110} fill="none" stroke={C.dim} strokeWidth={18} />
      <circle cx={CX} cy={SY - 120} r={110} fill="none" stroke={C.b3} strokeWidth={18} strokeDasharray={`${691 * fr} 691`} transform={`rotate(-90 ${CX} ${SY - 120})`} strokeLinecap="round" />
      <text x={CX} y={SY - 105} fontFamily={SANS} fontSize={54} fontWeight={800} fill="#fff" textAnchor="middle">{`${Math.floor(fr * 20)}:00`}</text>
      {range(n).map((i) => <rect key={i} x={CX - 230 + i * 120} y={SY + 120} width={100} height={60} rx={10} fill={C.b3} stroke="#fff" strokeWidth={3} />)}
    </g>); },
  /* can raise what you earn: the blocks become steps; a coin climbs them */
  stairs: ({k, d}) => { const u = p(k, 0.05, d * 0.9, inOut); const n = 5; const st = Math.min(n - 1, Math.floor(u * n)); return (
    <g>
      {range(n).map((i) => <rect key={i} x={CX - 280 + i * 112} y={BASE - (i + 1) * 70} width={108} height={(i + 1) * 70} rx={8} fill={i === st ? C.b3 : C.navy} stroke="#fff" strokeWidth={3} />)}
      <circle cx={CX - 226 + st * 112} cy={BASE - (st + 1) * 70 - 34} r={30} fill={C.glow} stroke="#fff" strokeWidth={4} />
      <text x={CX - 226 + st * 112} y={BASE - (st + 1) * 70 - 24} fontFamily={SANS} fontSize={30} fontWeight={800} fill={C.navy} textAnchor="middle">£</text>
    </g>); },
  /* work you finish is work someone can pay for: the box closes, a tick stamps, and a coin comes back */
  ship: ({k, d}) => { const lid = p(k, 0.1, d * 0.35, inOut); const st = p(k, d * 0.35, d * 0.5, back); const cn = p(k, d * 0.55, d * 0.9, inOut); return (
    <g>
      <g transform={`translate(${lerp(0, -140, cn)} 0)`}><Box x={CX} y={SY + 40} lid={lid} s={1.6} />
        <g transform={`translate(${CX} ${SY + 40}) scale(${st})`}><circle r={46} fill={C.b3} stroke="#fff" strokeWidth={4} /><path d="M-18,0 l12,13 l24,-28" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" /></g></g>
      <g opacity={cn}><path d={`M${CX + 60},${SY - 120} q90,-80 180,0`} fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray="8 10" />
        <circle cx={CX + 240} cy={SY + 20} r={44} fill={C.glow} stroke="#fff" strokeWidth={4} /><text x={CX + 240} y={SY + 34} fontFamily={SANS} fontSize={40} fontWeight={800} fill={C.navy} textAnchor="middle">£</text></g>
    </g>); },
  /* money you manage on purpose: coins drop and sort themselves into three labelled jars */
  jars: ({k, d}) => { const u = p(k, 0.05, d * 0.95, lin); const lb = ['BILLS', 'SAVE', 'BUILD']; return (
    <g>
      {range(3).map((i) => <Jar key={i} s={1.3} x={CX - 220 + i * 220} y={SY + 140} v={clamp(u * 1.2 - i * 0.1) * [0.5, 0.7, 0.85][i]} lbl={lb[i]} />)}
      {range(9).map((i) => { const q = (k * 1.1 + i / 9) % 1; const j = i % 3; return <circle key={i} cx={lerp(CX, CX - 220 + j * 220, Math.min(1, q * 1.6))} cy={SY - 330 + q * 300} r={14} fill={C.glow} opacity={Math.sin(q * Math.PI)} />; })}
    </g>); },
  /* goals describe the future you want, habits build the one you get: a dotted goal arrow up, the real trail drifting flat */
  diverge: ({k, d}) => { const u = p(k, 0.05, d * 0.9, inOut); const N = 30; const pts = range(N + 1).filter((i) => i / N <= u).map((i) => `${CX - 280 + (i / N) * 560},${BASE - 40 - (i / N) * 70 + Math.sin(i * 0.9) * 10}`).join(' '); return (
    <g>
      <path d={`M${CX - 280},${BASE - 40} L${CX + 260},${SY - 300}`} stroke={C.glow} strokeWidth={4} strokeDasharray="12 12" opacity={0.8} />
      <circle cx={CX + 260} cy={SY - 300} r={22} fill="none" stroke={C.glow} strokeWidth={4} />
      <text x={CX + 260} y={SY - 345} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={4}>WANT</text>
      <polyline points={pts} fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <text x={CX + 260} y={BASE - 70} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4} opacity={u}>GET</text>
    </g>); },
  /* change the habit, the trail bends: the white line turns and follows the goal line up */
  align: ({k, d}) => { const u = p(k, 0.05, d * 0.9, inOut); const N = 30; const y = (x: number) => BASE - 40 - x * (BASE - 40 - (SY - 300)) * Math.pow(x, 0.6); const pts = range(N + 1).filter((i) => i / N <= u).map((i) => `${CX - 280 + (i / N) * 540},${y(i / N)}`).join(' '); return (
    <g>
      <path d={`M${CX - 280},${BASE - 40} L${CX + 260},${SY - 300}`} stroke={C.glow} strokeWidth={4} strokeDasharray="12 12" opacity={0.5} />
      <circle cx={CX + 260} cy={SY - 300} r={22} fill={u > 0.97 ? C.b3 : 'none'} stroke={C.glow} strokeWidth={4} />
      <polyline points={pts} fill="none" stroke="#fff" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={CX - 280 + u * 540} cy={y(u)} r={16} fill={C.glow} />
    </g>); },
  /* the payoff: back at the summit, the day-dots leave the loop and climb, one step per day, to the flag */
  final: ({k}) => { const e = p(k, 0.3, 4.5, inOut); const lp = 1 - p(k, 0.1, 1.2, inOut); return (
    <g>
      <Peak o={1} glow={0.3 + 0.6 * e} />
      <ellipse cx={CX} cy={BASE - 40} rx={230} ry={60} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="8 12" opacity={lp} />
      {range(12).map((i) => { const q = clamp(e * 1.3 - i * 0.03); const x0 = CX + Math.cos(k * 2 - i * 0.5) * 230, y0 = BASE - 40 + Math.sin(k * 2 - i * 0.5) * 60; const tx = CX - 260 + (i / 11) * 250, ty = BASE - 20 - (i / 11) * (BASE - SY + 250); return <circle key={i} cx={lerp(x0, tx, q)} cy={lerp(y0, ty, q)} r={13} fill={i === 11 ? C.b3 : C.glow} stroke="#fff" strokeWidth={2} />; })}
    </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};
/* ===================================================================== board */
const ALT = "BECOMING THE PERSON|WITH THE SAME RESULTS.";
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS: number[] = [];

export const Broke: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 6 ? 0 : q <= 8 ? 1 : 2);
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
        <text key={j} x={CX} y={520 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j >= 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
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
        {/* edge field: drift hours on the left (grey), build hours on the right (blue) */}
        {<g opacity={0.34 * (1 - brand)}>{[0, 1].map((j) => <g key={j}>{range(9).map((i) => { const y = H - 300 - i * 70; const x0 = j ? W - 46 : 46; const on = i < Math.min(9, j ? doneN : Math.round(prepN / 2)); return <circle key={i} cx={x0} cy={y} r={on ? 10 : 7} fill={on ? (j ? C.b3 : C.grey) : 'none'} stroke={on ? (j ? C.glow : C.line) : C.dim} strokeWidth={1.6} />; })}</g>)}</g>}
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} opacity={focusOn} />}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>
        {/* Wealth Is Quieter HUD: two live counters (left grey, right blue); illustrative numbers */}
        <g opacity={1 - brand}>
          <text x={300} y={250} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.line} textAnchor="middle" letterSpacing={6}>DRIFTING HRS / WK</text>
          <text x={300} y={335} fontFamily={SANS} fontSize={76} fontWeight={800} fill={C.white} textAnchor="middle" filter="url(#g2S)">{prepN}</text>
          <text x={780} y={250} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.glow} textAnchor="middle" letterSpacing={6}>BUILDING HRS / WK</text>
          <text x={780} y={335} fontFamily={SANS} fontSize={76} fontWeight={800} fill={pillHi ? C.glow : C.white} textAnchor="middle" filter="url(#g2S)">{doneN}</text>
          <line x1={540} y1={215} x2={540} y2={345} stroke={C.dim} strokeWidth={2} />
          <text x={540} y={385} fontFamily={SANS} fontSize={17} fontWeight={700} fill={C.grey} textAnchor="middle" letterSpacing={5}>ILLUSTRATIVE EXAMPLE</text>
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
