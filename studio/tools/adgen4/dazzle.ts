/* ---------------------------------------------------------------- dazzle: little moments of light on every scene
 * at every beat (EV): a burst of tiny four-point stars and a soft flash, a ripple of light across the stage floor,
 * a light sweep across the new object, and now and then a comet behind the scene. Always: glints that twinkle on and
 * off around the object, and fine dust rising in the spotlight. */
const easeO = (u: number) => 1 - (1 - u) * (1 - u);
const dazzle = (g: G, c: Cam, t: number, P: Pass, i: number) => {
  const x = XS[i], ev = EV[i] || [];
  if (P === 'B') onZ(g, c, P, 230, () => V.lighter(g, () => {
    for (let k = 0; k < 16; k++) { const h1 = hsh(i * 13 + k * 3.7), h2 = hsh(i * 7 + k * 5.1), y = -(((t - LS(i)) * (30 + 40 * h2) + h1 * 900) % 900), a = 0.3 * Math.sin(Math.PI * (-y / 900)) * (0.5 + 0.5 * Math.sin(t * 2 + k)); if (a > 0.01) D.glowDot(g, x + (h1 - 0.5) * 340 * (0.6 + 0.4 * (-y / 900)), y, 7 + 5 * h2, a, '200,220,255'); }
    ev.forEach((e, j) => { const u = (t - e) / 1.15; if (u <= 0 || u >= 1) return; const rx = 120 + 560 * easeO(u); g.beginPath(); g.ellipse(x, 0, rx, rx * 0.09, 0, 0, Math.PI * 2); g.strokeStyle = `rgba(141,181,255,${0.55 * (1 - u) * (1 - u)})`; g.lineWidth = 3.5; g.stroke(); });
    ev.forEach((e, j) => { if ((i + j) % 3) return; const u = (t - e - 0.25) / 0.8; if (u <= 0 || u >= 1) return; const sd = (i + j) % 2 ? 1 : -1, x0 = x - sd * 1100, y0 = -1500, x1 = x + sd * 1100, y1 = -950, hx = mix(x0, x1, easeO(u)), hy = mix(y0, y1, easeO(u)), tx = mix(x0, x1, Math.max(0, easeO(u) - 0.22)), ty = mix(y0, y1, Math.max(0, easeO(u) - 0.22));
      const gr = g.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(141,181,255,0)'); gr.addColorStop(1, `rgba(220,232,255,${0.8 * Math.sin(Math.PI * u)})`); g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke(); g.lineCap = 'butt'; D.glowDot(g, hx, hy, 40, 0.5 * Math.sin(Math.PI * u), '200,220,255'); });
  }));
  if (P === 'F') onZ(g, c, P, 120, () => {
    for (let j = 0; j < 5; j++) { const a = Math.pow(Math.max(0, Math.sin(t * (1.3 + 0.3 * j) + j * 2.1 + i * 1.3)), 8); if (a > 0.02) D.glint(g, x + (hsh(i * 7 + j * 3.3) - 0.5) * 460, -60 - hsh(i * 3 + j * 5.7) * 440, 24 + 10 * hsh(j + i), 0.9 * a); }
    ev.forEach((e, j) => {
      const u = (t - e) / 0.95; if (u <= 0 || u >= 1) return;
      V.lighter(g, () => D.glowDot(g, x, -230, 300, 0.22 * (1 - u) * (1 - u), '170,200,255'));
      for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2 + hsh(e * 10 + k) * 0.5, d = (70 + 330 * hsh(k * 2.3 + j)) * easeO(u); D.glint(g, x + Math.cos(an) * d, -230 + Math.sin(an) * d * 0.8 - 50 * u, (16 + 10 * hsh(k + 4)) * (1 - 0.6 * u), Math.pow(1 - u, 1.4)); }
      const s = (t - e - 0.1) / 0.75; if (s > 0 && s < 1) V.lighter(g, () => { const bx = x - 420 + 840 * easeO(s), gr = g.createLinearGradient(bx - 70, 0, bx + 70, 0); gr.addColorStop(0, 'rgba(200,220,255,0)'); gr.addColorStop(0.5, `rgba(200,220,255,${0.13 * Math.sin(Math.PI * s)})`); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.save(); g.transform(1, 0, -0.35, 1, 0, 0); g.fillStyle = gr; g.fillRect(bx - 70 - 210, -600, 140, 600); g.restore(); });
    });
  });
};
