  // 6: so I put the system I actually use into one guide (the pages fly in and stack) / it's called Morning Mastery (the real cover, lit on a plinth)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), k = swapK(t, G6.called), lb = ['Mornings', 'Demands', 'Patterns']; light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => lb.forEach((s, j) => { const t0 = LS(i) + 0.1 + j * 0.45, u = sm(t, t0, t0 + 0.7); if (t < t0) return; E.tornPage(g, mix(XS[i] + (j - 1) * 520, XS[i] + (j - 1) * 14, u), mix(-620 - j * 90, -260 - j * 16, u), 250, s, L, (1 - u) * (j - 1) * 0.5 + (j - 1) * 0.04, clamp(u * 2)); }));
      enter(g, XS[i], 0, k, () => { Pl.plinth(g, XS[i], 0, 420, 90, L); coverBook(g, XS[i], -90, 560, L, pulse(t, G6.mastery, 0.5)); });
    }); },
  // 7: it works with how your mornings really go (a real mug and the clock) / not how they look online (a perfect-morning post, struck through)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), k = swapK(t, G7.not), st = sm(t, G7.online - 0.1, G7.online + 0.4); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { R.mug(g, XS[i] - 170, 0, 1.5, L, t, 1); E.alarm(g, XS[i] + 170, 0, 1.2, '7:12', L); });
      enter(g, XS[i], 0, k, () => { D.phone(g, XS[i], 0, 270, 500, L * (1 - 0.35 * st), (g2, w, h) => { const gr = g2.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(141,181,255,1)'); gr.addColorStop(0.6, 'rgba(57,125,255,1)'); gr.addColorStop(1, 'rgba(11,14,20,1)'); g2.fillStyle = gr; g2.fillRect(0, 0, w, h); g2.beginPath(); g2.arc(w / 2, h * 0.55, w * 0.22, 0, Math.PI * 2); g2.fillStyle = 'rgba(233,238,246,0.95)'; g2.fill(); D.heart(g2, w * 0.2, h * 0.88, w * 0.09, 'rgba(233,238,246,0.9)'); });
        if (st > 0.01) V.lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.95 * L})`; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(XS[i] - 190, -430); g.lineTo(XS[i] - 190 + 380 * st, -430 + 360 * st); g.stroke(); g.lineCap = 'butt'; }); });
    }); },
