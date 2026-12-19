// The streak figure: the symbol that stands for each person's streak, matched to what they're working toward.
// It starts from their interest (coins for money, a medal for fitness...) and they can pick any other one.
// Its finish levels up with the streak: muted at 0, blue, then silver, gold and finally diamond at 100 days.
import { useState } from 'preact/hooks';
import { update } from './store.js';
import { Sheet } from './ui.jsx';
import { haptic } from './fx.jsx';

export const FIGS = {
  flame:   ['Flame', 'M12 3c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z'],
  coins:   ['Coins', 'M12 7c3.9 0 7-1.1 7-2.5S15.9 2 12 2 5 3.1 5 4.5 8.1 7 12 7zM5 4.5v4C5 9.9 8.1 11 12 11s7-1.1 7-2.5v-4M5 8.5v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 12.5v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4'],
  medal:   ['Medal', 'M8 2.5l4 6.5 4-6.5M6.5 2.5h3.2M14.3 2.5h3.2M12 21.5a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.6l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z'],
  car:     ['Car', 'M2.5 15.5V13l2.8-1.1 2.6-3.4h6.6l3.4 3.4 3.6.9v2.7h-1.7M8.6 15.5h6.8M6.6 17.6a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2zM17.4 17.6a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2zM8.3 11.9h9.2'],
  fame:    ['Fame', 'M12 5l2.2 4.5 5 .7-3.6 3.5.9 4.9L12 16.3l-4.5 2.3.9-4.9-3.6-3.5 5-.7zM19.5 2v3M18 3.5h3M4.5 18v2.6M3.2 19.3h2.6'],
  crown:   ['Crown', 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5zM5.5 15.5h13'],
  trophy:  ['Trophy', 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4h-4z'],
  rocket:  ['Rocket', 'M12 2c3 2 5 5.5 5 10l-2 4H9l-2-4c0-4.5 2-8 5-10zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 16l-2.2 4.5L10 19M15 16l2.2 4.5L14 19'],
  diamond: ['Diamond', 'M7 4h10l4 5-9 11L3 9zM3 9h18M10 4L8.4 9 12 20l3.6-11L14 4'],
  dumbbell:['Dumbbell', 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11'],
  book:    ['Book', 'M4 5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5v13c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5zM12 6.5v13'],
  mic:     ['Mic', 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6'],
  house:   ['House', 'M3.5 11L12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5.5h4V20'],
  plane:   ['Plane', 'M21 4L3 11l6.5 2.5L12 20l3-6 6-10zM9.5 13.5L21 4']
};
// the starting figure for each interest (the "track" chosen in the first conversation)
const BY_INTEREST = { money: 'coins', business: 'crown', fitness: 'medal', skill: 'book', creative: 'fame', other: 'flame' };

export const figureOf = s => FIGS[s.streakFig] ? s.streakFig : BY_INTEREST[s.track || (s.profile && s.profile.category)] || 'flame';

// the finish the figure has earned
export function tierOf(n) {
  if (n >= 100) return { id: 'diamond', name: 'Diamond', a: '#FFFFFF', b: '#B9C8FF', glow: 'rgba(185,200,255,.75)', next: null };
  if (n >= 30) return { id: 'gold', name: 'Gold', a: '#FFE7A3', b: '#E6BA4F', glow: 'rgba(230,186,79,.6)', next: 100 };
  if (n >= 7) return { id: 'silver', name: 'Silver', a: '#FFFFFF', b: '#AEBBD0', glow: 'rgba(201,214,236,.55)', next: 30 };
  if (n >= 1) return { id: 'blue', name: 'Blue', a: '#CFE0FF', b: '#397DFF', glow: 'rgba(57,125,255,.55)', next: 7 };
  return { id: 'none', name: 'Not started', a: '#8A96AD', b: '#4A5670', glow: 'transparent', next: 1 };
}

let gid = 0;
export function StreakFig({ fig, n = 0, size = 24, lit = true }) {
  const t = tierOf(lit ? n : 0), id = 'sf' + (++gid), d = (FIGS[fig] || FIGS.flame)[1];
  return <svg class={'sfig t-' + t.id} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
    style={{ filter: t.id === 'none' ? 'none' : `drop-shadow(0 0 ${Math.max(3, size / 7)}px ${t.glow})` }}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={t.a} /><stop offset="1" stop-color={t.b} /></linearGradient></defs>
    <path d={d} fill="none" stroke={`url(#${id})`} stroke-width={size >= 40 ? 1.5 : 1.9} stroke-linecap="round" stroke-linejoin="round" />
  </svg>;
}

export function StreakPicker({ open, onClose, s, n }) {
  const cur = figureOf(s), t = tierOf(n);
  const pick = k => { haptic(8); update(d => { d.streakFig = k; }); };
  return <Sheet open={open} onClose={onClose} title="Your streak symbol">
    <p class="note" style={{ marginTop: 0 }}>Pick what you’re working toward. It shines brighter as your streak grows: blue, silver at 7 days, gold at 30, diamond at 100.</p>
    <div class="sf-grid">{Object.entries(FIGS).map(([k, [name]]) =>
      <button type="button" class={'sf-opt' + (k === cur ? ' on' : '')} onClick={() => pick(k)} aria-pressed={k === cur}>
        <StreakFig fig={k} n={Math.max(n, 1)} size={30} /><span>{name}</span></button>)}</div>
    <p class="note">{n > 0 ? `${t.name} now${t.next ? ` · ${t.next - n} more day${t.next - n === 1 ? '' : 's'} to the next finish` : ' · the top finish'}.` : 'Keep a streak for one day to light it up.'}</p>
    <button class="btn primary block" onClick={onClose}>Done</button>
  </Sheet>;
}

export function useStreakPicker() { const [open, setOpen] = useState(false); return [open, () => setOpen(true), () => setOpen(false)]; }
