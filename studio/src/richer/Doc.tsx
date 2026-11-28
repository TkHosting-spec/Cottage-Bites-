import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs as QDefs, clamp, inOut, lerp} from '../quiet/kit';
import {H, SCENES, W} from './Scenes';
import TL from './timeline.json';

/**
 * Documentary composition. timeline.json (from tools/richer_timeline.py) lists shots:
 * {s: start sec, d: length, g: group start (scene clock origin, shared by re-framed cuts), scene, P, cam:[fx,fy,z0,z1,dx,dy]}.
 * Each shot is a hard cut or a short dissolve (x: crossfade seconds) with a slow camera push/drift so nothing is static.
 */
type Shot = {s: number; d: number; g: number; scene: string; P: Record<string, any>; cam: number[]; x?: number};
const SHOTS = (TL as any).shots as Shot[];
export const DOC_SECONDS: number = (TL as any).duration;

const Defs: React.FC = () => (
  <>
    <QDefs />
    <defs>
      <radialGradient id="rBg" cx="50%" cy="42%" r="75%"><stop offset={0} stopColor="#16203A" stopOpacity={0.9} /><stop offset={0.6} stopColor={C.bg} stopOpacity={0} /></radialGradient>
      <linearGradient id="rLeft" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.bg2} stopOpacity={0.95} /><stop offset={0.55} stopColor={C.bg2} stopOpacity={0.35} /><stop offset={1} stopColor={C.bg2} stopOpacity={0} /></linearGradient>
      <linearGradient id="rTop" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg2} stopOpacity={0.85} /><stop offset={0.5} stopColor={C.bg2} stopOpacity={0} /></linearGradient>
    </defs>
  </>
);

const ShotView: React.FC<{sh: Shot; t: number; o: number}> = ({sh, t, o}) => {
  const Scene = SCENES[sh.scene];
  if (!Scene) return null;
  const k = inOut(clamp((t - sh.s) / sh.d));
  const [fx, fy, z0, z1, dx, dy] = sh.cam;
  const z = lerp(z0, z1, k), ox = dx * (k - 0.5), oy = dy * (k - 0.5);
  const tr = `translate(${W / 2 + ox} ${H / 2 + oy}) scale(${z}) translate(${-fx} ${-fy})`;
  const u = t - sh.g;
  const gd = (sh.P.__gd as number) ?? sh.d;
  return (
    <g opacity={o}>
      <g transform={tr}><Scene u={u} d={gd} t={t} P={sh.P} /></g>
    </g>
  );
};

export const Doc: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  // binary search for the current shot
  let lo = 0, hi = SHOTS.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SHOTS[m].s <= t) lo = m; else hi = m - 1; }
  const cur = SHOTS[lo], prev = lo > 0 ? SHOTS[lo - 1] : null;
  const x = cur.x ?? 0;
  const mix = x > 0 ? clamp((t - cur.s) / x) : 1;
  // global fade in / out
  const fade = clamp(t / 0.8) * clamp((DOC_SECONDS - t) / 1.5);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{position: 'absolute'}}>
        <Defs />
        <rect width={W} height={H} fill={C.bg} />
        {prev && mix < 1 && <ShotView sh={prev} t={t} o={1} />}
        <ShotView sh={cur} t={t} o={mix} />
        <rect width={W} height={H} fill="url(#qVig)" opacity={0.75} />
        <rect width={W} height={H} fill="#000" opacity={1 - fade} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
