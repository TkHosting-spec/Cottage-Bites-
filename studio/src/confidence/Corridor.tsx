import React from 'react';
import {random} from 'remotion';
import T from './timeline.json';
import {C, E, H, W} from './theme';
import {attemptAt, camAt, clamp, DOOR, figH, figureAt, HORIZON, kf, lerp, prog, rewindGhosts, STOP_Y} from './motion';
import {Figure} from '../hours/lib/Figure';

/**
 * The threshold world (scenes 1–3 and 6): a hazy, perspective space with a monumental doorway of light.
 * Grading travels from cool and restricted (1–3) to bright and warm (6).
 */
const OPPS = [
  {x: 150, y: 1010, s: 0.34, label: 'THE PITCH', t: 9.5},
  {x: 930, y: 1000, s: 0.3, label: 'THE CALL', t: 10.6},
  {x: 290, y: 990, s: 0.24, label: 'SPEAKING UP', t: 11.9},
  {x: 800, y: 995, s: 0.26, label: 'THE INTERVIEW', t: 13.0},
  {x: 70, y: 1000, s: 0.22, label: 'THE IDEA', t: 14.1},
  {x: 1010, y: 1005, s: 0.28, label: 'ASKING', t: 15.2},
  {x: 380, y: 985, s: 0.18, label: 'THE LAUNCH', t: 16.3},
  {x: 700, y: 985, s: 0.19, label: 'THE CONVERSATION', t: 17.2},
];

export const Corridor: React.FC<{t: number}> = ({t}) => {
  const visible = t < 34.2 || t >= 60.6;
  if (!visible) return null;
  const c = camAt(t);
  const s6 = t >= 60.6;
  const warm = s6 ? prog(t, T.s6.cross - 0.2, T.s6.cross + 1.6, E.out) : 0;
  const bright = s6 ? 1 : kf(t, [0, 20, 23.6, 24.4, 30], [0, 0, 0, 0.35, 0.45]);
  const lift = prog(t, T.s3.lift[0], T.s3.lift[1], E.inOut); // exit into the evidence space
  const enter6 = prog(t, 60.6, 61.4, E.out);
  const opacity = s6 ? enter6 : 1 - lift;

  // grading: haze colours
  const skyTop = s6 ? '#EEF4FA' : `rgb(${lerp(196, 232, bright)},${lerp(206, 238, bright)},${lerp(220, 246, bright)})`;
  const skyLow = s6 ? '#F7FAFD' : `rgb(${lerp(214, 240, bright)},${lerp(222, 244, bright)},${lerp(232, 250, bright)})`;
  const floorA = s6 ? '#E2EAF3' : `rgb(${lerp(172, 214, bright)},${lerp(184, 224, bright)},${lerp(202, 236, bright)})`;
  const floorB = s6 ? '#C9D6E5' : `rgb(${lerp(140, 190, bright)},${lerp(154, 204, bright)},${lerp(176, 222, bright)})`;

  const fig = figureAt(t);
  const fh = figH(fig.y);
  const tremble = t > 20 && t < T.s3.step ? Math.sin(t * 61) * 0.9 * prog(t, 20, 23.1) : 0;
  const sway = !fig.moving ? Math.sin(t * 2.3) * 1.2 : 0;
  const figX = DOOR.cx + sway + tremble;
  const doorTop = DOOR.bottom - DOOR.h;

  // the stop line — taut, then stretched, then snapped
  const snapT = T.s3.snap;
  const stretch = t >= T.s3.step && t < snapT ? prog(t, T.s3.step, snapT, E.inSoft) : 0;
  const broken = t >= snapT && !s6;
  const lineK = s6 ? 0.25 * (1 - warm) : 1;

  const ghosts = rewindGhosts(t);
  const opps = OPPS.map((o, i) => {
    const open = prog(t, o.t, o.t + 0.45, E.out);
    const close = prog(t, o.t + 1.7, o.t + 2.3, E.inOut);
    const k = open * (1 - close);
    if (k <= 0.001 && t > o.t) return null;
    if (t < o.t) return null;
    const w = 240 * o.s;
    const h = 560 * o.s;
    return (
      <g key={i} opacity={0.9}>
        <rect x={o.x - w / 2} y={o.y - h} width={w} height={h} fill="none" stroke={C.slate} strokeWidth={1.2} opacity={0.6 * (open > 0 ? 1 : 0) * (1 - close * 0.6)} />
        <rect x={o.x - (w / 2) * k} y={o.y - h} width={w * k} height={h} fill="#FFFFFF" opacity={0.95 * k} />
        <rect x={o.x - (w / 2) * k - 18} y={o.y - h - 18} width={w * k + 36} height={h + 36} fill="#FFFFFF" opacity={0.18 * k} filter="url(#cblur)" />
        <text x={o.x} y={o.y + 30} textAnchor="middle" fontFamily="Plus Jakarta Sans" fontWeight={700} fontSize={19} letterSpacing={3} fill={C.navyDeep} opacity={0.75 * k}>
          {o.label}
        </text>
      </g>
    );
  });

  // loop ring on the floor (the cycle of hesitation)
  const ringK = kf(t, [T.s2.ringIn, T.s2.ringIn + 0.8, T.s3.snap - 0.01, T.s3.snap], [0, 1, 1, 0]);
  const ringBreak = t >= T.s3.snap && t < T.s3.snap + 1.2 ? prog(t, T.s3.snap, T.s3.snap + 1.2) : -1;

  // light spill shape
  const spillTopL = DOOR.cx - DOOR.w / 2;
  const spillTopR = DOOR.cx + DOOR.w / 2;
  const doorGlow = s6 ? 1 + warm * 0.6 : 1;

  const sunriseK = warm;
  return (
    <div style={{position: 'absolute', inset: 0, opacity}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyLow} />
          </linearGradient>
          <linearGradient id="cfloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={floorA} />
            <stop offset="100%" stopColor={floorB} />
          </linearGradient>
          <linearGradient id="cspill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={s6 && warm > 0 ? C.peach : '#FFFFFF'} stopOpacity={0.95} />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
          <radialGradient id="cdoorglow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.9} />
            <stop offset="60%" stopColor={s6 && warm > 0 ? '#FFE6CF' : '#E8F2FF'} stopOpacity={0.35} />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="csunrise" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F6E3D2" />
            <stop offset="45%" stopColor={C.peach} />
            <stop offset="75%" stopColor={C.sunrise} />
            <stop offset="100%" stopColor="#E9B9A8" />
          </linearGradient>
          <filter id="cblur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <clipPath id="cdoorclip">
            <rect x={DOOR.cx - DOOR.w / 2} y={doorTop} width={DOOR.w} height={DOOR.h} />
          </clipPath>
        </defs>

        <g transform={`translate(540 960) scale(${c.s}) translate(${-c.fx} ${-c.fy})`}>
          {/* space */}
          <rect x={-800} y={-400} width={2680} height={HORIZON + 400} fill="url(#csky)" />
          <rect x={-800} y={HORIZON} width={2680} height={1600} fill="url(#cfloor)" />
          {/* perspective floor */}
          {new Array(23).fill(0).map((_, i) => {
            const xb = -1100 + i * 150;
            return <line key={`r${i}`} x1={540} y1={HORIZON} x2={xb} y2={2400} stroke={C.navyDeep} strokeWidth={1} opacity={0.07} />;
          })}
          {new Array(14).fill(0).map((_, i) => {
            const y = HORIZON + Math.pow(i / 13, 2.1) * 1300;
            return <line key={`h${i}`} x1={-800} y1={y} x2={1880} y2={y} stroke={C.navyDeep} strokeWidth={1} opacity={0.06} />;
          })}
          <line x1={-800} y1={HORIZON} x2={1880} y2={HORIZON} stroke={C.slate} strokeWidth={1} opacity={0.35} />

          {/* opportunities opening and closing */}
          {opps}

          {/* the door — light spill, glow, frame */}
          <polygon points={`${spillTopL},${DOOR.bottom} ${spillTopR},${DOOR.bottom} ${1500},${2400} ${-420},${2400}`} fill="url(#cspill)" opacity={0.55 * doorGlow} />
          <ellipse cx={DOOR.cx} cy={DOOR.bottom - DOOR.h / 2} rx={DOOR.w * 1.6} ry={DOOR.h * 0.85} fill="url(#cdoorglow)" opacity={0.9 * doorGlow} />
          {/* volumetric rays spilling from the doorway */}
          <g filter="url(#cblur)" opacity={(s6 ? 0.55 : 0.32) * doorGlow}>
            {new Array(9).fill(0).map((_, i) => {
              const a = -0.95 + (i / 8) * 1.9 + Math.sin(t * 0.21 + i) * 0.03;
              const len = 1500;
              const x0 = DOOR.cx + (i / 8 - 0.5) * DOOR.w * 0.9;
              const y0 = DOOR.bottom - DOOR.h * 0.5;
              const x1 = x0 + Math.sin(a) * len;
              const y1 = y0 + Math.cos(a) * len * 0.55;
              const w0 = 10;
              const w1 = 120 + 60 * Math.sin(i * 1.7);
              return <polygon key={i} points={`${x0 - w0},${y0} ${x0 + w0},${y0} ${x1 + w1},${y1} ${x1 - w1},${y1}`} fill={s6 && warm > 0 ? '#FFE8D2' : '#FFFFFF'} opacity={0.35 + 0.25 * Math.sin(t * 0.5 + i * 2.1)} />;
            })}
          </g>
          <rect x={DOOR.cx - DOOR.w / 2} y={doorTop} width={DOOR.w} height={DOOR.h} fill="#FFFFFF" />
          {/* beyond the threshold: blinding white becomes a sunrise */}
          {sunriseK > 0.001 && (
            <g clipPath="url(#cdoorclip)" opacity={sunriseK}>
              <rect x={DOOR.cx - DOOR.w / 2} y={doorTop} width={DOOR.w} height={DOOR.h} fill="url(#csunrise)" />
              <circle cx={DOOR.cx + 30} cy={doorTop + DOOR.h * 0.62} r={46} fill="#FFF1DC" opacity={0.95} />
              <path d={`M${DOOR.cx - 140},${DOOR.bottom} L${DOOR.cx - 60},${doorTop + DOOR.h * 0.7} L${DOOR.cx - 20},${doorTop + DOOR.h * 0.76} L${DOOR.cx + 50},${doorTop + DOOR.h * 0.64} L${DOOR.cx + 140},${DOOR.bottom} Z`} fill={C.dusk} opacity={0.75} />
              <path d={`M${DOOR.cx - 140},${DOOR.bottom} L${DOOR.cx - 90},${doorTop + DOOR.h * 0.82} L${DOOR.cx + 10},${doorTop + DOOR.h * 0.86} L${DOOR.cx + 90},${doorTop + DOOR.h * 0.8} L${DOOR.cx + 140},${DOOR.bottom} Z`} fill={C.navyDeep} opacity={0.55} />
            </g>
          )}
          <rect x={DOOR.cx - DOOR.w / 2} y={doorTop} width={DOOR.w} height={DOOR.h} fill="none" stroke={C.blue} strokeWidth={3} opacity={0.85} />

          {/* light motes in the beam */}
          {new Array(26).fill(0).map((_, i) => {
            const sp = 6 + random(`bm${i}`) * 10;
            const yy = DOOR.bottom + 40 + ((random(`by${i}`) * 700 - t * sp * 6) % 700 + 700) % 700;
            const spread = (yy - DOOR.bottom) / 700;
            const xx = DOOR.cx + (random(`bx${i}`) - 0.5) * (DOOR.w + spread * 900) + Math.sin(t * 0.6 + i) * 10;
            return <circle key={`m${i}`} cx={xx} cy={yy - 300 * random(`bh${i}`)} r={1 + random(`br${i}`) * 1.8} fill="#FFFFFF" opacity={0.5 * (0.4 + 0.6 * Math.abs(Math.sin(t + i)))} />;
          })}

          {/* the loop of hesitation, drawn on the floor */}
          {ringK > 0.001 && (
            <g opacity={ringK}>
              <ellipse cx={540} cy={1420} rx={330} ry={92} fill="none" stroke={C.blue} strokeWidth={2.4} strokeDasharray="22 16" strokeDashoffset={-t * 70} opacity={0.65} />
              {[0, 1, 2].map((k) => {
                const a = t * 1.1 + (k * Math.PI * 2) / 3;
                const x = 540 + 330 * Math.cos(a);
                const y = 1420 + 92 * Math.sin(a);
                const ang = (Math.atan2(92 * Math.cos(a), -330 * Math.sin(a)) * 180) / Math.PI;
                return <path key={k} d="M-10,-7 L8,0 L-10,7 Z" fill={C.blue} transform={`translate(${x} ${y}) rotate(${ang})`} />;
              })}
            </g>
          )}
          {ringBreak >= 0 &&
            new Array(18).fill(0).map((_, k) => {
              const a = (k / 18) * Math.PI * 2;
              const fly = E.out(ringBreak);
              const x = 540 + (330 + 260 * fly) * Math.cos(a);
              const y = 1420 + (92 + 80 * fly) * Math.sin(a);
              return <line key={`rb${k}`} x1={x} y1={y} x2={x + 26 * Math.cos(a + 1.57)} y2={y + 8 * Math.sin(a + 1.57)} stroke={C.blue} strokeWidth={2.4} opacity={0.7 * (1 - ringBreak)} />;
            })}

          {/* the stop line */}
          {!broken && (
            <path
              d={`M${400},${STOP_Y} Q${540},${STOP_Y - 70 * stretch} ${680},${STOP_Y}`}
              fill="none"
              stroke={C.blue}
              strokeWidth={3 + 2 * stretch}
              opacity={lineK}
            />
          )}
          {!broken && <line x1={400} y1={STOP_Y} x2={680} y2={STOP_Y} stroke={C.blue} strokeWidth={10} opacity={0.12 * lineK} />}
          {broken &&
            [-1, 1].map((side) => {
              const k = prog(t, snapT, snapT + 0.9, E.out);
              const tipX = 540 + side * (40 + 110 * k);
              const tipY = STOP_Y - 30 * (1 - k) + 18 * k;
              return <path key={side} d={`M${side < 0 ? 400 : 680},${STOP_Y} Q${(side < 0 ? 400 : 680) + side * -60},${STOP_Y + 8 * k} ${tipX},${tipY}`} fill="none" stroke={C.blue} strokeWidth={3} opacity={(s6 ? 0.25 : 1) * (1 - 0.6 * k)} />;
            })}
          {broken &&
            !s6 &&
            new Array(16).fill(0).map((_, k) => {
              const q = prog(t, snapT, snapT + 0.8);
              if (q >= 1) return null;
              const a = -Math.PI * random(`sp${k}`);
              const d = 40 + 160 * random(`sd${k}`);
              return <circle key={`sp${k}`} cx={540 + Math.cos(a) * d * E.out(q)} cy={STOP_Y + Math.sin(a) * d * 0.6 * E.out(q)} r={2.2} fill={C.blue} opacity={1 - q} />;
            })}

          {/* the figure, its shadow and its rewind ghosts */}
          {ghosts &&
            [0.2, 0.4, 0.6, 0.8].map((g, k) => {
              const gy = lerp(1296, 1640, clamp(ghosts.p - g * 0.5));
              return <Figure key={`g${k}`} id={`cg${k}`} x={figX} y={gy} h={figH(gy)} rim="255,255,255" rimK={0.4} opacity={0.2 * (1 - g)} fill={C.navy} />;
            })}
          <polygon
            points={`${figX - fh * 0.16},${fig.y} ${figX + fh * 0.16},${fig.y} ${figX + fh * 0.5},${fig.y + fh * 1.5} ${figX - fh * 0.5},${fig.y + fh * 1.5}`}
            fill={C.navy}
            opacity={0.14 * (fig.y > DOOR.bottom + 2 ? 1 : 0)}
            filter="url(#cblur)"
          />
          <g clipPath={fig.y < DOOR.bottom ? 'url(#cdoorclip)' : undefined}>
            <Figure id="cfig" x={figX} y={fig.y - fig.bob * fh * 0.025} h={fh} rim="255,255,255" rimK={0.95} opacity={1} fill={C.navy} />
          </g>
        </g>
      </svg>
      <AttemptHud t={t} />
    </div>
  );
};

const AttemptHud: React.FC<{t: number}> = () => null;
export const _a = attemptAt;
