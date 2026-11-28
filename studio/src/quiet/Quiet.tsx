import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs, H, W, clamp, inOut} from './kit';
import * as S from './Shots';

export const QW_DURATION = 70;
type Shot = [number, React.FC<S.ShotProps>];
/** 20 shots, ~3.5 s each, aligned to the client's narration timestamps. */
export const SHOTS: Shot[] = [
  [0.0, S.Hook], [3.4, S.Display], [6.8, S.Vault],                 // 0–10   hook
  [10.0, S.TwoWorlds], [13.4, S.Scale], [16.6, S.Rings],           // 10–20  contrast
  [20.0, S.Xray], [23.4, S.Spotlight], [26.7, S.Meters],           // 20–30  illusion
  [30.0, S.Surface], [32.8, S.Strata], [35.6, S.Network], [38.3, S.Deflect], // 30–41 foundation
  [41.0, S.CoinFlip], [44.6, S.Question], [48.2, S.Blueprint],     // 41–52  shift
  [52.0, S.Fork], [55.7, S.Spark], [59.3, S.Compound],             // 52–63  consequences
  [63.0, S.Final],                                                 // 63–70  final
];
const TR = 0.5;

export const Quiet: React.FC<{withAudio?: boolean; audio?: string}> = ({withAudio = true, audio = 'quiet/mix.wav'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t) i--;
  const start = SHOTS[i][0], end = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : QW_DURATION;
  const Cur = SHOTS[i][1];
  const k = i === 0 ? 1 : inOut(clamp((t - start) / TR));
  const Prev = i > 0 && k < 1 ? SHOTS[i - 1][1] : null;
  const pStart = i > 0 ? SHOTS[i - 1][0] : 0;
  const endFade = clamp((t - 69.1) / 0.85);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        {Prev && <g opacity={1}><Prev u={t - pStart} d={start - pStart + TR} t={t} /></g>}
        <g opacity={k} transform={i === 0 ? undefined : `translate(${W / 2} ${H / 2}) scale(${1.04 - 0.04 * k}) translate(${-W / 2} ${-H / 2})`}>
          <Cur u={t - start} d={end - start} t={t} />
        </g>
        <rect width={W} height={H} fill="url(#qVig)" />
        <rect width={W} height={H} fill={C.bg} opacity={endFade} />
      </svg>
      {withAudio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
