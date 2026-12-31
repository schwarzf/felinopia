from ink import *

CARD='13-tod'

def comic(w):
    post=line([(230,440),(200,140)],44)+line([(230,440),(200,140)],32,WOOD)+''.join(line([(212+i*4-14,170+i*36),(244+i*4-14,182+i*36)],5) for i in range(7))+rect(140,430,180,26,'#9c8468')+turn(rect(-70,-12,140,24,'#9c8468'),200,136,-9)
    yield SKY,floor(430)+post+sit(390,480,look=(-1,-.4),eyes='big',mouth='sad')+limb([(345,400),(300,380),(252,372)])+text(440,120,w[0][0],50,RED,8)
    flag=lambda x,y,c:line([(x,y),(x,y-54)],6)+shape([(x,y-54),(x+46,y-42),(x,y-28)],c,4,False)
    tower=lambda x,y,w:box(x,y,w,470-y)+''.join(rect(x+i*w/3+3,y-20,w/3-12,22,WOOD) for i in range(3))
    hole=lambda x,y:shape(oval(x,y,20,24),INK,5,off=0)
    yield PAPER,rays(280,170,170,420,20,GOLD,8)+floor(450)+head(280,170,60,eyes='half',mouth='grin')+shape([(246,112),(250,66),(268,90),(280,58),(292,90),(312,66),(314,112)],GOLD,5,False)+tower(40,260,130)+tower(390,260,130)+tower(180,226,200)+hole(105,340)+hole(455,340)+hole(280,320)+shape([(240,470),(240,410),(280,385),(320,410),(320,470)],INK,5,False,off=0)+flag(70,240,RED)+flag(480,240,'#7f9f97')
