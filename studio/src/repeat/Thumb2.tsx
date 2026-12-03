import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash, range} from '../quiet/kit';

/** 1280×720 thumbnail v2 (client inspo: one giant grungy glowing word behind a single central subject).
 *  HABITS in condensed heavy type, Electric Blue glow; in front, the orb inside a loop of day dots (the repeat). House palette, no figures. */
const BG = '#090B10';
export const HabitsThumb2: React.FC = () => {
  const cx = 640, cy = 392, R = 178, n = 30;
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <radialGradient id="bgGlow" cx="50%" cy="48%" r="62%"><stop offset={0} stopColor="#173A86" stopOpacity={0.75} /><stop offset={0.45} stopColor="#0B0E14" stopOpacity={0.9} /><stop offset={1} stopColor={BG} /></radialGradient>
          <filter id="grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.55" result="m" />
            <feComposite in="SourceGraphic" in2="m" operator="in" />
          </filter>
          <filter id="scratch" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves={4} seed={3} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.6" result="m" />
            <feComposite in="SourceGraphic" in2="m" operator="in" />
          </filter>
          <filter id="bigGlow" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation={22} /></filter>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={8} /></filter>
          <linearGradient id="wordFill" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#8DB5FF" /><stop offset={0.45} stopColor="#397DFF" /><stop offset={1} stopColor="#1B3F96" /></linearGradient>
          <radialGradient id="orb" cx="38%" cy="34%"><stop offset={0} stopColor="#FFFFFF" /><stop offset={0.5} stopColor="#C9DBFF" /><stop offset={1} stopColor="#397DFF" /></radialGradient>
          <radialGradient id="halo"><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.85} /><stop offset={0.35} stopColor="#397DFF" stopOpacity={0.3} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></radialGradient>
          <radialGradient id="shade" cx="50%" cy="54%" r="30%"><stop offset={0.2} stopColor={BG} stopOpacity={0.92} /><stop offset={1} stopColor={BG} stopOpacity={0} /></radialGradient>
          <linearGradient id="cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.16} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
          <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset={0.6} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.8} /></radialGradient>
        </defs>
        <rect width={1280} height={720} fill="url(#bgGlow)" />
        {/* grunge wall texture */}
        <rect width={1280} height={720} fill="#2A3448" opacity={0.35} filter="url(#grain)" />
        {/* the giant word */}
        <g>
          <text x={640} y={612} textAnchor="middle" fontFamily="Archivo" fontWeight={900} fontSize={640} textLength={1200} lengthAdjust="spacingAndGlyphs" style={{fontVariationSettings: "'wdth' 62", fontStretch: '62%'}} fill="#397DFF" opacity={0.7} filter="url(#bigGlow)">HABITS</text>
          <text x={640} y={612} textAnchor="middle" fontFamily="Archivo" fontWeight={900} fontSize={640} textLength={1200} lengthAdjust="spacingAndGlyphs" style={{fontVariationSettings: "'wdth' 62", fontStretch: '62%'}} fill="url(#wordFill)" filter="url(#scratch)">HABITS</text>
        </g>
        {/* darken behind the subject so it pops, like the inspo */}
        <rect width={1280} height={720} fill="url(#shade)" />
        {/* spotlight */}
        <polygon points={`${cx - 60},0 ${cx + 60},0 ${cx + 330},720 ${cx - 330},720`} fill="url(#cone)" />
        {/* the repeat loop: day dots circling the orb, with an arrowhead */}
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#8DB5FF" strokeOpacity={0.35} strokeWidth={2} />
        {range(n).map((i) => {
          const a = -Math.PI / 2 + (i / n) * Math.PI * 2 * 0.93;
          const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, q = i / (n - 1);
          const r = 4 + q * 6;
          return <g key={i}><circle cx={x} cy={y} r={r * 2.6} fill="url(#halo)" opacity={0.5 + q * 0.5} /><circle cx={x} cy={y} r={r} fill={q > 0.55 ? '#FFFFFF' : '#8DB5FF'} /></g>;
        })}
        {(() => { const a = -Math.PI / 2 + Math.PI * 2 * 0.975, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; return <path d={`M${x - 4},${y - 20} L${x + 22},${y} L${x - 4},${y + 20} Z`} fill="#FFFFFF" transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} />; })()}
        {/* the orb */}
        <circle cx={cx} cy={cy} r={150} fill="url(#halo)" />
        <circle cx={cx} cy={cy} r={78} fill="#397DFF" opacity={0.6} filter="url(#soft)" />
        <circle cx={cx} cy={cy} r={70} fill="url(#orb)" />
        <ellipse cx={cx - 22} cy={cy - 26} rx={20} ry={13} fill="#fff" opacity={0.55} />
        {/* floor */}
        <line x1={0} y1={640} x2={1280} y2={640} stroke="#C9D1DE" strokeOpacity={0.22} strokeWidth={2} />
        <ellipse cx={cx} cy={641} rx={210} ry={10} fill="#8DB5FF" opacity={0.18} filter="url(#soft)" />
        {/* brand stars at the edges */}
        {range(90).map((i) => { const x = hash(i * 1.7) * 1280, y = hash(i * 3.3) * 720, e = Math.min(1, Math.hypot((x - 640) / 640, (y - 360) / 360)); return e < 0.75 ? null : <circle key={i} cx={x} cy={y} r={0.6 + hash(i * 7) * 1.4} fill="#D9E3F2" opacity={0.25 + 0.55 * hash(i * 9)} />; })}
        {[[1222, 62, 10], [58, 668, 8], [1210, 662, 7], [70, 70, 7]].map(([x, y, r], i) => <path key={i} d={`M${x},${y - r * 3} L${x + r * .5},${y} L${x},${y + r * 3} L${x - r * .5},${y} Z M${x - r * 3},${y} L${x},${y + r * .5} L${x + r * 3},${y} L${x},${y - r * .5} Z`} fill="#D9E3F2" opacity={0.85} />)}
        <rect width={1280} height={720} fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};
