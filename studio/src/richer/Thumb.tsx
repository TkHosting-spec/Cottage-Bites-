import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {C, hash, range} from '../quiet/kit';

/**
 * 1280×720 thumbnail. Inspired by the "blindfold" thumbnail pattern: one close-up object filling the frame, a fabric
 * band wrapped across it carrying short hand-lettered text, shallow-focus background. Here the object is a thick stack of
 * (generic, non-real) banknotes and the band is a brand Electric Blue money strap: "EARNING MORE. STILL BROKE?".
 * No human figures (project rule). Brand palette.
 */
const MARKER = '"PermanentMarker", "Raleway", sans-serif';

const Note: React.FC<{y: number; o?: number}> = ({y, o = 1}) => (
  <g opacity={o}>
    <rect x={330} y={y} width={1260} height={600} rx={18} fill="url(#note)" stroke="#9FB3D6" strokeWidth={3} />
    <rect x={356} y={y + 26} width={1208} height={548} rx={10} fill="none" stroke="#7F95BE" strokeWidth={2} opacity={0.7} />
    {range(26).map((i) => <path key={i} d={`M356,${y + 60 + i * 19} C700,${y + 20 + i * 19} 1200,${y + 100 + i * 19} 1564,${y + 50 + i * 19}`} fill="none" stroke="#8EA4CC" strokeWidth={1.4} opacity={0.35} />)}
    <circle cx={1360} cy={y + 300} r={150} fill="none" stroke="#7F95BE" strokeWidth={3} opacity={0.6} />
    <circle cx={1360} cy={y + 300} r={118} fill="none" stroke="#7F95BE" strokeWidth={2} opacity={0.5} />
    <text x={420} y={y + 140} fontFamily='"Prata", serif' fontSize={110} fill="#5D739E">£50</text>
    <text x={1490} y={y + 540} fontFamily='"Prata", serif' fontSize={80} fill="#5D739E" textAnchor="end">50</text>
  </g>
);

export const RicherThumb: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <style>{`@font-face{font-family:"PermanentMarker";src:url(${staticFile('fonts/permanent-marker.woff2')}) format("woff2");}`}</style>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <defs>
        <radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset={0} stopColor="#1B2A4E" /><stop offset={1} stopColor="#070A11" /></radialGradient>
        <linearGradient id="note" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#EAF1FC" /><stop offset={0.55} stopColor="#C9D6EC" /><stop offset={1} stopColor="#A9BBDA" /></linearGradient>
        <linearGradient id="edge" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#C9D6EC" /><stop offset={1} stopColor="#6E82A8" /></linearGradient>
        <linearGradient id="band" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#173C9A" /><stop offset={0.12} stopColor={C.blue} /><stop offset={0.5} stopColor="#4A8BFF" />
          <stop offset={0.88} stopColor="#2A63D8" /><stop offset={1} stopColor="#102C74" />
        </linearGradient>
        <filter id="fabric" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9 0.05" numOctaves={3} seed={4} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 0" result="a" />
          <feComposite in="a" in2="SourceGraphic" operator="in" result="t" />
          <feBlend in="SourceGraphic" in2="t" mode="multiply" />
        </filter>
        <filter id="bokeh"><feGaussianBlur stdDeviation={14} /></filter>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx={0} dy={30} stdDeviation={30} floodColor="#000" floodOpacity={0.7} /></filter>
        <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={9} /><feDisplacementMap in="SourceGraphic" scale={3} /></filter>
        <radialGradient id="vig" cx="50%" cy="48%" r="72%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.75} /></radialGradient>
        <linearGradient id="rim" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.blue2} stopOpacity={0.5} /><stop offset={0.3} stopColor={C.blue2} stopOpacity={0} /><stop offset={0.75} stopColor="#fff" stopOpacity={0} /><stop offset={1} stopColor="#fff" stopOpacity={0.25} /></linearGradient>
      </defs>

      {/* shallow-focus background: blurred bokeh */}
      <rect width={1920} height={1080} fill="url(#bg)" />
      <g filter="url(#bokeh)">
        {range(26).map((i) => <circle key={i} cx={hash(i * 3.3) * 1920} cy={hash(i * 5.1) * 1080} r={20 + hash(i * 7) * 60} fill={i % 3 ? C.blue : C.blue2} opacity={0.12 + hash(i) * 0.22} />)}
      </g>

      {/* the stack: one tilted object filling the frame */}
      <g transform="rotate(-4 960 560)" filter="url(#shadow)">
        {/* thickness: note edges */}
        <path d="M330,300 L330,900 Q330,920 350,920 L1570,920 Q1590,920 1590,900 L1590,300 Z" fill="url(#edge)" />
        {range(34).map((i) => <line key={i} x1={334} y1={318 + i * 18} x2={1586} y2={318 + i * 18} stroke="#5B6E95" strokeWidth={1.4} opacity={0.5} />)}
        <Note y={230} o={0.9} />
        <Note y={190} />
        {/* rim light */}
        <rect x={330} y={190} width={1260} height={730} rx={18} fill="url(#rim)" />

        {/* the strap, wrapped across with a slight bulge */}
        <g filter="url(#shadow)">
          <path d="M290,330 C700,300 1220,300 1630,330 L1630,700 C1220,672 700,672 290,700 Z" fill="url(#band)" filter="url(#fabric)" />
          <path d="M290,330 C700,300 1220,300 1630,330" fill="none" stroke="#0C2260" strokeWidth={6} opacity={0.6} />
          <path d="M290,700 C700,672 1220,672 1630,700" fill="none" stroke="#0C2260" strokeWidth={6} opacity={0.6} />
          {/* fold shadows at the ends where it wraps round the stack */}
          <rect x={290} y={300} width={60} height={420} fill="#081A4D" opacity={0.45} />
          <rect x={1570} y={300} width={60} height={420} fill="#081A4D" opacity={0.45} />
        </g>
        {/* hand-lettered text */}
        <g filter="url(#ink)" fontFamily={MARKER} fill="#FFFFFF" textAnchor="middle">
          <text x={960} y={478} fontSize={128} letterSpacing={4}>EARNING MORE.</text>
          <text x={960} y={636} fontSize={150} letterSpacing={6}>STILL BROKE?</text>
        </g>
      </g>
      <rect width={1920} height={1080} fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);
