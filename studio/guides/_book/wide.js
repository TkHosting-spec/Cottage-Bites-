/* Landscape guide engine (original size 1200 x 676.48 px). W.build(G) renders a whole guide from data.
   Page order: cover slot, contents, start here, then per chapter: opener, reading spread, visual model,
   case + worksheet; then plan, summary, notes, close. */
(function () {
  const B = window.B, C = B.C, W = {};
  const WW = 1200, HH = 676;
  let G = null, pages = [];
  const add = (h) => pages.push(h);
  const rh = (r) => `<div class="rh"><span>${G.short}</span><span><i>${r || ''}</i></span></div>`;
  const fo = (l) => `<div class="fo"><span>${l || 'Millionaire Habits OS'}</span><b class="folio"></b></div>`;
  const edgeSky = (seed, fill = C.navy) => B.sky({ w: WW, h: HH, seed, n: 150, edge: 1, haze: false, fill, corners: .5 });
  W.esc = B.esc;

  /* ---------- diagrams (all return svg strings sized to their viewBox) ---------- */
  const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs>${B.objDefs()}<linearGradient id="barg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.glow}"/><stop offset="1" stop-color="${C.blue}" stop-opacity=".2"/></linearGradient><linearGradient id="barh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.blue}" stop-opacity=".25"/><stop offset="1" stop-color="${C.glow}"/></linearGradient></defs>${inner}</svg>`;
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'start'}" font-family="${o.f || 'IT'}" font-weight="${o.w || 500}" font-size="${o.s || 12}" letter-spacing="${o.ls || 0}" fill="${o.c || '#fff'}">${t}</text>`;
  const wrap = (x, y, w, h, html, st = '') => `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="font:400 11.5px/1.45 SS;color:#AEB8CA;${st}">${html}</div></foreignObject>`;
  W.T = T; W.wrap = wrap; W.svg = svg;
  W.ws = (label, q, n) => `<div class="ws-field"><label>${label}</label>${q ? `<div class="q">${q}</div>` : ''}<div class="ws-lines" style="--n:${n}"></div></div>`;
  W.wsGrid = (cols, heads, rows, h = 34) => `<div class="ws-grid" style="grid-template-columns:${cols}">${heads.map((t) => `<div class="h">${t}</div>`).join('')}${rows.map((r) => r.map((c, i) => i === 0 && c ? `<div class="h" style="padding-top:${h / 2 - 4}px">${c}</div>` : `<div style="height:${h}px">${c || ''}</div>`).join('')).join('')}</div>`;

  // horizontal process: steps [[title, text]]
  W.flow = (steps, o = {}) => { const w = 640, n = steps.length, gap = 14, bw = (w - gap * (n - 1)) / n, h = o.h || 300; let s = '';
    steps.forEach(([t, d], i) => { const x = i * (bw + gap), hot = i === (o.hot ?? -1);
      s += `<rect x="${x}" y="40" width="${bw}" height="${h - 60}" fill="${hot ? 'rgba(57,125,255,.16)' : 'rgba(23,29,41,.7)'}" stroke="${hot ? C.glow : C.dim}"/>
        <rect x="${x}" y="40" width="${bw}" height="3" fill="${i <= (o.lit ?? n) ? C.blue : C.grey}"/>
        ${T(x + 14, 76, String(i + 1).padStart(2, '0'), { f: 'IT', w: 300, s: 30, c: C.glow })}
        ${T(x + 14, 104, t, { s: 13.5, w: 600 })}${wrap(x + 14, 112, bw - 26, h - 140, d)}
        ${i < n - 1 ? `<path d="M${x + bw - 2} ${h / 2 + 10} l${gap + 4} 0" stroke="${C.glow}" stroke-width="1.4"/><path d="M${x + bw + gap - 4} ${h / 2 + 5} l5 5 l-5 5" fill="none" stroke="${C.glow}" stroke-width="1.4"/>` : ''}`; });
    return svg(w, h, (o.title ? T(0, 18, o.title, { f: 'JM', s: 9, ls: 2, c: C.mute }) : '') + s); };

  // vertical bars: data [[label, value, hot]]
  W.bars = (data, o = {}) => { const w = 640, h = o.h || 330, max = o.max || Math.max(...data.map((d) => d[1])), n = data.length, bw = Math.min(70, (w - 60) / n - 18); let s = '';
    data.forEach(([l, v, hot], i) => { const x = 40 + i * ((w - 60) / n) + ((w - 60) / n - bw) / 2, bh = v / max * (h - 90); s += `<rect x="${x}" y="${h - 40 - bh}" width="${bw}" height="${bh}" fill="url(#barg)" opacity="${hot ? 1 : .55}"/>
      ${T(x + bw / 2, h - 48 - bh, (o.fmt ? o.fmt(v) : v), { a: 'middle', w: 300, s: 20 })}${T(x + bw / 2, h - 20, l, { a: 'middle', f: 'JM', s: 9, c: hot ? C.glow : C.mute, w: 400 })}`; });
    return svg(w, h, s + `<line x1="20" x2="${w - 10}" y1="${h - 39.5}" y2="${h - 39.5}" stroke="${C.grey}"/>` + (o.note ? T(20, h - 2, o.note, { f: 'JM', s: 8.5, ls: 1.4, c: C.mute, w: 400 }) : '')); };

  // horizontal bars: compare estimates etc. data [[label, value, hot]]
  W.hbars = (data, o = {}) => { const w = 640, rowH = o.row || 54, h = data.length * rowH + 30, max = o.max || 100; let s = '';
    data.forEach(([l, v, hot], i) => { const y = 10 + i * rowH, bw = v / max * (w - 230); s += `${wrap(0, y + 2, 190, rowH, l, `color:${hot ? '#fff' : '#AEB8CA'};font:500 12.5px/1.3 IT`)}<rect x="200" y="${y + 4}" width="${w - 230}" height="20" fill="rgba(42,52,72,.45)"/><rect x="200" y="${y + 4}" width="${bw}" height="20" fill="url(#barh)" opacity="${hot ? 1 : .6}"/>${bw > w - 330 ? T(194 + bw, y + 19, (o.fmt ? o.fmt(v) : v), { w: 400, s: 13, a: 'end', c: '#fff' }) : T(206 + bw, y + 19, (o.fmt ? o.fmt(v) : v), { w: 300, s: 16 })}`; });
    return svg(w, h, s); };

  // before / after comparison columns: {l:[title, items], r:[title, items]}
  W.compare = (l, r, o = {}) => { const w = 640, h = o.h || 330; const col = (x, [t, items], hot) => `<rect x="${x}" y="0" width="305" height="${h}" fill="${hot ? 'rgba(57,125,255,.12)' : 'rgba(23,29,41,.6)'}" stroke="${hot ? 'rgba(141,181,255,.5)' : C.dim}"/>
      ${T(x + 18, 30, t, { f: 'JM', s: 9.5, ls: 2, c: hot ? C.glow : C.mute })}${items.map((it, i) => `<line x1="${x + 18}" x2="${x + 287}" y1="${48 + i * ((h - 60) / items.length)}" y2="${48 + i * ((h - 60) / items.length)}" stroke="${C.dim}"/>${wrap(x + 18, 54 + i * ((h - 60) / items.length), 270, (h - 60) / items.length, it, `font:400 12.4px/1.42 SS;color:${hot ? '#E3EAF6' : '#9AA6BC'}`)}`).join('')}`;
    return svg(w, h, col(0, l, false) + col(335, r, true) + `<circle cx="320" cy="${h / 2}" r="16" fill="${C.bg}" stroke="${C.glow}"/><path d="M314 ${h / 2} l10 0 M320 ${h / 2 - 5} l5 5 l-5 5" stroke="${C.glow}" fill="none" stroke-width="1.6"/>`); };

  // 24-hour ring: segs [[startH, endH, label, hot]]
  W.ring = (segs, o = {}) => { const w = 640, h = 360, cx = 190, cy = 180, R = 140; const ang = (t) => (t / 24) * 2 * Math.PI - Math.PI / 2;
    const arc = (a0, a1, r1, r2) => { const p = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`, lg = a1 - a0 > Math.PI ? 1 : 0; return `M${p(a0, r2)} A${r2} ${r2} 0 ${lg} 1 ${p(a1, r2)} L${p(a1, r1)} A${r1} ${r1} 0 ${lg} 0 ${p(a0, r1)}Z`; };
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.dim}" stroke-width="30"/>`;
    segs.forEach(([a, b, l, hot], i) => { let e = b < a ? b + 24 : b; s += `<path d="${arc(ang(a), ang(e), R - 15, R + 15)}" fill="${hot ? C.blue : C.grey}" opacity="${hot ? .95 : .7}"/>`;
      const y = 40 + i * 44; s += `<rect x="380" y="${y - 10}" width="10" height="10" fill="${hot ? C.blue : C.grey}"/>${T(398, y, l, { s: 13, w: 600 })}${T(398, y + 16, `${String(a).padStart(2, '0')}:00 – ${String(b % 24).padStart(2, '0')}:00`, { f: 'JM', s: 9, c: C.mute, w: 400 })}`; });
    for (let k = 0; k < 24; k += 3) { const a = ang(k); s += T((cx + Math.cos(a) * (R + 34)).toFixed(1), (cy + Math.sin(a) * (R + 34) + 3).toFixed(1), String(k).padStart(2, '0'), { a: 'middle', f: 'JM', s: 8.5, c: C.mute, w: 400 }); }
    s += `<circle cx="${cx}" cy="${cy}" r="70" fill="url(#bulb)" opacity=".3"/>${T(cx, cy - 2, o.center || '24h', { a: 'middle', w: 300, s: 26 })}${T(cx, cy + 18, o.sub || '', { a: 'middle', f: 'JM', s: 8.5, ls: 1.5, c: C.glow, w: 400 })}`;
    return svg(w, h, s); };

  // layered pyramid / funnel: layers [[label, text]] top = narrowest
  W.pyramid = (layers, o = {}) => { const w = 640, h = o.h || 340, n = layers.length, lh = (h - 10) / n; let s = '';
    layers.forEach(([l, d], i) => { const top = 8 + i * lh, k0 = (i) / n, k1 = (i + 1) / n, cx = 190, half = (k) => 40 + k * 150;
      s += `<path d="M${cx - half(k0)} ${top} L${cx + half(k0)} ${top} L${cx + half(k1)} ${top + lh - 6} L${cx - half(k1)} ${top + lh - 6}Z" fill="${i === 0 ? 'url(#liquid)' : `rgba(57,125,255,${.32 - i * .06})`}" stroke="${C.glow}" stroke-opacity="${.6 - i * .1}"/>
        ${T(cx, top + lh / 2 + 2, l, { a: 'middle', s: 12.5, w: 600 })}<line x1="${cx + half(k0 + .5 / n) + 6}" x2="388" y1="${top + lh / 2 - 3}" y2="${top + lh / 2 - 3}" stroke="${C.dim}"/>${wrap(398, top + 4, 240, lh, d)}`; });
    return svg(w, h, s); };

  // 2x2 matrix with optional bubbles [[label, x 0..1, y 0..1, r, hot]]
  W.matrix = (o) => { const w = 640, h = 360, x0 = 50, y0 = 14, x1 = 620, y1 = 318; let s = `<rect x="${(x0 + x1) / 2}" y="${y0}" width="${(x1 - x0) / 2}" height="${(y1 - y0) / 2}" fill="rgba(57,125,255,.08)"/>
    <line x1="${x0}" y1="${(y0 + y1) / 2}" x2="${x1}" y2="${(y0 + y1) / 2}" stroke="${C.dim}"/><line x1="${(x0 + x1) / 2}" y1="${y0}" x2="${(x0 + x1) / 2}" y2="${y1}" stroke="${C.dim}"/>
    <line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="${C.grey}"/><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="${C.grey}"/>
    ${T(x1, y1 + 22, o.xl, { a: 'end', f: 'JM', s: 8.5, ls: 1.5, c: C.mute, w: 400 })}<text x="38" y="${y0}" text-anchor="end" font-family="JM" font-size="8.5" letter-spacing="1.5" fill="${C.mute}" transform="rotate(-90 38 ${y0})">${o.yl}</text>`;
    (o.q || []).forEach(([t, qx, qy, hot]) => { s += T(qx ? x1 - 12 : x0 + 12, qy ? y0 + 20 : y1 - 12, t, { a: qx ? 'end' : 'start', f: 'JM', s: 8.5, ls: 1.5, c: hot ? C.glow : C.grey, w: 400 }); });
    (o.dots || []).forEach(([t, x, y, r, hot]) => { const cx = x0 + x * (x1 - x0), cy = y1 - y * (y1 - y0); s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${hot ? 'url(#bulb)' : 'rgba(74,86,112,.35)'}" ${hot ? '' : `stroke="${C.grey}"`}/><circle cx="${cx}" cy="${cy}" r="3" fill="${hot ? '#fff' : C.mute}"/>${T(cx + (x > .62 ? -r - 6 : r + 6), cy + 4, t, { a: x > .62 ? 'end' : 'start', s: 11, c: hot ? '#fff' : C.mute })}`; });
    return svg(w, h + 10, s); };

  // concentric rings [[label, items]] inner first
  W.rings = (rings) => { const w = 640, h = 340, cx = 170, cy = 170, rs = [58, 108, 162].slice(0, rings.length); let s = '';
    [...rings].reverse().forEach((r, k) => { const i = rings.length - 1 - k; s += `<circle cx="${cx}" cy="${cy}" r="${rs[i]}" fill="${i === 0 ? 'url(#bulb)' : i === 1 ? 'rgba(57,125,255,.06)' : 'none'}" stroke="${i === 0 ? C.glow : i === 1 ? C.grey : C.dim}" stroke-width="${i === 0 ? 1.6 : 1.2}" opacity="${i === 0 ? .9 : 1}"/>`; });
    rings.forEach(([l, d], i) => { const ly = i === 0 ? cy + 4 : cy - rs[i] + 22; s += T(cx, ly, l.toUpperCase(), { a: 'middle', s: i === 0 ? 13 : 11, w: 600, c: i === 0 ? '#fff' : i === 1 ? '#C9D1DE' : C.mute });
      const y = 30 + i * 104; s += `<line x1="${cx + rs[i] * .7}" y1="${cy - rs[i] * .7 + (i === 0 ? 20 : 0)}" x2="372" y2="${y + 4}" stroke="${C.dim}"/>${T(380, y, l.toUpperCase(), { f: 'JM', s: 9, ls: 1.6, c: i === 0 ? C.glow : C.mute, w: 400 })}${wrap(380, y + 8, 256, 90, d)}`; });
    return svg(w, h, s); };

  // timeline: points [[time, title, text, hot]]
  W.timeline = (pts) => { const w = 640, h = 330, n = pts.length; let s = `<line x1="20" x2="620" y1="60" y2="60" stroke="${C.grey}"/>`;
    pts.forEach(([t, ti, d, hot], i) => { const x = 20 + i * (600 / (n - 1)), cw = 600 / (n - 1) - 12; const left = i === n - 1 ? x - cw : x;
      s += `<circle cx="${x}" cy="60" r="${hot ? 8 : 5}" fill="${hot ? C.blue : C.bg}" stroke="${C.glow}" stroke-width="1.5"/>${hot ? `<circle cx="${x}" cy="60" r="20" fill="url(#bulb)" opacity=".5"/>` : ''}
        ${T(i === n - 1 ? x : x, 36, t, { a: i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle', f: 'JM', s: 9.5, c: hot ? C.glow : C.mute, w: 400 })}
        <line x1="${x}" x2="${x}" y1="70" y2="${92 + (i % 2) * 110}" stroke="${C.dim}"/>
        ${T(i === n - 1 ? x : i === 0 ? x : x - cw / 2, 112 + (i % 2) * 110, ti, { a: i === n - 1 ? 'end' : 'start', s: 12.5, w: 600 })}${wrap(i === n - 1 ? x - cw : i === 0 ? x : x - cw / 2, 118 + (i % 2) * 110, cw, 100, d, i === n - 1 ? 'text-align:right' : '')}`; });
    return svg(w, h, s); };

  // card grid (rules, principles): [[tag, title, text, hot]]
  W.cards = (cards, cols = 3) => `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:12px">${cards.map(([a, t, d, hot], k) => `<div style="padding:13px 15px 12px;border:1px solid ${hot ? 'rgba(141,181,255,.45)' : C.dim};background:${hot ? 'linear-gradient(160deg,rgba(57,125,255,.18),rgba(23,29,41,.6))' : 'rgba(23,29,41,.55)'}">
      <div style="display:flex;justify-content:space-between"><span class="mono" style="font-size:8.5px">${a}</span><span class="mono" style="font-size:8.5px;color:${C.grey}">${String(k + 1).padStart(2, '0')}</span></div>
      <div style="font:600 13.5px/1.28 IT;color:#fff;margin:8px 0 5px;letter-spacing:-.01em">${t}</div><div style="font:400 12.2px/1.45 SS;color:#C3CCDB">${d}</div></div>`).join('')}</div>`;

  // tracker grid (e.g. 30 days) with marks
  W.grid = (n, marks = [], cols = 10, o = {}) => `<div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px">${Array.from({ length: n }, (_, i) => { const on = marks.includes(i), miss = (o.miss || []).includes(i); return `<div style="height:${o.h || 34}px;border:1px solid ${on ? 'rgba(141,181,255,.5)' : C.dim};background:${on ? 'linear-gradient(160deg,rgba(57,125,255,.5),rgba(57,125,255,.15))' : 'transparent'};display:flex;align-items:flex-end;padding:3px 5px;font:500 8px JM;color:${on ? '#fff' : miss ? '#C9D1DE' : C.grey}">${miss ? '×' : String(i + 1).padStart(2, '0')}</div>`; }).join('')}</div>`;

  /* ---------- pages ---------- */
  W.coverStandIn = () => add(`<section class="pg" style="background:#0D1018">
    <img src="../_shared/cover-art/${G.coverArt}.jpg" style="position:absolute;right:0;top:0;height:100%;width:${(676.48 * 900 / 1350).toFixed(1)}px;object-fit:cover">
    <div style="position:absolute;left:64px;width:640px;top:50%;transform:translateY(-50%)">
      <div style="font:400 40px/1.2 PR, Georgia, serif;color:#DCE4F8">${G.coverTitle}</div>
      ${G.coverLine ? `<div style="font:400 15px/1.4 PR, Georgia, serif;color:#C9D1EA;margin-top:12px">${G.coverLine}</div>` : ''}</div>
    <div style="position:absolute;left:64px;bottom:22px;font:500 8.5px JM;letter-spacing:.18em;color:#4A5670;text-transform:uppercase">Preview stand-in · your original cover page goes here unchanged</div></section>`);

  W.contents = () => add(`<section class="pg">${B.sky({ w: WW, h: HH, seed: 21, n: 240, edge: .95 })}${rh('Contents')}
    <div class="in" style="display:grid;grid-template-columns:380px 1fr;gap:60px">
      <div><div class="kick">Contents <span>/ ${G.chapters.length} parts</span></div><h2 style="font-size:50px">What's <em>inside</em></h2><p class="lede">${G.tocIntro}</p>
        <div class="stats" style="grid-template-columns:1fr 1fr"><div><div class="v">${G.chapters.length}</div><div class="l">chapters, one idea each</div></div><div><div class="v">${G.chapters.length}</div><div class="l">worksheets to fill in</div></div></div></div>
      <div class="toc">${[['00', 'Start here', G.intro.toc]].concat(G.chapters.map((c, i) => [String(i + 1).padStart(2, '0'), c.tocTitle, c.tocLine]), [['++', G.planTitle || 'The 30-day plan', 'Put it all together, one week at a time']]).map((it) => `<a><span class="n">${it[0]}</span><span class="t">${it[1]}<span class="d">${it[2]}</span></span><span class="p"></span></a>`).join('')}</div></div>${fo()}</section>`);

  W.readPage = (chap, r, seed) => add(`<section class="pg navy">${edgeSky(seed)}${rh(chap)}<div class="in">
    <div class="kick">${r.kick}</div><h2>${r.h}</h2>${r.lede ? `<p class="lede" style="max-width:900px">${r.lede}</p>` : ''}
    <div class="wread"><div class="rail">${(r.rail || []).map(([b, t]) => `<div class="note"><b>${b}</b>${t}</div>`).join('')}</div>
    <div class="cols2" style="--ch:${r.ch || (r.lede ? 372 : 420)}px">${r.body}</div></div></div>${fo()}</section>`);

  W.opener = (c, i) => { const left = i % 2 === 0; add(`<section class="pg">${B.sky({ w: WW, h: HH, seed: 31 + i * 11, n: 460, edge: .8, clear: { x: left ? 860 : 340, y: 420, rx: 300, ry: 240 } })}
    <div class="wop-art" style="${left ? 'right:0' : 'left:0'}">${B.stage({ w: 640, h: 676, floor: c.floor || 520, poolR: 230, lightX: 160, spotTo: 470, spotW: 300, draw: c.art })}</div>
    <div class="wop-num" style="${left ? 'left:60px' : 'right:60px'}">${String(i + 1).padStart(2, '0')}</div>
    <div class="wop-t" style="${left ? 'left:72px' : 'right:72px'}"><div class="kick">${c.kicker}</div><h1>${c.title}</h1><div class="th">${c.thesis}</div></div>
    <div class="fo" style="z-index:3"><span>${G.short} · ${String(i + 1).padStart(2, '0')}</span><b class="folio"></b></div></section>`); };

  W.model = (chap, m, i) => add(`<section class="pg navy">${edgeSky(200 + i)}${rh(chap)}<div class="in">
    <div class="kick">${m.kick || `${String(i + 1).padStart(2, '0')} <span>/ Visual model</span>`}</div><h2>${m.h}</h2>
    <div class="mod ${i % 2 ? 'flip' : ''}"><div class="fig">${m.fig}<div class="cap"><b>Figure ${i + 1}.1</b>${m.cap}</div></div><div class="side">${m.side}</div></div></div>${fo()}</section>`);

  W.spread = (chap, c, i) => add(`<section class="pg navy">${edgeSky(300 + i)}
    <div class="rh" style="right:auto;width:416px"><span>${G.short}</span><span><i>${chap}</i></span></div>
    <div class="sp-l"><div class="kick">${String(i + 1).padStart(2, '0')} <span>/ In practice</span></div><h2 style="font-size:30px">${c.kase.h}</h2>
      <div class="dossier"><div class="bar"><span>Worked example</span><i>Picture someone who…</i></div><div class="body"><p style="margin-bottom:10px">${c.kase.who}</p>
      <div class="tl">${c.kase.tl.map(([t, p]) => `<div><div class="t">${t}</div><p>${p}</p></div>`).join('')}</div>${c.kase.end ? `<p class="small" style="margin-top:2px">${c.kase.end}</p>` : ''}</div></div></div>
    <div class="sp-r"><div class="kick">Worksheet ${String(i + 1).padStart(2, '0')} <span>/ ${c.ws.mins}</span></div><h2 style="font-size:30px">${c.ws.title}</h2><p style="max-width:500px">${c.ws.intro}</p>${c.ws.body}</div>
    <div class="fo" style="right:auto;width:416px"><span>Millionaire Habits OS</span><b class="folio"></b></div></section>`);

  W.plan = () => add(`<section class="pg">${B.sky({ w: WW, h: HH, seed: 107, n: 220, edge: .95 })}${rh(G.planTitle || 'The 30-day plan')}<div class="in">
    <div class="kick">++ <span>/ Putting it together</span></div><h2>${G.planH || 'The <em>30-day</em> plan'}</h2>
    <div style="display:grid;grid-template-columns:1fr 360px;gap:46px">
      <div><div style="display:grid;grid-template-columns:repeat(${G.plan.length},1fr);gap:12px">${G.plan.map(([w, t, tasks], i) => `<div style="border-top:2px solid ${i === 0 ? C.blue : C.dim};padding-top:10px"><div class="mono" style="font-size:8.5px">${w}</div><div style="font:600 14px/1.2 IT;color:#fff;margin:6px 0 8px">${t}</div>${tasks.map((k) => `<div style="font:400 11.6px/1.4 SS;color:#C3CCDB;padding:6px 0;border-bottom:1px solid ${C.dim}">${k}</div>`).join('')}</div>`).join('')}</div>
        <div class="box" style="margin-top:20px"><span class="tag">If you miss a day</span><p>Never miss two in a row. One missed day is life; two is the start of a new default. Restart with the smallest version of the action.</p></div></div>
      <div><div class="mono" style="margin-bottom:10px">Daily tracker · 30 days</div>${W.grid(30, [], 6, { h: 40 })}<p class="small" style="margin-top:10px">Shade a square for each day you did the day's action, however small.</p></div></div></div>${fo()}</section>`);

  W.summary = () => add(`<section class="pg">${B.sky({ w: WW, h: HH, seed: 118, n: 240, edge: .95 })}${rh('Summary')}<div class="in">
    <div class="kick">Summary <span>/ Keep this page</span></div><h2>${G.sumH}</h2>
    <div class="sgrid c3" style="margin-top:12px">${G.summary.map(([t, d], i) => `<div><div class="n">${String(i + 1).padStart(2, '0')}</div><h5>${t}</h5><p>${d}</p></div>`).join('')}</div>
    <div class="pull" style="margin-top:22px;max-width:820px">${G.quote}</div></div>${fo()}</section>`);

  W.close = () => add(`<section class="pg navy">${edgeSky(129)}${rh('Notes & sources')}<div class="in" style="display:grid;grid-template-columns:1fr 380px;gap:56px">
    <div><div class="kick">Notes <span>/ Sources</span></div><h2 style="font-size:28px">Notes &amp; <em>sources</em></h2>
      <ol class="b" style="margin-top:10px">${G.notes.map((n) => `<li style="font-size:12px;margin-bottom:5px">${n}</li>`).join('')}</ol>
      <p class="small" style="margin-top:8px">${G.disclaimer || 'This guide is general education, not professional advice. Examples that begin "picture someone who…" are illustrations, not real people.'}</p></div>
    <div style="text-align:center;padding-top:40px"><svg width="300" height="220" viewBox="0 0 300 220">${B.crown(150, 112, 62)}</svg>
      <div style="font:600 12px/1 IT;letter-spacing:.32em;color:#D9E3F2;margin-top:18px">MILLIONAIRE HABITS OS</div><div style="width:60px;height:1px;background:rgba(141,181,255,.4);margin:18px auto"></div>
      <div style="font:300 19px/1.4 IT;color:#fff">${G.end}</div></div></div>${fo()}</section>`);

  W.build = (g) => {
    G = g; pages = [];
    if (G.coverSlot === 'stand-in') W.coverStandIn(); else add('<section class="pg" data-cover="original" style="background:#0D1018"></section>');
    W.contents();
    W.readPage('Start here', G.intro, 7);
    G.chapters.forEach((c, i) => { const chap = `${String(i + 1).padStart(2, '0')} · ${c.tocTitle}`; W.opener(c, i); W.readPage(chap, c.read, 50 + i); W.model(chap, c.model, i); W.spread(chap, c, i); });
    W.plan(); W.summary(); W.close();
    document.body.innerHTML = pages.join('\n');
    document.querySelectorAll('.pg').forEach((pg, i) => { const f = pg.querySelector('.folio'); if (f) f.textContent = String(i + 1).padStart(2, '0'); });
  };
  window.W = W;
})();
