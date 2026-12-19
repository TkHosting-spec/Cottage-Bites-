// League identities. Leagues are earned on the server (weekly promotion), never chosen.
// Each league has its own metal, glow and emblem; the emblem grows more elaborate as the league rises:
// Iron and Bronze are plain crests, Silver adds a chevron, Gold and Platinum add wings, Sapphire a crown,
// and Diamond becomes a cut gem. The brand's four-point star sits at the heart of every one.
import { LEAGUES } from './store.js';

export const LEAGUE_STYLE = [
  { name: 'Iron',     hi: '#B9C1CE', mid: '#6E7688', lo: '#353B48', ink: '#AEB6C4', glow: 'rgba(150,160,180,.30)', note: 'Where everyone starts' },
  { name: 'Bronze',   hi: '#F6CDA8', mid: '#BC7A4C', lo: '#6A3C20', ink: '#E2A877', glow: 'rgba(205,125,70,.40)',  note: 'Showing up every week' },
  { name: 'Silver',   hi: '#FFFFFF', mid: '#C5CEDC', lo: '#76808F', ink: '#D6DEEA', glow: 'rgba(205,215,230,.45)', note: 'Consistent and climbing' },
  { name: 'Gold',     hi: '#FFF3C9', mid: '#E6BA4F', lo: '#93650F', ink: '#F0CB6E', glow: 'rgba(235,185,75,.50)',  note: 'Top of the field' },
  { name: 'Platinum', hi: '#F3FFFE', mid: '#9FDFDA', lo: '#4A8889', ink: '#A9E7E2', glow: 'rgba(135,220,215,.45)', note: 'Rare consistency' },
  { name: 'Sapphire', hi: '#D3E3FF', mid: '#4C8BFF', lo: '#16337A', ink: '#8DB5FF', glow: 'rgba(57,125,255,.60)',  note: 'Elite: very few get here' },
  { name: 'Diamond',  hi: '#FFFFFF', mid: '#C4E8FF', lo: '#6F9BE0', ink: '#DDF2FF', glow: 'rgba(195,232,255,.65)', note: 'The highest league' }
];
export const leagueStyle = l => LEAGUE_STYLE[Math.max(0, Math.min(LEAGUE_STYLE.length - 1, l | 0))];
export const leagueVars = l => { const L = leagueStyle(l); return { '--lg-hi': L.hi, '--lg-mid': L.mid, '--lg-lo': L.lo, '--lg-ink': L.ink, '--lg-glow': L.glow }; };

const SHIELD = 'M24 4 40 10v13c0 10-7 17-16 21C15 40 8 33 8 23V10z';
const HEX = 'M24 5 39 13.5v21L24 43 9 34.5v-21z';
const GEM = 'M14 9h20l8 10-18 24L6 19z';
const STAR = 'M24 15c.9 4.6 2.4 6.1 7 7-4.6.9-6.1 2.4-7 7-.9-4.6-2.4-6.1-7-7 4.6-.9 6.1-2.4 7-7z';

let n = 0;
export function LeagueBadge({ l = 0, size = 40, title }) {
  const t = Math.max(0, Math.min(6, l | 0)), L = LEAGUE_STYLE[t], id = 'lg' + (++n);
  const body = t === 0 ? HEX : t === 6 ? GEM : SHIELD;
  return <svg class={'lg-badge t' + t} width={size} height={size} viewBox="0 0 48 48" role="img" aria-label={title || `${L.name} league`} style={{ '--lg-glow': L.glow }}>
    <defs>
      <linearGradient id={id + 'm'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color={L.hi} /><stop offset=".5" stop-color={L.mid} /><stop offset="1" stop-color={L.lo} /></linearGradient>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55" /><stop offset=".5" stop-color="#fff" stop-opacity="0" /></linearGradient>
    </defs>
    {t >= 3 && t <= 5 && <g fill={`url(#${id}m)`} opacity=".9">
      <path d="M8 14C3 17 2 24 5 29c1-4 2.5-6 4-7z" /><path d="M40 14c5 3 6 10 3 15-1-4-2.5-6-4-7z" />
    </g>}
    {t === 5 && <path d="M16 6l3 4 5-5 5 5 3-4v5H16z" fill={`url(#${id}m)`} />}
    <path d={body} fill={`url(#${id}m)`} />
    <path d={body} fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".8" />
    {t === 6 && <path d="M14 9l4 10h12l4-10M6 19h36M18 19l6 24 6-24" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".7" />}
    <path d={body} fill={`url(#${id}s)`} />
    {t >= 2 && t <= 5 && <path d="M17 33l7 4 7-4" fill="none" stroke="rgba(10,14,24,.45)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />}
    <path d={STAR} fill={t >= 5 ? '#fff' : 'rgba(10,14,24,.55)'} transform={t === 6 ? 'translate(0 -2)' : undefined} />
  </svg>;
}

// small inline tag: emblem + league name in the league's own ink
export function LeagueTag({ l = 0, suffix = '', size = 16 }) {
  const L = leagueStyle(l);
  return <span class="lg-tag" style={leagueVars(l)}><LeagueBadge l={l} size={size} />{L.name}{suffix}</span>;
}
export { LEAGUES };
