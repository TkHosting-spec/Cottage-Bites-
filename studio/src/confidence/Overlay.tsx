import React from 'react';
import T from './timeline.json';
import {C, E, F, W} from './theme';
import {attemptAt, clamp, kf, NODES, nodeTime, prog} from './motion';
import {KineticText} from '../hours/lib/KineticText';

const BLUE = 'linear-gradient(176deg, #4D9BEA 0%, #0868C8 55%, #004888 100%)';
const PALE_BAR = 'linear-gradient(90deg, #C8E0F8 0%, #B0D8F8 100%)';
const f30 = (t: number) => t * 30;

const Label: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.slate, size = 21}) => (
  <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: size, letterSpacing: '0.28em', color, whiteSpace: 'nowrap'}}>{text}</div>
);
const Num: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.navy, size = 40}) => (
  <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: size, color, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{text}</div>
);

export const Overlay: React.FC<{t: number}> = ({t}) => {
  const f = f30(t);
  const hud = (a: number, b: number) => prog(t, a, a + 0.5, E.out) * (1 - prog(t, b, b + 0.5, E.inSoft));

  // READY: hovers, never arrives
  const ready = 34 + 6 * Math.sin(t * 1.3) + 3 * Math.sin(t * 3.1) + (t > 20 ? -10 * prog(t, 20, 23) : 0);
  // letterbox: restriction closes in, released at the snap
  const bars = kf(t, [T.s3.squeeze[0], T.s3.squeeze[1], T.s3.snap, T.s3.snap + 0.55], [0, 1, 1, 0]);
  const barH = 230 * E.inOut(bars);
  const discomfort = Math.round(kf(t, [20, 23.2, 23.6, 26], [28, 92, 97, 40]));
  const bpm = kf(t, [20, 23.6, 26], [72, 128, 84]);
  // ECG path scrolling
  const ecg = (() => {
    let d = '';
    for (let x = 0; x <= 900; x += 4) {
      const tt = t - (900 - x) / 600;
      const beat = ((tt * bpm) / 60) % 1;
      const b = beat < 0 ? beat + 1 : beat;
      const y = b > 0.1 && b < 0.13 ? -26 : b >= 0.13 && b < 0.16 ? 18 : b >= 0.16 && b < 0.2 ? -6 : Math.sin(tt * 7) * 1.2;
      d += `${x === 0 ? 'M' : 'L'}${x},${y} `;
    }
    return d;
  })();

  const belief = Math.round(kf(t, [T.s3.card, ...NODES.slice(1).map((_, i) => nodeTime(i + 1) + 0.3)], [8, ...NODES.slice(1).map((_, i) => 8 + Math.round(56 * Math.pow((i + 1) / (NODES.length - 1), 0.9)))]));

  return (
    <>
      {/* ---------- HUD: scenes 1–2 ---------- */}
      <div style={{position: 'absolute', left: 90, top: 118, opacity: hud(0.6, 19.6) * (1 - bars)}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          <Label text="READY" />
          <Num text={`${Math.round(ready)}%`} size={38} color={C.navyDeep} />
        </div>
        <div style={{position: 'relative', width: 300, height: 4, background: 'rgba(8,24,80,0.12)', marginTop: 12, borderRadius: 2}}>
          <div style={{width: `${ready}%`, height: 4, background: C.navyDeep, borderRadius: 2}} />
          <div style={{position: 'absolute', right: 0, top: -6, width: 2, height: 16, background: C.blue}} />
        </div>
      </div>
      <div style={{position: 'absolute', right: 90, top: 118, opacity: hud(9.7, 19.6) * (1 - bars), textAlign: 'right'}}>
        <Label text="ATTEMPT" />
        <Num text={String(attemptAt(t)).padStart(2, '0')} size={38} color={C.navyDeep} />
      </div>

      {/* ---------- SCENE 1 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 228}}>
        <KineticText
          f={f}
          start={f30(T.s1.textIn)}
          inMode="rise"
          dur={22}
          stagger={1.0}
          lineHeight={1.06}
          accent={BLUE}
          lines={[
            {segs: [{t: "YOU'RE WAITING"}], size: 80, family: F.sans, weight: 800, tracking: -0.01, color: C.navy},
            {segs: [{t: 'TO FEEL '}, {t: 'READY.', gold: true}], size: 80, family: F.sans, weight: 800, tracking: -0.01, color: C.navy, delay: 8},
          ]}
          sheen={{start: f30(T.s1.textIn + 1.2), dur: 36}}
          exitStart={f30(T.s1.textOut)}
          outMode="lift"
          exitStagger={0.5}
          exitDur={14}
        />
      </div>

      {/* ---------- SCENE 2 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 214}}>
        <KineticText
          f={f}
          start={f30(T.s2.textIn)}
          inMode="focus"
          dur={26}
          stagger={0.9}
          lineHeight={1.08}
          accent={BLUE}
          lines={[
            {segs: [{t: 'BUT WHAT IF'}], size: 62, family: F.sans, weight: 600, tracking: 0.02, color: C.navyDeep},
            {segs: [{t: 'CONFIDENCE COMES'}], size: 82, family: F.sans, weight: 800, tracking: -0.01, color: C.navy, delay: 5},
            {segs: [{t: 'AFTER THE ACTION?', gold: true}], size: 82, family: F.sans, weight: 800, tracking: -0.01, delay: 10},
          ]}
          sheen={{start: f30(T.s2.textIn + 1.6), dur: 40}}
          exitStart={f30(T.s2.textOut)}
          outMode="collapse"
          exitDur={14}
          seed={22}
        />
      </div>

      {/* ---------- SCENE 3: restriction, then release ---------- */}
      {barH > 0.5 && (
        <>
          <div style={{position: 'absolute', left: 0, top: 0, width: W, height: barH, background: '#0B1638'}}>
            <div style={{position: 'absolute', left: 90, bottom: 40, display: 'flex', alignItems: 'baseline', gap: 18, opacity: clamp(bars * 1.5)}}>
              <Label text="DISCOMFORT" color="#9FB6D6" />
              <Num text={`${discomfort}%`} color="#FFFFFF" size={44} />
            </div>
            <div style={{position: 'absolute', right: 90, bottom: 48, opacity: clamp(bars * 1.5)}}>
              <Label text={`${Math.round(bpm)} BPM`} color="#9FB6D6" />
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: barH, background: '#0B1638'}}>
            <svg width={W} height={120} style={{position: 'absolute', left: 0, top: 50, opacity: clamp(bars * 1.5)}}>
              <path d={ecg} transform="translate(90 60)" fill="none" stroke={C.sky} strokeWidth={2.4} />
            </svg>
          </div>
        </>
      )}
      <div style={{position: 'absolute', left: 90, top: 186}}>
        <KineticText
          f={f}
          start={f30(T.s3.textIn)}
          inMode="stack"
          dur={18}
          lineHeight={1.0}
          align="flex-start"
          accent={BLUE}
          lines={[
            {segs: [{t: 'ACT', gold: true}, {t: ' BEFORE'}], size: 110, family: F.sans, weight: 800, tracking: -0.02, color: C.navy},
            {segs: [{t: 'YOU FEEL READY.'}], size: 66, family: F.sans, weight: 700, tracking: 0.0, color: C.navyDeep, delay: 6},
          ]}
          sheen={{start: f30(T.s3.textIn + 0.8), dur: 30}}
          exitStart={f30(T.s3.textOut)}
          outMode="lift"
          exitStagger={0.4}
          exitDur={14}
        />
      </div>

      {/* ---------- SCENE 4: belief meter + text ---------- */}
      <div style={{position: 'absolute', left: 90, top: 150, width: 900, opacity: hud(T.s4.nodeStart - 0.2, T.s5.morph[0] + 0.4)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <Label text="SELF-BELIEF" color={C.blue} />
          <Num text={`${belief}%`} size={40} />
        </div>
        <div style={{width: 900, height: 8, background: C.pale, borderRadius: 4, marginTop: 14}}>
          <div style={{width: `${belief}%`, height: 8, background: BLUE, borderRadius: 4, boxShadow: '0 0 14px rgba(8,104,200,0.45)'}} />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1430}}>
        <KineticText
          f={f}
          start={f30(T.s4.textA)}
          inMode="rise"
          dur={22}
          stagger={1.0}
          lineHeight={1.08}
          accent={BLUE}
          lines={[
            {segs: [{t: 'EACH ACTION GIVES'}], size: 70, family: F.sans, weight: 700, tracking: 0, color: C.navy},
            {segs: [{t: 'YOU '}, {t: 'EVIDENCE.', gold: true}], size: 92, family: F.sans, weight: 800, tracking: -0.01, color: C.navy, delay: 6},
          ]}
          exitStart={f30(T.s4.textAOut)}
          outMode="lift"
          exitStagger={0.4}
          exitDur={14}
        />
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1430}}>
        <KineticText
          f={f}
          start={f30(T.s4.textB)}
          inMode="focus"
          dur={26}
          stagger={0.9}
          lineHeight={1.08}
          accent={BLUE}
          lines={[
            {segs: [{t: 'EACH RESULT CHANGES'}], size: 70, family: F.sans, weight: 700, tracking: 0, color: C.navy},
            {segs: [{t: 'WHAT YOU '}, {t: 'BELIEVE.', gold: true}], size: 92, family: F.sans, weight: 800, tracking: -0.01, color: C.navy, delay: 6},
          ]}
          exitStart={f30(T.s4.textBOut)}
          outMode="collapse"
          exitDur={14}
          seed={44}
        />
      </div>

      {/* ---------- SCENE 5 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1440}}>
        <KineticText
          f={f}
          start={f30(T.s5.textIn)}
          inMode="track"
          dur={26}
          stagger={0.7}
          lineHeight={1.12}
          accent={PALE_BAR}
          highlightInk={C.navy}
          lines={[
            {segs: [{t: 'CONFIDENCE GROWS'}], size: 72, family: F.sans, weight: 800, tracking: 0, color: C.navy},
            {segs: [{t: 'THROUGH '}, {t: 'REPETITION.', highlight: {start: f30(T.s5.textIn + 1.3), dur: 14}}], size: 72, family: F.sans, weight: 800, tracking: 0, color: C.navy, delay: 6},
          ]}
          exitStart={f30(T.s5.textOut)}
          outMode="lift"
          exitStagger={0.4}
          exitDur={14}
        />
      </div>

      {/* ---------- SCENE 6 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 250}}>
        <KineticText
          f={f}
          start={f30(T.s6.textA)}
          inMode="rise"
          dur={20}
          stagger={0.9}
          lineHeight={1.06}
          accent={BLUE}
          lines={[
            {segs: [{t: 'STOP WAITING TO'}], size: 76, family: F.sans, weight: 800, tracking: -0.01, color: C.navy},
            {segs: [{t: 'FEEL CONFIDENT.'}], size: 76, family: F.sans, weight: 800, tracking: -0.01, color: C.navy, delay: 5},
          ]}
          exitStart={f30(T.s6.textAOut)}
          outMode="lift"
          exitStagger={0.4}
          exitDur={14}
        />
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1390}}>
        <KineticText
          f={f}
          start={f30(T.s6.textB)}
          inMode="rise"
          dur={24}
          stagger={1.1}
          lineHeight={1.08}
          accent={BLUE}
          lines={[
            {segs: [{t: 'START GIVING YOURSELF'}], size: 62, family: F.sans, weight: 700, tracking: 0, color: C.navy},
            {segs: [{t: 'REASONS TO BE.', gold: true}], size: 100, family: F.sans, weight: 800, tracking: -0.015, delay: 8},
          ]}
          sheen={{start: f30(T.s6.textB + 1.6), dur: 40}}
        />
      </div>
    </>
  );
};
