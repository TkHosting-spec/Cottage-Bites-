import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * THE SUBSCRIPTION GRAVEYARD: landscape 16:9 video for the tryzon TikTok (promotes @themhos).
 * Same look as the earlier tryzon videos: white line art on black, faint dot grid, vignette, soft spotlight cones, objects on one
 * ground line, small letter-spaced caps headline, rounded pill tags, scene changes every ~2-3 s with one slide transition,
 * a big letter-spaced closing line, MORE ON @THEMHOS end card. Objects only (no figures), no counter at the top.
 * New props this time (not the jar / pipe / calendar / phone / padlock of the last one): a dripping tap, gravestones, price tags,
 * subscription tickets, a rubber stamp, a bank statement and highlighter, scissors, a bell and a money box.
 * Story: three forgotten subscriptions quietly drip money. Tags look small, ten of them are 1,200 a year. Highlight what repeats on
 * the statement, ask "did I use it this month?", snip the ones you did not, set the trial reminder for day six, and the money
 * you free up goes into a box that works for you. Every action lands on the spoken word (`ev` in timeline.json).
 */
const TLD = TL as any;
export const TRYZON4_SECONDS: number = TLD.duration;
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
const fmt = (n: number) => Math.round(n).toLocaleString('en-GB');
type DP = {k: number; d: number; ev: number[]};
const E = (ev: number[], i: number, dflt: number) => (ev && ev[i] !== undefined ? ev[i] : dflt);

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
/* a tag that pops in (and can leave) */
const Pop: React.FC<{x: number; y: number; text: string; k: number; at: number; out?: number; dark?: boolean; s?: number}> = ({x, y, text, k, at, out = 1e9, dark, s = 20}) => {
  const e = p(k, at, at + 0.35, back) * (1 - p(k, out, out + 0.3));
  return e <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${e}) translate(${-x} ${-y})`}><Pill x={x} y={y} text={text} s={s} dark={dark} /></g>;
};
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 26, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r} fill={BG} stroke={WH} strokeWidth={3} /><text x={x} y={y + r * 0.36} fontFamily={SANS} fontSize={r} fontWeight={800} fill={WH} textAnchor="middle">£</text></g>
);
const Floor: React.FC<{o?: number}> = ({o = 1}) => (
  <g opacity={o}><line x1={-200} y1={GY} x2={W + 200} y2={GY} stroke={WH} strokeOpacity={0.55} strokeWidth={2} />{range(30).map((i) => <circle key={i} cx={i * 70} cy={GY + 26} r={1.6} fill={G2} />)}</g>
);
const Spot: React.FC<{x: number; o?: number; w?: number}> = ({x, o = 1, w = 260}) => (
  <polygon points={`${x - 50},-20 ${x + 50},-20 ${x + w},${GY} ${x - w},${GY}`} fill="url(#cone)" opacity={o} />
);
const Burst: React.FC<{x: number; y: number; e: number; r?: number}> = ({x, y, e, r = 160}) => e <= 0 || e >= 1 ? null : (
  <g opacity={Math.sin(e * Math.PI)}>
    <circle cx={x} cy={y} r={r * (0.6 + e)} fill="url(#halo)" />
    {range(14).map((i) => { const a = (i / 14) * Math.PI * 2; const r0 = r * (0.4 + e * 0.6), r1 = r0 + 30; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={WH} strokeWidth={3} strokeLinecap="round" />; })}
  </g>
);
/* coins raining into a spot */
const Rain: React.FC<{x: number; w: number; k: number; n?: number; y0?: number; y1?: number; o?: number}> = ({x, w, k, n = 10, y0 = 60, y1 = GY - 40, o = 1}) => (
  <g opacity={o}>{range(n).map((i) => { const q = (k * (0.6 + hash(i) * 0.5) + hash(i + 5)) % 1; return <Coin key={i} x={x - w / 2 + hash(i + 9) * w} y={lerp(y0, y1, q * q)} r={12 + hash(i + 2) * 8} o={Math.sin(q * Math.PI)} />; })}</g>
);
/* a tick that draws itself */
const Tick: React.FC<{x: number; y: number; e: number; s?: number}> = ({x, y, e, s = 1}) => e <= 0 ? null : (
  <path d={`M${x - 18 * s},${y} l${12 * s},${13 * s} l${26 * s},${-30 * s}`} fill="none" stroke={WH} strokeWidth={6 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70 * s} strokeDashoffset={70 * s * (1 - e)} />
);
/* number badge */
const Badge: React.FC<{x: number; y: number; n: number | string; e?: number; hot?: boolean; ring?: number}> = ({x, y, n, e = 1, hot, ring = 0}) => e <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${e})`}>
    {ring > 0 && ring < 1 && <circle r={26 + ring * 40} fill="none" stroke={WH} strokeWidth={3} opacity={1 - ring} />}
    <circle r={26} fill={hot ? WH : BG} stroke={WH} strokeWidth={3} />
    <text y={10} fontFamily={SANS} fontSize={28} fontWeight={800} fill={hot ? BG : WH} textAnchor="middle">{n}</text>
  </g>
);

/* ------------------------------------------------------------------ objects (stand on y; drawn white line art) */
/* the tap: hollow pipe from the ceiling, elbow, spout; the handle turns shut. Spout tip is at (x + 150 s, y - 290 s) */
const Tap: React.FC<{x: number; y?: number; s?: number; shut?: number; o?: number}> = ({x, y = GY, s = 1, shut = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M0,-700 V-400 Q0,-350 50,-350 H110 Q150,-350 150,-320 V-300" fill="none" stroke={WH} strokeWidth={38} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M0,-700 V-400 Q0,-350 50,-350 H110 Q150,-350 150,-320 V-300" fill="none" stroke={BG} strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" />
    <rect x={128} y={-312} width={44} height={20} rx={5} fill={BG} stroke={WH} strokeWidth={4} />
    <g transform={`translate(0 -470) rotate(${shut * 90})`}><path d="M-60,0 H60" stroke={WH} strokeWidth={9} strokeLinecap="round" /><circle cx={-60} cy={0} r={13} fill={BG} stroke={WH} strokeWidth={4} /><circle cx={60} cy={0} r={13} fill={BG} stroke={WH} strokeWidth={4} /><circle cx={0} cy={0} r={13} fill={WH} /></g>
    <rect x={-30} y={-446} width={60} height={14} rx={4} fill={BG} stroke={WH} strokeWidth={3} />
  </g>
);
/* floor ripples where a drop lands */
const Ripple: React.FC<{x: number; q: number}> = ({x, q}) => q <= 0 || q >= 1 ? null : (
  <g opacity={1 - q}><ellipse cx={x} cy={GY + 8} rx={20 + 90 * q} ry={4 + 14 * q} fill="none" stroke={WH} strokeWidth={3} /><ellipse cx={x} cy={GY + 8} rx={10 + 45 * q} ry={2 + 7 * q} fill="none" stroke={G1} strokeWidth={2} /></g>
);
/* a gravestone rising from the ground (clipped at the floor line). kind 0 screen/play, 1 dumbbell, 2 trial ticket */
const Stone: React.FC<{x: number; kind: number; e: number; glow?: number; o?: number; epi: string}> = ({x, kind, e, glow = 0, o = 1, epi}) => e <= 0 ? null : (
  <g clipPath="url(#gnd)" opacity={o}>
    <g transform={`translate(${x} ${GY + (1 - e) * 380}) scale(1.25)`}>
      {glow > 0 && <circle cx={0} cy={-150} r={190} fill="url(#halo)" opacity={glow} />}
      <path d="M-84,0 V-230 A84,84 0 0 1 84,-230 V0 Z" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-62,-10 V-226 A62,62 0 0 1 62,-226 V-10" fill="none" stroke={G3} strokeWidth={3} />
      {kind === 0 && <g><rect x={-40} y={-262} width={80} height={52} rx={9} fill="none" stroke={WH} strokeWidth={4} /><path d="M-9,-250 L16,-236 L-9,-222 Z" fill={WH} /></g>}
      {kind === 1 && <g stroke={WH} strokeLinecap="round"><path d="M-34,-236 H34" strokeWidth={6} /><rect x={-48} y={-262} width={14} height={52} rx={4} fill={BG} strokeWidth={4} /><rect x={34} y={-262} width={14} height={52} rx={4} fill={BG} strokeWidth={4} /><rect x={-62} y={-250} width={10} height={28} rx={3} fill={BG} strokeWidth={3} /><rect x={52} y={-250} width={10} height={28} rx={3} fill={BG} strokeWidth={3} /></g>}
      {kind === 2 && <g><rect x={-46} y={-262} width={92} height={54} rx={8} fill="none" stroke={WH} strokeWidth={4} strokeDasharray="8 7" /><text x={0} y={-228} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={2}>7 DAYS</text></g>}
      <text x={0} y={-150} fontFamily={SANS} fontSize={15} fontWeight={700} fill={G1} textAnchor="middle" letterSpacing={4}>{epi}</text>
      <path d="M-30,-128 H30" stroke={G3} strokeWidth={3} />
    </g>
  </g>
);
/* a price tag on a string: hole on the left, text inside, swings after it lands */
const Tag: React.FC<{x: number; y: number; text: string; k: number; at: number; len?: number}> = ({x, y, text, k, at, len = 120}) => {
  const e = p(k, at, at + 0.55, back); if (e <= 0) return null;
  const sw = Math.sin((k - at) * 3.6) * 9 * Math.exp(-(k - at) * 0.5);
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw}) scale(1.7)`} opacity={clamp(e * 2)}>
      <path d={`M0,0 V${len * e}`} stroke={G1} strokeWidth={2.5} />
      <g transform={`translate(0 ${len * e})`}>
        <path d="M-56,0 h112 l30,36 l-30,36 h-112 Z" fill={BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={-36} cy={36} r={7} fill={BG} stroke={WH} strokeWidth={3} />
        <text x={14} y={46} fontFamily={SANS} fontSize={28} fontWeight={800} fill={WH} textAnchor="middle">{text}</text>
      </g>
    </g>
  );
};
/* a subscription ticket: notches on both sides, label bar, price */
const Ticket: React.FC<{x: number; y: number; w?: number; h?: number; price?: string; o?: number; rot?: number; hot?: boolean; dim?: boolean; bars?: number; label?: string}> = ({x, y, w = 230, h = 100, price = '£10', o = 1, rot = 0, hot, dim, bars = 1, label}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o * (dim ? 0.4 : 1)}>
    {hot && <rect x={-w / 2 - 12} y={-h / 2 - 12} width={w + 24} height={h + 24} rx={20} fill="url(#halo)" />}
    <path d={`M${-w / 2 + 14},${-h / 2} H${w / 2 - 14} a14,14 0 0 0 14,14 V${h / 2 - 14} a14,14 0 0 0 -14,14 H${-w / 2 + 14} a14,14 0 0 0 -14,-14 V${-h / 2 + 14} a14,14 0 0 0 14,-14 Z`} fill={hot ? WH : BG} stroke={WH} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M${w / 2 - 92},${-h / 2 + 8} V${h / 2 - 8}`} stroke={hot ? BG : G2} strokeWidth={2.5} strokeDasharray="6 8" />
    {label ? <text x={-w / 2 + 28} y={h * 0.1} fontFamily={SANS} fontSize={h * 0.27} fontWeight={800} fill={hot ? BG : WH} letterSpacing={4}>{label}</text> : range(bars + 1).map((i) => <rect key={i} x={-w / 2 + 28} y={-h * 0.22 + i * h * 0.26} width={[w * 0.42, w * 0.28][i % 2]} height={9} rx={4.5} fill={hot ? BG : G2} />)}
    <text x={w / 2 - 46} y={h * 0.1} fontFamily={SANS} fontSize={Math.min(h * 0.26, w * 0.1)} fontWeight={800} fill={hot ? BG : WH} textAnchor="middle">{price}</text>
  </g>
);
/* the rubber stamp: handle, neck, base; its tip is at (x, y + 24) */
const Stamp: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-120} rx={34} ry={34} fill={BG} stroke={WH} strokeWidth={4.5} /><rect x={-14} y={-90} width={28} height={74} rx={6} fill={BG} stroke={WH} strokeWidth={4.5} /><rect x={-58} y={-22} width={116} height={46} rx={10} fill={WH} />
  </g>
);
/* a scissors: pivot at (x, y); a = blade opening (0 closed .. 0.5 open) */
const Scissors: React.FC<{x: number; y: number; a: number; s?: number}> = ({x, y, a, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sg) => <g key={sg} transform={`rotate(${sg * a * 57})`}>
      <path d="M0,0 L170,-9 L170,3 Z" fill={WH} transform={`scale(1 ${sg})`} />
      <ellipse cx={-52} cy={sg * 17} rx={34} ry={20} fill="none" stroke={WH} strokeWidth={6} transform={`rotate(${sg * -10} -52 ${sg * 17})`} />
      <path d="M-20,0 L-6,0" stroke={WH} strokeWidth={8} />
    </g>)}
    <circle r={9} fill={BG} stroke={WH} strokeWidth={4} />
  </g>
);
/* a bell on a hook; q rings it */
const Bell: React.FC<{x: number; y: number; q: number; s?: number}> = ({x, y, q, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(q * 38) * 14 * (1 - clamp(q))})`}>
    {q > 0 && q < 1 && range(3).map((i) => <path key={i} d={`M${60 + i * 20},${-30} q${14 + i * 5},30 0,60 M${-60 - i * 20},${-30} q${-14 - i * 5},30 0,60`} fill="none" stroke={WH} strokeWidth={3.5} strokeLinecap="round" opacity={(1 - q) * (1 - i * 0.25)} />)}
    <path d="M0,-96 V-74" stroke={WH} strokeWidth={5} /><circle cx={0} cy={-100} r={7} fill={BG} stroke={WH} strokeWidth={4} />
    <path d="M-52,10 Q-52,-70 0,-76 Q52,-70 52,10 Z" fill={BG} stroke={WH} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-62,10 H62" stroke={WH} strokeWidth={6} strokeLinecap="round" /><circle cx={0} cy={26} r={11} fill={WH} />
  </g>
);
/* the money box: body, slot, dial, a glowing door line */
const MoneyBox: React.FC<{x: number; y?: number; s?: number; glow?: number; dial?: number; o?: number}> = ({x, y = GY, s = 1, glow = 0, dial = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {glow > 0 && <ellipse cx={0} cy={-150} rx={300} ry={250} fill="url(#halo)" opacity={glow} />}
    <rect x={-150} y={-300} width={300} height={300} rx={22} fill={BG} stroke={WH} strokeWidth={5} />
    <rect x={-124} y={-274} width={248} height={248} rx={12} fill="none" stroke={G2} strokeWidth={3} />
    <rect x={-60} y={-318} width={120} height={20} rx={8} fill={WH} />
    <g transform={`translate(0 -150)`}><circle r={52} fill={BG} stroke={WH} strokeWidth={5} />{range(12).map((i) => <line key={i} x1={0} y1={-44} x2={0} y2={-52} stroke={WH} strokeWidth={3} transform={`rotate(${i * 30})`} />)}<g transform={`rotate(${dial * 360})`}><path d="M0,0 V-34" stroke={WH} strokeWidth={6} strokeLinecap="round" /><circle r={9} fill={WH} /></g></g>
    <path d="M-110,-14 v14 M110,-14 v14" stroke={WH} strokeWidth={8} />
  </g>
);
const DayBox: React.FC<{x: number; y: number; n: number; on: number; mark?: number; w?: number}> = ({x, y, n, on, mark = 0, w = 140}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-70} width={w} height={140} rx={16} fill={on > 0.5 ? WH : BG} stroke={WH} strokeWidth={4} />
    <text y={-26} fontFamily={SANS} fontSize={15} fontWeight={800} fill={on > 0.5 ? BG : G1} textAnchor="middle" letterSpacing={4}>DAY</text>
    <text y={34} fontFamily={SANS} fontSize={64} fontWeight={800} fill={on > 0.5 ? BG : WH} textAnchor="middle">{n}</text>
    {mark > 0 && <path d={`M${-w * 0.3},${-w * 0.3} L${w * 0.3},${w * 0.3} M${w * 0.3},${-w * 0.3} L${-w * 0.3},${w * 0.3}`} stroke={WH} strokeWidth={9} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - mark)} />}
  </g>
);
/* dust that a thing dissolves into */
const Dust: React.FC<{x: number; y: number; q: number; n?: number; seed?: number}> = ({x, y, q, n = 16, seed = 0}) => q <= 0 || q >= 1 ? null : (
  <g>{range(n).map((i) => { const a = hash(i + seed) * Math.PI * 2, r = 30 + hash(i + seed + 3) * 120; return <circle key={i} cx={x + Math.cos(a) * r * q} cy={y + Math.sin(a) * r * q * 0.6 - q * 120 * hash(i + seed + 7)} r={2 + hash(i + seed + 9) * 3} fill={WH} opacity={(1 - q) * 0.9} />; })}</g>
);
const money = (n: number) => `£${n.toFixed(2)}`;

/* ------------------------------------------------------------------ scenes (centred on CX; ground GY) */
const D: Record<string, React.FC<DP>> = {
  /* you're paying for something you haven't used: a tap drips a coin every beat; the total ticks up; 0 USES */
  drip: ({k, d, ev}) => { const a = E(ev, 0, 0.7), b = E(ev, 1, d * 0.6); const tx = CX - 420, tip = {x: tx + 150, y: GY - 292}; const per = 0.82; const tot = 46.97 * p(k, a, d + 0.2, lin); return (
    <g><Spot x={tip.x} w={360} />
      <Tap x={tx} />
      {range(7).map((i) => { const t0 = a + i * per, q = clamp((k - t0) / 0.5); return q > 0 && q < 1 ? <Coin key={i} x={tip.x} y={lerp(tip.y + 14, GY - 18, q * q)} r={17} /> : <Ripple key={i} x={tip.x} q={(k - t0 - 0.5) / 0.7} />; })}
      <ellipse cx={tip.x} cy={GY + 8} rx={150} ry={20} fill="none" stroke={G3} strokeWidth={2} />
      <text x={CX + 330} y={GY - 270} fontFamily={SANS} fontSize={92} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, a, a + 0.4)}>{`−${money(tot)}`}</text>
      <Lbl x={CX + 330} y={GY - 205} s={20} o={p(k, a + 0.2, a + 0.6)}>THIS MONTH</Lbl>
      <Pop x={CX - 100} y={GY - 440} text="0 USES" k={k} at={b} dark s={24} />
    </g>); },
  /* a streaming site you finished in January, a gym you went to twice, a free trial you forgot: three stones rise, each still charging */
  graves: ({k, d, ev}) => { const t = [E(ev, 0, 0.3), E(ev, 1, d * 0.45), E(ev, 2, d * 0.75)]; const xs = [CX - 470, CX, CX + 470]; const epi = ['FINISHED JAN', '2 VISITS', 'FORGOTTEN']; const pr = ['£11.99', '£29.99', '£4.99']; return (
    <g>{xs.map((x, i) => <Spot key={i} x={x} w={170} o={0.5 * p(k, t[i], t[i] + 0.4)} />)}
      {xs.map((x, i) => <Stone key={i} x={x} kind={i} e={p(k, t[i], t[i] + 0.8)} glow={0.3} epi={epi[i]} />)}
      {xs.map((x, i) => <Pop key={i} x={x} y={GY - 450} text={`${pr[i]}/MO`} k={k} at={t[i] + 0.6} s={20} />)}
      {xs.map((x, i) => { const q = ((k - t[i] - 1.0) % 1.1) / 1.1; return k > t[i] + 1.0 ? <Coin key={i} x={x} y={lerp(GY - 520, GY - 630, q)} r={14} o={Math.sin(q * Math.PI)} /> : null; })}
    </g>); },
  /* none of it feels expensive: two small price tags swing on a string */
  tags: ({k, d, ev}) => { const a = E(ev, 0, 0.5), b = E(ev, 1, d * 0.6); return (
    <g><Spot x={CX} w={480} o={0.8} />
      <path d={`M${CX - 520},${GY - 560} H${CX + 520}`} stroke={WH} strokeWidth={4} strokeLinecap="round" opacity={p(k, 0, 0.4)} />
      {[CX - 520, CX + 520].map((x, i) => <circle key={i} cx={x} cy={GY - 560} r={9} fill={WH} opacity={p(k, 0, 0.4)} />)}
      <Tag x={CX - 230} y={GY - 560} text="£11.99" k={k} at={a} len={110} />
      <Tag x={CX + 230} y={GY - 560} text="£4.99" k={k} at={b} len={150} />
      <Pop x={CX} y={GY - 110} text="NO ONE NOTICES" k={k} at={b + 0.9} dark s={22} />
    </g>); },
  /* add it up: ten tickets land one by one into a tower; £100 a month, then £1,200 a year; dust settles on it */
  add: ({k, d, ev}) => { const a = E(ev, 0, 0.2), m = E(ev, 1, d * 0.35), y = E(ev, 2, d * 0.6), s = E(ev, 3, d * 0.85); const tx = CX - 340; const val = k < y ? 100 * p(k, m - 0.2, m + 0.3) : lerp(100, 1200, p(k, y, y + 0.9, inOut)); return (
    <g><Spot x={tx} w={300} />
      {range(10).map((i) => { const t0 = a + (i / 10) * (m - a), q = clamp((k - t0) / 0.4); if (q <= 0) return null; return <Ticket key={i} x={tx + (i % 2 ? 6 : -6)} y={lerp(-60, GY - 26 - i * 48, q * q)} w={220} h={44} price="£10" bars={0} rot={i % 2 ? 1.2 : -1.2} />; })}
      <path opacity={p(k, s, s + 0.6) * 0.9} d={`M${tx - 100},${GY - 500} q60,60 100,${6} q50,-10 100,-6 M${tx - 80},${GY - 500} q20,70 40,116 M${tx + 70},${GY - 500} q-10,60 -30,96 M${tx},${GY - 494} v100`} fill="none" stroke={G1} strokeWidth={1.8} />
      <Dust x={tx} y={GY - 280} q={p(k, s, s + 1.4, lin)} n={14} seed={2} />
      <text x={CX + 330} y={GY - 260} fontFamily={SANS} fontSize={150} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, m - 0.2, m + 0.3)}>{`£${fmt(val)}`}</text>
      <Lbl x={CX + 330} y={GY - 190} s={24} o={p(k, m, m + 0.4)}>{k < y ? 'A MONTH' : 'A YEAR'}</Lbl>
    </g>); },
  /* I'm not saying cancel everything, I'm saying choose it: the stamp comes down on two of five tickets */
  choose: ({k, d, ev}) => { const a = E(ev, 0, d * 0.55); const xs = range(5).map((i) => CX - 640 + i * 320); const hit = [1, 3]; const prices = ['£11.99', '£4.99', '£29.99', '£6.99', '£9.99']; const th = hit.map((_, j) => a - 0.9 + j * 0.9); return (
    <g><Spot x={CX} w={560} o={0.7} />
      {xs.map((x, i) => { const j = hit.indexOf(i); const stamped = j >= 0 && k > th[j] + 0.15; return <g key={i}><Ticket x={x} y={GY - 130} w={250} h={110} price={prices[i]} hot={stamped} label={stamped ? 'KEEP' : undefined} dim={k > a + 0.55 && j < 0} o={p(k, 0.05 + i * 0.08, 0.4 + i * 0.08, back)} />
        </g>; })}
      {hit.map((i, j) => { const q = p(k, th[j] - 0.3, th[j] + 0.15, inOut), r = p(k, th[j] + 0.15, th[j] + 0.6); return q > 0 && r < 1 ? <Stamp key={i} x={xs[i] + 50} y={lerp(GY - 520, GY - 200, q) - r * 150} /> : null; })}
      {hit.map((i, j) => <Burst key={i} x={xs[i]} y={GY - 130} e={p(k, th[j] + 0.15, th[j] + 1.0, lin)} r={150} />)}
    </g>); },
  /* open your bank statement and highlight everything that repeats */
  statement: ({k, d, ev}) => { const a = E(ev, 0, 0.3), b = E(ev, 1, d * 0.45); const rows = ['RENT · £900', 'GYM · £29.99', 'FOOD · £42.10', 'STREAM · £11.99', 'APP · £4.99', 'FUEL · £60.00', 'GYM · £29.99', 'STREAM · £11.99', 'APP · £4.99', 'GYM · £29.99']; const rep = [1, 3, 4, 6, 7, 8, 9]; const top = GY - 590, rh = 54; const un = p(k, a - 0.1, a + 0.9, inOut); const hp = p(k, b, d - 0.2, lin); const hy = lerp(top + 60 + rh, top + 60 + 9 * rh, hp); return (
    <g><Spot x={CX} w={400} />
      <g clipPath="url(#gnd)"><rect x={CX - 300} y={top - 20} width={600} height={(GY - top + 20) * un} rx={10} fill={BG} stroke={WH} strokeWidth={4} /></g>
      {rows.map((r, i) => { const y = top + 60 + i * rh; if (y > top + (GY - top) * un) return null; const on = rep.includes(i) && hy > y - 12; return <g key={i}>
        {on && <rect x={CX - 280} y={y - 26} width={560} height={44} rx={8} fill={WH} />}
        <text x={CX - 250} y={y + 6} fontFamily={SANS} fontSize={24} fontWeight={700} fill={on ? BG : G1} letterSpacing={3}>{r.split(' · ')[0]}</text>
        <text x={CX + 250} y={y + 6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={on ? BG : WH} textAnchor="end">{r.split(' · ')[1]}</text></g>; })}
      {k > b - 0.2 && <g transform={`translate(${CX + 380} ${hy - 6}) rotate(-28)`} opacity={p(k, b - 0.2, b + 0.1) * (1 - p(k, d - 0.2, d + 0.2))}><rect x={0} y={-16} width={170} height={32} rx={8} fill={BG} stroke={WH} strokeWidth={4} /><path d="M0,-16 L-34,-6 V6 L0,16 Z" fill={WH} /><circle cx={-30} cy={0} r={22} fill="url(#halo)" /></g>}
    </g>); },
  /* did I use this this month? three tickets with thirty day dots; if not, snip; you can always rejoin */
  cut: ({k, d, ev}) => { const a = E(ev, 0, 0.4), c = E(ev, 1, d * 0.5), r = E(ev, 2, d * 0.85); const xs = [CX - 520, CX, CX + 520]; const used = [22, 0, 0]; const ty = GY - 330; const t0s = [c, c + 0.6]; return (
    <g><Spot x={CX} w={620} o={0.7} />
      {xs.map((x, i) => <g key={i}>
        {range(30).map((j) => { const dx = x - 168 + (j % 15) * 24, dy = GY - 190 + Math.floor(j / 15) * 28; const on = j < used[i] && k > a + j * 0.03; const out = i > 0 && k > t0s[i - 1] + 0.7; return <circle key={j} cx={dx} cy={dy} r={8} fill={on ? WH : BG} stroke={on ? WH : G2} strokeWidth={2.5} opacity={out ? 0.15 : 1} />; })}
      </g>)}
      {xs.map((x, i) => { const cutT = i > 0 ? t0s[i - 1] : 1e9; const split = p(k, cutT + 0.55, cutT + 0.9, ease); const fall = p(k, cutT + 0.9, cutT + 1.7, inOut); const o = (1 - fall) * p(k, 0.05 + i * 0.1, 0.4 + i * 0.1, back); const price = ['£11.99', '£29.99', '£4.99'][i];
        return <g key={i} opacity={o}>
          <g transform={`translate(${-split * 26} ${fall * 120}) rotate(${-split * 8 - fall * 12} ${x} ${ty})`}><g clipPath={`url(#cl${i})`}><Ticket x={x} y={ty} w={300} h={130} price={price} /></g></g>
          <g transform={`translate(${split * 26} ${fall * 150}) rotate(${split * 8 + fall * 16} ${x} ${ty})`}><g clipPath={`url(#cr${i})`}><Ticket x={x} y={ty} w={300} h={130} price={price} /></g></g>
          <defs><clipPath id={`cl${i}`}><polygon points={`${x - 200},${ty - 100} ${x + 8},${ty - 100} ${x - 8},${ty} ${x + 8},${ty + 100} ${x - 200},${ty + 100}`} /></clipPath><clipPath id={`cr${i}`}><polygon points={`${x + 8},${ty - 100} ${x + 200},${ty - 100} ${x + 200},${ty + 100} ${x + 8},${ty + 100} ${x - 8},${ty}`} /></clipPath></defs>
        </g>; })}
      {t0s.map((t0, j) => { const x = xs[j + 1], q = p(k, t0, t0 + 0.6, lin); if (k < t0 - 0.2 || k > t0 + 0.9) return null; return <g key={j}><path d={`M${x - 180},${ty - 70} L${x - 180 + 360 * q},${ty - 70}`} stroke={WH} strokeWidth={3} strokeDasharray="10 9" opacity={0.0} /><Scissors x={lerp(x - 230, x + 110, q)} y={ty} a={0.12 + 0.2 * (0.5 + 0.5 * Math.cos(q * 40))} s={0.9} /></g>; })}
      <Pop x={xs[0]} y={GY - 560} text="USED IT?" k={k} at={a} dark s={24} />
      {xs.slice(1).map((x, i) => <Dust key={i} x={x} y={GY - 160} q={p(k, t0s[i] + 1.0, t0s[i] + 2.0, lin)} n={14} seed={i * 7} />)}
      <g opacity={p(k, r, r + 0.5)}><rect x={xs[1] - 130} y={ty - 62} width={260} height={124} rx={18} fill="none" stroke={WH} strokeWidth={3} strokeDasharray="10 9" opacity={0.7} /></g>
      <Pop x={xs[1]} y={GY - 560} text="REJOIN ANYTIME" k={k} at={r + 0.1} s={22} />
    </g>); },
  /* free trials: set a reminder the day you start; day six, not day seven */
  trial: ({k, d, ev}) => { const a = E(ev, 0, 0.3), rm = E(ev, 1, d * 0.35), six = E(ev, 2, d * 0.7), sev = E(ev, 3, d * 0.9); const xs = range(7).map((i) => CX - 540 + i * 180); const tick = (i: number) => k > a + 0.2 + i * ((six - a - 0.2) / 6); return (
    <g><Spot x={CX} w={640} o={0.7} />
      {xs.map((x, i) => <g key={i} opacity={p(k, 0.05 + i * 0.07, 0.4 + i * 0.07, back)}><DayBox x={x} y={GY - 130} n={i + 1} on={i < 6 && tick(i) ? 1 : 0} mark={i === 6 ? p(k, sev, sev + 0.4) : 0} /></g>)}
      <g transform={`translate(0 ${-(1 - p(k, rm, rm + 0.7, back)) * 400})`} opacity={p(k, rm, rm + 0.2)}><Bell x={xs[5]} y={GY - 330} q={clamp((k - six) / 1.2)} s={1.1} /></g>
      <Pop x={xs[5]} y={GY - 520} text="REMINDER" k={k} at={rm + 0.5} s={22} />
      {k > a + 0.2 && <Coin x={lerp(xs[6], xs[6] + 360, p(k, sev - 0.1, sev + 0.8))} y={GY - 260 - Math.sin(p(k, sev - 0.1, sev + 0.8) * Math.PI) * 60} r={22} o={p(k, sev - 0.1, sev) * (1 - p(k, sev + 0.5, sev + 0.9))} />}
      <Tick x={xs[6]} y={GY - 300} e={p(k, sev + 0.5, sev + 0.9)} s={1.4} />
    </g>); },
  /* find fifty, maybe a hundred a month: half the tower slips away, the money shows as a pile; kept ones are ticked */
  found: ({k, d, ev}) => { const a = E(ev, 0, 0.5), b = E(ev, 1, d * 0.65); const tx = CX - 380; const gone = (i: number) => (i >= 5 && k > a + (i - 5) * 0.07) ? p(k, a + (i - 5) * 0.07, a + (i - 5) * 0.07 + 0.6, inOut) : 0; const val = k < b ? 50 * p(k, a, a + 0.5) : lerp(50, 100, p(k, b, b + 0.5)); return (
    <g><Spot x={tx} w={280} /><Spot x={CX + 360} w={300} o={p(k, a, a + 0.4)} />
      {range(10).map((i) => { const g = gone(i); return <Ticket key={i} x={tx + (i % 2 ? 6 : -6) + g * 700} y={GY - 26 - i * 48 + g * 40} w={220} h={44} price="£10" bars={0} rot={(i % 2 ? 1.2 : -1.2) + g * 24} o={1 - g * 0.9} hot={i < 5 && k > b + 0.3} />; })}
      {range(5).map((i) => <Tick key={i} x={tx + 150} y={GY - 26 - i * 48 + 6} e={p(k, b + 0.3 + i * 0.1, b + 0.55 + i * 0.1)} s={0.7} />)}
      {range(14).map((i) => { const u = p(k, a + 0.3 + i * 0.05, a + 0.6 + i * 0.05, back); return u > 0 ? <Coin key={i} x={CX + 230 + (i % 5) * 52 + (Math.floor(i / 5) % 2) * 26} y={GY - 22 - Math.floor(i / 5) * 34} r={24 * u} /> : null; })}
      <text x={CX + 360} y={GY - 250} fontFamily={SANS} fontSize={120} fontWeight={800} fill={WH} textAnchor="middle" filter="url(#glow)" opacity={p(k, a, a + 0.3)}>{`£${fmt(val)}`}</text>
      <Lbl x={CX + 360} y={GY - 184} s={22} o={p(k, a + 0.3, a + 0.7)}>A MONTH</Lbl>
    </g>); },
  /* not a pay rise, the same money working for you: the pile flies into the money box; the dial turns, the box glows */
  work: ({k, d, ev}) => { const a = E(ev, 0, 0.3), s0 = E(ev, 1, d * 0.4), w = E(ev, 2, d * 0.75); const bx = CX + 320; return (
    <g><Spot x={bx} w={340} />
      <g opacity={1 - p(k, s0, s0 + 0.3)}><Pop x={CX - 340} y={GY - 360} text="PAY RISE" k={k} at={0.1} s={26} /><g opacity={p(k, a + 0.1, a + 0.4)}><path d={`M${CX - 520},${GY - 340} H${CX - 160}`} stroke={WH} strokeWidth={8} strokeLinecap="round" strokeDasharray={360} strokeDashoffset={360 * (1 - p(k, a + 0.1, a + 0.5))} /></g></g>
      {range(14).map((i) => { const u = p(k, s0 + i * 0.07, s0 + i * 0.07 + 0.7, inOut); const sx = CX - 330 + (i % 5) * 52, sy = GY - 22 - Math.floor(i / 5) * 34; if (u <= 0 || u >= 1) return u <= 0 ? <Coin key={i} x={sx} y={sy} r={24} o={p(k, 0, 0.3)} /> : null; return <Coin key={i} x={lerp(sx, bx, u)} y={lerp(sy, GY - 350, u) - Math.sin(u * Math.PI) * 220} r={24 - 8 * u} />; })}
      <MoneyBox x={bx} glow={0.3 + 0.6 * p(k, w, w + 0.6)} dial={p(k, s0, w + 0.5, inOut) * 1.2} />
      <Burst x={bx} y={GY - 150} e={p(k, w, w + 1.0, lin)} r={230} />
      <Pop x={bx} y={GY - 410} text="WORKING FOR YOU" k={k} at={w + 0.1} s={22} />
    </g>); },
  /* stop paying for what you forgot you bought: the tap is shut, nothing drips (sits under the closing line) */
  final: ({k}) => (
    <g><Spot x={CX} w={380} />
      <Tap x={CX - 700} shut={p(k, 0.1, 0.9, inOut)} />
      <Tick x={CX - 620} y={GY - 120} e={p(k, 1.1, 1.6)} s={1.6} />
      {[CX + 640].map((x, i) => <Stone key={i} x={x} kind={0} e={1} o={0.4} epi="GONE" />)}
    </g>),
};

/* ------------------------------------------------------------------ main */
const ALT = "STOP PAYING FOR|WHAT YOU FORGOT YOU BOUGHT";
const STARS = range(70).map((i) => ({x: hash(i) * W, y: hash(i + 99) * H * 0.75, r: 0.6 + hash(i + 7) * 1.4, ph: hash(i + 3) * 6}));

export const Tryzon4: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string}[];
  const demos = TLD.demos as {s: number; d: number; id: string; ev?: number[]}[];
  const SPLIT: number = TLD.split ?? 1e9;
  const BRAND: number = TLD.brand ?? TLD.duration;
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L0 = lines[li];
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const endTxt = p(t, SPLIT, SPLIT + 0.8);
  // camera: slow continuous drift + a gentle push; scenes slide in from the right (one transition style)
  const camX = Math.sin(t * 0.21) * 26, camS = 1.0 + 0.015 * Math.sin(t * 0.13);

  const scene = (j: number) => {
    if (j < 0 || j >= demos.length) return null;
    const dj = demos[j], Dj = D[dj.id];
    if (!Dj) return null;
    const kj = clamp(t - dj.s, 0, dj.d + 0.6);
    let x = 0, o = 1;
    if (j === di && di > 0) { const e = p(t, dj.s, dj.s + 0.55, inOut); x = (1 - e) * 420; o = clamp(e * 1.6); }
    if (j === di - 1) { const e = p(t, demos[di].s, demos[di].s + 0.55, inOut); x = -e * 420; o = 1 - clamp(e * 2.2); if (o <= 0) return null; }
    const push = 1.04 + 0.06 * clamp(kj / Math.max(1, dj.d));
    return <g key={j} opacity={o * (1 - endTxt * 0.6)} transform={`translate(${x} 0) translate(${CX} ${GY}) scale(${push}) translate(${-CX} ${-GY})`}><g filter="url(#glow)"><Dj k={kj} d={dj.d} ev={dj.ev || []} /></g></g>;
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
          <clipPath id="gnd"><rect x={-400} y={-400} width={W + 800} height={GY + 400} /></clipPath>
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
        {/* closing line: big letter-spaced caps */}
        <g opacity={endTxt * (1 - brand)}>
          {parts.map((ln, j) => <text key={j} x={CX} y={H / 2 - 60 + j * 90} fontFamily={SANS} fontSize={66} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={14} filter="url(#glow)">{ln}</text>)}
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
