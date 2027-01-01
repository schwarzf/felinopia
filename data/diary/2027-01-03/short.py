from story import *

def heater(): return ''.join(rect(120+i*56,300,44,140,PAPER) for i in range(6))+rect(100,280,360,24)
def sink(): return shape([(110,280),(450,280),(410,400),(150,400)],PAPER)+rect(250,400,60,100)+line([(280,160),(280,70),(330,60),(345,110)],20)+line([(280,160),(280,70),(330,60),(345,110)],10,GREY)
def belly(): return sofa(60,480,440)+shape([(120,330),(200,285),(330,290),(440,330),(440,400),(120,400)],'#d58f9a')
def tray(): return rect(120,478,320,16,WOOD)+cup(210,478)+shape([(290,440),(400,440),(375,478),(315,478)],RED,5,False)

def story(w): return [
    scene(3,PAPER,w['start'],gold(),ground(),taro(k=1.3,y=535,eyes='half',mouth='grin')),
    scene(4,SKY,w['heater'],ground(),layer(heater),layer(lambda:loaf(0,0,look=(0,1),eyes='huge'),280,284,'shake',to=[95,190],go=1.9,dur=.7,turn=62),shout(w['bump'],190,210,2.5),after=w['six'],late=2.7),
    scene(4,PAPER,w['sink'],ground(),layer(lambda:loaf(0,0,eyes='shut',mouth='smile'),290,300,'breathe',until=1.7),layer(lambda:loaf(0,0,eyes='tight',mouth='open'),290,300,'shake',at=1.7),layer(sink),
        *(layer(lambda:line([(0,0),(0,34)],9,'#6fa3c4'),345+d,120,at=1.5+i*.2,to=[0,110],go=1.5+i*.2,dur=.5) for i,d in enumerate((0,-9,9,0,-9,9,0,-9,9,0))),shout(w['splash'],165,125,1.8),after=w['minus'],late=2.5),
    scene(5,SKY,w['tummy'],ground(),layer(belly),layer(lambda:loaf(0,0,eyes='shut',mouth='smile'),270,310,'breathe',start=[-480,-60],at=.7),*(layer(lambda i=i:text(0,0,'Z',60+i*12),410+i*40,170-i*45,'bob',1.8+i*.4,pop=True) for i in range(3)),after=w['ten'],late=2.6),
    scene(4,PAPER,w['stay'],ground(),person(PAPA,60,start=[-300,0],gap=58),person(BEN,235,start=[0,-700],gap=58),person(LOTTE,410,start=[300,0],gap=58),layer(tray,at=.8,start=[0,300]),layer(lambda:says(0,0,250,100,w['hush'],(-60,110),64),290,130,at=1.5,pop=True)),
    scene(4,SKY,w['rest'],ground(),layer(belly),layer(lambda:loaf(0,0,look=(0,-.3),eyes='half',mouth='grin'),270,310,'breathe'),*hearts(390,190,.6),after=w['help'],late=1.3)]
