import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';

/** 1280×720 thumbnail v2 — WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE.
 *  Client inspo ("WHY NOT YOU"): one bold saturated colour field, huge hand-lettered white words with a hard shadow,
 *  a top-down shot of one big subject in the centre, a thick hand-drawn arrow pointing at it. Click-first contrast.
 *  Our version: house Electric Blue field, no figures — the doc's orb, too big for the small self-image box it sits in
 *  (it bulges past the edges and cracks it), throwing a star of light (the ambition) across the floor.
 *  Render with --scale=2 and downsample for a supersampled 1280×720. */
const MARKER = '"PermanentMarker", sans-serif';
const cx = 600, cy = 470;

const star = (x: number, y: number, R: number, r: number) => {
  const p: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r : R;
    p.push(`${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return p.join(' ') + 'Z';
};

export const AmbitionThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#0B1F52'}}>
    <style>{`@font-face{font-family:"PermanentMarker";src:url(${staticFile('fonts/permanent-marker.woff2')}) format("woff2");}`}</style>
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        {/* saturated electric-blue field, brightest under the subject (like the inspo's lit red wall) */}
        <radialGradient id="field" cx="47%" cy="62%" r="78%">
          <stop offset={0} stopColor="#5B95FF" />
          <stop offset={0.2} stopColor="#397DFF" />
          <stop offset={0.48} stopColor="#2058D6" />
          <stop offset={0.78} stopColor="#123487" />
          <stop offset={1} stopColor="#0A1A45" />
        </radialGradient>
        <filter id="mottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.005" numOctaves={4} seed={31} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.07  0 0 0 0 0.2  0 0 0 1.5 -0.55" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.8 -0.4" />
        </filter>
        <radialGradient id="vig" cx="50%" cy="58%" r="72%">
          <stop offset={0.5} stopColor="#050A1C" stopOpacity={0} />
          <stop offset={1} stopColor="#050A1C" stopOpacity={0.8} />
        </radialGradient>
        <radialGradient id="starFill" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset={0.35} stopColor="#D9E3F2" stopOpacity={0.55} />
          <stop offset={1} stopColor="#8DB5FF" stopOpacity={0.05} />
        </radialGradient>
        <radialGradient id="orbGlass" cx="36%" cy="30%" r="78%">
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.22} stopColor="#E9EEF6" />
          <stop offset={0.55} stopColor="#8DB5FF" />
          <stop offset={0.8} stopColor="#2453C4" />
          <stop offset={1} stopColor="#081640" />
        </radialGradient>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.8} />
          <stop offset={0.35} stopColor="#8DB5FF" stopOpacity={0.4} />
          <stop offset={1} stopColor="#397DFF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#020617" stopOpacity={0.8} />
          <stop offset={1} stopColor="#020617" stopOpacity={0} />
        </radialGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={12} /></filter>
        {/* hard, punchy drop shadow (inspo) instead of a hazy glow */}
        <filter id="hard" x="-10%" y="-20%" width="125%" height="160%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={3} result="b" />
          <feOffset in="b" dx={5} dy={9} result="o" />
          <feFlood floodColor="#030A24" floodOpacity={0.9} />
          <feComposite in2="o" operator="in" result="s" />
          <feGaussianBlur in="SourceAlpha" stdDeviation={18} result="b2" />
          <feOffset in="b2" dy={10} result="o2" />
          <feFlood floodColor="#030A24" floodOpacity={0.55} />
          <feComposite in2="o2" operator="in" result="s2" />
          <feMerge><feMergeNode in="s2" /><feMergeNode in="s" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <rect width={1280} height={720} fill="url(#field)" />
      <rect width={1280} height={720} filter="url(#mottle)" opacity={0.55} />

      {/* the ambition: a big star of light thrown across the floor */}
      <path d={star(cx, cy, 330, 92)} fill="#FFFFFF" opacity={0.25} filter="url(#soft)" />
      <path d={star(cx, cy, 330, 92)} fill="url(#starFill)" opacity={0.75} />
      <path d={star(cx, cy, 330, 92)} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />

      {/* the self-image box: far too small — its corners show round the orb that has outgrown it */}
      <rect x={cx - 100} y={cy - 100} width={200} height={200} rx={8} fill="#071334" opacity={0.8} filter="url(#hard)" />
      <rect x={cx - 100} y={cy - 100} width={200} height={200} rx={8} fill="none" stroke="#FFFFFF" strokeWidth={7} />
      {/* the orb: bigger than its box */}
      <ellipse cx={cx + 16} cy={cy + 22} rx={140} ry={134} fill="url(#shadow)" />
      <circle cx={cx} cy={cy} r={190} fill="url(#halo)" opacity={0.7} />
      <circle cx={cx} cy={cy} r={122} fill="url(#orbGlass)" filter="url(#hard)" />
      <circle cx={cx} cy={cy} r={122} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.75} />
      <ellipse cx={cx - 36} cy={cy - 42} rx={38} ry={24} fill="#FFFFFF" opacity={0.92} transform={`rotate(-32 ${cx - 36} ${cy - 42})`} />

      <rect width={1280} height={720} fill="url(#vig)" />

      {/* thick hand-drawn arrow from the right */}
      <g filter="url(#hard)" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M1075,318 C1068,428 975,515 772,522" strokeWidth={24} />
        <path d="M834,462 L766,523 L840,575" strokeWidth={24} />
      </g>

      {/* the title: huge, edge to edge */}
      <g filter="url(#hard)">
        <text x={640} y={178} textAnchor="middle" fontFamily={MARKER} fontSize={182} fill="#FFFFFF" textLength={1210} lengthAdjust="spacingAndGlyphs">WHY NOT YOU?</text>
      </g>

      <rect width={1280} height={720} filter="url(#grain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
    </svg>
  </AbsoluteFill>
);
