# Lottes Hase: ein einzelner Film ohne Tagebucheintrag. Der echte Hase liegt von Anfang an unter dem Bett.
from story import *

WALL,BOARDS,COVER='#a9b2dc','#cdb7cf','#e98f8f'
def boards(): return f'<rect x="0" y="560" width="560" height="300" fill="{BOARDS}"/>'+line([(-10,560),(180,563),(400,558),(580,562)],5)
def moon(): return f'<circle r="84" fill="{PAPER}" opacity=".22"/>'+shape([(18,-52),(-30,-44),(-54,0),(-30,44),(18,52),(-8,26),(-16,0),(-8,-26)],GOLD,5)
def star(): return f'<path d="M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4Z" fill="{GOLD}" stroke="{INK}" stroke-width="3"/>'
def sky(): return layer(lambda:window(330,10,170,170,'#4a5a92',turn(moon(),415,95,0,.72)))
def stripes(n,w,top,step): return ''.join(line([(-w,top+i*step),(w,top+i*step)],9,RED,False) for i in range(n))
def sock(): return shape([(-21,-62),(21,-62),(23,6),(60,24),(56,48),(-12,44),(-23,10)],PAPER,5,False)+stripes(4,16,-46,18)
def long_ear(): return shape([(-19,0),(-24,-60),(-20,-128),(0,-150),(20,-128),(24,-60),(19,0)],PAPER,5)+stripes(5,17,-24,-23)
def flop_ear(): return shape([(-17,4),(-20,-52),(0,-92),(40,-96),(70,-62),(78,-8),(58,6),(44,-10),(38,-46),(22,-54),(18,4)],PAPER,5)+''.join(line(p,9,RED,False) for p in ([(-16,-18),(14,-18)],[(-16,-44),(14,-38)],[(8,-88),(20,-58)],[(56,-76),(40,-50)],[(74,-36),(46,-32)]))
def rabbit():
    """Der echte Hase, liegt auf der Seite unter dem Bett"""
    fur_='#f5d9c0'
    return shape(oval(64,-30,58,28),fur_)+shape(oval(-10,-32,36,31),fur_)+shape([(-30,-44),(-96,-60),(-116,-44),(-98,-30),(-32,-26)],fur_)+line([(-46,-43),(-94,-46)],7,RED)+f'<circle cx="-14" cy="-36" r="5" fill="{INK}"/><circle cx="-16" cy="-15" r="4" fill="{RED}"/>'
def foot(x,y,bare=False):
    out=shape([(x-16,y+4),(x-22,y-50),(x-4,y-74),(x+18,y-64),(x+22,y-20),(x+18,y+4)],SKIN if bare else PAPER,5)
    return out+(''.join(line([(x-10+i*9,y-62+abs(i-1)*3),(x-9+i*9,y-52)],3) for i in range(3)) if bare else ''.join(line([(x-15,y-12-i*18),(x+15,y-12-i*18)],8,RED,False) for i in range(3)))
def bed(bare=False):
    """Lotte sieht man nicht, nur den Berg unter der Decke und ihre Füße"""
    under='<rect x="40" y="440" width="480" height="118" fill="#6d628f" opacity=".55"/>'
    frame=rect(14,210,34,350,WOOD)+rect(512,300,34,260,WOOD)+rect(30,404,496,46,WOOD)
    pillow=shape([(56,330),(70,290),(160,284),(196,312),(190,356),(66,360)],PAPER)
    cover=shape([(120,404),(118,330),(170,268),(250,256),(330,300),(420,318),(512,330),(514,404),(320,412)],COVER)
    dots=''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{PAPER}"/>' for x,y in ((180,310),(240,290),(215,350),(290,340),(350,362),(400,342),(455,372),(160,372)))
    return under+frame+pillow+rect(50,350,464,60,PAPER)+foot(462,346,bare)+foot(498,350,bare)+cover+dots
def hand_up(): return arm([(0,120),(-4,40),(0,0)],([(-16,-14),(-14,10)],[(0,-20),(0,6)],[(15,-14),(13,10)]))
def edge():
    """Nahe Bettkante, hinter der Lottes Arm herauskommt"""
    return rect(372,560,230,200,WOOD)+shape([(350,620),(356,500),(410,452),(500,440),(600,436),(600,640),(470,652)],COVER)+''.join(f'<circle cx="{x}" cy="{y}" r="13" fill="{PAPER}"/>' for x,y in ((410,510),(480,480),(450,580),(530,550),(390,590)))
def spoon(): return line([(0,70),(0,-20)],15)+line([(0,70),(0,-20)],7,GREY)+shape(oval(0,-46,24,32),GREY,5)
def cushion(): return shape([(-190,-60),(-150,-112),(0,-96),(150,-112),(190,-60),(178,56),(140,92),(0,80),(-140,92),(-178,56)],'#7f9f97',6)
def carrier(thing,x,y,angle=0,k=1): return sit(0,0,1,look=(0,-.9),eyes='huge')+turn(thing,x,y,angle,k)
def tucked():
    """Zusammengerollt auf der Decke, mit Sockenohren. Lottes Arm liegt um ihn."""
    return fur([(-118,-4),(-128,-56),(-66,-104),(50,-104),(122,-56),(112,-4)])+turn(long_ear(),-94,-150,-20,.8)+turn(flop_ear(),-34,-152,8,.85)+head(-62,-98,66,eyes='shut',mouth='smile')
def hug(): return arm([(210,60),(150,-26),(40,-48),(-10,-36)],([(-32,-44),(-12,-42)],[(-34,-32),(-14,-31)],[(-30,-20),(-12,-21)]))
def bunny(): return turn(long_ear(),-44,-206,-9)+turn(flop_ear(),42,-206,6)+sit(0,0,1,look=(0,-.5),eyes='huge',mouth='smile')
def zzz(size): return text(0,0,'z',size,INK,-8)
def tear(): return f'<path d="M0 -14C8 0 11 5 11 11A11 11 0 0 1 -11 11C-11 5 -8 0 0 -14Z" fill="#8fc0dc" stroke="{INK}" stroke-width="3.5"/>'

def room(*more,**k): return [sky(),layer(boards),layer(lambda:rabbit(),330,556,k=.72),layer(lambda:bed(**k)),*more]
def offer(seconds,line_,no,*things): return scene(seconds,WALL,line_,layer(boards),*things,layer(hand_up,462,330,'swing',start=[0,300],at=.55,dur=.3,k=1.35),layer(edge),shout(no,400,150,.8,104,fit=300))

def story(w): return [
    scene(3,WALL,w['start'],*room(taro(150,700,side=-1,look=(.8,-1),eyes='big',mouth='sad')),shout(w['sniff'],170,206,.9,62,INK,-5,300),*(layer(tear,196+i*26,262,'bob',at=1+i*.35,to=[0,110],go=1+i*.35,dur=1,until=2+i*.35) for i in range(2))),
    offer(1.8,w['sock'],w['no'],layer(lambda:carrier(sock(),0,-84,0,1.15),185,690,'bob',start=[-420,0],dur=.45,k=1.35)),
    offer(1.8,w['spoon'],w['no'],layer(lambda:carrier(spoon(),6,-88,24,1.1),185,690,'bob',start=[-420,0],dur=.45,k=1.35)),
    offer(2.2,w['pillow'],w['no'],layer(lambda:tail([(150,-20),(214,-14),(232,-70),(206,-110)])+line([(-60,0),(-60,-60)],34)+line([(60,0),(60,-60)],34)+turn(cushion(),0,-120,-4)+head(0,-236,50,look=(0,.6),eyes='huge'),205,690,'bob',start=[-520,0],dur=.55,k=1.1)),
    scene(2.2,WALL,w['think'],layer(boards),taro(250,660,k=1.25,look=(1,.9),eyes='big',until=1.2),taro(250,660,k=1.25,look=(1,.9),eyes='huge',mouth='open',at=1.2),layer(sock,450,620,a=-12),layer(sock,486,640,a=14),shout('!',430,330,1.2,190,fit=200)),
    scene(3,WALL,w['bunny'],layer(lambda:f'<g opacity=".7">{rays(0,0,190,560,22,GOLD,11)}</g>',280,400,'spin'),layer(boards),layer(bunny,270,690,'breathe',at=.15,pop=True,k=1.5)),
    scene(5,WALL,w['sleep'],*room(layer(tucked,262,312,'breathe'),layer(hug,262,312,'breathe'),bare=True),*(layer(star,x,y,'spin',pop=True,at=.3+i*.3) for i,(x,y) in enumerate(((268,20),(36,150),(200,44)))),*(layer(lambda s=s:zzz(s),x,y,'bob',at=.8+i*.5,pop=True) for i,(x,y,s) in enumerate(((120,120,46),(92,70,60),(58,8,78)))),*hearts(372,196,1.4),after=w['stay'],late=2.2)]
