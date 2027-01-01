from ink import *

def tall(who): return legs(0,0,**who)+''.join(rect(i*78-26,-900,52,832,who['trousers'],5,off=0) for i in (0,1))
def cheese(): return shape([(-50,8),(30,-26),(30,26),(-50,30)],GOLD,5,False)+''.join(shape(oval(x,y,6,6),'#d99a22',2,off=0) for x,y in ((-14,16),(12,2)))
def ham(): return shape(oval(0,0,46,31),'#e9938c')+shape(oval(8,-3,13,9),PAPER,4,off=0)+line([(-36,14),(-10,24),(20,22)],5,PAPER)
def button(): return shape(oval(0,0,32,32),'#7f9f97')+''.join(f'<circle cx="{x}" cy="{y}" r="5" fill="{INK}"/>' for x in (-9,9) for y in (-9,9))
def hand(): return arm([(330,-170),(210,-90),(60,0)],([(38,-8),(58,-10)],[(40,8),(60,8)]))+cheese()
def toss(side): return arm([(side*50,-760),(side*-14,-130),(0,0)],([(-10,2),(-12,20)],[(6,4),(6,22)]))
def shards(): return ''.join(shape([(x-a,y),(x+b,y-c),(x+a,y+6)],'#7f9f97',4,False) for x,y,a,b,c in ((-62,0,24,4,34),(0,8,18,-6,26),(52,-4,22,8,30),(-20,-20,14,3,20)))

def sprites(w): return {
 'sly':lambda:sit(0,0,-1,look=(0,0),eyes='half',mouth='grin'),
 'slyR':lambda:sit(0,0,-1,look=(1,0),eyes='half',mouth='grin'),
 'slyL':lambda:sit(0,0,-1,look=(-1,0),eyes='half',mouth='grin'),
 'watch':lambda:sit(0,0,-1,look=(1,-.7),eyes='big'),
 'shock':lambda:sit(0,0,-1,look=(1,.2),eyes='huge'),
 'scared':lambda:sit(0,0,-1,look=(0,-.5),eyes='huge',mouth='open'),
 'happy':lambda:sit(0,0,-1,look=(1,-.4),eyes='big',mouth='smile'),
 'puzzled':lambda:sit(0,0,-1,look=(.4,-.9),eyes='big'),
 'ask':lambda:text(0,0,'?',90,RED),
 'papa':lambda:tall(PAPA),'mama':lambda:tall(MAMA),'ben':lambda:tall(BEN),'oma':lambda:tall(OMA),
 'table':lambda:rect(270,290,340,26,WOOD)+rect(330,316,26,140,WOOD),
 'cup':lambda:cup(0,0),
 'mandarin':lambda:shape(oval(0,0,22,21),'#ee8f3c')+line([(-3,-20),(5,-28)],5),
 'shards':shards,
 'crash':lambda:text(0,0,w['crash'],100,RED,fit=330),
 'left':lambda:toss(1),'right':lambda:toss(-1),
 'hand':hand,'cheese':cheese,'ham':ham,'button':button,
 'tell':lambda:says(0,0,350,92,w['tell'],(120,110),50),
 'me':lambda:text(0,0,w['me'],92,RED,fit=250),
 'itwasme':lambda:says(0,0,310,108,w['itwasme'],(125,150),66),
 'munch':lambda:text(0,0,w['munch'],54,RED,fit=170),
}
