from story import *

def wheel(): return shape(oval(0,0,30,30),GREY)+line([(-28,0),(28,0)],5)+line([(0,-28),(0,28)],5)
def car(**k): return lambda:head(-5,-130,64,**k)+box(-115,-90,230,120,'TARO 1')
def drive(x,y,**k):
    move={key:k.pop(key) for key in ('start','to','go','dur') if key in k}; idle=k.pop('idle','bob'); return [layer(car(**k),x,y,idle,**move),layer(wheel,x-62,y+42,'spin',**move),layer(wheel,x+62,y+42,'spin',**move)]
def washing(): return ''.join(shape(oval(x,y,rx,ry),c) for x,y,rx,ry,c in ((0,80,230,80,PAPER),(-110,40,110,60,'#b7a3c9'),(110,35,120,64,'#9cc0b8'),(0,0,120,60,'#e9b7a4')))
def sock(): return shape([(-25,-50),(17,-58),(25,0),(61,16),(55,38),(-7,30)],GOLD,5,False)
def wind(): return ''.join(line([(20,y),(110,y)],6) for y in (290,330,370))

def story(w): return [
    scene(3,PAPER,w['start'],gold(),ground(),*drive(280,410,start=[0,500],eyes='half',mouth='grin')),
    scene(5,SKY,w['motor'],ground(),person(BEN,440,start=[200,0],idle='bob'),layer(lambda:line([(310,372),(400,366),(470,330)],7,RED),idle='bob'),layer(wind,idle='shake'),*drive(225,410,look=(1,0),eyes='half',mouth='grin'),shout(w['brumm'],190,150,.9,110,fit=340)),
    scene(4.5,PAPER,w['apart'],ground(),person(BEN,25,gap=58),person(LOTTE,470,gap=58),layer(lambda:line([(60,330),(110,350),(165,366)],7,RED)+line([(395,366),(450,350),(500,330)],7,RED),idle='shake'),*drive(280,410,idle='shake',look=(0,-.3),eyes='huge'),shout(w['creak'],280,110,1.2,90)),
    scene(3.5,SKY,w['ask'],gold(),ground(),*drive(280,420,look=(0,0),eyes='big'),layer(lambda:text(0,0,'?',110,RED),120,180,'swing',.8,pop=True),layer(lambda:text(0,0,'?',110,RED),440,180,'swing',1.1,pop=True)),
    scene(4,SKY,w['ahead'],ground(),layer(wind,idle='shake',until=2),*drive(120,420,start=[-300,0],to=[330,0],go=1.3,dur=.9,look=(1,0),eyes='huge',mouth='open'),layer(washing,430,370),shout(w['bump'],280,130,2.1,120,fit=440)),
    scene(4,PAPER,w['brake'],gold(),ground(),layer(lambda:head(0,0,78,eyes='big',mouth='grin'),280,275,'breathe',start=[0,200],at=.3),layer(sock,300,190,'swing',start=[0,200],at=.3),layer(washing,280,400),after=w['need'],late=1.3)]
