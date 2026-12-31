"""Zeichenstil der Comics in Taros Tagebuch: wackelige Tusche, Farbe sitzt etwas neben der Linie. Von Menschen sieht man nur, was eine Katze sieht."""
import math,random
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from basis import ROOT

INK,PAPER,GOLD,RED,SKY,SAND,WOOD,SKIN,NIGHT,GREY='#1d1b22','#fbf5e6','#f2bd3a','#e0604a','#cfe0dd','#f1e2c0','#dcb27a','#f3c9a8','#33466b','#8d9fb5'
WIDTH,HEIGHT=560,520
_font=TTFont(ROOT/'src/assets/patrick-hand-latin-400-normal.woff2'); _glyphs,_cmap,_upm=_font.getGlyphSet(),_font.getBestCmap(),_font['head'].unitsPerEm
_r=random.Random(7)
def seed(value): _r.seed(value) # Dieselbe Zeichnung sieht nach jedem Bau gleich aus.

# Punkte und Linien
def smooth(points,closed=False,n=7):
    out=[]; m=len(points)
    for i in range(m if closed else m-1):
        a,b,c,d=(points[(i+k)%m] if closed else points[min(max(i+k,0),m-1)] for k in (-1,0,1,2))
        for j in range(n):
            t=j/n; out.append(tuple(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3) for k in (0,1)))
    return out if closed else out+[points[-1]]
def dense(points,closed=False):
    out=[]; q=points+[points[0]] if closed else points
    for a,b in zip(q,q[1:]):
        n=max(2,int(math.dist(a,b)/16)); out+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    return out+[q[-1]]
def wobble(points,a=1.3):
    dx=dy=0; out=[]
    for x,y in points: dx=dx*.8+_r.uniform(-a,a)*.5; dy=dy*.8+_r.uniform(-a,a)*.5; out.append((x+dx,y+dy))
    return out
def path(points,closed=False): return 'M'+'L'.join(f'{x:.0f} {y:.0f}' if abs(x)>1e3 else f'{x:.1f} {y:.1f}' for x,y in points)+('Z' if closed else '')
def line(points,w=5,c=INK,soft=True,a=1.3): return f'<path d="{path(wobble(smooth(points) if soft else dense(points),a))}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def shape(points,fill=PAPER,w=5,soft=True,a=1.3,off=5):
    q=smooth(points,True) if soft else dense(points,True); d=path(q,True)
    ground=f'<path d="{d}" fill="{PAPER}"/>'+(f'<path d="{d}" fill="{fill}" transform="translate({off} {off})"/>' if fill!=PAPER else '')
    return ground+f'<path d="{path(wobble(q,a),True)}" fill="none" stroke="{INK}" stroke-width="{w}" stroke-linejoin="round"/>'
def rect(x,y,w,h,fill=PAPER,lw=5,**k): return shape([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],fill,lw,False,**k)
def oval(x,y,rx,ry,n=12): return [(x+rx*math.cos(2*math.pi*i/n),y+ry*math.sin(2*math.pi*i/n)) for i in range(n)]
def turn(content,x,y,angle,k=1): return f'<g transform="translate({x} {y}) rotate({angle}) scale({k})">{content}</g>'
def rays(x,y,r0,r1,n=16,c=INK,w=4): return ''.join(line([(x+math.cos(t)*r0,y+math.sin(t)*r0),(x+math.cos(t)*r1*_r.uniform(.9,1.1),y+math.sin(t)*r1*_r.uniform(.9,1.1))],w,c,False) for t in (2*math.pi*i/n+.1 for i in range(n)))

# Schrift als Umriss
def _long(words): return max(sum(_glyphs[_cmap[ord(ch)]].width for ch in row) for row in words.split('\n'))/_upm
def text(x,y,words,size=36,c=INK,angle=0,fit=None):
    """fit: größte Breite. Längere Wörter anderer Sprachen werden kleiner, frei stehende bleiben im Bild."""
    fit=fit or (2*min(x,WIDTH-x)-16 if 0<x<WIDTH else WIDTH); size=min(size,fit/_long(words))
    k=size/_upm; out=''
    for row,words_ in enumerate(words.split('\n')):
        at=-sum(_glyphs[_cmap[ord(ch)]].width for ch in words_)*k/2
        for ch in words_:
            pen=SVGPathPen(_glyphs,lambda v:f'{v:.0f}'); glyph=_glyphs[_cmap[ord(ch)]]; glyph.draw(pen)
            if pen.getCommands(): out+=f'<path transform="translate({at:.1f} {row*size*1.02:.1f}) scale({k:.4f} {-k:.4f})" d="{pen.getCommands()}"/>'
            at+=glyph.width*k
    return f'<g fill="{c}" transform="translate({x} {y}) rotate({angle})">{out}</g>'
def _balloon(x,y,w,h): return shape([(x-w/2,y-h/2+16),(x-w/2+20,y-h/2),(x+w/2-20,y-h/2),(x+w/2,y-h/2+16),(x+w/2,y+h/2-16),(x+w/2-20,y+h/2),(x-w/2+20,y+h/2),(x-w/2,y+h/2-16)],PAPER,4,False)
def _words(x,y,words,size,fit): size=min(size,fit/_long(words)); return text(x,y+size*.33-words.count('\n')*size*.5,words,size)
def says(x,y,w,h,words,to,size=44):
    side=8 if to[0]>x else -44
    return _balloon(x,y,w,h)+f'<path d="M{x+side} {y+h/2-7}L{to[0]} {to[1]}L{x+side+36} {y+h/2-7}Z" fill="{PAPER}"/>'+line([(x+side,y+h/2),to],4,INK,False)+line([to,(x+side+36,y+h/2)],4,INK,False)+_words(x,y,words,size,w-28)
def thinks(x,y,w,h,words,to,size=44):
    dots=''.join(shape(oval(to[0]+(x-to[0])*k,to[1]+(y+h/2-to[1])*k,r,r),PAPER,4) for k,r in ((0,5),(.35,7),(.75,11)))
    return dots+_balloon(x,y,w,h)+_words(x,y,words,size,w-28)

# Katzen: Taro ist schwarz, Knödel weiß
TARO,KNOEDEL=INK,PAPER
def fur(points,fill=TARO,h=7):
    q=smooth(points,True,11); cx,cy=(sum(p[k] for p in q)/len(q) for k in (0,1)); out=[]
    for i,(x,y) in enumerate(q):
        d=math.hypot(x-cx,y-cy) or 1; k=_r.uniform(.4,1)*h if i%3==0 else 0; out.append((x+(x-cx)/d*k,y+(y-cy)/d*k+k*.4))
    return f'<path d="{path(out,True)}" fill="{fill}" stroke="{INK}" stroke-width="{2 if fill==TARO else 5}" stroke-linejoin="round"/>'
def limb(points,fill=TARO,w=24): return line(points,w)+line(points,w-10,fill) if fill!=TARO else line(points,w)
def tail(points,fill=TARO): return limb(points,fill,26)
def _eye(ex,ey,r,d,eyes,look):
    if eyes=='shut': return line([(ex-r*.24,ey+4),(ex,ey-r*.16),(ex+r*.24,ey+4)],6,GOLD)
    if eyes=='tight': return line([(ex+d*r*.2,ey-r*.2),(ex-d*r*.2,ey),(ex+d*r*.2,ey+r*.2)],6,GOLD,False)
    size,pupil={'big':(.33,.16),'huge':(.42,.09),'half':(.33,.13)}[eyes]
    return f'<path d="{path(wobble(smooth(oval(ex,ey,r*size,r*size*1.06),True),.8),True)}" fill="{GOLD}" stroke="{INK}" stroke-width="3"/><ellipse cx="{ex+look[0]*r*.14:.1f}" cy="{ey+look[1]*r*.14:.1f}" rx="{r*pupil:.1f}" ry="{r*pupil*1.25:.1f}" fill="{INK}"/>'
def head(x,y,r=62,look=(0,0),eyes='big',mouth='flat',tilt=0,fill=TARO):
    dark=fill==TARO; out=''
    for d in (-1,1): out+=fur([(x+d*r*.92,y-r*.25),(x+d*r*.88,y-r*1.35),(x+d*r*.2,y-r*.75)],fill,3)+f'<path d="M{x+d*r*.76:.1f} {y-r*.6:.1f}L{x+d*r*.78:.1f} {y-r*1.08:.1f}L{x+d*r*.45:.1f} {y-r*.8:.1f}Z" fill="{RED}"/>'
    out+=fur(oval(x,y,r*1.08,r*.88),fill)
    for d in (-1,1):
        ex,ey=x+d*r*.44,y-r*.1; out+=_eye(ex,ey,r,d,eyes,look)
        if eyes=='half': out+=f'<path d="M{ex-r*.42:.1f} {ey-r*.44:.1f}h{r*.84:.1f}v{r*.36:.1f}l{-r*.84:.1f} {d*-6}Z" fill="{fill}"/>'+('' if dark else line([(ex-r*.36,ey-r*.08+d*-3),(ex+r*.36,ey-r*.08+d*3)],4))
    out+=f'<path d="M{x-7} {y+r*.24:.1f}h14l-7 9Z" fill="{RED}"/>'
    curves={'flat':[(-13,.52),(0,.46),(13,.52)],'smile':[(-20,.42),(-9,.56),(0,.42),(9,.56),(20,.42)],'grin':[(-26,.4),(0,.62),(26,.36)],'sad':[(-18,.6),(0,.46),(18,.6)]}
    out+=f'<ellipse cx="{x}" cy="{y+r*.56:.1f}" rx="11" ry="14" fill="{RED}"/>' if mouth=='open' else line([(x+a,y+r*b) for a,b in curves[mouth]],4,PAPER if dark else INK)
    for d in (-1,1):
        for k in (-10,4,18): out+=line([(x+d*r*.95,y+r*.2+k*.5),(x+d*r*1.55,y+r*.12+k*1.5)],3)
    return f'<g transform="rotate({tilt} {x} {y})">{out}</g>'
def sit(x,y,side=1,fill=TARO,wide=1,**k):
    """Sitzende Katze, x und y: Mitte unten. side: Seite des Schwanzes"""
    toes=PAPER if fill==TARO else INK
    out=tail([(x+side*45*wide,y-22),(x+side*(45*wide+60),y-14),(x+side*(45*wide+83),y-60),(x+side*(45*wide+59),y-96)],fill)
    out+=fur([(x-58*wide,y-8),(x-60*wide,y-70),(x-34*wide,y-140),(x+34*wide,y-140),(x+60*wide,y-70),(x+58*wide,y-8),(x,y)],fill)
    return out+line([(x-3,y-8),(x-2,y-50)],3,toes)+line([(x-36,y-7),(x-34,y-20)],3,toes)+line([(x+34,y-7),(x+32,y-20)],3,toes)+head(x,y-168,fill=fill,**k)
def loaf(x,y,side=1,**k):
    """Liegende Katze, x und y: Mitte unten. side: Seite des Schwanzes"""
    return fur([(x-120,y-6),(x-124,y-52),(x-60,y-88),(x+60,y-88),(x+124,y-52),(x+120,y-6)])+tail([(x+side*110,y-14),(x+side*60,y-8),(x+side*10,y-12)])+head(x-side*66,y-88,**k)

# Menschen und Dinge
def legs(x,y,trousers,sock,gap=78,kind=''):
    out=''
    for i in (0,1):
        a=x+i*gap; out+=shape([(a-27,-30),(a+27,-30),(a+25,y-75),(a-25,y-75)],trousers,5,False)+shape([(a-19,y-75),(a+19,y-75),(a+20,y-34),(a+58,y-22),(a+62,y-4),(a-20,y-2)],sock,5,False)
        if kind=='stripe': out+=''.join(line([(a-17,y-k),(a+17,y-k)],7,RED,False) for k in (62,48,34))
        if kind=='fluff': out+=shape(oval(a+44,y-30,15,13),PAPER,4)
        if kind=='hole' and i: out+=shape(oval(a+48,y-13,14,10),SKIN,4,off=0)
    return out
MAMA,PAPA,BEN,LOTTE,OMA=(dict(trousers=t,sock=s,kind=k) for t,s,k in (('#c9b06a',RED,''),('#6f7f6a',GREY,'hole'),('#4f6fa3',GOLD,''),(PAPER,PAPER,'stripe'),(GREY,'#b7a3c9','fluff')))
def arm(points,fingers=()): return line(points,50,INK,True,.6)+line(points,40,SKIN,True,.6)+''.join(line(f,4) for f in fingers)
def floor(y,c=SAND): return f'<rect x="0" y="{y}" width="560" height="400" fill="{c}"/>'+line([(-10,y),(180,y+3),(400,y-2),(580,y+2)],5)
def card(x,y,angle=0,k=1,symbol='star'):
    marks={'star':f'<path d="M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z" fill="{GOLD}" stroke="{INK}" stroke-width="2.5"/>','sun':f'<circle r="11" fill="{RED}" stroke="{INK}" stroke-width="2.5"/>','moon':f'<path d="M6 -15A16 16 0 1 0 6 15A12 12 0 1 1 6 -15Z" fill="{GOLD}" stroke="{INK}" stroke-width="2.5"/>'}
    return turn(rect(-24,-36,48,72,PAPER,4,a=.8)+marks[symbol],x,y,angle,k)
def box(x,y,w,h,label=''): return shape([(x,y),(x+w,y),(x+w-6,y+h),(x+6,y+h)],WOOD,5,False)+(text(x+w/2,y+h/2+12,label,34,fit=w-24) if label else '')
def flaps(x,y,w): return shape([(x,y),(x-46,y-34),(x-6,y-52),(x+26,y-8)],WOOD,5,False)+shape([(x+w,y),(x+w+46,y-34),(x+w+6,y-52),(x+w-26,y-8)],WOOD,5,False)
def table(x,y,w=600): return rect(x,y,w,26,WOOD)+rect(x+w*.72,y+26,26,520-y-70,WOOD)
def heart(x,y,k=1): return turn(f'<path d="M0 0c-22 -34 -62 -6 0 42c62 -48 22 -76 0 -42Z" fill="{RED}" stroke="{INK}" stroke-width="5"/>',x,y,0,k)
def bowl(x,y,full):
    inside=shape(oval(x,y-46,62,30),'#b98352')+''.join(shape(oval(x+d,y-58-abs(d)%7,11,8),'#d9a878',3,off=0) for d in (-34,-12,12,34)) if full else shape(oval(x,y-44,68,13),'#a8432f',5,off=0)
    return inside+shape([(x-70,y-44),(x+70,y-44),(x+52,y),(x-52,y)],RED,5,False)
def window(x,y,w,h,c=NIGHT,view=''): return rect(x,y,w,h,c,9,off=0)+view+line([(x+w/2,y),(x+w/2,y+h)],7,INK,False)+rect(x-14,y+h,w+28,18,PAPER)
def sofa(x,y,w,c='#7f9f97'):
    return shape([(x+10,y-190),(x+w-10,y-190),(x+w,y-60),(x,y-60)],c)+shape([(x-34,y-120),(x+20,y-128),(x+26,y-14),(x-34,y-14)],c)+shape([(x+w-20,y-128),(x+w+34,y-120),(x+w+34,y-14),(x+w-26,y-14)],c)+rect(x+22,y-86,w-44,66,c)
def snow(n=26): return ''.join(f'<circle cx="{_r.uniform(5,555):.0f}" cy="{_r.uniform(5,400):.0f}" r="{_r.uniform(4,8):.1f}" fill="{PAPER}"/>' for _ in range(n))
def cup(x,y): return shape([(x-34,y-62),(x+34,y-62),(x+28,y),(x-28,y)],'#7f9f97',5,False)+line([(x+34,y-50),(x+60,y-44),(x+56,y-20),(x+30,y-14)],6)
