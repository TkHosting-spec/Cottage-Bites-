import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Backdrop, C, Defs, H, HEAD, W, clamp, out} from './kit';
import {S1, S2, S3} from './ScenesA';
import {S4, S5, S6, S7} from './ScenesB';

export const FD_DURATION = 70;

/** phrase captions: "|" = line break, *word* = emphasis (guide highlight marker) */
export const CAPS: [number, number, string][] = [
  [0.3, 3.8, 'Your first online *dollar*|probably won’t come from'],
  [3.82, 5.94, 'building a|*massive business.*'],
  [5.96, 8.13, 'It can start|with something'],
  [8.15, 9.38, '*surprisingly simple.*'],
  [9.4, 12.76, 'Find a *problem*|someone has.'],
  [12.78, 14.81, 'Something they|*struggle* with,'],
  [14.83, 16.49, '*waste time* doing,'],
  [16.51, 19.18, 'or would appreciate|*help* solving.'],
  [19.2, 21.03, 'Then use|*free AI tools*'],
  [21.05, 23.62, 'to help you create|*something useful.*'],
  [23.64, 25.41, 'A simple *design,*'],
  [25.43, 27.14, 'a digital *resource,*'],
  [27.16, 29.05, 'a piece of *content*'],
  [29.07, 30.75, 'or a *service.*'],
  [30.77, 33.97, 'But creating something|*isn’t enough.*'],
  [33.99, 36.2, 'You need to *show it*|to people'],
  [36.22, 38.57, 'who might actually|*benefit* from it.'],
  [41.12, 43.33, 'Listen to their|*feedback.*'],
  [43.35, 45.68, '*Improve* what|you’ve made.'],
  [45.7, 48.37, 'Make it *easier*|to understand,'],
  [48.39, 49.95, '*more useful*'],
  [49.97, 52.74, 'and *worth paying for.*'],
  [53.12, 55.55, 'Your first dollar|isn’t about'],
  [55.57, 57.4, 'becoming|*rich overnight.*'],
  [57.42, 60.09, 'It’s *proof* that you’ve|created something valuable'],
  [60.12, 63.17, 'enough for someone to|*exchange* money for.'],
  [63.19, 65.23, '*Start small.*'],
  [65.25, 67.64, 'Solve a|*real problem.*'],
  [67.66, 69.95, 'Give someone|a *reason to pay.*'],
];

const Caption: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find(([a, b]) => t >= a - 0.05 && t < b + 0.2);
  if (!cur) return null;
  const [a, b, txt] = cur;
  const inK = out(clamp((t - a + 0.05) / 0.32));
  const outK = clamp((t - b) / 0.2);
  const lines = txt.split('|');
  return (
    <div style={{position: 'absolute', top: 186, left: 60, right: 60, textAlign: 'center', fontFamily: HEAD, fontWeight: 500, fontSize: 62, lineHeight: 1.22, color: '#55565B', letterSpacing: '-0.005em',
      opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 22 - outK * 10}px)`, filter: `blur(${(1 - inK) * 6 + outK * 4}px)`}}>
      {lines.map((ln, i) => (
        <div key={i}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, j) => seg.startsWith('*')
            ? <span key={j} style={{color: C.vio2, fontWeight: 600, padding: '0 0.12em', backgroundImage: `linear-gradient(transparent 58%, ${C.lav} 58%, ${C.lav} 92%, transparent 92%)`,
                backgroundSize: `${100 * out(clamp((t - a - 0.15) / 0.45))}% 100%`, backgroundRepeat: 'no-repeat'}}>{seg.slice(1, -1)}</span>
            : <span key={j}>{seg}</span>)}
        </div>
      ))}
    </div>
  );
};

const SCENES: [number, number, React.FC<{t: number}>][] = [
  [0, 9.15, S1], [8.85, 19.15, S2], [18.85, 30.15, S3], [29.95, 41.2, S4], [40.9, 53.35, S5], [53.0, 63.25, S6], [62.95, 70.01, S7],
];

export const FirstDollar: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        <Backdrop t={t} />
        {SCENES.map(([a, b, S], i) => {
          if (t < a || t > b) return null;
          const fin = i === 0 ? 1 : clamp((t - a) / 0.3);
          const fout = i === SCENES.length - 1 ? 1 : clamp((b - t) / 0.3);
          return <g key={i} opacity={Math.min(fin, fout)}><S t={t} /></g>;
        })}
        {/* header wash keeps captions clean over tall scenes, like the guide's white page head */}
        <defs>
          <linearGradient id="fdHead" x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.96} /><stop offset={0.62} stopColor="#FFFFFF" stopOpacity={0.88} /><stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={W} height={520} fill="url(#fdHead)" />
        {/* end: quiet settle */}
        <rect width={W} height={H} fill={C.paper} opacity={clamp((t - 69.55) / 0.45) * 0.0} />
      </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('firstdollar/mix.wav')} />}
    </AbsoluteFill>
  );
};
