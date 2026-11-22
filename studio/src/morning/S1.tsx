import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Clock, Sun, Word, clockWidth} from './lib';
import {C, E, F, H, W, clamp, hash, kf, lerp, noise, prog} from './theme';
import T from './timeline.json';

const S = T.s1;

/** Shot A — macro on the bedside clock: 05:59 → 06:00. */
const ClockMacro: React.FC<{t: number}> = ({t}) => {
  const flipped = t >= S.flip;
  const warm = clamp(t / 0.35) * (t < 0.3 ? 0.6 + 0.4 * Math.round(hash(Math.floor(t * 40))) : 1);
  const punch = flipped ? Math.exp(-(t - S.flip) / 0.12) : 0;
  const s = kf(t, [0, S.flip, S.room], [2.5, 2.0, 1.65], E.outSoft) * (1 + punch * 0.06);
  const rot = kf(t, [0, S.room], [-7, -2]);
  const pan = kf(t, [0, S.flip, S.room], [260, 60, -40], E.inOut);
  const txt = flipped ? '06:00' : '05:59';
  const h = 520;
  const w = clockWidth(txt, h);
  return (
    <AbsoluteFill style={{background: '#0B0909'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="cmGlow">
            <stop offset="0%" stopColor={C.coral} stopOpacity={0.33} />
            <stop offset="100%" stopColor={C.coral} stopOpacity={0} />
          </radialGradient>
        </defs>
        <ellipse cx={540} cy={960} rx={900} ry={520} fill="url(#cmGlow)" opacity={warm} />
        <g transform={`translate(${540 + pan},960) rotate(${rot}) scale(${s}) translate(${-w / 2},${-h / 2})`} opacity={warm}>
          <Clock text={txt} h={h} color={flipped ? '#FF6E5E' : C.coral} x={0} y={0} colon={0.35 + 0.65 * (Math.sin(t * Math.PI * 2) > 0 ? 1 : 0)} />
        </g>
        {/* scanlines of the LED panel */}
        {new Array(64).fill(0).map((_, i) => (
          <rect key={i} x={0} y={i * 30} width={W} height={3} fill="#000" opacity={0.22} />
        ))}
      </svg>
      {punch > 0.02 && <AbsoluteFill style={{background: '#FFD9C8', opacity: punch * 0.55, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

/** Shot B — the dark room; window light sweeps across the floor. */
const Room: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, S.room, S.cuts[0]);
  const truck = lerp(120, -120, E.inOut(p));
  const light = prog(t, S.beam, S.beam + 0.9, E.outSoft);
  const sweep = lerp(-0.55, 0.25, E.inOut(prog(t, S.beam, S.cuts[0] + 0.1)));
  const winX = 640 + truck * 0.5;
  const winY = 360;
  const ww = 300;
  const wh = 520;
  // the cone: from the window's opening down onto the floor, angle sweeping
  const fx = 540 + truck + sweep * 900;
  const cone = `M${winX},${winY + wh} L${winX + ww},${winY + wh} L${fx + 520},1920 L${fx - 380},1920 Z`;
  return (
    <AbsoluteFill style={{background: C.char}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="rmCone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.amber} stopOpacity={0.55} />
            <stop offset="100%" stopColor={C.orange} stopOpacity={0.05} />
          </linearGradient>
          <linearGradient id="rmWin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.navy} />
            <stop offset="60%" stopColor={C.pink} />
            <stop offset="100%" stopColor={C.orange} />
          </linearGradient>
        </defs>
        {/* floor perspective grid */}
        {new Array(13).fill(0).map((_, i) => (
          <line key={`v${i}`} x1={540 + truck * 0.8 + (i - 6) * 40} y1={1180} x2={540 + truck * 1.4 + (i - 6) * 260} y2={1920} stroke="#2B2627" strokeWidth={2} />
        ))}
        {new Array(8).fill(0).map((_, i) => {
          const y = 1180 + Math.pow(i / 7, 1.8) * 740;
          return <line key={`h${i}`} x1={0} y1={y} x2={W} y2={y} stroke="#2B2627" strokeWidth={2} />;
        })}
        <line x1={0} y1={1180} x2={W} y2={1180} stroke="#3A3334" strokeWidth={3} />
        {/* window */}
        <rect x={winX} y={winY} width={ww} height={wh} fill="url(#rmWin)" opacity={0.25 + 0.75 * light} />
        <rect x={winX} y={winY} width={ww} height={wh} fill="none" stroke="#3A3334" strokeWidth={10} />
        <line x1={winX + ww / 2} y1={winY} x2={winX + ww / 2} y2={winY + wh} stroke="#3A3334" strokeWidth={8} />
        <line x1={winX} y1={winY + wh * 0.45} x2={winX + ww} y2={winY + wh * 0.45} stroke="#3A3334" strokeWidth={8} />
        <path d={cone} fill="url(#rmCone)" opacity={light} style={{mixBlendMode: 'screen'}} />
        {/* dust in the beam */}
        {new Array(70).fill(0).map((_, i) => {
          const u = hash(i * 3.1);
          const v = (hash(i * 7.7) + t * (0.03 + 0.04 * hash(i))) % 1;
          const x = lerp(winX + ww * u, fx - 380 + 900 * u, v);
          const y = lerp(winY + wh, 1920, v);
          return <circle key={i} cx={x + noise(t * 0.7, i) * 12} cy={y} r={1.5 + 2.5 * hash(i * 1.3)} fill={C.amber} opacity={light * 0.7 * (0.3 + 0.7 * hash(i * 9.1))} />;
        })}
        {/* bedside table + the clock (continuity from the macro) */}
        <g transform={`translate(${190 + truck * 1.2},1260)`}>
          <rect x={0} y={60} width={250} height={260} fill="#100E0F" />
          <rect x={-10} y={50} width={270} height={16} fill="#2A2526" />
          <rect x={40} y={-20} width={170} height={70} rx={8} fill="#0B0909" stroke="#2A2526" strokeWidth={3} />
          <g transform="translate(58,-6)">
            <Clock text="06:00" h={42} color={C.coral} x={0} y={0} />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Shot C — three rapid close-ups. */
const Blinds: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, S.cuts[0], S.cuts[1]);
  return (
    <AbsoluteFill style={{background: '#0E0B0C', transform: `scale(${1.25 - 0.15 * p}) rotate(-4deg)`}}>
      {new Array(16).fill(0).map((_, i) => {
        const lit = clamp((p * 1.6 - i / 16) * 5);
        return (
          <div
            key={i}
            style={{position: 'absolute', left: -60, width: W + 120, top: 40 + i * 118, height: 74, background: `linear-gradient(90deg, ${C.crimson} 0%, ${C.orange} 45%, ${C.amber} 60%, ${C.pink} 100%)`, opacity: 0.12 + 0.88 * lit, boxShadow: lit > 0.5 ? `0 0 40px ${C.orange}` : undefined}}
          />
        );
      })}
    </AbsoluteFill>
  );
};
const Phone: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, S.cuts[1], S.cuts[2]);
  const whip = (1 - E.out(prog(t, S.cuts[1], S.cuts[1] + 0.18))) * 700;
  const on = prog(t, S.cuts[1] + 0.08, S.cuts[1] + 0.2);
  return (
    <AbsoluteFill style={{background: '#07090D', transform: `translateX(${whip}px)`}}>
      <div style={{position: 'absolute', left: 140, top: 300, width: 800, height: 1500, borderRadius: 90, background: '#0D1118', border: '6px solid #26303F', transform: `rotate(${12 - 4 * p}deg) scale(${1.1 + 0.08 * p})`, boxShadow: `0 0 ${160 * on}px rgba(111,143,192,${0.5 * on})`}}>
        <div style={{position: 'absolute', inset: 30, borderRadius: 64, background: `linear-gradient(180deg, rgba(63,91,140,${on}) 0%, rgba(20,28,44,${on}) 100%)`}} />
        <div style={{position: 'absolute', top: 280, width: '100%', textAlign: 'center', fontFamily: F.sans, fontWeight: 300, fontSize: 210, color: C.white, opacity: on}}>06:00</div>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', left: 70, right: 70, top: 640 + i * 150, height: 120, borderRadius: 28, background: 'rgba(255,255,255,0.12)', opacity: prog(t, S.cuts[1] + 0.14 + i * 0.07, S.cuts[1] + 0.22 + i * 0.07)}} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
const SunCrest: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, S.cuts[2], S.text + 0.3);
  const tilt = (1 - E.out(p)) * 220;
  const rise = lerp(1500, 1180, E.outSoft(p));
  return (
    <AbsoluteFill style={{background: C.navy}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translateY(${-tilt}px)`}}>
        <defs>
          <linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.navy} />
            <stop offset="65%" stopColor={C.blue} />
            <stop offset="100%" stopColor={C.pink} />
          </linearGradient>
        </defs>
        <rect width={W} height={H + 240} fill="url(#scSky)" />
        <Sun cx={540} cy={rise} r={380} id="sc" />
        {/* window mullions in silhouette */}
        <rect x={0} y={0} width={70} height={H + 240} fill="#0B0909" />
        <rect x={1010} y={0} width={70} height={H + 240} fill="#0B0909" />
        <rect x={510} y={0} width={60} height={H + 240} fill="#0B0909" />
        <rect x={0} y={860} width={W} height={50} fill="#0B0909" />
        <rect x={0} y={1420} width={W} height={600} fill="#0B0909" />
      </svg>
    </AbsoluteFill>
  );
};

/** Shot D — "YOUR DAY STARTS BEFORE YOU REALISE IT." over the window, a light sweep, then a dive into the full stop. */
const Title: React.FC<{t: number}> = ({t}) => {
  const w = S.words;
  const rotY = kf(t, [S.text, 6.5, S.dive], [16, 0, -6], E.inOut);
  const lift = kf(t, [6.4, 7.0], [0, -220], E.inOut);
  const sweep = kf(t, [6.6, 7.9], [-0.4, 1.4], E.inOut);
  const dive = prog(t, S.dive, 9.0, E.inOut);
  const ds = Math.pow(90, dive);
  // the full stop of "IT." is the dive target
  const tx = 257;
  const ty = 1322;
  return (
    <AbsoluteFill style={{perspective: 1400}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${tx}px ${ty}px`, transform: `scale(${ds})`}}>
        <div style={{position: 'absolute', left: 90, top: 560 + lift, transform: `rotateY(${rotY}deg)`, transformOrigin: '0 50%'}}>
          <Word t={t} at={w[0]} text="YOUR DAY" size={168} mode="slam" />
          <Word t={t} at={w[1]} text="STARTS" size={168} mode="rise" color={C.orange} />
          <Word t={t} at={w[2]} text="BEFORE" size={168} mode="rise" />
          <div style={{display: 'flex', gap: 34}}>
            <Word t={t} at={w[3]} text="YOU" size={168} mode="drop" />
          </div>
          <Word t={t} at={w[4]} text="REALISE" size={168} mode="track" />
          <div style={{display: 'flex', alignItems: 'baseline'}}>
            <Word t={t} at={w[5]} text="IT" size={168} mode="slam" />
            <Word t={t} at={w[5] + 0.18} text="." size={168} mode="slam" color={C.coral} />
          </div>
        </div>
        {/* the window light passes across the words */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(105deg, rgba(0,0,0,0) ${(sweep - 0.18) * 100}%, rgba(255,196,107,0.35) ${sweep * 100}%, rgba(0,0,0,0) ${(sweep + 0.18) * 100}%)`,
            mixBlendMode: 'overlay',
            pointerEvents: 'none',
          }}
        />
      </div>
      {dive > 0.6 && <AbsoluteFill style={{background: C.coral, opacity: prog(dive, 0.6, 1)}} />}
    </AbsoluteFill>
  );
};

export const Scene1: React.FC<{t: number}> = ({t}) => {
  if (t >= 9.02) return null;
  // the title sits over a dimmed version of the sunrise window, which keeps rising
  const bg = t >= S.text;
  return (
    <AbsoluteFill>
      {t < S.room && <ClockMacro t={t} />}
      {t >= S.room && t < S.cuts[0] && <Room t={t} />}
      {t >= S.cuts[0] && t < S.cuts[1] && <Blinds t={t} />}
      {t >= S.cuts[1] && t < S.cuts[2] && <Phone t={t} />}
      {t >= S.cuts[2] && (
        <AbsoluteFill style={{filter: bg ? `brightness(${kf(t, [S.text, S.text + 0.6], [1, 0.45])})` : undefined, transform: bg ? `scale(${kf(t, [S.text, 9], [1, 1.12])})` : undefined}}>
          <SunCrest t={t} />
        </AbsoluteFill>
      )}
      {bg && <Title t={t} />}
    </AbsoluteFill>
  );
};
