"""Musik zum Rundgang, ohne fremde Aufnahmen: gezupfter Bass, Spieluhr und leise Besen, je Abschnitt anders besetzt.
python3 video/tour/music.py Ziel.wav"""
import sys,wave
import numpy as np
SR=44100; BPM=104; BEAT=60/BPM; SECONDS=182; rng=np.random.default_rng(11)
out=np.zeros((int((SECONDS+6)*SR),2))
def hz(note): return 440*2**((note-69)/12)
def put(sound,at,gain=1,pan=0):
    i=int(at*SR); n=min(len(sound),len(out)-i)
    if i<0 or n<=0: return
    out[i:i+n,0]+=sound[:n]*gain*np.cos((pan+1)*np.pi/4); out[i:i+n,1]+=sound[:n]*gain*np.sin((pan+1)*np.pi/4)
memo={}
def pluck(note,sec=1.1,bright=.5): # gezupfte Saite nach Karplus und Strong
    key=('p',note,sec,bright)
    if key not in memo:
        n=int(SR/hz(note)); x=rng.uniform(-1,1,n)
        for _ in range(int(6*(1-bright))+1): x=(x+np.roll(x,1))/2
        rows=[]; 
        for _ in range(int(sec*SR/n)+1): rows.append(x); x=.996*(.5*x+.5*np.roll(x,1))
        y=np.concatenate(rows)[:int(sec*SR)]; y*=np.minimum(1,np.arange(len(y))/60)*np.minimum(1,np.arange(len(y))[::-1]/2000); memo[key]=y/abs(y).max()
    return memo[key]
def bell(note,sec=1.8): # Spieluhr
    key=('b',note,sec)
    if key not in memo:
        t=np.arange(int(sec*SR))/SR; f=hz(note); y=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*d) for r,a,d in ((1,1,3.2),(2.0,.35,5),(3.01,.16,8),(5.4,.07,16)) if f*r<18000)
        memo[key]=y*np.minimum(1,t/.003)*np.minimum(1,np.arange(len(t))[::-1]/3000)
    return memo[key]
def wood(note,sec=.45): # Marimba
    key=('w',note)
    if key not in memo:
        t=np.arange(int(sec*SR))/SR; f=hz(note); memo[key]=(np.sin(2*np.pi*f*t)*np.exp(-t*9)+.3*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*28))*np.minimum(1,t/.002)*np.minimum(1,np.arange(len(t))[::-1]/2000)
    return memo[key]
def pad(notes,sec): # weiche Fläche für die Nacht
    t=np.arange(int(sec*SR))/SR; y=sum(np.sin(2*np.pi*hz(n)*(1+d)*t+i) for i,n in enumerate(notes) for d in (-.0015,.0015)); return y/len(notes)/2*np.minimum(1,t/1.2)*np.minimum(1,np.clip((sec-t)/1.5,0,1))
def hiss(sec,lo,decay):
    n=int(sec*SR); f=np.fft.rfftfreq(n,1/SR); y=np.fft.irfft(np.fft.rfft(rng.standard_normal(n))/(1+(lo/np.maximum(f,1))**6)/(1+(f/11000)**4),n); return y/abs(y).max()*np.exp(-np.arange(n)/SR*decay)
BRUSH,TAP=hiss(.16,3500,26),hiss(.07,1500,60)
# a-Moll mit Augenzwinkern: Grundton, Dreiklang
CH={'Am':(45,(57,60,64)),'Dm':(50,(57,62,65)),'E':(40,(56,59,64)),'F':(41,(57,60,65)),'C':(48,(55,60,64)),'G':(43,(55,59,62)),'Bb':(46,(58,62,65))}
SONG={'mystery':['Am','Am','F','E'],'walk':['Am','Dm','G','C','F','Dm','E','Am'],'bright':['C','G','Am','F','C','G','F','C'],'quiz':['Dm','Am','E','Am','Dm','Am','Bb','E'],'night':['F','C','Dm','Am','Bb','F','E','E']}
# Melodien als (Schlag, Ton) über zwei Takte, verschoben auf die Töne des Akkords
TUNES=[[(0,2),(1,1),(1.5,2),(2,3),(3,1)],[(0,3),(.5,2),(1,1),(2,2),(3,0)],[(0,0),(1,2),(1.5,3),(2.5,2),(3,1)],[(0,2),(2,1),(3,2),(3.5,3)]]
def scale(chord,i): notes=CH[chord][1]; return notes[i%3]+12*(i//3)+12
def section(kind,start,end,lead='bell',drums=True,full=1):
    bar=4*BEAT; n=int(np.ceil((end-start)/bar))
    for b in range(n):
        at=start+b*bar; chord=SONG[kind][b%len(SONG[kind])]; root,notes=CH[chord]
        if at+bar>end+.05: # Schlusston statt angebrochenem Takt
            put(pluck(root,1.6),at,.5); [put(bell(x+12),at+.02*i,.1,.2) for i,x in enumerate(notes)]; break
        if kind=='night':
            put(pad([root+12,*notes],bar+1.4),at,.16)
            for i,(s,x) in enumerate(((0,0),(1,1),(2,2),(3,1))): put(bell(notes[x]+24,2.4),at+s*BEAT,.1,(-1)**i*.35)
            continue
        for s,x,v in ((0,root,.55),(2,root+7 if root<46 else root-5,.45)): put(pluck(x,1.2,.35),at+s*BEAT,v,-.1)
        for s in (1,3):
            for i,x in enumerate(notes): put(pluck(x,.35,.7),at+s*BEAT+i*.008,.11*full,.3)
        if drums:
            for s in range(8): put(BRUSH,at+(s+(.12 if s%2 else 0))*BEAT/2,.05 if s%2 else .08,-.4)
            put(TAP,at+BEAT,.11,.1); put(TAP,at+3*BEAT,.13,.1)
        if lead and b%4!=3 or lead and b%8==7:
            for s,i in TUNES[(b//2+b)%4]:
                x=scale(chord,i); put(bell(x) if lead=='bell' else wood(x),at+(s+(.06 if s%1 else 0))*BEAT,.15 if lead=='bell' else .24,.15)
def drop(at,notes,gap=.07,gain=.2): [put(bell(x,2.2),at+i*gap,gain,(-1)**i*.3) for i,x in enumerate(notes)]
# Anfang: fast still, einzelne Glocken und ein tiefer Ton
put(pad([33,45,52],9.6),0,.3)
for at,x in ((1.0,76),(1.3,72),(2.6,71),(4.1,76),(4.5,77),(4.9,76),(5.3,72),(5.7,71),(6.1,69),(7.3,65),(7.9,64)): put(bell(x,2.6),at,.17,.2)
[put(pluck(x,1.8,.8),9.3,.35) for x in (45,57,60,64,69)]; drop(9.3,(69,72,76,81))
for at,kind,lead,end in ((11.6,'walk',None,15.5),(15.5,'walk','wood',28),(28,'bright','bell',50),(50,'walk','bell',65.5),(65.5,'bright','wood',85),(85,'quiz','wood',109.5),(109.5,'bright','bell',119.5)): section(kind,at,end,lead)
section('night',119.5,125.8)
section('walk',125.8,135,'bell'); section('night',135,145)
section('quiz',145,159.6,'wood'); drop(159.7,range(57,93,3),.045,.1)
section('bright',160.4,170,'bell'); section('bright',170,182.4,'bell')
# leichter Raum
n=int(1.1*SR); t=np.arange(n)/SR; N=1<<int(np.ceil(np.log2(len(out)+n)))
for c in (0,1):
    ir=rng.standard_normal(n)*np.exp(-t*6.5); f=np.fft.rfftfreq(N,1/SR); ir=np.fft.rfft(ir,N)/(1+(f/4200)**2)/(1+(200/np.maximum(f,1))**4); wet=np.fft.irfft(np.fft.rfft(out[:,c],N)*ir,N)[:len(out)]; out[:,c]+=wet*.22*np.sqrt((out[:,c]**2).mean()/max((wet**2).mean(),1e-12))*1.6
out=out[:int(SECONDS*SR)]; out=np.tanh(out/abs(out).max()*1.5)*.8
with wave.open(sys.argv[1],'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
