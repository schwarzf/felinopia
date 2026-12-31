from ink import *

CARD='08-kraft'

def eyes(x,y): return (f'<circle cx="{x+d}" cy="{y}" r="14" fill="{GOLD}"/><circle cx="{x+d}" cy="{y}" r="4" fill="{INK}"/>' for d in (-18,18))

def comic(w):
    vacuum=lambda x,y,face:line([(x+40,y-120),(x+110,y-230),(x+170,y-150),(x+165,y-30)],26)+line([(x+40,y-120),(x+110,y-230),(x+170,y-150),(x+165,y-30)],15,GREY)+rect(x+125,y-34,90,26,GREY)+shape([(x-90,y-20),(x-84,y-100),(x-20,y-140),(x+60,y-120),(x+84,y-20)],RED)+shape(oval(x-56,y-16,24,24),GREY)+shape(oval(x+52,y-16,24,24),GREY)+face
    angry=line([(170,310),(200,326)],7)+line([(262,310),(232,326)],7)+line([(180,372),(200,360),(216,374),(234,360),(252,372)],6)
    yield SKY,floor(440)+vacuum(215,450,angry)+text(190,150,w[0][0],64,RED,-8)+rect(395,210,200,190,'#7f9f97')+f'<rect x="398" y="400" width="170" height="62" fill="{INK}"/>'+''.join(eyes(440,428))+rect(505,424,70,30)+line([(522,424),(522,454)],7,RED)+line([(542,424),(542,454)],7,RED)
    yield PAPER,floor(440)+vacuum(230,460,line([(180,398),(205,404)],6)+line([(235,404),(260,398)],6))+sit(205,336,-1,look=(0,0),eyes='half',mouth='grin')+line([(150,470),(90,490),(50,470)],6)+rect(24,452,30,26)+legs(470,440,gap=60,**LOTTE)
