import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * THEIR OPINIONS MEAN NOTHING (Confidence Accelerator). Same series engine as You're Practising the Life / Larp It Till You
 * Make It: fixed editorial board (kinetic headline + status pill), a new visual every ~2 s on the floor line, calm
 * act-to-act camera glide, crown end card, Tk♛ watermark, edge stars, house palette. Concept inspired by the client's
 * reference clip (their opinions don't pay your rent, the critic who never tried, no permission, their limits aren't yours),
 * rebuilt with abstract symbols: you are a glowing orb, critics are dim grey orbs. No human figures.
 *  - PRESSURE ACT: competing signals around one orb, the rent nobody else pays, 5 a.m. while everyone sleeps, strings and a
 *    steering wheel held by others, drafts deleted, a shrinking YOU, opportunities fading while approval loads, rejection as
 *    a threat spike, approval as a meter that never stays full. Imagined-criticism cards slide in and park; interference
 *    waveforms jitter at the edges. Pill: OPINIONS climb, CLARITY sinks.
 *  - THE TURN: the critic on the bottom step with 0 attempts; a shockwave clears every card.
 *  - CLARITY ACT: the spotlight effect, everyone in their own light, informed feedback filtered from noise, imagined
 *    criticism popped, permission not needed, validation unplugged, their cage and chain left behind, the pen in your hand.
 *    The edge waveforms settle into calm straight lines; CLARITY climbs.
 */
const TLD = TL as any;
export const OP_SECONDS: number = TLD.duration;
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


/* ===================================================================== opinions vocabulary (no figures: you = a glowing orb, critics = dim grey orbs) */
const EyeI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-24,0 Q0,-22 24,0 Q0,22 -24,0 Z" fill="none" stroke={c} strokeWidth={3.5} /><circle r={7} fill={c} /></g>
);
const QI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-9,-8 a9,9 0 1 1 12,8 q-3,2 -3,7" fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" /><circle cy={15} r={2.6} fill={c} /></g>
);
const BubI: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-20,-16 h40 a6,6 0 0 1 6,6 v18 a6,6 0 0 1 -6,6 h-22 l-12,10 v-10 h-6 a6,6 0 0 1 -6,-6 v-18 a6,6 0 0 1 6,-6 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const XIcon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<EyeI key="e" {...r} />, <QI key="q" {...r} />, <BubI key="b" {...r} />][((n % 3) + 3) % 3];
/** an imagined-criticism card centred on 0,0 */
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
const Tile: React.FC<{x: number; y: number; w?: number; h?: number; t: string; sub?: string; hi?: boolean; o?: number}> = ({x, y, w = 220, h = 120, t, sub, hi, o = 1}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={hi ? C.b3 : C.navy} stroke={hi ? C.glow : C.line} strokeWidth={4} />
    <text x={0} y={sub ? -4 : 9} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{t}</text>
    {sub && <text x={0} y={30} fontFamily={SANS} fontSize={17} fontWeight={700} fill={hi ? '#fff' : C.grey} textAnchor="middle" letterSpacing={3}>{sub}</text>}
  </g>
);
const Big: React.FC<{x: number; y: number; t: string; s?: number; c?: string; o?: number}> = ({x, y, t, s = 96, c = '#fff', o = 1}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor="middle" opacity={o} letterSpacing={-1}>{t}</text>
);
/** you: a glowing orb */
const You: React.FC<{x: number; y: number; r?: number; o?: number; lbl?: boolean}> = ({x, y, r = 46, o = 1, lbl}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 2.6} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={r} fill={C.b3} stroke="#fff" strokeWidth={4} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" opacity={0.45} />{lbl && <Lbl x={x} y={y + r + 40} t="YOU" c={C.glow} s={18} />}</g>
);
/** a critic: a dim grey orb, optionally with a tag */
const Critic: React.FC<{x: number; y: number; r?: number; o?: number; tag?: string}> = ({x, y, r = 30, o = 1, tag}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill={C.dim} stroke={C.grey} strokeWidth={3} />{tag && <g transform={`translate(${x} ${y - r - 40})`}><rect x={-tag.length * 7.5 - 16} y={-22} width={tag.length * 15 + 32} height={44} rx={22} fill={C.card} /><text y={7} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.bg} textAnchor="middle">{tag}</text></g>}</g>
);
const Tag: React.FC<{x: number; y: number; t: string; hi?: boolean; o?: number; r?: number; s?: number}> = ({x, y, t, hi, o = 1, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}><rect x={-t.length * 8 - 18} y={-24} width={t.length * 16 + 36} height={48} rx={24} fill={hi ? C.b3 : C.card} /><text y={8} fontFamily={SANS} fontSize={19} fontWeight={800} fill={hi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={1}>{t}</text></g>
);

const D: Record<string, React.FC<DP>> = {
  // L1 · their opinions mean nothing: they don't pay your rent or put food on your table
  signals: ({k, d}) => { const T = ['TOO MUCH', 'BE REALISTIC', 'PLAY IT SAFE', 'WHO ARE YOU?', 'STAY SMALL', "THAT'S CRINGE", 'NOT FOR YOU', 'THEY\'LL LAUGH']; const n = Math.min(T.length, Math.floor(p(k, 0, d * 0.7, lin) * T.length) + 1); const sh = 6 * n / T.length;
    return (
      <g>
        {range(n).map((i) => { const an = (i / T.length) * Math.PI * 2 + 0.3; const R = 300 - Math.sin(k * 3 + i) * 14; const x = CX + Math.cos(an) * R * 1.05, y = SY - 20 + Math.sin(an) * R * 0.85; const e = clamp((p(k, 0, d * 0.7, lin) * T.length - i) * 3); return <g key={i}><line x1={x} y1={y} x2={lerp(x, CX, 0.72)} y2={lerp(y, SY - 20, 0.72)} stroke={C.line} strokeWidth={2} strokeDasharray="4 8" opacity={0.6 * e} /><Tag x={x} y={y} t={T[i]} s={e} r={(hash(i) - 0.5) * 10} /></g>; })}
        <g transform={`translate(${Math.sin(k * 40) * sh} ${Math.cos(k * 33) * sh})`}><You x={CX} y={SY - 20} r={58} /></g>
        <Lbl x={CX} y={SY + 330} t={`OPINIONS RECEIVED: ${n * 11}`} c={C.grey} s={20} />
      </g>); },
  rent: ({k, d}) => { const a = p(k, 0, d * 0.25, back); const tries = Math.floor(p(k, d * 0.3, d * 0.8, lin) * 3); const paid = p(k, d * 0.75, d * 0.9);
    return (
      <g>
        <g transform={`translate(${CX} ${SY - 60}) scale(${a})`}>
          <rect x={-250} y={-200} width={500} height={400} rx={24} fill={C.card} />
          <Lbl x={-210} y={-140} t="RENT · DUE 1ST" c={C.grey} s={18} a="start" />
          <text x={-210} y={-60} fontFamily={SANS} fontSize={76} fontWeight={800} fill={C.bg}>£1,250</text>
          <line x1={-210} y1={-20} x2={210} y2={-20} stroke={C.line} strokeWidth={3} />
          <Lbl x={-210} y={30} t="PAID BY" c={C.grey} s={16} a="start" />
          {['THEIR OPINION', 'THEIR ADVICE', 'THEIR DOUBT'].slice(0, tries).map((w, i) => <g key={w}><text x={-210} y={80 + i * 34} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.grey}>{w}</text><line x1={-214} y1={72 + i * 34} x2={-210 + w.length * 15} y2={72 + i * 34} stroke={C.b3} strokeWidth={4} /></g>)}
          {paid > 0 && <g transform={`translate(110 120) rotate(-12) scale(${back(paid)})`}><rect x={-90} y={-36} width={180} height={72} rx={12} fill="none" stroke={C.b3} strokeWidth={6} /><text y={14} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={4}>YOU</text></g>}
        </g>
        <Lbl x={CX} y={SY + 320} t="THEY DON'T PAY YOUR RENT" c="#fff" s={22} />
      </g>); },
  table: ({k, d}) => { const IC = [['BILLS', 0], ['HOME', 1], ['FOOD', 2]] as const; const x2 = p(k, d * 0.55, d * 0.75);
    return (
      <g>
        {IC.map(([n, ic], i) => { const e = p(k, d * (0.05 + i * 0.12), d * (0.25 + i * 0.12), back); const x = CX - 230 + i * 230, y = SY - 110; return <g key={n} transform={`translate(${x} ${y}) scale(${e})`}>
          {ic === 0 && <g><rect x={-50} y={-66} width={100} height={130} rx={8} fill={C.card} />{range(4).map((r) => <rect key={r} x={-34} y={-46 + r * 24} width={68 - r * 10} height={8} rx={4} fill={C.grey} />)}</g>}
          {ic === 1 && <g><path d="M-70,0 L0,-66 L70,0 V64 H-70 Z" fill={C.b3} stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><rect x={-16} y={20} width={32} height={44} fill={C.bg} /></g>}
          {ic === 2 && <g><ellipse cx={0} cy={30} rx={84} ry={20} fill="none" stroke="#fff" strokeWidth={5} /><path d="M-70,30 a70,70 0 0 1 140,0" fill={C.navy} stroke="#fff" strokeWidth={5} /><circle cx={0} cy={-46} r={8} fill="#fff" /></g>}
          <Chk x={56} y={-74} s={0.55} k={e} c={C.glow} /><Lbl x={0} y={110} t={n} c={C.line} s={18} />
        </g>; })}
        <rect x={CX - 360} y={SY + 40} width={720} height={22} rx={6} fill={C.line} />
        <rect x={CX - 320} y={SY + 62} width={18} height={150} fill={C.line} /><rect x={CX + 302} y={SY + 62} width={18} height={150} fill={C.line} />
        <g opacity={p(k, d * 0.35, d * 0.5)}><Tag x={CX} y={SY + 140} t="THEIR OPINION" /><line x1={CX - 150} y1={SY + 118} x2={lerp(CX - 150, CX + 150, x2)} y2={lerp(SY + 118, SY + 162, x2)} stroke={C.b3} strokeWidth={7} strokeLinecap="round" /></g>
        <Lbl x={CX} y={SY + 320} t="ON YOUR TABLE: NOT ONE OF THEM" c={C.glow} s={20} />
      </g>); },
  // L2 · they're not up at five a.m. doing the work you're doing
  alarm5: ({k, d}) => { const ring = Math.sin(k * 60) * 6 * (1 - p(k, d * 0.3, d * 0.4)); const lit = p(k, d * 0.3, d * 0.5);
    return (
      <g>
        <g transform={`translate(${CX} ${SY - 150}) rotate(${ring})`}><circle r={110} fill={C.navy} stroke="#fff" strokeWidth={6} /><circle cx={-80} cy={-90} r={30} fill="none" stroke="#fff" strokeWidth={6} /><circle cx={80} cy={-90} r={30} fill="none" stroke="#fff" strokeWidth={6} /><path d="M0,-70 V0 L-40,40" stroke={C.glow} strokeWidth={8} strokeLinecap="round" fill="none" />{ring !== 0 && range(3).map((r) => <path key={r} d={`M${130 + r * 18},-40 q12,40 0,80 M${-130 - r * 18},-40 q-12,40 0,80`} fill="none" stroke={C.glow} strokeWidth={4} opacity={0.6 - r * 0.15} />)}</g>
        <Tag x={CX} y={SY + 10} t="05:00" hi />
        <You x={CX} y={SY + 150} r={40 + lit * 6} o={0.4 + lit * 0.6} />
        {[-1, 1].map((sd) => range(2).map((j) => <g key={`${sd}${j}`}><Critic x={CX + sd * (220 + j * 110)} y={SY + 160} r={28} o={0.55} /><text x={CX + sd * (220 + j * 110) + 20} y={SY + 110 - Math.sin(k * 3 + j) * 8} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.grey}>z</text></g>))}
        <Lbl x={CX} y={SY + 320} t="EVERYONE ELSE: ASLEEP" c={C.line} s={22} />
      </g>); },
  grind: ({k, d}) => { const day = Math.round(lerp(1, 386, p(k, 0, d * 0.85, (x) => x * x))); const N = 60; const n = Math.round(N * p(k, 0, d * 0.85, (x) => x * x));
    return (
      <g>
        <rect x={CX - 230} y={SY - 230} width={460} height={250} rx={18} fill={C.navy} stroke="#fff" strokeWidth={5} />
        <rect x={CX - 40} y={SY + 20} width={80} height={30} fill={C.line} /><rect x={CX - 120} y={SY + 50} width={240} height={14} rx={7} fill={C.line} />
        <Lbl x={CX} y={SY - 160} t="DAY" c={C.grey} s={20} />
        <Big x={CX} y={SY - 60} t={`${day}`} s={110} />
        {range(n).map((i) => <rect key={i} x={CX - 330 + (i % 20) * 33} y={SY + 120 + Math.floor(i / 20) * 40} width={26} height={30} rx={5} fill={i % 7 === 6 ? C.glow : C.b3} opacity={0.85} />)}
        <Lbl x={CX} y={SY + 320} t="NOBODY CLAPPING. STILL WORKING." c={C.glow} s={20} />
      </g>); },
  // L3 · so why are you letting them run your life?
  strings: ({k, d}) => { const T = ['THEM', 'FAMILY', 'FEED', 'BOSS', 'FRIENDS']; const ox = Math.sin(k * 2.3) * 120, oy = Math.cos(k * 1.7) * 50;
    return (
      <g>
        {T.map((t, i) => { const x = CX - 320 + i * 160, y = SY - 270; const tx = CX + ox + (i - 2) * 22, ty = SY + 60 + oy - 40; return <g key={t}><line x1={x} y1={y + 24} x2={tx} y2={ty} stroke={C.line} strokeWidth={2.5} /><Tag x={x} y={y} t={t} s={0.85} /></g>; })}
        <You x={CX + ox} y={SY + 60 + oy} r={52} />
        <Lbl x={CX} y={SY + 320} t="WHO'S HOLDING THE STRINGS?" c="#fff" s={22} />
      </g>); },
  wheel: ({k, d}) => { const T = ['THEIR VIEW', 'THEIR RULES', 'THEIR FEARS']; const ang = Math.sin(k * 3.2) * 70 + Math.sin(k * 7) * 15; const take = p(k, d * 0.7, d * 0.9, inOut);
    return (
      <g>
        <g transform={`rotate(${lerp(ang, 0, take)} ${CX} ${SY - 40})`}>
          <circle cx={CX} cy={SY - 40} r={210} fill="none" stroke="#fff" strokeWidth={22} />
          <circle cx={CX} cy={SY - 40} r={50} fill={C.navy} stroke="#fff" strokeWidth={6} />
          {[90, 210, 330].map((a) => <line key={a} x1={CX + Math.cos(a * Math.PI / 180) * 50} y1={SY - 40 + Math.sin(a * Math.PI / 180) * 50} x2={CX + Math.cos(a * Math.PI / 180) * 200} y2={SY - 40 + Math.sin(a * Math.PI / 180) * 200} stroke="#fff" strokeWidth={14} />)}
        </g>
        {T.map((t, i) => { const a = (-90 + i * 120) * Math.PI / 180; return <Tag key={t} x={CX + Math.cos(a) * 300} y={SY - 40 + Math.sin(a) * 260} t={t} o={1 - take} />; })}
        <You x={CX} y={SY - 40} r={30} o={take} />
        <Lbl x={CX} y={SY + 320} t={take > 0.5 ? 'YOUR HANDS. YOUR ROUTE.' : "WHO'S DRIVING?"} c={take > 0.5 ? C.glow : C.line} s={22} />
      </g>); },
  // L4 · you hesitate, you shrink, you skip the chance
  draft: ({k, d}) => { const S = 'I want to start my own thing.'; const cyc = 1.1; const n = Math.floor(k / cyc); const q = (k % cyc) / cyc; const len = q < 0.6 ? Math.floor((q / 0.6) * S.length) : Math.floor((1 - (q - 0.6) / 0.4) * S.length);
    return (
      <g>
        <rect x={CX - 320} y={SY - 160} width={640} height={240} rx={22} fill={C.card} />
        <text x={CX - 280} y={SY - 40} fontFamily={SANS} fontSize={32} fontWeight={700} fill={C.bg}>{S.slice(0, len)}<tspan fill={C.b3}>|</tspan></text>
        <rect x={CX + 120} y={SY + 10} width={160} height={50} rx={25} fill={C.dim} /><Lbl x={CX + 200} y={SY + 42} t="SEND" c={C.grey} s={18} />
        {q > 0.55 && q < 0.75 && <Tag x={CX - 120} y={SY - 220} t="what will they think?" />}
        <Lbl x={CX} y={SY + 200} t={`DRAFTS DELETED: ${n + 1}`} c={C.glow} s={22} />
        <Lbl x={CX} y={SY + 320} t="NEVER SENT" c={C.line} s={20} />
      </g>); },
  shrink: ({k, d}) => { const s = lerp(1, 0.28, p(k, d * 0.1, d * 0.85, inOut)); const ap = Math.round(lerp(40, 92, p(k, d * 0.1, d * 0.85)));
    return (
      <g>
        <text x={CX} y={SY + 60} fontFamily={SANS} fontSize={300 * s} fontWeight={800} fill={C.b3} textAnchor="middle" opacity={0.3 + 0.7 * s} letterSpacing={-4}>YOU</text>
        <rect x={CX - 380 * s} y={SY - 230 * s + 30} width={760 * s} height={340 * s} rx={20} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="10 10" />
        <Lbl x={CX - 300} y={SY + 230} t="ACCEPTABLE" c={C.grey} s={16} a="start" />
        <rect x={CX - 300} y={SY + 246} width={600} height={14} rx={7} fill={C.dim} /><rect x={CX - 300} y={SY + 246} width={6 * ap} height={14} rx={7} fill={C.line} />
        <Lbl x={CX + 300} y={SY + 230} t={`${ap}%`} c="#fff" s={16} a="end" />
        <Lbl x={CX} y={SY + 320} t="SHRUNK TO FIT" c={C.glow} s={22} />
      </g>); },
  doors: ({k, d}) => { const N = 6; const gone = Math.floor(p(k, d * 0.1, d * 0.85, lin) * N); const T = ['THE PITCH', 'THE CLASS', 'THE MOVE', 'THE IDEA', 'THE ASK', 'THE STAGE'];
    return (
      <g>
        {range(N).map((i) => { const x = CX - 300 + (i % 3) * 300, y = SY - 160 + Math.floor(i / 3) * 230; const g2 = i < gone ? 1 : clamp((p(k, d * 0.1, d * 0.85, lin) * N - i)); return <g key={i} opacity={1 - g2 * 0.85}><rect x={x - 90} y={y - 90} width={180} height={180} rx={16} fill={C.navy} stroke={i < gone ? C.dim : C.glow} strokeWidth={4} strokeDasharray={i < gone ? '8 10' : undefined} /><rect x={x - 60} y={y - 60} width={120} height={150} rx={6} fill={i < gone ? C.bg : C.b3} transform={`translate(0 ${g2 * 30}) scale(1 ${1 - g2 * 0.4})`} /><Lbl x={x} y={y + 120} t={T[i]} c={i < gone ? C.dim : C.line} s={15} /></g>; })}
        <g transform={`translate(${CX} ${SY + 280})`}><circle r={20} fill="none" stroke={C.dim} strokeWidth={5} /><path d="M0,-20 a20,20 0 0 1 20,20" fill="none" stroke={C.glow} strokeWidth={5} transform={`rotate(${k * 360})`} /></g>
        <Lbl x={CX} y={SY + 340} t="WAITING FOR APPROVAL…" c={C.grey} s={18} />
      </g>); },
  // L5 · rejection feels like a threat, so approval starts to feel like safety
  threat: ({k, d}) => { const sp = p(k, d * 0.3, d * 0.36); const N = 90; const pts = range(N).map((i) => { const x = i / (N - 1); const sx = (k / d) * 1.3 - 0.15; const dx = x - sx; const spike = Math.exp(-dx * dx * 300) * 220 * (k > d * 0.3 ? 1 : 0); return `${CX - 360 + x * 720},${SY - 20 - Math.sin(x * 40 + k * 8) * 12 - spike}`; }).join(' ');
    return (
      <g>
        <polyline points={pts} fill="none" stroke={C.b3} strokeWidth={6} strokeLinejoin="round" />
        <polyline points={pts} fill="none" stroke={C.glow} strokeWidth={2} />
        <Tag x={CX - 200} y={SY + 120} t="REJECTION?" />
        <g opacity={sp}><Tag x={CX + 200} y={SY + 120} t="THREAT RESPONSE" hi /></g>
        <Lbl x={CX} y={SY + 320} t="SOCIAL PAIN FEELS PHYSICAL" c={C.line} s={20} />
      </g>); },
  refill: ({k, d}) => { const cyc = 0.9; const n = Math.floor(k / cyc); const q = (k % cyc) / cyc; const need = 40 + n * 22; const lvl = q < 0.2 ? q / 0.2 : 1 - (q - 0.2) / 0.8;
    return (
      <g>
        <rect x={CX - 110} y={SY - 250} width={220} height={440} rx={30} fill={C.navy} stroke="#fff" strokeWidth={5} />
        <rect x={CX - 94} y={SY + 174 - 408 * lvl} width={188} height={408 * lvl} rx={20} fill={C.b3} />
        <Lbl x={CX} y={SY - 280} t="APPROVAL" c={C.grey} s={18} />
        {q < 0.25 && <Tag x={CX + 250} y={SY - 150} t={`+${need} LIKES`} hi />}
        <Lbl x={CX + 250} y={SY + 60} t={`NEXT FIX: ${need + 22}`} c={C.glow} s={18} />
        <Lbl x={CX} y={SY + 320} t="IT NEVER STAYS FULL" c="#fff" s={22} />
      </g>); },
  conform: ({k, d}) => { const sq = p(k, d * 0.2, d * 0.75, inOut); const rx = lerp(60, 12, sq); const sl = lerp(-260, 0, p(k, 0, d * 0.25, ease));
    return (
      <g>
        {range(7).map((i) => i === 3 ? null : <rect key={i} x={CX - 375 + i * 110 - 50} y={SY - 70} width={100} height={100} rx={12} fill={C.dim} stroke={C.grey} strokeWidth={3} />)}
        <g transform={`translate(0 ${sl})`}><circle cx={CX} cy={SY - 20} r={lerp(150, 70, sq)} fill="url(#eiHalo)" opacity={1 - sq * 0.8} /><rect x={CX - 50} y={SY - 70} width={100} height={100} rx={rx} fill={lerp(0, 1, sq) > 0.6 ? C.dim : C.b3} stroke="#fff" strokeWidth={4} /></g>
        {[-1, 1].map((sd) => <path key={sd} d={`M${CX + sd * 140},${SY - 20} l${-sd * 40 * (1 - sq * 0.6)},0`} stroke={C.line} strokeWidth={6} strokeLinecap="round" opacity={1 - sq} />)}
        <Lbl x={CX} y={SY + 140} t={sq > 0.5 ? 'FITS IN. DISAPPEARS.' : 'STANDS OUT'} c={sq > 0.5 ? C.grey : C.glow} s={22} />
        <Lbl x={CX} y={SY + 320} t="CONFORMITY FEELS SAFE" c="#fff" s={22} />
      </g>); },
  shadow: ({k, d}) => { const rv = p(k, d * 0.3, d * 0.75, inOut); const lx = lerp(CX + 60, CX + 200, rv);
    return (
      <g>
        <rect x={CX - 360} y={SY - 300} width={720} height={500} fill={C.navy} stroke={C.dim} strokeWidth={3} />
        <circle cx={CX - 60} cy={SY - 60} r={lerp(220, 40, rv)} fill="#000" opacity={0.85} />
        <circle cx={lx} cy={SY + 120} r={24} fill={C.dim} stroke={C.grey} strokeWidth={3} />
        <circle cx={lx + 90} cy={SY + 150} r={14} fill="#fff" opacity={1 - rv * 0.4} />
        <Tag x={CX - 60} y={SY - 60} t="LOUD" o={1 - rv} s={1.6} />
        <Lbl x={lx} y={SY + 180} t="ACTUAL SIZE" c={C.glow} s={14} o={rv} />
        <Lbl x={CX} y={SY + 320} t="BIG SHADOW. SMALL SOURCE." c="#fff" s={22} />
      </g>); },
  mute: ({k, d}) => { const turn = p(k, d * 0.15, d * 0.7, inOut); const ang = lerp(130, -130, turn); const N = 80;
    const wave = range(N).map((i) => { const x = i / (N - 1); const n = (hash(i * 7 + Math.floor(k * 20)) - 0.5) * 140 * (1 - turn) + Math.sin(x * 12 + k * 4) * 40; return `${CX - 340 + x * 680},${SY - 200 + n}`; }).join(' ');
    return (
      <g>
        <polyline points={wave} fill="none" stroke={turn > 0.6 ? C.glow : C.line} strokeWidth={4} strokeLinejoin="round" />
        <Lbl x={CX - 340} y={SY - 300} t={turn > 0.6 ? 'SIGNAL' : 'NOISE'} c={C.grey} s={16} a="start" />
        <g transform={`translate(${CX} ${SY + 100})`}><circle r={110} fill={C.navy} stroke="#fff" strokeWidth={6} />{range(13).map((i) => { const a = (130 - i * (260 / 12) - 90) * Math.PI / 180; return <line key={i} x1={Math.cos(a) * 125} y1={Math.sin(a) * 125} x2={Math.cos(a) * 145} y2={Math.sin(a) * 145} stroke={i / 12 >= turn ? C.b3 : C.dim} strokeWidth={5} />; })}<line x1={0} y1={0} x2={Math.cos((ang - 90) * Math.PI / 180) * 80} y2={Math.sin((ang - 90) * Math.PI / 180) * 80} stroke={C.glow} strokeWidth={10} strokeLinecap="round" /></g>
        <Lbl x={CX} y={SY + 320} t="TURN DOWN THE IMAGINED VOICES" c="#fff" s={20} />
      </g>); },
  // L6 · THE TURN: but look closer — the loudest critic has often never tried
  stairs: ({k, d}) => { const climb = p(k, d * 0.2, d * 0.85, lin); const st = Math.floor(climb * 5.999); const yx = CX - 160 + st * 90, yy = SY + 160 - st * 80;
    return (
      <g>
        <path d={`M${CX - 220},${SY + 200} ${range(6).map((i) => `H${CX - 200 + i * 90} V${SY + 200 - (i + 1) * 80}`).join(' ')} H${CX + 380}`} fill="none" stroke="#fff" strokeWidth={6} />
        <You x={yx} y={yy - 10} r={28} />
        <Critic x={CX - 320} y={SY + 170} r={30} tag="YOU'LL FAIL" />
        <Lbl x={CX - 320} y={SY + 240} t="ATTEMPTS: 0" c={C.grey} s={16} o={p(k, d * 0.4, d * 0.6)} />
        <Lbl x={CX + 200} y={SY - 320} t={`STEP ${st + 1}`} c={C.glow} s={18} />
        <Lbl x={CX} y={SY + 320} t="ADVICE FROM THE BOTTOM STEP" c="#fff" s={22} />
      </g>); },
  megaphone: ({k, d}) => { const sc = p(k, d * 0.3, d * 0.75, inOut);
    return (
      <g>
        <clipPath id="opMeg"><rect x={CX - 440} y={SY - 140} width={880 * sc} height={200} /></clipPath>
        <text x={CX} y={SY + 10} fontFamily={SANS} fontSize={92} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={2}>"IMPOSSIBLE."</text>
        <g clipPath="url(#opMeg)"><rect x={CX - 440} y={SY - 140} width={880} height={200} fill={C.bg} /><text x={CX} y={SY - 10} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={4}>SAID BY SOMEONE WHO</text><text x={CX} y={SY + 44} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={4}>NEVER TRIED</text></g>
        <line x1={CX - 440 + 880 * sc} y1={SY - 160} x2={CX - 440 + 880 * sc} y2={SY + 80} stroke={C.glow} strokeWidth={5} opacity={sc > 0 && sc < 1 ? 1 : 0} />
        <Lbl x={CX} y={SY + 320} t="CHECK THE SOURCE" c={C.line} s={22} />
      </g>); },
  // L7 · people notice you far less than you think: the spotlight effect
  spotlight: ({k, d}) => { const sh = p(k, d * 0.2, d * 0.7, inOut); const r = lerp(330, 80, sh);
    return (
      <g>
        <polygon points={`${CX - 30},${SY - 360} ${CX + 30},${SY - 360} ${CX + r},${SY + 200} ${CX - r},${SY + 200}`} fill="#fff" opacity={0.08} />
        <ellipse cx={CX} cy={SY + 200} rx={r} ry={r * 0.12} fill="#fff" opacity={0.12} />
        <You x={CX} y={SY + 140} r={46} />
        <Lbl x={CX} y={SY - 250} t={sh < 0.5 ? 'HOW BRIGHT IT FEELS' : 'HOW BRIGHT IT IS'} c={sh < 0.5 ? C.line : C.glow} s={22} />
        <Lbl x={CX} y={SY + 320} t="THE SPOTLIGHT EFFECT" c="#fff" s={22} />
      </g>); },
  cones: ({k, d}) => { const N = 5;
    return (
      <g>
        {range(N).map((i) => { const x = CX - 320 + i * 160; const sw = Math.sin(k * 1.5 + i) * 6; return <g key={i}><polygon points={`${x - 10 + sw},${SY - 300} ${x + 10 + sw},${SY - 300} ${x + 60},${SY + 160} ${x - 60},${SY + 160}`} fill="#fff" opacity={0.07} /><ellipse cx={x} cy={SY + 160} rx={60} ry={8} fill="#fff" opacity={0.12} />{i === 2 ? <You x={x} y={SY + 120} r={32} /> : <Critic x={x} y={SY + 128} r={26} />}<EyeI x={x} y={SY + 30} s={0.6} c={i === 2 ? C.glow : C.grey} /></g>; })}
        <path d={`M${CX - 320},${SY + 40} C${CX - 320},${SY + 80} ${CX - 320},${SY + 80} ${CX - 320},${SY + 100}`} stroke={C.grey} strokeWidth={0} />
        <Lbl x={CX} y={SY + 320} t="EVERYONE'S IN THEIR OWN LIGHT" c={C.glow} s={22} />
      </g>); },
  estimate: ({k, d}) => { const a = p(k, d * 0.05, d * 0.4, ease), b = p(k, d * 0.45, d * 0.8, ease);
    return (
      <g>
        <Lbl x={CX} y={SY - 270} t="WHO NOTICED THE EMBARRASSING SHIRT?" c={C.grey} s={18} />
        {[['YOU EXPECT', 'ABOUT HALF', 0.5, a, false], ['REALITY', 'FAR FEWER', 0.24, b, true]].map(([l, v, h, e, hi], i) => { const x = CX - 160 + i * 320; const H2 = 420 * (h as number) * (e as number); return <g key={l as string}><rect x={x - 80} y={SY + 200 - H2} width={160} height={H2} rx={12} fill={hi ? C.b3 : C.line} /><Lbl x={x} y={SY + 240} t={l as string} c={hi ? C.glow : C.line} s={18} /><Lbl x={x} y={SY + 180 - H2} t={v as string} c="#fff" s={18} o={e as number} /></g>; })}
        <line x1={CX - 300} y1={SY + 200} x2={CX + 300} y2={SY + 200} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX} y={SY + 320} t="WE OVERESTIMATE THE AUDIENCE" c="#fff" s={20} />
      </g>); },
  // L8 · not every opinion is worthless: informed feedback makes you better
  sieve: ({k, d}) => { const N = 26;
    return (
      <g>
        <path d={`M${CX - 300},${SY - 120} L${CX + 300},${SY - 120} L${CX + 80},${SY + 60} L${CX - 80},${SY + 60} Z`} fill={C.navy} stroke="#fff" strokeWidth={5} />
        {range(9).map((i) => <line key={i} x1={CX - 260 + i * 65} y1={SY - 120} x2={CX - 60 + i * 15} y2={SY + 60} stroke={C.dim} strokeWidth={2} />)}
        {range(N).map((i) => { const good = i % 6 === 0; const q = ((k * 0.7 + hash(i)) % 1); const x0 = CX + (hash(i * 3) - 0.5) * 600; if (good) { const y = lerp(SY - 320, SY + 260, q); const x = q < 0.35 ? x0 : q < 0.66 ? lerp(x0, CX, (q - 0.35) / 0.31) : CX; return <g key={i}><circle cx={x} cy={y} r={11} fill={C.b3} stroke="#fff" strokeWidth={2} /></g>; } const y = lerp(SY - 320, SY - 130, Math.min(q * 2.5, 1)); const fall = Math.max(0, q * 2.5 - 1); return <circle key={i} cx={x0 + (x0 > CX ? 1 : -1) * fall * 200} cy={y + fall * 60} r={7} fill={C.grey} opacity={1 - fall} />; })}
        <Tag x={CX} y={SY + 200} t="INFORMED" hi />
        <Lbl x={CX - 330} y={SY - 300} t="OPINIONS IN" c={C.grey} s={16} a="start" />
        <Lbl x={CX} y={SY + 320} t="FILTER, DON'T FLOOD" c="#fff" s={22} />
      </g>); },
  loop: ({k, d}) => { const S3 = [['WORK', -Math.PI / 2], ['FEEDBACK', Math.PI / 6], ['BETTER', (5 * Math.PI) / 6]] as const; const R = 190; const ph = k * 1.4; const q = Math.round(lerp(42, 88, p(k, 0, d * 0.9)));
    return (
      <g>
        <circle cx={CX} cy={SY - 40} r={R} fill="none" stroke={C.dim} strokeWidth={6} />
        {range(12).map((j) => { const a = ph * Math.PI * 2 * 0.5 - j * 0.09 - Math.PI / 2; return <circle key={j} cx={CX + Math.cos(a) * R} cy={SY - 40 + Math.sin(a) * R} r={12 - j * 0.8} fill={C.glow} opacity={1 - j / 12} />; })}
        {S3.map(([n, a]) => <g key={n}><circle cx={CX + Math.cos(a) * R} cy={SY - 40 + Math.sin(a) * R} r={62} fill={C.b3} stroke="#fff" strokeWidth={4} /><text x={CX + Math.cos(a) * R} y={SY - 33 + Math.sin(a) * R} fontFamily={SANS} fontSize={n.length > 5 ? 17 : 22} fontWeight={800} fill="#fff" textAnchor="middle">{n}</text></g>)}
        <Lbl x={CX - 300} y={SY + 236} t="QUALITY" c={C.grey} s={16} a="start" />
        <rect x={CX - 300} y={SY + 252} width={600} height={14} rx={7} fill={C.dim} /><rect x={CX - 300} y={SY + 252} width={6 * q} height={14} rx={7} fill={C.b3} />
        <Lbl x={CX} y={SY + 330} t="FROM SOMEONE WHO KNOWS THE WORK" c={C.glow} s={20} />
      </g>); },
  sharpen: ({k, d}) => { const it = Math.min(4, Math.floor(p(k, 0, d * 0.85, lin) * 5)); const N = [5, 7, 10, 16, 48][it]; const R = 180; const pts = range(N).map((i) => { const a = (i / N) * Math.PI * 2 - Math.PI / 2; const j = (1 - it / 4) * (hash(i * 7 + it) - 0.5) * 80; return `${CX + Math.cos(a) * (R + j)},${SY - 40 + Math.sin(a) * (R + j)}`; }).join(' ');
    return (
      <g>
        <circle cx={CX} cy={SY - 40} r={R} fill="none" stroke={C.dim} strokeWidth={2} strokeDasharray="6 8" />
        <polygon points={pts} fill={C.b3} fillOpacity={0.25 + it * 0.15} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
        <Lbl x={CX} y={SY + 220} t={`REVISION ${it + 1}`} c={C.glow} s={22} />
        <Lbl x={CX} y={SY + 320} t="USEFUL CRITICISM SHAPES THE WORK" c="#fff" s={20} />
      </g>); },
  // L9 · the rest is noise: imagined criticism and the need for everyone's approval
  noise: ({k, d}) => { const T = ['they\'ll laugh', 'too ambitious', 'who asked?', 'cringe', 'not you', 'fail', 'embarrassing']; const sweep = p(k, d * 0.45, d * 0.97, inOut); const lx = CX - 400 + sweep * 800;
    return (
      <g>
        {T.map((t, i) => { const x = CX - 280 + (i % 3) * 280 + (hash(i) - 0.5) * 60, y = SY - 220 + Math.floor(i / 3) * 170; const popped = x < lx; return popped ? <circle key={t} cx={x} cy={y} r={60 * clamp((lx - x) / 120)} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - clamp((lx - x) / 120)} /> : <g key={t} transform={`translate(${x} ${y + Math.sin(k * 3 + i) * 6})`}><rect x={-t.length * 9 - 20} y={-28} width={t.length * 18 + 40} height={56} rx={28} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="8 8" /><text y={8} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.line} textAnchor="middle" fontStyle="italic">{t}</text></g>; })}
        <line x1={lx} y1={SY - 300} x2={lx} y2={SY + 250} stroke={C.glow} strokeWidth={4} opacity={sweep > 0 && sweep < 1 ? 1 : 0} />
        <Lbl x={CX} y={SY + 320} t="IMAGINED. NOT SAID." c="#fff" s={22} />
      </g>); },
  everyone: ({k, d}) => { const N = 20; const lit = Math.floor(p(k, 0, d * 0.7, lin) * 19); const flick = Math.floor(k * 6) % N;
    return (
      <g>
        {range(N).map((i) => { const a0 = (i / N) * Math.PI * 2 - Math.PI / 2 + 0.02, a1 = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2 - 0.02; const R = 220, r = 170; const on = i < lit && !(k > d * 0.7 && i === flick); return <path key={i} d={`M${CX + Math.cos(a0) * R},${SY - 40 + Math.sin(a0) * R} A${R},${R} 0 0 1 ${CX + Math.cos(a1) * R},${SY - 40 + Math.sin(a1) * R} L${CX + Math.cos(a1) * r},${SY - 40 + Math.sin(a1) * r} A${r},${r} 0 0 0 ${CX + Math.cos(a0) * r},${SY - 40 + Math.sin(a0) * r} Z`} fill={on ? C.b3 : C.dim} />; })}
        <Big x={CX} y={SY - 10} t={`${Math.round((lit - (k > d * 0.7 ? 1 : 0)) / N * 100)}%`} s={80} />
        <Lbl x={CX} y={SY + 240} t="TARGET: EVERYONE'S APPROVAL" c={C.grey} s={18} />
        <Lbl x={CX} y={SY + 320} t="NEVER 100%. NEVER WILL BE." c={C.glow} s={22} />
      </g>); },
  // L10 · you don't need permission to build something bigger
  stamp: ({k, d}) => { const st = p(k, d * 0.35, d * 0.5, back);
    return (
      <g>
        <rect x={CX - 260} y={SY - 230} width={520} height={420} rx={14} fill={C.card} />
        <Lbl x={CX - 220} y={SY - 170} t="PERMISSION REQUEST" c={C.grey} s={18} a="start" />
        {range(5).map((i) => <rect key={i} x={CX - 220} y={SY - 120 + i * 50} width={440 - (i % 2) * 120} height={14} rx={7} fill={C.line} />)}
        <g transform={`translate(${CX + 40} ${SY + 40}) rotate(-14) scale(${lerp(2.2, 1, st)})`} opacity={st}><rect x={-230} y={-56} width={460} height={112} rx={14} fill="none" stroke={C.b3} strokeWidth={8} /><text y={-4} fontFamily={SANS} fontSize={40} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={4}>PERMISSION</text><text y={40} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={6}>NOT NEEDED</text></g>
      </g>); },
  bigger: ({k, d}) => { const N = 7; const n = p(k, 0, d * 0.85, lin) * N;
    return (
      <g>
        {range(N).map((i) => { const e = clamp(n - i); const w = 480 - i * 50; const y = SY + 200 - (i + 1) * 66; return <rect key={i} x={CX - w / 2} y={y - (1 - e) * 120} width={w} height={58} rx={10} fill={i === N - 1 ? C.glow : C.b3} stroke="#fff" strokeWidth={3} opacity={e} />; })}
        <rect x={CX - 300} y={SY + 200} width={600} height={10} rx={5} fill={C.line} />
        <Lbl x={CX} y={SY + 320} t="BUILD IT ANYWAY" c="#fff" s={22} />
      </g>); },
  // L11 · you don't need validation to take the first step
  peak: ({k, d}) => { const climb = p(k, d * 0.1, d * 0.85, inOut); const px = CX - 320 + climb * 320, py = SY + 200 - climb * 420;
    return (
      <g>
        <path d={`M${CX - 360},${SY + 220} L${CX},${SY - 230} L${CX + 360},${SY + 220}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${CX - 320},${SY + 200} L${px},${py}`} stroke={C.glow} strokeWidth={6} strokeLinecap="round" />
        <path d={`M${CX},${SY - 300} l9,20 l22,3 l-16,15 l4,22 l-19,-11 l-19,11 l4,-22 l-16,-15 l22,-3 Z`} fill={C.glow} opacity={0.5 + climb * 0.5} />
        <You x={px} y={py - 28} r={26} />
        {[0, 1, 2].map((i) => <Critic key={i} x={CX + 220 + i * 70} y={SY + 190} r={22} o={0.6} />)}
        <Lbl x={CX + 290} y={SY + 250} t="STILL WAITING" c={C.grey} s={14} />
        <Lbl x={CX} y={SY + 320} t="STEP ONE. NO APPLAUSE REQUIRED." c={C.glow} s={20} />
      </g>); },
  unplug: ({k, d}) => { const pull = p(k, d * 0.25, d * 0.5, inOut);
    return (
      <g>
        <rect x={CX - 340} y={SY - 80} width={150} height={120} rx={14} fill={C.navy} stroke={C.line} strokeWidth={4} /><Lbl x={CX - 265} y={SY - 10} t="VALIDATION" c={C.grey} s={14} />
        <path d={`M${CX - 190},${SY - 20} C${CX - 100},${SY - 20} ${CX - 140 + pull * 60},${SY + 120} ${CX - 40 + pull * 120},${SY + 120}`} fill="none" stroke={C.line} strokeWidth={6} />
        <rect x={CX - 60 + pull * 120} y={SY + 100} width={50} height={40} rx={6} fill={C.line} />
        <You x={CX + 200} y={SY - 20} r={70} />
        <Lbl x={CX + 200} y={SY + 150} t={pull > 0.5 ? 'UNPLUGGED. STILL LIT.' : 'POWERED BY…?'} c={pull > 0.5 ? C.glow : C.grey} s={20} />
        <Lbl x={CX} y={SY + 320} t="YOUR OWN POWER SOURCE" c="#fff" s={22} />
      </g>); },
  // L12 · their limits describe their life, not yours
  cage: ({k, d}) => { const br = p(k, d * 0.45, d * 0.6); const sep = p(k, d * 0.5, d * 0.85, ease) * 120;
    return (
      <g>
        <g transform={`translate(${CX - 220} ${SY - 30})`}><rect x={-130} y={-170} width={260} height={340} rx={10} fill="none" stroke="#fff" strokeWidth={6} />{range(6).map((i) => <line key={i} x1={-130 + (i + 1) * 37} y1={-170} x2={-130 + (i + 1) * 37} y2={170} stroke="#fff" strokeWidth={5} />)}<Critic x={0} y={60} r={44} /><Lbl x={0} y={230} t="THEIR LIMITS" c={C.grey} s={16} /></g>
        {range(7).map((i) => { const x = CX - 70 + i * 34 + (i > 3 ? sep * 0.6 : -sep * 0.15); const y = SY + 30 + (i > 3 ? -sep * 0.2 : sep * 0.3) * br; return <ellipse key={i} cx={x} cy={y} rx={18} ry={10} fill="none" stroke={C.line} strokeWidth={5} opacity={i === 3 ? 1 - br : 1} />; })}
        <You x={CX + 250 + sep * 0.4} y={SY + 30 - sep * 0.2} r={50} />
        <Lbl x={CX} y={SY + 320} t="NOT YOUR CHAIN TO WEAR" c={C.glow} s={22} o={br} />
      </g>); },
  unlimited: ({k, d}) => { const un = p(k, d * 0.35, d * 0.55, back);
    return (
      <g>
        <text x={CX + 60} y={SY + 20} fontFamily={SANS} fontSize={110} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4}>LIMITED</text>
        <g transform={`translate(${CX - 330} ${SY - 10}) scale(${un}) rotate(${(1 - un) * -30})`}><rect x={-80} y={-70} width={160} height={110} rx={16} fill={C.b3} /><text y={14} fontFamily={SANS} fontSize={80} fontWeight={800} fill="#fff" textAnchor="middle">UN</text></g>
        {un > 0.6 && range(10).map((i) => { const a = (i / 10) * Math.PI * 2; const r = 120 + (k - d * 0.5) * 300; return <circle key={i} cx={CX - 330 + Math.cos(a) * r} cy={SY - 10 + Math.sin(a) * r} r={4} fill={C.glow} opacity={clamp(1 - (k - d * 0.5) * 1.5)} />; })}
        <Lbl x={CX} y={SY + 320} t="THEIR CEILING ISN'T YOURS" c="#fff" s={22} />
      </g>); },
  // L13 · stop letting other people's opinions write your life
  pen: ({k, d}) => { const S = 'my life, my call.'; const g = p(k, d * 0.1, d * 0.8, lin); const ch = Math.floor(g * S.length); const fade = p(k, 0, d * 0.5);
    return (
      <g>
        <rect x={CX - 330} y={SY - 230} width={660} height={420} rx={14} fill={C.card} />
        {[["should", -150, -12], ['they said', -60, 8], ['be careful', 30, -6]].map(([w, y, r]) => <text key={w as string} x={CX - 260} y={SY + (y as number)} fontFamily={SANS} fontSize={34} fontWeight={600} fill={C.grey} fontStyle="italic" opacity={1 - fade} transform={`rotate(${r} ${CX} ${SY})`}>{w as string}</text>)}
        <text x={CX - 280} y={SY + 110} fontFamily="Georgia, 'Times New Roman', serif" fontSize={64} fontStyle="italic" fill={C.bg}>{S.slice(0, ch)}</text>
        <line x1={CX - 290} y1={SY + 130} x2={CX + 290} y2={SY + 130} stroke={C.line} strokeWidth={3} />
        <Lbl x={CX - 290} y={SY + 160} t="AUTHOR" c={C.grey} s={14} a="start" />
        <g transform={`translate(${CX - 280 + ch * 30} ${SY + 100}) rotate(-35)`}><path d="M0,0 l-10,-30 h20 Z" fill={C.b3} /><rect x={-10} y={-150} width={20} height={120} rx={4} fill={C.b3} stroke="#fff" strokeWidth={2} /></g>
        <Lbl x={CX} y={SY + 320} t="YOU HOLD THE PEN" c={C.glow} s={22} />
      </g>); },
  clear: ({k, d}) => { const cl = p(k, 0, d * 0.6, inOut);
    return (
      <g>
        {range(16).map((i) => { const a = (i / 16) * Math.PI * 2; const r0 = 140, r1 = lerp(420, 150, cl); return <line key={i} x1={CX + Math.cos(a) * r0} y1={SY - 30 + Math.sin(a) * r0} x2={CX + Math.cos(a) * r1} y2={SY - 30 + Math.sin(a) * r1} stroke={C.line} strokeWidth={2} strokeDasharray="4 8" opacity={1 - cl} />; })}
        {range(3).map((i) => <circle key={i} cx={CX} cy={SY - 30} r={150 + i * 50 + Math.sin(k * 1.5 + i) * 4} fill="none" stroke={C.glow} strokeWidth={2} opacity={cl * (0.6 - i * 0.18)} />)}
        <You x={CX} y={SY - 30} r={lerp(50, 80, cl)} />
        <Lbl x={CX} y={SY + 320} t="YOUR STANDARDS. YOUR DIRECTION." c="#fff" s={22} o={cl} />
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {signals: 340, rent: 330, table: 330, alarm5: 330, grind: 330, strings: 330, wheel: 330, draft: 330, shrink: 330, doors: 350, threat: 330, refill: 330,
  stairs: 330, megaphone: 330, spotlight: 330, cones: 330, estimate: 330, sieve: 330, loop: 340, sharpen: 330, noise: 330, everyone: 330, stamp: 270, bigger: 330, peak: 330, unplug: 330, cage: 330, unlimited: 330, pen: 330, clear: 330, conform: 330, shadow: 330, mute: 300};

const BAN = [['What will they think?', 'imagined · 2am', 2], ['Too much.', 'nobody said this', 1], ['Who do you think you are?', 'your head', 2], ["That's cringe", 'imagined', 0], ['Stay in your lane', 'old voice', 2], ["They'll laugh", 'probably not', 0], ['Play it safe', 'again', 1], ['Not your style', 'says who?', 1], ['Be realistic', 'from: never tried', 2], ["Everyone's watching", 'they aren\'t', 0], ['Are you sure?', 'asked ×40', 1]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.5, 0.65, 0.8, 0.95, 1, 0.35, 0, 0, 0, 0, 0, 0, 0];

export const Opinions: React.FC<{audio?: string}> = ({audio}) => {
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
        {/* edge field: jittering interference waveforms at the margins under pressure; calm straight lines once clarity takes over */}
        {(() => { const calm = ai === 2 ? focusOn : 0; const amp = (0.4 + 0.6 * chaos) * (1 - calm); return <g opacity={0.3}>{[50, 92, W - 92, W - 50].map((x0, j) => { const pts = range(97).map((i) => { const y = -20 + i * 20; const n = (Math.sin(i * 1.7 + t * (6 + j) + j) + Math.sin(i * 0.43 - t * 3.1 + j * 2) * 0.6 + (hash(i * 7 + Math.floor(t * 12) + j * 31) - 0.5) * 1.4) * 16 * amp; return `${x0 + n},${y}`; }).join(' '); return <polyline key={`ew${j}`} points={pts} fill="none" stroke={j % 3 ? '#D9E3F2' : C.glow} strokeWidth={1.6} />; })}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 999)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`OPINIONS ${prepN} · CLARITY ${doneN}%`}</text>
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
