import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs as QDefs, clamp, hash, inOut, lerp, out, range} from '../quiet/kit';
import {H, SCENES, W} from './Scenes';
import TL from './timeline.json';

/**
 * Documentary composition v2 — high-energy edit.
 * Global layers behind every shot: drifting aurora light, a parallax starfield (brand signature) weighted to the
 * edges so it frames the content, hero four-point sparkles that twinkle and flare, rising dust.
 * Shots (timeline.json from tools/richer_timeline.py): {s, d, g, scene, P, cam:[fx,fy,z0,z1,dx,dy,r0,r1], tr, td}.
 * Camera moves are front-loaded (fast move that settles) so every shot lands with energy; transitions are
 * whip pans with motion blur, zoom-throughs, flashes with anamorphic streaks, RGB glitches, iris reveals and punch cuts.
 */
type Shot = {s: number; d: number; g: number; scene: string; P: Record<string, any>; cam: number[]; tr: string; td: number; beats?: number[]};
const SHOTS = (TL as any).shots as Shot[];
export const DOC_SECONDS: number = (TL as any).duration;
const ACCENTS: number[] = (TL as any).accents ?? [];
const CX = W / 2, CY = H / 2;
const SCALE: Record<string, number> = {SalaryVsBalance: 1.08, Upgrades: 1.12, Creep: 1.06, Neighbours: 1.08, NowVsLater: 1.06, ConsumeOwn: 1.06, AssetLiability: 1.1, TwoEarners: 1.06, System: 1.1, Jars: 1.06, Automate: 1.08, Starts: 1.08, Adaptation: 1.08, RaiseSplit: 1.12, MonthEnd: 1.06, Risk: 1.08, Display: 1.06, Cite: 1.12, Tank: 1.06, TwoTanks: 1.06, Resilience: 1.06, Inflation: 1.06, Flow: 1.04};

const Defs: React.FC = () => (
  <>
    <QDefs />
    <defs>
      <radialGradient id="rAur1"><stop offset={0} stopColor={C.blue} stopOpacity={0.34} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
      <radialGradient id="rAur2"><stop offset={0} stopColor="#6A4BFF" stopOpacity={0.16} /><stop offset={1} stopColor="#6A4BFF" stopOpacity={0} /></radialGradient>
      <radialGradient id="rAur3"><stop offset={0} stopColor={C.blue2} stopOpacity={0.18} /><stop offset={1} stopColor={C.blue2} stopOpacity={0} /></radialGradient>
      <radialGradient id="rSpark"><stop offset={0} stopColor="#fff" stopOpacity={1} /><stop offset={0.25} stopColor={C.blue2} stopOpacity={0.6} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
      <linearGradient id="rHorizon" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue} stopOpacity={0.5} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></linearGradient>
      <linearGradient id="rSweep" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#fff" stopOpacity={0} /><stop offset={0.5} stopColor="#CFE0FF" stopOpacity={0.22} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
      <linearGradient id="rSheen" x1={0} y1={0} x2={1} y2={1}><stop offset={0.3} stopColor="#fff" stopOpacity={0} /><stop offset={0.5} stopColor="#fff" stopOpacity={0.12} /><stop offset={0.7} stopColor="#fff" stopOpacity={0} /></linearGradient>
      <linearGradient id="rStreak" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.blue2} stopOpacity={0} /><stop offset={0.5} stopColor="#fff" stopOpacity={1} /><stop offset={1} stopColor={C.blue2} stopOpacity={0} /></linearGradient>
      <pattern id="rGrid" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M60,0 H0 V60" fill="none" stroke={C.blue} strokeOpacity={0.5} strokeWidth={1.2} /></pattern>
      <radialGradient id="rBg" cx="50%" cy="42%" r="75%"><stop offset={0} stopColor="#16203A" stopOpacity={0.9} /><stop offset={0.6} stopColor={C.bg} stopOpacity={0} /></radialGradient>
      <linearGradient id="rLeft" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.bg2} stopOpacity={0.95} /><stop offset={0.55} stopColor={C.bg2} stopOpacity={0.35} /><stop offset={1} stopColor={C.bg2} stopOpacity={0} /></linearGradient>
      <linearGradient id="rTop" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg2} stopOpacity={0.85} /><stop offset={0.5} stopColor={C.bg2} stopOpacity={0} /></linearGradient>
    </defs>
  </>
);

/* ---------------------------------------------------------------- global atmosphere */
const Aurora: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill={C.bg} />
    <ellipse cx={CX + Math.sin(t * 0.13) * 600} cy={CY + Math.cos(t * 0.11) * 260} rx={1100} ry={700} fill="url(#rAur1)" />
    <ellipse cx={CX + Math.cos(t * 0.09 + 2) * 700} cy={CY + Math.sin(t * 0.07) * 300} rx={900} ry={600} fill="url(#rAur2)" />
    <ellipse cx={CX + Math.sin(t * 0.17 + 4) * 500} cy={200 + Math.cos(t * 0.12) * 120} rx={800} ry={420} fill="url(#rAur3)" />
  </g>
);

// star positions weighted toward the edges: they frame the content instead of covering it
const STARS = (() => {
  const out: {x: number; y: number; r: number; layer: number; ph: number; sp: number}[] = [];
  let i = 0;
  while (out.length < 150) {
    i++;
    const x = hash(i * 3.17) * (W + 400) - 200, y = hash(i * 7.31) * (H + 300) - 150;
    const dx = (x - CX) / CX, dy = (y - CY) / CY, edge = Math.sqrt(dx * dx * 0.8 + dy * dy * 1.2);
    if (edge < 0.55 && hash(i * 1.9) > 0.18) continue;
    out.push({x, y, r: 0.9 + hash(i * 5.3) * 2.3, layer: i % 3, ph: hash(i) * 6.28, sp: 0.6 + hash(i * 2.2) * 1.6});
  }
  return out;
})();
const HERO = [[170, 150, 1.2], [1720, 210, 1.0], [1820, 860, 1.3], [120, 900, 0.9], [1500, 70, 0.7], [420, 1010, 0.8], [960, 60, 0.6]];

const Starfield: React.FC<{t: number; px: number; py: number; flare: number}> = ({t, px, py, flare}) => (
  <g>
    {STARS.map((s, i) => {
      const f = [0.15, 0.4, 0.8][s.layer];
      const x = ((s.x - px * f + t * (4 + s.layer * 6)) % (W + 400) + (W + 400)) % (W + 400) - 200, y = s.y - py * f;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * s.sp + s.ph));
      const r = s.r * (0.7 + s.layer * 0.35);
      return s.layer === 2 && i % 5 === 0
        ? <path key={i} d={`M${x},${y - r * 4} L${x + r * .7},${y} L${x},${y + r * 4} L${x - r * .7},${y} Z M${x - r * 4},${y} L${x},${y + r * .7} L${x + r * 4},${y} L${x},${y - r * .7} Z`} fill={C.blue2} opacity={tw} />
        : <circle key={i} cx={x} cy={y} r={r * 0.6} fill={s.layer ? C.white : C.blue2} opacity={tw * (0.45 + s.layer * 0.2)} />;
    })}
    {HERO.map(([x0, y0, sc], i) => {
      const x = x0 - px * 0.6, y = y0 - py * 0.6;
      const tw = 0.55 + 0.45 * Math.sin(t * (0.8 + i * 0.23) + i * 1.7);
      const s = sc * (0.8 + 0.35 * tw + flare * 0.9);
      return (
        <g key={`h${i}`} transform={`translate(${x} ${y}) rotate(${t * 6 + i * 20}) scale(${s})`}>
          <circle r={34} fill="url(#rSpark)" opacity={0.55 * tw + flare * 0.4} />
          <path d="M0,-46 L4.5,-4.5 L46,0 L4.5,4.5 L0,46 L-4.5,4.5 L-46,0 L-4.5,-4.5 Z" fill="#fff" opacity={0.85 * tw + flare * 0.15} />
          <path d="M0,-18 L2,-2 L18,0 L2,2 L0,18 L-2,2 L-18,0 L-2,-2 Z" fill={C.blue2} transform="rotate(45)" opacity={0.7 * tw} />
        </g>
      );
    })}
  </g>
);

const Dust: React.FC<{t: number}> = ({t}) => (
  <g>{range(24).map((i) => {
    const ph = (t * (0.03 + hash(i) * 0.04) + hash(i * 9)) % 1;
    return <circle key={i} cx={hash(i * 4.4) * W + Math.sin(t * 0.5 + i) * 30} cy={H + 20 - ph * (H + 40)} r={1 + hash(i * 2) * 2} fill={C.blue2} opacity={Math.sin(ph * Math.PI) * 0.45} />;
  })}</g>
);

/* ---------------------------------------------------------------- camera + transitions */
const expoOut = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -9 * x));
function camOf(sh: Shot, t: number) {
  const [fx, fy, z0, z1, dx, dy, r0 = 0, r1 = 0] = sh.cam;
  const x = clamp((t - sh.s) / sh.d);
  // fast, front-loaded move that keeps drifting
  const k = 0.75 * expoOut(x * 1.6) + 0.25 * x;
  return {z: lerp(z0, z1, k), ox: lerp(dx, -dx * 0.25, k), oy: lerp(dy, -dy * 0.25, k), r: lerp(r0, r1, k), fx, fy};
}

const ShotView: React.FC<{sh: Shot; t: number; i: number; extra?: string; blur?: [number, number]; o?: number; rgb?: number}> = ({sh, t, i, extra = '', blur, o = 1, rgb = 0}) => {
  const Scene = SCENES[sh.scene];
  if (!Scene) return null;
  const c = camOf(sh, t);
  // punch bump on beat accents inside the shot
  let bump = 0;
  for (const b of sh.beats ?? []) { const q = t - b; if (q >= 0 && q < 0.35) bump = Math.max(bump, (1 - q / 0.35) ** 2); }
  const z = c.z * (1 + bump * 0.035) * (SCALE[sh.scene] ?? 1);
  const tr = `${extra} translate(${CX + c.ox} ${CY + c.oy}) rotate(${c.r}) scale(${z}) translate(${-c.fx} ${-c.fy})`;
  const fid = `f${i}`;
  const useBlur = blur && (blur[0] > 0.5 || blur[1] > 0.5);
  const u = t - sh.g, gd = (sh.P.__gd as number) ?? sh.d;
  return (
    <g opacity={o}>
      {useBlur && <defs><filter id={fid} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blur![0]} ${blur![1]}`} /></filter></defs>}
      {rgb > 0 && <defs><filter id={`g${i}`} x="-5%" y="-5%" width="110%" height="110%">
        <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feOffset in="r" dx={rgb * 24} dy={0} result="ro" />
        <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
        <feOffset in="gb" dx={-rgb * 18} dy={0} result="gbo" />
        <feBlend in="ro" in2="gbo" mode="screen" />
      </filter></defs>}
      <g filter={useBlur ? `url(#${fid})` : rgb > 0 ? `url(#g${i})` : undefined}>
        <g transform={tr}><Scene u={u} d={gd} t={t} P={sh.P} /></g>
      </g>
    </g>
  );
};

export const Doc: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let lo = 0, hi = SHOTS.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].s <= t) lo = m; else hi = m - 1; }
  const cur = SHOTS[lo], prev = lo > 0 ? SHOTS[lo - 1] : null;
  const td = cur.td ?? 0, x = td > 0 ? clamp((t - cur.s) / td) : 1, inT = x < 1 && prev;
  const c = camOf(cur, t);

  // flare on title shots and accents
  let flare = 0;
  for (const a of ACCENTS) { const q = t - a; if (q >= -0.05 && q < 1.2) flare = Math.max(flare, Math.exp(-q * 3) * (q < 0 ? 0 : 1)); }

  let layers: React.ReactNode;
  let overlay: React.ReactNode = null;
  const e = inOut(x);
  if (!inT) {
    // punch-in at a hard cut: brief scale snap
    const q = t - cur.s, snapZ = cur.tr === 'punch' && q < 0.22 ? 1 + 0.06 * (1 - q / 0.22) ** 2 : 1;
    layers = <ShotView sh={cur} t={t} i={lo} extra={snapZ !== 1 ? `translate(${CX} ${CY}) scale(${snapZ}) translate(${-CX} ${-CY})` : ''} />;
  } else {
    const p = prev!;
    switch (cur.tr) {
      case 'whipL': case 'whipR': {
        const dir = cur.tr === 'whipL' ? -1 : 1, b = 46 * Math.sin(Math.PI * x);
        layers = <>
          <ShotView sh={p} t={t} i={lo - 1} extra={`translate(${dir * W * e} 0)`} blur={[b, 0]} />
          <ShotView sh={cur} t={t} i={lo} extra={`translate(${-dir * W * (1 - e)} 0)`} blur={[b, 0]} />
        </>;
        break;
      }
      case 'whipU': {
        const b = 40 * Math.sin(Math.PI * x);
        layers = <>
          <ShotView sh={p} t={t} i={lo - 1} extra={`translate(0 ${-H * e})`} blur={[0, b]} />
          <ShotView sh={cur} t={t} i={lo} extra={`translate(0 ${H * (1 - e)})`} blur={[0, b]} />
        </>;
        break;
      }
      case 'zoom': {
        const b = 16 * Math.sin(Math.PI * x);
        layers = <>
          <ShotView sh={p} t={t} i={lo - 1} extra={`translate(${CX} ${CY}) scale(${1 + 2.2 * e * e}) translate(${-CX} ${-CY})`} blur={[b, b]} o={1 - e} />
          <ShotView sh={cur} t={t} i={lo} extra={`translate(${CX} ${CY}) scale(${0.55 + 0.45 * out(x)}) translate(${-CX} ${-CY})`} blur={[b * 0.6, b * 0.6]} o={clamp(x * 2)} />
        </>;
        break;
      }
      case 'glitch': {
        const g = Math.sin(Math.PI * x), sl = Math.floor(t * 60) % 2 ? 1 : -1;
        layers = x < 0.5
          ? <ShotView sh={p} t={t} i={lo - 1} rgb={g} extra={`translate(${sl * g * 30} 0)`} />
          : <ShotView sh={cur} t={t} i={lo} rgb={g} extra={`translate(${-sl * g * 30} 0)`} />;
        overlay = <g opacity={g * 0.6}>{range(6).map((k) => <rect key={k} x={0} y={hash(k + Math.floor(t * 30)) * H} width={W} height={4 + hash(k * 3 + Math.floor(t * 30)) * 30} fill={k % 2 ? C.blue : C.blue2} opacity={0.35} />)}</g>;
        break;
      }
      case 'iris': {
        const r = 1250 * out(x);
        layers = <>
          <ShotView sh={p} t={t} i={lo - 1} extra={`translate(${CX} ${CY}) scale(${1 + 0.15 * e}) translate(${-CX} ${-CY})`} />
          <clipPath id={`ir${lo}`}><circle cx={CX} cy={CY} r={r} /></clipPath>
          <g clipPath={`url(#ir${lo})`}><rect width={W} height={H} fill={C.bg} /><ShotView sh={cur} t={t} i={lo} /></g>
          <circle cx={CX} cy={CY} r={r} fill="none" stroke={C.blue2} strokeWidth={8 * (1 - x)} opacity={1 - x} />
        </>;
        break;
      }
      case 'flash': default: {
        layers = x < 0.45 ? <ShotView sh={p} t={t} i={lo - 1} extra={`translate(${CX} ${CY}) scale(${1 + 0.08 * x}) translate(${-CX} ${-CY})`} /> : <ShotView sh={cur} t={t} i={lo} />;
        const g = Math.sin(Math.PI * x);
        overlay = <g>
          <rect width={W} height={H} fill="#9EC0FF" opacity={g * 0.45} />
          <rect x={-200} y={CY - 6 - g * 10} width={W + 400} height={12 + g * 20} fill="url(#rStreak)" opacity={g} />
          <ellipse cx={CX} cy={CY} rx={900 * g} ry={60 * g} fill="url(#rSpark)" opacity={g} />
        </g>;
      }
    }
  }
  const fade = clamp(t / 0.6) * clamp((DOC_SECONDS - t) / 1.5);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{position: 'absolute'}}>
        <Defs />
        <Aurora t={t} />
        <Starfield t={t} px={c.ox * 0.6 + (c.z - 1) * 0} py={c.oy * 0.6} flare={flare} />
        <Dust t={t} />
        {layers}
        {overlay}
        <rect width={W} height={H} fill="url(#qVig)" opacity={0.7} />
        <rect width={W} height={H} fill="#000" opacity={1 - fade} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
