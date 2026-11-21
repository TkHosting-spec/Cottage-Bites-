import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Corridor} from './Corridor';
import {Evidence} from './Evidence';
import {Overlay} from './Overlay';
import {kf} from './motion';
import T from './timeline.json';

const Grain: React.FC<{t: number}> = ({t}) => {
  const k = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity: 0.18, pointerEvents: 'none', overflow: 'hidden'}}>
      <Img src={staticFile(`grain/g${k % 8}.png`)} style={{position: 'absolute', left: -Math.floor(random(`kx${k}`) * 120), top: -Math.floor(random(`ky${k}`) * 120), width: 1320, height: 2160}} />
    </AbsoluteFill>
  );
};

export const ConfidenceLoop: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps; // all motion is a continuous function of time → native 120 fps
  // restriction vignette in the hesitation scenes; open and clear by the end
  const vig = kf(t, [0, 9, 20, 23.6, 26, 34, 60, 64.4, 70], [0.34, 0.4, 0.46, 0.55, 0.18, 0.1, 0.1, 0.06, 0.06]);
  const flash = t >= T.s3.snap ? Math.exp(-(t - T.s3.snap) / 0.18) : 0;
  const cross = t >= T.s6.cross ? Math.exp(-(t - T.s6.cross) / 0.6) : 0;
  return (
    <AbsoluteFill style={{background: '#E8EEF5'}}>
      <Corridor t={t} />
      <Evidence t={t} />
      <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 75% 62% at 50% 48%, rgba(8,24,80,0) 45%, rgba(8,24,80,${vig * 0.6}) 85%, rgba(8,24,80,${vig}) 100%)`}} />
      <Overlay t={t} />
      {flash > 0.01 && <AbsoluteFill style={{background: '#FFFFFF', opacity: flash * 0.75}} />}
      {cross > 0.01 && <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 42%, rgba(255,240,222,1) 0%, rgba(255,250,244,0.6) 50%, rgba(255,255,255,0) 100%)', opacity: cross}} />}
      <Grain t={t} />
      {withAudio && <Audio src={staticFile('audio/confidence-loop.wav')} />}
    </AbsoluteFill>
  );
};
