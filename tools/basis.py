"""Grundformen, Schrift, Kartenrahmen und Rückseite."""
import math,random
from io import BytesIO
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
_font=TTFont(BytesIO((ROOT/'tools/font/federo-latin-400-normal.woff2').read_bytes()))
_glyphs,_cmap,_upm=_font.getGlyphSet(),_font.getBestCmap(),_font['head'].unitsPerEm
def lettering(text,y,size,maxw=500,gap=3):
    """Text als Umriss, mittig auf der Karte. Zu lange Namen werden verkleinert."""
    adv=[_glyphs[_cmap[ord(c)]].width for c in text]
    k=size/_upm; w=sum(adv)*k+gap*(len(text)-1)
    if w>maxw: gap*=maxw/w; k*=maxw/w; w=maxw
    x=350-w/2; o=''
    for c,a in zip(text,adv):
        pen=SVGPathPen(_glyphs,lambda v:f'{v:.0f}'); _glyphs[_cmap[ord(c)]].draw(pen)
        if pen.getCommands(): o+=f'<path transform="translate({x:.1f} {y}) scale({k:.4f} {-k:.4f})" d="{pen.getCommands()}"/>'
        x+=a*k+gap
    return f'<g fill="{C}">{o}</g>'
N,G,C,R,S,I='#15233f','#d9ae5a','#f3e6c8','#c9786b','#7f9a82','#0d1626'
def p(d,f='none',s=I,w=4,x=''): return f'<path d="{d}" fill="{f}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def ci(x,y,r,f,s='none',w=0,e=''): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{s}" stroke-width="{w}" {e}/>'
def el(x,y,a,b,f,s='none',w=0,e=''): return f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" stroke="{s}" stroke-width="{w}" {e}/>'
def g(c,t): return f'<g transform="{t}">{c}</g>'
def star(x,y,r,f=G,n=4,k=.22,rot=0):
    q=[]
    for i in range(2*n):
        a=math.pi*i/n-math.pi/2+rot; q.append(f'{x+math.cos(a)*(r if i%2==0 else r*k):.1f},{y+math.sin(a)*(r if i%2==0 else r*k):.1f}')
    return f'<polygon points="{" ".join(q)}" fill="{f}"/>'
def sky(seed,n,y1=130,y2=700):
    r=random.Random(seed); o=''
    for _ in range(n):
        x,y=r.randint(75,625),r.randint(y1,y2)
        o+= star(x,y,r.choice([8,11,15])) if r.random()<.35 else ci(x,y,r.choice([1.6,2.4,3]),C)
    return o
HEAD="M-72,-14 C-78,-50 -76,-84 -66,-108 C-48,-98 -34,-82 -24,-66 C-8,-71 8,-71 24,-66 C34,-82 48,-98 66,-108 C76,-84 78,-50 72,-14 C82,26 46,62 0,64 C-46,62 -82,26 -72,-14 Z"
def head(fur,ear,eye,closed=False,line=I,muzzle=None,stripes=None,wh=C):
    o=p(HEAD,fur,line)
    for m in (1,-1):
        o+=p(f"M{m*62},-88 C{m*66},-68 {m*66},-52 {m*62},-40 C{m*52},-52 {m*44},-58 {m*36},-62 C{m*44},-74 {m*52},-82 {m*62},-88Z",ear,'none',0)
    if stripes:
        o+=p("M0,-66V-38 M-15,-64 L-11,-42 M15,-64 L11,-42 M-73,4 L-52,8 M-70,22 L-50,20 M73,4 L52,8 M70,22 L50,20",s=stripes,w=6)
    if muzzle: o+=p("M0,14 C-12,8 -38,20 -34,40 C-28,58 -10,60 0,61 C10,60 28,58 34,40 C38,20 12,8 0,14Z",muzzle,'none',0)
    for m in (1,-1):
        if closed: o+=p(f"M{m*50},-4 Q{m*33},14 {m*16},0",s=line if line!=G else G,w=5)
        else:
            o+=p(f"M{m*52},-14 Q{m*32},-26 {m*14},4 Q{m*36},14 {m*52},-14Z",eye,line,3)+el(m*32,-5,4.5,10,I)+ci(m*32-3,-9,2.4,'#fff')
    o+=p("M-8,20 Q0,16 8,20 Q5,29 0,30 Q-5,29 -8,20Z",R,line,2)+p("M0,30V36 M0,36 Q-8,47 -19,41 M0,36 Q8,47 19,41",s=line,w=3)
    for m in (1,-1):
        o+=p(f"M{m*34},28 Q{m*70},18 {m*108},20 M{m*34},35 Q{m*72},34 {m*108},42",s=wh,w=2)
    return o
def back(fur,line,m=1):
    o=p(f"M{m*50},206 C{m*150},236 {m*178},160 {m*132},120",s=line,w=30)+p(f"M{m*50},206 C{m*150},236 {m*178},160 {m*132},120",s=fur,w=24)
    o+=p("M-34,20 C-50,70 -90,110 -92,176 C-92,216 -70,226 -40,226 H40 C70,226 92,216 92,176 C90,110 50,70 34,20Z",fur,line,3)
    o+=p("M-52,-6 C-58,-34 -56,-62 -48,-82 C-34,-74 -25,-62 -18,-50 C-6,-54 6,-54 18,-50 C25,-62 34,-74 48,-82 C56,-62 58,-34 52,-6 C54,26 28,42 0,42 C-28,42 -54,26 -52,-6Z",fur,line,3)
    return o+p("M0,72V190 M-76,196 C-70,160 -48,156 -36,174 M76,196 C70,160 48,156 36,174",s=line,w=2.5,x='opacity=".55"')
def hills(y,f,a=30,ph=0):
    return p(f"M50,{y} C170,{y-a-ph} 260,{y+a} 360,{y} S560,{y-a+ph} 660,{y-6} V1040 H50Z",f,I,3)
def sunflower(x,y,h,s=1):
    o=p(f"M{x},{y} Q{x+10*s},{y+h/2} {x},{y+h}",s='#4d6b55',w=9)
    for m,k in((1,.45),(-1,.65)): o+=p(f"M{x+4*s},{y+h*k} q{m*38},-34 {m*62},-8 q{m*-26},28 {m*-62},8Z",S,I,3)
    for i in range(16): o+=g(p("M0,-24 C14,-36 12,-54 0,-66 C-12,-54 -14,-36 0,-24Z",'#e9b949' if i%2 else '#d9952f',I,2.5),f"translate({x} {y}) rotate({i*22.5})")
    return o+ci(x,y,28,'#6b3f2a',I,3)+''.join(ci(x+r*math.cos(i*2.4),y+r*math.sin(i*2.4),1.9,G) for i in range(1,28) for r in[4.6*math.sqrt(i)])
def paw(x,y,s,f): return g(el(0,8,13,10,f)+el(-15,-5,5,7,f)+el(-5,-14,5,7.5,f)+el(6,-14,5,7.5,f)+el(16,-5,5,7,f),f"translate({x} {y}) scale({s})")

def corner(m,n,x,y): return g(p("M0,44 C2,18 18,2 44,0 M8,52 C14,30 30,14 52,8",s=G,w=3)+ci(17,17,5,G)+p("M44,0 q14,2 14,12 q-8,4 -12,-2 M0,44 q2,14 12,14 q4,-8 -2,-12",s=G,w=3),f"translate({x} {y}) scale({m} {n})")
W="M54,1036 V260 C54,164 180,112 350,112 C520,112 646,164 646,260 V1036Z"
def card(num,name,art,top=None,title=True):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1200" width="700" height="1200" role="img" aria-label="{name}"><title>{name}</title>
<defs><clipPath id="w"><path d="{W}"/></clipPath><linearGradient id="nacht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213f"/><stop offset=".65" stop-color="#3a5580"/><stop offset="1" stop-color="#5a7596"/></linearGradient></defs>
<rect width="700" height="1200" rx="34" fill="{N}"/><rect x="18" y="18" width="664" height="1164" rx="22" fill="none" stroke="{G}" stroke-width="4"/><rect x="29" y="29" width="642" height="1142" rx="14" fill="none" stroke="{G}" stroke-width="1.5"/>
<g clip-path="url(#w)">{art}</g><path d="{W}" fill="none" stroke="{I}" stroke-width="12"/><path d="{W}" fill="none" stroke="{G}" stroke-width="6"/>
{corner(1,1,44,44)}{corner(-1,1,656,44)}{corner(1,-1,44,1156)}{corner(-1,-1,656,1156)}
{top or lettering(num,92,46)}{lettering(name,1116,60) if title else ''}</svg>'''
def rueckseite(ground=N,mark=None,disc=None,field='#1c2e52',pattern='#2d4470',line=G,cat=('#10192b','#8c5a60','#e8c04f','#22304d')):
    fur,ear,eye,muzzle=cat
    o=f'<rect width="700" height="1200" rx="34" fill="{ground}"/><rect x="18" y="18" width="664" height="1164" rx="22" fill="none" stroke="{line}" stroke-width="4"/><rect x="42" y="42" width="616" height="1116" rx="12" fill="{field}" stroke="{line}" stroke-width="2"/>'
    for r in range(14):
        for c in range(7):
            x,y=83+c*89,80+r*80
            o+=paw(x,y,.75,pattern) if (r+c)%2 else mark(x,y,pattern) if mark else star(x,y,13,pattern)
    for i in range(32): o+=g(p("M-9,-196 L0,-262 L9,-196Z" if i%2 else "M-5,-196 L0,-232 L5,-196Z",line,'none',0),f"translate(350 600) rotate({i*11.25})")
    o+=ci(350,600,190,disc or ground,line,5)+ci(350,600,174,'none',line,1.5)
    o+=g(head(fur,ear,eye,False,line,muzzle),"translate(350 622) scale(1.35)")
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1200" width="700" height="1200">{o}</svg>'
def face_icon(): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-92 -122 184 200"><rect x="-92" y="-122" width="184" height="200" rx="36" fill="{N}"/>'+head('#d8803a','#eeb49c','#f3e6c8',False,I,C,'#a4521f')+'</svg>'
