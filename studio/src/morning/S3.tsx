import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Card, Word} from './lib';
import {C, E, F, H, W, clamp, hash, kf, lerp, prog, shake} from './theme';
import T from './timeline.json';

const S = T.s3;
const PULLS = [
  '47 UNREAD',
  'BREAKING NEWS',
  'YOU WERE TAGGED',
  '3 MISSED CALLS',
  'SALE ENDS TODAY',
  'REPLY NEEDED',
  'TRENDING NOW',
  'AUTOPLAY IN 5',
  'WHO VIEWED YOU',
  'LIVE NOW',
  'DID YOU SEE THIS?',
  '12 NEW LIKES',
  'URGENT?',
  'NEW EPISODE',
  'FLASH SALE',
  'JUST ONE MORE',
];
// where each distraction lands (around the frame, in two rings)
const SPOT = PULLS.map((_, i) => {
  const a = (i / PULLS.length) * Math.PI * 2 + hash(i) * 0.5;
  const r = i % 2 === 0 ? 560 : 420;
  return {x: 540 + Math.cos(a) * r * 0.78, y: 960 + Math.sin(a) * r * 1.35, a};
});

/** The orb of attention, yanked by every distraction until one decision cuts every tether. */
export const Scene3: React.FC<{t: number}> = ({t}) => {
  if (t < 20.95 || t >= 33.05) return null;
  const cut = S.cut;
  const decided = t >= S.decide;
  // orb displacement: each new pull yanks it toward that card (damped spring), until the cut
  let ox = 0;
  let oy = 0;
  S.pulls.forEach((at, i) => {
    if (t < at) return;
    const tt = Math.min(t, cut) - at;
    const k = Math.exp(-tt * 3.2) * Math.sin(tt * 18 + 0.4) * 0.6 + (1 - Math.exp(-tt * 6)) * 0.12;
    ox += (SPOT[i].x - 540) * k * 0.55;
    oy += (SPOT[i].y - 960) * k * 0.55;
  });
  const settle = prog(t, cut, cut + 0.9, E.out);
  ox *= 1 - settle;
  oy *= 1 - settle;
  const tighten = prog(t, S.tighten, S.decide, E.inOut);
  const freeze = decided && t < cut ? 1 : 0;
  const sk = shake(t, (4 + 14 * tighten) * (decided ? 0 : 1), 7, 13);
  const roll = kf(t, [30.3, 31.3, 32.4, 33], [0, -9, -9, 0], E.inOut);
  const camS = (1 + 0.32 * tighten - 0.32 * prog(t, cut, cut + 0.8, E.out)) * kf(t, [29.0, 30.3, 31.4, 33], [1, 1.12, 0.92, 1.0], E.inOut);
  const camR = 6 * tighten * (1 - settle) + roll;
  // beam and re-orientation after the decision
  const beam = prog(t, S.beam, S.beam + 0.7, E.expo);
  const rise = kf(t, [S.beam + 0.6, S.txtOut + 0.4], [0, -760], E.inOut);
  const orbX = 540 + ox;
  const orbY = 960 + oy + rise;
  const red = tighten * (1 - settle);
  const n = S.pulls.filter((p) => t >= p).length;
  return (
    <AbsoluteFill style={{background: C.char, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 55% at 50% 50%, rgba(121,7,9,0) 30%, rgba(121,7,9,${0.65 * red}) 100%)`}} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${orbX}px ${orbY}px`, transform: `translate(${sk.x}px,${sk.y}px) scale(${camS}) rotate(${camR}deg)`}}>
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {/* after the decision: converging guide lines — a direction */}
          {beam > 0 &&
            new Array(11).fill(0).map((_, i) => {
              const x = (i - 5) * 150;
              return <line key={i} x1={540 + x * 2.4} y1={1920 + 200} x2={orbX + x * 0.05} y2={orbY} stroke={C.orange} strokeOpacity={0.18 * beam} strokeWidth={2} />;
            })}
          {beam > 0 && (
            <>
              <line x1={orbX} y1={orbY} x2={orbX} y2={orbY - 2200 * beam} stroke={C.amber} strokeWidth={10} />
              <line x1={orbX} y1={orbY} x2={orbX} y2={orbY - 2200 * beam} stroke={C.orange} strokeWidth={60} strokeOpacity={0.25} style={{filter: 'blur(16px)'}} />
            </>
          )}
          {/* direction pulses: the decision propagates */}
          {[29.0, 30.2, 31.4, 32.4].map((p0, k) => {
            const q = prog(t, p0, p0 + 1.3, E.out);
            if (q <= 0 || q >= 1) return null;
            return <circle key={k} cx={orbX} cy={orbY} r={60 + q * 900} fill="none" stroke={C.amber} strokeWidth={6 * (1 - q)} opacity={0.8 * (1 - q)} />;
          })}
          {/* energy travelling up the beam */}
          {beam >= 1 &&
            new Array(6).fill(0).map((_, k) => {
              const yy = orbY - (((t - S.beam) * 900 + k * 330) % 1980);
              return <path key={k} d={`M${orbX - 34},${yy + 26} L${orbX},${yy} L${orbX + 34},${yy + 26}`} fill="none" stroke={C.amber} strokeWidth={6} strokeLinecap="round" opacity={0.85} />;
            })}
          {/* flowing guide lines */}
          {beam > 0 &&
            new Array(11).fill(0).map((_, i) => {
              const x = (i - 5) * 150;
              return <line key={`f${i}`} x1={540 + x * 2.4} y1={2120} x2={orbX + x * 0.05} y2={orbY} stroke={C.amber} strokeOpacity={0.5 * beam} strokeWidth={4} strokeDasharray="30 170" strokeDashoffset={-(t - S.beam) * 520} />;
            })}
          {/* tethers */}
          {S.pulls.map((at, i) => {
            if (t < at) return null;
            const p = prog(t, at, at + 0.25, E.out);
            const s = SPOT[i];
            const snap = prog(t, cut, cut + 0.35, E.out);
            if (snap >= 1) return null;
            const mx = lerp(orbX, s.x, 0.5);
            const my = lerp(orbY, s.y, 0.5);
            if (snap > 0) {
              // tether breaks: two halves recoil to their ends
              return (
                <g key={i} opacity={1 - snap}>
                  <line x1={orbX} y1={orbY} x2={lerp(mx, orbX, snap)} y2={lerp(my, orbY, snap)} stroke={C.coral} strokeWidth={3} />
                  <line x1={s.x} y1={s.y} x2={lerp(mx, s.x, snap)} y2={lerp(my, s.y, snap)} stroke={C.coral} strokeWidth={3} />
                </g>
              );
            }
            return <line key={i} x1={orbX} y1={orbY} x2={lerp(orbX, s.x, p)} y2={lerp(orbY, s.y, p)} stroke={i % 3 === 0 ? C.coral : '#6F8FC0'} strokeWidth={3} strokeOpacity={0.75} />;
          })}
          {/* the orb */}
          <circle cx={orbX} cy={orbY} r={120 + 40 * beam} fill={beam > 0 ? C.orange : C.coral} opacity={0.18} style={{filter: 'blur(20px)'}} />
          <circle cx={orbX} cy={orbY} r={46 + 10 * beam} fill={beam > 0 ? C.amber : C.coral} />
          <circle cx={orbX} cy={orbY} r={22} fill="#fff" opacity={0.9} />
        </svg>
        {/* distractions */}
        {S.pulls.map((at, i) => {
          if (t < at) return null;
          const s = SPOT[i];
          const p = prog(t, at, at + 0.22, E.out);
          const from = {x: 540 + Math.cos(s.a) * 1400, y: 960 + Math.sin(s.a) * 1900};
          const away = prog(t, cut, cut + 0.7, E.in);
          if (away >= 1) return null;
          const x = lerp(from.x, s.x, p) + (s.x - 540) * away * 1.6;
          const y = lerp(from.y, s.y, p) + (s.y - 960) * away * 1.6;
          const jit = freeze ? 0 : Math.sin(t * 30 + i) * 3 * (1 - away);
          return (
            <Card
              key={i}
              x={x + jit}
              y={y}
              w={420}
              h={84}
              text={PULLS[i]}
              tone={i % 3 === 0 ? 'crimson' : 'steel'}
              size={28}
              style={{opacity: 1 - away, filter: decided ? `grayscale(${prog(t, S.decide, cut)}) brightness(${1 - 0.5 * prog(t, S.decide, cut)})` : undefined}}
            />
          );
        })}
      </div>
      {/* counter of competing demands */}
      <div style={{position: 'absolute', left: 70, top: 120, fontFamily: F.sans, fontWeight: 500, fontSize: 30, letterSpacing: '0.28em', color: C.mute, opacity: (1 - settle) * prog(t, 21.3, 21.6)}}>
        DEMANDS ON YOUR ATTENTION <span style={{color: C.coral, fontWeight: 800}}>{String(n).padStart(2, '0')}</span>
      </div>
      {/* the one decision */}
      {decided && t < cut + 1.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1340, display: 'flex', justifyContent: 'center', opacity: 1 - prog(t, cut + 0.7, cut + 1.1)}}>
          <div
            style={{
              background: C.crimson,
              border: `3px solid ${C.edge}`,
              borderRadius: 14,
              padding: '30px 46px',
              display: 'flex',
              alignItems: 'center',
              gap: 30,
              transform: `scale(${lerp(1.4, 1, prog(t, S.decide, S.decide + 0.2, E.snap))})`,
              opacity: prog(t, S.decide, S.decide + 0.08),
            }}
          >
            <div style={{width: 74, height: 74, borderRadius: 12, border: `4px solid ${C.white}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={56} height={56}>
                <path d="M8,30 L22,44 L48,12" fill="none" stroke={C.white} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={70} strokeDashoffset={70 * (1 - prog(t, S.decide + 0.08, cut))} />
              </svg>
            </div>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 52, color: C.white, letterSpacing: '0.04em'}}>DECIDE WHAT MATTERS</div>
          </div>
        </div>
      )}
      {freeze > 0 && <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(255,255,255,0) ${prog(t, S.decide, cut) * 100 - 4}%, rgba(255,220,200,0.5) ${prog(t, S.decide, cut) * 100}%, rgba(255,255,255,0) ${prog(t, S.decide, cut) * 100 + 1}%)`}} />}
      {t >= cut && t < cut + 0.25 && <AbsoluteFill style={{background: '#FFF3E6', opacity: 0.5 * (1 - prog(t, cut, cut + 0.25))}} />}
      {/* type */}
      <div style={{position: 'absolute', left: 80, top: 1180 + rise * 0.15}}>
        <Word t={t} at={S.txt} out={S.txtOut} text="THE FIRST" size={124} mode="rise" outMode="up" />
        <Word t={t} at={S.txt + 0.3} out={S.txtOut} text="DECISION" size={124} mode="rise" color={C.orange} outMode="up" />
        <div style={{height: 26}} />
        <Word t={t} at={S.txt + 1.0} out={S.txtOut + 0.1} text="SETS THE TONE." size={84} mode="track" weight={600} spacing={0.06} outMode="up" />
      </div>
      <div style={{position: 'absolute', left: 80, top: 1160 + rise * 0.15, width: clamp(prog(t, S.txt + 0.9, S.txt + 1.5, E.out)) * 300 * (1 - prog(t, S.txtOut, S.txtOut + 0.3)), height: 5, background: C.coral, transform: 'translateY(300px)'}} />
    </AbsoluteFill>
  );
};
