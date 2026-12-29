import math
# Concept: a structured week planner standing on the stage beside an analogue clock.
# The week is full and tidy; the clock's blue second hand carries our light. Hook: the week has a plan, does the hour?
FLOOR=1090
days='MON TUE WED THU FRI SAT SUN'.split()
fill=[[1,1,0,1],[1,0,1,1],[1,1,1,0],[0,1,1,1],[1,1,0,1],[1,0,0,0],[0,1,0,0]]
cols=''
for i,(d,f) in enumerate(zip(days,fill)):
    x=24+i*78
    cols+=f'<div style="position:absolute;left:{x}px;top:84px;width:70px;font-size:12px;font-weight:600;letter-spacing:2px;color:{"#397DFF" if i==2 else "#4A5670"}">{d}</div>'
    cols+=f'<div style="position:absolute;left:{x}px;top:108px;width:66px;height:1px;background:#C9D1DE"></div>'
    for j,on in enumerate(f):
        y=124+j*62
        if on:
            c='#397DFF' if (i==2 and j==0) else '#171D29'
            op='1' if (i==2 and j==0) else ('.85' if j%2==0 else '.55')
            w=[58,44,52,38][(i+j)%4]
            cols+=f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:8px;border-radius:4px;background:{c};opacity:{op}"></div>'
            cols+=f'<div style="position:absolute;left:{x}px;top:{y+16}px;width:{w-18}px;height:5px;border-radius:3px;background:#4A5670;opacity:.35"></div>'
        cols+=f'<div style="position:absolute;left:{x}px;top:{y+44}px;width:66px;height:1px;background:#C9D1DE;opacity:.6"></div>'
planner=f'''<div class="refl" style="position:absolute;left:40px;top:{FLOOR-470}px;width:580px;height:420px;transform:perspective(1600px) rotateY(22deg) scale(1.08);transform-origin:0% 100%;filter:blur(1.4px) brightness(.82)">
 <div style="position:absolute;inset:0;border-radius:14px;background:linear-gradient(160deg,#F1F4F9,#E9EEF6 45%,#C9D1DE);box-shadow:0 50px 90px rgba(0,0,0,.6),inset 0 1px 0 #fff">
  <div style="position:absolute;left:24px;top:26px;font-size:13px;font-weight:600;letter-spacing:5px;color:#171D29">WEEK 03</div>
  <div style="position:absolute;right:24px;top:26px;font-size:13px;font-weight:500;letter-spacing:3px;color:#8C97AB">JAN 18 – 24</div>
  <div style="position:absolute;left:24px;right:24px;top:56px;height:2px;background:#171D29"></div>
  {cols}
 </div>
 <div style="position:absolute;left:-4px;right:-4px;top:-14px;height:20px;border-radius:6px;background:linear-gradient(180deg,#4A5670,#171D29);box-shadow:0 4px 8px rgba(0,0,0,.5)"></div>
</div>'''
# clock
R=236; CX,CY=720,FLOOR-R-40
ticks=''
for k in range(60):
    a=math.radians(k*6); L=22 if k%5==0 else 9; w=4 if k%5==0 else 1.6
    x1=CX+math.sin(a)*(R-18); y1=CY-math.cos(a)*(R-18); x2=CX+math.sin(a)*(R-18-L); y2=CY-math.cos(a)*(R-18-L)
    ticks+=f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="#171D29" stroke-width="{w}" stroke-linecap="round"/>'
def hand(deg,length,w,col,tail=0):
    a=math.radians(deg); return f'<line x1="{CX-math.sin(a)*tail:.1f}" y1="{CY+math.cos(a)*tail:.1f}" x2="{CX+math.sin(a)*length:.1f}" y2="{CY-math.cos(a)*length:.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>'
SEC=62
sx,sy=CX+math.sin(math.radians(SEC))*(R-30),CY-math.cos(math.radians(SEC))*(R-30)
clock=f'''<svg class="refl" width="1080" height="{FLOOR}" style="position:absolute;left:0;top:0">
<defs><linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1F4F9"/><stop offset=".45" stop-color="#8C97AB"/><stop offset="1" stop-color="#2A3448"/></linearGradient>
<radialGradient id="face" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#F4F6FA"/><stop offset=".7" stop-color="#E9EEF6"/><stop offset="1" stop-color="#C9D1DE"/></radialGradient>
<filter id="csh" x="-40%" y="-40%" width="180%" height="200%"><feDropShadow dx="22" dy="34" stdDeviation="26" flood-color="#000" flood-opacity=".6"/></filter></defs>
<rect x="{CX-70}" y="{FLOOR-20}" width="140" height="20" rx="6" fill="url(#rim)"/>
<rect x="{CX-10}" y="{CY+R-4}" width="20" height="{FLOOR-20-(CY+R-4)}" fill="#4A5670"/>
<circle cx="{CX}" cy="{CY}" r="{R}" fill="url(#rim)" filter="url(#csh)"/>
<circle cx="{CX}" cy="{CY}" r="{R-12}" fill="url(#face)"/>
{ticks}
{hand(210,R-84,9,"#171D29",14)}{hand(0,R-40,6,"#171D29",18)}{hand(SEC,R-30,2.4,"#397DFF",26)}
<circle cx="{CX}" cy="{CY}" r="9" fill="#171D29"/><circle cx="{CX}" cy="{CY}" r="4" fill="#397DFF"/>
<path d="M {CX-R+40} {CY-40} A {R-40} {R-40} 0 0 1 {CX+40} {CY-R+40}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/><circle cx="{CX}" cy="{CY}" r="{R-12}" fill="none" stroke="#0B0E14" stroke-opacity=".25" stroke-width="10"/><circle cx="{CX}" cy="{CY}" r="{R+1}" fill="none" stroke="#8DB5FF" stroke-opacity=".5" stroke-width="2"/>
</svg>'''
Sz=1.15
light=f'''<svg width="1080" height="1350" style="position:absolute;left:0;top:0;pointer-events:none">
<defs><radialGradient id="lth"><stop offset="0" stop-color="#8DB5FF" stop-opacity=".55"/><stop offset=".3" stop-color="#397DFF" stop-opacity=".2"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient>
<radialGradient id="ltc"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#DCE8FF" stop-opacity=".9"/><stop offset="1" stop-color="#8DB5FF" stop-opacity="0"/></radialGradient></defs>
<path d="M {CX+math.sin(math.radians(SEC-75))*(R-30):.1f} {CY-math.cos(math.radians(SEC-75))*(R-30):.1f} A {R-30} {R-30} 0 0 1 {sx:.1f} {sy:.1f}" fill="none" stroke="#397DFF" stroke-opacity=".45" stroke-width="18" stroke-linecap="round"/>
<path d="M {CX+math.sin(math.radians(SEC-75))*(R-30):.1f} {CY-math.cos(math.radians(SEC-75))*(R-30):.1f} A {R-30} {R-30} 0 0 1 {sx:.1f} {sy:.1f}" fill="none" stroke="#DCE8FF" stroke-opacity=".85" stroke-width="4" stroke-linecap="round"/>
<circle cx="{sx:.1f}" cy="{sy:.1f}" r="{230*Sz}" fill="url(#lth)" opacity=".32"/><circle cx="{sx:.1f}" cy="{sy:.1f}" r="{62*Sz}" fill="url(#lth)"/><circle cx="{sx:.1f}" cy="{sy:.1f}" r="{20*Sz}" fill="url(#ltc)"/>
<path transform="translate({sx:.1f} {sy:.1f}) scale({Sz})" d="M0,-26 C1.6,-7 7,-1.6 26,0 C7,1.6 1.6,7 0,26 C-1.6,7 -7,1.6 -26,0 C-7,-1.6 -1.6,-7 0,-26 Z" fill="#EEF4FF"/></svg>'''
html=f'''<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{{font-family:IT;src:url(inter-tight-latin-300-normal.woff2);font-weight:300}}
@font-face{{font-family:IT;src:url(inter-tight-latin-500-normal.woff2);font-weight:500}}
@font-face{{font-family:IT;src:url(inter-tight-latin-600-normal.woff2);font-weight:600}}
html,body{{margin:0;width:1080px;height:1350px;overflow:hidden;background:#090B10;font-family:IT}}
.refl{{-webkit-box-reflect:below 0 linear-gradient(transparent 78%, rgba(255,255,255,.16))}}
</style></head><body>
<div style="position:absolute;inset:0;background:url(sky.jpg) center/cover"></div>
<div style="position:absolute;left:-200px;top:-300px;width:900px;height:1700px;transform:rotate(-30deg);transform-origin:50% 0;background:linear-gradient(90deg,rgba(233,238,246,0),rgba(233,238,246,.06) 45%,rgba(233,238,246,.06) 55%,rgba(233,238,246,0));filter:blur(30px)"></div>
<div style="position:absolute;left:0;right:0;top:{FLOOR}px;bottom:0;background:linear-gradient(180deg,rgba(23,29,41,.9),rgba(9,11,16,.97))"></div>
<div style="position:absolute;left:0;right:0;top:{FLOOR}px;height:1px;background:linear-gradient(90deg,rgba(201,209,222,0),rgba(201,209,222,.4) 25%,rgba(201,209,222,.4) 75%,rgba(201,209,222,0))"></div>
<div style="position:absolute;left:60px;top:{FLOOR-40}px;width:960px;height:120px;border-radius:50%;background:radial-gradient(closest-side,rgba(233,238,246,.10),rgba(233,238,246,0))"></div>
{planner}<div style="position:absolute;left:{CX-R-140}px;top:{CY-R-140}px;width:{2*R+280}px;height:{2*R+280}px;border-radius:50%;background:radial-gradient(closest-side,rgba(57,125,255,.28),rgba(57,125,255,.08) 60%,rgba(57,125,255,0))"></div>{clock}{light}
<div style="position:absolute;left:300px;top:{FLOOR-520}px;width:500px;height:520px;border-radius:50%;background:radial-gradient(closest-side,rgba(57,125,255,.12),rgba(57,125,255,0))"></div>
<div style="position:absolute;left:0;right:0;top:0;height:300px;background:linear-gradient(180deg,rgba(9,11,16,.8),rgba(9,11,16,0))"></div>
<div style="position:absolute;left:80px;top:96px;font-weight:600;font-size:86px;line-height:1.02;letter-spacing:-2.4px;color:#E9EEF6">Your week has a plan.<br><span style="color:#397DFF">Does your hour?</span></div>
<div style="position:absolute;left:900px;top:1170px;width:130px;height:130px;border-radius:50%;background:radial-gradient(closest-side,rgba(141,181,255,.14),rgba(141,181,255,0));filter:blur(10px)"></div>
<div style="position:absolute;left:30px;top:560px;width:80px;height:80px;border-radius:50%;background:radial-gradient(closest-side,rgba(217,227,242,.10),rgba(217,227,242,0));filter:blur(8px)"></div>
<div style="position:absolute;left:84px;top:1232px;width:46px;height:46px"><img src="crown.png" style="width:46px;height:46px;object-fit:contain;opacity:.92"></div>
<div style="position:absolute;left:144px;top:1260px;font-size:15px;font-weight:500;letter-spacing:6.5px;color:#9AA6BA;white-space:nowrap">MILLIONAIRE HABITS OS</div>
<div style="position:absolute;inset:0;background:radial-gradient(ellipse 95% 85% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,.6) 100%)"></div>
</body></html>'''
open('index.html','w').write(html)
