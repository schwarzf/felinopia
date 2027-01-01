from story import *

def pane(): return window(250,60,270,340,NIGHT)
def bars(): return line([(385,60),(385,400)],7,INK,False)+rect(236,400,298,18,PAPER)
def hat(): return shape([(-42,0),(-22,-24),(20,-24),(42,0)])
def twin(**k): return layer(lambda:f'<g opacity=".6">{sit(0,0,1,**k)}</g>',382,398,'swing')
def dumpling(**k): return lambda:sit(0,0,1,KNOEDEL,1.35,**k)+turn(hat(),0,-216,0)

def story(w): return [
    scene(3.5,SAND,w['start'],ground(WOOD),layer(pane),twin(look=(-1,0),eyes='half'),layer(bars),taro(130,510,look=(1,-.3),eyes='big')),
    scene(4.5,SAND,w['copies'],ground(WOOD),layer(pane),twin(look=(-1,0),eyes='half'),layer(bars),taro(130,510,'swing',look=(1,0),eyes='half'),layer(lambda:thinks(0,0,200,80,w['cheeky'],(0,120)),130,130,at=1.6,pop=True)),
    scene(4,PAPER,w['ben'],ground(),person(BEN,370,start=[300,0]),taro(160,520,look=(1,-.8),eyes='half'),after=w['knew'],late=1.6),
    scene(4.5,SAND,w['then'],ground(WOOD),layer(pane),layer(dumpling(eyes='tight',mouth='open'),385,398,'shake'),layer(bars),taro(130,510,look=(1,-.2),eyes='huge',mouth='open',to=[-25,-50],go=.9,dur=.25),shout(w['sneeze'],300,48,.7,84,a=-3,fit=420),after=w['notme'],late=2),
    scene(3.5,SKY,w['dumpling'],gold(PAPER),ground(PAPER),layer(dumpling(look=(0,0),eyes='big',mouth='smile'),280,530,'breathe',k=1.3),after=w['next'],late=1.2),
    scene(4,SAND,w['noses'],ground(WOOD),layer(pane),layer(dumpling(eyes='shut',mouth='smile'),345,398,'breathe',start=[60,0]),layer(lambda:rect(236,400,298,18,PAPER)),taro(165,500,k=1.15,eyes='shut',mouth='smile',start=[-70,0]),*hearts(262,120,1.1))]
