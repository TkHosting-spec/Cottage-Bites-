import math
# Concept: a top-down flat lay laid straight onto the banner night sky. Alarm clock, closed notebook (blue ribbon), glass of water;
# a low morning light from the upper left throws long soft shadows down-right. Hook: tomorrow starts tonight.
CX, CY, R = 735, 600, 165          # clock
GX, GY, GR = 815, 1015, 92          # glass
ticks = ''
for k in range(60):
    a = math.radians(k * 6); L = 20 if k % 5 == 0 else 8; w = 4.5 if k % 5 == 0 else 1.6
    r0 = R - 26
    ticks += f'<line x1="{CX+math.sin(a)*r0:.1f}" y1="{CY-math.cos(a)*r0:.1f}" x2="{CX+math.sin(a)*(r0-L):.1f}" y2="{CY-math.cos(a)*(r0-L):.1f}" stroke="#171D29" stroke-width="{w}" stroke-linecap="round"/>'
def hand(deg, length, w, col, tail=0):
    a = math.radians(deg); return f'<line x1="{CX-math.sin(a)*tail:.1f}" y1="{CY+math.cos(a)*tail:.1f}" x2="{CX+math.sin(a)*length:.1f}" y2="{CY-math.cos(a)*length:.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>'
H, M = 6, 30
hands = hand((H % 12 + M / 60) * 30, R - 78, 10, '#171D29', 16) + hand(M * 6, R - 44, 6, '#171D29', 20)
alarm = hand(5 * 30 + 15, R - 100, 4, '#397DFF', 0)   # the alarm hand, set for 5:30… no: set for the time decided tonight
svg = f'''<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;left:0;top:0">
<defs>
 <filter id="sh" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="26"/></filter>
 <filter id="shs" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
 <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0.09  0 0 0 0 0.11  0 0 0 0 0.16  0 0 0 .10 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3F6FA"/><stop offset=".55" stop-color="#E9EEF6"/><stop offset="1" stop-color="#C9D1DE"/></linearGradient>
 <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9D1DE"/><stop offset="1" stop-color="#E9EEF6"/></linearGradient>
 <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6FA"/><stop offset=".5" stop-color="#8C97AB"/><stop offset="1" stop-color="#2A3448"/></linearGradient>
 <radialGradient id="face" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#F6F8FB"/><stop offset=".75" stop-color="#E9EEF6"/><stop offset="1" stop-color="#C9D1DE"/></radialGradient>
 <radialGradient id="bell" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F1F4F9"/><stop offset=".6" stop-color="#8C97AB"/><stop offset="1" stop-color="#2A3448"/></radialGradient>
 <radialGradient id="water" cx=".42" cy=".4" r=".7"><stop offset="0" stop-color="#C9D9F5" stop-opacity=".30"/><stop offset=".7" stop-color="#8DB5FF" stop-opacity=".28"/><stop offset="1" stop-color="#E9EEF6" stop-opacity=".6"/></radialGradient>
 <radialGradient id="caus"><stop offset="0" stop-color="#EEF4FF" stop-opacity=".9"/><stop offset=".4" stop-color="#8DB5FF" stop-opacity=".45"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
</defs>
<!-- long soft shadows, down-right from a low light at the upper left -->
<g filter="url(#sh)" opacity=".78">
 <g transform="translate(300 330) rotate(-7) translate(70 90)"><rect x="0" y="0" width="450" height="600" rx="22" fill="#000"/></g>
 <circle cx="{CX+70}" cy="{CY+90}" r="{R+6}" fill="#000"/>
 <circle cx="{CX-70+70}" cy="{CY-150+90}" r="52" fill="#000"/><circle cx="{CX+70+70}" cy="{CY-150+90}" r="52" fill="#000"/>
</g>
<g filter="url(#shs)" opacity=".7"><g transform="translate(300 330) rotate(-7) translate(14 18)"><rect x="0" y="0" width="450" height="600" rx="22" fill="#000"/></g><circle cx="{CX+16}" cy="{CY+20}" r="{R}" fill="#000"/></g>
<!-- the glass's shadow: light, with the water's bright caustic inside it -->
<g filter="url(#sh)" opacity=".45"><ellipse cx="{GX+80}" cy="{GY+95}" rx="{GR+18}" ry="{GR+10}" fill="#000"/></g>
<ellipse cx="{GX+74}" cy="{GY+86}" rx="62" ry="40" fill="url(#caus)" transform="rotate(40 {GX+70} {GY+82})"/>
<!-- the notebook, closed, its blue ribbon out at the bottom -->
<g transform="translate(300 330) rotate(-7)">
 <path d="M 300 590 L 300 700 L 322 680 L 344 700 L 344 590 Z" fill="#397DFF"/><path d="M 300 590 L 300 700 L 322 680 L 322 590 Z" fill="#2F6CE0"/>
 <rect x="0" y="0" width="450" height="600" rx="22" fill="url(#cover)"/>
 <rect x="0" y="0" width="450" height="600" rx="22" fill="#fff" filter="url(#grain)"/>
 <rect x="0" y="0" width="44" height="600" rx="22" fill="url(#spine)" opacity=".9"/><rect x="40" y="0" width="2" height="600" fill="#C9D1DE"/>
 <rect x="452" y="14" width="6" height="572" rx="3" fill="#C9D1DE"/>
 <rect x="392" y="0" width="16" height="600" fill="#171D29"/><rect x="392" y="0" width="4" height="600" fill="#4A5670" opacity=".7"/>
 <rect x="112" y="250" width="200" height="2" fill="#8C97AB" opacity=".55"/><rect x="112" y="262" width="130" height="2" fill="#8C97AB" opacity=".35"/>
</g>
<!-- the alarm clock, lying face up: two bells and a hammer at the top -->
<circle cx="{CX-70}" cy="{CY-150}" r="52" fill="url(#bell)"/><circle cx="{CX+70}" cy="{CY-150}" r="52" fill="url(#bell)"/>
<rect x="{CX-7}" y="{CY-205}" width="14" height="60" rx="6" fill="#4A5670"/><circle cx="{CX}" cy="{CY-205}" r="11" fill="#8C97AB"/>
<circle cx="{CX}" cy="{CY}" r="{R}" fill="url(#rim)"/>
<circle cx="{CX}" cy="{CY}" r="{R-12}" fill="url(#face)"/>
{ticks}
{hand(195, R - 104, 4, '#397DFF', 0)}<circle cx="{CX+math.sin(math.radians(195))*(R-104):.1f}" cy="{CY-math.cos(math.radians(195))*(R-104):.1f}" r="7" fill="#397DFF"/>
{hands}
<circle cx="{CX}" cy="{CY}" r="10" fill="#171D29"/><circle cx="{CX}" cy="{CY}" r="4" fill="#397DFF"/>
<path d="M {CX-R+30} {CY-30} A {R-30} {R-30} 0 0 1 {CX+20} {CY-R+30}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>
<!-- the glass of water, from above -->
<circle cx="{GX}" cy="{GY}" r="{GR}" fill="url(#water)"/>
<circle cx="{GX}" cy="{GY}" r="{GR}" fill="none" stroke="#E9EEF6" stroke-opacity=".75" stroke-width="4"/>
<circle cx="{GX}" cy="{GY}" r="{GR-12}" fill="none" stroke="#C9D1DE" stroke-opacity=".35" stroke-width="2"/>
<circle cx="{GX+6}" cy="{GY+8}" r="{GR-30}" fill="none" stroke="#8DB5FF" stroke-opacity=".35" stroke-width="2"/>
<circle cx="{GX}" cy="{GY}" r="{GR-20}" fill="#8DB5FF" fill-opacity=".10"/><circle cx="{GX-24}" cy="{GY+30}" r="5" fill="none" stroke="#E9EEF6" stroke-opacity=".6" stroke-width="1.5"/><circle cx="{GX+18}" cy="{GY-34}" r="3" fill="none" stroke="#E9EEF6" stroke-opacity=".5" stroke-width="1.2"/>
<path d="M {GX-GR+14} {GY-18} A {GR-14} {GR-14} 0 0 1 {GX-10} {GY-GR+14}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="5" stroke-linecap="round"/>
<path d="M {GX+GR-30} {GY+40} A {GR-30} {GR-30} 0 0 1 {GX+40} {GY+GR-30}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
</svg>'''
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:IT;src:url(inter-tight-latin-300-normal.woff2);font-weight:300}}
@font-face{{font-family:IT;src:url(inter-tight-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:IT;src:url(inter-tight-latin-600-normal.woff2);font-weight:600}}
html,body{{margin:0;width:1080px;height:1350px;overflow:hidden;background:#090B10;font-family:IT}}
</style></head><body>
<div style="position:absolute;inset:0;background:url(sky.jpg) center/cover"></div>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 120% 90% at -5% -5%, rgba(233,238,246,.22), rgba(233,238,246,.07) 42%, rgba(233,238,246,0) 70%)"></div>
{svg}
<div style="position:absolute;inset:0;background:linear-gradient(125deg, rgba(233,238,246,.14) 0%, rgba(233,238,246,.03) 38%, rgba(233,238,246,0) 55%);mix-blend-mode:screen"></div>
<div style="position:absolute;left:80px;top:96px;font-weight:600;font-size:88px;line-height:1.02;letter-spacing:-2.4px;color:#E9EEF6">Tomorrow starts<br><span style="color:#397DFF">tonight.</span></div>
<div style="position:absolute;left:84px;top:1232px;width:46px;height:46px"><img src="crown.png" style="width:46px;height:46px;object-fit:contain;opacity:.92"></div>
<div style="position:absolute;left:144px;top:1260px;font-size:15px;font-weight:500;letter-spacing:6.5px;color:#9AA6BA;white-space:nowrap">MILLIONAIRE HABITS OS</div>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 95% 85% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,.6) 100%)"></div>
</body></html>'''
open('index.html', 'w').write(html)
