"""Vorlagen aller Seiten. Den Rahmen liefert layout.py, die Texte stehen in texts/ und data/."""
import datetime,hashlib,html,re,shutil
import app,legal,memorial,quiz
from deck import SITE,cards,ids,art,slug
from layout import HOME_URL,KEYS,EARLY,SOUND,up,write,folder,folders,facedown,open_card,drawing,choice,modes,more,invite,sharing,own_panel
from texts import LANGS,LANGUAGE,T,HOME,CARD,SPREAD,YEAR,ALBUM,EDITOR,APP,QUIZ,MEMORIAL,LABELS

# So soll Google die Website nennen. Das zählt nur auf der Startseite der Domain.
SITE_NAME={'@type':'WebSite','name':T['de']['site'],'alternateName':['Felinopia',*(T[l]['site'] for l in LANGS if l!='de')],'url':HOME_URL}

def intro(base,lang):
    """Kurzer Text über das Tarot, auch für alle, die über eine Suche kommen"""
    heading,paragraphs=HOME[lang]['intro']
    links=dict(cards=f"{base}{T[lang]['dir']}/",three=f"{base}{SPREAD[lang]['layouts'][0]['dir']}/")
    return f'''    <section class="intro">
      <h2>{heading}</h2>
'''+'\n'.join(f'      <p>{p.format(**links)}</p>' for p in paragraphs)+'\n    </section>'

def home_page(lang):
    x=HOME[lang]; path=LANGUAGE[lang]['home']; base=up(path)
    album_dir=ALBUM[lang]['dir'].removeprefix(path)+'/'
    picks='\n'.join(f'''        {facedown(base,x['turn'].format(i))}''' for i in range(1,5))
    write(lang,{l:LANGUAGE[l]['home'] for l in LANGS},x['title'],x['about'],f'''    <h1>{x['h']}</h1>
    <p class="lead">{x['lead']}</p>
    {modes(lang,path)}
    <noscript><p>{x['noscript']}</p></noscript>
    {EARLY}
    <p id="prompt" hidden><span></span> <button class="today" type="button" hidden>{x['today']}</button></p>
    <div id="deck" role="group" aria-label="{x['deck']}">
{picks}
    </div>
    <section id="reading" class="reading" hidden>
      {open_card(base)}
      <div class="text">
        <p class="day" hidden></p>
        <h2 tabindex="-1"></h2>
        <blockquote></blockquote>
        <p class="meaning"></p>
        <p class="actions"><button id="share" type="button" data-label="{x['share']}">{x['share']}</button> <button id="again" type="button">{x['again']}</button> <button class="today" type="button" hidden>{x['today']}</button></p>{sharing(lang,base)}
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
{own_panel(base,lang)}{more(base,lang)}
{intro(base,lang)}''',drawing('years.js','notes.js','home.js'),linked=SITE_NAME if not path else None)

def trail(lang,key):
    """Weg zur Karte: Startseite, Übersicht, Karte. Suchmaschinen zeigen ihn statt der Adresse."""
    steps=((T[lang]['site'],LANGUAGE[lang]['home']),(T[lang]['h'],T[lang]['dir']+'/'),(cards[lang][key]['name'],folder(key,lang)))
    return {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':n,'name':name,'item':HOME_URL+path} for n,(name,path) in enumerate(steps,1)]}

def card_page(i,lang):
    key,t,c=ids[i],T[lang],CARD[lang]; path=folder(key,lang); base=up(path)
    text={k:html.escape(v) for k,v in cards[lang][key].items()}
    suit=key.split('-')[0]; place=c['major'].format(art[key][0]) if suit.isdigit() else c['minor'].format(t['groups'][KEYS.index(suit)][0])
    before,after=(cards[lang][ids[(i+d)%len(ids)]]['name'] for d in (-1,1)); opening,closing=(LABELS[lang]['draw'][k] for k in ('open','close'))
    write(lang,{l:folder(key,l) for l in LANGS},f"{c['title'].format(text['name'])} | {t['site']}",c['about'].format(text['name'],text['meaning']),f'''    <article class="reading" data-card="{key}" data-name="{text['name']}">
      <div class="card"><img src="{base}cards/{lang}/{key}.svg" alt="{c['alt'].format(text['name'])}" width="700" height="1200"></div>
      <div class="text">
        <h1>{text['name']}</h1>
        <p class="place">{place}</p>
        <blockquote>{opening}{text['quote']}{closing}</blockquote>
        <p class="meaning">{text['meaning']}</p>
        <p class="actions"><button id="share" type="button" data-label="{c['share']}" hidden>{c['share']}</button></p>{sharing(lang,base)}
        <h2>{c['detail']}</h2>
        <p>{text['detail']}</p>
        <h2>{c['question']}</h2>
        <p>{text['question']}</p>
      </div>
    </article>
{own_panel(base,lang)}
    <nav class="pages" aria-label="{c['nav']}">
      <a href="../{slug(before)}/" rel="prev">{html.escape(before)}</a>
      <a href="../">{c['all']}</a>
      <a href="../{slug(after)}/" rel="next">{html.escape(after)}</a>
    </nav>''',('cat.js','page.js','picture.js','share.js','card.js'),preview=key,linked=trail(lang,key))

# Art eines Platzes: welche eigene Katze dort steht, ob er ihren Namen trägt und welcher Text zur Karte passt
SPOTS={'own':(' data-owner="0"','detail'),'you':('','detail'),'cat':(' data-owner="0" data-named','cat'),'second':(' data-owner="1" data-named','cat'),'both':('','both')}
def spread_page(lang,number):
    s=SPREAD[lang]; x=s['layouts'][number]; path=x['dir']+'/'; base=up(path); is_cross=x.get('shape')=='cross'
    spots=[f'''
        <div class="spot"{SPOTS[kind][0]}>
          <p class="spot-name">{name}</p>
          {facedown(base,s['turn'].format(name))}
        </div>''' for kind,name,_ in x['spots']]
    # Beim Kreuz ist wenig Platz: kleines Bild neben kurzem Text
    small='''
          <img class="front" alt="" width="700" height="1200">''' if is_cross else ''
    texts=''.join(f'''
        <section hidden>{small}
          <p class="place"><span>{name}</span>: {about}</p>
          <h2 tabindex="-1"></h2>
          <blockquote></blockquote>
          <p class="{'meaning' if is_cross else SPOTS[kind][1]}"></p>
          <p><a class="more" href="../">{s['more']}</a></p>
        </section>''' for kind,name,about in x['spots'])
    laid=f'''<div class="crossing">
      <div class="cross">{''.join(spots[:6])}
      </div>
      <div class="staff">{''.join(spots[6:])}
      </div>
      </div>''' if is_cross else f'''<div class="trio">{''.join(spots)}
      </div>'''
    data=''.join(f' data-{k}="{html.escape(v)}"' for k,v in x['together'].items())
    vet=f'''
        <p class="hint">{x['vet']}</p>''' if 'vet' in x else ''
    panels='\n'.join(own_panel(base,lang,slot) for slot in ((0,1) if any(kind=='second' for kind,_,_ in x['spots']) else (0,)))
    write(lang,{l:SPREAD[l]['layouts'][number]['dir']+'/' for l in LANGS},f"{x['title']} | {T[lang]['site']}",x['about'],f'''    <h1>{x['h']}</h1>
    <p class="lead">{x['lead']}</p>
    {modes(lang,path)}
    <noscript><p>{s['noscript']}</p></noscript>
    {EARLY}
    <div id="spread">
      {laid}
      <div class="readings{' many' if is_cross else ''}" aria-live="polite">{texts}
      </div>
      <section class="sum"{data} hidden>
        <h2>{x['sum']}</h2>
        <p></p>{vet}
      </section>
      <p class="actions" hidden><button id="share" type="button" data-label="{s['share']}">{s['share']}</button> <button id="again" type="button">{s['again']}</button></p>{sharing(lang,base)}
    </div>
    {SOUND}
{panels}{more(base,lang,path)}''',drawing('spread.js'))

def year_page(lang):
    y,x=YEAR[lang],HOME[lang]; path=y['dir']+'/'; base=up(path); album_url=f"{base}{ALBUM[lang]['dir']}/"
    picks=''.join(f'''
      {facedown(base,x['turn'].format(i))}''' for i in range(1,5))
    write(lang,folders(YEAR),f"{y['title']} | {T[lang]['site']}",y['about'],f'''    <h1>{y['h']}</h1>
    <p class="lead">{y['lead']}</p>
    <noscript><p>{x['noscript']}</p></noscript>
    {EARLY}
    <p id="prompt" hidden>{y['prompt']}</p>
    <div id="deck" role="group" aria-label="{x['deck']}">{picks}
    </div>
    <section id="reading" class="reading" hidden>
      {open_card(base)}
      <div class="text">
        <h2 tabindex="-1"></h2>
        <blockquote></blockquote>
        <p class="actions"><button id="share" type="button" data-label="{x['share']}">{x['share']}</button> <a href="{album_url}">{y['to_album']}</a></p>{sharing(lang,base)}
        <p class="unsaved" hidden>{y['unsaved']}</p>
        <h3>{x['detail']}</h3>
        <p class="detail"></p>
        <h3>{y['question']}</h3>
        <p class="question"></p>
      </div>
    </section>
    {SOUND}
{own_panel(base,lang)}{more(base,lang,path)}''',drawing('years.js','year.js'))

def groups(lang,base,hidden=''):
    """Alle Karten nach Gruppen. Im Album sind sie versteckt, bis man sie hat."""
    t=T[lang]; sections=''
    for key,(name,about) in zip(KEYS,t['groups']):
        items=''.join(f'''
        <li data-id="{card}"{hidden}><a href="{base}{folder(card,lang)}"><img src="{base}cards/{lang}/{card}.svg" alt="" width="700" height="1200" loading="lazy"><span>{html.escape(cards[lang][card]['name'])}</span></a></li>''' for card in ids if (None if card[0].isdigit() else card.split('-')[0])==key)
        sections+=f'''
    <section class="suit"{f' data-suit="{key or "major"}"' if hidden else ''}{hidden}>
      <h2>{name}</h2>
      <p>{about}</p>
      <ul class="cards">{items}
      </ul>
    </section>'''
    return sections

def album_page(lang):
    a=ALBUM[lang]; path=a['dir']+'/'; base=up(path)
    write(lang,folders(ALBUM),a['title'],a['lead'],f'''    <h1 tabindex="-1">{a['h']}</h1>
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
          <p id="private">{a['private']}</p>
          <p id="too-long">{a['too_long']}</p>
          <p class="actions"><button id="save" type="button" data-label="{a['save']}">{a['save']}</button> <button id="save-file" type="button">{a['save_file']}</button></p>
        </div>
        <h2>{a['load']}</h2>
        <form id="open">
          <label for="paste">{a['paste']}</label>
          <input type="text" id="paste" autocomplete="off" autocapitalize="off" spellcheck="false">
          <p class="actions"><button type="submit">{a['open']}</button></p>
        </form>
        <p class="actions"><label class="file"><input type="file" id="open-file" accept=".txt,text/plain"><span>{a['open_file']}</span></label></p>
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
    </section>''',('deck.js','days.js','years.js','notes.js','page.js','backup.js','rewards.js','album.js','diary.js','safe.js'),counted=False)

def overview_page(lang):
    t=T[lang]; path=t['dir']+'/'; base=up(path)
    write(lang,folders(T),t['title'],t['about'],f"""    <h1>{t['h']}</h1>
    <p class="lead">{t['lead']}</p>{groups(lang,base).replace(f'href="{base}{path}','href="')}""",('page.js','overview.js'))

def legal_pages(lang):
    for number,texts in enumerate((legal.IMPRINT,legal.PRIVACY)):
        body,t=texts[lang],T[lang]; name=body[4:body.index('</h1>')]
        write(lang,{l:LANGUAGE[l]['legal'][number]+'/' for l in LANGS},f"{name}: {t['site']}",f"{name}: {t['site']}",f'    <article class="prose">\n{body}\n    </article>')

def editor_page(lang):
    e=EDITOR[lang]; path=e['dir']+'/'; base=up(path)
    extras=f'''
        <fieldset class="extras" id="extras">
          <legend>{e['extras']}</legend>
          <p>{e['extras_about']}</p>
          <div class="options">'''+''.join(f'''
            <label><input type="checkbox" name="{key}" value="on"><span>{name} <small>{e['from'].format(n)}</small></span></label>''' for key,(name,n) in e['extra'].items())+'''
          </div>
        </fieldset>'''
    data=''.join(f' data-{k}="{html.escape(e[k])}"' for k in ('draw','draw-named','draw-both','cleared','blocked','failed'))
    write(lang,folders(EDITOR),e['title'],e['lead'],f'''    <h1>{e['h']}</h1>
    <p class="lead">{e['lead']}</p>
    <noscript><p>{e['noscript']}</p></noscript>
    <nav class="modes which" id="which" aria-label="{e['which']}" hidden><a href="#1">{e['first']}</a><a href="#2">{e['second']}</a></nav>
    <div class="studio" hidden>
      <div class="stage"><img id="preview" src="{base}cards/back.svg" alt="{e['preview']}" width="700" height="1200"></div>
      <form id="editor" action="../" data-both="{base}{next(x['dir'] for x in SPREAD[lang]['layouts'] if any(kind=='second' for kind,_,_ in x['spots']))}/" method="get">{choice(lang,'coat','coats')}{choice(lang,'pattern','patterns')}{choice(lang,'hair','hairs')}{choice(lang,'age','ages')}{choice(lang,'eyes','eye')}{extras}
        <label class="name" for="name">{e['name']}</label>
        <input type="text" id="name" name="name" maxlength="16" autocomplete="off" spellcheck="false">
        <p class="actions"><button type="submit">{e['draw']}</button> <button type="button" id="clear" hidden>{e['clear']}</button></p>
        <p class="hint" id="status" role="status"></p>
        <p class="hint">{e['hint']}</p>
      </form>
    </div>
    <p class="remember">{e['remember'][0]} <a href="{base}{MEMORIAL[lang]['dir']}/">{e['remember'][1]}</a></p>''',('deck.js','cat.js','days.js','page.js','rewards.js','chooser.js','editor.js'),data)

def app_page(lang):
    a=APP[lang]
    times=''.join(f'<option value="{t}"{" selected" if t=="0800" else ""}>{a["clock"].format(f"{int(t[:2])}:{t[2:]}")}</option>' for t in app.TIMES)
    write(lang,folders(APP),f"{a['title']} | {T[lang]['site']}" if T[lang]['site'] not in a['title'] else a['title'],a['about'],f'''    <article class="prose guide">
      <h1>{a['h']}</h1>
      <p>{a['lead']}</p>
      <p id="inside" hidden>{a['inside']}</p>
      <section id="setup">
        <h2>{a['setup']}</h2>
        <p id="install" class="actions" hidden><button type="button">{a['install']}</button></p>
        <h3>{a['apple']}</h3>
        <ol>
          <li class="filled" id="by-link" hidden>{a['take']}<p class="actions"><button id="take" type="button" data-label="{a['take_button']}">{a['take_button']}</button></p></li>
          <li class="filled" id="by-file" hidden>{a['take_file']}<p class="actions"><button id="take-file" type="button">{ALBUM[lang]['save_file']}</button></p></li>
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
    </article>''',('deck.js','days.js','years.js','notes.js','page.js','backup.js','app.js'))

def content(text):
    """Das, was Besucher auf einer Seite lesen, ohne Rahmen und Fassung der Dateien"""
    return re.findall(r'<title>.*?</title>|<meta name="description"[^>]*>|<main>.*</main>',re.sub(r'\?v=\w+','',text),re.S)

def pages_now(): return {f.parent.relative_to(SITE).as_posix()+'/' if f.parent!=SITE else '':content(f.read_text(encoding='utf-8')) for f in SITE.rglob('index.html')}

def sitemap(before):
    """Nennt jede Seite und den Zeitpunkt, zu dem sich ihr Inhalt zuletzt geändert hat. Die Uhrzeit zählt, damit indexnow.py auch die zweite Änderung eines Tages bemerkt. before: Inhalte vor dem Bauen"""
    old=SITE/'sitemap.xml'; known=dict(re.findall(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>',old.read_text(encoding='utf-8'))) if old.exists() else {}
    now,moment=pages_now(),datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
    def changed(url): return known.get(HOME_URL+url,moment) if before.get(url)==now[url] else moment
    urls=[LANGUAGE[l]['home'] for l in LANGS]+[url for l in LANGS for url in (*(f'{d}/' for d in (*(x['dir'] for x in SPREAD[l]['layouts']),YEAR[l]['dir'],QUIZ[l]['dir'],MEMORIAL[l]['dir'],EDITOR[l]['dir'],APP[l]['dir'],ALBUM[l]['dir'],T[l]['dir'],*LANGUAGE[l]['legal'])),*(folder(key,l) for key in ids))]
    (SITE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{HOME_URL}{u}</loc><lastmod>{changed(u)}</lastmod></url>\n' for u in urls)+'</urlset>\n',encoding='utf-8')

def robots():
    (SITE/'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {HOME_URL}sitemap.xml\n',encoding='utf-8')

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
    before=pages_now()
    for lang in LANGS:
        shutil.rmtree(SITE/T[lang]['dir'],ignore_errors=True) # Seiten umbenannter Karten nicht liegen lassen
        home_page(lang)
        for number in range(len(SPREAD[lang]['layouts'])): spread_page(lang,number)
        year_page(lang)
        quiz.page(lang)
        overview_page(lang)
        album_page(lang)
        for i in range(len(ids)): card_page(i,lang)
        editor_page(lang)
        memorial.page(lang)
        app_page(lang)
        app.manifest(lang)
        app.reminders(lang,HOME_URL+LANGUAGE[lang]['home'])
        legal_pages(lang)
    sitemap(before)
    robots()
    stamp()
