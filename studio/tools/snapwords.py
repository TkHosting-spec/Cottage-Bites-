import json, sys, numpy as np, soundfile as sf
W, LINES, VOICE, OUT = sys.argv[1:5]
w=json.load(open(W)); L=json.load(open(LINES))
x,sr=sf.read(VOICE); x=x if x.ndim==1 else x.mean(1)
win=int(0.008*sr); env=np.sqrt(np.convolve(x*x,np.ones(win)/win,'same')); db=20*np.log10(env+1e-9)
hop=int(0.005*sr); dbs=db[::hop]; t=np.arange(len(dbs))*hop/sr
on=[]
below=0
for i in range(1,len(dbs)):
    if dbs[i]<-40: below+=1
    else:
        if below>=6: on.append(t[i])
        below=0
# also energy dips inside connected speech: local minima at least 9 dB under neighbours
for i in range(8,len(dbs)-8):
    if dbs[i]==dbs[i-8:i+9].min() and dbs[i-8:i].max()-dbs[i]>9 and dbs[i+1:i+9].max()-dbs[i]>9 and dbs[i]>-40:
        on.append(t[i]+0.01)
on=np.array(sorted(on))
out=[]
for li,(line,(s,e)) in enumerate(zip(w,L)):
    res=[]; prev=s-0.2
    first=on[(on>=s-0.03)&(on<s+0.5)]
    for k,(word,ws,we) in enumerate(line):
        if k==0:
            st=float(first[0]) if len(first) else s+0.01
        else:
            c=on[(on>ws-0.45)&(on<ws+0.35)&(on>prev+0.07)&(on<e)]
            st=float(c[np.argmin(abs(c-ws))]) if len(c) else max(ws,prev+0.08)
        res.append([word,round(st,3),0]); prev=st
    for k in range(len(res)):
        res[k][2]=round(res[k+1][1] if k+1<len(res) else e,3)
    out.append(res)
json.dump(out,open(OUT,'w'))
for i,l in enumerate(out): print(i+1,' '.join(f'{x[0]}@{x[1]:.2f}' for x in l))
