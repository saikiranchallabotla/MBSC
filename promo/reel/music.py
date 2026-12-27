import numpy as np, wave
SR=44100;D=35;N=SR*D;rng=np.random.default_rng(3)
dry=np.zeros((N+SR*3,2));wet=np.zeros_like(dry);mus=np.zeros_like(dry)
def put(b,t,x,g=1,pan=0,rv=0):
    i=int(t*SR);
    if i<0:return
    x=x[:len(b)-i]*g;s=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.414
    b[i:i+len(x)]+=s;wet[i:i+len(x)]+=s*rv
T=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def lp(x,fc,o=2):
    X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(X/(1+(q/fc)**(2*o)),len(x))
def hp(x,fc):return x-lp(x,fc)
def env(t,d,a=.005,r=.05):return np.minimum(t/a,1)*np.clip((d-t)/r,0,1)
def saw(m,d,fc,det=(0,.08,-.08)):
    t=T(d);x=sum(2*((f(m+k)*t+.3*i)%1)-1 for i,k in enumerate(det))/len(det);return lp(x,fc)
def pluck(m,d=.5):
    t=T(d);w=f(m);return (np.sin(TAU*w*t)+.45*np.sin(TAU*2*w*t)*np.exp(-t*9)+.25*np.sin(TAU*4*w*t)*np.exp(-t*18))*np.exp(-t*6)*env(t,d,.003,.05)
TAU=2*np.pi
def lead(m,d):
    t=T(d);ph=TAU*np.cumsum(f(m)*(1+.006*np.sin(TAU*5.5*t)*np.clip(t*4-.6,0,1)))/SR
    return lp(sum(np.sin(ph*k)/k for k in (1,3,5,7))+.4*np.sin(2*ph),4200)*env(t,d,.012,.07)
def kick():t=T(.32);return np.sin(TAU*(48*t+ 3.2*(1-np.exp(-t*38))))*np.exp(-t*11)
def snare():t=T(.25);return hp(rng.normal(size=len(t)),1400)*np.exp(-t*20)*.55+np.sin(TAU*190*t)*np.exp(-t*26)*.6
def hat(o=0):t=T(.2 if o else .06);return hp(rng.normal(size=len(t)),7500)*np.exp(-t*(16 if o else 70))*.4
def crash():t=T(2.2);return hp(rng.normal(size=len(t)),4500)*np.exp(-t*2.3)*.4
def whoosh(d=.5):t=T(d);n=rng.normal(size=len(t));k=np.sin(np.pi*t/d)**2;return (lp(hp(n,500),2600)*k)*.9
def thud():t=T(.35);return np.sin(TAU*(65*t+1.6*(1-np.exp(-t*30))))*np.exp(-t*12)+lp(rng.normal(size=len(t)),900)*np.exp(-t*30)*.8
def ding(m=88):t=T(1.2);return sum(np.sin(TAU*f(m)*k*t)*np.exp(-t*(4+3*i))/(i+1) for i,k in enumerate((1,2.76,5.4)))
def pop(m=76):t=T(.12);return np.sin(TAU*(f(m)*t+500*t*t))*np.exp(-t*30)
# Intro 0-4 : nervous pizzicato in A minor
for i in range(16):
    t=i*.25;m=[57,64,60,64,57,65,60,65][i%8]
    put(mus,t,pluck(m,.25),.3,-.2,.15);
    if i%2==0:put(mus,t,pluck(m-12,.3),.35,0)
    if i%4==2:put(mus,t,pluck(72+i//4,.2),.25,.3,.2)
for i,t0 in enumerate([.9,1.2,1.5,1.8,2.05,2.3]):
    put(dry,t0,pop(74+i),.45,(-1)**(i+1)*.5)
    tt=T(.3);put(dry,t0+.03,np.sin(TAU*1250*tt)*(np.sin(TAU*24*tt)>0)*env(tt,.3),.07,(-1)**(i+1)*.5)
tt=T(1.2);r=hp(rng.normal(size=len(tt)),1500)*(tt/1.2)**3;put(dry,2.8,r,.28)
for i in range(8):put(mus,3+i*.125,snare(),.12+.05*i)
# Royal-road progression from 4s
ch=[(41,[60,65,69,72]),(43,[59,62,67,71]),(40,[59,64,67,71]),(45,[60,64,69,72])]
end=33
for b in range(15):
    t0=4+b*1.0*2
    if t0>=34:break
    root,v=ch[b%4]
    if b==13: root,v=41,[60,65,69,72]
    if b==14: root,v=48,[60,64,67,72]
    full=b<14
    for k,m in enumerate(v):put(mus,t0,saw(m,2 if full else 3,1900)*env(T(2 if full else 3),2 if full else 3,.02,.12 if full else 2.4),.085,(k-1.5)*.4,.25)
    if full:
        for e in range(8):put(mus,t0+e*.25,saw(root-(0 if e%4!=3 else -12),.23,700,(0,.04))*env(T(.23),.23),.36)
        for q in range(4):put(mus,t0+q*.5,kick(),.85)
        for q in (1,3):put(mus,t0+q*.5,snare(),.42,0,.12)
        for e in range(8):put(mus,t0+e*.25,hat(e%2),.32,.25)
        for s in range(16):put(mus,t0+s*.125,pluck(v[[0,2,1,3,2,1,3,2][s%8]]+12,.22),.1,-.45,.2)
    else:
        put(mus,t0,kick(),.9);put(mus,t0,saw(36,3,600)*env(T(3),3,.01,2.4),.4)
# melody (beats at .5s): original hook over the 4 chords
A=[(0,76,.75),(.75,77,.25),(1,79,.5),(1.5,81,.5),(2,79,.75),(2.75,74,.25),(3,74,.5),(3.5,76,.5),(4,76,.5),(4.5,79,.5),(5,71,.75),(5.75,72,.25),(6,72,1),(7,76,.5),(7.5,74,.5)]
B=[(0,81,.5),(.5,79,.5),(1,77,.5),(1.5,81,.5),(2,83,.75),(2.75,79,.25),(3,79,1),(4,79,.5),(4.5,76,.5),(5,83,.5),(5.5,79,.5),(6,81,1.5),(7.5,83,.5)]
for t0,M in ((6,None),(4,A),(12,B),(20,A),(28,B[:7])):
    if M is None:continue
    for (o,m,d) in M:
        t=t0+o
        if t<34:put(mus,t,lead(m,d*.96),.13,.08,.35)
put(mus,32,lead(84,.9),.12,0,.4);
for i,m in enumerate([72,76,79,84,88]):put(mus,32+i*.07,pluck(m,1.4),.22,(i-2)*.3,.5)
for t in (4,12,20,26,30,32):put(mus,t,crash(),.4,.1,.1)
# sfx
for t in (6,10,14,20,26,30):put(dry,t-.27,whoosh(),.42,0,.1)
put(dry,4,thud(),.9);put(dry,4.55,ding(91),.25,.3,.4)
for i in range(4):put(dry,7.7+i*.14,pop(79+i*2),.35)
put(dry,12.35,thud(),.6)
for x in [.0,.35,.85,1.25,1.85,2.3,2.7,3.9,4.75,5.15]:put(dry,14+x+.16,thud(),.45,0,.05)
put(dry,17.9,whoosh(.8),.35)
put(dry,21.65,ding(86),.3,0,.3);put(dry,23,whoosh(.6),.45)
for i in range(6):put(dry,23.4+i*.08,ding(84+[0,4,7,12,16,19][i]),.09,(i-3)*.2,.4)
for i in range(6):put(dry,26.3+i*.09,ding(84+[0,4,7,12,16,19][i]),.09,(i-3)*.2,.4)
put(dry,31.6,pop(84),.5);put(dry,31.62,ding(91),.18,0,.4)
# reverb
L=int(1.6*SR);tt=np.arange(L)/SR;out=mus*.8+dry
n=len(out)+L
for k in (0,1):
    ir=lp(rng.normal(size=L),5000)*np.exp(-tt*4.2);ir/=np.sqrt((ir**2).sum())
    out[:,k]+=.45*np.fft.irfft(np.fft.rfft(wet[:,k],n)*np.fft.rfft(ir,n),n)[:len(out)]
out=out[:N];out=np.tanh(out*1.15/np.percentile(np.abs(out),99.7)*.75)*.9
out[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR))[:,None]
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32000).astype('<i2').tobytes());w.close()
r=[np.sqrt((out[i*SR:(i+1)*SR]**2).mean()) for i in range(D)];print(np.round(r,2))
