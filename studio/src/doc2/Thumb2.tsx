import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, GlobalDefs, SERIF, hash, range} from './kit';

/**
 * YouTube thumbnail, 1280×720 — "WHY YOU STAY BROKE".
 * Metaphor: the guide's golden constellation brain, cracked down the middle, quietly leaking gold coins into the dark.
 * The mind is where money is kept — or lost. Charcoal ground, butter-yellow Prata headline, refined gold only.
 */
// side-view brain: smooth rounded lobes along the top (gyri), a flatter base, cerebellum and stem
const BRAIN = (() => {
  const cx = 900;
  const cy = 300;
  const n = 11;
  const pt = (t: number, r: number) => {
    const a = Math.PI * (1.02 + t * 0.96);
    return [cx + Math.cos(a) * 290 * r, cy + Math.sin(a) * 200 * r];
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
  // back of the head down to the cerebellum and stem, then the flatter underside back to the frontal lobe
  d += ' Q1215 330 1185 395 Q1210 455 1150 482 Q1100 505 1040 478 Q1000 470 975 485 L968 560 Q950 572 930 560 L935 488 Q880 478 820 470 Q720 470 660 430 Q600 395 612 300Z';
  return d;
})();
const FOLDS = [
  'M690 200 Q745 230 725 280 Q705 325 760 350',
  'M815 135 Q795 190 845 220 Q895 250 860 300',
  'M965 128 Q995 180 955 220 Q920 258 975 290',
  'M1095 165 Q1060 215 1100 255 Q1135 292 1095 330',
  'M650 330 Q715 320 750 365 Q780 405 845 398',
  'M1160 290 Q1110 318 1130 362',
  'M820 425 Q875 405 915 440 Q950 465 1010 448',
  'M1060 440 Q1100 452 1140 440 M1050 462 Q1095 478 1150 462',
];
export const Thumb2: React.FC = () => {
  const nodes = range(70).map((i) => {
    const a = hash(i * 1.3) * Math.PI * 2;
    const r = Math.sqrt(hash(i + 7.1));
    return [900 + Math.cos(a) * r * 250, 300 + Math.sin(a) * r * 190];
  });
  return (
    <AbsoluteFill style={{background: C.char}}>
      <GlobalDefs />
      <svg width={1280} height={720} viewBox="0 0 1280 720" style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="thV" cx="0.7" cy="0.42" r="0.75"><stop offset={0} stopColor="#2A2620" /><stop offset={0.55} stopColor={C.char} /><stop offset={1} stopColor="#0C0C0D" /></radialGradient>
          <clipPath id="thL"><path d="M0 0 L905 0 L880 120 L915 210 L870 320 L910 420 L880 720 L0 720Z" /></clipPath>
          <clipPath id="thR"><path d="M905 0 L1280 0 L1280 720 L880 720 L910 420 L870 320 L915 210 L880 120Z" /></clipPath>
        </defs>
        <rect width={1280} height={720} fill="url(#thV)" />
        <ellipse cx={900} cy={300} rx={420} ry={330} fill="url(#dGlowGold)" opacity={0.9} />
        {/* brain, split into two halves drifting apart */}
        {[0, 1].map((h) => (
          <g key={h} clipPath={`url(#${h ? 'thR' : 'thL'})`} transform={`translate(${h ? 14 : -14} ${h ? 6 : 0}) rotate(${h ? 2.5 : -1.5} 900 300)`}>
            <path d={BRAIN} fill="#141313" stroke="url(#dGold)" strokeWidth={5} strokeLinejoin="round" />
            {FOLDS.map((d, i) => <path key={'f' + i} d={d} stroke={C.gold1} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.85} />)}
            {nodes.map(([x, y], i) => {
              const [x2, y2] = nodes[(i * 7 + 3) % nodes.length];
              return Math.hypot(x2 - x, y2 - y) < 170 ? <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke={C.gold2} strokeWidth={1.4} opacity={0.55} /> : null;
            })}
            {nodes.map(([x, y], i) => <circle key={'n' + i} cx={x} cy={y} r={2.5 + (i % 4)} fill={C.gold3} />)}
          </g>
        ))}
        {/* the crack glows */}
        <path d="M905 60 L880 120 L915 210 L870 320 L910 420 L885 520" stroke="#FFF2B8" strokeWidth={3} fill="none" opacity={0.9} />
        <path d="M905 60 L880 120 L915 210 L870 320 L910 420 L885 520" stroke={C.gold2} strokeWidth={14} fill="none" opacity={0.25} />
        {/* coins leaking out of the crack, falling into the dark */}
        {range(11).map((i) => {
          const y = 540 + i * 30 + (i % 3) * 10;
          const x = 886 + Math.sin(i * 1.7) * (10 + i * 5);
          const s = 1 - i * 0.055;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(hash(i) - 0.5) * 60}) scale(${s} ${s * (0.45 + 0.5 * Math.abs(Math.sin(i * 1.3)))})`} opacity={1 - i * 0.075}>
              <circle r={17} fill="url(#dGold)" stroke={C.gold3} strokeWidth={1.5} />
              <circle r={11} fill="none" stroke={C.gold0} strokeWidth={1.5} />
            </g>
          );
        })}
        {/* headline */}
        <text x={64} y={250} fontFamily={SERIF} fontSize={112} fill={C.text}>WHY YOU</text>
        <text x={56} y={410} fontFamily={SERIF} fontSize={150} fill="url(#dButter)">STAY</text>
        <text x={56} y={562} fontFamily={SERIF} fontSize={150} fill="url(#dButter)">BROKE</text>
        <rect x={64} y={604} width={300} height={7} fill="url(#dGold)" />
      </svg>
    </AbsoluteFill>
  );
};
