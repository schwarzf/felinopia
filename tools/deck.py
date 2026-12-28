"""Das Deck: Kartentexte aus data/cards.tsv zusammen mit Nummer und Zeichnung jeder Karte."""
import csv
import majors,minors
from basis import ROOT

SITE=ROOT/'site'
LANGS=('de','en')
rows=list(csv.DictReader((ROOT/'data/cards.tsv').open(encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
art={f:(n,fn,None) for f,n,fn in majors.MAJORS}|{f:(n,fn,top) for f,n,fn,top in minors.MINORS}
assert len(rows)==78 and [r['id'] for r in rows]==list(art), 'Texte und Bilder passen nicht zusammen'
assert all(all(r.values()) for r in rows), 'Es fehlt ein Text'
MAIN=majors.MAIN|minors.MAIN # Fell der Hauptkatze je Karte

UMLAUTS=str.maketrans({'ä':'ae','ö':'oe','ü':'ue','ß':'ss'})
def slug(name): return name.lower().translate(UMLAUTS).replace(' ','-')
