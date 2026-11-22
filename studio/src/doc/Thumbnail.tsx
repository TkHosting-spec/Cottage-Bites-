import React from 'react';
import {AbsoluteFill, random, useVideoConfig} from 'remotion';
import {Box, C, Cam, GOLD, P3} from './kit';

// YouTube thumbnail designs for The Psychology of Wealth (authored at 1920x1080, scaled to output).
const W = 1920;
const H = 1080;
const serif = 'Prata, Georgia, serif';
const sans = 'Raleway, Helvetica, Arial, sans-serif';
const goldText: React.CSSProperties = {backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'};

const Grain: React.FC = () => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.5, mixBlendMode: 'overlay'}}>
    {new Array(900).fill(0).map((_, i) => (
      <circle key={i} cx={random(`gx${i}`) * W} cy={random(`gy${i}`) * H} r={0.6 + random(`gr${i}`)} fill={random(`gc${i}`) > 0.5 ? '#fff' : '#000'} opacity={0.18} />
    ))}
  </svg>
);

/** A: same salary, different future — two diverging lives. */
const Diverge: React.FC = () => {
  const ox = 760, oy = 820;
  const up = (u: number) => [ox + u * 1080, oy - Math.pow(u, 1.55) * 640 - Math.sin(u * 18) * 10 * u] as const;
  const dn = (u: number) => [ox + u * 1080, oy + Math.pow(u, 1.4) * 70 + Math.sin(u * 15 + 1) * 8 * u] as const;
  const path = (f: (u: number) => readonly [number, number]) => new Array(81).fill(0).map((_, i) => f(i / 80)).map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const endUp = up(1);
  const endDn = dn(1);
  return (
    <AbsoluteFill style={{background: '#0B0B0C'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 55% 70% at 82% 22%, rgba(240,210,120,0.38) 0%, rgba(240,210,120,0.08) 40%, rgba(0,0,0,0) 70%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 60% at 18% 60%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 70%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="tg" x1="0" x2="1">
            <stop offset="0%" stopColor="#A9832F" />
            <stop offset="60%" stopColor="#F0E080" />
            <stop offset="100%" stopColor="#FFF4CC" />
          </linearGradient>
          <filter id="tglow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>
        {/* faint year grid */}
        {new Array(11).fill(0).map((_, i) => (
          <line key={i} x1={ox + i * 108} y1={160} x2={ox + i * 108} y2={980} stroke="#3A3A3E" strokeWidth={2} strokeDasharray="3 12" opacity={0.6} />
        ))}
        {/* grey life */}
        <path d={path(dn)} fill="none" stroke="#8A8A8F" strokeWidth={12} strokeLinecap="round" opacity={0.85} />
        {/* gold life with glow */}
        <path d={path(up)} fill="none" stroke="#F0E080" strokeWidth={34} strokeLinecap="round" opacity={0.45} filter="url(#tglow)" />
        <path d={path(up)} fill="none" stroke="url(#tg)" strokeWidth={16} strokeLinecap="round" />
        <circle cx={endUp[0]} cy={endUp[1]} r={60} fill="#F0E080" opacity={0.35} filter="url(#tglow)" />
        <circle cx={endUp[0]} cy={endUp[1]} r={20} fill="#FFF4CC" />
        <circle cx={endDn[0]} cy={endDn[1]} r={15} fill="#8A8A8F" />
        <circle cx={ox} cy={oy} r={22} fill="#0B0B0C" stroke="#ECE9E2" strokeWidth={6} />
      </svg>
      {/* headline */}
      <div style={{position: 'absolute', left: 90, top: 92, lineHeight: 0.98}}>
        <div style={{fontFamily: serif, fontSize: 150, color: '#ECE9E2', letterSpacing: '-0.005em'}}>SAME</div>
        <div style={{fontFamily: serif, fontSize: 150, color: '#ECE9E2', letterSpacing: '-0.005em'}}>SALARY.</div>
        <div style={{fontFamily: serif, fontSize: 150, ...goldText, letterSpacing: '-0.005em', paddingBottom: 14}}>DIFFERENT</div>
        <div style={{fontFamily: serif, fontSize: 150, ...goldText, letterSpacing: '-0.005em', paddingBottom: 14}}>FUTURE.</div>
      </div>
      <div style={{position: 'absolute', left: 96, bottom: 70, display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{width: 70, height: 4, background: GOLD}} />
        <div style={{fontFamily: sans, fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#B5B2AB'}}>THE PSYCHOLOGY OF WEALTH</div>
      </div>
      <Grain />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/** B: the invisible foundation — a small building above, a vast lit foundation of beliefs below. */
const Foundation: React.FC = () => {
  const c: Cam = {ox: 1300, oy: 520, s: 0.95, pitch: 30, yaw: 36};
  const stones: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    stones.push(<Box key={i} c={c} x={-280 + col * 280} z={-280 + row * 280} w={270} d={270} h0={-420} h1={-60} top="#6B5A2E" side="#4A3E20" stroke="#FFF1B8" strokeO={1} />);
  }
  const g = [P3(c, -460, 0, -460), P3(c, 460, 0, -460), P3(c, 460, 0, 460), P3(c, -460, 0, 460)];
  return (
    <AbsoluteFill style={{background: '#0B0B0C'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 50% 60% at 68% 72%, rgba(240,210,120,0.55) 0%, rgba(240,210,120,0.14) 40%, rgba(0,0,0,0) 72%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {stones}
        <path d={`M${g[0].x},${g[0].y} L${g[1].x},${g[1].y} L${g[2].x},${g[2].y} L${g[3].x},${g[3].y} Z`} fill="rgba(236,233,226,0.06)" stroke="#ECE9E2" strokeWidth={3} />
        <Box c={c} x={0} z={0} w={170} d={170} h0={0} h1={150} top="#2E2E31" side="#1C1C1E" stroke="#ECE9E2" strokeO={0.8} />
      </svg>
      <div style={{position: 'absolute', left: 90, top: 120, lineHeight: 1.0}}>
        <div style={{fontFamily: serif, fontSize: 132, color: '#ECE9E2'}}>WEALTH</div>
        <div style={{fontFamily: serif, fontSize: 132, color: '#ECE9E2'}}>STARTS</div>
        <div style={{fontFamily: serif, fontSize: 132, ...goldText, paddingBottom: 12}}>BELOW.</div>
      </div>
      <div style={{position: 'absolute', left: 96, top: 560, fontFamily: sans, fontWeight: 600, fontSize: 36, letterSpacing: '0.12em', color: '#B5B2AB', lineHeight: 1.5}}>
        The beliefs under
        <br />
        every money decision
      </div>
      <div style={{position: 'absolute', left: 96, bottom: 70, display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{width: 70, height: 4, background: GOLD}} />
        <div style={{fontFamily: sans, fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#B5B2AB'}}>THE PSYCHOLOGY OF WEALTH</div>
      </div>
      <Grain />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 80% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

export const Thumbnail: React.FC<{variant: 'diverge' | 'foundation'}> = ({variant}) => {
  const {width} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: C.void}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `scale(${width / W})`, transformOrigin: '0 0'}}>
        {variant === 'diverge' ? <Diverge /> : <Foundation />}
      </div>
    </AbsoluteFill>
  );
};
