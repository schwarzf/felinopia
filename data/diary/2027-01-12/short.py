from story import *

def hanging(): return fur([(-60,-195),(60,-195),(70,-105),(50,-35),(-50,-35),(-70,-105)])+limb([(-45,-65),(-65,-5),(-100,17)])+limb([(45,-65),(65,-5),(100,17)])+turn(head(0,0,60,eyes='big',mouth='smile'),0,3,180)
def nine(w): return box(-150,-190,300,190,w['box'])
def label(w): return rect(-140,-64,280,128,GOLD,5)+text(0,-8,w['note'],56,fit=250)
def peek(**k): return turn(head(0,0,72,**k),0,0,180)+fur([(-50,-60),(50,-60),(60,-300),(-60,-300)])

def story(w): return [
    scene(3.5,SKY,w['start'],ground(),layer(lambda:sofa(60,360,400)),layer(hanging,280,375,'swing')),
    scene(4,PAPER,w['ceiling'],layer(lambda:f'<rect y="-90" width="560" height="110" fill="{SAND}"/>'+line([(-10,20),(570,20)],5)),layer(lambda:turn(tall(PAPA),0,0,180),200,20,'bob',start=[-420,0],to=[330,0],go=.6,dur=3.4),taro(280,690,k=1.1,look=(0,-1),eyes='huge',mouth='smile')),
    scene(4,SKY,w['nine'],ground(),layer(lambda:nine(w),190,480),person(OMA,405,gap=64),layer(lambda:says(0,0,330,92,w['time'],(140,120),54),270,140,at=1.3,pop=True)),
    scene(4.5,PAPER,w['below'],ground(),layer(lambda:rect(-120,0,36,90,WOOD)+rect(84,0,36,90,WOOD)+nine(w),330,370),layer(lambda:rays(0,0,90,170,16,RED,7),330,410,'spin',at=2,pop=True),layer(lambda:rect(-70,-22,140,44,GOLD,4)+line([(-46,-4),(46,-4)],4)+line([(-46,8),(20,8)],4),330,402,'pulse',at=1.7,pop=True),layer(lambda:peek(look=(-1,0),eyes='huge',mouth='open'),105,330,'swing',start=[0,-560],at=.6),after=w['stuck'],late=2.2),
    scene(4,NIGHT,w['reads'],gold(),layer(lambda:label(w),280,270,'pulse',at=.5,pop=True,k=1.75),layer(lambda:legs(0,0,gap=62,**LOTTE),0,2000)),
    scene(4,PAPER,w['what'],gold(),ground(),taro(280,530,k=1.3,look=(0,-.6),eyes='huge',mouth='open'),*(layer(lambda:text(0,0,'?',110,RED),x,y,'swing',.3+i*.25,pop=True) for i,(x,y) in enumerate(((85,230),(480,200),(70,400),(495,390)))),after=w['guess'],late=1.4)]
