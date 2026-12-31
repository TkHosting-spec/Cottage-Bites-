/* the original house stage: the camera holds one position while the objects change in place (S), and moves right
 * only a few times in the whole video (R). Only a gentle float while a line plays; no depth moves. */
const POS = (() => { const out = [[0, 0]]; MOVE.forEach((m) => { const [x, z] = out[out.length - 1]; out.push(m === 'R' ? [x + 1800, z] : [x, z]); }); return out; })();
const XS = POS.map((q) => q[0]), ZST = POS.map((q) => q[1]);
const XMIN = Math.min(...XS) - 2600, XEND = Math.max(...XS) + 2600;
const X9 = XS[NL - 1];
/** objects that share a position swap in place: the outgoing one fades as the next fades in */
const same = (a: number, b: number) => XS[a] === XS[b] && ZST[a] === ZST[b];
const sceneA = (t: number, i: number) => (i > 0 && same(i - 1, i) ? sm(t, LE(i - 1) - 0.05, LE(i - 1) + 0.35) : 1) * (i < NL - 1 && same(i, i + 1) ? 1 - sm(t, LE(i) - 0.1, LE(i) + 0.3) : 1);
const FLOAT: [number, number, number][] = [[0, 0, 60], [-25, -15, 30], [0, -30, 40], [25, -10, 30], [10, 20, 45]];
const KEYS: [number, number, number, number, number][] = (() => {
  const k: [number, number, number, number, number][] = [[0, XS[0] - 30, -480, -1060, 0]];
  for (let l = 0; l < NL; l++) {
    const x = XS[l], f = FLOAT[l % FLOAT.length], y0 = l % 2 ? -470 : -490, z0 = -1040;
    if (l > 0 && MOVE[l - 1] === 'R') k.push([Math.min(LE(l - 1) + 0.85, LE(l) - 0.45), x, y0, z0, 0]);
    if (l < NL - 1) k.push([Math.max(k[k.length - 1][0] + 0.3, LE(l) - 0.15), x + f[0], y0 + f[1], z0 + f[2], 0]);
  }
  k.push([Math.max(AT - 0.6, k[k.length - 1][0] + 0.3), X9 + 20, -500, -1000, 0]);
  k.push([AT + 6.5, X9 + 20, -820, -1600, 0]);
  return k;
})();
