import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs, FONT, H, Page, W, clamp, out} from './kit';
import {S1, S2, S3, S4, S5, S6, S7} from './Scenes';

export const BG_DURATION = 70;

/** phrase captions from the exact script: "|" = line break, *word* = emphasis (guide blue) */
export const CAPS: [number, number, string][] = [
  [0.3, 4.2, 'One of the biggest things|*holding you back*'],
  [4.2, 8.9, 'might be your unwillingness|to *look inexperienced.*'],
  [9.2, 12.4, 'You want to start something new,|but you *hesitate.*'],
  [12.4, 14.2, 'What if you *fail?*'],
  [14.2, 16.4, 'What if *people notice?*'],
  [16.4, 18.8, 'What if you’re simply|*not good enough?*'],
  [19.2, 22.6, 'So you wait until|you feel *more prepared.*'],
  [22.6, 26.4, 'But the experience that would|make you *confident*'],
  [26.4, 29.8, 'can only come from|*actually beginning.*'],
  [30.2, 33.6, 'Every skilled person|was once a *beginner.*'],
  [33.6, 36.4, 'Every ability you admire|was *developed*'],
  [36.4, 38.6, 'through *mistakes,*|*repetition*'],
  [38.6, 40.8, 'and uncomfortable|*first attempts.*'],
  [41.2, 44.6, 'Stop treating mistakes|as proof that you *lack ability.*'],
  [44.6, 46.8, 'Treat them as *information.*'],
  [46.8, 49.2, '*Adjust, practise*'],
  [49.2, 52.8, 'and give yourself|*permission to improve.*'],
  [53.2, 56.6, 'You don’t need to be|*impressive* when you start.'],
  [56.6, 59.8, 'You need to be willing to|remain a *beginner*'],
  [59.8, 62.8, 'long enough to become|*capable.*'],
  [63.1, 65.2, '*Let yourself learn.*'],
  [65.2, 69.6, 'Confidence grows when you|*stop being afraid to begin.*'],
];

const Caption: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find(([a, b]) => t >= a - 0.05 && t < b + 0.2);
  if (!cur) return null;
  const [a, b, txt] = cur;
  const inK = out(clamp((t - a + 0.05) / 0.32));
  const outK = clamp((t - b) / 0.2);
  return (
    <div style={{position: 'absolute', top: 176, left: 56, right: 56, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 60, lineHeight: 1.2, color: C.navy, letterSpacing: '-0.015em',
      opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 22 - outK * 10}px)`, filter: `blur(${(1 - inK) * 6 + outK * 4}px)`}}>
      {txt.split('|').map((ln, i) => (
        <div key={i}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, j) => seg.startsWith('*')
            ? <span key={j} style={{background: `linear-gradient(100deg, ${C.b2} 0%, ${C.b3} 60%, #3D92E0 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 800, paddingBottom: '0.08em'}}>{seg.slice(1, -1)}</span>
            : <span key={j}>{seg}</span>)}
        </div>
      ))}
    </div>
  );
};

const SCENES: [number, number, React.FC<{t: number}>][] = [
  [0, 9.15, S1], [8.85, 19.15, S2], [18.85, 30.15, S3], [29.95, 41.2, S4], [40.9, 53.25, S5], [52.95, 63.25, S6], [62.95, 70.01, S7],
];

export const Beginner: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // the page dims while doubt grows, then clears
  const dim = t < 9 ? 0.02 : t < 19.2 ? 0.02 + clamp((t - 12) / 6) * 0.07 : t < 27 ? 0.06 : 0.0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        <Page t={t} />
        {SCENES.map(([a, b, S], i) => {
          if (t < a || t > b) return null;
          const fin = i === 0 ? 1 : clamp((t - a) / 0.3);
          const fout = i === SCENES.length - 1 ? 1 : clamp((b - t) / 0.3);
          return <g key={i} opacity={Math.min(fin, fout)}><S t={t} /></g>;
        })}
        <rect width={W} height={H} fill={C.navy} opacity={dim} />
        <rect width={W} height={500} fill="url(#bgHead)" />
      </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('beginner/mix.wav')} />}
    </AbsoluteFill>
  );
};
