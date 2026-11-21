import React from 'react';

// A standing figure seen from behind — rendered only as a silhouette with rim light,
// in the same spirit as the lone summit figures in the guide's imagery.
const BODY =
  'M44.5,29 C44.6,33.5 43.4,35.6 40,36.8 C31,39.4 25.2,42.6 23.3,50.5 L19.4,98 C19,103.6 21.2,106.2 24.2,104.6 L27.4,68 L28.6,108 L30.4,195.5 C30.6,199 38.4,199 38.6,195.5 L46.2,121 C47.2,117.4 52.8,117.4 53.8,121 L61.4,195.5 C61.6,199 69.4,199 69.6,195.5 L71.4,108 L72.6,68 L75.8,104.6 C78.8,106.2 81,103.6 80.6,98 L76.7,50.5 C74.8,42.6 69,39.4 60,36.8 C56.6,35.6 55.4,33.5 55.5,29 Z';

export const Figure: React.FC<{
  x: number;
  y: number; // feet baseline
  h: number;
  rim: string; // rgb triplet
  rimK: number;
  opacity: number;
  id: string;
  fill?: string;
}> = ({x, y, h, rim, rimK, opacity, id, fill = '#0A0A0B'}) => {
  const s = h / 200;
  return (
    <g transform={`translate(${x - 50 * s} ${y - 200 * s}) scale(${s})`} opacity={opacity}>
      <defs>
        <filter id={`${id}rim`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <radialGradient id={`${id}floor`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`rgb(${rim})`} stopOpacity={0.35 * rimK} />
          <stop offset="100%" stopColor={`rgb(${rim})`} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* contact glow on the floor */}
      <ellipse cx={50} cy={198} rx={120} ry={10} fill={`url(#${id}floor)`} />
      {/* rim light: offset bright copy behind the silhouette */}
      <g filter={`url(#${id}rim)`} opacity={rimK}>
        <circle cx={50} cy={16} r={12.5} fill={`rgb(${rim})`} transform="translate(0 -1.6)" />
        <path d={BODY} fill={`rgb(${rim})`} transform="translate(0 -1.8) scale(1.012)" />
      </g>
      <circle cx={50} cy={16} r={12} fill={fill} />
      <path d={BODY} fill={fill} />
    </g>
  );
};
