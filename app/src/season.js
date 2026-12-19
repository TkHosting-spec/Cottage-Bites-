// Christmas: on from 18 to 26 December (the person's own clock), off by itself afterwards.
export function xmas(now = new Date()) {
  const m = now.getMonth(), d = now.getDate();
  if (m !== 11 || d < 18 || d > 26) return null;
  return { d, to: 25 - d, eve: d === 24, day: d === 25, boxing: d === 26 };
}
export const xmasGreeting = x => x.day ? 'Merry Christmas' : x.eve ? 'Christmas Eve' : x.boxing ? 'Happy Boxing Day' : `${x.to} days to Christmas`;
