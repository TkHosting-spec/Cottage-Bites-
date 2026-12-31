const cursor = (g: G, x: number, y: number, s: number, a: number) => {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 44); g.lineTo(11, 34); g.lineTo(19, 52); g.lineTo(27, 48); g.lineTo(19, 31); g.lineTo(33, 31); g.closePath();
  g.fillStyle = S.K.card; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fill(); g.shadowBlur = 0; g.lineWidth = 2.5; g.strokeStyle = S.K.navy; g.stroke(); g.restore();
};
const cnt = (t: number, a: number, b: number, n0: number, n1: number) => Math.round(mix(n0, n1, ease((t - a) / Math.max(0.2, b - a))));
const pct = (t: number) => Math.min(99, 99 * ease((t - 0.15) / 1.35));
const near = <T extends {r: number}>(q: T, rows: number) => q.r < rows;
