import React from 'react';
import {BODY, C, Card, Coin, HEAD, Pill, Ring, SW, Tx, You, cam, camT, clamp, hash, inOut, kf, lerp, out, p, range, snap, spring1} from './kit';

/* ───────────────────────── S1 · 0–9 s · the massive business that isn't needed ───────────────────────── */
const FLOORS = ['OFFICE LEASE', 'TEAM OF 12', 'AD BUDGET', 'INVENTORY', 'WAREHOUSE', 'INVESTORS', 'CUSTOM APP', 'PAYROLL', 'LAWYERS', 'SERVERS', 'BIG AUDIENCE', 'BRANDING', 'LOGISTICS', 'FUNDING ROUND'];
const GROUND = 1500;
const FH = 104;

export const S1: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[0, 540, 1260, 1.15], [1.2, 540, 1150, 1.05], [4.3, 540, 790, 0.74], [5.0, 560, 840, 0.76], [6.5, 610, 1290, 1.75], [9.2, 650, 1270, 1.9]]);
  const collapse0 = 4.85;
  return (
    <g transform={camT(c, 6, t)}>
      {/* ground */}
      <line x1={-1400} y1={GROUND} x2={2600} y2={GROUND} stroke={C.line} strokeWidth={3} />
      {range(40).map((i) => <line key={i} x1={-1400 + i * 100} y1={GROUND + 20} x2={-1360 + i * 100} y2={GROUND + 20} stroke={C.line} strokeWidth={2} opacity={0.6} />)}
      {/* tower */}
      {FLOORS.map((label, i) => {
        const a = i * 0.21 - 0.45;
        const sp = i < 2 ? 1 : spring1(t, a, 0.6);
        if (t < a && i >= 2) return null;
        const y0 = GROUND - (i + 1) * FH;
        const fall = clamp((t - (collapse0 + (FLOORS.length - 1 - i) * 0.055)) / 1.0);
        const dir = hash(i * 3.1) > 0.5 ? 1 : -1;
        const fx = dir * (180 + hash(i) * 420) * fall;
        const fy = fall * fall * 1100 - (1 - sp) * 160;
        const rot = dir * 38 * fall;
        const w = 460 - (i % 3) * 18;
        return (
          <g key={i} transform={`translate(${540 + fx} ${y0 + FH / 2 + fy}) rotate(${rot})`} opacity={(1 - fall) * clamp(sp * 1.4)}>
            <rect x={-w / 2} y={-FH / 2} width={w} height={FH - 6} rx={6} fill={i % 2 ? C.paper : C.mist} stroke={C.ink} strokeWidth={SW} />
            {range(6).map((k) => <rect key={k} x={-w / 2 + 22 + k * ((w - 44) / 6)} y={-FH / 2 + 16} width={(w - 44) / 6 - 14} height={28} rx={3} fill={(i + k) % 4 === 0 ? C.lav : 'none'} stroke={C.ink2} strokeWidth={2} />)}
            <Tx x={0} y={FH / 2 - 22} s={20} w={600} c={C.head} ls={3} f={BODY}>{label}</Tx>
          </g>
        );
      })}
      {/* crane */}
      {(() => {
        const a = 3.4;
        const k = p(t, a, a + 0.6);
        const fall = clamp((t - collapse0 + 0.05) / 0.9);
        if (k <= 0) return null;
        const top = GROUND - FLOORS.length * FH;
        return (
          <g transform={`translate(${640 + fall * 300} ${top + fall * fall * 900}) rotate(${fall * 50})`} opacity={k * (1 - fall)} fill="none" stroke={C.ink} strokeWidth={SW} strokeLinecap="round">
            <line x1={0} y1={0} x2={0} y2={-260 * k} />
            <line x1={-120} y1={-250 * k} x2={330} y2={-250 * k} />
            <line x1={0} y1={-300 * k} x2={330} y2={-250 * k} />
            <line x1={0} y1={-300 * k} x2={-120} y2={-250 * k} />
            <line x1={270} y1={-250 * k} x2={270} y2={-150 * k} strokeDasharray="6 8" />
            <rect x={250} y={-150 * k} width={40} height={30} fill={C.lav} />
          </g>
        );
      })()}
      {/* YOU, small against the tower */}
      <You x={420} y={GROUND - 58} t={t} s={1} o={p(t, 0.6, 1.4)} />
      {/* the simple thing */}
      {(() => {
        const a = 6.0;
        const sp = spring1(t, a, 0.7);
        if (t < a) return null;
        const coinK = p(t, 7.0, 7.9);
        return (
          <g>
            <g transform={`translate(700 ${GROUND - 78}) scale(${sp})`}>
              <Card x={-110} y={-76} w={220} h={152} r={20}>
                {/* bulb */}
                <g transform="translate(0 -6)" fill="none" stroke={C.vio2} strokeWidth={4} strokeLinecap="round">
                  <path d="M-22 6 a30 30 0 1 1 44 0 c-8 8 -9 14 -9 20 h-26 c0 -6 -1 -12 -9 -20 z" fill={C.paper} />
                  <line x1={-11} y1={36} x2={11} y2={36} />
                  <line x1={0} y1={-40} x2={0} y2={-52} opacity={coinK} />
                  <line x1={-30} y1={-30} x2={-38} y2={-38} opacity={coinK} />
                  <line x1={30} y1={-30} x2={38} y2={-38} opacity={coinK} />
                </g>
              </Card>
            </g>
            <Coin x={700} y={lerp(GROUND - 90, GROUND - 300, out(coinK))} r={42} o={coinK} spin={(1 - coinK) * 9} glow={coinK * (0.6 + 0.2 * Math.sin(t * 3))} />
            <Ring x={700} y={GROUND - 300} r={70} t={t} at={7.95} />
          </g>
        );
      })()}
    </g>
  );
};

/* ───────────────────────── S2 · 9–19 s · a street of problems ───────────────────────── */
type Ico = 'knot' | 'clock' | 'inbox' | 'cal' | 'chart' | 'help' | 'plant' | 'none';
const COLS = 12;
const ROWS = 4;
const WX = (c: number) => 60 + c * 250;
const WY = (r: number) => 640 + r * 205;
const WW = 176;
const WHh = 160;
const HERO: Record<string, Ico> = {'2,1': 'knot', '6,2': 'clock', '10,1': 'help'};
const icoAt = (c: number, r: number): Ico => {
  const key = `${c},${r}`;
  if (HERO[key]) return HERO[key];
  const list: Ico[] = ['inbox', 'cal', 'chart', 'none', 'plant', 'cal', 'none', 'inbox', 'chart'];
  return list[Math.floor(hash(c * 7 + r * 13) * list.length)];
};

export const Icon: React.FC<{k: Ico; t: number; s?: number}> = ({k, t, s = 1}) => {
  const st = {fill: 'none', stroke: C.ink, strokeWidth: 3.2 / s, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (k) {
    case 'knot':
      return <path {...st} stroke={C.vio2} d="M-50 10 C-30 -40 10 40 30 -10 S-10 -40 -20 0 S30 40 50 -20 M-40 30 C-10 50 20 -50 45 25" />;
    case 'clock': {
      const a = t * 6;
      return (
        <g {...st}>
          <circle r={42} fill={C.paper} />
          <line x1={0} y1={0} x2={Math.sin(a) * 30} y2={-Math.cos(a) * 30} stroke={C.vio2} />
          <line x1={0} y1={0} x2={Math.sin(a / 12) * 20} y2={-Math.cos(a / 12) * 20} />
          {range(12).map((i) => <line key={i} x1={Math.sin(i * 0.5236) * 36} y1={-Math.cos(i * 0.5236) * 36} x2={Math.sin(i * 0.5236) * 40} y2={-Math.cos(i * 0.5236) * 40} strokeWidth={2} />)}
        </g>
      );
    }
    case 'inbox':
      return (
        <g {...st}>
          <rect x={-46} y={-26} width={92} height={56} rx={6} fill={C.paper} />
          <path d="M-46 -26 L0 8 L46 -26" />
          <circle cx={42} cy={-30} r={16} fill={C.vio} stroke="none" />
          <Tx x={42} y={-24} s={16} w={700} c={C.paper} f={BODY}>99</Tx>
        </g>
      );
    case 'cal':
      return (
        <g {...st}>
          <rect x={-44} y={-36} width={88} height={78} rx={6} fill={C.paper} />
          <line x1={-44} y1={-14} x2={44} y2={-14} />
          {range(6).map((i) => <path key={i} d={`M${-34 + (i % 3) * 26} ${-2 + Math.floor(i / 3) * 22} l12 12 m0 -12 l-12 12`} strokeWidth={2.4} stroke={i % 2 ? C.vio2 : C.ink} />)}
        </g>
      );
    case 'chart':
      return <polyline {...st} points="-46,30 -22,-6 0,14 22,-28 46,-12" />;
    case 'help':
      return (
        <g {...st}>
          <path d="M-56 -36 h112 a10 10 0 0 1 10 10 v44 a10 10 0 0 1 -10 10 h-70 l-22 20 v-20 h-20 a10 10 0 0 1 -10 -10 v-44 a10 10 0 0 1 10 -10 z" fill={C.paper} />
          <Tx x={0} y={6} s={30} w={700} c={C.vio2}>? ? ?</Tx>
        </g>
      );
    case 'plant':
      return <path {...st} stroke={C.ink2} d="M0 40 V-10 M0 0 C-30 -10 -30 -40 -10 -40 C0 -30 0 -10 0 0 M0 -10 C20 -30 40 -20 30 0 C20 6 6 0 0 -10 M-22 40 h44" />;
    default:
      return null;
  }
};

const Facade: React.FC<{t: number; lit: (c: number, r: number) => number}> = ({t, lit}) => (
  <g>
    <rect x={0} y={560} width={WX(COLS) + 10} height={GROUND - 560} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
    <line x1={0} y1={600} x2={WX(COLS) + 10} y2={600} stroke={C.ink} strokeWidth={2} />
    {range(COLS).map((c) => range(ROWS).map((r) => {
      const k = icoAt(c, r);
      const L = lit(c, r);
      return (
        <g key={`${c}-${r}`} transform={`translate(${WX(c)} ${WY(r)})`}>
          <rect width={WW} height={WHh} rx={6} fill={k === 'none' ? C.mist2 : L > 0 ? C.lav2 : C.paper} stroke={C.ink} strokeWidth={3} />
          <line x1={WW / 2} y1={0} x2={WW / 2} y2={WHh} stroke={C.line} strokeWidth={2} opacity={k === 'none' ? 1 : 0.35} />
          <g transform={`translate(${WW / 2} ${WHh / 2})`} opacity={0.55 + 0.45 * L}><Icon k={k} t={t + c} /></g>
        </g>
      );
    }))}
  </g>
);

export const S2: React.FC<{t: number}> = ({t}) => {
  const u = t;
  // lens waypoints (world): knot → clock → help
  const stops: [number, number, number][] = [[9.0, -120, 900], [10.6, 700, 820], [11.6, WX(2) + WW / 2, WY(1) + WHh / 2], [13.5, WX(2) + WW / 2, WY(1) + WHh / 2], [14.2, WX(6) + WW / 2, WY(2) + WHh / 2], [15.3, WX(6) + WW / 2, WY(2) + WHh / 2], [16.1, WX(10) + WW / 2, WY(1) + WHh / 2], [19, WX(10) + WW / 2, WY(1) + WHh / 2]];
  const lx = kf(u, stops.map((s) => s[0]), stops.map((s) => s[1]));
  const ly = kf(u, stops.map((s) => s[0]), stops.map((s) => s[2]));
  const hx = WX(10) + WW / 2;
  const hy = WY(1) + WHh / 2;
  const c = cam(u, [[9.0, 300, 1060, 1.0], [11.6, lx * 0 + 640, 1040, 1.02], [13.6, 950, 1040, 1.05], [15.4, 1700, 1040, 1.05], [16.4, hx - 60, 1000, 1.12], [17.2, hx, hy + 40, 1.6], [19.0, hx, hy, 9.5]], inOut);
  const focus = (cc: number, r: number) => {
    const k = icoAt(cc, r);
    if (k === 'none') return 0;
    return HERO[`${cc},${r}`] ? 1 : 0.35 + 0.3 * hash(cc + r * 5);
  };
  const lensO = clamp(p(u, 9.6, 10.4) - p(u, 16.6, 17.1));
  const magnify = 1.9;
  return (
    <g transform={camT(c, 4, t)}>
      <line x1={-2000} y1={GROUND} x2={4800} y2={GROUND} stroke={C.line} strokeWidth={3} />
      <Facade t={t} lit={focus} />
      {/* lens with real magnification */}
      <g opacity={lensO}>
        <defs><clipPath id="fdLens"><circle cx={lx} cy={ly} r={104} /></clipPath></defs>
        <g clipPath="url(#fdLens)">
          <circle cx={lx} cy={ly} r={104} fill={C.paper} />
          <g transform={`translate(${lx} ${ly}) scale(${magnify}) translate(${-lx} ${-ly})`}><Facade t={t} lit={focus} /></g>
          <circle cx={lx} cy={ly} r={104} fill={C.lav} opacity={0.12} />
        </g>
        <circle cx={lx} cy={ly} r={108} fill="none" stroke={C.vio2} strokeWidth={8} />
        <line x1={lx + 78} y1={ly + 78} x2={lx + 160} y2={ly + 160} stroke={C.vio2} strokeWidth={18} strokeLinecap="round" />
      </g>
      <Ring x={WX(2) + WW / 2} y={WY(1) + WHh / 2} r={140} t={t} at={12.0} />
      <Ring x={WX(6) + WW / 2} y={WY(2) + WHh / 2} r={140} t={t} at={14.4} />
      <Ring x={hx} y={hy} r={140} t={t} at={16.3} />
      {/* the window opens into a bright screen as we push in */}
      <rect x={WX(10) + 3} y={WY(1) + 3} width={WW - 6} height={WHh - 6} rx={5} fill={C.paper} opacity={p(u, 17.6, 18.8)} />
    </g>
  );
};

/* ───────────────────────── S3 · 19–30 s · free AI tools create something useful ───────────────────────── */
export const Product: React.FC<{w: number; h: number; t: number; v?: number; o?: number}> = ({w, h, t, v = 0, o = 1}) => {
  // a digital resource: "Weekly Planner Kit" (v = improvement level 0..1)
  const lines = [0.82, 0.7, 0.9, 0.62, 0.75];
  return (
    <g opacity={o}>
      <rect x={-w / 2 + 6} y={-h / 2 + 16} width={w - 12} height={h} rx={18} fill={C.vio2} opacity={0.12} filter="url(#fdBlur)" />
      <path d={`M${-w / 2} ${-h / 2 + 18} a18 18 0 0 1 18 -18 h${w - 70} l52 52 v${h - 70} a18 18 0 0 1 -18 18 h${-(w - 36)} a18 18 0 0 1 -18 -18 z`} fill={C.paper} stroke={C.line} strokeWidth={2.5} />
      <path d={`M${w / 2 - 52} ${-h / 2} v34 a18 18 0 0 0 18 18 h34`} fill={C.lav} stroke={C.line} strokeWidth={2.5} />
      <rect x={-w / 2 + 26} y={-h / 2 + 28} width={64} height={30} rx={15} fill={C.lav} />
      <Tx x={-w / 2 + 58} y={-h / 2 + 49} s={17} w={700} c={C.vio2} f={BODY}>PDF</Tx>
      <Tx x={-w / 2 + 26} y={-h / 2 + 100} s={w * 0.085} w={500} c={C.head} a="start">Weekly Planner</Tx>
      {lines.map((L, i) => {
        const y = -h / 2 + 136 + i * (h - 170) / lines.length;
        const tickK = clamp(v * 5 - i);
        return (
          <g key={i}>
            <rect x={-w / 2 + 26} y={y - 14} width={24} height={24} rx={6} fill={tickK > 0.5 ? C.vio : 'none'} stroke={C.vio2} strokeWidth={2.5} />
            {tickK > 0.5 && <path d={`M${-w / 2 + 31} ${y - 2} l6 6 l10 -12`} fill="none" stroke={C.paper} strokeWidth={3} strokeLinecap="round" />}
            <rect x={-w / 2 + 64} y={y - 8} width={(w - 100) * lerp(L, 0.55, v)} height={12} rx={6} fill={C.grey} />
          </g>
        );
      })}
    </g>
  );
};

const PROMPT = 'Help me solve: “How do I plan my week?”';

export const S3: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[19.0, 540, 960, 1.0], [20.0, 540, 760, 1.18], [21.9, 540, 720, 1.24], [22.9, 540, 1150, 0.9], [27.6, 540, 1180, 0.93], [29.0, 560, 1120, 0.96], [30.0, 540, 960, 1.0]]);
  const panelK = p(t, 18.9, 19.6);
  const typed = Math.floor(PROMPT.length * clamp((t - 19.5) / 2.0));
  const sent = p(t, 21.75, 21.95);
  const think = clamp((t - 21.9) / 0.9);
  const cards = [
    {x: 310, y: 1010, at: 23.6, label: 'Simple design'},
    {x: 770, y: 1010, at: 25.0, label: 'Digital resource'},
    {x: 310, y: 1490, at: 26.4, label: 'Content'},
    {x: 770, y: 1490, at: 27.9, label: 'Service'},
  ];
  const lift = p(t, 29.15, 30.0, inOut);
  return (
    <g transform={camT(c, 3, t)}>
      {/* interface window */}
      <g opacity={panelK} transform={`translate(540 1080) scale(${lerp(1.06, 1, panelK)}) translate(-540 -1080)`}>
        <rect x={50} y={470} width={980} height={1300} rx={34} fill={C.paper} stroke={C.line} strokeWidth={2.5} />
        <rect x={50} y={470} width={980} height={70} rx={34} fill={C.mist} />
        <rect x={50} y={505} width={980} height={35} fill={C.mist} />
        {[0, 1, 2].map((i) => <circle key={i} cx={98 + i * 34} cy={506} r={9} fill={i === 0 ? C.peri : C.grey} />)}
        <Pill x={880} y={507} label="FREE AI TOOL" s={18} />
        {/* prompt bar */}
        <rect x={100} y={580} width={880} height={96} rx={48} fill={C.mist} stroke={sent > 0 ? C.vio : C.line} strokeWidth={2.5} />
        <text x={150} y={640} fontFamily={BODY} fontSize={30} fill={C.ink}>{PROMPT.slice(0, typed)}<tspan fill={C.vio}>{t < 21.9 && Math.floor(t * 2.5) % 2 === 0 ? '|' : ''}</tspan></text>
        <g transform={`translate(925 628) scale(${1 - 0.12 * Math.sin(Math.PI * sent)})`}>
          <circle r={34} fill={sent > 0 ? C.vio2 : C.vio} />
          <path d="M-10 8 L0 -10 L10 8 M0 -10 V14" fill="none" stroke={C.paper} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* thinking sparkle */}
        {think > 0 && think < 1 && (
          <g transform={`translate(540 760) rotate(${think * 180}) scale(${0.6 + 0.4 * Math.sin(think * Math.PI)})`}>
            <path d="M0 -40 C5 -8 8 -5 40 0 C8 5 5 8 0 40 C-5 8 -8 5 -40 0 C-8 -5 -5 -8 0 -40Z" fill={C.vio} />
          </g>
        )}
      </g>
      {/* four useful outputs */}
      {cards.map((cd, i) => {
        const gen = t - 22.7 - i * 0.12;
        if (gen < 0) return null;
        const sp = spring1(t, 22.7 + i * 0.12, 0.6);
        const ready = p(t, cd.at, cd.at + 0.45);
        const shimmer = (t * 1.6 + i * 0.3) % 1;
        const isRes = i === 1;
        const fade = isRes ? 1 : 1 - lift;
        const mx = isRes ? lerp(cd.x, 540, lift) : cd.x + (cd.x < 540 ? -1 : 1) * lift * 120;
        const my = isRes ? lerp(cd.y, 1150, lift) : cd.y + lift * 80;
        return (
          <g key={i} transform={`translate(${mx} ${my}) scale(${sp * (isRes ? lerp(1, 0.78, lift) : 1)})`} opacity={fade}>
            {!(isRes && lift > 0) && (
              <Card x={-205} y={-215} w={410} h={430} r={26} fill={ready > 0 ? 'url(#fdCard)' : C.mist}>
                {ready < 1 && <rect x={-205} y={-215} width={410} height={430} rx={26} fill={`url(#fdShim${i})`} opacity={1 - ready} />}
              </Card>
            )}
            <defs>
              <linearGradient id={`fdShim${i}`} x1={shimmer * 2 - 1} y1={0} x2={shimmer * 2} y2={0.4}>
                <stop offset={0} stopColor={C.paper} stopOpacity={0} /><stop offset={0.5} stopColor={C.paper} stopOpacity={0.9} /><stop offset={1} stopColor={C.paper} stopOpacity={0} />
              </linearGradient>
            </defs>
            <g opacity={ready}>
              {i === 0 && (
                <g>
                  <rect x={-160} y={-170} width={320} height={300} rx={14} fill={C.paper} stroke={C.line} strokeWidth={2} />
                  <rect x={-136} y={-148} width={170} height={20} rx={10} fill={C.vio2} />
                  {range(7).map((d) => <g key={d}>
                    <rect x={-136 + d * 40} y={-110} width={32} height={18} rx={4} fill={C.lav} />
                    {range(3).map((r) => <rect key={r} x={-136 + d * 40} y={-82 + r * 52} width={32} height={40} rx={6} fill={(d + r) % 3 === 0 ? C.peri : (d + r) % 3 === 1 ? C.sky2 : C.mist2} />)}
                  </g>)}
                </g>
              )}
              {i === 1 && <g transform={`scale(${lerp(1, 1, lift)})`}><Product w={320} h={360} t={t} /></g>}
              {i === 2 && (
                <g>
                  <rect x={-95} y={-180} width={190} height={330} rx={22} fill={C.navy} />
                  <rect x={-85} y={-170} width={170} height={310} rx={16} fill="url(#fdSky)" />
                  <circle cx={0} cy={-30} r={38} fill={C.paper} opacity={0.92} />
                  <path d="M-12 -50 L20 -30 L-12 -10 Z" fill={C.vio2} />
                  <rect x={-65} y={60} width={130} height={10} rx={5} fill={C.paper} opacity={0.7} />
                  <rect x={-65} y={80} width={90} height={10} rx={5} fill={C.paper} opacity={0.45} />
                  <rect x={-65} y={115} width={130} height={6} rx={3} fill={C.paper} opacity={0.25} />
                  <rect x={-65} y={115} width={130 * ((t * 0.3) % 1)} height={6} rx={3} fill={C.peri} />
                </g>
              )}
              {i === 3 && (
                <g>
                  <rect x={-160} y={-170} width={320} height={300} rx={14} fill={C.paper} stroke={C.line} strokeWidth={2} />
                  <Tx x={-136} y={-126} s={24} w={600} c={C.head} a="start">30-min call</Tx>
                  <Tx x={-136} y={-96} s={18} w={400} c={C.mute} a="start" f={BODY}>Plan your week, together</Tx>
                  {range(6).map((k) => {
                    const sel = k === 3 && t > cd.at + 0.8;
                    return <g key={k}>
                      <rect x={-136 + (k % 3) * 94} y={-66 + Math.floor(k / 3) * 70} width={82} height={52} rx={12} fill={sel ? C.vio : C.mist} stroke={sel ? C.vio2 : C.line} strokeWidth={2} />
                      <Tx x={-95 + (k % 3) * 94} y={-32 + Math.floor(k / 3) * 70} s={18} w={600} c={sel ? C.paper : C.ink2} f={BODY}>{['9:00', '10:30', '12:00', '14:00', '16:30', '18:00'][k]}</Tx>
                    </g>;
                  })}
                </g>
              )}
              {!(isRes && lift > 0.1) && <Tx x={0} y={186} s={28} w={500} c={C.head}>{cd.label}</Tx>}
            </g>
            <Ring x={0} y={-20} r={230} t={t} at={cd.at + 0.1} c={C.peri} />
          </g>
        );
      })}
    </g>
  );
};
