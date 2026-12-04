import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOUR BRAIN HATES DOING NOTHING, ~30 s cut (The Focus OS): six lines of the full version, same engine and scenes.
 * Full version: Same series engine and clean early-series look as Why Time Feels Faster
 * (kinetic headline + status pill, a new visual every ~2 s on the floor line, one gliding camera between act stages, crown
 * end card, Tk♛ watermark, edge stars, house palette). You are a still glowing orb; the phone is an abstract slab. No figures.
 *  - STIMULATION ACT (fast, fragmented): every empty moment filled (queue, alone, eating), seconds of silence, the
 *    thinking-period study (Wilson et al., Science 2014: many chose a mild shock over 15 minutes alone with their thoughts),
 *    boredom as a signal, stimulation seeking, unpredictable small rewards, the checking habit loop. Glitch interference on
 *    the beats; a feed of tick marks races at the margins.
 *  - THE TURN: the input stops; the stream drops away.
 *  - STILLNESS ACT (spacious, evolving): the default mode network (hedged: "tends to become more active"), inward thought,
 *    mind-wandering, incubation (hedged: "some research suggests"), the caveat (not always; boredom alone ≠ creativity),
 *    filled gaps and a sudden interruption, split-screen contrast, the bloom of a mind given room to wander.
 */
const TLD = TL as any;
export const B30_SECONDS: number = TLD.duration;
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

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* an empty moment: the orb alone, a quiet timer… and the phone arrives before it reaches 4 s */
  still: ({k, d}) => { const sec = Math.min(k, d * 0.62) * 1.6; const snap = p(k, d * 0.62, d * 0.62 + 0.28, back); return (
    <g>
      <Orb x={CX - snap * 160} y={SY - 60} lbl={snap < 0.5} />
      <circle cx={CX - snap * 160} cy={SY - 60} r={130} fill="none" stroke={C.dim} strokeWidth={4} />
      <circle cx={CX - snap * 160} cy={SY - 60} r={130} fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray={`${817 * clamp(sec / 4)} 900`} transform={`rotate(-90 ${CX - snap * 160} ${SY - 60})`} />
      {snap > 0 && <Phone x={lerp(CX + 700, CX + 190, snap)} y={SY - 60} s={0.9} feed={k} />}
      <Lbl x={CX} y={SY + 250} t="NOTHING TO DO FOR" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t={`${sec.toFixed(1)} s`} c={C.glow} s={44} />
    </g>); },
  /* the phone as the reflex: every gap gets filled */
  reach: ({k, d}) => { const e = p(k, 0, d * 0.9, lin); return (
    <g>
      <line x1={CX - 420} y1={SY - 60} x2={CX + 420} y2={SY - 60} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
      {range(7).map((i) => { const x = CX - 380 + i * 127; const on = e * 8 > i + 0.3; const pop = p(e * 8 - i - 0.3, 0, 0.4, back); return <g key={i}><circle cx={x} cy={SY - 60} r={10} fill={C.grey} />{on && <g transform={`translate(${x} ${SY - 60 - pop * 110}) scale(${0.3 * pop})`}><Phone x={0} y={0} feed={k + i} /></g>}</g>; })}
      <Lbl x={CX - 420} y={SY + 20} t="EMPTY MOMENTS" c={C.grey} a="start" s={18} />
      <Lbl x={CX} y={SY + 250} t="EVERY GAP" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="FILLED" c={C.glow} s={44} />
    </g>); },
  /* the queue: slow steps forward, every slot glowing with a screen */
  queue: ({k}) => { const step = Math.floor(k * 1.2) + p((k * 1.2) % 1, 0, 0.3); return (
    <g>
      <Lbl x={CX - 420} y={SY - 230} t="QUEUE" c={C.line} a="start" s={24} />
      <clipPath id="boQ"><rect x={CX - 420} y={SY - 170} width={840} height={140} /></clipPath><g clipPath="url(#boQ)">{range(8).map((i) => { const x = CX + 380 - ((i * 120 + (step * 30)) % 960); return <g key={i}><rect x={x - 40} y={SY - 150} width={80} height={80} rx={14} fill={C.deep} stroke={C.dim} strokeWidth={3} /><rect x={x - 16} y={SY - 128} width={32} height={50} rx={6} fill={C.b3} /><circle cx={x} cy={SY - 103} r={40} fill="url(#eiHalo)" /></g>; })}</g>
      <line x1={CX - 420} y1={SY - 50} x2={CX + 420} y2={SY - 50} stroke={C.dim} strokeWidth={3} strokeDasharray="6 10" />
      <Lbl x={CX} y={SY + 250} t="WAITING?" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="PHONE." c={C.glow} s={44} />
    </g>); },
  /* sitting alone: screens bloom around a still orb */
  alone: ({k}) => (
    <g>
      <Orb x={CX} y={SY - 60} />
      {range(6).map((i) => { const a = antic(k, 0.15 + i * 0.16, 0.38, 0.06); const ang = -Math.PI / 2 + i * 1.047 + k * 0.2; return <g key={i} opacity={clamp(a * 3)} transform={`translate(${CX + Math.cos(ang) * 260} ${SY - 60 + Math.sin(ang) * 190}) scale(${0.32 * clamp(a + 0.1)})`}><Phone x={0} y={0} feed={k + i} /></g>; })}
      <Lbl x={CX} y={SY + 250} t="SITTING ALONE?" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="PHONE." c={C.glow} s={44} />
    </g>),
  /* eating: plate on one side, a lit screen on the other */
  table: ({k}) => { const s = antic(k, 0.25, 0.4, 0.08); return (
    <g>
      <ellipse cx={CX} cy={SY + 40} rx={420} ry={70} fill="none" stroke={C.dim} strokeWidth={3} />
      <ellipse cx={CX - 140} cy={SY - 40} rx={130} ry={50} fill={C.deep} stroke={C.line} strokeWidth={4} /><ellipse cx={CX - 140} cy={SY - 44} rx={80} ry={28} fill="none" stroke={C.grey} strokeWidth={3} />
      <g transform={`translate(${CX + 200} ${SY - 90}) rotate(${(1 - clamp(s)) * 30}) scale(${0.6 * clamp(s + 0.05)})`}><Phone x={0} y={0} feed={k} /></g>
      <Lbl x={CX} y={SY + 250} t="EATING?" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="PHONE." c={C.glow} s={44} />
    </g>); },
  /* a few seconds of silence: the ring never completes */
  silence: ({k, d}) => { const fill = clamp(k / (d * 0.8)) * 0.6; const jit = fill > 0.4 ? (hash(Math.floor(k * 30)) - 0.5) * 10 * (fill - 0.4) * 5 : 0; return (
    <g transform={`translate(${jit} 0)`}>
      <circle cx={CX} cy={SY - 60} r={210} fill="none" stroke={C.dim} strokeWidth={10} />
      <circle cx={CX} cy={SY - 60} r={210} fill="none" stroke={fill > 0.45 ? C.white : C.glow} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${1319 * fill} 1400`} transform={`rotate(-90 ${CX} ${SY - 60})`} />
      <text x={CX} y={SY - 30} fontFamily={SANS} fontSize={100} fontWeight={800} fill="#fff" textAnchor="middle">{(fill * 5).toFixed(1)}</text>
      <Lbl x={CX} y={SY + 30} t="SECONDS OF SILENCE" c={C.grey} s={18} />
      <Lbl x={CX} y={SY + 250} t="ALREADY" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="UNCOMFORTABLE" c={C.glow} s={40} />
    </g>); },
  /* the study: a bare room, a 15-minute timer, a button */
  room: ({k}) => { const m = Math.max(0, 15 - k * 1.1); return (
    <g>
      <rect x={CX - 300} y={SY - 290} width={600} height={430} rx={10} fill={C.navy} stroke={C.line} strokeWidth={4} />
      <path d={`M${CX - 300},${SY + 140} L${CX - 220},${SY + 60} H${CX + 220} L${CX + 300},${SY + 140}`} fill="none" stroke={C.dim} strokeWidth={3} />
      <Orb x={CX} y={SY - 30} r={36} />
      <text x={CX} y={SY - 190} fontFamily={SANS} fontSize={70} fontWeight={800} fill="#fff" textAnchor="middle">{`${Math.floor(m)}:${String(Math.floor((m % 1) * 60)).padStart(2, '0')}`}</text>
      <Lbl x={CX} y={SY + 250} t="ALONE WITH YOUR THOUGHTS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="15 MINUTES" c={C.glow} s={40} />
    </g>); },
  /* the choice they made */
  choice: ({k, d}) => { const pr = p(k, d * 0.45, d * 0.6, back); const z = clamp((k - d * 0.6) / 0.4); return (
    <g>
      <g opacity={lerp(1, 0.35, pr)}><rect x={CX - 380} y={SY - 230} width={340} height={260} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} /><Orb x={CX - 230} y={SY - 130} r={30} /><Lbl x={CX - 230} y={SY - 20} t="SIT WITH" c={C.line} s={20} /><Lbl x={CX - 230} y={SY + 10} t="YOUR THOUGHTS" c={C.line} s={20} /></g>
      <g transform={`translate(${CX + 200} ${SY - 100}) scale(${1 + pr * 0.06})`}><rect x={-170} y={-130} width={340} height={260} rx={20} fill={pr > 0.5 ? C.b3 : C.deep} stroke="#fff" strokeWidth={3} /><path d="M10,-80 L-30,10 H0 L-14,80 L40,-20 H8 Z" fill="#fff" />{z > 0 && z < 1 && range(8).map((i) => <line key={i} x1={Math.cos(i * 0.785) * 40} y1={Math.sin(i * 0.785) * 40} x2={Math.cos(i * 0.785) * (40 + z * 140)} y2={Math.sin(i * 0.785) * (40 + z * 140)} stroke={C.glow} strokeWidth={4} opacity={1 - z} />)}<Lbl x={0} y={110} t="MILD SHOCK" c="#fff" s={20} /></g>
      <Lbl x={CX} y={SY + 250} t="MANY CHOSE THE SHOCK" c={C.glow} s={30} />
      <Lbl x={CX} y={SY + 300} t="WILSON ET AL. · SCIENCE · 2014" c={C.grey} s={16} />
    </g>); },
  /* why? a question mark assembled from notification fragments */
  why: ({k}) => { const e = p(k, 0.05, 1.1, inOut); const pts = range(40).map((i) => { const u = i / 39; let x, y; if (u < 0.75) { const a = Math.PI * 1.1 - u / 0.75 * Math.PI * 1.55; x = CX + Math.cos(a) * 120; y = SY - 190 - Math.sin(a) * 110 + (u > 0.5 ? (u - 0.5) * 300 : 0); } else { x = CX; y = SY - 40 + (u - 0.75) * 200; } return [x, y]; }); return (
    <g>
      {pts.map(([x, y], i) => { const sx = CX + (hash(i * 5) - 0.5) * 900, sy = SY - 60 + (hash(i * 9) - 0.5) * 600; return <rect key={i} x={lerp(sx, x, e) - 9} y={lerp(sy, y, e) - 9} width={18} height={18} rx={4} fill={i % 4 ? C.line : C.b3} transform={`rotate(${(1 - e) * hash(i) * 180} ${lerp(sx, x, e)} ${lerp(sy, y, e)})`} />; })}
      <circle cx={CX} cy={SY + 90} r={14 * e} fill={C.glow} />
      <Lbl x={CX} y={SY + 250} t="ENDLESS ENTERTAINMENT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="SO WHY IS NOTHING SO HARD?" c={C.glow} s={26} />
    </g>); },
  /* an endless feed racing past a still centre */
  endless: ({k}) => (
    <g>
      <clipPath id="boEnd"><rect x={CX - 420} y={SY - 300} width={840} height={440} /></clipPath>
      <g clipPath="url(#boEnd)">{range(3).map((c) => range(7).map((i) => { const y = ((i * 110 + k * (420 + c * 160) * (c === 1 ? -1 : 1)) % 770 + 770) % 770 - 330; return <g key={`${c}${i}`} transform={`translate(${CX - 290 + c * 290} ${SY - 80 + y}) scale(0.55)`} opacity={0.75}><Notif w={460} title={FEED[(i + c * 3) % FEED.length][0]} sub={FEED[(i + c * 3) % FEED.length][1]} ic={FEED[(i + c * 3) % FEED.length][2]} /></g>; }))}</g>
      <Lbl x={CX} y={SY + 250} t="NEVER-ENDING" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="AND IT NEVER STOPS" c={C.glow} s={34} />
    </g>),
  /* boredom as a signal: an engagement meter falls and an alert fires */
  gauge: ({k, d}) => { const v = lerp(0.85, 0.12, p(k, 0.1, d * 0.7, inOut)); const a = v < 0.25 ? 0.5 + 0.5 * Math.sin(k * 14) : 0; const ang = Math.PI * (1 - v); return (
    <g>
      <path d={`M${CX - 260},${SY + 20} A260,260 0 0 1 ${CX + 260},${SY + 20}`} fill="none" stroke={C.dim} strokeWidth={28} strokeLinecap="round" />
      <path d={`M${CX - 260},${SY + 20} A260,260 0 0 1 ${CX + Math.cos(ang) * 260},${SY + 20 - Math.sin(ang) * 260}`} fill="none" stroke={C.b3} strokeWidth={28} strokeLinecap="round" />
      <line x1={CX} y1={SY + 20} x2={CX + Math.cos(ang) * 210} y2={SY + 20 - Math.sin(ang) * 210} stroke="#fff" strokeWidth={7} strokeLinecap="round" /><circle cx={CX} cy={SY + 20} r={16} fill="#fff" />
      <Lbl x={CX} y={SY - 100} t="ENGAGEMENT" c={C.line} s={22} />
      <g opacity={a}><rect x={CX - 170} y={SY + 70} width={340} height={56} rx={28} fill={C.card} /><text x={CX} y={SY + 107} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={3}>SIGNAL: BORED</text></g>
      <Lbl x={CX} y={SY + 250} t="BOREDOM IS A SIGNAL" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="THIS ISN'T ENGAGING YOU" c={C.glow} s={30} />
    </g>); },
  /* the brain goes searching: a radar sweep for something more interesting */
  seek: ({k}) => { const a = k * 3.2; return (
    <g>
      {[90, 180, 270].map((r) => <circle key={r} cx={CX} cy={SY - 60} r={r} fill="none" stroke={C.dim} strokeWidth={3} />)}
      <path d={`M${CX},${SY - 60} L${CX + Math.cos(a) * 280},${SY - 60 + Math.sin(a) * 280} A280,280 0 0 0 ${CX + Math.cos(a - 0.6) * 280},${SY - 60 + Math.sin(a - 0.6) * 280} Z`} fill={C.b3} opacity={0.35} />
      <line x1={CX} y1={SY - 60} x2={CX + Math.cos(a) * 280} y2={SY - 60 + Math.sin(a) * 280} stroke={C.glow} strokeWidth={4} />
      {range(7).map((i) => { const b = hash(i * 4) * 6.28, r = 110 + hash(i * 8) * 160; const since = ((a - b) % 6.283 + 6.283) % 6.283; const o = since < 2 ? 1 - since / 2 : 0; return <circle key={i} cx={CX + Math.cos(b) * r} cy={SY - 60 + Math.sin(b) * r} r={10} fill="#fff" opacity={o} />; })}
      <Orb x={CX} y={SY - 60} r={30} />
      <Lbl x={CX} y={SY + 250} t="SO YOUR BRAIN GOES" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="LOOKING FOR MORE" c={C.glow} s={36} />
    </g>); },
  /* stimulation seeking: unpredictable rewards; most pulls are empty, some light up */
  slot: ({k}) => (
    <g>
      {range(3).map((c) => { const spin = k * (8 - c * 1.6); const stop = k > 0.9 + c * 0.35; const n = stop ? [7, 2, 7][c] : Math.floor(spin * 3); return <g key={c}><rect x={CX - 330 + c * 230} y={SY - 230} width={200} height={260} rx={20} fill={C.deep} stroke={stop && c !== 1 ? C.glow : C.dim} strokeWidth={4} /><clipPath id={`boSl${c}`}><rect x={CX - 330 + c * 230} y={SY - 230} width={200} height={260} rx={20} /></clipPath><g clipPath={`url(#boSl${c})`}>{range(3).map((q) => { const y = SY - 100 + (q - 1) * 130 + (stop ? 0 : ((spin * 130) % 130)); return <Glyph key={q} x={CX - 230 + c * 230} y={y} i={n + q} s={1.4} c={(n + q) % 7 === 0 || (stop && q === 1 && c !== 1) ? C.glow : C.grey} />; })}</g></g>; })}
      <Lbl x={CX} y={SY + 250} t="MAYBE SOMETHING NEW" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="A SMALL, UNPREDICTABLE REWARD" c={C.glow} s={24} />
    </g>),
  /* the habit loop: cue → check → reward, looping faster */
  loop: ({k}) => { const a = k * k * 2.2; const L3 = ['BORED', 'CHECK', 'SOMETHING NEW']; return (
    <g>
      <circle cx={CX} cy={SY - 60} r={220} fill="none" stroke={C.dim} strokeWidth={6} />
      {L3.map((t2, i) => { const b = -Math.PI / 2 + i * 2.094; const x = CX + Math.cos(b) * 220, y = SY - 60 + Math.sin(b) * 220; const act = (((a / 6.283) * 3 % 3) + 3) % 3; const on = Math.floor(act) === i; return <g key={i}><rect x={x - 110} y={y - 28} width={220} height={56} rx={28} fill={on ? C.b3 : C.card} /><text x={x} y={y + 8} fontFamily={SANS} fontSize={20} fontWeight={800} fill={on ? '#fff' : C.bg} textAnchor="middle" letterSpacing={2}>{t2}</text></g>; })}
      {range(8).map((i) => { const b = -Math.PI / 2 + a - i * 0.08; return <circle key={i} cx={CX + Math.cos(b) * 220} cy={SY - 60 + Math.sin(b) * 220} r={16 - i * 1.6} fill={C.glow} opacity={0.9 - i * 0.1} />; })}
      <Lbl x={CX} y={SY - 50} t={`CHECK ${Math.floor(a / 6.283) + 1}`} c="#fff" s={34} />
      <Lbl x={CX} y={SY + 300} t="REPEATED CHECKING CAN BECOME A HABIT" c={C.glow} s={22} />
    </g>); },
  /* overwhelming stream around a completely still centre */
  storm: ({k}) => (
    <g>
      {range(14).map((i) => { const ang = hash(i * 3) * 6.28 + k * (0.6 + hash(i) * 1.4) * (i % 2 ? 1 : -1); const r = 190 + hash(i * 7) * 120; const x = CX + Math.cos(ang) * r * 0.9, y = SY - 60 + Math.sin(ang) * r * 0.8; const f = FEED[i % FEED.length]; return <g key={i} transform={`translate(${x} ${y}) scale(${0.38 + hash(i * 2) * 0.2}) rotate(${(hash(i * 5) - 0.5) * 20})`} opacity={0.55 + 0.45 * Math.sin(k * 3 + i)}><Notif w={440} title={f[0]} sub={f[1]} ic={f[2]} /></g>; })}
      <circle cx={CX} cy={SY - 60} r={110} fill={C.bg} opacity={0.8} />
      <Orb x={CX} y={SY - 60} r={40} />
      <Lbl x={CX} y={SY + 300} t="ALWAYS SOMETHING" c={C.glow} s={30} />
    </g>),
  /* the turn: the stream halts and drops away; one flat line */
  stop: ({k, d}) => { const e = p(k, 0.15, d * 0.8, inOut); return (
    <g>
      {range(10).map((i) => { const x = CX - 380 + (i % 5) * 190, y0 = SY - 240 + Math.floor(i / 5) * 140; const f = FEED[i % FEED.length]; return <g key={i} transform={`translate(${x} ${y0 + e * e * 900}) scale(0.36) rotate(${e * (hash(i) - 0.5) * 60})`} opacity={1 - e}><Notif w={440} title={f[0]} sub={f[1]} ic={f[2]} /></g>; })}
      <line x1={CX - 420 * e} y1={SY - 60} x2={CX + 420 * e} y2={SY - 60} stroke="#fff" strokeWidth={3} opacity={e} />
      <Lbl x={CX} y={SY + 250} t="INPUT" c={C.line} s={26} o={e} />
      <Lbl x={CX} y={SY + 310} t="STOPPED" c={C.glow} s={44} o={e} />
    </g>); },
  /* silence that isn't empty: the flat line starts to ripple */
  quiet: ({k}) => (
    <g>
      {range(3).map((r) => <path key={r} d={`M${CX - 420},${SY - 60 + (r - 1) * 50} ${range(43).map((i) => { const x = CX - 420 + i * 20; const env = Math.sin((i / 42) * Math.PI); return `L${x},${SY - 60 + (r - 1) * 50 + Math.sin(i * 0.5 + k * (2 + r) + r) * 26 * env * clamp(k * 0.8)}`; }).join(' ')}`} fill="none" stroke={r === 1 ? C.glow : C.dim} strokeWidth={r === 1 ? 4 : 2} />)}
      <Orb x={CX} y={SY - 60} r={24} />
      <Lbl x={CX} y={SY + 250} t="QUIET ISN'T EMPTY" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="SOMETHING STIRS" c={C.glow} s={36} />
    </g>),
  /* the default mode network: hub regions linking up */
  dmn: ({k}) => { const H4 = [[CX, SY - 250, 'MEDIAL PREFRONTAL'], [CX, SY + 60, 'POSTERIOR CINGULATE'], [CX - 330, SY - 60, 'ANGULAR GYRUS'], [CX + 330, SY - 60, 'ANGULAR GYRUS']] as const; const g = p(k, 0.1, 1.3, inOut); return (
    <g>
      {H4.map((a, i) => H4.slice(i + 1).map((b, j) => { const e = clamp(g * 2 - (i + j) * 0.2); return <line key={`${i}${j}`} x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], e)} y2={lerp(a[1], b[1], e)} stroke={C.glow} strokeWidth={3} opacity={0.6} />; }))}
      {H4.map(([x, y, t2], i) => { const a = antic(k, 0.05 + i * 0.15, 0.4, 0.06); return <g key={i} opacity={clamp(a * 3)}><circle cx={x} cy={y} r={90} fill="url(#eiHalo)" opacity={0.5 + 0.5 * Math.sin(k * 3 + i)} /><circle cx={x} cy={y} r={30 * clamp(a + 0.1)} fill={C.b3} stroke="#fff" strokeWidth={4} /><Lbl x={x} y={y + 62} t={t2} c={C.line} s={15} /></g>; })}
      <Lbl x={CX} y={SY + 250} t="THE DEFAULT" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="MODE NETWORK" c={C.glow} s={38} />
    </g>); },
  /* outward focus dims, the default network brightens */
  switchnet: ({k, d}) => { const e = p(k, 0.2, d * 0.8, inOut); return (
    <g>
      <g opacity={lerp(1, 0.25, e)}><rect x={CX - 420} y={SY - 260} width={380} height={320} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} />{range(6).map((i) => <circle key={i} cx={CX - 360 + (i % 3) * 120} cy={SY - 170 + Math.floor(i / 3) * 120} r={18} fill={C.line} />)}<Lbl x={CX - 230} y={SY + 20} t="OUTWARD FOCUS" c={C.line} s={20} /></g>
      <g opacity={lerp(0.3, 1, e)}><rect x={CX + 40} y={SY - 260} width={380} height={320} rx={20} fill={C.deep} stroke={C.glow} strokeWidth={3} /><circle cx={CX + 230} cy={SY - 120} r={150 * e} fill="url(#eiHalo)" />{range(6).map((i) => <circle key={i} cx={CX + 110 + (i % 3) * 120} cy={SY - 170 + Math.floor(i / 3) * 120} r={18} fill={C.b3} stroke="#fff" strokeWidth={3} />)}<Lbl x={CX + 230} y={SY + 20} t="DEFAULT MODE" c={C.glow} s={20} /></g>
      <Lbl x={CX} y={SY + 250} t="WHEN THE OUTSIDE GOES QUIET" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="IT TENDS TO BECOME MORE ACTIVE" c={C.glow} s={24} />
    </g>); },
  /* a brain-scale web lighting up (abstract neural activity) */
  netglow: ({k, d}) => (
    <g>
      <Web g={p(k, 0, d * 0.85, inOut)} k={k} hub />
      <Lbl x={CX} y={SY + 300} t="INTERNALLY DIRECTED THOUGHT" c={C.glow} s={26} />
    </g>),
  /* inward thought: memories behind, plans and the future ahead */
  inward: ({k}) => { const T3 = [['MEMORIES', -1], ['PLANS', 0], ["WHAT'S NEXT", 1]] as const; return (
    <g>
      <line x1={CX - 420} y1={SY - 60} x2={CX + 420} y2={SY - 60} stroke={C.dim} strokeWidth={4} />
      <Orb x={CX} y={SY - 60} r={30} />
      {T3.map(([t2, dir], i) => { const a = antic(k, 0.1 + i * 0.25, 0.4, 0.06); const x = CX + dir * 300; return <g key={i} opacity={clamp(a * 3)}><path d={`M${CX},${SY - 60} Q${(CX + x) / 2},${SY - 60 - 200 * (dir === 0 ? 1.2 : 0.8)} ${x},${SY - 160}`} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="6 8" strokeDashoffset={-k * 40 * (dir || 1)} /><rect x={x - 100} y={SY - 214} width={200} height={54} rx={27} fill={C.card} /><text x={x} y={SY - 179} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>{t2}</text></g>; })}
      <Lbl x={CX - 420} y={SY - 20} t="PAST" c={C.grey} a="start" s={18} /><Lbl x={CX + 420} y={SY - 20} t="FUTURE" c={C.grey} a="end" s={18} />
      <Lbl x={CX} y={SY + 300} t="THOUGHT TURNS INWARD" c={C.glow} s={30} />
    </g>); },
  /* mental time travel: the orb's thought drifts back, then forward */
  timetravel: ({k}) => { const x = CX + Math.sin(k * 1.8) * 360; return (
    <g>
      {range(9).map((i) => <g key={i}><rect x={CX - 410 + i * 92} y={SY - 140} width={80} height={110} rx={10} fill={Math.abs(CX - 370 + i * 92 - x) < 46 ? C.b3 : C.deep} stroke={C.dim} strokeWidth={2} /><Glyph x={CX - 370 + i * 92} y={SY - 85} i={i} s={0.6} c={Math.abs(CX - 370 + i * 92 - x) < 46 ? '#fff' : C.grey} /></g>)}
      {range(10).map((i) => <circle key={i} cx={CX + Math.sin((k - i * 0.04) * 1.8) * 360} cy={SY + 20} r={14 - i * 1.2} fill={C.glow} opacity={0.9 - i * 0.09} />)}
      <Lbl x={CX} y={SY + 250} t="BACK AND FORTH" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="THROUGH TIME" c={C.glow} s={38} />
    </g>); },
  /* mind-wandering: a single thought meanders, leaving a luminous trail */
  wander: ({k}) => { const pt = (u: number) => [CX + Math.sin(u * 1.3) * 330 + Math.sin(u * 3.7) * 60, SY - 60 + Math.sin(u * 2.1 + 1) * 200 + Math.cos(u * 4.3) * 40]; const n = 90; return (
    <g>
      <path d={range(n).map((i) => { const u = k * 1.6 - (n - i) * 0.03; const [x, y] = pt(Math.max(0, u)); return `${i ? 'L' : 'M'}${x},${y}`; }).join(' ')} fill="none" stroke={C.glow} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      {range(6).map((i) => { const u = Math.max(0, k * 1.6 - i * 0.45); const [x, y] = pt(u); return <Glyph key={i} x={x} y={y - 40} i={i * 2} s={0.6} c={C.line} o={0.5} />; })}
      {(() => { const [x, y] = pt(k * 1.6); return <><circle cx={x} cy={y} r={60} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={14} fill="#fff" /></>; })()}
      <Lbl x={CX} y={SY + 250} t="THE MIND" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="STARTS TO WANDER" c={C.glow} s={38} />
    </g>); },
  /* particles released from a grid, drifting freely */
  drift: ({k, d}) => { const e = p(k, 0.1, d * 0.8, inOut); return (
    <g>
      {range(48).map((i) => { const gx = CX - 350 + (i % 8) * 100, gy = SY - 260 + Math.floor(i / 8) * 80; const fx = gx + Math.sin(k * (0.6 + hash(i) * 0.8) + i) * 120 + (hash(i * 3) - 0.5) * 200, fy = gy + Math.cos(k * (0.5 + hash(i * 2) * 0.7) + i) * 90; return <circle key={i} cx={lerp(gx, fx, e)} cy={lerp(gy, fy, e)} r={5 + hash(i * 7) * 5} fill={i % 5 ? C.line : C.glow} opacity={0.5 + 0.5 * hash(i * 11)} />; })}
      <Lbl x={CX} y={SY + 250} t="NO TASK" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="THOUGHTS DRIFT FREE" c={C.glow} s={34} />
    </g>); },
  /* incubation: the problem is set aside while connections form underneath */
  incubate: ({k, d}) => { const away = p(k, 0.1, 0.7, inOut); const g = p(k, 0.5, d * 0.85, inOut); const spark = p(k, d * 0.8, d * 0.95, back); return (
    <g>
      <g transform={`translate(${-away * 210} ${away * 60}) scale(${1 - away * 0.3})`} opacity={1 - away * 0.4}><rect x={CX - 120} y={SY - 180} width={240} height={180} rx={16} fill={C.deep} stroke={C.line} strokeWidth={4} /><path d={`M${CX - 70},${SY - 120} C${CX + 80},${SY - 160} ${CX - 80},${SY - 40} ${CX + 70},${SY - 70} C${CX - 40},${SY - 30} ${CX + 20},${SY - 150} ${CX - 30},${SY - 60}`} fill="none" stroke={C.grey} strokeWidth={4} /><Lbl x={CX} y={SY + 40} t="PROBLEM" c={C.grey} s={20} /></g>
      <g opacity={g}>{range(10).map((i) => { const a = i * 0.628 + k * 0.2, b = (i + 3) * 0.628 + k * 0.2; return <path key={i} d={`M${CX + 120 + Math.cos(a) * 160},${SY - 40 + Math.sin(a) * 110} Q${CX + 120},${SY - 40} ${CX + 120 + Math.cos(b) * 160 * g},${SY - 40 + Math.sin(b) * 110 * g}`} fill="none" stroke={C.glow} strokeWidth={2} opacity={0.6} />; })}</g>
      {spark > 0 && <g transform={`translate(${CX + 120} ${SY - 40}) scale(${spark})`}><circle r={110} fill="url(#eiHalo)" /><circle r={34} fill="#fff" />{range(8).map((i) => <line key={i} x1={Math.cos(i * 0.785) * 46} y1={Math.sin(i * 0.785) * 46} x2={Math.cos(i * 0.785) * 74} y2={Math.sin(i * 0.785) * 74} stroke="#fff" strokeWidth={5} strokeLinecap="round" />)}</g>}
      <Lbl x={CX} y={SY + 250} t="STEP AWAY FROM IT" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="INCUBATION" c={C.glow} s={42} />
    </g>); },
  /* ideas connecting into something new */
  connect: ({k, d}) => (
    <g>
      <Web g={p(k, 0, d * 0.7, inOut)} k={k} />
      {k > d * 0.7 && <g opacity={p(k, d * 0.7, d * 0.9)}><circle cx={CX} cy={SY - 70} r={120} fill="url(#eiHalo)" /><rect x={CX - 120} y={SY - 98} width={240} height={56} rx={28} fill={C.card} /><text x={CX} y={SY - 62} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={3}>NEW IDEA</text></g>}
      <Lbl x={CX} y={SY + 300} t="SOMETIMES, NEW CONNECTIONS FORM" c={C.glow} s={24} />
    </g>),
  /* the caveat: some sparks catch, most don't */
  notalways: ({k}) => (
    <g>
      {range(5).map((i) => { const x = CX - 360 + i * 180; const t0 = 0.1 + i * 0.25; const e = clamp((k - t0) / 0.6); const lit = i === 2; return <g key={i}><circle cx={x} cy={SY - 60} r={40} fill={C.deep} stroke={C.dim} strokeWidth={3} />{e > 0 && (lit ? <><circle cx={x} cy={SY - 60} r={90 * e} fill="url(#eiHalo)" /><circle cx={x} cy={SY - 60} r={22 * e} fill="#fff" /></> : range(5).map((q) => <circle key={q} cx={x + Math.cos(q * 1.25) * 30 * e} cy={SY - 60 + Math.sin(q * 1.25) * 30 * e + e * e * 40} r={4} fill={C.grey} opacity={1 - e} />))}</g>; })}
      <Lbl x={CX} y={SY + 250} t="IT DOESN'T" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="ALWAYS WORK" c={C.glow} s={40} />
    </g>),
  /* boredom ≠ creativity */
  noteq: ({k}) => { const s = antic(k, 0.3, 0.4, 0.1); return (
    <g>
      <rect x={CX - 410} y={SY - 140} width={300} height={110} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} /><Lbl x={CX - 260} y={SY - 75} t="BOREDOM" c={C.line} s={26} />
      <rect x={CX + 110} y={SY - 140} width={300} height={110} rx={20} fill={C.deep} stroke={C.glow} strokeWidth={3} /><Lbl x={CX + 260} y={SY - 75} t="CREATIVITY" c={C.glow} s={26} />
      <g transform={`translate(${CX} ${SY - 85}) scale(${lerp(2, 1, clamp(s))})`} opacity={clamp(s * 3)}><line x1={-40} y1={-14} x2={40} y2={-14} stroke="#fff" strokeWidth={8} /><line x1={-40} y1={14} x2={40} y2={14} stroke="#fff" strokeWidth={8} /><line x1={-24} y1={38} x2={24} y2={-38} stroke={C.b3} strokeWidth={8} /></g>
      <Lbl x={CX} y={SY + 250} t="BOREDOM ALONE" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="WON'T MAKE YOU CREATIVE" c={C.glow} s={30} />
    </g>); },
  /* a day's quiet gaps, each filled with a screen */
  fillgaps: ({k, d}) => { const e = p(k, 0.1, d * 0.85, lin); const gaps = [0.08, 0.22, 0.35, 0.5, 0.63, 0.78, 0.9]; return (
    <g>
      <Lbl x={CX - 420} y={SY - 190} t="ONE DAY" c={C.line} a="start" s={22} />
      <rect x={CX - 420} y={SY - 160} width={840} height={60} rx={12} fill={C.deep} stroke={C.dim} strokeWidth={3} />
      {gaps.map((g, i) => { const on = e > i / gaps.length; return <g key={i}><rect x={CX - 420 + g * 840 - 26} y={SY - 160} width={52} height={60} rx={6} fill={on ? C.b3 : C.bg} stroke={on ? '#fff' : C.grey} strokeWidth={2} strokeDasharray={on ? undefined : '5 5'} />{on && <circle cx={CX - 420 + g * 840} cy={SY - 130} r={44} fill="url(#eiHalo)" />}</g>; })}
      <Lbl x={CX - 420} y={SY - 40} t="QUIET MOMENTS" c={C.grey} a="start" s={18} />
      <Lbl x={CX} y={SY + 250} t="FILL EVERY QUIET MOMENT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t={`${Math.round(e * 7)} OF 7 FILLED`} c={C.glow} s={34} />
    </g>); },
  /* a sudden interruption breaks a forming network */
  interrupt: ({k, d}) => { const hit = d * 0.5; const g = k < hit ? p(k, 0, hit, inOut) * 0.8 : 0.8 * (1 - p(k, hit, hit + 0.35)); const n = p(k, hit - 0.08, hit + 0.12, back); return (
    <g>
      <Web g={g} k={k} />
      {k > hit - 0.1 && <g transform={`translate(${CX} ${SY - 70}) scale(${n})`}><Notif w={560} title="New notification" sub="now" ic={0} /></g>}
      {k > hit && k < hit + 0.3 && range(5).map((r) => <rect key={r} x={CX - 480} y={SY - 300 + hash(r + Math.floor(k * 30)) * 480} width={960} height={3 + hash(r * 3) * 10} fill={r % 2 ? C.b3 : '#fff'} opacity={0.5} />)}
      <Lbl x={CX} y={SY + 250} t="THE WANDERING MIND" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="RARELY GETS THE CHANCE" c={C.glow} s={32} />
    </g>); },
  /* split screen: stimulation vs stillness */
  split: ({k}) => (
    <g>
      <clipPath id="boSpL"><rect x={CX - 430} y={SY - 300} width={425} height={460} /></clipPath>
      <clipPath id="boSpR"><rect x={CX + 5} y={SY - 300} width={425} height={460} /></clipPath>
      <g clipPath="url(#boSpL)"><rect x={CX - 430} y={SY - 300} width={425} height={460} fill={C.navy} />{range(9).map((i) => { const y = ((i * 70 + k * 600) % 630) - 330; const f = FEED[i % FEED.length]; return <g key={i} transform={`translate(${CX - 215 + Math.sin(i * 7 + k * 5) * 40} ${SY - 70 + y}) scale(0.42)`}><Notif w={440} title={f[0]} sub={f[1]} ic={f[2]} /></g>; })}</g>
      <g clipPath="url(#boSpR)"><rect x={CX + 5} y={SY - 300} width={425} height={460} fill={C.bg} /><g transform={`translate(${CX + 220} ${SY - 70}) scale(0.48) translate(${-CX} ${-(SY - 70)})`}><Web g={clamp(k * 0.8)} k={k} hub /></g></g>
      <line x1={CX} y1={SY - 300} x2={CX} y2={SY + 160} stroke="#fff" strokeWidth={4} />
      <Lbl x={CX - 215} y={SY + 210} t="CONSTANT INPUT" c={C.line} s={20} />
      <Lbl x={CX + 215} y={SY + 210} t="ROOM TO THINK" c={C.glow} s={20} />
      <Lbl x={CX} y={SY + 300} t="WHICH ONE DO YOU GIVE IT?" c={C.glow} s={26} />
    </g>),
  /* final reveal: the mind given space blooms into a constellation of ideas */
  bloom: ({k, d}) => { const g = p(k, 0, d * 0.75, inOut); return (
    <g>
      <circle cx={CX} cy={SY - 70} r={lerp(60, 460, g)} fill="url(#eiHalo)" opacity={0.5} />
      <Web g={g} k={k} hub />
      <Orb x={CX} y={SY - 70} r={34} />
      <Lbl x={CX} y={SY + 250} t="ESCAPING BOREDOM" c={C.line} s={26} o={p(k, d * 0.3, d * 0.6)} />
      <Lbl x={CX} y={SY + 310} t="OR LETTING IT THINK?" c={C.glow} s={36} o={p(k, d * 0.45, d * 0.75)} />
    </g>); },

  /* just you and your mind: restless thought marks circling a still orb */
  thoughts: ({k}) => (
    <g>
      {range(12).map((i) => { const a = i * 0.5236 + k * (0.8 + (i % 3) * 0.5) * (i % 2 ? 1 : -1); const r = 150 + (i % 3) * 60 + Math.sin(k * 6 + i) * 12; return <Glyph key={i} x={CX + Math.cos(a) * r} y={SY - 60 + Math.sin(a) * r * 0.75} i={i} s={0.6} c={i % 4 ? C.grey : C.glow} />; })}
      <Orb x={CX} y={SY - 60} r={40} />
      <Lbl x={CX} y={SY + 250} t="NO PHONE. NO TASK." c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="JUST YOUR THOUGHTS" c={C.glow} s={36} />
    </g>),
  /* the button they pressed */
  button: ({k, d}) => { const pr = p(k, d * 0.35, d * 0.5, back); const z = clamp((k - d * 0.5) / 0.5); return (
    <g>
      <ellipse cx={CX} cy={SY + 20} rx={220} ry={60} fill={C.deep} stroke={C.line} strokeWidth={4} />
      <ellipse cx={CX} cy={SY - 10 + pr * 24} rx={150} ry={42} fill={C.b3} stroke="#fff" strokeWidth={4} />
      <rect x={CX - 150} y={SY - 10 + pr * 24} width={300} height={Math.max(0, 30 - pr * 24)} fill={C.b2} />
      <ellipse cx={CX} cy={SY - 40 + pr * 24} rx={150} ry={42} fill={C.b3} stroke="#fff" strokeWidth={4} />
      {z > 0 && z < 1 && range(10).map((i) => { const a = -Math.PI + i * 0.35; return <path key={i} d={`M${CX + Math.cos(a) * 170},${SY - 60 + Math.sin(a) * 100} l${Math.cos(a) * 60 * z},${Math.sin(a) * 60 * z - 10} l${Math.cos(a) * 30 * z},${Math.sin(a) * 30 * z + 14}`} fill="none" stroke={C.glow} strokeWidth={4} opacity={1 - z} />; })}
      <Lbl x={CX} y={SY - 160} t="PRESS FOR A MILD SHOCK" c={C.line} s={22} />
      <Lbl x={CX} y={SY + 250} t="ANYTHING" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="BUT NOTHING" c={C.glow} s={44} />
    </g>); },
  /* the feed rushing on an enlarged screen, motion-smeared */
  feedrush: ({k}) => (
    <g>
      <g transform={`translate(${CX} ${SY - 60}) scale(1.15)`}><Phone x={0} y={0} feed={k * k * 3} /></g>
      {range(12).map((i) => <line key={i} x1={CX - 260 - hash(i) * 120} y1={SY - 250 + i * 36} x2={CX - 200} y2={SY - 250 + i * 36} stroke={C.glow} strokeWidth={2} opacity={0.2 + 0.3 * Math.sin(k * 9 + i)} />)}
      {range(12).map((i) => <line key={`r${i}`} x1={CX + 200} y1={SY - 240 + i * 36} x2={CX + 260 + hash(i * 3) * 120} y2={SY - 240 + i * 36} stroke={C.glow} strokeWidth={2} opacity={0.2 + 0.3 * Math.sin(k * 7 + i)} />)}
      <Lbl x={CX} y={SY + 300} t="ONE MORE SCROLL" c={C.glow} s={34} />
    </g>),
  /* attention turns from outward to inward */
  outward: ({k, d}) => { const e = p(k, 0.2, d * 0.85, inOut); return (
    <g>
      {range(8).map((i) => { const a = i * 0.785; const r0 = 70, r1 = lerp(330, 110, e); const dir = e < 0.5 ? 1 : -1; return <g key={i}><line x1={CX + Math.cos(a) * r0} y1={SY - 60 + Math.sin(a) * r0 * 0.8} x2={CX + Math.cos(a) * r1} y2={SY - 60 + Math.sin(a) * r1 * 0.8} stroke={e < 0.5 ? C.line : C.glow} strokeWidth={4} opacity={0.8} /><circle cx={CX + Math.cos(a) * (dir > 0 ? r1 : r0 + 10)} cy={SY - 60 + Math.sin(a) * (dir > 0 ? r1 : r0 + 10) * 0.8} r={8} fill={e < 0.5 ? C.line : C.glow} /></g>; })}
      <circle cx={CX} cy={SY - 60} r={60 + e * 120} fill="url(#eiHalo)" opacity={e} />
      <Orb x={CX} y={SY - 60} r={40} />
      <Lbl x={CX} y={SY + 250} t="FROM THE OUTSIDE WORLD" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 310} t="TO THE INSIDE" c={C.glow} s={38} />
    </g>); },
  /* imagining what's next: branching futures */
  futures: ({k}) => { const g = p(k, 0.05, 1.2, inOut); const br = (x: number, y: number, a: number, len: number, depth: number, id: string): React.ReactNode => { if (depth === 0) return null; const e = clamp(g * 3 - (3 - depth)); const x2 = x + Math.cos(a) * len * e, y2 = y + Math.sin(a) * len * e; return <g key={id}><line x1={x} y1={y} x2={x2} y2={y2} stroke={depth === 3 ? '#fff' : C.glow} strokeWidth={depth + 1} opacity={0.8} />{e >= 1 && <circle cx={x2} cy={y2} r={depth * 3 + 3} fill={depth === 1 ? C.glow : C.b3} />}{e >= 1 && br(x2, y2, a - 0.45, len * 0.7, depth - 1, id + 'a')}{e >= 1 && br(x2, y2, a + 0.45, len * 0.7, depth - 1, id + 'b')}</g>; }; return (
    <g>
      {br(CX - 330, SY - 60, 0, 230, 3, 'r')}
      {br(CX - 330, SY - 60, -0.5, 200, 3, 'u')}
      {br(CX - 330, SY - 60, 0.5, 200, 3, 'd')}
      <Orb x={CX - 330} y={SY - 60} r={30} />
      <Lbl x={CX} y={SY + 250} t="IMAGINING" c={C.line} s={26} />
      <Lbl x={CX} y={SY + 310} t="WHAT COULD BE" c={C.glow} s={38} />
    </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.3, 0.6, 0.8, 0.1];

export const Boredom30: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L = lines[li], dm = demos[di];
  const SPACE = 1100, GL = 0.8, FY = 1500, Z = 1.2;
  const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const lineOf = (tt: number) => { let q = 0; while (q < lines.length - 1 && lines[q + 1].s <= tt) q++; return q; };
  const act = (q: number) => (q <= 2 ? 0 : q <= 3 ? 1 : 2);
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
  const burst = Math.max(0, 1 - Math.abs(t - lines[a1].s) / 0.22);
  const pull = t >= lines[a2].s - 0.3 && t < lines[a2].s + 0.6 ? (t < lines[a2].s ? (t - lines[a2].s + 0.3) / 0.3 : 1 - p(t, lines[a2].s, lines[a2].s + 0.6, inOut)) : 0;
  const frag = Math.max(imp * 0.9, burst);
  // headline: words rise in one after another (kinetic), RGB-split on interruptions
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.length)) * 0.66));
  let wi = 0;
  const headline = (fill2: string | null, dx: number, op: number) => (
    <g opacity={op * (1 - hout)} transform={`translate(${dx} 0)`}>
      {parts.map((ln, j) => (
        <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j === 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
          {(() => { let prev = 0; return ln.split(' ').map((w, q) => { const a = antic(t, L.s - 0.08 + (wi++) * 0.05, 0.36, 0.06); const off = (1 - clamp(a)) * 36; const dy = off - prev; prev = off; return <tspan key={q} dy={dy} opacity={clamp(a * 2.2)}>{w + (q < ln.split(' ').length - 1 ? ' ' : '')}</tspan>; }); })()}
        </text>
      ))}
    </g>
  );
  const nums = (q: number) => (lines[Math.max(0, q)].pill.match(/\d+/g) || ['0', '0']).map((v) => parseInt(v, 10));
  const pk = p(t, L.s, L.s + 0.7, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
  const prepN = Math.round(lerp(n0[0], n1[0], pk)), doneN = Math.round(lerp(n0[1], n1[1], pk));
  const pillHi = ai === 2 && doneN >= 60;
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
      const fx = lj === 0 ? ['glitch', 'blur', 'glitch', 'pop'][j % 4] : lj === 1 ? ['glitch', 'blur'][j % 2] : ['wipe', 'iris'][j % 2];
      const newAct = lj !== act(lineOf(demos[Math.max(0, di - 1)].s + 0.001));
      if (fx === 'pop' || newAct) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
      if (!newAct) {
        if (fx === 'glitch' && q < 0.26) { glitch = 1 - q / 0.26; fxX = Math.sin(q * 200) * 30 * glitch; o = Math.floor(q * 40) % 3 ? 1 : 0.35; }
        if (fx === 'wipe') wipe = p(t, dm.s, dm.s + 0.42, inOut);
        if (fx === 'iris') iris = p(t, dm.s, dm.s + 0.45, inOut);
        if (fx === 'blur') { const e = p(t, dm.s, dm.s + 0.32); fxX = (1 - e) * 280; blurX = (1 - e) * 30; o = clamp(e * 3); }
      }
    }
    const fo = FLOOR[dj.id] ?? 330;
    const bob = Math.sin(t * 1.4 + j) * 3;
    return (
      <g key={j} opacity={o} transform={`translate(${CX + sx + fxX} ${FY - fo * Z * sc + bob}) scale(${Z * sc}) translate(${-CX} ${-SY})`}>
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
        {ai < 2 && range(Math.round(60 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
        {/* edge field: a racing feed of tick marks at the margins during stimulation; slow drifting sparks once the input stops */}
        {(() => { const T1 = lines[a1].s; const spd = (u: number) => (u < T1 ? 220 + 380 * (u / T1) : 30); let off = 0; const N = 80; for (let q = 0; q < N; q++) off += spd(((q + 0.5) / N) * t) * (t / N); const calm = focusOn; return <g opacity={0.22 * (1 - brand)}>{[44, W - 44].map((x0, j) => <g key={j} opacity={1 - calm}>{range(44).map((i) => { const y = ((i * 46 + off * (j ? 1 : -1)) % (H + 46) + H + 46) % (H + 46) - 23; const big = i % 5 === 0; return <line key={i} x1={x0 + (big ? 16 + hash(i + Math.floor(t * 8)) * 18 : 7) * (j ? 1 : -1)} y1={y} x2={x0} y2={y} stroke={big ? C.glow : C.line} strokeWidth={big ? 2.4 : 1.4} />; })}</g>)}{calm > 0 && range(18).map((i) => { const x = i % 2 ? W - 30 - hash(i) * 90 : 30 + hash(i) * 90; const y = ((hash(i * 3) * H - t * (12 + hash(i * 5) * 18)) % H + H) % H; return <circle key={`n${i}`} cx={x + Math.sin(t * 0.7 + i) * 10} cy={y} r={2 + hash(i * 7) * 3} fill={C.glow} opacity={calm * (0.5 + 0.5 * Math.sin(t * 1.3 + i))} />; })}</g>; })()}
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} opacity={focusOn} />}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>
        {/* status pill: the FOCUS meter */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-290} y={-30} width={580} height={60} rx={30} fill={pillHi ? C.b3 : C.card} />
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(ai < 2 ? prepN / 999 : doneN / 100)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{ai < 2 ? `INPUTS ${prepN} · STILLNESS ${doneN}s` : `INPUTS ${prepN} · ROOM TO THINK ${doneN}%`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

        {/* the turn: shockwave that clears the clutter */}
        {(() => { const e = (t - lines[a1].s) / 0.7; if (e < 0 || e > 1) return null; return <g>{[0, 0.12].map((dl) => { const q = clamp(e - dl); return <circle key={dl} cx={CX} cy={1150} r={40 + q * 1300} fill="none" stroke={C.glow} strokeWidth={10 * (1 - q)} opacity={1 - q} />; })}</g>; })()}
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
