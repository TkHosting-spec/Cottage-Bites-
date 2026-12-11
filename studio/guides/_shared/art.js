/* in-house cover/section art in the house palette: no figures, glow + stars, 410x720 */
function _stars(seed, n, w, h) { var s = seed * 7919 + 17, r = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }, o = ''; for (var i = 0; i < n; i++) o += '<circle cx="' + (r() * w).toFixed(1) + '" cy="' + (r() * h * .7).toFixed(1) + '" r="' + (0.5 + Math.pow(r(), 3) * 1.6).toFixed(2) + '" fill="#D9E3F2" opacity="' + (0.25 + r() * 0.7).toFixed(2) + '"/>'; return o; }
function _star(x, y, k) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (k * 2.2) + '" fill="#397DFF" opacity=".18"/><polygon points="' + x + ',' + (y - k) + ' ' + (x + k * .14) + ',' + (y - k * .14) + ' ' + (x + k) + ',' + y + ' ' + (x + k * .14) + ',' + (y + k * .14) + ' ' + x + ',' + (y + k) + ' ' + (x - k * .14) + ',' + (y + k * .14) + ' ' + (x - k) + ',' + y + ' ' + (x - k * .14) + ',' + (y - k * .14) + '" fill="#8DB5FF"/><circle cx="' + x + '" cy="' + y + '" r="' + (k * .12) + '" fill="#fff"/>'; }
function _wrap(inner, id) { return '<svg viewBox="0 0 410 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="bg' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1230"/><stop offset=".6" stop-color="#0E1A45"/><stop offset="1" stop-color="#090B10"/></linearGradient><radialGradient id="gl' + id + '"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".9"/><stop offset=".35" stop-color="#397DFF" stop-opacity=".45"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient><linearGradient id="r1' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5FD0"/><stop offset="1" stop-color="#14224E"/></linearGradient><linearGradient id="r2' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2F6E"/><stop offset="1" stop-color="#0B1230"/></linearGradient></defs><rect width="410" height="720" fill="url(#bg' + id + ')"/>' + inner + '</svg>'; }
function scMountain(id, flag) {
  var o = _stars(id, 60, 410, 720) + '<circle cx="270" cy="250" r="190" fill="url(#gl' + id + ')"/><circle cx="270" cy="250" r="78" fill="#6AA0FF" opacity=".9"/><circle cx="270" cy="250" r="78" fill="none" stroke="#C9DBFF" stroke-width="1.5" opacity=".6"/>';
  o += '<path d="M-10 520 L70 400 L130 470 L215 330 L300 470 L360 410 L430 500 L430 720 L-10 720Z" fill="url(#r2' + id + ')"/>';
  o += '<path d="M-10 600 L60 520 L140 580 L230 400 L330 560 L430 520 L430 720 L-10 720Z" fill="url(#r1' + id + ')"/>';
  if (flag) o += '<path d="M230 400 L230 360" stroke="#E9EEF6" stroke-width="2"/><path d="M230 360 L258 370 L230 380Z" fill="#8DB5FF"/>' + _star(230, 352, 7);
  o += '<path d="M-10 660 Q120 610 250 650 T430 640 L430 720 L-10 720Z" fill="#090B10"/>';
  return _wrap(o, id);
}
function scDoor(id) {
  var o = _stars(id, 40, 410, 720) + '<rect x="95" y="150" width="220" height="440" rx="6" fill="#0B1230" stroke="#2A3448" stroke-width="4"/><rect x="110" y="165" width="190" height="425" fill="url(#gl' + id + ')" opacity=".95"/><rect x="110" y="165" width="190" height="425" fill="#8DB5FF" opacity=".28"/>';
  o += '<path d="M110 590 L40 720 L370 720 L300 590Z" fill="#8DB5FF" opacity=".22"/><path d="M110 590 L70 720 L340 720 L300 590Z" fill="#C9DBFF" opacity=".15"/>';
  for (var i = 0; i < 4; i++) o += '<rect x="' + (60 - i * 12) + '" y="' + (600 + i * 30) + '" width="' + (290 + i * 24) + '" height="14" fill="#14224E" opacity="' + (0.9 - i * .15) + '"/>';
  o += _star(205, 110, 14) + '<rect x="0" y="650" width="410" height="70" fill="#090B10" opacity=".7"/>';
  return _wrap(o, id);
}
function scCoins(id) {
  var o = _stars(id, 50, 410, 720) + '<circle cx="205" cy="360" r="210" fill="url(#gl' + id + ')" opacity=".7"/>';
  var cols = [[90, 3], [150, 5], [215, 8], [280, 5], [335, 3]];
  cols.forEach(function (c) { for (var i = 0; i < c[1]; i++) { var y = 610 - i * 22, x = c[0]; o += '<ellipse cx="' + x + '" cy="' + (y + 10) + '" rx="36" ry="11" fill="#14224E"/><ellipse cx="' + x + '" cy="' + y + '" rx="36" ry="11" fill="#2F5FD0"/><ellipse cx="' + x + '" cy="' + (y - 2) + '" rx="30" ry="8" fill="none" stroke="#8DB5FF" stroke-width="1.5" opacity=".8"/>'; } });
  o += _star(215, 400, 22) + '<path d="M60 650 Q205 620 350 650 L350 720 L60 720Z" fill="#090B10" opacity=".8"/>';
  return _wrap(o, id);
}
function scLoop(id) {
  var o = _stars(id, 55, 410, 720) + '<circle cx="205" cy="340" r="220" fill="url(#gl' + id + ')" opacity=".6"/>';
  o += '<circle cx="205" cy="340" r="120" fill="none" stroke="#2F5FD0" stroke-width="6" stroke-dasharray="560 200" stroke-linecap="round"/><circle cx="205" cy="340" r="120" fill="none" stroke="#8DB5FF" stroke-width="2" stroke-dasharray="300 460" stroke-dashoffset="-100" stroke-linecap="round"/><circle cx="205" cy="340" r="76" fill="none" stroke="#1B2F6E" stroke-width="4"/>';
  o += '<path d="M290 252 L370 150" stroke="#8DB5FF" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 10"/>' + _star(375, 140, 18) + '<circle cx="290" cy="252" r="9" fill="#8DB5FF"/><path d="M0 660 L410 640 L410 720 L0 720Z" fill="#090B10" opacity=".8"/>';
  return _wrap(o, id);
}
function scSteps(id) {
  var o = _stars(id, 55, 410, 720) + '<circle cx="300" cy="150" r="170" fill="url(#gl' + id + ')" opacity=".8"/>';
  for (var i = 0; i < 7; i++) o += '<path d="M' + (20 + i * 52) + ' ' + (640 - i * 62) + ' h60 v' + (62 * (i + 1)) + ' h-60z" fill="url(#r' + (i % 2 ? 1 : 2) + id + ')"/><path d="M' + (20 + i * 52) + ' ' + (640 - i * 62) + ' h60" stroke="#8DB5FF" stroke-width="2.5"/>';
  o += _star(352, 188, 20) + '<path d="M0 690 L410 690 L410 720 L0 720Z" fill="#090B10"/>';
  return _wrap(o, id);
}
