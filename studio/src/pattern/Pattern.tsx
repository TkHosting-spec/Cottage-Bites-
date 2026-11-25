import React from 'react';
import T from './timeline.json';
import {kf, p} from '../firsthour/lib';
import {Cap, Engine, Sheet, Shot} from '../shorts/Engine';
import {C, TITLE, WIDE} from './kit';
import {PScenesA} from './PScenesA';
import {PScenesB} from './PScenesB';

/**
 * WHY YOU KEEP SELF-SABOTAGING YOURSELF — THE PATTERN YOU KEEP REPEATING. Illustrated shots in the guide's charcoal / mist-grey
 * mountain language, with its single warm note (the sunset sun) reserved for intention, choice and kept promises.
 * HUD: PATTERN REPEATED ×n climbs through the cycle; after the break it becomes PROMISES KEPT.
 */
const SC = {...PScenesA, ...PScenesB};
const SH = T.shots as Shot[];
const CAPS = T.captions as Cap[];

const Hud: React.FC<{t: number; i: number}> = ({t}) => {
  const hide = (t > 7.5 && t < 9.0) || t > 66.6;
  const o = (hide ? 0 : 1) * p(t, 0.4, 0.9);
  const broken = t >= 41;
  const rep = Math.round(kf(t, [0, 9, 19, 30, 41], [1, 3, 6, 8, 23], (x) => x));
  const keptN = Math.round(kf(t, [41, 53, 63], [0, 4, 21], (x) => x));
  return (
    <div style={{position: 'absolute', top: 88, left: 60, right: 60, opacity: o, display: 'flex', alignItems: 'center', gap: 18, padding: '16px 28px', borderRadius: 10,
      background: 'rgba(25,23,23,0.78)', border: `2px solid ${C.edge}`}}>
      <div style={{fontFamily: WIDE, fontStretch: '125%', fontWeight: 600, fontSize: 20, letterSpacing: 3, color: C.grey}}>{broken ? 'PROMISES KEPT' : 'PATTERN REPEATED'}</div>
      <div style={{flex: 1}} />
      <div style={{fontFamily: TITLE, fontWeight: 700, fontSize: 34, color: broken ? C.sun2 : C.light}}>{broken ? keptN : `×${rep}`}</div>
    </div>
  );
};

export const Pattern: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => (
  <Engine SC={SC} SH={SH} caps={CAPS} Hud={Hud} bg={C.char} fadeC={C.char}
    cap={{font: WIDE, weight: 700, stretch: '125%', size: [78, 54], bg: 'rgba(25,23,23,0.92)', fg: C.light, accBg: C.light, accFg: C.char, radius: 10}}
    flash={`radial-gradient(circle at 50% 50%, #FFFFFF 0%, ${C.mist} 50%, ${C.m1} 100%)`}
    grade="linear-gradient(180deg, rgba(255,226,170,0.08) 0%, transparent 45%, rgba(41,44,53,0.2) 100%)"
    vignette="radial-gradient(ellipse 90% 72% at 50% 46%, transparent 55%, rgba(12,11,12,0.5) 100%)"
    audio={withAudio ? 'audio/pattern.wav' : undefined} />
);
export const PatternSheet: React.FC = () => <Sheet SC={SC} SH={SH} />;
