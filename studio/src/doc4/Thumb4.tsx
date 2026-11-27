import React from 'react';
import {AbsoluteFill} from 'remotion';

/** YouTube thumbnail 1280×720 — Confidence Accelerator identity: navy, royal blue, pale-blue, Plus Jakarta Sans.
 * Concept: a small self-mark stands before a mirror whose reflection is larger and brighter — who you believe you are. */
export const Thumb4: React.FC = () => (
  <AbsoluteFill style={{background: '#06143A'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720">
      <defs>
        <radialGradient id="tb" cx={0.72} cy={0.42} r={0.7}><stop offset={0} stopColor="#0E3A8A" /><stop offset={0.55} stopColor="#081B48" /><stop offset={1} stopColor="#030B24" /></radialGradient>
        <radialGradient id="glow"><stop offset={0} stopColor="#84C1FA" stopOpacity={0.75} /><stop offset={1} stopColor="#84C1FA" stopOpacity={0} /></radialGradient>
        <radialGradient id="self" cx={0.38} cy={0.32} r={0.75}><stop offset={0} stopColor="#5AA8F0" /><stop offset={0.55} stopColor="#086FCF" /><stop offset={1} stopColor="#064B8C" /></radialGradient>
        <linearGradient id="frame" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#CEE6FD" /><stop offset={0.5} stopColor="#84C1FA" /><stop offset={1} stopColor="#086FCF" /></linearGradient>
        <linearGradient id="glass" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#0B2A66" /><stop offset={1} stopColor="#06143A" /></linearGradient>
        <linearGradient id="txt" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#CEE6FD" /><stop offset={1} stopColor="#84C1FA" /></linearGradient>
      </defs>
      <rect width={1280} height={720} fill="url(#tb)" />
      {/* mirror */}
      <g transform="translate(930 360)">
        <rect x={-210} y={-310} width={420} height={620} rx={210} fill="url(#glass)" stroke="url(#frame)" strokeWidth={12} />
        <circle cy={-10} r={230} fill="url(#glow)" />
        <circle cy={-10} r={110} fill="url(#self)" />
        <circle cx={-34} cy={-46} r={30} fill="#FFFFFF" opacity={0.35} />
        <path d="M -150 -240 Q -120 -270 -80 -280" stroke="#FFFFFF" strokeWidth={6} opacity={0.35} fill="none" strokeLinecap="round" />
      </g>
      {/* the person in front: small, real */}
      <ellipse cx={700} cy={640} rx={40} ry={9} fill="#000" opacity={0.4} />
      <circle cx={700} cy={598} r={38} fill="url(#self)" />
      <circle cx={688} cy={586} r={10} fill="#FFFFFF" opacity={0.35} />
      {/* text */}
      <text x={70} y={250} fontFamily='"Plus Jakarta Sans", sans-serif' fontWeight={800} fontSize={104} fill="#FFFFFF" letterSpacing={-3}>WHO DO</text>
      <text x={70} y={360} fontFamily='"Plus Jakarta Sans", sans-serif' fontWeight={800} fontSize={104} fill="#FFFFFF" letterSpacing={-3}>YOU BELIEVE</text>
      <text x={70} y={470} fontFamily='"Plus Jakarta Sans", sans-serif' fontWeight={800} fontSize={104} fill="url(#txt)" letterSpacing={-3}>YOU ARE?</text>
      <rect x={74} y={510} width={160} height={8} rx={4} fill="#086FCF" />
    </svg>
  </AbsoluteFill>
);
