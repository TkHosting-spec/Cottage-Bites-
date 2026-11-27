import React from 'react';
import {AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {GlobalDefs} from './kit';
import {ShotView4} from './Documentary4';

/** QC contact sheet: shots [from, from+40) at 60 % of their length, 5 columns of 384×216 */
export const Sheet4: React.FC<{from?: number}> = ({from = 0}) => (
  <AbsoluteFill style={{background: '#111'}}>
    <GlobalDefs />
    {(TL.shots as any[]).slice(from, from + 40).map((s, j) => (
      <div key={j} style={{position: 'absolute', left: (j % 5) * 384, top: Math.floor(j / 5) * 216, width: 1920, height: 1080, transform: 'scale(0.2)', transformOrigin: '0 0', overflow: 'hidden'}}>
        <ShotView4 s={s} i={from + j} t={s.t0 + (s.t1 - s.t0) * 0.6} />
      </div>
    ))}
  </AbsoluteFill>
);
