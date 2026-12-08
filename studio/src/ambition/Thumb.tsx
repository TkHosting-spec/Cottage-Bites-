import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';

/** 1280×720 thumbnail — WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE.
 *  Client inspo ("WHY NOT YOU"): huge hand-lettered white words across the top, a top-down shot of one small subject
 *  looking up from a mottled spotlit floor, a hand-drawn arrow pointing at it.
 *  Our version: house palette (electric-blue spotlight instead of red), no figures — the doc's orb, boxed in by a
 *  too-small self-image frame, while its own light throws a giant star (the ambition) across the floor.
 *  Render with --scale=2 and downsample for a supersampled 1280×720. */
const BG = '#090B10';
const MARKER = '"PermanentMarker", sans-serif';
const cx = 610, cy = 468;

const star = (x: number, y: number, R: number, r: number) => {
  const p: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 4, rr = i % 2 ? r : R;
    p.push(`${i ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return p.join(' ') + 'Z';
};

export const AmbitionThumb: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <style>{`@font-face{font-family:"PermanentMarker";src:url(${staticFile('fonts/permanent-marker.woff2')}) format("woff2");}`}</style>
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        <radialGradient id="floor" cx="48%" cy="62%" r="70%">
          <stop offset={0} stopColor="#2457C9" />
          <stop offset={0.22} stopColor="#163A8C" />
          <stop offset={0.5} stopColor="#0F1A38" />
          <stop offset={0.8} stopColor="#0B0E14" />
          <stop offset={1} stopColor={BG} />
        </radialGradient>
        <filter id="mottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves={4} seed={23} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.71  0 0 0 0 1  0 0 0 1.6 -0.62" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.8 -0.4" />
        </filter>
        <radialGradient id="vig" cx="50%" cy="55%" r="75%">
          <stop offset={0.55} stopColor={BG} stopOpacity={0} />
          <stop offset={1} stopColor={BG} stopOpacity={0.85} />
        </radialGradient>
        <radialGradient id="starFill" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#8DB5FF" stopOpacity={0.55} />
          <stop offset={0.45} stopColor="#397DFF" stopOpacity={0.22} />
          <stop offset={1} stopColor="#397DFF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="orbGlass" cx="38%" cy="32%" r="75%">
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.25} stopColor="#DCE8FF" />
          <stop offset={0.6} stopColor="#5C93FF" />
          <stop offset={0.9} stopColor="#1F4FB8" />
          <stop offset={1} stopColor="#0B1F52" />
        </radialGradient>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#8DB5FF" stopOpacity={0.9} />
          <stop offset={0.4} stopColor="#397DFF" stopOpacity={0.35} />
          <stop offset={1} stopColor="#397DFF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#000" stopOpacity={0.75} />
          <stop offset={1} stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter>
        <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={6} result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="textShadow" x="-10%" y="-20%" width="120%" height="150%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={7} result="b" />
          <feOffset in="b" dy={6} result="o" />
          <feFlood floodColor="#03050A" floodOpacity={0.85} />
          <feComposite in2="o" operator="in" result="s" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={14} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.71  0 0 0 0 1  0 0 0 0.45 0" result="gl" />
          <feMerge><feMergeNode in="s" /><feMergeNode in="gl" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* spotlit, mottled floor seen from above */}
      <rect width={1280} height={720} fill="url(#floor)" />
      <rect width={1280} height={720} filter="url(#mottle)" opacity={0.13} style={{mixBlendMode: 'screen'}} />

      {/* the ambition: a giant star of light the orb throws across the floor */}
      <path d={star(cx, cy, 285, 84)} fill="#397DFF" opacity={0.35} filter="url(#soft)" />
      <path d={star(cx, cy, 285, 84)} fill="url(#starFill)" />
      <path d={star(cx, cy, 285, 84)} fill="none" stroke="#8DB5FF" strokeWidth={2.5} opacity={0.6} />
      <path d={star(cx, cy, 285, 84)} fill="none" stroke="#8DB5FF" strokeWidth={10} opacity={0.25} filter="url(#soft)" />

      {/* the self-image: a frame on the floor, too small for it */}
      <rect x={cx - 96} y={cy - 96} width={192} height={192} rx={14} fill="#0B0E14" fillOpacity={0.45} stroke="#E9EEF6" strokeWidth={4} opacity={0.9} />
      <rect x={cx - 96} y={cy - 96} width={192} height={192} rx={14} fill="none" stroke="#8DB5FF" strokeWidth={10} opacity={0.25} filter="url(#soft)" />

      {/* the orb, from above, looking up at us */}
      <ellipse cx={cx + 10} cy={cy + 14} rx={98} ry={94} fill="url(#shadow)" />
      <circle cx={cx} cy={cy} r={150} fill="url(#halo)" opacity={0.75} />
      <circle cx={cx} cy={cy} r={84} fill="url(#orbGlass)" />
      <circle cx={cx} cy={cy} r={84} fill="none" stroke="#FFFFFF" strokeWidth={1.5} opacity={0.5} />
      <ellipse cx={cx - 27} cy={cy - 31} rx={28} ry={18} fill="#FFFFFF" opacity={0.85} transform={`rotate(-30 ${cx - 27} ${cy - 31})`} />

      {/* hand-drawn arrow from the right, pointing at the orb */}
      <g filter="url(#textShadow)" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M1050,338 C1040,430 950,505 782,512" strokeWidth={15} />
        <path d="M828,466 L776,513 L834,552" strokeWidth={15} />
      </g>

      <rect width={1280} height={720} fill="url(#vig)" />
      {/* the title, hand-lettered */}
      <g filter="url(#textShadow)">
        <text x={640} y={168} textAnchor="middle" fontFamily={MARKER} fontSize={156} fill="#FFFFFF" letterSpacing={4} textLength={1150} lengthAdjust="spacingAndGlyphs">WHY NOT YOU?</text>
      </g>

      <rect width={1280} height={720} filter="url(#grain)" opacity={0.08} style={{mixBlendMode: 'overlay'}} />
    </svg>
  </AbsoluteFill>
);
