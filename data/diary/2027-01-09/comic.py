from ink import *

CARD='09-eremit'

def comic(w):
    clothes=''.join(shape([(x,60),(x+66,60),(x+74,220),(x-8,220)],c,5,False)+line([(x+33,60),(x+33,30)],5) for x,c in ((70,RED),(165,'#9cc0b8'),(330,'#b7a3c9'),(425,GOLD)))
    yield '#4a4458',line([(0,30),(560,30)],9)+clothes+''.join(rect(90,y,380,38,c) for y,c in ((470,'#9cc0b8'),(430,'#e9b7a4'),(392,PAPER)))+loaf(235,394,look=(1,-1),eyes='big',mouth='smile')+says(398,268,290,72,w[0][0],(540,340),40)
    yield SKY,floor(440)+sofa(60,470,320)+loaf(220,386,eyes='half',mouth='grin')+shape([(430,300),(520,300),(520,430),(420,430)],'#6f7f6a')+shape([(420,400),(500,390),(500,470),(330,472),(326,440)],'#6f7f6a')+shape([(300,440),(336,436),(338,474),(296,474)],GREY)+shape(oval(308,452,9,10),SKIN,4,off=0)
