"""Die Comics zu Taros Tagebuch, für alle Sprachen dieselben. Je Tag eine Datei data/diary/<Tag>/comic.py:
CARD ist die Tarotkarte des Tages, comic(w) liefert die Bilder als (Hintergrund, Zeichnung). w[Bild][Nummer] sind die Wörter im Bild, sie stehen im Text der jeweiligen Sprache."""
from importlib.util import module_from_spec,spec_from_file_location
from basis import ROOT
from ink import *

FOLDER=ROOT/'data/diary'
days=sorted(folder.name for folder in FOLDER.iterdir() if folder.is_dir())
def load(day):
    spec=spec_from_file_location(f"comic_{day.replace('-','_')}",FOLDER/day/'comic.py'); module=module_from_spec(spec); spec.loader.exec_module(module); return module
COMICS={day:load(day) for day in days}

def panel(ground,body):
    """Ein Bild mit wackeligem Rahmen auf Papier"""
    frame=dense([(0,0),(WIDTH,0),(WIDTH,HEIGHT),(0,HEIGHT)],True)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 {WIDTH+24} {HEIGHT+24}" width="{WIDTH+24}" height="{HEIGHT+24}"><clipPath id="c"><rect width="{WIDTH}" height="{HEIGHT}"/></clipPath><rect x="-12" y="-12" width="{WIDTH+24}" height="{HEIGHT+24}" rx="10" fill="{PAPER}"/><g clip-path="url(#c)"><rect width="{WIDTH}" height="{HEIGHT}" fill="{ground}"/>{body}</g><path d="{path(wobble(frame,2.2),True)}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/></svg>'

def panels(day,words):
    """Bilder eines Tages als SVG, mit den Wörtern einer Sprache"""
    seed(day); return [panel(ground,body) for ground,body in COMICS[day].comic(words)]
