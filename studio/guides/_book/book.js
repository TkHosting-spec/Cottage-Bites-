/* Millionaire Habits OS — book kit drawing library.
   Everything visual is drawn here in code: the banner sky (tiny silver pinpoint stars, dark corners,
   faint haze), the crown with halo and orbit rings, lit objects on a glossy stage floor (the house
   video look), and data figures. No stock or generated imagery. */
(function () {
  const B = {};
  const C = { bg: '#090B10', navy: '#0B0E14', deep: '#171D29', blue: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2', mute: '#8693AA' };
  B.C = C;
  let uid = 0; const id = (p) => `${p}${++uid}`;
  B.rng = (seed) => { let s = (seed * 9301 + 49297) % 2147483647 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const f = (n) => Math.round(n * 100) / 100;

  /* ---------------- the banner sky ---------------- */
  // opts: {seed, w, h, n, edge (0..1 how strongly stars keep to edges), haze, corners, clear: {x,y,rx,ry} keep-out ellipse}
  B.sky = (o = {}) => {
    const w = o.w || 672, h = o.h || 960, r = B.rng(o.seed || 1), n = o.n || 420, edge = o.edge ?? .6;
    const g = id('sky'), v = id('vig'), hz = id('hz');
    let s = `<svg class="bgfx" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="${v}" cx="50%" cy="46%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="${o.corners ?? .78}"/></radialGradient>
      <radialGradient id="${hz}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#5B7BB8" stop-opacity=".16"/><stop offset="1" stop-color="#5B7BB8" stop-opacity="0"/></radialGradient>
      <filter id="${g}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter></defs>
      <rect width="${w}" height="${h}" fill="${o.fill || C.bg}"/>`;
    if (o.haze !== false) {
      for (let i = 0; i < 5; i++) { const cx = r() * w, cy = r() * h; s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(160 + r() * 220)}" ry="${f(60 + r() * 90)}" fill="url(#${hz})" opacity="${f(.5 + r() * .5)}" transform="rotate(${f(-20 + r() * 40)} ${f(cx)} ${f(cy)})"/>`; }
    }
    let placed = 0, tries = 0;
    while (placed < n && tries < n * 30) {
      tries++;
      const x = r() * w, y = r() * h;
      const dx = Math.abs(x / w - .5) * 2, dy = Math.abs(y / h - .5) * 2, d = Math.max(dx, dy);
      if (r() > (1 - edge) + edge * Math.pow(d, 1.6)) continue;
      if (o.clear) { const q = ((x - o.clear.x) / o.clear.rx) ** 2 + ((y - o.clear.y) / o.clear.ry) ** 2; if (q < 1 && r() > .08) continue; }
      const big = r(), rad = big > .985 ? 1.25 : big > .9 ? .85 : .32 + r() * .38, op = big > .9 ? .95 : .35 + r() * .55;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}" fill="${C.star}" opacity="${f(op)}"/>`;
      placed++;
    }
    s += `<rect width="${w}" height="${h}" fill="url(#${v})"/></svg>`;
    return s;
  };

  /* ---------------- crown with halo + orbit rings ---------------- */
  B.crown = (cx, cy, size, o = {}) => {
    const gl = id('cg');
    const rr = size * .72;
    return `<defs><radialGradient id="${gl}"><stop offset="0" stop-color="${C.blue}" stop-opacity="${o.glow ?? .42}"/><stop offset=".55" stop-color="${C.blue}" stop-opacity=".1"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="${cx}" cy="${cy}" r="${size * 1.25}" fill="url(#${gl})"/>
      ${o.orbits === false ? '' : `<ellipse cx="${cx}" cy="${cy + size * .06}" rx="${size * 1.55}" ry="${size * .36}" fill="none" stroke="${C.glow}" stroke-opacity=".16" stroke-width=".8"/>
      <ellipse cx="${cx}" cy="${cy + size * .06}" rx="${size * 2.2}" ry="${size * .52}" fill="none" stroke="${C.glow}" stroke-opacity=".08" stroke-width=".7"/>`}
      <image href="${o.src || '../_book/crown.png'}" x="${cx - rr}" y="${cy - rr * 1.05}" width="${rr * 2}" height="${rr * 2.1}" preserveAspectRatio="xMidYMid meet"/>`;
  };

  /* ---------------- stage: spotlight, glossy floor, reflection ---------------- */
  // draw(ctx) returns object markup; it is drawn once, then mirrored under the floor line as a reflection.
  B.stage = (o) => {
    const w = o.w || 672, h = o.h || 430, fy = o.floor ?? h * .78;
    const sp = id('sp'), fl = id('fl'), pool = id('pool'), rf = id('rf'), mk = id('mk'), bl = id('bl'), hl = id('hl');
    const lx = o.lightX ?? w * .18;
    const objs = o.draw(fy);
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet"><defs>
      <linearGradient id="${sp}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.glow}" stop-opacity="0"/><stop offset="${o.spotIn ?? .12}" stop-color="${C.glow}" stop-opacity="${o.spot ?? .16}"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></linearGradient><filter id="${sp}f" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="7"/></filter>
      <linearGradient id="${fl}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2235" stop-opacity=".9"/><stop offset=".35" stop-color="#0E1320" stop-opacity=".9"/><stop offset="1" stop-color="${C.bg}" stop-opacity="0"/></linearGradient>
      <radialGradient id="${pool}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.blue}" stop-opacity=".34"/><stop offset=".5" stop-color="${C.blue}" stop-opacity=".10"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${hl}" x1="0" x2="1"><stop offset="0" stop-color="${C.glow}" stop-opacity="0"/><stop offset=".5" stop-color="${C.glow}" stop-opacity=".75"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></linearGradient>
      <linearGradient id="${rf}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="${mk}" maskUnits="userSpaceOnUse" x="0" y="${fy}" width="${w}" height="${h - fy}"><rect x="0" y="${fy}" width="${w}" height="${(h - fy)}" fill="url(#${rf})"/></mask>
      <filter id="${bl}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
      ${B.objDefs()}
    </defs>
    ${o.spot === 0 ? '' : `<polygon points="${lx - 40},0 ${lx + 40},0 ${o.spotTo ?? w * .62},${fy} ${(o.spotTo ?? w * .62) - (o.spotW ?? 300)},${fy}" fill="url(#${sp})" filter="url(#${sp}f)"/>`}
    <rect x="0" y="${fy}" width="${w}" height="${h - fy}" fill="url(#${fl})"/>
    ${o.grid === false ? '' : B.floorGrid(w, h, fy)}
    <ellipse cx="${o.poolX ?? w / 2}" cy="${fy + 6}" rx="${o.poolR ?? 240}" ry="${(o.poolR ?? 240) * .16}" fill="url(#${pool})"/>
    <g mask="url(#${mk})"><g transform="translate(0 ${2 * fy}) scale(1 -1)" filter="url(#${bl})" opacity=".55">${objs}</g></g>
    <rect x="0" y="${fy - .5}" width="${w}" height="1" fill="url(#${hl})"/>
    ${objs}
    ${o.over || ''}
    </svg>`;
  };
  B.floorGrid = (w, h, fy) => {
    let s = `<g stroke="${C.glow}" stroke-width=".6" fill="none">`;
    const vx = w / 2, vy = fy - 140;
    for (let i = -10; i <= 10; i++) { const x = vx + i * 90; const t = (h - fy) / (h - vy); const x1 = vx + (x - vx) * ((fy - vy) / (h - vy)); s += `<line x1="${f(x1)}" y1="${fy}" x2="${f(x)}" y2="${h}" stroke-opacity="${f(.07 - Math.abs(i) * .005)}"/>`; }
    for (let k = 1; k < 6; k++) { const y = fy + (h - fy) * Math.pow(k / 6, 1.7); s += `<line x1="0" y1="${f(y)}" x2="${w}" y2="${f(y)}" stroke-opacity="${f(.06 * (1 - k / 7))}"/>`; }
    return s + '</g>';
  };

  /* shared gradients for objects (ids fixed per document; defined once per svg is fine) */
  B.objDefs = () => `
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4A5670"/><stop offset=".22" stop-color="#E9EEF6"/><stop offset=".5" stop-color="#8E9AB2"/><stop offset=".8" stop-color="#C9D1DE"/><stop offset="1" stop-color="#3A4459"/></linearGradient>
    <linearGradient id="metalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F6FC"/><stop offset=".55" stop-color="#9BA7BE"/><stop offset="1" stop-color="#4A5670"/></linearGradient>
    <radialGradient id="face" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#C9D1DE"/><stop offset="1" stop-color="#5D6A84"/></radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".22"/><stop offset=".25" stop-color="#E9EEF6" stop-opacity=".10"/><stop offset=".7" stop-color="#8DB5FF" stop-opacity=".05"/><stop offset="1" stop-color="#8DB5FF" stop-opacity=".2"/></linearGradient>
    <linearGradient id="liquid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8DB5FF"/><stop offset=".25" stop-color="#397DFF"/><stop offset="1" stop-color="#1A3F8F"/></linearGradient>
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#222B3D"/><stop offset="1" stop-color="#0E1320"/></linearGradient>
    <linearGradient id="paperG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2F6FC"/><stop offset="1" stop-color="#B9C3D4"/></linearGradient>
    <radialGradient id="bulb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#BFD5FF" stop-opacity=".95"/><stop offset=".35" stop-color="#397DFF" stop-opacity=".55"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4"/></filter>`;

  const star4 = (cx, cy, r, fill = C.blue, op = 1) => `<path d="M${cx} ${cy - r} L${cx + r * .22} ${cy - r * .22} L${cx + r} ${cy} L${cx + r * .22} ${cy + r * .22} L${cx} ${cy + r} L${cx - r * .22} ${cy + r * .22} L${cx - r} ${cy} L${cx - r * .22} ${cy - r * .22}Z" fill="${fill}" opacity="${op}"/>`;
  B.star4 = star4;
  const shadow = (cx, fy, rx) => `<ellipse cx="${cx}" cy="${fy + 1}" rx="${rx}" ry="${rx * .14}" fill="#000" opacity=".55" filter="url(#soft)"/>`;

  /* ---------- objects ---------- */
  // a single coin lying flat (stack element). r = radius, t = thickness. y = top face centre.
  B.coinFlat = (cx, y, r, t = 7) => {
    const ry = r * .3;
    return `<path d="M${cx - r} ${y} L${cx - r} ${y + t} A${r} ${ry} 0 0 0 ${cx + r} ${y + t} L${cx + r} ${y}Z" fill="url(#metal)"/>
      <path d="M${cx - r} ${y + t * .5} A${r} ${ry} 0 0 0 ${cx + r} ${y + t * .5}" fill="none" stroke="#0B0E14" stroke-opacity=".35" stroke-width=".6"/>
      <ellipse cx="${cx}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#face)"/>
      <ellipse cx="${cx}" cy="${y}" rx="${r * .78}" ry="${ry * .78}" fill="none" stroke="#4A5670" stroke-opacity=".55" stroke-width=".8"/>
      <g transform="translate(${cx} ${y}) scale(1 .3)">${star4(0, 0, r * .42, '#397DFF', .9)}</g>`;
  };
  B.coinStack = (cx, fy, n, r = 26, t = 7) => {
    let s = shadow(cx, fy, r * 1.25);
    for (let i = 0; i < n; i++) s += B.coinFlat(cx + (i % 3 === 1 ? .8 : i % 3 === 2 ? -.6 : 0), fy - t - i * t, r, t);
    return s;
  };
  // coin standing on its edge, facing viewer
  B.coinEdge = (cx, fy, r) => `${shadow(cx, fy, r * .9)}
    <ellipse cx="${cx + 4}" cy="${fy - r}" rx="${r}" ry="${r}" fill="url(#metal)"/>
    <circle cx="${cx}" cy="${fy - r}" r="${r}" fill="url(#face)"/>
    <circle cx="${cx}" cy="${fy - r}" r="${r * .8}" fill="none" stroke="#4A5670" stroke-opacity=".6" stroke-width="1"/>
    ${star4(cx, fy - r, r * .44, C.blue)}
    <circle cx="${cx}" cy="${fy - r}" r="${r * .44}" fill="url(#bulb)" opacity=".5"/>`;

  B.hourglass = (cx, fy, hgt = 210) => {
    const w = hgt * .42, top = fy - hgt, mid = fy - hgt / 2, pl = 12;
    const g = (y0, y1, dir) => `M${cx - w / 2 + 6} ${y0} C${cx - w / 2 + 6} ${y0 + dir * hgt * .22} ${cx - 6} ${mid - dir * 22} ${cx - 3} ${mid} `;
    const bulbPath = `M${cx - w / 2 + 6} ${top + pl} C${cx - w / 2 + 2} ${top + hgt * .3} ${cx - 5} ${mid - 26} ${cx - 3} ${mid} C${cx - 5} ${mid + 26} ${cx - w / 2 + 2} ${fy - hgt * .3} ${cx - w / 2 + 6} ${fy - pl} L${cx + w / 2 - 6} ${fy - pl} C${cx + w / 2 - 2} ${fy - hgt * .3} ${cx + 5} ${mid + 26} ${cx + 3} ${mid} C${cx + 5} ${mid - 26} ${cx + w / 2 - 2} ${top + hgt * .3} ${cx + w / 2 - 6} ${top + pl}Z`;
    const sandTop = `M${cx - w * .3} ${top + hgt * .27} C${cx - w * .2} ${top + hgt * .38} ${cx - 4} ${mid - 14} ${cx - 2} ${mid} L${cx + 2} ${mid} C${cx + 4} ${mid - 14} ${cx + w * .2} ${top + hgt * .38} ${cx + w * .3} ${top + hgt * .27}Z`;
    const sandBot = `M${cx - w / 2 + 9} ${fy - pl - 1} C${cx - w * .3} ${fy - pl - hgt * .12} ${cx - 10} ${fy - pl - hgt * .2} ${cx} ${fy - pl - hgt * .21} C${cx + 10} ${fy - pl - hgt * .2} ${cx + w * .3} ${fy - pl - hgt * .12} ${cx + w / 2 - 9} ${fy - pl - 1}Z`;
    return `${shadow(cx, fy, w * .75)}
      <path d="${sandTop}" fill="url(#liquid)" opacity=".9"/>
      <line x1="${cx}" y1="${mid}" x2="${cx}" y2="${fy - pl - hgt * .2}" stroke="${C.glow}" stroke-width="1.4" opacity=".9"/>
      <path d="${sandBot}" fill="url(#liquid)"/>
      <path d="${bulbPath}" fill="url(#glass)" stroke="${C.glow}" stroke-opacity=".7" stroke-width="1.3"/>
      <path d="M${cx - w / 2 + 12} ${top + pl + 8} C${cx - w / 2 + 9} ${top + hgt * .28} ${cx - 10} ${mid - 30} ${cx - 7} ${mid - 8}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
      <rect x="${cx - w / 2 - 8}" y="${top}" width="${w + 16}" height="${pl}" rx="3" fill="url(#metalV)"/>
      <rect x="${cx - w / 2 - 8}" y="${fy - pl}" width="${w + 16}" height="${pl}" rx="3" fill="url(#metalV)"/>
      <rect x="${cx - w / 2 - 4}" y="${top + pl}" width="4" height="${hgt - 2 * pl}" fill="url(#metal)"/>
      <rect x="${cx + w / 2}" y="${top + pl}" width="4" height="${hgt - 2 * pl}" fill="url(#metal)"/>
      <circle cx="${cx}" cy="${mid}" r="26" fill="url(#bulb)" opacity=".55"/>`;
  };

  // balance scale; tilt in degrees (positive = right side down)
  B.scale = (cx, fy, hgt = 220, tilt = 0, left = '', right = '') => {
    const top = fy - hgt, arm = hgt * .62, a = tilt * Math.PI / 180;
    const lx = cx - Math.cos(a) * arm, ly = top + 18 - Math.sin(a) * arm, rx = cx + Math.cos(a) * arm, ry = top + 18 + Math.sin(a) * arm;
    const pan = (x, y, content) => `<line x1="${x}" y1="${y}" x2="${x - 42}" y2="${y + 70}" stroke="${C.line}" stroke-opacity=".6" stroke-width="1"/><line x1="${x}" y1="${y}" x2="${x + 42}" y2="${y + 70}" stroke="${C.line}" stroke-opacity=".6" stroke-width="1"/>
      ${content ? content(x, y + 70) : ''}
      <path d="M${x - 50} ${y + 70} Q${x} ${y + 92} ${x + 50} ${y + 70}Z" fill="url(#metal)"/><ellipse cx="${x}" cy="${y + 70}" rx="50" ry="7" fill="url(#face)" opacity=".9"/>`;
    return `${shadow(cx, fy, 70)}
      <path d="M${cx - 56} ${fy} L${cx + 56} ${fy} L${cx + 40} ${fy - 14} L${cx - 40} ${fy - 14}Z" fill="url(#metalV)"/>
      <rect x="${cx - 5}" y="${top + 10}" width="10" height="${hgt - 24}" fill="url(#metal)"/>
      <line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="url(#metal)" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${top + 18}" r="10" fill="url(#face)"/>${star4(cx, top + 18, 6, C.blue)}
      ${pan(lx, ly, left)}${pan(rx, ry, right)}`;
  };

  B.phone = (cx, fy, hgt = 200, screen = '') => {
    const w = hgt * .5, x = cx - w / 2, y = fy - hgt;
    return `${shadow(cx, fy, w * .7)}
      <rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${hgt + 4}" rx="${w * .16}" fill="url(#metal)"/>
      <rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="${w * .15}" fill="#05070B"/>
      <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${hgt - 12}" rx="${w * .11}" fill="url(#panel)"/>
      <g>${screen ? screen(x + 6, y + 6, w - 12, hgt - 12) : ''}</g>
      <path d="M${x + 8} ${y + 8} L${x + w * .55} ${y + 8} L${x + 8} ${y + hgt * .45}Z" fill="#fff" opacity=".05"/>`;
  };

  // glass jar with liquid level 0..1 and mono label
  B.jar = (cx, fy, w = 90, hgt = 140, level = .5, label = '') => {
    const x = cx - w / 2, y = fy - hgt, lv = fy - 6 - (hgt - 26) * level;
    return `${shadow(cx, fy, w * .7)}
      <path d="M${x + 6} ${lv} L${x + w - 6} ${lv} L${x + w - 6} ${fy - 8} Q${x + w - 6} ${fy - 2} ${x + w - 14} ${fy - 2} L${x + 14} ${fy - 2} Q${x + 6} ${fy - 2} ${x + 6} ${fy - 8}Z" fill="url(#liquid)" opacity=".92"/>
      <ellipse cx="${cx}" cy="${lv}" rx="${w / 2 - 6}" ry="4" fill="${C.glow}" opacity=".85"/>
      <path d="M${x} ${y + 18} L${x} ${fy - 10} Q${x} ${fy} ${x + 12} ${fy} L${x + w - 12} ${fy} Q${x + w} ${fy} ${x + w} ${fy - 10} L${x + w} ${y + 18}" fill="url(#glass)" stroke="${C.glow}" stroke-opacity=".6" stroke-width="1.2"/>
      <rect x="${x - 3}" y="${y}" width="${w + 6}" height="18" rx="3" fill="url(#metalV)"/>
      <line x1="${x + 10}" y1="${y + 30}" x2="${x + 10}" y2="${fy - 18}" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>
      ${label ? `<text x="${cx}" y="${fy + 26}" text-anchor="middle" font-family="JM" font-size="9" letter-spacing="2" fill="${C.glow}">${label}</text>` : ''}`;
  };

  // rotary dial with ticks; value 0..1 sweeps 270deg
  B.dial = (cx, cy, r, value = .8, labels = []) => {
    let s = `<circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="url(#panel)" stroke="${C.dim}"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="none" stroke="${C.glow}" stroke-opacity=".22"/>`;
    for (let i = 0; i <= 36; i++) { const a = (-225 + i * 7.5) * Math.PI / 180, on = i / 36 <= value; const r1 = r + 6, r2 = r + (i % 6 === 0 ? 13 : 10);
      s += `<line x1="${f(cx + Math.cos(a) * r1)}" y1="${f(cy + Math.sin(a) * r1)}" x2="${f(cx + Math.cos(a) * r2)}" y2="${f(cy + Math.sin(a) * r2)}" stroke="${on ? C.glow : C.grey}" stroke-width="${i % 6 === 0 ? 1.6 : 1}" opacity="${on ? 1 : .6}"/>`; }
    const a = (-225 + value * 270) * Math.PI / 180;
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#face)"/><circle cx="${cx}" cy="${cy}" r="${r * .82}" fill="url(#metalV)" opacity=".7"/>
      <line x1="${cx}" y1="${cy}" x2="${f(cx + Math.cos(a) * r * .72)}" y2="${f(cy + Math.sin(a) * r * .72)}" stroke="${C.blue}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${f(cx + Math.cos(a) * r * .72)}" cy="${f(cy + Math.sin(a) * r * .72)}" r="12" fill="url(#bulb)"/>`;
    labels.forEach(([v, t]) => { const b = (-225 + v * 270) * Math.PI / 180; s += `<text x="${f(cx + Math.cos(b) * (r + 30))}" y="${f(cy + Math.sin(b) * (r + 30) + 3)}" text-anchor="middle" font-family="JM" font-size="8.5" letter-spacing="1.5" fill="${v <= value + .01 && v >= value - .01 ? C.glow : C.mute}">${t}</text>`; });
    return s;
  };

  // a sheet of paper lying tilted, with a drawn line chart (dips then recovers) — for "setbacks as data"
  B.sheet = (cx, fy, w = 230, pts = [.7, .62, .2, .35, .5, .78], o = {}) => {
    const h = w * .62, x = cx - w / 2, y = fy - h * .42;
    const px = (i) => x + 26 + i * (w - 52) / (pts.length - 1), py = (v) => y + h * .12 + (1 - v) * h * .2;
    const d = pts.map((v, i) => `${i ? 'L' : 'M'}${f(px(i))} ${f(py(v))}`).join(' ');
    return `<g transform="translate(${cx} ${fy}) skewX(-28) scale(1 .42) translate(${-cx} ${-fy})">
      <rect x="${x + 8}" y="${fy - h + 10}" width="${w}" height="${h}" fill="#000" opacity=".5" filter="url(#soft)"/>
      <rect x="${x}" y="${fy - h}" width="${w}" height="${h}" fill="url(#paperG)"/>
      ${[1, 2, 3, 4].map((k) => `<line x1="${x + 18}" y1="${fy - h + k * h / 5}" x2="${x + w - 18}" y2="${fy - h + k * h / 5}" stroke="#8693AA" stroke-opacity=".35"/>`).join('')}
      <path d="${pts.map((v, i) => `${i ? 'L' : 'M'}${f(x + 22 + i * (w - 44) / (pts.length - 1))} ${f(fy - h + 14 + (1 - v) * (h - 28))}`).join(' ')}" fill="none" stroke="${C.blue}" stroke-width="3.2" stroke-linejoin="round"/>
      ${pts.map((v, i) => `<circle cx="${f(x + 22 + i * (w - 44) / (pts.length - 1))}" cy="${f(fy - h + 14 + (1 - v) * (h - 28))}" r="4" fill="${i === 2 ? '#0B0E14' : C.blue}"/>`).join('')}
    </g>`;
  };
  // magnifying glass lens standing, looking at a point
  B.lens = (cx, cy, r = 54, ang = 40) => {
    const a = ang * Math.PI / 180, hx = cx + Math.cos(a) * r, hy = cy + Math.sin(a) * r;
    return `<line x1="${f(hx)}" y1="${f(hy)}" x2="${f(hx + Math.cos(a) * 80)}" y2="${f(hy + Math.sin(a) * 80)}" stroke="url(#metal)" stroke-width="13" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#glass)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bulb)" opacity=".25"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#metal)" stroke-width="8"/>
      <path d="M${cx - r * .6} ${cy - r * .3} A${r * .7} ${r * .7} 0 0 1 ${cx - r * .1} ${cy - r * .68}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`;
  };
  // price tag on a string
  B.tag = (cx, cy, w = 120, text = '', rot = -14) => {
    const h = w * .52;
    return `<g transform="rotate(${rot} ${cx} ${cy})">
      <path d="M${cx - w / 2} ${cy - h / 2} L${cx + w / 2 - h / 2} ${cy - h / 2} L${cx + w / 2} ${cy} L${cx + w / 2 - h / 2} ${cy + h / 2} L${cx - w / 2} ${cy + h / 2}Z" fill="url(#paperG)"/>
      <circle cx="${cx + w / 2 - h / 2.4}" cy="${cy}" r="5" fill="#0B0E14"/>
      <text x="${cx - w / 2 + 14}" y="${cy + 7}" font-family="IT" font-weight="300" font-size="${h * .5}" fill="#0B0E14" letter-spacing="-1">${text}</text></g>`;
  };
  // receipt strip curling up off the floor
  B.receipt = (cx, fy, w = 120, hgt = 220, lines = 9) => {
    const x = cx - w / 2, y = fy - hgt;
    let s = `${shadow(cx, fy, w * .6)}<path d="M${x} ${y + 12} L${x + 10} ${y} L${x + 20} ${y + 12} L${x + 30} ${y} L${x + 40} ${y + 12} L${x + 50} ${y} L${x + 60} ${y + 12} L${x + 70} ${y} L${x + 80} ${y + 12} L${x + 90} ${y} L${x + 100} ${y + 12} L${x + 110} ${y} L${x + w} ${y + 12} L${x + w} ${fy - 16} Q${x + w} ${fy} ${x + w + 24} ${fy} L${x + 4} ${fy} Q${x} ${fy - 4} ${x} ${fy - 16}Z" fill="url(#paperG)"/>`;
    for (let i = 0; i < lines; i++) { const yy = y + 34 + i * ((hgt - 70) / lines); s += `<rect x="${x + 12}" y="${f(yy)}" width="${f(w * (.34 + ((i * 37) % 30) / 100))}" height="4" rx="2" fill="#4A5670" opacity=".55"/><rect x="${x + w - 34}" y="${f(yy)}" width="22" height="4" rx="2" fill="#4A5670" opacity=".55"/>`; }
    s += `<rect x="${x + 12}" y="${fy - 34}" width="${w - 24}" height="1.5" fill="#0B0E14" opacity=".6"/><rect x="${x + w - 50}" y="${fy - 26}" width="38" height="7" rx="2" fill="${C.blue}"/>`;
    return s;
  };
  // wall calendar page
  B.calendar = (cx, fy, w = 170, marks = []) => {
    const h = w * 1.05, x = cx - w / 2, y = fy - h;
    let s = `${shadow(cx, fy, w * .6)}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="url(#paperG)"/><rect x="${x}" y="${y}" width="${w}" height="${h * .18}" rx="6" fill="${C.deep}"/><rect x="${x}" y="${y + h * .12}" width="${w}" height="${h * .06}" fill="${C.deep}"/>
      <circle cx="${x + w * .28}" cy="${y + 6}" r="5" fill="url(#metalV)"/><circle cx="${x + w * .72}" cy="${y + 6}" r="5" fill="url(#metalV)"/>`;
    const cw = (w - 20) / 7, ch = (h * .78) / 5;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const k = r * 7 + c, xx = x + 10 + c * cw, yy = y + h * .2 + r * ch; s += `<rect x="${f(xx + 2)}" y="${f(yy + 2)}" width="${f(cw - 4)}" height="${f(ch - 4)}" rx="2" fill="${marks.includes(k) ? C.blue : '#C9D1DE'}" opacity="${marks.includes(k) ? .95 : .55}"/>`; }
    return s;
  };

  /* ---------- data figures ---------- */
  // line/area chart. series: [{v:[...], color, label, area}]; x: labels array; yfmt
  B.chart = (o) => {
    const w = o.w || 544, h = o.h || 300, pl = o.pl ?? 46, pr = o.pr ?? 16, pt = 16, pb = 30;
    const max = o.max || Math.max(...o.series.flatMap((s) => s.v)), n = o.series[0].v.length;
    const X = (i) => pl + i * (w - pl - pr) / (n - 1), Y = (v) => pt + (1 - v / max) * (h - pt - pb);
    const ag = id('ag');
    let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${ag}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.blue}" stop-opacity=".45"/><stop offset="1" stop-color="${C.blue}" stop-opacity="0"/></linearGradient><filter id="${ag}b"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
    (o.ticks || [0, max / 4, max / 2, max * .75, max]).forEach((t) => { s += `<line x1="${pl}" x2="${w - pr}" y1="${f(Y(t))}" y2="${f(Y(t))}" stroke="${C.dim}" stroke-width=".8"/><text x="${pl - 8}" y="${f(Y(t) + 3)}" text-anchor="end" font-family="JM" font-size="8.5" fill="${C.mute}">${o.yfmt ? o.yfmt(t) : t}</text>`; });
    (o.x || []).forEach((t, i) => { if (t !== '') s += `<text x="${f(X(i))}" y="${h - 10}" text-anchor="middle" font-family="JM" font-size="8.5" fill="${C.mute}">${t}</text>`; });
    o.series.forEach((se) => {
      const d = se.v.map((v, i) => `${i ? 'L' : 'M'}${f(X(i))} ${f(Y(v))}`).join(' ');
      if (se.area) s += `<path d="${d} L${f(X(n - 1))} ${f(Y(0))} L${f(X(0))} ${f(Y(0))}Z" fill="url(#${ag})"/>`;
      if (se.glow) s += `<path d="${d}" fill="none" stroke="${se.color || C.glow}" stroke-width="6" opacity=".35" filter="url(#${ag}b)"/>`;
      s += `<path d="${d}" fill="none" stroke="${se.color || C.glow}" stroke-width="${se.width || 2.2}" ${se.dash ? `stroke-dasharray="${se.dash}"` : ''} stroke-linejoin="round"/>`;
      if (se.label) { const i = se.labelAt ?? n - 1; s += `<circle cx="${f(X(i))}" cy="${f(Y(se.v[i]))}" r="3.5" fill="${se.color || C.glow}"/><text x="${f(X(i) - 8)}" y="${f(Y(se.v[i]) + (se.labelDy ?? -10))}" text-anchor="end" font-family="IT" font-weight="600" font-size="12" fill="#fff">${se.label}</text>`; }
    });
    return s + (o.over ? o.over(X, Y) : '') + '</svg>';
  };

  // cycle diagram: steps around a ring
  B.cycle = (o) => {
    const w = o.w || 544, h = o.h || 360, cx = w / 2, cy = h / 2, R = o.r || 118, n = o.steps.length;
    let s = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs>${B.objDefs()}</defs>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.dim}" stroke-width="1.2"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.blue}" stroke-width="2" stroke-dasharray="${f(2 * Math.PI * R * .7)} 999" transform="rotate(-90 ${cx} ${cy})" opacity=".8"/>
      <circle cx="${cx}" cy="${cy}" r="58" fill="url(#bulb)" opacity=".35"/>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="IT" font-weight="300" font-size="22" fill="#fff" letter-spacing="-.5">${o.center || ''}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="JM" font-size="8" letter-spacing="2" fill="${C.glow}">${o.sub || ''}</text>`;
    o.steps.forEach((st, i) => {
      const a = (-90 + i * 360 / n) * Math.PI / 180, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      const right = Math.cos(a) > .2, left = Math.cos(a) < -.2, tx = x + Math.cos(a) * 22, ty = y + Math.sin(a) * 22;
      const anchor = right ? 'start' : left ? 'end' : 'middle', dy = Math.sin(a) < -.5 ? -22 : Math.sin(a) > .5 ? 18 : -4;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="${C.bg}" stroke="${C.glow}" stroke-width="1.3"/><text x="${f(x)}" y="${f(y + 4)}" text-anchor="middle" font-family="JM" font-size="10" fill="#fff">${String(i + 1).padStart(2, '0')}</text>
        <text x="${f(tx)}" y="${f(ty + dy)}" text-anchor="${anchor}" font-family="IT" font-weight="600" font-size="13" fill="#fff">${st[0]}</text>
        <text x="${f(tx)}" y="${f(ty + dy + 15)}" text-anchor="${anchor}" font-family="SS" font-size="10.5" fill="${C.mute}">${st[1]}</text>`;
    });
    return s + '</svg>';
  };


  /* ---------- more objects (landscape guides) ---------- */
  // lit box: front face w x h standing on the floor, depth d going up-right
  B.box = (x, fy, w, h, d = 24, o = {}) => {
    const dx = d * .9, dy = d * .5, y = fy - h;
    return `${o.noShadow ? '' : shadow(x + w / 2 + dx / 2, fy, w * .62 + dx)}
      <path d="M${x} ${y} L${x + dx} ${y - dy} L${x + w + dx} ${y - dy} L${x + w} ${y}Z" fill="${o.top || 'url(#face)'}"/>
      <path d="M${x + w} ${y} L${x + w + dx} ${y - dy} L${x + w + dx} ${fy - dy} L${x + w} ${fy}Z" fill="${o.side || '#2A3448'}"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.front || 'url(#panel)'}" stroke="${o.stroke || 'rgba(141,181,255,.25)'}" stroke-width=".8"/>
      ${o.glow ? `<rect x="${x}" y="${y}" width="${w}" height="2" fill="${C.glow}"/>` : ''}
      ${o.label ? `<text x="${x + w / 2}" y="${fy + 24}" text-anchor="middle" font-family="JM" font-size="9" letter-spacing="2" fill="${o.lc || C.glow}">${o.label}</text>` : ''}
      ${o.inner || ''}`;
  };
  B.stairs = (x, fy, n = 5, sw = 56, sh = 34, hi = -1) => { let s = ''; for (let i = 0; i < n; i++) s += B.box(x + i * sw, fy, sw, sh * (i + 1), 30, { noShadow: i > 0, glow: i === hi, front: i === hi ? 'url(#liquid)' : 'url(#panel)' }); return shadow(x + n * sw / 2, fy, n * sw * .6) + s; };
  B.domino = (x, fy, w, h, lit) => B.box(x, fy, w, h, 14, { glow: lit, inner: `<circle cx="${x + w / 2}" cy="${fy - h * .3}" r="${w * .12}" fill="${lit ? C.glow : C.grey}"/><circle cx="${x + w / 2}" cy="${fy - h * .7}" r="${w * .12}" fill="${lit ? C.glow : C.grey}"/><line x1="${x + 4}" y1="${fy - h / 2}" x2="${x + w - 4}" y2="${fy - h / 2}" stroke="${C.grey}"/>` });
  B.package = (x, fy, w, h) => B.box(x, fy, w, h, 46, { front: 'url(#paperG)', top: '#F2F6FC', side: '#8E9AB2', stroke: 'none', inner: `<rect x="${x + w / 2 - 9}" y="${fy - h}" width="18" height="${h}" fill="${C.blue}" opacity=".85"/><path d="M${x + w / 2 - 9} ${fy - h} L${x + w / 2 - 9 + 41} ${fy - h - 23} L${x + w / 2 + 9 + 41} ${fy - h - 23} L${x + w / 2 + 9} ${fy - h}Z" fill="${C.glow}"/>` });
  B.books = (x, fy, list) => { let s = '', y = fy; list.forEach(([w, h, c], i) => { s += B.box(x + (i % 2) * 8, y, w, h, 26, { noShadow: i > 0, front: c || 'url(#panel)' }); y -= h; }); return shadow(x + 80, fy, 110) + s; };
  B.notebook = (cx, fy, w = 240, lines = 6, ticks = []) => {
    const h = w * .6;
    let s = `<g transform="translate(${cx} ${fy}) skewX(-30) scale(1 .4) translate(${-cx} ${-fy})">
      <rect x="${cx - w / 2 + 10}" y="${fy - h + 12}" width="${w}" height="${h}" fill="#000" opacity=".5" filter="url(#soft)"/>
      <rect x="${cx - w / 2}" y="${fy - h}" width="${w}" height="${h}" fill="url(#paperG)"/><line x1="${cx}" y1="${fy - h}" x2="${cx}" y2="${fy}" stroke="#8693AA" stroke-width="2"/>`;
    for (let i = 0; i < lines; i++) { const y = fy - h + 18 + i * (h - 30) / lines; s += `<line x1="${cx - w / 2 + 14}" y1="${y}" x2="${cx - 14}" y2="${y}" stroke="#8693AA" stroke-opacity=".5"/><line x1="${cx + 14}" y1="${y}" x2="${cx + w / 2 - 14}" y2="${y}" stroke="#8693AA" stroke-opacity=".5"/>`;
      if (ticks.includes(i)) s += `<path d="M${cx + 20} ${y - 6} l5 5 l10 -11" fill="none" stroke="${C.blue}" stroke-width="3"/>`; }
    return s + '</g>';
  };
  B.clock = (cx, cy, r, h = 7, m = 0, o = {}) => {
    let s = `<circle cx="${cx + 5}" cy="${cy + 4}" r="${r + 8}" fill="url(#metal)"/><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="url(#metalV)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#0E1320"/>`;
    if (o.arc) { const a0 = (o.arc[0] / 60) * 2 * Math.PI - Math.PI / 2, a1 = (o.arc[1] / 60) * 2 * Math.PI - Math.PI / 2; s += `<path d="M${cx} ${cy} L${f(cx + Math.cos(a0) * r * .92)} ${f(cy + Math.sin(a0) * r * .92)} A${r * .92} ${r * .92} 0 ${o.arc[1] - o.arc[0] > 30 ? 1 : 0} 1 ${f(cx + Math.cos(a1) * r * .92)} ${f(cy + Math.sin(a1) * r * .92)}Z" fill="${C.blue}" opacity=".45"/>`; }
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<line x1="${f(cx + Math.cos(a) * r * .8)}" y1="${f(cy + Math.sin(a) * r * .8)}" x2="${f(cx + Math.cos(a) * r * .92)}" y2="${f(cy + Math.sin(a) * r * .92)}" stroke="${C.line}" stroke-width="${i % 3 ? 1.2 : 2.4}"/>`; }
    const ha = ((h % 12) + m / 60) * Math.PI / 6 - Math.PI / 2, ma = m * Math.PI / 30 - Math.PI / 2;
    s += `<line x1="${cx}" y1="${cy}" x2="${f(cx + Math.cos(ha) * r * .5)}" y2="${f(cy + Math.sin(ha) * r * .5)}" stroke="#E9EEF6" stroke-width="5" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${f(cx + Math.cos(ma) * r * .76)}" y2="${f(cy + Math.sin(ma) * r * .76)}" stroke="${C.glow}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="${C.blue}"/>
      <path d="M${cx - r * .6} ${cy - r * .55} A${r * .8} ${r * .8} 0 0 1 ${cx + r * .1} ${cy - r * .8}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>`;
    if (o.bells) s += `<circle cx="${cx - r * .7}" cy="${cy - r - 4}" r="${r * .26}" fill="url(#metalV)"/><circle cx="${cx + r * .7}" cy="${cy - r - 4}" r="${r * .26}" fill="url(#metalV)"/>`;
    if (o.fy) s = shadow(cx, o.fy, r * .9) + `<line x1="${cx - r * .6}" y1="${cy + r * .7}" x2="${cx - r * .8}" y2="${o.fy}" stroke="url(#metal)" stroke-width="6" stroke-linecap="round"/><line x1="${cx + r * .6}" y1="${cy + r * .7}" x2="${cx + r * .8}" y2="${o.fy}" stroke="url(#metal)" stroke-width="6" stroke-linecap="round"/>` + s;
    return s;
  };
  B.padlock = (cx, fy, w = 110, open = false) => { const h = w * .82, y = fy - h; return `${shadow(cx, fy, w * .7)}
    <path d="M${cx - w * .3} ${y} L${cx - w * .3} ${y - w * .28} A${w * .3} ${w * .3} 0 0 1 ${cx + w * .3} ${y - w * .28} L${cx + w * .3} ${open ? y - w * .5 : y}" fill="none" stroke="url(#metal)" stroke-width="${w * .12}" ${open ? `transform="translate(${w * .12} ${-w * .12})"` : ''}/>
    <rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="${w * .1}" fill="url(#metalV)"/><rect x="${cx - w / 2 + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="${w * .08}" fill="url(#panel)"/>
    <circle cx="${cx}" cy="${y + h * .42}" r="${w * .09}" fill="${C.glow}"/><rect x="${cx - w * .035}" y="${y + h * .42}" width="${w * .07}" height="${h * .28}" fill="${C.glow}"/><circle cx="${cx}" cy="${y + h * .45}" r="${w * .3}" fill="url(#bulb)" opacity=".4"/>`; };
  B.door = (cx, fy, w = 150, h = 280, open = .45) => { const x = cx - w / 2, y = fy - h, dw = w * (1 - open);
    return `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 10}" fill="url(#metalV)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#DCE7FA"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#bulb)" opacity=".8"/>
      <polygon points="${x + w},${fy} ${x + w + 220},${fy + 90} ${x - 80},${fy + 90} ${x},${fy}" fill="${C.glow}" opacity=".12"/>
      <path d="M${x} ${y} L${x + dw} ${y + 16} L${x + dw} ${fy - 6} L${x} ${fy}Z" fill="url(#panel)" stroke="${C.dim}"/><circle cx="${x + dw - 14}" cy="${fy - h * .48}" r="5" fill="url(#metalV)"/>`; };
  B.flag = (x, fy, h = 260) => `${shadow(x + 40, fy, 60)}<rect x="${x - 3}" y="${fy - h}" width="6" height="${h}" fill="url(#metal)"/><circle cx="${x}" cy="${fy - h}" r="7" fill="url(#face)"/>
    <path d="M${x + 3} ${fy - h + 8} C${x + 60} ${fy - h - 10} ${x + 100} ${fy - h + 30} ${x + 160} ${fy - h + 12} L${x + 160} ${fy - h + 92} C${x + 100} ${fy - h + 110} ${x + 60} ${fy - h + 70} ${x + 3} ${fy - h + 88}Z" fill="url(#liquid)"/>
    ${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (r + c) % 2 ? '' : `<rect x="${x + 12 + c * 28}" y="${fy - h + 20 + r * 17 + Math.sin(c) * 6}" width="14" height="12" fill="#fff" opacity=".28"/>`).join('')).join('')}
    <line x1="${x - 160}" y1="${fy + 2}" x2="${x + 220}" y2="${fy + 2}" stroke="#fff" stroke-width="3" stroke-dasharray="14 10" opacity=".7"/>`;
  B.lamp = (x, fy, h = 230) => `${shadow(x, fy, 60)}<ellipse cx="${x}" cy="${fy - 6}" rx="50" ry="10" fill="url(#metalV)"/><line x1="${x}" y1="${fy - 8}" x2="${x + 30}" y2="${fy - h * .6}" stroke="url(#metal)" stroke-width="7" stroke-linecap="round"/><line x1="${x + 30}" y1="${fy - h * .6}" x2="${x + 120}" y2="${fy - h}" stroke="url(#metal)" stroke-width="7" stroke-linecap="round"/>
    <path d="M${x + 96} ${fy - h - 10} L${x + 176} ${fy - h + 26} L${x + 150} ${fy - h + 62} L${x + 82} ${fy - h + 24}Z" fill="url(#metalV)"/>
    <polygon points="${x + 150},${fy - h + 58} ${x + 176},${fy - h + 30} ${x + 330},${fy} ${x + 120},${fy}" fill="${C.glow}" opacity=".16"/><circle cx="${x + 160}" cy="${fy - h + 46}" r="26" fill="url(#bulb)"/>`;
  B.laptop = (cx, fy, w = 260, openA = 1, screen = '') => { const h = w * .62 * openA, x = cx - w / 2;
    return `${shadow(cx, fy, w * .6)}<path d="M${x - 20} ${fy} L${x + w + 20} ${fy} L${x + w} ${fy - 14} L${x} ${fy - 14}Z" fill="url(#metalV)"/>
      <rect x="${x}" y="${fy - 14 - h}" width="${w}" height="${h}" rx="6" fill="url(#metal)"/><rect x="${x + 6}" y="${fy - 8 - h}" width="${w - 12}" height="${h - 12}" rx="3" fill="url(#panel)"/>${screen ? screen(x + 6, fy - 8 - h, w - 12, h - 12) : ''}`; };
  B.shirts = (x, fy, n = 5, gap = 62) => { let s = `<rect x="${x - 30}" y="${fy - 300}" width="${n * gap + 60}" height="7" rx="3" fill="url(#metalV)"/><rect x="${x - 30}" y="${fy - 300}" width="6" height="300" fill="url(#metal)"/><rect x="${x + n * gap + 24}" y="${fy - 300}" width="6" height="300" fill="url(#metal)"/>`;
    for (let i = 0; i < n; i++) { const cx = x + 20 + i * gap, y = fy - 290; s += `<path d="M${cx} ${y} q-6 -10 0 -14 q8 -3 8 6" fill="none" stroke="${C.line}" stroke-width="2"/><path d="M${cx - 34} ${y + 22} L${cx} ${y + 6} L${cx + 34} ${y + 22}" fill="none" stroke="${C.line}" stroke-width="2.5"/>
      <path d="M${cx - 30} ${y + 20} L${cx - 44} ${y + 60} L${cx - 30} ${y + 64} L${cx - 26} ${y + 50} L${cx - 26} ${y + 170} L${cx + 26} ${y + 170} L${cx + 26} ${y + 50} L${cx + 30} ${y + 64} L${cx + 44} ${y + 60} L${cx + 30} ${y + 20} L${cx + 10} ${y + 14} Q${cx} ${y + 26} ${cx - 10} ${y + 14}Z" fill="${i === Math.floor(n / 2) ? 'url(#liquid)' : 'url(#panel)'}" stroke="rgba(141,181,255,.35)"/>`; }
    return s; };
  B.envelopes = (cx, fy, n = 6, w = 170) => { let s = shadow(cx, fy, w * .7); for (let i = 0; i < n; i++) { const y = fy - 8 - i * 9, x = cx - w / 2 + (i % 2 ? 6 : -4); s += `<g transform="translate(${cx} ${y}) skewX(-30) scale(1 .45) translate(${-cx} ${-y})"><rect x="${x}" y="${y - w * .62}" width="${w}" height="${w * .62}" fill="url(#paperG)" stroke="#8693AA" stroke-opacity=".4"/><path d="M${x} ${y - w * .62} L${x + w / 2} ${y - w * .3} L${x + w} ${y - w * .62}" fill="none" stroke="#8693AA" stroke-opacity=".7" stroke-width="2"/></g>`; } return s; };
  B.battery = (cx, fy, w = 110, level = .7) => { const h = w * 1.9, x = cx - w / 2, y = fy - h; const lh = (h - 16) * level;
    return `${shadow(cx, fy, w * .7)}<rect x="${cx - w * .2}" y="${y - 14}" width="${w * .4}" height="16" rx="3" fill="url(#metalV)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#glass)" stroke="${C.glow}" stroke-opacity=".6" stroke-width="1.4"/>
      <rect x="${x + 8}" y="${fy - 8 - lh}" width="${w - 16}" height="${lh}" rx="6" fill="url(#liquid)"/>${[.25, .5, .75].map((k) => `<line x1="${x + 8}" x2="${x + w - 8}" y1="${fy - 8 - (h - 16) * k}" y2="${fy - 8 - (h - 16) * k}" stroke="#0B0E14" stroke-opacity=".5" stroke-width="2"/>`).join('')}
      <text x="${cx}" y="${fy - 8 - lh + 30}" text-anchor="middle" font-family="IT" font-weight="300" font-size="26" fill="#fff">${Math.round(level * 100)}%</text>`; };
  B.mic = (cx, fy, h = 300) => `${shadow(cx, fy, 70)}<ellipse cx="${cx}" cy="${fy - 6}" rx="60" ry="11" fill="url(#metalV)"/><rect x="${cx - 4}" y="${fy - h}" width="8" height="${h - 8}" fill="url(#metal)"/>
    <rect x="${cx - 22}" y="${fy - h - 70}" width="44" height="76" rx="22" fill="url(#metalV)"/>${[0, 1, 2, 3, 4].map((i) => `<line x1="${cx - 16}" x2="${cx + 16}" y1="${fy - h - 56 + i * 10}" y2="${fy - h - 56 + i * 10}" stroke="#4A5670" stroke-width="1.5"/>`).join('')}
    <polygon points="${cx - 110},0 ${cx + 110},0 ${cx + 220},${fy} ${cx - 220},${fy}" fill="${C.glow}" opacity=".07"/><ellipse cx="${cx}" cy="${fy + 4}" rx="230" ry="30" fill="${C.blue}" opacity=".12"/>`;
  B.moon = (cx, cy, r = 70) => `<circle cx="${cx}" cy="${cy}" r="${r * 2.2}" fill="url(#bulb)" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#face)"/><circle cx="${cx - r * .3}" cy="${cy - r * .2}" r="${r * .16}" fill="#8E9AB2" opacity=".5"/><circle cx="${cx + r * .25}" cy="${cy + r * .3}" r="${r * .22}" fill="#8E9AB2" opacity=".4"/><circle cx="${cx + r * .35}" cy="${cy - r * .35}" r="${r * .1}" fill="#8E9AB2" opacity=".5"/>`;
  B.glassWater = (cx, fy, h = 110) => { const w = h * .55; return `${shadow(cx, fy, w * .7)}<path d="M${cx - w / 2} ${fy - h} L${cx - w / 2 + 6} ${fy} L${cx + w / 2 - 6} ${fy} L${cx + w / 2} ${fy - h}Z" fill="url(#glass)" stroke="${C.glow}" stroke-opacity=".6"/><path d="M${cx - w / 2 + 3} ${fy - h * .6} L${cx - w / 2 + 6} ${fy - 2} L${cx + w / 2 - 6} ${fy - 2} L${cx + w / 2 - 3} ${fy - h * .6}Z" fill="url(#liquid)" opacity=".6"/><ellipse cx="${cx}" cy="${fy - h * .6}" rx="${w / 2 - 3}" ry="3" fill="${C.glow}" opacity=".8"/>`; };
  B.toggle = (cx, cy, on = true, w = 160) => { const h = w * .48; return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${on ? 'url(#liquid)' : 'url(#panel)'}" stroke="${C.glow}" stroke-opacity=".5"/><circle cx="${on ? cx + w / 2 - h / 2 : cx - w / 2 + h / 2}" cy="${cy}" r="${h / 2 - 6}" fill="url(#face)"/>`; };
  // phone screen helpers
  B.scr = {
    notes: (n) => (x, y, w, h) => { let s = ''; for (let i = 0; i < n; i++) s += `<rect x="${x + 8}" y="${y + 24 + i * 34}" width="${w - 16}" height="26" rx="6" fill="#2A3448"/><circle cx="${x + 20}" cy="${y + 37 + i * 34}" r="5" fill="${C.blue}"/><rect x="${x + 32}" y="${y + 32 + i * 34}" width="${w * .5}" height="4" rx="2" fill="#8693AA"/><rect x="${x + 32}" y="${y + 39 + i * 34}" width="${w * .3}" height="3" rx="1.5" fill="#4A5670"/>`; return s + `<circle cx="${x + w - 8}" cy="${y + 8}" r="9" fill="${C.blue}"/><text x="${x + w - 8}" y="${y + 12}" text-anchor="middle" font-family="IT" font-weight="600" font-size="10" fill="#fff">${n * 7}</text>`; },
    checks: (n, done) => (x, y, w, h) => { let s = ''; for (let i = 0; i < n; i++) s += `<rect x="${x + 12}" y="${y + 28 + i * 30}" width="14" height="14" rx="3" fill="${i < done ? C.blue : 'none'}" stroke="${C.glow}"/>${i < done ? `<path d="M${x + 15} ${y + 35 + i * 30} l3 3 l6 -7" fill="none" stroke="#fff" stroke-width="2"/>` : ''}<rect x="${x + 34}" y="${y + 33 + i * 30}" width="${w * .55}" height="4" rx="2" fill="${i < done ? '#8DB5FF' : '#4A5670'}"/>`; return s; },
    play: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#liquid)" opacity=".35"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w * .2}" fill="#fff" opacity=".9"/><path d="M${x + w / 2 - 6} ${y + h / 2 - 10} L${x + w / 2 + 11} ${y + h / 2} L${x + w / 2 - 6} ${y + h / 2 + 10}Z" fill="${C.blue}"/><rect x="${x + 10}" y="${y + h - 18}" width="${w - 20}" height="3" rx="1.5" fill="#4A5670"/><rect x="${x + 10}" y="${y + h - 18}" width="${(w - 20) * .4}" height="3" rx="1.5" fill="#fff"/>`,
    chat: (x, y, w, h) => `${[[0, .7], [1, .55], [0, .8], [1, .4]].map(([me, k], i) => `<rect x="${me ? x + w - 10 - w * k : x + 10}" y="${y + 20 + i * 44}" width="${w * k}" height="32" rx="10" fill="${me ? C.blue : '#2A3448'}"/>`).join('')}`,
    blocks: (x, y, w, h) => `${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${x + 10}" y="${y + 16 + i * 26}" width="${w - 20}" height="20" rx="4" fill="${i === 1 || i === 2 ? C.blue : '#2A3448'}" opacity="${i === 1 || i === 2 ? .9 : 1}"/>`).join('')}`,
  };

  B.esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  window.B = B;
})();
