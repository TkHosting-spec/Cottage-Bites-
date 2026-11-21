import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import T from './timeline.json';
import {C, E, W} from './theme';
import {prog, tw} from './lib/anim';
import {Background, Dust, Grain, Vignette} from './lib/Atmosphere';
import {S1Opening} from './scenes/S1Opening';
import {S2Disappearing} from './scenes/S2Disappearing';
import {S3InvisibleCost} from './scenes/S3InvisibleCost';
import {S4TurningPoint} from './scenes/S4TurningPoint';
import {S5Accumulation} from './scenes/S5Accumulation';
import {S6Final} from './scenes/S6Final';

const SCAN = [588, 630]; // scene 2 → 3: a hairline scan prints the new frame

export const HoursProblem: React.FC = () => {
  const f = useCurrentFrame();
  const scan = tw(f, SCAN[0], SCAN[1], 0, 1, E.inOutSoft);
  const scanY = scan * 1920;
  const inScan = f >= SCAN[0] && f < SCAN[1];

  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Background f={f} />
      <Dust f={f} />

      {f < 246 && <S1Opening f={f} />}

      {f >= 246 && f < SCAN[1] && (
        <AbsoluteFill style={{clipPath: inScan ? `inset(${scanY}px 0 0 0)` : undefined}}>
          <S2Disappearing f={f} />
        </AbsoluteFill>
      )}

      {f >= SCAN[0] && f < 990 && (
        <AbsoluteFill style={{clipPath: inScan ? `inset(0 0 ${1920 - scanY}px 0)` : undefined}}>
          <S3InvisibleCost f={f} />
        </AbsoluteFill>
      )}

      {inScan && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: scanY - 1,
            width: W,
            height: 2,
            background: 'linear-gradient(90deg, rgba(240,224,128,0) 0%, rgba(251,241,194,0.95) 50%, rgba(240,224,128,0) 100%)',
            boxShadow: '0 0 24px rgba(240,224,128,0.7), 0 0 80px rgba(240,224,128,0.3)',
            opacity: Math.sin(scan * Math.PI) * 0.6 + 0.4,
          }}
        />
      )}

      {f >= 990 && f < 1410 && <S4TurningPoint f={f} />}
      {f >= 1410 && f < 1830 && <S5Accumulation f={f} />}
      {f >= 1830 && <S6Final f={f} />}

      <Vignette strength={0.7 + 0.08 * prog(f, 246, 520) - 0.08 * prog(f, 990, 1100)} />
      <Grain f={f} />

      <Audio src={staticFile('audio/hours-problem.wav')} />
    </AbsoluteFill>
  );
};

export const HOURS_DURATION = T.duration;
