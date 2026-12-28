"""Die 22 großen Arkana."""
from kit import *
from basis import magier,eremit,mond,sonne

def fool():
    o=rays('#f3cf86','#f0c06c',500,330)+sun(500,330,74)+mountains(800,'#8ea6b4')
    o+=p("M50,850 H440 C486,856 494,886 462,912 L484,968 L440,1042 H50Z",'#8b6a50',I,5)+p("M50,850 H440 C486,856 494,880 470,900 q-24,-22 -46,2 q-30,-26 -60,0 q-30,-26 -62,2 q-34,-28 -66,0 q-34,-26 -66,0 q-34,-28 -66,2 q-30,-22 -54,0Z",'#7f9a62',I,4)
    o+=p("M108,506 L318,664",s=I,w=15)+p("M108,506 L318,664",s='#9a6b41',w=8)
    o+=at(p("M-6,-14 C-60,10 -56,86 0,88 C56,86 60,10 6,-14 C24,-36 14,-44 0,-22 C-14,-44 -24,-36 -6,-14Z",R,I,4)+ci(-18,34,6,C)+ci(16,24,6,C)+ci(4,58,6,C),114,524)
    o+=cat('walk','calico',250,852,1.0,eyes='right')
    return o+butterfly(566,520,1.25)+flower(100,800,'#fffaf0',50)+flower(150,812,R,38,.8)+at(el(0,-12,24,13,'#fffaf0',I,3)+ci(22,-16,10,'#fffaf0',I,3)+ci(20,-28,6,R,I,2.5)+ci(26,-17,2,I)+p("M-22,-8 q-24,8 -34,-6",s=R,w=4),420,850)
def priestess():
    o=fill('#5a3f55')+''.join(ci(x,y,19,'#b8505a',I,3)+p(f"M{x-6},{y-18} l-3,-10 6,5 3,-8 3,8 6,-5 -3,10",G,I,2)+p(f"M{x-34},{y+12} q14,-20 24,0 M{x+34},{y+12} q-14,-20 -24,0",s=S,w=5) for r,y in enumerate(range(200,900,92)) for x in range(200+(r%2)*50,520,100))
    o+=pillar(118,190,930,'#1f2a44',96,G)+pillar(582,190,930,'#f0e6d0',96)
    o+=rect(40,908,620,150,'#cfc4aa')+p("M50,962H650",s=I,w=4)
    o+=p("M350,420 C228,420 236,610 176,908 Q350,940 524,908 C464,610 472,420 350,420Z",'#3f6494',I,5)
    o+=cat('sit','white',350,908,1.1,collar='#3f6494')
    o+=p("M274,520 C270,440 300,420 350,418 C400,420 430,440 426,520 C420,480 400,476 384,474 Q350,462 316,474 C300,476 280,480 274,520Z",'#3f6494',I,4)
    o+=crescent(312,438,28,G,-28)+g(crescent(0,0,28,G,-28),"translate(388 438) scale(-1 1)")+ci(350,428,27,'#fff3cf',I,4)
    return o+crescent(350,972,44,'#f3dfa8',-90)+at(rect(-54,-15,108,30,'#f3e6c8',I,4,6)+ci(-54,0,17,'#e3d2a6',I,4)+ci(54,0,17,'#e3d2a6',I,4),520,942)
def empress():
    o=field('#f0d490','#8aa66f','#6f8f5a',640)+tree(116,700,1.25)+tree(588,690,1.35,'#5f8562')
    o+=throne(350,930,1.02,'#c98f7f','#f0dcc0')+cape(350,930,1.05,'#c9788a')+cat('sit','ginger',350,930,1.05,eyes='half',neck=ERMINE)
    for i in range(9):
        a=math.radians(-80+i*20); o+=star(350+150*math.sin(a),600-190*math.cos(a),19,'#fff6d6',5,.45)
    o+=crown(350,536,.95)+heart(536,890,1.05,'#b8505a')+ci(536,872,15,'none',C,5)+p("M536,887v30 M524,903h24",s=C,w=5)
    for i,x in enumerate(range(72,650,34)): o+=at(p("M0,0 Q4,-40 0,-86",s='#a8803a',w=5)+''.join(el(m*9,-88+j*15,6,10,'#e9b949',I,2,f'transform="rotate({m*24} {m*9} {-88+j*15})"') for j in range(4) for m in(1,-1))+el(0,-104,6,11,'#e9b949',I,2),x,1046,1+.16*(i%3))
    return o
def emperor():
    o=rays('#cf6a3e','#d77a48',350,480)+mountains(840,'#8f452e','#d9a37e')+rect(40,930,620,120,'#6d3626')
    o+=throne(350,934,1.08,'#a39d92','#7a2f30','spike')+''.join(at(p("M0,0 C-30,-34 -58,-10 -44,16 C-34,34 -12,22 -20,8",s=I,w=17)+p("M0,0 C-30,-34 -58,-10 -44,16 C-34,34 -12,22 -20,8",s=C,w=9),x,740,m) for x,m in((168,1),(532,.999)))
    o+=cape(350,934,1.08,'#b23a34')+cat('sit','grey',350,934,1.08,eyes='half',neck=ERMINE,L=(-104,-176,p("M0,70V-120",s=I,w=15)+p("M0,70V-120",s=G,w=8)+ci(0,-146,22,'none',I,16)+ci(0,-146,22,'none',G,8)+p("M-26,-108H26",s=I,w=15)+p("M-26,-108H26",s=G,w=8)),R_=(104,-170,at(ci(0,-30,30,G,I,4)+p("M-30,-30H30 M0,-60q16,30 0,60 M0,-66v-20 M-9,-78h18",s=I,w=4),0,0)))
    return o+crown(350,532,1.15)
def hierophant():
    o=fill('#7c8aa3')+''.join(p(f"M{r*0},{y}H700",s='#6c7a94',w=4) for r,y in enumerate(range(170,860,58)))+p("M210,880 V360 Q350,200 490,360 V880Z",'#a34a48',I,5)
    o+=pillar(128,190,900,'#c9c2b2',92)+pillar(572,190,900,'#c9c2b2',92)+rect(40,880,620,170,'#b9ae98')+p("M50,940H650",s=I,w=4)
    o+=cat('stand','siamese',350,900,1.05,robe='#c2473f',eyes='half',L=(-104,-330),R_=(118,-250,p("M0,230V-170 M-34,-130H34 M-26,-104H26 M-18,-78H18",s=I,w=15)+p("M0,230V-170 M-34,-130H34 M-26,-104H26 M-18,-78H18",s=G,w=8)),neck=p("M-30,-330 L-18,-60 H18 L30,-330Z",C,I,4)+''.join(paw(0,y,.8,'#a34a48') for y in(-280,-200,-120)))
    o+=p("M308,432 C304,350 326,300 350,284 C374,300 396,350 392,432 Q350,446 308,432Z",G,I,4)+p("M307,404 Q350,418 393,404 M310,372 Q350,386 390,372 M320,340 Q350,352 380,340",s=I,w=4)+ci(350,278,9,R,I,3)
    for x,r in((330,-45),(370,45)): o+=at(ci(0,-32,14,'none',I,11)+ci(0,-32,14,'none',G,5)+p("M0,-18V36 M0,24h14 M0,34h12",s=I,w=11)+p("M0,-18V36 M0,24h14 M0,34h12",s=G,w=5),350,988,1.15,r)
    return o+cat('back','cream',166,1030,.82)+cat('back','grey',534,1030,.82,tail=-1)
def lovers():
    o=rays('#f6d9a0','#f3cb88',350,300)+sun(350,300,96)+hills(740,'#9ab07e',30)+hills(830,'#7d9868',18,20)
    o+=wings(350,342,.82)+face('cream','closed',350,310,.92)+cloud(262,408,.9)+cloud(438,408,.9)+cloud(350,424,1.05)
    o+=tree(108,800,1.1)+''.join(ci(x,y,10,'#c0463f',I,3) for x,y in((70,560),(120,520),(150,600),(100,640)))+tree(596,800,1.1,'#7f9a62')+''.join(star(x,y,15,'#f0b040',6,.5) for x,y in((560,560),(610,530),(630,610),(580,650)))
    return o+cat('sit','ginger',236,960,.98,eyes='closed',tail=-1,rot=4)+cat('sit','grey',464,960,.98,eyes='closed',tail=1,rot=-4)+heart(350,560,.8,'#c0463f')+flower(350,960,R,54)+flower(312,985,'#fffaf0',44,.8)+flower(388,985,'#fffaf0',44,.8)
def chariot():
    o=field('#efc987','#9ab07e','#b9a878',700)+''.join(rect(x,y,w,720-y,'#c9b18a',I,3)+p(f"M{x-4},{y} L{x+w/2},{y-34} L{x+w+4},{y}Z",'#b8604a',I,3) for x,y,w in((70,600,50),(126,560,40),(540,570,46),(592,610,44)))
    o+=rect(162,330,14,380,G)+rect(524,330,14,380,G)+cat('sit','grey',350,930,1.05,tail=0,neck=p("M-60,60 Q0,104 60,60 L86,150 Q0,196 -86,150Z",'#4c6184',I,4)+star(0,122,24,G,5,.45),L=(-120,-190),R_=(120,-190,p("M0,60V-130",s=I,w=13)+p("M0,60V-130",s=C,w=7)+star(0,-140,26,G,6,.45)))
    o+=crown(350,530,.9)+star(350,504,15,'#fff6d6')
    o+=p("M140,350 Q350,170 560,350 V396 "+"q-26,30 -52.5,0 "*8+"Z",'#263b66',I,5)+''.join(star(x,y,14) for x,y in((350,276),(270,312),(430,312),(210,352),(490,352),(350,346)))
    for x in(150,550): o+=ci(x,880,74,'#7a5a3d',I,5)+ci(x,880,54,'#e8cfa0',I,4)+''.join(at(p("M0,-54V54",s='#7a5a3d',w=9),x,880,1,i*45) for i in range(4))+ci(x,880,14,G,I,4)
    o+=rect(166,712,368,170,'#c79a63',I,5)+rect(322,712,56,170,'#e0bd8b',I,3)+at(wings(0,6,.36,G)+ci(0,0,24,'#b23a34',I,4),350,796)
    return o+cat('sit','black',196,1030,.68,tail=-1,collar=R)+cat('sit','white',504,1030,.68,collar='#4c6184')
def strength():
    o=rays('#f4d58f','#f0c873',220,420)+hills(740,'#a9b06c')+hills(820,'#8a9a58',18,20)+tree(596,790,1)
    o+=cat('lie','cream',318,960,1.36,eyes='closed',mane='#b8652f')
    o+=cat('sit','white',196,788,.72,tail=-1,eyes='open',neck=''.join(flower(x,y,R,1,.9) for x,y in((-34,62),(0,76),(34,62))))
    inf="M196,420 C178,396 144,398 144,420 C144,442 178,444 196,420 C214,396 248,398 248,420 C248,442 214,444 196,420Z"
    return o+p(inf,s=I,w=17)+p(inf,s=G,w=9)+grass(985,'#5f7440',3,9)+flower(120,960,'#fffaf0',50)+flower(600,970,R,50)
def wheel():
    o=fill('#7fa3b5')+''.join(cloud(x,y,s,'#f3ead6') for x,y,s in((130,340,.9),(576,330,.9),(130,930,1.4),(560,940,1.4),(350,980,1.5)))
    w=ci(0,0,226,'#c8763c',I,6)+ci(0,0,186,'#f0dcb0',I,5)+ci(0,0,96,'#c8763c',I,5)
    for i in range(8): w+=at(p("M0,-96V-186",s=I,w=17)+p("M0,-98V-184",s=G,w=9),0,0,1,i*45)
    for i in range(24): w+=ci(206*math.cos(i*math.pi/12),206*math.sin(i*math.pi/12),5,G,I,2)
    for i,(sy,sc) in enumerate(((WAND,.3),(CUP,.8),(SWORD,.42),(COIN,.7))):
        a=math.radians(i*90+22.5); w+=at(sy,140*math.cos(a),140*math.sin(a),sc)
    o+=at(w+yarn(0,0,62),350,620,.74)+cat('sit','ginger',350,456,.6,eyes='half')+crown(350,240,.54)
    return o+cat('leap','black',206,640,.38,rot=-80)+cat('leap','calico',494,600,.38,rot=80)
def justice():
    o=fill('#6b4a78')+''.join(p(f"M{x},112 Q{x+16},560 {x},930",s='#5a3d66',w=10) for x in range(80,640,52))
    o+=pillar(124,190,940,'#a9a498',96)+pillar(576,190,940,'#a9a498',96)+rect(40,920,620,130,'#8d8577')+p("M50,972H650",s=I,w=4)
    o+=cat('stand','brown',350,944,1.14,robe='#b23a34',L=(-122,-250,at(scales(.86)+fish(-69,62,.36)+fish(69,62,.36),0,10)),R_=(118,-290,at(SWORD,0,-78,1.5)),neck=p("M-44,-330 Q0,-290 44,-330 L30,-200 H-30Z",'#4d6b55',I,4)+rect(-16,-262,32,32,G,I,3))
    return o+crown(350,442,1)
def hanged():
    o=rays('#a9c4bc','#9bb8b0',350,760)+hills(930,'#7d9868',16)
    o+=p("M130,1000 C124,700 136,400 128,240 H164 C172,420 160,720 172,1000Z",'#8a6242',I,5)+p("M572,1000 C578,700 560,420 570,240 H534 C530,420 544,720 530,1000Z",'#8a6242',I,5)+p("M84,232 C240,214 460,250 616,226 L612,270 C460,290 250,258 86,276Z",'#9a6f4b',I,5)
    for x,y,m in((96,226,1),(600,222,-1),(220,226,1),(480,238,-1)): o+=at(p("M0,0 C-14,-24 4,-46 30,-44 C34,-18 20,0 0,0Z",S,I,3),x,y,1.1 if m>0 else 1)
    o+=ci(350,772,142,'#f7e3a0',I,4)+''.join(at(p("M0,-150V-172",s=G,w=7),350,772,1,i*15) for i in range(24))
    o+=p("M340,262 L318,346 M360,262 L386,346",s=I,w=13)+p("M340,262 L318,346 M360,262 L386,346",s='#e3cf9c',w=6)
    o+=cat('stand','cream',350,340,1.12,rot=180,eyes='closed',tail=0,L=(-24,-190),R_=(24,-190))+p("M296,344 q26,16 52,0 M356,344 q26,16 52,0",s=I,w=16)+p("M296,344 q26,16 52,0 M356,344 q26,16 52,0",s='#e3cf9c',w=8)
    return o+fish(566,960,.7,r=-8)+flower(110,960,R,44)
def death():
    o=rays('#e9b98a','#e3a97c',478,620)+sun(478,640,62,'#fbe7ae','#d9743c')+hills(700,'#7c7f92',20)
    for x in(420,540): o+=rect(x-22,560,44,150,'#565b74')+p(f"M{x-28},560 L{x},520 L{x+28},560Z",'#434861',I,4)
    o+=p("M50,790 C240,760 460,790 650,770 V1042 H50Z",'#6f8562',I,4)+p("M650,800 C520,830 560,880 470,910 C400,936 470,990 420,1042 H650Z",'#7fa3b5',I,4)
    o+=cat('stand','black',282,960,1.16,robe='#2b2740',trim='#8f7bb0',R_=(120,-280,p("M0,300V-190",s=I,w=14)+p("M0,300V-190",s='#cbb68c',w=8)+p("M4,-186 C60,-214 110,-160 176,-186 V-50 C110,-24 60,-78 4,-50Z",'#1a2036',G,4)+rose(90,-118,1.7)+p("M90,-76v18 q14,-14 26,-4",s=S,w=6)))
    return o+at(flower(0,0,'#b9a58c',60),96,900,1,-38)+at(flower(0,0,'#b9a58c',50),140,936,.9,-60)+''.join(at(p("M0,40V0 M0,16 q-24,-4 -26,-26 q24,0 26,22 M0,8 q22,-6 24,-28 q-22,2 -24,24",'#9cc07a',I,3),x,y) for x,y in((500,840),(590,850),(360,985)))
def temperance():
    o=rays('#cfe0d6','#c2d6cb',350,430)+mountains(740,'#9db4bc')+hills(790,'#8aa66f')+p("M50,900 C200,870 420,890 650,880 V1042 H50Z",'#4f86a3',I,4)+''.join(p(f"M{x},{y} q18,-9 36,0 t36,0",s=C,w=3) for x,y in((90,960),(250,1000),(480,950),(560,1010)))
    o+=wings(350,620,1.18,'#f6efe0')
    o+=p("M232,560 C260,690 380,640 466,740",s=I,w=20)+cat('stand','white',350,930,1.12,robe='#8fb0d0',eyes='closed',L=(-108,-338,at(CUP,-4,-8,1.15,42)),R_=(108,-168,at(CUP,0,-10,1.15)))
    o+=p("M262,548 C300,640 420,600 470,684",s=I,w=17)+p("M262,548 C300,640 420,600 470,684",s='#fffdf4',w=10)
    o+=sun(350,374,18,'#f7dc8e','#dd9340',12)
    return o+flower(110,860,'#7d6bb0',70,1.1)+flower(156,880,'#e9b949',60)+flower(590,850,'#7d6bb0',70,1.1)
def devil():
    o=rays('#4a1c2a','#561f2e',350,400)+p(' '.join(('M' if i==0 else 'L')+f"{350+62*math.sin(math.radians(180+i*144)):.0f},{216-62*math.cos(math.radians(180+i*144)):.0f}" for i in range(5))+'Z',s=G,w=5)
    for x in(116,584): o+=p(f"M{x-14},560 L{x-8},700 H{x+8} L{x+14},560Z",'#6d4a33',I,4)+p(f"M{x},560 C{x-46},520 {x-10},490 {x-6},450 C{x+20},480 {x+44},520 {x},560Z",'#e8893c',I,4)+p(f"M{x},556 C{x-18},534 {x},516 {x+2},496 C{x+14},520 {x+18},540 {x},556Z",'#f8d978','none',0)
    o+=batwings(350,560,.98,'#6b2a3c')+cat('sit','black',350,752,1.02,eyes='half',L=(-112,-226))
    for m in(1,-1): o+=g(p("M22,0 C24,-40 60,-46 58,-86 C86,-50 76,-2 44,8Z",'#c9b08a',I,4),f"translate(350 372) scale({m} 1)")
    o+=rect(190,750,320,120,'#5b4a55')+rect(170,744,360,34,'#75616d')+ci(350,826,20,'none',I,15)+ci(350,826,20,'none',G,7)+rect(40,960,620,90,'#2a1420')
    for x0,x1 in((330,196),(370,504)): o+=p(f"M{x0},832 Q{(x0+x1)/2},960 {x1},842",s=I,w=12)+p(f"M{x0},832 Q{(x0+x1)/2},960 {x1},842",s=R,w=6)
    return o+cat('sit','ginger',182,1006,.7,tail=-1,collar=R,eyes='right')+cat('sit','calico',518,1006,.7,collar=R,eyes='left')
def tower():
    o=fill('#2b2f4d')+''.join(p(f"M{x},{y} l-14,44",s='#6d78a0',w=3) for r in[random.Random(4)] for x,y in((r.randint(70,640),r.randint(130,960)) for _ in range(46)))
    o+=cloud(140,280,1.5,'#4a5172')+cloud(570,260,1.5,'#4a5172')+rect(40,940,620,110,'#3c3a4c')
    def sisal(x,y,h,r=0): return at(rect(-34,-h,68,h,'#d9b98a',I,5)+''.join(p(f"M-34,{-i} l68,-10",s='#a9824f',w=4) for i in range(12,h-4,17)),x,y,1,r)
    o+=rect(170,914,360,46,'#8f7bb0',I,5,12)+sisal(350,916,170)+rect(210,722,280,34,'#8f7bb0',I,5,12)+sisal(330,724,150)+rect(236,556,210,34,'#8f7bb0',I,5,12)
    o+=at(sisal(0,0,96)+rect(-120,-222,240,140,'#a58cc4',I,5,26)+ci(0,-152,46,'#2a2338',I,5)+rect(-136,-250,272,34,'#8f7bb0',I,5,12),390,540,1,17)
    o+=p("M560,112 L466,268 L520,276 L420,436 L610,240 L548,232 L640,112Z",'#f7dc6e',I,5)+crown(286,214,1.05,G,-24)
    o+=''.join(star(x,y,s,'#f0a040',4,.35,.4) for x,y,s in((410,470,26),(300,540,20),(460,520,18),(250,470,15)))
    return o+cat('leap','grey',170,640,.66,rot=38,flip=True)+cat('leap','ginger',560,866,.56,flip=True,rot=-32)+''.join(at(rect(-9,-9,18,18,'#8f7bb0',I,3),x,y,1,r) for x,y,r in((210,420,20),(560,560,50),(130,820,10),(590,880,34)))
def thestar():
    o=night(17,40,640)+star(350,300,128,'#fbe7ae',8,.42)+star(350,300,72,G,8,.42,math.pi/8)+''.join(star(x,y,34,'#fbe7ae',8,.4) for x,y in((150,300),(550,300),(210,190),(490,190),(130,460),(570,460),(350,150)))
    o+=hills(740,'#3d5a5c')+tree(590,770,.8,'#4d7061')+p("M50,830 C220,800 420,812 650,826 V1042 H50Z",'#5f8562',I,4)
    o+=p("M50,940 C240,900 470,910 650,930 V1042 H50Z",'#3c6f98',I,4)
    o+=cat('sit','white',350,926,1.0,eyes='closed',L=(-116,-170,at(CUP,-14,4,1.25,-62)),R_=(116,-170,at(CUP,14,4,1.25,62)))
    for m in(1,-1): o+=g(p("M168,-190 C196,-150 190,-70 192,24",s=I,w=18)+p("M168,-190 C196,-150 190,-70 192,24",s='#dff0f2',w=11)+''.join(el(192,30,a,b,'none',C,3) for a,b in((34,9),(60,16))),f"translate(350 926) scale({m} 1)")
    return o+star(350,972,20,'#fbe7ae')+star(470,1002,13,'#fbe7ae')+star(240,1000,13,'#fbe7ae')
def judgement():
    o=rays('#cfdfe6','#bfd3dd',350,360)+mountains(850,'#8ea6b4')+wings(350,356,1.02)
    o+=cat('stand','cream',350,640,.86,robe='#f0d490',tail=0,L=(-66,-250),R_=(96,-292,at(p("M-60,-10 L70,-22 C96,-30 118,-52 128,-66 V62 C118,48 96,26 70,14 L-60,6Z",G,I,4)+p("M20,-16V8",s=I,w=3)+p("M-10,10 V96 L40,80 L88,98 V22",C,I,4)+paw(40,54,1.1,'#b8505a'),0,0,.95,-16)))
    o+=''.join(cloud(x,y,s) for x,y,s in((170,612,1.35),(300,640,1.4),(440,632,1.4),(556,606,1.2)))
    o+=rect(40,930,620,120,'#7d9868')
    for k,x,y,s,e in(('grey',164,870,.88,'left'),('ginger',536,870,.88,'right'),('black',350,930,1.0,'wide')): 
        o+=cat('peek',k,x,y-20,s,eyes='open' if e!='wide' else 'wide')+box(x,y+100,200*s,130*s)+at(pawsover(k),x,y+100-130*s,s)
    return o
def world():
    o=rays('#5c5a96','#66649f',350,570)+ci(350,570,232,'#8fc0c4',I,4)
    o+=g(leafring(196,268,30),"translate(350 574)")
    for x,y in((350,300),(350,848)): o+=at(p("M-40,-16 L40,16 M40,-16 L-40,16",s=I,w=22)+p("M-40,-16 L40,16 M40,-16 L-40,16",s='#c0463f',w=13),x,y)
    o+=cat('stand','calico',350,790,.86,eyes='closed',L=(-116,-300,at(WAND,0,0,.62)),R_=(116,-300,at(WAND,0,0,.62)),neck='')
    o+=p("M262,560 C300,640 420,560 442,650 C450,700 400,720 372,700",s=I,w=26)+p("M262,560 C300,640 420,560 442,650 C450,700 400,720 372,700",s='#8f7bb0',w=18)
    for k,x,y in(('white',128,316),('black',572,316),('ginger',128,926),('grey',572,926)): o+=cloud(x-6,y+58,1.05)+face(k,'open',x,y,.74)+cloud(x+4,y+74,.95)
    return o

MAJORS=[('00-narr','0',fool),('01-magier','I',magier),('02-hohepriesterin','II',priestess),('03-herrscherin','III',empress),('04-herrscher','IV',emperor),('05-hierophant','V',hierophant),('06-liebende','VI',lovers),('07-wagen','VII',chariot),('08-kraft','VIII',strength),('09-eremit','IX',eremit),('10-rad','X',wheel),('11-gerechtigkeit','XI',justice),('12-gehaengter','XII',hanged),('13-tod','XIII',death),('14-maessigkeit','XIV',temperance),('15-teufel','XV',devil),('16-turm','XVI',tower),('17-stern','XVII',thestar),('18-mond','XVIII',mond),('19-sonne','XIX',sonne),('20-gericht','XX',judgement),('21-welt','XXI',world)]
