import React from 'react';
import {Badge, C, Card, H, Highlight, Label, Moon, Mountain, SERIF, Sparkles, Tx, W, clamp, hash, inOut, kf, lerp, money, out, p, range, snap} from './kit';

export type ShotProps = {u: number; d: number; t: number};
const CX = W / 2;

/* ---------- shared objects ---------- */
const CAR = 'M0,92 L18,66 Q56,48 118,44 L176,22 Q214,10 276,14 Q312,18 344,40 Q392,46 404,70 L404,94 Q404,100 396,100 L8,100 Q0,100 0,92 Z';
const Car: React.FC<{x: number; y: number; s: number; o?: number; shine?: number}> = ({x, y, s, o = 1, shine = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-202 -60)`} opacity={o}>
    <path d={CAR} fill="url(#qSilver)" />
    <path d="M150,44 L186,24 Q216,16 262,18 Q296,22 318,42 Z" fill={C.bg} opacity={0.75} />
    <path d={`M${20 + shine * 360},60 l40,-22 l12,0 l-40,22 z`} fill={C.white} opacity={0.5} />
    {[86, 318].map((cx) => <g key={cx}><circle cx={cx} cy={100} r={26} fill={C.bg2} stroke={C.silver2} strokeWidth={4} /><circle cx={cx} cy={100} r={9} fill={C.blue2} /></g>)}
  </g>
);
const Watch: React.FC<{x: number; y: number; s: number; t: number; turn?: number}> = ({x, y, s, t, turn = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * turn} ${s})`}>
    <rect x={-46} y={-230} width={92} height={150} rx={18} fill={C.panel2} stroke={C.line2} strokeWidth={3} />
    <rect x={-46} y={80} width={92} height={150} rx={18} fill={C.panel2} stroke={C.line2} strokeWidth={3} />
    <circle r={112} fill="url(#qSilver)" />
    <circle r={92} fill={C.bg} stroke={C.blue2} strokeWidth={3} />
    {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * 76} y1={-Math.cos(a) * 76} x2={Math.sin(a) * 86} y2={-Math.cos(a) * 86} stroke={C.silver} strokeWidth={i % 3 ? 2 : 5} />; })}
    <line x1={0} y1={0} x2={Math.sin(t * 0.5) * 50} y2={-Math.cos(t * 0.5) * 50} stroke={C.silver} strokeWidth={6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(t * 2.4) * 74} y2={-Math.cos(t * 2.4) * 74} stroke={C.blue2} strokeWidth={3} strokeLinecap="round" />
    <circle r={7} fill={C.blue} />
    <rect x={108} y={-12} width={18} height={24} rx={4} fill={C.silver2} />
  </g>
);
const Coin: React.FC<{x: number; y: number; r: number; o?: number; sx?: number}> = ({x, y, r, o = 1, sx = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sx} 1)`} opacity={o}>
    <ellipse cx={0} cy={r * 0.16} rx={r} ry={r * 0.32} fill={C.blue3} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.32} fill="url(#qBlueV)" stroke={C.blue2} strokeWidth={1.5} />
  </g>
);
const Stack: React.FC<{x: number; base: number; n: number; r?: number}> = ({x, base, n, r = 46}) => (
  <g>{range(Math.max(0, Math.floor(n))).map((i) => <Coin key={i} x={x} y={base - i * r * 0.26} r={r} />)}</g>
);
const Floor: React.FC<{y: number; o?: number}> = ({y, o = 1}) => <line x1={60} y1={y} x2={W - 60} y2={y} stroke={C.line2} strokeWidth={2} strokeDasharray="10 12" opacity={o} />;
const Flash: React.FC<{t: number; seed: number; area: [number, number, number, number]}> = ({t, seed, area}) => (
  <g>{range(9).map((i) => {
    const ph = (t * 1.7 + hash(i + seed)) % 1; const k = ph < 0.12 ? 1 - ph / 0.12 : 0;
    const x = area[0] + hash(i * 3 + seed) * area[2], y = area[1] + hash(i * 5 + seed) * area[3];
    return k > 0 ? <g key={i}><circle cx={x} cy={y} r={60 * k} fill={C.white} opacity={0.18 * k} /><path d={`M${x - 26},${y} L${x + 26},${y} M${x},${y - 26} L${x},${y + 26}`} stroke={C.white} strokeWidth={3} opacity={k} /></g> : null;
  })}</g>
);
const Bar: React.FC<{x: number; y: number; w: number; k: number; c?: string; h?: number}> = ({x, y, w, k, c = C.blue, h = 10}) => (
  <g><rect x={x} y={y} width={w} height={h} rx={h / 2} fill={C.faint} /><rect x={x} y={y} width={w * clamp(k)} height={h} rx={h / 2} fill={c} /></g>
);
const Icon: React.FC<{kind: string; x: number; y: number; s?: number; c?: string}> = ({kind, x, y, s = 1, c = C.silver}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 3.2 / s, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g = (d: React.ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{d}</g>;
  switch (kind) {
    case 'watch': return g(<><circle r={16} {...st} /><path d="M0,-8 V0 L6,4 M-8,-15 L-6,-26 H6 L8,-15 M-8,15 L-6,26 H6 L8,15" {...st} /></>);
    case 'bag': return g(<><path d="M-18,-8 H18 L22,24 H-22 Z" {...st} /><path d="M-9,-8 V-14 A9,9 0 0 1 9,-14 V-8" {...st} /></>);
    case 'car': return g(<><path d="M-26,8 V0 L-18,-10 H16 L24,0 V8 Z" {...st} /><circle cx={-14} cy={10} r={5} {...st} /><circle cx={14} cy={10} r={5} {...st} /></>);
    case 'house': return g(<><path d="M-22,-2 L0,-22 L22,-2 V22 H-22 Z" {...st} /><path d="M-6,22 V8 H6 V22" {...st} /></>);
    case 'chart': return g(<><path d="M-22,22 V-22 M-22,22 H22" {...st} /><path d="M-16,12 L-6,2 L4,8 L18,-12" {...st} /></>);
    case 'shop': return g(<><path d="M-22,-6 H22 L18,-20 H-18 Z M-20,-6 V22 H20 V-6" {...st} /><path d="M-6,22 V8 H6 V22" {...st} /></>);
    case 'receipt': return g(<><path d="M-14,-22 H14 V22 L8,18 L2,22 L-4,18 L-10,22 L-14,18 Z" {...st} /><path d="M-8,-10 H8 M-8,-2 H8 M-8,6 H2" {...st} /></>);
    case 'heart': return g(<path d="M0,16 C-22,2 -18,-16 -6,-14 C-2,-13 0,-9 0,-7 C0,-9 2,-13 6,-14 C18,-16 22,2 0,16 Z" {...st} />);
    default: return null;
  }
};
const Shot: React.FC<{u: number; d: number; z0?: number; z1?: number; ox?: number; oy?: number; children: React.ReactNode}> = ({u, d, z0 = 1, z1 = 1.045, ox = CX, oy = H / 2, children}) => {
  const z = lerp(z0, z1, inOut(clamp(u / d)));
  return <g transform={`translate(${ox} ${oy}) scale(${z}) translate(${-ox} ${-oy})`}>{children}</g>;
};

/* ================= 0–10 · the hook ================= */
export const Hook: React.FC<ShotProps> = ({u, d, t}) => {
  const split = p(u, 0.2, 1.3, inOut);
  const ty = p(u, 0.9, 2.1);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      {/* upper world: display */}
      <g opacity={split}>
        <polygon points={`${CX - 90},0 ${CX + 90},0 ${CX + 330},820 ${CX - 330},820`} fill="url(#qCone)" />
        <ellipse cx={CX} cy={820} rx={330} ry={34} fill="url(#qPool)" />
        <Car x={CX} y={760} s={1.6} shine={(u * 0.4) % 1} />
        <Flash t={t} seed={3} area={[80, 260, 920, 520]} />
        <Label x={CX} y={300}>LOOKING WEALTHY</Label>
      </g>
      {/* divider */}
      <line x1={lerp(CX, 70, split)} y1={960} x2={lerp(CX, W - 70, split)} y2={960} stroke={C.blue} strokeWidth={2} />
      {/* lower world: building */}
      <g opacity={split}>
        <Sparkles t={t} n={20} seed={2} y0={1000} y1={1700} o={0.6} />
        {range(7).map((i) => { const h = 40 + i * 34 * p(u, 0.8 + i * 0.15, 2.6 + i * 0.15); return <rect key={i} x={260 + i * 84} y={1520 - h} width={50} height={h} rx={6} fill={i === 6 ? C.blue : C.panel2} stroke={C.line2} strokeWidth={2} />; })}
        <Floor y={1522} />
        <Label x={CX} y={1600}>BUILDING WEALTH</Label>
      </g>
      <g opacity={ty} transform={`translate(0 ${(1 - ty) * 20})`}>
        <rect x={110} y={880} width={860} height={160} rx={10} fill={C.bg} opacity={0.92} />
        <Tx x={CX} y={946} s={58} f="serif">Wealth is quieter</Tx>
        <Tx x={CX} y={1016} s={58} f="serif" c={C.blue2}>than you think.</Tx>
      </g>
    </Shot>
  );
};

export const Display: React.FC<ShotProps> = ({u, d, t}) => (
  <Shot u={u} d={d} z0={1.06} z1={1.0}>
    <rect width={W} height={H} fill={C.bg2} />
    <polygon points={`${CX - 70},0 ${CX + 70},0 ${CX + 300},1290 ${CX - 300},1290`} fill="url(#qCone)" />
    <rect x={CX - 210} y={1290} width={420} height={340} fill={C.panel} stroke={C.line} strokeWidth={2} />
    <rect x={CX - 240} y={1270} width={480} height={30} rx={6} fill={C.panel2} stroke={C.line2} strokeWidth={2} />
    <ellipse cx={CX} cy={1272} rx={260} ry={26} fill="url(#qPool)" />
    <Watch x={CX} y={980} s={1.25} t={t} turn={Math.cos(u * 0.9) * 0.25 + 0.75} />
    <Flash t={t} seed={8} area={[60, 300, 960, 700]} />
    <g opacity={p(u, 0.6, 1.2)}>
      <Label x={CX} y={300}>ON DISPLAY</Label>
      <Tx x={CX} y={400} s={84} f="serif">{Math.round(lerp(1200, 12480, p(u, 0.6, d, (x) => x))).toLocaleString('en-US')}</Tx>
      <Label x={CX} y={450} c={C.blue2} s={20}>PEOPLE NOTICED</Label>
    </g>
  </Shot>
);

export const Vault: React.FC<ShotProps> = ({u, d, t}) => {
  const open = p(u, 0.3, 2.4, inOut);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg2} />
      <Sparkles t={t} n={30} seed={5} o={0.5} />
      <circle cx={CX} cy={900} r={420} fill="url(#qGlow)" opacity={0.25 + 0.4 * open} />
      {/* interior */}
      <circle cx={CX} cy={900} r={330} fill={C.bg} stroke={C.line2} strokeWidth={4} />
      {[-150, -50, 50, 150].map((dx, i) => <Stack key={i} x={CX + dx} base={1090} n={2 + p(u, 0.6 + i * 0.25, 2.8 + i * 0.25) * (5 + i * 2)} r={40} />)}
      {/* door swings open (scaleX) */}
      <g transform={`translate(${CX - 330} 900) scale(${1 - open * 0.82} 1) translate(${-(CX - 330)} -900)`}>
        <circle cx={CX} cy={900} r={330} fill={C.panel2} stroke={C.line2} strokeWidth={6} />
        {[260, 190, 120].map((r) => <circle key={r} cx={CX} cy={900} r={r} fill="none" stroke={C.line2} strokeWidth={4} />)}
        {range(8).map((i) => { const a = i / 8 * Math.PI * 2 + u * 0.4; return <line key={i} x1={CX} y1={900} x2={CX + Math.cos(a) * 110} y2={900 + Math.sin(a) * 110} stroke={C.silver2} strokeWidth={8} strokeLinecap="round" />; })}
        <circle cx={CX} cy={900} r={34} fill={C.silver2} />
      </g>
      <g opacity={p(u, 1.0, 1.8)}>
        <Label x={CX} y={1420}>NO AUDIENCE. NO APPLAUSE.</Label>
        <Tx x={CX} y={1520} s={66} f="serif" c={C.blue2}>Just growth.</Tx>
      </g>
    </Shot>
  );
};

/* ================= 10–20 · the contrast ================= */
export const TwoWorlds: React.FC<ShotProps> = ({u, d}) => {
  const items = [['watch', 'Watch', 4000], ['bag', 'Designer bag', 2600], ['car', 'Car upgrade', 38000]] as const;
  const assets = [['house', 'Property', 120000], ['chart', 'Index fund', 15000], ['shop', 'Small business', 22000]] as const;
  const k = p(u, 0.8, d - 0.2, (x) => x);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <line x1={CX} y1={260} x2={CX} y2={1640} stroke={C.blue} strokeWidth={2} opacity={p(u, 0, 0.6)} />
      <Label x={CX / 2} y={320}>CONSUMPTION</Label>
      <Label x={CX * 1.5} y={320} c={C.blue2}>OWNERSHIP</Label>
      {items.map(([ic, name, v], i) => {
        const o = p(u, 0.2 + i * 0.15, 0.7 + i * 0.15), dep = lerp(1, 0.45 - i * 0.05, k);
        return (
          <Card key={name} x={60} y={420 + i * 380} w={420} h={320} o={o}>
            <Icon kind={ic} x={150} y={520 + i * 380} s={1.8} c={C.mute} />
            <Tx x={92} y={640 + i * 380} s={30} f="serif" a="start">{name}</Tx>
            <Tx x={92} y={688 + i * 380} s={26} w={500} c={C.mute} a="start">{money(v * dep)}</Tx>
            <Bar x={92} y={712 + i * 380} w={356} k={dep} c={C.dim} />
          </Card>
        );
      })}
      {assets.map(([ic, name, v], i) => {
        const o = p(u, 0.4 + i * 0.15, 0.9 + i * 0.15), gr = lerp(0.35, 0.85 + i * 0.05, k);
        return (
          <Card key={name} x={600} y={420 + i * 380} w={420} h={320} o={o} bar glow={0.4 * k}>
            <Icon kind={ic} x={690} y={520 + i * 380} s={1.8} c={C.blue2} />
            <Tx x={632} y={640 + i * 380} s={30} f="serif" a="start">{name}</Tx>
            <Tx x={632} y={688 + i * 380} s={26} w={500} c={C.blue2} a="start">{money(v * (0.6 + gr))}</Tx>
            <Bar x={632} y={712 + i * 380} w={356} k={gr} />
          </Card>
        );
      })}
    </Shot>
  );
};

export const Scale: React.FC<ShotProps> = ({u, d}) => {
  const drops = Math.floor(clamp((u - 0.5) / 2.2) * 6);
  const tilt = kf(u, [0, 0.4, 3.0], [-11, -11, 9]);
  const a = (tilt * Math.PI) / 180, bx = 360;
  const L = {x: CX - Math.cos(a) * bx, y: 880 - Math.sin(a) * bx}, R = {x: CX + Math.cos(a) * bx, y: 880 + Math.sin(a) * bx};
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <Label x={CX} y={330}>FINANCIAL DISCIPLINE</Label>
      <polygon points={`${CX},880 ${CX - 70},1460 ${CX + 70},1460`} fill={C.panel2} stroke={C.line2} strokeWidth={2} />
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={C.silver2} strokeWidth={10} strokeLinecap="round" />
      <circle cx={CX} cy={880} r={18} fill={C.blue} />
      {[L, R].map((pt, i) => (
        <g key={i}>
          <line x1={pt.x} y1={pt.y} x2={pt.x - 110} y2={pt.y + 200} stroke={C.line2} strokeWidth={2} />
          <line x1={pt.x} y1={pt.y} x2={pt.x + 110} y2={pt.y + 200} stroke={C.line2} strokeWidth={2} />
          <path d={`M${pt.x - 150},${pt.y + 200} Q${pt.x},${pt.y + 270} ${pt.x + 150},${pt.y + 200} Z`} fill={C.panel2} stroke={i ? C.blue : C.line2} strokeWidth={3} />
        </g>
      ))}
      {/* left pan: one big glossy purchase */}
      <g transform={`translate(${L.x} ${L.y + 140})`}><Icon kind="bag" x={0} y={0} s={3.2} c={C.silver2} /></g>
      <Tx x={L.x} y={L.y + 330} s={26} w={600} c={C.mute} ls={6}>WANT NOW</Tx>
      {/* right pan: small, repeated decisions */}
      {range(drops).map((i) => <Coin key={i} x={R.x - 60 + (i % 3) * 60} y={R.y + 196 - Math.floor(i / 3) * 18} r={28} />)}
      <Tx x={R.x} y={R.y + 330} s={26} w={600} c={C.blue2} ls={6}>KEEP & GROW</Tx>
    </Shot>
  );
};

export const Rings: React.FC<ShotProps> = ({u, d, t}) => {
  const n = 1 + Math.floor(p(u, 0.2, d - 0.4, (x) => x) * 19);
  return (
    <Shot u={u} d={d} z0={1.0} z1={1.08}>
      <rect width={W} height={H} fill={C.bg2} />
      <Sparkles t={t} n={24} seed={11} o={0.45} />
      <circle cx={CX} cy={900} r={400} fill={C.panel} stroke={C.line2} strokeWidth={3} />
      {range(n).map((i) => {
        const r = 30 + i * 19;
        const pts = range(64).map((j) => { const a = j / 64 * Math.PI * 2; const w = 1 + 0.025 * Math.sin(a * 3 + i) + 0.02 * Math.sin(a * 5 + i * 2); return `${CX + Math.cos(a) * r * w},${900 + Math.sin(a) * r * w}`; }).join(' ');
        return <polygon key={i} points={pts} fill="none" stroke={i === n - 1 ? C.blue2 : (i % 5 === 4 ? C.blue : C.line2)} strokeWidth={i === n - 1 ? 4 : 2.4} />;
      })}
      <circle cx={CX} cy={900} r={14} fill={C.blue2} />
      <g opacity={p(u, 0.6, 1.2)}>
        <Label x={CX} y={1430}>LASTING VALUE</Label>
        <Tx x={CX} y={1530} s={70} f="serif">Year {n}</Tx>
      </g>
    </Shot>
  );
};

/* ================= 20–30 · the illusion ================= */
const Facade: React.FC<{x: number}> = ({x}) => (
  <g>
    <path d={`M${x - 200},1260 V700 L${x},560 L${x + 200},700 V1260 Z`} fill={C.panel} stroke={C.line2} strokeWidth={3} />
    {[[-120, 760], [40, 760], [-120, 940], [40, 940]].map(([dx, y], i) => <rect key={i} x={x + dx} y={y} width={80} height={110} rx={6} fill={C.bg} stroke={C.line2} strokeWidth={2} />)}
    <rect x={x - 45} y={1110} width={90} height={150} rx={6} fill={C.bg} stroke={C.line2} strokeWidth={2} />
  </g>
);
export const Xray: React.FC<ShotProps> = ({u, d}) => {
  const sy = kf(u, [0.6, 2.8], [520, 1300]);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <Label x={CX} y={360}>FROM THE STREET, THE SAME.</Label>
      <Facade x={290} /><Facade x={790} />
      <Floor y={1262} />
      <defs><clipPath id="xr"><rect x={0} y={520} width={W} height={Math.max(0, sy - 520)} /></clipPath></defs>
      <g clipPath="url(#xr)">
        <rect x={60} y={520} width={W - 120} height={760} fill={C.bg2} opacity={0.94} />
        <path d="M90,1250 L180,1040 L260,1120 L340,880 L420,980 L490,760" fill="none" stroke={C.dim} strokeWidth={0} />
        <Tx x={290} y={760} s={26} w={600} c={C.mute} ls={5}>BEHIND THE DOOR</Tx>
        <Tx x={290} y={880} s={60} f="serif" c={C.mute}>{money(-48200)}</Tx>
        <Tx x={290} y={930} s={24} c={C.mute}>car loan · card debt</Tx>
        <Bar x={170} y={980} w={240} k={0.18} c={C.dim} h={14} />
        <Tx x={790} y={760} s={26} w={600} c={C.blue2} ls={5}>BEHIND THE DOOR</Tx>
        <Tx x={790} y={880} s={60} f="serif" c={C.blue2}>{money(212000)}</Tx>
        <Tx x={790} y={930} s={24} c={C.blue2}>savings · investments</Tx>
        <Bar x={670} y={980} w={240} k={0.86} h={14} />
      </g>
      <rect x={40} y={sy - 3} width={W - 80} height={6} fill={C.blue} />
      <rect x={40} y={sy - 40} width={W - 80} height={40} fill="url(#qBlueCone)" transform={`rotate(180 ${CX} ${sy - 20})`} />
      <g opacity={p(u, 2.2, 2.8)}><Tx x={CX} y={1460} s={58} f="serif">The difference isn't visible.</Tx></g>
    </Shot>
  );
};

export const Spotlight: React.FC<ShotProps> = ({u, d, t}) => {
  const n = Math.floor(p(u, 0.3, d, (x) => x) * 22);
  return (
    <Shot u={u} d={d} z0={1.0} z1={1.06}>
      <rect width={W} height={H} fill={C.bg2} />
      {[-1, 0, 1].map((s) => <polygon key={s} points={`${CX + s * 380 - 40},0 ${CX + s * 380 + 40},0 ${CX + 230},1060 ${CX - 230},1060`} fill="url(#qCone)" opacity={0.7} />)}
      <ellipse cx={CX} cy={1060} rx={320} ry={34} fill="url(#qPool)" />
      <Car x={CX} y={1000} s={1.9} shine={(u * 0.5) % 1} />
      {range(n).map((i) => { const age = u - (0.3 + i * 0.13); const y = 940 - age * 260; return age > 0 && age < 2.4 ? <g key={i} opacity={clamp(1 - age / 2.4)} transform={`translate(${160 + hash(i) * 760} ${y})`}><circle r={30} fill={C.panel2} stroke={C.line2} strokeWidth={2} /><Icon kind="heart" x={0} y={0} s={0.9} c={C.blue2} /></g> : null; })}
      <g opacity={p(u, 0.4, 1)}>
        <Label x={CX} y={1320}>ATTENTION</Label>
        <Tx x={CX} y={1430} s={92} f="serif">{(lerp(0.4, 24.8, p(u, 0.4, d, (x) => x))).toFixed(1)}K</Tx>
      </g>
    </Shot>
  );
};

export const Meters: React.FC<ShotProps> = ({u, d}) => {
  const k = p(u, 0.4, d - 0.3, inOut);
  const gauge = (x: number, label: string, val: number, c: string, txt: string) => (
    <g>
      <rect x={x - 90} y={560} width={180} height={720} rx={90} fill={C.panel} stroke={C.line2} strokeWidth={3} />
      <rect x={x - 70} y={1260 - 680 * val} width={140} height={680 * val} rx={70} fill={c} opacity={0.9} />
      <Label x={x} y={1360} c={c === C.blue ? C.blue2 : C.mute}>{label}</Label>
      <Tx x={x} y={1440} s={52} f="serif" c={c === C.blue ? C.silver : C.mute}>{txt}</Tx>
    </g>
  );
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <Tx x={CX} y={380} s={64} f="serif">Attention isn't progress.</Tx>
      {gauge(330, 'ATTENTION', lerp(0.2, 0.96, k), C.blue, `${Math.round(lerp(20, 96, k))}%`)}
      {gauge(750, 'NET WORTH', lerp(0.42, 0.16, k), C.dim, money(lerp(18000, -9400, k)))}
    </Shot>
  );
};

/* ================= 30–41 · the invisible foundation ================= */
const STRATA = [['MONEY RETAINED', C.panel2], ['ASSETS ACCUMULATED', '#1C2D4F'], ['OPPORTUNITIES CREATED', '#1A3A7A'], ['EXPENSES AVOIDED', C.blue3]] as const;
const Underground: React.FC<{u: number; fill: number[]; net?: number; t: number}> = ({u, fill, net = 0, t}) => (
  <g>
    {STRATA.map(([name, col], i) => {
      const y = 1000 + i * 170, k = fill[i] ?? 0;
      return (
        <g key={name}>
          <rect x={60} y={y} width={W - 120} height={160} rx={12} fill={C.bg2} stroke={C.line} strokeWidth={2} />
          <rect x={60} y={y} width={(W - 120) * k} height={160} rx={12} fill={col} />
          {range(Math.floor(k * 14)).map((j) => <circle key={j} cx={110 + j * 64} cy={y + 80 + Math.sin(j * 1.7 + i) * 26} r={10} fill={C.blue2} opacity={0.35} />)}
          <Tx x={96} y={y + 92} s={26} w={600} ls={6} a="start" c={k > 0.2 ? C.silver : C.dim}>{name}</Tx>
        </g>
      );
    })}
  </g>
);
const SurfaceHouse: React.FC = () => (
  <g>
    <rect x={0} y={960} width={W} height={4} fill={C.silver2} opacity={0.5} />
    <path d={`M${CX - 140},960 V780 L${CX},680 L${CX + 140},780 V960 Z`} fill={C.panel} stroke={C.line2} strokeWidth={3} />
    <rect x={CX - 30} y={870} width={60} height={90} rx={4} fill={C.bg} stroke={C.line2} strokeWidth={2} />
  </g>
);
export const Surface: React.FC<ShotProps> = ({u, d, t}) => {
  const cam = kf(u, [0.4, d], [260, -260]);
  return (
    <Shot u={u} d={d} z0={1} z1={1}>
      <rect width={W} height={H} fill={C.bg2} />
      <g transform={`translate(0 ${cam})`}>
        <Moon x={830} y={420} r={70} />
        <Sparkles t={t} n={26} seed={13} y0={200} y1={900} o={0.6} />
        <SurfaceHouse />
        <Underground u={u} t={t} fill={[p(u, 1.0, 2.6), 0, 0, 0]} />
      </g>
      <g opacity={p(u, 0.4, 1.0)}>
        <rect x={0} y={1600} width={W} height={320} fill={C.bg2} opacity={0.8} />
        <Tx x={CX} y={1700} s={62} f="serif">What nobody sees.</Tx>
      </g>
    </Shot>
  );
};
export const Strata: React.FC<ShotProps> = ({u, d, t}) => (
  <Shot u={u} d={d} z0={1.02} z1={1.0}>
    <rect width={W} height={H} fill={C.bg2} />
    <g transform="translate(0 -520)">
      <SurfaceHouse />
      <Underground u={u} t={t} fill={[1, p(u, 0.2, 2.2), 0, 0]} />
    </g>
    <g opacity={p(u, 0.3, 0.9)}>
      <Label x={CX} y={1400}>BENEATH THE SURFACE</Label>
      <Tx x={CX} y={1510} s={84} f="serif" c={C.blue2}>{money(lerp(12000, 168000, p(u, 0.3, d, (x) => x)))}</Tx>
    </g>
  </Shot>
);
export const Network: React.FC<ShotProps> = ({u, d, t}) => {
  const nodes = range(26).map((i) => ({x: 110 + hash(i * 2.3) * 860, y: 520 + hash(i * 5.1) * 820, at: 0.2 + hash(i * 9.7) * 2.2}));
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg2} />
      <Sparkles t={t} n={30} seed={21} o={0.5} />
      {nodes.map((a, i) => nodes.slice(i + 1).map((b, j) => {
        const dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd > 260) return null;
        const k = p(u, Math.max(a.at, b.at), Math.max(a.at, b.at) + 0.5);
        return <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={lerp(a.x, b.x, k)} y2={lerp(a.y, b.y, k)} stroke={C.blue} strokeWidth={2} opacity={0.6 * k} />;
      }))}
      {nodes.map((n, i) => { const k = p(u, n.at, n.at + 0.4, snap); return <g key={i}><circle cx={n.x} cy={n.y} r={26 * k} fill="url(#qGlow)" /><circle cx={n.x} cy={n.y} r={(i % 4 === 0 ? 12 : 7) * k} fill={i % 4 === 0 ? C.white : C.blue2} /></g>; })}
      <g opacity={p(u, 0.6, 1.2)}>
        <Label x={CX} y={380}>UNDERGROUND</Label>
        <Tx x={CX} y={1500} s={66} f="serif">Opportunities, created.</Tx>
      </g>
    </Shot>
  );
};
export const Deflect: React.FC<ShotProps> = ({u, d}) => {
  const saved = p(u, 0.3, d, (x) => x);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <path d={`M120,980 Q${CX},720 ${W - 120},980`} fill="none" stroke={C.blue} strokeWidth={6} opacity={0.85} filter="url(#qSoft)" />
      {range(9).map((i) => {
        const t0 = 0.1 + i * 0.28, age = u - t0; if (age < 0) return null;
        const x0 = 180 + hash(i * 4.4) * 720, fall = Math.min(age, 0.55) / 0.55;
        const yHit = 760 + Math.abs(x0 - CX) * 0.42;
        const y = age < 0.55 ? lerp(160, yHit, fall * fall) : yHit - (age - 0.55) * 420 + (age - 0.55) ** 2 * 300;
        const x = age < 0.55 ? x0 : x0 + (x0 < CX ? -1 : 1) * (age - 0.55) * 380;
        return <g key={i} opacity={clamp(1.6 - age)} transform={`translate(${x} ${y}) rotate(${age * (x0 < CX ? -120 : 120)})`}><rect x={-46} y={-60} width={92} height={120} rx={8} fill={C.panel2} stroke={C.line2} strokeWidth={2} /><Icon kind="receipt" x={0} y={0} s={1.4} c={C.mute} /></g>;
      })}
      <Stack x={CX} base={1380} n={2 + saved * 12} r={70} />
      <g opacity={p(u, 0.3, 0.9)}>
        <Label x={CX} y={1500}>EXPENSES AVOIDED</Label>
        <Tx x={CX} y={1600} s={70} f="serif" c={C.blue2}>+{money(lerp(0, 9600, saved))} kept</Tx>
      </g>
    </Shot>
  );
};

/* ================= 41–52 · the shift in thinking ================= */
export const CoinFlip: React.FC<ShotProps> = ({u, d, t}) => {
  const turns = kf(u, [0.2, 2.6], [0, 3.5], out);
  const c = Math.cos(turns * Math.PI * 2), face = c > 0 ? (Math.floor(turns + 0.25) % 2 === 0 ? 'SPEND' : 'OWN') : '';
  const showOwn = turns > 3.2;
  return (
    <Shot u={u} d={d} z0={1.05} z1={1}>
      <rect width={W} height={H} fill={C.bg2} />
      <Sparkles t={t} n={30} seed={33} o={0.5} />
      <circle cx={CX} cy={900} r={480} fill="url(#qGlow)" opacity={showOwn ? 0.6 : 0.2} />
      <g transform={`translate(${CX} 900) scale(${Math.max(0.04, Math.abs(c))} 1)`}>
        <circle r={300} fill={showOwn ? 'url(#qBlueV)' : 'url(#qSilver)'} stroke={showOwn ? C.blue2 : C.silver} strokeWidth={8} />
        <circle r={260} fill="none" stroke={showOwn ? C.white : C.bg} strokeOpacity={0.5} strokeWidth={3} />
        <text y={36} textAnchor="middle" fontFamily={SERIF} fontSize={110} fill={showOwn ? C.white : C.bg}>{showOwn ? 'OWN' : face || ''}</text>
      </g>
      <g opacity={p(u, 0.5, 1.1)}>
        <Label x={CX} y={1420}>A DIFFERENT RELATIONSHIP</Label>
        <Tx x={CX} y={1520} s={64} f="serif">with money.</Tx>
      </g>
    </Shot>
  );
};

export const Question: React.FC<ShotProps> = ({u, d}) => {
  const q1 = "What can I afford to display?", q2 = 'What are my decisions building?';
  const n1 = Math.floor(p(u, 0.1, 1.0, (x) => x) * q1.length), strike = p(u, 1.2, 1.6), n2 = Math.floor(p(u, 1.6, 2.6, (x) => x) * q2.length);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <Label x={CX} y={420}>THE QUESTION CHANGES</Label>
      <Card x={80} y={540} w={920} h={260} bar o={1 - strike * 0.55}>
        <Badge x={150} y={610} n="1" r={26} />
        <Tx x={200} y={622} s={24} w={600} c={C.mute} ls={5} a="start">BEFORE</Tx>
        <Tx x={130} y={730} s={50} f="serif" a="start" c={strike > 0 ? C.mute : C.silver}>{q1.slice(0, n1)}</Tx>
        <line x1={128} y1={716} x2={128 + 780 * strike} y2={716} stroke={C.blue2} strokeWidth={5} />
      </Card>
      <Card x={80} y={900} w={920} h={300} bar glow={0.5 * p(u, 2.6, 3.2)} o={p(u, 1.5, 1.8)}>
        <Badge x={150} y={970} n="2" r={26} />
        <Tx x={200} y={982} s={24} w={600} c={C.blue2} ls={5} a="start">NOW</Tx>
        <Highlight x={122} y={1066} w={830} h={74} k={p(u, 2.6, 3.1)} />
        <Tx x={130} y={1122} s={52} f="serif" a="start">{q2.slice(0, n2)}</Tx>
      </Card>
    </Shot>
  );
};

export const Blueprint: React.FC<ShotProps> = ({u, d}) => {
  const blocks = ['SAVE', 'INVEST', 'LEARN', 'SKIP', 'OWN', 'BUILD', 'KEEP', 'PLAN'];
  return (
    <Shot u={u} d={d} z0={1} z1={1.06}>
      <rect width={W} height={H} fill="#0C1426" />
      <rect width={W} height={H} fill="url(#qGrid)" />
      <path d={`M240,1420 V820 L${CX},600 L840,820 V1420 Z`} fill="none" stroke={C.blue2} strokeWidth={2} strokeDasharray="12 10" opacity={0.6} />
      <line x1={200} y1={1480} x2={880} y2={1480} stroke={C.blue2} strokeWidth={1.5} opacity={0.6} />
      <Tx x={CX} y={1520} s={22} w={500} c={C.blue2} ls={6} o={0.7}>FOUNDATION · 12 YEARS</Tx>
      {blocks.map((b, i) => {
        const col = i % 2, row = Math.floor(i / 2), x = 270 + col * 280, y = 1300 - row * 150;
        const k = p(u, 0.2 + i * 0.3, 0.6 + i * 0.3, snap);
        return k > 0 ? <g key={b} transform={`translate(0 ${(1 - k) * -500})`} opacity={clamp(k * 2)}>
          <rect x={x} y={y} width={260} height={130} rx={8} fill={C.panel} stroke={C.blue} strokeWidth={2.5} />
          <Tx x={x + 130} y={y + 76} s={30} w={600} ls={6} c={C.silver}>{b}</Tx>
        </g> : null;
      })}
      <g opacity={p(u, 0.4, 1)}>
        <Label x={CX} y={360} c={C.blue2}>EVERY DECISION IS A BLOCK</Label>
      </g>
    </Shot>
  );
};

/* ================= 52–63 · the consequences ================= */
export const Fork: React.FC<ShotProps> = ({u, d, t}) => {
  const k = p(u, 0.2, 1.4, inOut), k2 = p(u, 1.0, 3.4, inOut);
  const pulse = (u * 0.8) % 1;
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <path d={`M${CX},1680 L${CX},${lerp(1680, 1100, k)}`} stroke={C.silver2} strokeWidth={8} strokeLinecap="round" />
      <path d={`M${CX},1100 Q${CX - 200},950 ${CX - 300},${lerp(1100, 860, k2)}`} fill="none" stroke={C.dim} strokeWidth={8} strokeLinecap="round" opacity={k2 > 0 ? 1 - k2 * 0.4 : 0} />
      <path d={`M${CX},1100 Q${CX + 120},800 ${CX + 260},${lerp(1100, 360, k2)}`} fill="none" stroke={C.blue} strokeWidth={8} strokeLinecap="round" opacity={k2 > 0 ? 1 : 0} filter="url(#qSoft)" />
      <circle cx={CX} cy={1100} r={30} fill={C.bg} stroke={C.silver} strokeWidth={4} opacity={k} />
      {k2 > 0.4 && <circle cx={CX + 260 * pulse} cy={1100 - 740 * pulse * pulse} r={12} fill={C.white} />}
      <g opacity={p(u, 1.6, 2.2)}>
        <Tx x={CX - 300} y={820} s={24} w={600} c={C.mute} ls={5}>FADES</Tx>
        <Tx x={CX + 260} y={320} s={24} w={600} c={C.blue2} ls={5}>COMPOUNDS</Tx>
      </g>
      <g opacity={p(u, 0.3, 0.9)}><Tx x={CX} y={1800} s={46} f="serif">Every decision has a consequence.</Tx></g>
    </Shot>
  );
};

export const Spark: React.FC<ShotProps> = ({u, d}) => {
  const burst = p(u, 0.3, 1.0), fade = p(u, 1.0, 2.8);
  const pts = range(80).map((i) => { const x = 120 + i * 10.5; const ti = i / 79; const v = ti < 0.25 ? ti / 0.25 : Math.max(0, 1 - (ti - 0.25) / 0.5) ** 2; return `${x},${1460 - v * 360}`; });
  const shown = Math.floor(p(u, 0.2, d - 0.3, (x) => x) * pts.length);
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg2} />
      {range(36).map((i) => { const a = i / 36 * Math.PI * 2, r = 280 * burst; return <g key={i} opacity={(1 - fade) * burst}><line x1={CX + Math.cos(a) * r * 0.6} y1={640 + Math.sin(a) * r * 0.6} x2={CX + Math.cos(a) * r} y2={640 + Math.sin(a) * r + fade * 80} stroke={i % 3 ? C.silver : C.blue2} strokeWidth={4} strokeLinecap="round" /></g>; })}
      <circle cx={CX} cy={640} r={40 * (1 - fade)} fill={C.white} opacity={burst * (1 - fade)} />
      <line x1={120} y1={1462} x2={960} y2={1462} stroke={C.line2} strokeWidth={2} />
      <polyline points={pts.slice(0, Math.max(2, shown)).join(' ')} fill="none" stroke={C.silver2} strokeWidth={5} strokeLinejoin="round" />
      <g opacity={p(u, 0.5, 1.1)}>
        <Label x={CX} y={1010}>TEMPORARY SATISFACTION</Label>
        <Tx x={CX} y={1560} s={26} w={500} c={C.mute} ls={4}>VALUE AFTER THE PURCHASE</Tx>
      </g>
    </Shot>
  );
};

export const Compound: React.FC<ShotProps> = ({u, d, t}) => {
  const k = p(u, 0.2, d - 0.2, (x) => x);
  const yrs = 30 * k, mult = Math.pow(1.07, yrs);
  const pts = range(61).map((i) => { const y = (i / 60) * 30; return [120 + (i / 60) * 840, 1460 - ((Math.pow(1.07, y) - 1) / (Math.pow(1.07, 30) - 1)) * 820] as [number, number]; });
  const n = Math.max(2, Math.floor(k * 61));
  const tip = pts[n - 1];
  return (
    <Shot u={u} d={d}>
      <rect width={W} height={H} fill={C.bg} />
      <Sparkles t={t} n={20} seed={41} o={0.4} />
      <line x1={120} y1={1462} x2={960} y2={1462} stroke={C.line2} strokeWidth={2} />
      <line x1={120} y1={1462} x2={120} y2={600} stroke={C.line2} strokeWidth={2} />
      {[10, 20, 30].map((y) => <Tx key={y} x={120 + y / 30 * 840} y={1506} s={22} w={500} c={C.mute} ls={3}>{`YR ${y}`}</Tx>)}
      <polygon points={`120,1462 ${pts.slice(0, n).map((q) => q.join(',')).join(' ')} ${tip[0]},1462`} fill="url(#qBlueCone)" opacity={0.6} />
      <polyline points={pts.slice(0, n).map((q) => q.join(',')).join(' ')} fill="none" stroke={C.blue2} strokeWidth={6} strokeLinejoin="round" filter="url(#qSoft)" />
      {/* branching opportunities along the curve */}
      {range(8).map((i) => { const idx = 8 + i * 7; if (idx >= n) return null; const [x, y] = pts[idx]; const len = 40 + i * 12; return <g key={i}><line x1={x} y1={y} x2={x - len * 0.4} y2={y - len} stroke={C.blue} strokeWidth={2} /><line x1={x} y1={y} x2={x + len * 0.5} y2={y - len * 0.8} stroke={C.blue} strokeWidth={2} /><circle cx={x - len * 0.4} cy={y - len} r={6} fill={C.blue2} /><circle cx={x + len * 0.5} cy={y - len * 0.8} r={6} fill={C.blue2} /></g>; })}
      <circle cx={tip[0]} cy={tip[1]} r={14} fill={C.white} />
      <g opacity={p(u, 0.3, 0.9)}>
        <Label x={CX} y={380}>OPPORTUNITIES THAT GROW</Label>
        <Tx x={CX} y={500} s={96} f="serif" c={C.blue2}>×{mult.toFixed(1)}</Tx>
        <Tx x={CX} y={1600} s={24} w={500} c={C.mute} ls={3}>{`7% A YEAR · ${Math.floor(yrs)} YEARS`}</Tx>
      </g>
    </Shot>
  );
};

/* ================= 63–70 · final impact ================= */
export const Final: React.FC<ShotProps> = ({u, d, t}) => {
  const rise = p(u, 0.0, 2.4, inOut);
  const m1 = p(u, 1.4, 2.4), m2 = p(u, 2.3, 3.3);
  return (
    <Shot u={u} d={d} z0={1.08} z1={1.0}>
      <rect width={W} height={H} fill={C.bg2} />
      <Sparkles t={t} n={50} seed={51} o={0.7} />
      <Moon x={CX + 170} y={lerp(1160, 820, rise)} r={110} />
      <Mountain x={CX} base={1340} w={1240} h={lerp(260, 640, rise)} />
      <Mountain x={CX - 380} base={1340} w={700} h={lerp(160, 360, rise)} o={0.85} />
      <Mountain x={CX + 420} base={1340} w={760} h={lerp(140, 320, rise)} o={0.8} />
      <rect x={0} y={1330} width={W} height={600} fill={C.bg2} />
      <rect x={0} y={1180} width={W} height={160} fill={C.bg2} opacity={0.35} />
      <g opacity={m1} transform={`translate(0 ${(1 - m1) * 24})`}>
        <Tx x={CX} y={1500} s={110} f="serif">Build wealth.</Tx>
      </g>
      <g opacity={m2} transform={`translate(0 ${(1 - m2) * 24})`}>
        <Highlight x={CX - 430} y={1560} w={860} h={70} k={p(u, 3.2, 3.9)} />
        <Tx x={CX} y={1612} s={44} f="serif" c={C.blue2}>Not just the appearance of it.</Tx>
      </g>
    </Shot>
  );
};
