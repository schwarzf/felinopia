from story import *

def post(): return line([(0,0),(0,-300)],46)+line([(0,0),(0,-300)],34,WOOD)+''.join(line([(-16,-270+i*36),(16,-258+i*36)],5) for i in range(7))+rect(-90,-10,180,26,'#9c8468')+rect(-70,-316,140,26,'#9c8468')
def hole(x,y): return shape(oval(x,y,20,24),INK,5,off=0)
def flag(c): return line([(0,0),(0,-64)],6)+shape([(0,-64),(54,-50),(0,-34)],c,4,False)
def tower(x,y,w): return box(x,y,w,470-y)+''.join(rect(x+i*w/3+3,y-20,w/3-12,22,WOOD) for i in range(3))
def castle(): return tower(40,260,130)+tower(390,260,130)+tower(180,226,200)+hole(105,340)+hole(455,340)+hole(280,320)+shape([(240,470),(240,410),(280,385),(320,410),(320,470)],INK,5,False,off=0)
def king(): return head(0,0,64,eyes='half',mouth='grin')+shape([(-36,-60),(-32,-108),(-13,-82),(0,-116),(13,-82),(33,-108),(36,-60)],GOLD,5,False)

def story(w): return [
    scene(3.5,SKY,w['start'],ground(),layer(post,80,470,turn=82,go=.9,dur=.5),taro(455,520,side=1,look=(-1,-.3),eyes='huge',mouth='open'),shout(w['crash'],280,130,1.4,110,fit=460)),
    scene(4,PAPER,w['papa'],ground(),layer(post,130,470,a=-9),person(PAPA,410,start=[300,0],gap=62),taro(290,520,look=(1,-.8),eyes='half',start=[-200,0],at=.9),after=w['no'],late=1.6),
    scene(4.5,SKY,w['bye'],ground(),layer(post,190,470,a=-9),person(LOTTE,430,gap=62),taro(330,520,side=1,look=(-1,-.3),eyes='big',mouth='sad'),layer(lambda:limb([(60,20),(20,0),(-40,-20)]),262,410,'bob'),shout(w['scratch'],330,130,1,80,fit=300),after=w['friend'],late=2.2),
    scene(3.5,GREY,w['empty'],ground(),taro(280,500,k=.8,look=(0,.8),eyes='big',mouth='sad')),
    scene(4,PAPER,w['boxes'],ground(),*(layer(lambda:box(-62,-74,124,74),x,y,start=[0,-700],at=.2+i*.35,dur=.45) for i,(x,y) in enumerate(((120,480),(250,480),(380,480),(185,404),(315,404),(445,404),(250,328),(380,328)))),),
    scene(4.5,SKY,w['king'],gold(),ground(),layer(king,280,178,'breathe',start=[0,200],at=.9),layer(castle,start=[0,520],dur=.8),layer(lambda:flag(RED),70,240,'swing',at=.8,pop=True),layer(lambda:flag('#7f9f97'),470,240,'swing',at=1,pop=True),after=w['mine'],late=1.6)]
