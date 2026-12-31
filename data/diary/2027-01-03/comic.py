from ink import *

CARD='03-herrscherin'

def comic(w):
    sink=shape([(110,280),(450,280),(410,400),(150,400)],PAPER)+rect(250,400,60,130)+line([(280,130),(280,70),(330,60),(345,110)],20)+line([(280,130),(280,70),(330,60),(345,110)],10,GREY)
    drops=''.join(line([(345+d,130+k),(345+d,152+k)],7,'#6fa3c4') for d,k in ((0,0),(-8,40),(8,70)))
    yield SKY,floor(460)+''.join(rect(120+i*56,300,44,140,PAPER) for i in range(6))+rect(100,280,360,24)+loaf(280,284,look=(0,1),eyes='huge')
    yield PAPER,line([(280,130),(280,290)],20)+loaf(290,300,eyes='tight',mouth='open')+sink+drops+text(120,130,w[1][0],60,RED,-10)
    belly=shape([(120,330),(200,285),(330,290),(440,330),(440,400),(120,400)],'#d58f9a')
    yield SKY,floor(450)+sofa(60,480,440)+belly+loaf(270,310,eyes='shut',mouth='smile')+text(420,120,'Z',70)+text(470,75,'z',50)
    yield PAPER,floor(430)+legs(70,440,gap=62,**PAPA)+legs(250,440,gap=62,**BEN)+legs(420,440,gap=62,**LOTTE)+rect(120,478,320,16,WOOD)+cup(210,478)+shape([(290,440),(400,440),(375,478),(315,478)],RED,5,False)+says(280,150,260,100,w[3][0],(420,245),64)
