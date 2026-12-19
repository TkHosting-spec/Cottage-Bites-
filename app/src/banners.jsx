// Profile banners. Two plain ones for everyone; eight living, art-directed ones with Pro.
// All in the house palette (navy, Electric Blue, glow, silver). Motion is slow and stops with reduced motion.
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = (n, seed, h = 140) => { const r = rng(seed); return Array.from({ length: n }, () => ({ x: r() * 400, y: r() * h, s: .3 + r() * r() * 1.1, d: r() * 6 })); };
const Dots = ({ list, cls = 'tw' }) => list.map(p => <circle class={cls} cx={p.x} cy={p.y} r={p.s} fill="#D9E3F2" style={{ animationDelay: `-${p.d}s` }} />);
const STAR4 = 'M0 -10 Q1.1 -1.1 10 0 Q1.1 1.1 0 10 Q-1.1 1.1 -10 0 Q-1.1 -1.1 0 -10Z';

export const BANNERS = [
  { id: 'night', name: 'Night', free: true, tag: 'Plain navy' },
  { id: 'steel', name: 'Steel', free: true, tag: 'Plain grey' },
  { id: 'orbit', name: 'Orbit', tag: 'Rings in motion' },
  { id: 'crown', name: 'Crown', tag: 'The MHOS crown' },
  { id: 'warp', name: 'Warp', tag: 'Light speed' },
  { id: 'constellation', name: 'Constellation', tag: 'Your stars, connected' },
  { id: 'horizon', name: 'Horizon', tag: 'Sunrise over a planet' },
  { id: 'ascend', name: 'Ascend', tag: 'A line that keeps climbing' },
  { id: 'grid', name: 'Grid', tag: 'Running light' },
  { id: 'silk', name: 'Silk', tag: 'Slow ribbons of light' }
];
export const FREE_BANNERS = BANNERS.filter(b => b.free).map(b => b.id);
// banners from the earlier set map to their nearest new one
const OLD = { electric: 'warp', aurora: 'silk', ice: 'horizon', dawn: 'horizon', glacier: 'silk', deep: 'grid' };
export const bannerId = id => BANNERS.some(b => b.id === id) ? id : (OLD[id] || 'night');

const ART = {
  night: () => <rect width="400" height="140" fill="url(#bn-night)" />,
  steel: () => <rect width="400" height="140" fill="url(#bn-steel)" />,

  orbit: () => <>
    <rect width="400" height="140" fill="#070910" /><Dots list={stars(46, 11)} />
    <circle cx="200" cy="70" r="70" fill="url(#bn-core)" />
    <g transform="translate(200 70)">
      {[[150, 34, 0, 38], [112, 26, -14, 26], [182, 46, 10, 60]].map(([rx, ry, rot, dur], i) =>
        <g transform={`rotate(${rot})`}><ellipse rx={rx} ry={ry} fill="none" stroke="#8DB5FF" stroke-opacity={.34 - i * .07} stroke-width=".8" />
          <g class="spin" style={{ animationDuration: dur + 's', animationDirection: i % 2 ? 'reverse' : 'normal' }}><g transform={`scale(1 ${ry / rx})`}><circle cx={rx} cy="0" r={2.2 - i * .4} fill="#E9EEF6" filter="url(#bn-glow)" /></g></g></g>)}
      <path class="breathe" d={STAR4} transform="scale(1.4)" fill="#E9EEF6" filter="url(#bn-glow)" />
    </g>
  </>,

  crown: () => <>
    <rect width="400" height="140" fill="#06080E" /><Dots list={stars(60, 23)} />
    <circle cx="200" cy="74" r="90" fill="url(#bn-halo)" class="breathe" />
    {Array.from({ length: 14 }, (_, i) => <rect class="ray" x="199.4" y="-40" width="1.2" height="120" fill="url(#bn-ray)" transform={`rotate(${i * 360 / 14} 200 74)`} style={{ animationDelay: `-${i * .7}s` }} />)}
    <circle cx="200" cy="74" r="40" fill="none" stroke="#C9D1DE" stroke-opacity=".35" stroke-width=".7" />
    <image href="/banners/crown.webp" x="168" y="40" width="64" height="64" />
  </>,

  warp: () => { const r = rng(37); return <>
    <rect width="400" height="140" fill="#05070C" />
    <g transform="translate(200 70)">{Array.from({ length: 120 }, (_, i) => { const a = r() * 6.283, len = 120 + r() * 130;
      return <line class="streak" x1={Math.cos(a) * 8} y1={Math.sin(a) * 6} x2={Math.cos(a) * len} y2={Math.sin(a) * len * .6} stroke={i % 5 ? '#8DB5FF' : '#E9EEF6'} stroke-width={.5 + r() * .9} stroke-linecap="round" style={{ animationDelay: `-${(r() * 3).toFixed(2)}s`, animationDuration: (1.8 + r() * 1.4).toFixed(2) + 's' }} />; })}</g>
    <circle cx="200" cy="70" r="46" fill="url(#bn-core)" />
  </>; },

  constellation: () => { const pts = [[48, 96], [92, 58], [140, 74], [188, 38], [236, 60], [270, 98], [318, 66], [356, 34]];
    const d = 'M' + pts.map(p => p.join(' ')).join(' L');
    return <>
      <rect width="400" height="140" fill="url(#bn-night)" /><Dots list={stars(70, 41)} />
      <path class="draw" d={d} fill="none" stroke="#8DB5FF" stroke-opacity=".7" stroke-width=".9" pathLength="1" />
      {pts.map(([x, y], i) => <g transform={`translate(${x} ${y})`}><circle r="5" fill="#397DFF" opacity=".25" class="tw" style={{ animationDelay: `-${i * .6}s` }} /><path d={STAR4} transform="scale(.32)" fill="#E9EEF6" filter="url(#bn-glow)" /></g>)}
    </>; },

  horizon: () => <>
    <rect width="400" height="140" fill="url(#bn-dusk)" /><Dots list={stars(40, 53, 80)} />
    <g class="rise"><circle cx="200" cy="300" r="230" fill="url(#bn-sun)" /></g>
    <circle cx="200" cy="330" r="240" fill="#05070C" />
    <circle cx="200" cy="330" r="240" fill="none" stroke="#8DB5FF" stroke-width="1.2" class="breathe" filter="url(#bn-glow)" />
    <path class="breathe" d={STAR4} transform="translate(200 92) scale(.55)" fill="#fff" filter="url(#bn-glow)" />
  </>,

  ascend: () => <>
    <rect width="400" height="140" fill="#070910" /><Dots list={stars(36, 67)} />
    {[30, 60, 90, 120].map(y => <line x1="0" x2="400" y1={y} y2={y} stroke="#2A3448" stroke-width=".5" />)}
    <path d="M0 124 C60 120 80 110 120 104 S180 96 210 78 S280 60 310 40 S370 18 400 8 L400 140 L0 140Z" fill="url(#bn-area)" />
    <path class="draw slow" d="M0 124 C60 120 80 110 120 104 S180 96 210 78 S280 60 310 40 S370 18 400 8" fill="none" stroke="#8DB5FF" stroke-width="1.6" pathLength="1" filter="url(#bn-glow)" />
    <circle class="climb" r="3" fill="#fff" filter="url(#bn-glow)" style={{ offsetPath: "path('M0 124 C60 120 80 110 120 104 S180 96 210 78 S280 60 310 40 S370 18 400 8')" }} />
  </>,

  grid: () => <>
    <rect width="400" height="140" fill="#05070C" /><Dots list={stars(30, 79, 60)} />
    <rect y="60" width="400" height="80" fill="url(#bn-floor)" />
    {Array.from({ length: 17 }, (_, i) => <line x1={200 + (i - 8) * 6} y1="60" x2={200 + (i - 8) * 70} y2="140" stroke="#397DFF" stroke-opacity=".35" stroke-width=".6" />)}
    <g>{Array.from({ length: 8 }, (_, i) => { const t = i / 8, y = 60 + 80 * t * t; return <line x1="0" x2="400" y1={y} y2={y} stroke="#397DFF" stroke-opacity={.15 + t * .4} stroke-width=".6" />; })}</g>
    <line class="sweep" x1="0" x2="400" y1="59.1" y2="59.1" stroke="#fff" stroke-width="2.2" stroke-linecap="round" pathLength="100" />
    <rect y="56" width="400" height="6" fill="#8DB5FF" opacity=".12" /><rect y="58.5" width="400" height="1.2" fill="#8DB5FF" opacity=".7" />
  </>,

  silk: () => <>
    <rect width="400" height="140" fill="#070910" /><Dots list={stars(34, 97)} />
    {[['#397DFF', .45, 0, 'M-40 90 C60 40 140 120 220 70 S360 30 440 60'], ['#8DB5FF', .35, 2, 'M-40 60 C40 100 160 30 240 80 S380 110 440 50'], ['#C9D1DE', .22, 4, 'M-40 110 C80 70 180 110 260 60 S380 40 440 90']].map(([c, o, d, p]) =>
      <path class="wave" d={p} fill="none" stroke={c} stroke-opacity={o} stroke-width="14" stroke-linecap="round" filter="url(#bn-soft)" style={{ animationDelay: `-${d}s` }} />)}
    {[['M-40 90 C60 40 140 120 220 70 S360 30 440 60', 0], ['M-40 60 C40 100 160 30 240 80 S380 110 440 50', 3]].map(([p, d]) => <path class="wave" d={p} fill="none" stroke="#E9EEF6" stroke-opacity=".5" stroke-width=".7" style={{ animationDelay: `-${d}s` }} />)}
  </>
};

// Shared gradients and filters, rendered once at the app root (never inside a hidden tab, so references always resolve).
export const BannerDefs = () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
  <linearGradient id="bn-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132449" /><stop offset="1" stop-color="#090B10" /></linearGradient>
  <linearGradient id="bn-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A5670" /><stop offset=".6" stop-color="#171D29" /><stop offset="1" stop-color="#090B10" /></linearGradient>
  <radialGradient id="bn-core"><stop offset="0" stop-color="#397DFF" stop-opacity=".55" /><stop offset=".5" stop-color="#397DFF" stop-opacity=".12" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></radialGradient>
  <radialGradient id="bn-halo"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".5" /><stop offset=".45" stop-color="#397DFF" stop-opacity=".18" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></radialGradient>
  <linearGradient id="bn-ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8DB5FF" stop-opacity="0" /><stop offset=".5" stop-color="#8DB5FF" stop-opacity=".4" /><stop offset="1" stop-color="#8DB5FF" stop-opacity="0" /></linearGradient>
  <linearGradient id="bn-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070C" /><stop offset=".7" stop-color="#0d1a38" /><stop offset="1" stop-color="#1e3c80" /></linearGradient>
  <radialGradient id="bn-sun"><stop offset=".78" stop-color="#8DB5FF" stop-opacity=".9" /><stop offset=".86" stop-color="#397DFF" stop-opacity=".45" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></radialGradient>
  <linearGradient id="bn-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#397DFF" stop-opacity=".35" /><stop offset="1" stop-color="#397DFF" stop-opacity="0" /></linearGradient>
  <linearGradient id="bn-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a3a" /><stop offset="1" stop-color="#05070C" /></linearGradient>
  <linearGradient id="bn-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8DB5FF" stop-opacity="0" /><stop offset="1" stop-color="#fff" /></linearGradient>
  <filter id="bn-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
  <filter id="bn-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
</defs></svg>;

// One banner. `still` freezes motion (small swatches that aren't selected, reduced motion).
export function Banner({ id, cls = '', still }) {
  const k = bannerId(id), b = BANNERS.find(x => x.id === k);
  return <div class={`bn bn-${k} ${b.free ? 'free' : 'pro'} ${still ? 'still' : ''} ${cls}`} aria-hidden="true">
    <svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">{ART[k]()}</svg>
  </div>;
}
