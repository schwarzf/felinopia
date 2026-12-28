"""Mischt die Miau-Töne: python3 tools/sounds.py [Name …] (braucht numpy und ffmpeg).

Kern ist immer eine echte Katze aus data/meows/. Dahinter liegen leise Hall, eine auf die Katze
gestimmte Klangschale und ein Motiv, das zur Karte passt. Der Ton der Hohepriesterin dient auch als Hörprobe.
"""
import pathlib,subprocess,sys
import numpy as np
ROOT=pathlib.Path(__file__).parent.parent; OUT=ROOT/'site/assets/meows'; SR=44100
CAT,ROOM,MOTIF=1.0,.75,.3   # Lautstärken: Katze, Hall, Motiv im Verhältnis zur Katze
LEVEL=.075   # Pegel der fertigen Töne: iPhone und iPad regeln die Lautstärke nur am Gerät

def seconds(n): return np.arange(int(n*SR))/SR
def read(name): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',ROOT/f'data/meows/{name}.flac','-f','s16le','-'],check=True,capture_output=True).stdout,'<i2')/32768
def bent(x,first,last):
    """Spielt x mit gleitender Geschwindigkeit ab: über 1 höher, unter 1 tiefer."""
    at=np.cumsum(np.linspace(first,last,int(len(x)/min(first,last)))); at=at[at<len(x)-1]
    return np.interp(at,np.arange(len(x)),x)
def loud(x): return np.sort(np.sqrt(np.convolve(x**2,np.ones(882)/882,'same')))[-SR//3:].mean()
def pitch(x):
    found=[]
    for i in range(0,len(x)-2048,512):
        s=x[i:i+2048]*np.hanning(2048)
        if np.sqrt((s**2).mean())<.03: continue
        c=np.fft.irfft(abs(np.fft.rfft(s,8192))**2)[:200]; k=48+np.argmax(c[48:]); found.append(SR/k)
    return float(np.median(found))
def band(x,low,high):
    F=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR)
    return np.fft.irfft(F/(1+(low/np.maximum(f,1))**4)/(1+(f/high)**4),len(x))
def convolve(x,y): N=1<<int(np.ceil(np.log2(len(x)+len(y)))); return np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(y,N),N)[:len(x)+len(y)]
def room(rng,length,bright=1):
    """Nachhall zweier Kanäle, Höhen verklingen schneller."""
    t=seconds(length); sides=[]
    for _ in range(2):
        r=sum(band(rng.standard_normal(len(t)),a,b)*np.exp(-6.9*t/(length*k)) for a,b,k in ((150,700,1),(700,2500,.8),(2500,7000,.5*bright)))
        r*=np.minimum(1,t/.03); sides.append(r/np.sqrt((r**2).sum()))
    return sides

# Motive: jede Funktion liefert Paare aus Beginn, Klang, Seite (-1 links bis 1 rechts)
def bowl(f,length=2.2,attack=.03,bright=1):
    t=seconds(length); x=0
    for ratio,a,d in ((1,1,1),(2.71,.42*bright,.6),(5.12,.14*bright,.35)): x=x+a*np.exp(-t/(length*.3*d))*(np.sin(2*np.pi*f*ratio*t)+.7*np.sin(2*np.pi*(f*ratio+1.3*ratio**.5)*t+1))
    return x*(1-np.exp(-t/attack))
def bell(f,length=1.2,attack=.003): return bowl(f,length,attack,.6)
def pluck(f,length=1):
    t=seconds(length); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(3+2.2*k))/k for k in range(1,7))*(1-np.exp(-t/.003))
def pad(f,length=2,attack=.5):
    t=seconds(length); x=sum(np.sin(2*np.pi*f*k*(1+d)*t+k)/k**1.7 for k in range(1,6) for d in (-.002,.002)); return x*np.minimum(1,t/attack)*np.minimum(1,(length-t)/(length-attack))
def noise(rng,length,low,high): return band(rng.standard_normal(int(length*SR)),low,high)
def drop(f,length=.12):
    t=seconds(length); return np.sin(2*np.pi*np.cumsum(f*(1+1.1*t/length))/SR)*np.exp(-t*28)*np.minimum(1,t/.004)
def knock(rng,f,length=.12): t=seconds(length); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.6*t))*np.exp(-t*45)*np.minimum(1,t/.002)
def drum(f,length=.7): t=seconds(length); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*30)))/SR)*np.exp(-t*6)*np.minimum(1,t/.004)
def swell(x,t0): t=np.arange(len(x))/SR; return x*np.exp(-((t-t0)/(t0*.6))**2)

MAJOR=(1,1.25,1.5,2); FIVE=(1,1.125,1.25,1.5,1.667,2)
def narr(r,f): return [(.12+i*.13,pluck(f*q,.8),s) for i,(q,s) in enumerate(((1,-.5),(1.25,-.1),(1.5,.2),(2.25,.6)))]
def magier(r,f): return [(.05+i*.055,bell(f*2*FIVE[i%6]*(1+i//6),.7)*(.5+.05*i),-.8+i*.16) for i in range(11)]
def herrscherin(r,f): return [(0,pad(f/2*q,2.3,.4),s) for q,s in ((1,0),(1.25,-.5),(1.5,.5))]+[(.3+i*.12,pluck(f*q,.9)*.6,.2) for i,q in enumerate(MAJOR)]
def herrscher(r,f): return [(0,drum(82)*1.6,0),(.34,drum(82)*1.8,0),(.05,pad(f/4,2,.15),-.2),(.05,pad(f*.375,2,.15),.2)]
def hierophant(r,f): return [(0,bowl(f/2,2.4,.004,1.5),0)]+[(.15,pad(f*q,2.1,.6)*.35,s) for q,s in ((.5,-.6),(.75,.6),(1,0))]
def liebende(r,f): return [(0,bowl(f/2,2.2),-.5),(.55,bowl(f*.625,1.9),.5)]
def wagen(r,f): return [(i*.17+.02*(i%2),knock(r,300+90*(i%2))*(.7+.3*(i%2)),-.8+i*.15) for i in range(11)]+[(0,swell(noise(r,1.9,300,1400),1)*.35,0)]
def kraft(r,f): return [(0,read('schnurren')[:int(2.3*SR)]*np.minimum(1,(2.3-seconds(2.3))/.6),0),(0,bowl(f/4,2.2,.1),0)]
def eremit(r,f): return [(0,swell(noise(r,2.6,220,650),1.1)*.5,-.4),(.1,bowl(f/4,2.6,.08),.2)]
def rad(r,f): return [(t,knock(r,900,.06),np.sin(t*5)) for t in np.cumsum(.07*1.16**np.arange(12))]+[(.1+i*.16,bell(f*q,.8)*.5,np.cos(i*1.6)) for i,q in enumerate((1,1.25,1.5,2,1.5,1.25,1))]
def gerechtigkeit(r,f): return [(0,bell(f,1.6),-.9),(.42,bell(f,1.6),.9)]
def gehaengter(r,f): return [(0,bowl(f/2,1.1)[::-1]*np.minimum(1,(1.1-seconds(1.1))/.05),-.3),(1.0,bell(f*1.5,1.2)*.5,.4)]
def tod(r,f): return [(0,bowl(f/4,2.7,.004,1.6),0),(.9,bowl(f*.2973,1.8,.02)*.45,0)]
def maessigkeit(r,f): return [(.1+i*.11,drop(f*FIVE[(i*2)%6]),(-1)**i*.6) for i in range(12)]+[(0,pad(f/2,2,.6)*.5,-.5),(0,pad(f*.75,2,.9)*.5,.5)]
def teufel(r,f):
    crackle=[(t,noise(r,.02,1500,6000)*np.linspace(1,0,882)*a,s) for t,a,s in zip(r.uniform(0,1.9,26),r.uniform(.3,1.4,26),r.uniform(-.8,.8,26))]
    return crackle+[(0,bowl(f/4,2.4,.12),-.3),(.05,bowl(f/4*1.4142,2.3,.2)*.6,.3)]
def turm(r,f):
    t=seconds(2.5); rumble=noise(r,2.5,45,230)*np.exp(-t*1.5)*(1+.6*np.sin(2*np.pi*3.1*t)*np.exp(-t))*np.minimum(1,t/.01)
    return [(0,rumble*1.6,0),(0,noise(r,.25,500,5000)*np.exp(-seconds(.25)*22)*.8,.3)]+[(.5+i*.13,knock(r,520-55*i)*.6,.5-.2*i) for i in range(6)]
def stern(r,f): return [(t,bell(f*2*q,1.1)*a,s) for t,q,a,s in zip(np.linspace(.05,1.5,9)+r.uniform(0,.06,9),(2,1.5,2.5,1.875,3,2.25,2,1.5,3),r.uniform(.4,1,9),r.uniform(-.9,.9,9))]
def mond(r,f):
    t=seconds(2.4); crickets=np.sin(2*np.pi*3900*t)*(np.sin(2*np.pi*31*t)>0)*(np.sin(2*np.pi*2.3*t)>.2)*.05
    return [(0,band(crickets,2500,5500)*np.minimum(1,(2.4-t)/.8),.7),(0,bowl(f/2,2.4,.2),-.3),(.35,bowl(f*.6,2,.3)*.6,.3)]
def sonne(r,f): return [(.04+i*.06,pluck(f*q,1.3),-.6+i*.2) for i,q in enumerate((.5,.75,1,1.25,1.5,2,2.5))]+[(.1,pad(f,2,.4)*.25,0)]
def gericht(r,f):
    def horn(q,n): t=seconds(n); return sum(np.sin(2*np.pi*f*q*k*t)*a for k,a in ((1,1),(2,.6),(3,.35),(4,.12)))*np.minimum(1,t/.06)*np.minimum(1,(n-t)/.25)
    return [(0,horn(.5,.42),-.2),(.36,horn(.75,1.5),.1)]
def welt(r,f): return [(i*.13,bowl(f/4*q,2.4-i*.13,.05,.8)*(1-.1*i),s) for i,(q,s) in enumerate(((1,0),(1.5,-.5),(2,.5),(2.5,-.8),(3,.8),(4,0)))]
def staebe(r,f): return [(t,noise(r,.025,900,5000)*np.linspace(1,0,1102)*a,s) for t,a,s in zip(r.uniform(0,1.9,34),r.uniform(.2,1.2,34),r.uniform(-.7,.7,34))]+[(.02,knock(r,430)*1.2,-.4),(.2,knock(r,560),.4),(0,bowl(f/2,2),0)]
def kelche(r,f): return [(t,drop(f*q)*1.3,s) for t,q,s in ((.05,1.5,-.6),(.4,2,.5),(.62,1.25,-.2),(1.05,1.75,.7),(1.5,1.5,-.4))]+[(0,bowl(f/2,2.1,.08,.6),0)]
def schwerter(r,f):
    t=seconds(1.5); ring=sum(np.sin(2*np.pi*q*t+q)*a for q,a in ((2310,1),(3470,.7),(4890,.45),(6120,.25)))*np.exp(-t*3.2)*np.minimum(1,t/.05)
    return [(0,noise(r,.22,2500,7000)*np.linspace(0,1,int(.22*SR))**2*.8,-.5),(.18,ring*.5,.4),(0,bowl(f/2,2),0)]
def muenzen(r,f):
    def coin(q): t=seconds(.5); return sum(np.sin(2*np.pi*q*k*t)*a for k,a in ((1,1),(1.52,.7),(2.29,.4)))*np.exp(-t*11)*np.minimum(1,t/.002)
    return [(.06,coin(2350),-.5),(.19,coin(2650),.1),(.27,coin(2500)*.7,.5),(.8,coin(2350)*.4,.6),(0,bowl(f/2,2),0)]

# Name: Aufnahme, Tonhöhe am Anfang und am Ende, Länge, Beginn des Miauens, Motiv
SOUNDS={
 '00-narr':('gruss',1.05,1.14,2.0,.06,narr),'01-magier':('siam',.86,.92,2.2,.1,magier),'03-herrscherin':('kaetzin',.9,.86,2.4,.1,herrscherin),
 '04-herrscher':('siam',.76,.7,2.3,.12,herrscher),'05-hierophant':('klage',.95,.9,2.6,.12,hierophant),'06-liebende':('griechin',1,1,2.4,.06,liebende),
 '07-wagen':('ruf',.98,1.1,2.1,.08,wagen),'08-kraft':('kaetzin',.8,.78,2.4,.15,kraft),'09-eremit':('bitte',.9,.84,2.8,.15,eremit),
 '10-rad':('frage',.9,1.12,2.3,.08,rad),'11-gerechtigkeit':('griechin',.92,.92,2.2,.08,gerechtigkeit),'12-gehaengter':('kaetzin',1.12,.92,2.5,.5,gehaengter),
 '13-tod':('lang',.88,.76,2.8,.15,tod),'14-maessigkeit':('murmeln',.95,.95,2.2,.08,maessigkeit),'15-teufel':('kaetzin',.76,.7,2.5,.12,teufel),
 '16-turm':('hoch',1.0,1.08,2.6,.16,turm),'17-stern':('gruss',.92,.96,2.4,.06,stern),'18-mond':('kaetzin',.94,.82,2.6,.12,mond),
 '19-sonne':('siam',1.0,1.06,2.2,.08,sonne),'20-gericht':('ruf',.88,.94,2.5,.3,gericht),'21-welt':('kaetzin',1.02,1.08,2.7,.12,welt),
 'staebe':('frage',1.02,1.0,2.2,.08,staebe),'kelche':('murmeln',1.1,1.06,2.2,.08,kelche),'schwerter':('griechin',1.1,1.02,2.2,.12,schwerter),'muenzen':('kaetzin',1.12,1.1,2.2,.08,muenzen)}

def voice(recording,first,last):
    x=bent(read(recording),first,last); return x/loud(np.pad(x,(0,SR//2)))*.16

def render(name):
    recording,first,last,length,start,motif=SOUNDS[name]; rng=np.random.default_rng(sum(map(ord,name)))
    cat=voice(recording,first,last); f=pitch(cat)
    n=int((length+.6)*SR); dry=np.zeros((n,2)); back=np.zeros((n,2)); hall=room(rng,length*.75)
    def put(track,at,x,side=0,g=1):
        i=int(at*SR); x=x[:n-i]; a=(side+1)*np.pi/4
        track[i:i+len(x),0]+=g*np.cos(a)*x*2**.5; track[i:i+len(x),1]+=g*np.sin(a)*x*2**.5
    put(dry,start,cat)
    if name=='06-liebende': # zwei Katzen antworten einander
        put(dry,.95,voice('kaetzin',.95,1)*.75,.5)
    for at,x,side in motif(rng,f): put(back,at,x,side)
    level=max(loud(back[:,0]),loud(back[:,1])); back*=MOTIF*.16/level
    wet=np.zeros((n,2))
    for k in (0,1):
        source=dry[:,k]*ROOM+back[:,k]*1.2; w=convolve(source,hall[k])[:n]; wet[:,k]=w*.16*ROOM/max(loud(convolve(dry[:,k],hall[k])[:n]),1e-6)*.5
    x=(CAT*dry+back+wet)[:int(length*SR)]; fade=int(.7*SR); x[-fade:]*=(np.cos(np.linspace(0,np.pi,fade))[:,None]+1)/2
    x*=LEVEL/loud(x.mean(1)); peak=abs(x).max()
    if peak>.42: x*=.42/peak
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map_metadata','-1','-b:a','80k',OUT/f'{name}.mp3'],input=x.astype('<f4').tobytes(),check=True)
    dl=loud(dry.mean(1)); print(f'{name:18} Ton {f:4.0f} Hz  {length:.1f} s  Spitze {min(peak,.42):.2f}  Motiv {20*np.log10(loud(back.mean(1))/dl):4.0f} dB  Hall {20*np.log10(loud(wet.mean(1))/dl):4.0f} dB  Sprung {abs(np.diff(x,axis=0)).max():.2f}  Ende {abs(x[-50:]).max():.4f}')

if __name__=='__main__':
    OUT.mkdir(exist_ok=True)
    for name in sys.argv[1:] or SOUNDS: render(name)
