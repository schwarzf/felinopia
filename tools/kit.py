"""Baukasten: Fellfarben, Katzenposen, Symbole und Kulissen. Posen stehen mit dem Boden auf y=0."""
from basis import *

COATS={
 'ginger':dict(f='#d8803a',l=C,e='#eeb49c',y='#8fae86',s='#a4521f'),
 'grey':dict(f='#a5acb8',l='#e8e6df',e='#d9a79a',y='#e2b750',s='#737b8b'),
 'black':dict(f='#1b2438',l='#2a3550',e='#8c5a60',y='#e8c04f',line=G,wh=C),
 'white':dict(f='#f7f0e2',l='#fffdf8',e='#eeb49c',y='#5f9cc0'),
 'siamese':dict(f='#ecdab9',l='#f8efdb',e='#4f382e',y='#5fa3d0',dark='#6b4c3d'),
 'brown':dict(f='#94714c',l='#dcc6a4',e='#d9a79a',y='#a9bf6e',s='#573d27'),
 'calico':dict(f='#f7f0e2',l='#fffdf8',e='#eeb49c',y='#8fae86',patch=('#d8803a','#2b3146')),
 'cream':dict(f='#ecc48c',l='#fbf0da',e='#eeb49c',y='#7f9a82',s='#c98f4f'),
}
def rect(x,y,w,h,f,s=I,sw=4,rx=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def fill(c): return f'<rect width="700" height="1200" fill="{c}"/>'
def limb(d,f,line,w,K=None): return p(d,s=line,w=w+8)+p(d,s=f,w=w)+(tex(K,d,w) if K else '')
def fur_tail(d,K,w): return limb(d,tailc(K),ink(K),w,K)+(f'<g class="l-h">{limb(d,tailc(K),ink(K),round(w*1.5),K)}</g>' if 'own' in K else '')
COATS['moon']=dict(f='#caa055',l=C,e='#e6b9a0',y='#8fae86',s='#96702f')
# Die eigene Katze: Farben sind CSS-Variablen, Muster eigene Ebenen. site/assets/cat.js füllt beides.
OWN=dict(own=True,f='var(--f)',l='var(--l)',e='var(--e)',y='var(--y1)',y2='var(--y2)',s='var(--s)',patch=('var(--a)','var(--b)'),dark='var(--m)',
 line='var(--line)',wh='var(--wh)',free=False,tail='var(--tail)',paw='var(--paw)',toe='var(--toe)',far='var(--far)',mouth='var(--mouth)')
def tex(K,d,w=0):
    """Gemusterte Ebenen der eigenen Katze: getupft, gestromt, Schildpatt."""
    if 'own' not in K: return ''
    paint=lambda t: f'fill="none" stroke="url(#{t})" stroke-width="{w}" stroke-linecap="round"' if w else f'fill="url(#{t})"'
    return ''.join(f'<g class="{t}"><path d="{d}" {paint(t)}/></g>' for t in ('l-d','l-w','l-t'))
def body(K,d,sw=4): return p(d,K['f'],'none',0)+tex(K,d)+p(d,'none',ink(K),sw) if 'own' in K else p(d,K['f'],ink(K),sw)
def fluffy(K,d,sw=4):
    """Umriss mit langem Fell, in einem Zug gezeichnet. Er verdeckt den glatten Umriss."""
    return f'<g class="l-h">{body(K,d,sw)}</g>' if 'own' in K else ''
def mirrored(start,left,end):
    """Symmetrischer Umriss: linke Seite als Kurven von oben nach unten, rechts gespiegelt."""
    flip=lambda q: (-q[0],q[1]); curve=lambda c: 'C'+' '.join(f'{x},{y}' for x,y in c)
    points=[start]+[c[2] for c in left]
    right=[(flip(c[1]),flip(c[0]),flip(points[i])) for i,c in reversed(list(enumerate(left)))]
    return f"M{start[0]},{start[1]} "+' '.join(map(curve,left))+f" {end} "+' '.join(map(curve,right))+'Z'
SIT_LONG=mirrored((-46,40),[((-68,94),(-108,136),(-121,194)),((-124,206),(-130,215),(-138,222)),((-131,225),(-126,225),(-122,224)),((-130,294),(-96,314),(-56,314))],"L56,314")
LOAF_LONG=mirrored((0,-176),[((-70,-176),(-126,-142),(-131,-78)),((-133,-62),(-139,-50),(-148,-40)),((-141,-37),(-135,-37),(-130,-38)),((-128,-10),(-108,0),(-80,0))],"H80")
STAND_LONG=mirrored((-46,-338),[((-82,-262),(-98,-186),(-99,-128)),((-101,-114),(-107,-103),(-115,-94)),((-108,-91),(-102,-91),(-97,-92)),((-97,-60),(-94,-42),(-90,-28)),((-84,-8),(-66,-2),(-46,-4)),((-20,-6),(-10,-30),(0,-56))],"")
BACK_LONG=mirrored((-34,20),[((-52,66),(-87,98),(-95,146)),((-97,155),(-102,162),(-108,167)),((-102,170),(-98,170),(-94,169)),((-96,210),(-72,226),(-40,226))],"H40")
NECK_LONG=mirrored((-44,-4),[((-58,8),(-65,22),(-69,37)),((-63,39),(-58,39),(-54,38)),((-44,54),(-22,64),(0,70))],"")
SIDE_LONG="M-134,-196 C-60,-216 60,-206 112,-200 C146,-196 152,-150 138,-116 C118,-94 96,-90 78,-89 C74,-80 66,-73 56,-70 C57,-78 55,-85 51,-89 C30,-88 12,-88 2,-88 C-2,-79 -10,-72 -20,-69 C-19,-77 -21,-84 -25,-88 C-46,-88 -62,-89 -74,-90 C-78,-81 -86,-74 -96,-71 C-95,-79 -97,-87 -101,-92 C-114,-94 -126,-96 -134,-98 C-172,-120 -168,-180 -134,-196Z"
def _tile(name,size,parts):
    # Teile am Rand wiederholen, damit die Kacheln nahtlos aneinanderpassen
    o=''
    for x,y,r,shape in parts:
        for dx in (-size,0,size):
            for dy in (-size,0,size):
                if -r<x+dx<size+r and -r<y+dy<size+r: o+=g(shape,f"translate({x+dx} {y+dy})")
    return f'<pattern id="{name}" width="{size}" height="{size}" patternUnits="userSpaceOnUse">{o}</pattern>'
def _spot(a,b,r): return f'<ellipse rx="{a}" ry="{b}" transform="rotate({r})" fill="var(--s)"/>'
def _swirl(d,w=9): return f'<path d="{d}" fill="none" stroke="var(--s)" stroke-width="{w}" stroke-linecap="round"/>'
def _blot(a,b=None,r=0,c='var(--t)'):
    b=b or a; return f'<path transform="rotate({r}) scale({a} {b})" d="M-30,-4 C-34,-20 -22,-26 -10,-22 C2,-30 20,-24 24,-14 C36,-8 30,8 22,12 C14,26 -4,18 -12,24 C-26,24 -34,10 -30,-4Z" fill="{c}" fill-opacity=".5"/>'
TEXTURES='<defs>'+_tile('l-d',84,[(12,14,11,_spot(9,6,20)),(44,8,10,_spot(7,5,-30)),(70,26,11,_spot(9,6,50)),(30,38,11,_spot(8,6,-10)),(58,54,11,_spot(9,6,15)),(10,62,10,_spot(7,5,60)),(36,72,10,_spot(8,5,-25)),(78,76,9,_spot(6,5,0))])+_tile('l-w',120,[
 (36,38,34,_swirl("M4,2 C-6,8 -14,-4 -4,-12 C10,-20 24,-6 18,10 C10,28 -20,26 -26,4")),(94,30,26,_swirl("M-14,-22 C6,-14 8,8 -8,24")),(92,92,32,_swirl("M2,0 C10,-8 18,6 8,12 C-8,20 -22,4 -14,-12 C-4,-26 18,-26 26,-8")),(34,98,28,_swirl("M-22,-8 C-6,-20 12,-10 22,8"))])+_tile('l-t',140,[(28,26,26,_blot(.72,.45,-30)),(98,38,28,_blot(.6,.8,25)),(46,92,28,_blot(.8,.42,50)),(112,106,26,_blot(.7,.45,-15)),(66,56,10,_blot(.26,.18,-50)),(82,78,9,_blot(.24,.15,70)),(74,124,10,_blot(.28,.18,-20)),(130,68,8,_blot(.2,.14,30)),(12,64,8,_blot(.2,.14,10))])+'</defs>'
def lay(K,name,o): return f'<g class="{name}">{o}</g>' if 'own' in K else o
def iris(K,m): return K['y'] if m>0 else K.get('y2',K['y'])
def toec(K): return K.get('toe') or K.get('dark') or K['l']
def ink(K): return K.get('line',I)
def tailc(K): return K.get('tail') or K.get('dark') or (K['patch'][0] if 'patch' in K else K['f'])
def pawc(K): return K.get('paw') or K.get('dark') or K['f']

# Belohnungen fürs Sammeln: Halstuch und Hut der eigenen Katze, gezeichnet in den Maßen des Kopfes
SCARF=p("M-60,40 Q0,84 60,40 L68,62 Q44,92 0,142 Q-44,92 -68,62Z",R,I,4)+p("M-65,57 Q-42,84 0,131 Q42,84 65,57",s=G,w=3)+paw(0,96,.62,G)
SCARF_BACK=g(p("M-46,8 Q0,34 46,8 L50,28 Q0,56 -50,28Z",R,I,4)+p("M-4,42 C-22,56 -30,72 -34,90 L-14,84 L-4,96 L0,46Z M4,42 C22,54 32,66 40,80 L20,80 L14,94 L0,46Z",R,I,4)+el(0,42,11,9,R,I,4),"translate(0 20)")
HAT=p("M-42,-72 C-34,-104 -20,-136 -6,-158 C4,-172 22,-176 38,-166 C26,-162 22,-154 24,-144 C28,-118 36,-94 42,-72Z",'#33467c',I,4)+star(-6,-104,11,'#f6dfa6')+star(12,-132,7,'#f6dfa6')+star(18,-94,5,'#f6dfa6')+p("M-41,-78 Q0,-62 41,-78 L38,-92 Q0,-77 -37,-92Z",G,I,3)+p("M-64,-68 Q0,-94 64,-68 Q0,-46 -64,-68Z M-41,-78 Q0,-66 41,-78",'#33467c',I,4)
HAT_BACK=g(HAT,"translate(0 3) scale(.78)")
def worn(K,name,o): return f'<g class="{name}">{o}</g>' if 'own' in K and name not in K.get('without',()) else ''

def face(k,eyes='open',x=0,y=0,s=1,r=0):
    K=COATS[k]; ln=ink(K); wh=K.get('wh',I); own='own' in K; o=''
    if own:
        ruff="M-64,-30 C-80,-14 -88,8 -94,28 C-86,31 -80,31 -74,29 C-75,44 -74,56 -70,68 C-60,67 -52,63 -45,57 C-36,76 -20,90 0,98 C20,90 36,76 45,57 C52,63 60,67 70,68 C74,56 75,44 74,29 C80,31 86,31 94,28 C88,8 80,-14 64,-30Z"
        o+=f'<g class="l-h">{body(K,ruff)}'+p("M-38,52 C-31,70 -18,83 0,91 C18,83 31,70 38,52Z",K['l'],'none',0)+'</g>'+worn(K,'x-s',SCARF)
    o+=p(HEAD,K['f'],'none',0)+tex(K,HEAD)
    if 'patch' in K:
        a,b=K['patch']; o+=lay(K,'l-c',p("M-72,-14 C-78,-50 -76,-84 -66,-108 C-48,-98 -34,-82 -24,-66 C-6,-50 -14,-20 -40,4 C-56,10 -70,4 -72,-14Z",a,'none',0)+p("M72,-14 C78,-50 76,-84 66,-108 C48,-98 34,-82 24,-66 C20,-44 44,-34 72,-14Z",b,'none',0))
    if 'dark' in K: o+=lay(K,'l-m',el(0,20,44,42,K['dark'],e='opacity=".9"'))
    o+=p(HEAD,'none',ln)
    for m in (1,-1): o+=p(f"M{m*62},-88 C{m*66},-68 {m*66},-52 {m*62},-40 C{m*52},-52 {m*44},-58 {m*36},-62 C{m*44},-74 {m*52},-82 {m*62},-88Z",K['e'],'none',0)
    if own: o+='<g class="l-h">'+''.join(p(f"M{m*43},-60 Q{m*51},-66 {m*53},-77 M{m*51},-54 Q{m*58},-63 {m*59},-76",s=K['l'],w=3.5) for m in(1,-1))+'</g>'
    if K.get('s'): o+=lay(K,'l-f',p("M0,-66V-38 M-15,-64 L-11,-42 M15,-64 L11,-42 M-73,4 L-52,8 M-70,22 L-50,20 M73,4 L52,8 M70,22 L50,20",s=K['s'],w=6))
    if 'dark' not in K or 'own' in K: o+=lay(K,'l-n',p("M0,14 C-12,8 -38,20 -34,40 C-28,58 -10,60 0,61 C10,60 28,58 34,40 C38,20 12,8 0,14Z",K['l'],'none',0))
    for m in (1,-1):
        rest,o=o,''
        if eyes=='closed': o+=p(f"M{m*50},-4 Q{m*33},14 {m*16},0",s=ln,w=5)
        elif eyes=='wide': o+=ci(m*33,-6,18,iris(K,m),ln,3)+ci(m*33,-6,10,I)+ci(m*33-4,-11,3.4,'#fff')
        elif eyes=='half': o+=p(f"M{m*53},-8 L{m*14},-3 Q{m*33},15 {m*53},-8Z",iris(K,m),ln,3)+el(m*32,1,4.5,5,I)+p(f"M{m*55},-9 L{m*12},-3",s=ln,w=5)
        elif eyes!='blind':
            dx={'left':-7,'right':7}.get(eyes,0)
            normal=p(f"M{m*52},-14 Q{m*32},-26 {m*14},4 Q{m*36},14 {m*52},-14Z",iris(K,m),ln,3)+el(m*32+dx,-5,4.5,9.5,I)+ci(m*32-3+dx,-9,2.4,'#fff')
            # Kätzchen haben runde Augen
            o+=f'<g class="l-o">{normal}</g><g class="l-k">'+ci(m*33,-5,16,iris(K,m),ln,3)+el(m*33+dx*.8,-5,8,10,I)+ci(m*33-4+dx*.8,-10,3.4,'#fff')+ci(m*33+3+dx*.8,0,1.6,'#fff')+'</g>' if own else normal
        o=rest+(g(o,f"translate({m*33} -4) scale(var(--eye)) translate({m*-33} 4)") if own and o else o)
    if eyes=='blind': o+=p("M-77,-22 Q0,-8 77,-22 L77,8 Q0,24 -77,8Z",C,ln)+p("M-60,-8 Q0,6 60,-8",s='#b9ac8c',w=2.5)
    o+=p("M-8,20 Q0,16 8,20 Q5,29 0,30 Q-5,29 -8,20Z",R,ln,2)+p("M0,30V36 M0,36 Q-8,47 -19,41 M0,36 Q8,47 19,41",s=K.get('mouth') or (C if 'dark' in K else ln),w=3)
    for m in (1,-1): o+=p(f"M{m*34},28 Q{m*70},18 {m*108},20 M{m*34},35 Q{m*72},34 {m*108},42",s=wh,w=2)
    o+=worn(K,'x-h',HAT)
    if own: o=g(o,"translate(0 -66) scale(var(--head)) translate(0 66)")
    return g(o,f"translate({x} {y}) rotate({r}) scale({s})")

def arm(K,sx,sy,hand,w=30,sleeve=None,trim=G):
    hx,hy=hand[:2]; m=1 if sx>0 else -1; cx,cy=(sx+hx)/2+m*22,(sy+hy)/2+34
    o=limb(f"M{sx},{sy} Q{cx:.0f},{cy:.0f} {hx},{hy}",sleeve or K['f'],I if sleeve else ink(K),w,None if sleeve else K)
    if len(hand)>2: o+=g(hand[2],f"translate({hx} {hy})")
    return o+ci(hx,hy,w*.5+(6 if not sleeve else 1),pawc(K),ink(K),4)+p(f"M{hx-6},{hy-w*.5+2}v9 M{hx+6},{hy-w*.5+2}v9",s=ink(K),w=2.5)

def sitting(k,eyes='open',tail=1,L=None,R_=None,collar=None,neck=''):
    K=COATS[k]; ln=ink(K); m=tail; o=''
    if m: o+=fur_tail(f"M{m*70},292 C{m*170},310 {m*196},230 {m*150},196",K,32)
    if K.get('s') and m: o+=lay(K,'l-f',p(f"M{m*127},279 L{m*134},299 M{m*155},258 L{m*174},269 M{m*160},230 L{m*181},226",s=K['s'],w=7))
    o+=body(K,"M-46,40 C-66,96 -112,150 -118,240 C-122,296 -92,314 -56,314 L56,314 C92,314 122,296 118,240 C112,150 66,96 46,40Z")+fluffy(K,SIT_LONG)
    if 'patch' in K: o+=lay(K,'l-c',p("M-62,92 C-88,132 -112,170 -117,226 C-80,220 -60,170 -46,120Z",K['patch'][1],'none',0)+p("M74,110 C96,140 112,180 117,226 C96,210 78,160 74,110Z",K['patch'][0],'none',0))
    o+=p("M-34,50 C-44,96 -34,150 0,186 C34,150 44,96 34,50Z",K['l'],'none',0)
    if K.get('s'): o+=lay(K,'l-s',p("M-84,142 Q-66,140 -56,152 M-99,172 Q-78,168 -64,182 M84,142 Q66,140 56,152 M99,172 Q78,168 64,182 M-114,220 Q-100,214 -88,224 M114,220 Q100,214 88,224",s=K['s'],w=7))
    o+=p("M-44,176 C-48,220 -46,262 -44,298 M44,176 C48,220 46,262 44,298 M0,206 V298 M-114,262 C-108,214 -72,206 -52,232 M114,262 C108,214 72,206 52,232",s=ln)
    pc=toec(K)
    for x in (-24,24): o+=p(f"M{x-24},314 C{x-26},290 {x+26},290 {x+24},314Z",pc,ln)+p(f"M{x-7},312v-8 M{x+7},312v-8",s=ln,w=3)
    for x in (-84,84): o+=p(f"M{x-26},314 C{x-24},294 {x+24},294 {x+26},314Z",pc,ln)
    o+=neck
    if L: o+=arm(K,-52,112,(L[0],L[1]+314,*L[2:]))
    if R_: o+=arm(K,52,112,(R_[0],R_[1]+314,*R_[2:]))
    if collar: o+=p("M-44,56 Q0,84 44,56",s=I,w=17)+p("M-44,56 Q0,84 44,56",s=collar,w=10)+ci(0,82,11,G,I,3)
    return g(o+face(k,eyes),"translate(0 -314)")
def behind(k,eyes=None,tail=1):
    K=COATS[k]; o=back(K['f'],ink(K),tail)
    if 'own' in K:
        t="M-34,20 C-50,70 -90,110 -92,176 C-92,216 -70,226 -40,226 H40 C70,226 92,216 92,176 C90,110 50,70 34,20Z"
        h="M-52,-6 C-58,-34 -56,-62 -48,-82 C-34,-74 -25,-62 -18,-50 C-6,-54 6,-54 18,-50 C25,-62 34,-74 48,-82 C56,-62 58,-34 52,-6 C54,26 28,42 0,42 C-28,42 -54,26 -52,-6Z"
        q=f"M{tail*50},206 C{tail*150},236 {tail*178},160 {tail*132},120"
        ln=ink(K); o=limb(q,tailc(K),ln,24,K)+'<g class="l-h">'+limb(q,tailc(K),ln,36,K)+'</g>'+body(K,t,3)+fluffy(K,BACK_LONG,3)
        o+=p("M0,72V190 M-76,196 C-70,160 -48,156 -36,174 M76,196 C70,160 48,156 36,174",s=ln,w=2.5,x='opacity=".55"')
        o+=fluffy(K,NECK_LONG,3)
        o+=g(body(K,h,3),"translate(0 -20) scale(var(--head)) translate(0 20)")
    if 'patch' in K: o+=lay(K,'l-c',p("M-50,-20 C-56,-50 -54,-66 -48,-80 C-34,-72 -25,-62 -18,-50 C-14,-30 -28,-16 -50,-20Z",K['patch'][0],'none',0)+p("M30,60 C60,90 86,120 90,170 C60,160 30,120 30,60Z",K['patch'][1],'none',0))
    if 'dark' in K: o+=lay(K,'l-m',p("M-52,-20 C-56,-50 -54,-66 -48,-80 C-34,-72 -25,-62 -20,-52Z M52,-20 C56,-50 54,-66 48,-80 C34,-72 25,-62 20,-52Z",K['dark'],'none',0))
    if K.get('s'): o+=lay(K,'l-s',p("M0,-18v-20 M-12,-16l-3,-18 M12,-16l3,-18 M-30,78 q30,-14 60,0 M-42,108 q42,-14 84,0 M-52,138 q52,-14 104,0",s=K['s'],w=6))
    if 'own' in K: o+=g(worn(K,'x-s',SCARF_BACK)+worn(K,'x-h',HAT_BACK),"translate(0 -20) scale(var(--head)) translate(0 20)")
    return g(o,"translate(0 -226)")
def asleep(k,eyes='closed'):
    K=COATS[k]; ln=ink(K)
    o=body(K,"M-150,-46 C-156,-130 -60,-166 20,-162 C116,-158 166,-96 158,-42 C152,-8 120,0 90,0 H-100 C-130,0 -148,-12 -150,-46Z")
    if 'patch' in K: o+=lay(K,'l-c',p("M10,-160 C80,-160 130,-130 150,-84 C110,-70 40,-90 10,-160Z",K['patch'][0],'none',0))
    if K.get('s'): o+=lay(K,'l-s',p("M10,-160 q10,24 2,46 M50,-154 q8,24 -2,46 M88,-140 q4,22 -8,40 M120,-114 q0,20 -14,34",s=K['s'],w=8))
    o+=p("M60,-8 C40,-60 90,-90 126,-62",s=ln)+fur_tail("M142,-30 C130,4 40,0 -14,-16",K,28)
    if K.get('s'): o+=lay(K,'l-f',p("M100,-18 l4,20 M62,-20 l2,22 M24,-24 l-2,22",s=K['s'],w=6))
    return o+face(k,eyes,-84,-62,.82,-9)
def loaf(k,eyes='half'):
    K=COATS[k]; ln=ink(K)
    o=fur_tail("M100,-22 C160,-20 170,-60 130,-76",K,26)
    o+=body(K,"M-128,-60 C-128,-140 -70,-176 0,-176 C70,-176 128,-140 128,-60 C128,-12 112,0 80,0 H-80 C-112,0 -128,-12 -128,-60Z")+fluffy(K,LOAF_LONG)
    if 'patch' in K: o+=lay(K,'l-c',p("M-126,-70 C-124,-120 -100,-150 -70,-162 C-60,-120 -80,-80 -126,-70Z",K['patch'][1],'none',0)+p("M126,-60 C126,-110 104,-144 74,-160 C64,-110 86,-70 126,-60Z",K['patch'][0],'none',0))
    if K.get('s'): o+=lay(K,'l-s',p("M-122,-92 q22,-2 34,8 M-126,-62 q22,-4 36,6 M122,-92 q-22,-2 -34,8 M126,-62 q-22,-4 -36,6",s=K['s'],w=7))
    o+=p("M-40,-108 C-46,-60 -20,-34 0,-30 C20,-34 46,-60 40,-108Z",K['l'],'none',0)+p("M-62,-2 C-60,-34 -14,-34 -4,-4 M62,-2 C60,-34 14,-34 4,-4",s=ln)
    return o+face(k,eyes,0,-160)
def _side(k,eyes,legs,tail,headpos):
    K=COATS[k]; ln=ink(K); far,near=legs; o=fur_tail(tail,K,26)
    for d in far: o+=limb(d,K.get('far') or K.get('dark') or (K['s'] if K.get('s') else ('#d9cfba' if K['f'].startswith('#f7') else '#121a2b')),ln,28)
    for d in near[:1]: o+=limb(d,pawc(K),ln,32,K)
    o+=body(K,"M-134,-196 C-60,-216 60,-206 112,-200 C146,-196 152,-150 138,-116 C100,-88 -90,-86 -134,-98 C-172,-120 -168,-180 -134,-196Z")+fluffy(K,SIDE_LONG)
    if 'patch' in K: o+=lay(K,'l-c',p("M-134,-194 C-90,-206 -50,-208 -20,-208 C-30,-160 -90,-150 -150,-170Z",K['patch'][0],'none',0)+p("M20,-206 C50,-206 80,-204 100,-201 C90,-170 40,-160 20,-206Z",K['patch'][1],'none',0))
    if K.get('s'): o+=lay(K,'l-s',p("M-100,-202 q8,28 0,50 M-60,-206 q8,28 0,52 M-20,-207 q8,28 0,52 M20,-207 q8,28 0,50",s=K['s'],w=8))
    for d in near[1:]: o+=limb(d,pawc(K),ln,32,K)
    return o+face(k,eyes,*headpos)
def walking(k,eyes='open'):
    return _side(k,eyes,(("M84,-120 L58,-18","M-88,-116 L-66,-18"),("M-118,-124 C-150,-84 -112,-64 -130,-18","M112,-130 L128,-18")),"M-146,-160 C-220,-170 -190,-280 -236,-306",(148,-218,.86))
def leaping(k,eyes='wide'):
    return _side(k,eyes,(("M96,-140 L186,-96","M-100,-130 L-170,-54"),("M-120,-140 C-170,-130 -180,-100 -222,-84","M112,-160 L214,-150")),"M-146,-170 C-220,-150 -240,-230 -296,-220",(144,-232,.86,-4))
def lying(k,eyes='open',mane=None):
    K=COATS[k]; ln=ink(K); o=fur_tail("M-150,-26 C-220,-16 -246,-70 -216,-108",K,26)
    if mane: o+=ci(-216,-116,24,mane,ln)
    o+=body(K,"M-172,-64 C-172,-134 -60,-146 40,-134 C96,-128 126,-90 126,-40 V0 H-150 C-176,-8 -178,-40 -172,-64Z")
    if 'patch' in K: o+=lay(K,'l-c',p("M-160,-96 C-130,-134 -70,-140 -20,-139 C-30,-90 -100,-70 -160,-96Z",K['patch'][0],'none',0))
    if K.get('s'): o+=lay(K,'l-s',p("M-90,-134 q8,24 0,44 M-54,-138 q8,26 0,46 M-18,-138 q8,26 0,46",s=K['s'],w=8))
    o+=body(K,"M-150,0 C-150,-60 -90,-80 -60,-44 C-48,-26 -56,-6 -76,0")+limb("M80,-18 H190",pawc(K),ln,28,K)+p("M192,-28v8 M184,-30v8",s=ln,w=3)
    if mane:
        o+=''.join(g(p("M-26,0 Q-20,-78 0,-92 Q20,-78 26,0Z",mane,ln,4),f"translate(104 -140) rotate({i*24}) translate(0 -40)") for i in range(15))+ci(104,-140,84,mane)
    return o+face(k,eyes,104,-140,.92)
def standing(k,eyes='open',robe=None,trim=G,L=None,R_=None,tail=1,neck=''):
    K=COATS[k]; ln=ink(K); o=''
    if tail: o+=fur_tail(f"M{tail*64},-34 C{tail*(200 if robe else 160)},-6 {tail*(214 if robe else 176)},-100 {tail*(176 if robe else 134)},-140",K,26)
    for x in (-42,42): o+=el(x,-2,34,17,toec(K),ln,4)
    if robe:
        o+=p("M-48,-338 C-104,-250 -138,-90 -148,-10 Q0,16 148,-10 C138,-90 104,-250 48,-338Z",robe,I,5)+p("M-148,-10 Q0,16 148,-10 L145,-38 Q0,-12 -145,-38Z",trim,I,3)+p("M-38,-220 C-56,-150 -66,-90 -70,-36 M38,-220 C56,-150 66,-90 70,-36 M0,-190 V-26",s=I,w=3,x='opacity=".45"')
    else:
        o+=body(K,"M-46,-338 C-84,-250 -100,-120 -88,-30 C-84,-8 -66,-2 -46,-4 C-20,-6 -10,-30 0,-56 C10,-30 20,-6 46,-4 C66,-2 84,-8 88,-30 C100,-120 84,-250 46,-338Z")+fluffy(K,STAND_LONG)
        if 'patch' in K: o+=lay(K,'l-c',p("M60,-300 C84,-240 96,-160 94,-100 C60,-130 44,-230 60,-300Z",K['patch'][0],'none',0))
        o+=p("M-30,-320 C-58,-230 -56,-130 0,-84 C56,-130 58,-230 30,-320Z",K['l'],'none',0)
        if K.get('s'): o+=lay(K,'l-s',p("M-94,-120 q18,-4 28,6 M-94,-90 q18,-4 28,6 M94,-120 q-18,-4 -28,6 M94,-90 q-18,-4 -28,6 M-86,-200 q16,-4 24,6 M86,-200 q-16,-4 -24,6",s=K['s'],w=7))
    o+=neck
    for sx,h in ((-50,L or (-70,-176)),(50,R_ or (70,-176))): o+=arm(K,sx,-284,h,44 if robe else 32,robe,trim)
    return o+face(k,eyes,0,-384)
def peeking(k,eyes='open'):
    K=COATS[k]; ln=ink(K); return body(K,"M-86,60 C-96,-10 -56,-30 0,-30 C56,-30 96,-10 86,60Z")+face(k,eyes,0,-78)
def pawsover(k):
    K=COATS[k]; return ''.join(p(f"M{x-24},-14 C{x-26},-32 {x+26},-32 {x+24},-14 V12 C{x+22},28 {x-22},28 {x-24},12Z",toec(K),ink(K))+p(f"M{x-7},22v-10 M{x+7},22v-10",s=ink(K),w=3) for x in(-58,58))
POSES=dict(sit=sitting,back=behind,sleep=asleep,loaf=loaf,walk=walking,leap=leaping,lie=lying,stand=standing,peek=peeking)
def cat(pose,k,x,y,s=1,flip=False,rot=0,**kw):
    small=' scale(var(--size))' if COATS[k].get('free') else '' # Junge Katzen sind kleiner, wo nichts an ihnen befestigt ist
    return g(POSES[pose](k,**kw),f"translate({x} {y}) rotate({rot}) scale({-s if flip else s} {s}){small}")

# Symbole, jeweils um (0,0)
def at(o,x,y,s=1,r=0): return g(o,f"translate({x} {y}) rotate({r}) scale({s})")
def _feathers():
    o=''
    for a,c in((-34,R),(34,'#8fb0a0'),(0,'#efc65c')): o+=g(p("M0,0 C-20,-26 -18,-66 0,-88 C18,-66 20,-26 0,0Z",c,I,3)+p("M0,-4V-72 M0,-30l-9,-10 M0,-30l9,-10 M0,-48l-8,-9 M0,-48l8,-9",s=I,w=2),f"translate(0 -64) rotate({a})")
    return o+rect(-7,-72,14,22,G,I,3,3)
FEATHERS=at(_feathers(),0,64)
def _wand(): return p("M0,154 V-66",s=I,w=13)+p("M0,154 V-66",s='#f3dfb2',w=7)+_feathers()
def _cup(milk=True): return p("M-32,-46 H32 C32,-2 16,8 6,12 V32 H22 V46 H-22 V32 H-6 V12 C-16,8 -32,-2 -32,-46Z",G,I,4)+el(0,-46,32,8,'#fffaf0' if milk else '#7a5a24',I,3)+p("M-18,-26 Q-14,-6 -4,2",s='#f6dfa6',w=4)
def _sword(): return p("M-10,56 V-80 L0,-98 L10,-80 V56Z",'#e3e8ea',I,3.5)+p("M0,-80V54",s='#8c999d',w=2)+p("M-34,54 H34 V66 H-34Z M-6,66H6V90H-6Z",G,I,3.5)+ci(0,94,8,R,I,3)
def _coin(): return ci(0,0,45,G,I,4)+ci(0,0,36,'none','#93662a',3)+paw(0,4,1.1,'#93662a')
WAND,CUP,SWORD,COIN=_wand(),_cup(),_sword(),_coin(); EMPTY=_cup(False)

# Requisiten
def crown(x,y,s=1,c=G,r=0): return at(p("M-44,0 L-54,-46 L-26,-24 L0,-62 L26,-24 L54,-46 L44,0 Q0,12 -44,0Z",c,I,4)+ci(0,-62,7,R,I,3)+ci(-54,-46,6,R,I,3)+ci(54,-46,6,R,I,3)+p("M-34,-10 Q0,0 34,-10",s='#93662a',w=3),x,y,s,r)
def cloud(x,y,s=1,f=C,l=I): return at(p("M-75,26 H75 C96,26 96,0 72,0 C72,-28 34,-34 22,-12 C6,-36 -34,-28 -32,0 C-60,-8 -92,26 -75,26Z",f,l,3.5)+p("M-14,2 q14,-16 28,0",s=l,w=2.5),x,y,s)
def sun(x,y,r,f='#f7dc8e',l='#dd9340',n=16): return ''.join(at(p(f"M-{r*.12:.0f},0 L0,-{r*.42:.0f} L{r*.12:.0f},0Z",l,I,2.5) if i%2 else p(f"M-{r*.1:.0f},0 L0,-{r*.24:.0f} L{r*.1:.0f},0Z",l,I,2.5),x+math.sin(i*2*math.pi/n)*r*1.1,y-math.cos(i*2*math.pi/n)*r*1.1,1,i*360/n) for i in range(n))+ci(x,y,r,f,I,4)
def crescent(x,y,r,f='#f3dfa8',rot=0): return at(p(f"M{r*.5:.0f},-{r*.86:.0f} A{r},{r} 0 1 0 {r*.5:.0f},{r*.86:.0f} A{r*.86:.0f},{r*.86:.0f} 0 1 1 {r*.5:.0f},-{r*.86:.0f}Z",f,I,4),x,y,1,rot)
def heart(x,y,s=1,f=R,r=0): return at(p("M0,60 C-80,6 -84,-56 -42,-62 C-18,-64 -4,-46 0,-30 C4,-46 18,-64 42,-62 C84,-56 80,6 0,60Z",f,I,4),x,y,s,r)
def fish(x,y,s=1,f='#a9c0c4',r=0): return at(p("M-58,0 C-30,-34 24,-32 44,0 C24,32 -30,34 -58,0Z M42,0 L76,-24 Q66,0 76,24Z",f,I,4)+ci(-34,-5,5,I)+p("M-16,-16 q10,16 0,32 M4,-14 q8,14 0,28",s=I,w=2.5),x,y,s,r)
def yarn(x,y,r,f=R,l='#8f4a42'): return ci(x,y,r,f,I,4)+at(p("M-38,-22 Q0,-52 36,-26 M-46,0 Q0,-36 46,0 M-42,22 Q0,-14 42,22 M-24,-40 Q-44,0 -14,44 M4,-46 Q-20,0 10,46 M28,-36 Q8,4 32,34",s=l,w=4),x,y,r/50)
def wings(x,y,s=1,f='#fffaf0'):
    w="M20,0 C60,-90 150,-140 230,-130 C222,-104 214,-92 200,-82 C214,-80 220,-78 226,-72 C212,-50 196,-42 178,-38 C190,-34 196,-30 200,-24 C180,-4 160,0 140,0 C150,6 152,10 154,18 C110,40 60,40 20,30Z"
    v="M52,-20 C90,-70 140,-94 200,-82 M52,0 C90,-34 130,-46 178,-38 M52,16 C84,0 110,-4 140,0"
    return at(p(w,f,I,4)+p(v,s=I,w=3),x,y,s)+g(p(w,f,I,4)+p(v,s=I,w=3),f"translate({x} {y}) scale({-s} {s})")
def batwings(x,y,s=1,f='#3a2036'):
    w="M20,0 C60,-110 150,-190 250,-190 C236,-150 240,-120 262,-90 C226,-92 206,-74 200,-44 C172,-62 148,-50 138,-16 C112,-30 84,-14 70,20 Z"
    v="M30,-10 L250,-190 M30,-6 L200,-44 M30,0 L138,-16"
    return at(p(w,f,G,3)+p(v,s=G,w=2.5),x,y,s)+g(p(w,f,G,3)+p(v,s=G,w=2.5),f"translate({x} {y}) scale({-s} {s})")
def flower(x,y,c=R,h=70,s=1): return at(p(f"M0,0 V{h}",s='#4d6b55',w=5)+p(f"M0,{h*.6:.0f} q18,-20 32,-10 q-10,20 -32,14Z",S,I,2.5)+''.join(at(el(0,-14,9,14,c,I,2.5),0,0,1,i*72) for i in range(5))+ci(0,0,7,G,I,2.5),x,y,s)
def rose(x,y,s=1,c='#fffaf0'): return at(ci(0,0,24,c,I,3.5)+p("M-22,2 C-14,-16 10,-18 14,-2 C16,12 -6,14 -6,2 C-6,-6 4,-6 6,0 M-18,14 Q4,26 22,6",s=I,w=3),x,y,s)
def tree(x,y,s=1,f='#6f8f6a',t='#7a5a3d'): return at(p("M-14,0 C-8,-60 -10,-100 -6,-150 H10 C12,-100 10,-60 18,0Z",t,I,4)+p("M0,-120 C-70,-110 -104,-160 -76,-206 C-96,-256 -40,-300 0,-278 C44,-304 98,-258 78,-208 C106,-160 70,-110 0,-120Z",f,I,4)+p("M-40,-190 q14,-16 28,0 M14,-226 q14,-16 28,0 M4,-160 q14,-16 28,0",s=I,w=3),x,y,s)
def pillar(x,y1,y2,f,w=80,l=I): return rect(x-w/2,y1+40,w,y2-y1-70,f,l)+p(f"M{x-w/4},{y1+60}V{y2-50} M{x},{y1+60}V{y2-50} M{x+w/4},{y1+60}V{y2-50}",s=l,w=2.5,x='opacity=".5"')+rect(x-w*.66,y1,w*1.32,42,f,l,4,8)+rect(x-w*.66,y2-32,w*1.32,34,f,l,4,4)
def cape(x,y,s=1,f='#a63a3a'): return at(p("M-52,-262 C-150,-190 -196,-70 -190,0 H190 C196,-70 150,-190 52,-262Z",f,I,5),x,y,s)
ERMINE=p("M-58,50 Q0,96 58,50 L78,80 Q0,142 -78,80Z",'#fffaf0',I,4)+p("M-44,82v10 M-16,98v10 M16,98v10 M44,82v10",s=I,w=4)
def throne(x,y,s=1,f='#8f8a80',c='#a63a3a',top='round'):
    b="M-160,0 V-430 Q0,-560 160,-430 V0Z" if top=='round' else "M-160,0 V-470 L-120,-520 L-80,-470 L0,-560 L80,-470 L120,-520 L160,-470 V0Z"
    return at(p(b,f,I,5)+p("M-124,0 V-410 Q0,-500 124,-410 V0Z",c,I,4)+rect(-196,-170,52,170,f,I,5,10)+rect(144,-170,52,170,f,I,5,10),x,y,s)
def box(x,y,w=200,h=130): return rect(x-w/2,y-h,w,h,'#c79a63')+p(f"M{x-w/2},{y-h} l-26,30 M{x+w/2},{y-h} l26,30",s=I,w=5)+rect(x-14,y-h,28,h,'#e0bd8b',I,2.5)
def grass(y,c,seed=1,n=16):
    r=random.Random(seed); return ''.join(p(f"M{x},{yy} q-4,-14 -10,-20 M{x},{yy} q0,-16 2,-26 M{x},{yy} q4,-12 12,-18",s=c,w=3) for x,yy in((r.randint(70,630),r.randint(y,1020)) for _ in range(n)))
def leafring(rx,ry,n,f=S):
    o=''
    for i in range(n):
        a=2*math.pi*i/n; o+=at(p("M0,0 C10,-22 10,-44 0,-60 C-10,-44 -10,-22 0,0Z",f if i%2 else '#5f7d68',I,3),rx*math.cos(a),ry*math.sin(a),1,math.degrees(math.atan2(ry*math.cos(a),-rx*math.sin(a)))+90+(24 if i%2 else -24))
    return o
def boat(x,y,s=1): return at(p("M-210,-60 C-150,-40 150,-40 214,-70 C200,-6 160,30 120,30 H-130 C-170,30 -200,-10 -210,-60Z",'#8a6242',I,5)+p("M-196,-28 C-140,-10 150,-10 200,-34",s=I,w=3),x,y,s)
def ship(x,y,s=1): return at(p("M-40,0 H40 L28,20 H-28Z",'#8a6242',I,3)+p("M0,0V-70",s=I,w=4)+p("M4,-68 C34,-56 34,-26 4,-8Z M-4,-60 C-26,-46 -26,-24 -4,-8Z",C,I,3),x,y,s)
def butterfly(x,y,s=1,c='#d8803a'): return at(''.join(g(p("M2,0 C10,-34 44,-40 46,-18 C46,-4 20,2 2,0Z M2,2 C20,2 36,14 28,28 C16,36 4,18 2,2Z",c,I,3),f"scale({m} 1)") for m in(1,-1))+p("M0,-10V16 M0,-10 q-4,-14 -12,-16 M0,-10 q4,-14 12,-16",s=I,w=4),x,y,s,14)
def scales(s=1): return at(p("M0,-20V6 M-80,6H80",s=I,w=12)+p("M0,-20V6 M-80,6H80",s=G,w=6)+p("M-80,6 L-112,84 M-80,6 L-48,84 M80,6 L48,84 M80,6 L112,84",s=I,w=3)+p("M-116,84 H-44 Q-80,126 -116,84Z M44,84 H116 Q80,126 44,84Z",G,I,4),0,0,s)

# Kulissen
def rays(c1,c2,cx=350,cy=450,n=24): return fill(c1)+''.join(at(p(f"M-{1050*math.tan(math.pi/n/2):.0f},-1050 L0,0 L{1050*math.tan(math.pi/n/2):.0f},-1050Z",c2,'none',0),cx,cy,1,i*360/n) for i in range(n))
def field(sky_,a,b,y=760): return fill(sky_)+hills(y,a,30)+hills(y+80,b,18,20)
def night(seed=1,n=60,y=700): return fill('url(#nacht)')+sky(seed,n,130,y)
def mountains(y,f,cap=C): return p(f"M50,{y} L150,{y-190} L230,{y-70} L350,{y-250} L460,{y-80} L560,{y-210} L650,{y-60} V1040 H50Z",f,I,4)+''.join(p(f"M{x},{t} l-32,{60} l18,-8 l14,16 l16,-14 l18,8Z",cap,I,3) for x,t in((150,y-190),(350,y-250),(560,y-210)))
def room(wall,dots,floor,y=820):
    o=fill(wall)+''.join(at(p("M0,-10 L7,0 L0,10 L-7,0Z",dots,'none',0),84+c*59+(29 if r%2 else 0),150+r*62) for r in range(int((y-150)/62)+1) for c in range(10))
    o+=rect(40,y,620,240,floor)+rect(40,y-22,620,24,C)
    for i in range(1,4): o+=p(f"M50,{y+i*56}H650",s=I,w=2.5,x='opacity=".5"')
    return o+''.join(p(f"M{x},{y+i*56}v56",s=I,w=2.5,x='opacity=".5"') for i in range(4) for x in range(110+(i%2)*80,650,160))
def water(y,f='#33678a',l='#cfe3e0'): return p(f"M50,{y} C200,{y-14} 480,{y+14} 650,{y} V1042 H50Z",f,I,4)+''.join(p(f"M{x},{yy} q18,-9 36,0 t36,0",s=l,w=3) for i,yy in enumerate(range(y+34,1030,44)) for x in range(80+(i%2)*90,600,180))
def handcloud(x,y,obj,s=1):
    K=COATS['white']; return at(limb("M0,60 V-40",K['f'],ink(K),56,K)+(f'<g class="l-h">{limb("M0,60 V-40",K["f"],ink(K),66,K)}</g>' if 'own' in K else '')+obj+p("M-44,-30 C-50,-70 50,-70 44,-30 C40,-4 -40,-4 -44,-30Z",toec(K),ink(K),4)+p("M-16,-54v18 M0,-56v18 M16,-54v18",s=ink(K),w=3.5)+cloud(-46,70,1.2)+cloud(56,84,1.25),x,y,s)
