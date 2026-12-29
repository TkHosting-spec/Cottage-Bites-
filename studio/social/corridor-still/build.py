import math, sys
VX,VY,F=540,600,560
def P(x,y,z): return (VX+x/z*F, VY+y/z*F)
pts=lambda L:' '.join(f'{x:.1f},{y:.1f}' for x,y in L)
def poly(L,**a):
    at=' '.join(f'{k.replace("_","-")}="{v}"' for k,v in a.items())
    return f'<polygon points="{pts(L)}" {at}/>'
YF,YC=1.0,-1.25; Z0,Z1=0.62,7.0
o=[]
ceil=[P(-1,YC,Z0),P(1,YC,Z0),P(1,YC,Z1),P(-1,YC,Z1)]
o.append(f'<image href="sky.jpg" x="0" y="-400" width="1080" height="1350" preserveAspectRatio="xMidYMid slice" clip-path="url(#cc)"/>')
o.append(poly(ceil,fill="url(#ceilfade)"))
o.append(poly([P(-1,YF,Z0),P(1,YF,Z0),P(1,YF,Z1),P(-1,YF,Z1)],fill="url(#floorg)"))
o.append(poly([P(-1,YC,Z0),P(-1,YF,Z0),P(-1,YF,Z1),P(-1,YC,Z1)],fill="url(#lwg)"))
o.append(poly([P(1,YC,Z0),P(1,YF,Z0),P(1,YF,Z1),P(1,YC,Z1)],fill="url(#rwg)"))
o.append(poly([P(-1,YC,Z1),P(1,YC,Z1),P(1,YF,Z1),P(-1,YF,Z1)],fill="#0B0E14"))
for z in [1.0,1.35,1.8,2.35,3.0,3.8,4.8,6.0]:
    a,b=P(-1,YC,z),P(1,YC,z); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#2A3448" stroke-width="{max(1,5/z):.1f}"/>')
    a,b=P(-1,YF,z),P(1,YF,z); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="rgba(201,209,222,.05)" stroke-width="1"/>')
a,b=P(0,YC,Z0),P(0,YC,Z1); o.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#2A3448" stroke-width="3"/>')
DT=-0.72; DW=0.55
doors=[1.35,2.05,2.75,3.45,4.15,4.85,5.55]; OPEN=1
def door(xs,z0,op):
    z1=z0+DW
    s=poly([P(xs,DT-0.04,z0-0.03),P(xs,YF,z0-0.03),P(xs,YF,z1+0.03),P(xs,DT-0.04,z1+0.03)],fill="#4A5670",opacity=op)
    s+=poly([P(xs,DT,z0),P(xs,YF,z0),P(xs,YF,z1),P(xs,DT,z1)],fill="url(#doorg)",opacity=op)
    h=P(xs,0.05,z0+0.08); s+=f'<circle cx="{h[0]:.1f}" cy="{h[1]:.1f}" r="{max(1.5,7/z0):.1f}" fill="#C9D1DE" opacity="{op}"/>'
    return s
for z in doors: o.append(door(-1,z,'.2'))
for i,z in enumerate(doors):
    if i!=OPEN: o.append(door(1,z,'1'))
z0=doors[OPEN]; z1=z0+DW
o.append(poly([P(1,DT-0.04,z0-0.03),P(1,YF,z0-0.03),P(1,YF,z1+0.03),P(1,DT-0.04,z1+0.03)],fill="#8C97AB"))
gap=[P(1,DT,z0),P(1,YF,z0),P(1,YF,z1),P(1,DT,z1)]
o.append(poly(gap,fill="url(#inside)"))
ang=0.85; ex,ez=1+DW*math.sin(ang), z1-DW*math.cos(ang)
o.append(f'<g clip-path="url(#gapc)">'+poly([P(1,DT,z1),P(1,YF,z1),P(ex,YF,ez),P(ex,DT,ez)],fill="url(#panelg)")+'</g>')
o.append(poly(gap,fill="#FFFFFF",opacity=".85",filter="url(#bloom)"))
o.append(poly(gap,fill="#8DB5FF",opacity=".35",filter="url(#bloom2)"))
# light thrown out onto the floor: the door's own shape, stretched toward us
sp=[P(1,YF,z0),P(1,YF,z1),P(0.2,YF,z1-0.4),P(0.05,YF,z0-0.55)]
o.append(poly(sp,fill="url(#spill)",filter="url(#soft)"))
o.append(poly([P(-1,DT,z0),P(-1,YF,z0),P(-1,YF,z1),P(-1,DT,z1)],fill="#E9EEF6",opacity=".2",filter="url(#soft)"))
# --- glossy floor reflection of the walls, doors and light
import re as _re
def mirror(svg):
    # true floor mirror for points on the side walls (|x|=1): depth from screen x, then reflect y about the floor at that depth
    def fx(m):
        out=[]
        for q in m.group(1).split():
            x,y=map(float,q.split(','))
            dz=abs(x-VX); z=F/dz if dz>1 else 50
            out.append(f"{x:.1f},{2*VY+2*YF*F/z-y:.1f}")
        return 'points="'+' '.join(out)+'"'
    return _re.sub(r'points="([^"]+)"',fx,svg)
keys=('url(#doorg)','#4A5670"','url(#inside)','#8C97AB"','#FFFFFF",opacity')
refl=''.join(e for e in o if e.startswith('<polygon') and any(k.replace('",opacity','"') in e for k in keys) and 'opacity=".2"' not in e)
o.insert(6,'<g opacity=".13" filter="url(#rsoft)" clip-path="url(#floorc)">'+mirror(refl)+'</g>')
# --- our light: waiting in the open doorway, its trail coming down the corridor toward it
LX,LY=P(0.86,0.25,z0+DW*0.55)
tr=[]
for i in range(30):
    t=i/29
    x=LX-(1-t)*0-t*330+math.sin(t*3)*14; y=LY+t*150-math.sin(t*math.pi)*40
    tr.append((x,y))
Sz=1.05; segs=''
for i in range(len(tr)-1):
    (x0,y0),(x1,y1)=tr[i],tr[i+1]; k=1-i/(len(tr)-1)
    segs+=f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#397DFF" stroke-opacity="{.35*k:.3f}" stroke-width="{22*Sz*k+2:.1f}" stroke-linecap="round"/><line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#DCE8FF" stroke-opacity="{.85*k:.3f}" stroke-width="{6*Sz*k+.8:.1f}" stroke-linecap="round"/>'
o.append(f'<circle cx="{LX:.1f}" cy="{LY:.1f}" r="{230*Sz}" fill="url(#lth)" opacity=".32"/>{segs}<circle cx="{LX:.1f}" cy="{LY:.1f}" r="{62*Sz}" fill="url(#lth)"/><circle cx="{LX:.1f}" cy="{LY:.1f}" r="{20*Sz}" fill="url(#ltc)"/><path transform="translate({LX:.1f} {LY:.1f}) scale({Sz})" d="M0,-26 C1.6,-7 7,-1.6 26,0 C7,1.6 1.6,7 0,26 C-1.6,7 -7,1.6 -26,0 C-7,-1.6 -1.6,-7 0,-26 Z" fill="#EEF4FF"/>')
# glass sheen streaks on the left wall
for zz in (1.1,1.9,3.1):
    a,b,c,d=P(-1,YC,zz),P(-1,YC,zz+0.25),P(-1,YF,zz+0.05),P(-1,YF,zz-0.2)
    o.append(poly([a,b,c,d],fill="#D9E3F2",opacity=".035"))
# foreground motes
o.append('<circle cx="930" cy="1080" r="70" fill="url(#mote)" filter="url(#mb)"/><circle cx="140" cy="420" r="46" fill="url(#mote)" filter="url(#mb)"/><circle cx="760" cy="930" r="18" fill="url(#mote)" filter="url(#ms)"/>')
defs=f'''<clipPath id="floorc"><polygon points="{pts([P(-1,YF,Z0),P(1,YF,Z0),P(1,YF,Z1),P(-1,YF,Z1)])}"/></clipPath>
<filter id="rsoft"><feGaussianBlur stdDeviation="4"/></filter><filter id="mb"><feGaussianBlur stdDeviation="14"/></filter><filter id="ms"><feGaussianBlur stdDeviation="4"/></filter>
<radialGradient id="mote"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".35"/><stop offset="1" stop-color="#8DB5FF" stop-opacity="0"/></radialGradient>
<radialGradient id="lth"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".55"/><stop offset=".3" stop-color="#397DFF" stop-opacity=".2"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
<radialGradient id="ltc"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#DCE8FF" stop-opacity=".9"/><stop offset="1" stop-color="#8DB5FF" stop-opacity="0"/></radialGradient>
<clipPath id="cc"><polygon points="{pts(ceil)}"/></clipPath><clipPath id="gapc"><polygon points="{pts(gap)}"/></clipPath>
<linearGradient id="ceilfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090B10" stop-opacity="0"/><stop offset="1" stop-color="#090B10" stop-opacity=".55"/></linearGradient>
<linearGradient id="floorg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#121722"/><stop offset="1" stop-color="#090B10"/></linearGradient>
<linearGradient id="lwg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1A2130"/><stop offset="1" stop-color="#0B0E14"/></linearGradient>
<linearGradient id="rwg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#151A25"/><stop offset="1" stop-color="#0B0E14"/></linearGradient>
<linearGradient id="doorg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1E2534"/><stop offset="1" stop-color="#121722"/></linearGradient>
<linearGradient id="panelg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4A5670"/><stop offset="1" stop-color="#8C97AB"/></linearGradient>
<linearGradient id="inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#E9EEF6"/><stop offset="1" stop-color="#8DB5FF"/></linearGradient>
<linearGradient id="spill" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9EEF6" stop-opacity=".38"/><stop offset="1" stop-color="#8DB5FF" stop-opacity="0"/></linearGradient>
<filter id="bloom" x="-200%" y="-60%" width="500%" height="220%"><feGaussianBlur stdDeviation="30"/></filter><filter id="bloom2" x="-600%" y="-150%" width="1300%" height="400%"><feGaussianBlur stdDeviation="90"/></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>'''
html=f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:IT;src:url(inter-tight-latin-500-normal.woff2);font-weight:500}}@font-face{{font-family:IT;src:url(inter-tight-latin-600-normal.woff2);font-weight:600}}
html,body{{margin:0;width:1080px;height:1350px;overflow:hidden;background:#090B10}}</style></head><body>
<svg width="1080" height="1350" style="position:absolute;inset:0"><defs>{defs}</defs>{''.join(o)}</svg>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 80% 75% at 55% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.72) 100%)"></div>
<div style="position:absolute;left:0;right:0;top:0;height:330px;background:linear-gradient(180deg,rgba(9,11,16,.85),rgba(9,11,16,0))"></div>
<div style="position:absolute;left:0;right:0;top:92px;text-align:center;font-family:IT;font-weight:600;font-size:66px;line-height:1.08;letter-spacing:-1.5px;color:#E9EEF6">Every door looks the same.<br><span style="color:#397DFF">Only one is open.</span></div>
<div style="position:absolute;left:84px;top:1232px;width:46px;height:46px"><img src="crown.png" style="width:46px;height:46px;object-fit:contain;opacity:.92"></div>
<div style="position:absolute;left:144px;top:1260px;font-family:IT;font-size:15px;font-weight:500;letter-spacing:6.5px;color:#9AA6BA;white-space:nowrap">MILLIONAIRE HABITS OS</div>
</body></html>'''
open(sys.argv[1],'w').write(html)
