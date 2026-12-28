"""Baut Kartenbilder, Kartendaten und alle Unterseiten. Aufruf: python3 tools/build.py"""
import csv,hashlib,html,json,re,shutil
from basis import ROOT,card,rueckseite,face_icon
import majors,minors
from basis import _font,_glyphs,_cmap,_upm,SVGPathPen
from kit import COATS,OWN,TEXTURES,cat
from majors import MAJORS
from minors import MINORS
from legal import PAGES

SITE=ROOT/'site'
rows=list(csv.DictReader((ROOT/'data/cards.tsv').open(encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE))
art={f:(n,fn,None) for f,n,fn in MAJORS}|{f:(n,fn,top) for f,n,fn,top in MINORS}
assert len(rows)==78 and [r['id'] for r in rows]==list(art), 'Texte und Bilder passen nicht zusammen'
assert all(all(r.values()) for r in rows), 'Es fehlt ein Text'

for r in rows:
    num,draw,top=art[r['id']]; picture=draw()
    for lang in ('de','en'): (SITE/f'cards/{lang}/{r["id"]}.svg').write_text(card(num,r[f'{lang}_name'],picture,top),encoding='utf-8')

# Vorlagen für die eigene Katze: ohne Titel, mit umfärbbarer Hauptkatze
# Karten, auf denen eine junge Katze im Ganzen kleiner sein darf, weil sie nichts hält oder trägt
FREE={'06-liebende','19-sonne','kelche-04','kelche-07','kelche-08','kelche-09','kelche-10','schwerter-03','schwerter-04','schwerter-06','staebe-02','staebe-03','staebe-08','muenzen-07','muenzen-10'}
def with_own(coat,draw,free=False):
    saved,COATS[coat]=COATS[coat],OWN|{'free':free}
    try: picture=draw()
    finally: COATS[coat]=saved
    assert 'var(--f)' in picture, f'Hauptkatze fehlt: {coat}'
    return TEXTURES+picture
MAIN=majors.MAIN|minors.MAIN
(SITE/'cards/own').mkdir(parents=True,exist_ok=True)
assert FREE<=art.keys(), FREE-art.keys()
for r in rows:
    num,draw,top=art[r['id']]
    (SITE/f'cards/own/{r["id"]}.svg').write_text(card(num,'',with_own(MAIN[r['id']],draw,r['id'] in FREE),top,title=False),encoding='utf-8')
(SITE/'cards/own/preview.svg').write_text(card('','',with_own('calico',majors.preview,True),'<g/>',title=False),encoding='utf-8')
# Nur die Katze: umfärbbar für den Editor und als fertiges Beispiel
def alone(picture): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-136 -440 364 452">{picture}</svg>'
(SITE/'cards/own/cat.svg').write_text(alone(with_own('calico',lambda:cat('sit','calico',0,0),True)),encoding='utf-8')
(SITE/'assets/own-cat.svg').write_text(alone(cat('sit','ginger',0,0)),encoding='utf-8')
# Kartenschrift als Umrisse, damit der Name der eigenen Katze auf die Karte kann
def outline(c):
    glyph=_glyphs[_cmap[c]]; pen=SVGPathPen(_glyphs,lambda v:f'{v:.0f}'); glyph.draw(pen); return [glyph.width,pen.getCommands()]
(SITE/'assets/letters.json').write_text(json.dumps({'upm':_upm,'glyphs':{chr(c):outline(c) for c in sorted(_cmap) if c>=32}},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
(SITE/'cards/back.svg').write_text(rueckseite(),encoding='utf-8')
(SITE/'assets/favicon.svg').write_text(face_icon(),encoding='utf-8')
deck=[{'id':r['id'],**{l:[r[f'{l}_{k}'] for k in ('name','quote','meaning','detail','question')] for l in ('de','en')}} for r in rows]
(SITE/'assets/deck.js').write_text('// Erzeugt aus data/cards.tsv, nicht von Hand ändern.\nwindow.DECK = '+json.dumps(deck,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')

T={
 'de':dict(dir='karten',base='../',home='../',other_dir='en/cards',site='Katzentarot',imprint='Impressum',privacy='Datenschutz',other_lang='en',other_name='English',title='Alle 78 Karten: Katzentarot',h='Alle Karten',lead='78 Katzen, jede mit eigener Meinung. Tippe eine an, um zu hören, was sie sagt.',draw='Karte ziehen',foot='Nur zur Unterhaltung. Die Katze übernimmt keine Verantwortung.',
  groups=(('Große Arkana','Die großen Themen des Lebens.'),('Stäbe','Tatendrang, Ideen und nächtliches Rennen. Der Stab ist eine Federangel.'),('Kelche','Gefühle, Nähe und volle Milchschalen.'),('Schwerter','Gedanken, Streit und klare Worte.'),('Münzen','Alltag, Arbeit und Besitz. Vor allem Besitz.'))),
 'en':dict(dir='en/cards',base='../../',home='../',other_dir='karten',site='Cat Tarot',imprint='Legal notice',privacy='Privacy',other_lang='de',other_name='Deutsch',title='All 78 cards: Cat Tarot',h='All cards',lead='78 cats, each with an opinion of its own. Tap one to hear what it says.',draw='Draw a card',foot='For entertainment only. The cat accepts no responsibility.',
  groups=(('Major Arcana','The big themes of life.'),('Wands','Drive, ideas and running about at night. The wand is a feather toy.'),('Cups','Feelings, closeness and full bowls of milk.'),('Swords','Thoughts, arguments and plain speaking.'),('Pentacles','Daily life, work and possessions. Mostly possessions.'))),
}
EDITOR={
 'de':{'dir':'meine-katze','title':'Deine Katze als Tarotkarte: Katzentarot','h':'Deine Katze im Tarot','lead':'Stell deine Katze zusammen. Danach spielt sie auf den Karten die Hauptrolle.','noscript':'Für die eigene Katze braucht diese Seite JavaScript.','preview':'Vorschau deiner Katze',
  'coat':'Fell','coats':dict(ginger='Rot',cream='Creme',brown='Braun',grey='Grau',black='Schwarz',white='Weiß'),
  'pattern':'Muster','patterns':dict(plain='Einfarbig',bib='Weiße Brust',tabby='Getigert',tabbybib='Getigert mit Weiß',spotted='Getupft',marbled='Gestromt',patches='Gescheckt',calico='Dreifarbig',tortie='Schildpatt',mask='Dunkles Gesicht'),
  'hair':'Felllänge','hairs':dict(short='Kurzhaar',long='Langhaar'),'age':'Alter','ages':dict(adult='Erwachsen',kitten='Kätzchen'),
  'eyes':'Augen','eye':dict(green='Grün',yellow='Gelb',copper='Kupfer',blue='Blau',odd='Zwei Farben'),
  'name':'Name','draw':'Karte ziehen','draw-named':'Mit {name} ziehen','clear':'Katze löschen','cleared':'Deine Katze ist gelöscht.','blocked':'Dein Browser erlaubt das Speichern nicht. Deine Katze kann deshalb nicht auf die Karten.','failed':'Die Vorschau lädt gerade nicht. Prüf deine Internetverbindung und wähle noch einmal.','hint':'Deine Katze wird nur in diesem Browser gespeichert. Wenn du eine Karte teilst, stehen Aussehen und Name im Link.'},
 'en':{'dir':'en/my-cat','title':'Your cat as a tarot card: Cat Tarot','h':'Your cat in the tarot','lead':'Put your cat together. It will then play the leading role on the cards.','noscript':'This page needs JavaScript to create your cat.','preview':'Preview of your cat',
  'coat':'Coat','coats':dict(ginger='Ginger',cream='Cream',brown='Brown',grey='Grey',black='Black',white='White'),
  'pattern':'Pattern','patterns':dict(plain='Plain',bib='White chest',tabby='Tabby',tabbybib='Tabby and white',spotted='Spotted',marbled='Marbled',patches='Patches',calico='Calico',tortie='Tortoise&shy;shell',mask='Dark face'),
  'hair':'Coat length','hairs':dict(short='Short',long='Long'),'age':'Age','ages':dict(adult='Adult',kitten='Kitten'),
  'eyes':'Eyes','eye':dict(green='Green',yellow='Yellow',copper='Copper',blue='Blue',odd='Two colours'),
  'name':'Name','draw':'Draw a card','draw-named':'Draw with {name}','clear':'Delete cat','cleared':'Your cat has been deleted.','blocked':'Your browser does not allow saving, so your cat cannot appear on the cards.','failed':'The preview is not loading. Check your internet connection and choose again.','hint':'Your cat is stored in this browser only. If you share a card, its looks and name are part of the link.'},
}
def write(lang,path,other,title,description,main,scripts=(),data='',nav=None):
    """Schreibt eine Unterseite mit gemeinsamem Kopf und Fuß."""
    t=T[lang]; base='../'*(path.count('/')+1); home=base+('en/' if lang=='en' else '')
    de,en=(path,other) if lang=='de' else (other,path)
    scripts=''.join(f'<script src="{base}assets/{s}" defer></script>\n  ' for s in scripts)
    out=SITE/path; out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{description}">
  <link rel="alternate" hreflang="de" href="https://schwarzf.github.io/katzentarot/{de}/">
  <link rel="alternate" hreflang="en" href="https://schwarzf.github.io/katzentarot/{en}/">
  <link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
  <script>try{{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
  <link rel="stylesheet" href="{base}assets/style.css">
  {scripts}<script src="{base}assets/app.js" defer></script>
</head>
<body data-base="{base}"{data}>
  <header>
    <a class="nav" href="{nav[0] if nav else home}">{nav[1] if nav else t['draw']}</a>
    <a href="{base}{other}/" lang="{t['other_lang']}" hreflang="{t['other_lang']}">{t['other_name']}</a>
    <button id="theme" type="button" hidden></button>
  </header>
  <main>
{main}
  </main>
  <footer><p>{t['foot']}</p><p><a href="{base}{PAGES[lang][0][0]}/">{t['imprint']}</a> <a href="{base}{PAGES[lang][1][0]}/">{t['privacy']}</a></p></footer>
</body>
</html>
''',encoding='utf-8')

# Eine Seite je Karte
UMLAUTS=str.maketrans({'ä':'ae','ö':'oe','ü':'ue','ß':'ss'})
def slug(name): return name.lower().translate(UMLAUTS).replace(' ','-')
def folder(r,lang): return f"{T[lang]['dir']}/{slug(r[lang+'_name'])}"
CARD={
 'de':dict(title='{} im Tarot: Bedeutung der Karte',about='{} im Tarot: {} Mit Bild, Deutung und Katzenspruch.',detail='Bedeutung',question='Frage an dich',major='Große Arkana, Karte {}',minor='Kleine Arkana, Farbe {}',share='Karte teilen',own=('Deine Katze auf den Karten','Wähle Fell, Muster, Alter, Augen und Namen. Danach spielt sie die Hauptrolle.','Katze gestalten'),all='Alle Karten',nav='Weitere Karten',alt='Tarotkarte {}'),
 'en':dict(title='{} tarot card meaning',about='{} in the tarot: {} With picture, meaning and a word from the cat.',detail='Meaning',question='A question for you',major='Major Arcana, card {}',minor='Minor Arcana, suit of {}',share='Share card',own=('Your cat on the cards','Choose its coat, pattern, age, eyes and name. It will then play the leading role.','Create your cat'),all='All cards',nav='More cards',alt='Tarot card {}'),
}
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
def card_page(i,lang):
    r,t,c=rows[i],T[lang],CARD[lang]; other='en' if lang=='de' else 'de'
    text={k:html.escape(r[f'{lang}_{k}']) for k in ('name','quote','meaning','detail','question')}
    suit=r['id'].split('-')[0]; place=c['major'].format(art[r['id']][0]) if suit.isdigit() else c['minor'].format(t['groups'][KEYS.index(suit)][0])
    before,after=(rows[(i+d)%len(rows)] for d in (-1,1)); opening,closing='„“' if lang=='de' else '“”'
    base='../'*(folder(r,lang).count('/')+1)
    write(lang,folder(r,lang),folder(r,other),f"{c['title'].format(text['name'])} | {t['site']}",c['about'].format(text['name'],text['meaning']),f'''    <article class="reading" data-card="{r['id']}" data-name="{text['name']}">
      <div class="card"><img src="{base}cards/{lang}/{r['id']}.svg" alt="{c['alt'].format(text['name'])}" width="700" height="1200"></div>
      <div class="text">
        <h1>{text['name']}</h1>
        <p class="place">{place}</p>
        <blockquote>{opening}{text['quote']}{closing}</blockquote>
        <p class="meaning">{text['meaning']}</p>
        <p class="actions"><button id="share" type="button" data-label="{c['share']}" hidden>{c['share']}</button></p>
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
    </nav>''',('cat.js',))

# Drei Karten ziehen. Die Zusammenfassung richtet sich danach, welche Gruppe überwiegt.
SPREAD={
 'de':dict(dir='drei-karten',title='Drei Karten ziehen: Tarot-Legung mit Katzen',about='Zieh drei Tarotkarten für Vergangenheit, Gegenwart und Zukunft. Kostenlos, ohne Anmeldung und mit Katzen.',h='Drei Karten ziehen',lead='Dreh die Karten um. In welcher Reihenfolge, entscheidest du.',modes=('Legung','Eine Karte','Drei Karten'),noscript='Zum Kartenziehen braucht diese Seite JavaScript.',
  spots=(('Vergangenheit','Was hinter dir liegt'),('Gegenwart','Was gerade wichtig ist'),('Zukunft','Wohin es gehen kann')),turn='{}: Karte umdrehen',more='Mehr zu dieser Karte',sum='Alle drei zusammen',share='Karten teilen',again='Neu mischen',
  together=dict(major='Die großen Arkana überwiegen. Es geht um ein größeres Thema in deinem Leben, nicht nur um den heutigen Tag.',staebe='Die Stäbe überwiegen. Energie und Ideen sind genug da. Such dir eine aus und fang damit an.',kelche='Die Kelche überwiegen. Im Mittelpunkt stehen Gefühle und die Menschen, die dir nah sind.',schwerter='Die Schwerter überwiegen. Vieles spielt sich gerade im Kopf ab. Ein offenes Gespräch bringt mehr als weiteres Grübeln.',muenzen='Die Münzen überwiegen. Es geht um Alltag, Arbeit und Besitz. Kleine, praktische Schritte helfen am meisten.',mixed='Drei verschiedene Bereiche, und keiner überwiegt. Fang mit der Karte an, die dich am meisten anspricht.')),
 'en':dict(dir='en/three-cards',title='Draw three cards: tarot spread with cats',about='Draw three tarot cards for past, present and future. Free, no sign-up, and with cats.',h='Draw three cards',lead='Turn the cards over. The order is up to you.',modes=('Spread','One card','Three cards'),noscript='This page needs JavaScript to draw cards.',
  spots=(('Past','What brought you here'),('Present','What matters right now'),('Future','Where it may lead')),turn='{}: turn over the card',more='More about this card',sum='All three together',share='Share cards',again='Shuffle again',
  together=dict(major='The Major Arcana dominate. This is about a bigger theme in your life, not just about today.',staebe='The Wands dominate. There is plenty of energy and no shortage of ideas. Pick one and start.',kelche='The Cups dominate. Feelings and the people close to you are at the centre.',schwerter='The Swords dominate. A lot is going on in your head. An open conversation will do more than further brooding.',muenzen='The Pentacles dominate. This is about daily life, work and possessions. Small, practical steps help most.',mixed='Three different areas, and none of them dominates. Start with the card that speaks to you most.')),
}
def spread_page(lang):
    x=SPREAD[lang]; base='../'*(x['dir'].count('/')+1); label,one,three=x['modes']
    spots=''.join(f'''
        <div class="spot">
          <p class="spot-name">{name}</p>
          <button class="pick" type="button" aria-label="{x['turn'].format(name)}"><img src="{base}cards/back.svg" alt="" width="700" height="1200"></button>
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
    write(lang,x['dir'],SPREAD['en' if lang=='de' else 'de']['dir'],f"{x['title']} | {T[lang]['site']}",x['about'],f'''    <h1>{x['h']}</h1>
    <p class="lead">{x['lead']}</p>
    <nav class="modes" aria-label="{label}"><a href="../">{one}</a><a href="./" aria-current="page">{three}</a></nav>
    <noscript><p>{x['noscript']}</p></noscript>
    <script>var early=[];function keepEarly(e){{var p=e.target.closest('.pick');if(p&&early.indexOf(p)<0)early.push(p)}}addEventListener('click',keepEarly)</script>
    <div id="spread">
      <div class="trio">{spots}
      </div>
      <div class="readings" aria-live="polite">{texts}
      </div>
      <section class="sum"{data} hidden>
        <h2>{x['sum']}</h2>
        <p></p>
      </section>
      <p class="actions" hidden><button id="share" type="button" data-label="{x['share']}">{x['share']}</button> <button id="again" type="button">{x['again']}</button></p>
    </div>
    <p class="sound"><button id="sound" type="button" hidden></button></p>
{own_panel(base,lang)}''',('deck.js','cat.js','sound.js'),nav=(f"{base}{T[lang]['dir']}/",T[lang]['h']))
for lang in T: spread_page(lang)

# Sammelalbum über der Übersicht. Das Programm blendet es ein und trägt den Stand ein.
ALBUM={
 'de':dict(h='Dein Album',empty='Noch ist es leer. Jeden Tag kommt deine Karte des Tages dazu, und keine wiederholt sich. Nach 78 Karten ist es voll.',progress='Gesammelte Karten',start='Karte des Tages ziehen',praise='Erfolg teilen',yes='Album übernehmen',no='Nicht übernehmen',close='Schließen',
  summary='Album sichern oder übertragen',about='Dein Album liegt nur in diesem Browser. Manche Browser löschen es, wenn du länger nicht hier warst. Mit dem Sicherungslink holst du es zurück oder nimmst es auf ein anderes Gerät mit. Er enthält deine Karten und ihr Datum.',save='Sicherungslink teilen',paste='Sicherungslink einfügen',open='Album übernehmen',erase='Album löschen',sure='Wirklich löschen? Ohne Sicherungslink lässt sich dein Album nicht zurückholen.',erase_yes='Endgültig löschen',erase_no='Behalten'),
 'en':dict(h='Your album',empty='It is still empty. Your card of the day is added every day, and none is repeated. After 78 cards it is full.',progress='Cards collected',start='Draw the card of the day',praise='Share your success',yes='Add album',no='Don’t add',close='Close',
  summary='Back up or move your album',about='Your album is kept in this browser only. Some browsers delete it if you have not been here for a while. The backup link lets you restore it or take it to another device. It contains your cards and their dates.',save='Share backup link',paste='Paste backup link',open='Add album',erase='Delete album',sure='Really delete it? Without a backup link your album cannot be restored.',erase_yes='Delete for good',erase_no='Keep it'),
}
def album_box(lang):
    a=ALBUM[lang]
    return f'''
    <section id="album" aria-labelledby="album-title" hidden>
      <h2 id="album-title" tabindex="-1">{a['h']}</h2>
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
      <p class="actions"><a class="start" href="{T[lang]['home']}">{a['start']}</a> <button id="praise" type="button" data-label="{a['praise']}" hidden>{a['praise']}</button></p>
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
        <p class="hint" role="status"></p>
        <div class="filled">
          <p class="actions"><button id="erase" type="button">{a['erase']}</button></p>
          <div id="sure" hidden>
            <p>{a['sure']}</p>
            <p class="actions"><button id="erase-no" type="button">{a['erase_no']}</button> <button id="erase-yes" type="button">{a['erase_yes']}</button></p>
          </div>
        </div>
      </details>
    </section>'''

KEYS=(None,'staebe','kelche','schwerter','muenzen')
for lang,t in T.items():
    shutil.rmtree(SITE/t['dir'],ignore_errors=True) # Seiten umbenannter Karten nicht liegen lassen
    for i in range(len(rows)): card_page(i,lang)
    sections=''
    for key,(name,about) in zip(KEYS,t['groups']):
        items=''.join(f'''
        <li data-id="{r['id']}"><a href="{slug(r[lang+'_name'])}/"><img src="{t['base']}cards/{lang}/{r['id']}.svg" alt="" width="700" height="1200" loading="lazy"><span>{html.escape(r[lang+'_name'])}</span></a></li>''' for r in rows if (r['id'].split('-')[0] if not r['id'][0].isdigit() else None)==key)
        sections+=f'''
    <section class="suit">
      <h2>{name}</h2>
      <p>{about}</p>
      <ul class="cards">{items}
      </ul>
    </section>'''
    write(lang,t['dir'],t['other_dir'],t['title'],t['lead'],f"""    <h1>{t['h']}</h1>
    <p class="lead">{t['lead']}</p>{album_box(lang)}{sections}""",('deck.js','days.js'))
    for path,body,other in PAGES[lang]:
        name=body[4:body.index('</h1>')]
        write(lang,path,other,f"{name}: {t['site']}",f"{name}: {t['site']}",f'    <article class="prose">\n{body}\n    </article>')
    e=EDITOR[lang]; choice=lambda key,options: f'''
        <fieldset class="{key}">
          <legend>{e[key]}</legend>
          <div class="options">'''+''.join(f'''
            <label><input type="radio" name="{key}" value="{v}"><span>{label}</span></label>''' for v,label in options.items())+'''
          </div>
        </fieldset>'''
    data=''.join(f' data-{k}="{html.escape(e[k])}"' for k in ('draw','draw-named','cleared','blocked','failed'))
    write(lang,e['dir'],EDITOR['en' if lang=='de' else 'de']['dir'],e['title'],e['lead'],f'''    <h1>{e['h']}</h1>
    <p class="lead">{e['lead']}</p>
    <noscript><p>{e['noscript']}</p></noscript>
    <div class="studio" hidden>
      <div class="stage"><img id="preview" src="{t['base']}cards/back.svg" alt="{e['preview']}" width="700" height="1200"></div>
      <form id="editor" action="../" method="get">{choice('coat',e['coats'])}{choice('pattern',e['patterns'])}{choice('hair',e['hairs'])}{choice('age',e['ages'])}{choice('eyes',e['eye'])}
        <label class="name" for="name">{e['name']}</label>
        <input type="text" id="name" name="name" maxlength="16" autocomplete="off" spellcheck="false">
        <p class="actions"><button type="submit">{e['draw']}</button> <button type="button" id="clear" hidden>{e['clear']}</button></p>
        <p class="hint" id="status" role="status"></p>
        <p class="hint">{e['hint']}</p>
      </form>
    </div>''',('cat.js','editor.js'),data)
urls=['','en/']+[f'{d}/' for l in T for d in (SPREAD[l]['dir'],EDITOR[l]['dir'],T[l]['dir'],*(p[0] for p in PAGES[l]),*(folder(r,l) for r in rows))]
(SITE/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>https://schwarzf.github.io/katzentarot/{u}</loc></url>\n' for u in urls)+'</urlset>\n',encoding='utf-8')
# Stempel: Ändert sich Programm oder Gestaltung, laden Browser alles neu statt der gespeicherten Fassung.
files=sorted([f'assets/{f.name}' for f in (SITE/'assets').iterdir() if f.suffix in ('.css','.js','.json')]+[f'assets/meows/{f.name}' for f in (SITE/'assets/meows').iterdir()]+[f'cards/own/{f.name}' for f in (SITE/'cards/own').iterdir()])
version=hashlib.sha256(b''.join((SITE/f).read_bytes() for f in files)).hexdigest()[:10]
for page in SITE.rglob('index.html'):
    text=page.read_text(encoding='utf-8')
    text=re.sub(r'(="[^"]*assets/[\w-]+\.(?:css|js))(?:\?v=\w*)?"',rf'\1?v={version}"',text)
    text=re.sub(r'<body data-base="([^"]*)"(?: data-version="\w*")?',rf'<body data-base="\1" data-version="{version}"',text)
    page.write_text(text,encoding='utf-8')
print(f'{len(rows)} Karten in 2 Sprachen gebaut')
