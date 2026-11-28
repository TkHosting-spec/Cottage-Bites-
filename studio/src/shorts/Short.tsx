import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, clamp, hash, inOut, lerp, p, range, snap} from '../quiet/kit';
import {Defs as QDefs} from '../quiet/kit';
import {SCENES as S0} from '../richer/Scenes';
import {META} from '../richer/Meta';

/**
 * Portrait short (1080×1920) in the client's reference genre: one glowing orb acts out every line on a floor, with tiny
 * pills and counters, ONE continuous camera gliding between stages (no cuts, no pinch), a headline per beat at the top,
 * the Quiet2 starfield, a Tk♛ watermark and crown end card. Stages are the 1920×1080 metaphor scenes, framed at 0.74×.
 * Timeline: {duration, brand, shots:[{s,d,g,scene,P,head?}]}.
 */
const SCENES = {...S0, ...META};
const W = 1080, H = 1920, BG = '#090B10', SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const SPACING = 2600, BASE = 0.8, SY = 1200; // stage centre on screen
type Shot = {s: number; d: number; g: number; scene: string; P: Record<string, any>; head?: string};
type Pose = {x: number; y: number; z: number};
const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

function build(shots: Shot[]) {
  const stage: number[] = [];
  let k = -1;
  shots.forEach((s, i) => { if (i === 0 || s.g !== shots[i - 1].g) k++; stage.push(k); });
  const poses: [Pose, Pose][] = shots.map((s, i) => {
    const bx = stage[i] * SPACING + 960, h = hash(i * 1.37), h2 = hash(i * 2.91);
    const ax = (h - 0.5) * 70, ay = (h2 - 0.5) * 50, z = 1.0 + h * 0.06;
    return [{x: bx + ax, y: 540 + ay, z}, {x: bx - ax * 0.6, y: 540 - ay * 0.6, z: z + 0.05}];
  });
  return {stage, poses};
}
const CACHE = new Map<any, ReturnType<typeof build>>();

const STARS = range(260).map((i) => ({x: hash(i * 1.7), y: hash(i * 3.3), z: 0.15 + hash(i * 5.9) * 0.85, r: 0.7 + hash(i * 7.1) * 1.9, ph: hash(i * 9.3) * 6.28, sp: hash(i * 2.2) > 0.92, blue: hash(i * 4.4) > 0.86}));
const Starfield: React.FC<{t: number; cx: number; cy: number}> = ({t, cx, cy}) => (
  <g>
    {STARS.map((s, i) => {
      const x = (((s.x * W * 3 - cx * s.z * 0.3) % (W * 1.2)) + W * 1.2) % (W * 1.2) - W * 0.1;
      const y = (((s.y * H * 1.6 - cy * s.z * 0.25) % (H * 1.1)) + H * 1.1) % (H * 1.1) - H * 0.05;
      const dxn = (x - W / 2) / (W / 2), dyn = (y - SY) / (H / 2), edge = clamp(Math.sqrt(dxn * dxn * 0.6 + dyn * dyn * 1.6) * 1.2);
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.z * 1.6) + s.ph));
      const col = s.blue ? C.blue2 : C.silver, r = s.r * (0.65 + s.z), vis = 0.35 + 0.65 * edge;
      if (s.sp) { const q = r * 5 * (0.7 + 0.3 * tw); return <path key={i} d={`M${x},${y - q} L${x + q * .18},${y} L${x},${y + q} L${x - q * .18},${y} Z M${x - q},${y} L${x},${y + q * .18} L${x + q},${y} L${x},${y - q * .18} Z`} fill={col} opacity={tw * 0.95 * vis} />; }
      return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={tw * (0.3 + s.z * 0.6) * vis} />;
    })}
    {range(3).map((k) => { const T0 = 8 + k * 21, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 140 + k * 260, y0 = 220 + k * 160; const x = x0 + a * 520, y = y0 + a * 260; return <line key={k} x1={x - 130} y1={y - 65} x2={x} y2={y} stroke={C.silver} strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
  </g>
);

export const Short: React.FC<{tl: any; audio?: string}> = ({tl, audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shots: Shot[] = tl.shots, DUR: number = tl.duration, BRAND: number = tl.brand ?? DUR;
  if (!CACHE.has(tl)) CACHE.set(tl, build(shots));
  const {stage, poses} = CACHE.get(tl)!;
  let lo = 0, hi = shots.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (shots[m].s <= t) lo = m; else hi = m - 1; }
  // camera: glide between stages, drift within
  const sh = shots[lo], [A, B] = poses[lo], prevEnd = lo > 0 ? poses[lo - 1][1] : A, newStage = lo > 0 && stage[lo] !== stage[lo - 1];
  const Tg = Math.min(sh.d * 0.55, newStage ? 0.95 : 0.8), q = t - sh.s;
  let cam: Pose;
  if (lo > 0 && q < Tg) { const k = smooth(clamp(q / Tg)); cam = {x: lerp(prevEnd.x, A.x, k), y: lerp(prevEnd.y, A.y, k) - (newStage ? Math.sin(Math.PI * k) * 40 : 0), z: lerp(prevEnd.z, A.z, k) - (newStage ? Math.sin(Math.PI * k) * 0.12 : 0)}; }
  else { const k = inOut(clamp((q - Tg) / Math.max(0.01, sh.d - Tg))); cam = {x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), z: lerp(A.z, B.z, k)}; }
  // stages near the camera
  const draw: {i: number; o: number}[] = [];
  for (const k of [stage[lo] - 1, stage[lo], stage[lo] + 1]) {
    if (k < 0) continue;
    const idxs = shots.map((_, j) => j).filter((j) => stage[j] === k);
    if (!idxs.length) continue;
    const sx = k * SPACING + 960;
    if (Math.abs(sx - cam.x) > SPACING * 0.9) continue;
    const idx = Math.min(Math.max(lo, idxs[0]), idxs[idxs.length - 1]);
    draw.push({i: idx, o: clamp(1.25 - Math.abs(sx - cam.x) / (SPACING * 0.75))});
  }
  // headline of the current beat (first shot of the beat that has one)
  const g0 = shots.findIndex((s) => s.g === sh.g);
  const head = shots[g0].head, hk = p(t, shots[g0].g + 0.25, shots[g0].g + 0.8, snap), hout = 1 - p(t, shots[g0].g + (shots[g0].P.__gd ?? sh.d) - 0.35, shots[g0].g + (shots[g0].P.__gd ?? sh.d) - 0.05);
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const fade = clamp(t / 0.5);
  const tr = `translate(${W / 2} ${SY}) scale(${BASE * cam.z}) translate(${-cam.x} ${-cam.y})`;
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{position: 'absolute'}}>
        <QDefs />
        <defs>
          <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="g2Neb" cx="50%" cy="45%" r="70%"><stop offset={0} stopColor="#171D29" stopOpacity={0.95} /><stop offset={1} stopColor={BG} stopOpacity={0} /></radialGradient>
          <linearGradient id="g2Cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.1} /><stop offset={1} stopColor="#fff" stopOpacity={0.012} /></linearGradient>
          <radialGradient id="mHalo"><stop offset={0} stopColor="#fff" stopOpacity={0.38} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
          <radialGradient id="mOrbW" cx="38%" cy="35%"><stop offset={0} stopColor="#fff" /><stop offset={1} stopColor="#C4CEDD" /></radialGradient>
          <radialGradient id="mOrbB" cx="38%" cy="35%"><stop offset={0} stopColor="#E6EFFF" /><stop offset={0.5} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue} /></radialGradient>
          <linearGradient id="mCone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.2} /><stop offset={1} stopColor="#fff" stopOpacity={0.02} /></linearGradient>
          <radialGradient id="g2Vig" cx="50%" cy="50%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill={BG} />
        <rect width={W} height={H} fill="url(#g2Neb)" />
        <Starfield t={t} cx={cam.x} cy={cam.y} />
        <g transform={tr}>
          {draw.map(({i, o}) => {
            const s = shots[i], Scene = SCENES[s.scene];
            if (!Scene) return null;
            return (
              <g key={stage[i]} transform={`translate(${stage[i] * SPACING} 0)`} opacity={o}>
                <polygon points="840,-900 1080,-900 1700,1140 220,1140" fill="url(#g2Cone)" />
                <g filter="url(#g2)"><Scene u={t - s.g} d={s.P.__gd ?? s.d} t={t} P={s.P} /></g>
              </g>
            );
          })}
        </g>
        {head && hk > 0 && (
          <g opacity={clamp(hk) * hout * (1 - brand)} transform={`translate(${W / 2} 560) scale(${0.92 + 0.08 * clamp(hk)})`}>
            {String(head).split('|').map((ln, j, arr) => { const fs = Math.min(70, 960 / (Math.max(...arr.map((a) => a.length)) * 0.64)); return <text key={j} x={0} y={j * fs * 1.2} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={j === 1 ? C.blue2 : '#fff'} textAnchor="middle" letterSpacing={1} filter="url(#g2S)">{ln}</text>; })}
          </g>
        )}
        <rect width={W} height={H} fill="url(#g2Vig)" />
        <g opacity={0.55 * (1 - brand)}><text x={128} y={168} fontFamily={SANS} fontSize={26} fontWeight={700} fill={C.silver}>Tk♛</text><text x={128} y={194} fontFamily={SANS} fontSize={13} fontWeight={600} fill={C.mute} letterSpacing={4}>MILLIONAIRE HABITS OS</text></g>
        {brand > 0 && <rect width={W} height={H} fill={BG} opacity={brand} />}
        <rect width={W} height={H} fill="#000" opacity={1 - fade} />
      </svg>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 52, top: 128, width: 66, height: 66, objectFit: 'contain', opacity: 0.55 * (1 - brand)}} />
      {brand > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, BRAND + 0.2, BRAND + 1.0)}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, BRAND + 0.2, BRAND + 2)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
          <div style={{fontFamily: SANS, color: C.silver, fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
          <div style={{fontFamily: SANS, color: C.mute, fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
