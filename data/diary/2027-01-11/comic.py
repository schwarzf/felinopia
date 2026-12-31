from ink import *

CARD='11-gerechtigkeit'

def comic(w):
    def food(x,y,n,r): return ''.join(shape(oval(x+(i%4-1.5)*r*1.9,y-r-(i//4)*r*1.5,r,r*.8),'#b98352',3,off=0) for i in range(n))
    yield SKY,floor(430)+sit(140,440,-1,look=(1,1),eyes='huge',mouth='open')+sit(410,440,1,KNOEDEL,1.35,look=(-1,.6),eyes='big',mouth='smile')+food(180,476,4,14)+shape([(120,470),(240,470),(220,505),(140,505)],RED,5,False)+food(370,478,8,9)+shape([(310,470),(430,470),(410,505),(330,505)],GOLD,5,False)+text(180,130,w[0][0],62,RED,-8)
    pan=lambda x,y:line([(x,150+(y-300)*.35),(x-62,y)],4)+line([(x,150+(y-300)*.35),(x+62,y)],4)
    dish=lambda x,y:shape([(x-70,y),(x+70,y),(x+36,y+26),(x-36,y+26)],GOLD,5,False)
    yield PAPER,floor(440)+rect(270,120,20,330,GOLD)+rect(220,440,120,24,GOLD)+line([(120,178),(280,140),(440,108)],14)+line([(120,178),(280,140),(440,108)],6,GOLD)+pan(120,370)+food(120,370,4,17)+dish(120,370)+pan(440,240)+food(440,240,7,10)+dish(440,240)+turn(head(0,0,58,look=(-1,.6),eyes='big',mouth='sad'),70,455,-6)+turn(head(0,0,58,look=(-1,0),eyes='half',fill=KNOEDEL),470,440,0)
