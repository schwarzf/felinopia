"""Vorrat an Einträgen für Taros Tagebuch. Je Tag ein Ordner data/diary/<Tag>/ mit comic.py und einem Text je Sprache.
Eine Zeile „! Bildunterschrift | Beschreibung für Vorleser | Wort im Bild | …“ setzt das nächste Bild an diese Stelle, zwei Zeilen hintereinander setzen Bilder nebeneinander.

npm run diary                         wie lange der Vorrat reicht
npm run diary new                     Ordner für den nächsten Tag mit Vorlagen anlegen
npm run diary look 2027-01-14 [en]    Comics zeichnen und als Bild ansehen, auch wenn noch Sprachen fehlen"""
import datetime,json,os,sys
from zoneinfo import ZoneInfo
import comics
from comics import FOLDER,days
from texts import LANGS,typography

RELEASE=datetime.time(5,30) # Ab dann gilt ein Eintrag als fällig. Test und Veröffentlichung dauern noch einige Minuten.
OPEN='???' # steht in Vorlagen, damit nichts Halbfertiges erscheint

def read(lang,day):
    """Eintrag in einer Sprache: title, about, blocks (Absatz, Liste oder Gruppe von Bildnummern) und pictures (Bildunterschrift, Beschreibung, Wörter)"""
    meta,text=(FOLDER/day/f'{lang}.md').read_text(encoding='utf-8').strip().split('\n\n',1)
    entry=typography(lang,dict(line.split(': ',1) for line in meta.splitlines())); blocks,pictures=[],[]
    for block in text.split('\n\n'):
        if not block.startswith('! '): blocks.append(typography(lang,block)); continue
        found=[[typography(lang,part).replace('\\n','\n') for part in line.removeprefix('! ').split(' | ')] for line in block.split('\n')]
        blocks.append(range(len(pictures),len(pictures)+len(found))); pictures+=[(caption,about,words) for caption,about,*words in found]
    assert entry.keys()=={'title','about'} and pictures, f'{day}/{lang}.md: Titel, Beschreibung oder Bild fehlt'
    return entry|{'blocks':blocks,'pictures':pictures}
def shape(entry): return [list(b) if isinstance(b,range) else b[:2] in ('- ','1.') and b.count('\n') for b in entry['blocks']],[len(words) for _,_,words in entry['pictures']]
def load():
    """Alle Einträge je Sprache und Tag. Fehlt etwas, bricht der Bau ab."""
    for day in days:
        for lang in LANGS:
            file=FOLDER/day/f'{lang}.md'; assert file.exists(), f'{day}/{lang}.md fehlt'
            assert OPEN not in file.read_text(encoding='utf-8'), f'{day}/{lang}.md ist noch nicht fertig'
    entries={lang:{day:read(lang,day) for day in days} for lang in LANGS}
    for lang in LANGS:
        for day in days: assert shape(entries[lang][day])==shape(entries['de'][day]), f'{day}/{lang}.md ist anders aufgebaut als auf Deutsch'
    return entries
def drawings(entry,day): return comics.panels(day,[words for _,_,words in entry['pictures']])

def now():
    """Uhrzeit in Deutschland. DIARY_NOW stellt sie für Tests und zum Probelesen um, etwa 2027-01-13T12:00."""
    fixed=os.environ.get('DIARY_NOW'); return datetime.datetime.fromisoformat(fixed) if fixed else datetime.datetime.now(ZoneInfo('Europe/Berlin')).replace(tzinfo=None)
def due(moment=None):
    """Tage aller Einträge, die schon erschienen sind, der neueste zuerst"""
    moment=moment or now(); return [day for day in reversed(days) if datetime.datetime.combine(datetime.date.fromisoformat(day),RELEASE)<=moment]

def supply():
    """Wie viele Einträge noch nicht erschienen sind und wann der letzte kommt. Hier zählt immer die echte Uhr."""
    left=len(days)-len(due(datetime.datetime.now(ZoneInfo('Europe/Berlin')).replace(tzinfo=None))); return {'left':left,'last':f'{datetime.date.fromisoformat(days[-1]):%d.%m.%Y}'}
def status(): return '{0} Einträge, der letzte erscheint am {last}, noch {left} auf Vorrat'.format(len(days),**supply())
def new():
    """Vorlagen für den Tag nach dem letzten Eintrag und die nächste Karte, die noch nicht dran war"""
    from deck import ids
    day=str(datetime.date.fromisoformat(days[-1])+datetime.timedelta(1)); used={c.CARD for c in comics.COMICS.values()}; card=next(i for i in ids if i not in used)
    folder=FOLDER/day; folder.mkdir()
    (folder/'comic.py').write_text(f"from ink import *\n\nCARD='{card}'\n\ndef comic(w):\n    yield SKY,floor(440)+sit(280,470,look=(0,0),mouth='smile')\n    yield PAPER,floor(440)+sit(280,470,eyes='huge',mouth='open')\n",encoding='utf-8')
    for lang in LANGS: (folder/f'{lang}.md').write_text(f'title: {OPEN}\nabout: {OPEN}\n\n{OPEN}\n\n! {OPEN} | {OPEN}\n\n{OPEN}\n\n! {OPEN} | {OPEN}\n\n{OPEN}\n',encoding='utf-8')
    return f'data/diary/{day}/ angelegt, Karte {card}'

if __name__=='__main__':
    command,*rest=sys.argv[1:] or ['status']
    if command=='svg': # für diary-look.js
        lang=next((x for x in rest if x in LANGS),'de'); print(json.dumps({day:drawings(read(lang,day),day) for day in ([x for x in rest if x not in LANGS] or days[-1:])}))
    elif command=='left': print(json.dumps(supply())) # für care.js
    else: print({'status':status,'new':new}[command]())
