import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs as QDefs, clamp, hash, inOut, lerp, p, range} from '../quiet/kit';
import {BigNumber, H, Quote, Title, W} from '../richer/Scenes';
import {Chapter} from '../richer/Meta';
import {HABIT_SCENES} from './Scenes';
const SCENES: Record<string, any> = {...HABIT_SCENES, Chapter, Quote, Title, BigNumber};
import TL from './timeline.json';

/**
 * Documentary composition v3 — in the "monochrome glow" style of Wealth Is Quieter v2 (the client's favourite):
 * ONE continuous camera gliding through a dark world. Every beat is a stage laid out along the world's X axis under its
 * own soft spotlight; the camera flies from stage to stage (no cuts, no pinch/zoom pulses) and keeps re-framing in
 * smooth glides on the voice's phrases. Line-art glows, the twinkling parallax starfield (brand signature, with sparkles
 * and the odd shooting star) drifts against the camera, near-black nebula background.
 * Shots (timeline.json): {s, d, g, scene, P, cam:[fx,fy,z0,z1,dx,dy,r0,r1], tr}. A shot whose g == s starts a new stage.
 */
type Shot = {s: number; d: number; g: number; scene: string; P: Record<string, any>; cam: number[]; tr: string};
const SHOTS = (TL as any).shots as Shot[];
export const HB_SECONDS: number = (TL as any).duration;
const CX = W / 2, CY = H / 2;
const BG = '#090B10';
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const BRAND: number = (TL as any).brand;
const SPACING = 2600;

/* ---------------------------------------------------------------- stages + camera path */
const STAGE: number[] = [];
{
  let k = -1;
  SHOTS.forEach((s, i) => { if (i === 0 || s.g !== SHOTS[i - 1].g) k++; STAGE.push(k); });
}
const STAGE_SCALE: Record<string, number> = {Volunteers: 1.04, Megastudy: 1.04, SalaryVsBalance: 1.08, Upgrades: 1.12, Creep: 1.06, Neighbours: 1.08, NowVsLater: 1.06, ConsumeOwn: 1.06, AssetLiability: 1.1, TwoEarners: 1.06, System: 1.1, Jars: 1.06, Automate: 1.08, Starts: 1.08, Adaptation: 1.08, RaiseSplit: 1.12, MonthEnd: 1.06, Risk: 1.08, Display: 1.06, Cite: 1.12, Tank: 1.06, TwoTanks: 1.06, Resilience: 1.06, Inflation: 1.06};
type Pose = {x: number; y: number; z: number; r: number};
// gentle framings only (no aggressive zooms): drift across the stage
function framings(sh: Shot, i: number): [Pose, Pose] {
  const base = STAGE[i] * SPACING + CX;
  const [, , , , dx, dy, r0] = sh.cam;
  const h = hash(i * 1.37), z = 1.0 + h * 0.08;
  const ax = (dx / 260) * 70, ay = (dy / 180) * 40;
  return [
    {x: base + ax, y: CY + ay, z, r: (r0 ?? 0) * 0.25},
    {x: base - ax * 0.6, y: CY - ay * 0.6, z: z + 0.035, r: 0},
  ];
}
const POSES = SHOTS.map((s, i) => framings(s, i));
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep: no velocity jumps

function camAt(t: number, i: number): Pose {
  const sh = SHOTS[i], [A, B] = POSES[i];
  const prevEnd = i > 0 ? POSES[i - 1][1] : A;
  const newStage = i > 0 && STAGE[i] !== STAGE[i - 1];
  const T = Math.min(sh.d * 0.55, newStage ? 1.05 : 0.9);
  const q = t - sh.s;
  if (i > 0 && q < T) {
    const k = smooth(clamp(q / T));
    // flying between stages: pull back a touch mid-flight and arc slightly, like a camera on a crane
    const dip = newStage ? Math.sin(Math.PI * k) * 0.14 : 0;
    return {x: lerp(prevEnd.x, A.x, k), y: lerp(prevEnd.y, A.y, k) - (newStage ? Math.sin(Math.PI * k) * 40 : 0), z: lerp(prevEnd.z, A.z, k) - dip, r: lerp(prevEnd.r, A.r, k)};
  }
  const k = inOut(clamp((q - T) / Math.max(0.01, sh.d - T)));
  return {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k), r: lerp(A.r, B.r, k)};
}

/* ---------------------------------------------------------------- atmosphere (Quiet2 starfield) */
const STARS = range(300).map((i) => ({x: hash(i * 1.7), y: hash(i * 3.3), z: 0.15 + hash(i * 5.9) * 0.85, r: 0.7 + hash(i * 7.1) * 1.9, ph: hash(i * 9.3) * 6.28, sp: hash(i * 2.2) > 0.92, blue: hash(i * 4.4) > 0.86}));
const Starfield: React.FC<{t: number; cx: number; cy: number}> = ({t, cx, cy}) => (
  <g>
    {STARS.map((s, i) => {
      const x = (((s.x * W * 3 - cx * s.z * 0.35) % (W * 1.2)) + W * 1.2) % (W * 1.2) - W * 0.1;
      const y = (((s.y * H * 1.6 - cy * s.z * 0.25) % (H * 1.1)) + H * 1.1) % (H * 1.1) - H * 0.05;
      // keep the centre of frame calmer so stars frame the content
      const dxn = (x - CX) / CX, dyn = (y - CY) / CY, edge = clamp(Math.sqrt(dxn * dxn + dyn * dyn) * 1.25);
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.z * 1.6) + s.ph));
      const col = s.blue ? C.blue2 : C.silver, r = s.r * (0.65 + s.z);
      const vis = 0.35 + 0.65 * edge;
      if (s.sp) { const q = r * 5 * (0.7 + 0.3 * tw); return <path key={i} d={`M${x},${y - q} L${x + q * .18},${y} L${x},${y + q} L${x - q * .18},${y} Z M${x - q},${y} L${x},${y + q * .18} L${x + q},${y} L${x},${y - q * .18} Z`} fill={col} opacity={tw * 0.95 * vis} />; }
      return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={tw * (0.3 + s.z * 0.6) * vis} />;
    })}
    {range(14).map((k) => { const T0 = 11 + k * 38.5, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 200 + (k * 397) % 1300, y0 = 120 + (k * 131) % 300; const x = x0 + a * 640, y = y0 + a * 260; return <line key={k} x1={x - 150} y1={y - 61} x2={x} y2={y} stroke={C.silver} strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
  </g>
);

const Defs: React.FC = () => (
  <>
    <QDefs />
    <defs>
      <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      <radialGradient id="g2Neb" cx="50%" cy="38%" r="70%"><stop offset={0} stopColor="#171D29" stopOpacity={0.95} /><stop offset={1} stopColor={BG} stopOpacity={0} /></radialGradient>
      <linearGradient id="g2Cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.11} /><stop offset={1} stopColor="#fff" stopOpacity={0.015} /></linearGradient>
      <linearGradient id="g2ConeB" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue} stopOpacity={0.17} /><stop offset={1} stopColor={C.blue} stopOpacity={0.02} /></linearGradient>
      <radialGradient id="mHalo"><stop offset={0} stopColor="#fff" stopOpacity={0.38} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
      <radialGradient id="mOrbW" cx="38%" cy="35%"><stop offset={0} stopColor="#fff" /><stop offset={1} stopColor="#C4CEDD" /></radialGradient>
      <radialGradient id="mOrbB" cx="38%" cy="35%"><stop offset={0} stopColor="#E6EFFF" /><stop offset={0.5} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue} /></radialGradient>
      <linearGradient id="mCone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.2} /><stop offset={1} stopColor="#fff" stopOpacity={0.02} /></linearGradient>
      <radialGradient id="rSpark"><stop offset={0} stopColor="#fff" stopOpacity={1} /><stop offset={0.25} stopColor={C.blue2} stopOpacity={0.6} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
      <linearGradient id="rHorizon" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue} stopOpacity={0.5} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></linearGradient>
      <linearGradient id="rSweep" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#fff" stopOpacity={0} /><stop offset={0.5} stopColor="#CFE0FF" stopOpacity={0.18} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
      <linearGradient id="rSheen" x1={0} y1={0} x2={1} y2={1}><stop offset={0.3} stopColor="#fff" stopOpacity={0} /><stop offset={0.5} stopColor="#fff" stopOpacity={0.12} /><stop offset={0.7} stopColor="#fff" stopOpacity={0} /></linearGradient>
      <pattern id="rGrid" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M60,0 H0 V60" fill="none" stroke={C.blue} strokeOpacity={0.5} strokeWidth={1.2} /></pattern>
      <radialGradient id="rBg" cx="50%" cy="42%" r="75%"><stop offset={0} stopColor="#16203A" stopOpacity={0} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
      <linearGradient id="rLeft" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={BG} stopOpacity={0.9} /><stop offset={0.55} stopColor={BG} stopOpacity={0.3} /><stop offset={1} stopColor={BG} stopOpacity={0} /></linearGradient>
      <linearGradient id="rTop" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={BG} stopOpacity={0.85} /><stop offset={0.5} stopColor={BG} stopOpacity={0} /></linearGradient>
      <radialGradient id="g2Vig" cx="50%" cy="46%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.72} /></radialGradient>
    </defs>
  </>
);

/** one stage: soft spotlight from above, faint floor line, the beat's scene. The glow pass (blur 12.6 px at 4K, screen 0.6) is applied in post by tools/render_repeat.sh: the in-browser SVG blur made 4K frames ~8x slower. */
const Stage: React.FC<{i: number; t: number; o: number}> = ({i, t, o}) => {
  const sh = SHOTS[i];
  const Scene = SCENES[sh.scene];
  if (!Scene) return null;
  const x0 = STAGE[i] * SPACING;
  const u = t - sh.g, gd = (sh.P.__gd as number) ?? sh.d;
  const sc = STAGE_SCALE[sh.scene] ?? 1;
  const blue = STAGE[i] % 3 === 1;
  return (
    <g transform={`translate(${x0} 0)`} opacity={o}>
      <polygon points={`${CX - 120},-300 ${CX + 120},-300 ${CX + 760},${H + 60} ${CX - 760},${H + 60}`} fill={blue ? "url(#g2ConeB)" : "url(#g2Cone)"} opacity={0.55} />
      <line x1={-200} y1={1010} x2={W + 200} y2={1010} stroke="#fff" strokeOpacity={0.14} strokeWidth={2} strokeDasharray="12 12" />
      <g transform={`translate(${CX} ${CY}) scale(${sc}) translate(${-CX} ${-CY})`}>
        <Scene u={u} d={gd} t={t} P={sh.P} />
      </g>
    </g>
  );
};

export const HabitsDoc: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  let lo = 0, hi = SHOTS.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].s <= t) lo = m; else hi = m - 1; }
  const cam = camAt(t, lo);
  // stages to draw: the current one plus its neighbours while the camera is flying between them
  const curStage = STAGE[lo];
  const firstOf = (k: number) => SHOTS.findIndex((_, j) => STAGE[j] === k);
  const lastOf = (k: number) => { let r = -1; SHOTS.forEach((_, j) => { if (STAGE[j] === k) r = j; }); return r; };
  const draw: {i: number; o: number}[] = [];
  for (const k of [curStage - 1, curStage, curStage + 1]) {
    if (k < 0) continue;
    const a = firstOf(k), b = lastOf(k);
    if (a < 0) continue;
    const sx = k * SPACING + CX;
    if (Math.abs(sx - cam.x) > SPACING * 0.95) continue;
    // a stage keeps its scene clock; the shot index only provides props (same for the whole beat)
    const idx = Math.min(Math.max(lo, a), b);
    draw.push({i: idx, o: clamp(1.25 - Math.abs(sx - cam.x) / (SPACING * 0.8))});
  }
  const fade = clamp(t / 0.8) * clamp((HB_SECONDS - t) / 1.2);
  const brand = p(t, BRAND, BRAND + 1.0);
  const tr = `translate(${CX} ${CY}) rotate(${cam.r}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`;
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{position: 'absolute'}}>
        <Defs />
        <rect width={W} height={H} fill={BG} />
        <rect width={W} height={H} fill="url(#g2Neb)" />
        <Starfield t={t} cx={cam.x} cy={cam.y} />
        <g transform={tr}>{draw.map(({i, o}) => <Stage key={STAGE[i]} i={i} t={t} o={o} />)}</g>
        <rect width={W} height={H} fill="url(#g2Vig)" />
        {brand > 0 && <rect width={W} height={H} fill={BG} opacity={brand} />}
        <g opacity={0.5 * (1 - brand)}><text x={118} y={92} fontFamily={SANS} fontSize={24} fontWeight={700} fill="#D9E3F2">Tk♛</text><text x={118} y={116} fontFamily={SANS} fontSize={12} fontWeight={600} fill="#8A96AD" letterSpacing={4}>MILLIONAIRE HABITS OS</text></g>
        <rect width={W} height={H} fill="#000" opacity={1 - fade} />
      </svg>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: '2.4%', top: '5.4%', width: '3.2%', objectFit: 'contain', opacity: 0.5 * (1 - brand)}} />
      {brand > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, BRAND + 0.3, BRAND + 1.2) * fade}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: '15%', objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, BRAND + 0.3, BRAND + 3)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
          <div style={{fontFamily: SANS, color: '#D9E3F2', fontSize: '3.3vw', fontWeight: 800, marginTop: '1.2vw'}}>Tk♛</div>
          <div style={{fontFamily: SANS, color: '#8A96AD', fontSize: '1.3vw', fontWeight: 700, letterSpacing: '0.5vw', marginTop: '0.6vw'}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
