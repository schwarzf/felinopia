"""Zeichnungen für das Video, mit den Wörtern einer Sprache aus words.json. Jede gibt es dreimal leicht anders, so zittert die Linie.
python3 video/sprites.py de"""
import json,sys
from pathlib import Path
HERE=Path(__file__).parent; sys.path.insert(0,str(HERE.parent/'tools'))
from ink import *
from ink import seed

w=json.loads((HERE/'words.json').read_text(encoding='utf-8'))[sys.argv[1]]
def jump():
    return tail([(150,130),(90,100),(60,150),(20,120)])+fur([(130,150),(180,105),(270,120),(320,165),(280,215),(180,200)])+''.join(limb(q) for q in ([(160,185),(120,225),(78,232)],[(185,195),(160,250),(120,275)],[(285,195),(335,240),(385,238)],[(260,205),(300,262),(345,280)]))+head(330,140,58,eyes='huge',mouth='open',tilt=14)
def shout(w,h,words,size): return shape([(-w/2,-h/3),(-w/2+30,-h/2),(-w/4,-h/2+12),(0,-h/2-14),(w/4,-h/2+10),(w/2-20,-h/2),(w/2,-h/4),(w/2-14,0),(w/2+8,h/3),(w/3,h/2-6),(0,h/2+12),(-w/3,h/2-8),(-w/2-6,h/3),(-w/2+12,0)],PAPER,5,False)+text(0,size*.33,words,size,RED,fit=w-40)
S={
 'sit_a':lambda:sit(0,0,-1,look=(0,-1),eyes='big',mouth='flat'),
 'sit_b':lambda:sit(0,0,-1,look=(1,-.6),eyes='half',mouth='flat'),
 'floor':lambda:floor(440),
 'shout1':lambda:shout(330,120,w['down'],62),'shout2':lambda:shout(280,104,w['down'],50),'shout3':lambda:shout(300,110,w['down'],56),
 'shelf':lambda:rect(-20,282,320,22,WOOD)+line([(250,306),(250,350),(205,306)],5,INK,False),
 'plan':lambda:sit(0,0,-1,look=(1,1),eyes='half',mouth='grin'),
 'mine':lambda:thinks(370,30,200,84,w['mine'],(225,85),54),
 'box':lambda:box(0,0,200,130,w['box']),'flaps':lambda:flaps(0,0,200),
 'rays':lambda:rays(0,0,150,620,24,'#8fb3ad',5),'gold':lambda:rays(0,0,160,640,22,GOLD,10),
 'jump':jump,
 'peek':lambda:head(0,0,60,eyes='huge',mouth='open'),'paws':lambda:fur(oval(-45,52,17,14))+fur(oval(45,52,17,14)),
 'boom':lambda:text(0,0,w['boom'],84,RED),
 'c0':lambda:card(0,0,0,1.5,'star'),'c1':lambda:card(0,0,0,1.5,'moon'),'c2':lambda:card(0,0,0,1.5,'sun'),
 'oma':lambda:legs(0,12,**OMA)+''.join(rect(i*78-26,-900,52,838,GREY,5,off=0) for i in (0,1)),
 'named':lambda:sit(0,0,-1,look=(1,-1),mouth='smile')+card(2,-258,80,.95),
 'say':lambda:says(195,30,340,96,w['name'],(366,150),54),
 'wink':lambda:sit(0,0,-1,look=(0,.4),eyes='big',mouth='grin'),'blink':lambda:sit(0,0,-1,eyes='shut',mouth='grin'),
 'heart':lambda:heart(0,0,1),
 'plate':lambda:rect(-266,-74,532,148,GOLD,10),
}
out={}
for k,f in S.items():
    out[k]=[]
    for v in range(3): seed(f'{k}{v}'); out[k].append(f())
print(json.dumps(out))
