import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Card, Word} from './lib';
import {C, E, F, H, W, clamp, hash, kf, lerp, noise, prog, shake} from './theme';
import T from './timeline.json';

const S = T.s2;
const NOTIFS = [
  ['14 new messages', 'Group chat'],
  ['You were mentioned', 'Thread'],
  ['Breaking news', 'Alerts'],
  ['3 missed calls', 'Phone'],
  ['Inbox: 47 unread', 'Mail'],
  ['Flash sale ends soon', 'Shop'],
  ['Someone viewed you', 'Network'],
  ['Trending now', 'Video'],
  ['Reply needed', 'Work'],
  ['New episode', 'Stream'],
  ['12 likes', 'Social'],
  ['Reminder: overdue', 'Tasks'],
];

/** Reactive half: cold phone light, notifications piling up, jittery camera. */
const Reactive: React.FC<{t: number; w: number; h: number}> = ({t, w, h}) => {
  const sk = shake(t, 6 + 10 * prog(t, 10.3, 12.6), 3, 11);
  return (
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 70% at 50% 60%, #1A2433 0%, #0B0E14 70%)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translate(${sk.x}px,${sk.y}px)`}}>
        {S.notifs.map((at, i) => {
          if (t < at) return null;
          const p = prog(t, at, at + 0.28, E.out);
          const settle = i * 46;
          const x = w / 2 + (hash(i * 3.3) - 0.5) * 120;
          const y = lerp(-80, h * 0.25 + settle * 0.75, p) + (t - at) * 6;
          const r = (hash(i * 5.1) - 0.5) * 10 * p;
          return <Card key={i} x={x} y={y} w={680} h={96} text={NOTIFS[i][0]} sub={NOTIFS[i][1]} tone={i % 3 === 0 ? 'crimson' : 'steel'} size={30} style={{transform: `rotate(${r}deg)`}} />;
        })}
      </div>
      {/* red badge counter */}
      {t > S.notifs[0] && (
        <div style={{position: 'absolute', right: 60, top: 40, minWidth: 92, height: 92, borderRadius: 46, background: C.coral, color: '#fff', fontFamily: F.sans, fontWeight: 800, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 18px', transform: `scale(${1 + 0.25 * Math.exp(-((t - Math.max(...S.notifs.filter((n) => n <= t))) / 0.1))})`}}>
          {S.notifs.filter((n) => n <= t).length * 4 + 3}
        </div>
      )}
    </div>
  );
};

/** Intentional half: warm light, one deliberate thing at a time, steady camera. */
const Intentional: React.FC<{t: number; w: number; h: number}> = ({t, w, h}) => {
  const drift = (t - 9) * 8;
  const [c0, c1, c2] = S.calm;
  const fill = prog(t, c0, c0 + 1.0, E.outSoft);
  const write = prog(t, c1, c1 + 0.9, E.inOut);
  const sun = prog(t, c2, c2 + 0.8, E.outSoft);
  return (
    <div style={{position: 'absolute', inset: 0, backgroundColor: C.char, backgroundImage: `radial-gradient(ellipse 90% 80% at 85% 0%, rgba(252,149,57,${0.14 + 0.3 * sun}) 0%, rgba(23,21,22,0) 65%)`, overflow: 'hidden'}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0, transform: `translateX(${-drift}px)`}}>
        {/* glass of water */}
        <g transform={`translate(${w * 0.26},${h * 0.56}) scale(1.35)`}>
          <path d="M-70,-150 L70,-150 L56,150 L-56,150 Z" fill="none" stroke={C.white} strokeWidth={4} opacity={0.8} />
          <clipPath id="glassClip">
            <path d="M-68,-148 L68,-148 L55,148 L-55,148 Z" />
          </clipPath>
          <g clipPath="url(#glassClip)">
            <rect x={-80} y={150 - 280 * fill} width={160} height={300} fill={C.orange} opacity={0.55} />
            <path d={`M-80,${150 - 280 * fill} Q -40,${146 - 280 * fill + Math.sin(t * 6) * 5} 0,${150 - 280 * fill} T 80,${150 - 280 * fill}`} stroke={C.amber} strokeWidth={3} fill="none" />
          </g>
        </g>
        {/* the plan, written once */}
        <g transform={`translate(${w * 0.52},${h * 0.36})`}>
          {['1  Decide', '2  Move', '3  Begin'].map((s, i) => (
            <text key={i} x={0} y={i * 104} fontFamily={F.sans} fontWeight={600} fontSize={74} fill={C.white} opacity={clamp(write * 3 - i)} letterSpacing="0.04em">
              {s}
            </text>
          ))}
          <line x1={0} y1={330} x2={420 * write} y2={330} stroke={C.coral} strokeWidth={4} />
        </g>
      </svg>
    </div>
  );
};

/** 24-hour dial, identical on both sides. */
const Dial: React.FC<{t: number; cx: number; cy: number; r: number; col: string}> = ({t, cx, cy, r, col}) => {
  const a = ((t - S.diag) / 1.6) * Math.PI * 2 - Math.PI / 2;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={col} strokeOpacity={0.3} strokeWidth={3} />
      {new Array(24).fill(0).map((_, i) => {
        const q = (i / 24) * Math.PI * 2 - Math.PI / 2;
        const l = i % 6 === 0 ? 34 : 16;
        return <line key={i} x1={cx + Math.cos(q) * r} y1={cy + Math.sin(q) * r} x2={cx + Math.cos(q) * (r - l)} y2={cy + Math.sin(q) * (r - l)} stroke={col} strokeWidth={i % 6 === 0 ? 5 : 3} />;
      })}
      <line x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 40)} y2={cy + Math.sin(a) * (r - 40)} stroke={col} strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={10} fill={col} />
    </svg>
  );
};

/** Infinite feed vs. a checklist (left / right). */
const Feed: React.FC<{t: number}> = ({t}) => {
  const v = (t - S.swap) * 1500 * (1 + (t - S.swap) * 0.4);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#0B0E14', overflow: 'hidden'}}>
      {new Array(14).fill(0).map((_, i) => {
        const y = ((i * 230 - v) % (14 * 230) + 14 * 230) % (14 * 230) - 230;
        return (
          <div key={i} style={{position: 'absolute', left: 40, right: 40, top: y, height: 200, borderRadius: 16, background: i % 4 === 0 ? '#2A1416' : '#18202C', filter: 'blur(3px)', opacity: 0.9}}>
            <div style={{position: 'absolute', left: 24, top: 24, width: 70, height: 70, borderRadius: 35, background: i % 4 === 0 ? C.coral : '#3E5070'}} />
            <div style={{position: 'absolute', left: 116, top: 34, right: 30, height: 18, background: '#3A4A63', borderRadius: 9}} />
            <div style={{position: 'absolute', left: 116, top: 74, right: 120, height: 14, background: '#2A3446', borderRadius: 7}} />
          </div>
        );
      })}
    </div>
  );
};
const Checklist: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 100% 70% at 50% 30%, #3A1E14 0%, ${C.char} 70%)`}}>
    {['WATER', 'MOVE', 'PLAN'].map((s, i) => {
      const k = prog(t, S.ticks[i], S.ticks[i] + 0.22, E.snap);
      return (
        <div key={i} style={{position: 'absolute', left: 60, top: 640 + i * 220, display: 'flex', alignItems: 'center', gap: 36}}>
          <div style={{width: 96, height: 96, borderRadius: 14, border: `4px solid ${k > 0 ? C.orange : C.dim}`, background: k > 0 ? 'rgba(252,149,57,0.18)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={70} height={70}>
              <path d="M12,38 L30,54 L60,16" fill="none" stroke={C.orange} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - k)} />
            </svg>
          </div>
          <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 64, letterSpacing: '0.12em', color: k > 0 ? C.white : C.mute}}>{s}</div>
        </div>
      );
    })}
  </div>
);

/** Two paths from one start. */
const Diverge: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, S.diverge, S.diverge + 2.2, E.inOut);
  const camY = kf(t, [S.diverge, S.out + 0.3], [0, 420], E.inOut);
  const ox = 540;
  const oy = 1700;
  const n = 120;
  const good = new Array(n + 1).fill(0).map((_, i) => {
    const u = (i / n) * p;
    return [ox + u * 330 + Math.pow(u, 2) * 60, oy - Math.pow(u, 0.9) * 1500] as const;
  });
  const bad = new Array(n + 1).fill(0).map((_, i) => {
    const u = (i / n) * p;
    return [ox - u * 420 + noise(u * 14, 2) * 120 * u, oy - u * 900 + noise(u * 11, 5) * 160 * u] as const;
  });
  const path = (pts: readonly (readonly [number, number])[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const end = good[n];
  const out = prog(t, S.out, S.out + 0.3);
  return (
    <AbsoluteFill style={{background: C.char}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, transform: `translateY(${camY}px)`}}>
        <defs>
          <linearGradient id="dvG" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={C.crimson} />
            <stop offset="50%" stopColor={C.orange} />
            <stop offset="100%" stopColor={C.amber} />
          </linearGradient>
        </defs>
        <path d={path(bad)} fill="none" stroke="#6F8FC0" strokeWidth={10} strokeLinecap="round" opacity={1 - out} />
        <path d={path(good)} fill="none" stroke={C.orange} strokeWidth={34} strokeLinecap="round" opacity={0.25} style={{filter: 'blur(14px)'}} />
        <path d={path(good)} fill="none" stroke="url(#dvG)" strokeWidth={12} strokeLinecap="round" />
        <circle cx={ox} cy={oy} r={20} fill={C.char} stroke={C.white} strokeWidth={5} />
        <circle cx={end[0]} cy={end[1]} r={18 + out * 30} fill={C.amber} />
      </svg>
      <div style={{position: 'absolute', left: 80, top: 1180 + camY * 0.2}}>
        <Word t={t} at={S.txtC} out={S.out - 0.1} text="COMPLETELY" size={112} mode="slide" outMode="fade" />
        <Word t={t} at={S.txtC + 0.35} out={S.out - 0.1} text="DIFFERENT" size={112} mode="rise" color={C.orange} outMode="fade" />
        <Word t={t} at={S.txtC + 0.7} out={S.out - 0.1} text="STARTS." size={112} mode="slam" outMode="fade" />
      </div>
    </AbsoluteFill>
  );
};

export const Scene2: React.FC<{t: number}> = ({t}) => {
  if (t < 8.98 || t >= 21.05) return null;
  // phase 1: split top/bottom, opening from the coral full stop
  const open = prog(t, S.split, S.split + 0.45, E.expo);
  const diagP = prog(t, S.diag, S.diag + 0.5, E.expo);
  const swapP = prog(t, S.swap, S.swap + 0.45, E.expo);
  if (t >= S.diverge) return <Diverge t={t} />;
  if (t >= S.swap) {
    // left/right — and the camera favours whichever side just acted
    const focus = S.ticks.filter((k) => t >= k).length;
    const lean = focus === 0 ? 0 : focus % 2 === 1 ? -70 : 50;
    const leanP = kf(t, [S.swap, S.ticks[0], S.ticks[0] + 0.4, S.ticks[1], S.ticks[1] + 0.4, S.ticks[2], S.ticks[2] + 0.4], [0, 0, -70, -70, 50, 50, -80], E.inOut);
    void lean;
    const sx = lerp(0, 1, swapP);
    return (
      <AbsoluteFill style={{background: C.char, overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${leanP}px) scale(${1.04 + 0.03 * Math.abs(leanP) / 70})`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 540, height: H, overflow: 'hidden', transform: `translateY(${(1 - sx) * -H}px)`}}>
            <Feed t={t} />
          </div>
          <div style={{position: 'absolute', left: 540, top: 0, width: 540, height: H, overflow: 'hidden', transform: `translateY(${(1 - sx) * H}px)`}}>
            <Checklist t={t} />
          </div>
          <div style={{position: 'absolute', left: 538, top: 0, width: 4, height: H, background: C.coral}} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 220, display: 'flex', justifyContent: 'space-around', fontFamily: F.sans, fontWeight: 600, fontSize: 30, letterSpacing: '0.3em', color: C.mute, opacity: prog(t, S.swap + 0.3, S.swap + 0.6)}}>
          <span>REACTING</span>
          <span style={{color: C.orange}}>DECIDING</span>
        </div>
      </AbsoluteFill>
    );
  }
  const angle = -16 * diagP;
  const top = 960 * open;
  return (
    <AbsoluteFill style={{background: C.coral, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -400, transform: `rotate(${angle}deg)`}}>
        {/* top: reactive */}
        <div style={{position: 'absolute', left: 400, top: 400 + 960 - top, width: W, height: top - 3, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: 960}}>
            {diagP < 1 && <Reactive t={t} w={W} h={960} />}
            {diagP > 0 && <div style={{position: 'absolute', inset: 0, background: '#0B0E14', opacity: diagP}} />}
            {diagP > 0 && <div style={{position: 'absolute', inset: 0, transform: `rotate(${-angle}deg)`}}><Dial t={t} cx={540} cy={470} r={300 * diagP} col="#6F8FC0" /></div>}
          </div>
        </div>
        {/* bottom: intentional */}
        <div style={{position: 'absolute', left: 400, top: 400 + 963, width: W, height: top - 3, overflow: 'hidden'}}>
          {diagP < 1 && <Intentional t={t} w={W} h={960} />}
          {diagP > 0 && <div style={{position: 'absolute', inset: 0, background: C.char, opacity: diagP}} />}
          {diagP > 0 && <div style={{position: 'absolute', inset: 0, transform: `rotate(${-angle}deg)`}}><Dial t={t} cx={540} cy={490} r={300 * diagP} col={C.orange} /></div>}
        </div>
      </div>
      {/* type on the seam */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 960 - 70, display: 'flex', justifyContent: 'center', transform: `rotate(${angle}deg)`}}>
        <div style={{background: C.char, padding: '6px 28px', opacity: t < S.txtA ? 0 : 1}}>
          <Word t={t} at={S.txtA} out={10.25} text="TWO PEOPLE." size={120} mode="track" outMode="scatter" />
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960 - 64, display: 'flex', justifyContent: 'center', transform: `rotate(${angle}deg)`}}>
        {t >= S.txtB && (
          <div style={{background: C.char, padding: '4px 26px'}}>
            <Word t={t} at={S.txtB} out={S.swap - 0.35} text="THE SAME 24 HOURS." size={96} mode="rise" outMode="up" />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
