import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import T from '../timeline.json';
import {C, E, F, H, W} from '../theme';
import {clamp, lerp, prog, tw} from '../lib/anim';
import {Dial, DIAL} from '../lib/Dial';
import {KineticText} from '../lib/KineticText';
import {allocatedSegs} from './S4TurningPoint';

export const GRID = {cols: 36, rows: 44, pitch: 25, size: 19, x0: 90, y0: 210};
const N = GRID.cols * GRID.rows;
export const cellX = (c: number) => GRID.x0 + c * GRID.pitch + GRID.pitch / 2;
export const cellY = (r: number) => GRID.y0 + r * GRID.pitch + GRID.pitch / 2;

// --- The image hidden in the days: the series' summit + sun, with the guide's winding gold path.
const ridge = (u: number) =>
  Math.max(0.6 - 1.05 * Math.abs(u - 0.5), 0.35 - 0.95 * Math.abs(u - 0.17), 0.41 - 1.0 * Math.abs(u - 0.84), 0.13);
const peakOf = (u: number) => {
  const a = 0.6 - 1.05 * Math.abs(u - 0.5);
  const b = 0.35 - 0.95 * Math.abs(u - 0.17);
  const c = 0.41 - 1.0 * Math.abs(u - 0.84);
  return a >= b && a >= c ? 0.5 : b >= c ? 0.17 : 0.84;
};
export const SUN = {c: 17.5, r: 14.2, rad: 5.9};

type Cell = {c: number; r: number; k: number; color: string; alpha: number; gold: boolean; flash: string};

export const CELLS: Cell[] = (() => {
  const cells: Cell[] = [];
  for (let r = 0; r < GRID.rows; r++) {
    for (let c = 0; c < GRID.cols; c++) {
      const u = (c + 0.5) / GRID.cols;
      const y = (GRID.rows - 1 - r + 0.5) / GRID.rows; // height from bottom
      const h = ridge(u);
      const inM = y < h;
      const dSun = Math.hypot(c - SUN.c, r - SUN.r);
      const pathU = 0.5 + 0.11 * Math.sin(y * 15 + 0.6) * (1 - y / 0.62);
      const onPath = inM && Math.abs(u - pathU) < 0.75 / GRID.cols && y < h - 0.02;
      const jitter = 0.84 + random(`cj${r}-${c}`) * 0.16;
      let color = '#28282B';
      let alpha = 0.95 * jitter;
      let gold = false;
      if (onPath) {
        color = C.goldHi;
        gold = true;
        alpha = 1;
      } else if (inM) {
        const ridgeLine = h - y < 1.2 / GRID.rows;
        const lit = u >= peakOf(u);
        if (ridgeLine) color = lit ? C.gold : C.goldMid;
        else color = lit ? C.goldMid : '#7E6426';
        alpha = (lit ? 0.92 : 0.85) * jitter * lerp(0.75, 1, y / 0.6);
        gold = true;
      } else if (dSun < SUN.rad) {
        color = dSun < SUN.rad - 1.4 ? C.gold : C.goldMid;
        alpha = jitter;
        gold = true;
      } else if (dSun < SUN.rad + 1.6) {
        color = '#3B3222';
        alpha = jitter;
      }
      cells.push({c, r, k: 0, color, alpha, gold, flash: C.goldHi});
    }
  }
  // Fill order: bottom row first (days stack upward), centre-out within each row.
  const order = [...cells].sort((a, b) => b.r - a.r || Math.abs(a.c - 17.5) - Math.abs(b.c - 17.5) || a.c - b.c);
  order.forEach((cell, k) => (cell.k = k));
  return cells;
})();

const D = T.s5.fillEnd - T.s5.fillStart;
const P = 0.68; // slow start, accelerating time-lapse
export const fillFrame = (k: number) => T.s5.fillStart + D * Math.pow(k / N, P);
export const filledCount = (f: number) => (f < T.s5.fillStart ? 0 : Math.min(N, Math.floor(N * Math.pow(clamp((f - T.s5.fillStart) / D), 1 / P)) + 1));

const FIRST = CELLS.find((c) => c.k === 0)!;

/** The grid in a given frame state (also used by scene 6 for the push-in). */
export const GridLayer: React.FC<{f: number; done?: boolean}> = ({f, done}) => {
  const base = (cell: Cell) => {
    const d = Math.hypot(cell.c - FIRST.c, cell.r - FIRST.r);
    return prog(f, 1418 + d * 0.9, 1440 + d * 0.9, E.out);
  };
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {CELLS.map((cell, i) => {
        const x = cellX(cell.c);
        const y = cellY(cell.r);
        const ff = fillFrame(cell.k);
        const p = done ? 1 : clamp((f - ff) / 10);
        const e = E.out(p);
        const b = done ? 1 : base(cell);
        if (b <= 0.001) return null;
        const s = GRID.size * (p > 0 ? lerp(0.45, 1, e) : 0.86);
        const fl = cell.gold && p > 0 && p < 1 ? 1 - e : 0;
        return (
          <g key={i}>
            <rect x={x - GRID.size / 2} y={y - GRID.size / 2} width={GRID.size} height={GRID.size} rx={3} fill="#1E1E20" opacity={b * (p >= 1 ? 0 : 1)} />
            {p > 0 && (
              <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={3} fill={fl > 0.4 ? cell.flash : cell.color} opacity={cell.alpha * clamp(p * 2)} />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export const S5Accumulation: React.FC<{f: number}> = ({f}) => {
  // Match cut: dial shrinks into day one.
  const sh = tw(f, T.s5.shrink, T.s5.fillStart, 0, 1, E.inOut);
  const dialX = lerp(DIAL.cx, cellX(FIRST.c), sh);
  const dialY = lerp(780, cellY(FIRST.r), sh);
  const dialS = lerp(1, GRID.size / 610, Math.pow(sh, 0.8));
  const dialO = 1 - prog(f, T.s5.fillStart - 6, T.s5.fillStart + 2);

  const count = filledCount(f);
  const year = Math.min(5, Math.floor((Math.max(1, count) - 1) / 365) + 1);
  const scanK = Math.min(N - 1, count);
  const scanRow = CELLS.find((c) => c.k === scanK)?.r ?? 0;
  const filling = f >= T.s5.fillStart && f <= T.s5.fillEnd + 8;
  const exit = tw(f, T.s5.exit, 1830, 0, 1, E.inSoft);
  const hud = prog(f, 1430, 1460) * (1 - prog(f, 1800, 1826));

  return (
    <AbsoluteFill>
      <GridLayer f={f} />

      {/* scanline at the growing edge */}
      {filling && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            width: 960,
            top: cellY(scanRow) - 60,
            height: 120,
            background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(240,224,128,0.16), rgba(240,224,128,0) 70%)',
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* shrinking dial */}
      {dialO > 0 && f < T.s5.fillStart + 4 && (
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
          <g transform={`translate(${dialX} ${dialY}) scale(${dialS}) rotate(${sh * 90}) translate(${-DIAL.cx} ${-DIAL.cy})`} opacity={dialO}>
            <Dial idPrefix="s5" segs={allocatedSegs()} hand={{angle: 0, opacity: 1 - sh, glow: 0}} tickOpacity={1 - sh} />
          </g>
        </svg>
      )}

      {/* HUD: day / year counters */}
      <div style={{position: 'absolute', left: 90, top: 140, width: 900, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: hud}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.42em', color: C.mute}}>DAY</span>
          <span style={{fontFamily: F.sans, fontWeight: 300, fontSize: 40, letterSpacing: '0.1em', color: C.bone, fontVariantNumeric: 'tabular-nums'}}>
            {String(Math.max(1, count)).padStart(4, '0')}
          </span>
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.42em', color: C.mute}}>YEAR</span>
          <span style={{fontFamily: F.sans, fontWeight: 300, fontSize: 40, letterSpacing: '0.1em', color: C.gold, fontVariantNumeric: 'tabular-nums'}}>
            {String(year).padStart(2, '0')}
          </span>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: 1336,
          textAlign: 'center',
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 19,
          letterSpacing: '0.4em',
          color: C.mute,
          opacity: prog(f, 1446, 1476) * (1 - prog(f, 1640, 1662)),
        }}
      >
        EVERY SQUARE IS ONE DAY
      </div>

      {/* Headline */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1404, opacity: 1 - exit * 0}}>
        <KineticText
          f={f}
          start={T.s5.textIn}
          inMode="stack"
          dur={18}
          lineHeight={1.12}
          lines={[
            {segs: [{t: 'YOUR FUTURE IS'}], size: 72, color: C.ash},
            {segs: [{t: 'TAKING SHAPE', gold: true}], size: 84, delay: 5},
            {segs: [{t: 'EVERY DAY.'}], size: 72, delay: 10},
          ]}
          sheen={{start: T.s5.textIn + 26, dur: 36}}
          exitStart={T.s5.exit}
          outMode="lift"
          exitStagger={0.4}
          exitDur={14}
        />
      </div>
    </AbsoluteFill>
  );
};
