"""Findet einen Text in allen Sprachen auf einmal: npm run find "Karte teilen"

Durchsucht Seiten, Karten, große Karten und Tagebuch. Gesucht wird in jeder Sprache, gezeigt wird die Stelle in allen. Das geht, weil die Dateien Zeile für Zeile gleich aufgebaut sind."""
import sys
from comics import days
from basis import ROOT
from texts import LANGS

LIMIT=12
def groups():
    yield [f'tools/texts/{lang}.py' for lang in LANGS]
    for folder in ('cards','topics'): yield [f'data/{folder}/{lang}.tsv' for lang in LANGS]
    for day in days: yield [f'data/diary/{day}/{lang}.md' for lang in LANGS]

def find(needle):
    needle=needle.casefold(); hits=[]
    for files in groups():
        rows=[(ROOT/file).read_text(encoding='utf-8').split('\n') for file in files]; head=rows[0][0].split('\t')
        for number,lines in enumerate(zip(*rows),1):
            cells=list(zip(*(line.split('\t') for line in lines))) # nur in Tabellen mehr als eine Spalte
            for column,texts in enumerate(cells):
                if not any(needle in text.casefold() for text in texts): continue
                place=f' {cells[0][0]}, {head[column]}' if len(cells)>1 else ''
                hits.append('\n'.join([f'Zeile {number}{place}',*(f'  {file}: {text.strip()}' for file,text in zip(files,texts))]))
    return hits

if __name__=='__main__':
    found=find(' '.join(sys.argv[1:])); print('\n\n'.join(found[:LIMIT]) or 'Nichts gefunden')
    if len(found)>LIMIT: print(f'\n… und {len(found)-LIMIT} weitere Stellen, bitte genauer suchen')
