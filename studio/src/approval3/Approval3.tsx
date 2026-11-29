import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * THE APPROVAL TRAP v3 — rebuilt around the client's reference ("cheap vs expensive animation"):
 *  - a fixed editorial board: bold caps headline with ONE italic serif accent word, a status pill under it
 *    ("SELF-TRUST: LOW" → "HIGH", like the reference's "LOOKS: CHEAP" → "ALIVE"), and a demo stage below;
 *  - a NEW visual demo every ~1.5 s so something fresh is always arriving;
 *  - motion rules from the reference on every element: ease everything (start fast, finish slow),
 *    anticipate (pull back first), overshoot, then settle; tiny caps labels annotate the action.
 * Guide identity (Confidence Accelerator): deep navy, electric/chart blues, pale-blue cards, numbered badges,
 * glowing circuit nodes; brand stars at the edges. No human figures.
 */
const TLD = TL as any;
export const AP3_SECONDS: number = TLD.duration;
const BRAND: number = TLD.brand ?? TLD.duration;
const W = 1080, H = 1920, CX = 540, SY = 1150; // demo stage centre
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const SERIF = '"BodoniIt", "Prata", Georgia, serif';
// house palette of the Wealth Is Quieter / Autopilot shorts: obsidian, white glow line-art, silver, Electric Blue
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b2: '#1F4FB8', b3: '#397DFF', b4: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', white: '#FFFFFF'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1); // start fast, finish slow
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1); // overshoot then land
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** anticipate → overshoot → settle: pulls back by `pb` first, overshoots, lands at 1 */
const antic = (t: number, a: number, d = 0.55, pb = 0.12) => { const x = clamp((t - a) / d); if (x <= 0) return 0; if (x < 0.25) return -pb * Math.sin((x / 0.25) * Math.PI / 2); return lerp(-pb, 1, back((x - 0.25) / 0.75)); };

type DP = {k: number; d: number}; // local seconds, demo length

const Lbl: React.FC<{x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, t, c = C.line, a = 'middle', o = 1, s = 22}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor={a} letterSpacing={s * 0.18} opacity={o}>{t}</text>
);
const Dot: React.FC<{x: number; y: number; r?: number; fill?: boolean; c?: string; o?: number; glow?: boolean}> = ({x, y, r = 34, fill, c = C.white, o = 1, glow}) => (
  <g opacity={o}>{glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#a3Halo)" />}<circle cx={x} cy={y} r={r} fill={fill ? c : 'none'} stroke={c} strokeWidth={5} /></g>
);
const Card: React.FC<{x: number; y: number; w: number; h: number; dark?: boolean; o?: number; children?: React.ReactNode}> = ({x, y, w, h, dark, o = 1, children}) => (
  <g opacity={o}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill={dark ? C.navy : C.card} stroke={C.line} strokeWidth={3} />{children}</g>
);
const Thumb: React.FC<{x: number; y: number; s?: number; c?: string; down?: boolean}> = ({x, y, s = 1, c = C.white, down}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${down ? 180 : 0})`}><path d="M-14,2 H-6 V18 H-14 Z M-6,4 L2,-12 Q8,-14 7,-6 L5,2 H15 Q19,3 18,8 L15,16 Q14,18 10,18 H-6" fill="none" stroke={c} strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" /></g>
);
const Eye: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = C.white, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-22,0 Q0,-17 22,0 Q0,17 -22,0 Z" fill="none" stroke={c} strokeWidth={3.2} /><circle r={6} fill={c} /></g>
);
const Meter: React.FC<{v: number; label: string; y?: number; c?: string}> = ({v, label, y = SY + 230, c = C.b3}) => (
  <g>
    <rect x={CX - 330} y={y - 26} width={660} height={52} rx={26} fill="#04102E" stroke={C.line} strokeWidth={3} />
    <rect x={CX - 324} y={y - 20} width={648 * clamp(v)} height={40} rx={20} fill={c} />
    <Lbl x={CX} y={y + 80} t={`${label}  ${Math.round(v * 100)}%`} c={C.card} s={24} />
  </g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  // L1
  crowd: ({k}) => (
    <g>
      <Dot x={CX} y={SY} r={50} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 112} t="YOU" />
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, s = antic(k, 0.1 + i * 0.09, 0.45, 0.2); return <g key={i} transform={`translate(${CX + Math.cos(a) * 250} ${SY + Math.sin(a) * 250}) scale(${Math.max(0, s)})`}><circle r={44} fill="#04102E" stroke={C.line} strokeWidth={3} /><Thumb x={0} y={-2} s={1.25} /></g>; })}
    </g>
  ),
  needed: ({k, d}) => { const n = [1, 3, 8, 24, 99][Math.min(4, Math.floor(p(k, 0.1, d - 0.2, (x) => x) * 5))]; return (
    <g>
      <Lbl x={CX} y={SY - 150} t="APPROVALS NEEDED" />
      <text x={CX} y={SY + 60} fontFamily={SANS} fontSize={220} fontWeight={800} fill={C.white} textAnchor="middle" transform={`translate(0 ${-antic(k % 0.4 + 0.0, 0, 0.3, 0.05) * 0})`}>{n}</text>
      <Lbl x={CX} y={SY + 150} t="BEFORE YOU ACT" c={C.grey} />
    </g>); },
  // L2
  checkbox: ({k, d}) => { const ph = Math.floor((k / d) * 4); const on = ph % 2 === 0 && ph < 3; return (
    <g>
      <rect x={CX - 110} y={SY - 110} width={220} height={220} rx={30} fill="#04102E" stroke={C.white} strokeWidth={6} />
      {on ? <path d={`M${CX - 60},${SY} l45,45 l80,-90`} fill="none" stroke={C.glow} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /> : <text x={CX} y={SY + 50} fontFamily={SANS} fontSize={150} fontWeight={800} fill={C.grey} textAnchor="middle">?</text>}
      <Lbl x={CX} y={SY + 190} t={on ? 'DECIDED' : 'UNDECIDED'} c={on ? C.glow : C.grey} />
    </g>); },
  swing: ({k}) => { const x = Math.sin(k * 5.2) * 300 * (0.6 + 0.4 * Math.cos(k * 2)); return (
    <g>
      <line x1={CX - 340} y1={SY} x2={CX + 340} y2={SY} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
      <Lbl x={CX - 340} y={SY - 50} t="NO" c={C.grey} a="start" /><Lbl x={CX + 340} y={SY - 50} t="YES" c={C.grey} a="end" />
      <Dot x={CX + x} y={SY} r={36} fill c={C.white} glow />
      <Lbl x={CX} y={SY + 110} t="NEVER LANDS" />
    </g>); },
  // L3
  square: ({k}) => { const m = p(k, 0.35, 0.95, back); return (
    <g>
      {[-2, -1, 1, 2].map((i) => <rect key={i} x={CX + i * 190 - 60} y={SY - 60} width={120} height={120} rx={10} fill="none" stroke={C.grey} strokeWidth={5} />)}
      <rect x={CX - 60} y={SY - 60} width={120} height={120} rx={lerp(60, 10, clamp(m))} fill={lerp(0, 1, m) > 0.5 ? 'none' : C.b4} stroke={lerp(0, 1, m) > 0.5 ? C.grey : C.white} strokeWidth={5} transform={`rotate(${(1 - clamp(m)) * 0} ${CX} ${SY})`} />
      <Lbl x={CX} y={SY + 140} t={m > 0.5 ? 'BLENDED IN' : 'YOU'} c={m > 0.5 ? C.grey : C.glow} />
    </g>); },
  grey: ({k}) => { const g = p(k, 0.3, 0.9); return (
    <g>
      {range(9).map((i) => { const x = CX + ((i % 3) - 1) * 170, y = SY + (Math.floor(i / 3) - 1) * 150, me = i === 4; return <Dot key={i} x={x} y={y} r={46} fill c={me ? (g > 0.5 ? C.grey : C.b4) : C.grey} glow={me && g < 0.5} />; })}
      <Lbl x={CX} y={SY + 260} t="SAME AS EVERYONE" c={C.grey} o={p(k, 0.7, 1)} />
    </g>); },
  // L4
  chat: ({k}) => (
    <g>
      <g opacity={p(k, 0, 0.3)} transform={`translate(${lerp(80, 0, p(k, 0, 0.45))} 0)`}><rect x={CX - 40} y={SY - 170} width={400} height={96} rx={48} fill={C.b3} /><text x={CX + 160} y={SY - 108} fontFamily={SANS} fontSize={32} fontWeight={800} fill={C.white} textAnchor="middle">Is this okay?</text></g>
      <Lbl x={CX + 330} y={SY - 40} t="SEEN" c={C.grey} a="end" o={p(k, 0.5, 0.7)} />
      <g opacity={p(k, 0.6, 0.8)}><rect x={CX - 360} y={SY + 10} width={190} height={90} rx={45} fill={C.card} />{range(3).map((j) => <circle key={j} cx={CX - 310 + j * 45} cy={SY + 55} r={11} fill={C.navy} opacity={0.3 + 0.7 * Math.abs(Math.sin(k * 6 - j * 0.6))} />)}</g>
      <Lbl x={CX} y={SY + 220} t={`WAITING  ${(k * 7).toFixed(0)} MIN`} />
    </g>
  ),
  ready: ({k}) => { const v = Math.min(0.99, p(k, 0, 0.7) * 0.99); return (
    <g>
      <Meter v={v} label="READY" y={SY - 60} c={C.b3} />
      <rect x={CX - 170} y={SY + 120} width={340} height={100} rx={22} fill={C.dim} opacity={0.6 + 0.2 * Math.sin(k * 6)} />
      <text x={CX} y={SY + 183} fontFamily={SANS} fontSize={36} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={6}>START</text>
      <Lbl x={CX} y={SY + 280} t="WAITING FOR A YES" c={C.grey} />
    </g>); },
  capable: ({k}) => (
    <g>
      {['SKILLS', 'TIME', 'ABILITY'].map((l, i) => { const s = antic(k, 0.05 + i * 0.22, 0.4, 0.15); return <g key={l} opacity={clamp(s * 2)}><rect x={CX - 260} y={SY - 170 + i * 120} width={70} height={70} rx={14} fill="#04102E" stroke={C.line} strokeWidth={4} /><path d={`M${CX - 245},${SY - 135 + i * 120} l14,14 l26,-28`} fill="none" stroke={C.glow} strokeWidth={8} strokeLinecap="round" transform={`scale(1)`} opacity={clamp(s)} /><Lbl x={CX - 160} y={SY - 125 + i * 120} t={l} c={C.white} a="start" s={34} /></g>; })}
      <Lbl x={CX} y={SY + 230} t="YOU ALREADY CAN" c={C.glow} o={p(k, 0.8, 1.0)} />
    </g>
  ),
  // L5
  strings: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.8, (x) => x) * 6); const lift = n * 12; return (
    <g>
      {range(n).map((i) => <line key={i} x1={CX - 250 + i * 100} y1={SY - 300} x2={CX + (i - 2.5) * 14} y2={SY - lift - 50} stroke={C.line} strokeWidth={3} opacity={0.8} />)}
      <line x1={CX - 330} y1={SY - 300} x2={CX + 330} y2={SY - 300} stroke={C.grey} strokeWidth={6} />
      <Dot x={CX} y={SY - lift} r={50} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 140} t={`STRINGS ATTACHED  ${n}`} />
    </g>); },
  opinions: ({k, d}) => { const n = Math.round(lerp(3, 27, p(k, 0, d - 0.2, (x) => x))); return (
    <g>
      {range(Math.min(18, n)).map((i) => <Eye key={i} x={CX - 340 + (i % 6) * 136} y={SY - 150 + Math.floor(i / 6) * 120} s={1.3} c={C.line} o={0.9} />)}
      <Lbl x={CX} y={SY + 260} t={`OPINIONS CHECKED  ${n}`} />
    </g>); },
  // L6
  drain: ({k, d}) => <g><Dot x={CX} y={SY - 90} r={lerp(70, 30, p(k, 0, d))} fill c={C.b4} o={lerp(1, 0.4, p(k, 0, d))} glow /><Meter v={lerp(1, 0.12, p(k, 0.05, d - 0.1, inOut))} label="SELF-TRUST" y={SY + 130} /></g>,
  shrink: ({k}) => (
    <g>
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2; return <g key={i}><line x1={CX + Math.cos(a) * 250} y1={SY + Math.sin(a) * 250} x2={CX + Math.cos(a) * 60} y2={SY + Math.sin(a) * 60} stroke={C.line} strokeWidth={3} opacity={0.6} /><circle cx={CX + Math.cos(a) * 250} cy={SY + Math.sin(a) * 250} r={22} fill={C.line} /></g>; })}
      <Dot x={CX} y={SY} r={lerp(48, 18, p(k, 0, 0.8))} fill c={C.grey} />
      <Lbl x={CX} y={SY + 330} t="CONTROLLED FROM OUTSIDE" c={C.grey} />
    </g>
  ),
  // interrupt
  snap: ({k}) => { const r = p(k, 0, 0.5) * 900; return <g><circle cx={CX} cy={SY} r={r} fill="none" stroke={C.glow} strokeWidth={8 * (1 - p(k, 0, 0.5))} opacity={1 - p(k, 0, 0.5)} /><Dot x={CX} y={SY} r={20} fill c={C.white} glow /></g>; },
  // L7
  audience: ({k, d}) => { const off = Math.floor(p(k, 0.1, d * 0.85, (x) => x) * 12); return (
    <g>
      {range(12).map((i) => <Eye key={i} x={CX - 330 + (i % 4) * 220} y={SY - 200 + Math.floor(i / 4) * 150} s={1.6} c={i < off ? C.dim : C.white} o={i < off ? 0.35 : 1} />)}
      <Lbl x={CX} y={SY + 300} t={`AUDIENCE  ${12 - off}`} />
    </g>); },
  alone: ({k}) => (
    <g>
      <polygon points={`${CX - 50},${SY - 520} ${CX + 50},${SY - 520} ${CX + 260},${SY + 60} ${CX - 260},${SY + 60}`} fill="url(#a3Cone)" opacity={p(k, 0, 0.4)} />
      <Dot x={CX} y={SY} r={lerp(30, 56, p(k, 0, 0.6, back))} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 140} t="JUST YOU" c={C.glow} o={p(k, 0.3, 0.6)} />
    </g>
  ),
  // L8: the reference's principles, applied
  land: ({k}) => { const a = antic(k, 0.15, 0.9, 0.14); return (
    <g>
      <line x1={CX - 340} y1={SY} x2={CX + 340} y2={SY} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
      <line x1={CX + 300} y1={SY - 70} x2={CX + 300} y2={SY + 70} stroke={C.line} strokeWidth={3} strokeDasharray="8 8" />
      <rect x={lerp(CX - 300, CX + 300, a) - 40} y={SY - 40} width={80} height={80} rx={16} fill={C.white} />
      <Lbl x={CX - 300} y={SY - 70} t="← PULL BACK" c={C.grey} a="start" o={p(k, 0.1, 0.3) * (1 - p(k, 0.5, 0.7))} />
      <Lbl x={CX + 300} y={SY - 90} t="DECIDED" c={C.glow} a="end" o={p(k, 0.9, 1.1)} />
      <Lbl x={CX + 300} y={SY + 110} t="LAND" a="middle" o={p(k, 1.0, 1.2)} />
    </g>); },
  stamp: ({k}) => { const s = 1 + (1 - p(k, 0.1, 0.5, back)) * 0.6; return (
    <g>
      <Card x={CX} y={SY - 40} w={560} h={300} />
      <Lbl x={CX - 230} y={SY - 130} t="MY DECISION" c={C.navy} a="start" />
      <g transform={`translate(${CX} ${SY + 20}) scale(${s}) rotate(-8)`} opacity={p(k, 0.1, 0.25)}><rect x={-190} y={-60} width={380} height={120} rx={12} fill="none" stroke={C.b3} strokeWidth={8} /><text x={0} y={22} fontFamily={SANS} fontSize={64} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={8}>FINAL</text></g>
      <Lbl x={CX} y={SY + 200} t="NO VOTE NEEDED" o={p(k, 0.5, 0.8)} />
    </g>); },
  // L9
  values: ({k}) => (
    <g>
      {['HONESTY', 'COURAGE', 'GROWTH'].map((l, i) => { const a = antic(k, 0.05 + i * 0.18, 0.5, 0.15); return <g key={l} transform={`translate(0 ${(1 - a) * -260})`} opacity={clamp(a * 3)}><rect x={CX - 330 + i * 230 - 95} y={SY - 160} width={190} height={300} rx={18} fill={[C.deep, C.b2, C.b3][i]} stroke={C.line} strokeWidth={3} /><g><rect x={CX - 330 + i * 230 - 28} y={SY - 140} width={56} height={56} rx={12} fill={C.card} /><text x={CX - 330 + i * 230} y={SY - 100} fontFamily={SANS} fontSize={32} fontWeight={800} fill={C.navy} textAnchor="middle">{i + 1}</text></g><Lbl x={CX - 330 + i * 230} y={SY + 190} t={l} c={C.card} s={22} /></g>; })}
    </g>
  ),
  wind: ({k}) => { const wob = Math.sin(k * 9) * 10 * (1 - p(k, 0.3, 1.2)); return (
    <g>
      {range(6).map((i) => { const ph = (k * 1.4 + i / 6) % 1; return <line key={i} x1={CX - 460 + ph * 300} y1={SY - 120 + i * 50} x2={CX - 380 + ph * 300} y2={SY - 120 + i * 50} stroke={C.grey} strokeWidth={5} strokeLinecap="round" opacity={Math.sin(ph * Math.PI)} />; })}
      <line x1={CX - 200} y1={SY + 120} x2={CX + 300} y2={SY + 120} stroke={C.white} strokeWidth={6} />
      <line x1={CX + 50} y1={SY + 120} x2={CX + 50 + wob * 0.3} y2={SY + 40} stroke={C.white} strokeWidth={6} />
      <Dot x={CX + 50 + wob} y={SY} r={50} fill c={C.b4} glow />
      <Lbl x={CX - 330} y={SY - 170} t="OPINIONS →" c={C.grey} a="start" />
      <Lbl x={CX + 50} y={SY + 200} t="ANCHORED" c={C.glow} o={p(k, 0.6, 0.9)} />
    </g>); },
  // L10
  stack: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.9, (x) => x) * 7); return (
    <g>
      <line x1={CX - 300} y1={SY + 230} x2={CX + 300} y2={SY + 230} stroke={C.white} strokeWidth={5} />
      {range(n + 1).map((i) => { const a = i === n ? antic(k - (0.05 + (i / 7) * d * 0.9 * 0.9), 0, 0.3, 0.1) : 1; return i < 7 ? <g key={i} transform={`translate(0 ${(1 - clamp(a)) * -200})`}><rect x={CX - 150} y={SY + 160 - i * 76} width={300} height={66} rx={12} fill={C.card} stroke={C.line} strokeWidth={2} /><Lbl x={CX} y={SY + 202 - i * 76} t="ACTION" c={C.navy} s={22} /></g> : null; })}
      <Lbl x={CX + 330} y={SY + 200} t={`× ${n}`} c={C.glow} a="start" s={40} />
    </g>); },
  refill: ({k, d}) => <g><Dot x={CX} y={SY - 90} r={lerp(30, 70, p(k, 0, d, back))} fill c={C.b4} glow /><Meter v={lerp(0.12, 1, p(k, 0.05, d - 0.15, inOut))} label="SELF-TRUST" y={SY + 130} c={C.glow} /></g>,
  // L11
  permission: ({k, d}) => { const x = p(k, d * 0.2, d * 0.45); const fly = p(k, d * 0.62, d * 0.92, inOut); return (
    <g>
      <g transform={`translate(${fly * 900} ${-fly * 80}) rotate(${fly * 20} ${CX} ${SY})`} opacity={1 - fly}>
        <Card x={CX} y={SY - 30} w={560} h={220} dark><text x={CX} y={SY - 10} fontFamily={SANS} fontSize={60} fontWeight={800} fill={C.card} textAnchor="middle" letterSpacing={4}>PERMISSION?</text></Card>
        <line x1={CX - 260} y1={SY - 30} x2={lerp(CX - 260, CX + 260, x)} y2={SY - 30} stroke={C.glow} strokeWidth={10} strokeLinecap="round" />
      </g>
      <Lbl x={CX} y={SY + 200} t="NOT REQUIRED" c={C.glow} o={p(k, d * 0.45, d * 0.6)} />
    </g>); },
  unsquare: ({k}) => { const m = p(k, 0.15, 0.85, back); return (
    <g>
      {[-2, -1, 1, 2].map((i) => <rect key={i} x={CX + i * 190 - 60} y={SY - 60} width={120} height={120} rx={10} fill="none" stroke={C.grey} strokeWidth={5} />)}
      <rect x={CX - 60 - m * 10} y={SY - 60 - m * 10} width={120 + m * 20} height={120 + m * 20} rx={lerp(10, 70, clamp(m))} fill={m > 0.4 ? C.b4 : 'none'} stroke={C.white} strokeWidth={5} />
      {m > 0.4 && <circle cx={CX} cy={SY} r={170} fill="url(#a3Halo)" opacity={m} />}
      <Lbl x={CX} y={SY + 150} t="YOURSELF" c={C.glow} o={p(k, 0.6, 0.9)} />
    </g>); },
  // L12
  compass: ({k}) => { const a = lerp(130, 0, antic(k, 0.1, 1.0, 0.18)); return (
    <g>
      <circle cx={CX} cy={SY} r={230} fill="#030C24" stroke={C.b4} strokeWidth={5} />
      {range(36).map((i) => { const an = (i / 36) * Math.PI * 2; return <line key={i} x1={CX + Math.cos(an) * 220} y1={SY + Math.sin(an) * 220} x2={CX + Math.cos(an) * (i % 9 === 0 ? 190 : 205)} y2={SY + Math.sin(an) * (i % 9 === 0 ? 190 : 205)} stroke={C.line} strokeWidth={3} />; })}
      <text x={CX} y={SY - 140} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.white} textAnchor="middle">N</text>
      <g transform={`rotate(${a} ${CX} ${SY})`}><polygon points={`${CX},${SY - 180} ${CX + 20},${SY} ${CX},${SY + 30} ${CX - 20},${SY}`} fill={C.white} /><polygon points={`${CX},${SY + 160} ${CX + 15},${SY} ${CX - 15},${SY}`} fill={C.b2} /></g>
      <circle cx={CX} cy={SY} r={12} fill={C.navy} stroke={C.white} strokeWidth={3} />
      <Lbl x={CX} y={SY + 310} t="YOUR JUDGEMENT" c={C.glow} o={p(k, 0.9, 1.2)} />
    </g>); },
  steady: ({k}) => (
    <g>
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, s = antic(k, i * 0.08, 0.4, 0.2); const bounce = Math.sin(k * 6 + i) * 8; return <g key={i} transform={`translate(${CX + Math.cos(a) * (300 + bounce)} ${SY + Math.sin(a) * (300 + bounce)}) scale(${Math.max(0, s) * 0.9})`}><circle r={40} fill="#04102E" stroke={C.dim} strokeWidth={3} /><Thumb x={0} y={-2} s={1.1} c={C.grey} down={i % 3 === 0} /></g>; })}
      <circle cx={CX} cy={SY} r={175} fill="none" stroke={C.glow} strokeWidth={6} opacity={0.8} />
      <Dot x={CX} y={SY} r={60} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 450} t="STEADY" c={C.glow} o={p(k, 0.4, 0.8)} />
    </g>
  ),
  // extra visuals (v7)
  likes: ({k, d}) => { const n = Math.round(lerp(0, 4800, p(k, 0, d - 0.1, (x) => x))); return (
    <g>
      {range(14).map((i) => { const age = k - i * 0.07; if (age < 0) return null; const y = SY + 60 - age * 260, x = CX - 200 + hash(i) * 400; return <path key={i} d={`M${x},${y + 14} C${x - 22},${y} ${x - 16},${y - 16} ${x - 5},${y - 14} C${x - 2},${y - 13} ${x},${y - 9} ${x},${y - 7} C${x},${y - 9} ${x + 2},${y - 13} ${x + 5},${y - 14} C${x + 16},${y - 16} ${x + 22},${y} ${x},${y + 14} Z`} fill="none" stroke={C.white} strokeWidth={3} opacity={clamp(1 - age / 1.1)} />; })}
      <text x={CX} y={SY + 150} fontFamily={SANS} fontSize={110} fontWeight={800} fill={C.white} textAnchor="middle">{n.toLocaleString('en-GB')}</text>
      <Lbl x={CX} y={SY + 215} t="LIKES NEEDED TO FEEL OKAY" c={C.grey} />
    </g>); },
  eraser: ({k, d}) => { const full = 'MY CHOICE'; const ph = k / d; const n = ph < 0.5 ? Math.floor(full.length * ph / 0.5) : Math.max(0, full.length - Math.floor(full.length * (ph - 0.5) / 0.35)); return (
    <g>
      <rect x={CX - 330} y={SY - 70} width={660} height={140} rx={20} fill="#0B0E14" stroke={C.line} strokeWidth={3} />
      <text x={CX - 290} y={SY + 25} fontFamily={SANS} fontSize={70} fontWeight={800} fill={C.white}>{full.slice(0, n)}</text>
      <rect x={CX - 290 + n * 44} y={SY - 40} width={6} height={80} fill={C.glow} opacity={Math.floor(k * 4) % 2 ? 1 : 0.2} />
      <Lbl x={CX} y={SY + 130} t={ph < 0.5 ? 'TYPING…' : 'DELETED'} c={ph < 0.5 ? C.line : C.grey} />
    </g>); },
  trim: ({k}) => { const c = p(k, 0.2, 0.7, back); return (
    <g>
      <rect x={CX - 90} y={SY - 140} width={180} height={180} rx={14} fill="none" stroke={C.grey} strokeWidth={5} strokeDasharray="14 10" />
      <path d={`M${CX - 70},${SY - 120} H${CX + 70 + (1 - c) * 60} V${SY + 20 + (1 - c) * 50} H${CX - 70 - (1 - c) * 40} Z`} fill={C.b4} opacity={0.9} />
      {c > 0.1 && range(3).map((i) => <path key={i} d={`M${CX + 120 + i * 40},${SY - 60 + i * 30} l20,-20`} stroke={C.grey} strokeWidth={4} opacity={1 - c} />)}
      <Lbl x={CX} y={SY + 120} t="TRIMMED TO FIT" c={C.grey} o={p(k, 0.5, 0.8)} />
    </g>); },
  tilt: ({k}) => { const a = lerp(0, 16, p(k, 0.1, 0.8, back)); const r = (a * Math.PI) / 180; const L = {x: CX - Math.cos(r) * 300, y: SY - 80 - Math.sin(r) * 300}, R = {x: CX + Math.cos(r) * 300, y: SY - 80 + Math.sin(r) * 300}; return (
    <g>
      <line x1={CX} y1={SY - 80} x2={CX} y2={SY + 60} stroke={C.white} strokeWidth={5} /><polygon points={`${CX - 70},${SY + 60} ${CX + 70},${SY + 60} ${CX},${SY + 10}`} fill="none" stroke={C.white} strokeWidth={4} />
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.white} strokeWidth={6} strokeLinecap="round" />
      <Dot x={L.x} y={L.y - 50} r={36} fill c={C.b4} /><Lbl x={L.x} y={L.y - 110} t="YOU" c={C.glow} />
      {range(5).map((i) => <Eye key={i} x={R.x - 80 + (i % 3) * 80} y={R.y - 40 - Math.floor(i / 3) * 44} s={1} c={C.line} />)}<Lbl x={R.x} y={R.y - 150} t="THEM" c={C.grey} />
    </g>); },
  volume: ({k, d}) => { const v = lerp(1, 0.15, p(k, 0.05, d - 0.1, inOut)); return (
    <g>
      <path d={`M${CX - 250},${SY - 40} h50 l60,-50 v180 l-60,-50 h-50 Z`} fill="none" stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
      {range(8).map((i) => <rect key={i} x={CX - 100 + i * 50} y={SY + 50 - (i + 1) * 22} width={36} height={(i + 1) * 22} rx={6} fill={i / 8 < v ? C.b4 : C.dim} />)}
      <Lbl x={CX} y={SY + 140} t="YOUR OWN VOICE" c={C.grey} />
    </g>); },
  notifs: ({k, d}) => { const off = Math.floor(p(k, 0.1, d * 0.85, (x) => x) * 6); return (
    <g>
      {range(6).map((i) => { const x = CX - 300 + (i % 3) * 300, y = SY - 110 + Math.floor(i / 3) * 170, on = i >= off; return <g key={i} opacity={on ? 1 : 0.3}><path d={`M${x - 30},${y + 22} h60 l-8,-12 v-26 a22,22 0 0 0 -44,0 v26 Z M${x - 8},${y + 28} a8,8 0 0 0 16,0`} fill="none" stroke={on ? C.white : C.grey} strokeWidth={4} strokeLinejoin="round" />{on && <circle cx={x + 26} cy={y - 32} r={14} fill={C.b3} />}</g>; })}
      <Lbl x={CX} y={SY + 160} t="NOTIFICATIONS OFF" c={C.glow} o={p(k, d * 0.6, d * 0.85)} />
    </g>); },
  arrows: ({k}) => { const a = antic(k, 0.15, 0.6, 0.15); return (
    <g>
      {range(6).map((i) => { const ang = [-150, -110, -60, 30, 120, 160][i]; return <g key={i} transform={`translate(${CX + Math.cos((ang * Math.PI) / 180) * 260} ${SY - 40 + Math.sin((ang * Math.PI) / 180) * 160}) rotate(${ang + 90})`} opacity={0.55}><path d="M0,-34 L0,34 M-14,-18 L0,-34 L14,-18" stroke={C.grey} strokeWidth={5} fill="none" strokeLinecap="round" /></g>; })}
      <g transform={`translate(${CX} ${SY - 40}) scale(${0.6 + 0.4 * Math.max(0, a)})`}><path d="M0,90 L0,-90 M-34,-52 L0,-90 L34,-52" stroke={C.glow} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
      <Lbl x={CX} y={SY + 110} t="YOUR DIRECTION" c={C.glow} o={p(k, 0.5, 0.8)} />
    </g>); },
  roots: ({k, d}) => { const g = p(k, 0.05, d - 0.1, inOut); return (
    <g>
      <Dot x={CX} y={SY - 40} r={52} fill c={C.b4} glow />
      <line x1={CX - 300} y1={SY + 40} x2={CX + 300} y2={SY + 40} stroke={C.white} strokeWidth={4} />
      {range(7).map((i) => { const dx = (i - 3) * 60; return <path key={i} d={`M${CX + dx * 0.2},${SY + 40} C${CX + dx * 0.5},${SY + 100} ${CX + dx},${SY + 120} ${CX + dx * 1.4},${SY + 200}`} pathLength={1} strokeDasharray={`${g} 1`} fill="none" stroke={C.glow} strokeWidth={3} />; })}
      <Lbl x={CX} y={SY + 260} t="ROOTED IN WHAT YOU VALUE" c={C.glow} o={p(k, d * 0.5, d * 0.8)} />
    </g>); },
  streak: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.85, (x) => x) * 7); return (
    <g>
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((dd, i) => { const x = CX - 345 + i * 115; const on = i < n; return <g key={i}><rect x={x - 48} y={SY - 60} width={96} height={120} rx={16} fill={on ? C.b3 : '#0B0E14'} stroke={on ? C.b3 : C.line} strokeWidth={3} /><Lbl x={x} y={SY - 20} t={dd} c={on ? C.white : C.grey} s={22} />{on && <path d={`M${x - 18},${SY + 20} l12,12 l24,-26`} fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" />}</g>; })}
      <Lbl x={CX} y={SY + 130} t={`PROOF  ${n}/7`} c={C.glow} />
    </g>); },
  unhook: ({k}) => { const c = p(k, 0.2, 0.5); return (
    <g>
      <line x1={CX - 330} y1={SY - 260} x2={CX + 330} y2={SY - 260} stroke={C.grey} strokeWidth={6} />
      {range(5).map((i) => { const x0 = CX - 240 + i * 120, fall = c * (100 + i * 30); return <g key={i}><line x1={x0} y1={SY - 260} x2={x0} y2={SY - 260 + 60 + fall * 0.2} stroke={C.line} strokeWidth={3} opacity={0.6} /><line x1={lerp(x0, CX, 0.85)} y1={SY - 100 + fall} x2={CX + (i - 2) * 10} y2={SY - 60 + fall} stroke={C.line} strokeWidth={3} opacity={1 - c} /></g>; })}
      <Dot x={CX} y={SY - lerp(60, 0, p(k, 0.4, 0.8, back))} r={50} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 120} t="CUT LOOSE" c={C.glow} o={p(k, 0.5, 0.8)} />
    </g>); },
};

/* where each demo's base sits (local y offset below its centre): placed on the floor line */
const FLOOR: Record<string, number> = {crowd: 300, needed: 80, checkbox: 115, swing: 40, square: 62, grey: 200, chat: 110, ready: 230, capable: 140,
  strings: 60, opinions: 140, drain: 160, shrink: 280, snap: 30, audience: 130, alone: 62, land: 42, stamp: 115, values: 145, wind: 120,
  stack: 232, refill: 160, permission: 85, unsquare: 72, compass: 235, steady: 345,
  likes: 170, eraser: 75, trim: 45, tilt: 62, volume: 52, notifs: 120, arrows: 55, roots: 40, streak: 64, unhook: 52};

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });

export const Approval3: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  // current line + demo
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L = lines[li], dm = demos[di];
  // calm house movement: the camera only travels when the LINE changes (a short, gentle glide to the next
  // stage); demos within a line swap in place. Everything rests on the floor line; a barely-there float.
  const SPACE = 1100, GL = 0.8, FY = 1500, Z = 1.2;
  const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const lineOf = (tt: number) => { let q = 0; while (q < lines.length - 1 && lines[q + 1].s <= tt) q++; return q; };
  const act = (q: number) => (q <= 5 ? 0 : q <= 7 ? 1 : 2);
  const ai = act(li);
  const actStart = lines[lines.findIndex((_, q) => act(q) === ai)].s;
  const gl = ai > 0 ? smooth(clamp((t - actStart + 0.05) / GL)) : 1;
  const camX = lerp((ai - 1) * SPACE, ai * SPACE, gl);
  // headline: two parts; *word* in italic serif
  const hk = antic(t, L.s - 0.08, 0.38, 0.05);
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.replace(/\*/g, '').length)) * 0.66));
  const pillLow = L.pill.includes('LOW');
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <style>{`@font-face{font-family:"BodoniIt";font-style:italic;src:url(${staticFile('fonts-editorial/bodoni-moda-latin-500-italic.woff2')}) format("woff2");}`}</style>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="a3Halo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="a3Neb" cx="50%" cy="45%" r="70%"><stop offset={0} stopColor="#171D29" stopOpacity={0.95} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <linearGradient id="a3Spot" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.1} /><stop offset={1} stopColor="#fff" stopOpacity={0.012} /></linearGradient>
          <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="a3Vig" cx="50%" cy="50%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <linearGradient id="a3Cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.22} /><stop offset={1} stopColor="#fff" stopOpacity={0.02} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#a3Neb)" />
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} />
        {range(3).map((q) => { const T0 = 6 + q * 11, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline (house style: white line, light-blue line, soft glow) */}
        <g opacity={clamp(hk * 2) * (1 - hout)} transform={`translate(0 ${(1 - clamp(hk)) * 24})`}>
          {parts.map((ln, j) => (
            <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={j === 1 ? C.glow : C.white} textAnchor="middle" letterSpacing={1} filter="url(#g2S)">{ln.replace(/\*([^*]+)\*/g, (_m: string, w: string) => w.toUpperCase())}</text>
          ))}
        </g>
        {/* status pill */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-200} y={-30} width={400} height={60} rx={30} fill={pillLow ? '#E9EEF6' : C.b3} />
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillLow ? '#0B0E14' : '#fff'} textAnchor="middle" letterSpacing={4}>{L.pill}</text>
        </g>
        {/* demo */}
        {[di - 1, di].map((j) => {
          if (j < 0 || j >= demos.length) return null;
          const dj = demos[j], Dj = D[dj.id];
          if (!Dj) return null;
          const lj = act(lineOf(dj.s + 0.001));
          const sx = (lj * SPACE - camX) * Z;
          const kj = clamp(t - dj.s, 0, dj.d);
          // within a line: previous demo fades/settles out, new one pops in with a small overshoot
          let o = 1, sc = 1;
          if (j === di - 1) { if (lj === ai) { const x = clamp((t - dm.s) / 0.22); o = 1 - x; sc = 1 - 0.06 * x; } else if (Math.abs(sx) > W * 1.2) return null; }
          if (j === di && lj === act(lineOf(demos[Math.max(0, di - 1)].s + 0.001)) && di > 0) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
          const fo = FLOOR[dj.id] ?? 120;
          const bob = Math.sin(t * 1.4 + j) * 3;
          return (
            <g key={j} opacity={o} transform={`translate(${CX + sx} ${FY - fo * Z * sc + bob}) scale(${Z * sc}) translate(${-CX} ${-SY})`}>
              <polygon points={`${CX - 90},${-SY - 400} ${CX + 90},${-SY - 400} ${CX + 460},${SY + fo} ${CX - 460},${SY + fo}`} fill="url(#a3Spot)" />
              <ellipse cx={CX} cy={SY + fo} rx={300} ry={14} fill="#fff" opacity={0.06} />
              <g filter="url(#g2)"><Dj k={kj} d={dj.d} /></g>
            </g>
          );
        })}
        <rect width={W} height={H} fill="url(#a3Vig)" />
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
