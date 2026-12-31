from ink import *

CARD='02-hohepriesterin'

def comic(w):
    pieces=''.join(shape([(x-a,y),(x+b,y-c),(x+a,y+6)],'#7f9f97',4,False) for x,y,a,b,c in ((300,470,24,4,34),(355,480,18,-6,26),(400,466,22,8,30),(335,448,14,3,20)))
    mandarin=''.join(shape(oval(x,y,21,20),'#ee8f3c') for x,y in ((290,110),(385,70),(470,130)))
    cheese=shape([(300,300),(372,276),(372,318),(300,322)],GOLD,5,False)+''.join(shape(oval(x,y,5,5),'#d99a22',2,off=0) for x,y in ((330,308),(354,298)))
    yield SKY,floor(430)+legs(425,440,**BEN)+mandarin+pieces+text(290,385,w[0][0],50,RED,-6)+sit(130,470,-1,look=(1,.2),eyes='huge')
    yield PAPER,floor(440)+sit(180,470,-1,look=(1,0),eyes='half',mouth='grin')+arm([(580,170),(500,230),(400,290)],([(378,282),(398,280)],[(380,298),(400,298)]))+cheese+says(360,80,300,84,w[1][0],(500,170),40)
