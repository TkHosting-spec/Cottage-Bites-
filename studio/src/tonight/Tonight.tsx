import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs, FONT, H, W, clamp, out} from './kit';
import {Alarm, Bedroom, Book, Carry, Checklist, City, Clock, Desk, Domino, Flatlay, Fork, Meter, Path, Perfect, Phone, Questions, Scale, Shield, Split, Timeline, Type, Week} from './Pieces';

export const TN_DURATION = 70;
type S = [number, (k: number, t: number) => React.ReactNode];
const H24 = (h: number, m = 0) => h * 60 + m;

/** ~27 shots of ~2.5–3.5 s (client: give viewers time to read each idea). [start, render(localProgress, t)] — each shot ends where the next begins. */
const SHOTS: S[] = [
  // 0–9 · Your morning might be going wrong long before your alarm even rings.
  [0.0, (k, t) => <City k={k} t={t} ph0={0} ph1={0.9} zoom={1.05} pan={-90} street />],
  [3.0, (k, t) => <Bedroom k={k} t={t} lamp={0.6} screen={1} moon={0.6} zoom={1.0} cx={500} />],
  [6.0, (k, t) => <Alarm k={k} t={t} time="06:30" />],
  // 9–19 · You stay up without a plan. Scroll endlessly. Leave everything until tomorrow, then wonder why your mornings feel chaotic.
  [9.0, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['', '', '']} done={0} blank />],
  [11.4, (k, t) => <Phone k={k} t={t} mode="notif" time="01:08" n0={12} n1={47} tilt={-6} />],
  [13.6, (k, t) => <Carry k={k} t={t} labels={['Pack bag', 'Reply email', 'Pick outfit']} />],
  [15.8, (k, t) => <Questions k={k} t={t} list={['Where are my keys?', 'What do I wear?', 'What first?']} />],
  // 19–30 · But every unfinished decision you carry into the morning creates another opportunity to hesitate, become distracted or lose momentum.
  [19.0, (k, t) => <Carry k={k} t={t} labels={['What to wear', 'What to eat', 'What first', 'Where are keys']} heavy={1} />],
  [22.0, (k, t) => <Fork k={k} t={t} q="What do I wear?" options={['Blue', 'Grey', 'Black']} />],
  [24.5, (k, t) => <Phone k={k} t={t} mode="notif" time="08:14" n0={3} n1={19} tilt={6} />],
  [26.6, (k, t) => <Meter k={k} t={t} label="MOMENTUM" from={80} to={18} />],
  // 30–41 · Prepare before you sleep. Decide your priorities. Organise what you need. Give yourself a clear starting point for the next day.
  [30.0, (k, t) => <Clock k={k} t={t} from={H24(21, 0)} to={H24(21, 30)} warm zoom={1.05} />],
  [32.4, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['Finish proposal', 'Call Sam at 10', 'Gym at 6pm']} done={k * 3.2} zoom={1.05} />],
  [34.8, (k, t) => <Flatlay k={k} t={t} order={k * 1.05} count={6} zoom={1.05} rot={-2} />],
  [37.2, (k, t) => <Desk k={k} t={t} tidy={Math.min(1, k * 1.6)} />],
  // 41–53 · Create an evening routine that helps you wind down, protect your sleep and make tomorrow easier to begin.
  [40.8, (k, t) => <Timeline k={k} t={t} mode="routine" />],
  [44.2, (k, t) => <Phone k={k} t={t} mode="down" time="21:30" />],
  [46.2, (k, t) => <Shield k={k} t={t} />],
  [48.6, (k, t) => <Week k={k} t={t} />],
  [50.8, (k, t) => <City k={k} t={t} ph0={1.2} ph1={1.85} zoom={1.05} pan={-50} />],
  // 53–63 · You don't need a perfect morning. You need to stop making tomorrow harder through the choices you make tonight.
  [53.0, (k, t) => <Perfect k={k} t={t} />],
  [55.6, (k, t) => <Scale k={k} t={t} tip={-14} left="Scroll till 1am" right="Tomorrow" />],
  [58.6, (k, t) => <Domino k={k} t={t} />],
  [61.0, (k, t) => <Bedroom k={k} t={t} lamp={0.5 * (1 - k)} moon={1} zoom={1.1} cx={620} />],
  // 63–70 · Win tomorrow before it begins. Prepare tonight, then wake with intention.
  [63.0, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['Finish proposal', 'Call Sam at 10', 'Gym at 6pm']} done={3} zoom={1.08} tilt={1} />],
  [65.6, (k, t) => <Bedroom k={k} t={t} lamp={0} dawn={0.3 + k * 0.7} zoom={1.1} cx={640} />],
  [68.0, (k, t) => <City k={k} t={t} ph0={1.85} ph1={2} zoom={1.0} pan={30} />],
];

export const CAPS: [number, number, string][] = [
  [0.3, 4.4, 'Your morning might be|going *wrong*'],
  [4.4, 8.9, 'long before your|*alarm* even rings.'],
  [9.2, 11.4, 'You stay up|*without a plan.*'],
  [11.4, 13.4, '*Scroll* endlessly.'],
  [13.4, 15.6, 'Leave everything|until *tomorrow,*'],
  [15.6, 18.8, 'then wonder why your|mornings feel *chaotic.*'],
  [19.2, 22.0, 'But every *unfinished decision*'],
  [22.0, 24.6, 'you carry into the morning|creates another opportunity'],
  [24.6, 26.4, 'to *hesitate,*'],
  [26.4, 28.2, 'become *distracted*'],
  [28.2, 29.8, 'or *lose momentum.*'],
  [30.2, 32.4, '*Prepare* before you sleep.'],
  [32.4, 34.8, 'Decide your *priorities.*'],
  [34.8, 37.2, '*Organise* what you need.'],
  [37.2, 40.8, 'Give yourself a clear|*starting point* for the next day.'],
  [41.2, 44.4, 'Create an *evening routine*|that helps you'],
  [44.4, 46.0, '*wind down,*'],
  [46.0, 48.6, '*protect your sleep*'],
  [48.6, 52.8, 'and make tomorrow|*easier to begin.*'],
  [53.2, 55.6, 'You don’t need a|*perfect* morning.'],
  [55.6, 59.2, 'You need to stop making|tomorrow *harder*'],
  [59.2, 62.8, 'through the choices|you make *tonight.*'],
  [63.1, 65.6, '*Win tomorrow*|before it begins.'],
  [65.6, 69.6, 'Prepare tonight, then|*wake with intention.*'],
];

const Caption: React.FC<{t: number}> = ({t}) => {
  const cur = CAPS.find(([a, b]) => t >= a - 0.05 && t < b + 0.15);
  if (!cur) return null;
  const [a, b, txt] = cur;
  const inK = out(clamp((t - a + 0.05) / 0.25));
  const outK = clamp((t - b) / 0.15);
  return (
    <div style={{position: 'absolute', top: 150, left: 50, right: 50, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 64, lineHeight: 1.16, color: C.white, letterSpacing: '-0.01em', textTransform: 'none',
      textShadow: '0 4px 24px rgba(0,0,0,0.55)', opacity: inK * (1 - outK), transform: `translateY(${(1 - inK) * 18 - outK * 8}px)`}}>
      {txt.split('|').map((ln, i) => (
        <div key={i}>
          {ln.split(/(\*[^*]+\*)/).filter(Boolean).map((seg, j) => seg.startsWith('*')
            ? <span key={j} style={{background: `linear-gradient(100deg, ${C.amber} 0%, ${C.orange} 45%, ${C.pink} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', fontWeight: 800}}>{seg.slice(1, -1)}</span>
            : <span key={j}>{seg}</span>)}
        </div>
      ))}
    </div>
  );
};

export const Tonight: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SHOTS.length - 1;
  while (i > 0 && SHOTS[i][0] > t) i--;
  const a = SHOTS[i][0];
  const b = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : TN_DURATION;
  const k = clamp((t - a) / (b - a));
  // whip transition: the new shot slides in fast (alternating direction) with a short overlap of the old one
  const TR = 0.4;
  const u = clamp((t - a) / TR);
  const dir = i % 2 ? 1 : -1;
  const prev = i > 0 && u < 1 ? SHOTS[i - 1] : null;
  const ease = out(u);
  return (
    <AbsoluteFill style={{background: C.char}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        {prev && <g opacity={1}>{prev[1](1, t)}</g>}
        <g transform={i === 0 ? undefined : `translate(${dir * (1 - ease) * 40} 0)`} opacity={i === 0 ? 1 : ease}>{SHOTS[i][1](k, t)}</g>
        {i === SHOTS.length - 1 && <rect width={W} height={H} fill="#FFF3E0" opacity={clamp((t - 68.8) / 1.2) * 0.18} />}
        <rect width={W} height={480} fill="url(#tnHead)" />
      </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('tonight/mix.wav')} />}
    </AbsoluteFill>
  );
};
