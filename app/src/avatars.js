// Profile pictures: a set of objects. Eight are free, four are earned by passing lessons, eight more come with Pro.
// Any picture (initials too) can also take a colour finish; finishes other than Classic are Pro. Stored as 'object' or 'object:finish'.
export const AVATARS = [
  { id: 'flame', name: 'Flame', lessons: 0, d: 'M12 3c3 4 6 6.5 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z' },
  { id: 'coins', name: 'Coins', lessons: 0, d: 'M12 7c3.9 0 7-1.1 7-2.5S15.9 2 12 2 5 3.1 5 4.5 8.1 7 12 7zM5 4.5v4C5 9.9 8.1 11 12 11s7-1.1 7-2.5v-4M5 8.5v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 12.5v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4' },
  { id: 'book', name: 'Book', lessons: 0, d: 'M4 5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5v13c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5zM12 6.5v13' },
  { id: 'mic', name: 'Mic', lessons: 0, d: 'M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6' },
  { id: 'dumbbell', name: 'Dumbbell', lessons: 0, d: 'M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11' },
  { id: 'car', name: 'Car', lessons: 0, d: 'M2.5 15.5V13l2.8-1.1 2.6-3.4h6.6l3.4 3.4 3.6.9v2.7h-1.7M8.6 15.5h6.8M6.6 17.6a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2zM17.4 17.6a2.1 2.1 0 1 0 0-4.2 2.1 2.1 0 0 0 0 4.2zM8.3 11.9h9.2' },
  { id: 'house', name: 'House', lessons: 0, d: 'M3.5 11L12 4l8.5 7M5.5 9.5V20h13V9.5M10 20v-5.5h4V20' },
  { id: 'plane', name: 'Plane', lessons: 0, d: 'M21 4L3 11l6.5 2.5L12 20l3-6 6-10zM9.5 13.5L21 4' },
  { id: 'trophy', name: 'Trophy', lessons: 1, d: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M10 17h4v4h-4z' },
  { id: 'rocket', name: 'Rocket', lessons: 4, d: 'M12 2c3 2 5 5.5 5 10l-2 4H9l-2-4c0-4.5 2-8 5-10zM12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 16l-2.2 4.5L10 19M15 16l2.2 4.5L14 19' },
  { id: 'diamond', name: 'Diamond', lessons: 12, d: 'M7 4h10l4 5-9 11L3 9zM3 9h18M10 4L8.4 9 12 20l3.6-11L14 4' },
  { id: 'crown', name: 'Crown', lessons: 20, d: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5zM5.5 15.5h13' },
  { id: 'bolt', name: 'Bolt', pro: true, d: 'M13 2L4 14h7l-1 8 9-12h-7z' },
  { id: 'globe', name: 'Globe', pro: true, d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z' },
  { id: 'peak', name: 'Peak', pro: true, d: 'M2.5 20L9 9l3.5 5.5L15 11l6.5 9zM7.4 11.7l1.6 1.3 1.4-1.2' },
  { id: 'king', name: 'King', pro: true, d: 'M12 2v4M10 4h4M8.5 9.5c0-2 1.6-3.5 3.5-3.5s3.5 1.5 3.5 3.5c0 2.2-1.5 3.3-2 5.5h-3c-.5-2.2-2-3.3-2-5.5zM9 15h6l1 3H8zM6.5 21h11v-3h-11z' },
  { id: 'key', name: 'Key', pro: true, d: 'M8 15.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12.5 11H21M17.5 11v3.5M20.5 11v2.5' },
  { id: 'watch', name: 'Watch', pro: true, d: 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 9v3l2 1.5M9 6.5L9.5 2.5h5L15 6.5M9 17.5l.5 4h5l.5-4' },
  { id: 'compass', name: 'Compass', pro: true, d: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z' },
  { id: 'laptop', name: 'Laptop', pro: true, d: 'M5 6h14v9H5zM2.5 18.5h19l-1.5-2h-16z' }
];
export const FINISHES = [
  { id: 'classic', name: 'Classic' },
  { id: 'gold', name: 'Gold', pro: true }, { id: 'rose', name: 'Rose gold', pro: true }, { id: 'platinum', name: 'Platinum', pro: true },
  { id: 'emerald', name: 'Emerald', pro: true }, { id: 'ruby', name: 'Ruby', pro: true }, { id: 'amethyst', name: 'Amethyst', pro: true },
  { id: 'obsidian', name: 'Obsidian', pro: true }, { id: 'aurora', name: 'Aurora', pro: true, live: true }, { id: 'holo', name: 'Holo', pro: true, live: true }
];
// 'rocket:gold' -> { obj: 'rocket', fin: 'gold' }; 'initials:ruby' -> { obj: null, fin: 'ruby' }
export const parsePic = v => { if (!v) return { obj: null, fin: 'classic' }; const [o, f] = String(v).split(':'); return { obj: o === 'initials' ? null : (AVATARS.some(a => a.id === o) ? o : null), fin: FINISHES.some(x => x.id === f) ? f : 'classic' }; };
export const joinPic = (obj, fin) => !obj && fin === 'classic' ? null : (obj || 'initials') + (fin && fin !== 'classic' ? ':' + fin : '');
export const picNeedsPro = v => { const { obj, fin } = parsePic(v), a = avatarOf(obj); return fin !== 'classic' || !!(a && a.pro); };
export const avatarOf = id => (id && AVATARS.find(a => a.id === String(id).split(':')[0])) || null;
export const lessonsPassed = s => Object.values(s.lessons || {}).filter(x => x && x.passed).length;
export const unlocked = (a, s) => !a.lessons || lessonsPassed(s) >= a.lessons;
