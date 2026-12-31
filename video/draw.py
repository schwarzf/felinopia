"""Zeichnungen eines Films als JSON, mit den Wörtern einer Sprache: python3 video/draw.py 2 de
Jede gibt es dreimal leicht anders, so zittert die Linie."""
import json,sys
from importlib.util import module_from_spec,spec_from_file_location
from pathlib import Path
HERE=Path(__file__).parent; sys.path.insert(0,str(HERE.parent/'tools'))
from ink import GOLD,floor,heart,rays,rect,seed,sit

film,lang=sys.argv[1:]
spec=spec_from_file_location('sprites',HERE/film/'sprites.py'); module=module_from_spec(spec); spec.loader.exec_module(module)
SHARED={'floor':lambda:floor(440),'heart':lambda:heart(0,0,1),'gold':lambda:rays(0,0,160,640,22,GOLD,10),'plate':lambda:rect(-266,-74,532,148,GOLD,10),
 'wink':lambda:sit(0,0,-1,look=(0,.4),eyes='big',mouth='grin'),'blink':lambda:sit(0,0,-1,eyes='shut',mouth='grin')}
out={}
for key,draw in (SHARED|module.sprites(json.loads((HERE/film/'words.json').read_text(encoding='utf-8'))[lang])).items():
    out[key]=[]
    for version in range(3): seed(f'{key}{version}'); out[key].append(draw())
print(json.dumps(out))
