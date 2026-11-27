import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Defs, FONT, H, W, clamp, out} from './kit';
import {Alarm, Bedroom, Book, Carry, Checklist, City, Clock, Desk, Domino, Flatlay, Fork, Meter, Path, Perfect, Phone, Questions, Scale, Shield, Split, Timeline, Type, Week} from './Pieces';

export const TN_DURATION = 70;
type S = [number, (k: number, t: number) => React.ReactNode];
const H24 = (h: number, m = 0) => h * 60 + m;

/** ~95 shots, a new visual every 0.6–1.2 s. [start, render(localProgress, t)] — each shot ends where the next begins. */
const SHOTS: S[] = [
  // 0–9 · Your morning might be going wrong long before your alarm even rings.
  [0.0, (k, t) => <City k={k} t={t} ph0={0} ph1={0.35} zoom={1.0} pan={-60} />],
  [1.0, (k, t) => <Clock k={k} t={t} from={H24(18, 40)} to={H24(19, 50)} tilt={-8} />],
  [1.8, (k, t) => <City k={k} t={t} ph0={0.35} ph1={0.6} zoom={1.5} pan={80} horizon={1500} street />],
  [2.6, (k, t) => <City k={k} t={t} ph0={0.6} ph1={1} zoom={1.1} pan={-40} />],
  [3.4, (k, t) => <Bedroom k={k} t={t} lamp={0.6} screen={1} moon={0.6} zoom={1.0} />],
  [4.2, (k, t) => <Clock k={k} t={t} from={H24(23, 12)} to={H24(23, 58)} digital />],
  [5.0, (k, t) => <Phone k={k} t={t} mode="scroll" time="23:59" />],
  [5.8, (k, t) => <Alarm k={k} t={t} time="06:30" />],
  [6.6, (k, t) => <Flatlay k={k} t={t} order={0} zoom={1.1} rot={-6} />],
  [7.4, (k, t) => <Type k={k} t={t} word="LONG BEFORE" size={150} />],
  [8.2, (k, t) => <Clock k={k} t={t} from={H24(0, 10)} to={H24(0, 40)} zoom={1.35} tilt={10} />],
  // 9–19 · You stay up without a plan. Scroll endlessly. Leave everything until tomorrow, then wonder why your mornings feel chaotic.
  [9.0, (k, t) => <Bedroom k={k} t={t} lamp={0.3} screen={1} moon={0.5} zoom={1.3} cx={480} />],
  [9.8, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['', '', '']} done={0} blank />],
  [10.6, (k, t) => <Clock k={k} t={t} from={H24(0, 20)} to={H24(0, 55)} digital />],
  [11.4, (k, t) => <Phone k={k} t={t} mode="scroll" time="00:56" tilt={4} />],
  [12.2, (k, t) => <Phone k={k} t={t} mode="notif" time="01:08" n0={12} n1={47} tilt={-10} />],
  [13.0, (k, t) => <Clock k={k} t={t} from={H24(1, 10)} to={H24(1, 40)} tilt={-14} zoom={1.2} />],
  [13.8, (k, t) => <Carry k={k} t={t} labels={['Pack bag', 'Reply email', 'Pick outfit']} />],
  [14.6, (k, t) => <Type k={k} t={t} word="LATER." size={220} />],
  [15.4, (k, t) => <City k={k} t={t} ph0={1} ph1={1.8} zoom={1.15} pan={60} />],
  [16.2, (k, t) => <Alarm k={k} t={t} ring time="06:30" />],
  [17.0, (k, t) => <Flatlay k={k} t={t} order={0} zoom={1.25} rot={8} />],
  [17.8, (k, t) => <Questions k={k} t={t} list={['Where are my keys?', 'What do I wear?', 'What first?']} />],
  // 19–30 · But every unfinished decision you carry into the morning creates another opportunity to hesitate, become distracted or lose momentum.
  [19.0, (k, t) => <Carry k={k} t={t} labels={['What to wear', 'What to eat', 'What first', 'Where are keys']} />],
  [19.8, (k, t) => <Carry k={k} t={t} labels={['Unfinished', 'Undecided']} heavy={1} />],
  [20.6, (k, t) => <Timeline k={k} t={t} mode="travel" />],
  [21.4, (k, t) => <Questions k={k} t={t} list={['Shirt?', 'Breakfast?', 'Emails first?', 'Gym or not?']} />],
  [22.2, (k, t) => <Fork k={k} t={t} q="What do I wear?" options={['Blue', 'Grey', 'Black']} />],
  [23.0, (k, t) => <Fork k={k} t={t} q="What do I eat?" options={['Toast', 'Eggs', 'Skip']} />],
  [23.8, (k, t) => <Fork k={k} t={t} q="What do I do first?" options={['Email', 'Plan', 'Work']} />],
  [24.6, (k, t) => <Type k={k} t={t} word="HESITATE" size={190} />],
  [25.4, (k, t) => <Phone k={k} t={t} mode="notif" time="08:14" n0={3} n1={19} tilt={8} />],
  [26.2, (k, t) => <Type k={k} t={t} word="DISTRACTED" size={170} />],
  [27.0, (k, t) => <Meter k={k} t={t} label="MOMENTUM" from={80} to={22} />],
  [27.8, (k, t) => <Clock k={k} t={t} from={H24(9, 10)} to={H24(9, 42)} digital tilt={-6} />],
  [28.6, (k, t) => <Type k={k} t={t} word="MOMENTUM" strike size={180} />],
  [29.4, (k, t) => <Clock k={k} t={t} from={H24(9, 40)} to={H24(21, 30) - 1440} zoom={1.1} warm />],
  // 30–41 · Prepare before you sleep. Decide your priorities. Organise what you need. Give yourself a clear starting point for the next day.
  [30.0, (k, t) => <Bedroom k={k} t={t} lamp={1} moon={0.7} zoom={1.0} />],
  [30.8, (k, t) => <Type k={k} t={t} word="PREPARE" warm size={210} />],
  [31.6, (k, t) => <City k={k} t={t} ph0={0.85} ph1={1} zoom={1.3} pan={-80} street />],
  [32.4, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['Finish proposal', 'Call Sam at 10', 'Gym at 6pm']} done={0.6 * k} />],
  [33.2, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['Finish proposal', 'Call Sam at 10', 'Gym at 6pm']} done={0.6 + k * 1.1} zoom={1.12} tilt={1} />],
  [34.0, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['Finish proposal', 'Call Sam at 10', 'Gym at 6pm']} done={1.7 + k * 1.3} zoom={1.25} tilt={-3} />],
  [34.8, (k, t) => <Flatlay k={k} t={t} order={k * 0.4} count={6} />],
  [35.6, (k, t) => <Flatlay k={k} t={t} order={0.4 + k * 0.35} count={6} zoom={1.15} rot={4} />],
  [36.4, (k, t) => <Flatlay k={k} t={t} order={0.75 + k * 0.25} count={6} zoom={1.05} rot={-3} />],
  [37.2, (k, t) => <Desk k={k} t={t} tidy={k} />],
  [38.0, (k, t) => <Desk k={k} t={t} tidy={1} />],
  [38.8, (k, t) => <Timeline k={k} t={t} mode="start" />],
  [39.6, (k, t) => <Path k={k} t={t} flag />],
  // 41–53 · Create an evening routine that helps you wind down, protect your sleep and make tomorrow easier to begin.
  [41.0, (k, t) => <Timeline k={k} t={t} mode="routine" />],
  [41.8, (k, t) => <Bedroom k={k} t={t} lamp={1 - k * 0.5} moon={0.8} zoom={1.25} cx={360} />],
  [42.6, (k, t) => <Phone k={k} t={t} mode="down" time="21:30" />],
  [43.4, (k, t) => <Phone k={k} t={t} mode="dim" time="21:34" tilt={0} />],
  [44.2, (k, t) => <Book k={k} t={t} />],
  [45.0, (k, t) => <Type k={k} t={t} word="WIND DOWN" warm size={170} bg="#1A1214" />],
  [45.8, (k, t) => <Shield k={k} t={t} />],
  [46.6, (k, t) => <Meter k={k} t={t} label="SLEEP" from={0} to={8} warm unit=" h" />],
  [47.4, (k, t) => <Week k={k} t={t} />],
  [48.2, (k, t) => <Bedroom k={k} t={t} lamp={0.5 - k * 0.5} moon={1} zoom={1.05} />],
  [49.0, (k, t) => <City k={k} t={t} ph0={1} ph1={1} zoom={1.2} pan={40} />],
  [49.8, (k, t) => <Clock k={k} t={t} from={H24(5, 58)} to={H24(6, 30)} warm digital />],
  [50.6, (k, t) => <Phone k={k} t={t} mode="drawer" time="06:30" tilt={0} />],
  [51.4, (k, t) => <City k={k} t={t} ph0={1.4} ph1={1.85} zoom={1.05} pan={-50} />],
  [52.2, (k, t) => <Type k={k} t={t} word="EASIER" warm size={220} />],
  // 53–63 · You don't need a perfect morning. You need to stop making tomorrow harder through the choices you make tonight.
  [53.0, (k, t) => <Perfect k={k} t={t} />],
  [54.0, (k, t) => <Type k={k} t={t} word="PERFECT" strike size={200} />],
  [54.8, (k, t) => <Split k={k} t={t} />],
  [55.8, (k, t) => <Scale k={k} t={t} tip={-14} left="Scroll till 1am" right="Tomorrow" />],
  [56.6, (k, t) => <Scale k={k} t={t} tip={0} left="5-min plan" right="Tomorrow" />],
  [57.4, (k, t) => <Domino k={k} t={t} />],
  [58.4, (k, t) => <Type k={k} t={t} word="HARDER" strike size={220} />],
  [59.2, (k, t) => <Carry k={k} t={t} labels={['Decided', 'Packed', 'Planned']} />],
  [60.0, (k, t) => <Flatlay k={k} t={t} order={1} zoom={1.2} rot={5} />],
  [60.8, (k, t) => <Bedroom k={k} t={t} lamp={0.4 * (1 - k)} moon={1} zoom={1.15} cx={640} />],
  [61.6, (k, t) => <Clock k={k} t={t} from={H24(22, 20)} to={H24(22, 30)} warm zoom={1.2} />],
  [62.3, (k, t) => <Type k={k} t={t} word="TONIGHT" warm size={210} />],
  // 63–70 · Win tomorrow before it begins. Prepare tonight, then wake with intention.
  [63.0, (k, t) => <City k={k} t={t} ph0={1} ph1={1.5} zoom={1.1} pan={60} />],
  [63.8, (k, t) => <Checklist k={k} t={t} title="Tomorrow" items={['Finish proposal', 'Call Sam at 10', 'Gym at 6pm']} done={3} zoom={1.1} tilt={2} />],
  [64.6, (k, t) => <City k={k} t={t} ph0={1.5} ph1={1.9} zoom={1.35} pan={-60} street />],
  [65.4, (k, t) => <Alarm k={k} t={t} ring gentle time="06:30" />],
  [66.2, (k, t) => <Bedroom k={k} t={t} lamp={0} dawn={0.4 + k * 0.6} zoom={1.1} cx={640} />],
  [67.0, (k, t) => <Path k={k} t={t} />],
  [67.8, (k, t) => <City k={k} t={t} ph0={1.8} ph1={1.95} zoom={1.25} pan={-40} street />],
  [68.7, (k, t) => <City k={k} t={t} ph0={1.95} ph1={2} zoom={1.0} pan={30} />],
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
  const TR = 0.14;
  const u = clamp((t - a) / TR);
  const dir = i % 2 ? 1 : -1;
  const prev = i > 0 && u < 1 ? SHOTS[i - 1] : null;
  const ease = out(u);
  return (
    <AbsoluteFill style={{background: C.char}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Defs />
        {prev && <g transform={`translate(${-dir * ease * 260} 0)`} opacity={1 - ease}>{prev[1](1, t)}</g>}
        <g transform={i === 0 ? undefined : `translate(${dir * (1 - ease) * 220} 0)`} opacity={i === 0 ? 1 : 0.35 + 0.65 * ease}>{SHOTS[i][1](k, t)}</g>
        {i === SHOTS.length - 1 && <rect width={W} height={H} fill="#FFF3E0" opacity={clamp((t - 68.6) / 1.4) * 0.22} />}
        <rect width={W} height={480} fill="url(#tnHead)" />
      </svg>
      <Caption t={t} />
      {withAudio && <Audio src={staticFile('tonight/mix.wav')} />}
    </AbsoluteFill>
  );
};
