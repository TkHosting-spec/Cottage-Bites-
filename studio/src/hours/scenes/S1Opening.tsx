import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import T from '../timeline.json';
import {C, E, F, H, W} from '../theme';
import {camera, clamp, lerp, polar, prog, tw} from '../lib/anim';
import {Dial, DIAL, SegState} from '../lib/Dial';
import {Flare} from '../lib/Atmosphere';
import {KineticText} from '../lib/KineticText';

// Hand starts already in motion so frame 0 is alive; decelerates into 12 o'clock.
export const sweepEase = Easing.bezier(0.33, 0.22, 0.2, 1);
export const handAngleS1 = (f: number) => 360 * sweepEase(clamp((f + 8) / (T.s1.sweepEnd + 8)));

/** After the sweep the hand steps like a second hand: one hour per half-second. */
export const steppedHand = (f: number, from: number, interval = 15) => {
  if (f < from) return 360;
  const n = Math.floor((f - from) / interval);
  const local = (f - from - n * interval) / 7;
  return 360 + 15 * n + 15 * E.snap(clamp(local));
};

export const S1Opening: React.FC<{f: number}> = ({f}) => {
  const a = handAngleS1(f);
  const done = f >= T.s1.sweepEnd;
  const count = Math.min(24, Math.floor(a / 15 + 1e-6));

  // Camera: macro lock on the hand tip (rolling with it) → pull back to reveal.
  const t = tw(f, 4, 94, 0, 1, E.inOut);
  const tip = polar(DIAL.cx, DIAL.cy, DIAL.r1 + 10, a);
  const camX = lerp(tip.x, 540, t);
  const camY = lerp(tip.y, 900, t);
  const settle = tw(f, 96, 240, 0, 1, E.inOutSoft);
  const zoom = lerp(3.4, 1, t) * lerp(1, 1.045, settle);
  const roll = -a * (1 - t);

  const impact = f >= T.s1.impact ? Math.exp(-(f - T.s1.impact) / 9) : 0;

  const segs: SegState[] = new Array(24).fill(0).map((_, i) => {
    const d = clamp((a - i * 15) / 15);
    const justFilled = clamp(1 - (a / 15 - (i + 1)) / 2.2) * (1 - prog(f, T.s1.sweepEnd, T.s1.sweepEnd + 20));
    return {
      draw: E.outSoft(d),
      fill: C.card,
      glow: d >= 1 ? justFilled * 0.9 + impact * 0.7 : d > 0 ? 0.8 : 0,
      opacity: 1,
    };
  });

  const hand = done ? steppedHand(f, T.s1.sweepEnd + 24) : a;

  // Centre readout: count-up during the sweep, then focus-pulls away.
  const out = tw(f, T.s1.impact + 4, T.s1.impact + 26, 0, 1, E.inSoft);
  const clockIn = prog(f, T.s1.impact + 20, T.s1.impact + 44, E.out);
  // Same rate as the stepping hand: one hour every 15 frames.
  const secs = Math.max(0, Math.floor(((f - (T.s1.sweepEnd + 24)) / 15) * 3600));
  const hh = String(Math.floor(secs / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor(secs / 60) % 60).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  // Exit into scene 2.
  const exit = tw(f, 214, 246, 0, 1, E.inOut);

  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: camera(camX, camY + exit * 100, zoom - exit * 0.045, roll)}}>
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <Dial
            idPrefix="s1"
            segs={segs}
            ticks={clamp(a / 360 + 0.02)}
            hand={{angle: hand, opacity: 1, glow: 1}}
            sweep={{angle: a, opacity: done ? Math.max(0, 1 - (f - T.s1.sweepEnd) / 14) : 1}}
            numerals={prog(f, 70, 110, E.out)}
          />
        </svg>

        {/* Centre count */}
        <div
          style={{
            position: 'absolute',
            left: DIAL.cx - 200,
            top: DIAL.cy - 110,
            width: 400,
            height: 220,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: (1 - out) * prog(f, 34, 58, E.out),
            filter: out > 0 ? `blur(${out * 14}px)` : undefined,
            transform: `scale(${1 + out * 0.35})`,
          }}
        >
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.5em', color: C.mute, marginBottom: 8, paddingLeft: '0.5em'}}>
            HOUR
          </div>
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 200,
              fontSize: 170,
              lineHeight: 1,
              color: done ? C.gold : C.bone,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '0.02em',
              textShadow: impact > 0 ? `0 0 ${60 * impact}px rgba(240,224,128,${0.8 * impact})` : undefined,
            }}
          >
            {String(Math.max(1, count)).padStart(2, '0')}
          </div>
        </div>

        {/* Running clock — time keeps moving */}
        <div
          style={{
            position: 'absolute',
            left: DIAL.cx - 200,
            top: DIAL.cy - 30,
            width: 400,
            textAlign: 'center',
            opacity: clockIn * (1 - exit),
            transform: `translateY(${(1 - clockIn) * 16}px)`,
            filter: clockIn < 1 ? `blur(${(1 - clockIn) * 8}px)` : undefined,
          }}
        >
          <div style={{fontFamily: F.sans, fontWeight: 200, fontSize: 58, letterSpacing: '0.12em', color: C.bone, fontVariantNumeric: 'tabular-nums'}}>
            {hh}
            <span style={{color: C.goldMid}}>:</span>
            {mm}
            <span style={{color: C.goldMid}}>:</span>
            {ss}
          </div>
        </div>
      </div>

      <Flare x={540} y={960 + (DIAL.cy - 900) * 1} k={impact * 1.1} width={1100} />

      {/* Headline */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1262, opacity: 1 - tw(f, 222, 240, 0, 1, E.inSoft)}}>
        <KineticText
          f={f}
          start={T.s1.textIn}
          inMode="track"
          dur={26}
          stagger={0.9}
          lines={[{segs: [{t: 'YOU HAVE'}], size: 30, font: 'sans', weight: 500, tracking: 0.52, color: C.ash}]}
          exitStart={212}
          outMode="collapse"
          exitDur={16}
        />
        <div style={{height: 22}} />
        <KineticText
          f={f}
          start={T.s1.textIn + 8}
          inMode="rise"
          dur={24}
          stagger={1.6}
          lines={[{segs: [{t: '24', gold: true}, {t: ' HOURS.'}], size: 118, tracking: 0.035}]}
          sheen={{start: T.s1.textIn + 34, dur: 38}}
          exitStart={208}
          outMode="lift"
          exitStagger={0.8}
          exitDur={18}
        />
      </div>
    </AbsoluteFill>
  );
};
