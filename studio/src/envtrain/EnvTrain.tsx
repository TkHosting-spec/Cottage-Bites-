import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Backdrop, C, Defs, H, HEAD, Vignette, W, clamp, out} from './kit';
import {SA, SB, SC, SD, SE, SF} from './Scenes';

export const ET_DURATION = 70;

/** phrase captions: "|" = line break, *word* = emphasis (guide highlight marker) */
export const CAPS: [number, number, string][] = [
  [0.3, 4.6, 'Your environment is|*influencing your behaviour*'],
  [4.6, 8.9, 'more than you|probably *realise.*'],
  [9.2, 11.4, 'The *phone* beside your bed.'],
  [11.4, 13.6, 'The *snacks* within reach.'],
  [13.6, 16.2, 'The *distractions*|waiting on your desk.'],
  [16.2, 18.8, 'Each one makes certain|decisions *easier.*'],
  [19.2, 22.2, 'And when a behaviour|becomes *convenient,*'],
  [22.2, 25.4, 'you’re more likely|to *repeat it.*'],
  [25.4, 29.8, 'That’s why relying entirely|on *willpower* can be exhausting.'],
  [30.2, 32.6, 'Instead of constantly|fighting your surroundings,'],
  [32.6, 34.8, 'start *designing them.*'],
  [34.8, 37.8, 'Make useful habits|*easier to begin*'],
  [37.8, 40.8, 'and unnecessary distractions|*harder to access.*'],
  [41.2, 43.8, '*Prepare* your workspace.'],
  [43.8, 47.6, 'Keep the tools you need|*nearby.*'],
  [47.6, 50.2, '*Remove the interruptions*|that repeatedly pull you away'],
  [50.2, 52.8, 'from *what matters.*'],
  [53.2, 56.2, 'Small environmental changes|can *reduce friction,*'],
  [56.2, 58.8, '*support consistency*'],
  [58.8, 62.8, 'and make the actions you want|to repeat feel *more natural.*'],
  [63.1, 65.6, 'Don’t just work|on your habits.'],
  [65.6, 69.6, 'Build an environment that|*helps them survive.*'],
];

const Caption: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find(([a, b]) => t >= a - 0.05 && t < b + 0.2);
  if (!cur) return null;
  const [a, b, txt] = cur;
  const inK = out(clamp((t - a + 0.05) / 0.32));
  const outK = clamp((t - b) / 0.2);
  const lines = txt.split('|');
  return (
    <div style={{position: 'absolute', top: 186, left: 60, right: 60, textAlign: 'center', fontFamily: HEAD, fontWeight: 700, fontSize: 62, lineHeight: 1.22, color: '#F2FFF9', letterSpacing: '-0.005em',
      opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 22 - outK * 10}px)`, filter: `blur(${(1 - inK) * 6 + outK * 4}px)`}}>
      {lines.map((ln, i) => (
        <div key={i}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, j) => seg.startsWith('*')
            ? <span key={j} style={{color: '#062A22', padding: '0 0.14em', borderRadius: 6, backgroundImage: 'linear-gradient(90deg, #2FD99A, #2FD99A)', backgroundPosition: '0 0', boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone',
                backgroundSize: `${100 * out(clamp((t - a - 0.15) / 0.45))}% 100%`, backgroundRepeat: 'no-repeat'}}>{seg.slice(1, -1)}</span>
            : <span key={j}>{seg}</span>)}
        </div>
      ))}
    </div>
  );
};

const SCENES: [number, number, React.FC<{t: number}>][] = [
  [0, 19.15, SA], [18.85, 30.15, SB], [29.95, 41.2, SC], [40.9, 53.25, SD], [52.95, 63.25, SE], [62.95, 70.01, SF],
];

export const EnvTrain: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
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
            <stop offset={0} stopColor="#070514" stopOpacity={0.96} /><stop offset={0.62} stopColor="#070514" stopOpacity={0.82} /><stop offset={1} stopColor="#070514" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect width={W} height={520} fill="url(#fdHead)" />
        <Vignette />
              </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('envtrain/mix.wav')} />}
    </AbsoluteFill>
  );
};
