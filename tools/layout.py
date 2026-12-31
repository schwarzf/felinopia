"""Rahmen und wiederkehrende Bausteine aller Seiten."""
import html,json,re
from address import HOME_URL
from deck import SITE,cards,slug
from legal import O as OPERATOR
from texts import LANGS,LANGUAGE,T,MODES,MORE,CARD,SHARE,ALBUM,EDITOR,APP
from texts.diary import DIARY

KEYS=(None,'staebe','kelche','schwerter','muenzen') # Reihenfolge der Gruppen in T, None steht für die großen Arkana
def up(path): return '../'*path.count('/')

def treat(lang,base):
    """Trinkgeld über Ko-fi: ein einfacher Link mit einer Katze, der nichts von dort lädt"""
    text=T[lang]["treat"].replace('Ko-fi','Ko-&#8288;fi') # kein Umbruch im Namen
    return f'<p class="treat"><a href="{OPERATOR["kofi"]}" target="_blank" rel="noopener noreferrer"><img src="{base}assets/treat-cat.svg" alt="" width="224" height="222"><span>{text}</span></a></p>'

def menu(lang,path):
    """Hauptmenü. Markiert ist die Seite selbst oder der Bereich, zu dem sie gehört."""
    t=T[lang]; home=LANGUAGE[lang]['home']; overview=t['dir']+'/'
    drawing_pages=(*(page for page,_ in MODES[lang][1]),*(page for page,_,_ in MORE[lang][1]))
    area=home if path in drawing_pages else overview if path.startswith(overview) else path
    links=''.join(f'''<a href="{up(path)+target or './'}"{f' aria-current="{"page" if target==path else "true"}"' if target==area else ''}>{name}</a>'''
        for target,name in ((home,t['draw']),(ALBUM[lang]['dir']+'/',ALBUM[lang]['nav']),(overview,t['h'])))
    return f'<nav class="menu" aria-label="{t["menu"]}">{links}</nav>'

def folders(texts):
    """Adresse einer Seite in jeder Sprache"""
    return {lang:texts[lang]['dir']+'/' for lang in LANGS}

def languages(lang,paths):
    """Auswahl der Sprache. Sie klappt auch ohne JavaScript auf. Gibt es die Seite in einer Sprache nicht, führt sie dort auf die Startseite."""
    base,own=up(paths[lang]),LANGUAGE[lang]
    links=''.join(f'''<a href="{base+paths.get(l,LANGUAGE[l]['home']) or './'}" lang="{LANGUAGE[l]['tag']}" hreflang="{LANGUAGE[l]['tag']}">{LANGUAGE[l]['name']}</a>''' for l in LANGS if l!=lang)
    return f'''<details class="languages"><summary aria-label="{T[lang]['language']}: {own['name']} ({lang.upper()})" data-code="{lang}"><span>{own['name']}</span></summary><div>{links}</div></details>'''

def shorten(title,description):
    """Suchmaschinen zeigen etwa 60 Zeichen Titel und 160 Zeichen Beschreibung. Wird es länger, fällt der angehängte Name der Website weg und der letzte Satz."""
    if len(html.unescape(title))>60: title=title.split(' | ')[0]
    if len(html.unescape(description))>160: description=re.sub(r'(?<=[.!?])\s[^.!?]+[.!?]$','',description)
    return title,description

def write(lang,paths,title,description,main,scripts=('page.js',),data='',preview='katzentarot',foot=None,counted=True,linked=None):
    """Schreibt eine Seite mit gemeinsamem Kopf und Fuß. paths nennt ihre Adresse je Sprache: Sie endet mit /, die deutsche Startseite ist leer. Das Tagebuch gibt es nur auf Deutsch. foot ersetzt den Satz und das Trinkgeld im Fuß. counted: Besuche zählen (stats.js). linked: strukturierte Daten für Suchmaschinen (schema.org)."""
    title,description=shorten(title,description)
    t,own,path=T[lang],LANGUAGE[lang],paths[lang]; base=up(path)
    diary=f'<a href="{base}{DIARY["dir"]}/">{DIARY["h"]}</a> ' if lang=='de' and foot is None else ''
    foot=f'<p>{t["foot"]}</p>{treat(lang,base)}' if foot is None else foot
    alternates=''.join(f'  <link rel="alternate" hreflang="{tag}" href="{HOME_URL}{paths[l]}">\n' for tag,l in (*((LANGUAGE[l]['tag'],l) for l in LANGS),('x-default','en')) if len(paths)>1)
    scripts=''.join(f'  <script src="{base}assets/{s}" defer></script>\n' for s in (f'labels-{lang}.js',*(f'deck-{lang}.js' if s=='deck.js' else s for s in scripts),*(('stats.js',) if counted else ())))
    linked='' if linked is None else '  <script type="application/ld+json">'+json.dumps({'@context':'https://schema.org',**linked},ensure_ascii=False).replace('<','\\u003c')+'</script>\n'
    out=SITE/path; out.mkdir(parents=True,exist_ok=True)
    (out/'index.html').write_text(f'''<!doctype html>
<html lang="{own['tag']}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{description}">
  <meta name="robots" content="max-image-preview:large">
  <link rel="canonical" href="{HOME_URL}{path}">
  <meta property="og:title" content="{title.split(' | ')[0]}">
  <meta property="og:description" content="{description}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="{t['site']}">
  <meta property="og:locale" content="{own['locale']}">
  <meta property="og:url" content="{HOME_URL}{path}">
  <meta property="og:image" content="{HOME_URL}assets/previews/{lang}/{preview}.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
{alternates}{linked}  <link rel="icon" href="{base}assets/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="{base}assets/icons/apple-touch-icon.png">
  <link rel="manifest" href="{base}assets/app-{lang}.webmanifest">
  <meta name="theme-color" content="#f1e8d4" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0b1222" media="(prefers-color-scheme: dark)">
  <script>try{{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}}catch(e){{}}</script>
  <link rel="stylesheet" href="{base}assets/style.css">
{scripts}</head>
<body data-base="{base}"{data}>
  <header>
    {menu(lang,path)}
    {languages(lang,paths)}
    <button id="theme" type="button" hidden></button>
  </header>
  <main>
{main}
  </main>
  <footer>{foot}<p>{diary}<a href="{base}{own['legal'][0]}/">{t['imprint']}</a> <a href="{base}{own['legal'][1]}/">{t['privacy']}</a></p></footer>
</body>
</html>
''',encoding='utf-8')

def folder(key,lang): return f"{T[lang]['dir']}/{slug(cards[lang][key]['name'])}/" # Seite einer Karte
def facedown(base,label): return f'<button class="pick" type="button" aria-label="{label}"><img src="{base}cards/back.svg" alt="" width="700" height="1200"></button>'
def open_card(base): return f'<div class="card"><img class="front" alt="" width="700" height="1200"><img class="back" src="{base}cards/back.svg" alt="" width="700" height="1200"></div>'
def drawing(*own):
    """Skripte einer Seite, auf der man Karten zieht. Zuletzt steht das Skript der Seite selbst."""
    *extra,page=own
    return ('deck.js','cat.js','days.js',*extra,'sound.js','page.js','picture.js','share.js','occasions.js','rewards.js','draw.js',page)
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
def modes(lang,path):
    """Umschalter zwischen Startseite und Legungen, path ist die Seite, auf der er steht"""
    label,pages=MODES[lang]
    links=''.join(f'<a href="{up(path)+target or "./"}"{' aria-current="page"' if target==path else ''}>{html.escape(name)}</a>' for target,name in pages)
    return f'<nav class="modes" aria-label="{label}">{links}</nav>'
def more(base,lang,path=''):
    """Verweis auf weitere Seiten zum Ziehen, ohne die Seite selbst"""
    heading,pages=MORE[lang]
    items=''.join(f'''
        <li><a href="{base}{target}">{name}</a> <span>{line}</span></li>''' for target,name,line in pages if target!=path)
    return f'''
    <section class="others">
      <h2>{heading}</h2>
      <ul>{items}
      </ul>
    </section>'''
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
