import React from 'react';
import {C, clamp, hash, inOut, lerp, out, p, range, snap} from '../quiet/kit';
import {Icon, SP} from '../richer/Scenes';
import {Orb} from '../richer/Meta';

/** pill label sized for Outfit 800 caps with tracking (the shared one is too narrow for long labels) */
const Pill: React.FC<{x: number; y: number; text: string; o?: number; blue?: boolean; s?: number}> = ({x, y, text, o = 1, blue, s = 18}) => {
  if (o <= 0.01) return null;
  const w = text.length * s * 0.84 + 48;
  return (
    <g opacity={clamp(o)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * clamp(o)})`}>
      <rect x={-w / 2} y={-s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={blue ? C.blue : '#E9EEF6'} />
      <text x={0} y={s * 0.36} fontFamily={'"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif'} fontSize={s} fontWeight={800} fill={blue ? '#fff' : '#0B0E14'} textAnchor="middle" letterSpacing={s * 0.14}>{text}</text>
    </g>
  );
};

/**
 * WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE: scene library (stage 1920×1080, floor at y = 820).
 * Series identity of the long-form docs (richer v4 / Quiet2 glow): one glowing orb as protagonist on a floor line,
 * glowing line-art objects, pill labels, small counters, house palette only.
 * Recurring motifs: THE FRAME (the self-image: a portrait frame holding a smaller, dimmer picture of the orb that lags behind
 * the real one), THE STAR (the ambition, high on the stage) and EVIDENCE TILES (proof that collects, or gets discounted).
 * Every scene gets u (local seconds), d (beat length) and P (props). f(a, b) = eased progress over fractions of the beat.
 */
const F = 820;
const W = 1920, H = 1080;
const CX = 960;
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const INK = '#0B0E14';
const useF = (u: number, d: number) => (a: number, b: number, e: (x: number) => number = out) => p(u, a * d, b * d, e);

export const T: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 700, c = C.silver, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);
const Counter: React.FC<{x: number; y: number; label: string; value: string; o?: number; blue?: boolean; s?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, label, value, o = 1, blue, s = 64, a = 'middle'}) => (
  <g opacity={o}>
    <T x={x} y={y} s={18} w={700} c={blue ? C.blue2 : '#9AA6BC'} ls={5} a={a}>{label}</T>
    <T x={x} y={y + s * 1.05} s={s} w={800} c="#fff" a={a}>{value}</T>
  </g>
);
const Floor: React.FC<{x0?: number; x1?: number; y?: number; o?: number}> = ({x0 = -300, x1 = 2220, y = F, o = 1}) => (
  <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeOpacity={0.55 * o} strokeWidth={2.5} />
);
const Draw: React.FC<{d: string; k: number; w?: number; c?: string; o?: number}> = ({d, k, w = 4, c = '#fff', o = 1}) => (
  k <= 0 ? null : <path d={d} pathLength={1} strokeDasharray={`${k} 1`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
const Box: React.FC<{x: number; y: number; w: number; h: number; o?: number; blue?: boolean; r?: number; fill?: string; sw?: number}> = ({x, y, w, h, o = 1, blue, r = 14, fill = INK, sw = 3}) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={blue ? C.blue2 : '#fff'} strokeWidth={sw} opacity={o} />
);
/** source tag: small, bottom of stage, always visible while a study is on screen */
const Cite: React.FC<{text: string; o?: number}> = ({text, o = 1}) => (
  <g opacity={o * 0.9}>
    <rect x={CX - text.length * 6.6 - 26} y={958} width={text.length * 13.2 + 52} height={40} rx={20} fill="#0B0E14" stroke={C.blue} strokeOpacity={0.6} strokeWidth={1.5} />
    <T x={CX} y={985} s={18} w={600} c={C.blue2} ls={2}>{text}</T>
  </g>
);
/** a lit day dot (the film's motif) */
const Dot: React.FC<{x: number; y: number; k: number; r?: number; dim?: boolean; blue?: boolean}> = ({x, y, k, r = 7, dim, blue}) => (
  <g opacity={0.25 + 0.75 * k}>
    {k > 0.5 && !dim && <circle cx={x} cy={y} r={r * 3} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={(k - 0.5) * 1.4} />}
    <circle cx={x} cy={y} r={r * (0.6 + 0.4 * k)} fill={dim ? C.dim : blue ? C.blue2 : '#fff'} />
  </g>
);
const Node: React.FC<{x: number; y: number; label: string; k: number; blue?: boolean; r?: number; pulse?: number; ic?: string}> = ({x, y, label, k, blue, r = 74, pulse = 0, ic}) => (
  <g opacity={clamp(k * 1.3)} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * k})`}>
    <circle r={r * 1.9} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={0.5 + pulse * 0.5} />
    <circle r={r} fill={INK} stroke={blue ? C.blue2 : '#fff'} strokeWidth={3 + pulse * 3} />
    {ic && <Icon k={ic} x={0} y={-8} s={1.5} c={blue ? C.blue2 : '#fff'} />}
    <T x={0} y={ic ? r + 46 : 8} s={ic ? 22 : 20} w={800} ls={ic ? 4 : 2} c={ic ? (blue ? C.blue2 : '#fff') : '#fff'}>{label}</T>
  </g>
);
/** flowing particles along a straight link */
const Flow: React.FC<{x1: number; y1: number; x2: number; y2: number; u: number; k: number; n?: number; sp?: number; w?: number; c?: string}> = ({x1, y1, x2, y2, u, k, n = 6, sp = 0.6, w = 3, c = C.blue2}) => (
  <g opacity={k}>
    <line x1={x1} y1={y1} x2={lerp(x1, x2, k)} y2={lerp(y1, y2, k)} stroke={c} strokeWidth={w} strokeOpacity={0.55} />
    {k > 0.95 && range(n).map((i) => { const q = (u * sp + i / n) % 1; return <circle key={i} cx={lerp(x1, x2, q)} cy={lerp(y1, y2, q)} r={5} fill="#fff" opacity={Math.sin(q * Math.PI)} />; })}
  </g>
);
const Glow: React.FC<{x: number; y: number; rx: number; ry?: number; o?: number; blue?: boolean}> = ({x, y, rx, ry, o = 1, blue = true}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={o} />
);
const Check: React.FC<{x: number; y: number; k: number; s?: number; c?: string}> = ({x, y, k, s = 1, c = '#fff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Draw d="M-14,0 L-4,10 L16,-12" k={k} w={5} c={c} /></g>
);
const Cross: React.FC<{x: number; y: number; k: number; s?: number; c?: string}> = ({x, y, k, s = 1, c = C.dim}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Draw d="M-11,-11 L11,11" k={clamp(k * 2)} w={5} c={c} /><Draw d="M11,-11 L-11,11" k={clamp(k * 2 - 1)} w={5} c={c} /></g>
);
const fmt = (v: number) => Math.round(v).toLocaleString('en-GB');
const lin = (x: number) => x;

/* ====================================================================== MOTIF ATOMS
 * THE FRAME = the self-image: a portrait frame holding a smaller, dimmer picture of the orb. It lags behind the real orb.
 * THE STAR = the ambition: a bright blue four-point star high on the stage.
 * TILES = evidence: small cards that collect (or get discounted) as the film goes on.
 */
const SelfFrame: React.FC<{x: number; y: number; w?: number; h?: number; k?: number; inner?: number; dim?: number; label?: string; u?: number; blue?: boolean; dash?: boolean}> = ({x, y, w = 220, h = 280, k = 1, inner = 0.6, dim = 0.5, label = 'SELF-IMAGE', u = 0, blue, dash}) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={clamp(k * 1.4)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * clamp(k)})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill={INK} stroke={blue ? C.blue2 : '#fff'} strokeWidth={3.5} strokeDasharray={dash ? '14 12' : undefined} />
      <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} rx={10} fill="none" stroke={C.dim} strokeWidth={1.5} />
      <g transform={`translate(0 ${h * 0.12}) scale(${inner})`}>
        <circle cy={-46} r={92} fill="url(#mHalo)" opacity={0.6 - dim * 0.4} />
        <circle cy={-46} r={38} fill={blue ? 'url(#mOrbB)' : 'url(#mOrbW)'} opacity={1 - dim * 0.6} />
        <ellipse rx={40} ry={7} fill="#fff" opacity={0.12} />
      </g>
      {label && <T x={0} y={h / 2 + 40} s={16} w={800} c={blue ? C.blue2 : '#9AA6BC'} ls={5}>{label}</T>}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="url(#rSheen)" opacity={0.6 + 0.4 * Math.sin(u * 0.8)} />
    </g>
  );
};
const Star: React.FC<{x: number; y: number; k?: number; u?: number; s?: number; label?: string}> = ({x, y, k = 1, u = 0, s = 1, label}) => {
  if (k <= 0.01) return null;
  const q = 1 + 0.06 * Math.sin(u * 2.2), r = 46 * s * q;
  return (
    <g opacity={clamp(k * 1.3)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * clamp(k)}) rotate(${u * 6})`}>
      <circle r={r * 4.2} fill="url(#qGlow)" />
      <circle r={r * 1.6} fill="url(#rSpark)" />
      <path d={`M0,${-r} L${r * 0.2},${-r * 0.2} L${r},0 L${r * 0.2},${r * 0.2} L0,${r} L${-r * 0.2},${r * 0.2} L${-r},0 L${-r * 0.2},${-r * 0.2} Z`} fill="#fff" />
      {label && <g transform={`rotate(${-u * 6})`}><T x={0} y={r + 52} s={18} w={800} c={C.blue2} ls={6}>{label}</T></g>}
    </g>
  );
};
const Tile: React.FC<{x: number; y: number; text: string; k: number; blue?: boolean; check?: boolean; cross?: boolean; w?: number; s?: number; dim?: boolean}> = ({x, y, text, k, blue, check, cross, w, s = 18, dim}) => {
  if (k <= 0.01) return null;
  const ww = w ?? text.length * s * 0.74 + (check || cross ? 96 : 56);
  return (
    <g opacity={clamp(k * 1.5) * (dim ? 0.5 : 1)} transform={`translate(${x} ${y + (1 - clamp(k)) * 24})`}>
      <rect x={-ww / 2} y={-30} width={ww} height={60} rx={14} fill={INK} stroke={blue ? C.blue2 : dim ? C.dim : '#fff'} strokeWidth={2.5} />
      {check && <Check x={-ww / 2 + 36} y={0} k={clamp(k * 2 - 0.6)} s={0.8} c={C.blue2} />}
      {cross && <Cross x={-ww / 2 + 36} y={0} k={clamp(k * 2 - 0.6)} s={0.8} c="#9AA6BC" />}
      <T x={check || cross ? 20 : 0} y={s * 0.36} s={s} w={800} c={blue ? C.blue2 : '#fff'} ls={3}>{text}</T>
    </g>
  );
};
const Bubble: React.FC<{x: number; y: number; text: string; k: number; left?: boolean; s?: number}> = ({x, y, text, k, left, s = 20}) => {
  if (k <= 0.01) return null;
  const w = text.length * s * 0.7 + 60;
  return (
    <g opacity={clamp(k * 1.4)} transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * clamp(k)})`}>
      <rect x={-w / 2} y={-36} width={w} height={72} rx={36} fill={INK} stroke="#fff" strokeWidth={2.5} />
      <path d={left ? `M${-w / 2 + 40},34 l-22,30 l44,-30` : `M${w / 2 - 40},34 l22,30 l-44,-30`} fill={INK} stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={left ? -w / 2 + 22 : w / 2 - 70} y={30} width={48} height={8} fill={INK} />
      <T x={0} y={s * 0.36} s={s} w={700} c="#fff" ls={1.5}>{text}</T>
    </g>
  );
};
const Meter: React.FC<{x: number; y: number; v: number; label: string; w?: number; blue?: boolean; o?: number}> = ({x, y, v, label, w = 420, blue = true, o = 1}) => (
  <g opacity={o}>
    <T x={x} y={y - 22} s={16} w={800} c="#9AA6BC" ls={5} a="start">{label}</T>
    <rect x={x} y={y} width={w} height={16} rx={8} fill={C.faint} />
    <rect x={x} y={y} width={w * clamp(v)} height={16} rx={8} fill={blue ? 'url(#qBlueV)' : C.dim} />
    {blue && v > 0.05 && <circle cx={x + w * clamp(v)} cy={y + 8} r={14} fill="url(#mHalo)" />}
  </g>
);

/* ====================================================================== OPENING */

/** the gap: the orb on the floor, its self-image frame beside it, the ambition star high above; a measuring line opens between them */
export const Gap: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), g = f(0.15, 0.6, inOut), rep = !!P.reprise;
  const sx = 1420, sy = 250;
  return (
    <g>
      <Floor />
      <Star x={sx} y={sy} k={f(0, 0.2)} u={u} s={1.2} label="THE LIFE YOU WANT" />
      <Orb x={560} u={u} />
      <SelfFrame x={820} y={F - 170} k={f(0.1, 0.3)} inner={0.55} u={u} />
      <Draw d={`M${980},${F - 330} C1120,${F - 420} 1260,${sy + 220} ${sx - 40},${sy + 60}`} k={g} w={3} c={C.blue2} o={0.7} />
      {range(9).map((i) => { const q = ((u * 0.25 + i / 9) % 1); return g > 0.95 ? <circle key={i} cx={lerp(980, sx - 40, q)} cy={lerp(F - 330, sy + 60, q) - Math.sin(q * Math.PI) * 90} r={4} fill="#fff" opacity={Math.sin(q * Math.PI) * 0.8} /> : null; })}
      <Pill x={1200} y={560} text={rep ? 'THE SAME GAP' : 'THE GAP'} o={f(0.5, 0.65, snap)} blue />
      {rep && <Pill x={CX} y={130} text="WANTING A BIGGER LIFE · PICTURING A SMALLER SELF" o={f(0.25, 0.4, snap)} />}
    </g>
  );
};

/** a name badge that won't stick: ENTREPRENEUR floats to the orb, doesn't fit, drifts away */
export const NameTag: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.05, 0.45, inOut), b = f(0.55, 0.95, inOut);
  const x = lerp(1500, 980, a) + b * 520, y = lerp(260, F - 230, a) - b * 260, r = lerp(-8, 0, a) + b * 18;
  return (
    <g>
      <Floor />
      <Orb x={CX} u={u} dim={b * 0.3} />
      <g transform={`translate(${x} ${y}) rotate(${r})`} opacity={1 - b * 0.6}>
        <rect x={-230} y={-70} width={460} height={140} rx={20} fill={INK} stroke="#fff" strokeWidth={3} />
        <rect x={-230} y={-70} width={460} height={40} rx={20} fill={C.blue} />
        <rect x={-230} y={-44} width={460} height={14} fill={C.blue} />
        <T x={0} y={-42} s={16} w={800} c="#fff" ls={6}>HELLO, I'M AN</T>
        <T x={0} y={40} s={40} w={800} c="#fff" ls={4}>ENTREPRENEUR</T>
      </g>
      <Pill x={CX} y={130} text="A WORD FOR SOMEBODY ELSE" o={f(0.5, 0.62, snap)} />
    </g>
  );
};

/** a job advert; the orb starts counting reasons they wouldn't pick it */
export const JobAdvert: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const reasons = ['NOT ENOUGH EXPERIENCE', 'NO RIGHT DEGREE', 'SOMEONE BETTER WILL APPLY'];
  return (
    <g>
      <Floor />
      <g transform="translate(620 470)" opacity={f(0, 0.15)}>
        <rect x={-230} y={-290} width={460} height={540} rx={22} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={-190} y={-220} s={18} w={800} c={C.blue2} ls={5} a="start">NOW HIRING</T>
        <T x={-190} y={-170} s={34} w={800} c="#fff" a="start">Senior Role</T>
        {range(6).map((i) => <rect key={i} x={-190} y={-120 + i * 46} width={[360, 300, 340, 260, 320, 200][i]} height={12} rx={6} fill={C.dim} />)}
        <rect x={-190} y={180} width={180} height={50} rx={25} fill={C.blue} opacity={0.9} />
        <T x={-100} y={212} s={18} w={800} c="#fff" ls={4}>APPLY</T>
      </g>
      <Orb x={1100} u={u} s={1 - f(0.3, 0.9) * 0.25} dim={f(0.3, 0.9) * 0.4} />
      {reasons.map((r, i) => <Tile key={r} x={1430} y={330 + i * 100} text={r} k={f(0.2 + i * 0.18, 0.32 + i * 0.18, snap)} cross />)}
      <Counter x={1430} y={660} label="REASONS" value={String(Math.min(3, Math.floor(f(0.2, 0.75, lin) * 3.99)))} o={f(0.2, 0.3)} />
    </g>
  );
};

/** wanting vs believing: two gauges, one full and blue, one low and grey; the space between them glows */
export const TwoThings: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.05, 0.4, inOut), b = f(0.15, 0.5, inOut);
  const gauge = (x: number, v: number, label: string, blue: boolean) => (
    <g transform={`translate(${x} 520)`}>
      <circle r={170} fill="none" stroke={C.faint} strokeWidth={22} />
      <circle r={170} fill="none" stroke={blue ? C.blue : C.dim} strokeWidth={22} strokeDasharray={`${1068 * v} 1068`} transform="rotate(-90)" strokeLinecap="round" />
      {blue && <circle r={260} fill="url(#qGlow)" opacity={v} />}
      <T x={0} y={18} s={64} w={800} c="#fff">{Math.round(v * 100)}%</T>
      <T x={0} y={240} s={20} w={800} c={blue ? C.blue2 : '#9AA6BC'} ls={6}>{label}</T>
    </g>
  );
  return (
    <g>
      <Floor o={0.4} />
      {gauge(560, 0.92 * a, 'WANTING', true)}
      {gauge(1360, 0.34 * b, 'BELIEVING YOU CAN', false)}
      <g opacity={f(0.5, 0.7)}>
        <Glow x={CX} y={520} rx={170} ry={260} o={0.7 + 0.2 * Math.sin(u * 3)} />
        <line x1={CX} y1={300} x2={CX} y2={740} stroke={C.blue2} strokeWidth={2} strokeDasharray="6 10" />
        <Pill x={CX} y={520} text="THE SPACE BETWEEN" blue />
      </g>
    </g>
  );
};

/** two growth lines: ambition rising steeply, self-image rising slowly; the gap widens; a question mark at the end */
export const Rates: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.75, inOut);
  const X = (q: number) => 380 + q * 1160;
  const A = (q: number) => F - 60 - 520 * Math.pow(q, 1.3), S = (q: number) => F - 60 - 170 * q;
  const pts = (fn: (q: number) => number) => range(61).filter((i) => i / 60 <= k).map((i) => `${X(i / 60)},${fn(i / 60)}`).join(' ');
  const area = range(61).filter((i) => i / 60 <= k).map((i) => `${X(i / 60)},${A(i / 60)}`).join(' ') + ' ' + range(61).filter((i) => i / 60 <= k).reverse().map((i) => `${X(i / 60)},${S(i / 60)}`).join(' ');
  return (
    <g>
      <line x1={360} y1={F - 40} x2={1580} y2={F - 40} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />
      <polygon points={area} fill={C.blue} opacity={0.12} />
      <polyline points={pts(A)} fill="none" stroke={C.blue2} strokeWidth={6} strokeLinecap="round" />
      <polyline points={pts(S)} fill="none" stroke="#9AA6BC" strokeWidth={5} strokeLinecap="round" />
      <circle cx={X(k)} cy={A(k)} r={10} fill="#fff" /><circle cx={X(k)} cy={S(k)} r={9} fill="#9AA6BC" />
      <T x={X(k) + 24} y={A(k) + 8} s={18} w={800} c={C.blue2} ls={5} a="start" o={f(0.2, 0.3)}>AMBITION</T>
      <T x={X(k) + 24} y={S(k) + 8} s={18} w={800} c="#9AA6BC" ls={5} a="start" o={f(0.2, 0.3)}>SELF-IMAGE</T>
      <g opacity={f(0.75, 0.85, snap)}><T x={1660} y={480} s={150} w={800} c="#fff">?</T><Glow x={1660} y={430} rx={140} o={0.6} /></g>
      <Pill x={CX} y={130} text="A QUESTION, NOT A LAW" o={f(0.55, 0.68, snap)} blue />
    </g>
  );
};

/* ====================================================================== PART 1: THE CONTRADICTION */

/** a big dreaming orb surrounded by the things it reads; every real decision lever is pulled by a tiny dim orb */
export const SmallSelf: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), b = f(0.45, 0.65, inOut);
  const ic = ['book', 'sub', 'chart', 'wallet'];
  const gates = ['WORK', 'MONEY', 'RISK'];
  return (
    <g>
      <Floor />
      <g opacity={1 - b * 0.55}>
        <Orb x={lerp(CX, 420, b)} u={u} s={1.4} blue />
        {ic.map((k, i) => { const a = u * 0.6 + (i / ic.length) * Math.PI * 2; const x = lerp(CX, 420, b) + Math.cos(a) * 250, y = F - 220 + Math.sin(a) * 110; return <g key={k} opacity={f(0.03 + i * 0.06, 0.12 + i * 0.06)}><Box x={x - 46} y={y - 46} w={92} h={92} r={16} /><Icon k={k} x={x} y={y} s={1.3} c="#fff" /></g>; })}
        <Pill x={lerp(CX, 420, b)} y={F - 420} text="THE DREAM" o={f(0.08, 0.2, snap)} blue />
      </g>
      {gates.map((g, i) => {
        const x = 820 + i * 270, k = f(0.5 + i * 0.1, 0.62 + i * 0.1, out);
        return (
          <g key={g} opacity={k}>
            <rect x={x - 90} y={F - 330} width={180} height={330} rx={12} fill={INK} stroke="#fff" strokeWidth={3} />
            <T x={x} y={F - 350} s={18} w={800} c="#fff" ls={5}>{g}</T>
            <line x1={x + 60} y1={F - 120} x2={x + 60 + Math.sin(u * 2 + i) * 20} y2={F - 200} stroke={C.blue2} strokeWidth={5} strokeLinecap="round" />
            <Orb x={x - 10} u={u + i} s={0.38} dim={0.5} />
          </g>
        );
      })}
      <Pill x={1200} y={130} text="DECIDED BY A SMALLER SELF" o={f(0.7, 0.82, snap)} />
    </g>
  );
};

/** an offer arrives; before it's even opened, the case against it stacks up */
export const OfferCase: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.02, 0.25, inOut);
  const cases = ['NOT READY YET', 'WHAT IF I FAIL?', 'THEY’LL FIND OUT', 'SOMEONE ELSE DESERVES IT'];
  return (
    <g>
      <Floor />
      <Orb x={760} u={u} />
      <g transform={`translate(${lerp(1600, 1080, a)} ${lerp(200, F - 260, a)}) rotate(${(1 - a) * 12})`}>
        <rect x={-130} y={-80} width={260} height={160} rx={12} fill={INK} stroke={C.blue2} strokeWidth={3} />
        <path d="M-130,-80 L0,10 L130,-80" fill="none" stroke={C.blue2} strokeWidth={3} />
        <T x={0} y={60} s={18} w={800} c={C.blue2} ls={5}>PROMOTION</T>
        <Glow x={0} y={0} rx={240} o={0.5} />
      </g>
      {cases.map((c, i) => <Tile key={c} x={420} y={F - 140 - i * 92} text={c} k={f(0.3 + i * 0.13, 0.4 + i * 0.13, snap)} w={460} />)}
      <Counter x={1080} y={250} label="SECONDS" value={String(Math.min(9, Math.floor(f(0.25, 0.95, lin) * 9) + 1))} o={f(0.25, 0.32)} />
      <Pill x={CX} y={130} text="THE CASE AGAINST ITSELF" o={f(0.75, 0.86, snap)} />
    </g>
  );
};

/** the frame tries to hold the star: it's too small, the star keeps spilling out */
export const Fit: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.2, 0.7, inOut);
  return (
    <g>
      <Floor />
      <Orb x={420} u={u} />
      <Star x={1260} y={420} k={f(0, 0.15)} u={u} s={2.1} />
      <T x={1260} y={190} s={18} w={800} c={C.blue2} ls={6} o={f(0.05, 0.2)}>THE AMBITION</T>
      <g transform={`translate(${lerp(780, 1260, a)} ${lerp(F - 170, 420, a)})`}>
        <rect x={-80} y={-100} width={160} height={200} rx={14} fill="none" stroke="#fff" strokeWidth={4} />
        <T x={0} y={140} s={16} w={800} c="#9AA6BC" ls={5} o={1 - a}>SELF-IMAGE</T>
      </g>
      {range(10).map((i) => { const q = (u * 0.5 + i / 10) % 1, ang = (i / 10) * Math.PI * 2; return a > 0.9 ? <circle key={i} cx={1260 + Math.cos(ang) * (110 + q * 160)} cy={420 + Math.sin(ang) * (130 + q * 160)} r={4} fill={C.blue2} opacity={1 - q} /> : null; })}
      <Pill x={CX} y={130} text="A PICTURE THAT DOESN’T FIT" o={f(0.75, 0.86, snap)} />
    </g>
  );
};

/** Higgins: three selves, three frames */
export const ThreeSelves: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const fr: [string, number, number, boolean, boolean][] = [['ACTUAL', 0.55, 0.5, false, false], ['IDEAL', 0.95, 0, true, false], ['OUGHT', 0.75, 0.25, false, true]];
  return (
    <g>
      <Floor />
      {fr.map(([l, inner, dim, blue, dash], i) => <SelfFrame key={l} x={560 + i * 400} y={470} w={260} h={330} k={f(0.05 + i * 0.18, 0.2 + i * 0.18)} inner={inner} dim={dim} blue={blue} dash={dash} label={l} u={u + i} />)}
      <Pill x={CX} y={130} text="SEVERAL SELVES AT ONCE" o={f(0.6, 0.72, snap)} blue />
      <Cite text="SELF-DISCREPANCY THEORY · HIGGINS · 1987" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the actual–ideal gap widens; the result is not a rocket but a sinking line */
export const Discrepancy: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), g = f(0.1, 0.5, inOut), s = f(0.55, 0.95, inOut);
  const xa = 760 - g * 220, xi = 1160 + g * 220;
  return (
    <g>
      <Floor />
      <SelfFrame x={xa} y={440} w={240} h={300} k={1} inner={0.55} dim={0.5} label="WHO I THINK I AM" u={u} />
      <SelfFrame x={xi} y={440} w={240} h={300} k={1} inner={0.95} dim={0} blue label="WHO I WANT TO BE" u={u + 2} />
      <line x1={xa + 140} y1={440} x2={xi - 140} y2={440} stroke={C.blue2} strokeWidth={3} strokeDasharray="10 10" />
      <T x={CX} y={420} s={20} w={800} c={C.blue2} ls={6} o={g}>GAP</T>
      <g opacity={s}>
        <Draw d={`M${CX - 160},700 C${CX - 40},700 ${CX + 20},760 ${CX + 160},800`} k={s} w={5} c="#9AA6BC" />
        <Tile x={CX} y={660} text="DISAPPOINTMENT" k={f(0.7, 0.8)} w={300} />
      </g>
      <Cite text="SELF-DISCREPANCY THEORY · HIGGINS · 1987" />
    </g>
  );
};

/** ambition as a searchlight: it doesn't close the gap, it lights it up */
export const Searchlight: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.15, 0.6, inOut), sw = Math.sin(u * 0.9) * 8;
  return (
    <g>
      <Floor />
      <Star x={1500} y={200} k={1} u={u} label="AMBITION" />
      <g transform={`rotate(${sw} 1500 200)`} opacity={k}>
        <polygon points={`1500,200 ${780},${F} ${1180},${F}`} fill="url(#g2ConeB)" opacity={2.2} />
      </g>
      <rect x={880} y={F - 6} width={260 * k} height={12} rx={6} fill={C.blue2} opacity={0.8} />
      <T x={1010} y={F + 60} s={18} w={800} c={C.blue2} ls={6} o={k}>THE GAP</T>
      <Orb x={620} u={u} />
      <SelfFrame x={380} y={F - 170} k={1} inner={0.5} u={u} />
      <Pill x={CX} y={130} text="MORE AWARE OF IT" o={f(0.6, 0.72, snap)} />
    </g>
  );
};

/* ====================================================================== PART 2: HOW YOUR SELF-IMAGE IS FORMED */

/** fragments fly in from everywhere and assemble into the picture inside the frame: collected, not chosen */
export const Collect: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = 24;
  return (
    <g>
      <Floor />
      <rect x={CX - 170} y={260} width={340} height={420} rx={20} fill={INK} stroke="#fff" strokeWidth={4} />
      {range(n).map((i) => {
        const col = i % 4, row = Math.floor(i / 4), k = f(0.05 + i * 0.025, 0.3 + i * 0.025, inOut);
        const tx = CX - 150 + col * 75 + 2, ty = 280 + row * 65 + 2;
        const sx = CX + Math.cos(i * 2.3) * 900, sy = 480 + Math.sin(i * 1.7) * 520;
        return <rect key={i} x={lerp(sx, tx, k)} y={lerp(sy, ty, k)} width={71} height={61} rx={6} fill={hash(i) > 0.7 ? C.blue3 : C.panel2} stroke={hash(i) > 0.7 ? C.blue2 : C.dim} strokeWidth={1.5} opacity={0.3 + 0.7 * k} transform={`rotate(${(1 - k) * (hash(i + 3) - 0.5) * 120} ${lerp(sx, tx, k) + 35} ${lerp(sy, ty, k) + 30})`} />;
      })}
      <g opacity={f(0.75, 0.9)}><circle cx={CX} cy={430} r={60} fill="url(#mOrbW)" opacity={0.6} /><Glow x={CX} y={430} rx={180} o={0.5} blue={false} /></g>
      <Pill x={CX} y={130} text="COLLECTED, NOT CHOSEN" o={f(0.7, 0.82, snap)} blue />
    </g>
  );
};

/** feedback: remarks from the past get stamped into the frame */
export const Feedback: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const said: [string, string, number][] = [['book', '“NOT A MATHS PERSON”', 0.05], ['chart', '“NOT THE BIG CLIENT”', 0.3]];
  return (
    <g>
      <Floor />
      <SelfFrame x={1360} y={470} w={300} h={380} k={1} inner={0.6 - f(0.2, 0.7) * 0.15} dim={0.3 + f(0.2, 0.7) * 0.3} u={u} />
      {said.map(([ic, s, a], i) => {
        const k = f(a, a + 0.15, snap), fly = f(a + 0.2, a + 0.38, inOut);
        return (
          <g key={s}>
            <g opacity={k} transform={`translate(300 ${320 + i * 260})`}><Box x={-60} y={-60} w={120} h={120} r={20} /><Icon k={ic} x={0} y={0} s={1.6} c="#fff" /></g>
            <g opacity={k * (1 - fly * 0.8)} transform={`translate(${lerp(640, 1360, fly)} ${lerp(320 + i * 260, 420 + i * 60, fly)}) scale(${1 - fly * 0.6})`}><Bubble x={0} y={0} text={s} k={1} left /></g>
          </g>
        );
      })}
      <Pill x={CX} y={130} text="FEEDBACK" o={f(0.02, 0.12, snap)} />
    </g>
  );
};

/** Cooley's looking-glass self: the orb sees itself through a ring of other eyes */
export const LookingGlass: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.5, inOut);
  return (
    <g>
      <Floor />
      <Orb x={520} u={u} />
      <g transform="translate(1260 470)">
        <ellipse rx={210} ry={290} fill={INK} stroke="#fff" strokeWidth={4} />
        <ellipse rx={190} ry={270} fill="url(#rSheen)" opacity={0.8} />
        <g opacity={k} transform="translate(0 110) scale(0.9)"><circle cy={-46} r={38} fill="url(#mOrbW)" opacity={0.55} /></g>
        {range(6).map((i) => { const a = (i / 6) * Math.PI * 2 + u * 0.3; const x = Math.cos(a) * 330, y = Math.sin(a) * 330; return <g key={i} opacity={f(0.2 + i * 0.06, 0.3 + i * 0.06)} transform={`translate(${x} ${y})`}><ellipse rx={34} ry={20} fill={INK} stroke={C.blue2} strokeWidth={2.5} /><circle r={9} fill={C.blue2} /><line x1={0} y1={0} x2={-x * 0.55} y2={-y * 0.55} stroke={C.blue2} strokeOpacity={0.25} strokeWidth={2} /></g>; })}
      </g>
      <Pill x={CX} y={130} text="HOW WE IMAGINE OTHERS SEE US" o={f(0.4, 0.52, snap)} />
      <Cite text="THE LOOKING-GLASS SELF · COOLEY · 1902" o={f(0.1, 0.25)} />
    </g>
  );
};

/** Festinger: no yardstick, so the orb measures itself against the orbs next to it */
export const Compare: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const hs = [0.8, 1.25, 1.0, 1.45, 0.9];
  return (
    <g>
      <Floor />
      {hs.map((s, i) => { const x = 420 + i * 270, me = i === 2; return <g key={i} opacity={f(0.05 + i * 0.05, 0.15 + i * 0.05)}>
        <Orb x={x} u={u + i} s={s} blue={me} dim={me ? 0 : 0.35} />
        <line x1={x - 110} y1={F - 46 * s - 92 * s * 0.42 - 40} x2={x + 110} y2={F - 46 * s - 92 * s * 0.42 - 40} stroke={me ? C.blue2 : '#9AA6BC'} strokeWidth={2} strokeDasharray="6 8" opacity={f(0.35, 0.5)} />
      </g>; })}
      <g opacity={f(0.4, 0.55)}>
        <rect x={280} y={300} width={22} height={F - 300} rx={6} fill="none" stroke="#fff" strokeWidth={2} />
        {range(12).map((i) => <line key={i} x1={280} y1={320 + i * 40} x2={296} y2={320 + i * 40} stroke="#fff" strokeWidth={2} />)}
        <T x={291} y={280} s={16} w={800} c="#9AA6BC" ls={4}>?</T>
      </g>
      <Pill x={CX} y={130} text="NO OBJECTIVE YARDSTICK" o={f(0.3, 0.42, snap)} />
      <Cite text="SOCIAL COMPARISON THEORY · FESTINGER · 1954" o={f(0.1, 0.25)} />
    </g>
  );
};

/** big fish, little pond: the same orb in two ponds; its frame reads it differently */
export const Pond: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const pond = (x: number, small: boolean, k: number) => (
    <g opacity={k}>
      <ellipse cx={x} cy={560} rx={small ? 260 : 330} ry={small ? 150 : 190} fill={INK} stroke="#fff" strokeWidth={3} />
      {range(small ? 5 : 7).map((i) => { const a = u * 0.4 + (i / (small ? 5 : 7)) * Math.PI * 2; const r = small ? 0.35 : 0.7; return <g key={i} transform={`translate(${x + Math.cos(a) * (small ? 180 : 240)} ${560 + Math.sin(a) * (small ? 90 : 120)}) scale(${r})`}><circle r={38} fill="url(#mOrbW)" opacity={0.55} /></g>; })}
      <g transform={`translate(${x} 560) scale(0.55)`}><circle r={92} fill="url(#qGlow)" /><circle r={38} fill="url(#mOrbB)" /></g>
      <SelfFrame x={x} y={250} w={140} h={170} k={f(0.45, 0.6)} inner={small ? 0.85 : 0.4} dim={small ? 0 : 0.6} blue={small} label="" u={u} />
      <T x={x} y={820} s={18} w={800} c={small ? C.blue2 : '#9AA6BC'} ls={5}>{small ? 'SMALL POND · FEELS BIG' : 'BIG POND · FEELS SMALL'}</T>
    </g>
  );
  return (
    <g>
      {pond(560, true, f(0.02, 0.15))}
      {pond(1360, false, f(0.15, 0.3))}
      <Pill x={CX} y={130} text="SAME ABILITY · DIFFERENT SELF-IMAGE" o={f(0.6, 0.72, snap)} blue />
      <Cite text="BIG-FISH-LITTLE-POND EFFECT · MARSH · 1987" o={f(0.1, 0.25)} />
    </g>
  );
};

/** memory isn't neutral: one awkward moment outweighs ten that went fine */
export const Memory: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.35, 0.7, inOut), tilt = 14 * k;
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} 300)`} opacity={f(0, 0.15)}>
        <line x1={0} y1={0} x2={0} y2={F - 300} stroke="#fff" strokeWidth={4} />
        <path d={`M-60,${F - 300} H60`} stroke="#fff" strokeWidth={4} />
        <g transform={`rotate(${-tilt})`}>
          <line x1={-420} y1={0} x2={420} y2={0} stroke="#fff" strokeWidth={4} />
          <g transform="translate(-380 0)"><line x1={0} y1={0} x2={0} y2={120} stroke="#9AA6BC" strokeWidth={2} /><g transform={`rotate(${tilt})`}><rect x={-90} y={120} width={180} height={110} rx={10} fill={C.blue3} stroke={C.blue2} strokeWidth={3} opacity={f(0.05, 0.2)} /><T x={0} y={170} s={15} w={800} c="#fff" ls={2}>THE AWKWARD</T><T x={0} y={196} s={15} w={800} c="#fff" ls={2}>PRESENTATION</T><Glow x={0} y={175} rx={150} o={0.6} /></g></g>
          <g transform="translate(380 0)"><line x1={0} y1={0} x2={0} y2={120} stroke="#9AA6BC" strokeWidth={2} /><g transform={`rotate(${tilt})`}>{range(10).map((i) => <rect key={i} x={-90 + (i % 5) * 37} y={120 + Math.floor(i / 5) * 40} width={32} height={34} rx={5} fill={INK} stroke={C.dim} strokeWidth={2} opacity={f(0.1 + i * 0.02, 0.15 + i * 0.02)} />)}<T x={0} y={235} s={15} w={800} c="#9AA6BC" ls={3}>10 THAT WENT FINE</T></g></g>
        </g>
        <circle r={10} fill="#fff" />
      </g>
      <Pill x={CX} y={130} text="BAD TENDS TO HIT HARDER THAN GOOD" o={f(0.6, 0.72, snap)} />
      <Cite text="BAD IS STRONGER THAN GOOD · BAUMEISTER ET AL. · 2001" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the spotlight effect: the T-shirt wearer guesses half the room noticed; about a quarter did */
export const Tshirt: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), g = f(0.2, 0.4, inOut), r = f(0.55, 0.75, inOut);
  const n = 20, guess = Math.round(n * 0.5 * g), real = Math.round(n * 0.25 * r);
  return (
    <g>
      <Floor />
      <polygon points={`${420 - 60},-20 ${420 + 60},-20 ${420 + 260},${F} ${420 - 260},${F}`} fill="url(#mCone)" opacity={0.9} />
      <Orb x={420} u={u} />
      <g transform={`translate(420 ${F - 92})`}><path d="M-34,-30 l-24,14 l10,20 l12,-6 v34 h72 v-34 l12,6 l10,-20 l-24,-14 q-14,10 -34,10 q-20,0 -34,-10 Z" fill={C.blue} stroke="#fff" strokeWidth={2} /></g>
      {range(n).map((i) => { const x = 820 + (i % 5) * 170, y = 300 + Math.floor(i / 5) * 130; const isG = i < guess && r < 0.5, isR = i < real; return (
        <g key={i} opacity={f(0.02 + i * 0.01, 0.08 + i * 0.01)}>
          <circle cx={x} cy={y} r={26} fill={isR ? 'url(#mOrbB)' : isG ? '#fff' : C.panel2} stroke={C.dim} strokeWidth={1.5} opacity={isG && !isR ? 0.5 : 1} />
          {isR && <circle cx={x} cy={y} r={60} fill="url(#qGlow)" />}
        </g>); })}
      <Counter x={1680} y={330} label="GUESSED" value={`${Math.round(50 * g)}%`} o={f(0.2, 0.3)} />
      <Counter x={1680} y={560} label="ACTUALLY NOTICED" value={`~${Math.round(25 * r)}%`} o={f(0.55, 0.62)} blue />
      <Cite text="THE SPOTLIGHT EFFECT · GILOVICH, MEDVEC & SAVITSKY · 2000" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the picture used as evidence: one past fact becomes a verdict */
export const AsEvidence: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.15, 0.4, inOut), b = f(0.5, 0.75, inOut);
  return (
    <g>
      <Floor />
      <SelfFrame x={420} y={470} k={1} inner={0.5} u={u} />
      <Tile x={900} y={380} text="NEVER RUN ANYTHING" k={a} w={420} />
      <Draw d="M1120,380 L1300,380" k={b} w={4} c="#9AA6BC" />
      <path d="M1300,370 l16,10 l-16,10" fill="none" stroke="#9AA6BC" strokeWidth={4} opacity={b} />
      <g opacity={b} transform={`translate(1530 380) rotate(${-4 * b})`}>
        <rect x={-190} y={-50} width={380} height={100} rx={8} fill={INK} stroke="#fff" strokeWidth={4} />
        <T x={0} y={14} s={34} w={800} c="#fff" ls={6}>NOT A LEADER</T>
      </g>
      <Tile x={900} y={560} text="NEVER EARNED THAT MUCH" k={f(0.55, 0.7)} w={420} dim />
      <Pill x={CX} y={130} text="THE PICTURE BECOMES THE EVIDENCE" o={f(0.75, 0.85, snap)} />
    </g>
  );
};

/** not yet vs not capable: one statement points back at experience, the other forward at a future it can't see */
export const NotYet: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.05, 0.25), b = f(0.4, 0.6);
  return (
    <g>
      <Floor />
      <g opacity={a}>
        <rect x={260} y={300} width={620} height={360} rx={24} fill={INK} stroke={C.blue2} strokeWidth={3} />
        <T x={570} y={380} s={30} w={800} c="#fff">“I HAVEN’T DONE IT YET”</T>
        <T x={570} y={430} s={18} w={800} c={C.blue2} ls={6}>DESCRIBES EXPERIENCE</T>
        <Draw d="M330,560 L810,560" k={f(0.1, 0.35)} w={4} c={C.blue2} />
        {range(5).map((i) => <Dot key={i} x={330 + i * 100} y={560} k={f(0.12 + i * 0.04, 0.2 + i * 0.04)} blue />)}
        <T x={570} y={620} s={16} w={700} c="#9AA6BC" ls={4}>THE PAST · FACTUAL</T>
      </g>
      <g opacity={b}>
        <rect x={1040} y={300} width={620} height={360} rx={24} fill={INK} stroke="#9AA6BC" strokeWidth={3} strokeDasharray="12 10" />
        <T x={1350} y={380} s={30} w={800} c="#fff">“I’M NOT CAPABLE OF IT”</T>
        <T x={1350} y={430} s={18} w={800} c="#9AA6BC" ls={6}>PREDICTS YOUR POTENTIAL</T>
        <Meter x={1140} y={540} v={0.08 * f(0.5, 0.8)} label="EVIDENCE" w={420} blue={false} />
        <T x={1350} y={620} s={16} w={700} c="#9AA6BC" ls={4}>THE FUTURE · A GUESS</T>
      </g>
    </g>
  );
};

/* ====================================================================== PART 3: THE INVISIBLE CEILING */

/** options float upward and dim as they reach a ceiling you can barely see */
export const Ceiling: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), cy = 360, show = 0.15 + 0.85 * f(0.55, 0.8);
  const opts = ['APPLY', 'PITCH', 'RAISE', 'LAUNCH', 'LEAD', 'INVEST'];
  return (
    <g>
      <Floor />
      <line x1={300} y1={cy} x2={1620} y2={cy} stroke={C.blue2} strokeWidth={3} strokeDasharray="4 14" opacity={show} />
      <rect x={300} y={cy - 6} width={1320} height={12} fill="url(#rSweep)" opacity={show} />
      <Orb x={CX} u={u} />
      {opts.map((o, i) => {
        const q = ((u * 0.22 + i / opts.length) % 1), x = 420 + i * 216, y = lerp(F - 160, cy + 40, Math.min(1, q * 1.4));
        const hit = q * 1.4 > 1;
        return <g key={o} opacity={f(0.02, 0.12) * (hit ? 1 - (q * 1.4 - 1) * 2 : 1)}><Tile x={x} y={y} text={o} k={1} w={160} dim={hit} /></g>;
      })}
      <Pill x={CX} y={130} text="A LITTLE LESS LIKE YOU" o={f(0.6, 0.72, snap)} />
    </g>
  );
};

/** the application never sent; the price quietly marked down */
export const Apply: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), hov = f(0.1, 0.35, inOut), back = f(0.4, 0.6, inOut), pr = f(0.6, 0.85, inOut);
  const cx = lerp(1000, 720, hov) + back * 260, cy = lerp(700, 640, hov) + back * 120;
  const price = Math.round(lerp(1200, 600, pr) / 10) * 10;
  return (
    <g>
      <Floor />
      <g transform="translate(560 470)">
        <rect x={-260} y={-250} width={520} height={480} rx={22} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={-220} y={-190} s={18} w={800} c={C.blue2} ls={5} a="start">APPLICATION</T>
        {range(4).map((i) => <rect key={i} x={-220} y={-150 + i * 64} width={440} height={44} rx={8} fill="none" stroke={C.dim} strokeWidth={2} />)}
        <rect x={0} y={140} width={220} height={60} rx={30} fill={C.blue} opacity={0.85 + 0.15 * Math.sin(u * 4)} />
        <T x={110} y={178} s={20} w={800} c="#fff" ls={4}>SUBMIT</T>
      </g>
      <path d={`M${cx},${cy} l0,40 l11,-11 l9,20 l8,-4 l-9,-19 l16,0 Z`} fill="#fff" stroke={INK} strokeWidth={2} />
      <g transform="translate(1360 470)" opacity={f(0.5, 0.62)}>
        <rect x={-230} y={-150} width={460} height={300} rx={22} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={0} y={-80} s={18} w={800} c="#9AA6BC" ls={6}>YOUR QUOTE</T>
        <T x={0} y={30} s={96} w={800} c="#fff">£{price.toLocaleString('en-GB')}</T>
        <Draw d="M-150,80 L150,80" k={pr} w={3} c="#9AA6BC" />
        <T x={0} y={120} s={16} w={700} c="#9AA6BC" ls={4} o={pr}>CHARGING PROPERLY FELT LIKE PRETENDING</T>
      </g>
    </g>
  );
};

/** the ambitious project: the orb walks the path, meets the first unfamiliar block, turns back; the path fades behind it */
export const Abandon: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), go = f(0.05, 0.45, inOut), back = f(0.6, 0.95, inOut);
  const ox = lerp(320, 1020, go) - back * 600;
  return (
    <g>
      <Floor />
      {range(9).map((i) => { const x = 320 + i * 150; return <rect key={i} x={x - 60} y={F - 14} width={120} height={14} rx={4} fill={C.blue2} opacity={(i < 5 ? 0.7 : 0.25) * (1 - back * (i / 9))} />; })}
      <g transform="translate(1180 0)" opacity={f(0.3, 0.42)}>
        <rect x={-80} y={F - 200} width={160} height={200} rx={14} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={0} y={F - 70} s={110} w={800} c="#fff">?</T>
        <T x={0} y={F - 230} s={16} w={800} c="#9AA6BC" ls={5}>FIRST UNFAMILIAR PROBLEM</T>
      </g>
      <Flag x={1600} k={f(0, 0.15)} label="THE AMBITIOUS PROJECT" />
      <Orb x={ox} u={u} dim={back * 0.4} />
      <Pill x={CX} y={130} text="“IT WAS NEVER REALLY FOR ME”" o={f(0.72, 0.84, snap)} />
    </g>
  );
};
const Flag: React.FC<{x: number; k: number; label: string}> = ({x, k, label}) => (
  <g opacity={k}><line x1={x} y1={F} x2={x} y2={F - 300} stroke="#fff" strokeWidth={4} /><path d={`M${x},${F - 300} l120,36 l-120,36 Z`} fill={C.blue} /><Glow x={x + 40} y={F - 264} rx={140} o={0.5} /><T x={x} y={F + 50} s={16} w={800} c={C.blue2} ls={5}>{label}</T></g>
);

/** fear of failure: arrows go to the safe target, not the stretching one */
export const Avoid: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const target = (x: number, y: number, r: number, blue: boolean, label: string) => (
    <g opacity={f(0.02, 0.15)}>
      {range(3).map((i) => <circle key={i} cx={x} cy={y} r={r * (1 - i * 0.3)} fill="none" stroke={blue ? C.blue2 : '#9AA6BC'} strokeWidth={3} />)}
      <circle cx={x} cy={y} r={r * 0.12} fill={blue ? C.blue2 : '#9AA6BC'} />
      {blue && <Glow x={x} y={y} rx={r * 1.8} o={0.5} />}
      <T x={x} y={y + r + 46} s={18} w={800} c={blue ? C.blue2 : '#9AA6BC'} ls={6}>{label}</T>
    </g>
  );
  return (
    <g>
      <Floor />
      {target(1420, 300, 140, true, 'A GOAL THAT STRETCHES')}
      {target(1180, 640, 90, false, 'A GOAL THAT PROTECTS')}
      <Orb x={360} u={u} />
      {range(4).map((i) => { const k = f(0.25 + i * 0.15, 0.4 + i * 0.15, inOut); const x = lerp(420, 1180 + (hash(i) - 0.5) * 40, k), y = lerp(F - 60, 640 + (hash(i + 2) - 0.5) * 40, k) - Math.sin(k * Math.PI) * 140; return k > 0 ? <g key={i}><circle cx={x} cy={y} r={7} fill="#fff" /><line x1={x} y1={y} x2={x - 30} y2={y + 6} stroke="#fff" strokeWidth={3} /></g> : null; })}
      <Cite text="APPROACH–AVOIDANCE MOTIVATION · ELLIOT & CHURCH · 1997" o={f(0.1, 0.25)} />
    </g>
  );
};

/** self-handicapping: the orb builds its excuse before the test; the failure hits the excuse, not the orb */
export const Handicap: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), wall = f(0.15, 0.4, inOut), shot = f(0.5, 0.75, inOut);
  return (
    <g>
      <Floor />
      <Orb x={460} u={u} />
      {range(6).map((i) => { const k = clamp(wall * 6 - i); return <rect key={i} x={700 + (i % 2) * 70} y={F - 60 - Math.floor(i / 2) * 60} width={130} height={56} rx={6} fill={INK} stroke="#fff" strokeWidth={2.5} opacity={k} transform={`translate(0 ${(1 - k) * -80})`} />; })}
      <T x={770} y={F - 220} s={16} w={800} c="#fff" ls={4} o={wall}>THE EXCUSE</T>
      <Tile x={770} y={F - 290} text="“DIDN’T PREPARE”" k={f(0.35, 0.45)} w={300} />
      <g transform="translate(1440 470)" opacity={f(0.05, 0.15)}><rect x={-120} y={-150} width={240} height={300} rx={18} fill={INK} stroke={C.blue2} strokeWidth={3} /><T x={0} y={-90} s={18} w={800} c={C.blue2} ls={5}>THE TEST</T>{range(4).map((i) => <rect key={i} x={-80} y={-50 + i * 44} width={160} height={14} rx={7} fill={C.dim} />)}</g>
      {shot > 0 && shot < 1 && <circle cx={lerp(1300, 860, shot)} cy={lerp(470, F - 120, shot)} r={14} fill="#9AA6BC" />}
      <g opacity={f(0.75, 0.85)}><circle cx={860} cy={F - 120} r={40} fill="url(#mHalo)" /></g>
      <Pill x={CX} y={130} text="FAILURE SAYS NOTHING ABOUT YOU" o={f(0.75, 0.85, snap)} />
      <Cite text="SELF-HANDICAPPING · BERGLAS & JONES · 1978" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the self-image under glass: protected, so no new information ever reaches it */
export const Untested: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <SelfFrame x={CX} y={460} k={1} inner={0.5} u={u} />
      <rect x={CX - 190} y={230} width={380} height={F - 230} rx={10} fill={C.blue} fillOpacity={0.05} stroke={C.blue2} strokeWidth={3} />
      <rect x={CX - 190} y={230} width={380} height={F - 230} rx={10} fill="url(#rSheen)" />
      <g transform={`translate(${CX} 230)`} opacity={f(0.1, 0.25)}><rect x={-34} y={-18} width={68} height={56} rx={10} fill={INK} stroke="#fff" strokeWidth={3} /><path d="M-20,-18 v-18 a20,20 0 0 1 40,0 v18" fill="none" stroke="#fff" strokeWidth={3} /></g>
      {range(8).map((i) => { const q = ((u * 0.45 + i / 8) % 1), side = i % 2 ? 1 : -1, y = 300 + (i * 67) % 460; const x = CX + side * lerp(820, 200, Math.min(1, q * 2)) + side * Math.max(0, q * 2 - 1) * 500; return <g key={i} opacity={Math.sin(q * Math.PI) * f(0.15, 0.3)}><rect x={x - 22} y={y - 16} width={44} height={32} rx={6} fill={INK} stroke={C.blue2} strokeWidth={2} /><Check x={x} y={y} k={1} s={0.5} c={C.blue2} /></g>; })}
      <Pill x={CX} y={130} text="NEVER TESTED · NEVER UPDATED" o={f(0.45, 0.58, snap)} />
    </g>
  );
};

/** small decisions add up: three small chips build two diverging paths */
export const SmallCost: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.35, 0.95, inOut);
  const chips = ['AVOIDED APPLICATION', 'UNDERPRICED INVOICE', 'ABANDONED PROJECT'];
  const X = (q: number) => 520 + q * 1100;
  const up = range(41).filter((i) => i / 40 <= k).map((i) => `${X(i / 40)},${F - 120 - 420 * Math.pow(i / 40, 1.6)}`).join(' ');
  const flat = range(41).filter((i) => i / 40 <= k).map((i) => `${X(i / 40)},${F - 120 - 90 * (i / 40)}`).join(' ');
  return (
    <g>
      <Floor />
      {chips.map((c, i) => <Tile key={c} x={300} y={330 + i * 110} text={c} k={f(0.03 + i * 0.08, 0.12 + i * 0.08)} w={360} s={15} dim />)}
      <polyline points={up} fill="none" stroke={C.blue2} strokeWidth={4} strokeDasharray="10 10" opacity={0.7} />
      <polyline points={flat} fill="none" stroke="#fff" strokeWidth={5} />
      <T x={X(k) + 20} y={F - 120 - 420 * Math.pow(k, 1.6)} s={16} w={800} c={C.blue2} ls={4} a="start" o={f(0.7, 0.8)}>WHAT IT COULD HAVE BUILT</T>
      <T x={X(k) + 20} y={F - 120 - 90 * k + 6} s={16} w={800} c="#fff" ls={4} a="start" o={f(0.7, 0.8)}>CAREER · BUSINESS · SAVINGS</T>
      <Pill x={CX} y={130} text="SMALL DECISIONS, ADDED UP" o={f(0.4, 0.52, snap)} />
    </g>
  );
};

/** confidence is one input among many: skill, money, timing, network, luck */
export const Factors: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const nodes: [string, string][] = [['SKILL', 'skill'], ['MONEY', 'wallet'], ['TIMING', 'cal'], ['WHO YOU KNOW', 'phone'], ['LUCK', 'diamond'], ['CONFIDENCE', 'shield']];
  return (
    <g>
      <Floor o={0.4} />
      <g transform="translate(960 480)">
        <circle r={120} fill="url(#qGlow)" opacity={0.8} />
        <circle r={64} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={0} y={8} s={18} w={800} c="#fff" ls={4}>OUTCOME</T>
      </g>
      {nodes.map(([l, ic], i) => { const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2 + u * 0.08; const x = 960 + Math.cos(a) * 470, y = 480 + Math.sin(a) * 270; const k = f(0.04 + i * 0.07, 0.16 + i * 0.07); return <g key={l}><Flow x1={x} y1={y} x2={960} y2={480} u={u + i} k={k} n={3} /><Node x={x} y={y} label={l} k={k} r={56} ic={ic} blue={l === 'CONFIDENCE'} /></g>; })}
      <Pill x={CX} y={130} text="NOT A MAGIC INGREDIENT" o={f(0.55, 0.68, snap)} />
    </g>
  );
};

/** self-esteem up, performance flat: the arrow labelled CAUSES gets crossed out */
export const Esteem: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.1, 0.45, inOut);
  return (
    <g>
      <Floor />
      <g transform="translate(640 0)">
        <rect x={-80} y={F - 460 * a} width={160} height={460 * a} rx={12} fill="url(#qBlueV)" />
        <Glow x={0} y={F - 460 * a} rx={160} o={0.5 * a} />
        <T x={0} y={F + 50} s={18} w={800} c={C.blue2} ls={5}>SELF-ESTEEM</T>
      </g>
      <g transform="translate(1280 0)">
        <rect x={-80} y={F - 220} width={160} height={220} rx={12} fill={C.dim} />
        <T x={0} y={F + 50} s={18} w={800} c="#9AA6BC" ls={5}>PERFORMANCE</T>
      </g>
      <Draw d="M760,380 C900,300 1060,300 1190,500" k={f(0.4, 0.6)} w={4} c="#fff" />
      <Tile x={960} y={290} text="CAUSES?" k={f(0.5, 0.6)} w={200} cross />
      <Pill x={CX} y={130} text="LITTLE EVIDENCE IT CAUSES BETTER PERFORMANCE" o={f(0.7, 0.8, snap)} />
      <Cite text="BAUMEISTER, CAMPBELL, KRUEGER & VOHS · 2003 · REVIEW" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the narrower claim: the old frame stands in the doorway, blocking the attempt */
export const Narrow: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), slide = f(0.6, 0.9, inOut);
  return (
    <g>
      <Floor />
      <g transform="translate(1180 0)">
        <rect x={-150} y={F - 420} width={300} height={420} rx={10} fill={INK} stroke="#fff" strokeWidth={4} />
        <rect x={-130} y={F - 400} width={260} height={400} fill="url(#g2ConeB)" opacity={3} />
        <T x={0} y={F - 450} s={18} w={800} c={C.blue2} ls={6}>THE ATTEMPT</T>
        {range(5).map((i) => <rect key={i} x={-90 + i * 40} y={F - 40 - (i + 1) * 46 * f(0.2, 0.5)} width={30} height={(i + 1) * 46 * f(0.2, 0.5)} rx={4} fill={C.blue2} opacity={0.6} />)}
      </g>
      <SelfFrame x={1180 - slide * 420} y={F - 200} w={260} h={330} k={1} inner={0.5} u={u} label="OUT OF DATE" />
      <Orb x={520} u={u} />
      <Pill x={CX} y={130} text="IT CAN STOP THE ATTEMPT" o={f(0.3, 0.42, snap)} />
    </g>
  );
};

/* ====================================================================== PART 4: WHEN YOUR ABILITIES OUTGROW YOUR IDENTITY */

/** the orb grows; its frame stays the same size, the picture inside stays small */
export const Outgrow: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), g = f(0.1, 0.85, inOut);
  return (
    <g>
      <Floor />
      <Orb x={720} u={u} s={1 + g * 1.3} blue={g > 0.5} />
      <SelfFrame x={1300} y={F - 190} k={1} inner={0.5} dim={0.5} u={u} />
      <Counter x={720} y={200} label="CAPABILITY" value={`×${(1 + g * 1.3).toFixed(1)}`} o={f(0.1, 0.2)} blue />
      <Counter x={1300} y={200} label="SELF-IMAGE" value="×1.0" o={f(0.3, 0.4)} />
    </g>
  );
};

/** five years in a line: skills pile up; the frame still shows day one */
export const Career: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.8, lin);
  const skills: [string, string][] = [['skill', 'HARD PROBLEMS SOLVED'], ['phone', 'DIFFICULT CLIENTS'], ['chart', 'RESULTS DELIVERED'], ['gear', 'SYSTEMS BUILT']];
  return (
    <g>
      <Floor />
      <line x1={300} y1={F - 40} x2={1300} y2={F - 40} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
      {range(5).map((i) => <g key={i}><Dot x={340 + i * 230} y={F - 40} k={clamp(k * 5 - i)} blue /><T x={340 + i * 230} y={F + 10} s={16} w={800} c="#9AA6BC" ls={4}>YEAR {i + 1}</T></g>)}
      <Orb x={lerp(340, 1260, k)} y={F - 60} u={u} s={0.7 + k * 0.6} blue />
      {skills.map(([ic, l], i) => <Tile key={l} x={620 + (i % 2) * 460} y={300 + Math.floor(i / 2) * 100} text={l} k={f(0.15 + i * 0.15, 0.25 + i * 0.15, snap)} check w={420} s={16} />)}
      <SelfFrame x={1600} y={460} w={220} h={280} k={f(0.55, 0.7)} inner={0.4} dim={0.6} label="STILL DAY ONE" u={u} />
    </g>
  );
};

/** self-efficacy: each completed step fills the belief meter */
export const Mastery: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.85, lin), n = 5, step = Math.min(n, Math.floor(k * (n + 0.99)));
  return (
    <g>
      <Floor />
      {range(n).map((i) => <rect key={i} x={460 + i * 170} y={F - (i + 1) * 70} width={170} height={(i + 1) * 70} fill={INK} stroke={i < step ? C.blue2 : '#fff'} strokeWidth={2.5} />)}
      <Orb x={545 + Math.max(0, step - 1) * 170} y={F - Math.max(1, step) * 70} u={u} s={0.8} blue hop={0.3} />
      {range(step).map((i) => <Check key={i} x={545 + i * 170} y={F - (i + 1) * 70 + 36} k={1} s={0.9} c={C.blue2} />)}
      <Meter x={1360} y={420} v={step / n} label="SELF-EFFICACY" w={380} />
      <T x={1550} y={500} s={18} w={700} c="#9AA6BC" ls={3}>BELIEF IN YOUR ABILITY TO DO IT</T>
      <Pill x={CX} y={130} text="MASTERY EXPERIENCE: DOING IT, AND SEEING THAT YOU DID" o={f(0.45, 0.58, snap)} blue />
      <Cite text="SELF-EFFICACY · BANDURA · 1977" o={f(0.1, 0.25)} />
    </g>
  );
};

/** successes fly towards the evidence frame and get deflected: LUCK, TIMING, OTHER PEOPLE */
export const Discount: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const labels = ['LUCK', 'TIMING', 'OTHER PEOPLE'];
  return (
    <g>
      <Floor />
      <Orb x={380} u={u} blue />
      <g transform="translate(1460 470)"><rect x={-150} y={-200} width={300} height={400} rx={18} fill={INK} stroke="#fff" strokeWidth={3} strokeDasharray="12 10" /><T x={0} y={-230} s={18} w={800} c="#9AA6BC" ls={6}>EVIDENCE</T><T x={0} y={10} s={22} w={700} c={C.dim} ls={4}>EMPTY</T></g>
      {labels.map((l, i) => {
        const a = 0.1 + i * 0.25, k = f(a, a + 0.18, inOut), dv = f(a + 0.18, a + 0.3, inOut);
        const x = lerp(460, 1150, k) + dv * 60, y = lerp(F - 120, 330 + i * 140, k) - dv * 220 + Math.sin(k * Math.PI) * -80;
        return <g key={l}><g opacity={k > 0 ? 1 - dv : 0}><Tile x={x} y={y} text="SUCCESS" k={1} w={180} check /></g><Tile x={1150} y={330 + i * 140} text={l} k={f(a + 0.15, a + 0.22, snap)} w={240} dim /></g>;
      })}
      <Pill x={CX} y={130} text="IF YOU DON’T COUNT IT, IT DOESN’T LAND" o={f(0.85, 0.95, snap)} />
    </g>
  );
};

/** the impostor phenomenon: the orb under a spotlight, its own shadow whispering "found out?" */
export const Impostor: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <polygon points={`${CX - 60},-20 ${CX + 60},-20 ${CX + 300},${F} ${CX - 300},${F}`} fill="url(#mCone)" opacity={f(0, 0.2)} />
      <rect x={CX - 170} y={F - 90} width={340} height={90} rx={8} fill={INK} stroke="#fff" strokeWidth={3} />
      <T x={CX} y={F - 36} s={16} w={800} c="#9AA6BC" ls={5}>HIGH ACHIEVER</T>
      <Orb x={CX} y={F - 90} u={u} blue />
      <g opacity={f(0.25, 0.5) * 0.6} transform={`translate(${CX + 260 + Math.sin(u) * 10} ${F})`}><ellipse rx={130} ry={14} fill="#000" opacity={0.6} /><circle cy={-46} r={38} fill={C.dim} opacity={0.6} /></g>
      <Bubble x={CX + 420} y={F - 300} text="“WHAT IF THEY FIND OUT?”" k={f(0.4, 0.55)} left />
      <Tile x={CX - 460} y={360} text="UNDESERVED" k={f(0.55, 0.65)} w={260} dim />
      <Cite text="THE IMPOSTOR PHENOMENON · CLANCE & IMES · 1978" o={f(0.1, 0.25)} />
    </g>
  );
};

/** 9% to 82%: study estimates scatter along a range; not a diagnosis */
export const Range: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), X = (v: number) => 360 + v * 12;
  const ests = [9, 14, 20, 24, 30, 33, 39, 43, 47, 52, 56, 62, 66, 71, 76, 82];
  return (
    <g>
      <Floor o={0.3} />
      <line x1={X(0)} y1={540} x2={X(100)} y2={540} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
      {[0, 25, 50, 75, 100].map((v) => <T key={v} x={X(v)} y={590} s={16} w={700} c="#9AA6BC">{v}%</T>)}
      <rect x={X(9)} y={528} width={(X(82) - X(9)) * f(0.4, 0.7, inOut)} height={24} rx={12} fill={C.blue} opacity={0.3} />
      {ests.map((v, i) => <g key={v} opacity={f(0.05 + i * 0.022, 0.1 + i * 0.022)}><circle cx={X(v)} cy={540 - 50 - (i % 3) * 40} r={11} fill={C.blue2} /><line x1={X(v)} y1={540 - 50 - (i % 3) * 40} x2={X(v)} y2={540} stroke={C.blue2} strokeOpacity={0.4} strokeWidth={2} /></g>)}
      <Counter x={X(9)} y={650} label="LOWEST" value="9%" o={f(0.4, 0.5)} />
      <Counter x={X(82)} y={650} label="HIGHEST" value="82%" o={f(0.45, 0.55)} blue />
      <Pill x={CX} y={300} text="DEPENDS ON HOW IT’S MEASURED" o={f(0.6, 0.7, snap)} />
      <Pill x={CX} y={130} text="A PATTERN OF FEELINGS · NOT A DIAGNOSIS" o={f(0.02, 0.15, snap)} blue />
      <Cite text="BRAVATA ET AL. · 2020 · SYSTEMATIC REVIEW" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the discount: an achievement card gets marked down before it's filed */
export const MarkDown: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.05, 0.3, inOut), st = f(0.35, 0.5, out), fl = f(0.65, 0.95, inOut);
  const val = Math.round(lerp(100, 20, st));
  return (
    <g>
      <Floor />
      <g transform="translate(1520 560)" opacity={f(0.02, 0.15)}><rect x={-160} y={-120} width={320} height={260} rx={14} fill={INK} stroke="#fff" strokeWidth={3} /><rect x={-120} y={-150} width={140} height={40} rx={10} fill={INK} stroke="#fff" strokeWidth={3} /><T x={0} y={180} s={16} w={800} c="#9AA6BC" ls={5}>FILED AS EVIDENCE</T></g>
      <g transform={`translate(${lerp(lerp(400, 860, a), 1520, fl)} ${lerp(460, 560, fl)}) scale(${1 - fl * 0.6})`}>
        <rect x={-210} y={-130} width={420} height={260} rx={18} fill={INK} stroke={C.blue2} strokeWidth={3} />
        <T x={0} y={-60} s={18} w={800} c={C.blue2} ls={5}>ACHIEVEMENT</T>
        <T x={0} y={40} s={96} w={800} c="#fff">{val}%</T>
        <g opacity={st} transform={`rotate(-12) scale(${1.3 - st * 0.3})`}><rect x={-150} y={60} width={300} height={56} rx={6} fill="none" stroke="#9AA6BC" strokeWidth={4} /><T x={0} y={98} s={26} w={800} c="#9AA6BC" ls={6}>MARKED DOWN</T></g>
      </g>
      <Pill x={CX} y={130} text="THE COMMON THREAD IS A DISCOUNT" o={f(0.3, 0.42, snap)} />
    </g>
  );
};

/** visibility: as the orb grows, the eyes multiply; the frame stays years behind */
export const Exposure: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), g = f(0.05, 0.6, inOut), n = Math.floor(g * 14);
  return (
    <g>
      <Floor />
      <polygon points={`${CX - 60},-20 ${CX + 60},-20 ${CX + 200 + g * 220},${F} ${CX - 200 - g * 220},${F}`} fill="url(#mCone)" />
      <Orb x={CX} u={u} s={1 + g * 0.7} blue />
      {range(n).map((i) => { const a = (i / 14) * Math.PI * 2 + 0.3, x = CX + Math.cos(a) * 600, y = 460 + Math.sin(a) * 300; return <g key={i} transform={`translate(${x} ${y})`} opacity={0.8}><ellipse rx={30} ry={17} fill={INK} stroke="#9AA6BC" strokeWidth={2} /><circle r={7} fill="#9AA6BC" cx={(CX - x) * 0.01} cy={(F - 100 - y) * 0.01} /></g>; })}
      <SelfFrame x={260} y={F - 170} w={180} h={230} k={1} inner={0.4} dim={0.6} label="YEARS BEHIND" u={u} />
      <Pill x={CX} y={130} text="PROGRESS THAT FEELS LIKE EXPOSURE" o={f(0.6, 0.72, snap)} />
    </g>
  );
};

/* ====================================================================== PART 5: THE AMBITION–IDENTITY CONFLICT */

/** the goal asks for one set of behaviours; the self-image supports another; the pieces don't meet */
export const TwoSets: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), m = f(0.45, 0.75, inOut);
  const need = ['DECIDE', 'PITCH', 'LEAD'], have = ['WAIT', 'READ', 'PLAY SAFE'];
  return (
    <g>
      <Floor />
      <Star x={1480} y={250} k={1} u={u} label="THE GOAL" />
      <SelfFrame x={440} y={F - 190} w={220} h={280} k={1} inner={0.5} u={u} />
      {need.map((s, i) => <Tile key={s} x={lerp(1480, 1120, m)} y={410 + i * 90} text={s} k={f(0.05 + i * 0.08, 0.15 + i * 0.08)} w={220} blue />)}
      {have.map((s, i) => <Tile key={s} x={lerp(440, 800, m)} y={410 + i * 90} text={s} k={f(0.2 + i * 0.08, 0.3 + i * 0.08)} w={220} dim />)}
      {m > 0.9 && range(3).map((i) => <T key={i} x={CX} y={420 + i * 90} s={26} w={800} c="#9AA6BC">≠</T>)}
      <Pill x={CX} y={130} text="ONE SET OF BEHAVIOURS · ANOTHER SELF-IMAGE" o={f(0.75, 0.85, snap)} />
    </g>
  );
};

/** financial independence: the reading pile grows, the income machine stays dark */
export const Reading: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = Math.floor(f(0.05, 0.9, lin) * 12);
  const steps = ['PRICE', 'SELL', 'RISK A LITTLE'];
  return (
    <g>
      <Floor />
      {range(n).map((i) => <rect key={i} x={400 + (hash(i) - 0.5) * 30} y={F - 34 - i * 34} width={220} height={30} rx={4} fill={INK} stroke={i % 3 ? '#fff' : C.blue2} strokeWidth={2} />)}
      <T x={510} y={F - 34 * n - 30} s={16} w={800} c="#9AA6BC" ls={5}>STILL READING</T>
      <Orb x={760} u={u} />
      <g transform="translate(1340 0)">
        <rect x={-260} y={F - 400} width={520} height={400} rx={22} fill={INK} stroke={C.dim} strokeWidth={3} />
        <T x={0} y={F - 430} s={18} w={800} c="#9AA6BC" ls={6}>AN INCOME OF YOUR OWN</T>
        {steps.map((s, i) => <Tile key={s} x={0} y={F - 320 + i * 100} text={s} k={1} w={300} dim />)}
      </g>
    </g>
  );
};

/** leadership: the READY meter never quite fills while the calendar flips */
export const Ready: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), v = 0.62 + 0.16 * Math.sin(u * 1.7) * Math.sin(u * 0.6);
  const months = ['JAN', 'MAR', 'JUN', 'SEP', 'DEC', 'JAN'];
  const mi = Math.min(5, Math.floor(f(0.05, 0.95, lin) * 6));
  return (
    <g>
      <Floor />
      <g transform="translate(1340 0)" opacity={f(0, 0.12)}>
        <rect x={-150} y={F - 420} width={300} height={420} rx={10} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={0} y={F - 450} s={18} w={800} c={C.blue2} ls={6}>JUDGEMENT, IN PUBLIC</T>
        <circle cx={100} cy={F - 210} r={9} fill="#fff" />
      </g>
      <Orb x={860} u={u} />
      <Meter x={560} y={360} v={v} label="FEELING READY" w={560} />
      <line x1={560 + 560 * 0.9} y1={340} x2={560 + 560 * 0.9} y2={396} stroke="#fff" strokeWidth={3} />
      <T x={560 + 560 * 0.9} y={330} s={14} w={800} c="#fff" ls={3}>READY</T>
      <g transform="translate(360 470)"><rect x={-90} y={-100} width={180} height={200} rx={14} fill={INK} stroke="#fff" strokeWidth={3} /><rect x={-90} y={-100} width={180} height={46} rx={14} fill={C.blue} /><T x={0} y={40} s={52} w={800} c="#fff">{months[mi]}</T></g>
      <Pill x={CX} y={130} text="WAITING TO FEEL READY" o={f(0.5, 0.62, snap)} />
    </g>
  );
};

/** the beginner dip: the orb walks into the clumsy stretch and turns back, again and again */
export const Beginner: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const X = (q: number) => 360 + q * 1200, Y = (q: number) => 560 - 200 * q + 260 * Math.exp(-Math.pow((q - 0.3) / 0.13, 2)) * 1;
  const curve = range(81).map((i) => `${X(i / 80)},${Y(i / 80)}`).join(' ');
  const loops = 3, cyc = (u / (d / loops)) % 1, q = 0.05 + 0.28 * Math.sin(cyc * Math.PI);
  return (
    <g>
      <polyline points={curve} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={4} strokeDasharray="2 0" />
      <ellipse cx={X(0.3)} cy={Y(0.3) + 30} rx={180} ry={60} fill={C.blue} opacity={0.1} />
      <T x={X(0.3)} y={Y(0.3) + 110} s={18} w={800} c="#9AA6BC" ls={5}>THE CLUMSY STRETCH</T>
      <T x={X(0.95)} y={Y(0.95) - 50} s={18} w={800} c={C.blue2} ls={5}>REAL SKILL</T>
      <Glow x={X(0.95)} y={Y(0.95)} rx={140} o={0.6} />
      {range(3).map((i) => <g key={i} opacity={0.15 + i * 0.1}><circle cx={X(0.05 + 0.25 * Math.sin(((cyc + i * 0.08) % 1) * Math.PI))} cy={Y(0.05 + 0.25 * Math.sin(((cyc + i * 0.08) % 1) * Math.PI)) - 40} r={30} fill="url(#mOrbW)" /></g>)}
      <Orb x={X(q)} y={Y(q) + 6} u={u} s={0.8} />
      <Counter x={1560} y={760} label="RETREATS" value={String(1 + Math.floor(u / (d / loops)))} o={f(0.2, 0.3)} />
    </g>
  );
};

/** a big glowing future judged through a small frame held up to it */
export const SmallPast: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.15, 0.55, inOut);
  return (
    <g>
      <Floor />
      <g transform="translate(1260 430)"><circle r={260} fill="url(#qGlow)" /><circle r={170} fill="none" stroke={C.blue2} strokeWidth={4} /><circle r={120} fill="url(#mOrbB)" opacity={0.85} /><T x={0} y={330} s={18} w={800} c={C.blue2} ls={6}>THE FUTURE YOU WANT</T></g>
      <SelfFrame x={lerp(500, 980, a)} y={lerp(F - 170, 430, a)} w={200} h={250} k={1} inner={0.45} u={u} label="AN IDENTITY BUILT FOR A SMALLER PAST" />
      <Orb x={360} u={u} />
      <Pill x={CX} y={130} text="NOT A LACK OF AMBITION" o={f(0.05, 0.18, snap)} blue />
    </g>
  );
};

/** Wood & Bandura 1989: one simulation, two framings of ability */
export const Sim: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const grp = (x: number, label: string, blue: boolean, k: number) => (
    <g opacity={k}>
      <rect x={x - 300} y={300} width={600} height={360} rx={22} fill={INK} stroke={blue ? C.blue2 : '#9AA6BC'} strokeWidth={3} />
      <T x={x} y={360} s={20} w={800} c={blue ? C.blue2 : '#9AA6BC'} ls={5}>{label}</T>
      {range(3).map((i) => <rect key={i} x={x - 240 + i * 170} y={400} width={140} height={90} rx={10} fill="none" stroke={C.dim} strokeWidth={2} />)}
      {range(3).map((i) => <polyline key={i} points={range(8).map((j) => `${x - 230 + i * 170 + j * 17},${470 - hash(i * 9 + j) * 50}`).join(' ')} fill="none" stroke={blue ? C.blue2 : '#9AA6BC'} strokeWidth={2} />)}
      {range(5).map((i) => <g key={i} transform={`translate(${x - 200 + i * 100} 600) scale(0.32)`}><circle cy={-46} r={38} fill={blue ? 'url(#mOrbB)' : 'url(#mOrbW)'} /></g>)}
    </g>
  );
  return (
    <g>
      <Floor o={0.4} />
      {grp(560, '“IT MEASURES YOUR ABILITY”', false, f(0.1, 0.25))}
      {grp(1360, '“IT’S A SKILL YOU DEVELOP”', true, f(0.35, 0.5))}
      <Pill x={CX} y={130} text="A COMPLEX BUSINESS SIMULATION" o={f(0.02, 0.14, snap)} />
      <Cite text="WOOD & BANDURA · 1989 · JOURNAL OF PERSONALITY AND SOCIAL PSYCHOLOGY" o={f(0.1, 0.25)} />
    </g>
  );
};

/** the result: as the task gets harder, the fixed group's line falls, the skill group's climbs */
export const SimResult: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.8, inOut);
  const X = (q: number) => 420 + q * 1080;
  const a = (q: number) => 500 + 180 * q, b = (q: number) => 500 - 220 * q;
  const ln = (fn: (q: number) => number) => range(41).filter((i) => i / 40 <= k).map((i) => `${X(i / 40)},${fn(i / 40)}`).join(' ');
  return (
    <g>
      <line x1={400} y1={760} x2={1520} y2={760} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
      <T x={960} y={810} s={16} w={800} c="#9AA6BC" ls={5}>THE TASK GETS HARDER →</T>
      <polyline points={ln(a)} fill="none" stroke="#9AA6BC" strokeWidth={5} />
      <polyline points={ln(b)} fill="none" stroke={C.blue2} strokeWidth={6} />
      <circle cx={X(k)} cy={b(k)} r={12} fill="#fff" /><Glow x={X(k)} y={b(k)} rx={90} o={0.6} />
      <circle cx={X(k)} cy={a(k)} r={10} fill="#9AA6BC" />
      <T x={X(k) - 10} y={b(k) - 34} s={16} w={800} c={C.blue2} ls={4} a="end" o={f(0.3, 0.4)}>SKILL: CONFIDENCE HELD, KEPT IMPROVING</T>
      <T x={X(k) - 10} y={a(k) + 44} s={16} w={800} c="#9AA6BC" ls={4} a="end" o={f(0.3, 0.4)}>FIXED: LOST FAITH, PERFORMANCE FELL</T>
      <Cite text="WOOD & BANDURA · 1989" o={f(0.1, 0.25)} />
    </g>
  );
};

/** growth mindset, honestly: small average effects; the story still steers the response */
export const Mindset: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.4, inOut);
  return (
    <g>
      <Floor o={0.4} />
      <g transform="translate(620 0)">
        <line x1={-260} y1={680} x2={260} y2={680} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />
        <rect x={-260} y={640} width={520 * 0.08 * k} height={40} rx={6} fill={C.blue2} />
        <T x={-260} y={620} s={16} w={800} c="#9AA6BC" ls={4} a="start">AVERAGE EFFECT IN LARGE TRIALS</T>
        <T x={0} y={760} s={30} w={800} c="#fff" o={f(0.3, 0.4)}>SMALL</T>
      </g>
      <g transform="translate(1240 420)" opacity={f(0.45, 0.6)}>
        <Box x={-200} y={-90} w={400} h={180} r={20} blue />
        <T x={0} y={-20} s={18} w={800} c={C.blue2} ls={5}>THE STORY YOU TELL</T>
        <T x={0} y={30} s={18} w={800} c="#fff" ls={5}>ABOUT YOUR ABILITY</T>
        <Draw d="M0,90 C0,170 40,200 60,250" k={f(0.55, 0.8)} w={4} c={C.blue2} />
        <T x={60} y={300} s={16} w={800} c="#fff" ls={4} o={f(0.75, 0.85)}>HOW YOU RESPOND WHEN IT’S HARD</T>
      </g>
      <Cite text="SISK ET AL. · 2018 · META-ANALYSES · YEAGER ET AL. · 2019 · NATURE" o={f(0.1, 0.25)} />
    </g>
  );
};

/* ====================================================================== PART 6: REBUILDING YOUR SELF-IMAGE */

/** affirmations vs evidence: a balloon pops at the first test; the evidence stack stays standing */
export const Affirm: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), inf = f(0.05, 0.4, inOut), pop = f(0.5, 0.58, out), n = Math.floor(f(0.2, 0.9, lin) * 7);
  return (
    <g>
      <Floor />
      <g opacity={1 - pop}>
        <line x1={560} y1={F} x2={560} y2={600 - inf * 120} stroke="#9AA6BC" strokeWidth={2} />
        <ellipse cx={560} cy={480 - inf * 120} rx={90 + inf * 110} ry={110 + inf * 130} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={560} y={470 - inf * 120} s={20 + inf * 6} w={800} c="#fff" ls={2}>“I CAN DO</T>
        <T x={560} y={505 - inf * 120} s={20 + inf * 6} w={800} c="#fff" ls={2}>ANYTHING”</T>
      </g>
      {pop > 0 && pop < 1 && range(10).map((i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={560 + Math.cos(a) * 120 * pop} y1={360 + Math.sin(a) * 140 * pop} x2={560 + Math.cos(a) * 220 * pop} y2={360 + Math.sin(a) * 240 * pop} stroke="#fff" strokeWidth={3} opacity={1 - pop} />; })}
      <Tile x={760} y={300} text="FIRST TEST" k={f(0.4, 0.5)} w={220} dim />
      {range(n).map((i) => <Tile key={i} x={1360} y={F - 40 - i * 70} text={['FINISHED A COURSE', 'FIRST CLIENT', 'SHIPPED IT', 'GOT FEEDBACK', 'FIXED IT', 'DID IT AGAIN', 'TAUGHT SOMEONE'][i]} k={1} w={380} check s={16} />)}
      <T x={1360} y={F - 40 - n * 70 - 10} s={16} w={800} c={C.blue2} ls={6} o={f(0.3, 0.4)}>EVIDENCE</T>
      <Pill x={CX} y={130} text="CONFIDENCE BUILT ON EVIDENCE" o={f(0.75, 0.85, snap)} blue />
    </g>
  );
};

/** write the assumptions down: on paper they turn from solid facts into dashed guesses */
export const WriteDown: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), dash = f(0.6, 0.85, inOut);
  const as = ['I’M NOT A NUMBERS PERSON', 'I’M NO GOOD WITH CLIENTS', 'I’M NOT A LEADER'];
  return (
    <g>
      <Floor />
      <g transform="translate(960 470) rotate(-2)">
        <rect x={-420} y={-280} width={840} height={560} rx={16} fill="#E9EEF6" opacity={0.08} stroke="#fff" strokeWidth={3} />
        {range(9).map((i) => <line key={i} x1={-380} y1={-200 + i * 56} x2={380} y2={-200 + i * 56} stroke={C.blue} strokeOpacity={0.25} strokeWidth={1.5} />)}
        <line x1={-330} y1={-260} x2={-330} y2={260} stroke={C.blue2} strokeOpacity={0.4} strokeWidth={2} />
        {as.map((a, i) => { const k = f(0.08 + i * 0.15, 0.22 + i * 0.15, inOut); return <g key={a}>
          <rect x={-300} y={-170 + i * 140} width={600 * k} height={64} rx={8} fill="none" stroke="#fff" strokeWidth={2.5} strokeDasharray={dash > 0 ? `${14 - dash * 6} ${dash * 14}` : undefined} />
          <T x={-280} y={-128 + i * 140} s={24} w={800} c="#fff" a="start" ls={2} o={clamp(k * 1.4) * (1 - dash * 0.4)}>{a}</T>
        </g>; })}
      </g>
      <Pill x={CX} y={130} text="ON PAPER, LESS LIKE FACTS" o={f(0.7, 0.82, snap)} />
    </g>
  );
};

/** two lists: can't do yet (short) vs haven't tried (long) */
export const TwoLists: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const a = ['PERFORM SURGERY', 'SPEAK JAPANESE'], b = ['ASK FOR A REFERRAL', 'RAISE MY PRICES', 'PITCH THE IDEA', 'RUN A SMALL TEAM', 'APPLY FOR THE ROLE', 'LAUNCH A SIDE PROJECT'];
  return (
    <g>
      <Floor o={0.4} />
      <T x={560} y={250} s={20} w={800} c="#9AA6BC" ls={6} o={f(0.02, 0.1)}>GENUINELY CAN’T YET</T>
      <T x={1360} y={250} s={20} w={800} c={C.blue2} ls={6} o={f(0.1, 0.2)}>SIMPLY HAVEN’T TRIED</T>
      <line x1={CX} y1={230} x2={CX} y2={F} stroke="#fff" strokeOpacity={0.2} strokeWidth={2} />
      {a.map((s, i) => <Tile key={s} x={560} y={320 + i * 76} text={s} k={f(0.08 + i * 0.08, 0.16 + i * 0.08, snap)} w={420} s={16} dim />)}
      {b.map((s, i) => <Tile key={s} x={1360} y={320 + i * 76} text={s} k={f(0.25 + i * 0.08, 0.33 + i * 0.08, snap)} w={420} s={16} blue />)}
      <Counter x={560} y={720} label="ITEMS" value={String(a.length)} o={f(0.3, 0.4)} />
      <Counter x={1360} y={800} label="ITEMS" value={String(Math.min(b.length, Math.floor(f(0.25, 0.75, lin) * 6.99)))} o={f(0.3, 0.4)} blue />
    </g>
  );
};

/** just beyond: a target band one step above the current level; reached; evidence pops */
export const JustBeyond: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.3, 0.7, inOut);
  const lvl = F - 260, tgt = F - 380;
  return (
    <g>
      <Floor />
      <rect x={300} y={lvl} width={1320} height={4} fill="#9AA6BC" opacity={0.6} />
      <T x={300} y={lvl - 16} s={16} w={800} c="#9AA6BC" ls={5} a="start">CURRENT LEVEL</T>
      <rect x={300} y={tgt - 40} width={1320} height={80} fill={C.blue} opacity={0.12 + 0.05 * Math.sin(u * 3)} />
      <T x={300} y={tgt - 52} s={16} w={800} c={C.blue2} ls={5} a="start">JUST BEYOND</T>
      <rect x={300} y={F - 640} width={1320} height={2} fill={C.dim} />
      <T x={1620} y={F - 656} s={16} w={800} c={C.dim} ls={5} a="end">TOO FAR (FOR NOW)</T>
      <rect x={860} y={lvl} width={200} height={F - lvl} fill={INK} stroke="#fff" strokeWidth={2.5} />
      <rect x={1060} y={tgt} width={200} height={F - tgt} fill={INK} stroke={k > 0.9 ? C.blue2 : '#fff'} strokeWidth={2.5} opacity={f(0.1, 0.25)} />
      <Orb x={lerp(960, 1160, k)} y={lerp(lvl, tgt, k) - Math.sin(k * Math.PI) * 80} u={u} s={0.8} blue={k > 0.9} />
      <Tile x={1160} y={tgt - 170} text="NEW EVIDENCE" k={f(0.75, 0.85)} w={280} check blue />
      <Pill x={CX} y={130} text="BIG ENOUGH TO BE REAL · SMALL ENOUGH TO FINISH" o={f(0.05, 0.18, snap)} />
    </g>
  );
};

/** keep a record: diary pages fill; the progress count climbs */
export const Diary: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.9, lin), n = Math.floor(k * 20);
  return (
    <g>
      <Floor />
      <g transform="translate(760 470)">
        <rect x={-380} y={-260} width={760} height={520} rx={18} fill={INK} stroke="#fff" strokeWidth={3} />
        <line x1={0} y1={-260} x2={0} y2={260} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />
        {range(n).map((i) => { const col = i < 10 ? -1 : 1, row = i % 10; return <g key={i}><Check x={col * 340 + (col < 0 ? 0 : -300) + 20} y={-215 + row * 46} k={1} s={0.6} c={C.blue2} /><rect x={col * 340 + (col < 0 ? 0 : -300) + 50} y={-222 + row * 46} width={120 + hash(i) * 120} height={10} rx={5} fill={C.silver} opacity={0.6} /></g>; })}
      </g>
      <Counter x={1460} y={360} label="DIARY ENTRIES STUDIED" value={`~${fmt(12000 * k)}`} o={f(0.1, 0.2)} blue />
      <T x={1460} y={520} s={18} w={800} c="#fff" ls={3} o={f(0.55, 0.65)}>BEST DAYS: PROGRESS</T>
      <T x={1460} y={552} s={18} w={800} c="#fff" ls={3} o={f(0.55, 0.65)}>IN MEANINGFUL WORK</T>
      <Cite text="AMABILE & KRAMER · THE PROGRESS PRINCIPLE · 2011" o={f(0.1, 0.25)} />
    </g>
  );
};

/** a setback: the VERDICT stamp dissolves; the block becomes a note about what to fix */
export const Info: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), dis = f(0.4, 0.7, inOut);
  return (
    <g>
      <Floor />
      <Orb x={460} u={u} />
      <g transform="translate(1160 480)">
        <rect x={-260} y={-160} width={520} height={320} rx={18} fill={INK} stroke={dis > 0.5 ? C.blue2 : '#fff'} strokeWidth={3} />
        <T x={0} y={-90} s={18} w={800} c="#9AA6BC" ls={6}>SETBACK</T>
        <g opacity={1 - dis} transform={`rotate(-10) scale(${1 + dis * 0.3})`}><rect x={-180} y={-40} width={360} height={90} rx={8} fill="none" stroke="#fff" strokeWidth={5} /><T x={0} y={22} s={44} w={800} c="#fff" ls={10}>VERDICT</T></g>
        <g opacity={dis}>
          <T x={0} y={-20} s={22} w={800} c={C.blue2} ls={4}>WHAT TO FIX</T>
          {['PRICING PAGE', 'FIRST FIVE MINUTES', 'FOLLOW-UP EMAIL'].map((s, i) => <g key={s}><circle cx={-180} cy={30 + i * 40} r={6} fill={C.blue2} /><T x={-160} y={37 + i * 40} s={18} w={700} c="#fff" a="start" ls={2}>{s}</T></g>)}
        </g>
      </g>
      <Pill x={CX} y={130} text="INFORMATION, NOT A VERDICT" o={f(0.7, 0.82, snap)} blue />
    </g>
  );
};

/** kept promises become a foundation; the orb steps up onto slightly more responsibility */
export const Promises: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = Math.floor(f(0.05, 0.75, lin) * 12);
  return (
    <g>
      <Floor />
      {range(n).map((i) => { const row = Math.floor(i / 4), col = i % 4; return <g key={i}><rect x={700 + col * 130 + (row % 2) * 65} y={F - 56 - row * 56} width={124} height={50} rx={6} fill={INK} stroke={C.blue2} strokeWidth={2} /><Check x={762 + col * 130 + (row % 2) * 65} y={F - 31 - row * 56} k={1} s={0.55} c={C.blue2} /></g>; })}
      <Orb x={960} y={F - 56 * Math.ceil(n / 4)} u={u} blue={n > 8} />
      <T x={960} y={F + 50} s={18} w={800} c={C.blue2} ls={6} o={f(0.3, 0.4)}>SELF-TRUST</T>
      <Tile x={1480} y={360} text="A LITTLE MORE RESPONSIBILITY" k={f(0.6, 0.7)} w={440} s={16} blue />
      <Pill x={CX} y={130} text="EVERY FINISHED COMMITMENT IS PROOF" o={f(0.4, 0.52, snap)} />
    </g>
  );
};

/** accurate, not unlimited: the frame recalibrates to the real orb, with three honest zones */
export const Accurate: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.2, 0.7, inOut);
  return (
    <g>
      <Floor />
      <Orb x={720} u={u} s={1.5} blue />
      <SelfFrame x={lerp(1260, 1260, k)} y={F - 230} w={lerp(220, 320, k)} h={lerp(280, 420, k)} k={1} inner={lerp(0.5, 1.4, k)} dim={lerp(0.5, 0, k)} blue={k > 0.8} label={k > 0.8 ? 'ACCURATE' : 'SELF-IMAGE'} u={u} />
      {['WHAT YOU CAN DO NOW', 'WHAT YOU CAN LEARN', 'WHAT YOU’VE OUTGROWN'].map((s, i) => <Tile key={s} x={1600} y={300 + i * 90} text={s} k={f(0.5 + i * 0.1, 0.6 + i * 0.1, snap)} w={380} s={15} check blue={i < 2} />)}
      <Pill x={CX} y={130} text="NOT UNLIMITED · ACCURATE" o={f(0.05, 0.18, snap)} />
    </g>
  );
};

/* ====================================================================== CONCLUSION */

/** an earlier chapter: pages flip from a small sketch to the person already becoming */
export const Chapters: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.15, 0.85, inOut), pg = Math.floor(k * 4);
  const labels = ['AN EARLIER CHAPTER', 'BEFORE THE SKILLS', 'BEFORE THE RESULTS', 'WHO YOU’RE BECOMING'];
  return (
    <g>
      <Floor />
      <g transform="translate(960 470)">
        <rect x={-440} y={-280} width={880} height={560} rx={16} fill={INK} stroke="#fff" strokeWidth={3} />
        <line x1={0} y1={-280} x2={0} y2={280} stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />
        <g transform={`translate(-220 20) scale(${0.4 + pg * 0.25})`}><circle cy={-46} r={92} fill={pg >= 3 ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={0.4 + pg * 0.15} /><circle cy={-46} r={38} fill={pg >= 3 ? 'url(#mOrbB)' : 'url(#mOrbW)'} opacity={0.4 + pg * 0.2} /></g>
        <T x={220} y={-20} s={22} w={800} c={pg >= 3 ? C.blue2 : '#fff'} ls={4}>{labels[Math.min(3, pg)]}</T>
        <T x={220} y={30} s={16} w={700} c="#9AA6BC" ls={4}>CHAPTER {pg + 1}</T>
        {(() => { const q = (k * 4) % 1; return pg < 4 && q > 0.05 && q < 0.95 ? <rect x={0} y={-280} width={440 * (1 - q)} height={560} fill={C.panel} stroke="#fff" strokeWidth={2} opacity={0.6} /> : null; })()}
      </g>
    </g>
  );
};

/** the sketch: the old outline was never meant to be permanent; it redraws to fit */
export const Sketch: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), er = f(0.2, 0.5, inOut), dr = f(0.5, 0.9, inOut);
  return (
    <g>
      <Floor />
      <Orb x={CX} u={u} s={1.4} blue />
      <rect x={CX - 90} y={F - 280} width={180} height={230} rx={14} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="10 8" opacity={1 - er} />
      <Draw d={`M${CX - 180},${F - 10} V${F - 400} Q${CX - 180},${F - 420} ${CX - 160},${F - 420} H${CX + 160} Q${CX + 180},${F - 420} ${CX + 180},${F - 400} V${F - 10}`} k={dr} w={4} c={C.blue2} />
      <T x={CX + 260} y={F - 300} s={16} w={800} c="#9AA6BC" ls={5} a="start" o={1 - er}>A REASONABLE SKETCH</T>
      <T x={CX + 260} y={F - 300} s={16} w={800} c={C.blue2} ls={5} a="start" o={dr}>REDRAWN TO FIT</T>
      <Pill x={CX} y={130} text="NEVER MEANT TO BE PERMANENT" o={f(0.6, 0.72, snap)} />
    </g>
  );
};

/** the door opens, light pours out; a small voice says NOT ME */
export const NotMe: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), o = f(0.05, 0.35, inOut);
  return (
    <g>
      <Floor />
      <g transform="translate(1260 0)">
        <polygon points={`-150,${F} 150,${F} ${150 + o * 500},${F + 200} ${-150 - o * 500},${F + 200}`} fill={C.blue} opacity={0.12 * o} />
        <rect x={-150} y={F - 440} width={300} height={440} fill="url(#g2ConeB)" opacity={o * 4} />
        <rect x={-150} y={F - 440} width={300} height={440} rx={6} fill="none" stroke="#fff" strokeWidth={4} />
        <path d={`M-150,${F - 440} L${-150 + 300 * (1 - o * 0.8)},${F - 440 + o * 40} L${-150 + 300 * (1 - o * 0.8)},${F - o * 40} L-150,${F} Z`} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={0} y={F - 470} s={18} w={800} c={C.blue2} ls={6} o={o}>AN OPPORTUNITY</T>
      </g>
      <Orb x={620} u={u} />
      <Bubble x={500} y={F - 300} text="“NOT ME”" k={f(0.5, 0.62)} s={24} />
    </g>
  );
};

export const AMB_SCENES: Record<string, React.FC<SP>> = {
  Gap, NameTag, JobAdvert, TwoThings, Rates, SmallSelf, OfferCase, Fit, ThreeSelves, Discrepancy, Searchlight,
  Collect, Feedback, LookingGlass, Compare, Pond, Memory, Tshirt, AsEvidence, NotYet,
  Ceiling, Apply, Abandon, Avoid, Handicap, Untested, SmallCost, Factors, Esteem, Narrow,
  Outgrow, Career, Mastery, Discount, Impostor, Range, MarkDown, Exposure,
  TwoSets, Reading, Ready, Beginner, SmallPast, Sim, SimResult, Mindset,
  Affirm, WriteDown, TwoLists, JustBeyond, Diary, Info, Promises, Accurate,
  Chapters, Sketch, NotMe,
};
