"""Besondere Tage mit eigenem Spruch und eigener Kartenrückseite.

Ein neuer braucht einen Eintrag hier und einen Spruch in allen tools/texts/<Sprache>.py unter LABELS, occasions."""
from basis import el,rueckseite,star
from kit import crescent,heart,rect
from texts import LABELS,LANGS

def pumpkin(x,y,f): return el(x-6,y,7,9,f)+el(x+6,y,7,9,f)+el(x,y,6,10,f)+rect(x-1.5,y-14,3,6,f,'none',0,1)

# Schlüssel: (Tag als Monat-Tag, Rückseite). Ohne Tag steht nur der Vollmond, ihn berechnet occasions.js.
OCCASIONS={
 'newyear':('1-1',lambda:rueckseite('#3a1f4f',lambda x,y,f:star(x,y,17,f,8,.3),field='#53306d',pattern='#8a5f9f',cat=('#f7f0e2','#eeb49c','#7fae72','#fffdf8'))),
 'catday':('8-8',lambda:rueckseite('#7c2f3a',lambda x,y,f:heart(x,y,.2,f),field='#a5474f',pattern='#c9777a',cat=('#d8803a','#eeb49c','#7fae72','#f3e6c8'))),
 'halloween':('10-31',lambda:rueckseite('#17121f',pumpkin,'#e38a35',field='#2b2038',pattern='#7a4a2c',line='#e38a35',cat=('#17121f','#8c5a60','#f2c94c','#2f2540'))),
 'fullmoon':(None,lambda:rueckseite('#101b30',lambda x,y,f:crescent(x,y,13,f).replace('stroke-width="4"','stroke-width="0"'),'#f3e6bd',field='#1b2b49',pattern='#3a5078',line='#dfe3ea',cat=('#10192b','#8c5a60','#e8c04f','#22304d'))),
}
for lang in LANGS: assert LABELS[lang]['occasions'].keys()==OCCASIONS.keys(), f'{lang}: Zu einem besonderen Tag fehlt der Spruch oder die Rückseite'

def labels(lang):
    """Was occasions.js im Browser braucht"""
    return {'days':{day:key for key,(day,_) in OCCASIONS.items() if day},'texts':LABELS[lang]['occasions']}
