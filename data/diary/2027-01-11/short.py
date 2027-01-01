from story import *

def dish(c): return shape([(-62,0),(62,0),(42,36),(-42,36)],c,5,False)
def bit(r=14): return shape(oval(0,0,r,r*.8),'#b98352',3,off=0)
def heap(n,r): return ''.join(turn(bit(r),(i%4-1.5)*r*1.9,-r-(i//4)*r*1.5,0) for i in range(n))
def post(): return rect(270,120,20,330,GOLD)+rect(220,440,120,24,GOLD)
def beam(): return line([(-165,0),(165,0)],15)+line([(-165,0),(165,0)],7,GOLD)
def pan(n,r): return line([(0,0),(-64,150)],4)+line([(0,0),(64,150)],4)+turn(heap(n,r),0,150,0)+shape([(-72,150),(72,150),(38,178),(-38,178)],GOLD,5,False)
def pair(y): return layer(lambda:bit(26),165,y,at=(y-130)/110*.5+.3,pop=True),layer(lambda:line([(215,0),(345,0)],5,GREY),0,y,at=(y-130)/110*.5+.45,pop=False),layer(lambda:bit(17),390,y,at=(y-130)/110*.5+.45,pop=True)

def story(w): return [
    scene(3.5,SKY,w['start'],ground(),taro(140,450,look=(1,1),eyes='huge',mouth='open'),layer(lambda:sit(0,0,1,KNOEDEL,1.35,look=(-1,.6),eyes='big',mouth='smile'),410,450,'breathe'),layer(lambda:heap(4,14)+dish(RED),150,500),layer(lambda:heap(8,9)+dish(GOLD),400,500),shout(w['unfair'],280,120,.9,110,fit=480)),
    scene(4,PAPER,w['count'],ground(),*(part for y in (130,200,270) for part in pair(y)),*(layer(lambda:bit(17),390,y,at=1.8+i*.3,pop=True) for i,y in enumerate((340,385,430))),layer(lambda:line(oval(0,0,54,84)+[(54,0)],8,RED),392,386,'pulse',at=2.8,pop=True),shout(w['three'],190,385,2.9,90,fit=300)),
    scene(4,SKY,w['scales'],ground(),layer(post),layer(beam,280,130,'swing',k=1),layer(lambda:pan(4,17),115,132,'bob',start=[0,-500],at=.5),layer(lambda:pan(7,10),445,132,'bob',start=[0,-500],at=.9),after=w['hush'],late=1.9),
    scene(5,PAPER,w['oh'],ground(),layer(post),layer(beam,280,140,turn=-13,go=.5,dur=.7),layer(lambda:pan(4,17),118,140,to=[2,38],go=.5,dur=.7),layer(lambda:pan(7,10),442,140,to=[-2,-38],go=.5,dur=.7),layer(lambda:head(0,0,66,look=(-1,-.5),eyes='huge',mouth='sad'),280,482,'breathe',at=1.3,start=[0,260]),after=w['bigger'],late=2.3),
    scene(3.5,SKY,w['quiet'],ground(),layer(lambda:sit(0,0,1,KNOEDEL,1.35,look=(-1,0),eyes='big',mouth='sad'),400,510,'breathe'),taro(150,510,look=(-1,.4),eyes='big',mouth='sad')),
    scene(4,PAPER,w['share'],ground(),layer(lambda:sit(0,0,1,KNOEDEL,1.35,look=(-1,.8),eyes='big',mouth='smile'),410,470,'breathe'),taro(140,470,look=(1,.8),eyes='half',mouth='smile'),layer(lambda:bit(24),210,510,to=[130,0],go=.6,dur=1),*hearts(280,150,1.7),after=w['fair'],late=1.8)]
