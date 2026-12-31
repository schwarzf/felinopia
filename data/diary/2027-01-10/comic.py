from ink import *

CARD='10-rad'

def back(x,y): return tail([(x+40,y-20),(x+110,y-10),(x+140,y-60),(x+118,y-90)])+fur([(x-58,y-8),(x-60,y-60),(x-34,y-110),(x+34,y-110),(x+60,y-60),(x+58,y-8),(x,y)])+fur([(x-54,y-130),(x-52,y-200),(x-12,y-166)],h=3)+fur([(x+54,y-130),(x+52,y-200),(x+12,y-166)],h=3)+fur(oval(x,y-125,62,50))

def card_star(x,y): return turn(f'<path d="M0 -26L7 -7L26 0L7 7L0 26L-7 7L-26 0L-7 -7Z" fill="{GOLD}" stroke="{INK}" stroke-width="4"/>',x,y,0)

def comic(w):
    def washer(view): return rect(120,110,320,350,PAPER)+line([(120,170),(440,170)],5)+shape(oval(170,140,14,14),RED,4)+shape(oval(210,140,14,14),GOLD,4)+shape(oval(280,310,120,116,18),'#8fb3c9',9,off=0)+view
    sock=lambda x,y,angle,c=RED,k=1:turn(shape([(-20,-44),(20,-48),(24,8),(58,24),(54,46),(-10,40)],c,5,False),x,y,angle,k)
    yield SKY,floor(450)+washer(sock(280,240,20)+line([(200,370),(250,390),(330,385),(365,350)],8,PAPER))+back(280,500)
    yield PAPER,floor(450)+washer(sock(230,350,-60)+line([(195,270),(240,235),(330,240),(365,280)],8,PAPER))+back(400,500)
    yield PAPER,rays(280,250,190,380,20,'#8fb3ad',6)+floor(450)+sit(280,480,look=(1,-1),eyes='huge',mouth='open',tilt=24)+''.join(card_star(x,y) for x,y in ((150,170),(230,110),(350,110),(430,180)))
    yield SKY,floor(450)+arm([(600,60),(520,130),(420,190)],([(398,184),(418,182)],[(400,200),(420,200)]))+sock(385,240,0,'#f0a9a0',.8)+rays(385,240,70,110,12,GOLD,6)+sit(170,480,-1,look=(1,-.6),eyes='huge')+says(210,80,270,80,w[3][0],(400,140),42)
