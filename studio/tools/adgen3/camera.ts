/* the stages are laid out so the camera never keeps sliding one way: it flies forward and diagonally into the depth,
 * cranes up and over, skims low, and only now and then crosses sideways (left and right in balance). While a line plays
 * the camera keeps moving slowly (push in, orbit, rise, sink), so no shot is ever static. Each scene sits at its own depth ZST. */
type Move = 'FR' | 'FL' | 'UP' | 'LOW' | 'R' | 'L';
const POS = (() => { const out = [[0, 0]]; MOVE.forEach((m) => { const [x, z] = out[out.length - 1]; out.push(m === 'R' ? [x + 1700, z] : m === 'L' ? [x - 1700, z] : m === 'FR' ? [x + 700, z + 2600] : m === 'FL' ? [x - 700, z + 2600] : [x + (m === 'UP' ? -220 : 220), z + 2600]); }); return out; })();
const XS = POS.map((q) => q[0]), ZST = POS.map((q) => q[1]);
const XMIN = Math.min(...XS) - 2600, XEND = Math.max(...XS) + 2600;
const X9 = XS[NL - 1];
/** the slow move while a line plays: [dx, dy, dz] at the end of the line (dy < 0 = higher) */
const DRIFT: [number, number, number][] = [[0, 0, 230], [-200, -40, 90], [0, -150, 120], [200, -30, 90], [60, 110, 160], [-150, 60, 140], [150, -110, 60]];
const drift = (l: number, dur: number) => { const d = DRIFT[(l * 3) % DRIFT.length], k = Math.min(1, dur / 3.5); return d.map((v) => v * (0.45 + 0.55 * k)); };
const KEYS: [number, number, number, number, number][] = (() => {
  const d0 = drift(0, LE(0));
  const k: [number, number, number, number, number][] = [[0, XS[0] - 40, -500, -1180, 0], [LE(0) - 0.15, XS[0] + d0[0] * 0.4, -500 + d0[1] * 0.4, -1180 + d0[2], 0]];
  for (let l = 0; l < NL - 1; l++) {
    const a = XS[l], b = XS[l + 1], za = ZST[l], zb = ZST[l + 1], m = MOVE[l];
    const ar = Math.min(LE(l) + 0.85, LE(l + 1) - 0.45), md = LE(l) + (ar - LE(l)) * 0.45;
    if (m === 'UP') k.push([md, (a + b) / 2, -1450, (za + zb) / 2 - 1300, 0]);        // crane up and over
    if (m === 'LOW') k.push([md, (a + b) / 2, -190, (za + zb) / 2 - 1000, 0]);        // skim low along the floor
    if (m === 'FR' || m === 'FL') k.push([md, (a + b) / 2, -560, (za + zb) / 2 - 1000, 0]); // fly forward on a diagonal
    if (m === 'R' || m === 'L') k.push([md, (a + b) / 2, -520, zb - 1250, 0]);        // cross sideways, pulled back a little
    const y0 = l % 2 ? -470 : -495, z0 = zb - 1100, end = Math.max(ar + 0.4, LE(l + 1) - 0.15), d = drift(l + 1, end - ar);
    k.push([ar, b - d[0] * 0.25, y0 - d[1] * 0.25, z0 - d[2] * 0.25, 0]);
    if (l < NL - 2) k.push([end, b + d[0], y0 + d[1], z0 + d[2], 0]);
  }
  k.push([Math.max(AT - 0.6, k[k.length - 1][0] + 0.3), X9 + 30, -500, ZST[NL - 1] - 990, 0]);
  k.push([AT + 6.5, X9 + 30, -820, ZST[NL - 1] - 1600, 0]);
  return k;
})();
