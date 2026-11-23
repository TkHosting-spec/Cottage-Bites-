import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SERIF, hash, range} from './kit';

/**
 * YouTube thumbnail, 1280×720 — "WHY YOU STAY BROKE".
 * Art direction: the guide's cover world (slate-blue night mountains, low warm sun) as a cool, deep field; against it, one warm,
 * sculpted brain lit like an object on a set — cracked, leaking molten gold coins into the dark. Slate vs amber gives
 * instant separation in a feed; the headline is ivory with a single warm word.
 */
const BRAIN = (() => {
  const cx = 905;
  const cy = 318;
  const n = 11;
  const pt = (t: number, r: number) => {
    const a = Math.PI * (1.02 + t * 0.96);
    return [cx + Math.cos(a) * 270 * r, cy + Math.sin(a) * 190 * r];
  };
  let d = '';
  for (let i = 0; i <= n; i++) {
    const [x, y] = pt(i / n, 1);
    if (i === 0) d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
    else {
      const [qx, qy] = pt((i - 0.5) / n, 1.13);
      d += ` Q${qx.toFixed(1)} ${qy.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
  }
  d += ' Q1205 345 1176 405 Q1200 462 1143 487 Q1095 508 1038 483 Q1000 476 976 490 L970 560 Q953 571 934 560 L939 492 Q886 483 830 476 Q735 476 678 438 Q621 405 633 318Z';
  return d;
})();
const FOLDS = [
  'M712 214 Q764 242 745 289 Q726 331 778 355',
  'M829 152 Q810 204 857 232 Q904 260 871 307',
  'M970 146 Q998 195 961 232 Q928 268 980 298',
  'M1093 181 Q1060 228 1098 265 Q1131 300 1093 336',
  'M672 342 Q733 333 766 375 Q794 413 855 406',
  'M1152 302 Q1105 328 1124 369',
  'M832 431 Q884 412 921 445 Q954 469 1010 453',
  'M1060 446 Q1098 457 1136 446 M1051 466 Q1093 481 1145 466',
  'M760 260 Q800 250 820 280', 'M1010 360 Q1050 340 1080 370', 'M880 350 Q900 330 940 350',
];
const CRACK = 'M912 92 L888 150 L921 228 L878 318 L916 404 L893 520';

export const Thumb2: React.FC = () => (
  <AbsoluteFill style={{background: '#0A1622'}}>
    <svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute'}}>
      <defs>
        <radialGradient id="tSky" cx={0.7} cy={0.48} r={0.85}>
          <stop offset={0} stopColor="#2E5677" />
          <stop offset={0.35} stopColor="#1A3550" />
          <stop offset={0.75} stopColor="#0C1A2A" />
          <stop offset={1} stopColor="#060D16" />
        </radialGradient>
        <radialGradient id="tSun" cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#FFE3A0" stopOpacity={0.95} />
          <stop offset={0.25} stopColor="#F2A93B" stopOpacity={0.55} />
          <stop offset={1} stopColor="#F2A93B" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="tBrain" cx={0.74} cy={0.16} r={0.9}>
          <stop offset={0} stopColor="#FFF5DC" />
          <stop offset={0.22} stopColor="#EDD3A0" />
          <stop offset={0.48} stopColor="#B0946A" />
          <stop offset={0.72} stopColor="#5C5650" />
          <stop offset={1} stopColor="#1C2330" />
        </radialGradient>
        <linearGradient id="tUnder" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0.45} stopColor="#0E1724" stopOpacity={0} />
          <stop offset={1} stopColor="#0E1724" stopOpacity={0.75} />
        </linearGradient>
        <linearGradient id="tRim" x1={0} y1={0} x2={1} y2={0}>
          <stop offset={0} stopColor="#7FA7CC" stopOpacity={0.35} />
          <stop offset={0.25} stopColor="#7FA7CC" stopOpacity={0} />
          <stop offset={0.8} stopColor="#FFD98A" stopOpacity={0} />
          <stop offset={1} stopColor="#FFD98A" stopOpacity={0.9} />
        </linearGradient>
        <linearGradient id="tGold" x1={0} y1={0} x2={1} y2={1}>
          <stop offset={0} stopColor="#7A4E14" />
          <stop offset={0.4} stopColor="#D79A34" />
          <stop offset={0.65} stopColor="#F6C766" />
          <stop offset={0.85} stopColor="#FFF0C2" />
          <stop offset={1} stopColor="#C8892C" />
        </linearGradient>
        <linearGradient id="tWord" x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#FFE9A8" />
          <stop offset={1} stopColor="#F2B347" />
        </linearGradient>
        <filter id="tBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16} /></filter>
        <filter id="tShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx={0} dy={18} stdDeviation={18} floodColor="#02060B" floodOpacity={0.75} /></filter>
        <filter id="tText" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx={0} dy={5} stdDeviation={6} floodColor="#02060B" floodOpacity={0.85} /></filter>
        <clipPath id="tL"><path d="M0 0 L912 0 L888 150 L921 228 L878 318 L916 404 L893 520 L893 720 L0 720Z" /></clipPath>
        <clipPath id="tR"><path d="M912 0 L1280 0 L1280 720 L893 720 L893 520 L916 404 L878 318 L921 228 L888 150Z" /></clipPath>
        <clipPath id="tBrainClip"><path d={BRAIN} /></clipPath>
      </defs>

      <rect width={1280} height={720} fill="url(#tSky)" />
      {range(70).map((i) => <circle key={i} cx={hash(i) * 1280} cy={hash(i + 9) * 380} r={0.6 + hash(i + 3) * 1.4} fill="#DCE6F2" opacity={0.25 + 0.35 * hash(i + 5)} />)}
      <circle cx={1010} cy={300} r={360} fill="url(#tSun)" />
      <path d="M560 720 L760 470 L850 540 L990 400 L1090 500 L1180 430 L1280 520 L1280 720Z" fill="#132638" />
      <path d="M990 400 L1030 440 L1010 438 L990 470 L972 432 L955 440Z" fill="#E9D7B0" opacity={0.75} />
      <path d="M380 720 L620 560 L780 640 L940 560 L1120 650 L1280 600 L1280 720Z" fill="#0B1826" />

      <g filter="url(#tShadow)">
        {[0, 1].map((h) => (
          <g key={h} clipPath={`url(#${h ? 'tR' : 'tL'})`} transform={`translate(${h ? 16 : -16} ${h ? 8 : 0}) rotate(${h ? 2.4 : -1.6} 905 318)`}>
            <path d={BRAIN} fill="url(#tBrain)" />
            <g clipPath="url(#tBrainClip)">
              {FOLDS.map((d, i) => (
                <g key={i}>
                  <path d={d} stroke="#3A3226" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
                  <path d={d} stroke="#FFF6DE" strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.55} transform="translate(-3 -3)" />
                </g>
              ))}
              <rect x={600} y={60} width={640} height={540} fill="url(#tUnder)" />
              <rect x={600} y={60} width={640} height={540} fill="url(#tRim)" opacity={0.7} />
            </g>
            <path d={BRAIN} fill="none" stroke="#FFE3A6" strokeWidth={2} opacity={0.5} />
          </g>
        ))}
      </g>
      <path d={CRACK} stroke="#FFB13B" strokeWidth={30} fill="none" filter="url(#tBlur)" opacity={0.9} />
      <path d={CRACK} stroke="#FFD27A" strokeWidth={7} fill="none" strokeLinejoin="round" />
      <path d={CRACK} stroke="#FFF7E0" strokeWidth={2.2} fill="none" strokeLinejoin="round" />

      {range(12).map((i) => {
        const y = 548 + i * 26 + (i % 3) * 8;
        const x = 893 + Math.sin(i * 1.7) * (8 + i * 6);
        const s = 1.15 - i * 0.06;
        const tilt = 0.35 + 0.6 * Math.abs(Math.sin(i * 1.3));
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(hash(i) - 0.5) * 70}) scale(${s} ${s * tilt})`} opacity={1 - i * 0.07}>
            <circle r={18} fill="url(#tGold)" />
            <circle r={12.5} fill="none" stroke="#8A5A1A" strokeWidth={1.6} opacity={0.8} />
            <ellipse cx={-5} cy={-6} rx={6} ry={3} fill="#FFF4D2" opacity={0.7} />
          </g>
        );
      })}
      <ellipse cx={893} cy={720} rx={160} ry={40} fill="#F2A93B" opacity={0.12} filter="url(#tBlur)" />

      <g filter="url(#tText)">
        <text x={60} y={238} fontFamily={SERIF} fontSize={104} fill="#F4F0E6">WHY YOU</text>
        <text x={54} y={392} fontFamily={SERIF} fontSize={146} fill="#F4F0E6">STAY</text>
        <text x={50} y={548} fontFamily={SERIF} fontSize={158} fill="url(#tWord)">BROKE</text>
      </g>
      <rect x={60} y={588} width={290} height={6} fill="url(#tGold)" />
    </svg>
  </AbsoluteFill>
);
