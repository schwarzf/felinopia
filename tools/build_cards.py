"""Zeichnet alle Karten als SVG nach site/cards/. Aufruf: python3 tools/build_cards.py"""
import math,base64,random
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
F=base64.b64encode((ROOT/'tools/font/federo-latin-400-normal.woff2').read_bytes()).decode()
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
def sit(fur,light,ear,eye,stripes=None,closed=False,line=I,tail='r',wh=C):
    m=1 if tail=='r' else -1
    o=p(f"M{m*70},292 C{m*170},310 {m*196},230 {m*150},196",s=line,w=40)+p(f"M{m*70},292 C{m*170},310 {m*196},230 {m*150},196",s=fur,w=32)
    if stripes: o+=p(f"M{m*127},279 L{m*134},299 M{m*155},258 L{m*174},269 M{m*160},230 L{m*181},226",s=stripes,w=7)
    o+=p("M-46,40 C-66,96 -112,150 -118,240 C-122,296 -92,314 -56,314 L56,314 C92,314 122,296 118,240 C112,150 66,96 46,40Z",fur,line)
    o+=p("M-34,50 C-44,96 -34,150 0,186 C34,150 44,96 34,50Z",light,'none',0)
    if stripes: o+=p("M-84,142 Q-66,140 -56,152 M-99,172 Q-78,168 -64,182 M84,142 Q66,140 56,152 M99,172 Q78,168 64,182 M-114,220 Q-100,214 -88,224 M114,220 Q100,214 88,224",s=stripes,w=7)
    o+=p("M-44,176 C-48,220 -46,262 -44,298 M44,176 C48,220 46,262 44,298 M0,206 V298",s=line,w=4)
    o+=p("M-114,262 C-108,214 -72,206 -52,232 M114,262 C108,214 72,206 52,232",s=line,w=4)
    for x in (-24,24): o+=p(f"M{x-24},314 C{x-26},290 {x+26},290 {x+24},314Z",light,line)+p(f"M{x-7},312v-8 M{x+7},312v-8",s=line,w=3)
    for x in (-84,84): o+=p(f"M{x-26},314 C{x-24},294 {x+24},294 {x+26},314Z",light,line)
    return o+head(fur,ear,eye,closed,line,light,stripes,wh)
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

def sonne():
    o='<rect width="700" height="1200" fill="#e9c46f"/>'
    for i in range(32):
        a=i*11.25; o+=g(p("M-13,-150 L0,-700 L13,-150Z" if i%2 else "M-20,-150 C-46,-300 14,-430 -18,-720 L22,-720 C54,-430 -6,-300 20,-150Z",C if i%2 else '#dd9340','none',0,'opacity=".85"'),f"translate(350 430) rotate({a})")
    o+=ci(350,430,196,'#f7dc8e',I,4)+ci(350,430,176,'none','#dd9340',4)+''.join(ci(350+186*math.cos(i*math.pi/18),430+186*math.sin(i*math.pi/18),3.4,'#c4752f') for i in range(36))
    o+=sunflower(140,640,300)+sunflower(566,596,340,-1)
    o+=g(sit('#d8803a',C,'#eeb49c','#7f9a82','#a4521f',closed=True,wh=I),"translate(350 478) scale(1.17)")
    o+='<rect x="50" y="842" width="600" height="200" fill="#a9684f" stroke="#0d1626" stroke-width="4"/>'
    for r in range(3):
        y=874+r*56; o+=p(f"M50,{y+56}H650",s=I,w=3)
        for x in range(50+(r%2)*60,660,120): o+=p(f"M{x},{y}v56",s=I,w=3)
    o+='<rect x="44" y="842" width="612" height="32" fill="#d9b48c" stroke="#0d1626" stroke-width="4"/>'
    return o
def mond():
    o='<rect width="700" height="1200" fill="url(#nacht)"/>'+sky(5,75,130,720)
    for r,op in((236,.10),(212,.16),(190,.24)): o+=ci(350,360,r,G,e=f'opacity="{op}"')
    o+=ci(350,360,168,'#f3dfa8',I,4)
    # schlafende Katze im Mond
    c=ci(0,6,112,'#caa055',I,4)
    c+=p("M-96,-8 C-88,-70 -30,-104 26,-94",s='#8f6a2f',w=0)
    c+=p("M4,-92 q8,22 0,38 M38,-84 q4,22 -8,36 M68,-62 q-2,20 -16,30 M88,-30 q-8,16 -22,20",s='#96702f',w=8)
    c+=p("M96,44 C70,112 -30,124 -84,72",s=I,w=44)+p("M96,44 C70,112 -30,124 -84,72",s='#caa055',w=36)
    c+=p("M54,82 l12,24 M22,92 l6,26 M-12,94 l-2,26",s='#96702f',w=7)
    c+=g(head('#caa055','#e6b9a0',C,True,I,C,'#96702f',I),"translate(-46 26) rotate(-14) scale(.78)")
    o+=g(c,"translate(354 362)")
    for x,y,s in((110,250,1),(520,520,1.1),(130,560,.8)):
        o+=g(p("M0,0 H150 C168,0 168,-26 146,-26 C146,-54 108,-60 96,-38 C80,-62 40,-54 42,-26 C14,-34 -16,0 0,0Z",'#3c5277',G,3)+p("M58,-26 q14,-16 28,0 M20,12 H120",s=G,w=2.5),f"translate({x-50} {y}) scale({s})")
    def tower(x,y,s): return g('<path d="M-30,0 V-150 H-38 V-186 H-22 V-172 H-8 V-186 H8 V-172 H22 V-186 H38 V-150 H30 V0Z" fill="#4c6184" stroke="#0d1626" stroke-width="4"/>'+p("M-8,-84 v-20 q8,-14 16,0 v20Z",'#f3dfa8',I,3)+p("M-38,-150H38",s=I,w=3),f"translate({x} {y}) scale({s})")
    o+=tower(118,768,1)+tower(588,758,1)+hills(752,'#3d5a5c',24)+hills(812,'#2f4a4d',18,20)
    o+=p("M330,742 C400,776 270,800 316,836 C344,866 240,900 262,960 H438 C470,900 372,866 384,832 C390,798 420,770 346,742Z",'#d8c08a',I,3)
    o+=g(back('#10192b',G,1),"translate(182 724) scale(.98)")+g(back('#8b93a5',I,-1),"translate(518 724) scale(.98)")
    o+=p("M518,706 v-20 M506,708 l-3,-18 M530,708 l3,-18",s='#5d6579',w=5)+''.join(p(f"M{518-w},{y} q{w},-14 {2*w},0",s='#5d6579',w=6) for w,y in((30,800),(42,830),(52,860)))
    o+=p("M50,956 C200,936 480,936 650,956 V1042 H50Z",'#294a72',I,4)
    for x,y,w in((350,966,70),(350,984,46),(350,1002,26),(120,986,34),(560,990,40)): o+=p(f"M{x-w},{y} q{w/2},-6 {w},0 t{w},0",s='#f3dfa8',w=3)
    return o
def eremit():
    o='<rect width="700" height="1200" fill="url(#nacht)"/>'+sky(11,60,130,620)
    o+=p("M50,730 L112,640 L170,720 L236,640 L330,560 L450,690 L520,620 L606,470 L660,560 V1040 H50Z",'#33496e',I,4)
    for d in("M112,640 L84,681 L104,674 L118,692 L142,681Z","M606,470 L566,540 L590,530 L608,556 L626,532 L650,543Z"): o+=p(d,C,I,3)
    for r,op in((210,.09),(150,.14),(98,.22)): o+=ci(172,520,r,'#f7d98a',e=f'opacity="{op}"')
    o+=p("M50,900 C160,850 280,846 370,862 C480,876 580,850 650,880 V1042 H50Z",C,I,4)+p("M90,930 q60,-20 120,-6 M430,920 q70,-22 150,-4 M210,990 q90,-18 190,0",s='#b9b29c',w=4)
    o+=p("M548,892 C540,700 548,520 552,372 C554,330 596,330 594,364 C592,386 568,384 570,368",s=I,w=20)+p("M548,892 C540,700 548,520 552,372 C554,330 596,330 594,364 C592,386 568,384 570,368",s='#9a6b41',w=12)
    # Schwanz + Mantel
    o+=p("M470,868 C560,900 620,850 596,806",s=I,w=36)+p("M470,868 C560,900 620,850 596,806",s='#8f97a6',w=28)
    o+=p("M372,452 C286,520 240,700 214,886 C300,916 460,916 540,886 C514,700 464,520 372,452Z",'#6d5a78',I,5)
    o+=p("M372,500 C352,640 344,780 340,904 M300,610 C276,710 262,800 256,894 M446,610 C476,710 490,800 498,896",s='#48394f',w=5)
    o+=p("M214,886 C300,916 460,916 540,886 L536,862 C460,890 300,890 218,862Z",G,I,3)
    # Pfoten
    o+=p("M330,566 C280,560 230,530 196,470 L176,486 C190,560 250,626 322,632Z",'#5e4c69',I,5)+el(180,466,23,19,'#c9cdd4',I,4)
    o+=p("M430,580 C470,590 510,580 536,560 L556,590 C520,640 470,650 424,640Z",'#5e4c69',I,5)+el(549,572,22,20,'#c9cdd4',I,4)
    # Kapuze und Kopf
    o+=p("M372,262 C268,262 236,380 264,468 C300,540 446,540 482,468 C510,380 476,262 372,262Z",'#6d5a78',I,5)
    o+=p("M372,296 C296,296 272,384 290,450 C318,506 428,506 456,450 C474,384 448,296 372,296Z",'#2d2433',I,3)
    o+=g(head('#a5acb8','#d9a79a','#e2b750',False,I,'#e8e6df','#737b8b'),"translate(373 414) scale(1.06)")
    o+=p("M340,474 C346,530 360,560 373,586 C386,560 400,530 408,474 C390,484 356,484 340,474Z",'#e8e6df',I,4)+p("M362,494 Q366,528 373,550 M386,494 Q382,526 376,540",s='#a5acb8',w=3)
    # Laterne
    o+=p("M180,462 V484",s=I,w=5)+p("M150,506 Q180,462 210,506Z",G,I,4)+'<rect x="146" y="506" width="68" height="88" rx="6" fill="#fbe7ae" stroke="#0d1626" stroke-width="4"/>'+star(180,550,38,'#e39a3b',6,.45)+star(180,550,20,'#fff6d6',6,.45)+p("M138,594H222V608H138Z",G,I,4)
    o+=''.join(paw(x,y,.62,'#b9b29c') for x,y in((120,1000),(160,968),(196,1010),(238,972)))
    return o
def magier():
    o='<rect width="700" height="1200" fill="#7c2f3a"/>'
    for i in range(24): o+=g(p("M-26,0 L0,-900 L26,0Z",'#8d3c45','none',0),f"translate(350 470) rotate({i*15})")
    o+=ci(350,452,216,'#e8c877',I,4)+ci(350,452,196,'none','#b07a2e',3)
    for i in range(24): o+=g(p("M0,-198 l7,-0 l-7,-14 l-7,14Z",'#b07a2e','none',0) if i%2 else ci(0,-206,4,'#b07a2e'),f"translate(350 452) rotate({i*15})")
    inf="M350,252 C322,214 270,218 270,252 C270,286 322,290 350,252 C378,214 430,218 430,252 C430,286 378,290 350,252Z"
    o+=p(inf,s=I,w=20)+p(inf,s=C,w=11)
    # Ranken
    for m in(1,-1):
        o+=g(p("M-292,130 C-250,170 -262,240 -286,300 C-262,250 -220,230 -190,190",s='#4d6b55',w=6)+''.join(g(p("M0,0 C14,-14 34,-12 44,2 C30,16 12,14 0,0Z",S,I,2.5),f"translate({x} {y}) rotate({a})") for x,y,a in((-270,162,-30),(-262,214,20),(-240,236,-60),(-212,212,30)))+''.join(ci(x,y,15,R,I,3)+ci(x,y,6,G) for x,y in((-268,140),(-190,188),(-288,300))),f"translate(350 0) scale({m} 1)")
    # Körper
    fur='#1b2438'
    o+=p("M296,480 C240,540 226,640 224,800 H476 C474,640 460,540 404,480Z",fur,G,3)
    o+=p("M296,486 C222,556 196,660 196,800 H290 C286,690 300,600 350,560 C400,600 414,690 410,800 H504 C504,660 478,556 404,486 C386,520 314,520 296,486Z",'#c0463f',I,5)+p("M290,800 C286,690 300,600 350,560 C400,600 414,690 410,800",s=G,w=6)
    o+=p("M426,520 C494,500 530,440 536,366 L574,372 C578,480 530,580 446,612Z",'#c0463f',I,5)+p("M531,390 L576,396",s=G,w=7)+el(556,350,25,24,fur,G,3)+p("M548,336v-10 M560,335v-10",s=G,w=2.5)
    o+=p("M274,520 C214,560 170,640 158,716 L198,732 C224,680 260,640 300,620Z",'#c0463f',I,5)+p("M162,700 L206,716",s=G,w=7)+el(172,742,24,24,fur,G,3)
    o+=p("M318,510 Q350,536 382,510",s=G,w=8)+ci(350,536,15,G,I,3)+p("M343,541h14",s=I,w=3)
    # Federangel als Zauberstab
    o+=p("M578,412 L520,220",s=I,w=13)+p("M578,412 L520,220",s=C,w=7)
    for a,cx in((-42,R),(-12,'#e8c877'),(18,S)): o+=g(p("M0,0 C-20,-26 -18,-66 0,-88 C18,-66 20,-26 0,0Z",cx,I,3)+p("M0,-4V-72 M0,-30l-9,-10 M0,-30l9,-10 M0,-48l-8,-9 M0,-48l8,-9",s=I,w=2),f"translate(520 222) rotate({a-14})")
    o+=g(head(fur,'#8c5a60','#e8c04f',False,G,'#2a3550'),"translate(350 432) scale(1.12)")
    # Tisch
    o+=p("M50,800H650V1042H50Z",'#2e4a63',I,4)
    for x in range(80,660,60): o+=p(f"M{x},846 q-8,100 0,196",s='#223a50',w=5)
    o+=p("M50,800 H650 V842 "+' '.join('q-15,22 -30,0' for _ in range(20))+"Z",C,I,4)+'<rect x="44" y="782" width="612" height="24" fill="#b98350" stroke="#0d1626" stroke-width="4"/>'
    # Kelch, Fisch, Münze, Krallenschwert
    o+=p("M92,690 H156 C156,734 140,744 130,748 V768 H146 V782 H102 V768 H118 V748 C108,744 92,734 92,690Z",G,I,4)+el(124,690,32,8,'#fffaf0',I,3)
    o+=g(p("M-58,0 C-30,-34 24,-32 44,0 C24,32 -30,34 -58,0Z M42,0 L76,-24 Q66,0 76,24Z",'#a9c0c4',I,4)+ci(-34,-5,5,I)+p("M-16,-16 q10,16 0,32 M4,-14 q8,14 0,28 M20,-9 q6,9 0,18",s=I,w=2.5),"translate(268 752)")
    o+=ci(392,734,43,G,I,4)+ci(392,734,34,'none','#93662a',3)+paw(392,738,1.1,'#93662a')
    o+=g(p("M-9,0 V-118 L0,-138 L9,-118 V0Z",'#dfe5e6',I,3.5)+p("M0,-118V-8",s='#8c999d',w=2)+p("M-32,0 H32 V11 H-32Z M-6,11H6V38H-6Z",G,I,3.5)+ci(0,46,9,R,I,3),"translate(545 762) rotate(90) scale(.9) translate(0 58)")
    return o
def corner(m,n,x,y): return g(p("M0,44 C2,18 18,2 44,0 M8,52 C14,30 30,14 52,8",s=G,w=3)+ci(17,17,5,G)+p("M44,0 q14,2 14,12 q-8,4 -12,-2 M0,44 q2,14 12,14 q4,-8 -2,-12",s=G,w=3),f"translate({x} {y}) scale({m} {n})")
def card(num,name,art):
    W="M54,1036 V260 C54,164 180,112 350,112 C520,112 646,164 646,260 V1036Z"
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1200" width="700" height="1200" role="img" aria-label="{num} {name}"><title>{num} – {name}</title>
<defs><style>@font-face{{font-family:Federo;src:url(data:font/woff2;base64,{F}) format("woff2")}}</style><clipPath id="w"><path d="{W}"/></clipPath><linearGradient id="nacht" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213f"/><stop offset=".65" stop-color="#3a5580"/><stop offset="1" stop-color="#5a7596"/></linearGradient></defs>
<rect width="700" height="1200" rx="34" fill="{N}"/><rect x="18" y="18" width="664" height="1164" rx="22" fill="none" stroke="{G}" stroke-width="4"/><rect x="29" y="29" width="642" height="1142" rx="14" fill="none" stroke="{G}" stroke-width="1.5"/>
<g clip-path="url(#w)">{art}</g><path d="{W}" fill="none" stroke="{I}" stroke-width="12"/><path d="{W}" fill="none" stroke="{G}" stroke-width="6"/>
{corner(1,1,44,44)}{corner(-1,1,656,44)}{corner(1,-1,44,1156)}{corner(-1,-1,656,1156)}
<g font-family="Federo,Georgia,serif" fill="{C}" text-anchor="middle"><text x="350" y="92" font-size="46" letter-spacing="4">{num}</text><text x="350" y="1118" font-size="60" letter-spacing="3">{name}</text></g></svg>'''
def rueckseite():
    o=f'<rect width="700" height="1200" rx="34" fill="{N}"/><rect x="18" y="18" width="664" height="1164" rx="22" fill="none" stroke="{G}" stroke-width="4"/><rect x="42" y="42" width="616" height="1116" rx="12" fill="#1c2e52" stroke="{G}" stroke-width="2"/>'
    for r in range(14):
        for c in range(7):
            x,y=83+c*89,80+r*80
            o+=paw(x,y,.75,'#2d4470') if (r+c)%2 else star(x,y,13,'#2d4470')
    for i in range(32): o+=g(p("M-9,-196 L0,-262 L9,-196Z" if i%2 else "M-5,-196 L0,-232 L5,-196Z",G,'none',0),f"translate(350 600) rotate({i*11.25})")
    o+=ci(350,600,190,N,G,5)+ci(350,600,174,'none',G,1.5)
    o+=g(head('#10192b','#8c5a60','#e8c04f',False,G,'#22304d'),"translate(350 622) scale(1.35)")
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 1200" width="700" height="1200">{o}</svg>'
CARDS=(('01-magier','I',{'de':'Der Magier','en':'The Magician'},magier),('09-eremit','IX',{'de':'Der Eremit','en':'The Hermit'},eremit),
('18-mond','XVIII',{'de':'Der Mond','en':'The Moon'},mond),('19-sonne','XIX',{'de':'Die Sonne','en':'The Sun'},sonne))
if __name__=='__main__':
    for f,n,names,art in CARDS:
        for lang,name in names.items(): (ROOT/f'site/cards/{lang}/{f}.svg').write_text(card(n,name,art()),encoding='utf-8')
    (ROOT/'site/cards/back.svg').write_text(rueckseite(),encoding='utf-8')
    (ROOT/'site/assets/favicon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-92 -122 184 200"><rect x="-92" y="-122" width="184" height="200" rx="36" fill="{N}"/>'+head('#d8803a','#eeb49c','#f3e6c8',False,I,C,'#a4521f')+'</svg>',encoding='utf-8')
