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
    /* 3. folios */
    [].slice.call(document.querySelectorAll('section.s')).forEach(function (s, i) { var f = s.querySelector('.ft span:last-child'); if (f) f.textContent = (i + 1 < 10 ? '0' : '') + (i + 1); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
