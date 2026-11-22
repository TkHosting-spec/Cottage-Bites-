import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Sun, Word} from './lib';
import {rowColour} from './S5';
import {C, E, F, H, W, clamp, kf, lerp, prog} from './theme';
import T from './timeline.json';

const S = T.s6;

/** Fly over the day's grid, crane up to the horizon, the cover sun rises behind the peak. */
const Horizon: React.FC<{t: number}> = ({t}) => {
  const hz = kf(t, [S.dive, S.reveal - 0.4, S.reveal + 1.2], [-200, 760, 1180], E.inOut);
  const speed = kf(t, [S.dive, 61.6, S.reveal + 0.6, 66], [3.5, 9, 1.2, 0.5]);
  // integrate speed for the line travel (piecewise approximation)
  const travel = (() => {
    let acc = 0;
    const step = 1 / 120;
    for (let x = S.dive; x < t; x += step) acc += kf(x, [S.dive, 61.6, S.reveal + 0.6, 66], [3.5, 9, 1.2, 0.5]) * step;
    return acc;
  })();
  void speed;
  const sunY = kf(t, [S.reveal, S.reveal + 2.6], [hz + 420, hz - 260], E.outSoft);
  const lines: React.ReactNode[] = [];
  for (let k = 0; k < 26; k++) {
    const z = ((k - (travel % 1)) / 26) ** 2.2; // 0 near horizon .. 1 near camera
    const y = hz + (H + 300 - hz) * z;
    lines.push(<line key={k} x1={0} y1={y} x2={W} y2={y} stroke={rowColour(Math.floor((k + Math.floor(travel)) % 24))} strokeWidth={2 + 9 * z} strokeOpacity={0.45 + 0.55 * z} />);
  }
  const verts = new Array(21).fill(0).map((_, i) => {
    const x = (i - 10) * 160;
    return <line key={i} x1={540 + x * 0.12} y1={hz} x2={540 + x * 3.2} y2={H + 300} stroke={C.pink} strokeOpacity={0.55} strokeWidth={3} />;
  });
  const peak = `M-100,${hz} L240,${hz - 260} L380,${hz - 200} L560,${hz - 470} L760,${hz - 240} L900,${hz - 300} L1180,${hz} Z`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="hzSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.navy} />
          <stop offset="55%" stopColor={C.blue} />
          <stop offset="100%" stopColor={C.pink} />
        </linearGradient>
        <linearGradient id="hzPeak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B2A5A" />
          <stop offset="100%" stopColor="#060818" />
        </linearGradient>
        <linearGradient id="hzFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A0A1E" />
          <stop offset="100%" stopColor={C.char} />
        </linearGradient>
      </defs>
      <rect x={0} y={hz - 2400} width={W} height={2400} fill="url(#hzSky)" />
      <Sun cx={540} cy={sunY} r={330} id="hz" glow={prog(t, S.reveal, S.reveal + 1)} />
      <path d={peak} fill="url(#hzPeak)" />
      <path d={`M560,${hz - 470} L760,${hz - 240}`} stroke={C.pink} strokeWidth={4} opacity={0.8 * prog(t, S.reveal + 0.5, S.reveal + 1.5)} />
      <rect x={0} y={hz} width={W} height={H + 300} fill="url(#hzFloor)" />
      {verts}
      {lines}
      <rect x={0} y={hz - 3} width={W} height={6} fill={C.amber} opacity={0.6} />
    </svg>
  );
};

export const Scene6: React.FC<{t: number}> = ({t}) => {
  if (t < 59.95) return null;
  const inP = prog(t, 59.95, 60.35, E.out);
  const black = t >= S.black;
  const crane = kf(t, [S.reveal, 66.5], [1.08, 1.0], E.outSoft);
  const end = prog(t, S.end, 69.8, E.inOut);
  // final card: the first hour drawn as a line, filling
  const bar = prog(t, S.black + 0.1, S.count + 0.7, E.inOut);
  return (
    <AbsoluteFill style={{background: C.char}}>
      {!black && (
        <AbsoluteFill style={{opacity: inP, transform: `scale(${crane})`}}>
          <Horizon t={t} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Word t={t} at={S.txtA} out={S.txtAOut} text="THE FIRST HOUR" size={112} mode="track" outMode="fade" glow="0 6px 40px rgba(1,3,28,0.6)" />
            <div style={{height: 12}} />
            <Word t={t} at={S.txtA + 0.55} out={S.txtAOut} text="IS AN OPPORTUNITY." size={76} weight={500} mode="blur" spacing={0.08} outMode="fade" glow="0 6px 30px rgba(1,3,28,0.6)" />
          </div>
        </AbsoluteFill>
      )}
      {black && (
        <AbsoluteFill style={{opacity: 1 - end, transform: `scale(${kf(t, [S.count, 69.8], [1.0, 1.07])})`}}>
          <div style={{position: 'absolute', left: 140, right: 140, top: 1180, height: 4, background: C.dim}} />
          <div style={{position: 'absolute', left: 140, top: 1180, width: 800 * bar, height: 4, background: C.orange, boxShadow: `0 0 24px ${C.orange}`}} />
          <div style={{position: 'absolute', left: 140, top: 1210, fontFamily: F.sans, fontWeight: 500, fontSize: 30, letterSpacing: '0.2em', color: C.mute}}>06:00</div>
          <div style={{position: 'absolute', right: 140, top: 1210, fontFamily: F.sans, fontWeight: 500, fontSize: 30, letterSpacing: '0.2em', color: bar >= 1 ? C.orange : C.mute}}>07:00</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Word t={t} at={S.count} text="MAKE IT" size={150} mode="rise" />
            <Word t={t} at={S.count + 0.45} text="COUNT." size={190} mode="slam" color={C.orange} />
          </div>
        </AbsoluteFill>
      )}
      {t >= S.black && t < S.black + 0.1 && <AbsoluteFill style={{background: '#000'}} />}
      <AbsoluteFill style={{background: C.char, opacity: clamp(lerp(0, 1, prog(t, 69.75, 70)))}} />
    </AbsoluteFill>
  );
};
