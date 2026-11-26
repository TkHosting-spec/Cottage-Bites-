import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Backdrop, C, Defs, H, HEAD, Vignette, W, clamp, out} from './kit';
import {S1, S2, S3, S4, S5, S6, S7} from './Scenes';

export const CT_DURATION = 70;

/** phrase captions: "|" = line break, *word* = emphasis (guide highlight marker) */
export const CAPS: [number, number, string][] = [
  [0.3, 2.4, '*Comfort* feels harmless.'],
  [2.4, 6.0, 'But the decisions that make|your life *easier today*'],
  [6.0, 8.9, 'can sometimes make|your *future harder.*'],
  [9.2, 11.7, 'You *postpone*|the difficult task.'],
  [11.7, 14.4, 'Avoid the|*uncomfortable conversation.*'],
  [14.4, 16.6, 'Choose another|*distraction*'],
  [16.6, 18.8, 'instead of doing|*what matters.*'],
  [19.2, 22.4, 'One decision doesn’t|define your future.'],
  [22.4, 25.6, 'But when the same decision|becomes a *pattern,*'],
  [25.6, 29.8, 'it starts shaping the|*direction* of your life.'],
  [30.2, 34.6, 'The problem is that comfort|rewards you *immediately,*'],
  [34.6, 37.6, 'while meaningful progress|often demands *effort*'],
  [37.6, 40.8, 'before you|*see the results.*'],
  [41.2, 43.6, 'Building a stronger future|means learning to tolerate'],
  [43.6, 45.6, '*temporary discomfort.*'],
  [45.6, 48.6, 'Doing the work when|it’s *inconvenient.*'],
  [48.6, 52.8, 'Making decisions|your *future self* will appreciate.'],
  [53.2, 56.4, 'You don’t have to change|everything *overnight.*'],
  [56.4, 60.0, 'Start by recognising where|*comfort is costing you* progress,'],
  [60.0, 62.8, 'then make a|*different choice.*'],
  [63.1, 66.4, 'Your future is shaped by|what you *repeatedly choose,*'],
  [66.4, 69.6, 'not what you|repeatedly *intend.*'],
];

const Caption: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find(([a, b]) => t >= a - 0.05 && t < b + 0.2);
  if (!cur) return null;
  const [a, b, txt] = cur;
  const inK = out(clamp((t - a + 0.05) / 0.32));
  const outK = clamp((t - b) / 0.2);
  const lines = txt.split('|');
  return (
    <div style={{position: 'absolute', top: 186, left: 60, right: 60, textAlign: 'center', fontFamily: HEAD, fontWeight: 400, fontSize: 60, lineHeight: 1.26, color: '#E9E5D8', letterSpacing: '0.005em',
      opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 22 - outK * 10}px)`, filter: `blur(${(1 - inK) * 6 + outK * 4}px)`}}>
      {lines.map((ln, i) => (
        <div key={i}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, j) => seg.startsWith('*')
            ? <span key={j} style={{color: C.head, padding: '0 0.04em 0.06em', backgroundImage: 'linear-gradient(90deg, #AE8625, #ECDB76 55%, #D2AC47)', backgroundPosition: '0 100%',
                backgroundSize: `${100 * out(clamp((t - a - 0.15) / 0.45))}% 4px`, backgroundRepeat: 'no-repeat'}}>{seg.slice(1, -1)}</span>
            : <span key={j}>{seg}</span>)}
        </div>
      ))}
    </div>
  );
};

const SCENES: [number, number, React.FC<{t: number}>][] = [
  [0, 9.15, S1], [8.85, 19.15, S2], [18.85, 30.15, S3], [29.95, 41.2, S4], [40.9, 53.25, S5], [52.95, 63.25, S6], [62.95, 70.01, S7],
];

export const ComfortTax: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        <Backdrop t={t} />
        {SCENES.map(([a, b, S], i) => {
          if (t < a || t > b) return null;
          const fin = i === 0 ? 1 : clamp((t - a) / 0.3);
          const fout = i === SCENES.length - 1 ? 1 : clamp((b - t) / 0.3);
          return <g key={i} opacity={Math.min(fin, fout)}><S t={t} /></g>;
        })}
        {/* header wash keeps captions clean over tall scenes, like the guide's dark page head */}
        <defs>
          <linearGradient id="fdHead" x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#1B1C1D" stopOpacity={0.97} /><stop offset={0.62} stopColor="#1B1C1D" stopOpacity={0.86} /><stop offset={1} stopColor="#1B1C1D" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={W} height={520} fill="url(#fdHead)" />
        <Vignette />
              </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('comfort/mix.wav')} />}
    </AbsoluteFill>
  );
};
