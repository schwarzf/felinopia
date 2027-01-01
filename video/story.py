"""Baukasten für das Kurzvideo zu einem Tagebucheintrag. Je Tag zwei Dateien in data/diary/<Tag>/:
short.py mit story(w), einer Liste von Szenen, und short.json mit Titel, Beschreibung und Wörtern je Sprache.
Gezeichnet wird wie im Comic (560 breit, Boden bei 440), darüber ist Platz für zwei Zeilen Text. Alles zusammen dauert 24 Sekunden, danach kommt der Abspann."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent.parent/'tools'))
import ink
from ink import *

def layer(draw,x=0,y=0,idle='',at=0,until=99,pop=False,start=None,to=None,go=0,dur=.6,k=1,a=0,turn=0):
    """Eine bewegte Zeichnung. idle: breathe, bob, shake, spin, swing, pulse. at und until: ab wann und wie lange sichtbar (Sekunden in der Szene).
    pop: springt auf. start: kommt von so weit her. to: bewegt sich ab go um so viel weiter und dreht sich dabei um turn Grad, je dur Sekunden."""
    return {'draw':draw,'x':x,'y':y,'idle':idle,'at':at,'until':until,'pop':pop,'start':start,'to':to or ([0,0] if turn else None),'go':go,'dur':dur,'k':k,'a':a,'turn':turn}
def shout(words,x,y,at=0,size=90,c=RED,a=-8,fit=330,until=99):
    """Lautes Wort mit hellem Rand, damit es auch vor Zeichnungen lesbar ist"""
    def draw():
        word=text(0,0,words,size,c,fit=min(fit,2*min(x,WIDTH-x)-30)); return word.replace('<g ',f'<g stroke="{PAPER}" stroke-width="{16*ink._upm/size:.0f}" stroke-linejoin="round" ',1)+word
    return layer(draw,x,y,'pulse',at,until,True,a=a)
def scene(seconds,ground,lines,*layers,after=None,late=1.5):
    """lines: Text oben, after: Text unten, erscheint nach late Sekunden"""
    size=lambda rows,most:min(most,515/max(ink._long(row) for row in rows))
    return {'seconds':seconds,'ground':ground,'lines':lines,'size':size(lines,64),'after':after,'afterSize':size(after,54) if after else 0,'late':late,'layers':list(layers)}

def ground(c=SAND): return layer(lambda:floor(440,c))
def gold(c=GOLD): return layer(lambda:f'<g opacity=".65">{rays(0,0,160,640,22,c,10)}</g>',280,300,'spin')
def taro(x=280,y=520,idle='breathe',**k):
    move={key:k.pop(key) for key in ('at','until','pop','start','to','go','dur','k','a','turn') if key in k}; side=k.pop('side',-1)
    return layer(lambda:sit(0,0,side,**k),x,y,idle,**move)
def tall(who,gap=78): return legs(0,0,gap=gap,**who)+''.join(rect(i*gap-26,-900,52,832,who['trousers'],5,off=0) for i in (0,1))
def person(who,x,y=440,gap=70,**k): return layer(lambda:tall(who,gap),x,y,**k)
def hearts(x,y,at=0): return [layer(lambda i=i:heart(0,0,.8+.12*i),x+(i-1)*46,y-i%2*26,'bob',at+i*.3,pop=True,to=[0,-60],go=at+i*.3,dur=2.5) for i in range(3)]

_pictures=set()
def picture(name,width):
    """Aufnahme aus dem Rundgang, zum Beispiel card-00-narr oder own-00-narr (mit Taro darauf). Vorher einmal: node video/tour/capture.js de"""
    _pictures.add(name); height=width*CARD[1]/CARD[0]
    return f'<use href="#{name}" transform="translate({-width/2} {-height/2}) scale({width/CARD[0]})"/>'
CARD=(420,720)
def pictures(lang):
    """Alle verwendeten Aufnahmen, verkleinert"""
    import base64,io
    if not _pictures: return {}
    from PIL import Image
    out={}
    for name in sorted(_pictures):
        buffer=io.BytesIO(); image=Image.open(ink.ROOT/f'.cache/tour/{lang}/{name}.jpg').convert('RGB'); image.thumbnail((620,930)); image.save(buffer,'JPEG',quality=88); out[name]=base64.b64encode(buffer.getvalue()).decode()
    return out

def check():
    """Jeder Eintrag ab dem 3. Januar 2027 hat ein Kurzvideo in beiden Sprachen, das gezeichnet werden kann. Nennt, was fehlt."""
    import json
    from importlib.util import module_from_spec,spec_from_file_location
    for folder in sorted((ink.ROOT/'data/diary').iterdir()):
        if folder.name<'2027-01-03': continue
        missing=[name for name in ('short.py','short.json','music.mp3') if not (folder/name).exists()]
        if missing: print(f'{folder.name}: {", ".join(missing)} fehlt'); continue
        spec=spec_from_file_location('film',folder/'short.py'); film=module_from_spec(spec); spec.loader.exec_module(film); words=json.loads((folder/'short.json').read_text(encoding='utf-8'))
        if words['de'].keys()!=words['en'].keys(): print(f'{folder.name}: short.json ist je Sprache anders aufgebaut')
        for lang in ('de','en'):
            scenes=film.story(words[lang]); seconds=sum(s['seconds'] for s in scenes)
            if abs(seconds-24)>.01: print(f'{folder.name}: {seconds} statt 24 Sekunden')
            if len(words[lang]['title'])>90: print(f'{folder.name}: Titel {lang} ist zu lang für YouTube')
            for s in scenes:
                for part in s['layers']: part['draw']()

if __name__=='__main__':
    sys.path.insert(0,str(Path(__file__).parent)); import story; story.check()
