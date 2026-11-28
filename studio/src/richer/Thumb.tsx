import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Defs, Moon, SERIF, SANS} from '../quiet/kit';
import {Stars} from './Scenes';

/** 1280×720 thumbnail: "EARNING MORE. STILL BROKE?" — rising salary bars vs a flat, drained balance line. Brand palette. */
export const RicherThumb: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <svg viewBox="0 0 1920 1080" width="100%" height="100%">
      <Defs />
      <defs>
        <radialGradient id="tg" cx="72%" cy="40%" r="60%"><stop offset={0} stopColor="#1A2C5C" /><stop offset={1} stopColor={C.bg} /></radialGradient>
        <linearGradient id="tb" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue3} /></linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#tg)" />
      <Stars t={2} n={70} o={0.7} />
      <Moon x={1000} y={170} r={46} o={0.7} />
      {/* rising salary bars */}
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 200 + i * 120, x = 1120 + i * 150;
        return <g key={i}><rect x={x} y={900 - h} width={110} height={h} rx={10} fill="url(#tb)" opacity={0.35 + i * 0.13} /><text x={x + 55} y={880 - h} fontFamily={SANS} fontWeight={700} fontSize={34} fill={C.blue2} textAnchor="middle">£{[30, 38, 45, 53, 60][i]}k</text></g>;
      })}
      {/* flat balance line, glowing */}
      <polyline points="1080,860 1260,850 1420,866 1580,846 1760,858 1880,852" fill="none" stroke="#FFFFFF" strokeWidth={10} filter="url(#qSoft)" />
      <text x={1880} y={830} fontFamily={SANS} fontWeight={800} fontSize={32} letterSpacing={6} fill={C.silver} textAnchor="end">YOUR BALANCE</text>
      {/* headline */}
      <text x={100} y={400} fontFamily={SANS} fontWeight={800} fontSize={150} letterSpacing={-2} fill={C.white}>EARNING</text>
      <text x={100} y={560} fontFamily={SANS} fontWeight={800} fontSize={150} letterSpacing={-2} fill={C.white}>MORE.</text>
      <rect x={86} y={620} width={1040} height={190} rx={10} fill={C.blue} />
      <text x={115} y={762} fontFamily={SANS} fontWeight={800} fontSize={150} letterSpacing={-2} fill={C.white}>STILL BROKE?</text>
      <text x={104} y={910} fontFamily={SERIF} fontSize={52} fill={C.blue2}>Income isn't wealth.</text>
    </svg>
  </AbsoluteFill>
);
