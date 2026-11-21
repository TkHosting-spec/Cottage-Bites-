import React from 'react';
import {random} from 'remotion';
import {C, E, F, goldGradient} from '../theme';
import {clamp, Ease, lerp} from './anim';

export type Seg = {
  t: string;
  gold?: boolean;
  /** Draw a gold highlight bar behind this segment (a nod to the guide's highlighted quote). */
  highlight?: {start: number; dur: number};
  /** Characters of this segment assemble from scattered fragments. */
  assemble?: boolean;
};

export type LineSpec = {
  segs: Seg[];
  size: number;
  font?: 'serif' | 'sans';
  weight?: number;
  tracking?: number; // em
  color?: string;
  /** Extra frame delay for this line. */
  delay?: number;
  /** Disable the line mask (for glyphs that travel in from outside the line). */
  noClip?: boolean;
  /** Explicit font family (overrides serif/sans). */
  family?: string;
};

export type InMode = 'rise' | 'focus' | 'track' | 'stack';
export type OutMode = 'lift' | 'dissolve' | 'collapse';

type Props = {
  f: number;
  lines: LineSpec[];
  start: number;
  inMode: InMode;
  stagger?: number; // frames per character
  dur?: number; // frames per character animation
  exitStart?: number;
  outMode?: OutMode;
  exitStagger?: number;
  exitDur?: number;
  lineHeight?: number; // multiplier
  sheen?: {start: number; dur: number};
  seed?: number;
  ease?: Ease;
  style?: React.CSSProperties;
  /** Gradient used for accent glyphs, highlight bars and sheen base (defaults to the Mindset gold). */
  accent?: string;
  /** Glyph colour on top of a highlight bar. */
  highlightInk?: string;
  /** Horizontal alignment of lines. */
  align?: 'center' | 'flex-start';
};

/**
 * Character-level kinetic typography. Every glyph is individually timed so that
 * reveals feel typeset rather than faded.
 */
export const KineticText: React.FC<Props> = ({
  f,
  lines,
  start,
  inMode,
  stagger = 1.2,
  dur = 22,
  exitStart,
  outMode = 'lift',
  exitStagger = 0.6,
  exitDur = 16,
  lineHeight = 1.14,
  sheen,
  seed = 1,
  ease = E.out,
  style,
  accent = goldGradient,
  highlightInk = C.ink,
  align = 'center',
}) => {
  let gi = 0; // global char index across lines
  const exiting = exitStart !== undefined && f >= exitStart;

  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: align, ...style}}>
      {lines.map((line, li) => {
        const lineDelay = line.delay ?? 0;
        const base = line.tracking ?? 0.04;
        const lineStartIdx = gi;
        const totalChars = line.segs.reduce((n, s) => n + s.t.length, 0);

        // 'track': whole-line letter-spacing collapse; 'stack': whole-line mask slide.
        const lineP = clamp((f - start - lineDelay - li * 6) / (dur * 1.9));
        const lineE = ease(lineP);
        const tracking = inMode === 'track' ? lerp(0.62, base, lineE) : base;
        let collapse = 0;
        if (exiting && outMode === 'collapse') collapse = E.inSoft(clamp((f - exitStart!) / exitDur));

        const clip = (inMode === 'rise' || inMode === 'stack') && !(exiting && outMode === 'dissolve') && !line.noClip;

        return (
          <div
            key={li}
            style={{
              overflow: clip ? 'hidden' : 'visible',
              padding: `${line.size * 0.12}px ${line.size * 0.3}px ${line.size * 0.16}px`,
              margin: `${-line.size * 0.12 + (line.size * (lineHeight - 1)) / 2}px 0 ${-line.size * 0.16 + (line.size * (lineHeight - 1)) / 2}px`,
              whiteSpace: 'nowrap',
              fontFamily: line.family ?? (line.font === 'sans' ? F.sans : F.serif),
              fontWeight: line.weight ?? 400,
              fontSize: line.size,
              lineHeight: 1,
              letterSpacing: `${lerp(tracking, tracking - 0.08, collapse)}em`,
              color: line.color ?? C.bone,
              opacity: collapse > 0 ? 1 - collapse : 1,
              filter: collapse > 0 ? `blur(${collapse * 10}px)` : undefined,
              textTransform: 'uppercase',
              fontFeatureSettings: '"lnum" 1, "tnum" 1',
            }}
          >
            {line.segs.map((seg, si) => {
              const chars = seg.t.split('');
              const segStart = gi;
              gi += chars.length;
              const hl = seg.highlight;
              // highlight bars retract with the line's exit (only relevant when an exit is scheduled)
              const hlExit = exiting ? E.inSoft(clamp((f - exitStart!) / Math.max(1, exitDur))) : 0;
              const hp = hl ? E.inOut(clamp((f - hl.start) / hl.dur)) * (1 - hlExit) : 0;
              return (
                <span key={si} style={{position: 'relative', display: 'inline-block', whiteSpace: 'pre'}}>
                  {hl && (
                    <span
                      style={{
                        position: 'absolute',
                        left: '-0.12em',
                        right: '-0.12em',
                        top: '0.02em',
                        bottom: '-0.06em',
                        background: accent,
                        transformOrigin: 'left center',
                        transform: `scaleX(${hp})`,
                        boxShadow: hp > 0 ? `0 0 ${40 * hp}px rgba(240,224,128,${0.25 * hp})` : undefined,
                      }}
                    />
                  )}
                  {chars.map((ch, ci) => {
                    const idx = segStart + ci;
                    const local = idx - lineStartIdx;
                    const t0 = start + lineDelay + idx * stagger;
                    const p = clamp((f - t0) / dur);
                    const e = ease(p);
                    let transform = '';
                    let opacity = 1;
                    let blur = 0;

                    if (inMode === 'rise') {
                      transform = `translateY(${(1 - e) * 108}%) rotate(${(1 - e) * 5}deg)`;
                      opacity = clamp(p * 1.8);
                      blur = (1 - e) * 5;
                    } else if (inMode === 'focus') {
                      const spread = (local - totalChars / 2) * 7;
                      transform = `translateX(${(1 - e) * spread}px) scale(${lerp(1.18, 1, e)})`;
                      opacity = clamp(p * 1.4);
                      blur = (1 - e) * 16;
                    } else if (inMode === 'track') {
                      opacity = clamp(p * 1.3);
                      blur = (1 - e) * 10;
                    } else if (inMode === 'stack') {
                      transform = `translateY(${(1 - lineE) * 150}%)`;
                      opacity = clamp(lineE * 3);
                      blur = (1 - lineE) * 4;
                    }

                    if (seg.assemble) {
                      const r1 = random(`a${seed}-${idx}`) - 0.5;
                      const r2 = random(`b${seed}-${idx}`) - 0.5;
                      const r3 = random(`c${seed}-${idx}`) - 0.5;
                      const ap = E.out(clamp((f - t0) / (dur * 2.2)));
                      transform = `translate(${r1 * 260 * (1 - ap)}px, ${r2 * 200 * (1 - ap)}px) rotate(${r3 * 70 * (1 - ap)}deg) scale(${lerp(0.6, 1, ap)})`;
                      opacity = clamp(ap * 2);
                      blur = (1 - ap) * 8;
                    }

                    if (exiting && outMode !== 'collapse') {
                      const q = clamp((f - exitStart! - idx * exitStagger) / exitDur);
                      const qe = E.inSoft(q);
                      if (outMode === 'lift') {
                        transform += ` translateY(${-qe * 105}%)`;
                        opacity *= 1 - qe;
                        blur += qe * 6;
                      } else {
                        const r1 = random(`dx${seed}-${idx}`) - 0.5;
                        const r2 = random(`dy${seed}-${idx}`);
                        const r3 = random(`dr${seed}-${idx}`) - 0.5;
                        transform += ` translate(${r1 * 160 * qe}px, ${-(40 + r2 * 220) * qe}px) rotate(${r3 * 90 * qe}deg) scale(${1 - 0.35 * qe})`;
                        opacity *= 1 - E.inOut(q);
                        blur += qe * 9;
                      }
                    }

                    const goldOn = seg.gold;
                    const hlInk = hl && hp > 0;
                    // Sheen: a bright band travelling across gold glyphs.
                    let sheenPos = 140;
                    if (sheen && goldOn) {
                      const sp = clamp((f - sheen.start - local * 1.4) / sheen.dur);
                      sheenPos = lerp(140, -40, E.inOut(sp));
                    }
                    const goldBg = `linear-gradient(105deg, rgba(255,255,255,0) ${sheenPos - 18}%, rgba(255,250,225,0.95) ${sheenPos}%, rgba(255,255,255,0) ${sheenPos + 18}%), ${accent}`;

                    return (
                      <span
                        key={ci}
                        style={{
                          display: 'inline-block',
                          transform,
                          opacity,
                          filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
                          position: 'relative',
                          color: hlInk ? undefined : undefined,
                          ...(goldOn
                            ? {
                                backgroundImage: goldBg,
                                WebkitBackgroundClip: 'text',
                                backgroundClip: 'text',
                                color: 'transparent',
                                paddingBottom: '0.08em',
                                marginBottom: '-0.08em',
                              }
                            : {}),
                        }}
                      >
                        {ch === ' ' ? ' ' : ch}
                        {hl && (
                          <span
                            style={{
                              position: 'absolute',
                              inset: 0,
                              color: highlightInk,
                              clipPath: `inset(-10% ${(1 - clamp((hp * chars.length - ci) * 1)) * 100}% -10% 0)`,
                            }}
                          >
                            {ch === ' ' ? ' ' : ch}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const L = (t: string, size: number, extra: Partial<LineSpec> = {}): LineSpec => ({segs: [{t}], size, ...extra});
