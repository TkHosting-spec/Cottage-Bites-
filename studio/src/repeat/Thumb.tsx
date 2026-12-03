import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Defs as QDefs, hash, range} from '../quiet/kit';

/** 1280×720 thumbnail: YOUR HABITS. YOUR FUTURE. A path of daily dots climbs from a small orb to a glowing horizon. House palette. */
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const BG = '#090B10';
export const HabitsThumb: React.FC = () => {
  const n = 26;
  const pt = (q: number) => ({x: 640 + Math.pow(q, 0.9) * 520, y: 600 - Math.pow(q, 1.35) * 470 + Math.sin(q * 9) * 6});
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <QDefs />
        <defs>
          <radialGradient id="tNeb" cx="72%" cy="22%" r="70%"><stop offset={0} stopColor="#1F4FB8" stopOpacity={0.55} /><stop offset={0.45} stopColor="#171D29" stopOpacity={0.6} /><stop offset={1} stopColor={BG} stopOpacity={0} /></radialGradient>
          <radialGradient id="tHalo"><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.9} /><stop offset={0.3} stopColor="#397DFF" stopOpacity={0.35} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></radialGradient>
          <radialGradient id="tOrb" cx="38%" cy="35%"><stop offset={0} stopColor="#fff" /><stop offset={0.55} stopColor="#8DB5FF" /><stop offset={1} stopColor="#397DFF" /></radialGradient>
          <filter id="tBlur"><feGaussianBlur stdDeviation={9} /></filter>
          <linearGradient id="tFade" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={BG} stopOpacity={0.92} /><stop offset={0.55} stopColor={BG} stopOpacity={0.4} /><stop offset={1} stopColor={BG} stopOpacity={0} /></linearGradient>
        </defs>
        <rect width={1280} height={720} fill="url(#tNeb)" />
        {range(160).map((i) => { const x = hash(i * 1.7) * 1280, y = hash(i * 3.3) * 720, edge = Math.min(1, Math.hypot((x - 640) / 640, (y - 360) / 360)); return <circle key={i} cx={x} cy={y} r={0.6 + hash(i * 7) * 1.6} fill="#D9E3F2" opacity={(0.2 + 0.6 * hash(i * 9)) * (0.3 + 0.7 * edge)} />; })}
        {[[1230, 70, 12], [60, 660, 9], [1220, 650, 8], [600, 40, 7]].map(([x, y, r], i) => <path key={i} d={`M${x},${y - r * 3} L${x + r * .5},${y} L${x},${y + r * 3} L${x - r * .5},${y} Z M${x - r * 3},${y} L${x},${y + r * .5} L${x + r * 3},${y} L${x},${y - r * .5} Z`} fill="#D9E3F2" opacity={0.85} />)}
        {/* horizon */}
        <circle cx={1170} cy={120} r={210} fill="url(#tHalo)" />
        <circle cx={1170} cy={120} r={34} fill="url(#tOrb)" />
        {/* the path of day dots */}
        {range(n).map((i) => { const q = i / (n - 1), {x, y} = pt(q); const r = 11 - q * 6; return <g key={i}><circle cx={x} cy={y} r={r * 3} fill="url(#tHalo)" opacity={0.35 + q * 0.4} /><circle cx={x} cy={y} r={r} fill={q > 0.6 ? '#8DB5FF' : '#fff'} /></g>; })}
        <line x1={0} y1={640} x2={1280} y2={640} stroke="#fff" strokeOpacity={0.35} strokeWidth={2} />
        <ellipse cx={600} cy={640} rx={44} ry={8} fill="#fff" opacity={0.18} />
        <circle cx={600} cy={596} r={110} fill="url(#tHalo)" opacity={0.7} />
        <circle cx={600} cy={596} r={38} fill="url(#tOrb)" />
        <rect width={760} height={720} fill="url(#tFade)" />
        {/* title */}
        <text x={64} y={300} fontFamily={SANS} fontWeight={800} fontSize={118} fill="#FFFFFF" letterSpacing={-1}>YOUR</text>
        <text x={64} y={410} fontFamily={SANS} fontWeight={800} fontSize={118} fill="#FFFFFF" letterSpacing={-1}>HABITS.</text>
        <text x={64} y={540} fontFamily={SANS} fontWeight={800} fontSize={118} fill="#397DFF" filter="url(#tBlur)" opacity={0.85} letterSpacing={-1}>FUTURE.</text>
        <text x={64} y={540} fontFamily={SANS} fontWeight={800} fontSize={118} fill="#8DB5FF" letterSpacing={-1}>FUTURE.</text>
        <text x={66} y={448} fontFamily={SANS} fontWeight={700} fontSize={30} fill="#8A96AD" letterSpacing={8}>YOUR</text>
        <text x={66} y={112} fontFamily={SANS} fontWeight={700} fontSize={22} fill="#D9E3F2" opacity={0.75}>Tk♛</text>
      </svg>
    </AbsoluteFill>
  );
};
