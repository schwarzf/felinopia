"""Taros Tagebuch: jeden Morgen ein neuer Eintrag mit Comic, bisher nur auf Deutsch.

Die Texte liegen auf Vorrat in data/diary/<Tag>.md, die Bilder in comics.py. Der Bau nimmt nur Einträge auf, deren Tag erreicht ist.
python3 tools/diary.py --due <veröffentlichte Sitemap>: Fehlt dort ein fälliger Eintrag? Antwort true oder false.
python3 tools/diary.py --previews: Vorlagen der Vorschaubilder als JSON für previews.js."""
import datetime,html,json,os,re,shutil,sys
from zoneinfo import ZoneInfo
import comics
from address import HOME_URL
from deck import SITE,ROOT,cards,slug
from ink import WIDTH,HEIGHT,PAPER
from layout import folder,up,write
from texts import T
from texts.diary import DIARY

FOLDER=ROOT/'data/diary'; LANG='de'
RELEASE=datetime.time(5,30) # Ab dann gilt ein Eintrag als fällig. Test und Veröffentlichung dauern noch einige Minuten.
PREVIEWING='PREVIEWS' in os.environ # Die Vorschaubilder entstehen erst danach.
MONTHS=('Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember')
DAYS=('Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag')

def read(file):
    meta,text=file.read_text(encoding='utf-8').split('\n\n',1)
    entry=dict(line.split(': ',1) for line in meta.splitlines())|{'day':file.stem,'text':text.strip()}
    assert entry['card'] in cards[LANG] and entry['title'] and entry['about'] and entry['day'] in comics.COMICS, f'{file.name}: Karte, Titel, Beschreibung oder Comic fehlt'
    return entry
entries=[read(file) for file in sorted(FOLDER.glob('*.md'))]
def now():
    """Uhrzeit in Deutschland. DIARY_NOW stellt sie für Tests und zum Probelesen um, etwa 2027-01-13T12:00."""
    fixed=os.environ.get('DIARY_NOW'); return datetime.datetime.fromisoformat(fixed) if fixed else datetime.datetime.now(ZoneInfo('Europe/Berlin')).replace(tzinfo=None)
def due(moment=None):
    """Alle Einträge, die schon erschienen sind, der neueste zuerst"""
    moment=moment or now(); return [e for e in reversed(entries) if datetime.datetime.combine(datetime.date.fromisoformat(e['day']),RELEASE)<=moment]

def date(day,weekday=True):
    d=datetime.date.fromisoformat(day); return (f'{DAYS[d.weekday()]}, ' if weekday else '')+f'{d.day}. {MONTHS[d.month-1]} {d.year}'
def address(entry): return f"{DIARY['dir']}/{slug(entry['title'])}/"
def picture(day,i): return f'assets/diary/{day}-{i+1}.svg'

def inline(text): return re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',html.escape(text,quote=False))
def body(text):
    """Absätze und Listen, mehr braucht das Tagebuch nicht"""
    out=''
    for block in text.split('\n\n'):
        lines=block.split('\n'); numbered=lines[0].startswith('1. ')
        if numbered or lines[0].startswith('- '):
            items=''.join(f'\n        <li>{inline(re.sub(r"^(- |[0-9]+[.] )","",line))}</li>' for line in lines); tag='ol' if numbered else 'ul'
            out+=f'\n      <{tag}>{items}\n      </{tag}>'
        else: out+=f'\n      <p>{inline(block)}</p>'
    return out

def comic(entry,base):
    figures=''.join(f'''
        <li><figure><img src="{base}{picture(entry['day'],i)}" alt="{html.escape(about)}" width="{WIDTH+24}" height="{HEIGHT+24}"><figcaption>{html.escape(caption)}</figcaption></figure></li>''' for i,(caption,about,_) in enumerate(entry['panels']))
    return f'''      <ol class="comic">{figures}
      </ol>'''

def entry_page(entry,older,newer):
    d,path=DIARY,address(entry); base=up(path); card=cards[LANG][entry['card']]; title=html.escape(entry['title'],quote=False)
    link=lambda other,rel:f'<a href="../{slug(other["title"])}/" rel="{rel}">{html.escape(other["title"],quote=False)}</a>' if other else '<span></span>'
    linked={'@type':'BlogPosting','headline':entry['title'],'description':entry['about'],'datePublished':entry['day'],'inLanguage':LANG,'url':HOME_URL+path,'image':f"{HOME_URL}assets/previews/{LANG}/taro-{entry['day']}.jpg",'author':{'@type':'Organization','name':'Felinopia','url':HOME_URL},'isPartOf':{'@type':'Blog','name':d['h'],'url':HOME_URL+d['dir']+'/'}}
    write(LANG,{LANG:path},f"{title} | {d['h']}",html.escape(entry['about']),f'''    <article class="diary">
      <p class="place"><a href="../">{d['h']}</a> · <time datetime="{entry['day']}">{date(entry['day'])}</time></p>
      <h1>{title}</h1>
{comic(entry,base)}{body(entry['text'])}
      <p class="drawn"><a href="{base}{folder(entry['card'],LANG)}"><img src="{base}cards/{LANG}/{entry['card']}.svg" alt="" width="700" height="1200" loading="lazy"><span>{d['card']} <strong>{card['name']}</strong></span></a></p>
      <p class="actions"><a href="{base or './'}">{T[LANG]['draw']}</a></p>
    </article>
    <nav class="pages" aria-label="{d['nav']}">
      {link(older,'prev')}
      <a href="../">{d['all']}</a>
      {link(newer,'next')}
    </nav>''',preview=f"taro-{entry['day']}",linked=linked)

def overview_page(shown):
    d=DIARY; path=d['dir']+'/'; base=up(path)
    items=''.join(f'''
      <li><a href="{slug(e['title'])}/"><img src="{base}{picture(e['day'],len(e['panels'])-1)}" alt="" width="{WIDTH+24}" height="{HEIGHT+24}" loading="lazy"><span><time datetime="{e['day']}">{date(e['day'])}</time><strong>{html.escape(e['title'],quote=False)}</strong>{html.escape(e['about'],quote=False)}</span></a></li>''' for e in shown)
    write(LANG,{LANG:path},d['title'],d['about'],f'''    <h1>{d['h']}</h1>
    <p class="lead">{d['lead']}</p>
    <ol class="entries" reversed>{items}
    </ol>''',linked={'@type':'Blog','name':d['h'],'description':d['about'],'url':HOME_URL+path,'inLanguage':LANG})

def teaser():
    """Neuester Eintrag für die deutsche Startseite"""
    shown=due()
    if not shown: return ''
    e=shown[0]; last=len(comics.panels(e['day']))-1
    return f'''
    <section class="diary-new">
      <img src="{picture(e['day'],last)}" alt="" width="{WIDTH+24}" height="{HEIGHT+24}" loading="lazy">
      <div>
        <h2>{DIARY['h']}</h2>
        <p>{date(e['day'],False)}: {html.escape(e['title'],quote=False)}</p>
        <a href="{address(e)}">{DIARY['read']}</a>
      </div>
    </section>'''

def build():
    shown=due(); (SITE/'assets/diary').mkdir(parents=True,exist_ok=True)
    for e in shown:
        e['panels']=comics.panels(e['day'])
        for i,(_,_,svg) in enumerate(e['panels']): (SITE/picture(e['day'],i)).write_text(svg,encoding='utf-8')
        if not PREVIEWING: shutil.copy(FOLDER/f"previews/{e['day']}.jpg",SITE/f"assets/previews/{LANG}/taro-{e['day']}.jpg")
    for i,e in enumerate(shown): entry_page(e,shown[i+1] if i+1<len(shown) else None,shown[i-1] if i else None)
    if shown: overview_page(shown)

def previews(): return {e['day']:{'ground':PAPER,'title':e['title'],'name':DIARY['h'],'panel':comics.panels(e['day'])[-1][2]} for e in entries}

if __name__=='__main__':
    if sys.argv[1]=='--previews': print(json.dumps(previews(),ensure_ascii=False))
    if sys.argv[1]=='--due':
        file=ROOT/sys.argv[2]; published=file.read_text(encoding='utf-8') if file.exists() else ''
        print('true' if any(f'<loc>{HOME_URL}{address(e)}</loc>' not in published for e in due()) else 'false')
