// A ring split into a lesson's 3 or 4 sections. Finished sections glow; the one you're on breathes.
export function SecRing({ n, done = [], cur = -1, size = 96, sw = 4, cls = '' }) {
  const r = size / 2 - sw, C = 2 * Math.PI * r, gap = n > 1 ? C * 0.045 : 0, seg = C / n - gap;
  return <svg class={'secring ' + cls} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
    {Array.from({ length: n }, (_, j) => <circle key={j} cx={size / 2} cy={size / 2} r={r}
      class={'sr-seg' + (done[j] ? ' on' : j === cur ? ' cur' : '')} stroke-width={sw}
      style={{ strokeDasharray: `${seg} ${C - seg}`, strokeDashoffset: -(j * C / n + gap / 2), animationDelay: j * .08 + 's' }} />)}
  </svg>;
}
