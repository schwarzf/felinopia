# Kurzfassung des Rundgangs (video/tour): 78 Karten, 78 Katzen, aber Taro fehlt.
from deck import ids
from story import *

DARK='#2b2838'
def eyes(): return ''.join(shape(oval(x,0,40,42),GOLD,4,off=0)+f'<ellipse cx="{x}" rx="12" ry="26" fill="{INK}"/>' for x in (-55,55))
def photo(kind,i,x,y,width,**k): return layer(lambda:picture(f'{kind}-{ids[i]}',width),x,y,**k)
AROUND=[(95,105,-9),(280,90,4),(465,105,10),(80,350,7),(480,355,-7),(110,600,-5),(290,620,3),(455,600,8)]
SHOWN=[19,2,40,6,17,55,70,9]
def chip(words,colour): return rect(-118,-34,236,68,PAPER)+shape(oval(-82,0,19,19),colour,4,off=0)+text(26,13,words,38,fit=158)

def story(w): return [
    scene(4.5,DARK,w['all'],*(photo('card',i,x,y,150,a=a,start=[(x-280)*2,(y-330)*2],at=.15+n*.16) for n,(i,(x,y,a)) in enumerate(zip(SHOWN,AROUND)))),
    scene(3,DARK,w['missing'],*(photo('card',i,x,y,150,a=a,to=[0,900],turn=a*5,go=n*.07,dur=.9) for n,(i,(x,y,a)) in enumerate(zip(SHOWN,AROUND))),layer(eyes,280,330,'pulse',at=1.1,pop=True,k=1.3)),
    scene(3,PAPER,w['who'],gold(),ground(),taro(280,560,'shake',k=1.75,eyes='huge',mouth='open'),shout(w['me'],280,92,.1,150,fit=480)),
    scene(4.5,SKY,w['unfair'],ground(),photo('card',61,150,150,215,a=-6,pop=True,at=.2),photo('card',33,410,150,215,a=6,pop=True,at=.6),taro(280,560,k=1.15,look=(-.6,-1),eyes='half',mouth='sad'),after=w['why'],late=1.7),
    scene(4.5,PAPER,w['made'],ground(),layer(lambda:chip(w['coat'],INK),410,60,at=.5,pop=True),layer(lambda:chip(w['eyes'],GOLD),410,150,at=1.1,pop=True),layer(lambda:chip(w['name'],RED),410,240,at=1.7,pop=True),photo('own',19,160,182,245,a=-4,at=2.3,pop=True),taro(400,560,k=1.1,look=(-1,-.8),eyes='huge',mouth='smile')),
    scene(4.5,DARK,w['now'],*(photo('own',(r*19+c*7+3)%78,70+c*140,50+r*226,128,at=.2+(r*4+c)*.07,pop=True) for r in range(5) for c in range(4)),taro(280,760,k=1.5,eyes='half',mouth='grin',start=[0,500],at=1.9))]
