"""Das Deck: Kartentexte aus data/cards/<Sprache>.tsv zusammen mit Nummer und Zeichnung jeder Karte."""
import csv,re,unicodedata
import majors,minors
from basis import ROOT
from texts import LANGS,typography

SITE=ROOT/'site'
FIELDS=('name','quote','meaning','detail','question','cat','both')
art={f:(n,fn,None) for f,n,fn in majors.MAJORS}|{f:(n,fn,top) for f,n,fn,top in minors.MINORS}
def read(lang):
    with (ROOT/f'data/cards/{lang}.tsv').open(encoding='utf-8') as file: rows=list(csv.DictReader(file,delimiter='\t',quoting=csv.QUOTE_NONE))
    assert [r['id'] for r in rows]==list(art), f'{lang}: Texte und Bilder passen nicht zusammen'
    assert all(all(r[k] for k in FIELDS) and len(r)==1+len(FIELDS) for r in rows), f'{lang}: Es fehlt ein Text'
    return {r['id']:typography(lang,{k:r[k] for k in FIELDS}) for r in rows}
cards={lang:read(lang) for lang in LANGS} # Texte je Sprache und Karte
ids=list(art)
MAIN=majors.MAIN|minors.MAIN # Fell der Hauptkatze je Karte

UMLAUTS=str.maketrans({'ä':'ae','ö':'oe','ü':'ue','ß':'ss'})
def slug(name):
    """Name für die Adresse: „L’Étoile“ wird zu l-etoile"""
    plain=''.join(c for c in unicodedata.normalize('NFD',name.lower().translate(UMLAUTS)) if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+','-',plain).strip('-')
