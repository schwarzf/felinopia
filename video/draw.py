"""Zeichnungen eines Films als JSON, mit den Wörtern einer Sprache: python3 video/draw.py 2 de
Jede gibt es dreimal leicht anders, so zittert die Linie."""
import json,sys
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
HERE=Path(__file__).parent; sys.path.insert(0,str(HERE.parent/'tools'))
from ink import GOLD,floor,heart,rays,rect,seed,sit

film,lang=sys.argv[1:]
folder=next(f for f in (HERE.parent/'data/diary'/film,HERE/film) if f.exists()) # Film zu einem Tagebucheintrag oder Ordner neben dieser Datei
story=(folder/'short.py').exists()
spec=spec_from_file_location('film',folder/('short.py' if story else 'sprites.py')); module=module_from_spec(spec); spec.loader.exec_module(module)
words=json.loads((folder/('short.json' if story else 'words.json')).read_text(encoding='utf-8'))[lang]
SHARED={'floor':lambda:floor(440),'heart':lambda:heart(0,0,1),'gold':lambda:rays(0,0,160,640,22,GOLD,10),'plate':lambda:rect(-266,-74,532,148,GOLD,10),
 'wink':lambda:sit(0,0,-1,look=(0,.4),eyes='big',mouth='grin'),'blink':lambda:sit(0,0,-1,eyes='shut',mouth='grin')}
out={}
if story:
    scenes=module.story(words); sprites={}
    length=json.loads((folder/'film.json').read_text())['story'] if (folder/'film.json').exists() else 24
    assert abs(sum(s['seconds'] for s in scenes)-length)<.01, f"{film}: Die Szenen dauern {sum(s['seconds'] for s in scenes)} statt {length} Sekunden"
    for i,s in enumerate(scenes):
        for j,l in enumerate(s['layers']): l['key']=f's{i}-{j}'; sprites[l['key']]=l.pop('draw')
else: sprites=module.sprites(words)
for key,draw in (SHARED|sprites).items():
    out[key]=[]
    for version in range(3): seed(f'{key}{version}'); out[key].append(draw())
if story:
    from story import pictures
    out|={"story":scenes,"pictures":pictures(lang)}
print(json.dumps(out))
