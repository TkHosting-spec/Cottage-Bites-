import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Word} from './lib';
import {C, E, F, H, W, clamp, hash, kf, lerp, noise, prog} from './theme';
import T from './timeline.json';

const S = T.s5;
export const ROWS = 24;
export const COLS = 9;
const N = ROWS * COLS;
const GX0 = 170;
const GDX = 92;
const GY0 = 560;
const GDY = 50;
const ORIGIN = {x: 540, y: 380};

const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`;
};
export const rowColour = (r: number) => {
  const u = r / (ROWS - 1);
  if (u < 0.08) return C.amber;
  if (u < 0.3) return mix(C.orange, C.pink, (u - 0.08) / 0.22);
  if (u < 0.6) return mix(C.pink, C.crimson, (u - 0.3) / 0.3);
  return mix(C.crimson, '#3A1A1C', (u - 0.6) / 0.4);
};

/** Particle i: chaotic drift → its place in a 24-hour system. */
const particle = (i: number, t: number) => {
  const r = Math.floor(i / COLS);
  const c = i % COLS;
  const gx = GX0 + c * GDX;
  const gy = GY0 + r * GDY;
  // chaos: wandering positions across the whole frame
  const cx = 540 + noise(t * 0.35 + hash(i) * 30, i) * 520 + (hash(i * 2.1) - 0.5) * 400;
  const cy = 980 + noise(t * 0.3 + hash(i * 1.7) * 30, i + 400) * 860;
  const d = Math.hypot(gx - ORIGIN.x, gy - ORIGIN.y);
  const start = S.align[0] + 0.15 + (d / 1500) * 1.8 + hash(i * 4.4) * 0.35;
  const a = prog(t, start, start + 0.9, E.out);
  return {x: lerp(cx, gx, a), y: lerp(cy, gy, a), a, r, c, rot: (1 - a) * (noise(t * 0.8, i + 9) * 90)};
};

export const Scene5: React.FC<{t: number}> = ({t}) => {
  if (t < 45.95 || t >= 60.05) return null;
  const inP = prog(t, 45.95, 46.6, E.out);
  const orbit = kf(t, [46, 52.2], [-8, 6], E.inOut) * (1 - prog(t, S.pulse, S.pulse + 1.2, E.inOut));
  const zoom = kf(t, [46, 48.5, 52.2, 55], [1.35, 1.05, 1.0, 1.0], E.inOut);
  const tilt = prog(t, S.tilt, S.tilt + 2.2, E.inOut);
  const yaw = kf(t, [S.tilt, 57.5, 60], [0, -7, 5], E.inOut);
  const travel = kf(t, [S.tilt + 1, 60], [0, -260], (x) => x * x);
  const wave = (r: number) => { const ph = (t - 56.2) * 9 - r; return t > 56.2 ? Math.exp(-ph * ph * 0.5) : 0; };
  const pulse = prog(t, S.pulse, S.pulse + 1.6, E.out);
  const push = win(t, S.txtA, S.txtAOut + 0.2);
  const chaosCol = (i: number) => (hash(i * 9.3) > 0.55 ? C.coral : hash(i * 5.5) > 0.5 ? '#3E5070' : C.dim);
  return (
    <AbsoluteFill style={{background: C.char, perspective: 1300, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 40% at 50% 18%, rgba(252,149,57,${0.3 * pulse}) 0%, rgba(0,0,0,0) 70%)`}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '540px 900px',
          transform: `rotateX(${tilt * 58}deg) translateY(${tilt * 180 + travel}px) scale(${zoom * (1 + tilt * 0.35)}) rotate(${orbit + yaw}deg)`,
          opacity: inP,
        }}
      >
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          {/* the system's rails appear as particles lock in */}
          {new Array(ROWS).fill(0).map((_, r) => (
            <line key={r} x1={GX0 - 60} y1={GY0 + r * GDY} x2={GX0 + (COLS - 1) * GDX + 60} y2={GY0 + r * GDY} stroke={rowColour(r)} strokeOpacity={0.22 * prog(t, S.align[0] + 0.3 + r * 0.08, S.align[0] + 0.9 + r * 0.08)} strokeWidth={2} />
          ))}
          {/* the pulse from the first hour */}
          {pulse > 0 && pulse < 1 && <circle cx={ORIGIN.x} cy={ORIGIN.y} r={pulse * 1700} fill="none" stroke={C.amber} strokeWidth={8 * (1 - pulse)} opacity={1 - pulse} />}
          {t >= S.pulse && <circle cx={ORIGIN.x} cy={ORIGIN.y} r={26 + 6 * Math.sin(t * 5)} fill={C.amber} opacity={prog(t, S.pulse, S.pulse + 0.2)} />}
          {new Array(N).fill(0).map((_, i) => {
            const p = particle(i, t);
            // the headline pushes the chaos aside
            let y = p.y;
            if (push > 0 && p.a < 0.5) {
              const dy = y - 900;
              if (Math.abs(dy) < 240) y += Math.sign(dy || 1) * (240 - Math.abs(dy)) * push * 0.9;
            }
            const fill = p.a > 0.5 ? rowColour(p.r) : chaosCol(i);
            const wv = wave(p.r);
            const s = lerp(18 + hash(i) * 22, 30, p.a) * (1 + 0.45 * wv);
            return <rect key={i} x={p.x - s / 2} y={y - s / 2} width={s} height={s} rx={5} fill={wv > 0.5 ? C.amber : fill} opacity={lerp(0.55, p.r === 0 ? 1 : 0.9, p.a)} transform={`rotate(${p.rot} ${p.x} ${y})`} />;
          })}
          {/* hour labels */}
          {new Array(ROWS).fill(0).map((_, r) =>
            r % 3 === 0 ? (
              <text key={r} x={GX0 - 80} y={GY0 + r * GDY + 9} textAnchor="end" fontFamily={F.sans} fontWeight={r === 0 ? 700 : 500} fontSize={r === 0 ? 30 : 22} fill={r === 0 ? C.amber : C.mute} opacity={prog(t, S.align[0] + 1 + r * 0.06, S.align[0] + 1.4 + r * 0.06)}>
                {`${String((6 + r) % 24).padStart(2, '0')}:00`}
              </text>
            ) : null,
          )}
          {/* the first row: lit */}
          <rect x={GX0 - 40} y={GY0 - 26} width={(COLS - 1) * GDX + 80} height={52} rx={10} fill="none" stroke={C.amber} strokeWidth={3} opacity={prog(t, S.align[1] - 0.6, S.align[1])} />
        </svg>
      </div>
      {/* type */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 780, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Word t={t} at={S.txtA} out={S.txtAOut} text="STOP LETTING" size={110} mode="slam" outMode="scatter" />
        <Word t={t} at={S.txtA + 0.35} out={S.txtAOut} text="THE DAY" size={110} mode="slam" outMode="scatter" />
        <Word t={t} at={S.txtA + 0.8} out={S.txtAOut} text="CONTROL YOU." size={110} mode="slam" color={C.coral} outMode="scatter" />
      </div>
      <div style={{position: 'absolute', left: 80, top: 230}}>
        <Word t={t} at={S.txtB} out={S.txtBOut} text="START DECIDING" size={106} mode="rise" outMode="up" />
        <div style={{display: 'flex', gap: 26}}>
          <Word t={t} at={S.txtB + 0.4} out={S.txtBOut} text="HOW IT" size={106} mode="rise" outMode="up" />
          <Word t={t} at={S.txtB + 0.7} out={S.txtBOut} text="BEGINS." size={106} mode="rise" color={C.orange} outMode="up" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const win = (t: number, a: number, b: number) => Math.min(prog(t, a, a + 0.4), 1 - prog(t, b - 0.4, b));
void clamp;
