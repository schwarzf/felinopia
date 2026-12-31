from ink import *

CARD='05-hierophant'

def comic(w):
    yield SKY,floor(470)+rect(-20,390,620,28,WOOD)+card(150,376,80)+card(400,378,-84,1,'moon')+card(455,368,60,1,'sun')+sit(270,388,look=(1,-1),mouth='smile')+arm([(580,180),(520,250),(470,310)],([(452,306),(466,312)],))+says(270,62,330,80,w[0][0],(490,170),42)
    yield PAPER,floor(420)+legs(45,430,gap=58,**PAPA)+legs(180,430,gap=58,**MAMA)+legs(320,430,gap=58,**BEN)+legs(455,430,gap=58,**LOTTE)+sit(280,490,look=(0,-1),eyes='big')
