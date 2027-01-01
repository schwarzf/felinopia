from story import *

def desk(): return rect(-20,390,620,28,WOOD)+rect(60,418,26,300,WOOD)+rect(470,418,26,300,WOOD)
def deck(): return card(150,376,80)+card(400,378,-84,1,'moon')+card(455,368,60,1,'sun')+card(110,384,97,1,'sun')
def reach(): return arm([(330,-200),(150,-90),(0,0)],([(-18,-6),(-2,4)],))

def story(w): return [
    scene(3.5,SKY,w['start'],gold(),ground(),layer(desk),layer(deck),taro(270,390,eyes='half',mouth='grin')),
    scene(4,SKY,w['sit'],ground(),layer(desk),layer(deck),taro(270,390,look=(1,-1),mouth='smile'),layer(reach,470,310,'bob',start=[300,-120],at=.6),layer(lambda:says(0,0,330,84,w['move'],(130,110),44),250,70,at=1.2,pop=True)),
    scene(4.5,SKY,w['shift'],ground(),layer(desk),layer(deck),layer(lambda:rays(0,0,50,130,14,RED,6),235,350,'spin',at=1.5,pop=True),layer(lambda:card(0,0,0,1.5,'star'),235,350,'pulse',at=.9),taro(270,390,look=(-1,.3),eyes='big',mouth='smile',to=[150,0],go=.9,dur=.7),after=w['drawn'],late=2),
    scene(4,PAPER,w['late'],ground(),person(PAPA,45,at=.9,start=[-300,0],gap=58),person(MAMA,180,at=1.5,start=[0,-800],gap=58),person(BEN,320,at=2.1,start=[0,-800],gap=58),person(LOTTE,455,at=2.7,start=[300,0],gap=58),taro(280,520,look=(0,-1),eyes='big')),
    scene(4,SKY,w['what'],ground(),person(OMA,370,start=[300,0],dur=1),taro(150,520,look=(1,-.7),eyes='half',mouth='smile'),layer(lambda:says(0,0,380,140,w['always'],(-120,170),50),290,130,at=1.5,pop=True)),
    scene(4,PAPER,w['since'],gold(),ground(),taro(280,530,k=1.3,eyes='half',mouth='grin'),*hearts(420,200,.8),after=w['tradition'],late=1.4)]
