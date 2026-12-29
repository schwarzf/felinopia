"""Kartenbilder, Vorlagen für die eigene Katze und die Kartendaten für den Browser."""
import json
import majors
from basis import star,el,card,rueckseite,face_icon,_glyphs,_cmap,_upm,SVGPathPen
from deck import SITE,LANGS,MAIN,rows,art,slug
from kit import COATS,OWN,TEXTURES,cat,crescent,heart,rect

def save(path,text): (SITE/path).write_text(text,encoding='utf-8')
def compact(data): return json.dumps(data,ensure_ascii=False,separators=(',',':'))

def pumpkin(x,y,f): return el(x-6,y,7,9,f)+el(x+6,y,7,9,f)+el(x,y,6,10,f)+rect(x-1.5,y-14,3,6,f,'none',0,1)

def cards():
    for r in rows:
        num,draw,top=art[r['id']]; picture=draw()
        for lang in LANGS: save(f'cards/{lang}/{r["id"]}.svg',card(num,r[f'{lang}_name'],picture,top))
    save('cards/back.svg',rueckseite())
    save('cards/back-gold.svg',rueckseite('#c8963c',field='#e9c97c',pattern='#d9ae5a',line='#4a2f12',cat=('#fff6dc','#eeb49c','#7fae72','#fffdf8')))
    # Besondere Tage (occasions.js)
    save('cards/back-newyear.svg',rueckseite('#3a1f4f',lambda x,y,f:star(x,y,17,f,8,.3),field='#53306d',pattern='#8a5f9f',cat=('#f7f0e2','#eeb49c','#7fae72','#fffdf8')))
    save('cards/back-catday.svg',rueckseite('#7c2f3a',lambda x,y,f:heart(x,y,.2,f),field='#a5474f',pattern='#c9777a',cat=('#d8803a','#eeb49c','#7fae72','#f3e6c8')))
    save('cards/back-halloween.svg',rueckseite('#17121f',pumpkin,'#e38a35',field='#2b2038',pattern='#7a4a2c',line='#e38a35',cat=('#17121f','#8c5a60','#f2c94c','#2f2540')))
    save('cards/back-fullmoon.svg',rueckseite('#101b30',lambda x,y,f:crescent(x,y,13,f).replace('stroke-width="4"','stroke-width="0"'),'#f3e6bd',field='#1b2b49',pattern='#3a5078',line='#dfe3ea',cat=('#10192b','#8c5a60','#e8c04f','#22304d')))
    save('assets/favicon.svg',face_icon())

# Karten, auf denen eine junge Katze im Ganzen kleiner sein darf, weil sie nichts hält oder trägt
FREE={'06-liebende','19-sonne','kelche-04','kelche-07','kelche-08','kelche-09','kelche-10','schwerter-03','schwerter-04','schwerter-06','staebe-02','staebe-03','staebe-08','muenzen-07','muenzen-10'}
assert FREE<=art.keys(), FREE-art.keys()
# Hier trägt die Hauptkatze schon Krone, Helm, Hörner, Kranz oder Münze. Der Hut bleibt dann weg.
HEADWEAR={'02-hohepriesterin','03-herrscherin','04-herrscher','05-hierophant','07-wagen','10-rad','11-gerechtigkeit','15-teufel','staebe-06','muenzen-04'}|{f'{suit}-{n}' for suit in ('staebe','kelche','schwerter','muenzen') for n in (11,12,13,14)}
assert HEADWEAR<=art.keys(), HEADWEAR-art.keys()
def with_own(coat,draw,free=False,without=()):
    saved,COATS[coat]=COATS[coat],OWN|{'free':free,'without':without}
    try: picture=draw()
    finally: COATS[coat]=saved
    assert 'var(--f)' in picture, f'Hauptkatze fehlt: {coat}'
    return TEXTURES+picture
# Nur die Katze: umfärbbar für den Editor und als fertiges Beispiel
def alone(picture): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-136 -440 364 452">{picture}</svg>'

def templates():
    """Vorlagen für die eigene Katze: ohne Titel, mit umfärbbarer Hauptkatze"""
    (SITE/'cards/own').mkdir(parents=True,exist_ok=True)
    for r in rows:
        num,draw,top=art[r['id']]
        save(f'cards/own/{r["id"]}.svg',card(num,'',with_own(MAIN[r['id']],draw,r['id'] in FREE,('x-h',) if r['id'] in HEADWEAR else ()),top,title=False))
    save('cards/own/preview.svg',card('','',with_own('calico',majors.preview,True),'<g/>',title=False))
    save('cards/own/memorial.svg',card('','',with_own('calico',majors.memorial,True),'<g/>',title=False))
    save('cards/own/cat.svg',alone(with_own('calico',lambda:cat('sit','calico',0,0),True)))
    save('assets/own-cat.svg',alone(cat('sit','ginger',0,0)))

def letters():
    """Kartenschrift als Umrisse, damit der Name der eigenen Katze auf die Karte kann"""
    def outline(c):
        glyph=_glyphs[_cmap[c]]; pen=SVGPathPen(_glyphs,lambda v:f'{v:.0f}'); glyph.draw(pen); return [glyph.width,pen.getCommands()]
    save('assets/letters.json',compact({'upm':_upm,'glyphs':{chr(c):outline(c) for c in sorted(_cmap) if c>=32}}))

def texts():
    """Kartentexte für den Browser"""
    deck=[{'id':r['id'],**{l:[r[f'{l}_{k}'] for k in ('name','quote','meaning','detail','question','cat','both')] for l in LANGS},'path':{l:slug(r[f'{l}_name']) for l in LANGS}} for r in rows]
    save('assets/deck.js','// Erzeugt aus data/cards.tsv, nicht von Hand ändern.\nwindow.DECK = '+compact(deck)+';\n')

def build(): cards(); templates(); letters(); texts()
