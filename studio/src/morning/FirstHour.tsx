import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Grain} from './lib';
import {Scene1} from './S1';
import {Scene2} from './S2';
import {Scene3} from './S3';
import {Scene4} from './S4';
import {Scene5} from './S5';
import {Scene6} from './S6';
import {C} from './theme';

export const FirstHour: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps; // every value is a continuous function of time → genuinely native 120 fps
  return (
    <AbsoluteFill style={{background: C.char, overflow: 'hidden'}}>
      <Scene1 t={t} />
      <Scene2 t={t} />
      <Scene3 t={t} />
      <Scene4 t={t} />
      <Scene5 t={t} />
      <Scene6 t={t} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)'}} />
      <Grain t={t} />
      {withAudio && <Audio src={staticFile('audio/first-hour.wav')} />}
    </AbsoluteFill>
  );
};
