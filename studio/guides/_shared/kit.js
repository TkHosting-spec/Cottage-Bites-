var ICONS = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>', loop: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>', check: '<path d="M5 12l5 5L20 7"/>', book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>', cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>', star: '<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>'
};
function icon(n) { return '<div class="ic"><svg viewBox="0 0 24 24">' + ICONS[n] + '</svg></div>'; }
function sky(seed, gpos) {
  var s = seed * 9301 + 49297, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, out = '';
  for (var i = 0; i < 150; i++) out += '<circle cx="' + (r() * 1280).toFixed(1) + '" cy="' + (r() * 720).toFixed(1) + '" r="' + (0.4 + Math.pow(r(), 3) * 1.7).toFixed(2) + '" fill="#D9E3F2" opacity="' + (0.2 + r() * 0.7).toFixed(2) + '"/>';
  var gx = gpos ? gpos[0] : 1190, gy = gpos ? gpos[1] : 70;
  out += '<circle cx="' + gx + '" cy="' + gy + '" r="46" fill="#397DFF" opacity=".16"/><polygon points="' + gx + ',' + (gy - 22) + ' ' + (gx + 3) + ',' + (gy - 3) + ' ' + (gx + 22) + ',' + gy + ' ' + (gx + 3) + ',' + (gy + 3) + ' ' + gx + ',' + (gy + 22) + ' ' + (gx - 3) + ',' + (gy + 3) + ' ' + (gx - 22) + ',' + gy + ' ' + (gx - 3) + ',' + (gy - 3) + '" fill="#397DFF"/><circle cx="' + gx + '" cy="' + gy + '" r="3" fill="#fff"/>';
  return '<svg class="sky" viewBox="0 0 1280 720">' + out + '</svg>';
}
function slide(n, inner, cls) {
  return '<section class="s ' + (cls || '') + '">' + sky(n, n === 1 ? GUIDE.glint : null) + inner + '<div class="ft"><span><b>Millionaire Habits OS</b> &nbsp;·&nbsp; ' + GUIDE.name + '</span><span>' + (n < 10 ? '0' + n : n) + '</span></div></section>';
}
function hd(kick, title) { return '<div class="kick">' + kick + '</div><h1>' + title + '</h1>'; }
function ex(txt) { return '<div class="ex">' + icon('pen') + '<p>' + txt + '</p></div>'; }
/* ---- extra icons, builders and cover variants shared by every guide ---- */
Object.assign(ICONS, {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>', bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>', phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', door: '<path d="M6 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M4 21h16"/><circle cx="14" cy="12" r=".8"/>', key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', rocket: '<path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3c-1-5 1-9 5-11z"/><circle cx="12" cy="10" r="1.6"/><path d="M8 17l-3 3M16 17l3 3"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>', layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', repeat: '<path d="M4 9a6 6 0 0 1 6-5h8l-3-3M20 15a6 6 0 0 1-6 5H6l3 3"/>', flag: '<path d="M5 22V3M5 4h13l-3 4 3 4H5"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2 4.5 4.5 0 0 1 8 2c0 6-8 11-8 11z"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
  stairs: '<path d="M3 20h5v-5h5v-5h5V5h3"/>', scale: '<path d="M12 3v18M6 21h12M4 7h16"/><path d="M4 7l-2 6a3 3 0 0 0 6 0zM20 7l-2 6a3 3 0 0 0 6 0z"/>', hourglass: '<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>', coffee: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>', dollar: '<path d="M12 3v18M16 7.5C16 6 14.5 5 12 5S8 6 8 8s2 2.5 4 3 4 1 4 3-1.5 3-4 3-4-1-4-2.5"/>'
});
var S = [];
function add(inner, cls) { S.push(slide(S.length + 1, inner, cls)); }
function done() { document.body.innerHTML = S.join(''); }
function img(n, st) { return '<img src="../_shared/art/' + n + '"' + (st ? ' style="' + st + '"' : '') + '>'; }
function cards(items, cols, style) { if (cols === 'g2') return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;' + (style || '') + '">' + items.map(function (c) { return '<div class="card" style="padding:14px 16px">' + icon(c[0]) + '<h3 style="margin:8px 0 4px;font-size:18px">' + c[1] + '</h3><p style="font-size:14.5px">' + c[2] + '</p></div>'; }).join('') + '</div>'; return '<div class="' + (cols === 4 ? 'grid4' : cols === 2 ? 'row' : 'grid3') + '" style="' + (style || '') + '">' + items.map(function (c) { return '<div class="card' + (cols === 2 ? ' col' : '') + '">' + (c[0] ? icon(c[0]) : '') + (c[3] ? '<div class="lab" style="margin-top:' + (c[0] ? 12 : 0) + 'px">' + c[3] + '</div>' : '') + '<h3>' + c[1] + '</h3><p>' + c[2] + '</p></div>'; }).join('') + '</div>'; }
function steps(items, cols, style) { return '<div class="steps" style="grid-template-columns:repeat(' + (cols || items.length) + ',1fr);margin-top:20px;' + (style || '') + '">' + items.map(function (c, i) { return '<div class="step"><div class="n">' + (i + 1) + '</div><h3>' + c[0] + '</h3><p>' + c[1] + '</p></div>'; }).join('') + '</div>'; }
function table(head, rows, rcol) { return '<table><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === rcol ? ' class="r"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }
function note(t) { return '<p style="font-size:12.5px;margin-top:10px;color:#8A96AD">' + t + '</p>'; }
function callout(lab, t) { return '<div class="card" style="border-color:rgba(57,125,255,.5)"><div class="lab">' + lab + '</div><p style="margin-top:8px;font-size:16px">' + t + '</p></div>'; }
/* cover variants: art right (default), art left, full-bleed art with fade, centred */
function cover(opts) {
  var t = '<div class="kick">Guide ' + GUIDE.no + ' of 09 &nbsp;·&nbsp; ' + GUIDE.layer + '</div><h1>' + opts.title + '</h1><div class="sub">' + opts.sub + '</div><p style="font-size:15px;max-width:520px">' + opts.line + '</p>';
  var art = '<div class="art">' + (opts.svg || img(opts.art)) + '</div>';
  var v = opts.variant || 'right';
  if (v === 'left') return slide(1, art + '<div class="l">' + t + '</div>', 'cover coverL');
  if (v === 'full') return slide(1, '<div class="fullart">' + (opts.svg || img(opts.art)) + '</div><div class="l fl">' + t + '</div>', 'cover coverF');
  return slide(1, '<div class="l">' + t + '</div>' + art, 'cover');
}

/* original-layout cover: art panel (37.5%) on one side, title block centred on the other, as in the original guides */
function cover2(o) {
  var t = '<div class="cvt"><h1>' + o.title + '</h1>' + (o.sub ? '<div class="cvs">' + o.sub + '</div>' : '') + (o.para ? '<p class="cvp">' + o.para + '</p>' : '') + '<div class="cvm">' + o.part + '</div></div>';
  var art = '<div class="cva"><img src="../_shared/covers/' + o.art + '"></div>';
  GUIDE.glint = o.side === 'R' ? [70, 70] : null;
  return slide(1, o.side === 'R' ? t + art : art + t, 'cv ' + (o.side === 'R' ? 'cvR' : 'cvL'));
}
