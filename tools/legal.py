"""Impressum und Datenschutzerklärung aus data/legal/<Sprache>/, mit den Angaben aus data/operator.json."""
import html,json
from basis import ROOT
from texts import LANGUAGE,LANGS,typography

O={k:html.escape(v.strip()) for k,v in json.loads((ROOT/'data/operator.json').read_text(encoding='utf-8')).items()}
assert all(O.get(k) for k in ('name','street','city','email','kofi')), 'data/operator.json ist unvollständig'

def read(lang,name):
    text=typography(lang,(ROOT/f'data/legal/{lang}/{name}.html').read_text(encoding='utf-8').rstrip('\n'))
    address=f'<address>{O["name"]}<br>{O["street"]}<br>{O["city"]}<br>{LANGUAGE[lang]["country"]}</address>'
    for mark,value in (('address',address),('mail',f'<a href="mailto:{O["email"]}">{O["email"]}</a>'),('name',O['name'])): text=text.replace(f'{{{mark}}}',value)
    assert '{' not in text, f'{lang}/{name}: unbekannter Platzhalter'
    return text
IMPRINT,PRIVACY=({lang:read(lang,name) for lang in LANGS} for name in ('imprint','privacy'))
