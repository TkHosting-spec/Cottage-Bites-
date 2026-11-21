import React from 'react';
import {AbsoluteFill, Easing, random} from 'remotion';
import T from '../timeline.json';
import {C, E, F, goldGradient, H, W} from '../theme';
import {camera, clamp, lerp, polar, prog, tw} from '../lib/anim';
import {allocFill, ALLOCATION, Dial, DIAL, segCentroid, SegState} from '../lib/Dial';
import {Figure} from '../lib/Figure';
import {Flare} from '../lib/Atmosphere';
import {KineticText} from '../lib/KineticText';

const flyEase = Easing.bezier(0.55, 0, 0.22, 1.18);
export const snapFrame = (i: number) => T.s4.snapStart + i * T.s4.snapStep;
const CAM = {x: 540, y: 980};

/** Final, fully-allocated dial state (shared with scene 5's match cut). */
export const allocatedSegs = (glow = 0): SegState[] => new Array(24).fill(0).map((_, i) => ({fill: allocFill(i), glow: 0, opacity: 1}));

const handAngle = (f: number) => {
  // tracks the build, rests, points at deep work, then swings forward to 12 → direction
  const build = clamp((f - T.s4.snapStart + 6) / (24 * T.s4.snapStep));
  let a = 720 + 360 * E.inOutSoft(build);
  a += 127.5 * tw(f, 1170, 1210, 0, 1, E.inOut);
  a += (360 - 127.5) * tw(f, 1284, 1302, 0, 1, Easing.bezier(0.7, 0, 0.2, 1.08));
  return a;
};

const CurvedLabel: React.FC<{mid: number; text: string; color: string; o: number; id: string}> = ({mid, text, color, o, id}) => {
  const {cx, cy, r1} = DIAL;
  const bottom = mid > 90 && mid < 270;
  const r = r1 + (bottom ? 82 : 68);
  const span = 70;
  const a0 = bottom ? mid + span / 2 : mid - span / 2;
  const a1 = bottom ? mid - span / 2 : mid + span / 2;
  const p0 = polar(cx, cy, r, a0);
  const p1 = polar(cx, cy, r, a1);
  const d = `M${p0.x},${p0.y} A${r},${r} 0 0 ${bottom ? 0 : 1} ${p1.x},${p1.y}`;
  return (
    <g opacity={o}>
      <path id={id} d={d} fill="none" />
      <text fontFamily="Raleway" fontWeight={600} fontSize={20} letterSpacing={5} fill={color}>
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </g>
  );
};

export const S4TurningPoint: React.FC<{f: number}> = ({f}) => {
  // Iris open from the collapsed light line.
  const open = tw(f, T.s4.sweep, T.s4.sweep + 36, 0, 1, E.inOut);
  const lineK = 1 - tw(f, T.s4.sweep + 10, T.s4.sweep + 44, 0, 1, E.inSoft);
  const exit = tw(f, T.s4.exit, 1410, 0, 1, E.inSoft);

  const push = tw(f, 990, 1410, 0, 1, E.inOutSoft);
  const camS = lerp(1.06, 1.0, push);

  const landed = new Array(24).fill(0).filter((_, i) => f >= snapFrame(i)).length;

  const segs: SegState[] = new Array(24).fill(0).map((_, i) => {
    const sf = snapFrame(i);
    const c = segCentroid(i);
    const sx = 540 + (random(`fx${i}`) - 0.5) * 1100;
    const sy = 780 + (random(`fy${i}`) - 0.5) * 1500;
    const drift = (f - 990) * 0.3;
    const p = clamp((f - (sf - 18)) / 18);
    const e = flyEase(p);
    const appear = prog(f, 996 + i * 0.8, 1024 + i * 0.8, E.out);
    const flash = f >= sf ? Math.exp(-(f - sf) / 7) : 0;
    const fill = allocFill(i);
    return {
      fill: p >= 1 ? fill : C.steel,
      dx: (sx - c.x + drift * (random(`fd${i}`) - 0.5)) * (1 - e),
      dy: (sy - c.y - drift) * (1 - e),
      rot: (random(`fr${i}`) - 0.5) * 220 * (1 - e),
      scale: lerp(0.32, 1, e),
      opacity: appear * lerp(0.5, 1, e),
      glow: flash * (fill === C.steel || fill === C.card || fill === '#262628' ? 0.25 : 1),
    };
  });

  const labelBlocks = ALLOCATION.filter((b) => b.label);
  const allocated = landed;
  const countRoll = E.out(clamp((f - snapFrame(Math.max(0, landed - 1))) / 6));

  // Direction: the hand launches upward.
  const launch = tw(f, T.s4.arrow, T.s4.arrow + 26, 0, 1, Easing.bezier(0.7, 0, 0.1, 1));
  const retract = tw(f, 1376, 1404, 0, 1, E.inOut);
  const handLen = lerp(DIAL.r1 + 52, 1500, launch * (1 - retract));
  const launchFlash = f >= T.s4.arrow ? Math.exp(-(f - T.s4.arrow - 10) * (f - T.s4.arrow - 10) / 90) : 0;

  return (
    <AbsoluteFill style={{clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0)`}}>
      <div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: camera(CAM.x, CAM.y, camS, 0)}}>
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <Dial
            idPrefix="s4"
            segs={segs}
            ticks={prog(f, 1010, 1060, E.out)}
            tickOpacity={1 - exit}
            numerals={0}
            hand={{angle: handAngle(f), opacity: prog(f, 1020, 1040), length: handLen, glow: 1}}
          />
          {labelBlocks.map((b, j) => {
            const done = snapFrame(b.to - 1);
            const o = prog(f, done + 2, done + 16, E.out) * (1 - exit);
            const mid = ((b.from + b.to) / 2) * 15;
            const isGold = !(b.fill === '#262628' || b.fill === C.steel || b.fill === C.card);
            return <CurvedLabel key={j} id={`lab${j}`} mid={mid} text={b.label!} color={isGold ? C.gold : C.mute} o={o} />;
          })}
          {/* horizon + figure, now warm-lit */}
          <defs>
            <linearGradient id="s4horizon" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor={C.goldMid} stopOpacity={0} />
              <stop offset="50%" stopColor={C.goldMid} stopOpacity={0.6} />
              <stop offset="100%" stopColor={C.goldMid} stopOpacity={0} />
            </linearGradient>
          </defs>
          <line x1={-100} x2={1180} y1={1662} y2={1662} stroke="url(#s4horizon)" strokeWidth={1.2} opacity={prog(f, 1030, 1090) * (1 - exit)} />
          <Figure id="s4f" x={540} y={1662} h={168} rim="242,214,130" rimK={0.95} opacity={prog(f, 1040, 1100, E.outSoft) * (1 - exit)} />
        </svg>

        {/* Allocated readout */}
        <div style={{position: 'absolute', left: DIAL.cx - 200, top: DIAL.cy - 112, width: 400, textAlign: 'center', opacity: prog(f, 1030, 1056) * (1 - exit)}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.5em', color: landed >= 24 ? C.gold : C.mute, paddingLeft: '0.5em', marginBottom: 10}}>
            {landed >= 24 ? 'DIRECTED' : 'HOURS PLACED'}
          </div>
          <div style={{height: 172, overflow: 'hidden', position: 'relative'}}>
            <div
              style={{
                fontFamily: F.sans,
                fontWeight: 200,
                fontSize: 170,
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                opacity: lerp(0.75, 1, countRoll),
                filter: `blur(${(1 - countRoll) * 1.2}px)`,
                ...(landed >= 24
                  ? {backgroundImage: goldGradient, WebkitBackgroundClip: 'text', color: 'transparent'}
                  : {color: C.bone}),
              }}
            >
              {String(allocated).padStart(2, '0')}
            </div>
          </div>
        </div>
      </div>

      <Flare x={540} y={960 + (DIAL.cy - DIAL.r1 - 52 - CAM.y) * camS} k={launchFlash * 0.9} width={700} />

      {/* Headline A */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1198, opacity: 1 - exit}}>
        <KineticText
          f={f}
          start={T.s4.textA}
          inMode="track"
          dur={30}
          stagger={0.8}
          lineHeight={1.18}
          lines={[
            {segs: [{t: "TIME DOESN'T NEED"}], size: 78},
            {segs: [{t: 'MORE HOURS.'}], size: 78, delay: 6},
          ]}
          exitStart={T.s4.textAOut}
          outMode="lift"
          exitStagger={0.5}
          exitDur={14}
        />
      </div>

      {/* Headline B */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1190, opacity: 1 - exit}}>
        <KineticText
          f={f}
          start={T.s4.textB}
          inMode="rise"
          dur={22}
          stagger={1.4}
          lineHeight={1.16}
          lines={[
            {segs: [{t: 'IT NEEDS'}], size: 70, color: C.ash},
            {segs: [{t: 'DIRECTION.', gold: true}], size: 112, delay: 8},
          ]}
          sheen={{start: T.s4.arrow + 4, dur: 34}}
          exitStart={T.s4.exit}
          outMode="lift"
        />
        {/* underline with arrowhead */}
        <div style={{position: 'relative', width: 600, height: 20, margin: '10px auto 0'}}>
          {(() => {
            const u = tw(f, T.s4.arrow - 4, T.s4.arrow + 18, 0, 1, E.inOut) * (1 - exit);
            return (
              <svg width={600} height={20} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                <line x1={0} y1={10} x2={600 * u} y2={10} stroke={C.goldMid} strokeWidth={1.5} />
                <path d={`M${600 * u - 12},3 L${600 * u},10 L${600 * u - 12},17`} fill="none" stroke={C.goldMid} strokeWidth={1.5} opacity={u > 0.05 ? 1 : 0} />
              </svg>
            );
          })()}
        </div>
      </div>

      {/* The collapsed light line, opening */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: 958 - open * 960,
          height: 4,
          background: `linear-gradient(90deg, rgba(240,224,128,0), rgba(251,241,194,${lineK}) 50%, rgba(240,224,128,0))`,
          boxShadow: `0 0 30px rgba(240,224,128,${0.7 * lineK})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: 958 + open * 960,
          height: 4,
          background: `linear-gradient(90deg, rgba(240,224,128,0), rgba(251,241,194,${lineK}) 50%, rgba(240,224,128,0))`,
          boxShadow: `0 0 30px rgba(240,224,128,${0.7 * lineK})`,
        }}
      />
    </AbsoluteFill>
  );
};
