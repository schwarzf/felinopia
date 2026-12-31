from ink import *

CARD='06-liebende'

def comic(w):
    twin=lambda **k:f'<g opacity=".55">{sit(380,392,1,**k)}</g>'
    yield SAND,window(250,60,270,340,NIGHT,twin(look=(-1,0),eyes='half'))+floor(440)+sit(130,480,-1,look=(1,0),eyes='half')+thinks(120,90,190,76,w[0][0],(130,190))
    yield PAPER,window(250,60,270,340,NIGHT,sit(385,394,1,KNOEDEL,1.35,eyes='tight',mouth='open')+shape([(345,172),(365,150),(405,150),(425,172)]))+floor(440)+sit(130,480,-1,look=(1,0),eyes='huge',mouth='open')+text(385,115,w[1][0],50,GOLD,-4)
