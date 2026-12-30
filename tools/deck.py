"""Das Deck: Kartentexte aus data/cards/ und data/topics/ zusammen mit Nummer und Zeichnung jeder Karte."""
import csv,re,unicodedata
import majors,minors
from basis import ROOT
from texts import LANGS,typography

SITE=ROOT/'site'
TOPICS=('love','work','answer') # nur große Arkana, stehen nur auf der Seite der Karte
FIELDS=('name','quote','meaning','detail','question','cat','both')
art={f:(n,fn,None) for f,n,fn in majors.MAJORS}|{f:(n,fn,top) for f,n,fn,top in minors.MINORS}
def read(folder,lang,known,fields):
    with (ROOT/f'data/{folder}/{lang}.tsv').open(encoding='utf-8') as file: rows=list(csv.DictReader(file,delimiter='\t',quoting=csv.QUOTE_NONE))
    assert [r['id'] for r in rows]==known, f'{folder}/{lang}: Texte und Bilder passen nicht zusammen'
    assert all(all(r[k] for k in fields) and len(r)==1+len(fields) for r in rows), f'{folder}/{lang}: Es fehlt ein Text'
    return {r['id']:typography(lang,{k:r[k] for k in fields}) for r in rows}
ids=list(art)
cards={lang:read('cards',lang,ids,FIELDS) for lang in LANGS} # Texte je Sprache und Karte
topics={lang:read('topics',lang,[i for i in ids if i[0].isdigit()],TOPICS) for lang in LANGS}
MAIN=majors.MAIN|minors.MAIN # Fell der Hauptkatze je Karte

UMLAUTS=str.maketrans({'ä':'ae','ö':'oe','ü':'ue','ß':'ss'})
def slug(name):
    """Name für die Adresse: „L’Étoile“ wird zu l-etoile"""
    plain=''.join(c for c in unicodedata.normalize('NFD',name.lower().translate(UMLAUTS)) if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+','-',plain).strip('-')
