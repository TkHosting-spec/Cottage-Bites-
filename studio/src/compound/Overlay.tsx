import React from 'react';
import T from './timeline.json';
import {C, E, F, W} from './theme';
import {clamp, kf, LAYERS, lerp, prog, pulseTime, ROOTS, tw} from './world';
import {KineticText} from '../hours/lib/KineticText';

const MINT = 'linear-gradient(176deg, #D2FFF1 0%, #14FAB4 46%, #28DCD2 100%)';
const MINT_BAR = 'linear-gradient(90deg, #14FAB4 0%, #28DCD2 100%)';
const f30 = (t: number) => t * 30; // KineticText runs in 30-fps units; fractional values keep 120 fps smooth

/** Words that land exactly on the beat, each with a masked rise and a tiny overshoot. */
const BeatWords: React.FC<{t: number; lines: {words: {w: string; at: number; hl?: boolean}[]; size: number; weight?: number; color?: string}[]; out: number; top: number}> = ({t, lines, out, top}) => {
  const o = 1 - prog(t, out, out + 0.4, E.inSoft);
  if (o <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, width: W, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
      {lines.map((ln, li) => (
        <div key={li} style={{display: 'flex', gap: ln.size * 0.28, fontFamily: F.sans, fontWeight: ln.weight ?? 700, fontSize: ln.size, lineHeight: 1, letterSpacing: '0.01em'}}>
          {ln.words.map((wd, wi) => {
            const joinNext = wd.hl && ln.words[wi + 1]?.hl;
            const p = clamp((t - wd.at) / 0.32);
            const e = E.snap(p);
            const exitP = prog(t, out + wi * 0.04, out + 0.35 + wi * 0.04, E.inSoft);
            const hlP = wd.hl ? E.inOut(clamp((t - wd.at - 0.18) / 0.3)) : 0;
            return (
              <div key={wi} style={{position: 'relative'}}>
                {wd.hl && (
                  <div style={{position: 'absolute', left: 0, right: joinNext ? -ln.size * 0.29 : 0, top: '8%', bottom: '4%', background: MINT_BAR, transformOrigin: 'left', transform: `scaleX(${hlP * (1 - exitP)})`}} />
                )}
                <div style={{overflow: 'hidden', padding: `${ln.size * 0.1}px ${ln.size * 0.08}px ${ln.size * 0.14}px`, position: 'relative'}}>
                <div
                  style={{
                    position: 'relative',
                    transform: `translateY(${(1 - e) * 110 - exitP * 110}%)`,
                    opacity: clamp(p * 3) * (1 - exitP),
                    color: wd.hl && hlP > 0.5 ? C.ink : ln.color ?? C.white,
                    filter: p < 1 ? `blur(${(1 - p) * 4}px)` : undefined,
                  }}
                >
                  {wd.w}
                </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const Label: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.mute, size = 22}) => (
  <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: size, letterSpacing: '0.32em', color, whiteSpace: 'nowrap'}}>{text}</div>
);
const Num: React.FC<{text: string; color?: string; size?: number}> = ({text, color = C.white, size = 44}) => (
  <div style={{fontFamily: F.sans, fontWeight: 300, fontSize: size, letterSpacing: '0.04em', color, fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{text}</div>
);

const dayAt = (t: number) => {
  if (t < T.s3.layerStart) return 1 + new Array(23).fill(0).filter((_, i) => t >= pulseTime(i + 2)).length;
  let i = 0;
  while (i < LAYERS.length - 1 && t >= LAYERS[i + 1].t) i++;
  const a = LAYERS[i].t;
  const b = i < LAYERS.length - 1 ? LAYERS[i + 1].t : a + 0.4;
  const frac = clamp((t - a) / (b - a));
  return Math.min(365, Math.max(24, Math.round(24 + (365 - 24) * ((i + frac) / (LAYERS.length - 1)))));
};

const Rule: React.FC<{t: number; at: number; out: number; h: number}> = ({t, at, out, h}) => {
  const p = prog(t, at, at + 0.6, E.inOut) * (1 - prog(t, out, out + 0.4, E.inSoft));
  return <div style={{position: 'absolute', left: 0, top: 0, width: 5, height: h, background: MINT_BAR, transformOrigin: 'top', transform: `scaleY(${p})`, boxShadow: `0 0 18px rgba(20,250,180,${0.5 * p})`}} />;
};

export const Overlay: React.FC<{t: number}> = ({t}) => {
  const f = f30(t);
  const hud = (a: number, b: number) => prog(t, a, a + 0.6, E.out) * (1 - prog(t, b, b + 0.5, E.inSoft));
  const day = dayAt(t);
  const mult = Math.pow(1.01, day);

  // root growth → "foundation" %
  const totalLen = ROOTS.reduce((s, r) => s + (r.d1 - r.d0), 0);
  const grown = ROOTS.reduce((s, r) => s + (r.d1 - r.d0) * clamp((t - r.t0) / (r.t1 - r.t0)), 0);

  return (
    <>
      {/* bottom scrim for type over busy frames */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 1140,
          width: W,
          height: 780,
          background: 'linear-gradient(180deg, rgba(2,4,13,0) 0%, rgba(2,4,13,0.82) 32%, rgba(2,4,13,0.9) 100%)',
          opacity: kf(t, [15, 16.4, 20.6, 21.4, 52, 54, 60.8, 61.6], [0, 1, 1, 0, 0, 1, 1, 0]),
        }}
      />

      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 330, background: 'linear-gradient(180deg, rgba(2,4,13,0.92) 0%, rgba(2,4,13,0.75) 55%, rgba(2,4,13,0) 100%)', opacity: kf(t, [15, 16.4, 20.6, 21.4], [0, 1, 1, 0])}} />
      {/* ---------- HUD ---------- */}
      <div style={{position: 'absolute', left: 90, top: 150, opacity: hud(1.3, 20.6), display: 'flex', alignItems: 'baseline', gap: 18}}>
        <Label text="DAY" />
        <Num text={String(Math.min(day, 24)).padStart(3, '0')} />
      </div>
      <div style={{position: 'absolute', right: 90, top: 158, opacity: hud(9.8, 20.6)}}>
        <Label text="ONE ACTION · DAILY" color={C.mint} />
      </div>

      <div style={{position: 'absolute', left: 90, bottom: 250, opacity: hud(22.2, 33.6), display: 'flex', flexDirection: 'column', gap: 10}}>
        <Label text="DAY" />
        <Num text={String(day).padStart(3, '0')} size={64} />
      </div>
      <div style={{position: 'absolute', right: 90, bottom: 250, opacity: hud(22.2, 33.6), display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end'}}>
        <Label text="1% BETTER DAILY" color={C.mint} />
        <div style={{display: 'flex', alignItems: 'baseline', gap: 4}}>
          <Num text="×" size={40} color={C.mint} />
          <Num text={mult.toFixed(2)} size={64} />
        </div>
      </div>

      <div style={{position: 'absolute', left: 90, top: 640, opacity: hud(37.4, 49.4)}}>
        <Label text="VISIBLE RESULTS" size={20} />
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
          <div style={{width: 120, height: 2, background: C.dim}} />
          <Num text="—" size={30} color={C.mute} />
        </div>
      </div>
      <div style={{position: 'absolute', right: 90, top: 800, opacity: hud(37.4, 49.4), textAlign: 'right'}}>
        <Label text="BUILDING BENEATH" size={20} color={C.mint} />
        <Num text={`${Math.round((grown / totalLen) * 100)}%`} size={44} color={C.white} />
      </div>

      {/* ---------- SCENE 1 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 420}}>
        <KineticText
          f={f}
          start={f30(T.s1.textIn)}
          inMode="rise"
          dur={22}
          stagger={1.1}
          lineHeight={1.08}
          accent={MINT}
          lines={[
            {segs: [{t: 'IT NEVER LOOKS'}], size: 82, family: F.sans, weight: 700, tracking: 0.01},
            {segs: [{t: 'SIGNIFICANT', gold: true}], size: 122, family: F.sans, weight: 800, tracking: 0.005, delay: 6},
            {segs: [{t: 'AT FIRST.'}], size: 62, family: F.sans, weight: 400, tracking: 0.08, color: C.mute, delay: 14},
          ]}
          sheen={{start: f30(T.s1.textIn + 1.3), dur: 40}}
          exitStart={f30(T.s1.textOut)}
          outMode="lift"
          exitStagger={0.5}
          exitDur={16}
        />
      </div>

      {/* ---------- SCENE 2 (words land on the beat) ---------- */}
      <BeatWords
        t={t}
        top={1370}
        out={T.s2.textAOut}
        lines={[{size: 96, words: [{w: 'ONE', at: pulseTime(3)}, {w: 'SMALL', at: pulseTime(4)}, {w: 'ACTION.', at: pulseTime(5)}]}]}
      />
      <BeatWords
        t={t}
        top={1330}
        out={T.s2.textBOut}
        lines={[
          {size: 96, words: [{w: 'REPEATED', at: pulseTime(13)}]},
          {size: 96, words: [{w: 'EVERY', at: pulseTime(14), hl: true}, {w: 'DAY.', at: pulseTime(15), hl: true}]},
        ]}
      />

      {/* ---------- SCENE 3 ---------- */}
      <div style={{position: 'absolute', left: 90, top: 250}}>
        <Rule t={t} at={T.s3.textIn - 0.2} out={T.s3.textOut} h={232} />
        <div style={{position: 'absolute', left: 6, top: -6}}>
          <KineticText
            f={f}
            start={f30(T.s3.textIn)}
            inMode="stack"
            dur={20}
            lineHeight={1.02}
            align="flex-start"
            accent={MINT}
            lines={[
              {segs: [{t: 'SMALL ACTIONS'}], size: 98, family: F.sans, weight: 800, tracking: 0.0},
              {segs: [{t: 'ACCUMULATE.', gold: true}], size: 98, family: F.sans, weight: 800, tracking: 0.0, delay: 6},
            ]}
            sheen={{start: f30(T.s3.textIn + 1.0), dur: 40}}
            exitStart={f30(T.s3.textOut)}
            outMode="lift"
            exitStagger={0.4}
            exitDur={14}
          />
        </div>
      </div>

      {/* ---------- SCENE 4 ---------- */}
      <div style={{position: 'absolute', left: 90, top: 230}}>
        <Rule t={t} at={T.s4.textA - 0.2} out={T.s4.textBOut} h={190} />
        <div style={{position: 'absolute', left: 6, top: -8}}>
          <KineticText
            f={f}
            start={f30(T.s4.textA)}
            inMode="focus"
            dur={26}
            stagger={1.0}
            lineHeight={1.06}
            align="flex-start"
            accent={MINT}
            lines={[
              {segs: [{t: "PROGRESS ISN'T"}], size: 80, family: F.sans, weight: 700, tracking: 0.0},
              {segs: [{t: 'ALWAYS VISIBLE.'}], size: 80, family: F.sans, weight: 700, tracking: 0.0, color: C.mute, delay: 6},
            ]}
            exitStart={f30(T.s4.textAOut)}
            outMode="collapse"
            exitDur={14}
            seed={41}
          />
        </div>
        <div style={{position: 'absolute', left: 6, top: -8}}>
          <KineticText
            f={f}
            start={f30(T.s4.textB)}
            inMode="rise"
            dur={22}
            stagger={1.0}
            lineHeight={1.06}
            align="flex-start"
            accent={MINT}
            lines={[
              {segs: [{t: "THAT DOESN'T MEAN"}], size: 72, family: F.sans, weight: 600, tracking: 0.0, color: C.white},
              {segs: [{t: "IT ISN'T "}, {t: 'HAPPENING.', gold: true}], size: 72, family: F.sans, weight: 800, tracking: 0.0, delay: 6},
            ]}
            sheen={{start: f30(T.s4.textB + 1.1), dur: 40}}
            exitStart={f30(T.s4.textBOut)}
            outMode="lift"
            exitStagger={0.4}
            exitDur={14}
          />
        </div>
      </div>

      {/* ---------- SCENE 5 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1410}}>
        <KineticText
          f={f}
          start={f30(T.s5.textIn)}
          inMode="track"
          dur={26}
          stagger={0.7}
          lineHeight={1.08}
          accent={MINT}
          lines={[
            {segs: [{t: 'WHAT YOU REPEAT'}], size: 70, family: F.sans, weight: 700, tracking: 0.02},
            {segs: [{t: 'EVENTUALLY DEFINES'}], size: 70, family: F.sans, weight: 400, tracking: 0.02, color: C.mute, delay: 5},
            {segs: [{t: 'YOUR RESULTS.', gold: true}], size: 98, family: F.sans, weight: 800, tracking: 0.0, delay: 10},
          ]}
          sheen={{start: f30(T.s5.textIn + 1.4), dur: 42}}
          exitStart={f30(T.s5.textOut)}
          outMode="lift"
          exitStagger={0.4}
          exitDur={14}
        />
      </div>

      {/* ---------- SCENE 6 ---------- */}
      <div style={{position: 'absolute', left: 0, width: W, top: 1290}}>
        <KineticText
          f={f}
          start={f30(T.s6.textA)}
          inMode="focus"
          dur={30}
          stagger={1.1}
          lineHeight={1.08}
          accent={MINT}
          lines={[
            {segs: [{t: "YOUR FUTURE ISN'T"}], size: 80, family: F.sans, weight: 700, tracking: 0.0},
            {segs: [{t: 'BUILT IN A DAY.'}], size: 80, family: F.sans, weight: 400, tracking: 0.02, color: C.mute, delay: 6},
          ]}
          exitStart={f30(T.s6.textAOut)}
          outMode="collapse"
          exitDur={16}
          seed={61}
        />
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1250}}>
        <KineticText
          f={f}
          start={f30(T.s6.textB)}
          inMode="rise"
          dur={24}
          stagger={1.2}
          lineHeight={1.08}
          accent={MINT_BAR}
          highlightInk={C.ink}
          lines={[
            {segs: [{t: "IT'S BUILT BY"}], size: 72, family: F.sans, weight: 600, tracking: 0.0},
            {segs: [{t: 'WHAT YOU DO'}], size: 72, family: F.sans, weight: 600, tracking: 0.0, delay: 4},
            {segs: [{t: 'EVERY DAY.', highlight: {start: f30(T.s6.drop + 0.12), dur: 14}}], size: 104, family: F.sans, weight: 800, tracking: 0.0, delay: 8},
          ]}
        />
      </div>
    </>
  );
};

export const _unused = {lerp, tw};
