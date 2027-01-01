from story import *

def flute(): return turn(rect(0,-9,170,18,WOOD)+''.join(f'<circle cx="{x}" r="5" fill="{INK}"/>' for x in (60,85,110,135)),0,0,14)
def note(): return f'<ellipse rx="15" ry="11" fill="{INK}"/>'+line([(13,0),(13,-54),(36,-42)],6)
def clothes(): return line([(0,-40),(560,-40)],9)+''.join(shape([(x,0),(x+66,0),(x+74,180),(x-8,180)],c,5,False)+line([(x+33,0),(x+33,-38)],5) for x,c in ((40,RED),(135,'#9cc0b8'),(345,'#b7a3c9'),(440,GOLD)))
def pile(): return ''.join(rect(90,y,380,38,c) for y,c in ((470,'#9cc0b8'),(430,'#e9b7a4'),(392,PAPER)))
def papa(): return shape([(430,300),(520,300),(520,430),(420,430)],'#6f7f6a')+shape([(420,400),(500,390),(500,470),(330,472),(326,440)],'#6f7f6a')+shape([(300,440),(336,436),(338,474),(296,474)],GREY)+shape(oval(308,452,9,10),SKIN,4,off=0)
DARK='#4a4458'

def story(w): return [
    scene(3.5,PAPER,w['start'],ground(),person(BEN,370,gap=62),layer(flute,330,110,'swing'),*(layer(note,330-i*75,120+i%2*50,'swing',.3+i*.4,pop=True) for i in range(4)),taro(160,520,'shake',eyes='tight',mouth='sad')),
    scene(4,DARK,w['hide'],layer(clothes),layer(pile),layer(lambda:loaf(0,0,eyes='half',mouth='grin'),265,394,'breathe',start=[0,-420]),after=w['secret'],late=1.5),
    scene(5,DARK,w['search'],layer(clothes),layer(pile),layer(lambda:loaf(0,0,look=(1,-1),eyes='big',mouth='smile'),235,394,'breathe'),layer(lambda:says(0,0,300,88,w['call'],(160,90),54),330,90,at=.5,until=2.4,pop=True),layer(lambda:says(0,0,370,88,w['best'],(150,90),50),300,150,at=2.5,pop=True),after=w['listen'],late=3.2),
    scene(4,DARK,w['papa'],gold(),layer(pile),layer(lambda:loaf(0,0,look=(0,0),eyes='huge',mouth='open'),265,394,'breathe'),shout(w['forever'],280,120,1.1,110,fit=480)),
    scene(3.5,PAPER,w['out'],ground(),layer(lambda:bowl(0,0,True),430,520),taro(170,520,look=(1,.5),eyes='big',mouth='smile',start=[-380,0],dur=.8),after=w['tin'],late=1.3),
    scene(4,SKY,w['sofa'],ground(),layer(lambda:sofa(60,470,320)),layer(lambda:loaf(0,0,eyes='half',mouth='grin'),220,386,'breathe'),layer(papa,at=.8,start=[300,0]),*hearts(240,190,1.5),after=w['said'],late=1.4)]
