import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * YouTube thumbnail, 1280×720 — "YOUR HABITS BUILD YOUR FUTURE".
 * Art direction: the guide's cover (teal mountain, warm yellow sun) as a luminous destination on the right; a staircase of glowing
 * day-tiles — each one a ticked habit — climbs out of the midnight-indigo foreground to the summit, with one small figure on it.
 * Midnight indigo vs teal/mint vs a single warm sun keeps the frame clean and readable at phone size.
 */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const FONT = 'Barlow, Helvetica, sans-serif';

export const Thumb3: React.FC = () => {
  const steps = 11;
  return (
    <AbsoluteFill style={{background: '#070514'}}>
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="t3Sky" x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#0B2A52" />
            <stop offset={0.42} stopColor="#1B8C8C" />
            <stop offset={0.72} stopColor="#7FE0C4" />
            <stop offset={1} stopColor="#D9F5B8" />
          </linearGradient>
          <radialGradient id="t3Sun" cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFF4B0" />
            <stop offset={0.6} stopColor="#FFD54F" />
            <stop offset={1} stopColor="#FFC23A" />
          </radialGradient>
          <radialGradient id="t3Halo" cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFE98A" stopOpacity={0.75} />
            <stop offset={0.4} stopColor="#FFE98A" stopOpacity={0.22} />
            <stop offset={1} stopColor="#FFE98A" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="t3Peak" x1={0} y1={0} x2={1} y2={1}>
            <stop offset={0} stopColor="#B8F5DA" />
            <stop offset={0.45} stopColor="#2BB5A2" />
            <stop offset={1} stopColor="#0C3D5A" />
          </linearGradient>
          <linearGradient id="t3Tile" x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#7FF0DA" />
            <stop offset={1} stopColor="#1FA593" />
          </linearGradient>
          <linearGradient id="t3Left" x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor="#070514" stopOpacity={1} />
            <stop offset={0.55} stopColor="#070514" stopOpacity={0.92} />
            <stop offset={1} stopColor="#070514" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="t3Word" x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor="#7FF0DA" />
            <stop offset={1} stopColor="#D9F27A" />
          </linearGradient>
          <filter id="t3Glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={10} /></filter>
          <filter id="t3Shadow" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx={0} dy={4} stdDeviation={6} floodColor="#02010A" floodOpacity={0.9} /></filter>
        </defs>

        {/* the cover world */}
        <rect width={1280} height={720} fill="url(#t3Sky)" />
        {range(40).map((i) => <circle key={i} cx={420 + hash(i) * 860} cy={hash(i + 5) * 170} r={0.8 + hash(i + 2) * 1.4} fill="#E9FFF6" opacity={0.5 * (1 - hash(i + 5))} />)}
        <circle cx={985} cy={225} r={250} fill="url(#t3Halo)" />
        <circle cx={985} cy={225} r={118} fill="url(#t3Sun)" />
        <path d="M520 600 Q700 470 820 420 L1280 380 L1280 720 L520 720Z" fill="#6FD0BC" opacity={0.65} />
        <path d="M700 720 L985 205 L1280 640 L1280 720Z" fill="url(#t3Peak)" />
        <path d="M985 205 L1046 314 L1022 306 L1006 334 L990 312 L972 340 L958 318 L938 330 L928 304Z" fill="#F0FFC8" opacity={0.92} />
        <path d="M985 205 L1080 380 L1046 314Z" fill="#0C3D5A" opacity={0.25} />
        <path d="M460 720 Q640 600 760 610 Q900 620 1000 560 Q1120 500 1280 540 L1280 720Z" fill="#127A80" />
        <path d="M380 720 Q560 650 720 668 Q900 690 1050 640 Q1160 610 1280 630 L1280 720Z" fill="#0A3A58" />
        {range(7).map((i) => {
          const x = 520 + i * 120 + hash(i) * 40;
          const y = 670 - hash(i + 3) * 40;
          const s = 0.5 + hash(i + 1) * 0.4;
          return <path key={i} d="M0 -110 L26 -52 L13 -55 L35 -8 L-35 -8 L-13 -55 L-26 -52Z" transform={`translate(${x} ${y}) scale(${s})`} fill="#061A2E" />;
        })}

        {/* the staircase of habit tiles, climbing to the summit */}
        {range(steps).map((i) => {
          const t = i / (steps - 1);
          const x = 470 + t * 470;
          const y = 690 - t * 440 - Math.sin(t * Math.PI) * 30;
          const w = 92 - t * 46;
          const h = w * 0.42;
          return (
            <g key={i}>
              <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.25} fill="#7FF0DA" opacity={0.55} filter="url(#t3Glow)" />
              <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.25} fill="url(#t3Tile)" stroke="#E9FFF6" strokeWidth={1.2} />
              <path d={`M${x - w * 0.16} ${y} L${x - w * 0.04} ${y + h * 0.18} L${x + w * 0.18} ${y - h * 0.22}`} stroke="#062A30" strokeWidth={Math.max(2, w * 0.05)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          );
        })}
        {/* the climber: one small figure, mid-way */}
        <g transform="translate(728 446) scale(0.62)" fill="#061226">
          <circle cx={0} cy={-62} r={11} />
          <path d="M-9 -50 L9 -50 L12 -14 L-10 -14Z" />
          <path d="M-6 -16 L-18 14 M6 -16 L14 6 L26 10" stroke="#061226" strokeWidth={9} strokeLinecap="round" fill="none" />
          <path d="M-9 -44 L-22 -24 M9 -44 L20 -62" stroke="#061226" strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>

        {/* type panel */}
        <rect width={760} height={720} fill="url(#t3Left)" />
        <g filter="url(#t3Shadow)">
          <text x={64} y={224} fontFamily={FONT} fontWeight={800} fontSize={104} fill="#F2FFF9" letterSpacing={-1}>YOUR</text>
          <text x={64} y={330} fontFamily={FONT} fontWeight={800} fontSize={104} fill="#F2FFF9" letterSpacing={-1}>HABITS BUILD</text>
          <text x={64} y={436} fontFamily={FONT} fontWeight={800} fontSize={104} fill="#F2FFF9" letterSpacing={-1}>YOUR</text>
          <text x={62} y={556} fontFamily={FONT} fontWeight={800} fontSize={132} fill="url(#t3Word)" letterSpacing={-1}>FUTURE</text>
        </g>
        <rect x={68} y={590} width={250} height={8} rx={4} fill="#36CBB4" />
      </svg>
    </AbsoluteFill>
  );
};
