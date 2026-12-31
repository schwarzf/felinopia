"""Die Comics zu Taros Tagebuch. Je Tag eine Funktion, sie liefert Bilder als (Bildunterschrift, Beschreibung für Vorleser, Hintergrund, Zeichnung)."""
from ink import *

def name():
    jump=tail([(150,130),(90,100),(60,150),(20,120)])+fur([(130,150),(180,105),(270,120),(320,165),(280,215),(180,200)])+''.join(limb(q) for q in ([(160,185),(120,225),(78,232)],[(185,195),(160,250),(120,275)],[(285,195),(335,240),(385,238)],[(260,205),(300,262),(345,280)]))+head(330,140,58,eyes='huge',mouth='open',tilt=14)
    flying=((70,110,-30,'star'),(165,60,15,'moon'),(280,70,-8,'sun'),(400,70,28,'star'),(505,85,-20,'moon'),(60,240,40,'sun'),(490,290,55,'star'),(465,180,-15,'sun'))
    yield 'Teil 1: aufs Regal klettern.','Taro sitzt auf dem Regal, schielt auf eine große Kiste mit der Aufschrift Oma und denkt: Meins.',SKY,floor(450)+rect(-20,282,320,22,WOOD)+line([(250,306),(250,350),(205,306)],5,INK,False)+sit(150,284,-1,look=(1,1),eyes='half',mouth='grin')+box(330,330,190,125,'OMA')+flaps(330,330,190)+thinks(420,90,220,80,'MEINS.',(250,110))
    yield 'Teil 2: springen.','Taro fliegt mit weit aufgerissenen Augen durch die Luft auf die Kiste zu.',PAPER,rays(230,170,210,400,22,'#8fb3ad',5)+floor(470)+box(320,380,200,125,'OMA')+flaps(320,380,200)+jump
    yield 'Teil 3: in der Kiste wohnen.','Taro landet in der Kiste, und Tarotkarten fliegen in alle Richtungen. Wuuusch!',PAPER,rays(270,290,150,420,20,GOLD,9)+floor(450)+''.join(card(x,y,a,1.05,s) for x,y,a,s in flying)+flaps(170,350,200)+head(270,300,60,eyes='huge',mouth='open')+box(170,350,200,125,'OMA')+fur(oval(225,352,17,14))+fur(oval(315,352,17,14))+text(258,196,'WUUUSCH!',62,RED,-7)
    yield 'Teil 3 klappte nicht. Teil 4 war besser.','Oma steht neben Taro und sagt: Du heißt Taro. Auf seinem Kopf liegt eine Karte.',SKY,floor(440)+legs(400,452,**OMA)+sit(210,470,-1,look=(1,-1),mouth='smile')+card(212,212,80,.95)+says(205,72,330,84,'Du heißt Taro.',(366,168),46)

def magic():
    waves=''.join(line([(275+k,294),(291+k,320),(275+k,346)],5,GOLD) for k in range(0,100,30))
    bread=turn(rect(-48,-10,96,26,WOOD)+shape([(-56,-22),(56,-22),(32,-6),(2,-12),(-22,0)],GOLD,4,False),104,362,28)
    yield 'Ganz fest denken …','Taro starrt einen leeren Napf an und denkt: Futter.',SKY,floor(440)+sit(170,470,-1,look=(1,.6),eyes='half')+waves+bowl(455,470,False)+thinks(360,100,260,88,'FUTTER.',(275,205),50)
    yield '… und Mama macht den Rest.','Der Napf ist voll, neben ihm stehen Mamas Beine. Taro staunt: Es geht!',PAPER,floor(440)+legs(420,440,**MAMA)+rays(315,410,95,135,12,GOLD,7)+bowl(315,475,True)+sit(130,470,-1,look=(1,.5),eyes='huge',mouth='open')+text(250,90,'ES GEHT!',76,RED,-5)
    yield 'Hier habe ich ein bisschen geholfen.','Taro sitzt auf dem Tisch und schubst ein Käsebrot hinunter.',SKY,floor(460)+table(150,290,500)+bread+sit(330,292,look=(-1,.8),eyes='half',mouth='grin')+limb([(290,230),(235,240),(176,268)])+text(120,150,'schubs',50,RED,-12)+''.join(line([(a,262),(a,308)],4) for a in (62,100,138))
    hug=arm([(372,-20),(392,150),(330,262),(222,268)],([(200,258),(217,261)],[(199,270),(216,273)]))+arm([(300,-20),(318,120),(292,225),(196,322)],([(177,318),(194,321)],[(182,331),(199,334)]))
    yield 'Zauberer werden oft gedrückt.','Lotte drückt Taro ganz fest. Quietsch!',PAPER,floor(440)+legs(330,452,gap=72,**LOTTE)+tail([(205,330),(160,370),(120,350),(100,390)])+fur([(180,215),(265,210),(285,300),(262,420),(235,445),(200,440),(172,330)])+limb([(208,430),(205,470)])+limb([(245,430),(250,472)])+head(218,170,64,eyes='tight',mouth='open',tilt=-7)+hug+text(110,80,'Quietsch!',54,RED,-9)+heart(495,130)

def cup(x,y): return shape([(x-34,y-62),(x+34,y-62),(x+28,y),(x-28,y)],'#7f9f97',5,False)+line([(x+34,y-50),(x+60,y-44),(x+56,y-20),(x+30,y-14)],6)
def secret():
    pieces=''.join(shape([(x-a,y),(x+b,y-c),(x+a,y+6)],'#7f9f97',4,False) for x,y,a,b,c in ((300,470,24,4,34),(355,480,18,-6,26),(400,466,22,8,30),(335,448,14,3,20)))
    mandarin=''.join(shape(oval(x,y,21,20),'#ee8f3c') for x,y in ((290,110),(385,70),(470,130)))
    cheese=shape([(300,300),(372,276),(372,318),(300,322)],GOLD,5,False)+''.join(shape(oval(x,y,5,5),'#d99a22',2,off=0) for x,y in ((330,308),(354,298)))
    yield 'Das war Ben. Nicht ich!','Eine Tasse liegt in Scherben neben Bens Füßen, Mandarinen fliegen herum. Taro sieht weit weg zu.',SKY,floor(430)+legs(425,440,**BEN)+mandarin+pieces+text(290,385,'KLIRR!',50,RED,-6)+sit(130,470,-1,look=(1,.2),eyes='huge')
    yield 'Ich verrate nichts. Das kostet Käse.','Bens Hand hält Taro ein Stück Käse hin. Taro schaut sehr wissend.',PAPER,floor(440)+sit(180,470,-1,look=(1,0),eyes='half',mouth='grin')+arm([(580,170),(500,230),(400,290)],([(378,282),(398,280)],[(380,298),(400,298)]))+cheese+says(360,80,300,84,'Du sagst nichts?',(500,170),40)

def nap():
    sink=shape([(110,280),(450,280),(410,400),(150,400)],PAPER)+rect(250,400,60,130)+line([(280,130),(280,70),(330,60),(345,110)],20)+line([(280,130),(280,70),(330,60),(345,110)],10,GREY)
    drops=''.join(line([(345+d,130+k),(345+d,152+k)],7,'#6fa3c4') for d,k in ((0,0),(-8,40),(8,70)))
    yield 'Die Heizung: 6 von 10 Punkten.','Taro liegt auf einer viel zu schmalen Heizung und rutscht fast hinunter.',SKY,floor(460)+''.join(rect(120+i*56,300,44,140,PAPER) for i in range(6))+rect(100,280,360,24)+loaf(280,284,look=(0,1),eyes='huge')
    yield 'Das Waschbecken: minus 100.','Taro liegt im Waschbecken, und von oben kommt Wasser. Platsch!',PAPER,line([(280,130),(280,290)],20)+loaf(290,300,eyes='tight',mouth='open')+sink+drops+text(120,130,'PLATSCH!',60,RED,-10)
    belly=shape([(120,330),(200,285),(330,290),(440,330),(440,400),(120,400)],'#d58f9a')
    yield 'Mama-Bauch: 10 von 10!','Taro schläft auf Mama, die unter einer Decke auf dem Sofa liegt.',SKY,floor(450)+sofa(60,480,440)+belly+loaf(270,310,eyes='shut',mouth='smile')+text(420,120,'Z',70)+text(470,75,'z',50)
    yield 'Mama darf nicht aufstehen. Der Kater schläft.','Drei Paar Füße stehen bereit, davor ein Tablett mit Tee und Suppe. Mama ruft: Pssst!',PAPER,floor(430)+legs(70,440,gap=62,**PAPA)+legs(250,440,gap=62,**BEN)+legs(420,440,gap=62,**LOTTE)+rect(120,478,320,16,WOOD)+cup(210,478)+shape([(290,440),(400,440),(375,478),(315,478)],RED,5,False)+says(280,150,260,100,'PSSST!',(420,245),64)

def alarm():
    bed=rect(-20,330,470,70,'#b7a3c9')+shape([(20,250),(170,240),(180,330),(10,335)])+rect(-20,400,24,80,WOOD)+rect(420,400,24,80,WOOD)
    nose=shape([(60,300),(66,240),(130,226),(160,262),(150,318)],SKIN)+line([(86,262),(102,268)],5)+line([(122,256),(138,258)],5)+line([(96,298),(120,294)],4)
    yield 'Methode 2: Pfote auf die Nase.','Papa schläft. Taro sitzt neben ihm auf dem Bett und legt ihm eine Pfote auf die Nase.',NIGHT,floor(470)+bed+nose+sit(300,334,look=(-1,.4),eyes='big')+limb([(262,275),(200,270),(136,276)])+rect(470,250,70,50,RED)+text(505,288,'5:00',30,PAPER)
    man=shape(oval(400,390,78,70))+shape(oval(400,260,56,52))+shape([(352,232),(350,180),(384,212)],PAPER,5,False)+shape([(448,232),(450,180),(416,212)],PAPER,5,False)+''.join(f'<circle cx="{x}" cy="{y}" r="7" fill="{INK}"/>' for x,y in ((380,252),(420,252),(400,365),(400,400)))+shape([(400,264),(446,274),(400,280)],'#ee8f3c',4,False)
    yield 'Ohne mich hätten sie das alles verschlafen!','Taro sitzt im Schnee neben einem Schneemann mit Katzenohren.','#7f9bb8',f'<rect y="430" width="560" height="100" fill="{PAPER}"/>'+line([(-10,432),(200,426),(400,436),(580,428)],5)+snow()+man+sit(170,470,-1,look=(1,-.3),mouth='smile')

def ritual():
    yield 'Oma kann so nicht ziehen. Das ist Tradition.','Taro sitzt auf dem Tisch mitten auf den Karten.',SKY,floor(470)+rect(-20,390,620,28,WOOD)+card(150,376,80)+card(400,378,-84,1,'moon')+card(455,368,60,1,'sun')+sit(270,388,look=(1,-1),mouth='smile')+arm([(580,180),(520,250),(470,310)],([(452,306),(466,312)],))+says(270,62,330,80,'Taro, rück mal.',(490,170),42)
    yield 'Alle warten auf die Karte. Wie immer. Seit Donnerstag.','Vier Menschen stehen nebeneinander, Taro sitzt davor und wartet.',PAPER,floor(420)+legs(45,430,gap=58,**PAPA)+legs(180,430,gap=58,**MAMA)+legs(320,430,gap=58,**BEN)+legs(455,430,gap=58,**LOTTE)+sit(280,490,look=(0,-1),eyes='big')

def mirror():
    twin=lambda **k:f'<g opacity=".55">{sit(380,392,1,**k)}</g>'
    yield 'Er macht mir ALLES nach.','Taro sitzt vor dem dunklen Fenster. Darin sitzt sein Spiegelbild und schaut genauso.',SAND,window(250,60,270,340,NIGHT,twin(look=(-1,0),eyes='half'))+floor(440)+sit(130,480,-1,look=(1,0),eyes='half')+thinks(120,90,190,76,'Frech.',(130,190))
    yield 'Moment. ICH habe nicht geniest!','Im Fenster sitzt ein runder weißer Kater mit Schnee auf dem Kopf und niest. Taro erschrickt.',PAPER,window(250,60,270,340,NIGHT,sit(385,394,1,KNOEDEL,1.35,eyes='tight',mouth='open')+shape([(345,172),(365,150),(405,150),(425,172)]))+floor(440)+sit(130,480,-1,look=(1,0),eyes='huge',mouth='open')+text(385,115,'HATSCHI!',50,GOLD,-4)

def car():
    wheels=lambda x:shape(oval(x,440,30,30),GREY)+shape(oval(x,440,9,9))
    auto=head(250,270,60,look=(1,0),eyes='half',mouth='grin')+box(140,310,230,120,'TARO 1')+wheels(195)+wheels(315)
    yield 'Ich fahre. Ben ist der Motor.','Taro sitzt in einem Karton mit gemalten Rädern, Ben zieht ihn an einem Band.',SKY,floor(440)+legs(440,440,**BEN)+arm([(520,-20),(440,190),(418,325)],([(404,322),(406,340)],[(418,326),(418,344)]))+line([(368,372),(395,366),(414,346)],6,RED)+auto+text(90,250,'BRUMM',52,RED,-14)+''.join(line([(30,y),(100,y)],5) for y in (330,365,400))
    washing=''.join(shape(oval(x,y,rx,ry),c) for x,y,rx,ry,c in ((280,430,220,70,PAPER),(170,390,110,60,'#b7a3c9'),(390,385,120,64,'#9cc0b8'),(280,350,120,60,'#e9b7a4')))
    sock=shape([(300,120),(342,112),(350,170),(386,186),(380,208),(318,200)],GOLD,5,False)
    yield 'Eine Bremse brauchten wir nicht.','Taro schaut glücklich aus einem Berg Wäsche, mit einer Socke auf dem Ohr.',PAPER,rays(280,300,210,400,18,GOLD,8)+floor(460)+head(280,250,66,eyes='big',mouth='grin')+sock+washing

def beast():
    vacuum=lambda x,y,face:line([(x+40,y-120),(x+110,y-230),(x+170,y-150),(x+165,y-30)],26)+line([(x+40,y-120),(x+110,y-230),(x+170,y-150),(x+165,y-30)],15,GREY)+rect(x+125,y-34,90,26,GREY)+shape([(x-90,y-20),(x-84,y-100),(x-20,y-140),(x+60,y-120),(x+84,y-20)],RED)+shape(oval(x-56,y-16,24,24),GREY)+shape(oval(x+52,y-16,24,24),GREY)+face
    angry=line([(170,310),(200,326)],7)+line([(262,310),(232,326)],7)+line([(180,372),(200,360),(216,374),(234,360),(252,372)],6)
    yield 'Unter dem Sofa ist noch Platz für zwei.','Der Staubsauger brüllt. Unter dem Sofa leuchten Taros Augen, daneben schauen Lottes Ringelsocken heraus.',SKY,floor(440)+vacuum(215,450,angry)+text(190,150,'WRROOOAR!',64,RED,-8)+rect(395,210,200,190,'#7f9f97')+f'<rect x="398" y="400" width="170" height="62" fill="{INK}"/>'+''.join(_eyes(440,428))+rect(505,424,70,30)+line([(522,424),(522,454)],7,RED)+line([(542,424),(542,454)],7,RED)
    yield 'Trick: am Schwanz ziehen. Dann ist es ganz lieb.','Taro sitzt stolz oben auf dem stillen Staubsauger, der Stecker liegt daneben.',PAPER,floor(440)+vacuum(230,460,line([(180,398),(205,404)],6)+line([(235,404),(260,398)],6))+sit(205,336,-1,look=(0,0),eyes='half',mouth='grin')+line([(150,470),(90,490),(50,470)],6)+rect(24,452,30,26)+legs(470,440,gap=60,**LOTTE)
def _eyes(x,y): return (f'<circle cx="{x+d}" cy="{y}" r="14" fill="{GOLD}"/><circle cx="{x+d}" cy="{y}" r="4" fill="{INK}"/>' for d in (-18,18))

def closet():
    clothes=''.join(shape([(x,60),(x+66,60),(x+74,220),(x-8,220)],c,5,False)+line([(x+33,60),(x+33,30)],5) for x,c in ((70,RED),(165,'#9cc0b8'),(330,'#b7a3c9'),(425,GOLD)))
    yield 'Draußen suchen sie mich. Drinnen höre ich zu.','Taro liegt im Schrank auf weichen Pullovern, von draußen ruft es: Er ist der Beste!','#4a4458',line([(0,30),(560,30)],9)+clothes+''.join(rect(90,y,380,38,c) for y,c in ((470,'#9cc0b8'),(430,'#e9b7a4'),(392,PAPER)))+loaf(235,394,look=(1,-1),eyes='big',mouth='smile')+says(398,268,290,72,'Er ist der Beste!',(540,340),40)
    yield 'Das Sofa gehört jetzt mir. Papa hat es gesagt.','Taro liegt auf dem Sofa, Papa sitzt daneben auf dem Boden.',SKY,floor(440)+sofa(60,470,320)+loaf(220,386,eyes='half',mouth='grin')+shape([(430,300),(520,300),(520,430),(420,430)],'#6f7f6a')+shape([(420,400),(500,390),(500,470),(330,472),(326,440)],'#6f7f6a')+shape([(300,440),(336,436),(338,474),(296,474)],GREY)+shape(oval(308,452,9,10),SKIN,4,off=0)

def laundry():
    def washer(view): return rect(120,110,320,350,PAPER)+line([(120,170),(440,170)],5)+shape(oval(170,140,14,14),RED,4)+shape(oval(210,140,14,14),GOLD,4)+shape(oval(280,310,120,116,18),'#8fb3c9',9,off=0)+view
    sock=lambda x,y,angle,c=RED,k=1:turn(shape([(-20,-44),(20,-48),(24,8),(58,24),(54,46),(-10,40)],c,5,False),x,y,angle,k)
    yield 'Die Handlung: Alles fährt hoch.','In der Waschmaschine ist eine rote Socke ganz oben, Taro schaut von unten zu.',SKY,floor(450)+washer(sock(280,240,20)+line([(200,370),(250,390),(330,385),(365,350)],8,PAPER))+back(280,500)
    yield 'Dann fällt alles runter. Spannend!','Die Socke liegt ganz unten in der Waschmaschine.',PAPER,floor(450)+washer(sock(230,350,-60)+line([(195,270),(240,235),(330,240),(365,280)],8,PAPER))+back(400,500)
    yield 'Beim Schleudern habe ich mitgemacht.','Taro sitzt schief da, um seinen Kopf kreisen Sterne.',PAPER,rays(280,250,190,380,20,'#8fb3ad',6)+floor(450)+sit(280,480,look=(1,-1),eyes='huge',mouth='open',tilt=24)+''.join(card_star(x,y) for x,y in ((150,170),(230,110),(350,110),(430,180)))
    yield 'Papas Glückssocke. Jetzt neu: in Klein.','Papas Hand hält eine winzige rosa Socke hoch.',SKY,floor(450)+arm([(600,60),(520,130),(420,190)],([(398,184),(418,182)],[(400,200),(420,200)]))+sock(385,240,0,'#f0a9a0',.8)+rays(385,240,70,110,12,GOLD,6)+sit(170,480,-1,look=(1,-.6),eyes='huge')+says(210,80,270,80,'Meine Socke?',(400,140),42)
def back(x,y): return tail([(x+40,y-20),(x+110,y-10),(x+140,y-60),(x+118,y-90)])+fur([(x-58,y-8),(x-60,y-60),(x-34,y-110),(x+34,y-110),(x+60,y-60),(x+58,y-8),(x,y)])+fur([(x-54,y-130),(x-52,y-200),(x-12,y-166)],h=3)+fur([(x+54,y-130),(x+52,y-200),(x+12,y-166)],h=3)+fur(oval(x,y-125,62,50))
def card_star(x,y): return turn(f'<path d="M0 -26L7 -7L26 0L7 7L0 26L-7 7L-26 0L-7 -7Z" fill="{GOLD}" stroke="{INK}" stroke-width="4"/>',x,y,0)

def scales():
    def food(x,y,n,r): return ''.join(shape(oval(x+(i%4-1.5)*r*1.9,y-r-(i//4)*r*1.5,r,r*.8),'#b98352',3,off=0) for i in range(n))
    yield 'Er hat DREI STÜCK MEHR!','Taro und der runde weiße Knödel sitzen vor zwei Schalen. Taro ist empört.',SKY,floor(430)+sit(140,440,-1,look=(1,1),eyes='huge',mouth='open')+sit(410,440,1,KNOEDEL,1.35,look=(-1,.6),eyes='big',mouth='smile')+food(180,476,4,14)+shape([(120,470),(240,470),(220,505),(140,505)],RED,5,False)+food(370,478,8,9)+shape([(310,470),(430,470),(410,505),(330,505)],GOLD,5,False)+text(180,130,'UNFAIR!',62,RED,-8)
    pan=lambda x,y:line([(x,150+(y-300)*.35),(x-62,y)],4)+line([(x,150+(y-300)*.35),(x+62,y)],4)
    dish=lambda x,y:shape([(x-70,y),(x+70,y),(x+36,y+26),(x-36,y+26)],GOLD,5,False)
    yield 'Oh. Meine sind größer.','Eine goldene Waage: Taros Schale mit den großen Stücken hängt tief, die von Knödel hoch. Taro schaut verlegen.',PAPER,floor(440)+rect(270,120,20,330,GOLD)+rect(220,440,120,24,GOLD)+line([(120,178),(280,140),(440,108)],14)+line([(120,178),(280,140),(440,108)],6,GOLD)+pan(120,370)+food(120,370,4,17)+dish(120,370)+pan(440,240)+food(440,240,7,10)+dish(440,240)+turn(head(0,0,58,look=(-1,.6),eyes='big',mouth='sad'),70,455,-6)+turn(head(0,0,58,look=(-1,0),eyes='half',fill=KNOEDEL),470,440,0)

def upside():
    yield 'Von hier sieht alles anders aus.','Taro hängt kopfüber vom Sofa und schaut zufrieden.',SKY,floor(470)+sofa(80,360,400)+fur([(220,180),(340,180),(350,270),(330,340),(230,340),(210,270)])+limb([(235,310),(215,370),(180,392)])+limb([(325,310),(345,370),(380,392)])+turn(head(0,0,60,eyes='big',mouth='smile'),280,378,180)
    yield 'Und unter Kiste neun klebt ein Zettel!','Unter der neunten Kiste klebt ein Zettel, darauf steht: Erst im Frühling. Taro schaut kopfüber von der Seite hinein.',PAPER,box(200,70,320,200,'OMA 9')+rect(230,272,34,130,WOOD)+rect(456,272,34,130,WOOD)+floor(405)+turn(rect(-88,-40,176,84,GOLD,4)+text(0,-6,'Erst im\nFrühling',36),360,322,3)+rays(360,322,112,135,14,RED,5)+turn(head(0,0,62,look=(-1,0),eyes='huge',mouth='open'),95,215,180)+fur([(60,-20),(130,-20),(136,90),(110,170),(75,170),(52,90)])

def castle():
    post=line([(230,440),(200,140)],44)+line([(230,440),(200,140)],32,WOOD)+''.join(line([(212+i*4-14,170+i*36),(244+i*4-14,182+i*36)],5) for i in range(7))+rect(140,430,180,26,'#9c8468')+turn(rect(-70,-12,140,24,'#9c8468'),200,136,-9)
    yield 'Mach’s gut, alter Freund.','Taro sitzt vor seinem schiefen alten Kratzbaum und hat eine Pfote darangelegt.',SKY,floor(430)+post+sit(390,480,look=(-1,-.4),eyes='big',mouth='sad')+limb([(345,400),(300,380),(252,372)])+text(440,120,'Krrrk.',50,RED,8)
    flag=lambda x,y,c:line([(x,y),(x,y-54)],6)+shape([(x,y-54),(x+46,y-42),(x,y-28)],c,4,False)
    tower=lambda x,y,w:box(x,y,w,470-y)+''.join(rect(x+i*w/3+3,y-20,w/3-12,22,WOOD) for i in range(3))
    hole=lambda x,y:shape(oval(x,y,20,24),INK,5,off=0)
    yield 'Hoch lebe der König!','In der Ecke steht ein Schloss aus Kartons mit drei Türmen und Fahnen, oben schaut Taro heraus.',PAPER,rays(280,170,170,420,20,GOLD,8)+floor(450)+head(280,170,60,eyes='half',mouth='grin')+shape([(246,112),(250,66),(268,90),(280,58),(292,90),(312,66),(314,112)],GOLD,5,False)+tower(40,260,130)+tower(390,260,130)+tower(180,226,200)+hole(105,340)+hole(455,340)+hole(280,320)+shape([(240,470),(240,410),(280,385),(320,410),(320,470)],INK,5,False,off=0)+flag(70,240,RED)+flag(480,240,'#7f9f97')

COMICS={'2026-12-31':name,'2027-01-01':magic,'2027-01-02':secret,'2027-01-03':nap,'2027-01-04':alarm,'2027-01-05':ritual,'2027-01-06':mirror,'2027-01-07':car,'2027-01-08':beast,'2027-01-09':closet,'2027-01-10':laundry,'2027-01-11':scales,'2027-01-12':upside,'2027-01-13':castle}

def panel(ground,body):
    """Ein Bild mit wackeligem Rahmen auf Papier"""
    frame=dense([(0,0),(WIDTH,0),(WIDTH,HEIGHT),(0,HEIGHT)],True)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 {WIDTH+24} {HEIGHT+24}" width="{WIDTH+24}" height="{HEIGHT+24}"><clipPath id="c"><rect width="{WIDTH}" height="{HEIGHT}"/></clipPath><rect x="-12" y="-12" width="{WIDTH+24}" height="{HEIGHT+24}" rx="10" fill="{PAPER}"/><g clip-path="url(#c)"><rect width="{WIDTH}" height="{HEIGHT}" fill="{ground}"/>{body}</g><path d="{path(wobble(frame,2.2),True)}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/></svg>'

def panels(day):
    """Bilder eines Tages: Bildunterschrift, Beschreibung, SVG"""
    seed(day); return [(caption,about,panel(ground,body)) for caption,about,ground,body in COMICS[day]()]
