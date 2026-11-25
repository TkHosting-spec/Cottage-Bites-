import React from 'react';
import T from './timeline.json';
import {kf, p} from '../firsthour/lib';
import {Cap, Engine, Sheet, Shot} from '../shorts/Engine';
import {BODY, C, HEAD} from './kit';
import {KScenesA} from './KScenesA';
import {KScenesB} from './KScenesB';

/**
 * THE INVISIBLE SKILL YOU'RE MISSING — KNOWING ISN'T DOING. 68 illustrated shots in the guide's ink / crimson / red-sun
 * language with art-directed colour worlds (cover red sky, crimson, navy slate mountains, mauve haze, ember, snow, dawn).
 * HUD: SAVED (knowledge collected) vs DONE (things executed) — the gap, then the swing.
 */
const SC = {...KScenesA, ...KScenesB};
const SH = T.shots as Shot[];
const CAPS = T.captions as Cap[];

const Hud: React.FC<{t: number; i: number}> = ({t}) => {
  const hide = (t > 7.4 && t < 9.0) || t > 66.6;
  const o = (hide ? 0 : 1) * p(t, 0.4, 0.9);
  const saved = Math.round(kf(t, [0, 19, 30, 63, 64.6], [12, 1240, 1284, 1284, 0]));
  const done = Math.round(kf(t, [0, 31, 41, 53, 63, 70], [0, 0, 6, 24, 61, 61]));
  return (
    <div style={{position: 'absolute', top: 88, left: 60, right: 60, opacity: o, display: 'flex', alignItems: 'center', gap: 18, padding: '14px 28px', borderRadius: 8,
      background: 'rgba(10,9,9,0.72)', borderTop: `4px solid ${C.red}`}}>
      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 21, letterSpacing: 4, color: C.grey}}>SAVED</div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: C.paper, minWidth: 110}}>{saved.toLocaleString('en-GB')}</div>
      <div style={{flex: 1, height: 2, background: 'rgba(144,131,131,0.3)'}} />
      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 21, letterSpacing: 4, color: C.grey}}>DONE</div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: done > 0 ? C.sun : C.grey2, minWidth: 54, textAlign: 'right'}}>{done}</div>
    </div>
  );
};

export const KnowDo: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => (
  <Engine SC={SC} SH={SH} caps={CAPS} Hud={Hud} bg={C.ink} fadeC={C.ink}
    cap={{font: HEAD, weight: 800, size: [88, 60], bg: C.ink, fg: C.paper, accBg: C.red, accFg: C.white, radius: 4}}
    flash={`radial-gradient(circle at 50% 50%, #FFF4F0 0%, ${C.sun} 50%, ${C.crim} 100%)`}
    grade="linear-gradient(180deg, rgba(255,200,180,0.10) 0%, transparent 40%, rgba(27,30,51,0.18) 100%)"
    vignette="radial-gradient(ellipse 90% 72% at 50% 46%, transparent 55%, rgba(8,4,4,0.55) 100%)"
    audio={withAudio ? 'audio/know-do.wav' : undefined} />
);
export const KnowDoSheet: React.FC = () => <Sheet SC={SC} SH={SH} />;
