import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs, FONT, H, W, clamp, out} from './kit';
import {Beam, Board, Chat, Counter, DND, Day, Desktop, Doc, Funnel, Inbox, Ledger, Meters, Myth, Results, Split, Sunset, Tabs, Target, Toasts, Type} from './Pieces';

export const BZ_DURATION = 70;
type S = [number, (k: number, t: number) => React.ReactNode];

/** ~28 shots of ~2–3.5 s (client: give viewers time to read each idea). [start, render(localProgress, t)] — each shot ends where the next begins. */
const SHOTS: S[] = [
  // 0–9 · You can spend an entire day being busy and still accomplish absolutely nothing that matters.
  [0.0, (k, t) => <Desktop k={k} t={t} n0={1} n1={8} />],
  [3.0, (k, t) => <Day k={k} t={t} mode="frag" />],
  [6.0, (k, t) => <Meters k={k} t={t} act={96} prog={3} />],
  // 9–19 · Answering messages. Checking notifications. Switching between tasks. Constantly reacting to things that demand your attention.
  [9.0, (k, t) => <Chat k={k} t={t} />],
  [10.9, (k, t) => <Toasts k={k} t={t} list={['Slack|@you in #team', 'Mail|Re: Re: Re: update', 'Calendar|Moved to 3pm', 'Sam|you there?', 'News|Breaking']} phone />],
  [12.8, (k, t) => <Counter k={k} t={t} label="TASK SWITCHES TODAY" from={40} to={147} />],
  [15.0, (k, t) => <Board k={k} t={t} mode="busy" />],
  [17.0, (k, t) => <Beam k={k} t={t} focus={0} />],
  // 19–30 · It feels productive because you're always doing something. But activity without direction is just another form of distraction.
  [19.0, (k, t) => <Meters k={k} t={t} act={98} prog={0} />],
  [22.2, (k, t) => <Desktop k={k} t={t} n0={6} n1={9} rot={-4} zoom={1.15} />],
  [24.6, (k, t) => <Target k={k} t={t} focus={0} label="ATTENTION, SCATTERED" />],
  [27.4, (k, t) => <Split k={k} t={t} />],
  // 30–41 · Real productivity begins when you identify the work that actually matters and give it your undivided attention.
  [30.0, (k, t) => <Funnel k={k} t={t} />],
  [33.2, (k, t) => <Target k={k} t={t} focus={0.4 + k * 0.6} label="WHAT MATTERS" />],
  [36.6, (k, t) => <Beam k={k} t={t} focus={Math.min(1, k * 1.6)} />],
  [38.8, (k, t) => <Doc k={k} t={t} p0={0} p1={0.2} />],
  // 41–53 · Choose your priorities. Remove unnecessary interruptions. Stop switching between tasks and give yourself the space to finish what you start.
  [41.0, (k, t) => <Board k={k} t={t} mode="focus" />],
  [42.8, (k, t) => <DND k={k} t={t} />],
  [45.2, (k, t) => <Counter k={k} t={t} label="TASK SWITCHES" from={147} to={2} c={C.peach} />],
  [47.8, (k, t) => <Doc k={k} t={t} p0={0.2} p1={1} />],
  [50.8, (k, t) => <Board k={k} t={t} mode="done" />],
  // 53–63 · You don't need a longer day or another complicated productivity system. You need to use your attention more deliberately.
  [53.0, (k, t) => <Myth k={k} t={t} kind="day" />],
  [55.0, (k, t) => <Myth k={k} t={t} kind="system" />],
  [57.6, (k, t) => <Beam k={k} t={t} focus={1} />],
  [60.2, (k, t) => <Day k={k} t={t} mode="block" />],
  // 63–70 · Stop measuring productivity by how busy you are. Measure it by what you actually accomplish.
  [63.0, (k, t) => <Ledger k={k} t={t} />],
  [66.0, (k, t) => <Results k={k} t={t} n={3} />],
  [68.2, (k, t) => <Sunset k={k} t={t} rise={0.5} />],
];

export const CAPS: [number, number, string][] = [
  [0.3, 4.4, 'You can spend an entire day|being *busy*'],
  [4.4, 8.9, 'and still accomplish absolutely|*nothing that matters.*'],
  [9.2, 10.9, '*Answering* messages.'],
  [10.9, 12.8, '*Checking* notifications.'],
  [12.8, 15.0, '*Switching* between tasks.'],
  [15.0, 18.8, 'Constantly *reacting* to things|that demand your attention.'],
  [19.2, 22.2, 'It feels *productive*'],
  [22.2, 24.6, 'because you’re always|doing something.'],
  [24.6, 27.4, 'But activity|*without direction*'],
  [27.4, 29.8, 'is just another form|of *distraction.*'],
  [30.2, 33.2, '*Real productivity* begins'],
  [33.2, 36.6, 'when you identify the work|that *actually matters*'],
  [36.6, 40.8, 'and give it your|*undivided attention.*'],
  [41.2, 42.8, 'Choose your *priorities.*'],
  [42.8, 45.2, 'Remove unnecessary|*interruptions.*'],
  [45.2, 47.8, 'Stop *switching* between tasks'],
  [47.8, 52.8, 'and give yourself the space|to *finish what you start.*'],
  [53.2, 55.0, 'You don’t need a|*longer day*'],
  [55.0, 57.6, 'or another complicated|*productivity system.*'],
  [57.6, 62.8, 'You need to use your attention|*more deliberately.*'],
  [63.1, 66.0, 'Stop measuring productivity|by how *busy* you are.'],
  [66.0, 69.6, 'Measure it by what you|*actually accomplish.*'],
];

const Caption: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find(([a, b]) => t >= a - 0.05 && t < b + 0.15);
  if (!cur) return null;
  const [a, b, txt] = cur;
  const inK = out(clamp((t - a + 0.05) / 0.25));
  const outK = clamp((t - b) / 0.15);
  return (
    <div style={{position: 'absolute', top: 150, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 60, lineHeight: 1.16, color: C.head, letterSpacing: '-0.01em', textTransform: 'none',
      textShadow: '0 4px 24px rgba(0,0,0,0.6)', opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 18 - outK * 8}px)`}}>
      {txt.split('|').map((ln, i) => (
        <div key={i}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, j) => seg.startsWith('*')
            ? <span key={j} style={{background: `linear-gradient(100deg, ${C.head} 0%, ${C.pink2} 55%, ${C.pink} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 800}}>{seg.slice(1, -1)}</span>
            : <span key={j}>{seg}</span>)}
        </div>
      ))}
    </div>
  );
};

export const Busy: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t) i--;
  const a = SHOTS[i][0];
  const b = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : BZ_DURATION;
  const k = clamp((t - a) / (b - a));
  // whip transition: the new shot slides in fast (alternating direction) with a short overlap of the old one
  const TR = 0.4;
  const u = clamp((t - a) / TR);
  const dir = i % 2 ? 1 : -1;
  const prev = i > 0 && u < 1 ? SHOTS[i - 1] : null;
  const ease = out(u);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        {prev && <g opacity={1}>{prev[1](1, t)}</g>}
        <g transform={i === 0 ? undefined : `translate(${dir * (1 - ease) * 40} 0)`} opacity={i === 0 ? 1 : ease}>{SHOTS[i][1](k, t)}</g>
        {i === SHOTS.length - 1 && <rect width={W} height={H} fill={C.peach} opacity={clamp((t - 68.8) / 1.2) * 0.12} />}
        <rect width={W} height={480} fill="url(#bzHead)" />
      </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('busy/mix.wav')} />}
    </AbsoluteFill>
  );
};
