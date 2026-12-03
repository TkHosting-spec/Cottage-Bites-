import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash, range} from '../quiet/kit';

/** 1280×720 thumbnail v3, premium (client inspo: one giant grungy glowing word behind a single central subject).
 *  Extruded, lit, weathered HABITS; a glass orb with a glowing core, god rays and an anamorphic flare; a tilted ring of
 *  day dots orbiting it (the repeat), passing behind and in front; haze, dust in the spotlight, a reflective floor.
 *  House palette only, no figures. Render with --scale=2 and downsample for a supersampled 1280×720. */
const BG = '#090B10';
const FONT = {fontFamily: 'Archivo', fontWeight: 900, fontSize: 640, textLength: 1200, lengthAdjust: 'spacingAndGlyphs' as const, style: {fontVariationSettings: "'wdth' 62"}};
const WX = 640, WY = 600;

const Word: React.FC<React.SVGProps<SVGTextElement>> = (p) => <text x={WX} y={WY} textAnchor="middle" {...FONT} {...p}>HABITS</text>;

export const HabitsThumb2: React.FC = () => {
  const cx = 640, cy = 372;
  // tilted orbit ring
  const RX = 330, RY = 80, TILT = -13 * Math.PI / 180, N = 44;
  const ring = (a: number) => {
    const x0 = Math.cos(a) * RX, y0 = Math.sin(a) * RY;
    return {x: cx + x0 * Math.cos(TILT) - y0 * Math.sin(TILT), y: cy + x0 * Math.sin(TILT) + y0 * Math.cos(TILT), z: Math.sin(a)};
  };
  const dots = range(N).map((i) => {
    const q = i / (N - 1);
    const a = Math.PI * 0.95 + q * Math.PI * 2 * 0.86; // starts behind-left, sweeps round, head in front-right
    return {...ring(a), q, a};
  });
  const back = dots.filter((d) => d.z < 0), front = dots.filter((d) => d.z >= 0);
  const head = dots[dots.length - 1];
  const headNext = ring(head.a + 0.12);
  const ang = Math.atan2(headNext.y - head.y, headNext.x - head.x) * 180 / Math.PI;
  const ringPath = (a0: number, a1: number) => range(60).map((k) => { const p = ring(a0 + (a1 - a0) * k / 59); return `${k ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ');
  const Dot: React.FC<{d: typeof dots[number]}> = ({d}) => {
    const depth = 0.65 + 0.35 * (d.z + 1) / 2;
    const r = (3 + d.q * 7) * depth;
    const col = d.q > 0.5 ? '#FFFFFF' : '#8DB5FF';
    return (
      <g opacity={0.45 + 0.55 * depth}>
        <circle cx={d.x} cy={d.y} r={r * 3.2} fill="url(#halo)" opacity={0.35 + d.q * 0.5} />
        <circle cx={d.x} cy={d.y} r={r} fill={col} />
        <circle cx={d.x - r * 0.3} cy={d.y - r * 0.3} r={r * 0.35} fill="#fff" opacity={0.8} />
      </g>
    );
  };
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1280 720" width="100%" height="100%">
        <defs>
          <radialGradient id="bgGlow" cx="50%" cy="46%" r="65%"><stop offset={0} stopColor="#1A3F8F" stopOpacity={0.9} /><stop offset={0.35} stopColor="#0F1730" /><stop offset={0.75} stopColor="#0B0E14" /><stop offset={1} stopColor={BG} /></radialGradient>
          <filter id="wall" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={5} seed={11} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.2  0 0 0 0 0.3  0 0 0 1.4 -0.55" />
          </filter>
          <filter id="grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={2} result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 -0.42" />
          </filter>
          {/* weathering mask for the letters: fine pits + larger worn patches */}
          <mask id="wear" maskUnits="userSpaceOnUse" x={0} y={0} width={1280} height={720}>
            <rect width={1280} height={720} fill="#fff" />
            <rect width={1280} height={720} fill="#000" filter="url(#pits)" />
          </mask>
          <filter id="pits" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves={5} seed={5} result="a" />
            <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves={1} seed={9} result="b" />
            <feComposite in="a" in2="b" operator="arithmetic" k1={0} k2={0.75} k3={0.35} k4={0} result="c" />
            <feColorMatrix in="c" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 14 -9.4" />
          </filter>
          <filter id="bigGlow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation={26} /></filter>
          <filter id="midGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={10} /></filter>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter>
          <filter id="haze" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={40} /></filter>
          <filter id="dust" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={1.2} /></filter>
          {/* letter face: lit from the orb (bright centre) falling off to the sides and down */}
          <radialGradient id="face" gradientUnits="userSpaceOnUse" cx={640} cy={300} r={720}><stop offset={0} stopColor="#B8D0FF" /><stop offset={0.2} stopColor="#5C93FF" /><stop offset={0.45} stopColor="#2A63E0" /><stop offset={0.8} stopColor="#173A86" /><stop offset={1} stopColor="#0E2350" /></radialGradient>
          <linearGradient id="sheen" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.45} /><stop offset={0.18} stopColor="#fff" stopOpacity={0} /><stop offset={0.85} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.45} /></linearGradient>
          <radialGradient id="orbGlass" cx="36%" cy="30%" r="75%"><stop offset={0} stopColor="#FFFFFF" /><stop offset={0.28} stopColor="#D6E5FF" /><stop offset={0.62} stopColor="#5C93FF" /><stop offset={0.9} stopColor="#1F4FB8" /><stop offset={1} stopColor="#0B1F52" /></radialGradient>
          <radialGradient id="core"><stop offset={0} stopColor="#FFFFFF" /><stop offset={0.35} stopColor="#E6EFFF" stopOpacity={0.9} /><stop offset={1} stopColor="#8DB5FF" stopOpacity={0} /></radialGradient>
          <radialGradient id="halo"><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.9} /><stop offset={0.3} stopColor="#397DFF" stopOpacity={0.35} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></radialGradient>
          <radialGradient id="shade" gradientUnits="userSpaceOnUse" cx={640} cy={375} r={330}><stop offset={0.3} stopColor={BG} stopOpacity={0.97} /><stop offset={1} stopColor={BG} stopOpacity={0} /></radialGradient>
          <linearGradient id="cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#E9EEF6" stopOpacity={0.22} /><stop offset={0.6} stopColor="#8DB5FF" stopOpacity={0.06} /><stop offset={1} stopColor="#8DB5FF" stopOpacity={0} /></linearGradient>
          <linearGradient id="streak" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#397DFF" stopOpacity={0} /><stop offset={0.5} stopColor="#E6EFFF" stopOpacity={1} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></linearGradient>
          <linearGradient id="reflFade" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.5} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
          <mask id="reflMask" maskUnits="userSpaceOnUse" x={0} y={640} width={1280} height={80}><rect x={0} y={640} width={1280} height={80} fill="url(#reflFade)" /></mask>
          <radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.85} /></radialGradient>
          <linearGradient id="floorG" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#C9D1DE" stopOpacity={0} /><stop offset={0.5} stopColor="#E9EEF6" stopOpacity={0.55} /><stop offset={1} stopColor="#C9D1DE" stopOpacity={0} /></linearGradient>
        </defs>

        {/* backdrop: navy glow + mottled wall + haze */}
        <rect width={1280} height={720} fill="url(#bgGlow)" />
        <rect width={1280} height={720} filter="url(#wall)" opacity={0.22} />
        {range(70).map((i) => { const x = hash(i * 1.7) * 1280, y = hash(i * 3.3) * 720, e = Math.hypot((x - 640) / 640, (y - 360) / 360); return e < 0.7 ? null : <circle key={i} cx={x} cy={y} r={0.6 + hash(i * 7) * 1.3} fill="#D9E3F2" opacity={0.2 + 0.5 * hash(i * 9)} />; })}

        {/* the word: glow, extrusion, face, sheen, rim */}
        <g>
          <Word fill="#397DFF" opacity={0.75} filter="url(#bigGlow)" />
          {range(16).map((k) => <Word key={k} transform={`translate(${(16 - k) * 0.55} ${(16 - k) * 0.9})`} fill={k < 4 ? '#060810' : k < 12 ? '#0B1630' : '#13275A'} />)}
          <g mask="url(#wear)">
            <Word fill="url(#face)" />
            <Word fill="url(#sheen)" />
            <Word fill="none" stroke="#E6EFFF" strokeOpacity={0.55} strokeWidth={1.6} />
          </g>
          <Word fill="none" stroke="#8DB5FF" strokeOpacity={0.35} strokeWidth={3} filter="url(#soft)" />
        </g>

        {/* separation behind the subject, haze band and spotlight */}
        <rect width={1280} height={720} fill="url(#shade)" />
        <ellipse cx={640} cy={560} rx={620} ry={90} fill="#1F4FB8" opacity={0.28} filter="url(#haze)" />
        <polygon points={`${cx - 46},-20 ${cx + 46},-20 ${cx + 360},720 ${cx - 360},720`} fill="url(#cone)" />
        <polygon points={`${cx - 18},-20 ${cx + 18},-20 ${cx + 150},720 ${cx - 150},720`} fill="url(#cone)" opacity={0.7} />

        {/* god rays from the orb */}
        <g filter="url(#midGlow)" opacity={0.55}>
          {range(18).map((i) => { const a = (i / 18) * Math.PI * 2 + 0.17, L = 230 + hash(i * 4.1) * 200, w = 0.035 + hash(i * 2.3) * 0.04; return <polygon key={i} points={`${cx},${cy} ${cx + Math.cos(a - w) * L},${cy + Math.sin(a - w) * L} ${cx + Math.cos(a + w) * L},${cy + Math.sin(a + w) * L}`} fill="#8DB5FF" opacity={0.18 + hash(i * 5.7) * 0.25} />; })}
        </g>

        {/* orbit: back half */}
        <path d={ringPath(Math.PI, Math.PI * 2)} fill="none" stroke="#8DB5FF" strokeOpacity={0.22} strokeWidth={1.5} />
        {back.map((d, i) => <Dot key={i} d={d} />)}

        {/* the orb */}
        <g transform={`translate(${cx} ${cy}) scale(1.18) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={190} fill="url(#halo)" opacity={0.9} />
        <circle cx={cx} cy={cy} r={110} fill="#397DFF" opacity={0.75} filter="url(#midGlow)" />
        <circle cx={cx} cy={cy} r={86} fill="url(#orbGlass)" />
        <circle cx={cx + 6} cy={cy + 8} r={46} fill="url(#core)" opacity={0.85} />
        <circle cx={cx} cy={cy} r={86} fill="none" stroke="#E6EFFF" strokeOpacity={0.5} strokeWidth={1.5} />
        <path d={`M${cx - 70},${cy + 30} A86,86 0 0 0 ${cx + 52},${cy + 68}`} fill="none" stroke="#8DB5FF" strokeWidth={4} strokeOpacity={0.7} filter="url(#dust)" />
        <ellipse cx={cx - 30} cy={cy - 38} rx={28} ry={16} transform={`rotate(-28 ${cx - 30} ${cy - 38})`} fill="#fff" opacity={0.75} />
        <circle cx={cx + 40} cy={cy - 50} r={4} fill="#fff" opacity={0.8} />

        </g>
        {/* anamorphic flare */}
        <ellipse cx={cx} cy={cy} rx={520} ry={3.5} fill="url(#streak)" opacity={0.85} />
        <ellipse cx={cx} cy={cy} rx={380} ry={14} fill="url(#streak)" opacity={0.25} filter="url(#soft)" />
        <circle cx={cx} cy={cy} r={10} fill="#fff" filter="url(#dust)" />

        {/* orbit: front half, with head arrow */}
        <path d={ringPath(0, Math.PI)} fill="none" stroke="#C9DBFF" strokeOpacity={0.4} strokeWidth={2} />
        {front.map((d, i) => <Dot key={i} d={d} />)}
        <g transform={`translate(${head.x} ${head.y}) rotate(${ang})`}>
          <path d="M6,-15 L30,0 L6,15 L12,0 Z" fill="#FFFFFF" />
          <path d="M6,-15 L30,0 L6,15 L12,0 Z" fill="#8DB5FF" filter="url(#soft)" opacity={0.9} />
        </g>

        {/* dust motes in the light */}
        <g filter="url(#dust)">
          {range(60).map((i) => { const y = 40 + hash(i * 2.9) * 600, spread = 40 + (y / 720) * 300, x = cx + (hash(i * 6.1) - 0.5) * 2 * spread; return <circle key={i} cx={x} cy={y} r={0.8 + hash(i * 3.7) * 2.2} fill="#E9EEF6" opacity={0.15 + hash(i * 8.3) * 0.5} />; })}
        </g>

        {/* floor + reflection */}
        <g mask="url(#reflMask)" transform="translate(0 1290) scale(1 -1)" opacity={0.55}>
          <Word fill="url(#face)" />
          <circle cx={cx} cy={cy} r={86} fill="url(#orbGlass)" />
        </g>
        <rect x={0} y={645} width={1280} height={1.6} fill="url(#floorG)" />
        <ellipse cx={cx} cy={646} rx={260} ry={9} fill="#8DB5FF" opacity={0.35} filter="url(#soft)" />

        {/* brand stars at the edges */}
        {[[1218, 64, 10], [62, 664, 8], [1212, 660, 7], [66, 66, 7], [1180, 360, 4], [96, 380, 4]].map(([x, y, r], i) => <path key={i} d={`M${x},${y - r * 3} L${x + r * .5},${y} L${x},${y + r * 3} L${x - r * .5},${y} Z M${x - r * 3},${y} L${x},${y + r * .5} L${x + r * 3},${y} L${x},${y - r * .5} Z`} fill="#D9E3F2" opacity={0.9} />)}

        {/* finish: vignette + fine grain */}
        <rect width={1280} height={720} fill="url(#vig)" />
        <rect width={1280} height={720} filter="url(#grain)" opacity={0.06} />
      </svg>
    </AbsoluteFill>
  );
};
