import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';

/** 1280×720 thumbnail — WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE.
 *  Client inspo ("WHY NOT YOU"): huge, bold hand-lettered white words across the top, a vivid saturated studio backdrop,
 *  a top-down shot of one subject looking up, a fat hand-drawn arrow pointing at it.
 *  v2 (client: "bolder and lively, more like the inspo"): bright electric-blue backdrop instead of the inspo's red
 *  (house palette), a big glossy orb that literally bulges out of its too-small self-image frame (ambition exceeds the
 *  self-image), hard floor shadow, bouncy fattened lettering, thick arrow, a few sparkle stars at the edges. No figures.
 *  Render with --scale=2 and downsample for a supersampled 1280×720. */
const MARKER = '"PermanentMarker", sans-serif';
const cx = 600, cy = 500, R = 138, B = 124; // orb centre/radius, half-size of the frame (smaller than the orb)

const spark = (x: number, y: number, s: number) =>
  `M${x},${y - s} C${x + s * 0.12},${y - s * 0.12} ${x + s * 0.12},${y - s * 0.12} ${x + s},${y} C${x + s * 0.12},${y + s * 0.12} ${x + s * 0.12},${y + s * 0.12} ${x},${y + s} C${x - s * 0.12},${y + s * 0.12} ${x - s * 0.12},${y + s * 0.12} ${x - s},${y} C${x - s * 0.12},${y - s * 0.12} ${x - s * 0.12},${y - s * 0.12} ${x},${y - s}Z`;

const WORDS: {t: string; x: number; y: number; r: number; s: number}[] = [
  {t: 'WHY', x: 205, y: 176, r: -4, s: 150},
  {t: 'NOT', x: 590, y: 164, r: 2, s: 158},
  {t: 'YOU?', x: 1005, y: 180, r: -3, s: 170},
];

export const AmbitionThumb: React.FC = () => (
  <AbsoluteFill style={{background: '#0B1F52'}}>
    <style>{`@font-face{font-family:"PermanentMarker";src:url(${staticFile('fonts/permanent-marker.woff2')}) format("woff2");}`}</style>
    <svg viewBox="0 0 1280 720" width="100%" height="100%">
      <defs>
        {/* vivid lit backdrop: bright electric blue in the light, deep navy at the corners */}
        <radialGradient id="floor" cx="50%" cy="60%" r="78%">
          <stop offset={0} stopColor="#6FA2FF" />
          <stop offset={0.18} stopColor="#397DFF" />
          <stop offset={0.48} stopColor="#1E4FC4" />
          <stop offset={0.78} stopColor="#0F2A6E" />
          <stop offset={1} stopColor="#090B10" />
        </radialGradient>
        <filter id="mottle" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves={4} seed={31} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.07  0 0 0 0 0.2  0 0 0 1.5 -0.6" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves={2} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.8 -0.4" />
        </filter>
        <radialGradient id="orbGlass" cx="36%" cy="30%" r="78%">
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.2} stopColor="#E9EEF6" />
          <stop offset={0.5} stopColor="#8DB5FF" />
          <stop offset={0.78} stopColor="#397DFF" />
          <stop offset={1} stopColor="#0B1F52" />
        </radialGradient>
        <radialGradient id="rim" cx="50%" cy="50%" r="50%">
          <stop offset={0.82} stopColor="#FFFFFF" stopOpacity={0} />
          <stop offset={0.97} stopColor="#D9E3F2" stopOpacity={0.55} />
          <stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.6} />
          <stop offset={0.45} stopColor="#8DB5FF" stopOpacity={0.3} />
          <stop offset={1} stopColor="#8DB5FF" stopOpacity={0} />
        </radialGradient>
        <filter id="blur18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={18} /></filter>
        <filter id="blur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter>
        {/* bold sticker-style lettering: fattened white, crisp dark drop shadow */}
        <filter id="bold" x="-15%" y="-25%" width="130%" height="160%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={2.2} result="fat" />
          <feFlood floodColor="#FFFFFF" />
          <feComposite in2="fat" operator="in" result="white" />
          <feGaussianBlur in="fat" stdDeviation={5} result="sb" />
          <feOffset in="sb" dx={5} dy={9} result="so" />
          <feFlood floodColor="#050A1A" floodOpacity={0.7} />
          <feComposite in2="so" operator="in" result="shadow" />
          <feMerge><feMergeNode in="shadow" /><feMergeNode in="white" /></feMerge>
        </filter>
        <radialGradient id="vig" cx="50%" cy="58%" r="80%">
          <stop offset={0.6} stopColor="#090B10" stopOpacity={0} />
          <stop offset={1} stopColor="#090B10" stopOpacity={0.7} />
        </radialGradient>
      </defs>

      <rect width={1280} height={720} fill="url(#floor)" />
      <rect width={1280} height={720} filter="url(#mottle)" opacity={0.55} />

      {/* light burst behind the orb */}
      <g opacity={0.22} filter="url(#blur6)">
        {Array.from({length: 14}).map((_, i) => {
          const a = (i / 14) * Math.PI * 2 + 0.1, a2 = a + 0.09;
          return <path key={i} d={`M${cx},${cy} L${cx + Math.cos(a) * 900},${cy + Math.sin(a) * 900} L${cx + Math.cos(a2) * 900},${cy + Math.sin(a2) * 900}Z`} fill="#FFFFFF" />;
        })}
      </g>

      {/* the self-image frame on the floor: its shadow, then the frame */}
      <rect x={cx - B + 14} y={cy - B + 18} width={B * 2} height={B * 2} rx={16} fill="none" stroke="#050A1A" strokeWidth={12} opacity={0.35} filter="url(#blur6)" />
      <rect x={cx - B} y={cy - B} width={B * 2} height={B * 2} rx={16} fill="#0B0E14" fillOpacity={0.35} stroke="#FFFFFF" strokeWidth={13} />

      {/* the orb, too big for its frame, hard floor shadow down-right */}
      <ellipse cx={cx + 34} cy={cy + 40} rx={R * 1.02} ry={R * 0.98} fill="#050A1A" opacity={0.5} filter="url(#blur18)" />
      <circle cx={cx} cy={cy} r={R * 1.6} fill="url(#halo)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#orbGlass)" />
      <circle cx={cx} cy={cy} r={R} fill="url(#rim)" />
      <ellipse cx={cx - 46} cy={cy - 52} rx={46} ry={28} fill="#FFFFFF" opacity={0.95} transform={`rotate(-32 ${cx - 46} ${cy - 52})`} />
      <circle cx={cx + 52} cy={cy + 58} r={10} fill="#FFFFFF" opacity={0.55} />
      {/* sparkle stars, at the edges */}
      <g fill="#FFFFFF">
        <path d={spark(392, 336, 26)} opacity={0.95} />
        <path d={spark(812, 352, 18)} opacity={0.9} />
        <path d={spark(430, 640, 14)} opacity={0.8} />
        <path d={spark(1180, 600, 16)} opacity={0.7} />
        <path d={spark(90, 520, 18)} opacity={0.7} />
      </g>

      <rect width={1280} height={720} fill="url(#vig)" />

      {/* fat hand-drawn arrow from the right */}
      <g filter="url(#bold)" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M1090,312 C1092,420 1000,500 800,512" strokeWidth={22} />
        <path d="M858,452 L792,512 L862,566" strokeWidth={22} />
      </g>

      {/* the title, bouncy hand lettering */}
      <g filter="url(#bold)">
        {WORDS.map((w) => (
          <text key={w.t} x={w.x} y={w.y} textAnchor="middle" fontFamily={MARKER} fontSize={w.s} fill="#FFFFFF" transform={`rotate(${w.r} ${w.x} ${w.y})`}>{w.t}</text>
        ))}
      </g>

      <rect width={1280} height={720} filter="url(#grain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
    </svg>
  </AbsoluteFill>
);
