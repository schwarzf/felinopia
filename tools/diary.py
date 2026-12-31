"""Taros Tagebuch: jeden Morgen ein neuer Eintrag mit Comic, in allen Sprachen zugleich.

Die Texte liegen auf Vorrat in data/diary/<Sprache>/<Tag>.md, die Zeichnungen in comics.py. Der Bau nimmt nur Einträge auf, deren Tag erreicht ist. Fehlt eine Sprache, bricht er ab.
Eine Zeile „! Bildunterschrift | Beschreibung für Vorleser | Wort im Bild | …“ setzt das nächste Bild an diese Stelle, zwei Zeilen hintereinander setzen Bilder nebeneinander.
python3 tools/diary.py --due <veröffentlichte Sitemap>: Fehlt dort ein fälliger Eintrag? Antwort true oder false.
python3 tools/diary.py --previews: Vorlagen der Vorschaubilder als JSON für previews.js."""
import datetime,html,json,os,re,shutil,sys
from zoneinfo import ZoneInfo
import comics
from address import HOME_URL
from deck import SITE,ROOT,cards,slug
from ink import WIDTH,HEIGHT,PAPER
from layout import folder,folders,up,write
from texts import LANGS,LANGUAGE,T,DIARY,typography

FOLDER=ROOT/'data/diary'
RELEASE=datetime.time(5,30) # Ab dann gilt ein Eintrag als fällig. Test und Veröffentlichung dauern noch einige Minuten.
PREVIEWING='PREVIEWS' in os.environ # Die Vorschaubilder entstehen erst danach.
SIZE=f'width="{WIDTH+24}" height="{HEIGHT+24}"'

def read(lang,day):
    """Eintrag in einer Sprache: title, about, blocks (Absatz, Liste oder Gruppe von Bildnummern) und pictures (Bildunterschrift, Beschreibung, Wörter)"""
    meta,text=(FOLDER/lang/f'{day}.md').read_text(encoding='utf-8').strip().split('\n\n',1)
    entry=typography(lang,dict(line.split(': ',1) for line in meta.splitlines())); blocks,pictures=[],[]
    for block in text.split('\n\n'):
        if not block.startswith('! '): blocks.append(typography(lang,block)); continue
        found=[[typography(lang,part).replace('\\n','\n') for part in line.removeprefix('! ').split(' | ')] for line in block.split('\n')]
        blocks.append(range(len(pictures),len(pictures)+len(found))); pictures+=[(caption,about,words) for caption,about,*words in found]
    assert entry.keys()=={'title','about'} and pictures, f'{lang}/{day}.md: Titel, Beschreibung oder Bild fehlt'
    return entry|{'blocks':blocks,'pictures':pictures}
def shape(entry): return [list(b) if isinstance(b,range) else b[:2] in ('- ','1.') and b.count('\n') for b in entry['blocks']],[len(words) for _,_,words in entry['pictures']]
days=list(comics.COMICS)
entries={lang:{day:read(lang,day) for day in days} for lang in LANGS}
for lang in LANGS:
    assert sorted(file.stem for file in (FOLDER/lang).glob('*.md'))==days, f'{lang}: Texte passen nicht zu COMICS'
    for day in days: assert shape(entries[lang][day])==shape(entries['de'][day]), f'{lang}/{day}.md ist anders aufgebaut als auf Deutsch'

def now():
    """Uhrzeit in Deutschland. DIARY_NOW stellt sie für Tests und zum Probelesen um, etwa 2027-01-13T12:00."""
    fixed=os.environ.get('DIARY_NOW'); return datetime.datetime.fromisoformat(fixed) if fixed else datetime.datetime.now(ZoneInfo('Europe/Berlin')).replace(tzinfo=None)
def due(moment=None):
    """Tage aller Einträge, die schon erschienen sind, der neueste zuerst"""
    moment=moment or now(); return [day for day in reversed(days) if datetime.datetime.combine(datetime.date.fromisoformat(day),RELEASE)<=moment]

def date(lang,day,weekday=True):
    d,t=datetime.date.fromisoformat(day),DIARY[lang]; text=t['date'].format(day=t['first'] if d.day==1 else d.day,month=t['months'][d.month-1],year=d.year)
    return t['full'].format(weekday=t['weekdays'][d.weekday()],date=text) if weekday else text
def path(lang,day): return f"{DIARY[lang]['dir']}/{slug(entries[lang][day]['title'])}/"
def picture(lang,day,i):
    """Bilder ohne Wörter sind in allen Sprachen dasselbe"""
    return f"assets/diary/{lang+'/' if entries[lang][day]['pictures'][i][2] else ''}{day}-{i+1}.svg"
def drawings(lang,day): return comics.panels(day,[words for _,_,words in entries[lang][day]['pictures']])

def inline(text): return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',html.escape(text,quote=False))
def figures(lang,day,numbers,base):
    out=''
    for i in numbers:
        caption,about,_=entries[lang][day]['pictures'][i]; lazy=' loading="lazy"' if i>1 else ''
        out+=f'''
        <figure><img src="{base}{picture(lang,day,i)}" alt="{html.escape(about)}" {SIZE}{lazy}><figcaption>{html.escape(caption,quote=False)}</figcaption></figure>'''
    return f'''
      <div class="comic">{out}
      </div>'''
def body(lang,day,base):
    """Absätze, Listen und Bilder, mehr braucht das Tagebuch nicht"""
    out=''
    for block in entries[lang][day]['blocks']:
        if isinstance(block,range): out+=figures(lang,day,block,base); continue
        lines=block.split('\n'); numbered=lines[0].startswith('1. ')
        if numbered or lines[0].startswith('- '):
            items=''.join(f'\n        <li>{inline(re.sub(r"^(- |[0-9]+[.] )","",line))}</li>' for line in lines); tag='ol' if numbered else 'ul'
            out+=f'\n      <{tag}>{items}\n      </{tag}>'
        else: out+=f'\n      <p>{inline(block)}</p>'
    return out

def entry_page(lang,day,older,newer):
    d,e,here=DIARY[lang],entries[lang][day],path(lang,day); base=up(here); key=comics.COMICS[day][0]; title=html.escape(e['title'],quote=False)
    link=lambda other,rel:f'<a href="{base}{path(lang,other)}" rel="{rel}">{html.escape(entries[lang][other]["title"],quote=False)}</a>' if other else '<span></span>'
    linked={'@type':'BlogPosting','headline':e['title'],'description':e['about'],'datePublished':day,'inLanguage':lang,'url':HOME_URL+here,'image':f'{HOME_URL}assets/previews/{lang}/taro-{day}.jpg','author':{'@type':'Organization','name':'Felinopia','url':HOME_URL},'isPartOf':{'@type':'Blog','name':d['h'],'url':HOME_URL+d['dir']+'/'}}
    write(lang,{l:path(l,day) for l in LANGS},f"{title} | {d['h']}",html.escape(e['about']),f'''    <article class="diary">
      <p class="place"><a href="../">{d['h']}</a> · <time datetime="{day}">{date(lang,day)}</time></p>
      <h1>{title}</h1>{body(lang,day,base)}
      <p class="drawn"><a href="{base}{folder(key,lang)}"><img src="{base}cards/{lang}/{key}.svg" alt="" width="700" height="1200" loading="lazy"><span>{d['card']} <strong>{cards[lang][key]['name']}</strong></span></a></p>
      <p class="actions"><a href="{base}{LANGUAGE[lang]['home']}">{T[lang]['draw']}</a></p>
    </article>
    <nav class="pages" aria-label="{d['nav']}">
      {link(older,'prev')}
      <a href="../">{d['all']}</a>
      {link(newer,'next')}
    </nav>''',preview=f'taro-{day}',linked=linked)

def overview_page(lang,shown):
    d=DIARY[lang]; here=d['dir']+'/'; base=up(here); items=''
    for day in shown:
        e=entries[lang][day]
        items+=f'''
      <li><a href="{base}{path(lang,day)}"><img src="{base}{picture(lang,day,len(entries[lang][day]['pictures'])-1)}" alt="" {SIZE} loading="lazy"><span><time datetime="{day}">{date(lang,day)}</time><strong>{html.escape(e['title'],quote=False)}</strong>{html.escape(e['about'],quote=False)}</span></a></li>'''
    write(lang,folders(DIARY),d['title'],d['about'],f'''    <h1>{d['h']}</h1>
    <p class="lead">{d['lead']}</p>
    <ol class="entries" reversed>{items}
    </ol>''',linked={'@type':'Blog','name':d['h'],'description':d['about'],'url':HOME_URL+here,'inLanguage':lang})

def teaser(lang):
    """Neuester Eintrag für die Startseite"""
    shown=due(); d=DIARY[lang]
    if not shown: return ''
    day=shown[0]; base=up(LANGUAGE[lang]['home'])
    return f'''
    <section class="diary-new">
      <img src="{base}{picture(lang,day,len(entries[lang][day]['pictures'])-1)}" alt="" {SIZE} loading="lazy">
      <div>
        <h2>{d['h']}</h2>
        <p>{date(lang,day,False)}: {html.escape(entries[lang][day]['title'],quote=False)}</p>
        <a href="{base}{path(lang,day)}">{d['read']}</a>
      </div>
    </section>'''

def build():
    shown=due()
    for lang in LANGS:
        (SITE/'assets/diary'/lang).mkdir(parents=True,exist_ok=True)
        for older,day,newer in zip([*shown[1:],None],shown,[None,*shown]):
            for i,svg in enumerate(drawings(lang,day)): (SITE/picture(lang,day,i)).write_text(svg,encoding='utf-8')
            if not PREVIEWING: shutil.copy(FOLDER/f'previews/{lang}/{day}.jpg',SITE/f'assets/previews/{lang}/taro-{day}.jpg')
            entry_page(lang,day,older,newer)
        if shown: overview_page(lang,shown)

def previews(): return {f'{lang}/{day}':{'ground':PAPER,'title':entries[lang][day]['title'],'name':DIARY[lang]['h'],'panel':drawings(lang,day)[-1]} for lang in LANGS for day in days}

if __name__=='__main__':
    if sys.argv[1]=='--previews': print(json.dumps(previews(),ensure_ascii=False))
    if sys.argv[1]=='--due':
        file=ROOT/sys.argv[2]; published=file.read_text(encoding='utf-8') if file.exists() else ''
        print('true' if any(f'<loc>{HOME_URL}{path(lang,day)}</loc>' not in published for day in due() for lang in LANGS) else 'false')
