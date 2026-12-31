from ink import *

PINK='#f0b9b4'
def tall(who,trousers,gap=78): return legs(0,0,**who,gap=gap)+''.join(rect(i*gap-26,-900,52,832,trousers,5,off=0) for i in (0,1))
def rabbit():
    ears=''.join(shape(oval(x,-95,17,52),PINK)+line([(x,-120),(x,-70)],6,RED) for x in (-22,24))
    return ears+shape(oval(0,-30,50,40),PINK)+''.join(f'<circle cx="{x}" cy="-36" r="5" fill="{INK}"/>' for x in (-17,17))+line([(-8,-18),(0,-12),(8,-18)],4)
def squeezed():
    return tail([(205,330),(160,370),(120,350),(100,390)])+fur([(180,215),(265,210),(285,300),(262,420),(235,445),(200,440),(172,330)])+limb([(208,430),(205,470)])+limb([(245,430),(250,472)])+head(218,170,64,eyes='tight',mouth='open',tilt=-7)
def arms():
    return arm([(330,-560),(372,-20),(392,150),(330,262),(222,268)],([(200,258),(217,261)],[(199,270),(216,273)]))+arm([(260,-560),(300,-20),(318,120),(292,225),(196,322)],([(177,318),(194,321)],[(182,331),(199,334)]))

def sprites(w): return {
 'proud':lambda:sit(0,0,-1,look=(0,0),eyes='half',mouth='grin'),
 'spark':lambda:f'<path d="M0 -30L8 -8L30 0L8 8L0 30L-8 8L-30 0L-8 -8Z" fill="{GOLD}" stroke="{INK}" stroke-width="4.5"/>',
 'stare':lambda:sit(0,0,-1,look=(1,.6),eyes='half'),
 'amazed':lambda:sit(0,0,-1,look=(1,.5),eyes='huge',mouth='open'),
 'wave':lambda:line([(0,-28),(17,0),(0,28)],7,GOLD),
 'empty':lambda:bowl(0,0,False),'full':lambda:bowl(0,0,True),
 'food':lambda:thinks(0,0,270,92,w['food'],(-110,96),56),
 'works':lambda:text(0,0,w['works'],92,RED,fit=440),
 'glow':lambda:rays(0,0,100,150,12,GOLD,8),
 'mama':lambda:tall(MAMA,'#c9b06a'),
 'table':lambda:rect(150,290,440,26,WOOD)+rect(480,316,26,140,WOOD),
 'think2':lambda:sit(0,0,look=(-1,.8),eyes='half'),
 'push':lambda:sit(0,0,look=(-1,.8),eyes='half',mouth='grin'),
 'fall':lambda:thinks(0,0,200,84,w['fall'],(60,90),52),
 'bread':lambda:rect(-48,-10,96,26,WOOD)+shape([(-56,-22),(56,-22),(32,-6),(2,-12),(-22,0)],GOLD,4,False),
 'nudge':lambda:text(0,0,w['nudge'],64,RED,fit=230),
 'loaf':lambda:loaf(0,0,look=(.2,-.6),eyes='big'),
 'caught':lambda:loaf(0,0,look=(1,.2),eyes='half',mouth='smile'),
 'rabbit':rabbit,
 'lotte':lambda:tall(LOTTE,PAPER,72),
 'where':lambda:says(0,0,370,92,w['where'],(140,120),50),
 'cat':squeezed,'arms':arms,
 'squeak':lambda:text(0,0,w['squeak'],66,RED,fit=250),
}
