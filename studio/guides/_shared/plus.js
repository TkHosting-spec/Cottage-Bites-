/* PLUS: runs after a guide has rendered. Removes the corner star, inserts the extra pages from window.EXTRA, renumbers the footers. */
(function () {
  function rnd(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function sky(seed) { var r = rnd(seed + 77), o = ''; for (var i = 0; i < 150; i++) o += '<circle cx="' + (r() * 1280).toFixed(1) + '" cy="' + (r() * 720).toFixed(1) + '" r="' + (0.4 + Math.pow(r(), 3) * 1.7).toFixed(2) + '" fill="#D9E3F2" opacity="' + (0.2 + r() * 0.7).toFixed(2) + '"/>'; return '<svg class="sky" viewBox="0 0 1280 720">' + o + '</svg>'; }
  var ARR = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  function hd(k, t) { return '<div class="kick">' + k + '</div><h1>' + t + '</h1>'; }
  function art(a) { return '<img src="' + (a.indexOf('/') < 0 ? '../_shared/art/' + a : a) + '">'; }
  var B = {
    divider: function (o) { return { cls: 'px-div', inner: '<div class="px-art">' + art(o.art) + '</div><div class="px-t"><div class="px-num">' + o.no + '</div><div class="kick">' + o.kick + '</div><h1>' + o.title + '</h1><div class="px-line">' + o.line + '</div>' + (o.list ? '<div class="px-list">' + o.list.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</div>' : '') + '</div>' }; },
    why: function (o) { return { inner: hd(o.kick || 'Why it works', o.title) + (o.sub ? '<p class="sub" style="max-width:1000px">' + o.sub + '</p>' : '') + '<div class="px-stats">' + o.stats.map(function (s) { return '<div class="px-stat"><div class="v"' + (s[0].replace(/<[^>]+>/g, '').length > 7 ? ' style="font-size:38px"' : '') + '>' + s[0] + '</div><div class="l">' + s[1] + '</div><div class="src">' + s[2] + '</div></div>'; }).join('') + '</div>' + (o.note ? '<p style="margin-top:18px;font-size:17px;max-width:1080px">' + o.note + '</p>' : '') }; },
    mistakes: function (o) { return { inner: hd(o.kick || 'Common mistakes', o.title) + '<div class="px-mis">' + o.rows.map(function (r) { return '<div class="r"><div class="a"><b>Instead of</b>' + r[0] + '</div><div class="ar">' + ARR + '</div><div class="b"><b>Do this</b>' + r[1] + '</div></div>'; }).join('') + '</div>' }; },
    example: function (o) { return { inner: hd(o.kick || 'Worked example', o.title) + '<div class="px-ex"><div class="px-who"><div class="lab">Picture someone who</div><p>' + o.who + '</p><div class="lesson">' + o.lesson + '</div></div><div class="px-beats">' + o.beats.map(function (b) { return '<div class="px-beat"><h3>' + b[0] + '</h3><p>' + b[1] + '</p></div>'; }).join('') + '</div></div>' }; },
    faq: function (o) { return { inner: hd(o.kick || 'Questions people ask', o.title) + '<div class="px-faq">' + o.qs.map(function (q) { return '<div class="px-q"><h3><span>?</span>' + q[0] + '</h3><p>' + q[1] + '</p></div>'; }).join('') + '</div>' }; },
    ref: function (o) { return { inner: hd(o.kick || 'On one page', o.title) + '<div class="px-ref">' + o.items.map(function (c, i) { return '<div class="card"><div class="k">' + (i < 9 ? '0' : '') + (i + 1) + '</div><h3>' + c[0] + '</h3><p>' + c[1] + '</p></div>'; }).join('') + '</div>' }; },
    quote: function (o) { return { cls: 'px-quote', inner: (o.art ? '<div class="px-bg">' + art(o.art) + '</div>' : '') + '<div class="px-in"><div class="mk">“</div><h1>' + o.text + '</h1><div class="at">' + (o.by || 'Millionaire Habits OS') + '</div><div class="rule"></div></div>' }; }
  };
  function build(e, n) {
    var d = B[e.type](e), s = document.createElement('section');
    s.className = 's px ' + (d.cls || ''); s.innerHTML = sky(n) + d.inner + '<div class="ft"><span><b>Millionaire Habits OS</b> &nbsp;·&nbsp; ' + (window.GUIDE ? GUIDE.name : document.title.split(':')[0]) + '</span><span>00</span></div>';
    return s;
  }

  /* ---- per-guide identity decorations ---- */
  function dz(html, st) { return '<div class="dz" style="' + (st || 'inset:0') + '">' + html + '</div>'; }
  function svgF(inner) { return '<svg viewBox="0 0 1280 720" preserveAspectRatio="none">' + inner + '</svg>'; }
  var DECO = {
    mm: function (s, i, n, img) {
      var o = ''; for (var k = 0; k < 60; k++) o += '<ellipse cx="0" cy="0" rx="300" ry="96" transform="rotate(' + (k * 3) + ')" fill="none" stroke="#C9D8F2" stroke-opacity=".05"/>';
      for (var k2 = 0; k2 < 36; k2++) o += '<ellipse cx="0" cy="0" rx="150" ry="60" transform="rotate(' + (k2 * 5) + ')" fill="none" stroke="#8DB5FF" stroke-opacity=".05"/>';
      return (img ? '' : dz('<svg viewBox="0 0 1280 720"><g transform="translate(1170,640)">' + o + '</g></svg>')) + dz('', 'inset:22px;border:1px solid rgba(201,209,222,.22);box-shadow:inset 0 0 0 5px rgba(5,7,11,.0),inset 0 0 0 6px rgba(201,209,222,.08)');
    },
    dh: function (s, i, n, img) {
      var f = Math.max(1, Math.round(30 * (i + 1) / n)), o = '';
      for (var k = 0; k < 30; k++) o += '<circle cx="' + (k * 22 + 6) + '" cy="6" r="5" fill="' + (k < f ? '#397DFF' : 'none') + '" stroke="' + (k < f ? '#8DB5FF' : 'rgba(141,181,255,.35)') + '" stroke-width="1.2"/>';
      return dz('<svg viewBox="0 0 660 12" style="width:660px;height:12px">' + o + '</svg><div style="position:absolute;left:676px;top:-2px;font:500 11px JM,monospace;letter-spacing:.12em;color:#8DB5FF;white-space:nowrap">DAY ' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</div>', 'left:80px;top:24px;width:760px;height:14px');
    },
    ca: function (s, i, n, img) { if (img) return ''; return dz(svgF('<defs><linearGradient id="spg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".22"/><stop offset="1" stop-color="#8DB5FF" stop-opacity="0"/></linearGradient><radialGradient id="spf"><stop offset="0" stop-color="#397DFF" stop-opacity=".35"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient></defs><polygon points="575,0 705,0 1090,720 190,720" fill="url(#spg)"/><ellipse cx="640" cy="712" rx="520" ry="60" fill="url(#spf)"/><circle cx="640" cy="-6" r="40" fill="#C9DBFF" opacity=".55"/>')); },
    ss: function (s, i, n, img) { if (img) return ''; var a = (i * 47) % 360; return dz(svgF('<g transform="translate(1160,360) rotate(' + a + ')"><circle r="330" fill="none" stroke="#8DB5FF" stroke-opacity=".10" stroke-width="2" stroke-dasharray="1900 173"/><circle r="250" fill="none" stroke="#8DB5FF" stroke-opacity=".08" stroke-width="1.5" stroke-dasharray="1400 171"/><circle r="170" fill="none" stroke="#397DFF" stroke-opacity=".12" stroke-width="1" stroke-dasharray="960 108"/><circle cx="330" cy="0" r="5" fill="#8DB5FF" opacity=".8"/><circle cx="330" cy="0" r="18" fill="#397DFF" opacity=".18"/></g>')); },
    ms: function (s, i, n, img) { if (img) return ''; return dz(svgF('<defs><radialGradient id="sun"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C9DBFF"/><stop offset="1" stop-color="#8DB5FF" stop-opacity="0"/></radialGradient></defs><circle cx="1090" cy="700" r="170" fill="url(#sun)" opacity=".85"/><line x1="0" y1="690" x2="1280" y2="690" stroke="#2F6BEB" stroke-opacity=".18"/>')); },
    fo: function (s, i, n, img) { var k = (s.querySelector('.kick') || {}).textContent || 'page'; k = k.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
      return dz('<div style="height:32px;border-bottom:1px solid rgba(141,181,255,.2);background:rgba(141,181,255,.05);display:flex;align-items:center;gap:8px;padding:0 14px;border-radius:12px 12px 0 0"><i style="width:10px;height:10px;border-radius:50%;background:#397DFF"></i><i style="width:10px;height:10px;border-radius:50%;background:#4A5670"></i><i style="width:10px;height:10px;border-radius:50%;background:#2A3448"></i><span style="margin-left:14px;font:500 12px JM,monospace;color:#8DB5FF;letter-spacing:.02em">~/focus-os/' + k + '.md</span><span style="margin-left:auto;font:400 11px JM,monospace;color:#4A5670">' + (i + 1) + '/' + n + '</span></div>', 'left:36px;right:36px;top:26px;bottom:40px;border:1px solid rgba(141,181,255,.22);border-radius:12px;background:rgba(7,9,14,.35)'); },
    zd: function (s, i, n, img) { var c = function (x, y, sx, sy) { return '<path d="M' + x + ' ' + (y + sy * 26) + ' V' + y + ' H' + (x + sx * 26) + '" fill="none" stroke="#C9D8F2" stroke-opacity=".7"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="none" stroke="#C9D8F2" stroke-opacity=".7"/>'; };
      return dz(svgF(c(30, 30, 1, 1) + c(1250, 30, -1, 1) + c(30, 690, 1, -1) + c(1250, 690, -1, -1))) + dz('SHEET ' + (i + 1 < 10 ? '0' : '') + (i + 1) + ' / ' + n + ' &nbsp;·&nbsp; REV A &nbsp;·&nbsp; SCALE 1:1', 'top:24px;right:70px;font:500 10.5px JM,monospace;letter-spacing:.18em;color:rgba(201,216,242,.7);padding:5px 10px;border:1px solid rgba(201,216,242,.4)'); },
    is: function (s, i, n, img) { var pct = Math.round(100 * (i + 1) / n), o = '';
      if (!img) { for (var j = 0; j < 16; j++) { var r0 = 60 + j * 42, d = ''; for (var t = 0; t <= 64; t++) { var a = t / 64 * Math.PI * 2, r = r0 * (1 + .12 * Math.sin(3 * a + j * .4) + .06 * Math.cos(5 * a - j * .3)); d += (t ? 'L' : 'M') + (980 + Math.cos(a) * r * 1.25).toFixed(1) + ' ' + (560 + Math.sin(a) * r * .8).toFixed(1); } o += '<path d="' + d + 'Z" fill="none" stroke="#8DB5FF" stroke-opacity="' + (.13 - j * .006).toFixed(3) + '"/>'; } }
      return (o ? dz(svgF(o)) : '') + dz('<div style="position:absolute;left:0;right:150px;top:7px;height:3px;background:rgba(141,181,255,.15);border-radius:2px"><div style="width:' + pct + '%;height:100%;background:linear-gradient(90deg,#397DFF,#8DB5FF);border-radius:2px;box-shadow:0 0 10px rgba(57,125,255,.8)"></div></div><div style="position:absolute;right:0;top:0;font:600 11px IT;letter-spacing:.24em;color:#8DB5FF">ALTITUDE ' + pct + '%</div>', 'left:80px;right:80px;top:26px;height:20px'); },
    fd: function (s, i, n, img) { return dz('<span>ORDER #000' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><span>MAKE YOUR FIRST ONLINE DOLLAR</span><span>STEP ' + (i + 1) + ' OF ' + n + '</span><span style="margin-left:auto;background:#fff;color:#2A62D9;padding:2px 10px;border-radius:999px">' + (i + 1 === n ? '✓ PAID' : 'IN PROGRESS') + '</span>', 'left:0;right:0;top:0;height:34px;background:linear-gradient(90deg,#397DFF,#2A62D9);display:flex;align-items:center;gap:28px;padding:0 80px;font:500 11px JM,monospace;letter-spacing:.14em;color:#fff'); }
  };
  function lum(c) { var m = c.match(/rgba?\(([^)]+)\)/); if (!m) return -1; var v = m[1].split(',').map(parseFloat); return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255; }
  function theme() {
    var T = window.THEME; if (!T) return; document.body.classList.add('t-' + T);
    var secs = [].slice.call(document.querySelectorAll('section.s')), n = secs.length;
    secs.forEach(function (s, i) { if (i === 0) return; s.classList.add('pg', 'nosky'); var img = s.classList.contains('px-div') || s.classList.contains('px-quote');
      var h = DECO[T] ? DECO[T](s, i, n, img) : ''; if (h) { var w = document.createElement('div'); w.innerHTML = h; var ref = s.querySelector('svg.sky'); [].slice.call(w.children).forEach(function (c) { s.insertBefore(c, ref ? ref.nextSibling : s.firstChild); }); }
      if (T === 'ms') [].slice.call(s.querySelectorAll('[style]')).forEach(function (e) { if (e.closest('.dz')) return; var cs = e.style; if (cs.color && lum(getComputedStyle(e).color) > .62) cs.color = '#0B0E14'; if (cs.background || cs.backgroundColor) { var b = getComputedStyle(e).backgroundColor; if (lum(b) >= 0 && lum(b) < .2 && !/rgba\([^)]*,\s*0\)/.test(b)) cs.backgroundColor = '#FFFFFF'; } });
    });
  }
  function run() {
    var secs = [].slice.call(document.querySelectorAll('section.s'));
    /* 1. the corner star: the blue four-point glint drawn into each sky */
    secs.forEach(function (s) { var sv = s.querySelector('svg.sky'); if (!sv) return; [].slice.call(sv.querySelectorAll('polygon')).forEach(function (p) { var prev = p.previousElementSibling, next = p.nextElementSibling; if (prev && prev.tagName === 'circle' && prev.getAttribute('fill') === '#397DFF') prev.remove(); if (next && next.tagName === 'circle' && next.getAttribute('fill') === '#fff') next.remove(); p.remove(); }); });
    /* 2. extra pages */
    (window.EXTRA || []).forEach(function (e, k) {
      var all = [].slice.call(document.querySelectorAll('section.s')), ref = null;
      if (e.before) ref = all.filter(function (s) { var h = s.querySelector('h1'); return h && h.textContent.indexOf(e.before) >= 0; })[0];
      if (e.after) { var a = all.filter(function (s) { var h = s.querySelector('h1'); return h && h.textContent.indexOf(e.after) >= 0; })[0]; ref = a ? a.nextElementSibling : null; if (!a) throw new Error('EXTRA anchor not found: ' + e.after); }
      if (e.before && !ref) throw new Error('EXTRA anchor not found: ' + e.before);
      var el = build(e, 300 + k);
      if (ref) ref.parentNode.insertBefore(el, ref); else document.body.appendChild(el);
    });
    theme();
    /* 3. folios */
    [].slice.call(document.querySelectorAll('section.s')).forEach(function (s, i) { var f = s.querySelector('.ft span:last-child'); if (f) f.textContent = (i + 1 < 10 ? '0' : '') + (i + 1); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
