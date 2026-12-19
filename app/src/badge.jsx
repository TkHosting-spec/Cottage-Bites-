// Achievement badges: every award has its own shape, metal and enamel, so each one feels earned, not generic.
// Bigger achievements get ribbons, a laurel wreath and sparkles. A light sweeps across them now and then.
import { Icon } from './ui.jsx';

const METAL = {
  bronze:   ['#FFD9B0', '#C9814A', '#6B3B17'],
  silver:   ['#FFFFFF', '#B7C3D6', '#5A6680'],
  gold:     ['#FFF4C8', '#E6BA4F', '#7A560F'],
  rose:     ['#FFE1D6', '#E0A08C', '#7D4436'],
  platinum: ['#FFFFFF', '#D9E3F2', '#8794AE']
};
const ENAMEL = {
  sapphire: ['#8DB5FF', '#2A5FD0', '#0E2560'],
  emerald:  ['#8BEBC8', '#1FA57A', '#0A4A35'],
  ruby:     ['#FFB0A8', '#D8323F', '#5E0D16'],
  amber:    ['#FFD59A', '#F08A24', '#6E3305'],
  violet:   ['#D4CCFF', '#7A6BF0', '#2B2275'],
  teal:     ['#A8F0F0', '#1B9FB0', '#08434D'],
  obsidian: ['#4A5670', '#171D29', '#05070B']
};
// shape, metal, enamel, extras
const LOOK = {
  'first-lesson': ['hex', 'silver', 'sapphire'],
  'streak-3':     ['shield', 'bronze', 'amber'],
  'streak-7':     ['shield', 'silver', 'sapphire', { ribbon: 'sapphire' }],
  'streak-30':    ['shield', 'gold', 'ruby', { ribbon: 'ruby', sparkle: 1 }],
  'streak-100':   ['burst', 'gold', 'obsidian', { ribbon: 'amber', sparkle: 2, laurel: 1 }],
  'perfect-1':    ['round', 'silver', 'emerald', { laurel: 1 }],
  'perfect-10':   ['round', 'gold', 'emerald', { laurel: 1, sparkle: 1 }],
  'chapter-1':    ['diamond', 'platinum', 'violet', { sparkle: 1 }],
  'lessons-20':   ['crest', 'gold', 'sapphire', { ribbon: 'sapphire', sparkle: 2 }],
  'challenge-1':  ['hex', 'rose', 'amber'],
  'challenge-7':  ['octagon', 'silver', 'amber', { ribbon: 'amber' }],
  'mentor-10':    ['round', 'platinum', 'teal'],
  'shared':       ['octagon', 'rose', 'violet'],
  'founding':     ['burst', 'platinum', 'sapphire', { ribbon: 'sapphire', sparkle: 2 }]
};
const levelLook = n => n >= 10 ? ['crest', 'gold', 'obsidian', { ribbon: 'amber', sparkle: 2, laurel: 1 }] : n >= 5 ? ['crest', 'gold', 'sapphire', { ribbon: 'sapphire', sparkle: 1 }]
  : n >= 3 ? ['crest', 'silver', 'sapphire', { ribbon: 'sapphire' }] : ['crest', 'bronze', 'sapphire'];

const poly = (n, r, rot = -90, cx = 50, cy = 44) => Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
const star = (n, ro, ri, cx = 50, cy = 44) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? ri : ro, a = (-90 + i * 180 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`; }).join(' ');
// outline of each shape around (50,44), scale k
function shape(kind, k, props) {
  const r = 38 * k, cy = 44;
  switch (kind) {
    case 'hex': return <polygon points={poly(6, r, -90)} {...props} />;
    case 'octagon': return <polygon points={poly(8, r, -67.5)} {...props} />;
    case 'diamond': return <polygon points={poly(4, r * 1.12, -90)} {...props} />;
    case 'burst': return <polygon points={star(12, r * 1.05, r * .86)} {...props} />;
    case 'round': return <circle cx="50" cy={cy} r={r * .94} {...props} />;
    case 'shield': { const w = 34 * k, t = cy - 38 * k, b = cy + 40 * k;
      return <path d={`M50 ${t} L${50 + w} ${t + 9 * k} V${cy + 2 * k} C${50 + w} ${cy + 24 * k} ${50 + 16 * k} ${b - 6 * k} 50 ${b} C${50 - 16 * k} ${b - 6 * k} ${50 - w} ${cy + 24 * k} ${50 - w} ${cy + 2 * k} V${t + 9 * k} Z`} {...props} />; }
    case 'crest': { const w = 33 * k, t = cy - 36 * k, b = cy + 38 * k;
      return <path d={`M${50 - w} ${t + 6 * k} Q50 ${t - 8 * k} ${50 + w} ${t + 6 * k} V${cy + 8 * k} Q${50 + w} ${b - 10 * k} 50 ${b} Q${50 - w} ${b - 10 * k} ${50 - w} ${cy + 8 * k} Z`} {...props} />; }
  }
}
const Laurel = () => <g class="bd-laurel">{[-1, 1].map(side => Array.from({ length: 7 }, (_, i) => {
  const a = (200 - i * 22) * Math.PI / 180, x = 50 + side * -44 * Math.cos(a), y = 46 - 44 * Math.sin(a) * -1;
  return <ellipse key={side + '' + i} cx={x.toFixed(1)} cy={(92 - y + 0).toFixed(1)} rx="5.2" ry="2.3" transform={`rotate(${(side > 0 ? 180 - (200 - i * 22) + 90 : (200 - i * 22) - 90).toFixed(0)} ${x.toFixed(1)} ${(92 - y).toFixed(1)})`} />;
}))}</g>;

let uid = 0;
export function Badge({ id, icon = 'spark', size = 60, locked, n }) {
  const [kind, metal, enamel, x = {}] = id === 'level' ? levelLook(n || 1) : LOOK[id] || ['round', 'silver', 'sapphire'];
  const m = METAL[metal], e = ENAMEL[enamel], k = 'bd' + (++uid), rib = x.ribbon && ENAMEL[x.ribbon];
  return <span class={'badge2' + (locked ? ' locked' : '') + (x.sparkle ? ' sp' + x.sparkle : '')} style={{ width: size, height: size, '--bg': e[1] }}>
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={k + 'm'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color={m[0]} /><stop offset=".42" stop-color={m[1]} /><stop offset=".68" stop-color={m[2]} /><stop offset="1" stop-color={m[1]} /></linearGradient>
        <radialGradient id={k + 'e'} cx=".36" cy=".28" r=".85"><stop offset="0" stop-color={e[0]} /><stop offset=".45" stop-color={e[1]} /><stop offset="1" stop-color={e[2]} /></radialGradient>
        <linearGradient id={k + 'g'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55" /><stop offset=".5" stop-color="#fff" stop-opacity="0" /></linearGradient>
        <linearGradient id={k + 's'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0" /><stop offset=".5" stop-color="#fff" stop-opacity=".75" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
        {rib && <linearGradient id={k + 'r'} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color={rib[2]} /><stop offset=".5" stop-color={rib[1]} /><stop offset="1" stop-color={rib[2]} /></linearGradient>}
        <clipPath id={k + 'c'}>{shape(kind, 1, {})}</clipPath>
      </defs>
      {rib && <g class="bd-rib"><path d="M36 62 L27 97 L35 92 L41 99 L47 66 Z" fill={`url(#${k}r)`} /><path d="M64 62 L73 97 L65 92 L59 99 L53 66 Z" fill={`url(#${k}r)`} /></g>}
      {x.laurel && <g fill={`url(#${k}m)`}><Laurel /></g>}
      {shape(kind, 1, { fill: `url(#${k}m)`, class: 'bd-out' })}
      {shape(kind, .8, { fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 1.4 })}
      {shape(kind, .76, { fill: `url(#${k}e)` })}
      {shape(kind, .76, { fill: 'none', stroke: m[0], 'stroke-opacity': .5, 'stroke-width': .8 })}
      <g clip-path={`url(#${k}c)`}><rect x="0" y="0" width="100" height="44" fill={`url(#${k}g)`} opacity=".55" />
        {!locked && <rect class="bd-shine" x="-60" y="-10" width="40" height="120" fill={`url(#${k}s)`} transform="rotate(20 50 50)" />}</g>
    </svg>
    <span class="bd-ic" style={{ top: size * .44 }}>{n != null ? <b style={{ fontSize: size * .32 }}>{n}</b> : <Icon n={icon} size={Math.round(size * .3)} sw={2} />}</span>
    {x.sparkle && !locked && <><i class="bd-spk a" /><i class="bd-spk b" />{x.sparkle > 1 && <i class="bd-spk c" />}</>}
  </span>;
}
