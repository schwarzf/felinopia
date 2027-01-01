"""Rahmen und wiederkehrende Bausteine aller Seiten."""
import html,json,re
from address import HOME_URL
from colours import DARK,LIGHT
from deck import SITE,cards,slug
from icons import icon
from legal import O as OPERATOR
from scripts import ordered
from texts import LANGS,LANGUAGE,T,MENU,CHOICE,CARD,SHARE,ALBUM,EDITOR,APP,DIARY

NAME='Felinopia' # So heißt die Website in Suchergebnissen und Vorschauen.
KEYS=(None,'staebe','kelche','schwerter','muenzen') # Reihenfolge der Gruppen in T, None steht für die großen Arkana
def up(path): return '../'*path.count('/')

def treat(lang,base):
    """Trinkgeld über Ko-fi: ein einfacher Link mit einer Katze, der nichts von dort lädt"""
    text=T[lang]["treat"].replace('Ko-fi','Ko-&#8288;fi') # kein Umbruch im Namen
    return f'<p class="treat"><a href="{OPERATOR["kofi"]}" target="_blank" rel="noopener noreferrer"><img src="{base}assets/treat-cat.svg" alt="" width="224" height="222"><span>{text}</span></a></p>'

def menu(lang,path):
    """Hauptmenü, auf Handys am unteren Rand (style.css). Markiert ist die Seite selbst oder der Bereich, zu dem sie gehört."""
    t,m=T[lang],MENU[lang]; home,diary,overview=LANGUAGE[lang]['home'],DIARY[lang]['dir']+'/',t['dir']+'/'
    choices=[target for _,pages in CHOICE[lang]['groups'] for target,_,_ in pages]
    area=home if path in choices else next((start for start in (diary,overview) if path.startswith(start)),path)
    links=''.join(f'''<a href="{up(path)+target or './'}"{f' aria-current="{"page" if target==path else "true"}"' if target==area else ''}>{icon(key)}<span>{name}</span></a>'''
        for key,target,name in (('draw',home,m['draw']),('diary',diary,DIARY[lang]['h']),('cards',overview,m['cards']),('album',ALBUM[lang]['dir']+'/',ALBUM[lang]['nav']),('cat',EDITOR[lang]['dir']+'/',m['cat'])))
    return f'<nav class="menu" aria-label="{t["menu"]}">{links}</nav>'

def folders(texts):
    """Adresse einer Seite in jeder Sprache"""
    return {lang:texts[lang]['dir']+'/' for lang in LANGS}

def languages(lang,paths):
    """Auswahl der Sprache. Sie klappt auch ohne JavaScript auf."""
    base,own=up(paths[lang]),LANGUAGE[lang]
    links=''.join(f'''<a href="{base+paths[l] or './'}" lang="{LANGUAGE[l]['tag']}" hreflang="{LANGUAGE[l]['tag']}">{LANGUAGE[l]['name']}</a>''' for l in LANGS if l!=lang)
    return f'''<details class="languages"><summary aria-label="{T[lang]['language']}: {lang.upper()} – {own['name']}">{icon('globe')}<span>{lang.upper()}</span></summary><div>{links}</div></details>'''

def shorten(title,description):
    """Suchmaschinen zeigen etwa 60 Zeichen Titel und 160 Zeichen Beschreibung. Wird es länger, fällt der angehängte Name der Website weg und der letzte Satz."""
    if len(html.unescape(title))>60: title=title.split(' | ')[0]
    if len(html.unescape(description))>160: description=re.sub(r'(?<=[.!?])\s[^.!?]+[.!?]$','',description)
    return title,description

# Gewählte Farben gelten, bevor etwas zu sehen ist.
THEME="""<script>try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}</script>"""

# Wer auf einen Link zielt oder tippt, hat die nächste Seite schon geladen. Skripte laufen dabei noch nicht, gezählt wird also nichts. Browser ohne diese Technik übergehen es.
AHEAD='<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>'

# Nur auf der deutschen Startseite, der Adresse zum Eintippen: Wer sie von außen öffnet, kommt gleich zur Startseite in der eigenen Sprache.
# Es gilt die selbst gewählte Sprache (page.js), sonst die erste passende des Browsers, sonst Englisch. Innerhalb der Website, in der App und bei Suchmaschinen bleibt es beim Deutschen.
# Ohne Herkunft, damit die Zählung den Sprung nicht für einen Klick innerhalb der Website hält.
ARRIVAL="""<script>(()=>{
  const homes=HOMES,known=(tag)=>homes[String(tag).slice(0,2).toLowerCase()]!==undefined;
  const inside=document.referrer.startsWith(`${location.origin}/`)||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  if(inside||/bot|crawl|spider|slurp|Google-|GoogleOther|Lighthouse/i.test(navigator.userAgent))return;
  let chosen=null;try{chosen=localStorage.getItem('language')}catch{}
  const target=homes[[chosen,...navigator.languages,'en'].find(known).slice(0,2).toLowerCase()];
  if(!target)return;
  document.documentElement.dataset.leaving='';
  document.head.append(Object.assign(document.createElement('meta'),{name:'referrer',content:'no-referrer'}));
  location.replace(target+location.search+location.hash);
})()</script>""".replace('HOMES',json.dumps({l:LANGUAGE[l]['home'] for l in LANGS}))

def write(lang,paths,title,description,main,scripts=(),data='',preview='katzentarot',foot=None,counted=True,linked=()):
    """Schreibt eine Seite mit gemeinsamem Kopf und Fuß. paths nennt ihre Adresse je Sprache: Sie endet mit /, die deutsche Startseite ist leer. scripts nennt nur das eigene Skript der Seite, was es braucht, findet scripts.py. foot ersetzt den Satz und das Trinkgeld im Fuß. counted: Besuche zählen (stats.js). linked: Liste strukturierter Daten für Suchmaschinen (schema.org)."""
    title,description=shorten(title,description)
    t,own,path=T[lang],LANGUAGE[lang],paths[lang]; base=up(path)
    foot=f'<p>{t["foot"]}</p>{treat(lang,base)}' if foot is None else foot
    alternates=''.join(f'  <link rel="alternate" hreflang="{tag}" href="{HOME_URL}{paths[l]}">\n' for tag,l in (*((LANGUAGE[l]['tag'],l) for l in LANGS),('x-default','en')))
    wanted=[{'deck.js':f'deck-{lang}.js','labels.js':f'labels-{lang}.js'}.get(s,s) for s in ordered(('page.js',*(('own.js',) if 'class="own"' in main else ()),*scripts,*(('stats.js',) if counted else ())))]
    scripts=''.join(f'  <script src="{base}assets/{s}" defer></script>\n' for s in wanted)
    linked=''.join('  <script type="application/ld+json">'+json.dumps({'@context':'https://schema.org',**one},ensure_ascii=False).replace('<','\\u003c')+'</script>\n' for one in linked)
    out=SITE/path; out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(f'''<!doctype html>
<html lang="{own['tag']}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
{'' if path else f'  {ARRIVAL}{chr(10)}'}  <title>{title}</title>
  <meta name="description" content="{description}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="{HOME_URL}{path}">
  <meta property="og:title" content="{title.split(' | ')[0]}">
  <meta property="og:description" content="{description}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{NAME}">
  <meta property="og:locale" content="{own['locale']}">
  <meta property="og:url" content="{HOME_URL}{path}">
  <meta property="og:image" content="{HOME_URL}assets/previews/{lang}/{preview}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
{alternates}{linked}  <link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="{base}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="{base}assets/app-{lang}.webmanifest">
  <meta name="theme-color" content="{LIGHT['ground']}" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="{DARK['ground']}" media="(prefers-color-scheme: dark)">
  {THEME}
  <link rel="stylesheet" href="{base}assets/style.css">
{scripts}  {AHEAD}
</head>
<body data-base="{base}"{data}>
  <header>
    <a class="brand" href="{base+own['home'] or './'}">Felinopia</a>
    {menu(lang,path)}
    {languages(lang,paths)}
    <button id="theme" type="button" hidden>{icon('moon')}{icon('sun')}</button>
  </header>
  <main>
{main}
  </main>
  <footer>{foot}<p><a href="{base}{own['legal'][0]}/">{t['imprint']}</a> <a href="{base}{own['legal'][1]}/">{t['privacy']}</a></p></footer>
</body>
</html>
''',encoding='utf-8')

def trail(*steps):
    """Weg zu einer Seite aus Name und Adresse jeder Stufe. Suchmaschinen zeigen ihn statt der Adresse."""
    return {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':n,'name':name,'item':HOME_URL+path} for n,(name,path) in enumerate(steps,1)]}
def folder(key,lang): return f"{T[lang]['dir']}/{slug(cards[lang][key]['name'])}/" # Seite einer Karte
def facedown(base,label): return f'<button class="pick" type="button" aria-label="{label}"><img src="{base}cards/back.svg" alt="" width="700" height="1200"></button>'
def open_card(base): return f'<div class="card"><img class="front" alt="" width="700" height="1200"><img class="back" src="{base}cards/back.svg" alt="" width="700" height="1200"></div>'
def choice(lang,key,options):
    """Auswahl für das Aussehen der eigenen Katze, zum Beispiel ihr Fell"""
    e=EDITOR[lang]
    return f'''
        <fieldset class="{key}">
          <legend>{e[key]}</legend>
          <div class="options">'''+''.join(f'''
            <label><input type="radio" name="{key}" value="{v}"><span>{label}</span></label>''' for v,label in e[options].items())+'''
          </div>
        </fieldset>'''
def choose(lang,path):
    """Auswahl aller Legungen und Spiele. Sie klappt auch ohne JavaScript auf, path ist die Seite, auf der sie steht."""
    c=CHOICE[lang]; current=next(name for _,pages in c['groups'] for target,name,_ in pages if target==path)
    groups=''.join(f'''
        <section>
          <h3>{heading}</h3>
          <ul>'''+''.join(f'''
            <li><a href="{up(path)+target or './'}"{' aria-current="page"' if target==path else ''}>{html.escape(name)} <small>{line}</small></a></li>''' for target,name,line in pages)+'''
          </ul>
        </section>''' for heading,pages in c['groups'])
    return f'''<details class="choice">
      <summary><span><small>{c['label']}</small> {html.escape(current)}</span> <span class="change">{c['change']}</span></summary>
      <div>
        <h2>{c['h']}</h2>{groups}
      </div>
    </details>'''
# Merkt sich Karten, die jemand antippt, bevor das Programm geladen ist (siehe draw.js).
EARLY="""<script>var early=[];function keepEarly(e){var p=e.target.closest('.pick');if(p&&early.indexOf(p)<0)early.push(p)}addEventListener('click',keepEarly)</script>"""
SOUND='<p class="sound"><button id="sound" type="button" hidden></button></p>'
def invite(base,lang): return f'''<p class="invite" hidden><a href="{base}{APP[lang]['dir']}/">{APP[lang]['invite']}</a></p>'''
def sharing(lang,base):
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
          {treat(lang,base)}
        </div>
      </section>'''
def share_button(label,hidden=False): return f'<button id="share" type="button" data-label="{label}"{" hidden" if hidden else ""}>{label}</button>'
def reading(lang,base,buttons,day='',result='',meaning='',more=''):
    """Feld mit der gezogenen Karte, ihren Knöpfen und dem Feld zum Teilen. Titel und Spruch setzt draw.js ein.
    day steht über dem Titel, result darunter, meaning unter dem Spruch, buttons neben „Karte teilen“ und more am Ende."""
    lines=lambda *parts: ''.join(f'\n        {part}' for part in parts if part)
    return f'''    <section id="reading" class="reading" hidden>
      {open_card(base)}
      <div class="text">{lines(day,'<h2 tabindex="-1"></h2>')}{result}{lines('<blockquote></blockquote>',meaning)}
        <p class="actions">{share_button(CARD[lang]['share'])} {buttons}</p>{sharing(lang,base)}{lines(more)}
      </div>
    </section>'''
def own_panel(base,lang,slot=0):
    h,about,link=CARD[lang][('own','second')[slot]]
    return f"""    <aside class="own" data-slot="{slot}" aria-labelledby="own-{slot}">
      <img src="{base}assets/own-cat.svg" alt="" width="364" height="452">
      <div>
        <h2 id="own-{slot}">{h}</h2>
        <p>{about}</p>
        <a href="{base}{EDITOR[lang]['dir']}/{'#2' if slot else ''}">{link}</a>
      </div>
    </aside>"""
