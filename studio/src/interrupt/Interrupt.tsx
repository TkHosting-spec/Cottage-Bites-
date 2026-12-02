import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * EVERY INTERRUPTION HAS A PRICE (The Focus OS). Same series engine as Who Owns Your First Hour? / Good Enough:
 * fixed editorial board (kinetic headline + status pill), a new visual every ~1.3 s resting on the floor line,
 * calm act-to-act camera glide, crown end card, Tk♛ watermark, brand stars at the edges.
 * New for this film, so the form carries the message:
 *  - INTERRUPTIONS: notification cards slam into the frame (directional blur + RGB ghosting), the stage is
 *    displaced (turbulence displacement) and sliced into offset strips for a beat, the headline splits;
 *    the FOCUS pill drains 100% → 0% across the chaos act and background fragments multiply.
 *  - FOCUS ACT: no interruptions, a focus-pull into crisp line-art, viewfinder brackets lock onto the stage,
 *    the floor line turns into a precision ruler and a quiet dot grid aligns behind everything.
 * Palette: the series house palette (obsidian, white glow line-art, Electric Blue) — same as every other video.
 * No human figures.
 */
const TLD = TL as any;
export const EI_SECONDS: number = TLD.duration;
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

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  // L1 · every interruption has a price
  receipt: ({k, d}) => { const h = p(k, 0.05, d * 0.78, lin) * 560; const rows = [['NOTIFICATION', '0:05', '+23 MIN'], ['QUICK REPLY', '0:40', '+18 MIN'], ['NEW TAB', '0:10', '+12 MIN'], ['JUST CHECKING', '0:15', '+15 MIN']];
    let zz = `M${CX - 210},${SY - 290} H${CX + 210} V${SY + 250}`; for (let i = 0; i <= 14; i++) zz += ` L${CX + 210 - i * 30},${SY + 250 + (i % 2 ? 14 : 0)}`; zz += ' Z';
    return (
      <g>
        <clipPath id="eiRc"><rect x={CX - 230} y={SY - 300} width={460} height={h + 20} /></clipPath>
        <g clipPath="url(#eiRc)">
          <path d={zz} fill={C.card} />
          <text x={CX} y={SY - 236} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={5}>RECEIPT · YOUR FOCUS</text>
          <line x1={CX - 180} y1={SY - 205} x2={CX + 180} y2={SY - 205} stroke={C.grey} strokeWidth={2} strokeDasharray="6 6" />
          {rows.map(([a, b, c], i) => <g key={a}><text x={CX - 180} y={SY - 150 + i * 70} fontFamily={SANS} fontSize={22} fontWeight={700} fill={C.bg}>{a}</text><text x={CX + 30} y={SY - 150 + i * 70} fontFamily={SANS} fontSize={20} fontWeight={600} fill={C.grey}>{b}</text><text x={CX + 180} y={SY - 150 + i * 70} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.b2} textAnchor="end">{c}</text></g>)}
          <line x1={CX - 180} y1={SY + 130} x2={CX + 180} y2={SY + 130} stroke={C.grey} strokeWidth={2} strokeDasharray="6 6" />
          <text x={CX - 180} y={SY + 200} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.bg}>TOTAL</text>
          <text x={CX + 180} y={SY + 200} fontFamily={SANS} fontSize={40} fontWeight={800} fill={C.b2} textAnchor="end">68 MIN</text>
        </g>
        <rect x={CX - 250} y={SY - 330} width={500} height={40} rx={12} fill={C.navy} stroke={C.white} strokeWidth={4} />
      </g>); },
  shatter: ({k, d}) => { const T = d * 0.42, fill = clamp(k / T) * 0.62, hit = k >= T, e = k - T; const ap = p(k, T - 0.28, T, (x) => x * x); const N = 22, sw = 744 / N;
    return (
      <g>
        {!hit && <g><rect x={CX - 380} y={SY - 40} width={760} height={80} rx={40} fill={C.navy} stroke={C.white} strokeWidth={4} /><rect x={CX - 372} y={SY - 32} width={744 * fill} height={64} rx={32} fill={C.b3} /></g>}
        <Lbl x={CX - 380} y={SY - 72} t="DEEP WORK" a="start" c={C.white} o={hit ? clamp(1 - e * 3) : 1} /><Lbl x={CX + 380} y={SY - 72} t={`${Math.round(fill * 100)}%`} a="end" c={C.glow} o={hit ? clamp(1 - e * 3) : 1} />
        {hit && range(N).map((i) => { const x0 = CX - 372 + i * sw; const vx = (hash(i) - 0.5) * 700 + (x0 - CX) * 1.1, vy = -250 - hash(i * 5) * 520; const x = x0 + vx * e, y = SY + vy * e + 1100 * e * e; return <rect key={i} x={x} y={y - 32} width={sw - 4} height={64} fill={i * sw < 744 * 0.62 ? C.b3 : C.dim} stroke={C.white} strokeWidth={2} transform={`rotate(${(hash(i * 9) - 0.5) * 760 * e} ${x + sw / 2} ${y})`} opacity={clamp(1.2 - e * 1.1)} />; })}
        {hit && range(36).map((i) => { const a = hash(i * 3) * Math.PI * 2, r = e * (300 + hash(i) * 500); return <circle key={`s${i}`} cx={CX + Math.cos(a) * r} cy={SY + Math.sin(a) * r * 0.7} r={2 + hash(i * 7) * 3} fill={C.glow} opacity={clamp(1 - e * 1.6)} />; })}
        <g transform={`translate(${hit ? CX + e * 60 : lerp(CX + 560, CX, ap)} ${hit ? SY - 20 - e * 120 : lerp(SY - 380, SY - 20, ap)}) rotate(${hit ? e * 40 : -8})`} opacity={hit ? clamp(1 - e * 2.2) : 1}><Notif w={330} title="NEW MESSAGE" sub="just now" ic={2} /></g>
        <Lbl x={CX} y={SY + 180} t="INTERRUPTED" c={C.glow} s={34} o={hit ? p(k, T + 0.12, T + 0.4) : 0} />
      </g>); },
  // L2 · one notification, five seconds
  ping5: ({k, d}) => { const v = 5 - p(k, 0.3, d * 0.9, lin) * 5; const drop = antic(k, 0, 0.45, 0.1); const R = 165, fr = v / 5;
    return (
      <g>
        <g transform={`translate(${CX} ${lerp(SY - 560, SY - 250, clamp(drop))})`}><Notif w={500} title="1 NEW NOTIFICATION" sub="tap to view" /></g>
        <circle cx={CX} cy={SY + 60} r={R} fill="none" stroke={C.dim} strokeWidth={14} />
        <circle cx={CX} cy={SY + 60} r={R} fill="none" stroke={C.b3} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * R * fr} 9999`} transform={`rotate(-90 ${CX} ${SY + 60})`} />
        <text x={CX} y={SY + 112} fontFamily={SANS} fontSize={150} fontWeight={800} fill={C.white} textAnchor="middle">{Math.max(0, Math.ceil(v - 0.001))}</text>
        <Lbl x={CX} y={SY + 290} t="SECONDS" c={C.line} />
      </g>); },
  crack: ({k, d}) => { const T = 0.32, g = p(k, T, T + d * 0.5), ix = CX + 70, iy = SY - 30, dt = clamp(k / T);
    return (
      <g>
        <clipPath id="eiPane"><rect x={CX - 300} y={SY - 220} width={600} height={420} rx={20} /></clipPath>
        <rect x={CX - 300} y={SY - 220} width={600} height={420} rx={20} fill="#120F2E" />
        <g clipPath="url(#eiPane)">
          <polygon points={`${CX - 300},${SY + 40} ${CX - 120},${SY - 220} ${CX - 40},${SY - 220} ${CX - 220},${SY + 200}`} fill="#fff" opacity={0.05} />
          {k >= T && range(15).map((i) => { const a = (i / 15) * Math.PI * 2 + hash(i) * 0.3, L = (140 + hash(i * 3) * 300) * g; const pts = [[ix, iy]]; for (let s = 1; s <= 6; s++) { const ja = a + (hash(i * 10 + s) - 0.5) * 0.4; pts.push([ix + Math.cos(ja) * L * s / 6, iy + Math.sin(ja) * L * s / 6]); } return <polyline key={i} points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={C.white} strokeWidth={2.5} />; })}
          {k >= T && [60, 130].map((r, ri) => <polygon key={r} points={range(15).map((i) => { const a = (i / 15) * Math.PI * 2 + hash(i) * 0.3, rr = r * (0.85 + hash(i * 7 + ri) * 0.3); return `${ix + Math.cos(a) * rr},${iy + Math.sin(a) * rr}`; }).join(' ')} fill="none" stroke={C.line} strokeWidth={2} opacity={clamp(g * 2 - ri * 0.6)} />)}
        </g>
        <rect x={CX - 300} y={SY - 220} width={600} height={420} rx={20} fill="none" stroke={C.white} strokeWidth={4} />
        {k < T && <Dot x={lerp(CX + 440, ix, dt * dt)} y={lerp(SY - 440, iy, dt * dt)} r={14} fill c={C.glow} glow />}
        {k >= T && <circle cx={ix} cy={iy} r={20 + (k - T) * 260} fill="none" stroke={C.glow} strokeWidth={3} opacity={clamp(1 - (k - T) * 2.2)} />}
        <Lbl x={CX} y={SY + 280} t="5 SECONDS. THE CRACK STAYS." c={C.glow} s={22} o={p(k, T + 0.4, T + 0.7)} />
      </g>); },
  // L3 · doesn't snap back
  snap: ({k, d}) => { const ax = CX - 390, ay = SY + 40, hx = CX, hy = SY + 40, T1 = d * 0.42, px = CX + 300, py = SY - 200, tx = CX + 160, ty = SY + 100; let x, y;
    if (k < T1) { const q = p(k, 0.12, T1, inOut); x = lerp(hx, px, q); y = lerp(hy, py, q); } else { const e = k - T1, dm = Math.exp(-e * 3.4), c = Math.cos(e * 15); x = tx + (px - tx) * dm * c; y = ty + (py - ty) * dm * c; }
    return (
      <g>
        <line x1={CX - 420} y1={SY + 40} x2={CX + 420} y2={SY + 40} stroke={C.dim} strokeWidth={3} />
        <circle cx={hx} cy={hy} r={38} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="8 8" />
        <Lbl x={hx} y={hy + 92} t="WHERE YOU WERE" c={C.glow} s={18} />
        <path d={`M${ax},${ay} Q${(ax + x) / 2},${(ay + y) / 2 + 50} ${x},${y}`} stroke={C.white} strokeWidth={4} fill="none" />
        <circle cx={ax} cy={ay} r={12} fill={C.white} />
        <Dot x={x} y={y} r={34} fill c={C.white} glow />
        {k < T1 + 0.12 && <g transform={`translate(${x + 30} ${y - 110})`} opacity={k < T1 ? 1 : clamp(1 - (k - T1) * 9)}><Notif w={260} title="PING" sub="1 new" /></g>}
        <Lbl x={tx} y={SY + 210} t="NOT QUITE" c={C.line} o={p(k, T1 + 0.45, T1 + 0.75)} />
      </g>); },
  resume: ({k, d}) => { const raw = p(k, 0, d, lin); const pct = 0.08 + Math.floor((raw * 0.42 + 0.04 * Math.sin(k * 3)) * 25) / 25; const R = 200;
    return (
      <g>
        {range(40).map((i) => { const a = (i / 40) * Math.PI * 2 - Math.PI / 2, on = i / 40 < pct; return <line key={i} x1={CX + Math.cos(a) * (R - 22)} y1={SY + Math.sin(a) * (R - 22)} x2={CX + Math.cos(a) * R} y2={SY + Math.sin(a) * R} stroke={on ? C.b3 : C.dim} strokeWidth={10} strokeLinecap="round" />; })}
        <circle cx={CX} cy={SY} r={R + 26} fill="none" stroke={C.white} strokeWidth={4} strokeDasharray={`${R * 0.9} 9999`} transform={`rotate(${k * 260} ${CX} ${SY})`} strokeLinecap="round" />
        <text x={CX} y={SY + 34} fontFamily={SANS} fontSize={100} fontWeight={800} fill={C.white} textAnchor="middle">{Math.round(pct * 100)}%</text>
        <Lbl x={CX} y={SY + 300} t={`REBUILDING CONTEXT${'.'.repeat(1 + (Math.floor(k * 4) % 3))}`} c={C.line} s={22} />
      </g>); },
  // L4 · rebuild where it was
  rebuild: ({k, d}) => { const lab = ['WHERE', 'WHAT', 'WHY'];
    return (
      <g>
        {range(12).map((i) => { const c = i % 3, r = Math.floor(i / 3); const tx = CX - 135 + c * 135, ty = SY + 160 - r * 82; const sx = CX + (hash(i * 3) - 0.5) * 900, sy = SY + (hash(i * 5) - 0.5) * 560, sr = (hash(i * 7) - 0.5) * 300; const a = antic(k, 0.05 + i * (d * 0.62 / 12), 0.42, 0.08); const q = clamp(a, -0.2, 1.2);
          return <g key={i} transform={`translate(${lerp(sx, tx, q)} ${lerp(sy, ty, q)}) rotate(${lerp(sr, 0, clamp(q))})`}><rect x={-60} y={-36} width={120} height={72} rx={10} fill={r === 3 ? C.b3 : C.deep} stroke={C.white} strokeWidth={3} />{r === 3 && <text x={0} y={9} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle">{lab[c]}</text>}</g>; })}
        <Lbl x={CX} y={SY + 270} t="PIECE BY PIECE" c={C.line} o={p(k, d * 0.6, d * 0.8)} />
      </g>); },
  threads: ({k, d}) => { const nodes = [['WHERE', -90], ['WHAT', 30], ['WHY', 150]] as const; const R = 260;
    return (
      <g>
        {nodes.map(([l, ang], i) => { const a = (ang * Math.PI) / 180, nx = CX + Math.cos(a) * R, ny = SY + Math.sin(a) * R * 0.85; const q = p(k, 0.1 + i * d * 0.2, 0.45 + i * d * 0.2, inOut);
          return <g key={l}>
            <line x1={nx} y1={ny} x2={CX} y2={SY} stroke={C.dim} strokeWidth={3} strokeDasharray="6 10" />
            <line x1={nx} y1={ny} x2={lerp(nx, CX, q)} y2={lerp(ny, SY, q)} stroke={C.glow} strokeWidth={5} strokeLinecap="round" />
            {q >= 1 && range(4).map((j) => { const ph = (k * 1.4 + j / 4) % 1; return <circle key={j} cx={lerp(nx, CX, ph)} cy={lerp(ny, SY, ph)} r={5} fill={C.white} opacity={Math.sin(ph * Math.PI)} />; })}
            <circle cx={nx} cy={ny} r={58} fill={q >= 1 ? C.b3 : C.navy} stroke={C.white} strokeWidth={4} />
            <Lbl x={nx} y={ny + 8} t={l} c={C.white} s={19} />
          </g>; })}
        <Dot x={CX} y={SY} r={50} fill c={C.white} glow o={0.4 + 0.6 * p(k, d * 0.5, d * 0.85)} />
        <text x={CX} y={SY + 9} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.bg} textAnchor="middle">TASK</text>
      </g>); },
  // L5 · momentum restarts from zero
  flywheel: ({k, d}) => { const sp = (tt: number) => (tt < d * 0.35 ? 1 : tt < d * 0.55 ? 1 - (tt - d * 0.35) / (d * 0.2) : 0.22 * clamp((tt - d * 0.62) / (d * 0.38))); let ang = 0; for (let tt = 0; tt < k; tt += 1 / 60) ang += sp(tt) * 14 / 60; const s = sp(k); const R = 205; const brake = p(k, d * 0.3, d * 0.36, back);
    return (
      <g>
        {range(7).map((j) => <g key={j} opacity={j === 0 ? 1 : (0.35 - j * 0.05) * s} transform={`rotate(${((ang - j * s * 0.07) * 180) / Math.PI} ${CX} ${SY})`}>{range(8).map((i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={CX + Math.cos(a) * 30} y1={SY + Math.sin(a) * 30} x2={CX + Math.cos(a) * (R - 20)} y2={SY + Math.sin(a) * (R - 20)} stroke={j ? C.glow : C.white} strokeWidth={j ? 8 : 5} />; })}</g>)}
        <circle cx={CX} cy={SY} r={R} fill="none" stroke={C.white} strokeWidth={6} /><circle cx={CX} cy={SY} r={R - 20} fill="none" stroke={C.line} strokeWidth={2} />
        <circle cx={CX} cy={SY} r={30} fill={C.b3} stroke={C.white} strokeWidth={4} />
        <rect x={lerp(CX + 470, CX + R + 6, brake)} y={SY - 50} width={70} height={100} rx={12} fill={C.card} />
        {k > d * 0.36 && k < d * 0.55 && range(10).map((i) => { const ph = (k * 5 + hash(i)) % 1; return <line key={i} x1={CX + R} y1={SY - 30 + i * 6} x2={CX + R + 10 + ph * 120} y2={SY - 60 - ph * 90 + i * 6} stroke={C.glow} strokeWidth={2} opacity={1 - ph} />; })}
        <Lbl x={CX} y={SY + 290} t={`${Math.round(s * 1200)} RPM`} c={s < 0.05 ? C.glow : C.line} s={26} />
      </g>); },
  odometer: ({k, d}) => { const v = k < d * 0.25 ? 87 : lerp(87, 0, p(k, d * 0.25, d * 0.75, inOut)); const places = [100, 10, 1]; const zero = v < 0.01;
    return (
      <g>
        {places.map((pl, i) => { const n = Math.floor(v / pl) % 10; const off = pl === 1 ? v % 1 : Math.max(0, (v % pl) - (pl - 1)); const x = CX - 190 + i * 190;
          return <g key={pl}>
            <clipPath id={`eiOd${i}`}><rect x={x - 82} y={SY - 120} width={164} height={240} rx={18} /></clipPath>
            <rect x={x - 82} y={SY - 120} width={164} height={240} rx={18} fill={C.navy} stroke={C.white} strokeWidth={4} />
            <g clipPath={`url(#eiOd${i})`}>{[0, 1].map((q) => <text key={q} x={x} y={SY + 62 + off * 240 - q * 240} fontFamily={SANS} fontSize={170} fontWeight={800} fill={zero ? C.glow : C.white} textAnchor="middle">{(n + q) % 10}</text>)}</g>
          </g>; })}
        <Lbl x={CX} y={SY + 200} t="MOMENTUM" c={zero ? C.glow : C.line} s={26} />
      </g>); },
  // L6 · a message, a tab, an email, again
  tabs: ({k, d}) => { const n = 1 + Math.floor(p(k, 0, d * 0.85, lin) * 29); const tw = 740 / n; const act = Math.floor(hash(Math.floor(k * 9)) * n);
    return (
      <g>
        <Frame />
        {range(n).map((i) => <g key={i}><rect x={CX - 370 + i * tw} y={SY - 222} width={tw - 3} height={46} rx={8} fill={i === act ? C.b3 : C.deep} stroke={C.line} strokeWidth={1.5} />{tw > 46 && <circle cx={CX - 370 + i * tw + 18} cy={SY - 199} r={7} fill={C.line} />}</g>)}
        {range(4).map((j) => <rect key={j} x={CX - 330} y={SY - 140 + j * 76} width={200 + hash(act * 7 + j) * 460} height={44} rx={10} fill={j === 0 ? C.line : C.dim} />)}
        <Lbl x={CX} y={SY + 260} t={`OPEN TABS: ${n}`} c={C.line} />
      </g>); },
  splitn: ({k, d}) => { const lv = Math.min(4, Math.floor(p(k, 0, d * 0.88, lin) * 5)); const cols = 2 ** Math.ceil(lv / 2), rows = 2 ** Math.floor(lv / 2); const AW = 760, AH = 480, g = 8; const pw = (AW - g * (cols - 1)) / cols, ph = (AH - g * (rows - 1)) / rows; const ls = (lv / 5) * d * 0.88; const e = p(k, ls, ls + 0.22, back);
    return (
      <g>
        {range(cols * rows).map((i) => { const c = i % cols, r = Math.floor(i / cols); const x = CX - AW / 2 + c * (pw + g), y = SY - AH / 2 + r * (ph + g); const fl = 0.45 + 0.55 * Math.abs(Math.sin(k * 9 + i * 1.7));
          return <g key={i} transform={`translate(${x + pw / 2} ${y + ph / 2}) scale(${lerp(0.86, 1, e)})`}><rect x={-pw / 2} y={-ph / 2} width={pw} height={ph} rx={Math.min(16, pw / 6)} fill={i % 5 === 0 ? C.deep : C.navy} stroke={C.line} strokeWidth={2} /><g opacity={fl}><Icon n={Math.floor(hash(i * 3) * 3)} x={0} y={0} s={Math.min(1.6, pw / 140)} c={i % 4 ? C.line : C.glow} /></g></g>; })}
        <Lbl x={CX} y={SY + 300} t={`ATTENTION ÷ ${cols * rows}`} c={C.glow} s={26} />
      </g>); },
  pingpong: ({k}) => { const T = [[CX - 340, SY]], tg = [[CX + 330, SY - 150, 'MSG'], [CX + 330, SY, 'TAB'], [CX + 330, SY + 150, 'EMAIL']] as const; const ph = k * (1.6 + k * 1.3);
    const pos = (q: number) => { const s = Math.floor(q), f = inOut(q - s); const a = s % 2 === 0 ? T[0] : tg[Math.floor(s / 2) % 3], b = s % 2 === 0 ? tg[Math.floor(s / 2) % 3] : T[0]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
    const [x, y] = pos(ph);
    return (
      <g>
        <circle cx={T[0][0]} cy={T[0][1]} r={66} fill={C.b3} stroke={C.white} strokeWidth={4} /><Lbl x={T[0][0]} y={T[0][1] + 8} t="TASK" c="#fff" s={20} />
        {tg.map(([tx, ty, l]) => <g key={l}><circle cx={tx} cy={ty} r={52} fill={C.navy} stroke={C.line} strokeWidth={3} /><Lbl x={tx} y={ty + 7} t={l} c={C.white} s={17} /></g>)}
        {range(12).map((q) => { const [qx, qy] = pos(Math.max(0, ph - q * 0.035)); return <circle key={q} cx={qx} cy={qy} r={20 - q * 1.4} fill={C.glow} opacity={0.5 - q * 0.04} />; })}
        <Dot x={x} y={y} r={22} fill c={C.white} glow />
        <Lbl x={CX} y={SY + 270} t={`SWITCHES: ${Math.floor(ph)}`} c={C.line} />
      </g>); },
  // L7 · busy all day, nothing finished
  unfinished: ({k}) => { const L = ['REPORT', 'EMAIL', 'DECK', 'PLAN', 'CALL', 'CODE', 'IDEA'];
    return (
      <g>
        {L.map((l, i) => { const tgt = 0.14 + hash(i * 4) * 0.34; const v = tgt * p(k, i * 0.07, i * 0.07 + 0.55) + 0.012 * Math.sin(k * 13 + i); const y = SY - 250 + i * 72;
          return <g key={l}><Lbl x={CX - 380} y={y + 9} t={l} c={C.line} a="start" s={20} /><rect x={CX - 170} y={y - 18} width={550} height={36} rx={18} fill={C.navy} stroke={C.dim} strokeWidth={2} /><rect x={CX - 166} y={y - 14} width={542 * clamp(v)} height={28} rx={14} fill={C.b3} /></g>; })}
        <Lbl x={CX} y={SY + 300} t="DONE: 0 / 7" c={C.glow} s={28} />
      </g>); },
  activity: ({k}) => { const rv = p(k, 0, 0.6, inOut); const pts = range(77).map((i) => { const x = CX - 380 + i * 10; const n = Math.abs(Math.sin(i * 1.9 + k * 22) * Math.sin(i * 0.7 - k * 9)); return `${x},${SY - 40 - n * 190}`; }).join(' ');
    return (
      <g>
        <clipPath id="eiAct"><rect x={CX - 400} y={SY - 300} width={800 * rv} height={600} /></clipPath>
        <g clipPath="url(#eiAct)">
          <polyline points={pts} fill="none" stroke={C.white} strokeWidth={3.5} />
          <line x1={CX - 380} y1={SY + 200} x2={CX + 380} y2={SY + 186} stroke={C.b3} strokeWidth={6} strokeLinecap="round" />
        </g>
        <line x1={CX - 400} y1={SY + 40} x2={CX + 400} y2={SY + 40} stroke={C.dim} strokeWidth={2} />
        <Lbl x={CX - 380} y={SY - 260} t="ACTIVITY" a="start" c={C.white} /><Lbl x={CX + 380} y={SY - 260} t="MAX" a="end" c={C.glow} />
        <Lbl x={CX - 380} y={SY + 150} t="PROGRESS" a="start" c={C.white} /><Lbl x={CX + 380} y={SY + 150} t="+2%" a="end" c={C.grey} />
      </g>); },
  // L8 · not just losing time
  clockfall: ({k, d}) => { const R = 210, cy = SY - 30, fl = SY + 250;
    return (
      <g>
        <circle cx={CX} cy={cy} r={R} fill={C.navy} stroke={C.white} strokeWidth={5} />
        <line x1={CX} y1={cy} x2={CX + Math.sin(k * 4) * 120} y2={cy - Math.cos(k * 4) * 120} stroke={C.white} strokeWidth={7} strokeLinecap="round" />
        <line x1={CX} y1={cy} x2={CX + Math.sin(k * 11) * 170} y2={cy - Math.cos(k * 11) * 170} stroke={C.glow} strokeWidth={4} strokeLinecap="round" />
        <circle cx={CX} cy={cy} r={11} fill={C.white} />
        {range(12).map((i) => { const a = ((i + 1) / 12) * Math.PI * 2; const x0 = CX + Math.sin(a) * (R - 46), y0 = cy - Math.cos(a) * (R - 46); const t0 = 0.15 + hash(i * 11) * d * 0.6, e = Math.max(0, k - t0); const y = Math.min(fl, y0 + 1500 * e * e); const landed = y >= fl; const x = x0 + (hash(i) - 0.5) * 260 * e;
          return <text key={i} x={x} y={y} fontFamily={SANS} fontSize={40} fontWeight={800} fill={landed ? C.grey : C.white} textAnchor="middle" transform={`rotate(${landed ? (hash(i * 5) - 0.5) * 120 : e * 300 * (hash(i * 2) - 0.5)} ${x} ${y - 14})`}>{i + 1}</text>; })}
        <line x1={CX - 400} y1={fl + 6} x2={CX + 400} y2={fl + 6} stroke={C.dim} strokeWidth={3} />
      </g>); },
  hourglass: ({k, d}) => { const l = 1 - p(k, 0, d, lin) * 0.75; const top = SY - 270, nk = SY, bot = SY + 270;
    return (
      <g>
        <path d={`M${CX - 160},${top} H${CX + 160} C${CX + 160},${top + 160} ${CX + 24},${nk - 40} ${CX + 14},${nk} C${CX + 24},${nk + 40} ${CX + 160},${bot - 160} ${CX + 160},${bot} H${CX - 160} C${CX - 160},${bot - 160} ${CX - 24},${nk + 40} ${CX - 14},${nk} C${CX - 24},${nk - 40} ${CX - 160},${top + 160} ${CX - 160},${top} Z`} fill={C.navy} stroke={C.white} strokeWidth={5} />
        <path d={`M${CX - 120 * l},${nk - 40 - 180 * l} H${CX + 120 * l} L${CX + 12},${nk - 10} H${CX - 12} Z`} fill={C.b3} />
        <Lbl x={CX} y={top - 24} t="FOCUS" c={C.glow} s={22} />
        {range(70).map((i) => { const ph = (k * 1.1 + hash(i)) % 1; if (ph < 0.35) { const q = ph / 0.35; return <circle key={i} cx={CX + (hash(i * 3) - 0.5) * 8} cy={nk + q * 190} r={3} fill={C.glow} />; } const q = (ph - 0.35) / 0.65; const dir = hash(i * 3) - 0.5; return <circle key={i} cx={CX + dir * 2 * 560 * q} cy={nk + 190 - q * 320 * hash(i * 7) + q * q * 60} r={2.5 + hash(i * 9) * 2} fill={C.glow} opacity={clamp(1 - q * 1.1)} />; })}
        <Lbl x={CX} y={bot + 50} t="SCATTERED, NOT SPENT" c={C.line} s={20} />
      </g>); },
  // L9 · you're losing focus
  lens: ({k, d}) => { const b = p(k, d * 0.22, d * 0.85, inOut) * 14, s = p(k, d * 0.3, d * 0.9, inOut) * 34; const rot = p(k, d * 0.3, d, inOut);
    const art = (c: string, dx: number) => (
      <g transform={`translate(${dx} 0)`}>
        {[90, 150, 210, 262].map((r, i) => <circle key={r} cx={CX} cy={SY} r={r} fill="none" stroke={c} strokeWidth={i === 3 ? 5 : 3} strokeDasharray={i % 2 ? `${r * 0.9} ${r * 0.25}` : undefined} transform={`rotate(${(i % 2 ? 1 : -1) * rot * 60} ${CX} ${SY})`} />)}
        <line x1={CX - 320} y1={SY} x2={CX - 110} y2={SY} stroke={c} strokeWidth={3} /><line x1={CX + 110} y1={SY} x2={CX + 320} y2={SY} stroke={c} strokeWidth={3} />
        <line x1={CX} y1={SY - 320} x2={CX} y2={SY - 110} stroke={c} strokeWidth={3} /><line x1={CX} y1={SY + 110} x2={CX} y2={SY + 320} stroke={c} strokeWidth={3} />
        <text x={CX} y={SY + 22} fontFamily={SANS} fontSize={62} fontWeight={800} fill={c} textAnchor="middle" letterSpacing={8}>FOCUS</text>
      </g>);
    return (
      <g>
        <filter id="eiLensB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={b} /></filter>
        <g filter="url(#eiLensB)">
          <g opacity={s > 1 ? 0.75 : 0}>{art(C.b3, -s)}</g>
          <g opacity={s > 1 ? 0.6 : 0}>{art(C.cyan, s)}</g>
          {art(C.white, 0)}
        </g>
      </g>); },
  shardword: ({k, d}) => { const cr = p(k, d * 0.08, d * 0.25), e = p(k, d * 0.25, d * 0.98, inOut); const N = 7, x0 = CX - 440, sw = 880 / N;
    return (
      <g>
        {range(N).map((i) => { const a = x0 + i * sw, sl = (hash(i * 4) - 0.5) * 70; const poly = `${a + sl},${SY - 200} ${a + sw + (hash(i * 4 + 4) - 0.5) * 70},${SY - 200} ${a + sw - (hash(i * 4 + 4) - 0.5) * 70},${SY + 200} ${a - sl},${SY + 200}`; const dx = (i - 3) * 70 * e + (hash(i) - 0.5) * 90 * e, dy = (hash(i * 3) - 0.5) * 300 * e, r = (hash(i * 5) - 0.5) * 50 * e;
          return <g key={i} transform={`translate(${dx} ${dy}) rotate(${r} ${a + sw / 2} ${SY})`} opacity={1 - e * 0.55}><clipPath id={`eiSh${i}`}><polygon points={poly} /></clipPath><g clipPath={`url(#eiSh${i})`}><text x={CX} y={SY + 80} fontFamily={SANS} fontSize={232} fontWeight={800} fill={i % 3 === 1 ? C.glow : C.white} textAnchor="middle">FOCUS</text></g></g>; })}
        {range(N - 1).map((i) => <line key={`c${i}`} x1={x0 + (i + 1) * sw} y1={SY - 120} x2={x0 + (i + 1) * sw + (hash(i) - 0.5) * 60} y2={SY - 120 + 220 * cr} stroke={C.white} strokeWidth={2} opacity={1 - e} />)}
        {range(50).map((i) => { const a = hash(i * 3) * Math.PI * 2, r = e * (120 + hash(i) * 520); return <rect key={`p${i}`} x={CX + (hash(i * 2) - 0.5) * 700 + Math.cos(a) * r} y={SY + Math.sin(a) * r * 0.6} width={4 + hash(i * 7) * 7} height={4 + hash(i * 7) * 7} fill={i % 3 ? C.white : C.glow} opacity={e > 0 ? clamp(1 - e) : 0} />; })}
      </g>); },
  // L10 · silence the pings, close the tabs
  mute: ({k, d}) => { const sc = lerp(CX - 460, CX + 460, p(k, 0.12, d * 0.78, inOut));
    return (
      <g>
        {range(15).map((i) => { const c = i % 5, r = Math.floor(i / 5); const x = CX - 320 + c * 160, y = SY - 150 + r * 150; const done = sc > x; const e = clamp((sc - x) / 160);
          return done ? <g key={i}><circle cx={x} cy={y} r={9} fill={C.glow} /><circle cx={x} cy={y} r={30} fill="url(#eiHalo)" opacity={0.6} /><line x1={x - 30} y1={y - 30} x2={x + 30} y2={y + 30} stroke={C.glow} strokeWidth={4} opacity={clamp(1 - e)} /><g opacity={clamp(1 - e * 2)}><Bell x={x} y={y} s={1.1} c={C.line} /></g></g>
            : <g key={i}><Bell x={x + Math.sin(k * 40 + i) * 4} y={y} s={1.1} r={Math.sin(k * 30 + i * 2) * 14} c={C.white} />{range(2).map((q) => <path key={q} d={`M${x + 36 + q * 10},${y - 18} q8,18 0,36`} fill="none" stroke={C.line} strokeWidth={3} opacity={0.6} />)}</g>; })}
        <line x1={sc} y1={SY - 260} x2={sc} y2={SY + 260} stroke={C.glow} strokeWidth={4} opacity={k < d * 0.8 ? 1 : 0} />
        <rect x={sc - 40} y={SY - 260} width={40} height={520} fill="url(#eiScan)" opacity={k < d * 0.8 ? 1 : 0} />
        <Lbl x={CX} y={SY + 300} t="SILENCED" c={C.glow} s={28} o={p(k, d * 0.7, d * 0.9)} />
      </g>); },
  closetabs: ({k, d}) => { const N = 8; const wf = range(N).map((i) => (i === 0 ? 1 : 1 - p(k, 0.1 + (N - 1 - i) * (d * 0.5 / 7), 0.28 + (N - 1 - i) * (d * 0.5 / 7), inOut))); const tot = wf.reduce((a, b) => a + b, 0); const unit = 740 / tot; const one = wf.slice(1).every((v) => v < 0.01); const left = wf.filter((v) => v > 0.5).length; let x = CX - 370; const cl = p(k, d * 0.62, d * 0.85);
    return (
      <g>
        <Frame />
        {wf.map((v, i) => { const w = v * unit; const xx = x; x += w; if (w < 2) return null; return <g key={i}><rect x={xx} y={SY - 222} width={w - 3} height={46} rx={8} fill={i === 0 ? C.b3 : C.deep} stroke={C.line} strokeWidth={1.5} />{i > 0 && w > 30 && <text x={xx + w - 22} y={SY - 190} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} textAnchor="middle">×</text>}{i === 0 && w > 200 && <text x={xx + 24} y={SY - 191} fontFamily={SANS} fontSize={20} fontWeight={800} fill="#fff">ONE TASK</text>}</g>; })}
        {!one && range(4).map((j) => <rect key={j} x={CX - 330} y={SY - 140 + j * 76} width={200 + hash(left * 7 + j) * 460} height={44} rx={10} fill={C.dim} />)}
        {one && <g opacity={cl}><rect x={CX - 300} y={SY - 140} width={600} height={290} rx={20} fill={C.card} /><rect x={CX - 260} y={SY - 100} width={280} height={30} rx={8} fill={C.b3} />{range(3).map((j) => <rect key={j} x={CX - 260} y={SY - 40 + j * 50} width={520 - j * 90} height={20} rx={6} fill={C.line} />)}</g>}
        <Lbl x={CX} y={SY + 260} t={`OPEN TABS: ${left}`} c={left === 1 ? C.glow : C.line} />
      </g>); },
  // L11 · one task, one protected block
  block: ({k, d}) => { const y0 = SY - 270, ph = 100; const bt = y0 + ph, bb = y0 + ph * 2.5; const dr = p(k, 0.08, 0.55, inOut), fi = p(k, 0.45, 0.75); const per = 2 * (560 + (bb - bt));
    return (
      <g>
        {range(6).map((i) => <g key={i}><line x1={CX - 280} y1={y0 + i * ph} x2={CX + 320} y2={y0 + i * ph} stroke={C.dim} strokeWidth={2} /><Lbl x={CX - 300} y={y0 + i * ph + 8} t={`${String(8 + i).padStart(2, '0')}:00`} a="end" c={C.grey} s={18} /></g>)}
        <rect x={CX - 260} y={bt} width={560} height={bb - bt} rx={16} fill={C.b3} opacity={0.85 * fi} />
        <rect x={CX - 260} y={bt} width={560} height={bb - bt} rx={16} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray={`${per * dr} ${per}`} />
        <text x={CX + 40} y={(bt + bb) / 2 + 12} fontFamily={SANS} fontSize={34} fontWeight={800} fill="#fff" textAnchor="middle" opacity={fi} letterSpacing={3}>DEEP WORK · 90 MIN</text>
        {range(6).map((j) => { const s0 = 0.55 + j * 0.16, e = k - s0; if (e < 0) return null; const yy = bt + 20 + hash(j * 3) * (bb - bt - 40); const hitT = 0.2; const x = e < hitT ? lerp(CX + 560, CX + 310, e / hitT) : CX + 310 + (e - hitT) * 700; const y = e < hitT ? yy : yy - (e - hitT) * 500 * (hash(j) > 0.5 ? 1 : -1); const o = e < hitT ? 1 : clamp(1 - (e - hitT) * 3);
          return <g key={j}><Bell x={x + 26} y={y} s={0.7} c={C.line} r={e > hitT ? (e - hitT) * 400 : 0} /><circle cx={CX + 300} cy={yy} r={10 + (e - hitT) * 120} fill="none" stroke={C.glow} strokeWidth={3} opacity={e > hitT ? clamp(1 - (e - hitT) * 4) : 0} /></g>; })}
        <Lbl x={CX + 40} y={y0 + ph * 5 + 60} t="PROTECTED" c={C.glow} s={24} o={fi} />
      </g>); },
  tunnel: ({k}) => (
    <g>
      <clipPath id="eiTun"><rect x={CX - 380} y={SY - 260} width={760} height={520} rx={24} /></clipPath>
      <g clipPath="url(#eiTun)">
        {range(10).map((i) => { const z = i + ((k * 1.3) % 1); const s = 26 * 1.42 ** z; const o = clamp(s / 80) * clamp(1.4 - s / 1100); return <rect key={i} x={CX - s * 0.75} y={SY - s / 2} width={s * 1.5} height={s} rx={Math.min(24, s / 10)} fill="none" stroke={C.white} strokeWidth={1.5 + s / 260} opacity={o} />; })}
        {range(4).map((i) => { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; return <line key={`r${i}`} x1={CX + Math.cos(a) * 30} y1={SY + Math.sin(a) * 20} x2={CX + Math.cos(a) * 800} y2={SY + Math.sin(a) * 530} stroke={C.dim} strokeWidth={2} />; })}
      </g>
      <Dot x={CX} y={SY} r={16} fill c={C.glow} glow />
      <rect x={CX - 380} y={SY - 260} width={760} height={520} rx={24} fill="none" stroke={C.line} strokeWidth={3} />
      <Lbl x={CX} y={SY + 310} t="NO SWITCHING" c={C.glow} s={24} />
    </g>
  ),
  // L12 · protect your focus, and the work follows
  beam: ({k, d}) => { const c = p(k, 0.05, d * 0.45, inOut), bm = p(k, d * 0.42, d * 0.62, inOut), ck = p(k, d * 0.6, d * 0.85, inOut); const tx = CX + 250, ty = SY;
    return (
      <g>
        {range(12).map((i) => { const a0 = hash(i * 13) * Math.PI * 2; const sx = lerp(CX + Math.cos(a0) * 430, CX - 440, c), sy = lerp(SY + Math.sin(a0) * 300, SY + (i - 5.5) * 3, c); return <line key={i} x1={sx} y1={sy} x2={lerp(lerp(sx, tx, 0.4), tx - 70, c)} y2={lerp(lerp(sy, ty, 0.4), ty, c)} stroke={C.glow} strokeWidth={3} opacity={(1 - bm * 0.9) * 0.8} strokeDasharray="14 10" strokeDashoffset={-k * 200} />; })}
        <line x1={CX - 440} y1={ty} x2={lerp(CX - 440, tx - 70, bm)} y2={ty} stroke={C.white} strokeWidth={12} strokeLinecap="round" opacity={bm > 0 ? 1 : 0} />
        <line x1={CX - 440} y1={ty} x2={lerp(CX - 440, tx - 70, bm)} y2={ty} stroke={C.b3} strokeWidth={34} strokeLinecap="round" opacity={bm > 0 ? 0.35 : 0} />
        <rect x={tx - 70} y={ty - 90} width={180} height={180} rx={22} fill={ck > 0 ? C.b3 : C.navy} stroke={C.white} strokeWidth={5} />
        <path d={`M${tx - 25},${ty} l30,32 l55,-62`} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${150 * ck} 200`} />
        <Lbl x={CX} y={SY + 250} t="ONE DIRECTION" c={C.glow} o={bm} />
      </g>); },
  complete: ({k, d}) => { const v = p(k, 0.05, d * 0.62, inOut), ck = p(k, d * 0.6, d * 0.85, inOut);
    return (
      <g>
        {range(11).map((i) => <line key={i} x1={CX - 372 + i * 74.4} y1={SY - 90} x2={CX - 372 + i * 74.4} y2={SY - (i % 5 === 0 ? 120 : 104)} stroke={i / 10 <= v ? C.glow : C.dim} strokeWidth={3} />)}
        <rect x={CX - 380} y={SY - 40} width={760} height={80} rx={40} fill={C.navy} stroke={C.white} strokeWidth={4} />
        <rect x={CX - 372} y={SY - 32} width={744 * v} height={64} rx={32} fill={C.b3} />
        <Lbl x={CX + 380} y={SY - 140} t={`${Math.round(v * 100)}%`} a="end" c={C.white} s={30} />
        <Lbl x={CX - 380} y={SY - 140} t="THE WORK" a="start" c={C.white} s={24} />
        <circle cx={CX} cy={SY + 160} r={56} fill={ck > 0 ? C.b3 : 'none'} stroke={C.white} strokeWidth={4} opacity={ck > 0 ? 1 : 0.3} />
        <path d={`M${CX - 24},${SY + 160} l18,20 l34,-40`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${100 * ck} 200`} />
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {receipt: 270, shatter: 200, ping5: 300, crack: 290, snap: 220, resume: 300, rebuild: 280, threads: 290, flywheel: 300, odometer: 210,
  tabs: 270, splitn: 310, pingpong: 280, unfinished: 310, activity: 220, clockfall: 270, hourglass: 330, lens: 330, shardword: 210, mute: 310, closetabs: 270,
  block: 300, tunnel: 320, beam: 260, complete: 230};

const BAN = [['New message', 'Sam: you there?', 2], ['3 new emails', 'Inbox · urgent', 1], ['Reminder', 'Call back at 3', 0], ['Group chat (34)', 'look at this', 2], ['Breaking news', 'tap to read', 0], ['12 new likes', 'on your post', 0], ['Meeting in 5 min', 'Calendar', 1], ['Your order shipped', 'track now', 1], ['@you mentioned', 'quick question', 2], ['Battery 20%', 'low power', 0], ['New follower', 'see profile', 0]] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.1, 0.25, 0.4, 0.5, 0.6, 0.85, 0.9, 0.95, 1, 0, 0, 0];

export const Interrupt: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 6 ? 0 : q <= 8 ? 1 : 2);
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
  const pillHi = /PROTECT|RESTOR/.test(L.pill);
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
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <g opacity={focusOn}><line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.6} strokeWidth={2} />{range(41).map((i) => i / 40 <= focusOn && <line key={i} x1={60 + i * 24} y1={FY} x2={60 + i * 24} y2={FY + (i % 10 === 0 ? 22 : i % 5 === 0 ? 14 : 8)} stroke="#fff" strokeOpacity={0.55} strokeWidth={2} />)}</g>}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>
        {/* status pill: the FOCUS meter */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-210} y={-30} width={420} height={60} rx={30} fill={pillHi ? C.b3 : C.card} />
          {!pillHi && <rect x={-196} y={20} width={392 * (parseInt(L.pill.replace(/\D/g, '') || '0', 10) / 100)} height={5} rx={2.5} fill={C.b3} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{L.pill}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* focus act: viewfinder brackets lock onto the stage */}
        {focusOn > 0 && brand < 1 && (() => { const s = lerp(560, 430, focusOn), hgt = lerp(470, 380, focusOn), Lb = 60; return <g opacity={focusOn * (1 - brand)} stroke={C.glow} strokeWidth={4} fill="none" strokeLinecap="round">{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], q) => <path key={q} d={`M${CX + sx * s},${stageCY + sy * hgt - sy * Lb} V${stageCY + sy * hgt} H${CX + sx * s - sx * Lb}`} />)}<circle cx={CX} cy={stageCY - hgt - 26} r={6} fill={C.glow} stroke="none" /></g>; })()}

        {/* interruptions: notification cards that break into the composition */}
        {INTR.map((ti, i) => { const x = t - ti; if (x < -0.1 || x > 0.62 || ai === 2) return null; const fromL = i % 2 === 0, band = Math.floor(hash(i * 7) * 3); const y = [775, 1660, 860][band]; const xf = CX + (hash(i * 3) - 0.5) * 200; const inn = p(x, -0.1, 0.04, (q) => q * q * q); const out = p(x, 0.42, 0.62, (q) => q * q); const bx = lerp(fromL ? -400 : W + 400, xf, inn) + (fromL ? -1 : 1) * out * -60; const by = y - out * 90; const blur = (1 - inn) * 40; const bn = BAN[i % BAN.length];
          return <g key={`in${i}`} opacity={1 - out}>
            {blur > 0.5 && <filter id={`eiNB${i}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter>}
            <g filter={blur > 0.5 ? `url(#eiNB${i})` : undefined}>
              <g transform={`translate(${bx - 10} ${by}) rotate(${(hash(i) - 0.5) * 6})`} opacity={0.5}><rect x={-280} y={-46} width={560} height={92} rx={22} fill={C.b3} /></g>
              <g transform={`translate(${bx + 10} ${by}) rotate(${(hash(i) - 0.5) * 6})`} opacity={0.4}><rect x={-280} y={-46} width={560} height={92} rx={22} fill={C.cyan} /></g>
              <g transform={`translate(${bx} ${by}) rotate(${(hash(i) - 0.5) * 6})`}><Notif w={560} title={bn[0]} sub={bn[1]} ic={bn[2]} /></g>
            </g>
          </g>; })}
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
