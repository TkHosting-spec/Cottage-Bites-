import React from 'react';
import {Badge, C, Card, Highlight, Moon, Mountain, SERIF, clamp, hash, inOut, kf, lerp, out, p, range, snap} from '../quiet/kit';

/* type in the "glow" house style of Wealth Is Quieter v2: Outfit for labels and numbers, Prata for statements */
const SANS2 = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const Tx: React.FC<{x: number; y: number; s: number; f?: 'serif' | 'sans'; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, f = 'sans', w = 600, c = C.silver, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={f === 'serif' ? SERIF : SANS2} fontSize={s} fontWeight={f === 'serif' ? 400 : Math.max(500, w)} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);
const Label: React.FC<{x: number; y: number; children: React.ReactNode; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, children, c = C.mute, a = 'middle', o = 1, s = 24}) => (
  <Tx x={x} y={y} s={s} w={700} c={c} a={a} ls={s * 0.3} o={o}>{children}</Tx>
);

/**
 * A BIGGER INCOME DOESN'T GUARANTEE A RICHER LIFE — scene library (1920×1080, rendered ×2 for 4K).
 * Identity: Millionaire Mindset guide (brand edition) — navy #0F131C, panels #182030, silver, Electric Blue, Prata + Raleway,
 * guide cards with a blue left bar, numbered blue badges, highlight boxes, moonlit mountains, starfield sparkles.
 * Every scene gets u (local seconds), d (shot length) and P (props) so one scene can serve many shots.
 */
export type SP = {u: number; d: number; t: number; P: Record<string, any>};
export const W = 1920;
export const H = 1080;
const CX = W / 2;
const lin = (x: number) => x;
const gbp = (v: number) => (v < 0 ? '−£' : '£') + Math.round(Math.abs(v)).toLocaleString('en-GB');

export const Stars: React.FC<{t: number; n?: number; seed?: number; o?: number}> = ({t, n = 90, seed = 3, o = 1}) => (
  <g opacity={o}>{range(n).map((i) => {
    const x = hash(i * 3.1 + seed) * W, y = hash(i * 7.7 + seed) * H, r = 0.8 + hash(i + seed * 9) * 2.2;
    const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.5 + hash(i) * 1.3) + i));
    return hash(i * 1.3 + seed) > 0.9
      ? <path key={i} d={`M${x},${y - r * 4} L${x + r * .8},${y} L${x},${y + r * 4} L${x - r * .8},${y} Z M${x - r * 4},${y} L${x},${y + r * .8} L${x + r * 4},${y} L${x},${y - r * .8} Z`} fill={C.blue2} opacity={tw} />
      : <circle key={i} cx={x} cy={y} r={r * 0.55} fill={C.silver} opacity={tw * 0.55} />;
  })}</g>
);
/** scenes are transparent: the global aurora + starfield (Doc.tsx) live behind every shot */
const BG: React.FC<{t: number; tone?: 'navy' | 'deep' | 'panel'; stars?: boolean}> = ({tone}) => (
  null
);
const Head: React.FC<{u: number; label?: string; title?: string; y?: number}> = ({u, label, title, y = 150}) => {
  const k = p(u, 0.05, 0.5), w = p(u, 0.1, 0.7);
  return (
    <g>
      {label && <g opacity={k}>
        <line x1={CX - 40 - 420 * w} y1={y - 58} x2={CX - 40 - 20 * w} y2={y - 58} stroke={C.blue} strokeWidth={2} opacity={0.8} />
        <line x1={CX + 40 + 20 * w} y1={y - 58} x2={CX + 40 + 420 * w} y2={y - 58} stroke={C.blue} strokeWidth={2} opacity={0.8} />
        <Label x={CX} y={y - 50 + (1 - k) * 14} s={24} c={C.blue2}>{label}</Label>
      </g>}
      {title && <Tx x={CX} y={y + 20 + (1 - p(u, 0.15, 0.6)) * 30} s={62} f="serif" o={p(u, 0.15, 0.6)}>{title}</Tx>}
    </g>
  );
};
export const Icon: React.FC<{k: string; x: number; y: number; s?: number; c?: string; o?: number}> = ({k, x, y, s = 1, c = C.silver, o = 1}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 2.6 / s, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const sh: Record<string, React.ReactNode> = {
    flat: <><path d="M-22,22 V-6 L0,-22 L22,-6 V22 Z" {...st} /><rect x={-8} y={6} width={16} height={16} {...st} /></>,
    car: <><path d="M-26,8 V0 L-18,-10 H16 L24,0 V8 Z" {...st} /><circle cx={-14} cy={10} r={5} {...st} /><circle cx={14} cy={10} r={5} {...st} /></>,
    plane: <path d="M-24,4 L24,-6 L18,0 L-4,6 L-10,18 L-14,18 L-12,6 L-22,8 Z" {...st} />,
    sub: <><rect x={-20} y={-14} width={40} height={28} rx={5} {...st} /><path d="M-6,-6 L8,0 L-6,6 Z" {...st} /></>,
    food: <><circle r={16} {...st} /><path d="M-26,-14 V14 M26,-14 V14" {...st} /></>,
    bag: <><path d="M-18,-8 H18 L22,24 H-22 Z" {...st} /><path d="M-9,-8 V-14 A9,9 0 0 1 9,-14 V-8" {...st} /></>,
    house: <><path d="M-22,-2 L0,-22 L22,-2 V22 H-22 Z" {...st} /><path d="M-6,22 V8 H6 V22" {...st} /></>,
    chart: <><path d="M-22,22 V-22 M-22,22 H22" {...st} /><path d="M-16,12 L-6,2 L4,8 L18,-12" {...st} /></>,
    shop: <><path d="M-22,-6 H22 L18,-20 H-18 Z M-20,-6 V22 H20 V-6" {...st} /><path d="M-6,22 V8 H6 V22" {...st} /></>,
    phone: <><rect x={-13} y={-22} width={26} height={44} rx={5} {...st} /><path d="M-4,16 H4" {...st} /></>,
    diamond: <path d="M-18,-8 L-8,-20 H8 L18,-8 L0,20 Z M-18,-8 H18 M-8,-20 L0,-8 L8,-20 M0,-8 V20" {...st} />,
    shield: <path d="M0,-22 L18,-14 V2 Q18,16 0,24 Q-18,16 -18,2 V-14 Z" {...st} />,
    ticket: <><path d="M-24,-12 H24 V-4 A4,4 0 0 0 24,4 V12 H-24 V4 A4,4 0 0 0 -24,-4 Z" {...st} /><path d="M6,-12 V12" strokeDasharray="3 3" {...st} /></>,
    cal: <><rect x={-20} y={-16} width={40} height={36} rx={4} {...st} /><path d="M-20,-6 H20 M-10,-22 V-12 M10,-22 V-12" {...st} /></>,
    wallet: <><rect x={-22} y={-14} width={44} height={30} rx={6} {...st} /><path d="M10,-2 H22 V8 H10 Z" {...st} /></>,
    book: <path d="M-20,-14 Q-10,-18 0,-12 Q10,-18 20,-14 V16 Q10,12 0,18 Q-10,12 -20,16 Z M0,-12 V18" {...st} />,
    skill: <><circle r={8} {...st} /><path d="M0,-22 V-14 M0,14 V22 M-22,0 H-14 M14,0 H22 M-15,-15 L-10,-10 M10,10 L15,15 M-15,15 L-10,10 M10,-10 L15,-15" {...st} /></>,
    gear: <><circle r={9} {...st} /><circle r={18} {...st} strokeDasharray="6 5" /></>,
    umbrella: <><path d="M-22,0 A22,20 0 0 1 22,0 Z" {...st} /><path d="M0,0 V18 A5,5 0 0 1 -8,18" {...st} /></>,
  };
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>{sh[k]}</g>;
};
export const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 26, o = 1}) => (
  <g opacity={o}><ellipse cx={x} cy={y + r * 0.18} rx={r} ry={r * 0.32} fill={C.blue3} /><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="url(#qBlueV)" stroke={C.blue2} strokeWidth={1.4} /></g>
);
const Axis: React.FC<{x0: number; y0: number; w: number; h: number; xl?: string[]; o?: number}> = ({x0, y0, w, h, xl = [], o = 1}) => (
  <g opacity={o}>
    <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={C.line2} strokeWidth={2} />
    <line x1={x0} y1={y0} x2={x0} y2={y0 - h} stroke={C.line2} strokeWidth={2} />
    {xl.map((l, i) => <Tx key={i} x={x0 + (w * i) / Math.max(1, xl.length - 1)} y={y0 + 36} s={20} w={500} c={C.mute} ls={2}>{l}</Tx>)}
  </g>
);
const poly = (pts: [number, number][]) => pts.map((q) => q.join(',')).join(' ');
const fv = (pmt: number, rate: number, months: number, fee = 0) => { const r = Math.pow(1 + rate - fee, 1 / 12) - 1; let b = 0; for (let i = 0; i < months; i++) b = b * (1 + r) + pmt; return b; };

/* ===================================================================== scenes */

/** chapter title: rushing perspective grid, giant outlined numeral, light sweep, masked type */
export const Title: React.FC<SP> = ({u, d, t, P}) => {
  const k = p(u, 0, 0.9), rush = u * 1.6;
  const vy = 560;
  return (
    <g>
      {/* perspective floor rushing toward camera */}
      <g opacity={0.9 * k}>
        {range(22).map((i) => { const x = -1600 + i * 240; return <line key={`v${i}`} x1={CX + (x - CX) * 0.04} y1={vy} x2={x + (x - CX) * 0.6} y2={H + 40} stroke={C.blue} strokeWidth={1.6} opacity={0.35} />; })}
        {range(14).map((i) => { const z = ((i + rush) % 14) / 14; const y = vy + Math.pow(z, 2.6) * (H - vy + 60); return <line key={`h${i}`} x1={-700} y1={y} x2={W + 700} y2={y} stroke={C.blue2} strokeWidth={1 + z * 2.4} opacity={0.08 + z * 0.5} />; })}
        <rect x={-700} y={vy - 4} width={W + 1400} height={120} fill="url(#rHorizon)" />
      </g>
      {/* giant outline numeral */}
      {P.n && <text x={W - 140} y={760} fontFamily={SERIF} fontSize={760} fill="none" stroke={C.blue} strokeWidth={3} strokeOpacity={0.55} textAnchor="end"
        transform={`translate(${(1 - k) * 160} 0) scale(${1 + u * 0.012})`} style={{transformOrigin: '1600px 500px'}}>{P.n.padStart(2, '0')}</text>}
      {!P.n && <Moon x={1500} y={lerp(380, 330, p(u, 0, d, inOut))} r={90} />}
      {/* light sweep */}
      <rect x={-600 + p(u, 0.25, 1.3, inOut) * 3000} y={-200} width={260} height={1500} fill="url(#rSweep)" transform="rotate(18 960 540)" />
      <g>
        {P.n && <Badge x={200} y={420} n={P.n} r={38} o={p(u, 0.15, 0.5)} />}
        <Tx x={P.n ? 262 : 170} y={432} s={26} w={600} c={C.blue2} ls={10 - 4 * k} a="start" o={p(u, 0.2, 0.6)}>{P.kicker}</Tx>
        <clipPath id={`tc${Math.round(d * 1000)}`}><rect x={100} y={480} width={1500} height={P.big ? 260 : 240} /></clipPath>
        <g clipPath={`url(#tc${Math.round(d * 1000)})`}>
          <g transform={`translate(0 ${(1 - p(u, 0.25, 0.85)) * 130})`}><Tx x={170} y={590} s={P.big ? 104 : 96} f="serif" a="start">{P.l1}</Tx></g>
          {P.l2 && <g transform={`translate(0 ${(1 - p(u, 0.4, 1.0)) * 130})`}><Tx x={170} y={700} s={P.big ? 104 : 96} f="serif" a="start" c={C.blue2}>{P.l2}</Tx></g>}
        </g>
        <rect x={170} y={740} width={520 * p(u, 0.6, 1.3, inOut)} height={4} fill={C.blue} />
      </g>
    </g>
  );
};

/** approximate Prata advance widths (em) for word layout */
const pw = (w: string) => 1.12 * [...w].reduce((a, ch) => a + ("il.,'’!|:;".includes(ch) ? 0.28 : 'fjrt'.includes(ch) ? 0.36 : ch === 'I' ? 0.36 : 'mwMW'.includes(ch) ? 0.84 : /[A-Z]/.test(ch) ? 0.68 : /[0-9£]/.test(ch) ? 0.56 : '?'.includes(ch) ? 0.45 : 0.53), 0);

/** kinetic type: words rise in one by one, keyword glows, a decorative motion layer behind keeps the frame alive */
export const Quote: React.FC<SP> = ({u, d, t, P}) => {
  const lines: string[] = P.lines;
  const fs = (P.s ?? 70) * 1.3, lh = fs * 1.22;
  const y0 = 560 - ((lines.length - 1) * lh) / 2 + fs * 0.32;
  const deco0 = P.deco ?? ['rings', 'beam', 'orbit', 'grid'][Math.floor(hash(lines[0].length * 1.7) * 4)];
  const deco = deco0 === 'grid' ? 'rings' : deco0;
  let wi = 0;
  return (
    <g>
      {deco === 'rings' && <g opacity={0.5}>{range(5).map((i) => { const r = ((u * 120 + i * 180) % 900); return <circle key={i} cx={CX} cy={540} r={r} fill="none" stroke={C.blue} strokeWidth={2} opacity={(1 - r / 900) * 0.6} />; })}</g>}
      {deco === 'beam' && <g><polygon points={`${CX - 40 + Math.sin(u) * 80},-20 ${CX + 40 + Math.sin(u) * 80},-20 ${CX + 520},${H} ${CX - 520},${H}`} fill="url(#qBlueCone)" opacity={0.7} /></g>}
      {deco === 'orbit' && <g transform={`rotate(${u * 14} ${CX} 540)`} opacity={0.6}>
        <ellipse cx={CX} cy={540} rx={760} ry={300} fill="none" stroke={C.blue} strokeWidth={1.6} strokeDasharray="4 14" />
        <circle cx={CX + 760} cy={540} r={9} fill={C.blue2} /><circle cx={CX - 760} cy={540} r={6} fill={C.blue2} opacity={0.6} />
        <ellipse cx={CX} cy={540} rx={560} ry={200} fill="none" stroke={C.blue2} strokeWidth={1} opacity={0.5} transform={`rotate(${-u * 30} ${CX} 540)`} />
      </g>}
      {deco === 'grid' && <g opacity={0.35} transform={`translate(${-(u * 40) % 60} ${-(u * 25) % 60})`}><rect x={-60} y={-60} width={W + 120} height={H + 120} fill="url(#rGrid)" /></g>}
      <ellipse cx={CX} cy={540} rx={700} ry={220} fill="url(#qGlow)" opacity={0.5} />
      {lines.map((l, li) => {
        const words = l.split(' ');
        const sp = 0.25 * fs, ws = words.map((w) => pw(w) * fs);
        const tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
        let x = CX - tot / 2;
        return words.map((w, j) => {
          const wpx = ws[j], cx0 = x + wpx / 2; x += wpx + sp;
          const k = p(u, 0.08 + wi * 0.07, 0.5 + wi * 0.07, snap); wi++;
          const blue = P.blue === li, hl = P.hl === li;
          return (
            <g key={`${li}-${j}`} opacity={clamp(k * 1.4)} transform={`translate(${cx0} ${y0 + li * lh + (1 - k) * 50}) scale(${0.8 + 0.2 * k})`}>
              {hl && <rect x={-wpx / 2 - 10} y={-fs * 0.86} width={(wpx + sp + 4) * p(u, 0.6 + wi * 0.05, 1.0 + wi * 0.05)} height={fs * 1.12} rx={6} fill={C.blue} opacity={0.4} />}
              {blue && <text x={0} y={0} fontFamily={SERIF} fontSize={fs} fill={C.blue} textAnchor="middle" filter="url(#qBlur)" opacity={0.8}>{w}</text>}
              <Tx x={0} y={0} s={fs} f="serif" c={blue ? C.blue2 : C.white}>{w}</Tx>
            </g>
          );
        });
      })}
    </g>
  );
};

/** giant rolling number with glow, burst ring and rising sparks */
export const BigNumber: React.FC<SP> = ({u, d, t, P}) => {
  const k = p(u, 0.2, Math.min(1.8, d * 0.7), out);
  const v = (P.from ?? 0) + (P.value - (P.from ?? 0)) * k;
  const txt = (P.prefix ?? '£') + (P.dec ? v.toFixed(P.dec) : Math.round(v).toLocaleString('en-GB')) + (P.suffix ?? '');
  const burst = p(u, Math.min(1.8, d * 0.7), Math.min(1.8, d * 0.7) + 0.9, out);
  return (
    <g>
      <ellipse cx={CX} cy={560} rx={900} ry={330} fill="url(#qGlow)" opacity={0.6 + 0.3 * Math.sin(u * 3)} />
      {burst > 0 && burst < 1 && <circle cx={CX} cy={540} r={200 + burst * 900} fill="none" stroke={C.blue2} strokeWidth={6 * (1 - burst)} opacity={1 - burst} />}
      {range(28).map((i) => { const ph = (u * (0.25 + hash(i) * 0.3) + hash(i * 3)) % 1; return <circle key={i} cx={260 + hash(i * 5) * 1400} cy={1000 - ph * 900} r={1.5 + hash(i) * 3} fill={C.blue2} opacity={Math.sin(ph * Math.PI) * 0.8} />; })}
      {P.label && <Label x={CX} y={330} s={28} c={C.blue2} o={p(u, 0, 0.4)}>{P.label}</Label>}
      <text x={CX} y={640} fontFamily={SANS2} fontWeight={800} fontSize={(P.fs ?? 250) * 0.92} fill={C.blue} textAnchor="middle" filter="url(#qBlur)" opacity={0.6}>{txt}</text>
      <Tx x={CX} y={640} s={(P.fs ?? 250) * 0.92} w={800} c={C.white}>{txt}</Tx>
      {P.sub && <Tx x={CX} y={770} s={40} w={500} c={C.mute} o={p(u, 0.6, 1.1)}>{P.sub}</Tx>}
    </g>
  );
};

/** coins spiralling into a glowing core (compounding, retention) */
export const Vortex: React.FC<SP> = ({u, d, t, P}) => {
  const n = 46;
  return (
    <g>
      <circle cx={CX} cy={540} r={260 + Math.sin(u * 2) * 20} fill="url(#qGlow)" />
      <circle cx={CX} cy={540} r={70 + p(u, 0, d) * 60} fill="url(#qMoon)" />
      {range(n).map((i) => {
        const ph = (u * 0.22 + i / n) % 1, a = i * 2.4 + u * (1.2 + ph * 2.5), r = 820 * (1 - ph);
        const x = CX + Math.cos(a) * r, y = 540 + Math.sin(a) * r * 0.48, s = 0.4 + (1 - ph) * 1.1;
        return <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={Math.min(1, ph * 6) * (1 - ph * 0.3)}>
          <ellipse cx={0} cy={5} rx={26} ry={9} fill={C.blue3} /><ellipse cx={0} cy={0} rx={26} ry={9} fill="url(#qBlueV)" stroke={C.blue2} strokeWidth={1.4} /></g>;
      })}
      {P.label && <Label x={CX} y={160} s={26} c={C.blue2} o={p(u, 0.1, 0.5)}>{P.label}</Label>}
      {P.text && <Tx x={CX} y={960} s={54} f="serif" o={p(u, 0.6, 1.1)}>{P.text}</Tx>}
    </g>
  );
};

/** rushing tunnel of frames (momentum shots) */
export const Tunnel: React.FC<SP> = ({u, d, t, P}) => (
  <g>
    {range(16).map((i) => {
      const z = ((i / 16 + u * 0.45) % 1), s = Math.pow(z, 2.2) * 2.6;
      return <rect key={i} x={CX - 480 * s} y={540 - 270 * s} width={960 * s} height={540 * s} rx={20 * s} fill="none" stroke={i % 4 === 0 ? C.blue2 : C.blue} strokeWidth={1 + z * 4} opacity={z * (1 - Math.max(0, z - 0.85) * 6)} transform={`rotate(${(1 - z) * 20 + u * 6} ${CX} 540)`} />;
    })}
    {range(40).map((i) => { const a = hash(i) * Math.PI * 2, ph = (u * 0.8 + hash(i * 7)) % 1, r0 = 80 + ph * 1100; return <line key={`s${i}`} x1={CX + Math.cos(a) * r0} y1={540 + Math.sin(a) * r0} x2={CX + Math.cos(a) * (r0 + 60 + ph * 200)} y2={540 + Math.sin(a) * (r0 + 60 + ph * 200)} stroke={C.blue2} strokeWidth={2} opacity={ph * 0.8} />; })}
    {P.text && <g opacity={p(u, 0.3, 0.8)} transform={`translate(${CX} 560) scale(${0.85 + 0.15 * p(u, 0.3, 1.0, snap)})`}>
      <text x={0} y={0} fontFamily={SERIF} fontSize={P.s ?? 110} fill={C.blue} textAnchor="middle" filter="url(#qBlur)">{P.text}</text>
      <Tx x={0} y={0} s={P.s ?? 110} f="serif" c={C.white}>{P.text}</Tx></g>}
  </g>
);

/** guide card flipping in 3D to reveal its other side */
export const Flip: React.FC<SP> = ({u, d, t, P}) => {
  const f = p(u, d * 0.45, d * 0.45 + 0.6, inOut), a = f * Math.PI, sx = Math.abs(Math.cos(a)), back = f > 0.5;
  const s = back ? P.back : P.front;
  const pop = p(u, 0, 0.5, snap);
  return (
    <g>
      <ellipse cx={CX} cy={880} rx={700 * sx + 100} ry={50} fill="url(#qPool)" />
      <g transform={`translate(${CX} 540) rotate(${Math.sin(u * 1.2) * 2}) scale(${Math.max(0.02, sx) * pop} ${pop})`}>
        <rect x={-560} y={-260} width={1120} height={520} rx={28} fill={C.panel} stroke={back ? C.blue : C.line2} strokeWidth={3} />
        <rect x={-560} y={-260} width={10} height={520} rx={4} fill={C.blue} />
        <rect x={-560} y={-260} width={1120} height={520} rx={28} fill="url(#rSheen)" opacity={0.5 + 0.5 * Math.sin(a)} />
        <Tx x={-480} y={-150} s={28} w={600} c={back ? C.blue2 : C.mute} ls={8} a="start">{s.k}</Tx>
        <Tx x={-480} y={-30} s={76} f="serif" a="start">{s.l1}</Tx>
        {s.l2 && <Tx x={-480} y={70} s={76} f="serif" a="start" c={back ? C.blue2 : C.silver}>{s.l2}</Tx>}
        {s.src && <Tx x={-480} y={190} s={30} w={500} c={C.mute} a="start">{s.src}</Tx>}
      </g>
    </g>
  );
};
/** salary rising year by year while the balance stays flat */
export const SalaryVsBalance: React.FC<SP> = ({u, d, t, P}) => {
  const k = p(u, 0.3, d - 0.3, lin), yrs = 6;
  const x0 = 300, y0 = 860, w = 1320, h = 560;
  return (
    <g>
      <BG t={t} />
      <Head u={u} label={P.label ?? 'FIVE YEARS'} />
      <Axis x0={x0} y0={y0} w={w} h={h} xl={['YEAR 0', '1', '2', '3', '4', 'YEAR 5']} />
      {range(yrs).map((i) => { const kk = clamp(k * yrs - i); const bh = (180 + i * 76) * kk; const x = x0 + (w * i) / (yrs - 1) - 46; return (
        <g key={i}><rect x={x} y={y0 - bh} width={92} height={bh} rx={8} fill={C.panel2} stroke={C.line2} strokeWidth={2} />
          {kk > 0.8 && <Tx x={x + 46} y={y0 - bh - 18} s={22} w={600} c={C.mute}>{gbp(30000 + i * 6000)}</Tx>}</g>
      ); })}
      {P.flat !== false && <polyline points={poly(range(Math.max(2, Math.floor(k * 60) + 1)).map((i) => [x0 + (w * i) / 60, y0 - 90 - Math.sin(i * 0.9) * 10]))} fill="none" stroke={C.blue2} strokeWidth={5} filter="url(#qSoft)" />}
      <g opacity={p(u, 1.2, 1.8)}>
        <Label x={1500} y={y0 - 120} c={C.blue2} s={20}>BANK BALANCE</Label>
        <Label x={1500} y={y0 - 600} s={20}>SALARY</Label>
      </g>
    </g>
  );
};

/** income flows in, money leaves, a small amount stays (flow vs stock) */
export const Tank: React.FC<SP> = ({u, d, t, P}) => {
  const keep: number = P.keep ?? 0.15;
  const level = p(u, 0.6, d, lin) * keep * 3.2;
  return (
    <g>
      <BG t={t} />
      <Head u={u} label={P.label ?? 'FLOW AND STOCK'} />
      {/* inflow pipe */}
      <rect x={260} y={430} width={520} height={60} rx={30} fill={C.panel} stroke={C.line2} strokeWidth={2} />
      {range(10).map((i) => { const x = 270 + (((u * 260 + i * 52) % 520)); return <circle key={i} cx={x} cy={460} r={10} fill={C.blue2} opacity={0.85} />; })}
      <Tx x={520} y={400} s={24} w={600} c={C.mute} ls={5}>{P.in ?? 'INCOME'}</Tx>
      {/* tank */}
      <rect x={780} y={400} width={360} height={460} rx={22} fill={C.bg2} stroke={C.silver2} strokeWidth={3} />
      <rect x={784} y={856 - 450 * clamp(level)} width={352} height={450 * clamp(level)} rx={18} fill="url(#qBlueV)" opacity={0.85} />
      <Tx x={960} y={900 + 0} s={24} w={600} c={C.blue2} ls={5}>{P.stock ?? 'WEALTH'}</Tx>
      {/* outflow */}
      <rect x={1140} y={720} width={520} height={60} rx={30} fill={C.panel} stroke={C.line2} strokeWidth={2} />
      {range(9).map((i) => { const x = 1150 + (((u * 240 + i * 58) % 520)); return <circle key={i} cx={x} cy={750} r={10} fill={C.mute} opacity={0.7} />; })}
      <Tx x={1400} y={830} s={24} w={600} c={C.mute} ls={5}>{P.out ?? 'SPENDING'}</Tx>
      {P.note && <g opacity={p(u, 1.0, 1.6)}><Card x={1240} y={300} w={460} h={110} bar><Tx x={1270} y={368} s={30} f="serif" a="start">{P.note}</Tx></Card></g>}
    </g>
  );
};

/** river vs reservoir metaphor */
export const River: React.FC<SP> = ({u, d, t}) => {
  const fill = p(u, 0.8, d, lin);
  return (
    <g>
      <BG t={t} tone="deep" />
      <Moon x={1500} y={240} r={60} o={0.8} />
      <path d={`M-40,${560 + 0} C400,${520} 600,640 960,600 S1500,520 1960,580`} fill="none" stroke={C.blue} strokeWidth={70} opacity={0.35} />
      {range(24).map((i) => { const tt = ((u * 0.25 + i / 24) % 1); const x = -40 + tt * 2000; const y = 580 + Math.sin(tt * 6) * 30; return <line key={i} x1={x} y1={y} x2={x + 60} y2={y + 2} stroke={C.blue2} strokeWidth={4} opacity={0.7} />; })}
      <path d="M760,620 Q760,860 960,880 Q1160,860 1160,620" fill="none" stroke={C.silver2} strokeWidth={4} />
      <path d={`M770,${880 - 240 * fill} Q960,${870 - 240 * fill + 6} 1150,${880 - 240 * fill} L1150,860 Q960,872 770,860 Z`} fill="url(#qBlueV)" opacity={0.8} />
      <Tx x={360} y={470} s={26} w={600} c={C.mute} ls={6}>INCOME: THE RIVER</Tx>
      <Tx x={960} y={960} s={26} w={600} c={C.blue2} ls={6} o={p(u, 0.8, 1.4)}>WEALTH: WHAT YOU STORE</Tx>
    </g>
  );
};

/** two people, same income, different outcomes (or different income) */
export const TwoTanks: React.FC<SP> = ({u, d, t, P}) => {
  const L = P.left ?? {label: 'PERSON A', keep: 0.15, note: 'keeps 15%'}, R = P.right ?? {label: 'PERSON B', keep: 0.02, note: 'keeps 2%'};
  const k = p(u, 0.6, d, lin);
  const tank = (x: number, s: any, blue: boolean) => (
    <g>
      <rect x={x - 170} y={360} width={340} height={440} rx={22} fill={C.bg2} stroke={blue ? C.blue : C.line2} strokeWidth={3} />
      <rect x={x - 166} y={796 - 430 * clamp(s.keep * 4.4 * k)} width={332} height={430 * clamp(s.keep * 4.4 * k)} rx={18} fill={blue ? 'url(#qBlueV)' : C.dim} opacity={0.85} />
      <Tx x={x} y={300} s={26} w={600} c={blue ? C.blue2 : C.mute} ls={6}>{s.label}</Tx>
      <Tx x={x} y={870} s={36} f="serif">{s.income ?? ''}</Tx>
      <Tx x={x} y={920} s={26} w={500} c={blue ? C.blue2 : C.mute}>{s.note}</Tx>
    </g>
  );
  return <g><BG t={t} />{tank(620, L, true)}{tank(1300, R, false)}</g>;
};

/** income and spending rising together; the gap never widens */
export const Creep: React.FC<SP> = ({u, d, t, P}) => {
  const k = p(u, 0.3, d - 0.2, lin), x0 = 260, y0 = 880, w = 1400, h = 620, n = 50;
  const inc = (i: number) => y0 - 140 - (i / n) * 420, sp = (i: number) => y0 - 110 - (i / n) * 410 + (P.gap ? -(i / n) * 0 : 0);
  const m = Math.max(2, Math.floor(k * n) + 1);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="LIFESTYLE INFLATION" />
      <Axis x0={x0} y0={y0} w={w} h={h} xl={['AGE 25', '', '', '', 'AGE 35']} />
      <polyline points={poly(range(m).map((i) => [x0 + (w * i) / n, inc(i)]))} fill="none" stroke={C.silver} strokeWidth={5} />
      <polyline points={poly(range(m).map((i) => [x0 + (w * i) / n, sp(i)]))} fill="none" stroke={C.blue} strokeWidth={5} filter="url(#qSoft)" />
      <g opacity={p(u, 1, 1.6)}>
        <Tx x={x0 + w + 20} y={inc(n) + 8} s={24} w={600} a="start">INCOME {gbp(lerp(30000, 60000, k))}</Tx>
        <Tx x={x0 + w + 20} y={sp(n) + 44} s={24} w={600} a="start" c={C.blue2}>SPENDING</Tx>
        <Card x={720} y={250} w={480} h={100} bar><Tx x={750} y={314} s={30} f="serif" a="start">Kept: almost nothing extra</Tx></Card>
      </g>
    </g>
  );
};

/** lifestyle upgrades stacking up to meet the income line */
export const Upgrades: React.FC<SP> = ({u, d, t, P}) => {
  const items: [string, string, string][] = P.items ?? [['flat', 'Bigger flat', '+£450'], ['car', 'Car on finance', '+£280'], ['plane', 'Better holidays', '+£150'], ['sub', 'Subscriptions', '+£60'], ['food', 'Eating out', '+£220']];
  return (
    <g>
      <BG t={t} />
      <line x1={260} y1={300} x2={1660} y2={300} stroke={C.silver} strokeWidth={3} strokeDasharray="14 10" />
      <Tx x={1660} y={280} s={22} w={600} c={C.mute} a="end" ls={4}>{P.line ?? 'NEW INCOME'}</Tx>
      {items.map(([k, name, cost], i) => { const kk = p(u, 0.2 + i * (d - 0.6) / items.length, 0.6 + i * (d - 0.6) / items.length, snap); const y = 880 - (i + 1) * 112; return kk > 0 ? (
        <g key={name} opacity={clamp(kk * 2)} transform={`translate(0 ${(1 - kk) * -260})`}>
          <rect x={660} y={y} width={600} height={100} rx={14} fill={C.panel} stroke={C.line2} strokeWidth={2} />
          <Icon k={k} x={720} y={y + 50} s={1.1} c={C.blue2} />
          <Tx x={780} y={y + 60} s={30} f="serif" a="start">{name}</Tx>
          <Tx x={1230} y={y + 60} s={26} w={600} c={C.blue2} a="end">{cost}</Tx>
        </g>
      ) : null; })}
      <line x1={600} y1={882} x2={1320} y2={882} stroke={C.line2} strokeWidth={2} />
    </g>
  );
};

/** a £300 pay rise splitting into pieces that fly away */
export const RaiseSplit: React.FC<SP> = ({u, d, t, P}) => {
  const parts: [string, number, string][] = P.parts ?? [['Subscriptions', 50, 'sub'], ['Car upgrade', 100, 'car'], ['Eating out', 80, 'food'], ['Everything else', 70, 'bag']];
  const split = p(u, 0.8, 1.6, inOut), fly = P.keep ? 0 : p(u, d * 0.62, d * 0.85, inOut);
  let acc = 0;
  return (
    <g>
      <BG t={t} />
      <Label x={CX} y={220} s={22}>{P.label ?? 'A PAY RISE OF £300 A MONTH'}</Label>
      {parts.map(([name, v, ic], i) => { const x0 = 560 + (acc / 300) * 800; const w = (v / 300) * 800; acc += v; const gx = i * 18 * split; const fy = fly * (P.keep ? (i < 2 ? 0 : 0) : -520); return (
        <g key={name} transform={`translate(${gx} ${fy})`} opacity={1 - fly * 0.85}>
          <rect x={x0} y={460} width={w - 4} height={120} rx={12} fill={i % 2 ? C.blue3 : C.blue} opacity={0.9} />
          <Tx x={x0 + w / 2} y={530} s={34} f="serif" c={C.white}>£{v}</Tx>
          <g opacity={split}><Icon k={ic} x={x0 + w / 2} y={660} s={1.1} c={C.blue2} /><Tx x={x0 + w / 2} y={720} s={22} w={500} c={C.mute}>{name}</Tx></g>
        </g>
      ); })}
      <Tx x={CX} y={P.keep ? 900 : 560} s={P.keep ? 48 : 72} f="serif" o={p(u, d * 0.72, d * 0.8)}>{P.end ?? 'Gone within a year.'}</Tx>
    </g>
  );
};

/** hedonic adaptation: happiness spikes and returns to baseline */
export const Adaptation: React.FC<SP> = ({u, d, t}) => {
  const k = p(u, 0.4, d - 0.2, lin), x0 = 300, y0 = 760, w = 1320;
  const f = (x: number) => (x < 0.18 ? 0 : x < 0.3 ? (x - 0.18) / 0.12 : Math.exp(-(x - 0.3) * 6)) * 300;
  const m = Math.max(2, Math.floor(k * 80) + 1);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="HEDONIC ADAPTATION · BRICKMAN ET AL., 1978" />
      <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={C.line2} strokeWidth={2} strokeDasharray="10 10" />
      <Tx x={x0 + w} y={y0 + 40} s={20} w={600} c={C.mute} a="end" ls={3}>BASELINE</Tx>
      <polyline points={poly(range(m).map((i) => [x0 + (w * i) / 80, y0 - f(i / 80)]))} fill="none" stroke={C.blue2} strokeWidth={5} filter="url(#qSoft)" />
      <g opacity={p(u, 0.8, 1.2)} transform={`translate(${x0 + w * 0.24} ${y0 - 360})`}><Icon k="ticket" x={0} y={0} s={2} c={C.silver} /><Tx x={0} y={-60} s={22} w={600} c={C.mute} ls={4}>THE WIN</Tx></g>
      <Tx x={CX} y={930} s={40} f="serif" o={p(u, d * 0.6, d * 0.6 + 0.6)}>New comforts become the new normal.</Tx>
    </g>
  );
};

/** neighbours: comparison across a street of houses */
export const Neighbours: React.FC<SP> = ({u, d, t}) => {
  const k = p(u, 0.4, d - 0.4, inOut);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="RELATIVE INCOME · DUESENBERRY 1949 · LUTTMER 2005" />
      {range(5).map((i) => { const x = 360 + i * 300, big = i === 2 ? 1 : 0.8 + hash(i) * 0.4 * k; return (
        <g key={i} transform={`translate(${x} 760) scale(${big})`}>
          <path d="M-110,0 V-170 L0,-260 L110,-170 V0 Z" fill={C.panel} stroke={i === 2 ? C.blue : C.line2} strokeWidth={3} />
          <rect x={-30} y={-90} width={60} height={90} fill={C.bg} stroke={C.line2} strokeWidth={2} />
          <rect x={-150 / 2} y={-340 - 120 * (i === 2 ? 0.4 : 0.4 + hash(i * 3) * 0.8 * k)} width={0} height={0} />
        </g>
      ); })}
      {range(5).map((i) => { const h = i === 2 ? 120 : 120 + hash(i * 3 + 1) * 160 * k; return <g key={`b${i}`}><rect x={360 + i * 300 - 40} y={960 - h * 0.6} width={80} height={h * 0.6} rx={6} fill={i === 2 ? C.blue : C.dim} /></g>; })}
      <Tx x={CX} y={1040} s={22} w={600} c={C.mute} ls={4} o={p(u, 1, 1.5)}>WHAT THE NEIGHBOURS EARN</Tx>
    </g>
  );
};

/** conspicuous consumption: a spotlit object on a pedestal */
export const Display: React.FC<SP> = ({u, d, t, P}) => (
  <g>
    <BG t={t} tone="deep" />
    <polygon points={`${CX - 80},0 ${CX + 80},0 ${CX + 340},880 ${CX - 340},880`} fill="url(#qCone)" />
    <ellipse cx={CX} cy={880} rx={340} ry={36} fill="url(#qPool)" />
    <rect x={CX - 200} y={700} width={400} height={180} fill={C.panel} stroke={C.line} strokeWidth={2} />
    <g transform={`translate(${CX} ${560 + Math.sin(u * 1.6) * 8}) rotate(${Math.sin(u) * 6})`}><Icon k={P.icon ?? 'diamond'} x={0} y={0} s={5} c={C.silver} /></g>
    <Card x={1260} y={360} w={520} h={170} bar o={p(u, 0.6, 1.2)}>
      <Tx x={1290} y={420} s={22} w={600} c={C.mute} ls={4} a="start">{P.cite ?? 'THORSTEIN VEBLEN, 1899'}</Tx>
      <Tx x={1290} y={480} s={36} f="serif" a="start">{P.term ?? 'Conspicuous consumption'}</Tx>
    </Card>
  </g>
);

/** present bias: a smaller reward now vs a larger one later */
export const NowVsLater: React.FC<SP> = ({u, d, t}) => {
  const tilt = kf(u, [0.6, 2.2], [0, -9]);
  const a = (tilt * Math.PI) / 180, bx = 420, L = {x: CX - Math.cos(a) * bx, y: 600 - Math.sin(a) * bx}, R = {x: CX + Math.cos(a) * bx, y: 600 + Math.sin(a) * bx};
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="PRESENT BIAS" title="A reward today feels bigger than tomorrow's" />
      <polygon points={`${CX},600 ${CX - 60},960 ${CX + 60},960`} fill={C.panel2} />
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.silver2} strokeWidth={10} strokeLinecap="round" />
      {[L, R].map((pt, i) => <g key={i}><path d={`M${pt.x - 150},${pt.y + 120} Q${pt.x},${pt.y + 190} ${pt.x + 150},${pt.y + 120} Z`} fill={C.panel2} stroke={i ? C.blue : C.line2} strokeWidth={3} /><line x1={pt.x} y1={pt.y} x2={pt.x - 120} y2={pt.y + 120} stroke={C.line2} strokeWidth={2} /><line x1={pt.x} y1={pt.y} x2={pt.x + 120} y2={pt.y + 120} stroke={C.line2} strokeWidth={2} /></g>)}
      <Tx x={L.x} y={L.y + 110} s={52} f="serif">£100</Tx><Tx x={L.x} y={L.y + 230} s={22} w={600} c={C.mute} ls={4}>TODAY</Tx>
      <Tx x={R.x} y={R.y + 110} s={52} f="serif" c={C.blue2}>£120</Tx><Tx x={R.x} y={R.y + 230} s={22} w={600} c={C.blue2} ls={4}>NEXT YEAR</Tx>
    </g>
  );
};

/** consumption vs ownership columns */
export const ConsumeOwn: React.FC<SP> = ({u, d, t}) => {
  const k = p(u, 0.6, d - 0.2, lin);
  const L: [string, string, number][] = [['car', 'New car', 32000], ['phone', 'Latest phone', 1200], ['bag', 'Designer goods', 2500]];
  const R: [string, string, number][] = [['house', 'Home equity', 40000], ['chart', 'Index fund', 15000], ['skill', 'Skills', 0]];
  return (
    <g>
      <BG t={t} />
      <line x1={CX} y1={200} x2={CX} y2={960} stroke={C.blue} strokeWidth={2} opacity={0.7} />
      <Label x={CX / 2 + 80} y={230}>CONSUMPTION</Label><Label x={CX * 1.5 - 80} y={230} c={C.blue2}>OWNERSHIP</Label>
      {L.map(([ic, n, v], i) => <Card key={n} x={260} y={300 + i * 220} w={560} h={180} o={p(u, 0.2 + i * 0.15, 0.6 + i * 0.15)}><Icon k={ic} x={330} y={390 + i * 220} s={1.4} c={C.mute} /><Tx x={400} y={378 + i * 220} s={32} f="serif" a="start">{n}</Tx><Tx x={400} y={420 + i * 220} s={24} w={500} c={C.mute} a="start">{gbp(v * lerp(1, 0.55, k))} · loses value</Tx></Card>)}
      {R.map(([ic, n, v], i) => <Card key={n} x={1100} y={300 + i * 220} w={560} h={180} bar o={p(u, 0.4 + i * 0.15, 0.8 + i * 0.15)}><Icon k={ic} x={1170} y={390 + i * 220} s={1.4} c={C.blue2} /><Tx x={1240} y={378 + i * 220} s={32} f="serif" a="start">{n}</Tx><Tx x={1240} y={420 + i * 220} s={24} w={500} c={C.blue2} a="start">{v ? gbp(v * lerp(1, 1.3, k)) + ' · can grow' : 'raises earning power'}</Tx></Card>)}
    </g>
  );
};

/** assets put money in, liabilities take money out */
export const AssetLiability: React.FC<SP> = ({u, d, t}) => (
  <g>
    <BG t={t} />
    <g transform={`translate(${CX} 560)`}><Icon k="wallet" x={0} y={0} s={5} c={C.silver} /></g>
    {range(6).map((i) => { const ph = ((u * 0.6 + i / 6) % 1); return <g key={i}><Coin x={lerp(320, CX - 140, ph)} y={540 + Math.sin(ph * 3.14) * -80} r={22} o={1 - Math.abs(ph - 0.5) * 0.6} /><Coin x={lerp(CX + 140, 1600, ph)} y={600 + Math.sin(ph * 3.14) * 80} r={22} o={0.5} /></g>; })}
    <Card x={180} y={300} w={420} h={130} bar><Tx x={210} y={356} s={22} w={600} c={C.blue2} ls={4} a="start">ASSET</Tx><Tx x={210} y={402} s={30} f="serif" a="start">Puts money in, or grows</Tx></Card>
    <Card x={1320} y={700} w={440} h={130}><Tx x={1350} y={756} s={22} w={600} c={C.mute} ls={4} a="start">LIABILITY</Tx><Tx x={1350} y={802} s={30} f="serif" a="start">Takes money out</Tx></Card>
  </g>
);

/** two earners compared: bars then growth curves (illustrative 5%) */
export const TwoEarners: React.FC<SP> = ({u, d, t, P}) => {
  const curves = P.curves;
  const k = p(u, 0.4, d - 0.3, lin), x0 = 320, y0 = 860, w = 1280, h = 560, n = 240;
  const A = (m: number) => fv(4500 / 12, 0.05, m), B = (m: number) => fv(1200 / 12, 0.05, m), max = A(240);
  const mm = Math.floor(k * n);
  return (
    <g>
      <BG t={t} />
      {!curves ? (
        <g>
          {[[640, 'PERSON A', '£30,000', '15% kept', '£4,500 a year', 0.15, true], [1280, 'PERSON B', '£60,000', '2% kept', '£1,200 a year', 0.02, false]].map(([x, l, inc, kp, amt, f, blue]: any) => (
            <g key={l}>
              <Label x={x} y={250} c={blue ? C.blue2 : C.mute}>{l}</Label>
              <rect x={x - 90} y={820 - (inc === '£60,000' ? 460 : 230)} width={180} height={inc === '£60,000' ? 460 : 230} rx={10} fill={C.panel2} stroke={C.line2} strokeWidth={2} />
              <rect x={x - 90} y={820 - (inc === '£60,000' ? 460 : 230) * f * p(u, 0.8, 1.6) * 3} width={180} height={(inc === '£60,000' ? 460 : 230) * f * p(u, 0.8, 1.6) * 3} rx={10} fill={blue ? C.blue : C.dim} />
              <Tx x={x} y={880} s={40} f="serif">{inc}</Tx>
              <Tx x={x} y={930} s={26} w={600} c={blue ? C.blue2 : C.mute}>{kp} · {amt}</Tx>
            </g>
          ))}
        </g>
      ) : (
        <g>
          <Label x={CX} y={160} s={20}>20 YEARS · ILLUSTRATIVE 5% A YEAR · NOT A GUARANTEE</Label>
          <Axis x0={x0} y0={y0} w={w} h={h} xl={['YR 0', 'YR 5', 'YR 10', 'YR 15', 'YR 20']} />
          <polyline points={poly(range(mm + 1).map((m) => [x0 + (w * m) / n, y0 - (A(m) / max) * h]))} fill="none" stroke={C.blue2} strokeWidth={6} filter="url(#qSoft)" />
          <polyline points={poly(range(mm + 1).map((m) => [x0 + (w * m) / n, y0 - (B(m) / max) * h]))} fill="none" stroke={C.mute} strokeWidth={5} />
          <Tx x={x0 + (w * mm) / n + 16} y={y0 - (A(mm) / max) * h} s={30} f="serif" a="start" c={C.blue2}>A {gbp(A(mm))}</Tx>
          <Tx x={x0 + (w * mm) / n + 16} y={y0 - (B(mm) / max) * h + 10} s={30} f="serif" a="start" c={C.mute}>B {gbp(B(mm))}</Tx>
        </g>
      )}
    </g>
  );
};

/** cash flow ribbons from income into categories */
export const Flow: React.FC<SP> = ({u, d, t, P}) => {
  const cats: [string, number, boolean][] = P.cats ?? [['Essentials', 0.5, false], ['Lifestyle', 0.25, false], ['Safety fund', 0.1, true], ['Investing', 0.1, true], ['Enjoyment', 0.05, false]];
  let y = 300; const k = p(u, 0.4, 1.8, inOut);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label={P.label ?? 'KNOW WHERE IT GOES'} y={120} />
      <rect x={220} y={300} width={60} height={560} rx={12} fill={C.silver2} />
      <Tx x={250} y={900} s={24} w={600} c={C.mute} ls={4}>INCOME</Tx>
      {cats.map(([n, f, blue], i) => { const hh = 560 * f, y1 = y; y += hh; const ty = 260 + i * 140; const x1 = lerp(280, 1300, k); return (
        <g key={n}>
          <path d={`M280,${y1} C800,${y1} 800,${ty} ${x1},${ty} L${x1},${ty + Math.max(8, hh * 0.6)} C800,${ty + Math.max(8, hh * 0.6)} 800,${y1 + hh} 280,${y1 + hh} Z`} fill={blue ? C.blue : C.dim} opacity={blue ? 0.75 : 0.45} />
          <Tx x={1330} y={ty + Math.max(8, hh * 0.6) / 2 + 10} s={30} f="serif" a="start" o={k} c={blue ? C.blue2 : C.silver}>{n}</Tx>
        </g>
      ); })}
    </g>
  );
};

/** emergency fund as shelter */
export const Resilience: React.FC<SP> = ({u, d, t}) => (
  <g>
    <BG t={t} tone="deep" stars={false} />
    {range(70).map((i) => { const x = hash(i) * W, y = ((u * 900 + hash(i * 3) * H) % H); return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 30} stroke={C.mute} strokeWidth={2} opacity={0.5} />; })}
    <g transform={`translate(${CX} 520)`}><Icon k="umbrella" x={0} y={0} s={10} c={C.blue2} /></g>
    {range(Math.floor(p(u, 0.4, d, lin) * 10)).map((i) => <Coin key={i} x={CX - 60 + (i % 2) * 120} y={820 - Math.floor(i / 2) * 22} r={44} />)}
    <Card x={1260} y={760} w={520} h={120} bar o={p(u, 0.6, 1.2)}><Tx x={1290} y={810} s={22} w={600} c={C.blue2} ls={4} a="start">EMERGENCY FUND</Tx><Tx x={1290} y={852} s={30} f="serif" a="start">One bad month, not years of debt</Tx></Card>
  </g>
);

/** compound growth: contributions vs balance (illustrative) */
export const Compound: React.FC<SP> = ({u, d, t, P}) => {
  const k = p(u, 0.3, d - 0.3, lin), x0 = 300, y0 = 870, w = 1320, h = 580;
  const years = 30, n = years * 12, max = fv(300, 0.05, n) * 1.05;
  const mm = Math.max(1, Math.floor(k * n));
  const later = P.later, fee = P.fee;
  const pts = (fn: (m: number) => number, up = mm) => poly(range(up + 1).map((m) => [x0 + (w * m) / n, y0 - (fn(m) / max) * h]));
  return (
    <g>
      <BG t={t} />
      <Label x={CX} y={130} s={20}>£300 A MONTH · ILLUSTRATIVE 5% A YEAR · RETURNS NOT GUARANTEED</Label>
      <Axis x0={x0} y0={y0} w={w} h={h} xl={['YR 0', 'YR 10', 'YR 20', 'YR 30']} />
      <polygon points={`${x0},${y0} ${pts((m) => 300 * m)} ${x0 + (w * mm) / n},${y0}`} fill={C.dim} opacity={0.45} />
      <polyline points={pts((m) => fv(300, 0.05, m))} fill="none" stroke={C.blue2} strokeWidth={6} filter="url(#qSoft)" />
      {later && <polyline points={pts((m) => (m < 120 ? 0 : fv(300, 0.05, m - 120)))} fill="none" stroke={C.mute} strokeWidth={5} strokeDasharray="12 8" />}
      {fee && <polyline points={pts((m) => fv(300, 0.05, m, 0.01))} fill="none" stroke={C.mute} strokeWidth={5} />}
      <g opacity={p(u, 0.6, 1.1)}>
        <Tx x={x0 + 30} y={y0 - h + 30} s={26} w={600} a="start" c={C.mute}>CONTRIBUTED {gbp(300 * mm)}</Tx>
        <Tx x={x0 + 30} y={y0 - h + 90} s={56} f="serif" a="start" c={C.blue2}>{gbp(fv(300, 0.05, mm))}</Tx>
        {later && <Tx x={x0 + 30} y={y0 - h + 150} s={30} f="serif" a="start" c={C.mute}>Started 10 years later: {gbp(mm < 120 ? 0 : fv(300, 0.05, mm - 120))}</Tx>}
        {fee && <Tx x={x0 + 30} y={y0 - h + 150} s={30} f="serif" a="start" c={C.mute}>With 1% extra fees: {gbp(fv(300, 0.05, mm, 0.01))}</Tx>}
      </g>
    </g>
  );
};

/** inflation: a basket shrinking */
export const Inflation: React.FC<SP> = ({u, d, t}) => {
  const k = p(u, 0.5, d - 0.4, inOut), v = 1000 / Math.pow(1.02, 20 * k);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="INFLATION AT 2% A YEAR (THE BANK OF ENGLAND'S TARGET)" />
      <rect x={560} y={360} width={800} height={420} rx={20} fill={C.panel} stroke={C.line2} strokeWidth={2} />
      {range(24).map((i) => { const show = i < Math.round(24 * (v / 1000)); return <rect key={i} x={600 + (i % 8) * 92} y={400 + Math.floor(i / 8) * 120} width={72} height={96} rx={10} fill={show ? C.blue : C.faint} opacity={show ? 0.85 : 0.5} />; })}
      <Tx x={CX} y={880} s={64} f="serif">£1,000 buys {gbp(v)}</Tx>
      <Tx x={CX} y={940} s={24} w={600} c={C.mute} ls={4}>OF TODAY'S GOODS AFTER {Math.round(20 * k)} YEARS</Tx>
    </g>
  );
};

/** risk: markets fall as well as rise */
export const Risk: React.FC<SP> = ({u, d, t}) => {
  const k = p(u, 0.3, d - 0.2, lin), n = 120, x0 = 260, y0 = 760, w = 1400;
  const f = (i: number) => i * 3.4 + Math.sin(i * 0.31) * 40 + Math.sin(i * 0.11) * 70 - (i > 60 && i < 75 ? (i - 60) * 9 : i >= 75 ? 135 - (i - 75) * 1.2 : 0);
  const m = Math.max(2, Math.floor(k * n) + 1);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="RISK" title="Markets fall as well as rise" />
      <polyline points={poly(range(m).map((i) => [x0 + (w * i) / n, y0 - f(i) * 1.1]))} fill="none" stroke={C.blue2} strokeWidth={5} filter="url(#qSoft)" />
      <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={C.line2} strokeWidth={2} />
    </g>
  );
};

/** the wealth system: four numbered steps on the guide's hairline */
export const System: React.FC<SP> = ({u, d, t, P}) => {
  const steps: [string, string][] = [['Earn', 'Grow skills and income'], ['Retain', 'Keep before you spend'], ['Allocate', 'Give every pound a job'], ['Invest', 'Diversified, low cost']];
  const upto: number = P.upto ?? 4;
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="A WEALTH SYSTEM" />
      <line x1={260} y1={560} x2={lerp(260, 1660, p(u, 0.2, d * 0.8, inOut))} y2={560} stroke={C.blue} strokeWidth={3} />
      {steps.slice(0, upto).map(([n, s], i) => { const x = 380 + i * 390, k = p(u, 0.3 + i * (d * 0.7) / 4, 0.7 + i * (d * 0.7) / 4, snap); return (
        <g key={n} opacity={clamp(k)}>
          <Badge x={x} y={560} n={String(i + 1)} r={34} />
          <Card x={x - 160} y={640} w={320} h={170} bar><Tx x={x - 130} y={705} s={40} f="serif" a="start">{n}</Tx><Tx x={x - 130} y={760} s={24} w={500} c={C.mute} a="start">{s}</Tx></Card>
        </g>
      ); })}
      {P.auto && <g opacity={p(u, 0.4, 1)}><Card x={760} y={300} w={400} h={110} bar glow={0.5}><Icon k="gear" x={820} y={355} s={1.2} c={C.blue2} /><Tx x={870} y={368} s={34} f="serif" a="start">Then automate it</Tx></Card></g>}
    </g>
  );
};

/** allocation jars */
export const Jars: React.FC<SP> = ({u, d, t}) => {
  const jars: [string, number][] = [['Essentials', 0.85], ['Safety', 0.45], ['Goals', 0.55], ['Enjoyment', 0.35]];
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="GIVE EVERY POUND A JOB" />
      {jars.map(([n, f], i) => { const x = 420 + i * 360, k = p(u, 0.3 + i * 0.3, 1.6 + i * 0.3, inOut); return (
        <g key={n}>
          <path d={`M${x - 110},380 V820 Q${x - 110},860 ${x - 70},860 H${x + 70} Q${x + 110},860 ${x + 110},820 V380`} fill="none" stroke={C.silver2} strokeWidth={4} />
          <rect x={x - 104} y={856 - 470 * f * k} width={208} height={470 * f * k} rx={14} fill={i === 1 || i === 2 ? 'url(#qBlueV)' : C.dim} opacity={0.85} />
          <Tx x={x} y={920} s={32} f="serif">{n}</Tx>
        </g>
      ); })}
    </g>
  );
};

/** automation: transfers ticking off on payday each month */
export const Automate: React.FC<SP> = ({u, d, t}) => (
  <g>
    <BG t={t} />
    <Head u={u} label="AUTOMATIC, ON PAYDAY" />
    {range(12).map((i) => { const x = 300 + (i % 6) * 230, y = 360 + Math.floor(i / 6) * 270, k = p(u, 0.3 + i * (d - 0.8) / 12, 0.6 + i * (d - 0.8) / 12, snap); return (
      <g key={i}>
        <rect x={x} y={y} width={200} height={220} rx={16} fill={C.panel} stroke={k > 0.5 ? C.blue : C.line} strokeWidth={2} />
        <Tx x={x + 100} y={y + 50} s={22} w={600} c={C.mute} ls={3}>{['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][i]}</Tx>
        <g opacity={clamp(k)} transform={`translate(${x + 100} ${y + 130}) scale(${k})`}><circle r={40} fill={C.blue} /><path d="M-16,0 l11,11 l22,-24" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>
      </g>
    ); })}
  </g>
);

/** different starting points: staircases of different heights */
export const Starts: React.FC<SP> = ({u, d, t}) => (
  <g>
    <BG t={t} />
    <Head u={u} label="DIFFERENT STARTING POINTS" />
    {[0, 1, 2].map((s) => { const x0 = 300 + s * 480, base = 880, lift = s * 90; return (
      <g key={s}>
        <rect x={x0} y={base - lift} width={360} height={lift + 2} fill={C.panel2} />
        {range(5).map((i) => { const k = p(u, 0.4 + i * 0.3 + s * 0.15, 0.8 + i * 0.3 + s * 0.15, snap); return <rect key={i} x={x0 + i * 72} y={base - lift - (i + 1) * 70 * k} width={72} height={(i + 1) * 70 * k} fill={C.panel} stroke={C.blue} strokeWidth={2} opacity={clamp(k * 2)} />; })}
      </g>
    ); })}
    <Tx x={CX} y={980} s={36} f="serif" o={p(u, 1.8, 2.4)}>Every staircase still goes up.</Tx>
  </g>
);

/** final: moonlit mountain with the closing line */
export const Finale: React.FC<SP> = ({u, d, t, P}) => (
  <g>
    <BG t={t} tone="deep" />
    <Moon x={CX + 620} y={lerp(760, 600, p(u, 0, d, inOut))} r={80} />
    <Mountain x={CX} base={1080} w={2000} h={lerp(360, 460, p(u, 0, d, inOut))} />
    {(P.lines as string[]).map((l, i) => { const k = p(u, 0.4 + i * 0.6, 1.1 + i * 0.6); return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 20})`}><Tx x={CX} y={230 + i * 92} s={P.s ?? 64} f="serif" c={i === (P.blue ?? -1) ? C.blue2 : C.silver}>{l}</Tx></g>; })}
  </g>
);

/** a guide-style research card */
export const Cite: React.FC<SP> = ({u, d, t, P}) => (
  <g>
    <BG t={t} />
    <Card x={460} y={330} w={1000} h={420} bar glow={0.3 * p(u, 0.3, 0.9)} o={p(u, 0.1, 0.6)}>
      <Tx x={510} y={420} s={24} w={600} c={C.blue2} ls={6} a="start">{P.kicker}</Tx>
      <Tx x={510} y={510} s={52} f="serif" a="start">{P.l1}</Tx>
      {P.l2 && <Tx x={510} y={580} s={52} f="serif" a="start">{P.l2}</Tx>}
      <Tx x={510} y={690} s={26} w={500} c={C.mute} a="start">{P.src}</Tx>
    </Card>
  </g>
);

/** month-end balance: payday spike draining to the same low */
export const MonthEnd: React.FC<SP> = ({u, d, t}) => {
  const k = p(u, 0.3, d - 0.2, lin), n = 180, x0 = 260, y0 = 820, w = 1400;
  const f = (i: number) => { const m = (i % 30) / 30; return (1 - m) * (260 + Math.floor(i / 30) * 40); };
  const mm = Math.max(2, Math.floor(k * n) + 1);
  return (
    <g>
      <BG t={t} />
      <Head u={u} label="PAYDAY TO PAYDAY" />
      <polyline points={poly(range(mm).map((i) => [x0 + (w * i) / n, y0 - f(i)]))} fill="none" stroke={C.blue2} strokeWidth={4} filter="url(#qSoft)" />
      <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={C.line2} strokeWidth={2} />
      <Tx x={CX} y={940} s={34} f="serif" o={p(u, 1.4, 2)}>Higher peaks. The same month-end.</Tx>
    </g>
  );
};

export const SCENES: Record<string, React.FC<SP>> = {
  Title, Quote, SalaryVsBalance, Tank, River, TwoTanks, Creep, Upgrades, RaiseSplit, Adaptation, Neighbours, Display, NowVsLater,
  ConsumeOwn, AssetLiability, TwoEarners, Flow, Resilience, Compound, Inflation, Risk, System, Jars, Automate, Starts, Finale, Cite, MonthEnd,
  BigNumber, Vortex, Tunnel, Flip,
};
