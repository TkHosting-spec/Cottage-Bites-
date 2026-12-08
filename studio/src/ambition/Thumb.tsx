import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {hash, range} from '../quiet/kit';

/** 1280×720 thumbnail v2 — WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE.
 *  Client inspo ("WHY NOT YOU"): huge hand-lettered white title across the top, one small subject, a hand-drawn arrow
 *  pointing at it. Client: "10x it, with our star theme".
 *  Our version: the brand night sky (silver starfield, four-point sparkles, a faint galaxy band), the doc's orb boxed in
 *  a glass self-image frame on a reflective floor, reaching along a sparkling trail to a giant Electric Blue
 *  four-point star (the guiding star of the emblem = the ambition). House palette only, no figures.
 *  Render with --scale=2 and downsample for a supersampled 1280×720. */
const BG = '#090B10';
const MARKER = '"PermanentMarker", sans-serif';
const FLOOR = 598;
const O = {x: 420, y: 512, r: 62}; // the orb
const S = {x: 968, y: 378}; // the star

const spark = (x: number, y: number, R: number, r: number, stretch = 1) => {
  const p: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r : R * (i % 4 === 0 ? stretch : 1);
    p.push(`${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(2)},${(y + Math.sin(a) * rr).toFixed(2)}`);
  }
  return p.join(' ') + 'Z';
};
// curved four-point star (concave sides), like the emblem's star
const star4 = (x: number, y: number, R: number, Rv: number, k = 0.16) => {
  const c = R * k;
  return `M${x},${y - Rv} Q${x + c},${y - c} ${x + R},${y} Q${x + c},${y + c} ${x},${y + Rv} Q${x - c},${y + c} ${x - R},${y} Q${x - c},${y - c} ${x},${y - Rv}Z`;
};

// starfield, kept clear of the title band core and thinned near the hero star
const STARS = range(520).map((i) => {
  const x = hash(i * 1.7) * 1280, y = hash(i * 3.3) * 720;
  return {x, y, r: 0.35 + Math.pow(hash(i * 7.1), 3) * 1.9, o: 0.25 + hash(i * 5.9) * 0.75, blue: hash(i * 4.4) > 0.85};
}).filter((s) => s.y < FLOOR - 6);
const SPARKS = [
  [70, 250, 13], [1210, 230, 15], [1160, 560, 9], [150, 470, 8], [300, 300, 6], [640, 250, 7], [1235, 420, 7],
  [45, 560, 10], [760, 520, 6], [1100, 130, 6], [210, 210, 5], [560, 380, 5], [1255, 90, 9], [30, 100, 8],
] as const;
// sparkling trail from the orb up to the star
const TRAIL = range(34).map((i) => {
  const q = i / 33;
  const x = O.x + 40 + (S.x - 70 - O.x - 40) * q;
  const y = O.y - 60 + (S.y + 20 - O.y + 60) * q - Math.sin(q * Math.PI) * 120;
  return {x, y, q, r: 1.6 + q * 3.2 + hash(i * 3.1) * 0.8};
});

export const AmbitionThumb: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <style>{`@font-face{font-family:"PermanentMarker";src:url(${staticFile('fonts/permanent-marker.woff2')}) format("woff2");}`}</style>
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="sky" cx="72%" cy="48%" r="80%">
          <stop offset={0} stopColor="#1B3E8E" />
          <stop offset={0.18} stopColor="#122656" />
          <stop offset={0.45} stopColor="#0C1326" />
          <stop offset={0.8} stopColor="#0A0D15" />
          <stop offset={1} stopColor={BG} />
        </radialGradient>
        <linearGradient id="band" x1="0" y1="1" x2="1" y2="0">
          <stop offset={0} stopColor="#8DB5FF" stopOpacity={0} />
          <stop offset={0.45} stopColor="#8DB5FF" stopOpacity={0.11} />
          <stop offset={0.6} stopColor="#D9E3F2" stopOpacity={0.08} />
          <stop offset={1} stopColor="#8DB5FF" stopOpacity={0} />
        </linearGradient>
        <filter id="nebula" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={5} seed={31} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.55  0 0 0 0 1  0 0 0 1.9 -0.85" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.8 -0.4" />
        </filter>
        <radialGradient id="vig" cx="55%" cy="50%" r="78%">
          <stop offset={0.55} stopColor={BG} stopOpacity={0} />
          <stop offset={1} stopColor={BG} stopOpacity={0.8} />
        </radialGradient>
        <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset={0.08} stopColor="#CFE0FF" stopOpacity={0.9} />
          <stop offset={0.25} stopColor="#5C93FF" stopOpacity={0.45} />
          <stop offset={0.55} stopColor="#397DFF" stopOpacity={0.14} />
          <stop offset={1} stopColor="#397DFF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="starFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.4} stopColor="#BFD5FF" />
          <stop offset={1} stopColor="#397DFF" />
        </linearGradient>
        <linearGradient id="flareH" x1="0" y1="0" x2="1" y2="0">
          <stop offset={0} stopColor="#397DFF" stopOpacity={0} />
          <stop offset={0.5} stopColor="#CFE0FF" stopOpacity={0.9} />
          <stop offset={1} stopColor="#397DFF" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="orbGlass" cx="38%" cy="32%" r="75%">
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.25} stopColor="#DCE8FF" />
          <stop offset={0.6} stopColor="#5C93FF" />
          <stop offset={0.9} stopColor="#1F4FB8" />
          <stop offset={1} stopColor="#0B1F52" />
        </radialGradient>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#8DB5FF" stopOpacity={0.85} />
          <stop offset={0.4} stopColor="#397DFF" stopOpacity={0.3} />
          <stop offset={1} stopColor="#397DFF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="glassFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset={0} stopColor="#E9EEF6" stopOpacity={0.16} />
          <stop offset={0.5} stopColor="#8DB5FF" stopOpacity={0.05} />
          <stop offset={1} stopColor="#E9EEF6" stopOpacity={0.12} />
        </linearGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#8DB5FF" stopOpacity={0} />
          <stop offset={1} stopColor="#8DB5FF" stopOpacity={0.13} />
        </linearGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#0F1830" />
          <stop offset={1} stopColor={BG} />
        </linearGradient>
        <linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#fff" stopOpacity={0.45} />
          <stop offset={0.7} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id="reflMask"><rect x={0} y={FLOOR} width={1280} height={130} fill="url(#reflFade)" /></mask>
        <filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={3} /></filter>
        <filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={8} /></filter>
        <filter id="b20" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation={20} /></filter>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={2.4} result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="title" x="-10%" y="-30%" width="120%" height="170%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={8} result="b" />
          <feOffset in="b" dy={7} result="o" />
          <feFlood floodColor="#02040A" floodOpacity={0.9} />
          <feComposite in2="o" operator="in" result="s" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={16} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.55  0 0 0 0 1  0 0 0 0.75 0" result="gl" />
          <feMerge><feMergeNode in="s" /><feMergeNode in="gl" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="titleFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.75} stopColor="#F2F6FD" />
          <stop offset={1} stopColor="#C9D9F5" />
        </linearGradient>
      </defs>

      {/* night sky */}
      <rect width={1280} height={720} fill="url(#sky)" />
      <rect width={1280} height={720} filter="url(#nebula)" opacity={0.12} style={{mixBlendMode: 'screen'}} />
      <path d="M-50,640 C300,520 700,380 1330,40 L1330,250 C800,500 400,640 -50,760Z" fill="url(#band)" filter="url(#b20)" />

      {/* stars */}
      {STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.blue ? '#8DB5FF' : '#D9E3F2'} opacity={s.o} />
      ))}
      {SPARKS.map(([x, y, R], i) => (
        <g key={i} filter="url(#glow)">
          <circle cx={x} cy={y} r={R * 0.9} fill="#8DB5FF" opacity={0.16} filter="url(#b3)" />
          <path d={spark(x, y, R, R * 0.12, 1.4)} fill="#D9E3F2" opacity={0.95} />
        </g>
      ))}

      {/* THE STAR: the ambition, the guiding star of the emblem */}
      <circle cx={S.x} cy={S.y} r={330} fill="url(#starHalo)" opacity={0.75} />
      {range(16).map((k) => {
        const a = (k / 16) * Math.PI * 2 + 0.2, L = 240 + hash(k * 3.7) * 220;
        return <line key={k} x1={S.x} y1={S.y} x2={S.x + Math.cos(a) * L} y2={S.y + Math.sin(a) * L} stroke="#8DB5FF" strokeWidth={1 + hash(k) * 2.5} opacity={0.08 + hash(k * 9.1) * 0.1} filter="url(#b3)" />;
      })}
      <rect x={S.x - 520} y={S.y - 3} width={1040} height={6} fill="url(#flareH)" opacity={0.7} filter="url(#b3)" />
      <rect x={S.x - 330} y={S.y - 1} width={660} height={2} fill="url(#flareH)" />
      <path d={star4(S.x, S.y, 132, 176)} fill="#397DFF" opacity={0.7} filter="url(#b20)" />
      <path d={star4(S.x, S.y, 132, 176)} fill="url(#starFace)" />
      <path d={star4(S.x, S.y, 132, 176)} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.8} />
      <path d={star4(S.x, S.y, 66, 92)} fill="#FFFFFF" opacity={0.95} filter="url(#b8)" />
      <circle cx={S.x} cy={S.y} r={26} fill="#FFFFFF" filter="url(#b8)" />
      {/* lens ghosts along the flare axis toward the orb */}
      <circle cx={S.x - 300} cy={S.y + 120} r={16} fill="none" stroke="#8DB5FF" strokeWidth={2} opacity={0.22} />
      <circle cx={S.x - 380} cy={S.y + 152} r={7} fill="#8DB5FF" opacity={0.18} />

      {/* the sparkling trail from orb to star */}
      {TRAIL.map((d, i) => (
        <g key={i}>
          <circle cx={d.x} cy={d.y} r={d.r * 3} fill="#397DFF" opacity={0.1 + d.q * 0.25} filter="url(#b3)" />
          <circle cx={d.x} cy={d.y} r={d.r * 0.7} fill={d.q > 0.55 ? '#FFFFFF' : '#8DB5FF'} opacity={0.45 + d.q * 0.5} />
        </g>
      ))}
      {TRAIL.filter((_, i) => i % 7 === 3).map((d, i) => (
        <path key={i} d={spark(d.x, d.y, 7 + d.q * 9, 1.3, 1.3)} fill="#FFFFFF" opacity={0.9} filter="url(#glow)" />
      ))}

      {/* floor, spotlight cone, reflections */}
      <rect x={0} y={FLOOR} width={1280} height={720 - FLOOR} fill="url(#floorG)" />
      <path d={`M${O.x - 40},0 L${O.x + 40},0 L${O.x + 190},${FLOOR + 30} L${O.x - 190},${FLOOR + 30}Z`} fill="url(#cone)" filter="url(#b8)" />
      <ellipse cx={O.x} cy={FLOOR + 6} rx={240} ry={18} fill="#397DFF" opacity={0.3} filter="url(#b20)" />
      <ellipse cx={S.x} cy={FLOOR + 4} rx={420} ry={14} fill="#397DFF" opacity={0.22} filter="url(#b20)" />
      <line x1={0} y1={FLOOR} x2={1280} y2={FLOOR} stroke="#8DB5FF" strokeWidth={1.4} opacity={0.4} />
      <g mask="url(#reflMask)">
        <g transform={`translate(0 ${FLOOR * 2}) scale(1 -1)`} opacity={0.6} filter="url(#b3)">
          <circle cx={O.x} cy={O.y} r={O.r} fill="url(#orbGlass)" />
          <rect x={O.x - 84} y={O.y - 84} width={168} height={168} rx={12} fill="none" stroke="#E9EEF6" strokeWidth={3} />
        </g>
      </g>

      {/* the self-image: a glass frame, too small for it */}
      <rect x={O.x - 84} y={O.y - 84} width={168} height={168} rx={12} fill="url(#glassFill)" />
      <rect x={O.x - 84} y={O.y - 84} width={168} height={168} rx={12} fill="none" stroke="#8DB5FF" strokeWidth={9} opacity={0.3} filter="url(#b8)" />
      <rect x={O.x - 84} y={O.y - 84} width={168} height={168} rx={12} fill="none" stroke="#E9EEF6" strokeWidth={3.5} />
      <path d={`M${O.x - 76},${O.y - 40} L${O.x - 40},${O.y - 76}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.4} strokeLinecap="round" />

      {/* the orb */}
      <circle cx={O.x} cy={O.y} r={130} fill="url(#halo)" opacity={0.8} />
      <circle cx={O.x} cy={O.y} r={O.r} fill="url(#orbGlass)" />
      <circle cx={O.x} cy={O.y} r={O.r} fill="none" stroke="#FFFFFF" strokeWidth={1.4} opacity={0.55} />
      <ellipse cx={O.x - 20} cy={O.y - 23} rx={21} ry={13} fill="#FFFFFF" opacity={0.9} transform={`rotate(-32 ${O.x - 20} ${O.y - 23})`} />
      {/* starlight catching the orb's star-facing side */}
      <path d={`M${O.x + 30},${O.y - 52} A${O.r},${O.r} 0 0 1 ${O.x + 58},${O.y - 10}`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.75} strokeLinecap="round" />

      <rect width={1280} height={720} fill="url(#vig)" />

      {/* hand-drawn arrow from the left, pointing at the orb */}
      <g filter="url(#title)" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M120,300 C110,410 170,505 312,520" strokeWidth={15} />
        <path d="M262,474 L318,521 L258,562" strokeWidth={15} />
      </g>

      {/* the title, hand-lettered */}
      <g filter="url(#title)">
        <text x={640} y={170} textAnchor="middle" fontFamily={MARKER} fontSize={162} fill="url(#titleFill)" letterSpacing={4} textLength={1170} lengthAdjust="spacingAndGlyphs">WHY NOT YOU?</text>
      </g>

      <rect width={1280} height={720} filter="url(#grain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
    </svg>
  </AbsoluteFill>
);
