import math
VX,VY,F=540,610,480
def P(X,Y,z): return (VX+X*F/z, VY-Y*F/z)
def poly(pts,**a):
    d=' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)
    at=' '.join(f'{k.replace("_","-")}="{v}"' for k,v in a.items())
    return f'<polygon points="{d}" {at}/>'
FL,CE=-1.15,1.0; ZN,ZF=0.42,8.0
o=[]
# glass walls: tinted panes, the night sky shows through, clearer near the camera
for X in(-1,1):
    o.append(poly([P(X,CE,ZN),P(X,CE,ZF),P(X,FL,ZF),P(X,FL,ZN)],fill=f"url(#wall{'L' if X<0 else 'R'})"))
o.append(poly([P(-1,CE,ZN),P(1,CE,ZN),P(1,CE,ZF),P(-1,CE,ZF)],fill="url(#ceil)"))
o.append(poly([P(-1,FL,ZN),P(1,FL,ZN),P(1,FL,ZF),P(-1,FL,ZF)],fill="url(#floor)"))
o.append(poly([P(-1,CE,ZF),P(1,CE,ZF),P(1,FL,ZF),P(-1,FL,ZF)],fill="rgba(11,14,20,.35)",stroke="rgba(201,209,222,.20)",stroke_width="1"))
for X in(-0.5,0,0.5):
    a,b=P(X,FL,ZN),P(X,FL,ZF); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="rgba(201,209,222,.045)"/>')
for z in(0.8,1.3,2.0,3.0,4.4,6.2):
    a,b=P(-1,FL,z),P(1,FL,z); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="rgba(201,209,222,.035)"/>')
    a,b=P(-1,CE,z),P(1,CE,z); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="rgba(201,209,222,.05)"/>')
DH=0.5; DW=0.75
bays=[0.9,1.85,2.8,3.75,4.7,5.65,6.6]
for X in(-1,1):
    for z0 in bays:
        for z in(z0-0.12,z0+DW+0.12):
            a,b=P(X,CE,z),P(X,FL,z); w=max(.5,2.6/z)
            o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="rgba(201,209,222,{.08+.10/z:.3f})" stroke-width="{w:.2f}"/>')
    for Y in(CE,FL):
        a,b=P(X,Y,ZN),P(X,Y,ZF); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="rgba(201,209,222,.16)" stroke-width="1.2"/>')
OPEN=(-1,1.85)
glow=None
for X in(-1,1):
    for z0 in bays:
        z1=z0+DW
        q=[P(X,DH,z0),P(X,DH,z1),P(X,FL,z1),P(X,FL,z0)]
        if (X,z0)==OPEN:
            o.append(poly(q,fill="url(#lit)"))
            ang=math.radians(48); s=1 if X<0 else -1
            ex,ez=X+DW*math.sin(ang)*s, z1-DW*math.cos(ang)
            o.append(poly([P(ex,DH,ez),P(X,DH,z1),P(X,FL,z1),P(ex,FL,ez)],fill="#151A25",stroke="rgba(217,227,242,.35)",stroke_width="1.2"))
            sp=[P(X,FL,z0),P(X,FL,z1),P(1,FL,z1+0.7),P(1,FL,z0-0.25)]
            o.append(poly(sp,fill="url(#spill)",filter="url(#b14)"));o.append(poly([P(X,FL,z0+.05),P(X,FL,z1-.05),P(0.6,FL,z1+0.35),P(0.6,FL,z0+0.1)],fill="rgba(217,227,242,.22)",filter="url(#b6)"))
            o.append(poly([P(1,DH,z0),P(1,DH,z1),P(1,FL,z1),P(1,FL,z0)],fill="rgba(141,181,255,.22)",filter="url(#b14)"))
            o.append(poly([P(X,CE,z0+.1),P(X,CE,z1-.1),P(0.2,CE,z1+0.4),P(0.1,CE,z0)],fill="rgba(141,181,255,.05)",filter="url(#b14)"))
            glow=P(X,-0.3,(z0+z1)/2)
        else:
            o.append(poly(q,fill="url(#door)",stroke="rgba(201,209,222,.26)",stroke_width=f"{max(.6,2.2/z0):.2f}"))
            o.append(poly([P(X,DH-.08,z0+.08),P(X,DH-.08,z1-.08),P(X,FL+.08,z1-.08),P(X,FL+.08,z0+.08)],fill="none",stroke="rgba(201,209,222,.08)",stroke_width=f"{max(.5,1.4/z0):.2f}"))
            hx,hy=P(X,-0.32,z0+0.08 if X<0 else z0+0.08)
            o.append(f'<circle cx="{hx:.1f}" cy="{hy:.1f}" r="{max(1.2,4/z0):.1f}" fill="#8C97AB"/>')
gx,gy=glow
svg=f'''<svg width="1080" height="1350" style="position:absolute;inset:0"><defs>
<linearGradient id="wallL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B0E14" stop-opacity=".10"/><stop offset=".55" stop-color="#0B0E14" stop-opacity=".55"/><stop offset="1" stop-color="#0B0E14" stop-opacity=".9"/></linearGradient>
<linearGradient id="wallR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#0B0E14" stop-opacity=".10"/><stop offset=".55" stop-color="#0B0E14" stop-opacity=".55"/><stop offset="1" stop-color="#0B0E14" stop-opacity=".9"/></linearGradient>
<linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B0E14" stop-opacity=".05"/><stop offset=".7" stop-color="#0B0E14" stop-opacity=".6"/><stop offset="1" stop-color="#0B0E14" stop-opacity=".9"/></linearGradient>
<linearGradient id="floor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#07090D"/><stop offset="1" stop-color="#141924"/></linearGradient>
<linearGradient id="lit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#D9E3F2"/><stop offset="1" stop-color="#8DB5FF"/></linearGradient>
<linearGradient id="spill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".7"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></linearGradient>
<linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2030"/><stop offset="1" stop-color="#0B0E14"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".42"/><stop offset=".5" stop-color="#397DFF" stop-opacity=".08"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
<filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="b14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>{"".join(o)}
<circle cx="{gx:.1f}" cy="{gy:.1f}" r="420" fill="url(#halo)"/></svg>'''
html=f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:IT;src:url(inter-tight-latin-500-normal.woff2);font-weight:500}}
html,body{{margin:0;width:1080px;height:1350px;overflow:hidden;background:#090B10}}</style></head><body>
<div style="position:absolute;inset:0;background:url(sky.jpg) center/cover"></div>
{svg}
<div style="position:absolute;left:84px;top:1232px;width:46px;height:46px"><img src="crown.png" style="width:46px;height:46px;object-fit:contain;opacity:.92"></div>
<div style="position:absolute;left:144px;top:1260px;font-family:IT;font-size:15px;font-weight:500;letter-spacing:6.5px;color:#9AA6BA;white-space:nowrap">MILLIONAIRE HABITS OS</div>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 80% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)"></div>
</body></html>'''
open('index.html','w').write(html)
