from story import *

def back(): return tail([(40,-20),(110,-10),(140,-60),(118,-90)])+fur([(-58,-8),(-60,-60),(-34,-110),(34,-110),(60,-60),(58,-8),(0,0)])+fur([(-54,-130),(-52,-200),(-12,-166)],h=3)+fur([(54,-130),(52,-200),(12,-166)],h=3)+fur(oval(0,-125,62,50))
def washer(): return rect(120,110,320,350,PAPER)+line([(120,170),(440,170)],5)+shape(oval(170,140,14,14),RED,4)+shape(oval(210,140,14,14),GOLD,4)+shape(oval(280,310,120,116,18),'#8fb3c9',9,off=0)
def sock(c=RED): return shape([(-20,-44),(20,-48),(24,8),(58,24),(54,46),(-10,40)],c,5,False)
def star(): return f'<path d="M0 -26L7 -7L26 0L7 7L0 26L-7 7L-26 0L-7 -7Z" fill="{GOLD}" stroke="{INK}" stroke-width="4"/>'
def trophy(): return shape([(-50,-130),(50,-130),(34,-60),(0,-44),(-34,-60)],GOLD)+rect(-8,-46,16,30,GOLD)+rect(-34,-18,68,20,WOOD)+line([(-50,-118),(-76,-100),(-40,-72)],6)+line([(50,-118),(76,-100),(40,-72)],6)
def hand(): return arm([(330,-200),(150,-60),(0,0)],([(-22,-6),(-2,-8)],[(-20,10),(0,10)]))+turn(sock('#f0a9a0'),-34,48,0,.7)

def story(w): return [
    scene(3.5,SKY,w['start'],ground(),layer(washer),layer(lambda:sock(),280,310,'swing'),layer(back,280,530,'breathe')),
    scene(4.5,SKY,w['up'],ground(),layer(washer),layer(lambda:sock(),240,375,to=[30,-135],go=.2,dur=1,turn=90,until=1.5),layer(lambda:sock(),270,240,at=1.5,to=[20,140],go=1.5,dur=.6,turn=140,until=2.4),layer(lambda:sock(),290,380,at=2.4,to=[-20,-140],go=2.5,dur=.9,turn=-120),layer(back,280,530,'breathe'),after=w['down'],late=1.7),
    scene(4,PAPER,w['spin'],ground(),taro(280,520,'swing',look=(1,-1),eyes='huge',mouth='open',k=1.15),*(layer(star,x,y,'spin',pop=True,at=.2+i*.15) for i,(x,y) in enumerate(((105,230),(165,135),(395,135),(455,230)))),shout(w['bonk'],280,62,1.8,80,a=-4)),
    scene(4,SKY,w['papa'],ground(),person(PAPA,400,start=[400,0],dur=.5),taro(150,520,look=(1,-.8),eyes='huge'),shout(w['lucky'],280,140,.8,96,fit=500)),
    scene(4,PAPER,w['small'],ground(),layer(lambda:rays(0,0,70,150,14,GOLD,7),346,226,'spin',at=.7,pop=True),layer(hand,380,180,'bob',start=[300,-100],at=.2),taro(160,520,look=(1,-.8),eyes='huge',mouth='open'),after=w['toe'],late=1.8),
    scene(4,SKY,w['won'],gold(),ground(),layer(trophy,400,500,'pulse',at=.4,pop=True,k=1.5),taro(180,520,eyes='half',mouth='grin'),after=w['years'],late=1.3)]
