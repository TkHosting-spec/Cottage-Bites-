/* Page templates for the Millionaire Habits OS book guides. Uses window.B from book.js. */
(function () {
  const B = window.B, C = B.C;
  const P = { pages: [], meta: {} };
  const head = (l, r) => `<div class="rh"><span>${l}</span><span><i>${r || ''}</i></span></div>`;
  const foot = (l) => `<div class="fo"><span>${l || 'Millionaire Habits OS'}</span><b class="folio"></b></div>`;

  P.setup = (m) => { P.meta = m; };
  P.add = (html) => P.pages.push(html);

  // generic page. o: {cls, sky:{...}|false, rh:[l,r]|false, foot:true|false, html, raw (absolutely positioned extras)}
  P.page = (o) => P.add(`<section class="pg ${o.cls || ''}">${o.sky ? B.sky(o.sky) : ''}${o.raw || ''}
    ${o.rh === false ? '' : head(o.rh ? o.rh[0] : P.meta.short, o.rh ? o.rh[1] : '')}
    <div class="in" ${o.style ? `style="${o.style}"` : ''}>${o.html || ''}</div>${o.foot === false ? '' : foot(o.footL)}</section>`);

  P.read = (chapter, html, o = {}) => P.page({ cls: o.cls || 'navy', rh: [P.meta.short, chapter], html, sky: o.sky === undefined ? { seed: P.pages.length * 7 + 3, n: 110, edge: 1, haze: false, fill: '#0B0E14', corners: .5 } : o.sky, raw: o.raw, style: o.style });

  P.cover = (o) => P.add(`<section class="pg cover">${B.sky({ seed: o.seed || 3, n: 900, edge: .72, clear: { x: 336, y: 430, rx: 260, ry: 300 } })}
    <div style="position:absolute;inset:0;z-index:1">${o.art}</div>
    <div style="position:absolute;z-index:2;left:56px;right:56px;top:46px;display:flex;justify-content:space-between;align-items:center">
      <svg width="260" height="34" viewBox="0 0 260 34">${B.crown(17, 17, 15, { orbits: false, glow: .5 })}<text x="42" y="21" font-family="IT" font-weight="600" font-size="10.5" letter-spacing="3.2" fill="#D9E3F2">MILLIONAIRE HABITS OS</text></svg>
      <span class="mono" style="color:${C.grey}">${o.vol || ''}</span></div>
    <div style="position:absolute;z-index:2;left:56px;right:56px;bottom:62px">
      <div class="mono" style="margin-bottom:16px">${o.kicker}</div>
      <div style="font:800 ${o.size || 76}px/.88 IT;letter-spacing:-.055em;color:#fff">${o.title}</div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:22px;padding-top:16px;border-top:1px solid rgba(141,181,255,.25)">
        <div style="font:300 16px/1.4 IT;color:#C9D1DE;max-width:380px">${o.sub}</div>
        <div class="mono" style="color:${C.grey};text-align:right;line-height:1.8">${o.meta || ''}</div></div></div></section>`);

  P.titlePage = (o) => P.page({ rh: false, foot: false, sky: { seed: 11, n: 260, edge: .9, corners: .85 }, html: `
    <div style="position:absolute;left:64px;right:64px;top:220px;text-align:center">
      <svg width="240" height="170" viewBox="0 0 240 170">${B.crown(120, 92, 52)}</svg>
      <div class="mono" style="margin:26px 0 14px;color:${C.grey}">Millionaire Habits OS · ${o.vol}</div>
      <div style="font:700 40px/1 IT;letter-spacing:-.04em;color:#fff">${o.title}</div>
      <div style="font:300 16px/1.5 IT;color:#C9D1DE;margin:16px auto 0;max-width:420px">${o.sub}</div></div>
    <div style="position:absolute;left:64px;right:64px;bottom:64px;font:400 9px/1.7 JM;color:${C.grey};letter-spacing:.04em">
      <div style="height:1px;background:${C.dim};margin-bottom:14px"></div>
      ${o.small}</div>` });

  P.toc = (items, intro) => P.page({ rh: [P.meta.short, 'Contents'], sky: { seed: 21, n: 160, edge: .95 }, html: `
    <div class="kick">Contents <span>/ ${items.length} parts</span></div>
    <h2 style="font-size:46px">What's <em>inside</em></h2>
    <p class="lede" style="max-width:470px">${intro}</p>
    <div class="toc">${items.map((it) => `<a><span class="n">${it[0]}</span><span class="t">${it[1]}<span class="d">${it[2]}</span></span><span class="p">${it[3] || ''}</span></a>`).join('')}</div>` });

  // chapter opener: number, kicker, title, thesis, stage art
  P.opener = (o) => P.add(`<section class="pg opener">${B.sky({ seed: o.seed || 31, n: 380, edge: .8, clear: { x: 336, y: 620, rx: 300, ry: 220 } })}
    <div class="op-num">${o.n}</div>
    <div class="op-title"><div class="kick">${o.kicker}</div><h1>${o.title}</h1><div class="th">${o.thesis}</div></div>
    <div class="op-art">${o.art}</div>
    <div class="fo" style="z-index:3"><span>${P.meta.short} · ${o.n}</span><b class="folio"></b></div></section>`);

  P.worksheet = (title, html) => P.page({ cls: 'paper', rh: [P.meta.short, 'Worksheet · ' + title], html });

  P.render = () => {
    document.body.innerHTML = P.pages.join('\n');
    document.querySelectorAll('.pg').forEach((pg, i) => { const fo = pg.querySelector('.folio'); if (fo) fo.textContent = String(i + 1).padStart(2, '0'); });
  };
  window.P = P;
})();
