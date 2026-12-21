/* Banner sky on every page: navy-black night, faint haze, dark corners, a field of tiny crisp silver pinpoint stars
   (thinner where text sits: pass data-calm="x0,y0,x1,y1" in px), and the folio. */
document.addEventListener('DOMContentLoaded', function () {
  var P = [].slice.call(document.querySelectorAll('.pg')), name = document.body.dataset.guide || '';
  P.forEach(function (pg, i) {
    var seed = i * 131 + 7, r = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var calm = (pg.dataset.calm || '').split(',').map(Number), st = '';
    for (var k = 0; k < 230; k++) {
      var x = r() * 1200, y = r() * 676, s = Math.pow(r(), 4), o = 0.22 + r() * 0.6;
      if (calm.length === 4 && x > calm[0] && x < calm[2] && y > calm[1] && y < calm[3] && r() < 0.85) continue;
      st += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (0.45 + s * 1.25).toFixed(2) + '" fill="#D9E3F2" opacity="' + o.toFixed(2) + '"/>';
    }
    var sky = document.createElement('div'); sky.className = 'sky';
    sky.innerHTML = '<svg width="1200" height="677" viewBox="0 0 1200 677"><defs>' +
      '<radialGradient id="h' + i + '" cx=".62" cy=".35" r=".8"><stop offset="0" stop-color="#121A2C"/><stop offset=".55" stop-color="#0B0E14"/><stop offset="1" stop-color="#07080C"/></radialGradient>' +
      '<radialGradient id="g' + i + '" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#397DFF" stop-opacity=".16"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="v' + i + '" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>' +
      '<rect width="1200" height="677" fill="url(#h' + i + ')"/><ellipse cx="' + (pg.dataset.glow || 900) + '" cy="260" rx="520" ry="300" fill="url(#g' + i + ')"/>' + st +
      '<rect width="1200" height="677" fill="url(#v' + i + ')"/></svg>';
    pg.insertBefore(sky, pg.firstChild);
    var f = document.createElement('div'); f.className = 'fo';
    f.innerHTML = 'MILLIONAIRE HABITS OS &nbsp;·&nbsp; ' + name.toUpperCase() + '<span>' + String(i + 2).padStart(2, '0') + '</span>';
    if (pg.dataset.fo === 'l') f.style.cssText = 'left:64px;right:auto';
    pg.appendChild(f);
  });
});
/* line icons: <i data-i="name"></i> inside .ic or .sq */
var ICONS = {
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  move: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M9 7c0-1.5 1-2 1-3M13 7c0-1.5 1-2 1-3"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  grey: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M12 3a9 9 0 0 1 0 18z" fill="#fff" stroke="none" opacity=".5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4V5z"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  spark: '<path d="M12 2c.6 5 2 7 7 8-5 1-6.4 3-7 8-.6-5-2-7-7-8 5-1 6.4-3 7-8z"/>'
};
document.addEventListener('DOMContentLoaded', function () {
  [].forEach.call(document.querySelectorAll('i[data-i]'), function (el) {
    el.outerHTML = '<svg viewBox="0 0 24 24">' + (ICONS[el.dataset.i] || '') + '</svg>';
  });
});
