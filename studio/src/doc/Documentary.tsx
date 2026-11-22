import React from 'react';
import {AbsoluteFill, Audio, Img, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';
import {C, E, Eyebrow, prog, SH, SW} from './kit';
import {Architecture, Chapter, Credits, Factors, Final, Statement, Title, TwoLives} from './modsA';
import {Attention, Duality, Nodes, Research} from './modsB';
import {Abundance, Balance, Bars, Chart, Flow, Fog, List, Loop, Matrix, Pattern, Route} from './modsC';

const MODS: Record<string, React.FC<any>> = {
  twolives: TwoLives, statement: Statement, factors: Factors, architecture: Architecture, research: Research, duality: Duality, attention: Attention,
  nodes: Nodes, list: List, balance: Balance, bars: Bars, chart: Chart, flow: Flow, loop: Loop, matrix: Matrix, fog: Fog, abundance: Abundance,
  route: Route, pattern: Pattern, chapter: Chapter, final: Final, credits: Credits, title: Title,
};
const CHAPTERS = ['', 'THE INVISIBLE FOUNDATION', 'THE PSYCHOLOGY OF OPPORTUNITY', 'THE RELATIONSHIP WITH MONEY', 'THINKING BEYOND IMMEDIATE REWARDS', 'THE ARCHITECTURE OF DECISIONS', 'THE VALUE OF SKILLS AND EXECUTION', 'THE PSYCHOLOGY OF SETBACKS', 'BUILDING YOUR FINANCIAL IDENTITY'];
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const CITE: Record<string, string> = {
  klontz2011: 'Klontz et al. (2011)', karlsson2009: 'Karlsson, Loewenstein & Seppi (2009)', bell2019: 'Bell, Chetty et al. (2019)', simons1999: 'Simons & Chabris (1999)',
  mischel1989: 'Mischel, Shoda & Rodriguez (1989)', watts2018: 'Watts, Duncan & Quan (2018)', kidd2013: 'Kidd, Palmeri & Aslin (2013)', mani2013: 'Mani et al. (2013)',
  laibson1997: 'Laibson (1997)', madrian2001: 'Madrian & Shea (2001)', quoteinvestigator: 'Quote Investigator (2011)', calc: 'Illustrative calculation',
  kahneman1979: 'Kahneman & Tversky (1979)', tversky1992: 'Tversky & Kahneman (1992)', shefrin1985: 'Shefrin & Statman (1985)', arkes1985: 'Arkes & Blumer (1985)',
  barber2000: 'Barber & Odean (2000)', baron1988: 'Baron & Hershey (1988)', ericsson1993: 'Ericsson et al. (1993)', macnamara2014: 'Macnamara et al. (2014)',
  gollwitzer2006: 'Gollwitzer & Sheeran (2006)', peterson1984: 'Peterson & Seligman (1984)', luttmer2005: 'Luttmer (2005)', lally2010: 'Lally et al. (2010)',
};
const X = 0.6; // crossfade half-width (s)

export const Documentary: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps; // continuous time → native at any frame rate
  const scale = width / SW;
  const beats = TL.beats as any[];
  const active = beats.filter((b) => t >= b.t0 - X && t <= b.t1 + X);
  const cur = beats.find((b) => t >= b.t0 && t < b.t1) ?? beats[beats.length - 1];
  const ch = cur.ch ?? 0;
  const chromeK = cur.kind === 'narration' && ch > 0 ? prog(t, cur.t0, cur.t0 + 1.2) : 0;
  const cites: string[] = cur.kind === 'narration' && cur.module !== 'research' ? (cur.src ?? []).map((s: string) => CITE[s]).filter(Boolean) : [];
  const g = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{background: C.void}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${scale})`, transformOrigin: '0 0', overflow: 'hidden'}}>
        {active.map((b) => {
          const M = MODS[b.module];
          const fin = b.t0 <= 0.01 ? 1 : prog(t, b.t0 - X, b.t0 + X, E.inOutSoft);
          const fout = 1 - prog(t, b.t1 - X, b.t1 + X, E.inOutSoft);
          const o = Math.min(fin, b.id === 'CREDITS' ? 1 : fout);
          const lt = t - b.t0;
          const dur = b.t1 - b.t0;
          const push = 1 + 0.012 * (1 - fin);
          return (
            <div key={b.id} style={{position: 'absolute', inset: 0, opacity: o, transform: `scale(${push})`}}>
              <M lt={lt} dur={dur} p={b.params} title={TL.title} subtitle={TL.subtitle} />
            </div>
          );
        })}
        {/* documentary chrome */}
        <div style={{position: 'absolute', right: 120, top: 122, opacity: chromeK * 0.85, textAlign: 'right'}}>
          <Eyebrow color={C.mute} style={{fontSize: 14}}>{ch > 0 ? `${ROMAN[ch]}  ·  ${CHAPTERS[ch]}` : ''}</Eyebrow>
        </div>
        {cites.length > 0 && (
          <div style={{position: 'absolute', right: 120, bottom: 60, opacity: prog(t, cur.t0 + 1, cur.t0 + 2) * (1 - prog(t, cur.t1 - 0.8, cur.t1)) * 0.8}}>
            <Eyebrow color={C.mute} style={{fontSize: 13, letterSpacing: '0.2em'}}>{`SOURCE · ${cites.join(' · ').toUpperCase()}`}</Eyebrow>
          </div>
        )}
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
        <div style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: 0.14, overflow: 'hidden', pointerEvents: 'none'}}>
          <Img src={staticFile(`grain/g${g % 8}.png`)} style={{position: 'absolute', left: -Math.floor(random(`dg${g}`) * 120), top: -Math.floor(random(`dh${g}`) * 120), width: SW + 240, height: SH + 240, transform: 'rotate(90deg) scale(1.9)', transformOrigin: '50% 50%'}} />
        </div>
      </div>
      {withAudio && <Audio src={staticFile('audio/psychology-of-wealth.wav')} />}
    </AbsoluteFill>
  );
};
export const DOC_DURATION = TL.duration;
