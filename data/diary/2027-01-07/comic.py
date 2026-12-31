from ink import *

CARD='07-wagen'

def comic(w):
    wheels=lambda x:shape(oval(x,440,30,30),GREY)+shape(oval(x,440,9,9))
    auto=head(250,270,60,look=(1,0),eyes='half',mouth='grin')+box(140,310,230,120,'TARO 1')+wheels(195)+wheels(315)
    yield SKY,floor(440)+legs(440,440,**BEN)+arm([(520,-20),(440,190),(418,325)],([(404,322),(406,340)],[(418,326),(418,344)]))+line([(368,372),(395,366),(414,346)],6,RED)+auto+text(90,250,w[0][0],52,RED,-14)+''.join(line([(30,y),(100,y)],5) for y in (330,365,400))
    washing=''.join(shape(oval(x,y,rx,ry),c) for x,y,rx,ry,c in ((280,430,220,70,PAPER),(170,390,110,60,'#b7a3c9'),(390,385,120,64,'#9cc0b8'),(280,350,120,60,'#e9b7a4')))
    sock=shape([(300,120),(342,112),(350,170),(386,186),(380,208),(318,200)],GOLD,5,False)
    yield PAPER,rays(280,300,210,400,18,GOLD,8)+floor(460)+head(280,250,66,eyes='big',mouth='grin')+sock+washing
