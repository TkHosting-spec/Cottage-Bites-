import React from 'react';
import {AbsoluteFill} from 'remotion';
import TL from './timeline.json';
import {GlobalDefs} from './kit';
import {ShotView3} from './Documentary3';

/** QC contact sheet: shots [from, from+110) at 55 % of their length, 10 columns of 240×135 */
export const Sheet3: React.FC<{from?: number}> = ({from = 0}) => (
  <AbsoluteFill style={{background: '#111'}}>
    <GlobalDefs />
    {(TL.shots as any[]).slice(from, from + 110).map((s, j) => (
      <div key={j} style={{position: 'absolute', left: (j % 10) * 240, top: Math.floor(j / 10) * 135, width: 1920, height: 1080, transform: 'scale(0.125)', transformOrigin: '0 0', overflow: 'hidden'}}>
        <ShotView3 s={s} i={from + j} t={s.t0 + (s.t1 - s.t0) * 0.55} />
      </div>
    ))}
  </AbsoluteFill>
);
