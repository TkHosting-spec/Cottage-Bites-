/* ---------------------------------------------------------------- LUX: the millionaire world behind the stage (client, 1 Jan 2027:
 * "premium, cinematic... luxury penthouses, city views at sunrise, sophisticated interiors"). House palette only; drawn on a far
 * depth plane so it parallaxes and sits soft behind the lit objects. dawn 0..1 runs across the film. */
const LX = (a: number) => Math.max(0, Math.min(1, a));
const hs = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** a penthouse's floor-to-ceiling glass wall over the city, the sun coming up (x = centre, y = floor line) */
const skyline = (g: G, x: number, y: number, w: number, h: number, L: number, dawn: number, t: number) => {
  const l = x - w / 2, top = y - h, hz = y - h * 0.3, d = LX(dawn);
  g.save(); g.beginPath(); g.rect(l, top, w, h); g.clip();
  const sk = g.createLinearGradient(0, top, 0, hz);
  sk.addColorStop(0, `rgba(9,11,16,${0.9 * L})`);
  sk.addColorStop(0.6, `rgba(${11 + 12 * d},${14 + 18 * d},${20 + 34 * d},${0.9 * L})`);
  sk.addColorStop(1, `rgba(${23 + 34 * d},${29 + 70 * d},${41 + 150 * d},${(0.6 + 0.3 * d) * L})`);
  g.fillStyle = sk; g.fillRect(l, top, w, h);
  // the sun: low, pale, a long soft bloom along the horizon
  const sx = x + w * 0.2, sy = hz + 30 - 150 * d, sr = 26;
  const bl = g.createRadialGradient(sx, sy, 0, sx, sy, w * 0.45); bl.addColorStop(0, `rgba(141,181,255,${0.32 * d * L})`); bl.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = bl; g.fillRect(l, top, w, h);
  g.fillStyle = `rgba(233,238,246,${(0.15 + 0.6 * d) * L})`; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
  // slim towers with gaps: a far pale row, a near dark row
  for (let row = 0; row < 2; row++) {
    const n = row ? 22 : 13, base = hz + (row ? 0 : 50), step = w / n;
    for (let i = 0; i < n; i++) {
      if (hs(i * 3.7 + row * 11) < 0.22) continue;
      const bh = h * ((row ? 0.1 : 0.16) + hs(i * 7.3 + row * 19) * (row ? 0.22 : 0.36)), ww = step * (row ? 0.55 : 0.5), bx = l + i * step + (step - ww) / 2;
      g.fillStyle = row ? `rgba(${23 + 14 * d},${29 + 20 * d},${41 + 34 * d},${0.85 * L})` : `rgba(9,11,16,${0.96 * L})`;
      g.fillRect(bx, base - bh, ww, bh + 400);
      if (!row) { g.fillStyle = `rgba(141,181,255,${(0.12 + 0.25 * d) * L})`; g.fillRect(bx + ww - 2, base - bh, 2, bh); }
      for (let k = 0; k < 6; k++) { if (hs(i * 31 + k * 7 + row * 5) > 0.3 + 0.35 * (1 - d) - 0.3 * d) continue; const wx = bx + 4 + hs(k * 3.3 + i) * (ww - 10), wy = base - bh + 10 + hs(k * 5.1 + i * 2) * (bh - 20);
        g.fillStyle = `rgba(217,227,242,${(row ? 0.25 : 0.5) * L})`; g.fillRect(wx, wy, 3, 4); }
    }
  }
  g.restore();
  const gl = g.createLinearGradient(l, top, l + w, y); gl.addColorStop(0, 'rgba(233,238,246,0.035)'); gl.addColorStop(0.45, 'rgba(233,238,246,0)'); gl.addColorStop(0.6, 'rgba(233,238,246,0.03)'); gl.addColorStop(1, 'rgba(233,238,246,0)');
  g.fillStyle = gl; g.fillRect(l, top, w, h);
  g.strokeStyle = `rgba(201,209,222,${0.28 * L})`; g.lineWidth = 3;
  for (let k = 1; k < 3; k++) { g.beginPath(); g.moveTo(l + (w * k) / 3, top); g.lineTo(l + (w * k) / 3, y); g.stroke(); }
  g.lineWidth = 4; g.strokeRect(l, top, w, h);
};
/** a private office at dawn: a long wall with three framed abstract prints and one tall slit of morning light */
const gallery = (g: G, x: number, y: number, w: number, L: number, dawn: number) => {
  const d = LX(dawn), h = 900, top = y - h;
  const sl = x - w * 0.42;
  const lg = g.createLinearGradient(sl - 40, 0, sl + 40, 0); lg.addColorStop(0, 'rgba(141,181,255,0)'); lg.addColorStop(0.5, `rgba(141,181,255,${(0.25 + 0.45 * d) * L})`); lg.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = lg; g.fillRect(sl - 40, top, 80, h);
  const fl = g.createLinearGradient(sl, y, sl + 700, y - 100); fl.addColorStop(0, `rgba(141,181,255,${0.18 * d * L})`); fl.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = fl; g.beginPath(); g.moveTo(sl - 30, y); g.lineTo(sl + 30, y); g.lineTo(sl + 800, y - 40); g.lineTo(sl + 600, y - 40); g.closePath(); g.fill();
  [-0.1, 0.18, 0.44].forEach((fx, k) => {
    const fw = [250, 180, 215][k], fh = [310, 230, 280][k], cx = x + w * fx, cy = top + 430 + k * 24;
    g.fillStyle = `rgba(23,29,41,${0.7 * L})`; g.fillRect(cx - fw / 2, cy, fw, fh);
    g.strokeStyle = `rgba(201,209,222,${0.4 * L})`; g.lineWidth = 6; g.strokeRect(cx - fw / 2, cy, fw, fh);
    g.strokeStyle = `rgba(141,181,255,${(0.2 + 0.35 * d) * L})`; g.lineWidth = 3; g.beginPath();
    for (let s = 0; s <= 24; s++) { const u = s / 24, px = cx - fw / 2 + 30 + u * (fw - 60), py = cy + fh * 0.65 - Math.pow(u, 1.6 + k * 0.4) * fh * 0.45 + Math.sin(u * 9 + k) * 6; s ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
    const pl = g.createRadialGradient(cx, cy - 40, 0, cx, cy - 40, fw); pl.addColorStop(0, `rgba(141,181,255,${0.12 * L})`); pl.addColorStop(1, 'rgba(141,181,255,0)'); g.fillStyle = pl; g.fillRect(cx - fw, cy - 40 - fw, fw * 2, fw * 2);
  });
};
/** an architect's studio: a tall glass drafting wall; a system diagram draws itself across it as prog runs 0..1 */
const blueprint = (g: G, x: number, y: number, w: number, h: number, L: number, prog: number, t: number) => {
  const l = x - w / 2, top = y - h, pr = LX(prog);
  g.fillStyle = `rgba(11,14,20,${0.75 * L})`; g.fillRect(l, top, w, h);
  g.strokeStyle = `rgba(57,125,255,${0.1 * L})`; g.lineWidth = 1;
  for (let gx = l; gx <= l + w; gx += 48) { g.beginPath(); g.moveTo(gx, top); g.lineTo(gx, y); g.stroke(); }
  for (let gy = top; gy <= y; gy += 48) { g.beginPath(); g.moveTo(l, gy); g.lineTo(l + w, gy); g.stroke(); }
  const nodes = [[0.18, 0.25], [0.5, 0.18], [0.82, 0.28], [0.3, 0.55], [0.7, 0.52], [0.5, 0.8]];
  const edges = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 5], [4, 5], [3, 4]];
  edges.forEach(([a, b], k) => { const u = LX(pr * edges.length - k); if (u <= 0) return; const [ax, ay] = nodes[a], [bx, by] = nodes[b];
    g.strokeStyle = `rgba(141,181,255,${0.5 * L})`; g.lineWidth = 3; g.beginPath(); g.moveTo(l + ax * w, top + ay * h); g.lineTo(l + (ax + (bx - ax) * u) * w, top + (ay + (by - ay) * u) * h); g.stroke(); });
  nodes.forEach(([nx, ny], k) => { const u = LX(pr * 6 - k * 0.8); if (u <= 0) return; g.strokeStyle = `rgba(201,209,222,${0.65 * u * L})`; g.lineWidth = 3; g.strokeRect(l + nx * w - 44, top + ny * h - 28, 88, 56);
    g.fillStyle = `rgba(57,125,255,${0.25 * u * L * (0.8 + 0.2 * Math.sin(t * 2 + k))})`; g.fillRect(l + nx * w - 44, top + ny * h - 28, 88, 56); });
  g.strokeStyle = `rgba(201,209,222,${0.25 * L})`; g.lineWidth = 3; g.strokeRect(l, top, w, h);
};
