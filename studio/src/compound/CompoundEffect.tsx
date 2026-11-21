import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Aurora, Grain, Ground, Motes, Vignette} from './Atmos';
import {World} from './World';
import {Overlay} from './Overlay';
import {kf} from './world';

export const CompoundEffect: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps; // everything is driven by continuous time
  const aurora = kf(t, [49.5, 52, 58, 61, 63.5, 70], [0, 0.6, 1, 0.9, 0.35, 0.3]);
  const up = kf(t, [0, 9, 21, 35, 48, 50, 56, 61, 70], [0.6, 0.9, 1.6, 0.4, 0.3, 2.2, 1.0, 0.6, 0.5]);
  return (
    <AbsoluteFill style={{background: '#02040D'}}>
      <Ground t={t} />
      <Aurora t={t} k={aurora} />
      <Motes t={t} up={up} />
      <World t={t} />
      <Overlay t={t} />
      <Vignette />
      <Grain t={t} />
      {withAudio && <Audio src={staticFile('audio/compound-effect.wav')} />}
    </AbsoluteFill>
  );
};
