import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Word} from './lib';
import {C, E, F, H, W, clamp, hash, kf, lerp, prog} from './theme';
import T from './timeline.json';

const S = T.s4;
const A = S.acts;
const STAMP = ['06:02', '06:09', '06:18', '06:31', '06:40', '07:00'];
const NAME = ['HYDRATE', 'MOVE', 'PLAN', 'WRITE', 'FOCUS', 'MOMENTUM'];

/** a0 — top-down glass: ripples expand (the ripple becomes the next shot's ring). */
const Hydrate: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, A[0], A[1]);
  const rot = lerp(-30, 25, E.inOut(p));
  const fill = prog(t, A[0] + 0.1, A[0] + 1.5, E.outSoft);
  const exitR = prog(t, A[1] - 0.35, A[1], E.in);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="h2o">
          <stop offset="0%" stopColor={C.amber} stopOpacity={0.9} />
          <stop offset="70%" stopColor={C.orange} stopOpacity={0.55} />
          <stop offset="100%" stopColor={C.crimson} stopOpacity={0.4} />
        </radialGradient>
      </defs>
      <g transform={`translate(540,1020) rotate(${rot}) scale(${1 + exitR * 2.5})`}>
        <circle r={330} fill="none" stroke={C.white} strokeWidth={5} opacity={0.85} />
        <circle r={300} fill="none" stroke={C.white} strokeWidth={2} opacity={0.3} />
        <circle r={300 * fill} fill="url(#h2o)" />
        {[0, 1, 2, 3].map((k) => {
          const rp = ((t - A[0] + k * 0.38) % 1.5) / 1.5;
          return <circle key={k} r={300 * rp * fill} fill="none" stroke={C.amber} strokeWidth={4} opacity={(1 - rp) * fill} />;
        })}
        {/* the stream */}
        <line x1={0} y1={-1200} x2={0} y2={0} stroke={C.amber} strokeWidth={22 * (1 - prog(t, A[0] + 1.2, A[0] + 1.5))} strokeLinecap="round" opacity={0.9} />
      </g>
    </svg>
  );
};

/** a1 — movement: a breathing ring with a rising pulse trace, camera dollies sideways. */
const Move: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, A[1], A[2]);
  const inR = prog(t, A[1], A[1] + 0.35, E.out);
  const breath = 0.5 + 0.5 * Math.sin((t - A[1]) * Math.PI * 1.6 - Math.PI / 2);
  const dolly = lerp(160, -160, E.inOut(p));
  const r = lerp(990, 260, inR) + 50 * breath;
  const pts = new Array(160).fill(0).map((_, i) => {
    const x = i * 9 - 180 + dolly * 1.6;
    const tt = (t - A[1]) * 2.2 - i * 0.02;
    const beat = Math.pow(Math.max(0, Math.sin(tt * Math.PI * 2)), 14) * 160;
    const amp = clamp((t - A[1]) / 1.6);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${(1500 - beat * amp - i * 0.6 * amp).toFixed(1)}`;
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${540 + dolly},880)`}>
        <circle r={r} fill="none" stroke={C.orange} strokeWidth={6} />
        <circle r={r * 0.82} fill="none" stroke={C.orange} strokeWidth={2} opacity={0.4} />
        {new Array(24).fill(0).map((_, i) => {
          const a = (i / 24) * Math.PI * 2 + (t - A[1]) * 0.6;
          const l = 30 + 60 * breath * (i % 2 ? 0.5 : 1);
          return <line key={i} x1={Math.cos(a) * (r + 16)} y1={Math.sin(a) * (r + 16)} x2={Math.cos(a) * (r + 16 + l)} y2={Math.sin(a) * (r + 16 + l)} stroke={C.amber} strokeWidth={4} strokeLinecap="round" />;
        })}
        <circle r={60 + 40 * breath} fill={C.coral} opacity={0.85} />
      </g>
      <path d={pts.join(' ')} fill="none" stroke={C.coral} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
};

/** a2 — plan: a time-blocked morning, tilted in 3D; three blocks drop into place. */
const Plan: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, A[2], A[3]);
  const rotX = lerp(38, 18, E.inOut(p));
  const rotZ = lerp(-14, -4, E.inOut(p));
  const blocks = [
    {row: 1, len: 2, txt: 'MOST IMPORTANT TASK', at: A[2] + 0.35},
    {row: 3, len: 1, txt: 'PRIORITY 2', at: A[2] + 0.75},
    {row: 4, len: 1, txt: 'PRIORITY 3', at: A[2] + 1.05},
  ];
  return (
    <AbsoluteFill style={{perspective: 1600}}>
      <div style={{position: 'absolute', left: 120, top: 600, width: 840, height: 1020, transform: `rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${1.05 - 0.05 * p})`, transformStyle: 'preserve-3d'}}>
        {new Array(6).fill(0).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: i * 168, height: 168, borderTop: `2px solid ${C.dim}`, opacity: prog(t, A[2] + i * 0.03, A[2] + 0.2 + i * 0.03)}}>
            <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 30, color: C.mute, letterSpacing: '0.12em', marginTop: 10}}>{`0${6 + Math.floor(i / 2)}:${i % 2 ? '30' : '00'}`}</div>
          </div>
        ))}
        {blocks.map((b, i) => {
          const d = prog(t, b.at, b.at + 0.3, E.snap);
          if (t < b.at) return null;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 160,
                right: 10,
                top: b.row * 168 + 10,
                height: b.len * 168 - 20,
                background: i === 0 ? C.crimson : '#3A1416',
                border: `3px solid ${C.edge}`,
                borderRadius: 12,
                transform: `translateZ(${(1 - d) * 400}px) translateY(${(1 - d) * -120}px)`,
                opacity: clamp(d * 2),
                boxShadow: `0 ${30 * (1 - d) + 10}px 50px rgba(0,0,0,0.5)`,
                fontFamily: F.sans,
                fontWeight: 700,
                fontSize: 38,
                color: C.white,
                padding: '22px 28px',
                letterSpacing: '0.06em',
                boxSizing: 'border-box',
              }}
            >
              {b.txt}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** a3 — writing the top three: a pen line traced in close-up, camera following the nib. */
const Write: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, A[3] + 0.1, A[4] - 0.25, E.inOut);
  const words = ['1 — THE ONE THING', '2 — CALL BACK', '3 — TRAIN'];
  const lineP = (i: number) => clamp(p * 3 - i);
  const active = Math.min(2, Math.floor(p * 3));
  const nibX = 140 + 760 * lineP(active);
  const nibY = 1060 + active * 210;
  const camX = -(nibX - 540) * 0.5;
  const camY = -(nibY - 960) * 0.6;
  return (
    <AbsoluteFill style={{background: '#1E1A18'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${camX}px,${camY * 0.4}px) scale(1.1) rotate(-3deg)`, transformOrigin: '540px 960px'}}>
        <div style={{position: 'absolute', left: 60, top: 720, width: 960, height: 1000, background: '#2A2425', border: `2px solid ${C.dim}`, borderRadius: 8, boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}}>
          {new Array(9).fill(0).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: 50, right: 50, top: 150 + i * 105, height: 2, background: 'rgba(240,90,90,0.22)'}} />
          ))}
          <div style={{position: 'absolute', left: 80, top: 120, fontFamily: F.sans, fontWeight: 800, fontSize: 62, color: C.coral, letterSpacing: '0.08em', opacity: prog(t, A[3], A[3] + 0.2)}}>TODAY</div>
          {words.map((w, i) => (
            <div key={i} style={{position: 'absolute', left: 80, top: 300 + i * 210, fontFamily: F.sans, fontWeight: 600, fontSize: 64, color: C.white, whiteSpace: 'nowrap', clipPath: `inset(0 ${100 - lineP(i) * 100}% 0 0)`}}>
              {w}
            </div>
          ))}
        </div>
        {/* nib */}
        <div style={{position: 'absolute', left: nibX + 4, top: nibY - 40, width: 18, height: 300, background: `linear-gradient(180deg, ${C.coral}, ${C.crimson})`, borderRadius: 9, transform: 'rotate(28deg)', transformOrigin: '0 0', boxShadow: '-12px 20px 30px rgba(0,0,0,0.4)'}} />
      </div>
    </AbsoluteFill>
  );
};

/** a4 — deep focus: one window in the dark, a focus ring counting down fast; push in. */
const Focus: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, A[4], A[5]);
  const push = lerp(0.85, 1.25, E.inOut(p));
  const ring = p;
  const secs = Math.max(0, Math.round(25 * 60 * (1 - p * 0.6)));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return (
    <AbsoluteFill style={{background: '#0C0A0B'}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`}}>
        <div style={{position: 'absolute', left: 120, top: 520, width: 840, height: 880, background: '#161314', border: `2px solid ${C.dim}`, borderRadius: 18, boxShadow: `0 0 160px rgba(252,149,57,${0.12 + 0.18 * p})`}}>
          <div style={{position: 'absolute', left: 30, top: 26, display: 'flex', gap: 14}}>
            {[C.coral, C.dim, C.dim].map((c, i) => (
              <div key={i} style={{width: 22, height: 22, borderRadius: 11, background: c}} />
            ))}
          </div>
          <svg width={840} height={880} style={{position: 'absolute', inset: 0}}>
            <circle cx={420} cy={420} r={250} fill="none" stroke={C.dim} strokeWidth={14} />
            <circle cx={420} cy={420} r={250} fill="none" stroke={C.orange} strokeWidth={14} strokeLinecap="round" strokeDasharray={2 * Math.PI * 250} strokeDashoffset={2 * Math.PI * 250 * (1 - ring)} transform="rotate(-90 420 420)" />
            <text x={420} y={455} textAnchor="middle" fontFamily={F.sans} fontWeight={300} fontSize={120} fill={C.white}>{`${mm}:${ss}`}</text>
            <text x={420} y={760} textAnchor="middle" fontFamily={F.sans} fontWeight={600} fontSize={34} letterSpacing="8" fill={C.mute}>ONE TASK · NO INPUTS</text>
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** a5 — the chain: every action rolls along one track, faster and faster. */
const Chain: React.FC<{t: number}> = ({t}) => {
  const d = Math.max(0, t - A[5]);
  const travel = 260 * d + 420 * d * d;
  const icons = ['○', '◎', '▤', '✎', '◷'];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {new Array(40).fill(0).map((_, i) => {
          const y = 300 + hash(i) * 1300;
          const len = 80 + 500 * clamp(d / 1.5) * hash(i * 2);
          const x = ((hash(i * 3) * W - travel * (0.6 + hash(i))) % W + W) % W;
          return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke={C.orange} strokeOpacity={0.25} strokeWidth={2} />;
        })}
        <line x1={0} y1={1125} x2={W} y2={1125} stroke={C.orange} strokeOpacity={0.5} strokeWidth={4} />
      </svg>
      {icons.map((ic, i) => {
        const x = 900 - i * 300;
        const roll = travel * (0.3 + i * 0.05);
        const xx = ((x + 1800 - roll) % 1800) - 300;
        return (
          <div key={i} style={{position: 'absolute', left: xx, top: 880 + Math.sin(roll * 0.02 + i) * 30, width: 240, height: 240, borderRadius: 120, boxShadow: `0 0 ${40 + 60 * clamp(d)}px rgba(252,149,57,0.45)`, background: i % 2 ? C.crimson : '#2A1416', border: `3px solid ${C.edge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, color: C.amber, transform: `rotate(${-roll * 0.6}deg)`}}>
            {ic}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const Scene4: React.FC<{t: number}> = ({t}) => {
  if (t < 32.95 || t >= 46.3) return null;
  const idx = A.filter((a) => t >= a).length - 1;
  const local = t - A[Math.max(0, idx)];
  // match-cut flash between actions
  const flash = idx > 0 && local < 0.12 ? 1 - local / 0.12 : 0;
  // momentum meter: chevrons accelerating
  const speed = clamp((t - A[0]) / (46 - A[0]));
  const phase = (t - A[0]) * (1 + speed * 7);
  const bgIn = prog(t, 32.95, 33.3);
  const out = prog(t, 45.9, 46.3);
  const txtTop = kf(t, [S.txt[0], S.txt[3], 45.0], [190, 170, 150], E.inOut);
  return (
    <AbsoluteFill style={{background: C.char, opacity: bgIn * (1 - out)}}>
      {idx <= 0 && <Hydrate t={t} />}
      {idx === 1 && <Move t={t} />}
      {idx === 2 && <Plan t={t} />}
      {idx === 3 && <Write t={t} />}
      {idx === 4 && <Focus t={t} />}
      {idx === 5 && <Chain t={t} />}
      {flash > 0 && <AbsoluteFill style={{background: C.orange, opacity: flash * 0.35, mixBlendMode: 'screen'}} />}
      {/* the clock advancing through the first hour + the action's name */}
      <div style={{position: 'absolute', left: 80, top: 1640, display: 'flex', alignItems: 'baseline', gap: 26}}>
        <div style={{fontFamily: F.sans, fontWeight: 300, fontSize: 92, color: C.white, fontVariantNumeric: 'tabular-nums'}}>{STAMP[Math.max(0, idx)]}</div>
        <div key={idx} style={{fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: '0.3em', color: C.orange, transform: `translateY(${(1 - prog(local, 0, 0.3, E.out)) * 30}px)`, opacity: prog(local, 0, 0.25)}}>
          {NAME[Math.max(0, idx)]}
        </div>
      </div>
      <svg width={W} height={60} style={{position: 'absolute', left: 0, top: 1800}}>
        {new Array(14).fill(0).map((_, i) => {
          const x = ((i * 90 + phase * 120) % 1260) - 90;
          return <path key={i} d={`M${x},10 L${x + 28},30 L${x},50`} fill="none" stroke={C.orange} strokeWidth={6} strokeOpacity={0.15 + 0.6 * speed} />;
        })}
      </svg>
      {/* type builds one word per action */}
      <div style={{position: 'absolute', left: 80, top: txtTop}}>
        <Word t={t} at={S.txt[0]} out={S.txtOut} text="MOMENTUM" size={128} mode="track" outMode="scatter" />
        <div style={{display: 'flex', gap: 30}}>
          <Word t={t} at={S.txt[1]} out={S.txtOut} text="IS BUILT" size={96} mode="rise" weight={600} outMode="scatter" />
        </div>
        <div style={{display: 'flex', gap: 28, alignItems: 'baseline'}}>
          <Word t={t} at={S.txt[2]} out={S.txtOut} text="THROUGH" size={96} mode="rise" weight={600} outMode="scatter" />
          <Word t={t} at={S.txt[3]} out={S.txtOut} text="ACTION." size={128} mode="slam" color={C.orange} outMode="scatter" />
        </div>
      </div>
    </AbsoluteFill>
  );
};
