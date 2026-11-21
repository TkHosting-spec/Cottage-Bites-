import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import T from '../timeline.json';
import {C, E, H, W} from '../theme';
import {clamp, lerp, prog, tw} from '../lib/anim';
import {Dial, DIAL, SegState} from '../lib/Dial';
import {Flare} from '../lib/Atmosphere';
import {KineticText} from '../lib/KineticText';
import {cellX, cellY, GridLayer, SUN} from './S5Accumulation';

export const KEEPER = 0; // the one hour that stays gold

export const S6Final: React.FC<{f: number}> = ({f}) => {
  const sunX = cellX(SUN.c);
  const sunY = cellY(SUN.r);
  const sunR = SUN.rad * 25;

  // Push into the sun.
  const m = tw(f, T.s6.push, T.s6.push + 30, 0, 1, E.inOut);
  const z = lerp(1, 2.6, tw(f, T.s6.push, T.s6.push + 30, 0, 1, E.in));
  const cy = lerp(sunY, DIAL.cy, m);
  const gridO = 1 - prog(f, T.s6.push + 8, T.s6.push + 26);

  // Disc → ring.
  const discO = prog(f, T.s6.push + 4, T.s6.push + 16);
  const iris = tw(f, T.s6.ring, T.s6.ring + 22, 0, 1, E.inOut);
  const outer = lerp(sunR * z, DIAL.r1, iris);
  const inner = lerp(0, DIAL.r0, iris);
  const bloom = Math.exp(-Math.pow((f - (T.s6.ring + 4)) / 9, 2));
  const showDial = f >= T.s6.ring + 22;

  // Break into pieces, then drain colour from all but one.
  const br = tw(f, T.s6.break, T.s6.break + 26, 0, 1, E.out);
  const drain = tw(f, T.s6.break + 10, T.s6.break + 70, 0, 1, E.inOutSoft);
  const lock = f >= T.s6.lock ? Math.exp(-(f - T.s6.lock) / 12) : 0;
  const breath = 0.5 + 0.5 * Math.sin((f - T.s6.lock) * 0.09);

  const pieces = (gold: boolean): SegState[] =>
    new Array(24).fill(0).map((_, i) => {
      const jitter = (random(`pj${i}`) - 0.3) * 16;
      const settle = Math.exp(-Math.max(0, f - T.s6.break) / 26);
      return {
        fill: gold ? 'gold' : C.card,
        gap: lerp(0, 2.4, br),
        dr: jitter * br * (0.35 + 0.65 * settle),
        rot: (random(`pr${i}`) - 0.5) * 6 * br * settle,
        opacity: gold ? (i === KEEPER ? 1 : 1 - drain) : 1,
        glow: gold && i === KEEPER ? clamp(0.25 + lock * 0.9 + (f > T.s6.lock ? breath * 0.12 : 0) + (1 - drain) * 0.2) : 0,
      };
    });

  const drift = lerp(1, 1.03, prog(f, T.s6.break, 2100, E.inOutSoft));

  return (
    <AbsoluteFill>
      {/* grid pushed into the sun */}
      {gridO > 0 && (
        <div
          style={{
            position: 'absolute',
            width: W,
            height: H,
            transformOrigin: '0 0',
            transform: `translate(540px, ${cy}px) scale(${z}) translate(${-sunX}px, ${-sunY}px)`,
            opacity: gridO,
            filter: `blur(${m * 6}px)`,
          }}
        >
          <GridLayer f={f} done />
        </div>
      )}

      <div style={{position: 'absolute', width: W, height: H, transformOrigin: '540px 960px', transform: `scale(${drift})`}}>
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <defs>
            <linearGradient id="s6gold" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor={C.goldHi} />
              <stop offset="40%" stopColor={C.gold} />
              <stop offset="75%" stopColor={C.goldMid} />
              <stop offset="100%" stopColor={C.goldDeep} />
            </linearGradient>
          </defs>
          {!showDial && discO > 0 && (
            <path
              d={`M${540 - outer},${cy} a${outer},${outer} 0 1,0 ${outer * 2},0 a${outer},${outer} 0 1,0 ${-outer * 2},0 Z ${
                inner > 0.5 ? `M${540 - inner},${cy} a${inner},${inner} 0 1,1 ${inner * 2},0 a${inner},${inner} 0 1,1 ${-inner * 2},0 Z` : ''
              }`}
              fill="url(#s6gold)"
              fillRule="evenodd"
              opacity={discO}
            />
          )}
          {showDial && (
            <>
              <Dial idPrefix="s6a" segs={pieces(false)} ticks={1} tickOpacity={prog(f, T.s6.break + 10, T.s6.break + 50) * 0.8} />
              <Dial idPrefix="s6b" segs={pieces(true)} ticks={0} tickOpacity={0} />
            </>
          )}
        </svg>
      </div>

      <Flare x={540} y={cy} k={bloom * 1.2} width={1200} />
      <Flare x={540} y={DIAL.cy} k={lock * 0.5} width={600} />

      {/* Statement A */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1226}}>
        <KineticText
          f={f}
          start={T.s6.textA}
          inMode="focus"
          dur={32}
          stagger={1.3}
          lineHeight={1.18}
          lines={[
            {segs: [{t: "YOU DON'T JUST"}], size: 80},
            {segs: [{t: 'SPEND YOUR TIME.'}], size: 80, delay: 8},
          ]}
          exitStart={T.s6.textAOut}
          outMode="collapse"
          exitDur={18}
          seed={61}
        />
      </div>

      {/* Statement B */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1206}}>
        <KineticText
          f={f}
          start={T.s6.textB}
          inMode="rise"
          dur={26}
          stagger={1.5}
          lineHeight={1.16}
          lines={[
            {segs: [{t: 'YOU SPEND'}], size: 62, color: C.ash, tracking: 0.08},
            {segs: [{t: 'PIECES', assemble: true}, {t: ' OF'}], size: 94, delay: 4, noClip: true},
            {segs: [{t: 'YOUR '}, {t: 'LIFE.', gold: true}], size: 94, delay: 10},
          ]}
          sheen={{start: T.s6.lock - 6, dur: 40}}
          seed={62}
        />
      </div>
    </AbsoluteFill>
  );
};
