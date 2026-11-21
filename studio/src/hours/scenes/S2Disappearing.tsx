import React from 'react';
import {AbsoluteFill, interpolate, random} from 'remotion';
import T from '../timeline.json';
import {C, E, F, H, W} from '../theme';
import {camera, clamp, lerp, prog, tw} from '../lib/anim';
import {Dial, DIAL, segCentroid, SegState} from '../lib/Dial';
import {Figure} from '../lib/Figure';
import {KineticText} from '../lib/KineticText';
import {steppedHand} from './S1Opening';

export const KEPT = [2, 9, 13, 17, 21]; // the five hours that survive the day
const ORDER = (() => {
  const pool = new Array(24).fill(0).map((_, i) => i).filter((i) => !KEPT.includes(i));
  // deterministic shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random(`shuf${i}`) * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
})();

const CAPS: {x: number; y: number; label: string}[] = [
  {x: 770, y: 330, label: 'ONE MORE VIDEO'},
  {x: 300, y: 430, label: 'NOTIFICATIONS'},
  {x: 820, y: 700, label: 'SCROLLING'},
  {x: 255, y: 830, label: 'JUST FIVE MINUTES'},
  {x: 760, y: 1060, label: 'CHECKING AGAIN'},
  {x: 330, y: 250, label: 'SWITCHING TASKS'},
  {x: 310, y: 1110, label: 'WAITING TO FEEL READY'},
  {x: 830, y: 480, label: 'REPLYING'},
  {x: 225, y: 610, label: 'BROWSING'},
  {x: 720, y: 215, label: 'NOISE'},
  {x: 845, y: 905, label: 'SCROLLING'},
  {x: 250, y: 985, label: 'OVERTHINKING'},
  {x: 540, y: 300, label: 'AUTOPLAY'},
  {x: 800, y: 1150, label: 'NEW MESSAGE'},
  {x: 320, y: 720, label: 'LATER'},
  {x: 770, y: 590, label: 'SCROLLING'},
  {x: 420, y: 1160, label: 'REFRESH'},
  {x: 660, y: 1130, label: 'DISTRACTED'},
  {x: 470, y: 420, label: 'TOMORROW'},
];

/** Timing for steal i (frames relative to the steal's start). Later steals accelerate. */
const stealTiming = (i: number) => {
  const k = i < 10 ? 1 : 0.72;
  return {line: [4 * k, 11 * k], travel: [8 * k, 23 * k], absorb: 23 * k, leave: [36 * k, 70 * k]};
};

export const absorbedBy = (f: number) =>
  T.s2.steals.filter((s, i) => f >= s + stealTiming(i).absorb).length;

const camS2 = (f: number) => {
  const w = prog(f, 246, 330, E.inOutSoft); // handheld unease ramps in from a locked-off frame
  return {
    x: 540 + Math.sin((f - 246) * 0.045) * 3 * w,
    y: 1000 + Math.sin((f - 246) * 0.021) * 10 * w,
    s: lerp(1, 1.035, prog(f, 246, 600, E.inOutSoft)),
    r: Math.sin((f - 246) * 0.031) * 0.25 * w,
  };
};

const feedOffset = (() => {
  const cache: number[] = [];
  let acc = 0;
  for (let i = 0; i <= 700; i++) {
    cache.push(acc);
    acc += interpolate(i, [240, 300, 420, 520, 600], [1, 4, 14, 30, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  }
  return (f: number) => cache[Math.max(0, Math.min(700, Math.floor(f)))];
})();

const FeedColumn: React.FC<{f: number; x: number; phase: number}> = ({f, x, phase}) => {
  const v = interpolate(f, [240, 300, 420, 520, 600], [1, 4, 14, 30, 12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const off = feedOffset(f) + phase;
  const pitch = 150;
  return (
    <div style={{position: 'absolute', left: x, top: 0, width: 220, height: H, filter: `blur(${Math.min(4, v / 7)}px)`}}>
      {new Array(15).fill(0).map((_, i) => {
        const y = ((((i * pitch - off) % (pitch * 15)) + pitch * 15) % (pitch * 15)) - pitch;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: y,
              left: 0,
              width: 220,
              height: 124,
              borderRadius: 16,
              background: 'rgba(255,255,255,0.035)',
              border: '1px solid rgba(255,255,255,0.06)',
              transform: `scaleY(${1 + Math.min(0.25, v / 90)})`,
            }}
          >
            <div style={{position: 'absolute', left: 16, top: 18, width: 34, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.07)'}} />
            <div style={{position: 'absolute', left: 64, top: 24, width: 110 - (i % 3) * 20, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.08)'}} />
            <div style={{position: 'absolute', left: 16, top: 70, width: 180 - (i % 4) * 25, height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.05)'}} />
            <div style={{position: 'absolute', left: 16, top: 90, width: 130 - (i % 2) * 30, height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.05)'}} />
          </div>
        );
      })}
    </div>
  );
};

export const S2Disappearing: React.FC<{f: number}> = ({f}) => {
  const cam = camS2(f);

  const segs: SegState[] = new Array(24).fill(0).map((_, i) => ({fill: C.card, opacity: 1}));
  const connectors: React.ReactNode[] = [];
  const capsules: React.ReactNode[] = [];

  T.s2.steals.forEach((s, k) => {
    const seg = ORDER[k];
    const cap = CAPS[k];
    const tm = stealTiming(k);
    const c = segCentroid(seg);
    const lt = f - s;

    // segment travel
    const tp = clamp((lt - tm.travel[0]) / (tm.travel[1] - tm.travel[0]));
    const te = E.inSoft(tp);
    const detach = clamp((lt - tm.line[0]) / 6) * (1 - tp);
    segs[seg] = {
      fill: C.card,
      dx: (cap.x - c.x) * te,
      dy: (cap.y - c.y) * te,
      rot: (random(`rot${k}`) - 0.5) * 140 * te,
      scale: lerp(1, 0.2, te),
      opacity: lt >= tm.absorb ? 0 : 1 - te * 0.4,
      glow: detach * 0.6,
      stroke: detach > 0 ? `rgba(240,224,128,${0.6 * detach})` : undefined,
    };

    // connector hairline
    const lp = clamp((lt - tm.line[0]) / (tm.line[1] - tm.line[0]));
    const lfade = 1 - clamp((lt - tm.travel[1]) / 8);
    if (lp > 0 && lfade > 0) {
      const ex = lerp(c.x, cap.x, E.out(lp));
      const ey = lerp(c.y, cap.y, E.out(lp));
      connectors.push(
        <g key={`l${k}`} opacity={lfade}>
          <line x1={c.x} y1={c.y} x2={ex} y2={ey} stroke={C.ash} strokeWidth={1.2} strokeDasharray="3 5" opacity={0.6} />
          <circle cx={c.x} cy={c.y} r={3} fill={C.gold} opacity={0.9} />
        </g>,
      );
    }

    // capsule
    const ap = clamp(lt / 12);
    const leave = clamp((lt - tm.leave[0]) / (tm.leave[1] - tm.leave[0]));
    if (ap > 0 && leave < 1) {
      const ae = E.out(ap);
      const le = E.inSoft(leave);
      const absorbFlash = Math.exp(-Math.max(0, lt - tm.absorb) / 5) * (lt >= tm.absorb ? 1 : 0);
      const depth = 0.86 + random(`cd${k}`) * 0.22;
      capsules.push(
        <div
          key={`c${k}`}
          style={{
            position: 'absolute',
            left: cap.x,
            top: cap.y,
            transform: `translate(-50%, -50%) translateY(${(1 - ae) * 18 - le * 170}px) scale(${lerp(0.9, 1, ae) * depth})`,
            opacity: ae * (1 - le),
            filter: `blur(${(1 - ae) * 10 + le * 8 + (depth < 0.92 ? 1.2 : 0)}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '16px 24px 16px 18px',
            borderRadius: 22,
            background: 'linear-gradient(180deg, rgba(58,58,62,0.86), rgba(36,36,39,0.86))',
            border: `1px solid rgba(${absorbFlash > 0.05 ? '240,224,128' : '255,255,255'},${0.08 + absorbFlash * 0.5})`,
            boxShadow: `0 24px 50px rgba(0,0,0,0.55), 0 0 ${absorbFlash * 30}px rgba(240,224,128,${absorbFlash * 0.25})`,
            whiteSpace: 'nowrap',
          }}
        >
          <div style={{width: 26, height: 26, borderRadius: 13, border: `1.5px solid ${C.mute}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 7, height: 7, borderRadius: 4, background: absorbFlash > 0.05 ? C.gold : C.ash}} />
          </div>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.22em', color: C.bone}}>{cap.label}</div>
          <div style={{fontFamily: F.sans, fontWeight: 300, fontSize: 21, letterSpacing: '0.1em', color: absorbFlash > 0.05 ? C.gold : C.mute}}>
            −1H
          </div>
        </div>,
      );
    }
  });

  // Hours-left readout with rolling digits.
  const absorbed = absorbedBy(f);
  const left = 24 - absorbed;
  const lastAbsorb = absorbed > 0 ? T.s2.steals[absorbed - 1] + stealTiming(absorbed - 1).absorb : -999;
  const roll = E.out(clamp((f - lastAbsorb) / 8));
  const readIn = prog(f, 246, 276, E.out);

  const textOut = tw(f, 578, 600, 0, 1, E.inSoft);

  return (
    <AbsoluteFill>
      {/* background feed — endless scroll */}
      <div style={{position: 'absolute', inset: 0, opacity: 0.9 * prog(f, 240, 300) * (1 - prog(f, 584, 610))}}>
        <FeedColumn f={f} x={-60} phase={0} />
        <FeedColumn f={f} x={920} phase={75} />
      </div>

      <div style={{position: 'absolute', width: W, height: H, transformOrigin: '0 0', transform: camera(cam.x, cam.y, cam.s, cam.r)}}>
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <Dial idPrefix="s2" segs={segs} hand={{angle: steppedHand(f, T.s1.sweepEnd + 24), opacity: 1, glow: 0.6}} numerals={1} />
          {connectors}
          {/* horizon + figure */}
          <line x1={-100} x2={1180} y1={1662} y2={1662} stroke="url(#s2horizon)" strokeWidth={1.2} opacity={prog(f, 260, 320)} />
          <defs>
            <linearGradient id="s2horizon" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor={C.ash} stopOpacity={0} />
              <stop offset="50%" stopColor={C.ash} stopOpacity={0.55} />
              <stop offset="100%" stopColor={C.ash} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Figure id="s2f" x={540} y={1662} h={168} rim="196,194,188" rimK={0.6} opacity={prog(f, 270, 330, E.outSoft)} />
        </svg>

        {/* hours-left readout */}
        <div style={{position: 'absolute', left: DIAL.cx - 200, top: DIAL.cy - 112, width: 400, textAlign: 'center', opacity: readIn}}>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.5em', color: C.mute, paddingLeft: '0.5em', marginBottom: 10}}>
            HOURS LEFT
          </div>
          <div style={{height: 172, overflow: 'hidden', position: 'relative'}}>
            {[left + 1, left].map((n, j) => (
              <div
                key={j}
                style={{
                  position: 'absolute',
                  width: '100%',
                  fontFamily: F.sans,
                  fontWeight: 200,
                  fontSize: 170,
                  lineHeight: 1,
                  color: C.bone,
                  fontVariantNumeric: 'tabular-nums',
                  transform: `translateY(${j === 0 ? -roll * 45 : (1 - roll) * 70}%)`,
                  opacity: j === 0 ? (absorbed > 0 ? clamp(1 - roll * 1.8) : 0) : absorbed > 0 ? roll : 1,
                  filter: `blur(${j === 0 ? roll * 6 : (1 - roll) * 6}px)`,
                }}
              >
                {String(n).padStart(2, '0')}
              </div>
            ))}
          </div>
        </div>

        {capsules}
      </div>

      {/* headline */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1196, opacity: 1 - textOut * 0}}>
        <KineticText
          f={f}
          start={T.s2.textIn}
          inMode="focus"
          dur={26}
          stagger={1.5}
          lineHeight={1.18}
          lines={[
            {segs: [{t: 'SO WHERE DOES'}], size: 86},
            {segs: [{t: 'IT ALL '}, {t: 'GO?', gold: true}], size: 86, delay: 6},
          ]}
          exitStart={T.s2.textOut - 22}
          outMode="dissolve"
          exitStagger={0.9}
          exitDur={22}
          seed={22}
        />
      </div>
    </AbsoluteFill>
  );
};
