import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SHOTS, ShotView} from './ZeroDecision';

/** QC contact sheet: every shot at 60% of its length, 11 × 7 grid */
export const ZeroDecisionSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#111'}}>
    {SHOTS.map((s, i) => (
      <div key={i} style={{position: 'absolute', left: (i % 11) * 216, top: Math.floor(i / 11) * 384, width: 1080, height: 1920, transform: 'scale(0.2)', transformOrigin: '0 0', overflow: 'hidden'}}>
        <ShotView s={s} i={i} t={s.t0 + (s.t1 - s.t0) * 0.6} />
      </div>
    ))}
  </AbsoluteFill>
);
