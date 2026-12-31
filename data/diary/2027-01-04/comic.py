from ink import *

CARD='04-herrscher'

def comic(_):
    bed=rect(-20,330,470,70,'#b7a3c9')+shape([(20,250),(170,240),(180,330),(10,335)])+rect(-20,400,24,80,WOOD)+rect(420,400,24,80,WOOD)
    nose=shape([(60,300),(66,240),(130,226),(160,262),(150,318)],SKIN)+line([(86,262),(102,268)],5)+line([(122,256),(138,258)],5)+line([(96,298),(120,294)],4)
    yield NIGHT,floor(470)+bed+nose+sit(300,334,look=(-1,.4),eyes='big')+limb([(262,275),(200,270),(136,276)])+rect(470,250,70,50,RED)+text(505,288,'5:00',30,PAPER)
    man=shape(oval(400,390,78,70))+shape(oval(400,260,56,52))+shape([(352,232),(350,180),(384,212)],PAPER,5,False)+shape([(448,232),(450,180),(416,212)],PAPER,5,False)+''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{INK}"/>' for x,y in ((380,252),(420,252),(400,365),(400,400)))+shape([(400,264),(446,274),(400,280)],'#ee8f3c',4,False)
    yield '#7f9bb8',f'<rect y="430" width="560" height="100" fill="{PAPER}"/>'+line([(-10,432),(200,426),(400,436),(580,428)],5)+snow()+man+sit(170,470,-1,look=(1,-.3),mouth='smile')
