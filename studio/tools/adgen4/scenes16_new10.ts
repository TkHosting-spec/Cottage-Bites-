  // 10: one evening to read (the guide under the lamp, a night window) / every morning after, already decided (day comes, the clock is set)
  (g, c, t, P) => { const i = 10, L = flick(t, LS(i) - 0.7), k = swapK(t, G10.every), day = sm(t, G10.every, G10.every + 0.8), dk = pop(t, G10.decided - 0.1); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 260, () => { O.windowPane(g, XS[i] - 60, -300, 320, 400, L * 0.8, 1 - day, 1 - day, t); });
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { O.nightstand(g, XS[i] + 40, 0, 360, 230, L); coverBook(g, XS[i] + 20, -230, 300, L, 0); R.lamp(g, XS[i] + 170, -230, 0.85, L, 1); });
      enter(g, XS[i], 0, k, () => { O.nightstand(g, XS[i] + 40, 0, 360, 230, L); E.alarm(g, XS[i] + 40, -230, 1.0, '6:45', L); if (dk > 0.01) D.pill(g, XS[i] + 40, -520, 'Decided', dk, 1.9 * dk, 34, true); });
    }); },
