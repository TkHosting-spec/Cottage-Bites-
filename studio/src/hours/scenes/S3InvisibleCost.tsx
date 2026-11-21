import React from 'react';
import {AbsoluteFill} from 'remotion';
import T from '../timeline.json';
import {C, E, F, goldGradient, W} from '../theme';
import {clamp, lerp, prog, tw} from '../lib/anim';
import {KineticText} from '../lib/KineticText';

const INTENTIONS: {title: string; dates: string[]}[] = [
  {title: 'LEARN THE SKILL', dates: ['MONDAY', 'NEXT WEEK', 'NEXT MONTH', 'SOMEDAY']},
  {title: 'BUILD THE PROJECT', dates: ['THIS WEEK', 'NEXT MONTH', 'THIS SUMMER', 'SOMEDAY']},
  {title: 'WRITE THE PLAN', dates: ['TOMORROW', 'MONDAY', 'NEXT WEEK', 'SOMEDAY']},
  {title: 'TRAIN DAILY', dates: ['MONDAY', 'NEXT MONTH', 'NEW YEAR', 'SOMEDAY']},
  {title: 'START THE BUSINESS', dates: ['THIS YEAR', 'NEXT YEAR', 'WHEN READY', 'SOMEDAY']},
];

const ACTUAL: {label: string; mins: number; gold?: boolean}[] = [
  {label: 'SCROLLING', mins: 222},
  {label: 'NOTIFICATIONS', mins: 115},
  {label: 'SWITCHING TASKS', mins: 80},
  {label: 'WAITING TO FEEL READY', mins: 48},
  {label: 'YOUR PRIORITIES', mins: 12, gold: true},
];

const fmt = (m: number) => `${Math.floor(m / 60)}H ${String(Math.round(m % 60)).padStart(2, '0')}M`;

const Label: React.FC<{text: string; color: string; p: number; y: number}> = ({text, color, p, y}) => (
  <div style={{position: 'absolute', left: 90, top: y, width: 900, height: 30, display: 'flex', alignItems: 'center', gap: 22}}>
    <div style={{overflow: 'hidden'}}>
      <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 24, letterSpacing: '0.44em', color, transform: `translateY(${(1 - E.out(p)) * 110}%)`}}>
        {text}
      </div>
    </div>
    <div style={{flex: 1, height: 1, background: color, opacity: 0.45, transformOrigin: 'left', transform: `scaleX(${E.inOut(clamp(p * 1.1 - 0.1))})`}} />
  </div>
);

const DateChip: React.FC<{f: number; dates: string[]; row: number}> = ({f, dates, row}) => {
  // State machine: each postponement strikes the current date, then rolls in a later one.
  let state = 0;
  let active = -1;
  let strike = 0;
  let flip = 0;
  T.s3.postpone.forEach((p, j) => {
    const t0 = p + row * 4;
    if (f >= t0 + 17) state = j + 1;
    else if (f >= t0) {
      active = j;
      strike = clamp((f - t0) / 7);
      flip = clamp((f - t0 - 7) / 10);
    }
  });
  const shown = active >= 0 ? active : state;
  const someday = dates[shown] === 'SOMEDAY' && active < 0;

  const word = (text: string, strikeP: number, style: React.CSSProperties) => (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
      <div style={{position: 'relative', fontFamily: F.sans, fontWeight: 600, fontSize: 19, letterSpacing: '0.24em', paddingLeft: '0.24em', color: someday ? C.mute : C.ash, whiteSpace: 'nowrap'}}>
        {text}
        <div style={{position: 'absolute', left: 0, right: 0, top: '52%', height: 1.5, background: C.gold, transformOrigin: 'left', transform: `scaleX(${E.inOut(strikeP)})`}} />
      </div>
    </div>
  );

  return (
    <div
      style={{
        position: 'relative',
        height: 50,
        width: 236,
        borderRadius: 25,
        border: `1px ${someday ? 'dashed' : 'solid'} ${someday ? C.steel : 'rgba(255,255,255,0.16)'}`,
        overflow: 'hidden',
      }}
    >
      {active >= 0 && flip > 0 ? (
        <>
          {word(dates[active], 1, {transform: `translateY(${-E.inOut(flip) * 100}%)`, opacity: 1 - flip})}
          {word(dates[active + 1], 0, {transform: `translateY(${(1 - E.out(flip)) * 100}%)`, opacity: flip})}
        </>
      ) : (
        word(dates[shown], active >= 0 ? strike : 0, {})
      )}
    </div>
  );
};

export const S3InvisibleCost: React.FC<{f: number}> = ({f}) => {
  const gap = tw(f, 700, 830, 0, 1, E.inOutSoft);
  const dim = tw(f, T.s3.textIn - 6, T.s3.textIn + 26, 0, 1, E.inOut);
  const collapse = tw(f, T.s3.exit, 990, 0, 1, E.in);
  const grid = prog(f, 588, 620) * lerp(1.4, 0.5, prog(f, 640, 760));

  const topY = 250 - gap * 34;
  const botY = 900 + gap * 34;

  return (
    <AbsoluteFill style={{transformOrigin: '50% 960px', transform: `scaleY(${1 - collapse})`, opacity: 1 - collapse * 0.4}}>
      {/* drafting grid printed by the scan */}
      <AbsoluteFill style={{opacity: grid * 0.07, backgroundImage: `linear-gradient(${C.ash} 1px, transparent 1px), linear-gradient(90deg, ${C.ash} 1px, transparent 1px)`, backgroundSize: '90px 90px', backgroundPosition: '0 30px'}} />

      <AbsoluteFill style={{top: 140, opacity: lerp(1, 0.2, dim), filter: dim > 0 ? `blur(${dim * 5}px)` : undefined, transform: `scale(${lerp(1, 0.965, dim)})`}}>
        {/* INTENDED */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 800, transform: `translateY(${topY - 250}px)`}}>
          <Label text="INTENDED" color={C.gold} p={prog(f, T.s3.ledgerIn - 10, T.s3.ledgerIn + 26)} y={250} />
          {INTENTIONS.map((it, i) => {
            const p = prog(f, T.s3.ledgerIn + i * 4, T.s3.ledgerIn + i * 4 + 26);
            const y = 312 + i * 92;
            const fillW = [6, 3, 8, 4, 2][i];
            return (
              <div key={i} style={{position: 'absolute', left: 90, top: y, width: 900, height: 80}}>
                <div style={{position: 'absolute', left: 0, top: 10, fontFamily: F.sans, fontWeight: 300, fontSize: 22, letterSpacing: '0.12em', color: C.mute, opacity: p}}>
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div style={{position: 'absolute', left: 60, top: 0, overflow: 'hidden', padding: '2px 0 6px'}}>
                  <div style={{fontFamily: F.serif, fontSize: 42, letterSpacing: '0.04em', color: C.bone, transform: `translateY(${(1 - E.out(p)) * 110}%)`}}>{it.title}</div>
                </div>
                <div style={{position: 'absolute', right: 0, top: 0, opacity: p, transform: `translateX(${(1 - E.out(p)) * 30}px)`}}>
                  <DateChip f={f} dates={it.dates} row={i} />
                </div>
                <div style={{position: 'absolute', left: 60, right: 256, top: 64, height: 2, background: '#3A3A3E', transformOrigin: 'left', transform: `scaleX(${E.inOut(p)})`}}>
                  <div style={{height: 2, width: `${fillW * prog(f, T.s3.ledgerIn + 30, T.s3.ledgerIn + 70, E.out)}%`, background: goldGradient, boxShadow: '0 0 8px rgba(240,224,128,0.6)'}} />
                </div>
              </div>
            );
          })}
        </div>

        {/* THE GAP — dimension line */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1920, opacity: prog(f, 690, 720)}}>
          {(() => {
            const y0 = topY + 312 - 250 + 4 * 92 + 64 + 16;
            const y1 = botY - 14;
            const draw = E.inOut(prog(f, 690, 740));
            const mid = (y0 + y1) / 2;
            return (
              <svg width={W} height={1920} style={{position: 'absolute'}}>
                <line x1={540} x2={540} y1={mid - ((mid - y0) * draw)} y2={mid + (y1 - mid) * draw} stroke={C.gold} strokeWidth={1.2} />
                <line x1={522} x2={558} y1={y0} y2={y0} stroke={C.gold} strokeWidth={1.2} opacity={draw} />
                <line x1={522} x2={558} y1={y1} y2={y1} stroke={C.gold} strokeWidth={1.2} opacity={draw} />
                <rect x={455} y={mid - 18} width={170} height={36} fill={C.ink} opacity={draw} />
                <text x={540} y={mid + 6} textAnchor="middle" fontFamily="Raleway" fontWeight={600} fontSize={20} letterSpacing={6} fill={C.gold} opacity={draw}>
                  THE GAP
                </text>
              </svg>
            );
          })()}
        </div>

        {/* ACTUAL */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1920, transform: `translateY(${botY - 900}px)`}}>
          <Label text="ACTUAL" color={C.ash} p={prog(f, T.s3.barsIn - 12, T.s3.barsIn + 24)} y={900} />
          {ACTUAL.map((a, i) => {
            const t0 = T.s3.barsIn + i * 8;
            const p = prog(f, t0, t0 + 44, E.out);
            const ap = prog(f, t0 - 4, t0 + 20);
            const y = 966 + i * 80;
            const w = (a.mins / 222) * 900;
            return (
              <div key={i} style={{position: 'absolute', left: 90, top: y, width: 900, height: 70, opacity: ap}}>
                <div style={{position: 'absolute', left: 0, top: 0, fontFamily: F.sans, fontWeight: 600, fontSize: 21, letterSpacing: '0.22em', color: a.gold ? C.gold : C.ash}}>{a.label}</div>
                <div style={{position: 'absolute', right: 0, top: -4, fontFamily: F.sans, fontWeight: 300, fontSize: 26, letterSpacing: '0.08em', color: a.gold ? C.gold : C.bone, fontVariantNumeric: 'tabular-nums'}}>
                  {fmt(a.mins * p)}
                </div>
                <div style={{position: 'absolute', left: 0, top: 40, width: 900, height: 8, borderRadius: 4, background: '#252528'}}>
                  <div
                    style={{
                      width: Math.max(6, w * p),
                      height: 8,
                      borderRadius: 4,
                      background: a.gold ? goldGradient : `linear-gradient(90deg, #4C4C50, #626267)`,
                      boxShadow: a.gold ? '0 0 12px rgba(240,224,128,0.7)' : undefined,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Headline */}
      <div style={{position: 'absolute', left: 0, width: W, top: 790}}>
        <KineticText
          f={f}
          start={T.s3.textIn}
          inMode="rise"
          dur={24}
          stagger={1.1}
          lineHeight={1.2}
          lines={[
            {segs: [{t: 'YOUR PRIORITIES'}], size: 84},
            {segs: [{t: 'ARE '}, {t: 'REVEALED', highlight: {start: T.s3.textIn + 38, dur: 18}}], size: 84, delay: 4},
            {segs: [{t: 'BY YOUR HOURS.'}], size: 84, delay: 8},
          ]}
        />
      </div>

      {/* Light line that the frame collapses into */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 958,
          width: W,
          height: 4,
          background: `linear-gradient(90deg, rgba(240,224,128,0), rgba(251,241,194,${collapse}) 50%, rgba(240,224,128,0))`,
          boxShadow: `0 0 ${40 * collapse}px rgba(240,224,128,${0.8 * collapse})`,
          transform: `scaleY(${1 / Math.max(0.05, 1 - collapse)})`,
        }}
      />
    </AbsoluteFill>
  );
};
