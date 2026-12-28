import sys
HEAD='''<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;background:#090B10}#c{position:relative;width:1080px;height:1920px;overflow:hidden}
#sky{position:absolute;inset:0;background:url(sky.jpg) center/cover;filter:brightness(.7)}svg{position:absolute;inset:0}</style></head>
<body><div id="c"><div id="sky"></div><svg viewBox="0 0 1080 1920" width="1080" height="1920"><defs>
<radialGradient id="vig" cx="50%%" cy="50%%" r="70%%"><stop offset="45%%" stop-color="#090B10" stop-opacity="0"/><stop offset="100%%" stop-color="#05070B" stop-opacity=".95"/></radialGradient>
<radialGradient id="halo" cx="50%%" cy="50%%" r="50%%"><stop offset="0" stop-color="#397DFF" stop-opacity=".32"/><stop offset=".5" stop-color="#397DFF" stop-opacity=".08"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
<radialGradient id="pool" cx="50%%" cy="50%%" r="50%%"><stop offset="0" stop-color="#9DBBF5" stop-opacity=".4"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F7FC"/><stop offset=".3" stop-color="#AEB8CC"/><stop offset=".55" stop-color="#5B6680"/><stop offset=".8" stop-color="#C9D1DE"/><stop offset="1" stop-color="#4A5670"/></linearGradient>
<linearGradient id="steelV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5B6680"/><stop offset=".25" stop-color="#F4F7FC"/><stop offset=".5" stop-color="#AEB8CC"/><stop offset=".8" stop-color="#4A5670"/><stop offset="1" stop-color="#2A3448"/></linearGradient>
<linearGradient id="top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9EEF6"/><stop offset="1" stop-color="#8E9BB5"/></linearGradient>
<linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A3448"/><stop offset="1" stop-color="#121826"/></linearGradient>
<linearGradient id="front" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9D1DE"/><stop offset=".5" stop-color="#7C88A2"/><stop offset="1" stop-color="#4A5670"/></linearGradient>
<linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="rm"><rect x="0" y="1180" width="1080" height="740" fill="url(#reflFade)"/></mask>
<filter id="b2"><feGaussianBlur stdDeviation="2"/></filter><filter id="b6"><feGaussianBlur stdDeviation="6"/></filter><filter id="b20"><feGaussianBlur stdDeviation="20"/></filter>
<filter id="glow"><feGaussianBlur stdDeviation="6" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<g id="o">%s</g></defs>
<ellipse cx="540" cy="960" rx="420" ry="420" fill="url(#halo)"/>
<rect x="0" y="1180" width="1080" height="740" fill="#06080D" opacity=".85"/>
<ellipse cx="540" cy="1192" rx="360" ry="46" fill="url(#pool)"/>
<g mask="url(#rm)" filter="url(#b6)"><use href="#o" transform="translate(0 2360) scale(1 -1)"/></g>
<ellipse cx="540" cy="1182" rx="%d" ry="10" fill="#000" opacity=".7" filter="url(#b6)"/>
<use href="#o"/>
<line x1="0" y1="1180" x2="1080" y2="1180" stroke="#8DB5FF" stroke-opacity=".28"/>
<line x1="240" y1="1180" x2="840" y2="1180" stroke="#C9D1DE" stroke-opacity=".4" filter="url(#b2)"/>
<g fill="#D9E3F2">%s</g>
<g fill="#8DB5FF" filter="url(#b6)"><circle cx="120" cy="1500" r="12" opacity=".16"/><circle cx="960" cy="420" r="9" opacity=".18"/></g>
<rect width="1080" height="1920" fill="url(#vig)"/></svg></div></body></html>'''
import random
random.seed(7)
stars=''
for _ in range(46):
    while True:
        x,y=random.uniform(20,1060),random.uniform(20,1900)
        d=((x-540)**2+(y-960)**2)**.5
        if d>330 and not (300<x<780 and 560<y<1240): break
    stars+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.uniform(.7,1.8):.1f}" opacity="{random.uniform(.55,1):.2f}"/>'
BLUE='<path d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6 Z" fill="#8DB5FF" filter="url(#glow)"/><path d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill="#fff"/>'
psych=f'''
<!-- key standing on its bit -->
<circle cx="540" cy="760" r="120" fill="url(#steel)"/>
<circle cx="540" cy="760" r="70" fill="#0B0E14"/>
<circle cx="540" cy="760" r="70" fill="none" stroke="#2A3448" stroke-width="3"/>
<path d="M455 690 A120 120 0 0 1 600 655" stroke="#fff" stroke-opacity=".35" stroke-width="8" fill="none" stroke-linecap="round"/>
<rect x="510" y="870" width="60" height="22" rx="6" fill="url(#steelV)"/>
<rect x="520" y="890" width="40" height="290" fill="url(#steelV)"/>
<path d="M560 1050 L620 1050 L620 1080 L590 1080 L590 1110 L620 1110 L620 1150 L560 1150 Z" fill="url(#steelV)"/>
<line x1="524" y1="895" x2="524" y2="1180" stroke="#fff" stroke-opacity=".45" stroke-width="3"/>
<g transform="translate(540 760)">{BLUE}</g>'''
build=f'''
<!-- three stacked blocks, top one landing -->
<g>
<path d="M330 1060 L540 1010 L750 1060 L540 1110 Z" fill="url(#top)"/>
<path d="M330 1060 L540 1110 L540 1180 L330 1130 Z" fill="url(#front)"/>
<path d="M540 1110 L750 1060 L750 1130 L540 1180 Z" fill="url(#side)"/>
<path d="M370 930 L540 890 L710 930 L540 970 Z" fill="url(#top)"/>
<path d="M370 930 L540 970 L540 1040 L370 1000 Z" fill="url(#front)"/>
<path d="M540 970 L710 930 L710 1000 L540 1040 Z" fill="url(#side)"/>
<path d="M410 770 L540 740 L670 770 L540 800 Z" fill="url(#top)"/>
<path d="M410 770 L540 800 L540 870 L410 840 Z" fill="url(#front)"/>
<path d="M540 800 L670 770 L670 840 L540 870 Z" fill="url(#side)"/>
<path d="M410 770 L540 740 L670 770" stroke="#8DB5FF" stroke-width="2.5" fill="none" filter="url(#glow)"/>
<ellipse cx="540" cy="900" rx="120" ry="12" fill="#397DFF" opacity=".35" filter="url(#b20)"/>
</g>'''
wins=f'''
<!-- trophy -->
<path d="M400 640 L680 640 L670 760 C660 860 600 900 540 905 C480 900 420 860 410 760 Z" fill="url(#steelV)"/>
<ellipse cx="540" cy="640" rx="140" ry="22" fill="#1A2235"/>
<ellipse cx="540" cy="640" rx="140" ry="22" fill="none" stroke="#E9EEF6" stroke-width="4"/>
<path d="M404 680 C330 680 330 800 420 800" stroke="url(#steel)" stroke-width="16" fill="none"/>
<path d="M676 680 C750 680 750 800 660 800" stroke="url(#steel)" stroke-width="16" fill="none"/>
<path d="M440 670 C440 780 470 850 520 880" stroke="#fff" stroke-opacity=".4" stroke-width="7" fill="none" stroke-linecap="round"/>
<rect x="520" y="900" width="40" height="110" fill="url(#steelV)"/>
<path d="M470 1010 L610 1010 L630 1060 L450 1060 Z" fill="url(#steelV)"/>
<rect x="420" y="1060" width="240" height="120" rx="6" fill="#141A28"/>
<rect x="420" y="1060" width="240" height="120" rx="6" fill="none" stroke="#C9D1DE" stroke-opacity=".5" stroke-width="2"/>
<rect x="470" y="1110" width="140" height="3" fill="#8DB5FF" opacity=".7"/>
<g transform="translate(540 760) scale(1.6)">{BLUE}</g>'''
for name,o,sh in [('psychology',psych,90),('the-build',build,220),('wins',wins,140)]:
    open(f'{name}.html','w').write(HEAD.replace('%%','%').replace('%s',o,1).replace('%d',str(sh),1).replace('%s',stars,1))
