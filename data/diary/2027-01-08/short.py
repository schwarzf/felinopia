from story import *

def hoover(face): return line([(40,-120),(110,-230),(170,-150),(165,-30)],26)+line([(40,-120),(110,-230),(170,-150),(165,-30)],15,GREY)+rect(125,-34,90,26,GREY)+shape([(-90,-20),(-84,-100),(-20,-140),(60,-120),(84,-20)],RED)+shape(oval(-56,-16,24,24),GREY)+shape(oval(52,-16,24,24),GREY)+face
def angry(): return hoover(line([(-45,-94),(-15,-78)],7)+line([(47,-94),(17,-78)],7)+line([(-35,-46),(-15,-58),(1,-44),(19,-58),(37,-46)],6))
def asleep(): return hoover(line([(-40,-72),(-15,-66)],6)+line([(15,-66),(40,-72)],6))
def crumb(): return shape(oval(0,0,9,7),'#b98352',3,off=0)
def couch(): return rect(-20,120,600,250,'#7f9f97')+line([(280,130),(280,360)],5)+f'<rect x="0" y="372" width="560" height="110" fill="{INK}"/>'
def glow(): return f'<circle cx="-24" r="19" fill="{GOLD}"/><circle cx="24" r="19" fill="{GOLD}"/><circle cx="-24" r="6" fill="{INK}"/><circle cx="24" r="6" fill="{INK}"/>'
def toes(): return ''.join(rect(x,0,52,42)+line([(x+12,0),(x+12,42)],8,RED)+line([(x+34,0),(x+34,42)],8,RED) for x in (0,62))
def cable(): return line([(-10,-6),(-90,24),(-190,0),(-280,40)],8)+rect(-14,-20,34,30)+line([(20,-12),(36,-12)],6)+line([(20,2),(36,2)],6)
def socket(): return rect(0,0,70,76)+f'<circle cx="24" cy="38" r="5" fill="{INK}"/><circle cx="46" cy="38" r="5" fill="{INK}"/>'

def story(w): return [
    scene(3.5,NIGHT,w['start'],ground('#4a4458'),layer(lambda:rays(0,0,150,420,18,RED,7),250,330,'spin'),layer(angry,250,470,'shake',k=1.25,start=[0,300],at=.3)),
    scene(4.5,SKY,w['roar'],ground(),*(layer(crumb,330+i*45,455+i%2*14,to=[70-i*45,-25],go=.9+i*.35,dur=.4,until=1.3+i*.35) for i in range(4)),layer(angry,190,460,'shake',start=[-420,0],dur=1),shout(w['noise'],290,140,1,130,fit=500)),
    scene(4.5,SKY,w['brave'],ground(),layer(couch),layer(glow,170,425,'shake'),layer(toes,390,410),after=w['chance'],late=1.6),
    scene(4,PAPER,w['tail'],ground(),layer(socket,460,250),layer(cable,420,300,to=[-120,60],go=1.5,dur=.35),taro(150,520,look=(1,-.6),eyes='huge',mouth='smile'),shout(w['plop'],330,140,1.7,120,fit=400)),
    scene(4,PAPER,w['sweet'],gold(),ground(),layer(asleep,250,470,k=1.15),taro(225,328,look=(0,0),eyes='half',mouth='grin',start=[0,-500]),layer(lambda:text(0,0,'Z',56),440,140,'bob',1.5,pop=True)),
    scene(3.5,SKY,w['paw'],ground(),person(LOTTE,350,gap=62),taro(190,520,look=(1,-.7),eyes='big',mouth='smile'),*hearts(280,210,.6),after=w['next'],late=1.2)]
