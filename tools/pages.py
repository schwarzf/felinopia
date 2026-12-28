"""Vorlagen aller Seiten. Die Texte dazu stehen in texts.py und legal.py."""
import hashlib,html,re,shutil
import app
from deck import SITE,LANGS,rows,art,slug
from legal import PAGES
from texts import T,HOME,CARD,SPREAD,SHARE,YEAR,ALBUM,EDITOR,APP

HOME_URL='https://schwarzf.github.io/katzentarot/'
OTHER={'de':'en','en':'de'}
KEYS=(None,'staebe','kelche','schwerter','muenzen') # Reihenfolge der Gruppen in T, None steht für die großen Arkana
def up(path): return '../'*path.count('/')

def write(lang,path,other,title,description,main,scripts=('page.js',),data='',nav=None,preview='katzentarot'):
    """Schreibt eine Seite mit gemeinsamem Kopf und Fuß. Pfade enden mit /, die deutsche Startseite ist leer."""
    t=T[lang]; base=up(path); home=base+('en/' if lang=='en' else '')
    de,en=(path,other) if lang=='de' else (other,path)
    scripts=''.join(f'  <script src="{base}assets/{s}" defer></script>\n' for s in scripts)
    out=SITE/path; out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{description}">
  <meta property="og:title" content="{title.split(' | ')[0]}">
  <meta property="og:description" content="{description}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{t['site']}">
  <meta property="og:locale" content="{'de_DE' if lang=='de' else 'en_GB'}">
  <meta property="og:url" content="{HOME_URL}{path}">
  <meta property="og:image" content="{HOME_URL}assets/previews/{lang}/{preview}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="alternate" hreflang="de" href="{HOME_URL}{de}">
  <link rel="alternate" hreflang="en" href="{HOME_URL}{en}">
  <link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="{base}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="{base}assets/app-{lang}.webmanifest">
  <meta name="theme-color" content="#f1e8d4" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0b1222" media="(prefers-color-scheme: dark)">
  <script>try{{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
  <link rel="stylesheet" href="{base}assets/style.css">
{scripts}</head>
<body data-base="{base}"{data}>
  <header>
    <a class="nav" href="{nav[0] if nav else home}">{nav[1] if nav else t['draw']}</a>
    <a href="{base}{other}" lang="{t['other_lang']}" hreflang="{t['other_lang']}">{t['other_name']}</a>
    <button id="theme" type="button" hidden></button>
  </header>
  <main>
{main}
  </main>
  <footer><p>{t['foot']}</p><p><a href="{base}{t['dir']}/">{t['h']}</a> <a href="{base}{ALBUM[lang]['dir']}/">{ALBUM[lang]['nav']}</a></p><p><a href="{base}{PAGES[lang][0][0]}/">{t['imprint']}</a> <a href="{base}{PAGES[lang][1][0]}/">{t['privacy']}</a></p></footer>
</body>
</html>
''',encoding='utf-8')

def folder(r,lang): return f"{T[lang]['dir']}/{slug(r[lang+'_name'])}/"
def back(base): return f'<img src="{base}cards/back.svg" alt="" width="700" height="1200">'
def modes(x,one,three,current):
    """Umschalter zwischen einer und drei Karten"""
    label,*names=x['modes']; here=' aria-current="page"'
    links=''.join(f'<a href="{url}"{here if i==current else ""}>{name}</a>' for i,(url,name) in enumerate(zip((one,three),names)))
    return f'<nav class="modes" aria-label="{label}">{links}</nav>'
# Merkt sich Karten, die jemand antippt, bevor das Programm geladen ist (siehe draw.js).
EARLY="""<script>var early=[];function keepEarly(e){var p=e.target.closest('.pick');if(p&&early.indexOf(p)<0)early.push(p)}addEventListener('click',keepEarly)</script>"""
SOUND='<p class="sound"><button id="sound" type="button" hidden></button></p>'
def invite(base,lang): return f'''<p class="invite" hidden><a href="{base}{APP[lang]['dir']}/">{APP[lang]['invite']}</a></p>'''
def sharing(lang):
    s=SHARE[lang]
    formats=''.join(f'''<label><input type="radio" name="format" value="{v}"{' checked' if v=='story' else ''}><span>{s[v]}</span></label>''' for v in ('story','post'))
    links=' '.join(f'<a target="_blank" rel="noopener noreferrer">{name}</a>' for name in ('WhatsApp','Facebook','Pinterest'))
    return f'''
      <section id="sharing" aria-label="{s['h']}" hidden>
        <img alt="" hidden>
        <div>
          <fieldset class="format"><legend>{s['format']}</legend>{formats}</fieldset>
          <label class="name" data-label="{html.escape(s['name'])}" hidden><input type="checkbox" id="with-name" checked> <span></span></label>
          <p class="actions"><button id="share-image" type="button" hidden>{s['image']}</button> <a id="save-image" hidden>{s['save']}</a> <button id="send-link" type="button" data-label="{s['link']}">{s['link']}</button></p>
          <p id="platforms">{s['on']}: {links}</p>
          <p class="hint holding"></p>
          <p class="hint" role="status"></p>
        </div>
      </section>'''
def own_panel(base,lang):
    h,about,link=CARD[lang]['own']
    return f"""    <aside class="own">
      <img src="{base}assets/own-cat.svg" alt="" width="364" height="452">
      <div>
        <h2>{h}</h2>
        <p>{about}</p>
        <a href="{base}{EDITOR[lang]['dir']}/">{link}</a>
      </div>
    </aside>"""

def home_page(lang):
    x,t=HOME[lang],T[lang]; path='en/' if lang=='en' else ''; base=up(path)
    album_dir=ALBUM[lang]['dir'].removeprefix(path)+'/'
    picks='\n'.join(f'''        <button class="pick" type="button" aria-label="{x['turn'].format(i)}">{back(base)}</button>''' for i in range(1,5))
    write(lang,path,'' if lang=='en' else 'en/',x['title'],x['about'],f'''    <h1>{x['h']}</h1>
    <p class="lead">{x['lead']}</p>
    {modes(x,'./',SPREAD[lang]['dir'].removeprefix(path)+'/',0)}
    <noscript><p>{x['noscript']}</p></noscript>
    {EARLY}
    <p id="prompt" hidden><span></span> <button class="today" type="button" hidden>{x['today']}</button></p>
    <div id="deck" role="group" aria-label="{x['deck']}">
{picks}
    </div>
    <section id="reading" class="reading" hidden>
      <div class="card"><img class="front" alt="" width="700" height="1200"><img class="back" src="{base}cards/back.svg" alt="" width="700" height="1200"></div>
      <div class="text">
        <p class="day" hidden></p>
        <h2 tabindex="-1"></h2>
        <blockquote></blockquote>
        <p class="meaning"></p>
        <p class="actions"><button id="share" type="button" data-label="{x['share']}">{x['share']}</button> <button id="again" type="button">{x['again']}</button> <button class="today" type="button" hidden>{x['today']}</button></p>{sharing(lang)}
        <p class="asleep" hidden>{x['asleep']}</p>
        <p class="collected" hidden><span></span> <a href="{album_dir}">{x['album']}</a></p>
        <p class="reward" hidden><span></span> <a href="{EDITOR[lang]['dir'].removeprefix(path)}/#extras">{x['reward']}</a></p>
        {invite(base,lang)}
        <h3>{x['detail']}</h3>
        <p class="detail"></p>
        <h3>{x['question']}</h3>
        <p class="question"></p>
        <div class="jotting" hidden>
          <label for="note">{x['note']}</label>
          <textarea id="note" rows="4" maxlength="2000" autocomplete="off"></textarea>
          <p id="noted" class="hint" role="status"></p>
        </div>
      </div>
    </section>
    <p class="yearly" data-text="{YEAR[lang]['hint']}" hidden><span></span> <a href="{YEAR[lang]['dir'].removeprefix(path)}/">{YEAR[lang]['link']}</a></p>
    {SOUND}
{own_panel(base,lang)}''',('deck.js','cat.js','days.js','years.js','notes.js','sound.js','page.js','share.js','occasions.js','rewards.js','draw.js','home.js'),nav=(album_dir,ALBUM[lang]['nav']))

def card_page(i,lang):
    r,t,c=rows[i],T[lang],CARD[lang]; path=folder(r,lang); base=up(path)
    text={k:html.escape(r[f'{lang}_{k}']) for k in ('name','quote','meaning','detail','question')}
    suit=r['id'].split('-')[0]; place=c['major'].format(art[r['id']][0]) if suit.isdigit() else c['minor'].format(t['groups'][KEYS.index(suit)][0])
    before,after=(rows[(i+d)%len(rows)] for d in (-1,1)); opening,closing='„“' if lang=='de' else '“”'
    write(lang,path,folder(r,OTHER[lang]),f"{c['title'].format(text['name'])} | {t['site']}",c['about'].format(text['name'],text['meaning']),f'''    <article class="reading" data-card="{r['id']}" data-name="{text['name']}">
      <div class="card"><img src="{base}cards/{lang}/{r['id']}.svg" alt="{c['alt'].format(text['name'])}" width="700" height="1200"></div>
      <div class="text">
        <h1>{text['name']}</h1>
        <p class="place">{place}</p>
        <blockquote>{opening}{text['quote']}{closing}</blockquote>
        <p class="meaning">{text['meaning']}</p>
        <p class="actions"><button id="share" type="button" data-label="{c['share']}" hidden>{c['share']}</button></p>{sharing(lang)}
        <h2>{c['detail']}</h2>
        <p>{text['detail']}</p>
        <h2>{c['question']}</h2>
        <p>{text['question']}</p>
      </div>
    </article>
{own_panel(base,lang)}
    <nav class="pages" aria-label="{c['nav']}">
      <a href="../{slug(before[lang+'_name'])}/" rel="prev">{html.escape(before[lang+'_name'])}</a>
      <a href="../">{c['all']}</a>
      <a href="../{slug(after[lang+'_name'])}/" rel="next">{html.escape(after[lang+'_name'])}</a>
    </nav>''',('cat.js','page.js','share.js','card.js'),preview=r['id'])

def spread_page(lang):
    x=SPREAD[lang]; base=up(x['dir']+'/')
    spots=''.join(f'''
        <div class="spot">
          <p class="spot-name">{name}</p>
          <button class="pick" type="button" aria-label="{x['turn'].format(name)}">{back(base)}</button>
        </div>''' for name,_ in x['spots'])
    texts=''.join(f'''
        <section hidden>
          <p class="place">{name}: {about}</p>
          <h2 tabindex="-1"></h2>
          <blockquote></blockquote>
          <p class="detail"></p>
          <p><a class="more" href="../">{x['more']}</a></p>
        </section>''' for name,about in x['spots'])
    data=''.join(f' data-{k}="{html.escape(v)}"' for k,v in x['together'].items())
    write(lang,x['dir']+'/',SPREAD[OTHER[lang]]['dir']+'/',f"{x['title']} | {T[lang]['site']}",x['about'],f'''    <h1>{x['h']}</h1>
    <p class="lead">{x['lead']}</p>
    {modes(x,'../','./',1)}
    <noscript><p>{x['noscript']}</p></noscript>
    {EARLY}
    <div id="spread">
      <div class="trio">{spots}
      </div>
      <div class="readings" aria-live="polite">{texts}
      </div>
      <section class="sum"{data} hidden>
        <h2>{x['sum']}</h2>
        <p></p>
      </section>
      <p class="actions" hidden><button id="share" type="button" data-label="{x['share']}">{x['share']}</button> <button id="again" type="button">{x['again']}</button></p>{sharing(lang)}
    </div>
    {SOUND}
{own_panel(base,lang)}''',('deck.js','cat.js','days.js','sound.js','page.js','share.js','occasions.js','rewards.js','draw.js','spread.js'),nav=(f"{base}{T[lang]['dir']}/",T[lang]['h']))

def year_page(lang):
    y,x=YEAR[lang],HOME[lang]; path=y['dir']+'/'; base=up(path); album_url=f"{base}{ALBUM[lang]['dir']}/"
    picks=''.join(f'''
      <button class="pick" type="button" aria-label="{x['turn'].format(i)}">{back(base)}</button>''' for i in range(1,5))
    write(lang,path,YEAR[OTHER[lang]]['dir']+'/',f"{y['title']} | {T[lang]['site']}",y['about'],f'''    <h1>{y['h']}</h1>
    <p class="lead">{y['lead']}</p>
    <noscript><p>{x['noscript']}</p></noscript>
    {EARLY}
    <p id="prompt" hidden>{y['prompt']}</p>
    <div id="deck" role="group" aria-label="{x['deck']}">{picks}
    </div>
    <section id="reading" class="reading" hidden>
      <div class="card"><img class="front" alt="" width="700" height="1200"><img class="back" src="{base}cards/back.svg" alt="" width="700" height="1200"></div>
      <div class="text">
        <h2 tabindex="-1"></h2>
        <blockquote></blockquote>
        <p class="actions"><button id="share" type="button" data-label="{x['share']}">{x['share']}</button> <a href="{album_url}">{y['to_album']}</a></p>{sharing(lang)}
        <p class="unsaved" hidden>{y['unsaved']}</p>
        <h3>{x['detail']}</h3>
        <p class="detail"></p>
        <h3>{y['question']}</h3>
        <p class="question"></p>
      </div>
    </section>
    {SOUND}
{own_panel(base,lang)}''',('deck.js','cat.js','days.js','years.js','sound.js','page.js','share.js','occasions.js','rewards.js','draw.js','year.js'))

def groups(lang,base,hidden=''):
    """Alle Karten nach Gruppen. Im Album sind sie versteckt, bis man sie hat."""
    t=T[lang]; sections=''
    for key,(name,about) in zip(KEYS,t['groups']):
        items=''.join(f'''
        <li data-id="{r['id']}"{hidden}><a href="{base}{folder(r,lang)}"><img src="{base}cards/{lang}/{r['id']}.svg" alt="" width="700" height="1200" loading="lazy"><span>{html.escape(r[lang+'_name'])}</span></a></li>''' for r in rows if (r['id'].split('-')[0] if not r['id'][0].isdigit() else None)==key)
        sections+=f'''
    <section class="suit"{f' data-suit="{key or ""}"' if hidden else ''}{hidden}>
      <h2>{name}</h2>
      <p>{about}</p>
      <ul class="cards">{items}
      </ul>
    </section>'''
    return sections

def album_page(lang):
    a=ALBUM[lang]; path=a['dir']+'/'; base=up(path)
    write(lang,path,ALBUM[OTHER[lang]]['dir']+'/',a['title'],a['lead'],f'''    <h1 tabindex="-1">{a['h']}</h1>
    <p class="lead">{a['lead']}</p>
    <noscript><p class="lead">{a['noscript']}</p></noscript>
    <p id="blocked" class="lead" hidden>{a['blocked']}</p>
    <section id="album" aria-label="{a['h']}" hidden>
      <div id="restore" role="group" aria-labelledby="restore-text" hidden>
        <p id="restore-text" role="status"></p>
        <p class="actions"><button class="yes" type="button">{a['yes']}</button> <button class="no" type="button" data-no="{a['no']}" data-close="{a['close']}">{a['no']}</button></p>
      </div>
      <p class="empty">{a['empty']}</p>
      <p class="count" hidden></p>
      <progress aria-label="{a['progress']}" value="0" max="78" hidden></progress>
      <p class="full" hidden></p>
      <p class="since" hidden></p>
      <p class="finished" hidden></p>
      <p class="goal" hidden></p>
      <p class="actions"><a class="start" href="../">{a['start']}</a> <button id="praise" type="button" data-label="{a['praise']}" hidden>{a['praise']}</button></p>
      <p class="to-diary" hidden><a href="#diary">{a['to_diary']}</a></p>
      <p class="yearly" data-text="{YEAR[lang]['album']}"><a href="../{YEAR[lang]['dir'].split('/')[-1]}/"></a></p>
      {invite(base,lang)}
      <details id="backup">
        <summary>{a['summary']}</summary>
        <p>{a['about']}</p>
        <div class="filled">
          <p class="actions"><button id="save" type="button" data-label="{a['save']}">{a['save']}</button></p>
        </div>
        <form id="open">
          <label for="paste">{a['paste']}</label>
          <input type="text" id="paste" autocomplete="off" autocapitalize="off" spellcheck="false">
          <p class="actions"><button type="submit">{a['open']}</button></p>
        </form>
        <h2>{a['diary']}</h2>
        <p>{a['diary_about']}</p>
        <p class="actions"><button id="save-diary" class="filled" type="button">{a['save_diary']}</button> <label class="file"><input type="file" id="open-diary" accept=".txt,text/plain"><span>{a['open_diary']}</span></label></p>
        <p class="hint" role="status"></p>
        <div class="filled">
          <p class="actions"><button id="erase" type="button">{a['erase']}</button></p>
          <div id="sure" hidden>
            <p>{a['sure']}</p>
            <p class="actions"><button id="erase-no" type="button">{a['erase_no']}</button> <button id="erase-yes" type="button">{a['erase_yes']}</button></p>
          </div>
        </div>
      </details>
    </section>
    <section id="years" hidden>
      <h2>{YEAR[lang]['all']}</h2>
      <p>{YEAR[lang]['all_about']}</p>
      <ul class="cards"></ul>
    </section>{groups(lang,base,' hidden')}
    <section id="diary" hidden>
      <h2>{a['diary']}</h2>
      <div class="months"></div>
    </section>''',('deck.js','days.js','years.js','notes.js','page.js','rewards.js','album.js','diary.js'))

def overview_page(lang):
    t=T[lang]; path=t['dir']+'/'; base=up(path)
    write(lang,path,t['other_dir']+'/',t['title'],t['lead'],f"""    <h1>{t['h']}</h1>
    <p class="lead">{t['lead']}</p>{groups(lang,base).replace(f'href="{base}{path}','href="')}""",('page.js','overview.js'))

def legal_pages(lang):
    t=T[lang]
    for path,body,other in PAGES[lang]:
        name=body[4:body.index('</h1>')]
        write(lang,path+'/',other+'/',f"{name}: {t['site']}",f"{name}: {t['site']}",f'    <article class="prose">\n{body}\n    </article>')

def editor_page(lang):
    e=EDITOR[lang]; path=e['dir']+'/'; base=up(path)
    def choice(key,options): return f'''
        <fieldset class="{key}">
          <legend>{e[key]}</legend>
          <div class="options">'''+''.join(f'''
            <label><input type="radio" name="{key}" value="{v}"><span>{label}</span></label>''' for v,label in options.items())+'''
          </div>
        </fieldset>'''
    extras=f'''
        <fieldset class="extras" id="extras">
          <legend>{e['extras']}</legend>
          <p>{e['extras_about']}</p>
          <div class="options">'''+''.join(f'''
            <label><input type="checkbox" name="{key}" value="on"><span>{name} <small>{e['from'].format(n)}</small></span></label>''' for key,(name,n) in e['extra'].items())+'''
          </div>
        </fieldset>'''
    data=''.join(f' data-{k}="{html.escape(e[k])}"' for k in ('draw','draw-named','cleared','blocked','failed'))
    write(lang,path,EDITOR[OTHER[lang]]['dir']+'/',e['title'],e['lead'],f'''    <h1>{e['h']}</h1>
    <p class="lead">{e['lead']}</p>
    <noscript><p>{e['noscript']}</p></noscript>
    <div class="studio" hidden>
      <div class="stage"><img id="preview" src="{base}cards/back.svg" alt="{e['preview']}" width="700" height="1200"></div>
      <form id="editor" action="../" method="get">{choice('coat',e['coats'])}{choice('pattern',e['patterns'])}{choice('hair',e['hairs'])}{choice('age',e['ages'])}{choice('eyes',e['eye'])}{extras}
        <label class="name" for="name">{e['name']}</label>
        <input type="text" id="name" name="name" maxlength="16" autocomplete="off" spellcheck="false">
        <p class="actions"><button type="submit">{e['draw']}</button> <button type="button" id="clear" hidden>{e['clear']}</button></p>
        <p class="hint" id="status" role="status"></p>
        <p class="hint">{e['hint']}</p>
      </form>
    </div>''',('deck.js','cat.js','days.js','page.js','rewards.js','editor.js'),data)

def app_page(lang):
    a=APP[lang]; path=a['dir']+'/'
    times=''.join(f'<option value="{t}"{" selected" if t=="0800" else ""}>{a["clock"].format(f"{int(t[:2])}:{t[2:]}")}</option>' for t in app.TIMES)
    write(lang,path,APP[OTHER[lang]]['dir']+'/',f"{a['title']} | {T[lang]['site']}" if T[lang]['site'] not in a['title'] else a['title'],a['about'],f'''    <article class="prose guide">
      <h1>{a['h']}</h1>
      <p>{a['lead']}</p>
      <p id="inside" hidden>{a['inside']}</p>
      <section id="setup">
        <h2>{a['setup']}</h2>
        <p id="install" class="actions" hidden><button type="button">{a['install']}</button></p>
        <h3>{a['apple']}</h3>
        <ol>
          <li class="filled" hidden>{a['take']}<p class="actions"><button id="take" type="button" data-label="{a['take_button']}">{a['take_button']}</button></p></li>
          <li>{a['add']}</li>
          <li class="filled" hidden>{a['paste']}</li>
        </ol>
        <div id="missing">
          <h4>{a['missing']}</h4>
          <p>{a['elsewhere']}</p>
          <p>{a['hidden']}</p>
        </div>
        <p>{a['cat']}</p>
        <h3>{a['android']}</h3>
        <ol>
          <li>{a['menu']}</li>
          <li>{a['choose']}</li>
        </ol>
        <p>{a['kept']}</p>
      </section>
      <section>
        <h2>{a['remind']}</h2>
        <p>{a['why']}</p>
        <p class="when" hidden><label for="time">{a['time']}</label> <select id="time">{times}</select></p>
        <p class="actions"><a id="remind" href="{a['reminders']}/0800.ics">{a['remind_button']}</a></p>
        <p>{a['how']}</p>
      </section>
    </article>''',('deck.js','days.js','page.js','app.js'))

def sitemap():
    urls=['','en/']+[url for l in LANGS for url in (*(f'{d}/' for d in (SPREAD[l]['dir'],YEAR[l]['dir'],EDITOR[l]['dir'],APP[l]['dir'],ALBUM[l]['dir'],T[l]['dir'],*(p[0] for p in PAGES[l]))),*(folder(r,l) for r in rows))]
    (SITE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{HOME_URL}{u}</loc></url>\n' for u in urls)+'</urlset>\n',encoding='utf-8')

def stamp():
    """Ändert sich Programm oder Gestaltung, laden Browser alles neu statt der gespeicherten Fassung."""
    files=sorted([f'assets/{f.name}' for f in (SITE/'assets').iterdir() if f.suffix in ('.css','.js','.json')]+[f'assets/meows/{f.name}' for f in (SITE/'assets/meows').iterdir()]+[f'cards/own/{f.name}' for f in (SITE/'cards/own').iterdir()])
    version=hashlib.sha256(b''.join((SITE/f).read_bytes() for f in files)).hexdigest()[:10]
    for page in SITE.rglob('index.html'):
        text=page.read_text(encoding='utf-8')
        text=re.sub(r'(="[^"]*assets/[\w-]+\.(?:css|js))(?:\?v=\w*)?"',rf'\1?v={version}"',text)
        text=re.sub(r'<body data-base="([^"]*)"(?: data-version="\w*")?',rf'<body data-base="\1" data-version="{version}"',text)
        page.write_text(text,encoding='utf-8')

def build():
    for lang in LANGS:
        shutil.rmtree(SITE/T[lang]['dir'],ignore_errors=True) # Seiten umbenannter Karten nicht liegen lassen
        home_page(lang)
        spread_page(lang)
        year_page(lang)
        overview_page(lang)
        album_page(lang)
        for i in range(len(rows)): card_page(i,lang)
        editor_page(lang)
        app_page(lang)
        app.manifest(lang)
        app.reminders(lang,HOME_URL+('en/' if lang=='en' else ''))
        legal_pages(lang)
    sitemap()
    stamp()
