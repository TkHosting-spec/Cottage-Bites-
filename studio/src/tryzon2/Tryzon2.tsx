import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * PAID ONCE vs PAID AGAIN: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Built to match the client's 18 reference videos: pure white line art on black, faint dot grid, vignette, soft spotlight
 * cones, glowing white figures on a ground line, small letter-spaced caps labels, rounded pill tags, a live counter
 * top-right, scene changes every ~2-3 s with smooth slides, and a big letter-spaced closing line.
 * Story: two people, same job; one trades every hour for one coin, the other spends one hour a night building
 * something that pays while they sleep.
 */
const TLD = TL as any;
export const TRYZON2_SECONDS: number = TLD.duration;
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
type DP = {k: number; d: number};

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
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 26, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={3} /><text x={x} y={y + r * 0.36} fontFamily={SANS} fontSize={r} fontWeight={800} fill={WH} textAnchor="middle">$</text></g>
);
const Stack: React.FC<{x: number; n: number; w?: number}> = ({x, n, w = 90}) => (
  <g>{range(n).map((i) => <g key={i}><rect x={x - w / 2} y={GY - 22 - i * 22} width={w} height={22} rx={8} fill={BG} stroke={WH} strokeWidth={2.5} /><line x1={x - w / 2 + 10} y1={GY - 11 - i * 22} x2={x + w / 2 - 10} y2={GY - 11 - i * 22} stroke={G3} strokeWidth={2} /></g>)}</g>
);
const Clock: React.FC<{x: number; y: number; r?: number; t: number; o?: number; glow?: boolean}> = ({x, y, r = 60, t, o = 1, glow}) => (
  <g opacity={o}>
    {glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#halo)" />}
    <circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={4} />
    {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * r * 0.8} y1={y + Math.sin(a) * r * 0.8} x2={x + Math.cos(a) * r * 0.9} y2={y + Math.sin(a) * r * 0.9} stroke={G1} strokeWidth={2} />; })}
    <line x1={x} y1={y} x2={x + Math.cos(t * 2 - 1.57) * r * 0.62} y2={y + Math.sin(t * 2 - 1.57) * r * 0.62} stroke={WH} strokeWidth={4} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.cos(t * 0.3 - 1.57) * r * 0.42} y2={y + Math.sin(t * 0.3 - 1.57) * r * 0.42} stroke={WH} strokeWidth={5} strokeLinecap="round" />
    <circle cx={x} cy={y} r={5} fill={WH} />
  </g>
);
const Receipt: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number; amt?: string}> = ({x, y, s = 1, o = 1, rot = 0, amt = '$89 / MO'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d="M-60,-80 h120 v150 l-15,-10 l-15,10 l-15,-10 l-15,10 l-15,-10 l-15,10 l-15,-10 l-15,10 Z" fill={BG} stroke={WH} strokeWidth={3} />
    {range(3).map((i) => <line key={i} x1={-40} y1={-50 + i * 24} x2={[30, 10, 20][i]} y2={-50 + i * 24} stroke={G2} strokeWidth={4} strokeLinecap="round" />)}
    <text x={0} y={48} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={2}>{amt}</text>
  </g>
);
const Car: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill="none" stroke={WH} strokeWidth={3.5} strokeLinejoin="round">
    <path d="M-150,-30 v-30 q0,-14 16,-18 l52,-10 l40,-34 q8,-6 20,-6 h70 q14,0 24,10 l34,34 l42,8 q12,4 12,18 v28 Z" fill={BG} />
    <circle cx={-90} cy={-26} r={26} fill={BG} /><circle cx={90} cy={-26} r={26} fill={BG} /><path d="M-56,-90 l30,-28 h50 v28 Z M34,-90 v-28 h40 l28,28 Z" />
  </g>
);
const House: React.FC<{x: number; w: number; o?: number; lit?: boolean}> = ({x, w, o = 1, lit}) => (
  <g opacity={o}>
    <path d={`M${x - w / 2},${GY} v${-w * 0.55} l${w / 2},${-w * 0.4} l${w / 2},${w * 0.4} v${w * 0.55} Z`} fill={BG} stroke={WH} strokeWidth={3.5} strokeLinejoin="round" />
    {range(Math.max(1, Math.floor(w / 90))).map((i, _, a) => <rect key={i} x={x - w / 2 + (w / (a.length + 1)) * (i + 1) - 14} y={GY - w * 0.42} width={28} height={28} rx={3} fill={lit ? WH : 'none'} stroke={WH} strokeWidth={2.5} />)}
    <rect x={x - 18} y={GY - 60} width={36} height={60} rx={3} fill="none" stroke={WH} strokeWidth={2.5} />
  </g>
);
const Phone: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-55} y={-100} width={110} height={200} rx={18} fill={BG} stroke={WH} strokeWidth={4} />
    <rect x={-42} y={-80} width={84} height={150} rx={6} fill={WH} opacity={0.12} /><rect x={-16} y={-92} width={32} height={6} rx={3} fill={G2} />
  </g>
);
const Floor: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}><line x1={-200} y1={GY} x2={W + 200} y2={GY} stroke={WH} strokeOpacity={0.55} strokeWidth={2} />{range(30).map((i) => <circle key={i} cx={i * 70} cy={GY + 26} r={1.6} fill={G2} />)}</g>
);
const Spot: React.FC<{x: number; o?: number; w?: number}> = ({x, o = 1, w = 260}) => (
  <polygon points={`${x - 50},-20 ${x + 50},-20 ${x + w},${GY} ${x - w},${GY}`} fill="url(#cone)" opacity={o} />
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
/* thought bubble with a mini scene inside */
const Bubble: React.FC<{x: number; y: number; w?: number; h?: number; o?: number; children?: React.ReactNode}> = ({x, y, w = 260, h = 170, o = 1, children}) => o <= 0 ? null : (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * o})`}>
    <ellipse cx={0} cy={0} rx={w / 2} ry={h / 2} fill={BG} stroke={WH} strokeWidth={3} />
    {[[-w * 0.3, -h * 0.38, 36], [w * 0.1, -h * 0.48, 44], [w * 0.36, -h * 0.25, 32]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={BG} stroke={WH} strokeWidth={3} />)}
    <ellipse cx={0} cy={0} rx={w / 2 - 3} ry={h / 2 - 3} fill={BG} />
    <circle cx={-w * 0.32} cy={h * 0.58} r={10} fill={BG} stroke={WH} strokeWidth={3} /><circle cx={-w * 0.4} cy={h * 0.78} r={6} fill={BG} stroke={WH} strokeWidth={3} />
    {children}
  </g>
);
/* radial glow burst */
const Burst: React.FC<{x: number; y: number; e: number; r?: number}> = ({x, y, e, r = 160}) => e <= 0 || e >= 1 ? null : (
  <g opacity={Math.sin(e * Math.PI)}>
    <circle cx={x} cy={y} r={r * (0.6 + e)} fill="url(#halo)" />
    {range(14).map((i) => { const a = (i / 14) * Math.PI * 2; const r0 = r * (0.4 + e * 0.6), r1 = r0 + 30; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={WH} strokeWidth={3} strokeLinecap="round" />; })}
  </g>
);
/* coins raining from above */
const Rain: React.FC<{x: number; w: number; k: number; n?: number; y0?: number; y1?: number; o?: number}> = ({x, w, k, n = 10, y0 = 60, y1 = GY - 40, o = 1}) => (
  <g opacity={o}>{range(n).map((i) => { const q = (k * (0.6 + hash(i) * 0.5) + hash(i + 5)) % 1; return <Coin key={i} x={x - w / 2 + hash(i + 9) * w} y={lerp(y0, y1, q)} r={12 + hash(i + 2) * 8} o={Math.sin(q * Math.PI)} />; })}</g>
);
/* a tag that pops in */
const Pop: React.FC<{x: number; y: number; text: string; k: number; at: number; dark?: boolean; s?: number}> = ({x, y, text, k, at, dark, s = 20}) => { const e = p(k, at, at + 0.35, back); return e <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${e}) translate(${-x} ${-y})`}><Pill x={x} y={y} text={text} s={s} dark={dark} /></g>; };
/* little icons for bubbles */
const IcoCar: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 0.4}) => <g transform={`translate(${x} ${y - GY * s}) scale(${s})`}><Car x={0} /></g>;
const Bed: React.FC<{x: number; s?: number}> = ({x, s = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} fill="none" stroke={WH} strokeWidth={4} strokeLinejoin="round">
    <path d="M-170,0 v-150 M-170,-60 h340 v60 M-150,-60 v-30 h300 v30" fill={BG} /><rect x={-150} y={-110} width={80} height={36} rx={14} fill={BG} />
  </g>
);

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
/* ------------------------------------------------------------------ tryzon2 atoms */
const Glass: React.FC<{x: number; y: number; s?: number; u?: number; o?: number; rot?: number}> = ({x, y, s = 1, u = 0.5, o = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <path d={`M${-30 + 30 * u},${-50 + 50 * u} L0,0 L${30 - 30 * u},${-50 + 50 * u} Z`} fill={WH} opacity={0.85} />
    <path d={`M${-30 * u},${50 - 50 * u} L${30 * u},${50 - 50 * u} L30,50 L-30,50 Z`} fill={WH} opacity={0.85} />
    <path d="M-34,-56 h68 M-34,56 h68 M-28,-56 L0,0 L-28,56 M28,-56 L0,0 L28,56" fill="none" stroke={WH} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Desk: React.FC<{x: number; w?: number; glow?: number; scr?: React.ReactNode}> = ({x, w = 300, glow = 0.15, scr}) => (
  <g>
    <rect x={x - 40} y={GY - 250} width={150} height={100} rx={8} fill={WH} opacity={glow} stroke={WH} strokeWidth={4} transform={`rotate(-4 ${x + 35} ${GY - 150})`} />
    <path d={`M${x - 50},${GY - 146} h170 l14,10 h-198 Z`} fill={BG} stroke={WH} strokeWidth={3.5} strokeLinejoin="round" />
    {scr}
    <rect x={x - w / 2} y={GY - 136} width={w} height={22} rx={6} fill={BG} stroke={WH} strokeWidth={3.5} />
    <path d={`M${x - w / 2 + 20},${GY - 114} V${GY} M${x + w / 2 - 20},${GY - 114} V${GY}`} stroke={WH} strokeWidth={4} />
  </g>
);
const Mach: React.FC<{x: number; k: number; on?: number; s?: number}> = ({x, k, on = 1, s = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`}>
    {on > 0 && <circle cx={0} cy={-180} r={260} fill="url(#halo)" opacity={on} />}
    <rect x={-140} y={-330} width={280} height={290} rx={24} fill={BG} stroke={on > 0.5 ? WH : G2} strokeWidth={4} />
    <path d="M-110,-40 v40 M110,-40 v40" stroke={on > 0.5 ? WH : G2} strokeWidth={5} />
    <g transform={`translate(-50 -200) rotate(${k * 90 * on})`}><circle r={46} fill="none" stroke={on > 0.5 ? WH : G2} strokeWidth={4} />{range(8).map((i) => <rect key={i} x={-8} y={-62} width={16} height={18} rx={3} fill={on > 0.5 ? WH : G2} transform={`rotate(${i * 45})`} />)}</g>
    {range(3).map((i) => <circle key={i} cx={50} cy={-270 + i * 50} r={12} fill={on > 0.5 && Math.floor(k * 4) % 3 === i ? WH : 'none'} stroke={on > 0.5 ? WH : G2} strokeWidth={3} />)}
    <path d="M140,-120 h70 v-14 M140,-90 h80" fill="none" stroke={on > 0.5 ? WH : G2} strokeWidth={4} strokeLinecap="round" />
  </g>
);
const Moon: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g><path d={`M${x},${y - 56} a56,56 0 1 0 66,66 a44,44 0 1 1 -66,-66 Z`} fill={WH} />
    {range(16).map((i) => <circle key={i} cx={CX - 760 + hash(i) * 1500} cy={GY - 720 + hash(i + 4) * 280} r={1.5 + hash(i + 8) * 2} fill={WH} opacity={0.3 + 0.7 * (0.5 + 0.5 * Math.sin(k * 3 + i))} />)}</g>
);
const Sleeper: React.FC<{x: number; k: number}> = ({x, k}) => (
  <g><Bed x={x} />
    <circle cx={x - 50} cy={GY - 92} r={22} fill={WH} />
    <path d={`M${x - 20},${GY - 70} h150 q20,0 20,-20 v-10 h-170 Z`} fill={WH} />
    {range(3).map((i) => { const q = (k * 0.7 + i / 3) % 1; return <text key={i} x={x - 100 + q * 60} y={GY - 140 - q * 120} fontFamily={SANS} fontSize={20 + q * 20} fontWeight={800} fill={WH} opacity={1 - q}>z</text>; })}
  </g>
);
const Heart: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <path d={`M${x},${y + 12 * s} c${-26 * s},${-16 * s} ${-24 * s},${-36 * s} ${-10 * s},${-38 * s} c${6 * s},0 ${10 * s},${4 * s} ${10 * s},${8 * s} c0,${-4 * s} ${4 * s},${-8 * s} ${10 * s},${-8 * s} c${14 * s},${2 * s} ${16 * s},${22 * s} ${-10 * s},${38 * s} Z`} fill={WH} opacity={o} />
);
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const L = CX - 380, R = CX + 380;
const D: Record<string, React.FC<DP>> = {
  /* paid once per hour: the figure punches an hour card into a time clock; each punch drops one coin onto a stack */
  punch: ({k}) => { const n = Math.floor(k / 0.75), q = (k % 0.75) / 0.75; return (
    <g><Spot x={CX + 100} w={420} />
      <Fig x={CX - 330} y={GY} pose="point" k={k} />
      <path d={`M${CX + 100},${GY - 210} V${GY}`} stroke={WH} strokeWidth={6} />
      <rect x={CX - 20} y={GY - 520} width={240} height={320} rx={22} fill={BG} stroke={WH} strokeWidth={4} />
      <Clock x={CX + 100} y={GY - 420} r={72} t={k * 3} glow />
      <rect x={CX + 50} y={GY - 300} width={100} height={12} rx={6} fill={WH} />
      <g opacity={1 - clamp((q - 0.45) * 6)}><rect x={CX + 70} y={GY - 300 - 90 * (1 - ease(clamp(q * 2.2)))} width={60} height={84} rx={6} fill={BG} stroke={WH} strokeWidth={3} /><Lbl x={CX + 100} y={GY - 300 - 90 * (1 - ease(clamp(q * 2.2))) + 50} s={16} c={WH}>1H</Lbl></g>
      {q > 0.45 && <Coin x={lerp(CX + 240, CX + 470, (q - 0.45) / 0.55)} y={lerp(GY - 300, GY - 40 - 22 * Math.min(12, n), (q - 0.45) / 0.55) - Math.sin(((q - 0.45) / 0.55) * Math.PI) * 140} r={24} />}
      <Stack x={CX + 470} n={Math.min(12, n)} />
      <Pop x={CX + 100} y={GY - 600} text="1 HOUR = 1 PAYMENT" k={k} at={0.4} />
    </g>); },
  /* stop working and the money stops: coins drip from a pipe while the figure walks; it sits and the flow stops dead */
  stop: ({k, d}) => { const st = d * 0.4; const on = k < st; return (
    <g><Spot x={CX + 260} w={360} />
      <path d={`M${CX + 260},-20 V${GY - 520} q0,-40 40,-40`} fill="none" stroke={WH} strokeWidth={10} />
      <rect x={CX + 236} y={GY - 520} width={48} height={30} rx={6} fill={BG} stroke={WH} strokeWidth={3} />
      {range(6).map((i) => { const tq = k - i * 0.25; const q = ((tq % 1.5) + 1.5) % 1.5 / 1.5; const born = k - q * 1.5; return born < st && born > -0.01 && q < 1 ? <Coin key={i} x={CX + 260} y={lerp(GY - 470, GY - 140, q * q)} r={20} /> : null; })}
      <path d={`M${CX + 150},${GY - 160} h220 l-20,160 h-180 Z`} fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
      <Stack x={CX + 260} n={Math.min(5, Math.floor(Math.min(k, st) * 2.5))} w={120} />
      {on ? <Fig x={CX - 320} y={GY} pose="walk" k={k} /> : <Fig x={CX - 320} y={GY} pose="sit" k={k} lit={false} />}
      <g opacity={p(k, st, st + 0.4)} transform={`translate(${CX + 260} ${GY - 505})`}><path d="M-34,-34 L34,34 M34,-34 L-34,34" stroke={WH} strokeWidth={8} strokeLinecap="round" /></g>
      <Pop x={CX - 320} y={GY - 330} text="STOP WORKING" k={k} at={st} dark /><Pop x={CX + 520} y={GY - 380} text="MONEY STOPS" k={k} at={st + 0.4} />
    </g>); },
  /* two people, same job: two desks, one wall clock racing 9 to 5, the weekdays tick by, both slump on Friday */
  twins: ({k, d}) => { const u = p(k, 0.1, d * 0.9, lin); const days = ['MON', 'TUE', 'WED', 'THU', 'FRI']; const di = Math.min(4, Math.floor(u * 5)); const fri = di === 4; return (
    <g><Spot x={L} w={340} /><Spot x={R} w={340} />
      <Clock x={CX} y={GY - 520} r={80} t={k * 9} glow />
      <g>{days.map((dd, i) => <Lbl key={dd} x={CX - 220 + i * 110} y={GY - 380} s={22} c={i === di ? WH : G2}>{dd}</Lbl>)}<rect x={CX - 250 + di * 110} y={GY - 365} width={60} height={4} rx={2} fill={WH} /></g>
      {[L, R].map((x, j) => <g key={j}><Fig x={x - 10} y={GY - 40} s={0.9} pose={fri ? 'tired' : 'sit'} k={k} /><Desk x={x} glow={0.12 + 0.08 * Math.sin(k * 5 + j)} /></g>)}
      <Pop x={CX + 230} y={GY - 560} text="9 TO 5" k={k} at={0.3} dark />
      <Pop x={CX} y={GY - 260} text="TIRED FRIDAY" k={k} at={d * 0.8} />
    </g>); },
  /* one hour for one coin: hourglasses ride a belt into an exchange box, one coin comes out the other side */
  trade: ({k}) => (
    <g><Spot x={CX} w={380} /><Fig x={CX - 620} y={GY} pose="point" k={k} />
      <rect x={CX - 560} y={GY - 50} width={1220} height={20} rx={10} fill="none" stroke={WH} strokeWidth={3} />
      {range(16).map((i) => <circle key={i} cx={CX - 550 + ((i * 80 + k * 160) % 1200)} cy={GY - 40} r={4} fill={G2} />)}
      {range(4).map((i) => { const q = (k * 0.42 + i / 4) % 1; const x = CX - 520 + q * 1140; return x < CX - 110 ? <Glass key={i} x={x} y={GY - 116} s={0.9} u={0.3} /> : x > CX + 110 ? <Coin key={i} x={x} y={GY - 100} r={36} /> : null; })}
      <rect x={CX - 130} y={GY - 330} width={260} height={290} rx={24} fill={BG} stroke={WH} strokeWidth={4} />
      <text x={CX} y={GY - 160} fontFamily={SANS} fontSize={70} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">→</text>
      <Lbl x={CX} y={GY - 260} s={22} c={WH}>EXCHANGE</Lbl>
      <Pop x={CX} y={GY - 430} text="1 HOUR → 1 COIN" k={k} at={0.3} />
    </g>),
  /* miss a day, lose the coin: a week of days each with a coin; Wednesday is crossed out and its coin crumbles */
  missday: ({k, d}) => { const days = ['MON', 'TUE', 'WED', 'THU', 'FRI']; const x0 = d * 0.45; return (
    <g><Spot x={CX} w={620} />
      {days.map((dd, i) => { const x = CX - 520 + i * 260; const e = p(k, 0.05 + i * 0.12, 0.4 + i * 0.12, back); const miss = i === 2; const c = miss ? p(k, x0, x0 + 0.5, inOut) : 0; return <g key={dd}>
        <g transform={`translate(${x} ${GY - 420}) scale(${e})`}><rect x={-100} y={-110} width={200} height={220} rx={16} fill={BG} stroke={WH} strokeWidth={4} /><rect x={-100} y={-110} width={200} height={50} rx={16} fill={WH} /><text x={0} y={-74} fontFamily={SANS} fontSize={26} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={6}>{dd}</text>
          {miss && <path d={`M-60,-30 L${-60 + 120 * c},${-30 + 120 * c} M60,-30 L${60 - 120 * c},${-30 + 120 * c}`} stroke={WH} strokeWidth={10} strokeLinecap="round" />}</g>
        {!miss || c < 0.6 ? <Coin x={x} y={GY - 160 + (miss ? c * 60 : 0)} r={44} o={e * (miss ? 1 - c : 1)} /> : null}
        {miss && range(10).map((j) => { const q = clamp((k - x0 - 0.3) / 1.0); return q > 0 && q < 1 ? <circle key={j} cx={x + (hash(j) - 0.5) * 160 * q} cy={GY - 150 + hash(j + 4) * 140 * q} r={4} fill={WH} opacity={1 - q} /> : null; })}
      </g>; })}
      <Pop x={CX} y={GY - 256} text="MISS A DAY" k={k} at={x0} s={18} dark /><Pop x={CX + 520} y={GY - 260} text="LOSE THE COIN" k={k} at={x0 + 0.5} />
    </g>); },
  /* a week has a ceiling: hour blocks pile up in a glass box until they hit the 168-hour lid; the figure pushes and it won't move */
  ceiling: ({k, d}) => { const n = Math.min(12, Math.floor(p(k, 0.05, d * 0.55, lin) * 12)); const hit = p(k, d * 0.55, d * 0.75, back); return (
    <g><Spot x={CX} w={460} />
      <rect x={CX - 260} y={GY - 560} width={520} height={560} rx={10} fill="none" stroke={G2} strokeWidth={3} />
      <rect x={CX - 300} y={GY - 586} width={600} height={26} rx={6} fill={WH} filter="url(#glow)" />
      <Lbl x={CX - 470} y={GY - 565} s={22} c={WH}>168 HOURS</Lbl>
      {range(n).map((i) => <g key={i}>{range(4).map((j) => <rect key={j} x={CX - 240 + j * 120} y={GY - 40 - i * 40} width={110} height={34} rx={6} fill={i === n - 1 ? WH : BG} stroke={WH} strokeWidth={2.5} opacity={i === n - 1 ? 0.9 : 1} />)}</g>)}
      <Fig x={CX} y={GY - 40 * n - 6 + hit * 0} s={0.55} pose={hit > 0.1 ? 'cheer' : 'stand'} k={k} />
      <Burst x={CX} y={GY - 586} e={p(k, d * 0.58, d * 0.95, lin)} r={120} />
      <Fig x={CX - 620} y={GY} pose="think" k={k} lit={false} />
      <Pop x={CX - 620} y={GY - 300} text="ONLY SO MANY" k={k} at={d * 0.6} dark />
    </g>); },
  /* one hour every evening: moonlit window, desk lamp, the figure builds a machine brick by brick while the hour ring fills */
  evening: ({k, d}) => { const u = p(k, 0.1, d * 0.9, lin); const nb = Math.floor(u * 15); return (
    <g><Moon x={CX - 560} y={GY - 600} k={k} />
      <rect x={CX - 720} y={GY - 720} width={330} height={260} rx={10} fill="none" stroke={G2} strokeWidth={3} /><path d={`M${CX - 555},${GY - 720} v260 M${CX - 720},${GY - 590} h330`} stroke={G2} strokeWidth={3} />
      <polygon points={`${CX - 180},${GY - 300} ${CX - 140},${GY - 300} ${CX - 20},${GY - 136} ${CX - 330},${GY - 136}`} fill="url(#cone)" opacity={2} />
      <path d={`M${CX - 160},${GY - 136} v-150 l40,-20`} fill="none" stroke={WH} strokeWidth={4} /><path d={`M${CX - 140},${GY - 330} l50,30 l-30,30 Z`} fill={WH} />
      <Fig x={CX - 330} y={GY - 40} s={0.9} pose="sit" k={k} /><Desk x={CX - 300} glow={0.25} />
      <Spot x={CX + 420} w={340} />
      {range(15).map((i) => { const row = Math.floor(i / 3), col = i % 3; const e = p(k, 0.1 + i * (d * 0.85 / 15), 0.1 + i * (d * 0.85 / 15) + 0.3, back); return i <= nb ? <rect key={i} x={CX + 290 + col * 90} y={GY - 56 - row * 56 - (1 - e) * 120} width={84} height={50} rx={6} fill={i === nb ? WH : BG} stroke={WH} strokeWidth={3} opacity={e} /> : null; })}
      <g transform={`translate(${CX + 420} ${GY - 520})`}><circle r={64} fill="none" stroke={G3} strokeWidth={10} /><circle r={64} fill="none" stroke={WH} strokeWidth={10} strokeDasharray={`${402 * u} 402`} transform="rotate(-90)" strokeLinecap="round" /><text y={12} fontFamily={SANS} fontSize={34} fontWeight={800} fill={WH} textAnchor="middle">1H</text></g>
      <Pop x={CX + 420} y={GY - 650} text="EVERY EVENING" k={k} at={0.4} />
    </g>); },
  /* a skill people pay for: a big screen with a skill bar levelling up, stars burst at each level */
  skill: ({k, d}) => { const u = p(k, 0.1, d * 0.85, inOut); const lv = 1 + Math.floor(u * 4.99); return (
    <g><Spot x={CX} w={480} />
      <rect x={CX - 320} y={GY - 600} width={640} height={400} rx={24} fill={BG} stroke={WH} strokeWidth={5} /><path d={`M${CX - 380},${GY - 200} h760 l-40,40 h-680 Z`} fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${CX - 250},${GY - 520} h120 M${CX - 250},${GY - 480} h200 M${CX - 250},${GY - 440} h90`} stroke={G2} strokeWidth={10} strokeLinecap="round" />
      <text x={CX + 200} y={GY - 450} fontFamily={SANS} fontSize={64} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">{`LV ${lv}`}</text>
      <rect x={CX - 250} y={GY - 330} width={500} height={30} rx={15} fill="none" stroke={WH} strokeWidth={3} /><rect x={CX - 246} y={GY - 326} width={492 * ((u * 5) % 1 || (u >= 1 ? 1 : 0))} height={22} rx={11} fill={WH} />
      {range(5).map((i) => <path key={i} d={`M${CX - 160 + i * 80},${GY - 410} m0,-16 l5,11 l12,2 l-9,8 l2,12 l-10,-6 l-10,6 l2,-12 l-9,-8 l12,-2 Z`} fill={i < lv ? WH : 'none'} stroke={WH} strokeWidth={2} />)}
      <Fig x={CX - 620} y={GY} pose="point" k={k} />
      <Coin x={CX + 520} y={GY - 300 - Math.sin(k * 3) * 20} r={40} o={p(k, d * 0.5, d * 0.7)} />
      <Pop x={CX} y={GY - 90} text="A SKILL PEOPLE PAY FOR" k={k} at={0.3} />
    </g>); },
  /* a small shop: a little storefront sends parcels out of the door; coins fly back in */
  shop: ({k}) => (
    <g><Spot x={CX - 120} w={420} />
      <rect x={CX - 340} y={GY - 360} width={440} height={360} rx={6} fill={BG} stroke={WH} strokeWidth={4} />
      {range(6).map((i) => <path key={i} d={`M${CX - 360 + i * 80},${GY - 430} h80 v60 a40,24 0 0 1 -80,0 Z`} fill={i % 2 ? BG : WH} stroke={WH} strokeWidth={3} />)}
      <rect x={CX - 300} y={GY - 300} width={200} height={140} rx={6} fill={WH} opacity={0.15} stroke={WH} strokeWidth={3} />
      <rect x={CX - 50} y={GY - 230} width={110} height={230} rx={6} fill="none" stroke={WH} strokeWidth={4} />
      <Pill x={CX - 120} y={GY - 480} text="SHOP" s={22} />
      {range(4).map((i) => { const q = (k * 0.55 + i / 4) % 1; const x = CX + 60 + q * 600; return <g key={i} opacity={Math.sin(q * Math.PI)}><rect x={x - 32} y={GY - 120 - Math.sin(q * Math.PI) * 120} width={64} height={54} rx={6} fill={BG} stroke={WH} strokeWidth={3} /><path d={`M${x - 32},${GY - 100 - Math.sin(q * Math.PI) * 120} h64 M${x},${GY - 120 - Math.sin(q * Math.PI) * 120} v54`} stroke={WH} strokeWidth={2} /></g>; })}
      {range(4).map((i) => { const q = (k * 0.55 + i / 4 + 0.5) % 1; return <Coin key={i} x={CX + 660 - q * 600} y={GY - 360 - Math.sin(q * Math.PI) * 100} r={22} o={Math.sin(q * Math.PI)} />; })}
      <Pop x={CX + 400} y={GY - 560} text="A SMALL SHOP" k={k} at={0.3} />
    </g>),
  /* a video that keeps getting watched: a play screen, the view counter climbs, hearts float up */
  video: ({k, d}) => { const v = 12408 * Math.pow(p(k, 0.2, d, lin), 2); return (
    <g><Spot x={CX} w={480} />
      <rect x={CX - 340} y={GY - 600} width={680} height={400} rx={30} fill={BG} stroke={WH} strokeWidth={5} />
      <circle cx={CX} cy={GY - 400} r={90} fill="url(#halo)" /><path d={`M${CX - 34},${GY - 450} L${CX + 50},${GY - 400} L${CX - 34},${GY - 350} Z`} fill={WH} />
      <rect x={CX - 300} y={GY - 236} width={600} height={6} rx={3} fill={G3} /><rect x={CX - 300} y={GY - 236} width={600 * ((k * 0.25) % 1)} height={6} rx={3} fill={WH} />
      <text x={CX} y={GY - 110} fontFamily={SANS} fontSize={60} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)">{fmt(v)}</text>
      <Lbl x={CX} y={GY - 60} s={20}>VIEWS</Lbl>
      {range(8).map((i) => { const q = (k * 0.6 + hash(i)) % 1; return <Heart key={i} x={CX + 400 + hash(i + 3) * 150} y={GY - 200 - q * 360} s={1 + hash(i) * 0.6} o={Math.sin(q * Math.PI)} />; })}
      <Pop x={CX - 560} y={GY - 420} text="KEEPS GETTING WATCHED" k={k} at={0.3} dark />
    </g>); },
  /* for months nothing happens: calendar pages flip by, the machine sits silent with a cobweb, the phone reads 0 */
  waiting: ({k, d}) => { const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN']; const u = p(k, 0.1, d * 0.9, lin); const mi = Math.min(5, Math.floor(u * 6)); const fq = (u * 6) % 1; return (
    <g><Spot x={CX - 480} w={300} o={0.6} />
      <g transform={`translate(${CX - 480} ${GY - 430})`}><rect x={-120} y={-140} width={240} height={280} rx={14} fill={BG} stroke={WH} strokeWidth={4} /><rect x={-120} y={-140} width={240} height={60} rx={14} fill={WH} />
        <text x={0} y={40} fontFamily={SANS} fontSize={80} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={6}>{months[mi]}</text>
        <g transform={`scale(1 ${1 - fq})`} opacity={fq > 0.05 && mi < 5 ? 1 - fq : 0}><rect x={-120} y={-80} width={240} height={220} rx={10} fill={BG} stroke={G2} strokeWidth={3} /></g></g>
      <Mach x={CX + 80} k={k} on={0} />
      <path d={`M${CX - 60},${GY - 330} q40,10 60,50 M${CX - 60},${GY - 330} q30,30 30,70 M${CX - 60},${GY - 330} q10,40 -0,80 M${CX - 30},${GY - 320} q-20,30 -30,40 M${CX - 10},${GY - 300} q-30,20 -50,24`} fill="none" stroke={G2} strokeWidth={1.5} />
      <Phone x={CX + 560} y={GY - 300} s={1.3} />
      <text x={CX + 560} y={GY - 290} fontFamily={SANS} fontSize={60} fontWeight={800} fill={WH} textAnchor="middle">0</text>
      <Lbl x={CX + 560} y={GY - 240} s={16}>SALES</Lbl>
      <Fig x={CX + 560} y={GY} s={0.7} pose="tired" k={k} lit={false} />
      <Pop x={CX - 480} y={GY - 640} text="NOTHING YET" k={k} at={0.5} dark />
    </g>); },
  /* then a coin arrives while they sleep: night, the sleeper, the machine wakes and drops a coin, then another */
  sleepcoin: ({k, d}) => { const c1 = d * 0.25, c2 = d * 0.6; const on = p(k, c1 - 0.6, c1); const nc = (k > c1 + 0.6 ? 1 : 0) + (k > c2 + 0.6 ? 1 : 0); return (
    <g><Moon x={CX - 520} y={GY - 600} k={k} />
      <Sleeper x={CX - 420} k={k} />
      <Mach x={CX + 200} k={k} on={on} />
      {[c1, c2].map((c, i) => { const q = clamp((k - c) / 0.6); return q > 0 && q < 1 ? <Coin key={i} x={lerp(CX + 420, CX + 560, q)} y={lerp(GY - 110, GY - 40 - 44 * i, q) - Math.sin(q * Math.PI) * 120} r={30} /> : null; })}
      {range(nc).map((i) => <Coin key={i} x={CX + 560} y={GY - 32 - i * 44} r={30} />)}
      <Burst x={CX + 560} y={GY - 60} e={p(k, c1 + 0.5, c1 + 1.3, lin)} r={110} /><Burst x={CX + 560} y={GY - 100} e={p(k, c2 + 0.5, c2 + 1.3, lin)} r={110} />
      <Pop x={CX + 560} y={GY - 260} text="+$1" k={k} at={c1 + 0.6} /><Pop x={CX + 700} y={GY - 360} text="+$1" k={k} at={c2 + 0.6} />
      <Pop x={CX - 420} y={GY - 360} text="WHILE THEY SLEEP" k={k} at={0.4} dark />
    </g>); },
  /* once vs again and again: left, one hour gives one coin and stops; right, one hour keeps paying, coins multiply row by row */
  split: ({k, d}) => { const u = p(k, 0.2, d * 0.9, lin); return (
    <g><line x1={CX} y1={GY - 640} x2={CX} y2={GY} stroke={G3} strokeWidth={2} strokeDasharray="6 10" />
      <Spot x={L} w={300} o={0.6} /><Spot x={R} w={420} />
      <Glass x={L - 160} y={GY - 300} s={1.2} u={1} /><text x={L - 40} y={GY - 280} fontFamily={SANS} fontSize={60} fontWeight={800} fill={G1} textAnchor="middle">→</text><Coin x={L + 90} y={GY - 300} r={46} o={p(k, 0.3, 0.8)} />
      <Fig x={L} y={GY} s={0.8} pose="stand" k={k} lit={false} />
      <Glass x={R - 240} y={GY - 300} s={1.2} u={(k * 0.5) % 1} />
      {range(4).map((row) => { const n = Math.pow(2, row); const e = p(u, row * 0.22, row * 0.22 + 0.2, back); return range(n).map((i) => <Coin key={`${row}-${i}`} x={R + 40 + row * 120} y={GY - 300 + (i - (n - 1) / 2) * Math.min(70, 520 / n)} r={Math.max(16, 34 - row * 5)} o={clamp(e)} />); })}
      <Fig x={R + 40} y={GY} s={0.8} pose={u > 0.7 ? 'cheer' : 'stand'} k={k} />
      <Pop x={L} y={GY - 560} text="PAID ONCE" k={k} at={0.3} dark /><Pop x={R} y={GY - 540} text="AGAIN AND AGAIN" k={k} at={d * 0.4} />
    </g>); },
  /* your job pays your bills: a paycheque slides in and gets split into rent, food and bills until nothing is left */
  bills: ({k, d}) => { const u = p(k, d * 0.25, d * 0.85, inOut); const amt = Math.round(2400 * (1 - u)); return (
    <g><Spot x={CX - 380} w={340} />
      <Desk x={CX - 400} glow={0.2} /><Fig x={CX - 430} y={GY - 40} s={0.9} pose="sit" k={k} lit />
      <g transform={`translate(${CX - 30} ${GY - 480})`}><rect x={-170} y={-70} width={340} height={140} rx={12} fill={BG} stroke={WH} strokeWidth={4} /><Lbl x={0} y={-24} s={18}>PAYCHEQUE</Lbl><text x={0} y={42} fontFamily={SANS} fontSize={56} fontWeight={800} fill={WH} textAnchor="middle">{`$${fmt(amt)}`}</text></g>
      {['RENT', 'FOOD', 'BILLS'].map((b, i) => { const x = CX + 280 + i * 190; const e = p(k, 0.2 + i * 0.15, 0.6 + i * 0.15, back); return <g key={b}><Receipt x={x} y={GY - 200} s={e} amt={b} />
        {range(3).map((j) => { const q = clamp((u - (i * 3 + j) / 9) * 9); return q > 0 && q < 1 ? <Coin key={j} x={lerp(CX + 100, x, q)} y={lerp(GY - 480, GY - 240, q) - Math.sin(q * Math.PI) * 100} r={18} /> : null; })}</g>; })}
      <Pop x={CX + 470} y={GY - 600} text="JOB → BILLS" k={k} at={0.4} dark />
    </g>); },
  /* what you build buys your freedom: the machine glows, the bars of a cage lift, the figure walks out into the light */
  freedom: ({k, d}) => { const lift = p(k, d * 0.3, d * 0.75, inOut); const out = p(k, d * 0.6, d, inOut); return (
    <g><Spot x={CX + 120} w={460} o={lift} />
      <Mach x={CX - 560} k={k} s={0.8} />
      {range(4).map((i) => { const q = (k * 0.8 + i / 4) % 1; return <Coin key={i} x={lerp(CX - 380, CX - 220, q)} y={GY - 120 - Math.sin(q * Math.PI) * 120} r={18} o={Math.sin(q * Math.PI)} />; })}
      <Fig x={lerp(CX - 60, CX + 260, out)} y={GY} pose={out > 0.9 ? 'cheer' : out > 0.02 ? 'walk' : 'stand'} k={k} />
      <g transform={`translate(0 ${-lift * 520})`} opacity={1 - clamp(lift * 1.4)}><rect x={CX - 200} y={GY - 420} width={280} height={18} rx={6} fill={WH} />{range(6).map((i) => <rect key={i} x={CX - 190 + i * 50} y={GY - 410} width={10} height={410} rx={5} fill={WH} />)}</g>
      <Pop x={CX + 300} y={GY - 600} text="BUILD → FREEDOM" k={k} at={d * 0.5} />
    </g>); },
  /* the ending: keep the job desk on the left, carry one glowing hour to the machine; it pays while the moon rises */
  final: ({k}) => { const q = clamp(k / 1.8); return (
    <g><Moon x={CX + 100} y={GY - 640} k={k} />
      <Desk x={CX - 560} glow={0.2} /><Fig x={CX - 590} y={GY - 40} s={0.9} pose="sit" k={k} lit={false} />
      <Clock x={lerp(CX - 420, CX + 300, ease(q))} y={GY - 300 - Math.sin(q * Math.PI) * 160} r={42} t={k * 3} glow o={1 - clamp((q - 0.9) * 10)} />
      <Mach x={CX + 400} k={k} on={p(k, 1.6, 2.2)} />
      <Rain x={CX + 520} w={500} k={k} n={9} y0={GY - 400} y1={GY - 40} o={p(k, 2.0, 2.8)} />
      <Stack x={CX + 720} n={Math.min(9, Math.floor(clamp(k - 2) * 2))} />
    </g>); },
};

/* ------------------------------------------------------------------ main */
const ALT = 'ONE HOUR A DAY|THAT PAYS YOU WHILE YOU SLEEP';
const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon2: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  const SPLIT: number = TLD.split ?? 1e9;
  const BRAND: number = TLD.brand ?? TLD.duration;
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L0 = lines[li];
  const nums = (q: number) => { const n = (lines[Math.max(0, q)].pill.match(/\d+/g) || ['0', '0']).map((v) => parseInt(v, 10)); return [n[0], n[n.length - 1]]; };
  const pk = p(t, L0.s, L0.s + 0.8, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
  const sold = Math.round(lerp(n0[0], n1[0], pk)), free = Math.round(lerp(n0[1], n1[1], pk));
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const endTxt = p(t, SPLIT, SPLIT + 0.8);
  // camera: slow continuous drift + a gentle push; scenes slide in from the right (one transition style)
  const camX = Math.sin(t * 0.21) * 26, camS = 1.0 + 0.015 * Math.sin(t * 0.13);

  const scene = (j: number) => {
    if (j < 0 || j >= demos.length) return null;
    const dj = demos[j], Dj = D[dj.id];
    if (!Dj) return null;
    const kj = clamp(t - dj.s, 0, dj.d + 0.5);
    let x = 0, o = 1;
    if (j === di && di > 0) { const e = p(t, dj.s, dj.s + 0.55, inOut); x = (1 - e) * 420; o = clamp(e * 1.6); }
    if (j === di - 1) { const e = p(t, demos[di].s, demos[di].s + 0.55, inOut); x = -e * 420; o = 1 - clamp(e * 1.6); if (o <= 0) return null; }
    const push = 1.04 + 0.06 * clamp(kj / Math.max(1, dj.d));
    return <g key={j} opacity={o * (1 - endTxt * 0.55)} transform={`translate(${x} 0) translate(${CX} ${GY}) scale(${push}) translate(${-CX} ${-GY})`}><g filter="url(#glow)"><Dj k={kj} d={dj.d} /></g></g>;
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
        {/* live counter, top right */}
        <g opacity={(1 - brand) * (1 - endTxt) * p(t, 0.3, 1.0) * (li === lines.length - 1 ? 1 - p(t, L0.s, L0.s + 0.5) : 1)}>
          <text x={1560} y={110} fontFamily={SANS} fontSize={20} fontWeight={700} fill={G1} letterSpacing={7}>PAID WHILE ASLEEP</text>
          <text x={1560} y={190} fontFamily={SANS} fontSize={72} fontWeight={800} fill={WH} filter="url(#glow)">{`$${free}`}</text>
          <text x={1560} y={232} fontFamily={SANS} fontSize={18} fontWeight={700} fill={G2} letterSpacing={5}>{`HOURS SOLD  ${sold}`}</text>
          <rect x={1560} y={250} width={260} height={4} rx={2} fill={G3} /><rect x={1560} y={250} width={260 * clamp(free / 24)} height={4} rx={2} fill={WH} />
        </g>
        {/* closing line: big letter-spaced caps */}
        <g opacity={endTxt * (1 - brand)}>
          {parts.map((ln, j) => <text key={j} x={CX} y={H / 2 - 30 + j * 90} fontFamily={SANS} fontSize={66} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={14} filter="url(#glow)">{ln}</text>)}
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
