"""Die 56 kleinen Arkana: Stäbe, Kelche, Schwerter, Münzen."""
from kit import *

def many(sym,pts,s=1): return ''.join(at(sym,*q[:2],q[3] if len(q)>3 else s,q[2] if len(q)>2 else 0) for q in pts)
def arc(n,cx,cy,rx,ry,a0,a1): return [(cx+rx*math.sin(math.radians(a0+(a1-a0)*i/(n-1))),cy-ry*math.cos(math.radians(a0+(a1-a0)*i/(n-1))),a0+(a1-a0)*i/(n-1)) for i in range(n)]
def ground(y,f): return p(f"M50,{y} C220,{y-20} 470,{y+16} 650,{y-6} V1042 H50Z",f,I,4)
def house(x,y,s=1): return at(rect(-60,-80,120,80,'#ead8b4')+p("M-78,-80 L0,-146 L78,-80Z",'#b8604a',I,4)+rect(-16,-48,32,48,'#7a5a3d',I,3)+rect(-46,-62,20,20,'#8fc0c4',I,3)+rect(26,-62,20,20,'#8fc0c4',I,3)+rect(30,-140,16,36,'#a9684f',I,3),x,y,s)
def tent(x,y,s=1,f='#c9786b'): return at(p("M-70,0 L-54,-70 L0,-120 L54,-70 L70,0Z",f,I,4)+p("M-54,-70 q18,20 36,0 q18,20 36,0 q18,20 36,0 M0,0 V-58 M0,-120V-150 l24,10 -24,8",C,I,3),x,y,s)

# Stäbe: Tatendrang
def w1(): return field('#f3cf8e','#a9b06c','#8a9a58',800)+sun(350,330,150,'#f7dc8e','#dd9340',20)+house(150,800,.8)+tree(570,800,.9)+handcloud(350,850,at(WAND,0,-150,1.75))+''.join(at(p("M0,0 C12,-22 34,-24 46,-10 C32,8 12,8 0,0Z",'#8fb08a',I,3),x,y,1,a) for x,y,a in((358,560,-20),(342,620,200),(358,690,-10),(342,740,190)))
def w2(): return fill('#f0c27a')+sun(490,380,58)+water(620)+ship(170,650,.9)+ship(420,640,.6)+many(WAND,((130,640),(570,640)),1.5)+rect(40,850,620,200,'#b98a66')+rect(40,836,620,30,'#d9b48c')+cat('back','ginger',350,842,1.45)+yarn(508,802,34)
def w3(): return fill('#f3c98a')+sun(350,350,84)+water(600)+ship(150,650,1)+ship(500,632,.75)+ship(330,618,.5)+p("M50,800 C200,770 420,790 520,830 C580,850 600,900 560,1042 H50Z",'#8a7a58',I,5)+many(WAND,((110,720,-4),(250,700,2),(500,740,4)),1.35)+cat('back','calico',376,860,1.25)
def w4():
    o=field('#f6dba0','#a9c08a','#86a56c',720)+house(350,722,1.15)+many(WAND,((110,650),(230,620),(470,620),(590,650)),1.65)
    o+=p("M110,560 Q170,640 230,530 Q350,660 470,530 Q530,640 590,560",s='#5f7d68',w=15)+''.join(rose(x,y,.7,c) for x,y,c in((170,594,R),(290,584,'#fffaf0'),(350,597,R),(410,584,'#fffaf0'),(530,594,R)))
    return o+cat('stand','grey',226,980,.76,L=(-110,-330),R_=(104,-340),eyes='closed')+cat('stand','ginger',474,980,.76,L=(-104,-340),R_=(110,-330),eyes='closed',tail=-1)
def w5(): return field('#eec07a','#c9a860','#b08e4c',800)+many(WAND,((210,440,-38,1.5),(480,430,34,1.5),(350,390,8,1.5)))+cat('leap','ginger',214,700,.68,rot=-14)+cat('leap','black',506,730,.66,flip=True,rot=12)+cat('stand','grey',350,990,.8,L=(-124,-300,at(WAND,-14,-20,1.25,-16)),R_=(124,-300,at(WAND,14,-20,1.25,16)),eyes='wide')+star(350,560,40,'#fff6d6',8,.45)
def w6(): return rays('#f0b86a','#eec580',350,420)+hills(800,'#a9b06c')+many(WAND,((96,560,-6),(188,510,-3),(512,510,3),(604,560,6)),1.5)+cat('stand','cream',350,960,1.16,robe='#c0563f',R_=(124,-300,at(WAND,0,-60,1.2)),L=(-124,-300,at(WAND,0,-60,1.2)))+at(g(leafring(60,20,16),'translate(0 0)'),350,446)+cat('back','grey',150,1034,.8)+cat('back','calico',552,1034,.8,tail=-1)
def w7(): return fill('#f0c98c')+rays('#f3d29a','#efc584',350,300)+p("M50,960 C160,900 210,790 350,780 C490,790 540,900 650,960 V1042 H50Z",'#8a9a58',I,5)+cat('stand','brown',350,800,.98,L=(-96,-250),R_=(100,-230,at(WAND,0,-30,1.3,38)),eyes='half')+many(WAND,((86,950,8),(168,980,4),(262,1000,2),(440,1000,-2),(534,980,-4),(616,950,-8)),1.25)
def w8(): return field('#bcd6d6','#a9b06c','#8aa66f',820)+house(560,820,.7)+many(WAND,[(120+(i%4)*132+(i//4)*44,300+(i//4)*250+(i%4)*24,152) for i in range(8)],.98)+cat('leap','ginger',300,980,.86,eyes='right')
def w9(): return field('#d9b98f','#9a9a68','#7d8456',800)+many(WAND,[(96+i*72.5,580+(i%3)*14,(-3,2,0,3)[i%4]) for i in range(8)],1.75)+cat('sit','grey',350,980,1.16,eyes='left',R_=(120,-190,at(WAND,0,-10,1.5)))+at(p("M-74,-44 Q0,-66 74,-44 L74,-22 Q0,-44 -74,-22Z",C,I,4)+p("M-20,-58l12,22 M10,-58l-10,20",s='#b9ac8c',w=3),350,618,1.16)+at(rect(-22,-9,44,18,C,I,3,6),268,872,1,30)
def w10(): return field('#e9c08c','#a89a62','#8a7a4c',780)+house(580,780,.8)+many(WAND,[(136+i*30,610+abs(i-4.5)*6,-18+i*4) for i in range(10)],1.3)+p("M176,700 Q270,730 366,700",s=I,w=18)+p("M176,700 Q270,730 366,700",s='#e3cf9c',w=10)+cat('walk','brown',270,970,1.12,eyes='half')+p("M262,560 C300,640 300,700 268,760",s=I,w=17)+p("M262,560 C300,640 300,700 268,760",s='#e3cf9c',w=9)
# Kelche: Gefühl
def c1():
    o=fill('#a9cfd0')+rays('#b4d6d6','#a3cacc',350,470)+water(800)
    o+=handcloud(350,760,at(CUP,0,-140,3.1))
    for m in(1,-1): o+=g(p("M86,-270 C150,-290 168,-190 164,80 M60,-282 C100,-330 224,-300 226,110",s=I,w=15)+p("M86,-270 C150,-290 168,-190 164,80 M60,-282 C100,-330 224,-300 226,110",s='#fffaf0',w=8),f"translate(350 760) scale({m} 1)")
    o+=heart(350,330,.9)+fish(350,480,.8,r=-90)
    for x,y in((150,940),(350,980),(550,940)): o+=el(x,y+14,64,14,'#5f9a78',I,3)+''.join(at(p("M0,0 C-16,-16 -14,-38 0,-52 C14,-38 16,-16 0,0Z",'#f3c4c4',I,3),x,y+8,1,a) for a in(-56,56,-28,28,0))
    return o
def c2(): return rays('#cfe0dc','#c0d6d3',350,400)+hills(800,'#8fb08a')+house(350,800,.7)+cat('sit','white',206,960,1.0,tail=0,R_=(112,-206,at(CUP,0,-20,1.4)),eyes='right',collar=R)+cat('sit','black',494,960,1.0,tail=0,L=(-112,-206,at(CUP,0,-20,1.4)),eyes='left',collar='#4c86a3')+at(wings(0,0,.62)+heart(0,0,.95,'#c0463f'),350,400)
def c3():
    o=field('#f0d9b0','#a9c08a','#86a56c',780)
    for k,x,y,s,l,r_ in(('calico',350,880,.84,0,1),('ginger',176,980,.84,0,1),('grey',524,980,.84,1,0)): o+=cat('stand',k,x,y,s,eyes='closed',tail=-1 if x<300 else 1,robe={350:'#7fa3b5',176:'#c9788a',524:'#d9ae5a'}[x],L=(-112,-370,at(CUP,0,-30,1.35)) if l or x==350 else None,R_=(112,-370,at(CUP,0,-30,1.35)) if r_ and x!=350 else None)
    return o+flower(80,980,R,50)+flower(350,980,'#fffaf0',44)+flower(620,980,R,50)
def c4(): return field('#c7d9c6','#8fb08a','#739a6c',760)+tree(170,860,2.1,'#6f9a72')+cat('loaf','grey',300,950,1.14,eyes='half')+many(CUP,((470,960),(536,972),(602,956)),1.05)+at(cloud(30,18,1.1)+limb("M10,0 H-60",'#f7f0e2',I,34)+at(CUP,-84,-6,1.25),560,560)
def c5(): return fill('#8b9db0')+cloud(170,280,1.3,'#a9b7c6')+cloud(520,250,1.4,'#a9b7c6')+hills(700,'#66788c')+at(p("M-150,0 C-120,-70 120,-70 150,0 V-34 C120,-104 -120,-104 -150,-34Z",'#a9a498',I,4),500,720)+rect(562,560,50,130,'#8d8577')+water(706,'#4c7192')+ground(840,'#5f7462')+cat('stand','white',330,960,1.05,robe='#26304a',trim='#4c6184',eyes='closed',tail=0)+at(EMPTY,130,940,1.2,82)+at(EMPTY,210,1000,1.2,-74)+at(EMPTY,96,1006,1.1,96)+''.join(el(x,y,44,9,'#fffaf0',I,2.5) for x,y in((190,962),(280,1022)))+many(CUP,((500,966),(574,980)),1.2)
def c6():
    o=field('#f3dcae','#a9c08a','#86a56c',700)+house(180,702,1.3)+house(540,702,1)
    o+=cat('sit','ginger',250,930,.98,tail=-1,R_=(116,-180),eyes='right')+cat('sit','calico',476,930,.66,eyes='left')
    for x,y in((90,990),(200,1000),(310,1000),(420,1000),(530,990),(610,960)): o+=at(flower(0,-62,'#fffaf0',30)+flower(-18,-50,R,22,.7)+flower(18,-50,'#e9b949',22,.7)+CUP,x,y-14,1.1)
    return o
def c7():
    o=fill('#54608c')+sky(33,30,130,500)+cloud(200,560,2,'#d8dcec')+cloud(480,580,2.1,'#d8dcec')+cloud(350,620,2.2,'#e9ecf6')+cloud(190,380,1.6,'#d8dcec')+cloud(510,380,1.6,'#d8dcec')
    top=(crown(0,-52,.62),fish(0,-66,.6,r=-70),star(0,-80,36,'#fbe7ae',6,.45),yarn(0,-74,26),heart(0,-78,.52),at(el(0,-66,26,18,'#cfc6b8',I,3)+ci(-14,-84,9,'#cfc6b8',I,3)+ci(14,-84,9,'#cfc6b8',I,3)+ci(-7,-68,2.5,I)+ci(7,-68,2.5,I)+ci(0,-58,4,R),0,0),p("M-24,-50 C-34,-120 34,-120 24,-50 q-8,-12 -16,0 q-8,-12 -16,0Z",'#fffdf8',I,3)+ci(-8,-84,3.5,I)+ci(8,-84,3.5,I))
    for (x,y),t in zip(((190,340),(350,300),(510,340),(130,520),(276,540),(424,540),(570,520)),top): o+=at(t+CUP,x,y,1.15)
    return o+ground(870,'#2b3558')+cat('back','black',350,970,1.3)
def c8(): return night(8,40,560)+crescent(480,290,74)+mountains(800,'#46608a','#dfe6ee')+p("M50,850 C200,820 460,830 650,846 V1042 H50Z",'#3a5270',I,4)+many(CUP,[(110+i*86,980) for i in range(5)]+[(153+i*86,888) for i in range(2)]+[(368,888)],1.0)+cat('walk','ginger',500,836,.6)
def c9():
    o=room('#7b4a56','#8a5966','#a9764f',850)+rect(70,520,560,22,'#c98f5c')+p("M80,542 Q350,470 620,542",s='none',w=0)
    return o+many(CUP,[(110+i*60,472) for i in range(9)],1.02)+p("M70,540 H630 V640 "+"q-28,40 -56,0 "*10+"Z",'#4c7192',I,4)+el(350,948,220,34,'#c0463f',I,4)+cat('loaf','cream',350,940,1.5,eyes='closed')
def c10():
    o=field('#bfe0e6','#a9c08a','#86a56c',760)
    for i,c in enumerate(('#c9605a','#e39a4b','#efcf6a','#8fb08a','#6f9fc0','#8f7bb0')): o+=p(f"M{70+i*17},760 C{70+i*17},{270+i*17} {630-i*17},{270+i*17} {630-i*17},760",s=c,w=17)
    o+=hills(760,'#a9c08a')+hills(840,'#86a56c',18,20)+many(CUP,arc(10,350,630,240,316,-74,74),.86)+house(350,780,1.1)
    return o+cat('back','ginger',246,1000,.95)+cat('back','grey',454,1000,.95,tail=-1)+cat('back','calico',350,1030,.5)
# Schwerter: Denken und Streit
def s1(): return fill('#a7b2cc')+rays('#b1bbd3','#a2adc8',350,330)+mountains(860,'#6d7a9c')+handcloud(350,850,at(SWORD,0,-250,3.1))+crown(350,340,1.5)+''.join(at(p("M0,0 C12,-22 34,-24 46,-10 C32,8 12,8 0,0Z",S,I,3),350+m*(66+i*18),330+i*34,m if m>0 else 1,(20 if m>0 else 180)) for i in range(3) for m in(1,-1))
def s2(): return night(22,36,520)+crescent(530,260,52)+water(640,'#3f6494')+rect(150,850,400,70,'#8d93a8')+rect(40,916,620,130,'#646c88')+cat('sit','white',350,854,1.12,eyes='blind',tail=0,L=(-44,-168),R_=(44,-168))+at(SWORD,236,560,2.2,-38)+at(SWORD,464,560,2.2,38)+''.join(ci(x,690,24,pawc(COATS['white']),ink(COATS['white']),4) for x in(304,396))
def s3():
    o=fill('#7c86a6')+''.join(p(f"M{x},{y} l-12,42",s='#b7c0d8',w=3.5) for r in[random.Random(6)] for x,y in((r.randint(70,640),r.randint(330,940)) for _ in range(50)))
    o+=cloud(170,300,1.7,'#9aa4c0')+cloud(520,290,1.7,'#9aa4c0')+cloud(350,260,1.8,'#a9b3cc')
    o+=at(SWORD,350,560,2.9,180)+at(SWORD,350,570,2.9,142)+at(SWORD,350,570,2.9,-142)+heart(350,560,1.95,'#c0463f')+at(p("M-9,40 L0,60 L9,40 V-10 H-9Z",'#e3e8ea',I,2),350,668,1.6)
    return o+ground(940,'#565f80')+cat('loaf','black',350,1010,.76,eyes='half')
def s4(): return fill('#8b8fae')+''.join(p(f"M50,{y}H650",s='#7d81a2',w=4) for y in range(180,800,62))+p("M420,520 V330 Q500,220 580,330 V520Z",'#f3dfa8',I,5)+p("M500,262V520 M420,420H580",s=I,w=5)+heart(500,370,.5)+many(SWORD,((130,390,180),(220,370,180),(310,390,180)),1.9)+rect(90,790,520,180,'#6d7194')+rect(70,764,560,40,'#a9adc8')+at(SWORD,350,890,2.1,90)+el(210,752,96,26,C,I,4)+cat('sleep','grey',330,768,1.3)
def s5(): return fill('#a3b0c4')+cloud(180,270,1.5,'#c9d2df')+cloud(520,300,1.3,'#c9d2df')+water(640,'#5f7f9c')+ground(740,'#8a8f7c')+cat('back','grey',540,800,.6)+cat('back','calico',450,780,.5)+at(SWORD,484,900,1.5,84)+at(SWORD,494,984,1.5,97)+cat('stand','ginger',236,980,1.06,eyes='half',L=(-96,-240,at(SWORD,-6,-70,1.9,-10)),R_=(100,-240,at(SWORD,0,-70,1.9,8)+at(SWORD,24,-64,1.9,22)))
def s6(): return fill('#b5c5cf')+hills(560,'#8ea3ad',40)+tree(120,560,.5)+tree(590,556,.6)+water(600,'#5b86a3')+many(SWORD,[(232+i*62,720,180) for i in range(6)],1.8)+cat('back','brown',250,850,1.0)+cat('back','calico',420,850,.7)+boat(350,900,1.24)+p("M560,560 L520,960",s=I,w=13)+p("M560,560 L520,960",s='#9a6b41',w=7)+water(950,'#4c7896')
def s7(): return field('#e3c48f','#b7a56c','#9a8a58',720)+tent(150,740,1.3)+tent(350,730,1.1,'#7fa3b5')+tent(560,742,1.3,'#d9ae5a')+many(SWORD,((536,850,180),(604,862,180)),1.3)+''.join(at(SWORD,250+i*10,664+i*12,1.75,62+i*13) for i in range(5))+cat('walk','grey',260,980,1.0,eyes='left',flip=True)
def s8(): return field('#a9b0c0','#8a8f9c','#7a7f8a',760)+at(rect(-50,-90,100,90,'#6d7488'),560,600)+many(SWORD,((90,700,180),(156,670,180),(222,690,180),(478,690,180),(544,670,180),(610,700,180),(130,880,180),(570,880,180)),2.0)+cat('sit','siamese',350,980,1.16,eyes='blind',tail=0)+p("M232,850 C300,890 400,890 470,846 M218,900 C300,944 410,936 484,894 M244,800 C320,846 380,840 452,796 M240,840 C330,800 380,930 480,920",s=I,w=13)+p("M232,850 C300,890 400,890 470,846 M218,900 C300,944 410,936 484,894 M244,800 C320,846 380,840 452,796 M240,840 C330,800 380,930 480,920",s=R,w=7)+yarn(560,984,38)
def s9():
    o=room('#2c3558','#36406a','#4a3c4c',900)+''.join(at(SWORD,350,192+i*51,1.45,90 if i%2 else -90) for i in range(9))
    return o+rect(80,650,540,280,'#7a5a3d',I,5,20)+el(350,732,150,46,C,I,4)+cat('peek','black',350,790,1.2,eyes='wide')+p("M80,800 Q350,750 620,800 V1000 H80Z",'#6f86b8',I,5)+''.join(at(p("M-24,0 L0,-24 L24,0 L0,24Z",'#c9788a' if (i+j)%2 else '#d9ae5a',I,2.5),120+i*66,846+j*56) for j in range(3) for i in range(8))+at(pawsover('black'),350,786,1.2)
def s10(): return fill('#1f2744')+p("M50,700 V560 C200,520 500,520 650,560 V700Z",'#e39a5a','none',0)+sun(350,660,60,'#f7dc8e','#dd9340',16)+hills(680,'#3a4668')+water(740,'#4c6a94')+ground(830,'#3c425c')+many(SWORD,[(88+i*58,690+(i%2)*26,180+(-5,3,0,6,-4)[i%5]) for i in range(10)],1.85)+cat('lie','cream',330,960,1.24,eyes='closed')+cloud(180,300,1.4,'#39436a')+cloud(510,270,1.5,'#39436a')
# Münzen: Alltag und Besitz
def p1(): return field('#d7dfb8','#a3b98a','#86a56c',720)+p("M140,900 V520 Q350,250 560,520 V900",s=I,w=52)+p("M140,900 V520 Q350,250 560,520 V900",s='#7fa06c',w=43)+''.join(rose(x,y,.8,c) for x,y,c in((140,780,R),(140,600,'#fffaf0'),(196,466,R),(300,392,'#fffaf0'),(400,392,R),(504,466,'#fffaf0'),(560,600,R),(560,780,'#fffaf0')))+handcloud(350,850,at(COIN,0,-160,2.6))+flower(90,960,'#fffaf0',50)+flower(610,960,'#fffaf0',50)
def p2():
    d="M350,770 C290,650 170,670 170,770 C170,870 290,890 350,770 C410,650 530,670 530,770 C530,870 410,890 350,770Z"
    return fill('#c9d8c0')+water(700,'#5f8fa3')+ship(130,736,1)+ship(576,726,.8)+ground(860,'#c9b27c')+cat('stand','ginger',350,980,1.08,L=(-140,-190),R_=(140,-190),eyes='right')+p(d,s=I,w=22)+p(d,s='#7fa06c',w=13)+at(COIN,190,770,1.45)+at(COIN,510,770,1.45)
def p3(): return fill('#a9ab9a')+''.join(p(f"M50,{y}H650",s='#9a9c8b',w=4) for y in range(170,900,56))+p("M150,900 V460 Q350,190 550,460 V900Z",'#5a6488',I,6)+many(COIN,((350,376),(270,480),(430,480)),1.35)+rect(40,890,620,160,'#8d8577')+cat('stand','grey',350,910,.82,robe='#8a6242',R_=(100,-250,at(p("M0,40V-20",s='#7a5a3d',w=11)+rect(-28,-46,56,28,'#a5acb8',I,4,4),0,0)))+cat('back','white',160,1020,1.05)+cat('back','ginger',540,1020,1.05,tail=-1)
def p4(): return field('#c7cfae','#9aa988','#8a8f7c',760)+''.join(rect(x,y,w,770-y,'#b7b09c',I,3)+rect(x+w/2-7,y+24,14,20,'#f3dfa8',I,2) for x,y,w in((66,610,60),(134,560,50),(516,570,56),(580,620,60)))+rect(150,930,400,90,'#8d8577')+cat('sit','brown',350,934,1.18,eyes='half',tail=0,L=(-46,-150),R_=(46,-150))+at(COIN,350,766,1.6)+''.join(ci(x,780,22,pawc(COATS['brown']),ink(COATS['brown']),4) for x in(288,412))+at(COIN,350,452,1.15)+many(COIN,((190,960),(510,960)),1.2)
def p5(): return night(9,0)+''.join(ci(r.randint(60,640),r.randint(130,1000),r.choice((3,4,6)),'#fffdf8') for r in[random.Random(2)] for _ in range(80))+rect(190,170,320,500,'#4a5474',I,5)+p("M226,640 V360 Q350,190 474,360 V640Z",'#f3cf7a',I,6)+p("M350,276V640 M226,420H474 M226,530H474",s=I,w=5)+many(COIN,((350,330),(288,446),(412,446),(288,564),(412,564)),1.05)+p("M50,820 C200,780 460,790 650,816 V1042 H50Z",'#eef0f2',I,4)+cat('walk','grey',196,950,.82,eyes='half')+cat('walk','calico',508,1012,.58,eyes='half')+p("M278,822 q36,22 84,4 l4,20 q-46,20 -92,-4Z",'#c0463f',I,3)
def p6(): return field('#dbd6a8','#a3b98a','#86a56c',760)+cat('stand','siamese',350,900,1.08,robe='#7b4a78',L=(-116,-270,at(scales(.8),0,14)),R_=(110,-190,at(COIN,0,18,.8)))+many(COIN,((110,300),(200,240),(500,240),(590,300),(350,230)),1.05)+cat('back','ginger',160,1030,.86)+cat('back','black',540,1030,.86,tail=-1)
def p7():
    o=field('#d9d4a2','#a3b98a','#86a56c',740)+p("M430,930 C420,820 440,720 450,600",s=I,w=20)+p("M430,930 C420,820 440,720 450,600",s='#6b5a38',w=12)
    o+=''.join(at(p("M0,-70 C-90,-60 -110,30 -40,60 C0,80 80,70 90,10 C100,-40 50,-76 0,-70Z",'#6f9a62',I,4),x,y,s) for x,y,s in((450,420,1.25),(360,560,1.1),(540,570,1.1),(450,680,1.2)))
    return o+many(COIN,((450,370),(350,490),(548,480),(340,620),(450,560),(556,640),(450,730)),.98)+cat('sit','white',190,980,1.08,tail=-1,eyes='right')+p("M60,1000 H650",s='none',w=0)+rect(380,930,110,70,'#b8604a',I,4,8)
def p8(): return room('#c2b98c','#b3a97a','#8a6242',850)+many(COIN,((116,330),(116,440),(116,550),(116,660),(584,330),(584,440)),1.08)+cat('sit','brown',330,960,1.12,tail=-1,R_=(122,-250,at(p("M0,54V-30",s=I,w=17)+p("M0,54V-30",s='#9a6b41',w=9)+rect(-40,-62,80,38,'#a5acb8',I,4,6),0,0,1,24)),L=(-60,-120))+rect(330,890,300,30,'#7a5a3d')+rect(360,920,24,110,'#7a5a3d')+rect(576,920,24,110,'#7a5a3d')+at(COIN,480,850,1.0)+at(COIN,596,988,.9)
def p9():
    o=field('#e3dda6','#a3b98a','#7f9f66',700)+p("M50,470 H650",s='#7a5a3d',w=14)+''.join(p(f"M{x},470V900",s='#7a5a3d',w=12) for x in(80,620))+''.join(at(p("M0,0 C-20,-16 -34,0 -30,20 C-14,26 0,18 0,0 M0,0 C20,-16 34,0 30,20 C14,26 0,18 0,0",'#7f9f66',I,3)+''.join(ci(dx,dy,8,'#7b4a78',I,2) for dx,dy in((-9,24),(9,24),(0,36),(-5,48),(6,50),(0,62))),x,474) for x in range(110,640,68))
    return o+many(COIN,((110,900),(110,810),(196,900),(196,990),(110,990),(590,900),(590,810),(590,720),(590,990)),.95)+cat('stand','calico',350,970,1.08,robe='#c98f3c',trim='#7b4a3c',eyes='half',R_=(126,-300,at(p("M-30,0 C-34,-34 14,-44 26,-18 L40,-14 L26,-6 C22,14 -10,16 -30,0Z M-30,0 l-26,12 10,-22Z",'#6fa0b8',I,3.5)+ci(16,-18,3,I),0,-22)))
def p10():
    o=fill('#d5cf9e')+house(170,700,1.5)+house(520,700,1.3)+hills(700,'#a3b98a')+p("M70,1040 V480 Q350,120 630,480 V1040",s=I,w=60)+p("M70,1040 V480 Q350,120 630,480 V1040",s='#b7b09c',w=50)
    pts=[(350,300),(256,372),(444,372),(256,482),(444,482),(350,426),(350,550),(256,592),(444,592),(350,674)]
    o+=''.join(p(f"M{pts[a][0]},{pts[a][1]}L{pts[b][0]},{pts[b][1]}",s='#93662a',w=5) for a,b in((0,1),(0,2),(1,3),(2,4),(1,5),(2,5),(3,5),(4,5),(3,7),(4,8),(5,6),(7,6),(8,6),(7,9),(8,9),(6,9)))+many(COIN,pts,.82)
    return o+rect(40,900,620,150,'#8fa37a')+cat('sit','grey',190,1000,.8,tail=-1)+cat('sit','ginger',510,1000,.8)+cat('lie','calico',330,1024,.62)

PIPS={'staebe':(w1,w2,w3,w4,w5,w6,w7,w8,w9,w10),'kelche':(c1,c2,c3,c4,c5,c6,c7,c8,c9,c10),'schwerter':(s1,s2,s3,s4,s5,s6,s7,s8,s9,s10),'muenzen':(p1,p2,p3,p4,p5,p6,p7,p8,p9,p10)}

# Hofkarten: je Farbe eigene Fellfarbe, Kulisse und Kleidung
SUITS={
 'staebe':dict(sym=WAND,s=1.45,coats=('calico','ginger','cream','ginger'),robe='#d9773a',trim='#7a3a24',throne='#b8604a',cape='#d9942f',
   bg=lambda y:field('#f3cf8e','#d0a75c','#b98a44',y)+sun(530,300,56)),
 'kelche':dict(sym=CUP,s=1.7,coats=('white','cream','white','siamese'),robe='#5f8fb0',trim='#e9c9c0',throne='#8fb7b3',cape='#3f6494',
   bg=lambda y:fill('#c3dcdc')+cloud(160,290,1.3)+cloud(540,330,1.1)+water(y-60,'#4c86a3')+ground(y+70,'#dcc89a')),
 'schwerter':dict(sym=SWORD,s=2.0,coats=('grey','grey','siamese','grey'),robe='#6d7194',trim='#c9cde0',throne='#8d93a8',cape='#4a4f78',
   bg=lambda y:fill('#b7c0d6')+cloud(150,300,1.4,'#dfe4ee')+cloud(530,260,1.5,'#dfe4ee')+mountains(y+10,'#7f8aa8')+ground(y+60,'#6f7a8c')),
 'muenzen':dict(sym=COIN,s=1.45,coats=('brown','black','calico','black'),robe='#6f8f5a',trim='#d9ae5a',throne='#7a5a3d',cape='#4d6b3f',
   bg=lambda y:field('#dfe0b4','#a3b98a','#7f9f66',y)+tree(110,y+16,1)+tree(600,y+10,1.1)),
}
def _held(q,dy=0): return at(q['sym'],0,dy,q['s'])
def page(q,su):
    k=q['coats'][0]; o=q['bg'](780)
    o+=cat('stand',k,350,960,1.1,robe=q['robe'],trim=q['trim'],eyes='right',R_=(124,-290,_held(q,-24 if su in('kelche','muenzen') else -50)),L=(-92,-190))
    hat=p("M-66,6 C-76,-40 -20,-58 30,-46 C66,-38 74,-12 66,8 Q0,-14 -66,6Z",q['trim'],I,4)+p("M34,-40 C60,-90 110,-100 136,-84 C116,-58 80,-40 40,-28Z",C,I,3.5)+p("M44,-38 C70,-66 100,-80 130,-83",s=I,w=2.5)
    return o+at(hat,350,960-1.1*446,1.0)+flower(110,960,R,50)+flower(160,980,'#fffaf0',40,.8)+{'kelche':fish(484+10,960-1.1*290-128,.62,r=-72)}.get(su,'')
def knight(q,su):
    k=q['coats'][1]; o=q['bg'](820)
    X,Y,S=(286 if su in('kelche','muenzen') else 318),900,1.16
    o+=g(p("M60,-206 C-20,-250 -120,-300 -236,-250 C-220,-220 -250,-190 -226,-160 C-140,-190 -40,-160 40,-150Z",q['cape'],I,4),f"translate({X} {Y}) rotate(-8) scale({S})")+cat('leap',k,X,Y,S,rot=-8,eyes='right')
    helm=p("M-74,-2 C-84,-66 -40,-92 0,-94 C40,-92 84,-66 74,-2 Q40,-30 0,-28 Q-40,-30 -74,-2Z",'#b9c0cc',I,4)+p("M0,-94V-30",s=I,w=4)+p("M-6,-92 C-40,-150 -100,-140 -120,-108 C-90,-116 -60,-100 0,-88Z",q['robe'],I,4)
    hx=X+S*(144*math.cos(math.radians(-8))+-232*math.sin(math.radians(8))*1+0); hx=X+S*(144*.990-232*.139); hy=Y+S*(-144*.139-232*.990)
    o+=at(helm,hx,hy-26,.92,-12)
    px,py=X+S*(206*.990-150*.139),Y+S*(-206*.139-150*.990)
    dx={'kelche':30,'muenzen':40}.get(su,0)
    o+=at(q['sym'],px+dx,py-(60 if su=='kelche' else 30),q['s']*(.95),0 if su in('kelche','muenzen') else 14)+ci(px+dx*.5,py,21,pawc(COATS[k]),ink(COATS[k]),4)
    return o+''.join(p(f"M{x},{y} q-20,-6 -42,0",s=C,w=5) for x,y in((130,960),(210,986),(100,1000)))+grass(960,'#5f7440' if su!='schwerter' else '#4a5468',5,7)
def queen(q,su):
    k=q['coats'][2]; o=q['bg'](760)+rect(40,944,620,100,q['robe'])
    o+=throne(350,948,1.04,q['throne'],q['trim'])+cape(350,948,1.05,q['cape'])+cat('sit',k,350,948,1.08,neck=ERMINE,R_=(118,-196,_held(q,-30 if su in('kelche','muenzen') else -40)),tail=-1,eyes={'staebe':'open','kelche':'closed','schwerter':'half','muenzen':'open'}[su])
    o+=crown(350,548,.92)+heart(350,420,.42)
    return o+{'staebe':at(sunflower(0,0,150),130,800,.9)+cat('sit','black',560,1024,.42),'kelche':fish(120,990,.8)+fish(590,1000,.7,'#e8b0a0',180),'schwerter':butterfly(130,560,1.1,'#f3e6c8')+butterfly(580,470,.9,'#f3e6c8'),'muenzen':rose(110,980,1,R)+rose(168,1004,1)+rose(590,996,1,R)}[su]
def king(q,su):
    k=q['coats'][3]; o=q['bg'](760)+rect(40,944,620,100,q['trim'] if su!='kelche' else '#dcc89a')+rect(90,924,520,40,q['throne'])
    o+=throne(350,930,1.1,q['throne'],q['robe'],'spike')+cape(350,930,1.1,q['cape'])+cat('sit',k,350,930,1.14,neck=ERMINE,eyes='half',L=(-116,-206,_held(q,-30 if su in('kelche','muenzen') else -40)))
    return o+crown(350,508,1.25)+{'staebe':cat('loaf','cream',590,1026,.36),'kelche':fish(570,1000,.8),'schwerter':at(p("M-30,0 C-34,-34 14,-44 26,-18 L40,-14 L26,-6 C22,14 -10,16 -30,0Z M-30,0 l-26,12 10,-22Z",'#4a5474',I,3.5),580,430,1.1)+at(p("M-30,0 C-34,-34 14,-44 26,-18 L40,-14 L26,-6 C22,14 -10,16 -30,0Z M-30,0 l-26,12 10,-22Z",'#4a5474',I,3.5),120,400,.9),'muenzen':many(COIN,((590,1002),(560,980),(616,984)),.62)}[su]
ROMAN=('I','II','III','IV','V','VI','VII','VIII','IX','X')
MINORS=[]
for su,q in SUITS.items():
    for i,fn in enumerate(PIPS[su]): MINORS.append((f'{su}-{i+1:02d}',ROMAN[i],fn,None))
    for i,fn in enumerate((page,knight,queen,king)): MINORS.append((f'{su}-{i+11}','',(lambda fn=fn,q=q,su=su:fn(q,su)),{'staebe':at(FEATHERS,350,104,.6),'kelche':at(CUP,350,73,.6),'schwerter':at(SWORD,350,76,.5,90),'muenzen':at(COIN,350,73,.58)}[su]))

# Fell der Hauptkatze: Sie wird durch die eigene Katze ersetzt.
MAIN={}
for su,line in {'staebe':'white ginger calico ginger grey cream brown ginger grey brown','kelche':'white white calico grey white ginger black ginger cream ginger','schwerter':'white white black grey ginger brown grey siamese black cream','muenzen':'white ginger grey brown grey siamese white brown calico grey'}.items():
    for i,k in enumerate(line.split()+list(SUITS[su]['coats'])): MAIN[f'{su}-{i+1:02d}']=k
