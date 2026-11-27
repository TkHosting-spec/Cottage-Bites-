import React from 'react';
import {Check, Front, POSE, Skyline, clamp, hash, inOut, kf, lerp, lin, out, p, range, run, snap, walk} from '../firsthour/lib';

/**
 * YOU BECOME WHO YOU BELIEVE YOU ARE — Confidence Accelerator guide language (sampled from the guide PDF):
 * white pages, pale-blue cards #CEE6FD with #84C1FA / #B5DAFC borders, deep-navy headings #091C53, slate body #495D89,
 * chart blues #03274A → #064B8C → #086FCF, Plus Jakarta Sans. The individual is the guide's abstract "self" mark
 * (a royal-blue circle): no human figures (project rule).
 * Key names are kept from the shared engine: gold* = the accent ramp (blues here), butter = headings, olive = callout band.
 */
export const C = {
  char: '#06143A', char2: '#081B48', char3: '#0B2358', card: '#0E2C6A', card2: '#0C2660', line: '#1F4C8F',
  butter: '#FFFFFF', butterDim: '#B5DAFC', olive: '#0E3A7A', olive2: '#13489A', olive3: '#0A2A5E',
  gold0: '#064B8C', gold1: '#086FCF', gold2: '#84C1FA', gold3: '#CEE6FD', bright: '#84C1FA',
  text: '#EEF6FE', grey: '#A9C6E8', dim: '#6F8BB8', dim2: '#3A5A8C',
  night: '#030B24', slate: '#12305A', slate2: '#1E4A78', snow: '#FFFFFF', sun: '#CEE6FD', sun2: '#84C1FA',
  red: '#E07A8E', sil: '#030B24',
};
const BASE = {...C};
export const THEMES: Record<string, Partial<typeof C>> = {
  midnight: {},
  ocean: {char: '#06307A', char2: '#083A8E', char3: '#0B46A4', card: '#1352A8', card2: '#104896', line: '#3D7CC8', gold0: '#3D92E0', gold1: '#84C1FA', gold2: '#B5DAFC', gold3: '#FFFFFF', bright: '#CEE6FD', butter: '#FFFFFF', butterDim: '#CEE6FD', olive: '#0B3F8C', text: '#F2F8FF', grey: '#CBE0F7', dim: '#8FB2DE', dim2: '#4F78B4', sil: '#031C4C'},
  slate: {char: '#1A2440', char2: '#212C4C', char3: '#28355A', card: '#323F68', card2: '#2B375C', line: '#4A5A86', gold0: '#3D6FB0', gold1: '#84C1FA', gold2: '#B5DAFC', gold3: '#EEF6FE', bright: '#84C1FA', butter: '#F5F9FE', butterDim: '#B8C4DE', olive: '#2A3F70', text: '#EEF2FA', grey: '#AEB9D4', dim: '#7A86A8', dim2: '#4A5678', sil: '#0E1428'},
  ivory: {char: '#F5F9FE', char2: '#EEF6FE', char3: '#E6F0FC', card: '#FFFFFF', card2: '#F2F8FF', line: '#B5DAFC', butter: '#091C53', butterDim: '#495D89', olive: '#CEE6FD', olive2: '#B5DAFC', olive3: '#E6F2FE', gold0: '#03274A', gold1: '#064B8C', gold2: '#086FCF', gold3: '#064B8C', bright: '#086FCF', text: '#091C53', grey: '#495D89', dim: '#7E8DAA', dim2: '#A9B8D1', sil: '#091C53', snow: '#FFFFFF'},
};
export let TH = 'midnight';
export let G = 'url(#dGold_midnight)';
export let GV = 'url(#dGoldV_midnight)';
export let BU = 'url(#dButter_midnight)';
export const setTheme = (name: string) => {
  TH = name;
  Object.assign(C, BASE, THEMES[name] || {});
  G = `url(#dGold_${name})`;
  GV = `url(#dGoldV_${name})`;
  BU = `url(#dButter_${name})`;
};
/** sets the colour world for everything rendered beneath it */
export const Themed: React.FC<{th: string; children: React.ReactNode}> = ({th, children}) => {
  setTheme(th);
  return <>{children}</>;
};
export const SERIF = '"Plus Jakarta Sans", Helvetica, sans-serif';
export const SANS = '"Plus Jakarta Sans", Helvetica, sans-serif';
export const W = 1920;
export const H = 1080;

export {Check, Front, POSE, Skyline, clamp, hash, inOut, kf, lerp, lin, out, p, range, run, snap, walk};

/** global gradient defs — rendered once in a hidden svg and referenced by every shot */
export const GlobalDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      {Object.keys(THEMES).map((k) => {
        const P = {...BASE, ...THEMES[k]};
        return (
          <React.Fragment key={k}>
            <linearGradient id={`dGold_${k}`} x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor={P.gold0} /><stop offset={0.38} stopColor={P.gold1} /><stop offset={0.62} stopColor={P.gold2} /><stop offset={0.8} stopColor={P.gold3} /><stop offset={1} stopColor={P.gold1} /></linearGradient>
            <linearGradient id={`dGoldV_${k}`} x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={P.gold3} /><stop offset={0.45} stopColor={P.gold2} /><stop offset={1} stopColor={P.gold0} /></linearGradient>
            <linearGradient id={`dButter_${k}`} x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={P.butter} /><stop offset={1} stopColor={k === 'ivory' ? P.gold1 : P.gold3} /></linearGradient>
            <radialGradient id={`dBg_${k}`} cx={0.38} cy={0.32} r={0.95}><stop offset={0} stopColor={k === 'ivory' ? '#FFFFFF' : P.char3} /><stop offset={0.55} stopColor={P.char} /><stop offset={1} stopColor={k === 'ivory' ? P.char3 : P.sil} /></radialGradient>
            <radialGradient id={`dGlow_${k}`}><stop offset={0} stopColor={P.gold2} stopOpacity={k === 'ivory' ? 0.22 : 0.42} /><stop offset={0.45} stopColor={P.gold1} stopOpacity={k === 'ivory' ? 0.08 : 0.14} /><stop offset={1} stopColor={P.gold1} stopOpacity={0} /></radialGradient>
          </React.Fragment>
        );
      })}
      <linearGradient id="dGold" x1={0} y1={0} x2={1} y2={1}>
        <stop offset={0} stopColor={C.gold0} /><stop offset={0.35} stopColor={C.gold1} /><stop offset={0.6} stopColor={C.gold2} /><stop offset={0.8} stopColor={C.gold3} /><stop offset={1} stopColor={C.gold1} />
      </linearGradient>
      <linearGradient id="dGoldV" x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} stopColor={C.gold3} /><stop offset={0.4} stopColor={C.gold2} /><stop offset={0.75} stopColor={C.gold1} /><stop offset={1} stopColor={C.gold0} />
      </linearGradient>
      <linearGradient id="dButter" x1={0} y1={0} x2={1} y2={0}>
        <stop offset={0} stopColor={C.butter} /><stop offset={1} stopColor={C.gold3} />
      </linearGradient>
      <radialGradient id="dSun"><stop offset={0} stopColor="#FFF6C8" /><stop offset={0.5} stopColor={C.sun} /><stop offset={1} stopColor={C.sun2} /></radialGradient>
      <radialGradient id="dGlowGold"><stop offset={0} stopColor={C.gold2} stopOpacity={0.55} /><stop offset={0.45} stopColor={C.gold1} stopOpacity={0.18} /><stop offset={1} stopColor={C.gold1} stopOpacity={0} /></radialGradient>
      <radialGradient id="dGlowSun"><stop offset={0} stopColor={C.sun} stopOpacity={0.7} /><stop offset={0.4} stopColor={C.sun2} stopOpacity={0.25} /><stop offset={1} stopColor={C.sun2} stopOpacity={0} /></radialGradient>
      <radialGradient id="dGlowCool"><stop offset={0} stopColor="#84C1FA" stopOpacity={0.35} /><stop offset={1} stopColor="#84C1FA" stopOpacity={0} /></radialGradient>
      <linearGradient id="dNight" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#030B24" /><stop offset={0.6} stopColor="#06143A" /><stop offset={1} stopColor="#0B2358" /></linearGradient>
      <linearGradient id="dDawn" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#06143A" /><stop offset={0.45} stopColor="#064B8C" /><stop offset={0.78} stopColor="#84C1FA" /><stop offset={1} stopColor="#EEF6FE" /></linearGradient>
      <linearGradient id="dDusk" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#1E0F22" /><stop offset={0.55} stopColor="#6A3560" /><stop offset={1} stopColor="#FFA07A" /></linearGradient>
      <linearGradient id="dDay" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#3A8FB8" /><stop offset={1} stopColor="#BDEFD8" /></linearGradient>
      <linearGradient id="dFadeR" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.char} stopOpacity={0} /><stop offset={1} stopColor={C.char} stopOpacity={1} /></linearGradient>
      <radialGradient id="selfFill" cx={0.38} cy={0.32} r={0.75}><stop offset={0} stopColor="#3D92E0" /><stop offset={0.55} stopColor="#086FCF" /><stop offset={1} stopColor="#064B8C" /></radialGradient>
      <radialGradient id="selfGlow"><stop offset={0} stopColor="#3D92E0" stopOpacity={0.5} /><stop offset={1} stopColor="#3D92E0" stopOpacity={0} /></radialGradient>
      <filter id="dSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={6} /></filter>
    </defs>
  </svg>
);

export const T: React.FC<{x: number; y: number; s: number; f?: 'serif' | 'sans'; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; children: React.ReactNode; it?: boolean}> = ({x, y, s, f = 'sans', w, c = C.text, a = 'start', ls = 0, o = 1, children, it}) => (
  <text x={x} y={y} fontFamily={f === 'serif' ? SERIF : SANS} fontSize={s} fontWeight={w ?? (f === 'serif' ? 600 : 500)} fill={c} textAnchor={a} letterSpacing={ls} opacity={o} fontStyle={it ? 'italic' : undefined}>{children}</text>
);
export const Bg: React.FC<{c?: string}> = ({c}) => (c === undefined || c === C.char || c === C.char3 ? (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={c === C.char3 ? C.char2 : C.char} />
    <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#dBg_${TH})`} opacity={c === C.char3 ? 0.75 : 1} />
  </g>
) : <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={c} />);
export const Fill: React.FC<{id: string}> = ({id}) => <rect x={-400} y={-400} width={W + 800} height={H + 800} fill={`url(#${id})`} />;
export const Glow: React.FC<{x: number; y: number; r: number; k?: 'gold' | 'sun' | 'cool'; o?: number; ry?: number}> = ({x, y, r, k = 'gold', o = 1, ry}) => (
  <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={k === 'gold' ? `url(#dGlow_${TH})` : k === 'sun' ? 'url(#dGlowSun)' : 'url(#dGlowCool)'} opacity={o} />
);
/** guide-style graphite card with a gold icon disc */
export const Card: React.FC<{x: number; y: number; w: number; h: number; title?: string; sub?: string; icon?: string; o?: number; hl?: boolean}> = ({x, y, w, h, title, sub, icon, o = 1, hl}) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={12} fill={hl ? C.olive : C.card} stroke={hl ? C.gold2 : C.gold1} strokeWidth={2} strokeOpacity={hl ? 1 : 0.55} />
    {icon && (
      <g transform={`translate(${x + 56} ${y + 56})`}>
        <circle r={30} fill={C.bright} opacity={0.92} />
        <g transform="scale(0.62)"><Icon n={icon} c={C.char} sw={4.5} /></g>
      </g>
    )}
    {title && <T x={x + 32} y={y + (icon ? 140 : 62)} s={30} f="serif" c={C.butter}>{title}</T>}
    {sub && <T x={x + 32} y={y + (icon ? 182 : 104)} s={21} c={C.grey}>{sub}</T>}
  </g>
);
/** gold disc with number, guide step marker */
export const Disc: React.FC<{x: number; y: number; n: string | number; r?: number; k?: number}> = ({x, y, n, r = 26, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={r} fill={G} stroke={C.gold3} strokeWidth={1.5} />
    <T x={0} y={r * 0.36} s={r} f="serif" c={C.char} a="middle">{n}</T>
  </g>
);
export const Rule: React.FC<{x: number; y: number; w: number; k?: number; t?: number}> = ({x, y, w, k = 1, t = 3}) => <rect x={x} y={y} width={w * clamp(k)} height={t} fill={G} />;
export const Label: React.FC<{x: number; y: number; text: string; k?: number; a?: 'start' | 'middle' | 'end'; c?: string; s?: number}> = ({x, y, text, k = 1, a = 'start', c = C.grey, s = 22}) => (
  <g opacity={clamp(k)} transform={`translate(0 ${(1 - clamp(k)) * 12})`}><T x={x} y={y} s={s} w={600} c={c} a={a} ls={s * 0.22}>{text}</T></g>
);

/** line-art icon set (drawn in a 100×100 box centred on 0,0) */
export const Icon: React.FC<{n: string; c?: string; sw?: number; fill?: string}> = ({n, c = C.gold2, sw = 4, fill = 'none'}) => {
  const P = (d: string, f = fill) => <path d={d} stroke={c} strokeWidth={sw} fill={f} strokeLinecap="round" strokeLinejoin="round" />;
  switch (n) {
    case 'coin': return <g>{P('M-34 0 A34 34 0 1 0 34 0 A34 34 0 1 0 -34 0Z')}{P('M10 -16 Q0 -24 -8 -16 Q-14 -6 -6 4 L-14 22 L14 22 M-16 4 L8 4')}</g>;
    case 'pound': return P('M14 -26 Q0 -40 -12 -26 Q-20 -12 -10 6 L-22 30 L22 30 M-24 6 L12 6');
    case 'house': return <g>{P('M-40 -4 L0 -40 L40 -4')}{P('M-30 -12 L-30 36 L30 36 L30 -12')}{P('M-8 36 L-8 12 L8 12 L8 36')}</g>;
    case 'case': return <g>{P('M-40 -18 L40 -18 L40 32 L-40 32Z')}{P('M-14 -18 L-14 -30 L14 -30 L14 -18')}{P('M-40 4 L40 4')}</g>;
    case 'chart': return <g>{P('M-40 36 L40 36 M-40 36 L-40 -36')}{P('M-30 20 L-10 0 L6 10 L34 -24')}{P('M22 -24 L34 -24 L34 -12')}</g>;
    case 'phone': return <g>{P('M-22 -42 L22 -42 Q28 -42 28 -36 L28 36 Q28 42 22 42 L-22 42 Q-28 42 -28 36 L-28 -36 Q-28 -42 -22 -42Z')}{P('M-8 32 L8 32')}</g>;
    case 'cart': return <g>{P('M-44 -30 L-30 -30 L-18 18 L30 18 L40 -14 L-24 -14')}<circle cx={-14} cy={32} r={6} fill={c} /><circle cx={24} cy={32} r={6} fill={c} /></g>;
    case 'card': return <g>{P('M-42 -26 L42 -26 L42 26 L-42 26Z')}{P('M-42 -10 L42 -10')}{P('M-30 12 L-6 12')}</g>;
    case 'clock': return <g>{P('M-38 0 A38 38 0 1 0 38 0 A38 38 0 1 0 -38 0Z')}{P('M0 -22 L0 0 L16 10')}</g>;
    case 'brain': return <g>{P('M-4 -36 Q-30 -40 -34 -14 Q-46 0 -32 18 Q-28 38 -4 34Z')}{P('M4 -36 Q30 -40 34 -14 Q46 0 32 18 Q28 38 4 34Z')}{P('M-20 -12 Q-10 -4 -20 6 M20 -12 Q10 -4 20 6')}</g>;
    case 'key': return <g>{P('M-40 0 A16 16 0 1 0 -8 0 A16 16 0 1 0 -40 0Z')}{P('M-8 0 L40 0 M28 0 L28 14 M38 0 L38 10')}</g>;
    case 'leaf': return <g>{P('M-30 30 Q-30 -30 34 -34 Q30 30 -30 30Z')}{P('M-30 30 L14 -14')}</g>;
    case 'book': return <g>{P('M0 -30 Q-20 -40 -42 -30 L-42 34 Q-20 24 0 34Z')}{P('M0 -30 Q20 -40 42 -30 L42 34 Q20 24 0 34Z')}</g>;
    case 'laptop': return <g>{P('M-32 -28 L32 -28 L32 14 L-32 14Z')}{P('M-44 26 L44 26 L36 14 L-36 14Z')}</g>;
    case 'car': return <g>{P('M-44 14 L-44 -2 L-28 -6 L-16 -24 L18 -24 L32 -6 L44 -2 L44 14Z')}<circle cx={-24} cy={16} r={9} stroke={c} strokeWidth={sw} fill={C.char} /><circle cx={24} cy={16} r={9} stroke={c} strokeWidth={sw} fill={C.char} /></g>;
    case 'bell': return <g>{P('M-26 18 Q-24 -30 0 -32 Q24 -30 26 18 L32 26 L-32 26Z')}{P('M-8 34 Q0 42 8 34')}</g>;
    case 'shield': return <g>{P('M0 -40 L34 -28 Q36 16 0 40 Q-36 16 -34 -28Z')}{P('M-14 0 L-2 12 L18 -12')}</g>;
    case 'gear': return <g>{P('M-16 0 A16 16 0 1 0 16 0 A16 16 0 1 0 -16 0Z')}{range(8).map((i) => <rect key={i} x={-6} y={-42} width={12} height={16} fill={c} transform={`rotate(${i * 45})`} />)}{P('M-30 0 A30 30 0 1 0 30 0 A30 30 0 1 0 -30 0Z')}</g>;
    case 'mail': return <g>{P('M-42 -28 L42 -28 L42 28 L-42 28Z')}{P('M-42 -28 L0 6 L42 -28')}</g>;
    case 'cup': return <g>{P('M-28 -20 L22 -20 L18 34 L-24 34Z')}{P('M22 -10 Q40 -10 38 8 Q36 20 20 18')}{P('M-14 -30 Q-8 -40 -14 -48 M2 -30 Q8 -40 2 -48')}</g>;
    case 'bag': return <g>{P('M-32 -16 L32 -16 L36 38 L-36 38Z')}{P('M-14 -16 Q-14 -40 0 -40 Q14 -40 14 -16')}</g>;
    case 'eye': return <g>{P('M-44 0 Q0 -40 44 0 Q0 40 -44 0Z')}<circle r={12} fill={c} /></g>;
    case 'lock': return <g>{P('M-28 -6 L28 -6 L28 38 L-28 38Z')}{P('M-18 -6 L-18 -22 Q-18 -40 0 -40 Q18 -40 18 -22 L18 -6')}</g>;
    case 'target': return <g>{P('M-40 0 A40 40 0 1 0 40 0 A40 40 0 1 0 -40 0Z')}{P('M-24 0 A24 24 0 1 0 24 0 A24 24 0 1 0 -24 0Z')}<circle r={8} fill={c} /></g>;
    case 'hourglass': return <g>{P('M-26 -40 L26 -40 M-26 40 L26 40')}{P('M-20 -40 Q-20 -10 0 0 Q20 -10 20 -40 M-20 40 Q-20 10 0 0 Q20 10 20 40')}</g>;
    case 'calendar': return <g>{P('M-38 -28 L38 -28 L38 38 L-38 38Z')}{P('M-38 -10 L38 -10 M-20 -40 L-20 -20 M20 -40 L20 -20')}</g>;
    case 'arrowUp': return P('M0 40 L0 -36 M-24 -12 L0 -36 L24 -12');
    case 'arrowDown': return P('M0 -40 L0 36 M-24 12 L0 36 L24 12');
    case 'store': return <g>{P('M-40 -10 L40 -10 L34 -36 L-34 -36Z')}{P('M-34 -10 L-34 36 L34 36 L34 -10')}{P('M-10 36 L-10 10 L10 10 L10 36')}</g>;
    case 'doc': return <g>{P('M-28 -40 L14 -40 L30 -24 L30 40 L-28 40Z')}{P('M-16 -12 L18 -12 M-16 4 L18 4 M-16 20 L8 20')}</g>;
    case 'piggy': return <g>{P('M-36 4 Q-36 -28 0 -28 Q30 -28 38 -6 L46 -6 L46 10 L38 10 Q32 28 14 30 L14 40 L2 40 L2 32 L-12 32 L-12 40 L-24 40 L-24 26 Q-36 18 -36 4Z')}{P('M-8 -28 L8 -28')}</g>;
    case 'bolt': return P('M8 -42 L-20 6 L2 6 L-8 42 L22 -8 L0 -8Z');
    case 'heart': return P('M0 34 Q-44 4 -36 -18 Q-26 -40 0 -20 Q26 -40 36 -18 Q44 4 0 34Z');
    case 'people': return <g><circle cx={-16} cy={-18} r={12} stroke={c} strokeWidth={sw} fill="none" /><circle cx={18} cy={-18} r={12} stroke={c} strokeWidth={sw} fill="none" />{P('M-38 30 Q-36 0 -16 0 Q4 0 6 30 M-4 30 Q-2 0 18 0 Q38 0 40 30')}</g>;
    case 'seed': return <g>{P('M0 34 L0 -6')}{P('M0 4 Q-30 -4 -30 -30 Q-4 -28 0 4 M0 -6 Q24 -14 28 -38 Q4 -36 0 -6')}{P('M-30 34 L30 34')}</g>;
    case 'basket': return <g>{P('M-40 -6 L40 -6 L30 36 L-30 36Z')}{P('M-24 -6 Q0 -44 24 -6')}</g>;
    case 'dice': return <g>{P('M-32 -32 L32 -32 L32 32 L-32 32Z')}<circle cx={-14} cy={-14} r={5} fill={c} /><circle cx={14} cy={14} r={5} fill={c} /><circle r={5} fill={c} /></g>;
    case 'warning': return <g>{P('M0 -40 L42 34 L-42 34Z')}{P('M0 -12 L0 12')}<circle cy={24} r={3} fill={c} /></g>;
    case 'wallet': return <g>{P('M-40 -24 L36 -24 L36 34 L-40 34Z')}{P('M12 0 L42 0 L42 18 L12 18Z')}{P('M-40 -24 L20 -38 L24 -24')}</g>;
    case 'flame': return P('M0 40 Q-30 30 -26 4 Q-22 -14 -6 -24 Q-6 -8 6 -4 Q2 -24 14 -40 Q34 -14 28 12 Q24 34 0 40Z');
    case 'compass': return <g>{P('M-38 0 A38 38 0 1 0 38 0 A38 38 0 1 0 -38 0Z')}{P('M12 -12 L-6 -6 L-12 12 L6 6Z', c)}</g>;
    case 'pen': return <g>{P('M-30 30 L22 -22 L30 -14 L-22 38 L-36 40Z')}{P('M14 -30 L22 -38 L38 -22 L30 -14')}</g>;
    case 'scale': return <g>{P('M0 -36 L0 36 M-24 36 L24 36 M-38 -24 L38 -24')}{P('M-38 -24 L-50 6 L-26 6Z M38 -24 L26 6 L50 6Z')}</g>;
    default: return P('M-30 0 A30 30 0 1 0 30 0 A30 30 0 1 0 -30 0Z');
  }
};

/** The individual, drawn as the guide's royal-blue "self" mark (replaces the engine's figure: no human forms). */
export const Person: React.FC<{x: number; y: number; s?: number; f?: number; pose?: any; fill?: string; rim?: string; o?: number; rot?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y - 70 * s})`} opacity={o}>
    <ellipse cx={0} cy={70 * s} rx={34 * s} ry={8 * s} fill="#000" opacity={0.25} />
    <circle r={70 * s} fill="url(#selfGlow)" opacity={0.6} />
    <circle r={34 * s} fill="url(#selfFill)" />
    <circle cx={-11 * s} cy={-12 * s} r={10 * s} fill="#FFFFFF" opacity={0.35} />
  </g>
);
