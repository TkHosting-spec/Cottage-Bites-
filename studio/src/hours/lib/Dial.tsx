import React from 'react';
import {C} from '../theme';
import {arcPath, polar} from './anim';

export const DIAL = {cx: 540, cy: 800, r1: 300, r0: 266};
export const SEG_SPAN = 15;
export const SEG_GAP = 1.7;

export type SegState = {
  draw?: number; // 0..1 arc sweep
  fill?: string;
  opacity?: number;
  dx?: number;
  dy?: number;
  rot?: number;
  scale?: number;
  glow?: number; // 0..1
  gap?: number; // override gap (deg)
  dr?: number; // radial push
  stroke?: string;
};

/** Centroid of segment i in dial space. */
export const segCentroid = (i: number, cx = DIAL.cx, cy = DIAL.cy, r = (DIAL.r0 + DIAL.r1) / 2) =>
  polar(cx, cy, r, i * SEG_SPAN + SEG_SPAN / 2);

type DialProps = {
  segs: SegState[];
  ticks?: number; // 0..1 reveal of tick ring (clockwise)
  tickOpacity?: number;
  hand?: {angle: number; opacity: number; length?: number; glow?: number};
  sweep?: {angle: number; opacity: number};
  numerals?: number;
  cx?: number;
  cy?: number;
  idPrefix?: string;
};

/** The 24-hour dial: the film's central object. */
export const Dial: React.FC<DialProps> = ({
  segs,
  ticks = 1,
  tickOpacity = 1,
  hand,
  sweep,
  numerals = 0,
  cx = DIAL.cx,
  cy = DIAL.cy,
  idPrefix = 'd',
}) => {
  const {r0, r1} = DIAL;
  return (
    <g>
      <defs>
        <linearGradient id={`${idPrefix}gold`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor={C.goldHi} />
          <stop offset="40%" stopColor={C.gold} />
          <stop offset="75%" stopColor={C.goldMid} />
          <stop offset="100%" stopColor={C.goldDeep} />
        </linearGradient>
        <filter id={`${idPrefix}glow`} filterUnits="userSpaceOnUse" x={-2000} y={-2000} width={5080} height={5920}>
          <feGaussianBlur stdDeviation="9" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id={`${idPrefix}sweepMask`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="70%" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="88%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Hairline guide circles */}
      <circle cx={cx} cy={cy} r={r1 + 18} fill="none" stroke={C.steel} strokeWidth={1} opacity={0.35 * tickOpacity * ticks} />
      <circle cx={cx} cy={cy} r={r0 - 16} fill="none" stroke={C.steel} strokeWidth={1} opacity={0.22 * tickOpacity * ticks} />

      {/* Tick ring: 96 minor, 24 major */}
      {new Array(96).fill(0).map((_, i) => {
        const a = i * 3.75;
        const visible = a / 360 <= ticks;
        if (!visible) return null;
        const major = i % 4 === 0;
        const p0 = polar(cx, cy, r1 + (major ? 26 : 30), a);
        const p1 = polar(cx, cy, r1 + (major ? 46 : 38), a);
        return (
          <line
            key={i}
            x1={p0.x}
            y1={p0.y}
            x2={p1.x}
            y2={p1.y}
            stroke={major ? C.ash : C.steel}
            strokeWidth={major ? 2 : 1.2}
            opacity={(major ? 0.7 : 0.55) * tickOpacity}
          />
        );
      })}

      {/* Sweep trail */}
      {sweep && sweep.opacity > 0.001 && (
        <foreignObject x={cx - r1 - 50} y={cy - r1 - 50} width={(r1 + 50) * 2} height={(r1 + 50) * 2}>
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              opacity: sweep.opacity,
              background: `conic-gradient(from ${sweep.angle - 70}deg, rgba(240,224,128,0) 0deg, rgba(240,224,128,0.05) 40deg, rgba(246,232,160,0.32) 69.5deg, rgba(240,224,128,0) 70deg)`,
              WebkitMaskImage: 'radial-gradient(circle, rgba(0,0,0,0) 0%, rgba(0,0,0,0.25) 55%, #000 86%, rgba(0,0,0,0) 100%)',
            }}
          />
        </foreignObject>
      )}

      {/* Segments */}
      {segs.map((s, i) => {
        const gap = s.gap ?? SEG_GAP;
        const a0 = i * SEG_SPAN + gap / 2;
        const full = SEG_SPAN - gap;
        const draw = s.draw ?? 1;
        if (draw <= 0.001 || (s.opacity ?? 1) <= 0.001) return null;
        const dr = s.dr ?? 0;
        const d = arcPath(cx, cy, r0 + dr, r1 + dr, a0, a0 + full * draw);
        const c = segCentroid(i, cx, cy, (r0 + r1) / 2 + dr);
        const fill = s.fill ?? C.card;
        const isGold = fill === 'gold';
        return (
          <g
            key={i}
            transform={`translate(${s.dx ?? 0} ${s.dy ?? 0}) rotate(${s.rot ?? 0} ${c.x} ${c.y}) translate(${c.x} ${c.y}) scale(${s.scale ?? 1}) translate(${-c.x} ${-c.y})`}
            opacity={s.opacity ?? 1}
          >
            <path
              d={d}
              fill={isGold ? `url(#${idPrefix}gold)` : fill}
              stroke={s.stroke ?? (isGold ? 'rgba(255,245,200,0.5)' : 'rgba(255,255,255,0.06)')}
              strokeWidth={1}
              filter={(s.glow ?? 0) > 0.02 ? `url(#${idPrefix}glow)` : undefined}
            />
            {(s.glow ?? 0) > 0.02 && <path d={d} fill={C.goldHi} opacity={(s.glow ?? 0) * 0.55} />}
          </g>
        );
      })}

      {/* Numerals at the cardinal hours */}
      {numerals > 0.001 &&
        [
          ['00', 0],
          ['06', 90],
          ['12', 180],
          ['18', 270],
        ].map(([t, a]) => {
          const p = polar(cx, cy, r1 + 74, a as number);
          return (
            <text
              key={t as string}
              x={p.x}
              y={p.y + 7}
              textAnchor="middle"
              fontFamily="Raleway"
              fontWeight={500}
              fontSize={22}
              letterSpacing={4}
              fill={C.mute}
              opacity={numerals}
            >
              {t}
            </text>
          );
        })}

      {/* Hand */}
      {hand && hand.opacity > 0.001 && (
        <g opacity={hand.opacity} transform={`rotate(${hand.angle} ${cx} ${cy})`}>
          {(hand.glow ?? 0.6) > 0 && (
            <line x1={cx} y1={cy - (r0 - 40)} x2={cx} y2={cy - (hand.length ?? r1 + 52)} stroke={C.gold} strokeWidth={7} strokeLinecap="round" opacity={0.35 * (hand.glow ?? 0.6)} filter={`url(#${idPrefix}glow)`} />
          )}
          <line x1={cx} y1={cy - (r0 - 40)} x2={cx} y2={cy - (hand.length ?? r1 + 52)} stroke={C.goldHi} strokeWidth={3} strokeLinecap="round" />
          <path d={`M${cx},${cy - (r0 - 52)} l7,12 l-7,12 l-7,-12 Z`} fill={C.gold} />
        </g>
      )}
    </g>
  );
};

/** Time allocation for the rebuilt day (turning point). */
export type Block = {from: number; to: number; fill: string; label?: string};
export const ALLOCATION: Block[] = [
  {from: 0, to: 6, fill: '#262628', label: 'REST'},
  {from: 6, to: 7, fill: C.goldDeep, label: 'BODY'},
  {from: 7, to: 10, fill: 'gold', label: 'DEEP WORK'},
  {from: 10, to: 12, fill: C.goldMid, label: 'BUILD'},
  {from: 12, to: 13, fill: C.steel},
  {from: 13, to: 15, fill: C.goldMid, label: 'SKILL'},
  {from: 15, to: 17, fill: C.card},
  {from: 17, to: 18, fill: C.goldDeep, label: 'LEARN'},
  {from: 18, to: 21, fill: C.steel, label: 'PEOPLE'},
  {from: 21, to: 22, fill: C.goldDeep, label: 'REFLECT'},
  {from: 22, to: 24, fill: '#262628'},
];
export const allocFill = (i: number) => ALLOCATION.find((b) => i >= b.from && i < b.to)!.fill;
