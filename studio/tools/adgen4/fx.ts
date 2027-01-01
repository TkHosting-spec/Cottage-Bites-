/* ---------------------------------------------------------------- FX: what the action looks like (client, 1 Jan 2027: "if something is
 * ringing, make it look and sound like it's actually ringing"). Events from ./events.json (tools/adgen4/events.py), drawn in the scene
 * they belong to, at (XS[i] + x, y) on the object plane. The sound of each event is mixed by tools/action_sfx.py. */
type Ev = {t: number; k: string; i: number; x: number; y: number; d: number};
const EVS = EVJ as Ev[];
const fxE = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
const fx = (g: G, c: Cam, t: number, P: Pass, i: number) => {
  if (P === 'B') return;
  onZ(g, c, P, 140, () => {
    // always alive: dust drifting up through the spotlight, so no moment is ever frozen
    if (P !== 'R') for (let m = 0; m < 16; m++) {
      const sp = 40 + 50 * ((m * 53) % 7) / 7, ph = ((t * sp) / 900 + ((m * 0.618) % 1)) % 1;
      const px = XS[i] + Math.sin(m * 2.4 + t * 0.6) * (120 + 90 * ((m * 29) % 5) / 5) * (0.5 + 0.5 * ph), py = -40 - ph * 900;
      g.fillStyle = `rgba(217,227,242,${0.32 * Math.sin(Math.PI * ph)})`; g.beginPath(); g.arc(px, py, 2 + (m % 3), 0, Math.PI * 2); g.fill();
    }
    for (const e of EVS) {
      if (e.i !== i) continue;
      const a = t - e.t, x = XS[i] + e.x, y = e.y;
      if (a < 0 || a > Math.max(1.2, e.d + 0.6)) continue;
      if (e.k === 'ring' || e.k === 'phonering') {
        if (a > e.d) continue;
        const on = e.k === 'phonering' ? (a % 0.9 < 0.55 ? 1 : 0) : 1, fade = Math.min(1, a / 0.1, (e.d - a) / 0.15);
        for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 3; r++) {
          const ph = (a * 3.2 + r / 3) % 1, rad = 90 + ph * 110;
          g.strokeStyle = `rgba(141,181,255,${0.55 * (1 - ph) * fade * on})`; g.lineWidth = 5; g.lineCap = 'round';
          g.beginPath(); g.arc(x, y, rad, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55); g.stroke();
        }
        g.lineCap = 'butt';
      } else if (e.k === 'land' || e.k === 'thud' || e.k === 'doorshut' || e.k === 'stamp' || e.k === 'glass') {
        const u = fxE(a / 0.7), al = (1 - a / 0.7) * (e.k === 'thud' || e.k === 'doorshut' ? 0.55 : 0.4);
        if (al <= 0) continue;
        const fy = e.k === 'glass' ? y + 0 : 0;
        g.strokeStyle = `rgba(201,209,222,${al})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, fy + 4, 80 + 240 * u, 10 + 26 * u, 0, 0, Math.PI * 2); g.stroke();
        for (let m = 0; m < 7; m++) { const ang = Math.PI * (0.1 + 0.8 * (m / 6)), sp = 60 + 60 * ((m * 37) % 5) / 5; const px = x + Math.cos(ang) * sp * u * 2.2 * (m % 2 ? 1 : -1), py = fy - Math.sin(ang) * sp * u * 1.1 + 40 * a * a;
          g.fillStyle = `rgba(217,227,242,${al * 0.9})`; g.beginPath(); g.arc(px, py, 3.2, 0, Math.PI * 2); g.fill(); }
      } else if (e.k === 'glow' || e.k === 'chime' || e.k === 'switch' && e.i >= 0) {
        if (e.k === 'switch' && a > 0.25) continue;
        const life = e.k === 'switch' ? 0.25 : 0.9, u = a / life; if (u > 1) continue;
        const al = (e.k === 'switch' ? 0.25 : 0.42) * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u);
        const rg = g.createRadialGradient(x, y, 0, x, y, 260); rg.addColorStop(0, `rgba(141,181,255,${al})`); rg.addColorStop(1, 'rgba(141,181,255,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(x, y, 260, 0, Math.PI * 2); g.fill();
      } else if (e.k === 'talk') {
        if (a > e.d) continue;
        for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 2; r++) { const ph = (a * 2.6 + r * 0.5 + (s > 0 ? 0.25 : 0)) % 1;
          g.strokeStyle = `rgba(141,181,255,${0.45 * (1 - ph)})`; g.lineWidth = 4; g.beginPath(); g.arc(x + s * 150, y, 150 + ph * 80, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.stroke(); }
      } else if (e.k === 'typing' || e.k === 'printer' || e.k === 'scribble' || e.k === 'conveyor' || e.k === 'tick' || e.k === 'scroll') {
        if (a > e.d) continue;
        const rate = e.k === 'tick' ? 2 : e.k === 'conveyor' ? 4 : 9;
        for (let m = 0; m < 4; m++) { const ph = (a * rate + m / 4) % 1, px = x + (((m * 71) % 9) - 4) * 22, py = y - 30 - ph * 60;
          g.fillStyle = `rgba(141,181,255,${0.35 * (1 - ph) * Math.min(1, (e.d - a) / 0.2)})`; g.fillRect(px - 2, py - 7, 4, 14); }
      } else if (e.k === 'whoosh' || e.k === 'paper' || e.k === 'rise') {
        const life = e.k === 'paper' ? 0.35 : Math.max(0.4, e.d), u = a / life; if (u > 1) continue;
        for (let m = 0; m < 4; m++) { const off = (m - 1.5) * 26, len = 60 + 40 * Math.sin(Math.PI * u);
          g.strokeStyle = `rgba(201,209,222,${0.28 * Math.sin(Math.PI * u)})`; g.lineWidth = 2.5; g.beginPath();
          if (e.k === 'rise') { g.moveTo(x - 220 + off * 4, y + 160 - u * 60); g.lineTo(x - 220 + off * 4, y + 160 - u * 60 + len); }
          else { g.moveTo(x - 160 - len + off, y + off); g.lineTo(x - 160 + off, y + off); }
          g.stroke(); }
      }
    }
  });
};
