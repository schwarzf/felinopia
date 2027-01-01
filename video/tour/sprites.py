from ink import *

NIGHTCAT='#0b0a10'
def tall(who): return legs(0,0,**who)+''.join(rect(i*78-26,-900,52,832,who['trousers'],5,off=0) for i in (0,1))
def eyes(open_): # nur Augen, im Dunkeln
    return ''.join(shape(oval(x,0,26,24*open_),GOLD,4,off=0)+f'<ellipse cx="{x}" cy="2" rx="7" ry="{19*open_:.0f}" fill="{NIGHTCAT}"/>' for x in (-38,38))
def paw(): return f'<path d="M-30 -2C-34 -40 34 -40 30 -2L40 900H-40Z" fill="{INK}"/>'+''.join(line([(x,-26),(x,-8)],3.5,PAPER) for x in (-11,11))
def phone(): return shape([(-14,-22),(404,-22),(404,802),(-14,802)],'none',0,False)
def frame():
    from ink import wobble,dense,path
    def ring(m,r): return [(r-m,-m),(390-r+m,-m),(390+m-r*.3,-m+r*.3),(390+m,r-m),(390+m,780-r+m),(390+m-r*.3,780+m-r*.3),(390-r+m,780+m),(r-m,780+m),(-m+r*.3,780+m-r*.3),(-m,780-r+m),(-m,r-m),(-m+r*.3,-m+r*.3)]
    return f'<path d="{path(wobble(dense(ring(9,26),True),1),True)}" fill="none" stroke="{INK}" stroke-width="20" stroke-linejoin="round"/>'
def note(): return turn(rect(-60,-45,120,90,PAPER,5)+text(0,16,'?',60,RED),0,0,-7)
def sock(): return shape([(-20,-50),(16,-50),(18,0),(52,14),(50,38),(-18,34)],RED,5,False)+''.join(line([(-17,y),(15,y)],6,PAPER,False) for y in (-36,-20))
def pencil(): return turn(rect(-8,-60,16,86,GOLD,4)+shape([(-8,26),(8,26),(0,46)],PAPER,4,False),0,0,35)
def book(): return shape([(-110,0),(-100,-16),(0,-6),(100,-16),(110,0),(0,12)],PAPER,5,False)+line([(0,-6),(0,12)],4)
def cheese(): return shape([(-50,8),(30,-26),(30,26),(-50,30)],GOLD,5,False)+''.join(shape(oval(x,y,6,6),'#d99a22',2,off=0) for x,y in ((-14,16),(12,2)))
def ham(): return shape(oval(0,0,46,31),'#e9938c')+shape(oval(8,-3,13,9),PAPER,4,off=0)+line([(-36,14),(-10,24),(20,22)],5,PAPER)

SITS={'calm':((1,-.2),'big','smile'),'grin':((0,0),'big','grin'),'up':((1,-.9),'big','smile'),'half':((1,-.3),'half','smile'),'halfF':((0,0),'half','grin'),'huge':((1,-.4),'huge','open'),'front':((0,-.1),'huge','open'),'shut':((0,0),'shut','smile'),'down':((.4,.9),'half','smile'),'think':((.5,-.9),'big','smile'),'angry':((0,0),'half','smile')}
def sprites(w):
    cats={name:(lambda s=s:sit(0,0,-1,look=s[0],eyes=s[1],mouth=s[2])) for name,s in SITS.items()}
    return cats|{
     'eyes':lambda:eyes(1),'slit':lambda:eyes(.35),'paw':paw,'frame':frame,
     'me':lambda:text(0,0,w['me'],150,RED,-6,fit=900),'hamcry':lambda:text(0,0,w['ham'],120,RED,-5,fit=900),
     'oma':lambda:tall(OMA),'box':lambda:box(-110,-130,220,130,w['granbox'])+flaps(-110,-130,220),'crate':lambda:box(-130,-150,260,150)+text(0,-42,'9',110),
     'note':note,'bowl':lambda:bowl(0,0,True),'sock':sock,'pencil':pencil,'book':book,'cheese':cheese,'ham':ham,'window':lambda:window(0,0,330,300,NIGHT,f'<path d="M232 60A46 46 0 1 0 262 138A36 36 0 1 1 232 60Z" fill="{GOLD}" stroke="{INK}" stroke-width="5"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="4" fill="{PAPER}"/>' for x,y in ((40,50),(90,110),(60,200),(210,230),(130,40)))),
     'sun':lambda:rays(0,0,250,1300,26,GOLD,16),'bluesun':lambda:rays(0,0,250,1300,26,'#8fb3ad',12),
     'wide':lambda:rect(-620,-130,1240,260,GOLD,10),'small':lambda:rect(-250,-62,500,124,GOLD,8),
     'arrow':lambda:line([(0,-60),(0,40)],13,RED)+line([(-38,4),(0,46),(38,4)],13,RED),
    }
