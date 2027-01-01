from story import *

def clock(): return rect(-62,-44,124,88,RED)+text(0,14,'5:00',52,PAPER)
def bed(): return rect(-20,330,470,70,'#b7a3c9')+shape([(20,250),(170,240),(180,330),(10,335)])+rect(-20,400,24,80,WOOD)+rect(420,400,24,80,WOOD)+shape([(60,300),(66,240),(130,226),(160,262),(150,318)],SKIN)+line([(86,262),(102,268)],5)+line([(122,256),(138,258)],5)+line([(96,298),(120,294)],4)
def pen(): return line([(-34,0),(34,0)],14)+line([(-30,0),(26,0)],6,GOLD)
def glasses(): return shape(oval(-24,-16,18,16))+shape(oval(24,-16,18,16))+line([(-6,-16),(6,-16)],5)
def book(): return rect(-44,-26,88,26,'#7f9f97')+line([(-38,-8),(40,-8)],4,PAPER)
def man(): return shape(oval(400,390,78,70))+shape(oval(400,260,56,52))+shape([(352,232),(350,180),(384,212)],PAPER,5,False)+shape([(448,232),(450,180),(416,212)],PAPER,5,False)+''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{INK}"/>' for x,y in ((380,252),(420,252),(400,365),(400,400)))+shape([(400,264),(446,274),(400,280)],'#ee8f3c',4,False)
def flakes(): return ''.join(f'<circle cx="{(i*97)%560}" cy="{(i*173)%900-300}" r="{4+i%5}" fill="{PAPER}"/>' for i in range(44))
def falling(draw,x,at): return layer(draw,x,300,to=[30,300],go=at,dur=.5,turn=120)

def story(w): return [
    scene(3.5,'#7f9bb8',w['start'],gold(),ground(),taro(200,530,k=1.2,look=(1,-.4),eyes='big',mouth='grin'),layer(clock,430,330,'swing',pop=True,at=.4)),
    scene(4.5,'#7f9bb8',w['nose'],ground(),layer(bed),taro(300,334,side=1,look=(-1,.4),eyes='big'),layer(lambda:limb([(0,0),(-62,-5),(-126,1)]),262,275,'bob',at=1.1,start=[130,-40]),after=w['nothing'],late=2.3),
    scene(4,SKY,w['push'],ground(),layer(lambda:rect(250,300,340,26,WOOD)+rect(500,326,26,140,WOOD)),taro(140,520,side=-1,look=(1,-.3),eyes='half',mouth='grin'),
        falling(pen,300,.9),falling(glasses,390,1.7),falling(book,490,2.5),layer(lambda:limb([(-90,40),(-30,10),(20,0)]),250,290,'bob'),shout(w['clack'],190,160,1.2,70,until=1.7),shout(w['clack'],380,130,2,80,a=7,until=2.5),shout(w['clack'],270,140,2.8,100)),
    scene(3.5,'#7f9bb8',w['sing'],ground(),taro(180,530,'pulse',k=1.15,eyes='shut',mouth='open'),shout(w['song'],300,180,.4,110,fit=440),layer(lambda:says(0,0,250,92,w['five'],(90,110),54),400,300,at=1.6,pop=True)),
    scene(4,PAPER,w['window'],ground(),layer(lambda:window(200,30,330,330,'#9db6cf')),layer(lambda:f'<clipPath id="w"><rect x="205" y="35" width="320" height="320"/></clipPath><g clip-path="url(#w)">{flakes()}</g>'),person(PAPA,330,start=[420,0],dur=1.2),taro(140,520,look=(1,-.8),eyes='big')),
    scene(4.5,'#7f9bb8',w['snow'],layer(lambda:f'<rect y="430" width="560" height="500" fill="{PAPER}"/>'+line([(-10,432),(200,426),(400,436),(580,428)],5)),layer(flakes,to=[10,130],dur=4.5),layer(man,pop=False,start=[0,500]),taro(170,500,look=(1,-.3),eyes='half',mouth='grin'),after=w['me'],late=1.6)]
