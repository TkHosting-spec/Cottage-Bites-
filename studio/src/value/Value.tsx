import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * THE INTERNET REWARDS VALUE, NOT ATTENTION (Make Your First Online Dollar). Same series engine as You're Getting In Your
 * Own Way / You're Hiding Behind Preparation: fixed editorial board (kinetic headline + status pill), a new visual every
 * ~1.5 s on the floor line, calm act-to-act camera glide, crown end card, Tk♛ watermark, edge stars, house palette.
 * The form follows the argument (noisy and competitive → focused and structured):
 *  - ATTENTION ACT: exploding metrics, an endless feed, a crowd shouting, attention darting between sources, a million
 *    views over an empty £0. Engagement notifications slide in (directional blur, RGB ghosting, displacement, strip
 *    slicing) and park around the frame; hearts and view-glyphs float up the edges. Pill: VIEWS soar, EARNED stays £0.
 *  - THE TURN: a lens finds one real problem in the noise; noise filters into a single signal; a shockwave clears every
 *    notification.
 *  - VALUE ACT: demand converging on a problem, knowledge forged into a key, a guide / template / service taking shape,
 *    problem → solution → payment; the edges become a quiet connected network, the floor a progress track, EARNED climbs.
 * No human figures.
 */
const TLD = TL as any;
export const VA_SECONDS: number = TLD.duration;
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


/* ===================================================================== attention vs value vocabulary */
const HeartI: React.FC<{x: number; y: number; s?: number; c?: string; fill?: boolean}> = ({x, y, s = 1, c = C.white, fill}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0,16 C-26,-2 -22,-22 -10,-22 C-4,-22 0,-17 0,-13 C0,-17 4,-22 10,-22 C22,-22 26,-2 0,16 Z" fill={fill ? c : 'none'} stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const EyeI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24,0 Q0,-22 24,0 Q0,22 -24,0 Z" fill="none" stroke={c} strokeWidth={3.5} /><circle r={7} fill={c} /></g>
);
const UserI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><circle cx={0} cy={-8} r={8} fill="none" stroke={c} strokeWidth={3.5} /><path d="M-16,18 a16,14 0 0 1 32,0" fill="none" stroke={c} strokeWidth={3.5} /></g>
);
const XIcon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<HeartI key="h" {...r} />, <EyeI key="e" {...r} />, <UserI key="u" {...r} />][((n % 3) + 3) % 3];
/** an engagement notification card centred on 0,0 */
const PCard: React.FC<{w?: number; title: string; sub?: string; ic?: number}> = ({w = 440, title, sub = '', ic = 0}) => (
  <g>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={20} fill={C.card} />
    <rect x={-w / 2 + 16} y={-30} width={60} height={60} rx={14} fill={C.b3} />
    <XIcon n={ic} x={-w / 2 + 46} y={0} s={0.72} c="#fff" />
    <text x={-w / 2 + 94} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>{title}</text>
    <text x={-w / 2 + 94} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>{sub}</text>
  </g>
);
const Chk: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path d={`M${x - 24 * s},${y} l${18 * s},${20 * s} l${34 * s},${-40 * s}`} fill="none" stroke={c} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${100 * s * k} 999`} />
);
const Coin: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><circle r={30} fill={C.b3} stroke={C.glow} strokeWidth={4} /><circle r={21} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} /><text y={11} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff" textAnchor="middle">£</text></g>
);
const Head: React.FC<{x: number; y: number; a: number; c?: string; s?: number}> = ({x, y, a, c = C.white, s = 1}) => (
  <path d={`M${x},${y} l${-26 * s},${-17 * s} M${x},${y} l${-26 * s},${17 * s}`} transform={`rotate(${a} ${x} ${y})`} stroke={c} strokeWidth={6} strokeLinecap="round" fill="none" />
);
const Tile: React.FC<{x: number; y: number; w?: number; h?: number; t: string; sub?: string; hi?: boolean; o?: number}> = ({x, y, w = 220, h = 120, t, sub, hi, o = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={hi ? C.b3 : C.navy} stroke={hi ? C.glow : C.line} strokeWidth={4} />
    <text x={0} y={sub ? -4 : 9} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{t}</text>
    {sub && <text x={0} y={30} fontFamily={SANS} fontSize={17} fontWeight={700} fill={hi ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{sub}</text>}
  </g>
);
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
const Big: React.FC<{x: number; y: number; t: string; s?: number; c?: string; o?: number}> = ({x, y, t, s = 96, c = '#fff', o = 1}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor="middle" opacity={o} letterSpacing={-1}>{t}</text>
);

const D: Record<string, React.FC<DP>> = {
  // L1 · followers, views, likes
  metrics: ({k, d}) => { const g = p(k, 0, d * 0.9, (x) => x * x);
    const M = [['FOLLOWERS', 24800 * g, 2], ['VIEWS', 1200000 * g, 1], ['LIKES', 96400 * g, 0]] as const;
    return (
      <g>
        {M.map(([l, v, ic], i) => { const y = SY - 190 + i * 170; const sh = Math.sin(k * 40 + i) * 3 * g; return <g key={l} transform={`translate(${sh} 0)`}><XIcon n={ic} x={CX - 320} y={y} s={1.4} c={C.glow} /><Lbl x={CX - 260} y={y - 30} t={l} c={C.grey} a="start" s={18} /><text x={CX - 260} y={y + 34} fontFamily={SANS} fontSize={68} fontWeight={800} fill="#fff">{fmt(v)}</text><text x={CX + 380} y={y + 30} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.glow} textAnchor="end">▲</text></g>; })}
        {range(26).map((i) => { const q = ((k * 0.9 + hash(i)) % 1); return <HeartI key={i} x={CX + 200 + (hash(i * 3) - 0.5) * 300} y={SY + 260 - q * 620} s={0.5 + hash(i * 5) * 0.6} c={i % 3 ? C.glow : '#fff'} fill />; })}
      </g>); },
  feed: ({k, d}) => { const sp = k * (900 + k * 900); const blur = Math.min(1, k / d * 1.5);
    return (
      <g>
        <clipPath id="vaFeed"><rect x={CX - 230} y={SY - 300} width={460} height={600} rx={36} /></clipPath>
        <rect x={CX - 240} y={SY - 310} width={480} height={620} rx={44} fill={C.navy} stroke={C.white} strokeWidth={5} />
        <g clipPath="url(#vaFeed)">{range(14).map((i) => { const y = ((SY - 300 + i * 190 - sp) % (14 * 190) + 14 * 190) % (14 * 190) + SY - 300 - 190; return <g key={i} transform={`translate(0 ${y - SY})`} opacity={1 - blur * 0.45}><rect x={CX - 210} y={SY + 10} width={420} height={170} rx={18} fill={C.deep} /><rect x={CX - 190} y={SY + 28} width={120} height={14} rx={7} fill={C.dim} /><rect x={CX - 190} y={SY + 54} width={380} height={80} rx={10} fill={i % 3 ? C.dim : C.b2} /><HeartI x={CX - 170} y={SY + 160} s={0.6} c={i % 2 ? C.glow : C.line} fill={i % 2 === 1} /><Lbl x={CX - 140} y={SY + 167} t={`${(hash(i) * 90 + 3).toFixed(1)}K`} c={C.line} a="start" s={16} /></g>; })}</g>
        {blur > 0.3 && range(6).map((i) => <line key={i} x1={CX + 260 + i * 14} y1={SY - 200 + i * 40} x2={CX + 260 + i * 14} y2={SY + 40 + i * 40} stroke={C.glow} strokeWidth={3} opacity={0.4 * blur} />)}
        <Lbl x={CX} y={SY + 370} t="ENDLESS SCROLL" c={C.grey} s={20} />
      </g>); },
  // L2 · everyone online is chasing attention
  chase: ({k, d}) => { const jumps = [[CX + 260, SY - 180], [CX - 280, SY - 120], [CX + 180, SY + 200], [CX - 200, SY + 180], [CX + 300, SY - 20]]; const ji = Math.min(jumps.length - 1, Math.floor(k / (d / 5))); const [tx, ty] = jumps[ji];
    return (
      <g>
        <circle cx={tx} cy={ty} r={90} fill="url(#eiHalo)" />
        <circle cx={tx} cy={ty} r={44} fill="none" stroke={C.glow} strokeWidth={4} />
        <Lbl x={tx} y={ty + 8} t="ATTENTION" c="#fff" s={15} />
        {range(30).map((i) => { const lag = 0.25 + hash(i) * 0.6; const prev = jumps[Math.max(0, ji - 1)]; const q = clamp((k - ji * d / 5) / lag); const x = lerp(prev[0], tx, q) + (hash(i * 3) - 0.5) * 220 * (1 - q * 0.6), y = lerp(prev[1], ty, q) + (hash(i * 7) - 0.5) * 220 * (1 - q * 0.6); return <g key={i}><line x1={x} y1={y} x2={x - (tx - prev[0]) * 0.06} y2={y - (ty - prev[1]) * 0.06} stroke={C.line} strokeWidth={2} opacity={0.4} /><circle cx={x} cy={y} r={7} fill="#fff" /></g>; })}
      </g>); },
  crowd: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.7, lin) * 16); const T2 = ['LOOK!', 'WATCH THIS', 'VIRAL', 'NEW!', 'MUST SEE', 'TRENDING', 'OMG', 'WAIT…', '#1', 'HOT', 'LIVE', 'BREAKING', 'SHOCKING', 'FOLLOW', 'SHARE', 'LIKE'];
    return (
      <g>
        {range(n).map((i) => { const a = antic(k - i * d * 0.044, 0, 0.25, 0.15); const sc = clamp(a, 0, 1.15) * (0.7 + hash(i * 9) * 0.6); return <g key={i} transform={`translate(${CX + (hash(i * 3) - 0.5) * 560} ${SY - 260 + hash(i * 5) * 520}) rotate(${(hash(i * 7) - 0.5) * 30}) scale(${sc})`}><rect x={-100} y={-34} width={200} height={68} rx={14} fill={i % 3 === 0 ? C.b3 : C.card} /><text y={10} fontFamily={SANS} fontSize={28} fontWeight={800} fill={i % 3 === 0 ? '#fff' : C.bg} textAnchor="middle">{T2[i]}</text></g>; })}
        <Lbl x={CX} y={SY + 330} t="EVERYONE SHOUTING" c={C.grey} s={20} />
      </g>); },
  // L3 · attention never sits still
  pingpong: ({k, d}) => { const S2 = [[CX - 270, SY - 170], [CX + 270, SY - 170], [CX - 270, SY + 150], [CX + 270, SY + 150]]; const hop = Math.floor(k * 5.5); const cur = S2[hop % 4], nxt = S2[(hop * 3 + 1) % 4]; const q = (k * 5.5) % 1;
    return (
      <g>
        {S2.map(([x, y], i) => <g key={i}><rect x={x - 150} y={y - 100} width={300} height={200} rx={20} fill={i === hop % 4 ? C.b3 : C.navy} stroke={C.line} strokeWidth={3} opacity={i === hop % 4 ? 1 : 0.6} /><XIcon n={i} x={x} y={y} s={1.3} c="#fff" /></g>)}
        <line x1={cur[0]} y1={cur[1]} x2={lerp(cur[0], nxt[0], q)} y2={lerp(cur[1], nxt[1], q)} stroke={C.glow} strokeWidth={4} />
        <EyeI x={CX} y={SY - 10} s={1.6} c="#fff" />
        <Lbl x={CX} y={SY + 330} t={`SWITCHES: ${hop}`} c={C.glow} s={22} />
      </g>); },
  swipe: ({k, d}) => { const per = 0.32; const i0 = Math.floor(k / per); const q = (k % per) / per; const out = p(q, 0.55, 1, (x) => x * x);
    return (
      <g>
        {[2, 1].map((o) => <rect key={o} x={CX - 200 + o * 14} y={SY - 270 + o * 14} width={400} height={540} rx={30} fill={C.deep} stroke={C.dim} strokeWidth={3} />)}
        <g transform={`translate(${out * (i0 % 2 ? -700 : 700)} ${-out * 80}) rotate(${out * (i0 % 2 ? -20 : 20)} ${CX} ${SY})`}>
          <rect x={CX - 200} y={SY - 270} width={400} height={540} rx={30} fill={C.card} />
          <rect x={CX - 170} y={SY - 240} width={340} height={330} rx={18} fill={i0 % 2 ? C.b3 : C.b2} />
          <XIcon n={i0} x={CX} y={SY - 75} s={2.2} c="#fff" />
          <rect x={CX - 170} y={SY + 120} width={240} height={22} rx={11} fill={C.line} />
          <rect x={CX - 170} y={SY + 160} width={160} height={18} rx={9} fill={C.line} opacity={0.6} />
        </g>
        <Lbl x={CX} y={SY + 340} t={`HELD FOR 0.${3 + (i0 % 4)} S`} c={C.glow} s={22} />
      </g>); },
  // L4 · a million views can still pay you nothing
  million: ({k, d}) => { const v = 1000000 * p(k, 0, d * 0.65, (x) => 1 - Math.pow(1 - x, 3)); const thud = p(k, d * 0.7, d * 0.78);
    return (
      <g>
        <EyeI x={CX} y={SY - 230} s={1.8} c={C.glow} />
        <Big x={CX} y={SY - 70} t={fmt(v)} s={120} />
        <Lbl x={CX} y={SY - 10} t="VIEWS" c={C.grey} s={22} />
        <g transform={`translate(0 ${(1 - thud) * -40})`} opacity={thud}><rect x={CX - 210} y={SY + 70} width={420} height={150} rx={22} fill={C.navy} stroke={C.line} strokeWidth={4} /><Lbl x={CX} y={SY + 112} t="EARNED" c={C.grey} s={18} /><Big x={CX} y={SY + 190} t="£0.00" s={64} c={C.line} /></g>
      </g>); },
  hollow: ({k, d}) => { const cr = p(k, d * 0.35, d * 0.7, inOut);
    return (
      <g>
        {[-1, 1].map((sd) => <g key={sd} opacity={1 - cr * 0.75} transform={`translate(${sd * cr * 190} ${cr * 40}) rotate(${sd * cr * 12} ${CX} ${SY})`}>
          <clipPath id={`vaH${sd}`}><path d={sd < 0 ? `M${CX - 500},${SY - 300} H${CX + 20} L${CX - 30},${SY - 40} L${CX + 25},${SY + 60} L${CX - 10},${SY + 300} H${CX - 500} Z` : `M${CX + 500},${SY - 300} H${CX + 20} L${CX - 30},${SY - 40} L${CX + 25},${SY + 60} L${CX - 10},${SY + 300} H${CX + 500} Z`} /></clipPath>
          <g clipPath={`url(#vaH${sd})`}><text x={CX} y={SY + 90} fontFamily={SANS} fontSize={300} fontWeight={800} fill="none" stroke="#fff" strokeWidth={5} textAnchor="middle">1M</text></g>
        </g>)}
        <g opacity={cr}><Big x={CX} y={SY + 40} t="£0" s={110} c={C.grey} /><Lbl x={CX} y={SY + 100} t="INSIDE" c={C.grey} s={18} /></g>
        <Lbl x={CX} y={SY + 300} t="IMPRESSIVE. EMPTY." c={C.white} s={22} o={p(k, d * 0.65, d * 0.85)} />
      </g>); },
  // L5 · attention isn't income
  notequal: ({k, d}) => { const a = p(k, 0, d * 0.3, back), b = p(k, d * 0.15, d * 0.45, back), ne = p(k, d * 0.4, d * 0.7, inOut);
    return (
      <g>
        <g transform={`translate(${CX - 230} ${SY}) scale(${a})`}><circle r={130} fill={C.navy} stroke={C.line} strokeWidth={4} /><HeartI x={0} y={0} s={3} c={C.glow} fill /></g>
        <g transform={`translate(${CX + 230} ${SY}) scale(${b})`}><circle r={130} fill={C.navy} stroke={C.line} strokeWidth={4} /><Coin x={0} y={0} s={2.6} /></g>
        <line x1={CX - 40} y1={SY - 20} x2={CX - 40 + 80 * ne} y2={SY - 20} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        <line x1={CX - 40} y1={SY + 20} x2={CX - 40 + 80 * ne} y2={SY + 20} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        <line x1={CX + 30} y1={SY - 60} x2={lerp(CX + 30, CX - 30, ne)} y2={lerp(SY - 60, SY + 60, ne)} stroke={C.glow} strokeWidth={10} strokeLinecap="round" opacity={ne > 0.05 ? 1 : 0} />
        <Lbl x={CX - 230} y={SY + 190} t="ATTENTION" c={C.line} s={20} /><Lbl x={CX + 230} y={SY + 190} t="INCOME" c={C.glow} s={20} />
      </g>); },
  till: ({k, d}) => { const pour = p(k, d * 0.1, d * 0.7, lin);
    return (
      <g>
        <path d={`M${CX - 160},${SY + 60} H${CX + 160} L${CX + 130},${SY + 240} H${CX - 130} Z`} fill={C.navy} stroke={C.white} strokeWidth={5} />
        <rect x={CX - 120} y={SY + 100} width={240} height={70} rx={10} fill={C.deep} />
        <text x={CX} y={SY + 150} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.line} textAnchor="middle">£0.00</text>
        {range(40).map((i) => { const q = pour * 1.6 - hash(i) * 0.6; if (q <= 0 || q >= 1) return null; const x = CX + (hash(i * 3) - 0.5) * 200 + Math.sin(q * 6 + i) * 20, y = lerp(SY - 330, SY + 70, q); return <g key={i} opacity={q > 0.85 ? (1 - q) / 0.15 : 1}><HeartI x={x} y={y} s={0.55} c={i % 2 ? C.glow : '#fff'} fill /></g>; })}
        {pour > 0.4 && range(8).map((i) => <circle key={i} cx={CX + (hash(i * 11) - 0.5) * 220} cy={SY + 60 - ((k * 120 + i * 30) % 120)} r={3} fill={C.line} opacity={0.3} />)}
        <Lbl x={CX} y={SY + 300} t="LIKES DON'T REGISTER" c={C.grey} s={20} />
      </g>); },
  // L6 · look past the noise, find one real problem (the turn)
  noise: ({k, d}) => { const sw = p(k, d * 0.1, d * 0.6, inOut); const lx = lerp(CX - 320, CX + 140, sw), ly = lerp(SY - 160, SY + 40, sw); const found = p(k, d * 0.6, d * 0.8);
    return (
      <g>
        <clipPath id="vaLens"><circle cx={lx} cy={ly} r={130} /></clipPath>
        {range(140).map((i) => { const x = CX - 420 + hash(i * 3.1) * 840, y = SY - 300 + hash(i * 5.3) * 600; return <rect key={i} x={x + Math.sin(k * 20 + i) * 3} y={y} width={10} height={4} fill="#D9E3F2" opacity={0.25 * (1 - found * 0.7)} transform={`rotate(${hash(i) * 180} ${x} ${y})`} />; })}
        <g clipPath="url(#vaLens)"><rect x={CX - 450} y={SY - 320} width={900} height={640} fill={C.navy} /><circle cx={CX + 140} cy={SY + 40} r={30} fill={C.b3} stroke={C.glow} strokeWidth={4} /><Lbl x={CX + 140} y={SY + 100} t="A REAL PROBLEM" c="#fff" s={16} /></g>
        <circle cx={lx} cy={ly} r={130} fill="none" stroke="#fff" strokeWidth={6} />
        <line x1={lx + 92} y1={ly + 92} x2={lx + 170} y2={ly + 170} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        {found > 0 && <circle cx={CX + 140} cy={SY + 40} r={40 + found * 160} fill="none" stroke={C.glow} strokeWidth={4} opacity={1 - found} />}
      </g>); },
  signal: ({k, d}) => { const cl = p(k, d * 0.2, d * 0.75, inOut);
    const path = range(161).map((i) => { const x = CX - 420 + i * 5.25; const n = (hash(i * 1.3 + Math.floor(k * 20)) - 0.5) * 260 * (1 - cl); const pulse = Math.exp(-Math.pow((i - 80) / 8, 2)) * -200 * cl; return `${i ? 'L' : 'M'}${x},${SY + n + pulse}`; }).join(' ');
    return (
      <g>
        <line x1={CX - 420} y1={SY} x2={CX + 420} y2={SY} stroke={C.dim} strokeWidth={2} />
        <path d={path} fill="none" stroke={cl > 0.6 ? C.glow : C.line} strokeWidth={4} strokeLinejoin="round" />
        <Lbl x={CX - 420} y={SY + 200} t="NOISE" c={C.grey} a="start" s={20} o={1 - cl} />
        <Lbl x={CX} y={SY - 240} t="SIGNAL" c={C.glow} s={24} o={cl} />
      </g>); },
  // L7 · something people are stuck on and would gladly pay to fix
  stuck: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.75, lin) * 9); const Q = ['HOW DO I…?', 'IS THERE A WAY…?', 'I KEEP FAILING AT…', 'ANYONE KNOW…?', 'WHY CAN\'T I…?', 'HELP WITH…', 'STUCK ON…', 'BEST WAY TO…?', 'STILL CAN\'T…'];
    return (
      <g>
        <rect x={CX + 120} y={SY - 300} width={40} height={600} rx={10} fill={C.card} />
        <Lbl x={CX + 140} y={SY + 340} t="THE PROBLEM" c={C.line} s={18} />
        {range(12).map((i) => <circle key={i} cx={CX + 80 - (i % 3) * 40 + Math.sin(k * 6 + i) * 4} cy={SY - 250 + i * 46} r={12} fill="#fff" opacity={0.85} />)}
        {range(n).map((i) => { const a = antic(k - i * d * 0.08, 0, 0.3, 0.1); return <g key={i} transform={`translate(${CX - 200} ${SY - 260 + i * 62}) scale(${clamp(a, 0, 1.1)})`}><rect x={-170} y={-24} width={340} height={48} rx={24} fill={C.navy} stroke={C.line} strokeWidth={2.5} /><Lbl x={0} y={7} t={Q[i]} c="#fff" s={16} /></g>; })}
      </g>); },
  demand: ({k, d}) => { const g = p(k, 0, d * 0.8, inOut); const N = 36; const cnt = Math.round(248 * g);
    return (
      <g>
        {range(N).map((i) => { const a = (i / N) * Math.PI * 2, r = 330 + hash(i) * 40; const x = CX + Math.cos(a) * r, y = SY + Math.sin(a) * r * 0.82; const q = clamp(g * 1.4 - hash(i * 3) * 0.4); return <g key={i}><line x1={x} y1={y} x2={lerp(x, CX, q)} y2={lerp(y, SY, q)} stroke={C.glow} strokeWidth={2} opacity={0.5} /><circle cx={x} cy={y} r={8} fill="#fff" /></g>; })}
        <circle cx={CX} cy={SY} r={100} fill="url(#eiHalo)" />
        <circle cx={CX} cy={SY} r={70} fill={C.b3} stroke="#fff" strokeWidth={4} />
        <Lbl x={CX} y={SY - 4} t="PROBLEM" c="#fff" s={18} /><Lbl x={CX} y={SY + 24} t={`${cnt} ASKING`} c={C.card} s={14} />
      </g>); },
  // L8 · turn what you know into the answer
  forge: ({k, d}) => { const as = p(k, d * 0.1, d * 0.7, inOut);
    const pts = range(24).map((i) => { const u = i / 23; const tx = CX - 220 + u * 360, ty = SY + (i % 4 === 0 ? (i % 8 ? 40 : -40) : 0); return {sx: CX + (hash(i * 3) - 0.5) * 820, sy: SY + (hash(i * 7) - 0.5) * 560, tx, ty}; });
    return (
      <g>
        {pts.map((q, i) => <rect key={i} x={lerp(q.sx, q.tx, as) - 9} y={lerp(q.sy, q.ty, as) - 9} width={18} height={18} rx={4} fill={as > 0.95 ? C.white : i % 3 ? C.line : C.glow} transform={`rotate(${(1 - as) * hash(i) * 360} ${lerp(q.sx, q.tx, as)} ${lerp(q.sy, q.ty, as)})`} />)}
        <circle cx={CX + 210} cy={SY} r={80} fill="none" stroke="#fff" strokeWidth={18} opacity={as} />
        <Lbl x={CX - 260} y={SY - 230} t="WHAT YOU KNOW" c={C.grey} a="start" s={20} o={1 - as} />
        <Lbl x={CX} y={SY + 220} t="THE KEY" c={C.glow} s={24} o={p(k, d * 0.7, d * 0.85)} />
      </g>); },
  keyfit: ({k, d}) => { const ins = p(k, 0, d * 0.4, inOut), turn = p(k, d * 0.4, d * 0.6, back), open = p(k, d * 0.6, d * 0.85, back);
    return (
      <g>
        <g transform={`translate(${CX + 120} ${SY})`}><path d={`M-90,-20 v${-80 - open * 50} a90,90 0 0 1 180,0 v80`} fill="none" stroke="#fff" strokeWidth={16} /><rect x={-130} y={-20} width={260} height={220} rx={24} fill={open > 0.5 ? C.b3 : C.navy} stroke="#fff" strokeWidth={5} /><Lbl x={0} y={150} t={open > 0.5 ? 'SOLVED' : 'PROBLEM'} c="#fff" s={20} /><circle cx={0} cy={60} r={16} fill={C.bg} /></g>
        <g transform={`translate(${lerp(CX - 420, CX - 80, ins)} ${SY + 60}) rotate(${turn * 90})`}><circle cx={-70} cy={0} r={40} fill="none" stroke={C.glow} strokeWidth={12} /><line x1={-30} y1={0} x2={150} y2={0} stroke={C.glow} strokeWidth={12} /><path d="M110,0 v24 M140,0 v18" stroke={C.glow} strokeWidth={12} /></g>
        {open > 0 && <circle cx={CX + 120} cy={SY + 80} r={60 + open * 200} fill="none" stroke={C.glow} strokeWidth={4} opacity={1 - open} />}
      </g>); },
  // L9 · a simple guide, a template, a service
  products: ({k, d}) => { const P2 = [['GUIDE', 0], ['TEMPLATE', 1], ['SERVICE', 2]];
    return (
      <g>
        {P2.map(([l, i]) => { const a = antic(k, d * (0.05 + (i as number) * 0.22), 0.5, 0.1); const x = CX - 290 + (i as number) * 290; const wipeH = 300 * clamp(a); return <g key={l as string} transform={`translate(${x} ${SY})`}>
          <clipPath id={`vaP${i}`}><rect x={-120} y={150 - wipeH} width={240} height={wipeH} /></clipPath>
          <rect x={-120} y={-150} width={240} height={300} rx={20} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="10 8" />
          <g clipPath={`url(#vaP${i})`}><rect x={-120} y={-150} width={240} height={300} rx={20} fill={i === 1 ? C.b3 : C.card} />
            {i === 0 && range(5).map((r) => <rect key={r} x={-80} y={-100 + r * 40} width={r % 2 ? 120 : 160} height={14} rx={7} fill={C.grey} />)}
            {i === 1 && range(9).map((r) => <rect key={r} x={-84 + (r % 3) * 58} y={-104 + Math.floor(r / 3) * 58} width={50} height={50} rx={8} fill="none" stroke="#fff" strokeWidth={3} />)}
            {i === 2 && <g><rect x={-80} y={-100} width={160} height={130} rx={10} fill="none" stroke={C.bg} strokeWidth={4} /><line x1={-80} y1={-70} x2={80} y2={-70} stroke={C.bg} strokeWidth={4} /><Chk x={0} y={-15} s={0.9} c={C.b3} /></g>}
          </g>
          <Lbl x={0} y={200} t={l as string} c={C.glow} s={20} o={clamp(a)} />
        </g>; })}
      </g>); },
  blueprint: ({k, d}) => { const dr = p(k, 0, d * 0.45, inOut), sol = p(k, d * 0.45, d * 0.8, inOut); const rot = Math.sin(k * 1.4) * 8;
    const iso = (x: number, y: number, z: number) => ({x: CX + (x - y) * 0.87 * 1.4, y: SY + 60 + ((x + y) * 0.5 - z) * 1.4});
    const A2 = iso(-90, -90, 0), B = iso(90, -90, 0), C2 = iso(90, 90, 0), D2 = iso(-90, 90, 0), E = iso(-90, -90, 160), F = iso(90, -90, 160), G = iso(90, 90, 160), H2 = iso(-90, 90, 160);
    const pl = (q: {x: number; y: number}[]) => q.map((v) => `${v.x},${v.y}`).join(' ');
    return (
      <g transform={`rotate(${rot * 0.2} ${CX} ${SY})`}>
        {range(9).map((i) => <line key={i} x1={CX - 420} y1={SY - 280 + i * 70} x2={CX + 420} y2={SY - 280 + i * 70} stroke={C.glow} strokeWidth={1} opacity={0.15 * (1 - sol)} />)}
        <g opacity={sol}><polygon points={pl([E, F, G, H2])} fill={C.glow} /><polygon points={pl([D2, C2, G, H2])} fill={C.b3} /><polygon points={pl([B, C2, G, F])} fill={C.b2} /></g>
        <g fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray={`${dr * 1400} 1400`}><polygon points={pl([A2, B, C2, D2])} /><polygon points={pl([E, F, G, H2])} /><line x1={A2.x} y1={A2.y} x2={E.x} y2={E.y} /><line x1={B.x} y1={B.y} x2={F.x} y2={F.y} /><line x1={C2.x} y1={C2.y} x2={G.x} y2={G.y} /><line x1={D2.x} y1={D2.y} x2={H2.x} y2={H2.y} /></g>
        <Lbl x={CX} y={SY + 330} t={sol > 0.5 ? 'A REAL PRODUCT' : 'AN IDEA'} c={sol > 0.5 ? C.glow : C.grey} s={22} />
      </g>); },
  // L10 · that's where online income comes from: solved problems
  bridge: ({k, d}) => { const b = p(k, d * 0.05, d * 0.45, inOut), c = p(k, d * 0.5, d * 0.9, inOut);
    return (
      <g>
        <rect x={CX - 420} y={SY} width={240} height={300} fill={C.navy} stroke={C.line} strokeWidth={3} />
        <rect x={CX + 180} y={SY} width={240} height={300} fill={C.navy} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX - 300} y={SY + 60} t="PROBLEM" c={C.line} s={20} /><Lbl x={CX + 300} y={SY + 60} t="SOLVED" c={C.glow} s={20} />
        <rect x={CX - 180} y={SY - 16} width={360 * b} height={32} rx={8} fill={C.b3} />
        <Lbl x={CX} y={SY - 40} t="YOUR PRODUCT" c="#fff" s={18} o={b} />
        {c > 0 && c < 1 && <Coin x={lerp(CX + 300, CX - 300, c)} y={SY - 70 - Math.sin(c * Math.PI) * 80} s={0.9} />}
        {c >= 0.98 && <Coin x={CX - 300} y={SY - 70} s={0.9} />}
      </g>); },
  circuit: ({k, d}) => { const N2 = ['PROBLEM', 'SOLUTION', 'PAYMENT']; const R = 220; const ph = (k / d) * 1.3 * 3;
    return (
      <g>
        <circle cx={CX} cy={SY} r={R} fill="none" stroke={C.dim} strokeWidth={4} />
        <circle cx={CX} cy={SY} r={R} fill="none" stroke={C.glow} strokeWidth={6} strokeDasharray={`${clamp(ph / 3) * 2 * Math.PI * R} 9999`} transform={`rotate(-90 ${CX} ${SY})`} />
        {N2.map((l, i) => { const a = (i / 3) * Math.PI * 2 - Math.PI / 2; const on = ph >= i; return <g key={l} transform={`translate(${CX + Math.cos(a) * R} ${SY + Math.sin(a) * R})`}><rect x={-105} y={-30} width={210} height={60} rx={30} fill={on ? C.b3 : C.navy} stroke={on ? C.glow : C.line} strokeWidth={3} /><Lbl x={0} y={8} t={l} c="#fff" s={18} /></g>; })}
        <Coin x={CX} y={SY} s={1.2} o={clamp(ph - 2)} />
      </g>); },
  // L11 · one useful thing can be worth more than ten thousand empty likes
  balance: ({k, d}) => { const pile = p(k, 0, d * 0.45, lin); const drop = p(k, d * 0.45, d * 0.65, (x) => x * x); const tip = lerp(-10 * pile, 14, p(k, d * 0.6, d * 0.85, back));
    return (
      <g>
        <path d={`M${CX - 40},${SY + 260} L${CX},${SY - 60} L${CX + 40},${SY + 260} Z`} fill={C.navy} stroke={C.line} strokeWidth={4} />
        <g transform={`rotate(${tip} ${CX} ${SY - 60})`}>
          <line x1={CX - 340} y1={SY - 60} x2={CX + 340} y2={SY - 60} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          <g transform={`translate(${CX - 300} ${SY - 60}) rotate(${-tip})`}><path d="M-110,40 H110 L90,70 H-90 Z" fill={C.dim} />{range(Math.floor(pile * 30)).map((i) => <HeartI key={i} x={-90 + (i % 8) * 26} y={30 - Math.floor(i / 8) * 22} s={0.45} c={C.line} />)}<Lbl x={0} y={110} t="10,000 LIKES" c={C.grey} s={16} /></g>
          <g transform={`translate(${CX + 300} ${SY - 60}) rotate(${-tip})`}><path d="M-110,40 H110 L90,70 H-90 Z" fill={C.dim} /><g transform={`translate(0 ${(1 - drop) * -400})`} opacity={drop > 0 ? 1 : 0}><rect x={-60} y={-60} width={120} height={100} rx={14} fill={C.b3} stroke={C.glow} strokeWidth={4} /><Chk x={0} y={-6} s={0.8} /></g><Lbl x={0} y={110} t="1 USEFUL THING" c={C.glow} s={16} /></g>
        </g>
      </g>); },
  splitv: ({k, d}) => { const g = p(k, 0, d * 0.9, lin); const likes = Math.round(10000 * g), sales = Math.min(12, Math.floor(g * 13));
    return (
      <g>
        <rect x={CX - 420} y={SY - 270} width={410} height={540} rx={20} fill={C.navy} stroke={C.dim} strokeWidth={3} />
        <rect x={CX + 10} y={SY - 270} width={410} height={540} rx={20} fill={C.deep} stroke={C.glow} strokeWidth={3} />
        <Lbl x={CX - 215} y={SY - 220} t="ATTENTION" c={C.grey} s={18} /><Lbl x={CX + 215} y={SY - 220} t="VALUE" c={C.glow} s={18} />
        <HeartI x={CX - 215} y={SY - 110} s={2} c={C.line} /><Big x={CX - 215} y={SY + 20} t={fmt(likes)} s={56} c={C.line} /><Lbl x={CX - 215} y={SY + 60} t="LIKES" c={C.grey} s={16} />
        <Big x={CX - 215} y={SY + 190} t="£0" s={54} c={C.grey} />
        {range(sales).map((i) => <Coin key={i} x={CX + 215 + ((i % 4) - 1.5) * 64} y={SY - 110 + Math.floor(i / 4) * 64} s={0.8} />)}
        <Big x={CX + 215} y={SY + 190} t={`${sales} SALES`} s={44} c="#fff" />
      </g>); },
  // L12 · stop chasing attention, start creating value
  convert: ({k, d}) => { const m = p(k, d * 0.1, d * 0.7, inOut);
    return (
      <g>
        {range(36).map((i) => { const sx = CX + (hash(i * 3) - 0.5) * 800, sy = SY - 250 + hash(i * 7) * 380; const tx = CX - 150 + (i % 6) * 60, ty = SY + 200 - Math.floor(i / 6) * 60; const x = lerp(sx, tx, m), y = lerp(sy, ty, m); return m < 0.6 ? <HeartI key={i} x={x} y={y} s={0.6} c={C.line} fill /> : <rect key={i} x={x - 26} y={y - 26} width={52} height={52} rx={8} fill={i % 7 === 0 ? C.b3 : C.card} />; })}
        <Lbl x={CX} y={SY + 300} t={m > 0.6 ? 'SOMETHING THAT LASTS' : 'EMPTY ENGAGEMENT'} c={m > 0.6 ? C.glow : C.grey} s={20} />
      </g>); },
  valuecore: ({k, d}) => { const a = p(k, 0, d * 0.35, back); const N = 10; const pay = p(k, d * 0.35, d * 0.95, lin);
    return (
      <g>
        {range(N).map((i) => { const an = (i / N) * Math.PI * 2 + k * 0.3, x = CX + Math.cos(an) * 330, y = SY + Math.sin(an) * 230; const q = (pay * 3 + i / N) % 1; return <g key={i}><line x1={x} y1={y} x2={CX} y2={SY} stroke={C.glow} strokeWidth={2} opacity={0.35 * a} /><UserI x={x} y={y} s={0.9} c="#fff" />{pay > 0 && <circle cx={lerp(x, CX, q)} cy={lerp(y, SY, q)} r={6} fill={C.glow} />}</g>; })}
        <g transform={`translate(${CX} ${SY}) scale(${a})`}><circle r={130} fill="url(#eiHalo)" /><rect x={-80} y={-80} width={160} height={160} rx={24} fill={C.b3} stroke="#fff" strokeWidth={5} transform="rotate(45)" /><Lbl x={0} y={9} t="VALUE" c="#fff" s={24} /></g>
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {metrics: 300, feed: 330, chase: 300, crowd: 300, pingpong: 270, swipe: 300, million: 240, hollow: 300, notequal: 210, till: 260,
  noise: 320, signal: 260, stuck: 320, demand: 320, forge: 280, keyfit: 220, products: 220, blueprint: 300, bridge: 300, circuit: 260, balance: 270, splitv: 280, convert: 300, valuecore: 280};

const BAN = [['@maya liked your post', 'just now', 0], ['+38 new followers', 'today', 2], ['Your reel hit 10K views', 'keep it up!', 1], ['12 new comments', 'so good!', 0], ['Trending in your area', 'post now', 1], ['@leo shared your video', '2m', 2], ['+1,204 impressions', 'this hour', 1], ['New follower', '@growth_daily', 2], ['Your post is popular', '412 likes', 0], ['Live now: 89 watching', 'go live too', 1], ['Engagement up 340%', 'this week', 0]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.55, 0.75, 0.9, 1, 0.85, 0.35, 0, 0, 0, 0, 0, 0];

export const Value: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 4 ? 0 : q <= 5 ? 1 : 2);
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
  const pillHi = li >= 6;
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
    const fo = FLOOR[dj.id] ?? 200;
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
          <radialGradient id="eiTunnelVig" cx="50%" cy="58%" r="60%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.55} /></radialGradient>
          {range(BANDS).map((b) => <clipPath key={b} id={`eiBand${b}`}><rect x={-200} y={(b * H) / BANDS} width={W + 400} height={H / BANDS + 1} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#eiNeb)" />
        {/* focus act: a quiet aligned dot grid behind everything */}
        {focusOn > 0 && <g opacity={0.22 * focusOn}>{range(14 * 24).map((i) => { const x = 40 + (i % 14) * 77, y = 60 + Math.floor(i / 14) * 80; return <circle key={i} cx={x} cy={y} r={1.6} fill={C.glow} />; })}</g>}
        {/* chaos act: drifting fragments multiply as focus drains */}
        {ai < 2 && range(Math.round(60 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
        {/* edge field: hearts and view-glyphs float up the margins while attention rules; a quiet connected network once value takes over */}
        {ai < 2 && <g opacity={0.3 * (0.4 + 0.6 * chaos) * (ai === 1 ? 0.5 : 1)}>{range(22).map((i) => { const side = i % 2, x = side ? W - 60 - hash(i * 3) * 90 : 60 + hash(i * 3) * 90; const y = H - (((t * (60 + hash(i) * 90) + hash(i * 5) * H) % (H + 100))); return i % 3 ? <HeartI key={`eh${i}`} x={x} y={y} s={0.5 + hash(i * 7) * 0.5} c={i % 4 ? '#D9E3F2' : C.glow} fill /> : <EyeI key={`eh${i}`} x={x} y={y} s={0.55} c="#D9E3F2" />; })}</g>}
        {ai === 2 && (() => { const NODES = range(16).map((i) => ({x: (i % 2 ? W - 70 : 70) + (hash(i * 3) - 0.5) * 80, y: 300 + Math.floor(i / 2) * 200 + hash(i * 5) * 60})); return <g opacity={0.35 * focusOn}>{NODES.map((n, i) => i + 2 < NODES.length ? <line key={`nl${i}`} x1={n.x} y1={n.y} x2={NODES[i + 2].x} y2={NODES[i + 2].y} stroke={C.glow} strokeWidth={1.5} /> : null)}{NODES.map((n, i) => { const q = ((t * 0.5 + i * 0.13) % 1); return <g key={`nn${i}`}><circle cx={n.x} cy={n.y} r={5} fill="#D9E3F2" />{i + 2 < NODES.length && <circle cx={lerp(n.x, NODES[i + 2].x, q)} cy={lerp(n.y, NODES[i + 2].y, q)} r={3} fill={C.glow} />}</g>; })}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 1000)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`VIEWS ${prepN >= 1000 ? (prepN / 1000).toFixed(1) + 'M' : prepN + 'K'} · EARNED £${doneN}`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

        {/* interruptions: notification cards that break into the composition */}
        {INTR.map((ti, i) => { const x = t - ti; const tT = lines[a1].s; const bl = clamp((t - tT) / 0.55); if (x < -0.1 || bl >= 1) return null;
          const fromL = i % 2 === 0, band = Math.floor(hash(i * 7) * 3); const y = [790, 1680, 880][band]; const xf = CX + (hash(i * 3) - 0.5) * 200; const inn = p(x, -0.1, 0.04, (q) => q * q * q); const pkd = p(x, 0.4, 0.85, inOut);
          const px = i < 12 ? (i % 2 ? W - 112 : 112) : 170 + ((i - 12) % 5) * 185, py = i < 12 ? 760 + Math.floor(i / 2) * 118 : 1620 + Math.floor((i - 12) / 5) * 105;
          let bx = lerp(lerp(fromL ? -400 : W + 400, xf, inn), px, pkd), by = lerp(y, py, pkd); const sc = lerp(1, 0.32, pkd); let rot = lerp((hash(i) - 0.5) * 6, (hash(i * 9) - 0.5) * 22, pkd);
          if (bl > 0) { const dx = bx - CX, dy = by - 1150, dl = Math.hypot(dx, dy) || 1; bx += (dx / dl) * 1300 * bl * bl; by += (dy / dl) * 1300 * bl * bl; rot += bl * 90 * (i % 2 ? 1 : -1); }
          const blur = Math.max((1 - inn) * 40, bl * 30); const bn = BAN[i % BAN.length]; const op = lerp(1, 0.5, pkd) * (1 - bl);
          return <g key={`in${i}`} opacity={op}>
            {blur > 0.5 && <filter id={`eiNB${i}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blur} ${bl > 0 ? blur * 0.4 : 0}`} /></filter>}
            <g filter={blur > 0.5 ? `url(#eiNB${i})` : undefined} transform={`translate(${bx} ${by}) rotate(${rot}) scale(${sc})`}>
              {pkd < 0.5 && <g opacity={0.5 * (1 - pkd * 2)}><rect x={-290} y={-46} width={560} height={92} rx={20} fill={C.b3} /><rect x={-270} y={-46} width={560} height={92} rx={20} fill={C.cyan} opacity={0.8} /></g>}
              <PCard w={560} title={bn[0]} sub={bn[1]} ic={bn[2]} />
            </g>
          </g>; })}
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
