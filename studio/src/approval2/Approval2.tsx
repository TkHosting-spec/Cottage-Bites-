import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * THE APPROVAL TRAP (v2, faster) — Confidence Accelerator.
 * Visual identity from the guide: its glowing blue neural-circuit artwork (deep navy field, electric-blue traces,
 * white-hot nodes), deep-navy #091C53 / slate #495D89 type colours, pale-blue cards #CEE6FD with #84C1FA borders,
 * rounded numbered badges on hairlines, and its chart blues #03274A → #064B8C → #086FCF. Clean geometric sans.
 * House rules: one continuous camera (no cuts, no pinch), glow line-art, stars at the edges, no human figures.
 * The "self" is an instrument — a compass core — that external approval signals keep turning.
 * Silent by request (client adds voiceover and audio).
 */
import WARP from './warp.json';
/* time warp: the animation is authored on a 36 s clock; warp.json maps the real voiceover timing onto it
   (knots of [real seconds, authored seconds]) so the visuals follow the voice's natural pace. */
export const AP2_SECONDS: number = (WARP as any).duration ?? 36;
const KNOTS: number[][] = (WARP as any).knots ?? [[0, 0], [36, 36]];
const toAuth = (tr: number) => { let i = 0; while (i < KNOTS.length - 2 && KNOTS[i + 1][0] <= tr) i++; const [r0, a0] = KNOTS[i], [r1, a1] = KNOTS[i + 1]; return a0 + (a1 - a0) * Math.min(1, Math.max(0, (tr - r0) / (r1 - r0))); };
const W = 1080, H = 1920, CX = 540, CY = 1080;
const FONT = '"Plus Jakarta Sans", "Outfit", Helvetica, Arial, sans-serif';
const C = {bg: '#020817', navy: '#091C53', deep: '#03274A', b2: '#064B8C', b3: '#086FCF', b4: '#3D92E0', glow: '#8CC4FF', card: '#CEE6FD', line: '#84C1FA', slate: '#495D89', white: '#FFFFFF', dim: '#2A3F6E'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const snap = Easing.bezier(0.3, 1.45, 0.5, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => Math.min(p(t, a, a + fi), 1 - p(t, b - fo, b, inOut));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/* --------------------------------------------------------------- beats (seconds) */
const B = {hook: 0, decide: 3.0, fit: 5.4, wait: 7.8, more: 10.2, less: 12.8, cut: 15.4, quiet: 16.3, own: 19.2, values: 21.8, act: 24.4, final: 27.4, trust: 30.8, end: 36};
const LINES: [number, number, string, string?][] = [
  [0.25, 2.95, 'WHY DO YOU NEED', 'EVERYONE TO APPROVE?'],
  [3.1, 5.35, 'YOU QUESTION', 'YOUR DECISIONS.'],
  [5.5, 7.75, 'YOU CHANGE YOURSELF', 'TO FIT IN.'],
  [7.9, 10.15, 'YOU WAIT FOR', 'REASSURANCE.'],
  [10.3, 12.75, 'THE MORE YOU', 'SEEK APPROVAL…'],
  [12.9, 15.3, 'THE LESS YOU', 'TRUST YOURSELF.'],
  [16.6, 19.1, 'NOT EVERY DECISION', 'NEEDS AN AUDIENCE.'],
  [19.3, 21.7, 'MAKE YOUR OWN', 'DECISIONS.'],
  [21.9, 24.3, 'STAND BY', 'YOUR VALUES.'],
  [24.5, 27.3, 'LET YOUR ACTIONS', 'BUILD SELF-TRUST.'],
  [27.6, 30.7, 'STOP SEEKING PERMISSION', 'TO BE YOURSELF.'],
  [31.0, 35.2, 'START TRUSTING', 'YOUR OWN JUDGEMENT.'],
];

/* camera keyframes: [t, x, y, zoom, rotDeg] — one continuous move, eased with smootherstep */
const CAM: [number, number, number, number, number][] = [
  [0, CX, CY, 1.51, -2], [3.0, CX, CY, 1.28, 0], [5.4, CX - 60, CY + 40, 1.434, 1.5], [7.8, CX + 50, CY - 20, 1.344, -1],
  [10.2, CX, CY, 1.229, 0], [12.8, CX, CY + 20, 1.485, 0], [15.4, CX, CY, 1.587, 0], [16.3, CX, CY, 1.382, 0],
  [19.2, CX, CY - 40, 1.28, 0], [21.8, CX, CY + 120, 1.152, 0], [24.4, CX, CY + 60, 1.178, 0], [27.4, CX, CY, 1.254, 0],
  [30.8, CX, CY, 1.126, 0], [36, CX, CY - 30, 1.024, 0],
];
function cam(t: number) {
  let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++;
  const [t0, x0, y0, z0, r0] = CAM[i], [t1, x1, y1, z1, r1] = CAM[i + 1], k = smooth(clamp((t - t0) / (t1 - t0)));
  return {x: lerp(x0, x1, k), y: lerp(y0, y1, k), z: lerp(z0, z1, k), r: lerp(r0, r1, k)};
}

/* --------------------------------------------------------------- external signals */
const SIG = [
  {a: -150, k: 'heart'}, {a: -110, k: 'thumb'}, {a: -70, k: 'eye'}, {a: -30, k: 'chat'},
  {a: 20, k: 'q'}, {a: 60, k: 'star'}, {a: 120, k: 'thumbdown'}, {a: 160, k: 'check'},
];
const SR = 360;
const sigPos = (i: number, wob = 0, t = 0) => { const a = ((SIG[i].a + Math.sin(t * 0.8 + i) * wob) * Math.PI) / 180; return {x: CX + Math.cos(a) * SR, y: CY + Math.sin(a) * SR}; };
// which signal is "talking" at time t (opening chaos + final test)
const active = (t: number) => Math.floor(t * 2.6) % SIG.length;

const Glyph: React.FC<{k: string; c: string}> = ({k, c}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g: Record<string, React.ReactNode> = {
    heart: <path d="M0,14 C-20,1 -16,-15 -5,-13 C-2,-12 0,-8 0,-6 C0,-8 2,-12 5,-13 C16,-15 20,1 0,14 Z" {...st} />,
    thumb: <path d="M-14,2 H-6 V18 H-14 Z M-6,4 L2,-12 Q8,-14 7,-6 L5,2 H15 Q19,3 18,8 L15,16 Q14,18 10,18 H-6" {...st} />,
    thumbdown: <g transform="rotate(180)"><path d="M-14,2 H-6 V18 H-14 Z M-6,4 L2,-12 Q8,-14 7,-6 L5,2 H15 Q19,3 18,8 L15,16 Q14,18 10,18 H-6" {...st} /></g>,
    eye: <><path d="M-20,0 Q0,-16 20,0 Q0,16 -20,0 Z" {...st} /><circle r={5} {...st} /></>,
    chat: <><path d="M-18,-12 H18 V8 H-4 L-12,16 V8 H-18 Z" {...st} /></>,
    q: <><path d="M-7,-8 Q-7,-16 0,-16 Q8,-16 8,-8 Q8,-3 0,1 V6" {...st} /><circle cy={13} r={1.8} fill={c} /></>,
    star: <path d="M0,-16 L5,-5 L16,-4 L8,4 L10,15 L0,9 L-10,15 L-8,4 L-16,-4 L-5,-5 Z" {...st} />,
    check: <path d="M-12,0 L-3,9 L14,-10" {...st} />,
  };
  return <>{g[k]}</>;
};

/* --------------------------------------------------------------- the self: a compass instrument */
const Core: React.FC<{t: number; needle: number; morph: number; dim: number; lock: number; squeeze: number; shield: number; build: number}> = ({t, needle, morph, dim, lock, squeeze, shield, build}) => {
  const R = 250 - squeeze * 60;
  const light = 1 - dim * 0.8;
  // inner emblem: a unique 10-point star that can be forced into a plain square ("fit in")
  const pts = range(20).map((i) => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    const star = i % 2 ? 62 : 128;
    const sq = 108 / Math.max(Math.abs(Math.cos(a + Math.PI / 4)), Math.abs(Math.sin(a + Math.PI / 4)));
    const r = lerp(star, sq * 0.82, morph) * (0.55 + 0.45 * build);
    return `${CX + Math.cos(a) * r},${CY + Math.sin(a) * r}`;
  }).join(' ');
  return (
    <g>
      <circle cx={CX} cy={CY} r={R * 1.9} fill="url(#apHalo)" opacity={0.55 * light + shield * 0.4} />
      {shield > 0 && <circle cx={CX} cy={CY} r={R + 70} fill="none" stroke={C.glow} strokeWidth={4 + shield * 6} opacity={0.35 + shield * 0.5} filter="url(#apGlow)" />}
      {/* outer ring with ticks */}
      <circle cx={CX} cy={CY} r={R} fill="#030C24" stroke={C.b4} strokeWidth={4} opacity={0.95} filter="url(#apGlow)" />
      {range(72).map((i) => { const a = (i / 72) * Math.PI * 2, L = i % 6 === 0 ? 22 : 10; return <line key={i} x1={CX + Math.cos(a) * (R - 8)} y1={CY + Math.sin(a) * (R - 8)} x2={CX + Math.cos(a) * (R - 8 - L)} y2={CY + Math.sin(a) * (R - 8 - L)} stroke={C.line} strokeWidth={i % 6 === 0 ? 3 : 1.5} opacity={0.7 * light} />; })}
      {['N', 'E', 'S', 'W'].map((l, i) => <text key={l} x={CX + Math.cos((i * Math.PI) / 2 - Math.PI / 2) * (R - 52)} y={CY + Math.sin((i * Math.PI) / 2 - Math.PI / 2) * (R - 52) + 10} fontFamily={FONT} fontSize={28} fontWeight={800} fill={i === 0 ? C.white : C.line} textAnchor="middle" opacity={light}>{l}</text>)}
      {/* middle dashed ring: spins nervously, locks still when the self is in control */}
      <circle cx={CX} cy={CY} r={R - 78} fill="none" stroke={C.b3} strokeWidth={3} strokeDasharray="14 10" opacity={0.85 * light} transform={`rotate(${(1 - lock) * t * 90} ${CX} ${CY})`} />
      {/* emblem */}
      <polygon points={pts} fill={C.deep} stroke={lerp(0, 1, lock) > 0.5 ? C.white : C.b4} strokeWidth={3.5} opacity={0.95} filter="url(#apGlow)" />
      <circle cx={CX} cy={CY} r={44} fill="url(#apCore)" opacity={0.35 + 0.65 * light} />
      {/* needle */}
      <g transform={`rotate(${needle} ${CX} ${CY})`}>
        <polygon points={`${CX},${CY - R + 40} ${CX + 18},${CY} ${CX},${CY + 34} ${CX - 18},${CY}`} fill={C.white} opacity={0.95} filter="url(#apGlow)" />
        <polygon points={`${CX},${CY + R - 60} ${CX + 14},${CY} ${CX - 14},${CY}`} fill={C.b2} />
      </g>
      <circle cx={CX} cy={CY} r={12} fill={C.navy} stroke={C.white} strokeWidth={3} />
    </g>
  );
};

/* --------------------------------------------------------------- background: guide circuit field + edge stars */
const TRACES = range(26).map((i) => {
  const left = i % 2 === 0, x0 = left ? hash(i) * 200 : W - hash(i) * 200, y0 = 60 + hash(i * 3) * (H - 120);
  const dx = (left ? 1 : -1) * (60 + hash(i * 5) * 140), dy = (hash(i * 7) - 0.5) * 160;
  return {d: `M${x0},${y0} h${dx * 0.5} l${dx * 0.3},${dy} h${dx * 0.4}`, ex: x0 + dx * 1.2, ey: y0 + dy, ph: hash(i * 9)};
});
const STARS = range(150).map((i) => {
  let x = hash(i * 1.7) * W, y = hash(i * 3.3) * H;
  const dx = (x - CX) / CX, dy = (y - CY) / (H / 2); if (Math.sqrt(dx * dx + dy * dy) < 0.6 && hash(i * 4.1) > 0.25) { x = x < CX ? x * 0.35 : W - (W - x) * 0.35; }
  return {x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i * 9.3) * 6.28, sp: hash(i * 2.2) > 0.9};
});
const Field: React.FC<{t: number; off: number; px: number; py: number}> = ({t, off, px, py}) => (
  <g>
    <rect width={W} height={H} fill={C.bg} />
    <ellipse cx={CX} cy={CY - 100} rx={900} ry={1100} fill="url(#apNeb)" />
    <g opacity={0.75 * (1 - off * 0.85)} transform={`translate(${-px * 0.08} ${-py * 0.06})`}>
      {TRACES.map((tr, i) => {
        const pulse = (t * 0.5 + tr.ph) % 1;
        return <g key={i}><path d={tr.d} fill="none" stroke={C.b3} strokeWidth={2} opacity={0.45} /><circle cx={tr.ex} cy={tr.ey} r={4 + 3 * Math.sin(t * 2 + i)} fill={C.glow} opacity={0.4 + 0.5 * Math.sin(pulse * Math.PI)} filter="url(#apGlow)" /></g>;
      })}
    </g>
    <g transform={`translate(${-px * 0.15} ${-py * 0.1})`}>
      {STARS.map((s, i) => { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) + s.ph)); if (s.sp) { const q = s.r * 5 * (0.7 + 0.3 * tw); return <path key={i} d={`M${s.x},${s.y - q} L${s.x + q * .18},${s.y} L${s.x},${s.y + q} L${s.x - q * .18},${s.y} Z M${s.x - q},${s.y} L${s.x},${s.y + q * .18} L${s.x + q},${s.y} L${s.x},${s.y - q * .18} Z`} fill={C.glow} opacity={tw * 0.9} />; } return <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 4 ? C.white : C.glow} opacity={tw * 0.55} />; })}
    </g>
  </g>
);

/* --------------------------------------------------------------- kinetic headline */
const Headline: React.FC<{t: number}> = ({t}) => (
  <g>
    {LINES.map(([a, b, l1, l2], i) => {
      const o = win(t, a, b, 0.2, 0.2);
      if (o <= 0) return null;
      const lines = [l1, l2].filter(Boolean) as string[];
      const fs = Math.min(86, 960 / (Math.max(...lines.map((x) => x.length)) * 0.7));
      return (
        <g key={i} opacity={o}>
          {lines.map((ln, li) => {
            const k = p(t, a + li * 0.12, a + 0.38 + li * 0.12, snap), y = 290 + li * fs * 1.16;
            const second = li === 1;
            return (
              <g key={li}>
                <clipPath id={`hl${i}${li}`}><rect x={0} y={y - fs * 1.0} width={W} height={fs * 1.3} /></clipPath>
                <g clipPath={`url(#hl${i}${li})`}><g transform={`translate(0 ${(1 - k) * fs * 1.1})`}>
                  {second && <text x={CX} y={y} fontFamily={FONT} fontSize={fs} fontWeight={800} fill={C.b3} textAnchor="middle" filter="url(#apGlowBig)" opacity={0.85}>{ln}</text>}
                  <text x={CX} y={y} fontFamily={FONT} fontSize={fs} fontWeight={800} fill={second ? C.glow : C.white} textAnchor="middle" letterSpacing={1}>{ln}</text>
                </g></g>
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

const Pill: React.FC<{x: number; y: number; text: string; o?: number; dark?: boolean; s?: number}> = ({x, y, text, o = 1, dark, s = 24}) => {
  if (o <= 0.01) return null;
  const w = text.length * s * 0.66 + 52;
  return (
    <g opacity={clamp(o)} transform={`translate(${x} ${y}) scale(${0.86 + 0.14 * clamp(o)})`}>
      <rect x={-w / 2} y={-s} width={w} height={s * 2} rx={14} fill={dark ? C.navy : C.card} stroke={C.line} strokeWidth={2.5} />
      <text x={0} y={s * 0.36} fontFamily={FONT} fontSize={s} fontWeight={800} fill={dark ? C.card : C.navy} textAnchor="middle" letterSpacing={s * 0.08}>{text}</text>
    </g>
  );
};
const Badge: React.FC<{x: number; y: number; n: string; o?: number}> = ({x, y, n, o = 1}) => (
  <g opacity={o}><rect x={x - 30} y={y - 30} width={60} height={60} rx={14} fill={C.card} stroke={C.line} strokeWidth={2.5} /><text x={x} y={y + 11} fontFamily={FONT} fontSize={32} fontWeight={800} fill={C.navy} textAnchor="middle">{n}</text></g>
);

/* --------------------------------------------------------------- composition */
export const Approval2: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const treal = f / fps;
  const t = toAuth(treal);
  const cm = cam(t);

  // phases
  const chaos = t < B.cut ? 1 : 0;
  const finalTest = t >= B.final;
  const sigVis = t < B.cut ? p(t, 0, 0.4) : finalTest ? p(t, B.final, B.final + 0.5) * (1 - p(t, B.trust + 1.2, B.trust + 3)) : 0;
  // needle: yanked toward whichever signal is active; later it finds north and holds
  const act = active(t);
  const yank = SIG[act].a + 90 + Math.sin(t * 13) * 6;
  const settle = p(t, B.quiet + 0.6, B.own + 0.6, inOut);
  const jitter = finalTest ? Math.sin(t * 11) * 2 * (1 - p(t, B.final, B.final + 1.2)) : 0;
  const needle = t < B.cut ? yank : lerp(yank, 0, settle) + jitter;
  const morph = kf(t, [B.fit, B.fit + 1.0, B.cut, B.own + 0.4], [0, 1, 1, 0]);
  const squeeze = kf(t, [B.more, B.less + 2.2, B.cut, B.cut + 0.4], [0, 1, 1, 0]);
  const dim = kf(t, [B.less, B.less + 2.0, B.quiet, B.own + 1.2], [0, 1, 1, 0]);
  const lock = p(t, B.own, B.own + 1.6, inOut);
  const shield = finalTest ? 0.5 + 0.5 * Math.abs(Math.sin(t * 2.6 * Math.PI)) * (1 - p(t, B.trust, B.trust + 2)) : 0;
  const build = 1;
  const flash = t >= B.cut && t < B.cut + 0.3 ? 1 - (t - B.cut) / 0.3 : 0;
  const still = t >= B.cut && t < B.quiet ? 1 : 0;

  const tr = `translate(${W / 2} ${H / 2 + 140}) rotate(${cm.r}) scale(${cm.z}) translate(${-cm.x} ${-cm.y})`;
  // wires: from signals to the core; multiply and tighten during "the more you seek approval"
  const wireK = t < B.cut ? Math.max(0.15 * p(t, 0.2, 1), p(t, B.more, B.more + 1.6)) : finalTest ? p(t, B.final + 0.3, B.final + 1.0) : 0;
  const extra = t < B.cut ? Math.floor(p(t, B.more, B.less + 2, (x) => x) * 3) : 0;

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <filter id="apGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="apGlowBig" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={12} /></filter>
          <radialGradient id="apNeb" cx="50%" cy="50%" r="50%"><stop offset={0} stopColor={C.navy} stopOpacity={0.9} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <radialGradient id="apHalo"><stop offset={0} stopColor={C.b3} stopOpacity={0.55} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="apCore" cx="40%" cy="38%"><stop offset={0} stopColor="#fff" /><stop offset={0.5} stopColor={C.glow} /><stop offset={1} stopColor={C.b3} /></radialGradient>
          <radialGradient id="apVig" cx="50%" cy="50%" r="72%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
        </defs>
        <Field t={t} off={still} px={cm.x - CX} py={cm.y - CY} />

        <g transform={tr}>
          {/* wires */}
          {sigVis > 0 && SIG.map((_, i) => {
            const s = sigPos(i, chaos ? 6 : 2, t);
            const bounce = finalTest ? 1 - 0.18 * Math.abs(Math.sin(t * 3 + i)) : 1;
            const ex = CX + (s.x - CX) * (0.62 - (finalTest ? 0 : squeeze * 0.12)) * (finalTest ? 1.05 * bounce : 1), ey = CY + (s.y - CY) * (0.62 - (finalTest ? 0 : squeeze * 0.12)) * (finalTest ? 1.05 * bounce : 1);
            const on = i === act;
            return (
              <g key={`w${i}`} opacity={sigVis}>
                {range(1 + extra).map((j) => <path key={j} d={`M${s.x},${s.y} Q${lerp(s.x, ex, 0.5) + (j - 1) * 30 + Math.sin(t * 3 + i + j) * 14},${lerp(s.y, ey, 0.5) + (j % 2 ? 24 : -24)} ${ex},${ey}`} pathLength={1} strokeDasharray={`${wireK} 1`} fill="none" stroke={on && !finalTest ? C.white : C.b4} strokeWidth={on ? 4 : 2.2} opacity={on ? 0.95 : 0.5} filter={on ? 'url(#apGlow)' : undefined} />)}
              </g>
            );
          })}
          {/* signals */}
          {sigVis > 0 && SIG.map((sg, i) => {
            const s = sigPos(i, chaos ? 6 : 2, t), on = i === act;
            const pulse = on ? 1 + 0.18 * Math.sin(((t * 2.6) % 1) * Math.PI) : 1;
            return (
              <g key={`s${i}`} opacity={sigVis * (on ? 1 : 0.7)} transform={`translate(${s.x} ${s.y}) scale(${pulse})`}>
                <circle r={74} fill="url(#apHalo)" opacity={on ? 0.9 : 0.3} />
                <circle r={48} fill="#04102E" stroke={on ? C.white : C.b4} strokeWidth={3} filter="url(#apGlow)" />
                <Glyph k={sg.k} c={on ? C.white : C.line} />
              </g>
            );
          })}

          {/* decisions reversed: a pale-blue decision card flipping YES ↔ NO */}
          {(() => { const o = win(t, B.decide + 0.1, B.fit + 0.1, 0.25, 0.25); if (o <= 0) return null; const ph = (t - B.decide) * 2.2, s = Math.cos(ph * Math.PI); const yes = s > 0; return (
            <g opacity={o} transform={`translate(${CX} ${CY + 420}) scale(${Math.max(0.04, Math.abs(s))} 1)`}>
              <rect x={-170} y={-62} width={340} height={124} rx={18} fill={yes ? C.card : C.navy} stroke={C.line} strokeWidth={3} />
              <text x={0} y={18} fontFamily={FONT} fontSize={54} fontWeight={800} fill={yes ? C.navy : C.card} textAnchor="middle" letterSpacing={4}>{yes ? 'YES' : 'NO'}</text>
            </g>); })()}
          <Pill x={CX} y={CY + 540} text="DECISION · REVERSED" s={20} o={win(t, B.decide + 0.6, B.fit, 0.2, 0.2)} dark />

          {/* fitting in: the surrounding mould is square, so the unique emblem squares off */}
          {(() => { const o = win(t, B.fit, B.wait + 0.2, 0.3, 0.3); if (o <= 0) return null; return (
            <g opacity={o * 0.8}>{[-1, 1].map((sd) => range(3).map((j) => <rect key={`${sd}${j}`} x={CX + sd * 360 - 60} y={CY - 260 + j * 200 - 60} width={120} height={120} rx={8} fill="none" stroke={C.line} strokeWidth={2.5} opacity={0.6} />))}<Pill x={CX} y={CY + 430} text="FITTING IN" s={22} /></g>); })()}

          {/* waiting for reassurance: typing bubble + loading ring */}
          {(() => { const o = win(t, B.wait, B.more + 0.2, 0.25, 0.3); if (o <= 0) return null; return (
            <g opacity={o}>
              <circle cx={CX} cy={CY} r={300} fill="none" stroke={C.b2} strokeWidth={10} opacity={0.4} />
              <circle cx={CX} cy={CY} r={300} fill="none" stroke={C.glow} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="0.22 1" transform={`rotate(${t * 260} ${CX} ${CY})`} filter="url(#apGlow)" />
              <g transform={`translate(${CX + 250} ${CY - 330})`}><rect x={-90} y={-46} width={180} height={92} rx={46} fill={C.card} stroke={C.line} strokeWidth={3} />{range(3).map((j) => <circle key={j} cx={-40 + j * 40} cy={0} r={11} fill={C.navy} opacity={0.35 + 0.65 * Math.abs(Math.sin(t * 5 - j * 0.6))} />)}</g>
              <Pill x={CX} y={CY + 430} text="WAITING FOR A YES" s={22} />
            </g>); })()}

          {/* the hidden cost: self-trust draining */}
          {(() => { const o = win(t, B.less, B.cut + 0.05, 0.25, 0.05); if (o <= 0) return null; const v = Math.round(lerp(100, 12, p(t, B.less, B.less + 2.2, inOut))); return (
            <g opacity={o} transform={`translate(${CX} ${CY + 360})`}>
              <rect x={-300} y={-26} width={600} height={52} rx={26} fill="#04102E" stroke={C.line} strokeWidth={2.5} />
              <rect x={-294} y={-20} width={588 * v / 100} height={40} rx={20} fill={C.b3} />
              <text x={0} y={92} fontFamily={FONT} fontSize={26} fontWeight={800} fill={C.card} textAnchor="middle" letterSpacing={5}>{`SELF-TRUST  ${v}%`}</text>
            </g>); })()}

          {/* the self */}
          <Core t={t} needle={needle} morph={morph} dim={dim} lock={lock} squeeze={squeeze} shield={shield} build={build} />

          {/* own direction: a single line extends north from the self */}
          {(() => { const k = p(t, B.quiet + 1.2, B.own + 0.4, inOut) * (1 - p(t, B.values, B.values + 0.6)); if (k <= 0) return null; return <line x1={CX} y1={CY - 260} x2={CX} y2={CY - 260 - 420 * k} stroke={C.white} strokeWidth={5} strokeLinecap="round" filter="url(#apGlow)" />; })()}

          {/* make your own decisions: rings lock with numbered badges on a hairline (guide treatment) */}
          {(() => { const o = win(t, B.own + 0.3, B.values + 0.3, 0.3, 0.3); if (o <= 0) return null; return (
            <g opacity={o}>
              <line x1={CX - 380} y1={CY + 420} x2={CX + 380} y2={CY + 420} stroke={C.line} strokeWidth={2.5} opacity={0.7} />
              {['DECIDE', 'COMMIT', 'OWN IT'].map((l, i) => { const k = p(t, B.own + 0.5 + i * 0.55, B.own + 0.9 + i * 0.55, snap); return <g key={l} opacity={clamp(k)}><Badge x={CX - 300 + i * 300} y={CY + 420} n={String(i + 1)} /><text x={CX - 300 + i * 300} y={CY + 500} fontFamily={FONT} fontSize={24} fontWeight={800} fill={C.card} textAnchor="middle" letterSpacing={4}>{l}</text></g>; })}
            </g>); })()}

          {/* stand by your values: three pillars rise under the self (guide chart blues) */}
          {(() => { const o = win(t, B.values, B.act + 0.15, 0.3, 0.35); if (o <= 0) return null; const cols = [C.deep, C.b2, C.b3]; const labels = ['BELIEFS', 'PRINCIPLES', 'BOUNDARIES']; return (
            <g opacity={o}>
              {labels.map((l, i) => { const k = p(t, B.values + 0.2 + i * 0.35, B.values + 0.9 + i * 0.35, out); const x = CX - 260 + i * 260, h = 360 * k; return <g key={l}><rect x={x - 90} y={CY + 700 - h} width={180} height={h} rx={14} fill={cols[i]} stroke={C.line} strokeWidth={2} /><text x={x} y={CY + 750} fontFamily={FONT} fontSize={24} fontWeight={800} fill={C.card} textAnchor="middle" letterSpacing={3} opacity={k}>{l}</text></g>; })}
              <line x1={CX - 400} y1={CY + 340} x2={CX + 400} y2={CY + 340} stroke={C.white} strokeWidth={3} opacity={p(t, B.values + 1.4, B.values + 1.8)} />
            </g>); })()}

          {/* actions build self-trust: action blocks stack, meter refills */}
          {(() => { const o = win(t, B.act + 0.2, B.final + 0.3, 0.3, 0.35); if (o <= 0) return null; const n = Math.floor(p(t, B.act + 0.2, B.final - 0.4, (x) => x) * 10); const v = Math.round(lerp(12, 100, p(t, B.act + 0.2, B.final - 0.4, inOut))); return (
            <g opacity={o}>
              {range(n).map((i) => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); return <g key={i}><rect x={CX + side * 330 - 70} y={CY + 300 - row * 76} width={140} height={64} rx={12} fill={C.card} stroke={C.line} strokeWidth={2} /><text x={CX + side * 330} y={CY + 342 - row * 76} fontFamily={FONT} fontSize={20} fontWeight={800} fill={C.navy} textAnchor="middle" letterSpacing={2}>ACTION</text></g>; })}
              <g transform={`translate(${CX} ${CY + 460})`}>
                <rect x={-300} y={-26} width={600} height={52} rx={26} fill="#04102E" stroke={C.line} strokeWidth={2.5} />
                <rect x={-294} y={-20} width={588 * v / 100} height={40} rx={20} fill={C.glow} />
                <text x={0} y={92} fontFamily={FONT} fontSize={26} fontWeight={800} fill={C.white} textAnchor="middle" letterSpacing={5}>{`SELF-TRUST  ${v}%`}</text>
              </g>
            </g>); })()}

          {/* final: same signals return, the self holds */}
          <Pill x={CX} y={CY + 560} text="STILL POINTING NORTH" s={22} o={win(t, B.final + 1.2, B.trust + 0.2, 0.3, 0.3)} dark />
        </g>

        <Headline t={t} />
        <rect width={W} height={H} fill="url(#apVig)" />
        {flash > 0 && <rect width={W} height={H} fill="#BFD9FF" opacity={flash * 0.45} />}
        <rect width={W} height={H} fill="#000" opacity={1 - clamp(treal / 0.35) * clamp((AP2_SECONDS - treal) / 0.8)} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
